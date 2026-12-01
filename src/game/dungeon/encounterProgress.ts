import { DUNGEON_CLEAR as CLEAR, DUNGEON_WARDEN as WARDEN } from '../config/dungeonEncounters.js';
import { DUNGEON_EFFECTS } from '../config/dungeonResolution.js';
import { PLAYER_RADIUS } from '../movement.js';
import type { ActionFrame, ActionLoadout, ActionWorld } from './actions.js';
import type { DungeonAuxSkills } from './auxSkills.js';
import { editDungeonBuild, type DungeonBuildCommand, type DungeonBuildContext } from './build.js';
import type { DungeonKillEvent, DungeonPlayerDamageActor } from './damageResolver.js';
import type { DungeonEncounter } from './encounters.js';
import { stepDungeonFlask, type FlaskClock } from './flask.js';
import { EPS, type Point } from './geometry.js';
import type { DungeonPackCombat } from './packCombat.js';
import type { BlockingBody } from './queries.js';
import { claimDungeonReward, triggerDungeonReward, type DungeonRewardCommand, type DungeonRewardRun, type DungeonRewardState } from './rewards.js';
import type { CommandHeader, ProgressSnapshot, WorldSession, WorldSessionBinding } from './session.js';
import { resolveDungeonNodeStats, type DungeonNodeStats } from './skillStats.js';
import type { BossAdmission } from './bossProfile.js';

type Phase = 'dungeon' | 'boss' | 'defeat' | 'bossDefeated' | 'fault';
type Counts = Pick<ProgressSnapshot, 'killed' | 'earnedElite'> & { charge: number };
type Spawn = Readonly<Pick<DungeonKillEvent, 'role' | 'rarity' | 'zone' | 'add'> & { killWeight: number; eliteUnits: number }>;
type ProgressBatch = Pick<NonNullable<ReturnType<DungeonPackCombat['step']>>, 'token' | 'tick' | 'hits' | 'kills' | 'selfDetonations' | 'playerAlive'>;
type MidFailure = { reason: string; build: DungeonRewardState['build'] };
type EntryRequest = { id: string; crossing: Point };
type BossEntry = Readonly<{ position: Point; bossSpawnId: number }>;
type BossVerdict = WorldSessionBinding & Readonly<{ bossSpawnId: number; endedAtTick: number; playerAlive: true; clearId: string }>;
type FlaskStep = Omit<ReturnType<typeof stepDungeonFlask>, 'hp'> & { tick: number };

const reject = (reason: string) => ({ ok: false as const, reason });

/** Owns the progress and mid reward for a single live K-E map/session. */
export class DungeonEncounterProgress {
  private readonly spawns = new Map<number, Spawn>();
  private readonly terminals = new Set<number>();
  private readonly totals: Pick<ProgressSnapshot, 'totalKill' | 'totalElite'>;
  private readonly stats: DungeonNodeStats;
  private readonly run: DungeonRewardRun;
  private rewards: DungeonRewardState;
  private counts: Counts;
  private publishedHP: number;
  private flask: FlaskClock = { reuseReadyTick: 0, hot: null };
  private flaskStep: FlaskStep | null = null;
  private player: DungeonPlayerDamageActor | null = null;
  private nextSpawnId: number;
  private phase: Phase = 'dungeon';
  private lastTick = -1;
  private lastDraftSequence = 0;
  private entry: EntryRequest | null = null;
  private movedTo: Point | null = null;
  private draftOpen = false;
  private midFailure: MidFailure | null = null;
  private fault: string | null = null;
  private verdict: BossVerdict | null = null;

  constructor(private readonly session: WorldSession, encounter: DungeonEncounter, run: DungeonRewardRun, rewards: DungeonRewardState,
    private readonly playerId: number, private readonly nextCommand: () => CommandHeader,
    private readonly trigger = triggerDungeonReward, startingCharge: number = CLEAR.maxCharge, private readonly skillReview = false) {
    if (!session.matches(encounter) || run.runId !== rewards.runId || rewards.nodeId !== encounter.identity.nodeId ||
        rewards.depth !== encounter.identity.depth || encounter.actors.has(playerId) || !Number.isFinite(startingCharge) ||
        startingCharge < 0 || startingCharge > CLEAR.maxCharge) throw new RangeError('Invalid dungeon progress binding');
    this.run = structuredClone(run);
    this.rewards = structuredClone(rewards);
    const { totalKill, totalElite } = session.definition.budget;
    this.totals = { totalKill, totalElite };
    this.stats = resolveDungeonNodeStats(session.definition.modifiers);
    this.publishedHP = this.stats.maxHP;
    this.counts = { killed: 0, earnedElite: 0, charge: startingCharge };
    this.nextSpawnId = encounter.nextSpawnId;
    for (const [id, { role, rarity, zone, killWeight, eliteUnits }] of encounter.actors) {
      this.spawns.set(id, { role, rarity, zone, killWeight, eliteUnits, add: false });
    }
  }

  snapshot() {
    return { token: this.session.token, tick: this.lastTick, phase: this.phase, gate: this.session.gate,
      playing: this.playing,
      ...this.projection(this.counts, this.rewards, this.midFailure, this.phase !== 'defeat'), charge: this.counts.charge,
      hp: this.publishedHP, maxHP: this.stats.maxHP, flask: { charge: this.counts.charge, ...this.flask },
      rewards: this.rewards, draftOpen: this.draftOpen, draftError: this.midFailure?.reason ?? null, error: this.fault,
      verdict: this.verdict };
  }

  /** Apply the flask to the same Player actor the caller passes into the damage batch. */
  stepActions(combat: DungeonPackCombat, player: DungeonPlayerDamageActor, frame: ActionFrame, world: ActionWorld, loadout: ActionLoadout) {
    if (!this.playing || !world.playing || player.hp <= 0 || player.id !== this.playerId || this.flaskStep || combat.bossFrozen ||
        frame.token !== this.session.token || combat.resolver.token !== this.session.token || this.player && this.player !== player) return null;
    return combat.stepActions(player.id, frame, { ...world, alive: true }, loadout, (tick, pressed) => {
      if (tick !== this.lastTick + 1) {
        this.stop('ACTION_TICK_MISMATCH');
        return false;
      }
      const { hp, ...flaskStep } = stepDungeonFlask(this.flask, this.counts.charge, player.hp, this.stats.maxHP,
        this.stats.flaskHeal, tick, pressed);
      player.hp = hp;
      this.player = player;
      this.flaskStep = { ...flaskStep, tick };
    });
  }

  /**
   * DIAGNOSTIC (CODE-06): set the main-region kill/elite counters to the node budget so the real mid reward and gate
   * transition run on the next batch. Never used by a normal run; the host labels it `injected`.
   */
  injectMainProgress() {
    if (this.phase !== 'dungeon') return false;
    const { mainKill, mainElite } = this.session.definition.budget;
    this.counts = { ...this.counts, killed: Math.max(this.counts.killed, mainKill), earnedElite: Math.max(this.counts.earnedElite, mainElite) };
    return true;
  }

  setPlaying(playing: boolean) {
    if (this.phase !== 'dungeon' && this.phase !== 'boss' || playing && this.draftOpen) return reject('NOT_PLAYING');
    this.entry = null;
    this.movedTo = null;
    this.session.setPlaying(playing);
    if (!playing) return { ok: true as const };
    const result = this.sync(this.counts, this.rewards, this.midFailure, true);
    return result.ok ? result : this.stop(result.reason);
  }

  move(from: Point, delta: Point, bodies?: readonly BlockingBody[]) {
    const zone = this.phase === 'boss' ? 'boss' as const : 'dungeon' as const;
    if (!this.playing) return { point: from, zone };
    const to = this.session.queries.move(from, delta, PLAYER_RADIUS, zone === 'dungeon' ? 'world' : zone, bodies);
    if (zone === 'boss') return { point: to, zone };
    const id = this.session.approach(from, to);
    if (id) this.entry = { id, crossing: to };
    const point = id ? this.holdOutside(to) : this.session.insideBoss(to) ? from : to;
    this.movedTo = point;
    return { point, zone };
  }

  /** Advance the live K-A batch, then publish K-E and the Boss state for that same tick. */
  stepCombat(binding: WorldSessionBinding, combat: DungeonPackCombat, frame: Parameters<DungeonPackCombat['step']>[0], auxiliary?: DungeonAuxSkills) {
    if (!this.session.matches(binding) || frame.token !== binding.token || combat.resolver.token !== binding.token ||
        frame.player.id !== this.playerId) return reject('WRONG_SESSION');
    if (!this.playing || !frame.playing) return reject('NOT_PLAYING');
    if (frame.tick <= this.lastTick) return reject('REPLAY');
    if (frame.tick !== this.lastTick + 1 || frame.player.zone !== this.phase || this.player && this.player !== frame.player) {
      combat.discardBoss(this.lastTick);
      auxiliary?.cleanup();
      return this.stop('INVALID_COMBAT_STEP');
    }
    const batch = combat.step(frame);
    const staged: { encounter?: NonNullable<ReturnType<DungeonPackCombat['prepareBoss']>> } = {};
    const result = this.consume(binding, batch, input => {
      const lastAddId = input.bossSpawnId + WARDEN.adds.count * WARDEN.adds.thresholds.length;
      if (this.playerId >= input.bossSpawnId && this.playerId <= lastAddId) return false;
      const encounter = combat.prepareBoss(input);
      if (encounter) staged.encounter = encounter;
      return !!encounter;
    });
    if (!result.ok || !batch) {
      combat.discardBoss(frame.tick);
      auxiliary?.cleanup();
      return result;
    }
    if (result.position) frame.player.point = result.position;
    if (result.entry && staged.encounter) {
      frame.player.zone = 'boss';
      batch.cues.cancelled.push(...combat.enterBoss(staged.encounter));
      auxiliary?.discardZone('dungeon');
    } else if (!combat.finishBoss(batch, frame.player, ids => this.registerBossAdds(binding, ids))) {
      combat.discardBoss(frame.tick);
      auxiliary?.cleanup();
      return this.stop('BOSS_ADD_REGISTRATION');
    }
    const boss = combat.bossSnapshot();
    if (boss?.terminal || !batch.playerAlive) auxiliary?.cleanup();
    if (boss?.terminal?.outcome === 'bossDefeated' && !result.verdict) return this.stop('INVALID_BOSS_TERMINAL');
    return { ...result, batch, boss };
  }

  exitCombat(combat: DungeonPackCombat, auxiliary?: DungeonAuxSkills) {
    if (combat.resolver.token !== this.session.token) return;
    this.session.exit();
    this.entry = this.movedTo = this.flaskStep = null;
    combat.discardBoss(this.lastTick);
    combat.resolver.cleanup();
    auxiliary?.cleanup();
  }

  consume(binding: WorldSessionBinding, batch: ProgressBatch | null, prepareBoss?: (input: BossAdmission) => boolean) {
    if (!this.session.matches(binding) || batch && batch.token !== this.session.token) return reject('WRONG_SESSION');
    if (!this.playing) return reject('NOT_PLAYING');
    if (!batch) return this.stop('MISSING_BATCH');
    if (!Number.isSafeInteger(batch.tick) || batch.tick < 0) return this.stop('INVALID_BATCH_TICK');
    if (batch.tick <= this.lastTick) return reject('REPLAY');
    if (batch.tick !== this.lastTick + 1) return this.stop('BATCH_TICK_GAP');
    if (typeof batch.playerAlive !== 'boolean' || !Array.isArray(batch.hits) || !Array.isArray(batch.kills) ||
        !Array.isArray(batch.selfDetonations)) return this.stop('INVALID_BATCH');
    const { tick, playerAlive } = batch;
    const flaskStep = this.flaskStep;
    if (this.player && (flaskStep?.tick !== tick || playerAlive !== (this.player.hp > 0))) return this.stop('INVALID_PLAYER_BATCH');
    const request = this.entry;
    const movedTo = this.movedTo;
    this.entry = this.movedTo = null;
    let rewards = this.rewards;
    let midFailure = this.midFailure;
    const counts = { ...this.counts };
    if (flaskStep && playerAlive) counts.charge = flaskStep.charge;
    const accepted = playerAlive ? this.resolveTerminals(batch) : new Map<number, 'kill' | 'self'>();
    let bossSpawnId: number | null = null;
    let baseCharge = 0;
    for (const [id, kind] of accepted) {
      const { role, rarity, add, killWeight, eliteUnits } = this.spawns.get(id)!;
      if (role === 'boss') bossSpawnId = id;
      counts.killed += killWeight;
      counts.earnedElite += eliteUnits;
      if (kind === 'kill' && rarity) baseCharge += add ? CLEAR.charge.white : CLEAR.charge[rarity];
    }
    const chargeEarned = baseCharge * this.stats.flaskCharge;
    counts.charge = Math.min(CLEAR.maxCharge, counts.charge + chargeEarned);

    if (playerAlive && this.phase === 'dungeon' && !midFailure && rewards.pending?.kind !== 'mid' && !rewards.receipts.mid &&
        counts.earnedElite * 100 >= CLEAR.elitePercent * this.totals.totalElite) {
      ({ rewards, failure: midFailure } = this.triggerMid(rewards.build));
    }
    const result = this.sync(counts, rewards, midFailure, playerAlive);
    if (!result.ok) return this.stop(result.reason);
    this.lastTick = tick;
    this.counts = counts;
    this.publishedHP = playerAlive ? this.player?.hp ?? this.publishedHP : 0;
    if (playerAlive && flaskStep) this.flask = flaskStep.clock;
    if (!playerAlive) this.flask = { ...this.flask, hot: null };
    this.flaskStep = null;
    this.rewards = rewards;
    this.midFailure = midFailure;
    for (const id of accepted.keys()) this.terminals.add(id);

    let entry: BossEntry | null = null;
    let entryError: string | null = null;
    if (!playerAlive) {
      this.phase = 'defeat';
      this.session.setPlaying(false);
    } else if (bossSpawnId !== null) {
      this.phase = 'bossDefeated';
      this.verdict = { ...binding, bossSpawnId, endedAtTick: tick, playerAlive: true,
        clearId: JSON.stringify([this.run.runId, this.rewards.nodeId, 'boss-clear']) };
    } else if (request && this.session.gate === 'open') {
      const input = { ...binding, requestId: request.id, tick, bossSpawnId: this.nextSpawnId,
        maskVersion: this.session.queries.maskVersion, layout: this.session.definition.layout };
      let prepared = false;
      try {
        prepared = prepareBoss?.(input) === true;
      } catch {
        // Staging can fail before K-W changes the gate or moves the Player.
      }
      const resolved = this.session.resolveEntry(this.nextCommand(), request.id, prepared, request.crossing);
      if (resolved.ok) {
        entry = { position: resolved.position, bossSpawnId: input.bossSpawnId };
        this.spawns.set(input.bossSpawnId, { role: 'boss', rarity: null, zone: 'boss', add: false, killWeight: 0, eliteUnits: 0 });
        this.nextSpawnId++;
        this.phase = 'boss';
      } else {
        entryError = resolved.reason;
        if (entryError !== 'ENTRY_REJECTED' && entryError !== 'STALE_REQUEST') return this.stop(entryError);
      }
    }
    // A newly locked gate must leave the Player outside its collider even if this step did not reach the plane.
    const position = entry?.position ?? (movedTo && this.session.gate === 'locked' ? this.holdOutside(movedTo) : movedTo);
    return { ok: true as const, snapshot: this.snapshot(), chargeEarned, flaskOutcome: flaskStep?.outcome ?? null,
      entry, entryError, position, verdict: this.verdict };
  }

  registerBossAdds(binding: WorldSessionBinding, spawnIds: readonly number[]) {
    if (!this.session.matches(binding) || this.phase !== 'boss' || !this.session.playing ||
        !spawnIds.every((id, index) => Number.isSafeInteger(id) && id === this.nextSpawnId + index && id !== this.playerId)) return false;
    for (const id of spawnIds) this.spawns.set(id, { role: 'grunt', rarity: 'white', zone: 'boss', add: true, killWeight: 0, eliteUnits: 0 });
    this.nextSpawnId += spawnIds.length;
    return true;
  }

  openDraft(header: CommandHeader) {
    const check = this.draftCommand(header);
    if (check) return check;
    if (this.phase !== 'dungeon' || !this.session.playing || this.draftOpen || this.rewards.pending?.kind !== 'mid') return reject('WRONG_WINDOW');
    this.setPlaying(false);
    this.draftOpen = true;
    return { ok: true as const };
  }

  closeDraft(header: CommandHeader) {
    const check = this.draftCommand(header);
    if (check) return check;
    if (!this.draftOpen || this.phase !== 'dungeon') return reject('WRONG_WINDOW');
    this.draftOpen = false;
    return this.setPlaying(true);
  }

  claim(header: CommandHeader, command: DungeonRewardCommand) {
    if (!this.session.matches(header)) return reject('WRONG_SESSION');
    const result = claimDungeonReward(this.rewards, this.context(), command);
    // A committed receipt can answer a repeated command without reapplying any state.
    if (result.ok && !result.changed) return result;
    const check = this.draftCommand(header);
    if (check) return check;
    if (result.ok) this.rewards = result.state;
    return result;
  }

  edit(header: CommandHeader, command: DungeonBuildCommand) {
    const check = this.draftCommand(header);
    if (check) return check;
    const result = editDungeonBuild(this.rewards.build, { ...this.context(), window: this.buildWindow }, command);
    if (result.ok && result.changed) this.rewards = { ...this.rewards, build: result.build };
    return result;
  }

  retryMid(header: CommandHeader) {
    const check = this.draftCommand(header);
    if (check) return check;
    if (!this.midFailure || this.phase !== 'dungeon' || !this.session.playing) return reject('NO_MID_RETRY');
    const { rewards, failure } = this.triggerMid(this.midFailure.build);
    const result = this.sync(this.counts, rewards, failure, true);
    if (!result.ok) return this.stop(result.reason);
    this.rewards = rewards;
    this.midFailure = failure;
    return failure ? reject(failure.reason) : result;
  }

  private resolveTerminals(batch: ProgressBatch) {
    const validSpawn = (id: number) => {
      const spawn = this.spawns.get(id);
      return spawn?.zone === this.phase && !this.terminals.has(id) ? spawn : null;
    };
    const accepted = new Map<number, 'kill' | 'self'>();
    for (const kill of batch.kills) {
      const spawn = validSpawn(kill.target);
      if (!spawn || kill.tick !== batch.tick || kill.owner !== this.playerId || kill.killId !== JSON.stringify([batch.token, kill.target]) ||
          !Object.hasOwn(DUNGEON_EFFECTS, kill.source) || kill.zone !== spawn.zone || kill.role !== spawn.role || kill.add !== spawn.add) continue;
      accepted.set(kill.target, 'kill');
    }
    for (const detonation of batch.selfDetonations) {
      const spawn = validSpawn(detonation.target);
      if (!spawn || spawn.role !== 'volatile' || detonation.zone !== spawn.zone || detonation.token !== batch.token ||
          detonation.tick !== batch.tick || detonation.owner !== null || detonation.kind !== 'selfDetonated') continue;
      const killedBeforeCommit = accepted.get(detonation.target) === 'kill' && batch.hits.some(hit =>
        hit.target === detonation.target && hit.owner === this.playerId && hit.tick === batch.tick &&
        hit.fraction < 1 && hit.hpBefore > 0 && hit.hpAfter === 0);
      if (!killedBeforeCommit) accepted.set(detonation.target, 'self');
    }
    return accepted;
  }

  private holdOutside(point: Point) {
    const { queries, definition: { layout } } = this.session;
    if (queries.canOccupy(point, PLAYER_RADIUS, 'dungeon')) return point;
    const { gate, boss, approach } = layout;
    const length = Math.hypot(boss.x - gate.x, boss.y - gate.y);
    const nx = (boss.x - gate.x) / length, ny = (boss.y - gate.y) / length;
    const setback = (point.x - gate.x) * nx + (point.y - gate.y) * ny + PLAYER_RADIUS + 2 * EPS;
    const held = { x: point.x - nx * setback, y: point.y - ny * setback };
    return queries.canOccupy(held, PLAYER_RADIUS, 'dungeon') ? held : approach;
  }

  private triggerMid(build: DungeonRewardState['build']) {
    const { runId, nodeId } = this.rewards;
    const result = this.trigger(this.run, { ...this.rewards, build }, { runId, nodeId, kind: 'mid' });
    if (result.ok && result.outcome !== 'skipped') return { rewards: result.state, failure: null };
    return { rewards: this.rewards, failure: { reason: result.reason, build } };
  }

  private projection(counts: Counts, rewards: DungeonRewardState, failure: MidFailure | null, alive: boolean): ProgressSnapshot {
    return { ...this.totals, killed: counts.killed, earnedElite: counts.earnedElite, alive, draftPending: alive && !!(rewards.pending || failure) };
  }

  private get playing() {
    return this.session.playing && (this.phase === 'dungeon' || this.phase === 'boss');
  }

  private sync(counts: Counts, rewards: DungeonRewardState, failure: MidFailure | null, alive: boolean) {
    return this.session.progress(this.nextCommand(), this.projection(counts, rewards, failure, alive));
  }

  private stop(reason: string) {
    this.phase = 'fault';
    this.fault = reason;
    this.entry = this.movedTo = null;
    this.flaskStep = null;
    this.session.setPlaying(false);
    return reject(reason);
  }

  private draftCommand(header: CommandHeader) {
    if (!this.session.matches(header)) return reject('WRONG_SESSION');
    if (!Number.isSafeInteger(header.sequence) || header.sequence <= this.lastDraftSequence) return reject('STALE_SEQUENCE');
    this.lastDraftSequence = header.sequence;
    return null;
  }

  private context(): DungeonBuildContext {
    return { token: this.session.token, runId: this.run.runId, nodeId: this.rewards.nodeId,
      window: this.draftOpen && this.phase === 'dungeon' ? 'draft' : null };
  }

  get buildWindow(): DungeonBuildContext['window'] {
    const window = this.context().window;
    if (window) return window;
    return this.skillReview && !this.session.playing && (this.phase === 'dungeon' || this.phase === 'boss') ? 'prepare' : null;
  }

  /** Dev Control Panel helper: replace active build immediately without draft window. */
  devApplyBuild(build: DungeonRewardState['build']) {
    this.rewards = { ...this.rewards, build: structuredClone(build) };
  }

  /** Dev Control Panel helper: refill player HP & flask charges. */
  devHealFull(player: DungeonPlayerDamageActor) {
    player.hp = this.stats.maxHP;
    this.publishedHP = this.stats.maxHP;
    this.counts = { ...this.counts, charge: CLEAR.maxCharge };
    this.flask = { reuseReadyTick: 0, hot: null };
  }

  /** Dev Control Panel helper: teleport immediately into Boss room and start Boss encounter. */
  devEnterBoss(combat: DungeonPackCombat, player: DungeonPlayerDamageActor, binding: WorldSessionBinding) {
    if (this.phase === 'boss') return true;
    const bossSpawnId = this.nextSpawnId;
    const prepared = combat.prepareBoss({
      ...binding,
      requestId: 'dev-boss',
      tick: Math.max(0, this.lastTick),
      bossSpawnId,
      maskVersion: this.session.queries.maskVersion,
      layout: this.session.definition.layout,
    });
    if (!prepared) return false;
    combat.enterBoss(prepared);
    this.spawns.set(bossSpawnId, { role: 'boss', rarity: null, zone: 'boss', add: false, killWeight: 0, eliteUnits: 0 });
    this.nextSpawnId++;
    this.phase = 'boss';
    this.verdict = null;
    this.entry = this.movedTo = null;
    this.session.devSetGate('engaged');
    player.zone = 'boss';
    player.point = { ...this.session.definition.layout.bossEntry };
    return true;
  }

  /** Dev Control Panel helper: exit Boss room cleanly back to Dungeon entry. */
  devLeaveBoss(combat: DungeonPackCombat, player: DungeonPlayerDamageActor) {
    combat.devLeaveBoss(Math.max(0, this.lastTick));
    this.phase = 'dungeon';
    this.verdict = null;
    this.entry = this.movedTo = null;
    this.session.devSetGate('open');
    player.zone = 'dungeon';
    player.point = { ...this.session.definition.layout.entry };
  }
}

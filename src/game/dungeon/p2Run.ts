import { DUNGEON_CLEAR } from '../config/dungeonEncounters.js';
import { DUNGEON_DASH } from '../config/dungeonActions.js';
import { DUNGEON_EFFECTS, DUNGEON_REWARDS, DUNGEON_SUPPORT, type SkillId, type SupportId } from '../config/dungeonResolution.js';
import { PLAYER_RADIUS, PLAYER_SPEED } from '../movement.js';
import type { ActionFrame, ActionLoadout, ActionWorld } from './actions.js';
import { DungeonAuxSkills } from './auxSkills.js';
import { editDungeonBuild, type DungeonBuild, type DungeonBuildCommand, type DungeonSlotId } from './build.js';
import type { Rect } from './camera.js';
import type { DungeonPlayerDamageActor } from './damageResolver.js';
import type { AdaptiveBossScale, BossProfileId } from './bossProfile.js';
import type { NodeOutcomeEnvelope } from './expeditionRun.js';
import { DungeonEncounterProgress } from './encounterProgress.js';
import { createDungeonEncounter } from './encounters.js';
import type { Point } from './geometry.js';
import { DungeonMainAttacks } from './mainAttacks.js';
import { DungeonPackCombat } from './packCombat.js';
import { claimDungeonReward, rollDungeonStarter, triggerDungeonReward, type DungeonRewardCommand,
  type DungeonRewardRun, type DungeonRewardState } from './rewards.js';
import type { CommandHeader, WorldSession } from './session.js';
import { resolveDungeonNodeStats, resolveDungeonSlotStats, type DungeonSkillStats } from './skillStats.js';

type Verdict = NonNullable<ReturnType<DungeonEncounterProgress['snapshot']>['verdict']>;
type Skills = Readonly<{ main: DungeonSkillStats; aux: readonly [DungeonSkillStats | null, DungeonSkillStats | null]; loadout: ActionLoadout }>;
type Checkpoint = Readonly<Verdict & { schemaVersion: 1; revision: number; phase: 'postBoss'; rewards: DungeonRewardState;
  resources: Readonly<{ hp: number; maxHP: number; charge: number; reuseReadyTick: number; hot: null;
    ward: null; protection: null; auxReady: readonly [number, number]; dashCharges: number }> }>;

export type DungeonP2ExpeditionConfig = Readonly<{
  runId: string;
  catalog: DungeonRewardRun['catalog'];
  initialBuild: DungeonBuild;
  adaptiveScale?: AdaptiveBossScale;
}>;

const reject = (reason: string) => ({ ok: false as const, reason });

/** Owns one isolated P2 map, including the synchronous K-W/K-A reward transaction. */
export class DungeonP2Run {
  readonly run: DungeonRewardRun;
  readonly nodeStats;
  readonly encounter;
  readonly progress: DungeonEncounterProgress;
  readonly combat: DungeonPackCombat;
  readonly player: DungeonPlayerDamageActor;
  readonly auxiliary = new DungeonAuxSkills();
  private readonly main = new DungeonMainAttacks();
  private readonly binding;
  private checkpoint: Checkpoint | null = null;
  private staged: Checkpoint | null = null;
  private error: string | null = null;
  private transaction = false;
  private exited = false;
  private finished = false;
  private currentBuild: DungeonRewardState['build'] | null = null;
  private currentSkills: Skills | null = null;
  private windup: { cast: number; skills: Skills } | null = null;
  devGodMode = false;
  devZeroCooldown = false;

  constructor(private readonly session: WorldSession, private readonly nextCommand: () => CommandHeader, rewardSeed: number,
    private readonly prepare: (checkpoint: Checkpoint) => void = () => {}, private readonly trigger = triggerDungeonReward,
    skillReview = false, reviewLoadout: string | null = null, readonly profileId: BossProfileId = 'warden',
    expedition?: DungeonP2ExpeditionConfig) {
    const { identity, modifiers, layout } = session.definition;
    this.binding = { identity, token: session.token };
    const runId = expedition ? expedition.runId : JSON.stringify(['p2', identity.nodeId, identity.depth, identity.ascension, identity.modifierSnapshotId, rewardSeed,
      ...(skillReview ? ['vfx-review'] : [])]);
    this.run = { schemaVersion: 1, runId, rewardSeed,
      catalog: expedition ? structuredClone(expedition.catalog) : { actives: DUNGEON_REWARDS.initialActives, supports: DUNGEON_REWARDS.initialSupports } };
    const created = createDungeonEncounter(session, this.binding, expedition?.adaptiveScale);
    if (!created.ok) throw new Error(created.reason);
    let build: DungeonRewardState['build'];
    if (expedition) {
      build = structuredClone(expedition.initialBuild);
    } else {
      const rolled = rollDungeonStarter(this.run);
      if (!rolled.ok) throw new Error(rolled.reason);
      const extraAux = rolled.build.ownedActives.includes('A7') ? 'A8' : 'A7';
      build = skillReview ? {
        ...rolled.build,
        ownedActives: Object.keys(DUNGEON_EFFECTS) as SkillId[],
        copies: [...rolled.build.copies, ...(Object.keys(DUNGEON_SUPPORT) as SupportId[])
          .filter(supportId => !rolled.build.copies.some(copy => copy.supportId === supportId))
          .map(supportId => ({ copyId: 'review:' + supportId, supportId, location: 'bag' as const }))],
        slots: rolled.build.slots.map(slot => slot.slotId === 'sub2' ? { ...slot, activeId: extraAux } : slot),
      } : rolled.build;
      const presets: Partial<Record<string, SupportId[]>> = {base: [], chain: ['P3'], pierce: ['P2'], both: ['P3', 'P2']};
      const preset = skillReview && reviewLoadout ? presets[reviewLoadout] : undefined;
      if (Array.isArray(preset)) {
        const presetCopies = build.copies.map(copy => {
          const index = preset.indexOf(copy.supportId);
          if (index >= 0) return { ...copy, location: {slotId: 'main' as const, socketIndex: index} };
          return copy.location !== 'bag' && copy.location.slotId === 'main' ? {...copy, location: 'bag' as const} : copy;
        });
        build = {...build, copies: presetCopies, slots: build.slots.map(slot =>
          slot.slotId === 'main' ? {...slot, activeId: 'A2'} : slot)};
      }
    }
    this.encounter = created.encounter;
    this.nodeStats = resolveDungeonNodeStats(modifiers);
    this.player = { id: -1, role: 'player', side: 'player', zone: 'dungeon', point: layout.entry, hp: this.nodeStats.maxHP, radius: PLAYER_RADIUS };
    this.combat = new DungeonPackCombat(this.encounter, session.queries, this.nodeStats, profileId, expedition?.adaptiveScale);
    this.progress = new DungeonEncounterProgress(session, this.encounter, this.run,
      { runId, nodeId: identity.nodeId, depth: identity.depth, build, pending: null, receipts: {} },
      this.player.id, nextCommand, trigger, undefined, skillReview);
  }

  get state() { return this.checkpoint?.rewards ?? this.progress.snapshot().rewards; }
  get draftWindow() {
    return this.checkpoint && !this.finished ? 'postBoss' as const : this.progress.snapshot().draftOpen ? 'draft' as const : null;
  }
  get buildWindow() { return this.draftWindow ?? this.progress.buildWindow; }
  get lastError() { return this.error; }
  get status() {
    if (this.exited) return 'exited';
    if (this.finished) return 'victory';
    if (this.checkpoint) return 'postBoss';
    const { phase, playing, draftOpen } = this.progress.snapshot();
    if (phase === 'bossDefeated') return 'settling';
    if (phase === 'defeat' || phase === 'fault') return phase;
    return playing ? 'playing' : draftOpen ? 'draft' : 'paused';
  }

  slotStats(slot: DungeonSlotId) { return resolveDungeonSlotStats(this.state.build, slot, this.nodeStats); }

  get skills() {
    if (this.currentSkills && this.currentBuild === this.state.build) return this.currentSkills;
    const main = this.slotStats('main'), first = this.slotStats('sub1'), second = this.slotStats('sub2');
    const a = first?.timing ?? null, b = second?.timing ?? null;
    if (!main || !('interval' in main.timing) || a && !('cooldown' in a) || b && !('cooldown' in b)) throw new Error('Invalid dungeon loadout');
    this.currentBuild = this.state.build;
    const auxLoadout: readonly [typeof a, typeof b] = this.devZeroCooldown
      ? [a ? { ...a, cooldown: 0.15 } : null, b ? { ...b, cooldown: 0.15 } : null]
      : [a, b];
    return this.currentSkills = { main, aux: [first, second], loadout: { main: main.timing, aux: auxLoadout } } satisfies Skills;
  }

  progressSnapshot(_alive?: boolean) {
    const progress = this.progress.snapshot();
    const checkpoint = this.checkpoint;
    if (!checkpoint) return progress;
    const { resources, rewards } = checkpoint;
    return { ...progress, phase: this.finished ? 'victory' as const : 'postBoss' as const, rewards,
      hp: resources.hp, charge: resources.charge, draftOpen: !this.finished, draftPending: !!rewards.pending, flask: {
      charge: resources.charge, reuseReadyTick: resources.reuseReadyTick, hot: resources.hot,
    } };
  }

  setPlaying(playing: boolean) {
    const status = this.status;
    if (status === 'playing' && !playing || status === 'paused' && playing) this.progress.setPlaying(playing);
  }

  openDraft() {
    if (this.status !== 'playing') return false;
    this.error = null;
    return this.progress.openDraft(this.nextCommand()).ok;
  }

  closeDraft() {
    if (this.draftWindow === 'postBoss') {
      if (this.state.pending) return false;
      this.finished = true;
      return true;
    }
    if (this.draftWindow !== 'draft') return false;
    this.error = null;
    return this.progress.closeDraft(this.nextCommand()).ok;
  }

  retryMid() { return this.progress.retryMid(this.nextCommand()); }

  /** DIAGNOSTIC (CODE-06): fill the main-region counters; the real mid reward and gate run afterwards. */
  injectMainProgress() { return this.progress.injectMainProgress(); }

  /** True during the Regent transform; the host skips `step` and feeds `advanceFreeze` instead. */
  get frozen() { return this.combat.bossFrozen; }

  /** Presentation clock of the transform. Paused or hidden time does not count; returns the ms left. */
  advanceFreeze(deltaMs: number, foreground: boolean) {
    return this.combat.advanceBossFreeze(deltaMs, foreground && this.status === 'playing');
  }

  world(visible: Rect, facing: Point): ActionWorld {
    return { playing: this.status === 'playing', alive: this.player.hp > 0, player: this.player.point, zone: this.player.zone,
      facing, visible, speed: PLAYER_SPEED * this.nodeStats.moveScale, targets: this.combat.actionTargets(true), queries: this.session.queries,
      move: (delta, dashing) => {
        const { point, zone } = this.player;
        const bodies = [];
        if (!dashing && (delta.x || delta.y)) {
          const reach = PLAYER_RADIUS + Math.hypot(delta.x, delta.y);
          for (const actor of this.combat.movementBodies(zone)) {
            const bound = reach + actor.radius;
            if (actor.hp > 0 && actor.zone === zone &&
                Math.abs(actor.point.x - point.x) <= bound && Math.abs(actor.point.y - point.y) <= bound) bodies.push(actor);
          }
        }
        const moved = this.progress.move(point, delta, bodies);
        this.player.point = moved.point;
        return moved;
      } };
  }

  step(frame: ActionFrame, world: ActionWorld) {
    const skills = this.skills;
    const action = this.progress.stepActions(this.combat, this.player, frame, world, skills.loadout);
    if (!action) return null;
    const committed = action.events.find(event => event.type === 'commit');
    const bound = committed && this.windup?.cast === committed.cast ? this.windup.skills : skills;
    const active = this.combat.actions.snapshot().active;
    this.windup = active && 'cast' in active ? this.windup?.cast === active.cast ? this.windup : { cast: active.cast, skills } : null;
    const { emissions, beam, cancelPendingEchoes } = this.main.step(action, bound.main, this.player.id, this.session.queries);
    emissions.push(...this.auxiliary.step(action, bound.aux, this.player.id, world));
    const output = this.progress.stepCombat(this.binding, this.combat, { token: frame.token, tick: action.tick, playing: true,
      player: this.player, emissions, protection: action.protection, cancelPendingEchoes,
      slowFor: actor => this.auxiliary.slowFor(actor, this.session.queries),
      auxSources: this.auxiliary.snapshot() }, this.auxiliary);
    if (!output.ok || !('batch' in output)) return null;
    if (this.devGodMode && this.player.hp < this.nodeStats.maxHP) {
      this.progress.devHealFull(this.player);
    }
    if (output.entry) this.windup = null;
    if (output.verdict) this.retryClear(this.nextCommand(), output.verdict.clearId);
    return { ...output, action, beam, active, cancelPendingEchoes };
  }

  /** Dev Control Panel: toggle 0-cooldown mode (aux skills + dash) and invalidate cached skill loadout. */
  setDevZeroCooldown(enabled: boolean) {
    this.devZeroCooldown = enabled;
    this.combat.actions.devZeroDashCooldown = enabled;
    if (enabled) this.combat.actions.devRefillDash();
    this.currentSkills = null;
  }

  /** Dev Control Panel: equip any active skill into main/sub1/sub2 immediately. */
  devSetSkill(slotId: DungeonSlotId, skillId: SkillId | null) {
    const build = this.state.build;
    const ownedActives =
      skillId && !build.ownedActives.includes(skillId)
        ? [...build.ownedActives, skillId]
        : build.ownedActives;
    const nextSlots = build.slots.map(slot => {
      if (slot.slotId === slotId) return { ...slot, activeId: skillId };
      if (skillId && slot.activeId === skillId) return { ...slot, activeId: null };
      return slot;
    });
    const nextCopies = build.copies.map(copy => {
      if (copy.location !== 'bag' && copy.location.slotId === slotId) {
        const compat = skillId ? (DUNGEON_SUPPORT[copy.supportId] as readonly SkillId[]).includes(skillId) : false;
        if (!compat) return { ...copy, location: 'bag' as const };
      }
      return copy;
    });
    this.progress.devApplyBuild({ ...build, ownedActives, slots: nextSlots, copies: nextCopies });
    this.currentSkills = null;
  }

  /** Dev Control Panel: toggle a support gem on a slot (main/sub1/sub2). */
  devToggleSupport(slotId: DungeonSlotId, supportId: SupportId) {
    const build = this.state.build;
    const slot = build.slots.find(s => s.slotId === slotId);
    if (!slot?.activeId) return;
    const compat = (DUNGEON_SUPPORT[supportId] as readonly SkillId[]).includes(slot.activeId);
    if (!compat) return;

    const existingIdx = build.copies.findIndex(
      c => c.supportId === supportId && c.location !== 'bag' && c.location.slotId === slotId,
    );
    let nextCopies: DungeonBuild['copies'];
    if (existingIdx >= 0) {
      nextCopies = build.copies.map((c, idx) =>
        idx === existingIdx ? { ...c, location: 'bag' as const } : c,
      );
    } else {
      const maxSockets = slotId === 'main' ? 3 : 2;
      const used = new Set(
        build.copies
          .filter(c => c.location !== 'bag' && c.location.slotId === slotId)
          .map(c => (c.location !== 'bag' ? c.location.socketIndex : -1)),
      );
      let freeIdx = -1;
      for (let i = 0; i < maxSockets; i++) {
        if (!used.has(i)) { freeIdx = i; break; }
      }
      const evictSocket = freeIdx < 0 ? maxSockets - 1 : -1;
      const targetSocket = freeIdx >= 0 ? freeIdx : maxSockets - 1;
      const bagIdx = build.copies.findIndex(c => c.supportId === supportId && c.location === 'bag');
      const mapped = build.copies.map((c, idx) => {
        if (evictSocket >= 0 && c.location !== 'bag' && c.location.slotId === slotId && c.location.socketIndex === evictSocket) {
          return { ...c, location: 'bag' as const };
        }
        if (idx === bagIdx) {
          return { ...c, location: { slotId, socketIndex: targetSocket } as const };
        }
        return c;
      });
      nextCopies =
        bagIdx >= 0
          ? mapped
          : [
              ...mapped,
              {
                copyId: `dev:${supportId}:${Date.now()}`,
                supportId,
                location: { slotId, socketIndex: targetSocket } as const,
              },
            ];
    }
    this.progress.devApplyBuild({ ...build, copies: nextCopies });
    this.currentSkills = null;
  }

  devHealFull() {
    this.progress.devHealFull(this.player);
  }

  devClearPacks() {
    for (const actor of this.encounter.actors.values()) {
      if (actor.hp > 0) actor.hp = 0;
    }
  }

  devEnterBoss() {
    this.windup = null;
    this.auxiliary.cleanup();
    return this.progress.devEnterBoss(this.combat, this.player, this.binding);
  }

  devLeaveBoss() {
    this.windup = null;
    this.auxiliary.cleanup();
    this.progress.devLeaveBoss(this.combat, this.player);
  }

  retryClear(header: CommandHeader, clearId: string) {
    if (this.exited || !this.session.matches(header)) return reject('wrong-session');
    const verdict = this.progress.snapshot().verdict;
    if (!verdict || verdict.clearId !== clearId) return reject('wrong-clear');
    if (this.checkpoint) return { ok: true as const, changed: false, checkpoint: this.checkpoint };
    if (this.finished) return { ok: true as const, changed: false, final: true as const };
    if (this.transaction) return reject('busy');
    if (!this.session.playing) return reject('not-playing');
    this.transaction = true;
    try {
      if (!this.staged) {
        const state = this.progress.snapshot();
        let reward;
        try {
          reward = this.trigger(this.run, state.rewards, { runId: this.run.runId, nodeId: state.rewards.nodeId,
            kind: 'boss', playerAlive: true });
        } catch { return this.fail('boss-reward'); }
        // Final depth: K-A grants no draft, so the verdict closes the node as a terminal victory with no checkpoint.
        if (reward.ok && reward.outcome === 'skipped' && reward.reason === 'final-boss') return this.finishFinal(header);
        if (!reward.ok || reward.outcome !== 'pending') return this.fail(reward.ok ? 'invalid-boss-reward' : reward.reason);
        this.staged = { ...verdict, schemaVersion: 1, phase: 'postBoss', revision: 1, rewards: reward.state,
          resources: { hp: state.maxHP, maxHP: state.maxHP, charge: DUNGEON_CLEAR.maxCharge, reuseReadyTick: verdict.endedAtTick,
            hot: null, ward: null, protection: null, auxReady: [verdict.endedAtTick, verdict.endedAtTick], dashCharges: DUNGEON_DASH.charges } };
      }
      const staged = this.staged;
      if (!this.prepareCheckpoint(staged)) return reject(this.error ?? 'wrong-session');
      const cleared = this.session.clear(header);
      if (!cleared.ok) return this.fail(cleared.reason);
      this.checkpoint = staged;
      this.staged = null;
      this.player.hp = staged.resources.hp;
      this.combat.actions.finishAndRefill();
      this.combat.resolver.cleanup();
      this.session.setPlaying(false);
      this.error = null;
      return { ok: true as const, changed: true, checkpoint: staged };
    } finally {
      this.transaction = false;
    }
  }

  private finishFinal(header: CommandHeader) {
    const cleared = this.session.clear(header);
    if (!cleared.ok) return this.fail(cleared.reason);
    this.finished = true;
    this.combat.actions.finishAndRefill();
    this.combat.resolver.cleanup();
    this.session.setPlaying(false);
    this.error = null;
    return { ok: true as const, changed: true, final: true as const };
  }

  claim(command: DungeonRewardCommand) {
    if (this.exited || this.transaction || command.token !== this.session.token) return this.fail('wrong-session');
    const result = this.checkpoint ? claimDungeonReward(this.state, this.context(), command) :
      this.progress.claim(this.nextCommand(), command);
    if (!result.ok) return this.fail(result.reason);
    if (result.changed && this.checkpoint && !this.updateCheckpoint(result.state)) return reject(this.error ?? 'wrong-session');
    this.error = null;
    return result;
  }

  edit(command: DungeonBuildCommand) {
    if (this.exited || this.transaction || command.token !== this.session.token) return this.fail('wrong-session');
    const result = this.checkpoint ? editDungeonBuild(this.state.build, this.context(), command) : this.progress.edit(this.nextCommand(), command);
    if (!result.ok) return this.fail(result.reason);
    if (result.changed && this.checkpoint && !this.updateCheckpoint({ ...this.state, build: result.build })) return reject(this.error ?? 'wrong-session');
    this.error = null;
    return result;
  }

  exit() {
    this.exited = true;
    this.staged = this.checkpoint = null;
    this.progress.exitCombat(this.combat, this.auxiliary);
  }

  get adaptiveScale() { return this.combat.adaptiveScale; }

  /** Read the terminal node outcome in K-B §3.4 / K-X §5.3 envelope format, or null if still in progress. */
  nodeOutcome(): NodeOutcomeEnvelope | null {
    const snap = this.progress.snapshot();
    const { runId, nodeId, depth, build } = this.state;
    if (snap.phase === 'defeat') {
      return {
        kind: 'defeat',
        outcomeId: JSON.stringify([runId, nodeId, 'defeat']),
        runId,
        nodeId,
        depth,
        playerAlive: false,
      };
    }
    if (snap.verdict && (this.status === 'postBoss' || this.status === 'victory' || this.status === 'settling')) {
      const clonedBuild = structuredClone(build);
      if (depth === 9) {
        return {
          kind: 'final-clear',
          outcomeId: snap.verdict.clearId,
          runId,
          nodeId,
          depth: 9,
          playerAlive: true,
          build: clonedBuild,
        };
      }
      return {
        kind: 'normal-clear',
        outcomeId: snap.verdict.clearId,
        runId,
        nodeId,
        depth,
        playerAlive: true,
        build: clonedBuild,
      };
    }
    return null;
  }

  inspect(_alive?: boolean) {
    return { status: this.status, profile: this.profileId, run: this.run, ...this.state, window: this.draftWindow, error: this.lastError,
      progress: this.progressSnapshot(), checkpoint: this.checkpoint, boss: this.combat.bossSnapshot() };
  }

  private context() {
    return { token: this.session.token, runId: this.run.runId, nodeId: this.state.nodeId, window: this.draftWindow };
  }

  private fail(reason: string) { this.error = reason; return reject(reason); }

  private prepareCheckpoint(checkpoint: Checkpoint) {
    try { this.prepare(structuredClone(checkpoint)); }
    catch { this.fail('checkpoint-write'); return false; }
    return !this.exited;
  }

  private updateCheckpoint(rewards: DungeonRewardState) {
    if (!this.checkpoint) return false;
    const next = { ...this.checkpoint, revision: this.checkpoint.revision + 1, rewards };
    this.transaction = true;
    try {
      if (!this.prepareCheckpoint(next)) return false;
      this.checkpoint = next;
      return true;
    } finally {
      this.transaction = false;
    }
  }
}

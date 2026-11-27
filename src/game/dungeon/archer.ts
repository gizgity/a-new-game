import { DUNGEON_ARCHER as ARCHER } from '../config/dungeonEncounters.js';
import { DUNGEON_CAPS } from '../config/dungeonResolution.js';
import { FIXED_STEP } from '../movement.js';
import { archerPose, archerRoute, archerShuffle, nailOnAxis, type ArcherContext, type ArcherKey, type ArcherPose } from './archerGeometry.js';
import { BossMarkers } from './bossMarkers.js';
import type { BossSnapshot } from './bossProfile.js';
import { BossWaves } from './bossWaves.js';
import type { DungeonAttackEmission, DungeonDamageActor, DungeonDamageResolver, DungeonDefense, DungeonPlayerDamageActor } from './damageResolver.js';
import { CELL, distance, EPS, type Point } from './geometry.js';
import { along, impactContains, rayCircleFraction } from './hitGeometry.js';
import { limited } from './packNavigation.js';
import { WorldQueries } from './queries.js';
import { scaleDungeonEnemy, type DungeonNodeStats } from './skillStats.js';
import { aimAt, registerWardenPads, type WardenPad } from './wardenGeometry.js';
import type { WardenEntry } from './warden.js';

type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Phase = 'approach' | 'windup' | 'active' | 'recovery' | 'gap' | 'step' | 'adds' | 'terminal';
type EncounterEnd = 'bossDefeated' | 'defeat' | 'discarded';
type Boss = DungeonDamageActor & { point: Point; zone: 'boss'; maxHP: number };
export type ArcherAttack = Readonly<ArcherPose & { attackId: number; pattern: ArcherKey; startTick: number; commitTick: number;
  endTick: number; nailCast: number | null }>;
type Nail = { point: Point; tick: number; misses: number };
type Segment = Readonly<{ from: Point; length: number }>;
type Shuffle = Readonly<{ from: Point; to: Point; startTick: number; endTick: number }>;
export type HitContext = Readonly<{ time: number; echo: boolean; hop: number }>;
export type ArcherView = Readonly<{ profile: 'archer'; phase: Phase; attack: ArcherAttack | null; nail: { castId: number; point: Point; misses: number } | null;
  hollow: Readonly<{ from: number; until: number }> | null; shuffle: Shuffle | null; segment: Segment | null; unlocked: boolean;
  turn: ArcherKey | null; lungeCount: number; pendingLunge: boolean }>;

export class DungeonArcher {
  static prepare(input: WardenEntry, queries: WorldQueries, resolver: DungeonDamageResolver, node: DungeonNodeStats) {
    if (input.token !== resolver.token || input.maskVersion !== queries.maskVersion ||
        !Number.isSafeInteger(input.bossSpawnId) || input.bossSpawnId <= 0) return null;
    const engaged = new WorldQueries(queries.grid, input.layout);
    engaged.setGate('engaged');
    const pads = registerWardenPads(input.layout, engaged);
    return pads && new DungeonArcher(input, pads, queries, resolver, node);
  }

  readonly actor: Boss;
  private readonly waves: BossWaves;
  private readonly markers: BossMarkers<Nail>;
  private nailCast: number | null = null;
  private phase: Phase = 'approach';
  private attack: ArcherAttack | null = null;
  private phaseStart: number;
  private phaseEnd: number;
  private gapTicks: number = ARCHER.gap;
  private facing: Point;
  private hpBefore: number;
  private turn: ArcherKey | null = null;
  private lastKey: ArcherKey | null = null;
  private route: readonly Point[] = [];
  private routeKey = '';
  private nextSearch = 0;
  private travelled = 0;
  private segment: Segment | null = null;
  private lungeEnd: { kind: 'wall' | 'snag' | 'range'; tick: number } | null = null;
  private snagTick = -1;
  private hollow: { from: number; until: number } | null = null;
  private unlocked = false;
  private lungeCount = 0;
  private pendingLunge = false;
  private shuffle: Shuffle | null = null;
  private terminal: { outcome: EncounterEnd; tick: number; removedAdds: readonly number[] } | null = null;

  private constructor(private readonly input: WardenEntry, pads: readonly WardenPad[],
    private readonly queries: WorldQueries, private readonly resolver: DungeonDamageResolver, private readonly node: DungeonNodeStats) {
    const { identity: { depth, ascension }, bossSpawnId, tick, layout } = input;
    const { hp } = scaleDungeonEnemy({ hp: ARCHER.hp, damage: 0, kind: 'boss' }, depth, ascension, node);
    this.actor = { id: bossSpawnId, role: 'boss', side: 'enemy', zone: 'boss', radius: ARCHER.radius, point: { ...layout.boss }, hp, maxHP: hp };
    this.hpBefore = hp;
    this.phaseStart = tick;
    this.phaseEnd = tick + 1;
    this.facing = aimAt(layout.boss, layout.bossEntry);
    this.markers = new BossMarkers(input.token, bossSpawnId);
    this.waves = new BossWaves(input, bossSpawnId, node, queries, resolver.nextCast, pads, this.actor);
  }

  get actors(): readonly DungeonDamageActor[] { return [this.actor, ...this.waves.adds.actors.values()]; }
  get closed() { return this.terminal !== null; }
  private get area() { return Math.min(ARCHER.maxAreaScale, this.node.monsterAreaScale); }
  private get nail(): Nail | null {
    return this.nailCast === null ? null : this.markers.get(this.input.token, this.nailCast) ?? null;
  }

  snapshot(): BossSnapshot {
    const nail = this.nail;
    const archer: ArcherView = { profile: 'archer', phase: this.phase, attack: this.attack,
      nail: nail && this.nailCast !== null ? { castId: this.nailCast, point: nail.point, misses: nail.misses } : null, hollow: this.hollow && { ...this.hollow },
      shuffle: this.shuffle, segment: this.segment, unlocked: this.unlocked, turn: this.turn, lungeCount: this.lungeCount,
      pendingLunge: this.pendingLunge };
    return { token: this.input.token, identity: this.input.identity, entryTick: this.input.tick, requestId: this.input.requestId,
      profileRevision: ARCHER.revision, bossSpawnId: this.actor.id, maskVersion: this.queries.maskVersion,
      point: this.actor.point, facing: this.facing, hpBefore: this.hpBefore, hp: this.actor.hp, maxHP: this.actor.maxHP,
      // Legacy Warden fields stay inert for Archer; CODE-05 reads `archer`.
      phase: this.phase === 'step' ? 'approach' : this.phase, phaseStart: this.phaseStart, phaseEnd: this.phaseEnd,
      attack: null, head: null, cue: this.waves.cue, queue: [...this.waves.queue], lastSpawnTick: this.waves.lastSpawnTick,
      waveEvent: this.waves.event, adds: [...this.waves.adds.actors.values()].map(actor => ({ ...actor })), terminal: this.terminal, archer };
  }

  /** K-A hook: base direct/AoE hits on the body during hở chuông take ×1.5; echo, hops and secondary hits do not. */
  defenseFor(actor: DungeonDamageActor, _tick: number, contact?: HitContext): DungeonDefense | undefined {
    const hollow = this.hollow;
    if (!hollow || !contact || actor.id !== this.actor.id || contact.echo || contact.hop > 0) return undefined;
    return contact.time >= hollow.from - 1e-9 && contact.time < hollow.until - 1e-9 ? { scale: ARCHER.lunge.hollowScale } : undefined;
  }

  begin(tick: number, player: DungeonPlayerDamageActor, slowFor: (actor: DungeonDamageActor) => number) {
    this.waves.event = null;
    this.hpBefore = this.actor.hp;
    this.segment = null;
    if (this.phase === 'active' && this.attack) {
      if (this.attack.pattern === 'lunge') this.moveLunge(tick);
      else if (tick === this.phaseEnd) this.recover(tick);
    }
    if (this.phase === 'step') this.walkShuffle(tick);
    if (this.phase === 'recovery' && tick === this.phaseEnd) this.setPhase('gap', tick, tick + this.gapTicks);
    if (this.phase === 'gap' && tick === this.phaseEnd) {
      this.attack = null;
      this.setPhase('approach', tick, tick);
    }
    if (this.phase === 'approach' && !this.pose(this.turnFor(player.point), player.point)) this.approach(tick, player.point, slowFor(this.actor));
    this.waves.adds.step(tick, player.point, this.actor, slowFor);
  }

  atDeadline(tick: number, player: DungeonPlayerDamageActor): DungeonAttackEmission[] {
    const emissions = this.waves.adds.commit(tick);
    const attack = this.attack;
    if (!attack || this.phase !== 'active' && (this.phase !== 'windup' || attack.commitTick !== tick)) return emissions;
    const { attackId: cast, pattern, shape, origin } = attack;
    const { depth, ascension } = this.input.identity;
    const { damage } = scaleDungeonEnemy({ hp: ARCHER.hp, damage: ARCHER[pattern].damage, kind: 'boss' }, depth, ascension, this.node);
    const base = { cast, emission: 0, source: `archer.${pattern}`, side: 'enemy' as const, zone: 'boss' as const, owner: this.actor.id, damage };
    const hit = (at: Point, area: Extract<DungeonAttackEmission, { kind: 'impact' }>['shape']) => {
      if (impactContains(area, at, 'boss', this.queries)(player.id, player.point)) emissions.push({ ...base, origin: at, kind: 'impact', shape: area });
    };
    if (this.phase === 'windup') {
      if (this.actor.hp <= 0) return emissions;
      if (pattern === 'nail') {
        // The pulse and the nail share this deadline, whether the Player dodged, was blocked or was hit.
        if (shape.kind === 'disk') hit(origin, shape);
        this.markers.clear();
        this.markers.put(this.input.token, cast, { point: { ...origin }, tick, misses: 0 });
        this.nailCast = cast;
        this.enterRecovery(tick, ARCHER.nail.hold, 0);
        return emissions;
      }
      this.setPhase('active', tick, attack.endTick);
      this.travelled = 0;
      this.lungeEnd = null;
    }
    if (this.phase !== 'active') return emissions;
    if (pattern === 'lunge') {
      const segment = this.segment;
      if (segment && segment.length > EPS) hit(segment.from, { kind: 'beam', direction: attack.aim, length: segment.length, width: ARCHER.lunge.halfWidth * 2 });
    } else if (shape.kind === 'cone' || shape.kind === 'beam') {
      hit(origin, shape);
    }
    return emissions;
  }

  finish(batch: Batch, player: DungeonPlayerDamageActor, register: (ids: readonly number[]) => boolean) {
    const { tick } = batch;
    this.waves.adds.removeDead();
    if (!batch.playerAlive || this.actor.hp <= 0) {
      this.close(tick, batch.playerAlive ? 'bossDefeated' : 'defeat');
      return true;
    }
    if (this.lungeEnd?.tick === tick && this.phase === 'active') this.endLunge(tick);
    // Hit and snag in one batch latch on the final HP (K-B §2.5).
    if (this.snagTick === tick && 100 * this.actor.hp <= ARCHER.shuffle.hpPercent * this.actor.maxHP) this.unlocked = true;
    this.waves.track(this.hpBefore, this.actor.hp, this.actor.maxHP);
    const { cue } = this.waves;
    if (cue && tick === cue.endTick) {
      if (!this.waves.finish(tick, player, register)) return false;
      this.setPhase('approach', tick, tick + 1);
      return true;
    }
    if (this.phase !== 'approach' || tick < this.phaseEnd) return true;
    if (this.waves.retryAt === null && this.startWave(tick, player)) return true;
    if (!this.startTurn(tick, player) && this.waves.retryAt !== null && tick >= this.waves.retryAt) this.startWave(tick, player);
    return true;
  }

  close(tick: number, outcome: EncounterEnd) {
    if (this.terminal) return;
    this.terminal = { outcome, tick, removedAdds: this.waves.clear() };
    this.markers.clear();
    this.nailCast = null;
    this.hollow = this.shuffle = this.segment = this.attack = this.turn = null;
    this.lungeEnd = null;
    this.route = [];
    this.setPhase('terminal', tick, tick);
  }

  private setPhase(phase: Phase, start: number, end: number) {
    this.phase = phase;
    this.phaseStart = start;
    this.phaseEnd = end;
  }

  private enterRecovery(tick: number, recovery: number, gap: number) {
    this.gapTicks = gap;
    this.setPhase('recovery', tick, tick + recovery);
  }

  private context(nail: Point | null = this.nail?.point ?? null): ArcherContext {
    return { area: this.area, nail, facing: this.facing, queries: this.queries };
  }

  private pose(key: ArcherKey, player: Point, from: Point = this.actor.point) {
    return archerPose(key, from, player, this.context());
  }

  /** K-B §2.5 turn choice. Locked once picked, until the move starts. */
  private turnFor(player: Point): ArcherKey {
    if (this.turn) return this.turn;
    const nail = this.nail, boss = this.actor.point;
    let key: ArcherKey;
    if (!nail) key = 'nail';
    else if (nail.misses >= ARCHER.missesBeforeCord) key = 'cord';
    else if (this.lastKey === 'nail' || this.lastKey === 'wing') key = 'lunge';
    else {
      const gap = distance(boss, player);
      const blocked = gap > EPS && nailOnAxis(boss, aimAt(boss, player), ARCHER.lunge.maxLength, nail.point) === null;
      key = gap <= ARCHER.wing.radius * this.area ? 'wing' : gap > ARCHER.lunge.maxLength && blocked ? 'cord' : 'lunge';
    }
    return this.turn = key;
  }

  private startWave(tick: number, player: DungeonPlayerDamageActor) {
    if (!this.waves.start(tick, player, this.input.token)) return false;
    this.setPhase('adds', tick, this.waves.cue!.endTick);
    return true;
  }

  private startTurn(tick: number, player: DungeonPlayerDamageActor) {
    const key = this.turnFor(player.point), pose = this.pose(key, player.point);
    if (!pose) return false;
    if (key === 'lunge' && !this.pendingLunge && this.unlocked && ++this.lungeCount % ARCHER.shuffle.every === 0) {
      const to = archerShuffle(this.actor.point, player.point, this.nail?.point ?? null, this.queries);
      if (to) {
        this.shuffle = { from: { ...this.actor.point }, to, startTick: tick, endTick: tick + ARCHER.shuffle.ticks };
        this.pendingLunge = true;
        this.route = [];
        this.setPhase('step', tick, this.shuffle.endTick);
        return true;
      }
    }
    const spec = ARCHER[key];
    const commitTick = tick + spec.windup;
    const active = key === 'lunge' ? ARCHER.lunge.activeTicks : key === 'nail' ? 0 : ARCHER[key].active;
    this.attack = { ...pose, attackId: this.resolver.nextCast(), pattern: key, startTick: tick, commitTick, endTick: commitTick + active,
      nailCast: key === 'cord' ? this.nailCast : null };
    this.facing = pose.aim;
    this.lastKey = key;
    this.turn = null;
    this.pendingLunge = false;
    this.waves.retryAt = null;
    this.route = [];
    this.setPhase('windup', tick, commitTick);
    return true;
  }

  private approach(tick: number, player: Point, slow: number) {
    const from = this.actor.point, key = this.turnFor(player), ctx = this.context();
    const cell = `${Math.floor(player.x / CELL)},${Math.floor(player.y / CELL)}/${this.queries.maskVersion}/${key}`;
    const goal = this.route.at(-1), next = this.route[0];
    const sweep = next && this.queries.sweepDisc(from, next, ARCHER.radius, 'boss');
    if (cell !== this.routeKey || !goal || !next || !sweep?.ok || sweep.hit || !archerPose(key, goal, player, ctx)) {
      this.route = [];
      if (tick < this.nextSearch) return;
      this.routeKey = cell;
      this.nextSearch = tick + ARCHER.replanTicks;
      this.route = archerRoute(key, from, player, ctx);
    }
    const target = this.route[0];
    if (!target) return;
    const step = ARCHER.speed * FIXED_STEP * Math.min(ARCHER.maxMoveScale, this.node.monsterMoveScale) *
      (1 - Math.min(DUNGEON_CAPS.bossSlow, Math.max(0, slow)));
    this.actor.point = this.queries.move(from, limited({ x: target.x - from.x, y: target.y - from.y }, step), ARCHER.radius, 'boss');
    if (distance(from, this.actor.point) > EPS) this.facing = aimAt(from, this.actor.point);
    if (distance(this.actor.point, target) <= EPS) this.route = this.route.slice(1);
  }

  /** Harmless 36-tick side step. A blocked step stops at the last valid position and the turn is re-admitted from there. */
  private walkShuffle(tick: number) {
    const plan = this.shuffle;
    if (!plan) return this.setPhase('approach', tick, tick);
    const from = this.actor.point, ticks = ARCHER.shuffle.ticks;
    const delta = { x: (plan.to.x - plan.from.x) / ticks, y: (plan.to.y - plan.from.y) / ticks };
    const moved = this.queries.move(from, delta, ARCHER.radius, 'boss');
    const blocked = distance(moved, { x: from.x + delta.x, y: from.y + delta.y }) > EPS;
    this.actor.point = moved;
    if (blocked || tick >= plan.endTick) {
      this.shuffle = null;
      this.setPhase('approach', tick, tick);
    }
  }

  private moveLunge(tick: number) {
    const attack = this.attack!;
    if (tick <= attack.commitTick || this.lungeEnd) return;
    const { maxLength, stepLength, snagRadius, hollowTicks } = ARCHER.lunge;
    const from = this.actor.point, length = Math.min(stepLength, maxLength - this.travelled);
    const to = along(from, attack.aim, length), sweep = this.queries.sweepDisc(from, to, ARCHER.radius, 'boss');
    const wall = sweep.ok ? sweep.hit?.fraction ?? null : 0;
    const nail = this.nail, hit = nail ? rayCircleFraction(from, to, nail.point, snagRadius) : null;
    // K-B tie order: wall/gate, then nail, then Player (Player never stops the beak).
    let kind: 'wall' | 'snag' | 'range' | null = null, fraction = 1;
    if (wall !== null && (hit === null || wall <= hit + 1e-9)) { kind = 'wall'; fraction = wall; }
    else if (hit !== null) { kind = 'snag'; fraction = hit; }
    const travel = kind === 'wall' ? Math.max(0, length * fraction - EPS) : length * fraction;
    const point = along(from, attack.aim, travel);
    this.segment = { from: { ...from }, length: travel };
    this.actor.point = point;
    this.travelled += travel;
    if (kind === 'snag') {
      const time = tick - 1 + fraction;
      this.hollow = { from: time, until: time + hollowTicks };
      this.markers.remove(this.input.token, this.nailCast!);
      this.nailCast = null;
      this.snagTick = tick;
    } else if (!kind && (this.travelled >= maxLength - 1e-9 || tick >= this.phaseEnd)) kind = 'range';
    if (kind) this.lungeEnd = { kind, tick };
  }

  private endLunge(tick: number) {
    const end = this.lungeEnd!;
    this.lungeEnd = null;
    this.attack = { ...this.attack!, endTick: tick };
    if (end.kind === 'snag') return this.enterRecovery(tick, ARCHER.lunge.snagRecovery, ARCHER.gap);
    const nail = this.nail;
    if (nail) nail.misses++;
    this.enterRecovery(tick, ARCHER.lunge.recovery, ARCHER.gap);
  }

  private recover(tick: number) {
    const attack = this.attack!;
    if (attack.pattern === 'cord') {
      // Thu dây retrieves only the nail it captured at S.
      if (attack.nailCast !== null && this.markers.remove(this.input.token, attack.nailCast) && this.nailCast === attack.nailCast) this.nailCast = null;
      this.enterRecovery(tick, ARCHER.cord.recovery, ARCHER.gap);
    } else {
      this.enterRecovery(tick, ARCHER.wing.recovery, ARCHER.gap);
    }
  }
}

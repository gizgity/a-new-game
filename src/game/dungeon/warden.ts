import { DUNGEON_WARDEN as WARDEN } from '../config/dungeonEncounters.js';
import { DUNGEON_CAPS } from '../config/dungeonResolution.js';
import { FIXED_STEP } from '../movement.js';
import type { DungeonAttackEmission, DungeonDamageActor, DungeonDamageResolver, DungeonPlayerDamageActor } from './damageResolver.js';
import { CELL, distance, EPS, type Point } from './geometry.js';
import { impactContains } from './hitGeometry.js';
import { limited } from './packNavigation.js';
import { WorldQueries } from './queries.js';
import type { WorldDefinition, WorldSessionBinding } from './session.js';
import { scaleDungeonEnemy, type DungeonNodeStats } from './skillStats.js';
import { WardenAdds } from './wardenAdds.js';
import { aimAt, registerWardenPads, wardenPose, wardenRoute, type WardenPad, type WardenPattern, type WardenShape } from './wardenGeometry.js';

export type WardenEntry = WorldSessionBinding & Readonly<{
  requestId: string; tick: number; bossSpawnId: number; maskVersion: number; layout: WorldDefinition['layout'];
}>;
type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Phase = 'approach' | 'windup' | 'active' | 'recovery' | 'gap' | 'adds' | 'terminal';
type Attack = Readonly<{ attackId: number; pattern: WardenPattern['key']; startTick: number; commitTick: number; endTick: number;
  origin: Point; aim: Point; shape: WardenShape; escape: Point }>;
type Cue = Readonly<{ waveId: string; threshold: number; pad: WardenPad; startTick: number; endTick: number; maskVersion: number }>;
type WaveEvent = Readonly<{ waveId: string; padId: string; tick: number; outcome: 'spawned' | 'missed'; ids: readonly number[] }>;
type Boss = DungeonDamageActor & { point: Point; zone: 'boss'; maxHP: number };
type EncounterEnd = 'bossDefeated' | 'defeat' | 'discarded';

export class DungeonWarden {
  static prepare(input: WardenEntry, queries: WorldQueries, resolver: DungeonDamageResolver, node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    if (input.token !== resolver.token || input.maskVersion !== queries.maskVersion ||
        !Number.isSafeInteger(input.bossSpawnId) || input.bossSpawnId <= 0) return null;
    // Stage with an isolated engaged mask; only K-W can mutate the live gate.
    const engaged = new WorldQueries(queries.grid, input.layout);
    engaged.setGate('engaged');
    const pads = registerWardenPads(input.layout, engaged);
    return pads && new DungeonWarden(input, pads, queries, resolver, node, adaptive);
  }

  readonly actor: Boss;
  private readonly adds: WardenAdds;
  private readonly queue: number[] = [];
  private readonly reached = new Set<number>();
  private phase: Phase = 'approach';
  private patternIndex = 0;
  private attack: Attack | null = null;
  private phaseStart: number;
  private phaseEnd: number;
  private facing: Point;
  private head: Point | null = null;
  private hpBefore: number;
  private cue: Cue | null = null;
  private waveEvent: WaveEvent | null = null;
  private lastSpawnTick: number | null = null;
  private retryCueAt: number | null = null;
  private route: readonly Point[] = [];
  private routeKey = '';
  private nextSearch = 0;
  private nextSpawnId: number;
  private terminal: { outcome: EncounterEnd; tick: number; removedAdds: readonly number[] } | null = null;

  private readonly bossAdaptive: Readonly<{ hp: number; damage: number }> | undefined;

  private constructor(private readonly input: WardenEntry, private readonly pads: readonly WardenPad[],
    private readonly queries: WorldQueries, private readonly resolver: DungeonDamageResolver, private readonly node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    const { identity: { depth, ascension }, bossSpawnId, tick, layout } = input;
    const { boss, bossEntry } = layout;
    this.bossAdaptive = adaptive ? { hp: adaptive.bossHp, damage: adaptive.damage } : undefined;
    const { hp } = scaleDungeonEnemy({ hp: WARDEN.hp, damage: 0, kind: 'boss' }, depth, ascension, node, undefined, this.bossAdaptive);
    this.actor = { id: bossSpawnId, role: 'boss', side: 'enemy', zone: 'boss', radius: WARDEN.radius, point: { ...boss }, hp, maxHP: hp };
    this.hpBefore = hp;
    this.nextSpawnId = bossSpawnId + 1;
    this.phaseStart = tick;
    this.phaseEnd = tick + 1;
    this.facing = aimAt(boss, bossEntry);
    this.adds = new WardenAdds(input, node, queries, resolver.nextCast, adaptive);
  }

  get actors(): readonly DungeonDamageActor[] { return [this.actor, ...this.adds.actors.values()]; }
  get closed() { return this.terminal !== null; }

  snapshot() {
    return { token: this.input.token, identity: this.input.identity, entryTick: this.input.tick, requestId: this.input.requestId,
      profileRevision: WARDEN.revision, bossSpawnId: this.actor.id, maskVersion: this.queries.maskVersion,
      point: this.actor.point, facing: this.facing, hpBefore: this.hpBefore, hp: this.actor.hp, maxHP: this.actor.maxHP,
      phase: this.phase, phaseStart: this.phaseStart, phaseEnd: this.phaseEnd, attack: this.attack, head: this.head,
      cue: this.cue, queue: [...this.queue], lastSpawnTick: this.lastSpawnTick, waveEvent: this.waveEvent,
      adds: [...this.adds.actors.values()].map(actor => ({ ...actor })), terminal: this.terminal };
  }

  begin(tick: number, player: DungeonPlayerDamageActor, slowFor: (actor: DungeonDamageActor) => number) {
    this.waveEvent = null;
    this.hpBefore = this.actor.hp;
    if (this.phase === 'active' && this.attack?.pattern !== 'hook' && tick === this.phaseEnd) this.recover(tick);
    if (this.phase === 'recovery' && tick === this.phaseEnd) this.setPhase('gap', tick, tick + WARDEN.gap);
    if (this.phase === 'gap' && tick === this.phaseEnd) {
      this.attack = null;
      this.setPhase('approach', tick, tick);
    }
    if (this.phase === 'approach' && !this.pose(player.point)) this.approach(tick, player.point, slowFor(this.actor));
    this.adds.step(tick, player.point, this.actor, slowFor);
  }

  atDeadline(tick: number, player: DungeonPlayerDamageActor): DungeonAttackEmission[] {
    const emissions = this.adds.commit(tick);
    const attack = this.attack;
    if (!attack || this.phase !== 'active' && (this.phase !== 'windup' || attack.commitTick !== tick)) return emissions;
    const { attackId: cast, pattern: source, shape, origin } = attack;
    const pattern = this.pattern;
    const { depth, ascension } = this.input.identity;
    const { damage } = scaleDungeonEnemy({ hp: WARDEN.hp, damage: pattern.damage, kind: 'boss' }, depth, ascension, this.node,
      undefined, this.bossAdaptive);
    const base = { cast, emission: 0, source, side: 'enemy' as const, zone: 'boss' as const, owner: this.actor.id, damage, origin };
    if (this.phase === 'windup' && attack.commitTick === tick) {
      if (this.actor.hp <= 0) return emissions;
      this.setPhase('active', tick, attack.endTick);
      if (shape.kind === 'hook') {
        this.head = origin;
        emissions.push({ ...base, kind: 'volley', direction: attack.aim, radius: shape.radius, contactLOS: true,
          projectile: { count: 1, speed: shape.speed, range: shape.range, pierce: 0, hops: 0 } });
      }
    }
    if (this.phase === 'active' && shape.kind !== 'hook' &&
        impactContains(shape, origin, 'boss', this.queries)(player.id, player.point)) {
      // Reuse the cast identity over the active window, including contacts blocked by Dash or Ward.
      emissions.push({ ...base, kind: 'impact', shape });
    }
    return emissions;
  }

  finish(batch: Batch, player: DungeonPlayerDamageActor, register: (ids: readonly number[]) => boolean) {
    const { tick } = batch;
    this.adds.removeDead();
    if (!batch.playerAlive || this.actor.hp <= 0) {
      this.close(tick, batch.playerAlive ? 'bossDefeated' : 'defeat');
      return true;
    }
    const attack = this.attack;
    if (this.phase === 'active' && attack?.pattern === 'hook') {
      const id = JSON.stringify([this.input.token, attack.attackId, 0, false]);
      const path = batch.paths.find(path => path.family === id);
      if (path) this.head = path.to;
      if (batch.endings.some(end => end.family === id)) this.recover(tick);
    }
    for (const threshold of WARDEN.adds.thresholds) {
      const mark = threshold * this.actor.maxHP;
      if (!this.reached.has(threshold) && 100 * this.hpBefore > mark && 100 * this.actor.hp <= mark) {
        this.reached.add(threshold);
        this.queue.push(threshold);
      }
    }
    if (this.cue && tick === this.cue.endTick) return this.finishCue(tick, player, register);
    if (this.phase !== 'approach' || tick < this.phaseEnd) return true;
    if (this.retryCueAt === null && this.startCue(tick, player)) return true;
    const pose = this.pose(player.point);
    if (pose) {
      const { pattern } = this;
      const commitTick = tick + pattern.windup;
      const activeTicks = 'active' in pattern ? pattern.active :
        pose.shape.kind === 'hook' ? Math.ceil(pose.shape.clippedLength / (pose.shape.speed * FIXED_STEP) - 1e-9) : 0;
      this.attack = { ...pose, attackId: this.resolver.nextCast(), pattern: pattern.key, startTick: tick,
        commitTick, endTick: commitTick + activeTicks };
      this.facing = pose.aim;
      this.retryCueAt = null;
      this.route = [];
      this.setPhase('windup', tick, commitTick);
    } else if (this.retryCueAt !== null && tick >= this.retryCueAt) {
      this.startCue(tick, player);
    }
    return true;
  }

  close(tick: number, outcome: EncounterEnd) {
    if (this.terminal) return;
    this.terminal = { outcome, tick, removedAdds: this.adds.clear() };
    this.queue.length = 0;
    this.route = [];
    this.attack = this.cue = this.head = null;
    this.retryCueAt = null;
    this.setPhase('terminal', tick, tick);
  }

  private get pattern() { return WARDEN.patterns[this.patternIndex]; }
  private get area() { return Math.min(WARDEN.maxAreaScale, this.node.monsterAreaScale); }

  private setPhase(phase: Phase, start: number, end: number) {
    this.phase = phase;
    this.phaseStart = start;
    this.phaseEnd = end;
  }

  private pose(player: Point) {
    return wardenPose(this.pattern, this.actor.point, player, this.area, this.node.monsterProjectileSpeedScale, this.queries);
  }

  private approach(tick: number, player: Point, slow: number) {
    const from = this.actor.point;
    const key = `${Math.floor(player.x / CELL)},${Math.floor(player.y / CELL)}/${this.queries.maskVersion}`;
    const goal = this.route.at(-1), next = this.route[0];
    const sweep = next && this.queries.sweepDisc(from, next, WARDEN.radius, 'boss');
    if (key !== this.routeKey || !goal || !next || !sweep?.ok || sweep.hit ||
        !wardenPose(this.pattern, goal, player, this.area, this.node.monsterProjectileSpeedScale, this.queries)) {
      this.route = [];
      if (tick < this.nextSearch) return;
      this.routeKey = key;
      this.nextSearch = tick + WARDEN.replanTicks;
      this.route = wardenRoute(this.pattern, from, player, this.area, this.node.monsterProjectileSpeedScale, this.queries);
    }
    const target = this.route[0];
    if (!target) return;
    const step = WARDEN.speed * FIXED_STEP * Math.min(WARDEN.maxMoveScale, this.node.monsterMoveScale) *
      (1 - Math.min(DUNGEON_CAPS.bossSlow, Math.max(0, slow)));
    const delta = limited({ x: target.x - from.x, y: target.y - from.y }, step);
    this.actor.point = this.queries.move(from, delta, WARDEN.radius, 'boss');
    if (distance(from, this.actor.point) > EPS) this.facing = aimAt(from, this.actor.point);
    if (distance(this.actor.point, target) <= EPS) this.route = this.route.slice(1);
  }

  private recover(tick: number) {
    // For the hook, keep the launch snapshot while publishing the actual end of flight.
    if (this.attack?.pattern === 'hook') this.attack = { ...this.attack, endTick: tick };
    this.head = null;
    this.setPhase('recovery', tick, tick + this.pattern.recovery);
    this.patternIndex = (this.patternIndex + 1) % WARDEN.patterns.length;
  }

  private padDistance(pad: WardenPad, player: DungeonPlayerDamageActor) {
    const bodies = [this.actor, ...this.adds.actors.values()];
    let farthest = 0;
    for (const point of pad.slots) {
      const gap = distance(player.point, point);
      if (gap < WARDEN.adds.minRange || !this.queries.canOccupy(point, WARDEN.adds.radius, 'boss') ||
          bodies.some(actor => distance(point, actor.point) <= actor.radius + WARDEN.adds.radius + EPS)) return Infinity;
      farthest = Math.max(farthest, gap);
    }
    return farthest;
  }

  private startCue(tick: number, player: DungeonPlayerDamageActor) {
    const threshold = this.queue[0], endTick = tick + WARDEN.adds.cueTicks;
    if (!threshold || this.adds.actors.size || this.lastSpawnTick !== null && endTick < this.lastSpawnTick + WARDEN.adds.interval) return false;
    let pad: WardenPad | null = null, distance = Infinity;
    for (const candidate of this.pads) {
      const farthest = this.padDistance(candidate, player);
      if (farthest <= WARDEN.adds.maxRange && farthest < distance - 1e-9) {
        pad = candidate;
        distance = farthest;
      }
    }
    if (!pad) return false;
    const waveId = JSON.stringify([this.input.token, this.actor.id, threshold]);
    this.cue = { waveId, threshold, pad, startTick: tick, endTick, maskVersion: this.queries.maskVersion };
    this.setPhase('adds', tick, endTick);
    return true;
  }

  private finishCue(tick: number, player: DungeonPlayerDamageActor, register: (ids: readonly number[]) => boolean) {
    const { waveId, pad, maskVersion } = this.cue!;
    const canSpawn = maskVersion === this.queries.maskVersion && !this.adds.actors.size && Number.isFinite(this.padDistance(pad, player));
    const ids = canSpawn ? pad.slots.map((_, index) => this.nextSpawnId + index) : [];
    if (canSpawn) {
      if (!register(ids)) return false;
      this.adds.spawn(pad, waveId, this.nextSpawnId, tick);
      this.nextSpawnId += ids.length;
      this.queue.shift();
      this.lastSpawnTick = tick;
      this.retryCueAt = null;
    } else {
      this.retryCueAt = tick + WARDEN.gap;
    }
    this.waveEvent = { waveId, padId: pad.id, tick, outcome: canSpawn ? 'spawned' : 'missed', ids };
    this.cue = null;
    this.setPhase('approach', tick, tick + 1);
    return true;
  }
}

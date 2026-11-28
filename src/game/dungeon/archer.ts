import { DUNGEON_ARCHER as ARCHER } from '../config/dungeonEncounters.js';
import { DUNGEON_CAPS } from '../config/dungeonResolution.js';
import { FIXED_STEP } from '../movement.js';
import { archerBackstep, archerPose, archerRoute, archerShuffle, nearestNailOnAxis, type ArcherContext, type ArcherKey, type ArcherPose } from './archerGeometry.js';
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
  endTick: number; nailCast: number | null; extraNailCast: number | null; chain: number; secondAt: number | null }>;
type Nail = { castId: number; point: Point; tick: number; misses: number };
type Segment = Readonly<{ from: Point; length: number }>;
type Shuffle = Readonly<{ from: Point; to: Point; startTick: number; endTick: number; nextPhase: 'approach' | 'recovery'; recoveryTicks: number; gapTicks: number }>;
export type HitContext = Readonly<{ time: number; echo: boolean; hop: number }>;
export type ArcherView = Readonly<{ profile: 'archer'; phase: Phase; attack: ArcherAttack | null;
  nail: { castId: number; point: Point; misses: number } | null;
  nails: readonly { castId: number; point: Point; misses: number }[];
  hollow: Readonly<{ from: number; until: number }> | null; shuffle: Shuffle | null; segment: Segment | null; unlocked: boolean;
  turn: ArcherKey | null; lungeCount: number; pendingLunge: boolean; phase2: boolean }>;

export class DungeonArcher {
  static prepare(input: WardenEntry, queries: WorldQueries, resolver: DungeonDamageResolver, node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    if (input.token !== resolver.token || input.maskVersion !== queries.maskVersion ||
        !Number.isSafeInteger(input.bossSpawnId) || input.bossSpawnId <= 0) return null;
    const engaged = new WorldQueries(queries.grid, input.layout);
    engaged.setGate('engaged');
    const pads = registerWardenPads(input.layout, engaged);
    return pads && new DungeonArcher(input, pads, queries, resolver, node, adaptive);
  }

  readonly actor: Boss;
  private readonly waves: BossWaves;
  private readonly markers: BossMarkers<Nail>;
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
  private pendingChainLunge = false;
  private volleyEnded = 0;
  private volleyExpected = 0;
  private shuffle: Shuffle | null = null;
  private terminal: { outcome: EncounterEnd; tick: number; removedAdds: readonly number[] } | null = null;

  private readonly bossAdaptive: Readonly<{ hp: number; damage: number }> | undefined;

  private constructor(private readonly input: WardenEntry, pads: readonly WardenPad[],
    private readonly queries: WorldQueries, private readonly resolver: DungeonDamageResolver, private readonly node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    const { identity: { depth, ascension }, bossSpawnId, tick, layout } = input;
    this.bossAdaptive = adaptive ? { hp: adaptive.bossHp, damage: adaptive.damage } : undefined;
    const { hp } = scaleDungeonEnemy({ hp: ARCHER.hp, damage: 0, kind: 'boss' }, depth, ascension, node, undefined, this.bossAdaptive);
    this.actor = { id: bossSpawnId, role: 'boss', side: 'enemy', zone: 'boss', radius: ARCHER.radius, point: { ...layout.boss }, hp, maxHP: hp };
    this.hpBefore = hp;
    this.phaseStart = tick;
    this.phaseEnd = tick + 1;
    this.facing = aimAt(layout.boss, layout.bossEntry);
    this.markers = new BossMarkers(input.token, bossSpawnId);
    this.waves = new BossWaves(input, bossSpawnId, node, queries, resolver.nextCast, pads, this.actor, adaptive);
  }

  get actors(): readonly DungeonDamageActor[] { return [this.actor, ...this.waves.adds.actors.values()]; }
  get closed() { return this.terminal !== null; }
  private get area() { return Math.min(ARCHER.maxAreaScale, this.node.monsterAreaScale); }
  private get phase2() { return 100 * this.actor.hp <= ARCHER.shuffle.hpPercent * this.actor.maxHP; }
  private get nails(): readonly Nail[] { return this.markers.values(); }
  private get primaryNail(): Nail | null { const all = this.nails; return all.length ? all[all.length - 1] : null; }

  snapshot(): BossSnapshot {
    const nails = this.nails.map(n => ({ castId: n.castId, point: n.point, misses: n.misses }));
    const nail = nails.length ? nails[nails.length - 1] : null;
    const archer: ArcherView = { profile: 'archer', phase: this.phase, attack: this.attack, nail, nails,
      hollow: this.hollow && { ...this.hollow }, shuffle: this.shuffle, segment: this.segment, unlocked: this.unlocked,
      turn: this.turn, lungeCount: this.lungeCount, pendingLunge: this.pendingLunge, phase2: this.phase2 };
    return { token: this.input.token, identity: this.input.identity, entryTick: this.input.tick, requestId: this.input.requestId,
      profileRevision: ARCHER.revision, bossSpawnId: this.actor.id, maskVersion: this.queries.maskVersion,
      point: this.actor.point, facing: this.facing, hpBefore: this.hpBefore, hp: this.actor.hp, maxHP: this.actor.maxHP,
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
      else if (this.attack.pattern !== 'volley' && tick === this.phaseEnd) this.recover(tick, player.point);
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
    const { damage } = scaleDungeonEnemy({ hp: ARCHER.hp, damage: ARCHER[pattern].damage, kind: 'boss' }, depth, ascension, this.node,
      undefined, this.bossAdaptive);
    const base = { cast, emission: 0, source: `archer.${pattern}`, side: 'enemy' as const, zone: 'boss' as const, owner: this.actor.id, damage };
    const hit = (at: Point, area: Extract<DungeonAttackEmission, { kind: 'impact' }>['shape']) => {
      if (impactContains(area, at, 'boss', this.queries)(player.id, player.point)) emissions.push({ ...base, origin: at, kind: 'impact', shape: area });
    };
    if (this.phase === 'windup') {
      if (this.actor.hp <= 0) return emissions;
      if (pattern === 'nail') {
        if (shape.kind === 'disk') hit(origin, shape);
        const max = ARCHER.nail.maxNails[this.phase2 ? 1 : 0];
        while (this.markers.size >= max) this.markers.remove(this.input.token, this.nails[0].castId);
        this.markers.put(this.input.token, cast, { castId: cast, point: { ...origin }, tick, misses: 0 });
        // Hop back 2D to open a fresh angle after planting the nail.
        const back = archerBackstep(this.actor.point, player.point, ARCHER.nail.backstep, this.queries);
        if (back) this.startHop(tick, back, ARCHER.nail.backstepTicks, 'recovery', Math.max(8, ARCHER.nail.hold - ARCHER.nail.backstepTicks), 0);
        else this.enterRecovery(tick, ARCHER.nail.hold, 0);
        return emissions;
      }
      if (pattern === 'volley') {
        this.setPhase('active', tick, Number.MAX_SAFE_INTEGER);
        const { count, halfAngle, radius, range, speed } = ARCHER.volley;
        const speedScaled = speed * this.node.monsterProjectileSpeedScale;
        this.volleyEnded = 0;
        this.volleyExpected = count + (attack.secondAt !== null ? ARCHER.volley.secondCount : 0);
        emissions.push({ ...base, origin: this.actor.point, kind: 'volley', direction: attack.aim, radius, halfAngle, contactLOS: true,
          projectile: { count, speed: speedScaled, range, pierce: 0, hops: 0 } });
        return emissions;
      }
      this.setPhase('active', tick, attack.endTick);
      this.travelled = 0;
      this.lungeEnd = null;
    }
    if (this.phase !== 'active') return emissions;
    if (pattern === 'volley') {
      if (attack.secondAt !== null && tick === attack.secondAt && this.actor.hp > 0) {
        const { secondCount, secondHalfAngle, radius, range, speed } = ARCHER.volley;
        const aim2 = aimAt(this.actor.point, player.point);
        this.facing = aim2;
        emissions.push({ ...base, emission: 1, origin: this.actor.point, kind: 'volley', direction: aim2, radius, halfAngle: secondHalfAngle,
          contactLOS: true, projectile: { count: secondCount, speed: speed * this.node.monsterProjectileSpeedScale, range, pierce: 0, hops: 0 } });
      }
      return emissions;
    }
    if (pattern === 'lunge') {
      const segment = this.segment;
      if (segment && segment.length > EPS) hit(segment.from, { kind: 'beam', direction: attack.aim, length: segment.length, width: ARCHER.lunge.halfWidth * 2 });
    } else if (shape.kind === 'cone') {
      hit(origin, shape);
    } else if (shape.kind === 'beam') {
      hit(origin, { kind: 'beam', direction: shape.direction, length: shape.length, width: shape.width });
      if (shape.extra) {
        const dir2 = aimAt(shape.extra.from, shape.extra.to);
        hit(shape.extra.from, { kind: 'beam', direction: dir2, length: distance(shape.extra.from, shape.extra.to), width: shape.extra.width });
      }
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
    if (this.phase === 'active' && this.attack?.pattern === 'volley') {
      const f0 = JSON.stringify([this.input.token, this.attack.attackId, 0, false]);
      const f1 = JSON.stringify([this.input.token, this.attack.attackId, 1, false]);
      this.volleyEnded += batch.endings.filter(end => end.family === f0 || end.family === f1).length;
      if (this.volleyEnded >= this.volleyExpected) this.enterRecovery(tick, ARCHER.volley.recovery, ARCHER.gap);
    }
    if (this.lungeEnd?.tick === tick && this.phase === 'active') this.endLunge(tick);
    if (this.snagTick === tick && this.phase2) this.unlocked = true;
    this.waves.track(this.hpBefore, this.actor.hp, this.actor.maxHP);
    const { cue } = this.waves;
    if (cue && tick === cue.endTick) {
      if (!this.waves.finish(tick, player, register)) return false;
      this.setPhase('approach', tick, tick + 1);
      return true;
    }
    if (this.phase !== 'approach' || tick < this.phaseEnd) return true;
    if (!this.pendingChainLunge && this.waves.retryAt === null && this.startWave(tick, player)) return true;
    if (!this.startTurn(tick, player) && this.waves.retryAt !== null && tick >= this.waves.retryAt && !this.pendingChainLunge) this.startWave(tick, player);
    return true;
  }

  close(tick: number, outcome: EncounterEnd) {
    if (this.terminal) return;
    this.terminal = { outcome, tick, removedAdds: this.waves.clear() };
    this.markers.clear();
    this.hollow = this.shuffle = this.segment = this.attack = this.turn = null;
    this.lungeEnd = null;
    this.pendingChainLunge = false;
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

  private startHop(tick: number, to: Point, ticks: number, nextPhase: 'approach' | 'recovery', recoveryTicks: number, gapTicks: number) {
    this.shuffle = { from: { ...this.actor.point }, to, startTick: tick, endTick: tick + ticks, nextPhase, recoveryTicks, gapTicks };
    this.route = [];
    this.setPhase('step', tick, tick + ticks);
  }

  private context(): ArcherContext {
    const all = this.nails.map(n => n.point);
    return { area: this.area, nail: all.length ? all[all.length - 1] : null, nails: all, facing: this.facing, queries: this.queries };
  }

  private pose(key: ArcherKey, player: Point, from: Point = this.actor.point) {
    return archerPose(key, from, player, this.context());
  }

  /** P4-PT-03 turn selection: mobile ranged hunter balancing backstep wing, nail traps, double lunge, feather volley, and cord zip. */
  private turnFor(player: Point): ArcherKey {
    if (this.turn) return this.turn;
    if (this.pendingChainLunge) return this.turn = 'lunge';
    const nails = this.nails, boss = this.actor.point, gap = distance(boss, player);
    const maxNails = ARCHER.nail.maxNails[this.phase2 ? 1 : 0];
    let key: ArcherKey;
    if (gap <= ARCHER.wing.radius * this.area && this.lastKey !== 'wing') key = 'wing';
    else if (!nails.length) key = 'nail';
    else if (nails.some(n => n.misses >= ARCHER.missesBeforeCord)) key = 'cord';
    else if (this.lastKey === 'nail') key = 'lunge';
    else if (this.lastKey === 'wing') key = 'volley';
    else if (this.lastKey === 'lunge') key = nails.length < maxNails ? 'nail' : 'volley';
    else if (this.lastKey === 'volley') {
      const canSnag = gap > EPS && nearestNailOnAxis(boss, aimAt(boss, player), ARCHER.lunge.maxLength, nails.map(n => n.point)) !== null;
      key = canSnag || gap <= ARCHER.lunge.maxLength ? 'lunge' : 'cord';
    } else {
      key = 'lunge';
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
    if (!pose) {
      if (this.pendingChainLunge) { this.pendingChainLunge = false; this.turn = null; }
      return false;
    }
    const chain = this.pendingChainLunge ? 1 : 0;
    if (key === 'lunge' && !chain && !this.pendingLunge && this.unlocked && ++this.lungeCount % ARCHER.shuffle.every === 0) {
      const to = archerShuffle(this.actor.point, player.point, this.primaryNail?.point ?? null, this.queries);
      if (to) {
        this.pendingLunge = true;
        this.startHop(tick, to, ARCHER.shuffle.ticks, 'approach', 0, 0);
        return true;
      }
    }
    const windup = key === 'lunge' && chain ? ARCHER.lunge.chainWindup : ARCHER[key].windup;
    const commitTick = tick + windup;
    const active = key === 'lunge' ? ARCHER.lunge.activeTicks : key === 'nail' || key === 'volley' ? 0 : ARCHER[key].active;
    const nails = this.nails;
    this.attack = { ...pose, attackId: this.resolver.nextCast(), pattern: key, startTick: tick, commitTick, endTick: commitTick + active,
      nailCast: key === 'cord' && nails.length ? nails[0].castId : null,
      extraNailCast: key === 'cord' && nails.length > 1 ? nails[1].castId : null,
      chain, secondAt: key === 'volley' && this.phase2 ? commitTick + ARCHER.volley.secondDelay : null };
    this.facing = pose.aim;
    this.lastKey = key;
    this.turn = null;
    this.pendingLunge = false;
    this.pendingChainLunge = false;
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

  /** Harmless vault / backstep / cord-zip hop. A blocked hop stops at the last valid position. */
  private walkShuffle(tick: number) {
    const plan = this.shuffle;
    if (!plan) return this.setPhase('approach', tick, tick);
    const from = this.actor.point, ticks = Math.max(1, plan.endTick - plan.startTick);
    const delta = { x: (plan.to.x - plan.from.x) / ticks, y: (plan.to.y - plan.from.y) / ticks };
    const moved = this.queries.move(from, delta, ARCHER.radius, 'boss');
    const blocked = distance(moved, { x: from.x + delta.x, y: from.y + delta.y }) > EPS;
    this.actor.point = moved;
    if (blocked || tick >= plan.endTick) {
      this.shuffle = null;
      if (plan.nextPhase === 'recovery') this.enterRecovery(tick, plan.recoveryTicks, plan.gapTicks);
      else this.setPhase('approach', tick, tick);
    }
  }

  private moveLunge(tick: number) {
    const attack = this.attack!;
    if (tick <= attack.commitTick || this.lungeEnd) return;
    const { maxLength, stepLength, snagRadius, hollowTicks } = ARCHER.lunge;
    const from = this.actor.point, length = Math.min(stepLength, maxLength - this.travelled);
    const to = along(from, attack.aim, length), sweep = this.queries.sweepDisc(from, to, ARCHER.radius, 'boss');
    const wall = sweep.ok ? sweep.hit?.fraction ?? null : 0;
    let bestNail: Nail | null = null, hit: number | null = null;
    for (const nail of this.nails) {
      const f = rayCircleFraction(from, to, nail.point, snagRadius);
      if (f !== null && (hit === null || f < hit)) { hit = f; bestNail = nail; }
    }
    let kind: 'wall' | 'snag' | 'range' | null = null, fraction = 1;
    if (wall !== null && (hit === null || wall <= hit + 1e-9)) { kind = 'wall'; fraction = wall; }
    else if (hit !== null) { kind = 'snag'; fraction = hit; }
    const travel = kind === 'wall' ? Math.max(0, length * fraction - EPS) : length * fraction;
    const point = along(from, attack.aim, travel);
    this.segment = { from: { ...from }, length: travel };
    this.actor.point = point;
    this.travelled += travel;
    if (kind === 'snag' && bestNail) {
      const time = tick - 1 + fraction;
      this.hollow = { from: time, until: time + hollowTicks };
      this.markers.remove(this.input.token, bestNail.castId);
      this.snagTick = tick;
    } else if (!kind && (this.travelled >= maxLength - 1e-9 || tick >= this.phaseEnd)) kind = 'range';
    if (kind) this.lungeEnd = { kind, tick };
  }

  private endLunge(tick: number) {
    const end = this.lungeEnd!, attack = this.attack!;
    this.lungeEnd = null;
    this.attack = { ...attack, endTick: tick };
    if (end.kind === 'snag') return this.enterRecovery(tick, ARCHER.lunge.snagRecovery, ARCHER.gap);
    for (const nail of this.nails) nail.misses++;
    // Phase 2 Double Beak Dive: a missed first lunge chains directly into a fast second lunge!
    if (this.phase2 && attack.chain === 0) {
      this.pendingChainLunge = true;
      this.attack = null;
      this.setPhase('approach', tick, tick);
      return;
    }
    this.enterRecovery(tick, ARCHER.lunge.recovery, ARCHER.gap);
  }

  private recover(tick: number, player: Point) {
    const attack = this.attack!;
    if (attack.pattern === 'cord') {
      const target = attack.nailCast !== null ? this.markers.get(this.input.token, attack.nailCast) : null;
      if (attack.nailCast !== null) this.markers.remove(this.input.token, attack.nailCast);
      if (attack.extraNailCast !== null) this.markers.remove(this.input.token, attack.extraNailCast);
      // Cord zip: dash to the midpoint of the retrieved cord when far away!
      if (target && distance(this.actor.point, target.point) > ARCHER.cord.zipMinDistance) {
        const mid = { x: (this.actor.point.x + target.point.x) / 2, y: (this.actor.point.y + target.point.y) / 2 };
        const sweep = this.queries.sweepDisc(this.actor.point, mid, ARCHER.radius, 'boss');
        if (sweep.ok && !sweep.hit) {
          this.startHop(tick, mid, ARCHER.cord.zipTicks, 'recovery', ARCHER.cord.recovery, ARCHER.gap);
          return;
        }
      }
      this.enterRecovery(tick, ARCHER.cord.recovery, ARCHER.gap);
    } else {
      // Wing backstep: leap 2.5D away from the Player after slashing!
      const back = archerBackstep(this.actor.point, player, ARCHER.wing.backstep, this.queries);
      if (back) this.startHop(tick, back, ARCHER.wing.backstepTicks, 'recovery', ARCHER.wing.recovery, ARCHER.gap);
      else this.enterRecovery(tick, ARCHER.wing.recovery, ARCHER.gap);
    }
  }
}

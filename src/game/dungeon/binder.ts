import { DUNGEON_BINDER as BINDER } from '../config/dungeonEncounters.js';
import { DUNGEON_CAPS } from '../config/dungeonResolution.js';
import { FIXED_STEP } from '../movement.js';
import { binderBand, binderRoute, binderWitness, type BinderKey, type BinderShape } from './binderGeometry.js';
import { BossMarkers } from './bossMarkers.js';
import type { BossSnapshot } from './bossProfile.js';
import { BossWaves } from './bossWaves.js';
import type { DungeonAttackEmission, DungeonDamageActor, DungeonDamageResolver, DungeonDefense, DungeonPlayerDamageActor } from './damageResolver.js';
import { CELL, distance, EPS, type Point } from './geometry.js';
import { impactContains } from './hitGeometry.js';
import { limited } from './packNavigation.js';
import { WorldQueries } from './queries.js';
import { scaleDungeonEnemy, type DungeonNodeStats } from './skillStats.js';
import { aimAt, registerWardenPads, type WardenPad } from './wardenGeometry.js';
import type { HitContext } from './archer.js';
import type { WardenEntry } from './warden.js';

type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Phase = 'approach' | 'windup' | 'active' | 'recovery' | 'gap' | 'adds' | 'terminal';
type EncounterEnd = 'bossDefeated' | 'defeat' | 'discarded';
type Boss = DungeonDamageActor & { point: Point; zone: 'boss'; maxHP: number };
type Mark = { point: Point; tick: number; seq: number };
type Stuck = Readonly<{ from: number; until: number }>;
/** One hit window. Deadline strikes have `until = from + 1`; `end` is the tick the recovery starts after. */
export type BinderStrike = Readonly<{ emission: number; from: number; until: number; end: number; origin: Point; shape: BinderShape;
  damage: number; mark?: boolean; consume?: number; drop?: boolean }>;
type Plan = Readonly<{ pattern: BinderKey; strikes: readonly BinderStrike[]; set: readonly number[]; reason: string | null }>;
export type BinderAttack = Readonly<{ attackId: number; pattern: BinderKey; turnKey: BinderKey; counted: boolean; startTick: number;
  endTick: number; strikes: readonly BinderStrike[]; set: readonly number[]; reason: string | null; shadow: Point | null; lock: Point | null }>;
export type BinderView = Readonly<{ profile: 'binder'; phase: Phase; attack: BinderAttack | null;
  marks: readonly Readonly<Mark>[]; stuck: Stuck | null; phase2: boolean; pair: { index: number; pos: number; mid: boolean } | null;
  rotation: number; turn: BinderKey | null; reason: string | null }>;

const ORDER: readonly BinderKey[] = ['seal', 'descend', 'ring', 'cross'];
const PAIRS: readonly (readonly [BinderKey, BinderKey])[] = [['seal', 'descend'], ['ring', 'burst']];
const recoveryOf = (key: BinderKey) => key === 'seal' ? BINDER.seal.recovery : key === 'ring' ? BINDER.ring.recovery :
  key === 'cross' ? BINDER.cross.recovery : key === 'descend' ? BINDER.descend.recovery : BINDER.burst.recovery;

export class DungeonBinder {
  static prepare(input: WardenEntry, queries: WorldQueries, resolver: DungeonDamageResolver, node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    if (input.token !== resolver.token || input.maskVersion !== queries.maskVersion ||
        !Number.isSafeInteger(input.bossSpawnId) || input.bossSpawnId <= 0) return null;
    const engaged = new WorldQueries(queries.grid, input.layout);
    engaged.setGate('engaged');
    const pads = registerWardenPads(input.layout, engaged);
    return pads && new DungeonBinder(input, pads, queries, resolver, node, adaptive);
  }

  readonly actor: Boss;
  private readonly waves: BossWaves;
  private readonly markers: BossMarkers<Mark>;
  private markSeq = 0;
  private phase: Phase = 'approach';
  private attack: BinderAttack | null = null;
  private phaseStart: number;
  private phaseEnd: number;
  private gapTicks: number = BINDER.gap;
  private facing: Point;
  private hpBefore: number;
  private turn: BinderKey | null = null;
  private lastTurn: BinderKey | null = null;
  private reason: string | null = null;
  private rotation = 0;
  private phase2 = false;
  private pairIndex = 0;
  private pairPos = 0;
  private pairMid = false;
  private route: readonly Point[] = [];
  private routeKey = '';
  private nextSearch = 0;
  private stuckAt = -1;
  private stuck: Stuck | null = null;
  private terminal: { outcome: EncounterEnd; tick: number; removedAdds: readonly number[] } | null = null;

  private readonly bossAdaptive: Readonly<{ hp: number; damage: number }> | undefined;

  private constructor(private readonly input: WardenEntry, pads: readonly WardenPad[],
    private readonly queries: WorldQueries, private readonly resolver: DungeonDamageResolver, private readonly node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    const { identity: { depth, ascension }, bossSpawnId, tick, layout } = input;
    this.bossAdaptive = adaptive ? { hp: adaptive.bossHp, damage: adaptive.damage } : undefined;
    const { hp } = scaleDungeonEnemy({ hp: BINDER.hp, damage: 0, kind: 'boss' }, depth, ascension, node, undefined, this.bossAdaptive);
    this.actor = { id: bossSpawnId, role: 'boss', side: 'enemy', zone: 'boss', radius: BINDER.radius, point: { ...layout.boss }, hp, maxHP: hp };
    this.hpBefore = hp;
    this.phaseStart = tick;
    this.phaseEnd = tick + 1;
    this.facing = aimAt(layout.boss, layout.bossEntry);
    this.markers = new BossMarkers(input.token, bossSpawnId);
    this.waves = new BossWaves(input, bossSpawnId, node, queries, resolver.nextCast, pads, this.actor, adaptive);
  }

  get actors(): readonly DungeonDamageActor[] { return [this.actor, ...this.waves.adds.actors.values()]; }
  get closed() { return this.terminal !== null; }
  private get area() { return Math.min(BINDER.maxAreaScale, this.node.monsterAreaScale); }
  private get marks() { return this.markers.values(); }

  snapshot(): BossSnapshot {
    const binder: BinderView = { profile: 'binder', phase: this.phase, attack: this.attack,
      marks: this.marks.map(mark => ({ ...mark })), stuck: this.stuck && { ...this.stuck }, phase2: this.phase2,
      pair: this.phase2 ? { index: this.pairIndex, pos: this.pairPos, mid: this.pairMid } : null,
      rotation: this.rotation, turn: this.turn, reason: this.reason };
    return { token: this.input.token, identity: this.input.identity, entryTick: this.input.tick, requestId: this.input.requestId,
      profileRevision: BINDER.revision, bossSpawnId: this.actor.id, maskVersion: this.queries.maskVersion,
      point: this.actor.point, facing: this.facing, hpBefore: this.hpBefore, hp: this.actor.hp, maxHP: this.actor.maxHP,
      // Legacy Warden fields stay inert for Binder; CODE-05 reads `binder`.
      phase: this.phase === 'windup' || this.phase === 'active' ? 'approach' : this.phase, phaseStart: this.phaseStart, phaseEnd: this.phaseEnd,
      attack: null, head: null, cue: this.waves.cue, queue: [...this.waves.queue], lastSpawnTick: this.waves.lastSpawnTick,
      waveEvent: this.waves.event, adds: [...this.waves.adds.actors.values()].map(actor => ({ ...actor })), terminal: this.terminal, binder };
  }

  /** K-A hook: while Binder is kẹt, base direct/AoE hits on the body take ×1.5; echo, hops and secondary hits do not. */
  defenseFor(actor: DungeonDamageActor, _tick: number, contact?: HitContext): DungeonDefense | undefined {
    const stuck = this.stuck;
    if (!stuck || !contact || actor.id !== this.actor.id || contact.echo || contact.hop > 0) return undefined;
    return contact.time >= stuck.from - 1e-9 && contact.time < stuck.until - 1e-9 ? { scale: BINDER.descend.stuckScale } : undefined;
  }

  begin(tick: number, player: DungeonPlayerDamageActor, slowFor: (actor: DungeonDamageActor) => number) {
    this.waves.event = null;
    this.hpBefore = this.actor.hp;
    if ((this.phase === 'windup' || this.phase === 'active') && this.attack) this.progress(tick, player);
    if (this.phase === 'recovery' && tick === this.phaseEnd) this.setPhase('gap', tick, tick + this.gapTicks);
    if (this.phase === 'gap' && tick === this.phaseEnd) {
      this.attack = null;
      this.setPhase('approach', tick, tick);
    }
    if (this.phase === 'approach' && !this.plan(this.turnFor(), tick, player.point)) this.approach(tick, player.point, slowFor(this.actor));
    this.waves.adds.step(tick, player.point, this.actor, slowFor);
  }

  atDeadline(tick: number, player: DungeonPlayerDamageActor): DungeonAttackEmission[] {
    const emissions = this.waves.adds.commit(tick);
    const attack = this.attack;
    if (!attack || this.phase !== 'windup' && this.phase !== 'active' || this.actor.hp <= 0) return emissions;
    const { depth, ascension } = this.input.identity;
    for (const strike of attack.strikes) {
      if (tick < strike.from || tick >= strike.until) continue;
      if (this.phase === 'windup') this.setPhase('active', tick, attack.endTick);
      const { damage } = scaleDungeonEnemy({ hp: BINDER.hp, damage: strike.damage, kind: 'boss' }, depth, ascension, this.node,
        undefined, this.bossAdaptive);
      if (impactContains(strike.shape, strike.origin, 'boss', this.queries)(player.id, player.point)) {
        emissions.push({ cast: attack.attackId, emission: strike.emission, source: `binder.${attack.pattern}`, side: 'enemy', zone: 'boss',
          owner: this.actor.id, damage, origin: strike.origin, kind: 'impact', shape: strike.shape });
      }
      if (tick !== strike.from) continue;
      if (strike.mark) this.addMark(strike.origin, tick);
      if (strike.consume !== undefined) this.markers.remove(this.input.token, strike.consume);
      if (strike.drop) this.land(strike.origin, tick);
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
    if ((this.phase === 'windup' || this.phase === 'active') && this.attack && tick === this.attack.endTick) this.endAttack(tick);
    this.waves.track(this.hpBefore, this.actor.hp, this.actor.maxHP);
    const { cue } = this.waves;
    if (cue && tick === cue.endTick) {
      if (!this.waves.finish(tick, player, register)) return false;
      this.setPhase('approach', tick, tick + 1);
      return true;
    }
    if (this.phase !== 'approach' || tick < this.phaseEnd) return true;
    // The pair, Giáng ấn and its kẹt/recovery/gap are one accepted beat: a wave cue opens only between beats.
    if (!this.pairMid && this.waves.retryAt === null && this.startWave(tick, player)) return true;
    if (!this.startTurn(tick, player) && this.waves.retryAt !== null && tick >= this.waves.retryAt && !this.pairMid) this.startWave(tick, player);
    return true;
  }

  close(tick: number, outcome: EncounterEnd) {
    if (this.terminal) return;
    this.terminal = { outcome, tick, removedAdds: this.waves.clear() };
    this.markers.clear();
    this.stuck = this.attack = this.turn = null;
    this.pairMid = false;
    this.route = [];
    this.setPhase('terminal', tick, tick);
  }

  private setPhase(phase: Phase, start: number, end: number) {
    this.phase = phase;
    this.phaseStart = start;
    this.phaseEnd = end;
  }

  private startWave(tick: number, player: DungeonPlayerDamageActor) {
    if (!this.waves.start(tick, player, this.input.token)) return false;
    this.setPhase('adds', tick, this.waves.cue!.endTick);
    return true;
  }

  private cueTicks() { return BINDER.seal.cue[this.phase2 ? 1 : 0]; }

  /** K-B §2.6 turn choice. Locked once picked, until the move completes. */
  private turnFor(): BinderKey {
    if (this.turn) return this.turn;
    if (!this.phase2 && 100 * this.actor.hp <= BINDER.marks.hpPhase2 * this.actor.maxHP) {
      this.phase2 = true;
      this.pairIndex = this.rotation >= 2 ? 1 : 0;
      this.pairPos = 0;
      this.pairMid = false;
    }
    if (this.phase2) return this.turn = PAIRS[this.pairIndex][this.pairPos];
    return this.turn = this.markers.size >= BINDER.marks.burstAt && this.lastTurn !== 'burst' ? 'burst' : ORDER[this.rotation];
  }

  /** Admission for one move from `boss` (K-B §2.6/§4.2). Null means WAIT. */
  private plan(key: BinderKey, tick: number, player: Point, boss: Point = this.actor.point, replaced = false): Plan | null {
    const { queries } = this;
    if (!binderBand(boss, player, queries) || !queries.canOccupy(player, 0, 'boss')) return null;
    const witness = (strikes: readonly BinderStrike[], lead: number) => binderWitness(strikes, boss, player, lead, queries) !== null;
    const make = (pattern: BinderKey, strikes: readonly BinderStrike[], set: readonly number[], reason: string | null): Plan => ({ pattern, strikes, set, reason });
    const cue = this.cueTicks(), area = this.area;
    if (key === 'seal') {
      const from = tick + cue;
      const strike: BinderStrike = { emission: 0, from, until: from + 1, end: from, origin: { ...player }, shape: { kind: 'disk', radius: BINDER.seal.radius * area },
        damage: BINDER.seal.damage, mark: true };
      return witness([strike], cue) ? make('seal', [strike], [], null) : null;
    }
    if (key === 'ring') {
      const c = tick + BINDER.ring.windup, o = { ...boss };
      const ringStrike: BinderStrike = { emission: 0, from: c, until: c + BINDER.ring.active, end: c + BINDER.ring.active, origin: o,
        shape: { kind: 'ring', inner: BINDER.ring.inner, outer: BINDER.ring.outer * area }, damage: BINDER.ring.damage };
      const coreStrike: BinderStrike = { emission: 1, from: c + BINDER.ring.coreAt, until: c + BINDER.ring.coreAt + BINDER.ring.active,
        end: c + BINDER.ring.coreAt + BINDER.ring.active, origin: o, shape: { kind: 'disk', radius: BINDER.ring.core }, damage: BINDER.ring.damage };
      const safe1 = binderWitness([ringStrike], boss, player, BINDER.ring.windup, queries);
      if (!safe1) return null;
      return binderWitness([coreStrike], boss, safe1, BINDER.ring.coreAt, queries) !== null
        ? make('ring', [ringStrike, coreStrike], [], null)
        : null;
    }
    if (key === 'descend') return make('descend', [], [], null);
    const cross = (marks: readonly Mark[], reason: string | null) => {
      const c = tick + BINDER.cross.windup, direction = aimAt(boss, player);
      let set = marks;
      for (;;) {
        const centers = set.length ? set.map(mark => mark.point) : [player];
        const strikes: BinderStrike[] = centers.map((origin, i) => ({ emission: i, from: c + BINDER.cross.stagger * i,
          until: c + BINDER.cross.stagger * i + BINDER.cross.active, end: c + BINDER.cross.stagger * i + BINDER.cross.active, origin: { ...origin },
          shape: { kind: 'cross', direction, length: BINDER.cross.length, width: 2 * BINDER.cross.halfWidth }, damage: BINDER.cross.damage }));
        if (witness(strikes, BINDER.cross.windup)) return make('cross', strikes, set.map(mark => mark.seq), reason ?? (set.length < marks.length ? 'cross-set-trimmed' : null));
        if (!set.length) return null;
        set = set.slice(1);
      }
    };
    if (key === 'cross') {
      const planned = cross(this.marks.slice(-BINDER.marks.crossSet), null);
      if (planned || replaced) return planned;
      // No witness even for the Player-centred cross: Kích ấn when marks remain, otherwise Ấn truy.
      const other = this.plan(this.markers.size ? 'burst' : 'seal', tick, player, boss, true);
      return other && { ...other, reason: 'cross-no-witness' };
    }
    // burst
    let marks = this.marks;
    if (!marks.length) return replaced ? null : cross([], 'burst-empty');
    while (marks.length) {
      const c = tick + BINDER.burst.windup;
      const strikes: BinderStrike[] = marks.map((mark, i) => ({ emission: i, from: c + BINDER.burst.stagger * i, until: c + BINDER.burst.stagger * i + 1,
        end: c + BINDER.burst.stagger * i, origin: { ...mark.point }, shape: { kind: 'disk', radius: BINDER.burst.radius * area },
        damage: BINDER.burst.damage, consume: mark.seq }));
      if (witness(strikes, BINDER.burst.windup)) return make('burst', strikes, marks.map(mark => mark.seq), marks.length < this.markers.size ? 'burst-set-trimmed' : null);
      marks = marks.slice(1);
    }
    return null;
  }

  private startTurn(tick: number, player: DungeonPlayerDamageActor) {
    const key = this.turnFor(), planned = this.plan(key, tick, player.point);
    if (!planned) return false;
    const counted = !(key === 'burst' && !this.phase2);
    const endTick = planned.pattern === 'seal' ? tick + this.cueTicks() + BINDER.seal.stagger * (BINDER.seal.count - 1) :
      planned.pattern === 'descend' ? Number.MAX_SAFE_INTEGER : Math.max(...planned.strikes.map(strike => strike.end));
    this.attack = { attackId: this.resolver.nextCast(), pattern: planned.pattern, turnKey: key, counted, startTick: tick, endTick,
      strikes: planned.strikes, set: planned.set, reason: planned.reason, shadow: planned.pattern === 'descend' ? { ...player.point } : null, lock: null };
    this.reason = planned.reason;
    this.facing = aimAt(this.actor.point, player.point);
    this.turn = null;
    this.waves.retryAt = null;
    this.route = [];
    this.setPhase('windup', tick, endTick);
    return true;
  }

  /** Per-tick work inside a move: Ấn truy captures dấu 2/3 at S+14i, Giáng ấn chases and locks. */
  private progress(tick: number, player: DungeonPlayerDamageActor) {
    const attack = this.attack!, dt = tick - attack.startTick;
    if (attack.pattern === 'seal') {
      const { stagger, count, radius, damage } = BINDER.seal;
      if (dt <= 0 || dt % stagger !== 0 || dt / stagger >= count) return;
      const index = dt / stagger, from = tick + this.cueTicks();
      const valid = this.queries.canOccupy(player.point, 0, 'boss') && this.queries.lineOfSight(this.actor.point, player.point, 'boss');
      const strikes = valid ? [...attack.strikes, { emission: index, from, until: from + 1, end: from, origin: { ...player.point },
        shape: { kind: 'disk', radius: radius * this.area } as BinderShape, damage, mark: true }] : attack.strikes;
      this.attack = { ...attack, strikes, endTick: index === count - 1 ? Math.max(...strikes.map(strike => strike.end)) : attack.endTick };
      return;
    }
    if (attack.pattern !== 'descend' || attack.lock) return;
    const { chase, retry, maxWait, drop, radius, damage } = BINDER.descend;
    this.attack = { ...attack, shadow: { ...player.point } };
    if (dt < chase || (dt - chase) % retry !== 0) return;
    const { queries } = this, strike: BinderStrike = { emission: 0, from: tick + drop, until: tick + drop + 1, end: tick + drop,
      origin: { ...player.point }, shape: { kind: 'disk', radius }, damage, drop: true };
    if (queries.canOccupy(player.point, 0, 'boss') && queries.lineOfSight(this.actor.point, player.point, 'boss') &&
        binderWitness([strike], this.actor.point, player.point, drop, queries)) {
      this.attack = { ...this.attack, strikes: [strike], lock: { ...player.point }, endTick: strike.end };
      this.setPhase(this.phase, this.phaseStart, strike.end);
    } else if (dt >= maxWait) {
      // WAIT for this turn: no hit, the same turn is re-admitted later.
      this.reason = 'descend-wait';
      this.turn = 'descend';
      this.attack = null;
      this.setPhase('approach', tick, tick + 1);
    }
  }

  /** Creates a mark at `point` (K-B §2.6): floor only, <1.5D merges the older mark, oldest dropped past the cap. */
  private addMark(point: Point, tick: number) {
    if (!this.queries.canOccupy(point, 0, 'boss')) return;
    for (const mark of this.marks) if (distance(mark.point, point) < BINDER.marks.merge) this.markers.remove(this.input.token, mark.seq);
    const max = BINDER.marks.max[this.phase2 ? 1 : 0];
    while (this.markers.size >= max) this.markers.remove(this.input.token, this.marks[0].seq);
    const seq = this.markSeq++;
    this.markers.put(this.input.token, seq, { point: { ...point }, tick, seq });
  }

  /** Giáng ấn deadline: body lands on L when it fits; a mark within 0.6D of L is consumed and the Binder is kẹt. */
  private land(at: Point, tick: number) {
    if (this.queries.canOccupy(at, BINDER.descend.body, 'boss')) this.actor.point = { ...at };
    let near: Mark | null = null;
    for (const mark of this.marks) {
      const gap = distance(mark.point, at);
      if (gap <= BINDER.descend.stuckRadius + 1e-9 && (!near || gap < distance(near.point, at) - 1e-9)) near = mark;
    }
    if (near) {
      this.markers.remove(this.input.token, near.seq);
      this.stuckAt = tick;
    } else {
      this.addMark(at, tick);
    }
  }

  private endAttack(tick: number) {
    const attack = this.attack!;
    const stuck = attack.pattern === 'descend' && this.stuckAt === tick;
    if (attack.counted) this.advance();
    this.lastTurn = attack.turnKey;
    if (stuck) this.stuck = { from: tick + 1e-6, until: tick + BINDER.descend.stuck };
    if (this.pairMid) {
      // First move of a pair: the second opens right after, no recovery or gap in between.
      this.attack = null;
      this.setPhase('approach', tick, tick);
      return;
    }
    this.gapTicks = stuck ? BINDER.stuckGap : BINDER.gap;
    this.setPhase('recovery', tick, tick + (stuck ? BINDER.descend.stuck : recoveryOf(attack.pattern)));
  }

  private advance() {
    if (this.phase2) {
      if (this.pairPos === 0) { this.pairPos = 1; this.pairMid = true; }
      else { this.pairPos = 0; this.pairMid = false; this.pairIndex = 1 - this.pairIndex; }
    } else {
      this.rotation = (this.rotation + 1) % ORDER.length;
    }
  }

  private approach(tick: number, player: Point, slow: number) {
    const from = this.actor.point, key = this.turnFor();
    const cell = `${Math.floor(player.x / CELL)},${Math.floor(player.y / CELL)}/${this.queries.maskVersion}/${key}`;
    const goal = this.route.at(-1), next = this.route[0];
    const sweep = next && this.queries.sweepDisc(from, next, BINDER.radius, 'boss');
    if (cell !== this.routeKey || !goal || !next || !sweep?.ok || sweep.hit || !this.plan(key, tick, player, goal)) {
      this.route = [];
      if (tick < this.nextSearch) return;
      this.routeKey = cell;
      this.nextSearch = tick + BINDER.replanTicks;
      this.route = binderRoute(from, player, this.queries, point => this.plan(key, tick, player, point) !== null);
    }
    const target = this.route[0];
    if (!target) return;
    const step = BINDER.speed * FIXED_STEP * Math.min(BINDER.maxMoveScale, this.node.monsterMoveScale) *
      (1 - Math.min(DUNGEON_CAPS.bossSlow, Math.max(0, slow)));
    this.actor.point = this.queries.move(from, limited({ x: target.x - from.x, y: target.y - from.y }, step), BINDER.radius, 'boss');
    if (distance(from, this.actor.point) > EPS) this.facing = aimAt(from, this.actor.point);
    if (distance(this.actor.point, target) <= EPS) this.route = this.route.slice(1);
  }
}

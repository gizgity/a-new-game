import { DUNGEON_REGENT as REGENT } from '../config/dungeonEncounters.js';
import { DUNGEON_CAPS } from '../config/dungeonResolution.js';
import { FIXED_STEP } from '../movement.js';
import { BossWaves } from './bossWaves.js';
import type { BossSnapshot } from './bossProfile.js';
import type { DungeonAttackEmission, DungeonDamageActor, DungeonDamageResolver, DungeonPlayerDamageActor } from './damageResolver.js';
import { CELL, D, distance, EPS, type Point } from './geometry.js';
import { clipBeamLength, impactContains, along, type ImpactShape } from './hitGeometry.js';
import { limited } from './packNavigation.js';
import { WorldQueries } from './queries.js';
import { fanCorridors, regentBand, regentBlinkTarget, regentRoute, regentWitness, stormOrigins, type RegentHazard, type RegentKey } from './regentGeometry.js';
import { scaleDungeonEnemy, type DungeonNodeStats } from './skillStats.js';
import { aimAt, registerWardenPads, type WardenPad } from './wardenGeometry.js';
import type { WardenEntry } from './warden.js';

type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Phase = 'approach' | 'blink' | 'windup' | 'active' | 'recovery' | 'gap' | 'adds' | 'terminal';
type EncounterEnd = 'bossDefeated' | 'defeat' | 'discarded';
type Boss = DungeonDamageActor & { point: Point; zone: 'boss'; maxHP: number };
/** One hit window `[from, until)`; deadline strikes use `until = from + 1`. */
export type RegentStrike = Readonly<{ emission: number; from: number; until: number; origin: Point; shape: ImpactShape; damage: number }>;
export type RegentVolley = Readonly<{ count: number; speed: number; radius: number; range: number; halfAngle: number; damage: number; direction: Point;
  secondAt?: number; secondCount?: number; secondHalfAngle?: number }>;
export type RegentStormShard = Readonly<{ origin: Point; direction: Point }>;
export type RegentStorm = Readonly<{ fireTick: number; shards: readonly RegentStormShard[]; speed: number; radius: number; range: number; damage: number }>;
export type RegentBlink = Readonly<{ from: Point; to: Point; startTick: number; endTick: number; nextKey: RegentKey; fast: boolean }>;
export type RegentAttack = Readonly<{ attackId: number; key: RegentKey; phase2: boolean; startTick: number; commitTick: number; endTick: number;
  origin: Point; aim: Point; strikes: readonly RegentStrike[]; volley: RegentVolley | null; storm: RegentStorm | null; doubleStep?: number }>;
export type RegentTransform = Readonly<{ tick: number; elapsedMs: number; durationMs: number; done: boolean }>;
export type RegentView = Readonly<{ profile: 'regent'; phase: Phase; attack: RegentAttack | null; blink: RegentBlink | null; phase2: boolean;
  transform: RegentTransform | null; rotation: number; combo: boolean; kind: 'normal-clear' | 'final-clear' | 'defeat' | null }>;
type Plan = Readonly<{ key: RegentKey; strikes: readonly RegentStrike[]; volley: RegentVolley | null; storm: RegentStorm | null;
  aim: Point; commit: number; end: number; doubleStep?: number }>;

type StepSpec = Readonly<{ key: RegentKey; blinkFirst?: boolean }>;
const ROTATION: readonly (readonly StepSpec[])[] = [
  [{ key: 'pierce' }, { key: 'fan' }, { key: 'seals' }, { key: 'pierce', blinkFirst: true }],
  [{ key: 'pierce' }, { key: 'fan' }, { key: 'slam', blinkFirst: true }, { key: 'storm' }],
];
const OPEN = Number.MAX_SAFE_INTEGER;
const recoveryOf = (key: RegentKey, doubleStep?: number) =>
  key === 'slam' && doubleStep === 2 ? REGENT.slam.doubleRecovery : REGENT[key].recovery;

export class DungeonRegent {
  static prepare(input: WardenEntry, queries: WorldQueries, resolver: DungeonDamageResolver, node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    if (input.token !== resolver.token || input.maskVersion !== queries.maskVersion ||
        !Number.isSafeInteger(input.bossSpawnId) || input.bossSpawnId <= 0) return null;
    const engaged = new WorldQueries(queries.grid, input.layout);
    engaged.setGate('engaged');
    const pads = registerWardenPads(input.layout, engaged);
    return pads && new DungeonRegent(input, pads, queries, resolver, node, adaptive);
  }

  readonly actor: Boss;
  private readonly waves: BossWaves;
  private phase: Phase = 'approach';
  private attack: RegentAttack | null = null;
  private blink: RegentBlink | null = null;
  private phaseStart: number;
  private phaseEnd: number;
  private gapTicks: number = REGENT.gap;
  private facing: Point;
  private hpBefore: number;
  private rotation = 0;
  private phase2 = false;
  private combo = false;
  private pendingDoubleSlam = false;
  private fanEnded = 0;
  private fanExpected = 0;
  private stormEnded = 0;
  private freeze: { tick: number; elapsedMs: number } | null = null;
  private transformed: RegentTransform | null = null;
  private route: readonly Point[] = [];
  private routeKey = '';
  private nextSearch = 0;
  private terminal: { outcome: EncounterEnd; tick: number; removedAdds: readonly number[] } | null = null;

  private readonly bossAdaptive: Readonly<{ hp: number; damage: number }> | undefined;

  private constructor(private readonly input: WardenEntry, pads: readonly WardenPad[],
    private readonly queries: WorldQueries, private readonly resolver: DungeonDamageResolver, private readonly node: DungeonNodeStats,
    adaptive?: Readonly<{ monsterHp: number; bossHp: number; damage: number }>) {
    const { identity: { depth, ascension }, bossSpawnId, tick, layout } = input;
    this.bossAdaptive = adaptive ? { hp: adaptive.bossHp, damage: adaptive.damage } : undefined;
    const { hp } = scaleDungeonEnemy({ hp: REGENT.hp, damage: 0, kind: 'final' }, depth, ascension, node, undefined, this.bossAdaptive);
    this.actor = { id: bossSpawnId, role: 'boss', side: 'enemy', zone: 'boss', radius: REGENT.radius, point: { ...layout.boss }, hp, maxHP: hp };
    this.hpBefore = hp;
    this.phaseStart = tick;
    this.phaseEnd = tick + 1;
    this.facing = aimAt(layout.boss, layout.bossEntry);
    this.waves = new BossWaves(input, bossSpawnId, node, queries, resolver.nextCast, pads, this.actor, adaptive);
  }

  get actors(): readonly DungeonDamageActor[] { return [this.actor, ...this.waves.adds.actors.values()]; }
  get closed() { return this.terminal !== null; }
  /** True from the batch that crosses 50% until the 1.400 ms presentation clock runs out: the host must not step combat. */
  get frozen() { return this.freeze !== null; }
  private get area() { return Math.min(REGENT.maxAreaScale, this.node.monsterAreaScale); }

  /**
   * Presentation clock of the transform (K-B §3.2). Only foreground, unpaused time counts and the clock never runs
   * a simulation step; ending it resumes at the next 60 Hz tick with no catch-up. Returns the milliseconds left.
   */
  advanceFreeze(deltaMs: number, foreground: boolean) {
    const freeze = this.freeze;
    if (!freeze) return 0;
    if (foreground && Number.isFinite(deltaMs) && deltaMs > 0) freeze.elapsedMs = Math.min(REGENT.phase2.freezeMs, freeze.elapsedMs + deltaMs);
    const done = freeze.elapsedMs >= REGENT.phase2.freezeMs;
    this.transformed = { tick: freeze.tick, elapsedMs: freeze.elapsedMs, durationMs: REGENT.phase2.freezeMs, done };
    if (done) this.freeze = null;
    return REGENT.phase2.freezeMs - freeze.elapsedMs;
  }

  snapshot(): BossSnapshot {
    const { depth } = this.input.identity;
    const kind = !this.terminal ? null : this.terminal.outcome === 'bossDefeated' ? depth >= 9 ? 'final-clear' as const : 'normal-clear' as const :
      this.terminal.outcome === 'defeat' ? 'defeat' as const : null;
    const regent: RegentView = { profile: 'regent', phase: this.phase, attack: this.attack, blink: this.blink, phase2: this.phase2,
      transform: this.freeze ? { tick: this.freeze.tick, elapsedMs: this.freeze.elapsedMs, durationMs: REGENT.phase2.freezeMs, done: false } : this.transformed,
      rotation: this.rotation, combo: this.combo, kind };
    return { token: this.input.token, identity: this.input.identity, entryTick: this.input.tick, requestId: this.input.requestId,
      profileRevision: REGENT.revision, bossSpawnId: this.actor.id, maskVersion: this.queries.maskVersion,
      point: this.actor.point, facing: this.facing, hpBefore: this.hpBefore, hp: this.actor.hp, maxHP: this.actor.maxHP,
      phase: this.phase === 'windup' || this.phase === 'active' || this.phase === 'blink' ? 'approach' : this.phase,
      phaseStart: this.phaseStart, phaseEnd: this.phaseEnd,
      attack: null, head: null, cue: this.waves.cue, queue: [...this.waves.queue], lastSpawnTick: this.waves.lastSpawnTick,
      waveEvent: this.waves.event, adds: [...this.waves.adds.actors.values()].map(actor => ({ ...actor })), terminal: this.terminal, regent };
  }

  begin(tick: number, player: DungeonPlayerDamageActor, slowFor: (actor: DungeonDamageActor) => number) {
    this.waves.event = null;
    this.hpBefore = this.actor.hp;
    if (this.phase === 'blink' && this.blink && tick >= this.blink.endTick) {
      const { to, nextKey, fast } = this.blink;
      if (this.queries.canOccupy(to, REGENT.radius, 'boss')) this.actor.point = { ...to };
      this.facing = aimAt(this.actor.point, player.point);
      this.blink = null;
      this.setPhase('approach', tick, tick);
      this.startTurn(tick, player, nextKey, fast);
    }
    if (this.phase === 'recovery' && tick === this.phaseEnd) this.setPhase('gap', tick, tick + this.gapTicks);
    if (this.phase === 'gap' && tick === this.phaseEnd) {
      this.attack = null;
      this.setPhase('approach', tick, tick);
    }
    if (this.phase === 'approach') {
      const step = this.stepSpec();
      if (!step.blinkFirst && !this.plan(step.key, tick, player.point)) this.approach(tick, player.point, slowFor(this.actor));
    }
    this.waves.adds.step(tick, player.point, this.actor, slowFor);
  }

  atDeadline(tick: number, player: DungeonPlayerDamageActor): DungeonAttackEmission[] {
    const emissions = this.waves.adds.commit(tick);
    const attack = this.attack;
    if (!attack || this.phase !== 'windup' && this.phase !== 'active' || this.actor.hp <= 0) return emissions;
    const { depth, ascension } = this.input.identity;
    const damageOf = (base: number) => scaleDungeonEnemy({ hp: REGENT.hp, damage: base, kind: 'final' }, depth, ascension,
      this.node, undefined, this.bossAdaptive).damage;
    if (attack.volley) {
      const { count, speed, radius, range, halfAngle, damage, direction, secondAt, secondCount, secondHalfAngle } = attack.volley;
      if (tick === attack.commitTick && this.phase === 'windup') {
        this.setPhase('active', tick, OPEN);
        this.fanEnded = 0;
        this.fanExpected = count + (secondAt !== undefined ? secondCount ?? 0 : 0);
        emissions.push({ cast: attack.attackId, emission: 0, source: 'regent.fan', side: 'enemy', zone: 'boss', owner: this.actor.id,
          damage: damageOf(damage), origin: attack.origin, kind: 'volley', direction, radius, halfAngle, contactLOS: true,
          projectile: { count, speed, range, pierce: 0, hops: 0 } });
      } else if (secondAt !== undefined && secondCount && tick === secondAt && this.phase === 'active') {
        const aim2 = aimAt(this.actor.point, player.point);
        this.facing = aim2;
        emissions.push({ cast: attack.attackId, emission: 1, source: 'regent.fan', side: 'enemy', zone: 'boss', owner: this.actor.id,
          damage: damageOf(damage), origin: this.actor.point, kind: 'volley', direction: aim2, radius, halfAngle: secondHalfAngle ?? halfAngle,
          contactLOS: true, projectile: { count: secondCount, speed, range, pierce: 0, hops: 0 } });
      }
    }
    if (attack.storm && tick === attack.storm.fireTick && this.phase === 'windup') {
      this.setPhase('active', tick, OPEN);
      this.stormEnded = 0;
      const { shards, speed, radius, range, damage } = attack.storm;
      shards.forEach((shard, index) => {
        emissions.push({ cast: attack.attackId, emission: index, source: 'regent.storm', side: 'enemy', zone: 'boss', owner: this.actor.id,
          damage: damageOf(damage), origin: shard.origin, kind: 'volley', direction: shard.direction, radius, halfAngle: 0, contactLOS: true,
          projectile: { count: 1, speed, range, pierce: 0, hops: 0 } });
      });
    }
    for (const strike of attack.strikes) {
      if (tick < strike.from || tick >= strike.until) continue;
      if (this.phase === 'windup') this.setPhase('active', tick, attack.endTick);
      if (impactContains(strike.shape, strike.origin, 'boss', this.queries)(player.id, player.point)) {
        emissions.push({ cast: attack.attackId, emission: strike.emission, source: `regent.${attack.key}`, side: 'enemy', zone: 'boss',
          owner: this.actor.id, damage: damageOf(strike.damage), origin: strike.origin, kind: 'impact', shape: strike.shape });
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
    const attack = this.attack;
    if (attack && (this.phase === 'windup' || this.phase === 'active')) {
      if (attack.key === 'fan') {
        if (this.phase === 'active') {
          const f0 = JSON.stringify([this.input.token, attack.attackId, 0, false]);
          const f1 = JSON.stringify([this.input.token, attack.attackId, 1, false]);
          this.fanEnded += batch.endings.filter(end => end.family === f0 || end.family === f1).length;
          if (this.fanEnded >= this.fanExpected) this.endAttack(tick);
        }
      } else if (attack.key === 'storm' && attack.storm) {
        if (this.phase === 'active') {
          const prefix = JSON.stringify([this.input.token, attack.attackId]).slice(0, -1) + ',';
          this.stormEnded += batch.endings.filter(end => end.family.startsWith(prefix)).length;
          if (this.stormEnded >= attack.storm.shards.length) this.endAttack(tick);
        }
      } else if (tick === attack.endTick) this.endAttack(tick);
    }
    this.waves.track(this.hpBefore, this.actor.hp, this.actor.maxHP);
    // Crossing 50% HP: freeze 1,400 ms presentation before any cue is accepted or spawned (K-B §3.2).
    if (!this.phase2 && 100 * this.hpBefore > REGENT.phase2.hpPercent * this.actor.maxHP &&
        100 * this.actor.hp <= REGENT.phase2.hpPercent * this.actor.maxHP) {
      this.phase2 = true;
      this.rotation = 0;
      this.pendingDoubleSlam = false;
      this.freeze = { tick, elapsedMs: 0 };
      this.transformed = null;
      return true;
    }
    const { cue } = this.waves;
    if (cue && tick >= cue.endTick) {
      if (!this.waves.finish(tick, player, register)) return false;
      this.setPhase('approach', tick, tick + 1);
      return true;
    }
    if (this.phase !== 'approach' || tick < this.phaseEnd) return true;
    const holdWave = this.combo || this.pendingDoubleSlam;
    if (!holdWave && this.waves.retryAt === null && this.startWave(tick, player)) return true;
    if (!this.beginNextBeat(tick, player) && this.waves.retryAt !== null && tick >= this.waves.retryAt && !holdWave) this.startWave(tick, player);
    return true;
  }

  close(tick: number, outcome: EncounterEnd) {
    if (this.terminal) return;
    this.terminal = { outcome, tick, removedAdds: this.waves.clear() };
    this.freeze = null;
    this.attack = null;
    this.blink = null;
    this.combo = false;
    this.pendingDoubleSlam = false;
    this.route = [];
    this.setPhase('terminal', tick, tick);
  }

  private setPhase(phase: Phase, start: number, end: number) {
    this.phase = phase;
    this.phaseStart = start;
    this.phaseEnd = end;
  }

  private stepSpec(): StepSpec {
    if (this.pendingDoubleSlam) return { key: 'slam', blinkFirst: true };
    const list = ROTATION[this.phase2 ? 1 : 0];
    return list[this.rotation % list.length];
  }

  private startWave(tick: number, player: DungeonPlayerDamageActor) {
    if (!this.waves.start(tick, player, this.input.token)) return false;
    this.setPhase('adds', tick, this.waves.cue!.endTick);
    return true;
  }

  private beginNextBeat(tick: number, player: DungeonPlayerDamageActor) {
    const spec = this.stepSpec();
    if (spec.blinkFirst) {
      const dest = regentBlinkTarget(this.actor.point, player.point, this.phase2, this.queries);
      if (dest) {
        const ticks = this.pendingDoubleSlam ? REGENT.slam.doubleGap : REGENT.blink.ticks;
        this.blink = { from: { ...this.actor.point }, to: dest, startTick: tick, endTick: tick + ticks, nextKey: spec.key, fast: true };
        this.facing = aimAt(this.actor.point, dest);
        this.route = [];
        this.setPhase('blink', tick, tick + ticks);
        return true;
      }
    }
    return this.startTurn(tick, player, spec.key, false);
  }

  /** Admission for one move from `boss` (K-B §2.3/§4.2 + P4-PT-03). Null means WAIT. */
  private plan(key: RegentKey, tick: number, player: Point, boss: Point = this.actor.point, fast = false): Plan | null {
    const { queries } = this;
    if (!regentBand(boss, player, queries) || !queries.canOccupy(player, 0, 'boss')) return null;
    const aim = aimAt(boss, player), area = this.area;
    const done = (hazards: readonly RegentHazard[], lead: number, strikes: readonly RegentStrike[], volley: RegentVolley | null,
      storm: RegentStorm | null, end: number, doubleStep?: number): Plan | null =>
      regentWitness(hazards, boss, player, lead, queries) ? { key, strikes, volley, storm, aim, commit: tick + lead, end, doubleStep } : null;

    if (key === 'pierce') {
      const { windup, blinkWindup, comboWindup, active, aftershockDelay, aftershockActive, aftershockDamage, damage, length, width } = REGENT.pierce;
      const lead = fast ? blinkWindup : this.phase2 ? comboWindup : windup;
      const c = tick + lead;
      const reach = clipBeamLength(boss, aim, length, 'boss', queries);
      if (reach <= 0) return null;
      const beam: ImpactShape = { kind: 'beam', direction: aim, length, width };
      const strikes: RegentStrike[] = [{ emission: 0, from: c, until: c + active, origin: { ...boss }, damage, shape: beam }];
      // Main pierce (not fast blink-pierce) leaves a delayed aftershock fissure along the same lane (+24 ticks).
      let end = c + active;
      if (!fast) {
        const aFrom = c + active + aftershockDelay;
        strikes.push({ emission: 1, from: aFrom, until: aFrom + aftershockActive, origin: { ...boss }, damage: aftershockDamage, shape: beam });
        end = aFrom + aftershockActive;
      }
      return done([{ kind: 'lane', from: boss, to: along(boss, aim, reach), halfWidth: width / 2 }], lead, strikes, null, null, end);
    }

    if (key === 'fan') {
      const { windup, comboWindup, secondDelay, damage, halfAngle, secondHalfAngle, radius, range, speed, secondCount } = REGENT.fan;
      const lead = this.phase2 ? comboWindup : windup;
      const count = REGENT.fan.count + this.node.monsterProjectiles;
      const volley: RegentVolley = {
        count, speed: speed * this.node.monsterProjectileSpeedScale, radius, range, halfAngle, damage, direction: aim,
        secondAt: tick + lead + secondDelay, secondCount: secondCount + this.node.monsterProjectiles, secondHalfAngle,
      };
      return done(fanCorridors(boss, aim, count, queries), lead, [], volley, null, OPEN);
    }

    if (key === 'seals') {
      const { windup, stagger, damage, radius, offset } = REGENT.seals, c = tick + windup, r = radius * area;
      const normal = { x: -aim.y, y: aim.x };
      const candidates = [{ ...player }, along(player, normal, offset), along(player, { x: -normal.x, y: -normal.y }, offset)];
      const centers = candidates.filter(pt => queries.canOccupy(pt, 0, 'boss') && queries.lineOfSight(boss, pt, 'boss'));
      if (!centers.length) return null;
      const strikes = centers.map((origin, i): RegentStrike => ({ emission: i, from: c + stagger * i, until: c + stagger * i + 1, origin,
        damage, shape: { kind: 'disk', radius: r } }));
      return done(centers.map(origin => ({ kind: 'disk' as const, origin, radius: r })), windup, strikes, null, null, c + stagger * (centers.length - 1));
    }

    if (key === 'storm') {
      const { windup, hoverTicks, radius, range, speed, damage } = REGENT.storm;
      const origins = stormOrigins(boss, aim, queries);
      if (origins.length < 3) return null;
      const fireTick = tick + windup + hoverTicks;
      const shards: RegentStormShard[] = origins.map(origin => ({ origin, direction: aimAt(origin, player) }));
      const hazards: RegentHazard[] = shards.map(s => {
        const wall = queries.firstWallHit(s.origin, along(s.origin, s.direction, range), radius, 'boss');
        return { kind: 'capsule', from: s.origin, to: along(s.origin, s.direction, range * (wall.ok ? wall.hit?.fraction ?? 1 : 0)), radius };
      });
      const storm: RegentStorm = { fireTick, shards, speed: speed * this.node.monsterProjectileSpeedScale, radius, range, damage };
      return done(hazards, windup + hoverTicks, [], null, storm, OPEN);
    }

    // slam (phase 2): normal slam + expanding shockwave ring [3D, 5.5D], OR double slam below 30% HP!
    const lowHp = 100 * this.actor.hp <= REGENT.slam.doubleHpPercent * this.actor.maxHP;
    const doubleStep = this.pendingDoubleSlam ? 2 : lowHp ? 1 : 0;
    const { windup, doubleWindup1, doubleWindup2, active, ringDelay, ringActive, ringInner, ringOuter, ringDamage, damage, radius, doubleRadius } = REGENT.slam;
    const lead = doubleStep === 2 ? doubleWindup2 : doubleStep === 1 ? doubleWindup1 : windup;
    const r = (doubleStep ? doubleRadius : radius) * area;
    const c = tick + lead;
    const strikes: RegentStrike[] = [{ emission: 0, from: c, until: c + active, origin: { ...player }, damage, shape: { kind: 'disk', radius: r } }];
    let end = c + active;
    if (doubleStep === 0) {
      // Single slam emits an expanding outer ring [3D, 5.5D] after 22 ticks -> step out of 3D, then step back inside!
      const rFrom = c + active + ringDelay;
      strikes.push({ emission: 1, from: rFrom, until: rFrom + ringActive, origin: { ...player }, damage: ringDamage,
        shape: { kind: 'ring', inner: ringInner, outer: ringOuter * area } });
      end = rFrom + ringActive;
    }
    return done([{ kind: 'disk', origin: player, radius: r }], lead, strikes, null, null, end, doubleStep);
  }

  private startTurn(tick: number, player: DungeonPlayerDamageActor, key: RegentKey, fast: boolean) {
    const planned = this.plan(key, tick, player.point, this.actor.point, fast);
    if (!planned) {
      if (this.pendingDoubleSlam) this.pendingDoubleSlam = false;
      return false;
    }
    this.attack = { attackId: this.resolver.nextCast(), key: planned.key, phase2: this.phase2, startTick: tick, commitTick: planned.commit,
      endTick: planned.end, origin: { ...this.actor.point }, aim: planned.aim, strikes: planned.strikes, volley: planned.volley,
      storm: planned.storm, doubleStep: planned.doubleStep };
    this.facing = planned.aim;
    this.fanEnded = 0;
    this.stormEnded = 0;
    this.combo = false;
    this.pendingDoubleSlam = false;
    this.waves.retryAt = null;
    this.route = [];
    this.setPhase('windup', tick, planned.commit);
    return true;
  }

  private endAttack(tick: number) {
    const attack = this.attack!;
    if (attack.key === 'slam' && attack.doubleStep === 1) {
      // Chain straight into the 2nd slam of Song Chùy Cận Tử!
      this.pendingDoubleSlam = true;
      this.attack = null;
      this.setPhase('approach', tick, tick);
      return;
    }
    const len = ROTATION[this.phase2 ? 1 : 0].length;
    if (attack.phase2 === this.phase2) this.rotation = (this.rotation + 1) % len;
    this.combo = attack.key === 'pierce' && attack.phase2;
    this.gapTicks = this.combo ? REGENT.comboGap : REGENT.gap;
    this.setPhase('recovery', tick, tick + recoveryOf(attack.key, attack.doubleStep));
  }

  private approach(tick: number, player: Point, slow: number) {
    // Prefer a quick Void Blink over slow walking when far out of band!
    const gap = distance(this.actor.point, player);
    if (gap > REGENT.maxRange + 0.5 * D) {
      const dest = regentBlinkTarget(this.actor.point, player, this.phase2, this.queries);
      if (dest) {
        const step = this.stepSpec();
        this.blink = { from: { ...this.actor.point }, to: dest, startTick: tick, endTick: tick + REGENT.blink.ticks, nextKey: step.key, fast: false };
        this.facing = aimAt(this.actor.point, dest);
        this.route = [];
        this.setPhase('blink', tick, tick + REGENT.blink.ticks);
        return;
      }
    }
    const from = this.actor.point, key = this.stepSpec().key;
    const cell = `${Math.floor(player.x / CELL)},${Math.floor(player.y / CELL)}/${this.queries.maskVersion}/${key}`;
    const goal = this.route.at(-1), next = this.route[0];
    const sweep = next && this.queries.sweepDisc(from, next, REGENT.radius, 'boss');
    if (cell !== this.routeKey || !goal || !next || !sweep?.ok || sweep.hit || !this.plan(key, tick, player, goal)) {
      this.route = [];
      if (tick < this.nextSearch) return;
      this.routeKey = cell;
      this.nextSearch = tick + REGENT.replanTicks;
      this.route = regentRoute(from, player, this.queries, point => this.plan(key, tick, player, point) !== null);
    }
    const target = this.route[0];
    if (!target) return;
    const step = REGENT.speed * FIXED_STEP * Math.min(REGENT.maxMoveScale, this.node.monsterMoveScale) *
      (1 - Math.min(DUNGEON_CAPS.bossSlow, Math.max(0, slow)));
    this.actor.point = this.queries.move(from, limited({ x: target.x - from.x, y: target.y - from.y }, step), REGENT.radius, 'boss');
    if (distance(from, this.actor.point) > EPS) this.facing = aimAt(from, this.actor.point);
    if (distance(this.actor.point, target) <= EPS) this.route = this.route.slice(1);
  }
}

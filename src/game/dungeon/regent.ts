import { DUNGEON_REGENT as REGENT } from '../config/dungeonEncounters.js';
import { DUNGEON_CAPS } from '../config/dungeonResolution.js';
import { FIXED_STEP } from '../movement.js';
import { BossWaves } from './bossWaves.js';
import type { BossSnapshot } from './bossProfile.js';
import type { DungeonAttackEmission, DungeonDamageActor, DungeonDamageResolver, DungeonPlayerDamageActor } from './damageResolver.js';
import { CELL, distance, EPS, type Point } from './geometry.js';
import { clipBeamLength, impactContains, along, type ImpactShape } from './hitGeometry.js';
import { limited } from './packNavigation.js';
import { WorldQueries } from './queries.js';
import { fanCorridors, regentBand, regentRoute, regentWitness, type RegentHazard, type RegentKey } from './regentGeometry.js';
import { scaleDungeonEnemy, type DungeonNodeStats } from './skillStats.js';
import { aimAt, registerWardenPads, type WardenPad } from './wardenGeometry.js';
import type { WardenEntry } from './warden.js';

type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Phase = 'approach' | 'windup' | 'active' | 'recovery' | 'gap' | 'adds' | 'terminal';
type EncounterEnd = 'bossDefeated' | 'defeat' | 'discarded';
type Boss = DungeonDamageActor & { point: Point; zone: 'boss'; maxHP: number };
/** One hit window `[from, until)`; deadline strikes use `until = from + 1`. */
export type RegentStrike = Readonly<{ emission: number; from: number; until: number; origin: Point; shape: ImpactShape; damage: number }>;
export type RegentVolley = Readonly<{ count: number; speed: number; radius: number; range: number; halfAngle: number; damage: number; direction: Point }>;
export type RegentAttack = Readonly<{ attackId: number; key: RegentKey; phase2: boolean; startTick: number; commitTick: number; endTick: number;
  origin: Point; aim: Point; strikes: readonly RegentStrike[]; volley: RegentVolley | null }>;
export type RegentTransform = Readonly<{ tick: number; elapsedMs: number; durationMs: number; done: boolean }>;
export type RegentView = Readonly<{ profile: 'regent'; phase: Phase; attack: RegentAttack | null; phase2: boolean; transform: RegentTransform | null;
  rotation: number; combo: boolean; kind: 'normal-clear' | 'final-clear' | 'defeat' | null }>;
type Plan = Readonly<{ key: RegentKey; strikes: readonly RegentStrike[]; volley: RegentVolley | null; aim: Point; commit: number; end: number }>;

const ROTATION: readonly (readonly RegentKey[])[] = [['pierce', 'fan', 'seals'], ['pierce', 'fan', 'slam']];
const OPEN = Number.MAX_SAFE_INTEGER;
const recoveryOf = (key: RegentKey) => REGENT[key].recovery;

export class DungeonRegent {
  static prepare(input: WardenEntry, queries: WorldQueries, resolver: DungeonDamageResolver, node: DungeonNodeStats) {
    if (input.token !== resolver.token || input.maskVersion !== queries.maskVersion ||
        !Number.isSafeInteger(input.bossSpawnId) || input.bossSpawnId <= 0) return null;
    const engaged = new WorldQueries(queries.grid, input.layout);
    engaged.setGate('engaged');
    const pads = registerWardenPads(input.layout, engaged);
    return pads && new DungeonRegent(input, pads, queries, resolver, node);
  }

  readonly actor: Boss;
  private readonly waves: BossWaves;
  private phase: Phase = 'approach';
  private attack: RegentAttack | null = null;
  private phaseStart: number;
  private phaseEnd: number;
  private gapTicks: number = REGENT.gap;
  private facing: Point;
  private hpBefore: number;
  private rotation = 0;
  private phase2 = false;
  private combo = false;
  private fanEnded = 0;
  private freeze: { tick: number; elapsedMs: number } | null = null;
  private transformed: RegentTransform | null = null;
  private route: readonly Point[] = [];
  private routeKey = '';
  private nextSearch = 0;
  private terminal: { outcome: EncounterEnd; tick: number; removedAdds: readonly number[] } | null = null;

  private constructor(private readonly input: WardenEntry, pads: readonly WardenPad[],
    private readonly queries: WorldQueries, private readonly resolver: DungeonDamageResolver, private readonly node: DungeonNodeStats) {
    const { identity: { depth, ascension }, bossSpawnId, tick, layout } = input;
    const { hp } = scaleDungeonEnemy({ hp: REGENT.hp, damage: 0, kind: 'final' }, depth, ascension, node);
    this.actor = { id: bossSpawnId, role: 'boss', side: 'enemy', zone: 'boss', radius: REGENT.radius, point: { ...layout.boss }, hp, maxHP: hp };
    this.hpBefore = hp;
    this.phaseStart = tick;
    this.phaseEnd = tick + 1;
    this.facing = aimAt(layout.boss, layout.bossEntry);
    this.waves = new BossWaves(input, bossSpawnId, node, queries, resolver.nextCast, pads, this.actor);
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
    const regent: RegentView = { profile: 'regent', phase: this.phase, attack: this.attack, phase2: this.phase2,
      transform: this.freeze ? { tick: this.freeze.tick, elapsedMs: this.freeze.elapsedMs, durationMs: REGENT.phase2.freezeMs, done: false } : this.transformed,
      rotation: this.rotation, combo: this.combo, kind };
    return { token: this.input.token, identity: this.input.identity, entryTick: this.input.tick, requestId: this.input.requestId,
      profileRevision: REGENT.revision, bossSpawnId: this.actor.id, maskVersion: this.queries.maskVersion,
      point: this.actor.point, facing: this.facing, hpBefore: this.hpBefore, hp: this.actor.hp, maxHP: this.actor.maxHP,
      // Legacy Warden fields stay inert for Regent; CODE-05 reads `regent`.
      phase: this.phase === 'windup' || this.phase === 'active' ? 'approach' : this.phase, phaseStart: this.phaseStart, phaseEnd: this.phaseEnd,
      attack: null, head: null, cue: this.waves.cue, queue: [...this.waves.queue], lastSpawnTick: this.waves.lastSpawnTick,
      waveEvent: this.waves.event, adds: [...this.waves.adds.actors.values()].map(actor => ({ ...actor })), terminal: this.terminal, regent };
  }

  begin(tick: number, player: DungeonPlayerDamageActor, slowFor: (actor: DungeonDamageActor) => number) {
    this.waves.event = null;
    this.hpBefore = this.actor.hp;
    if (this.phase === 'recovery' && tick === this.phaseEnd) this.setPhase('gap', tick, tick + this.gapTicks);
    if (this.phase === 'gap' && tick === this.phaseEnd) {
      this.attack = null;
      this.setPhase('approach', tick, tick);
    }
    if (this.phase === 'approach' && !this.plan(this.key(), tick, player.point)) this.approach(tick, player.point, slowFor(this.actor));
    this.waves.adds.step(tick, player.point, this.actor, slowFor);
  }

  atDeadline(tick: number, player: DungeonPlayerDamageActor): DungeonAttackEmission[] {
    const emissions = this.waves.adds.commit(tick);
    const attack = this.attack;
    if (!attack || this.phase !== 'windup' && this.phase !== 'active' || this.actor.hp <= 0) return emissions;
    const { depth, ascension } = this.input.identity;
    const damageOf = (base: number) => scaleDungeonEnemy({ hp: REGENT.hp, damage: base, kind: 'final' }, depth, ascension, this.node).damage;
    if (attack.volley && tick === attack.commitTick && this.phase === 'windup') {
      const { count, speed, radius, range, halfAngle, damage, direction } = attack.volley;
      this.setPhase('active', tick, OPEN);
      emissions.push({ cast: attack.attackId, emission: 0, source: 'regent.fan', side: 'enemy', zone: 'boss', owner: this.actor.id,
        damage: damageOf(damage), origin: attack.origin, kind: 'volley', direction, radius, halfAngle, contactLOS: true,
        projectile: { count, speed, range, pierce: 0, hops: 0 } });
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
          const id = JSON.stringify([this.input.token, attack.attackId, 0, false]);
          this.fanEnded += batch.endings.filter(end => end.family === id).length;
          if (this.fanEnded >= attack.volley!.count) this.endAttack(tick);
        }
      } else if (tick === attack.endTick) this.endAttack(tick);
    }
    this.waves.track(this.hpBefore, this.actor.hp, this.actor.maxHP);
    // The crossing batch keeps its hits and move progress; the freeze starts before any cue is accepted or spawned.
    if (!this.phase2 && 100 * this.hpBefore > REGENT.phase2.hpPercent * this.actor.maxHP &&
        100 * this.actor.hp <= REGENT.phase2.hpPercent * this.actor.maxHP) {
      this.phase2 = true;
      this.rotation = 0;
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
    // Phase-2 Xuyên tuyến → Quạt is one combo: a wave cue never opens between the two.
    if (!this.combo && this.waves.retryAt === null && this.startWave(tick, player)) return true;
    if (!this.startTurn(tick, player) && this.waves.retryAt !== null && tick >= this.waves.retryAt && !this.combo) this.startWave(tick, player);
    return true;
  }

  close(tick: number, outcome: EncounterEnd) {
    if (this.terminal) return;
    this.terminal = { outcome, tick, removedAdds: this.waves.clear() };
    this.freeze = null;
    this.attack = null;
    this.combo = false;
    this.route = [];
    this.setPhase('terminal', tick, tick);
  }

  private setPhase(phase: Phase, start: number, end: number) {
    this.phase = phase;
    this.phaseStart = start;
    this.phaseEnd = end;
  }

  private key(): RegentKey { return ROTATION[this.phase2 ? 1 : 0][this.rotation]; }

  private startWave(tick: number, player: DungeonPlayerDamageActor) {
    if (!this.waves.start(tick, player, this.input.token)) return false;
    this.setPhase('adds', tick, this.waves.cue!.endTick);
    return true;
  }

  /** Admission for one move from `boss` (K-B §2.3/§4.2). Null means WAIT: no cue, same turn retried later. */
  private plan(key: RegentKey, tick: number, player: Point, boss: Point = this.actor.point): Plan | null {
    const { queries } = this;
    if (!regentBand(boss, player, queries) || !queries.canOccupy(player, 0, 'boss')) return null;
    const aim = aimAt(boss, player), area = this.area;
    const done = (hazards: readonly RegentHazard[], lead: number, strikes: readonly RegentStrike[], volley: RegentVolley | null, end: number): Plan | null =>
      regentWitness(hazards, boss, player, lead, queries) ? { key, strikes, volley, aim, commit: tick + lead, end } : null;
    if (key === 'pierce') {
      const { windup, active, damage, length, width } = REGENT.pierce, c = tick + windup;
      const reach = clipBeamLength(boss, aim, length, 'boss', queries);
      if (reach <= 0) return null;
      const strike: RegentStrike = { emission: 0, from: c, until: c + active, origin: { ...boss }, damage, shape: { kind: 'beam', direction: aim, length, width } };
      return done([{ kind: 'lane', from: boss, to: along(boss, aim, reach), halfWidth: width / 2 }], windup, [strike], null, c + active);
    }
    if (key === 'fan') {
      const { windup, damage, halfAngle, radius, range, speed } = REGENT.fan;
      const count = REGENT.fan.count + this.node.monsterProjectiles;
      const volley: RegentVolley = { count, speed: speed * this.node.monsterProjectileSpeedScale, radius, range, halfAngle, damage, direction: aim };
      return done(fanCorridors(boss, aim, count, queries), windup, [], volley, OPEN);
    }
    if (key === 'seals') {
      const { windup, second, damage, radius, offset } = REGENT.seals, c = tick + windup, r = radius * area;
      const normal = { x: -aim.y, y: aim.x };
      const centers = [{ ...player }, along(player, normal, offset)];
      // Both centres must be floor in the same zone and visible from the Boss at S.
      if (!queries.canOccupy(centers[1], 0, 'boss') || !queries.lineOfSight(boss, centers[1], 'boss')) return null;
      const strikes = centers.map((origin, i): RegentStrike => ({ emission: i, from: c + second * i, until: c + second * i + 1, origin,
        damage, shape: { kind: 'disk', radius: r } }));
      return done(centers.map(origin => ({ kind: 'disk' as const, origin, radius: r })), windup, strikes, null, c + second);
    }
    const { windup, active, damage, radius } = REGENT.slam, c = tick + windup, r = radius * area;
    const strike: RegentStrike = { emission: 0, from: c, until: c + active, origin: { ...player }, damage, shape: { kind: 'disk', radius: r } };
    return done([{ kind: 'disk', origin: player, radius: r }], windup, [strike], null, c + active);
  }

  private startTurn(tick: number, player: DungeonPlayerDamageActor) {
    const planned = this.plan(this.key(), tick, player.point);
    if (!planned) return false;
    this.attack = { attackId: this.resolver.nextCast(), key: planned.key, phase2: this.phase2, startTick: tick, commitTick: planned.commit,
      endTick: planned.end, origin: { ...this.actor.point }, aim: planned.aim, strikes: planned.strikes, volley: planned.volley };
    this.facing = planned.aim;
    this.fanEnded = 0;
    this.combo = false;
    this.waves.retryAt = null;
    this.route = [];
    this.setPhase('windup', tick, planned.commit);
    return true;
  }

  private endAttack(tick: number) {
    const attack = this.attack!;
    // A phase-1 move that outlives the crossing keeps rotation at the new phase's first move.
    if (attack.phase2 === this.phase2) this.rotation = (this.rotation + 1) % ROTATION[0].length;
    this.combo = attack.key === 'pierce' && attack.phase2;
    this.gapTicks = this.combo ? REGENT.comboGap : REGENT.gap;
    this.setPhase('recovery', tick, tick + recoveryOf(attack.key));
  }

  private approach(tick: number, player: Point, slow: number) {
    const from = this.actor.point, key = this.key();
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

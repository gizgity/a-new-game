import type { RegentBlink } from './regent.js';
import type { BossProfileId, BossSnapshot } from './bossProfile.js';
import type { DungeonDamageResolver } from './damageResolver.js';
import { clamp, distance, type Point } from './geometry.js';
import { along, unitVector } from './hitGeometry.js';

type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;

export const BOSS_VFX_MAX_EFFECTS = 128;

export type BossVfxEffect =
  | { kind: 'packGruntSlash'; origin: Point; direction: Point; radius: number; halfAngle: number }
  | { kind: 'packBulwarkSmash'; origin: Point; direction: Point; radius: number; halfAngle: number }
  | { kind: 'packVolatileBlast'; origin: Point; radius: number }
  | { kind: 'packMarkBurst'; origin: Point; radius: number }
  | { kind: 'packSnareSnap'; origin: Point; direction: Point; length: number; width: number }
  | { kind: 'packShotImpact'; point: Point; direction: Point; source: 'archer' | 'spines'; hitPlayer: boolean }
  | { kind: 'wardenSweep'; origin: Point; direction: Point; radius: number; halfAngle: number }
  | { kind: 'wardenSlam'; origin: Point; radius: number }
  | { kind: 'wardenHookLaunch'; origin: Point; direction: Point }
  | { kind: 'wardenHookTrail'; from: Point; to: Point }
  | { kind: 'wardenHookImpact'; point: Point; direction: Point; hitPlayer: boolean }
  | { kind: 'archerNail'; origin: Point; radius: number }
  | { kind: 'archerLungeStreak'; from: Point; to: Point; direction: Point }
  | { kind: 'archerSnagBurst'; point: Point }
  | { kind: 'archerWingSlash'; origin: Point; direction: Point; radius: number; halfAngle: number }
  | { kind: 'archerGust'; from: Point; to: Point }
  | { kind: 'archerVolleyFlash'; origin: Point; direction: Point }
  | { kind: 'archerVolleyImpact'; point: Point; direction: Point; hitPlayer: boolean }
  | { kind: 'archerCordSnap'; origin: Point; direction: Point; length: number; width: number;
      extra?: Readonly<{ from: Point; to: Point; width: number }> }
  | { kind: 'binderSeal'; origin: Point; radius: number }
  | { kind: 'binderDescendSlam'; origin: Point; radius: number }
  | { kind: 'binderStuckBurst'; point: Point }
  | { kind: 'binderRing'; origin: Point; inner: number; outer: number }
  | { kind: 'binderRingCore'; origin: Point; radius: number }
  | { kind: 'binderCross'; origin: Point; direction: Point; length: number; width: number }
  | { kind: 'binderBurst'; origin: Point; radius: number }
  | { kind: 'regentBlinkArrive'; from: Point; to: Point }
  | { kind: 'regentPierceBeam'; origin: Point; direction: Point; length: number; width: number }
  | { kind: 'regentPierceAftershock'; origin: Point; direction: Point; length: number; width: number }
  | { kind: 'regentFanCast'; origin: Point; direction: Point; halfAngle: number }
  | { kind: 'regentSealsPillar'; origin: Point; radius: number }
  | { kind: 'regentSlam'; origin: Point; radius: number }
  | { kind: 'regentSlamRing'; origin: Point; inner: number; outer: number }
  | { kind: 'regentStormLaunch'; shards: readonly Readonly<{ origin: Point; direction: Point }>[] }
  | { kind: 'regentShardBreak'; point: Point; direction: Point; hitPlayer: boolean }
  | { kind: 'regentTransformSurge'; point: Point }
  | { kind: 'bossDeathBurst'; point: Point; profile: BossProfileId };

export type TimedBossVfx = Readonly<{ effect: BossVfxEffect; start: number; until: number }>;
export type ActiveBossVfx = Readonly<{ effect: BossVfxEffect; age: number; start: number; until: number }>;

const TRACKED_PROJECTILE_SOURCES = new Set(['hook', 'archer', 'spines', 'archer.volley', 'regent.fan', 'regent.storm']);

const safeUnit = (from: Point, to: Point, fallback: Point = { x: 1, y: 0 }): Point =>
  distance(from, to) > 1e-4 ? unitVector({ x: to.x - from.x, y: to.y - from.y }) : fallback;

/** Pure-TS presentation state tracker for all 4 Bosses' attack/state VFX, driven solely by snapshots and combat batches. */
export class BossVfxPresentation {
  private tick = -1;
  private effects: TimedBossVfx[] = [];
  private fired = new Set<string>();
  private seenNails = new Set<number>();
  private trackedProjectiles = new Map<string, { source: string; from: Point; to: Point }>();
  private lastHook: { point: Point; aim: Point } | null = null;
  private lastHollowFrom: number | null = null;
  private lastShuffleStart: number | null = null;
  private lastStuckFrom: number | null = null;
  private lastBlink: RegentBlink | null = null;
  private lastRegentPhase2 = false;

  get count() { return this.effects.length; }
  get currentTick() { return this.tick; }

  reset() {
    this.tick = -1;
    this.effects = [];
    this.fired.clear();
    this.seenNails.clear();
    this.trackedProjectiles.clear();
    this.lastHook = null;
    this.lastHollowFrom = null;
    this.lastShuffleStart = null;
    this.lastStuckFrom = null;
    this.lastBlink = null;
    this.lastRegentPhase2 = false;
  }

  advanceDeathClock(tick: number) {
    if (tick <= this.tick && this.tick !== -1) return;
    this.tick = tick;
    this.effects = this.effects.filter(item => tick < item.until);
  }

  advance(tick: number, boss: BossSnapshot | null, batch: Batch | null = null) {
    if (tick <= this.tick && this.tick !== -1) return;
    this.tick = tick;
    this.effects = this.effects.filter(item => tick < item.until);

    const push = (effect: BossVfxEffect, ticks: number) => {
      while (this.effects.length >= BOSS_VFX_MAX_EFFECTS) this.effects.shift();
      this.effects.push({ effect, start: tick, until: tick + Math.max(1, ticks) });
    };

    const mark = (key: string) => {
      if (this.fired.has(key)) return false;
      if (this.fired.size >= 256) {
        const oldest = this.fired.values().next().value;
        if (oldest !== undefined) this.fired.delete(oldest);
      }
      this.fired.add(key);
      return true;
    };

    if (batch) this.consumeBatch(batch, push, mark, boss);
    if (boss && (boss.hp <= 0 || (boss.terminal && boss.terminal.outcome !== 'defeat' && boss.terminal.outcome !== 'discarded')) &&
      mark(`bossDeath:${boss.bossSpawnId}`)) {
      const profile: BossProfileId = boss.archer ? 'archer' : boss.binder ? 'binder' : boss.regent ? 'regent' : 'warden';
      push({ kind: 'bossDeathBurst', point: { ...boss.point }, profile }, 66);
    }
    if (!boss || boss.terminal) {
      if (!boss) {
        this.lastHook = null;
        this.lastBlink = null;
      }
      return;
    }

    if (boss.archer) this.advanceArcher(tick, boss, push, mark);
    else if (boss.binder) this.advanceBinder(tick, boss, push, mark);
    else if (boss.regent) this.advanceRegent(tick, boss, push, mark);
    else this.advanceWarden(tick, boss, batch !== null, push, mark);
  }

  effectsAt(tick: number): ActiveBossVfx[] {
    const out: ActiveBossVfx[] = [];
    for (const item of this.effects) {
      if (tick >= item.until) continue;
      const span = Math.max(1, item.until - item.start);
      const age = clamp((tick - item.start) / span, 0, 0.999);
      out.push({ effect: item.effect, age, start: item.start, until: item.until });
    }
    return out;
  }

  private consumeBatch(batch: Batch, push: (effect: BossVfxEffect, ticks: number) => void,
    mark: (key: string) => boolean, boss: BossSnapshot | null) {
    for (const area of batch.areas) {
      if (area.source === 'grunt' && area.shape.kind === 'cone' && mark(`area:${area.family}`)) {
        push({ kind: 'packGruntSlash', origin: area.origin, direction: area.shape.direction,
          radius: area.shape.radius, halfAngle: area.shape.halfAngle }, 12);
      } else if (area.source === 'bulwark' && area.shape.kind === 'cone' && mark(`area:${area.family}`)) {
        push({ kind: 'packBulwarkSmash', origin: area.origin, direction: area.shape.direction,
          radius: area.shape.radius, halfAngle: area.shape.halfAngle }, 16);
      } else if (area.source === 'volatile' && area.shape.kind === 'disk' && mark(`area:${area.family}`)) {
        push({ kind: 'packVolatileBlast', origin: area.origin, radius: area.shape.radius }, 20);
      } else if (area.source === 'delayedMarks' && area.shape.kind === 'disk') {
        push({ kind: 'packMarkBurst', origin: area.origin, radius: area.shape.radius }, 16);
      }
    }
    for (const lane of batch.lanes) {
      if (lane.source === 'snareLine' && mark(`lane:${lane.family}`)) {
        push({ kind: 'packSnareSnap', origin: lane.origin, direction: lane.shape.direction,
          length: lane.shape.length, width: lane.shape.width }, 14);
      }
    }
    const pathsThisTick = new Map<string, { source: string; from: Point; to: Point }>();
    for (const path of batch.paths) {
      if (!TRACKED_PROJECTILE_SOURCES.has(path.source)) continue;
      const key = `${path.family}:${path.projectile}`;
      const record = { source: path.source, from: path.from, to: path.to };
      pathsThisTick.set(key, record);
      this.trackedProjectiles.set(key, record);
      if (path.source === 'hook' && distance(path.from, path.to) > 0.25) {
        push({ kind: 'wardenHookTrail', from: path.from, to: path.to }, 12);
      }
    }
    for (const end of batch.endings) {
      const key = `${end.family}:${end.projectile}`;
      const path = pathsThisTick.get(key) ?? this.trackedProjectiles.get(key);
      this.trackedProjectiles.delete(key);
      if (!path) continue;
      const direction = safeUnit(path.from, path.to);
      const hitPlayer = end.reason === 'hit';
      if (path.source === 'hook') push({ kind: 'wardenHookImpact', point: path.to, direction, hitPlayer }, 18);
      else if (path.source === 'archer' || path.source === 'spines') {
        push({ kind: 'packShotImpact', point: path.to, direction, source: path.source, hitPlayer }, 10);
      } else if (path.source === 'archer.volley') push({ kind: 'archerVolleyImpact', point: path.to, direction, hitPlayer }, 12);
      else if (path.source === 'regent.fan' || path.source === 'regent.storm') {
        push({ kind: 'regentShardBreak', point: path.to, direction, hitPlayer }, 14);
      }
    }
    if (!boss || boss.terminal) return;
    for (const family of batch.families) {
      if (family.source === 'archer.volley' && mark(`a:volley:${family.cast}:${family.emission}`)) {
        push({ kind: 'archerVolleyFlash', origin: boss.point, direction: boss.facing }, 10);
      } else if (family.source === 'regent.fan' && mark(`r:fan:${family.cast}:${family.emission}`)) {
        push({ kind: 'regentFanCast', origin: boss.point, direction: boss.facing,
          halfAngle: boss.regent?.attack?.volley?.halfAngle ?? 0.49 }, 12);
      }
    }
  }

  private advanceWarden(tick: number, boss: BossSnapshot, hasBatch: boolean,
    push: (effect: BossVfxEffect, ticks: number) => void, mark: (key: string) => boolean) {
    const { attack, phase, head } = boss;
    if (phase === 'active' && attack && tick >= attack.commitTick) {
      if (mark(`w:${attack.attackId}`)) {
        if (attack.shape.kind === 'cone') {
          push({ kind: 'wardenSweep', origin: attack.origin, direction: attack.shape.direction,
            radius: attack.shape.radius, halfAngle: attack.shape.halfAngle }, 18);
        } else if (attack.shape.kind === 'disk') {
          push({ kind: 'wardenSlam', origin: attack.origin, radius: attack.shape.radius }, 22);
        } else if (attack.shape.kind === 'hook') {
          push({ kind: 'wardenHookLaunch', origin: attack.origin, direction: attack.aim }, 12);
          this.lastHook = { point: head ? { ...head } : { ...attack.origin }, aim: attack.aim };
        }
      }
      if (attack.shape.kind === 'hook' && head) {
        if (!hasBatch && this.lastHook && distance(this.lastHook.point, head) > 0.25) {
          push({ kind: 'wardenHookTrail', from: this.lastHook.point, to: head }, 12);
        }
        this.lastHook = { point: { ...head }, aim: attack.aim };
      }
    } else if (this.lastHook) {
      if (!hasBatch) {
        push({ kind: 'wardenHookImpact', point: this.lastHook.point, direction: this.lastHook.aim, hitPlayer: false }, 18);
      }
      this.lastHook = null;
    }
  }

  private advanceArcher(tick: number, boss: BossSnapshot,
    push: (effect: BossVfxEffect, ticks: number) => void, mark: (key: string) => boolean) {
    const view = boss.archer!;
    if (view.hollow && view.hollow.from !== this.lastHollowFrom) {
      this.lastHollowFrom = view.hollow.from;
      push({ kind: 'archerSnagBurst', point: boss.point }, 22);
    } else if (!view.hollow) {
      this.lastHollowFrom = null;
    }

    if (view.shuffle && view.shuffle.startTick !== this.lastShuffleStart) {
      this.lastShuffleStart = view.shuffle.startTick;
      push({ kind: 'archerGust', from: view.shuffle.from, to: view.shuffle.to }, 14);
    }

    const attack = view.attack;
    if (attack?.pattern === 'nail' && tick >= attack.commitTick && mark(`a:nail:${attack.attackId}`)) {
      const radius = attack.shape.kind === 'disk' ? attack.shape.radius : 24;
      push({ kind: 'archerNail', origin: attack.origin, radius }, 24);
      this.seenNails.add(attack.attackId);
    }
    for (const nail of view.nails) {
      if (this.seenNails.has(nail.castId)) continue;
      this.seenNails.add(nail.castId);
      if (mark(`a:nail:${nail.castId}`)) push({ kind: 'archerNail', origin: nail.point, radius: 24 }, 24);
    }

    if (!attack) return;
    if (view.phase === 'active' && attack.pattern === 'lunge' && view.segment && view.segment.length > 0.5) {
      const to = along(view.segment.from, attack.aim, view.segment.length);
      push({ kind: 'archerLungeStreak', from: view.segment.from, to, direction: attack.aim }, 10);
    } else if (view.phase === 'active' && attack.pattern === 'wing' && attack.shape.kind === 'cone' &&
      mark(`a:wing:${attack.attackId}`)) {
      push({ kind: 'archerWingSlash', origin: attack.origin, direction: attack.shape.direction,
        radius: attack.shape.radius, halfAngle: attack.shape.halfAngle }, 18);
    } else if (view.phase === 'active' && attack.pattern === 'cord' && attack.shape.kind === 'beam' &&
      mark(`a:cord:${attack.attackId}`)) {
      push({ kind: 'archerCordSnap', origin: attack.origin, direction: attack.shape.direction,
        length: attack.shape.length, width: attack.shape.width, extra: attack.shape.extra }, 18);
    } else if (attack.pattern === 'volley') {
      if (tick >= attack.commitTick && mark(`a:volley:${attack.attackId}:0`)) {
        push({ kind: 'archerVolleyFlash', origin: attack.origin, direction: attack.aim }, 10);
      }
      if (attack.secondAt !== null && tick >= attack.secondAt && mark(`a:volley:${attack.attackId}:1`)) {
        push({ kind: 'archerVolleyFlash', origin: boss.point, direction: boss.facing }, 10);
      }
    }
  }

  private advanceBinder(tick: number, boss: BossSnapshot,
    push: (effect: BossVfxEffect, ticks: number) => void, mark: (key: string) => boolean) {
    const view = boss.binder!;
    if (view.stuck && view.stuck.from !== this.lastStuckFrom) {
      this.lastStuckFrom = view.stuck.from;
      push({ kind: 'binderStuckBurst', point: boss.point }, 18);
    } else if (!view.stuck) {
      this.lastStuckFrom = null;
    }

    const attack = view.attack;
    if (!attack) return;
    for (const strike of attack.strikes) {
      if (tick < strike.from || !mark(`b:${attack.attackId}:${strike.emission}`)) continue;
      const { origin, shape } = strike;
      if (attack.pattern === 'seal' && shape.kind === 'disk') {
        push({ kind: 'binderSeal', origin, radius: shape.radius }, 22);
      } else if (attack.pattern === 'descend' && shape.kind === 'disk') {
        push({ kind: 'binderDescendSlam', origin, radius: shape.radius }, 26);
      } else if (attack.pattern === 'ring') {
        if (shape.kind === 'ring') push({ kind: 'binderRing', origin, inner: shape.inner, outer: shape.outer }, 22);
        else if (shape.kind === 'disk') push({ kind: 'binderRingCore', origin, radius: shape.radius }, 20);
      } else if (attack.pattern === 'cross' && shape.kind === 'cross') {
        push({ kind: 'binderCross', origin, direction: shape.direction, length: shape.length, width: shape.width }, 20);
      } else if (attack.pattern === 'burst' && shape.kind === 'disk') {
        push({ kind: 'binderBurst', origin, radius: shape.radius }, 22);
      }
    }
  }

  private advanceRegent(tick: number, boss: BossSnapshot,
    push: (effect: BossVfxEffect, ticks: number) => void, mark: (key: string) => boolean) {
    const view = boss.regent!;
    if (view.phase === 'blink' && view.blink) {
      this.lastBlink = view.blink;
    } else if (this.lastBlink) {
      push({ kind: 'regentBlinkArrive', from: this.lastBlink.from, to: this.lastBlink.to }, 16);
      this.lastBlink = null;
    }

    if (view.phase2 && !this.lastRegentPhase2) {
      this.lastRegentPhase2 = true;
      push({ kind: 'regentTransformSurge', point: boss.point }, 24);
    }

    const attack = view.attack;
    if (!attack) return;
    for (const strike of attack.strikes) {
      if (tick < strike.from || !mark(`r:${attack.attackId}:${strike.emission}`)) continue;
      const { origin, shape } = strike;
      if (attack.key === 'pierce' && shape.kind === 'beam') {
        const kind = strike.emission === 0 ? 'regentPierceBeam' : 'regentPierceAftershock';
        push({ kind, origin, direction: shape.direction, length: shape.length, width: shape.width }, 18);
      } else if (attack.key === 'seals' && shape.kind === 'disk') {
        push({ kind: 'regentSealsPillar', origin, radius: shape.radius }, 22);
      } else if (attack.key === 'slam') {
        if (shape.kind === 'disk') push({ kind: 'regentSlam', origin, radius: shape.radius }, 26);
        else if (shape.kind === 'ring') push({ kind: 'regentSlamRing', origin, inner: shape.inner, outer: shape.outer }, 22);
      }
    }

    if (attack.key === 'fan' && attack.volley) {
      const { halfAngle, secondAt, secondHalfAngle } = attack.volley;
      if (tick >= attack.commitTick && mark(`r:fan:${attack.attackId}:0`)) {
        push({ kind: 'regentFanCast', origin: attack.origin, direction: attack.aim, halfAngle }, 12);
      }
      if (secondAt !== undefined && tick >= secondAt && mark(`r:fan:${attack.attackId}:1`)) {
        push({ kind: 'regentFanCast', origin: boss.point, direction: boss.facing, halfAngle: secondHalfAngle ?? halfAngle }, 12);
      }
    }

    if (attack.key === 'storm' && attack.storm && tick >= attack.storm.fireTick && mark(`r:storm:${attack.attackId}`)) {
      push({ kind: 'regentStormLaunch', shards: attack.storm.shards }, 14);
    }
  }
}

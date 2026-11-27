import { DUNGEON_BINDER as BINDER } from '../config/dungeonEncounters.js';
import type { BossSnapshot } from './bossProfile.js';
import type { Point } from './geometry.js';
import { along, clipBeamLength, unitVector, volleyDirection } from './hitGeometry.js';
import type { WorldQueries } from './queries.js';
import { clip, ember, gold, hookColor, lane, sector, violet, type Paint } from './threatPaint.js';

export type CuePhase = 'early' | 'ready' | 'active';
/** One drawable cue taken from a live snapshot. `key` is set only when the geometry is fixed for the attack. */
export type P4Cue = Readonly<{ key: string | null; phase: CuePhase; paint: () => Paint[] }>;

const READY_TICKS = 8;
const AFTERGLOW_TICKS = 3;
const RING_STEPS = 32;

export const cuePhase = (commitTick: number, tick: number): CuePhase =>
  tick >= commitTick ? 'active' : commitTick - tick <= READY_TICKS ? 'ready' : 'early';

const stripped = (paint: Paint, color: number): Paint => ({ ...paint, color, details: undefined });

function beam(queries: WorldQueries, origin: Point, direction: Point, length: number, width: number, color: number): Paint[] {
  const reach = clipBeamLength(origin, unitVector(direction), length, 'boss', queries);
  return reach > 0 ? [stripped(lane(queries, 'boss', origin, direction, reach, width), color)] : [];
}

/** Annulus as convex quads (fill only) plus two outlines, so the safe middle stays unfilled. */
function ring(queries: WorldQueries, origin: Point, inner: number, outer: number, color: number): Paint[] {
  const at = (radius: number, i: number) => {
    const angle = 2 * Math.PI * i / RING_STEPS;
    return clip(queries, origin, along(origin, { x: Math.cos(angle), y: Math.sin(angle) }, radius), 'boss');
  };
  const innerPoints: Point[] = [], outerPoints: Point[] = [], paints: Paint[] = [];
  for (let i = 0; i < RING_STEPS; i++) {
    innerPoints.push(at(inner, i)); outerPoints.push(at(outer, i));
  }
  for (let i = 0; i < RING_STEPS; i++) {
    const j = (i + 1) % RING_STEPS;
    paints.push({ outline: [innerPoints[i], outerPoints[i], outerPoints[j], innerPoints[j]], closed: true, fill: true, fillOnly: true, color });
  }
  paints.push({ outline: outerPoints, closed: true, color }, { outline: innerPoints, closed: true, color });
  return paints;
}

function cross(queries: WorldQueries, origin: Point, direction: Point, length: number, width: number, color: number): Paint[] {
  const d = unitVector(direction);
  return [d, { x: -d.y, y: d.x }, { x: -d.x, y: -d.y }, { x: d.y, y: -d.x }]
    .flatMap(arm => beam(queries, origin, arm, length, width, color));
}

function archerCues(view: NonNullable<BossSnapshot['archer']>, tick: number, queries: WorldQueries): P4Cue[] {
  const attack = view.attack;
  if (!attack || view.phase !== 'windup' && view.phase !== 'active') return [];
  const { shape, origin, attackId } = attack;
  const phase = cuePhase(attack.commitTick, tick), key = `a:${attackId}`;
  if (shape.kind === 'disk') return [{ key, phase, paint: () => [sector(queries, 'boss', origin, shape.radius, gold)] }];
  if (shape.kind === 'cone') {
    return [{ key, phase, paint: () => [sector(queries, 'boss', origin, shape.radius, ember, shape.direction, shape.halfAngle)] }];
  }
  if (shape.kind === 'volley') {
    if (tick >= attack.commitTick) return [];
    return [{ key, phase, paint: () => {
      const heading = Math.atan2(shape.direction.y, shape.direction.x);
      return Array.from({ length: shape.count }, (_, i): Paint => ({
        outline: [origin, clip(queries, origin, along(origin, volleyDirection(heading, shape.halfAngle, shape.count, i), shape.range), 'boss', shape.radius)],
        color: gold,
      }));
    } }];
  }
  if (shape.kind === 'beam') {
    return [{ key, phase, paint: () => {
      const out: Paint[] = [
        stripped(lane(queries, 'boss', origin, shape.direction, shape.length, shape.width), hookColor),
        { outline: [origin, along(origin, unitVector(shape.direction), shape.length)], color: gold },
      ];
      if (shape.extra) {
        const d2 = unitVector({ x: shape.extra.to.x - shape.extra.from.x, y: shape.extra.to.y - shape.extra.from.y });
        const len2 = Math.hypot(shape.extra.to.x - shape.extra.from.x, shape.extra.to.y - shape.extra.from.y);
        out.push(stripped(lane(queries, 'boss', shape.extra.from, d2, len2, shape.extra.width), hookColor),
          { outline: [shape.extra.from, shape.extra.to], color: gold });
      }
      return out;
    } }];
  }
  return [{ key, phase, paint: () => [stripped(lane(queries, 'boss', origin, shape.direction, shape.reach, shape.width), ember)] }];
}

function binderCues(view: NonNullable<BossSnapshot['binder']>, tick: number, queries: WorldQueries): P4Cue[] {
  const attack = view.attack;
  if (!attack || view.phase !== 'windup' && view.phase !== 'active') return [];
  const cues: P4Cue[] = [];
  attack.strikes.forEach((strike, index) => {
    if (tick >= strike.until + AFTERGLOW_TICKS) return;
    const { origin, shape } = strike, color = strike.mark ? gold : ember;
    cues.push({ key: `b:${attack.attackId}:${index}`, phase: cuePhase(strike.from, tick), paint: () => {
      if (shape.kind === 'disk') return [sector(queries, 'boss', origin, shape.radius, color)];
      if (shape.kind === 'ring') return ring(queries, origin, shape.inner, shape.outer, color);
      return cross(queries, origin, shape.direction, shape.length, shape.width, color);
    } });
  });
  // Chasing shadow: harmless and live until the lock, so it is drawn each frame.
  if (attack.pattern === 'descend' && !attack.lock && attack.shadow) {
    const shadow = attack.shadow;
    cues.push({ key: null, phase: 'early', paint: () => [sector(queries, 'boss', shadow, BINDER.descend.radius, violet)] });
  }
  return cues;
}

function regentCues(view: NonNullable<BossSnapshot['regent']>, tick: number, queries: WorldQueries): P4Cue[] {
  const cues: P4Cue[] = [];
  if (view.phase === 'blink' && view.blink) {
    const blink = view.blink;
    cues.push({ key: `r:blink:${blink.startTick}`, phase: cuePhase(blink.endTick, tick),
      paint: () => [sector(queries, 'boss', blink.to, 34, violet)] });
    return cues;
  }
  const attack = view.attack;
  if (!attack || view.phase !== 'windup' && view.phase !== 'active') return cues;
  attack.strikes.forEach((strike, index) => {
    if (tick >= strike.until + AFTERGLOW_TICKS) return;
    const { origin, shape } = strike;
    cues.push({ key: `r:${attack.attackId}:${index}`, phase: cuePhase(strike.from, tick), paint: () => {
      if (shape.kind === 'beam') return beam(queries, origin, shape.direction, shape.length, shape.width, index > 0 ? violet : ember);
      if (shape.kind === 'disk') return [sector(queries, 'boss', origin, shape.radius, attack.key === 'seals' ? gold : ember)];
      if (shape.kind === 'ring') return ring(queries, origin, shape.inner, shape.outer, violet);
      return [];
    } });
  });
  const volley = attack.volley;
  if (volley && tick < attack.commitTick) {
    cues.push({ key: `r:${attack.attackId}:v`, phase: cuePhase(attack.commitTick, tick), paint: () => {
      const heading = Math.atan2(volley.direction.y, volley.direction.x);
      return Array.from({ length: volley.count }, (_, i): Paint => ({
        outline: [attack.origin, clip(queries, attack.origin,
          along(attack.origin, volleyDirection(heading, volley.halfAngle, volley.count, i), volley.range), 'boss', volley.radius)],
        color: violet,
      }));
    } });
  }
  const storm = attack.storm;
  if (storm && tick < storm.fireTick) {
    cues.push({ key: `r:${attack.attackId}:s`, phase: cuePhase(storm.fireTick, tick), paint: () =>
      storm.shards.map((shard): Paint => ({
        outline: [shard.origin, clip(queries, shard.origin, along(shard.origin, shard.direction, storm.range), 'boss', storm.radius)],
        color: violet,
      })),
    });
  }
  return cues;
}

/** Cues for the three P4 profiles. Reads only the snapshot, never a timer of its own. */
export function p4Cues(boss: BossSnapshot, tick: number, queries: WorldQueries): P4Cue[] {
  if (boss.archer) return archerCues(boss.archer, tick, queries);
  if (boss.binder) return binderCues(boss.binder, tick, queries);
  if (boss.regent) return regentCues(boss.regent, tick, queries);
  return [];
}

import { DUNGEON_BINDER as BINDER } from '../config/dungeonEncounters.js';
import { BOSS_DODGE_WITNESS_SPEED, FIXED_STEP, PLAYER_RADIUS } from '../movement.js';
import { D, distance, EPS, type Point } from './geometry.js';
import { along, rayCircleFraction, type ImpactShape } from './hitGeometry.js';
import type { WorldQueries } from './queries.js';
import { segmentDistance } from './wardenGeometry.js';

export type BinderKey = 'seal' | 'ring' | 'cross' | 'descend' | 'burst';
export type BinderShape = Extract<ImpactShape, { kind: 'disk' | 'ring' | 'cross' }>;
export type BinderHazard = Readonly<{ origin: Point; shape: BinderShape }>;

const headings = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }));

/** Distance from `point` to the hazard footprint (0 inside it). Wall/LOS occlusion is ignored, as K-B §4.2 allows. */
export function hazardClearance({ origin, shape }: BinderHazard, point: Point) {
  if (shape.kind === 'disk') return Math.max(0, distance(point, origin) - shape.radius);
  if (shape.kind === 'ring') {
    const gap = distance(point, origin);
    return gap < shape.inner ? shape.inner - gap : gap > shape.outer ? gap - shape.outer : 0;
  }
  const { x, y } = shape.direction;
  const arms: Point[] = [{ x, y }, { x: -y, y: x }, { x: -x, y: -y }, { x: y, y: -x }];
  return Math.max(0, Math.min(...arms.map(arm => segmentDistance(point, origin, along(origin, arm, shape.length)))) - shape.width / 2);
}

const clearance = (hazards: readonly BinderHazard[], point: Point) => Math.min(...hazards.map(hazard => hazardClearance(hazard, point)));

/**
 * One static or walking witness that leaves the union of `hazards` with the 0.25D margin before the first hit
 * (K-B §4.2): `lead` ticks to the first hit, 12 reaction ticks, eight headings, whole D/2 steps, no pass through the body.
 */
export function binderWitness(hazards: readonly BinderHazard[], boss: Point, player: Point, lead: number, queries: WorldQueries): Point | null {
  if (clearance(hazards, player) >= BINDER.dodgeMargin) return player;
  const walk = (lead - BINDER.dodgeLeadTicks) * BOSS_DODGE_WITNESS_SPEED * FIXED_STEP;
  for (let length = D / 2; length <= walk; length += D / 2) {
    for (const heading of headings) {
      const end = along(player, heading, length);
      if (clearance(hazards, end) < BINDER.dodgeMargin ||
          rayCircleFraction(player, end, boss, BINDER.radius + PLAYER_RADIUS + EPS) !== null) continue;
      const sweep = queries.sweepDisc(player, end, PLAYER_RADIUS, 'boss');
      if (sweep.ok && !sweep.hit) return end;
    }
  }
  return null;
}

/** Position band every Binder turn shares: 2–6D from the Player with LOS, on a spot the body can occupy. */
export function binderBand(boss: Point, player: Point, queries: WorldQueries) {
  const gap = distance(boss, player);
  return gap >= BINDER.minRange - 1e-9 && gap <= BINDER.maxRange + 1e-9 && queries.canOccupy(boss, BINDER.radius, 'boss') &&
    queries.lineOfSight(boss, player, 'boss');
}

/** Nearest reachable pose around the Player that `ok` accepts, as the Archer route. */
export function binderRoute(from: Point, player: Point, queries: WorldQueries, ok: (boss: Point) => boolean): readonly Point[] {
  const candidates: { point: Point; distance: number; order: number }[] = [];
  for (let radius = BINDER.minRange; radius <= BINDER.maxRange + 1e-9; radius += D / 2) {
    for (const heading of headings) {
      const point = along(player, heading, radius);
      candidates.push({ point, distance: distance(from, point), order: candidates.length });
    }
  }
  candidates.sort((a, b) => Math.abs(a.distance - b.distance) < 1e-9 ? a.order - b.order : a.distance - b.distance);
  for (const { point } of candidates) {
    if (!ok(point)) continue;
    const sweep = queries.sweepDisc(from, point, BINDER.radius, 'boss');
    if (sweep.ok && !sweep.hit) return [point];
    const path = queries.path(from, point, BINDER.radius, 'boss');
    if (path.ok) return path.points.slice(1);
  }
  return [];
}

import { DUNGEON_REGENT as REGENT } from '../config/dungeonEncounters.js';
import { FIXED_STEP, PLAYER_RADIUS, PLAYER_SPEED } from '../movement.js';
import { D, distance, EPS, type Point } from './geometry.js';
import { along, rayCircleFraction, volleyDirection } from './hitGeometry.js';
import type { WorldQueries } from './queries.js';
import { segmentDistance } from './wardenGeometry.js';

export type RegentKey = 'pierce' | 'fan' | 'seals' | 'slam';
/** Footprint of one hit window for the 0.25D dodge proof (K-B §4.2). Wall/LOS occlusion is ignored, which only makes the proof stricter. */
export type RegentHazard =
  | Readonly<{ kind: 'lane'; from: Point; to: Point; halfWidth: number }>
  | Readonly<{ kind: 'disk'; origin: Point; radius: number }>
  | Readonly<{ kind: 'capsule'; from: Point; to: Point; radius: number }>;

const headings = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }));

export function hazardClearance(hazard: RegentHazard, point: Point) {
  if (hazard.kind === 'disk') return Math.max(0, distance(point, hazard.origin) - hazard.radius);
  if (hazard.kind === 'lane') return Math.max(0, segmentDistance(point, hazard.from, hazard.to) - hazard.halfWidth);
  return Math.max(0, segmentDistance(point, hazard.from, hazard.to) - hazard.radius - PLAYER_RADIUS);
}

const clearance = (hazards: readonly RegentHazard[], point: Point) => Math.min(...hazards.map(hazard => hazardClearance(hazard, point)));

/** Corridors of the five Quạt shots, each clipped by the first wall for the projectile radius. */
export function fanCorridors(boss: Point, aim: Point, count: number, queries: WorldQueries): RegentHazard[] {
  const heading = Math.atan2(aim.y, aim.x), { halfAngle, radius, range } = REGENT.fan;
  return Array.from({ length: count }, (_, index) => {
    const direction = volleyDirection(heading, halfAngle, count, index);
    const wall = queries.firstWallHit(boss, along(boss, direction, range), radius, 'boss');
    return { kind: 'capsule' as const, from: boss, to: along(boss, direction, range * (wall.ok ? wall.hit?.fraction ?? 1 : 0)), radius };
  });
}

/**
 * One static or walking witness that leaves every hazard by the 0.25D margin before the first hit: `lead` ticks to the
 * first hit, 12 reaction ticks, eight headings, whole D/2 steps, never through the body. Null means WAIT.
 */
export function regentWitness(hazards: readonly RegentHazard[], boss: Point, player: Point, lead: number, queries: WorldQueries): Point | null {
  if (clearance(hazards, player) >= REGENT.dodgeMargin) return player;
  const walk = (lead - REGENT.dodgeLeadTicks) * PLAYER_SPEED * FIXED_STEP;
  for (let length = D / 2; length <= walk; length += D / 2) {
    for (const heading of headings) {
      const end = along(player, heading, length);
      if (clearance(hazards, end) < REGENT.dodgeMargin ||
          rayCircleFraction(player, end, boss, REGENT.radius + PLAYER_RADIUS + EPS) !== null) continue;
      const sweep = queries.sweepDisc(player, end, PLAYER_RADIUS, 'boss');
      if (sweep.ok && !sweep.hit) return end;
    }
  }
  return null;
}

/** Position band every Regent move shares: 2–6D from the Player with LOS, on a spot the body can occupy. */
export function regentBand(boss: Point, player: Point, queries: WorldQueries) {
  const gap = distance(boss, player);
  return gap >= REGENT.minRange - 1e-9 && gap <= REGENT.maxRange + 1e-9 && queries.canOccupy(boss, REGENT.radius, 'boss') &&
    queries.lineOfSight(boss, player, 'boss');
}

/** Nearest reachable pose around the Player that `ok` accepts, as the Binder route. */
export function regentRoute(from: Point, player: Point, queries: WorldQueries, ok: (boss: Point) => boolean): readonly Point[] {
  const candidates: { point: Point; distance: number; order: number }[] = [];
  for (let radius = REGENT.minRange; radius <= REGENT.maxRange + 1e-9; radius += D / 2) {
    for (const heading of headings) {
      const point = along(player, heading, radius);
      candidates.push({ point, distance: distance(from, point), order: candidates.length });
    }
  }
  candidates.sort((a, b) => Math.abs(a.distance - b.distance) < 1e-9 ? a.order - b.order : a.distance - b.distance);
  for (const { point } of candidates) {
    if (!ok(point)) continue;
    const sweep = queries.sweepDisc(from, point, REGENT.radius, 'boss');
    if (sweep.ok && !sweep.hit) return [point];
    const path = queries.path(from, point, REGENT.radius, 'boss');
    if (path.ok) return path.points.slice(1);
  }
  return [];
}

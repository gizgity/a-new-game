import { DUNGEON_ARCHER as ARCHER } from '../config/dungeonEncounters.js';
import { BOSS_DODGE_WITNESS_SPEED, FIXED_STEP, PLAYER_RADIUS } from '../movement.js';
import { D, distance, EPS, type Point } from './geometry.js';
import { along, rayCircleFraction, volleyDirection } from './hitGeometry.js';
import type { WorldQueries } from './queries.js';
import { aimAt, segmentDistance } from './wardenGeometry.js';

export type ArcherKey = 'nail' | 'lunge' | 'wing' | 'volley' | 'cord';
export type ArcherShape =
  | Readonly<{ kind: 'disk'; radius: number }>
  | Readonly<{ kind: 'cone'; direction: Point; radius: number; halfAngle: number }>
  | Readonly<{ kind: 'beam'; direction: Point; length: number; width: number; extra?: Readonly<{ from: Point; to: Point; width: number }> }>
  | Readonly<{ kind: 'lunge'; direction: Point; reach: number; width: number; snag: boolean }>
  | Readonly<{ kind: 'volley'; direction: Point; count: number; halfAngle: number; range: number; radius: number }>;
export type ArcherPose = Readonly<{ origin: Point; aim: Point; shape: ArcherShape; escape: Point; pivot: boolean }>;
export type ArcherContext = Readonly<{ area: number; nail: Point | null; nails?: readonly Point[]; facing: Point; queries: WorldQueries }>;

const headings = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }));
const negate = (p: Point): Point => ({ x: -p.x, y: -p.y });

/** Clockwise normal in world coordinates (+Y down), as K-B §2.1. */
export const clockwiseNormal = (p: Point): Point => ({ x: -p.y, y: p.x });

/** Where the beak axis meets the nail disk from `boss` along `aim` within `length` (null when it does not). */
export function nailOnAxis(boss: Point, aim: Point, length: number, nail: Point | null) {
  return nail ? rayCircleFraction(boss, along(boss, aim, length), nail, ARCHER.lunge.snagRadius) : null;
}

/** Nearest nail along `aim` within `length`. */
export function nearestNailOnAxis(boss: Point, aim: Point, length: number, nails: readonly Point[]) {
  let best: number | null = null;
  for (const nail of nails) {
    const f = nailOnAxis(boss, aim, length, nail);
    if (f !== null && (best === null || f < best)) best = f;
  }
  return best;
}

/**
 * Admission pose for one Archer move: shape snapshot plus one static or walking witness that leaves the hazard
 * with the 0.25D margin before the first hit (K-B §4.2). Null means WAIT for this turn.
 */
export function archerPose(key: ArcherKey, boss: Point, player: Point, ctx: ArcherContext): ArcherPose | null {
  const { area, nail, facing, queries } = ctx;
  const nails = ctx.nails ?? (nail ? [nail] : []);
  const gap = distance(boss, player);
  if (gap < EPS || !queries.canOccupy(boss, ARCHER.radius, 'boss')) return null;
  const aim = aimAt(boss, player);
  let shape: ArcherShape, origin = boss, direction = aim, pivot = false, stand = false;
  let clearance: (point: Point) => number;
  if (key === 'nail') {
    const radius = ARCHER.nail.radius * area;
    if (gap < ARCHER.minRange - 1e-9 || gap > ARCHER.maxRange + 1e-9 || !queries.lineOfSight(boss, player, 'boss') ||
        !queries.canOccupy(player, 0, 'boss')) return null;
    shape = { kind: 'disk', radius };
    origin = player;
    clearance = point => distance(point, player) - radius;
  } else if (key === 'lunge') {
    const { maxLength, halfWidth } = ARCHER.lunge;
    if (gap < ARCHER.minRange - 1e-9) return null;
    const wall = queries.firstWallHit(boss, along(boss, aim, maxLength), ARCHER.radius, 'boss');
    if (!wall.ok) return null;
    let reach = maxLength * (wall.hit?.fraction ?? 1), snag = false;
    const fraction = nearestNailOnAxis(boss, aim, reach, nails);
    // Wall wins a tie with the nail; a nail inside the clipped reach stops the beak short of the Player.
    if (fraction !== null && (!wall.hit || fraction < 1 - 1e-9)) { reach *= fraction; snag = true; }
    if (!snag && gap > reach + 1e-9) return null;
    const end = along(boss, aim, reach);
    shape = { kind: 'lunge', direction: aim, reach, width: 2 * halfWidth, snag };
    clearance = point => segmentDistance(point, boss, end) - halfWidth;
  } else if (key === 'wing') {
    const { radius: base, halfAngle, minRange } = ARCHER.wing, radius = base * area;
    if (gap < minRange - 1e-9 || gap > radius + 1e-9 || !queries.lineOfSight(boss, player, 'boss')) return null;
    const normal = clockwiseNormal(facing);
    const side = (player.x - boss.x) * normal.x + (player.y - boss.y) * normal.y;
    direction = side < -EPS ? negate(normal) : normal;
    const minDot = Math.cos(halfAngle);
    if ((player.x - boss.x) * direction.x + (player.y - boss.y) * direction.y < gap * minDot - 1e-10) { direction = aim; pivot = true; }
    const heading = Math.atan2(direction.y, direction.x);
    const tips = [-halfAngle, halfAngle].map(angle => along(boss, { x: Math.cos(heading + angle), y: Math.sin(heading + angle) }, radius));
    const dir = direction;
    shape = { kind: 'cone', direction, radius, halfAngle };
    clearance = point => {
      const dx = point.x - boss.x, dy = point.y - boss.y, length = Math.hypot(dx, dy);
      if (dx * dir.x + dy * dir.y >= length * minDot) return length - radius;
      return Math.min(segmentDistance(point, boss, tips[0]), segmentDistance(point, boss, tips[1]));
    };
  } else if (key === 'volley') {
    const { count, halfAngle, range, radius } = ARCHER.volley;
    if (gap < ARCHER.minRange - 1e-9 || gap > ARCHER.maxRange + 1.5 * D || !queries.lineOfSight(boss, player, 'boss')) return null;
    const heading = Math.atan2(aim.y, aim.x);
    const rays = Array.from({ length: count }, (_, i) => {
      const d = volleyDirection(heading, halfAngle, count, i);
      const wall = queries.firstWallHit(boss, along(boss, d, range), radius, 'boss');
      return along(boss, d, range * (wall.ok ? wall.hit?.fraction ?? 1 : 0));
    });
    shape = { kind: 'volley', direction: aim, count, halfAngle, range, radius };
    clearance = point => Math.min(...rays.map(end => segmentDistance(point, boss, end) - radius - PLAYER_RADIUS));
  } else {
    const { halfWidth } = ARCHER.cord;
    const targetNail = nails[0] ?? null;
    if (!targetNail) return null;
    const length = distance(boss, targetNail);
    if (length < EPS || !queries.lineOfSight(boss, targetNail, 'boss')) return null;
    direction = aimAt(boss, targetNail);
    const second = nails.length > 1 && distance(nails[0], nails[1]) > EPS && queries.lineOfSight(nails[0], nails[1], 'boss')
      ? { from: nails[0], to: nails[1], width: 2 * halfWidth } : undefined;
    shape = { kind: 'beam', direction, length, width: 2 * halfWidth, ...(second ? { extra: second } : {}) };
    clearance = point => Math.min(
      segmentDistance(point, boss, targetNail) - halfWidth,
      second ? segmentDistance(point, second.from, second.to) - halfWidth : Infinity,
    );
    stand = true;
  }
  const walk = (ARCHER[key].windup - ARCHER.dodgeLeadTicks) * BOSS_DODGE_WITNESS_SPEED * FIXED_STEP;
  const pose = (escape: Point): ArcherPose => ({ origin: { ...origin }, aim: key === 'wing' || key === 'cord' ? direction : aim,
    shape, escape, pivot });
  if (stand && clearance(player) >= ARCHER.dodgeMargin) return pose(player);
  for (let length = D / 2; length <= walk; length += D / 2) {
    for (const heading of headings) {
      const end = along(player, heading, length);
      if (clearance(end) < ARCHER.dodgeMargin ||
          rayCircleFraction(player, end, boss, ARCHER.radius + PLAYER_RADIUS + EPS) !== null) continue;
      const sweep = queries.sweepDisc(player, end, PLAYER_RADIUS, 'boss');
      if (sweep.ok && !sweep.hit) return pose(end);
    }
  }
  return null;
}

const band = (key: ArcherKey, area: number) => key === 'wing'
  ? [ARCHER.wing.minRange, ARCHER.wing.radius * area] as const : [ARCHER.minRange, ARCHER.maxRange] as const;

/** Nearest reachable pose around the Player (the nail for Thu dây), as the Warden route. */
export function archerRoute(key: ArcherKey, from: Point, player: Point, ctx: ArcherContext): readonly Point[] {
  const centre = key === 'cord' && ctx.nail ? ctx.nail : player;
  const [min, max] = band(key, ctx.area);
  const candidates: { point: Point; distance: number; order: number }[] = [];
  for (let radius = Math.max(D, min); radius <= max + 1e-9; radius += D / 2) {
    for (const heading of headings) {
      const point = along(centre, heading, radius);
      candidates.push({ point, distance: distance(from, point), order: candidates.length });
    }
  }
  candidates.sort((a, b) => Math.abs(a.distance - b.distance) < 1e-9 ? a.order - b.order : a.distance - b.distance);
  for (const { point } of candidates) {
    if (!archerPose(key, point, player, ctx)) continue;
    const sweep = ctx.queries.sweepDisc(from, point, ARCHER.radius, 'boss');
    if (sweep.ok && !sweep.hit) return [point];
    const path = ctx.queries.path(from, point, ARCHER.radius, 'boss');
    if (path.ok) return path.points.slice(1);
  }
  return [];
}

/** Backstep/vault target away from `player` (tries directly back, then ±45° flanks). */
export function archerBackstep(boss: Point, player: Point, length: number, queries: WorldQueries): Point | null {
  const away = aimAt(player, boss);
  const base = Math.atan2(away.y, away.x);
  for (const delta of [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2]) {
    const dir = { x: Math.cos(base + delta), y: Math.sin(base + delta) };
    const end = along(boss, dir, length);
    const sweep = queries.sweepDisc(boss, end, ARCHER.radius, 'boss');
    if (sweep.ok && !sweep.hit) return end;
  }
  return null;
}

/** Diagonal shuffle target (K-B §2.5 / P4-PT-03): the clean side, farther from the nail, clockwise on a tie. Null when both are blocked. */
export function archerShuffle(boss: Point, player: Point, nail: Point | null, queries: WorldQueries): Point | null {
  const aim = aimAt(boss, player), first = clockwiseNormal(aim);
  const clean = (direction: Point) => {
    const end = along(boss, direction, ARCHER.shuffle.length), sweep = queries.sweepDisc(boss, end, ARCHER.radius, 'boss');
    return sweep.ok && !sweep.hit ? end : null;
  };
  const a = clean(first), b = clean(negate(first));
  if (a && b && nail) return distance(b, nail) > distance(a, nail) + 1e-9 ? b : a;
  return a ?? b;
}

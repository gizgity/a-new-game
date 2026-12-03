import { DUNGEON_REGENT as REGENT } from '../config/dungeonEncounters.js';
import { BOSS_DODGE_WITNESS_SPEED, FIXED_STEP, PLAYER_RADIUS } from '../movement.js';
import { D, distance, EPS, type Point } from './geometry.js';
import { along, rayCircleFraction, volleyDirection } from './hitGeometry.js';
import type { WorldQueries } from './queries.js';
import { aimAt, segmentDistance } from './wardenGeometry.js';

export type RegentKey = 'pierce' | 'fan' | 'seals' | 'slam' | 'storm';
/** Footprint of one hit window for the 0.25D dodge proof (K-B §4.2). Wall/LOS occlusion is ignored, which only makes the proof stricter. */
export type RegentHazard =
  | Readonly<{ kind: 'lane'; from: Point; to: Point; halfWidth: number }>
  | Readonly<{ kind: 'disk'; origin: Point; radius: number }>
  | Readonly<{ kind: 'ring'; origin: Point; inner: number; outer: number }>
  | Readonly<{ kind: 'capsule'; from: Point; to: Point; radius: number }>;

const headings = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }));

export function hazardClearance(hazard: RegentHazard, point: Point) {
  if (hazard.kind === 'disk') return Math.max(0, distance(point, hazard.origin) - hazard.radius);
  if (hazard.kind === 'ring') {
    const gap = distance(point, hazard.origin);
    return gap < hazard.inner ? hazard.inner - gap : gap > hazard.outer ? gap - hazard.outer : 0;
  }
  if (hazard.kind === 'lane') return Math.max(0, segmentDistance(point, hazard.from, hazard.to) - hazard.halfWidth);
  return Math.max(0, segmentDistance(point, hazard.from, hazard.to) - hazard.radius - PLAYER_RADIUS);
}

const clearance = (hazards: readonly RegentHazard[], point: Point) => Math.min(...hazards.map(hazard => hazardClearance(hazard, point)));

/** Corridors of the Quạt shots, each clipped by the first wall for the projectile radius. */
export function fanCorridors(boss: Point, aim: Point, count: number, queries: WorldQueries): RegentHazard[] {
  const heading = Math.atan2(aim.y, aim.x), { halfAngle, radius, range } = REGENT.fan;
  return Array.from({ length: count }, (_, index) => {
    const direction = volleyDirection(heading, halfAngle, count, index);
    const wall = queries.firstWallHit(boss, along(boss, direction, range), radius, 'boss');
    return { kind: 'capsule' as const, from: boss, to: along(boss, direction, range * (wall.ok ? wall.hit?.fraction ?? 1 : 0)), radius };
  });
}

/** Six hovering shard origins around Regent on a ring, skipping points outside the boss room floor. */
export function stormOrigins(boss: Point, aim: Point, queries: WorldQueries): Point[] {
  const base = Math.atan2(aim.y, aim.x), { count, ringRadius } = REGENT.storm;
  const out: Point[] = [];
  for (let i = 0; i < count; i++) {
    const angle = base + (2 * Math.PI * i) / count;
    const p = along(boss, { x: Math.cos(angle), y: Math.sin(angle) }, ringRadius);
    if (queries.canOccupy(p, 0, 'boss') && queries.lineOfSight(boss, p, 'boss')) out.push(p);
  }
  return out;
}

/**
 * One static or walking witness that leaves every hazard by the 0.25D margin before the first hit: `lead` ticks to the
 * first hit, 12 reaction ticks, eight headings, whole D/2 steps, never through the body. Null means WAIT.
 */
export function regentWitness(hazards: readonly RegentHazard[], boss: Point, player: Point, lead: number, queries: WorldQueries): Point | null {
  if (!hazards.length || clearance(hazards, player) >= REGENT.dodgeMargin) return player;
  const walk = (lead - REGENT.dodgeLeadTicks) * BOSS_DODGE_WITNESS_SPEED * FIXED_STEP;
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

/** Position band every Regent move shares: 2–6.5D from the Player with LOS, on a spot the body can occupy. */
export function regentBand(boss: Point, player: Point, queries: WorldQueries) {
  const gap = distance(boss, player);
  return gap >= REGENT.minRange - 1e-9 && gap <= REGENT.maxRange + 1e-9 && queries.canOccupy(boss, REGENT.radius, 'boss') &&
    queries.lineOfSight(boss, player, 'boss');
}

/** Pick a Void Blink landing spot: flanking 3.5–5.5D in phase 1, or close 2.2–3.2D in phase 2, always >= 2D from Player. */
export function regentBlinkTarget(from: Point, player: Point, phase2: boolean, queries: WorldQueries): Point | null {
  const away = aimAt(player, from);
  const base = Math.atan2(away.y, away.x);
  const minR = phase2 ? REGENT.blink.minRangeP2 : REGENT.blink.minRangeP1;
  const maxR = phase2 ? REGENT.blink.maxRangeP2 : REGENT.blink.maxRangeP1;
  // Prefer angles that meaningfully change Regent's flank (phase 1) or appear behind/flanking Player (phase 2).
  const offsets = phase2
    ? [Math.PI, Math.PI * 0.75, -Math.PI * 0.75, Math.PI / 2, -Math.PI / 2, Math.PI / 4, -Math.PI / 4, 0]
    : [Math.PI / 2, -Math.PI / 2, Math.PI * 0.75, -Math.PI * 0.75, Math.PI, Math.PI / 4, -Math.PI / 4, 0];
  let fallback: Point | null = null;
  for (let r = minR; r <= maxR + 1e-9; r += D / 2) {
    for (const off of offsets) {
      const point = along(player, { x: Math.cos(base + off), y: Math.sin(base + off) }, r);
      if (distance(point, player) < REGENT.blink.minPlayerClearance - 1e-9) continue;
      if (!queries.canOccupy(point, REGENT.radius, 'boss') || !queries.lineOfSight(point, player, 'boss')) continue;
      if (distance(from, point) >= 2 * D) return point;
      fallback ??= point;
    }
  }
  return fallback;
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
    const path = ctxPath(from, point, queries);
    if (path.length) return path;
  }
  return [];
}

function ctxPath(from: Point, point: Point, queries: WorldQueries) {
  const path = queries.path(from, point, REGENT.radius, 'boss');
  return path.ok ? path.points.slice(1) : [];
}

import { DUNGEON_WARDEN as WARDEN } from '../config/dungeonEncounters.js';
import { BOSS_DODGE_WITNESS_SPEED, FIXED_STEP, PLAYER_RADIUS } from '../movement.js';
import { D, distance, EPS, type Point } from './geometry.js';
import { along, rayCircleFraction, unitVector, type ImpactShape } from './hitGeometry.js';
import type { WorldQueries } from './queries.js';
import type { WorldDefinition } from './session.js';

export type WardenPattern = typeof WARDEN.patterns[number];
export type WardenShape = Extract<ImpactShape, { kind: 'cone' | 'disk' }> |
  Readonly<{ kind: 'hook'; radius: number; range: number; clippedLength: number; speed: number }>;
export type WardenPad = Readonly<{ id: string; slots: readonly Point[] }>;

const headings = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }));
const delta = (from: Point, to: Point): Point => ({ x: to.x - from.x, y: to.y - from.y });
export const aimAt = (from: Point, to: Point) => unitVector(delta(from, to));

export function segmentDistance(p: Point, a: Point, b: Point) {
  const { x, y } = delta(a, b);
  const squared = x * x + y * y;
  if (!squared) return distance(p, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / squared));
  return distance(p, along(a, { x, y }, t));
}

const maxRange = (pattern: WardenPattern, area: number) => pattern.key === 'sweep' ? pattern.radius * area : pattern.range;

export function wardenPose(pattern: WardenPattern, boss: Point, player: Point, area: number,
  flightScale: number, queries: WorldQueries) {
  const gap = distance(boss, player);
  if (gap < WARDEN.minRange - 1e-9 || gap > maxRange(pattern, area) + 1e-9 ||
      !queries.canOccupy(boss, WARDEN.radius, 'boss') || !queries.lineOfSight(boss, player, 'boss')) return null;
  const aim = aimAt(boss, player);
  let shape: WardenShape, origin: Point, clearance: (point: Point) => number;
  if (pattern.key === 'hook') {
    const { radius, range, speed } = pattern;
    const wall = queries.firstWallHit(boss, along(boss, aim, range), radius, 'boss');
    if (!wall.ok) return null;
    const clippedLength = range * (wall.hit?.fraction ?? 1);
    if (wall.hit && clippedLength + radius + PLAYER_RADIUS <= gap + EPS) return null;
    const end = along(boss, aim, clippedLength);
    shape = { kind: 'hook', radius, range, speed: speed * flightScale, clippedLength };
    origin = boss;
    clearance = point => segmentDistance(point, boss, end) - radius - PLAYER_RADIUS;
  } else if (pattern.key === 'slam') {
    const radius = pattern.radius * area;
    shape = { kind: 'disk', radius };
    origin = player;
    clearance = point => distance(point, player) - radius;
  } else {
    const radius = pattern.radius * area, { halfAngle } = pattern;
    const heading = Math.atan2(aim.y, aim.x);
    const tips = [-halfAngle, halfAngle].map(angle => along(boss,
      { x: Math.cos(heading + angle), y: Math.sin(heading + angle) }, radius));
    const minDot = Math.cos(halfAngle);
    shape = { kind: 'cone', radius, direction: aim, halfAngle };
    origin = boss;
    clearance = point => {
      const { x, y } = delta(boss, point), length = Math.hypot(x, y);
      if (x * aim.x + y * aim.y >= length * minDot) return length - radius;
      return Math.min(segmentDistance(point, boss, tips[0]), segmentDistance(point, boss, tips[1]));
    };
  }
  const walk = (pattern.windup - WARDEN.dodgeLeadTicks) * BOSS_DODGE_WITNESS_SPEED * FIXED_STEP;
  for (let length = D / 2; length <= walk; length += D / 2) {
    for (const direction of headings) {
      const end = along(player, direction, length);
      if (clearance(end) < WARDEN.dodgeMargin ||
          rayCircleFraction(player, end, boss, WARDEN.radius + PLAYER_RADIUS + EPS) !== null) continue;
      const sweep = queries.sweepDisc(player, end, PLAYER_RADIUS, 'boss');
      if (sweep.ok && !sweep.hit) return { origin: { ...origin }, aim, shape, escape: end };
    }
  }
  return null;
}

export function wardenRoute(pattern: WardenPattern, from: Point, player: Point, area: number,
  flightScale: number, queries: WorldQueries): readonly Point[] {
  const candidates: { point: Point; distance: number; order: number }[] = [];
  for (let radius = WARDEN.minRange; radius <= maxRange(pattern, area); radius += D / 2) {
    for (const direction of headings) {
      const point = along(player, direction, radius);
      candidates.push({ point, distance: distance(from, point), order: candidates.length });
    }
  }
  candidates.sort((a, b) => Math.abs(a.distance - b.distance) < 1e-9 ? a.order - b.order : a.distance - b.distance);
  for (const { point } of candidates) {
    if (!wardenPose(pattern, point, player, area, flightScale, queries)) continue;
    const sweep = queries.sweepDisc(from, point, WARDEN.radius, 'boss');
    if (sweep.ok && !sweep.hit) return [point];
    const path = queries.path(from, point, WARDEN.radius, 'boss');
    if (path.ok) return path.points.slice(1);
  }
  return [];
}

export function registerWardenPads(layout: WorldDefinition['layout'], queries: WorldQueries): readonly WardenPad[] | null {
  if (!queries.canOccupy(layout.bossEntry, PLAYER_RADIUS, 'boss') ||
      !queries.canOccupy(layout.boss, WARDEN.radius, 'boss') ||
      !queries.path(layout.bossEntry, layout.boss, PLAYER_RADIUS, 'boss').ok) return null;
  const forward = aimAt(layout.gate, layout.boss), side = aimAt(layout.gateEnds[0], layout.gateEnds[1]);
  const { columns, rows, radius } = WARDEN.adds;
  const pads = columns.flatMap(u => rows.map(v => ({ id: `${u}/${v}`,
    slots: [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]].map(([du, dv]) =>
      along(along(layout.gate, forward, (u + du) * D), side, (v + dv) * D)) })));
  return pads.every(({ slots }) => slots.every(point => queries.canOccupy(point, radius, 'boss') &&
    queries.path(layout.bossEntry, point, radius, 'boss').ok)) ? pads : null;
}

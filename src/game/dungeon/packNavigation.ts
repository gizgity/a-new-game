import { DUNGEON_PACK_AI } from '../config/dungeonEncounters.js';
import { CELL, distance, EPS, type Point } from './geometry.js';
import { along } from './hitGeometry.js';
import type { DungeonPackActor } from './encounters.js';
import type { WorldQueries } from './queries.js';

const diagonal = Math.SQRT1_2;
const directions = [{ x: 1, y: 0 }, { x: diagonal, y: diagonal }, { x: 0, y: 1 }, { x: -diagonal, y: diagonal },
  { x: -1, y: 0 }, { x: -diagonal, y: -diagonal }, { x: 0, y: -1 }, { x: diagonal, y: -diagonal }];

type Route = { points: readonly Point[]; length: number };
type Navigation = { key: string; route: Route | null; from: Point; index: number };
type Goal = { kind: 'return' | 'melee' | 'archer'; target: Point; range: number };
type Body = Pick<DungeonPackActor, 'id' | 'point' | 'radius'> & { zone: 'dungeon' | 'boss' };

const delta = (a: Point, b: Point) => ({ x: b.x - a.x, y: b.y - a.y });
export function limited(vector: Point, max: number): Point {
  const length = Math.hypot(vector.x, vector.y);
  return length > max ? { x: vector.x * max / length, y: vector.y * max / length } : vector;
}

function clear(actor: Body, to: Point, queries: WorldQueries) {
  const sweep = queries.sweepDisc(actor.point, to, actor.radius, actor.zone);
  return sweep.ok && sweep.hit === null;
}

function routeTo(actor: Body, to: Point, queries: WorldQueries): Route | null {
  if (!queries.canOccupy(to, actor.radius, actor.zone)) return null;
  if (clear(actor, to, queries)) return { points: [to], length: distance(actor.point, to) };
  const path = queries.path(actor.point, to, actor.radius, actor.zone);
  return path.ok ? { points: path.points.slice(1), length: path.length } : null;
}

function position(actor: Body, goal: Goal, queries: WorldQueries): Route | null {
  const { target, range, kind } = goal;
  if (kind === 'return') return routeTo(actor, target, queries);

  const canShootFrom = (point: Point) => queries.lineOfSight(point, target, actor.zone);
  const fromTarget = delta(target, actor.point), gap = Math.hypot(fromTarget.x, fromTarget.y);
  if (kind === 'melee' && gap > EPS) {
    const radial = along(target, { x: fromTarget.x / gap, y: fromTarget.y / gap }, range - EPS);
    if (canShootFrom(radial) && clear(actor, radial, queries)) return { points: [radial], length: distance(actor.point, radial) };
  }
  const radius = kind === 'archer' ? DUNGEON_PACK_AI.archerPosition : range - EPS;
  let best: Route | null = null;
  for (const direction of directions) {
    const candidate = along(target, direction, radius);
    if (!canShootFrom(candidate)) continue;
    if (best && distance(actor.point, candidate) >= best.length - 1e-9) continue;
    const route = routeTo(actor, candidate, queries);
    if (route && (!best || route.length < best.length - 1e-9)) best = route;
  }
  return best ?? routeTo(actor, target, queries);
}

export class PackNavigation {
  private routes = new Map<number, Navigation>();

  clear(id: number) { this.routes.delete(id); }

  waypoint(actor: Body, goal: Goal, queries: WorldQueries): Point | null {
    const { kind, target, range } = goal;
    const key = `${kind}/${Math.floor(target.x / CELL)},${Math.floor(target.y / CELL)}/${actor.radius}/${actor.zone}/${queries.maskVersion}`;
    let cached = this.routes.get(actor.id);
    if (cached?.key === key) {
      if (!cached.route) {
        if (kind !== 'return' || distance(cached.from, actor.point) < EPS) return null;
      } else {
        const points = cached.route.points;
        while (cached.index < points.length && distance(actor.point, points[cached.index]) <= EPS) cached.index++;
        const next = points[cached.index];
        const end = points.at(-1) ?? actor.point;
        const gap = distance(end, target);
        const viable = kind === 'return' || gap <= range && queries.lineOfSight(end, target, actor.zone);
        if (viable && (!next || clear(actor, next, queries))) return next ?? null;
      }
    }
    const route = position(actor, goal, queries);
    cached = { key, route, from: actor.point, index: 0 };
    this.routes.set(actor.id, cached);
    return route?.points[0] ?? null;
  }
}

export function packMovement(actor: Body, waypoint: Point | null, maxStep: number,
  neighbours: readonly Body[], queries: WorldQueries): Point {
  const forward = waypoint ? limited(delta(actor.point, waypoint), maxStep) : { x: 0, y: 0 };
  let x = 0, y = 0;
  for (const other of neighbours) {
    if (other.id === actor.id || other.zone !== actor.zone) continue;
    const dx = actor.point.x - other.point.x, dy = actor.point.y - other.point.y;
    const span = actor.radius + other.radius;
    if (Math.abs(dx) >= span || Math.abs(dy) >= span) continue;
    const gap = Math.hypot(dx, dy);
    if (gap >= span) continue;
    const strength = maxStep * (1 - gap / span);
    x += (gap ? dx / gap : actor.id < other.id ? 1 : -1) * strength;
    y += (gap ? dy / gap : 0) * strength;
  }
  const push = limited({ x, y }, maxStep / 2);
  const combined = limited({ x: forward.x + push.x, y: forward.y + push.y }, maxStep);
  if (!combined.x && !combined.y) return actor.point;
  const separation = push.x || push.y;
  if (separation && !clear(actor, along(actor.point, combined, 1), queries)) {
    return queries.move(actor.point, forward, actor.radius, actor.zone);
  }
  return queries.move(actor.point, combined, actor.radius, actor.zone);
}

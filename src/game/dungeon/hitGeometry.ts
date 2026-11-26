import type { Point } from './geometry.js';
import type { WorldQueries, Zone } from './queries.js';

export type HitQueries = Pick<WorldQueries, 'firstWallHit' | 'lineOfSight' | 'canOccupy'>;
export type ImpactShape =
  | Readonly<{ kind: 'direct'; targets: readonly number[] }>
  | Readonly<{ kind: 'disk'; radius: number }>
  | Readonly<{ kind: 'cone'; direction: Point; radius: number; halfAngle: number }>
  | Readonly<{ kind: 'beam'; direction: Point; length: number; width: number }>;

export const along = (point: Point, direction: Point, length: number): Point =>
  ({ x: point.x + direction.x * length, y: point.y + direction.y * length });

export function volleyDirection(heading: number, halfAngle: number, count: number, index: number): Point {
  const angle = heading + (count === 1 ? 0 : halfAngle * (2 * index / (count - 1) - 1));
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

export function unitVector(point: Point): Point {
  const length = Math.hypot(point.x, point.y);
  if (!Number.isFinite(length) || length === 0) throw new RangeError('Invalid dungeon hit direction');
  return { x: point.x / length, y: point.y / length };
}

export function rayCircleFraction(start: Point, end: Point, center: Point, radius: number) {
  const dx = end.x - start.x, dy = end.y - start.y;
  const x = start.x - center.x, y = start.y - center.y;
  if (x * x + y * y <= radius * radius) return 0;
  const lengthSquared = dx * dx + dy * dy;
  const projection = x * dx + y * dy, cross = x * dy - y * dx;
  const determinant = lengthSquared * radius * radius - cross * cross;
  if (projection >= 0 || determinant < 0 || lengthSquared === 0) return null;
  const fraction = (-projection - Math.sqrt(determinant)) / lengthSquared;
  return fraction >= -1e-10 && fraction <= 1 + 1e-10 ? Math.max(0, Math.min(1, fraction)) : null;
}

export function clipBeamLength(origin: Point, direction: Point, length: number, zone: Zone, queries: HitQueries) {
  const wall = queries.firstWallHit(origin, along(origin, direction, length), 0, zone);
  return wall.ok ? length * (wall.hit?.fraction ?? 1) : -1;
}

export function impactContains(shape: ImpactShape, origin: Point, zone: Zone, queries: HitQueries, clippedLength?: number) {
  if (shape.kind === 'direct') {
    const ids = new Set(shape.targets);
    return (id: number, _point: Point) => ids.has(id);
  }
  if (shape.kind === 'beam') {
    const direction = unitVector(shape.direction);
    const length = clippedLength ?? clipBeamLength(origin, direction, shape.length, zone, queries);
    return (_id: number, point: Point) => {
      const dx = point.x - origin.x, dy = point.y - origin.y;
      const forward = dx * direction.x + dy * direction.y;
      const side = Math.abs(dx * direction.y - dy * direction.x);
      return forward >= -1e-10 && forward <= length + 1e-10 && side <= shape.width / 2 + 1e-10 && queries.lineOfSight(origin, point, zone);
    };
  }
  const direction = shape.kind === 'cone' ? unitVector(shape.direction) : null;
  const minDot = shape.kind === 'cone' ? Math.cos(shape.halfAngle) : 0;
  return (_id: number, point: Point) => {
    const dx = point.x - origin.x, dy = point.y - origin.y;
    const length = Math.hypot(dx, dy);
    if (direction && dx * direction.x + dy * direction.y + 1e-10 < length * minDot) return false;
    return length <= shape.radius + 1e-10 && queries.lineOfSight(origin, point, zone);
  };
}

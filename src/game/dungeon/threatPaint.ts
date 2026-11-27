import type { Point } from './geometry.js';
import { along, volleyDirection } from './hitGeometry.js';
import type { WorldQueries, Zone } from './queries.js';

export type Paint = { outline: Point[]; closed?: boolean; fill?: boolean; fillOnly?: boolean; details?: Point[][]; color: number };
export const ember = 0xffaa83;
export const gold = 0xffdb89;
export const violet = 0xd3b9ff;
export const hookColor = 0xb3d4e3;

export function clip(queries: WorldQueries, from: Point, to: Point, zone: Zone, radius = 0): Point {
  const wall = queries.firstWallHit(from, to, radius, zone);
  const fraction = wall.ok ? wall.hit?.fraction ?? 1 : 0;
  return { x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction };
}

export function sector(queries: WorldQueries, zone: Zone, origin: Point, radius: number, color: number,
  direction?: Point, halfAngle = Math.PI): Paint {
  const heading = direction ? Math.atan2(direction.y, direction.x) : 0;
  const steps = Math.ceil(halfAngle * 16);
  const outline = direction ? [origin] : [];
  for (let i = 0; i <= steps; i++) {
    const ray = volleyDirection(heading, halfAngle, steps + 1, i);
    outline.push(clip(queries, origin, along(origin, ray, radius), zone));
  }
  return { outline, closed: true, fill: true, color };
}

export function lane(queries: WorldQueries, zone: Zone, origin: Point, direction: Point, length: number, width: number): Paint {
  const normal = { x: -direction.y, y: direction.x };
  const crossbar = (at: number) => {
    const center = along(origin, direction, at);
    return [-width / 2, width / 2].map(offset => clip(queries, origin, along(center, normal, offset), zone));
  };
  const left: Point[] = [], right: Point[] = [], details: Point[][] = [];
  const steps = Math.max(1, Math.ceil(length / 8));
  for (let index = 0; index <= steps; index++) {
    const [a, b] = crossbar(length * index / steps);
    left.push(a); right.push(b);
    if (index % 4 === 2 && index < steps) details.push([a, b]);
  }
  // Sample the end edge as well, so an oblique wall can truncate part of the lane.
  const end = along(origin, direction, length);
  const endEdge = [-.25, 0, .25].map(offset => clip(queries, origin, along(end, normal, width * offset), zone));
  return { outline: [...left, ...endEdge, ...right.reverse()], details, closed: true, fill: true, color: violet };
}

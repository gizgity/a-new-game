import { CELL, EPS, cellCenter, distance, type Grid, type Point } from './geometry.js';
import { rayCircleFraction } from './hitGeometry.js';

export type GateState = 'locked' | 'open' | 'engaged' | 'cleared';
export type Zone = 'world' | 'dungeon' | 'boss';
export interface GateGeometry { gate: Point; gateEnds: readonly Point[]; boss: Point }
export interface Hit { fraction: number; point: Point; normal: Point }
export type BlockingBody = Readonly<{ id: number; point: Point; radius: number }>;
type Sweep = { ok: true; hit: Hit | null } | { ok: false; reason: 'INVALID_QUERY' };
type PathNode = { cell: number; cost: number; heuristic: number };
const finite = (p: Point) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y);
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const pathOrder = (a: PathNode, b: PathNode) => (a.cost + a.heuristic) - (b.cost + b.heuristic) ||
  a.heuristic - b.heuristic || a.cell - b.cell;

function queuePathNode(queue: PathNode[], node: PathNode) {
  let index = queue.length;
  while (index > 0) {
    const parent = (index - 1) >> 1;
    if (pathOrder(queue[parent], node) <= 0) break;
    queue[index] = queue[parent];
    index = parent;
  }
  queue[index] = node;
}

function popPathNode(queue: PathNode[]) {
  const first = queue[0], last = queue.pop()!;
  if (!queue.length) return first;
  let index = 0;
  while (index * 2 + 1 < queue.length) {
    const left = index * 2 + 1, right = left + 1;
    const child = right < queue.length && pathOrder(queue[right], queue[left]) < 0 ? right : left;
    if (pathOrder(queue[child], last) >= 0) break;
    queue[index] = queue[child];
    index = child;
  }
  queue[index] = last;
  return first;
}

function firstMovementHit(from: Point, to: Point, radius: number, wall: Hit | null, bodies: readonly BlockingBody[]) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const fractionTie = 1e-10;
  let contact = wall, bodyId: number | null = null;
  for (const body of bodies) {
    const span = radius + body.radius;
    const x = from.x - body.point.x, y = from.y - body.point.y;
    // After a dash or a moving body produces overlap, allow movement that increases the separation.
    if (x * x + y * y <= span * span && x * dx + y * dy >= 0) continue;
    const fraction = rayCircleFraction(from, to, body.point, span);
    if (fraction === null) continue;
    if (contact && fraction >= contact.fraction - fractionTie &&
        (bodyId === null || fraction > contact.fraction + fractionTie || body.id >= bodyId)) continue;
    const point = { x: from.x + dx * fraction, y: from.y + dy * fraction };
    const nx = point.x - body.point.x, ny = point.y - body.point.y;
    const length = Math.hypot(nx, ny);
    if (length <= EPS) continue;
    contact = { fraction, point, normal: { x: nx / length, y: ny / length } };
    bodyId = body.id;
  }
  return contact;
}

// A disc swept against a rectangle meets a face or one of four rounded corners.
function rectHit(a: Point, b: Point, r: number, l: number, t: number, right: number, bottom: number): Hit | null {
  const dx = b.x - a.x, dy = b.y - a.y;
  const ax = a.x - clamp(a.x, l, right), ay = a.y - clamp(a.y, t, bottom);
  const initial = Math.hypot(ax, ay);
  if (initial <= r) {
    const length = Math.hypot(dx, dy);
    const normal = initial ? { x: ax / initial, y: ay / initial } : length ? { x: -dx / length, y: -dy / length } : { x: 0, y: 0 };
    return { fraction: 0, point: a, normal };
  }
  let first: Hit | null = null;
  function contact(fraction: number, nx: number, ny: number) {
    if (fraction < 0 || fraction > 1 || (first && fraction >= first.fraction)) return;
    first = { fraction, normal: { x: nx, y: ny }, point: { x: a.x + dx * fraction, y: a.y + dy * fraction } };
  }
  if (dx) {
    const nx = dx > 0 ? -1 : 1, f = ((dx > 0 ? l : right) + nx * r - a.x) / dx, y = a.y + dy * f;
    if (y >= t && y <= bottom) contact(f, nx, 0);
  }
  if (dy) {
    const ny = dy > 0 ? -1 : 1, f = ((dy > 0 ? t : bottom) + ny * r - a.y) / dy, x = a.x + dx * f;
    if (x >= l && x <= right) contact(f, 0, ny);
  }
  const speedSq = dx * dx + dy * dy;
  if (speedSq && r > 0) for (const x of [l, right]) for (const y of [t, bottom]) {
    const px = a.x - x, py = a.y - y, dot = px * dx + py * dy;
    // Cross-product form avoids subtracting nearly equal squared distances.
    const cross = px * dy - py * dx, discriminant = r * r * speedSq - cross * cross;
    if (discriminant < 0 || dot >= 0) continue;
    const f = (-dot - Math.sqrt(discriminant)) / speedSq;
    const cx = a.x + f * dx, cy = a.y + f * dy;
    if ((x === l ? cx <= l : cx >= right) && (y === t ? cy <= t : cy >= bottom))
      contact(f, (cx - x) / r, (cy - y) / r);
  }
  return first;
}

export class WorldQueries {
  private state: GateState = 'locked';
  private version = 0;
  private readonly clearCells = new Map<string, boolean>();
  private readonly clearEdges = new Map<string, Map<number, boolean>>();
  constructor(readonly grid: Grid, readonly door: GateGeometry) { }
  get maskVersion() { return this.version; }
  setGate(state: GateState) {
    if (this.state === state) return;
    this.state = state;
    this.version++;
    this.clearCells.clear();
    this.clearEdges.clear();
  }
  private allowed(p: Point, zone: Zone): boolean {
    if (zone === 'world') return true;
    const { gate, boss } = this.door;
    const inside = (p.x - gate.x) * (boss.x - gate.x) + (p.y - gate.y) * (boss.y - gate.y) > 0;
    // Optional routes never extend past the gate plane (G2 §3.2).
    return zone === 'boss' ? inside : !inside;
  }

  sweepDisc(a: Point, b: Point, radius: number, zone: Zone): Sweep {
    if (!finite(a) || !finite(b) || !Number.isFinite(radius) || radius < 0 || !['boss', 'dungeon', 'world'].includes(zone))
      return { ok: false, reason: 'INVALID_QUERY' };
    const g = this.grid, r = radius + EPS;
    if (!this.allowed(a, zone) || a.x < 0 || a.y < 0 || a.x >= g.width * CELL || a.y >= g.height * CELL)
      return { ok: true, hit: { fraction: 0, point: a, normal: { x: 0, y: 0 } } };
    const x0 = clamp(Math.floor((Math.min(a.x, b.x) - r) / CELL), -1, g.width);
    const x1 = clamp(Math.floor((Math.max(a.x, b.x) + r) / CELL), -1, g.width);
    const y0 = clamp(Math.floor((Math.min(a.y, b.y) - r) / CELL), -1, g.height);
    const y1 = clamp(Math.floor((Math.max(a.y, b.y) + r) / CELL), -1, g.height);
    let hit: Hit | null = null;
    if (this.state !== 'open' || zone !== 'world') {
      const [p, q] = this.door.gateEnds;
      hit = rectHit(a, b, r, Math.min(p.x, q.x), Math.min(p.y, q.y), Math.max(p.x, q.x), Math.max(p.y, q.y));
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (g.rows[y]?.[x] === '1') continue;
      const candidate = rectHit(a, b, r, x * CELL, y * CELL, (x + 1) * CELL, (y + 1) * CELL);
      if (candidate && (!hit || candidate.fraction < hit.fraction)) hit = candidate;
      if (hit?.fraction === 0) return { ok: true, hit };
    }
    return { ok: true, hit };
  }
  canOccupy(p: Point, r: number, zone: Zone): boolean {
    const result = this.sweepDisc(p, p, r, zone);
    return result.ok && !result.hit;
  }
  lineOfSight(a: Point, b: Point, zone: Zone): boolean {
    const result = this.sweepDisc(a, b, 0, zone);
    return result.ok && !result.hit;
  }
  firstWallHit(a: Point, b: Point, r: number, zone: Zone) { return this.sweepDisc(a, b, r, zone); }
  move(a: Point, delta: Point, r: number, zone: Zone, bodies?: readonly BlockingBody[]): Point {
    if (!finite(delta) || !this.canOccupy(a, r, zone)) return a;
    let p = a, dx = delta.x, dy = delta.y;
    for (let i = 0; i < 3 && Math.hypot(dx, dy) > EPS; i++) {
      const end = { x: p.x + dx, y: p.y + dy }, sweep = this.sweepDisc(p, end, r, zone);
      if (!sweep.ok) return p;
      const contact = bodies?.length ? firstMovementHit(p, end, r, sweep.hit, bodies) : sweep.hit;
      if (!contact) return end;
      const { fraction, normal } = contact;
      const before = Math.max(0, fraction - EPS / Math.hypot(dx, dy));
      p = { x: p.x + dx * before, y: p.y + dy * before };
      const inward = Math.min(0, dx * normal.x + dy * normal.y);
      dx = (dx - inward * normal.x) * (1 - fraction); dy = (dy - inward * normal.y) * (1 - fraction);
    }
    return p;
  }

  private attach(p: Point, r: number, zone: Zone) {
    const x = Math.floor(p.x / CELL), y = Math.floor(p.y / CELL), choices: number[] = [];
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++)
      if (this.grid.rows[j]?.[i] === '1') choices.push(j * this.grid.width + i);
    choices.sort((a, b) => distance(p, cellCenter(this.grid, a)) - distance(p, cellCenter(this.grid, b)) || a - b);
    return choices.find(i => {
      const res = this.sweepDisc(p, cellCenter(this.grid, i), r, zone);
      return res.ok && !res.hit;
    }) ?? -1;
  }

  path(a: Point, b: Point, r: number, zone: Zone): { ok: true; points: Point[]; length: number } | { ok: false; reason: 'NO_PATH' | 'INVALID_QUERY' } {
    const valid = this.sweepDisc(a, a, r, zone);
    if (!valid.ok || !finite(b)) return { ok: false, reason: 'INVALID_QUERY' };
    if (valid.hit || !this.canOccupy(b, r, zone)) return { ok: false, reason: 'NO_PATH' };
    const start = this.attach(a, r, zone), goal = this.attach(b, r, zone);
    if (start < 0 || goal < 0) return { ok: false, reason: 'NO_PATH' };
    const width = this.grid.width;
    const h = (i: number) => Math.abs(i % width - goal % width) + Math.abs(Math.floor(i / width) - Math.floor(goal / width));
    const costs = new Map([[start, 0]]), previous = new Map<number, number>();
    const open = [{ cell: start, cost: 0, heuristic: h(start) }];
    const profile = zone + '/' + r;
    let edges = this.clearEdges.get(profile);
    if (!edges) {
      edges = new Map();
      this.clearEdges.set(profile, edges);
    }
    while (open.length) {
      const { cell: current, cost: reachedAt } = popPathNode(open);
      // A better route can enqueue a cell again. Ignore the superseded entry.
      if (costs.get(current) !== reachedAt) continue;
      if (current === goal) {
        const reverse = [b, cellCenter(this.grid, goal)];
        let i = current;
        while (i !== start) { i = previous.get(i)!; reverse.push(cellCenter(this.grid, i)); }
        reverse.push(a); reverse.reverse();
        const points = [a];
        for (let i = 1; i < reverse.length;) {
          let j = i;
          while (j + 1 < reverse.length) {
            const res = this.sweepDisc(points.at(-1)!, reverse[j + 1], r, zone);
            if (!res.ok || res.hit) break;
            j++;
          }
          if (distance(points.at(-1)!, reverse[j]) > 0) points.push(reverse[j]);
          i = j + 1;
        }
        return { ok: true, points, length: points.slice(1).reduce((len, p, i) => len + distance(p, points[i]), 0) };
      }
      for (const [direction, i] of [current - 1, current + 1, current - width, current + width].entries()) {
        if (i < 0 || i >= width * this.grid.height || Math.abs(current % width - i % width) > 1) continue;
        const cost = reachedAt + 1;
        if (cost >= (costs.get(i) ?? Infinity)) continue;
        const edgeId = current * 4 + direction;
        let passable = edges.get(edgeId);
        if (passable === undefined) {
          const p = cellCenter(this.grid, i), key = profile + '/' + i;
          if (!this.clearCells.has(key)) this.clearCells.set(key, this.canOccupy(p, r, zone));
          const edge = this.clearCells.get(key) ? this.sweepDisc(cellCenter(this.grid, current), p, r, zone) : null;
          passable = !!edge?.ok && edge.hit === null;
          edges.set(edgeId, passable);
        }
        if (!passable) continue;
        costs.set(i, cost); previous.set(i, current);
        queuePathNode(open, { cell: i, cost, heuristic: h(i) });
      }
    }
    return { ok: false, reason: 'NO_PATH' };
  }
}

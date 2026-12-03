import { CELL, EPS, cellCenter, clamp, distance, type Grid, type Point } from './geometry.js';
import { rayCircleFraction } from './hitGeometry.js';

export type GateState = 'locked' | 'open' | 'engaged' | 'cleared';
export type Zone = 'world' | 'dungeon' | 'boss';
export interface GateGeometry { gate: Point; gateEnds: readonly Point[]; boss: Point }
export interface Hit { fraction: number; point: Point; normal: Point }
export type BlockingBody = Readonly<{ id: number; point: Point; radius: number }>;
type Sweep = { ok: true; hit: Hit | null } | { ok: false; reason: 'INVALID_QUERY' };
const finite = (p: Point) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y);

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

// Fast zero-allocation boolean intersection test (mathematically identical to rectHit(...) !== null).
function rectHits(ax0: number, ay0: number, dx: number, dy: number, r: number, l: number, t: number, right: number, bottom: number): boolean {
  const cx0 = ax0 < l ? l : ax0 > right ? right : ax0;
  const cy0 = ay0 < t ? t : ay0 > bottom ? bottom : ay0;
  const ox = ax0 - cx0, oy = ay0 - cy0;
  if (ox * ox + oy * oy <= r * r) return true;
  if (dx === 0 && dy === 0) return false;

  if (dx !== 0) {
    const nx = dx > 0 ? -1 : 1;
    const f = ((dx > 0 ? l : right) + nx * r - ax0) / dx;
    if (f >= 0 && f <= 1) {
      const y = ay0 + dy * f;
      if (y >= t && y <= bottom) return true;
    }
  }
  if (dy !== 0) {
    const ny = dy > 0 ? -1 : 1;
    const f = ((dy > 0 ? t : bottom) + ny * r - ay0) / dy;
    if (f >= 0 && f <= 1) {
      const x = ax0 + dx * f;
      if (x >= l && x <= right) return true;
    }
  }
  if (r > 0) {
    const speedSq = dx * dx + dy * dy;
    if (speedSq > 0) {
      const rSqSpeedSq = r * r * speedSq;
      for (let i = 0; i < 4; i++) {
        const x = i < 2 ? l : right, y = i & 1 ? bottom : t;
        const px = ax0 - x, py = ay0 - y, dot = px * dx + py * dy;
        if (dot >= 0) continue;
        const cross = px * dy - py * dx;
        const discriminant = rSqSpeedSq - cross * cross;
        if (discriminant < 0) continue;
        const f = (-dot - Math.sqrt(discriminant)) / speedSq;
        if (f < 0 || f > 1) continue;
        const cx = ax0 + f * dx, cy = ay0 + f * dy;
        if ((x === l ? cx <= l : cx >= right) && (y === t ? cy <= t : cy >= bottom)) return true;
      }
    }
  }
  return false;
}

// A disc swept against a rectangle meets a face or one of four rounded corners.
function rectHit(a: Point, b: Point, r: number, l: number, t: number, right: number, bottom: number): Hit | null {
  const dx = b.x - a.x, dy = b.y - a.y;
  const ax = a.x - clamp(a.x, l, right), ay = a.y - clamp(a.y, t, bottom);
  const initialSq = ax * ax + ay * ay;
  if (initialSq <= r * r) {
    const initial = Math.sqrt(initialSq);
    const length = Math.hypot(dx, dy);
    const normal = initial ? { x: ax / initial, y: ay / initial } : length ? { x: -dx / length, y: -dy / length } : { x: 0, y: 0 };
    return { fraction: 0, point: a, normal };
  }
  if (dx === 0 && dy === 0) return null;

  let bestF = 2;
  let bestNx = 0;
  let bestNy = 0;

  if (dx) {
    const nx = dx > 0 ? -1 : 1;
    const f = ((dx > 0 ? l : right) + nx * r - a.x) / dx;
    if (f >= 0 && f <= 1 && f < bestF) {
      const y = a.y + dy * f;
      if (y >= t && y <= bottom) {
        bestF = f;
        bestNx = nx;
        bestNy = 0;
      }
    }
  }
  if (dy) {
    const ny = dy > 0 ? -1 : 1;
    const f = ((dy > 0 ? t : bottom) + ny * r - a.y) / dy;
    if (f >= 0 && f <= 1 && f < bestF) {
      const x = a.x + dx * f;
      if (x >= l && x <= right) {
        bestF = f;
        bestNx = 0;
        bestNy = ny;
      }
    }
  }
  const speedSq = dx * dx + dy * dy;
  if (speedSq && r > 0) {
    const rSqSpeedSq = r * r * speedSq;
    for (let i = 0; i < 4; i++) {
      const x = i < 2 ? l : right, y = i & 1 ? bottom : t;
      const px = a.x - x, py = a.y - y, dot = px * dx + py * dy;
      if (dot >= 0) continue;
      // Cross-product form avoids subtracting nearly equal squared distances.
      const cross = px * dy - py * dx;
      const discriminant = rSqSpeedSq - cross * cross;
      if (discriminant < 0) continue;
      const f = (-dot - Math.sqrt(discriminant)) / speedSq;
      if (f < 0 || f > 1 || f >= bestF) continue;
      const cx = a.x + f * dx, cy = a.y + f * dy;
      if ((x === l ? cx <= l : cx >= right) && (y === t ? cy <= t : cy >= bottom)) {
        bestF = f;
        bestNx = (cx - x) / r;
        bestNy = (cy - y) / r;
      }
    }
  }
  if (bestF > 1) return null;
  return {
    fraction: bestF,
    normal: { x: bestNx, y: bestNy },
    point: { x: a.x + dx * bestF, y: a.y + dy * bestF },
  };
}

interface GoalField {
  readonly goal: number;
  readonly dist: Int32Array;
  readonly next: Int32Array;
  readonly queue: Int32Array;
  qHead: number;
  qTail: number;
  done: boolean;
}

interface ProfileCache {
  readonly cells: Uint8Array;
  readonly edges: Uint8Array;
  readonly goalFields: Map<number, GoalField>;
}

const MAX_GOAL_FIELDS = 12;

export class WorldQueries {
  private state: GateState = 'locked';
  private version = 0;
  private readonly openGrid: Uint8Array;
  private readonly cellCount: number;
  private readonly profileCaches = new Map<string, ProfileCache>();

  constructor(readonly grid: Grid, readonly door: GateGeometry) {
    const count = grid.width * grid.height;
    this.cellCount = count;
    this.openGrid = new Uint8Array(count);
    for (let y = 0; y < grid.height; y++) {
      const row = grid.rows[y] ?? '';
      const rowOff = y * grid.width;
      for (let x = 0; x < grid.width; x++) {
        this.openGrid[rowOff + x] = row[x] === '1' ? 1 : 0;
      }
    }
  }

  get maskVersion() { return this.version; }
  setGate(state: GateState) {
    if (this.state === state) return;
    this.state = state;
    this.version++;
    this.profileCaches.clear();
  }

  /** Marks deterministic blocking environment prop cells as solid obstacles in the live query grid. */
  setObstacleCells(cells: readonly { readonly gx: number; readonly gy: number }[]): void {
    let changed = false;
    const w = this.grid.width;
    const h = this.grid.height;
    for (let i = 0; i < cells.length; i++) {
      const { gx, gy } = cells[i];
      if (gx < 0 || gy < 0 || gx >= w || gy >= h) continue;
      const idx = gy * w + gx;
      if (this.openGrid[idx] !== 0) {
        this.openGrid[idx] = 0;
        changed = true;
      }
    }
    if (changed) {
      this.version++;
      this.profileCaches.clear();
    }
  }

  private getProfileCache(profile: string): ProfileCache {
    let cache = this.profileCaches.get(profile);
    if (!cache) {
      cache = {
        cells: new Uint8Array(this.cellCount),
        edges: new Uint8Array(this.cellCount * 4),
        goalFields: new Map(),
      };
      this.profileCaches.set(profile, cache);
    }
    return cache;
  }

  private getGoalField(cache: ProfileCache, goal: number): GoalField {
    let field = cache.goalFields.get(goal);
    if (field) {
      cache.goalFields.delete(goal);
      cache.goalFields.set(goal, field);
      return field;
    }
    if (cache.goalFields.size >= MAX_GOAL_FIELDS) {
      const oldestKey = cache.goalFields.keys().next().value;
      if (oldestKey !== undefined) {
        const reused = cache.goalFields.get(oldestKey)!;
        cache.goalFields.delete(oldestKey);
        reused.dist.fill(-1);
        const nextField: GoalField = {
          goal,
          dist: reused.dist,
          next: reused.next,
          queue: reused.queue,
          qHead: 0,
          qTail: 1,
          done: false,
        };
        nextField.dist[goal] = 0;
        nextField.next[goal] = goal;
        nextField.queue[0] = goal;
        cache.goalFields.set(goal, nextField);
        return nextField;
      }
    }
    const dist = new Int32Array(this.cellCount);
    dist.fill(-1);
    const next = new Int32Array(this.cellCount);
    const queue = new Int32Array(this.cellCount);
    dist[goal] = 0;
    next[goal] = goal;
    queue[0] = goal;
    field = { goal, dist, next, queue, qHead: 0, qTail: 1, done: false };
    cache.goalFields.set(goal, field);
    return field;
  }

  private allowed(p: Point, zone: Zone): boolean {
    if (zone === 'world') return true;
    const { gate, boss } = this.door;
    const inside = (p.x - gate.x) * (boss.x - gate.x) + (p.y - gate.y) * (boss.y - gate.y) > 0;
    // Optional routes never extend past the gate plane (G2 §3.2).
    return zone === 'boss' ? inside : !inside;
  }

  /** Fast early-exit boolean check (true if disc sweep from a->b hits any wall/gate or is invalid). */
  private isBlocked(a: Point, b: Point, radius: number, zone: Zone): boolean {
    if (!finite(a) || !finite(b) || !Number.isFinite(radius) || radius < 0 || (zone !== 'boss' && zone !== 'dungeon' && zone !== 'world')) {
      return true;
    }
    const g = this.grid, r = radius + EPS;
    const w = g.width, h = g.height;
    if (!this.allowed(a, zone) || a.x < 0 || a.y < 0 || a.x >= w * CELL || a.y >= h * CELL) {
      return true;
    }
    const ax = a.x, ay = a.y;
    const dx = b.x - ax, dy = b.y - ay;
    if (this.state !== 'open' || zone !== 'world') {
      const [p, q] = this.door.gateEnds;
      if (rectHits(ax, ay, dx, dy, r, Math.min(p.x, q.x), Math.min(p.y, q.y), Math.max(p.x, q.x), Math.max(p.y, q.y))) {
        return true;
      }
    }
    const x0 = clamp(Math.floor((Math.min(ax, b.x) - r) / CELL), -1, w);
    const x1 = clamp(Math.floor((Math.max(ax, b.x) + r) / CELL), -1, w);
    const y0 = clamp(Math.floor((Math.min(ay, b.y) - r) / CELL), -1, h);
    const y1 = clamp(Math.floor((Math.max(ay, b.y) + r) / CELL), -1, h);
    const useRowClamp = dy !== 0 && (x1 - x0) > 2;
    const invDy = useRowClamp ? 1 / dy : 0;

    for (let y = y0; y <= y1; y++) {
      const inY = y >= 0 && y < h;
      const rowOff = y * w;
      let rx0 = x0;
      let rx1 = x1;
      if (useRowClamp) {
        const tA = (y * CELL - r - ay) * invDy;
        const tB = ((y + 1) * CELL + r - ay) * invDy;
        const tMin = clamp(tA < tB ? tA : tB, 0, 1);
        const tMax = clamp(tA < tB ? tB : tA, 0, 1);
        const xa = ax + dx * tMin;
        const xb = ax + dx * tMax;
        const lo = xa < xb ? xa : xb;
        const hi = xa < xb ? xb : xa;
        const c0 = Math.floor((lo - r) / CELL);
        const c1 = Math.floor((hi + r) / CELL);
        if (c0 > rx0) rx0 = c0;
        if (c1 < rx1) rx1 = c1;
      }
      for (let x = rx0; x <= rx1; x++) {
        if (inY && x >= 0 && x < w && this.openGrid[rowOff + x] === 1) continue;
        if (rectHits(ax, ay, dx, dy, r, x * CELL, y * CELL, (x + 1) * CELL, (y + 1) * CELL)) {
          return true;
        }
      }
    }
    return false;
  }

  sweepDisc(a: Point, b: Point, radius: number, zone: Zone): Sweep {
    if (!finite(a) || !finite(b) || !Number.isFinite(radius) || radius < 0 || (zone !== 'boss' && zone !== 'dungeon' && zone !== 'world'))
      return { ok: false, reason: 'INVALID_QUERY' };
    const g = this.grid, r = radius + EPS;
    const w = g.width, h = g.height;
    if (!this.allowed(a, zone) || a.x < 0 || a.y < 0 || a.x >= w * CELL || a.y >= h * CELL)
      return { ok: true, hit: { fraction: 0, point: a, normal: { x: 0, y: 0 } } };
    const x0 = clamp(Math.floor((Math.min(a.x, b.x) - r) / CELL), -1, w);
    const x1 = clamp(Math.floor((Math.max(a.x, b.x) + r) / CELL), -1, w);
    const y0 = clamp(Math.floor((Math.min(a.y, b.y) - r) / CELL), -1, h);
    const y1 = clamp(Math.floor((Math.max(a.y, b.y) + r) / CELL), -1, h);
    let hit: Hit | null = null;
    if (this.state !== 'open' || zone !== 'world') {
      const [p, q] = this.door.gateEnds;
      hit = rectHit(a, b, r, Math.min(p.x, q.x), Math.min(p.y, q.y), Math.max(p.x, q.x), Math.max(p.y, q.y));
    }

    const dx = b.x - a.x, dy = b.y - a.y;
    const useRowClamp = dy !== 0 && (x1 - x0) > 2;
    const invDy = useRowClamp ? 1 / dy : 0;

    for (let y = y0; y <= y1; y++) {
      const inY = y >= 0 && y < h;
      const rowOff = y * w;
      let rx0 = x0;
      let rx1 = x1;
      if (useRowClamp) {
        const tA = (y * CELL - r - a.y) * invDy;
        const tB = ((y + 1) * CELL + r - a.y) * invDy;
        const tMin = clamp(tA < tB ? tA : tB, 0, 1);
        const tMax = clamp(tA < tB ? tB : tA, 0, 1);
        const xa = a.x + dx * tMin;
        const xb = a.x + dx * tMax;
        const lo = xa < xb ? xa : xb;
        const hi = xa < xb ? xb : xa;
        const c0 = Math.floor((lo - r) / CELL);
        const c1 = Math.floor((hi + r) / CELL);
        if (c0 > rx0) rx0 = c0;
        if (c1 < rx1) rx1 = c1;
      }
      for (let x = rx0; x <= rx1; x++) {
        if (inY && x >= 0 && x < w && this.openGrid[rowOff + x] === 1) continue;
        const candidate = rectHit(a, b, r, x * CELL, y * CELL, (x + 1) * CELL, (y + 1) * CELL);
        if (candidate && (!hit || candidate.fraction < hit.fraction)) hit = candidate;
        if (hit?.fraction === 0) return { ok: true, hit };
      }
    }
    return { ok: true, hit };
  }

  canOccupy(p: Point, r: number, zone: Zone): boolean {
    return !this.isBlocked(p, p, r, zone);
  }
  lineOfSight(a: Point, b: Point, zone: Zone): boolean {
    return !this.isBlocked(a, b, 0, zone);
  }
  isClearSweep(a: Point, b: Point, r: number, zone: Zone): boolean {
    return !this.isBlocked(a, b, r, zone);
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
    const w = this.grid.width, h = this.grid.height;
    for (let j = y - 1; j <= y + 1; j++) {
      if (j < 0 || j >= h) continue;
      const rowOff = j * w;
      for (let i = x - 1; i <= x + 1; i++) {
        if (i >= 0 && i < w && this.openGrid[rowOff + i] === 1) choices.push(rowOff + i);
      }
    }
    choices.sort((a, b) => distance(p, cellCenter(this.grid, a)) - distance(p, cellCenter(this.grid, b)) || a - b);
    return choices.find(i => !this.isBlocked(p, cellCenter(this.grid, i), r, zone)) ?? -1;
  }

  path(a: Point, b: Point, r: number, zone: Zone): { ok: true; points: Point[]; length: number } | { ok: false; reason: 'NO_PATH' | 'INVALID_QUERY' } {
    if (!finite(a) || !finite(b) || !Number.isFinite(r) || r < 0 || (zone !== 'boss' && zone !== 'dungeon' && zone !== 'world')) {
      return { ok: false, reason: 'INVALID_QUERY' };
    }
    if (this.isBlocked(a, a, r, zone) || this.isBlocked(b, b, r, zone)) return { ok: false, reason: 'NO_PATH' };
    const start = this.attach(a, r, zone), goal = this.attach(b, r, zone);
    if (start < 0 || goal < 0) return { ok: false, reason: 'NO_PATH' };

    const width = this.grid.width;
    const totalCells = this.cellCount;
    const cache = this.getProfileCache(zone + '/' + r);
    const field = this.getGoalField(cache, goal);
    const clearCells = cache.cells;
    const clearEdges = cache.edges;

    if (field.dist[start] < 0 && !field.done) {
      const dist = field.dist;
      const next = field.next;
      const queue = field.queue;
      while (field.qHead < field.qTail) {
        const current = queue[field.qHead++];
        const curX = current % width;
        const nextDist = dist[current] + 1;

        for (let direction = 0; direction < 4; direction++) {
          let neighbor: number;
          let revDir: number;
          if (direction === 0) {
            if (curX === 0) continue;
            neighbor = current - 1;
            revDir = 1;
          } else if (direction === 1) {
            if (curX + 1 >= width) continue;
            neighbor = current + 1;
            revDir = 0;
          } else if (direction === 2) {
            neighbor = current - width;
            if (neighbor < 0) continue;
            revDir = 3;
          } else {
            neighbor = current + width;
            if (neighbor >= totalCells) continue;
            revDir = 2;
          }

          if (dist[neighbor] >= 0) continue;

          const edgeId = (neighbor << 2) | revDir;
          let edgeState = clearEdges[edgeId];
          if (edgeState === 0) {
            let cellState = clearCells[neighbor];
            if (cellState === 0) {
              cellState = !this.isBlocked(cellCenter(this.grid, neighbor), cellCenter(this.grid, neighbor), r, zone) ? 2 : 1;
              clearCells[neighbor] = cellState;
            }
            if (cellState === 2) {
              edgeState = !this.isBlocked(cellCenter(this.grid, neighbor), cellCenter(this.grid, current), r, zone) ? 2 : 1;
            } else {
              edgeState = 1;
            }
            clearEdges[edgeId] = edgeState;
          }
          if (edgeState !== 2) continue;

          dist[neighbor] = nextDist;
          next[neighbor] = current;
          queue[field.qTail++] = neighbor;
        }
        if (dist[start] >= 0) break;
      }
      if (field.qHead >= field.qTail) field.done = true;
    }

    if (field.dist[start] < 0) {
      return { ok: false, reason: 'NO_PATH' };
    }

    const steps = field.dist[start] + 1;
    const reverse: Point[] = new Array(steps + 2);
    reverse[0] = a;
    let cur = start;
    for (let k = 0; k < steps; k++) {
      reverse[k + 1] = cellCenter(this.grid, cur);
      cur = field.next[cur];
    }
    reverse[steps + 1] = b;

    const points = [a];
    for (let idx = 1; idx < reverse.length;) {
      let j = idx;
      const fromPt = points[points.length - 1];
      while (j + 1 < reverse.length && !this.isBlocked(fromPt, reverse[j + 1], r, zone)) {
        j++;
      }
      if (distance(fromPt, reverse[j]) > 0) points.push(reverse[j]);
      idx = j + 1;
    }
    let length = 0;
    for (let k = 1; k < points.length; k++) length += distance(points[k], points[k - 1]);
    return { ok: true, points, length };
  }
}

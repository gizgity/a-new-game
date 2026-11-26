import { WorldRandom, streamSeed } from './random.js';

export const CELL = 16;
export const D = 32;
export const EPS = 0.01;
export interface Point { readonly x: number; readonly y: number }
export interface Region extends Point { id: string; kind: 'main' | 'optional' }
export interface Edge { from: string; to: string }
export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export function transform(p: Point, w: number, h: number, t: number): Point {
  const { x, y } = p;
  const rotated = [{ x, y }, { x: h - y, y: x }, { x: w - x, y: h - y }, { x: y, y: w - x }][t % 4];
  return t < 4 ? rotated : { x: (t % 2 ? h : w) - rotated.x, y: rotated.y };
}

export function makeLayout(seed: number, mainCount: number) {
  const rng = new WorldRandom(streamSeed(seed, 'layout'));
  const k = Math.ceil(mainCount / 6);
  const profile = rng.integer(0, 2), bump = rng.integer(1, k - 2), attach = rng.integer(1, k - 3);
  const loop = rng.integer(0, 1) === 1, variant = rng.integer(1, 3), t = rng.integer(0, 7);
  const regions: Region[] = Array.from({ length: k }, (_, i) => ({
    id: 'M' + String(i + 1).padStart(2, '0'), kind: 'main', x: (20 + 20 * i) * D,
    y: (20 + (i === bump ? [0, 4, -4][profile] : 0)) * D,
  }));
  const last = regions[k - 1];
  const edges: Edge[] = regions.slice(1).map((r, i) => ({ from: regions[i].id, to: r.id }));
  for (let i = 0; i < 2; i++) {
    const r = regions[attach + i];
    regions.push({ id: 'O0' + (i + 1), kind: 'optional', x: r.x, y: r.y + 20 * D });
  }
  edges.push({ from: regions[attach].id, to: 'O01' }, { from: 'O01', to: 'O02' });
  if (loop) edges.push({ from: 'O02', to: regions[attach + 1].id });
  const w = last.x + 39 * D, h = 64 * D;
  const project = (x: number, y: number) => transform({ x, y }, w, h, t);
  const gateX = last.x + 13 * D;
  const worldRegions = regions.map(r => ({ ...r, ...project(r.x, r.y) }));
  const entry = project(4 * D, 20 * D), gate = project(gateX, 20 * D);
  const mainRoute = [entry, ...worldRegions.slice(0, k).map(({ x, y }) => ({ x, y })), gate];
  const forward = project(5 * D, 20 * D);
  return {
    regions: worldRegions, edges, mainRoute, entry, entryHeading: { x: (forward.x - entry.x) / D, y: (forward.y - entry.y) / D },
    gate, gateEnds: [project(gateX, 17 * D), project(gateX, 23 * D)], approach: project(gateX - D / 2, 20 * D),
    bossEntry: project(gateX + D, 20 * D), boss: project(last.x + 24 * D, 20 * D),
    width: t % 2 ? h : w, height: t % 2 ? w : h, canonicalWidth: w, canonicalHeight: h, canonicalRegions: regions,
    routeD: mainRoute.slice(1).reduce((len, p, i) => len + distance(p, mainRoute[i]) / D, 0),
    profile, bump, attach, mode: loop ? 'loop' : 'branch-chain', variant, transform: t
  };
}
export type Layout = ReturnType<typeof makeLayout>;

export interface Grid { width: number; height: number; rows: readonly string[] }

interface BoundaryRun { x: number; y: number; length: number; side: 'N' | 'S' | 'E' | 'W' }

// Contiguous exposed edges in world pixels. Art consumes these runs without tracing alpha.
export function boundaryRuns(grid: Grid): BoundaryRun[] {
  const runs: BoundaryRun[] = [];
  for (const side of ['N', 'S', 'E', 'W'] as const) {
    const horizontal = side === 'N' || side === 'S';
    const lines = horizontal ? grid.height : grid.width, cells = horizontal ? grid.width : grid.height;
    const dx = Number(side === 'E') - Number(side === 'W'), dy = Number(side === 'S') - Number(side === 'N');
    for (let line = 0; line < lines; line++) {
      let start = -1;
      for (let i = 0; i <= cells; i++) {
        const x = horizontal ? i : line, y = horizontal ? line : i;
        const exposed = i < cells && grid.rows[y]?.[x] === '1' && grid.rows[y + dy]?.[x + dx] !== '1';
        if (exposed && start < 0) start = i;
        if (!exposed && start >= 0) {
          runs.push({
            side, x: ((horizontal ? start : line) + Number(side === 'E')) * CELL,
            y: ((horizontal ? line : start) + Number(side === 'S')) * CELL, length: (i - start) * CELL
          });
          start = -1;
        }
      }
    }
  }
  return runs;
}

// Each cell needs four corners in one convex primitive. OR the accepted cells only.
export function rasterize(layout: Layout) {
  const width = layout.width / CELL, height = layout.height / CELL;
  const mask = new Uint8Array(width * height);
  const zones = new Uint8Array(mask.length);
  let zone = 1; // 1 optional, 2 main, 3 entry, 4 Boss. Shared junctions belong to main.
  function paint(x0: number, y0: number, x1: number, y1: number, inside: (x: number, y: number) => boolean) {
    for (let y = Math.max(0, Math.floor(y0 / CELL)); y < Math.min(height, Math.ceil(y1 / CELL)); y++) {
      for (let x = Math.max(0, Math.floor(x0 / CELL)); x < Math.min(width, Math.ceil(x1 / CELL)); x++) {
        const l = x * CELL, top = y * CELL;
        if (inside(l, top) && inside(l + CELL, top) && inside(l, top + CELL) && inside(l + CELL, top + CELL)) {
          const index = y * width + x;
          mask[index] = 1;
          zones[index] = Math.max(zones[index], zone);
        }
      }
    }
  }
  function disc(p: Point, r: number) {
    paint(p.x - r, p.y - r, p.x + r, p.y + r, (x, y) => (x - p.x) ** 2 + (y - p.y) ** 2 <= r * r);
  }
  function corridor(a: Point, b: Point) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), r = 3 * D;
    paint(Math.min(a.x, b.x) - r, Math.min(a.y, b.y) - r, Math.max(a.x, b.x) + r, Math.max(a.y, b.y) + r, (x, y) => {
      const along = (x - a.x) * dx + (y - a.y) * dy;
      return along >= 0 && along <= dx * dx + dy * dy && Math.abs((x - a.x) * dy - (y - a.y) * dx) <= r * len;
    });
  }
  const byId = new Map(layout.regions.map(r => [r.id, r]));
  for (const r of layout.regions) {
    zone = r.kind === 'main' ? 2 : 1;
    disc(r, 9 * D);
  }
  for (const e of layout.edges) {
    const from = byId.get(e.from)!, to = byId.get(e.to)!;
    zone = from.kind === 'main' && to.kind === 'main' ? 2 : 1;
    corridor(from, to);
  }
  zone = 2;
  corridor(layout.entry, layout.regions[0]);
  corridor(layout.mainRoute.at(-2)!, layout.boss);
  zone = 3;
  disc(layout.entry, 3 * D);
  zone = 4;
  disc(layout.boss, 11 * D);
  const rows = Array.from({ length: height }, (_, y) => mask.subarray(y * width, (y + 1) * width).join(''));
  const zoneRows = Array.from({ length: height }, (_, y) => zones.subarray(y * width, (y + 1) * width).join(''));
  return { width, height, rows, zoneRows };
}

function pointSegmentSq(x: number, y: number, a: Point, b: Point): number {
  const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len)) : 0;
  return (x - a.x - t * dx) ** 2 + (y - a.y - t * dy) ** 2;
}

// Minimum squared distance from a closed rectangle to a segment, including crossings.
function touchesCell(a: Point, b: Point, x: number, y: number, r: number) {
  const left = x * CELL, top = y * CELL, right = left + CELL, bottom = top + CELL;
  const distSq = (p: Point) => Math.max(left - p.x, 0, p.x - right) ** 2 + Math.max(top - p.y, 0, p.y - bottom) ** 2;
  if (Math.min(distSq(a), distSq(b)) <= r * r) return true;
  if (a.x === b.x && a.y === b.y) return false;
  let enter = 0, exit = 1;
  for (const [start, end, lo, hi] of [[a.x, b.x, left, right], [a.y, b.y, top, bottom]]) {
    const delta = end - start;
    if (!delta) { if (start < lo || start > hi) { enter = 2; break; } }
    else {
      const t0 = (lo - start) / delta, t1 = (hi - start) / delta;
      enter = Math.max(enter, Math.min(t0, t1)); exit = Math.min(exit, Math.max(t0, t1));
    }
  }
  if (enter <= exit) return true;
  return Math.min(pointSegmentSq(left, top, a, b), pointSegmentSq(left, bottom, a, b),
    pointSegmentSq(right, top, a, b), pointSegmentSq(right, bottom, a, b)) <= r * r;
}

export function clearSegment(grid: Grid, a: Point, b: Point, radius: number): boolean {
  const r = radius + EPS;
  for (let y = Math.floor((Math.min(a.y, b.y) - r) / CELL); y <= Math.floor((Math.max(a.y, b.y) + r) / CELL); y++) {
    for (let x = Math.floor((Math.min(a.x, b.x) - r) / CELL); x <= Math.floor((Math.max(a.x, b.x) + r) / CELL); x++) {
      if (grid.rows[y]?.[x] !== '1' && touchesCell(a, b, x, y, r)) return false;
    }
  }
  return true;
}

export const cellCenter = (grid: Grid, i: number): Point =>
  ({ x: (i % grid.width + 0.5) * CELL, y: (Math.floor(i / grid.width) + 0.5) * CELL });

export function attachment(grid: Grid, p: Point, r: number): number {
  const cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL);
  const candidates: number[] = [];
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++)
    if (grid.rows[y]?.[x] === '1') candidates.push(y * grid.width + x);
  candidates.sort((a, b) => distance(p, cellCenter(grid, a)) - distance(p, cellCenter(grid, b)) || a - b);
  return candidates.find(i => clearSegment(grid, p, cellCenter(grid, i), r)) ?? -1;
}

export function reachable(grid: Grid, start: Point, r: number): Uint8Array {
  const visited = new Uint8Array(grid.width * grid.height);
  const first = attachment(grid, start, r);
  if (first < 0) return visited;
  const queue = [first];
  visited[first] = 1;
  for (let n = 0; n < queue.length; n++) {
    const i = queue[n];
    for (const j of [i - 1, i + 1, i - grid.width, i + grid.width]) {
      if (j < 0 || j >= visited.length || visited[j]) continue;
      const p = cellCenter(grid, j);
      // Adjacent grid centers: each projected cell interval that intersects the edge
      // contains an endpoint. Its distance minimum is attained at an endpoint.
      if (grid.rows[Math.floor(j / grid.width)][j % grid.width] !== '1' || !clearSegment(grid, p, p, r)) {
        visited[j] = 2;
      } else if (Math.abs(i % grid.width - j % grid.width) <= 1) {
        visited[j] = 1; queue.push(j);
      }
    }
  }
  return visited;
}

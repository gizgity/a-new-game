import { createHash } from 'node:crypto';
import { CELL, D, makeLayout, transform } from '../../../../.test-build/dungeon/geometry.js';
import { WorldQueries } from '../../../../.test-build/dungeon/queries.js';
import { WorldRandom, streamSeed } from '../../../../.test-build/dungeon/random.js';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function plan(seed, mainCount) {
  const base = makeLayout(seed, mainCount);
  const centers = Object.fromEntries(base.canonicalRegions.map(r => [r.id, { x: r.x / D, y: r.y / D }]));
  const entry = { x: 4, y: 20 };
  const last = centers[base.canonicalRegions.filter(r => r.kind === 'main').at(-1).id];
  const gate = { x: last.x + 21, y: last.y + 2 };
  const boss = { x: gate.x + 9, y: gate.y };
  const widthD = last.x + 49, heightD = 64;
  const rects = [[1, 17, 11, 23]];
  const optionalRects = [];
  const rooms = { main: rects, optional: optionalRects };
  const types = [];
  const sockets = [];
  const rng = new WorldRandom(streamSeed(seed, 'room-templates-r2'));
  const pad = (p, list) => list.map(([x1, y1, x2, y2]) => [x1 + p.x, y1 + p.y, x2 + p.x, y2 + p.y]);
  const bays = [
    [[-9, -13, 1, -9]],
    [[-2, -13, 7, -9], [-9, -11, -6, -9]],
    [[2, -12, 9, -9], [-7, -11, -1, -9]]
  ];
  for (const { id, kind } of base.canonicalRegions) {
    const shape = rng.integer(0, 2);
    const projection = kind === 'main' ? bays[shape] : bays[shape].map(([x1, y1, x2, y2]) => [x1, -y2, x2, -y1]);
    rooms[kind].push(...pad(centers[id], [[-9, -9, 9, 9], ...projection]));
    types.push([id, shape]);
  }
  for (const { from, to } of base.edges) {
    const a = centers[from], b = centers[to];
    const corridor = from.startsWith('O') || to.startsWith('O') ? optionalRects : rects;
    if (a.x === b.x) {
      const x = a.x - 2;
      corridor.push([x - 3, Math.min(a.y, b.y) + 9, x + 3, Math.max(a.y, b.y) - 9]);
      sockets.push([from, to, 'vertical', x]);
    } else {
      const [left, right] = [a, b].sort((p, q) => p.x - q.x);
      const y = (a.y + b.y) / 2 + rng.integer(-1, 1);
      corridor.push([left.x + 9, y - 3, right.x - 9, y + 3]);
      sockets.push([from, to, 'horizontal', y]);
    }
  }
  rects.push(...pad(last, [[9,-5,14,1], [12,-5,18,5], [18,-1,21,5]]));
  // Carry the 6D throat through the rear of both registered piers before the chamber widens.
  rects.push(...pad({ x: gate.x, y: last.y }, [[0,-1,1,5], [1,-9,22,13], [5,-13,13,-9], [1,13,11,16], [22,-3,24,6]]));
  return { rects, optionalRects, centers, types, sockets, entry, gate, boss, widthD, heightD, base,
    maskIdentity: hash({ types, sockets, rects, optionalRects }) };
}

export function gridCase(plan, direction, includeOptional = true) {
  const map = (x, y) => transform({ x: x * D, y: y * D }, plan.widthD * D, plan.heightD * D, direction);
  const scale = D / CELL;
  const width = (direction % 2 ? plan.heightD : plan.widthD) * scale;
  const height = (direction % 2 ? plan.widthD : plan.heightD) * scale;
  const mask = Array.from({ length: height }, () => new Uint8Array(width));
  const rectangles = includeOptional ? [...plan.rects, ...plan.optionalRects] : plan.rects;
  for (const [x1, y1, x2, y2] of rectangles) {
    const a = map(x1, y1), b = map(x2, y2);
    for (let y = Math.min(a.y, b.y) / CELL; y < Math.max(a.y, b.y) / CELL; y++) {
      mask[y].fill(1, Math.min(a.x, b.x) / CELL, Math.max(a.x, b.x) / CELL);
    }
  }
  const grid = { width, height, rows: mask.map(r => r.join('')) };
  const { gate: g, boss: b, entry: e } = plan;
  const entry = map(e.x, e.y), gate = map(g.x, g.y), boss = map(b.x, b.y);
  const query = new WorldQueries(grid, { gate, gateEnds: [map(g.x, g.y - 3), map(g.x, g.y + 3)], boss });
  return { map, grid, entry, gate, boss, query };
}

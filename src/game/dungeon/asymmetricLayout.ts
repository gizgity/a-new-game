import { CELL, D, distance, transform, type Layout, type Point } from './geometry.js';
import { WorldRandom, streamSeed } from './random.js';

type Rect = readonly [left: number, top: number, right: number, bottom: number];
const bays: readonly (readonly Rect[])[] = [
  [[-9, -13, 1, -9]],
  [[-2, -13, 7, -9], [-9, -11, -6, -9]],
  [[2, -12, 9, -9], [-7, -11, -1, -9]]
];

export function makeAsymmetricLayout(base: Layout, seed: number) {
  const { transform: direction, canonicalRegions, edges } = base;
  const mainRooms = canonicalRegions.filter(room => room.kind === 'main');
  const last = mainRooms[mainRooms.length - 1];
  const gate = { x: last.x + 21 * D, y: last.y + 2 * D };
  const canonicalWidth = last.x + 49 * D, canonicalHeight = 64 * D;
  const project = (p: Point) => transform(p, canonicalWidth, canonicalHeight, direction);
  const width = direction % 2 ? canonicalHeight : canonicalWidth;
  const height = direction % 2 ? canonicalWidth : canonicalHeight;
  const entry = { x: 4 * D, y: 20 * D };
  const route = [entry, mainRooms[0]];
  const rng = new WorldRandom(streamSeed(seed, 'room-templates-r2'));
  const centers = new Map(canonicalRegions.map(room => [room.id, room]));
  const rows = Array.from({ length: height / CELL }, () => new Uint8Array(width / CELL));
  const paint = (root: Point, [left, top, right, bottom]: Rect, zone: number) => {
    const a = project({ x: root.x + left * D, y: root.y + top * D });
    const b = project({ x: root.x + right * D, y: root.y + bottom * D });
    for (let y = Math.min(a.y, b.y) / CELL; y < Math.max(a.y, b.y) / CELL; y++) {
      for (let x = Math.min(a.x, b.x) / CELL; x < Math.max(a.x, b.x) / CELL; x++) {
        rows[y][x] = Math.max(rows[y][x], zone);
      }
    }
  };
  for (const room of canonicalRegions) {
    const optional = room.kind === 'optional';
    const zone = optional ? 1 : 2;
    paint(room, [-9, -9, 9, 9], zone);
    for (const [x1, y1, x2, y2] of bays[rng.integer(0, 2)]) {
      paint(room, optional ? [x1, -y2, x2, -y1] : [x1, y1, x2, y2], zone);
    }
  }
  for (const edge of edges) {
    const a = centers.get(edge.from)!, b = centers.get(edge.to)!;
    const main = a.kind === 'main' && b.kind === 'main';
    const zone = main ? 2 : 1;
    if (a.x === b.x) {
      const top = a.y < b.y ? a : b;
      paint(top, [-5, 9, 1, Math.abs(a.y - b.y) / D - 9], zone);
    } else {
      const [left, right] = a.x < b.x ? [a, b] : [b, a];
      const y = (a.y + b.y) / 2 + rng.integer(-1, 1) * D;
      const offset = (y - left.y) / D;
      paint(left, [9, offset - 3, (right.x - left.x) / D - 9, offset + 3], zone);
      if (main) route.push({ x: left.x + 8 * D, y }, { x: right.x - 8 * D, y }, right);
    }
  }
  paint(entry, [-3, -3, 3, 3], 3);
  paint(entry, [3, -3, 7, 3], 2);
  for (const rect of [[9, -5, 14, 1], [12, -5, 18, 5], [18, -1, 21, 5]] as const) paint(last, rect, 2);
  // Carry the 6D threshold through the back of the registered piers before the chamber widens.
  const chamber = { x: gate.x, y: last.y };
  for (const rect of [[0, -1, 1, 5], [1, -9, 22, 13], [5, -13, 13, -9], [1, 13, 11, 16], [22, -3, 24, 6]] as const) {
    paint(chamber, rect, 4);
  }
  for (const [x, y] of [[8, -1], [13, -.5], [18, 1], [21, 2]]) route.push({ x: last.x + x * D, y: last.y + y * D });
  const mainRoute = route.map(project);
  const from = project(entry), forward = project({ x: entry.x + D, y: entry.y });
  const atGate = (dx: number, dy: number) => project({ x: gate.x + dx * D, y: gate.y + dy * D });
  const layout: Layout = {
    ...base, canonicalWidth, canonicalHeight, width, height, mainRoute,
    regions: canonicalRegions.map(room => ({ ...room, ...project(room) })),
    routeD: mainRoute.slice(1).reduce((sum, p, i) => sum + distance(mainRoute[i], p) / D, 0),
    entry: from, entryHeading: { x: (forward.x - from.x) / D, y: (forward.y - from.y) / D },
    gate: project(gate), gateEnds: [atGate(0, -3), atGate(0, 3)],
    approach: atGate(-.5, 0), bossEntry: atGate(1, 0), boss: atGate(9, 0)
  };
  const grid = {
    width: width / CELL, height: height / CELL,
    rows: rows.map(row => Array.from(row, zone => zone ? '1' : '0').join('')),
    zoneRows: rows.map(row => row.join(''))
  };
  return { layout, grid };
}

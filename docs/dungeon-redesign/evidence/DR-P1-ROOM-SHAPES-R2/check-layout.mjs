import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { CELL, D, EPS, attachment, distance, reachable, transform } from '../../../../.test-build/dungeon/geometry.js';
import { WorldQueries } from '../../../../.test-build/dungeon/queries.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const design = JSON.parse(read('layout.json'));
const [baseW, baseH] = design.bounds.map(n => n * D);
const rows = read('../../planning/evidence/DR-P1_MEMBER_COORDINATES.csv').trim().split(/\r?\n/);
const keys = rows.shift().split(',');
const members = rows.map(row => Object.fromEntries(row.split(',').map((v, i) => [keys[i], v])));
const cases = [...new Set(members.map(m => m.caseId))];
const sample = m => Object.hasOwn(design.placementWitness, m.homeRegionId);
const rects = Object.values(design.walkable).flat();
const errors = [];
const results = [];

function fixture(t) {
  const map = (x, y) => transform({ x: x * D, y: y * D }, baseW, baseH, t);
  const width = (t % 2 ? baseH : baseW) / CELL;
  const height = (t % 2 ? baseW : baseH) / CELL;
  const mask = Array.from({ length: height }, () => Uint8Array.from({ length: width }, () => 0));
  for (const [x1, y1, x2, y2] of rects) {
    const p = map(x1, y1), q = map(x2, y2);
    for (let y = Math.min(p.y, q.y) / CELL; y < Math.max(p.y, q.y) / CELL; y++) {
      mask[y].fill(1, Math.min(p.x, q.x) / CELL, Math.max(p.x, q.x) / CELL);
    }
  }
  const grid = { width, height, rows: mask.map(row => row.join('')) };
  const poses = Object.fromEntries(Object.entries(design.poses).map(([id, p]) => [id, map(...p)]));
  const gateEnds = design.ports.gate.map(p => map(...p));
  const gate = { x: (gateEnds[0].x + gateEnds[1].x) / 2, y: (gateEnds[0].y + gateEnds[1].y) / 2 };
  return { map, grid, poses, query: new WorldQueries(grid, { gate, gateEnds, boss: poses.boss }) };
}

function clusterGap(a, b, query) {
  let euclidean = Infinity, witness = Infinity;
  for (const m of a) for (const n of b) {
    const d = distance(m, n);
    const gap = d - m.radius - n.radius;
    euclidean = Math.min(euclidean, gap);
    if (gap > 6 * D || gap >= witness || d === 0) continue;
    const unit = { x: (n.x - m.x) / d, y: (n.y - m.y) / d };
    const from = { x: m.x + unit.x * m.radius, y: m.y + unit.y * m.radius };
    const to = { x: n.x - unit.x * n.radius, y: n.y - unit.y * n.radius };
    const result = query.sweepDisc(from, to, 16, 'world');
    if (result.ok && !result.hit) witness = gap;
  }
  return { lowerD: euclidean / D, witnessD: Number.isFinite(witness) ? witness / D : null };
}

for (let direction = 0; direction < 8; direction++) {
  const { map, grid, poses, query } = fixture(direction);
  for (const phase of ['locked', 'engaged', 'cleared']) {
    query.setGate(phase);
    for (const [a, b] of [[poses.gateApproach, poses.gateAccepted], [poses.gateAccepted, poses.gateApproach]]) {
      assert.equal(query.path(a, b, 16, 'world').ok, false);
      assert.equal(query.lineOfSight(a, b, 'world'), false);
    }
  }
  query.setGate('open');
  const pathToBoss = query.path(poses.entry, poses.boss, 16, 'world');
  const pathToCrypt = query.path(poses.hall, poses.crypt, 16, 'world');
  assert.ok(pathToBoss.ok && pathToCrypt.ok);
  const byRadius = new Map();
  for (const caseId of cases) {
    const roster = members.filter(m => m.caseId === caseId && sample(m)).map(m => {
      const [x, y] = design.poses[design.placementWitness[m.homeRegionId]];
      return { ...m, ...map(x + Number(m.localX) / D, y + Number(m.localY) / D), radius: Number(m.r) };
    });
    const groups = Map.groupBy(roster, m => m.clusterId);
    let overlap = 0, unsafe = 0, unreachable = 0, minEntryD = Infinity;
    for (const [i, m] of roster.entries()) {
      const min = (distance(m, poses.entry) - m.radius) / D;
      minEntryD = Math.min(minEntryD, min);
      if (!query.canOccupy(m, m.radius, 'world') || min < 6) unsafe++;
      if (!byRadius.has(m.radius)) byRadius.set(m.radius, reachable(grid, poses.entry, m.radius));
      if (byRadius.get(m.radius)[attachment(grid, m, m.radius)] !== 1) unreachable++;
      for (const n of roster.slice(i + 1)) if (distance(m, n) < m.radius + n.radius + EPS) overlap++;
    }
    const hall = roster.filter(m => m.homeRegionId === 'M01');
    const crypt = roster.filter(m => m.homeRegionId === 'O01');
    const pairs = [];
    for (const room of ['M01', 'O01']) {
      const a = groups.get(room + '/c0'), b = groups.get(room + '/c1');
      if (a && b) pairs.push({ seam: room, ...clusterGap(a, b, query) });
    }
    pairs.push({ seam: 'hall-to-crypt', ...clusterGap(hall.filter(m => Number(m.localX) > 0), crypt.filter(m => Number(m.localX) < 0), query) });
    for (const pair of pairs) if (pair.lowerD < 3 - 1e-8 || pair.witnessD === null || pair.witnessD > 6) errors.push({ caseId, direction, ...pair });
    if (overlap || unsafe || unreachable) errors.push({ caseId, direction, overlap, unsafe, unreachable });
    results.push({ caseId, direction, hall: hall.length, crypt: crypt.length, minEntryD, overlap, unsafe, unreachable, pairs });
  }
}

const summary = {
  scope: 'Offline segment and selected roster placements. Not a generator, complete P1 run, or runtime-art check.',
  layoutSha256: createHash('sha256').update(read('layout.json').replace(/\r\n/g, '\n')).digest('hex'),
  cases: cases.length,
  directions: 8,
  validatedPlacements: results.reduce((sum, r) => sum + r.hall + r.crypt, 0),
  maxHallOccupancy: Math.max(...results.map(r => r.hall)),
  maxCryptOccupancy: Math.max(...results.map(r => r.crypt)),
  minimumEntryClearanceD: Math.min(...results.map(r => r.minEntryD)),
  minimumClusterGapLowerD: Math.min(...results.flatMap(r => r.pairs.map(p => p.lowerD))),
  maximumClusterGapWitnessD: Math.max(...results.flatMap(r => r.pairs.map(p => p.witnessD ?? Infinity))),
  errors,
  results
};
writeFileSync(new URL('layout-audit.json', import.meta.url), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ ...summary, errors: errors.slice(0, 6), results: results.length }, null, 2));
assert.equal(errors.length, 0, 'Segment has unresolved feasibility failures');

// Full-run design audit. Compile the shared query modules with the existing npm test command first.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { D, EPS, attachment, distance, reachable } from '../../../../.test-build/dungeon/geometry.js';
import { plan, gridCase } from './run-layout.mjs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const ledger = JSON.parse(read('../../planning/evidence/DR-P1_FEASIBILITY_LEDGER.json')).cases;
const lines = read('../../planning/evidence/DR-P1_MEMBER_COORDINATES.csv').trim().split(/\r?\n/);
const header = lines.shift().split(',');
const memberRows = lines.map(line => Object.fromEntries(line.split(',').map((v, i) => [header[i], v])));

function gap(a, b, query) {
  let lowerD = Infinity, upperD = Infinity;
  for (const m of a) for (const n of b) {
    const len = distance(m, n);
    const d = (len - m.radius - n.radius) / D;
    lowerD = Math.min(lowerD, d);
    if (d >= upperD || d > 6 || len <= 0) continue;
    const dx = (n.x - m.x) / len, dy = (n.y - m.y) / len;
    const cast = query.sweepDisc(
      { x: m.x + dx * m.radius, y: m.y + dy * m.radius },
      { x: n.x - dx * n.radius, y: n.y - dy * n.radius }, 16, 'world'
    );
    if (cast.ok && !cast.hit) upperD = d;
  }
  return { lowerD, upperD: Number.isFinite(upperD) ? upperD : null };
}

function routeWitness(layout) {
  const mainRooms = layout.base.canonicalRegions.filter(r => r.kind === 'main');
  const points = [layout.entry, layout.centers[mainRooms[0].id]];
  for (let i = 1; i < mainRooms.length; i++) {
    const left = mainRooms[i - 1].id, right = mainRooms[i].id;
    const a = layout.centers[left], b = layout.centers[right];
    const port = layout.sockets.find(([from, to]) => from === left && to === right);
    points.push({ x: a.x + 8, y: port[3] }, { x: b.x - 8, y: port[3] }, b);
  }
  const last = points.at(-1);
  for (const [x, y] of [[8,-1], [13,-.5], [18,1], [21,2]]) points.push({ x: last.x + x, y: last.y + y });
  return points;
}

const worstFlatSeam = 4 + 2 * Math.hypot(8, 1);
const worstBumpSeam = 4 + Math.hypot(8, 1) + Math.hypot(8, 3);
const bossWitness = Math.hypot(8, 1) + Math.hypot(5, .5) + Math.hypot(5, 1.5) + Math.hypot(3, 1);
// At most 9 main seams, with at most two 4D bumps, regardless of the seed.
const catalogRouteUpperD = 16 + 7 * worstFlatSeam + 2 * worstBumpSeam + bossWitness;
assert.ok(catalogRouteUpperD <= 220);

const errors = [];
const cases = [];
for (const { caseId, input, after } of ledger) {
  const layout = plan(input.seed, input.M);
  const witness = routeWitness(layout);
  assert.equal(plan(input.seed, input.M).maskIdentity, layout.maskIdentity);
  const source = memberRows.filter(m => m.caseId === caseId);
  const totalKill = source.reduce((s, m) => s + Number(m.kill), 0);
  const totalElite = source.reduce((s, m) => s + Number(m.elite), 0);
  const main = source.filter(m => m.homeRegionId.startsWith('M'));
  const mainKill = main.reduce((s, m) => s + Number(m.kill), 0);
  const mainElite = main.reduce((s, m) => s + Number(m.elite), 0);
  assert.deepEqual({ totalKill, totalElite, mainKill, mainElite },
    { totalKill: after.totalKill, totalElite: after.totalElite, mainKill: after.mainKill, mainElite: after.mainElite });
  assert.ok(100 * mainKill >= 80 * totalKill && 100 * mainElite >= 45 * totalElite);
  for (let direction = 0; direction < 8; direction++) {
    const { map, grid, entry, gate, boss, query } = gridCase(layout, direction);
    const approach = map(layout.gate.x - 1, layout.gate.y);
    for (const state of ['locked', 'engaged', 'cleared']) {
      query.setGate(state);
      const into = query.path(approach, boss, 16, 'world');
      const out = query.path(boss, approach, 16, 'world');
      if (into.ok || out.ok) errors.push({ caseId, direction, gateState: state, bypass: true });
    }
    query.setGate('open');
    const mainOnly = gridCase(layout, direction, false);
    mainOnly.query.setGate('open');
    const fullPath = mainOnly.query.path(entry, gate, 16, 'world');
    const bossPath = query.path(gate, boss, 16, 'world');
    const mainRouteD = fullPath.ok ? fullPath.length / D : null;
    if (!bossPath.ok || mainRouteD === null || mainRouteD < 140 || mainRouteD > 220) {
      errors.push({ caseId, direction, mainRouteD, bossReachable: bossPath.ok });
    }
    const projected = witness.map(p => map(p.x, p.y));
    for (let i = 1; i < projected.length; i++) {
      const leg = mainOnly.query.sweepDisc(projected[i - 1], projected[i], 16, 'world');
      if (!leg.ok || leg.hit) errors.push({ caseId, direction, witnessLeg: i });
    }
    const routeWitnessD = witness.slice(1).reduce((sum, point, i) => sum + distance(point, witness[i]), 0);
    const positions = source.map(m => {
      const region = layout.centers[m.homeRegionId];
      return { ...m, ...map(region.x + Number(m.localX) / D, region.y + Number(m.localY) / D), radius: Number(m.r) };
    });
    const groups = Map.groupBy(positions, m => m.clusterId);
    const sides = Map.groupBy(positions, m => m.homeRegionId + (Number(m.localX) > 0 ? '/+' : '/-'));
    const regionPairs = [];
    let unsafe = 0, unreachable = 0, overlap = 0, minEntryD = Infinity;
    const components = new Map();
    // World positions are rigid copies of the validated C00-C08 coordinates. Per-cell buckets still check cross-region overlap.
    const buckets = new Map();
    for (const m of positions) {
      const entryD = (distance(m, entry) - m.radius) / D;
      minEntryD = Math.min(minEntryD, entryD);
      if (!query.canOccupy(m, m.radius, 'world') || entryD < 6) unsafe++;
      if (!components.has(m.radius)) components.set(m.radius, reachable(grid, entry, m.radius));
      if (components.get(m.radius)[attachment(grid, m, m.radius)] !== 1) unreachable++;
      const x = Math.floor(m.x / 64), y = Math.floor(m.y / 64);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        for (const n of buckets.get((x + dx) + ',' + (y + dy)) ?? []) if (distance(m, n) < m.radius + n.radius + EPS) overlap++;
      }
      const key = x + ',' + y;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(m);
    }
    for (const { id } of layout.base.canonicalRegions) {
      const a = groups.get(id + '/c0'), b = groups.get(id + '/c1');
      if (a && b) regionPairs.push({ edge: id, ...gap(a, b, query) });
    }
    for (const { from, to } of layout.base.edges) {
      const sign = layout.centers[from].x === layout.centers[to].x ? '-' : '+';
      regionPairs.push({ edge: from + '→' + to, ...gap(sides.get(from + '/' + sign) ?? [], sides.get(to + '/-') ?? [], query) });
    }
    const failedGaps = regionPairs.filter(p => p.lowerD < 3 - 1e-8 || p.upperD === null || p.upperD > 6);
    if (unsafe || unreachable || overlap || failedGaps.length) {
      errors.push({ caseId, direction, unsafe, unreachable, overlap, failedGaps });
    }
    cases.push({ caseId, seed: input.seed, direction, branchMode: layout.base.mode, templateIds: layout.types,
      sockets: layout.sockets, maskIdentity: layout.maskIdentity, mainRouteD, routeWitnessD, memberCount: positions.length,
      mainKill, totalKill, mainElite, totalElite, minEntryD, regionPairs });
  }
}

const summary = { scope: 'Design audit for whole world geometry using G2 source roster and placement. Gate animation and runtime integration outside scope.',
  cases: ledger.length, directions: 8, placements: cases.reduce((sum, c) => sum + c.memberCount, 0),
  geometryDigests: new Set(cases.map(c => c.maskIdentity)).size,
  catalogRouteUpperD,
  routeBoundsD: [Math.min(...cases.map(c => c.mainRouteD ?? Infinity)), Math.max(...cases.map(c => c.mainRouteD ?? -Infinity))],
  errors, results: cases };
writeFileSync(new URL('run-audit.json', import.meta.url), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ ...summary, errors: errors.slice(0, 5), errorsTotal: errors.length, results: cases.length }, null, 2));
assert.equal(errors.length, 0);

// Design-only binding audit. Reads v1 kit/queries and the proposed rev2 mask.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { CELL, D, boundaryRuns, cellCenter, distance } from '../../../../.test-build/dungeon/geometry.js';
import { fixtureLanes } from '../../../../.test-build/dungeon/camera.js';
import { WorldSession } from '../../../../.test-build/dungeon/session.js';
import { gridCase, plan } from './run-layout.mjs';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const kit = read('../../../../public/assets/dungeon/metadata.json');
const fixtures = read('../../planning/evidence/DR-P1_FEASIBILITY_LEDGER.json').cases;
const viewports = [
  { id: 'M320', width: 320, height: 720, touch: true },
  { id: 'M390', width: 390, height: 844, touch: true },
  { id: 'L844', width: 844, height: 390, touch: true },
  { id: 'D1440', width: 1440, height: 1000, touch: false }
];
const states = ['locked', 'open', 'engaged', 'cleared'];
const bounds = points => {
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const atCell = (point, grid) => Math.floor(point.y / CELL) * grid.width + Math.floor(point.x / CELL);
const inside = (p, grid) => grid.rows[Math.floor(p.y / CELL)]?.[Math.floor(p.x / CELL)] === '1';
const cases = [], samples = [], errors = [];

for (const { caseId, input } of fixtures) {
  const candidate = plan(input.seed, input.M);
  for (let direction = 0; direction < 8; direction++) {
    const { map, grid, gate, entry, boss } = gridCase(candidate, direction);
    const { x, y } = candidate.gate;
    const gateEnds = [map(x, y - 3), map(x, y + 3)];
    // The discovered cell is closer to the shutter than a Player disc can stand while it is locked.
    const approach = map(x - .5, y), beforeGate = map(x - 1, y), bossEntry = map(x + 1, y);
    const bossSide = point => (point.x - gate.x) * (boss.x - gate.x) + (point.y - gate.y) * (boss.y - gate.y) > 0;
    const orientation = boss.x > gate.x ? 'E' : boss.x < gate.x ? 'W' : boss.y > gate.y ? 'N' : 'S';
    const boundary = boundaryRuns(grid);
    const width = grid.width * CELL, height = grid.height * CELL;
    const scale = Math.min(96 / width, 96 / height);
    const ox = 8 + (96 - width * scale) / 2, oy = 8 + (96 - height * scale) / 2;
    const placements = [];
    const require = (condition, check) => { if (!condition) errors.push({ caseId, direction, check }); };
    const sample = (caseId === 'C00' && direction < 4) || (caseId === 'C07' && direction === 3);
    let outerCorners = 0, innerCorners = 0, saddles = 0;
    for (let yy = 0; yy <= grid.height; yy++) for (let xx = 0; xx <= grid.width; xx++) {
      const a = grid.rows[yy - 1]?.[xx - 1] === '1', b = grid.rows[yy - 1]?.[xx] === '1';
      const c = grid.rows[yy]?.[xx - 1] === '1', d = grid.rows[yy]?.[xx] === '1';
      const sum = Number(a) + Number(b) + Number(c) + Number(d);
      if (sum === 1) outerCorners++;
      if (sum === 3) innerCorners++;
      if (sum === 2 && ((a && d) || (b && c))) saddles++;
    }
    require(saddles === 0, 'no diagonal-only wall junction');
    for (const state of states) {
      const file = 'ENV-08-' + state + '-' + orientation + '.png';
      const registration = kit.outputs.find(item => item.file === file)?.registration;
      assert.ok(registration);
      const world = ([dx, dy]) => ({ x: gate.x + dx, y: gate.y + dy });
      require(registration.openingWidth === 6 * D &&
        JSON.stringify(bounds(registration.opening.map(world))) === JSON.stringify(bounds(gateEnds)), 'opening/' + state);
      for (const part of registration.parts.filter(p => p.kind === 'pier')) {
        const [x1, y1, x2, y2] = bounds(part.footprint.map(world));
        for (let yy = Math.floor(y1 / CELL); yy < Math.ceil(y2 / CELL); yy++) {
          for (let xx = Math.floor(x1 / CELL); xx < Math.ceil(x2 / CELL); xx++) {
            require(grid.rows[yy]?.[xx] !== '1', 'pier/' + state + '/' + xx + ',' + yy);
          }
        }
      }
      placements.push(file);
    }
    const layout = { entry, approach, bossEntry, boss, gate, gateEnds };
    const definition = { layout, grid, identity: { mapSeed: input.seed, generatorVersion: 3 }, budget: { totalKill: 4, totalElite: 0 } };
    const capture = (name, s, player) => {
      const known = [...s.knownSince(0)].sort((a, b) => a - b);
      require(known.every(i => inside(cellCenter(grid, i), grid)), 'solid in minimap/' + name);
      require(s.bossDiscovered === known.includes(atCell(approach, grid)), 'door discovery/' + name);
      return { name, player, known, gate: s.gate, discovered: s.bossDiscovered, playing: s.playing };
    };
    const elbow = new WorldSession(definition);
    const hiddenBend = map(x - 1.75, y - 2.75);
    elbow.reveal(map(x - 5, y - 5));
    require(!elbow.isKnown(atCell(hiddenBend, grid)), 'bend occludes nearby floor');
    elbow.reveal(map(x - 4, y - 1));
    require(elbow.isKnown(atCell(hiddenBend, grid)), 'floor revealed after turning bend');
    const walk = (s, end) => {
      const path = s.queries.path(entry, end, 16, 'world');
      require(path.ok, 'review route');
      if (path.ok) for (let i = 1; i < path.points.length; i++) {
        const a = path.points[i - 1], b = path.points[i], steps = Math.ceil(distance(a, b) / CELL);
        for (let step = 1; step <= steps; step++) {
          const t = step / steps;
          s.reveal({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        }
      }
      s.reveal(end);
    };
    const session = new WorldSession(definition);
    const frames = [capture('unknown', session, entry)];
    session.reveal(entry);
    frames.push(capture('partial', session, entry));
    require(session.knownCount > 0 && session.isKnown(atCell(entry, grid)), 'entry revealed');
    const header = sequence => ({ identity: definition.identity, token: session.token, sequence });
    const progress = { totalKill: 4, killed: 3, totalElite: 0, earnedElite: 0, alive: true, draftPending: false };
    session.setPlaying(false);
    const knownBeforePause = session.knownCount;
    session.reveal(approach);
    require(session.knownCount === knownBeforePause && !session.bossDiscovered, 'paused reveal');
    frames.push(capture('paused', session, entry));
    session.setPlaying(true);
    const locked = new WorldSession(definition);
    if (sample) walk(locked, beforeGate);
    else locked.reveal(beforeGate);
    require(locked.bossDiscovered && locked.gate === 'locked' && !locked.eligible, 'discovery before unlock');
    require(!locked.knownSince(0).some(i => bossSide(cellCenter(grid, i))), 'locked LOS across gate');
    frames.push(capture('discovered-locked', locked, beforeGate));
    require(session.progress(header(1), progress).ok && session.gate === 'open' && !session.bossDiscovered, 'eligibility before discovery');
    frames.push(capture('eligible-undiscovered', session, entry));
    if (sample) walk(session, beforeGate);
    else session.reveal(beforeGate);
    require(session.knownSince(0).some(i => bossSide(cellCenter(grid, i))), 'open LOS across gate');
    require(!session.isKnown(atCell(boss, grid)), 'Boss anchor outside approach reveal range');
    frames.push(capture('open', session, beforeGate));
    const accepted = session.approach(beforeGate, bossEntry);
    require(accepted && session.resolveEntry(header(2), accepted, true, bossEntry).ok, 'engage command');
    session.reveal(bossEntry);
    require(session.gate === 'engaged' && !session.queries.lineOfSight(beforeGate, bossEntry, 'world'), 'engaged LOS');
    frames.push(capture('engaged', session, bossEntry));
    require(session.clear(header(3)).ok && !session.queries.lineOfSight(beforeGate, bossEntry, 'world'), 'cleared LOS');
    frames.push(capture('cleared', session, bossEntry));
    const reset = new WorldSession(definition);
    reset.reveal(entry);
    const resetFrame = capture('reload', reset, entry);
    require(resetFrame.known.join() === frames[1].known.join() && !resetFrame.discovered && reset.gate === 'locked', 'reset fog');
    frames.push(resetFrame);
    if (sample) {
      const optional = candidate.centers.O01;
      const crypt = map(optional.x, optional.y);
      const branch = new WorldSession(definition);
      require(!locked.isKnown(atCell(crypt, grid)), 'optional destination remains unknown on main route');
      walk(branch, crypt);
      require(branch.isKnown(atCell(crypt, grid)) && !branch.bossDiscovered, 'optional branch reveals after entering');
      frames.push(capture('branch', branch, crypt));
    }
    const minRun = Math.min(...boundary.map(run => run.length));
    for (const viewport of viewports) {
      const lanes = fixtureLanes(viewport.width, viewport.height, viewport.touch, { top: 0, right: 0, bottom: 0, left: 0 });
      const { play, map: slot } = lanes;
      require(slot.width === 112 && slot.height === 112 &&
        (slot.x + slot.width <= play.x || play.x + play.width <= slot.x ||
         slot.y + slot.height <= play.y || play.y + play.height <= slot.y), 'minimap lane/' + viewport.id);
    }
    const record = { caseId, seed: input.seed, direction, orientation, maskIdentity: candidate.maskIdentity,
      variant: candidate.base.variant, placements, world: { width, height }, minRun, outerCorners, innerCorners,
      floorCellCSS: CELL * scale, corridorCSS: 6 * D * scale, knownCounts: Object.fromEntries(frames.map(f => [f.name, f.known.length])) };
    cases.push(record);
    if (sample) {
      samples.push({ ...record, gridWidth: grid.width, gate, gateEnds, approach, entry, bossEntry,
        mapProjection: { scale, ox, oy }, frames });
    }
  }
}
const result = { scope: 'Design fixtures; use existing world queries, not production rev2 or device playtest.',
  count: cases.length, gateArtChecks: cases.length * states.length,
  minimapLaneChecks: cases.length * viewports.length, shortestRun: Math.min(...cases.map(r => r.minRun)),
  corridorCSS: [Math.min(...cases.map(r => r.corridorCSS)), Math.max(...cases.map(r => r.corridorCSS))],
  errors, cases };
for (const [file, data] of [['visual-binding-audit.json', result], ['minimap-samples.json', samples]]) {
  writeFileSync(new URL(file, import.meta.url), JSON.stringify(data, null, file === 'minimap-samples.json' ? 0 : 2) + '\n');
}
console.log(JSON.stringify({ ...result, cases: cases.length, errors: errors.slice(0, 8), errorsTotal: errors.length }));
assert.equal(errors.length, 0);

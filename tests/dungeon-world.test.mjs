import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { portableSha256 } from '../.test-build/dungeon/sha256.js';
import { readFileSync } from 'node:fs';
import { generateWorld, assembleWorld } from '../.test-build/dungeon/world.js';
import { makeLayout, rasterize } from '../.test-build/dungeon/geometry.js';
import { makeAsymmetricLayout } from '../.test-build/dungeon/asymmetricLayout.js';
import { rollRoster, packCount } from '../.test-build/dungeon/roster.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { plan, gridCase } from '../docs/dungeon-redesign/evidence/DR-P1-ROOM-SHAPES-R2/run-layout.mjs';

const dir = 'docs/dungeon-redesign/planning/evidence/';
const ledger = JSON.parse(readFileSync(dir + 'DR-P1_FEASIBILITY_LEDGER.json')).cases;
const [header, ...lines] = readFileSync(dir + 'DR-P1_MEMBER_COORDINATES.csv', 'utf8').trim().split(/\r?\n/);
const fields = header.split(',');
const rows = lines.map(line => Object.fromEntries(line.split(',').map((v, i) => [fields[i], v])));
function identity(input) {
  return {
worldSpecVersion: 1, generatorVersion: 2, nodeId: input.nodeId, mapSeed: input.seed,
    depth: input.depth, ascension: input.asc, modifierSnapshotId: input.modifierSnapshotId
};
}
const base = identity(ledger[0].input);

test('rev2 room masks and anchors match the reviewed geometry across D4', () => {
  for (const c of ledger) {
    const baseline = makeLayout(c.input.seed, c.input.M);
    const design = plan(c.input.seed, c.input.M);
    for (let direction = 0; direction < 8; direction++) {
      const { layout, grid } = makeAsymmetricLayout({ ...baseline, transform: direction }, c.input.seed);
      const expected = gridCase(design, direction);
      assert.deepEqual(grid.rows, expected.grid.rows, c.caseId + '/' + direction);
      assert.deepEqual(layout.gate, expected.gate);
      assert.deepEqual(layout.entry, expected.entry);
      assert.deepEqual(layout.boss, expected.boss);
      assert.ok(layout.routeD >= 140 && layout.routeD <= 220);
    }
  }
});

test('rev2 replays a fixed seed and a different seed changes the unrotated floor', async () => {
  const id = { ...base, generatorVersion: 3 };
  const [first, replay, other] = await Promise.all([generateWorld(id, []), generateWorld(id, []),
    generateWorld({ ...id, mapSeed: 200 }, [])]);
  assert.ok(first.ok && replay.ok && other.ok);
  assert.equal(first.digest, replay.digest);
  const normalize = seed => makeAsymmetricLayout({ ...makeLayout(seed, 38), transform: 0 }, seed).grid.rows;
  assert.notDeepEqual(normalize(id.mapSeed), normalize(200));
  const { grid, layout } = first.definition;
  const q = new WorldQueries(grid, layout);
  q.setGate('open');
  assert.ok(q.path(layout.entry, layout.boss, 16, 'world').ok);
  for (const state of ['locked', 'engaged', 'cleared']) {
    q.setGate(state);
    assert.equal(q.path(layout.entry, layout.boss, 16, 'world').ok, false);
    assert.equal(q.path(layout.boss, layout.entry, 16, 'world').ok, false);
  }
});

test('LAN HTTP digest matches SHA-256 for empty, UTF-8 and multi-block input', () => {
  for (const sample of ['', 'Hầm Ấn Vỡ', 'a'.repeat(55), 'b'.repeat(56), '0123456789'.repeat(1000)]) {
    const bytes = new TextEncoder().encode(sample);
    assert.equal(portableSha256(bytes), createHash('sha256').update(bytes).digest('hex'));
  }
});

// C01–08 inject only the locked synthetic roster at the post-roll boundary.
// No expected home, slot, coordinates or allocation are passed to the generator.
function worksheetRoster(c, records) {
  const packs = c.regions.flatMap(r => r.packs).sort((a, b) => a.packId < b.packId ? -1 : 1).map(p => {
    const members = records.filter(m => m.packId === p.packId).map(m => ({
memberId: m.memberId,
      leader: m.leader === 'true', role: m.role, rarity: m.rarity, radius: +m.r, killWeight: +m.kill, eliteUnits: +m.elite
}));
    return {
packId: p.packId, rarity: p.rarity, baseEscorts: p.baseEscorts, members, blueEscortPack: members[1].rarity === 'blue',
      killWeight: members.reduce((s, m) => s + m.killWeight, 0), eliteUnits: members.reduce((s, m) => s + m.eliteUnits, 0)
};
  });
  return { packs, encounterDrawCount: 0 };
}

for (const c of ledger) test('G2 ' + c.caseId + ' ' + c.input.rosterMode, async () => {
  const id = identity(c.input), records = rows.filter(m => m.caseId === c.caseId);
  const n = packCount(id);
  assert.equal(n, c.input.N);
  const layout = makeLayout(id.mapSeed, Math.round(n * .85));
  const actual = c.input.exact ? await generateWorld(id, []) :
    await assembleWorld(id, [], worksheetRoster(c, records), layout, rasterize(layout));
  assert.equal(actual.ok, true, JSON.stringify(actual.trace?.attempts));
  const { definition: d, trace } = actual;
  assert.equal(d.canonicalGraphDigest, c.layout.canonicalGraphDigest);
  assert.equal(d.layout.variant, c.layout.variant);
  assert.equal(d.layout.transform, c.layout.transform);
  assert.equal(d.layout.routeD, c.routeD);
  assert.deepEqual(d.budget, { mainKill: c.after.mainKill, mainElite: c.after.mainElite, totalKill: c.after.totalKill, totalElite: c.after.totalElite });
  assert.equal(trace.anchorDrawCount, c.anchorDrawCount);
  if (c.input.exact) assert.equal(trace.encounterDrawCount, c.encounterDrawCount);
  assert.equal(trace.attempts.length, 1);
  const members = new Map(d.packAnchors.flatMap(p => p.members.map(m => [m.memberId, m])));
  assert.equal(members.size, c.memberCount);
  for (const row of records) {
    const m = members.get(row.memberId);
    assert.deepEqual([m.homeRegionId, m.clusterId, m.role, m.rarity, m.radius, m.killWeight, m.eliteUnits, m.slotId],
      [row.homeRegionId, row.clusterId, row.role, row.rarity, +row.r, +row.kill, +row.elite, row.slotId]);
    assert.ok(Math.abs(m.x - Number(row.x)) < 1e-9 && Math.abs(m.y - Number(row.y)) < 1e-9);
  }
});

test('all eight D4 transforms with release RNG', async () => {
  const done = new Set();
  for (let seed = 1; seed <= 128 && done.size < 8; seed++) {
    const id = { ...base, mapSeed: seed, depth: 1 + (seed % 9), ascension: seed % 5 };
    const layout = makeLayout(seed, Math.round(packCount(id) * .85));
    if (done.has(layout.transform)) continue;
    const world = await generateWorld(id, []);
    assert.equal(world.ok, true);
    done.add(layout.transform);
  }
  assert.equal(done.size, 8);
});

test('rebuild, snapshot order and frozen definition', async () => {
  const id = { ...base, depth: 9, ascension: 4 };
  const mods = [{ id: 'D06', depth: 9, numerator: 15, denominator: 1 }, { id: 'D07', depth: 8, numerator: 6, denominator: 1 }];
  const a = await generateWorld(id, mods), b = await generateWorld(id, mods.toReversed());
  assert.ok(a.ok && b.ok);
  assert.equal(a.digest, b.digest);
  assert.deepEqual(a.trace, b.trace);
  assert.throws(() => a.definition.packAnchors[0].members.pop(), TypeError);
  assert.ok(!Object.isFrozen(id) && !Object.isFrozen(mods[0]));
});

test('D06 single floor at cumulative cap, D07/D08 Hamilton cap', () => {
  const id = { ...base, mapSeed: 800, depth: 9, ascension: 4 };
  const mods = [7, 8, 9].flatMap(depth => [['D06', 15], ['D07', 6], ['D08', 3]].map(([code, value]) =>
    ({ id: code, depth, numerator: value, denominator: 1 })));
  const roster = rollRoster(id, mods, 70);
  assert.deepEqual(roster.counts, ledger[7].input.counts);
  for (const p of roster.packs) assert.equal(p.members.length, 1 + Math.floor(p.baseEscorts * 135 / 100));
});

test('invalid identity and modifier provenance fail before entry', async () => {
  for (const patch of [{ mapSeed: 0 }, { mapSeed: NaN }, { mapSeed: 2 ** 32 }, { generatorVersion: 1 }, { ascension: 5 }, { nodeId: '' }])
    assert.equal((await generateWorld({ ...base, ...patch }, [])).reason, 'INVALID_IDENTITY');
  for (const mod of [{ id: 'D07', depth: 1, numerator: 1, denominator: 1 }, { id: 'D06', depth: 1, numerator: 15, denominator: 1 },
  { id: 'unknown', depth: 1, numerator: 1, denominator: 0 }])
    assert.equal((await generateWorld(base, [mod])).reason, 'INVALID_MODIFIER_SNAPSHOT');
});

test('reject disconnected topology, impossible budgets, exhausted placement', async () => {
  const n = packCount(base), layout = makeLayout(base.mapSeed, Math.round(n * .85));
  const grid = rasterize(layout), roster = rollRoster(base, [], n);
  const blocked = { ...grid, rows: grid.rows.map(row => '0'.repeat(row.length)) };
  assert.equal((await assembleWorld(base, [], roster, layout, blocked)).reason, 'NO_PATH');
  const zero = { ...roster, packs: roster.packs.map(p => ({ ...p, eliteUnits: 0 })) };
  assert.equal((await assembleWorld(base, [], zero, layout, grid)).reason, 'INVALID_DENOMINATOR');
  // Inject too-large colliders into this stage only. Allocation and counts stay frozen.
  const wide = { ...roster, packs: roster.packs.map(p => ({ ...p, members: p.members.map(m => ({ ...m, radius: 360 })) })) };
  const failed = await assembleWorld(base, [], wide, layout, grid);
  assert.equal(failed.reason, 'ATTEMPTS_EXHAUSTED');
  assert.equal(failed.attempt, 15);
  assert.deepEqual(failed.trace.attempts.map(a => a.attempt), Array.from({ length: 16 }, (_, i) => i));
  assert.ok(failed.trace.attempts.every(a => a.reason === 'MEMBER_CLEARANCE' || a.reason === 'MEMBER_OVERLAP'));
  assert.equal(new Set(failed.trace.attempts.map(a => a.anchorSeed)).size, 16);
});

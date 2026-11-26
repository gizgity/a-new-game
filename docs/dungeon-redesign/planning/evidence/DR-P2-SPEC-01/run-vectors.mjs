import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Use the checked-out TypeScript directly. The game's imports use .js for emitted modules.
const source = new URL('../../../../../src/game/', import.meta.url).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.startsWith(source) && specifier.startsWith('.') && specifier.endsWith('.js')) {
      return nextResolve(specifier.slice(0, -3) + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith(source) && url.endsWith('.ts')) {
      const file = readFileSync(new URL(url), 'utf8');
      const compilerOptions = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 };
      return { format: 'module', source: ts.transpileModule(file, { compilerOptions }).outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
const { generateWorld } = await import(source + 'dungeon/world.ts');
const { digest, hashSeed, WorldRandom } = await import(source + 'dungeon/random.ts');
const { packCount, rollRoster } = await import(source + 'dungeon/roster.ts');
const { WorldQueries } = await import(source + 'dungeon/queries.ts');
const { CELL, clearSegment } = await import(source + 'dungeon/geometry.ts');

function identity(seed, depth, ascension) {
  return {
    worldSpecVersion: 1, generatorVersion: 3, mapSeed: seed, nodeId: 'dr-world-' + seed + '-g3',
    depth, ascension, modifierSnapshotId: seed === 808 ? 'geometry-isolation-c00' : 'p2-spec-01-empty',
  };
}

const passive = ['swift', 'rally', 'directionalGuard'];
const active = ['spines', 'delayedMarks', 'snareLine'];
function affixes(id, pack) {
  const fields = [id.worldSpecVersion, id.generatorVersion, id.mapSeed, id.nodeId,
    id.depth, id.ascension, id.modifierSnapshotId, pack.packId];
  const seed = hashSeed('dr-p2-affix-v1|' + JSON.stringify(fields));
  const rng = new WorldRandom(seed);
  const draw = pool => pool[rng.integer(0, pool.length - 1)];
  const leader = [];
  if (pack.rarity !== 'white') leader.push(draw([...passive, ...active]));
  if (pack.rarity === 'amber') {
    const pool = active.includes(leader[0]) ? passive : [...passive, ...active];
    leader.push(draw(pool.filter(id => id !== leader[0])));
  }
  const escorts = pack.blueEscortPack ? draw(['escortSpeed', 'escortGuard']) : null;
  return { seed, leader, escorts, draws: rng.draws };
}

function sum(members, field) {
  return members.reduce((total, member) => total + member[field], 0);
}

function replayClear(members, events, countSelfDetonation) {
  const byId = new Map(members.map(member => [member.memberId, member]));
  const cleared = new Set();
  const charge = { white: 4, blue: 8, amber: 20 };
  const totals = { killWeight: 0, eliteUnits: 0, grossCharge: 0, creditedKills: 0 };
  for (const event of events) {
    const member = byId.get(event.memberId);
    if (event.token !== 'current' || event.zone !== 'dungeon' || !member || cleared.has(event.memberId)) continue;
    const playerKill = event.cause === 'playerKill';
    const selfDetonation = event.cause === 'selfDetonated' && member.role === 'volatile';
    if (!playerKill && !(countSelfDetonation && selfDetonation)) continue;
    cleared.add(event.memberId);
    totals.killWeight += member.killWeight;
    totals.eliteUnits += member.eliteUnits;
    if (playerKill) {
      totals.grossCharge += charge[member.rarity];
      totals.creditedKills++;
    }
  }
  return totals;
}

async function auditWorld(id) {
  const world = await generateWorld(id, []);
  assert.ok(world.ok, JSON.stringify(world));
  const { definition, trace } = world;
  const replay = await generateWorld(id, []);
  assert.ok(replay.ok);
  assert.equal(replay.digest, world.digest);
  assert.deepEqual(replay.trace, trace);

  const picks = definition.packAnchors.map(pack => ({ packId: pack.packId, ...affixes(id, pack) }));
  assert.deepEqual(picks, replay.definition.packAnchors.map(pack => ({ packId: pack.packId, ...affixes(id, pack) })));
  for (const { leader, escorts, draws, packId } of picks) {
    const pack = definition.packAnchors.find(item => item.packId === packId);
    assert.equal(leader.length, { white: 0, blue: 1, amber: 2 }[pack.rarity]);
    assert.equal(new Set(leader).size, leader.length);
    assert.ok(leader.filter(id => active.includes(id)).length <= 1);
    assert.equal(escorts !== null, pack.blueEscortPack);
    assert.equal(draws, leader.length + Number(escorts !== null));
  }
  const mainRegions = new Set(definition.layout.regions.filter(region => region.kind === 'main').map(region => region.id));
  const mainPacks = definition.packAnchors.filter(pack => mainRegions.has(pack.homeRegionId));
  const members = mainPacks.flatMap(pack => pack.members);
  const self = members.filter(member => member.role === 'volatile');
  const playerKills = members.filter(member => member.role !== 'volatile');
  const { budget, layout, grid } = definition;
  assert.deepEqual([sum(members, 'killWeight'), sum(members, 'eliteUnits')], [budget.mainKill, budget.mainElite]);
  const routeMask = { ...grid, rows: grid.zoneRows.map(row => row.replace(/[01]/g, '0').replace(/[234]/g, '1')) };
  assert.ok(layout.mainRoute.slice(1).every((point, i) => clearSegment(routeMask, layout.mainRoute[i], point, 16)));
  const limit = Math.ceil(75 * budget.totalKill / 100);
  const draftLimit = Math.ceil(45 * budget.totalElite / 100);
  const events = members.map(({ memberId, role }) => ({
    memberId, token: 'current', zone: 'dungeon', cause: role === 'volatile' ? 'selfDetonated' : 'playerKill',
  }));
  const firstSelf = events.find(event => event.cause === 'selfDetonated');
  const firstKill = events.find(event => event.cause === 'playerKill');
  const probes = [
    { ...firstSelf, cause: 'playerKill', token: 'stale' },
    { ...firstSelf, cause: 'playerKill', zone: 'boss' },
    { ...firstSelf, cause: 'cleanup' },
    { ...firstKill, cause: 'selfDetonated' },
    ...events,
    firstSelf,
    { ...firstSelf, cause: 'playerKill' },
    firstKill,
  ];
  const before = replayClear(members, events, false);
  const after = replayClear(members, probes, true);
  assert.deepEqual(after, replayClear(members, events, true));
  assert.deepEqual([before.killWeight, before.eliteUnits], [sum(playerKills, 'killWeight'), sum(playerKills, 'eliteUnits')]);
  assert.deepEqual([after.killWeight, after.eliteUnits], [budget.mainKill, budget.mainElite]);
  assert.deepEqual([before.grossCharge, before.creditedKills], [after.grossCharge, after.creditedKills]);
  assert.ok(self.length > 0 && after.killWeight >= limit && after.eliteUnits >= draftLimit);
  assert.equal(await digest(definition), world.digest);
  const examples = [
    ...['white', 'blue', 'amber'].map(color => definition.packAnchors.find(pack => pack.rarity === color && !pack.blueEscortPack)),
    definition.packAnchors.find(pack => pack.blueEscortPack),
  ].filter(Boolean).map(pack => ({
    ...picks.find(pick => pick.packId === pack.packId),
    rarity: pack.rarity, blueEscortPack: pack.blueEscortPack, homeRegionId: pack.homeRegionId,
    leaderRole: pack.members[0].role, leaderRadius: pack.members[0].radius,
    volatileIds: pack.members.filter(member => member.role === 'volatile').map(member => member.memberId),
  }));
  return {
    identity: id, digest: world.digest, rosterHash: trace.rosterHash, encounterDrawCount: trace.encounterDrawCount,
    anchorDrawCount: trace.anchorDrawCount, affixHash: await digest(picks), examples, budget,
    routeD: layout.routeD, mainPacks: mainPacks.length, optionalPacks: definition.packAnchors.length - mainPacks.length,
    syntheticEvents: {
      mainVolatileSelfDetonations: self.length, blueVolatileSelfDetonations: self.filter(member => member.rarity === 'blue').length,
      killThreshold: limit, draftThreshold: draftLimit, ifSelfDetonationExcluded: before,
      ifSelfDetonationCountedAsClear: after, optionalEvents: 0, replayAndInvalidEventsChangedTotals: false,
    },
  };
}

const p1Review = JSON.parse(readFileSync(new URL('../../../evidence/DR-P1-REV2-REVIEW/browser.json', import.meta.url), 'utf8'));
const depthOne = await auditWorld(identity(808, 1, 0));
assert.equal(depthOne.digest, p1Review.layouts[0].digest);
const eligibleBlueEscortSeed = Array.from({ length: 128 }, (_, i) => i + 1).find(seed => {
  const id = identity(seed, 9, 4);
  return rollRoster(id, [], packCount(id)).packs.some(pack => pack.blueEscortPack &&
    pack.members.some(member => member.role === 'volatile'));
});
assert.ok(eligibleBlueEscortSeed);
const blueEscorts = await auditWorld(identity(eligibleBlueEscortSeed, 9, 4));
assert.ok(blueEscorts.syntheticEvents.blueVolatileSelfDetonations > 0);

// Synthetic corner using the real K-W query API. # is blocked, . is walkable.
const rows = ['########', '#..#...#', '#......#', '#......#', '########'].flatMap(row => {
  const expanded = row.replaceAll('#', '000').replaceAll('.', '111');
  return [expanded, expanded, expanded];
});
const grid = { rows, width: rows[0].length, height: rows.length };
const cell = (x, y) => ({ x: (3 * x + 1.5) * CELL, y: (3 * y + 1.5) * CELL });
const corner = new WorldQueries(grid, { gate: cell(7, 2), gateEnds: [cell(7, 1), cell(7, 3)], boss: cell(8, 2) });
const home = cell(2, 1);
const behindWall = cell(4, 1);
const rangedPosition = cell(2, 2);
assert.equal(corner.lineOfSight(home, behindWall, 'dungeon'), false);
assert.equal(corner.lineOfSight(home, rangedPosition, 'dungeon'), true);
const returnPath = corner.path(behindWall, home, 14, 'dungeon');
assert.ok(returnPath.ok && returnPath.points.length > 2);

console.log(JSON.stringify({
  kind: 'K-W runtime inputs and design-only event arithmetic',
  p1ReviewedDigest: p1Review.layouts[0].digest,
  worlds: [depthOne, blueEscorts],
  syntheticCorner: { rows, home, behindWall, rangedPosition, returnPath },
}, null, 2));

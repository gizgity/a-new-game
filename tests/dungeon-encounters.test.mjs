import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixtureLanes, WorldCamera } from '../.test-build/dungeon/camera.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { digest } from '../.test-build/dungeon/random.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { scaleDungeonEnemy } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const { worlds: vectors } = JSON.parse(readFileSync(new URL(
  '../docs/dungeon-redesign/planning/evidence/DR-P2-SPEC-01/vectors.json', import.meta.url), 'utf8'));
const worlds = vectors.map(({ identity }) => generateWorld(identity, []));
const binding = session => ({ identity: session.definition.identity, token: session.token });
const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

function initialize(definition) {
  const session = new WorldSession(definition);
  const result = createDungeonEncounter(session, binding(session));
  assert.equal(result.ok, true, JSON.stringify(result.ok ? null : result));
  return { session, encounter: result.encounter };
}

for (const [index, vector] of vectors.entries()) {
  test(`restores the pinned K-W roster and affix vector for seed ${vector.identity.mapSeed}`, async t => {
    const world = await worlds[index];
    assert.equal(world.ok, true);
    assert.equal(world.digest, vector.digest);
    assert.equal(world.trace.rosterHash, vector.rosterHash);
    assert.equal(world.trace.encounterDrawCount, vector.encounterDrawCount);
    assert.equal(world.trace.anchorDrawCount, vector.anchorDrawCount);
    assert.deepEqual(world.definition.budget, vector.budget);
    const { session, encounter } = initialize(world.definition);
    const { actors, packs, token, nextSpawnId } = encounter;
    assert.equal(token, session.token);
    assert.equal(nextSpawnId, actors.size + 1);
    assert.equal(packs.size, world.definition.packAnchors.length);
    const picks = [...packs].map(([packId, pack]) => ({ packId, ...pack.affixes }));
    const affixHash = await digest(picks);
    assert.equal(affixHash, vector.affixHash);
    for (const { packId, seed, leader, escorts, draws } of vector.examples) {
      assert.deepEqual(packs.get(packId).affixes, { seed, leader, escorts, draws });
    }

    const byMember = new Map([...actors.values()].map(actor => [actor.memberId, actor]));
    const ids = [...byMember.keys()];
    assert.deepEqual(ids, [...ids].sort());
    assert.deepEqual([...actors.keys()], ids.map((_, index) => index + 1));
    for (const source of world.definition.packAnchors) {
      const pack = packs.get(source.packId);
      assert.deepEqual([pack.home, pack.homeRegionId, pack.clusterId, pack.rarity],
        [source.home, source.homeRegionId, source.clusterId, source.rarity]);
      assert.equal(pack.affixes.leader.length, { white: 0, blue: 1, amber: 2 }[source.rarity]);
      assert.ok(pack.affixes.leader.filter(id => ['spines', 'delayedMarks', 'snareLine'].includes(id)).length <= 1);
      assert.equal(new Set(pack.affixes.leader).size, pack.affixes.leader.length);
      assert.equal(!!pack.affixes.escorts, source.blueEscortPack);
      assert.equal(pack.affixes.draws, pack.affixes.leader.length + Number(source.blueEscortPack));
      assert.deepEqual(pack.memberIds, source.members.map(member => byMember.get(member.memberId).id));
      for (const member of source.members) {
        const actor = byMember.get(member.memberId);
        assert.deepEqual([actor.role, actor.rarity, actor.radius, actor.leader, actor.killWeight, actor.eliteUnits, actor.zone, actor.packId],
          [member.role, member.rarity, member.radius, member.leader, member.killWeight, member.eliteUnits, 'dungeon', source.packId]);
        assert.deepEqual(actor.spawn, { x: member.x, y: member.y });
        assert.deepEqual(actor.point, actor.spawn);
        assert.deepEqual(actor.home, pack.home);
        assert.deepEqual({ x: actor.spawn.x - actor.home.x, y: actor.spawn.y - actor.home.y }, member.offset);
        assert.ok(session.queries.canOccupy(actor.point, actor.radius, actor.zone));
        const role = { grunt: [60, 5, 100], archer: [45, 6, 90], volatile: [45, 10, 110], bulwark: [140, 9, 70] }[actor.role];
        const rarity = actor.leader ? { white: [3, 1.3], blue: [7, 1.6], amber: [15, 2] }[actor.rarity]
          : actor.rarity === 'blue' ? [2.5, 1.2] : [1, 1];
        const [hpDepth, damageDepth, hpAsc, damageAsc] = index === 0 ? [1, 1, 1, 1] : [2.10, 1.35, 1.60, 1.40];
        closeTo(actor.hp, role[0] * rarity[0] * hpDepth * hpAsc);
        closeTo(actor.damage, role[1] * rarity[1] * damageDepth * damageAsc);
        assert.equal(actor.hp, actor.maxHP);
        assert.equal(actor.moveSpeed, role[2]);
      }
    }
    assert.equal(actors.size, world.definition.packAnchors.reduce((sum, pack) => sum + pack.members.length, 0));
    assert.equal(await digest(world.definition), world.digest);
    t.diagnostic(JSON.stringify({ seed: vector.identity.mapSeed, depth: vector.identity.depth, ascension: vector.identity.ascension,
      packs: packs.size, actors: actors.size, nextSpawnId, budget: vector.budget, worldDigest: world.digest, affixHash,
      rosterHash: world.trace.rosterHash, draws: [world.trace.encounterDrawCount, world.trace.anchorDrawCount],
      actorHash: await digest([...actors.values()]) }));
  });
}

test('resets mutable actor state and preserves the roster across camera sizes and input order', async t => {
  const world = await worlds[0];
  const first = initialize(world.definition);
  const expected = await digest([...first.encounter.actors.values()]);
  const actor = first.encounter.actors.get(1);
  actor.hp -= 1;
  actor.point = { x: actor.point.x + 1, y: actor.point.y };
  assert.notDeepEqual(actor.point, actor.spawn);
  first.session.exit();
  const replay = await generateWorld(vectors[0].identity, []);
  assert.equal(replay.digest, world.digest);
  assert.deepEqual(replay.trace, world.trace);
  assert.equal(await digest(world.definition), world.digest);
  const viewports = [[320, 720, true], [390, 844, true], [844, 390, true], [1440, 1000, false]];
  for (const [width, height, touch] of viewports) {
    const { play } = fixtureLanes(width, height, touch, { top: 0, left: 0, right: 0, bottom: 0 });
    const camera = new WorldCamera(play, replay.definition.layout.entry);
    const { session, encounter } = initialize(replay.definition);
    assert.notEqual(session.token, first.session.token);
    for (const { point } of encounter.actors.values()) {
      const roundtrip = camera.screenToWorld(camera.worldToScreen(point));
      closeTo(roundtrip.x, point.x);
      closeTo(roundtrip.y, point.y);
    }
    assert.equal(await digest([...encounter.actors.values()]), expected);
  }
  const scrambled = { ...replay.definition, packAnchors: [...replay.definition.packAnchors].reverse()
    .map(pack => ({ ...pack, members: [...pack.members].reverse() })) };
  assert.equal(await digest([...initialize(scrambled).encounter.actors.values()]), expected);
  t.diagnostic(JSON.stringify({ viewports: viewports.map(([width, height]) => [width, height]), actorHash: expected }));
});

test('applies stacked legal D01–D03 caps before affix and retains R09 depth multipliers', async t => {
  const identity = { ...vectors[1].identity, modifierSnapshotId: 'code-01-node-caps' };
  const mods = Array.from({ length: identity.depth }, (_, i) =>
    [['D01', 18], ['D02', 12], ['D03', 10]].map(([id, max]) => ({ id, depth: i + 1,
      numerator: max * (i < 2 ? 35 : i < 4 ? 55 : i < 6 ? 80 : 100), denominator: 100 }))
  ).flat();
  const world = await generateWorld(identity, mods);
  assert.equal(world.ok, true);
  const { actors } = initialize(world.definition).encounter;
  const grunt = [...actors.values()].find(actor => actor.role === 'grunt' && actor.rarity === 'white' && !actor.leader);
  closeTo(grunt.maxHP, 352.8);
  closeTo(grunt.damage, 13.23);
  closeTo(grunt.moveSpeed, 125);
  const profile = { kind: 'monster', hp: 60, damage: 5 };
  closeTo(scaleDungeonEnemy(profile, 3, 0).hp, 60 * 1.16);
  closeTo(scaleDungeonEnemy(profile, 7, 0).damage, 5 * 1.25);
  closeTo(scaleDungeonEnemy(profile, 8, 0).damage, 5 * 1.30);
  t.diagnostic(JSON.stringify({ identity, mods: world.definition.modifiers, memberId: grunt.memberId,
    hp: grunt.maxHP, damage: grunt.damage, speed: grunt.moveSpeed, worldDigest: world.digest }));
});

test('rejects stale sessions, wrong identities and malformed initial rosters without publishing actors', async () => {
  const { definition } = await worlds[0];
  const previous = new WorldSession(definition);
  previous.exit();
  const session = new WorldSession(definition);
  assert.deepEqual(createDungeonEncounter(previous, binding(previous)), { ok: false, reason: 'NOT_PLAYING' });
  assert.deepEqual(createDungeonEncounter(session, binding(previous)), { ok: false, reason: 'WRONG_SESSION' });
  assert.deepEqual(createDungeonEncounter(session, { ...binding(session), identity: { ...definition.identity, mapSeed: 1 } }),
    { ok: false, reason: 'WRONG_SESSION' });

  const [pack, ...rest] = definition.packAnchors;
  const [leader, escort, ...members] = pack.members;
  const moved = ({ x, y }) => ({ ...escort, x, y, offset: { x: x - pack.home.x, y: y - pack.home.y } });
  const cases = [
    [{ ...definition, packAnchors: [pack, pack, ...rest] }, 'DUPLICATE_ID'],
    [{ ...definition, budget: { ...definition.budget, totalKill: definition.budget.totalKill - 1 } }, 'INVALID_BUDGET'],
    ...[
      [{ ...escort, memberId: leader.memberId }, 'DUPLICATE_ID'],
      [{ ...escort, offset: undefined }, 'INVALID_MEMBER'],
      [moved({ x: 0, y: 0 }), 'INVALID_OCCUPANCY'],
      [moved(leader), 'INVALID_OCCUPANCY'],
      [moved(definition.layout.boss), 'INVALID_OCCUPANCY'],
    ].map(([edited, reason]) => [{ ...definition, packAnchors: [{ ...pack, members: [leader, edited, ...members] }, ...rest] }, reason]),
  ];
  for (const [candidate, reason] of cases) {
    const attempt = new WorldSession(candidate);
    const result = createDungeonEncounter(attempt, binding(attempt));
    assert.equal(result.ok, false);
    assert.equal(result.reason, reason);
    assert.equal(result.encounter, undefined);
    assert.equal(attempt.gate, 'locked');
    assert.equal(attempt.queries.maskVersion, 0);
  }
  assert.equal(createDungeonEncounter(session, binding(session)).ok, true);
});

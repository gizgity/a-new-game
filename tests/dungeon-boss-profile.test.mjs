import assert from 'node:assert/strict';
import test from 'node:test';
import { BossMarkers, isBossProfileImplemented } from '../.test-build/dungeon/bossProfile.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
  ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
const world = await generateWorld(identity, []);
assert.ok(world.ok);

function rig(profile) {
  const session = new WorldSession(world.definition);
  const binding = { token: session.token, identity: world.definition.identity };
  const made = createDungeonEncounter(session, binding);
  assert.ok(made.ok);
  const node = resolveDungeonNodeStats(world.definition.modifiers);
  const combat = profile ? new DungeonPackCombat(made.encounter, session.queries, node, profile)
    : new DungeonPackCombat(made.encounter, session.queries, node);
  const entry = { ...binding, requestId: 'r1', tick: 5, bossSpawnId: made.encounter.nextSpawnId,
    maskVersion: session.queries.maskVersion, layout: world.definition.layout };
  return { combat, entry };
}

test('Warden is the default profile and prepares as before', () => {
  const { combat, entry } = rig();
  assert.equal(combat.profileId, 'warden');
  assert.ok(combat.prepareBoss(entry));
  assert.ok(isBossProfileId_ok());
});
const isBossProfileId_ok = () => isBossProfileImplemented('warden') && isBossProfileImplemented('archer') && isBossProfileImplemented('binder') && isBossProfileImplemented('regent');

test('unknown profile fails construction; every known profile prepares at entry', () => {
  assert.throws(() => rig('nope'), RangeError);
  for (const id of ['warden', 'archer', 'binder', 'regent']) {
    const { combat, entry } = rig(id);
    assert.ok(combat.prepareBoss(entry), id);
  }
});

test('preflight rejects bad token, mask version and spawn ID before any state change', () => {
  const { combat, entry } = rig('warden');
  assert.equal(combat.prepareBoss({ ...entry, token: 'other' }), null);
  assert.equal(combat.prepareBoss({ ...entry, maskVersion: entry.maskVersion + 1 }), null);
  assert.equal(combat.prepareBoss({ ...entry, bossSpawnId: 0 }), null);
  assert.equal(combat.prepareBoss({ ...entry, bossSpawnId: 1.5 }), null);
  assert.equal(combat.prepareBoss({ ...entry, identity: { ...entry.identity, depth: 2 } }), null);
  assert.ok(combat.prepareBoss(entry));
});

test('BossMarkers are token-owned and clear on cleanup', () => {
  const markers = new BossMarkers('t', 7);
  const marker = { point: { x: 1, y: 2 } };
  assert.equal(markers.put('other', 0, marker), false);
  assert.equal(markers.put('t', -1, marker), false);
  assert.ok(markers.put('t', 0, marker));
  assert.equal(markers.key(0), JSON.stringify(['t', 7, 0]));
  assert.equal(markers.get('other', 0), undefined);
  assert.equal(markers.get('t', 0), marker);
  assert.equal(markers.remove('other', 0), false);
  markers.put('t', 1, marker);
  markers.clear();
  assert.equal(markers.size, 0);
});

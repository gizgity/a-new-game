import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonFixtureRun } from '../.test-build/dungeon/fixtureRun.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3',
  modifierSnapshotId: 'p3-injected-b01-b05', depth: 1, ascension: 0 };
const mods = [{ id: 'B01', depth: 1, numerator: 7, denominator: 2 }, { id: 'B05', depth: 1, numerator: 7, denominator: 2 }];
const { ok, definition } = await generateWorld(identity, mods);
assert.equal(ok, true);

function enter(failBossClaim = false, scenario = null) {
  const session = new WorldSession(definition);
  let sequence = 0;
  const header = () => ({ identity, token: session.token, sequence: ++sequence });
  const run = new DungeonFixtureRun(session, header, 42, scenario, failBossClaim);
  run.syncGate(true);
  return { session, run, header };
}

function rewardCommand(run, session, selectedId) {
  const { build, runId, nodeId, pending } = run.state;
  return { token: session.token, runId, nodeId, expectedBuildRev: build.buildRev, window: run.draftWindow,
    claimId: pending.claimId, selectedId };
}

function receiveMid(run, session) {
  assert.equal(run.injectMilestone('mid', true), true);
  assert.equal(session.eligible, true);
  assert.equal(session.gate, 'locked');
  assert.ok(run.state.pending);
  assert.equal(run.openDraft(), true);
  session.setPlaying(false);
  const pending = run.state.pending;
  assert.equal(run.closeDraft(), true);
  session.setPlaying(true);
  run.syncGate(true);
  assert.equal(session.gate, 'locked');
  assert.equal(run.openDraft(), true);
  session.setPlaying(false);
  assert.equal(run.state.pending, pending);
  const choice = run.state.pending.offers.find(id => id.startsWith('P'));
  run.claim(rewardCommand(run, session, choice));
  assert.equal(run.state.pending, null);
  assert.equal(session.gate, 'locked');
  assert.equal(run.closeDraft(), true);
  session.setPlaying(true);
  run.syncGate(true);
  assert.equal(session.gate, 'open');
}

test('Fixture injects enough progress while mid pending locks the real world gate; claim frees it on resume', () => {
  const { run, session } = enter();
  const initial = run.state.build;
  assert.equal(session.gate, 'locked');
  assert.equal(run.slotStats('main').timing.id, 'A1');
  assert.ok(Math.abs(run.slotStats('main').damage - 80.33) < 1e-8);
  assert.equal(run.slotStats('sub2'), null);
  assert.ok(Math.abs(run.nodeStats.maxHP - 103.5) < 1e-8);
  receiveMid(run, session);
  assert.equal(run.state.build.copies.length, initial.copies.length + 1);
  assert.equal(run.state.build.buildRev, initial.buildRev + 1);
  assert.equal(run.inspect(true).progress.draftPending, false);
  assert.equal(run.inspect(true).injected.progress, true);
  const retry = enter();
  assert.notEqual(retry.session.token, session.token);
  assert.deepEqual(retry.run.state.build, initial);
  receiveMid(retry.run, retry.session);
  assert.deepEqual(retry.run.state, run.state);
});

test('Fixture Boss encounter exposes a fixed in-memory checkpoint and retries a failed claim once', () => {
  const { run, session, header } = enter(true);
  assert.equal(run.injectMilestone('boss', true), false);
  receiveMid(run, session);
  const { gate, entryHeading: heading } = definition.layout;
  const from = { x: gate.x - heading.x * 2, y: gate.y - heading.y * 2 };
  const to = { x: gate.x + heading.x * 2, y: gate.y + heading.y * 2 };
  const request = session.approach(from, to);
  assert.ok(request);
  assert.equal(session.resolveEntry(header(), request, true, to).ok, true);
  assert.equal(run.injectMilestone('boss', false), false);
  assert.equal(run.injectMilestone('boss', true), true);
  assert.equal(session.gate, 'cleared');
  const before = run.state;
  assert.deepEqual(run.inspect(true).checkpoint, before);
  run.openDraft();
  session.setPlaying(false);
  assert.equal(run.closeDraft(), false);
  const command = rewardCommand(run, session, 'A7');
  assert.ok(before.pending.offers.includes('A7'));
  run.claim(command);
  assert.equal(run.lastError, 'checkpoint-write');
  assert.equal(run.state, before);
  assert.deepEqual(run.inspect(true).checkpoint, before);
  run.claim(command);
  assert.equal(run.lastError, null);
  const claimed = run.state;
  assert.equal(claimed.pending, null);
  assert.equal(run.reserveAux(), 'A7');
  assert.deepEqual(run.inspect(true).checkpoint, claimed);
  run.claim(command);
  assert.equal(run.state, claimed);
  run.edit({ ...command, expectedBuildRev: claimed.build.buildRev, kind: 'equip', slotId: 'sub2', activeId: 'A7' });
  assert.equal(run.slotStats('sub2').timing.id, 'A7');
  assert.equal(run.state.build.buildRev, claimed.build.buildRev + 1);
  assert.deepEqual(run.inspect(true).checkpoint, run.state);
});

test('Existing skill cases use an explicitly injected build and still share node stats', () => {
  const { run } = enter(false, 'field');
  assert.equal(run.injectedBuild, true);
  assert.deepEqual(run.state.build.slots.map(slot => slot.activeId), ['A2', 'A6', 'A5']);
  assert.deepEqual(run.state.build.copies, []);
  assert.ok(Math.abs(run.slotStats('sub1').damage - 8.28) < 1e-8);
  assert.equal(enter(false, 'empty').run.slotStats('sub2'), null);
});

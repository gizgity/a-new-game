import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_ENTRY_CASES, checkBossEntry } from '../.test-build/dungeon/bossEntry.js';
import { BOSS_PROFILE_IDS } from '../.test-build/dungeon/bossProfile.js';
import { DungeonP2Run } from '../.test-build/dungeon/p2Run.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const idAt = depth => ({ worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth, ascension: 0,
  modifierSnapshotId: 'geometry-isolation-c00' });
const payload = (profile, over = {}) => ({ version: 1, identity: idAt(BOSS_ENTRY_CASES[profile].depth), modifiers: [], profile,
  previousProfile: BOSS_ENTRY_CASES[profile].previousProfile, injected: [], ...over });
const rect = { x: 0, y: 0, width: 10000, height: 10000 }, facing = { x: 0, y: 1 };

test('K-X payload v1: four representative cases are LEGAL, invalid ones are rejected before any scene', () => {
  for (const profile of BOSS_PROFILE_IDS) {
    const verdict = checkBossEntry(payload(profile, { injected: ['depth'] }));
    assert.equal(verdict.result, 'LEGAL', profile);
    assert.deepEqual(verdict.injected, ['depth']);
  }
  const reason = (profile, over) => checkBossEntry(payload(profile, over));
  assert.equal(reason('regent', { identity: idAt(1) }).reason, 'PROFILE_DEPTH');
  assert.equal(reason('warden', { identity: idAt(9) }).reason, 'PROFILE_DEPTH');
  assert.equal(reason('archer', { previousProfile: 'archer' }).reason, 'ADJACENT_REPEAT');
  assert.equal(reason('warden', { identity: idAt(1), previousProfile: 'warden' }).result, 'LEGAL');
  assert.equal(reason('archer', { modifiers: [{ id: 'D01', depth: 2, numerator: 1000, denominator: 1 }] }).reason, 'INVALID_MODS');
  assert.equal(reason('archer', { modifiers: [{ id: 'D01', depth: 2, numerator: 5, denominator: 1 }] }).reason, 'MODS_UNPROVEN');
  assert.equal(reason('archer', { identity: { ...idAt(2), mapSeed: 809 } }).reason, 'DATUM');
  assert.equal(reason('archer', { identity: { ...idAt(2), generatorVersion: 2 } }).reason, 'DATUM');
  assert.equal(reason('archer', { profile: 'nope' }).reason, 'INVALID_IDENTITY');
  assert.equal(reason('archer', { version: 2 }).reason, 'INVALID_IDENTITY');
  assert.equal(checkBossEntry(null).result, 'REJECTED');
});

async function sim(profile) {
  const identity = idAt(BOSS_ENTRY_CASES[profile].depth);
  const world = await generateWorld(identity, []);
  assert.ok(world.ok);
  const session = new WorldSession(world.definition);
  const binding = { token: session.token, identity };
  let sequence = 0, input = 0;
  const header = () => ({ ...binding, sequence: ++sequence });
  const run = new DungeonP2Run(session, header, 42, undefined, undefined, false, null, profile);
  const frame = props => ({ token: binding.token, sequence: ++input, move: { x: 0, y: 0 }, mainHeld: false, manualDirection: null,
    auto: false, aux: [], flask: false, dash: false, ...props });
  function contact(targets = [], damage = 5000, more = []) {
    const view = run.world(rect, facing);
    const action = run.progress.stepActions(run.combat, run.player, frame({}), view, run.skills.loadout);
    assert.ok(action);
    const emission = { kind: 'impact', shape: { kind: 'direct', targets }, source: 'A1', damage,
      cast: run.combat.resolver.nextCast(), emission: 0, owner: -1, side: 'player', zone: run.player.zone, origin: run.player.point };
    const outcome = run.progress.stepCombat(binding, run.combat, { token: session.token, tick: action.tick, playing: true,
      player: run.player, emissions: [emission, ...more], protection: action.protection }, run.auxiliary);
    assert.ok(outcome.ok, JSON.stringify(outcome));
    return outcome;
  }
  const command = selectedId => {
    const { runId, nodeId, pending, build } = run.state;
    return { token: session.token, runId, nodeId, claimId: pending.claimId, expectedBuildRev: build.buildRev, window: run.draftWindow, selectedId };
  };
  /** Injected gate progress, then the real mid reward and gate transition. */
  function openGate() {
    assert.equal(run.injectMainProgress(), true);
    contact();
    assert.equal(run.progressSnapshot().draftPending, true);
    assert.ok(run.openDraft());
    assert.ok(run.claim(command('P7')).ok);
    assert.ok(run.closeDraft());
    assert.equal(session.gate, 'open');
  }
  function enter() {
    openGate();
    const { approach, bossEntry } = session.definition.layout;
    run.player.point = approach;
    run.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
    const entry = contact();
    assert.ok(entry.entry);
    assert.equal(session.gate, 'engaged');
    return entry;
  }
  return { run, session, header, contact, enter, openGate, command };
}

test('Every profile enters from injected gate progress through the real gate and batch', async t => {
  for (const profile of BOSS_PROFILE_IDS) {
    const s = await sim(profile);
    assert.equal(s.run.inspect().profile, profile);
    const entry = s.enter();
    assert.equal(s.run.inspect().boss.profileRevision, entry.boss.profileRevision);
    if (profile !== 'warden') assert.equal(entry.boss[profile].profile, profile, profile);
    t.diagnostic(JSON.stringify({ case: 'enter', profile, injected: ['depth', 'previous', 'progress'], gate: entry.snapshot.gate }));
  }
});

test('Normal boss clear claims one reward in memory; final clear is terminal with no draft; stale retry changes nothing', async () => {
  for (const profile of BOSS_PROFILE_IDS) {
    const s = await sim(profile);
    const entry = s.enter();
    const final = BOSS_ENTRY_CASES[profile].depth === 9;
    const result = s.contact([entry.entry.bossSpawnId], 1e9);
    assert.ok(result.verdict, profile);
    const first = s.run.retryClear(s.header(), result.verdict.clearId);
    assert.ok(first.ok, profile + JSON.stringify(first));
    assert.equal(s.run.retryClear(s.header(), 'stale').reason, 'wrong-clear');
    const again = s.run.retryClear(s.header(), result.verdict.clearId);
    assert.ok(again.ok);
    assert.equal(again.changed, false);
    assert.equal(s.session.gate, 'cleared');
    if (final) {
      assert.equal(s.run.status, 'victory');
      assert.equal(s.run.inspect().checkpoint, null);
      assert.equal(s.run.draftWindow, null);
      assert.equal(s.run.state.pending, null);
    } else {
      assert.equal(s.run.status, 'postBoss');
      assert.equal(s.run.draftWindow, 'postBoss');
      assert.ok(s.run.state.pending);
      const choice = s.command(s.run.state.pending.offers[0]);
      const claimed = s.run.claim(choice);
      assert.ok(claimed.ok, profile + JSON.stringify(claimed));
      assert.equal(claimed.changed, true);
      const replay = s.run.claim(choice);
      assert.ok(replay.ok, profile);
      assert.equal(replay.changed, false);
      assert.ok(s.run.closeDraft());
      assert.equal(s.run.status, 'victory');
    }
  }
});

test('Defeat in the boss room never offers a reward and exit leaves no checkpoint', async () => {
  for (const profile of BOSS_PROFILE_IDS) {
    const s = await sim(profile);
    const entry = s.enter();
    s.run.player.hp = 1;
    const killer = { kind: 'impact', shape: { kind: 'direct', targets: [-1] }, source: 'boss-test', damage: 1e6,
      cast: s.run.combat.resolver.nextCast(), emission: 0, owner: entry.entry.bossSpawnId, side: 'enemy', zone: 'boss',
      origin: s.run.player.point };
    const result = s.contact([], 0, [killer]);
    assert.equal(result.verdict, null);
    assert.equal(s.run.status, 'defeat', profile);
    assert.equal(s.run.inspect().checkpoint, null);
    assert.equal(s.run.state.pending, null);
    s.run.exit();
    assert.equal(s.run.status, 'exited');
  }
});

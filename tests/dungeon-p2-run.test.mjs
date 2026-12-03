import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonP2Run } from '../.test-build/dungeon/p2Run.js';
import { triggerDungeonReward } from '../.test-build/dungeon/rewards.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
  ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
const world = await generateWorld(identity, []);
assert.ok(world.ok);
const rect = { x: 0, y: 0, width: 10000, height: 10000 }, idle = { x: 0, y: 0 }, facing = { x: 0, y: 1 };

function sim(prepare, trigger, review = false) {
  const session = new WorldSession(world.definition);
  const binding = { token: session.token, identity };
  let sequence = 0, input = 0;
  const header = () => ({ ...binding, sequence: ++sequence });
  const run = new DungeonP2Run(session, header, 42, prepare, trigger, review);
  const frame = props => ({ token: binding.token, sequence: ++input, move: idle,
    mainHeld: false, manualDirection: null, auto: false, aux: [], flask: false, dash: false, ...props });
  const step = props => run.step(frame(props), run.world(rect, facing));

  // These three negative-case probes inject explicit contacts after normal K-A input and use the actual ledger and gate.
  function contact(targets = [], damage = 5000, props = {}, more = []) {
    const view = run.world(rect, facing);
    const action = run.progress.stepActions(run.combat, run.player, frame(props), view, run.skills.loadout);
    assert.ok(action);
    const emission = { kind: 'impact', shape: { kind: 'direct', targets }, source: 'A1', damage,
      cast: run.combat.resolver.nextCast(), emission: 0, owner: -1, side: 'player', zone: run.player.zone, origin: run.player.point };
    const outcome = run.progress.stepCombat(binding, run.combat, { token: session.token, tick: action.tick, playing: true,
      player: run.player, emissions: [emission, ...more], protection: action.protection }, run.auxiliary);
    assert.ok(outcome.ok);
    return outcome;
  }
  const command = selectedId => {
    const { runId, nodeId, pending, build } = run.state;
    return { token: session.token, runId, nodeId, claimId: pending.claimId, expectedBuildRev: build.buildRev,
      window: run.draftWindow, selectedId };
  };
  function openBoss() {
    contact([...run.encounter.actors.keys()]);
    assert.ok(run.openDraft());
    assert.ok(run.claim(command('P7')).ok);
    assert.ok(run.closeDraft());
    const { approach, bossEntry } = session.definition.layout;
    run.player.point = approach;
    run.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
    const entry = contact();
    assert.ok(entry.entry);
    return entry.entry.bossSpawnId;
  }
  function settle() {
    const id = openBoss();
    run.player.hp = 9;
    const result = contact([id], 5000, { flask: true });
    assert.ok(result.verdict);
    assert.equal(run.progressSnapshot().hp, 44);
    assert.equal(run.progressSnapshot().charge, 60);
    return result.verdict;
  }
  return { run, step, frame, contact, openBoss, settle, command, session, binding, header };
}

test('P2 VFX review owns all twelve skills and equips only while a review run is paused', () => {
  const regular = sim().run;
  const review = sim(undefined, undefined, true).run;
  assert.deepEqual(regular.state.build.ownedActives, ['A1', 'A5']);
  assert.deepEqual(review.state.build.ownedActives, ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12']);
  const equip = (run, slotId, activeId, expectedBuildRev = run.state.build.buildRev) => run.edit({
    token: run.progressSnapshot().token, runId: run.state.runId, nodeId: run.state.nodeId,
    window: 'prepare', expectedBuildRev, kind: 'equip', slotId, activeId,
  });
  assert.equal(equip(review, 'main', 'A4').reason, 'wrong-window');
  regular.setPlaying(false);
  review.setPlaying(false);
  assert.equal(regular.buildWindow, null);
  assert.equal(review.buildWindow, 'prepare');
  assert.equal(equip(regular, 'main', 'A4').reason, 'wrong-window');
  assert.equal(equip(review, 'main', 'A6').reason, 'wrong-role');
  assert.ok(equip(review, 'main', 'A4').ok);
  assert.equal(equip(review, 'sub1', 'A8', 0).reason, 'stale-revision');
  assert.ok(equip(review, 'sub1', 'A8').ok);
  review.setPlaying(true);
  assert.equal(review.buildWindow, null);
  assert.deepEqual([review.skills.loadout.main.id, ...review.skills.loadout.aux.map(skill => skill?.id)], ['A4', 'A8', 'A7']);
  assert.deepEqual(regular.state.build.ownedActives, ['A1', 'A5']);
});

test('P2 real starter, isolated reset, and pause on the action clock', t => {
  const a = sim();
  const b = sim();
  assert.notEqual(a.session.token, b.session.token);
  assert.deepEqual(a.run.state, b.run.state);
  assert.deepEqual(a.run.state.build.slots.map(slot => slot.activeId), ['A1', 'A5', null]);
  assert.equal(a.run.state.build.copies[0].supportId, 'P9');
  assert.equal(a.run.step(b.frame(), a.run.world(rect, facing)), null);
  a.step({ move: facing });
  a.run.setPlaying(false);
  const paused = a.run.inspect(), point = a.run.player.point;
  assert.equal(a.step({ move: facing, flask: true }), null);
  assert.deepEqual(a.run.inspect(), paused);
  assert.deepEqual(a.run.player.point, point);
  a.run.setPlaying(true);
  assert.equal(a.step({ move: facing }).snapshot.tick, paused.progress.tick + 1);
  a.run.exit();
  assert.equal(a.step(), null);
  assert.equal(b.run.progressSnapshot().tick, -1);
  t.diagnostic(JSON.stringify({ case: 'starter-pause', deck: b.run.state.build, pausedTick: paused.progress.tick, resetTick: -1 }));
});

test('Failed prepare and stale gate clear retain one staged offer; claim/edit are atomic and replay-safe', t => {
  let failRevision = 1, bossTriggers = 0;
  const prepared = [];
  const simRun = sim(checkpoint => {
    prepared.push(checkpoint);
    if (checkpoint.revision === failRevision) { failRevision = 0; throw Error('injected-prepare-error'); }
  }, (run, state, event) => {
    if (event.kind === 'boss') bossTriggers++;
    return triggerDungeonReward(run, state, event);
  });
  const { run, session, header, binding, settle, command } = simRun;
  const verdict = settle(), { clearId } = verdict;
  const before = run.progressSnapshot();
  assert.equal(run.retryClear(header(), 'wrong').reason, 'wrong-clear');
  assert.equal(run.retryClear({ ...header(), token: 'old' }, clearId).reason, 'wrong-session');
  assert.equal(run.retryClear(header(), clearId).reason, 'checkpoint-write');
  assert.equal(run.retryClear({ ...binding, sequence: 1 }, clearId).reason, 'STALE_SEQUENCE');
  assert.equal(run.status, 'settling');
  assert.equal(session.gate, 'engaged');
  assert.deepEqual(run.progressSnapshot(), before);
  assert.equal(run.state.pending, null);
  assert.equal(run.inspect().checkpoint, null);
  assert.equal(simRun.step({ flask: true }), null);
  assert.equal(bossTriggers, 1);
  assert.deepEqual(prepared[0], prepared[1]);
  const cleared = run.retryClear(header(), clearId);
  assert.ok(cleared.ok && cleared.changed);
  assert.deepEqual(prepared[2], prepared[0]);
  assert.equal(session.gate, 'cleared');
  assert.equal(run.progressSnapshot().phase, 'postBoss');
  assert.equal(run.player.hp, 100);
  assert.equal(run.progressSnapshot().charge, 100);
  assert.equal(run.progressSnapshot().flask.hot, null);
  assert.equal(run.combat.resolver.wardFor(-1), null);
  assert.equal(run.combat.actions.snapshot().dashCharges, 2);
  assert.deepEqual(run.combat.actions.snapshot().auxReady, cleared.checkpoint.resources.auxReady);
  assert.equal(run.closeDraft(), false);
  const select = command('A7');
  failRevision = 2;
  assert.equal(run.claim(select).reason, 'checkpoint-write');
  assert.deepEqual(run.inspect().checkpoint, cleared.checkpoint);
  const claimed = run.claim(select);
  assert.ok(claimed.ok && claimed.changed);
  assert.equal(run.inspect().checkpoint.revision, 2);
  const equip = { ...select, kind: 'equip', slotId: 'sub2', activeId: 'A7', expectedBuildRev: run.state.build.buildRev };
  failRevision = 3;
  assert.equal(run.edit(equip).reason, 'checkpoint-write');
  assert.equal(run.state.build.slots[2].activeId, null);
  assert.ok(run.edit(equip).ok);
  assert.equal(run.edit(equip).reason, 'stale-revision');
  assert.equal(run.state.build.slots[2].activeId, 'A7');
  assert.equal(run.inspect().checkpoint.revision, 3);
  assert.equal(run.retryClear(header(), clearId).checkpoint.revision, 3);
  assert.ok(run.closeDraft());
  assert.deepEqual(run.claim(select).receipt, claimed.receipt);
  assert.equal(run.claim({ ...select, selectedId: 'P9' }).reason, 'already-claimed');
  assert.equal(run.status, 'victory');
  const result = run.inspect();
  run.exit();
  assert.equal(run.retryClear(header(), clearId).reason, 'wrong-session');
  assert.equal(sim().run.claim(select).reason, 'wrong-session');
  t.diagnostic(JSON.stringify({ case: 'settlement-retry', injected: true, preClear: { hp: before.hp, charge: before.charge, gate: before.gate },
    prepares: prepared.map(cp => ({ revision: cp.revision, offers: cp.rewards.pending?.offers, claimId: cp.rewards.pending?.claimId })),
    rewardTriggers: bossTriggers, receipt: claimed.receipt, checkpoint: result.checkpoint }));
});

test('Boss trigger failure can retry the same input; simultaneous lethal hits never offer a reward', t => {
  let attempts = 0;
  const retried = sim(undefined, (run, state, event) => {
    if (event.kind === 'boss' && ++attempts === 1) return { ok: false, state, reason: 'empty-pool' };
    return triggerDungeonReward(run, state, event);
  });
  const verdict = retried.settle();
  assert.equal(retried.run.retryClear(retried.header(), verdict.clearId).reason, 'empty-pool');
  assert.equal(retried.run.inspect().checkpoint, null);
  assert.ok(retried.run.retryClear(retried.header(), verdict.clearId).ok);
  assert.equal(attempts, 2);

  const dead = sim(() => assert.fail('Defeat prepared a checkpoint'));
  const id = dead.openBoss(), { boss, gateEnds } = dead.session.definition.layout;
  assert.ok(gateEnds.length === 2);
  dead.run.player.point = { x: boss.x, y: boss.y - 3 * 32 };
  dead.run.player.hp = 12;
  const first = dead.step();
  const commit = first.boss.attack.commitTick;
  while (dead.run.progressSnapshot().tick + 1 < commit) dead.step();
  const result = dead.contact([id]);
  assert.equal(result.verdict, null);
  assert.equal(dead.run.status, 'defeat');
  assert.equal(result.batch.kills.length, 2);
  assert.equal(dead.run.inspect().checkpoint, null);
  assert.equal(dead.run.retryClear(dead.header(), 'x').reason, 'wrong-clear');
  assert.equal(dead.session.gate, 'engaged');
  t.diagnostic(JSON.stringify({ case: 'trigger-and-defeat', injected: true, retryAttempts: attempts,
    defeatTick: result.snapshot.tick, hits: result.batch.hits, gate: result.snapshot.gate }));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { editDungeonBuild } from '../.test-build/dungeon/build.js';
import { WorldRandom, freezeTree, streamSeed } from '../.test-build/dungeon/random.js';
import { claimDungeonReward, rollDungeonStarter, sampleDungeonOffers, triggerDungeonReward } from '../.test-build/dungeon/rewards.js';
import { supportsDungeonSkill } from '../.test-build/dungeon/skillStats.js';

const initial = freezeTree({ actives: ['A1', 'A2', 'A5', 'A7'], supports: ['P4', 'P7', 'P8', 'P9'] });
const full = freezeTree({
  actives: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
  supports: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9'],
});
const rewardRun = (catalog = initial) => ({ schemaVersion: 1, runId: 'expedition-1', rewardSeed: 42, catalog });
const starter = run => success(rollDungeonStarter(run)).build;
const entry = (run, build = starter(run), depth = 1) => freezeTree({
  runId: run.runId, nodeId: `n${depth}`, depth, build, pending: null, receipts: {},
});
const context = (state, window, token = 'session-1') => ({ token, window, runId: state.runId, nodeId: state.nodeId });
const mid = state => ({ runId: state.runId, nodeId: state.nodeId, kind: 'mid' });
const boss = (state, playerAlive = true) => ({ ...mid(state), kind: 'boss', playerAlive });
const panel = state => context(state, state.pending.kind === 'mid' ? 'draft' : 'postBoss');
const pick = (state, selectedId) => ({
  ...panel(state), expectedBuildRev: state.build.buildRev, claimId: state.pending.claimId, selectedId,
});
const reload = value => JSON.parse(JSON.stringify(value));

function success(result) {
  assert.equal(result.ok, true, result.reason);
  return result;
}

function reject(result, state, reason) {
  assert.deepEqual(result, { ok: false, state, reason });
  assert.equal(result.state, state);
}

function trace(name, data) {
  if (process.env.DUNGEON_REWARD_TRACE === '1') console.log('REWARD_TRACE ' + JSON.stringify({ name, data }));
}

test('Dungeon rewards match both locked seed 42 vectors independently of world RNG and catalog order', () => {
  for (const [catalog, starterIds, midIds, bossIds, midChoice] of [
    [initial, ['A1', 'A5', 'P9'], ['A7', 'P7', 'P4'], ['P9', 'P7', 'A7'], 'P7'],
    [full, ['A1', 'A6', 'P9'], ['P9', 'P5', 'A8'], ['A7', 'P4', 'P8'], 'P5'],
  ]) {
    const run = rewardRun(catalog);
    const start = entry(run);
    const { build } = start;
    const [mainId, subId, supportId] = starterIds;
    assert.deepEqual(build, {
      buildRev: 0, ownedActives: [mainId, subId], shards: 0,
      slots: [
        { slotId: 'main', activeId: mainId, level: 1 },
        { slotId: 'sub1', activeId: subId, level: 1 },
        { slotId: 'sub2', activeId: null, level: 1 },
      ],
      copies: [{ copyId: JSON.stringify([JSON.stringify([run.runId, 'starter']), supportId]),
        supportId, location: { slotId: 'main', socketIndex: 0 }, level: 1 }],
    });
    const world = new WorldRandom(streamSeed(run.rewardSeed, 'layout'));
    for (let i = 0; i < 30; i++) world.integer(0, 100);
    const reordered = rewardRun({ actives: [...catalog.actives].reverse(), supports: [...catalog.supports].reverse() });
    assert.deepEqual(starter(reordered), build);
    const { state: pendingMid } = success(triggerDungeonReward(run, start, mid(start)));
    assert.deepEqual(pendingMid.pending.offers, midIds);
    assert.deepEqual(success(triggerDungeonReward(reordered, start, mid(start))).pending, pendingMid.pending);
    const { state: claimed } = success(claimDungeonReward(pendingMid, panel(pendingMid), pick(pendingMid, midChoice)));
    const { pending, state: bossCheckpoint } = success(triggerDungeonReward(run, claimed, boss(claimed)));
    assert.deepEqual(pending.offers, bossIds);
    assert.deepEqual(bossCheckpoint.receipts, {});
    assert.equal(bossCheckpoint.build, claimed.build);
    trace('Seed 42', { catalog, starter: build, mid: pendingMid.pending, boss: pending });
  }
});

test('Dungeon reward run validates uint32 and baseline catalog before rolling', () => {
  const run = rewardRun();
  for (const bad of [
    { ...run, rewardSeed: -1 }, { ...run, rewardSeed: 0x100000000 }, { ...run, rewardSeed: 2.5 },
    { ...run, schemaVersion: 2 }, { ...run, runId: '' }, { ...run, catalog: null },
    rewardRun({ ...initial, actives: ['A2', 'A5', 'A7'] }),
    rewardRun({ ...initial, supports: ['P4', 'P7', 'P8'] }),
    rewardRun({ ...initial, actives: [...initial.actives, 'A1'] }),
    rewardRun({ ...initial, supports: [...initial.supports, 'P9'] }),
    rewardRun({ ...initial, actives: [...initial.actives, 'A0'] }),
    rewardRun({ ...initial, supports: [...initial.supports, 'toString'] }),
  ]) assert.deepEqual(rollDungeonStarter(bad), { ok: false, reason: 'invalid-reward-run' });
  for (const rewardSeed of [0, 0xffffffff]) {
    const build = starter({ ...run, rewardSeed });
    assert.ok(supportsDungeonSkill(build.slots[0].activeId, build.copies[0].supportId));
  }
  const state = entry(run);
  reject(triggerDungeonReward({ ...run, rewardSeed: -1 }, state, mid(state)), state, 'invalid-reward-run');
  reject(triggerDungeonReward(run, state, { ...mid(state), nodeId: 'n2' }), state, 'wrong-node');
  const malformedNode = { ...state, nodeId: 'bad/node' };
  reject(triggerDungeonReward(run, malformedNode, mid(malformedNode)), malformedNode, 'invalid-node');
  const missingBuild = { ...state, build: { ...state.build, ownedActives: [] } };
  // All catalog actives remain eligible, so a support-free sample fills from that pool.
  assert.ok(success(triggerDungeonReward(run, missingBuild, mid(missingBuild))).pending.offers.every(id => id.startsWith('A')));
});

test('Dungeon offer sampling shows actual pool sizes and fills with remaining support then active', () => {
  const sample = (actives, supports, preferAux = false) => sampleDungeonOffers(new WorldRandom(42), actives, supports, preferAux);
  const small = sample([], ['P8', 'P9']);
  assert.deepEqual([...small].sort(), ['P8', 'P9']);
  assert.deepEqual(sample([], []), []);
  assert.deepEqual([...sample(['A2', 'A3'], ['P9'])].sort(), ['A2', 'A3', 'P9']);
  assert.deepEqual([...sample(['A2'], ['P9'])].sort(), ['A2', 'P9']);
  assert.equal(sample([], ['P4', 'P7', 'P8', 'P9']).length, 3);
  const rows = [];
  for (let seed = 1; seed <= 32; seed++) {
    const ids = sampleDungeonOffers(new WorldRandom(streamSeed(seed, 'test')), ['A2', 'A7'], ['P4', 'P9'], true);
    assert.deepEqual([...ids].sort(), ['A7', 'P4', 'P9']);
    rows.push(ids);
  }
  assert.ok(new Set(rows.map(row => row.join(','))).size > 1);
  trace('Small pool and Boss 1 priority', { small, firstFourBoss1Samples: rows.slice(0, 4) });
});

test('Dungeon offers include support compatible with a reserve active and omit already-owned actives', () => {
  const run = rewardRun();
  const start = entry(run);
  const reserveBuild = { ...start.build, ownedActives: ['A1', 'A2', 'A5', 'A7'], slots: [
    { slotId: 'main', activeId: 'A2', level: 1 }, { slotId: 'sub1', activeId: 'A7', level: 1 },
    { slotId: 'sub2', activeId: null, level: 1 },
  ] };
  const reserveRun = { ...run, rewardSeed: 42 };
  const reserve = entry(reserveRun, reserveBuild);
  // Inspect multiple seeds so a compatible reserve-only type cannot disappear from the pool.
  const seen = new Set();
  for (let seed = 0; seed < 16; seed++) {
    const { pending } = success(triggerDungeonReward({ ...reserveRun, rewardSeed: seed }, reserve, mid(reserve)));
    assert.equal(new Set(pending.offers).size, 3);
    for (const id of pending.offers) seen.add(id);
  }
  assert.deepEqual([...seen].sort(), ['P4', 'P7', 'P8', 'P9']);
  assert.equal(supportsDungeonSkill('A2', 'P4') || supportsDungeonSkill('A7', 'P4'), false);
  assert.equal(supportsDungeonSkill('A1', 'P4'), true);

  const { state: pendingMid } = success(triggerDungeonReward(run, start, mid(start)));
  const { state: claimed } = success(claimDungeonReward(pendingMid, panel(pendingMid), pick(pendingMid, 'A7')));
  const { state: pendingBoss } = success(triggerDungeonReward(run, claimed, boss(claimed)));
  assert.ok(pendingBoss.pending.offers.every(id => id !== 'A7'));
  assert.equal(pendingBoss.build.slots[2].activeId, null);
  const equipped = success(editDungeonBuild(pendingBoss.build, panel(pendingBoss), {
    ...panel(pendingBoss), expectedBuildRev: pendingBoss.build.buildRev, kind: 'equip', slotId: 'sub2', activeId: 'A7',
  }));
  const updated = { ...pendingBoss, build: equipped.build };
  assert.equal(updated.build.slots[2].activeId, 'A7');
  assert.equal(success(triggerDungeonReward(run, updated, boss(updated))).pending, pendingBoss.pending);
  trace('Boss 1 with auxiliary already owned', { offers: pendingBoss.pending.offers, before: pendingBoss.build, after: updated.build });
});

test('Dungeon mid claim requires the current panel/identity/revision and retries return one receipt with the current build', () => {
  const run = rewardRun();
  const start = entry(run);
  const state = freezeTree(success(triggerDungeonReward(run, start, mid(start))).state);
  assert.ok(Object.isFrozen(state.pending.offers));
  assert.equal(success(triggerDungeonReward(run, state, mid(state))).state, state);
  reject(triggerDungeonReward(run, state, boss(state)), state, 'other-pending');
  const command = pick(state, 'P7');
  const opened = panel(state);
  const closed = context(state, null);
  reject(claimDungeonReward(state, closed, command), state, 'wrong-window');
  reject(claimDungeonReward(state, opened, { ...command, expectedBuildRev: 9 }), state, 'stale-revision');
  reject(claimDungeonReward(state, opened, { ...command, claimId: '["another claim"]' }), state, 'wrong-claim');
  reject(claimDungeonReward(state, opened, { ...command, selectedId: 'A8' }), state, 'not-offered');
  for (const fields of [{ token: 'old' }, { runId: 'other-run' }, { nodeId: 'n2' }]) {
    reject(claimDungeonReward(state, opened, { ...command, ...fields }), state, 'wrong-session');
  }

  const result = success(claimDungeonReward(state, opened, command));
  const after = result.state;
  assert.equal(result.changed, true);
  assert.equal(after.pending, null);
  assert.deepEqual(result.receipt, { claimId: command.claimId, selectedId: 'P7', resultBuildRev: 1 });
  assert.deepEqual(after.build.copies[1], { copyId: JSON.stringify([command.claimId, 'P7']), supportId: 'P7', location: 'bag', level: 1 });
  assert.equal(after.build.shards, state.build.shards + 1);
  assert.equal(after.build.slots, state.build.slots);
  const updated = { ...after, build: { ...after.build, buildRev: 2 } };
  const retry = success(claimDungeonReward(updated, closed, command));
  assert.deepEqual(retry, { ok: true, changed: false, state: updated, receipt: result.receipt });
  assert.equal(retry.state, updated);
  reject(claimDungeonReward(updated, closed, { ...command, selectedId: 'A7' }), updated, 'already-claimed');
  const repeated = success(triggerDungeonReward(run, updated, mid(updated)));
  assert.deepEqual([repeated.outcome, repeated.changed, repeated.receipt], ['claimed', false, result.receipt]);
  trace('Mid claim and retry', { pending: state.pending, newCopy: after.build.copies[1], receipt: result.receipt, retryBuildRev: retry.state.build.buildRev });
});

test('Dungeon mid reload rolls back to entry and replays exact offers under a new token', () => {
  const run = rewardRun();
  const start = entry(run);
  const savedEntry = reload(start);
  const { state } = success(triggerDungeonReward(run, start, mid(start)));
  const original = pick(state, 'P7');
  assert.equal(success(claimDungeonReward(state, panel(state), original)).state.build.copies.length, 2);

  const replay = success(triggerDungeonReward(run, savedEntry, mid(savedEntry))).state;
  assert.deepEqual(replay.pending, state.pending);
  assert.deepEqual(replay.receipts, {});
  assert.equal(replay.build.copies.length, 1);
  const newContext = context(replay, 'draft', 'session-2');
  reject(claimDungeonReward(replay, newContext, original), replay, 'wrong-session');
  assert.equal(success(claimDungeonReward(replay, newContext, { ...original, token: newContext.token })).state.build.copies.length, 2);
  trace('Mid entry reload', { original: state.pending, replay: replay.pending, copyCountBeforeClaim: replay.build.copies.length });
});

test('Dungeon Boss checkpoint round-trips pending and claim, preserving state on a failed write and rejecting late callbacks', () => {
  const run = rewardRun();
  const start = entry(run);
  const { state: pendingMid } = success(triggerDungeonReward(run, start, mid(start)));
  const { state: afterMid } = success(claimDungeonReward(pendingMid, panel(pendingMid), pick(pendingMid, 'P7')));
  let saved = JSON.stringify(afterMid);
  let live = afterMid;
  let writes = 0;
  // Simulate the owner's publish-after-persist contract in memory.
  const publish = (result, fail = false) => {
    if (!result.ok || !result.changed || fail) return;
    saved = JSON.stringify(result.state);
    live = result.state;
    writes++;
  };
  const triggerBoss = () => triggerDungeonReward(run, live, boss(live));
  publish(triggerBoss(), true);
  assert.equal(live, afterMid);
  assert.deepEqual(JSON.parse(saved), afterMid);
  publish(triggerBoss());
  publish(triggerBoss());
  assert.equal(writes, 1);
  const beforeReload = live;
  const oldCommand = pick(live, 'A7');
  live = JSON.parse(saved);
  assert.deepEqual(live, beforeReload);
  assert.deepEqual(live.pending.offers, ['P9', 'P7', 'A7']);
  assert.deepEqual(live.receipts, {});
  const opened = context(live, 'postBoss', 'session-2');
  reject(claimDungeonReward(live, opened, oldCommand), live, 'wrong-session');
  const command = { ...oldCommand, token: opened.token };
  reject(claimDungeonReward(live, context(live, 'draft', opened.token), command), live, 'wrong-window');
  const claim = () => claimDungeonReward(live, opened, command);
  const savedPending = saved;
  publish(success(claim()), true);
  assert.equal(saved, savedPending);
  assert.deepEqual(live, beforeReload);

  const accepted = success(claim());
  publish(accepted);
  publish(success(claim()));
  publish(triggerBoss());
  assert.equal(writes, 2);
  assert.deepEqual(live.build.ownedActives, ['A1', 'A5', 'A7']);
  assert.equal(live.build.slots[2].activeId, null);
  assert.deepEqual(JSON.parse(saved), live);
  reject(claimDungeonReward(live, opened, { ...command, selectedId: 'P9' }), live, 'already-claimed');
  const next = entry(run, live.build, 2);
  reject(claimDungeonReward(next, context(next, null, opened.token), command), next, 'wrong-session');
  reject(triggerDungeonReward(run, next, boss(live)), next, 'wrong-node');
  trace('Boss pending and claim checkpoint', { writes, restored: beforeReload, claimed: live, next: { nodeId: next.nodeId, build: next.build } });
});

test('Dungeon reward cadence produces 17 choices over nine depths with no final or simultaneous-defeat Boss offer', () => {
  const run = rewardRun();
  let build = starter(run);
  const results = [];
  for (let depth = 1; depth <= 9; depth++) {
    let state = entry(run, build, depth);
    const defeat = success(triggerDungeonReward(run, state, boss(state, false)));
    assert.deepEqual([defeat.outcome, defeat.reason, defeat.state], ['skipped', 'defeat', state]);
    for (const kind of ['mid', 'boss']) {
      const result = success(triggerDungeonReward(run, state, kind === 'mid' ? mid(state) : boss(state)));
      if (kind === 'boss' && depth === 9) {
        assert.deepEqual([result.outcome, result.reason, result.state], ['skipped', 'final-boss', state]);
        continue;
      }
      state = result.state;
      const selectedId = depth === 1 && kind === 'boss' ? 'A7' : result.pending.offers.find(id => id.startsWith('P'));
      state = success(claimDungeonReward(state, panel(state), pick(state, selectedId))).state;
      results.push(state.receipts[kind]);
    }
    build = state.build;
  }
  assert.equal(new Set(results.map(receipt => receipt.claimId)).size, 17);
  assert.equal(build.buildRev, 17);
  assert.equal(build.copies.length, 17);
  assert.equal(new Set(build.copies.map(copy => copy.copyId)).size, 17);
  assert.deepEqual(build.ownedActives, ['A1', 'A5', 'A7']);
  trace('Full reward cadence', { claims: results, copyCount: build.copies.length, finalBuildRev: build.buildRev });
});

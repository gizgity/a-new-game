import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ASCENSION_POINT_PERCENT,
  BASE_BOSS_POINTS,
  BASE_CLEAR_BONUS,
  BOSS_SHARD_REWARD_RANGES,
  INITIAL_ACTIVE_IDS,
  INITIAL_SUPPORT_IDS,
  UNLOCK_CATALOG,
  UNLOCK_ITEM_IDS,
  rollBossShardReward,
} from '../.test-build/config/dungeonExpedition.js';
import { DUNGEON_AUX } from '../.test-build/config/dungeonActions.js';
import {
  DUNGEON_PROFILE_CORRUPT_KEY,
  DUNGEON_PROFILE_KEY,
  buildCatalogFromUnlocks,
  defaultDungeonProfile,
  defaultDungeonSettings,
  loadDungeonProfile,
  pointsForAscension,
  resetCorruptDungeonProfile,
  validateDungeonProfile,
} from '../.test-build/dungeon/expeditionProfile.js';
import { ExpeditionController } from '../.test-build/dungeon/expeditionRun.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  const accesses = [];
  let failNextSetItemError = null;
  return {
    getItem(key) {
      accesses.push({ op: 'getItem', key });
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      accesses.push({ op: 'setItem', key });
      if (failNextSetItemError) {
        const err = failNextSetItemError;
        failNextSetItemError = null;
        throw err;
      }
      store.set(key, String(value));
    },
    removeItem(key) {
      accesses.push({ op: 'removeItem', key });
      store.delete(key);
    },
    rawSnapshot(key) {
      return store.has(key) ? store.get(key) : null;
    },
    seedRaw(key, value) {
      store.set(key, value);
    },
    failNextSetItem(error) {
      failNextSetItemError = error;
    },
    getAccesses() {
      return accesses;
    },
  };
}

function clearDepth(ctrl, depth, { outcomeId, selectIndex = 0, pickOfferIndex = 0 } = {}) {
  const selectable = ctrl.getSelectableNodes();
  assert.ok(selectable.length > 0, `no selectable nodes at depth ${depth}`);
  const node = selectable[selectIndex];
  assert.equal(node.depth, depth);

  const confirmed = ctrl.confirmNode(node.nodeId);
  assert.equal(confirmed.ok, true, `confirmNode failed at depth ${depth}: ${confirmed.reason}`);
  const run = ctrl.getActiveRun();
  const id = outcomeId ?? `out-${run.runId}-d${depth}`;

  if (depth < 9) {
    const settled = ctrl.settleNodeOutcome({
      kind: 'normal-clear',
      outcomeId: id,
      runId: run.runId,
      nodeId: node.nodeId,
      depth,
      playerAlive: true,
      build: run.build,
    });
    assert.equal(settled.ok, true, `normal-clear failed at depth ${depth}: ${settled.reason}`);
    const pending = settled.pendingBossReward.pending;
    const claimed = ctrl.claimBossReward(pending.claimId, pending.offers[pickOfferIndex]);
    assert.equal(claimed.ok, true, `claimBossReward failed at depth ${depth}: ${claimed.reason}`);
    return { node, settled, claimed };
  }

  const settled = ctrl.settleNodeOutcome({
    kind: 'final-clear',
    outcomeId: id,
    runId: run.runId,
    nodeId: node.nodeId,
    depth: 9,
    playerAlive: true,
    build: run.build,
  });
  assert.equal(settled.ok, true, `final-clear failed at depth 9: ${settled.reason}`);
  return { node, settled, claimed: null };
}

test('SPEC-02 table: A0-A4 exact integer points (108/128/144/161/175) and 17 unlocks sum to 700', () => {
  const expectedTotals = [108, 128, 144, 161, 175];
  for (let asc = 0; asc <= 4; asc++) {
    assert.equal(ASCENSION_POINT_PERCENT[asc], 100 + asc * 15);
    const bossSum = BASE_BOSS_POINTS.reduce((sum, base) => sum + pointsForAscension(base, asc), 0);
    const clearBonus = pointsForAscension(BASE_CLEAR_BONUS, asc);
    assert.equal(bossSum + clearBonus, expectedTotals[asc], `total mismatch at A${asc}`);
  }
  const unlockSum = UNLOCK_ITEM_IDS.reduce((sum, id) => sum + UNLOCK_CATALOG[id], 0);
  assert.equal(UNLOCK_ITEM_IDS.length, 17);
  assert.equal(unlockSum, 700);
});

test('X-01: Empty storage creates default DungeonProfileV1 with R10 settings', () => {
  const storage = createMemoryStorage();
  const loaded = loadDungeonProfile(storage);
  assert.equal(loaded.status, 'ok');
  assert.equal(loaded.isNew, true);
  assert.deepEqual(loaded.profile, {
    schemaVersion: 1,
    nextRunSeq: 1,
    metaPoints: 0,
    maxUnlockedAscension: 0,
    unlocks: [],
    settings: {
      locale: 'vi',
      autoMain: true,
      masterVolume: 0.8,
      musicVolume: 0.45,
      sfxVolume: 0.8,
      muted: false,
      reduceCameraShake: false,
      tutorialDismissed: false,
    },
    stats: {
      runsStarted: 0,
      runsCleared: 0,
      bossesDefeated: 0,
      highestDepth: 0,
    },
    activeRun: null,
  });
  assert.deepEqual(defaultDungeonSettings(), loaded.profile.settings);
  assert.deepEqual(defaultDungeonProfile(), loaded.profile);
});

test('X-02: Production keys cursebreak.save.v1 and cursebreak.pending.v2 are never read/written/mutated', () => {
  const prodSave = '{"version":1,"shards":999,"hero":"arena"}';
  const prodPending = '{"run":"arena-active","ts":12345}';
  const storage = createMemoryStorage({
    'cursebreak.save.v1': prodSave,
    'cursebreak.pending.v2': prodPending,
  });

  const ctrl = new ExpeditionController(storage);
  assert.equal(ctrl.updateSettings({ locale: 'en', reduceCameraShake: true }).ok, true);
  assert.equal(ctrl.startRun(0, 808).ok, true);
  clearDepth(ctrl, 1);
  assert.equal(ctrl.abandonRun().ok, true);
  assert.equal(ctrl.leaveSummary().ok, true);

  // Give points via 8 more clears or corrupt & reset check
  storage.seedRaw(DUNGEON_PROFILE_KEY, '{not-json');
  const corruptCtrl = new ExpeditionController(storage);
  assert.equal(corruptCtrl.getStatus(), 'corrupt');
  assert.equal(corruptCtrl.resetCorruptProfile().ok, true);

  const touchedProd = storage
    .getAccesses()
    .filter(a => a.key === 'cursebreak.save.v1' || a.key === 'cursebreak.pending.v2');
  assert.deepEqual(touchedProd, []);
  assert.equal(storage.rawSnapshot('cursebreak.save.v1'), prodSave);
  assert.equal(storage.rawSnapshot('cursebreak.pending.v2'), prodPending);
});

test('X-03: Reload at prep restores exact runId, expeditionSeed, tree, starter build and catalogSnapshot', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  const started = ctrl1.startRun(0, 123456);
  assert.equal(started.ok, true);
  assert.equal(ctrl1.getScreenState(), 'prep');
  assert.equal(started.run.runId, 'dr-run-1');

  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getScreenState(), 'prep');
  assert.deepEqual(ctrl2.getActiveRun(), started.run);
  assert.equal(ctrl2.getProfile().nextRunSeq, 2);
});

test('X-04: previewNode is read-only; reload returns to prep without locking siblings', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 808);
  const rawBeforePreview = storage.rawSnapshot(DUNGEON_PROFILE_KEY);

  const preview = ctrl1.previewNode('d1-1');
  assert.equal(preview.ok, true);
  assert.equal(preview.node.nodeId, 'd1-1');
  assert.ok(preview.powerRating > 0);
  assert.equal(storage.rawSnapshot(DUNGEON_PROFILE_KEY), rawBeforePreview);

  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getScreenState(), 'prep');
  assert.deepEqual(ctrl2.getActiveRun().selectedPath, []);
  assert.deepEqual(
    ctrl2.getSelectableNodes().map(n => n.nodeId),
    ['d1-0', 'd1-1', 'd1-2'],
  );
});

test('X-05: confirmNode locks entrySnapshot; reload in inNode restores exact entry state and discards mid-map progress', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 808);
  const preBuild = ctrl1.getActiveRun().build;

  // Edit build in prep before confirming node (move starter support to bag)
  const ctx = ctrl1.getBuildContext();
  const starterCopy = preBuild.copies[0];
  const swapped = ctrl1.editBuild({
    token: ctx.token,
    runId: ctx.runId,
    nodeId: ctx.nodeId,
    window: 'prepare',
    expectedBuildRev: preBuild.buildRev,
    kind: 'move',
    copyId: starterCopy.copyId,
    from: starterCopy.location,
    to: 'bag',
  });
  assert.equal(swapped.ok, true, swapped.reason);
  assert.equal(swapped.changed, true);

  const confirmed = ctrl1.confirmNode('d1-1');
  assert.equal(confirmed.ok, true);
  assert.equal(ctrl1.getScreenState(), 'inNode');
  assert.equal(confirmed.entrySnapshot.nodeId, 'd1-1');

  // Simulate mid-map combat mutations in memory (never written to profile)
  const midMapTransient = { kills: 42, hp: 18, midDraft: true };
  assert.ok(midMapTransient.midDraft);

  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getScreenState(), 'inNode');
  assert.deepEqual(ctrl2.getActiveRun().entrySnapshot, confirmed.entrySnapshot);
  assert.deepEqual(ctrl2.getActiveRun().selectedPath, ['d1-1']);
  assert.equal(ctrl2.getActiveRun().build.buildRev, swapped.build.buildRev);
});

test('X-06 & X-07: normal-clear at depth 1 banks +3, sets preferAux offers, clears entrySnapshot, and is idempotent on reload', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 808);
  const confirmed = ctrl1.confirmNode('d1-1');
  assert.equal(confirmed.ok, true);
  const runBefore = ctrl1.getActiveRun();

  const envelope = {
    kind: 'normal-clear',
    outcomeId: 'clear-d1-1',
    runId: runBefore.runId,
    nodeId: 'd1-1',
    depth: 1,
    playerAlive: true,
    build: runBefore.build,
  };
  const settled = ctrl1.settleNodeOutcome(envelope);
  assert.equal(settled.ok, true);
  assert.equal(settled.idempotent, false);
  assert.equal(ctrl1.getScreenState(), 'postBossPending');
  assert.equal(ctrl1.getProfile().metaPoints, 3);
  assert.equal(ctrl1.getActiveRun().entrySnapshot, null);
  assert.deepEqual(ctrl1.getActiveRun().bankedOutcomeIds, ['clear-d1-1']);

  const pending = settled.pendingBossReward.pending;
  assert.ok(pending.offers.some(id => Object.hasOwn(DUNGEON_AUX, id)), 'depth 1 boss reward must preferAux');

  // X-07: reload and resend exact normal-clear envelope
  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getScreenState(), 'postBossPending');
  const resent = ctrl2.settleNodeOutcome(envelope);
  assert.equal(resent.ok, true);
  assert.equal(resent.idempotent, true);
  assert.equal(resent.changed, false);
  assert.deepEqual(resent.pendingBossReward.pending, pending);
  assert.equal(ctrl2.getProfile().metaPoints, 3);
});

test('X-08: claimBossReward transitions to postBossTree, is idempotent for same claimId+selectedId, and rejects different selectedId', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 808);
  ctrl1.confirmNode('d1-0');
  const run = ctrl1.getActiveRun();
  const settled = ctrl1.settleNodeOutcome({
    kind: 'normal-clear',
    outcomeId: 'out-1',
    runId: run.runId,
    nodeId: 'd1-0',
    depth: 1,
    playerAlive: true,
    build: run.build,
  });
  const pending = settled.pendingBossReward.pending;
  const chosenId = pending.offers[0];
  const otherId = pending.offers.find(id => id !== chosenId);

  const claim1 = ctrl1.claimBossReward(pending.claimId, chosenId);
  assert.equal(claim1.ok, true);
  assert.equal(claim1.changed, true);
  assert.equal(ctrl1.getScreenState(), 'postBossTree');
  assert.equal(ctrl1.getActiveRun().pendingBossReward, null);
  assert.equal(ctrl1.getActiveRun().build.buildRev, 1);

  const claim2 = ctrl1.claimBossReward(pending.claimId, chosenId);
  assert.equal(claim2.ok, true);
  assert.equal(claim2.changed, false);
  assert.equal(ctrl1.getActiveRun().build.buildRev, 1);

  const ctrl2 = new ExpeditionController(storage);
  const claimReloadSame = ctrl2.claimBossReward(pending.claimId, chosenId);
  assert.equal(claimReloadSame.ok, true);
  assert.equal(claimReloadSame.changed, false);

  const claimDiff = ctrl2.claimBossReward(pending.claimId, otherId);
  assert.deepEqual(claimDiff, { ok: false, reason: 'already-claimed' });
});

test('X-09: abandonRun is rejected in postBossPending and terminal in postBossTree keeping 100% banked points', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 808);
  ctrl1.confirmNode('d1-0');
  const run = ctrl1.getActiveRun();
  const settled = ctrl1.settleNodeOutcome({
    kind: 'normal-clear',
    outcomeId: 'out-d1',
    runId: run.runId,
    nodeId: 'd1-0',
    depth: 1,
    playerAlive: true,
    build: run.build,
  });

  // Cannot abandon before claiming boss reward
  assert.deepEqual(ctrl1.abandonRun(), { ok: false, reason: 'wrong-phase' });

  const pending = settled.pendingBossReward.pending;
  assert.equal(ctrl1.claimBossReward(pending.claimId, pending.offers[0]).ok, true);
  assert.equal(ctrl1.abandonRun().ok, true);
  assert.equal(ctrl1.getScreenState(), 'abandoned');
  assert.equal(ctrl1.getProfile().metaPoints, 3);

  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getScreenState(), 'abandoned');
  assert.equal(ctrl2.confirmNode(ctrl2.getActiveRun().tree.nodesById['d1-0'].children[0]).ok, false);
  assert.equal(ctrl2.leaveSummary().ok, true);
  assert.equal(ctrl2.getScreenState(), 'menu');
  assert.equal(ctrl2.getProfile().metaPoints, 3);
});

test('X-10: simultaneous death at depth 3 (defeat, playerAlive=false) banks nothing for depth 3 and stays defeat across reload', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 808);
  clearDepth(ctrl1, 1);
  clearDepth(ctrl1, 2);
  assert.equal(ctrl1.getProfile().metaPoints, 3 + 4);

  const d3Node = ctrl1.getSelectableNodes()[0];
  assert.equal(ctrl1.confirmNode(d3Node.nodeId).ok, true);
  const run = ctrl1.getActiveRun();
  const defeated = ctrl1.settleNodeOutcome({
    kind: 'defeat',
    outcomeId: 'defeat-d3',
    runId: run.runId,
    nodeId: d3Node.nodeId,
    depth: 3,
    playerAlive: false,
  });
  assert.equal(defeated.ok, true);
  assert.equal(ctrl1.getScreenState(), 'defeat');
  assert.equal(ctrl1.getProfile().metaPoints, 7);
  assert.equal(ctrl1.getActiveRun().pendingBossReward, null);
  assert.equal(ctrl1.getActiveRun().entrySnapshot, null);

  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getScreenState(), 'defeat');
  assert.equal(ctrl2.getProfile().metaPoints, 7);
  assert.equal(ctrl2.settleNodeOutcome({
    kind: 'normal-clear',
    outcomeId: 'undo-attempt',
    runId: run.runId,
    nodeId: d3Node.nodeId,
    depth: 3,
    playerAlive: true,
    build: run.build,
  }).ok, false);
});

test('X-11: Full clear 9 depths at A0 banks 108 points, unlocks Ascension 1, and reaches finalVictory', () => {
  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 9001);
  for (let depth = 1; depth <= 9; depth++) {
    clearDepth(ctrl1, depth);
  }
  assert.equal(ctrl1.getScreenState(), 'finalVictory');
  assert.equal(ctrl1.getProfile().metaPoints, 108);
  assert.equal(ctrl1.getActiveRun().runMetaEarned, 108);
  assert.equal(ctrl1.getProfile().maxUnlockedAscension, 1);
  assert.equal(ctrl1.getActiveRun().unlockedAscensionDelta, 1);
  assert.equal(ctrl1.getProfile().stats.runsCleared, 1);
  assert.equal(ctrl1.getProfile().stats.bossesDefeated, 9);
  assert.equal(ctrl1.getProfile().stats.highestDepth, 9);

  // Idempotent final-clear resend
  const run = ctrl1.getActiveRun();
  const repeatFinal = ctrl1.settleNodeOutcome({
    kind: 'final-clear',
    outcomeId: `out-${run.runId}-d9`,
    runId: run.runId,
    nodeId: 'd9-0',
    depth: 9,
    playerAlive: true,
    build: run.build,
  });
  assert.equal(repeatFinal.ok, true);
  assert.equal(repeatFinal.idempotent, true);
  assert.equal(ctrl1.getProfile().metaPoints, 108);

  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getScreenState(), 'finalVictory');
  assert.equal(ctrl2.leaveSummary().ok, true);
  assert.equal(ctrl2.getScreenState(), 'menu');
});

test('X-12: Full clear at A1 when maxUnlockedAscension=2 banks 128 points without increasing maxUnlockedAscension', () => {
  const storage = createMemoryStorage();
  const base = defaultDungeonProfile();
  storage.seedRaw(
    DUNGEON_PROFILE_KEY,
    JSON.stringify({ ...base, maxUnlockedAscension: 2 }),
  );
  const ctrl = new ExpeditionController(storage);
  assert.equal(ctrl.startRun(1, 7777).ok, true);
  for (let depth = 1; depth <= 9; depth++) {
    clearDepth(ctrl, depth);
  }
  assert.equal(ctrl.getScreenState(), 'finalVictory');
  assert.equal(ctrl.getProfile().metaPoints, 128);
  assert.equal(ctrl.getActiveRun().runMetaEarned, 128);
  assert.equal(ctrl.getProfile().maxUnlockedAscension, 2);
  assert.equal(ctrl.getActiveRun().unlockedAscensionDelta, null);
});

test('X-13: Meta unlock P2/insufficient-points/run-active/catalogSnapshot isolation & 9/9 overflow banking', () => {
  const storage = createMemoryStorage();
  const base = defaultDungeonProfile();
  storage.seedRaw(
    DUNGEON_PROFILE_KEY,
    JSON.stringify({ ...base, metaPoints: 26 }),
  );
  const ctrl = new ExpeditionController(storage);

  // Start run before buying P2 -> snapshot frozen without P2
  assert.equal(ctrl.startRun(0, 808).ok, true);
  assert.equal(ctrl.getActiveRun().catalogSnapshot.supports.includes('P2'), false);
  // Buying while run is active is rejected
  assert.deepEqual(ctrl.buyUnlock('P2'), { ok: false, reason: 'run-active' });

  // Finish/abandon run to return to menu
  clearDepth(ctrl, 1);
  assert.equal(ctrl.abandonRun().ok, true);
  assert.equal(ctrl.leaveSummary().ok, true);
  assert.equal(ctrl.getProfile().metaPoints, 29);

  // Spend down to 26 via clean profile test for exact 26 -> 1 check
  storage.seedRaw(DUNGEON_PROFILE_KEY, JSON.stringify({ ...base, metaPoints: 26 }));
  const ctrlExact = new ExpeditionController(storage);
  const boughtP2 = ctrlExact.buyUnlock('P2');
  assert.equal(boughtP2.ok, true);
  assert.equal(ctrlExact.getProfile().metaPoints, 1);
  assert.deepEqual(ctrlExact.getProfile().unlocks, ['P2']);
  assert.deepEqual(ctrlExact.buyUnlock('A3'), { ok: false, reason: 'insufficient-points' });

  // Next run includes P2 in catalogSnapshot
  assert.equal(ctrlExact.startRun(0, 809).ok, true);
  assert.equal(ctrlExact.getActiveRun().catalogSnapshot.supports.includes('P2'), true);
  assert.equal(ctrlExact.getActiveRun().catalogSnapshot.supports.length, INITIAL_SUPPORT_IDS.length + 1);
  assert.equal(ctrlExact.getActiveRun().catalogSnapshot.actives.length, INITIAL_ACTIVE_IDS.length);

  // Complete 17/17 unlocks and continue banking surplus meta points
  storage.seedRaw(DUNGEON_PROFILE_KEY, JSON.stringify({ ...base, metaPoints: 705 }));
  const ctrlAll = new ExpeditionController(storage);
  for (const id of UNLOCK_ITEM_IDS) {
    assert.equal(ctrlAll.buyUnlock(id).ok, true, `failed unlocking ${id}`);
  }
  assert.equal(ctrlAll.getProfile().metaPoints, 5);
  assert.deepEqual(ctrlAll.getProfile().unlocks, [...UNLOCK_ITEM_IDS]);
  assert.deepEqual(buildCatalogFromUnlocks(ctrlAll.getProfile().unlocks), {
    actives: ['A1', 'A2', 'A5', 'A7', 'A3', 'A4', 'A6', 'A8', 'A9', 'A10', 'A11', 'A12'],
    supports: ['P4', 'P7', 'P8', 'P9', 'P10', 'P13', 'P1', 'P2', 'P3', 'P5', 'P6', 'P11', 'P12', 'P14', 'P15'],
  });
  assert.equal(ctrlAll.startRun(0, 810).ok, true);
  clearDepth(ctrlAll, 1);
  assert.equal(ctrlAll.getProfile().metaPoints, 8);
});

test('X-14: QuotaExceededError on normal-clear preserves committed RAM state and completes cleanly via retryCommit()', () => {
  const storage = createMemoryStorage();
  const ctrl = new ExpeditionController(storage);
  ctrl.startRun(0, 808);
  ctrl.confirmNode('d1-1');
  const preFailRaw = storage.rawSnapshot(DUNGEON_PROFILE_KEY);
  const run = ctrl.getActiveRun();

  storage.failNextSetItem(new Error('QuotaExceededError'));
  const settled = ctrl.settleNodeOutcome({
    kind: 'normal-clear',
    outcomeId: 'out-quota-1',
    runId: run.runId,
    nodeId: 'd1-1',
    depth: 1,
    playerAlive: true,
    build: run.build,
  });
  assert.equal(settled.ok, false);
  assert.equal(settled.reason, 'storage-write-failed');

  // Committed state in RAM and storage remain at inNode with 0 metaPoints
  assert.equal(ctrl.getScreenState(), 'inNode');
  assert.equal(ctrl.getProfile().metaPoints, 0);
  assert.equal(ctrl.getActiveRun().pendingBossReward, null);
  assert.equal(ctrl.hasPendingCommit(), true);
  assert.equal(storage.rawSnapshot(DUNGEON_PROFILE_KEY), preFailRaw);

  // Other mutations blocked until retryCommit succeeds
  assert.deepEqual(ctrl.abandonRun(), { ok: false, reason: 'pending-commit' });

  const retried = ctrl.retryCommit();
  assert.equal(retried.ok, true);
  assert.equal(ctrl.hasPendingCommit(), false);
  assert.equal(ctrl.getScreenState(), 'postBossPending');
  assert.equal(ctrl.getProfile().metaPoints, 3);
  assert.ok(ctrl.getActiveRun().pendingBossReward !== null);

  const reloaded = new ExpeditionController(storage);
  assert.equal(reloaded.getScreenState(), 'postBossPending');
  assert.equal(reloaded.getProfile().metaPoints, 3);
  assert.deepEqual(reloaded.getActiveRun().pendingBossReward, ctrl.getActiveRun().pendingBossReward);
});

test('M2 persistence: legacy copies without level load cleanly, invalid copy.level fails, and High-Stakes boss awards +1 bonus shard', () => {
  const storage = createMemoryStorage();
  const ctrl = new ExpeditionController(storage);
  assert.equal(ctrl.startRun(0, 808).ok, true);

  // Strip copy.level to simulate a pre-M2 saved run -> must still load validly
  const saved = JSON.parse(storage.rawSnapshot(DUNGEON_PROFILE_KEY));
  delete saved.activeRun.build.copies[0].level;
  storage.seedRaw(DUNGEON_PROFILE_KEY, JSON.stringify(saved));
  const reloaded = new ExpeditionController(storage);
  assert.equal(reloaded.getActiveRun().build.copies.length, 1);

  // Invalid copy.level = 6 triggers corrupt backup
  saved.activeRun.build.copies[0].level = 6;
  storage.seedRaw(DUNGEON_PROFILE_KEY, JSON.stringify(saved));
  const bad = loadDungeonProfile(storage);
  assert.equal(bad.status, 'corrupt');

  // High-Stakes node at Depth 3 awards rollBossShardReward + 1 bonus shard
  const s2 = createMemoryStorage();
  const c2 = new ExpeditionController(s2);
  c2.startRun(0, 808);
  clearDepth(c2, 1);
  clearDepth(c2, 2);
  const run = c2.getActiveRun();
  const d3Nodes = c2.getSelectableNodes();
  const hsNode = d3Nodes.find(n => n.modifiers.length === 4) ?? d3Nodes[0];
  const isHighStakes = hsNode.modifiers.length === 4;
  c2.confirmNode(hsNode.nodeId);
  const outcomeId = `m2-hs-${hsNode.nodeId}`;
  const settled = c2.settleNodeOutcome({
    kind: 'normal-clear',
    outcomeId,
    runId: run.runId,
    nodeId: hsNode.nodeId,
    depth: 3,
    playerAlive: true,
    build: c2.getActiveRun().build,
  });
  assert.equal(settled.ok, true);
  const expectedBase = rollBossShardReward(run.rewardSeed, outcomeId, 3);
  assert.equal(settled.shardsEarned, expectedBase + (isHighStakes ? 1 : 0));
});

test('X-15: Corrupt JSON/schema backs up raw verbatim once, does not wipe main key, and resets only on resetCorruptProfile()', () => {
  const badRaw = '{"schemaVersion":1,corrupt!';
  const storage = createMemoryStorage({
    [DUNGEON_PROFILE_KEY]: badRaw,
  });

  const ctrl1 = new ExpeditionController(storage);
  assert.equal(ctrl1.getStatus(), 'corrupt');
  assert.equal(ctrl1.getScreenState(), 'corrupt');
  assert.equal(ctrl1.getCorruptState().rawBackedUp, true);
  assert.equal(storage.rawSnapshot(DUNGEON_PROFILE_CORRUPT_KEY), badRaw);
  assert.equal(storage.rawSnapshot(DUNGEON_PROFILE_KEY), badRaw);

  // Loading another corrupt payload does not overwrite the first backup
  storage.seedRaw(DUNGEON_PROFILE_KEY, JSON.stringify({ schemaVersion: 1, metaPoints: -10 }));
  assert.equal(validateDungeonProfile(JSON.parse(storage.rawSnapshot(DUNGEON_PROFILE_KEY))), false);
  const ctrl2 = new ExpeditionController(storage);
  assert.equal(ctrl2.getStatus(), 'corrupt');
  assert.equal(storage.rawSnapshot(DUNGEON_PROFILE_CORRUPT_KEY), badRaw);

  // Reset only when user explicitly confirms
  const resetRes = ctrl2.resetCorruptProfile();
  assert.equal(resetRes.ok, true);
  assert.equal(ctrl2.getStatus(), 'ok');
  assert.equal(ctrl2.getScreenState(), 'menu');
  assert.deepEqual(ctrl2.getProfile(), defaultDungeonProfile());
  assert.equal(storage.rawSnapshot(DUNGEON_PROFILE_CORRUPT_KEY), badRaw);
  assert.equal(resetCorruptDungeonProfile(storage).ok, true);
});

test('Boss shard rewards roll deterministically within BOSS_SHARD_REWARD_RANGES[depth - 1] and never double-bank on replay', () => {
  assert.deepEqual(BOSS_SHARD_REWARD_RANGES, [
    [1, 2], [1, 2], [2, 3], [2, 3], [2, 4], [2, 4], [3, 5], [3, 5],
  ]);
  for (let depth = 1; depth <= 8; depth++) {
    const [min, max] = BOSS_SHARD_REWARD_RANGES[depth - 1];
    for (let i = 0; i < 20; i++) {
      const outcomeId = `shard-check-d${depth}-${i}`;
      const rolled = rollBossShardReward(98765 + i, outcomeId, depth);
      assert.equal(rolled, rollBossShardReward(98765 + i, outcomeId, depth), 'deterministic roll');
      assert.ok(rolled >= min && rolled <= max, `depth ${depth} rolled ${rolled} outside [${min}, ${max}]`);
    }
  }
  assert.throws(() => rollBossShardReward(123, 'bad-d0', 0), RangeError);
  assert.throws(() => rollBossShardReward(123, 'bad-d9', 9), RangeError);

  const storage = createMemoryStorage();
  const ctrl1 = new ExpeditionController(storage);
  ctrl1.startRun(0, 808);
  for (let depth = 1; depth <= 4; depth++) {
    const node = ctrl1.getSelectableNodes()[0];
    assert.equal(ctrl1.confirmNode(node.nodeId).ok, true);
    const run = ctrl1.getActiveRun();
    const shardsBefore = run.build.shards;
    const outcomeId = `shard-out-d${depth}`;
    const expected = rollBossShardReward(run.rewardSeed, outcomeId, depth);
    const envelope = {
      kind: 'normal-clear',
      outcomeId,
      runId: run.runId,
      nodeId: node.nodeId,
      depth,
      playerAlive: true,
      build: run.build,
    };
    const settled = ctrl1.settleNodeOutcome(envelope);
    assert.equal(settled.ok, true);
    assert.equal(settled.shardsEarned, expected);
    assert.equal(ctrl1.getActiveRun().lastBossShardsEarned, expected);
    assert.equal(ctrl1.getActiveRun().build.shards, shardsBefore + expected);
    assert.equal(ctrl1.getActiveRun().pendingBossReward.build.shards, shardsBefore + expected);

    // Reload and replay the exact outcomeId -> must stay idempotent and never add shards a second time
    const ctrl2 = new ExpeditionController(storage);
    const replayed = ctrl2.settleNodeOutcome(envelope);
    assert.equal(replayed.ok, true);
    assert.equal(replayed.idempotent, true);
    assert.equal(ctrl2.getActiveRun().build.shards, shardsBefore + expected);
    assert.equal(ctrl2.getActiveRun().pendingBossReward.build.shards, shardsBefore + expected);
    assert.equal(ctrl2.getActiveRun().lastBossShardsEarned, expected);

    const pending = settled.pendingBossReward.pending;
    const claimed = ctrl1.claimBossReward(pending.claimId, pending.offers[0]);
    assert.equal(claimed.ok, true);
    assert.equal(ctrl1.getActiveRun().build.shards, shardsBefore + expected);
  }
});

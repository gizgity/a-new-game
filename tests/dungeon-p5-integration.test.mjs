import assert from 'node:assert/strict';
import test from 'node:test';
import { checkBossEntry } from '../.test-build/dungeon/bossEntry.js';
import {
  computeAdaptivePowerScale,
  computeCombatPower,
} from '../.test-build/dungeon/expeditionPower.js';
import {
  DUNGEON_PROFILE_KEY,
} from '../.test-build/dungeon/expeditionProfile.js';
import { ExpeditionController } from '../.test-build/dungeon/expeditionRun.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { DungeonP2Run } from '../.test-build/dungeon/p2Run.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => {
      store.set(key, String(val));
    },
    removeItem: key => {
      store.delete(key);
    },
    rawSnapshot: key => (store.get(key) ?? null),
    keys: () => [...store.keys()],
  };
}

const rect = { x: 0, y: 0, width: 10000, height: 10000 };
const idle = { x: 0, y: 0 };
const facing = { x: 0, y: 1 };

function makeNodeCombatHarness(worldDef, profileId, rewardSeed, expedition) {
  const session = new WorldSession(worldDef);
  const binding = { token: session.token, identity: worldDef.identity };
  let sequence = 0;
  let inputSeq = 0;
  const header = () => ({ ...binding, sequence: ++sequence });
  const run = new DungeonP2Run(
    session,
    header,
    rewardSeed,
    undefined,
    undefined,
    false,
    null,
    profileId,
    expedition,
  );
  const frame = props => ({
    token: binding.token,
    sequence: ++inputSeq,
    move: idle,
    mainHeld: false,
    manualDirection: null,
    auto: false,
    aux: [],
    flask: false,
    dash: false,
    ...props,
  });
  const step = (props = {}) => run.step(frame(props), run.world(rect, facing));
  function contact(targets = [], damage = 50000, props = {}) {
    const view = run.world(rect, facing);
    const action = run.progress.stepActions(run.combat, run.player, frame(props), view, run.skills.loadout);
    assert.ok(action);
    const emission = {
      kind: 'impact',
      shape: { kind: 'direct', targets },
      source: run.state.build.slots[0].activeId,
      damage,
      cast: run.combat.resolver.nextCast(),
      emission: 0,
      owner: -1,
      side: 'player',
      zone: run.player.zone,
      origin: run.player.point,
    };
    const outcome = run.progress.stepCombat(
      binding,
      run.combat,
      {
        token: session.token,
        tick: action.tick,
        playing: true,
        player: run.player,
        emissions: [emission],
        protection: action.protection,
      },
      run.auxiliary,
    );
    assert.ok(outcome.ok);
    if (outcome.verdict) {
      assert.ok(run.retryClear(header(), outcome.verdict.clearId).ok);
    }
    return outcome;
  }
  function clearNodeAndBoss() {
    // Kill dungeon packs to satisfy K-W gate progress + mid reward
    contact([...run.encounter.actors.keys()]);
    if (run.state.pending?.kind === 'mid') {
      assert.ok(run.openDraft());
      const { runId, nodeId, pending, build } = run.state;
      assert.ok(
        run.claim({
          token: session.token,
          runId,
          nodeId,
          claimId: pending.claimId,
          expectedBuildRev: build.buildRev,
          window: 'draft',
          selectedId: pending.offers[0],
        }).ok,
      );
      assert.ok(run.closeDraft());
    }
    // Cross boss gate
    const { approach, bossEntry } = session.definition.layout;
    run.player.point = approach;
    run.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
    const entry = contact();
    assert.ok(entry.entry);
    // Kill boss cleanly
    const bossResult = contact([entry.entry.bossSpawnId], 500000);
    assert.ok(bossResult.verdict);
    return run.nodeOutcome();
  }
  return { session, run, header, binding, frame, step, contact, clearNodeAndBoss };
}

test('DR-P5 integration: full 9-depth expedition loop carries build, catalog, mods, Ascension and unlocks cleanly', async () => {
  const storage = createMemoryStorage({
    'cursebreak.save.v1': '{"arena":"untouched"}',
    'cursebreak.pending.v2': '{"arenaPending":"untouched"}',
  });
  let ctrl = new ExpeditionController(storage);
  assert.equal(ctrl.getScreenState(), 'menu');

  const started = ctrl.startRun(0, 123456);
  assert.ok(started.ok);
  assert.equal(ctrl.getScreenState(), 'prep');

  const visitedProfiles = [];
  for (let depth = 1; depth <= 9; depth++) {
    const selectable = ctrl.getSelectableNodes();
    assert.ok(selectable.length >= 1, `Expected selectable node at depth ${depth}`);
    const chosen = selectable[0];

    const preview = ctrl.previewNode(chosen.nodeId);
    assert.ok(preview.ok);

    const confirmed = ctrl.confirmNode(chosen.nodeId);
    assert.ok(confirmed.ok);
    const { entrySnapshot } = confirmed;
    assert.equal(entrySnapshot.depth, depth);
    visitedProfiles.push(entrySnapshot.bossProfile);

    const activeRun = ctrl.getActiveRun();
    const identity = {
      worldSpecVersion: 1,
      generatorVersion: 3,
      mapSeed: entrySnapshot.mapSeed,
      nodeId: entrySnapshot.nodeId,
      depth: entrySnapshot.depth,
      ascension: activeRun.ascension,
      modifierSnapshotId: entrySnapshot.modifierSnapshotId,
    };
    const legal = checkBossEntry({
      version: 1,
      identity,
      modifiers: entrySnapshot.modifiers,
      profile: entrySnapshot.bossProfile,
      previousProfile: entrySnapshot.previousBossProfile,
      injected: [],
    });
    assert.equal(legal.result, 'LEGAL');

    const world = await generateWorld(identity, entrySnapshot.modifiers);
    assert.ok(world.ok, `World generation failed at depth ${depth}`);

    const harness = makeNodeCombatHarness(world.definition, entrySnapshot.bossProfile, activeRun.rewardSeed, {
      runId: activeRun.runId,
      catalog: activeRun.catalogSnapshot,
      initialBuild: entrySnapshot.build,
      adaptiveScale: entrySnapshot.adaptiveScale,
    });
    assert.equal(harness.run.run.runId, activeRun.runId);
    assert.deepEqual(harness.run.state.build, entrySnapshot.build);
    assert.deepEqual(harness.run.adaptiveScale, entrySnapshot.adaptiveScale);

    const outcome = harness.clearNodeAndBoss();
    assert.ok(outcome);
    assert.equal(outcome.kind, depth === 9 ? 'final-clear' : 'normal-clear');
    assert.equal(outcome.depth, depth);
    assert.equal(outcome.playerAlive, true);
    harness.run.exit();

    const settled = ctrl.settleNodeOutcome(outcome);
    assert.ok(settled.ok);

    if (depth < 9) {
      assert.equal(ctrl.getScreenState(), 'postBossPending');
      // Verify reload during postBossPending preserves exact offers/claimId and never double-banks
      const metaBeforeReload = ctrl.getProfile().metaPoints;
      const pendingBeforeReload = structuredClone(ctrl.getActiveRun().pendingBossReward);
      ctrl = new ExpeditionController(storage);
      assert.equal(ctrl.getScreenState(), 'postBossPending');
      assert.deepEqual(ctrl.getActiveRun().pendingBossReward, pendingBeforeReload);
      const idempotent = ctrl.settleNodeOutcome(outcome);
      assert.ok(idempotent.ok && idempotent.idempotent);
      assert.equal(ctrl.getProfile().metaPoints, metaBeforeReload);

      const claimed = ctrl.claimBossReward(pendingBeforeReload.pending.claimId, pendingBeforeReload.pending.offers[0]);
      assert.ok(claimed.ok);
      assert.equal(ctrl.getScreenState(), 'postBossTree');

      // If depth === 1 and we got an aux skill offer, test equipping it into sub2 and carrying to depth 2
      const runAfterClaim = ctrl.getActiveRun();
      const extraAux = runAfterClaim.build.ownedActives.find(
        id => (id === 'A6' || id === 'A7' || id === 'A8') && !runAfterClaim.build.slots.some(s => s.activeId === id),
      );
      if (extraAux) {
        const edited = ctrl.editBuild({
          token: runAfterClaim.runId,
          runId: runAfterClaim.runId,
          nodeId: runAfterClaim.currentNodeId,
          window: 'postBoss',
          expectedBuildRev: runAfterClaim.build.buildRev,
          kind: 'equip',
          slotId: 'sub2',
          activeId: extraAux,
        });
        assert.ok(edited.ok && edited.changed);
      }
    } else {
      assert.equal(ctrl.getScreenState(), 'finalVictory');
    }
  }

  // Verify no adjacent normal boss repeats and depth 9 is regent
  for (let i = 1; i < 8; i++) {
    assert.notEqual(visitedProfiles[i], visitedProfiles[i - 1]);
  }
  assert.equal(visitedProfiles[8], 'regent');

  const finalProfile = ctrl.getProfile();
  assert.equal(finalProfile.metaPoints, 108);
  assert.equal(finalProfile.maxUnlockedAscension, 1);
  assert.equal(finalProfile.stats.runsCleared, 1);
  assert.equal(finalProfile.stats.bossesDefeated, 9);
  assert.equal(finalProfile.stats.highestDepth, 9);

  // Leave summary, buy an unlock, start Ascension 1 with frozen catalogSnapshot containing the unlock
  assert.ok(ctrl.leaveSummary().ok);
  assert.equal(ctrl.getScreenState(), 'menu');
  assert.ok(ctrl.buyUnlock('A3').ok);
  const asc1Run = ctrl.startRun(1, 654321);
  assert.ok(asc1Run.ok);
  assert.ok(asc1Run.run.catalogSnapshot.actives.includes('A3'));
  assert.equal(asc1Run.run.ascension, 1);

  // Arena production keys untouched
  assert.equal(storage.rawSnapshot('cursebreak.save.v1'), '{"arena":"untouched"}');
  assert.equal(storage.rawSnapshot('cursebreak.pending.v2'), '{"arenaPending":"untouched"}');
  assert.ok(storage.rawSnapshot(DUNGEON_PROFILE_KEY));
});

test('DR-P5 integration: AdaptivePowerScale scales monster & boss HP/damage without altering boss timings/radius', async () => {
  const identity = {
    worldSpecVersion: 1,
    generatorVersion: 3,
    mapSeed: 808,
    nodeId: 'd5-0',
    depth: 5,
    ascension: 2,
    modifierSnapshotId: 'adaptive-check',
  };
  const mods = [
    { id: 'B01', depth: 5, numerator: 12, denominator: 1 },
    { id: 'B02', depth: 5, numerator: 8, denominator: 1 },
    { id: 'B05', depth: 5, numerator: 9, denominator: 1 },
    { id: 'B09', depth: 5, numerator: 1, denominator: 1 },
  ];
  const world = await generateWorld(identity, mods);
  assert.ok(world.ok);

  const strongBuild = {
    buildRev: 4,
    ownedActives: ['A1', 'A2', 'A5', 'A8'],
    copies: [
      { copyId: 'c1', supportId: 'P1', location: { slotId: 'main', socketIndex: 0 } },
      { copyId: 'c2', supportId: 'P5', location: { slotId: 'main', socketIndex: 1 } },
      { copyId: 'c3', supportId: 'P5', location: { slotId: 'sub1', socketIndex: 0 } },
      { copyId: 'c4', supportId: 'P6', location: { slotId: 'sub2', socketIndex: 0 } },
    ],
    slots: [
      { slotId: 'main', activeId: 'A2', level: 5 },
      { slotId: 'sub1', activeId: 'A5', level: 5 },
      { slotId: 'sub2', activeId: 'A8', level: 5 },
    ],
    shards: 0,
  };
  const nodeStats = resolveDungeonNodeStats(mods);
  const power = computeCombatPower(strongBuild, nodeStats, 9);
  const adaptiveScale = computeAdaptivePowerScale(power, 5, 2);
  assert.ok(adaptiveScale.monsterHp > 1 && adaptiveScale.bossHp > 1 && adaptiveScale.damage > 1);

  const baseScale = { expectedPower: adaptiveScale.expectedPower, powerRatio: 1, monsterHp: 1, bossHp: 1, damage: 1 };
  const catalog = { actives: ['A1', 'A2', 'A5', 'A7', 'A8'], supports: ['P1', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9'] };

  const baseHarness = makeNodeCombatHarness(world.definition, 'warden', 77, {
    runId: 'dr-adaptive-base',
    catalog,
    initialBuild: strongBuild,
    adaptiveScale: baseScale,
  });
  const scaledHarness = makeNodeCombatHarness(world.definition, 'warden', 77, {
    runId: 'dr-adaptive-scaled',
    catalog,
    initialBuild: strongBuild,
    adaptiveScale,
  });

  // Monster HP & damage scale cleanly
  const mBase = baseHarness.run.encounter.actors.get(1);
  const mScaled = scaledHarness.run.encounter.actors.get(1);
  assert.ok(Math.abs(mScaled.maxHP / mBase.maxHP - adaptiveScale.monsterHp) < 1e-6);
  assert.ok(Math.abs(mScaled.damage / mBase.damage - adaptiveScale.damage) < 1e-6);
  assert.equal(mScaled.moveSpeed, mBase.moveSpeed);
  assert.equal(mScaled.radius, mBase.radius);

  // Also test direct DungeonPackCombat construction without pre-scaled encounter (scales in-place once, shared refs)
  const rawSession = new WorldSession(world.definition);
  const rawEnc = createDungeonEncounter(rawSession, { token: rawSession.token, identity });
  assert.ok(rawEnc.ok);
  const rawM1 = rawEnc.encounter.actors.get(1);
  const directCombat = new DungeonPackCombat(rawEnc.encounter, rawSession.queries, nodeStats, 'warden', adaptiveScale);
  assert.ok(Math.abs(rawM1.maxHP / mBase.maxHP - adaptiveScale.monsterHp) < 1e-6);
  assert.ok(Math.abs(rawM1.damage / mBase.damage - adaptiveScale.damage) < 1e-6);
  assert.equal([...directCombat.movementBodies('dungeon')][0], rawM1);
  // Constructing a second combat on the same encounter must not double-scale
  new DungeonPackCombat(rawEnc.encounter, rawSession.queries, nodeStats, 'warden', adaptiveScale);
  assert.ok(Math.abs(rawM1.maxHP / mBase.maxHP - adaptiveScale.monsterHp) < 1e-6);
  const bossAdmission = {
    token: rawSession.token,
    identity,
    requestId: 'req-1',
    tick: 1,
    bossSpawnId: rawEnc.encounter.nextSpawnId,
    maskVersion: rawSession.queries.maskVersion,
    layout: world.definition.layout,
  };
  const baseBoss = baseHarness.run.combat.prepareBoss({
    ...bossAdmission,
    token: baseHarness.session.token,
    maskVersion: baseHarness.session.queries.maskVersion,
    bossSpawnId: baseHarness.run.encounter.nextSpawnId,
  });
  const scaledBoss = directCombat.prepareBoss(bossAdmission);
  assert.ok(baseBoss && scaledBoss);
  assert.ok(Math.abs(scaledBoss.actor.maxHP / baseBoss.actor.maxHP - adaptiveScale.bossHp) < 1e-6);
  assert.equal(scaledBoss.actor.radius, baseBoss.actor.radius);

  // Step both bosses into windup + active/commit to verify damage scales while windup/timing stays exact
  const player = { id: -1, role: 'player', side: 'player', zone: 'boss', point: world.definition.layout.bossEntry, radius: 16, hp: 99999 };
  let baseCommit = null;
  let scaledCommit = null;
  let baseDamage = 0;
  let scaledDamage = 0;
  for (let tick = 2; tick < 180; tick++) {
    baseBoss.begin(tick, player, () => 0);
    scaledBoss.begin(tick, player, () => 0);
    const bEm = baseBoss.atDeadline(tick, player);
    const sEm = scaledBoss.atDeadline(tick, player);
    if (bEm.length && !baseDamage) baseDamage = bEm[0].damage;
    if (sEm.length && !scaledDamage) scaledDamage = sEm[0].damage;
    const bSnap = baseBoss.snapshot();
    const sSnap = scaledBoss.snapshot();
    if (bSnap.attack && !baseCommit) baseCommit = { start: bSnap.attack.startTick, commit: bSnap.attack.commitTick, end: bSnap.attack.endTick, pattern: bSnap.attack.pattern };
    if (sSnap.attack && !scaledCommit) scaledCommit = { start: sSnap.attack.startTick, commit: sSnap.attack.commitTick, end: sSnap.attack.endTick, pattern: sSnap.attack.pattern };
    baseBoss.finish({ token: baseHarness.session.token, tick, hits: [], kills: [], paths: [], endings: [], selfDetonations: [], areas: [], playerAlive: true }, player, () => true);
    scaledBoss.finish({ token: rawSession.token, tick, hits: [], kills: [], paths: [], endings: [], selfDetonations: [], areas: [], playerAlive: true }, player, () => true);
  }
  assert.ok(baseCommit && scaledCommit);
  assert.deepEqual(scaledCommit, baseCommit);
  assert.ok(scaledDamage > 0 && baseDamage > 0);
  assert.ok(Math.abs(scaledDamage / baseDamage - adaptiveScale.damage) < 1e-6);

  rawSession.exit();
  baseHarness.run.exit();
  scaledHarness.run.exit();
});

test('DR-P5 integration: reload at inNode resets node entry cleanly; defeat (incl. simultaneous kill) never banks current boss', async () => {
  const storage = createMemoryStorage();
  let ctrl = new ExpeditionController(storage);
  assert.ok(ctrl.startRun(0, 9999).ok);

  // Clear depth 1 first so metaPoints = 3
  const n1 = ctrl.getSelectableNodes()[0];
  const c1 = ctrl.confirmNode(n1.nodeId);
  assert.ok(c1.ok);
  const r1 = ctrl.getActiveRun();
  const w1 = await generateWorld(
    { worldSpecVersion: 1, generatorVersion: 3, mapSeed: c1.entrySnapshot.mapSeed, nodeId: c1.entrySnapshot.nodeId,
      depth: 1, ascension: 0, modifierSnapshotId: c1.entrySnapshot.modifierSnapshotId },
    c1.entrySnapshot.modifiers,
  );
  assert.ok(w1.ok);
  const h1 = makeNodeCombatHarness(w1.definition, c1.entrySnapshot.bossProfile, r1.rewardSeed, {
    runId: r1.runId,
    catalog: r1.catalogSnapshot,
    initialBuild: c1.entrySnapshot.build,
    adaptiveScale: c1.entrySnapshot.adaptiveScale,
  });
  const o1 = h1.clearNodeAndBoss();
  h1.run.exit();
  const s1 = ctrl.settleNodeOutcome(o1);
  assert.ok(s1.ok);
  assert.ok(ctrl.claimBossReward(s1.pendingBossReward.pending.claimId, s1.pendingBossReward.pending.offers[0]).ok);
  assert.equal(ctrl.getProfile().metaPoints, 3);

  // Enter depth 2
  const n2 = ctrl.getSelectableNodes()[0];
  const c2 = ctrl.confirmNode(n2.nodeId);
  assert.ok(c2.ok);
  assert.equal(ctrl.getScreenState(), 'inNode');

  // Reload mid-node: restores exact entrySnapshot with full HP/charge
  ctrl = new ExpeditionController(storage);
  assert.equal(ctrl.getScreenState(), 'inNode');
  const reloadedEntry = ctrl.getActiveRun().entrySnapshot;
  assert.deepEqual(reloadedEntry, c2.entrySnapshot);

  const w2 = await generateWorld(
    { worldSpecVersion: 1, generatorVersion: 3, mapSeed: reloadedEntry.mapSeed, nodeId: reloadedEntry.nodeId,
      depth: 2, ascension: 0, modifierSnapshotId: reloadedEntry.modifierSnapshotId },
    reloadedEntry.modifiers,
  );
  assert.ok(w2.ok);
  const h2 = makeNodeCombatHarness(w2.definition, reloadedEntry.bossProfile, ctrl.getActiveRun().rewardSeed, {
    runId: ctrl.getActiveRun().runId,
    catalog: ctrl.getActiveRun().catalogSnapshot,
    initialBuild: reloadedEntry.build,
    adaptiveScale: reloadedEntry.adaptiveScale,
  });
  assert.equal(h2.run.progressSnapshot().hp, h2.run.nodeStats.maxHP);
  assert.equal(h2.run.progressSnapshot().charge, 100);

  // Simulate simultaneous lethal hit (both player and boss die in same batch -> defeat!)
  h2.contact([...h2.run.encounter.actors.keys()]);
  if (h2.run.state.pending?.kind === 'mid') {
    assert.ok(h2.run.openDraft());
    const { runId, nodeId, pending, build } = h2.run.state;
    assert.ok(h2.run.claim({ token: h2.session.token, runId, nodeId, claimId: pending.claimId,
      expectedBuildRev: build.buildRev, window: 'draft', selectedId: pending.offers[0] }).ok);
    assert.ok(h2.run.closeDraft());
  }
  const { approach, bossEntry, boss } = h2.session.definition.layout;
  h2.run.player.point = approach;
  h2.run.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
  const bossEntered = h2.contact();
  assert.ok(bossEntered.entry);
  const bossId = bossEntered.entry.bossSpawnId;
  h2.run.player.point = { x: boss.x, y: boss.y - 3 * 32 };
  h2.run.player.hp = 1;
  // Wait for warden commit tick or lethal enemy emission while also killing boss in same tick
  const firstStep = h2.step();
  const commit = firstStep.boss.attack?.commitTick ?? (h2.run.progressSnapshot().tick + 10);
  while (h2.run.progressSnapshot().tick + 1 < commit) h2.step();
  // Ensure player dies even if warden didn't overlap: inject enemy hit + player kill simultaneously
  const action = h2.run.progress.stepActions(h2.run.combat, h2.run.player, h2.frame(), h2.run.world(rect, facing), h2.run.skills.loadout);
  assert.ok(action);
  const simOutcome = h2.run.progress.stepCombat(
    h2.binding,
    h2.run.combat,
    {
      token: h2.session.token,
      tick: action.tick,
      playing: true,
      player: h2.run.player,
      emissions: [
        { kind: 'impact', shape: { kind: 'direct', targets: [bossId] }, source: h2.run.state.build.slots[0].activeId,
          damage: 500000, cast: h2.run.combat.resolver.nextCast(), emission: 0, owner: -1, side: 'player', zone: 'boss', origin: h2.run.player.point },
        { kind: 'impact', shape: { kind: 'direct', targets: [-1] }, source: 'crush',
          damage: 5000, cast: h2.run.combat.resolver.nextCast(), emission: 0, owner: bossId, side: 'enemy', zone: 'boss', origin: boss },
      ],
      protection: null,
    },
    h2.run.auxiliary,
  );
  assert.ok(simOutcome.ok);
  const outcome = h2.run.nodeOutcome();
  assert.ok(outcome);
  assert.equal(outcome.kind, 'defeat');
  assert.equal(outcome.playerAlive, false);
  h2.run.exit();

  const settledDefeat = ctrl.settleNodeOutcome(outcome);
  assert.ok(settledDefeat.ok);
  assert.equal(ctrl.getScreenState(), 'defeat');
  assert.equal(ctrl.getProfile().metaPoints, 3); // Kept depth 1 points, +0 for depth 2 defeat

  // Reload stays on defeat
  ctrl = new ExpeditionController(storage);
  assert.equal(ctrl.getScreenState(), 'defeat');
  assert.equal(ctrl.getProfile().metaPoints, 3);
});

test('DR-P5 integration: DungeonP2Run legacy constructor stays backward compatible', async () => {
  const identity = {
    worldSpecVersion: 1,
    generatorVersion: 3,
    mapSeed: 808,
    nodeId: 'dr-world-808-g3',
    depth: 1,
    ascension: 0,
    modifierSnapshotId: 'geometry-isolation-c00',
  };
  const world = await generateWorld(identity, []);
  assert.ok(world.ok);
  const session = new WorldSession(world.definition);
  let seq = 0;
  const legacyRun = new DungeonP2Run(session, () => ({ token: session.token, identity, sequence: ++seq }), 42);
  assert.deepEqual(legacyRun.state.build.slots.map(s => s.activeId), ['A1', 'A5', null]);
  assert.equal(legacyRun.state.build.copies[0].supportId, 'P9');
  assert.deepEqual(legacyRun.adaptiveScale, { monsterHp: 1, bossHp: 1, damage: 1 });
  assert.equal(legacyRun.nodeOutcome(), null);
  legacyRun.exit();
});

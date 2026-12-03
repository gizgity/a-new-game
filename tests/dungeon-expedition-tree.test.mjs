import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ASCENSION_POINT_PERCENT,
  BASE_BOSS_POINTS,
  BASE_CLEAR_BONUS,
  EXPEDITION_MODIFIERS,
  EXPEDITION_TIERS,
  FORBIDDEN_NODE_TRIPLE,
  INITIAL_ACTIVE_IDS,
  INITIAL_SUPPORT_IDS,
  UNLOCK_CATALOG,
  UNLOCK_ITEM_IDS,
  getExpeditionTier,
} from '../.test-build/config/dungeonExpedition.js';
import { checkBossEntry } from '../.test-build/dungeon/bossEntry.js';
import {
  classifyNodeModifiers,
  computeModifierSnapshotId,
  computeModifierTotals,
  formatModifierValue,
  modifierValue,
  previewNodeModifiers,
} from '../.test-build/dungeon/expeditionModifiers.js';
import { computeAdaptivePowerScale, computeCombatPower } from '../.test-build/dungeon/expeditionPower.js';
import {
  collectPathModifiers,
  generateExpeditionTree,
  getLockedSiblingNodes,
  getReachableNodes,
  getSelectableNodes,
} from '../.test-build/dungeon/expeditionTree.js';
import { validModifiers } from '../.test-build/dungeon/roster.js';
import { resolveDungeonNodeStats, scaleDungeonEnemy } from '../.test-build/dungeon/skillStats.js';

function makeBuild(main, sub1 = null, sub2 = null, shards = 0) {
  const copies = [];
  let copyIdx = 0;
  const attach = (slotId, entry) => {
    if (!entry?.supports) return;
    entry.supports.forEach((supportId, socketIndex) => {
      copies.push({ copyId: `c${++copyIdx}`, supportId, location: { slotId, socketIndex } });
    });
  };
  attach('main', main);
  attach('sub1', sub1);
  attach('sub2', sub2);
  const ownedActives = [main?.id, sub1?.id, sub2?.id].filter(Boolean);
  return {
    buildRev: 1,
    ownedActives,
    copies,
    slots: [
      { slotId: 'main', activeId: main?.id ?? null, level: main?.level ?? 1 },
      { slotId: 'sub1', activeId: sub1?.id ?? null, level: sub1?.level ?? 1 },
      { slotId: 'sub2', activeId: sub2?.id ?? null, level: sub2?.level ?? 1 },
    ],
    shards,
  };
}

test('Config constants match R04/R05/K-X rev4 + M4 contracts', () => {
  assert.deepEqual(INITIAL_ACTIVE_IDS, ['A1', 'A2', 'A5', 'A7']);
  assert.deepEqual(INITIAL_SUPPORT_IDS, ['P4', 'P7', 'P8', 'P9', 'P10', 'P13']);
  assert.equal(UNLOCK_ITEM_IDS.length, 17);
  const totalCost = UNLOCK_ITEM_IDS.reduce((sum, id) => sum + UNLOCK_CATALOG[id], 0);
  assert.equal(totalCost, 700);
  assert.deepEqual(BASE_BOSS_POINTS, [3, 4, 5, 6, 8, 10, 12, 15, 20]);
  assert.equal(BASE_CLEAR_BONUS, 25);
  assert.deepEqual(ASCENSION_POINT_PERCENT, [100, 115, 130, 145, 160]);
  assert.equal(Object.keys(EXPEDITION_MODIFIERS).length, 22);
  assert.equal(EXPEDITION_TIERS.length, 4);
  assert.deepEqual(FORBIDDEN_NODE_TRIPLE, ['D04', 'D05', 'D12']);
});

test('AC1: >=200 deterministic seeds produce valid 9-depth planar DAGs with no adjacent boss repeats', () => {
  const seeds = [];
  for (let asc = 0; asc <= 4; asc++) {
    for (let i = 0; i < 50; i++) {
      seeds.push(asc * 10000 + i * 137 + 808);
    }
  }
  assert.ok(seeds.length >= 200);

  // Determinism check
  const sampleA = generateExpeditionTree(seeds[0]);
  const sampleB = generateExpeditionTree(seeds[0]);
  assert.deepEqual(sampleA, sampleB);
  assert.notDeepEqual(sampleA.edges, generateExpeditionTree(seeds[1]).edges);
  assert.throws(() => generateExpeditionTree(0), RangeError);

  for (const seed of seeds) {
    const tree = generateExpeditionTree(seed);
    assert.equal(tree.layers.length, 9);
    assert.equal(tree.layers[0].length, 3);
    assert.equal(tree.layers[8].length, 1);
    assert.equal(tree.layers[8][0].nodeId, 'd9-0');
    assert.equal(tree.layers[8][0].bossProfile, 'regent');
    assert.ok(Number.isInteger(tree.rewardSeed) && tree.rewardSeed >= 1 && tree.rewardSeed <= 0xffffffff);

    // Depth 1 has all 3 normal bosses
    const d1Bosses = new Set(tree.layers[0].map(n => n.bossProfile));
    assert.deepEqual(d1Bosses, new Set(['warden', 'archer', 'binder']));

    for (let d = 1; d <= 9; d++) {
      const layer = tree.layers[d - 1];
      if (d >= 2 && d <= 8) assert.ok(layer.length === 2 || layer.length === 3);
      for (let col = 0; col < layer.length; col++) {
        const node = layer[col];
        assert.equal(node.nodeId, `d${d}-${col}`);
        assert.equal(node.depth, d);
        assert.equal(node.col, col);
        assert.ok(Number.isInteger(node.mapSeed) && node.mapSeed >= 1 && node.mapSeed <= 0xffffffff);
        if (d < 9) assert.ok(node.children.length >= 1, `dead-end at ${node.nodeId} seed=${seed}`);
        if (d > 1) assert.ok(node.parents.length >= 1, `orphan at ${node.nodeId} seed=${seed}`);
        if (d >= 2 && d <= 8) assert.ok(node.parents.length <= 2, `inDegree > 2 at ${node.nodeId} seed=${seed}`);
        if (d === 8) assert.deepEqual(node.children, ['d9-0']);
      }
    }

    // No crossing edges & no adjacent normal boss repeats
    for (let d = 1; d <= 8; d++) {
      const layerEdges = tree.edges
        .map(e => ({ u: tree.nodesById[e.from], v: tree.nodesById[e.to] }))
        .filter(({ u }) => u.depth === d);
      for (let i = 0; i < layerEdges.length; i++) {
        const { u: u1, v: v1 } = layerEdges[i];
        if (v1.depth <= 8) {
          assert.notEqual(u1.bossProfile, v1.bossProfile, `adjacent repeat ${u1.nodeId}->${v1.nodeId}`);
        }
        for (let j = i + 1; j < layerEdges.length; j++) {
          const { u: u2, v: v2 } = layerEdges[j];
          assert.ok((u1.col - u2.col) * (v1.col - v2.col) >= 0, `crossing at depth ${d} seed=${seed}`);
        }
      }
    }

    // Every depth-1 node can reach d9-0
    for (const start of tree.layers[0]) {
      const reachable = getReachableNodes(tree, [start.nodeId]);
      assert.ok(reachable.some(n => n.nodeId === 'd9-0'), `d9-0 unreachable from ${start.nodeId}`);
    }
  }

  // Helper checks on a concrete tree
  const selectableStart = getSelectableNodes(sampleA, []);
  assert.deepEqual(selectableStart.map(n => n.nodeId), ['d1-0', 'd1-1', 'd1-2']);
  assert.equal(getReachableNodes(sampleA, []).length, sampleA.nodes.length);
  assert.equal(getLockedSiblingNodes(sampleA, []).length, 0);

  const pick1 = selectableStart[0];
  const selectable2 = getSelectableNodes(sampleA, [pick1.nodeId]);
  assert.deepEqual(selectable2.map(n => n.nodeId), pick1.children);
  const locked1 = getLockedSiblingNodes(sampleA, [pick1.nodeId]);
  assert.deepEqual(locked1.map(n => n.nodeId), ['d1-1', 'd1-2']);
  const reachableFromPick1 = getReachableNodes(sampleA, [pick1.nodeId]);
  assert.ok(reachableFromPick1.every(n => n.depth >= 2));
  assert.equal(getSelectableNodes(sampleA, ['d9-0']).length, 0);
});

test('AC2: 100% modifiers pass validModifiers, respect caps/DP +0 filtering/forbidden triple, and preview delta', () => {
  for (let i = 0; i < 250; i++) {
    const seed = i * 137 + 808;
    const tree = generateExpeditionTree(seed);

    // Depth 1: 3 distinct Buff openers (1B + 0D)
    const d1BuffIds = new Set();
    for (const n of tree.layers[0]) {
      const s = classifyNodeModifiers(n.depth, n.modifiers);
      assert.equal(s.risk, 'opener', `depth 1 expected opener on ${n.nodeId} seed=${seed}`);
      assert.equal(s.buffs, 1, `depth 1 expected 1 buff on ${n.nodeId} seed=${seed}`);
      assert.equal(s.debuffs, 0, `depth 1 expected 0 debuffs on ${n.nodeId} seed=${seed}`);
      d1BuffIds.add(n.modifiers[0].id);
    }
    assert.equal(d1BuffIds.size, 3, `depth 1 should roll 3 distinct buffs on seed=${seed}`);

    // Track DP minIncoming AND exhaustive path min/max Buff & Debuff counts from Depth 1 -> Depth 9
    const minIncoming = new Map();
    const pathBounds = new Map();
    for (const layer of tree.layers) {
      const depth = layer[0].depth;
      let layerBalanced = 0;
      let layerHighStakes = 0;

      for (const node of layer) {
        assert.ok(validModifiers(node.depth, node.modifiers), `invalid mods on ${node.nodeId} seed=${seed}`);
        const tier = getExpeditionTier(node.depth);
        assert.ok(node.modifiers.length >= tier.minMods && node.modifiers.length <= tier.maxMods);

        const summary = classifyNodeModifiers(node.depth, node.modifiers);
        if (depth === 2) {
          assert.equal(summary.risk, 'balanced', `depth 2 expected balanced on ${node.nodeId} seed=${seed}`);
          assert.equal(summary.buffs, 1);
          assert.equal(summary.debuffs, 1);
        } else if (depth >= 3 && depth <= 8) {
          assert.ok(summary.debuffs >= 1, `depth ${depth} node ${node.nodeId} has 0 debuffs on seed=${seed}`);
          assert.ok(
            (summary.risk === 'balanced' && summary.buffs === 1 && summary.debuffs === 1) ||
            (summary.risk === 'highStakes' && summary.buffs === 2 && summary.debuffs === 2),
            `unexpected risk profile ${JSON.stringify(summary)} on ${node.nodeId} seed=${seed}`,
          );
          if (summary.risk === 'balanced') layerBalanced++;
          if (summary.risk === 'highStakes') layerHighStakes++;
        } else if (depth === 9) {
          assert.equal(summary.risk, 'climax', `depth 9 expected climax on ${node.nodeId} seed=${seed}`);
          assert.equal(summary.buffs, 1);
          assert.equal(summary.debuffs, 2);
        }

        const ids = new Set(node.modifiers.map(m => m.id));
        assert.equal(ids.size, node.modifiers.length);
        assert.equal(FORBIDDEN_NODE_TRIPLE.every(t => ids.has(t)), false, `forbidden triple on ${node.nodeId}`);

        const incoming = {};
        if (node.depth > 1) {
          for (const modId of Object.keys(EXPEDITION_MODIFIERS)) {
            let best = Infinity;
            for (const pid of node.parents) {
              const pMod = tree.nodesById[pid].modifiers.find(m => m.id === modId);
              const val = (minIncoming.get(pid)?.[modId] ?? 0) + (pMod ? modifierValue(pMod) : 0);
              if (val < best) best = val;
            }
            if (best > 0 && Number.isFinite(best)) incoming[modId] = best;
          }
        }
        minIncoming.set(node.nodeId, incoming);

        if (node.depth === 1) {
          pathBounds.set(node.nodeId, {
            minB: summary.buffs, maxB: summary.buffs, minD: summary.debuffs, maxD: summary.debuffs,
          });
        } else {
          let minB = Infinity, maxB = -Infinity, minD = Infinity, maxD = -Infinity;
          for (const pid of node.parents) {
            const pb = pathBounds.get(pid);
            if (pb.minB < minB) minB = pb.minB;
            if (pb.maxB > maxB) maxB = pb.maxB;
            if (pb.minD < minD) minD = pb.minD;
            if (pb.maxD > maxD) maxD = pb.maxD;
          }
          pathBounds.set(node.nodeId, {
            minB: minB + summary.buffs,
            maxB: maxB + summary.buffs,
            minD: minD + summary.debuffs,
            maxD: maxD + summary.debuffs,
          });
        }

        for (const mod of node.modifiers) {
          assert.ok(node.depth >= EXPEDITION_MODIFIERS[mod.id].minDepth);
          assert.ok((incoming[mod.id] ?? 0) < EXPEDITION_MODIFIERS[mod.id].cap - 1e-9,
            `sure +0 mod ${mod.id} leaked into ${node.nodeId}`);
        }
      }

      if (depth >= 3 && depth <= 8 && layer.length >= 2) {
        assert.ok(layerBalanced >= 1, `depth ${depth} missing balanced node on seed=${seed}`);
        assert.ok(layerHighStakes >= 1, `depth ${depth} missing highStakes node on seed=${seed}`);
      }
    }

    const summit = pathBounds.get('d9-0');
    assert.ok(summit.minD >= 9 && summit.maxD <= 15, `path debuff bounds out of range on seed=${seed}: ${JSON.stringify(summit)}`);
    assert.ok(summit.minB >= 9 && summit.maxB <= 15, `path buff bounds out of range on seed=${seed}: ${JSON.stringify(summit)}`);
  }

  // Preview +0 and partial cap checks
  const previews = previewNodeModifiers(
    { D04: 2, B01: 118, D01: 10 },
    [
      { id: 'D04', depth: 4, numerator: 1, denominator: 1 },
      { id: 'B01', depth: 7, numerator: 5, denominator: 1 },
      { id: 'D01', depth: 4, numerator: 11, denominator: 2 },
    ],
  );
  assert.equal(previews[0].beforeCapped, 2);
  assert.equal(previews[0].afterCapped, 2);
  assert.equal(previews[0].effectiveDelta, 0);
  assert.equal(previews[0].cappedOut, true);

  assert.equal(previews[1].beforeCapped, 118);
  assert.equal(previews[1].afterCapped, 120);
  assert.equal(previews[1].effectiveDelta, 2);
  assert.equal(previews[1].cappedOut, false);

  assert.equal(previews[2].beforeCapped, 10);
  assert.equal(previews[2].afterCapped, 15.5);
  assert.equal(previews[2].effectiveDelta, 5.5);
  assert.equal(previews[2].cappedOut, false);

  assert.equal(formatModifierValue(7, 4), '1.8');
  assert.equal(formatModifierValue(1, 1), '1');
  assert.equal(formatModifierValue(199, 100), '2');
  assert.equal(formatModifierValue(3, 2), '1.5');

  const modsA = [
    { id: 'D01', depth: 2, numerator: 14, denominator: 4 },
    { id: 'B01', depth: 1, numerator: 7, denominator: 4 },
  ];
  const modsB = [
    { id: 'B01', depth: 1, numerator: 14, denominator: 8 },
    { id: 'D01', depth: 2, numerator: 7, denominator: 2 },
  ];
  const snapA = computeModifierSnapshotId(modsA);
  assert.match(snapA, /^m1:[0-9a-f]{8}$/);
  assert.equal(snapA, computeModifierSnapshotId(modsB));
  assert.deepEqual(computeModifierTotals(modsA), { D01: 3.5, B01: 1.75 });
});

test('AC3: checkBossEntry accepts multi-seed paths from generator and rejects forbidden same-depth triple', () => {
  for (const seed of [808, 123456, 999999]) {
    const tree = generateExpeditionTree(seed);
    const pathIds = [];
    let prevBoss = null;
    for (let d = 1; d <= 9; d++) {
      const selectable = getSelectableNodes(tree, pathIds);
      const node = selectable[0];
      pathIds.push(node.nodeId);
      const mods = collectPathModifiers(tree, pathIds);
      const snapshotId = computeModifierSnapshotId(mods);
      const verdict = checkBossEntry({
        version: 1,
        identity: {
          worldSpecVersion: 1,
          generatorVersion: 3,
          mapSeed: node.mapSeed,
          nodeId: node.nodeId,
          depth: node.depth,
          ascension: 2,
          modifierSnapshotId: snapshotId,
        },
        modifiers: mods,
        profile: node.bossProfile,
        previousProfile: prevBoss,
        injected: [],
      });
      assert.equal(verdict.result, 'LEGAL', `seed=${seed} node=${node.nodeId}`);
      if (verdict.result === 'LEGAL') {
        assert.ok(verdict.fingerprint.includes(snapshotId));
      }
      prevBoss = node.bossProfile;
    }
  }

  // Same depth D04+D05+D12 -> REJECTED INVALID_MODS
  const sameDepth = checkBossEntry({
    version: 1,
    identity: {
      worldSpecVersion: 1,
      generatorVersion: 3,
      mapSeed: 123456,
      nodeId: 'd5-0',
      depth: 5,
      ascension: 0,
      modifierSnapshotId: 'm1:00000001',
    },
    modifiers: [
      { id: 'D04', depth: 5, numerator: 1, denominator: 1 },
      { id: 'D05', depth: 5, numerator: 8, denominator: 1 },
      { id: 'D12', depth: 5, numerator: 8, denominator: 1 },
    ],
    profile: 'archer',
    previousProfile: 'warden',
    injected: [],
  });
  assert.deepEqual(sameDepth, { result: 'REJECTED', reason: 'INVALID_MODS' });

  // Different depths D04@3, D05@4, D12@5 -> LEGAL
  const diffDepth = checkBossEntry({
    version: 1,
    identity: {
      worldSpecVersion: 1,
      generatorVersion: 3,
      mapSeed: 123456,
      nodeId: 'd5-0',
      depth: 5,
      ascension: 0,
      modifierSnapshotId: 'm1:00000002',
    },
    modifiers: [
      { id: 'D04', depth: 3, numerator: 1, denominator: 1 },
      { id: 'D05', depth: 4, numerator: 11, denominator: 4 },
      { id: 'D12', depth: 5, numerator: 8, denominator: 1 },
    ],
    profile: 'archer',
    previousProfile: 'warden',
    injected: [],
  });
  assert.equal(diffDepth.result, 'LEGAL');
});

test('AC4: computeCombatPower, computeAdaptivePowerScale (SPEC-03) and scaleDungeonEnemy backward compatibility', () => {
  const emptyNode = resolveDungeonNodeStats([]);

  // P-01: Newbie A0 (A1 Lv1 + P4, A5 Lv1), 0/9 unlocks
  const p01 = computeCombatPower(makeBuild({ id: 'A1', level: 1, supports: ['P4'] }, { id: 'A5', level: 1 }), emptyNode, 0);
  assert.equal(p01, 74);
  assert.deepEqual(computeAdaptivePowerScale(p01, 1, 0), {
    expectedPower: 130, powerRatio: 0.57, monsterHp: 1, bossHp: 1, damage: 1,
  });

  // P-02: Newbie A0 (A2 Lv1 + P7, A7 Lv1), 0 unlocks
  const p02 = computeCombatPower(makeBuild({ id: 'A2', level: 1, supports: ['P7'] }, { id: 'A7', level: 1 }), emptyNode, 0);
  assert.equal(p02, 135);
  assert.deepEqual(computeAdaptivePowerScale(p02, 1, 0), {
    expectedPower: 130, powerRatio: 1.04, monsterHp: 1, bossHp: 1, damage: 1,
  });

  // P-05: Mid A1 5/9
  assert.deepEqual(computeAdaptivePowerScale(557, 5, 1), {
    expectedPower: 297, powerRatio: 1.88, monsterHp: 1.31, bossHp: 1.37, damage: 1.14,
  });

  // Beam build (A4 Lv5 + A8/A6) with late node buffs -> 832; plus P-11 adaptive vector (1075 -> 1.70)
  const beamNode = resolveDungeonNodeStats([
    { id: 'B01', depth: 7, numerator: 60, denominator: 1 },
    { id: 'B02', depth: 7, numerator: 25, denominator: 1 },
    { id: 'B03', depth: 7, numerator: 20, denominator: 1 },
    { id: 'B04', depth: 7, numerator: 15, denominator: 1 },
    { id: 'B05', depth: 7, numerator: 30, denominator: 1 },
    { id: 'B10', depth: 7, numerator: 20, denominator: 1 },
  ]);
  const beamPower = computeCombatPower(
    makeBuild(
      { id: 'A4', level: 5, supports: ['P4', 'P7', 'P9'] },
      { id: 'A8', level: 4, supports: ['P1', 'P6'] },
      { id: 'A6', level: 3, supports: ['P8', 'P9'] },
    ),
    beamNode,
    9,
  );
  assert.equal(beamPower, 751);
  assert.deepEqual(computeAdaptivePowerScale(1075, 9, 4), {
    expectedPower: 632, powerRatio: 1.7, monsterHp: 1.23, bossHp: 1.27, damage: 1.1,
  });

  // P-12: Cap saturation check
  assert.deepEqual(computeAdaptivePowerScale(2398, 9, 4), {
    expectedPower: 632, powerRatio: 3.79, monsterHp: 1.65, bossHp: 1.85, damage: 1.3,
  });

  // P-13: Early D1 A4 9 unlocks starter (A2 Lv1 + P5, A8 Lv1) -> 1.00
  const p13 = computeCombatPower(makeBuild({ id: 'A2', level: 1, supports: ['P5'] }, { id: 'A8', level: 1 }), emptyNode, 9);
  assert.equal(p13, 149);
  assert.deepEqual(computeAdaptivePowerScale(p13, 1, 4), {
    expectedPower: 161, powerRatio: 0.93, monsterHp: 1, bossHp: 1, damage: 1,
  });

  // Monotonicity: upgrading main Lv4 -> Lv5 improves player net TTK even when adaptive scale responds
  const buildLv4 = makeBuild(
    { id: 'A2', level: 4, supports: ['P5', 'P7', 'P9'] },
    { id: 'A8', level: 4, supports: ['P1', 'P6'] },
    { id: 'A7', level: 3, supports: ['P6', 'P8'] },
  );
  const buildLv5 = makeBuild(
    { id: 'A2', level: 5, supports: ['P5', 'P7', 'P9'] },
    { id: 'A8', level: 4, supports: ['P1', 'P6'] },
    { id: 'A7', level: 3, supports: ['P6', 'P8'] },
  );
  const power4 = computeCombatPower(buildLv4, beamNode, 9);
  const power5 = computeCombatPower(buildLv5, beamNode, 9);
  const scale4 = computeAdaptivePowerScale(power4, 9, 2);
  const scale5 = computeAdaptivePowerScale(power5, 9, 2);
  assert.ok(power5 > power4);
  assert.ok(power5 / scale5.bossHp > power4 / scale4.bossHp);

  // scaleDungeonEnemy backward compatibility and optional 6th arg
  const bossProfile = { hp: 4200, damage: 18, kind: 'boss' };
  const baseScaled = scaleDungeonEnemy(bossProfile, 5, 2, emptyNode, { hp: 1, damage: 1 });
  const defaultAdaptive = scaleDungeonEnemy(bossProfile, 5, 2, emptyNode, { hp: 1, damage: 1 }, { hp: 1, damage: 1 });
  assert.deepEqual(baseScaled, defaultAdaptive);

  const boosted = scaleDungeonEnemy(bossProfile, 5, 2, emptyNode, { hp: 1, damage: 1 }, { hp: 1.5, damage: 1.2 });
  assert.equal(boosted.hp, baseScaled.hp * 1.5);
  assert.equal(boosted.damage, baseScaled.damage * 1.2);
});

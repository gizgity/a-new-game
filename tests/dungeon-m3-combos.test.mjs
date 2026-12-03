import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DUNGEON_CAPS,
  DUNGEON_COMBO,
  DUNGEON_SUPPORT_CONDUCT,
  DUNGEON_SUPPORT_FORK_DAMAGE,
  DUNGEON_SUPPORT_FRACTURE_SCALE,
  DUNGEON_SUPPORT_RETURN_DAMAGE,
  DUNGEON_SUPPORT_SHATTER,
} from '../.test-build/config/dungeonResolution.js';
import { D } from '../.test-build/dungeon/geometry.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import {
  DUNGEON_PROFILE_KEY,
  defaultDungeonProfile,
  loadDungeonProfile,
} from '../.test-build/dungeon/expeditionProfile.js';
import { generateExpeditionTree } from '../.test-build/dungeon/expeditionTree.js';

const openQueries = {
  firstWallHit: () => ({ ok: true, hit: null }),
  lineOfSight: () => true,
  canOccupy: () => true,
};

function wallAtXQueries(wallX) {
  return {
    firstWallHit: (from, to) => {
      if (to.x >= wallX && to.x > from.x) {
        const fraction = Math.max(0, Math.min(1, (wallX - from.x) / (to.x - from.x)));
        return { ok: true, hit: { fraction } };
      }
      return { ok: true, hit: null };
    },
    lineOfSight: () => true,
    canOccupy: p => p.x < wallX,
  };
}

function makeActor(id, x, y, opts = {}) {
  const hp = opts.hp ?? 500;
  return {
    id,
    side: opts.side ?? 'enemy',
    point: { x, y },
    radius: opts.radius ?? 16,
    zone: 'dungeon',
    role: opts.role ?? 'grunt',
    maxHP: opts.maxHP ?? hp,
    hp,
  };
}

test('M3 SkillStats: P10..P15 Lv1..Lv5 scaling & Nova cap 8', () => {
  for (let lv = 1; lv <= 5; lv++) {
    const fork = resolveDungeonSkill('A2', 1, [{ supportId: 'P10', level: lv }]);
    assert.equal(fork.volley.forkDamage, DUNGEON_SUPPORT_FORK_DAMAGE[lv - 1]);

    const ret = resolveDungeonSkill('A2', 1, [{ supportId: 'P11', level: lv }]);
    assert.equal(ret.volley.returnDamage, DUNGEON_SUPPORT_RETURN_DAMAGE[lv - 1]);

    const nova = resolveDungeonSkill('A2', 1, [{ supportId: 'P12', level: lv }, { supportId: 'P1', level: 5 }]);
    assert.equal(nova.volley.nova, true);
    assert.equal(nova.volley.count, DUNGEON_CAPS.novaProjectiles);

    const frac = resolveDungeonSkill('A1', 1, [{ supportId: 'P13', level: lv }]);
    assert.equal(frac.combo.fractureScale, DUNGEON_SUPPORT_FRACTURE_SCALE[lv - 1]);

    const shat = resolveDungeonSkill('A1', 1, [{ supportId: 'P14', level: lv }]);
    assert.equal(shat.combo.chillSlow, DUNGEON_SUPPORT_SHATTER.chillSlow[lv - 1]);
    assert.equal(shat.combo.chilledBonus, DUNGEON_SUPPORT_SHATTER.chilledBonus[lv - 1]);
    assert.equal(shat.combo.shatterPct, DUNGEON_SUPPORT_SHATTER.burstPct[lv - 1]);

    const cond = resolveDungeonSkill('A1', 1, [{ supportId: 'P15', level: lv }]);
    assert.equal(cond.combo.shockBonus, DUNGEON_SUPPORT_CONDUCT.shockBonus[lv - 1]);
    assert.equal(cond.combo.conductArcScale, DUNGEON_SUPPORT_CONDUCT.arcScale[lv - 1]);
  }
  // Without Nova, projectile cap remains 5
  const noNova = resolveDungeonSkill('A2', 1, [{ supportId: 'P1', level: 5 }]);
  assert.ok(noNova.volley.count <= DUNGEON_CAPS.projectiles);
});

test('M3 P10 Fork: splits into 2 child bolts at ±35° on first hit and never re-forks', () => {
  const resolver = new DungeonDamageResolver('m3-fork', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const front = makeActor(1, 2 * D, 0, { hp: 500 });
  // Place two secondary targets along ±35° rays from front (distance 2.2D)
  const ang = DUNGEON_COMBO.forkAngle;
  const upper = makeActor(2, 2 * D + Math.cos(ang) * 2.2 * D, Math.sin(ang) * 2.2 * D, { hp: 500 });
  const lower = makeActor(3, 2 * D + Math.cos(-ang) * 2.2 * D, Math.sin(-ang) * 2.2 * D, { hp: 500 });
  // Place a 4th enemy further along the upper ray to verify child bolt does NOT re-fork
  const beyond = makeActor(4, upper.point.x + Math.cos(ang) * 1.6 * D, upper.point.y + Math.sin(ang) * 1.6 * D, { hp: 500 });
  const actors = new Map([player, front, upper, lower, beyond].map(a => [a.id, a]));
  const stats = resolveDungeonSkill('A2', 1, [{ supportId: 'P10', level: 1 }]);

  let forkCount = 0;
  for (let tick = 0; tick < 60; tick++) {
    const emissions = tick === 0 ? [{
      kind: 'volley', cast: 1, emission: 0, owner: player.id, source: 'A2', side: 'player',
      origin: player.point, zone: 'dungeon', direction: { x: 1, y: 0 },
      projectile: stats.volley, damage: stats.damage,
    }] : [];
    const batch = resolver.step({ token: 'm3-fork', tick, playing: true, actors, queries: openQueries, emissions });
    forkCount += batch.combos.filter(c => c.kind === 'fork').length;
  }

  assert.equal(forkCount, 1, 'parent projectile forks exactly once');
  assert.ok(front.hp < 500, 'front target hit');
  assert.ok(upper.hp < 500, 'upper forked bolt hits');
  assert.ok(lower.hp < 500, 'lower forked bolt hits');
  assert.equal(beyond.hp, 500, 'child bolt stopped on upper without re-forking');
  const expectedFrontDmg = stats.damage;
  const expectedChildDmg = stats.damage * DUNGEON_SUPPORT_FORK_DAMAGE[0];
  assert.ok(Math.abs((500 - front.hp) - expectedFrontDmg) < 1e-6);
  assert.ok(Math.abs((500 - upper.hp) - expectedChildDmg) < 1e-6);
});

test('M3 P11 Return: reverses at wall/range, resets visited once to hit again, and never re-returns', () => {
  const resolver = new DungeonDamageResolver('m3-return', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const target = makeActor(1, 2 * D, 0, { hp: 500 });
  const actors = new Map([[player.id, player], [target.id, target]]);
  // Pair P11 with P2 Pierce so bolt passes through target, hits wall at 4D, and returns through target
  const stats = resolveDungeonSkill('A2', 1, [{ supportId: 'P11', level: 1 }, { supportId: 'P2', level: 1 }]);
  const queries = wallAtXQueries(4 * D);

  let returns = 0;
  let targetHits = 0;
  for (let tick = 0; tick < 120; tick++) {
    const emissions = tick === 0 ? [{
      kind: 'volley', cast: 1, emission: 0, owner: player.id, source: 'A2', side: 'player',
      origin: player.point, zone: 'dungeon', direction: { x: 1, y: 0 },
      projectile: stats.volley, damage: stats.damage,
    }] : [];
    const batch = resolver.step({ token: 'm3-return', tick, playing: true, actors, queries, emissions });
    returns += batch.combos.filter(c => c.kind === 'returnTurn').length;
    targetHits += batch.hits.filter(h => h.target === target.id).length;
  }

  assert.equal(returns, 1, 'bolt returns exactly once');
  assert.equal(targetHits, 2, 'target hit once outbound and once on return');
  const expectedTotal = stats.damage * (1 + DUNGEON_SUPPORT_RETURN_DAMAGE[0]);
  assert.ok(Math.abs((500 - target.hp) - expectedTotal) < 1e-5);
});

test('M3 P12 Nova: fires 360° ring hitting enemies in all four directions', () => {
  const resolver = new DungeonDamageResolver('m3-nova', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const east = makeActor(1, 2 * D, 0, { hp: 200 });
  const west = makeActor(2, -2 * D, 0, { hp: 200 });
  const north = makeActor(3, 0, 2 * D, { hp: 200 });
  const south = makeActor(4, 0, -2 * D, { hp: 200 });
  const actors = new Map([player, east, west, north, south].map(a => [a.id, a]));
  // P12 Lv5 (+6 -> 7) + P1 Lv1 (+2 -> capped at 8): 8 evenly spaced bolts hit N/S/E/W cleanly
  const stats = resolveDungeonSkill('A2', 1, [{ supportId: 'P12', level: 5 }, { supportId: 'P1', level: 1 }]);
  assert.equal(stats.volley.count, 8);

  for (let tick = 0; tick < 40; tick++) {
    const emissions = tick === 0 ? [{
      kind: 'volley', cast: 1, emission: 0, owner: player.id, source: 'A2', side: 'player',
      origin: player.point, zone: 'dungeon', direction: { x: 1, y: 0 },
      projectile: stats.volley, damage: stats.damage,
    }] : [];
    resolver.step({ token: 'm3-nova', tick, playing: true, actors, queries: openQueries, emissions });
  }

  for (const enemy of [east, west, north, south]) {
    assert.ok(enemy.hp < 200, `Nova bolt should hit enemy ${enemy.id} around 360°`);
  }
});

test('M3 P13 Fracture: auto-detonates at 3 stacks, detonates early via A5, and never self-loops', () => {
  const resolver = new DungeonDamageResolver('m3-fracture', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const mainTarget = makeActor(1, 1 * D, 0, { hp: 1000 });
  const nearby = makeActor(2, 2.5 * D, 0, { hp: 1000 }); // 1.5D from mainTarget (< 2.4D Fracture radius)
  const actors = new Map([player, mainTarget, nearby].map(a => [a.id, a]));
  const a1Stats = resolveDungeonSkill('A1', 1, [{ supportId: 'P13', level: 1 }]);

  // 2 hits prime 2 stacks
  for (let tick = 0; tick < 2; tick++) {
    const batch = resolver.step({
      token: 'm3-fracture', tick, playing: true, actors, queries: openQueries,
      emissions: [{
        kind: 'impact', cast: tick + 1, emission: 0, owner: player.id, source: 'A1', side: 'player',
        origin: player.point, zone: 'dungeon', damage: a1Stats.damage, combo: a1Stats.combo,
        shape: { kind: 'direct', targets: [mainTarget.id] },
      }],
    });
    assert.equal(batch.combos.filter(c => c.kind === 'fractureBurst').length, 0);
  }
  assert.equal(resolver.fractureStacksFor(mainTarget.id, 1), 2);
  assert.equal(nearby.hp, 1000);

  // 3rd hit auto-detonates in 2.4D AoE hitting nearby; nearby must NOT gain Fracture stacks from the burst!
  const burstBatch = resolver.step({
    token: 'm3-fracture', tick: 2, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 3, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: a1Stats.damage, combo: a1Stats.combo,
      shape: { kind: 'direct', targets: [mainTarget.id] },
    }],
  });
  assert.equal(burstBatch.combos.filter(c => c.kind === 'fractureBurst').length, 1);
  assert.equal(resolver.fractureStacksFor(mainTarget.id, 2), 0);
  assert.equal(resolver.fractureStacksFor(nearby.id, 2), 0, 'Fracture burst must not re-apply Fracture');
  assert.ok(nearby.hp < 1000, 'Fracture AoE hits nearby enemy');

  // Prime 1 stack then early-detonate with A5 (without P13)
  resolver.step({
    token: 'm3-fracture', tick: 3, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 4, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: a1Stats.damage, combo: a1Stats.combo,
      shape: { kind: 'direct', targets: [mainTarget.id] },
    }],
  });
  assert.equal(resolver.fractureStacksFor(mainTarget.id, 3), 1);

  const nearbyBeforeA5 = nearby.hp;
  const auxDetonate = resolver.step({
    token: 'm3-fracture', tick: 4, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 5, emission: 0, owner: player.id, source: 'A5', side: 'player',
      origin: mainTarget.point, zone: 'dungeon', damage: 240,
      shape: { kind: 'direct', targets: [mainTarget.id] },
    }],
  });
  const bursts = auxDetonate.combos.filter(c => c.kind === 'fractureBurst');
  assert.equal(bursts.length, 1, 'A5 early-detonates 1 Fracture stack');
  assert.equal(bursts[0].stacks, 1);
  assert.ok(Math.abs(bursts[0].damage - 240 * DUNGEON_SUPPORT_FRACTURE_SCALE[0] * (1 / 3)) < 1e-6);
  assert.ok(nearby.hp < nearbyBeforeA5);
});

test('M3 P14 Chill -> Shatter: chills with boss cap, boosts vs slow, caps damage at 180 and chain depth at 2', () => {
  const resolver = new DungeonDamageResolver('m3-shatter', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const boss = makeActor(10, 1 * D, 0, { role: 'boss', hp: 2000, maxHP: 2000 });
  const actorsBoss = new Map([[player.id, player], [boss.id, boss]]);
  const p14Lv5 = resolveDungeonSkill('A1', 1, [{ supportId: 'P14', level: 5 }]);

  // Hit boss once -> boss slow capped at 20% despite Lv5 30% chill
  resolver.step({
    token: 'm3-shatter', tick: 0, playing: true, actors: actorsBoss, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 1, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: p14Lv5.damage, combo: p14Lv5.combo,
      shape: { kind: 'direct', targets: [boss.id] },
    }],
  });
  assert.equal(resolver.slowFor(boss.id, 0), DUNGEON_CAPS.bossSlow);

  // Second hit on chilled boss deals +24% chilled bonus
  const hpBeforeSecond = boss.hp;
  resolver.step({
    token: 'm3-shatter', tick: 1, playing: true, actors: actorsBoss, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 2, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: p14Lv5.damage, combo: p14Lv5.combo,
      shape: { kind: 'direct', targets: [boss.id] },
    }],
  });
  assert.ok(Math.abs((hpBeforeSecond - boss.hp) - p14Lv5.damage * (1 + p14Lv5.combo.chilledBonus)) < 1e-5);

  // Chain depth cap (max 2) and damage cap (180)
  const r2 = new DungeonDamageResolver('m3-shatter-chain', true);
  const m1 = makeActor(1, 0, 0, { hp: 20, maxHP: 1000 }); // 1000 * 0.44 = 440 -> capped at 180!
  const m2 = makeActor(2, 2 * D, 0, { hp: 50, maxHP: 200 });
  const m3 = makeActor(3, 4 * D, 0, { hp: 50, maxHP: 200 });
  const m4 = makeActor(4, 6 * D, 0, { hp: 50, maxHP: 200 }); // 3rd hop must NOT shatter from m3!
  const chainActors = new Map([player, m1, m2, m3, m4].map(a => [a.id, a]));

  const batch = r2.step({
    token: 'm3-shatter-chain', tick: 0, playing: true, actors: chainActors, queries: openQueries,
    // Treat all actors as chilled (e.g. inside A6)
    externalSlowFor: () => 0.35,
    emissions: [{
      kind: 'impact', cast: 1, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: 50, combo: p14Lv5.combo,
      shape: { kind: 'direct', targets: [m1.id] },
    }],
  });
  const shatters = batch.combos.filter(c => c.kind === 'shatterBurst');
  assert.equal(shatters.length, 2, 'shatter chain stops strictly at maxDepth = 2');
  assert.equal(shatters[0].damage, DUNGEON_COMBO.shatterDamageCap, 'shatter burst damage capped at 180');
  assert.equal(m1.hp, 0);
  assert.equal(m2.hp, 0);
  assert.equal(m3.hp, 0);
  assert.equal(m4.hp, 50, '4th enemy beyond depth 2 is untouched');
});

test('M3 P15 Shock + Conduct: amplifies all damage sources, arcs up to 2 targets via A6/A8, and obeys 30-tick ICD', () => {
  const resolver = new DungeonDamageResolver('m3-conduct', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const t1 = makeActor(1, 2 * D, 0, { hp: 1000 });
  const t2 = makeActor(2, 3 * D, 0, { hp: 1000 });
  const t3 = makeActor(3, 3.5 * D, 0, { hp: 1000 });
  const t4 = makeActor(4, 4 * D, 0, { hp: 1000 });
  const actors = new Map([player, t1, t2, t3, t4].map(a => [a.id, a]));
  const p15Lv1 = resolveDungeonSkill('A4', 1, [{ supportId: 'P15', level: 1 }]);
  const auxSources = { field: { center: { x: 0, y: 0 }, zone: 'dungeon', radius: 3.5 * D }, totem: null };

  // Tick 0: hits t1 while standing in A6 -> applies Shock (+15%) + arcs to 2 nearest (t2, t3), NOT t4
  const b0 = resolver.step({
    token: 'm3-conduct', tick: 0, playing: true, actors, queries: openQueries, auxSources,
    emissions: [{
      kind: 'impact', cast: 1, emission: 0, owner: player.id, source: 'A4', side: 'player',
      origin: player.point, zone: 'dungeon', damage: 100, combo: p15Lv1.combo,
      shape: { kind: 'direct', targets: [t1.id] },
    }],
  });
  const arcs0 = b0.combos.filter(c => c.kind === 'conductArc');
  assert.equal(arcs0.length, 2, 'Conduct arcs to at most 2 secondary targets');
  assert.deepEqual(arcs0.map(a => a.target), [2, 3]);
  assert.equal(t4.hp, 1000);
  assert.equal(resolver.shockFor(t1.id, 0), DUNGEON_SUPPORT_CONDUCT.shockBonus[0]);

  // Tick 1: another skill WITHOUT P15 hits shocked t1 -> deals +15% damage!
  const hpBeforePlain = t1.hp;
  const b1 = resolver.step({
    token: 'm3-conduct', tick: 1, playing: true, actors, queries: openQueries, auxSources,
    emissions: [{
      kind: 'impact', cast: 2, emission: 0, owner: player.id, source: 'A5', side: 'player',
      origin: t1.point, zone: 'dungeon', damage: 100,
      shape: { kind: 'direct', targets: [t1.id] },
    }],
  });
  assert.ok(Math.abs((hpBeforePlain - t1.hp) - 100 * (1 + DUNGEON_SUPPORT_CONDUCT.shockBonus[0])) < 1e-5);
  assert.equal(b1.combos.filter(c => c.kind === 'conductArc').length, 0);

  // Tick 10 (inside 30-tick ICD): A4 + P15 hit does NOT trigger Conduct again
  for (let tick = 2; tick < 10; tick++) {
    resolver.step({ token: 'm3-conduct', tick, playing: true, actors, queries: openQueries, auxSources });
  }
  const b10 = resolver.step({
    token: 'm3-conduct', tick: 10, playing: true, actors, queries: openQueries, auxSources,
    emissions: [{
      kind: 'impact', cast: 3, emission: 0, owner: player.id, source: 'A4', side: 'player',
      origin: player.point, zone: 'dungeon', damage: 100, combo: p15Lv1.combo,
      shape: { kind: 'direct', targets: [t1.id] },
    }],
  });
  assert.equal(b10.combos.filter(c => c.kind === 'conductArc').length, 0, 'Conduct obeys 30-tick ICD');

  // Tick 30 (ICD elapsed): Conduct fires again!
  for (let tick = 11; tick < 30; tick++) {
    resolver.step({ token: 'm3-conduct', tick, playing: true, actors, queries: openQueries, auxSources });
  }
  const b30 = resolver.step({
    token: 'm3-conduct', tick: 30, playing: true, actors, queries: openQueries, auxSources,
    emissions: [{
      kind: 'impact', cast: 4, emission: 0, owner: player.id, source: 'A4', side: 'player',
      origin: player.point, zone: 'dungeon', damage: 100, combo: p15Lv1.combo,
      shape: { kind: 'direct', targets: [t1.id] },
    }],
  });
  assert.equal(b30.combos.filter(c => c.kind === 'conductArc').length, 2, 'Conduct triggers again after 30 ticks');
});

test('M3 Save Compat: pre-M3 activeRun with legacy 4-support catalogSnapshot loads cleanly without corrupt backup', () => {
  const tree = generateExpeditionTree(808);
  const legacyProfile = {
    ...defaultDungeonProfile(),
    activeRun: {
      runId: 'run-legacy-1',
      expeditionSeed: tree.expeditionSeed,
      rewardSeed: tree.rewardSeed,
      ascension: 0,
      catalogSnapshot: { actives: ['A1', 'A2', 'A5', 'A7'], supports: ['P4', 'P7', 'P8', 'P9'] },
      phase: 'prep',
      tree,
      selectedPath: [],
      currentNodeId: null,
      build: {
        buildRev: 0,
        ownedActives: ['A1', 'A5'],
        copies: [{ copyId: 'c1', supportId: 'P4', location: { slotId: 'main', socketIndex: 0 } }],
        slots: [
          { slotId: 'main', activeId: 'A1', level: 1 },
          { slotId: 'sub1', activeId: 'A5', level: 1 },
          { slotId: 'sub2', activeId: null, level: 1 },
        ],
        shards: 0,
      },
      entrySnapshot: null,
      pendingBossReward: null,
      lastClaimedBossReward: null,
      bankedOutcomeIds: [],
      runMetaEarned: 0,
      unlockedAscensionDelta: null,
    },
  };
  const map = new Map([[DUNGEON_PROFILE_KEY, JSON.stringify(legacyProfile)]]);
  const storage = {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
    removeItem: k => { map.delete(k); },
  };
  const loaded = loadDungeonProfile(storage);
  assert.equal(loaded.status, 'ok', 'legacy 4-support snapshot must remain valid');
  assert.deepEqual(loaded.profile.activeRun.catalogSnapshot.supports, ['P4', 'P7', 'P8', 'P9']);
});

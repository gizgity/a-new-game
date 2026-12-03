import test from 'node:test';
import assert from 'node:assert/strict';

import { DUNGEON_CHANNEL_RAMP } from '../.test-build/config/dungeonActions.js';
import { DUNGEON_COMBO, DUNGEON_M4 } from '../.test-build/config/dungeonResolution.js';
import { FIXED_STEP, PLAYER_SPEED } from '../.test-build/movement.js';
import { DungeonActions } from '../.test-build/dungeon/actions.js';
import { DungeonAuxSkills } from '../.test-build/dungeon/auxSkills.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { D } from '../.test-build/dungeon/geometry.js';
import { DungeonMainAttacks } from '../.test-build/dungeon/mainAttacks.js';
import { resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';

const openQueries = {
  firstWallHit: () => ({ ok: true, hit: null }),
  lineOfSight: () => true,
  canOccupy: () => true,
  maskVersion: 1,
};

function makeActor(id, x, y, opts = {}) {
  const hp = opts.hp ?? 600;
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

test('M4 A9 Whirlwind: channels stationary, ramps damage up to 1.8x MAX, cancels on move, and combos with P13 Fracture', () => {
  const actions = new DungeonActions('m4-a9');
  const main = new DungeonMainAttacks();
  const resolver = new DungeonDamageResolver('m4-a9', true);
  const stats = resolveDungeonSkill('A9', 1, [{ supportId: 'P13', level: 1 }]);
  const loadout = { main: stats.timing, aux: [null, null] };

  let playerPos = { x: 0, y: 0 };
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const target = makeActor(1, 1.5 * D, 0, { hp: 5000 });
  const actors = new Map([[player.id, player], [target.id, target]]);

  const spinDamages = [];
  let fractureBursts = 0;
  let movedCancel = false;
  let moveSpeedAfterCancel = 0;

  for (let tick = 0; tick < 195; tick++) {
    const move = tick === 190 ? { x: 0, y: 1 } : { x: 0, y: 0 };
    const world = {
      playing: true, alive: true, player: playerPos, facing: { x: 1, y: 0 }, zone: 'dungeon',
      visible: { x: -500, y: -500, width: 1000, height: 1000 }, targets: [], queries: openQueries,
      move: delta => {
        if (tick === 190) moveSpeedAfterCancel = Math.hypot(delta.x, delta.y) / FIXED_STEP;
        playerPos = { x: playerPos.x + delta.x, y: playerPos.y + delta.y };
        player.point = playerPos;
        return { point: playerPos, zone: 'dungeon' };
      },
    };
    const action = actions.step({
      token: 'm4-a9', sequence: tick + 1, move,
      mainHeld: true, manualDirection: null, auto: false, aux: [], dash: false, flask: false,
    }, world, loadout);
    if (tick === 190 && action.events.some(e => e.type === 'cancel' && e.reason === 'move')) movedCancel = true;
    const { emissions } = main.step(action, stats, player.id, openQueries);
    const batch = resolver.step({ token: 'm4-a9', tick, playing: true, actors, queries: openQueries, emissions });
    for (const h of batch.hits) {
      if (h.source === 'A9') spinDamages.push(h.offered);
    }
    fractureBursts += batch.combos.filter(c => c.kind === 'fractureBurst').length;
  }

  assert.ok(spinDamages.length >= 10, 'A9 emits initial commit + periodic channel spin pulses');
  assert.ok(spinDamages[spinDamages.length - 1] > spinDamages[0] * 1.7, 'A9 damage ramps while holding stationary');
  assert.ok(Math.abs(spinDamages[spinDamages.length - 1] - stats.damage * DUNGEON_CHANNEL_RAMP.maxMultiplier) < 1e-4, 'A9 caps at 1.8x MAX');
  assert.equal(movedCancel, true, 'moving immediately cancels A9 channel');
  assert.ok(Math.abs(moveSpeedAfterCancel - PLAYER_SPEED) < 1e-4, 'cancelling channel lets player move at full speed');
  assert.ok(fractureBursts >= 1, 'A9 + P13 auto-detonates Fracture during channel');
});

test('M4 A10 Ball Lightning: pierces enemies, zaps AoE every 0.25s, and returns with P11', () => {
  const resolver = new DungeonDamageResolver('m4-a10', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const e1 = makeActor(1, 2.2 * D, 0.8 * D, { hp: 1000 });
  const e2 = makeActor(2, 4.5 * D, -0.8 * D, { hp: 1000 });
  const actors = new Map([player, e1, e2].map(a => [a.id, a]));
  const stats = resolveDungeonSkill('A10', 1, [{ supportId: 'P11', level: 1 }]);

  let zaps = 0;
  let returns = 0;
  let e1Hits = 0;
  for (let tick = 0; tick < 220; tick++) {
    const emissions = tick === 0 ? [{
      kind: 'volley', cast: 1, emission: 0, owner: player.id, source: 'A10', side: 'player',
      origin: player.point, zone: 'dungeon', direction: { x: 1, y: 0 },
      projectile: stats.volley, damage: stats.damage,
    }] : [];
    const batch = resolver.step({ token: 'm4-a10', tick, playing: true, actors, queries: openQueries, emissions });
    zaps += batch.combos.filter(c => c.kind === 'orbZap').length;
    returns += batch.combos.filter(c => c.kind === 'returnTurn').length;
    e1Hits += batch.hits.filter(h => h.target === e1.id).length;
  }

  assert.equal(returns, 1, 'A10 + P11 returns once from max range');
  assert.ok(zaps >= 4, 'A10 pulses repeatedly along outbound & return flights');
  assert.ok(e1Hits >= 3, 'A10 + P11 hits e1 multiple times across outbound + return legs');
  assert.ok(e2.hp < 1000, 'A10 pierces past e1 and zaps e2');
});

test('M4 A11 Contagion Hex: amplifies damage (capped with Shock at +55%), deals DoT, and spreads on kill', () => {
  const resolver = new DungeonDamageResolver('m4-a11', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const cursed = makeActor(1, 2 * D, 0, { hp: 400 });
  const neighbor = makeActor(2, 4.2 * D, 0, { hp: 400 }); // 2.2D from cursed (< 3.0D spread radius)
  const actors = new Map([player, cursed, neighbor].map(a => [a.id, a]));
  const stats = resolveDungeonSkill('A11', 5, [{ supportId: 'P15', level: 5 }]); // Hex +32% + Shock +27% = 59% -> capped at 55%!

  // Apply A11 + P15 directly to cursed (not neighbor)
  resolver.step({
    token: 'm4-a11', tick: 0, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 1, emission: 0, owner: player.id, source: 'A11', side: 'player',
      origin: cursed.point, zone: 'dungeon', damage: 50, combo: stats.combo,
      hex: { bonus: stats.hexBonus, dotDamage: stats.hexDotDamage, durationTicks: 300 },
      shape: { kind: 'direct', targets: [cursed.id] },
    }],
  });
  assert.equal(resolver.hexFor(cursed.id, 0), DUNGEON_M4.hexBonus[4]);
  assert.equal(resolver.hexFor(neighbor.id, 0), 0);

  // Follow-up hit of 100 must deal exactly 100 * (1 + 0.55) = 155 due to totalDebuffCap
  const hpBefore = cursed.hp;
  resolver.step({
    token: 'm4-a11', tick: 1, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 2, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: 100,
      shape: { kind: 'direct', targets: [cursed.id] },
    }],
  });
  assert.ok(Math.abs((hpBefore - cursed.hp) - 100 * (1 + DUNGEON_COMBO.totalDebuffCap)) < 1e-4, 'Shock + Hex capped at +55%');

  // Step to tick 30 -> Hex DoT ticks once
  let dotHits = 0;
  for (let tick = 2; tick <= 30; tick++) {
    const b = resolver.step({ token: 'm4-a11', tick, playing: true, actors, queries: openQueries });
    dotHits += b.hits.filter(h => h.source === 'hexDot' && h.target === cursed.id).length;
  }
  assert.equal(dotHits, 1, 'Hex DoT fires at 30-tick cadence');

  // Kill cursed -> Hex spreads to neighbor!
  const killBatch = resolver.step({
    token: 'm4-a11', tick: 31, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 3, emission: 0, owner: player.id, source: 'A5', side: 'player',
      origin: cursed.point, zone: 'dungeon', damage: 500,
      shape: { kind: 'direct', targets: [cursed.id] },
    }],
  });
  assert.equal(killBatch.combos.filter(c => c.kind === 'hexSpread' && c.target === neighbor.id).length, 1);
  assert.equal(resolver.hexFor(neighbor.id, 31), DUNGEON_M4.hexBonus[4]);
});

test('M4 A12 Storm Trap: supports max 2 traps, triggers after arming, shocks, detonates Fracture, and conducts P15', () => {
  const aux = new DungeonAuxSkills();
  const resolver = new DungeonDamageResolver('m4-a12', true);
  const player = makeActor(-1, 0, 0, { side: 'player', role: 'player', hp: 100 });
  const enemy = makeActor(1, 3 * D, 0, { hp: 800 });
  const nearby = makeActor(2, 4.5 * D, 0, { hp: 800 });
  const actors = new Map([player, enemy, nearby].map(a => [a.id, a]));
  const trapStats = resolveDungeonSkill('A12', 1);
  const p13Stats = resolveDungeonSkill('A1', 1, [{ supportId: 'P13', level: 1 }]);

  const auxWorld = (targets) => ({ queries: openQueries, visible: { x: -500, y: -500, width: 1000, height: 1000 }, targets });

  // Place 3 traps rapidly -> max 2 active traps (oldest replaced); 2nd at x=0 (far), 3rd at x=3D (under enemy)
  const trapPoints = [{ x: -4 * D, y: 0 }, { x: 0, y: 0 }, { x: 3 * D, y: 0 }];
  for (let i = 0; i < 3; i++) {
    aux.step({
      tick: i, sequence: i + 1, maskVersion: 1, target: null, channel: null, protection: null,
      events: [{ type: 'commit', id: 'A12', cast: i + 1, origin: player.point, zone: 'dungeon', point: trapPoints[i], slot: 0 }],
    }, [trapStats, null], player.id, auxWorld([]));
  }
  assert.equal(aux.snapshot().traps.length, DUNGEON_M4.trapMaxActive, 'caps active Storm Traps at 2');

  // Prime 1 Fracture stack on enemy at tick 5
  resolver.step({
    token: 'm4-a12', tick: 5, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 10, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: p13Stats.damage, combo: p13Stats.combo,
      shape: { kind: 'direct', targets: [enemy.id] },
    }],
  });
  assert.equal(resolver.fractureStacksFor(enemy.id, 5), 1);

  // Before arming (tick 10 < 2 + 15 = 17), enemy standing on trap at x=3D does NOT trigger it
  const preArm = aux.step({
    tick: 10, sequence: 11, maskVersion: 1, target: null, channel: null, protection: null, events: [],
  }, [trapStats, null], player.id, auxWorld([{ id: enemy.id, point: enemy.point, zone: 'dungeon', alive: true, active: true }]));
  assert.equal(preArm.length, 0);

  // At tick 18 (armed!), trap at x=3D triggers -> detonates Fracture + applies Shock +15%!
  const triggered = aux.step({
    tick: 18, sequence: 19, maskVersion: 1, target: null, channel: null, protection: null, events: [],
  }, [trapStats, null], player.id, auxWorld([{ id: enemy.id, point: enemy.point, zone: 'dungeon', alive: true, active: true }]));
  assert.equal(triggered.length, 1);
  assert.equal(triggered[0].source, 'A12');

  const r2 = new DungeonDamageResolver('m4-a12-exec', true);
  // Prime 1 Fracture stack then resolve trap hit
  r2.step({
    token: 'm4-a12-exec', tick: 0, playing: true, actors, queries: openQueries,
    emissions: [{
      kind: 'impact', cast: 20, emission: 0, owner: player.id, source: 'A1', side: 'player',
      origin: player.point, zone: 'dungeon', damage: p13Stats.damage, combo: p13Stats.combo,
      shape: { kind: 'direct', targets: [enemy.id] },
    }],
  });
  const trapBatch = r2.step({
    token: 'm4-a12-exec', tick: 1, playing: true, actors, queries: openQueries,
    emissions: triggered,
  });
  assert.equal(trapBatch.combos.filter(c => c.kind === 'fractureBurst').length, 1, 'A12 detonates pre-existing Fracture');
  assert.equal(r2.shockFor(enemy.id, 1), DUNGEON_M4.trapShockBonus, 'A12 applies baseline Shock +15%');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { CELL, D, EPS } from '../.test-build/dungeon/geometry.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats, resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const point = (x, y) => ({ x, y });
const east = point(1, 0);
const token = 'pack-combat';
const door = { gate: point(790, 200), boss: point(798, 200), gateEnds: [point(790, 160), point(790, 240)] };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);
const trace = (t, data) => t.diagnostic(JSON.stringify(data));

function grid(wall = () => false) {
  const width = 56, height = 36;
  const rows = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) =>
    x > 0 && x < width - 1 && y > 0 && y < height - 1 && !wall(x, y) ? '1' : '0').join(''));
  return new WorldQueries({ width, height, rows }, door);
}

function enemy(id, role, x, y, extra = {}) {
  const spawn = point(x, y);
  return { id, side: 'enemy', zone: 'dungeon', role, rarity: 'white', radius: 14, leader: true, packId: String(id),
    spawn, home: spawn, point: spawn, hp: 100, maxHP: 100, damage: 10, moveSpeed: 100, ...extra };
}

function player(x, y, hp = 100) {
  return { id: 0, side: 'player', role: 'player', zone: 'dungeon', point: point(x, y), radius: 16, hp };
}

function fixture(members, hero, { queries = grid(), affixes = {}, mods = [] } = {}) {
  const packs = new Map();
  for (const actor of members) {
    const pack = packs.get(actor.packId) ?? { memberIds: [], affixes: { leader: [], escorts: null, ...affixes[actor.packId] } };
    pack.memberIds.push(actor.id);
    packs.set(actor.packId, pack);
  }
  const combat = new DungeonPackCombat({ token, actors: new Map(members.map(a => [a.id, a])), packs }, queries, resolveDungeonNodeStats(mods));
  const step = (tick, extra) => combat.step({ token, tick, player: hero, playing: true, ...extra });
  const until = (start, end) => { for (let tick = start; tick <= end; tick++) assert.ok(step(tick)); };
  const loadout = { main: resolveDungeonSkill('A1', 1, []).timing, aux: [null, null] };
  const action = (tick, extra, move = () => ({ point: hero.point, zone: hero.zone })) => combat.stepActions(hero.id,
    { token, sequence: tick + 1, dash: false, move: east, mainHeld: false, manualDirection: null, auto: false, aux: [], flask: false, ...extra },
    { player: hero.point, zone: hero.zone, speed: 260, alive: hero.hp > 0, playing: true, facing: east,
      visible: { x: 0, y: 0, width: 790, height: 500 }, targets: combat.ai.actionTargets(), queries, move }, loadout);
  return { combat, step, until, action, queries };
}

const base = (cast, origin, extra = {}) => ({ cast, emission: 0, owner: 0, side: 'player', zone: 'dungeon', source: 'test', origin, ...extra });
const strike = (cast, target, damage, origin = point(250, 200), extra) => ({ ...base(cast, origin, extra), kind: 'impact',
  damage, shape: { kind: 'direct', targets: [target] } });
const bullet = (cast, x, y, damage, extra) => ({ ...base(cast, point(x, y), extra), kind: 'volley', direction: east, damage,
  projectile: { speed: 600, range: 60, count: 1, pierce: 0, hops: 0 } });

test('E02d: Grunt/Bulwark use the captured cone at the exact commit tick', t => {
  const rows = [];
  for (const [role, due, range, recovery] of [['grunt', 26, 1.8, 14], ['bulwark', 45, 2.8, 45]]) {
    for (const miss of [false, true]) {
      const hero = player(250, 200), member = enemy(1, role, 200, 200);
      const sim = fixture([member], hero);
      const start = sim.step(0).cues.started[0];
      assert.equal(start.commitTick, due);
      close(start.shape.radius, range * D);
      sim.until(1, due - 1);
      if (miss) hero.point = point(150, 200);
      const batch = sim.step(due);
      assert.deepEqual(batch.cues.committed[0].shape, start.shape);
      assert.deepEqual(batch.cues.committed[0].direction, east);
      assert.deepEqual(batch.hits.map(h => [h.source, h.owner, h.fraction, h.damage]), miss ? [] : [[role, 1, 1, 10]]);
      assert.equal(sim.combat.ai.stateFor(1).recoveryUntil, due + recovery);
      rows.push({ role, miss, due, shape: start.shape, hp: hero.hp, recoveryUntil: due + recovery, family: batch.families[0].id });
    }
  }
  trace(t, { case: 'cones', seed: null, rows });
});

test('E02d/E05: before the deadline Volatile is a Player kill, at the endpoint it self-detonates', t => {
  const rows = [];
  for (const [mode, originX] of [['before', 181], ['endpoint', 176], ['miss', 176]]) {
    const hero = player(249, 200), v = enemy(2, 'volatile', 200, 200, { packId: '1', leader: false, hp: 10 });
    const sim = fixture([enemy(1, 'grunt', 620, 200), v], hero);
    const start = sim.step(0).cues.started[0];
    assert.equal(start.commitTick, 51);
    sim.until(1, 49);
    sim.step(50, { emissions: [bullet(sim.combat.resolver.nextCast(), originX, 200, 20)] });
    if (mode === 'miss') hero.point = point(285, 200);
    const end = sim.step(51);
    const early = mode === 'before';
    assert.equal(end.kills.length, Number(early));
    assert.equal(end.selfDetonations.length, Number(!early));
    assert.equal(end.cues.cancelled.some(cue => cue.actorId === 2), early);
    assert.equal(end.cues.committed.some(cue => cue.actorId === 2), !early);
    assert.equal(v.hp, 0);
    assert.equal(hero.hp, mode === 'endpoint' ? 90 : 100);
    if (early) {
      close(end.hits[0].fraction, 0.5);
      assert.equal(end.kills[0].owner, hero.id);
    } else {
      assert.deepEqual(end.selfDetonations[0], { token, tick: 51, zone: 'dungeon', target: 2,
        attackId: start.attackId, kind: 'selfDetonated', owner: null });
      if (mode === 'endpoint') assert.equal(end.hits[0].fraction, 1);
    }
    assert.equal(sim.step(51), null);
    rows.push({ mode, heroHP: hero.hp, kill: end.kills[0] ?? null, terminal: end.selfDetonations[0] ?? null,
      fraction: end.hits[0]?.fraction ?? null });
  }
  trace(t, { case: 'volatile', seed: null, rows });
});

test('a cast admitted earlier keeps its family when both sides die at the same endpoint', t => {
  const hero = player(250, 200, 10), grunt = enemy(1, 'grunt', 200, 200, { hp: 5 });
  const sim = fixture([grunt], hero);
  const heroCast = sim.action(0, { mainHeld: true, manualDirection: east }).events[0].cast;
  const windup = sim.step(0).cues.started[0];
  assert.equal(heroCast + 1, windup.attackId);
  sim.until(1, 25);
  const batch = sim.step(26, { emissions: [strike(heroCast, 1, 5)] });
  assert.deepEqual(batch.kills.map(({ owner, target, cast }) => [owner, target, cast]), [[0, 1, heroCast], [1, 0, windup.attackId]]);
  assert.equal(batch.playerAlive, false);
  assert.equal(new Set(batch.families.map(family => family.id)).size, 2);
  assert.equal(sim.step(27), null);
  trace(t, { case: 'simultaneous', seed: null, tick: batch.tick, kills: batch.kills, families: batch.families });
});

test('Archer starts sweeping after commit, keeps its captured path and stops at the wall', t => {
  const hero = player(360, 200), archer = enemy(1, 'archer', 200, 200);
  const wallX = 25 * CELL;
  const sim = fixture([archer], hero, { queries: grid(x => x === 25) });
  const cue = sim.step(0).cues.started[0];
  assert.equal(cue.projectile.count, 1);
  sim.until(1, 38);
  hero.point = point(wallX + CELL + 18, 200);
  const commit = sim.step(39);
  assert.equal(commit.paths.length, 0);
  assert.equal(commit.projectiles, 1);
  close(sim.step(40).paths[0].to.x - 200, 7 * D / 60);
  let wall;
  for (let tick = 41; tick < 100 && !wall; tick++) {
    const batch = sim.step(tick);
    assert.equal(batch.hits.length, 0);
    if (batch.endings.some(end => end.reason === 'wall')) wall = batch;
  }
  assert.ok(wall);
  close(wall.paths[0].to.x, wallX - cue.projectile.radius - EPS);
  assert.equal(wall.paths[0].family, commit.families[0].id);
  trace(t, { case: 'archerWall', seed: null, cue, ended: wall.tick, paths: wall.paths, endings: wall.endings });
});

test('K-A wall ties beat a hostile projectile contact at the swept collider boundary', t => {
  const hero = player(220, 200), resolver = new DungeonDamageResolver(token);
  const actors = new Map([[hero.id, hero]]);
  const shot = { ...bullet(1, 199, 200, 10, { side: 'enemy', owner: 1 }), radius: 3 };
  const radii = [];
  const queries = { ...grid(), firstWallHit(_a, _b, r) { radii.push(r); return { ok: true, hit: { fraction: 0.2 } }; } };
  resolver.step({ token, playing: true, tick: 0, actors, queries, emissions: [shot] });
  const batch = resolver.step({ token, playing: true, tick: 1, actors, queries });
  assert.deepEqual(radii, [3]);
  assert.equal(batch.hits.length, 0);
  assert.equal(batch.endings[0].reason, 'wall');
  trace(t, { case: 'wallTie', seed: null, fraction: batch.endings[0].fraction, radii });
});

test('spines preserves one family at D04/D12 caps and marks keep three captured origins', t => {
  const mods = [['D04', 50], ['D12', 60]].map(([id, numerator]) => ({ id, numerator, denominator: 1, depth: 9 }));
  const hero = player(245, 200);
  const sim = fixture([enemy(1, 'grunt', 200, 200)], hero, { mods, affixes: { 1: { leader: ['spines'] } } });
  const cue = sim.step(0).cues.started[0];
  assert.equal(cue.projectile.count, 6);
  close(cue.projectile.speed, 9.1 * D);
  close(cue.projectile.halfAngle, 24 * Math.PI / 180);
  sim.until(1, 47);
  const committed = sim.step(48);
  assert.equal(committed.projectiles, 6);
  assert.equal(sim.combat.ai.stateFor(1).affixReady, 348);
  const first = sim.step(49);
  assert.equal(first.paths.length, 6);
  const spread = first.paths.map(({ to }) => Math.atan2(to.y - 200, to.x - 200));
  close(spread[0], -cue.projectile.halfAngle);
  close(spread[5], cue.projectile.halfAngle);
  const hits = [];
  for (let tick = 50; tick <= 88; tick++) hits.push(...sim.step(tick).hits.filter(h => h.source === 'spines'));
  assert.deepEqual(hits.map(h => [h.offered, h.family]), [[5, committed.families[0].id]]);

  const marked = player(350, 200);
  const marks = fixture([enemy(1, 'archer', 200, 200)], marked, { mods, affixes: { 1: { leader: ['delayedMarks'] } } });
  const captured = marks.step(0).cues.started[0];
  marks.until(1, 59);
  marked.point = point(350, 240);
  const burst = marks.step(60);
  assert.equal(burst.areas.length, 3);
  assert.deepEqual(burst.areas.map(a => a.origin), captured.shape.centers);
  assert.deepEqual(burst.hits.map(h => [h.emission, h.offered]), [[1, 5]]);
  assert.equal(marks.combat.ai.stateFor(1).affixReady, 360);
  trace(t, { case: 'spinesAndMarks', seed: null, spines: cue.projectile, volleyHits: hits, spread, centers: captured.shape.centers,
    markHits: burst.hits, ready: [348, 360] });
});

test('Snare uses a wall-clipped lane and applies walking slow once through its last active tick', t => {
  const wallX = 19 * CELL;
  const mods = [{ id: 'D05', numerator: 40, denominator: 1, depth: 5 }];
  const rows = [];
  for (const stepIn of [48, 107, 108]) {
    const hero = player(260, 200), sim = fixture([enemy(1, 'grunt', 200, 200)], hero,
      { queries: grid(x => x === 19), affixes: { 1: { leader: ['snareLine'] } }, mods });
    const cue = sim.step(0).cues.started[0];
    assert.equal(cue.commitTick, 48);
    close(cue.shape.width, 0.75 * D);
    close(cue.clippedLength, wallX - 200 - EPS);
    for (let tick = 0; tick <= 47; tick++) sim.action(tick);
    sim.until(1, 47);
    if (stepIn !== 48) hero.point = point(wallX + CELL + 18, 200);
    const slows = [];
    const moves = [];
    let lastLane;
    for (let tick = 48; tick <= 109; tick++) {
      if (tick === stepIn) hero.point = point(260, 200);
      if (tick === 48) assert.equal(sim.step(tick, { playing: false }), null);
      const action = sim.action(tick, { dash: tick === stepIn + 2 }, delta => {
        if (tick === stepIn + 1 || tick === stepIn + 2) moves.push(delta.x);
        return { point: hero.point, zone: hero.zone };
      });
      const batch = sim.step(tick, { protection: action.protection });
      assert.ok(batch.hits.every(hit => hit.source !== 'snareLine'));
      if (batch.lanes.length) lastLane = tick;
      slows.push(...batch.slowContacts);
    }
    assert.equal(lastLane, 107);
    assert.equal(slows.length, Number(stepIn < 108));
    if (slows.length) {
      const until = stepIn + 90;
      assert.equal(slows[0].until, until);
      close(sim.combat.resolver.slowFor(hero.id, until - 1), 0.2);
      assert.equal(sim.combat.resolver.slowFor(hero.id, until), 0);
      close(moves[0], 260 / 60 * 0.8);
      close(moves[1], 920 / 60);
    }
    rows.push({ stepIn, expires: slows[0]?.until ?? null, lastLane, hp: hero.hp, width: cue.shape.width, length: cue.clippedLength });
  }
  trace(t, { case: 'snare', seed: null, rows });
});

test('guard picks the strongest valid direction and escort guard drops within the lethal batch', t => {
  const hero = player(650, 200), leader = enemy(1, 'bulwark', 200, 200, { hp: 400 });
  const escort = enemy(2, 'grunt', 200, 250, { packId: '1', leader: false, rarity: 'blue', hp: 400, moveSpeed: 0 });
  const sim = fixture([leader, escort], hero, { affixes: { 1: { leader: ['directionalGuard'], escorts: 'escortGuard' } } });
  const attack = (id, amount, from) => strike(sim.combat.resolver.nextCast(), id, amount, from);
  const start = sim.step(119, { emissions: [attack(1, 100, point(250, 200)), attack(1, 100, point(150, 200)),
    attack(2, 100, point(150, 250))] });
  assert.deepEqual(start.hits.map(h => h.damage), [50, 100, 80]);
  hero.point = point(250, 200);
  const cast = sim.step(120, { emissions: [attack(1, 100, point(250, 200))] });
  assert.ok(cast.cues.started.some(cue => cue.key === 'bulwark'));
  assert.equal(cast.hits[0].damage, 100);
  sim.until(121, 164);
  const commit = sim.step(165, { emissions: [attack(1, 200, point(250, 200)), attack(2, 100, point(150, 250))] });
  assert.deepEqual(commit.hits.filter(h => h.owner === 0).map(h => h.damage), [150, 100]);
  assert.equal(commit.kills[0].target, 1);
  assert.ok(commit.hits.some(h => h.owner === 1));

  const guard = fixture([enemy(1, 'grunt', 200, 200, { hp: 500, moveSpeed: 0 })], player(650, 200),
    { affixes: { 1: { leader: ['directionalGuard'] } } });
  const phases = [];
  for (let tick = 119; tick <= 300; tick++) {
    const sample = [119, 120, 300].includes(tick);
    const batch = guard.step(tick, { emissions: sample ? [strike(guard.combat.resolver.nextCast(), 1, 100)] : [] });
    if (sample) phases.push(batch.hits[0].damage);
  }
  assert.deepEqual(phases, [65, 100, 65]);
  trace(t, { case: 'guard', seed: null, phases, idleDamage: start.hits.map(h => h.damage), windupDamage: cast.hits[0].damage,
    commit: commit.hits, auraEnd: commit.kills[0].tick });
});

test('Dash blocks before Ward, then post-hit protection expires at the fractional contact deadline', t => {
  const hero = player(250, 200);
  const sim = fixture([enemy(1, 'grunt', 200, 200)], hero);
  const hostile = { side: 'enemy', owner: 1 };
  const impact = () => strike(sim.combat.resolver.nextCast(), 0, 10, point(200, 200), hostile);
  const ward = { ...base(sim.combat.resolver.nextCast(), hero.point), kind: 'ward', capacity: 4, duration: 3 };
  let first, lastDash;
  for (let tick = 0; tick <= 11; tick++) {
    const action = sim.action(tick, { dash: tick === 0 });
    const emissions = tick === 0 ? [ward, impact(), impact()] : tick === 10 ?
      [bullet(sim.combat.resolver.nextCast(), 229, 200, 10, hostile)] : tick === 11 ? [impact()] : [];
    const batch = sim.step(tick, { protection: action.protection, emissions });
    if (tick === 0) {
      first = batch;
      assert.deepEqual(batch.blocks.map(b => b.reason), ['perfectDash', 'dash']);
      assert.equal(sim.combat.resolver.wardFor(hero.id).capacity, 4);
    }
    if (tick === 11) lastDash = batch;
  }
  assert.deepEqual(lastDash.blocks.map(b => b.reason), ['dash']);
  close(lastDash.blocks[0].fraction, 0.5);
  assert.deepEqual(lastDash.hits.map(h => [h.absorbed, h.damage]), [[4, 6]]);
  sim.until(12, 48);
  sim.step(49, { emissions: [bullet(sim.combat.resolver.nextCast(), 229, 200, 10, hostile)] });
  const deadline = sim.step(50, { emissions: [impact()] });
  // The tick-11 damage sets expiry to 50. A fractional contact in the tick is early, the endpoint is not.
  assert.deepEqual(deadline.blocks.map(b => [b.reason, b.fraction]), [['postHit', 0.5]]);
  assert.equal(deadline.hits[0].fraction, 1);
  trace(t, { case: 'protection', seed: null, dash: first.blocks, dashTail: lastDash.blocks, wardHit: lastDash.hits[0],
    deadline: { tick: 50, blocks: deadline.blocks, hit: deadline.hits[0] } });
});

test('seed 808 runs the joined pack batch on a locked world and isolates at the real gate', async t => {
  const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
    ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
  const world = await generateWorld(identity, []);
  assert.ok(world.ok);
  const session = new WorldSession(world.definition), header = sequence => ({ identity, token: session.token, sequence });
  const init = createDungeonEncounter(session, header(0));
  assert.ok(init.ok);
  const combat = new DungeonPackCombat(init.encounter, session.queries, resolveDungeonNodeStats([]));
  const anchor = init.encounter.actors.get(init.encounter.packs.get('p001').memberIds[0]);
  const hero = player(anchor.point.x, anchor.point.y);
  const step = tick => combat.step({ token: session.token, tick, playing: true, player: hero });
  const commits = [];
  let before;
  for (let tick = 0; tick <= 52; tick++) {
    before = step(tick);
    commits.push(...before.cues.committed.map(cue => [tick, cue.actorId, cue.key]));
  }
  assert.ok(commits.length > 0);
  assert.ok(before.projectiles > 0);
  const { totalKill, totalElite, mainKill, mainElite } = world.definition.budget;
  assert.ok(session.progress(header(1), { totalKill, totalElite, killed: mainKill, earnedElite: mainElite,
    alive: true, draftPending: false }).ok);
  const { approach, bossEntry } = world.definition.layout;
  const request = session.approach(approach, bossEntry);
  const entry = session.resolveEntry(header(2), request, true, bossEntry);
  assert.ok(entry.ok);
  assert.deepEqual(combat.isolateDungeon('stale'), []);
  const cancelled = combat.isolateDungeon(session.token);
  hero.zone = 'boss';
  hero.point = entry.position;
  const inside = step(53);
  assert.equal(inside.projectiles + inside.lanes.length + inside.paths.length + inside.hits.length + inside.cues.started.length, 0);
  assert.equal(combat.ai.actionTargets().some(actor => actor.active), false);
  assert.equal(combat.step({ token: 'stale', tick: 54, playing: true, player: hero }), null);
  trace(t, { case: 'lockedWorldGate', seed: 808, digest: world.digest, commits, hp: hero.hp, projectilesBefore: before.projectiles,
    cancelled: cancelled.map(c => c.attackId), maskVersion: session.queries.maskVersion });
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonActions } from '../.test-build/dungeon/actions.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { D } from '../.test-build/dungeon/geometry.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import {
  capDungeonSkillBuckets, rescaleDungeonHP, resolveDungeonNodeStats, resolveDungeonSkill,
  scaleDungeonEnemy, supportsDungeonSkill,
} from '../.test-build/dungeon/skillStats.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≈ ${expected}`);
const mods = (...rolls) => resolveDungeonNodeStats(rolls.map(([id, numerator, depth = 9, denominator = 1]) =>
  ({ id, numerator, denominator, depth })));
const trace = (name, data) => {
  if (process.env.DUNGEON_RESOLVER_TRACE === '1') console.log('RESOLVER_TRACE ' + JSON.stringify({ name, data }));
};

test('S3 compatibility checks all 72 cells, 35 allowed and 37 rejected', () => {
  const rows = [
    ['P1', '01000001'], ['P2', '01000001'], ['P3', '01000001'],
    ['P4', '10111100'], ['P5', '11101000'], ['P6', '00000111'],
    ['P7', '11110001'], ['P8', '00001111'], ['P9', '11111111'],
  ];
  let allowed = 0;
  for (const [support, row] of rows) {
    for (const [index, el] of Array.from(row).entries()) {
      const skill = 'A' + (index + 1), compatible = el === '1';
      assert.equal(supportsDungeonSkill(skill, support), compatible, support + '/' + skill);
      if (compatible) {
        allowed++;
        assert.equal(resolveDungeonSkill(skill, 1, [support]).timing.id, skill);
      } else {
        assert.throws(() => resolveDungeonSkill(skill, 1, [support]), RangeError);
      }
    }
  }
  assert.equal(allowed, 35);
  assert.throws(() => resolveDungeonSkill('A2', 1, ['P1', 'P1']), RangeError);
  assert.throws(() => resolveDungeonSkill('A8', 1, ['P1', 'P2', 'P3']), RangeError);
  assert.throws(() => resolveDungeonSkill('A1', 0), RangeError);
  trace('compatibility', { pairs: 72, allowed, rejected: 72 - allowed, rows });
});

test('S01/S02 volley damage, slot level, main cadence and separate echo coefficient', () => {
  const a2 = resolveDungeonSkill('A2', 1, ['P1', 'P3', 'P7'], mods(['B09', 1, 4], ['B09', 1, 5], ['B09', 1, 6]));
  assert.deepEqual(a2.volley, { speed: 384, range: 224, count: 5, pierce: 0, hops: 2 });
  near(a2.damage, 18.75);
  near(a2.interval, 0.32);
  const a1 = resolveDungeonSkill('A1', 5, ['P5', 'P9'], mods(['B01', 65], ['B01', 65]));
  near(a1.damage, 295.8);
  near(a1.interval, 0.60 / 0.70);
  assert.equal(a1.echo, true);
  const player = actor(0, 0, 0), enemy = actor(1, 30, 0, { hp: 1000 });
  const sim = fixture([player, enemy]);
  const first = sim.step(0, [impact(1, a1.damage, { shape: { kind: 'cone', direction: east, radius: a1.radius, halfAngle: 52 * Math.PI / 180 }, echo: 'snapshot' })]);
  sim.until(1, 10);
  const echo = sim.step(11);
  near(first.hits[0].offered, 295.8);
  near(echo.hits[0].offered, 118.32);
  trace('S01-S02', { a2, a1, hit: first.hits[0], echo: echo.hits[0] });
});

test('S03 resolved A4 interval drives the real action clock without moving the beam length', () => {
  const a4 = resolveDungeonSkill('A4', 1, ['P4', 'P7'], mods(['B02', 40], ['B03', 30]));
  near(a4.beamWidth / D, 1.085);
  near(a4.timing.range / D, 6.5);
  near(a4.damage, 12);
  near(a4.interval, 0.10 / 1.65);
  const actions = new DungeonActions('clock');
  const loadout = { main: a4.timing, aux: [null, null] };
  const queries = openQueries();
  const world = {
    playing: true, alive: true, player: zero, facing: east, zone: 'dungeon',
    visible: { x: -100, y: -100, width: 200, height: 200 }, targets: [],
    queries, move: () => ({ point: zero, zone: 'dungeon' }),
  };
  const run = release => {
    const clock = release ? new DungeonActions('clock') : actions;
    const pulses = [], commits = [];
    for (let tick = 0; tick <= (release ? 26 : 16); tick++) {
      const result = clock.step({
        token: 'clock', sequence: tick + 1, move: zero, mainHeld: !release || tick !== 13,
        manualDirection: east, auto: false, aux: [], dash: false, flask: false,
      }, world, loadout);
      if (result.events.some(e => e.type === 'commit')) commits.push(tick);
      if (result.events.some(e => e.type === 'channelPulse')) pulses.push(tick);
    }
    return { commits, pulses };
  };
  const held = run(false), restarted = run(true);
  assert.deepEqual(held, { commits: [8], pulses: [12, 16] });
  assert.deepEqual(restarted, { commits: [8, 22], pulses: [12, 26] });
  trace('S03', { a4, held, restarted });
});

test('S04–S07 separate cap buckets, Ward and field scaling', () => {
  const field = resolveDungeonSkill('A6', 5, ['P9', 'P4']);
  near(field.slow, 0.60); near(field.bossSlow, 0.20); near(field.damage, 9.6); near(field.timing.cooldown, 12);
  near(field.interval, 0.50);
  const fasterField = resolveDungeonSkill('A6', 1, ['P8'], mods(['B02', 40]));
  near(fasterField.slow, 0.30); near(fasterField.bossSlow, 0.105); near(fasterField.damage, 7.2);
  near(fasterField.interval, 0.50);
  const a7 = resolveDungeonSkill('A7', 5, ['P9', 'P8'], undefined, 160);
  const a7Capped = resolveDungeonSkill('A7', 5, ['P9'], undefined, 160);
  near(a7.shield, 92);
  near(a7Capped.shield, 96);
  const a5 = resolveDungeonSkill('A5', 1, ['P8'], mods(['B04', 35]));
  const a5WithDebuff = resolveDungeonSkill('A5', 1, ['P8'], mods(['B04', 35], ['D11', 40]));
  near(a5.timing.cooldown, 3.5);
  near(a5WithDebuff.timing.cooldown, 5.25);
  const duration = mods(['B10', 35]);
  const a8 = resolveDungeonSkill('A8', 1, ['P6'], duration);
  near(a8.duration, 8); near(a8.timing.cooldown, 13.8);
  near(resolveDungeonSkill('A6', 1, ['P6'], duration).duration, 6.4);
  near(resolveDungeonSkill('A7', 1, ['P6'], duration).duration, 4.8);
  const buckets = { damage: -0.90, rate: 0.90, size: 0.80, cooldown: -0.80, duration: 0.80, projectiles: 7, pierce: 8, hops: 4, shield: 0, slow: 0 };
  const capped = capDungeonSkillBuckets(buckets);
  assert.deepEqual(capped, { damage: 0.25, rate: 1.75, size: 1.6, cooldown: 0.5, duration: 1.6, projectiles: 5, pierce: 5, hops: 3, shield: 1, slow: 0 });
  assert.equal(capDungeonSkillBuckets({ ...buckets, damage: 2.40 }).damage, 3);
  trace('S04-S07', { field, fasterField, ward: a7.shield, wardCap: a7Capped.shield, cds: [a5.timing.cooldown, a5WithDebuff.timing.cooldown], a8, capped });
});

test('W01–W05 depth, Ascension, final profile, HP ratio and fractional Flask scalars', () => {
  const grunt = { kind: 'monster', hp: 60, damage: 5 };
  const boss = { kind: 'boss', hp: 4200, damage: 24 };
  const final = { kind: 'final', hp: 24000, damage: 32 };
  const capped = mods(['D01', 100], ['D02', 100], ['B05', 80]);
  assert.deepEqual(scaleDungeonEnemy(grunt, 1, 0), { hp: 60, damage: 5 });
  near(scaleDungeonEnemy(boss, 1, 0).hp, 4200);
  const lastGrunt = scaleDungeonEnemy(grunt, 9, 4, capped);
  near(lastGrunt.hp, 352.8); near(lastGrunt.damage, 13.23);
  near(scaleDungeonEnemy(boss, 8, 4, capped).damage, 63.504);
  const finalStats = scaleDungeonEnemy(final, 9, 4, capped);
  near(finalStats.hp, 67200); near(finalStats.damage, 62.72);
  assert.equal(capped.maxHP, 160);
  assert.equal(rescaleDungeonHP(35, 100, 160), 56);
  assert.equal(rescaleDungeonHP(56, 160, 160), 56);
  assert.equal(rescaleDungeonHP(0, 100, 160), 0);
  const mixedFlask = mods(['B08', 8], ['D10', 12]);
  const heal = mods(['D09', 34]).flaskHeal;
  near(4 * mixedFlask.flaskCharge, 3.84); near(12 * mixedFlask.flaskCharge, 11.52);
  near(4 * mods(['D10', 55]).flaskCharge, 2.6);
  near(4 * mods(['B08', 85]).flaskCharge, 6);
  near(35 * heal, 24.5); near(20 * heal, 14);
  trace('W01-W05', { lastGrunt, finalStats, hp: rescaleDungeonHP(35, 100, 160), perKill: 4 * mixedFlask.flaskCharge, threeKills: 12 * mixedFlask.flaskCharge, heal: [35 * heal, 20 * heal] });
});

const zero = { x: 0, y: 0 };
const east = { x: 1, y: 0 };
const actor = (id, x, y, overrides = {}) => ({
  id, side: id === 0 ? 'player' : 'enemy', role: id === 0 ? 'player' : 'grunt', rarity: id === 0 ? undefined : 'white',
  point: { x, y }, radius: 1, zone: 'dungeon', hp: 100, ...overrides,
});
const openQueries = overrides => ({
  maskVersion: 0, canOccupy: () => true, firstWallHit: () => ({ ok: true, hit: null }), lineOfSight: () => true, ...overrides,
});
const impact = (cast, damage, overrides = {}) => ({
  kind: 'impact', cast, emission: 0, owner: 0, side: 'player', source: 'skill', origin: zero, zone: 'dungeon',
  damage, shape: { kind: 'direct', targets: [1] }, ...overrides,
});
const volley = (cast, stats, overrides = {}) => ({
  kind: 'volley', cast, emission: 0, owner: 0, side: 'player', source: 'needle', origin: zero, zone: 'dungeon',
  direction: east, damage: stats.damage, projectile: stats.volley, ...overrides,
});
function fixture(targets, queries = openQueries(), token = 'test') {
  const resolver = new DungeonDamageResolver(token), actors = new Map(targets.map(e => [e.id, e]));
  const step = (tick, emissions = [], override = {}) =>
    resolver.step({ token, tick, playing: true, actors, queries, emissions, ...override });
  const until = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => step(from + i));
  return { resolver, actors, step, until };
}

test('Crystal Bolt stops by default, redirects with Chain, and spends Xuyên after Chain', () => {
  const resolveShot = (supports, points, queries) => {
    const targets = points.map(([x, y], index) => actor(index + 1, x, y, { radius: 3 }));
    const sim = fixture([actor(0, 0, 0), ...targets], queries);
    sim.step(0, [volley(1, resolveDungeonSkill('A2', 1, supports), { source: 'A2' })]);
    return sim.until(1, 120);
  };
  const ids = frames => frames.flatMap(frame => frame.hits).map(hit => hit.target);
  const straight = [[25, 0], [50, 0], [75, 0], [100, 0]];
  const aroundCorner = [[28, 0], [25, 32], [25, 65], [25, 99], [25, 128], [25, 160]];
  assert.deepEqual(ids(resolveShot([], straight)), [1]);
  assert.deepEqual(ids(resolveShot(['P2'], straight)), [1, 2, 3]);
  const emptyLane = resolveShot(['P2'], [straight[0]]);
  assert.deepEqual(ids(emptyLane), [1]);
  assert.equal(emptyLane.flatMap(frame => frame.endings)[0].reason, 'range');
  const end = emptyLane.flatMap(frame => frame.paths).at(-1).to;
  near(end.x, resolveDungeonSkill('A2', 1, ['P2']).volley.range);
  near(end.y, 0);
  assert.deepEqual(ids(resolveShot(['P3'], aroundCorner)), [1, 2, 3]);
  assert.deepEqual(ids(resolveShot(['P3'], aroundCorner, openQueries({ lineOfSight: () => false }))), [1]);
  const both = resolveShot(['P2', 'P3'], aroundCorner).flatMap(frame => frame.hits);
  assert.deepEqual(both.map(hit => [hit.target, hit.hop]), [[1, 0], [2, 1], [3, 2], [4, 0], [5, 0]]);
  assert.ok(both[0].tick < both[1].tick && both[1].tick < both[2].tick);
});

test('five-projectile volley offers 18.75 once per Boss and keeps defense applied once', () => {
  const boss = actor(1, 24, 0, { role: 'boss', radius: 11, defense: { scale: 0.5 } });
  const stats = resolveDungeonSkill('A2', 1, ['P1', 'P3', 'P7'], mods(['B09', 2]));
  const sim = fixture([boss, actor(0, 0, 0)]);
  const spawned = sim.step(0, [volley(1, stats)]);
  assert.equal(spawned.hits.length, 0);
  assert.equal(spawned.projectiles, 5);
  const hits = sim.until(1, 35).flatMap(frame => frame.hits);
  assert.equal(hits.length, 1);
  near(hits[0].offered, 18.75); near(hits[0].damage, 9.375);
  trace('volley-dedup', { projectiles: spawned.projectiles, hits });
});

test('volley resolves three pierces before chain, checks LOS and suppresses other bullets on a visited target', () => {
  const enemies = [32, 72, 112, 152].map((x, i) => actor(i + 1, x, 0));
  const h5 = actor(5, 180, 180 * Math.tan(Math.PI / 15));
  const h6 = actor(6, 265, 75);
  const blocked = actor(7, 157, 5);
  const sim = fixture([blocked, h6, h5, ...enemies.reverse(), actor(0, 0, 0)],
    openQueries({ lineOfSight: (_from, to) => to !== blocked.point }));
  const stats = { damage: 18.75, volley: { speed: 384, range: 224, count: 3, pierce: 3, hops: 2 } };
  sim.step(0, [volley(1, stats)]);
  const frames = sim.until(1, 35);
  const hits = frames.flatMap(frame => frame.hits);
  assert.deepEqual(hits.map(e => [e.target, e.hop]), [[1, 0], [2, 0], [3, 0], [4, 0], [5, 1], [6, 2]]);
  assert.equal(new Set(hits.map(e => e.family)).size, 1);
  assert.ok(hits.every(e => e.projectile === 1));
  for (const hit of hits) near(hit.offered, 18.75);
  trace('pierce-chain', hits);
});

test('exact wall tie stops before the fourth target and never chains from the wall', () => {
  const wallX = 151;
  const queries = openQueries({
    firstWallHit(from, end) {
      if (from.x > wallX || end.x < wallX) return { ok: true, hit: null };
      const fraction = (wallX - from.x) / (end.x - from.x);
      return { ok: true, hit: { fraction, point: { x: wallX, y: from.y }, normal: { x: -1, y: 0 } } };
    },
  });
  const targets = [32, 72, 112, 152, 160, 180].map((x, i) => actor(i + 1, x, i < 4 ? 0 : 22));
  const sim = fixture([actor(0, 0, 0), ...targets], queries);
  sim.step(0, [volley(1, { damage: 18.75, volley: { speed: 384, range: 224, count: 3, pierce: 3, hops: 2 } })]);
  const frames = sim.until(1, 35), hits = frames.flatMap(f => f.hits), walls = frames.flatMap(f => f.endings);
  assert.deepEqual(hits.map(e => e.target), [1, 2, 3]);
  near(hits.reduce((damage, e) => damage + e.offered, 0), 56.25);
  assert.ok(walls.some(e => e.projectile === 1 && e.reason === 'wall'));
  trace('wall-tie', { hits, walls });
});

test('K-W wall and gate queries stop live projectiles and block area hits', () => {
  const queries = new WorldQueries({ width: 8, height: 3, rows: ['11111111', '11111111', '11111111'] }, {
    gate: { x: 64, y: 24 }, gateEnds: [{ x: 64, y: 0 }, { x: 64, y: 48 }], boss: { x: 100, y: 24 },
  });
  for (const gate of ['locked', 'open']) {
    queries.setGate(gate);
    const target = actor(1, 88, 24, { zone: 'world' });
    const sim = fixture([actor(0, 32, 24, { zone: 'world' }), target], queries);
    const origin = { x: 32, y: 24 };
    const frame = sim.step(0, [
      volley(1, resolveDungeonSkill('A2', 1), { origin, zone: 'world' }),
      impact(2, 5, { origin, zone: 'world', shape: { kind: 'disk', radius: 60 } }),
    ]);
    const later = sim.until(1, 35).flatMap(f => f.hits);
    assert.equal(frame.hits.length, gate === 'open' ? 1 : 0);
    assert.equal(later.length, gate === 'open' ? 1 : 0);
  }
  const worldActor = (id, x) => actor(id, x, 24, { zone: 'world' });
  const changing = fixture([worldActor(0, 32), worldActor(1, 88)], queries);
  changing.step(0, [volley(1, resolveDungeonSkill('A2', 1), { origin: { x: 32, y: 24 }, zone: 'world' })]);
  changing.until(1, 3);
  queries.setGate('engaged');
  assert.deepEqual(changing.until(4, 20).flatMap(f => f.hits), []);
});

test('beam checks closed width and wall cutoff; only the strongest relevant guard applies', () => {
  const west = { x: -1, y: 0 };
  const armor = { guards: [
    { direction: west, halfAngle: Math.PI / 3, reduction: 0.50 },
    { direction: west, halfAngle: Math.PI / 4, reduction: 0.35 },
  ] };
  const sim = fixture([
    actor(0, 0, 0), actor(1, 15, 5, { defense: armor }), actor(2, 15, 5.01), actor(3, 30, 0),
  ], openQueries({ firstWallHit: () => ({ ok: true, hit: { fraction: 0.5 } }) }));
  const beam = impact(1, 12, { shape: { kind: 'beam', direction: east, length: 40, width: 10 } });
  const batch = sim.step(0, [beam]);
  assert.deepEqual(batch.hits.map(e => [e.target, e.damage]), [[1, 6]]);
  trace('beam-guard', batch.hits);
});

test('echo dispatches once after 11 ticks with a fresh family, a snapshot and live targets', () => {
  for (const mode of ['normal', 'dash', 'gate', 'move target']) {
    const player = actor(0, 0, 0), target = actor(1, 30, 0, { hp: 1000 });
    const sim = fixture([player, target]);
    const shape = { kind: 'disk', radius: 3 * D };
    const initial = sim.step(15, [impact(1, 240, { shape, echo: 'snapshot' })]);
    shape.radius = 1;
    sim.until(16, 25);
    if (mode === 'gate') player.zone = 'boss';
    if (mode === 'move target') target.point = { x: 120, y: 0 };
    assert.equal(sim.step(26, [], { playing: false }), null);
    const echo = sim.step(26, [], { cancelPendingEchoes: mode === 'dash' });
    const afterward = sim.until(27, 37);
    assert.equal(initial.hits[0].offered, 240);
    assert.equal(echo.families.length, ['normal', 'move target'].includes(mode) ? 1 : 0);
    assert.equal(echo.hits.length, mode === 'normal' ? 1 : 0);
    if (mode === 'normal') {
      near(echo.hits[0].offered, 96);
      assert.notEqual(echo.hits[0].family, initial.hits[0].family);
      assert.equal(echo.hits[0].echo, true);
    }
    assert.equal(afterward.flatMap(f => f.families).length, 0);
    trace('echo-' + mode, { original: initial.hits, echo: echo.hits, emittedAtEcho: echo.families });
  }
});

test('A3 echo follows Player while live projectile survives Dash and its source disappearing', () => {
  const player = actor(0, 0, 0), target = actor(1, 160, 0), sim = fixture([player, target]);
  sim.step(0, [impact(1, 60, { shape: { kind: 'disk', radius: 3.2 * D }, echo: 'player' })]);
  sim.until(1, 10);
  player.point = { x: 100, y: 0 };
  near(sim.step(11).hits[0].offered, 24);
  sim.step(12, [volley(2, resolveDungeonSkill('A8', 1), { source: 'totem/17', origin: player.point })]);
  sim.step(13, [], { cancelPendingEchoes: true });
  const hit = sim.until(14, 24).flatMap(frame => frame.hits)[0];
  assert.equal(hit.source, 'totem/17');
  assert.equal(hit.owner, 0);
  near(hit.damage, 35);
});

test('A2 echo opens a new projectile family and begins sweeping on the following tick', () => {
  const target = actor(1, 20, 0, { radius: 3, hp: 1000 });
  const sim = fixture([actor(0, 0, 0), target]);
  const stats = resolveDungeonSkill('A2', 1, ['P5', 'P1']);
  sim.step(0, [volley(1, stats, { echo: 'snapshot' })]);
  const before = sim.until(1, 10).flatMap(frame => frame.hits);
  const spawned = sim.step(11);
  assert.equal(spawned.hits.length, 0);
  assert.equal(spawned.projectiles, 2 + 3); // The bolt that hit has stopped, while the other two are still in flight.
  const after = sim.until(12, 22).flatMap(frame => frame.hits);
  assert.equal(before.length, 1);
  assert.equal(after.length, 1);
  assert.equal(after[0].tick - before[0].tick, 11);
  assert.notEqual(before[0].family, after[0].family);
  near(after[0].offered, before[0].offered * 0.40);
  trace('projectile-echo', { before, after, spawned: spawned.families });
});

test('batch ties use cast order, emit one stable kill, retain add metadata, and reject replays', () => {
  for (const [first, hp, expected] of [['totem', 8, 'totem'], ['field', 8, 'field'], ['field', 30, 'totem']]) {
    const sim = fixture([actor(0, 0, 0), actor(1, 12, 0, { hp, radius: 2, add: true })]);
    const shot = { damage: 35, volley: { speed: 600, range: 10, count: 1, pierce: 0, hops: 0 } };
    const totem = volley(first === 'totem' ? 11 : 12, shot, { source: 'totem' });
    sim.step(0, [totem]);
    const field = impact(first === 'field' ? 11 : 12, 8, { source: 'field' });
    const batch = sim.step(1, [field, field]);
    assert.equal(batch.kills.length, 1);
    assert.equal(batch.kills[0].source, expected);
    assert.equal(batch.kills[0].owner, 0);
    assert.equal(batch.kills[0].killId, '["test",1]');
    assert.equal(batch.kills[0].add, true);
    assert.equal(batch.hits[0].fraction, 1);
    assert.equal(sim.step(1, [field]), null);
    assert.deepEqual(sim.step(2, [field]).hits, []);
    sim.actors.delete(1);
    assert.deepEqual(sim.step(3).kills, []);
    trace('batch-tie-' + first + '-' + hp, { hits: batch.hits, kills: batch.kills });
  }
});

test('previously visited targets cost no pierce; two simultaneous actor contacts prefer lower spawn ID', () => {
  const sim = fixture([actor(0, 0, 0), actor(9, 4, 0), actor(4, 4, 0), actor(12, 10, 0)]);
  const stats = { damage: 4, volley: { speed: 600, range: 10, count: 1, pierce: 1, hops: 0 } };
  sim.step(0, [volley(1, stats)]);
  const row = sim.step(1);
  assert.deepEqual(row.hits.map(e => e.target), [4, 9]);
  const multi = fixture([actor(0, 0, 0), actor(9, 6, 0, { radius: 4 }), actor(12, 16, 0), actor(13, 24, 0)]);
  multi.step(0, [volley(1, { ...stats, volley: { ...stats.volley, range: 30 } })]);
  assert.deepEqual(multi.until(1, 3).flatMap(f => f.hits.map(e => e.target)), [9, 12]);
});

test('Ward refresh replaces capacity without healing, protects after defense, and expires on its deadline', () => {
  const player = actor(0, 0, 0, { hp: 56, defense: { scale: 0.5 } });
  const sim = fixture([player, actor(1, 32, 0)]);
  const { capacity, duration } = { capacity: resolveDungeonSkill('A7', 5, ['P9', 'P8'], undefined, 160).shield, duration: 3 };
  sim.step(0, [{ ...impact(1, 0), kind: 'ward', capacity: 10, duration: 1 }]);
  sim.step(1, [{ ...impact(2, 0), kind: 'ward', capacity, duration }]);
  near(sim.resolver.wardFor(0).capacity, 92);
  assert.equal(player.hp, 56);
  const hostile = (cast, damage) => impact(cast, damage, { owner: 1, source: 'enemy', side: 'enemy', shape: { kind: 'direct', targets: [0] } });
  const blocked = sim.step(2, [hostile(3, 164)]).hits[0];
  near(sim.resolver.wardFor(0).capacity, 10);
  near(blocked.absorbed, 82);
  assert.equal(player.hp, 56);
  sim.until(3, 180);
  assert.ok(sim.resolver.wardFor(0));
  const expired = sim.step(181, [hostile(4, 2)]).hits[0];
  assert.equal(sim.resolver.wardFor(0), null);
  assert.equal(player.hp, 55);
  trace('ward', { beforeExpiry: blocked, atExpiry: expired, finalHP: player.hp });
});

test('whole batch resolves both deaths and cleanup invalidates stale emissions', () => {
  const player = actor(0, 0, 0, { hp: 5 }), boss = actor(1, 12, 0, { hp: 10, role: 'boss' });
  const sim = fixture([player, boss]);
  const hostile = impact(1, 6, { owner: 1, source: 'boss', side: 'enemy', shape: { kind: 'direct', targets: [0] } });
  assert.equal(sim.step(0, [hostile], { token: 'previous' }), null);
  const ward = { ...impact(3, 0), kind: 'ward', capacity: 3, duration: 3 };
  const batch = sim.step(0, [impact(2, 10), hostile]);
  assert.equal(batch.playerAlive, false);
  assert.deepEqual(batch.kills.map(e => e.target), [0, 1]);
  const reversed = fixture([actor(0, 0, 0, { hp: 5 }), actor(1, 12, 0, { hp: 10, role: 'boss' })]);
  const reversedOrder = reversed.step(0, [impact(1, 10), { ...hostile, cast: 2 }]);
  assert.equal(reversedOrder.playerAlive, false);
  assert.deepEqual(reversedOrder.kills.map(e => e.target), [1, 0]);
  // A fresh session may reuse the actor record. Cleanup still owns the effect.
  const surviving = fixture([actor(0, 0, 0)]);
  surviving.step(0, [ward]);
  assert.equal(surviving.resolver.wardFor(0).capacity, 3);
  surviving.resolver.cleanup();
  assert.equal(surviving.resolver.wardFor(0), null);
  sim.resolver.cleanup();
  assert.equal(sim.step(1, [hostile]), null);
  const next = fixture([actor(0, 0, 0), actor(1, 12, 0)], openQueries(), 'new');
  assert.equal(next.step(0, [impact(1, 500)], { token: 'test' }), null);
  assert.equal(next.step(0, [impact(1, 500)]).kills[0].killId, '["new",1]');
  trace('simultaneous-death', { playerAlive: batch.playerAlive, kills: batch.kills, reversed: reversedOrder.kills });
});

test('rejecting invalid emission input leaves tick, Ward and targets retryable', () => {
  const player = actor(0, 0, 0), target = actor(1, 5, 0);
  const sim = fixture([player, target]);
  const grant = { ...impact(1, 0), kind: 'ward', capacity: 30, duration: 3 };
  const bad = impact(2, 10, { shape: { kind: 'beam', direction: zero, width: 10, length: 12 } });
  assert.throws(() => sim.step(0, [grant, bad]), RangeError);
  assert.equal(sim.resolver.wardFor(0), null);
  assert.equal(target.hp, 100);
  assert.equal(sim.step(0, [grant, impact(2, 10)]).hits[0].damage, 10);
  assert.equal(sim.resolver.wardFor(0).capacity, 30);
});

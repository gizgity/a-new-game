import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonActions } from '../.test-build/dungeon/actions.js';
import { DungeonAuxSkills, dungeonAuxCues } from '../.test-build/dungeon/auxSkills.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { D } from '../.test-build/dungeon/geometry.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { resolveDungeonNodeStats, resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import { DungeonSkillPresentation } from '../.test-build/dungeon/skillPresentation.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const zero = { x: 0, y: 0 }, east = { x: 1, y: 0 };
const origin = { x: 200, y: 200 };
const offset = (dx, dy = 0, point = origin) => ({ x: point.x + dx, y: point.y + dy });
const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-8, `${value} ≈ ${expected}`);
const trace = (name, data) => {
  if (process.env.DUNGEON_AUX_TRACE === '1') console.log('AUX_TRACE ' + JSON.stringify({ name, data }));
};

function room() {
  const edge = '0'.repeat(40);
  const rows = [edge, ...Array(38).fill('0' + '1'.repeat(38) + '0'), edge];
  return new WorldQueries({ rows, width: 40, height: 40 }, {
    gate: { x: 850, y: 320 }, boss: { x: 880, y: 320 }, gateEnds: [{ x: 850, y: 304 }, { x: 850, y: 336 }],
  });
}
const enemy = (id, point, role = 'grunt', hp = 1000) => ({ id, point, role, hp, side: 'enemy', zone: 'dungeon', radius: 4 });
const skill = (id, supports = [], level = 1) => resolveDungeonSkill(id, level, supports);
const cast = (id, point = origin, slot = 0) => ({ aux: [{ id, point, slot }] });
const main = skill('A2').timing;

function fixture(slots, enemies = [], { point = origin, zone = 'dungeon', queries = room(), token = 'aux' } = {}) {
  const clock = new DungeonActions(token), aux = new DungeonAuxSkills(), resolver = new DungeonDamageResolver(token);
  const presentation = new DungeonSkillPresentation();
  const player = { id: 0, point, side: 'player', zone, radius: 16, role: 'player', hp: 100 };
  const actors = new Map([player, ...enemies].map(actor => [actor.id, actor]));
  const history = [];
  let sequence = 0;
  const sim = { clock, aux, resolver, history, player, slots, visible: { x: 0, y: 0, width: 800, height: 800 },
    step(input = {}, playing = true, hostile = []) {
      const world = {
        playing, alive: player.hp > 0, player: player.point, facing: east, zone: player.zone, queries,
        visible: sim.visible, targets: enemies.map(actor => ({ ...actor, alive: actor.hp > 0, active: actor.active !== false })),
        move(delta) {
          player.point = queries.move(player.point, delta, player.radius, player.zone);
          return { point: player.point, zone: player.zone };
        },
      };
      const action = clock.step({ token, sequence: ++sequence, move: zero, mainHeld: false, manualDirection: null,
        auto: false, aux: [], dash: false, flask: false, ...input }, world,
      { main, aux: sim.slots.map(stats => stats?.timing ?? null) });
      if (!action) return null;
      const emissions = aux.step(action, sim.slots, player.id, world);
      const batch = resolver.step({ token, tick: action.tick, playing, actors, queries, emissions: [...emissions, ...hostile],
        cancelPendingEchoes: action.events.some(event => event.type === 'dash') });
      assert.ok(batch);
      const sources = aux.snapshot(), ward = resolver.wardFor(player.id);
      const cues = dungeonAuxCues(batch, sources.field, ward, player.point);
      presentation.advance(action, clock.snapshot().active, batch, cues, sources, player.point, east, actors);
      const result = { action, emissions, batch, ...sources, ward, cooldowns: clock.snapshot().auxReady,
        slows: enemies.map(actor => aux.slowFor(actor, queries)), cues, visual: presentation.frame([]) };
      history.push(result);
      return result;
    },
    until(tick, input = {}, hostile = []) {
      while (clock.snapshot().tick < tick - 1) sim.step();
      return sim.step(input, true, hostile);
    },
  };
  return sim;
}
const hits = step => step.batch.hits.map(({ target, damage }) => [target, damage]);
const hostileHit = (damage, id) => ({ cast: 100, emission: id, owner: 1, source: 'fixture', side: 'enemy',
  origin, zone: 'dungeon', kind: 'impact', shape: { kind: 'direct', targets: [0] }, damage });

test('Live skill visuals follow source IDs and vanish on the same tick as expiry or depletion', () => {
  const field = fixture([skill('A6'), null]);
  field.step(cast('A6', origin));
  const placed = field.until(12).visual;
  assert.equal(placed.sources.field.cast, 1);
  assert.equal(placed.cues[0].phase, 'active');
  assert.equal(field.until(42).visual.cues[0].phase, 'pulse');
  assert.equal(field.until(43).visual.cues[0].phase, 'pulse');
  const last = field.until(252).visual;
  assert.equal(last.sources.field, null);
  assert.equal(last.cues[0].phase, 'pulse');
  assert.deepEqual(field.step().visual.cues, []);

  const ward = fixture([skill('A7'), null], [enemy(1, offset(25))]);
  assert.equal(ward.step(cast('A7', null)).visual.cues[0].kind, 'ward');
  const depleted = ward.step({}, true, [hostileHit(30, 1)]).visual;
  assert.deepEqual(depleted.cues, []);

  const totem = fixture([skill('A8'), null], [enemy(1, offset(65))]);
  totem.step(cast('A8', offset(30)));
  const spawned = totem.until(15).visual;
  assert.deepEqual(spawned.sources.totem.center, offset(30));
  assert.equal(spawned.sources.totem.cast, 1);
  const travelled = totem.until(46).visual.paths[0];
  assert.deepEqual(travelled.from, offset(30));
  assert.equal(travelled.source, 'A8');
  assert.ok(travelled.family);
  assert.equal(totem.until(315).visual.sources.totem, null);
});

test('A5 clamps range, resolves the closed disk boundary, and commits and echoes on the locked ticks', () => {
  const center = offset(6 * D);
  const sim = fixture([skill('A5', ['P5']), null], [enemy(1, offset(3 * D, 0, center)), enemy(2, offset(3 * D + 0.01, 0, center))]);
  const start = sim.step(cast('A5', offset(20 * D))).action.events[0];
  assert.deepEqual(start.point, center);
  assert.deepEqual(sim.until(14).cooldowns, [0, 0]);
  const commit = sim.step();
  assert.deepEqual(hits(commit), [[1, 240]]);
  assert.deepEqual(commit.cooldowns, [519, 0]);
  assert.deepEqual(commit.cues, [{ kind: 'blast', preview: false, center, radius: 96 }]);
  const echo = sim.until(26);
  assert.deepEqual(hits(echo), [[1, 96]]);
  assert.equal(echo.batch.hits[0].echo, true);
  assert.notEqual(echo.batch.hits[0].family, commit.batch.hits[0].family);
  assert.deepEqual(hits(sim.until(37)), []);
  trace('A5 clamp and echo', { start, commit: commit.action, hit: hits(commit), echo: echo.batch.hits, cue: commit.cues[0] });
});

test('Dash at 14 or 15 cancels A5; at 16 it keeps damage and cooldown and cancels the echo', () => {
  const runs = [];
  for (const dashAt of [14, 15, 16]) {
    const target = enemy(1, offset(32));
    const sim = fixture([skill('A5', ['P5']), null], [target]);
    sim.step(cast('A5', target.point));
    const dash = sim.until(dashAt, { dash: true });
    const end = sim.until(26);
    assert.deepEqual(end.cooldowns, [dashAt < 16 ? 0 : 519, 0]);
    assert.deepEqual(sim.history.flatMap(hits), dashAt < 16 ? [] : [[1, 240]]);
    runs.push({ dashAt, events: dash.action.events, cd: end.cooldowns, hit: sim.history.flatMap(hits) });
  }
  trace('A5 Dash', runs);
});

test('Ground requests reject wall and revalidate a changed gate without consuming CD', async () => {
  const world = await generateWorld({ worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, depth: 1, ascension: 0,
    nodeId: 'dr-world-808-g3', modifierSnapshotId: 'geometry-isolation-c00' }, []);
  assert.ok(world.ok);
  const { grid, layout } = world.definition;
  const queries = new WorldQueries(grid, layout);
  const corner = { x: 1336, y: 296 }, occluded = { x: 1272, y: 360 };
  const sim = fixture([skill('A5'), null], [], { queries, point: corner });
  const reject = sim.step(cast('A5', occluded));
  assert.equal(reject.action.events[0].reason, 'point');
  assert.deepEqual(reject.cooldowns, [0, 0]);
  const { x, y } = layout.entryHeading;
  const player = offset(-64 * x, -64 * y, layout.gate), dest = offset(20 * x, 20 * y, layout.gate);
  queries.setGate('open');
  const unsettled = fixture([skill('A5'), null], [], { point: player, zone: 'world', queries });
  assert.equal(unsettled.step(cast('A5', dest)).action.events[0].type, 'start');
  assert.equal(unsettled.until(14).emissions.length, 0);
  queries.setGate('engaged');
  const rejectedCommit = unsettled.step();
  assert.equal(rejectedCommit.action.events[0].reason, 'invalid-point');
  assert.deepEqual(rejectedCommit.cooldowns, [0, 0]);
  assert.deepEqual(rejectedCommit.emissions, []);
  const field = fixture([skill('A6'), null], [enemy(1, { x: 1320, y: 312 }), enemy(2, occluded)], { queries, point: corner });
  field.step(cast('A6', corner));
  const pulse = field.until(42);
  assert.deepEqual(pulse.slows, [0.35, 0]);
  assert.deepEqual(hits(pulse), [[1, 8]]);
  trace('K-W corner and changed gate', { seed: 808, reject: reject.action, rejectedCommit: rejectedCommit.action,
    cooldowns: rejectedCommit.cooldowns, fieldAtCorner: { slow: pulse.slows, hit: hits(pulse) } });
});

test('A6 applies snapshot slow at commit and eight pulses, releases targets that leave, and pauses the clock', () => {
  const target = enemy(1, offset(20)), boss = enemy(2, offset(22), 'boss'), outside = enemy(3, offset(141));
  const sim = fixture([skill('A6', ['P9', 'P4'], 5), skill('A5')], [target, boss, outside]);
  sim.step(cast('A6'));
  const commit = sim.until(12);
  assert.deepEqual(commit.slows, [0.6, 0.2, 0]);
  assert.deepEqual(hits(commit), []);
  assert.equal(commit.cues[0].phase, 'active');
  target.point = offset(142);
  assert.deepEqual(sim.step().slows, [0, 0.2, 0]);
  target.point = offset(20);
  sim.until(41);
  assert.equal(sim.step({}, false), null);
  assert.equal(sim.clock.snapshot().tick, 41);
  sim.slots[0] = skill('A6');
  const first = sim.step(), last = sim.until(252);
  near(first.batch.hits[0].damage, 9.6);
  const pulses = sim.history.filter(step => step.batch.areas.length).map(step => step.action.tick);
  assert.deepEqual(pulses, [42, 72, 102, 132, 162, 192, 222, 252]);
  assert.ok(sim.history.flatMap(step => step.batch.hits).every(hit => hit.target !== 3));
  assert.equal(last.field, null);
  assert.deepEqual(last.slows, [0, 0, 0]);
  assert.equal(last.cues[0].phase, 'pulse');
  assert.deepEqual(sim.step().cues, []);
  trace('A6 snapshot and lifetime', { commit: commit.action, field: commit.field, slow: commit.slows,
    pauseTick: 41, first: first.batch.hits, pulses, afterExpiry: last.slows });
});

test('Replacing A6 on an old pulse tick removes its slow and starts a new timeline with the other slot CD', () => {
  const oldTarget = enemy(1, offset(-120)), newTarget = enemy(2, offset(120));
  const sim = fixture([skill('A6'), skill('A5')], [oldTarget, newTarget]);
  sim.step(cast('A6', oldTarget.point));
  assert.deepEqual(sim.until(29).slows, [0.35, 0]);
  sim.slots = [skill('A5'), skill('A6', ['P8'])];
  sim.step(cast('A6', newTarget.point, 1));
  const replacement = sim.until(42);
  assert.deepEqual(replacement.cooldowns, [612, 492]);
  assert.deepEqual(hits(replacement), []);
  assert.notEqual(replacement.field.cast, sim.history[29].field.cast);
  near(replacement.slows[1], 0.30);
  assert.equal(replacement.slows[0], 0);
  const next = sim.until(72);
  assert.equal(next.batch.hits.length, 1);
  assert.equal(next.batch.hits[0].target, 2);
  near(next.batch.hits[0].damage, 7.2);
  trace('A6 replace before old pulse', { replacement: replacement.action, field: replacement.field, damage: next.batch.hits,
    cooldowns: replacement.cooldowns, slows: replacement.slows });
});

test('A7 starts immediately, replaces capacity without healing and removes depleted or expired Ward', () => {
  const sim = fixture([skill('A7'), null]);
  const grant = sim.step(cast('A7', null));
  assert.deepEqual(grant.ward, { owner: 0, capacity: 30, expiresAt: 180 });
  assert.deepEqual(grant.cooldowns, [720, 0]);
  assert.equal(sim.step({}, true, [hostileHit(20, 1)]).ward.capacity, 10);
  sim.slots = [null, skill('A7', ['P9'], 5)];
  const refresh = sim.step(cast('A7', null, 1));
  assert.equal(refresh.ward.capacity, 60);
  assert.equal(sim.player.hp, 100);
  assert.equal(refresh.cooldowns[0], 720);
  near(refresh.cooldowns[1], 866);
  const held = sim.step();
  assert.deepEqual(held.ward, refresh.ward);
  const depleted = sim.step({}, true, [hostileHit(63, 2), hostileHit(1, 3)]);
  assert.deepEqual(hits(depleted), [[0, 3], [0, 1]]);
  assert.equal(depleted.ward, null);
  assert.deepEqual(depleted.cues, []);
  const natural = fixture([skill('A7'), null], [], { token: 'natural' });
  natural.step(cast('A7', null));
  assert.equal(natural.until(179, {}, [hostileHit(20, 1)]).ward.capacity, 10);
  assert.equal(natural.step().ward, null);
  trace('A7 grant, refresh, depletion and natural expiry', { grant: grant.ward, refresh: refresh.ward,
    refreshCooldowns: refresh.cooldowns, depleted: depleted.batch.hits, expiresAt: 180 });
});

test('A8 skips an invisible target, breaks ties by spawn ID and fires on exact expiry with Player kill owner', () => {
  const center = offset(10);
  const low = enemy(1, offset(80, 0, center)), high = enemy(2, offset(-80, 0, center));
  const final = enemy(3, offset(6, 0, center), 'grunt', 30);
  final.active = false;
  const sim = fixture([skill('A8'), null], [high, low, final]);
  assert.equal(sim.step().totem, null);
  sim.step(cast('A8', center));
  const placement = sim.until(16);
  assert.deepEqual(placement.totem.center, center);
  assert.deepEqual(placement.cooldowns, [736, 0]);
  sim.visible = { x: center.x - 2, y: center.y - 2, width: 4, height: 4 };
  assert.deepEqual(sim.until(46).emissions, []);
  sim.visible = { x: 0, y: 0, width: 800, height: 800 };
  assert.deepEqual(sim.step().emissions, []);
  const second = sim.until(76);
  assert.deepEqual(second.totem.direction, east);
  assert.equal(second.emissions[0].emission, 2);
  assert.deepEqual(second.batch.hits, []);
  assert.equal(sim.until(315).totem.cast, placement.totem.cast);
  final.active = true;
  const finalShot = sim.step();
  assert.equal(finalShot.totem, null);
  assert.equal(finalShot.emissions[0].emission, 10);
  assert.equal(finalShot.batch.projectiles, 1);
  const observed = sim.step();
  assert.deepEqual(observed.batch.kills.map(k => [k.owner, k.source, k.cast, k.target]), [[0, 'A8', placement.totem.cast, final.id]]);
  assert.equal(observed.cues[0].kind, 'projectile');
  trace('A8 skipped beat and last shot', { placement: placement.totem, skippedTick: 46, second: second.emissions[0],
    lastTick: finalShot.action.tick, last: finalShot.emissions[0], kills: observed.batch.kills });
});

test('A8 replacement and Dash keep old projectile identity; fractional cadence keeps its original schedule', () => {
  const center = offset(10), target = enemy(1, offset(201));
  const sim = fixture([skill('A8', ['P1', 'P7']), null], [target]);
  sim.step(cast('A8', center));
  const placed = sim.until(15);
  assert.equal(placed.totem.next, 39);
  sim.until(24);
  sim.slots = [null, skill('A8')];
  sim.step(cast('A8', offset(20), 1));
  const shot = sim.until(39);
  assert.equal(shot.batch.projectiles, 3);
  const switched = sim.step();
  assert.notEqual(switched.totem.cast, placed.totem.cast);
  assert.equal(switched.batch.projectiles, 3);
  const dashed = sim.step({ dash: true });
  assert.equal(dashed.batch.projectiles, 3);
  assert.equal(dashed.totem.cast, switched.totem.cast);
  const oldHit = sim.until(69).batch.hits[0];
  assert.equal(oldHit.cast, placed.totem.cast);
  assert.equal(oldHit.owner, 0);
  near(oldHit.damage, 17.5);
  const shot2 = sim.step();
  assert.equal(shot2.emissions[0].cast, switched.totem.cast);
  sim.aux.cleanup();
  sim.resolver.cleanup();
  assert.deepEqual(sim.aux.snapshot(), { field: null, totem: null, traps: [] });
  assert.equal(sim.resolver.step({ tick: 71, token: 'aux', playing: true }), null);

  const node = resolveDungeonNodeStats([{ id: 'B02', depth: 1, numerator: 10, denominator: 1 }]);
  const stats = resolveDungeonSkill('A8', 1, ['P7'], node);
  const fractional = fixture([stats, null], [enemy(1, offset(90))], { token: 'fractional' });
  fractional.step(cast('A8'));
  fractional.until(315);
  const ticks = fractional.history.filter(step => step.emissions.length).map(step => step.action.tick);
  const intervals = Array.from({ length: 13 }, (_, i) => Math.ceil(15 + (i + 1) * (30 / 1.35) - 1e-9));
  assert.deepEqual(ticks, intervals);
  trace('A8 replacement, Dash and fractional cadence', { placed: placed.totem, switched: switched.totem, oldHit, shot2: shot2.emissions[0], ticks });
});

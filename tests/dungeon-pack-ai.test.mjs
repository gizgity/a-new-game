import assert from 'node:assert/strict';
import test from 'node:test';
import { containsPoint } from '../.test-build/dungeon/actions.js';
import { fixtureLanes, WorldCamera } from '../.test-build/dungeon/camera.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { D, distance } from '../.test-build/dungeon/geometry.js';
import { DungeonPackAI } from '../.test-build/dungeon/packAi.js';
import { PackNavigation, packMovement } from '../.test-build/dungeon/packNavigation.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { digest } from '../.test-build/dungeon/random.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const point = (x, y) => ({ x, y });
const player = (x, y) => ({ point: point(x, y), zone: 'dungeon', alive: true });
const close = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-8, `${value} != ${expected}`);
const token = 'pack-ai-test';
const door = { gate: point(790, 200), boss: point(798, 200), gateEnds: [point(790, 160), point(790, 240)] };
function gridQuery(wall = () => false) {
  const width = 50, height = 36;
  const rows = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) =>
    x > 0 && x < width - 1 && y > 0 && y < height - 1 && !wall(x, y) ? '1' : '0').join(''));
  return new WorldQueries({ width, height, rows }, door);
}

function enemy(id, packId, x, y, extra = {}) {
  const spawn = point(x, y);
  return { id, side: 'enemy', zone: 'dungeon', role: 'grunt', rarity: 'white', radius: 14, leader: true,
    point: { ...spawn }, spawn, home: spawn, hp: 60, maxHP: 60, damage: 5, moveSpeed: 100, packId, ...extra };
}

function setup(members, { queries = gridQuery(), affixes = {}, areaScale = 1 } = {}) {
  const packs = new Map();
  for (const actor of members) {
    const pack = packs.get(actor.packId) ?? { memberIds: [], affixes: { leader: [], escorts: null, ...affixes[actor.packId] } };
    pack.memberIds.push(actor.id);
    packs.set(actor.packId, pack);
  }
  const encounter = { token, actors: new Map(members.map(actor => [actor.id, actor])), packs };
  return { ai: new DungeonPackAI(encounter, queries, areaScale), queries };
}

function step(ai, tick, target, extra = {}) {
  const result = ai.step({ token: ai.encounter.token, tick, playing: true, player: target, ...extra });
  assert.ok(result);
  return result;
}

function commitDue(ai, tick, result) {
  for (const windup of result.due) {
    assert.ok(ai.finishWindup(ai.encounter.token, tick, windup, 'commit'));
    if (windup.key === 'volatile') ai.encounter.actors.get(windup.actorId).hp = 0;
  }
}

test('E01 hit wakes on the next tick, relays from the detecting actor and stops at walls and one hop', t => {
  const a = enemy(1, 'a', 120, 72), escort = enemy(2, 'a', 260, 220, { leader: false });
  const b = enemy(3, 'b', 120, 120), c = enemy(4, 'c', 216, 72), d = enemy(5, 'd', 120, 210);
  const { ai, queries } = setup([a, escort, b, c, d], { queries: gridQuery((x, y) => x === 10 && y < 7) });
  const target = player(56, 450);
  step(ai, 0, target);
  assert.deepEqual(ai.actionTargets().map(item => item.active), [false, false, false, false, false]);
  assert.ok(queries.lineOfSight(a.point, b.point, 'dungeon'));
  assert.equal(queries.lineOfSight(a.point, c.point, 'dungeon'), false);
  const source = { id: -1, side: 'player', role: 'player', zone: 'dungeon', point: target.point, radius: 16, hp: 100 };
  const resolver = new DungeonDamageResolver(token);
  const damage = resolver.step({ token, tick: 0, playing: true, actors: new Map([[-1, source], [a.id, a]]), queries,
    emissions: [{ kind: 'impact', owner: -1, cast: 1, emission: 0, source: 'E01', side: 'player', zone: 'dungeon',
      origin: target.point, shape: { kind: 'direct', targets: [a.id] }, damage: 1 }] });
  assert.equal(damage.hits[0].target, a.id);
  assert.equal(ai.recordContact('old', 0, a.id, 'playerHit'), false);
  assert.ok(ai.recordContact(token, 0, a.id, 'playerHit'));
  assert.equal(ai.stateFor(a.id).phase, 'dormant');
  step(ai, 1, target);
  assert.deepEqual(ai.actionTargets().map(item => item.active), [true, true, true, false, false]);
  step(ai, 2, target);
  assert.equal(ai.stateFor(d.id).phase, 'dormant');
  const direct = setup([enemy(1, 'a', 280, 280), enemy(2, 'b', 450, 280)],
    { queries: gridQuery(x => x === 24) }).ai;
  step(direct, 0, player(56, 280));
  assert.deepEqual(direct.actionTargets().map(item => item.active), [true, false]);
  const later = setup([enemy(1, 'a', 120, 72), enemy(2, 'b', 204, 72), enemy(3, 'c', 292, 72)]).ai;
  step(later, 0, player(120, 340));
  assert.ok(later.recordContact(token, 0, 1, 'playerHit'));
  step(later, 1, player(120, 340));
  assert.deepEqual(later.actionTargets().map(item => item.active), [true, true, false]);
  step(later, 2, player(52, 72));
  assert.equal(later.stateFor(3).phase, 'chase');
  t.diagnostic(JSON.stringify({ case: 'E01', activeOnTick1: [a.id, escort.id, b.id], blocked: c.id, noRelay: d.id,
    directDistance: 7 * D, hitHP: a.hp, newDirectAfterRelay: [2, 3] }));
});

test('E02a shares the 6/4/2 budgets and admits the oldest continuous request first', t => {
  const center = player(400, 250);
  const ready = Array.from({ length: 7 }, (_, i) => enemy(i + 2, i % 2 ? 'b' : 'a', 367, 250,
    { leader: i < 2, radius: 14 }));
  const newer = enemy(1, 'a', 300, 250, { leader: false });
  const ranged = Array.from({ length: 5 }, (_, i) => enemy(i + 9, 'b', 550, 270 + i * 3, { role: 'archer', leader: false }));
  const volatile = Array.from({ length: 3 }, (_, i) => enemy(i + 14, 'a', 423, 228 + i * 8, { role: 'volatile', leader: false }));
  const { ai } = setup([newer, ...ready, ...ranged, ...volatile]);
  const pre = ready[6].point;
  const first = step(ai, 100, center);
  const admitted = slot => first.started.filter(value => value.slot === slot).map(value => value.actorId);
  assert.deepEqual(admitted('melee'), [2, 3, 4, 5, 6, 7]);
  assert.deepEqual(admitted('ranged'), [9, 10, 11, 12]);
  assert.deepEqual(admitted('special'), [14, 15]);
  assert.equal(ai.stateFor(8).phase, 'wait');
  assert.ok(distance(ready[6].point, pre) > 0);
  newer.point = point(425, 250);
  for (let tick = 101; tick <= 126; tick++) {
    const result = step(ai, tick, center);
    assert.equal(result.started.filter(item => item.slot === 'melee').length, 0);
    if (tick === 126) assert.equal(result.due.length, 6);
    commitDue(ai, tick, result);
  }
  assert.equal(ai.stateFor(2).recoveryUntil, 140);
  assert.equal(ai.stateFor(2).roleReady, 151);
  const next = step(ai, 127, center).started.map(item => item.actorId);
  assert.deepEqual(next, [8, 1]);
  t.diagnostic(JSON.stringify({ case: 'E02a', budgets: [admitted('melee'), admitted('ranged'), admitted('special')],
    waitMove: distance(ready[6].point, pre), next, commit: 126, recoveryUntil: 140, nextRoleStart: 151 }));
});

test('windup snapshots geometry, prefers active affix and falls back to role when special slots fill', t => {
  const one = enemy(1, 'a', 260, 245), two = enemy(2, 'b', 260, 285), three = enemy(3, 'c', 320, 245);
  const { ai } = setup([one, two, three], { areaScale: 1.25, affixes: {
    a: { leader: ['snareLine'] }, b: { leader: ['spines'] }, c: { leader: ['delayedMarks'] },
  } });
  const result = step(ai, 0, player(295, 265));
  assert.deepEqual(result.started.map(item => item.key), ['snareLine', 'spines', 'grunt']);
  const cue = result.started[0];
  assert.deepEqual(cue.shape, { kind: 'lane', length: 4 * D, width: 0.6 * D * 1.25 });
  assert.equal(result.started[2].shape.radius, 1.8 * D * 1.25);
  assert.equal(ai.step({ token, tick: 1, playing: false, player: player(600, 265) }), null);
  assert.equal(ai.finishWindup(token, 0, cue, 'commit'), false);
  let due;
  for (let tick = 1; tick <= 48; tick++) {
    due = step(ai, tick, player(750, 265));
    if (tick < 48) commitDue(ai, tick, due);
    assert.deepEqual(one.point, cue.origin);
  }
  assert.equal(due.due[0], cue);
  two.hp = 0;
  assert.ok(ai.finishWindup(token, 48, cue, 'commit'));
  assert.equal(ai.finishWindup(token, 48, due.due[1], 'commit'), false);
  assert.equal(ai.finishWindup(token, 48, cue, 'commit'), false);
  assert.equal(ai.stateFor(one.id).affixReady, 348);
  t.diagnostic(JSON.stringify({ case: 'windup', admitted: result.started.map(item => item.key), fixedOrigin: cue.origin,
    commitTick: cue.commitTick, affixReady: 348, deadBeforeBoundary: two.id }));
});

test('an interrupted request loses its age and invalid mark geometry can only fall back to role', t => {
  const blockers = Array.from({ length: 6 }, (_, i) => enemy(i + 1, `p${i}`, 392, 250 + 16 * i));
  const old = enemy(10, 'older', 420, 290);
  const next = enemy(11, 'next', 525, 295);
  const target = player(402, 290);
  const { ai } = setup([...blockers, old, next]);
  assert.equal(step(ai, 0, target).started.length, 6);
  assert.equal(ai.stateFor(10).request.since, 0);
  next.point = point(429, 315);
  step(ai, 1, target);
  assert.equal(ai.stateFor(11).request.since, 1);
  old.point = point(630, 290);
  step(ai, 2, target);
  assert.equal(ai.stateFor(10).request, null);
  old.point = point(420, 270);
  step(ai, 3, target);
  assert.equal(ai.stateFor(10).request.since, 3);
  for (let tick = 4; tick <= 26; tick++) commitDue(ai, tick, step(ai, tick, target));
  assert.deepEqual(step(ai, 27, target).started.map(cue => cue.actorId), [11, 10]);
  const wall = gridQuery((x, y) => y === 10 && x > 15 && x < 25);
  const caster = enemy(1, 'caster', 270, 126);
  const mark = setup([caster], { queries: wall, affixes: { caster: { leader: ['delayedMarks'] } } }).ai;
  assert.equal(step(mark, 0, player(315, 126)).started[0].key, 'grunt');
  const clear = setup([enemy(1, 'caster', 270, 126)], { affixes: { caster: { leader: ['delayedMarks'] } } }).ai;
  const cue = step(clear, 0, player(315, 126)).started[0];
  assert.equal(cue.commitTick, 60);
  assert.deepEqual(cue.shape.centers, [point(315, 126), point(315, 166), point(315, 86)]);
  t.diagnostic(JSON.stringify({ case: 'requestReset', admittedAfterLoss: [11, 10], markCenters: cue.shape.centers }));
});

test('E02b applies living leader aura and slow to movement, then leashes at the strict distance and tick boundaries', t => {
  const leader = enemy(1, 'a', 510, 245);
  const escort = enemy(2, 'a', 510, 130, { role: 'volatile', leader: false, rarity: 'blue', moveSpeed: 110, hp: 50 });
  const { ai } = setup([leader, escort], { affixes: { a: { leader: ['rally'], escorts: 'escortSpeed' } } });
  const seen = player(680, 130);
  step(ai, 218, seen);
  close(escort.point.x - 510, 126.5 / 60);
  leader.hp = 0;
  let before = escort.point.x;
  step(ai, 219, seen);
  close(escort.point.x - before, 110 / 60);
  before = escort.point.x;
  step(ai, 220, seen, { slowFor: () => 0.4 });
  close(escort.point.x - before, 110 * 0.6 / 60);
  assert.ok(ai.recordContact(token, 220, escort.id, 'hitPlayer'));

  const away = { ...player(750, 130), zone: 'boss' };
  escort.home = point(180, 130);
  escort.point = point(757, 130);
  for (let tick = 221; tick < 400; tick++) step(ai, tick, away);
  assert.equal(ai.stateFor(escort.id).phase, 'chase');
  assert.deepEqual(escort.point, point(757, 130));
  escort.point = point(756, 130);
  step(ai, 400, away);
  assert.equal(ai.stateFor(escort.id).phase, 'chase');
  escort.point = point(757, 130);
  step(ai, 401, away);
  assert.equal(ai.stateFor(escort.id).phase, 'return');
  let tick = 402;
  for (; ai.stateFor(escort.id).phase === 'return' && tick < 600; tick++) {
    const previous = escort.point;
    step(ai, tick, away);
    assert.ok(distance(escort.point, previous) <= escort.moveSpeed / 60 + 1e-9);
  }
  assert.equal(ai.stateFor(escort.id).phase, 'dormant');
  assert.ok(distance(escort.point, escort.spawn) <= 1);
  step(ai, tick, seen);
  assert.equal(ai.stateFor(escort.id).phase, 'chase');
  assert.equal(escort.hp, 50);
  t.diagnostic(JSON.stringify({ case: 'E02b', speeds: [126.5, 110, 66], interactionTick: 220, at18D: 'chase',
    returnTick: 401, reaggro: tick, retainedHP: escort.hp }));
});

test('E02c navigation follows K-W clearance, handles Archer ties and invalidates cached no-path on mask change', t => {
  const queries = gridQuery((x, y) => x === 10 && y < 7);
  const actor = enemy(1, 'a', 216, 72), nav = new PackNavigation(), goal = { kind: 'return', target: point(120, 72), range: 0 };
  assert.equal(queries.lineOfSight(actor.point, goal.target, 'dungeon'), false);
  let maxY = actor.point.y, steps = 0;
  for (; steps < 180 && distance(actor.point, goal.target) > 1; steps++) {
    const waypoint = nav.waypoint(actor, goal, queries);
    assert.ok(waypoint);
    const next = packMovement(actor, waypoint, 2, [], queries);
    assert.ok(queries.canOccupy(next, actor.radius, actor.zone));
    assert.ok(distance(actor.point, next) <= 2 + 1e-9);
    actor.point = next;
    maxY = Math.max(maxY, next.y);
  }
  assert.ok(maxY > 126 && distance(actor.point, goal.target) <= 1);
  const wall = gridQuery(x => x === 10);
  const compute = wall.path.bind(wall);
  let pathCalls = 0;
  wall.path = (...args) => { pathCalls++; return compute(...args); };
  actor.point = point(216, 72);
  assert.equal(nav.waypoint(actor, goal, wall), null);
  assert.equal(nav.waypoint(actor, goal, wall), null);
  assert.equal(pathCalls, 1);
  wall.setGate('open');
  assert.equal(nav.waypoint(actor, goal, wall), null);
  assert.equal(pathCalls, 2);

  actor.point = point(400, 230);
  const archerGoal = { kind: 'archer', target: actor.point, range: 7 * D };
  assert.deepEqual(nav.waypoint(actor, archerGoal, gridQuery()), point(560, 230));
  const other = enemy(2, 'b', 400, 230);
  assert.deepEqual(packMovement(actor, null, 2, [other], queries), point(401, 230));
  assert.deepEqual(packMovement(other, null, 2, [actor], queries), point(399, 230));
  t.diagnostic(JSON.stringify({ case: 'E02c', steps, maxY, pathCalls, archerTie: '+X' }));
});

test('rated synthetic crowds preserve deterministic state and isolate outstanding cues on zone change', async t => {
  function simulate(count) {
    const actors = Array.from({ length: count }, (_, i) => enemy(i + 1, `p${Math.floor(i / 15)}`, 120 + i % 12 * 26,
      140 + Math.floor(i / 12) * 26, { leader: i % 15 === 0, role: ['grunt', 'archer', 'volatile'][i % 3] }));
    const { ai, queries } = setup(actors);
    const target = player(265, 240);
    const before = actors.map(actor => actor.point);
    const start = performance.now();
    let liveCues = 0, peak = 0;
    for (let tick = 0; tick < 24; tick++) {
      const frame = step(ai, tick, target);
      liveCues += frame.started.length;
      peak = Math.max(peak, liveCues);
      assert.equal(frame.due.length, 0);
    }
    const milliseconds = performance.now() - start;
    assert.ok(ai.actionTargets().filter(item => item.active).length >= count - 1);
    assert.ok(actors.every(actor => queries.canOccupy(actor.point, actor.radius, actor.zone)));
    const movedBeyond120 = actors.filter((actor, i) => distance(before[i], target.point) > 120 && distance(before[i], actor.point) > 0).length;
    assert.ok(movedBeyond120 > 0);
    assert.ok(peak <= 12);
    const slots = ai.isolate(token);
    assert.equal(slots.length, liveCues);
    const next = step(ai, 24, { ...target, zone: 'boss' });
    assert.equal(next.started.length + next.due.length, 0);
    assert.equal(ai.actionTargets().some(item => item.active), false);
    return { actors, summary: { count, peak, movedBeyond120, milliseconds } };
  }
  const runs = [30, 60, 80, 120].map(simulate);
  const first = await digest(runs.at(-1).actors);
  assert.equal(await digest(simulate(120).actors), first);
  t.diagnostic(JSON.stringify({ case: 'scale', runs: runs.map(run => run.summary), replayHash: first }));
});

test('seed 808 replays inside and outside four viewports and isolates on a real K-W gate transaction', async t => {
  const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
    ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
  const world = await generateWorld(identity, []);
  assert.ok(world.ok);
  async function simulate() {
    const session = new WorldSession(world.definition);
    const init = createDungeonEncounter(session, { identity, token: session.token });
    assert.ok(init.ok);
    const { encounter } = init;
    const ai = new DungeonPackAI(encounter, session.queries, resolveDungeonNodeStats(world.definition.modifiers).monsterAreaScale);
    const pack = encounter.packs.get('p001');
    const anchor = encounter.actors.get(pack.memberIds[0]);
    const target = { point: anchor.spawn, zone: 'dungeon', alive: true };
    for (let tick = 0; tick < 36; tick++) commitDue(ai, tick, step(ai, tick, target));
    const actors = [...encounter.actors.values()];
    for (const actor of actors) {
      assert.ok(session.queries.canOccupy(actor.point, actor.radius, 'dungeon'));
    }
    const moved = actors.filter(actor => distance(actor.spawn, actor.point) > 0);
    const offscreen = [[320, 720, true], [390, 844, true], [844, 390, true], [1440, 1000, false]].map(([width, height, touch]) => {
      const { play } = fixtureLanes(width, height, touch, { top: 0, left: 0, right: 0, bottom: 0 });
      const camera = new WorldCamera(play, target.point);
      const count = moved.filter(actor => !containsPoint(camera.visibleRect, actor.point)).length;
      assert.ok(count > 0);
      return { width, height, count };
    });
    const actorHash = await digest(actors);
    const { approach, bossEntry } = world.definition.layout;
    const header = sequence => ({ identity, token: session.token, sequence });
    const { totalKill, totalElite, mainKill, mainElite } = world.definition.budget;
    assert.ok(session.progress(header(1), { totalKill, totalElite, killed: mainKill, earnedElite: mainElite,
      alive: true, draftPending: false }).ok);
    const request = session.approach(approach, bossEntry);
    assert.ok(request);
    const entry = session.resolveEntry(header(2), request, true, bossEntry);
    assert.ok(entry.ok);
    const cancelled = ai.isolate(session.token);
    assert.ok(cancelled.length > 0);
    assert.equal(session.queries.maskVersion, 2);
    const stepInside = step(ai, 36, { point: entry.position, zone: 'boss', alive: true });
    assert.equal(stepInside.started.length + stepInside.due.length, 0);
    assert.equal(ai.actionTargets().some(item => item.active), false);
    return { moved: moved.length, offscreen, actorHash, gateVersion: session.queries.maskVersion, cancelled: cancelled.length };
  }
  const result = await simulate();
  assert.ok(result.moved >= 10);
  assert.deepEqual(await simulate(), result);
  assert.equal(await digest(world.definition), world.digest);
  t.diagnostic(JSON.stringify({ case: 'seed808', seed: 808, worldDigest: world.digest, ...result }));
});

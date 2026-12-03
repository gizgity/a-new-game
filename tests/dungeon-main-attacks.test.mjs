import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonActions, directionFrom } from '../.test-build/dungeon/actions.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { D } from '../.test-build/dungeon/geometry.js';
import { along } from '../.test-build/dungeon/hitGeometry.js';
import { DungeonMainAttacks, dungeonMainCues } from '../.test-build/dungeon/mainAttacks.js';
import { P2SkillVfxPresentation } from '../.test-build/dungeon/p2SkillVfx.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import { DungeonSkillPresentation } from '../.test-build/dungeon/skillPresentation.js';
import { playerSlashTrail } from '../.test-build/dungeon/skillCueArt.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const zero = { x: 0, y: 0 }, east = { x: 1, y: 0 }, south = { x: 0, y: 1 };
const origin = { x: 192, y: 192 };
const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-8, `${value} ≈ ${expected}`);
const trace = (name, data) => {
  if (process.env.DUNGEON_MAIN_TRACE === '1') console.log('MAIN_TRACE ' + JSON.stringify({ name, data }));
};
function room() {
  const edge = '0'.repeat(40);
  const rows = [edge, ...Array(38).fill('0' + '1'.repeat(38) + '0'), edge];
  return new WorldQueries({ rows, width: 40, height: 40 }, {
    gate: { x: 600, y: 320 }, boss: { x: 620, y: 320 }, gateEnds: [{ x: 600, y: 304 }, { x: 600, y: 336 }],
  });
}
function enemy(id, point, radius = 4, zone = 'dungeon') {
  return { id, point, radius, zone, side: 'enemy', role: 'grunt', hp: 1000 };
}
function fixture(id, enemies, { point = origin, direction = east, queries = room(), supports = [], token = id,
  render = true, liveMotion = false, vfxGeometry = false } = {}) {
  const clock = new DungeonActions(token), main = new DungeonMainAttacks(), resolver = new DungeonDamageResolver(token, vfxGeometry);
  const presentation = new DungeonSkillPresentation(liveMotion);
  const initial = resolveDungeonSkill(id, 1, supports);
  const player = { id: 0, point, side: 'player', zone: 'dungeon', radius: 16, role: 'player', hp: 100 };
  const actors = new Map([player, ...enemies].map(actor => [actor.id, actor]));
  const history = [];
  let sequence = 0;
  function step(input = {}, playing = true, stats = initial) {
    const action = clock.step({ token, sequence: ++sequence, move: zero, mainHeld: true, manualDirection: direction,
      auto: false, aux: [], dash: false, flask: false, ...input }, {
      playing, alive: player.hp > 0, player: player.point, facing: direction, zone: player.zone, queries,
      visible: { x: 0, y: 0, width: 8000, height: 8000 },
      targets: enemies.map(actor => ({ ...actor, alive: actor.hp > 0, active: true })),
      move(delta) {
        player.point = queries.move(player.point, delta, player.radius, player.zone);
        return { point: player.point, zone: player.zone };
      },
    }, { main: stats.timing, aux: [null, null] });
    if (!action) return null;
    const { emissions, beam, cancelPendingEchoes } = main.step(action, stats, player.id, queries);
    const batch = resolver.step({ token, tick: action.tick, playing, actors, queries, emissions, cancelPendingEchoes });
    assert.ok(batch);
    const cues = dungeonMainCues(batch, beam);
    presentation.advance(action, clock.snapshot().active, batch, cues, { field: null, totem: null }, player.point, direction, actors);
    const result = { action, batch, beam, cues, point: player.point, visual: render ? presentation.frame([]) : null };
    history.push(result);
    return result;
  }
  return { player, clock, resolver, presentation, step, history };
}
const hits = result => result.batch.hits.map(hit => [hit.target, hit.damage]);
const polar = (p, angle, r) => along(p, { x: Math.cos(angle), y: Math.sin(angle) }, r);

test('P2 slash trail follows the blade, lacks cone edges, and fades after the blade', () => {
  const cue = { kind: 'sweep', center: origin, radius: 96, angle: 0, halfAngle: .85 };
  const start = playerSlashTrail(cue, 0), cut = playerSlashTrail(cue, .42), tail = playerSlashTrail(cue, .82);
  assert(start.heading < cut.heading && cut.heading < tail.heading);
  assert.equal(cut.bladeAlpha, 1);
  assert.equal(tail.bladeAlpha, 0);
  assert(tail.strokes[1].alpha > 0 && tail.strokes[1].alpha < cut.strokes[1].alpha);
  for (const stroke of cut.strokes) {
    assert(!stroke.closed);
    assert(stroke.points.every(point => Math.hypot(point.x - origin.x, point.y - origin.y) > cue.radius * .7));
  }
  const head = cut.strokes[1].points.at(-1);
  near(Math.atan2(head.y - origin.y, head.x - origin.x), cut.heading);
});

test('Skill visuals keep commit and actual hit accents across short render gaps, then return to recovery', () => {
  const hit = enemy(1, along(origin, east, 25)), miss = enemy(2, along(origin, south, 25));
  const sim = fixture('A1', [hit, miss]);
  const first = sim.step();
  assert.deepEqual(first.visual.pose, { id: 'A1', cast: 1, stage: 'prepare', angle: 0 });
  assert.deepEqual(first.visual.cues, []);
  for (let tick = 1; tick <= 6; tick++) sim.step({ manualDirection: south });
  const commit = sim.history[6].visual;
  assert.equal(commit.pose.stage, 'commit');
  assert.equal(commit.pose.angle, 0);
  assert.equal(commit.cues[0].kind, 'sweep');
  assert.deepEqual(commit.flashes.map(flash => flash.target), [hit.id]);
  assert.equal(sim.step({}, false), null);
  assert.deepEqual(sim.presentation.frame([]), commit);
  assert.equal(sim.step().visual.cues[0].kind, 'sweep');
  sim.step();
  assert.equal(sim.step().visual.pose.stage, 'recover');
  assert.equal(sim.presentation.frame([]).cues.length, 0);
  assert.equal(commit.pose.stage, 'commit');
  for (let tick = 10; tick <= 14; tick++) sim.step({ mainHeld: false });
  assert.equal(sim.history[14].visual.pose, null);
});

test('A committed sweep survives six simulation ticks without a draw and clears after first presentation', () => {
  const target = enemy(1, along(origin, east, 25));
  const sim = fixture('A1', [target], { render: false });
  for (let tick = 0; tick < 6; tick++) sim.step();
  assert.deepEqual(sim.presentation.frame([]).cues, []);

  for (let tick = 6; tick <= 11; tick++) sim.step();
  const commit = sim.history[6];
  assert.deepEqual(hits(commit), [[target.id, 58]]);
  const drawn = sim.presentation.frame([]);
  assert.deepEqual(drawn.cues, commit.cues);
  assert.deepEqual(drawn.flashes.map(flash => flash.target), [target.id]);
  assert.deepEqual(sim.presentation.frame([]), drawn);

  const next = sim.step();
  assert.deepEqual(next.batch.hits, []);
  assert.deepEqual(sim.presentation.frame([]).cues, []);
  assert.deepEqual(sim.presentation.frame([]).flashes, []);
});

test('A shot that reaches its last contact between draws displays its traveled path and hit accents once', () => {
  const targets = [enemy(1, along(origin, east, 38)), enemy(2, along(origin, east, 64))];
  const sim = fixture('A2', targets, { render: false });
  for (let tick = 0; tick < 15; tick++) sim.step({ mainHeld: tick < 5 });
  const traced = sim.history.flatMap(step => step.batch.paths);
  assert(traced.length > 1);
  assert.equal(sim.history.at(-1).batch.paths.length, 0);
  const drawn = sim.presentation.frame([]);
  assert.equal(drawn.paths.length, 1);
  assert.deepEqual(drawn.paths[0].from, traced[0].from);
  assert.deepEqual(drawn.paths[0].to, traced.at(-1).to);
  assert.deepEqual(drawn.flashes.map(flash => flash.target), [1]);
  sim.step({ mainHeld: false });
  assert.deepEqual(sim.presentation.frame([]).paths, []);
});

test('P2 A2 produces a directional accent at each pierced target', () => {
  const direction = { x: .6, y: .8 };
  const sim = fixture('A2', [enemy(1, along(origin, direction, 38)), enemy(2, along(origin, direction, 64))],
    { direction, vfxGeometry: true, supports: ['P2'] });
  const presentation = new P2SkillVfxPresentation();
  for (let tick = 0; tick < 16; tick++) {
    const { action, batch, beam } = sim.step({ mainHeld: tick < 5 });
    presentation.advance(action, batch, beam, { field: null, totem: null }, null, sim.player, new Map());
  }
  const hits = sim.history.flatMap(({batch}) => batch.hits);
  const contacts = presentation.frame().effects.map(({effect}) => effect).filter(effect => effect.kind === 'contact');
  assert.deepEqual(hits.map(hit => hit.target), [1, 2]);
  assert.deepEqual(contacts.map(contact => contact.point), hits.map(hit => hit.point));
  for (const contact of contacts) near(Math.atan2(contact.direction.y, contact.direction.x), Math.atan2(direction.y, direction.x));
});

test('P2 shows a beam pulse missed by the render loop, keeps it while paused, and removes it on release', () => {
  const sim = fixture('A4', []);
  const presentation = new P2SkillVfxPresentation();
  const actors = new Map([[sim.player.id, sim.player]]);
  const advance = input => {
    const { action, batch, beam } = sim.step(input);
    presentation.advance(action, batch, beam, { field: null, totem: null }, null, sim.player, actors);
  };
  for (let i = 0; i < 38; i++) advance();
  assert.equal(sim.history.at(-1).beam.hit, false);
  const draw = presentation.frame();
  assert.equal(draw.beam.hit, true);
  assert.deepEqual(presentation.frame(), draw);
  advance({ mainHeld: false });
  assert.equal(presentation.frame().beam, null);
});

test('A live Liềm quét visibly progresses after the impact outline ends and freezes while paused', () => {
  const sim = fixture('A1', [], { liveMotion: true });
  for (let tick = 0; tick < 6; tick++) sim.step();
  const commit = sim.step({ mainHeld: false }).visual;
  assert.equal(commit.motions[0].cue.kind, 'sweep');
  assert.equal(commit.motions[0].age, 0);
  assert.equal(sim.step({}, false), null);
  assert.deepEqual(sim.presentation.frame([]).motions, commit.motions);
  for (let tick = 7; tick <= 17; tick++) sim.step({ mainHeld: false });
  const tail = sim.presentation.frame([]);
  assert.equal(tail.cues.length, 0);
  assert(tail.motions[0].age > .5);
  for (let tick = 18; tick <= 24; tick++) sim.step({ mainHeld: false });
  assert.deepEqual(sim.presentation.frame([]).motions, []);
});

test('The scene receives no ghost cue after Dash cancels windup or release stops a beam', () => {
  const sweep = fixture('A1', []);
  for (let tick = 0; tick < 6; tick++) sweep.step();
  const cancel = sweep.step({ dash: true }).visual;
  assert.equal(cancel.pose, null);
  assert.deepEqual(cancel.cues, []);
  const beam = fixture('A4', []);
  for (let tick = 0; tick <= 14; tick++) beam.step();
  assert.equal(beam.history[8].visual.pose.stage, 'channel');
  assert.equal(beam.history[14].visual.cues[0].hit, true);
  assert.equal(beam.step().visual.cues[0].hit, true);
  const release = beam.step({ mainHeld: false }).visual;
  assert.equal(release.pose, null);
  assert.deepEqual(release.cues, []);
});

test('A1 locks windup direction, sweeps from moved center and includes only the closed cone boundary', () => {
  const center = along(origin, south, 7 * 120 / 60), r = 2.4 * D;
  const enemies = [enemy(1, polar(center, Math.PI * 52 / 180, r)), enemy(2, polar(center, Math.PI * 53 / 180, r)),
    enemy(3, along(center, east, r)), enemy(4, along(center, east, r + 0.01))];
  const sim = fixture('A1', enemies);
  sim.step({ move: south });
  for (let tick = 1; tick <= 6; tick++) sim.step({ move: south, mainHeld: false, manualDirection: south });
  assert.equal(sim.history[5].batch.hits.length, 0);
  const result = sim.history[6];
  assert.deepEqual(hits(result), [[1, 58], [3, 58]]);
  assert.deepEqual(result.cues, [{ kind: 'sweep', center: result.point, angle: 0, halfAngle: Math.PI * 52 / 180, radius: r }]);
  trace('A1', { atTick: result.action.tick, center: result.point, hit: hits(result), cue: result.cues[0] });
});

test('A2 with Xuyên uses commit origin, sweeps a tangent and stops on its third contact', () => {
  const center = along(origin, south, 4 * 120 / 60);
  const enemies = [enemy(1, { x: center.x + 6, y: center.y + 4 }),
    enemy(2, { x: center.x + 6, y: center.y + 4.01 }), enemy(3, along(center, east, 15)),
    enemy(4, along(center, east, 25))];
  const sim = fixture('A2', enemies, { supports: ['P2'] });
  sim.step({ move: south });
  for (let tick = 1; tick <= 3; tick++) sim.step({ move: south, manualDirection: south });
  const spawn = sim.history[3];
  assert.deepEqual(hits(spawn), []);
  assert.equal(spawn.batch.projectiles, 1);
  assert.deepEqual(spawn.cues, []);
  const first = sim.step({ mainHeld: false }), second = sim.step({ mainHeld: false });
  assert.equal(hits(first).length, 1); near(hits(first)[0][1], 57.6); assert.equal(hits(first)[0][0], 1);
  assert.equal(hits(second).length, 1); near(hits(second)[0][1], 57.6); assert.equal(hits(second)[0][0], 3);
  assert.deepEqual(second.batch.endings, []);
  near(first.cues[0].from.y, center.y);
  sim.step({ mainHeld: false });
  const third = sim.step({ mainHeld: false });
  assert.equal(hits(third).length, 1); near(hits(third)[0][1], 57.6); assert.equal(hits(third)[0][0], 4);
  assert.equal(third.batch.endings[0].reason, 'hit');
  near(third.cues[0].to.x, center.x + 21);
  assert.equal(sim.step({ mainHeld: false }).cues.length, 0);
  trace('A2', { spawn: spawn.action.tick, flights: [first, second, third].map(x => ({ tick: x.action.tick, hit: hits(x), cue: x.cues[0], end: x.batch.endings })) });
});

test('A3 uses contact center and echoes from the current player position; Dash cancels a pending echo', () => {
  const r = 3.2 * D, center = along(origin, east, 6 * 120 / 60);
  const enemies = [enemy(1, along(center, east, r)), enemy(2, along(center, east, r + 0.01)),
    enemy(3, along(center, east, r + 1))];
  const sim = fixture('A3', enemies, { supports: ['P5'] });
  for (let tick = 0; tick <= 16; tick++) sim.step({ move: east, manualDirection: south });
  const commit = sim.history[5], echo = sim.history[16];
  assert.deepEqual(hits(commit), [[1, 84]]);
  assert.equal(hits(echo).length, 3);
  for (let i = 0; i < 3; i++) { assert.equal(hits(echo)[i][0], i + 1); near(hits(echo)[i][1], 33.6); }
  assert.deepEqual(commit.cues, [{ kind: 'pulse', center: commit.point, radius: r }]);
  assert.deepEqual(echo.cues, [{ kind: 'pulse', center: echo.point, radius: r }]);
  assert.ok(echo.batch.hits.every(hit => hit.echo));

  const interrupted = fixture('A3', [enemy(1, origin)], { supports: ['P5'] });
  for (let tick = 0; tick <= 16; tick++) interrupted.step({ dash: tick === 16 });
  assert.equal(interrupted.history[5].batch.hits.length, 1);
  assert.deepEqual(interrupted.history[16].cues, []);
  assert.deepEqual(interrupted.history[16].batch.hits, []);
  trace('A3', { commit: { tick: commit.action.tick, cue: commit.cues[0], hit: hits(commit) },
    echo: { tick: echo.action.tick, cue: echo.cues[0], hit: hits(echo) }, dashAt: 16, hitsOnDash: 0 });
});

test('A2 keeps in-flight state through pause and discards it on session reset', () => {
  const target = enemy(1, along(origin, east, 20));
  const sim = fixture('A2', [target]);
  for (let tick = 0; tick <= 4; tick++) sim.step();
  const before = sim.history[4].cues[0];
  assert.equal(sim.step({ mainHeld: false }, false), null);
  assert.equal(sim.clock.snapshot().tick, 4);
  assert.equal(target.hp, 1000);
  const resumed = sim.step({ mainHeld: false });
  assert.equal(resumed.action.tick, 5);
  assert.deepEqual(resumed.cues[0].from, before.to);
  assert.equal(resumed.batch.projectiles, 1);

  sim.resolver.cleanup();
  const next = fixture('A2', [target], { token: 'new-run' });
  assert.equal(next.step({ token: 'A2' }), null);
  const after = next.step({ mainHeld: false });
  assert.equal(after.action.tick, 0);
  assert.equal(after.batch.projectiles, 0);
  assert.deepEqual(after.cues, []);
  trace('A2 lifecycle', { pausedAt: 4, resumed: { tick: resumed.action.tick, cue: resumed.cues[0] },
    reset: { token: after.batch.token, tick: after.action.tick, projectiles: after.batch.projectiles } });
});

test('A4 keeps beam width for the cast, ramps stationary damage up to 1.8x MAX; release, move and pause add no pulses', () => {
  const edge = { x: origin.x + 120, y: origin.y + 0.35 * D };
  const enemies = [enemy(1, edge), enemy(2, { ...edge, y: edge.y + 0.01 }), enemy(3, along(origin, south, 20))];
  const sim = fixture('A4', enemies);
  const changed = resolveDungeonSkill('A4', 5, ['P4']);
  for (let tick = 0; tick <= 14; tick++) sim.step({ manualDirection: tick === 9 ? south : east }, true,
    tick < 9 ? undefined : changed);
  assert.equal(sim.history[7].cues.length, 0);
  assert.equal(sim.history[8].cues[0].hit, false);
  const turned = sim.history[9].cues[0];
  near(turned.from.x, turned.to.x);
  near(turned.to.y - turned.from.y, 6.5 * D);
  near(sim.history[9].point.x - sim.history[8].point.x, 0);
  const first = sim.history[14];
  assert.equal(first.cues[0].hit, true);
  near(first.cues[0].width, 0.7 * D);
  const expectedFirst = 14 * (1 + (6 / 144) * 0.8);
  assert.equal(hits(first).length, 1);
  assert.equal(hits(first)[0][0], 1);
  near(hits(first)[0][1], expectedFirst);
  assert.equal(sim.step({ mainHeld: false }, false), null);
  assert.equal(sim.clock.snapshot().tick, 14);
  assert.equal(sim.step({ mainHeld: false }).cues.length, 0);
  for (let tick = 16; tick <= 30; tick++) sim.step();
  assert.deepEqual(sim.history.filter(step => step.batch.hits.length).map(step => step.action.tick), [14, 30]);
  near(sim.history[15].point.x, first.point.x);
  trace('A4', { channel: [8, 24], pulse: [14, 30], release: 15, turn: turned, hit: hits(first) });
});

test('A4 Auto tracks stationary target and cancels before an invalid pulse', () => {
  const tracked = enemy(1, along(origin, east, 100));
  const sim = fixture('A4', [tracked]);
  const auto = { mainHeld: false, auto: true };
  for (let tick = 0; tick <= 13; tick++) sim.step(auto);
  const result = sim.history[13], beam = result.cues[0];
  const actual = directionFrom(beam.from, beam.to), expected = directionFrom(result.point, tracked.point);
  near(actual.x, expected.x); near(actual.y, expected.y);
  tracked.point = along(origin, east, 300);
  const lost = sim.step(auto);
  assert.equal(lost.action.events[0].reason, 'release');
  assert.deepEqual(lost.batch.hits, []);
  assert.deepEqual(lost.cues, []);
  trace('A4 Auto', { aim: actual, expected, lost: lost.action.tick, hits: hits(lost) });
});

test('A1–A4 reject an occluded corner and hit the near side of an engaged gate on rev2 seed 808', async () => {
  const world = await generateWorld({ worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, depth: 1, ascension: 0,
    nodeId: 'dr-world-808-g3', modifierSnapshotId: 'geometry-isolation-c00' }, []);
  assert.ok(world.ok);
  const { grid, layout } = world.definition;
  const queries = new WorldQueries(grid, layout);
  const point = { x: 1336, y: 296 }, hidden = { x: 1272, y: 360 }, open = { x: 1320, y: 312 };
  const direction = directionFrom(point, hidden);
  assert.ok(queries.canOccupy(point, 16, 'dungeon') && queries.canOccupy(hidden, 4, 'dungeon'));
  assert.ok(!queries.lineOfSight(point, hidden, 'dungeon') && queries.lineOfSight(point, open, 'dungeon'));
  const cut = queries.firstWallHit(point, hidden, 0, 'dungeon').hit.point;
  const corner = [];
  const gate = [];
  for (const id of ['A1', 'A2', 'A3', 'A4']) {
    const supports = id === 'A2' ? ['P2'] : [];
    const sim = fixture(id, [enemy(1, open), enemy(2, hidden)], { queries, point, direction, supports });
    for (let tick = 0; tick < 22; tick++) sim.step();
    const hit = sim.history.flatMap(hits);
    assert.ok(hit.length > 0 && hit.every(([id]) => id === 1));
    const final = sim.history.find(step => step.batch.endings.some(end => end.reason === 'wall'))?.cues[0]
      ?? sim.history.find(step => step.cues[0]?.kind === 'beam')?.cues[0];
    if (id === 'A2' || id === 'A4') assert.ok(final);
    if (final) { near(final.to.x, cut.x); near(final.to.y, cut.y); }
    corner.push({ id, hit, end: final?.to });

    queries.setGate('engaged');
    const side = layout.entryHeading, from = along(layout.gate, side, -64);
    const nearSide = along(layout.gate, side, -36), farSide = along(layout.gate, side, 20);
    const atGate = fixture(id, [enemy(1, nearSide), enemy(2, farSide, 4, 'boss')],
      { queries, point: from, direction: side, supports });
    for (let tick = 0; tick < 22; tick++) atGate.step();
    const gateHits = atGate.history.flatMap(hits);
    assert.ok(gateHits.length > 0 && gateHits.every(([id]) => id === 1));
    const end = atGate.history.find(step => step.batch.endings.some(end => end.reason === 'wall'))?.cues[0]
      ?? atGate.history.find(step => step.cues[0]?.kind === 'beam')?.cues[0];
    if (id === 'A2' || id === 'A4') assert.ok(end);
    const gateHit = queries.firstWallHit(from, farSide, 0, 'dungeon').hit.point;
    if (end) { near(end.to.x, gateHit.x); near(end.to.y, gateHit.y); }
    gate.push({ id, hit: gateHits, wall: gateHit, end: end?.to });
  }
  trace('K-W rev2', { seed: 808, corner: { point, hidden, open, cut, attacks: corner },
    gate: { state: 'engaged', position: layout.gate, attacks: gate } });
});

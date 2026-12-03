import assert from 'node:assert/strict';
import test from 'node:test';
import { DUNGEON_WARDEN as WARDEN } from '../.test-build/config/dungeonEncounters.js';
import { DUNGEON_REWARDS } from '../.test-build/config/dungeonResolution.js';
import { DungeonAuxSkills } from '../.test-build/dungeon/auxSkills.js';
import { DungeonEncounterProgress } from '../.test-build/dungeon/encounterProgress.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { D, distance } from '../.test-build/dungeon/geometry.js';
import { along, rayCircleFraction } from '../.test-build/dungeon/hitGeometry.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { DungeonMainAttacks } from '../.test-build/dungeon/mainAttacks.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { rollDungeonStarter } from '../.test-build/dungeon/rewards.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats, resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import { aimAt, registerWardenPads, wardenPose, wardenRoute } from '../.test-build/dungeon/wardenGeometry.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
  ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
const world = await generateWorld(identity, []);
assert.ok(world.ok);
const heroId = -1;
const delta = (a, b) => ({ x: b.x - a.x, y: b.y - a.y });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} ≈ ${b}`);
const forever = { until: Infinity, perfectUntil: -Infinity };
const diagnostic = (t, name, values) => t.diagnostic(JSON.stringify({ name, seed: 808, rewardSeed: 42, injected: true, ...values }));

function roomPoint(layout, u, v) {
  return along(along(layout.gate, aimAt(layout.gate, layout.boss), u * D), aimAt(...layout.gateEnds), v * D);
}

function rig(definition = world.definition) {
  const session = new WorldSession(definition), auxiliary = new DungeonAuxSkills();
  const { token, queries } = session, binding = { token, identity: definition.identity };
  let command = 0, sequence = 0, tick = -1;
  const header = () => ({ ...binding, sequence: ++command });
  const result = createDungeonEncounter(session, binding);
  assert.ok(result.ok);
  const { encounter } = result;
  const node = resolveDungeonNodeStats(definition.modifiers), combat = new DungeonPackCombat(encounter, queries, node);
  const run = { schemaVersion: 1, runId: 'p2-code06-808', rewardSeed: 42,
    catalog: { actives: DUNGEON_REWARDS.initialActives, supports: DUNGEON_REWARDS.initialSupports } };
  const starter = rollDungeonStarter(run);
  assert.ok(starter.ok);
  const { nodeId, depth } = binding.identity;
  const rewards = { runId: run.runId, nodeId, depth, build: starter.build, pending: null, receipts: {} };
  const progress = new DungeonEncounterProgress(session, encounter, run, rewards, heroId, header, undefined, 0);
  const { layout } = definition;
  const player = { id: heroId, role: 'player', side: 'player', zone: 'dungeon', point: layout.entry, radius: 16, hp: 100 };
  const skill = resolveDungeonSkill('A1', 1), main = new DungeonMainAttacks();
  const loadout = { main: skill.timing, aux: [null, null] };
  const place = (u, v) => { player.point = roomPoint(layout, u, v); };
  function step({ emissions = [], protection = null, move = { x: 0, y: 0 }, slowFor, flask = false, manualDirection = null } = {}) {
    const input = { token, sequence: ++sequence, move, mainHeld: !!manualDirection, auto: false, manualDirection, dash: false, aux: [], flask };
    const action = progress.stepActions(combat, player, input, { playing: true, alive: true, player: player.point,
      facing: { x: 1, y: 0 }, zone: player.zone, visible: { x: 0, y: 0, width: 10000, height: 10000 }, targets: combat.actionTargets(),
      queries, move: requested => {
        const moved = progress.move(player.point, requested);
        player.point = moved.point;
        return moved;
      } }, loadout);
    if (!action) return null;
    tick = action.tick;
    const attack = main.step(action, skill, heroId, queries);
    const outcome = progress.stepCombat(binding, combat, { token, playing: true, tick, player,
      emissions: [...attack.emissions, ...emissions], cancelPendingEchoes: attack.cancelPendingEchoes,
      protection: protection ?? action.protection, slowFor }, auxiliary);
    assert.ok(outcome.ok, JSON.stringify(outcome));
    return { ...outcome, action };
  }
  const impact = (damage, targets, zone = player.zone) => ({ cast: combat.resolver.nextCast(), emission: 0, owner: heroId,
    kind: 'impact', source: 'A1', side: 'player', origin: player.point, zone, damage, shape: { kind: 'direct', targets } });
  const volley = (damage, point, speed = 8000) => ({ cast: combat.resolver.nextCast(), emission: 0, owner: heroId, kind: 'volley',
    source: 'A2', side: 'player', origin: player.point, zone: player.zone, direction: aimAt(player.point, point), damage,
    projectile: { count: 1, speed, range: 7 * D, hops: 0, pierce: 0 } });
  function ready() {
    const first = step({ emissions: [impact(10000, [...encounter.actors.keys()])] });
    assert.ok(first.snapshot.draftPending);
    const { pending, build } = first.snapshot.rewards;
    assert.ok(progress.openDraft(header()).ok);
    assert.ok(progress.claim(header(), { ...pending, token, window: 'draft', selectedId: pending.offers[0],
      expectedBuildRev: build.buildRev }).ok);
    assert.ok(progress.closeDraft(header()).ok);
  }
  function cross(options) {
    player.point = layout.approach;
    const direction = aimAt(layout.gate, layout.boss);
    // Queue the crossing through the real K-W/K-E sweep with a short diagnostic step.
    const held = progress.move(player.point, along({ x: 0, y: 0 }, direction, D / 2 + 1));
    player.point = held.point;
    return step(options);
  }
  function until(predicate, options = {}, limit = 1300) {
    for (let i = 0; i < limit; i++) {
      const outcome = step(options);
      if (outcome && predicate(outcome)) return outcome;
    }
    assert.fail(`Condition unmet at tick ${tick}: ${JSON.stringify(combat.bossSnapshot())}`);
  }
  return { session, combat, progress, auxiliary, player, ready, cross, step, until, impact, volley, place, binding, layout, queries };
}

const windup = key => outcome => outcome.boss?.phase === 'windup' && outcome.boss.attack.pattern === key;
const atTick = tick => outcome => outcome.batch.tick === tick;
const bossHits = ({ batch, boss }) => batch.hits.filter(hit => hit.owner === boss.bossSpawnId);
const cueVector = ({ boss }) => ({ phase: boss.phase, start: boss.attack?.startTick, commit: boss.attack?.commitTick, end: boss.attack?.endTick,
  attackId: boss.attack?.attackId, origin: boss.attack?.origin, aim: boss.attack?.aim, shape: boss.attack?.shape });

test('Warden admission validates the engaged mask, isolates both directions, and rejects bad anchors', t => {
  const sim = rig();
  sim.ready();
  const { player, layout, combat, queries } = sim;
  player.point = layout.approach;
  player.hp = 70;
  const ward = { kind: 'ward', cast: combat.resolver.nextCast(), emission: 0, owner: heroId, side: 'player', source: 'A7',
    zone: 'dungeon', origin: player.point, capacity: 14, duration: 2 };
  const cold = resolveDungeonSkill('A6', 1);
  sim.auxiliary.step({ tick: 0, events: [{ type: 'commit', id: 'A6', slot: 0, point: player.point,
    cast: combat.resolver.nextCast(), zone: 'dungeon' }] }, [cold, null], heroId, { queries, targets: [] });
  const shot = sim.volley(5000, layout.bossEntry);
  const entry = sim.cross({ emissions: [ward, shot], manualDirection: aimAt(layout.gate, layout.boss) });
  assert.equal(entry.snapshot.gate, 'engaged');
  assert.deepEqual(player.point, layout.bossEntry);
  assert.deepEqual(entry.boss.point, layout.boss);
  assert.equal(entry.boss.phase, 'approach');
  assert.equal(entry.boss.hp, WARDEN.hp);
  assert.equal(entry.snapshot.hp, 70);
  assert.equal(combat.resolver.wardFor(heroId).capacity, 14);
  assert.deepEqual(sim.auxiliary.snapshot(), { field: null, totem: null, traps: [] });
  const next = sim.step({ emissions: [sim.impact(5000, [entry.boss.bossSpawnId], 'dungeon')],
    protection: forever, slowFor: () => 0.9 });
  near(distance(entry.boss.point, next.boss.point), 1.6);
  assert.equal(next.boss.hp, WARDEN.hp);
  assert.deepEqual(next.batch.paths, []);
  const startingCast = entry.action.events.find(event => event.type === 'start')?.cast;
  assert.ok(startingCast);
  for (let i = 0; i < 8; i++) {
    assert.equal(sim.step().action.events.some(event => event.type === 'commit' && event.cast === startingCast), false);
  }
  for (const [from, to, zone] of [[layout.approach, layout.bossEntry, 'dungeon'], [layout.bossEntry, layout.approach, 'boss']]) {
    assert.equal(queries.lineOfSight(from, to, zone), false);
    assert.ok(queries.firstWallHit(from, to, 12.8, zone).hit);
  }
  const bad = rig({ ...world.definition, layout: { ...world.definition.layout, bossEntry: { x: 1, y: 1 } } });
  bad.ready();
  const denied = bad.cross();
  assert.equal(denied.entryError, 'ENTRY_REJECTED');
  assert.equal(denied.snapshot.gate, 'open');
  assert.equal(bad.player.zone, 'dungeon');
  assert.equal(denied.boss, null);
  assert.equal(bad.cross().entry, null);
  diagnostic(t, 'entry', { identity, entryTick: entry.boss.entryTick, maskVersion: entry.boss.maskVersion, boss: entry.boss.point,
    player: layout.bossEntry, hp: entry.snapshot.hp, slowStep: distance(entry.boss.point, next.boss.point), rejected: denied.entryError });
});

test('Sweep and slam use a closed boundary, an active window and one contact per cast', t => {
  const sim = rig();
  sim.ready();
  sim.cross();
  sim.place(6, 0);
  const sweep = sim.until(windup('sweep'));
  const { attack: cone } = sweep.boss;
  assert.equal(cone.commitTick - cone.startTick, WARDEN.patterns[0].windup);
  assert.equal(cone.endTick - cone.commitTick, 9);
  sim.player.point = along(cone.origin, cone.aim, cone.shape.radius + 0.01);
  const out = sim.until(atTick(cone.commitTick));
  assert.deepEqual(bossHits(out), []);
  sim.player.point = along(cone.origin, cone.aim, cone.shape.radius);
  const boundary = sim.step();
  assert.equal(bossHits(boundary)[0].damage, 18);
  assert.equal(bossHits(boundary)[0].fraction, 1);
  assert.deepEqual(bossHits(sim.step()), []);
  const recovery = sim.until(atTick(cone.endTick));
  assert.equal(recovery.boss.phaseEnd - recovery.boss.phaseStart, 36);
  const gap = sim.until(atTick(recovery.boss.phaseEnd));
  assert.equal(gap.boss.phaseEnd - gap.boss.phaseStart, 24);
  sim.place(6, 0);
  const slam = sim.until(windup('slam'));
  const { attack: disk } = slam.boss;
  assert.equal(disk.startTick, gap.boss.phaseEnd);
  assert.equal(disk.commitTick - disk.startTick, 54);
  assert.equal(disk.endTick - disk.commitTick, 8);
  const side = aimAt(...sim.layout.gateEnds);
  sim.player.point = along(disk.origin, side, disk.shape.radius + 0.01);
  assert.deepEqual(bossHits(sim.until(atTick(disk.commitTick))), []);
  sim.player.point = along(disk.origin, side, disk.shape.radius);
  const dash = sim.step({ protection: forever });
  assert.equal(dash.batch.blocks.find(block => block.owner === dash.boss.bossSpawnId).reason, 'dash');
  assert.deepEqual(bossHits(sim.step()), []);
  assert.equal(sim.until(atTick(disk.endTick)).boss.phaseEnd - disk.endTick, 42);
  diagnostic(t, 'areas', { sweep: cueVector(sweep), slam: cueVector(slam), sweepHit: bossHits(boundary), dash: dash.batch.blocks });
});

test('Hook starts at commit, stops at the first contact or clipped wall, and recovers from the actual end', t => {
  const results = [];
  for (const { behind, contact } of [{ behind: false, contact: false }, { behind: true, contact: true }, { behind: true, contact: false }]) {
    const sim = rig();
    sim.ready();
    sim.cross();
    // Near the gate the Warden approaches naturally, so the lane clips against the engaged door.
    if (!behind) sim.place(6, 0);
    const hook = sim.until(windup('hook'), { protection: forever });
    const { boss: { attack } } = hook;
    assert.equal(attack.commitTick - attack.startTick, WARDEN.patterns[2].windup);
    const side = aimAt(...sim.layout.gateEnds);
    const aimDistance = Math.min(2 * D, attack.shape.clippedLength / 2);
    const nearLane = along(attack.origin, attack.aim, aimDistance);
    const offset = (contact ? 0.89 : 0.91) * D;
    sim.player.point = along(nearLane, side, offset);
    const launch = sim.until(atTick(attack.commitTick));
    assert.deepEqual(launch.boss.head, attack.origin);
    assert.equal(launch.batch.paths.length, 0);
    const end = sim.until(outcome => outcome.batch.endings.length > 0);
    const [ended] = end.batch.endings;
    assert.equal(ended.reason, contact ? 'hit' : behind ? 'wall' : 'range');
    const fraction = rayCircleFraction(attack.origin, along(attack.origin, attack.aim, attack.shape.range), sim.player.point, 0.9 * D);
    if (contact) assert.equal(bossHits(end)[0].offered, 14);
    else assert.equal(fraction, null);
    assert.equal(end.boss.phase, 'recovery');
    assert.equal(end.boss.phaseEnd - end.batch.tick, 42);
    if (!contact) assert.equal(end.batch.tick, attack.endTick);
    if (!behind) assert.equal(end.batch.tick - attack.commitTick, 36);
    results.push({ ...cueVector(hook), endTick: end.batch.tick, endpoint: end.batch.paths[0].to, ended });
  }
  diagnostic(t, 'hook', { results });
});

test('Hook contacts at exact max range, gives wall ties precedence and uses point LOS at contact', t => {
  const sim = rig();
  const { queries, layout } = sim;
  queries.setGate('engaged');
  const { speed, radius, range } = WARDEN.patterns[2];
  const origin = roomPoint(layout, 6, 0), aim = aimAt(layout.gate, layout.boss);
  const exact = along(origin, aim, range + 0.9 * D);
  const player = { ...sim.player, point: exact, zone: 'boss' };
  const results = [];
  for (const scenario of ['range', 'tie', 'occluded']) {
    const resolver = new DungeonDamageResolver(scenario);
    player.hp = 100;
    const testQueries = {
      canOccupy: queries.canOccupy.bind(queries),
      lineOfSight: (a, b, zone) => scenario !== 'occluded' && queries.lineOfSight(a, b, zone),
      firstWallHit: (a, b, r, zone) => scenario === 'tie' && Math.abs(distance(origin, b) - range) < 1e-7
        ? { ok: true, hit: { fraction: 1, point: b, normal: aim } } : queries.firstWallHit(a, b, r, zone),
    };
    const cast = resolver.nextCast();
    const hook = { cast, owner: 1, origin, emission: 0, side: 'enemy', source: 'hook', zone: 'boss', kind: 'volley',
      damage: 14, direction: aim, radius, contactLOS: true, projectile: { count: 1, pierce: 0, hops: 0, speed, range } };
    const frame = { token: scenario, playing: true, queries: testQueries, actors: new Map([[player.id, player]]) };
    resolver.step({ ...frame, tick: 0, emissions: [hook] });
    let out;
    for (let tick = 1; tick <= 36; tick++) {
      out = resolver.step({ ...frame, tick });
      assert.equal(out.endings.length, Number(tick === 36));
    }
    near(out.endings[0].fraction, 5 / 9);
    assert.equal(out.endings[0].reason, ({ range: 'hit', tie: 'wall', occluded: 'range' })[scenario]);
    assert.equal(player.hp, scenario === 'range' ? 86 : 100);
    results.push({ scenario, tick: out.tick, ...out.endings[0] });
  }
  diagnostic(t, 'hookBoundary', { results });
});

test('Runtime admission can find a walk-only escape on three attacks and eight room transforms', async t => {
  const coverage = [];
  for (const seed of [17, 808, 13, 9, 24, 6, 1, 4]) {
    const setup = await generateWorld({ ...identity, mapSeed: seed }, []);
    assert.ok(setup.ok);
    const { grid, layout } = setup.definition;
    const queries = new WorldQueries(grid, layout);
    queries.setGate('engaged');
    assert.equal(registerWardenPads(layout, queries).length, 40);
    let checked = 0;
    for (const pos of [[6, 0], [.54, -2.43], [9, -14.43], [8, 13.43], [23.43, 2.9], [1.54, -10.43], [21.43, 10.43]]) {
      const player = roomPoint(layout, ...pos);
      for (const area of [1, 1.15]) {
        for (const pattern of WARDEN.patterns) {
          const atAnchor = wardenPose(pattern, layout.boss, player, area, 1, queries);
          const path = atAnchor ? [] : wardenRoute(pattern, layout.boss, player, area, 1, queries);
          const point = path.at(-1) ?? layout.boss;
          const pose = wardenPose(pattern, point, player, area, 1, queries);
          assert.ok(pose, `${seed}/${pos}/${area}/${pattern.key}`);
          const walk = queries.sweepDisc(player, pose.escape, 16, 'boss');
          assert.ok(walk.ok && !walk.hit);
          assert.ok(distance(player, pose.escape) <= (pattern.windup - 13) * 260 / 60);
          checked++;
        }
      }
    }
    coverage.push({ seed, transform: layout.transform, checked });
  }
  assert.equal(new Set(coverage.map(entry => entry.transform)).size, 8);
  diagnostic(t, 'maskTransforms', { coverage });
});

test('Real A1 input hits the boss and legal D05 enlarges only the two area patterns', async t => {
  const mods = [{ id: 'D05', depth: 1, numerator: 7, denominator: 2 }];
  const modified = await generateWorld({ ...identity, modifierSnapshotId: 'p2-warden-d05-035' }, mods);
  assert.ok(modified.ok);
  const sim = rig(modified.definition);
  sim.ready();
  sim.cross();
  sim.place(6, 0);
  const sweep = sim.until(windup('sweep'));
  sim.place(6.6, 0);
  const strike = sim.until(({ batch }) => batch.hits.some(hit => hit.source === 'A1'), {
    manualDirection: aimAt(sim.player.point, sweep.boss.point), protection: forever,
  });
  const hit = strike.batch.hits.find(hit => hit.source === 'A1');
  assert.equal(hit.target, sweep.boss.bossSpawnId);
  assert.equal(hit.damage, resolveDungeonSkill('A1', 1).damage);
  near(sweep.boss.attack.shape.radius, 4 * D * 1.035);
  const slam = sim.until(windup('slam'), { protection: forever });
  near(slam.boss.attack.shape.radius, 2.5 * D * 1.035);
  const hook = sim.until(windup('hook'), { protection: forever });
  assert.equal(hook.boss.attack.shape.range, 8 * D);
  assert.equal(hook.boss.attack.shape.radius, 0.4 * D);
  diagnostic(t, 'realA1AndD05', { identity: modified.definition.identity, hit, sweep: cueVector(sweep), slam: cueVector(slam), hook: cueVector(hook) });
});

test('Burst queues 75/50/25 once, protects the five-add cap, retries a missed pad and only credits actual kills', t => {
  const sim = rig(), safe = { protection: forever };
  sim.ready();
  sim.cross();
  sim.place(6, 0);
  const sweep = sim.until(windup('sweep'));
  const id = sweep.boss.bossSpawnId;
  sim.player.hp = 50;
  assert.equal(sim.step({ flask: true }).snapshot.charge, 60);
  const burst = sim.step({ emissions: [sim.impact(WARDEN.hp * 0.825, [id])] });
  assert.deepEqual(burst.boss.queue, [75, 50, 25]);
  assert.equal(burst.boss.hp, WARDEN.hp * 0.175);
  const firstCue = sim.until(outcome => !!outcome.boss.cue, safe);
  const beforePause = sim.combat.bossSnapshot();
  assert.ok(sim.progress.setPlaying(false).ok);
  assert.equal(sim.step(safe), null);
  assert.deepEqual(sim.combat.bossSnapshot(), beforePause);
  assert.ok(sim.progress.setPlaying(true).ok);
  sim.until(atTick(firstCue.boss.cue.endTick - 1), safe);
  const ids = [1, 2, 3, 4, 5].map(offset => id + offset);
  const first = sim.step({ ...safe, emissions: [sim.impact(50, ids)] });
  assert.equal(first.boss.waveEvent.tick - firstCue.boss.cue.startTick, 36);
  assert.deepEqual(first.boss.queue, [50, 25]);
  assert.deepEqual(first.boss.waveEvent.ids, ids);
  assert.ok(first.boss.adds.every(actor => actor.hp === 40 && actor.windup === null));
  assert.equal(first.batch.hits.some(hit => first.boss.waveEvent.ids.includes(hit.target)), false);
  const addAttacked = sim.until(outcome => outcome.batch.blocks.some(block => first.boss.waveEvent.ids.includes(block.owner)), safe);
  const full = sim.until(outcome => windup('sweep')(outcome) && outcome.boss.attack.attackId !== sweep.boss.attack.attackId, safe);
  assert.equal(full.boss.adds.length, 5);
  assert.deepEqual(full.boss.queue, [50, 25]);
  const addKills = sim.step({ ...safe, emissions: [sim.impact(50, first.boss.waveEvent.ids)] });
  assert.equal(addKills.chargeEarned, 20);
  assert.equal(addKills.snapshot.killed, burst.snapshot.killed);
  assert.equal(addKills.snapshot.earnedElite, burst.snapshot.earnedElite);
  const missedCue = sim.until(outcome => !!outcome.boss.cue, safe);
  sim.player.point = missedCue.boss.cue.pad.slots[0];
  const miss = sim.until(outcome => outcome.boss.waveEvent?.outcome === 'missed', safe);
  assert.equal(miss.boss.adds.length, 0);
  assert.deepEqual(miss.boss.queue, [50, 25]);
  assert.equal(miss.boss.lastSpawnTick, first.boss.waveEvent.tick);
  const retry = sim.until(outcome => !!outcome.boss.cue, safe);
  assert.equal(retry.boss.cue.waveId, missedCue.boss.cue.waveId);
  assert.notEqual(retry.boss.cue.pad.id, missedCue.boss.cue.pad.id);
  const second = sim.until(outcome => outcome.boss.waveEvent?.outcome === 'spawned', safe);
  assert.ok(second.boss.waveEvent.tick - first.boss.waveEvent.tick >= 240);
  assert.deepEqual(second.boss.queue, [25]);
  sim.step({ ...safe, emissions: [sim.impact(50, second.boss.waveEvent.ids)] });
  const third = sim.until(outcome => outcome.boss.waveEvent?.outcome === 'spawned', safe);
  assert.ok(third.boss.waveEvent.tick - second.boss.waveEvent.tick >= 240);
  assert.deepEqual(third.boss.queue, []);
  const clear = sim.step({ ...safe, emissions: [sim.impact(WARDEN.hp, [id, third.boss.waveEvent.ids[0]])] });
  assert.equal(clear.snapshot.phase, 'bossDefeated');
  assert.equal(clear.boss.terminal.removedAdds.length, 4);
  assert.deepEqual(clear.boss.adds, []);
  assert.deepEqual(clear.boss.queue, []);
  assert.equal(clear.chargeEarned, 4);
  assert.equal(clear.snapshot.gate, 'engaged');
  assert.equal(clear.snapshot.playing, false);
  assert.equal(sim.step(safe), null);
  assert.deepEqual(sim.progress.snapshot().verdict, clear.verdict);
  diagnostic(t, 'waves', { burst: { tick: burst.batch.tick, hp: burst.boss.hp, queue: burst.boss.queue },
    first: first.boss.waveEvent, addAttack: addAttacked.batch.blocks, full: full.batch.tick, missed: miss.boss.waveEvent,
    second: second.boss.waveEvent, third: third.boss.waveEvent, terminal: clear.boss.terminal, verdict: clear.verdict });
});

test('Earlier lethal contact cancels an uncommitted windup, but active and endpoint contacts resolve the whole batch', t => {
  const results = [];
  for (const mode of ['early', 'endpoint', 'alreadyActive']) {
    const sim = rig();
    sim.ready();
    sim.cross();
    sim.place(6, 0);
    const sweep = sim.until(windup('sweep'));
    const { attack, bossSpawnId } = sweep.boss;
    sim.player.hp = 12;
    let outcome;
    if (mode === 'early') {
      sim.until(atTick(attack.commitTick - 2));
      sim.step({ emissions: [sim.volley(WARDEN.hp * 2, sweep.boss.point)] });
      outcome = sim.step();
      assert.equal(outcome.snapshot.phase, 'bossDefeated');
      assert.equal(outcome.snapshot.hp, 12);
      assert.ok(outcome.batch.hits[0].fraction < 1);
      assert.deepEqual(bossHits(outcome), []);
    } else if (mode === 'endpoint') {
      sim.until(atTick(attack.commitTick - 1));
      outcome = sim.step({ emissions: [sim.impact(WARDEN.hp * 2, [bossSpawnId])] });
      assert.ok(outcome.batch.hits.every(hit => hit.fraction === 1));
    } else {
      sim.player.point = along(attack.origin, attack.aim, attack.shape.radius + 1);
      sim.until(atTick(attack.commitTick - 1));
      const launch = sim.step({ emissions: [sim.volley(WARDEN.hp * 2, sweep.boss.point)] });
      assert.equal(launch.boss.phase, 'active');
      assert.deepEqual(bossHits(launch), []);
      sim.place(6, 0);
      outcome = sim.step();
      assert.ok(outcome.batch.hits.some(hit => hit.target === bossSpawnId && hit.fraction < 1));
    }
    if (mode !== 'early') {
      assert.equal(bossHits(outcome)[0].hpAfter, 0);
      assert.equal(outcome.snapshot.phase, 'defeat');
      assert.equal(outcome.verdict, null);
      assert.equal(outcome.batch.kills.length, 2);
    }
    assert.equal(outcome.boss.cue, null);
    assert.equal(outcome.boss.attack, null);
    assert.deepEqual(sim.combat.actionTargets(), []);
    sim.progress.exitCombat(sim.combat, sim.auxiliary);
    assert.equal(sim.step(), null);
    const fresh = rig();
    assert.notEqual(fresh.binding.token, sim.binding.token);
    assert.equal(fresh.combat.bossSnapshot(), null);
    assert.equal(fresh.progress.stepCombat(sim.binding, fresh.combat, { tick: 0, player: fresh.player }).reason, 'WRONG_SESSION');
    results.push({ mode, tick: outcome.batch.tick, hits: outcome.batch.hits, outcome: outcome.boss.terminal.outcome, verdict: outcome.verdict });
  }
  diagnostic(t, 'batchTerminal', { results });
});

test('Clear and live reset remove an in-flight hook, adds, queued waves, and auxiliary hazards', t => {
  const results = [], safe = { protection: forever };
  for (const mode of ['clear', 'reset']) {
    const sim = rig();
    sim.ready();
    sim.cross();
    sim.place(6, 0);
    const sweep = sim.until(windup('sweep'));
    const id = sweep.boss.bossSpawnId;
    sim.step({ ...safe, emissions: [sim.impact(WARDEN.hp * 0.825, [id])] });
    const hook = sim.until(windup('hook'), safe);
    const launched = sim.until(atTick(hook.boss.attack.commitTick), safe);
    assert.equal(launched.batch.projectiles, 1);
    assert.equal(launched.boss.adds.length, 5);
    assert.deepEqual(launched.boss.queue, [50, 25]);
    const cold = resolveDungeonSkill('A6', 1);
    sim.auxiliary.step({ tick: launched.batch.tick, events: [{ type: 'commit', id: 'A6', slot: 0, point: sim.player.point,
      cast: sim.combat.resolver.nextCast(), zone: 'boss' }] }, [cold, null], heroId, { queries: sim.queries, targets: [] });
    let terminal;
    const frame = { token: launched.boss.token, playing: true, actors: new Map([[heroId, sim.player]]), queries: sim.queries };
    if (mode === 'clear') {
      const end = sim.step({ ...safe, emissions: [sim.impact(WARDEN.hp, [id])] });
      assert.equal(end.chargeEarned, 0);
      assert.equal(end.batch.kills.length, 1);
      terminal = end.boss;
      // Inspect the resolver directly after settlement freezes the outer K-E loop.
      assert.deepEqual(sim.combat.resolver.step({ ...frame, tick: end.batch.tick + 1 }).paths, []);
    } else {
      sim.progress.exitCombat(sim.combat, sim.auxiliary);
      terminal = sim.combat.bossSnapshot();
      assert.equal(sim.combat.resolver.step({ ...frame, tick: launched.batch.tick + 1 }), null);
    }
    assert.equal(terminal.head, null);
    assert.equal(terminal.cue, null);
    assert.deepEqual(terminal.queue, []);
    assert.deepEqual(terminal.adds, []);
    assert.equal(terminal.terminal.removedAdds.length, 5);
    assert.deepEqual(sim.auxiliary.snapshot(), { field: null, totem: null, traps: [] });
    results.push({ mode, preCleanupQueue: launched.boss.queue, projectiles: launched.batch.projectiles, terminal: terminal.terminal });
  }
  diagnostic(t, 'cleanup', { results });
});

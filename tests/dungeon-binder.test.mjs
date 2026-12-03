import assert from 'node:assert/strict';
import test from 'node:test';
import { DUNGEON_BINDER as BINDER } from '../.test-build/config/dungeonEncounters.js';
import { DUNGEON_REWARDS } from '../.test-build/config/dungeonResolution.js';
import { DungeonAuxSkills } from '../.test-build/dungeon/auxSkills.js';
import { DungeonEncounterProgress } from '../.test-build/dungeon/encounterProgress.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { D, distance } from '../.test-build/dungeon/geometry.js';
import { along } from '../.test-build/dungeon/hitGeometry.js';
import { DungeonMainAttacks } from '../.test-build/dungeon/mainAttacks.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { rollDungeonStarter } from '../.test-build/dungeon/rewards.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats, resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import { aimAt } from '../.test-build/dungeon/wardenGeometry.js';
import { binderWitness, hazardClearance } from '../.test-build/dungeon/binderGeometry.js';
import { impactContains } from '../.test-build/dungeon/hitGeometry.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
  ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
const world = await generateWorld(identity, []);
assert.ok(world.ok);
const heroId = -1;
const delta = (a, b) => ({ x: b.x - a.x, y: b.y - a.y });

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
  const node = resolveDungeonNodeStats(definition.modifiers), combat = new DungeonPackCombat(encounter, queries, node, 'binder');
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


const binder = outcome => outcome.boss?.binder;
const windup = key => outcome => binder(outcome)?.phase === 'windup' && binder(outcome).attack.pattern === key;
const atTick = tick => outcome => outcome.batch.tick === tick;

function enter(sim) {
  sim.ready();
  const entry = sim.cross({ manualDirection: aimAt(sim.layout.gate, sim.layout.boss) });
  assert.equal(entry.snapshot.gate, 'engaged');
  return entry;
}

test('Binder enters with Ấn truy: three deadlines 34/48/62, one hit group each, marks created at the deadlines', () => {
  const sim = rig();
  const entry = enter(sim);
  assert.equal(entry.boss.binder.profile, 'binder');
  assert.equal(entry.boss.profileRevision, BINDER.revision);
  const cue = sim.until(windup('seal'));
  const { attack } = binder(cue), S = attack.startTick;
  assert.equal(attack.strikes.length, 1);
  assert.equal(attack.strikes[0].from, S + 34);
  assert.deepEqual(attack.strikes[0].origin, sim.player.point);
  const first = sim.until(atTick(S + 34));
  assert.equal(first.batch.hits.filter(h => h.target === -1).length, 1);
  assert.equal(binder(first).marks.length, 1, 'mark appears at the deadline');
  // Stationary Player: all three dấu share one centre, so older marks merge (<1.5D) and one remains.
  const last = sim.until(atTick(S + 62));
  assert.deepEqual(binder(last).attack.strikes.map(strike => strike.from), [S + 34, S + 48, S + 62]);
  assert.deepEqual(binder(last).attack.strikes.map(strike => strike.emission), [0, 1, 2]);
  assert.equal(binder(last).marks.length, 1);
  assert.equal(binder(last).marks[0].seq, 2);
  const recovery = sim.until(outcome => binder(outcome)?.phase === 'recovery');
  assert.equal(recovery.boss.phaseEnd, S + 62 + BINDER.seal.recovery);
  assert.equal(binder(recovery).rotation, 1);
});

test('a running Player leaves three separated marks; 3 marks insert Kích ấn without advancing the rotation, and each blast consumes its mark', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('seal'));
  const S = binder(cue).attack.startTick;
  // Teleport the Player to two more spots (the run is simulated, K-B captures the live position at S+14i).
  const home = { ...sim.player.point }, spots = [];
  for (let i = 0; i < 8 && spots.length < 2; i++) {
    const spot = along(home, { x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }, 2.5 * D);
    if (sim.queries.canOccupy(spot, 16, 'boss') && sim.queries.lineOfSight(cue.boss.point, spot, 'boss') &&
        spots.every(other => distance(other, spot) >= 1.6 * D)) spots.push(spot);
  }
  assert.equal(spots.length, 2);
  let outcome = cue;
  while (outcome.batch.tick < S + 62) {
    const next = outcome.batch.tick + 1;
    if (next === S + 14) sim.player.point = spots[0];
    if (next === S + 28) sim.player.point = spots[1];
    outcome = sim.step();
  }
  assert.deepEqual(binder(outcome).attack.strikes.map(strike => strike.origin), [home, ...spots]);
  assert.equal(binder(outcome).marks.length, 3);
  const burst = sim.until(windup('burst'), {}, 600);
  const view = binder(burst);
  assert.equal(view.attack.turnKey, 'burst');
  assert.equal(view.rotation, 1, 'inserted Kích ấn is not counted in the rotation');
  assert.equal(view.attack.strikes.length, view.attack.set.length);
  assert.deepEqual(view.attack.strikes.map(strike => strike.from - view.attack.startTick), view.attack.strikes.map((_, i) => BINDER.burst.windup + BINDER.burst.stagger * i));
  const before = view.marks.length;
  const end = sim.until(atTick(view.attack.endTick));
  assert.equal(binder(end).marks.length, before - view.attack.set.length);
});

test('Giáng ấn on a mark within 0.6D makes Binder kẹt: ×1.5 for base hits only, 120 ticks, next turn after 144', () => {
  const sim = rig();
  enter(sim);
  sim.until(windup('seal'));
  const drop = sim.until(windup('descend'));
  const S = binder(drop).attack.startTick, bossId = drop.boss.bossSpawnId;
  const locked = sim.until(outcome => binder(outcome)?.attack?.lock);
  const L = binder(locked).attack.lock, J = binder(locked).attack.endTick;
  assert.equal(J, locked.batch.tick + BINDER.descend.drop);
  assert.ok(locked.batch.tick >= S + BINDER.descend.chase);
  assert.ok(binder(locked).marks.some(mark => distance(mark.point, L) <= BINDER.descend.stuckRadius));
  let last = locked;
  const hit = (tick, damage = 100) => {
    while (last.batch.tick < tick - 1) last = sim.step();
    last = sim.step({ emissions: [sim.impact(damage, [bossId])] });
    return last.batch.hits.find(h => h.target === bossId);
  };
  assert.equal(hit(J).damage, 100, 'the deadline batch resolves before kẹt applies');
  assert.equal(hit(J + 1).damage, 150);
  assert.equal(binder(last).marks.length, 0, 'the mark is consumed and no new mark appears');
  assert.deepEqual(binder(last).stuck && Math.round(binder(last).stuck.until), J + BINDER.descend.stuck);
  assert.equal(hit(J + 119).damage, 150);
  assert.equal(hit(J + 120).damage, 100);
  const next = sim.until(outcome => binder(outcome)?.phase === 'windup');
  assert.ok(binder(next).attack.startTick >= J + BINDER.descend.stuck + BINDER.stuckGap);
  assert.equal(binder(next).attack.pattern, 'ring');
});

test('terminal cleanup drops marks, stuck state and the wave queue under the token', () => {
  const sim = rig();
  enter(sim);
  const placed = sim.until(outcome => binder(outcome)?.marks.length);
  sim.combat.discardBoss(placed.batch.tick + 1);
  const snapshot = sim.combat.bossSnapshot();
  assert.equal(snapshot.terminal.outcome, 'discarded');
  assert.deepEqual(snapshot.binder.marks, []);
  assert.equal(snapshot.binder.stuck, null);
  assert.equal(snapshot.binder.attack, null);
  assert.deepEqual(snapshot.queue, []);
});

test('75% threshold enqueues one wave after the batch and waits for the beat to end', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('seal'));
  const hit = sim.step({ emissions: [sim.impact(cue.boss.maxHP * 0.3, [cue.boss.bossSpawnId])] });
  assert.deepEqual(hit.boss.queue, [75]);
  assert.equal(hit.boss.cue, null);
});

test('Binder at ≤50% HP latches phase 2: pairs Ấn truy → Giáng ấn with no recovery between, cue 28', () => {
  const sim = rig();
  enter(sim);
  const first = sim.until(windup('seal'));
  const id = first.boss.bossSpawnId, maxHP = first.boss.maxHP;
  sim.step({ emissions: [sim.impact(maxHP * 0.55, [id])] });
  const second = sim.until(outcome => binder(outcome)?.phase === 'windup' && binder(outcome).attack.pattern === 'seal' &&
    binder(outcome).attack.startTick > first.batch.tick && binder(outcome).phase2);
  assert.ok(binder(second).phase2);
  assert.equal(binder(second).attack.strikes[0].from - binder(second).attack.startTick, BINDER.seal.cue[1]);
  const end = binder(second).attack.startTick + BINDER.seal.cue[1] + 2 * BINDER.seal.stagger;
  const pair = sim.until(outcome => binder(outcome)?.attack?.pattern === 'descend');
  assert.equal(binder(pair).attack.startTick, end, 'second move opens right at the last deadline, no recovery or gap');
});

test('ring and cross shapes: annulus bounds and one contact at the cross intersection', () => {
  const queries = { lineOfSight: () => true, firstWallHit: () => ({ ok: true, hit: null }), canOccupy: () => true };
  const origin = { x: 500, y: 500 };
  const ring = impactContains({ kind: 'ring', inner: 3 * D, outer: 5 * D }, origin, 'boss', queries);
  const at = r => ({ x: origin.x + r * D, y: origin.y });
  assert.equal(ring(1, at(2.9)), false);
  assert.equal(ring(1, at(3)), true);
  assert.equal(ring(1, at(5)), true);
  assert.equal(ring(1, at(5.05)), false);
  const cross = impactContains({ kind: 'cross', direction: { x: 1, y: 0 }, length: 3 * D, width: 0.8 * D }, origin, 'boss', queries);
  assert.equal(cross(1, origin), true, 'the intersection belongs to the shape once');
  assert.equal(cross(1, { x: origin.x + 3 * D, y: origin.y }), true);
  assert.equal(cross(1, { x: origin.x, y: origin.y - 3 * D }), true);
  assert.equal(cross(1, { x: origin.x + 3.1 * D, y: origin.y }), false);
  assert.equal(cross(1, { x: origin.x + D, y: origin.y + D }), false);
  const wall = { ...queries, firstWallHit: (_from, to) => ({ ok: true, hit: to.x > origin.x ? { fraction: 0.5 } : null }) };
  assert.equal(impactContains({ kind: 'cross', direction: { x: 1, y: 0 }, length: 3 * D, width: 0.8 * D }, origin, 'boss', wall)(1, { x: origin.x + 2 * D, y: origin.y }), false,
    'an arm clipped by a wall stops at the wall');
});

test('witness search: Player standing in the wide ring escapes into the safe core < 3.2D, then leaves > 3.5D for beat 2', () => {
  const { queries, layout } = rig();
  const boss = layout.boss, toward = aimAt(layout.boss, layout.bossEntry), player = along(boss, toward, 4 * D);
  const ringHazard = { origin: boss, shape: { kind: 'ring', inner: BINDER.ring.inner, outer: BINDER.ring.outer } };
  const coreHazard = { origin: boss, shape: { kind: 'disk', radius: BINDER.ring.core } };
  assert.equal(BINDER.ring.inner, 3.2 * D);
  assert.equal(BINDER.ring.outer, 11 * D);
  assert.equal(hazardClearance(ringHazard, player), 0);
  const safe1 = binderWitness([ringHazard], boss, player, BINDER.ring.windup, queries);
  assert.ok(safe1 !== null);
  assert.ok(distance(safe1, boss) <= BINDER.ring.inner - BINDER.dodgeMargin + 1e-6);
  const safe2 = binderWitness([coreHazard], boss, safe1, BINDER.ring.coreAt, queries);
  assert.ok(safe2 !== null);
  assert.ok(distance(safe2, boss) >= BINDER.ring.core + BINDER.dodgeMargin - 1e-6);
  const disk = [{ origin: player, shape: { kind: 'disk', radius: 1.5 * D } }];
  assert.equal(binderWitness(disk, boss, player, 2, queries), null, 'no time to walk before the first hit');
});

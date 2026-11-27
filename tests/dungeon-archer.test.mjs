import assert from 'node:assert/strict';
import test from 'node:test';
import { DUNGEON_ARCHER as ARCHER } from '../.test-build/config/dungeonEncounters.js';
import { DUNGEON_REWARDS } from '../.test-build/config/dungeonResolution.js';
import { DungeonAuxSkills } from '../.test-build/dungeon/auxSkills.js';
import { DungeonEncounterProgress } from '../.test-build/dungeon/encounterProgress.js';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { D, distance } from '../.test-build/dungeon/geometry.js';
import { along, rayCircleFraction } from '../.test-build/dungeon/hitGeometry.js';
import { DungeonMainAttacks } from '../.test-build/dungeon/mainAttacks.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { rollDungeonStarter } from '../.test-build/dungeon/rewards.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats, resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import { aimAt } from '../.test-build/dungeon/wardenGeometry.js';
import { archerPose } from '../.test-build/dungeon/archerGeometry.js';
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
  const node = resolveDungeonNodeStats(definition.modifiers), combat = new DungeonPackCombat(encounter, queries, node, 'archer');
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

const archer = outcome => outcome.boss?.archer;
const windup = key => outcome => archer(outcome)?.phase === 'windup' && archer(outcome).attack.pattern === key;
const atTick = tick => outcome => outcome.batch.tick === tick;

function enter(sim) {
  sim.ready();
  const entry = sim.cross({ manualDirection: aimAt(sim.layout.gate, sim.layout.boss) });
  assert.equal(entry.snapshot.gate, 'engaged');
  return entry;
}

test('Archer is a registered profile and enters with the nail turn at the Player point', () => {
  const sim = rig();
  const entry = enter(sim);
  assert.equal(entry.boss.archer.profile, 'archer');
  assert.equal(entry.boss.profileRevision, ARCHER.revision);
  assert.equal(entry.boss.hp, ARCHER.hp);
  const cue = sim.until(windup('nail'));
  const { attack } = archer(cue);
  assert.equal(attack.commitTick - attack.startTick, ARCHER.nail.windup);
  assert.equal(attack.shape.kind, 'disk');
  assert.deepEqual(attack.origin, sim.player.point);
  assert.equal(archer(cue).nail, null);
  // Pulse and nail share the deadline C, even though the Player stood still and was hit.
  // Per P4-PT-03, Archer hops back after planting the nail (phase 'step' or 'recovery' if blocked).
  const placed = sim.until(atTick(attack.commitTick));
  assert.deepEqual(archer(placed).nail.point, attack.origin);
  assert.ok(archer(placed).phase === 'step' || archer(placed).phase === 'recovery');
  assert.equal(archer(placed).nail.castId, attack.attackId);
  const next = sim.until(outcome => archer(outcome)?.phase === 'windup');
  assert.ok(archer(next).attack.startTick >= attack.commitTick + ARCHER.nail.hold);
  assert.equal(archer(next).attack.pattern, 'lunge');
});

test('Sải mỏ snags the nail at the predicted fraction, opens hở chuông ×1.5 for base hits only, and recovers after hollow + gap', t => {
  const sim = rig();
  enter(sim);
  sim.until(windup('nail'));
  const lunge = sim.until(windup('lunge'));
  const { attack, nail } = { attack: archer(lunge).attack, nail: archer(lunge).nail };
  assert.equal(attack.commitTick - attack.startTick, ARCHER.lunge.windup);
  assert.equal(attack.shape.snag, true);
  const bossId = lunge.boss.bossSpawnId, origin = lunge.boss.point;
  const gap = distance(origin, nail.point);
  const travel = gap - ARCHER.lunge.snagRadius, steps = travel / ARCHER.lunge.stepLength;
  const J = attack.commitTick + Math.ceil(steps - 1e-9);
  let last = lunge;
  const hit = (tick, damage = 100) => {
    while (last.batch.tick < tick - 1) last = sim.step();
    last = sim.step({ emissions: [sim.impact(damage, [bossId])] });
    return last.batch.hits.find(h => h.target === bossId);
  };
  assert.equal(hit(J - 1).damage, 100);
  const inside = hit(J);
  assert.equal(inside.damage, 150);
  while (last.batch.tick < J + 1) last = sim.step();
  const snagged = last;
  assert.equal(archer(snagged).nail, null);
  assert.ok(archer(snagged).hollow && Math.floor(archer(snagged).hollow.from) === J - 1);
  assert.equal(archer(snagged).unlocked, false);
  assert.equal(hit(J + 119).damage, 150);
  assert.equal(hit(J + 120).damage, 100);
  const next = sim.until(outcome => archer(outcome)?.phase === 'windup');
  assert.ok(archer(next).attack.startTick >= J + ARCHER.lunge.snagRecovery + ARCHER.gap);
  // Stationary Player is right beside the snagged Archer (<=2.4D), so Archer opens with Quét cánh bật lùi!
  assert.equal(archer(next).attack.pattern, 'wing');
  t.diagnostic(JSON.stringify({ J, seed: 808 }));
});

test('terminal cleanup drops the nail, hollow state and wave queue under the token', () => {
  const sim = rig();
  enter(sim);
  const placed = sim.until(outcome => archer(outcome)?.nail);
  assert.ok(archer(placed).nail);
  sim.combat.discardBoss(placed.batch.tick + 1);
  const snapshot = sim.combat.bossSnapshot();
  assert.equal(snapshot.terminal.outcome, 'discarded');
  assert.equal(snapshot.archer.nail, null);
  assert.equal(snapshot.archer.hollow, null);
  assert.equal(snapshot.archer.attack, null);
  assert.deepEqual(snapshot.queue, []);
});

test('75% threshold enqueues one wave after the batch and waits for the beat to end', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('nail'));
  const hp = cue.boss.maxHP;
  const hit = sim.step({ emissions: [sim.impact(hp * 0.3, [cue.boss.bossSpawnId])] });
  assert.deepEqual(hit.boss.queue, [75]);
  assert.equal(hit.boss.cue, null);
  assert.equal(sim.step().boss.queue.length, 1);
});

test('pose geometry: lunge needs a threat, the wall/nail order, wing flank choice with pivot, and cord needs a nail', () => {
  const { layout, queries } = rig();
  const boss = layout.boss, toward = aimAt(layout.boss, layout.bossEntry);
  const at = distanceInD => along(boss, toward, distanceInD * D);
  const ctx = (nail, facing = toward) => ({ area: 1, nail, facing, queries });
  assert.equal(archerPose('cord', boss, at(4), ctx(null)), null);
  const far = archerPose('lunge', boss, at(5.9), ctx(null));
  assert.equal(far, null, 'beyond the 5D reach with no nail on the axis is WAIT');
  const snag = archerPose('lunge', boss, at(5.9), ctx(at(3)));
  assert.ok(snag?.shape.snag);
  assert.ok(Math.abs(snag.shape.reach - 2.4 * D) < 1e-6);
  const wing = archerPose('wing', boss, at(2), ctx(null));
  assert.equal(wing?.shape.kind, 'cone');
  assert.equal(wing.pivot, true, 'a Player straight ahead of the facing is outside the flank cone, so the foot pivots');
  assert.equal(archerPose('wing', boss, at(1), ctx(null)), null, 'inside 1.5D is not a wing pose');
  const cord = archerPose('cord', boss, at(2), ctx(at(4)));
  assert.equal(cord?.shape.kind, 'beam');
});


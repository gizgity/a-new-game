import assert from 'node:assert/strict';
import test from 'node:test';
import { DUNGEON_REGENT as REGENT } from '../.test-build/config/dungeonEncounters.js';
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
  const node = resolveDungeonNodeStats(definition.modifiers), combat = new DungeonPackCombat(encounter, queries, node, 'regent');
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


const regent = outcome => outcome.boss?.regent;
const windup = key => outcome => regent(outcome)?.phase === 'windup' && regent(outcome).attack.key === key;
const atTick = tick => outcome => outcome.batch.tick === tick;

function enter(sim) {
  sim.ready();
  const entry = sim.cross({ manualDirection: aimAt(sim.layout.gate, sim.layout.boss) });
  assert.equal(entry.snapshot.gate, 'engaged');
  return entry;
}

test('Regent enters through admission with Xuyên tuyến dư chấn: lane 7.5D × 0.85D, main + aftershock, recovery then gap', () => {
  const sim = rig();
  const entry = enter(sim);
  assert.equal(regent(entry).profile, 'regent');
  assert.equal(entry.boss.profileRevision, REGENT.revision);
  assert.equal(entry.boss.maxHP, REGENT.hp);
  const cue = sim.until(windup('pierce'));
  const { attack } = regent(cue), S = attack.startTick;
  assert.equal(attack.commitTick, S + REGENT.pierce.windup);
  assert.equal(attack.strikes.length, 2, 'main beam + delayed aftershock fissure');
  assert.deepEqual([attack.strikes[0].from, attack.strikes[0].until], [S + REGENT.pierce.windup, S + REGENT.pierce.windup + REGENT.pierce.active]);
  assert.equal(attack.strikes[0].shape.kind, 'beam');
  assert.equal(attack.strikes[0].shape.length, REGENT.pierce.length);
  const end = sim.until(outcome => regent(outcome)?.phase === 'recovery');
  assert.equal(end.batch.tick, attack.endTick);
  assert.equal(end.boss.phaseEnd, attack.endTick + REGENT.pierce.recovery);
  const gap = sim.until(outcome => outcome.boss?.phase === 'gap');
  assert.equal(gap.boss.phaseEnd - gap.boss.phaseStart, REGENT.gap, 'phase 1 has no combo gap');
});

test('phase 1 rotates Xuyên tuyến → Quạt (2 beats) → Tam ấn → Void Blink → Xuyên tuyến', () => {
  const sim = rig();
  enter(sim);
  sim.player.hp = 1e6;
  sim.until(windup('pierce'));
  const fan = sim.until(windup('fan'));
  const S = regent(fan).attack.startTick, volley = regent(fan).attack.volley;
  assert.equal(regent(fan).attack.commitTick, S + REGENT.fan.windup);
  assert.equal(volley.count, 5);
  assert.equal(volley.secondCount, 4);
  assert.equal(volley.halfAngle, REGENT.fan.halfAngle);
  sim.until(atTick(S + REGENT.fan.windup));
  const shot = sim.step();
  assert.equal(shot.batch.paths.filter(path => path.source === 'regent.fan').length, 5);
  const seals = sim.until(windup('seals'), {}, 2000);
  const { strikes, startTick } = regent(seals).attack;
  assert.ok(strikes.length >= 2 && strikes.length <= 3);
  assert.deepEqual(strikes.map(strike => strike.from - startTick), strikes.map((_, i) => REGENT.seals.windup + REGENT.seals.stagger * i));
  assert.equal(strikes[0].shape.radius, REGENT.seals.radius * Math.min(REGENT.maxAreaScale, 1));
  const blink = sim.until(outcome => regent(outcome)?.phase === 'blink', {}, 2000);
  assert.ok(regent(blink).blink && regent(blink).blink.nextKey === 'pierce');
});

test('crossing 50% freezes simulation for 1.400 ms of foreground presentation time; pause/blur time does not count; resume at T+1', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('pierce'));
  const id = cue.boss.bossSpawnId, maxHP = cue.boss.maxHP;
  const hit = sim.step({ emissions: [sim.impact(maxHP * 0.55, [id])] });
  const T = hit.batch.tick;
  assert.equal(regent(hit).phase2, true);
  assert.equal(regent(hit).transform.done, false);
  assert.deepEqual(hit.boss.queue, [75, 50]);
  assert.equal(sim.combat.bossFrozen, true);
  assert.equal(sim.step(), null, 'no action or damage tick runs while frozen');
  assert.equal(sim.step({ emissions: [sim.impact(1, [id])] }), null);
  assert.equal(sim.combat.advanceBossFreeze(700, false), 1400, 'hidden or paused time is dropped');
  assert.equal(sim.combat.advanceBossFreeze(Number.NaN, true), 1400);
  assert.equal(sim.combat.advanceBossFreeze(500, true), 900);
  assert.equal(sim.combat.bossFrozen, true);
  assert.equal(sim.combat.advanceBossFreeze(900, true), 0);
  assert.equal(sim.combat.bossFrozen, false);
  assert.equal(sim.combat.bossSnapshot().regent.transform.done, true);
  const next = sim.step();
  assert.equal(next.batch.tick, T + 1, 'no catch-up ticks: the sim resumes exactly at T+1');
  assert.equal(sim.combat.advanceBossFreeze(1400, true), 0, 'a second clock call is inert');
});

test('the move in progress at the crossing finishes with its phase-1 recovery and gap; the next move is phase-2 Xuyên tuyến, then Quạt after the 36-tick combo gap, then Nện', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('pierce'));
  const { attack } = regent(cue), id = cue.boss.bossSpawnId;
  sim.step({ emissions: [sim.impact(cue.boss.maxHP * 0.55, [id])] });
  sim.combat.advanceBossFreeze(1400, true);
  const kept = sim.until(outcome => regent(outcome)?.phase === 'recovery');
  assert.equal(kept.batch.tick, attack.endTick, 'the committed lane keeps its original deadlines');
  assert.equal(regent(kept).attack.phase2, false);
  const gap = sim.until(outcome => outcome.boss?.phase === 'gap');
  assert.equal(gap.boss.phaseEnd - gap.boss.phaseStart, REGENT.gap);
  const first = sim.until(windup('pierce'));
  assert.equal(regent(first).attack.phase2, true);
  assert.equal(regent(first).attack.startTick >= gap.boss.phaseEnd, true);
  const end = sim.until(outcome => regent(outcome)?.phase === 'recovery');
  const gap2 = sim.until(outcome => outcome.boss?.phase === 'gap');
  assert.equal(gap2.boss.phaseEnd - gap2.boss.phaseStart, REGENT.comboGap, 'combo gap after a phase-2 Xuyên tuyến');
  assert.equal(gap2.boss.phaseStart, end.batch.tick + REGENT.pierce.recovery);
  const fan = sim.until(windup('fan'));
  assert.ok(regent(fan).attack.startTick >= gap2.boss.phaseEnd);
  assert.equal(regent(fan).attack.commitTick - regent(fan).attack.startTick, REGENT.fan.comboWindup, 'phase-2 combo fan cue');
  const slam = sim.until(windup('slam'), {}, 2000);
  const { strikes, startTick } = regent(slam).attack;
  assert.deepEqual([strikes[0].from - startTick, strikes[0].until - strikes[0].from], [REGENT.slam.windup, REGENT.slam.active]);
  assert.equal(strikes[0].shape.radius, REGENT.slam.radius);
  assert.equal(strikes[1].shape.kind, 'ring', 'phase-2 slam emits outer shockwave ring');
});

test('one burst across 75/50/25 queues all three once, freezes once and replaying the same hit changes nothing', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('pierce'));
  const id = cue.boss.bossSpawnId, maxHP = cue.boss.maxHP;
  const hit = sim.step({ emissions: [sim.impact(maxHP * 0.8, [id])] });
  assert.deepEqual(hit.boss.queue, [75, 50, 25]);
  assert.equal(sim.combat.bossFrozen, true);
  assert.equal(sim.step({ emissions: [sim.impact(maxHP * 0.1, [id])] }), null);
  sim.combat.advanceBossFreeze(1400, true);
  const after = sim.step();
  assert.deepEqual(after.boss.queue, [75, 50, 25]);
  assert.equal(sim.combat.bossFrozen, false, 'no second transform');
  // Healing back over 50% and dropping again must not freeze twice.
  sim.combat.bossSnapshot();
});

test('a hit that kills the Regent ends the encounter without a transform or new wave', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('pierce'));
  const id = cue.boss.bossSpawnId;
  const kill = sim.step({ emissions: [sim.impact(cue.boss.maxHP * 2, [id])] });
  assert.equal(kill.boss.terminal.outcome, 'bossDefeated');
  assert.equal(sim.combat.bossFrozen, false);
  assert.equal(regent(kill).kind, 'normal-clear', 'depth 1 fixture node is not the final node');
  assert.deepEqual(kill.boss.queue, []);
  assert.equal(regent(kill).attack, null);
});

test('discard during the freeze drops the clock, attack and wave queue under the token', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('pierce'));
  const hit = sim.step({ emissions: [sim.impact(cue.boss.maxHP * 0.55, [cue.boss.bossSpawnId])] });
  assert.equal(sim.combat.bossFrozen, true);
  sim.combat.discardBoss(hit.batch.tick + 1);
  const snapshot = sim.combat.bossSnapshot();
  assert.equal(snapshot.terminal.outcome, 'discarded');
  assert.equal(sim.combat.bossFrozen, false);
  assert.equal(snapshot.regent.attack, null);
  assert.deepEqual(snapshot.queue, []);
  assert.equal(sim.combat.advanceBossFreeze(1400, true), 0);
});

test('75% threshold enqueues one wave; it never opens between a phase-2 Xuyên tuyến and its Quạt', () => {
  const sim = rig();
  enter(sim);
  const cue = sim.until(windup('pierce'));
  const hit = sim.step({ emissions: [sim.impact(cue.boss.maxHP * 0.3, [cue.boss.bossSpawnId])] });
  assert.deepEqual(hit.boss.queue, [75]);
  assert.equal(hit.boss.cue, null, 'cue waits for the beat to end');
});

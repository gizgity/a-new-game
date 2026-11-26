import assert from 'node:assert/strict';
import test from 'node:test';
import { createDungeonEncounter } from '../.test-build/dungeon/encounters.js';
import { DungeonEncounterProgress } from '../.test-build/dungeon/encounterProgress.js';
import { D } from '../.test-build/dungeon/geometry.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { rollDungeonStarter, triggerDungeonReward } from '../.test-build/dungeon/rewards.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
  ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
const world = await generateWorld(identity, []);
assert.ok(world.ok);
const heroId = -1;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≈ ${expected}`);
const trace = (t, data) => t.diagnostic(JSON.stringify({ ticket: 'DR-P2-CODE-04', ...data }));
const row = (id, killWeight, eliteUnits, role = 'grunt', rarity = 'white') => ({ id, killWeight, eliteUnits, role, rarity, zone: 'dungeon' });
const delta = (from, to) => ({ x: to.x - from.x, y: to.y - from.y });
const status = ({ tick, killed, earnedElite, charge, draftPending, gate, phase }) => ({ tick, killed, earnedElite, charge, draftPending, gate, phase });

function setup({ rows, charge, mods = [], trigger, rewardSeed = 42 } = {}) {
  const definition = rows ? { ...world.definition, budget: { totalKill: 100, totalElite: 100 }, modifiers: mods } : world.definition;
  const session = new WorldSession(definition), binding = { identity, token: session.token };
  let sequence = 0, badProjection = false;
  const header = () => ({ ...binding, sequence: ++sequence });
  const nextCommand = () => badProjection ? { ...binding, sequence: 0 } : header();
  const created = rows ? { ok: true, encounter: { ...binding, actors: new Map(rows.map(actor => [actor.id, actor])),
    nextSpawnId: Math.max(...rows.map(actor => actor.id)) + 1 } } : createDungeonEncounter(session, binding);
  assert.ok(created.ok);
  const { encounter } = created;
  const run = { schemaVersion: 1, runId: 'p2-code04', rewardSeed,
    catalog: { actives: ['A1', 'A2', 'A5', 'A7'], supports: ['P4', 'P7', 'P8', 'P9'] } };
  const starter = rollDungeonStarter(run);
  assert.ok(starter.ok);
  const rewards = { runId: run.runId, nodeId: identity.nodeId, depth: identity.depth, build: starter.build, pending: null, receipts: {} };
  const progress = new DungeonEncounterProgress(session, encounter, run, rewards, heroId, nextCommand, trigger, charge);
  const kill = (tick, actor, more = {}) => ({ target: actor.id, role: actor.role, rarity: actor.rarity, zone: actor.zone, add: !!actor.add,
    owner: heroId, tick, killId: JSON.stringify([binding.token, actor.id]), source: 'A1', cast: 1, family: 'injected', ...more });
  const detonate = (tick, actor, more = {}) => ({ target: actor.id, token: binding.token, tick, zone: 'dungeon',
    owner: null, kind: 'selfDetonated', attackId: 2, ...more });
  const batch = (tick, extra = {}) => ({ token: binding.token, tick, hits: [], kills: [], selfDetonations: [], playerAlive: true, ...extra });
  const step = (tick, extra, prepare) => progress.consume(binding, batch(tick, extra), prepare);
  const claimCommand = () => {
    const { pending, build } = progress.snapshot().rewards;
    return { ...pending, token: binding.token, window: 'draft', selectedId: pending.offers[0], expectedBuildRev: build.buildRev };
  };
  const claimDraft = () => {
    const command = claimCommand();
    assert.ok(progress.openDraft(header()).ok);
    const claim = progress.claim(header(), command);
    assert.ok(claim.ok && claim.changed);
    assert.ok(progress.closeDraft(header()).ok);
    return claim;
  };
  const cross = () => {
    const { approach, bossEntry } = session.definition.layout;
    const held = progress.move(approach, delta(approach, bossEntry));
    assert.equal(held.zone, 'dungeon');
    assert.ok(session.queries.canOccupy(held.point, 16, 'dungeon'));
    assert.equal(session.insideBoss(held.point), false);
    return held;
  };
  return { session, progress, encounter, binding, header, run, rewards, kill, detonate, batch, step, claimCommand, claimDraft, cross,
    rejectProjection() { badProjection = true; } };
}

test('E03a: exact 45/75 thresholds, draft dismiss, stale commands, claim and resume', t => {
  const rows = [row(1, 74, 44), row(2, 1, 1), row(3, 1, 1)];
  const sim = setup({ rows, charge: 0 });
  const { progress, header } = sim;
  const below = sim.step(0, { kills: [sim.kill(0, rows[0])] });
  assert.deepEqual(status(below.snapshot), { tick: 0, killed: 74, earnedElite: 44, charge: 4, draftPending: false, gate: 'locked', phase: 'dungeon' });
  const both = sim.step(1, { kills: [sim.kill(1, rows[1])] });
  const pending = both.snapshot.rewards.pending;
  assert.ok(pending);
  assert.equal(both.snapshot.gate, 'locked');
  assert.equal(both.snapshot.playing, true);
  assert.equal(sim.session.eligible, true);
  const command = sim.claimCommand();
  assert.equal(progress.claim(header(), command).reason, 'wrong-window');
  assert.ok(progress.openDraft(header()).ok);
  assert.equal(sim.step(2).reason, 'NOT_PLAYING');
  assert.ok(progress.closeDraft(header()).ok);
  assert.deepEqual(progress.snapshot().rewards.pending, pending);
  const above = sim.step(2, { kills: [sim.kill(2, rows[2])] });
  assert.equal(above.snapshot.killed, 76);
  assert.equal(above.snapshot.earnedElite, 46);
  assert.equal(above.snapshot.gate, 'locked');
  assert.deepEqual(above.snapshot.rewards.pending, pending);
  assert.ok(progress.openDraft(header()).ok);
  assert.equal(progress.claim(header(), { ...command, expectedBuildRev: 3 }).reason, 'stale-revision');
  const receiptHeader = header();
  const claim = progress.claim(receiptHeader, command);
  assert.ok(claim.ok && claim.changed);
  assert.equal(progress.snapshot().playing, false);
  assert.equal(sim.session.gate, 'locked');
  assert.ok(progress.closeDraft(header()).ok);
  assert.equal(sim.session.gate, 'open');
  assert.deepEqual(progress.claim(receiptHeader, command).receipt, claim.receipt);
  assert.equal(progress.claim(header(), { ...command, selectedId: pending.offers[1] }).reason, 'already-claimed');
  assert.equal(progress.snapshot().rewards.build.buildRev, 1);
  trace(t, { case: 'thresholds', seed: 808, injectedRoster: true, below: status(below.snapshot), at: status(both.snapshot),
    above: status(above.snapshot), offers: pending.offers, receipt: claim.receipt, resume: status(progress.snapshot()) });
});

test('E03b: draft preempts an already staged gate crossing; the door rearms after retreat', t => {
  const rows = [row(1, 75, 44), row(2, 1, 1)];
  const sim = setup({ rows });
  assert.equal(sim.step(0, { kills: [sim.kill(0, rows[0])] }).snapshot.gate, 'open');
  const held = sim.cross();
  let prepared = 0;
  const prepare = input => { prepared++; assert.equal(input.bossSpawnId, 3); return true; };
  const blocked = sim.step(1, { kills: [sim.kill(1, rows[1])] }, prepare);
  assert.equal(blocked.entry, null);
  assert.equal(blocked.snapshot.gate, 'locked');
  assert.equal(prepared, 0);
  assert.deepEqual(blocked.position, held.point);
  sim.claimDraft();
  const { bossEntry, approach, boss } = sim.session.definition.layout;
  sim.progress.move(held.point, delta(held.point, bossEntry));
  assert.equal(sim.step(2, {}, prepare).entry, null);
  assert.equal(prepared, 0);
  const gap = Math.hypot(boss.x - approach.x, boss.y - approach.y);
  const retreat = { x: (approach.x - boss.x) / gap * 2 * D, y: (approach.y - boss.y) / gap * 2 * D };
  const returned = sim.progress.move(approach, retreat);
  assert.ok(sim.session.queries.canOccupy(returned.point, 16, 'dungeon'));
  assert.ok(sim.step(3).ok);
  sim.cross();
  const entry = sim.step(4, {}, prepare);
  assert.deepEqual(entry.entry, { position: bossEntry, bossSpawnId: 3 });
  assert.equal(sim.session.gate, 'engaged');
  assert.equal(prepared, 1);
  trace(t, { case: 'draftAtDoor', seed: 808, injectedRoster: true, held: held.point, blocked: status(blocked.snapshot),
    entered: status(entry.snapshot), maskVersion: sim.session.queries.maskVersion, bossSpawnId: entry.entry.bossSpawnId });
});

test('E03c: failed mid trigger preserves ledger, holds gate and retries the same reward input', t => {
  const rows = [row(1, 75, 45, 'archer', 'blue')];
  const attempts = [];
  const sim = setup({ rows, charge: 0, trigger(run, state, event) {
    attempts.push([run.runId, run.rewardSeed, run.catalog, state.build.buildRev, event.nodeId]);
    if (attempts.length < 3) return { ok: false, reason: attempts.length === 1 ? 'empty-pool' : 'other-pending', state };
    return triggerDungeonReward(run, state, event);
  } });
  const failed = sim.step(0, { kills: [sim.kill(0, rows[0])] });
  assert.equal(failed.snapshot.rewards.pending, null);
  assert.equal(failed.snapshot.draftError, 'empty-pool');
  assert.equal(failed.snapshot.draftPending, true);
  assert.equal(failed.snapshot.charge, 8);
  assert.equal(failed.snapshot.killed, 75);
  assert.equal(failed.snapshot.gate, 'locked');
  assert.ok(sim.step(1).ok);
  assert.equal(attempts.length, 1);
  assert.equal(sim.progress.retryMid(sim.header()).reason, 'other-pending');
  assert.ok(sim.progress.retryMid(sim.header()).ok);
  assert.equal(sim.progress.retryMid(sim.header()).reason, 'NO_MID_RETRY');
  assert.deepEqual(attempts, Array(3).fill(attempts[0]));
  const pending = sim.progress.snapshot().rewards.pending;
  assert.deepEqual(pending.offers, triggerDungeonReward(sim.run, sim.rewards, { ...pending, kind: 'mid' }).pending.offers);
  assert.equal(sim.progress.snapshot().charge, 8);
  trace(t, { case: 'draftRetry', seed: 808, injectedRoster: true, failed: status(failed.snapshot), attempts, offers: pending.offers });
});

test('E05: replay/invalid sources grant nothing, Volatile has no charge, adds use registry and cap', t => {
  const rows = [row(1, 1, 0), row(2, 1, 0), row(3, 1, 0), row(4, 1, 0, 'volatile'), row(5, 3, 1, 'volatile', 'blue'),
    row(6, 1, 0, 'volatile'), row(7, 70, 44, 'bulwark', 'amber'), row(8, 1, 0)];
  const mods = [{ id: 'B08', numerator: 8, denominator: 1, depth: 7 }, { id: 'D10', numerator: 12, denominator: 1, depth: 7 }];
  const sim = setup({ rows, mods, charge: 0 });
  const whites = rows.slice(0, 3).map((actor, index) => sim.kill(0, actor, { source: ['A1', 'A6', 'A8'][index] }));
  const first = sim.step(0, { kills: [...whites, whites[0], sim.kill(0, rows[7], { owner: 2 }), sim.kill(0, rows[7], { source: 'cleanup' }),
    sim.kill(0, rows[7], { zone: 'boss' }), sim.kill(0, rows[7], { add: true })], selfDetonations: [sim.detonate(0, rows[7])] });
  near(first.snapshot.charge, 11.52);
  assert.equal(first.snapshot.killed, 3);
  const both = sim.step(1, { kills: [sim.kill(1, rows[4])], selfDetonations: [sim.detonate(1, rows[3]), sim.detonate(1, rows[4]),
    sim.detonate(1, rows[3]), sim.detonate(1, rows[5], { token: 'old' })] });
  assert.equal(both.snapshot.killed, 7);
  assert.equal(both.snapshot.earnedElite, 1);
  near(both.snapshot.charge, 11.52);
  const sameTick = sim.step(2, { kills: [sim.kill(2, rows[3]), sim.kill(2, rows[5])], selfDetonations: [sim.detonate(2, rows[5])],
    hits: [{ target: 6, owner: heroId, tick: 2, fraction: 0.5, hpBefore: 1, hpAfter: 0 }] });
  assert.equal(sameTick.snapshot.killed, 8);
  near(sameTick.chargeEarned, 3.84);
  const oldHeader = { ...sim.binding, identity: { ...identity, nodeId: 'old' } };
  assert.equal(sim.progress.consume(oldHeader, sim.batch(3)).reason, 'WRONG_SESSION');
  assert.equal(sim.step(3, { token: 'old' }).reason, 'WRONG_SESSION');
  assert.equal(sim.step(2).reason, 'REPLAY');
  const nearDoor = sim.step(3, { kills: [sim.kill(3, rows[6], { rarity: 'white' })] });
  near(nearDoor.chargeEarned, 19.2);
  sim.claimDraft();
  sim.cross();
  const entry = sim.step(4, {}, () => true);
  const add = { id: entry.entry.bossSpawnId + 1, zone: 'boss', role: 'grunt', rarity: 'white', add: true };
  assert.equal(sim.progress.registerBossAdds(oldHeader, [add.id]), false);
  assert.equal(sim.progress.registerBossAdds(sim.binding, [add.id]), true);
  assert.equal(sim.progress.registerBossAdds(sim.binding, [add.id]), false);
  const bossBatch = sim.step(5, { kills: [sim.kill(5, add), sim.kill(5, add), sim.kill(5, rows[7])] });
  near(bossBatch.chargeEarned, 3.84);
  assert.equal(bossBatch.snapshot.killed, nearDoor.snapshot.killed);
  assert.equal(bossBatch.snapshot.earnedElite, nearDoor.snapshot.earnedElite);
  const capped = setup({ rows, charge: 99 });
  assert.equal(capped.step(0, { kills: [capped.kill(0, rows[0])] }).snapshot.charge, 100);
  trace(t, { case: 'chargeAndTerminals', seed: 808, injectedRoster: true, charges: [first, both, sameTick, nearDoor, bossBatch].map(out => out.snapshot.charge),
    addedCharge: bossBatch.chargeEarned, final: status(bossBatch.snapshot), cap: capped.progress.snapshot().charge });
});

test('E06: rejected entry, defeat at the door and Boss/Player simultaneous death', t => {
  const rows = [row(1, 75, 44), row(2, 1, 1)];
  const rejected = setup({ rows });
  rejected.step(0, { kills: [rejected.kill(0, rows[0])] });
  const held = rejected.cross();
  const rejectedEntry = rejected.step(1, {}, () => { throw new Error('boss staging failed'); });
  assert.equal(rejectedEntry.entryError, 'ENTRY_REJECTED');
  assert.equal(rejectedEntry.snapshot.gate, 'open');
  assert.deepEqual(rejectedEntry.position, held.point);

  const paused = setup({ rows });
  paused.step(0, { kills: [paused.kill(0, rows[0])] });
  paused.cross();
  assert.ok(paused.progress.setPlaying(false).ok);
  assert.equal(paused.step(1).reason, 'NOT_PLAYING');
  assert.ok(paused.progress.setPlaying(true).ok);
  assert.equal(paused.step(1, {}, () => assert.fail('stale crossing after pause')).entry, null);

  const doorDeath = setup({ rows, charge: 0 });
  doorDeath.step(0, { kills: [doorDeath.kill(0, rows[0])] });
  doorDeath.cross();
  const died = doorDeath.step(1, { playerAlive: false, kills: [doorDeath.kill(1, rows[1])] }, () => assert.fail('must not prepare'));
  assert.deepEqual(status(died.snapshot), { tick: 1, killed: 75, earnedElite: 44, charge: 4, draftPending: false, gate: 'locked', phase: 'defeat' });
  assert.equal(died.entry, null);
  assert.equal(died.verdict, null);

  const verdicts = [];
  for (const alive of [true, false]) {
    const sim = setup({ rows });
    sim.step(0, { kills: [sim.kill(0, rows[0])] });
    sim.cross();
    const opened = sim.step(1, {}, () => true);
    const boss = { id: opened.entry.bossSpawnId, zone: 'boss', role: 'boss', rarity: null };
    const settled = sim.step(2, { playerAlive: alive, kills: [sim.kill(2, boss)] });
    assert.equal(settled.snapshot.phase, alive ? 'bossDefeated' : 'defeat');
    assert.equal(settled.snapshot.gate, 'engaged');
    assert.equal(settled.verdict?.bossSpawnId, alive ? boss.id : undefined);
    assert.equal(settled.chargeEarned, 0);
    assert.equal(sim.step(3).reason, 'NOT_PLAYING');
    verdicts.push({ alive, snapshot: status(settled.snapshot), verdict: settled.verdict });
  }
  trace(t, { case: 'entryAndDefeat', seed: 808, injectedRoster: true, rejection: rejectedEntry.entryError,
    doorDeath: status(died.snapshot), verdicts });
});

test('P2 freezes publication on missing/gapped batches and invalid K-W projection', t => {
  const rows = [row(1, 75, 44), row(2, 1, 1)];
  const invalid = setup({ rows, charge: 0 });
  invalid.step(0, { kills: [invalid.kill(0, rows[0])] });
  invalid.cross();
  invalid.rejectProjection();
  assert.equal(invalid.step(1, { kills: [invalid.kill(1, rows[1])] }, () => assert.fail('must not prepare')).reason, 'STALE_SEQUENCE');
  assert.deepEqual(status(invalid.progress.snapshot()), { tick: 0, killed: 75, earnedElite: 44, charge: 4, draftPending: false, gate: 'open', phase: 'fault' });
  assert.equal(invalid.session.playing, false);
  const missing = setup({ rows });
  assert.equal(missing.progress.consume(missing.binding, null).reason, 'MISSING_BATCH');
  const gap = setup({ rows });
  assert.equal(gap.step(1, { kills: [gap.kill(1, rows[0])] }).reason, 'BATCH_TICK_GAP');
  assert.equal(gap.progress.snapshot().killed, 0);
  assert.equal(gap.progress.snapshot().tick, -1);
  trace(t, { case: 'invalidPublication', seed: 808, injectedRoster: true, invalidProjection: status(invalid.progress.snapshot()),
    errors: [invalid, missing, gap].map(sim => sim.progress.snapshot().error) });
});

test('seed 808 clears both K-W main-route thresholds with live K-A kills and Volatile terminals', t => {
  const sim = setup();
  const { progress, session, encounter, binding } = sim;
  const mainRegions = new Set(world.definition.layout.regions.filter(region => region.kind === 'main').map(region => region.id));
  const mainIds = [...encounter.packs.values()].filter(pack => mainRegions.has(pack.homeRegionId)).flatMap(pack => pack.memberIds);
  const members = mainIds.map(id => encounter.actors.get(id));
  const volatiles = members.filter(actor => actor.role === 'volatile');
  const hero = { id: heroId, side: 'player', role: 'player', zone: 'dungeon', point: world.definition.layout.entry, radius: 16, hp: 100 };
  const combat = new DungeonPackCombat(encounter, session.queries, resolveDungeonNodeStats([]));
  const cast = combat.resolver.nextCast();
  const batch = combat.step({ token: binding.token, tick: 0, playing: true, player: hero,
    emissions: [{ kind: 'impact', cast, emission: 0, owner: heroId, side: 'player', source: 'A1', origin: hero.point, zone: 'dungeon',
      damage: 1e6, shape: { kind: 'direct', targets: members.filter(actor => actor.role !== 'volatile').map(actor => actor.id) } }] });
  assert.ok(batch.kills.length > 500);
  const before = progress.consume(binding, batch);
  assert.ok(before.ok);
  const detonation = sim.step(1, { selfDetonations: volatiles.map(actor => sim.detonate(1, actor)) });
  const { mainKill, mainElite, totalKill, totalElite } = world.definition.budget;
  assert.equal(detonation.snapshot.killed, mainKill);
  assert.equal(detonation.snapshot.earnedElite, mainElite);
  assert.equal(detonation.snapshot.gate, 'locked');
  const offers = progress.snapshot().rewards.pending.offers;
  sim.claimDraft();
  assert.equal(sim.session.gate, 'open');
  const fresh = setup();
  assert.equal(fresh.progress.consume(binding, batch).reason, 'WRONG_SESSION');
  assert.equal(fresh.progress.snapshot().killed, 0);
  assert.equal(fresh.progress.snapshot().rewards.pending, null);
  trace(t, { case: 'seed808Main', seed: 808, digest: world.digest, injected: ['direct lethal A1 contact for route members', 'Volatile terminals'],
    mainKill, mainElite, totalKill, totalElite, playerKills: batch.kills.length, selfDetonations: volatiles.length,
    before: status(before.snapshot), after: status(detonation.snapshot), offers, claimed: status(progress.snapshot()) });
});

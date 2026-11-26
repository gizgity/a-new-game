import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonAuxSkills } from '../.test-build/dungeon/auxSkills.js';
import { DungeonEncounterProgress } from '../.test-build/dungeon/encounterProgress.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { rollDungeonStarter } from '../.test-build/dungeon/rewards.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats, resolveDungeonSkill } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const identity = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth: 1,
  ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' };
const world = await generateWorld(identity, []);
assert.ok(world.ok);
const east = { x: 1, y: 0 };
const zero = { x: 0, y: 0 };
const heroId = -1;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≈ ${expected}`);
const trace = (t, data) => t.diagnostic(JSON.stringify({ ticket: 'DR-P2-CODE-05', seed: 808, ...data }));
const values = ({ snapshot, flaskOutcome }) => ({ tick: snapshot.tick, hp: snapshot.hp, ...snapshot.flask, outcome: flaskOutcome });

function fixture({ hp = 20, charge, mods = [], thresholdEnemy = false } = {}) {
  const session = new WorldSession({ ...world.definition, modifiers: mods });
  const binding = { identity, token: session.token };
  const { queries, definition: { layout, budget } } = session;
  const actors = new Map(), packs = new Map();
  if (thresholdEnemy) {
    const spawn = layout.entry;
    actors.set(1, { id: 1, side: 'enemy', role: 'grunt', rarity: 'white', zone: 'dungeon', leader: true,
      point: spawn, spawn, home: spawn, radius: 14, packId: 'p000', hp: 20, maxHP: 20, damage: 5, moveSpeed: 100,
      killWeight: Math.ceil(budget.totalKill * 0.75), eliteUnits: 0 });
    packs.set('p000', { memberIds: [1], affixes: { leader: [], escorts: null } });
  }
  const encounter = { ...binding, actors, packs, nextSpawnId: actors.size + 1 };
  const run = { schemaVersion: 1, runId: 'p2-code05', rewardSeed: 42,
    catalog: { actives: ['A1', 'A2', 'A5', 'A7'], supports: ['P4', 'P7', 'P8', 'P9'] } };
  const starter = rollDungeonStarter(run);
  assert.ok(starter.ok);
  const rewards = { runId: run.runId, nodeId: identity.nodeId, depth: 1, build: starter.build, pending: null, receipts: {} };
  let commandSequence = 0, inputSequence = 0;
  const progress = new DungeonEncounterProgress(session, encounter, run, rewards, heroId,
    () => ({ ...binding, sequence: ++commandSequence }), undefined, charge);
  const node = resolveDungeonNodeStats(mods), combat = new DungeonPackCombat(encounter, queries, node), auxiliary = new DungeonAuxSkills();
  const hero = { id: heroId, role: 'player', side: 'player', zone: 'dungeon', radius: 16, hp, point: layout.entry };
  const main = resolveDungeonSkill('A1', 1, [], node), ward = resolveDungeonSkill('A7', 1, [], node, node.maxHP);
  const loadout = { main: main.timing, aux: [ward.timing, null] };
  const worldInput = () => ({ playing: session.playing, alive: hero.hp > 0, player: hero.point, zone: hero.zone, facing: east,
    visible: { x: 0, y: 0, width: 6000, height: 6000 }, targets: combat.ai.actionTargets(), queries,
    move: () => ({ point: hero.point, zone: hero.zone }) });
  const makeFrame = input => ({ token: binding.token, sequence: ++inputSequence, move: zero, mainHeld: false, manualDirection: null,
    auto: false, aux: [], dash: false, flask: false, ...input });
  const action = (input, worldOverride) => progress.stepActions(combat, hero, makeFrame(input), { ...worldInput(), ...worldOverride }, loadout);
  const hit = (damage, side = 'enemy', target = heroId, origin = hero.point) => ({ cast: combat.resolver.nextCast(), emission: 0, kind: 'impact',
    source: side === 'player' ? 'A1' : 'fixture-hostile', side, owner: side === 'player' ? heroId : 80, zone: hero.zone, origin, damage,
    shape: { kind: 'direct', targets: [target] } });
  function step(input, { emissions = [], worldOverride, prepareBoss, bossActors } = {}) {
    const actions = action(input, worldOverride);
    if (!actions) return null;
    const hpBeforeDamage = hero.hp;
    const effects = [...emissions, ...auxiliary.step(actions, [ward, null], heroId, worldInput())];
    let batch;
    if (bossActors) {
      batch = { ...combat.resolver.step({ token: binding.token, playing: session.playing, tick: actions.tick, queries, emissions: effects,
        actors: new Map([[heroId, hero], ...bossActors.map(actor => [actor.id, actor])]),
        playerProtection: { owner: heroId, dash: actions.protection } }), selfDetonations: [] };
    } else {
      batch = combat.step({ token: binding.token, tick: actions.tick, playing: session.playing, player: hero, protection: actions.protection, emissions: effects });
    }
    assert.ok(batch);
    const outcome = progress.consume(binding, batch, prepareBoss);
    assert.ok(outcome.ok, outcome.reason);
    if (outcome.entry) {
      hero.point = outcome.entry.position;
      hero.zone = 'boss';
      combat.isolateDungeon(binding.token);
    }
    return { ...outcome, actions, batch, hpBeforeDamage };
  }
  return { session, binding, hero, combat, progress, loadout, worldInput, action, hit, step, makeFrame };
}

test('E04a/b: 100→60→20, pause freezes HoT and reuse, refresh replaces the previous tick contribution', t => {
  const sim = fixture();
  for (let tick = 0; tick < 100; tick++) sim.step();
  const first = sim.step({ flask: true });
  assert.deepEqual(values(first), { tick: 100, hp: 55, charge: 60, reuseReadyTick: 130,
    hot: { startTick: 101, endTick: 340, healPerTick: 1 / 12 }, outcome: 'used' });
  for (let tick = 101; tick <= 120; tick++) sim.step();
  const paused = sim.progress.snapshot();
  near(paused.hp, 55 + 20 / 12);
  assert.ok(sim.progress.setPlaying(false).ok);
  for (let i = 0; i < 60; i++) assert.equal(sim.step({ flask: true }), null);
  assert.deepEqual(sim.progress.snapshot().flask, paused.flask);
  assert.equal(sim.hero.hp, paused.hp);
  assert.equal(sim.progress.snapshot().tick, 120);
  assert.ok(sim.progress.setPlaying(true).ok);
  for (let tick = 121; tick < 129; tick++) sim.step();
  const early = sim.step({ flask: true });
  assert.equal(early.flaskOutcome, 'reuse');
  near(early.snapshot.hp, 55 + 29 / 12);
  assert.deepEqual(early.snapshot.flask, first.snapshot.flask);
  const refreshed = sim.step({ flask: true });
  assert.equal(refreshed.flaskOutcome, 'used');
  near(refreshed.snapshot.hp, 90 + 29 / 12);
  assert.deepEqual(refreshed.snapshot.flask, { charge: 20, reuseReadyTick: 160, hot: { startTick: 131, endTick: 370, healPerTick: 1 / 12 } });
  for (let tick = 131; tick < 221; tick++) assert.ok(sim.step().snapshot.flask.hot);
  const full = sim.step();
  assert.equal(full.snapshot.hp, 100);
  assert.equal(full.snapshot.flask.hot, null);
  trace(t, { case: 'timeline', rows: [first, early, refreshed, full].map(values), paused: values({ snapshot: paused, flaskOutcome: null }) });
});

test('E04c: full before contact, replacement cancels the old HoT, and duration includes the last tick', t => {
  const healed = fixture({ hp: 80, charge: 40 });
  const first = healed.step({ flask: true }, { emissions: [healed.hit(25)] });
  assert.equal(first.hpBeforeDamage, 100);
  assert.equal(first.snapshot.hp, 75);
  assert.equal(first.snapshot.flask.hot, null);
  assert.equal(first.snapshot.flask.charge, 0);
  assert.equal(healed.step({ flask: true }).flaskOutcome, 'reuse');

  const full = fixture({ hp: 100, charge: 40 });
  const refused = full.step({ flask: true }, { emissions: [full.hit(25)] });
  assert.equal(refused.flaskOutcome, 'full');
  assert.equal(refused.snapshot.hp, 75);
  assert.deepEqual(refused.snapshot.flask, { charge: 40, reuseReadyTick: 0, hot: null });

  const replacing = fixture({ hp: 55 });
  assert.ok(replacing.step({ flask: true }).snapshot.flask.hot);
  for (let i = 1; i < 30; i++) replacing.step();
  const replaced = replacing.step({ flask: true }, { emissions: [replacing.hit(25)] });
  assert.equal(replaced.hpBeforeDamage, 100);
  assert.equal(replaced.snapshot.flask.hot, null);
  assert.equal(replacing.step().snapshot.hp, 75);

  const expiring = fixture({ hp: 1 });
  expiring.step({ flask: true });
  let penultimate;
  for (let tick = 1; tick <= 239; tick++) penultimate = expiring.step();
  assert.ok(penultimate.snapshot.flask.hot);
  near(penultimate.snapshot.hp, 56 - 1 / 12);
  const expired = expiring.step();
  near(expired.snapshot.hp, 56);
  assert.equal(expired.snapshot.flask.hot, null);
  assert.equal(expiring.step().snapshot.hp, expired.snapshot.hp);
  trace(t, { case: 'fullAndExpiry', rows: [first, refused, replaced, penultimate, expired].map(values) });
});

test('E04d: flask precedes Ward and Dash without interrupting main windup', t => {
  const rows = [];
  for (const dash of [false, true]) {
    const sim = fixture({ charge: 40 });
    const outcome = sim.step({ flask: true, dash, aux: [{ slot: 0, id: 'A7', point: null }] }, { emissions: [sim.hit(64)] });
    assert.equal(outcome.hpBeforeDamage, 55);
    assert.equal(outcome.snapshot.hp, dash ? 55 : 21);
    assert.equal(outcome.snapshot.flask.charge, 0);
    assert.ok(outcome.snapshot.flask.hot);
    assert.equal(outcome.actions.events.some(event => event.type === 'commit' && event.id === 'A7'), !dash);
    assert.equal(outcome.batch.hits[0]?.absorbed, dash ? undefined : 30);
    assert.equal(outcome.batch.blocks[0]?.reason, dash ? 'perfectDash' : undefined);
    rows.push({ dash, beforeDamage: outcome.hpBeforeDamage, ...values(outcome), hit: outcome.batch.hits[0], block: outcome.batch.blocks[0] });
  }
  const main = fixture();
  const start = main.step({ flask: true, mainHeld: true, manualDirection: east });
  const cast = start.actions.events.find(event => event.type === 'start').cast;
  for (let tick = 1; tick < 6; tick++) main.step();
  assert.ok(main.step().actions.events.some(event => event.type === 'commit' && event.cast === cast));
  trace(t, { case: 'wardDashMain', rows, main: { cast, startTick: 0, commitTick: 6 } });
});

test('E05: K-A scalars retain decimals, and new add charge cannot fund a flask until the next tick', t => {
  const mods = [['B05', 25], ['B07', 6], ['D09', 10], ['B08', 8], ['D10', 12]].map(([id, numerator]) => ({ id, numerator, denominator: 1, depth: 7 }));
  const scaled = fixture({ charge: 40, mods });
  const potion = scaled.step({ flask: true });
  assert.equal(potion.snapshot.maxHP, 125);
  near(potion.snapshot.hp, 62);
  near(potion.snapshot.flask.hot.healPerTick, 0.1);

  const sim = fixture({ charge: 35, thresholdEnemy: true });
  const opened = sim.step({}, { emissions: [sim.hit(100, 'player', 1)] });
  assert.equal(opened.snapshot.charge, 39);
  const { approach, bossEntry } = sim.session.definition.layout;
  const intoDoor = { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y };
  sim.hero.point = approach;
  const entry = sim.step({}, { worldOverride: { move() {
    const move = sim.progress.move(approach, intoDoor);
    sim.hero.point = move.point;
    return move;
  } }, prepareBoss: () => true });
  assert.equal(entry.snapshot.charge, 39);
  const id = entry.entry.bossSpawnId + 1;
  assert.ok(sim.progress.registerBossAdds(sim.binding, [id]));
  const add = { id, role: 'grunt', zone: 'boss', side: 'enemy', rarity: 'white', hp: 5, add: true, point: bossEntry, radius: 14 };
  const tried = sim.step({ flask: true }, { bossActors: [add], emissions: [sim.hit(20, 'player', id)] });
  assert.equal(tried.flaskOutcome, 'low-charge');
  assert.equal(tried.snapshot.charge, 43);
  assert.equal(tried.snapshot.hp, 20);
  const used = sim.step({ flask: true }, { bossActors: [add] });
  assert.equal(used.snapshot.charge, 3);
  assert.equal(used.snapshot.hp, 55);
  assert.equal(used.snapshot.killed, tried.snapshot.killed);
  trace(t, { case: 'scalarsAndAdd', syntheticModifierVector: true, modifier: values(potion), rows: [opened, tried, used].map(values), addId: id });
});

test('E06a: gate crossing preserves current HP, remaining HoT, Ward and reuse deadline', t => {
  const sim = fixture({ charge: 73, thresholdEnemy: true });
  const first = sim.step({ flask: true, aux: [{ slot: 0, id: 'A7', point: null }] }, { emissions: [sim.hit(100, 'player', 1)] });
  assert.equal(first.snapshot.charge, 37);
  assert.equal(first.snapshot.gate, 'open');
  const ward = sim.combat.resolver.wardFor(heroId);
  const { approach, bossEntry } = sim.session.definition.layout;
  sim.hero.point = approach;
  const entered = sim.step({}, { worldOverride: { move() {
    const move = sim.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
    sim.hero.point = move.point;
    return move;
  } }, prepareBoss: () => true });
  assert.deepEqual(entered.entry.position, bossEntry);
  assert.equal(entered.snapshot.flask.charge, 37);
  assert.equal(entered.snapshot.flask.reuseReadyTick, 30);
  assert.deepEqual(entered.snapshot.flask.hot, first.snapshot.flask.hot);
  near(entered.snapshot.hp, 55 + 1 / 12);
  assert.deepEqual(sim.combat.resolver.wardFor(heroId), ward);
  trace(t, { case: 'gateCarry', rows: [first, entered].map(values), ward, maskVersion: sim.session.queries.maskVersion });
});

test('A duplicate or stale input cannot spend, and defeat clears healing before reset', t => {
  const sim = fixture();
  const frame = sim.makeFrame({ flask: true });
  assert.equal(sim.progress.stepActions(sim.combat, sim.hero, { ...frame, token: 'old' }, sim.worldInput(), sim.loadout), null);
  assert.equal(sim.hero.hp, 20);
  const first = sim.step({ flask: true });
  assert.equal(sim.progress.stepActions(sim.combat, sim.hero, frame, sim.worldInput(), sim.loadout), null);
  assert.equal(sim.progress.snapshot().flask.charge, 60);
  const died = sim.step({}, { emissions: [sim.hit(100)] });
  assert.equal(died.snapshot.hp, 0);
  assert.equal(died.snapshot.phase, 'defeat');
  assert.equal(died.snapshot.flask.hot, null);
  assert.equal(sim.step({ flask: true }), null);
  const fresh = fixture({ hp: 100 });
  assert.equal(fresh.progress.stepActions(fresh.combat, fresh.hero, frame, fresh.worldInput(), fresh.loadout), null);
  assert.deepEqual(fresh.progress.snapshot().flask, { charge: 100, reuseReadyTick: 0, hot: null });
  assert.equal(fresh.progress.snapshot().hp, 100);
  trace(t, { case: 'resetAndDefeat', rows: [first, died].map(values), reset: fresh.progress.snapshot().flask });
});

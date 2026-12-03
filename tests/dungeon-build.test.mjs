import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonActions } from '../.test-build/dungeon/actions.js';
import { DungeonAuxSkills } from '../.test-build/dungeon/auxSkills.js';
import { editDungeonBuild, supportCopyLevel, supportSalvageShards } from '../.test-build/dungeon/build.js';
import { DungeonDamageResolver } from '../.test-build/dungeon/damageResolver.js';
import { resolveDungeonSkill, resolveDungeonSlotStats } from '../.test-build/dungeon/skillStats.js';

const prepare = { token: 'session-1', runId: 'run-1', nodeId: null, window: 'prepare' };
const draft = { ...prepare, nodeId: 'n1', window: 'draft' };
const postBoss = { ...draft, window: 'postBoss' };
const socket = (slotId, socketIndex = 0) => ({ slotId, socketIndex });
const copy = (copyId, supportId, location = 'bag') => ({ copyId, supportId, location });
const slots = (main = 'A1', sub1 = 'A5', sub2 = null) => [
  { slotId: 'main', activeId: main, level: 1 },
  { slotId: 'sub1', activeId: sub1, level: 1 },
  { slotId: 'sub2', activeId: sub2, level: 1 },
];
const snapshot = (fields = {}) => ({ buildRev: 0, ownedActives: ['A1', 'A5', 'A7'], copies: [], slots: slots(), shards: 0, ...fields });
const equip = (slotId, activeId) => ({ kind: 'equip', slotId, activeId });
const move = (copyId, from, to) => ({ kind: 'move', copyId, from, to });
const upgrade = (slotId = 'main') => ({ kind: 'upgrade', slotId });
const salvage = copyId => ({ kind: 'salvage', copyId });
const command = (build, context, request) => ({ ...context, expectedBuildRev: build.buildRev, ...request });
const edit = (build, context, request) => editDungeonBuild(build, context, command(build, context, request));
function next(build, context, request) {
  const result = edit(build, context, request);
  assert.equal(result.ok, true);
  assert.equal(result.changed, true);
  assert.equal(result.build.buildRev, build.buildRev + 1);
  return result.build;
}
function rejected(result, before, reason) {
  assert.equal(result.ok, false);
  assert.equal(result.reason, reason);
  assert.equal(result.build, before);
}
function noop(result, before) {
  assert.equal(result.ok, true);
  assert.equal(result.changed, false);
  assert.equal(result.build, before);
}
function trace(name, data) {
  if (process.env.DUNGEON_BUILD_TRACE === '1') console.log('BUILD_TRACE ' + JSON.stringify({ name, data }));
}

test('Preparation salvage consumes a bag copy once; stale retry and active or equipped salvage hold state', () => {
  const before = snapshot({ copies: [copy('c1', 'P4', socket('main')), copy('c2', 'P4')] });
  const original = structuredClone(before);
  const request = command(before, prepare, salvage('c2'));
  rejected(edit(before, prepare, salvage('c1')), before, 'copy-equipped');
  rejected(edit(before, prepare, salvage('A1')), before, 'not-owned');
  const result = editDungeonBuild(before, prepare, request);
  const after = result.build;
  assert.equal(result.ok, true);
  assert.equal(after.shards, 2);
  assert.deepEqual(after.copies.map(copy => copy.copyId), ['c1']);
  rejected(editDungeonBuild(after, prepare, request), after, 'stale-revision');
  rejected(edit(after, prepare, salvage('c2')), after, 'not-owned');
  const raised = next(after, prepare, upgrade());
  assert.equal(raised.slots[0].level, 2);
  assert.equal(raised.shards, 0);
  rejected(edit(raised, prepare, upgrade('sub2')), raised, 'empty-slot');
  assert.deepEqual(before, original);
  trace('Prepare salvage', { before, request, after, refreshedRetry: 'not-owned', staleRetry: 'stale-revision', raised });
});

test('The session owner gates combat and ordinary pause; upgrades spend 2/4/6/8 with the correct revision', () => {
  const before = snapshot({ shards: 20 });
  const request = command(before, draft, upgrade());
  const combatOrPause = { ...draft, window: null };
  rejected(editDungeonBuild(before, combatOrPause, request), before, 'wrong-window');
  rejected(editDungeonBuild(before, postBoss, request), before, 'wrong-window');
  for (const wrongIdentity of [{ token: 'old' }, { runId: 'old-run' }, { nodeId: 'n2' }]) {
    rejected(editDungeonBuild(before, draft, { ...request, ...wrongIdentity }), before, 'wrong-session');
  }

  const steps = [];
  let build = before;
  for (const [level, shards] of [[2, 18], [3, 14], [4, 8], [5, 0]]) {
    build = next(build, draft, upgrade());
    assert.deepEqual([build.slots[0].level, build.shards], [level, shards]);
    steps.push({ level, shards, buildRev: build.buildRev });
  }
  rejected(edit(build, draft, upgrade()), build, 'max-level');
  const short = { ...next(before, draft, upgrade()), shards: 3 };
  rejected(edit(short, draft, upgrade()), short, 'insufficient-shards');
  trace('Upgrade gates and costs', { inCombat: 'wrong-window', steps, rejectedAtMax: 'max-level', short: [2, 3] });
});

test('Equip keeps compatible sockets, returns incompatible copies to the bag and validates active ownership and role', () => {
  const before = snapshot({ ownedActives: ['A1', 'A2', 'A5', 'A7'],
    copies: [copy('keep', 'P7', socket('main', 2)), copy('return', 'P4', socket('main', 1))] });
  rejected(edit(before, prepare, equip('main', 'A3')), before, 'not-owned');
  rejected(edit(before, prepare, equip('main', 'A5')), before, 'wrong-role');
  rejected(edit(before, prepare, equip('sub1', 'A2')), before, 'wrong-role');
  rejected(edit(before, prepare, equip('sub3', 'A5')), before, 'invalid-slot');
  noop(edit(before, prepare, equip('main', 'A1')), before);
  const changed = next(before, prepare, equip('main', 'A2'));
  assert.equal(changed.slots[0].activeId, 'A2');
  assert.deepEqual(changed.copies, [copy('keep', 'P7', socket('main', 2)), copy('return', 'P4')]);
  assert.equal(changed.ownedActives, before.ownedActives);
  const movedToEmpty = next(before, prepare, equip('sub2', 'A5'));
  assert.deepEqual(movedToEmpty.slots.map(slot => slot.activeId), ['A1', null, 'A5']);
  trace('Equip compatible sockets and active uniqueness', { before, changed, movedToEmpty });
});

test('Replacing a support commits both relocations in one revision and rejects invalid replacements intact', () => {
  const from = socket('sub1'), to = socket('main');
  const before = snapshot({ copies: [copy('old', 'P4', to), copy('new', 'P9', from), copy('wrong', 'P1')] });
  const replace = { ...move('new', from, to), replaceCopyId: 'old' };
  const request = command(before, draft, replace);
  rejected(edit(before, draft, { ...replace, replaceCopyId: 'missing' }), before, 'occupied');
  rejected(edit(before, draft, { ...move('wrong', 'bag', to), replaceCopyId: 'old' }), before, 'incompatible');
  const after = next(before, draft, replace);
  assert.deepEqual(after.copies, [copy('old', 'P4'), copy('new', 'P9', to), copy('wrong', 'P1')]);
  rejected(editDungeonBuild(after, draft, request), after, 'stale-revision');
  assert.deepEqual(before.copies, [copy('old', 'P4', to), copy('new', 'P9', from), copy('wrong', 'P1')]);
});

test('Post-Boss support moves preserve copy identity, enforce capacities and allow the same type in different slots', () => {
  const before = snapshot({ copies: [copy('c5', 'P9', socket('main')), copy('c6', 'P9', socket('sub1')), copy('c7', 'P7'), copy('c8', 'P4')] });
  const failures = [
    [move('missing', 'bag', socket('main', 1)), 'not-owned'],
    [move('c5', 'bag', socket('sub1')), 'wrong-location'],
    [move('c5', socket('main'), socket('sub1')), 'occupied'],
    [move('c5', socket('main'), socket('sub1', 1)), 'duplicate-type'],
    [move('c7', 'bag', socket('sub1', 1)), 'incompatible'],
    [move('c7', 'bag', socket('main', 3)), 'invalid-socket'],
    [move('c8', 'bag', socket('sub1', 2)), 'invalid-socket'],
    [move('c8', 'bag', socket('main', -1)), 'invalid-socket'],
    [move('c8', 'bag', socket('main', 0.5)), 'invalid-socket'],
    [move('c8', 'bag', socket('sub2')), 'empty-slot'],
  ];
  for (const [request, reason] of failures) rejected(edit(before, postBoss, request), before, reason);
  noop(edit(before, postBoss, move('c5', socket('main'), socket('main'))), before);
  noop(edit(before, postBoss, move('c7', 'bag', 'bag')), before);
  const detached = next(before, postBoss, move('c6', socket('sub1'), 'bag'));
  const destination = socket('sub1', 1);
  const moved = next(detached, postBoss, move('c5', socket('main'), destination));
  destination.slotId = 'main';
  assert.deepEqual(moved.copies.slice(0, 2), [copy('c5', 'P9', socket('sub1', 1)), copy('c6', 'P9')]);
  assert.equal(moved.shards, 0);
  const relocated = next(moved, postBoss, move('c5', socket('sub1', 1), socket('sub1')));
  assert.deepEqual(relocated.copies[0], copy('c5', 'P9', socket('sub1')));
  trace('Post-Boss move validation', { before, failureReasons: failures.map(([, reason]) => reason), detached, moved, relocated });
});

test('Checkpoint edit stages a serializable candidate; failure keeps live build and retry spends only after publish', async () => {
  const initial = snapshot({ shards: 2 });
  let current = initial;
  let durable = JSON.stringify(initial);
  const request = command(current, postBoss, upgrade());
  async function ownerAttempt(write) {
    const candidate = editDungeonBuild(current, postBoss, request);
    if (candidate.ok && candidate.changed) {
      await write(JSON.stringify(candidate.build));
      current = candidate.build;
    }
    return candidate;
  }
  await assert.rejects(ownerAttempt(async () => { throw new Error('checkpoint test failure'); }), /checkpoint test failure/);
  assert.equal(current, initial);
  assert.deepEqual(JSON.parse(durable), initial);
  const committed = await ownerAttempt(async serialized => { durable = serialized; });
  assert.equal(committed.ok, true);
  assert.deepEqual(current, JSON.parse(durable));
  assert.deepEqual([current.shards, current.buildRev, current.slots[0].level], [0, 1, 2]);
  let retryWrites = 0;
  const duplicate = await ownerAttempt(async () => { retryWrites++; });
  rejected(duplicate, current, 'stale-revision');
  assert.equal(retryWrites, 0);
  trace('Checkpoint owner adapter in memory', { initial, after: current, rejectedRetry: duplicate.reason, retryWrites });
});

const position = { x: 100, y: 100 };
const zero = { x: 0, y: 0 };
const queries = { maskVersion: 0, canOccupy: () => true, lineOfSight: () => true };

function combatFixture(build) {
  const clock = new DungeonActions(draft.token), auxiliary = new DungeonAuxSkills(), resolver = new DungeonDamageResolver(draft.token);
  const player = { id: 0, side: 'player', role: 'player', zone: 'dungeon', point: position, hp: 41, radius: 16 };
  const actors = new Map([[0, player]]);
  let sequence = 0;
  return { clock, resolver, player,
    step(playing, aux = [], nextBuild = build) {
      const [main, ...stats] = nextBuild.slots.map(slot => slot.activeId && resolveDungeonSkill(slot.activeId, slot.level,
        nextBuild.copies.filter(copy => copy.location !== 'bag' && copy.location.slotId === slot.slotId).map(copy => copy.supportId)));
      const world = { playing, alive: true, zone: 'dungeon', player: position, facing: { x: 1, y: 0 }, queries,
        visible: { x: 0, y: 0, width: 500, height: 500 }, targets: [], move: () => ({ point: position, zone: 'dungeon' }) };
      const action = clock.step({ token: draft.token, sequence: ++sequence, move: zero, mainHeld: false, manualDirection: null,
        auto: false, aux, dash: false, flask: false }, world, { main: main.timing, aux: stats.map(stats => stats?.timing ?? null) });
      if (!action) return null;
      const emissions = auxiliary.step(action, stats, player.id, world);
      const batch = resolver.step({ token: draft.token, tick: action.tick, playing, actors, queries, emissions });
      return { action, batch, emissions };
    },
  };
}

test('Draft swap keeps the physical slot levels, both live cooldowns and the Ward committed by the old build', () => {
  const before = snapshot({ slots: slots('A1', 'A5', 'A7').map(slot => slot.slotId === 'sub1' ? { ...slot, level: 3 } : slot),
    copies: [copy('c3', 'P4', socket('sub1')), copy('c4', 'P9', socket('sub2'))] });
  const sim = combatFixture(before);
  sim.step(true, [{ slot: 0, id: 'A5', point: position }]);
  for (let tick = 1; tick <= 26; tick++) sim.step(true);
  sim.step(true, [{ slot: 1, id: 'A7', point: null }]);
  const clockBefore = sim.clock.snapshot(), ward = sim.resolver.wardFor(0);
  assert.equal(clockBefore.auxReady[0], 435);
  assert.ok(Math.abs(clockBefore.auxReady[1] - 891) < 1e-8);
  assert.ok(Math.abs(clockBefore.cooldownRemaining[1] - 408 / 420) < 1e-8);
  assert.equal(clockBefore.cooldownRemaining[2], 1);
  assert.equal(ward.capacity, 37.5);
  assert.equal(sim.step(false), null);
  const after = next(before, draft, equip('sub1', 'A7'));
  const revived = JSON.parse(JSON.stringify(after));
  assert.deepEqual(revived.slots.slice(1), [
    { slotId: 'sub1', activeId: 'A7', level: 3 }, { slotId: 'sub2', activeId: 'A5', level: 1 },
  ]);
  assert.deepEqual(revived.copies, [copy('c3', 'P4'), copy('c4', 'P9', socket('sub2'))]);
  assert.deepEqual(sim.clock.snapshot(), clockBefore);
  assert.deepEqual(sim.resolver.wardFor(0), ward);
  const replay = sim.step(true, [{ slot: 0, id: 'A7', point: null }, { slot: 1, id: 'A5', point: position }], revived);
  assert.deepEqual(replay.action.events.map(event => event.reason), ['cooldown', 'cooldown']);
  assert.deepEqual(replay.emissions, []);
  assert.deepEqual(sim.clock.snapshot().auxReady, clockBefore.auxReady);
  const [ , first, second] = sim.clock.snapshot().cooldownRemaining;
  assert.ok(Math.abs(first - 407 / 420) < 1e-8);
  assert.ok(Math.abs(second - 863 / 864) < 1e-8);
  assert.deepEqual(sim.resolver.wardFor(0), ward);
  assert.equal(sim.player.hp, 41);
  trace('Draft swap with real clock and Ward', { before, after, pausedTick: clockBefore.tick, auxReady: clockBefore.auxReady, ward,
    resumed: replay.action, hp: sim.player.hp });
});

test('Changing the active of a paused windup cancels before commit without touching cooldown', () => {
  const before = snapshot({ slots: slots('A1', 'A5', 'A7') });
  const sim = combatFixture(before);
  sim.step(true, [{ slot: 0, id: 'A5', point: position }]);
  for (let tick = 1; tick <= 10; tick++) sim.step(true);
  assert.equal(sim.step(false), null);
  const after = next(before, draft, equip('sub1', 'A7'));
  const resumed = sim.step(true, [], after);
  assert.deepEqual(resumed.action.events, [{ type: 'cancel', cast: 1, reason: 'equip' }]);
  assert.deepEqual(resumed.emissions, []);
  assert.deepEqual(sim.clock.snapshot().auxReady, [0, 0]);
  trace('Paused windup cancels on changed active', { resumed: resumed.action, cooldowns: sim.clock.snapshot().auxReady });
});

test('M2: upgradeSupport scales Lv1..5 with [1,2,4,6] costs, anti-exploit salvage refund, and P1..P9 stat/echo scaling', () => {
  const upgradeSupport = copyId => ({ kind: 'upgradeSupport', copyId });
  const cMain = copy('c-p5', 'P5', socket('main', 0));
  const cBag = copy('c-p1', 'P1', 'bag');
  let b = snapshot({
    ownedActives: ['A1', 'A2', 'A5', 'A7'],
    slots: slots('A1', 'A5', 'A7'),
    copies: [cMain, cBag],
    shards: 20,
  });

  // Legacy copies without explicit level default cleanly to Lv1
  assert.equal(supportCopyLevel(cMain), 1);

  // Upgrade equipped P5 from Lv1 -> Lv5 costs 1 + 2 + 4 + 6 = 13 shards
  for (const [expectedLv, cost] of [[2, 1], [3, 2], [4, 4], [5, 6]]) {
    const beforeShards = b.shards;
    b = next(b, prepare, upgradeSupport('c-p5'));
    assert.equal(b.shards, beforeShards - cost);
    assert.equal(b.copies[0].level, expectedLv);
  }
  rejected(edit(b, prepare, upgradeSupport('c-p5')), b, 'max-level');
  rejected(edit(b, prepare, upgradeSupport('missing')), b, 'not-owned');

  // Verify P5 Lv5 scales echoDamage (0.40 -> 0.65) and lowers rate penalty (-0.20 -> -0.08)
  const lv1Stats = resolveDungeonSkill('A1', 1, [{ supportId: 'P5', level: 1 }]);
  const lv5Stats = resolveDungeonSlotStats(b, 'main', undefined);
  assert.equal(lv1Stats.echoDamage, 0.40);
  assert.equal(lv5Stats.echoDamage, 0.65);
  assert.ok(lv5Stats.interval < lv1Stats.interval);

  // Verify P1 Lv1..Lv5 upgrades projectiles (+2 -> +3 at Lv4) and lowers damage penalty (-40% -> -22%)
  const p1Lv1 = resolveDungeonSkill('A2', 1, [{ supportId: 'P1', level: 1 }]);
  const p1Lv4 = resolveDungeonSkill('A2', 1, [{ supportId: 'P1', level: 4 }]);
  const p1Lv5 = resolveDungeonSkill('A2', 1, [{ supportId: 'P1', level: 5 }]);
  assert.equal(p1Lv1.volley.count, 3);
  assert.equal(p1Lv4.volley.count, 4);
  assert.ok(p1Lv5.damage > p1Lv4.damage && p1Lv4.damage > p1Lv1.damage);

  // Upgrade bag copy to Lv3 (costs 1 + 2 = 3), then salvage -> refund 4 shards (anti-exploit net <= Lv1 salvage 2)
  b = next(b, prepare, upgradeSupport('c-p1')); // Lv2 (-1 -> 6)
  b = next(b, prepare, upgradeSupport('c-p1')); // Lv3 (-2 -> 4)
  assert.equal(b.shards, 4);
  const salvaged = next(b, prepare, salvage('c-p1'));
  assert.equal(salvaged.shards, 4 + 4);
  assert.equal(salvaged.copies.length, 1);

  // Exhaustive anti-exploit check: salvage(L) - invested(L) <= salvage(1) for all L in 1..5
  const investedByLevel = [0, 1, 3, 7, 13];
  for (let lvl = 1; lvl <= 5; lvl++) {
    const refund = supportSalvageShards(lvl);
    assert.ok(refund - investedByLevel[lvl - 1] <= supportSalvageShards(1), `exploit at Lv${lvl}`);
  }
});

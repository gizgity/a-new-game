import assert from 'node:assert/strict';
import test from 'node:test';
import { DungeonActions, groundPoint } from '../.test-build/dungeon/actions.js';
import { DungeonActionInput, safeDirectPoint } from '../.test-build/dungeon/actionInput.js';
import { DUNGEON_AUX, DUNGEON_MAIN } from '../.test-build/config/dungeonActions.js';
import { D } from '../.test-build/dungeon/geometry.js';

const origin = { x: 0, y: 0 };
const east = { x: 1, y: 0 };
const south = { x: 0, y: 1 };
const p = (x, y = 0) => ({ x: x * D, y: y * D });
const rect = { ...p(-8, -8), width: 16 * D, height: 16 * D };
const aux = (slot, id, point = null) => ({ slot, id, point });
const foe = (id, point, overrides = {}) => ({ id, point, zone: 'dungeon', alive: true, active: true, ...overrides });
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} ≈ ${b}`);

test('P3 pauses on confirmed focus loss or a hidden tab, not an in-page blur', async () => {
  const browserWindow = new EventTarget();
  let focused = true;
  const page = Object.assign(new EventTarget(), { hasFocus: () => focused, hidden: false });
  globalThis.window = browserWindow;
  globalThis.document = page;
  let pauses = 0;
  const input = new DungeonActionInput({ root: new EventTarget(), readAim: () => null,
    direct: () => true, touchCancel: () => false, pause: () => { pauses++; }, clearBuffer: () => {} });
  try {
    input.setPlaying(true);
    browserWindow.dispatchEvent(new Event('blur'));
    await Promise.resolve();
    assert.equal(pauses, 0);

    focused = false;
    browserWindow.dispatchEvent(new Event('blur'));
    await Promise.resolve();
    assert.equal(pauses, 1);

    focused = true;
    input.setPlaying(true);
    page.hidden = true;
    page.dispatchEvent(new Event('visibilitychange'));
    assert.equal(pauses, 2);
  } finally {
    input.destroy();
    delete globalThis.document;
    delete globalThis.window;
  }
});

function rig({ main = 'A2', slots = ['A5', 'A8'] } = {}) {
  const actions = new DungeonActions('p3');
  const loadout = {
    main: { id: main, ...DUNGEON_MAIN[main] },
    aux: slots.map(id => id && ({ id, ...DUNGEON_AUX[id] })),
  };
  const list = [];
  const world = {
    alive: true, playing: true, player: origin, zone: 'dungeon', facing: east, visible: rect, targets: [],
    queries: { maskVersion: 0, canOccupy: () => true, lineOfSight: () => true },
    move(delta) {
      const { x, y } = world.player;
      world.player = { x: x + delta.x, y: y + delta.y };
      return { point: world.player, zone: world.zone };
    },
  };
  let sequence = 0;
  function run(options = {}) {
    const frame = { token: 'p3', sequence: ++sequence, move: origin, mainHeld: false, manualDirection: null, auto: false, aux: [], dash: false, flask: false, ...options };
    const result = actions.step(frame, world, loadout);
    const events = result?.events ?? [];
    for (const event of events) list.push({ tick: result.tick, ...event });
    return events;
  }
  function until(tick, frame = {}) {
    while (actions.snapshot().tick < tick) run(frame);
  }
  return { actions, world, loadout, list, run, until };
}

test('T01 Dash wins before or on the commit tick and preserves a prior commit', () => {
  for (const dashTick of [14, 15, 16]) {
    const { actions, run, until, list } = rig();
    run({ aux: [aux(0, 'A5', p(2))] });
    until(dashTick - 1);
    const dash = run({ dash: true }).find(event => event.type === 'dash');
    assert.equal(dash.cancelPendingEchoes, true);
    until(27);
    assert.deepEqual(list.filter(event => event.type === 'commit').map(event => event.tick), dashTick === 16 ? [15] : []);
    assert.equal(actions.snapshot().auxReady[0], dashTick === 16 ? 435 : 0);
  }
});

test('T02 slot 1 wins the tie, Flask is independent, and an empty Dash cannot interrupt', () => {
  const simultaneous = { dash: true, flask: true, aux: [aux(1, 'A5', p(2)), aux(0, 'A7')] };
  for (const dash of [false, true]) {
    const { run } = rig({ slots: ['A7', 'A5'] });
    const events = run({ ...simultaneous, dash });
    assert.equal(events.filter(event => event.type === 'flask').length, 1);
    assert.deepEqual(events.filter(event => event.type === 'commit').map(event => event.id), dash ? [] : ['A7']);
  }
  const { actions, run, until } = rig({ slots: ['A7', 'A5'] });
  run({ dash: true });
  until(10);
  run({ dash: true });
  until(21);
  assert.equal(actions.snapshot().dashCharges, 0);
  assert.deepEqual(run(simultaneous).filter(event => event.type === 'commit').map(event => event.id), ['A7']);
  until(131);
  assert.equal(actions.snapshot().dashCharges, 0);
  until(132);
  assert.equal(actions.snapshot().dashCharges, 1);
  until(264);
  assert.equal(actions.snapshot().dashCharges, 2);
  assert.equal(actions.snapshot().dashRechargeAt, null);
});

test('an invalid slot 1 point leaves a valid slot 2 press eligible', () => {
  const { run, world } = rig({ slots: ['A5', 'A7'] });
  world.queries.canOccupy = () => false;
  const events = run({ aux: [aux(0, 'A5', p(3)), aux(1, 'A7')] });
  assert.ok(events.some(event => event.type === 'reject' && event.slot === 0 && event.reason === 'point'));
  assert.ok(events.some(event => event.type === 'commit' && event.id === 'A7'));
});

test('T03 stable tie, sticky, manual override, and live mask filtering', () => {
  const { actions, world, run, until, list } = rig();
  world.targets = [foe(9, p(0, 3)), foe(4, p(3)), foe(1, p(0.5), { active: false }),
    foe(2, p(1), { alive: false }), foe(3, p(2), { zone: 'boss' })];
  run({ auto: true });
  assert.equal(actions.snapshot().sticky, 4);
  world.targets[0].point = p(0, 2);
  until(23, { auto: true });
  run({ auto: true, mainHeld: true, manualDirection: south });
  until(47, { auto: true });
  assert.equal(actions.snapshot().sticky, 4);
  run({ auto: true });
  until(71, { auto: true });
  world.queries.lineOfSight = (_from, to) => to.x === 0;
  run({ auto: true });
  assert.equal(actions.snapshot().sticky, 9);
  assert.deepEqual(list.filter(event => event.type === 'start').map(({ tick, direction }) => ({ tick, direction })), [
    { tick: 0, direction: east }, { tick: 24, direction: south }, { tick: 48, direction: east }, { tick: 72, direction: south },
  ]);
});

test('T04 clamp at admission, revalidate at commit against the new mask and real player position', () => {
  const { actions, world, run, until } = rig();
  world.queries.lineOfSight = (_from, point) => point.x < 5 * D;
  assert.deepEqual(groundPoint(world, p(8), 6 * D, true), { point: p(6), valid: false });
  assert.equal(run({ aux: [aux(0, 'A5', p(8))] })[0].type, 'reject');
  world.queries.lineOfSight = () => true;
  assert.deepEqual(run({ aux: [aux(0, 'A5', p(8))] })[0].point, p(6));
  until(15);
  world.queries.maskVersion++;
  world.queries.lineOfSight = () => false;
  assert.equal(run()[0].reason, 'invalid-point');
  assert.equal(actions.snapshot().auxReady[0], 0);
  world.queries.lineOfSight = () => true;
  run({ aux: [aux(0, 'A5', p(8))] });
  until(31);
  assert.equal(run({ move: { x: -1, y: 0 } })[0].reason, 'invalid-point');
});

test('T06 pause freezes the cast, input from old sessions or reused sequence cannot advance it', () => {
  const { actions, world, run, until, list } = rig();
  run({ aux: [aux(0, 'A5', p(2))] });
  until(10);
  world.playing = false;
  for (let i = 0; i < 180; i++) run({ dash: true });
  assert.equal(actions.snapshot().tick, 10);
  world.playing = true;
  assert.deepEqual(run({ token: 'old', dash: true }), []);
  assert.deepEqual(run({ sequence: 2, dash: true }), []);
  until(15);
  assert.deepEqual(list.filter(event => event.type === 'commit').map(event => event.tick), [15]);
  assert.equal(actions.snapshot().auxReady[0], 435);
  world.alive = false;
  assert.deepEqual(run({ flask: true, dash: true }), []);
  world.alive = true;
  assert.deepEqual(run({ flask: true }), []);
  assert.equal(actions.snapshot().tick, 15);
});

test('T07 exact buffer cutoff, no cooldown queue, clear on pause, and keep unshifted point', () => {
  for (const entry of [22, 23, 'pause', 'cooldown', 'move']) {
    const { actions, loadout, world, run, until, list } = rig();
    const longAction = { ...loadout.aux[1], recovery: 0.25 };
    loadout.aux[1] = longAction;
    run({ aux: [aux(1, 'A8', p(1))] });
    const tick = entry === 22 ? 22 : 23;
    until(tick - 1);
    const auxRequest = entry === 'cooldown' ? aux(1, 'A8', p(2)) : aux(0, 'A5', p(6));
    run({ aux: [auxRequest] });
    assert.equal(actions.snapshot().buffered !== null, ![22, 'cooldown'].includes(entry));
    if (entry === 'pause') {
      world.playing = false;
      run();
      world.playing = true;
    }
    if (entry === 'move') run({ move: { x: -1, y: 0 } });
    until(45);
    assert.deepEqual(list.filter(event => event.id === 'A5').map(event => event.tick), entry === 23 ? [30, 45] : []);
  }
});

test('A1 to A3 keep admitted directions and main cadence across release, interrupt, and auto toggle', () => {
  for (const [main, hit, cadence] of [['A1', 6, 36], ['A2', 3, 24], ['A3', 5, 48]]) {
    const { actions, run, until, list } = rig({ main });
    assert.equal(actions.snapshot().cooldownRemaining[0], 0);
    run({ mainHeld: true, manualDirection: east });
    assert.equal(actions.snapshot().cooldownRemaining[0], 1);
    run({ auto: true });
    until(hit);
    assert.equal(list.find(event => event.type === 'commit')?.tick, hit);
    assert.deepEqual(list.find(event => event.type === 'commit')?.direction, east);
    until(cadence - 1, { mainHeld: true, manualDirection: south });
    close(actions.snapshot().cooldownRemaining[0], 1 / cadence);
    run({ mainHeld: true, manualDirection: south });
    run({ dash: true });
    assert.equal(actions.snapshot().mainReady, cadence * 2);
    assert.deepEqual(list.filter(event => event.type === 'start').map(event => event.tick), [0, cadence]);
    until(cadence * 2);
    assert.equal(actions.snapshot().cooldownRemaining[0], 0);
  }
});

test('A4 waits one full pulse, requires standing still, ramps damage to MAX, cancels on move, and avoids rounded drift', () => {
  const { world, run, until, list } = rig({ main: 'A4' });
  const hold = { mainHeld: true, manualDirection: east };
  run(hold);
  until(8, hold);
  assert.deepEqual(list.filter(event => event.type === 'commit').map(event => event.tick), [8]);
  // Standing still keeps player at x = 0 and ramps damageScale up to MAX 1.8x
  until(14, hold);
  close(world.player.x, 0);
  const firstPulse = list.find(event => event.type === 'channelPulse' && event.tick === 14);
  assert.ok(firstPulse && firstPulse.damageScale > 1 && firstPulse.damageScale < 1.8);
  // Pressing move immediately cancels channeling and moves at full speed
  const moved = run({ ...hold, move: east });
  assert.equal(moved.some(e => e.type === 'cancel' && e.reason === 'move'), true);
  close(world.player.x, 120 / 60);
  // Standing still again restarts channel fresh
  run(hold);
  until(30, hold);
  assert.deepEqual(list.filter(event => event.type === 'channelPulse').map(event => event.tick), [14, 30]);
  // Holding through 2.4s (144 ticks) reaches MAX 1.8x and holds steady
  until(200, hold);
  const latePulses = list.filter(event => event.type === 'channelPulse' && event.tick >= 175);
  assert.ok(latePulses.length >= 2);
  for (const p of latePulses) {
    close(p.charge, 1);
    close(p.damageScale, 1.8);
  }
  const fractional = rig({ main: 'A4' });
  fractional.loadout.main.interval = 0.075;
  fractional.until(30, hold);
  assert.deepEqual(fractional.list.filter(event => event.type === 'channelPulse').map(event => event.tick), [13, 17, 22, 26]);
});

test('Dash uses movement before facing, protects on its own clock and has a separate feedback window', () => {
  const { actions, world, run, until } = rig();
  const start = run({ dash: true, move: south, mainHeld: true, manualDirection: east });
  assert.deepEqual(start, [{ type: 'dash', direction: south, cancelPendingEchoes: true }]);
  until(9);
  assert.equal(actions.snapshot().perfectWindow, true);
  until(10);
  assert.equal(actions.snapshot().perfectWindow, false);
  assert.equal(actions.snapshot().dashActive, true);
  until(11);
  assert.equal(actions.snapshot().dashActive, false);
  close(world.player.y, 920 * 0.18);
});

test('HUD blocks only direct input, including safe insets and actual button bounds', () => {
  const play = { x: 20, y: 10, width: 320, height: 420 }, safe = { x: 36, y: 30, width: 290, height: 390 };
  const hud = [{ x: 40, y: 37, width: 120, height: 44 }, { x: 180, y: 100, width: 0, height: 0 }];
  assert.equal(safeDirectPoint({ x: 50, y: 60 }, play, safe, hud), false);
  assert.equal(safeDirectPoint({ x: 21, y: 80 }, play, safe, hud), false);
  assert.equal(safeDirectPoint({ x: 180, y: 100 }, play, safe, hud), true);
});

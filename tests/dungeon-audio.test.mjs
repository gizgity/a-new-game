import assert from 'node:assert/strict';
import test from 'node:test';
import { AdaptiveMusic, MUSIC, musicLayers, musicState } from '../.test-build/AdaptiveMusic.js';
import {
  computeEffectiveMusicGain,
  computeEffectiveSfxGain,
  dungeonMusicState,
  DungeonMusicTracker,
} from '../.test-build/dungeon/dungeonMusic.js';
import { DungeonP2Audio } from '../.test-build/dungeon/p2Audio.js';
import { DungeonPackAI } from '../.test-build/dungeon/packAi.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';

const flushMicrotasks = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};

class MockParam {
  value = 1;
  events = [];
  setValueAtTime(v, t) {
    this.value = v;
    this.events.push(['set', v, t]);
  }
  setTargetAtTime(v, t) {
    this.value = v;
    this.events.push(['target', v, t]);
  }
  linearRampToValueAtTime(v, t) {
    this.value = v;
    this.events.push(['ramp', v, t]);
  }
  cancelScheduledValues() {
    this.events.push(['cancel']);
  }
  cancelAndHoldAtTime() {
    this.events.push(['hold']);
  }
}

class MockNode {
  gain = new MockParam();
  connections = [];
  disconnected = false;
  connect(dest) {
    this.connections.push(dest);
  }
  disconnect() {
    this.disconnected = true;
    this.connections.length = 0;
  }
}

class MockWaveShaper {
  curve = null;
  connections = [];
  connect(dest) {
    this.connections.push(dest);
  }
  disconnect() {
    this.connections.length = 0;
  }
}

class MockContext extends EventTarget {
  currentTime = 0;
  state = 'running';
  destination = new MockNode();
  sources = [];
  gains = [];
  closed = false;

  createGain() {
    const node = new MockNode();
    this.gains.push(node);
    return node;
  }

  createWaveShaper() {
    return new MockWaveShaper();
  }

  createBufferSource() {
    const src = new MockNode();
    src.buffer = null;
    src.loop = false;
    src.loopEnd = 0;
    src.onended = null;
    src.start = (when, offset = 0) => {
      src.startedAt = when;
      src.offset = offset;
    };
    src.stop = when => {
      src.stoppedAt = when;
    };
    this.sources.push(src);
    return src;
  }

  async resume() {
    this.state = 'running';
  }

  async close() {
    this.closed = true;
    this.state = 'closed';
  }

  async decodeAudioData() {
    return { length: 1085538, numberOfChannels: 1, duration: 1085538 / 44100 };
  }
}

function makeSnapshot(overrides = {}) {
  return {
    screen: 'inNode',
    inBossRoom: false,
    killProgress: 0,
    aggroCount: 0,
    blueLeaderAggro: false,
    amberLeaderAggro: false,
    bossProfile: null,
    bossHpRatio: null,
    regentPhase2: false,
    regentTransforming: false,
    bossDeathHold: false,
    ...overrides,
  };
}

function installAudioGlobals() {
  globalThis.document = Object.assign(new EventTarget(), { hidden: false });
  globalThis.AudioContext = MockContext;
  globalThis.fetch = async url => {
    if (String(url).endsWith('.json')) {
      return {
        ok: true,
        async json() {
          return {
            blade: [[0, 0.1], [0.1, 0.1], [0.2, 0.1]],
            hurt: [[0.3, 0.1], [0.4, 0.1], [0.5, 0.1]],
          };
        },
      };
    }
    return { ok: true, async arrayBuffer() { return new ArrayBuffer(16); } };
  };
}

async function playAdaptive(music, state) {
  music.update(state, false);
  await flushMicrotasks();
  music.update(state, false);
}

test('U-01: non-combat screens return silent and empty layers', () => {
  const nonCombatScreens = [
    'menu',
    'unlock',
    'tree',
    'prep',
    'postBossTree',
    'postBossPending',
    'abandoned',
    'corrupt',
  ];
  for (const screen of nonCombatScreens) {
    const state = dungeonMusicState(makeSnapshot({
      screen,
      inBossRoom: true,
      killProgress: 0.9,
      aggroCount: 30,
      amberLeaderAggro: true,
      bossProfile: 'regent',
      bossHpRatio: 0.1,
    }));
    assert.equal(state, 'silent', screen);
    assert.deepEqual(musicLayers(state), []);
  }
});

test('U-02 & U-03: explore tiers use kill/aggro/leader thresholds without Arena 5-minute clock', () => {
  assert.equal(
    dungeonMusicState(makeSnapshot({
      killProgress: 0.2,
      aggroCount: 5,
      blueLeaderAggro: false,
      amberLeaderAggro: false,
    })),
    'early',
  );
  assert.deepEqual(musicLayers('early'), ['arena-base']);

  for (const patch of [{ killProgress: 0.45 }, { aggroCount: 12 }, { blueLeaderAggro: true }]) {
    const state = dungeonMusicState(makeSnapshot({ killProgress: 0.2, aggroCount: 5, ...patch }));
    assert.equal(state, 'tension');
    assert.deepEqual(musicLayers(state), ['arena-base', 'tension']);
  }

  for (const patch of [{ killProgress: 0.75 }, { aggroCount: 24 }, { amberLeaderAggro: true }]) {
    const state = dungeonMusicState(makeSnapshot({ killProgress: 0.2, aggroCount: 5, ...patch }));
    assert.equal(state, 'anomaly');
    assert.deepEqual(musicLayers(state), ['arena-base', 'tension', 'anomaly']);
  }

  const tracker = new DungeonMusicTracker();
  assert.equal(tracker.update(makeSnapshot({ killProgress: 0.2, aggroCount: 5 }), 0), 'early');
  assert.equal(tracker.update(makeSnapshot({ killProgress: 0.2, aggroCount: 12 }), 0.5), 'tension');
  assert.equal(tracker.update(makeSnapshot({ killProgress: 0.75, aggroCount: 0 }), 1.0), 'anomaly');
});

test('U-04: asymmetric hysteresis holds de-escalation for 3.0s and resets on re-escalation or family change', () => {
  const tracker = new DungeonMusicTracker();
  const tension = makeSnapshot({ killProgress: 0.25, aggroCount: 14 });
  const low = makeSnapshot({ killProgress: 0.25, aggroCount: 9 });

  assert.equal(tracker.update(tension, 10), 'tension');

  // Drop below threshold for 2.5s (150 ticks @ 60Hz) -> stays tension.
  let t = 10;
  for (let i = 1; i <= 150; i++) {
    t += 1 / 60;
    assert.equal(tracker.update(low, t), 'tension');
  }

  // Spike back above threshold -> resets belowSinceSec.
  t += 1 / 60;
  assert.equal(tracker.update(makeSnapshot({ killProgress: 0.25, aggroCount: 13 }), t), 'tension');

  // Drop again: at tStart (0s) through tStart + 179/60 (< 3.0s) stays tension; at tStart + 180/60 (3.0s) drops to early.
  for (let i = 0; i < 180; i++) {
    t += 1 / 60;
    assert.equal(tracker.update(low, t), 'tension');
  }
  t += 1 / 60;
  assert.equal(tracker.update(low, t), 'early');

  // Anomaly -> early also obeys 3.0s hysteresis.
  assert.equal(tracker.update(makeSnapshot({ aggroCount: 25 }), 30), 'anomaly');
  assert.equal(tracker.update(low, 31), 'anomaly');
  assert.equal(tracker.update(low, 33.99), 'anomaly');
  assert.equal(tracker.update(low, 34.0), 'early');

  // Family changes (explore -> boss -> silent / victory / defeat) apply immediately.
  assert.equal(tracker.update(makeSnapshot({ aggroCount: 25 }), 40), 'anomaly');
  assert.equal(tracker.update(makeSnapshot({ inBossRoom: true, bossProfile: 'warden', bossHpRatio: 0.9 }), 40.05), 'boss');
  assert.equal(tracker.update(makeSnapshot({ screen: 'postBossPending' }), 40.1), 'silent');

  tracker.reset();
  assert.equal(tracker.state, 'silent');
});

test('U-05 & U-06: normal boss 35% threshold, Regent 1.4s transform freeze, phase 2, and bossDeathHold', async () => {
  for (const bossProfile of ['warden', 'archer', 'binder']) {
    assert.equal(
      dungeonMusicState(makeSnapshot({ inBossRoom: true, bossProfile, bossHpRatio: 0.6 })),
      'boss',
      bossProfile,
    );
    assert.equal(
      dungeonMusicState(makeSnapshot({ inBossRoom: true, bossProfile, bossHpRatio: 0.35 })),
      'enraged',
      bossProfile,
    );
    assert.equal(
      dungeonMusicState(makeSnapshot({ inBossRoom: true, bossProfile, bossHpRatio: 0, bossDeathHold: true })),
      'enraged',
      bossProfile,
    );
  }

  // U-06: Abyss Regent sequence with live AdaptiveMusic transport verification.
  installAudioGlobals();
  const ctx = new MockContext();
  const music = new AdaptiveMusic(ctx, ctx.destination, '/assets/music/');
  const tracker = new DungeonMusicTracker();

  // (a) Phase 1 (>50% HP) -> 'boss'
  let state = tracker.update(makeSnapshot({ inBossRoom: true, bossProfile: 'regent', bossHpRatio: 0.7 }), 1);
  assert.equal(state, 'boss');
  await playAdaptive(music, state);
  const initialBossSources = [...ctx.sources];
  ctx.currentTime = 2.0;

  // (b) Crossing 50% into 1.4s transform freeze: stays 'boss' with frozen=false (no transport restart)
  state = tracker.update(makeSnapshot({
    inBossRoom: true,
    bossProfile: 'regent',
    bossHpRatio: 0.5,
    regentPhase2: true,
    regentTransforming: true,
  }), 2.0);
  assert.equal(state, 'boss');
  music.update(state, false);
  assert.deepEqual(ctx.sources, initialBossSources);
  assert.ok(Math.abs(music.stats().position - 2.0) < 1e-9);

  // (c) Transform freeze finishes -> 'enraged' on next bar without restarting sources
  ctx.currentTime = 3.4;
  state = tracker.update(makeSnapshot({
    inBossRoom: true,
    bossProfile: 'regent',
    bossHpRatio: 0.5,
    regentPhase2: true,
    regentTransforming: false,
  }), 3.4);
  assert.equal(state, 'enraged');
  music.update(state, false);
  assert.deepEqual(ctx.sources, initialBossSources);
  assert.equal(music.stats().applied, 'enraged');

  // (d) bossDeathHold 1.15s keeps 'enraged', then finalVictory switches to 'victory'
  state = tracker.update(makeSnapshot({
    inBossRoom: true,
    bossProfile: 'regent',
    bossHpRatio: 0,
    regentPhase2: true,
    bossDeathHold: true,
  }), 4.0);
  assert.equal(state, 'enraged');
  assert.equal(dungeonMusicState(makeSnapshot({ screen: 'finalVictory' })), 'victory');

  music.destroy();
});

test('U-07: terminal victory/defeat sting plays once and AdaptiveMusic.reset() clears resultDone', async () => {
  installAudioGlobals();
  const ctx = new MockContext();
  const music = new AdaptiveMusic(ctx, ctx.destination, '/assets/music/');

  assert.equal(dungeonMusicState(makeSnapshot({ screen: 'finalVictory' })), 'victory');
  await playAdaptive(music, 'victory');
  assert.equal(music.stats().resultDone, true);
  const victoryCount = ctx.sources.length;
  for (let i = 0; i < 10; i++) music.update('victory', false);
  assert.equal(ctx.sources.length, victoryCount);

  // New expedition resets AdaptiveMusic and allows next terminal sting.
  music.reset();
  assert.equal(music.stats().resultDone, false);
  assert.equal(dungeonMusicState(makeSnapshot({ screen: 'defeat' })), 'defeat');
  await playAdaptive(music, 'defeat');
  assert.equal(music.stats().resultDone, true);
  assert.equal(ctx.sources.length, victoryCount + 1);

  music.destroy();
});

test('U-08: mix gain helpers, overlayDuckBus -3 dB independent of duck() -8 dB, pause freeze, and DungeonP2Audio setVolume/setMuted', async () => {
  installAudioGlobals();
  const settings = { masterVolume: 0.8, musicVolume: 0.45, sfxVolume: 0.8, muted: false };
  assert.ok(Math.abs(computeEffectiveMusicGain(settings) - 0.36) < 1e-12);
  assert.ok(Math.abs(computeEffectiveSfxGain(settings) - 0.64) < 1e-12);
  assert.equal(computeEffectiveMusicGain({ ...settings, muted: true }), 0);
  assert.equal(computeEffectiveSfxGain({ ...settings, muted: true }), 0);
  assert.equal(computeEffectiveMusicGain({ masterVolume: 2, musicVolume: -1, muted: false }), 0);
  assert.equal(computeEffectiveSfxGain({ masterVolume: NaN, sfxVolume: 1, muted: false }), 0);

  // AdaptiveMusic overlayDuckBus chaining, -3 dB ramp timings, transport preservation, and pause freeze.
  const ctx = new MockContext();
  const music = new AdaptiveMusic(ctx, ctx.destination, '/assets/music/');
  assert.deepEqual(music.bus.connections, [music.duckBus]);
  assert.deepEqual(music.duckBus.connections, [music.overlayDuckBus]);
  assert.deepEqual(music.overlayDuckBus.connections, [ctx.destination]);

  music.setVolume(computeEffectiveMusicGain(settings));
  assert.ok(Math.abs(music.bus.gain.value - MUSIC.gain * 0.36) < 1e-12);

  await playAdaptive(music, 'early');
  ctx.currentTime = 1.5;
  const activeSources = [...ctx.sources];

  // Open Draft: keep frozen=false, setDucked(true) ramps overlayDuckBus to -3 dB in 120ms.
  music.setDucked(true);
  const expectedDuck = 10 ** (-3 / 20);
  assert.ok(Math.abs(expectedDuck - 0.7079457843841379) < 1e-12);
  assert.deepEqual(music.overlayDuckBus.gain.events.at(-1), ['ramp', expectedDuck, 1.62]);
  assert.deepEqual(ctx.sources, activeSources);

  // One-shot -8 dB hit duck schedules on duckBus without clobbering overlayDuckBus.
  music.duck();
  assert.ok(music.duckBus.gain.events.some(([kind, val]) => kind === 'ramp' && val === 10 ** (-8 / 20)));
  assert.ok(Math.abs(music.overlayDuckBus.gain.value - expectedDuck) < 1e-12);

  // Close Draft: setDucked(false) ramps overlayDuckBus back to 1.0 in 180ms.
  ctx.currentTime = 2.0;
  music.setDucked(false);
  assert.deepEqual(music.overlayDuckBus.gain.events.at(-1), ['ramp', 1, 2.18]);
  assert.ok(Math.abs(music.stats().position - 2.0) < 1e-9);

  // Pause / hidden freezes transport and preserves position; resume continues cleanly.
  music.update('early', true);
  assert.equal(music.stats().sources, 0);
  const pausedPos = music.stats().position;
  ctx.currentTime = 12.0;
  music.update('early', false);
  assert.ok(Math.abs(music.stats().position - pausedPos) < 1e-9);
  assert.equal(music.stats().sources, 3);

  music.reset();
  assert.equal(music.overlayDuckBus.gain.value, 1);
  music.destroy();

  // DungeonP2Audio setVolume / setMuted before and after open() + flush suppression when muted.
  const p2 = new DungeonP2Audio(path => `/${path}`);
  p2.setVolume(0.64);
  p2.setMuted(true);
  p2.unlock();
  await flushMicrotasks();

  assert.equal(p2.sound.input.gain.value, 0);
  p2.setMuted(false);
  assert.ok(Math.abs(p2.sound.input.gain.value - 0.64 / 8) < 1e-12);

  // Enqueue a valid cue frame and verify flush plays when unmuted, and suppresses when muted.
  const frame = {
    entry: null,
    action: {
      tick: 1,
      events: [{ type: 'commit', id: 'A1', cast: 1 }],
    },
    batch: {
      token: 'tok',
      tick: 1,
      families: [],
      areas: [],
      hits: [],
    },
  };
  p2.reset('tok');
  p2.collect(frame, -1, 'playing');
  p2.flush();
  assert.equal(p2.sound.context.sources.length, 1);

  p2.setMuted(true);
  assert.equal(p2.sound.input.gain.value, 0);
  p2.collect({ ...frame, action: { tick: 2, events: [{ type: 'commit', id: 'A1', cast: 2 }] }, batch: { ...frame.batch, tick: 2 } }, -1, 'playing');
  p2.flush();
  assert.equal(p2.sound.context.sources.length, 1);

  p2.setMuted(false);
  p2.setVolume(1.5);
  assert.equal(p2.sound.input.gain.value, 1 / 8);
  p2.setVolume(-0.4);
  assert.equal(p2.sound.input.gain.value, 0);
  p2.destroy();
});

test('DungeonPackAI.aggroSummary tracks live aggro actors and blue/amber leader flags without allocations', () => {
  const width = 40;
  const height = 30;
  const rows = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => (x > 0 && x < width - 1 && y > 0 && y < height - 1 ? '1' : '0')).join(''),
  );
  const queries = new WorldQueries(
    { width, height, rows },
    { gate: { x: 600, y: 200 }, boss: { x: 620, y: 200 }, gateEnds: [{ x: 600, y: 160 }, { x: 600, y: 240 }] },
  );
  const makeActor = (id, packId, rarity, leader, x, y) => ({
    id,
    side: 'enemy',
    zone: 'dungeon',
    role: 'grunt',
    rarity,
    radius: 14,
    leader,
    point: { x, y },
    spawn: { x, y },
    home: { x, y },
    hp: 60,
    maxHP: 60,
    damage: 5,
    moveSpeed: 100,
    packId,
    memberId: `m${id}`,
    killWeight: 1,
    eliteUnits: leader && rarity !== 'white' ? 1 : 0,
  });

  const actors = new Map([
    [1, makeActor(1, 'pBlue', 'blue', true, 120, 120)],
    [2, makeActor(2, 'pBlue', 'white', false, 140, 120)],
    [3, makeActor(3, 'pAmber', 'amber', true, 480, 120)],
    [4, makeActor(4, 'pAmber', 'blue', false, 500, 120)],
  ]);
  const packs = new Map([
    ['pBlue', { rarity: 'blue', home: { x: 120, y: 120 }, homeRegionId: 'M01', clusterId: 'C1', memberIds: [1, 2], affixes: { leader: ['swift'], escorts: null } }],
    ['pAmber', { rarity: 'amber', home: { x: 480, y: 120 }, homeRegionId: 'M01', clusterId: 'C2', memberIds: [3, 4], affixes: { leader: ['swift', 'rally'], escorts: 'escortSpeed' } }],
  ]);
  const encounter = { identity: { worldSpecVersion: 1, generatorVersion: 3, mapSeed: 1, nodeId: 'n1', depth: 1, ascension: 0, modifierSnapshotId: 'm' }, token: 'tok', actors, packs, nextSpawnId: 5 };
  const ai = new DungeonPackAI(encounter, queries, 1);

  assert.deepEqual(ai.aggroSummary(), { aggroCount: 0, blueLeaderAggro: false, amberLeaderAggro: false });

  // Wake blue pack via proximity on tick 1; amber pack remains dormant.
  ai.step({ token: 'tok', tick: 1, playing: true, player: { point: { x: 120, y: 150 }, zone: 'dungeon', alive: true } });
  assert.deepEqual(ai.aggroSummary(), { aggroCount: 2, blueLeaderAggro: true, amberLeaderAggro: false });

  // Kill blue leader -> escort remains aggro, blueLeaderAggro becomes false.
  actors.get(1).hp = 0;
  ai.step({ token: 'tok', tick: 2, playing: true, player: { point: { x: 480, y: 150 }, zone: 'dungeon', alive: true } });
  assert.deepEqual(ai.aggroSummary(), { aggroCount: 3, blueLeaderAggro: false, amberLeaderAggro: true });

  // Isolate dungeon (e.g. entering boss room) -> aggroSummary resets to 0/false/false.
  ai.isolate('tok');
  assert.deepEqual(ai.aggroSummary(), { aggroCount: 0, blueLeaderAggro: false, amberLeaderAggro: false });
});

test('Arena musicState() regression remains intact', () => {
  assert.equal(musicState({ phase: 'ready', elapsed: 120, anomaly: true, boss: true, enraged: true }), 'silent');
  assert.equal(musicState({ phase: 'playing', elapsed: 59.9, anomaly: false, boss: false, enraged: false }), 'early');
  assert.equal(musicState({ phase: 'playing', elapsed: 60, anomaly: false, boss: false, enraged: false }), 'tension');
  assert.equal(musicState({ phase: 'playing', elapsed: 10, anomaly: true, boss: false, enraged: false }), 'anomaly');
  assert.equal(musicState({ phase: 'playing', elapsed: 10, anomaly: false, boss: true, enraged: false }), 'boss');
  assert.equal(musicState({ phase: 'playing', elapsed: 10, anomaly: false, boss: true, enraged: true }), 'enraged');
  assert.equal(musicState({ phase: 'victory', elapsed: 10, anomaly: false, boss: false, enraged: false }), 'victory');
  assert.equal(musicState({ phase: 'defeat', elapsed: 10, anomaly: false, boss: false, enraged: false }), 'defeat');
});

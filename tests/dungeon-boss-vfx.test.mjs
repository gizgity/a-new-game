import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { BOSS_ENTRY_CASES } from '../.test-build/dungeon/bossEntry.js';
import { DungeonP2Run } from '../.test-build/dungeon/p2Run.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

execFileSync(
  process.execPath,
  [
    'node_modules/typescript/bin/tsc',
    'src/game/dungeon/p4BossVfx.ts',
    '--target', 'ES2022',
    '--module', 'ES2022',
    '--moduleResolution', 'bundler',
    '--strict',
    '--skipLibCheck',
    '--outDir', '.test-build',
  ],
  { stdio: 'inherit' },
);

const { BOSS_VFX_MAX_EFFECTS, BossVfxPresentation } = await import('../.test-build/dungeon/p4BossVfx.js');

const idAt = depth => ({
  worldSpecVersion: 1,
  generatorVersion: 3,
  mapSeed: 808,
  nodeId: 'dr-world-808-g3',
  depth,
  ascension: 0,
  modifierSnapshotId: 'geometry-isolation-c00',
});
const rect = { x: 0, y: 0, width: 10000, height: 10000 };
const facing = { x: 0, y: 1 };

async function enterBoss(profile) {
  const identity = idAt(BOSS_ENTRY_CASES[profile].depth);
  const world = await generateWorld(identity, []);
  assert.ok(world.ok);
  const session = new WorldSession(world.definition);
  const binding = { token: session.token, identity };
  let sequence = 0;
  let input = 0;
  const header = () => ({ ...binding, sequence: ++sequence });
  const run = new DungeonP2Run(session, header, 42, undefined, undefined, false, null, profile);
  const frame = () => ({
    token: binding.token,
    sequence: ++input,
    move: { x: 0, y: 0 },
    mainHeld: false,
    manualDirection: null,
    auto: false,
    aux: [],
    flask: false,
    dash: false,
  });
  const step = (targets = [], damage = 0, move = { x: 0, y: 0 }) => {
    const action = run.progress.stepActions(
      run.combat,
      run.player,
      { ...frame(), move },
      run.world(rect, facing),
      run.skills.loadout,
    );
    const emission = {
      kind: 'impact',
      shape: { kind: 'direct', targets },
      source: 'A1',
      damage,
      cast: run.combat.resolver.nextCast(),
      emission: 0,
      owner: -1,
      side: 'player',
      zone: run.player.zone,
      origin: run.player.point,
    };
    const outcome = run.progress.stepCombat(
      binding,
      run.combat,
      { token: session.token, tick: action.tick, playing: true, player: run.player, emissions: [emission], protection: action.protection },
      run.auxiliary,
    );
    assert.ok(outcome.ok);
    return { outcome, tick: action.tick };
  };
  run.injectMainProgress();
  step();
  run.openDraft();
  const { pending, build } = run.state;
  run.claim({
    token: session.token,
    runId: run.state.runId,
    nodeId: run.state.nodeId,
    claimId: pending.claimId,
    expectedBuildRev: build.buildRev,
    window: run.draftWindow,
    selectedId: 'P7',
  });
  run.closeDraft();
  const { approach, bossEntry } = session.definition.layout;
  run.player.point = approach;
  run.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
  const entry = step();
  assert.ok(entry.outcome.entry);
  run.player.hp = 1e9;
  run.player.maxHP = 1e9;
  return { run, session, step, bossId: entry.outcome.entry.bossSpawnId };
}

test('Warden: live simulation emits sweep, slam, hook launch/trail/impact VFX', async () => {
  const s = await enterBoss('warden');
  const vfx = new BossVfxPresentation();
  const seen = new Set();
  for (let i = 0; i < 900; i++) {
    const { outcome, tick } = s.step();
    vfx.advance(tick, outcome.boss, outcome.batch);
    assert.ok(vfx.count <= BOSS_VFX_MAX_EFFECTS);
    for (const active of vfx.effectsAt(tick)) seen.add(active.effect.kind);
  }
  for (const kind of ['wardenSweep', 'wardenSlam', 'wardenHookLaunch', 'wardenHookTrail', 'wardenHookImpact']) {
    assert.ok(seen.has(kind), `expected Warden VFX ${kind}, saw ${[...seen]}`);
  }
});

test('Archer: live simulation + snag/hollow/shuffle snapshots emit all Archer VFX', async () => {
  const s = await enterBoss('archer');
  const vfx = new BossVfxPresentation();
  const seen = new Set();
  for (let i = 0; i < 1600; i++) {
    // Circle slowly around the arena so Archer fires volley/cord instead of endlessly snagging stationary nails
    const angle = i * 0.04;
    const { outcome, tick } = s.step([], 0, { x: Math.cos(angle), y: Math.sin(angle) });
    vfx.advance(tick, outcome.boss, outcome.batch);
    assert.ok(vfx.count <= BOSS_VFX_MAX_EFFECTS);
    for (const active of vfx.effectsAt(tick)) seen.add(active.effect.kind);
    if (i === 400) s.step([s.bossId], outcome.boss.maxHP * 0.55);
  }
  for (const kind of ['archerNail', 'archerLungeStreak', 'archerVolleyFlash', 'archerVolleyImpact', 'archerGust']) {
    assert.ok(seen.has(kind), `expected Archer VFX ${kind}, saw ${[...seen]}`);
  }

  // Verify hollow snag burst + wing + cord transitions directly on snapshot
  const mockVfx = new BossVfxPresentation();
  const baseSnap = s.run.combat.bossSnapshot();
  mockVfx.advance(10, {
    ...baseSnap,
    terminal: null,
    archer: {
      ...baseSnap.archer,
      phase: 'active',
      hollow: { from: 10, until: 130 },
      attack: {
        attackId: 901,
        pattern: 'wing',
        startTick: 1,
        commitTick: 10,
        endTick: 18,
        origin: { x: 100, y: 100 },
        aim: { x: 1, y: 0 },
        shape: { kind: 'cone', direction: { x: 1, y: 0 }, radius: 80, halfAngle: 1.2 },
        escape: { x: 0, y: 0 },
        pivot: false,
        nailCast: null,
        extraNailCast: null,
        chain: 0,
        secondAt: null,
      },
    },
  });
  mockVfx.advance(20, {
    ...baseSnap,
    terminal: null,
    archer: {
      ...baseSnap.archer,
      phase: 'active',
      hollow: null,
      attack: {
        attackId: 902,
        pattern: 'cord',
        startTick: 12,
        commitTick: 20,
        endTick: 28,
        origin: { x: 100, y: 100 },
        aim: { x: 1, y: 0 },
        shape: { kind: 'beam', direction: { x: 1, y: 0 }, length: 120, width: 18, extra: { from: { x: 220, y: 100 }, to: { x: 260, y: 140 }, width: 18 } },
        escape: { x: 0, y: 0 },
        pivot: false,
        nailCast: 1,
        extraNailCast: 2,
        chain: 0,
        secondAt: null,
      },
    },
  });
  const mockSeen = new Set(mockVfx.effectsAt(20).map(e => e.effect.kind));
  assert.ok(mockSeen.has('archerSnagBurst'));
  assert.ok(mockSeen.has('archerWingSlash'));
  assert.ok(mockSeen.has('archerCordSnap'));
});

test('Binder: live simulation + stuck/burst snapshots emit all Binder VFX', async () => {
  const s = await enterBoss('binder');
  const vfx = new BossVfxPresentation();
  const seen = new Set();
  for (let i = 0; i < 1600; i++) {
    const { outcome, tick } = s.step();
    vfx.advance(tick, outcome.boss, outcome.batch);
    assert.ok(vfx.count <= BOSS_VFX_MAX_EFFECTS);
    for (const active of vfx.effectsAt(tick)) seen.add(active.effect.kind);
  }
  for (const kind of ['binderSeal', 'binderRing', 'binderRingCore', 'binderCross']) {
    assert.ok(seen.has(kind), `expected Binder VFX ${kind}, saw ${[...seen]}`);
  }

  // Verify descend slam, stuck burst, and mark burst via snapshot
  const mockVfx = new BossVfxPresentation();
  const baseSnap = s.run.combat.bossSnapshot();
  mockVfx.advance(50, {
    ...baseSnap,
    terminal: null,
    binder: {
      ...baseSnap.binder,
      phase: 'active',
      stuck: { from: 50, until: 170 },
      attack: {
        attackId: 701,
        pattern: 'descend',
        turnKey: 'descend',
        counted: true,
        startTick: 10,
        endTick: 50,
        strikes: [{ emission: 0, from: 50, until: 51, end: 50, origin: { x: 300, y: 300 }, shape: { kind: 'disk', radius: 51 }, damage: 26, drop: true }],
        set: [],
        reason: null,
        shadow: { x: 300, y: 300 },
        lock: { x: 300, y: 300 },
      },
    },
  });
  mockVfx.advance(60, {
    ...baseSnap,
    terminal: null,
    binder: {
      ...baseSnap.binder,
      phase: 'active',
      stuck: null,
      attack: {
        attackId: 702,
        pattern: 'burst',
        turnKey: 'burst',
        counted: true,
        startTick: 20,
        endTick: 60,
        strikes: [{ emission: 0, from: 60, until: 61, end: 60, origin: { x: 320, y: 320 }, shape: { kind: 'disk', radius: 48 }, damage: 12, consume: 1 }],
        set: [1],
        reason: null,
        shadow: null,
        lock: null,
      },
    },
  });
  const mockSeen = new Set(mockVfx.effectsAt(60).map(e => e.effect.kind));
  assert.ok(mockSeen.has('binderDescendSlam'));
  assert.ok(mockSeen.has('binderStuckBurst'));
  assert.ok(mockSeen.has('binderBurst'));
});

test('Regent: live simulation across transform & phase 2 emits blink, pierce, fan, seals, slam, storm, and transform VFX', async () => {
  const s = await enterBoss('regent');
  const vfx = new BossVfxPresentation();
  const seen = new Set();
  for (let i = 0; i < 2000; i++) {
    if (s.run.frozen) {
      let guard = 0;
      while (s.run.frozen && guard++ < 40) s.run.advanceFreeze(50, true);
    }
    const { outcome, tick } = s.step();
    vfx.advance(tick, outcome.boss, outcome.batch);
    assert.ok(vfx.count <= BOSS_VFX_MAX_EFFECTS);
    for (const active of vfx.effectsAt(tick)) seen.add(active.effect.kind);
    if (i === 350 && !outcome.boss.regent.phase2) {
      const hit = s.step([s.bossId], outcome.boss.maxHP * 0.55);
      vfx.advance(hit.tick, hit.outcome.boss, hit.outcome.batch);
      for (const active of vfx.effectsAt(hit.tick)) seen.add(active.effect.kind);
    }
  }
  for (const kind of [
    'regentPierceBeam',
    'regentPierceAftershock',
    'regentFanCast',
    'regentShardBreak',
    'regentSealsPillar',
    'regentBlinkArrive',
    'regentTransformSurge',
    'regentSlam',
    'regentSlamRing',
    'regentStormLaunch',
  ]) {
    assert.ok(seen.has(kind), `expected Regent VFX ${kind}, saw ${[...seen]}`);
  }
});

test('BossVfxPresentation enforces maxEffects <= 96, expires timed VFX, and resets cleanly', () => {
  const vfx = new BossVfxPresentation();
  const mockBossBase = {
    token: 't',
    identity: idAt(1),
    entryTick: 0,
    requestId: 'r',
    profileRevision: 1,
    bossSpawnId: 100,
    maskVersion: 1,
    point: { x: 200, y: 200 },
    facing: { x: 1, y: 0 },
    hpBefore: 1000,
    hp: 1000,
    maxHP: 1000,
    phase: 'active',
    phaseStart: 1,
    phaseEnd: 20,
    attack: null,
    head: null,
    cue: null,
    queue: [],
    lastSpawnTick: null,
    waveEvent: null,
    adds: [],
    terminal: null,
  };
  for (let t = 1; t <= 120; t++) {
    vfx.advance(t, {
      ...mockBossBase,
      attack: {
        attackId: t,
        pattern: 'slam',
        startTick: t - 5,
        commitTick: t,
        endTick: t + 8,
        origin: { x: 200 + t, y: 200 },
        aim: { x: 1, y: 0 },
        shape: { kind: 'disk', radius: 60 },
        escape: { x: 0, y: 0 },
      },
    });
    assert.ok(vfx.count <= BOSS_VFX_MAX_EFFECTS, `count ${vfx.count} exceeded cap ${BOSS_VFX_MAX_EFFECTS}`);
  }
  assert.ok(vfx.count > 0);
  // Advance past all effect lifetimes with no active attack
  vfx.advance(200, { ...mockBossBase, phase: 'approach', attack: null });
  assert.equal(vfx.count, 0);

  // Reset clears state and allows tick 1 again
  vfx.advance(201, {
    ...mockBossBase,
    attack: {
      attackId: 999,
      pattern: 'sweep',
      startTick: 195,
      commitTick: 201,
      endTick: 210,
      origin: { x: 200, y: 200 },
      aim: { x: 1, y: 0 },
      shape: { kind: 'cone', radius: 120, direction: { x: 1, y: 0 }, halfAngle: 1.3 },
      escape: { x: 0, y: 0 },
    },
  });
  assert.equal(vfx.count, 1);
  vfx.reset();
  assert.equal(vfx.count, 0);
  assert.equal(vfx.currentTick, -1);
});

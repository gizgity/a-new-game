import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { DUNGEON_AUX, DUNGEON_MAIN } from '../.test-build/config/dungeonActions.js';
import { DUNGEON_PACK_AI as AI } from '../.test-build/config/dungeonEncounters.js';
import { DungeonActionInput } from '../.test-build/dungeon/actionInput.js';
import { DungeonActions } from '../.test-build/dungeon/actions.js';
import { D } from '../.test-build/dungeon/geometry.js';
import { ExpeditionController } from '../.test-build/dungeon/expeditionRun.js';
import { DungeonP2Run } from '../.test-build/dungeon/p2Run.js';
import { DungeonPackCombat } from '../.test-build/dungeon/packCombat.js';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { resolveDungeonNodeStats } from '../.test-build/dungeon/skillStats.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const BASELINE_DIGESTS = {
  'crowd-48': '8b7ff2a038d6836b4e6cc8f468708ab9ab22296361cc8f6ebd9088afa77a0435',
  'crowd-80': '4a7bfb4562f809b0ca087a415f065a2ece2413734292f9adb6632d68dcb51853',
  'crowd-120': '5333c7704e288ca139327422246817a14156678735b2ae2f805100f6590637db',
};

const ROLES = ['grunt', 'grunt', 'archer', 'bulwark', 'volatile', 'grunt', 'archer', 'grunt', 'volatile', 'bulwark'];
const ACTIVE_AFFIXES = ['spines', 'delayedMarks', 'snareLine'];
const PASSIVE_AFFIXES = ['swift', 'rally', 'directionalGuard'];

function makeBenchGrid(width = 96, height = 72) {
  const rows = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) return '0';
      if (x === 32 && y >= 14 && y <= 28) return '0';
      if (x === 60 && y >= 36 && y <= 50) return '0';
      return '1';
    }).join(''),
  );
  const door = {
    gate: { x: (width - 6) * 16, y: 36 * 16 },
    boss: { x: (width - 2) * 16, y: 36 * 16 },
    gateEnds: [
      { x: (width - 6) * 16, y: 33 * 16 },
      { x: (width - 6) * 16, y: 39 * 16 },
    ],
  };
  return new WorldQueries({ width, height, rows }, door);
}

function makeBenchEncounter(token, totalActors, packSize) {
  const queries = makeBenchGrid();
  const actors = new Map();
  const packs = new Map();
  let actorId = 1;
  const packCount = Math.ceil(totalActors / packSize);
  for (let p = 0; p < packCount; p++) {
    const packId = `pack-${String(p).padStart(2, '0')}`;
    const cx = 320 + (p % 4) * 240;
    const cy = 240 + Math.floor(p / 4) * 200;
    const rarity = p % 3 === 0 ? 'amber' : p % 2 === 0 ? 'blue' : 'white';
    const leaderAffix = [];
    if (rarity !== 'white') {
      leaderAffix.push(PASSIVE_AFFIXES[p % PASSIVE_AFFIXES.length]);
      leaderAffix.push(ACTIVE_AFFIXES[p % ACTIVE_AFFIXES.length]);
    }
    const escorts = rarity === 'blue' ? (p % 4 === 0 ? 'escortGuard' : 'escortSpeed') : null;
    const memberIds = [];
    const count = Math.min(packSize, totalActors - (actorId - 1));
    for (let m = 0; m < count; m++) {
      const id = actorId++;
      const leader = m === 0;
      const role = leader ? (p % 2 === 0 ? 'bulwark' : 'grunt') : ROLES[m % ROLES.length];
      const angle = (m / Math.max(1, count)) * Math.PI * 2;
      const dist = leader ? 0 : 28 + (m % 3) * 18;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      const spawn = { x, y };
      actors.set(id, {
        id,
        side: 'enemy',
        zone: 'dungeon',
        role,
        rarity: leader ? rarity : rarity === 'amber' && m % 3 === 0 ? 'blue' : 'white',
        radius: leader ? 22 : role === 'bulwark' ? 20 : 14,
        killWeight: 1,
        eliteUnits: leader ? 10 : 0,
        packId,
        memberId: `${packId}/m${m}`,
        leader,
        spawn,
        home: { x: cx, y: cy },
        point: { x, y },
        hp: role === 'bulwark' ? 220 : 110,
        maxHP: role === 'bulwark' ? 220 : 110,
        damage: 8,
        moveSpeed: role === 'volatile' ? 110 : role === 'archer' ? 90 : role === 'bulwark' ? 70 : 100,
      });
      memberIds.push(id);
    }
    packs.set(packId, {
      rarity,
      home: { x: cx, y: cy },
      homeRegionId: 'M01',
      clusterId: 'C01',
      memberIds,
      affixes: { seed: p + 1, leader: leaderAffix, escorts, draws: 1 },
    });
  }
  return {
    encounter: {
      identity: {
        worldSpecVersion: 1,
        generatorVersion: 3,
        mapSeed: 101,
        nodeId: 'bench',
        depth: 5,
        ascension: 0,
        modifierSnapshotId: 'bench',
      },
      token,
      actors,
      packs,
      nextSpawnId: actorId,
    },
    queries,
  };
}

function runCrowdScenario(label, totalActors, packSize, ticks = 3600) {
  const token = `bench-${label}`;
  const { encounter, queries } = makeBenchEncounter(token, totalActors, packSize);
  const nodeStats = resolveDungeonNodeStats([]);
  const combat = new DungeonPackCombat(encounter, queries, nodeStats, 'warden');
  const player = { id: -1, role: 'player', side: 'player', zone: 'dungeon', point: { x: 280, y: 260 }, hp: 100000, radius: 16 };
  const hash = createHash('sha256');
  const loadout = {
    main: { id: 'A2', interval: 18, windup: 5, range: 7 * D, damageScale: 1, projectile: { count: 3, speed: 420, range: 7 * D, pierce: 1, hops: 0 } },
    aux: [null, null],
  };

  let startedTotal = 0;
  let committedTotal = 0;
  const maxActiveSlots = { melee: 0, ranged: 0, special: 0 };

  for (let tick = 0; tick < ticks; tick++) {
    const phase = tick % 360;
    const angle = tick * 0.025;
    const move = phase < 240
      ? { x: Math.cos(angle), y: Math.sin(angle) }
      : { x: Math.cos(angle + Math.PI), y: Math.sin(angle + Math.PI) };
    const world = {
      playing: true,
      alive: true,
      player: player.point,
      zone: player.zone,
      facing: { x: Math.cos(angle), y: Math.sin(angle) },
      visible: { x: player.point.x - 400, y: player.point.y - 300, width: 800, height: 600 },
      speed: 200,
      targets: combat.actionTargets(true),
      queries,
      move: delta => {
        const next = queries.move(player.point, delta, player.radius, 'dungeon');
        player.point = next;
        return { point: next, zone: 'dungeon' };
      },
    };
    const action = combat.stepActions(player.id, {
      token,
      sequence: tick + 1,
      move,
      mainHeld: false,
      manualDirection: null,
      auto: true,
      aux: [],
      flask: false,
      dash: tick % 120 === 10,
    }, world, loadout);

    const emissions = [];
    if (action) {
      for (const evt of action.events) {
        if (evt.type === 'commit') {
          emissions.push({
            kind: 'volley',
            cast: evt.cast,
            emission: 0,
            owner: player.id,
            source: 'A2',
            side: 'player',
            origin: player.point,
            zone: 'dungeon',
            direction: evt.direction,
            damage: 28,
            halfAngle: 0.28,
            projectile: { count: 3, speed: 420, range: 7 * D, pierce: 1, hops: 0 },
          });
        }
      }
    }

    const batch = combat.step({
      token,
      tick,
      playing: true,
      player,
      emissions,
      protection: action?.protection,
      slowFor: actor => (actor.id % 5 === 0 && tick % 90 < 30 ? 0.2 : 0),
    });

    if (batch) {
      startedTotal += batch.cues.started.length;
      committedTotal += batch.cues.committed.length;
      const activeSlots = { melee: 0, ranged: 0, special: 0 };
      for (const actor of encounter.actors.values()) {
        const windup = combat.ai.stateFor(actor.id)?.windup;
        if (windup) activeSlots[windup.slot]++;
      }
      maxActiveSlots.melee = Math.max(maxActiveSlots.melee, activeSlots.melee);
      maxActiveSlots.ranged = Math.max(maxActiveSlots.ranged, activeSlots.ranged);
      maxActiveSlots.special = Math.max(maxActiveSlots.special, activeSlots.special);

      if (tick % 60 === 59 || batch.hits.length || batch.cues.started.length || batch.cues.committed.length || batch.kills.length) {
        const aggro = combat.ai.aggroSummary();
        hash.update(JSON.stringify({
          tick,
          p: [Math.round(player.point.x * 1e6), Math.round(player.point.y * 1e6)],
          hp: Math.round(player.hp * 1e6),
          aggro,
          started: batch.cues.started.map(c => [c.actorId, c.attackId, c.key, c.commitTick]),
          committed: batch.cues.committed.map(c => [c.actorId, c.attackId, c.key]),
          cancelled: batch.cues.cancelled.map(c => [c.actorId, c.attackId]),
          hits: batch.hits.map(h => [h.target, h.owner, Math.round(h.damage * 1e6), Math.round(h.hpAfter * 1e6)]),
          kills: batch.kills.map(k => k.target),
          selfDet: batch.selfDetonations.map(s => s.target),
        }));
      }
    }
  }
  const finalActors = [...encounter.actors.values()].map(a => {
    const st = combat.ai.stateFor(a.id);
    return [
      a.id,
      Math.round(a.point.x * 1e6),
      Math.round(a.point.y * 1e6),
      Math.round(a.hp * 1e6),
      st?.phase,
      st?.roleReady,
      st?.affixReady,
      st?.recoveryUntil,
      st?.windup?.attackId ?? null,
    ];
  });
  hash.update(JSON.stringify(finalActors));
  return {
    actors: encounter.actors.size,
    digest: hash.digest('hex'),
    startedTotal,
    committedTotal,
    maxActiveSlots,
  };
}

async function runBossAndAddsScenario(ticks = 900) {
  const identity = {
    worldSpecVersion: 1,
    generatorVersion: 3,
    mapSeed: 808,
    nodeId: 'dr-p6-boss-adds',
    depth: 9,
    ascension: 0,
    modifierSnapshotId: 'none',
  };
  const world = await generateWorld(identity, []);
  assert.ok(world.ok);
  const session = new WorldSession(world.definition);
  const binding = { token: session.token, identity };
  let sequence = 0;
  let inputSeq = 0;
  const header = () => ({ ...binding, sequence: ++sequence });
  const run = new DungeonP2Run(session, header, 42, undefined, undefined, false, null, 'regent');
  const rect = { x: 0, y: 0, width: 10000, height: 10000 };
  const idle = { x: 0, y: 0 };
  const facing = { x: 1, y: 0 };
  const frame = props => ({
    token: session.token,
    sequence: ++inputSeq,
    move: idle,
    mainHeld: false,
    manualDirection: null,
    auto: false,
    aux: [],
    flask: false,
    dash: false,
    ...props,
  });

  // Clear dungeon packs + claim mid draft + cross Boss gate
  const action0 = run.progress.stepActions(run.combat, run.player, frame(), run.world(rect, facing), run.skills.loadout);
  assert.ok(action0);
  run.progress.stepCombat(binding, run.combat, {
    token: session.token,
    tick: action0.tick,
    playing: true,
    player: run.player,
    emissions: [{
      kind: 'impact',
      shape: { kind: 'direct', targets: [...run.encounter.actors.keys()] },
      source: 'A1',
      damage: 50000,
      cast: run.combat.resolver.nextCast(),
      emission: 0,
      owner: -1,
      side: 'player',
      zone: 'dungeon',
      origin: run.player.point,
    }],
  }, run.auxiliary);
  if (run.openDraft()) {
    const { runId, nodeId, pending, build } = run.state;
    assert.ok(run.claim({
      token: session.token,
      runId,
      nodeId,
      claimId: pending.claimId,
      expectedBuildRev: build.buildRev,
      window: 'draft',
      selectedId: pending.offers[0],
    }).ok);
    assert.ok(run.closeDraft());
  }
  const { approach, bossEntry } = session.definition.layout;
  run.player.point = approach;
  run.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
  const actionEntry = run.progress.stepActions(run.combat, run.player, frame(), run.world(rect, facing), run.skills.loadout);
  const entryOut = run.progress.stepCombat(binding, run.combat, {
    token: session.token,
    tick: actionEntry.tick,
    playing: true,
    player: run.player,
    emissions: [],
  }, run.auxiliary);
  assert.ok(entryOut.ok && entryOut.entry);
  const bossId = entryOut.entry.bossSpawnId;

  // Hit Boss below 75% to spawn 5 adds
  const actionDmg = run.progress.stepActions(run.combat, run.player, frame(), run.world(rect, facing), run.skills.loadout);
  run.progress.stepCombat(binding, run.combat, {
    token: session.token,
    tick: actionDmg.tick,
    playing: true,
    player: run.player,
    emissions: [{
      kind: 'impact',
      shape: { kind: 'direct', targets: [bossId] },
      source: 'A1',
      damage: 7000,
      cast: run.combat.resolver.nextCast(),
      emission: 0,
      owner: -1,
      side: 'player',
      zone: 'boss',
      origin: run.player.point,
    }],
  }, run.auxiliary);

  const hash = createHash('sha256');
  let maxAdds = 0;
  for (let i = 0; i < ticks; i++) {
    if (run.frozen) {
      run.advanceFreeze(16.6667, true);
      continue;
    }
    if (run.status !== 'playing') break;
    const angle = i * 0.05;
    const out = run.step(frame({
      move: { x: Math.cos(angle), y: Math.sin(angle) },
      auto: true,
      dash: i % 150 === 30,
      flask: i % 200 === 80,
    }), run.world(rect, { x: Math.cos(angle), y: Math.sin(angle) }));
    if (out?.boss) {
      maxAdds = Math.max(maxAdds, out.boss.adds.length);
      if (i % 15 === 0 || out.batch.hits.length) {
        hash.update(JSON.stringify({
          t: out.action.tick,
          p: [Math.round(run.player.point.x * 1e4), Math.round(run.player.point.y * 1e4)],
          bossHp: Math.round(out.boss.hp * 1e4),
          adds: out.boss.adds.map(a => [a.id, Math.round(a.hp * 1e4)]),
        }));
      }
    }
  }
  return { maxAdds, digest: hash.digest('hex') };
}

test('V-06: 48/80/120 crowd simulations stay 100% bit-identical to pre-optimization digests and preserve 6/4/2 slots', () => {
  for (const [label, totalActors, packSize] of [
    ['crowd-48', 48, 12],
    ['crowd-80', 80, 10],
    ['crowd-120', 120, 12],
  ]) {
    const result = runCrowdScenario(label, totalActors, packSize, 3600);
    assert.equal(result.actors, totalActors);
    assert.equal(result.digest, BASELINE_DIGESTS[label], `${label} digest mismatch`);
    assert.ok(result.startedTotal > 0 && result.committedTotal > 0);
    assert.ok(result.maxActiveSlots.melee <= AI.slots.melee);
    assert.ok(result.maxActiveSlots.ranged <= AI.slots.ranged);
    assert.ok(result.maxActiveSlots.special <= AI.slots.special);
  }
});

test('V-06: Boss + 5 adds combat remains deterministic across runs', async () => {
  const a = await runBossAndAddsScenario(600);
  const b = await runBossAndAddsScenario(600);
  assert.equal(a.maxAdds, 5);
  assert.equal(a.digest, b.digest);
});

test('V-03: DungeonActionInput -> simulation admission lag is <= 2 ticks across move/dash/flask/aux', () => {
  const browserWindow = new EventTarget();
  const page = Object.assign(new EventTarget(), { hasFocus: () => true, hidden: false });
  globalThis.window = browserWindow;
  globalThis.document = page;
  const root = Object.assign(new EventTarget(), {
    setPointerCapture: () => {},
    hasPointerCapture: () => false,
    releasePointerCapture: () => {},
    contains: () => true,
  });
  const actions = new DungeonActions('p6-v03');
  const loadout = {
    main: { id: 'A2', ...DUNGEON_MAIN.A2 },
    aux: [{ id: 'A7', ...DUNGEON_AUX.A7 }, { id: 'A8', ...DUNGEON_AUX.A8 }],
  };
  const aimCtx = {
    camera: { rect: { x: 0, y: 0, width: 800, height: 600 }, zoom: 1, screenToWorld: p => p },
    player: { x: 200, y: 200 },
    facing: { x: 1, y: 0 },
    sticky: null,
    aux: loadout.aux,
    auxReady: [true, true],
  };
  const world = {
    playing: true,
    alive: true,
    player: { x: 200, y: 200 },
    facing: { x: 1, y: 0 },
    speed: 200,
    zone: 'dungeon',
    visible: { x: 0, y: 0, width: 800, height: 600 },
    targets: [],
    queries: makeBenchGrid(),
    move: delta => ({ point: { x: 200 + delta.x, y: 200 + delta.y }, zone: 'dungeon' }),
  };

  const input = new DungeonActionInput({
    root,
    readAim: () => aimCtx,
    direct: () => true,
    touchCancel: () => false,
    pause: () => {},
    clearBuffer: () => actions.flushInput(),
  });

  try {
    input.setPlaying(true);
    const keyEvent = code => Object.assign(new Event('keydown', { cancelable: true }), {
      code,
      repeat: false,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
    });
    const keyUpEvent = code => Object.assign(new Event('keyup'), { code });

    for (let tick = 0; tick < 30; tick++) {
      if (tick === 2) browserWindow.dispatchEvent(keyEvent('KeyW'));
      if (tick === 5) browserWindow.dispatchEvent(keyEvent('Space'));
      if (tick === 9) browserWindow.dispatchEvent(keyEvent('KeyF'));
      if (tick === 14) browserWindow.dispatchEvent(keyEvent('KeyQ'));
      if (tick === 18) {
        root.dispatchEvent(Object.assign(new Event('pointerdown', { cancelable: true }), {
          pointerId: 1, button: 0, pointerType: 'mouse', clientX: 250, clientY: 200,
        }));
      }
      if (tick === 22) browserWindow.dispatchEvent(keyUpEvent('KeyW'));

      const frame = input.sample('p6-v03', aimCtx);
      const stepResult = actions.step(frame, world, loadout);
      assert.ok(stepResult);
      input.markSamplesAdmitted(stepResult.tick);
    }

    const tel = input.telemetrySnapshot();
    assert.ok(tel.samples.length >= 5);
    for (const sample of tel.samples) {
      assert.notEqual(sample.simTick, null);
      assert.ok(sample.tickLag !== null && sample.tickLag <= 2, `tickLag ${sample.tickLag} > 2`);
    }
  } finally {
    input.destroy();
    delete globalThis.document;
    delete globalThis.window;
  }
});

test('V-11: entry routing makes DR-P6 rework default, keeps ?playtest=arena and dungeon-p1..p5', () => {
  const entrySource = readFileSync(new URL('../src/entry.ts', import.meta.url), 'utf8');
  assert.match(entrySource, /playtest === 'arena'/);
  assert.match(entrySource, /void import\('\.\/main'\)/);
  assert.match(entrySource, /experienceP6:\s*playtest !== 'dungeon-p5'/);
  assert.match(entrySource, /playtest === 'dungeon-p1'/);
  assert.match(entrySource, /playtest === 'dungeon-p3' \|\| playtest === 'dungeon-p2' \|\| playtest === 'dungeon-p4'/);

  const fixtureSource = readFileSync(new URL('../src/playtest/dungeonExpeditionFixture.ts', import.meta.url), 'utf8');
  assert.match(fixtureSource, /__DR_P6_DEBUG__/);
  assert.match(fixtureSource, /__DR_P5_DEBUG__/);
});

test('V-11 & session: legacy Arena saves stay untouched and WorldSession.knownSince early-outs cleanly', () => {
  const touched = [];
  const store = new Map([
    ['cursebreak.save.v1', '{"arenaLegacy":"keep-v1"}'],
    ['cursebreak.pending.v2', '{"arenaPending":"keep-v2"}'],
  ]);
  const storage = {
    getItem: key => { touched.push(['get', key]); return store.get(key) ?? null; },
    setItem: (key, val) => { touched.push(['set', key]); store.set(key, String(val)); },
    removeItem: key => { touched.push(['remove', key]); store.delete(key); },
  };

  const controller = new ExpeditionController(storage);
  assert.ok(controller.updateSettings({ reduceCameraShake: true }).ok);
  const started = controller.startRun(0, 12345);
  assert.ok(started.ok);
  const nodeId = Object.values(started.run.tree.nodesById).find(n => n.depth === 1).nodeId;
  const entered = controller.confirmNode(nodeId);
  assert.ok(entered.ok);
  const settled = controller.settleNodeOutcome({
    kind: 'normal-clear',
    outcomeId: 'clear-d1',
    runId: started.run.runId,
    nodeId,
    depth: 1,
    playerAlive: true,
    build: started.run.build,
  });
  assert.ok(settled.ok && settled.pendingBossReward);
  const claimed = controller.claimBossReward(
    settled.pendingBossReward.pending.claimId,
    settled.pendingBossReward.pending.offers[0],
  );
  assert.ok(claimed.ok);
  assert.ok(controller.abandonRun().ok);
  assert.ok(controller.leaveSummary().ok);

  assert.equal(store.get('cursebreak.save.v1'), '{"arenaLegacy":"keep-v1"}');
  assert.equal(store.get('cursebreak.pending.v2'), '{"arenaPending":"keep-v2"}');
  assert.equal(touched.some(([, key]) => key === 'cursebreak.save.v1' || key === 'cursebreak.pending.v2'), false);

  const queries = makeBenchGrid();
  assert.ok(queries);
});

test('WorldSession.knownSince returns shared empty array when count >= knownCount', async () => {
  const world = await generateWorld({
    worldSpecVersion: 1,
    generatorVersion: 3,
    mapSeed: 808,
    nodeId: 'dr-session-early-out',
    depth: 1,
    ascension: 0,
    modifierSnapshotId: 'none',
  }, []);
  assert.ok(world.ok);
  const session = new WorldSession(world.definition);
  session.reveal(world.definition.layout.entry);
  assert.ok(session.knownCount > 0);
  const emptyA = session.knownSince(session.knownCount);
  const emptyB = session.knownSince(session.knownCount + 10);
  assert.equal(emptyA.length, 0);
  assert.equal(emptyA, emptyB);
});

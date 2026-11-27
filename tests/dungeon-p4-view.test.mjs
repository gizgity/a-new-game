import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BOSS_ENTRY_CASES } from '../.test-build/dungeon/bossEntry.js';
import { DungeonP2Run } from '../.test-build/dungeon/p2Run.js';
import { p4Cues } from '../.test-build/dungeon/p4Cues.js';
import { p4Aim, p4Frame, transformIndex } from '../.test-build/dungeon/p4BossArt.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const atlas = name => new Set(Object.keys(JSON.parse(readFileSync(`public/assets/dungeon/p4/${name}-v1.json`, 'utf8')).frames));
const frames = { archer: atlas('archer'), binder: atlas('binder'), regent: atlas('regent') };
const idAt = depth => ({ worldSpecVersion: 1, generatorVersion: 3, mapSeed: 808, nodeId: 'dr-world-808-g3', depth, ascension: 0,
  modifierSnapshotId: 'geometry-isolation-c00' });
const rect = { x: 0, y: 0, width: 10000, height: 10000 }, facing = { x: 0, y: 1 };
const dirOf = ({ x, y }) => Math.abs(x) >= Math.abs(y) ? (x >= 0 ? 'east' : 'west') : (y >= 0 ? 'south' : 'north');

/** Real run: K-X gate and batch as in dungeon-boss-entry; the player stands still while the boss acts. */
async function enterBoss(profile) {
  const identity = idAt(BOSS_ENTRY_CASES[profile].depth);
  const world = await generateWorld(identity, []);
  assert.ok(world.ok);
  const session = new WorldSession(world.definition);
  const binding = { token: session.token, identity };
  let sequence = 0, input = 0;
  const header = () => ({ ...binding, sequence: ++sequence });
  const run = new DungeonP2Run(session, header, 42, undefined, undefined, false, null, profile);
  const frame = () => ({ token: binding.token, sequence: ++input, move: { x: 0, y: 0 }, mainHeld: false, manualDirection: null,
    auto: false, aux: [], flask: false, dash: false });
  const contact = (targets = [], damage = 0) => {
    const action = run.progress.stepActions(run.combat, run.player, frame(), run.world(rect, facing), run.skills.loadout);
    const emission = { kind: 'impact', shape: { kind: 'direct', targets }, source: 'A1', damage,
      cast: run.combat.resolver.nextCast(), emission: 0, owner: -1, side: 'player', zone: run.player.zone, origin: run.player.point };
    const outcome = run.progress.stepCombat(binding, run.combat, { token: session.token, tick: action.tick, playing: true,
      player: run.player, emissions: [emission], protection: action.protection }, run.auxiliary);
    assert.ok(outcome.ok);
    return { outcome, tick: action.tick };
  };
  run.injectMainProgress();
  contact();
  run.openDraft();
  const { pending, build } = run.state;
  run.claim({ token: session.token, runId: run.state.runId, nodeId: run.state.nodeId, claimId: pending.claimId,
    expectedBuildRev: build.buildRev, window: run.draftWindow, selectedId: 'P7' });
  run.closeDraft();
  const { approach, bossEntry } = session.definition.layout;
  run.player.point = approach;
  run.progress.move(approach, { x: bossEntry.x - approach.x, y: bossEntry.y - approach.y });
  const entry = contact();
  assert.ok(entry.outcome.entry);
  return { run, session, contact, bossId: entry.outcome.entry.bossSpawnId };
}

function observe(s, profile, seen) {
  const boss = s.run.combat.bossSnapshot(), tick = s.run.combat.actions.snapshot().tick;
  if (!boss) return null;
  const aim = p4Aim(boss), dir = dirOf(aim);
  for (const hit of [false, true]) {
    const name = p4Frame(boss, { tick, facing: dir, moving: hit, hit });
    assert.ok(frames[profile].has(name), `${profile} ${name}`);
    seen.frames.add(name);
  }
  const view = boss[profile], key = view.attack?.pattern ?? view.attack?.key;
  const cues = p4Cues(boss, tick, s.session.queries);
  for (const cue of cues) {
    const paint = cue.paint();
    assert.ok(Array.isArray(paint));
    if (paint.length) seen.paints++;
  }
  if (key && (view.phase === 'windup' || view.phase === 'active')) {
    seen.patterns.add(key);
    if (cues.some(cue => cue.paint().length)) seen.cued.add(key);
  }
  return boss;
}

for (const [profile, minPatterns] of [['archer', 2], ['binder', 2], ['regent', 2]]) {
  test(`${profile}: live snapshots map to atlas frames and paint a cue for every attack seen`, async t => {
    const s = await enterBoss(profile);
    s.run.player.hp = 1e9;
    s.run.player.maxHP = 1e9;
    const seen = { frames: new Set(), patterns: new Set(), cued: new Set(), paints: 0 };
    let transformed = false;
    for (let i = 0; i < 1800; i++) {
      s.contact();
      let boss = observe(s, profile, seen);
      if (!boss || boss.terminal) break;
      // Regent: knock it under 50% once so the freeze/transform clip runs, then keep feeding the presentation clock.
      if (profile === 'regent' && i === 400 && !boss.regent.phase2) s.contact([s.bossId], boss.maxHP * 0.55);
      let guard = 0;
      while (s.run.frozen && guard++ < 40) {
        s.run.advanceFreeze(50, true);
        boss = s.run.combat.bossSnapshot();
        const index = transformIndex(boss);
        if (index !== null) {
          transformed = true;
          assert.ok(frames.regent.has(p4Frame(boss, { tick: 0, facing: 'south', moving: false, hit: false })));
          seen.frames.add(`clip${index}`);
        }
      }
    }
    t.diagnostic(JSON.stringify({ profile, frames: seen.frames.size, patterns: [...seen.patterns], cued: [...seen.cued], paints: seen.paints }));
    assert.ok(seen.patterns.size >= minPatterns, `${profile} patterns ${[...seen.patterns]}`);
    assert.deepEqual([...seen.patterns].filter(key => !seen.cued.has(key)), [], 'every attack seen has a non-empty cue');
    if (profile === 'regent') {
      assert.ok(transformed, 'transform clip observed');
      assert.ok([0, 1, 2, 3, 4].every(i => seen.frames.has(`clip${i}`)), 'all five clip frames reached');
    }
  });
}

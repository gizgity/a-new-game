import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BODY_OCCLUSION, binderFrame, occludesPlayer, p4Alpha, p4Frame, p4Profile, transformIndex } from '../.test-build/dungeon/p4BossArt.js';

const atlas = name => new Set(Object.keys(JSON.parse(readFileSync(`public/assets/dungeon/p4/${name}-v1.json`, 'utf8')).frames));
const frames = { archer: atlas('archer'), binder: atlas('binder'), regent: atlas('regent') };
const dirs = ['south', 'east', 'north', 'west'];
const base = { hp: 100, facing: { x: 0, y: 1 }, terminal: null };
const common = (over = {}) => ({ tick: 100, facing: 'south', moving: false, hit: false, ...over });
const archer = (view, hp = 100) => ({ ...base, hp, archer: { phase: 'approach', attack: null, hollow: null, nail: null, ...view } });
const binder = (view, hp = 100, terminal = null) => ({ ...base, hp, terminal, binder: { phase: 'approach', attack: null, stuck: null, marks: [], ...view } });
const regent = (view, hp = 100) => ({ ...base, hp, regent: { phase: 'approach', attack: null, phase2: false, transform: null, ...view } });

test('every reachable Archer pose exists in the atlas for four facings', () => {
  for (const facing of dirs) {
    const poses = [archer({}), archer({}, 0), archer({ phase: 'step' }), archer({ hollow: { from: 0, until: 150 } }), archer({ hollow: { from: 0, until: 105 } })];
    for (const pattern of ['nail', 'lunge', 'wing', 'cord']) for (const phase of ['windup', 'active', 'recovery']) {
      poses.push(archer({ phase, attack: { pattern } }));
    }
    for (const boss of poses) for (const moving of [false, true]) for (const hit of [false, true]) {
      const frame = p4Frame(boss, common({ facing, moving, hit }));
      assert.ok(frames.archer.has(frame), frame);
    }
  }
});

test('Archer hollow window: collapsed, then rising, then back to the action pose', () => {
  assert.equal(p4Frame(archer({ hollow: { from: 0, until: 150 } }), common()), 'archer/south/stuck/stuck');
  assert.equal(p4Frame(archer({ hollow: { from: 0, until: 105 } }), common()), 'archer/south/stuck/rise');
  assert.equal(p4Frame(archer({ hollow: { from: 0, until: 100 } }), common()), 'archer/south/idle');
  assert.equal(p4Frame(archer({ phase: 'windup', attack: { pattern: 'lunge' } }), common({ hit: true })), 'archer/south/beak/windup');
});

test('every reachable Binder pose exists in the atlas', () => {
  const poses = [binder({}), binder({}, 0), binder({ stuck: { from: 0, until: 220 } })];
  for (const pattern of ['seal', 'descend', 'ring', 'cross', 'burst']) for (const phase of ['windup', 'active', 'recovery']) {
    poses.push(binder({ phase, attack: { pattern, lock: null, strikes: [{ from: 100, until: 101 }] } }));
    poses.push(binder({ phase, attack: { pattern, lock: { x: 1, y: 1 }, strikes: [{ from: 90, until: 96 }] } }));
  }
  for (const boss of poses) for (const hit of [false, true]) assert.ok(frames.binder.has(p4Frame(boss, common({ hit }))));
});

test('Binder maps the approved states and plays the death clip from the terminal tick', () => {
  const at = (pattern, phase, strikes, lock = null) => binder({ phase, attack: { pattern, lock, strikes } });
  assert.equal(binderFrame(at('seal', 'windup', []), common()), 'binder/idle');
  assert.equal(binderFrame(at('descend', 'windup', []), common()), 'binder/rise');
  assert.equal(binderFrame(at('descend', 'active', [{ from: 99, until: 100 }], {}), common()), 'binder/slam');
  assert.equal(binderFrame(at('ring', 'windup', [{ from: 130, until: 136 }]), common()), 'binder/open');
  assert.equal(binderFrame(at('ring', 'active', [{ from: 100, until: 106 }]), common()), 'binder/open_active');
  assert.equal(binderFrame(binder({ stuck: { from: 0, until: 220 } }), common()), 'binder/stuck');
  const dead = tick => binderFrame(binder({}, 0, { tick: 100 }), common({ tick }));
  assert.deepEqual([100, 108, 130].map(dead), ['binder/death_0', 'binder/death_1', 'binder/death_2']);
});

test('every reachable Regent pose exists in the atlas for four facings', () => {
  for (const facing of dirs) {
    const poses = [];
    for (const phase2 of [false, true]) {
      poses.push(regent({ phase2 }), regent({ phase2 }, 0));
      for (const key of ['pierce', 'fan', 'seals', 'slam']) for (const phase of ['windup', 'active', 'recovery']) {
        poses.push(regent({ phase2, phase, attack: { key } }));
      }
    }
    for (const boss of poses) for (const moving of [false, true]) for (const hit of [false, true]) {
      const frame = p4Frame(boss, common({ facing, moving, hit }));
      assert.ok(frames.regent.has(frame), frame);
    }
  }
});

test('Regent keeps phase-1 Seals pose after the latch and the transform clip follows the encounter clock', () => {
  assert.equal(p4Frame(regent({ phase2: true, phase: 'windup', attack: { key: 'seals' } }), common()), 'regent/p1/south/seals/windup');
  assert.equal(p4Frame(regent({ phase2: true, phase: 'windup', attack: { key: 'slam' } }), common()), 'regent/p2/south/slam/windup');
  const clip = elapsedMs => regent({ phase2: true, transform: { elapsedMs, durationMs: 1400, done: false, tick: 9 } });
  assert.deepEqual([0, 279, 280, 700, 1399, 1400].map(ms => transformIndex(clip(ms))), [0, 0, 1, 2, 4, 4]);
  for (const ms of [0, 400, 800, 1200, 1399]) assert.ok(frames.regent.has(p4Frame(clip(ms), common())));
  assert.equal(transformIndex(regent({ transform: { elapsedMs: 1400, durationMs: 1400, done: true, tick: 9 } })), null);
  assert.equal(transformIndex(regent({})), null);
});

test('profile detection and terminal fade', () => {
  assert.equal(p4Profile(archer({})), 'archer');
  assert.equal(p4Profile(binder({})), 'binder');
  assert.equal(p4Profile(regent({})), 'regent');
  assert.equal(p4Profile({ ...base }), null);
  assert.equal(p4Alpha(archer({}), 500), 1);
  const gone = { ...archer({}, 0), terminal: { tick: 100 } };
  assert.equal(p4Alpha(gone, 100), 1);
  assert.ok(p4Alpha(gone, 145) === 0.5);
  assert.equal(p4Alpha(gone, 200), 0);
});

test('occludesPlayer only fades a body whose visible torso covers the Player behind it (P4-PT-01)', () => {
  const box = BODY_OCCLUSION.archer;
  const boss = { x: 200, y: 300 }, q = 0.78;
  // Player directly behind boss torso: fades
  assert.equal(occludesPlayer({ x: 200, y: 260 }, boss, q, box.halfWidth, box.height), true);
  assert.equal(occludesPlayer({ x: 240, y: 260 }, boss, q, box.halfWidth, box.height), true);
  // Player far off to the side (inside old 320px transparent box, outside visible torso): does NOT fade
  assert.equal(occludesPlayer({ x: 320, y: 270 }, boss, q, box.halfWidth, box.height), false);
  // Player in front of boss (larger Y): does NOT fade
  assert.equal(occludesPlayer({ x: 200, y: 310 }, boss, q, box.halfWidth, box.height), false);
  // Player far above boss (above sprite height): does NOT fade
  assert.equal(occludesPlayer({ x: 200, y: 120 }, boss, q, box.halfWidth, box.height), false);
});

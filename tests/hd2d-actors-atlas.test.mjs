import assert from 'node:assert/strict';
import fs from 'node:fs';
import module from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
import {
  FADE_BUCKETS,
  OCCLUDE_FADE_SPEED,
  OCCLUDE_HOLD_SEC,
  OCCLUDE_MIN_ALPHA,
  ThreeAtlasLoader,
  ThreeAtlasRegistry,
  createWebGPUActorMaterialFactory,
  frameOffsetX3d,
  frameOffsetY3d,
  parseAtlasFrames,
  quantizeFadeBucket,
  stepOcclusionFade,
} from '../.test-build/hd2d/src/render/three/ThreeAtlasLoader.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8'));
}

function makeFakeImage(width = 512, height = 512) {
  return { width, height };
}

function makeMinimalAtlasJson(frameName, sourceW = 96, sourceH = 96, trimW = 40, trimH = 40) {
  return {
    frames: {
      [frameName]: {
        frame: { x: 2, y: 2, w: trimW, h: trimH },
        rotated: false,
        trimmed: true,
        spriteSourceSize: {
          x: Math.floor((sourceW - trimW) / 2),
          y: Math.floor((sourceH - trimH) / 2),
          w: trimW,
          h: trimH,
        },
        sourceSize: { w: sourceW, h: sourceH },
      },
    },
    meta: { size: { w: 256, h: 256 } },
  };
}

test('Group 1: parseAtlasFrames scales HD-2D (24 PPU) 1:1 with world units and preserves 16 PPU Boss/legacy', () => {
  const playerJson = readJson('public/assets/hd2d/actors/player-hd2d.json');
  const packJson = readJson('public/assets/hd2d/actors/pack-actors-hd2d.json');

  const playerFrames = parseAtlasFrames(playerJson, 24);
  const playerIdle = playerFrames.get('player/south/idle');
  assert.ok(playerIdle);
  assert.equal(playerIdle.sourceW3d, 144 / 24);
  assert.equal(playerIdle.sourceH3d, 144 / 24);
  assert.ok(Math.abs(playerIdle.sourceW3d - 6.0) < 1e-9);
  assert.ok(Math.abs(playerIdle.sourceH3d - 6.0) < 1e-9);

  // Synthetic 60px body in 144x144 box at 24 PPU -> 2.50 world units (not 3.75 u)
  const syntheticPlayer = parseAtlasFrames(
    makeMinimalAtlasJson('player/south/idle', 144, 144, 42, 60),
    24,
  ).get('player/south/idle');
  assert.ok(syntheticPlayer);
  assert.ok(Math.abs(syntheticPlayer.height3d - 2.5) < 1e-9);
  assert.ok(Math.abs(syntheticPlayer.sourceH3d - 6.0) < 1e-9);
  assert.ok(Math.abs(frameOffsetX3d(syntheticPlayer, 0.5, 1)) < 1e-9);

  const turret0 = playerFrames.get('turret/0');
  assert.ok(turret0);
  assert.ok(Math.abs(turret0.sourceW3d - 72 / 24) < 1e-9);
  assert.ok(Math.abs(turret0.sourceH3d - 60 / 24) < 1e-9);
  assert.ok(Math.abs(turret0.sourceW3d - 3.0) < 1e-9);
  assert.ok(Math.abs(turret0.sourceH3d - 2.5) < 1e-9);

  const packFrames = parseAtlasFrames(packJson, 24);
  const gruntIdle = packFrames.get('grunt/escort-white/south/idle');
  assert.ok(gruntIdle);
  assert.ok(Math.abs(gruntIdle.sourceW3d - 216 / 24) < 1e-9);
  assert.ok(Math.abs(gruntIdle.sourceH3d - 216 / 24) < 1e-9);
  assert.ok(Math.abs(gruntIdle.sourceH3d - 9.0) < 1e-9);

  const syntheticGrunt = parseAtlasFrames(
    makeMinimalAtlasJson('grunt/escort-white/south/idle', 216, 216, 48, 54),
    24,
  ).get('grunt/escort-white/south/idle');
  assert.ok(syntheticGrunt);
  assert.ok(Math.abs(syntheticGrunt.height3d - 2.25) < 1e-9);
  assert.ok(Math.abs(frameOffsetY3d(syntheticGrunt, 2 / 3, 1) - (9 * (2 / 3) - 108 / 24)) < 1e-9);

  // Default pixelsPerWorldUnit = 16 preserves Boss & legacy 1:1
  const wardenDefault = parseAtlasFrames(
    makeMinimalAtlasJson('boss/south/idle', 192, 192, 76, 76),
  ).get('boss/south/idle');
  assert.ok(wardenDefault);
  assert.equal(wardenDefault.sourceW3d, 192 / 16);
  assert.equal(wardenDefault.sourceH3d, 192 / 16);
  assert.equal(wardenDefault.height3d, 76 / 16);

  const regentDefault = parseAtlasFrames(
    makeMinimalAtlasJson('regent/p1/south/idle', 384, 384, 160, 180),
    16,
  ).get('regent/p1/south/idle');
  assert.ok(regentDefault);
  assert.equal(regentDefault.sourceW3d, 24);
  assert.equal(regentDefault.sourceH3d, 24);
});

test('Group 2: player-hd2d (92), pack-actors-hd2d (500), and bindings-v1.json satisfy K-A2 coverage', () => {
  const playerAtlas = readJson('public/assets/hd2d/actors/player-hd2d.json');
  const packAtlas = readJson('public/assets/hd2d/actors/pack-actors-hd2d.json');
  const bindings = readJson('docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json');

  assert.equal(bindings.schemaVersion, 2);
  assert.equal(bindings.contract, 'K-A2');
  assert.equal(bindings.atlases.player.pixelsPerWorldUnit, 24);
  assert.equal(bindings.atlases.pack.pixelsPerWorldUnit, 24);
  assert.deepEqual(bindings.atlases.player.player.pivotNormalized, [0.5, 0.625]);
  assert.deepEqual(bindings.atlases.player.turret.pivotNormalized, [0.5, 0.7]);
  assert.deepEqual(bindings.atlases.pack.pivotNormalized, [0.5, 2 / 3]);

  const playerFrameNames = Object.keys(playerAtlas.frames);
  assert.equal(playerFrameNames.length, 116);

  const dirs = ['south', 'east', 'north', 'west'];
  const playerPoses = bindings.atlases.player.player.poses;
  assert.equal(playerPoses.length, 19);
  for (const dir of dirs) {
    for (const pose of playerPoses) {
      const key = `player/${dir}/${pose}`;
      const entry = playerAtlas.frames[key];
      assert.ok(entry, `Missing player frame: ${key}`);
      assert.equal(entry.rotated, false);
      assert.deepEqual(entry.sourceSize, { w: 144, h: 144 });
    }
  }
  for (let i = 0; i < 16; i++) {
    const key = `turret/${i}`;
    const entry = playerAtlas.frames[key];
    assert.ok(entry, `Missing turret frame: ${key}`);
    assert.equal(entry.rotated, false);
    assert.deepEqual(entry.sourceSize, { w: 72, h: 60 });
  }

  const packFrameNames = Object.keys(packAtlas.frames);
  assert.equal(packFrameNames.length, 500);

  const variants = bindings.atlases.pack.variants;
  assert.equal(variants.length, 17);

  const gruntEscortWhite = variants.find(v => v.id === 'grunt/escort-white');
  assert.ok(gruntEscortWhite);
  assert.equal(gruntEscortWhite.reinforcementScale, 1.1111111111111112);

  let affixVariantCount = 0;
  let volatileVariantCount = 0;
  for (const variant of variants) {
    for (const dir of dirs) {
      const dirEntry = variant.directions[dir];
      assert.ok(dirEntry, `Missing direction ${dir} on ${variant.id}`);

      const basePoses = ['idle', 'move', 'windup', 'attack', 'hit', 'death'];
      for (const pose of basePoses) {
        assert.ok(packAtlas.frames[dirEntry[pose]], `Missing frame ${dirEntry[pose]}`);
      }

      if (variant.role === 'volatile') {
        assert.equal(dirEntry.recovery, null);
        assert.ok(dirEntry.terminal?.selfDetonated);
        assert.ok(dirEntry.terminal?.killed);
        assert.ok(packAtlas.frames[dirEntry.terminal.selfDetonated]);
        assert.ok(packAtlas.frames[dirEntry.terminal.killed]);
      } else {
        assert.ok(dirEntry.recovery);
        assert.ok(packAtlas.frames[dirEntry.recovery]);
      }

      if (variant.variant === 'leader-blue' || variant.variant === 'leader-amber') {
        assert.ok(dirEntry.activeAffix, `Missing activeAffix on ${variant.id}/${dir}`);
        for (const affixKey of ['spines', 'delayedMarks', 'snareLine']) {
          const affix = dirEntry.activeAffix[affixKey];
          assert.ok(affix?.windup, `Missing ${affixKey}.windup on ${variant.id}/${dir}`);
          assert.ok(affix?.commit, `Missing ${affixKey}.commit on ${variant.id}/${dir}`);
          assert.ok(packAtlas.frames[affix.windup]);
          assert.ok(packAtlas.frames[affix.commit]);
        }
      }
    }

    if (variant.role === 'volatile') volatileVariantCount++;
    if (variant.variant === 'leader-blue' || variant.variant === 'leader-amber') affixVariantCount++;
  }

  assert.equal(affixVariantCount, 6);
  assert.equal(volatileVariantCount, 2);
});

test('Group 3: quantizeFadeBucket and stepOcclusionFade hysteresis/speed behave cleanly without allocations', () => {
  assert.deepEqual(FADE_BUCKETS, [1.0, 0.82, 0.66, 0.5, 0.34]);
  assert.equal(OCCLUDE_MIN_ALPHA, 0.34);
  assert.equal(OCCLUDE_FADE_SPEED, 11.0);
  assert.equal(OCCLUDE_HOLD_SEC, 0.08);

  assert.equal(quantizeFadeBucket(1.0), 0);
  assert.equal(quantizeFadeBucket(0.91), 0);
  assert.equal(quantizeFadeBucket(0.909), 1);
  assert.equal(quantizeFadeBucket(0.74), 1);
  assert.equal(quantizeFadeBucket(0.739), 2);
  assert.equal(quantizeFadeBucket(0.58), 2);
  assert.equal(quantizeFadeBucket(0.579), 3);
  assert.equal(quantizeFadeBucket(0.42), 3);
  assert.equal(quantizeFadeBucket(0.419), 4);
  assert.equal(quantizeFadeBucket(0.34), 4);
  assert.equal(quantizeFadeBucket(0.0), 4);

  const state = { fadeAlpha: 1.0, occludedHoldSec: 0 };
  const ret1 = stepOcclusionFade(state.fadeAlpha, state.occludedHoldSec, true, 0.02, state);
  assert.equal(ret1, state);
  assert.equal(state.occludedHoldSec, 0.08);
  assert.ok(Math.abs(state.fadeAlpha - (1.0 - 11.0 * 0.02)) < 1e-9);

  // Continue fading to floor 0.34
  stepOcclusionFade(state.fadeAlpha, state.occludedHoldSec, true, 0.05, state);
  assert.ok(Math.abs(state.fadeAlpha - 0.34) < 1e-9);
  assert.equal(state.occludedHoldSec, 0.08);

  // Stop occluding: hold prevents immediate fade-back for 0.08s
  stepOcclusionFade(state.fadeAlpha, state.occludedHoldSec, false, 0.05, state);
  assert.ok(Math.abs(state.fadeAlpha - 0.34) < 1e-9);
  assert.ok(Math.abs(state.occludedHoldSec - 0.03) < 1e-9);

  // Remaining hold drains before target switches to 1.0
  stepOcclusionFade(state.fadeAlpha, state.occludedHoldSec, false, 0.04, state);
  assert.equal(state.occludedHoldSec, 0);
  assert.ok(Math.abs(state.fadeAlpha - 0.34) < 1e-9);

  // Next unoccluded step fades smoothly back toward 1.0 at 11.0/s
  stepOcclusionFade(state.fadeAlpha, state.occludedHoldSec, false, 0.03, state);
  assert.ok(Math.abs(state.fadeAlpha - (0.34 + 11.0 * 0.03)) < 1e-9);

  // Complete fade back to 1.0
  stepOcclusionFade(state.fadeAlpha, state.occludedHoldSec, false, 0.05, state);
  assert.equal(state.fadeAlpha, 1.0);
});

test('Group 4a: ThreeAtlasLoader loads HD-2D + boss in parallel and handles selective fallbacks cleanly', async () => {
  const playerJson = makeMinimalAtlasJson('player/south/idle', 144, 144, 60, 60);
  const packJson = makeMinimalAtlasJson('grunt/escort-white/south/idle', 216, 216, 54, 54);
  const legacyPlayerJson = makeMinimalAtlasJson('player/south/idle', 96, 96, 40, 40);
  const legacySkillsJson = makeMinimalAtlasJson('turret/0', 48, 40, 24, 24);
  const legacyPackJson = makeMinimalAtlasJson('grunt/escort-white/south/idle', 144, 144, 36, 36);
  const bossJson = makeMinimalAtlasJson('archer/south/idle', 480, 480, 180, 180);

  const requested = [];
  const controller = new AbortController();
  const registry = await ThreeAtlasLoader.load(
    p => {
      requested.push(p);
      return `/${p}`;
    },
    'archer',
    controller.signal,
    {
      loadJson: async url => {
        if (url.includes('player-hd2d')) return playerJson;
        if (url.includes('pack-actors-hd2d')) return packJson;
        return bossJson;
      },
      loadImage: async () => makeFakeImage(),
    },
  );

  assert.ok(registry.get('player-hd2d'));
  assert.ok(registry.get('pack-actors-hd2d'));
  assert.ok(registry.get('archer-v1'));
  assert.equal(registry.get('occult-actors'), undefined);
  assert.equal(registry.get('dungeon-p3-skills'), undefined);
  assert.equal(registry.get('pack-actors-v1'), undefined);
  assert.equal(registry.get('chain-warden-v1'), undefined);
  assert.equal(registry.require('player-hd2d').getFrame('player/south/idle')?.sourceH3d, 6);
  assert.equal(registry.require('pack-actors-hd2d').getFrame('grunt/escort-white/south/idle')?.sourceH3d, 9);
  assert.equal(registry.require('archer-v1').getFrame('archer/south/idle')?.sourceH3d, 20);
  assert.ok(requested.every(p => !p.includes('occult-actors') && !p.includes('pack-actors-v1')));
  registry.dispose();

  // Selective fallback: player-hd2d fails + pack-actors-hd2d fails -> warns & loads legacy without throwing
  const warned = [];
  const origWarn = console.warn;
  console.warn = (...args) => warned.push(args);
  try {
    const fallbackRegistry = await ThreeAtlasLoader.load(
      p => p,
      'warden',
      controller.signal,
      {
        loadJson: async url => {
          if (url.includes('player-hd2d') || url.includes('pack-actors-hd2d')) {
            throw new Error(`404 ${url}`);
          }
          if (url.includes('occult-actors')) return legacyPlayerJson;
          if (url.includes('skills-v1')) return legacySkillsJson;
          if (url.includes('pack-actors-v1')) return legacyPackJson;
          return bossJson;
        },
        loadImage: async () => makeFakeImage(),
      },
    );

    assert.equal(warned.length, 2);
    assert.equal(fallbackRegistry.get('player-hd2d'), undefined);
    assert.equal(fallbackRegistry.get('pack-actors-hd2d'), undefined);
    assert.ok(fallbackRegistry.get('occult-actors'));
    assert.ok(fallbackRegistry.get('dungeon-p3-skills'));
    assert.ok(fallbackRegistry.get('pack-actors-v1'));
    assert.ok(fallbackRegistry.get('chain-warden-v1'));
    assert.equal(fallbackRegistry.require('occult-actors').getFrame('player/south/idle')?.sourceH3d, 6);
    assert.equal(fallbackRegistry.require('pack-actors-v1').getFrame('grunt/escort-white/south/idle')?.sourceH3d, 9);
    fallbackRegistry.dispose();
  } finally {
    console.warn = origWarn;
  }

  // Boss failure rejects and disposes already-loaded atlases
  let matDisposedOnBossFail = 0;
  let texDisposedOnBossFail = 0;
  const origTexDispose = THREE.Texture.prototype.dispose;
  const origMatDispose = THREE.Material.prototype.dispose;
  THREE.Texture.prototype.dispose = function patchedTex() {
    texDisposedOnBossFail++;
    return origTexDispose.call(this);
  };
  THREE.Material.prototype.dispose = function patchedMat() {
    matDisposedOnBossFail++;
    return origMatDispose.call(this);
  };
  try {
    await assert.rejects(
      () =>
        ThreeAtlasLoader.load(p => p, 'warden', controller.signal, {
          loadJson: async url => {
            if (url.includes('boss-warden-hd2d')) throw new Error('boss missing');
            return playerJson;
          },
          loadImage: async () => makeFakeImage(),
        }),
      /boss missing/,
    );
    assert.equal(texDisposedOnBossFail, 2);
    // Each of the 2 loaded atlases has 10 bucket materials + 1 depth material = 11 materials
    assert.equal(matDisposedOnBossFail, 22);
  } finally {
    THREE.Texture.prototype.dispose = origTexDispose;
    THREE.Material.prototype.dispose = origMatDispose;
  }
});

test('Group 4b: AbortSignal rejects with AbortError and disposes partial resources', async () => {
  const preAborted = new AbortController();
  preAborted.abort();
  let jsonCalls = 0;
  await assert.rejects(
    () =>
      ThreeAtlasLoader.load(p => p, 'warden', preAborted.signal, {
        loadJson: async () => {
          jsonCalls++;
          return makeMinimalAtlasJson('x');
        },
        loadImage: async () => makeFakeImage(),
      }),
    err => err && err.name === 'AbortError',
  );
  assert.equal(jsonCalls, 0);

  const midAbort = new AbortController();
  let texDisposed = 0;
  let matDisposed = 0;
  const origTexDispose = THREE.Texture.prototype.dispose;
  const origMatDispose = THREE.Material.prototype.dispose;
  THREE.Texture.prototype.dispose = function patchedTex() {
    texDisposed++;
    return origTexDispose.call(this);
  };
  THREE.Material.prototype.dispose = function patchedMat() {
    matDisposed++;
    return origMatDispose.call(this);
  };

  const pendingBoss = [];
  try {
    const loadPromise = ThreeAtlasLoader.load(p => p, 'warden', midAbort.signal, {
      loadJson: async url => {
        if (url.includes('boss-warden-hd2d')) {
          return new Promise((_, reject) => pendingBoss.push(() => reject(new Error('late'))));
        }
        return makeMinimalAtlasJson('player/south/idle', 144, 144, 60, 60);
      },
      loadImage: async () => makeFakeImage(),
    });

    await new Promise(resolve => setTimeout(resolve, 10));
    midAbort.abort();

    await assert.rejects(
      () => loadPromise,
      err => err && err.name === 'AbortError',
    );
    assert.equal(texDisposed, 2);
    assert.equal(matDisposed, 22);
  } finally {
    for (const rejectPending of pendingBoss) rejectPending();
    THREE.Texture.prototype.dispose = origTexDispose;
    THREE.Material.prototype.dispose = origMatDispose;
  }
});

test('Group 4c: 10 material buckets, WebGL2 depth, WebGPU maskShadowNode, and idempotent ThreeAtlasRegistry.dispose()', async () => {
  const controller = new AbortController();
  const sampleJson = makeMinimalAtlasJson('player/south/idle', 144, 144, 60, 60);

  // Verify WebGPU material factory produces MeshStandardNodeMaterial with maskShadowNode & DoubleSide
  const webgpuFactory = await createWebGPUActorMaterialFactory();
  const registry = await ThreeAtlasLoader.load(p => p, 'warden', controller.signal, {
    backend: 'webgpu',
    materialFactory: webgpuFactory,
    loadJson: async () => sampleJson,
    loadImage: async () => makeFakeImage(),
  });

  const atlas = registry.require('player-hd2d');
  assert.equal(atlas.materials.normalBuckets.length, 5);
  assert.equal(atlas.materials.hitBuckets.length, 5);
  assert.equal(atlas.materials.normal, atlas.materials.normalBuckets[0]);
  assert.equal(atlas.materials.fade, atlas.materials.normalBuckets[4]);
  assert.equal(atlas.materials.hit, atlas.materials.hitBuckets[0]);
  assert.equal(atlas.materials.fadeHit, atlas.materials.hitBuckets[4]);

  assert.equal(atlas.materials.depth.alphaTest, 0.5);
  assert.equal(atlas.materials.depth.side, THREE.DoubleSide);

  for (let i = 0; i < 5; i++) {
    const nMat = atlas.materials.normalBuckets[i];
    const hMat = atlas.materials.hitBuckets[i];
    for (const mat of [nMat, hMat]) {
      assert.equal(mat.opacity, FADE_BUCKETS[i]);
      assert.equal(mat.transparent, i > 0);
      assert.equal(mat.depthWrite, i === 0);
      assert.equal(mat.alphaTest, 0.5);
      assert.equal(mat.side, THREE.DoubleSide);
      assert.equal(mat.shadowSide, THREE.DoubleSide);
      assert.equal(mat.forceSinglePass, true);
      assert.ok(mat.maskShadowNode, 'WebGPU material bucket must configure maskShadowNode');
    }
  }

  // Track exact dispose counts across all 3 atlases (3 * (5 + 5 + 1) = 33 materials, 3 textures)
  const counts = new Map();
  for (const key of ['player-hd2d', 'pack-actors-hd2d', 'chain-warden-v1']) {
    const entry = registry.require(key);
    const items = [
      ...entry.materials.normalBuckets,
      ...entry.materials.hitBuckets,
      entry.materials.depth,
      entry.texture,
    ];
    for (const item of items) {
      counts.set(item, 0);
      const orig = item.dispose.bind(item);
      item.dispose = () => {
        counts.set(item, (counts.get(item) ?? 0) + 1);
        orig();
      };
    }
  }

  registry.dispose();
  registry.dispose();

  assert.equal(counts.size, 36);
  for (const count of counts.values()) {
    assert.equal(count, 1);
  }
});

if (typeof module.registerHooks === 'function') {
  test('Group 4d: ThreeActorLayer routes HD-2D vs fallback, applies smooth fade, clears depth on flat, and disposes cleanly', async () => {
    const hd2dBuildDir = pathToFileURL(path.join(ROOT_DIR, '.test-build', 'hd2d')).href;
    const hook = module.registerHooks({
      resolve(specifier, context, nextResolve) {
        if (
          specifier.endsWith('.json') &&
          context.parentURL &&
          context.parentURL.startsWith(hd2dBuildDir)
        ) {
          const parentPath = fileURLToPath(context.parentURL);
          const relFromBuild = path.relative(
            path.join(ROOT_DIR, '.test-build', 'hd2d'),
            path.resolve(path.dirname(parentPath), specifier),
          );
          const realJsonPath = path.join(ROOT_DIR, relFromBuild);
          return { url: pathToFileURL(realJsonPath).href, shortCircuit: true };
        }
        if (
          (specifier.startsWith('./') || specifier.startsWith('../')) &&
          !path.extname(specifier) &&
          context.parentURL &&
          context.parentURL.startsWith(hd2dBuildDir)
        ) {
          return nextResolve(`${specifier}.js`, context);
        }
        return nextResolve(specifier, context);
      },
      load(url, context, nextLoad) {
        if (url.endsWith('.json')) {
          const raw = fs.readFileSync(fileURLToPath(url), 'utf8');
          const parsed = JSON.parse(raw);
          const namedExports = Object.keys(parsed)
            .filter(key => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key))
            .map(key => `export const ${key} = _data[${JSON.stringify(key)}];`)
            .join('\n');
          return {
            format: 'module',
            source: `const _data = ${raw};\nexport default _data;\n${namedExports}\n`,
            shortCircuit: true,
          };
        }
        return nextLoad(url, context);
      },
    });

    try {
      const { ThreeActorLayer, stepOcclusionFade: layerStepFade } = await import(
        '../.test-build/hd2d/src/render/three/ThreeActorLayer.js'
      );
      assert.equal(layerStepFade, stepOcclusionFade);

      const playerAtlasJson = readJson('public/assets/hd2d/actors/player-hd2d.json');
      const packAtlasJson = readJson('public/assets/hd2d/actors/pack-actors-hd2d.json');
      const wardenJson = makeMinimalAtlasJson('boss/south/idle', 192, 192, 76, 76);
      wardenJson.frames['warden/hook/head'] = wardenJson.frames['boss/south/idle'];

      const controller = new AbortController();
      const registry = await ThreeAtlasLoader.load(p => p, 'warden', controller.signal, {
        loadJson: async url => {
          if (url.includes('player-hd2d')) return playerAtlasJson;
          if (url.includes('pack-actors-hd2d')) return packAtlasJson;
          return wardenJson;
        },
        loadImage: async () => makeFakeImage(),
      });

      const scene = new THREE.Scene();
      const world = {
        packAnchors: [
          {
            members: [
              {
                memberId: 'm-0',
                role: 'grunt',
                leader: false,
                rarity: 'white',
                x: 100,
                y: 84, // just north/behind or occluding player
              },
            ],
          },
        ],
      };

      const layer = new ThreeActorLayer(scene, registry, world, 'warden', 'webgl2');
      const frame = {
        camera: {
          visibleRect: { x: 0, y: 0, width: 400, height: 400 },
        },
        player: { x: 100, y: 76 },
        angle: Math.PI / 2,
        moving: false,
        aim: null,
        deltaMs: 30,
        skillFrame: {
          pose: { id: 'A3', stage: 'commit', angle: Math.PI / 2 },
          sources: { totem: { center: { x: 120, y: 120 }, direction: { x: 1, y: 0 }, cast: 1 } },
        },
      };

      layer.render(frame);
      assert.equal(layer.visibleCount, 1);

      // Player pose 'pulse' resolves from player-hd2d, turret resolves from player-hd2d, static preview resolves from pack-actors-hd2d
      const playerAtlas = registry.require('player-hd2d');
      const packAtlas = registry.require('pack-actors-hd2d');
      const playerAnchor = layer.group.children[0];
      const turretAnchor = layer.group.children[1];
      const firstPoolAnchor = layer.group.children[4];
      assert.equal(playerAnchor.visible, true);
      assert.equal(playerAnchor.children[0].material, playerAtlas.materials.normalBuckets[0]);
      assert.equal(turretAnchor.visible, true);
      assert.equal(turretAnchor.children[0].material, playerAtlas.materials.normalBuckets[0]);
      assert.equal(firstPoolAnchor.visible, true);
      // Enemy stays 100% solid/opaque (bucket 0) when Player stands behind it, matching Boss occlusion
      assert.equal(firstPoolAnchor.children[0].material, packAtlas.materials.normalBuckets[0]);

      // Verify flat === true disables castShadow and clears customDepthMaterial
      const hookCard = layer.hookCard;
      const binderAtlas = registry.require('chain-warden-v1');
      layer.applyCard(hookCard, binderAtlas, 'warden/hook/head', 0.5, 0.5, 1, 1, false, 1.0, true);
      assert.equal(hookCard.mesh.castShadow, false);
      assert.equal(hookCard.mesh.customDepthMaterial, undefined);

      layer.dispose();
      layer.dispose();
      registry.dispose();
    } finally {
      hook.deregister();
    }
  });
}

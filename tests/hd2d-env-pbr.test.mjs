import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  loadThreeEnvironmentAssets,
  disposeThreeEnvironmentAssets,
} from '../.test-build/hd2d/src/render/three/ThreeEnvironmentAssets.js';
import {
  ThreeDungeonEnvironment,
  FLOOR_UV_SCALE,
  PILLAR_TOP_Y,
  BRAZIER_BOWL_Y,
  BRAZIER_FLAME_Y,
} from '../.test-build/hd2d/src/render/three/ThreeDungeonEnvironment.js';

function createFakeImage() {
  return { width: 256, height: 256 };
}

function collectAllTextures(assets) {
  return [
    assets.floor.diffuse,
    assets.floor.normal,
    assets.floor.roughness,
    assets.floor.emissive,
    assets.wall.diffuse,
    assets.wall.normal,
    assets.wall.roughness,
    assets.wall.emissive,
    assets.gateBarrier.diffuse,
    assets.gateBarrier.emissive,
    assets.ritualEmissive,
    assets.brazier.diffuse,
    assets.brazier.normal,
    assets.brazier.roughness,
    assets.brazier.flameEmissive,
  ];
}

function createTestWorld() {
  // 16x16 walkable box with outer perimeter walls & corners so pillars + braziers spawn
  const width = 16;
  const height = 16;
  const rows = [];
  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      const inner = x >= 2 && x <= 13 && y >= 2 && y <= 13;
      row += inner ? '1' : '0';
    }
    rows.push(row);
  }
  return {
    grid: { width, height, rows },
    layout: {
      entry: { x: 80, y: 128 },
      entryHeading: { x: 1, y: 0 },
      boss: { x: 176, y: 128 },
      gate: { x: 144, y: 128 },
      gateEnds: [
        { x: 144, y: 112 },
        { x: 144, y: 144 },
      ],
      edges: [
        { from: 'r0', to: 'r1' },
        { from: 'r0', to: 'r2' },
        { from: 'r0', to: 'r3' },
      ],
      regions: [{ id: 'r0', x: 112, y: 128 }],
    },
  };
}

test('loadThreeEnvironmentAssets loads 15 textures with exact colorSpace, wrapping, filtering, and anisotropy', async () => {
  const requested = [];
  const controller = new AbortController();
  const result = await loadThreeEnvironmentAssets(
    path => {
      requested.push(path);
      return `/${path}`;
    },
    controller.signal,
    8,
    async () => createFakeImage(),
  );

  assert.equal(requested.length, 15);
  assert.equal(result.usedFallback, false);
  assert.deepEqual(result.failedPaths, []);
  assert.ok(result.assets);

  const { assets } = result;
  const all = collectAllTextures(assets);
  assert.equal(all.length, 15);

  const colorTextures = [
    assets.floor.diffuse,
    assets.floor.emissive,
    assets.wall.diffuse,
    assets.wall.emissive,
    assets.gateBarrier.diffuse,
    assets.gateBarrier.emissive,
    assets.ritualEmissive,
    assets.brazier.diffuse,
    assets.brazier.flameEmissive,
  ];
  for (const tex of colorTextures) {
    assert.equal(tex.colorSpace, THREE.SRGBColorSpace);
    assert.equal(tex.magFilter, THREE.NearestFilter);
    assert.equal(tex.minFilter, THREE.NearestFilter);
    assert.equal(tex.generateMipmaps, false);
    assert.equal(tex.anisotropy, 1);
  }

  const pbrTextures = [
    assets.floor.normal,
    assets.floor.roughness,
    assets.wall.normal,
    assets.wall.roughness,
    assets.brazier.normal,
    assets.brazier.roughness,
  ];
  for (const tex of pbrTextures) {
    assert.equal(tex.colorSpace, THREE.NoColorSpace);
    assert.equal(tex.magFilter, THREE.LinearFilter);
    assert.equal(tex.minFilter, THREE.LinearMipmapLinearFilter);
    assert.equal(tex.generateMipmaps, true);
    assert.equal(tex.anisotropy, 4);
  }

  // ClampToEdgeWrapping for ritual & flame; RepeatWrapping for tileable textures
  assert.equal(assets.ritualEmissive.wrapS, THREE.ClampToEdgeWrapping);
  assert.equal(assets.ritualEmissive.wrapT, THREE.ClampToEdgeWrapping);
  assert.equal(assets.brazier.flameEmissive.wrapS, THREE.ClampToEdgeWrapping);
  assert.equal(assets.brazier.flameEmissive.wrapT, THREE.ClampToEdgeWrapping);
  for (const tex of [
    assets.floor.diffuse,
    assets.wall.normal,
    assets.gateBarrier.diffuse,
    assets.gateBarrier.emissive,
    assets.brazier.diffuse,
  ]) {
    assert.equal(tex.wrapS, THREE.RepeatWrapping);
    assert.equal(tex.wrapT, THREE.RepeatWrapping);
  }

  // Verify maxAnisotropy < 4 is respected
  const lowAniso = await loadThreeEnvironmentAssets(
    path => path,
    controller.signal,
    2,
    async () => createFakeImage(),
  );
  assert.equal(lowAniso.assets.floor.normal.anisotropy, 2);
  disposeThreeEnvironmentAssets(assets);
  disposeThreeEnvironmentAssets(lowAniso.assets);
});

test('loadThreeEnvironmentAssets falls back safely on failed texture and disposes partial textures', async () => {
  const controller = new AbortController();
  let disposedCount = 0;
  const origDispose = THREE.Texture.prototype.dispose;
  THREE.Texture.prototype.dispose = function patchedDispose() {
    disposedCount++;
    return origDispose.call(this);
  };

  const warned = [];
  const origWarn = console.warn;
  console.warn = (...args) => warned.push(args);

  try {
    const result = await loadThreeEnvironmentAssets(
      path => path,
      controller.signal,
      4,
      async url => {
        if (url.endsWith('wall-normal.png')) {
          throw new Error('404 Not Found');
        }
        return createFakeImage();
      },
    );

    assert.equal(result.usedFallback, true);
    assert.equal(result.assets, null);
    assert.deepEqual(result.failedPaths, ['assets/hd2d/env/wall-normal.png']);
    assert.equal(disposedCount, 14);
    assert.equal(warned.length, 1);
  } finally {
    THREE.Texture.prototype.dispose = origDispose;
    console.warn = origWarn;
  }
});

test('loadThreeEnvironmentAssets handles AbortSignal before and during load and disposes created textures', async () => {
  const preAborted = new AbortController();
  preAborted.abort();
  let called = 0;
  await assert.rejects(
    () =>
      loadThreeEnvironmentAssets(
        path => path,
        preAborted.signal,
        4,
        async () => {
          called++;
          return createFakeImage();
        },
      ),
    err => err && err.name === 'AbortError',
  );
  assert.equal(called, 0);

  const midAbort = new AbortController();
  let disposedCount = 0;
  const origDispose = THREE.Texture.prototype.dispose;
  THREE.Texture.prototype.dispose = function patchedDispose() {
    disposedCount++;
    return origDispose.call(this);
  };

  let resolvedCount = 0;
  const pendingResolvers = [];
  try {
    const loadPromise = loadThreeEnvironmentAssets(
      path => path,
      midAbort.signal,
      4,
      async url => {
        if (resolvedCount < 5) {
          resolvedCount++;
          return createFakeImage();
        }
        return new Promise((_, reject) => {
          pendingResolvers.push(() => reject(new Error(`aborted:${url}`)));
        });
      },
    );

    // Wait a microtask tick so the first 5 textures resolve and create THREE.Texture instances
    await new Promise(resolve => setTimeout(resolve, 10));
    midAbort.abort();

    await assert.rejects(
      () => loadPromise,
      err => err && err.name === 'AbortError',
    );
    assert.equal(disposedCount, 5);
  } finally {
    for (const rejectPending of pendingResolvers) rejectPending();
    THREE.Texture.prototype.dispose = origDispose;
  }
});

test('disposeThreeEnvironmentAssets is idempotent and disposes all 15 textures once', async () => {
  const controller = new AbortController();
  const { assets } = await loadThreeEnvironmentAssets(
    path => path,
    controller.signal,
    4,
    async () => createFakeImage(),
  );
  assert.ok(assets);

  const disposeCalls = new Map();
  for (const tex of collectAllTextures(assets)) {
    disposeCalls.set(tex, 0);
    const orig = tex.dispose.bind(tex);
    tex.dispose = () => {
      disposeCalls.set(tex, (disposeCalls.get(tex) ?? 0) + 1);
      orig();
    };
  }

  disposeThreeEnvironmentAssets(assets);
  disposeThreeEnvironmentAssets(assets);
  disposeThreeEnvironmentAssets(null);

  for (const count of disposeCalls.values()) {
    assert.equal(count, 1);
  }
});

test('ThreeDungeonEnvironment enforces UV 0.25, brazier heights (3.40/3.59/3.90), materialFactory, and idempotent dispose', async () => {
  assert.equal(FLOOR_UV_SCALE, 0.25);
  assert.equal(PILLAR_TOP_Y, 3.4);
  assert.equal(BRAZIER_BOWL_Y, 3.59);
  assert.equal(BRAZIER_FLAME_Y, 3.9);

  const controller = new AbortController();
  const { assets } = await loadThreeEnvironmentAssets(
    path => path,
    controller.signal,
    4,
    async () => createFakeImage(),
  );
  assert.ok(assets);

  const factoryCalls = [];
  const materialFactory = {
    createWallMaterial(textures, playerPos) {
      factoryCalls.push({ textures, playerPos });
      return new THREE.MeshStandardMaterial({
        map: textures.map,
        normalMap: textures.normalMap,
        roughnessMap: textures.roughnessMap,
        emissiveMap: textures.emissiveMap,
        emissiveIntensity: textures.emissiveIntensity ?? 0.15,
      });
    },
  };

  const scene = new THREE.Scene();
  const world = createTestWorld();
  const env = new ThreeDungeonEnvironment(scene, world, 'test-token', materialFactory, assets);

  assert.ok(factoryCalls.length >= 2, 'materialFactory.createWallMaterial must be invoked for wall sides & caps');
  assert.equal(factoryCalls[0].textures.emissiveMap, assets.wall.emissive);
  assert.equal(factoryCalls[0].textures.emissiveIntensity, 0.15);
  assert.ok(env.drawCalls <= 9);
  assert.ok(env.lightAnchors.length > 0);

  // Verify floor UV scaling is 0.25 (4x4 cells per tile)
  const floorMesh = env.group.children[0];
  const uvAttr = floorMesh.geometry.getAttribute('uv');
  // First open tile starts at x=2, y=2 -> u0 = 2 * 0.25 = 0.5, v0 = 2 * 0.25 = 0.5
  assert.equal(uvAttr.getX(0), 0.5);
  assert.equal(uvAttr.getY(0), 0.5);

  // Verify brazier bowl (Y=3.59) and flame (Y=3.90) instance matrices
  const instancedMeshes = env.group.children.filter(c => c instanceof THREE.InstancedMesh);
  const flameMesh = instancedMeshes[instancedMeshes.length - 1];
  const bowlMesh = instancedMeshes[instancedMeshes.length - 2];
  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();

  bowlMesh.getMatrixAt(0, mat);
  mat.decompose(pos, quat, scl);
  assert.ok(Math.abs(pos.y - 3.59) < 1e-6);

  flameMesh.getMatrixAt(0, mat);
  mat.decompose(pos, quat, scl);
  assert.ok(Math.abs(pos.y - 3.9) < 1e-6);

  // Update gate & flicker cycle without throwing
  env.update('open', { x: 80, y: 128 }, 16.6);
  env.update('engaged', { x: 80, y: 128 }, 16.6);

  // Idempotent dispose releases all 15 textures once
  let texDisposeCount = 0;
  for (const tex of collectAllTextures(assets)) {
    const orig = tex.dispose.bind(tex);
    tex.dispose = () => {
      texDisposeCount++;
      orig();
    };
  }
  env.dispose();
  env.dispose();
  assert.equal(texDisposeCount, 15);

  // Verify procedural fallback (envAssets = null) constructs, updates, and disposes cleanly
  const fallbackScene = new THREE.Scene();
  const fallbackEnv = new ThreeDungeonEnvironment(fallbackScene, world, 'fallback-token', undefined, null);
  fallbackEnv.update('cleared', { x: 80, y: 128 }, 16.6);
  fallbackEnv.dispose();
  fallbackEnv.dispose();
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { WorldCamera, fixtureLanes } from '../.test-build/hd2d/src/game/dungeon/camera.js';
import { resolveRendererKind } from '../.test-build/hd2d/src/render/createAdapter.js';
import { SCALE, ThreeCameraRig } from '../.test-build/hd2d/src/render/three/ThreeCameraRig.js';

test('resolveRendererKind always resolves to three (sole HD-2D renderer since H-P6)', () => {
  assert.equal(resolveRendererKind('?renderer=three'), 'three');
  assert.equal(resolveRendererKind('?foo=1&renderer=three'), 'three');
  assert.equal(resolveRendererKind(''), 'three');
  assert.equal(resolveRendererKind('?renderer=phaser'), 'three');
  assert.equal(resolveRendererKind('?renderer=unknown'), 'three');
});

test('WorldCamera.setProjection uses orthographic q=0.75 when null and delegates when set', () => {
  const rect = { x: 24, y: 196, width: 1392, height: 732 };
  const player = { x: 640, y: 480 };
  const cam = new WorldCamera(rect, player);

  assert.equal(cam.q, 0.75);
  cam.setProjection(null);

  const sample = { x: player.x + 80, y: player.y - 40 };
  const orthoScreen = cam.worldToScreen(sample);
  assert.deepEqual(orthoScreen, {
    x: rect.x + rect.width / 2 + (sample.x - cam.center.x) * cam.zoom,
    y: rect.y + rect.height / 2 + (sample.y - cam.center.y) * cam.zoom * 0.75,
  });
  const orthoRoundtrip = cam.screenToWorld(orthoScreen);
  assert.ok(Math.hypot(orthoRoundtrip.x - sample.x, orthoRoundtrip.y - sample.y) < 1e-9);

  const orthoVisible = cam.visibleRect;
  assert.equal(orthoVisible.width, rect.width / cam.zoom);
  assert.equal(orthoVisible.height, rect.height / (cam.zoom * 0.75));

  const calls = [];
  const customProjection = {
    worldToScreen(world2D, center, zoom, viewRect) {
      calls.push({ op: 'worldToScreen', world2D, center, zoom, viewRect });
      return { x: 111, y: 222 };
    },
    screenToWorld(screen, center, zoom, viewRect) {
      calls.push({ op: 'screenToWorld', screen, center, zoom, viewRect });
      return { x: 333, y: 444 };
    },
    visibleRect(center, zoom, viewRect) {
      calls.push({ op: 'visibleRect', center, zoom, viewRect });
      return { x: 10, y: 20, width: 300, height: 200 };
    },
  };

  cam.setProjection(customProjection);
  assert.deepEqual(cam.worldToScreen(sample), { x: 111, y: 222 });
  assert.deepEqual(cam.screenToWorld({ x: 50, y: 60 }), { x: 333, y: 444 });
  assert.deepEqual(cam.visibleRect, { x: 10, y: 20, width: 300, height: 200 });

  assert.equal(calls.length, 3);
  assert.deepEqual(calls[0], { op: 'worldToScreen', world2D: sample, center: cam.center, zoom: cam.zoom, viewRect: rect });
  assert.deepEqual(calls[1], { op: 'screenToWorld', screen: { x: 50, y: 60 }, center: cam.center, zoom: cam.zoom, viewRect: rect });
  assert.deepEqual(calls[2], { op: 'visibleRect', center: cam.center, zoom: cam.zoom, viewRect: rect });

  cam.setProjection(null);
  assert.deepEqual(cam.worldToScreen(sample), orthoScreen);
});

test('ThreeCameraRig constants, roundtrip accuracy, visibleRect, and distance across viewports', () => {
  const rig = new ThreeCameraRig();
  assert.equal(SCALE, 1 / 16);
  assert.equal(rig.camera.fov, 35);
  assert.equal(rig.camera.far, 350);

  const viewports = [
    { name: 'desktop 1440x900', width: 1440, height: 900, touch: false },
    { name: 'mobile portrait 390x844', width: 390, height: 844, touch: true },
    { name: 'mobile portrait 320x844', width: 320, height: 844, touch: true },
    { name: 'mobile landscape 844x390', width: 844, height: 390, touch: true },
  ];

  const player = { x: 1408, y: 768 };
  const offsets = [
    { x: 0, y: 0 },
    { x: 64, y: 0 },
    { x: -64, y: 0 },
    { x: 0, y: 64 },
    { x: 0, y: -64 },
    { x: 120, y: 96 },
    { x: -120, y: -96 },
    { x: 180, y: -110 },
    { x: -160, y: 130 },
  ];

  for (const vp of viewports) {
    const { play } = fixtureLanes(vp.width, vp.height, vp.touch, { top: 0, right: 0, bottom: 0, left: 0 });
    const cam = new WorldCamera(play, player);
    cam.setProjection(rig);
    rig.sync(cam);

    assert.ok(rig.lastDistance > 0, `${vp.name}: expected lastDistance > 0`);

    const visible = cam.visibleRect;
    assert.ok(visible.width > 0, `${vp.name}: expected visibleRect.width > 0`);
    assert.ok(visible.height > 0, `${vp.name}: expected visibleRect.height > 0`);
    assert.ok(
      cam.center.x >= visible.x && cam.center.x <= visible.x + visible.width,
      `${vp.name}: visibleRect should contain center.x`,
    );
    assert.ok(
      cam.center.y >= visible.y && cam.center.y <= visible.y + visible.height,
      `${vp.name}: visibleRect should contain center.y`,
    );

    for (const offset of offsets) {
      const worldPt = { x: player.x + offset.x, y: player.y + offset.y };
      const screenPt = cam.worldToScreen(worldPt);
      const roundtripPt = cam.screenToWorld(screenPt);
      const err = Math.hypot(roundtripPt.x - worldPt.x, roundtripPt.y - worldPt.y);
      assert.ok(
        err < 0.5,
        `${vp.name} offset (${offset.x}, ${offset.y}): roundtrip error ${err} >= 0.5`,
      );
    }
  }
});

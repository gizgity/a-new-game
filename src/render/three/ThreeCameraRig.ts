import * as THREE from 'three';
import type { CameraProjection, Rect, WorldCamera } from '../../game/dungeon/camera.js';
import { CELL, type Point } from '../../game/dungeon/geometry.js';

export const SCALE = 1 / CELL;
export const FOV_DEG = 35;
export const PITCH_DEG = 50;
export const CAMERA_NEAR = 0.5;
export const CAMERA_FAR = 350;

const Q = 0.75;
const FOV_RAD = (FOV_DEG * Math.PI) / 180;
const PITCH_RAD = (PITCH_DEG * Math.PI) / 180;
const SIN_PITCH = Math.sin(PITCH_RAD);
const COS_PITCH = Math.cos(PITCH_RAD);
const TAN_HALF_FOV = Math.tan(FOV_RAD * 0.5);

/**
 * Converts a 2D simulation point (in sim px) to 3D Three.js world coordinates (1 unit = 1 grid cell).
 */
export function simToWorld3D(p: Point, height3D = 0): { x: number; y: number; z: number } {
  return {
    x: p.x * SCALE,
    y: height3D,
    z: p.y * SCALE,
  };
}

/**
 * Converts 3D Three.js ground coordinates (X, Z) back to 2D simulation coordinates (in sim px).
 */
export function world3DToSim(x3d: number, z3d: number): Point {
  return {
    x: x3d * CELL,
    y: z3d * CELL,
  };
}

/**
 * Perspective 3D camera rig locked 1:1 to WorldCamera center/zoom and implementing CameraProjection.
 */
export class ThreeCameraRig implements CameraProjection {
  readonly camera: THREE.PerspectiveCamera;
  lastDistance = 40;

  private readonly _ndc = new THREE.Vector2();
  private readonly _vec3 = new THREE.Vector3();
  private readonly _hit = new THREE.Vector3();
  private readonly _raycaster = new THREE.Raycaster();
  private readonly _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private lastCenterX = Number.NaN;
  private lastCenterY = Number.NaN;
  private lastZoom = Number.NaN;
  private lastRectWidth = Number.NaN;
  private lastRectHeight = Number.NaN;

  constructor() {
    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 1, CAMERA_NEAR, CAMERA_FAR);
  }

  /**
   * Synchronizes the 3D perspective camera with the current 2D WorldCamera state.
   */
  sync(worldCamera: WorldCamera): void {
    this.syncParams(worldCamera.center, worldCamera.zoom, worldCamera.rect);
  }

  /**
   * Synchronizes the 3D perspective camera from explicit center, zoom, and viewport rect values.
   */
  syncParams(center: Point, zoom: number, rect: Rect): void {
    const safeWidth = Math.max(1, rect.width);
    const safeHeight = Math.max(1, rect.height);
    if (
      center.x === this.lastCenterX &&
      center.y === this.lastCenterY &&
      zoom === this.lastZoom &&
      safeWidth === this.lastRectWidth &&
      safeHeight === this.lastRectHeight
    ) {
      return;
    }

    this.lastCenterX = center.x;
    this.lastCenterY = center.y;
    this.lastZoom = zoom;
    this.lastRectWidth = safeWidth;
    this.lastRectHeight = safeHeight;

    const aspect = safeWidth / safeHeight;
    if (this.camera.aspect !== aspect) {
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
    }

    const safeZoom = Math.max(1e-4, zoom);
    // Keep portrait mobile viewports framed at comparable actor scale to desktop instead of zooming 2x too high
    const portraitScale = aspect < 1 ? Math.max(0.54, Math.min(1.0, aspect * 1.16)) : 1.0;
    const desiredZUnits = (safeHeight * portraitScale) / (safeZoom * Q * CELL);
    const dist = (desiredZUnits * SIN_PITCH) / (2 * TAN_HALF_FOV);
    this.lastDistance = dist;

    const targetX = center.x * SCALE;
    const targetZ = center.y * SCALE;
    this.camera.position.set(
      targetX,
      dist * SIN_PITCH,
      targetZ + dist * COS_PITCH,
    );
    this.camera.lookAt(targetX, 0, targetZ);
    this.camera.updateMatrixWorld();
  }

  private raycastFloorSim(
    screenX: number,
    screenY: number,
    center: Point,
    rect: Rect,
    outSim: THREE.Vector2,
  ): void {
    const safeWidth = Math.max(1, rect.width);
    const safeHeight = Math.max(1, rect.height);
    const ndcX = ((screenX - rect.x) / safeWidth) * 2 - 1;
    const ndcY = -((screenY - rect.y) / safeHeight) * 2 + 1;

    this._raycaster.setFromCamera(this._ndc.set(ndcX, ndcY), this.camera);
    const hit = this._raycaster.ray.intersectPlane(this._groundPlane, this._hit);
    if (hit && Number.isFinite(hit.x) && Number.isFinite(hit.z)) {
      outSim.set(hit.x * CELL, hit.z * CELL);
      return;
    }

    // Safe fallback if ray is near parallel to Y = 0
    const dir = this._raycaster.ray.direction;
    if (Math.abs(dir.y) > 1e-6) {
      const origin = this._raycaster.ray.origin;
      const t = Math.min(CAMERA_FAR, Math.max(0, -origin.y / dir.y));
      const x = (origin.x + dir.x * t) * CELL;
      const y = (origin.z + dir.z * t) * CELL;
      if (Number.isFinite(x) && Number.isFinite(y)) {
        outSim.set(x, y);
        return;
      }
    }
    outSim.set(center.x, center.y);
  }

  screenToWorld(screen: Point, center: Point, zoom: number, rect: Rect): Point {
    this.syncParams(center, zoom, rect);
    const out = this._ndc;
    this.raycastFloorSim(screen.x, screen.y, center, rect, out);
    return { x: out.x, y: out.y };
  }

  worldToScreen(world2D: Point, center: Point, zoom: number, rect: Rect): Point {
    this.syncParams(center, zoom, rect);
    this._vec3.set(world2D.x * SCALE, 0, world2D.y * SCALE).project(this.camera);
    const safeWidth = Math.max(1, rect.width);
    const safeHeight = Math.max(1, rect.height);
    return {
      x: rect.x + (this._vec3.x + 1) * 0.5 * safeWidth,
      y: rect.y + (1 - this._vec3.y) * 0.5 * safeHeight,
    };
  }

  visibleRect(center: Point, zoom: number, rect: Rect): Rect {
    this.syncParams(center, zoom, rect);
    const corner = this._ndc;
    const x0 = rect.x;
    const y0 = rect.y;
    const x1 = rect.x + rect.width;
    const y1 = rect.y + rect.height;

    this.raycastFloorSim(x0, y0, center, rect, corner);
    let minX = corner.x;
    let maxX = corner.x;
    let minY = corner.y;
    let maxY = corner.y;

    this.raycastFloorSim(x1, y0, center, rect, corner);
    if (corner.x < minX) minX = corner.x;
    if (corner.x > maxX) maxX = corner.x;
    if (corner.y < minY) minY = corner.y;
    if (corner.y > maxY) maxY = corner.y;

    this.raycastFloorSim(x0, y1, center, rect, corner);
    if (corner.x < minX) minX = corner.x;
    if (corner.x > maxX) maxX = corner.x;
    if (corner.y < minY) minY = corner.y;
    if (corner.y > maxY) maxY = corner.y;

    this.raycastFloorSim(x1, y1, center, rect, corner);
    if (corner.x < minX) minX = corner.x;
    if (corner.x > maxX) maxX = corner.x;
    if (corner.y < minY) minY = corner.y;
    if (corner.y > maxY) maxY = corner.y;

    return {
      x: minX,
      y: minY,
      width: Math.max(0, maxX - minX),
      height: Math.max(0, maxY - minY),
    };
  }
}

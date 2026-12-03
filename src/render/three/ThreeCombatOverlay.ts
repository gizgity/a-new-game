import * as THREE from 'three';
import type { WorldCamera, Rect } from '../../game/dungeon/camera';
import type { Point } from '../../game/dungeon/geometry';
import { along, volleyDirection } from '../../game/dungeon/hitGeometry';
import type { DungeonP2Run } from '../../game/dungeon/p2Run';
import { p4Cues } from '../../game/dungeon/p4Cues';
import type { DungeonPackCombat } from '../../game/dungeon/packCombat';
import type { PackWindup } from '../../game/dungeon/packAttacks';
import type { WorldQueries, Zone } from '../../game/dungeon/queries';
import {
  playerSlashTrail,
  skillBurstStrokes,
  skillCueStrokes,
  type SkillCue,
  type SkillStroke,
} from '../../game/dungeon/skillCueArt';
import {
  clip,
  ember,
  gold,
  hookColor,
  lane,
  sector,
  violet,
  type Paint,
} from '../../game/dungeon/threatPaint';
import type { DungeonRenderFrame } from '../types';
import { SCALE } from './ThreeCameraRig';
import type { ThreeAdapterLayer } from './ThreeDungeonAdapter';
import {
  FIRST_DYNAMIC_LIGHT_SLOT,
  MAX_POINT_LIGHTS,
  type ThreeLightingAndPost,
} from './ThreeLightingAndPost';

const MAX_LINE_VERTICES = 8192;
const MAX_FILL_VERTICES = 6144;
const MAX_PROJECTILES = 128;
const MAX_LIGHT_CANDIDATES = 64;
const MAX_DYNAMIC_LIGHTS = MAX_POINT_LIGHTS - FIRST_DYNAMIC_LIGHT_SLOT;

const Y_FILL = 0.05;
const Y_PREVIEW = 0.07;
const Y_TELEGRAPH = 0.09;
const Y_CUE = 0.12;
const Y_TRAIL = 0.14;
const Y_PROJECTILE = 0.15;

const COLOR_PREPARE = 0xff6f87;
const COLOR_IMMINENT = 0xffe599;
const COLOR_ACTIVE = 0xffedce;
const COLOR_AIM = 0x9dffe2;
const COLOR_INVALID = 0xff7489;

type P2StepFrame = NonNullable<ReturnType<DungeonP2Run['step']>>;
type BossSnapshot = NonNullable<P2StepFrame['boss']>;
type PreparedCue = ReturnType<DungeonPackCombat['previewWindup']>;

interface CachedThreat {
  maskVersion: number;
  paint: Paint[];
  used: boolean;
}

interface LightCandidate {
  x: number;
  y: number;
  distSq: number;
  color: number;
  intensity: number;
}

function isNearViewport(view: Rect, point: Point, margin: number): boolean {
  return (
    point.x >= view.x - margin &&
    point.x <= view.x + view.width + margin &&
    point.y >= view.y - margin &&
    point.y <= view.y + view.height + margin
  );
}

function packPaint(cue: PreparedCue, queries: WorldQueries): Paint[] {
  const { shape, origin, direction, zone } = cue;
  if (shape.kind === 'cone') {
    return [sector(queries, zone, origin, shape.radius, ember, direction, shape.halfAngle)];
  }
  if (shape.kind === 'disk') {
    return [sector(queries, zone, origin, shape.radius, ember)];
  }
  if (shape.kind === 'marks') {
    return shape.centers.map(center => ({
      ...sector(queries, zone, center, shape.radius, gold),
      details: [
        [
          { x: center.x - 5, y: center.y },
          { x: center.x + 5, y: center.y },
        ],
        [
          { x: center.x, y: center.y - 6 },
          { x: center.x, y: center.y + 6 },
        ],
      ],
    }));
  }
  if (shape.kind === 'lane') {
    return [lane(queries, zone, origin, direction, cue.clippedLength ?? 0, shape.width)];
  }
  const { count, halfAngle, range, radius } = cue.projectile!;
  const heading = Math.atan2(direction.y, direction.x);
  return Array.from({ length: count }, (_, i) => ({
    outline: [
      origin,
      clip(queries, origin, along(origin, volleyDirection(heading, halfAngle, count, i), range), zone, radius),
    ],
    color: cue.key === 'spines' ? gold : ember,
  }));
}

function createProjectileGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array([
    0.45, 0, 0,
    -0.2, 0, -0.18,
    -0.08, 0, 0,

    0.45, 0, 0,
    -0.08, 0, 0,
    -0.2, 0, 0.18,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geo;
}

/**
 * Renders 3D floor-aligned aim cues, skill previews/cues, Pack & Boss telegraphs,
 * projectile trails/heads, and dynamic PointLights with zero per-frame allocations.
 */
export class ThreeCombatOverlay implements ThreeAdapterLayer {
  private readonly group = new THREE.Group();

  private readonly linePositions = new Float32Array(MAX_LINE_VERTICES * 3);
  private readonly lineColors = new Float32Array(MAX_LINE_VERTICES * 3);
  private readonly linePosAttr: THREE.BufferAttribute;
  private readonly lineColorAttr: THREE.BufferAttribute;
  private readonly lineGeo: THREE.BufferGeometry;
  private readonly lineMat: THREE.LineBasicMaterial;
  private readonly lineMesh: THREE.LineSegments;
  private lineVertexCount = 0;

  private readonly fillPositions = new Float32Array(MAX_FILL_VERTICES * 3);
  private readonly fillColors = new Float32Array(MAX_FILL_VERTICES * 4);
  private readonly fillPosAttr: THREE.BufferAttribute;
  private readonly fillColorAttr: THREE.BufferAttribute;
  private readonly fillGeo: THREE.BufferGeometry;
  private readonly fillMat: THREE.MeshBasicMaterial;
  private readonly fillMesh: THREE.Mesh;
  private fillVertexCount = 0;

  private readonly projGeo: THREE.BufferGeometry;
  private readonly projMat: THREE.MeshBasicMaterial;
  private readonly projMesh: THREE.InstancedMesh;
  private projCount = 0;

  private readonly threatCache = new Map<string, CachedThreat>();
  private readonly scratchColor = new THREE.Color();
  private readonly scratchMatrix = new THREE.Matrix4();
  private readonly scratchPos = new THREE.Vector3();
  private readonly scratchQuat = new THREE.Quaternion();
  private readonly scratchScale = new THREE.Vector3(1, 1, 1);
  private readonly scratchEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly scratchLightPoint: { x: number; y: number } = { x: 0, y: 0 };

  private readonly lightCandidates: LightCandidate[] = Array.from(
    { length: MAX_LIGHT_CANDIDATES },
    () => ({ x: 0, y: 0, distSq: 0, color: 0xffffff, intensity: 0 }),
  );
  private lightCandidateCount = 0;
  private activeDynamicLights = 0;

  private tick = 0;
  private threatDrawn = 0;
  private threatDrawnPrev = 0;
  private batch: P2StepFrame['batch'] | null = null;
  private boss: BossSnapshot | null = null;
  private disposed = false;

  constructor(scene: THREE.Scene) {
    this.linePosAttr = new THREE.BufferAttribute(this.linePositions, 3);
    this.linePosAttr.setUsage(THREE.DynamicDrawUsage);
    this.lineColorAttr = new THREE.BufferAttribute(this.lineColors, 3);
    this.lineColorAttr.setUsage(THREE.DynamicDrawUsage);

    this.lineGeo = new THREE.BufferGeometry();
    this.lineGeo.setAttribute('position', this.linePosAttr);
    this.lineGeo.setAttribute('color', this.lineColorAttr);
    this.lineGeo.setDrawRange(0, 0);

    this.lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      toneMapped: false,
      depthWrite: false,
    });
    this.lineMesh = new THREE.LineSegments(this.lineGeo, this.lineMat);
    this.lineMesh.frustumCulled = false;
    this.lineMesh.renderOrder = 4;

    this.fillPosAttr = new THREE.BufferAttribute(this.fillPositions, 3);
    this.fillPosAttr.setUsage(THREE.DynamicDrawUsage);
    this.fillColorAttr = new THREE.BufferAttribute(this.fillColors, 4);
    this.fillColorAttr.setUsage(THREE.DynamicDrawUsage);

    this.fillGeo = new THREE.BufferGeometry();
    this.fillGeo.setAttribute('position', this.fillPosAttr);
    this.fillGeo.setAttribute('color', this.fillColorAttr);
    this.fillGeo.setDrawRange(0, 0);

    this.fillMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.fillMesh = new THREE.Mesh(this.fillGeo, this.fillMat);
    this.fillMesh.frustumCulled = false;
    this.fillMesh.renderOrder = 2;

    this.projGeo = createProjectileGeometry();
    this.projMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    this.projMesh = new THREE.InstancedMesh(this.projGeo, this.projMat, MAX_PROJECTILES);
    this.projMesh.frustumCulled = false;
    this.projMesh.renderOrder = 5;
    this.projMesh.count = 0;
    this.projMesh.setColorAt(0, this.scratchColor.setHex(0xffffff));

    this.group.add(this.fillMesh);
    this.group.add(this.lineMesh);
    this.group.add(this.projMesh);
    scene.add(this.group);
  }

  advanceP2(_live: DungeonP2Run, frame: P2StepFrame, _camera: WorldCamera): void {
    const { batch, boss } = frame;
    if (batch.tick <= this.tick) return;
    this.tick = batch.tick;
    this.boss = boss;
    this.batch = frame.entry || !batch.playerAlive || boss?.terminal ? null : batch;
  }

  advanceDeathHold(): void {
    this.tick += 1;
    this.batch = null;
  }

  render(frame: DungeonRenderFrame, lighting?: ThreeLightingAndPost): void {
    if (this.disposed) return;

    this.lineVertexCount = 0;
    this.fillVertexCount = 0;
    this.projCount = 0;
    this.lightCandidateCount = 0;

    for (const cached of this.threatCache.values()) {
      cached.used = false;
    }

    this.renderAimCue(frame);
    this.renderLegacyCues(frame);
    this.renderSkillFrame(frame);
    this.renderLiveThreats(frame);

    for (const [key, cached] of this.threatCache) {
      if (!cached.used) {
        this.threatCache.delete(key);
      }
    }

    this.commitBuffers();
    this.applyDynamicLights(lighting);
  }

  private pushLine(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    r: number,
    g: number,
    b: number,
  ): void {
    if (this.lineVertexCount + 2 > MAX_LINE_VERTICES) return;
    const i3 = this.lineVertexCount * 3;
    this.linePositions[i3] = x0;
    this.linePositions[i3 + 1] = y0;
    this.linePositions[i3 + 2] = z0;
    this.linePositions[i3 + 3] = x1;
    this.linePositions[i3 + 4] = y1;
    this.linePositions[i3 + 5] = z1;

    this.lineColors[i3] = r;
    this.lineColors[i3 + 1] = g;
    this.lineColors[i3 + 2] = b;
    this.lineColors[i3 + 3] = r;
    this.lineColors[i3 + 4] = g;
    this.lineColors[i3 + 5] = b;

    this.lineVertexCount += 2;
  }

  private pushPolylineSim(
    points: readonly Point[],
    closed: boolean,
    height3d: number,
    colorHex: number,
    hdr: number,
    dashed = false,
  ): void {
    if (points.length < 2) return;
    this.scratchColor.setHex(colorHex).multiplyScalar(hdr);
    const r = this.scratchColor.r;
    const g = this.scratchColor.g;
    const b = this.scratchColor.b;

    const segCount = closed ? points.length : points.length - 1;
    if (!dashed) {
      for (let i = 0; i < segCount; i++) {
        const a = points[i];
        const c = points[(i + 1) % points.length];
        this.pushLine(a.x * SCALE, height3d, a.y * SCALE, c.x * SCALE, height3d, c.y * SCALE, r, g, b);
      }
      return;
    }

    let cursor = 0;
    const dashLen = 6;
    const loopLen = 11;
    for (let i = 0; i < segCount; i++) {
      const a = points[i];
      const c = points[(i + 1) % points.length];
      const dx = c.x - a.x;
      const dy = c.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len <= 1e-4) continue;
      const ux = dx / len;
      const uy = dy / len;
      for (let offset = -cursor; offset < len; offset += loopLen) {
        if (offset + dashLen <= 0) continue;
        const s = Math.max(0, offset);
        const e = Math.min(len, offset + dashLen);
        if (e <= s) continue;
        this.pushLine(
          (a.x + ux * s) * SCALE,
          height3d,
          (a.y + uy * s) * SCALE,
          (a.x + ux * e) * SCALE,
          height3d,
          (a.y + uy * e) * SCALE,
          r,
          g,
          b,
        );
      }
      cursor = (cursor + len) % loopLen;
    }
  }

  private pushFillFanSim(
    points: readonly Point[],
    height3d: number,
    colorHex: number,
    alpha: number,
  ): void {
    if (points.length < 3 || alpha <= 0) return;
    const triCount = points.length - 2;
    if (this.fillVertexCount + triCount * 3 > MAX_FILL_VERTICES) return;

    this.scratchColor.setHex(colorHex);
    const r = this.scratchColor.r;
    const g = this.scratchColor.g;
    const b = this.scratchColor.b;

    const p0 = points[0];
    const x0 = p0.x * SCALE;
    const z0 = p0.y * SCALE;

    for (let i = 1; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const v = this.fillVertexCount;
      const i3 = v * 3;
      const i4 = v * 4;

      this.fillPositions[i3] = x0;
      this.fillPositions[i3 + 1] = height3d;
      this.fillPositions[i3 + 2] = z0;
      this.fillPositions[i3 + 3] = p1.x * SCALE;
      this.fillPositions[i3 + 4] = height3d;
      this.fillPositions[i3 + 5] = p1.y * SCALE;
      this.fillPositions[i3 + 6] = p2.x * SCALE;
      this.fillPositions[i3 + 7] = height3d;
      this.fillPositions[i3 + 8] = p2.y * SCALE;

      for (let k = 0; k < 3; k++) {
        const k4 = i4 + k * 4;
        this.fillColors[k4] = r;
        this.fillColors[k4 + 1] = g;
        this.fillColors[k4 + 2] = b;
        this.fillColors[k4 + 3] = alpha;
      }

      this.fillVertexCount += 3;
    }
  }

  private pushCircleSim(
    cx: number,
    cy: number,
    radius: number,
    segments: number,
    height3d: number,
    colorHex: number,
    hdr: number,
    dashed = false,
  ): void {
    this.scratchColor.setHex(colorHex).multiplyScalar(hdr);
    const r = this.scratchColor.r;
    const g = this.scratchColor.g;
    const b = this.scratchColor.b;
    const step = (Math.PI * 2) / segments;
    for (let i = 0; i < segments; i++) {
      if (dashed && i % 2 === 1) continue;
      const a0 = i * step;
      const a1 = (i + 1) * step;
      this.pushLine(
        (cx + Math.cos(a0) * radius) * SCALE,
        height3d,
        (cy + Math.sin(a0) * radius) * SCALE,
        (cx + Math.cos(a1) * radius) * SCALE,
        height3d,
        (cy + Math.sin(a1) * radius) * SCALE,
        r,
        g,
        b,
      );
    }
  }

  private pushProjectileHead(
    from: Point,
    to: Point,
    colorHex: number,
    hdr: number,
    scale = 1,
  ): void {
    if (this.projCount >= MAX_PROJECTILES) return;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const yaw = dx !== 0 || dy !== 0 ? -Math.atan2(dy, dx) : 0;

    this.scratchPos.set(to.x * SCALE, Y_PROJECTILE, to.y * SCALE);
    this.scratchEuler.set(0, yaw, 0);
    this.scratchQuat.setFromEuler(this.scratchEuler);
    this.scratchScale.set(scale, 1, scale);
    this.scratchMatrix.compose(this.scratchPos, this.scratchQuat, this.scratchScale);

    this.projMesh.setMatrixAt(this.projCount, this.scratchMatrix);
    this.scratchColor.setHex(colorHex).multiplyScalar(hdr);
    this.projMesh.setColorAt(this.projCount, this.scratchColor);
    this.projCount++;
  }

  private pushLightCandidate(player: Point, x: number, y: number, color: number, intensity: number): void {
    if (this.lightCandidateCount >= MAX_LIGHT_CANDIDATES || intensity <= 0.05) return;
    const dx = x - player.x;
    const dy = y - player.y;
    const candidate = this.lightCandidates[this.lightCandidateCount++];
    candidate.x = x;
    candidate.y = y;
    candidate.distSq = dx * dx + dy * dy;
    candidate.color = color;
    candidate.intensity = intensity;
  }

  private renderAimCue(frame: DungeonRenderFrame): void {
    const pose = frame.skillFrame?.pose;
    const locked =
      frame.live && pose?.stage === 'prepare' && (pose.id === 'A1' || pose.id === 'A2');
    const aimX = locked ? Math.cos(pose.angle) : pose ? 0 : (frame.aim?.x ?? 0);
    const aimY = locked ? Math.sin(pose.angle) : pose ? 0 : (frame.aim?.y ?? 0);
    if (!locked && (pose || !frame.aim)) return;

    this.scratchColor.setHex(COLOR_AIM).multiplyScalar(1.35);
    this.pushLine(
      (frame.player.x + aimX * 24) * SCALE,
      Y_CUE,
      (frame.player.y + aimY * 24) * SCALE,
      (frame.player.x + aimX * 38) * SCALE,
      Y_CUE,
      (frame.player.y + aimY * 38) * SCALE,
      this.scratchColor.r,
      this.scratchColor.g,
      this.scratchColor.b,
    );
  }

  private renderLegacyCues(frame: DungeonRenderFrame): void {
    const cues = frame.cues;
    if (!cues || cues.length === 0) return;

    for (let c = 0; c < cues.length; c++) {
      const cue = cues[c];
      const colorHex = cue.imminent ? COLOR_IMMINENT : COLOR_PREPARE;
      const hdr = cue.imminent ? 1.35 : 1.1;
      this.scratchColor.setHex(colorHex).multiplyScalar(hdr);
      const r = this.scratchColor.r;
      const g = this.scratchColor.g;
      const b = this.scratchColor.b;

      const ox = cue.origin.x * SCALE;
      const oz = cue.origin.y * SCALE;
      let prevX = ox;
      let prevZ = oz;
      const steps = 24;
      for (let i = 0; i <= steps; i++) {
        const a = cue.angle - 0.85 + (1.7 * i) / steps;
        const nx = (cue.origin.x + 70 * Math.cos(a)) * SCALE;
        const nz = (cue.origin.y + 70 * Math.sin(a)) * SCALE;
        if (cue.imminent || i % 2 === 0) {
          this.pushLine(prevX, Y_TELEGRAPH, prevZ, nx, Y_TELEGRAPH, nz, r, g, b);
        }
        prevX = nx;
        prevZ = nz;
      }
      this.pushLine(prevX, Y_TELEGRAPH, prevZ, ox, Y_TELEGRAPH, oz, r, g, b);
    }
  }

  private drawSkillStroke(
    stroke: SkillStroke,
    lineHeight: number,
    fillHeight: number,
    hdr: number,
    colorOverride?: number,
    alphaMul = 1,
  ): void {
    const color = colorOverride ?? stroke.color;
    if (stroke.fillAlpha && stroke.fillAlpha > 0) {
      this.pushFillFanSim(stroke.points, fillHeight, color, stroke.fillAlpha * alphaMul);
    }
    if (stroke.width > 0 && stroke.alpha > 0) {
      this.pushPolylineSim(stroke.points, stroke.closed ?? false, lineHeight, color, hdr * alphaMul, false);
    }
  }

  private drawSkillCue(cue: SkillCue, invalid: boolean, height3d: number): void {
    const strokes = skillCueStrokes(cue);
    for (let i = 0; i < strokes.length; i++) {
      this.drawSkillStroke(
        strokes[i],
        height3d,
        Y_FILL,
        invalid ? 1.2 : 1.35,
        invalid ? COLOR_INVALID : undefined,
      );
    }
  }

  private renderSkillFrame(frame: DungeonRenderFrame): void {
    const skillFrame = frame.skillFrame;
    if (!skillFrame) return;

    for (let i = 0; i < skillFrame.previews.length; i++) {
      const prev = skillFrame.previews[i];
      if (prev.id === 'A5') {
        this.drawSkillCue(
          { kind: 'blast', preview: true, center: prev.point, radius: prev.radius },
          !prev.valid,
          Y_PREVIEW,
        );
      } else if (prev.id === 'A6' || prev.id === 'A11') {
        this.drawSkillCue(
          { kind: 'field', phase: 'preview', center: prev.point, radius: prev.radius },
          !prev.valid,
          Y_PREVIEW,
        );
      } else if (prev.id === 'A8' || prev.id === 'A12') {
        this.drawSkillCue({ kind: 'placement', center: prev.point }, !prev.valid, Y_PREVIEW);
      }
    }

    for (let i = 0; i < skillFrame.cues.length; i++) {
      const cue = skillFrame.cues[i];
      this.drawSkillCue(cue, false, Y_CUE);
      if (cue.kind === 'beam') {
        this.pushLightCandidate(
          frame.player,
          (cue.from.x + cue.to.x) * 0.5,
          (cue.from.y + cue.to.y) * 0.5,
          0x63d9f5,
          cue.hit ? 2.1 : 1.5,
        );
      } else if (cue.kind === 'field' || cue.kind === 'sweep' || cue.kind === 'pulse' || cue.kind === 'blast') {
        this.pushLightCandidate(
          frame.player,
          cue.center.x,
          cue.center.y,
          cue.kind === 'field' ? 0x63d9f5 : cue.kind === 'blast' ? 0xff9d50 : 0x6bf3d0,
          1.8,
        );
      }
    }

    for (let i = 0; i < skillFrame.motions.length; i++) {
      const { cue, age } = skillFrame.motions[i];
      const strokes = skillBurstStrokes(cue, age);
      for (let j = 0; j < strokes.length; j++) {
        this.drawSkillStroke(strokes[j], Y_CUE, Y_FILL, 1.45);
      }
    }

    for (let i = 0; i < skillFrame.paths.length; i++) {
      const path = skillFrame.paths[i];
      const isTurret = path.source === 'A8';
      const headColor = isTurret ? 0xffcd8a : 0xbaffde;
      this.scratchColor.setHex(headColor).multiplyScalar(1.45);
      this.pushLine(
        path.from.x * SCALE,
        Y_TRAIL,
        path.from.y * SCALE,
        path.to.x * SCALE,
        Y_TRAIL,
        path.to.y * SCALE,
        this.scratchColor.r,
        this.scratchColor.g,
        this.scratchColor.b,
      );
      this.pushProjectileHead(path.from, path.to, headColor, 1.55, 1.0);
      this.pushLightCandidate(frame.player, path.to.x, path.to.y, isTurret ? 0xffaa83 : 0x6bf3d0, 1.7);
    }

    for (let i = 0; i < skillFrame.flashes.length; i++) {
      const flash = skillFrame.flashes[i];
      this.pushCircleSim(flash.point.x, flash.point.y, flash.radius + 6, 10, Y_TRAIL, 0xe9fff0, 1.5);
    }

    const vfx = skillFrame.p2Vfx;
    if (!vfx) return;

    if (vfx.field) {
      const { center, radius } = vfx.field;
      const strokes = skillCueStrokes({ kind: 'field', phase: 'active', center, radius });
      for (let i = 0; i < strokes.length; i++) {
        this.drawSkillStroke(strokes[i], Y_PREVIEW, Y_FILL, 1.3);
      }
      this.pushLightCandidate(frame.player, center.x, center.y, 0x63d9f5, 1.7);
    }

    if (vfx.ward) {
      const strokes = skillCueStrokes({ kind: 'ward', center: frame.player });
      for (let i = 0; i < strokes.length; i++) {
        this.drawSkillStroke(strokes[i], Y_TRAIL, Y_FILL, 1.45);
      }
    }

    if (vfx.beam) {
      const { from, to, hit } = vfx.beam;
      const color = hit ? 0xcefbff : 0x83b7db;
      const hdr = hit ? 1.75 : 1.25;
      this.scratchColor.setHex(color).multiplyScalar(hdr);
      this.pushLine(
        from.x * SCALE,
        Y_CUE,
        from.y * SCALE,
        to.x * SCALE,
        Y_CUE,
        to.y * SCALE,
        this.scratchColor.r,
        this.scratchColor.g,
        this.scratchColor.b,
      );
      this.pushLightCandidate(
        frame.player,
        (from.x + to.x) * 0.5,
        (from.y + to.y) * 0.5,
        0x63d9f5,
        hit ? 2.1 : 1.5,
      );
    }

    for (let i = 0; i < vfx.flights.length; i++) {
      const flight = vfx.flights[i];
      const isTurret = flight.source === 'A8';
      const headColor = isTurret ? 0xffcd8a : flight.segment ? 0x85ffdc : 0xbaffde;
      const strength = flight.echo ? 0.65 : 1.0;
      this.scratchColor.setHex(headColor).multiplyScalar(1.4 * strength);
      this.pushLine(
        flight.trail.x * SCALE,
        Y_TRAIL,
        flight.trail.y * SCALE,
        flight.to.x * SCALE,
        Y_TRAIL,
        flight.to.y * SCALE,
        this.scratchColor.r,
        this.scratchColor.g,
        this.scratchColor.b,
      );
      this.pushProjectileHead(flight.trail, flight.to, headColor, 1.6 * strength, 1.0);
      this.pushLightCandidate(
        frame.player,
        flight.to.x,
        flight.to.y,
        isTurret ? 0xffaa83 : 0x6bf3d0,
        1.7 * strength,
      );
    }

    for (let i = 0; i < vfx.effects.length; i++) {
      const { effect, age } = vfx.effects[i];
      const fade = 1 - age;
      if (fade <= 0.04) continue;
      if (effect.kind === 'area') {
        const { origin, shape, source } = effect.area;
        const strength = (effect.echo ? 0.5 : 1.0) * fade;
        if (source === 'A1' && shape.kind === 'cone') {
          const trail = playerSlashTrail(
            {
              kind: 'sweep',
              center: origin,
              radius: shape.radius,
              halfAngle: shape.halfAngle,
              angle: Math.atan2(shape.direction.y, shape.direction.x),
            },
            age,
          );
          for (let s = 0; s < trail.strokes.length; s++) {
            this.drawSkillStroke(trail.strokes[s], Y_CUE, Y_FILL, 1.4, undefined, effect.echo ? 0.5 : 1);
          }
          this.pushLightCandidate(frame.player, origin.x, origin.y, 0x6bf3d0, 1.7 * strength);
        } else if (source === 'A3') {
          this.pushCircleSim(origin.x, origin.y, shape.radius * (0.4 + 0.6 * age), 24, Y_CUE, 0xa6ffd9, 1.5 * strength);
          this.pushLightCandidate(frame.player, origin.x, origin.y, 0x6bf3d0, 1.9 * strength);
        } else if (source === 'A5') {
          this.pushCircleSim(origin.x, origin.y, shape.radius * (0.3 + 0.7 * age), 24, Y_CUE, 0xff9d50, 1.65 * strength);
          this.pushLightCandidate(frame.player, origin.x, origin.y, 0xff9d50, 2.2 * strength);
        } else if (source === 'A6') {
          this.pushCircleSim(origin.x, origin.y, shape.radius * (0.68 - 0.22 * age), 20, Y_CUE, 0x63d9f5, 1.45 * strength, true);
        }
      } else if (effect.kind === 'chain') {
        this.scratchColor.setHex(0x9de6d8).multiplyScalar(1.55 * fade * (effect.echo ? 0.5 : 1));
        this.pushLine(
          effect.from.x * SCALE,
          Y_TRAIL,
          effect.from.y * SCALE,
          effect.to.x * SCALE,
          Y_TRAIL,
          effect.to.y * SCALE,
          this.scratchColor.r,
          this.scratchColor.g,
          this.scratchColor.b,
        );
      } else if (effect.kind === 'contact') {
        const color = effect.source === 'A8' ? 0xffd09b : 0xbaffde;
        this.pushCircleSim(effect.point.x, effect.point.y, 6 + 10 * age, 8, Y_TRAIL, color, 1.5 * fade);
        this.pushLightCandidate(frame.player, effect.point.x, effect.point.y, color, 1.6 * fade);
      } else if (effect.kind === 'wardRelease') {
        this.pushCircleSim(effect.point.x, effect.point.y, 24 + 24 * age, 12, Y_TRAIL, 0x63d9f5, 1.4 * fade);
      }
    }
  }

  private cachedThreat(key: string, queries: WorldQueries, prepare: () => Paint[]): Paint[] {
    let cached = this.threatCache.get(key);
    if (!cached || cached.maskVersion !== queries.maskVersion) {
      cached = { maskVersion: queries.maskVersion, paint: prepare(), used: true };
      this.threatCache.set(key, cached);
    }
    cached.used = true;
    return cached.paint;
  }

  private drawThreatPaint(paint: Paint, phase: 'early' | 'ready' | 'active'): void {
    const preserveSpecial = paint.color === violet || paint.color === hookColor;
    const colorHex = preserveSpecial
      ? paint.color
      : phase === 'active'
        ? COLOR_ACTIVE
        : phase === 'ready'
          ? COLOR_IMMINENT
          : COLOR_PREPARE;
    // P0 readability: phase-distinct pulse (slow→fast→steady) and lighter fills in crowds.
    this.threatDrawn++;
    const pulse =
      phase === 'active' ? 1 : phase === 'ready' ? 0.8 + 0.2 * Math.sin(this.tick * 0.9) : 0.85 + 0.15 * Math.sin(this.tick * 0.35);
    const crowd = this.threatDrawnPrev > 10 ? (phase === 'early' ? 0.55 : 0.8) : 1;
    const hdr = (phase === 'active' ? 1.7 : phase === 'ready' ? 1.4 : 1.1) * (phase === 'ready' ? 0.9 + 0.1 * pulse : 1);

    if (paint.fill) {
      const fillAlpha = (phase === 'active' ? 0.2 : phase === 'ready' ? 0.14 : 0.09) * pulse * crowd;
      this.pushFillFanSim(paint.outline, Y_FILL, colorHex, fillAlpha);
    }
    if (paint.fillOnly) return;

    this.pushPolylineSim(paint.outline, paint.closed ?? false, Y_TELEGRAPH, colorHex, hdr, phase === 'early');
    if (paint.details) {
      for (let i = 0; i < paint.details.length; i++) {
        this.pushPolylineSim(paint.details[i], false, Y_TELEGRAPH, colorHex, hdr, false);
      }
    }
  }

  private drawPackWindup(
    cue: PackWindup,
    combat: DungeonPackCombat,
    queries: WorldQueries,
  ): void {
    const phase = cue.commitTick - this.tick <= 8 ? 'ready' : 'early';
    const paints = this.cachedThreat(`pack:${cue.attackId}`, queries, () =>
      packPaint(combat.previewWindup(cue), queries),
    );
    for (let i = 0; i < paints.length; i++) {
      this.drawThreatPaint(paints[i], phase);
    }
  }

  private drawBossThreats(
    boss: BossSnapshot,
    queries: WorldQueries,
    player: Point,
  ): void {
    const { attack, phase } = boss;
    if (attack && (phase === 'windup' || phase === 'active')) {
      const { origin, aim, shape } = attack;
      if (shape.kind !== 'hook' || phase === 'windup') {
        const paints = this.cachedThreat(`boss:${attack.attackId}`, queries, () => {
          if (shape.kind === 'cone') {
            return [sector(queries, 'boss', origin, shape.radius, ember, aim, shape.halfAngle)];
          }
          if (shape.kind === 'disk') {
            return [sector(queries, 'boss', origin, shape.radius, ember)];
          }
          const beam = lane(queries, 'boss', origin, aim, shape.clippedLength, 2 * shape.radius);
          return [{ ...beam, details: undefined, color: hookColor }];
        });
        const threatPhase =
          phase === 'active' ? 'active' : attack.commitTick - this.tick <= 8 ? 'ready' : 'early';
        for (let i = 0; i < paints.length; i++) {
          this.drawThreatPaint(paints[i], threatPhase);
        }
      }
    }

    if (attack?.shape.kind === 'hook') {
      let head: Point | null = null;
      if (phase === 'active') {
        head = boss.head;
      } else if (phase === 'recovery' && boss.phaseStart === this.tick && this.batch) {
        for (let i = 0; i < this.batch.paths.length; i++) {
          if (this.batch.paths[i].source === 'hook') {
            head = this.batch.paths[i].to;
            break;
          }
        }
      }
      if (head) {
        this.pushPolylineSim([boss.point, head], false, Y_TRAIL, hookColor, 1.35, true);
        this.pushLightCandidate(player, head.x, head.y, 0xff7b47, 1.6);
      }
    }

    const p4List = p4Cues(boss, this.tick, queries);
    for (let i = 0; i < p4List.length; i++) {
      const cue = p4List[i];
      const paints =
        cue.key === null ? cue.paint() : this.cachedThreat(`p4:${cue.key}`, queries, cue.paint);
      for (let j = 0; j < paints.length; j++) {
        this.drawThreatPaint(paints[j], cue.phase);
      }
    }

    if (boss.cue) {
      const slots = boss.cue.pad.slots;
      this.scratchColor.setHex(violet).multiplyScalar(1.35);
      const r = this.scratchColor.r;
      const g = this.scratchColor.g;
      const b = this.scratchColor.b;
      for (let i = 0; i < slots.length; i++) {
        const { x, y } = slots[i];
        for (let s = -1; s <= 1; s += 2) {
          this.pushLine((x + s * 4) * SCALE, Y_TELEGRAPH, (y - 5) * SCALE, (x + s * 8) * SCALE, Y_TELEGRAPH, y * SCALE, r, g, b);
          this.pushLine((x + s * 8) * SCALE, Y_TELEGRAPH, y * SCALE, (x + s * 4) * SCALE, Y_TELEGRAPH, (y + 5) * SCALE, r, g, b);
        }
      }
    }
  }

  private renderLiveThreats(frame: DungeonRenderFrame): void {
    this.threatDrawnPrev = this.threatDrawn;
    this.threatDrawn = 0;
    const live = frame.live;
    if (!live) return;

    if (live.frozen) {
      this.boss = live.combat.bossSnapshot() ?? this.boss;
    }

    const viewport = frame.camera.visibleRect;
    const inBoss = live.player.zone === 'boss';

    if (inBoss) {
      const boss = this.boss;
      if (boss) {
        if (!boss.terminal && live.player.hp > 0) {
          this.drawBossThreats(boss, frame.queries, frame.player);
        }
        for (let i = 0; i < boss.adds.length; i++) {
          const add = boss.adds[i];
          if (add.windup && isNearViewport(viewport, add.windup.origin, 320)) {
            this.drawPackWindup(add.windup, live.combat, frame.queries);
          }
        }
      }
    } else {
      for (const actor of live.encounter.actors.values()) {
        if (actor.hp <= 0 || !isNearViewport(viewport, actor.point, 320)) continue;
        const state = live.combat.ai.stateFor(actor.id);
        if (state?.windup && live.player.hp > 0) {
          this.drawPackWindup(state.windup, live.combat, frame.queries);
        }
      }
    }

    if (this.batch) {
      this.renderBatch(this.batch, live.player.zone, frame.queries, frame.player);
    }
  }

  private renderBatch(
    batch: NonNullable<P2StepFrame['batch']>,
    zone: Zone,
    queries: WorldQueries,
    player: Point,
  ): void {
    for (let i = 0; i < batch.paths.length; i++) {
      const shot = batch.paths[i];
      let headColor = 0;
      let scale = 1.0;
      if (shot.source === 'archer') {
        headColor = 0xff7b47;
      } else if (shot.source === 'spines' || shot.source === 'archer.volley') {
        headColor = 0xffcf66;
      } else if (shot.source === 'regent.fan' || shot.source === 'regent.storm') {
        headColor = 0xb86bff;
        scale = 1.15;
      } else {
        continue;
      }

      this.scratchColor.setHex(headColor).multiplyScalar(1.4);
      this.pushLine(
        shot.from.x * SCALE,
        Y_TRAIL,
        shot.from.y * SCALE,
        shot.to.x * SCALE,
        Y_TRAIL,
        shot.to.y * SCALE,
        this.scratchColor.r,
        this.scratchColor.g,
        this.scratchColor.b,
      );
      this.pushProjectileHead(shot.from, shot.to, headColor, 1.55, scale);
      this.pushLightCandidate(player, shot.to.x, shot.to.y, headColor, 1.6);
    }

    for (let i = 0; i < batch.areas.length; i++) {
      const area = batch.areas[i];
      const { source, shape, origin } = area;
      if (
        source !== 'grunt' &&
        source !== 'bulwark' &&
        source !== 'volatile' &&
        source !== 'delayedMarks'
      ) {
        continue;
      }
      const cone = shape.kind === 'cone' ? shape : null;
      const paint = sector(
        queries,
        zone,
        origin,
        shape.radius,
        source === 'delayedMarks' ? gold : ember,
        cone?.direction,
        cone?.halfAngle,
      );
      this.drawThreatPaint(paint, 'active');
      this.pushLightCandidate(
        player,
        origin.x,
        origin.y,
        source === 'delayedMarks' ? 0xffcf66 : 0xff6a3d,
        2.0,
      );
    }

    for (let i = 0; i < batch.lanes.length; i++) {
      const laneItem = batch.lanes[i];
      if (laneItem.source !== 'snareLine') continue;
      const paints = this.cachedThreat(`lane:${laneItem.family}`, queries, () => [
        lane(queries, zone, laneItem.origin, laneItem.shape.direction, laneItem.shape.length, laneItem.shape.width),
      ]);
      for (let j = 0; j < paints.length; j++) {
        this.drawThreatPaint(paints[j], 'active');
      }
      if (laneItem.shape.length > 1) {
        const end = along(laneItem.origin, laneItem.shape.direction, laneItem.shape.length);
        this.scratchColor.setHex(0xb86bff).multiplyScalar(1.5);
        this.pushLine(
          laneItem.origin.x * SCALE,
          Y_TRAIL,
          laneItem.origin.y * SCALE,
          end.x * SCALE,
          Y_TRAIL,
          end.y * SCALE,
          this.scratchColor.r,
          this.scratchColor.g,
          this.scratchColor.b,
        );
        this.pushCircleSim(laneItem.origin.x, laneItem.origin.y, 6.5, 10, Y_TRAIL, 0xffcf66, 1.4);
        this.pushCircleSim(end.x, end.y, 6.5, 10, Y_TRAIL, 0xffcf66, 1.4);
      }
    }
  }

  private commitBuffers(): void {
    this.lineGeo.setDrawRange(0, this.lineVertexCount);
    this.lineMesh.visible = this.lineVertexCount > 0;
    if (this.lineVertexCount > 0) {
      this.linePosAttr.needsUpdate = true;
      this.lineColorAttr.needsUpdate = true;
    }

    this.fillGeo.setDrawRange(0, this.fillVertexCount);
    this.fillMesh.visible = this.fillVertexCount > 0;
    if (this.fillVertexCount > 0) {
      this.fillPosAttr.needsUpdate = true;
      this.fillColorAttr.needsUpdate = true;
    }

    this.projMesh.count = this.projCount;
    this.projMesh.visible = this.projCount > 0;
    if (this.projCount > 0) {
      this.projMesh.instanceMatrix.needsUpdate = true;
      if (this.projMesh.instanceColor) {
        this.projMesh.instanceColor.needsUpdate = true;
      }
    }
  }

  private applyDynamicLights(lighting?: ThreeLightingAndPost): void {
    if (!lighting) return;
    lighting.clearDynamicLights();

    const count = Math.min(this.lightCandidateCount, MAX_DYNAMIC_LIGHTS);
    this.activeDynamicLights = count;
    if (count === 0) return;

    for (let slot = 0; slot < count; slot++) {
      let bestIdx = slot;
      let bestDist = this.lightCandidates[slot].distSq;
      for (let j = slot + 1; j < this.lightCandidateCount; j++) {
        if (this.lightCandidates[j].distSq < bestDist) {
          bestDist = this.lightCandidates[j].distSq;
          bestIdx = j;
        }
      }
      if (bestIdx !== slot) {
        const tmp = this.lightCandidates[slot];
        this.lightCandidates[slot] = this.lightCandidates[bestIdx];
        this.lightCandidates[bestIdx] = tmp;
      }

      const chosen = this.lightCandidates[slot];
      this.scratchLightPoint.x = chosen.x;
      this.scratchLightPoint.y = chosen.y;
      lighting.setDynamicLight(
        FIRST_DYNAMIC_LIGHT_SLOT + slot,
        this.scratchLightPoint,
        chosen.color,
        chosen.intensity * 6.5,
        11.0,
        1.8,
      );
    }
  }

  inspectSkills() {
    return {
      lineVertices: this.lineVertexCount,
      fillVertices: this.fillVertexCount,
      projectiles: this.projCount,
      dynamicLights: this.activeDynamicLights,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.group.parent?.remove(this.group);

    this.lineGeo.dispose();
    this.lineMat.dispose();
    this.fillGeo.dispose();
    this.fillMat.dispose();
    this.projGeo.dispose();
    this.projMat.dispose();
    this.projMesh.dispose();
    this.threatCache.clear();
  }
}

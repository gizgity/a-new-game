import * as THREE from 'three';
import type { WorldCamera } from '../../game/dungeon/camera';
import type { DungeonP2Run } from '../../game/dungeon/p2Run';
import { BossVfxPresentation, type ActiveBossVfx } from '../../game/dungeon/p4BossVfx';
import { along, unitVector } from '../../game/dungeon/hitGeometry';
import type { DungeonRenderFrame } from '../types';
import { SCALE } from './ThreeCameraRig';
import type { ThreeCombatFeel } from './ThreeCombatFeel';
import type { ThreeAdapterLayer } from './ThreeDungeonAdapter';
import {
  BILLBOARD_KINDS,
  VFX_CAPS,
  VFX_KINDS,
  buildVfxTextures,
  type VfxKind,
} from './ThreeVfxMasks';

type P2StepFrame = NonNullable<ReturnType<DungeonP2Run['step']>>;
type BossSnap = NonNullable<P2StepFrame['boss']>;

const BILLBOARD_TILT = -0.35;

const COLOR = {
  // Player skills
  slash: 0x6bf3d0,
  bolt: 0xbaffde,
  pulse: 0x7effe0,
  fire: 0xff8c38,
  deepFire: 0xff4410,
  ember: 0xffd27a,
  gale: 0x4ad4f2,
  ward: 0x66e6ff,
  turret: 0xffcd8a,
  echo: 0xb58cff,
  flask: 0x7dffa0,
  hurt: 0xff4a5e,
  dash: 0xcff6ff,
  // M3 PoE Combo palettes (Fracture, Shatter, Conduct)
  fractureCore: 0xfff0c2,
  fractureAmber: 0xff8c2b,
  fractureCrimson: 0xff2f45,
  frostCore: 0xebfcff,
  frostCyan: 0x5ce1ff,
  frostDeep: 0x228dff,
  shockCore: 0xf4f2ff,
  shockViolet: 0x9c7cff,
  shockBlue: 0x5a7dff,
  // M4 Active palettes (A9 Whirlwind, A10 Ball Lightning, A11 Contagion Hex, A12 Storm Trap)
  whirlJade: 0x6fffe0,
  whirlCore: 0xeafff8,
  hexViolet: 0xc94bff,
  hexCrimson: 0xe62972,
  hexCore: 0xffc8f2,
  trapGold: 0x9eb8ff,
  // Boss palettes (matching p4BossVfxView.ts)
  wardenOrange: 0xff7b47,
  wardenEmber: 0xc94318,
  wardenCore: 0xfff2d6,
  wardenSteel: 0xb3d4e3,
  archerGold: 0xffcf66,
  archerViolet: 0xa86bff,
  archerIvory: 0xfff5dc,
  binderCrimson: 0xff3b4e,
  binderAmber: 0xff9f43,
  binderIvory: 0xfff0d6,
  regentViolet: 0xb86bff,
  regentIndigo: 0x6b3fa0,
  regentCore: 0xf4e6ff,
  regentGold: 0xffd97d,
} as const;

/**
 * Unified GPU-instanced 3D VFX layer for Player skills (`A1..A8`), Pack combat
 * (all 6 attack kinds), and all 4 Bosses (all 30 signature attacks + continuous
 * state/phase/death VFX via `BossVfxPresentation`).
 * Runs identically on WebGPU and WebGL2 with zero per-frame allocations.
 */
export class ThreeSkillVfx implements ThreeAdapterLayer {
  private readonly group = new THREE.Group();
  private readonly meshes = {} as Record<VfxKind, THREE.InstancedMesh>;
  private readonly used = {} as Record<VfxKind, number>;
  private readonly textures: Record<VfxKind, THREE.DataTexture>;
  private readonly materials: THREE.MeshBasicMaterial[] = [];
  private readonly matrix = new THREE.Matrix4();
  private readonly pos = new THREE.Vector3();
  private readonly quat = new THREE.Quaternion();
  private readonly scl = new THREE.Vector3();
  private readonly euler = new THREE.Euler(0, 0, 0, 'XYZ');
  private readonly axisY = new THREE.Vector3(0, 1, 0);
  private readonly color = new THREE.Color();

  // Particle pool (structure of arrays, zero allocation per frame).
  private readonly maxParticles: number;
  private readonly px: Float32Array;
  private readonly py: Float32Array;
  private readonly pz: Float32Array;
  private readonly vx: Float32Array;
  private readonly vy: Float32Array;
  private readonly vz: Float32Array;
  private readonly life: Float32Array;
  private readonly maxLife: Float32Array;
  private readonly size: Float32Array;
  private readonly hdr: Float32Array;
  private readonly col: Uint32Array;
  private readonly grav: Float32Array;
  private nextParticle = 0;

  private readonly seen = new WeakSet<object>();
  private readonly bossVfx = new BossVfxPresentation();
  private boss: BossSnap | null = null;
  private bossBatch: P2StepFrame['batch'] | null = null;
  private clock = 0;
  private tick = 0;
  private flaskAt = -Infinity;
  private lastPlayerX = Number.NaN;
  private lastPlayerY = Number.NaN;
  private dashWas = false;
  private dashAt = -Infinity;
  private dashDirX = 1;
  private dashDirY = 0;
  private disposed = false;

  constructor(
    scene: THREE.Scene,
    private readonly feel?: ThreeCombatFeel,
    mobile = false,
  ) {
    this.textures = buildVfxTextures();
    this.maxParticles = mobile ? 360 : 960;
    const n = this.maxParticles;
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pz = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.vz = new Float32Array(n);
    this.life = new Float32Array(n).fill(-1);
    this.maxLife = new Float32Array(n);
    this.size = new Float32Array(n);
    this.hdr = new Float32Array(n);
    this.col = new Uint32Array(n);
    this.grav = new Float32Array(n);

    const flatGeo = new THREE.PlaneGeometry(1, 1);
    flatGeo.rotateX(-Math.PI / 2);
    const billGeo = new THREE.PlaneGeometry(1, 1);

    for (let i = 0; i < VFX_KINDS.length; i++) {
      const kind = VFX_KINDS[i];
      const material = new THREE.MeshBasicMaterial({
        map: this.textures[kind],
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      this.materials.push(material);
      const isBill = BILLBOARD_KINDS.has(kind);
      const cap = VFX_CAPS[kind] + (kind === 'spark' ? n : 0);
      const mesh = new THREE.InstancedMesh(isBill ? billGeo : flatGeo, material, cap);
      mesh.frustumCulled = false;
      mesh.renderOrder = 6;
      mesh.count = 0;
      mesh.setColorAt(0, this.color.setHex(0xffffff));
      this.meshes[kind] = mesh;
      this.used[kind] = 0;
      this.group.add(mesh);
    }
    scene.add(this.group);
  }

  private roleColor(role: string | undefined): number {
    switch (role) {
      case 'grunt':
        return 0xff6f87;
      case 'archer':
        return 0xc399ff;
      case 'volatile':
        return 0xffcc80;
      case 'bulwark':
        return 0x63d9f5;
      default:
        return COLOR.wardenOrange;
    }
  }

  private sourceColor(source: string): number {
    switch (source) {
      case 'A5':
        return COLOR.fire;
      case 'A6':
        return COLOR.gale;
      case 'A8':
        return COLOR.turret;
      case 'A2':
      case 'A4':
        return COLOR.bolt;
      case 'A9':
        return COLOR.whirlJade;
      case 'A10':
      case 'A12':
      case 'conduct':
        return COLOR.shockViolet;
      case 'A11':
      case 'hexDot':
        return COLOR.hexViolet;
      case 'fracture':
        return COLOR.fractureAmber;
      case 'shatter':
        return COLOR.frostCyan;
      default:
        return COLOR.slash;
    }
  }

  // ---------------------------------------------------------------- events
  advanceP2(live: DungeonP2Run, frame: P2StepFrame, _camera: WorldCamera): void {
    const { batch, boss } = frame;
    if (batch.tick <= this.tick) return;
    this.tick = batch.tick;
    this.boss = boss;
    this.bossBatch = frame.entry || !batch.playerAlive || boss?.terminal ? null : batch;
    if (frame.entry) {
      this.bossVfx.reset();
      return;
    }
    this.bossVfx.advance(batch.tick, boss, batch);

    const playerId = live.player.id;
    if (frame.flaskOutcome === 'used') this.flaskAt = this.clock;

    for (let i = 0; i < batch.hits.length; i++) {
      const hit = batch.hits[i];
      if (hit.damage + hit.absorbed <= 0) continue;
      const actor = live.encounter.actors.get(hit.target);
      const target = actor?.point ?? hit.point;
      if (hit.target === playerId) {
        if (hit.damage > 0 && live.player.point) {
          this.burst(live.player.point.x, live.player.point.y, 9, 120, COLOR.hurt, 0.35, 5, 3.0);
          this.feel?.hit(0.55);
        }
        continue;
      }
      if (hit.owner !== playerId || !target) continue;
      const point = hit.point ?? target;
      const color = hit.echo ? COLOR.echo : this.sourceColor(hit.source);
      this.burst(point.x, point.y, hit.source === 'A5' ? 10 : 5, 95, color, 0.28, 4, 2.8);
      if (actor?.role === 'bulwark') {
        this.burst(point.x, point.y, 5, 115, 0x8ef2ff, 0.25, 4, 2.6);
      }
      this.feel?.hit(hit.source === 'A5' ? 0.3 : hit.source === 'A4' ? 0.05 : 0.14);
    }

    for (let i = 0; i < batch.kills.length; i++) {
      const kill = batch.kills[i];
      if (kill.owner !== playerId) continue;
      let point = live.encounter.actors.get(kill.target)?.point;
      if (!point) {
        for (let h = 0; h < batch.hits.length; h++) {
          if (batch.hits[h].target === kill.target) point = batch.hits[h].point ?? point;
        }
      }
      if (!point) continue;
      this.burst(point.x, point.y, 14, 145, this.roleColor(kill.role), 0.5, 4.5, 2.8, 0, 0, Math.PI * 2, -1.6);
      this.feel?.hit(0.2);
    }
  }

  advanceDeathHold(): void {
    this.tick += 1;
    this.bossBatch = null;
    this.bossVfx.advanceDeathClock(this.tick);
  }

  private burst(
    x: number,
    y: number,
    count: number,
    speed: number,
    color: number,
    life: number,
    size: number,
    hdr: number,
    dirX = 0,
    dirY = 0,
    spread = Math.PI * 2,
    gravity = 9,
  ): void {
    const base = dirX || dirY ? Math.atan2(dirY, dirX) : 0;
    for (let i = 0; i < count; i++) {
      const slot = this.nextParticle;
      this.nextParticle = (this.nextParticle + 1) % this.maxParticles;
      const angle = base + (Math.random() - 0.5) * spread;
      const s = speed * (0.4 + Math.random() * 0.8);
      this.px[slot] = x;
      this.py[slot] = y;
      this.pz[slot] = 0.32 + Math.random() * 0.24;
      this.vx[slot] = Math.cos(angle) * s;
      this.vy[slot] = Math.sin(angle) * s;
      this.vz[slot] = gravity < 0 ? 1.8 + Math.random() * 2.6 : 1.2 + Math.random() * 2.0;
      this.life[slot] = this.maxLife[slot] = life * (0.6 + Math.random() * 0.6);
      this.size[slot] = size * (0.6 + Math.random() * 0.8);
      this.hdr[slot] = hdr;
      this.col[slot] = color;
      this.grav[slot] = gravity;
    }
  }

  // --------------------------------------------------------------- drawing
  private put(
    kind: VfxKind,
    wx: number,
    wy: number,
    wz: number,
    rotY: number,
    sx: number,
    sz: number,
    colorHex: number,
    intensity: number,
  ): void {
    const n = this.used[kind];
    if (n >= VFX_CAPS[kind] || intensity <= 0.01) return;
    this.pos.set(wx, wy, wz);
    this.quat.setFromAxisAngle(this.axisY, rotY);
    this.scl.set(sx, 1, sz);
    this.matrix.compose(this.pos, this.quat, this.scl);
    const mesh = this.meshes[kind];
    this.matrix.toArray(mesh.instanceMatrix.array as Float32Array, n * 16);
    this.color.setHex(colorHex).multiplyScalar(intensity);
    const arr = (mesh.instanceColor as THREE.InstancedBufferAttribute).array as Float32Array;
    arr[n * 3] = this.color.r;
    arr[n * 3 + 1] = this.color.g;
    arr[n * 3 + 2] = this.color.b;
    this.used[kind] = n + 1;
  }

  private putBill(
    kind: 'spark' | 'flame' | 'pillar' | 'diamond',
    wx: number,
    wy: number,
    wz: number,
    tiltZ: number,
    sx: number,
    sy: number,
    colorHex: number,
    intensity: number,
  ): void {
    const n = this.used[kind];
    const cap = VFX_CAPS[kind] + (kind === 'spark' ? this.maxParticles : 0);
    if (n >= cap || intensity <= 0.01) return;
    this.pos.set(wx, wy, wz);
    this.euler.set(BILLBOARD_TILT, 0, tiltZ);
    this.quat.setFromEuler(this.euler);
    this.scl.set(sx, sy, 1);
    this.matrix.compose(this.pos, this.quat, this.scl);
    const mesh = this.meshes[kind];
    this.matrix.toArray(mesh.instanceMatrix.array as Float32Array, n * 16);
    this.color.setHex(colorHex).multiplyScalar(intensity);
    const arr = (mesh.instanceColor as THREE.InstancedBufferAttribute).array as Float32Array;
    arr[n * 3] = this.color.r;
    arr[n * 3 + 1] = this.color.g;
    arr[n * 3 + 2] = this.color.b;
    this.used[kind] = n + 1;
  }

  private putSegment(
    kind: 'beam' | 'bolt',
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    wy: number,
    widthSim: number,
    colorHex: number,
    intensity: number,
  ): void {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;
    this.put(
      kind,
      (fromX + toX) * 0.5 * SCALE,
      wy,
      (fromY + toY) * 0.5 * SCALE,
      -Math.atan2(dy, dx),
      len * SCALE,
      widthSim * SCALE,
      colorHex,
      intensity,
    );
  }

  render(frame: DungeonRenderFrame): void {
    if (this.disposed) return;
    const dt = Math.max(0, Math.min(0.05, frame.deltaMs / 1000));
    this.clock += dt;
    for (let i = 0; i < VFX_KINDS.length; i++) this.used[VFX_KINDS[i]] = 0;

    this.drawParticles(dt);
    this.drawPlayerFx(frame, dt);
    this.drawBossContinuousAndHostileBolts(dt);

    const bossEffects = this.bossVfx.effectsAt(this.tick);
    for (let i = 0; i < bossEffects.length; i++) {
      this.drawBossOrPackEffect(bossEffects[i]);
    }

    const vfx = frame.skillFrame?.p2Vfx;
    if (vfx) {
      this.drawSources(frame, vfx);
      this.drawSkillEffects(vfx);
    }

    for (let i = 0; i < VFX_KINDS.length; i++) {
      const kind = VFX_KINDS[i];
      const mesh = this.meshes[kind];
      const n = this.used[kind];
      mesh.count = n;
      if (n > 0) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  }

  private drawParticles(dt: number): void {
    for (let i = 0; i < this.maxParticles; i++) {
      const life = this.life[i];
      if (life <= 0) continue;
      const left = life - dt;
      this.life[i] = left;
      if (left <= 0) continue;
      this.px[i] += this.vx[i] * dt;
      this.py[i] += this.vy[i] * dt;
      this.pz[i] = Math.max(0.05, this.pz[i] + this.vz[i] * dt);
      this.vz[i] -= this.grav[i] * dt;
      this.vx[i] *= 1 - 2.2 * dt;
      this.vy[i] *= 1 - 2.2 * dt;
      const t = left / this.maxLife[i];
      const s = this.size[i] * SCALE * (0.4 + 0.6 * t);
      this.putBill('spark', this.px[i] * SCALE, this.pz[i], this.py[i] * SCALE, i * 1.7 + this.clock * 6, s, s, this.col[i], this.hdr[i] * t);
    }
  }

  // --------------------------------------------------- Player Skills (A1..A8)
  private drawPlayerFx(frame: DungeonRenderFrame, dt: number): void {
    const px = frame.player.x;
    const py = frame.player.y;
    if (!Number.isNaN(this.lastPlayerX)) {
      const dx = px - this.lastPlayerX;
      const dy = py - this.lastPlayerY;
      const len = Math.hypot(dx, dy);
      if (len > 0.01) {
        this.dashDirX = dx / len;
        this.dashDirY = dy / len;
      }
    }
    this.lastPlayerX = px;
    this.lastPlayerY = py;

    const dashing = frame.live?.combat.actions.snapshot().dashActive ?? false;
    if (dashing && !this.dashWas) {
      this.dashAt = this.clock;
      this.burst(px, py, 8, 110, COLOR.dash, 0.28, 4, 2.2, -this.dashDirX, -this.dashDirY, 1.3);
    }
    this.dashWas = dashing;
    const dashAge = this.clock - this.dashAt;
    if (dashAge < 0.38) {
      const fade = 1 - dashAge / 0.38;
      const len = 74 * SCALE;
      this.put(
        'bolt',
        px * SCALE - this.dashDirX * len * 0.5,
        0.2,
        py * SCALE - this.dashDirY * len * 0.5,
        -Math.atan2(this.dashDirY, this.dashDirX),
        len,
        16 * SCALE,
        COLOR.dash,
        1.8 * fade,
      );
    }

    const flaskAge = this.clock - this.flaskAt;
    if (flaskAge < 0.85) {
      const fade = 1 - flaskAge / 0.85;
      const r = (2 * (18 + 26 * (1 - fade)) * SCALE) / 0.86;
      this.put('octa', px * SCALE, 0.12, py * SCALE, this.clock * 1.6, r, r, COLOR.flask, 1.5 * fade);
      if (flaskAge < 0.55 && dt > 0) {
        this.burst(px + (Math.random() - 0.5) * 20, py + (Math.random() - 0.5) * 12, 1, 16, COLOR.flask, 0.65, 4, 2.0, 0, 0, Math.PI * 2, -2.5);
      }
    }
  }

  private drawSources(frame: DungeonRenderFrame, vfx: NonNullable<NonNullable<DungeonRenderFrame['skillFrame']>['p2Vfx']>): void {
    const px = frame.player.x;
    const py = frame.player.y;

    // A6: 3D calm cool-cyan gale tornado
    if (vfx.field) {
      this.drawVortex(vfx.field.center.x, vfx.field.center.y, vfx.field.radius, 1.0, frame.deltaMs > 0);
    }

    // A8: Turret amber anchor
    if (vfx.totem) {
      const s = 2 * 25 * SCALE;
      this.put('rune', vfx.totem.center.x * SCALE, 0.07, vfx.totem.center.y * SCALE, -this.clock * 0.9, s, s, COLOR.turret, 0.85);
      this.put('glow', vfx.totem.center.x * SCALE, 0.05, vfx.totem.center.y * SCALE, 0, s * 1.4, s * 1.4, COLOR.turret, 0.25);
    }

    // A12: Armed Storm Traps (pulsing electric rune + trigger boundary + crackling core)
    if (vfx.traps && vfx.traps.length > 0) {
      for (let i = 0; i < vfx.traps.length; i++) {
        const trap = vfx.traps[i];
        const armed = vfx.tick >= trap.armAt;
        const tx = trap.center.x * SCALE;
        const tz = trap.center.y * SCALE;
        const trigS = 2 * trap.triggerRadius * SCALE;
        const pulse = armed ? 0.85 + 0.25 * Math.sin(this.clock * 12 + i * 2) : 0.45;
        this.put('ring', tx, 0.06, tz, 0, trigS, trigS, COLOR.shockBlue, (armed ? 0.42 : 0.22) * pulse);
        this.put('rune', tx, 0.08, tz, this.clock * (armed ? 2.4 : 0.8), 44 * SCALE, 44 * SCALE, armed ? COLOR.shockViolet : COLOR.trapGold, 1.35 * pulse);
        this.put('octa', tx, 0.11, tz, -this.clock * 1.8, 30 * SCALE, 30 * SCALE, COLOR.shockCore, 1.2 * pulse);
        if (armed) {
          this.putBill('spark', tx, 0.42, tz, this.clock * 9 + i, 22 * SCALE, 22 * SCALE, COLOR.shockCore, 2.2 * pulse);
        }
      }
    }

    // A7: Rotating octagonal ward barrier (distinct from floor runes!)
    if (vfx.ward) {
      const pulse = 1 + 0.04 * Math.sin(this.clock * 6);
      const s = 2 * 32 * SCALE * pulse;
      this.put('octa', px * SCALE, 0.22, py * SCALE, this.clock * 1.4, s, s, COLOR.ward, 1.35);
      this.put('octa', px * SCALE, 0.1, py * SCALE, -this.clock * 0.9, s * 0.82, s * 0.82, 0xcff8ff, 0.85);
      const absorbAge = vfx.tick - vfx.ward.absorbedAt;
      if (absorbAge >= 0 && absorbAge <= 6) {
        const k = absorbAge / 6;
        const r = s * (1 + 0.45 * k);
        this.put('hex', px * SCALE, 0.25, py * SCALE, k, r, r, 0xffffff, 2.6 * (1 - k));
      }
    }

    // A4: Stationary channeling crystal beam that ramps width/intensity up to MAX overclock
    if (vfx.beam) {
      const { from, to, hit } = vfx.beam;
      const ch = vfx.beam.charge ?? 0;
      const isMax = ch >= 0.99;
      const rampW = 1 + 0.48 * ch;
      const rampI = 1 + 0.55 * ch;
      const width = (hit ? 28 : 20) * rampW * (1 + 0.08 * Math.sin(this.clock * (70 + 30 * ch)));
      const outerColor = isMax ? 0xffe48c : 0x72d8ff;
      this.putSegment('beam', from.x, from.y, to.x, to.y, 0.22, width, outerColor, (hit ? 2.4 : 1.6) * rampI);
      this.putSegment('beam', from.x, from.y, to.x, to.y, 0.23, width * (0.32 + 0.12 * ch), 0xffffff, (hit ? 2.6 : 1.8) * rampI);
      // Ground channeling focus rune under caster
      const runeS = (36 + 18 * ch) * SCALE;
      this.put('rune', from.x * SCALE, 0.09, from.y * SCALE, this.clock * (2.5 + 4 * ch), runeS, runeS, outerColor, (0.7 + 1.1 * ch));
      if (hit || isMax) {
        const flare = (28 + 18 * ch) * SCALE;
        this.putBill('diamond', to.x * SCALE, 0.42, to.y * SCALE, this.clock * (8 + 8 * ch), flare, flare, isMax ? 0xfff4c2 : 0xd8f8ff, (2.3 + 0.9 * ch));
      }
    }

    // A2 / A8 / A10 flights
    for (let i = 0; i < vfx.flights.length; i++) {
      const flight = vfx.flights[i];
      if (flight.source === 'A10') {
        // A10 Ball Lightning: churning storm-cloud plasma orb + violet corona + white-hot core
        const ox = flight.to.x * SCALE;
        const oz = flight.to.y * SCALE;
        const k = flight.echo ? 0.65 : 1;
        const breathe = 1 + 0.08 * Math.sin(this.clock * 22 + flight.projectile * 1.7);
        const orbS = 54 * SCALE * breathe;
        this.putSegment('bolt', flight.trail.x, flight.trail.y, flight.to.x, flight.to.y, 0.34, 14, COLOR.shockBlue, 1.1 * k);
        this.put('glow', ox, 0.34, oz, 0, orbS * 1.75, orbS * 1.75, COLOR.shockBlue, 0.95 * k);
        this.put('swirl', ox, 0.38, oz, this.clock * 9 + flight.projectile, orbS, orbS, COLOR.shockViolet, 2.1 * k);
        this.put('ring', ox, 0.16, oz, 0, 2 * 1.8 * 32 * SCALE, 2 * 1.8 * 32 * SCALE, COLOR.shockViolet, 0.32 * k);
        this.putBill('spark', ox, 0.44, oz, this.clock * 14, 30 * SCALE * breathe, 30 * SCALE * breathe, COLOR.shockCore, 2.9 * k);
        continue;
      }
      const turret = flight.source === 'A8';
      const col = flight.echo ? COLOR.echo : turret ? COLOR.turret : COLOR.bolt;
      const k = flight.echo ? 0.6 : 1;
      this.putSegment('bolt', flight.trail.x, flight.trail.y, flight.to.x, flight.to.y, 0.28, turret ? 13 : 10, col, 2.4 * k);
      this.put('glow', flight.to.x * SCALE, 0.3, flight.to.y * SCALE, 0, 20 * SCALE, 20 * SCALE, col, 1.4 * k);
    }
  }

  private drawSkillEffects(vfx: NonNullable<NonNullable<DungeonRenderFrame['skillFrame']>['p2Vfx']>): void {
    for (let i = 0; i < vfx.effects.length; i++) {
      const { effect, age } = vfx.effects[i];
      const fresh = !this.seen.has(effect);
      if (fresh) this.seen.add(effect);
      const fade = 1 - age;

      if (effect.kind === 'area') {
        const { origin, shape, source } = effect.area;
        const echoK = effect.echo ? 0.55 : 1;
        const ox = origin.x * SCALE;
        const oz = origin.y * SCALE;
        const R = shape.radius * SCALE;
        if (source === 'A1' && shape.kind === 'cone') {
          const color = effect.echo ? COLOR.echo : COLOR.slash;
          const dir = Math.atan2(shape.direction.y, shape.direction.x);
          const sweep = dir + (age - 0.5) * shape.halfAngle * 1.3;
          const s = (2 * R) / 0.78;
          this.put('crescent', ox, 0.22, oz, -sweep, s, s, color, 2.6 * fade ** 1.3 * echoK);
          this.put('crescent', ox, 0.21, oz, -(sweep - shape.halfAngle * 0.45), s * 1.05, s * 1.05, 0xffffff, 1.2 * fade ** 2 * echoK);
          if (fresh) this.burst(origin.x, origin.y, 9, 130, color, 0.28, 4, 2.6, shape.direction.x, shape.direction.y, shape.halfAngle * 2);
        } else if (source === 'A3') {
          // A3: Fractured Hexagon Pulse (distinct from circular rings!)
          const color = effect.echo ? COLOR.echo : COLOR.pulse;
          const s = (2 * R * (0.35 + 0.72 * age)) / 0.8;
          this.put('hex', ox, 0.16, oz, age * 0.6, s, s, color, 2.5 * fade * echoK);
          this.put('hex', ox, 0.15, oz, -age * 0.9, s * 0.72, s * 0.72, 0xffffff, 1.3 * fade * fade * echoK);
          if (fresh) this.burst(origin.x, origin.y, 12, 125, color, 0.35, 4, 2.5);
        } else if (source === 'A5') {
          // A5: 3D Erupting Fire Pillars + Ground Scorch Cracks + Buoyant Embers
          const color = effect.echo ? COLOR.echo : COLOR.fire;
          const hotColor = effect.echo ? 0xf2d9ff : 0xfff0b8;
          const deepFlame = effect.echo ? 0x7c4dff : COLOR.deepFire;
          const ease = 1 - (1 - Math.min(1, age * 2.4)) ** 3;
          this.put('crack', ox, 0.08, oz, effect.cast * 0.8, 2.1 * R * (0.4 + 0.6 * ease), 2.1 * R * (0.4 + 0.6 * ease), deepFlame, 1.8 * fade * echoK);
          this.put('glow', ox, 0.16, oz, 0, 2.2 * R, 2.2 * R, color, 1.8 * fade * fade * echoK);
          const rise = Math.min(1, age * 1.9);
          const flameFade = age < 0.12 ? age / 0.12 : Math.max(0, 1 - (age - 0.12) / 0.88);
          const pillarH = R * (1.2 + 1.5 * rise);
          const pillarW = R * (0.8 + 0.3 * (1 - age));
          this.putBill('flame', ox, pillarH * 0.45, oz, 0.06 * Math.sin(this.clock * 28), pillarW, pillarH, color, 2.5 * flameFade * echoK);
          this.putBill('flame', ox, pillarH * 0.36, oz, -0.05 * Math.cos(this.clock * 34), pillarW * 0.56, pillarH * 0.75, hotColor, 2.9 * flameFade * flameFade * echoK);
          for (let t = 0; t < 7; t++) {
            const ang = (t / 7) * Math.PI * 2 + effect.cast * 0.7 + age * 0.8;
            const dist = R * (0.28 + 0.48 * ease) * (t % 2 === 0 ? 1 : 0.66);
            const th = R * (0.85 + 1.0 * rise);
            this.putBill('flame', ox + Math.cos(ang) * dist, th * 0.42 + 0.1, oz + Math.sin(ang) * dist, Math.sin(this.clock * 24 + t) * 0.16, R * 0.44, th, t % 2 === 0 ? deepFlame : color, 2.2 * flameFade * echoK);
          }
          if (fresh) {
            this.burst(origin.x, origin.y, 24, 155, color, 0.75, 6, 3.0, 0, 0, Math.PI * 2, -2.6);
            this.burst(origin.x, origin.y, 16, 70, COLOR.ember, 1.0, 5, 2.5, 0, 0, Math.PI * 2, -3.5);
            this.feel?.hit(0.45);
          }
        } else if (source === 'A6') {
          const color = effect.echo ? COLOR.echo : COLOR.gale;
          this.put('swirl', ox, 0.35 + 0.6 * age, oz, -this.clock * 4.5, 1.45 * R, 1.45 * R, color, 0.9 * fade * echoK);
          if (fresh) this.burst(origin.x, origin.y, 8, 80, 0x9ceeff, 0.5, 3.5, 1.5, 0, 0, Math.PI * 2, -2.2);
        } else if (source === 'A9') {
          // A9 Stationary Channeling Whirlwind: ramps spin velocity & glow up to golden-white MAX
          const ch = effect.charge ?? 0;
          const isMax = ch >= 0.99;
          const spin = this.clock * (14 + 10 * ch) + effect.cast * 0.9;
          const s = (2 * R) / 0.8;
          const rampI = 1 + 0.6 * ch;
          const bladeCol = isMax ? 0xffe694 : COLOR.whirlJade;
          this.put('rune', ox, 0.09, oz, -spin * 0.35, (38 + 20 * ch) * SCALE, (38 + 20 * ch) * SCALE, bladeCol, (0.75 + 1.15 * ch) * fade);
          this.put('swirl', ox, 0.14, oz, -spin * 0.65, s * 0.96, s * 0.96, bladeCol, 1.15 * rampI * fade);
          this.put('crescent', ox, 0.24, oz, spin, s, s, bladeCol, 2.4 * rampI * fade);
          this.put('crescent', ox, 0.25, oz, spin + Math.PI, s * 0.98, s * 0.98, COLOR.whirlCore, 2.0 * rampI * fade);
          this.put('crescent', ox, 0.2, oz, -spin * 0.85, s * 0.72, s * 0.72, 0xffffff, (1.4 + 0.8 * ch) * fade * fade);
          if (isMax) {
            this.put('ring', ox, 0.18, oz, 0, s * 0.92, s * 0.92, 0xfff2b8, 1.9 * fade);
          }
          if (fresh) {
            const ang = spin % (Math.PI * 2);
            this.burst(origin.x + Math.cos(ang) * shape.radius * 0.7, origin.y + Math.sin(ang) * shape.radius * 0.7, isMax ? 8 : 5, 130 + 35 * ch, bladeCol, 0.24, 3.5 + ch, 2.4 * rampI, -Math.sin(ang), Math.cos(ang), 0.9);
          }
        } else if (source === 'A11') {
          // A11 Contagion Hex: occult violet-crimson seal + rotating curse runes + rising necrotic motes
          const ease = 1 - (1 - Math.min(1, age * 2.6)) ** 3;
          const s = 2.05 * R * (0.4 + 0.62 * ease);
          this.put('square', ox, 0.11, oz, age * 0.9, s, s, COLOR.hexCrimson, 2.2 * fade * echoK);
          this.put('rune', ox, 0.14, oz, -age * 1.4, s * 0.92, s * 0.92, COLOR.hexViolet, 2.4 * fade * echoK);
          this.put('glow', ox, 0.09, oz, 0, s * 1.1, s * 1.1, COLOR.hexViolet, 1.3 * fade * fade * echoK);
          for (let k = 0; k < 4; k++) {
            const ang = (k / 4) * Math.PI * 2 + age * 1.8;
            const d = R * 0.75 * ease;
            this.putBill('diamond', ox + Math.cos(ang) * d, 0.25 + 0.8 * age, oz + Math.sin(ang) * d, ang, 10 * SCALE, 18 * SCALE, COLOR.hexCore, 2.1 * fade * echoK);
          }
          if (fresh) {
            this.burst(origin.x, origin.y, 16, 110, COLOR.hexViolet, 0.55, 4.5, 2.6, 0, 0, Math.PI * 2, -2.8);
            this.feel?.hit(0.24);
          }
        } else if (source === 'A12') {
          // A12 Storm Trap detonation: sky-piercing thunder pillar + 4 radial ground lightning bolts + scorch crack
          const ease = 1 - (1 - Math.min(1, age * 2.8)) ** 3;
          const colFade = age < 0.14 ? 1 : Math.max(0, 1 - (age - 0.14) / 0.86);
          this.put('crack', ox, 0.09, oz, effect.cast * 0.7, 2.0 * R * ease, 2.0 * R * ease, COLOR.shockBlue, 2.2 * fade * echoK);
          this.put('ring', ox, 0.16, oz, 0, 2.05 * R * (0.3 + 0.78 * ease), 2.05 * R * (0.3 + 0.78 * ease), COLOR.shockViolet, 2.6 * fade * echoK);
          this.putBill('pillar', ox, 2.4, oz, 0, R * (0.52 + 0.25 * (1 - age)), 5.4, COLOR.shockViolet, 2.7 * colFade * echoK);
          this.putBill('pillar', ox, 2.2, oz, 0, R * 0.22, 5.2, COLOR.shockCore, 3.3 * colFade * colFade * echoK);
          for (let b = 0; b < 4; b++) {
            const ang = (b / 4) * Math.PI * 2 + effect.cast * 0.6;
            const reach = shape.radius * (0.5 + 0.5 * ease);
            this.drawLightningBolt(origin.x, origin.y, origin.x + Math.cos(ang) * reach, origin.y + Math.sin(ang) * reach, effect.cast * 17 + b * 23, fade * echoK);
          }
          if (fresh) {
            this.burst(origin.x, origin.y, 20, 175, COLOR.shockViolet, 0.45, 5, 3.0);
            this.burst(origin.x, origin.y, 12, 130, COLOR.shockCore, 0.32, 4, 2.9);
            this.feel?.hit(0.38);
          }
        }
      } else if (effect.kind === 'shot' || effect.kind === 'turretShot') {
        const turret = effect.kind === 'turretShot';
        const color = turret ? COLOR.turret : COLOR.bolt;
        const k = 1 - age;
        const s = (turret ? 42 : 34) * SCALE;
        this.putBill('spark', effect.point.x * SCALE, 0.45, effect.point.y * SCALE, effect.cast * 1.3, s, s, 0xffffff, 2.3 * k * k);
        this.put('glow', effect.point.x * SCALE, 0.3, effect.point.y * SCALE, 0, s * 1.2, s * 1.2, color, 1.9 * k);
        if (fresh) this.burst(effect.point.x, effect.point.y, 5, 120, color, 0.2, 3, 2.3, effect.direction.x, effect.direction.y, 0.7);
      } else if (effect.kind === 'contact') {
        const color = effect.echo ? COLOR.echo : this.sourceColor(effect.source);
        const k = 1 - age;
        const s = (24 + 20 * age) * SCALE;
        this.putBill('spark', effect.point.x * SCALE, 0.5, effect.point.y * SCALE, age * 4, s, s, 0xffffff, 2.4 * k);
        this.put('glow', effect.point.x * SCALE, 0.3, effect.point.y * SCALE, 0, 40 * SCALE, 40 * SCALE, color, 1.6 * k);
        if (fresh) {
          const d = effect.direction;
          this.burst(effect.point.x, effect.point.y, 6, 125, color, 0.28, 3, 2.4, d ? -d.x : 0, d ? -d.y : 0, d ? 1.6 : Math.PI * 2);
        }
      } else if (effect.kind === 'chain') {
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.26, 8 * (1 + age), effect.echo ? COLOR.echo : 0x9de6d8, 2.2 * fade);
      } else if (effect.kind === 'wardRelease') {
        const s = (2 * (34 + 62 * age) * SCALE) / 0.84;
        this.put('octa', effect.point.x * SCALE, 0.16, effect.point.y * SCALE, age * 2, s, s, COLOR.ward, 2.1 * fade);
        if (fresh) this.burst(effect.point.x, effect.point.y, 12, 125, COLOR.ward, 0.42, 4, 2.4);
      } else if (effect.kind === 'turretLand') {
        const s = (2 * (22 + 44 * age) * SCALE) / 0.8;
        this.put('hex', effect.point.x * SCALE, 0.12, effect.point.y * SCALE, 0, s, s, COLOR.turret, 1.8 * fade);
        if (fresh) {
          this.burst(effect.point.x, effect.point.y, 10, 100, COLOR.turret, 0.45, 4, 2.2);
          this.feel?.hit(0.22);
        }
      } else if (effect.kind === 'fieldTail') {
        this.drawVortex(effect.field.center.x, effect.field.center.y, effect.field.radius, fade, false);
      } else if (effect.kind === 'fractureStack') {
        const cx = effect.point.x * SCALE;
        const cz = effect.point.y * SCALE;
        const ratio = effect.stacks / effect.maxStacks;
        const s = (24 + 14 * ratio + 12 * age) * SCALE;
        this.put('crack', cx, 0.14, cz, effect.stacks * 1.1, s, s, COLOR.fractureAmber, 1.7 * fade);
        for (let p = 0; p < effect.stacks; p++) {
          const ang = this.clock * 4 + (p / effect.stacks) * Math.PI * 2;
          const r = 16 * SCALE;
          this.putBill('diamond', cx + Math.cos(ang) * r, 0.52 + 0.12 * p, cz + Math.sin(ang) * r, ang, 10 * SCALE, 15 * SCALE, COLOR.fractureCore, 2.3 * fade);
        }
        if (fresh) this.burst(effect.point.x, effect.point.y, 4, 75, COLOR.fractureAmber, 0.24, 3.5, 2.2);
      } else if (effect.kind === 'fractureBurst') {
        const cx = effect.point.x * SCALE;
        const cz = effect.point.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.2)) ** 3;
        // Temperature ramp: white-hot core -> molten amber hex -> crimson fissure cracks
        this.put('crack', cx, 0.11, cz, effect.stacks * 0.9, 2.1 * R * (0.45 + 0.55 * ease), 2.1 * R * (0.45 + 0.55 * ease), COLOR.fractureCrimson, 2.3 * fade);
        this.put('hex', cx, 0.18, cz, age * 1.2, 2.1 * R * (0.3 + 0.78 * ease), 2.1 * R * (0.3 + 0.78 * ease), COLOR.fractureAmber, 2.7 * fade);
        this.put('glow', cx, 0.2, cz, 0, 1.8 * R * (0.5 + 0.5 * ease), 1.8 * R * (0.5 + 0.5 * ease), COLOR.fractureCore, 2.2 * fade * fade);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + effect.stacks * 0.5;
          const dist = R * (0.2 + 0.85 * ease);
          this.putBill('diamond', cx + Math.cos(ang) * dist, 0.35 + 0.55 * Math.sin(age * Math.PI), cz + Math.sin(ang) * dist, ang + age * 4, 14 * SCALE, 22 * SCALE, k % 2 === 0 ? COLOR.fractureAmber : COLOR.fractureCrimson, 2.6 * fade);
        }
        if (fresh) {
          this.burst(effect.point.x, effect.point.y, 18, 165, COLOR.fractureAmber, 0.45, 5, 3.0, 0, 0, Math.PI * 2, -2.0);
          this.burst(effect.point.x, effect.point.y, 12, 125, COLOR.fractureCrimson, 0.55, 4.5, 2.8, 0, 0, Math.PI * 2, -2.4);
          this.feel?.hit(0.32);
        }
      } else if (effect.kind === 'shatterBurst') {
        const cx = effect.point.x * SCALE;
        const cz = effect.point.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.5)) ** 3;
        // Crystalline dendritic frost star + Beer-Lambert deep ice ring + flying ice facets
        this.put('frost', cx, 0.13, cz, effect.depth * 0.5 + age * 0.25, 2.05 * R * (0.35 + 0.68 * ease), 2.05 * R * (0.35 + 0.68 * ease), COLOR.frostCyan, 2.6 * fade);
        this.put('hex', cx, 0.16, cz, -age * 0.8, 2.0 * R * (0.4 + 0.65 * ease), 2.0 * R * (0.4 + 0.65 * ease), COLOR.frostDeep, 1.9 * fade);
        this.put('glow', cx, 0.22, cz, 0, 1.4 * R, 1.4 * R, COLOR.frostCore, 2.2 * fade * fade);
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + effect.depth * 0.4;
          const dist = R * (0.18 + 0.9 * ease);
          const lift = 0.25 + 0.65 * Math.sin(age * Math.PI);
          this.putBill('diamond', cx + Math.cos(ang) * dist, lift, cz + Math.sin(ang) * dist, ang - age * 5, 12 * SCALE, 20 * SCALE, k % 2 === 0 ? COLOR.frostCore : COLOR.frostCyan, 2.5 * fade);
        }
        if (fresh) {
          this.burst(effect.point.x, effect.point.y, 16, 155, COLOR.frostCyan, 0.45, 4.5, 2.9);
          this.burst(effect.point.x, effect.point.y, 10, 110, COLOR.frostCore, 0.35, 3.5, 2.6);
          this.feel?.hit(effect.depth > 1 ? 0.26 : 0.2);
        }
      } else if (effect.kind === 'conductArc') {
        this.drawLightningBolt(effect.from.x, effect.from.y, effect.to.x, effect.to.y, effect.seed, fade);
        if (fresh) {
          this.burst(effect.to.x, effect.to.y, 9, 135, COLOR.shockViolet, 0.28, 3.5, 2.8);
          this.burst(effect.to.x, effect.to.y, 5, 95, COLOR.shockCore, 0.2, 3, 2.6);
          this.feel?.hit(0.14);
        }
      } else if (effect.kind === 'forkSplit') {
        const s = (26 + 22 * age) * SCALE;
        this.putBill('diamond', effect.point.x * SCALE, 0.38, effect.point.y * SCALE, Math.atan2(effect.direction.y, effect.direction.x), s, s * 0.7, COLOR.bolt, 2.3 * fade);
        if (fresh) this.burst(effect.point.x, effect.point.y, 6, 130, COLOR.bolt, 0.22, 3, 2.4, effect.direction.x, effect.direction.y, 1.4);
      } else if (effect.kind === 'returnTurn') {
        const s = (22 + 30 * age) * SCALE;
        this.put('hex', effect.point.x * SCALE, 0.24, effect.point.y * SCALE, age * 3, s, s, COLOR.bolt, 2.1 * fade);
        if (fresh) this.burst(effect.point.x, effect.point.y, 6, 110, COLOR.bolt, 0.22, 3, 2.3);
      } else if (effect.kind === 'orbZap') {
        this.drawLightningBolt(effect.from.x, effect.from.y, effect.to.x, effect.to.y, effect.seed, fade);
        if (fresh) this.burst(effect.to.x, effect.to.y, 5, 115, COLOR.shockViolet, 0.22, 3, 2.5);
      } else if (effect.kind === 'hexSpread') {
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.3, 12 * (1 - 0.4 * age), COLOR.hexCrimson, 2.1 * fade);
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.31, 4.5, COLOR.hexCore, 2.4 * fade);
        const s = (22 + 26 * age) * SCALE;
        this.put('square', effect.to.x * SCALE, 0.14, effect.to.y * SCALE, age * 2, s, s, COLOR.hexViolet, 2.2 * fade);
        if (fresh) this.burst(effect.to.x, effect.to.y, 8, 105, COLOR.hexViolet, 0.34, 3.5, 2.4, 0, 0, Math.PI * 2, -2.2);
      }
    }
  }

  /** Jagged multi-segment lightning bolt with fine white core, violet-blue halo, and side forks. */
  private drawLightningBolt(x0: number, y0: number, x1: number, y1: number, seed: number, fade: number): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const nx = -dy / len;
    const ny = dx / len;
    const reroll = Math.floor(this.clock * 30);
    const hash = (k: number) => {
      const h = Math.sin((seed + k * 19 + reroll * 13) * 12.9898) * 43758.5453;
      return h - Math.floor(h) - 0.5;
    };
    const segs = 5;
    let px = x0;
    let py = y0;
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const env = i === segs ? 0 : Math.sin(t * Math.PI);
      const jag = hash(i) * Math.min(34, len * 0.24) * env;
      const qx = x0 + dx * t + nx * jag;
      const qy = y0 + dy * t + ny * jag;
      this.putSegment('beam', px, py, qx, qy, 0.34, 15 * (0.5 + 0.5 * fade), COLOR.shockBlue, 1.5 * fade);
      this.putSegment('beam', px, py, qx, qy, 0.35, 9 * (0.5 + 0.5 * fade), COLOR.shockViolet, 2.3 * fade);
      this.putSegment('beam', px, py, qx, qy, 0.36, 3.2, COLOR.shockCore, 3.1 * fade);
      if (i === 2 || i === 3) {
        const sign = i === 2 ? 1 : -1;
        const fx = qx + (dx * 0.22 + nx * sign * len * 0.2) * (0.7 + 0.5 * Math.abs(hash(i + 10)));
        const fy = qy + (dy * 0.22 + ny * sign * len * 0.2) * (0.7 + 0.5 * Math.abs(hash(i + 14)));
        this.putSegment('beam', qx, qy, fx, fy, 0.34, 5.5, COLOR.shockViolet, 1.5 * fade);
        this.putSegment('beam', qx, qy, fx, fy, 0.35, 2.0, COLOR.shockCore, 2.0 * fade);
      }
      px = qx;
      py = qy;
    }
    this.put('glow', x1 * SCALE, 0.3, y1 * SCALE, 0, 34 * SCALE, 34 * SCALE, COLOR.shockViolet, 2.0 * fade);
  }

  private drawVortex(cxSim: number, cySim: number, radiusSim: number, strength: number, emitParticles: boolean): void {
    const cx = cxSim * SCALE;
    const cz = cySim * SCALE;
    const R = radiusSim * SCALE;
    const baseS = 2 * R;
    this.put('glow', cx, 0.05, cz, 0, baseS * 0.95, baseS * 0.95, 0x2ba8cc, 0.15 * strength);
    this.put('swirl', cx, 0.1, cz, -this.clock * 2.5, baseS * 0.96, baseS * 0.96, 0x4ad4f2, 0.46 * strength);
    for (let l = 0; l < 3; l++) {
      const t = (l + 1) / 3;
      const y = 0.28 + t * 1.45 + 0.06 * Math.sin(this.clock * 5 + l * 1.5);
      const funnelS = baseS * (0.34 + 0.54 * t);
      const wobbleX = Math.cos(this.clock * 3.8 + l * 1.7) * 0.07 * t;
      const wobbleZ = Math.sin(this.clock * 3.8 + l * 1.7) * 0.07 * t;
      this.put('swirl', cx + wobbleX, y, cz + wobbleZ, this.clock * -(3 + l * 1.1) + l * 1.2, funnelS, funnelS, l === 1 ? 0x6ee4ff : 0x3dc2e6, (0.4 - 0.08 * t) * strength);
    }
    for (let k = 0; k < 4; k++) {
      const phase = (this.clock * 1.25 + k / 4) % 1;
      const ang = this.clock * 4.2 + (k / 4) * Math.PI * 2;
      const orbitR = R * (0.32 + 0.52 * phase);
      this.putBill('flame', cx + Math.cos(ang) * orbitR, 0.28 + phase * 1.55, cz + Math.sin(ang) * orbitR, 0.5 * Math.cos(ang), R * 0.2, R * 0.55, 0x5edbf5, 0.48 * Math.sin(phase * Math.PI) * strength);
    }
    if (emitParticles) {
      const ang = this.clock * 7.1 + Math.random() * Math.PI * 2;
      const dist = radiusSim * (0.3 + 0.65 * Math.random());
      this.burst(cxSim + Math.cos(ang) * dist, cySim + Math.sin(ang) * dist, 1, 90, 0x7ceaff, 0.5, 3.5, 1.0, -Math.sin(ang), Math.cos(ang), 0.45, -2.2);
    }
  }

  // ------------------------------------------------ Pack & 4 Bosses (36 kinds)
  private drawBossOrPackEffect(active: ActiveBossVfx): void {
    const { effect, age } = active;
    const fresh = !this.seen.has(effect);
    if (fresh) this.seen.add(effect);
    const fade = Math.max(0, 1 - age);

    switch (effect.kind) {
      // --- PACK (6 distinct role attacks) ---
      case 'packGruntSlash': {
        const dir = Math.atan2(effect.direction.y, effect.direction.x);
        const reach = effect.radius * 0.65;
        const cx = (effect.origin.x + Math.cos(dir) * reach) * SCALE;
        const cz = (effect.origin.y + Math.sin(dir) * reach) * SCALE;
        const s = effect.radius * 1.35 * SCALE;
        this.put('claw', cx, 0.24, cz, -dir, s, s, 0xff5a7a, 2.3 * fade);
        this.put('claw', cx, 0.25, cz, -dir, s * 0.85, s * 0.85, 0xffe4ea, 1.3 * fade * fade);
        if (fresh) this.burst(effect.origin.x + Math.cos(dir) * reach, effect.origin.y + Math.sin(dir) * reach, 7, 110, 0xff6f87, 0.28, 3.5, 2.4, effect.direction.x, effect.direction.y, 1.2);
        break;
      }
      case 'packBulwarkSmash': {
        const dir = Math.atan2(effect.direction.y, effect.direction.x);
        const cx = (effect.origin.x + Math.cos(dir) * effect.radius * 0.55) * SCALE;
        const cz = (effect.origin.y + Math.sin(dir) * effect.radius * 0.55) * SCALE;
        const s = effect.radius * 1.65 * SCALE;
        this.put('crack', cx, 0.12, cz, -dir, s, s, 0x4cc9f0, 2.0 * fade);
        this.put('hex', cx, 0.16, cz, age * 0.8, s * (0.45 + 0.65 * age), s * (0.45 + 0.65 * age), 0x8ef2ff, 2.1 * fade);
        if (fresh) this.burst(effect.origin.x + Math.cos(dir) * effect.radius * 0.5, effect.origin.y + Math.sin(dir) * effect.radius * 0.5, 10, 120, 0x63d9f5, 0.35, 4, 2.5);
        break;
      }
      case 'packVolatileBlast': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        this.put('crack', ox, 0.12, oz, 0.5, 2 * R, 2 * R, 0xff5a1f, 2.1 * fade);
        this.put('ring', ox, 0.18, oz, 0, 2.2 * R * (0.3 + 0.75 * age), 2.2 * R * (0.3 + 0.75 * age), 0xffb347, 2.6 * fade);
        this.putBill('flame', ox, R * 0.6, oz, 0, R * 1.1, R * 1.7, 0xff7b29, 2.6 * fade);
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 20, 155, 0xffaa44, 0.55, 5, 3.0, 0, 0, Math.PI * 2, -2.2);
          this.feel?.hit(0.32);
        }
        break;
      }
      case 'packMarkBurst': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        this.putBill('pillar', ox, R * 0.85, oz, 0, R * 0.9, R * 2.1, 0xffcf66, 2.3 * fade);
        this.put('hex', ox, 0.16, oz, age, 2 * R * (0.4 + 0.65 * age), 2 * R * (0.4 + 0.65 * age), 0xffe599, 2.1 * fade);
        if (fresh) this.burst(effect.origin.x, effect.origin.y, 12, 120, 0xffcf66, 0.4, 4, 2.6);
        break;
      }
      case 'packSnareSnap': {
        const end = along(effect.origin, unitVector(effect.direction), effect.length);
        this.putSegment('beam', effect.origin.x, effect.origin.y, end.x, end.y, 0.2, effect.width * 0.85, 0xc399ff, 2.1 * fade);
        break;
      }
      case 'packShotImpact': {
        const col = effect.source === 'spines' ? 0xffcf66 : 0xc399ff;
        const s = (18 + 20 * age) * SCALE;
        this.putBill('spark', effect.point.x * SCALE, 0.4, effect.point.y * SCALE, age * 5, s, s, col, 2.2 * fade);
        if (fresh) this.burst(effect.point.x, effect.point.y, 6, 115, col, 0.28, 3.5, 2.4, -effect.direction.x, -effect.direction.y, 1.5);
        break;
      }

      // --- CHAIN WARDEN (Molten Forge / Steel Chains / Volcanic Slam) ---
      case 'wardenSweep': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const dir = Math.atan2(effect.direction.y, effect.direction.x);
        const sweep = dir + (age * 1.5 - 0.65) * effect.halfAngle;
        const s = (2 * R) / 0.78;
        // Triple-layered molten forge crescent arc (deep red -> blazing orange -> white-hot blade)
        this.put('crescent', ox, 0.20, oz, -sweep + 0.12, s * 1.04, s * 1.04, COLOR.wardenEmber, 2.2 * fade);
        this.put('crescent', ox, 0.28, oz, -sweep, s, s, COLOR.wardenOrange, 2.9 * fade);
        this.put('crescent', ox, 0.34, oz, -sweep - 0.04, s * 0.90, s * 0.90, COLOR.wardenCore, 2.0 * fade * fade);
        // 9 whipping 3D steel chain links + fiery trail along the arc
        for (let l = 0; l < 9; l++) {
          const a = sweep - l * 0.20;
          const dist = R * (0.58 + 0.34 * (l % 2 === 0 ? 1 : 0.85));
          const lx = ox + Math.cos(a) * dist;
          const lz = oz + Math.sin(a) * dist;
          const ly = 0.32 + Math.sin(l * 0.9 + age * 8) * 0.16;
          this.putBill('diamond', lx, ly, lz, a, 18 * SCALE, 11 * SCALE, l % 2 === 0 ? COLOR.wardenSteel : COLOR.wardenOrange, 2.4 * fade);
          if (l % 2 === 0) {
            this.putBill('flame', lx, ly + 0.25, lz, 0.1 * Math.sin(this.clock * 24 + l), 22 * SCALE, 32 * SCALE, COLOR.wardenOrange, 1.8 * fade);
          }
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 22, 175, COLOR.wardenOrange, 0.52, 5.5, 3.0, effect.direction.x, effect.direction.y, effect.halfAngle * 2, -1.8);
          this.burst(effect.origin.x, effect.origin.y, 12, 95, COLOR.wardenCore, 0.72, 4, 2.5, effect.direction.x, effect.direction.y, effect.halfAngle * 1.8, -3.2);
          this.feel?.hit(0.42);
        }
        break;
      }
      case 'wardenSlam': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.4)) ** 3;
        const rise = Math.min(1, age * 2.0);
        const flameFade = age < 0.10 ? age / 0.10 : Math.max(0, 1 - (age - 0.10) / 0.90);
        // Deep crater cracks + ground glow + double 3D shockwave rings
        this.put('crack', ox, 0.10, oz, 0.2, 2.25 * R * (0.45 + 0.55 * ease), 2.25 * R * (0.45 + 0.55 * ease), COLOR.wardenEmber, 2.5 * fade);
        this.put('glow', ox, 0.15, oz, 0, 2.3 * R, 2.3 * R, COLOR.wardenOrange, 1.9 * fade * fade);
        this.put('ring', ox, 0.18, oz, 0, 2.3 * R * (0.22 + 0.86 * ease), 2.3 * R * (0.22 + 0.86 * ease), COLOR.wardenOrange, 2.8 * fade);
        this.put('ring', ox, 0.42 + 0.55 * age, oz, 0, 1.85 * R * (0.30 + 0.78 * ease), 1.85 * R * (0.30 + 0.78 * ease), COLOR.wardenCore, 2.0 * fade * fade);
        // Central volcanic fire geyser + 8 radial erupting 3D flame plumes (A5-grade 3D volume!)
        const pH = R * (1.35 + 1.55 * rise);
        const pW = R * (0.85 + 0.30 * (1 - age));
        this.putBill('flame', ox, pH * 0.44, oz, 0.06 * Math.sin(this.clock * 28), pW, pH, COLOR.wardenOrange, 2.7 * flameFade);
        this.putBill('flame', ox, pH * 0.36, oz, -0.05 * Math.cos(this.clock * 32), pW * 0.54, pH * 0.76, COLOR.wardenCore, 3.0 * flameFade * flameFade);
        for (let t = 0; t < 8; t++) {
          const ang = (t / 8) * Math.PI * 2 + age * 0.65;
          const dist = R * (0.32 + 0.52 * ease) * (t % 2 === 0 ? 1 : 0.72);
          const th = R * (0.95 + 1.05 * rise);
          this.putBill('flame', ox + Math.cos(ang) * dist, th * 0.40 + 0.12, oz + Math.sin(ang) * dist, Math.sin(this.clock * 24 + t) * 0.16, R * 0.46, th, t % 2 === 0 ? COLOR.wardenEmber : COLOR.wardenOrange, 2.4 * flameFade);
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 28, 185, COLOR.wardenOrange, 0.72, 6, 3.1, 0, 0, Math.PI * 2, -2.6);
          this.burst(effect.origin.x, effect.origin.y, 18, 85, COLOR.wardenCore, 1.05, 4.8, 2.7, 0, 0, Math.PI * 2, -3.6);
          this.feel?.hit(0.58);
        }
        break;
      }
      case 'wardenHookLaunch': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const s = (18 + 42 * age) * 2 * SCALE;
        this.put('ring', ox, 0.24, oz, 0, s, s, COLOR.wardenOrange, 2.5 * fade);
        this.put('ring', ox, 0.34, oz, 0, s * 0.65, s * 0.65, COLOR.wardenCore, 2.2 * fade * fade);
        this.putBill('spark', ox, 0.55, oz, age * 5, 42 * SCALE, 42 * SCALE, COLOR.wardenCore, 2.6 * fade);
        if (fresh) this.burst(effect.origin.x, effect.origin.y, 14, 165, COLOR.wardenOrange, 0.38, 4.5, 2.8, effect.direction.x, effect.direction.y, 0.85, -1.5);
        break;
      }
      case 'wardenHookTrail': {
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.28, 18, COLOR.wardenEmber, 1.9 * fade);
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.30, 8, COLOR.wardenCore, 2.4 * fade);
        const steps = 10;
        for (let k = 1; k < steps; k++) {
          const u = k / steps;
          const x = (effect.from.x + (effect.to.x - effect.from.x) * u) * SCALE;
          const z = (effect.from.y + (effect.to.y - effect.from.y) * u) * SCALE;
          const y = 0.34 + Math.sin(u * Math.PI) * 0.18;
          this.putBill('diamond', x, y, z, u * 4 + this.clock * 3, 16 * SCALE, 11 * SCALE, k % 2 === 0 ? COLOR.wardenSteel : COLOR.wardenOrange, 2.3 * fade);
        }
        break;
      }
      case 'wardenHookImpact': {
        const ox = effect.point.x * SCALE;
        const oz = effect.point.y * SCALE;
        const col = effect.hitPlayer ? COLOR.wardenOrange : COLOR.wardenSteel;
        const s = (18 + 52 * age) * 2 * SCALE;
        this.put('ring', ox, 0.20, oz, 0, s, s, col, 2.6 * fade);
        this.put('crack', ox, 0.12, oz, 0.5, s * 0.85, s * 0.85, COLOR.wardenEmber, 2.0 * fade);
        this.putBill('flame', ox, 0.75 + 0.5 * age, oz, 0, 36 * SCALE, 62 * SCALE, col, 2.4 * fade);
        this.putBill('spark', ox, 0.65, oz, age * 6, 48 * SCALE, 48 * SCALE, COLOR.wardenCore, 2.6 * fade * fade);
        if (fresh) {
          this.burst(effect.point.x, effect.point.y, 18, 165, col, 0.48, 5, 2.9, 0, 0, Math.PI * 2, -2.4);
          this.feel?.hit(0.42);
        }
        break;
      }

      // --- VOID ARCHER (Piercing Sky-Lances / Ethereal Violet-Gold Feathers / Gale) ---
      case 'archerNail': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.5)) ** 3;
        // 3-tier descending golden-violet sky-lance + expanding hex rune + orbiting feather sparks
        this.putBill('pillar', ox, 3.1, oz, 0, 1.55 * (1 - 0.35 * age), 6.2, COLOR.archerViolet, 2.2 * fade);
        this.putBill('pillar', ox, 2.9, oz, 0, 0.95 * (1 - 0.25 * age), 5.8, COLOR.archerGold, 2.8 * fade);
        this.putBill('pillar', ox, 2.7, oz, 0, 0.38, 5.4, COLOR.archerIvory, 3.0 * fade * fade);
        this.put('hex', ox, 0.14, oz, age * 1.4, 2.1 * R * (0.3 + 0.75 * ease), 2.1 * R * (0.3 + 0.75 * ease), COLOR.archerGold, 2.5 * fade);
        this.put('ring', ox, 0.22 + 0.45 * age, oz, 0, 2.0 * R * (0.25 + 0.9 * ease), 2.0 * R * (0.25 + 0.9 * ease), COLOR.archerViolet, 2.1 * fade);
        for (let f = 0; f < 4; f++) {
          const a = (f / 4) * Math.PI * 2 + age * 3.5;
          const dist = R * (0.4 + 0.65 * ease);
          this.putBill('diamond', ox + Math.cos(a) * dist, 0.55 + age * 1.5, oz + Math.sin(a) * dist, a, 16 * SCALE, 24 * SCALE, COLOR.archerIvory, 2.4 * fade);
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 18, 150, COLOR.archerGold, 0.55, 4.5, 2.9, 0, 0, Math.PI * 2, -2.6);
          this.burst(effect.origin.x, effect.origin.y, 10, 95, COLOR.archerViolet, 0.72, 4, 2.5, 0, 0, Math.PI * 2, -3.2);
          this.feel?.hit(0.34);
        }
        break;
      }
      case 'archerLungeStreak': {
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.24, 34, COLOR.archerViolet, 1.9 * fade);
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.28, 18, COLOR.archerGold, 2.6 * fade);
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.31, 7, COLOR.archerIvory, 2.9 * fade);
        for (let k = 1; k <= 5; k++) {
          const u = k / 6;
          const x = (effect.from.x + (effect.to.x - effect.from.x) * u) * SCALE;
          const z = (effect.from.y + (effect.to.y - effect.from.y) * u) * SCALE;
          this.putBill('diamond', x, 0.45 + Math.sin(u * Math.PI) * 0.4, z, u * 4, 18 * SCALE, 26 * SCALE, COLOR.archerGold, 2.2 * fade);
        }
        break;
      }
      case 'archerSnagBurst': {
        const ox = effect.point.x * SCALE;
        const oz = effect.point.y * SCALE;
        const R = (28 + 64 * age) * SCALE;
        this.put('hex', ox, 0.16, oz, age * 1.8, 2 * R, 2 * R, COLOR.archerGold, 2.7 * fade);
        this.put('hex', ox, 0.24 + 0.4 * age, oz, -age * 2.2, 1.65 * R, 1.65 * R, COLOR.archerViolet, 2.2 * fade);
        this.putBill('pillar', ox, 2.2, oz, 0, 1.1 * fade, 4.4, COLOR.archerGold, 2.5 * fade);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + age * 1.4;
          this.putBill('flame', ox + Math.cos(a) * R * 0.7, 0.65 + 0.55 * age, oz + Math.sin(a) * R * 0.7, 0, 26 * SCALE, 48 * SCALE, k % 2 === 0 ? COLOR.archerGold : COLOR.archerViolet, 2.3 * fade);
        }
        if (fresh) {
          this.burst(effect.point.x, effect.point.y, 22, 165, COLOR.archerGold, 0.58, 5, 3.0, 0, 0, Math.PI * 2, -2.8);
          this.feel?.hit(0.46);
        }
        break;
      }
      case 'archerWingSlash': {
        const dir = Math.atan2(effect.direction.y, effect.direction.x);
        const cx = (effect.origin.x + Math.cos(dir) * effect.radius * 0.55) * SCALE;
        const cz = (effect.origin.y + Math.sin(dir) * effect.radius * 0.55) * SCALE;
        const s = effect.radius * 1.75 * SCALE;
        // 3 stacked 3D claw arcs rising in elevation + feather glint
        this.put('claw', cx, 0.20, cz, -dir + 0.08, s * 1.08, s * 1.08, COLOR.archerViolet, 2.2 * fade);
        this.put('claw', cx, 0.36, cz, -dir, s, s, COLOR.archerGold, 2.8 * fade);
        this.put('claw', cx, 0.52, cz, -dir - 0.06, s * 0.82, s * 0.82, COLOR.archerIvory, 2.0 * fade * fade);
        if (fresh) {
          this.burst(effect.origin.x + Math.cos(dir) * effect.radius * 0.5, effect.origin.y + Math.sin(dir) * effect.radius * 0.5, 16, 155, COLOR.archerGold, 0.45, 4.5, 2.8, effect.direction.x, effect.direction.y, 1.6, -2.0);
          this.feel?.hit(0.32);
        }
        break;
      }
      case 'archerGust': {
        const tx = effect.to.x * SCALE;
        const tz = effect.to.y * SCALE;
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.24, 28, COLOR.archerViolet, 1.9 * fade);
        // 3-tier 3D rising wind vortex (mini A6 in violet-gold!)
        for (let k = 0; k < 3; k++) {
          const y = 0.25 + k * 0.45 + age * 0.5;
          const sz = (36 + k * 14) * SCALE;
          this.put('swirl', tx, y, tz, (k % 2 === 0 ? -1 : 1) * this.clock * 5.2 + k, sz, sz, k === 1 ? COLOR.archerGold : COLOR.archerViolet, 2.0 * fade);
        }
        break;
      }
      case 'archerVolleyFlash': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        this.putBill('spark', ox, 0.55, oz, age * 4, 42 * SCALE, 42 * SCALE, COLOR.archerIvory, 2.7 * fade);
        this.put('hex', ox, 0.28, oz, age * 2, 48 * SCALE, 48 * SCALE, COLOR.archerGold, 2.0 * fade);
        break;
      }
      case 'archerVolleyImpact': {
        const ox = effect.point.x * SCALE;
        const oz = effect.point.y * SCALE;
        const col = effect.hitPlayer ? COLOR.archerGold : COLOR.archerViolet;
        this.putBill('spark', ox, 0.48, oz, age * 5, 30 * SCALE, 30 * SCALE, COLOR.archerIvory, 2.5 * fade);
        this.put('ring', ox, 0.18, oz, 0, (14 + 26 * age) * 2 * SCALE, (14 + 26 * age) * 2 * SCALE, col, 2.1 * fade);
        if (fresh) this.burst(effect.point.x, effect.point.y, 9, 130, col, 0.35, 3.8, 2.6, 0, 0, Math.PI * 2, -1.8);
        break;
      }
      case 'archerCordSnap': {
        const dir = unitVector(effect.direction);
        const end = along(effect.origin, dir, effect.length);
        const drawCord = (fx: number, fy: number, tx: number, ty: number, w: number) => {
          this.putSegment('beam', fx, fy, tx, ty, 0.24, w * 1.25, COLOR.archerViolet, 2.1 * fade);
          this.putSegment('beam', fx, fy, tx, ty, 0.28, w * 0.85, COLOR.archerGold, 2.9 * fade);
          this.putSegment('beam', fx, fy, tx, ty, 0.31, w * 0.30, COLOR.archerIvory, 3.0 * fade);
          for (let n = 1; n <= 5; n++) {
            const u = n / 6;
            const nx = (fx + (tx - fx) * u) * SCALE;
            const nz = (fy + (ty - fy) * u) * SCALE;
            this.putBill('diamond', nx, 0.42 + Math.sin(u * Math.PI) * 0.35, nz, age * 6 + n, 18 * SCALE, 26 * SCALE, COLOR.archerIvory, 2.4 * fade);
          }
        };
        drawCord(effect.origin.x, effect.origin.y, end.x, end.y, effect.width);
        if (effect.extra) {
          drawCord(effect.extra.from.x, effect.extra.from.y, effect.extra.to.x, effect.extra.to.y, effect.extra.width);
        }
        if (fresh) {
          this.burst(end.x, end.y, 14, 150, COLOR.archerGold, 0.45, 4.5, 2.9, 0, 0, Math.PI * 2, -2.2);
          this.feel?.hit(0.42);
        }
        break;
      }

      // --- SEAL BINDER (Crimson-Amber Occult Monolith / Rotating Seal Pillars / Cross Fissure) ---
      case 'binderSeal': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.4)) ** 3;
        // Counter-rotating double square seal runes + 3-tier crimson-amber obelisk + rising keystone crystal
        this.put('square', ox, 0.14, oz, age * 1.6, 2.1 * R * (0.4 + 0.65 * ease), 2.1 * R * (0.4 + 0.65 * ease), COLOR.binderCrimson, 2.5 * fade);
        this.put('square', ox, 0.19, oz, -age * 2.2, 1.55 * R * (0.5 + 0.5 * ease), 1.55 * R * (0.5 + 0.5 * ease), COLOR.binderAmber, 2.2 * fade);
        this.putBill('pillar', ox, 2.7, oz, 0, 1.45 * (1 - 0.25 * age), 5.4, COLOR.binderCrimson, 2.6 * fade);
        this.putBill('pillar', ox, 2.5, oz, 0, 0.55, 5.0, COLOR.binderAmber, 2.8 * fade * fade);
        this.putBill('diamond', ox, 1.1 + 1.8 * ease, oz, age * 4, 24 * SCALE, 32 * SCALE, COLOR.binderIvory, 2.6 * fade);
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 16, 135, COLOR.binderAmber, 0.52, 4.5, 2.8, 0, 0, Math.PI * 2, -2.5);
          this.feel?.hit(0.28);
        }
        break;
      }
      case 'binderDescendSlam': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.3)) ** 3;
        const rise = Math.min(1, age * 2.0);
        const flameFade = age < 0.10 ? age / 0.10 : Math.max(0, 1 - (age - 0.10) / 0.90);
        // Deep crimson crater + 3 staggered rising square shockwaves + 8 radial crimson flame/crystal plumes!
        this.put('crack', ox, 0.10, oz, 0.3, 2.35 * R * (0.45 + 0.55 * ease), 2.35 * R * (0.45 + 0.55 * ease), COLOR.binderCrimson, 2.7 * fade);
        this.put('glow', ox, 0.14, oz, 0, 2.3 * R, 2.3 * R, COLOR.binderCrimson, 1.9 * fade * fade);
        for (let sq = 0; sq < 3; sq++) {
          const y = 0.16 + sq * 0.26 + age * 0.45;
          const sc = (2.15 - sq * 0.28) * R * (0.25 + 0.85 * ease);
          this.put('square', ox, y, oz, (sq % 2 === 0 ? 1 : -1) * age * 1.4 + sq * 0.4, sc, sc, sq === 1 ? COLOR.binderAmber : COLOR.binderCrimson, (2.6 - sq * 0.35) * fade);
        }
        this.putBill('pillar', ox, 3.2, oz, 0, 1.8 * (1 - 0.2 * age), 6.4, COLOR.binderCrimson, 2.8 * flameFade);
        this.putBill('pillar', ox, 2.9, oz, 0, 0.72, 5.8, COLOR.binderIvory, 2.9 * flameFade * flameFade);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + age * 0.7;
          const dist = R * (0.34 + 0.54 * ease);
          const th = R * (0.9 + 1.1 * rise);
          this.putBill('flame', ox + Math.cos(a) * dist, th * 0.42 + 0.12, oz + Math.sin(a) * dist, Math.sin(this.clock * 22 + k) * 0.14, R * 0.42, th, k % 2 === 0 ? COLOR.binderCrimson : COLOR.binderAmber, 2.4 * flameFade);
          if (k % 2 === 0) {
            this.putBill('diamond', ox + Math.cos(a) * dist * 1.08, 0.5 + 1.9 * ease, oz + Math.sin(a) * dist * 1.08, a, 18 * SCALE, 26 * SCALE, COLOR.binderIvory, 2.3 * fade);
          }
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 30, 185, COLOR.binderCrimson, 0.72, 6, 3.1, 0, 0, Math.PI * 2, -2.6);
          this.burst(effect.origin.x, effect.origin.y, 16, 95, COLOR.binderAmber, 0.95, 4.8, 2.8, 0, 0, Math.PI * 2, -3.5);
          this.feel?.hit(0.6);
        }
        break;
      }
      case 'binderStuckBurst': {
        const ox = effect.point.x * SCALE;
        const oz = effect.point.y * SCALE;
        const s = (24 + 54 * age) * 2 * SCALE;
        this.put('crack', ox, 0.12, oz, 0.4, s, s, COLOR.binderAmber, 2.4 * fade);
        this.put('square', ox, 0.20, oz, age * 1.5, s * 0.9, s * 0.9, COLOR.binderCrimson, 2.3 * fade);
        this.put('hex', ox, 0.28 + 0.3 * age, oz, -age * 1.6, s * 0.75, s * 0.75, COLOR.binderIvory, 2.0 * fade);
        if (fresh) this.burst(effect.point.x, effect.point.y, 16, 145, COLOR.binderAmber, 0.5, 4.5, 2.7, 0, 0, Math.PI * 2, -2.2);
        break;
      }
      case 'binderRing': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const midR = (effect.inner + effect.outer) * 0.5 * SCALE;
        const d = midR * 2;
        this.put('ring', ox, 0.18, oz, 0, d / 0.86, d / 0.86, COLOR.binderCrimson, 2.7 * fade);
        this.put('square', ox, 0.20, oz, age * 1.1, d, d, COLOR.binderAmber, 2.2 * fade);
        // 12 radial crimson-amber seal pillars erupting along the ring perimeter!
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2 + age * 0.4;
          const px = ox + Math.cos(a) * midR;
          const pz = oz + Math.sin(a) * midR;
          this.putBill('pillar', px, 1.55 + 0.45 * age, pz, 0, 0.75, 3.2, k % 2 === 0 ? COLOR.binderCrimson : COLOR.binderAmber, 2.3 * fade);
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 20, 160, COLOR.binderCrimson, 0.52, 5, 2.9, 0, 0, Math.PI * 2, -2.4);
          this.feel?.hit(0.42);
        }
        break;
      }
      case 'binderRingCore': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const s = 2 * R * (0.25 + 0.85 * age);
        this.put('square', ox, 0.18, oz, -age * 1.5, s, s, COLOR.binderCrimson, 2.8 * fade);
        this.put('square', ox, 0.24, oz, age * 1.8, s * 0.72, s * 0.72, COLOR.binderAmber, 2.4 * fade);
        this.putBill('pillar', ox, 2.8, oz, 0, 1.5 * (1 - 0.2 * age), 5.6, COLOR.binderCrimson, 2.7 * fade);
        this.putBill('pillar', ox, 2.6, oz, 0, 0.65, 5.2, COLOR.binderIvory, 2.8 * fade * fade);
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 22, 165, COLOR.binderAmber, 0.56, 5.2, 3.0, 0, 0, Math.PI * 2, -2.8);
          this.feel?.hit(0.45);
        }
        break;
      }
      case 'binderCross': {
        const dir = unitVector(effect.direction);
        const perp = { x: -dir.y, y: dir.x };
        const half = effect.length * 0.5;
        // Triple-layered beams along both arms + 8 erupting vertical crimson flame-pillars!
        for (const axis of [dir, perp]) {
          const fx = effect.origin.x - axis.x * half;
          const fy = effect.origin.y - axis.y * half;
          const tx = effect.origin.x + axis.x * half;
          const ty = effect.origin.y + axis.y * half;
          this.putSegment('beam', fx, fy, tx, ty, 0.20, effect.width * 1.3, COLOR.binderCrimson, 2.2 * fade);
          this.putSegment('beam', fx, fy, tx, ty, 0.25, effect.width * 0.85, COLOR.binderAmber, 2.8 * fade);
          this.putSegment('beam', fx, fy, tx, ty, 0.28, effect.width * 0.30, COLOR.binderIvory, 2.9 * fade);
          for (const sign of [-1, 1]) {
            for (const frac of [0.42, 0.82]) {
              const px = (effect.origin.x + axis.x * half * frac * sign) * SCALE;
              const pz = (effect.origin.y + axis.y * half * frac * sign) * SCALE;
              this.putBill('flame', px, 0.85 + 0.5 * age, pz, 0, 30 * SCALE, 58 * SCALE, COLOR.binderCrimson, 2.4 * fade);
            }
          }
        }
        this.putBill('diamond', effect.origin.x * SCALE, 0.85, effect.origin.y * SCALE, age * 4, 34 * SCALE, 44 * SCALE, COLOR.binderIvory, 2.8 * fade);
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 18, 165, COLOR.binderCrimson, 0.5, 5, 2.9, 0, 0, Math.PI * 2, -2.5);
          this.feel?.hit(0.45);
        }
        break;
      }
      case 'binderBurst': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        this.putBill('pillar', ox, 2.8, oz, 0, 1.45, 5.6, COLOR.binderCrimson, 2.7 * fade);
        this.putBill('pillar', ox, 2.6, oz, 0, 0.55, 5.2, COLOR.binderIvory, 2.8 * fade * fade);
        this.put('square', ox, 0.16, oz, age * 1.8, 2.1 * R, 2.1 * R, COLOR.binderAmber, 2.4 * fade);
        this.put('square', ox, 0.22, oz, -age * 1.4, 1.55 * R, 1.55 * R, COLOR.binderCrimson, 2.1 * fade);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + age * 2.2;
          const dist = R * (0.35 + 0.85 * age);
          this.putBill('diamond', ox + Math.cos(a) * dist, 0.55 + age * 1.8, oz + Math.sin(a) * dist, a, 18 * SCALE, 24 * SCALE, k % 2 === 0 ? COLOR.binderIvory : COLOR.binderAmber, 2.4 * fade);
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 20, 155, COLOR.binderCrimson, 0.55, 5, 2.9, 0, 0, Math.PI * 2, -2.6);
          this.feel?.hit(0.38);
        }
        break;
      }

      // --- ABYSS REGENT (Royal Void-Violet Cataclysm / Cosmic Pillars / Phase-2 Nova) ---
      case 'regentBlinkArrive': {
        const fx = effect.from.x * SCALE;
        const fz = effect.from.y * SCALE;
        const tx = effect.to.x * SCALE;
        const tz = effect.to.y * SCALE;
        // Dimensional rift pillars at BOTH departure & arrival + connecting void tear beam
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.26, 30, COLOR.regentViolet, 2.2 * fade);
        this.putSegment('beam', effect.from.x, effect.from.y, effect.to.x, effect.to.y, 0.29, 10, COLOR.regentCore, 2.6 * fade);
        this.putBill('pillar', fx, 2.2, fz, 0, 1.1 * fade, 4.4, COLOR.regentIndigo, 2.2 * fade);
        this.putBill('pillar', tx, 2.8, tz, 0, 1.45 * fade, 5.6, COLOR.regentViolet, 2.7 * fade);
        this.putBill('pillar', tx, 2.6, tz, 0, 0.52 * fade, 5.2, COLOR.regentGold, 2.8 * fade * fade);
        this.put('octa', fx, 0.16, fz, age * 2.4, 82 * SCALE, 82 * SCALE, COLOR.regentIndigo, 2.0 * fade);
        this.put('octa', tx, 0.18, tz, -age * 2.4, 96 * SCALE, 96 * SCALE, COLOR.regentGold, 2.6 * fade);
        this.put('swirl', tx, 0.45 + 0.5 * age, tz, this.clock * 6, 78 * SCALE, 78 * SCALE, COLOR.regentViolet, 2.2 * fade);
        if (fresh) {
          this.burst(effect.to.x, effect.to.y, 20, 155, COLOR.regentViolet, 0.5, 4.8, 2.9, 0, 0, Math.PI * 2, -2.5);
          this.burst(effect.to.x, effect.to.y, 10, 90, COLOR.regentGold, 0.65, 4, 2.6, 0, 0, Math.PI * 2, -3.2);
        }
        break;
      }
      case 'regentPierceBeam':
      case 'regentPierceAftershock': {
        const isAfter = effect.kind === 'regentPierceAftershock';
        const dir = unitVector(effect.direction);
        const end = along(effect.origin, dir, effect.length);
        const mainCol = isAfter ? COLOR.regentGold : COLOR.regentViolet;
        // Triple-layered cosmic void lance + 6 erupting vertical plumes marching down the lane!
        this.putSegment('beam', effect.origin.x, effect.origin.y, end.x, end.y, 0.22, effect.width * (isAfter ? 1.45 : 1.25), COLOR.regentIndigo, 2.1 * fade);
        this.putSegment('beam', effect.origin.x, effect.origin.y, end.x, end.y, 0.26, effect.width * (isAfter ? 1.05 : 0.85), mainCol, 2.9 * fade);
        this.putSegment('beam', effect.origin.x, effect.origin.y, end.x, end.y, 0.30, effect.width * 0.34, COLOR.regentCore, 3.0 * fade);
        for (let k = 1; k <= 6; k++) {
          const u = k / 7;
          const px = (effect.origin.x + (end.x - effect.origin.x) * u) * SCALE;
          const pz = (effect.origin.y + (end.y - effect.origin.y) * u) * SCALE;
          this.putBill('flame', px, 0.78 + 0.55 * age, pz, Math.sin(this.clock * 26 + k) * 0.14, 28 * SCALE, 56 * SCALE, k % 2 === 0 ? mainCol : COLOR.regentCore, 2.4 * fade);
        }
        if (fresh) {
          this.burst(end.x, end.y, 14, 150, mainCol, 0.45, 4.5, 2.8, 0, 0, Math.PI * 2, -2.2);
          this.feel?.hit(isAfter ? 0.46 : 0.36);
        }
        break;
      }
      case 'regentFanCast': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        this.putBill('spark', ox, 0.60, oz, age * 5, 52 * SCALE, 52 * SCALE, COLOR.regentGold, 2.7 * fade);
        this.put('octa', ox, 0.25, oz, -age * 2.5, 64 * SCALE, 64 * SCALE, COLOR.regentViolet, 2.2 * fade);
        break;
      }
      case 'regentSealsPillar': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.4)) ** 3;
        // 3-tier towering abyssal void pillar + counter-rotating double octa + 4 spiraling golden diamonds
        this.putBill('pillar', ox, 3.2, oz, 0, 1.75 * (1 - 0.25 * age), 6.4, COLOR.regentIndigo, 2.3 * fade);
        this.putBill('pillar', ox, 3.0, oz, 0, 1.15 * (1 - 0.2 * age), 6.0, COLOR.regentViolet, 2.8 * fade);
        this.putBill('pillar', ox, 2.8, oz, 0, 0.46, 5.6, COLOR.regentGold, 2.9 * fade * fade);
        this.put('octa', ox, 0.15, oz, age * 1.6, 2.15 * R * (0.35 + 0.7 * ease), 2.15 * R * (0.35 + 0.7 * ease), COLOR.regentGold, 2.6 * fade);
        this.put('octa', ox, 0.22, oz, -age * 2.1, 1.65 * R * (0.45 + 0.6 * ease), 1.65 * R * (0.45 + 0.6 * ease), COLOR.regentViolet, 2.2 * fade);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + age * 4.2;
          this.putBill('diamond', ox + Math.cos(a) * R * 0.65, 0.6 + age * 2.2, oz + Math.sin(a) * R * 0.65, a, 16 * SCALE, 24 * SCALE, COLOR.regentGold, 2.5 * fade);
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 18, 150, COLOR.regentGold, 0.55, 4.8, 2.9, 0, 0, Math.PI * 2, -2.8);
          this.feel?.hit(0.32);
        }
        break;
      }
      case 'regentSlam': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const R = effect.radius * SCALE;
        const ease = 1 - (1 - Math.min(1, age * 2.3)) ** 3;
        const rise = Math.min(1, age * 2.0);
        const flameFade = age < 0.10 ? age / 0.10 : Math.max(0, 1 - (age - 0.10) / 0.90);
        // Abyssal Singularity Slam: deep crack + cosmic vortex pillar + 2 rising swirl rings + 8 radial void flames!
        this.put('crack', ox, 0.10, oz, 0.1, 2.35 * R * (0.45 + 0.55 * ease), 2.35 * R * (0.45 + 0.55 * ease), COLOR.regentViolet, 2.8 * fade);
        this.put('glow', ox, 0.14, oz, 0, 2.4 * R, 2.4 * R, COLOR.regentViolet, 2.0 * fade * fade);
        this.put('octa', ox, 0.18, oz, age * 1.4, 2.2 * R * (0.25 + 0.85 * ease), 2.2 * R * (0.25 + 0.85 * ease), COLOR.regentGold, 2.7 * fade);
        this.put('swirl', ox, 0.35 + 0.7 * age, oz, -this.clock * 5.2, 1.8 * R, 1.8 * R, COLOR.regentViolet, 2.2 * fade);
        this.put('swirl', ox, 0.85 + 1.1 * age, oz, this.clock * 6.4, 1.3 * R, 1.3 * R, COLOR.regentGold, 1.9 * fade * fade);
        this.putBill('pillar', ox, 3.4, oz, 0, 2.0 * (1 - 0.2 * age), 6.8, COLOR.regentViolet, 2.9 * flameFade);
        this.putBill('pillar', ox, 3.1, oz, 0, 0.78, 6.2, COLOR.regentCore, 3.0 * flameFade * flameFade);
        for (let t = 0; t < 8; t++) {
          const ang = (t / 8) * Math.PI * 2 + age * 0.8;
          const dist = R * (0.34 + 0.54 * ease);
          const th = R * (0.95 + 1.15 * rise);
          this.putBill('flame', ox + Math.cos(ang) * dist, th * 0.44 + 0.12, oz + Math.sin(ang) * dist, Math.sin(this.clock * 24 + t) * 0.15, R * 0.44, th, t % 2 === 0 ? COLOR.regentViolet : COLOR.regentGold, 2.5 * flameFade);
        }
        if (fresh) {
          this.burst(effect.origin.x, effect.origin.y, 32, 190, COLOR.regentViolet, 0.75, 6, 3.2, 0, 0, Math.PI * 2, -2.8);
          this.burst(effect.origin.x, effect.origin.y, 18, 95, COLOR.regentGold, 1.0, 4.8, 2.9, 0, 0, Math.PI * 2, -3.6);
          this.feel?.hit(0.62);
        }
        break;
      }
      case 'regentSlamRing': {
        const ox = effect.origin.x * SCALE;
        const oz = effect.origin.y * SCALE;
        const midR = (effect.inner + effect.outer) * 0.5 * SCALE;
        const d = midR * 2;
        this.put('octa', ox, 0.18, oz, age * 1.2, d, d, COLOR.regentViolet, 2.7 * fade);
        this.put('octa', ox, 0.22, oz, -age * 1.4, d * 0.94, d * 0.94, COLOR.regentGold, 2.2 * fade);
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2 + age * 0.5;
          this.putBill('pillar', ox + Math.cos(a) * midR, 1.65 + 0.5 * age, oz + Math.sin(a) * midR, 0, 0.78, 3.4, k % 2 === 0 ? COLOR.regentViolet : COLOR.regentGold, 2.4 * fade);
        }
        if (fresh) this.feel?.hit(0.42);
        break;
      }
      case 'regentStormLaunch': {
        for (let i = 0; i < effect.shards.length; i++) {
          const sh = effect.shards[i];
          const sx = sh.origin.x * SCALE;
          const sz = sh.origin.y * SCALE;
          this.put('octa', sx, 0.24, sz, age * 3 + i, 34 * SCALE, 34 * SCALE, COLOR.regentViolet, 2.2 * fade);
          this.putBill('diamond', sx, 0.60, sz, age * 7 + i, 26 * SCALE, 32 * SCALE, COLOR.regentCore, 2.7 * fade);
          this.putBill('spark', sx, 0.65, sz, -age * 5, 34 * SCALE, 34 * SCALE, COLOR.regentGold, 2.4 * fade);
        }
        break;
      }
      case 'regentShardBreak': {
        const ox = effect.point.x * SCALE;
        const oz = effect.point.y * SCALE;
        this.putBill('diamond', ox, 0.50, oz, age * 8, 26 * SCALE, 26 * SCALE, COLOR.regentViolet, 2.5 * fade);
        this.putBill('spark', ox, 0.55, oz, -age * 6, 32 * SCALE, 32 * SCALE, COLOR.regentGold, 2.4 * fade);
        if (fresh) this.burst(effect.point.x, effect.point.y, 10, 145, COLOR.regentGold, 0.38, 4.2, 2.8, 0, 0, Math.PI * 2, -2.0);
        break;
      }
      case 'regentTransformSurge': {
        const ox = effect.point.x * SCALE;
        const oz = effect.point.y * SCALE;
        // Phase-2 Royal Awakening: towering cosmic pillar + 4 staggered rising octa shockwaves + 10 radial void flames!
        this.putBill('pillar', ox, 3.8, oz, 0, 2.4 * (1 - 0.15 * age), 7.6, COLOR.regentViolet, 2.9 * fade);
        this.putBill('pillar', ox, 3.5, oz, 0, 1.0, 7.0, COLOR.regentGold, 3.0 * fade * fade);
        for (let b = 0; b < 4; b++) {
          const bt = Math.max(0, Math.min(1, (age - b * 0.13) / 0.62));
          if (bt <= 0 || bt >= 1) continue;
          const s = (34 + 140 * bt) * 2 * SCALE;
          this.put('octa', ox, 0.18 + b * 0.18 + bt * 0.4, oz, (b % 2 === 0 ? 1 : -1) * bt * 2.4, s, s, b % 2 === 1 ? COLOR.regentGold : COLOR.regentViolet, 2.9 * (1 - bt));
        }
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 + age * 1.4;
          const dist = (38 + 92 * age) * SCALE;
          this.putBill('flame', ox + Math.cos(a) * dist, 1.1 + 0.8 * age, oz + Math.sin(a) * dist, Math.sin(this.clock * 26 + k) * 0.16, 36 * SCALE, 74 * SCALE, k % 2 === 0 ? COLOR.regentViolet : COLOR.regentGold, 2.6 * fade);
        }
        if (fresh) {
          this.burst(effect.point.x, effect.point.y, 40, 200, COLOR.regentViolet, 0.95, 6.2, 3.3, 0, 0, Math.PI * 2, -2.8);
          this.burst(effect.point.x, effect.point.y, 24, 115, COLOR.regentGold, 1.15, 5, 3.0, 0, 0, Math.PI * 2, -3.6);
          this.feel?.hit(0.8);
        }
        break;
      }
      case 'bossDeathBurst': {
        const ox = effect.point.x * SCALE;
        const oz = effect.point.y * SCALE;
        const dCol =
          effect.profile === 'regent'
            ? COLOR.regentViolet
            : effect.profile === 'binder'
              ? COLOR.binderCrimson
              : effect.profile === 'archer'
                ? COLOR.archerGold
                : COLOR.wardenOrange;
        this.putBill('pillar', ox, 3.6, oz, 0, 2.4 * fade, 7.2, dCol, 2.9 * fade);
        this.putBill('pillar', ox, 3.2, oz, 0, 0.95 * fade, 6.4, 0xfff2d0, 3.0 * fade * fade);
        this.put('crack', ox, 0.14, oz, age, 180 * SCALE, 180 * SCALE, dCol, 2.6 * fade);
        for (let b = 0; b < 4; b++) {
          const bt = Math.max(0, Math.min(1, (age - b * 0.15) / 0.62));
          if (bt <= 0 || bt >= 1) continue;
          const s = (36 + 145 * bt) * 2 * SCALE;
          this.put('ring', ox, 0.2 + b * 0.16 + bt * 0.35, oz, 0, s, s, b % 2 === 1 ? 0xffe8b0 : dCol, 2.9 * (1 - bt));
        }
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + age * 1.1;
          const dist = (30 + 96 * age) * SCALE;
          this.putBill('flame', ox + Math.cos(a) * dist, 1.0 + 0.9 * age, oz + Math.sin(a) * dist, 0, 36 * SCALE, 72 * SCALE, k % 2 === 0 ? dCol : 0xffe8b0, 2.5 * fade);
        }
        if (fresh) {
          this.burst(effect.point.x, effect.point.y, 48, 210, dCol, 1.25, 6.8, 3.4, 0, 0, Math.PI * 2, -2.8);
          this.burst(effect.point.x, effect.point.y, 24, 110, 0xfff0c8, 1.4, 5.2, 3.0, 0, 0, Math.PI * 2, -3.6);
          this.feel?.hit(0.88);
        }
        break;
      }
    }
  }

  /** Continuous Boss state VFX (matching p4BossVfxView.ts) + hostile projectile bolts. */
  private drawBossContinuousAndHostileBolts(dt: number): void {
    const batch = this.bossBatch;
    if (batch) {
      for (let i = 0; i < batch.paths.length; i++) {
        const path = batch.paths[i];
        if (path.source === 'A2' || path.source === 'A8' || path.source === 'A10') continue;
        const isHook = path.source === 'hook';
        const col = isHook
          ? COLOR.wardenOrange
          : path.source === 'spines' || path.source === 'archer.volley'
            ? COLOR.archerGold
            : path.source === 'regent.fan' || path.source === 'regent.storm'
              ? COLOR.regentViolet
              : 0xc399ff;
        this.putSegment('bolt', path.from.x, path.from.y, path.to.x, path.to.y, 0.28, isHook ? 14 : 9, col, 2.1);
      }
    }

    const boss = this.boss;
    if (!boss || boss.terminal) return;
    const bx = boss.point.x * SCALE;
    const bz = boss.point.y * SCALE;

    // Warden: active hook chain beam + steel links
    if (boss.attack?.shape.kind === 'hook' && boss.phase === 'active' && boss.head) {
      this.putSegment('beam', boss.point.x, boss.point.y, boss.head.x, boss.head.y, 0.28, 10, COLOR.wardenOrange, 2.0);
      const steps = 6;
      for (let k = 1; k < steps; k++) {
        const u = k / steps;
        this.putBill('diamond', (boss.point.x + (boss.head.x - boss.point.x) * u) * SCALE, 0.34, (boss.point.y + (boss.head.y - boss.point.y) * u) * SCALE, u * 4, 13 * SCALE, 9 * SCALE, COLOR.wardenSteel, 2.0);
      }
    }

    // Archer: planted nails + hollow vulnerable rings + cord windup shimmer
    if (boss.archer) {
      for (let i = 0; i < boss.archer.nails.length; i++) {
        const n = boss.archer.nails[i].point;
        this.put('hex', n.x * SCALE, 0.08, n.y * SCALE, this.clock * 1.1 + i, 36 * SCALE, 36 * SCALE, COLOR.archerGold, 1.0);
      }
      if (boss.archer.hollow && this.tick < boss.archer.hollow.until) {
        const pulse = 1 + 0.08 * Math.sin(this.clock * 14);
        this.put('ring', bx, 0.16, bz, 0, 72 * SCALE * pulse, 72 * SCALE * pulse, COLOR.archerGold, 1.8);
      }
      const atk = boss.archer.attack;
      if (atk && boss.archer.phase === 'windup' && atk.pattern === 'cord' && atk.shape.kind === 'beam') {
        const end = along(atk.origin, unitVector(atk.shape.direction), atk.shape.length);
        this.putSegment('beam', atk.origin.x, atk.origin.y, end.x, end.y, 0.22, 8, COLOR.archerGold, 1.3);
        if (atk.shape.extra) {
          this.putSegment('beam', atk.shape.extra.from.x, atk.shape.extra.from.y, atk.shape.extra.to.x, atk.shape.extra.to.y, 0.22, 8, COLOR.archerGold, 1.3);
        }
      }
    }

    // Binder: rotating crimson square marks + stuck amber cracks + descend shadow swirl
    if (boss.binder) {
      const spin = boss.binder.phase2 ? 1.5 : 0.75;
      for (let i = 0; i < boss.binder.marks.length; i++) {
        const m = boss.binder.marks[i].point;
        this.put('square', m.x * SCALE, 0.08, m.y * SCALE, -this.clock * spin + i, 64 * SCALE, 64 * SCALE, COLOR.binderCrimson, 1.1);
      }
      if (boss.binder.stuck && this.tick < boss.binder.stuck.until) {
        const pulse = 0.75 + 0.25 * Math.sin(this.clock * 14);
        this.put('crack', bx, 0.12, bz, 0.3, 96 * SCALE, 96 * SCALE, COLOR.binderAmber, 1.6 * pulse);
        this.put('ring', bx, 0.16, bz, 0, 74 * SCALE, 74 * SCALE, COLOR.binderIvory, 1.4 * pulse);
      }
      const atk = boss.binder.attack;
      if (atk && atk.pattern === 'descend' && !atk.lock && atk.shadow) {
        this.put('swirl', atk.shadow.x * SCALE, 0.1, atk.shadow.y * SCALE, this.clock * 3.5, 96 * SCALE, 96 * SCALE, COLOR.binderCrimson, 1.2);
      }
    }

    // Regent: phase 2 aura + hovering storm diamond shards + transform flare
    if (boss.regent) {
      if (boss.regent.phase2) {
        this.put('octa', bx, 0.09, bz, this.clock * 0.9, 108 * SCALE, 108 * SCALE, COLOR.regentViolet, 0.95);
        if (dt > 0 && Math.random() < 0.3) {
          this.burst(boss.point.x + (Math.random() - 0.5) * 44, boss.point.y + (Math.random() - 0.5) * 28, 1, 35, COLOR.regentViolet, 0.75, 4, 2.0, 0, 0, Math.PI * 2, -2.4);
        }
      }
      const atk = boss.regent.attack;
      if (atk && atk.key === 'storm' && atk.storm && this.tick < atk.storm.fireTick) {
        for (let i = 0; i < atk.storm.shards.length; i++) {
          const sh = atk.storm.shards[i];
          const bob = 0.85 + 0.18 * Math.sin(this.clock * 5 + i);
          this.putBill('diamond', sh.origin.x * SCALE, bob, sh.origin.y * SCALE, Math.atan2(sh.direction.y, sh.direction.x), 22 * SCALE, 28 * SCALE, COLOR.regentCore, 2.2);
        }
      }
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (let i = 0; i < VFX_KINDS.length; i++) {
      this.meshes[VFX_KINDS[i]].dispose();
      this.textures[VFX_KINDS[i]].dispose();
    }
    this.meshes.glow.geometry.dispose();
    this.meshes.spark.geometry.dispose();
    for (let i = 0; i < this.materials.length; i++) this.materials[i].dispose();
    this.group.removeFromParent();
  }
}

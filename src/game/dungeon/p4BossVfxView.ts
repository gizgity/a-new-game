import type Phaser from 'phaser';
import { DUNGEON_BINDER as BINDER } from '../config/dungeonEncounters';
import type { BossProfileId, BossSnapshot } from './bossProfile';
import type { WorldCamera } from './camera';
import { clamp, distance, type Point } from './geometry';
import { along, clipBeamLength, unitVector } from './hitGeometry';
import type { ActiveBossVfx, BossVfxEffect, BossVfxPresentation } from './p4BossVfx';
import type { WorldQueries, Zone } from './queries';
import { clip } from './threatPaint';

const PALETTE = {
  wardenOrange: 0xff7b47,
  wardenEmber: 0xc94318,
  wardenCore: 0xfff2d6,
  wardenSteel: 0xb3d4e3,
  packSlash: 0xff6a3d,
  packSlashCore: 0xfff2d6,
  packBronze: 0xd96b27,
  packAmber: 0xff9f43,
  packVolatile: 0xff451f,
  packGold: 0xffc94d,
  packViolet: 0xb86bff,
  packVioletCore: 0xf4e6ff,
  archerGold: 0xffcf66,
  archerBronze: 0xb87b22,
  archerViolet: 0xa86bff,
  archerIvory: 0xfff5dc,
  binderCrimson: 0xff3b4e,
  binderDeep: 0x9e1428,
  binderAmber: 0xff9f43,
  binderIvory: 0xfff0d6,
  regentViolet: 0xb86bff,
  regentIndigo: 0x6b3fa0,
  regentCore: 0xf4e6ff,
  regentGold: 0xffd97d,
} as const;

const RING_STEPS = 32;
const ARC_STEPS = 20;

const nearViewport = (camera: WorldCamera, point: Point, margin = 240) => {
  const r = camera.visibleRect;
  return point.x >= r.x - margin && point.x <= r.x + r.width + margin &&
    point.y >= r.y - margin && point.y <= r.y + r.height + margin;
};

const polar = (origin: Point, radius: number, angle: number): Point => ({
  x: origin.x + Math.cos(angle) * radius,
  y: origin.y + Math.sin(angle) * radius,
});

/** Reuses exactly 2 Phaser Graphics layers (ground=226, air=298) with zero per-frame GameObject allocations. */
export class DungeonBossVfxView {
  private readonly ground: Phaser.GameObjects.Graphics;
  private readonly air: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.ground = scene.add.graphics().setDepth(226);
    this.air = scene.add.graphics().setDepth(298);
  }

  clear() {
    this.ground.clear();
    this.air.clear();
  }

  render(presentation: BossVfxPresentation, boss: BossSnapshot | null, tick: number, queries: WorldQueries, camera: WorldCamera) {
    this.ground.clear();
    this.air.clear();

    if (boss && !boss.terminal) {
      this.renderContinuous(boss, tick, queries, camera);
    }

    const zone: Zone = boss ? 'boss' : 'dungeon';
    for (const active of presentation.effectsAt(tick)) {
      this.renderEffect(active, zone, queries, camera);
    }
  }

  private renderContinuous(boss: BossSnapshot, tick: number, queries: WorldQueries, camera: WorldCamera) {
    if (boss.archer) {
      this.renderArcherContinuous(boss, tick, camera);
    } else if (boss.binder) {
      this.renderBinderContinuous(boss, tick, camera);
    } else if (boss.regent) {
      this.renderRegentContinuous(boss, tick, queries, camera);
    } else {
      this.renderWardenContinuous(boss, tick, camera);
    }
  }

  private renderWardenContinuous(boss: BossSnapshot, tick: number, camera: WorldCamera) {
    const { attack, phase } = boss;
    if (!attack || phase !== 'windup') return;
    const progress = clamp((tick - attack.startTick) / Math.max(1, attack.commitTick - attack.startTick), 0, 1);
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.75);
    const q = camera.q, zoom = camera.zoom;
    if (attack.shape.kind === 'disk') {
      const r = attack.shape.radius;
      this.drawIsoRing(this.ground, attack.origin, r * 0.98, PALETTE.wardenEmber, 0.45 + 0.35 * progress, 3.0, camera);
      this.drawProgressRing(this.ground, attack.origin, r * (1.02 - 0.22 * progress), progress,
        PALETTE.wardenOrange, PALETTE.wardenCore, camera);
      this.drawIsoRing(this.ground, attack.origin, r * (0.28 + 0.1 * pulse), PALETTE.wardenCore, 0.35 + 0.5 * progress, 2.0, camera);
      const colH = 56 + 48 * progress;
      const ox = attack.origin.x, oy = attack.origin.y * q;
      this.air.lineStyle((10 - 3 * progress) / zoom, PALETTE.wardenEmber, 0.28 + 0.42 * progress)
        .lineBetween(ox, oy, ox, oy - colH);
      this.air.lineStyle(3.2 / zoom, PALETTE.wardenOrange, 0.45 + 0.45 * progress)
        .lineBetween(ox, oy, ox, oy - colH * 0.92);
      this.air.lineStyle(1.4 / zoom, PALETTE.wardenCore, 0.5 + 0.45 * progress)
        .lineBetween(ox, oy, ox, oy - colH * 0.8);
      for (let i = 0; i < 4; i++) {
        const a = tick * 0.24 + (i * Math.PI) / 2;
        const p = polar(attack.origin, r * (0.65 - 0.4 * progress), a);
        this.air.fillStyle(PALETTE.wardenCore, 0.75 + 0.25 * progress)
          .fillCircle(p.x, p.y * q - (12 + 24 * progress), 2.4 / zoom);
      }
    } else if (attack.shape.kind === 'cone') {
      this.drawChargeGlow(this.ground, boss.point, 30 + 10 * (1 - progress), progress,
        PALETTE.wardenOrange, PALETTE.wardenCore, camera);
      this.drawIsoRing(this.air, { x: boss.point.x, y: boss.point.y - 8 / q }, 22 + 6 * pulse,
        PALETTE.wardenOrange, 0.4 + 0.45 * progress, 2.6, camera);
      const heading = Math.atan2(attack.shape.direction.y, attack.shape.direction.x);
      const startA = heading - attack.shape.halfAngle;
      const sweepEnd = startA + 2 * attack.shape.halfAngle * progress;
      const arcR = attack.shape.radius * 0.88;
      const pts: Point[] = [];
      for (let i = 0; i <= 14; i++) {
        const a = startA + ((sweepEnd - startA) * i) / 14;
        const p = polar(attack.origin, arcR, a);
        pts.push({ x: p.x, y: p.y * q - 6 });
      }
      if (pts.length >= 2) {
        this.air.lineStyle(4.6 / zoom, PALETTE.wardenEmber, 0.45 + 0.4 * progress).strokePoints(pts, false);
        this.air.lineStyle(2.0 / zoom, PALETTE.wardenCore, 0.55 + 0.4 * progress).strokePoints(pts, false);
        const tip = pts[pts.length - 1];
        this.air.fillStyle(PALETTE.wardenCore, 0.8 + 0.2 * progress).fillCircle(tip.x, tip.y, 3.6 / zoom);
      }
    } else {
      const aim = unitVector(attack.aim);
      const hand = along(boss.point, aim, 18);
      this.drawChargeGlow(this.ground, hand, 22 + 12 * (1 - progress), progress,
        PALETTE.wardenOrange, PALETTE.wardenCore, camera);
      this.drawIsoRing(this.air, { x: hand.x, y: hand.y - 10 / q }, 12 + 8 * (1 - progress),
        PALETTE.wardenSteel, 0.55 + 0.4 * progress, 2.4, camera);
      const aimEnd = along(hand, aim, Math.max(24, attack.shape.clippedLength));
      this.line(this.air, { x: hand.x, y: hand.y - 10 / q }, { x: aimEnd.x, y: aimEnd.y - 10 / q },
        PALETTE.wardenOrange, (0.32 + 0.52 * progress) * (0.75 + 0.25 * pulse), 3.6, camera);
      this.line(this.air, { x: hand.x, y: hand.y - 10 / q }, { x: aimEnd.x, y: aimEnd.y - 10 / q },
        PALETTE.wardenCore, 0.4 + 0.55 * progress, 1.4, camera);
    }
  }

  private renderArcherContinuous(boss: BossSnapshot, tick: number, camera: WorldCamera) {
    const view = boss.archer!;
    if (view.hollow && tick < view.hollow.until) {
      const pulse = 0.5 + 0.5 * Math.sin(tick * 0.65);
      const jitter = Math.sin(tick * 1.4) * 2.5;
      this.drawIsoRing(this.ground, boss.point, 28 + jitter, PALETTE.archerGold, 0.72 + 0.25 * pulse, 2.4, camera);
      this.drawIsoRing(this.ground, boss.point, 42 - jitter, PALETTE.archerIvory, 0.48 + 0.32 * (1 - pulse), 1.6, camera);
      this.drawIsoRing(this.air, boss.point, 24 + 4 * pulse, PALETTE.archerViolet, 0.35, 1.3, camera);
    }
    const attack = view.attack;
    if (!attack || view.phase !== 'windup') return;
    const progress = clamp((tick - attack.startTick) / Math.max(1, attack.commitTick - attack.startTick), 0, 1);
    if (attack.pattern === 'nail' && attack.shape.kind === 'disk') {
      this.drawProgressRing(this.ground, attack.origin, attack.shape.radius * (1.05 - 0.2 * progress), progress,
        PALETTE.archerGold, PALETTE.archerIvory, camera);
    } else {
      this.drawChargeGlow(this.ground, boss.point, 24 + 12 * (1 - progress), progress,
        PALETTE.archerGold, PALETTE.archerViolet, camera);
    }
    if (attack.pattern === 'cord' && attack.shape.kind === 'beam') {
      const end = along(attack.origin, unitVector(attack.shape.direction), attack.shape.length);
      this.drawShimmerLine(this.air, attack.origin, end, tick, progress, PALETTE.archerGold, camera);
      if (attack.shape.extra) {
        this.drawShimmerLine(this.air, attack.shape.extra.from, attack.shape.extra.to, tick, progress, PALETTE.archerGold, camera);
      }
    }
  }

  private renderBinderContinuous(boss: BossSnapshot, tick: number, camera: WorldCamera) {
    const view = boss.binder!;
    if (view.stuck && tick < view.stuck.until) {
      const blink = 0.5 + 0.5 * Math.sin(tick * 0.55);
      const radius = 34;
      this.drawIsoRing(this.ground, boss.point, radius, PALETTE.binderAmber, 0.55 + 0.4 * blink, 2.6, camera);
      this.drawIsoRing(this.ground, boss.point, radius * 0.72, PALETTE.binderCrimson, 0.65 + 0.3 * (1 - blink), 1.8, camera);
      this.drawCracks(this.ground, boss.point, radius * 1.15, 6, 0.3, 0.5 + 0.4 * blink, PALETTE.binderAmber, PALETTE.binderIvory, camera);
    }

    const attack = view.attack;
    if (!attack || view.phase !== 'windup' && view.phase !== 'active') return;
    if (attack.pattern === 'descend' && !attack.lock && attack.shadow) {
      const r = BINDER.descend.radius;
      const spin = tick * 0.16;
      this.drawIsoRing(this.ground, attack.shadow, r * 0.92, PALETTE.regentViolet, 0.55, 2.0, camera);
      for (let i = 0; i < 3; i++) {
        const a = spin + (i * Math.PI * 2) / 3;
        const p0 = polar(attack.shadow, r * 0.85, a);
        const p1 = polar(attack.shadow, r * 0.35, a + 1.2);
        this.line(this.air, p0, p1, PALETTE.binderCrimson, 0.78, 2.2, camera);
        this.line(this.air, p0, p1, PALETTE.binderIvory, 0.55, 1.0, camera);
      }
    }
    for (const strike of attack.strikes) {
      if (tick >= strike.from) continue;
      const lead = strike.shape.kind === 'ring' ? 48 : 30;
      const progress = clamp(1 - (strike.from - tick) / lead, 0, 1);
      const color = strike.mark ? PALETTE.binderAmber : PALETTE.binderCrimson;
      const r = strike.shape.kind === 'disk' ? strike.shape.radius : strike.shape.kind === 'ring' ? strike.shape.inner : 28;
      this.drawProgressRing(this.ground, strike.origin, r * (1.02 - 0.15 * progress), progress, color, PALETTE.binderIvory, camera);
    }
  }

  private renderRegentContinuous(boss: BossSnapshot, tick: number, queries: WorldQueries, camera: WorldCamera) {
    const view = boss.regent!;
    if (view.transform && !view.transform.done && view.transform.durationMs > 0) {
      const p = clamp(view.transform.elapsedMs / view.transform.durationMs, 0, 1);
      this.drawRegentTransform(boss.point, p, camera);
    } else if (view.phase2) {
      const pulse = 0.5 + 0.5 * Math.sin(tick * 0.14);
      this.drawIsoRing(this.ground, boss.point, 34 + pulse * 3, PALETTE.regentViolet, 0.34 + 0.14 * pulse, 2.2, camera);
      this.drawIsoRing(this.ground, boss.point, 26, PALETTE.regentGold, 0.25 + 0.12 * (1 - pulse), 1.3, camera);
    }

    if (view.phase === 'blink' && view.blink) {
      const { from, to, startTick, endTick } = view.blink;
      const p = clamp((tick - startTick) / Math.max(1, endTick - startTick), 0, 1);
      this.drawBlinkRift(from, to, p, camera);
    }

    const attack = view.attack;
    if (!attack || view.phase !== 'windup' && view.phase !== 'active') return;
    if (attack.key === 'pierce' && attack.strikes.length > 1) {
      const [main, after] = attack.strikes;
      if (tick >= main.until && tick < after.from && main.shape.kind === 'beam') {
        const reach = clipBeamLength(main.origin, unitVector(main.shape.direction), main.shape.length, 'boss', queries);
        if (reach > 0) {
          const progress = clamp((tick - main.until) / Math.max(1, after.from - main.until), 0, 1);
          const pulse = 0.55 + 0.45 * Math.sin(tick * (0.35 + progress * 0.55));
          const dir = unitVector(main.shape.direction);
          const end = along(main.origin, dir, reach);
          this.drawJaggedFissure(this.ground, main.origin, end, dir, 8, PALETTE.regentViolet, PALETTE.regentCore, 0.45 + 0.45 * pulse, camera);
        }
      }
    }

    if (attack.key === 'storm' && attack.storm && tick < attack.storm.fireTick) {
      const storm = attack.storm;
      const total = Math.max(1, storm.fireTick - attack.startTick);
      const p = clamp((tick - attack.startTick) / total, 0, 1);
      const hoverSpin = tick * 0.09;
      for (let i = 0; i < storm.shards.length; i++) {
        const shard = storm.shards[i];
        const bob = Math.sin(hoverSpin + i * 1.05) * 4;
        const pos = { x: shard.origin.x + Math.cos(hoverSpin + i) * 3, y: shard.origin.y + Math.sin(hoverSpin + i) * 2 };
        const end = clip(queries, shard.origin, along(shard.origin, shard.direction, storm.range), 'boss', storm.radius);
        // Converging lock beam narrowing & brightening as fireTick approaches.
        this.line(this.ground, shard.origin, end, PALETTE.regentViolet, 0.16 + 0.5 * p, 3.2 - 2.0 * p, camera);
        this.line(this.air, shard.origin, along(shard.origin, shard.direction, Math.min(storm.range, 60 + 80 * p)),
          PALETTE.regentCore, 0.25 + 0.55 * p, 1.4, camera);
        this.drawDiamond(this.air, { x: pos.x, y: pos.y * camera.q - 14 + bob }, 9 + 3 * p, 13 + 3 * p,
          Math.atan2(shard.direction.y * camera.q, shard.direction.x), PALETTE.regentViolet, PALETTE.regentCore, 0.85 + 0.15 * p, camera);
      }
    }

    for (const strike of attack.strikes) {
      if (tick >= strike.from) continue;
      const progress = clamp(1 - (strike.from - tick) / 48, 0, 1);
      const r = strike.shape.kind === 'disk' ? strike.shape.radius * (1.05 - 0.2 * progress) : 28;
      this.drawProgressRing(this.ground, strike.origin, r, progress,
        attack.key === 'seals' ? PALETTE.regentGold : PALETTE.regentViolet, PALETTE.regentCore, camera);
    }
  }

  private renderEffect(active: ActiveBossVfx, zone: Zone, queries: WorldQueries, camera: WorldCamera) {
    const { effect, age } = active;
    const fade = 1 - age;
    switch (effect.kind) {
      case 'packGruntSlash':
        this.drawPackGruntSlash(effect, age, fade, zone, queries, camera);
        break;
      case 'packBulwarkSmash':
        this.drawPackBulwarkSmash(effect, age, fade, zone, queries, camera);
        break;
      case 'packVolatileBlast':
        this.drawPackVolatileBlast(effect, age, fade, camera);
        break;
      case 'packMarkBurst':
        this.drawPackMarkBurst(effect, age, fade, camera);
        break;
      case 'packSnareSnap':
        this.drawPackSnareSnap(effect, age, fade, camera);
        break;
      case 'packShotImpact':
        this.drawPackShotImpact(effect, age, fade, camera);
        break;
      case 'wardenSweep':
        this.drawWardenSweep(effect, age, fade, queries, camera);
        break;
      case 'wardenSlam':
        this.drawWardenSlam(effect, age, fade, queries, camera);
        break;
      case 'wardenHookLaunch':
        this.drawMuzzleFlash(effect.origin, effect.direction, fade, PALETTE.wardenOrange, PALETTE.wardenCore, 36, camera);
        this.drawShockwaveRing(this.air, effect.origin, 14 + 26 * age, PALETTE.wardenOrange, PALETTE.wardenCore, fade * 0.9, 3.6, camera);
        break;
      case 'wardenHookTrail':
        this.drawWardenHookTrail(effect.from, effect.to, fade, camera);
        break;
      case 'wardenHookImpact': {
        const outer = effect.hitPlayer ? PALETTE.wardenEmber : PALETTE.wardenSteel;
        this.drawShockwaveRing(this.ground, effect.point, 12 + 34 * age, outer, PALETTE.wardenOrange, fade * 0.95, 4.2, camera);
        this.drawShockwaveRing(this.air, effect.point, 8 + 22 * age, PALETTE.wardenOrange, PALETTE.wardenCore, fade * 0.9, 2.8, camera);
        this.drawSparkBurst(effect.point, effect.direction, age, fade,
          effect.hitPlayer ? PALETTE.wardenOrange : PALETTE.wardenSteel, PALETTE.wardenCore, 8, 42, camera);
        break;
      }
      case 'archerNail':
        this.drawPillar(effect.origin, 145, 16, age, fade, PALETTE.archerGold, PALETTE.archerIvory, camera);
        this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.25 + 0.95 * age),
          PALETTE.archerGold, PALETTE.archerIvory, fade, 3.2, camera);
        this.drawSparkBurst(effect.origin, { x: 0, y: -1 }, age, fade, PALETTE.archerGold, PALETTE.archerIvory, 6, 26, camera);
        break;
      case 'archerLungeStreak':
        this.drawLungeStreak(effect, fade, camera);
        break;
      case 'archerSnagBurst':
        this.drawShockwaveRing(this.ground, effect.point, 20 + 48 * age, PALETTE.archerGold, PALETTE.archerIvory, fade, 4.0, camera);
        this.drawSparkBurst(effect.point, { x: 1, y: 0 }, age, fade, PALETTE.archerGold, PALETTE.archerIvory, 10, 42, camera);
        break;
      case 'archerWingSlash':
        this.drawArcherWingSlash(effect, age, fade, queries, camera);
        break;
      case 'archerGust':
        this.drawGust(effect.from, effect.to, age, fade, camera);
        break;
      case 'archerVolleyFlash':
        this.drawMuzzleFlash(effect.origin, effect.direction, fade, PALETTE.archerGold, PALETTE.archerIvory, 20, camera);
        break;
      case 'archerVolleyImpact':
        this.drawSparkBurst(effect.point, effect.direction, age, fade,
          effect.hitPlayer ? PALETTE.archerGold : PALETTE.archerViolet, PALETTE.archerIvory, 6, 20, camera);
        break;
      case 'archerCordSnap':
        this.drawCordSnap(effect, age, fade, camera);
        break;
      case 'binderSeal':
        this.drawPillar(effect.origin, 130, 14, age, fade, PALETTE.binderCrimson, PALETTE.binderIvory, camera);
        this.drawRotatingSquare(this.ground, effect.origin, effect.radius * (0.45 + 0.55 * age), age * 1.4,
          PALETTE.binderCrimson, PALETTE.binderAmber, fade, camera);
        break;
      case 'binderDescendSlam':
        this.drawPillar(effect.origin, 150, 20, age, fade, PALETTE.binderCrimson, PALETTE.binderIvory, camera);
        this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.2 + 0.9 * age),
          PALETTE.binderCrimson, PALETTE.binderAmber, fade, 4.2, camera);
        this.drawCracks(this.ground, effect.origin, effect.radius * 0.95, 8, 0.2, fade, PALETTE.binderCrimson, PALETTE.binderIvory, camera);
        break;
      case 'binderStuckBurst':
        this.drawShockwaveRing(this.ground, effect.point, 18 + 38 * age, PALETTE.binderAmber, PALETTE.binderIvory, fade, 3.5, camera);
        break;
      case 'binderRing':
        this.drawBinderRing(effect, age, fade, camera);
        break;
      case 'binderRingCore':
        this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.25 + 0.8 * age),
          PALETTE.binderCrimson, PALETTE.binderIvory, fade, 4.5, camera);
        this.drawSparkBurst(effect.origin, { x: 1, y: 0 }, age, fade, PALETTE.binderAmber, PALETTE.binderIvory, 10, effect.radius * 0.75, camera);
        break;
      case 'binderCross':
        this.drawBinderCross(effect, age, fade, queries, camera);
        break;
      case 'binderBurst':
        this.drawPillar(effect.origin, 140, 16, age, fade, PALETTE.binderCrimson, PALETTE.binderIvory, camera);
        this.drawBinderBurstShards(effect.origin, effect.radius, age, fade, camera);
        break;
      case 'regentBlinkArrive':
        this.drawBlinkRift(effect.from, effect.to, 1, camera, fade);
        break;
      case 'regentPierceBeam':
        this.drawRegentPierce(effect, age, fade, false, queries, camera);
        break;
      case 'regentPierceAftershock':
        this.drawRegentPierce(effect, age, fade, true, queries, camera);
        break;
      case 'regentFanCast':
        this.drawMuzzleFlash(effect.origin, effect.direction, fade, PALETTE.regentViolet, PALETTE.regentGold, 24, camera);
        break;
      case 'regentSealsPillar':
        this.drawPillar(effect.origin, 155, 18, age, fade, PALETTE.regentViolet, PALETTE.regentGold, camera);
        this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.3 + 0.75 * age),
          PALETTE.regentGold, PALETTE.regentCore, fade, 3.4, camera);
        break;
      case 'regentSlam':
        this.drawPillar(effect.origin, 170, 24, age, fade, PALETTE.regentViolet, PALETTE.regentCore, camera);
        this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.25 + 0.8 * age),
          PALETTE.regentViolet, PALETTE.regentGold, fade, 4.6, camera);
        this.drawCracks(this.ground, effect.origin, effect.radius * 0.95, 10, 0.1, fade, PALETTE.regentViolet, PALETTE.regentCore, camera);
        break;
      case 'regentSlamRing':
        this.drawRegentSlamRing(effect, age, fade, camera);
        break;
      case 'regentStormLaunch':
        for (const shard of effect.shards) {
          this.drawMuzzleFlash(shard.origin, shard.direction, fade, PALETTE.regentViolet, PALETTE.regentCore, 18, camera);
        }
        break;
      case 'regentShardBreak':
        this.drawShardBreak(effect.point, effect.direction, age, fade, camera);
        break;
      case 'regentTransformSurge':
        this.drawShockwaveRing(this.ground, effect.point, 24 + 96 * age, PALETTE.regentViolet, PALETTE.regentGold, fade * 0.8, 3.8, camera);
        break;
      case 'bossDeathBurst':
        this.drawBossDeathBurst(effect, age, fade, camera);
        break;
    }
  }

  private drawWardenSweep(effect: Extract<BossVfxEffect, { kind: 'wardenSweep' }>, age: number, fade: number,
    queries: WorldQueries, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.radius + 80)) return;
    const q = camera.q, zoom = camera.zoom;
    const heading = Math.atan2(effect.direction.y, effect.direction.x);
    const sweepT = clamp(age * 1.45, 0, 1);
    const headAngle = heading - effect.halfAngle + 2 * effect.halfAngle * sweepT;
    const trailSpan = Math.min(2 * effect.halfAngle, 1.85);
    const tailAngle = Math.max(heading - effect.halfAngle, headAngle - trailSpan);
    const outerR = effect.radius * 0.98;
    const innerR = effect.radius * 0.52;
    const outerPts: Point[] = [];
    const innerPts: Point[] = [];
    for (let i = 0; i <= ARC_STEPS; i++) {
      const a = tailAngle + ((headAngle - tailAngle) * i) / ARC_STEPS;
      const dir = { x: Math.cos(a), y: Math.sin(a) };
      const maxPt = clip(queries, effect.origin, along(effect.origin, dir, outerR), 'boss');
      const maxLen = distance(effect.origin, maxPt);
      outerPts.push({ x: maxPt.x, y: maxPt.y * q });
      const inPt = along(effect.origin, dir, Math.min(innerR, maxLen * 0.58));
      innerPts.push({ x: inPt.x, y: inPt.y * q });
    }
    const poly = [...outerPts, ...innerPts.reverse()];
    this.ground.fillStyle(PALETTE.wardenEmber, 0.28 * fade).fillPoints(poly, true);
    this.air.fillStyle(PALETTE.wardenOrange, 0.42 * fade).fillPoints(poly, true);
    this.air.lineStyle(10.0 / zoom, PALETTE.wardenEmber, 0.72 * fade).strokePoints(outerPts, false);
    this.air.lineStyle(5.6 / zoom, PALETTE.wardenOrange, 0.96 * fade).strokePoints(outerPts, false);
    this.air.lineStyle(2.4 / zoom, PALETTE.wardenCore, fade).strokePoints(outerPts.slice(Math.floor(ARC_STEPS * 0.25)), false);
    // Glowing steel-and-ember chain links whipping along the outer sweep arc
    const linkCount = 7;
    for (let l = 1; l <= linkCount; l++) {
      const a = tailAngle + ((headAngle - tailAngle) * l) / linkCount;
      const dir = { x: Math.cos(a), y: Math.sin(a) };
      const pt = clip(queries, effect.origin, along(effect.origin, dir, outerR * 0.84), 'boss');
      const screen = { x: pt.x, y: pt.y * q - 6 };
      this.drawDiamond(this.air, screen, 6.2, 3.6, a + Math.PI / 2, PALETTE.wardenSteel, PALETTE.wardenCore, fade * 0.95, camera);
      this.air.lineStyle(1.4 / zoom, PALETTE.wardenOrange, fade * 0.85).strokeCircle(screen.x, screen.y, 4.5 / zoom);
    }
    // 8 sharp steel-and-fire sparks flying outward from the leading blade tip
    const tip = outerPts[outerPts.length - 1];
    for (let s = 0; s < 8; s++) {
      const a = headAngle + (s - 3.5) * 0.19;
      const dist = (14 + 26 * age) * (0.65 + (s % 3) * 0.22);
      const color = s % 2 === 0 ? PALETTE.wardenCore : PALETTE.wardenSteel;
      this.air.lineStyle(2.6 / zoom, PALETTE.wardenOrange, fade * 0.85)
        .lineBetween(tip.x, tip.y, tip.x + Math.cos(a) * dist, tip.y + Math.sin(a) * dist * q);
      this.air.lineStyle(1.3 / zoom, color, fade * 0.98)
        .lineBetween(tip.x, tip.y, tip.x + Math.cos(a) * dist * 0.72, tip.y + Math.sin(a) * dist * 0.72 * q);
    }
  }

  private drawWardenSlam(effect: Extract<BossVfxEffect, { kind: 'wardenSlam' }>, age: number, fade: number,
    queries: WorldQueries, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.radius + 80)) return;
    const q = camera.q, zoom = camera.zoom;
    if (age < 0.65) {
      const pAge = age / 0.65;
      const pFade = 1 - pAge;
      this.drawPillar(effect.origin, 155, 26, pAge, pFade, PALETTE.wardenOrange, PALETTE.wardenCore, camera);
    }
    if (age < 0.45) {
      const bFade = 1 - age / 0.45;
      const blastR = (14 + effect.radius * 0.58 * (age / 0.45));
      this.ground.fillStyle(PALETTE.wardenEmber, 0.55 * bFade).fillCircle(effect.origin.x, effect.origin.y * q, blastR);
      this.air.fillStyle(PALETTE.wardenOrange, 0.7 * bFade).fillCircle(effect.origin.x, effect.origin.y * q - 6, blastR * 0.72);
      this.air.fillStyle(PALETTE.wardenCore, 0.92 * bFade).fillCircle(effect.origin.x, effect.origin.y * q - 6, blastR * 0.36);
    }
    this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.2 + 0.88 * age),
      PALETTE.wardenOrange, PALETTE.wardenCore, fade, 5.4, camera);
    const age2 = clamp((age - 0.14) / 0.86, 0, 1);
    if (age > 0.14) {
      this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.15 + 0.96 * age2),
        PALETTE.wardenEmber, PALETTE.wardenCore, (1 - age2) * 0.95, 3.6, camera);
    }
    this.drawClippedCracks(this.ground, effect.origin, effect.radius * 0.98, 8, 0.15, fade,
      PALETTE.wardenOrange, PALETTE.wardenCore, queries, camera);
    // 10 flying rock chunks / fiery iron sparks blasting upward and outward
    for (let i = 0; i < 10; i++) {
      const a = 0.25 + (2 * Math.PI * i) / 10;
      const dist = effect.radius * (0.18 + 0.85 * age) * (0.75 + (i % 3) * 0.18);
      const lift = 28 * Math.sin(age * Math.PI) * (0.7 + (i % 2) * 0.4);
      const p = polar(effect.origin, dist, a);
      const sx = p.x, sy = p.y * q - lift;
      const sz = (4.2 - 1.8 * age) / zoom;
      this.air.fillStyle(i % 2 === 0 ? PALETTE.wardenOrange : PALETTE.wardenSteel, fade * 0.95)
        .fillRect(sx - sz, sy - sz, sz * 2, sz * 2);
      this.air.fillStyle(PALETTE.wardenCore, fade).fillCircle(sx, sy, sz * 0.55);
    }
  }

  private drawWardenHookTrail(from: Point, to: Point, fade: number, camera: WorldCamera) {
    const q = camera.q;
    this.line(this.air, from, to, PALETTE.wardenEmber, fade * 0.72, 8.5 * fade + 2.0, camera);
    this.line(this.air, from, to, PALETTE.wardenSteel, fade * 0.95, 4.8 * fade + 1.2, camera);
    this.line(this.air, from, to, PALETTE.wardenCore, fade, 2.0, camera);
    const len = distance(from, to);
    const dir = len > 1e-4 ? unitVector({ x: to.x - from.x, y: to.y - from.y }) : { x: 1, y: 0 };
    const angle = Math.atan2(dir.y * q, dir.x);
    const links = Math.max(2, Math.min(5, Math.ceil(len / 18)));
    for (let i = 0; i < links; i++) {
      const p = along(from, dir, (len * (i + 0.5)) / links);
      this.drawDiamond(this.air, { x: p.x, y: p.y * q }, 4.6, 2.6, angle, PALETTE.wardenOrange, PALETTE.wardenCore, fade * 0.9, camera);
    }
  }

  private drawPackGruntSlash(effect: Extract<BossVfxEffect, { kind: 'packGruntSlash' }>, age: number, fade: number,
    zone: Zone, queries: WorldQueries, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.radius + 60)) return;
    const q = camera.q, zoom = camera.zoom;
    const heading = Math.atan2(effect.direction.y, effect.direction.x);
    const sweepT = clamp(age * 1.5, 0, 1);
    const headAngle = heading - effect.halfAngle + 2 * effect.halfAngle * sweepT;
    const tailAngle = Math.max(heading - effect.halfAngle, headAngle - Math.min(2 * effect.halfAngle, 1.5));
    const pts: Point[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = tailAngle + ((headAngle - tailAngle) * i) / 12;
      const p = clip(queries, effect.origin, along(effect.origin, { x: Math.cos(a), y: Math.sin(a) }, effect.radius * 0.95), zone);
      pts.push({ x: p.x, y: p.y * q - 6 });
    }
    this.air.lineStyle(5.5 / zoom, PALETTE.packSlash, 0.88 * fade).strokePoints(pts, false);
    this.air.lineStyle(2.0 / zoom, PALETTE.packSlashCore, 0.98 * fade).strokePoints(pts.slice(4), false);
    const tip = pts[pts.length - 1];
    for (let s = 0; s < 3; s++) {
      const a = headAngle + (s - 1) * 0.25;
      const d = 10 + 14 * age;
      this.air.lineStyle(1.6 / zoom, PALETTE.packSlashCore, fade * 0.9)
        .lineBetween(tip.x, tip.y, tip.x + Math.cos(a) * d, tip.y + Math.sin(a) * d * q);
    }
  }

  private drawPackBulwarkSmash(effect: Extract<BossVfxEffect, { kind: 'packBulwarkSmash' }>, age: number, fade: number,
    zone: Zone, queries: WorldQueries, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.radius + 60)) return;
    const q = camera.q, zoom = camera.zoom;
    const heading = Math.atan2(effect.direction.y, effect.direction.x);
    const outerPts: Point[] = [];
    const innerPts: Point[] = [];
    for (let i = 0; i <= 14; i++) {
      const a = heading - effect.halfAngle + (2 * effect.halfAngle * i) / 14;
      const dir = { x: Math.cos(a), y: Math.sin(a) };
      const out = clip(queries, effect.origin, along(effect.origin, dir, effect.radius * 0.98), zone);
      const len = distance(effect.origin, out);
      outerPts.push({ x: out.x, y: out.y * q });
      const inn = along(effect.origin, dir, Math.min(effect.radius * 0.5, len * 0.55));
      innerPts.push({ x: inn.x, y: inn.y * q });
    }
    const poly = [...outerPts, ...innerPts.reverse()];
    this.ground.fillStyle(PALETTE.packBronze, 0.34 * fade).fillPoints(poly, true);
    this.air.lineStyle(7.5 / zoom, PALETTE.packBronze, 0.82 * fade).strokePoints(outerPts, false);
    this.air.lineStyle(4.0 / zoom, PALETTE.packAmber, 0.94 * fade).strokePoints(outerPts, false);
    this.air.lineStyle(1.6 / zoom, PALETTE.packSlashCore, 0.92 * fade).strokePoints(outerPts, false);
    const slamOrigin = along(effect.origin, unitVector(effect.direction), effect.radius * 0.55);
    this.drawShockwaveRing(this.ground, slamOrigin, effect.radius * (0.25 + 0.72 * age), PALETTE.packAmber, PALETTE.packSlashCore, fade * 0.85, 3.0, camera);
    for (let i = 0; i < 5; i++) {
      const a = heading + ((i - 2) * effect.halfAngle) / 2.2;
      const dist = effect.radius * (0.4 + 0.65 * age);
      const p = polar(effect.origin, dist, a);
      const lift = 14 * Math.sin(age * Math.PI);
      const sz = (3.4 - 1.2 * age) / zoom;
      this.air.fillStyle(PALETTE.packAmber, fade * 0.92).fillRect(p.x - sz, p.y * q - lift - sz, sz * 2, sz * 2);
      this.air.fillStyle(PALETTE.packSlashCore, fade * 0.85).fillCircle(p.x, p.y * q - lift, sz * 0.5);
    }
  }

  private drawPackVolatileBlast(effect: Extract<BossVfxEffect, { kind: 'packVolatileBlast' }>, age: number, fade: number, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.radius + 70)) return;
    const q = camera.q;
    const ox = effect.origin.x, oy = effect.origin.y * q;
    const fireR = effect.radius * (0.3 + 0.78 * clamp(age * 1.4, 0, 1));
    this.ground.fillStyle(PALETTE.packVolatile, 0.42 * fade).fillCircle(ox, oy, fireR);
    this.air.fillStyle(PALETTE.packAmber, 0.68 * fade).fillCircle(ox, oy - 6, fireR * 0.72);
    if (age < 0.6) {
      const coreFade = 1 - age / 0.6;
      this.air.fillStyle(PALETTE.packSlashCore, 0.96 * coreFade).fillCircle(ox, oy - 6, effect.radius * 0.44 * (1 - 0.5 * age));
    }
    this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.22 + 0.95 * age),
      PALETTE.packVolatile, PALETTE.packSlashCore, fade * 0.95, 4.4, camera);
    this.drawSparkBurst(effect.origin, { x: 1, y: 0 }, age, fade, PALETTE.packVolatile, PALETTE.packSlashCore, 8, effect.radius * 0.95, camera);
  }

  private drawPackMarkBurst(effect: Extract<BossVfxEffect, { kind: 'packMarkBurst' }>, age: number, fade: number, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.radius + 70)) return;
    const q = camera.q, zoom = camera.zoom;
    this.drawPillar(effect.origin, 118, 15, age, fade, PALETTE.packGold, PALETTE.packSlashCore, camera);
    this.drawShockwaveRing(this.ground, effect.origin, effect.radius * (0.25 + 0.85 * age),
      PALETTE.packGold, PALETTE.packSlashCore, fade * 0.92, 3.6, camera);
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + 0.3;
      const r = effect.radius * (0.25 + 0.55 * age);
      const p = polar(effect.origin, r, a);
      const yBase = p.y * q - 18 * age;
      const yTop = yBase - 16 * (1 - 0.4 * age);
      this.air.lineStyle(2.4 / zoom, PALETTE.packGold, fade * 0.9).lineBetween(p.x, yBase, p.x, yTop);
      this.air.lineStyle(1.2 / zoom, PALETTE.packSlashCore, fade * 0.95).lineBetween(p.x, yBase, p.x, yTop * 0.4 + yBase * 0.6);
    }
  }

  private drawPackSnareSnap(effect: Extract<BossVfxEffect, { kind: 'packSnareSnap' }>, age: number, fade: number, camera: WorldCamera) {
    const dir = unitVector(effect.direction);
    const end = along(effect.origin, dir, effect.length);
    if (!nearViewport(camera, effect.origin, effect.length + 60) && !nearViewport(camera, end, 80)) return;
    this.drawJaggedFissure(this.air, effect.origin, end, dir, 7 * fade + 1.5, PALETTE.packViolet, PALETTE.packGold, fade * 0.92, camera);
    this.line(this.air, effect.origin, end, PALETTE.packVioletCore, fade * 0.95, 2.0, camera);
    for (const anchor of [effect.origin, end]) {
      this.drawShockwaveRing(this.ground, anchor, 10 + 18 * age, PALETTE.packViolet, PALETTE.packGold, fade * 0.92, 2.8, camera);
    }
  }

  private drawPackShotImpact(effect: Extract<BossVfxEffect, { kind: 'packShotImpact' }>, age: number, fade: number, camera: WorldCamera) {
    const outer = effect.source === 'archer' ? PALETTE.packSlash : PALETTE.packGold;
    this.drawSparkBurst(effect.point, effect.direction, age, fade, outer, PALETTE.packSlashCore, 5, 22, camera);
    this.drawShockwaveRing(this.air, effect.point, 6 + 12 * age, outer, PALETTE.packSlashCore, fade * 0.85, 2.2, camera);
  }

  private drawArcherWingSlash(effect: Extract<BossVfxEffect, { kind: 'archerWingSlash' }>, age: number, fade: number,
    queries: WorldQueries, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.radius + 80)) return;
    const heading = Math.atan2(effect.direction.y, effect.direction.x);
    const sweepT = clamp(age * 1.5, 0, 1);
    const headAngle = heading - effect.halfAngle + 2 * effect.halfAngle * sweepT;
    const tailAngle = Math.max(heading - effect.halfAngle, headAngle - 1.5);
    for (const band of [0, 1]) {
      const rScale = band === 0 ? 0.96 : 0.72;
      const pts: Point[] = [];
      for (let i = 0; i <= 14; i++) {
        const a = tailAngle + ((headAngle - tailAngle) * i) / 14;
        const p = clip(queries, effect.origin, polar(effect.origin, effect.radius * rScale, a), 'boss');
        pts.push({ x: p.x, y: p.y * camera.q });
      }
      this.air.lineStyle((band === 0 ? 5.2 : 3.8) / camera.zoom, band === 0 ? PALETTE.archerViolet : PALETTE.archerGold, 0.68 * fade)
        .strokePoints(pts, false);
      this.air.lineStyle(1.6 / camera.zoom, PALETTE.archerIvory, 0.9 * fade).strokePoints(pts, false);
    }
  }

  private drawLungeStreak(effect: Extract<BossVfxEffect, { kind: 'archerLungeStreak' }>, fade: number, camera: WorldCamera) {
    const q = camera.q;
    const normal = { x: -effect.direction.y, y: effect.direction.x };
    this.line(this.air, effect.from, effect.to, PALETTE.archerGold, fade * 0.75, 7.5, camera);
    this.line(this.air, effect.from, effect.to, PALETTE.archerIvory, fade * 0.95, 2.6, camera);
    for (const side of [-1, 1]) {
      const off = side * 14;
      const a = { x: effect.from.x + normal.x * off, y: effect.from.y + normal.y * off };
      const b = { x: effect.to.x + normal.x * off * 0.45, y: effect.to.y + normal.y * off * 0.45 };
      this.air.lineStyle(1.6 / camera.zoom, PALETTE.archerViolet, fade * 0.72)
        .lineBetween(a.x, a.y * q, b.x, b.y * q);
    }
  }

  private drawGust(from: Point, to: Point, age: number, fade: number, camera: WorldCamera) {
    const q = camera.q;
    const dir = unitVector({ x: to.x - from.x, y: to.y - from.y });
    const n = { x: -dir.y, y: dir.x };
    for (const side of [-12, 0, 12]) {
      const p0 = { x: from.x + n.x * side, y: (from.y + n.y * side) * q };
      const p1 = { x: to.x + n.x * side * 0.5, y: (to.y + n.y * side * 0.5) * q };
      this.air.lineStyle((side === 0 ? 2.6 : 1.6) / camera.zoom, side === 0 ? PALETTE.archerIvory : PALETTE.archerViolet, fade * 0.78)
        .lineBetween(p0.x, p0.y, p1.x, p1.y);
    }
    this.drawShockwaveRing(this.ground, from, 12 + 24 * age, PALETTE.archerViolet, PALETTE.archerIvory, fade * 0.6, 1.8, camera);
  }

  private drawCordSnap(effect: Extract<BossVfxEffect, { kind: 'archerCordSnap' }>, age: number, fade: number, camera: WorldCamera) {
    const drawCord = (from: Point, to: Point) => {
      const len = distance(from, to);
      if (len < 1) return;
      const dir = unitVector({ x: to.x - from.x, y: to.y - from.y });
      const normal = { x: -dir.y, y: dir.x };
      const steps = Math.max(8, Math.ceil(len / 18));
      const pts: Point[] = [];
      const amp = (1 - age) * 5.5;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const env = Math.sin(t * Math.PI);
        const wave = Math.sin(t * Math.PI * 5 + age * 28) * amp * env;
        const p = along(from, dir, len * t);
        pts.push({ x: p.x + normal.x * wave, y: (p.y + normal.y * wave) * camera.q });
      }
      this.air.lineStyle(5.0 / camera.zoom, PALETTE.archerGold, fade * 0.5).strokePoints(pts, false);
      this.air.lineStyle(2.0 / camera.zoom, PALETTE.archerIvory, fade * 0.95).strokePoints(pts, false);
      const sparkAt = along(from, dir, len * age);
      this.air.fillStyle(PALETTE.archerIvory, fade).fillCircle(sparkAt.x, sparkAt.y * camera.q, 4.2 / camera.zoom);
      this.drawShockwaveRing(this.ground, to, 12 + 24 * age, PALETTE.archerGold, PALETTE.archerIvory, fade * 0.75, 2.2, camera);
    };
    const end = along(effect.origin, unitVector(effect.direction), effect.length);
    drawCord(effect.origin, end);
    if (effect.extra) drawCord(effect.extra.from, effect.extra.to);
  }

  private drawBinderRing(effect: Extract<BossVfxEffect, { kind: 'binderRing' }>, age: number, fade: number, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.outer + 60)) return;
    const q = camera.q;
    const innerPts: Point[] = [];
    const outerPts: Point[] = [];
    for (let i = 0; i < RING_STEPS; i++) {
      const a = (2 * Math.PI * i) / RING_STEPS;
      const pIn = polar(effect.origin, effect.inner, a);
      const pOut = polar(effect.origin, effect.outer, a);
      innerPts.push({ x: pIn.x, y: pIn.y * q });
      outerPts.push({ x: pOut.x, y: pOut.y * q });
    }
    for (let i = 0; i < RING_STEPS; i++) {
      const j = (i + 1) % RING_STEPS;
      const quad = [innerPts[i], outerPts[i], outerPts[j], innerPts[j]];
      this.ground.fillStyle(PALETTE.binderCrimson, 0.36 * fade).fillPoints(quad, true);
    }
    this.ground.lineStyle(3.2 / camera.zoom, PALETTE.binderAmber, 0.9 * fade).strokePoints(outerPts, true);
    this.ground.lineStyle(2.6 / camera.zoom, PALETTE.binderIvory, 0.92 * fade).strokePoints(innerPts, true);
    // Flame arcs dancing on the air layer strictly within [inner, outer] so the safe core stays clear.
    const midR = (effect.inner + effect.outer) * 0.5;
    for (let i = 0; i < 8; i++) {
      const a = (2 * Math.PI * i) / 8 + age * 1.4;
      const p = polar(effect.origin, midR, a);
      this.air.fillStyle(PALETTE.binderAmber, fade * 0.75).fillCircle(p.x, p.y * q - 6 * age, 5.5 / camera.zoom);
      this.air.fillStyle(PALETTE.binderIvory, fade * 0.85).fillCircle(p.x, p.y * q - 6 * age, 2.4 / camera.zoom);
    }
  }

  private drawBinderCross(effect: Extract<BossVfxEffect, { kind: 'binderCross' }>, age: number, fade: number,
    queries: WorldQueries, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.length + 60)) return;
    const d = unitVector(effect.direction);
    const arms: Point[] = [d, { x: -d.y, y: d.x }, { x: -d.x, y: -d.y }, { x: d.y, y: -d.x }];
    for (const arm of arms) {
      const reach = clipBeamLength(effect.origin, arm, effect.length, 'boss', queries);
      if (reach <= 0) continue;
      const end = along(effect.origin, arm, reach);
      this.line(this.ground, effect.origin, end, PALETTE.binderDeep, fade * 0.55, effect.width * 0.55, camera);
      this.line(this.air, effect.origin, end, PALETTE.binderCrimson, fade * 0.85, 8.5 * (1 - 0.3 * age), camera);
      this.line(this.air, effect.origin, end, PALETTE.binderIvory, fade * 0.95, 2.8, camera);
    }
    this.drawSparkBurst(effect.origin, d, age, fade, PALETTE.binderAmber, PALETTE.binderIvory, 4, 26, camera);
  }

  private drawBinderBurstShards(origin: Point, radius: number, age: number, fade: number, camera: WorldCamera) {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + 0.25;
      const dist = radius * (0.25 + 0.85 * age);
      const p = polar(origin, dist, a);
      const sz = 6.5 * (1 - 0.4 * age) / camera.zoom;
      const sy = p.y * camera.q - 10 * Math.sin(age * Math.PI);
      this.air.fillStyle(PALETTE.binderCrimson, fade * 0.9).fillRect(p.x - sz, sy - sz, sz * 2, sz * 2);
      this.air.lineStyle(1.4 / camera.zoom, PALETTE.binderIvory, fade).strokeRect(p.x - sz, sy - sz, sz * 2, sz * 2);
    }
  }

  private drawBlinkRift(from: Point, to: Point, progress: number, camera: WorldCamera, fade = 1) {
    const q = camera.q;
    // Shadow ribbon connecting from -> to
    this.ground.lineStyle(5.0 / camera.zoom, PALETTE.regentIndigo, 0.42 * fade).lineBetween(from.x, from.y * q, to.x, to.y * q);
    this.air.lineStyle(2.2 / camera.zoom, PALETTE.regentViolet, 0.72 * fade).lineBetween(from.x, from.y * q - 14, to.x, to.y * q - 14);
    // Shrinking spatial rift at `from`
    const riftR = Math.max(4, 34 * (1 - progress * 0.75));
    this.drawIsoRing(this.ground, from, riftR, PALETTE.regentIndigo, 0.75 * fade, 3.2, camera);
    this.air.lineStyle(2.2 / camera.zoom, PALETTE.regentCore, 0.85 * fade)
      .lineBetween(from.x - riftR * 0.4, from.y * q - 26, from.x + riftR * 0.4, from.y * q + 6);
    // Expanding summoning ring at `to`
    const summonR = 14 + 26 * progress;
    this.drawIsoRing(this.ground, to, summonR, PALETTE.regentViolet, 0.85 * fade, 2.8, camera);
    this.drawIsoRing(this.ground, to, summonR * 0.65, PALETTE.regentCore, 0.75 * fade, 1.5, camera);
  }

  private drawRegentPierce(effect: Extract<BossVfxEffect, { kind: 'regentPierceBeam' | 'regentPierceAftershock' }>,
    age: number, fade: number, aftershock: boolean, queries: WorldQueries, camera: WorldCamera) {
    const dir = unitVector(effect.direction);
    const reach = clipBeamLength(effect.origin, dir, effect.length, 'boss', queries);
    if (reach <= 0) return;
    const end = along(effect.origin, dir, reach);
    if (!aftershock) {
      // 3-layer void lance beam: outer violet aura, indigo body, hot white core
      this.line(this.ground, effect.origin, end, PALETTE.regentViolet, fade * 0.42, effect.width * 0.65, camera);
      this.line(this.air, effect.origin, end, PALETTE.regentViolet, fade * 0.72, 16 * (1 - 0.35 * age), camera);
      this.line(this.air, effect.origin, end, PALETTE.regentIndigo, fade * 0.88, 9.5 * (1 - 0.35 * age), camera);
      this.line(this.air, effect.origin, end, PALETTE.regentCore, fade * 0.98, 3.8, camera);
    } else {
      // Delayed aftershock fissure eruption along the lane
      this.drawJaggedFissure(this.ground, effect.origin, end, dir, 12, PALETTE.regentGold, PALETTE.regentCore, fade, camera);
      const spikes = 7;
      for (let i = 1; i <= spikes; i++) {
        const pt = along(effect.origin, dir, (reach * i) / (spikes + 1));
        const h = (26 + 22 * Math.sin(i * 1.7)) * (1 - age * 0.5);
        this.air.lineStyle(4.0 / camera.zoom, PALETTE.regentViolet, fade * 0.85)
          .lineBetween(pt.x, pt.y * camera.q, pt.x, pt.y * camera.q - h);
        this.air.lineStyle(1.8 / camera.zoom, PALETTE.regentCore, fade * 0.95)
          .lineBetween(pt.x, pt.y * camera.q, pt.x, pt.y * camera.q - h * 0.85);
      }
    }
  }

  private drawRegentSlamRing(effect: Extract<BossVfxEffect, { kind: 'regentSlamRing' }>, age: number, fade: number, camera: WorldCamera) {
    if (!nearViewport(camera, effect.origin, effect.outer + 60)) return;
    const r = effect.inner + (effect.outer - effect.inner) * age;
    this.drawIsoRing(this.ground, effect.origin, r, PALETTE.regentViolet, fade * 0.88, 7.5, camera);
    this.drawIsoRing(this.ground, effect.origin, r, PALETTE.regentCore, fade * 0.96, 2.4, camera);
    this.drawIsoRing(this.air, effect.origin, r * 0.97, PALETTE.regentGold, fade * 0.5, 1.5, camera);
  }

  private drawRegentTransform(center: Point, p: number, camera: WorldCamera) {
    const q = camera.q;
    if (p < 0.4) {
      const u = p / 0.4;
      const r = 92 * (1 - u * 0.72);
      this.drawIsoRing(this.ground, center, r, PALETTE.regentViolet, 0.45 + 0.5 * u, 3.4, camera);
      this.drawIsoRing(this.ground, center, r * 0.6, PALETTE.regentGold, 0.35 + 0.55 * u, 2.2, camera);
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8 + u * 1.8;
        const outer = polar(center, r * 1.15, a);
        const inner = polar(center, r * 0.3, a);
        this.air.lineStyle(2.0 / camera.zoom, PALETTE.regentCore, 0.4 + 0.5 * u)
          .lineBetween(outer.x, outer.y * q - 12, inner.x, inner.y * q - 18);
      }
    } else if (p < 0.85) {
      const u = (p - 0.4) / 0.45;
      const fade = 1 - u;
      const waveR = 24 + 420 * u;
      this.drawShockwaveRing(this.ground, center, waveR, PALETTE.regentViolet, PALETTE.regentCore, fade, 6.0, camera);
      this.drawShockwaveRing(this.ground, center, waveR * 0.72, PALETTE.regentGold, PALETTE.regentCore, fade * 0.85, 3.2, camera);
      // 12 crown shards bursting outward
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + 0.15;
        const dist = 28 + 260 * u;
        const pt = polar(center, dist, a);
        const tail = polar(center, Math.max(8, dist - 34), a);
        this.air.lineStyle(2.4 / camera.zoom, PALETTE.regentViolet, fade * 0.75)
          .lineBetween(tail.x, tail.y * q - 18, pt.x, pt.y * q - 18);
        this.drawDiamond(this.air, { x: pt.x, y: pt.y * q - 18 }, 11 * (1 - 0.3 * u), 6 * (1 - 0.3 * u),
          Math.atan2(Math.sin(a) * q, Math.cos(a)), PALETTE.regentGold, PALETTE.regentCore, fade, camera);
      }
    } else {
      const u = (p - 0.85) / 0.15;
      this.drawIsoRing(this.ground, center, 36 + 8 * (1 - u), PALETTE.regentViolet, 0.65 * u + 0.25, 3.0, camera);
      this.drawIsoRing(this.ground, center, 28, PALETTE.regentGold, 0.45, 1.8, camera);
    }
  }

  private drawShardBreak(point: Point, direction: Point, age: number, fade: number, camera: WorldCamera) {
    const q = camera.q;
    const base = Math.atan2(direction.y, direction.x) + Math.PI;
    for (let i = 0; i < 4; i++) {
      const a = base + (i - 1.5) * 0.65;
      const dist = 6 + 22 * age;
      const pt = polar(point, dist, a);
      this.drawDiamond(this.air, { x: pt.x, y: pt.y * q - 8 }, 5.5 * (1 - 0.4 * age), 3.2 * (1 - 0.4 * age),
        a, PALETTE.regentViolet, PALETTE.regentCore, fade, camera);
    }
    this.drawSparkBurst(point, direction, age, fade, PALETTE.regentViolet, PALETTE.regentCore, 4, 16, camera);
  }

  private drawBossDeathBurst(effect: Extract<BossVfxEffect, { kind: 'bossDeathBurst' }>, age: number, fade: number, camera: WorldCamera) {
    if (!nearViewport(camera, effect.point, 280)) return;
    const colors: Record<BossProfileId, { outer: number; mid: number; core: number }> = {
      warden: { outer: PALETTE.wardenEmber, mid: PALETTE.wardenOrange, core: PALETTE.wardenCore },
      archer: { outer: PALETTE.archerViolet, mid: PALETTE.archerGold, core: PALETTE.archerIvory },
      binder: { outer: PALETTE.binderCrimson, mid: PALETTE.binderAmber, core: PALETTE.binderIvory },
      regent: { outer: PALETTE.regentViolet, mid: PALETTE.regentGold, core: PALETTE.regentCore },
    };
    const palette = colors[effect.profile];
    const q = camera.q;
    const ox = effect.point.x, oy = effect.point.y * q;

    if (age < 0.35) {
      const bAge = age / 0.35;
      const bFade = 1 - bAge;
      const flashR = 16 + 74 * bAge;
      this.ground.fillStyle(palette.outer, 0.42 * bFade).fillCircle(ox, oy, flashR);
      this.air.fillStyle(palette.mid, 0.65 * bFade).fillCircle(ox, oy - 10, flashR * 0.68);
      this.air.fillStyle(palette.core, 0.92 * bFade).fillCircle(ox, oy - 10, flashR * 0.34);
    }
    if (age < 0.72) {
      const pAge = age / 0.72;
      this.drawPillar(effect.point, 195, 28, pAge, 1 - pAge, palette.mid, palette.core, camera);
    }
    this.drawShockwaveRing(this.ground, effect.point, 20 + 185 * age, palette.mid, palette.core, fade * 0.95, 5.4, camera);
    if (age > 0.16) {
      const age2 = clamp((age - 0.16) / 0.84, 0, 1);
      this.drawShockwaveRing(this.ground, effect.point, 16 + 240 * age2, palette.outer, palette.core, (1 - age2) * 0.92, 3.8, camera);
    }
    this.drawCracks(this.ground, effect.point, 96, 8, 0.25, fade * 0.8, palette.outer, palette.core, camera);

    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + 0.18;
      const dist = 16 + (150 + (i % 3) * 28) * age;
      const lift = 16 + 30 * Math.sin(age * Math.PI) * (0.75 + (i % 2) * 0.35);
      const pt = polar(effect.point, dist, a);
      const tail = polar(effect.point, Math.max(8, dist - 26 * (1 - 0.4 * age)), a);
      const sz = 1 - 0.35 * age;
      this.air.lineStyle(2.2 / camera.zoom, i % 2 === 0 ? palette.mid : palette.outer, fade * 0.75)
        .lineBetween(tail.x, tail.y * q - lift * 0.7, pt.x, pt.y * q - lift);
      this.drawDiamond(this.air, { x: pt.x, y: pt.y * q - lift }, 9.5 * sz, 5.2 * sz,
        Math.atan2(Math.sin(a) * q, Math.cos(a)), i % 2 === 0 ? palette.mid : palette.outer, palette.core, fade, camera);
    }
  }

  private drawPillar(origin: Point, height: number, width: number, age: number, fade: number,
    outerColor: number, coreColor: number, camera: WorldCamera) {
    if (!nearViewport(camera, origin, 120)) return;
    const x = origin.x, y = origin.y * camera.q;
    const h = height * (1 - 0.25 * age);
    const w = width * (1 - 0.45 * age) / camera.zoom;
    this.air.lineStyle(w * 2.1, outerColor, fade * 0.42).lineBetween(x, y, x, y - h);
    this.air.lineStyle(w, outerColor, fade * 0.85).lineBetween(x, y, x, y - h * 0.92);
    this.air.lineStyle(Math.max(1.6, w * 0.42), coreColor, fade * 0.98).lineBetween(x, y, x, y - h * 0.84);
    this.air.fillStyle(coreColor, fade * 0.8).fillCircle(x, y, Math.max(3, w * 0.65));
  }

  private drawProgressRing(g: Phaser.GameObjects.Graphics, center: Point, radius: number, progress: number,
    color: number, core: number, camera: WorldCamera) {
    if (!nearViewport(camera, center, radius + 60)) return;
    const steps = Math.max(4, Math.round(RING_STEPS * progress));
    const pts: Point[] = [];
    for (let i = 0; i <= steps; i++) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / RING_STEPS;
      const p = polar(center, radius, a);
      pts.push({ x: p.x, y: p.y * camera.q });
    }
    g.lineStyle(3.2 / camera.zoom, color, 0.35 + 0.55 * progress).strokePoints(pts, false);
    if (progress > 0.65) {
      g.lineStyle(1.4 / camera.zoom, core, (progress - 0.65) * 2.5).strokePoints(pts, false);
    }
  }

  private drawChargeGlow(g: Phaser.GameObjects.Graphics, center: Point, radius: number, progress: number,
    outerColor: number, coreColor: number, camera: WorldCamera) {
    this.drawIsoRing(g, center, radius, outerColor, 0.25 + 0.55 * progress, 2.2, camera);
    this.drawIsoRing(g, center, radius * 0.62, coreColor, 0.2 + 0.5 * progress, 1.2, camera);
  }

  private drawShimmerLine(g: Phaser.GameObjects.Graphics, from: Point, to: Point, tick: number, progress: number,
    color: number, camera: WorldCamera) {
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.6);
    this.line(g, from, to, color, (0.25 + 0.45 * progress) * (0.7 + 0.3 * pulse), 1.6, camera);
  }

  private drawIsoRing(g: Phaser.GameObjects.Graphics, center: Point, radius: number, color: number, alpha: number,
    width: number, camera: WorldCamera) {
    if (!nearViewport(camera, center, radius + 60)) return;
    const pts: Point[] = [];
    for (let i = 0; i < RING_STEPS; i++) {
      const a = (2 * Math.PI * i) / RING_STEPS;
      const p = polar(center, radius, a);
      pts.push({ x: p.x, y: p.y * camera.q });
    }
    g.lineStyle(width / camera.zoom, color, alpha).strokePoints(pts, true);
  }

  private drawShockwaveRing(g: Phaser.GameObjects.Graphics, center: Point, radius: number, outerColor: number,
    coreColor: number, fade: number, width: number, camera: WorldCamera) {
    this.drawIsoRing(g, center, radius, outerColor, fade * 0.85, width, camera);
    this.drawIsoRing(g, center, radius * 0.94, coreColor, fade * 0.9, Math.max(1.2, width * 0.42), camera);
  }

  private drawRotatingSquare(g: Phaser.GameObjects.Graphics, center: Point, half: number, rotation: number,
    outerColor: number, innerColor: number, fade: number, camera: WorldCamera) {
    if (!nearViewport(camera, center, half + 60)) return;
    const pts: Point[] = [];
    for (let i = 0; i < 4; i++) {
      const a = rotation + (Math.PI / 2) * i + Math.PI / 4;
      const p = polar(center, half, a);
      pts.push({ x: p.x, y: p.y * camera.q });
    }
    g.lineStyle(3.2 / camera.zoom, outerColor, fade * 0.9).strokePoints(pts, true);
    g.lineStyle(1.4 / camera.zoom, innerColor, fade * 0.85).strokePoints(pts, true);
  }

  private drawCracks(g: Phaser.GameObjects.Graphics, origin: Point, radius: number, count: number, seedAngle: number,
    fade: number, outerColor: number, coreColor: number, camera: WorldCamera) {
    if (!nearViewport(camera, origin, radius + 60)) return;
    const q = camera.q;
    for (let i = 0; i < count; i++) {
      const a = seedAngle + (2 * Math.PI * i) / count;
      const mid = polar(origin, radius * 0.52, a + (i % 2 === 0 ? 0.14 : -0.14));
      const end = polar(origin, radius, a);
      const pts = [{ x: origin.x, y: origin.y * q }, { x: mid.x, y: mid.y * q }, { x: end.x, y: end.y * q }];
      g.lineStyle(2.8 / camera.zoom, outerColor, fade * 0.85).strokePoints(pts, false);
      g.lineStyle(1.1 / camera.zoom, coreColor, fade * 0.75).strokePoints(pts, false);
    }
  }

  private drawClippedCracks(g: Phaser.GameObjects.Graphics, origin: Point, radius: number, count: number, seedAngle: number,
    fade: number, outerColor: number, coreColor: number, queries: WorldQueries, camera: WorldCamera) {
    if (!nearViewport(camera, origin, radius + 60)) return;
    const q = camera.q;
    for (let i = 0; i < count; i++) {
      const a = seedAngle + (2 * Math.PI * i) / count;
      const end = clip(queries, origin, polar(origin, radius, a), 'boss');
      const len = distance(origin, end);
      if (len < 6) continue;
      const mid = polar(origin, len * 0.52, a + (i % 2 === 0 ? 0.14 : -0.14));
      const pts = [{ x: origin.x, y: origin.y * q }, { x: mid.x, y: mid.y * q }, { x: end.x, y: end.y * q }];
      g.lineStyle(2.8 / camera.zoom, outerColor, fade * 0.85).strokePoints(pts, false);
      g.lineStyle(1.1 / camera.zoom, coreColor, fade * 0.75).strokePoints(pts, false);
    }
  }

  private drawJaggedFissure(g: Phaser.GameObjects.Graphics, from: Point, to: Point, dir: Point, amp: number,
    outerColor: number, coreColor: number, alpha: number, camera: WorldCamera) {
    const len = distance(from, to);
    if (len < 4) return;
    const n = { x: -dir.y, y: dir.x };
    const steps = Math.max(6, Math.ceil(len / 28));
    const pts: Point[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const offset = i === 0 || i === steps ? 0 : (i % 2 === 0 ? 1 : -1) * amp * (0.6 + 0.4 * Math.sin(i * 2.1));
      const p = along(from, dir, len * t);
      pts.push({ x: p.x + n.x * offset, y: (p.y + n.y * offset) * camera.q });
    }
    g.lineStyle(5.2 / camera.zoom, outerColor, alpha * 0.75).strokePoints(pts, false);
    g.lineStyle(1.8 / camera.zoom, coreColor, alpha * 0.95).strokePoints(pts, false);
  }

  private drawMuzzleFlash(origin: Point, direction: Point, fade: number, outerColor: number, coreColor: number,
    length: number, camera: WorldCamera) {
    if (!nearViewport(camera, origin, 80)) return;
    const base = Math.atan2(direction.y, direction.x);
    const q = camera.q;
    for (const off of [-0.45, 0, 0.45]) {
      const a = base + off;
      const r = off === 0 ? length : length * 0.68;
      this.air.lineStyle(4.2 / camera.zoom, outerColor, fade * 0.85)
        .lineBetween(origin.x, origin.y * q - 12, origin.x + Math.cos(a) * r, (origin.y + Math.sin(a) * r) * q - 12);
      this.air.lineStyle(1.8 / camera.zoom, coreColor, fade)
        .lineBetween(origin.x, origin.y * q - 12, origin.x + Math.cos(a) * r * 0.78, (origin.y + Math.sin(a) * r * 0.78) * q - 12);
    }
  }

  private drawSparkBurst(point: Point, direction: Point, age: number, fade: number, outerColor: number, coreColor: number,
    count: number, radius: number, camera: WorldCamera) {
    if (!nearViewport(camera, point, radius + 60)) return;
    const q = camera.q;
    const base = Math.atan2(direction.y, direction.x);
    for (let i = 0; i < count; i++) {
      const a = base + (2 * Math.PI * i) / count;
      const r0 = radius * (0.15 + 0.45 * age);
      const r1 = radius * (0.4 + 0.6 * age);
      this.air.lineStyle(2.6 / camera.zoom, outerColor, fade * 0.88)
        .lineBetween(point.x + Math.cos(a) * r0, (point.y + Math.sin(a) * r0) * q - 8,
          point.x + Math.cos(a) * r1, (point.y + Math.sin(a) * r1) * q - 8);
      this.air.lineStyle(1.2 / camera.zoom, coreColor, fade * 0.95)
        .lineBetween(point.x + Math.cos(a) * r0, (point.y + Math.sin(a) * r0) * q - 8,
          point.x + Math.cos(a) * (r0 + (r1 - r0) * 0.6), (point.y + Math.sin(a) * (r0 + (r1 - r0) * 0.6)) * q - 8);
    }
  }

  private drawDiamond(g: Phaser.GameObjects.Graphics, screenCenter: Point, halfLen: number, halfWidth: number,
    angle: number, outerColor: number, coreColor: number, alpha: number, camera: WorldCamera) {
    const c = Math.cos(angle), s = Math.sin(angle), invZ = 1 / camera.zoom;
    const hl = halfLen * invZ, hw = halfWidth * invZ;
    const pt = (lx: number, ly: number): Point => ({ x: screenCenter.x + lx * c - ly * s, y: screenCenter.y + lx * s + ly * c });
    g.fillStyle(outerColor, alpha).fillPoints([pt(hl, 0), pt(0, hw), pt(-hl, 0), pt(0, -hw)], true);
    g.fillStyle(coreColor, alpha).fillPoints([pt(hl * 0.55, 0), pt(0, hw * 0.5), pt(-hl * 0.55, 0), pt(0, -hw * 0.5)], true);
  }

  private line(g: Phaser.GameObjects.Graphics, from: Point, to: Point, color: number, alpha: number, width: number, camera: WorldCamera) {
    g.lineStyle(width / camera.zoom, color, alpha).lineBetween(from.x, from.y * camera.q, to.x, to.y * camera.q);
  }

  destroy() {
    this.ground.destroy();
    this.air.destroy();
  }
}

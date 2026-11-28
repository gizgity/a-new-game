import type Phaser from 'phaser';
import type { WorldCamera } from './camera';
import type { Point } from './geometry';
import { along, volleyDirection } from './hitGeometry';
import { p4Cues } from './p4Cues';
import { clip, ember, gold, hookColor, lane, sector, violet, type Paint } from './threatPaint';
import type { DungeonPackCombat } from './packCombat';
import type { PackWindup } from './packAttacks';
import type { WorldQueries, Zone } from './queries';

type PreparedCue = ReturnType<DungeonPackCombat['previewWindup']>;

function packPaint(cue: PreparedCue, queries: WorldQueries): Paint[] {
  const { shape, origin, direction, zone } = cue;
  if (shape.kind === 'cone') return [sector(queries, zone, origin, shape.radius, ember, direction, shape.halfAngle)];
  if (shape.kind === 'disk') return [sector(queries, zone, origin, shape.radius, ember)];
  if (shape.kind === 'marks') return shape.centers.map(center => ({
    ...sector(queries, zone, center, shape.radius, gold),
    details: [[{ x: center.x - 5, y: center.y }, { x: center.x + 5, y: center.y }],
      [{ x: center.x, y: center.y - 6 }, { x: center.x, y: center.y + 6 }]],
  }));
  if (shape.kind === 'lane') return [lane(queries, zone, origin, direction, cue.clippedLength ?? 0, shape.width)];
  const { count, halfAngle, range, radius } = cue.projectile!;
  const heading = Math.atan2(direction.y, direction.x);
  return Array.from({ length: count }, (_, i) => ({
    outline: [origin, clip(queries, origin, along(origin, volleyDirection(heading, halfAngle, count, i), range), zone, radius)],
    color: cue.key === 'spines' ? gold : ember,
  }));
}

export class DungeonP2ThreatView {
  private readonly ground: Phaser.GameObjects.Graphics;
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly geometry = new Map<string, { maskVersion: number; paint: Paint[]; used: boolean }>();

  constructor(scene: Phaser.Scene) {
    this.ground = scene.add.graphics().setDepth(225);
    this.graphics = scene.add.graphics().setDepth(296);
  }

  begin() {
    this.ground.clear();
    this.graphics.clear();
    for (const cached of this.geometry.values()) cached.used = false;
  }

  finish() {
    for (const [key, cached] of this.geometry) if (!cached.used) this.geometry.delete(key);
  }

  private cached(key: string, queries: WorldQueries, prepare: () => Paint[]) {
    let cached = this.geometry.get(key);
    if (!cached || cached.maskVersion !== queries.maskVersion) {
      cached = { maskVersion: queries.maskVersion, paint: prepare(), used: true };
      this.geometry.set(key, cached);
    }
    cached.used = true;
    return cached.paint;
  }

  private draw(paint: Paint, camera: WorldCamera, phase: 'early' | 'ready' | 'active') {
    const { q, zoom } = camera, g = this.graphics;
    const projected = (points: readonly Point[]) => points.map(({ x, y }) => ({ x, y: y * q }));
    const outline = projected(paint.outline);
    if (paint.fill) this.ground.fillStyle(paint.color, phase === 'active' ? .18 : .085).fillPoints(outline, true);
    if (paint.fillOnly) return;
    g.lineStyle((phase === 'early' ? 1.35 : 1.8) / zoom, paint.color, phase === 'early' ? .82 : 1);
    if (phase === 'early') this.dashed(outline, paint.closed ?? false, zoom);
    else g.strokePoints(outline, paint.closed ?? false);
    for (const points of paint.details ?? []) g.strokePoints(projected(points));
  }

  private dashed(points: readonly Point[], closed: boolean, zoom: number) {
    // Carry the dash phase over the sampled outline to avoid flicker at corners.
    let cursor = 0;
    const dash = 5 / zoom, loop = 9 / zoom;
    for (let i = 1; i < points.length + Number(closed); i++) {
      const a = points[i - 1], b = points[i % points.length];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (!length) continue;
      const direction = { x: (b.x - a.x) / length, y: (b.y - a.y) / length };
      for (let offset = -cursor; offset < length; offset += loop) {
        if (offset + dash <= 0) continue;
        const start = along(a, direction, Math.max(0, offset)), end = along(a, direction, Math.min(length, offset + dash));
        this.graphics.lineBetween(start.x, start.y, end.x, end.y);
      }
      cursor = (cursor + length) % loop;
    }
  }

  pack(cue: PackWindup, tick: number, combat: DungeonPackCombat, queries: WorldQueries, camera: WorldCamera) {
    const phase = cue.commitTick - tick <= 8 ? 'ready' : 'early';
    for (const paint of this.cached(`pack:${cue.attackId}`, queries, () => packPaint(combat.previewWindup(cue), queries))) {
      this.draw(paint, camera, phase);
    }
  }

  boss(boss: NonNullable<ReturnType<DungeonPackCombat['bossSnapshot']>>, tick: number, queries: WorldQueries, camera: WorldCamera) {
    const { attack, phase } = boss;
    if (attack && (phase === 'windup' || phase === 'active')) {
      const { origin, aim, shape } = attack;
      if (shape.kind !== 'hook' || phase === 'windup') {
        const [paint] = this.cached(`boss:${attack.attackId}`, queries, () => {
          if (shape.kind === 'cone') return [sector(queries, 'boss', origin, shape.radius, ember, aim, shape.halfAngle)];
          if (shape.kind === 'disk') return [sector(queries, 'boss', origin, shape.radius, ember)];
          const beam = lane(queries, 'boss', origin, aim, shape.clippedLength, 2 * shape.radius);
          return [{ ...beam, details: undefined, color: hookColor }];
        });
        this.draw(paint, camera, phase === 'active' ? 'active' : attack.commitTick - tick <= 8 ? 'ready' : 'early');
      }
    }
    for (const cue of p4Cues(boss, tick, queries)) {
      for (const paint of cue.key === null ? cue.paint() : this.cached(`p4:${cue.key}`, queries, cue.paint)) this.draw(paint, camera, cue.phase);
    }
    if (boss.cue) {
      for (const { x, y } of boss.cue.pad.slots) {
        for (const side of [-1, 1]) {
          this.draw({ outline: [{ x: x + side * 4, y: y - 5 }, { x: x + side * 8, y },
            { x: x + side * 4, y: y + 5 }], color: violet }, camera, 'ready');
        }
      }
    }
  }

  batch(batch: NonNullable<ReturnType<DungeonPackCombat['step']>>, zone: Zone, queries: WorldQueries, camera: WorldCamera) {
    for (const shot of batch.paths) {
      if (shot.source === 'archer') {
        this.arrow(shot.from, shot.to, camera);
      } else if (shot.source === 'spines') {
        this.spine(shot.from, shot.to, camera);
      } else if (shot.source === 'archer.volley') {
        this.dart(shot.from, shot.to, camera);
      } else if (shot.source === 'regent.fan' || shot.source === 'regent.storm') {
        this.shard(shot.from, shot.to, camera);
      }
    }
    for (const area of batch.areas) {
      const { source, shape, origin } = area;
      if (!['grunt', 'bulwark', 'volatile', 'delayedMarks'].includes(source)) continue;
      const cone = shape.kind === 'cone' ? shape : null;
      this.draw(sector(queries, zone, origin, shape.radius, source === 'delayedMarks' ? gold : ember,
        cone?.direction, cone?.halfAngle), camera, 'active');
    }
    for (const { family, source, origin, shape } of batch.lanes) if (source === 'snareLine') {
      const [paint] = this.cached(`lane:${family}`, queries, () => [lane(queries, zone, origin, shape.direction, shape.length, shape.width)]);
      this.draw(paint, camera, 'active');
      this.snareCore(origin, shape.direction, shape.length, camera);
    }
  }

  /** Fiery red-orange archer bolt with glowing trail and sharp white-core arrowhead. */
  private arrow(from: Point, to: Point, camera: WorldCamera) {
    const q = camera.q, zoom = camera.zoom;
    const fx = from.x, fy = from.y * q, tx = to.x, ty = to.y * q;
    const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy);
    const ux = len > 1e-4 ? dx / len : 1, uy = len > 1e-4 ? dy / len : 0;
    const nx = -uy, ny = ux;
    const tailLen = Math.max(len, 22 / zoom);
    const tailX = tx - ux * tailLen, tailY = ty - uy * tailLen;
    this.graphics.lineStyle(4.2 / zoom, 0xff5a2c, 0.5).lineBetween(tailX, tailY, tx, ty);
    this.graphics.lineStyle(2.0 / zoom, 0xffaa83, 0.85).lineBetween(fx, fy, tx, ty);
    this.graphics.lineStyle(1.1 / zoom, 0xfff2d6, 0.95).lineBetween(fx, fy, tx, ty);
    const tip = 8.5 / zoom, back = 5.5 / zoom, wing = 3.8 / zoom;
    this.graphics.fillStyle(0xff6a3d, 0.96).fillPoints([
      { x: tx + ux * tip, y: ty + uy * tip },
      { x: tx - ux * back + nx * wing, y: ty - uy * back + ny * wing },
      { x: tx - ux * 1.5 / zoom, y: ty - uy * 1.5 / zoom },
      { x: tx - ux * back - nx * wing, y: ty - uy * back - ny * wing },
    ], true);
    this.graphics.fillStyle(0xfff2d6, 0.98).fillPoints([
      { x: tx + ux * tip * 0.72, y: ty + uy * tip * 0.72 },
      { x: tx - ux * back * 0.45 + nx * wing * 0.45, y: ty - uy * back * 0.45 + ny * wing * 0.45 },
      { x: tx - ux * back * 0.45 - nx * wing * 0.45, y: ty - uy * back * 0.45 - ny * wing * 0.45 },
    ], true);
  }

  /** Golden-amber spine needle with radiant trail and white core. */
  private spine(from: Point, to: Point, camera: WorldCamera) {
    const q = camera.q, zoom = camera.zoom;
    const fx = from.x, fy = from.y * q, tx = to.x, ty = to.y * q;
    const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy);
    const ux = len > 1e-4 ? dx / len : 1, uy = len > 1e-4 ? dy / len : 0;
    const nx = -uy, ny = ux;
    const tailLen = Math.max(len, 18 / zoom);
    const tailX = tx - ux * tailLen, tailY = ty - uy * tailLen;
    this.graphics.lineStyle(3.8 / zoom, 0xff9f43, 0.48).lineBetween(tailX, tailY, tx, ty);
    this.graphics.lineStyle(1.8 / zoom, 0xffcf66, 0.92).lineBetween(fx, fy, tx, ty);
    const hl = 8.0 / zoom, hw = 3.2 / zoom;
    this.graphics.fillStyle(0xffcf66, 0.98).fillPoints([
      { x: tx + ux * hl, y: ty + uy * hl },
      { x: tx + nx * hw, y: ty + ny * hw },
      { x: tx - ux * hl * 0.7, y: ty - uy * hl * 0.7 },
      { x: tx - nx * hw, y: ty - ny * hw },
    ], true);
    this.graphics.fillStyle(0xfff5dc, 0.98).fillPoints([
      { x: tx + ux * hl * 0.65, y: ty + uy * hl * 0.65 },
      { x: tx + nx * hw * 0.48, y: ty + ny * hw * 0.48 },
      { x: tx - ux * hl * 0.4, y: ty - uy * hl * 0.4 },
      { x: tx - nx * hw * 0.48, y: ty - ny * hw * 0.48 },
    ], true);
  }

  /** Glowing arcane core line and dual end-anchor nodes along an active snareLine trap. */
  private snareCore(origin: Point, direction: Point, length: number, camera: WorldCamera) {
    if (length <= 1) return;
    const q = camera.q, zoom = camera.zoom;
    const end = along(origin, direction, length);
    const ox = origin.x, oy = origin.y * q, ex = end.x, ey = end.y * q;
    this.ground.lineStyle(5.2 / zoom, 0x9b51e0, 0.48).lineBetween(ox, oy, ex, ey);
    this.graphics.lineStyle(2.8 / zoom, violet, 0.85).lineBetween(ox, oy, ex, ey);
    this.graphics.lineStyle(1.3 / zoom, 0xf4e6ff, 0.95).lineBetween(ox, oy, ex, ey);
    const rOuter = 6.5 / zoom, rInner = 3.2 / zoom;
    for (const pt of [{ x: ox, y: oy }, { x: ex, y: ey }]) {
      this.ground.fillStyle(0x9b51e0, 0.55).fillCircle(pt.x, pt.y, rOuter * 1.35);
      this.graphics.lineStyle(2.0 / zoom, gold, 0.95).strokeCircle(pt.x, pt.y, rOuter);
      this.graphics.fillStyle(0xf4e6ff, 0.95).fillCircle(pt.x, pt.y, rInner);
    }
  }

  /** Gold-ivory feathered dart of Archer's volley: glowing trail, sharp spearhead, and tail barbs. */
  private dart(from: Point, to: Point, camera: WorldCamera) {
    const q = camera.q, zoom = camera.zoom;
    const fx = from.x, fy = from.y * q, tx = to.x, ty = to.y * q;
    const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy);
    const ux = len > 1e-4 ? dx / len : 1, uy = len > 1e-4 ? dy / len : 0;
    const nx = -uy, ny = ux;
    const tailLen = Math.max(len, 22 / zoom);
    const tailX = tx - ux * tailLen, tailY = ty - uy * tailLen;
    this.graphics.lineStyle(3.4 / zoom, 0xffcf66, 0.45).lineBetween(tailX, tailY, tx, ty);
    this.graphics.lineStyle(1.6 / zoom, 0xfff5dc, 0.92).lineBetween(fx, fy, tx, ty);
    const tip = 8 / zoom, back = 6 / zoom, wing = 3.6 / zoom;
    this.graphics.fillStyle(0xffcf66, 0.96).fillPoints([
      { x: tx + ux * tip, y: ty + uy * tip },
      { x: tx - ux * back + nx * wing, y: ty - uy * back + ny * wing },
      { x: tx - ux * 2 / zoom, y: ty - uy * 2 / zoom },
      { x: tx - ux * back - nx * wing, y: ty - uy * back - ny * wing },
    ], true);
    this.graphics.fillStyle(0xfff5dc, 0.98).fillPoints([
      { x: tx + ux * tip * 0.72, y: ty + uy * tip * 0.72 },
      { x: tx - ux * back * 0.5 + nx * wing * 0.45, y: ty - uy * back * 0.5 + ny * wing * 0.45 },
      { x: tx - ux * back * 0.5 - nx * wing * 0.45, y: ty - uy * back * 0.5 - ny * wing * 0.45 },
    ], true);
    const barbAt = Math.min(len, 10 / zoom);
    const bx = tx - ux * barbAt, by = ty - uy * barbAt;
    this.graphics.lineStyle(1.3 / zoom, 0xffcf66, 0.85)
      .lineBetween(bx, by, bx - ux * 5 / zoom + nx * 3.5 / zoom, by - uy * 5 / zoom + ny * 3.5 / zoom);
    this.graphics.lineStyle(1.3 / zoom, 0xffcf66, 0.85)
      .lineBetween(bx, by, bx - ux * 5 / zoom - nx * 3.5 / zoom, by - uy * 5 / zoom - ny * 3.5 / zoom);
  }

  /** Void shard of Regent's fan/storm: tapered violet comet tail + crisp diamond crystal with bright white core. */
  private shard(from: Point, to: Point, camera: WorldCamera) {
    const q = camera.q, zoom = camera.zoom;
    const fx = from.x, fy = from.y * q, tx = to.x, ty = to.y * q;
    const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy);
    const ux = len > 1e-4 ? dx / len : 1, uy = len > 1e-4 ? dy / len : 0;
    const nx = -uy, ny = ux;
    const tailLen = Math.max(len, 26 / zoom);
    const tailX = tx - ux * tailLen, tailY = ty - uy * tailLen;
    const wTail = 3.2 / zoom;
    this.ground.fillStyle(0x6b3fa0, 0.36).fillPoints([
      { x: tx + nx * wTail, y: ty + ny * wTail },
      { x: tailX, y: tailY },
      { x: tx - nx * wTail, y: ty - ny * wTail },
    ], true);
    this.graphics.lineStyle(2.4 / zoom, 0xb86bff, 0.78).lineBetween(tailX * 0.35 + tx * 0.65, tailY * 0.35 + ty * 0.65, tx, ty);
    this.graphics.lineStyle(1.3 / zoom, 0xf4e6ff, 0.92).lineBetween(fx, fy, tx, ty);
    const hl = 8.5 / zoom, hw = 4.6 / zoom;
    this.graphics.fillStyle(0xb86bff, 0.96).fillPoints([
      { x: tx + ux * hl, y: ty + uy * hl },
      { x: tx + nx * hw, y: ty + ny * hw },
      { x: tx - ux * hl, y: ty - uy * hl },
      { x: tx - nx * hw, y: ty - ny * hw },
    ], true);
    this.graphics.fillStyle(0xf4e6ff, 0.98).fillPoints([
      { x: tx + ux * hl * 0.55, y: ty + uy * hl * 0.55 },
      { x: tx + nx * hw * 0.48, y: ty + ny * hw * 0.48 },
      { x: tx - ux * hl * 0.55, y: ty - uy * hl * 0.55 },
      { x: tx - nx * hw * 0.48, y: ty - ny * hw * 0.48 },
    ], true);
  }

  tether(from: Point, to: Point, camera: WorldCamera) {
    this.graphics.lineStyle(1.5 / camera.zoom, hookColor, .72);
    this.dashed([from, { x: to.x, y: to.y * camera.q }], false, camera.zoom);
  }

  destroy() { this.ground.destroy(); this.graphics.destroy(); }
}

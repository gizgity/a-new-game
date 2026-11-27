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
    for (const shot of batch.paths) if (shot.source === 'archer' || shot.source === 'spines') {
      this.draw({ outline: [shot.from, shot.to], color: shot.source === 'spines' ? gold : ember }, camera, 'active');
    }
    for (const shot of batch.paths) if (shot.source === 'regent.fan') this.shard(shot.from, shot.to, camera);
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
    }
  }

  /** Void shard of Regent's fan: trail plus a small diamond at the head, read from the live projectile path. */
  private shard(from: Point, to: Point, camera: WorldCamera) {
    const q = camera.q, r = 5 / camera.zoom, x = to.x, y = to.y * q;
    this.graphics.lineStyle(1.5 / camera.zoom, violet, .7).lineBetween(from.x, from.y * q, x, y);
    this.ground.fillStyle(violet, .9).fillPoints([{ x: x - r, y }, { x, y: y - r }, { x: x + r, y }, { x, y: y + r }], true);
  }

  tether(from: Point, to: Point, camera: WorldCamera) {
    this.graphics.lineStyle(1.5 / camera.zoom, hookColor, .72);
    this.dashed([from, { x: to.x, y: to.y * camera.q }], false, camera.zoom);
  }

  destroy() { this.ground.destroy(); this.graphics.destroy(); }
}

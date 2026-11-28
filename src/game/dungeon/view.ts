import type Phaser from 'phaser';
import { ACTOR_TEXTURE, actorFrame } from '../ActorArt';
import { PLAYER_WALK_PHASE_PER_PIXEL, playerWalkArt } from '../ActorPose';
import { type WorldCamera, type Rect } from './camera';
import { DungeonEnvironment } from './environment';
import { CELL, type Point } from './geometry';
import type { DungeonP2Run } from './p2Run';
import type { DungeonP2View } from './p2View';
import type { WorldDefinition } from './session';
import type { GateState, WorldQueries } from './queries';
import type { DungeonSkillFrame } from './skillPresentation';
import { dungeonPoseFrame, type DungeonSkillView } from './skillView';

export interface FixtureCue { origin: Point; angle: number; imminent: boolean }
const foot = { player: 12, grunt: 18, archer: 19, volatile: 18, bulwark: 25, boss: 38 };
export class DungeonView {
  private readonly player: Phaser.GameObjects.Image;
  private readonly enemies = new Map<string, Phaser.GameObjects.Image>();
  private readonly actors: WorldDefinition['packAnchors'][number]['members'];
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly combat?: DungeonP2View;
  private playerStride = 0;
  constructor(private readonly scene: Phaser.Scene, world: WorldDefinition, readonly environment: DungeonEnvironment,
    private readonly skills?: DungeonSkillView, p2View?: typeof DungeonP2View) {
    this.actors = world.packAnchors.flatMap(p => p.members).sort((a, b) =>
      (a.y + foot[a.role]) - (b.y + foot[b.role]) || (a.memberId < b.memberId ? -1 : 1));
    if (p2View) this.combat = new p2View(scene, world.grid.height * CELL);
    this.player = scene.add.image(0, 0, ACTOR_TEXTURE, actorFrame('player', Math.PI / 2, 'idle')).setDepth(400);
    this.graphics = scene.add.graphics().setDepth(300);
  }
  advancePlayerWalk(distance: number): void {
    this.playerStride += distance * PLAYER_WALK_PHASE_PER_PIXEL;
  }
  advanceP2(live: DungeonP2Run, frame: NonNullable<ReturnType<DungeonP2Run['step']>>, camera: WorldCamera) {
    this.combat?.advance(live, frame, camera);
  }
  advanceDeathHold() {
    this.combat?.advanceDeathPresentation();
  }
  render(camera: WorldCamera, gate: GateState, p: Point, angle: number, moving: boolean, aim: Point | null,
    cues: readonly FixtureCue[] = [], deltaMs = 0, skillFrame?: DungeonSkillFrame,
    live?: DungeonP2Run, queries?: WorldQueries) {
    const cam = this.scene.cameras.main;
    cam.setZoom(camera.zoom).centerOn(camera.center.x, camera.center.y * camera.q);
    const v = camera.visibleRect;
    if (live && queries) (this.combat as {
      render(live: DungeonP2Run, camera: WorldCamera, queries: WorldQueries, isBehindWall?: (point: Point) => boolean): void;
    } | undefined)?.render(live, camera, queries, pt => this.environment.isBehindWall(pt));
    else if (!this.combat) for (const [i, m] of this.actors.entries()) {
      let sprite = this.enemies.get(m.memberId);
      if (m.x < v.x - 64 || m.y < v.y - 80 || m.x > v.x + v.width + 64 || m.y > v.y + v.height + 80) {
        if (sprite) { sprite.destroy(); this.enemies.delete(m.memberId); }
        continue;
      }
      if (!sprite) {
        sprite = this.scene.add.image(m.x, m.y * camera.q - (1 - camera.q) * foot[m.role], ACTOR_TEXTURE, actorFrame(m.role, Math.PI / 2, 'idle'));
        sprite.setDepth(10 + i / (this.actors.length + 1)); this.enemies.set(m.memberId, sprite);
      }
    }
    const pose = skillFrame?.pose;
    const walk = moving && !pose ? playerWalkArt(this.playerStride) : null;
    const art = pose ? dungeonPoseFrame(pose) : { texture: ACTOR_TEXTURE, frame: actorFrame('player', angle, walk?.pose ?? 'idle') };
    if (this.player.texture.key !== art.texture || this.player.frame.name !== art.frame) {
      this.player.setTexture(art.texture, art.frame);
    }
    this.player
      .setPosition(p.x, p.y * camera.q - (1 - camera.q) * foot.player + (walk?.bob ?? 0)).setAngle(0).setScale(1);
    if (skillFrame) this.skills?.render(skillFrame, camera, this.player, live && queries ? { queries, zone: live.player.zone } : undefined);
    const frame = this.player.frame;
    const guarded: Rect[] = [{ x: this.player.x - frame.realWidth / 2 + frame.x, y: this.player.y - frame.realHeight / 2 + frame.y, width: frame.cutWidth, height: frame.cutHeight }];
    const g = this.graphics.clear();
    const lockedAim = live && pose?.stage === 'prepare' && (pose.id === 'A1' || pose.id === 'A2')
      ? { x: Math.cos(pose.angle), y: Math.sin(pose.angle) } : null;
    const aimCue = lockedAim ?? (pose ? null : aim);
    if (aimCue) {
      g.lineStyle(1.5 / camera.zoom, 0x9dffe2, .9);
      g.lineBetween(p.x + aimCue.x * 24, (p.y + aimCue.y * 24) * camera.q,
        p.x + aimCue.x * 38, (p.y + aimCue.y * 38) * camera.q);
    }
    // Only explicitly injected review scenarios supply these legacy fans.
    for (const c of cues) {
      g.lineStyle((c.imminent ? 2 : 1.5) / camera.zoom, c.imminent ? 0xffe599 : 0xff6f87, 1);
      const pts: Point[] = [{ x: c.origin.x, y: c.origin.y * camera.q }];
      for (let i = 0; i <= 32; i++) { const a = c.angle - .85 + 1.7 * i / 32; pts.push({ x: c.origin.x + 70 * Math.cos(a), y: (c.origin.y + 70 * Math.sin(a)) * camera.q }); }
      pts.push(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = c.imminent ? 1 : Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * camera.zoom / 6));
        for (let j = 0; j < n; j++)if (c.imminent || (i + j) % 2 === 0) g.lineBetween(a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n, a.x + (b.x - a.x) * (j + 1) / n, a.y + (b.y - a.y) * (j + 1) / n);
        guarded.push({ x: Math.min(a.x, b.x) - 1, y: Math.min(a.y, b.y) - 1, width: Math.abs(b.x - a.x) + 2, height: Math.abs(b.y - a.y) + 2 });
      }
    }
    this.environment.update(camera, gate, guarded, deltaMs);
    if (live) this.combat?.renderHits(live.player.id, this.player, camera);
  }

  get counts() { return { visibleSprites: this.combat?.count ?? this.enemies.size, ...this.environment.counts }; }
  inspectSkills() {
    return this.skills && {
      ...this.skills.inspect(), threatDepth: this.graphics.depth,
      player: { texture: this.player.texture.key, frame: this.player.frame.name, x: this.player.x, y: this.player.y },
    };
  }
  destroy() { this.combat?.destroy(); this.skills?.destroy(); this.environment.destroy(); for (const s of this.enemies.values()) s.destroy(); this.enemies.clear(); this.player.destroy(); this.graphics.destroy(); }
}

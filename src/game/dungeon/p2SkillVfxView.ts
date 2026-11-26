import type Phaser from 'phaser';
import { artDirection } from '../ActorPose';
import type { WorldCamera } from './camera';
import type { Point } from './geometry';
import type { P2SkillVfxFrame } from './p2SkillVfx';
import type { WorldQueries, Zone } from './queries';
import { playerSlashTrail, skillCueStrokes, type SkillStroke } from './skillCueArt';

export const p2SkillTexture = 'skill-vfx-r2-v1';
export const p2A2Texture = 'a2-vfx-r2';
const blastFrames = ['a5-fissure', 'a5-tongue', 'a5-split', 'a5-smoke'] as const;
const windFrames = ['a6-wind-0', 'a6-wind-1', 'a6-wind-2', 'a6-wind-3'] as const;
const shotMuzzles = { east: [24, -10], south: [24, -7], north: [-21, -11], west: [-25, -9] } as const;
const maxSprites = 88;
const materialDepth = 228;
const detailDepth = 291;
const worldAngle = (direction: Point) => Math.atan2(direction.y, direction.x);
const polar = (point: Point, radius: number, angle: number): Point => ({
  x: point.x + radius * Math.cos(angle), y: point.y + radius * Math.sin(angle),
});
type FrameData = { worldSize: { w: number; h: number } };

export class P2SkillVfxView {
  private readonly lines: Phaser.GameObjects.Graphics;
  private readonly sprites: Phaser.GameObjects.Image[] = [];
  private fieldOutline: { cast: number; mask: number; zone: Zone; edges: SkillStroke[] } | null = null;
  private used = 0;

  constructor(private readonly scene: Phaser.Scene) {
    if (!scene.textures.exists(p2SkillTexture) || !scene.textures.exists(p2A2Texture)) throw Error('Missing P2 skill VFX atlas');
    this.lines = scene.add.graphics().setDepth(290);
  }

  render(frame: P2SkillVfxFrame, camera: WorldCamera, player: Phaser.GameObjects.Image, queries: WorldQueries, zone: Zone) {
    this.lines.clear();
    this.used = 0;
    const { q, zoom, visibleRect: view } = camera;
    const project = ({ x, y }: Point): Point => ({ x, y: y * q });
    const near = (point: Point, margin: number) => point.x >= view.x - margin && point.x <= view.x + view.width + margin &&
      point.y >= view.y - margin && point.y <= view.y + view.height + margin;
    const clip = (from: Point, to: Point) => {
      const wall = queries.firstWallHit(from, to, 0, zone);
      return wall.ok ? wall.hit?.point ?? to : from;
    };
    const stroke = ({ points, color, alpha, width, closed, fillAlpha }: SkillStroke, center?: Point, strength = 1) => {
      const projected = points.map(point => project(center ? clip(center, point) : point));
      if (fillAlpha) this.lines.fillStyle(color, fillAlpha * strength).fillPoints(projected, true);
      if (width) this.lines.lineStyle(width / zoom, color, alpha * strength).strokePoints(projected, closed ?? false);
    };
    const line = (from: Point, to: Point, color: number, alpha: number, width: number) => {
      this.lines.lineStyle(width / zoom, color, alpha).lineBetween(from.x, from.y, to.x, to.y);
    };
    const field = frame.field;
    const withPulse = frame.effects.some(({ effect }) => effect.kind === 'area' && effect.area.source === 'A6' &&
      field?.cast === effect.cast);
    if (field && near(field.center, field.radius + 90)) {
      if (this.fieldOutline?.cast !== field.cast || this.fieldOutline.mask !== queries.maskVersion || this.fieldOutline.zone !== zone) {
        const edges = skillCueStrokes({ kind: 'field', center: field.center, radius: field.radius, phase: 'active' })
          .filter(edge => edge.width).map(edge => ({ ...edge, points: edge.points.map(point => clip(field.center, point)) }));
        this.fieldOutline = { cast: field.cast, mask: queries.maskVersion, zone, edges };
      }
      for (const edge of this.fieldOutline.edges) stroke(edge, undefined, withPulse ? 1.35 : 1);
      const windAge = frame.tick - field.start;
      const windFrame = windFrames[withPulse ? 2 : windAge < 8 ? 0 : 1 + Math.floor(windAge / 8) % 2];
      const scale = Math.min(1.2, field.radius / 54);
      this.sprite(windFrame, project(field.center), scale * (withPulse ? .87 : 1), scale, withPulse ? .89 : .72);
    } else if (!field) this.fieldOutline = null;
    if (frame.ward) {
      const age = frame.tick - frame.ward.start;
      this.ward({ x: player.x, y: player.y }, Math.min(1, age / 12), false,
        frame.tick - frame.ward.absorbedAt < 5 ? 1 : .83);
    }

    for (const { effect, age } of frame.effects) {
      const fade = 1 - age;
      switch (effect.kind) {
        case 'area': {
          const { origin, shape, source } = effect.area;
          if (!near(origin, shape.radius + 110)) break;
          const strength = effect.echo ? .47 : 1;
          const scale = Math.min(1.2, shape.radius / 62);
          if (source === 'A1' && shape.kind === 'cone') {
            const angle = worldAngle(shape.direction);
            const { heading, bladeAlpha, strokes } = playerSlashTrail({ kind: 'sweep', center: origin, radius: shape.radius,
              halfAngle: shape.halfAngle, angle }, age);
            for (const trail of strokes) stroke(trail, origin, strength);
            const anchor = polar(origin, shape.radius * .52, heading);
            if (bladeAlpha > 0) {
              const clearance = [-.8, 0, .8].reduce((fraction, offset) => {
                const end = clip(origin, polar(origin, shape.radius, heading + offset));
                return Math.min(fraction, Math.hypot(end.x - origin.x, end.y - origin.y) / shape.radius);
              }, 1);
              if (clearance > .62) this.sprite('a1-blade', project(anchor), scale * .88,
                scale * q * .88, bladeAlpha * strength, Math.atan2(Math.sin(heading) * q, Math.cos(heading)));
            }
          }
          if (source === 'A3') {
            for (const edge of skillCueStrokes({ kind: 'pulse', center: origin, radius: shape.radius })) {
              stroke({ ...edge, fillAlpha: 0 }, origin, fade * strength);
            }
            for (let i = 0; i < 7; i++) {
              const angle = i * Math.PI * 2 / 7 + .23;
              const end = clip(origin, polar(origin, shape.radius * (.58 + age * .28), angle));
              if (Math.hypot(end.x - origin.x, end.y - origin.y) < shape.radius * .27) continue;
              const kink = clip(origin, polar(origin, shape.radius * .37, angle + .12));
              const from = clip(origin, polar(origin, shape.radius * .13, angle));
              stroke({ points: [from, kink, end], color: 0xc1f9eb, alpha: fade * .81, width: 1.45 }, undefined, strength);
              const at = { x: end.x, y: end.y * q - Math.sin(Math.PI * age) * 12 * scale };
              this.sprite('a3-crest', at, scale * .64, scale * .72, fade * strength, Math.sin(angle) * .45);
            }
          }
          if (source === 'A5') {
            if (age < .3) for (const edge of skillCueStrokes({ kind: 'blast', preview: false, center: origin, radius: shape.radius })) {
              stroke({ ...edge, fillAlpha: 0, color: 0xffc381 }, origin, (1 - age / .4) * strength);
            }
            const phase = age < .12 ? 0 : age < .35 ? 1 : age < .65 ? 2 : 3;
            this.sprite(blastFrames[phase], project(origin), scale, scale, strength * (phase === 3 ? fade * 1.9 : .95));
          }
          if (source === 'A6') {
            const radius = shape.radius * (.66 - age * .22);
            for (const edge of skillCueStrokes({ kind: 'field', center: origin, radius, phase: 'pulse' }).slice(1, 15)) {
              stroke(edge, origin, fade * .95 * strength);
            }
          }
          break;
        }
        case 'fieldTail': {
          const { center, radius } = effect.field;
          const scale = Math.min(1.2, radius / 54);
          if (near(center, radius + 90)) this.sprite(windFrames[3], project(center), scale, scale, fade * .5);
          break;
        }
        case 'shot': {
          const angle = worldAngle(effect.direction);
          const [ox, oy] = shotMuzzles[artDirection(angle)];
          const at = { x: effect.point.x + ox, y: effect.point.y * q - (1 - q) * 12 + oy };
          const tip = { x: at.x + effect.direction.x * 9, y: at.y + effect.direction.y * q * 9 };
          this.sprite('a2-muzzle', tip, .82 + age * .22, .9, fade, Math.atan2(effect.direction.y * q, effect.direction.x),
            detailDepth, 0xffffff, p2A2Texture);
          break;
        }
        case 'turretShot': {
          const end = clip(effect.point, polar(effect.point, 17, worldAngle(effect.direction)));
          const at = { x: end.x, y: end.y * q - 9 };
          this.sprite('a8-amber', at, .76, .9, fade, Math.atan2(effect.direction.y * q, effect.direction.x), detailDepth);
          break;
        }
        case 'turretLand':
          if (age >= .28 || frame.totem && frame.tick - frame.totem.start >= 8) {
            this.sprite('a8-shards', project(effect.point), .65 + age * .45, 1, fade, 0);
          }
          break;
        case 'wardRelease': {
          const at = project(effect.point);
          this.ward({ x: at.x, y: at.y - (1 - q) * 12 }, age, true, fade * .7);
          break;
        }
        case 'contact': {
          if (!near(effect.point, 25)) break;
          const alpha = fade * (effect.echo ? .48 : 1);
          if (effect.source === 'A2') {
            const direction = effect.direction;
            const rotation = direction ? Math.atan2(direction.y * q, direction.x) : 0;
            this.sprite('a2-hit', project(effect.point), .87 + age * .28, .86 + age * .24, alpha, rotation,
              detailDepth, 0xffffff, p2A2Texture);
          } else {
            this.sprite('a2-contact', project(effect.point), .88 + age * .24, .91,
              alpha, 0, detailDepth, effect.source === 'A8' ? 0xffd09b : 0xffffff);
          }
          break;
        }
        case 'chain':
          if (near(effect.from, 100) || near(effect.to, 100)) line(project(effect.from), project(effect.to), 0x9de6d8,
            fade * (effect.echo ? .36 : .64), 1.2);
          break;
      }
    }

    if (frame.beam) {
      const { from, to, hit, width } = frame.beam;
      const start = project(from), end = project(to);
      const dx = end.x - start.x, dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      if (length > 0) {
        line(start, end, hit ? 0xcefbff : 0x83b7db, hit ? .93 : .6, hit ? 1.7 : 1);
        if (hit) this.sprite('a4-arc', { x: start.x + dx * .5, y: start.y + dy * .5 }, Math.min(length / 144, 2.5) * .94,
          Math.min(1, width * q / 20), .96, Math.atan2(dy, dx), detailDepth);
      }
    }
    for (const { trail, to, source, echo, segment } of frame.flights) {
      if (!near(to, 46)) continue;
      const start = project(trail), end = project(to);
      const dx = end.x - start.x, dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      const turret = source === 'A8';
      const strength = echo ? .52 : 1;
      if (turret) {
        const amber = this.scene.textures.getFrame(p2SkillTexture, 'a8-amber');
        const { w } = (amber.customData as FrameData).worldSize;
        const width = Math.min(w, length);
        const tail = (1 - amber.pivotX) * width / length;
        this.sprite('a8-amber', { x: end.x - dx * tail, y: end.y - dy * tail }, width / w, .84,
          .95 * strength, Math.atan2(dy, dx), detailDepth);
      } else {
        const width = segment ? Math.max(.48, Math.min(1, length / 39)) : Math.min(1, length / 39);
        this.sprite('a2-bolt', end, width, segment ? 1.24 : 1, strength, Math.atan2(dy, dx),
          detailDepth, segment ? 0x85ffdc : 0xffffff, p2A2Texture);
      }
    }
    for (let i = this.used; i < this.sprites.length; i++) this.sprites[i].setVisible(false);
  }

  private ward(center: Point, age: number, release: boolean, alpha: number) {
    for (let i = 0; i < 6; i++) {
      const angle = (i + .5) * Math.PI / 3;
      const delay = release ? age : Math.max(0, age - i * .06);
      const radius = release ? 24 + 25 * delay : 23 + 15 * (1 - Math.min(1, delay * 1.5));
      const at = { x: center.x + Math.cos(angle) * radius, y: center.y - 9 + Math.sin(angle) * radius * .72 };
      this.sprite('a7-plate', at, .78, .78, alpha * (release ? 1 : .55 + .45 * Math.min(1, delay * 2)), angle + Math.PI / 2);
    }
  }

  private sprite(name: string, point: Point, scaleX: number, scaleY: number, alpha: number, rotation = 0,
    depth = materialDepth, tint = 0xffffff, texture = p2SkillTexture) {
    if (this.used >= maxSprites || alpha <= .02) return;
    const sprite = this.sprites[this.used] ?? (this.sprites[this.used] = this.scene.add.image(0, 0, texture, name));
    this.used++;
    if (sprite.texture.key !== texture) sprite.setTexture(texture, name);
    else if (sprite.frame.name !== name) sprite.setFrame(name);
    const { worldSize } = sprite.frame.customData as FrameData;
    sprite.setOrigin(sprite.frame.pivotX, sprite.frame.pivotY).setPosition(point.x, point.y)
      .setDisplaySize(worldSize.w * scaleX, worldSize.h * scaleY).setRotation(rotation).setAlpha(alpha).setTint(tint).setVisible(true);
    if (sprite.depth !== depth) sprite.setDepth(depth);
  }

  inspect() { return { sprites: this.used, pool: this.sprites.length, materialDepth, detailDepth }; }

  destroy() {
    this.lines.destroy();
    for (const sprite of this.sprites) sprite.destroy();
  }
}

import type Phaser from 'phaser';
import { ACTOR_TEXTURE, actorFrame } from '../ActorArt';
import { artDirection } from '../ActorPose';
import type { WorldCamera } from './camera';
import type { Point } from './geometry';
import type { WorldQueries, Zone } from './queries';
import { projectileHead, skillBurstStrokes, skillCueStrokes, turretArtFrame, type SkillCue, type SkillStroke } from './skillCueArt';
import type { DungeonSkillFrame } from './skillPresentation';
import { P2SkillVfxView, p2A2Texture, p2SkillTexture } from './p2SkillVfxView';

const skillTexture = 'dungeon-p3-skills';
const poses = {
  A1: { prepare: 'windup', commit: 'attack' },
  A2: { prepare: 'shoot', commit: 'shoot' },
  A3: { prepare: '+deploy', commit: '+pulse' },
  A4: { prepare: 'shoot', channel: '+channel' },
  A5: { prepare: '+deploy', commit: '+cast' },
  A6: { prepare: 'idle', commit: '+deploy' },
  A7: { commit: 'recovery' },
  A8: { prepare: 'idle', commit: '+deploy' },
};
type PoseStage = NonNullable<DungeonSkillFrame['pose']>['stage'];
const shotMuzzles = { east: [24, -10], south: [24, -7], north: [-21, -11], west: [-25, -9] } as const;
const beamMuzzles = { east: [25, -9], south: [11, 9], north: [-19, -13], west: [-26, -9] } as const;

export function queueDungeonSkillArt(scene: Phaser.Scene, assetUrl: (path: string) => string, liveCombat = false) {
  scene.load.atlas(skillTexture, assetUrl('assets/dungeon/p3/skills-v1.png'), assetUrl('assets/dungeon/p3/skills-v1.json'));
  if (!liveCombat) return;
  scene.load.atlas(p2SkillTexture, assetUrl(`assets/dungeon/p2/${p2SkillTexture}.webp`),
    assetUrl(`assets/dungeon/p2/${p2SkillTexture}.json`));
  scene.load.atlas(p2A2Texture, assetUrl(`assets/dungeon/p2/${p2A2Texture}.png`),
    assetUrl(`assets/dungeon/p2/${p2A2Texture}.json`));
}

export function dungeonPoseFrame(pose: NonNullable<DungeonSkillFrame['pose']>) {
  const mapping: Partial<Record<PoseStage, string>> = poses[pose.id];
  const key = mapping[pose.stage] ?? 'recovery';
  return key.startsWith('+')
    ? { texture: skillTexture, frame: `player/${artDirection(pose.angle)}/${key.slice(1)}` }
    : { texture: ACTOR_TEXTURE, frame: actorFrame('player', pose.angle, key) };
}

export class DungeonSkillView {
  private readonly ground: Phaser.GameObjects.Graphics;
  private readonly accents: Phaser.GameObjects.Graphics;
  private turret: Phaser.GameObjects.Image | null = null;
  private turretCast: number | null = null;
  private readonly p2Vfx?: P2SkillVfxView;

  constructor(private readonly scene: Phaser.Scene, liveCombat = false) {
    if (!scene.textures.exists(skillTexture)) throw Error('Missing dungeon skill atlas');
    this.ground = scene.add.graphics().setDepth(8);
    // P2 sorts the actors at 230–285 and the major threat lines at 296 and above.
    this.accents = scene.add.graphics().setDepth(liveCombat ? 290 : 250);
    if (liveCombat) this.p2Vfx = new P2SkillVfxView(scene);
  }

  render(frame: DungeonSkillFrame, camera: WorldCamera, player: Phaser.GameObjects.Image,
    live?: { queries: WorldQueries; zone: Zone }) {
    const { q, zoom } = camera;
    this.ground.clear();
    this.accents.clear();
    const paint = (graphics: Phaser.GameObjects.Graphics, stroke: SkillStroke,
      project: (point: Point) => Point, color = stroke.color) => {
      const points = stroke.points.map(project);
      if (stroke.fillAlpha) graphics.fillStyle(color, stroke.fillAlpha).fillPoints(points, true);
      if (stroke.width) graphics.lineStyle(stroke.width / zoom, color, stroke.alpha).strokePoints(points, stroke.closed ?? false);
    };
    const groundPoint = ({ x, y }: Point) => ({ x, y: y * q });
    const visiblePoint = (center: Point, point: Point) => {
      const wall = live?.queries.firstWallHit(center, point, 0, live.zone);
      return groundPoint(wall?.ok && wall.hit ? wall.hit.point : point);
    };
    const draw = (cue: SkillCue, invalid = false) => {
      const area = cue.kind === 'sweep' || cue.kind === 'pulse' || cue.kind === 'blast' && !cue.preview ? cue.center : null;
      const outline = live && (area || cue.kind === 'projectile' || cue.kind === 'beam') ? this.accents : this.ground;
      for (const stroke of skillCueStrokes(cue)) {
        const color = invalid ? 0xff7489 : stroke.color;
        if (outline === this.ground) {
          paint(outline, stroke, groundPoint, color);
        } else {
          if (stroke.fillAlpha) paint(this.ground, { ...stroke, width: 0 }, groundPoint, color);
          if (stroke.width) paint(outline, { ...stroke, fillAlpha: 0 }, area ? point => visiblePoint(area, point) : groundPoint, color);
        }
      }
    };
    for (const cue of frame.cues) draw(cue);
    for (const { cue, age } of frame.motions) {
      for (const stroke of skillBurstStrokes(cue, age)) paint(this.accents, stroke, point => visiblePoint(cue.center, point));
    }
    for (const { id, point: center, radius, valid } of frame.previews) {
      if (id === 'A5') draw({ kind: 'blast', preview: true, center, radius }, !valid);
      if (id === 'A6') draw({ kind: 'field', phase: 'preview', center, radius }, !valid);
      if (id === 'A8') draw({ kind: 'placement', center }, !valid);
    }
    for (const path of frame.paths) {
      draw({ kind: 'projectile', from: path.from, to: path.to });
      const head = live && projectileHead(path.from, path.to, path.source === 'A8');
      if (head) paint(this.accents, head, groundPoint);
    }
    for (const { point, radius } of frame.flashes) {
      const y = point.y * q - 4;
      this.accents.lineStyle(1.2 / zoom, 0xe9fff0, 0.76);
      this.accents.lineBetween(point.x - radius - 4, y - 4, point.x - radius, y);
      this.accents.lineBetween(point.x + radius, y, point.x + radius + 4, y - 4);
    }
    if (frame.pose) {
      const direction = artDirection(frame.pose.angle);
      const beam = frame.cues.find(cue => cue.kind === 'beam');
      if (beam) this.drawBeamJoin(beam, beamMuzzles[direction], player, q, zoom);
      if (frame.muzzle) this.drawMuzzle(frame.muzzle, shotMuzzles[direction], frame.pose.angle, q, zoom);
    }
    const { totem } = frame.sources;
    if ((totem?.cast ?? null) !== this.turretCast) {
      this.turret?.destroy();
      this.turret = totem ? this.scene.add.image(totem.center.x, totem.center.y * q, skillTexture, 'turret/0')
        .setOrigin(24 / 48, 28 / 40).setDepth(9) : null;
      this.turretCast = totem?.cast ?? null;
    }
    if (totem?.direction) this.turret?.setFrame(turretArtFrame(Math.atan2(totem.direction.y, totem.direction.x)));
    if (this.p2Vfx && frame.p2Vfx && live) {
      const vfx = frame.p2Vfx;
      if (this.turret && vfx.totem) {
        const { center, start, cast } = vfx.totem;
        const drop = 34 * Math.max(0, 1 - (vfx.tick - start) / 8) ** 2;
        const shot = vfx.effects.find(({ effect }) => effect.kind === 'turretShot' && effect.cast === cast);
        const recoil = shot?.effect.kind === 'turretShot' ? shot.effect.direction : null;
        const kick = shot ? 4 * (1 - shot.age) ** 2 : 0;
        this.turret.setPosition(center.x - (recoil?.x ?? 0) * kick,
          (center.y - (recoil?.y ?? 0) * kick) * q - drop);
      }
      this.p2Vfx.render(vfx, camera, player, live.queries, live.zone);
    }
  }

  private drawBeamJoin(beam: Extract<SkillCue, { kind: 'beam' }>, [ox, oy]: readonly [number, number],
    player: Phaser.GameObjects.Image, q: number, zoom: number) {
    const dx = beam.to.x - beam.from.x, dy = (beam.to.y - beam.from.y) * q;
    const length = Math.hypot(dx, dy);
    // Keep the cosmetic connector short and behind the clipped beam endpoint.
    if (length <= 38) return;
    const ratio = 32 / length;
    this.ground.lineStyle(1.2 / zoom, 0x9dffe2, beam.hit ? 0.79 : 0.52)
      .lineBetween(player.x + ox, player.y + oy, beam.from.x + dx * ratio, beam.from.y * q + dy * ratio);
  }

  private drawMuzzle(origin: Point, [ox, oy]: readonly [number, number], angle: number, q: number, zoom: number) {
    const x = origin.x + ox, y = origin.y * q - (1 - q) * 12 + oy;
    this.accents.lineStyle(1.6 / zoom, 0x9dffe2, 0.86)
      .lineBetween(x, y, x + 7 * Math.cos(angle), y + 7 * Math.sin(angle) * q);
  }

  inspect() {
    return {
      groundDepth: this.ground.depth, accentDepth: this.accents.depth,
      ...(this.p2Vfx && { vfx: this.p2Vfx.inspect() }),
      turret: this.turret && { cast: this.turretCast, frame: this.turret.frame.name, x: this.turret.x, y: this.turret.y },
    };
  }

  destroy() {
    this.ground.destroy();
    this.accents.destroy();
    this.turret?.destroy();
    this.p2Vfx?.destroy();
  }
}

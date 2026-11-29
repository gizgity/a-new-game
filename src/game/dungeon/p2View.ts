import type Phaser from 'phaser';
import { atlas as packTexture, pivotNormalized as packPivot, variants } from '../../../docs/dungeon-redesign/art/DR-P2-ART-01/bindings-v1.json';
import { atlas as bossTexture, bodyPivotNormalized as bossPivot, soleOffsetScreenPxAtZoom1 as bossSole,
  facings as bossFrames, projectile } from '../../../docs/dungeon-redesign/art/DR-P2-ART-02/bindings-v1.json';
import { DUNGEON_ROLE_ATTACKS } from '../config/dungeonEncounters';
import { artDirection, type ArtDirection } from '../ActorPose';
import type { Rect, WorldCamera } from './camera';
import type { DungeonPackActor } from './encounters';
import { type BossProfileId } from './bossProfile';
import type { Point } from './geometry';
import type { DungeonP2Run } from './p2Run';
import { DungeonP2HitView } from './p2HitView';
import { DungeonP2ThreatView } from './p2ThreatView';
import { BODY_OCCLUSION, NAIL_PROP, P4_ART, SEAL_DECAL, occludesPlayer, p4Alpha, p4Aim, p4Frame, p4Profile, type P4Profile } from './p4BossArt';
import { BossVfxPresentation } from './p4BossVfx';
import { DungeonBossVfxView } from './p4BossVfxView';
import type { PackWindup } from './packAttacks';
import type { WorldQueries } from './queries';

type Frame = NonNullable<ReturnType<DungeonP2Run['step']>>;
type Boss = NonNullable<Frame['boss']>;
type Add = Boss['adds'][number];
type PackArt = typeof variants[number];
type PackPose = 'idle' | 'move' | 'windup' | 'attack' | 'recovery' | 'hit' | 'death';
type End = { tick: number; point: Point; facing: ArtDirection; art: PackArt; add: boolean; detonation: boolean };
type VisibleActor = { sprite: Phaser.GameObjects.Image; point: Point; facing: ArtDirection; stride: number; moving: boolean; tick: number };

const packArt = new Map(variants.map(variant => [variant.id, variant]));
const reinforcement = packArt.get('grunt/escort-white')!;
const FADE_ALPHA = .35;
const hitTicks = 6, releaseTicks = 4, terminalTicks = 16;
const MAX_SPRITE_POOL = 160;
const P4_PIVOTS: Record<P4Profile, readonly [number, number]> = {
  archer: [P4_ART.archer.pivot[0] / P4_ART.archer.box, P4_ART.archer.pivot[1] / P4_ART.archer.box],
  binder: [P4_ART.binder.pivot[0] / P4_ART.binder.box, P4_ART.binder.pivot[1] / P4_ART.binder.box],
  regent: [P4_ART.regent.pivot[0] / P4_ART.regent.box, P4_ART.regent.pivot[1] / P4_ART.regent.box],
};
const face = (point: Point) => artDirection(Math.atan2(point.y, point.x));

export function queueDungeonP2Art(scene: Phaser.Scene, assetUrl: (path: string) => string, profile: BossProfileId = 'warden') {
  for (const key of [packTexture, bossTexture]) scene.load.atlas(key,
    assetUrl(`assets/dungeon/p2/${key}.png`), assetUrl(`assets/dungeon/p2/${key}.json`));
  if (profile !== 'warden') {
    const { key } = P4_ART[profile];
    scene.load.atlas(key, assetUrl(`assets/dungeon/p4/${key}.png`), assetUrl(`assets/dungeon/p4/${key}.json`));
  }
}

function artFor(actor: DungeonPackActor) {
  return packArt.get(`${actor.role}/${actor.leader ? 'leader' : 'escort'}-${actor.rarity}`)!;
}

function packFrame(art: PackArt, facing: ArtDirection, pose: PackPose, cue?: PackWindup, detonation = false) {
  const frames = art.directions[facing];
  if (cue?.slot === 'special' && 'activeAffix' in frames && frames.activeAffix && cue.key in frames.activeAffix) {
    const affix = frames.activeAffix[cue.key as keyof typeof frames.activeAffix];
    return pose === 'windup' ? affix.windup : affix.commit;
  }
  if (detonation && 'terminal' in frames && frames.terminal) return frames.terminal.selfDetonated;
  return frames[pose] ?? frames.idle;
}

function near({ x, y, width, height }: Rect, point: Point, xMargin: number, yMargin = xMargin) {
  return point.x >= x - xMargin && point.x <= x + width + xMargin &&
    point.y >= y - yMargin && point.y <= y + height + yMargin;
}

export class DungeonP2View {
  private readonly sprites = new Map<number, VisibleActor>();
  private readonly spritePool: Phaser.GameObjects.Image[] = [];
  private readonly bodyPool: VisibleActor[] = [];
  private readonly seen = new Set<number>();
  private readonly impacts = new Map<number, number>();
  private readonly releases = new Map<number, { tick: number; cue?: PackWindup }>();
  private readonly ended = new Map<number, End>();
  private readonly adds = new Map<number, Add>();
  private readonly threats: DungeonP2ThreatView;
  private readonly hits: DungeonP2HitView;
  private readonly bossVfx = new BossVfxPresentation();
  private readonly bossVfxView: DungeonBossVfxView;
  private hook: Phaser.GameObjects.Image | null = null;
  private readonly props = new Map<string, Phaser.GameObjects.Image>();
  private readonly propsSeen = new Set<string>();
  private lastNail: { point: Point; tick: number } | null = null;
  private tick = 0;
  private batch: Frame['batch'] | null = null;
  private boss: Boss | null = null;

  constructor(private readonly scene: Phaser.Scene, private readonly worldHeight: number) {
    for (const key of [packTexture, bossTexture]) if (!scene.textures.exists(key)) throw Error(`Missing P2 atlas ${key}`);
    this.threats = new DungeonP2ThreatView(scene);
    this.hits = new DungeonP2HitView(scene);
    this.bossVfxView = new DungeonBossVfxView(scene);
  }

  advance(live: DungeonP2Run, frame: Frame, camera: WorldCamera) {
    const { batch, boss } = frame;
    if (batch.tick <= this.tick) return;
    this.tick = batch.tick;
    this.boss = boss;
    this.batch = frame.entry || !batch.playerAlive || boss?.terminal ? null : batch;
    if (frame.entry) {
      this.impacts.clear(); this.releases.clear(); this.ended.clear();
      this.adds.clear();
      this.hits.clear();
      this.bossVfx.reset();
      this.lastNail = null;
      return;
    }
    const pointFor = (id: number) => id === live.player.id ? live.player.point
      : boss?.bossSpawnId === id ? boss.point : this.adds.get(id)?.point ?? live.encounter.actors.get(id)?.point;
    for (const hit of batch.hits) {
      if (hit.damage <= 0) continue;
      const player = hit.target === live.player.id;
      if (!player) this.impacts.set(hit.target, this.tick);
      const point = boss?.adds.find(add => add.id === hit.target)?.point ?? pointFor(hit.target);
      if (!point) continue;
      const path = hit.projectile === null ? undefined
        : batch.paths.find(path => path.family === hit.family && path.projectile === hit.projectile);
      const origin = path?.from ?? batch.areas.find(area => area.family === hit.family)?.origin ?? pointFor(hit.owner);
      this.hits.record(hit.target, this.tick, hit.damage, Math.sign(point.x - (origin?.x ?? point.x)) || 1,
        point, hit.hpAfter === 0, player, camera);
    }
    for (const cue of batch.cues.committed) this.releases.set(cue.actorId, { tick: this.tick, cue });
    for (const add of boss?.adds ?? []) {
      if (add.recoveryUntil === this.tick + DUNGEON_ROLE_ATTACKS.grunt.recovery) {
        this.releases.set(add.id, { tick: this.tick, cue: this.adds.get(add.id)?.windup ?? undefined });
      }
    }
    const end = (id: number, detonation: boolean) => {
      const actor = live.encounter.actors.get(id), add = this.adds.get(id), body = actor ?? add;
      if (!body) return;
      const aim = this.releases.get(id)?.cue?.direction ?? (actor ? live.combat.ai.stateFor(id)?.facing : add?.facing);
      this.ended.set(id, { tick: this.tick, point: body.point, facing: aim ? face(aim) : 'south',
        art: actor ? artFor(actor) : reinforcement, add: !!add, detonation });
    };
    for (const kill of batch.kills) end(kill.target, false);
    for (const removal of batch.selfDetonations) end(removal.target, true);
    this.adds.clear();
    if (boss?.adds) {
      for (let i = 0; i < boss.adds.length; i++) {
        const add = boss.adds[i];
        this.adds.set(add.id, add);
      }
    }
    for (const [id, at] of this.impacts) if (this.tick - at >= hitTicks) this.impacts.delete(id);
    for (const [id, at] of this.releases) if (this.tick - at.tick >= releaseTicks) this.releases.delete(id);
    for (const [id, at] of this.ended) if (this.tick - at.tick >= terminalTicks) this.ended.delete(id);
    this.bossVfx.advance(this.tick, boss, batch);
  }

  advanceDeathPresentation() {
    this.tick += 1;
    this.batch = null;
    for (const [id, at] of this.impacts) if (this.tick - at >= hitTicks) this.impacts.delete(id);
    for (const [id, at] of this.releases) if (this.tick - at.tick >= releaseTicks) this.releases.delete(id);
    for (const [id, at] of this.ended) if (this.tick - at.tick >= terminalTicks) this.ended.delete(id);
    this.bossVfx.advanceDeathClock(this.tick);
  }

  render(live: DungeonP2Run, camera: WorldCamera, queries: WorldQueries, isBehindWall?: (point: Point) => boolean) {
    const inBoss = live.player.zone === 'boss';
    const viewport = camera.visibleRect;
    const seen = this.seen;
    seen.clear();
    this.propsSeen.clear();
    // The Regent transform advances on the encounter's own clock while the simulation tick stands still.
    if (live.frozen) this.boss = live.combat.bossSnapshot() ?? this.boss;
    this.threats.begin();
    this.hook?.setVisible(false);
    if (inBoss) {
      const boss = this.boss;
      if (boss) {
        this.drawBoss(boss, camera, seen, isBehindWall);
        if (!boss.terminal && live.player.hp > 0) this.threats.boss(boss, this.tick, queries, camera);
        for (const add of boss.adds) {
          if (add.windup && near(viewport, add.windup.origin, 320)) this.threats.pack(add.windup, this.tick, live.combat, queries, camera);
          if (!near(viewport, add.point, 84, 140)) continue;
          this.drawPack(add.id, add.point, face(add.windup?.direction ?? add.facing), reinforcement, add.windup,
            this.tick < add.recoveryUntil, true, camera, seen, isBehindWall);
        }
      }
    } else {
      for (const actor of live.encounter.actors.values()) {
        if (actor.hp <= 0 || !near(viewport, actor.point, 320)) continue;
        const state = live.combat.ai.stateFor(actor.id)!;
        const cue = state.windup;
        if (cue && live.player.hp > 0) this.threats.pack(cue, this.tick, live.combat, queries, camera);
        if (!near(viewport, actor.point, 84, 140)) continue;
        this.drawPack(actor.id, actor.point, face(cue?.direction ?? state.facing), artFor(actor), cue,
          state.phase === 'recovery', false, camera, seen, isBehindWall);
      }
    }
    this.bossVfxView.render(this.bossVfx, inBoss ? this.boss : null, this.tick, queries, camera);
    for (const [id, end] of this.ended) if (end.add === inBoss && near(viewport, end.point, 84, 140)) {
      const body = this.body(id, end.point, end.facing, packTexture, packPivot, camera, seen, isBehindWall);
      this.setPack(body, end.art, end.detonation ? 'attack' : 'death', end.add, undefined, end.detonation);
      const remaining = (terminalTicks - this.tick + end.tick) / terminalTicks;
      body.sprite.setAlpha(Math.min(1, remaining * 1.6));
    }
    if (inBoss) this.fadeBehindBodies(live.player.point, camera);
    if (this.batch) this.threats.batch(this.batch, live.player.zone, queries, camera);
    this.threats.finish();
    for (const [id, body] of this.sprites) if (!seen.has(id)) {
      this.sprites.delete(id);
      if (body.sprite.texture.key === packTexture && this.spritePool.length < MAX_SPRITE_POOL) {
        body.sprite.setVisible(false);
        this.spritePool.push(body.sprite);
        this.bodyPool.push(body);
      } else {
        body.sprite.destroy();
      }
    }
    for (const [key, prop] of this.props) if (!this.propsSeen.has(key)) {
      prop.destroy(); this.props.delete(key);
    }
  }

  /** The Player sprite is always on top, so a body standing in front of the Player fades only when its visible torso overlaps the Player. */
  private fadeBehindBodies(player: Point, camera: WorldCamera) {
    const boss = this.boss;
    const bossKey = boss ? (p4Profile(boss) ?? 'warden') : null;
    for (const [id, body] of this.sprites) {
      if (!body.sprite.visible) continue;
      if (boss && id === boss.bossSpawnId && (boss.hp <= 0 || boss.terminal)) continue;
      const box = boss && id === boss.bossSpawnId && bossKey ? BODY_OCCLUSION[bossKey] : BODY_OCCLUSION.add;
      if (occludesPlayer(player, body.point, camera.q, box.halfWidth, box.height)) {
        body.sprite.setAlpha(Math.min(body.sprite.alpha, FADE_ALPHA));
      }
    }
  }

  private body(id: number, point: Point, facing: ArtDirection, texture: string, pivot: readonly number[], camera: WorldCamera, seen: Set<number>,
    isBehindWall?: (point: Point) => boolean) {
    seen.add(id);
    let body = this.sprites.get(id);
    if (!body) {
      let sprite = texture === packTexture ? this.spritePool.pop() : undefined;
      if (sprite) {
        sprite.setOrigin(pivot[0], pivot[1]).setVisible(true);
      } else {
        sprite = this.scene.add.image(point.x, point.y * camera.q, texture).setOrigin(pivot[0], pivot[1]);
      }
      const pooledBody = this.bodyPool.pop();
      if (pooledBody) {
        pooledBody.sprite = sprite;
        pooledBody.point = point;
        pooledBody.facing = facing;
        pooledBody.stride = 0;
        pooledBody.moving = false;
        pooledBody.tick = this.tick;
        body = pooledBody;
      } else {
        body = { sprite, point, facing, stride: 0, moving: false, tick: this.tick };
      }
      this.sprites.set(id, body);
    }
    if (this.tick !== body.tick) {
      const advance = Math.hypot(point.x - body.point.x, point.y - body.point.y);
      body.moving = advance > 1e-6;
      body.stride += advance;
      body.tick = this.tick;
    }
    body.point = point;
    body.facing = facing;
    body.sprite.setPosition(point.x, point.y * camera.q).setAngle(0).setAlpha(1);
    const depth = isBehindWall?.(point)
      ? 195 + 4 * point.y / this.worldHeight
      : 230 + 55 * point.y / this.worldHeight;
    if (body.sprite.depth !== depth) body.sprite.setDepth(depth);
    return body;
  }

  private setPack(body: VisibleActor, art: PackArt, pose: PackPose, add: boolean, cue?: PackWindup, detonation = false) {
    const frame = packFrame(art, body.facing, pose, cue, detonation);
    const scale = add ? reinforcement.reinforcementScale! : 1;
    if (body.sprite.frame.name !== frame) body.sprite.setFrame(frame, true, false);
    body.sprite.setScale(scale).setY(body.sprite.y + art.soleOffset * scale).setAlpha(1);
  }

  private drawPack(id: number, point: Point, facing: ArtDirection, art: PackArt, windup: PackWindup | null,
    recovering: boolean, add: boolean, camera: WorldCamera, seen: Set<number>, isBehindWall?: (point: Point) => boolean) {
    const release = this.releases.get(id);
    const cue = windup ?? release?.cue;
    const body = this.body(id, point, cue ? face(cue.direction) : facing, packTexture, packPivot, camera, seen, isBehindWall);
    const pose = windup ? 'windup' : release ? 'attack' : recovering ? 'recovery' : this.impacts.has(id) ? 'hit' :
      body.moving && Math.floor(body.stride / 9) % 2 === 0 ? 'move' : 'idle';
    this.setPack(body, art, pose, add, cue ?? undefined);
  }

  private drawBoss(boss: Boss, camera: WorldCamera, seen: Set<number>, isBehindWall?: (point: Point) => boolean) {
    const profile = p4Profile(boss);
    if (profile) return this.drawP4Boss(boss, profile, camera, seen, isBehindWall);
    const { point, phase, attack } = boss;
    const dead = boss.hp <= 0 || boss.terminal?.outcome === 'bossDefeated';
    const facing = face(attack?.aim ?? boss.facing);
    const frames = bossFrames[facing];
    const body = this.body(boss.bossSpawnId, point, facing, bossTexture, bossPivot, camera, seen, isBehindWall);
    const frame = dead ? frames.death : attack && (phase === 'windup' || phase === 'active' || phase === 'recovery')
      ? frames.actions[attack.pattern][phase] : this.impacts.has(boss.bossSpawnId) ? frames.hit :
        body.moving && Math.floor(body.stride / 12) % 2 === 0 ? frames.move : frames.idle;
    if (body.sprite.frame.name !== frame) body.sprite.setFrame(frame, true, false);
    const deathElapsed = dead ? Math.max(0, this.tick - (boss.terminal?.tick ?? this.tick)) : 0;
    const deathProgress = Math.min(1, deathElapsed / 66);
    body.sprite
      .setY(body.sprite.y + bossSole + (dead ? 6 * deathProgress : 0))
      .setScale(dead ? 1 + 0.04 * deathProgress : 1, dead ? 1 - 0.08 * deathProgress : 1)
      .setAlpha(dead ? p4Alpha(boss, this.tick, 72) : 1);
    if (dead || attack?.shape.kind !== 'hook') return;
    // A clipped hook can enter recovery on the same tick as its last path segment.
    const head = phase === 'active' ? boss.head : phase === 'recovery' && boss.phaseStart === this.tick
      ? this.batch?.paths.find(path => path.source === 'hook')?.to : null;
    if (!head) return;
    const [x, y] = projectile.tetherBodyOffsetsPx[facing];
    this.threats.tether({ x: point.x + x, y: body.sprite.y + y }, head, camera);
    this.hook ??= this.scene.add.image(0, 0, bossTexture, projectile.frame).setDepth(299)
      .setOrigin(projectile.pivotNormalized[0], projectile.pivotNormalized[1]);
    this.hook.setPosition(head.x, head.y * camera.q).setRotation(Math.atan2(attack.aim.y * camera.q, attack.aim.x)).setVisible(true);
  }

  /** K-B profiles read their pose, marks and clip from the snapshot only; shapes are painted by the threat view. */
  private drawP4Boss(boss: Boss, profile: P4Profile, camera: WorldCamera, seen: Set<number>, isBehindWall?: (point: Point) => boolean) {
    const art = P4_ART[profile];
    if (!this.scene.textures.exists(art.key)) return;
    const facing = face(p4Aim(boss));
    const body = this.body(boss.bossSpawnId, boss.point, facing, art.key, P4_PIVOTS[profile], camera, seen, isBehindWall);
    const moving = body.moving && Math.floor(body.stride / 12) % 2 === 0;
    const frame = p4Frame(boss, { tick: this.tick, facing, moving, hit: this.impacts.has(boss.bossSpawnId) });
    if (body.sprite.frame.name !== frame) body.sprite.setFrame(frame, true, false);
    const dead = boss.hp <= 0 || boss.terminal?.outcome === 'bossDefeated';
    const deathElapsed = dead ? Math.max(0, this.tick - (boss.terminal?.tick ?? this.tick)) : 0;
    const deathProgress = Math.min(1, deathElapsed / 66);
    if (dead) body.sprite.setY(body.sprite.y + 6 * deathProgress);
    body.sprite
      .setScale(dead ? 1 + 0.04 * deathProgress : 1, dead ? 1 - 0.08 * deathProgress : 1)
      .setAlpha(p4Alpha(boss, this.tick, 72));
    if (boss.terminal) return;
    if (boss.archer) {
      const nails = boss.archer.nails;
      if (nails.length) {
        this.lastNail = { point: nails[nails.length - 1].point, tick: this.tick };
        for (const nail of nails) {
          this.prop(`nail:${nail.castId}`, art.key, 'archer/prop/nail/planted', nail.point, NAIL_PROP.pivot, NAIL_PROP.box, 1, 1, camera);
        }
      } else if (this.lastNail && this.tick - this.lastNail.tick < NAIL_PROP.spentTicks) {
        this.prop('nail:spent', art.key, 'archer/prop/nail/spent', this.lastNail.point, NAIL_PROP.pivot, NAIL_PROP.box, 1,
          1 - (this.tick - this.lastNail.tick) / NAIL_PROP.spentTicks, camera);
      }
    }
    for (const mark of boss.binder?.marks ?? []) {
      this.prop(`seal:${mark.seq}`, art.key, 'binder/seal', mark.point, SEAL_DECAL.pivot, SEAL_DECAL.box, SEAL_DECAL.diameterWorldPx / 110, 1, camera);
    }
  }

  private prop(key: string, texture: string, frame: string, point: Point, pivot: readonly number[], box: number, scale: number,
    alpha: number, camera: WorldCamera) {
    this.propsSeen.add(key);
    let image = this.props.get(key);
    if (!image) {
      image = this.scene.add.image(0, 0, texture, frame).setOrigin(pivot[0] / box, pivot[1] / box).setDepth(222);
      this.props.set(key, image);
    }
    image.setPosition(point.x, point.y * camera.q).setScale(scale).setAlpha(alpha);
  }

  get count() { return this.sprites.size; }

  renderHits(playerId: number, player: Phaser.GameObjects.Image, camera: WorldCamera) {
    this.hits.render(this.tick, playerId, player, camera, id => this.sprites.get(id)?.sprite);
  }

  destroy() {
    this.hits.destroy();
    for (const body of this.sprites.values()) body.sprite.destroy();
    for (const sprite of this.spritePool) sprite.destroy();
    this.spritePool.length = 0;
    this.bodyPool.length = 0;
    for (const prop of this.props.values()) prop.destroy();
    this.threats.destroy();
    this.bossVfxView.destroy();
    this.hook?.destroy();
  }
}

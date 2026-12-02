import * as THREE from 'three';
import { ACTOR_TEXTURE, actorFrame } from '../../game/ActorArt';
import {
  PLAYER_WALK_PHASE_PER_PIXEL,
  artDirection,
  type ArtDirection,
} from '../../game/ActorPose';
import { DUNGEON_ROLE_ATTACKS } from '../../game/config/dungeonEncounters';
import type { BossProfileId } from '../../game/dungeon/bossProfile';
import type { Rect, WorldCamera } from '../../game/dungeon/camera';
import type { DungeonPackActor } from '../../game/dungeon/encounters';
import type { Point } from '../../game/dungeon/geometry';
import type { DungeonP2Run } from '../../game/dungeon/p2Run';
import {
  BODY_OCCLUSION,
  NAIL_PROP,
  P4_ART,
  SEAL_DECAL,
  occludesPlayer,
  p4Aim,
  p4Alpha,
  p4Frame,
  p4Profile,
  type P4Profile,
} from '../../game/dungeon/p4BossArt';
import type { PackWindup } from '../../game/dungeon/packAttacks';
import type { WorldDefinition } from '../../game/dungeon/session';
import { turretArtFrame } from '../../game/dungeon/skillCueArt';
import { dungeonPoseFrame } from '../../game/dungeon/skillView';
import {
  pivotNormalized as legacyPackPivot,
  variants as legacyPackVariants,
} from '../../../docs/dungeon-redesign/art/DR-P2-ART-01/bindings-v1.json';
import {
  atlas as bossTexture,
  bodyPivotNormalized as bossPivot,
  projectile as wardenProjectile,
} from '../../../docs/dungeon-redesign/art/DR-P2-ART-02/bindings-v1.json';
import { atlases as hd2dActorAtlases } from '../../../docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json';
import { playerAnim, skillVisualHoldSec } from '../../game/playerAnim';
import { bossAnim } from '../../game/bossAnim';
import type { SkillId } from '../../game/config/dungeonResolution';
import type { DungeonRenderFrame } from '../types';
import type { ThreeCombatFeel } from './ThreeCombatFeel';
import {
  OCCLUDE_FADE_SPEED,
  OCCLUDE_HOLD_SEC,
  OCCLUDE_MIN_ALPHA,
  frameOffsetX3d,
  frameOffsetY3d,
  quantizeFadeBucket,
  stepOcclusionFade,
  type AtlasKey,
  type FadeBucketIndex,
  type LoadedAtlas,
  type OcclusionFadeState,
  type ThreeAtlasRegistry,
} from './ThreeAtlasLoader';
import { SCALE } from './ThreeCameraRig';
import type { ThreeAdapterLayer } from './ThreeDungeonAdapter';
import type { ThreeLightingAndPost } from './ThreeLightingAndPost';

export { OCCLUDE_FADE_SPEED, OCCLUDE_HOLD_SEC, OCCLUDE_MIN_ALPHA, stepOcclusionFade };
export type { OcclusionFadeState };

export const MAX_ACTOR_CARDS = 160;
export const MAX_ACTOR_PROPS = 24;

const MAX_CONTACT_SHADOWS = MAX_ACTOR_CARDS + 4;
const MAX_DIRECTIONAL_PACK_SHADOWS = 12;
const PACK_SHADOW_RADIUS_SQ_2D = (10 / SCALE) * (10 / SCALE);
const CONTACT_SHADOW_Y = 0.015;

function createContactShadowTexture(): THREE.DataTexture {
  const size = 32;
  const data = new Uint8Array(size * size * 4);
  const half = (size - 1) * 0.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x - half) / half;
      const ny = (y - half) / half;
      const r = Math.hypot(nx, ny);
      const alpha = r >= 1 ? 0 : Math.pow(1 - r * r, 1.25) * 0.74;
      const idx = (y * size + x) * 4;
      data[idx] = 4;
      data[idx + 1] = 7;
      data[idx + 2] = 16;
      data[idx + 3] = Math.round(alpha * 255);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const BILLBOARD_TILT_RAD = -0.35;
const HIT_TICKS = 6;
const RELEASE_TICKS = 4;
const TERMINAL_TICKS = 16;
const BOSS_DEATH_TICKS = 72;
const BOSS_DEATH_SETTLE_TICKS = 66;
const CULL_MARGIN_X = 84;
const CULL_MARGIN_Y = 140;

const PLAYER_PIVOT: readonly [number, number] = [0.5, 60 / 96];
const TURRET_PIVOT: readonly [number, number] = [0.5, 56 / 60];
const OCCULT_ACTOR_PIVOTS = {
  player: [0.5, 60 / 96],
  grunt: [0.5, 58 / 80],
  archer: [0.5, 59 / 80],
  volatile: [0.5, 50 / 64],
  bulwark: [0.5, 73 / 96],
  boss: [0.5, 134 / 192],
} as const;

const P4_PIVOTS: Record<P4Profile, readonly [number, number]> = {
  archer: [P4_ART.archer.pivot[0] / P4_ART.archer.box, P4_ART.archer.pivot[1] / P4_ART.archer.box],
  binder: [P4_ART.binder.pivot[0] / P4_ART.binder.box, P4_ART.binder.pivot[1] / P4_ART.binder.box],
  regent: [P4_ART.regent.pivot[0] / P4_ART.regent.box, P4_ART.regent.pivot[1] / P4_ART.regent.box],
};

const NAIL_PIVOT: readonly [number, number] = [
  NAIL_PROP.pivot[0] / NAIL_PROP.box,
  NAIL_PROP.pivot[1] / NAIL_PROP.box,
];
const SEAL_PIVOT: readonly [number, number] = [
  SEAL_DECAL.pivot[0] / SEAL_DECAL.box,
  SEAL_DECAL.pivot[1] / SEAL_DECAL.box,
];

type P2StepFrame = NonNullable<ReturnType<DungeonP2Run['step']>>;
type BossSnapshot = NonNullable<P2StepFrame['boss']>;
type AddSnapshot = BossSnapshot['adds'][number];
type PackArt = (typeof legacyPackVariants)[number] | (typeof hd2dActorAtlases.pack.variants)[number];
type PackPose = 'idle' | 'move' | 'windup' | 'attack' | 'recovery' | 'hit' | 'death';

interface EndedActor {
  readonly tick: number;
  readonly x: number;
  readonly y: number;
  readonly facing: ArtDirection;
  readonly art: PackArt;
  readonly add: boolean;
  readonly detonation: boolean;
}

interface MotionState extends OcclusionFadeState {
  prevX: number;
  prevY: number;
  x: number;
  y: number;
  stride: number;
  moving: boolean;
  tick: number;
}

interface GhostTrail {
  readonly card: ActorCard;
  x: number;
  y: number;
  age: number;
  frame: string;
  sx: number;
  sy: number;
  lean: number;
}

interface ActorCard {
  readonly anchor: THREE.Group;
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.Material>;
  readonly uvAttr: THREE.BufferAttribute;
  readonly baseUvs: Float32Array | null;
  atlasKey: AtlasKey | null;
  frameName: string;
  isHit: boolean;
  fadeBucket: FadeBucketIndex;
  flat: boolean;
}

function packFrameName(
  art: PackArt,
  facing: ArtDirection,
  pose: PackPose,
  cue?: PackWindup,
  detonation = false,
): string {
  const frames = art.directions[facing];
  if (cue?.slot === 'special' && 'activeAffix' in frames && frames.activeAffix && cue.key in frames.activeAffix) {
    const affix = frames.activeAffix[cue.key as keyof typeof frames.activeAffix];
    return pose === 'windup' ? affix.windup : affix.commit;
  }
  if (detonation && 'terminal' in frames && frames.terminal) {
    return frames.terminal.selfDetonated;
  }
  return frames[pose] ?? frames.idle;
}

function facingFromVector(point: Point): ArtDirection {
  return artDirection(Math.atan2(point.y, point.x));
}

/** Prevents rapid 45-degree diagonal flipping when a Boss circles around the Player. */
function stableFacing(prev: ArtDirection | null, vec: Point): ArtDirection {
  const ax = Math.abs(vec.x);
  const ay = Math.abs(vec.y);
  if (ax < 1e-4 && ay < 1e-4) return prev ?? 'south';
  if (prev === 'east' || prev === 'west') {
    if (ay > ax * 1.25) return vec.y >= 0 ? 'south' : 'north';
    return vec.x >= 0 ? 'east' : 'west';
  }
  if (prev === 'north' || prev === 'south') {
    if (ax > ay * 1.25) return vec.x >= 0 ? 'east' : 'west';
    return vec.y >= 0 ? 'south' : 'north';
  }
  return facingFromVector(vec);
}

function isNearViewport(view: Rect, point: Point, xMargin: number, yMargin: number): boolean {
  return (
    point.x >= view.x - xMargin &&
    point.x <= view.x + view.width + xMargin &&
    point.y >= view.y - yMargin &&
    point.y <= view.y + view.height + yMargin
  );
}

/**
 * Renders Player, Pack enemies, Adds, 4 Bosses, and Boss props as 3D billboard cards
 * with silhouette shadow casting, occlusion fade, and hit feedback.
 */
export class ThreeActorLayer implements ThreeAdapterLayer {
  private readonly group = new THREE.Group();
  private readonly atlases: ThreeAtlasRegistry;
  private readonly useCustomDepth: boolean;
  private readonly bossProfile: BossProfileId;
  private readonly playerAtlasKey: AtlasKey;
  private readonly turretAtlasKey: AtlasKey;
  private readonly packAtlasKey: AtlasKey;
  private readonly packPivot: readonly number[];
  private readonly packArtById: ReadonlyMap<string, PackArt>;
  private readonly reinforcementArt: PackArt;
  private readonly worldActors: WorldDefinition['packAnchors'][number]['members'];
  private readonly previewStates: OcclusionFadeState[];

  private readonly playerCard: ActorCard;
  private readonly turretCard: ActorCard;
  private readonly bossCard: ActorCard;
  private readonly bossBackCard: ActorCard;
  private readonly bossBackCard2: ActorCard;
  private readonly bossBackMat: THREE.MeshStandardMaterial;
  private readonly hookCard: ActorCard;
  private readonly actorPool: ActorCard[] = [];
  private readonly propPool: ActorCard[] = [];
  private readonly contactShadowTex: THREE.DataTexture;
  private readonly contactShadowMat: THREE.MeshBasicMaterial;
  private readonly contactShadowMesh: THREE.InstancedMesh;
  private readonly contactShadowDummy = new THREE.Object3D();
  private contactShadowCount = 0;
  private directionalPackShadowCount = 0;

  private readonly motionStates = new Map<number, MotionState>();
  private readonly motionPool: MotionState[] = [];
  private readonly seenMotionIds = new Set<number>();

  private readonly impacts = new Map<number, number>();
  private readonly releases = new Map<number, { tick: number; cue?: PackWindup }>();
  private readonly ended = new Map<number, EndedActor>();
  private readonly adds = new Map<number, AddSnapshot>();

  private tick = 0;
  private playerStride = 0;
  private readonly feel: ThreeCombatFeel | undefined;
  private animClock = 0;
  private heldPose: {
    id: SkillId;
    cast: number;
    angle: number;
    stage: 'prepare' | 'commit' | 'recover' | 'channel';
    t: number;
    maxT: number;
  } | null = null;
  private dashT = -1;
  private dashWasActive = false;
  private ghostClock = 0;
  private readonly ghosts: GhostTrail[] = [];
  private playerImpactTick = -Infinity;
  private boss: BossSnapshot | null = null;
  private prevBossX = Number.NaN;
  private prevBossY = Number.NaN;
  private lastBossFacing: ArtDirection | null = null;
  private bossMovingHoldSec = 0;
  private bossStride = 0;
  private lastBossMotionStride = 0;
  private batch: P2StepFrame['batch'] | null = null;
  private lastNail: { x: number; y: number; tick: number } | null = null;
  private activePoolCount = 0;
  private activePropCount = 0;
  private renderAlpha = 1;
  private disposed = false;

  constructor(
    scene: THREE.Scene,
    atlases: ThreeAtlasRegistry,
    world: WorldDefinition,
    bossProfile: BossProfileId,
    backend: 'webgpu' | 'webgl2',
    feel?: ThreeCombatFeel,
  ) {
    this.feel = feel;
    this.atlases = atlases;
    this.bossProfile = bossProfile;
    this.useCustomDepth = backend === 'webgl2';
    this.worldActors = world.packAnchors.flatMap(anchor => anchor.members);
    this.previewStates = this.worldActors.map(() => ({ fadeAlpha: 1.0, occludedHoldSec: 0 }));

    this.playerAtlasKey = atlases.get('player-hd2d') ? 'player-hd2d' : ACTOR_TEXTURE;
    this.turretAtlasKey = atlases.get('player-hd2d') ? 'player-hd2d' : 'dungeon-p3-skills';
    this.packAtlasKey = atlases.get('pack-actors-hd2d') ? 'pack-actors-hd2d' : 'pack-actors-v1';

    if (this.packAtlasKey === 'pack-actors-hd2d') {
      this.packPivot = hd2dActorAtlases.pack.pivotNormalized;
      this.packArtById = new Map<string, PackArt>(
        hd2dActorAtlases.pack.variants.map(variant => [variant.id, variant]),
      );
    } else {
      this.packPivot = legacyPackPivot;
      this.packArtById = new Map<string, PackArt>(
        legacyPackVariants.map(variant => [variant.id, variant]),
      );
    }
    this.reinforcementArt = this.packArtById.get('grunt/escort-white')!;

    const playerAtlas = atlases.require(this.playerAtlasKey);
    const turretAtlas = atlases.require(this.turretAtlasKey);
    const packAtlas = atlases.require(this.packAtlasKey);
    const bossAtlasKey: AtlasKey =
      bossProfile === 'warden' ? (bossTexture as AtlasKey) : (P4_ART[bossProfile].key as AtlasKey);
    const bossAtlas = atlases.require(bossAtlasKey);

    this.playerCard = this.createCard(playerAtlas, true, true);
    this.turretCard = this.createCard(turretAtlas, true, true);
    // Boss card uses a 24x24 subdivided mesh so displacementMap extrudes real 3D bas-relief geometry!
    this.bossCard = this.createCard(bossAtlas, true, true, 24);
    this.hookCard = this.createCard(bossAtlas, false, false);

    for (let i = 0; i < MAX_ACTOR_CARDS; i++) {
      this.actorPool.push(this.createCard(packAtlas, false, false));
    }
    for (let i = 0; i < MAX_ACTOR_PROPS; i++) {
      this.propPool.push(this.createCard(bossAtlas, false, false));
    }
    for (let i = 0; i < 4; i++) {
      this.ghosts.push({
        card: this.createCard(playerAtlas, false, false),
        x: 0,
        y: 0,
        age: Infinity,
        frame: '',
        sx: 1,
        sy: 1,
        lean: 0,
      });
    }

    this.bossBackCard = this.createCard(bossAtlas, false, false, 1);
    this.bossBackCard2 = this.createCard(bossAtlas, false, false, 1);
    this.bossBackMat = new THREE.MeshStandardMaterial({
      map: bossAtlas.texture,
      color: 0x1a172b,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0.15,
    });
    this.bossBackCard.mesh.material = this.bossBackMat;
    this.bossBackCard2.mesh.material = this.bossBackMat;

    this.contactShadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    shadowGeo.rotateX(-Math.PI / 2);
    this.contactShadowMat = new THREE.MeshBasicMaterial({
      map: this.contactShadowTex,
      transparent: true,
      depthWrite: false,
    });
    this.contactShadowMesh = new THREE.InstancedMesh(
      shadowGeo,
      this.contactShadowMat,
      MAX_CONTACT_SHADOWS,
    );
    this.contactShadowMesh.frustumCulled = false;
    this.contactShadowMesh.renderOrder = 1;
    this.contactShadowMesh.count = 0;
    this.group.add(this.contactShadowMesh);

    scene.add(this.group);
  }

  get visibleCount(): number {
    return this.activePoolCount + (this.bossCard.anchor.visible ? 1 : 0);
  }

  private artForPackActor(actor: Pick<DungeonPackActor, 'role' | 'leader' | 'rarity'>): PackArt {
    return this.packArtById.get(`${actor.role}/${actor.leader ? 'leader' : 'escort'}-${actor.rarity}`)!;
  }

  private createCard(
    defaultAtlas: LoadedAtlas,
    castShadow: boolean,
    receiveShadow: boolean,
    segments = 1,
  ): ActorCard {
    const geometry = new THREE.PlaneGeometry(1, 1, segments, segments);
    const uvAttr = geometry.attributes.uv as THREE.BufferAttribute;
    uvAttr.setUsage(THREE.DynamicDrawUsage);
    const baseUvs = segments > 1 ? new Float32Array(uvAttr.array as Float32Array) : null;

    const mesh = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(
      geometry,
      defaultAtlas.materials.normalBuckets[0],
    );
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    if (this.useCustomDepth && castShadow) {
      mesh.customDepthMaterial = defaultAtlas.materials.depth;
    }

    const anchor = new THREE.Group();
    anchor.visible = false;
    anchor.rotation.x = BILLBOARD_TILT_RAD;
    anchor.add(mesh);
    this.group.add(anchor);

    return {
      anchor,
      mesh,
      uvAttr,
      baseUvs,
      atlasKey: defaultAtlas.key,
      frameName: '',
      isHit: false,
      fadeBucket: 0,
      flat: false,
    };
  }

  private applyCard(
    card: ActorCard,
    atlas: LoadedAtlas,
    frameName: string,
    pivotX: number,
    pivotY: number,
    scaleX: number,
    scaleY: number,
    isHit: boolean,
    alpha: number,
    flat = false,
  ): boolean {
    const entry = atlas.getFrame(frameName);
    if (!entry) return false;

    if (card.atlasKey !== atlas.key || card.frameName !== frameName) {
      const uv = card.uvAttr.array as Float32Array;
      if (card.baseUvs) {
        const base = card.baseUvs;
        const u0 = entry.u0;
        const du = entry.u1 - entry.u0;
        const v0 = entry.v0;
        const dv = entry.v1 - entry.v0;
        for (let i = 0; i < uv.length; i += 2) {
          uv[i] = u0 + base[i] * du;
          uv[i + 1] = v0 + base[i + 1] * dv;
        }
      } else {
        uv[0] = entry.u0;
        uv[1] = entry.v1;
        uv[2] = entry.u1;
        uv[3] = entry.v1;
        uv[4] = entry.u0;
        uv[5] = entry.v0;
        uv[6] = entry.u1;
        uv[7] = entry.v0;
      }
      card.uvAttr.needsUpdate = true;
      card.frameName = frameName;
    }

    const flatChanged = card.flat !== flat;
    if (flatChanged) {
      card.flat = flat;
      card.anchor.rotation.x = flat ? -Math.PI / 2 : BILLBOARD_TILT_RAD;
      card.mesh.castShadow = !flat;
      card.mesh.receiveShadow = !flat;
    }

    const fadeBucket = quantizeFadeBucket(alpha);
    const atlasChanged = card.atlasKey !== atlas.key;
    if (atlasChanged || card.isHit !== isHit || card.fadeBucket !== fadeBucket) {
      const buckets = isHit ? atlas.materials.hitBuckets : atlas.materials.normalBuckets;
      card.mesh.material = buckets[fadeBucket];
      card.atlasKey = atlas.key;
      card.isHit = isHit;
      card.fadeBucket = fadeBucket;
    }
    if (atlasChanged || flatChanged) {
      card.mesh.customDepthMaterial =
        this.useCustomDepth && !flat ? atlas.materials.depth : undefined;
    }

    card.mesh.position.set(
      frameOffsetX3d(entry, pivotX, scaleX),
      frameOffsetY3d(entry, pivotY, scaleY),
      0,
    );
    card.mesh.scale.set(entry.width3d * scaleX, entry.height3d * scaleY, 1);
    return true;
  }

  private updateMotion(id: number, point: Point): MotionState {
    this.seenMotionIds.add(id);
    let state = this.motionStates.get(id);
    if (!state) {
      state = this.motionPool.pop() ?? {
        prevX: point.x,
        prevY: point.y,
        x: point.x,
        y: point.y,
        stride: 0,
        moving: false,
        tick: this.tick,
        fadeAlpha: 1.0,
        occludedHoldSec: 0,
      };
      state.prevX = point.x;
      state.prevY = point.y;
      state.x = point.x;
      state.y = point.y;
      state.stride = 0;
      state.moving = false;
      state.tick = this.tick;
      state.fadeAlpha = 1.0;
      state.occludedHoldSec = 0;
      this.motionStates.set(id, state);
      return state;
    }

    if (this.tick !== state.tick) {
      const dist = Math.hypot(point.x - state.x, point.y - state.y);
      // Snap previous position across large teleports/dashes so billboards never smear
      if (dist > 96) {
        state.prevX = point.x;
        state.prevY = point.y;
      } else {
        state.prevX = state.x;
        state.prevY = state.y;
      }
      state.moving = dist > 1e-6;
      state.stride += dist;
      state.x = point.x;
      state.y = point.y;
      state.tick = this.tick;
    }
    return state;
  }

  advancePlayerWalk(distance: number): void {
    this.playerStride += distance * PLAYER_WALK_PHASE_PER_PIXEL;
  }

  advanceP2(live: DungeonP2Run, frame: P2StepFrame, _camera: WorldCamera): void {
    const { batch, boss } = frame;
    if (batch.tick <= this.tick) return;
    const prevBoss = this.boss;
    this.tick = batch.tick;
    this.boss = boss;
    if (boss) {
      if (
        frame.entry ||
        !prevBoss ||
        prevBoss.bossSpawnId !== boss.bossSpawnId ||
        Math.hypot(boss.point.x - prevBoss.point.x, boss.point.y - prevBoss.point.y) > 96
      ) {
        this.prevBossX = boss.point.x;
        this.prevBossY = boss.point.y;
      } else {
        this.prevBossX = prevBoss.point.x;
        this.prevBossY = prevBoss.point.y;
      }
    } else {
      this.prevBossX = Number.NaN;
      this.prevBossY = Number.NaN;
    }
    this.batch = frame.entry || !batch.playerAlive || boss?.terminal ? null : batch;

    if (frame.entry) {
      this.impacts.clear();
      this.releases.clear();
      this.ended.clear();
      this.adds.clear();
      this.lastNail = null;
      this.playerImpactTick = -Infinity;
      return;
    }

    for (let i = 0; i < batch.hits.length; i++) {
      const hit = batch.hits[i];
      if (hit.damage <= 0) continue;
      if (hit.target === live.player.id) {
        this.playerImpactTick = this.tick;
      } else {
        this.impacts.set(hit.target, this.tick);
      }
    }

    for (let i = 0; i < batch.cues.committed.length; i++) {
      const cue = batch.cues.committed[i];
      this.releases.set(cue.actorId, { tick: this.tick, cue });
    }

    if (boss?.adds) {
      for (let i = 0; i < boss.adds.length; i++) {
        const add = boss.adds[i];
        if (add.recoveryUntil === this.tick + DUNGEON_ROLE_ATTACKS.grunt.recovery) {
          this.releases.set(add.id, { tick: this.tick, cue: this.adds.get(add.id)?.windup ?? undefined });
        }
      }
    }

    const recordEnded = (id: number, detonation: boolean) => {
      const actor = live.encounter.actors.get(id);
      const add = this.adds.get(id);
      const body = actor ?? add;
      if (!body) return;
      const aim =
        this.releases.get(id)?.cue?.direction ??
        (actor ? live.combat.ai.stateFor(id)?.facing : add?.facing);
      this.ended.set(id, {
        tick: this.tick,
        x: body.point.x,
        y: body.point.y,
        facing: aim ? facingFromVector(aim) : 'south',
        art: actor ? this.artForPackActor(actor) : this.reinforcementArt,
        add: !!add,
        detonation,
      });
    };

    for (let i = 0; i < batch.kills.length; i++) {
      recordEnded(batch.kills[i].target, false);
    }
    for (let i = 0; i < batch.selfDetonations.length; i++) {
      recordEnded(batch.selfDetonations[i].target, true);
    }

    this.adds.clear();
    if (boss?.adds) {
      for (let i = 0; i < boss.adds.length; i++) {
        const add = boss.adds[i];
        this.adds.set(add.id, add);
      }
    }

    for (const [id, at] of this.impacts) {
      if (this.tick - at >= HIT_TICKS) this.impacts.delete(id);
    }
    for (const [id, entry] of this.releases) {
      if (this.tick - entry.tick >= RELEASE_TICKS) this.releases.delete(id);
    }
    for (const [id, entry] of this.ended) {
      if (this.tick - entry.tick >= TERMINAL_TICKS) this.ended.delete(id);
    }
  }

  advanceDeathHold(): void {
    this.tick += 1;
    this.batch = null;
    for (const [id, at] of this.impacts) {
      if (this.tick - at >= HIT_TICKS) this.impacts.delete(id);
    }
    for (const [id, entry] of this.releases) {
      if (this.tick - entry.tick >= RELEASE_TICKS) this.releases.delete(id);
    }
    for (const [id, entry] of this.ended) {
      if (this.tick - entry.tick >= TERMINAL_TICKS) this.ended.delete(id);
    }
  }

  private pushContactShadow(worldX: number, worldY: number, radiusX: number, radiusZ: number): void {
    if (this.contactShadowCount >= MAX_CONTACT_SHADOWS) return;
    this.contactShadowDummy.position.set(worldX * SCALE, CONTACT_SHADOW_Y, worldY * SCALE);
    this.contactShadowDummy.rotation.set(0, 0, 0);
    this.contactShadowDummy.scale.set(radiusX, 1, radiusZ);
    this.contactShadowDummy.updateMatrix();
    this.contactShadowMesh.setMatrixAt(this.contactShadowCount++, this.contactShadowDummy.matrix);
  }

  render(frame: DungeonRenderFrame, lighting?: ThreeLightingAndPost): void {
    if (this.disposed) return;

    const dtSec = Math.max(0, Math.min(0.05, frame.deltaMs / 1000));
    this.renderAlpha = frame.renderAlpha ?? 1;
    this.contactShadowCount = 0;
    this.directionalPackShadowCount = 0;

    this.renderPlayer(frame, dtSec);
    this.renderTurret(frame);

    this.seenMotionIds.clear();
    this.activePoolCount = 0;
    this.activePropCount = 0;
    this.bossCard.anchor.visible = false;
    this.bossBackCard.anchor.visible = false;
    this.bossBackCard2.anchor.visible = false;
    this.hookCard.anchor.visible = false;

    const live = frame.live;
    if (live) {
      this.renderLiveCombat(frame, live, dtSec, lighting);
    } else {
      this.renderStaticPreview(frame, dtSec);
      if (lighting) {
        lighting.setBossLight(null, this.bossProfile, false);
      }
    }

    for (let i = this.activePoolCount; i < this.actorPool.length; i++) {
      const card = this.actorPool[i];
      card.anchor.visible = false;
      card.mesh.castShadow = false;
    }
    for (let i = this.activePropCount; i < this.propPool.length; i++) {
      this.propPool[i].anchor.visible = false;
    }

    this.contactShadowMesh.count = this.contactShadowCount;
    if (this.contactShadowCount > 0) {
      this.contactShadowMesh.instanceMatrix.needsUpdate = true;
    }

    for (const [id, state] of this.motionStates) {
      if (!this.seenMotionIds.has(id)) {
        this.motionStates.delete(id);
        this.motionPool.push(state);
      }
    }
  }

  private renderPlayer(frame: DungeonRenderFrame, dtSec: number): void {
    const pose = frame.skillFrame?.pose;
    const frozen = this.feel?.frozen ?? false;
    const animDt = frozen ? 0 : dtSec;
    this.animClock += animDt;

    const dashActive = frame.live?.combat.actions.snapshot().dashActive ?? false;
    if (dashActive && !this.dashWasActive) {
      this.dashT = 0;
      this.ghostClock = 0;
      this.heldPose = null;
    } else if (this.dashT >= 0) {
      this.dashT += dtSec;
      if (!dashActive && this.dashT > 0.15) this.dashT = -1;
    }
    this.dashWasActive = dashActive;

    // Render-only visual pose latch: ensures fast casts (A1/A2/A7) play out their full silhouette
    if (pose) {
      if (!this.heldPose || this.heldPose.cast !== pose.cast || this.heldPose.id !== pose.id) {
        this.heldPose = {
          id: pose.id,
          cast: pose.cast,
          angle: pose.angle,
          stage: pose.stage,
          t: 0,
          maxT: skillVisualHoldSec(pose.id),
        };
      } else {
        this.heldPose.angle = pose.angle;
        this.heldPose.stage = pose.stage;
        this.heldPose.t += animDt;
      }
    } else if (this.heldPose) {
      this.heldPose.t += animDt;
      if (this.heldPose.id === 'A4' || this.heldPose.t >= this.heldPose.maxT) {
        this.heldPose = null;
      }
    }

    const activePose = this.heldPose;
    const isHit = this.tick - this.playerImpactTick < HIT_TICKS;
    const facingAngle = activePose ? activePose.angle : frame.angle;
    const anim = playerAnim({
      clock: this.animClock,
      stride: this.playerStride,
      moving: frame.moving,
      angle: facingAngle,
      skillId: activePose ? activePose.id : null,
      cast: activePose ? activePose.cast : 0,
      stage: activePose ? activePose.stage : null,
      castT: activePose ? activePose.t : 0,
      dashT: this.dashT,
      hit: isHit,
    });

    const atlasKey: AtlasKey =
      this.playerAtlasKey === 'player-hd2d' ? 'player-hd2d' : ACTOR_TEXTURE;
    const atlas = this.atlases.require(atlasKey);
    let frameName: string;
    if (anim.frame) {
      const candidate = actorFrame('player', facingAngle, anim.frame);
      if (atlas.getFrame(candidate)) {
        frameName = candidate;
      } else {
        frameName = pose
          ? dungeonPoseFrame(pose).frame
          : actorFrame('player', facingAngle, anim.fallback ?? 'idle');
      }
    } else if (pose) {
      frameName = dungeonPoseFrame(pose).frame;
    } else {
      frameName = actorFrame('player', facingAngle, 'idle');
    }
    const bobY = anim.bob * SCALE;

    // Dash afterimages: spawn immediately on dash start + every 0.025s, fade over 0.28s.
    if (this.dashT >= 0 && this.dashT < 0.22) {
      this.ghostClock += dtSec;
      if (this.dashT === 0 || this.ghostClock >= 0.025) {
        this.ghostClock = 0;
        let slot = this.ghosts[0];
        for (let i = 1; i < this.ghosts.length; i++) {
          if (this.ghosts[i].age > slot.age) slot = this.ghosts[i];
        }
        slot.x = frame.player.x;
        slot.y = frame.player.y;
        slot.age = 0;
        slot.frame = frameName;
        slot.sx = anim.sx;
        slot.sy = anim.sy;
        slot.lean = anim.lean;
      }
    }
    for (let i = 0; i < this.ghosts.length; i++) {
      const ghost = this.ghosts[i];
      ghost.age += dtSec;
      const fade = 1 - ghost.age / 0.28;
      if (fade <= 0.05) {
        ghost.card.anchor.visible = false;
        continue;
      }
      ghost.card.anchor.position.set(ghost.x * SCALE, 0.02, ghost.y * SCALE);
      ghost.card.anchor.rotation.z = ghost.lean;
      ghost.card.anchor.visible = this.applyCard(
        ghost.card,
        atlas,
        ghost.frame,
        PLAYER_PIVOT[0],
        PLAYER_PIVOT[1],
        ghost.sx,
        ghost.sy,
        true,
        fade * 0.72,
        false,
      );
    }

    this.playerCard.anchor.position.set(frame.player.x * SCALE, bobY, frame.player.y * SCALE);
    this.playerCard.anchor.rotation.z = anim.lean;
    this.playerCard.anchor.visible = this.applyCard(
      this.playerCard,
      atlas,
      frameName,
      PLAYER_PIVOT[0],
      PLAYER_PIVOT[1],
      anim.sx,
      anim.sy,
      isHit,
      1.0,
      false,
    );
    if (this.playerCard.anchor.visible) {
      this.pushContactShadow(frame.player.x, frame.player.y, 1.35, 0.9);
    }
  }


  private renderTurret(frame: DungeonRenderFrame): void {
    const totem = frame.skillFrame?.sources.totem;
    if (!totem) {
      this.turretCard.anchor.visible = false;
      return;
    }

    const atlas = this.atlases.require(this.turretAtlasKey);
    const frameName = totem.direction
      ? turretArtFrame(Math.atan2(totem.direction.y, totem.direction.x))
      : 'turret/0';

    let posX = totem.center.x;
    let posZ = totem.center.y;
    let dropY = 0;

    const vfx = frame.skillFrame?.p2Vfx;
    if (vfx?.totem && vfx.totem.cast === totem.cast) {
      const tDrop = Math.max(0, 1 - (vfx.tick - vfx.totem.start) / 8);
      dropY = 34 * tDrop * tDrop * SCALE;
      for (let i = 0; i < vfx.effects.length; i++) {
        const active = vfx.effects[i];
        if (active.effect.kind === 'turretShot' && active.effect.cast === totem.cast) {
          const kick = 4 * (1 - active.age) ** 2;
          posX -= active.effect.direction.x * kick;
          posZ -= active.effect.direction.y * kick;
          break;
        }
      }
    }

    this.turretCard.anchor.position.set(posX * SCALE, dropY, posZ * SCALE);
    this.turretCard.anchor.visible = this.applyCard(
      this.turretCard,
      atlas,
      frameName,
      TURRET_PIVOT[0],
      TURRET_PIVOT[1],
      1,
      1,
      false,
      1.0,
      false,
    );
    if (this.turretCard.anchor.visible) {
      this.pushContactShadow(posX, posZ, 1.0, 0.7);
    }
  }

  private renderStaticPreview(frame: DungeonRenderFrame, dtSec: number): void {
    const viewport = frame.camera.visibleRect;
    const useLegacyOccult =
      this.packAtlasKey !== 'pack-actors-hd2d' && this.atlases.get(ACTOR_TEXTURE) !== undefined;
    const atlas = useLegacyOccult
      ? this.atlases.require(ACTOR_TEXTURE)
      : this.atlases.require(this.packAtlasKey);

    for (let i = 0; i < this.worldActors.length; i++) {
      const m = this.worldActors[i];
      if (!isNearViewport(viewport, m, CULL_MARGIN_X, CULL_MARGIN_Y)) continue;
      if (this.activePoolCount >= this.actorPool.length) break;

      const card = this.actorPool[this.activePoolCount++];
      const occluded = occludesPlayer(
        frame.player,
        m,
        0.75,
        BODY_OCCLUSION.add.halfWidth,
        BODY_OCCLUSION.add.height,
      );
      const previewState = this.previewStates[i];
      stepOcclusionFade(
        previewState.fadeAlpha,
        previewState.occludedHoldSec,
        occluded,
        dtSec,
        previewState,
      );

      let frameName: string;
      let pivot: readonly number[];
      if (useLegacyOccult) {
        frameName = actorFrame(m.role, Math.PI / 2, 'idle');
        pivot = OCCULT_ACTOR_PIVOTS[m.role];
      } else {
        frameName = packFrameName(this.artForPackActor(m), 'south', 'idle');
        pivot = this.packPivot;
      }

      card.anchor.position.set(m.x * SCALE, 0, m.y * SCALE);
      card.anchor.visible = this.applyCard(
        card,
        atlas,
        frameName,
        pivot[0],
        pivot[1],
        1,
        1,
        false,
        previewState.fadeAlpha,
        false,
      );
    }
  }

  private renderLiveCombat(
    frame: DungeonRenderFrame,
    live: DungeonP2Run,
    dtSec: number,
    lighting?: ThreeLightingAndPost,
  ): void {
    const viewport = frame.camera.visibleRect;
    const inBoss = live.player.zone === 'boss';
    if (live.frozen) {
      this.boss = live.combat.bossSnapshot() ?? this.boss;
    }

    const packAtlas = this.atlases.require(this.packAtlasKey);

    if (inBoss) {
      const boss = this.boss;
      if (boss) {
        this.renderBoss(frame, boss, dtSec);
        for (let i = 0; i < boss.adds.length; i++) {
          const add = boss.adds[i];
          if (!isNearViewport(viewport, add.point, CULL_MARGIN_X, CULL_MARGIN_Y)) continue;
          const facing = facingFromVector(add.windup?.direction ?? add.facing);
          this.renderPackCard(
            frame.player,
            packAtlas,
            add.id,
            add.point,
            facing,
            this.reinforcementArt,
            add.windup,
            this.tick < add.recoveryUntil,
            true,
            dtSec,
          );
        }
      }
    } else {
      for (const actor of live.encounter.actors.values()) {
        if (actor.hp <= 0 || !isNearViewport(viewport, actor.point, CULL_MARGIN_X, CULL_MARGIN_Y)) {
          continue;
        }
        const state = live.combat.ai.peekState(actor.id);
        if (!state) continue;
        const cue = state.windup;
        const facing = facingFromVector(cue?.direction ?? state.facing);
        this.renderPackCard(
          frame.player,
          packAtlas,
          actor.id,
          actor.point,
          facing,
          this.artForPackActor(actor),
          cue,
          state.phase === 'recovery',
          false,
          dtSec,
        );
      }
    }

    for (const [, end] of this.ended) {
      if (end.add !== inBoss) continue;
      if (!isNearViewport(viewport, end, CULL_MARGIN_X, CULL_MARGIN_Y)) continue;
      if (this.activePoolCount >= this.actorPool.length) break;

      const remaining = (TERMINAL_TICKS - this.tick + end.tick) / TERMINAL_TICKS;
      const alpha = Math.min(1, remaining * 1.6);
      if (alpha <= 0.02) continue;

      const card = this.actorPool[this.activePoolCount++];
      const scale = end.add ? (this.reinforcementArt.reinforcementScale ?? 1) : 1;
      const frameName = packFrameName(
        end.art,
        end.facing,
        end.detonation ? 'attack' : 'death',
        undefined,
        end.detonation,
      );
      card.anchor.position.set(end.x * SCALE, 0, end.y * SCALE);
      card.anchor.visible = this.applyCard(
        card,
        packAtlas,
        frameName,
        this.packPivot[0],
        this.packPivot[1],
        scale,
        scale,
        false,
        alpha,
        false,
      );
    }

    if (lighting) {
      const boss = this.boss;
      const bossAlive = inBoss && boss !== null && !boss.terminal && boss.hp > 0;
      const activeProfile: BossProfileId = boss ? (p4Profile(boss) ?? 'warden') : this.bossProfile;
      lighting.setBossLight(bossAlive ? boss.point : null, activeProfile, bossAlive);
    }
  }

  private renderPackCard(
    playerPos: Point,
    atlas: LoadedAtlas,
    id: number,
    point: Point,
    facing: ArtDirection,
    art: PackArt,
    windup: PackWindup | null,
    recovering: boolean,
    isAdd: boolean,
    dtSec: number,
  ): void {
    if (this.activePoolCount >= this.actorPool.length) return;

    const release = this.releases.get(id);
    const cue = windup ?? release?.cue;
    const finalFacing = cue ? facingFromVector(cue.direction) : facing;
    const motion = this.updateMotion(id, point);
    const isHit = this.impacts.has(id);
    const pose: PackPose = windup
      ? 'windup'
      : release
        ? 'attack'
        : recovering
          ? 'recovery'
          : isHit
            ? 'hit'
            : motion.moving && Math.floor(motion.stride / 14) % 2 === 0
              ? 'move'
              : 'idle';

    const rx = motion.prevX + (motion.x - motion.prevX) * this.renderAlpha;
    const ry = motion.prevY + (motion.y - motion.prevY) * this.renderAlpha;
    const idleBreath = pose === 'idle' ? 1 + 0.015 * (0.5 + 0.5 * Math.sin(this.animClock * 3.4 + id)) : 1;

    const frameName = packFrameName(art, finalFacing, pose, cue ?? undefined, false);
    const scale = isAdd ? (this.reinforcementArt.reinforcementScale ?? 1) : 1;
    const occluded = occludesPlayer(
      playerPos,
      point,
      0.75,
      BODY_OCCLUSION.add.halfWidth,
      BODY_OCCLUSION.add.height,
    );
    stepOcclusionFade(motion.fadeAlpha, motion.occludedHoldSec, occluded, dtSec, motion);

    const card = this.actorPool[this.activePoolCount++];
    const dx = rx - playerPos.x;
    const dy = ry - playerPos.y;
    const nearPlayer =
      dx * dx + dy * dy <= PACK_SHADOW_RADIUS_SQ_2D &&
      this.directionalPackShadowCount < MAX_DIRECTIONAL_PACK_SHADOWS;
    if (nearPlayer) {
      this.directionalPackShadowCount++;
    }
    card.mesh.castShadow = nearPlayer;
    if (this.useCustomDepth) {
      card.mesh.customDepthMaterial = nearPlayer ? atlas.materials.depth : undefined;
    }

    card.anchor.position.set(rx * SCALE, 0, ry * SCALE);
    card.anchor.visible = this.applyCard(
      card,
      atlas,
      frameName,
      this.packPivot[0],
      this.packPivot[1],
      scale,
      scale * idleBreath,
      isHit,
      motion.fadeAlpha,
      false,
    );
    if (card.anchor.visible) {
      this.pushContactShadow(rx, ry, 1.3 * scale, 0.85 * scale);
    }
  }

  private applyBossBackShell(
    atlas: LoadedAtlas,
    frameName: string,
    pivotX: number,
    pivotY: number,
    scaleX: number,
    scaleY: number,
    lean: number,
    alpha: number,
    rx: number,
    ry: number,
    bobY: number,
  ): void {
    const entry = atlas.getFrame(frameName);
    if (!entry) {
      this.bossBackCard.anchor.visible = false;
      this.bossBackCard2.anchor.visible = false;
      return;
    }
    if (this.bossBackMat.map !== atlas.texture) {
      this.bossBackMat.map = atlas.texture;
      this.bossBackMat.needsUpdate = true;
    }
    const transparent = alpha < 0.99;
    this.bossBackMat.transparent = transparent;
    this.bossBackMat.opacity = alpha;
    this.bossBackMat.depthWrite = !transparent;

    const placeSlice = (card: ActorCard, zOffset: number, scaleMul: number) => {
      if (card.atlasKey !== atlas.key || card.frameName !== frameName) {
        const uv = card.uvAttr.array as Float32Array;
        uv[0] = entry.u0;
        uv[1] = entry.v1;
        uv[2] = entry.u1;
        uv[3] = entry.v1;
        uv[4] = entry.u0;
        uv[5] = entry.v0;
        uv[6] = entry.u1;
        uv[7] = entry.v0;
        card.uvAttr.needsUpdate = true;
        card.atlasKey = atlas.key;
        card.frameName = frameName;
      }
      card.anchor.position.set(rx * SCALE, bobY, ry * SCALE + zOffset);
      card.anchor.rotation.z = lean;
      card.mesh.position.set(
        frameOffsetX3d(entry, pivotX, scaleX * scaleMul),
        frameOffsetY3d(entry, pivotY, scaleY * scaleMul),
        0,
      );
      card.mesh.scale.set(entry.width3d * scaleX * scaleMul, entry.height3d * scaleY * scaleMul, 1);
      card.anchor.visible = true;
    };

    // 2-slice stepped dark-obsidian extrusion behind the displaced relief mesh for unmistakable 2.5D thickness
    placeSlice(this.bossBackCard, -0.22, 1.0);
    placeSlice(this.bossBackCard2, -0.44, 0.985);
  }

  private stepBossMovementState(
    motion: MotionState,
    inMovePhase: boolean,
    dtSec: number,
  ): boolean {
    // Track monotonic stride delta so bossStride NEVER rewinds backwards during replanTicks pauses
    if (motion.stride < this.lastBossMotionStride) {
      this.lastBossMotionStride = motion.stride;
    }
    const delta = motion.stride - this.lastBossMotionStride;
    this.lastBossMotionStride = motion.stride;

    if (motion.moving) {
      this.bossMovingHoldSec = 0.28;
      this.bossStride += delta > 0 ? delta : 96 * dtSec;
      return true;
    }
    if (inMovePhase && this.bossMovingHoldSec > 0) {
      this.bossMovingHoldSec = Math.max(0, this.bossMovingHoldSec - dtSec);
      this.bossStride += 96 * dtSec;
      return this.bossMovingHoldSec > 0;
    }
    this.bossMovingHoldSec = 0;
    return false;
  }

  private renderBoss(frame: DungeonRenderFrame, boss: BossSnapshot, dtSec: number): void {
    const profile = p4Profile(boss);
    if (profile) {
      this.renderP4Boss(frame, boss, profile, dtSec);
      return;
    }

    const atlas = this.atlases.require(bossTexture as AtlasKey);
    const { point, phase, attack } = boss;
    const dead = boss.hp <= 0 || boss.terminal?.outcome === 'bossDefeated';
    const aimVec = attack?.aim ?? boss.facing;
    const facing = attack ? facingFromVector(aimVec) : stableFacing(this.lastBossFacing, aimVec);
    this.lastBossFacing = facing;
    const motion = this.updateMotion(boss.bossSpawnId, point);
    const isHit = !dead && this.impacts.has(boss.bossSpawnId);
    const moving = this.stepBossMovementState(motion, phase === 'approach', dtSec);

    const deathElapsed = dead ? Math.max(0, this.tick - (boss.terminal?.tick ?? this.tick)) : 0;
    const anim = bossAnim({
      boss,
      tick: this.tick,
      clock: this.animClock,
      facing,
      moving,
      stride: this.bossStride,
      dead,
      deathElapsed,
      deathSettleTicks: BOSS_DEATH_SETTLE_TICKS,
      hit: isHit,
    });
    const frameName = atlas.getFrame(anim.frame) ? anim.frame : anim.fallback;
    const deathAlpha = dead ? p4Alpha(boss, this.tick, BOSS_DEATH_TICKS) : 1;

    // Keep Boss 100% solid/visible when Player walks behind it (never fade/hide the Boss).
    const effectiveAlpha = deathAlpha;

    const px0 = Number.isNaN(this.prevBossX) ? point.x : this.prevBossX;
    const py0 = Number.isNaN(this.prevBossY) ? point.y : this.prevBossY;
    const rx = px0 + (point.x - px0) * this.renderAlpha;
    const ry = py0 + (point.y - py0) * this.renderAlpha;
    const bobY = anim.bob * SCALE;
    if (deathAlpha > 0.02) {
      this.bossCard.anchor.position.set(rx * SCALE, bobY, ry * SCALE);
      this.bossCard.anchor.rotation.z = anim.lean;
      this.bossCard.anchor.visible = this.applyCard(
        this.bossCard,
        atlas,
        frameName,
        bossPivot[0],
        bossPivot[1],
        anim.sx,
        anim.sy,
        isHit,
        effectiveAlpha,
        false,
      );
      if (this.bossCard.anchor.visible) {
        this.applyBossBackShell(
          atlas,
          frameName,
          bossPivot[0],
          bossPivot[1],
          anim.sx,
          anim.sy,
          anim.lean,
          effectiveAlpha,
          rx,
          ry,
          bobY,
        );
        this.pushContactShadow(rx, ry, 2.9 * anim.sx, 1.9 * anim.sy);
      }
    }

    if (dead || attack?.shape.kind !== 'hook') return;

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
    if (!head) return;

    this.hookCard.anchor.position.set(head.x * SCALE, 0.35, head.y * SCALE);
    this.hookCard.anchor.rotation.set(
      -Math.PI / 2,
      0,
      -Math.atan2(attack.aim.y, attack.aim.x),
    );
    this.hookCard.anchor.visible = this.applyCard(
      this.hookCard,
      atlas,
      wardenProjectile.frame,
      wardenProjectile.pivotNormalized[0],
      wardenProjectile.pivotNormalized[1],
      1,
      1,
      false,
      1.0,
      true,
    );
  }

  private renderP4Boss(
    _frame: DungeonRenderFrame,
    boss: BossSnapshot,
    profile: P4Profile,
    dtSec: number,
  ): void {
    const art = P4_ART[profile];
    const atlas = this.atlases.get(art.key as AtlasKey);
    if (!atlas) return;

    const hasLockedAim = Boolean(boss.archer?.attack?.aim ?? boss.regent?.attack?.aim);
    const aimVec = p4Aim(boss);
    const facing = hasLockedAim
      ? facingFromVector(aimVec)
      : stableFacing(this.lastBossFacing, aimVec);
    this.lastBossFacing = facing;
    const motion = this.updateMotion(boss.bossSpawnId, boss.point);
    const dead = boss.hp <= 0 || boss.terminal?.outcome === 'bossDefeated';
    const isHit = !dead && this.impacts.has(boss.bossSpawnId);
    const inMovePhase =
      boss.archer?.phase === 'approach' ||
      boss.archer?.phase === 'step' ||
      boss.regent?.phase === 'approach' ||
      boss.regent?.phase === 'blink' ||
      boss.binder?.phase === 'approach';
    const moving = this.stepBossMovementState(motion, inMovePhase, dtSec);

    const deathElapsed = dead ? Math.max(0, this.tick - (boss.terminal?.tick ?? this.tick)) : 0;
    const alpha = p4Alpha(boss, this.tick, BOSS_DEATH_TICKS);
    const pivot = P4_PIVOTS[profile];

    // Keep Boss 100% solid/visible when Player walks behind it (never fade/hide the Boss).
    const effectiveAlpha = alpha;

    const px0 = Number.isNaN(this.prevBossX) ? boss.point.x : this.prevBossX;
    const py0 = Number.isNaN(this.prevBossY) ? boss.point.y : this.prevBossY;
    const rx = px0 + (boss.point.x - px0) * this.renderAlpha;
    const ry = py0 + (boss.point.y - py0) * this.renderAlpha;

    if (alpha > 0.02) {
      const anim = bossAnim({
        boss,
        tick: this.tick,
        clock: this.animClock,
        facing,
        moving,
        stride: this.bossStride,
        dead,
        deathElapsed,
        deathSettleTicks: BOSS_DEATH_SETTLE_TICKS,
        hit: isHit,
      });
      const frameName = atlas.getFrame(anim.frame)
        ? anim.frame
        : atlas.getFrame(anim.fallback)
          ? anim.fallback
          : p4Frame(boss, { tick: this.tick, facing, moving, hit: false });
      const bobY = anim.bob * SCALE;
      const drawX = anim.hasPosOverride ? anim.posOverrideX : rx;
      const drawY = anim.hasPosOverride ? anim.posOverrideY : ry;
      const finalAlpha = effectiveAlpha * anim.alphaMul;
      const blinkFlash = isHit || (anim.hasPosOverride && anim.alphaMul < 0.65);

      this.bossCard.anchor.position.set(drawX * SCALE, bobY, drawY * SCALE);
      this.bossCard.anchor.rotation.z = anim.lean;
      this.bossCard.anchor.visible = this.applyCard(
        this.bossCard,
        atlas,
        frameName,
        pivot[0],
        pivot[1],
        anim.sx,
        anim.sy,
        blinkFlash,
        finalAlpha,
        false,
      );
      if (this.bossCard.anchor.visible) {
        if (anim.alphaMul > 0.45) {
          this.applyBossBackShell(
            atlas,
            frameName,
            pivot[0],
            pivot[1],
            anim.sx,
            anim.sy,
            anim.lean,
            finalAlpha,
            drawX,
            drawY,
            bobY,
          );
        }
        this.pushContactShadow(drawX, drawY, 2.75 * anim.sx, 1.85 * anim.sy);
      }
    }

    if (boss.terminal) return;

    if (boss.archer) {
      const nails = boss.archer.nails;
      if (nails.length > 0) {
        const last = nails[nails.length - 1];
        this.lastNail = { x: last.point.x, y: last.point.y, tick: this.tick };
        for (let i = 0; i < nails.length; i++) {
          this.emitProp(
            atlas,
            'archer/prop/nail/planted',
            nails[i].point.x,
            nails[i].point.y,
            NAIL_PIVOT[0],
            NAIL_PIVOT[1],
            1,
            1,
            false,
          );
        }
      } else if (this.lastNail && this.tick - this.lastNail.tick < NAIL_PROP.spentTicks) {
        const nailAlpha = 1 - (this.tick - this.lastNail.tick) / NAIL_PROP.spentTicks;
        if (nailAlpha > 0.02) {
          this.emitProp(
            atlas,
            'archer/prop/nail/spent',
            this.lastNail.x,
            this.lastNail.y,
            NAIL_PIVOT[0],
            NAIL_PIVOT[1],
            1,
            nailAlpha,
            false,
          );
        }
      }
    }

    if (boss.binder?.marks) {
      const sealScale = SEAL_DECAL.diameterWorldPx / 110;
      for (let i = 0; i < boss.binder.marks.length; i++) {
        const mark = boss.binder.marks[i];
        this.emitProp(
          atlas,
          'binder/seal',
          mark.point.x,
          mark.point.y,
          SEAL_PIVOT[0],
          SEAL_PIVOT[1],
          sealScale,
          1,
          true,
        );
      }
    }
  }

  private emitProp(
    atlas: LoadedAtlas,
    frameName: string,
    x: number,
    y: number,
    pivotX: number,
    pivotY: number,
    scale: number,
    alpha: number,
    flat: boolean,
  ): void {
    if (this.activePropCount >= this.propPool.length) return;
    const card = this.propPool[this.activePropCount++];
    card.anchor.position.set(x * SCALE, flat ? 0.03 : 0, y * SCALE);
    if (flat) {
      card.anchor.rotation.set(-Math.PI / 2, 0, 0);
    } else {
      card.anchor.rotation.set(BILLBOARD_TILT_RAD, 0, 0);
    }
    card.anchor.visible = this.applyCard(
      card,
      atlas,
      frameName,
      pivotX,
      pivotY,
      scale,
      scale,
      false,
      alpha,
      flat,
    );
  }

  counts() {
    return {
      visibleSprites: this.visibleCount,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.group.parent?.remove(this.group);

    this.playerCard.mesh.geometry.dispose();
    for (let i = 0; i < this.ghosts.length; i++) this.ghosts[i].card.mesh.geometry.dispose();
    this.turretCard.mesh.geometry.dispose();
    this.bossCard.mesh.geometry.dispose();
    this.bossBackCard.mesh.geometry.dispose();
    this.bossBackCard2.mesh.geometry.dispose();
    this.bossBackMat.dispose();
    this.hookCard.mesh.geometry.dispose();
    for (let i = 0; i < this.actorPool.length; i++) {
      this.actorPool[i].mesh.geometry.dispose();
    }
    for (let i = 0; i < this.propPool.length; i++) {
      this.propPool[i].mesh.geometry.dispose();
    }

    this.contactShadowMesh.geometry.dispose();
    this.contactShadowMesh.dispose();
    this.contactShadowMat.dispose();
    this.contactShadowTex.dispose();

    this.previewStates.length = 0;
    this.motionStates.clear();
    this.motionPool.length = 0;
    this.seenMotionIds.clear();
    this.impacts.clear();
    this.releases.clear();
    this.ended.clear();
    this.adds.clear();
  }
}

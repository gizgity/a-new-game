import * as THREE from 'three';
import type { BossProfileId } from '../../game/dungeon/bossProfile.js';
import { P4_ART } from '../../game/dungeon/p4BossArt.js';
import { SCALE } from './ThreeCameraRig.js';

export type AtlasKey =
  | 'player-hd2d'
  | 'pack-actors-hd2d'
  | 'occult-actors'
  | 'dungeon-p3-skills'
  | 'pack-actors-v1'
  | 'chain-warden-v1'
  | 'archer-v1'
  | 'binder-v1'
  | 'regent-v1';

export type ActorMaterialVariant = 'normal' | 'fade' | 'hit' | 'fadeHit';
export type FadeBucketIndex = 0 | 1 | 2 | 3 | 4;

export const FADE_BUCKETS = [1.0, 0.82, 0.66, 0.5, 0.34] as const;
export const OCCLUDE_MIN_ALPHA = 0.34;
export const OCCLUDE_FADE_SPEED = 11.0;
export const OCCLUDE_HOLD_SEC = 0.08;

const DEFAULT_PIXELS_PER_WORLD_UNIT = Math.round(1 / SCALE);

export interface AtlasFrameEntry {
  readonly name: string;
  readonly u0: number;
  readonly u1: number;
  readonly v0: number;
  readonly v1: number;
  readonly width3d: number;
  readonly height3d: number;
  readonly trimCenterX3d: number;
  readonly trimCenterY3d: number;
  readonly sourceW3d: number;
  readonly sourceH3d: number;
}

export interface AtlasMaterials {
  readonly normalBuckets: readonly THREE.Material[];
  readonly hitBuckets: readonly THREE.Material[];
  readonly normal: THREE.Material;
  readonly fade: THREE.Material;
  readonly hit: THREE.Material;
  readonly fadeHit: THREE.Material;
  readonly depth: THREE.MeshDepthMaterial;
}

export interface LoadedAtlas {
  readonly key: AtlasKey;
  readonly texture: THREE.Texture;
  readonly normalTexture?: THREE.Texture;
  readonly heightTexture?: THREE.Texture;
  readonly frames: ReadonlyMap<string, AtlasFrameEntry>;
  readonly materials: AtlasMaterials;
  getFrame(name: string): AtlasFrameEntry | undefined;
}

interface RawAtlasRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface RawAtlasFrame {
  readonly frame: RawAtlasRect;
  readonly spriteSourceSize?: RawAtlasRect;
  readonly sourceSize?: { readonly w: number; readonly h: number };
}

export interface RawAtlasJson {
  readonly frames: Record<string, RawAtlasFrame>;
  readonly meta?: {
    readonly size?: { readonly w: number; readonly h: number };
  };
}

export interface AtlasBucketMaterialParams {
  readonly opacity: number;
  readonly transparent: boolean;
  readonly depthWrite: boolean;
  readonly isHit: boolean;
  readonly normalMap?: THREE.Texture;
  readonly heightMap?: THREE.Texture;
  readonly isBoss?: boolean;
}

export type AtlasMaterialFactory = (
  texture: THREE.Texture,
  params: AtlasBucketMaterialParams,
) => THREE.Material;

export interface ThreeAtlasLoadOptions {
  readonly backend?: 'webgpu' | 'webgl2';
  readonly materialFactory?: AtlasMaterialFactory;
  readonly loadJson?: (url: string, signal: AbortSignal) => Promise<RawAtlasJson>;
  readonly loadImage?: (url: string, signal: AbortSignal) => Promise<unknown>;
  readonly createTexture?: (image: unknown) => THREE.Texture;
}

export interface OcclusionFadeState {
  fadeAlpha: number;
  occludedHoldSec: number;
}

interface AtlasSpec {
  readonly key: AtlasKey;
  readonly jsonPath: string;
  readonly imagePath: string;
  readonly normalImagePath?: string;
  readonly heightImagePath?: string;
  readonly isBoss?: boolean;
  readonly pixelsPerWorldUnit: number;
}

const PLAYER_HD2D_SPEC: AtlasSpec = {
  key: 'player-hd2d',
  jsonPath: 'assets/hd2d/actors/player-hd2d.json',
  imagePath: 'assets/hd2d/actors/player-hd2d.png',
  normalImagePath: 'assets/hd2d/actors/player-hd2d-normal.png',
  pixelsPerWorldUnit: 24,
};

const PACK_HD2D_SPEC: AtlasSpec = {
  key: 'pack-actors-hd2d',
  jsonPath: 'assets/hd2d/actors/pack-actors-hd2d.json',
  imagePath: 'assets/hd2d/actors/pack-actors-hd2d.png',
  normalImagePath: 'assets/hd2d/actors/pack-actors-hd2d-normal.png',
  pixelsPerWorldUnit: 24,
};

const LEGACY_PLAYER_SPECS: readonly AtlasSpec[] = [
  {
    key: 'occult-actors',
    jsonPath: 'assets/actors/occult-actors.json',
    imagePath: 'assets/actors/occult-actors.png',
    pixelsPerWorldUnit: 16,
  },
  {
    key: 'dungeon-p3-skills',
    jsonPath: 'assets/dungeon/p3/skills-v1.json',
    imagePath: 'assets/dungeon/p3/skills-v1.png',
    pixelsPerWorldUnit: 16,
  },
];

const LEGACY_PACK_SPEC: AtlasSpec = {
  key: 'pack-actors-v1',
  jsonPath: 'assets/dungeon/p2/pack-actors-v1.json',
  imagePath: 'assets/dungeon/p2/pack-actors-v1.png',
  pixelsPerWorldUnit: 16,
};

function bossSpecForProfile(bossProfile: BossProfileId): AtlasSpec {
  // HD-2D Boss atlases: multi-frame HD-2D (24 px/unit) + sculpted 2.5D normal & height displacement maps.
  if (bossProfile === 'warden') {
    return {
      key: 'chain-warden-v1',
      jsonPath: 'assets/hd2d/actors/boss-warden-hd2d.json',
      imagePath: 'assets/hd2d/actors/boss-warden-hd2d.png',
      normalImagePath: 'assets/hd2d/actors/boss-warden-hd2d-normal.png',
      heightImagePath: 'assets/hd2d/actors/boss-warden-hd2d-height.png',
      isBoss: true,
      pixelsPerWorldUnit: 24,
    };
  }
  const { key } = P4_ART[bossProfile];
  const is3dBinder = bossProfile === 'binder';
  return {
    key,
    jsonPath: `assets/hd2d/actors/boss-${bossProfile}-hd2d.json`,
    imagePath: `assets/hd2d/actors/boss-${bossProfile}-hd2d.png`,
    normalImagePath: `assets/hd2d/actors/boss-${bossProfile}-hd2d-normal.png`,
    ...(is3dBinder
      ? {}
      : {
          heightImagePath: `assets/hd2d/actors/boss-${bossProfile}-hd2d-height.png`,
          isBoss: true,
        }),
    pixelsPerWorldUnit: 24,
  };
}

function createAbortError(signal: AbortSignal): Error {
  const reason = signal.reason;
  if (reason instanceof Error) return reason;
  if (typeof DOMException !== 'undefined') return new DOMException('Aborted', 'AbortError');
  const err = new Error('Aborted');
  err.name = 'AbortError';
  return err;
}

/**
 * Quantizes continuous alpha [0..1] into one of the 5 shared actor fade buckets.
 */
export function quantizeFadeBucket(alpha: number): FadeBucketIndex {
  if (alpha >= 0.91) return 0;
  if (alpha >= 0.74) return 1;
  if (alpha >= 0.58) return 2;
  if (alpha >= 0.42) return 3;
  return 4;
}

/**
 * Advances smooth occlusion fade with edge hysteresis; pass `out` to avoid allocations in hot paths.
 */
export function stepOcclusionFade(
  fadeAlpha: number,
  occludedHoldSec: number,
  occluded: boolean,
  dtSec: number,
  out: OcclusionFadeState = { fadeAlpha, occludedHoldSec },
): OcclusionFadeState {
  const clampedDt = dtSec > 0 ? dtSec : 0;
  let hold = occludedHoldSec;
  let targetAlpha = 1.0;

  if (occluded) {
    hold = OCCLUDE_HOLD_SEC;
    targetAlpha = OCCLUDE_MIN_ALPHA;
  } else if (hold > 0) {
    hold = Math.max(0, hold - clampedDt);
    targetAlpha = OCCLUDE_MIN_ALPHA;
  }

  const step = OCCLUDE_FADE_SPEED * clampedDt;
  let nextAlpha = fadeAlpha;
  if (nextAlpha < targetAlpha) {
    nextAlpha = Math.min(targetAlpha, nextAlpha + step);
  } else if (nextAlpha > targetAlpha) {
    nextAlpha = Math.max(targetAlpha, nextAlpha - step);
  }

  out.fadeAlpha = nextAlpha;
  out.occludedHoldSec = hold;
  return out;
}

/**
 * Computes local X offset (in 3D world units) from the frame pivot to the trimmed card center.
 */
export function frameOffsetX3d(entry: AtlasFrameEntry, pivotX: number, scale = 1): number {
  return (entry.trimCenterX3d - entry.sourceW3d * pivotX) * scale;
}

/**
 * Computes local Y offset (in 3D world units) from the frame pivot to the trimmed card center.
 */
export function frameOffsetY3d(entry: AtlasFrameEntry, pivotY: number, scale = 1): number {
  return (entry.sourceH3d * pivotY - entry.trimCenterY3d) * scale;
}

/**
 * Parses TexturePacker JSON Hash frame metadata into precomputed UV and 3D size entries (flipY = true).
 */
export function parseAtlasFrames(
  json: RawAtlasJson,
  pixelsPerWorldUnit = DEFAULT_PIXELS_PER_WORLD_UNIT,
): Map<string, AtlasFrameEntry> {
  const texW = Math.max(1, json.meta?.size?.w ?? 1);
  const texH = Math.max(1, json.meta?.size?.h ?? 1);
  const effectiveScale = 1 / pixelsPerWorldUnit;
  const frames = new Map<string, AtlasFrameEntry>();

  for (const [name, raw] of Object.entries(json.frames)) {
    const { x, y, w, h } = raw.frame;
    const sss = raw.spriteSourceSize ?? { x: 0, y: 0, w, h };
    const src = raw.sourceSize ?? { w, h };

    frames.set(name, {
      name,
      u0: x / texW,
      u1: (x + w) / texW,
      v1: 1 - y / texH,
      v0: 1 - (y + h) / texH,
      width3d: w * effectiveScale,
      height3d: h * effectiveScale,
      trimCenterX3d: (sss.x + w * 0.5) * effectiveScale,
      trimCenterY3d: (sss.y + h * 0.5) * effectiveScale,
      sourceW3d: src.w * effectiveScale,
      sourceH3d: src.h * effectiveScale,
    });
  }

  return frames;
}

function loadImage(url: string, signal: AbortSignal): Promise<HTMLImageElement> {
  if (signal.aborted) {
    return Promise.reject(createAbortError(signal));
  }
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
      signal.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      cleanup();
      img.src = '';
      reject(createAbortError(signal));
    };

    img.onload = () => {
      cleanup();
      resolve(img);
    };

    img.onerror = () => {
      cleanup();
      reject(new Error(`Failed to load atlas image: ${url}`));
    };

    signal.addEventListener('abort', onAbort, { once: true });
    img.src = url;
  });
}

async function loadJson(url: string, signal: AbortSignal): Promise<RawAtlasJson> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to load atlas JSON (${response.status}): ${url}`);
  }
  return (await response.json()) as RawAtlasJson;
}

function createDefaultMaterial(
  texture: THREE.Texture,
  { opacity, transparent, depthWrite, isHit, normalMap, heightMap, isBoss }: AtlasBucketMaterialParams,
): THREE.Material {
  const nScale = isBoss ? 2.4 : 1.85;
  return new THREE.MeshStandardMaterial({
    map: texture,
    ...(normalMap
      ? {
          normalMap,
          normalScale: new THREE.Vector2(nScale, nScale),
        }
      : {}),
    ...(heightMap
      ? {
          displacementMap: heightMap,
          displacementScale: 0.62,
          displacementBias: -0.04,
        }
      : {}),
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: isBoss ? 0.46 : 0.58,
    metalness: isBoss ? 0.24 : 0.12,
    transparent,
    opacity,
    depthWrite,
    ...(isHit ? { emissive: 0xff5544, emissiveIntensity: 1.2 } : {}),
  });
}

/**
 * Builds the WebGPU MeshStandardNodeMaterial factory with explicit alpha-cutout shadow masking & 2.5D normal/displacement maps.
 */
export async function createWebGPUActorMaterialFactory(): Promise<AtlasMaterialFactory> {
  const [{ MeshStandardNodeMaterial }, { texture: tslTexture }] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);

  return (tex, { opacity, transparent, depthWrite, isHit, normalMap, heightMap, isBoss }) => {
    const nScale = isBoss ? 2.4 : 1.85;
    const mat = new MeshStandardNodeMaterial({
      map: tex,
      ...(normalMap
        ? {
            normalMap,
            normalScale: new THREE.Vector2(nScale, nScale),
          }
        : {}),
      ...(heightMap
        ? {
            displacementMap: heightMap,
            displacementScale: 0.62,
            displacementBias: -0.04,
          }
        : {}),
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      forceSinglePass: true,
      roughness: isBoss ? 0.46 : 0.58,
      metalness: isBoss ? 0.24 : 0.12,
      transparent,
      opacity,
      depthWrite,
      ...(isHit ? { emissive: 0xff5544, emissiveIntensity: 1.2 } : {}),
    });
    mat.maskShadowNode = tslTexture(tex).a.greaterThanEqual(0.5);
    return mat;
  };
}

function createAtlasMaterials(
  texture: THREE.Texture,
  materialFactory: AtlasMaterialFactory = createDefaultMaterial,
  normalMap?: THREE.Texture,
  heightMap?: THREE.Texture,
  isBoss = false,
): AtlasMaterials {
  const normalBuckets: THREE.Material[] = [];
  const hitBuckets: THREE.Material[] = [];

  for (let i = 0; i < FADE_BUCKETS.length; i++) {
    const opacity = FADE_BUCKETS[i];
    const transparent = i > 0;
    const depthWrite = i === 0;
    normalBuckets.push(
      materialFactory(texture, { opacity, transparent, depthWrite, isHit: false, normalMap, heightMap, isBoss }),
    );
    hitBuckets.push(
      materialFactory(texture, { opacity, transparent, depthWrite, isHit: true, normalMap, heightMap, isBoss }),
    );
  }

  const depth = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: texture,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

  return {
    normalBuckets,
    hitBuckets,
    normal: normalBuckets[0],
    fade: normalBuckets[4],
    hit: hitBuckets[0],
    fadeHit: hitBuckets[4],
    depth,
  };
}

function disposeLoadedAtlas(atlas: LoadedAtlas): void {
  for (let i = 0; i < atlas.materials.normalBuckets.length; i++) {
    atlas.materials.normalBuckets[i].dispose();
  }
  for (let i = 0; i < atlas.materials.hitBuckets.length; i++) {
    atlas.materials.hitBuckets[i].dispose();
  }
  atlas.materials.depth.dispose();
  atlas.texture.dispose();
  atlas.normalTexture?.dispose();
  atlas.heightTexture?.dispose();
}

/**
 * Holds loaded sprite atlases and pre-allocated materials for 3D billboard actors.
 */
export class ThreeAtlasRegistry {
  private readonly atlases: ReadonlyMap<AtlasKey, LoadedAtlas>;
  private disposed = false;

  constructor(atlases: ReadonlyMap<AtlasKey, LoadedAtlas>) {
    this.atlases = atlases;
  }

  get(key: AtlasKey): LoadedAtlas | undefined {
    return this.atlases.get(key);
  }

  require(key: AtlasKey): LoadedAtlas {
    const atlas = this.atlases.get(key);
    if (!atlas) {
      throw new Error(`Missing Three.js atlas: ${key}`);
    }
    return atlas;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const atlas of this.atlases.values()) {
      disposeLoadedAtlas(atlas);
    }
  }
}

function waitForAbort(signal: AbortSignal): { promise: Promise<never>; cleanup: () => void } {
  let onAbort: (() => void) | undefined;
  const promise = new Promise<never>((_, reject) => {
    if (signal.aborted) {
      reject(createAbortError(signal));
      return;
    }
    onAbort = () => reject(createAbortError(signal));
    signal.addEventListener('abort', onAbort, { once: true });
  });
  return {
    promise,
    cleanup: () => {
      if (onAbort) {
        signal.removeEventListener('abort', onAbort);
        onAbort = undefined;
      }
    },
  };
}

function disposeAtlasMap(loaded: Map<AtlasKey, LoadedAtlas>): void {
  for (const entry of loaded.values()) {
    disposeLoadedAtlas(entry);
  }
  loaded.clear();
}

/**
 * Loads PNG + JSON Hash sprite atlases with pixel-art NearestFilter and pre-allocated PBR materials.
 */
export class ThreeAtlasLoader {
  static async load(
    assetUrl: (path: string) => string,
    bossProfile: BossProfileId,
    signal: AbortSignal,
    options?: ThreeAtlasLoadOptions,
  ): Promise<ThreeAtlasRegistry> {
    if (signal.aborted) {
      throw createAbortError(signal);
    }

    const materialFactory =
      options?.materialFactory ??
      (options?.backend === 'webgpu'
        ? await createWebGPUActorMaterialFactory()
        : createDefaultMaterial);

    if (signal.aborted) {
      throw createAbortError(signal);
    }

    const jsonLoader = options?.loadJson ?? loadJson;
    const imageLoader = options?.loadImage ?? loadImage;
    const textureFactory =
      options?.createTexture ??
      ((image: unknown) => new THREE.Texture(image as HTMLImageElement));

    const loaded = new Map<AtlasKey, LoadedAtlas>();
    const abortWaiter = waitForAbort(signal);
    abortWaiter.promise.catch(() => {});

    const loadSpec = async (spec: AtlasSpec): Promise<LoadedAtlas> => {
      const normalPromise =
        spec.normalImagePath && !options?.loadImage
          ? imageLoader(assetUrl(spec.normalImagePath), signal).catch(() => null)
          : Promise.resolve(null);
      const heightPromise =
        spec.heightImagePath && !options?.loadImage
          ? imageLoader(assetUrl(spec.heightImagePath), signal).catch(() => null)
          : Promise.resolve(null);

      const [json, image, normalImage, heightImage] = await Promise.all([
        jsonLoader(assetUrl(spec.jsonPath), signal),
        imageLoader(assetUrl(spec.imagePath), signal),
        normalPromise,
        heightPromise,
      ]);

      if (signal.aborted) {
        throw createAbortError(signal);
      }

      const texture = textureFactory(image);
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestFilter;
      texture.generateMipmaps = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.flipY = true;
      texture.needsUpdate = true;

      let normalTexture: THREE.Texture | undefined;
      if (normalImage) {
        normalTexture = textureFactory(normalImage);
        normalTexture.magFilter = THREE.NearestFilter;
        normalTexture.minFilter = THREE.NearestFilter;
        normalTexture.generateMipmaps = false;
        normalTexture.colorSpace = THREE.NoColorSpace;
        normalTexture.flipY = true;
        normalTexture.needsUpdate = true;
      }

      let heightTexture: THREE.Texture | undefined;
      if (heightImage) {
        heightTexture = textureFactory(heightImage);
        heightTexture.magFilter = THREE.LinearFilter;
        heightTexture.minFilter = THREE.LinearFilter;
        heightTexture.generateMipmaps = false;
        heightTexture.colorSpace = THREE.NoColorSpace;
        heightTexture.flipY = true;
        heightTexture.needsUpdate = true;
      }

      let materials: AtlasMaterials | undefined;
      try {
        const frames = parseAtlasFrames(json, spec.pixelsPerWorldUnit);
        materials = createAtlasMaterials(
          texture,
          materialFactory,
          normalTexture,
          heightTexture,
          Boolean(spec.isBoss),
        );
        const entry: LoadedAtlas = {
          key: spec.key,
          texture,
          normalTexture,
          heightTexture,
          frames,
          materials,
          getFrame: name => frames.get(name),
        };
        if (signal.aborted) {
          disposeLoadedAtlas(entry);
          throw createAbortError(signal);
        }
        loaded.set(entry.key, entry);
        return entry;
      } catch (err) {
        if (materials) {
          for (let i = 0; i < materials.normalBuckets.length; i++) {
            materials.normalBuckets[i].dispose();
          }
          for (let i = 0; i < materials.hitBuckets.length; i++) {
            materials.hitBuckets[i].dispose();
          }
          materials.depth.dispose();
        }
        texture.dispose();
        normalTexture?.dispose();
        heightTexture?.dispose();
        throw err;
      }
    };

    try {
      const bossSpec = bossSpecForProfile(bossProfile);
      const [playerOutcome, packOutcome, bossOutcome] = await Promise.race([
        Promise.allSettled([
          loadSpec(PLAYER_HD2D_SPEC),
          loadSpec(PACK_HD2D_SPEC),
          loadSpec(bossSpec),
        ]),
        abortWaiter.promise,
      ]);

      if (signal.aborted) {
        disposeAtlasMap(loaded);
        throw createAbortError(signal);
      }

      if (bossOutcome.status === 'rejected') {
        disposeAtlasMap(loaded);
        throw bossOutcome.reason;
      }

      const fallbackSpecs: AtlasSpec[] = [];
      if (playerOutcome.status === 'rejected') {
        console.warn(
          'Failed to load player-hd2d atlas; falling back to legacy occult-actors and dungeon-p3-skills:',
          playerOutcome.reason,
        );
        fallbackSpecs.push(...LEGACY_PLAYER_SPECS);
      }
      if (packOutcome.status === 'rejected') {
        console.warn(
          'Failed to load pack-actors-hd2d atlas; falling back to legacy pack-actors-v1:',
          packOutcome.reason,
        );
        fallbackSpecs.push(LEGACY_PACK_SPEC);
      }

      if (fallbackSpecs.length > 0) {
        const fallbackOutcomes = await Promise.race([
          Promise.allSettled(fallbackSpecs.map(loadSpec)),
          abortWaiter.promise,
        ]);
        let fallbackError: unknown;
        let hasFallbackError = false;

        for (const outcome of fallbackOutcomes) {
          if (outcome.status === 'rejected' && !hasFallbackError) {
            hasFallbackError = true;
            fallbackError = outcome.reason;
          }
        }

        if (signal.aborted || hasFallbackError) {
          disposeAtlasMap(loaded);
          throw signal.aborted ? createAbortError(signal) : fallbackError;
        }
      }

      return new ThreeAtlasRegistry(loaded);
    } catch (err) {
      disposeAtlasMap(loaded);
      throw err;
    } finally {
      abortWaiter.cleanup();
    }
  }
}

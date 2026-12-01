import * as THREE from 'three';

export interface ThreeEnvironmentPbrMaps {
  readonly diffuse: THREE.Texture;
  readonly normal: THREE.Texture;
  readonly roughness: THREE.Texture;
  readonly emissive: THREE.Texture;
}

export interface ThreeEnvironmentAssets {
  readonly floor: ThreeEnvironmentPbrMaps;
  readonly wall: ThreeEnvironmentPbrMaps;
  readonly gateBarrier: {
    readonly diffuse: THREE.Texture;
    readonly emissive: THREE.Texture;
  };
  readonly ritualEmissive: THREE.Texture;
  readonly brazier: {
    readonly diffuse: THREE.Texture;
    readonly normal: THREE.Texture;
    readonly roughness: THREE.Texture;
    readonly flameEmissive: THREE.Texture;
  };
}

export interface ThreeEnvironmentLoadResult {
  readonly assets: ThreeEnvironmentAssets | null;
  readonly usedFallback: boolean;
  readonly failedPaths: readonly string[];
}

export type EnvironmentImageLoader = (url: string, signal: AbortSignal) => Promise<unknown>;

type TextureKind = 'color' | 'pbr';

interface EnvTextureSpec {
  readonly key: EnvTextureKey;
  readonly path: string;
  readonly kind: TextureKind;
  readonly wrap: THREE.Wrapping;
}

type EnvTextureKey =
  | 'floorDiffuse'
  | 'floorNormal'
  | 'floorRoughness'
  | 'floorEmissive'
  | 'wallDiffuse'
  | 'wallNormal'
  | 'wallRoughness'
  | 'wallEmissive'
  | 'gateBarrierDiffuse'
  | 'gateBarrierEmissive'
  | 'ritualEmissive'
  | 'brazierDiffuse'
  | 'brazierNormal'
  | 'brazierRoughness'
  | 'brazierFlameEmissive';

const ENV_TEXTURE_SPECS: readonly EnvTextureSpec[] = [
  { key: 'floorDiffuse', path: 'assets/hd2d/env/floor-diffuse.png', kind: 'color', wrap: THREE.RepeatWrapping },
  { key: 'floorNormal', path: 'assets/hd2d/env/floor-normal.png', kind: 'pbr', wrap: THREE.RepeatWrapping },
  { key: 'floorRoughness', path: 'assets/hd2d/env/floor-roughness.png', kind: 'pbr', wrap: THREE.RepeatWrapping },
  { key: 'floorEmissive', path: 'assets/hd2d/env/floor-emissive.png', kind: 'color', wrap: THREE.RepeatWrapping },
  { key: 'wallDiffuse', path: 'assets/hd2d/env/wall-diffuse.png', kind: 'color', wrap: THREE.RepeatWrapping },
  { key: 'wallNormal', path: 'assets/hd2d/env/wall-normal.png', kind: 'pbr', wrap: THREE.RepeatWrapping },
  { key: 'wallRoughness', path: 'assets/hd2d/env/wall-roughness.png', kind: 'pbr', wrap: THREE.RepeatWrapping },
  { key: 'wallEmissive', path: 'assets/hd2d/env/wall-emissive.png', kind: 'color', wrap: THREE.RepeatWrapping },
  { key: 'gateBarrierDiffuse', path: 'assets/hd2d/env/gate-barrier-diffuse.png', kind: 'color', wrap: THREE.RepeatWrapping },
  { key: 'gateBarrierEmissive', path: 'assets/hd2d/env/gate-barrier-emissive.png', kind: 'color', wrap: THREE.RepeatWrapping },
  { key: 'ritualEmissive', path: 'assets/hd2d/env/ritual-emissive.png', kind: 'color', wrap: THREE.ClampToEdgeWrapping },
  { key: 'brazierDiffuse', path: 'assets/hd2d/env/brazier-diffuse.png', kind: 'color', wrap: THREE.RepeatWrapping },
  { key: 'brazierNormal', path: 'assets/hd2d/env/brazier-normal.png', kind: 'pbr', wrap: THREE.RepeatWrapping },
  { key: 'brazierRoughness', path: 'assets/hd2d/env/brazier-roughness.png', kind: 'pbr', wrap: THREE.RepeatWrapping },
  { key: 'brazierFlameEmissive', path: 'assets/hd2d/env/brazier-flame-emissive.png', kind: 'color', wrap: THREE.ClampToEdgeWrapping },
];

const disposedAssetSets = new WeakSet<ThreeEnvironmentAssets>();

function createAbortError(signal: AbortSignal): Error {
  const reason = signal.reason;
  if (reason instanceof Error && reason.name === 'AbortError') return reason;
  if (typeof DOMException !== 'undefined') return new DOMException('Aborted', 'AbortError');
  const err = new Error('Aborted');
  err.name = 'AbortError';
  return err;
}

function defaultLoadImage(url: string, signal: AbortSignal): Promise<HTMLImageElement> {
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
      reject(new Error(`Failed to load environment texture: ${url}`));
    };

    signal.addEventListener('abort', onAbort, { once: true });
    img.src = url;
  });
}

function configureTexture(
  image: unknown,
  spec: EnvTextureSpec,
  clampedAnisotropy: number,
): THREE.Texture {
  const texture = new THREE.Texture(image);
  texture.wrapS = spec.wrap;
  texture.wrapT = spec.wrap;
  texture.flipY = true;

  if (spec.kind === 'color') {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.anisotropy = 1;
  } else {
    texture.colorSpace = THREE.NoColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = clampedAnisotropy;
  }

  texture.needsUpdate = true;
  return texture;
}

function disposeTextures(textures: Iterable<THREE.Texture>): void {
  for (const texture of textures) {
    texture.dispose();
  }
}

/**
 * Releases all 15 environment PBR textures idempotently.
 */
export function disposeThreeEnvironmentAssets(
  assets: ThreeEnvironmentAssets | null | undefined,
): void {
  if (!assets || disposedAssetSets.has(assets)) return;
  disposedAssetSets.add(assets);

  assets.floor.diffuse.dispose();
  assets.floor.normal.dispose();
  assets.floor.roughness.dispose();
  assets.floor.emissive.dispose();

  assets.wall.diffuse.dispose();
  assets.wall.normal.dispose();
  assets.wall.roughness.dispose();
  assets.wall.emissive.dispose();

  assets.gateBarrier.diffuse.dispose();
  assets.gateBarrier.emissive.dispose();

  assets.ritualEmissive.dispose();

  assets.brazier.diffuse.dispose();
  assets.brazier.normal.dispose();
  assets.brazier.roughness.dispose();
  assets.brazier.flameEmissive.dispose();
}

/**
 * Loads the 15-texture HD-2D environment PBR kit in parallel with AbortSignal and safe procedural fallback.
 */
export async function loadThreeEnvironmentAssets(
  assetUrl: (path: string) => string,
  signal: AbortSignal,
  maxAnisotropy = 4,
  loadImageFn: EnvironmentImageLoader = defaultLoadImage,
): Promise<ThreeEnvironmentLoadResult> {
  if (signal.aborted) {
    throw createAbortError(signal);
  }

  const clampedAnisotropy = Math.max(1, Math.min(4, maxAnisotropy));
  const created = new Map<EnvTextureKey, THREE.Texture>();
  let abortedDuringLoad = false;

  let abortListener: (() => void) | undefined;
  const abortPromise = new Promise<never>((_, reject) => {
    abortListener = () => {
      abortedDuringLoad = true;
      reject(createAbortError(signal));
    };
    signal.addEventListener('abort', abortListener, { once: true });
  });

  const loadAllPromise = Promise.allSettled(
    ENV_TEXTURE_SPECS.map(async spec => {
      const image = await loadImageFn(assetUrl(spec.path), signal);
      if (signal.aborted || abortedDuringLoad) {
        throw createAbortError(signal);
      }
      const texture = configureTexture(image, spec, clampedAnisotropy);
      created.set(spec.key, texture);
      return spec.key;
    }),
  );

  try {
    const settled = await Promise.race([loadAllPromise, abortPromise]);

    if (signal.aborted || abortedDuringLoad) {
      disposeTextures(created.values());
      throw createAbortError(signal);
    }

    const failedPaths: string[] = [];
    for (let i = 0; i < settled.length; i++) {
      if (settled[i].status === 'rejected') {
        failedPaths.push(ENV_TEXTURE_SPECS[i].path);
      }
    }

    if (failedPaths.length > 0) {
      disposeTextures(created.values());
      console.warn('ThreeEnvironmentAssets fallback to procedural obsidian:', failedPaths);
      return {
        assets: null,
        usedFallback: true,
        failedPaths,
      };
    }

    const get = (key: EnvTextureKey): THREE.Texture => {
      const tex = created.get(key);
      if (!tex) {
        throw new Error(`Missing loaded environment texture: ${key}`);
      }
      return tex;
    };

    const assets: ThreeEnvironmentAssets = {
      floor: {
        diffuse: get('floorDiffuse'),
        normal: get('floorNormal'),
        roughness: get('floorRoughness'),
        emissive: get('floorEmissive'),
      },
      wall: {
        diffuse: get('wallDiffuse'),
        normal: get('wallNormal'),
        roughness: get('wallRoughness'),
        emissive: get('wallEmissive'),
      },
      gateBarrier: {
        diffuse: get('gateBarrierDiffuse'),
        emissive: get('gateBarrierEmissive'),
      },
      ritualEmissive: get('ritualEmissive'),
      brazier: {
        diffuse: get('brazierDiffuse'),
        normal: get('brazierNormal'),
        roughness: get('brazierRoughness'),
        flameEmissive: get('brazierFlameEmissive'),
      },
    };

    return {
      assets,
      usedFallback: false,
      failedPaths: [],
    };
  } catch (err) {
    disposeTextures(created.values());
    throw err;
  } finally {
    if (abortListener) {
      signal.removeEventListener('abort', abortListener);
    }
  }
}

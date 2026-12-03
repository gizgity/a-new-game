import * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import type { CameraProjection, Rect, WorldCamera } from '../../game/dungeon/camera';
import type { BossProfileId } from '../../game/dungeon/bossProfile';
import type { DungeonP2Run } from '../../game/dungeon/p2Run';
import type {
  DungeonRenderCounts,
  DungeonRenderFrame,
  DungeonRendererAdapter,
  DungeonRenderMountContext,
  RendererBackend,
  RendererKind,
} from '../types';
import { ThreeActorLayer } from './ThreeActorLayer';
import {
  ThreeAtlasLoader,
  createWebGPUActorMaterialFactory,
  type ThreeAtlasRegistry,
} from './ThreeAtlasLoader';
import { ThreeCameraRig } from './ThreeCameraRig';
import { ThreeCombatFeel } from './ThreeCombatFeel';
import { ThreeCombatOverlay } from './ThreeCombatOverlay';
import { ThreeSkillVfx } from './ThreeSkillVfx';
import {
  ThreeDungeonEnvironment,
  type ThreeEnvironmentMaterialFactory,
} from './ThreeDungeonEnvironment';
import {
  disposeThreeEnvironmentAssets,
  loadThreeEnvironmentAssets,
} from './ThreeEnvironmentAssets';
import {
  disposeThreeEnvPropsKit,
  loadThreeEnvPropsKit,
} from './ThreeEnvPropsLayer';
import { ThreeLightingAndPost } from './ThreeLightingAndPost';

const WEBGPU_INIT_TIMEOUT_MS = 5000;
const CONTEXT_LOST_TIMEOUT_MS = 3000;

export interface ThreeAdapterLayer {
  advancePlayerWalk?(distance: number): void;
  advanceP2?(
    live: DungeonP2Run,
    frame: NonNullable<ReturnType<DungeonP2Run['step']>>,
    camera: WorldCamera,
  ): void;
  advanceDeathHold?(): void;
  render(frame: DungeonRenderFrame, lighting?: ThreeLightingAndPost): void;
  counts?(): Partial<DungeonRenderCounts>;
  inspectSkills?(): unknown;
  dispose(): void;
}

function createAbortError(signal: AbortSignal): Error {
  const reason = signal.reason;
  if (reason instanceof Error) return reason;
  if (typeof DOMException !== 'undefined') return new DOMException('Aborted', 'AbortError');
  const err = new Error('Aborted');
  err.name = 'AbortError';
  return err;
}

function isMobileViewport(rect: Rect): boolean {
  const coarse =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  return coarse || Math.min(rect.width, rect.height) < 768;
}

function resolveDpr(rect: Rect): number {
  const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  return Math.min(raw, isMobileViewport(rect) ? 1.5 : 1.5);
}

function safeDisposeRenderer(renderer: { dispose(): unknown } | undefined): void {
  if (!renderer) return;
  try {
    void Promise.resolve(renderer.dispose()).catch(() => {});
  } catch {
    // Ignore cleanup errors during abort or fallback.
  }
}

async function raceTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function createWebGPUWallMaterialFactory(): Promise<ThreeEnvironmentMaterialFactory> {
  const [
    { MeshStandardNodeMaterial },
    { Fn, abs, floor, length, mod, positionWorld, screenCoordinate, smoothstep, uniform, vec2 },
  ] = await Promise.all([import('three/webgpu'), import('three/tsl')]);

  return {
    createWallMaterial(textures, playerPos, cutawayEnabled) {
      const uPlayerPos = uniform(playerPos);
      const uCutawayEnabled = uniform(cutawayEnabled ? cutawayEnabled.value : 1.0);
      if (cutawayEnabled) {
        cutawayEnabled.onChange = (v: number) => {
          uCutawayEnabled.value = v;
        };
      }
      const mat = new MeshStandardNodeMaterial({
        map: textures.map,
        color: textures.color ?? 0xd0dcff,
        roughness: textures.roughness ?? 1.0,
        metalness: textures.metalness ?? 0.05,
        normalMap: textures.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: textures.roughnessMap,
        ...(textures.emissiveMap
          ? {
              emissive: 0xffffff,
              emissiveMap: textures.emissiveMap,
              emissiveIntensity: textures.emissiveIntensity ?? 0.15,
            }
          : {}),
      });

      mat.maskNode = Fn(() => {
        const inFront = positionWorld.z
          .greaterThan(uPlayerPos.z.add(0.15))
          .and(positionWorld.y.greaterThan(0.48));

        const rel = vec2(
          positionWorld.x.sub(uPlayerPos.x).mul(0.58),
          positionWorld.z.sub(uPlayerPos.z.add(1.85)).mul(0.42),
        );
        const fade = smoothstep(0.95, 2.35, length(rel));

        const bx = mod(floor(screenCoordinate.x), 4.0);
        const by = mod(floor(screenCoordinate.y), 4.0);
        const x0 = mod(bx, 2.0);
        const y0 = mod(by, 2.0);
        const x1 = floor(bx.mul(0.5));
        const y1 = floor(by.mul(0.5));
        const bayer = abs(x0.sub(y0))
          .mul(2.0)
          .add(y0)
          .mul(4.0)
          .add(abs(x1.sub(y1)).mul(2.0).add(y1))
          .div(16.0);

        return uCutawayEnabled.lessThan(0.5).or(inFront.not()).or(bayer.lessThan(fade));
      })();

      return mat;
    },
  };
}

/**
 * Three.js WebGPU (with WebGL2 fallback) DungeonRendererAdapter implementation.
 */
export class ThreeDungeonAdapter implements DungeonRendererAdapter {
  readonly kind: RendererKind = 'three';
  backend: RendererBackend = 'uninitialized';
  projection: CameraProjection | null = null;

  private context: DungeonRenderMountContext | undefined;
  private host: HTMLElement | undefined;
  private playRect: Rect = { x: 0, y: 0, width: 1, height: 1 };
  private bossProfile: BossProfileId = 'warden';

  private renderer: THREE.WebGLRenderer | WebGPURenderer | undefined;
  private scene: THREE.Scene | undefined;
  private cameraRig: ThreeCameraRig | undefined;
  private lighting: ThreeLightingAndPost | undefined;
  private environment: ThreeDungeonEnvironment | undefined;
  private atlases: ThreeAtlasRegistry | undefined;
  private readonly layers: ThreeAdapterLayer[] = [];
  private readonly feel = new ThreeCombatFeel();
  private readonly shakeOffset = { x: 0, z: 0 };

  private rafId: number | null = null;
  private lastTimestampMs = 0;
  private paused = false;
  private destroyed = false;
  private contextLost = false;
  private contextLostTimer: ReturnType<typeof setTimeout> | undefined;
  private abortCleanup: (() => void) | undefined;
  private canvasCleanup: (() => void) | undefined;

  async mount(context: DungeonRenderMountContext): Promise<void> {
    if (context.signal.aborted) {
      throw createAbortError(context.signal);
    }

    this.destroyed = false;
    this.paused = false;
    this.contextLost = false;
    this.backend = 'uninitialized';
    this.context = context;
    this.host = context.host;
    this.playRect = context.playRect;
    this.bossProfile = context.bossProfile;

    const width = Math.max(1, Math.floor(context.playRect.width));
    const height = Math.max(1, Math.floor(context.playRect.height));
    const dpr = resolveDpr(context.playRect);
    const isMobile = isMobileViewport(context.playRect);

    const onAbort = () => {
      this.destroy();
    };
    context.signal.addEventListener('abort', onAbort, { once: true });
    this.abortCleanup = () => context.signal.removeEventListener('abort', onAbort);

    try {
      const forceWebGL2 =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('gpu') === 'webgl2';

      let activeRenderer: THREE.WebGLRenderer | WebGPURenderer | undefined;
      let activeBackend: 'webgpu' | 'webgl2' = 'webgl2';

      const hasWebGPU =
        !forceWebGL2 &&
        typeof navigator !== 'undefined' &&
        'gpu' in navigator &&
        navigator.gpu != null;

      if (hasWebGPU) {
        let gpuRenderer: WebGPURenderer | undefined;
        try {
          const { WebGPURenderer: WebGPURendererCtor } = await import('three/webgpu');
          if (context.signal.aborted || this.destroyed) {
            throw createAbortError(context.signal);
          }
          gpuRenderer = new WebGPURendererCtor({
            antialias: false,
            powerPreference: 'high-performance',
            forceWebGL: false,
          });
          const initPromise = gpuRenderer.init();
          initPromise.catch(() => {});
          await raceTimeout(
            initPromise,
            WEBGPU_INIT_TIMEOUT_MS,
            'WEBGPU_INIT_TIMEOUT',
          );

          if (context.signal.aborted || this.destroyed) {
            safeDisposeRenderer(gpuRenderer);
            throw createAbortError(context.signal);
          }

          const backendFlag = (gpuRenderer.backend as { isWebGPUBackend?: boolean } | undefined)
            ?.isWebGPUBackend;
          if (backendFlag === true) {
            gpuRenderer.setPixelRatio(dpr);
            gpuRenderer.setSize(width, height, false);
            gpuRenderer.shadowMap.enabled = true;
            gpuRenderer.onDeviceLost = () => {
              if (!this.destroyed) {
                this.context?.onError(new Error('GPU_DEVICE_LOST'));
              }
            };
            activeRenderer = gpuRenderer;
            activeBackend = 'webgpu';
          } else {
            console.warn('WebGPURenderer initialized without WebGPU backend; falling back to WebGL2.');
            safeDisposeRenderer(gpuRenderer);
          }
        } catch (err) {
          safeDisposeRenderer(gpuRenderer);
          if (context.signal.aborted || this.destroyed) {
            throw err;
          }
          console.warn('WebGPU initialization failed; falling back to WebGL2:', err);
        }
      }

      if (!activeRenderer) {
        const glRenderer = new THREE.WebGLRenderer({
          antialias: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        });
        if (!glRenderer.capabilities.isWebGL2) {
          glRenderer.dispose();
          throw new Error('WEBGL2_UNAVAILABLE');
        }
        glRenderer.setPixelRatio(dpr);
        glRenderer.setSize(width, height, false);
        glRenderer.shadowMap.enabled = true;
        glRenderer.shadowMap.type = THREE.PCFShadowMap;
        glRenderer.outputColorSpace = THREE.SRGBColorSpace;
        activeRenderer = glRenderer;
        activeBackend = 'webgl2';
      }

      if (context.signal.aborted || this.destroyed) {
        safeDisposeRenderer(activeRenderer);
        throw createAbortError(context.signal);
      }

      this.renderer = activeRenderer;
      this.backend = activeBackend;

      const canvas = activeRenderer.domElement;
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      context.host.replaceChildren(canvas);

      const onContextLost = (event: Event) => {
        event.preventDefault();
        if (this.destroyed) return;
        this.contextLost = true;
        this.stopLoop();
        if (this.contextLostTimer !== undefined) clearTimeout(this.contextLostTimer);
        this.contextLostTimer = setTimeout(() => {
          if (!this.destroyed && this.contextLost) {
            this.context?.onError(new Error('GPU_CONTEXT_LOST'));
          }
        }, CONTEXT_LOST_TIMEOUT_MS);
      };

      const onContextRestored = () => {
        if (this.contextLostTimer !== undefined) {
          clearTimeout(this.contextLostTimer);
          this.contextLostTimer = undefined;
        }
        if (this.destroyed) return;
        this.contextLost = false;
        this.resize(this.playRect);
        if (!this.paused) {
          this.startLoop();
        }
      };

      canvas.addEventListener('webglcontextlost', onContextLost);
      canvas.addEventListener('webglcontextrestored', onContextRestored);
      this.canvasCleanup = () => {
        canvas.removeEventListener('webglcontextlost', onContextLost);
        canvas.removeEventListener('webglcontextrestored', onContextRestored);
      };

      this.scene = new THREE.Scene();
      this.cameraRig = new ThreeCameraRig();
      this.projection = this.cameraRig;

      const caps = (activeRenderer as { capabilities?: { getMaxAnisotropy?: () => number } })
        .capabilities;
      const maxAnisotropy =
        typeof caps?.getMaxAnisotropy === 'function' ? caps.getMaxAnisotropy() : 4;

      const [lightingRes, atlasesRes, wallFactoryRes, envAssetsRes, propsKitRes] = await Promise.allSettled([
        ThreeLightingAndPost.create(
          this.scene,
          this.cameraRig.camera,
          activeBackend,
          activeRenderer,
          { width, height, dpr, isMobile },
        ),
        (async () => {
          const materialFactory =
            activeBackend === 'webgpu' ? await createWebGPUActorMaterialFactory() : undefined;
          return ThreeAtlasLoader.load(context.assetUrl, context.bossProfile, context.signal, {
            backend: activeBackend,
            materialFactory,
          });
        })(),
        activeBackend === 'webgpu' ? createWebGPUWallMaterialFactory() : Promise.resolve(undefined),
        loadThreeEnvironmentAssets(context.assetUrl, context.signal, maxAnisotropy),
        loadThreeEnvPropsKit(context.assetUrl, context.signal),
      ]);

      if (this.destroyed || context.signal.aborted) {
        if (lightingRes.status === 'fulfilled') lightingRes.value.dispose();
        if (atlasesRes.status === 'fulfilled') atlasesRes.value.dispose();
        if (envAssetsRes.status === 'fulfilled') {
          disposeThreeEnvironmentAssets(envAssetsRes.value.assets);
        }
        if (propsKitRes.status === 'fulfilled') {
          disposeThreeEnvPropsKit(propsKitRes.value);
        }
        throw createAbortError(context.signal);
      }

      if (lightingRes.status === 'rejected' || atlasesRes.status === 'rejected' || wallFactoryRes.status === 'rejected') {
        if (lightingRes.status === 'fulfilled') lightingRes.value.dispose();
        if (atlasesRes.status === 'fulfilled') atlasesRes.value.dispose();
        if (envAssetsRes.status === 'fulfilled') {
          disposeThreeEnvironmentAssets(envAssetsRes.value.assets);
        }
        if (propsKitRes.status === 'fulfilled') {
          disposeThreeEnvPropsKit(propsKitRes.value);
        }
        if (lightingRes.status === 'rejected') throw lightingRes.reason;
        if (atlasesRes.status === 'rejected') throw atlasesRes.reason;
        throw (wallFactoryRes as PromiseRejectedResult).reason;
      }

      this.lighting = lightingRes.value;
      this.atlases = atlasesRes.value;
      const envAssets = envAssetsRes.status === 'fulfilled' ? envAssetsRes.value.assets : null;
      const propsKit = propsKitRes.status === 'fulfilled' ? propsKitRes.value : null;

      this.environment = new ThreeDungeonEnvironment(
        this.scene,
        context.world,
        context.sessionToken,
        wallFactoryRes.value,
        envAssets,
        propsKit,
      );

      const actorLayer = new ThreeActorLayer(
        this.scene,
        this.atlases!,
        context.world,
        this.bossProfile,
        activeBackend,
        this.feel,
      );
      const combatOverlay = new ThreeCombatOverlay(this.scene);
      const skillVfx = new ThreeSkillVfx(this.scene, this.feel, isMobile);
      this.registerLayer(actorLayer);
      this.registerLayer(combatOverlay);
      this.registerLayer(skillVfx);

      this.lighting!.updateFrame(
        context.initialPlayer,
        this.cameraRig.lastDistance,
      );
      this.environment.update('locked', context.initialPlayer, 0);

      this.abortCleanup?.();
      this.abortCleanup = undefined;

      this.startLoop();
    } catch (err) {
      this.destroy();
      throw err;
    }
  }

  /**
   * Registers an auxiliary 3D layer (actors, combat overlay) wired in H-P1-CODE-03.
   */
  registerLayer(layer: ThreeAdapterLayer): void {
    if (this.destroyed) return;
    this.layers.push(layer);
  }

  /**
   * Exposes the Three.js scene for layer modules initialized alongside the adapter.
   */
  getScene(): THREE.Scene | undefined {
    return this.scene;
  }

  /**
   * Exposes the lighting controller for dynamic skill/projectile lights.
   */
  getLighting(): ThreeLightingAndPost | undefined {
    return this.lighting;
  }

  private startLoop(): void {
    if (this.rafId !== null || this.destroyed || this.contextLost || this.paused) return;
    this.lastTimestampMs = 0;
    const tick = (nowMs: number) => {
      this.rafId = null;
      if (this.destroyed || this.contextLost || this.paused) return;
      const dtMs = this.lastTimestampMs === 0 ? 1000 / 60 : Math.max(0, nowMs - this.lastTimestampMs);
      this.lastTimestampMs = nowMs;
      this.context?.onFrame(dtMs);
      if (!this.destroyed && !this.contextLost && !this.paused) {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTimestampMs = 0;
  }

  resize(playRect: Rect): void {
    this.playRect = playRect;
    if (this.destroyed || !this.renderer) return;
    const width = Math.max(1, Math.floor(playRect.width));
    const height = Math.max(1, Math.floor(playRect.height));
    const dpr = resolveDpr(playRect);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.lighting?.resize(width, height, dpr);
    if (this.cameraRig) {
      const aspect = width / height;
      if (this.cameraRig.camera.aspect !== aspect) {
        this.cameraRig.camera.aspect = aspect;
        this.cameraRig.camera.updateProjectionMatrix();
      }
      this.lighting?.updateFog(this.cameraRig.lastDistance);
    }
  }

  setPaused(paused: boolean): void {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      this.stopLoop();
    } else if (!this.destroyed && !this.contextLost) {
      this.startLoop();
    }
  }

  advancePlayerWalk(distance: number): void {
    for (const layer of this.layers) {
      layer.advancePlayerWalk?.(distance);
    }
  }

  advanceP2(
    live: DungeonP2Run,
    frame: NonNullable<ReturnType<DungeonP2Run['step']>>,
    camera: WorldCamera,
  ): void {
    for (const layer of this.layers) {
      layer.advanceP2?.(live, frame, camera);
    }
  }

  advanceDeathHold(): void {
    for (const layer of this.layers) {
      layer.advanceDeathHold?.();
    }
  }

  render(frame: DungeonRenderFrame): void {
    if (
      this.destroyed ||
      this.contextLost ||
      !this.scene ||
      !this.cameraRig ||
      !this.lighting ||
      !this.environment
    ) {
      return;
    }

    this.cameraRig.sync(frame.camera);
    this.feel.update(Math.min(0.05, frame.deltaMs / 1000));
    this.lighting.updateFrame(
      frame.player,
      this.cameraRig.lastDistance,
      frame.camera.visibleRect,
    );
    this.lighting.updateRoomLights(
      frame.player,
      this.environment.lightAnchors,
      frame.deltaMs,
      frame.camera.visibleRect,
    );
    this.environment.update(frame.gate, frame.player, frame.deltaMs);

    for (const layer of this.layers) {
      layer.render(frame, this.lighting);
    }

    const shaken = this.feel.offset(this.shakeOffset);
    const camera = this.cameraRig.camera;
    if (shaken) {
      camera.position.x += this.shakeOffset.x;
      camera.position.z += this.shakeOffset.z;
      camera.updateMatrixWorld();
    }
    this.lighting.render(this.scene, camera);
    if (shaken) {
      camera.position.x -= this.shakeOffset.x;
      camera.position.z -= this.shakeOffset.z;
      camera.updateMatrixWorld();
    }
  }

  getCombatShakeEnabled(): boolean {
    return this.feel.shakeEnabled;
  }

  setCombatShakeEnabled(enabled: boolean): void {
    this.feel.shakeEnabled = enabled;
  }

  counts(): DungeonRenderCounts {
    let visibleSprites = 0;
    for (const layer of this.layers) {
      const c = layer.counts?.();
      if (typeof c?.visibleSprites === 'number') {
        visibleSprites += c.visibleSprites;
      }
    }
    const rendererCalls =
      this.renderer && 'info' in this.renderer
        ? (this.renderer.info as { render?: { calls?: number } })?.render?.calls ?? 0
        : 0;
    return {
      visibleSprites,
      environmentDrawCalls: this.environment?.drawCalls ?? 0,
      drawCalls: rendererCalls,
    };
  }

  inspectSkills(): unknown {
    for (const layer of this.layers) {
      const result = layer.inspectSkills?.();
      if (result !== undefined) return result;
    }
    return null;
  }

  getBloomConfig() {
    return this.lighting?.getBloomConfig() ?? null;
  }

  setBloomConfig(patch: Partial<{ enabled: boolean; strength: number; threshold: number; radius: number }>): void {
    this.lighting?.setBloomConfig(patch);
  }

  getWallCutawayEnabled(): boolean {
    return this.environment?.isCutawayEnabled() ?? true;
  }

  setWallCutawayEnabled(enabled: boolean): void {
    this.environment?.setCutawayEnabled(enabled);
  }

  getRenderDebugStats() {
    const c = this.counts();
    return {
      backend: this.backend,
      drawCalls: typeof c.drawCalls === 'number' ? c.drawCalls : 0,
      visibleSprites: c.visibleSprites,
      activeLights: this.lighting?.activeLightCount ?? 0,
      shadowMapSize: this.lighting?.shadowMapSize ?? 0,
      dpr: resolveDpr(this.playRect),
    };
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;

    this.stopLoop();
    if (this.contextLostTimer !== undefined) {
      clearTimeout(this.contextLostTimer);
      this.contextLostTimer = undefined;
    }
    this.abortCleanup?.();
    this.abortCleanup = undefined;
    this.canvasCleanup?.();
    this.canvasCleanup = undefined;

    for (const layer of this.layers) {
      layer.dispose();
    }
    this.layers.length = 0;

    this.atlases?.dispose();
    this.atlases = undefined;

    this.environment?.dispose();
    this.environment = undefined;

    this.lighting?.dispose();
    this.lighting = undefined;

    if (this.scene) {
      this.scene.traverse(obj => {
        if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry.dispose();
        }
        if ('material' in obj && obj.material) {
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of materials) {
            if (mat && typeof (mat as THREE.Material).dispose === 'function') {
              (mat as THREE.Material).dispose();
            }
          }
        }
      });
      this.scene.clear();
      this.scene = undefined;
    }

    if (this.renderer) {
      safeDisposeRenderer(this.renderer);
      this.renderer = undefined;
    }

    this.host?.replaceChildren();
    this.host = undefined;
    this.context = undefined;
    this.cameraRig = undefined;
    this.projection = null;
    this.backend = 'uninitialized';
  }
}

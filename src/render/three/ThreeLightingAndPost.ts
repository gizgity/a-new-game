import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { WebGPURenderer } from 'three/webgpu';
import type { BossProfileId } from '../../game/dungeon/bossProfile';
import type { Rect } from '../../game/dungeon/camera';
import type { Point } from '../../game/dungeon/geometry';
import { SCALE } from './ThreeCameraRig';

export const MAX_POINT_LIGHTS = 4;
export const PLAYER_LIGHT_SLOT = 0;
export const BOSS_LIGHT_SLOT = 1;
export const FIRST_DYNAMIC_LIGHT_SLOT = 2;
export const MAX_ROOM_LIGHTS = 6;

const DEFAULT_BLOOM_STRENGTH = 0.2;
const DEFAULT_BLOOM_RADIUS = 0.28;
const DEFAULT_BLOOM_THRESHOLD = 1.85;

export interface ThreeBloomConfig {
  enabled: boolean;
  strength: number;
  threshold: number;
  radius: number;
}

export interface RoomLightAnchor {
  readonly x: number;
  readonly z: number;
  readonly color: number;
}

const BOSS_LIGHT_COLORS: Record<BossProfileId, number> = {
  warden: 0xff7b47,
  archer: 0xffcf66,
  binder: 0xff3b4e,
  regent: 0xb86bff,
};

export interface ThreeLightingOptions {
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  readonly isMobile: boolean;
}

interface WebGPUPostResources {
  readonly pipeline: { render(): void; dispose(): void };
  readonly scenePass: { dispose?(): void };
  readonly bloomPass: {
    strength?: { value: number };
    radius?: { value: number };
    threshold?: { value: number };
    dispose?(): void;
  };
}

interface WebGL2PostResources {
  readonly composer: EffectComposer;
  readonly renderPass: RenderPass;
  readonly bloomPass: UnrealBloomPass;
  readonly outputPass: OutputPass;
}

/**
 * Manages global lighting, dynamic PointLight pool, player-following shadow frustum,
 * distance-normalized exponential fog, ACES tone mapping, and selective HDR bloom.
 */
export class ThreeLightingAndPost {
  readonly hemiLight: THREE.HemisphereLight;
  readonly dirLight: THREE.DirectionalLight;
  readonly pointLights: THREE.PointLight[] = [];
  readonly roomLights: THREE.PointLight[] = [];
  readonly fog: THREE.FogExp2;
  private roomTimeSec = 0;
  private readonly slotAnchorIdx = new Int32Array(MAX_ROOM_LIGHTS);
  private readonly slotFade = new Float32Array(MAX_ROOM_LIGHTS);
  private readonly desiredIndices = new Int32Array(MAX_ROOM_LIGHTS);
  private readonly desiredScores = new Float32Array(MAX_ROOM_LIGHTS);

  private readonly scene: THREE.Scene;
  private readonly backend: 'webgpu' | 'webgl2';
  private readonly renderer: THREE.WebGLRenderer | WebGPURenderer;
  private readonly shadowSize: number;
  private webglPost: WebGL2PostResources | undefined;
  private webgpuPost: WebGPUPostResources | undefined;
  private shadowHalfExtent = 28;
  private bloomConfig: ThreeBloomConfig = {
    enabled: true,
    strength: DEFAULT_BLOOM_STRENGTH,
    threshold: DEFAULT_BLOOM_THRESHOLD,
    radius: DEFAULT_BLOOM_RADIUS,
  };
  private disposed = false;

  private constructor(
    scene: THREE.Scene,
    backend: 'webgpu' | 'webgl2',
    renderer: THREE.WebGLRenderer | WebGPURenderer,
    isMobile: boolean,
  ) {
    this.scene = scene;
    this.backend = backend;
    this.renderer = renderer;

    scene.background = new THREE.Color(0x070b14);
    this.fog = new THREE.FogExp2(0x070b14, 0.014);
    scene.fog = this.fog;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.hemiLight = new THREE.HemisphereLight(0x6e8cc0, 0x263550, 1.65);
    scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xc2d8ff, 2.2);
    this.dirLight.castShadow = true;
    this.shadowSize = isMobile ? 768 : 1024;
    this.dirLight.shadow.mapSize.set(this.shadowSize, this.shadowSize);
    this.dirLight.shadow.camera.left = -28;
    this.dirLight.shadow.camera.right = 28;
    this.dirLight.shadow.camera.top = 28;
    this.dirLight.shadow.camera.bottom = -28;
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 110;
    this.dirLight.shadow.bias = -0.0006;
    this.dirLight.shadow.normalBias = 0.025;
    scene.add(this.dirLight);
    scene.add(this.dirLight.target);

    const pointLightBudget = isMobile ? 3 : MAX_POINT_LIGHTS;
    for (let i = 0; i < pointLightBudget; i++) {
      const isPlayer = i === PLAYER_LIGHT_SLOT;
      const light = new THREE.PointLight(
        isPlayer ? 0x9dffe2 : 0xffffff,
        isPlayer ? 8.5 : 0,
        isPlayer ? 18.0 : i === BOSS_LIGHT_SLOT ? 22.0 : 12.0,
        isPlayer ? 1.4 : 2,
      );
      light.castShadow = false;
      light.position.set(0, i === BOSS_LIGHT_SLOT ? 2.6 : isPlayer ? 3.8 : 1.6, 0);
      scene.add(light);
      this.pointLights.push(light);
    }

    const roomLightBudget = isMobile ? 3 : MAX_ROOM_LIGHTS;
    for (let i = 0; i < roomLightBudget; i++) {
      const roomLight = new THREE.PointLight(0xffaa55, 0, 28.0, 1.2);
      roomLight.castShadow = false;
      roomLight.position.set(0, 3.8, 0);
      scene.add(roomLight);
      this.roomLights.push(roomLight);
    }
    this.slotAnchorIdx.fill(-1);
    this.slotFade.fill(0);
    this.desiredIndices.fill(-1);
  }

  /**
   * Creates and initializes lighting and the appropriate WebGPU or WebGL2 post-processing pipeline.
   */
  static async create(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    backend: 'webgpu' | 'webgl2',
    renderer: THREE.WebGLRenderer | WebGPURenderer,
    options: ThreeLightingOptions,
  ): Promise<ThreeLightingAndPost> {
    const instance = new ThreeLightingAndPost(scene, backend, renderer, options.isMobile);
    try {
      if (backend === 'webgpu') {
        await instance.initWebGPUPost(scene, camera, renderer as WebGPURenderer);
      } else {
        instance.initWebGL2Post(scene, camera, renderer as THREE.WebGLRenderer, options);
      }
    } catch (err) {
      instance.dispose();
      throw err;
    }
    return instance;
  }

  private async initWebGPUPost(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    renderer: WebGPURenderer,
  ): Promise<void> {
    const [{ PostProcessing }, { add, pass }, { bloom }] = await Promise.all([
      import('three/webgpu'),
      import('three/tsl'),
      import('three/addons/tsl/display/BloomNode.js'),
    ]);

    const scenePass = pass(scene, camera);
    const scenePassColor = scenePass.getTextureNode('output');
    const bloomPass = bloom(
      scenePassColor,
      this.bloomConfig.strength,
      this.bloomConfig.radius,
      this.bloomConfig.threshold,
    );
    const pipeline = new PostProcessing(renderer);
    pipeline.outputNode = add(scenePassColor, bloomPass);
    pipeline.needsUpdate = true;

    this.webgpuPost = {
      pipeline,
      scenePass,
      bloomPass,
    };
  }

  private initWebGL2Post(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    renderer: THREE.WebGLRenderer,
    options: ThreeLightingOptions,
  ): void {
    const width = Math.max(1, Math.floor(options.width));
    const height = Math.max(1, Math.floor(options.height));
    const rtWidth = Math.max(1, Math.floor(width * options.dpr));
    const rtHeight = Math.max(1, Math.floor(height * options.dpr));

    const target = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
      type: THREE.HalfFloatType,
      samples: 0,
    });

    const composer = new EffectComposer(renderer, target);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5))),
      this.bloomConfig.strength,
      this.bloomConfig.radius,
      this.bloomConfig.threshold,
    );
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
    composer.setPixelRatio(options.dpr);
    composer.setSize(width, height);
    bloomPass.setSize(Math.max(1, Math.floor(rtWidth * 0.5)), Math.max(1, Math.floor(rtHeight * 0.5)));

    this.webglPost = {
      composer,
      renderPass,
      bloomPass,
      outputPass,
    };
  }

  /**
   * Updates directional shadow follower (texel-snapped to prevent shimmer), player aura light, and fog.
   */
  updateFrame(playerWorld: Point, cameraDistance: number, visibleRect?: Rect): void {
    if (this.disposed) return;
    const px = playerWorld.x * SCALE;
    const pz = playerWorld.y * SCALE;

    if (visibleRect) {
      const needed = Math.max(
        24,
        Math.min(44, Math.max(visibleRect.width, visibleRect.height) * SCALE * 0.62),
      );
      if (Math.abs(needed - this.shadowHalfExtent) > 1.5) {
        this.shadowHalfExtent = needed;
        this.dirLight.shadow.camera.left = -needed;
        this.dirLight.shadow.camera.right = needed;
        this.dirLight.shadow.camera.top = needed;
        this.dirLight.shadow.camera.bottom = -needed;
        this.dirLight.shadow.camera.updateProjectionMatrix();
      }
    }

    const texelSize = (this.shadowHalfExtent * 2) / this.shadowSize;
    const snappedX = Math.round(px / texelSize) * texelSize;
    const snappedZ = Math.round(pz / texelSize) * texelSize;
    this.dirLight.target.position.set(snappedX, 0, snappedZ);
    this.dirLight.position.set(snappedX - 18, 34, snappedZ + 16);
    this.dirLight.target.updateMatrixWorld();

    this.setPlayerLight(playerWorld);
    this.updateFog(cameraDistance);
  }

  /**
   * Updates fog density normalized by camera distance so mobile portrait remains legible across the viewport.
   */
  updateFog(cameraDistance: number): void {
    if (this.disposed) return;
    this.fog.density = 0.16 / Math.max(1, cameraDistance);
  }

  /**
   * Sets the Player aura light (slot 0), positioned high enough to illuminate the floor without blowing out the Player billboard.
   */
  setPlayerLight(
    playerWorld: Point,
    intensity = 8.5,
    colorHex = 0x9dffe2,
    distance = 18.0,
  ): void {
    if (this.disposed) return;
    const light = this.pointLights[PLAYER_LIGHT_SLOT];
    if (!light) return;
    light.position.set(playerWorld.x * SCALE, 3.8, playerWorld.y * SCALE);
    light.color.setHex(colorHex);
    light.intensity = intensity;
    light.distance = distance;
  }

  /**
   * Viewport-aware room brazier lighting with hysteresis & smooth intensity fade (zero pop-in, zero per-frame allocs).
   */
  updateRoomLights(
    playerWorld: Point,
    anchors: readonly RoomLightAnchor[],
    deltaMs: number,
    visibleRect?: Rect,
  ): void {
    if (this.disposed || this.roomLights.length === 0) return;
    const dtSec = Math.max(0, Math.min(0.1, deltaMs / 1000));
    this.roomTimeSec += dtSec;

    const slots = this.roomLights.length;
    const cx = visibleRect ? (visibleRect.x + visibleRect.width * 0.5) * SCALE : playerWorld.x * SCALE;
    const cz = visibleRect ? (visibleRect.y + visibleRect.height * 0.5) * SCALE : playerWorld.y * SCALE;
    const margin = 10.0;
    const minX = visibleRect ? visibleRect.x * SCALE - margin : cx - 32;
    const maxX = visibleRect ? (visibleRect.x + visibleRect.width) * SCALE + margin : cx + 32;
    const minZ = visibleRect ? visibleRect.y * SCALE - margin : cz - 32;
    const maxZ = visibleRect ? (visibleRect.y + visibleRect.height) * SCALE + margin : cz + 32;

    // 1. Select top `slots` anchors prioritizing those inside visibleRect + light-spill margin
    let desiredCount = 0;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const inView = a.x >= minX && a.x <= maxX && a.z >= minZ && a.z <= maxZ;
      const dx = a.x - cx;
      const dz = a.z - cz;
      const dSq = dx * dx + dz * dz;
      if (!inView && dSq > 42 * 42) continue;

      let activeBonus = 1.0;
      for (let s = 0; s < slots; s++) {
        if (this.slotAnchorIdx[s] === i) {
          activeBonus = 0.85;
          break;
        }
      }
      const score = (inView ? dSq : 1e6 + dSq) * activeBonus;

      if (desiredCount < slots) {
        this.desiredIndices[desiredCount] = i;
        this.desiredScores[desiredCount] = score;
        desiredCount++;
      } else {
        let worstPos = 0;
        let worstScore = this.desiredScores[0];
        for (let k = 1; k < slots; k++) {
          if (this.desiredScores[k] > worstScore) {
            worstScore = this.desiredScores[k];
            worstPos = k;
          }
        }
        if (score < worstScore) {
          this.desiredIndices[worstPos] = i;
          this.desiredScores[worstPos] = score;
        }
      }
    }

    const fadeStep = dtSec > 0 ? dtSec * 4.5 : 1.0;

    // 2. Keep or smoothly fade out existing slots (never snap-teleport a lit light!)
    for (let s = 0; s < slots; s++) {
      const idx = this.slotAnchorIdx[s];
      if (idx < 0) continue;
      let stillDesired = false;
      for (let k = 0; k < desiredCount; k++) {
        if (this.desiredIndices[k] === idx) {
          stillDesired = true;
          break;
        }
      }
      if (stillDesired) {
        this.slotFade[s] = Math.min(1, this.slotFade[s] + fadeStep);
      } else {
        this.slotFade[s] = Math.max(0, this.slotFade[s] - fadeStep);
        if (this.slotFade[s] <= 0.01) {
          this.slotAnchorIdx[s] = -1;
          this.slotFade[s] = 0;
          this.roomLights[s].intensity = 0;
        }
      }
    }

    // 3. Assign newly desired anchors to free slots (smooth fade-in from 0)
    for (let k = 0; k < desiredCount; k++) {
      const idx = this.desiredIndices[k];
      let owned = false;
      for (let s = 0; s < slots; s++) {
        if (this.slotAnchorIdx[s] === idx) {
          owned = true;
          break;
        }
      }
      if (owned) continue;
      for (let s = 0; s < slots; s++) {
        if (this.slotAnchorIdx[s] < 0) {
          this.slotAnchorIdx[s] = idx;
          this.slotFade[s] = dtSec === 0 ? 1.0 : Math.min(1.0, fadeStep);
          const a = anchors[idx];
          const light = this.roomLights[s];
          light.position.set(a.x, 3.8, a.z);
          light.color.setHex(a.color);
          break;
        }
      }
    }

    // 4. Update intensity with subtle flicker & smooth fade
    for (let s = 0; s < slots; s++) {
      const idx = this.slotAnchorIdx[s];
      const light = this.roomLights[s];
      if (idx < 0 || idx >= anchors.length) {
        light.intensity = 0;
      } else {
        const flicker = 1 + 0.05 * Math.sin(this.roomTimeSec * 4.5 + idx * 1.9);
        light.intensity = 13.0 * flicker * this.slotFade[s];
      }
    }
  }

  /**
   * Sets the Boss aura light (slot 1) using the profile's accent color.
   */
  setBossLight(
    bossWorld: Point | null,
    bossProfile: BossProfileId,
    active: boolean,
    intensity = 38.0,
    distance = 22.0,
  ): void {
    if (this.disposed) return;
    const light = this.pointLights[BOSS_LIGHT_SLOT];
    if (!light) return;
    if (!active || !bossWorld) {
      light.intensity = 0;
      return;
    }
    light.position.set(bossWorld.x * SCALE, 2.2, bossWorld.y * SCALE);
    light.color.setHex(BOSS_LIGHT_COLORS[bossProfile]);
    light.intensity = intensity;
    light.distance = distance;
  }

  /**
   * Updates one of the dynamic skill/projectile light slots.
   */
  setDynamicLight(
    slot: number,
    worldPos: Point,
    colorHex: number,
    intensity: number,
    distance = 6.5,
    height3d = 0.6,
  ): void {
    if (this.disposed) return;
    if (slot < FIRST_DYNAMIC_LIGHT_SLOT || slot >= this.pointLights.length) return;
    const light = this.pointLights[slot];
    light.position.set(worldPos.x * SCALE, height3d, worldPos.y * SCALE);
    light.color.setHex(colorHex);
    light.intensity = intensity;
    light.distance = distance;
  }

  /**
   * Turns off all dynamic skill/projectile lights.
   */
  clearDynamicLights(): void {
    if (this.disposed) return;
    for (let i = FIRST_DYNAMIC_LIGHT_SLOT; i < this.pointLights.length; i++) {
      this.pointLights[i].intensity = 0;
    }
  }

  getBloomConfig(): ThreeBloomConfig {
    return { ...this.bloomConfig };
  }

  setBloomConfig(patch: Partial<ThreeBloomConfig>): void {
    if (this.disposed) return;
    if (typeof patch.enabled === 'boolean') this.bloomConfig.enabled = patch.enabled;
    if (typeof patch.strength === 'number' && Number.isFinite(patch.strength)) {
      this.bloomConfig.strength = Math.max(0, Math.min(2, patch.strength));
    }
    if (typeof patch.threshold === 'number' && Number.isFinite(patch.threshold)) {
      this.bloomConfig.threshold = Math.max(0.2, Math.min(4, patch.threshold));
    }
    if (typeof patch.radius === 'number' && Number.isFinite(patch.radius)) {
      this.bloomConfig.radius = Math.max(0, Math.min(1.5, patch.radius));
    }

    if (this.webglPost) {
      this.webglPost.bloomPass.enabled = this.bloomConfig.enabled;
      this.webglPost.bloomPass.strength = this.bloomConfig.strength;
      this.webglPost.bloomPass.threshold = this.bloomConfig.threshold;
      this.webglPost.bloomPass.radius = this.bloomConfig.radius;
    }
    if (this.webgpuPost) {
      if (this.webgpuPost.bloomPass.strength) {
        this.webgpuPost.bloomPass.strength.value = this.bloomConfig.enabled
          ? this.bloomConfig.strength
          : 0;
      }
      if (this.webgpuPost.bloomPass.threshold) {
        this.webgpuPost.bloomPass.threshold.value = this.bloomConfig.threshold;
      }
      if (this.webgpuPost.bloomPass.radius) {
        this.webgpuPost.bloomPass.radius.value = this.bloomConfig.radius;
      }
    }
  }

  get activeLightCount(): number {
    return this.pointLights.length + this.roomLights.length;
  }

  get shadowMapSize(): number {
    return this.shadowSize;
  }

  /**
   * Renders the scene through the active post-processing pipeline, bypassing bloom when disabled.
   */
  render(scene: THREE.Scene, camera: THREE.Camera): void {
    if (this.disposed) return;
    const useBloom = this.bloomConfig.enabled && this.bloomConfig.strength > 0.001;

    if (this.backend === 'webgpu') {
      if (this.webgpuPost && useBloom) {
        this.webgpuPost.pipeline.render();
      } else {
        (this.renderer as WebGPURenderer).render(scene, camera);
      }
      return;
    }

    if (this.webglPost && useBloom) {
      this.webglPost.renderPass.scene = scene;
      this.webglPost.renderPass.camera = camera;
      this.webglPost.composer.render();
    } else {
      (this.renderer as THREE.WebGLRenderer).render(scene, camera);
    }
  }

  /**
   * Resizes post-processing targets for the given CSS pixel dimensions and DPR.
   */
  resize(width: number, height: number, dpr: number): void {
    if (this.disposed) return;
    const safeWidth = Math.max(1, Math.floor(width));
    const safeHeight = Math.max(1, Math.floor(height));
    if (this.webglPost) {
      this.webglPost.composer.setPixelRatio(dpr);
      this.webglPost.composer.setSize(safeWidth, safeHeight);
      this.webglPost.bloomPass.setSize(
        Math.max(1, Math.floor(safeWidth * dpr * 0.5)),
        Math.max(1, Math.floor(safeHeight * dpr * 0.5)),
      );
    }
  }

  /**
   * Disposes post-processing targets, shadow maps, and removes lights from the scene.
   */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.scene.remove(this.hemiLight);
    this.scene.remove(this.dirLight);
    this.scene.remove(this.dirLight.target);
    this.dirLight.shadow.map?.dispose();
    this.dirLight.dispose();
    this.hemiLight.dispose();

    for (const light of this.pointLights) {
      this.scene.remove(light);
      light.dispose();
    }
    this.pointLights.length = 0;

    for (const light of this.roomLights) {
      this.scene.remove(light);
      light.dispose();
    }
    this.roomLights.length = 0;

    if (this.webglPost) {
      this.webglPost.renderPass.dispose?.();
      this.webglPost.bloomPass.dispose();
      this.webglPost.outputPass.dispose();
      this.webglPost.composer.dispose();
      this.webglPost = undefined;
    }

    if (this.webgpuPost) {
      this.webgpuPost.bloomPass.dispose?.();
      this.webgpuPost.scenePass.dispose?.();
      this.webgpuPost.pipeline.dispose();
      this.webgpuPost = undefined;
    }
  }
}

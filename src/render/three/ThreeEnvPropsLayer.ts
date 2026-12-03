import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  generateDungeonProps,
  type DungeonEnvProp,
  type DungeonFloorZone,
  type EnvPropKind,
} from '../../game/dungeon/envProps.js';
import type { WorldDefinition } from '../../game/dungeon/session.js';
import { SCALE } from './ThreeCameraRig.js';
import type { RoomLightAnchor } from './ThreeLightingAndPost.js';

export interface ThreeEnvPropTextures {
  readonly map: THREE.Texture;
  readonly normalMap?: THREE.Texture;
  readonly roughnessMap?: THREE.Texture;
  readonly emissiveMap?: THREE.Texture;
}

export interface ThreeEnvPropsKit {
  readonly geometries: ReadonlyMap<EnvPropKind, THREE.BufferGeometry>;
  readonly textures: ThreeEnvPropTextures;
  dispose(): void;
}

export type CutawayPropMaterialBuilder = (textures: ThreeEnvPropTextures) => THREE.Material;

const PROP_KIT_GLB_PATH = 'assets/hd2d/props/dungeon-props-kit.glb';

const KNOWN_PROP_KINDS: ReadonlySet<string> = new Set<EnvPropKind>([
  'pillar_intact',
  'pillar_broken',
  'occult_altar',
  'sarcophagus',
  'low_barricade',
  'supply_cluster',
  'ruined_archway',
  'wall_buttress',
  'occult_banner',
  'rune_obelisk',
  'standing_brazier',
  'iron_cage_post',
  'urn_cluster',
  'rubble_cluster',
]);

/** Tall props (>2.5u) get the same Bayer dither cutaway as South walls so they never hide the Player. */
const CUTAWAY_PROP_KINDS: ReadonlySet<EnvPropKind> = new Set<EnvPropKind>([
  'pillar_intact',
  'ruined_archway',
  'rune_obelisk',
  'iron_cage_post',
  'wall_buttress',
  'occult_banner',
]);

/** Ground clutter skips shadow casting for mobile shadow-pass performance while still receiving shadows. */
const NO_CAST_SHADOW_KINDS: ReadonlySet<EnvPropKind> = new Set<EnvPropKind>([
  'urn_cluster',
  'rubble_cluster',
]);

/** Soft dark contact shadow diameter per prop kind (in world units). */
const PROP_SHADOW_RADIUS: Readonly<Partial<Record<EnvPropKind, [number, number]>>> = {
  pillar_intact: [2.5, 2.5],
  pillar_broken: [2.7, 2.5],
  occult_altar: [4.4, 3.4],
  sarcophagus: [3.4, 2.3],
  low_barricade: [3.5, 1.5],
  supply_cluster: [2.7, 2.6],
  rune_obelisk: [2.2, 2.2],
  standing_brazier: [1.7, 1.7],
  iron_cage_post: [2.0, 2.0],
  urn_cluster: [1.9, 1.8],
  rubble_cluster: [2.3, 2.1],
};

function configurePixelTexture(tex: THREE.Texture | null | undefined, isSrgb: boolean): THREE.Texture | undefined {
  if (!tex) return undefined;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.anisotropy = 1;
  tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a horizontal PlaneGeometry(1, 1) whose UVs sample a single tile (col, row)
 * from the 4x4 Pixel-PBR trim-sheet atlas.
 * Note: glTF/Three.js flipY=false puts row 0 at V=[0.75..1.0], row 1 at V=[0.50..0.75].
 */
function createTrimTileQuad(col: number, gltfRowFromTop: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const pad = 0.005;
  const u0 = col * 0.25 + pad;
  const u1 = (col + 1) * 0.25 - pad;
  const v0 = gltfRowFromTop * 0.25 + pad;
  const v1 = (gltfRowFromTop + 1) * 0.25 - pad;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  // PlaneGeometry vertex order: TL(0), TR(1), BL(2), BR(3)
  uv.setXY(0, u0, v0);
  uv.setXY(1, u1, v0);
  uv.setXY(2, u0, v1);
  uv.setXY(3, u1, v1);
  uv.needsUpdate = true;
  return geo;
}

function createContactShadowTexture(): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(3, 6, 14, 0.72)');
  grad.addColorStop(0.58, 'rgba(4, 8, 18, 0.42)');
  grad.addColorStop(1, 'rgba(4, 8, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads the Blender-authored 14-prop HD-2D Pixel-PBR GLB kit once per session.
 * Returns null safely on network/parse error (falls back gracefully to zero extra props).
 */
export async function loadThreeEnvPropsKit(
  assetUrl: (path: string) => string,
  signal: AbortSignal,
): Promise<ThreeEnvPropsKit | null> {
  if (signal.aborted) return null;
  try {
    const response = await fetch(assetUrl(PROP_KIT_GLB_PATH), { signal });
    if (!response.ok) {
      console.warn('ThreeEnvPropsKit fetch failed:', response.status);
      return null;
    }
    const buffer = await response.arrayBuffer();
    if (signal.aborted) return null;

    const loader = new GLTFLoader();
    const gltf = await loader.parseAsync(buffer, '');
    if (signal.aborted) {
      gltf.scene.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
      return null;
    }

    const geometries = new Map<EnvPropKind, THREE.BufferGeometry>();
    let diffuseMap: THREE.Texture | undefined;
    let normalMap: THREE.Texture | undefined;
    let roughnessMap: THREE.Texture | undefined;
    let emissiveMap: THREE.Texture | undefined;
    const extraMaterials = new Set<THREE.Material>();

    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return;
      const key = obj.name;
      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      if (mat) extraMaterials.add(mat);

      if (!diffuseMap && mat instanceof THREE.MeshStandardMaterial) {
        diffuseMap = configurePixelTexture(mat.map, true);
        normalMap = configurePixelTexture(mat.normalMap, false);
        roughnessMap = configurePixelTexture(mat.roughnessMap, false);
        emissiveMap = configurePixelTexture(mat.emissiveMap, true);
      }

      if (KNOWN_PROP_KINDS.has(key)) {
        const geo = obj.geometry.clone();
        geometries.set(key as EnvPropKind, geo);
      }
      obj.geometry.dispose();
    });

    for (const mat of extraMaterials) {
      mat.dispose();
    }

    if (!diffuseMap || geometries.size === 0) {
      for (const g of geometries.values()) g.dispose();
      diffuseMap?.dispose();
      normalMap?.dispose();
      roughnessMap?.dispose();
      emissiveMap?.dispose();
      return null;
    }

    const textures: ThreeEnvPropTextures = {
      map: diffuseMap,
      normalMap,
      roughnessMap,
      emissiveMap,
    };

    let disposed = false;
    return {
      geometries,
      textures,
      dispose() {
        if (disposed) return;
        disposed = true;
        for (const g of geometries.values()) g.dispose();
        geometries.clear();
        textures.map.dispose();
        textures.normalMap?.dispose();
        textures.roughnessMap?.dispose();
        textures.emissiveMap?.dispose();
      },
    };
  } catch (err) {
    if (!signal.aborted) {
      console.warn('ThreeEnvPropsKit load error:', err);
    }
    return null;
  }
}

export function disposeThreeEnvPropsKit(kit: ThreeEnvPropsKit | null | undefined): void {
  kit?.dispose();
}

/**
 * H-P7 rev3: Renders curated symmetrical Room Blueprints (14 Blender HD-2D Pixel-PBR 3D props),
 * architectural floor zoning (crimson-gold ceremonial carpets + carved sanctum mosaic plazas),
 * and soft ground contact shadows as batched THREE.InstancedMeshes (<= 17 draw calls total),
 * with dynamic South-side Bayer dither cutaway on tall props.
 */
export class ThreeEnvPropsLayer {
  readonly drawCalls: number;
  readonly lightAnchors: readonly RoomLightAnchor[];
  private readonly meshes: THREE.InstancedMesh[] = [];
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly ownedTextures: THREE.Texture[] = [];
  private disposed = false;

  constructor(
    parent: THREE.Object3D,
    world: WorldDefinition,
    propsKit: ThreeEnvPropsKit | null,
    buildCutawayMaterial?: CutawayPropMaterialBuilder,
  ) {
    if (!propsKit) {
      this.drawCalls = 0;
      this.lightAnchors = [];
      return;
    }

    const { props, floorZones } = generateDungeonProps(world);
    if (props.length === 0 && floorZones.length === 0) {
      this.drawCalls = 0;
      this.lightAnchors = [];
      return;
    }

    // Focused Chiaroscuro light anchors strictly on hero landmarks & braziers,
    // tinted by each room's thematic mood (sanctum_cyan / torch_amber / crypt_violet)
    const anchors: RoomLightAnchor[] = [];
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (p.kind === 'occult_altar') {
        const col = p.mood === 'crypt_violet' ? 0xa378ff : 0x4ee8ff;
        anchors.push({ x: p.x * SCALE, z: p.y * SCALE, color: col });
      } else if (p.kind === 'rune_obelisk') {
        const col = p.mood === 'crypt_violet' ? 0x9b6eff : 0x3ed8f5;
        anchors.push({ x: p.x * SCALE, z: p.y * SCALE, color: col });
      } else if (p.kind === 'standing_brazier') {
        const col = p.mood === 'crypt_violet' ? 0xc87aff : p.mood === 'torch_amber' ? 0xff8b2e : 0xffa040;
        anchors.push({ x: p.x * SCALE, z: p.y * SCALE, color: col });
      }
    }
    this.lightAnchors = anchors;

    const { textures } = propsKit;
    const dummy = new THREE.Object3D();
    let dc = 0;

    // ------------------------------------------------------------------
    // 1. ARCHITECTURAL FLOOR ZONING (4 styles: carpet, mosaic, ritual_seal, cracked_stone)
    // ------------------------------------------------------------------
    if (floorZones.length > 0) {
      const carpets: DungeonFloorZone[] = [];
      const mosaics: DungeonFloorZone[] = [];
      const ritualSeals: DungeonFloorZone[] = [];
      const crackedStones: DungeonFloorZone[] = [];
      for (let i = 0; i < floorZones.length; i++) {
        const z = floorZones[i];
        if (z.kind === 'carpet') carpets.push(z);
        else if (z.kind === 'mosaic') mosaics.push(z);
        else if (z.kind === 'ritual_seal') ritualSeals.push(z);
        else crackedStones.push(z);
      }

      const floorDecalMat = new THREE.MeshStandardMaterial({
        map: textures.map,
        color: 0xc2cde8,
        roughness: 0.94,
        metalness: 0.04,
        ...(textures.normalMap
          ? { normalMap: textures.normalMap, normalScale: new THREE.Vector2(0.55, 0.55) }
          : {}),
        ...(textures.emissiveMap
          ? { emissive: 0xffffff, emissiveMap: textures.emissiveMap, emissiveIntensity: 0.45 }
          : {}),
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      this.materials.push(floorDecalMat);

      const emitTiledZone = (
        name: string,
        zones: readonly DungeonFloorZone[],
        col: number,
        gltfRow: number,
        yLift: number,
        tileUnit: number,
      ) => {
        if (zones.length === 0) return;
        const geo = createTrimTileQuad(col, gltfRow);
        this.ownedGeometries.push(geo);
        const matrices: THREE.Matrix4[] = [];
        for (let i = 0; i < zones.length; i++) {
          const z = zones[i];
          const cols = tileUnit > 0 ? Math.max(1, Math.round(z.widthCells / tileUnit)) : 1;
          const rows = tileUnit > 0 ? Math.max(1, Math.round(z.lengthCells / tileUnit)) : 1;
          const tileW = z.widthCells / cols;
          const tileL = z.lengthCells / rows;
          const cosR = Math.cos(z.rotationY);
          const sinR = Math.sin(z.rotationY);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const lx = -z.widthCells * 0.5 + (c + 0.5) * tileW;
              const lz = -z.lengthCells * 0.5 + (r + 0.5) * tileL;
              const wx = z.x * SCALE + lx * cosR + lz * sinR;
              const wz = z.y * SCALE - lx * sinR + lz * cosR;
              dummy.position.set(wx, yLift, wz);
              dummy.rotation.set(0, z.rotationY, 0);
              dummy.scale.set(tileW, 1, tileL);
              dummy.updateMatrix();
              matrices.push(dummy.matrix.clone());
            }
          }
        }
        const inst = new THREE.InstancedMesh(geo, floorDecalMat, matrices.length);
        inst.name = name;
        inst.castShadow = false;
        inst.receiveShadow = true;
        for (let i = 0; i < matrices.length; i++) inst.setMatrixAt(i, matrices[i]);
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingSphere();
        parent.add(inst);
        this.meshes.push(inst);
        dc++;
      };

      // (col=3, row=3) Cracked Basalt Quarry Floor
      emitTiledZone('env_floor_cracked', crackedStones, 3, 3, 0.012, 3.5);
      // (col=3, row=2) Carved Slate-Cyan Mosaic Dais
      emitTiledZone('env_floor_mosaic', mosaics, 3, 2, 0.016, 3.5);
      // (col=2, row=3) Single monumental Rune-Carved Ritual Seal Plaza (untiled 1x1!)
      emitTiledZone('env_floor_ritual_seal', ritualSeals, 2, 3, 0.020, 0);
      // (col=2, row=2) Crimson-Gold Ceremonial Runner Carpet
      emitTiledZone('env_floor_carpet', carpets, 2, 2, 0.024, 3.5);
    }

    // ------------------------------------------------------------------
    // 2. SOFT GROUND CONTACT SHADOWS ANCHORING ALL 3D PROPS INTO FLOOR
    // ------------------------------------------------------------------
    const shadowTex = createContactShadowTexture();
    if (shadowTex) {
      const shadowProps = props.filter(p => PROP_SHADOW_RADIUS[p.kind] !== undefined);
      if (shadowProps.length > 0) {
        this.ownedTextures.push(shadowTex);
        const shadowGeo = new THREE.PlaneGeometry(1, 1);
        shadowGeo.rotateX(-Math.PI / 2);
        this.ownedGeometries.push(shadowGeo);
        const shadowMat = new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        this.materials.push(shadowMat);

        const inst = new THREE.InstancedMesh(shadowGeo, shadowMat, shadowProps.length);
        inst.name = 'env_prop_ground_shadows';
        inst.castShadow = false;
        inst.receiveShadow = false;
        for (let i = 0; i < shadowProps.length; i++) {
          const p = shadowProps[i];
          const [rx, rz] = PROP_SHADOW_RADIUS[p.kind]!;
          dummy.position.set(p.x * SCALE, 0.028, p.y * SCALE);
          dummy.rotation.set(0, p.rotationY, 0);
          dummy.scale.set(rx * p.scale, 1, rz * p.scale);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingSphere();
        parent.add(inst);
        this.meshes.push(inst);
        dc++;
      } else {
        shadowTex.dispose();
      }
    }

    // ------------------------------------------------------------------
    // 3. 14 HANDCRAFTED BLENDER 3D PIXEL-PBR PROPS (INSTANCED)
    // ------------------------------------------------------------------
    const solidMaterial = new THREE.MeshStandardMaterial({
      map: textures.map,
      color: 0xd8e2ff,
      roughness: 1.0,
      metalness: 0.14,
      ...(textures.normalMap
        ? { normalMap: textures.normalMap, normalScale: new THREE.Vector2(0.85, 0.85) }
        : {}),
      ...(textures.roughnessMap ? { roughnessMap: textures.roughnessMap } : {}),
      ...(textures.emissiveMap
        ? { emissive: 0xffffff, emissiveMap: textures.emissiveMap, emissiveIntensity: 1.2 }
        : {}),
    });
    this.materials.push(solidMaterial);

    const cutawayMaterial = buildCutawayMaterial
      ? buildCutawayMaterial(textures)
      : solidMaterial;
    if (cutawayMaterial !== solidMaterial) {
      this.materials.push(cutawayMaterial);
    }

    const byKind = new Map<EnvPropKind, DungeonEnvProp[]>();
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      let list = byKind.get(p.kind);
      if (!list) {
        list = [];
        byKind.set(p.kind, list);
      }
      list.push(p);
    }

    for (const [kind, list] of byKind) {
      const geo = propsKit.geometries.get(kind);
      if (!geo || list.length === 0) continue;

      const mat = CUTAWAY_PROP_KINDS.has(kind) ? cutawayMaterial : solidMaterial;
      const inst = new THREE.InstancedMesh(geo, mat, list.length);
      inst.name = `env_prop_${kind}`;
      inst.castShadow = !NO_CAST_SHADOW_KINDS.has(kind);
      inst.receiveShadow = true;

      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        dummy.position.set(p.x * SCALE, 0, p.y * SCALE);
        dummy.rotation.set(0, p.rotationY, 0);
        dummy.scale.set(p.scale, p.scale, p.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();

      parent.add(inst);
      this.meshes.push(inst);
      dc++;
    }

    this.drawCalls = dc;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (let i = 0; i < this.meshes.length; i++) {
      this.meshes[i].removeFromParent();
      this.meshes[i].dispose();
    }
    this.meshes.length = 0;
    for (let i = 0; i < this.ownedGeometries.length; i++) {
      this.ownedGeometries[i].dispose();
    }
    this.ownedGeometries.length = 0;
    for (let i = 0; i < this.materials.length; i++) {
      this.materials[i].dispose();
    }
    this.materials.length = 0;
    for (let i = 0; i < this.ownedTextures.length; i++) {
      this.ownedTextures[i].dispose();
    }
    this.ownedTextures.length = 0;
  }
}

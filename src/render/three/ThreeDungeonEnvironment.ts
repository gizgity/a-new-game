import * as THREE from 'three';
import type { Point } from '../../game/dungeon/geometry';
import type { GateState } from '../../game/dungeon/queries';
import type { WorldDefinition } from '../../game/dungeon/session';
import { SCALE } from './ThreeCameraRig.js';
import {
  disposeThreeEnvironmentAssets,
  type ThreeEnvironmentAssets,
} from './ThreeEnvironmentAssets.js';
import {
  ThreeEnvPropsLayer,
  disposeThreeEnvPropsKit,
  type ThreeEnvPropTextures,
  type ThreeEnvPropsKit,
} from './ThreeEnvPropsLayer.js';
import type { RoomLightAnchor } from './ThreeLightingAndPost';

const TEX_SIZE = 256;
export const FLOOR_UV_SCALE = 0.25;
export const WALL_UV_SCALE = 0.25;
const WALL_HEIGHT = 3.2;
const PILLAR_HEIGHT = 3.6;
const PILLAR_CENTER_Y = 1.6;
export const PILLAR_TOP_Y = Number((PILLAR_CENTER_Y + PILLAR_HEIGHT * 0.5).toFixed(2));
export const BRAZIER_BOWL_Y = Number((PILLAR_TOP_Y + 0.19).toFixed(2));
export const BRAZIER_FLAME_Y = 3.9;
const GATE_PILLAR_HEIGHT = 3.8;
const GATE_BARRIER_HEIGHT = 3.0;

export interface CutawayUniformHandle {
  value: number;
  onChange?: (value: number) => void;
}

export interface ThreeEnvironmentMaterialFactory {
  createWallMaterial(
    textures: {
      map: THREE.Texture;
      normalMap: THREE.Texture;
      roughnessMap: THREE.Texture;
      emissiveMap?: THREE.Texture;
      emissiveIntensity?: number;
      color?: number;
      roughness?: number;
      metalness?: number;
    },
    playerPos: THREE.Vector3,
    cutawayEnabled?: CutawayUniformHandle,
  ): THREE.Material;
}

interface GateStyle {
  readonly color: number;
  readonly emissiveIntensity: number;
  readonly targetScaleY: number;
  readonly targetOpacity: number;
  readonly hideWhenOpen: boolean;
}

const GATE_STYLES: Record<GateState, GateStyle> = {
  locked: {
    color: 0xff4e50,
    emissiveIntensity: 1.6,
    targetScaleY: 1.0,
    targetOpacity: 0.72,
    hideWhenOpen: false,
  },
  open: {
    color: 0x6bf3d0,
    emissiveIntensity: 2.2,
    targetScaleY: 0.12,
    targetOpacity: 0.85,
    hideWhenOpen: false,
  },
  engaged: {
    color: 0xb86bff,
    emissiveIntensity: 2.4,
    targetScaleY: 1.0,
    targetOpacity: 0.85,
    hideWhenOpen: false,
  },
  cleared: {
    color: 0x63d9f5,
    emissiveIntensity: 1.4,
    targetScaleY: 0.02,
    targetOpacity: 0.0,
    hideWhenOpen: true,
  },
};

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextRand(state: { s: number }): number {
  let x = (state.s += 0x6d2b79f5);
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

function createObsidianMaps(seedText: string): {
  diffuseMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  normalMap: THREE.Texture;
} {
  const rng = { s: hashSeed(seedText || 'obsidian') };
  const cellCount = 24;
  const seedsX = new Float32Array(cellCount);
  const seedsY = new Float32Array(cellCount);
  const cellTilt = new Float32Array(cellCount);
  for (let i = 0; i < cellCount; i++) {
    seedsX[i] = nextRand(rng) * TEX_SIZE;
    seedsY[i] = nextRand(rng) * TEX_SIZE;
    cellTilt[i] = nextRand(rng) * 0.28 + 0.72;
  }

  const height = new Float32Array(TEX_SIZE * TEX_SIZE);
  const crackMask = new Float32Array(TEX_SIZE * TEX_SIZE);

  for (let y = 0; y < TEX_SIZE; y++) {
    for (let x = 0; x < TEX_SIZE; x++) {
      let d1 = 1e9;
      let d2 = 1e9;
      let nearest = 0;
      for (let i = 0; i < cellCount; i++) {
        let dx = Math.abs(x - seedsX[i]);
        let dy = Math.abs(y - seedsY[i]);
        if (dx > TEX_SIZE * 0.5) dx = TEX_SIZE - dx;
        if (dy > TEX_SIZE * 0.5) dy = TEX_SIZE - dy;
        // Fractured geometric Chebyshev-Euclidean blend for angular stone slabs
        const dist = Math.max(dx, dy) * 0.35 + Math.hypot(dx, dy) * 0.65;
        if (dist < d1) {
          d2 = d1;
          d1 = dist;
          nearest = i;
        } else if (dist < d2) {
          d2 = dist;
        }
      }
      const edge = d2 - d1;
      const crack = edge < 3.2 ? 1 - edge / 3.2 : 0;
      const noise =
        Math.sin((x / TEX_SIZE) * Math.PI * 16 + (y / TEX_SIZE) * Math.PI * 8) * 0.04 +
        Math.cos((x / TEX_SIZE) * Math.PI * 12 - (y / TEX_SIZE) * Math.PI * 20) * 0.04;
      const idx = y * TEX_SIZE + x;
      crackMask[idx] = crack;
      height[idx] = Math.max(0, Math.min(1, cellTilt[nearest] * (1 - crack * 0.75) + noise));
    }
  }

  const diffuseBytes = new Uint8Array(TEX_SIZE * TEX_SIZE * 4);
  const roughBytes = new Uint8Array(TEX_SIZE * TEX_SIZE * 4);
  const normalBytes = new Uint8Array(TEX_SIZE * TEX_SIZE * 4);

  for (let y = 0; y < TEX_SIZE; y++) {
    const ym = (y - 1 + TEX_SIZE) % TEX_SIZE;
    const yp = (y + 1) % TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const xm = (x - 1 + TEX_SIZE) % TEX_SIZE;
      const xp = (x + 1) % TEX_SIZE;
      const idx = y * TEX_SIZE + x;
      const p = idx * 4;

      const h = height[idx];
      const crack = crackMask[idx];

      // Cool obsidian stone tones + fractured geometric vein highlights calibrated for PBR linear space
      const vein = crack > 0.18 && crack < 0.48 ? 26 : 0;
      const shade = Math.max(0.38, Math.min(1.0, 0.52 + h * 0.48 - crack * 0.34));
      diffuseBytes[p] = Math.min(255, Math.round(64 * shade + vein * 0.7));
      diffuseBytes[p + 1] = Math.min(255, Math.round(82 * shade + vein * 1.15));
      diffuseBytes[p + 2] = Math.min(255, Math.round(114 * shade + vein * 1.65));
      diffuseBytes[p + 3] = 255;

      // Matte obsidian stone roughness in [0.80 .. 0.96] -> [204 .. 245]
      const rVal = Math.round((0.80 + crack * 0.14 + (1 - h) * 0.04) * 255);
      const clampedR = Math.max(204, Math.min(245, rVal));
      roughBytes[p] = clampedR;
      roughBytes[p + 1] = clampedR;
      roughBytes[p + 2] = clampedR;
      roughBytes[p + 3] = 255;

      // Sobel gradient for tangent-space normal map
      const tl = height[ym * TEX_SIZE + xm];
      const t = height[ym * TEX_SIZE + x];
      const tr = height[ym * TEX_SIZE + xp];
      const l = height[y * TEX_SIZE + xm];
      const r = height[y * TEX_SIZE + xp];
      const bl = height[yp * TEX_SIZE + xm];
      const b = height[yp * TEX_SIZE + x];
      const br = height[yp * TEX_SIZE + xp];

      const gx = (tr + 2 * r + br - (tl + 2 * l + bl)) * 2.2;
      const gy = (bl + 2 * b + br - (tl + 2 * t + tr)) * 2.2;
      const invLen = 1 / Math.hypot(gx, gy, 1);
      normalBytes[p] = Math.round((-gx * invLen * 0.5 + 0.5) * 255);
      normalBytes[p + 1] = Math.round((-gy * invLen * 0.5 + 0.5) * 255);
      normalBytes[p + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      normalBytes[p + 3] = 255;
    }
  }

  const makeTex = (bytes: Uint8Array, colorSpace: THREE.ColorSpace): THREE.Texture => {
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = TEX_SIZE;
      canvas.height = TEX_SIZE;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = ctx.createImageData(TEX_SIZE, TEX_SIZE);
        img.data.set(bytes);
        ctx.putImageData(img, 0, 0);
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = colorSpace;
        tex.needsUpdate = true;
        return tex;
      }
    }
    const tex = new THREE.DataTexture(bytes, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = colorSpace;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    diffuseMap: makeTex(diffuseBytes, THREE.SRGBColorSpace),
    roughnessMap: makeTex(roughBytes, THREE.NoColorSpace),
    normalMap: makeTex(normalBytes, THREE.NoColorSpace),
  };
}

function createRitualTexture(): THREE.Texture {
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = TEX_SIZE;
    canvas.height = TEX_SIZE;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const cx = TEX_SIZE * 0.5;
      const cy = TEX_SIZE * 0.5;
      ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);

      // Soft outer halo
      const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 124);
      grad.addColorStop(0, 'rgba(255,255,255,0.18)');
      grad.addColorStop(0.65, 'rgba(255,255,255,0.08)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 124, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 3;

      // Fractured concentric rings (broken arc segments)
      for (const [radius, segments, gap] of [
        [110, 6, 0.14],
        [86, 4, 0.22],
        [52, 8, 0.18],
      ] as const) {
        const step = (Math.PI * 2) / segments;
        for (let i = 0; i < segments; i++) {
          const a0 = i * step + gap;
          const a1 = (i + 1) * step - gap;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, a0, a1);
          ctx.stroke();
        }
      }

      // Nested fractured octagon & diamond
      ctx.lineWidth = 2;
      for (const [sides, r, rot] of [
        [8, 98, Math.PI / 8],
        [4, 72, 0],
        [4, 72, Math.PI / 4],
      ] as const) {
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = rot + (i / sides) * Math.PI * 2;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Cardinal rune ticks
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
        ctx.lineTo(cx + Math.cos(a) * 116, cy + Math.sin(a) * 116);
        ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    }
  }

  // Headless fallback ring texture
  const bytes = new Uint8Array(TEX_SIZE * TEX_SIZE * 4);
  const half = TEX_SIZE * 0.5;
  for (let y = 0; y < TEX_SIZE; y++) {
    for (let x = 0; x < TEX_SIZE; x++) {
      const dist = Math.hypot(x - half, y - half) / half;
      const ring = Math.abs(dist - 0.82) < 0.05 || Math.abs(dist - 0.55) < 0.04 ? 255 : 0;
      const p = (y * TEX_SIZE + x) * 4;
      bytes[p] = ring;
      bytes[p + 1] = ring;
      bytes[p + 2] = ring;
      bytes[p + 3] = ring;
    }
  }
  const tex = new THREE.DataTexture(bytes, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildGreedyFloorGeometry(world: WorldDefinition): THREE.BufferGeometry {
  const { width, height, rows } = world.grid;
  const mask = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = rows[y] ?? '';
    for (let x = 0; x < width; x++) {
      mask[y * width + x] = row[x] === '1' ? 1 : 0;
    }
  }

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vertexOffset = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x] !== 1) continue;

      let rw = 1;
      while (x + rw < width && mask[y * width + (x + rw)] === 1) {
        rw++;
      }

      let rh = 1;
      outer: while (y + rh < height) {
        const rowOffset = (y + rh) * width;
        for (let dx = 0; dx < rw; dx++) {
          if (mask[rowOffset + x + dx] !== 1) break outer;
        }
        rh++;
      }

      for (let dy = 0; dy < rh; dy++) {
        const rowOffset = (y + dy) * width;
        for (let dx = 0; dx < rw; dx++) {
          mask[rowOffset + x + dx] = 0;
        }
      }

      const x0 = x;
      const z0 = y;
      const x1 = x + rw;
      const z1 = y + rh;

      positions.push(
        x0, 0, z0,
        x0, 0, z1,
        x1, 0, z1,
        x1, 0, z0,
      );
      normals.push(
        0, 1, 0,
        0, 1, 0,
        0, 1, 0,
        0, 1, 0,
      );
      uvs.push(
        x0 * FLOOR_UV_SCALE, z0 * FLOOR_UV_SCALE,
        x0 * FLOOR_UV_SCALE, z1 * FLOOR_UV_SCALE,
        x1 * FLOOR_UV_SCALE, z1 * FLOOR_UV_SCALE,
        x1 * FLOOR_UV_SCALE, z0 * FLOOR_UV_SCALE,
      );
      indices.push(
        vertexOffset, vertexOffset + 1, vertexOffset + 2,
        vertexOffset, vertexOffset + 2, vertexOffset + 3,
      );
      vertexOffset += 4;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

function createObsidianWallMaterial(
  maps: { diffuseMap: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: maps.diffuseMap,
    color: 0xd0dcff,
    roughness: 0.92,
    metalness: 0.05,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: maps.roughnessMap,
  });
}

function applyWebGLCutawayShader(
  mat: THREE.MeshStandardMaterial,
  playerPosUniform: { value: THREE.Vector3 },
  cutawayUniform: { value: number },
): void {
  mat.onBeforeCompile = shader => {
    shader.uniforms.uPlayerPos = playerPosUniform;
    shader.uniforms.uCutawayEnabled = cutawayUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vCutWorldPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
vec4 cutWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  cutWp = instanceMatrix * cutWp;
#endif
cutWp = modelMatrix * cutWp;
vCutWorldPos = cutWp.xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 uPlayerPos;
uniform float uCutawayEnabled;
varying vec3 vCutWorldPos;`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
if (uCutawayEnabled > 0.5 && vCutWorldPos.z > uPlayerPos.z + 0.15 && vCutWorldPos.y > 0.48) {
  vec2 cutRel = vec2((vCutWorldPos.x - uPlayerPos.x) * 0.58, (vCutWorldPos.z - (uPlayerPos.z + 1.85)) * 0.42);
  float cutFade = smoothstep(0.95, 2.35, length(cutRel));
  float bx = mod(floor(gl_FragCoord.x), 4.0);
  float by = mod(floor(gl_FragCoord.y), 4.0);
  float x0 = mod(bx, 2.0);
  float y0 = mod(by, 2.0);
  float x1 = floor(bx * 0.5);
  float y1 = floor(by * 0.5);
  float bayer = ((abs(x0 - y0) * 2.0 + y0) * 4.0 + (abs(x1 - y1) * 2.0 + y1)) / 16.0;
  if (bayer >= cutFade) discard;
}`,
      );
  };
  mat.customProgramCacheKey = () => 'hd2d-wall-cutaway-v2';
}

function buildMergedWallGeometry(
  wallMask: Uint8Array,
  padW: number,
  padH: number,
): { sidesGeo: THREE.BufferGeometry | null; capsGeo: THREE.BufferGeometry | null } {
  const sPos: number[] = [];
  const sNorm: number[] = [];
  const sUv: number[] = [];
  const sIdx: number[] = [];
  let sOff = 0;

  const isWall = (px: number, py: number): boolean =>
    px >= 0 && py >= 0 && px < padW && py < padH && wallMask[py * padW + px] === 1;

  const pushSideQuad = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number,
    dx: number, dy: number, dz: number,
    nx: number, ny: number, nz: number,
    u0: number, u1: number,
  ) => {
    sPos.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz);
    sNorm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    sUv.push(u0, 0, u1, 0, u1, 1, u0, 1);
    sIdx.push(sOff, sOff + 1, sOff + 2, sOff, sOff + 2, sOff + 3);
    sOff += 4;
  };

  for (let py = 0; py < padH; py++) {
    for (let px = 0; px < padW; px++) {
      if (wallMask[py * padW + px] !== 1) continue;
      const x0 = px - 1;
      const z0 = py - 1;
      const x1 = x0 + 1;
      const z1 = z0 + 1;

      // North face (-Z)
      if (!isWall(px, py - 1)) {
        pushSideQuad(
          x1, -0.15, z0, x0, -0.15, z0, x0, WALL_HEIGHT, z0, x1, WALL_HEIGHT, z0,
          0, 0, -1,
          x0 * WALL_UV_SCALE, x1 * WALL_UV_SCALE,
        );
      }
      // South face (+Z)
      if (!isWall(px, py + 1)) {
        pushSideQuad(
          x0, -0.15, z1, x1, -0.15, z1, x1, WALL_HEIGHT, z1, x0, WALL_HEIGHT, z1,
          0, 0, 1,
          x0 * WALL_UV_SCALE, x1 * WALL_UV_SCALE,
        );
      }
      // West face (-X)
      if (!isWall(px - 1, py)) {
        pushSideQuad(
          x0, -0.15, z0, x0, -0.15, z1, x0, WALL_HEIGHT, z1, x0, WALL_HEIGHT, z0,
          -1, 0, 0,
          z0 * WALL_UV_SCALE, z1 * WALL_UV_SCALE,
        );
      }
      // East face (+X)
      if (!isWall(px + 1, py)) {
        pushSideQuad(
          x1, -0.15, z1, x1, -0.15, z0, x1, WALL_HEIGHT, z0, x1, WALL_HEIGHT, z1,
          1, 0, 0,
          z0 * WALL_UV_SCALE, z1 * WALL_UV_SCALE,
        );
      }
    }
  }

  // Greedy-merged horizontal wall top caps at y = WALL_HEIGHT
  const visited = new Uint8Array(padW * padH);
  const cPos: number[] = [];
  const cNorm: number[] = [];
  const cUv: number[] = [];
  const cIdx: number[] = [];
  let cOff = 0;

  for (let py = 0; py < padH; py++) {
    for (let px = 0; px < padW; px++) {
      const startIdx = py * padW + px;
      if (wallMask[startIdx] !== 1 || visited[startIdx]) continue;

      let rw = 1;
      while (px + rw < padW && wallMask[py * padW + px + rw] === 1 && !visited[py * padW + px + rw]) {
        rw++;
      }
      let rh = 1;
      outer: while (py + rh < padH) {
        for (let dx = 0; dx < rw; dx++) {
          const idx = (py + rh) * padW + px + dx;
          if (wallMask[idx] !== 1 || visited[idx]) break outer;
        }
        rh++;
      }
      for (let dy = 0; dy < rh; dy++) {
        for (let dx = 0; dx < rw; dx++) {
          visited[(py + dy) * padW + px + dx] = 1;
        }
      }

      const x0 = px - 1;
      const z0 = py - 1;
      const x1 = x0 + rw;
      const z1 = z0 + rh;

      cPos.push(
        x0, WALL_HEIGHT, z0,
        x0, WALL_HEIGHT, z1,
        x1, WALL_HEIGHT, z1,
        x1, WALL_HEIGHT, z0,
      );
      cNorm.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
      cUv.push(
        x0 * FLOOR_UV_SCALE, z0 * FLOOR_UV_SCALE,
        x0 * FLOOR_UV_SCALE, z1 * FLOOR_UV_SCALE,
        x1 * FLOOR_UV_SCALE, z1 * FLOOR_UV_SCALE,
        x1 * FLOOR_UV_SCALE, z0 * FLOOR_UV_SCALE,
      );
      cIdx.push(cOff, cOff + 1, cOff + 2, cOff, cOff + 2, cOff + 3);
      cOff += 4;
    }
  }

  let sidesGeo: THREE.BufferGeometry | null = null;
  if (sPos.length > 0) {
    sidesGeo = new THREE.BufferGeometry();
    sidesGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    sidesGeo.setAttribute('normal', new THREE.Float32BufferAttribute(sNorm, 3));
    sidesGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sUv, 2));
    sidesGeo.setIndex(sIdx);
    sidesGeo.computeBoundingSphere();
  }

  let capsGeo: THREE.BufferGeometry | null = null;
  if (cPos.length > 0) {
    capsGeo = new THREE.BufferGeometry();
    capsGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    capsGeo.setAttribute('normal', new THREE.Float32BufferAttribute(cNorm, 3));
    capsGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUv, 2));
    capsGeo.setIndex(cIdx);
    capsGeo.computeBoundingSphere();
  }

  return { sidesGeo, capsGeo };
}

function brazierFlameHdr(colorHex: number): number {
  return colorHex === 0x5ce8ff ? 2.05 : 2.15;
}

/**
 * Builds and updates the 3D obsidian dungeon environment from WorldDefinition within <= 8 draw calls.
 */
export class ThreeDungeonEnvironment {
  readonly group = new THREE.Group();
  readonly drawCalls: number;

  private readonly floorMesh: THREE.Mesh;
  private readonly wallSidesMesh: THREE.Mesh | null = null;
  private readonly wallCapsMesh: THREE.Mesh | null = null;
  private readonly pillarsMesh: THREE.InstancedMesh | null = null;
  private readonly gatePillarsMesh: THREE.InstancedMesh;
  private readonly gateBarrierMesh: THREE.Mesh;
  private readonly gateBarrierMat: THREE.MeshStandardMaterial;
  private readonly ritualMesh: THREE.InstancedMesh | null = null;
  private readonly brazierBowlMesh: THREE.InstancedMesh | null = null;
  private readonly brazierFlameMesh: THREE.InstancedMesh | null = null;
  readonly lightAnchors: RoomLightAnchor[] = [];

  private readonly envAssets: ThreeEnvironmentAssets | null;
  private readonly fallbackMaps: {
    readonly diffuseMap: THREE.Texture;
    readonly roughnessMap: THREE.Texture;
    readonly normalMap: THREE.Texture;
    readonly ritualMap: THREE.Texture;
  } | null;

  private readonly floorMaterial: THREE.MeshStandardMaterial;
  private readonly wallMaterial: THREE.Material;
  private readonly wallTopMaterial: THREE.Material;
  private readonly gatePillarMaterial: THREE.MeshStandardMaterial;
  private readonly ritualMaterial: THREE.MeshBasicMaterial | null = null;
  private readonly brazierBowlMaterial: THREE.MeshStandardMaterial | null = null;
  private readonly brazierFlameMaterial: THREE.MeshBasicMaterial | null = null;

  private readonly playerPos = { value: new THREE.Vector3() };
  private readonly cutawayUniform = { value: 1.0 };
  private readonly cutawayHandles: CutawayUniformHandle[] = [];
  private readonly scratchColor = new THREE.Color();
  private roomTimeSec = 0;
  private brazierFlickerAccumSec = 0;

  private activeGateState: GateState | null = null;
  private currentGateScaleY = 1.0;
  private currentGateOpacity = 0.72;
  private targetGateScaleY = 1.0;
  private targetGateOpacity = 0.72;
  private hideGateWhenSettled = false;
  private readonly propsKit: ThreeEnvPropsKit | null;
  private readonly envPropsLayer: ThreeEnvPropsLayer | null = null;
  private disposed = false;

  constructor(
    scene: THREE.Scene,
    world: WorldDefinition,
    sessionToken: string,
    materialFactory?: ThreeEnvironmentMaterialFactory,
    envAssets: ThreeEnvironmentAssets | null = null,
    propsKit: ThreeEnvPropsKit | null = null,
  ) {
    this.envAssets = envAssets;
    this.propsKit = propsKit;
    if (envAssets) {
      this.fallbackMaps = null;
    } else {
      const obsidian = createObsidianMaps(sessionToken);
      this.fallbackMaps = {
        diffuseMap: obsidian.diffuseMap,
        roughnessMap: obsidian.roughnessMap,
        normalMap: obsidian.normalMap,
        ritualMap: createRitualTexture(),
      };
    }

    this.playerPos.value.set(world.layout.entry.x * SCALE, 0, world.layout.entry.y * SCALE);

    // 1. Greedy-merged PBR obsidian floor (1 draw call, matte fractured stone — emissive kept below Bloom threshold)
    const floorGeo = buildGreedyFloorGeometry(world);
    this.floorMaterial = envAssets
      ? new THREE.MeshStandardMaterial({
          map: envAssets.floor.diffuse,
          color: 0xd0dcff,
          roughness: 1.0,
          metalness: 0.04,
          normalMap: envAssets.floor.normal,
          normalScale: new THREE.Vector2(0.7, 0.7),
          roughnessMap: envAssets.floor.roughness,
          emissive: 0xffffff,
          emissiveMap: envAssets.floor.emissive,
          emissiveIntensity: 0.12,
        })
      : new THREE.MeshStandardMaterial({
          map: this.fallbackMaps!.diffuseMap,
          color: 0xd0dcff,
          roughness: 0.94,
          metalness: 0.04,
          normalMap: this.fallbackMaps!.normalMap,
          normalScale: new THREE.Vector2(0.7, 0.7),
          roughnessMap: this.fallbackMaps!.roughnessMap,
        });
    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMaterial);
    this.floorMesh.receiveShadow = true;
    this.floorMesh.castShadow = false;
    this.group.add(this.floorMesh);

    // 2. Merged World-Space UV Walls (vertical 3-tier masonry + dark roof cap) + Dynamic South Wall Cutaway
    if (materialFactory) {
      const sideHandle: CutawayUniformHandle = { value: this.cutawayUniform.value };
      const capHandle: CutawayUniformHandle = { value: this.cutawayUniform.value };
      this.cutawayHandles.push(sideHandle, capHandle);
      this.wallMaterial = materialFactory.createWallMaterial(
        envAssets
          ? {
              map: envAssets.wall.diffuse,
              normalMap: envAssets.wall.normal,
              roughnessMap: envAssets.wall.roughness,
              emissiveMap: envAssets.wall.emissive,
              emissiveIntensity: 0.15,
            }
          : {
              map: this.fallbackMaps!.diffuseMap,
              normalMap: this.fallbackMaps!.normalMap,
              roughnessMap: this.fallbackMaps!.roughnessMap,
            },
        this.playerPos.value,
        sideHandle,
      );
      this.wallTopMaterial = materialFactory.createWallMaterial(
        envAssets
          ? {
              map: envAssets.floor.diffuse,
              normalMap: envAssets.floor.normal,
              roughnessMap: envAssets.floor.roughness,
              color: 0x4c5d7a,
              roughness: 0.96,
              metalness: 0.02,
            }
          : {
              map: this.fallbackMaps!.diffuseMap,
              normalMap: this.fallbackMaps!.normalMap,
              roughnessMap: this.fallbackMaps!.roughnessMap,
              color: 0x4c5d7a,
              roughness: 0.96,
              metalness: 0.02,
            },
        this.playerPos.value,
        capHandle,
      );
    } else if (envAssets) {
      const sideMat = new THREE.MeshStandardMaterial({
        map: envAssets.wall.diffuse,
        color: 0xd0dcff,
        roughness: 1.0,
        metalness: 0.05,
        normalMap: envAssets.wall.normal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: envAssets.wall.roughness,
        emissive: 0xffffff,
        emissiveMap: envAssets.wall.emissive,
        emissiveIntensity: 0.15,
      });
      applyWebGLCutawayShader(sideMat, this.playerPos, this.cutawayUniform);
      this.wallMaterial = sideMat;

      const capMat = new THREE.MeshStandardMaterial({
        map: envAssets.floor.diffuse,
        color: 0x4c5d7a,
        roughness: 0.96,
        metalness: 0.02,
        normalMap: envAssets.floor.normal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: envAssets.floor.roughness,
      });
      applyWebGLCutawayShader(capMat, this.playerPos, this.cutawayUniform);
      this.wallTopMaterial = capMat;
    } else {
      const sideMat = createObsidianWallMaterial(this.fallbackMaps!);
      applyWebGLCutawayShader(sideMat, this.playerPos, this.cutawayUniform);
      this.wallMaterial = sideMat;

      const capMat = createObsidianWallMaterial(this.fallbackMaps!);
      capMat.color.setHex(0x36445e);
      applyWebGLCutawayShader(capMat, this.playerPos, this.cutawayUniform);
      this.wallTopMaterial = capMat;
    }

    const gridW = world.grid.width;
    const gridH = world.grid.height;
    const rows = world.grid.rows;
    const isOpen = (gx: number, gy: number): boolean =>
      gx >= 0 && gy >= 0 && gx < gridW && gy < gridH && rows[gy]?.[gx] === '1';

    // Pad 1 cell around grid so outer room borders always have airtight full-height walls
    const padW = gridW + 2;
    const padH = gridH + 2;
    const wallMask = new Uint8Array(padW * padH);
    const pillarPoints: { x: number; z: number; fullHeight: boolean }[] = [];

    for (let gy = -1; gy <= gridH; gy++) {
      for (let gx = -1; gx <= gridW; gx++) {
        if (isOpen(gx, gy)) continue;
        const n = isOpen(gx, gy - 1);
        const s = isOpen(gx, gy + 1);
        const w = isOpen(gx - 1, gy);
        const e = isOpen(gx + 1, gy);
        const nw = isOpen(gx - 1, gy - 1);
        const ne = isOpen(gx + 1, gy - 1);
        const sw = isOpen(gx - 1, gy + 1);
        const se = isOpen(gx + 1, gy + 1);
        if (!n && !s && !w && !e && !nw && !ne && !sw && !se) continue;

        wallMask[(gy + 1) * padW + (gx + 1)] = 1;

        const isPureSouth =
          (n && !s && !w && !e) ||
          (!n && !s && !w && !e && (nw || ne) && !sw && !se);

        // Place architectural corner pillars at true 90° wall corners (outer or inner)
        const cardCount = (n ? 1 : 0) + (s ? 1 : 0) + (w ? 1 : 0) + (e ? 1 : 0);
        const isInnerCorner = cardCount === 0;
        const isOuterCorner = (n || s) && (w || e);
        if (isInnerCorner || isOuterCorner) {
          pillarPoints.push({
            x: gx + 0.5,
            z: gy + 0.5,
            fullHeight: !isPureSouth,
          });
        }
      }
    }

    const dummy = new THREE.Object3D();
    let dc = 1;
    const { sidesGeo, capsGeo } = buildMergedWallGeometry(wallMask, padW, padH);
    if (sidesGeo) {
      this.wallSidesMesh = new THREE.Mesh(sidesGeo, this.wallMaterial);
      this.wallSidesMesh.castShadow = true;
      this.wallSidesMesh.receiveShadow = true;
      this.group.add(this.wallSidesMesh);
      dc++;
    }
    if (capsGeo) {
      this.wallCapsMesh = new THREE.Mesh(capsGeo, this.wallTopMaterial);
      this.wallCapsMesh.castShadow = false;
      this.wallCapsMesh.receiveShadow = true;
      this.group.add(this.wallCapsMesh);
      dc++;
    }

    if (pillarPoints.length > 0) {
      const pillarGeo = new THREE.CylinderGeometry(0.58, 0.66, PILLAR_HEIGHT, 8);
      this.pillarsMesh = new THREE.InstancedMesh(pillarGeo, this.wallMaterial, pillarPoints.length);
      this.pillarsMesh.castShadow = true;
      this.pillarsMesh.receiveShadow = true;
      for (let i = 0; i < pillarPoints.length; i++) {
        const pt = pillarPoints[i];
        dummy.position.set(pt.x, PILLAR_CENTER_Y, pt.z);
        dummy.rotation.set(0, Math.PI / 8, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        this.pillarsMesh.setMatrixAt(i, dummy.matrix);
      }
      this.pillarsMesh.instanceMatrix.needsUpdate = true;
      this.group.add(this.pillarsMesh);
      dc++;
    }

    // 3. Boss Gate (2 draw calls: 1 instanced pillars + 1 energy barrier)
    const gate = world.layout.gate;
    const end0 = world.layout.gateEnds[0];
    const end1 = world.layout.gateEnds[1];
    const dx = (end1.x - end0.x) * SCALE;
    const dz = (end1.y - end0.y) * SCALE;
    const span = Math.max(2, Math.hypot(dx, dz));
    const gateYaw = Math.atan2(-dz, dx);

    this.gatePillarMaterial = envAssets
      ? new THREE.MeshStandardMaterial({
          map: envAssets.wall.diffuse,
          color: 0xc2d0f4,
          roughness: 1.0,
          metalness: 0.08,
          normalMap: envAssets.wall.normal,
          normalScale: new THREE.Vector2(0.75, 0.75),
          roughnessMap: envAssets.wall.roughness,
        })
      : new THREE.MeshStandardMaterial({
          map: this.fallbackMaps!.diffuseMap,
          color: 0xc2d0f4,
          roughness: 0.88,
          metalness: 0.08,
          normalMap: this.fallbackMaps!.normalMap,
          normalScale: new THREE.Vector2(0.75, 0.75),
          roughnessMap: this.fallbackMaps!.roughnessMap,
        });

    const gatePillarGeo = new THREE.CylinderGeometry(0.65, 0.78, GATE_PILLAR_HEIGHT, 8);
    this.gatePillarsMesh = new THREE.InstancedMesh(gatePillarGeo, this.gatePillarMaterial, 2);
    this.gatePillarsMesh.castShadow = true;
    this.gatePillarsMesh.receiveShadow = true;
    for (let i = 0; i < 2; i++) {
      const end = world.layout.gateEnds[i];
      dummy.position.set(end.x * SCALE, GATE_PILLAR_HEIGHT * 0.5 - 0.2, end.y * SCALE);
      dummy.rotation.set(0, gateYaw + Math.PI / 8, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      this.gatePillarsMesh.setMatrixAt(i, dummy.matrix);
    }
    this.gatePillarsMesh.instanceMatrix.needsUpdate = true;
    this.group.add(this.gatePillarsMesh);
    dc++;

    const gateRepeatX = Math.max(1, Math.round(span * 0.5));
    if (envAssets) {
      envAssets.gateBarrier.diffuse.repeat.set(gateRepeatX, 1);
      envAssets.gateBarrier.emissive.repeat.set(gateRepeatX, 1);
    }

    const barrierGeo = new THREE.BoxGeometry(span, GATE_BARRIER_HEIGHT, 0.26);
    this.gateBarrierMat = new THREE.MeshStandardMaterial({
      ...(envAssets
        ? {
            map: envAssets.gateBarrier.diffuse,
            emissiveMap: envAssets.gateBarrier.emissive,
          }
        : {}),
      color: GATE_STYLES.locked.color,
      emissive: GATE_STYLES.locked.color,
      emissiveIntensity: GATE_STYLES.locked.emissiveIntensity,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: GATE_STYLES.locked.targetOpacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.gateBarrierMesh = new THREE.Mesh(barrierGeo, this.gateBarrierMat);
    this.gateBarrierMesh.position.set(gate.x * SCALE, GATE_BARRIER_HEIGHT * 0.5, gate.y * SCALE);
    this.gateBarrierMesh.rotation.y = gateYaw;
    this.group.add(this.gateBarrierMesh);
    dc++;

    // 4. Emissive Ritual Circles (1 instanced draw call — kept below Bloom threshold 1.85)
    const rituals: { x: number; z: number; scale: number; colorHex: number; hdr: number }[] = [
      {
        x: (world.layout.entry.x + world.layout.entryHeading.x * 128) * SCALE,
        z: (world.layout.entry.y + world.layout.entryHeading.y * 128) * SCALE,
        scale: 5.0,
        colorHex: 0x63d9f5,
        hdr: 0.85,
      },
      {
        x: world.layout.boss.x * SCALE,
        z: world.layout.boss.y * SCALE,
        scale: 8.0,
        colorHex: 0xb86bff,
        hdr: 0.95,
      },
    ];

    const degree = new Map<string, number>();
    for (const edge of world.layout.edges) {
      degree.set(edge.from, (degree.get(edge.from) ?? 0) + 1);
      degree.set(edge.to, (degree.get(edge.to) ?? 0) + 1);
    }
    for (const reg of world.layout.regions) {
      if ((degree.get(reg.id) ?? 0) >= 3) {
        rituals.push({
          x: reg.x * SCALE,
          z: reg.y * SCALE,
          scale: 4.5,
          colorHex: 0xff9f43,
          hdr: 0.8,
        });
      }
    }

    if (rituals.length > 0) {
      const ritualGeo = new THREE.PlaneGeometry(1, 1);
      ritualGeo.rotateX(-Math.PI / 2);
      this.ritualMaterial = new THREE.MeshBasicMaterial({
        map: envAssets ? envAssets.ritualEmissive : this.fallbackMaps!.ritualMap,
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.ritualMesh = new THREE.InstancedMesh(ritualGeo, this.ritualMaterial, rituals.length);
      const color = new THREE.Color();
      for (let i = 0; i < rituals.length; i++) {
        const r = rituals[i];
        dummy.position.set(r.x, 0.02, r.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(r.scale, 1, r.scale);
        dummy.updateMatrix();
        this.ritualMesh.setMatrixAt(i, dummy.matrix);
        color.setHex(r.colorHex).multiplyScalar(r.hdr);
        this.ritualMesh.setColorAt(i, color);
      }
      this.ritualMesh.instanceMatrix.needsUpdate = true;
      if (this.ritualMesh.instanceColor) {
        this.ritualMesh.instanceColor.needsUpdate = true;
      }
      this.group.add(this.ritualMesh);
      dc++;
    }

    // 5. Glowing Occult Pillar Braziers (3D octagonal bowl + flame core placed on full-height pillars)
    const brazierPalette = [0xffa448, 0x5ce8ff, 0xffa448, 0xb874ff] as const;
    const minBrazierDistSq = 9.5 * 9.5;
    for (const pt of pillarPoints) {
      if (!pt.fullHeight) continue;
      let tooClose = false;
      for (const existing of this.lightAnchors) {
        const dxB = existing.x - pt.x;
        const dzB = existing.z - pt.z;
        if (dxB * dxB + dzB * dzB < minBrazierDistSq) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) {
        this.lightAnchors.push({
          x: pt.x,
          z: pt.z,
          color: brazierPalette[this.lightAnchors.length % brazierPalette.length],
        });
      }
    }
    if (this.lightAnchors.length > 0) {
      const bowlGeo = new THREE.CylinderGeometry(0.46, 0.30, 0.42, 8);
      this.brazierBowlMaterial = envAssets
        ? new THREE.MeshStandardMaterial({
            map: envAssets.brazier.diffuse,
            color: 0xd0dcff,
            roughness: 1.0,
            metalness: 0.15,
            normalMap: envAssets.brazier.normal,
            normalScale: new THREE.Vector2(0.75, 0.75),
            roughnessMap: envAssets.brazier.roughness,
          })
        : new THREE.MeshStandardMaterial({
            color: 0x243042,
            roughness: 0.85,
            metalness: 0.15,
          });
      this.brazierBowlMesh = new THREE.InstancedMesh(
        bowlGeo,
        this.brazierBowlMaterial,
        this.lightAnchors.length,
      );
      this.brazierBowlMesh.castShadow = false;
      this.brazierBowlMesh.receiveShadow = true;

      const flameGeo = new THREE.OctahedronGeometry(0.30, 0);
      this.brazierFlameMaterial = envAssets
        ? new THREE.MeshBasicMaterial({
            map: envAssets.brazier.flameEmissive,
            color: 0xffffff,
            transparent: true,
            alphaTest: 0.15,
          })
        : new THREE.MeshBasicMaterial({ color: 0xffffff });
      this.brazierFlameMesh = new THREE.InstancedMesh(
        flameGeo,
        this.brazierFlameMaterial,
        this.lightAnchors.length,
      );

      const bColor = new THREE.Color();
      for (let i = 0; i < this.lightAnchors.length; i++) {
        const a = this.lightAnchors[i];

        dummy.position.set(a.x, BRAZIER_BOWL_Y, a.z);
        dummy.rotation.set(0, Math.PI / 8, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        this.brazierBowlMesh.setMatrixAt(i, dummy.matrix);

        dummy.position.set(a.x, BRAZIER_FLAME_Y, a.z);
        dummy.rotation.set(0, (i * Math.PI) / 4, 0);
        dummy.scale.set(0.78, 1.35, 0.78);
        dummy.updateMatrix();
        this.brazierFlameMesh.setMatrixAt(i, dummy.matrix);

        bColor.setHex(a.color).multiplyScalar(brazierFlameHdr(a.color));
        this.brazierFlameMesh.setColorAt(i, bColor);
      }
      this.brazierBowlMesh.instanceMatrix.needsUpdate = true;
      this.brazierFlameMesh.instanceMatrix.needsUpdate = true;
      if (this.brazierFlameMesh.instanceColor) {
        this.brazierFlameMesh.instanceColor.needsUpdate = true;
      }
      this.group.add(this.brazierBowlMesh);
      this.group.add(this.brazierFlameMesh);
      dc += 2;
    }

    if (propsKit && world.decorationSeed !== undefined && Array.isArray(world.packAnchors)) {
      const buildCutawayPropMat = (textures: ThreeEnvPropTextures): THREE.Material => {
        if (materialFactory && textures.normalMap && textures.roughnessMap) {
          const handle: CutawayUniformHandle = { value: this.cutawayUniform.value };
          this.cutawayHandles.push(handle);
          return materialFactory.createWallMaterial(
            {
              map: textures.map,
              normalMap: textures.normalMap,
              roughnessMap: textures.roughnessMap,
              emissiveMap: textures.emissiveMap,
              emissiveIntensity: 1.2,
              color: 0xd8e2ff,
              roughness: 1.0,
              metalness: 0.14,
            },
            this.playerPos.value,
            handle,
          );
        }
        const mat = new THREE.MeshStandardMaterial({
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
        applyWebGLCutawayShader(mat, this.playerPos, this.cutawayUniform);
        return mat;
      };
      this.envPropsLayer = new ThreeEnvPropsLayer(this.group, world, propsKit, buildCutawayPropMat);
      dc += this.envPropsLayer.drawCalls;
      for (let i = 0; i < this.envPropsLayer.lightAnchors.length; i++) {
        this.lightAnchors.push(this.envPropsLayer.lightAnchors[i]);
      }
    }

    this.drawCalls = dc;
    scene.add(this.group);
    this.applyGateTarget('locked', true);
  }

  private applyGateTarget(gate: GateState, immediate: boolean): void {
    const style = GATE_STYLES[gate];
    this.activeGateState = gate;
    this.gateBarrierMat.color.setHex(style.color);
    this.gateBarrierMat.emissive.setHex(style.color);
    this.gateBarrierMat.emissiveIntensity = style.emissiveIntensity;
    this.targetGateScaleY = style.targetScaleY;
    this.targetGateOpacity = style.targetOpacity;
    this.hideGateWhenSettled = style.hideWhenOpen;

    if (immediate) {
      this.currentGateScaleY = style.targetScaleY;
      this.currentGateOpacity = style.targetOpacity;
      this.gateBarrierMesh.scale.y = this.currentGateScaleY;
      this.gateBarrierMesh.position.y = GATE_BARRIER_HEIGHT * 0.5 * this.currentGateScaleY;
      this.gateBarrierMat.opacity = this.currentGateOpacity;
      this.gateBarrierMesh.visible = !style.hideWhenOpen;
    } else if (!style.hideWhenOpen) {
      this.gateBarrierMesh.visible = true;
    }
  }

  /**
   * Updates south-wall occlusion uniform and animates boss gate transitions.
   */
  update(gate: GateState, playerWorld: Point, deltaMs: number): void {
    if (this.disposed) return;

    this.playerPos.value.set(playerWorld.x * SCALE, 0, playerWorld.y * SCALE);

    if (gate !== this.activeGateState) {
      this.applyGateTarget(gate, this.activeGateState === null);
    }

    const dtSec = Math.max(0, Math.min(0.1, deltaMs / 1000));
    this.roomTimeSec += dtSec;
    this.brazierFlickerAccumSec += dtSec;

    if (
      this.brazierFlameMesh &&
      this.lightAnchors.length > 0 &&
      this.brazierFlickerAccumSec >= 0.066
    ) {
      this.brazierFlickerAccumSec = 0;
      for (let i = 0; i < this.lightAnchors.length; i++) {
        const a = this.lightAnchors[i];
        const flicker = 1 + 0.07 * Math.sin(this.roomTimeSec * 4.5 + i * 1.9);
        this.scratchColor
          .setHex(a.color)
          .multiplyScalar(brazierFlameHdr(a.color) * flicker);
        this.brazierFlameMesh.setColorAt(i, this.scratchColor);
      }
      if (this.brazierFlameMesh.instanceColor) {
        this.brazierFlameMesh.instanceColor.needsUpdate = true;
      }
    }

    const blend = dtSec > 0 ? 1 - Math.exp(-dtSec * 12) : 1;

    if (
      Math.abs(this.currentGateScaleY - this.targetGateScaleY) > 0.002 ||
      Math.abs(this.currentGateOpacity - this.targetGateOpacity) > 0.002
    ) {
      this.currentGateScaleY += (this.targetGateScaleY - this.currentGateScaleY) * blend;
      this.currentGateOpacity += (this.targetGateOpacity - this.currentGateOpacity) * blend;
      if (Math.abs(this.currentGateScaleY - this.targetGateScaleY) <= 0.002) {
        this.currentGateScaleY = this.targetGateScaleY;
      }
      if (Math.abs(this.currentGateOpacity - this.targetGateOpacity) <= 0.002) {
        this.currentGateOpacity = this.targetGateOpacity;
      }
      this.gateBarrierMesh.scale.y = Math.max(0.01, this.currentGateScaleY);
      this.gateBarrierMesh.position.y = GATE_BARRIER_HEIGHT * 0.5 * this.currentGateScaleY;
      this.gateBarrierMat.opacity = this.currentGateOpacity;
    }

    if (this.hideGateWhenSettled && this.currentGateOpacity <= 0.02) {
      this.gateBarrierMesh.visible = false;
    }
  }

  isCutawayEnabled(): boolean {
    return this.cutawayUniform.value > 0.5;
  }

  setCutawayEnabled(enabled: boolean): void {
    const next = enabled ? 1.0 : 0.0;
    this.cutawayUniform.value = next;
    for (let i = 0; i < this.cutawayHandles.length; i++) {
      this.cutawayHandles[i].value = next;
      this.cutawayHandles[i].onChange?.(next);
    }
  }

  /**
   * Releases all environment geometries, materials, and loaded or procedural textures.
   */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.group.parent?.remove(this.group);

    this.floorMesh.geometry.dispose();
    this.floorMaterial.dispose();

    this.wallSidesMesh?.geometry.dispose();
    this.wallCapsMesh?.geometry.dispose();
    this.pillarsMesh?.geometry.dispose();
    this.pillarsMesh?.dispose();
    this.wallMaterial.dispose();
    this.wallTopMaterial.dispose();
    this.cutawayHandles.length = 0;

    this.gatePillarsMesh.geometry.dispose();
    this.gatePillarsMesh.dispose();
    this.gatePillarMaterial.dispose();

    this.gateBarrierMesh.geometry.dispose();
    this.gateBarrierMat.dispose();

    this.ritualMesh?.geometry.dispose();
    this.ritualMesh?.dispose();
    this.ritualMaterial?.dispose();

    this.brazierBowlMesh?.geometry.dispose();
    this.brazierBowlMesh?.dispose();
    this.brazierBowlMaterial?.dispose();

    this.brazierFlameMesh?.geometry.dispose();
    this.brazierFlameMesh?.dispose();
    this.brazierFlameMaterial?.dispose();
    this.envPropsLayer?.dispose();
    disposeThreeEnvPropsKit(this.propsKit);

    if (this.envAssets) {
      disposeThreeEnvironmentAssets(this.envAssets);
    }
    if (this.fallbackMaps) {
      this.fallbackMaps.diffuseMap.dispose();
      this.fallbackMaps.roughnessMap.dispose();
      this.fallbackMaps.normalMap.dispose();
      this.fallbackMaps.ritualMap.dispose();
    }
  }
}

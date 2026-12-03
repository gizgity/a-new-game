import * as THREE from 'three';

export type VfxKind =
  | 'glow'
  | 'ring'
  | 'crescent'
  | 'spark'
  | 'swirl'
  | 'beam'
  | 'bolt'
  | 'rune'
  | 'flame'
  | 'hex'
  | 'octa'
  | 'square'
  | 'crack'
  | 'claw'
  | 'pillar'
  | 'diamond'
  | 'frost';

export const VFX_KINDS: readonly VfxKind[] = [
  'glow',
  'ring',
  'crescent',
  'spark',
  'swirl',
  'beam',
  'bolt',
  'rune',
  'flame',
  'hex',
  'octa',
  'square',
  'crack',
  'claw',
  'pillar',
  'diamond',
  'frost',
];

export const VFX_CAPS: Record<VfxKind, number> = {
  glow: 220,
  ring: 160,
  crescent: 64,
  spark: 1024,
  swirl: 64,
  beam: 160,
  bolt: 160,
  rune: 48,
  flame: 160,
  hex: 96,
  octa: 32,
  square: 64,
  crack: 64,
  claw: 64,
  pillar: 64,
  diamond: 160,
  frost: 64,
};

export const BILLBOARD_KINDS = new Set<VfxKind>(['spark', 'flame', 'pillar', 'diamond']);

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number): number => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Procedural alpha-mask sprite (white RGB). Colour is supplied per instance (HDR). */
function mask(w: number, h: number, fn: (u: number, v: number) => number): THREE.DataTexture {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = clamp01(fn((x + 0.5) / w, (y + 0.5) / h));
      const i = (y * w + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 255;
      data[i + 3] = Math.round(a * 255);
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/** Signed distance to regular N-gon perimeter centered at origin. */
function ngonRadius(x: number, y: number, sides: number): number {
  const a = Math.atan2(y, x);
  const seg = (Math.PI * 2) / sides;
  const local = ((a % seg) + seg) % seg - seg * 0.5;
  return Math.hypot(x, y) * Math.cos(local);
}

export function buildVfxTextures(): Record<VfxKind, THREE.DataTexture> {
  return {
    glow: mask(64, 64, (u, v) => {
      const r = Math.hypot(u - 0.5, v - 0.5) * 2;
      return r >= 1 ? 0 : (1 - r) ** 2.2;
    }),
    ring: mask(128, 128, (u, v) => {
      const r = Math.hypot(u - 0.5, v - 0.5) * 2;
      const band = 1 - smooth(0, 0.1, Math.abs(r - 0.86));
      return band + (r < 0.86 ? 0.08 * (1 - r) : 0);
    }),
    crescent: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const r = Math.hypot(x, y);
      const th = Math.abs(Math.atan2(y, x));
      if (th > 1.05) return 0;
      const taper = 1 - (th / 1.05) ** 1.6;
      const w = 0.2 * taper + 0.01;
      const edge = 1 - smooth(0, w, Math.abs(r - 0.78 - 0.04 * taper));
      return edge * (0.35 + 0.65 * taper);
    }),
    spark: mask(64, 64, (u, v) => {
      const x = Math.abs((u - 0.5) * 2);
      const y = Math.abs((v - 0.5) * 2);
      const star = Math.max(0, 1 - (Math.sqrt(x) + Math.sqrt(y)) * 0.85) ** 1.6;
      const core = Math.max(0, 1 - Math.hypot(x, y) * 2.2) ** 1.5;
      return star + core;
    }),
    swirl: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const r = Math.hypot(x, y);
      if (r > 1 || r < 0.08) return 0;
      const th = Math.atan2(y, x);
      const arm = 0.5 + 0.5 * Math.cos(3 * (th - 4.8 * r));
      const blades = arm ** 1.45 * (1 - r * 0.65) * smooth(0.08, 0.24, r) * (1 - smooth(0.82, 1.0, r));
      const rim = (1 - smooth(0, 0.09, Math.abs(r - 0.88))) * 0.65;
      return Math.min(1, blades * 0.95 + rim);
    }),
    beam: mask(128, 32, (u, v) => {
      const d = Math.abs((v - 0.5) * 2);
      const core = (1 - d) ** 2.4;
      return core * smooth(0, 0.06, u) * smooth(0, 0.06, 1 - u) + (1 - d) ** 8 * 0.5;
    }),
    bolt: mask(128, 32, (u, v) => {
      const d = Math.abs((v - 0.5) * 2);
      const tail = u ** 2.4 * (1 - d) ** 1.8;
      const head = Math.max(0, 1 - Math.hypot((u - 0.92) * 5, d * 1.3)) ** 1.4;
      return tail + head;
    }),
    rune: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const r = Math.hypot(x, y);
      const th = Math.atan2(y, x);
      const outer = 1 - smooth(0, 0.035, Math.abs(r - 0.92));
      const inner = 1 - smooth(0, 0.03, Math.abs(r - 0.66));
      const tickPhase = Math.abs(((th / (Math.PI / 3)) % 1 + 1) % 1 - 0.5);
      const tick = tickPhase > 0.44 && r > 0.66 && r < 0.92 ? 0.9 : 0;
      return Math.max(outer, inner * 0.8, tick) + 0.05 * (1 - r);
    }),
    flame: mask(64, 128, (u, v) => {
      const wobble = 0.12 * Math.sin(v * 9.5) * v;
      const x = ((u - 0.5) + wobble) * 2;
      const width = Math.max(0.08, (1 - v) ** 0.72 * (0.55 + 0.55 * Math.sin(v * Math.PI)));
      const dx = Math.abs(x) / width;
      if (dx >= 1) return 0;
      const body = (1 - dx * dx) ** 1.35 * smooth(0, 0.14, v) * (1 - smooth(0.72, 1.0, v));
      const tongue = (1 - Math.abs(x + 0.08 * Math.sin(v * 14)) / (width * 0.55)) * smooth(0.35, 0.85, v);
      return Math.min(1, body + Math.max(0, tongue) * 0.55);
    }),
    // Fractured hexagon shockwave (Player A3 Pulse & Bulwark shield deflect)
    hex: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const d = ngonRadius(x, y, 6);
      const outer = 1 - smooth(0, 0.065, Math.abs(d - 0.8));
      const inner = (1 - smooth(0, 0.045, Math.abs(d - 0.54))) * 0.55;
      const fill = d < 0.8 ? 0.1 * (1 - d) : 0;
      return Math.max(outer, inner) + fill;
    }),
    // Octagonal rotating ward barrier (Player A7 Ward & Regent blink portals)
    octa: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const d = ngonRadius(x, y, 8);
      const rim = 1 - smooth(0, 0.055, Math.abs(d - 0.84));
      const inner = (1 - smooth(0, 0.04, Math.abs(d - 0.68))) * 0.7;
      const spokes = Math.abs(Math.sin(Math.atan2(y, x) * 4)) > 0.96 && d > 0.68 && d < 0.84 ? 0.9 : 0;
      return Math.max(rim, inner, spokes);
    }),
    // Crimson square occult seal with corner brackets (Seal Binder signature)
    square: mask(128, 128, (u, v) => {
      const ax = Math.abs((u - 0.5) * 2);
      const ay = Math.abs((v - 0.5) * 2);
      const box = Math.max(ax, ay);
      const outer = 1 - smooth(0, 0.05, Math.abs(box - 0.86));
      const cornerGap = Math.min(ax, ay) > 0.32 ? outer : 0;
      const diamond = 1 - smooth(0, 0.055, Math.abs(ax + ay - 0.72));
      const core = ax + ay < 0.22 ? 0.85 : 0;
      return Math.max(cornerGap, diamond * 0.9, core);
    }),
    // Radial jagged ground fissure cracks (Warden/Binder/Regent/Bulwark slams)
    crack: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const r = Math.hypot(x, y);
      if (r < 0.1 || r > 0.96) return 0;
      const th = Math.atan2(y, x);
      const zig = 0.09 * Math.sin(r * 22);
      const rays = Math.abs(Math.cos((th + zig) * 4));
      const line = smooth(0.93, 0.995, rays) * (1 - smooth(0.65, 0.96, r)) * smooth(0.1, 0.22, r);
      const center = (1 - smooth(0.12, 0.34, r)) * 0.65;
      return Math.min(1, line + center);
    }),
    // 3 parallel razor-sharp claw slash marks (Grunt slash & Archer wing slash)
    claw: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      let a = 0;
      for (const offset of [-0.42, 0, 0.42]) {
        const arc = x - 0.22 * (1 - y * y) - offset * 0.55;
        const w = 0.09 * (1 - Math.abs(y) * 0.75);
        const stroke = (1 - smooth(0, w, Math.abs(arc))) * (1 - smooth(0.65, 0.98, Math.abs(y)));
        if (stroke > a) a = stroke;
      }
      return a;
    }),
    // Tall vertical arcane/light pillar billboard (Archer nail, Binder seal/burst, Regent slam)
    pillar: mask(64, 128, (u, v) => {
      const dx = Math.abs((u - 0.5) * 2);
      const col = (1 - dx) ** 2.2;
      const core = (1 - dx) ** 6.0;
      const vFade = smooth(0, 0.08, v) * (1 - smooth(0.55, 1.0, v));
      return Math.min(1, (col * 0.75 + core * 0.55) * vFade);
    }),
    // Crisp crystalline diamond shard billboard (Warden chain links, Regent storm shards, Shatter ice)
    diamond: mask(64, 64, (u, v) => {
      const ax = Math.abs((u - 0.5) * 2);
      const ay = Math.abs((v - 0.5) * 2);
      const d = ax * 1.35 + ay * 0.9;
      if (d >= 1) return 0;
      const edge = 1 - smooth(0.62, 0.98, d);
      const core = (1 - smooth(0, 0.45, d)) * 0.5;
      return Math.min(1, edge + core);
    }),
    // 6-fold crystalline dendritic frost star + hexagonal rime ring (P14 Chill -> Shatter)
    frost: mask(128, 128, (u, v) => {
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const r = Math.hypot(x, y);
      if (r > 0.98) return 0;
      const hex = ngonRadius(x, y, 6);
      const rim = (1 - smooth(0, 0.055, Math.abs(hex - 0.84))) * 0.85;
      // Fold angle into 60-degree crystal symmetry sector
      const seg = Math.PI / 3;
      const a = Math.abs((((Math.atan2(y, x) % seg) + seg) % seg) - seg * 0.5);
      const stemDist = r * Math.sin(a);
      const stem = (1 - smooth(0, 0.032 + 0.015 * (1 - r), stemDist)) * (1 - smooth(0.84, 0.98, r));
      // 60-degree side barbs along each crystal stem
      const alongStem = r * Math.cos(a);
      const barb1 = Math.abs(alongStem - 0.42 - stemDist * 0.65);
      const barb2 = Math.abs(alongStem - 0.68 - stemDist * 0.65);
      const barbs = Math.max(
        1 - smooth(0, 0.028, barb1),
        1 - smooth(0, 0.024, barb2),
      ) * smooth(0.24, 0.36, r) * (1 - smooth(0.76, 0.92, r));
      const core = (1 - smooth(0, 0.22, r)) * 0.85;
      return Math.min(1, Math.max(rim, stem, barbs * 0.9, core));
    }),
  };
}

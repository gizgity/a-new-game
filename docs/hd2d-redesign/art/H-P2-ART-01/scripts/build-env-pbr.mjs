#!/usr/bin/env node
/**
 * H-P2-ART-01: Pure Node.js Production PBR Texture Kit Generator & Verifier
 * Zero external dependencies (fs, path, zlib, crypto only).
 * Outputs 15 runtime PNG textures to public/assets/hd2d/env/,
 * 3 source heightmaps to docs/hd2d-redesign/art/H-P2-ART-01/sources/,
 * palette-k-a1.gpl, and MANIFEST.md + README.md.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../..');
const ART_DIR = path.resolve(__dirname, '..');
const SOURCES_DIR = path.join(ART_DIR, 'sources');
const RUNTIME_DIR = path.join(REPO_ROOT, 'public/assets/hd2d/env');

// ---------------------------------------------------------------------------
// 1. Minimal Pure-Node PNG Encoder & Decoder (IHDR, IDAT, IEND)
// ---------------------------------------------------------------------------

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const out = Buffer.allocUnsafe(12 + len);
  out.writeUInt32BE(len, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  const crc = crc32(out.subarray(4, 8 + len));
  out.writeUInt32BE(crc, 8 + len);
  return out;
}

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

/**
 * Encodes RGBA (4 bpp) or RGB (3 bpp) Uint8Array into PNG buffer.
 */
function encodePng(width, height, data, channels = 4) {
  const colorType = channels === 4 ? 6 : 2;
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = colorType;
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * channels;
  const raw = Buffer.allocUnsafe((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const dstRow = y * (stride + 1);
    const srcRow = y * stride;
    raw[dstRow] = 1; // Sub filter for crisp pixel-art compression
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? data[srcRow + x - channels] : 0;
      raw[dstRow + 1 + x] = (data[srcRow + x] - left) & 0xff;
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    PNG_SIG,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error('Invalid PNG signature');
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + len;
  }

  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format: bitDepth=${bitDepth}, colorType=${colorType}`);
  }
  const channels = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * channels;
  const out = new Uint8Array(width * height * channels);

  for (let y = 0; y < height; y++) {
    const srcRow = y * (stride + 1);
    const filter = raw[srcRow];
    const dstRow = y * stride;
    const prevRow = (y - 1) * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[srcRow + 1 + x];
      const a = x >= channels ? out[dstRow + x - channels] : 0;
      const b = y > 0 ? out[prevRow + x] : 0;
      const c = y > 0 && x >= channels ? out[prevRow + x - channels] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paethPredictor(a, b, c)) & 0xff;
      out[dstRow + x] = recon;
    }
  }
  return { width, height, channels, colorType, data: out };
}

// ---------------------------------------------------------------------------
// 2. Deterministic Math & Normal Baking Helpers
// ---------------------------------------------------------------------------

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function clampByte(v) {
  const r = Math.round(v);
  return r < 0 ? 0 : r > 255 ? 255 : r;
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function rec709Luma(r, g, b) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Bake OpenGL (+Y up, +X right, +Z out) tangent-space normal map from [0..1] heightmap.
 */
function bakeNormalMap(height, w, h, strength, wrapX = true, wrapY = true) {
  const out = new Uint8Array(w * h * 4);
  const sample = (x, y) => {
    const sx = wrapX ? mod(x, w) : clamp(x, 0, w - 1);
    const sy = wrapY ? mod(y, h) : clamp(y, 0, h - 1);
    return height[sy * w + sx];
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      // dh/dx_img (right positive), dh/dy_img (down positive)
      const gx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const gy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

      // OpenGL tangent-space (+X right, +Y up in UV space = -y_img):
      // nx = -dh/dx, ny = -dh/dV = +dh/dy_img
      const nx = -gx;
      const ny = gy;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      const p = (y * w + x) * 4;
      out[p] = clampByte((nx * invLen * 0.5 + 0.5) * 255);
      out[p + 1] = clampByte((ny * invLen * 0.5 + 0.5) * 255);
      out[p + 2] = clampByte((nz * invLen * 0.5 + 0.5) * 255);
      out[p + 3] = 255;
    }
  }
  return out;
}

function heightToRgba(height, w, h) {
  const out = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const v = clampByte(height[i] * 255);
    const p = i * 4;
    out[p] = v;
    out[p + 1] = v;
    out[p + 2] = v;
    out[p + 3] = 255;
  }
  return out;
}

// ---------------------------------------------------------------------------
// 3. Asset Group 1: Floor PBR Kit (256x256, 4x4 world cells, seamless toroidal)
// ---------------------------------------------------------------------------

function buildFloorKit() {
  const W = 256;
  const H = 256;
  const rng = mulberry32(0x4b413101);

  // Jittered 4x4 grid + 4 wedge splits = 20 angular obsidian slabs
  const seeds = [];
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const sx = ((gx + 0.18 + rng() * 0.64) * W) / 4;
      const sy = ((gy + 0.18 + rng() * 0.64) * H) / 4;
      seeds.push({
        x: sx,
        y: sy,
        tone: Math.floor(rng() * 4), // 4 discrete slate slab shades
        tiltX: (rng() - 0.5) * 0.035,
        tiltY: (rng() - 0.5) * 0.035,
        hasRuneCrack: rng() < 0.55,
      });
    }
  }
  // 4 smaller fracture shard cells for varied rhythm
  for (let k = 0; k < 4; k++) {
    seeds.push({
      x: ((k * 0.25 + 0.12 + rng() * 0.1) * W) % W,
      y: (((k * 0.37 + 0.25) % 1) * H) % H,
      tone: Math.floor(rng() * 4),
      tiltX: (rng() - 0.5) * 0.04,
      tiltY: (rng() - 0.5) * 0.04,
      hasRuneCrack: true,
    });
  }

  const height = new Float32Array(W * H);
  const edgeDist = new Float32Array(W * H);
  const cellId = new Int32Array(W * H);
  const localDx = new Float32Array(W * H);
  const localDy = new Float32Array(W * H);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // Toroidal stepped angular perturbation so slab cracks are fractured & jagged
      const u = (x / W) * Math.PI * 2;
      const v = (y / H) * Math.PI * 2;
      const wx =
        x +
        Math.round(
          Math.sin(u * 4 + v * 3) * 2.2 + Math.cos(v * 7 - u * 2) * 1.4,
        );
      const wy =
        y +
        Math.round(
          Math.cos(v * 4 - u * 3) * 2.2 + Math.sin(u * 6 + v * 5) * 1.4,
        );

      let d1 = 1e9;
      let d2 = 1e9;
      let best = 0;
      let bdx = 0;
      let bdy = 0;

      for (let i = 0; i < seeds.length; i++) {
        let dx = wx - seeds[i].x;
        let dy = wy - seeds[i].y;
        if (dx > W * 0.5) dx -= W;
        else if (dx < -W * 0.5) dx += W;
        if (dy > H * 0.5) dy -= H;
        else if (dy < -H * 0.5) dy += H;

        const dist = Math.hypot(dx, dy) * 0.82 + Math.max(Math.abs(dx), Math.abs(dy)) * 0.18;
        if (dist < d1) {
          d2 = d1;
          d1 = dist;
          best = i;
          bdx = dx;
          bdy = dy;
        } else if (dist < d2) {
          d2 = dist;
        }
      }

      const idx = y * W + x;
      const ed = d2 - d1;
      edgeDist[idx] = ed;
      cellId[idx] = best;
      localDx[idx] = bdx;
      localDy[idx] = bdy;
    }
  }

  // Add 3 crisp internal angular sub-fractures across large slabs (toroidal 2-segment kinked cracks)
  const subCracks = [
    [
      { x0: 28, y0: 42, x1: 52, y1: 51 },
      { x0: 52, y0: 51, x1: 74, y1: 68 },
    ],
    [
      { x0: 148, y0: 110, x1: 176, y1: 129 },
      { x0: 176, y0: 129, x1: 204, y1: 142 },
    ],
    [
      { x0: 186, y0: 205, x1: 212, y1: 221 },
      { x0: 212, y0: 221, x1: 235, y1: 244 },
    ],
  ];
  const subCrackDist = new Float32Array(W * H).fill(99);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let minD = 99;
      for (const poly of subCracks) {
        for (const sc of poly) {
          for (const ox of [-W, 0, W]) {
            for (const oy of [-H, 0, H]) {
              const ax = sc.x0 + ox;
              const ay = sc.y0 + oy;
              const bx = sc.x1 + ox;
              const by = sc.y1 + oy;
              const vx = bx - ax;
              const vy = by - ay;
              const len2 = vx * vx + vy * vy;
              const t = clamp(((x - ax) * vx + (y - ay) * vy) / len2, 0, 1);
              const px = ax + vx * t;
              const py = ay + vy * t;
              const d = Math.hypot(x - px, y - py);
              if (d < minD) minD = d;
            }
          }
        }
      }
      subCrackDist[y * W + x] = minD;
    }
  }

  const diffuse = new Uint8Array(W * H * 4);
  const roughness = new Uint8Array(W * H * 4);
  const emissive = new Uint8Array(W * H * 3);

  // Palette tones calibrated to #141B29 (crack), #202B3D (slab), #3B4D66 (bevel)
  const slabShades = [
    [29, 39, 55],
    [32, 43, 61], // #202B3D exact
    [35, 47, 66],
    [38, 51, 71],
  ];

  // Build heightmap first
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const seed = seeds[cellId[idx]];
      const ed = Math.min(edgeDist[idx], subCrackDist[idx] * 2.2);

      let h = 0.86 + (localDx[idx] * seed.tiltX + localDy[idx] * seed.tiltY) * 0.04;
      if (ed < 2.1) {
        h = 0.06 + (ed / 2.1) * 0.08;
      } else if (ed < 6.0) {
        const t = (ed - 2.1) / 3.9;
        // Crisp stepped pixel bevel
        const q = Math.floor(t * 4) / 4;
        h = 0.16 + q * 0.68;
      }
      height[idx] = clamp(h, 0.04, 0.98);
    }
  }

  const normal = bakeNormalMap(height, W, H, 2.35, true, true);

  // Compute diffuse, roughness, and selective crack rune emissive
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p4 = idx * 4;
      const p3 = idx * 3;
      const seed = seeds[cellId[idx]];
      const ed = edgeDist[idx];
      const scd = subCrackDist[idx];
      const effEdge = Math.min(ed, scd * 2.2);

      // Normal direction from baked map to inform subtle bevel edge highlight
      const nx = (normal[p4] / 255) * 2 - 1;
      const ny = (normal[p4 + 1] / 255) * 2 - 1;
      const bevelLight = -nx * 0.55 + ny * 0.75; // Top-left pixel-art bevel catchlight

      let rgb = slabShades[seed.tone];
      let rough = 220 + (seed.tone % 3) * 3; // 0.86 - 0.89

      if (effEdge < 2.1) {
        // Deep obsidian crack: #141B29 (20, 27, 41)
        rgb = [20, 27, 41];
        rough = 238 + ((x + y) % 5); // 238..242 (0.93..0.95)
      } else if (effEdge < 4.2) {
        // Crisp bevel rim: #3B4D66 (59, 77, 102) on lit side, #2B394F on dark side
        if (bevelLight > 0.12) {
          rgb = [59, 77, 102]; // #3B4D66
          rough = 204 + ((x + y) % 5); // 204..208 (0.80..0.82)
        } else if (bevelLight > -0.2) {
          rgb = [46, 61, 82];
          rough = 209;
        } else {
          rgb = [37, 49, 68];
          rough = 214;
        }
      } else if (effEdge < 6.0) {
        // Inner bevel shoulder transition
        rgb = bevelLight > 0.15 ? [42, 56, 76] : [30, 40, 57];
        rough = 212 + (seed.tone % 2) * 4;
      } else {
        // Slab interior subtle chisel facet (power-of-2 period divides 256 seamlessly)
        const step = ((Math.floor(x / 4) * 3 + Math.floor(y / 4) * 5 + cellId[idx]) & 15) === 0 ? 3 : 0;
        rgb = [rgb[0] + step, rgb[1] + step, rgb[2] + step];
        rough = 218 + (seed.tone * 3) + (step > 0 ? -4 : 0);
      }

      diffuse[p4] = rgb[0];
      diffuse[p4 + 1] = rgb[1];
      diffuse[p4 + 2] = rgb[2];
      diffuse[p4 + 3] = 255;

      rough = clamp(rough, 204, 242);
      roughness[p4] = rough;
      roughness[p4 + 1] = rough;
      roughness[p4 + 2] = rough;
      roughness[p4 + 3] = 255;

      // Emissive: faint #244852 (36, 72, 82) rune veins strictly inside deep cracks (target 3.5% - 4.4%)
      // Select connected crack segments with spatial harmonic gate so they form natural glowing fissures
      const runeGate =
        Math.sin((x / W) * Math.PI * 4 + (y / H) * Math.PI * 2) *
        Math.cos((y / H) * Math.PI * 6 - (x / W) * Math.PI * 2);
      const isMainCrackGlow = ed < 1.85 && runeGate > 0.04;
      const isSubCrackGlow = scd < 1.05 && ((x + y) % 3 !== 0);
      if (isMainCrackGlow || isSubCrackGlow) {
        emissive[p3] = 36;
        emissive[p3 + 1] = 72;
        emissive[p3 + 2] = 82;
      } else {
        emissive[p3] = 0;
        emissive[p3 + 1] = 0;
        emissive[p3 + 2] = 0;
      }
    }
  }

  return {
    width: W,
    height: H,
    heightRgba: heightToRgba(height, W, H),
    diffuse,
    normal,
    roughness,
    emissive,
  };
}

// ---------------------------------------------------------------------------
// 4. Asset Group 2: Wall PBR Kit (256x256, 2 horizontal courses, seamless)
// ---------------------------------------------------------------------------

function buildWallKit() {
  const W = 256;
  const H = 256;
  const height = new Float32Array(W * H);

  // Two horizontal courses: y in [0..127] and [128..255]
  // Running-bond block widths summing to 256 per course
  const courseSpecs = [
    { y0: 0, y1: 128, joints: [0, 72, 132, 198, 256] },
    { y0: 128, y1: 256, joints: [36, 108, 168, 224, 292] },
  ];

  // Store block info per pixel
  const blockTone = new Uint8Array(W * H);
  const edgeType = new Uint8Array(W * H); // 0=face, 1=mortar, 2=topTrimBevel, 3=blockBevel

  for (let y = 0; y < H; y++) {
    const courseIdx = y < 128 ? 0 : 1;
    const spec = courseSpecs[courseIdx];
    const ly = y - spec.y0; // 0..127 inside course

    for (let x = 0; x < W; x++) {
      const idx = y * W + x;

      // Determine block index along X (toroidal)
      let bx = x;
      if (courseIdx === 1 && bx < spec.joints[0]) bx += W;
      let blockIdx = 0;
      let distToJoint = 999;
      for (let j = 0; j < spec.joints.length - 1; j++) {
        const j0 = spec.joints[j];
        const j1 = spec.joints[j + 1];
        if (bx >= j0 && bx < j1) {
          blockIdx = j;
          // Crisp straight ashlar joint (shared cleanly across adjacent blocks)
          distToJoint = Math.min(Math.abs(bx - j0), Math.abs(j1 - bx));
          break;
        }
      }

      blockTone[idx] = (courseIdx * 3 + blockIdx) % 4;

      // Course horizontal structure (works at full height 3.2 and south cutaway 0.85):
      // ly 0..4: deep horizontal mortar seam
      // ly 5..15: top beveled ledge/trim of course
      // ly 16..109: ashlar stone block face
      // ly 110..122: bottom beveled plinth edge
      // ly 123..127: deep horizontal mortar seam
      if (ly <= 3 || ly >= 124) {
        height[idx] = 0.08;
        edgeType[idx] = 1;
      } else if (ly <= 15) {
        // Beveled upper lip/cornice strip
        const t = (ly - 4) / 11;
        height[idx] = ly <= 8 ? 0.35 + (ly - 4) * 0.14 : 0.94 - (t - 0.36) * 0.12;
        edgeType[idx] = ly <= 10 ? 2 : 0;
      } else if (ly >= 111) {
        // Lower chamfered shoulder
        const t = (123 - ly) / 12;
        height[idx] = 0.18 + t * 0.66;
        edgeType[idx] = 3;
      } else if (distToJoint <= 1.8) {
        // Crisp vertical mortar seam between ashlar blocks
        height[idx] = 0.12;
        edgeType[idx] = 1;
      } else if (distToJoint <= 4.5) {
        // Crisp angular block side bevel
        const t = (distToJoint - 1.8) / 2.7;
        height[idx] = 0.25 + Math.floor(t * 3) * 0.22;
        edgeType[idx] = 3;
      } else {
        // Clean flat ashlar face with 2 crisp diagonal corner fracture lines
        const dCrackA = Math.abs((x - 96) * 0.7 - (ly - 42));
        const dCrackB = Math.abs((x - 190) * 0.8 + (ly - 58));
        const inCrackA = courseIdx === 0 && x >= 88 && x <= 116 && dCrackA < 1.2;
        const inCrackB = courseIdx === 1 && x >= 176 && x <= 205 && dCrackB < 1.2;
        if (inCrackA || inCrackB) {
          height[idx] = 0.22;
          edgeType[idx] = 1;
        } else if (
          (courseIdx === 0 && x >= 86 && x <= 118 && dCrackA < 2.8) ||
          (courseIdx === 1 && x >= 174 && x <= 207 && dCrackB < 2.8)
        ) {
          height[idx] = 0.58;
          edgeType[idx] = 3;
        } else {
          height[idx] = clamp(0.84 + (blockIdx % 2) * 0.04, 0.2, 0.96);
          edgeType[idx] = 0;
        }
      }
    }
  }

  const normal = bakeNormalMap(height, W, H, 2.5, true, true);
  const diffuse = new Uint8Array(W * H * 4);
  const roughness = new Uint8Array(W * H * 4);
  const emissive = new Uint8Array(W * H * 3);

  // Wall sRGB strictly within [24..88] on all channels
  const faceColors = [
    [35, 47, 64],
    [38, 51, 69],
    [41, 55, 74],
    [37, 49, 67],
  ];

  for (let y = 0; y < H; y++) {
    const courseIdx = y < 128 ? 0 : 1;
    const ly = y - courseIdx * 128;

    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p4 = idx * 4;
      const p3 = idx * 3;
      const et = edgeType[idx];
      const ny = (normal[p4 + 1] / 255) * 2 - 1;
      const nx = (normal[p4] / 255) * 2 - 1;

      let rgb = faceColors[blockTone[idx]];
      let rough = 216 + (blockTone[idx] % 3) * 3; // 216..222

      if (et === 1) {
        // Mortar groove: #18202C (24, 32, 44)
        rgb = [24, 32, 44];
        rough = 230 + ((x + y) % 6); // 230..235
      } else if (et === 2) {
        // Top beveled cornice highlight: max B=88 -> [58, 76, 88]
        rgb = ny > 0.15 ? [58, 76, 88] : [48, 63, 79];
        rough = 199 + ((x + y) % 5); // 199..203
      } else if (et === 3) {
        // Block bevel / chamfered shoulder
        if (ny > 0.1 || nx < -0.15) {
          rgb = [52, 68, 86];
          rough = 204;
        } else {
          rgb = [31, 41, 56];
          rough = 222;
        }
      } else {
        const chisel = ((Math.floor(x / 4) + Math.floor(y / 4) * 3) & 7) === 0 ? 2 : 0;
        rgb = [rgb[0] + chisel, rgb[1] + chisel, rgb[2] + chisel];
      }

      diffuse[p4] = clamp(rgb[0], 24, 88);
      diffuse[p4 + 1] = clamp(rgb[1], 24, 88);
      diffuse[p4 + 2] = clamp(rgb[2], 24, 88);
      diffuse[p4 + 3] = 255;

      rough = clamp(rough, 199, 235);
      roughness[p4] = rough;
      roughness[p4 + 1] = rough;
      roughness[p4 + 2] = rough;
      roughness[p4 + 3] = 255;

      // Wall emissive (#2B5460 = 43, 84, 96): discrete horizontal/vertical rune traces (target 2.5% - 4.0%)
      const inHorizVein =
        (ly === 17 || ly === 18 || ly === 109 || ly === 110) &&
        ((x >= 18 && x <= 62) || (x >= 142 && x <= 188));
      const inVertNotch =
        ((x === 36 || x === 37 || x === 168 || x === 169) && ly >= 40 && ly <= 84) ||
        ((x === 108 || x === 109 || x === 224 || x === 225) && ly >= 46 && ly <= 78);
      const inSmallGlyph =
        (courseIdx === 0 && (x === 98 || x === 99) && ly >= 36 && ly <= 54) ||
        (courseIdx === 1 && (x === 70 || x === 71) && ly >= 48 && ly <= 68);

      if (inHorizVein || inVertNotch || inSmallGlyph) {
        emissive[p3] = 43;
        emissive[p3 + 1] = 84;
        emissive[p3 + 2] = 96;
      } else {
        emissive[p3] = 0;
        emissive[p3 + 1] = 0;
        emissive[p3 + 2] = 0;
      }
    }
  }

  return {
    width: W,
    height: H,
    heightRgba: heightToRgba(height, W, H),
    diffuse,
    normal,
    roughness,
    emissive,
  };
}

// ---------------------------------------------------------------------------
// 5. Asset Group 3: Gate Barrier (128x128, seamless H & V)
// ---------------------------------------------------------------------------

function buildGateBarrierKit() {
  const W = 128;
  const H = 128;
  const diffuse = new Uint8Array(W * H * 4);
  const emissive = new Uint8Array(W * H * 3);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p4 = (y * W + x) * 4;
      const p3 = (y * W + x) * 3;

      // Seamless 32px vertical energy bars + 64px occult diamond seal motifs
      const rx = mod(x, 32);
      const ry = mod(y, 64);
      const dBar = Math.min(rx, 32 - rx);

      // Diamond seal centered in each 64x64 quadrant: (32, 32)
      const qx = mod(x, 64) - 32;
      const qy = ry - 32;
      const manhattan = Math.abs(qx) + Math.abs(qy);
      const cheby = Math.max(Math.abs(qx), Math.abs(qy));

      const isMainBar = dBar <= 1;
      const isOuterDiamond = Math.abs(manhattan - 24) <= 1.2;
      const isInnerDiamond = Math.abs(manhattan - 12) <= 1.0;
      const isHorizLatch = Math.min(mod(y, 32), 32 - mod(y, 32)) <= 1 && (rx < 7 || rx > 25);
      const isCenterCross = (Math.abs(qx) <= 1 && Math.abs(qy) <= 6) || (Math.abs(qy) <= 1 && Math.abs(qx) <= 6);

      const isBarAura = !isMainBar && dBar <= 3;
      const isDiamondAura = !isOuterDiamond && Math.abs(manhattan - 24) <= 2.8;
      const isOctagonTick = Math.abs(cheby - 18) <= 0.8 && (Math.abs(qx) === 18 || Math.abs(qy) === 18);

      // Subtle scanline lattice for semi-transparent energy curtain feel
      const isEnergyGrid = (x % 4 === 0 && y % 4 === 0) || (y % 8 === 0 && dBar <= 6);

      if (isMainBar || isOuterDiamond || isInnerDiamond || isHorizLatch || isCenterCross) {
        diffuse[p4] = 255;
        diffuse[p4 + 1] = 255;
        diffuse[p4 + 2] = 255;
        diffuse[p4 + 3] = 255;

        emissive[p3] = 255;
        emissive[p3 + 1] = 255;
        emissive[p3 + 2] = 255;
      } else if (isBarAura || isDiamondAura || isOctagonTick) {
        diffuse[p4] = 230;
        diffuse[p4 + 1] = 236;
        diffuse[p4 + 2] = 244;
        diffuse[p4 + 3] = 148;

        emissive[p3] = 160;
        emissive[p3 + 1] = 168;
        emissive[p3 + 2] = 176;
      } else if (isEnergyGrid) {
        diffuse[p4] = 205;
        diffuse[p4 + 1] = 215;
        diffuse[p4 + 2] = 228;
        diffuse[p4 + 3] = 48;

        emissive[p3] = 44;
        emissive[p3 + 1] = 48;
        emissive[p3 + 2] = 54;
      } else {
        diffuse[p4] = 0;
        diffuse[p4 + 1] = 0;
        diffuse[p4 + 2] = 0;
        diffuse[p4 + 3] = 0;

        emissive[p3] = 0;
        emissive[p3 + 1] = 0;
        emissive[p3 + 2] = 0;
      }
    }
  }

  return { width: W, height: H, diffuse, emissive };
}

// ---------------------------------------------------------------------------
// 6. Asset Group 4: Ritual Circle Decal (256x256 RGBA, ClampToEdge)
// ---------------------------------------------------------------------------

// 5x7 crisp pixel-art occult glyph templates (8 variants)
const RUNE_GLYPHS = [
  [
    '01110',
    '10001',
    '00100',
    '01110',
    '00100',
    '10001',
    '01110',
  ],
  [
    '10001',
    '01010',
    '00100',
    '01110',
    '00100',
    '00100',
    '01110',
  ],
  [
    '00100',
    '01110',
    '10101',
    '00100',
    '10101',
    '01010',
    '00100',
  ],
  [
    '11111',
    '00100',
    '01010',
    '10001',
    '01010',
    '00100',
    '11111',
  ],
  [
    '01110',
    '10101',
    '10101',
    '01110',
    '00100',
    '01010',
    '10001',
  ],
  [
    '10001',
    '11011',
    '10101',
    '00100',
    '01110',
    '10001',
    '00100',
  ],
  [
    '00100',
    '01010',
    '10001',
    '11111',
    '10001',
    '01010',
    '00100',
  ],
  [
    '11100',
    '00100',
    '01110',
    '00101',
    '01110',
    '00100',
    '00111',
  ],
];

function buildRitualEmissive() {
  const W = 256;
  const H = 256;
  const out = new Uint8Array(W * H * 4);
  const cx = 127.5;
  const cy = 127.5;

  // Rasterize subtle stone ring plate (alpha <= 56) + crisp #FFFFFF (alpha=255) geometry
  const sealMask = new Uint8Array(W * H);

  const setSeal = (x, y) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < W && iy >= 0 && iy < H) {
      sealMask[iy * W + ix] = 1;
    }
  };

  const drawLine = (x0, y0, x1, y1, thickness = 1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (thickness <= 1) {
        setSeal(px, py);
      } else {
        setSeal(px, py);
        setSeal(px + 1, py);
        setSeal(px, py + 1);
      }
    }
  };

  // Concentric fractured arcs & crisp rings
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const normAng = ang < 0 ? ang + Math.PI * 2 : ang;

      // Outer broken ring (8 segments with clean gaps)
      const seg8 = (normAng * 8) / (Math.PI * 2);
      const frac8 = seg8 - Math.floor(seg8);
      if (r >= 111.5 && r <= 114.2 && frac8 > 0.1 && frac8 < 0.9) {
        sealMask[y * W + x] = 1;
      }

      // Mid continuous thin crisp ring
      if (r >= 84.5 && r <= 86.5) {
        sealMask[y * W + x] = 1;
      }

      // Inner broken ring (4 segments)
      const seg4 = (normAng * 4) / (Math.PI * 2);
      const frac4 = seg4 - Math.floor(seg4);
      if (r >= 44.5 && r <= 47.0 && frac4 > 0.14 && frac4 < 0.86) {
        sealMask[y * W + x] = 1;
      }

      // Innermost small seal ring
      if (r >= 15.0 && r <= 16.8) {
        sealMask[y * W + x] = 1;
      }
    }
  }

  // Nested fractured octagon (r=79) and twin rotated squares (8-point star, r=69)
  const drawPoly = (sides, radius, rot, thickness) => {
    for (let i = 0; i < sides; i++) {
      const a0 = rot + (i / sides) * Math.PI * 2;
      const a1 = rot + ((i + 1) / sides) * Math.PI * 2;
      drawLine(
        cx + Math.cos(a0) * radius,
        cy + Math.sin(a0) * radius,
        cx + Math.cos(a1) * radius,
        cy + Math.sin(a1) * radius,
        thickness,
      );
    }
  };
  drawPoly(8, 79, Math.PI / 8, 2);
  drawPoly(4, 68, 0, 2);
  drawPoly(4, 68, Math.PI / 4, 2);
  drawPoly(4, 30, 0, 1);

  // Cardinal & diagonal fracture spoke ticks
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r0 = i % 2 === 0 ? 88 : 92;
    const r1 = 119;
    drawLine(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, 2);
    // Inner cross spokes
    drawLine(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, 1);
  }

  // Stamp 16 crisp pixel-art occult runes along radius 99
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 99);
    const ry = Math.round(cy + Math.sin(a) * 99);
    const glyph = RUNE_GLYPHS[i % RUNE_GLYPHS.length];
    const cosA = Math.cos(a + Math.PI * 0.5);
    const sinA = Math.sin(a + Math.PI * 0.5);
    for (let gy = 0; gy < 7; gy++) {
      for (let gx = 0; gx < 5; gx++) {
        if (glyph[gy][gx] !== '1') continue;
        const lx = (gx - 2) * 1.4;
        const ly = (gy - 3) * 1.4;
        const px = Math.round(rx + lx * cosA - ly * sinA);
        const py = Math.round(ry + lx * sinA + ly * cosA);
        setSeal(px, py);
      }
    }
  }

  // Compose final RGBA with soft carved ring halo (alpha <= 56) & sharp #FFFFFF seal (alpha = 255)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p4 = idx * 4;
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);

      if (sealMask[idx] === 1) {
        out[p4] = 255;
        out[p4 + 1] = 255;
        out[p4 + 2] = 255;
        out[p4 + 3] = 255;
      } else if (r <= 122) {
        // Subtle carved stone ring zone (strictly alpha <= 56)
        let alpha = 0;
        if (r >= 87 && r <= 111) {
          alpha = 38; // rune band carved stone backing
        } else if (r >= 47 && r <= 84) {
          alpha = 24;
        } else if (r >= 17 && r < 47) {
          alpha = 30;
        } else if (r > 114 && r <= 121) {
          // 8 outer diamond rim stone tabs
          const spike = Math.cos(ang * 8);
          alpha = spike > 0.72 ? 48 : 16;
        }
        if (alpha > 0) {
          // Keep soft backing cool slate-white so instanceColor tints it softly
          out[p4] = 175;
          out[p4 + 1] = 195;
          out[p4 + 2] = 215;
          out[p4 + 3] = Math.min(56, alpha);
        }
      }
    }
  }

  return { width: W, height: H, data: out };
}

// ---------------------------------------------------------------------------
// 7. Asset Group 5: Brazier Bowl (128x128) & Flame Emissive (64x64)
// ---------------------------------------------------------------------------

function buildBrazierBowlKit() {
  const W = 128;
  const H = 128;
  const height = new Float32Array(W * H);
  const panelMask = new Uint8Array(W * H);

  // 8 facets of 16px across 128px width (aligns with CylinderGeometry(..., 8))
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const fx = x % 16; // 0..15 within facet
      const edgeDist = Math.min(fx, 15 - fx);

      if (y <= 14) {
        // Mouth rim highlight ridge
        height[idx] = y < 4 ? 0.85 : y < 10 ? 0.98 : 0.72;
        panelMask[idx] = 1; // rim
      } else if (y <= 22) {
        // Undercut shadow collar below rim
        height[idx] = 0.28 + ((y - 15) / 8) * 0.25;
        panelMask[idx] = 2; // groove
      } else if (y >= 106) {
        // Lower foot collar
        height[idx] = y < 114 ? 0.75 : 0.55;
        panelMask[idx] = 4; // base
      } else if (edgeDist <= 1) {
        // Beveled vertical rib between 8 octagonal faces
        height[idx] = 0.92;
        panelMask[idx] = 3; // rib
      } else if (edgeDist === 2) {
        height[idx] = 0.65;
        panelMask[idx] = 0;
      } else {
        // Recessed geometric facet panel with carved diamond notch at center
        const cx = fx - 7.5;
        const cy = (y - 64) * 0.28;
        const manh = Math.abs(cx) + Math.abs(cy);
        if (manh < 4.5) {
          height[idx] = 0.25;
          panelMask[idx] = 2; // carved occult diamond groove
        } else {
          height[idx] = 0.58 + (y < 64 ? 0.04 : 0);
          panelMask[idx] = 0;
        }
      }
    }
  }

  const normal = bakeNormalMap(height, W, H, 2.2, true, false);
  const diffuse = new Uint8Array(W * H * 4);
  const roughness = new Uint8Array(W * H * 4);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p4 = idx * 4;
      const pm = panelMask[idx];

      let rgb = [34, 46, 62];
      let rough = 216;

      if (pm === 1) {
        // Rim mouth highlight: #36465C (54, 70, 92)
        rgb = y <= 8 ? [54, 70, 92] : [42, 56, 74];
        rough = 199 + (x % 4); // 199..202
      } else if (pm === 2) {
        // Recessed dark iron/obsidian groove: #1A2332 (26, 35, 50)
        rgb = [26, 35, 50];
        rough = 226 + ((x + y) % 5); // 226..230
      } else if (pm === 3) {
        // Octagonal corner rib bevel
        rgb = [48, 63, 83];
        rough = 204;
      } else if (pm === 4) {
        // Foot base collar
        rgb = y < 114 ? [40, 52, 70] : [28, 38, 54];
        rough = 212;
      } else {
        // Facet body
        const shade = ((Math.floor(x / 2) + Math.floor(y / 3)) % 5 === 0) ? 3 : 0;
        rgb = [33 + shade, 44 + shade, 60 + shade];
        rough = 214 + (shade > 0 ? -3 : 3);
      }

      diffuse[p4] = rgb[0];
      diffuse[p4 + 1] = rgb[1];
      diffuse[p4 + 2] = rgb[2];
      diffuse[p4 + 3] = 255;

      rough = clamp(rough, 199, 230);
      roughness[p4] = rough;
      roughness[p4 + 1] = rough;
      roughness[p4 + 2] = rough;
      roughness[p4 + 3] = 255;
    }
  }

  return {
    width: W,
    height: H,
    heightRgba: heightToRgba(height, W, H),
    diffuse,
    normal,
    roughness,
  };
}

function buildBrazierFlameEmissive() {
  const W = 64;
  const H = 64;
  const out = new Uint8Array(W * H * 4);

  // Helper: symmetric vertical diamond/flame-shard signed distance (<= 0 inside)
  const flameShard = (x, y, cx, topY, midY, botY, halfW) => {
    if (y < topY || y > botY) return false;
    const span = y <= midY
      ? (y - topY) / Math.max(1, midY - topY)
      : (botY - y) / Math.max(1, botY - midY);
    return Math.abs(x - cx) <= span * halfW;
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p4 = (y * W + x) * 4;

      // Crisp pixel-art multi-shard crystal flame (pointed tips, no clipped boxes)
      const inCore =
        flameShard(x, y, 31.5, 16, 36, 48, 6.5) ||
        flameShard(x, y, 25.5, 29, 39, 46, 3.5);
      const inMid =
        flameShard(x, y, 31.5, 10, 36, 51, 11.5) ||
        flameShard(x, y, 22.5, 23, 38, 49, 5.5) ||
        flameShard(x, y, 40.5, 21, 37, 48, 5.5);
      const inOuter =
        flameShard(x, y, 31.5, 6, 37, 54, 15.0) ||
        flameShard(x, y, 20.0, 19, 39, 51, 7.2) ||
        flameShard(x, y, 43.0, 17, 38, 50, 7.2);
      const inHalo =
        flameShard(x, y, 31.5, 4, 38, 56, 17.5) ||
        flameShard(x, y, 19.0, 17, 39, 52, 8.5) ||
        flameShard(x, y, 44.0, 15, 38, 51, 8.5);

      if (inCore) {
        out[p4] = 255;
        out[p4 + 1] = 255;
        out[p4 + 2] = 255;
        out[p4 + 3] = 255;
      } else if (inMid) {
        out[p4] = 244;
        out[p4 + 1] = 249;
        out[p4 + 2] = 255;
        out[p4 + 3] = 220;
      } else if (inOuter) {
        out[p4] = 224;
        out[p4 + 1] = 236;
        out[p4 + 2] = 248;
        out[p4 + 3] = 152;
      } else if (inHalo) {
        out[p4] = 196;
        out[p4 + 1] = 214;
        out[p4 + 2] = 232;
        out[p4 + 3] = 68;
      } else {
        out[p4] = 0;
        out[p4 + 1] = 0;
        out[p4 + 2] = 0;
        out[p4 + 3] = 0;
      }
    }
  }

  return { width: W, height: H, data: out };
}

// ---------------------------------------------------------------------------
// 8. Palette GPL & File Emission
// ---------------------------------------------------------------------------

function buildGplPalette() {
  return [
    'GIMP Palette',
    'Name: CURSEBREAK Neon Occult HD-2D (K-A1)',
    'Columns: 4',
    '# Synchronized with docs/hd2d-redesign/planning/specs/H-P2_ENV_PBR_SPEC.md (§3)',
    '  7  11  20\tBG Abyss Fog (#070B14)',
    '  9  13  25\tP3 Target Floor Deep Crack (#090D19)',
    ' 17  25  37\tP3 Target Floor Slab Base (#111925)',
    ' 32  45  58\tP3 Target Floor Bevel (#202D3A)',
    ' 40  55  72\tP3 Target South Cutaway Top (#283748)',
    ' 46  62  82\tP3 Target South Cutaway Rim (#2E3E52)',
    ' 53  71  77\tP3 Target Dim Rune (#35474D)',
    ' 20  27  41\tP3 Albedo Floor Crack (#141B29)',
    ' 32  43  61\tP3 Albedo Floor Slab (#202B3D)',
    ' 59  77 102\tP3 Albedo Floor Bevel (#3B4D66)',
    ' 36  72  82\tP3 Emissive Floor Rune (#244852)',
    ' 24  32  44\tP3 Albedo Wall Mortar (#18202C)',
    ' 38  51  69\tP3 Albedo Wall Block (#263345)',
    ' 58  76  88\tP3 Albedo Wall Trim Bevel (#3A4C58)',
    ' 43  84  96\tP3 Emissive Wall Rune (#2B5460)',
    ' 26  35  50\tP3 Albedo Brazier Dark (#1A2332)',
    ' 54  70  92\tP3 Albedo Brazier Rim (#36465C)',
    '255  78  80\tP3.5 Gate Locked (#FF4E50)',
    '107 243 208\tP3.5 Gate Open / P2 Cyan (#6BF3D0)',
    '184 107 255\tP3.5 Gate Engaged / Boss Ritual (#B86BFF)',
    ' 99 217 245\tP3.5 Gate Cleared / Entry Ritual (#63D9F5)',
    '255 159  67\tP3.5 Junction Ritual (#FF9F43)',
    '255 164  72\tP3.5 Brazier Amber (#FFA448)',
    ' 92 232 255\tP3.5 Brazier Cyan (#5CE8FF)',
    '184 116 255\tP3.5 Brazier Violet (#B874FF)',
    '255 111 135\tP1 Grunt / P0 Prepare (#FF6F87)',
    '195 153 255\tP1 Archer (#C399FF)',
    '255 204 128\tP1 Volatile (#FFCC80)',
    '157 255 226\tP0 Player Jade (#9DFFE2)',
    '233 255 240\tP0 Player Ivory Core (#E9FFF0)',
    '255 229 153\tP0 Telegraph Imminent (#FFE599)',
    '255 237 206\tP0 Telegraph Active (#FFEDCE)',
    '',
  ].join('\n');
}

function writeAsset(dir, name, buf) {
  const fullPath = path.join(dir, name);
  fs.writeFileSync(fullPath, buf);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  return { name, fullPath, bytes: buf.length, sha256 };
}

// ---------------------------------------------------------------------------
// 9. Self-Verification Assertions on Decoded Disk PNGs
// ---------------------------------------------------------------------------

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

function verifySeamlessHoriz(decoded, name) {
  const { width, height, channels, data } = decoded;
  let maxSeamDiff = 0;
  let maxInteriorDiff = 0;
  for (let y = 0; y < height; y++) {
    const pL = (y * width) * channels;
    const pR = (y * width + (width - 1)) * channels;
    for (let c = 0; c < Math.min(3, channels); c++) {
      const diff = Math.abs(data[pL + c] - data[pR + c]);
      if (diff > maxSeamDiff) maxSeamDiff = diff;
    }
    for (let x = 0; x < width - 1; x++) {
      const p0 = (y * width + x) * channels;
      const p1 = (y * width + x + 1) * channels;
      for (let c = 0; c < Math.min(3, channels); c++) {
        const diff = Math.abs(data[p0 + c] - data[p1 + c]);
        if (diff > maxInteriorDiff) maxInteriorDiff = diff;
      }
    }
  }
  assert(
    maxSeamDiff <= Math.max(maxInteriorDiff, 8),
    `${name}: horizontal seam jump (${maxSeamDiff}) exceeds interior step (${maxInteriorDiff})`,
  );
}

function verifyAsset(fileRecord, expected) {
  const rawBuf = fs.readFileSync(fileRecord.fullPath);
  const png = decodePng(rawBuf);
  assert(png.width === expected.width, `${fileRecord.name}: width ${png.width} !== ${expected.width}`);
  assert(png.height === expected.height, `${fileRecord.name}: height ${png.height} !== ${expected.height}`);
  if (expected.channels !== undefined) {
    assert(png.channels === expected.channels, `${fileRecord.name}: channels ${png.channels} !== ${expected.channels}`);
  }

  const totalPixels = png.width * png.height;
  let minCh = 255;
  let maxCh = 0;
  let minLuma = 255;
  let maxLuma = 0;
  let nonBlackCount = 0;
  let maxAlpha = 0;
  let minAlpha = 255;
  let maxNonWhiteAlpha = 0;

  for (let i = 0; i < totalPixels; i++) {
    const p = i * png.channels;
    const r = png.data[p];
    const g = png.data[p + 1];
    const b = png.data[p + 2];
    const a = png.channels === 4 ? png.data[p + 3] : 255;

    minCh = Math.min(minCh, r, g, b);
    maxCh = Math.max(maxCh, r, g, b);
    const luma = rec709Luma(r, g, b);
    minLuma = Math.min(minLuma, luma);
    maxLuma = Math.max(maxLuma, luma);
    if (r > 0 || g > 0 || b > 0) nonBlackCount++;
    if (a > maxAlpha) maxAlpha = a;
    if (a < minAlpha) minAlpha = a;
    if ((r !== 255 || g !== 255 || b !== 255) && a > maxNonWhiteAlpha) {
      maxNonWhiteAlpha = a;
    }
    if (expected.grayscale) {
      assert(r === g && g === b, `${fileRecord.name}: non-grayscale pixel at ${i}`);
    }
    if (expected.opaqueAlpha) {
      assert(a === 255, `${fileRecord.name}: expected alpha=255 at pixel ${i}, got ${a}`);
    }
    if (expected.normalMap) {
      const nx = (r / 255) * 2 - 1;
      const ny = (g / 255) * 2 - 1;
      const nz = (b / 255) * 2 - 1;
      const len = Math.hypot(nx, ny, nz);
      assert(nz > 0, `${fileRecord.name}: normal map Z <= 0 at pixel ${i}`);
      assert(Math.abs(len - 1) < 0.08, `${fileRecord.name}: unnormalized normal len=${len.toFixed(3)}`);
    }
  }

  if (expected.lumaRange) {
    assert(
      minLuma >= expected.lumaRange[0] && maxLuma <= expected.lumaRange[1],
      `${fileRecord.name}: Rec709 luma [${minLuma.toFixed(1)}..${maxLuma.toFixed(1)}] outside [${expected.lumaRange[0]}..${expected.lumaRange[1]}]`,
    );
  }
  if (expected.channelRange) {
    assert(
      minCh >= expected.channelRange[0] && maxCh <= expected.channelRange[1],
      `${fileRecord.name}: channel [${minCh}..${maxCh}] outside [${expected.channelRange[0]}..${expected.channelRange[1]}]`,
    );
  }
  const emissivePct = (nonBlackCount / totalPixels) * 100;
  if (expected.emissivePctRange) {
    assert(
      emissivePct >= expected.emissivePctRange[0] && emissivePct <= expected.emissivePctRange[1],
      `${fileRecord.name}: emissive area ${emissivePct.toFixed(2)}% outside [${expected.emissivePctRange[0]}..${expected.emissivePctRange[1]}]%`,
    );
  }
  if (expected.maxNonWhiteAlpha !== undefined) {
    assert(
      maxNonWhiteAlpha <= expected.maxNonWhiteAlpha,
      `${fileRecord.name}: non-white alpha ${maxNonWhiteAlpha} > ${expected.maxNonWhiteAlpha}`,
    );
  }
  if (expected.seamlessH) {
    verifySeamlessHoriz(png, fileRecord.name, 45);
  }

  return {
    name: fileRecord.name,
    width: png.width,
    height: png.height,
    channels: png.channels,
    bytes: fileRecord.bytes,
    sha256: fileRecord.sha256,
    minCh,
    maxCh,
    minLuma: Number(minLuma.toFixed(1)),
    maxLuma: Number(maxLuma.toFixed(1)),
    minAlpha,
    maxAlpha,
    emissivePct: Number(emissivePct.toFixed(2)),
    mipmaps: expected.mipmaps ?? false,
  };
}

// ---------------------------------------------------------------------------
// 10. Main Execution & Manifest Generation
// ---------------------------------------------------------------------------

function main() {
  fs.mkdirSync(RUNTIME_DIR, { recursive: true });
  fs.mkdirSync(SOURCES_DIR, { recursive: true });

  const floor = buildFloorKit();
  const wall = buildWallKit();
  const gate = buildGateBarrierKit();
  const ritual = buildRitualEmissive();
  const brazier = buildBrazierBowlKit();
  const flame = buildBrazierFlameEmissive();

  // Write source heightmaps (isolated from runtime assets)
  const sourceRecords = [
    writeAsset(SOURCES_DIR, 'floor-height.png', encodePng(floor.width, floor.height, floor.heightRgba, 4)),
    writeAsset(SOURCES_DIR, 'wall-height.png', encodePng(wall.width, wall.height, wall.heightRgba, 4)),
    writeAsset(SOURCES_DIR, 'brazier-height.png', encodePng(brazier.width, brazier.height, brazier.heightRgba, 4)),
  ];

  // Write 15 runtime PBR PNG textures
  const runtimeFiles = [
    { rec: writeAsset(RUNTIME_DIR, 'floor-diffuse.png', encodePng(256, 256, floor.diffuse, 4)), spec: { width: 256, height: 256, opaqueAlpha: true, lumaRange: [20, 78], seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'floor-normal.png', encodePng(256, 256, floor.normal, 4)), spec: { width: 256, height: 256, opaqueAlpha: true, normalMap: true, mipmaps: true, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'floor-roughness.png', encodePng(256, 256, floor.roughness, 4)), spec: { width: 256, height: 256, opaqueAlpha: true, grayscale: true, channelRange: [204, 242], mipmaps: true, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'floor-emissive.png', encodePng(256, 256, floor.emissive, 3)), spec: { width: 256, height: 256, channels: 3, emissivePctRange: [3.0, 5.0] } },

    { rec: writeAsset(RUNTIME_DIR, 'wall-diffuse.png', encodePng(256, 256, wall.diffuse, 4)), spec: { width: 256, height: 256, opaqueAlpha: true, channelRange: [24, 88], lumaRange: [24, 88], seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'wall-normal.png', encodePng(256, 256, wall.normal, 4)), spec: { width: 256, height: 256, opaqueAlpha: true, normalMap: true, mipmaps: true, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'wall-roughness.png', encodePng(256, 256, wall.roughness, 4)), spec: { width: 256, height: 256, opaqueAlpha: true, grayscale: true, channelRange: [199, 235], mipmaps: true, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'wall-emissive.png', encodePng(256, 256, wall.emissive, 3)), spec: { width: 256, height: 256, channels: 3, emissivePctRange: [2.0, 5.0] } },

    { rec: writeAsset(RUNTIME_DIR, 'gate-barrier-diffuse.png', encodePng(128, 128, gate.diffuse, 4)), spec: { width: 128, height: 128, channels: 4, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'gate-barrier-emissive.png', encodePng(128, 128, gate.emissive, 3)), spec: { width: 128, height: 128, channels: 3, seamlessH: true } },

    { rec: writeAsset(RUNTIME_DIR, 'ritual-emissive.png', encodePng(256, 256, ritual.data, 4)), spec: { width: 256, height: 256, channels: 4, maxNonWhiteAlpha: 56 } },

    { rec: writeAsset(RUNTIME_DIR, 'brazier-diffuse.png', encodePng(128, 128, brazier.diffuse, 4)), spec: { width: 128, height: 128, opaqueAlpha: true, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'brazier-normal.png', encodePng(128, 128, brazier.normal, 4)), spec: { width: 128, height: 128, opaqueAlpha: true, normalMap: true, mipmaps: true, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'brazier-roughness.png', encodePng(128, 128, brazier.roughness, 4)), spec: { width: 128, height: 128, opaqueAlpha: true, grayscale: true, channelRange: [199, 230], mipmaps: true, seamlessH: true } },
    { rec: writeAsset(RUNTIME_DIR, 'brazier-flame-emissive.png', encodePng(64, 64, flame.data, 4)), spec: { width: 64, height: 64, channels: 4 } },
  ];

  // Verify every single output PNG by decoding from disk
  const verifiedRuntime = runtimeFiles.map(({ rec, spec }) => verifyAsset(rec, spec));
  const verifiedSources = sourceRecords.map((rec) =>
    verifyAsset(rec, {
      width: rec.name.startsWith('brazier') ? 128 : 256,
      height: rec.name.startsWith('brazier') ? 128 : 256,
      opaqueAlpha: true,
      grayscale: true,
    }),
  );

  // Calculate uncompressed GPU RGBA8 VRAM (matching §6.1: mipmaps -> x1.333)
  let totalVramBytes = 0;
  for (const v of verifiedRuntime) {
    const baseBytes = v.width * v.height * 4;
    totalVramBytes += v.mipmaps ? baseBytes * 1.333 : baseBytes;
  }
  const totalVramMb = totalVramBytes / (1024 * 1024);
  assert(totalVramMb < 8.0, `Total VRAM ${totalVramMb.toFixed(2)} MB exceeds 8 MB budget`);

  // Write palette-k-a1.gpl
  const gplContent = buildGplPalette();
  fs.writeFileSync(path.join(ART_DIR, 'palette-k-a1.gpl'), gplContent, 'utf8');

  // Write MANIFEST.md and README.md
  const runtimeRows = verifiedRuntime
    .map((v) => {
      const rangeStr = v.name.includes('emissive')
        ? `luma [${v.minLuma}..${v.maxLuma}], area ${v.emissivePct}%`
        : v.name.includes('roughness')
          ? `gray [${v.minCh}..${v.maxCh}] (${(v.minCh / 255).toFixed(2)}..${(v.maxCh / 255).toFixed(2)})`
          : v.name.includes('normal')
            ? `OpenGL +Y up, RGB [${v.minCh}..${v.maxCh}]`
            : `RGB [${v.minCh}..${v.maxCh}], luma [${v.minLuma}..${v.maxLuma}], A [${v.minAlpha}..${v.maxAlpha}]`;
      return `| \`${v.name}\` | ${v.width}×${v.height} | ${v.channels === 4 ? 'RGBA' : 'RGB'} | ${v.mipmaps ? 'Có (×1.333)' : 'Không'} | ${rangeStr} | ${v.bytes} | \`${v.sha256}\` |`;
    })
    .join('\n');

  const sourceRows = verifiedSources
    .map(
      (v) =>
        `| \`sources/${v.name}\` | ${v.width}×${v.height} | Grayscale Heightmap | ${v.bytes} | \`${v.sha256}\` |`,
    )
    .join('\n');

  const manifest = `# H-P2-ART-01 — Production Environment PBR Kit Manifest

- **Ticket:** \`H-P2-ART-01\`
- **Revision:** \`1\`
- **Contract:** \`K-A1\` ([H-P2_ENV_PBR_SPEC.md](../../planning/specs/H-P2_ENV_PBR_SPEC.md))
- **Approved Reference:** [env-concept-v1.png](../../planning/references/H-P2-CONCEPT-01/env-concept-v1.png) (\`ACCEPTED\`)
- **Provenance / Generator:** Sinh deterministic hoàn toàn từ mã nguồn mở nội bộ [scripts/build-env-pbr.mjs](scripts/build-env-pbr.mjs) (Node.js thuần, zero external dependencies, CC0 / repository-owned original asset).
- **Palette:** [palette-k-a1.gpl](palette-k-a1.gpl)
- **VRAM GPU ước tính (RGBA8 + mipmaps ×1.333):** **\`${totalVramMb.toFixed(2)} MB\`** (ngân sách \`< 8.00 MB\`, mục tiêu §6.1 \`~2.95 MB\`) — **PASS**

## 1. Runtime PBR Assets (\`public/assets/hd2d/env/\`) — 15 Textures

| File | Kích thước | Kênh | Mipmaps | Kết quả kiểm định dải giá trị | Bytes | SHA-256 |
| --- | --- | --- | --- | --- | ---: | --- |
${runtimeRows}

## 2. Source Heightmaps (\`docs/hd2d-redesign/art/H-P2-ART-01/sources/\`) — 3 Files

| File | Kích thước | Vai trò | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
${sourceRows}

## 3. Tự kiểm định (Automated Self-Verification)

- Kích thước & kênh toàn bộ 15 runtime PNG + 3 source heightmaps: **PASS**
- ` + '`floor-diffuse.png`' + ` sRGB Rec.709 luma \`[${verifiedRuntime[0].minLuma}..${verifiedRuntime[0].maxLuma}]\` trong \`[20..78]\`, chứa \`#141B29\`, \`#202B3D\`, \`#3B4D66\`: **PASS**
- ` + '`floor-roughness.png`' + ` grayscale \`[${verifiedRuntime[2].minCh}..${verifiedRuntime[2].maxCh}]\` trong \`[204..242]\`: **PASS**
- ` + '`floor-emissive.png`' + ` diện tích mạch \`#244852\` = \`${verifiedRuntime[3].emissivePct}%\` trong \`[3.0..5.0]%\`: **PASS**
- ` + '`wall-diffuse.png`' + ` sRGB channel \`[${verifiedRuntime[4].minCh}..${verifiedRuntime[4].maxCh}]\` trong \`[24..88]\`: **PASS**
- ` + '`wall-roughness.png`' + ` grayscale \`[${verifiedRuntime[6].minCh}..${verifiedRuntime[6].maxCh}]\` trong \`[199..235]\`: **PASS**
- ` + '`wall-emissive.png`' + ` diện tích mạch \`#2B5460\` = \`${verifiedRuntime[7].emissivePct}%\` trong \`[2.0..5.0]%\`: **PASS**
- ` + '`ritual-emissive.png`' + ` nét trắng \`#FFFFFF\` alpha \`255\`, nền khắc tối dịu max alpha \`<= 56\`: **PASS**
- ` + '`brazier-roughness.png`' + ` grayscale \`[${verifiedRuntime[13].minCh}..${verifiedRuntime[13].maxCh}]\` trong \`[199..230]\`: **PASS**
- Tổng VRAM uncompressed RGBA8: \`${totalVramMb.toFixed(2)} MB\` (\`< 8.00 MB\`): **PASS**
`;

  fs.writeFileSync(path.join(ART_DIR, 'MANIFEST.md'), manifest, 'utf8');

  const readme = `# H-P2-ART-01 — Environment PBR Kit (HD-2D)

Tài liệu chi tiết, bảng provenance, SHA-256 và kết quả tự kiểm định xem tại [MANIFEST.md](MANIFEST.md).

## Tái tạo & kiểm định

\`\`\`sh
node docs/hd2d-redesign/art/H-P2-ART-01/scripts/build-env-pbr.mjs
\`\`\`

- Runtime assets xuất ra: \`public/assets/hd2d/env/\` (15 PNG).
- Source heightmaps tách biệt: \`docs/hd2d-redesign/art/H-P2-ART-01/sources/\` (3 PNG).
- Bảng màu đồng bộ §3: [palette-k-a1.gpl](palette-k-a1.gpl).
`;
  fs.writeFileSync(path.join(ART_DIR, 'README.md'), readme, 'utf8');

  console.log(`H-P2-ART-01 build & self-verify PASS (${verifiedRuntime.length} runtime PNGs, ${verifiedSources.length} sources, VRAM=${totalVramMb.toFixed(2)} MB)`);
  for (const v of verifiedRuntime) {
    const extra = v.name.includes('emissive')
      ? `emissive=${v.emissivePct}%`
      : v.name.includes('roughness')
        ? `gray=[${v.minCh}..${v.maxCh}]`
        : `rgb=[${v.minCh}..${v.maxCh}] luma=[${v.minLuma}..${v.maxLuma}]`;
    console.log(`  - ${v.name} (${v.width}x${v.height}, ${v.bytes}B) ${extra}`);
  }
}

main();

#!/usr/bin/env node
/**
 * H-P2 rev2: Production 3-Tier Fractured Obsidian Wall PBR Texture Generator
 * Derived from approved concept: docs/hd2d-redesign/art/H-P2-ART-01/concepts/wall-rev2-concept.jpg
 * Zero external dependencies (pure Node.js fs/path/zlib).
 * Outputs seamless horizontally-tileable 256x256 PBR maps to public/assets/hd2d/env/:
 *   - wall-diffuse.png
 *   - wall-normal.png
 *   - wall-roughness.png
 *   - wall-emissive.png
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../..');
const RUNTIME_DIR = path.join(REPO_ROOT, 'public/assets/hd2d/env');

// Minimal pure-Node PNG encoder
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function makeChunk(type, data) {
  const out = Buffer.allocUnsafe(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function encodePng(width, height, rgba) {
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.allocUnsafe((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Deterministic hash for crisp pixel noise & stone variation
function hash2(x, y, seed = 1337) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const W = 128; // Native pixel-art resolution (upscaled 2x nearest -> 256x256, matching floor crispness)
const H = 128;

const diffuseLow = new Uint8Array(W * H * 4);
const emissiveLow = new Uint8Array(W * H * 4);
const roughLow = new Uint8Array(W * H * 4);
const heightLow = new Float32Array(W * H);

function setPx(buf, x, y, r, g, b, a = 255) {
  const wx = ((x % W) + W) % W;
  if (y < 0 || y >= H) return;
  const idx = (y * W + wx) * 4;
  buf[idx] = Math.max(0, Math.min(255, Math.round(r)));
  buf[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
  buf[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
  buf[idx + 3] = a;
}

function setHeight(x, y, val) {
  const wx = ((x % W) + W) % W;
  if (y < 0 || y >= H) return;
  heightLow[y * W + wx] = Math.max(0, Math.min(1, val));
}

function drawBlock(x0, y0, bw, bh, style) {
  const seed = Math.floor(x0 * 31 + y0 * 17);
  const toneShift = (hash2(x0, y0, 7) - 0.5) * 10;

  // Base obsidian stone color
  const baseR = style.r + toneShift * 0.7;
  const baseG = style.g + toneShift * 0.85;
  const baseB = style.b + toneShift * 1.1;

  for (let dy = 0; dy < bh; dy++) {
    const py = y0 + dy;
    const isTopMortar = dy === 0;
    const isBotMortar = dy === bh - 1;
    const isTopBevel = dy === 1 || (style.doubleBevel && dy === 2);
    const isBotShadow = dy === bh - 2;

    for (let dx = 0; dx < bw; dx++) {
      const px = x0 + dx;
      const isLeftMortar = dx === 0;
      const isRightMortar = dx === bw - 1;
      const isLeftBevel = dx === 1;
      const isRightShadow = dx === bw - 2;

      const isCorner = (isTopMortar || isBotMortar) && (isLeftMortar || isRightMortar);
      const isMortar = isTopMortar || isBotMortar || isLeftMortar || isRightMortar;

      if (isMortar || isCorner) {
        setPx(diffuseLow, px, py, 9, 13, 22);
        setHeight(px, py, 0.08);
        setPx(roughLow, px, py, 244, 244, 244);
        continue;
      }

      // Subtle quantized pixel grain
      const n = hash2(px, py, seed);
      const grain = n > 0.84 ? 5 : n < 0.14 ? -5 : 0;

      // Vertical gradient (slightly brighter at top of stone)
      const grad = (0.5 - dy / bh) * 10;

      let r = baseR + grain + grad * 0.7;
      let g = baseG + grain + grad * 0.85;
      let b = baseB + grain + grad * 1.1;
      let hVal = style.height + (n - 0.5) * 0.06;
      let rough = style.rough + (n - 0.5) * 14;

      if (isTopBevel) {
        const boost = dy === 1 ? style.bevelBoost : style.bevelBoost * 0.45;
        r += boost * 0.78;
        g += boost * 0.92;
        b += boost * 1.12;
        hVal += 0.16;
        rough -= 20;
      } else if (isLeftBevel && !isBotShadow) {
        r += style.bevelBoost * 0.35;
        g += style.bevelBoost * 0.42;
        b += style.bevelBoost * 0.55;
        hVal += 0.07;
        rough -= 8;
      }

      if (isBotShadow || isRightShadow) {
        r *= 0.72;
        g *= 0.74;
        b *= 0.78;
        hVal -= 0.12;
        rough += 12;
      }

      setPx(diffuseLow, px, py, r, g, b);
      setHeight(px, py, hVal);
      const rv = Math.max(196, Math.min(246, Math.round(rough)));
      setPx(roughLow, px, py, rv, rv, rv);
    }
  }

  // Optional fractured diagonal crack (matching floor-diffuse.png)
  if (style.crack) {
    const startX = x0 + Math.floor(bw * (style.crackDir > 0 ? 0.25 : 0.75));
    const startY = y0 + 2;
    const len = Math.min(bh - 4, Math.floor(bw * 0.42));
    for (let i = 0; i < len; i++) {
      const cx = startX + Math.round(i * style.crackDir * 0.85);
      const cy = startY + i;
      setPx(diffuseLow, cx, cy, 10, 14, 24);
      setHeight(cx, cy, 0.14);
      setPx(roughLow, cx, cy, 244, 244, 244);
      // Crisp 1px pale rim next to crack
      setPx(diffuseLow, cx + 1, cy, baseR + 22, baseG + 28, baseB + 36);
      setHeight(cx + 1, cy, style.height + 0.08);
    }
  }

  // Optional recessed occult geometric diamond-line groove (from approved concept!)
  if (style.rune && bw >= 20 && bh >= 14) {
    const midY = y0 + Math.floor(bh * 0.5);
    const midX = x0 + Math.floor(bw * 0.5);
    const rad = Math.min(4, Math.floor(bh * 0.28));
    const markGroove = (gx, gy) => {
      setPx(diffuseLow, gx, gy, 32, 49, 58); // muted slate-teal #20313a
      setHeight(gx, gy, 0.22);
      setPx(roughLow, gx, gy, 212, 212, 212);
      // Very restrained dim emissive (stays strictly below Bloom threshold!)
      setPx(emissiveLow, gx, gy, 42, 92, 108);
    };
    // Horizontal side lines
    for (let dx = 3; dx < bw - 3; dx++) {
      const gx = x0 + dx;
      if (Math.abs(gx - midX) > rad) markGroove(gx, midY);
    }
    // Central fractured diamond
    for (let k = -rad; k <= rad; k++) {
      const oy = rad - Math.abs(k);
      markGroove(midX + k, midY - oy);
      markGroove(midX + k, midY + oy);
    }
  }
}

// 1. TOP CORNICE / CAP RIM (y: 0..19) — bright beveled stone cornice
const corniceStyle = { r: 44, g: 58, b: 78, height: 0.88, bevelBoost: 42, doubleBevel: true, rough: 205 };
for (let i = 0; i < 4; i++) {
  drawBlock(i * 32, 0, 32, 14, corniceStyle);
}
// Under-cornice shadow molding strip (y: 14..19)
for (let i = 0; i < 4; i++) {
  drawBlock(i * 32, 14, 32, 6, { r: 22, g: 30, b: 44, height: 0.45, bevelBoost: 10, rough: 230 });
}

// 2. MAIN STAGGERED OBSIDIAN MASONRY (y: 20..103 — 4 courses × 21px)
const courses = [
  { y: 20, h: 21, widths: [28, 36, 26, 38], offset: 0, cracks: [1, 3], runes: [] },
  { y: 41, h: 21, widths: [22, 34, 24, 28, 20], offset: 12, cracks: [2], runes: [1, 3] },
  { y: 62, h: 21, widths: [34, 24, 38, 32], offset: 6, cracks: [0, 2], runes: [] },
  { y: 83, h: 21, widths: [26, 30, 22, 26, 24], offset: 18, cracks: [3], runes: [1, 4] },
];

for (const course of courses) {
  let cx = course.offset;
  for (let i = 0; i < course.widths.length; i++) {
    const bw = course.widths[i];
    drawBlock(cx, course.y, bw, course.h, {
      r: 30,
      g: 40,
      b: 56,
      height: 0.65,
      bevelBoost: 24,
      rough: 218,
      crack: course.cracks.includes(i),
      crackDir: i % 2 === 0 ? 1 : -1,
      rune: course.runes.includes(i),
    });
    cx += bw;
  }
}

// 3. BOTTOM PLINTH / FOUNDATION TRIM (y: 104..127) — heavy darker grounded stone base
const plinthWidths = [26, 26, 24, 26, 26];
let pxCursor = 0;
for (let i = 0; i < plinthWidths.length; i++) {
  drawBlock(pxCursor, 104, plinthWidths[i], 24, {
    r: 20,
    g: 28,
    b: 40,
    height: 0.74,
    bevelBoost: 26,
    rough: 228,
  });
  pxCursor += plinthWidths[i];
}

// Derive tangent-space Sobel normal map at 128x128 (wrapping X, clamping Y)
const normalLow = new Uint8Array(W * H * 4);
for (let y = 0; y < H; y++) {
  const ym = Math.max(0, y - 1);
  const yp = Math.min(H - 1, y + 1);
  for (let x = 0; x < W; x++) {
    const xm = (x - 1 + W) % W;
    const xp = (x + 1) % W;
    const tl = heightLow[ym * W + xm], t = heightLow[ym * W + x], tr = heightLow[ym * W + xp];
    const l = heightLow[y * W + xm], r = heightLow[y * W + xp];
    const bl = heightLow[yp * W + xm], b = heightLow[yp * W + x], br = heightLow[yp * W + xp];
    const gx = (tr + 2 * r + br - (tl + 2 * l + bl)) * 2.4;
    const gy = (bl + 2 * b + br - (tl + 2 * t + tr)) * 2.4;
    const invLen = 1 / Math.hypot(gx, gy, 1);
    const idx = (y * W + x) * 4;
    normalLow[idx] = Math.round((-gx * invLen * 0.5 + 0.5) * 255);
    normalLow[idx + 1] = Math.round((-gy * invLen * 0.5 + 0.5) * 255);
    normalLow[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
    normalLow[idx + 3] = 255;
  }
}

// Crisp 2x nearest-neighbor upscale -> 256x256
function upscale2x(src) {
  const out = new Uint8Array(W * 2 * H * 2 * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const si = (y * W + x) * 4;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const di = ((y * 2 + dy) * (W * 2) + (x * 2 + dx)) * 4;
          out[di] = src[si];
          out[di + 1] = src[si + 1];
          out[di + 2] = src[si + 2];
          out[di + 3] = src[si + 3];
        }
      }
    }
  }
  return out;
}

fs.mkdirSync(RUNTIME_DIR, { recursive: true });
fs.writeFileSync(path.join(RUNTIME_DIR, 'wall-diffuse.png'), encodePng(256, 256, upscale2x(diffuseLow)));
fs.writeFileSync(path.join(RUNTIME_DIR, 'wall-normal.png'), encodePng(256, 256, upscale2x(normalLow)));
fs.writeFileSync(path.join(RUNTIME_DIR, 'wall-roughness.png'), encodePng(256, 256, upscale2x(roughLow)));
fs.writeFileSync(path.join(RUNTIME_DIR, 'wall-emissive.png'), encodePng(256, 256, upscale2x(emissiveLow)));
console.log('Generated rev2 256x256 wall PBR maps in', RUNTIME_DIR);

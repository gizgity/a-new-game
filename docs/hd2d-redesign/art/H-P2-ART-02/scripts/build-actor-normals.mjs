#!/usr/bin/env node
/**
 * H-P2 rev2 (Step 5): Pure Node.js 2.5D Volumetric Pixel Normal Map Generator
 * Derives crisp per-frame pillowed 3D silhouette + luminance-relief tangent-space normal maps
 * for all 92 Player frames and 500 Pack Actor frames:
 *   - public/assets/hd2d/actors/player-hd2d-normal.png
 *   - public/assets/hd2d/actors/pack-actors-hd2d-normal.png
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../../../../..');
const ACTORS_DIR = path.join(ROOT, 'public/assets/hd2d/actors');

// ---------------------------------------------------------------------------
// Minimal Pure-Node PNG Decoder & Encoder (RGBA8 / RGB8)
// ---------------------------------------------------------------------------
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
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
function encodePngRgb(width, height, rgb) {
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2; // RGB (smaller, no alpha needed for normal maps!)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const stride = width * 3;
  const raw = Buffer.allocUnsafe((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgb.buffer, rgb.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePngRgba(buf) {
  let pos = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idats.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }
  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    throw new Error(`Unsupported PNG format: bitDepth=${bitDepth}, colorType=${colorType}`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = width * bpp;
  const recon = new Uint8Array(width * height * bpp);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const srcOff = y * (stride + 1) + 1;
    const dstOff = y * stride;
    for (let x = 0; x < stride; x++) {
      const byte = raw[srcOff + x];
      const a = x >= bpp ? recon[dstOff + x - bpp] : 0;
      const b = y > 0 ? recon[dstOff - stride + x] : 0;
      const c = x >= bpp && y > 0 ? recon[dstOff - stride + x - bpp] : 0;
      let val = byte;
      if (filter === 1) val = (byte + a) & 0xff;
      else if (filter === 2) val = (byte + b) & 0xff;
      else if (filter === 3) val = (byte + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) val = (byte + paeth(a, b, c)) & 0xff;
      recon[dstOff + x] = val;
    }
  }
  if (bpp === 4) return { width, height, rgba: recon };
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < recon.length; i += 3, j += 4) {
    rgba[j] = recon[i];
    rgba[j + 1] = recon[i + 1];
    rgba[j + 2] = recon[i + 2];
    rgba[j + 3] = 255;
  }
  return { width, height, rgba };
}

// ---------------------------------------------------------------------------
// Per-Frame 2.5D Volumetric Normal Map Synthesis
// ---------------------------------------------------------------------------
function generateAtlasNormalMap(pngPath, jsonPath, outNormalPath) {
  const { width, height, rgba } = decodePngRgba(fs.readFileSync(pngPath));
  const json = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  // Initialize neutral tangent-space normal (0, 0, 1) -> RGB (128, 128, 255)
  const outRgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < outRgb.length; i += 3) {
    outRgb[i] = 128;
    outRgb[i + 1] = 128;
    outRgb[i + 2] = 255;
  }

  const frames = Object.values(json.frames);
  for (const entry of frames) {
    const { x: fx, y: fy, w: fw, h: fh } = entry.frame;
    if (fw <= 2 || fh <= 2) continue;

    // 1. Two-pass Chamfer distance transform from transparent outline (alpha < 128)
    const dist = new Float32Array(fw * fh);
    const luma = new Float32Array(fw * fh);
    const INF = 1e6;

    for (let ly = 0; ly < fh; ly++) {
      for (let lx = 0; lx < fw; lx++) {
        const pi = ((fy + ly) * width + (fx + lx)) * 4;
        const a = rgba[pi + 3];
        if (a < 128) {
          dist[ly * fw + lx] = 0;
        } else {
          const onEdge = lx === 0 || ly === 0 || lx === fw - 1 || ly === fh - 1;
          dist[ly * fw + lx] = onEdge ? 1 : INF;
          luma[ly * fw + lx] = (0.299 * rgba[pi] + 0.587 * rgba[pi + 1] + 0.114 * rgba[pi + 2]) / 255;
        }
      }
    }

    // Forward pass
    for (let ly = 0; ly < fh; ly++) {
      for (let lx = 0; lx < fw; lx++) {
        const idx = ly * fw + lx;
        let d = dist[idx];
        if (d === 0) continue;
        if (lx > 0) d = Math.min(d, dist[idx - 1] + 1);
        if (ly > 0) d = Math.min(d, dist[idx - fw] + 1);
        if (lx > 0 && ly > 0) d = Math.min(d, dist[idx - fw - 1] + 1.414);
        if (lx + 1 < fw && ly > 0) d = Math.min(d, dist[idx - fw + 1] + 1.414);
        dist[idx] = d;
      }
    }
    // Backward pass
    let maxDist = 1;
    for (let ly = fh - 1; ly >= 0; ly--) {
      for (let lx = fw - 1; lx >= 0; lx--) {
        const idx = ly * fw + lx;
        let d = dist[idx];
        if (d === 0) continue;
        if (lx + 1 < fw) d = Math.min(d, dist[idx + 1] + 1);
        if (ly + 1 < fh) d = Math.min(d, dist[idx + fw] + 1);
        if (lx + 1 < fw && ly + 1 < fh) d = Math.min(d, dist[idx + fw + 1] + 1.414);
        if (lx > 0 && ly + 1 < fh) d = Math.min(d, dist[idx + fw - 1] + 1.414);
        dist[idx] = d;
        if (d > maxDist) maxDist = d;
      }
    }

    // 2. Build composite 2.5D volume heightfield:
    //    pillowed silhouette dome + subtle top-down crown bias + armor/mask luminance relief
    const hField = new Float32Array(fw * fh);
    const domeRadius = Math.max(4, Math.min(maxDist, Math.min(fw, fh) * 0.36));
    for (let ly = 0; ly < fh; ly++) {
      const yFrac = ly / Math.max(1, fh - 1); // 0 = head/top, 1 = feet/bottom
      const crownBias = (1 - yFrac) * 0.14;
      for (let lx = 0; lx < fw; lx++) {
        const idx = ly * fw + lx;
        const d = dist[idx];
        if (d <= 0) continue;
        const t = Math.min(1, d / domeRadius);
        const pillow = Math.sqrt(t * (2 - t)); // spherical quarter-circle bevel
        hField[idx] = pillow * 0.78 + luma[idx] * 0.22 + crownBias;
      }
    }

    // 3. Sobel gradient -> tangent-space normal (OpenGL +Y up convention)
    const strength = 2.35;
    for (let ly = 0; ly < fh; ly++) {
      const ym = Math.max(0, ly - 1);
      const yp = Math.min(fh - 1, ly + 1);
      for (let lx = 0; lx < fw; lx++) {
        if (dist[ly * fw + lx] <= 0) continue;
        const xm = Math.max(0, lx - 1);
        const xp = Math.min(fw - 1, lx + 1);

        const tl = hField[ym * fw + xm], t = hField[ym * fw + lx], tr = hField[ym * fw + xp];
        const l = hField[ly * fw + xm], r = hField[ly * fw + xp];
        const bl = hField[yp * fw + xm], b = hField[yp * fw + lx], br = hField[yp * fw + xp];

        const gx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
        const gy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
        // Tangent-space normal: nx = -gx, ny = +gy (image Y goes down, OpenGL +Y is up), nz = 1
        const invLen = 1 / Math.hypot(gx, gy, 1);
        const nx = -gx * invLen;
        const ny = gy * invLen;
        const nz = invLen;

        const outIdx = ((fy + ly) * width + (fx + lx)) * 3;
        outRgb[outIdx] = Math.max(0, Math.min(255, Math.round((nx * 0.5 + 0.5) * 255)));
        outRgb[outIdx + 1] = Math.max(0, Math.min(255, Math.round((ny * 0.5 + 0.5) * 255)));
        outRgb[outIdx + 2] = Math.max(0, Math.min(255, Math.round((nz * 0.5 + 0.5) * 255)));
      }
    }
  }

  const outBuf = encodePngRgb(width, height, outRgb);
  fs.writeFileSync(outNormalPath, outBuf);
  console.log(`Generated ${path.basename(outNormalPath)} (${width}x${height}, ${Math.round(outBuf.length / 1024)} KB, ${frames.length} frames)`);
}

generateAtlasNormalMap(
  path.join(ACTORS_DIR, 'player-hd2d.png'),
  path.join(ACTORS_DIR, 'player-hd2d.json'),
  path.join(ACTORS_DIR, 'player-hd2d-normal.png'),
);

generateAtlasNormalMap(
  path.join(ACTORS_DIR, 'pack-actors-hd2d.png'),
  path.join(ACTORS_DIR, 'pack-actors-hd2d.json'),
  path.join(ACTORS_DIR, 'pack-actors-hd2d-normal.png'),
);

for (const id of ['warden', 'archer', 'binder', 'regent']) {
  generateAtlasNormalMap(
    path.join(ACTORS_DIR, `boss-${id}-hd2d.png`),
    path.join(ACTORS_DIR, `boss-${id}-hd2d.json`),
    path.join(ACTORS_DIR, `boss-${id}-hd2d-normal.png`),
  );
}

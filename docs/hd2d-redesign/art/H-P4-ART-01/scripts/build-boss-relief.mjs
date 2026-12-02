#!/usr/bin/env node
/**
 * H-P4 rev3 (R3-2): Generates High-Relief Multi-Part 2.5D Volumetric Normal Maps
 * AND Displacement/Height Maps for Chain Warden, Void Archer, and Abyss Regent:
 *   - public/assets/hd2d/actors/boss-{warden,archer,regent}-hd2d-normal.png
 *   - public/assets/hd2d/actors/boss-{warden,archer,regent}-hd2d-height.png
 *
 * Unlike the gentle pillow normal map used for small Pack mobs, giant Bosses need:
 *   1. Deep macro 3D dome (larger effective radius + cylindrical torso/head volume)
 *   2. Strong meso armor-plate & limb relief (high-contrast luminance + local DoG plate separation)
 *   3. Top-down 3/4 crown projection bias (head/shoulders project closer to the 50 deg camera)
 *   4. Smoothly blurred height map (so 24x24 vertex displacement is silky smooth without jagged spikes)
 *      paired with a crisp high-relief normal map (so pixel armor bevels pop under dynamic lights!).
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../../..');
const ACTORS_DIR = path.join(ROOT, 'public/assets/hd2d/actors');

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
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
  ihdr[9] = 2;
  ihdr[10] = ihdr[11] = ihdr[12] = 0;
  const stride = width * 3;
  const raw = Buffer.allocUnsafe((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgb.buffer, rgb.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}
function encodePngGray(width, height, gray) {
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 0; // Grayscale 8-bit (super compact!)
  ihdr[10] = ihdr[11] = ihdr[12] = 0;
  const raw = Buffer.allocUnsafe((width + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width + 1)] = 0;
    Buffer.from(gray.buffer, gray.byteOffset + y * width, width).copy(raw, y * (width + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}
const paeth = (a, b, c) => {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};
function decodePngRgba(buf) {
  let pos = 8, width = 0, height = 0, colorType = 6;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); colorType = data[9]; }
    else if (type === 'IDAT') idats.push(data);
    else if (type === 'IEND') break;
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
      recon[dstOff + x] = (filter === 1 ? byte + a : filter === 2 ? byte + b : filter === 3 ? byte + ((a + b) >> 1) : filter === 4 ? byte + paeth(a, b, c) : byte) & 255;
    }
  }
  if (bpp === 4) return { width, height, rgba: recon };
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < recon.length; i += 3, j += 4) {
    rgba[j] = recon[i]; rgba[j + 1] = recon[i + 1]; rgba[j + 2] = recon[i + 2]; rgba[j + 3] = 255;
  }
  return { width, height, rgba };
}

function boxBlur(src, w, h, radius) {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const diam = radius * 2 + 1;
  for (let y = 0; y < h; y++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) sum += src[y * w + Math.max(0, Math.min(w - 1, k))];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / diam;
      sum += src[y * w + Math.min(w - 1, x + radius + 1)] - src[y * w + Math.max(0, x - radius)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) sum += tmp[Math.max(0, Math.min(h - 1, k)) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / diam;
      sum += tmp[Math.min(h - 1, y + radius + 1) * w + x] - tmp[Math.max(0, y - radius) * w + x];
    }
  }
  return dst;
}

function buildBossRelief(id) {
  const pngPath = path.join(ACTORS_DIR, `boss-${id}-hd2d.png`);
  const jsonPath = path.join(ACTORS_DIR, `boss-${id}-hd2d.json`);
  const outNormalPath = path.join(ACTORS_DIR, `boss-${id}-hd2d-normal.png`);
  const outHeightPath = path.join(ACTORS_DIR, `boss-${id}-hd2d-height.png`);

  const { width, height, rgba } = decodePngRgba(fs.readFileSync(pngPath));
  const json = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  const outRgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < outRgb.length; i += 3) {
    outRgb[i] = 128; outRgb[i + 1] = 128; outRgb[i + 2] = 255;
  }
  const outGray = new Uint8Array(width * height);

  const entries = Object.entries(json.frames);
  for (const [, entry] of entries) {
    const { x: fx, y: fy, w: fw, h: fh } = entry.frame;
    if (fw <= 2 || fh <= 2) continue;

    // 1. Chamfer distance from transparent silhouette edge
    const dist = new Float32Array(fw * fh);
    const luma = new Float32Array(fw * fh);
    const INF = 1e6;
    for (let ly = 0; ly < fh; ly++) {
      for (let lx = 0; lx < fw; lx++) {
        const pi = ((fy + ly) * width + (fx + lx)) * 4;
        if (rgba[pi + 3] < 128) {
          dist[ly * fw + lx] = 0;
        } else {
          const onEdge = lx === 0 || ly === 0 || lx === fw - 1 || ly === fh - 1;
          dist[ly * fw + lx] = onEdge ? 1 : INF;
          luma[ly * fw + lx] = (0.299 * rgba[pi] + 0.587 * rgba[pi + 1] + 0.114 * rgba[pi + 2]) / 255;
        }
      }
    }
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

    // 2. Multi-scale sculpted heightfield:
    //    - Deep spherical macro dome (46% of body span, NOT flat in the middle!)
    //    - Cylindrical horizontal torso curve (center spine protrudes forward!)
    //    - Meso armor-plate relief (bright plates bulge, dark joints carve deep)
    //    - Top-down 3/4 crown slope (head/shoulders closer to camera)
    const lumaSmooth = boxBlur(luma, fw, fh, 3);
    const hNorm = new Float32Array(fw * fh);
    const hDispRaw = new Float32Array(fw * fh);
    const domeRadius = Math.max(6, Math.min(maxDist * 0.95, Math.min(fw, fh) * 0.48));
    const halfW = Math.max(1, fw * 0.5);

    for (let ly = 0; ly < fh; ly++) {
      const yFrac = ly / Math.max(1, fh - 1);
      const crownBias = (1 - yFrac) * 0.22;
      for (let lx = 0; lx < fw; lx++) {
        const idx = ly * fw + lx;
        const d = dist[idx];
        if (d <= 0) continue;
        const t = Math.min(1, d / domeRadius);
        const dome = Math.sqrt(t * (2 - t));
        // Cylindrical horizontal curvature so giant Boss chests & shoulders round out in 3D
        const nxCenter = (lx - halfW) / halfW;
        const cyl = Math.sqrt(Math.max(0, 1 - nxCenter * nxCenter * 0.82));
        // Armor plate & cloak fold separation (bright raised plates vs dark recessed crevices)
        const plateDetail = (luma[idx] - lumaSmooth[idx]) * 0.72 + luma[idx] * 0.42;

        hNorm[idx] = dome * 0.56 + cyl * 0.30 + plateDetail * 0.48 + crownBias;
        hDispRaw[idx] = Math.max(0, Math.min(1, dome * 0.54 + cyl * 0.32 + lumaSmooth[idx] * 0.14 + crownBias * 0.55));
      }
    }

    // Smooth displacement field slightly so 24x24 vertex mesh extrudes cleanly without spikes
    const hDisp = boxBlur(hDispRaw, fw, fh, 2);

    // 3. Write height map + high-relief Sobel normal map
    const strength = 5.2;
    for (let ly = 0; ly < fh; ly++) {
      const ym = Math.max(0, ly - 1);
      const yp = Math.min(fh - 1, ly + 1);
      for (let lx = 0; lx < fw; lx++) {
        const idx = ly * fw + lx;
        if (dist[idx] <= 0) continue;
        const xm = Math.max(0, lx - 1);
        const xp = Math.min(fw - 1, lx + 1);

        const tl = hNorm[ym * fw + xm], t = hNorm[ym * fw + lx], tr = hNorm[ym * fw + xp];
        const l = hNorm[ly * fw + xm], r = hNorm[ly * fw + xp];
        const bl = hNorm[yp * fw + xm], b = hNorm[yp * fw + lx], br = hNorm[yp * fw + xp];

        const gx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
        const gy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
        const invLen = 1 / Math.hypot(gx, gy, 1);
        const nx = -gx * invLen;
        const ny = gy * invLen;
        const nz = invLen;

        const outIdx = ((fy + ly) * width + (fx + lx)) * 3;
        outRgb[outIdx] = Math.max(0, Math.min(255, Math.round((nx * 0.5 + 0.5) * 255)));
        outRgb[outIdx + 1] = Math.max(0, Math.min(255, Math.round((ny * 0.5 + 0.5) * 255)));
        outRgb[outIdx + 2] = Math.max(0, Math.min(255, Math.round((nz * 0.5 + 0.5) * 255)));

        outGray[(fy + ly) * width + (fx + lx)] = Math.max(0, Math.min(255, Math.round(hDisp[idx] * 255)));
      }
    }
  }

  const normBuf = encodePngRgb(width, height, outRgb);
  const heightBuf = encodePngGray(width, height, outGray);
  fs.writeFileSync(outNormalPath, normBuf);
  fs.writeFileSync(outHeightPath, heightBuf);
  console.log(
    `[H-P4 rev3] ${id} relief: normal=${Math.round(normBuf.length / 1024)}KB, height=${Math.round(heightBuf.length / 1024)}KB (${width}x${height}, ${entries.length} frames)`,
  );
}

for (const id of ['warden', 'archer', 'binder', 'regent']) {
  buildBossRelief(id);
}

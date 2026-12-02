#!/usr/bin/env node
/**
 * H-P4 rev4: Builds high-detail 2.5D HD-2D Seal Binder atlas DIRECTLY from the
 * approved concept illustrations (`docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/`):
 *   - binder-closed-rise.png -> idle_0..3 (core pulse), rise_0..1, hit, death_0..2
 *   - binder-slam.png        -> slam_0..1 (motion streaks cleaned)
 *   - binder-open.png        -> open_0..1, open_active_0..1 (blazing crystal core)
 *   - binder-stuck.png       -> stuck_0..1 (floor rune trimmed out so ground decal stays separate)
 *   - preserves `binder/seal` ground decal from existing atlas.
 *
 * Crisp pixel-art downscale (box-filtered to 1x pixel grid then 2x crisp nearest -> 24 px/unit)
 * so ALL carved stone cracks, runes, crimson inlays, and bronze filigree stay razor-sharp!
 * Then `build-boss-relief.mjs` generates matching 2.5D normal & height displacement maps.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../../..');
const CONCEPT_DIR = path.join(ROOT, 'docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2');
const LEGACY_BINDER_PNG = path.join(ROOT, 'public/assets/dungeon/p4/binder-v1.png');
const LEGACY_BINDER_JSON = path.join(ROOT, 'public/assets/dungeon/p4/binder-v1.json');
const OUT_DIR = path.join(ROOT, 'public/assets/hd2d/actors');

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = buf => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const out = Buffer.allocUnsafe(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
const paeth = (a, b, c) => {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};
function decodePng(file) {
  const buf = fs.readFileSync(file);
  let w = 0, h = 0, ct = 6;
  const idat = [];
  for (let off = 8; off < buf.length; ) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const d = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; }
    else if (type === 'IDAT') idat.push(d);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = ct === 2 ? 3 : 4;
  const st = w * bpp;
  const px = new Uint8Array(w * h * bpp);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)];
    const rs = y * (st + 1) + 1;
    const ds = y * st;
    for (let x = 0; x < st; x++) {
      const v = raw[rs + x];
      const a = x >= bpp ? px[ds + x - bpp] : 0;
      const b = y > 0 ? px[ds - st + x] : 0;
      const c = y > 0 && x >= bpp ? px[ds - st + x - bpp] : 0;
      px[ds + x] = (f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : f === 4 ? v + paeth(a, b, c) : v) & 255;
    }
  }
  if (bpp === 4) return { w, h, data: px };
  const rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = px[i * 3]; rgba[i * 4 + 1] = px[i * 3 + 1]; rgba[i * 4 + 2] = px[i * 3 + 2]; rgba[i * 4 + 3] = 255;
  }
  return { w, h, data: rgba };
}
function encodePng(w, h, rgba) {
  const st = w * 4;
  const raw = Buffer.allocUnsafe((st + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (st + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * st, st).copy(raw, y * (st + 1) + 1);
  }
  const ih = Buffer.allocUnsafe(13);
  ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4);
  ih[8] = 8; ih[9] = 6; ih[10] = ih[11] = ih[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ih),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Flood-fills white/near-white background from border pixels and keeps only the main connected component
 * (removes floating motion lines in binder-slam.png and isolated floor rune fragments in binder-stuck.png).
 */
function extractConceptSprite(img, opts = {}) {
  const { w, h, data } = img;
  const { cropBottomFrac = 1.0, whiteThresh = 236 } = opts;
  const maxYLimit = Math.floor(h * cropBottomFrac);
  const bg = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0, tail = 0;

  const isBgColor = idx => {
    const a = data[idx + 3];
    if (a < 40) return true;
    const r = data[idx], g = data[idx + 1], b = data[idx + 2];
    const minC = Math.min(r, g, b), maxC = Math.max(r, g, b);
    if (minC >= whiteThresh && maxC - minC <= 18) return true;
    // Strip light neutral-gray motion streaks in binder-slam.png
    if (opts.stripGrayStreaks && minC >= 120 && maxC - minC <= 16) return true;
    return false;
  };

  for (let x = 0; x < w; x++) {
    for (const y of [0, h - 1]) {
      const p = y * w + x;
      if (!bg[p] && isBgColor(p * 4)) { bg[p] = 1; q[tail++] = p; }
    }
  }
  for (let y = 0; y < h; y++) {
    for (const x of [0, w - 1]) {
      const p = y * w + x;
      if (!bg[p] && isBgColor(p * 4)) { bg[p] = 1; q[tail++] = p; }
    }
  }
  while (head < tail) {
    const p = q[head++];
    const x = p % w, y = (p - x) / w;
    if (x > 0 && !bg[p - 1] && isBgColor((p - 1) * 4)) { bg[p - 1] = 1; q[tail++] = p - 1; }
    if (x + 1 < w && !bg[p + 1] && isBgColor((p + 1) * 4)) { bg[p + 1] = 1; q[tail++] = p + 1; }
    if (y > 0 && !bg[p - w] && isBgColor((p - w) * 4)) { bg[p - w] = 1; q[tail++] = p - w; }
    if (y + 1 < h && !bg[p + w] && isBgColor((p + w) * 4)) { bg[p + w] = 1; q[tail++] = p + w; }
  }

  // Keep only the largest foreground connected component (drops motion streaks cleanly)
  const comp = new Int32Array(w * h);
  let bestId = 0, bestCount = 0, curId = 0;
  for (let y = 0; y < maxYLimit; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (bg[p] || comp[p]) continue;
      curId++;
      head = 0; tail = 0;
      comp[p] = curId; q[tail++] = p;
      let count = 0;
      while (head < tail) {
        const cur = q[head++];
        count++;
        const cx = cur % w, cy = (cur - cx) / w;
        if (cx > 0 && !bg[cur - 1] && !comp[cur - 1]) { comp[cur - 1] = curId; q[tail++] = cur - 1; }
        if (cx + 1 < w && !bg[cur + 1] && !comp[cur + 1]) { comp[cur + 1] = curId; q[tail++] = cur + 1; }
        if (cy > 0 && !bg[cur - w] && !comp[cur - w]) { comp[cur - w] = curId; q[tail++] = cur - w; }
        if (cy + 1 < maxYLimit && !bg[cur + w] && !comp[cur + w]) { comp[cur + w] = curId; q[tail++] = cur + w; }
      }
      if (count > bestCount) { bestCount = count; bestId = curId; }
    }
  }

  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < maxYLimit; y++) {
    for (let x = 0; x < w; x++) {
      if (comp[y * w + x] === bestId) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = new Uint8Array(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const p = (minY + y) * w + (minX + x);
      if (comp[p] !== bestId) continue;
      const si = p * 4, di = (y * cw + x) * 4;
      out[di] = data[si]; out[di + 1] = data[si + 1]; out[di + 2] = data[si + 2]; out[di + 3] = 255;
    }
  }
  return { w: cw, h: ch, data: out };
}

/**
 * Downscales high-res concept art onto a crisp HD-2D pixel grid (alpha 0|255, zero white fringe).
 */
function pixelizeSprite(src, targetH, pixelStep = 2) {
  const gridH = Math.max(16, Math.round(targetH / pixelStep));
  const gridW = Math.max(16, Math.round((src.w / src.h) * gridH));
  const grid = new Uint8Array(gridW * gridH * 4);

  for (let gy = 0; gy < gridH; gy++) {
    const sy0 = Math.floor((gy * src.h) / gridH);
    const sy1 = Math.max(sy0 + 1, Math.floor(((gy + 1) * src.h) / gridH));
    for (let gx = 0; gx < gridW; gx++) {
      const sx0 = Math.floor((gx * src.w) / gridW);
      const sx1 = Math.max(sx0 + 1, Math.floor(((gx + 1) * src.w) / gridW));
      let r = 0, g = 0, b = 0, hit = 0, tot = 0;
      for (let sy = sy0; sy < sy1; sy++) {
        for (let sx = sx0; sx < sx1; sx++) {
          tot++;
          const si = (sy * src.w + sx) * 4;
          if (src.data[si + 3] >= 128) {
            r += src.data[si]; g += src.data[si + 1]; b += src.data[si + 2]; hit++;
          }
        }
      }
      if (hit * 2 >= tot && hit > 0) {
        const di = (gy * gridW + gx) * 4;
        grid[di] = Math.round(r / hit);
        grid[di + 1] = Math.round(g / hit);
        grid[di + 2] = Math.round(b / hit);
        grid[di + 3] = 255;
      }
    }
  }

  // Clean 1px white halo defringe on outer pixels
  const opaque = (x, y) => x >= 0 && y >= 0 && x < gridW && y < gridH && grid[(y * gridW + x) * 4 + 3] >= 128;
  for (let y = 0; y < gridH; y++) {
    for (let x = 0; x < gridW; x++) {
      const idx = (y * gridW + x) * 4;
      if (grid[idx + 3] < 128) continue;
      if (!opaque(x - 1, y) || !opaque(x + 1, y) || !opaque(x, y - 1) || !opaque(x, y + 1)) {
        // Darken outer border pixels slightly into crisp dark obsidian outline
        grid[idx] = Math.round(grid[idx] * 0.45);
        grid[idx + 1] = Math.round(grid[idx + 1] * 0.42);
        grid[idx + 2] = Math.round(grid[idx + 2] * 0.48);
      }
    }
  }

  // Nearest-neighbor upscale by pixelStep for crisp HD-2D 24 px/unit density
  const ow = gridW * pixelStep;
  const oh = gridH * pixelStep;
  const out = new Uint8Array(ow * oh * 4);
  for (let y = 0; y < oh; y++) {
    const gy = Math.floor(y / pixelStep);
    for (let x = 0; x < ow; x++) {
      const gx = Math.floor(x / pixelStep);
      const si = (gy * gridW + gx) * 4;
      if (grid[si + 3] < 128) continue;
      const di = (y * ow + x) * 4;
      out[di] = grid[si]; out[di + 1] = grid[si + 1]; out[di + 2] = grid[si + 2]; out[di + 3] = 255;
    }
  }
  return { w: ow, h: oh, data: out };
}

function tintCoreVariant(base, name, { coreBoost = 0, brightness = 1.0, dy = 0, split = 0 } = {}) {
  const nw = base.w + split * 2;
  const nh = base.h;
  const out = new Uint8Array(nw * nh * 4);
  const midX = Math.floor(base.w * 0.5);

  for (let y = 0; y < base.h; y++) {
    // Organic jagged fracture seam along center when splitting during death
    const seamOffset = split > 0 ? Math.round(Math.sin(y * 0.14) * 5 + Math.cos(y * 0.31) * 2) : 0;
    const seamX = midX + seamOffset;
    for (let x = 0; x < base.w; x++) {
      const si = (y * base.w + x) * 4;
      if (base.data[si + 3] < 128) continue;
      let r = base.data[si], g = base.data[si + 1], b = base.data[si + 2];
      const isCore = r > 155 && r > g * 1.15 && r > b * 1.8;
      if (isCore && coreBoost !== 0) {
        r = Math.min(255, Math.round(r * (1 + coreBoost) + coreBoost * 45));
        g = Math.min(255, Math.round(g * (1 + coreBoost * 0.8) + coreBoost * 30));
        b = Math.min(255, Math.round(b * (1 + coreBoost * 0.5) + coreBoost * 12));
      } else if (brightness !== 1.0) {
        r = Math.max(0, Math.min(255, Math.round(r * brightness)));
        g = Math.max(0, Math.min(255, Math.round(g * brightness)));
        b = Math.max(0, Math.min(255, Math.round(b * brightness)));
      }
      const dx = x + split + (x < seamX ? -split : split);
      if (dx < 0 || dx >= nw) continue;
      const di = (y * nw + dx) * 4;
      out[di] = r; out[di + 1] = g; out[di + 2] = b; out[di + 3] = 255;
    }
  }
  const CANVAS = 480;
  const sx = Math.max(0, Math.round((CANVAS - nw) * 0.5));
  const sy = Math.max(0, Math.min(CANVAS - nh, Math.round(288 - nh + dy)));
  return { name, w: nw, h: nh, data: out, sx, sy, sw: CANVAS, sh: CANVAS };
}

function packShelf(items, maxW, pad) {
  const sorted = [...items].sort((a, b) => b.h - a.h || b.w - a.w);
  let x = 0, y = 0, rowH = 0;
  const placed = [];
  for (const item of sorted) {
    if (x + item.w > maxW) { x = 0; y += rowH + pad; rowH = 0; }
    placed.push({ item, x, y });
    x += item.w + pad;
    if (item.h > rowH) rowH = item.h;
  }
  return { w: maxW, h: y + rowH, placed };
}

// 1. Load & extract the 4 approved high-detail concept images
const closedSrc = extractConceptSprite(decodePng(path.join(CONCEPT_DIR, 'binder-closed-rise.png')));
const slamSrc = extractConceptSprite(decodePng(path.join(CONCEPT_DIR, 'binder-slam.png')), { stripGrayStreaks: true });
const openSrc = extractConceptSprite(decodePng(path.join(CONCEPT_DIR, 'binder-open.png')));
const stuckSrc = extractConceptSprite(decodePng(path.join(CONCEPT_DIR, 'binder-stuck.png')), { cropBottomFrac: 0.82 });

// 2. Crisp pixelize to HD-2D 24 px/unit (height ~220px for vertical monolith, ~150px for wide open wings)
const closedPx = pixelizeSprite(closedSrc, 224, 2);
const slamPx = pixelizeSprite(slamSrc, 224, 2);
const openPx = pixelizeSprite(openSrc, 152, 2);
const stuckPx = pixelizeSprite(stuckSrc, 214, 2);

const items = [
  // Base & 4-frame idle core-breathing loop
  tintCoreVariant(closedPx, 'binder/idle', { coreBoost: 0.05 }),
  tintCoreVariant(closedPx, 'binder/idle_0', { coreBoost: 0.0, dy: 0 }),
  tintCoreVariant(closedPx, 'binder/idle_1', { coreBoost: 0.16, dy: -2 }),
  tintCoreVariant(closedPx, 'binder/idle_2', { coreBoost: 0.34, dy: -4 }),
  tintCoreVariant(closedPx, 'binder/idle_3', { coreBoost: 0.14, dy: -2 }),
  // Rise (2 stages)
  tintCoreVariant(closedPx, 'binder/rise', { coreBoost: 0.28, dy: -16 }),
  tintCoreVariant(closedPx, 'binder/rise_0', { coreBoost: 0.20, dy: -10 }),
  tintCoreVariant(closedPx, 'binder/rise_1', { coreBoost: 0.42, dy: -22 }),
  // Slam (2 stages)
  tintCoreVariant(slamPx, 'binder/slam', { coreBoost: 0.35, dy: 6 }),
  tintCoreVariant(slamPx, 'binder/slam_0', { coreBoost: 0.25, dy: -4 }),
  tintCoreVariant(slamPx, 'binder/slam_1', { coreBoost: 0.45, dy: 10 }),
  // Open & Open Active (wings spread wide!)
  tintCoreVariant(openPx, 'binder/open', { coreBoost: 0.22, dy: -28 }),
  tintCoreVariant(openPx, 'binder/open_0', { coreBoost: 0.15, dy: -26 }),
  tintCoreVariant(openPx, 'binder/open_1', { coreBoost: 0.35, dy: -30 }),
  tintCoreVariant(openPx, 'binder/open_active', { coreBoost: 0.72, dy: -30 }),
  tintCoreVariant(openPx, 'binder/open_active_0', { coreBoost: 0.58, dy: -28 }),
  tintCoreVariant(openPx, 'binder/open_active_1', { coreBoost: 0.90, dy: -32 }),
  // Stuck (jammed into obsidian floor)
  tintCoreVariant(stuckPx, 'binder/stuck', { coreBoost: -0.35, brightness: 0.90, dy: 12 }),
  // Hit
  tintCoreVariant(closedPx, 'binder/hit', { coreBoost: 0.45, brightness: 1.18, dy: -2 }),
  // 3-stage death shatter (clean jagged stone chunks separating)
  tintCoreVariant(stuckPx, 'binder/death_0', { coreBoost: -0.25, brightness: 0.88, split: 4, dy: 8 }),
  tintCoreVariant(openPx, 'binder/death_1', { coreBoost: -0.45, brightness: 0.76, split: 14, dy: -6 }),
  tintCoreVariant(openPx, 'binder/death_2', { coreBoost: -0.65, brightness: 0.62, split: 26, dy: 6 }),
];

// 3. Preserve `binder/seal` ground decal from legacy binder-v1 (upscaled 1.5x crisp)
const legacyPng = decodePng(LEGACY_BINDER_PNG);
const legacyJson = JSON.parse(fs.readFileSync(LEGACY_BINDER_JSON, 'utf8'));
const sealEntry = legacyJson.frames['binder/seal'];
if (sealEntry) {
  const { x: fx, y: fy, w: fw, h: fh } = sealEntry.frame;
  const ow = Math.round(fw * 1.5), oh = Math.round(fh * 1.5);
  const data = new Uint8Array(ow * oh * 4);
  for (let y = 0; y < oh; y++) {
    const sy = Math.min(fh - 1, Math.floor((y * 2) / 3));
    for (let x = 0; x < ow; x++) {
      const sx = Math.min(fw - 1, Math.floor((x * 2) / 3));
      const si = ((fy + sy) * legacyPng.w + (fx + sx)) * 4;
      if (legacyPng.data[si + 3] < 128) continue;
      const di = (y * ow + x) * 4;
      data[di] = legacyPng.data[si]; data[di + 1] = legacyPng.data[si + 1]; data[di + 2] = legacyPng.data[si + 2]; data[di + 3] = 255;
    }
  }
  const sss = sealEntry.spriteSourceSize ?? { x: 0, y: 0 };
  const src = sealEntry.sourceSize ?? { w: fw, h: fh };
  items.push({
    name: 'binder/seal',
    w: ow,
    h: oh,
    data,
    sx: Math.round(sss.x * 1.5),
    sy: Math.round(sss.y * 1.5),
    sw: Math.round(src.w * 1.5),
    sh: Math.round(src.h * 1.5),
  });
}

let best = null;
for (const width of [1280, 1536, 1792, 2048]) {
  const p = packShelf(items, width, 2);
  if (!best || p.w * p.h < best.w * best.h) best = p;
}
const out = new Uint8Array(best.w * best.h * 4);
const frames = {};
for (const { item, x, y } of best.placed) {
  for (let ry = 0; ry < item.h; ry++) {
    out.set(item.data.subarray(ry * item.w * 4, (ry + 1) * item.w * 4), ((y + ry) * best.w + x) * 4);
  }
  frames[item.name] = {
    frame: { x, y, w: item.w, h: item.h },
    rotated: false,
    trimmed: true,
    spriteSourceSize: { x: item.sx, y: item.sy, w: item.w, h: item.h },
    sourceSize: { w: item.sw, h: item.sh },
  };
}
const sorted = {};
for (const k of Object.keys(frames).sort()) sorted[k] = frames[k];
fs.writeFileSync(path.join(OUT_DIR, 'boss-binder-hd2d.png'), encodePng(best.w, best.h, out));
fs.writeFileSync(
  path.join(OUT_DIR, 'boss-binder-hd2d.json'),
  JSON.stringify({
    frames: sorted,
    meta: { app: 'build-binder-concept-hd2d.mjs', version: '4.0', image: 'boss-binder-hd2d.png', format: 'RGBA8888', size: { w: best.w, h: best.h }, scale: '1', padding: 2 },
  }),
);
console.log(`[H-P4 rev4] binder concept HD-2D: ${items.length} frames -> ${best.w}x${best.h}`);

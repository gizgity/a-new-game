#!/usr/bin/env node
/**
 * H-P4-ART-02: Packs the 10 Blender 3D-rendered Seal Binder poses (160x160 crisp -> 3x 480x480)
 * + preserves `binder/seal` from the existing atlas into:
 *   - public/assets/hd2d/actors/boss-binder-hd2d.png
 *   - public/assets/hd2d/actors/boss-binder-hd2d.json
 *   - public/assets/hd2d/actors/boss-binder-hd2d-normal.png (true 3D camera-space normal map!)
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../../..');
const BAKE_DIR = path.join(ROOT, '.tmp/binder_bake');
const OUT_PNG = path.join(ROOT, 'public/assets/hd2d/actors/boss-binder-hd2d.png');
const OUT_JSON = path.join(ROOT, 'public/assets/hd2d/actors/boss-binder-hd2d.json');
const OUT_NORM = path.join(ROOT, 'public/assets/hd2d/actors/boss-binder-hd2d-normal.png');

const POSES = ['idle', 'hit', 'rise', 'slam', 'open', 'open_active', 'stuck', 'death_0', 'death_1', 'death_2'];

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
function encodePng(w, h, data, bpp = 4) {
  const st = w * bpp;
  const raw = Buffer.allocUnsafe((st + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (st + 1)] = 0;
    Buffer.from(data.buffer, data.byteOffset + y * st, st).copy(raw, y * (st + 1) + 1);
  }
  const ih = Buffer.allocUnsafe(13);
  ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4);
  ih[8] = 8; ih[9] = bpp === 3 ? 2 : 6; ih[10] = ih[11] = ih[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ih),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function upscale3xAndTrim(name, diffImg, normImg) {
  // Crisp alpha threshold + 3x nearest upscale onto 480x480 canvas (centered at x=240, y=220)
  let minX = diffImg.w, minY = diffImg.h, maxX = -1, maxY = -1;
  for (let y = 0; y < diffImg.h; y++) {
    for (let x = 0; x < diffImg.w; x++) {
      if (diffImg.data[(y * diffImg.w + x) * 4 + 3] >= 128) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  const sw = maxX - minX + 1;
  const sh = maxY - minY + 1;
  const scale = 3;
  const tw = sw * scale;
  const th = sh * scale;
  const diff = new Uint8Array(tw * th * 4);
  const norm = new Uint8Array(tw * th * 3);
  for (let i = 0; i < tw * th; i++) { norm[i * 3] = 128; norm[i * 3 + 1] = 128; norm[i * 3 + 2] = 255; }

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const si = ((minY + y) * diffImg.w + (minX + x)) * 4;
      if (diffImg.data[si + 3] < 128) continue;
      const r = diffImg.data[si], g = diffImg.data[si + 1], b = diffImg.data[si + 2];
      // Convert Blender camera-space normal (-Z toward camera -> +Z OpenGL tangent space)
      const nr = normImg.data[si];
      const ng = normImg.data[si + 1];
      const nb = Math.max(128, 255 - normImg.data[si + 2]);
      for (let py = 0; py < scale; py++) {
        for (let px = 0; px < scale; px++) {
          const di = ((y * scale + py) * tw + (x * scale + px)) * 4;
          const ni = ((y * scale + py) * tw + (x * scale + px)) * 3;
          diff[di] = r; diff[di + 1] = g; diff[di + 2] = b; diff[di + 3] = 255;
          norm[ni] = nr; norm[ni + 1] = ng; norm[ni + 2] = nb;
        }
      }
    }
  }
  // CRITICAL: P4_PIVOTS.binder is [0.5, 168/320] => pivotY = 252 on 480x480!
  // Align bottom tip (sy + th) AT OR ABOVE 252 so ZERO pixels ever sink below the floor Y=0!
  const footTarget =
    name === 'binder/rise'
      ? 206
      : name === 'binder/stuck'
        ? 252
        : name === 'binder/slam'
          ? 248
          : 238;
  const sx = Math.max(0, Math.min(480 - tw, Math.round(240 - tw * 0.5)));
  const sy = Math.max(0, Math.min(480 - th, footTarget - th));
  return { name, w: tw, h: th, sx, sy, sw: 480, sh: 480, diff, norm };
}

function packShelf(items, maxW, pad = 2) {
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

function main() {
  const oldPng = decodePng(OUT_PNG);
  const oldJson = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
  const items = [];

  // Preserve `binder/seal` intact
  const sealMeta = oldJson.frames['binder/seal'];
  if (sealMeta) {
    const { x: fx, y: fy, w: fw, h: fh } = sealMeta.frame;
    const diff = new Uint8Array(fw * fh * 4);
    const norm = new Uint8Array(fw * fh * 3);
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const si = ((fy + y) * oldPng.w + (fx + x)) * 4;
        const di = (y * fw + x) * 4;
        const ni = (y * fw + x) * 3;
        diff[di] = oldPng.data[si]; diff[di + 1] = oldPng.data[si + 1]; diff[di + 2] = oldPng.data[si + 2]; diff[di + 3] = oldPng.data[si + 3];
        norm[ni] = 128; norm[ni + 1] = 128; norm[ni + 2] = 255;
      }
    }
    items.push({
      name: 'binder/seal',
      w: fw,
      h: fh,
      sx: sealMeta.spriteSourceSize.x,
      sy: sealMeta.spriteSourceSize.y,
      sw: sealMeta.sourceSize.w,
      sh: sealMeta.sourceSize.h,
      diff,
      norm,
    });
  }

  for (const pose of POSES) {
    const dImg = decodePng(path.join(BAKE_DIR, `${pose}_diffuse.png`));
    const nImg = decodePng(path.join(BAKE_DIR, `${pose}_normal.png`));
    items.push(upscale3xAndTrim(`binder/${pose}`, dImg, nImg));
  }

  let best = null;
  for (const w of [1024, 1280, 1536]) {
    const p = packShelf(items, w, 2);
    if (!best || p.w * p.h < best.w * best.h) best = p;
  }

  const outDiff = new Uint8Array(best.w * best.h * 4);
  const outNorm = new Uint8Array(best.w * best.h * 3);
  for (let i = 0; i < best.w * best.h; i++) { outNorm[i * 3] = 128; outNorm[i * 3 + 1] = 128; outNorm[i * 3 + 2] = 255; }

  const frames = {};
  for (const { item, x, y } of best.placed) {
    for (let ry = 0; ry < item.h; ry++) {
      outDiff.set(item.diff.subarray(ry * item.w * 4, (ry + 1) * item.w * 4), ((y + ry) * best.w + x) * 4);
      outNorm.set(item.norm.subarray(ry * item.w * 3, (ry + 1) * item.w * 3), ((y + ry) * best.w + x) * 3);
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

  fs.writeFileSync(OUT_PNG, encodePng(best.w, best.h, outDiff, 4));
  fs.writeFileSync(OUT_NORM, encodePng(best.w, best.h, outNorm, 3));
  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify({
      frames: sorted,
      meta: { app: 'pack-binder-blender.mjs', version: '2.0', image: 'boss-binder-hd2d.png', format: 'RGBA8888', size: { w: best.w, h: best.h }, scale: '1', padding: 2 },
    }),
  );
  console.log(`[H-P4-ART-02] Packed ${items.length} Blender 3D Binder frames -> ${best.w}x${best.h} + true 3D normal map`);
}

main();

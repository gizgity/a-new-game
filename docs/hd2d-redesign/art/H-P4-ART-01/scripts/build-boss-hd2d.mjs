#!/usr/bin/env node
/**
 * H-P4-ART-01: Upscales the 4 approved Boss atlases (16 px/unit) by exactly 1.5x with
 * crisp nearest-neighbor (every 2 source px -> 3 output px, zero blur, alpha 0|255 only)
 * so they match the 24 px/unit HD-2D Player/Pack density while keeping world size identical.
 * Design/silhouette/palette are untouched (user decision 2026-12-01: "giu thiet ke").
 *
 * Inputs : public/assets/dungeon/p2/chain-warden-v1.*, public/assets/dungeon/p4/{archer,binder,regent}-v1.*
 * Outputs: public/assets/hd2d/actors/boss-{warden,archer,binder,regent}-hd2d.{png,json}
 * Then run build-actor-normals.mjs to generate the matching *-normal.png maps.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT_DIR = path.join(ROOT, 'public/assets/hd2d/actors');

const BOSSES = [
  { id: 'warden', json: 'public/assets/dungeon/p2/chain-warden-v1.json', png: 'public/assets/dungeon/p2/chain-warden-v1.png' },
  { id: 'archer', json: 'public/assets/dungeon/p4/archer-v1.json', png: 'public/assets/dungeon/p4/archer-v1.png' },
  { id: 'binder', json: 'public/assets/dungeon/p4/binder-v1.json', png: 'public/assets/dungeon/p4/binder-v1.png' },
  { id: 'regent', json: 'public/assets/dungeon/p4/regent-v1.json', png: 'public/assets/dungeon/p4/regent-v1.png' },
];

// --- PNG codec -------------------------------------------------------------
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

// --- 1.5x crisp upscale of one frame --------------------------------------
/** Output pixel o samples source floor(o * 2 / 3): 2 source px -> 3 output px. */
function upscaleFrame(atlas, entry) {
  const { x: fx, y: fy, w: fw, h: fh } = entry.frame;
  const ow = Math.round(fw * 1.5);
  const oh = Math.round(fh * 1.5);
  const data = new Uint8Array(ow * oh * 4);
  for (let y = 0; y < oh; y++) {
    const sy = Math.min(fh - 1, Math.floor((y * 2) / 3));
    for (let x = 0; x < ow; x++) {
      const sx = Math.min(fw - 1, Math.floor((x * 2) / 3));
      const si = ((fy + sy) * atlas.w + (fx + sx)) * 4;
      if (atlas.data[si + 3] < 128) continue;
      const di = (y * ow + x) * 4;
      data[di] = atlas.data[si];
      data[di + 1] = atlas.data[si + 1];
      data[di + 2] = atlas.data[si + 2];
      data[di + 3] = 255;
    }
  }
  return { w: ow, h: oh, data };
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

function buildBoss(spec) {
  const atlas = decodePng(path.join(ROOT, spec.png));
  const json = JSON.parse(fs.readFileSync(path.join(ROOT, spec.json), 'utf8'));
  const items = [];
  for (const [name, entry] of Object.entries(json.frames)) {
    const up = upscaleFrame(atlas, entry);
    const sss = entry.spriteSourceSize ?? { x: 0, y: 0 };
    const src = entry.sourceSize ?? { w: entry.frame.w, h: entry.frame.h };
    items.push({
      name,
      w: up.w,
      h: up.h,
      data: up.data,
      sx: Math.round(sss.x * 1.5),
      sy: Math.round(sss.y * 1.5),
      sw: Math.round(src.w * 1.5),
      sh: Math.round(src.h * 1.5),
    });
  }
  // Align foot baseline (sy + h) per direction to idle so attack/move transitions never jump vertically
  if (spec.id !== 'binder') {
    const idleFootByKey = new Map();
    for (const item of items) {
      const m = item.name.match(/^([^/]+(?:\/p[12])?\/(?:south|east|north|west))\/idle$/);
      if (m) idleFootByKey.set(m[1], item.sy + item.h);
    }
    for (const item of items) {
      if (item.name.includes('/death') || item.name.includes('/prop/') || item.name.includes('/hook/head')) continue;
      const m = item.name.match(/^([^/]+(?:\/p[12])?\/(?:south|east|north|west))\//);
      if (!m) continue;
      const targetFoot = idleFootByKey.get(m[1]);
      if (targetFoot !== undefined) {
        item.sy = Math.max(0, Math.min(item.sh - item.h, targetFoot - item.h));
      }
    }
  }
  let best = null;
  for (const width of [1024, 1280, 1536, 1792, 2048]) {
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
  const imageName = `boss-${spec.id}-hd2d.png`;
  fs.writeFileSync(path.join(OUT_DIR, imageName), encodePng(best.w, best.h, out));
  fs.writeFileSync(
    path.join(OUT_DIR, `boss-${spec.id}-hd2d.json`),
    JSON.stringify({
      frames: sorted,
      meta: { app: 'build-boss-hd2d.mjs', version: '1.0', image: imageName, format: 'RGBA8888', size: { w: best.w, h: best.h }, scale: '1', padding: 2 },
    }),
  );
  const mb = ((best.w * best.h * 4) / 1048576).toFixed(2);
  console.log(`[H-P4-ART-01] ${spec.id}: ${items.length} frames -> ${best.w}x${best.h} (${mb} MB VRAM)`);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const spec of BOSSES) buildBoss(spec);

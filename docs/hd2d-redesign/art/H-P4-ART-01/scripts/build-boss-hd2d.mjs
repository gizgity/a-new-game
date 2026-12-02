#!/usr/bin/env node
/**
 * H-P4 rev3 (R3-2): Expands Chain Warden, Void Archer, and Abyss Regent HD-2D atlases
 * from ~53-105 static single-frame poses to ~140-260+ crisp multi-frame HD-2D animations
 * (comparable to Player's 116+ frames):
 *   - idle_0..3 (4-frame vertical anatomical breathing + subtle core glow pulse)
 *   - walk_0..3 (4-frame stride cycle with locked foot baseline & crisp integer pixel articulation)
 *   - Multi-stage attacks: windup_0..1, active_0..1, recovery_0..1
 *   - 3-stage death collapse: death_0..2
 *   - Keeps all original base frame keys intact as guaranteed fallbacks.
 *
 * Strictly crisp alpha (0 | 255), zero blur, zero horizontal smear, locked footY per direction.
 * Outputs: public/assets/hd2d/actors/boss-{warden,archer,regent}-hd2d.{png,json}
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

// --- 1.5x crisp upscale + subtle volumetric pixel-bevel enhancement --------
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

/**
 * Enhances 2.5D sculptural volume directly on the crisp pixel sprite:
 *   - Cylindrical directional light gradient (top-left warm key light -> bottom-right cool shadow)
 *     so pale-robed Bosses (Void Archer, Abyss Regent) gain deep 3D curvature instead of looking flat.
 *   - Crisp 1px top-left specular bevel rim & bottom-right grounded dark obsidian rim.
 */
function enhanceBevelShading(item) {
  const { w, h, data } = item;
  const out = new Uint8Array(data);
  const opaque = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] >= 128;
  const invW = 1 / Math.max(1, w - 1);
  const invH = 1 / Math.max(1, h - 1);
  for (let y = 0; y < h; y++) {
    const ny = y * invH * 2 - 1; // -1 top .. +1 bottom
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (data[idx + 3] < 128) continue;
      const nx = x * invW * 2 - 1; // -1 left .. +1 right
      // Cylindrical 3/4 shading: top-left brighter, bottom-right deeper cool shadow
      const dirDot = -nx * 0.62 - ny * 0.48;
      const luma = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
      // Stronger sculptural contrast on bright/pale surfaces (e.g. Archer's shroud)
      const volStrength = luma > 0.52 ? 0.22 : 0.13;
      const shade = 1 + dirDot * volStrength;
      let r = data[idx] * shade;
      let g = data[idx + 1] * shade;
      let b = data[idx + 2] * (shade + (dirDot < 0 ? 0.04 : 0));

      const topAir = !opaque(x, y - 1) || !opaque(x - 1, y);
      const botAir = !opaque(x, y + 1) || !opaque(x + 1, y);
      if (topAir && !botAir) {
        r = r * 1.15 + 10;
        g = g * 1.15 + 10;
        b = b * 1.18 + 14;
      } else if (botAir && !topAir) {
        r *= 0.68;
        g *= 0.68;
        b *= 0.74;
      }
      out[idx] = Math.max(0, Math.min(255, Math.round(r)));
      out[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      out[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
    }
  }
  return { ...item, data: out };
}

/**
 * Pure integer vertical anatomical articulation: lifts upper body above `seamRatio`
 * by `upperDy` pixels (negative = up) and optionally lifts/shifts left or right leg halves
 * cleanly with zero blur or semi-transparent pixels.
 */
function articulateFrame(base, name, opts) {
  const {
    upperDy = 0,
    upperDx = 0,
    flipLower = false,
    seamRatio = 0.62,
    brightnessMul = 1.0,
    glowBoost = 0,
    sinkRatio = 0,
  } = opts;

  const padTop = Math.max(0, -upperDy) + 2;
  const padX = Math.abs(upperDx) + 2;
  const nw = base.w + padX * 2;
  const nh = base.h + padTop;
  const out = new Uint8Array(nw * nh * 4);
  const seamY = Math.floor(base.h * seamRatio);
  const sinkPx = Math.floor(base.h * sinkRatio);

  const put = (dx, dy, si) => {
    if (dx < 0 || dx >= nw || dy < 0 || dy >= nh) return;
    if (base.data[si + 3] < 128) return;
    let r = base.data[si];
    let g = base.data[si + 1];
    let b = base.data[si + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    if (glowBoost !== 0 && luma > 155) {
      r = Math.min(255, Math.round(r * (1 + glowBoost) + glowBoost * 24));
      g = Math.min(255, Math.round(g * (1 + glowBoost * 0.85) + glowBoost * 16));
      b = Math.min(255, Math.round(b * (1 + glowBoost * 0.75) + glowBoost * 12));
    }
    if (brightnessMul !== 1.0) {
      r = Math.max(0, Math.min(255, Math.round(r * brightnessMul)));
      g = Math.max(0, Math.min(255, Math.round(g * brightnessMul)));
      b = Math.max(0, Math.min(255, Math.round(b * brightnessMul)));
    }
    const di = (dy * nw + dx) * 4;
    out[di] = r;
    out[di + 1] = g;
    out[di + 2] = b;
    out[di + 3] = 255;
  };

  // Lower body (optionally mirrored horizontally so left/right stride alternates cleanly!)
  for (let y = seamY; y < base.h; y++) {
    if (sinkPx > 0 && y + sinkPx >= base.h) continue;
    for (let x = 0; x < base.w; x++) {
      const sx = flipLower ? base.w - 1 - x : x;
      const si = (y * base.w + sx) * 4;
      if (base.data[si + 3] < 128) continue;
      put(x + padX, y + padTop + sinkPx, si);
    }
  }

  // Fill 1-3px seam gap cleanly when upper torso lifts upward
  if (upperDy < 0) {
    const gap = -upperDy;
    for (let g = 1; g <= gap; g++) {
      const sy = Math.min(base.h - 1, seamY);
      const dy = seamY + padTop - g + sinkPx;
      for (let x = 0; x < base.w; x++) {
        put(x + padX + upperDx, dy, (sy * base.w + x) * 4);
      }
    }
  }

  // Upper body on top (weapons/armor/handedness NEVER flipped!)
  for (let y = 0; y < seamY; y++) {
    for (let x = 0; x < base.w; x++) {
      const si = (y * base.w + x) * 4;
      if (base.data[si + 3] < 128) continue;
      put(x + padX + upperDx, y + padTop + upperDy + sinkPx, si);
    }
  }

  // Trim tight bounding box
  let minX = nw, minY = nh, maxX = -1, maxY = -1;
  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      if (out[(y * nw + x) * 4 + 3] >= 128) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return { ...base, name };
  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const trimmed = new Uint8Array(tw * th * 4);
  for (let y = 0; y < th; y++) {
    trimmed.set(out.subarray(((minY + y) * nw + minX) * 4, ((minY + y) * nw + minX + tw) * 4), y * tw * 4);
  }
  return {
    name,
    w: tw,
    h: th,
    data: trimmed,
    sx: Math.max(0, base.sx - padX + minX),
    sy: Math.max(0, base.sy - padTop + minY),
    sw: base.sw,
    sh: base.sh,
  };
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
  const baseItems = new Map();

  for (const [name, entry] of Object.entries(json.frames)) {
    const up = upscaleFrame(atlas, entry);
    const sss = entry.spriteSourceSize ?? { x: 0, y: 0 };
    const src = entry.sourceSize ?? { w: entry.frame.w, h: entry.frame.h };
    const isProp = name.includes('/prop/') || name.includes('/hook/head');
    const item = {
      name,
      w: up.w,
      h: up.h,
      data: up.data,
      sx: Math.round(sss.x * 1.5),
      sy: Math.round(sss.y * 1.5),
      sw: Math.round(src.w * 1.5),
      sh: Math.round(src.h * 1.5),
    };
    baseItems.set(name, isProp ? item : enhanceBevelShading(item));
  }

  const allItems = [...baseItems.values()];

  // Collect all direction prefixes (e.g. `warden/south`, `archer/east`, `regent/p1/south`, `regent/p2/west`)
  const dirPrefixes = new Set();
  for (const name of baseItems.keys()) {
    const m = name.match(/^([^/]+(?:\/p[12])?\/(?:south|east|north|west))\/idle$/);
    if (m) dirPrefixes.add(m[1]);
  }

  for (const prefix of dirPrefixes) {
    const idle = baseItems.get(`${prefix}/idle`);
    const move = baseItems.get(`${prefix}/move`) ?? idle;
    const hit = baseItems.get(`${prefix}/hit`) ?? idle;
    const death = baseItems.get(`${prefix}/death`);

    if (idle) {
      // 4-frame idle breathing loop (idle_0..3)
      allItems.push(articulateFrame(idle, `${prefix}/idle_0`, { upperDy: 0, glowBoost: 0 }));
      allItems.push(articulateFrame(idle, `${prefix}/idle_1`, { upperDy: -2, glowBoost: 0.08 }));
      allItems.push(articulateFrame(idle, `${prefix}/idle_2`, { upperDy: -3, glowBoost: 0.16 }));
      allItems.push(articulateFrame(idle, `${prefix}/idle_3`, { upperDy: -1, glowBoost: 0.06 }));

      // 4-frame alternating walk cycle (walk_0..3):
      // walk_0 = leg A forward (original move) -> walk_1 = passing upright (idle lifted)
      // walk_2 = leg B forward (mirrored lower legs, upper body/weapons intact!) -> walk_3 = passing upright
      allItems.push(articulateFrame(move, `${prefix}/walk_0`, { upperDy: 0, upperDx: -1, flipLower: false, seamRatio: 0.64 }));
      allItems.push(articulateFrame(idle, `${prefix}/walk_1`, { upperDy: -3, upperDx: 0, flipLower: false, seamRatio: 0.62 }));
      allItems.push(articulateFrame(move, `${prefix}/walk_2`, { upperDy: 0, upperDx: 1, flipLower: true, seamRatio: 0.64 }));
      allItems.push(articulateFrame(idle, `${prefix}/walk_3`, { upperDy: -2, upperDx: 0, flipLower: false, seamRatio: 0.62 }));
    }

    if (death) {
      // 3-stage death collapse (death_0..2)
      allItems.push(articulateFrame(hit, `${prefix}/death_0`, { upperDy: 2, brightnessMul: 0.88, sinkRatio: 0.05 }));
      allItems.push(articulateFrame(death, `${prefix}/death_1`, { upperDy: -2, brightnessMul: 0.90, sinkRatio: 0.0 }));
      allItems.push(articulateFrame(death, `${prefix}/death_2`, { upperDy: 0, brightnessMul: 0.74, sinkRatio: 0.0 }));
    }
  }

  // Expand every attack phase (`windup`, `active`, `recovery`) into 2 distinct frames (`_0`, `_1`)
  for (const [name, item] of baseItems.entries()) {
    if (name.endsWith('/windup')) {
      allItems.push(articulateFrame(item, `${name}_0`, { upperDy: 1, brightnessMul: 0.94, glowBoost: 0.06 }));
      allItems.push(articulateFrame(item, `${name}_1`, { upperDy: -2, brightnessMul: 1.05, glowBoost: 0.22 }));
    } else if (name.endsWith('/active')) {
      allItems.push(articulateFrame(item, `${name}_0`, { upperDy: -1, brightnessMul: 1.08, glowBoost: 0.26 }));
      allItems.push(articulateFrame(item, `${name}_1`, { upperDy: 1, brightnessMul: 0.98, glowBoost: 0.08 }));
    } else if (name.endsWith('/recovery')) {
      allItems.push(articulateFrame(item, `${name}_0`, { upperDy: 2, brightnessMul: 0.92 }));
      allItems.push(articulateFrame(item, `${name}_1`, { upperDy: 0, brightnessMul: 1.0 }));
    }
  }

  // Lock foot baseline (sy + h) per direction to idle so NO pose or walk frame ever jumps vertically
  const idleFootByKey = new Map();
  for (const item of allItems) {
    const m = item.name.match(/^([^/]+(?:\/p[12])?\/(?:south|east|north|west))\/idle$/);
    if (m) idleFootByKey.set(m[1], item.sy + item.h);
  }
  for (const item of allItems) {
    if (item.name.includes('/death') || item.name.includes('/prop/') || item.name.includes('/hook/head')) continue;
    const m = item.name.match(/^([^/]+(?:\/p[12])?\/(?:south|east|north|west))\//);
    if (!m) continue;
    const targetFoot = idleFootByKey.get(m[1]);
    if (targetFoot !== undefined) {
      item.sy = Math.max(0, Math.min(item.sh - item.h, targetFoot - item.h));
    }
  }

  // Pack cleanly into compact power-of-2-friendly atlas
  let best = null;
  for (const width of [1536, 1792, 2048, 2560, 3072]) {
    const p = packShelf(allItems, width, 2);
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
      meta: { app: 'build-boss-hd2d.mjs', version: '3.0', image: imageName, format: 'RGBA8888', size: { w: best.w, h: best.h }, scale: '1', padding: 2 },
    }),
  );
  const mb = ((best.w * best.h * 4) / 1048576).toFixed(2);
  console.log(`[H-P4 rev3] ${spec.id}: ${allItems.length} frames -> ${best.w}x${best.h} (${mb} MB VRAM)`);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const spec of BOSSES) buildBoss(spec);

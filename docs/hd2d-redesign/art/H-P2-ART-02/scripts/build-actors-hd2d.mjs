#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../../../../..');

const INPUTS = {
  occultJson: path.join(ROOT, 'public/assets/actors/occult-actors.json'),
  occultPng: path.join(ROOT, 'public/assets/actors/occult-actors.png'),
  skillsJson: path.join(ROOT, 'public/assets/dungeon/p3/skills-v1.json'),
  skillsPng: path.join(ROOT, 'public/assets/dungeon/p3/skills-v1.png'),
  packJson: path.join(ROOT, 'public/assets/dungeon/p2/pack-actors-v1.json'),
  packPng: path.join(ROOT, 'public/assets/dungeon/p2/pack-actors-v1.png'),
};

const OUTPUTS = {
  playerPng: path.join(ROOT, 'public/assets/hd2d/actors/player-hd2d.png'),
  playerJson: path.join(ROOT, 'public/assets/hd2d/actors/player-hd2d.json'),
  packPng: path.join(ROOT, 'public/assets/hd2d/actors/pack-actors-hd2d.png'),
  packJson: path.join(ROOT, 'public/assets/hd2d/actors/pack-actors-hd2d.json'),
  bindings: path.join(ROOT, 'docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json'),
  preview: path.join(ROOT, 'docs/hd2d-redesign/art/H-P2-ART-02/sources/preview-sheet.png'),
  manifest: path.join(ROOT, 'docs/hd2d-redesign/art/H-P2-ART-02/MANIFEST.md'),
};

const DIRS = ['south', 'east', 'north', 'west'];
const PLAYER_BASE_POSES = [
  'idle', 'move', 'light1', 'light2', 'light3', 'heavy',
  'shoot', 'charged', 'windup', 'attack', 'recovery',
  'dash', 'dash-exit', 'hit', 'death',
];
const PLAYER_SKILL_POSES = ['pulse', 'channel', 'cast', 'deploy'];
const PLAYER_ALL_POSES = [...PLAYER_BASE_POSES, ...PLAYER_SKILL_POSES];

const PACK_STANDARD_POSES = ['idle', 'move', 'windup', 'attack', 'recovery', 'hit', 'death'];
const PACK_VOLATILE_POSES = ['idle', 'move', 'windup', 'attack', 'hit', 'death'];

const PACK_VARIANT_SPECS = [
  { id: 'grunt/escort-white', role: 'grunt', variant: 'escort-white', idleHeight: 54, soleOffset: 20.25, reinforcementScale: 1.1111111111111112 },
  { id: 'grunt/escort-blue', role: 'grunt', variant: 'escort-blue', idleHeight: 54, soleOffset: 20.25 },
  { id: 'grunt/leader-white', role: 'grunt', variant: 'leader-white', idleHeight: 60.5, soleOffset: 20.25 },
  { id: 'grunt/leader-blue', role: 'grunt', variant: 'leader-blue', idleHeight: 66, soleOffset: 20.25, hasAffix: true },
  { id: 'grunt/leader-amber', role: 'grunt', variant: 'leader-amber', idleHeight: 72, soleOffset: 20.25, hasAffix: true },
  { id: 'archer/escort-white', role: 'archer', variant: 'escort-white', idleHeight: 57, soleOffset: 21.375 },
  { id: 'archer/escort-blue', role: 'archer', variant: 'escort-blue', idleHeight: 57, soleOffset: 21.375 },
  { id: 'archer/leader-white', role: 'archer', variant: 'leader-white', idleHeight: 64, soleOffset: 21.375 },
  { id: 'archer/leader-blue', role: 'archer', variant: 'leader-blue', idleHeight: 69.5, soleOffset: 21.375, hasAffix: true },
  { id: 'archer/leader-amber', role: 'archer', variant: 'leader-amber', idleHeight: 76.5, soleOffset: 21.375, hasAffix: true },
  { id: 'bulwark/escort-white', role: 'bulwark', variant: 'escort-white', idleHeight: 75, soleOffset: 28.125 },
  { id: 'bulwark/escort-blue', role: 'bulwark', variant: 'escort-blue', idleHeight: 75, soleOffset: 28.125 },
  { id: 'bulwark/leader-white', role: 'bulwark', variant: 'leader-white', idleHeight: 84, soleOffset: 28.125 },
  { id: 'bulwark/leader-blue', role: 'bulwark', variant: 'leader-blue', idleHeight: 91.5, soleOffset: 28.125, hasAffix: true },
  { id: 'bulwark/leader-amber', role: 'bulwark', variant: 'leader-amber', idleHeight: 100.5, soleOffset: 28.125, hasAffix: true },
  { id: 'volatile/escort-white', role: 'volatile', variant: 'escort-white', idleHeight: 54, soleOffset: 20.25, isVolatile: true },
  { id: 'volatile/escort-blue', role: 'volatile', variant: 'escort-blue', idleHeight: 54, soleOffset: 20.25, isVolatile: true },
];

// ---------------------------------------------------------------------------
// 1. Pure Node.js PNG Codec (RGBA8, CRC32, Deflate level 9)
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const out = Buffer.allocUnsafe(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, 'ascii');
  if (data.length > 0) data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function decodePng(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 8;
  let w = 0;
  let h = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      if (bitDepth !== 8 || colorType !== 6) {
        throw new Error(`Unsupported PNG format in ${filePath}: bitDepth=${bitDepth} colorType=${colorType}`);
      }
    } else if (type === 'IDAT') {
      idats.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = w * 4;
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    const srcOff = y * (stride + 1) + 1;
    const dstOff = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[srcOff + x];
      const a = x >= 4 ? rgba[dstOff + x - 4] : 0;
      const b = y > 0 ? rgba[dstOff - stride + x] : 0;
      const c = (x >= 4 && y > 0) ? rgba[dstOff - stride + x - 4] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const pr = (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
        recon = (val + pr) & 0xff;
      }
      rgba[dstOff + x] = recon;
    }
  }
  return { w, h, data: rgba };
}

function encodePng(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  // Use Paeth scanline filter for compact lossless compression
  const stride = w * 4;
  const raw = Buffer.allocUnsafe(h * (stride + 1));
  for (let y = 0; y < h; y++) {
    const rowOff = y * (stride + 1);
    raw[rowOff] = 4; // Paeth
    const srcOff = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = rgba[srcOff + x];
      const a = x >= 4 ? rgba[srcOff + x - 4] : 0;
      const b = y > 0 ? rgba[srcOff - stride + x] : 0;
      const c = (x >= 4 && y > 0) ? rgba[srcOff - stride + x - 4] : 0;
      const p = a + b - c;
      const pa = Math.abs(p - a);
      const pb = Math.abs(p - b);
      const pc = Math.abs(p - c);
      const pr = (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
      raw[rowOff + 1 + x] = (val - pr) & 0xff;
    }
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------------------
// 2. Color Helpers & Pixel-Art Edge-Aware 1.5x Upscaler
// ---------------------------------------------------------------------------
const clampByte = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
const lerp = (a, b, t) => a + (b - a) * t;
const mixRgb = (r, g, b, tr, tg, tb, t) => [
  clampByte(lerp(r, tr, t)),
  clampByte(lerp(g, tg, t)),
  clampByte(lerp(b, tb, t)),
];

function extractSourceCanvas(atlasImg, frameEntry, alphaThresh = 115) {
  const sw = frameEntry.sourceSize ? frameEntry.sourceSize.w : frameEntry.frame.w;
  const sh = frameEntry.sourceSize ? frameEntry.sourceSize.h : frameEntry.frame.h;
  const ox = frameEntry.spriteSourceSize ? frameEntry.spriteSourceSize.x : 0;
  const oy = frameEntry.spriteSourceSize ? frameEntry.spriteSourceSize.y : 0;
  const { x, y, w, h } = frameEntry.frame;
  const out = new Uint8Array(sw * sh * 4);
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const si = ((y + py) * atlasImg.w + (x + px)) * 4;
      const a = atlasImg.data[si + 3];
      if (a < alphaThresh) continue;
      const dx = ox + px;
      const dy = oy + py;
      if (dx < 0 || dy < 0 || dx >= sw || dy >= sh) continue;
      const di = (dy * sw + dx) * 4;
      // Un-premultiply dark edge tint slightly if source had soft alpha
      const boost = a < 240 ? Math.min(1.45, 255 / Math.max(120, a)) : 1.0;
      out[di] = clampByte(atlasImg.data[si] * boost);
      out[di + 1] = clampByte(atlasImg.data[si + 1] * boost);
      out[di + 2] = clampByte(atlasImg.data[si + 2] * boost);
      out[di + 3] = 255;
    }
  }
  return { w: sw, h: sh, data: out };
}

function pixelsSimilar(data, i1, i2) {
  const a1 = data[i1 + 3];
  const a2 = data[i2 + 3];
  if (a1 === 0 && a2 === 0) return true;
  if (a1 === 0 || a2 === 0) return false;
  const dr = data[i1] - data[i2];
  const dg = data[i1 + 1] - data[i2 + 1];
  const db = data[i1 + 2] - data[i2 + 2];
  return (dr * dr + dg * dg + db * db) <= 784; // ~28 per channel Euclidean
}

function scale3x(src) {
  const { w, h, data } = src;
  const dw = w * 3;
  const dh = h * 3;
  const dst = new Uint8Array(dw * dh * 4);

  const idx = (x, y) => {
    const cx = x < 0 ? 0 : x >= w ? w - 1 : x;
    const cy = y < 0 ? 0 : y >= h ? h - 1 : y;
    return (cy * w + cx) * 4;
  };
  const copyPx = (di, si) => {
    dst[di] = data[si];
    dst[di + 1] = data[si + 1];
    dst[di + 2] = data[si + 2];
    dst[di + 3] = data[si + 3];
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const iE = (y * w + x) * 4;
      const iA = idx(x - 1, y - 1);
      const iB = idx(x, y - 1);
      const iC = idx(x + 1, y - 1);
      const iD = idx(x - 1, y);
      const iF = idx(x + 1, y);
      const iG = idx(x - 1, y + 1);
      const iH = idx(x, y + 1);
      const iI = idx(x + 1, y + 1);

      const simDB = pixelsSimilar(data, iD, iB);
      const simDH = pixelsSimilar(data, iD, iH);
      const simBF = pixelsSimilar(data, iB, iF);
      const simHF = pixelsSimilar(data, iH, iF);
      const simEC = pixelsSimilar(data, iE, iC);
      const simEA = pixelsSimilar(data, iE, iA);
      const simEG = pixelsSimilar(data, iE, iG);
      const simEI = pixelsSimilar(data, iE, iI);

      const p0 = (simDB && !simDH && !simBF) ? iD : iE;
      const p1 = ((simDB && !simDH && !simBF && !simEC) || (simBF && !simDB && !simHF && !simEA)) ? iB : iE;
      const p2 = (simBF && !simDB && !simHF) ? iF : iE;
      const p3 = ((simDB && !simDH && !simBF && !simEG) || (simDH && !simDB && !simHF && !simEA)) ? iD : iE;
      const p4 = iE;
      const p5 = ((simBF && !simDB && !simHF && !simEI) || (simHF && !simDH && !simBF && !simEC)) ? iF : iE;
      const p6 = (simDH && !simDB && !simHF) ? iD : iE;
      const p7 = ((simDH && !simDB && !simHF && !simEI) || (simHF && !simDH && !simBF && !simEG)) ? iH : iE;
      const p8 = (simHF && !simDH && !simBF) ? iF : iE;

      const bx = x * 3;
      const by = y * 3;
      copyPx(((by + 0) * dw + (bx + 0)) * 4, p0);
      copyPx(((by + 0) * dw + (bx + 1)) * 4, p1);
      copyPx(((by + 0) * dw + (bx + 2)) * 4, p2);
      copyPx(((by + 1) * dw + (bx + 0)) * 4, p3);
      copyPx(((by + 1) * dw + (bx + 1)) * 4, p4);
      copyPx(((by + 1) * dw + (bx + 2)) * 4, p5);
      copyPx(((by + 2) * dw + (bx + 0)) * 4, p6);
      copyPx(((by + 2) * dw + (bx + 1)) * 4, p7);
      copyPx(((by + 2) * dw + (bx + 2)) * 4, p8);
    }
  }
  return { w: dw, h: dh, data: dst };
}

/**
 * Downsamples a 3x Scale3x buffer by 2x using crisp medoid selection + binary alpha (no blur).
 */
function downsample2xCrisp(src3x, src) {
  const tw = Math.floor(src3x.w / 2);
  const th = Math.floor(src3x.h / 2);
  const dst = new Uint8Array(tw * th * 4);
  const sdata = src3x.data;
  const sw = src3x.w;

  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const sx = x * 2;
      const sy = y * 2;
      const coords = [
        (sy * sw + sx) * 4,
        (sy * sw + sx + 1) * 4,
        ((sy + 1) * sw + sx) * 4,
        ((sy + 1) * sw + sx + 1) * 4,
      ];
      const opaque = [];
      for (let k = 0; k < 4; k++) {
        if (sdata[coords[k] + 3] >= 128) opaque.push(coords[k]);
      }
      // If source pixel at (floor(x/1.5), floor(y/1.5)) was transparent, require 3/4 opaque subpixels to prevent edge bloat
      const ox = Math.min(src.w - 1, Math.floor((x * 2) / 3));
      const oy = Math.min(src.h - 1, Math.floor((y * 2) / 3));
      const srcWasOpaque = src.data[(oy * src.w + ox) * 4 + 3] >= 128;
      if (opaque.length < (srcWasOpaque ? 2 : 3)) continue;

      let chosen = opaque[0];
      if (opaque.length >= 2) {
        let avgR = 0, avgG = 0, avgB = 0;
        for (const oi of opaque) {
          avgR += sdata[oi];
          avgG += sdata[oi + 1];
          avgB += sdata[oi + 2];
        }
        avgR /= opaque.length;
        avgG /= opaque.length;
        avgB /= opaque.length;

        // Prefer crisp medoid closest to block mean (keeps exact pixel palette without gray blur)
        let bestDist = Infinity;
        for (const oi of opaque) {
          const dr = sdata[oi] - avgR;
          const dg = sdata[oi + 1] - avgG;
          const db = sdata[oi + 2] - avgB;
          const dist = dr * dr + dg * dg + db * db;
          if (dist < bestDist) {
            bestDist = dist;
            chosen = oi;
          }
        }
      }

      const di = (y * tw + x) * 4;
      dst[di] = sdata[chosen];
      dst[di + 1] = sdata[chosen + 1];
      dst[di + 2] = sdata[chosen + 2];
      dst[di + 3] = 255;
    }
  }
  return { w: tw, h: th, data: dst };
}

function upscale15xCrisp(src) {
  return downsample2xCrisp(scale3x(src), src);
}

function cleanOutlineAndSpecks(img, outlineRgb = [10, 14, 22]) {
  const { w, h, data } = img;
  // Pass 1: remove isolated 1px noise specks (0 opaque 4-neighbors)
  const remove = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] === 0) continue;
      let n = 0;
      if (x > 0 && data[(y * w + x - 1) * 4 + 3] > 0) n++;
      if (x + 1 < w && data[(y * w + x + 1) * 4 + 3] > 0) n++;
      if (y > 0 && data[((y - 1) * w + x) * 4 + 3] > 0) n++;
      if (y + 1 < h && data[((y + 1) * w + x) * 4 + 3] > 0) n++;
      if (n === 0) remove.push(i);
    }
  }
  for (const i of remove) {
    data[i] = 0;
    data[i + 1] = 0;
    data[i + 2] = 0;
    data[i + 3] = 0;
  }

  // Pass 2: snap very dark outer boundary pixels to crisp #0A0E16
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] === 0) continue;
      const isEdge =
        x === 0 || x === w - 1 || y === 0 || y === h - 1 ||
        data[(y * w + x - 1) * 4 + 3] === 0 ||
        data[(y * w + x + 1) * 4 + 3] === 0 ||
        data[((y - 1) * w + x) * 4 + 3] === 0 ||
        data[((y + 1) * w + x) * 4 + 3] === 0;
      if (!isEdge) continue;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum < 38) {
        data[i] = outlineRgb[0];
        data[i + 1] = outlineRgb[1];
        data[i + 2] = outlineRgb[2];
      }
      data[i + 3] = 255;
    }
  }
}

function getOpaqueBounds(img) {
  const { w, h, data } = img;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] === 255) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return x1 >= x0 ? { x0, y0, x1, y1, bw: x1 - x0 + 1, bh: y1 - y0 + 1 } : null;
}

function setPixel(img, x, y, r, g, b) {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  img.data[i] = r;
  img.data[i + 1] = g;
  img.data[i + 2] = b;
  img.data[i + 3] = 255;
}

// ---------------------------------------------------------------------------
// 3. P0 & P1 Palette Harmonization + Custom Feature Painting
// ---------------------------------------------------------------------------
function harmonizePlayerFrame(img, dir, pose, fromSkills) {
  const { w, h, data } = img;
  for (let i = 0; i < w * h * 4; i += 4) {
    if (data[i + 3] === 0) continue;
    let r = data[i], g = data[i + 1], b = data[i + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (lum < 28) {
      [r, g, b] = [10, 14, 22]; // #0A0E16 outline
    } else if (lum < 56 && sat < 0.45) {
      // Dark obsidian joints #141C28
      [r, g, b] = mixRgb(r, g, b, 20, 28, 40, 0.72);
    } else if (lum >= 175 && sat < 0.24) {
      // Ivory mask #F4F7EE / #BFCBBF
      const target = lum >= 210 ? [244, 247, 238] : [206, 217, 203];
      [r, g, b] = mixRgb(r, g, b, target[0], target[1], target[2], 0.68);
    } else if (g >= r + 15 && lum >= 155) {
      // Glowing cyan-mint core & blade #9DFFE2 / #E9FFF0
      const target = lum >= 215 ? [233, 255, 240] : [157, 255, 226];
      [r, g, b] = mixRgb(r, g, b, target[0], target[1], target[2], fromSkills ? 0.80 : 0.55);
    } else if (g >= r + 6) {
      // Jade armor #2C6E63 - #49A690
      const target = lum >= 105 ? [73, 166, 144] : [44, 110, 99];
      [r, g, b] = mixRgb(r, g, b, target[0], target[1], target[2], fromSkills ? 0.78 : 0.52);
    }
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }

  // Ensure crisp bright back core crystal on North facing (#9DFFE2 / #E9FFF0)
  if (dir === 'north' && pose !== 'death') {
    const b = getOpaqueBounds(img);
    if (b) {
      const cx = Math.round((b.x0 + b.x1) * 0.5);
      const cy = Math.round(b.y0 + Math.min(28, b.bh * 0.40));
      const coreShape = [
        [0, -4, 10, 14, 22],
        [-1, -3, 10, 14, 22], [0, -3, 157, 255, 226], [1, -3, 10, 14, 22],
        [-2, -2, 10, 14, 22], [-1, -2, 157, 255, 226], [0, -2, 233, 255, 240], [1, -2, 157, 255, 226], [2, -2, 10, 14, 22],
        [-2, -1, 10, 14, 22], [-1, -1, 157, 255, 226], [0, -1, 233, 255, 240], [1, -1, 233, 255, 240], [2, -1, 10, 14, 22],
        [-2, 0, 10, 14, 22], [-1, 0, 157, 255, 226], [0, 0, 255, 255, 248], [1, 0, 157, 255, 226], [2, 0, 10, 14, 22],
        [-2, 1, 10, 14, 22], [-1, 1, 107, 243, 208], [0, 1, 233, 255, 240], [1, 1, 157, 255, 226], [2, 1, 10, 14, 22],
        [-1, 2, 10, 14, 22], [0, 2, 157, 255, 226], [1, 2, 10, 14, 22],
        [0, 3, 10, 14, 22],
      ];
      for (const [dx, dy, r, g, bl] of coreShape) {
        setPixel(img, cx + dx, cy + dy, r, g, bl);
      }
    }
  }
  cleanOutlineAndSpecks(img);
}

function harmonizeTurretFrame(img) {
  const { w, h, data } = img;
  for (let i = 0; i < w * h * 4; i += 4) {
    if (data[i + 3] === 0) continue;
    let r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum < 24) {
      [r, g, b] = [10, 14, 22]; // #0A0E16 outline
    } else if (r >= g + 10 && lum >= 115) {
      // Muzzle/vent warm amber #FFCD8A
      [r, g, b] = mixRgb(r, g, b, 255, 205, 138, 0.80);
    } else if (lum >= 145) {
      // Bright barrel energy core & top muzzle glint #9DFFE2 / #E9FFF0 / #FFCD8A
      const target = lum >= 185 ? [233, 255, 240] : [157, 255, 226];
      [r, g, b] = mixRgb(r, g, b, target[0], target[1], target[2], 0.82);
    } else if (lum >= 110) {
      // Upper barrel bevel & warm brass ring accent
      [r, g, b] = mixRgb(r, g, b, 118, 175, 170, 0.55);
    } else {
      // Dark obsidian tripod & housing #1B2433 - #2E3B52
      const t = Math.max(0, Math.min(1, (lum - 24) / 86));
      [r, g, b] = [
        clampByte(lerp(24, 46, t)),
        clampByte(lerp(33, 59, t)),
        clampByte(lerp(48, 82, t)),
      ];
    }
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
  cleanOutlineAndSpecks(img);
}

function drawFloatingOrb(img, cx, cy, outerRgb, innerRgb, coreRgb) {
  const dark = [10, 14, 22];
  // 7x7 crisp glowing occult sphere with 1px dark rim for high contrast on any floor
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) {
        setPixel(img, cx + dx, cy + dy, coreRgb[0], coreRgb[1], coreRgb[2]);
      } else if (d2 <= 4) {
        setPixel(img, cx + dx, cy + dy, innerRgb[0], innerRgb[1], innerRgb[2]);
      } else if (d2 <= 9) {
        setPixel(img, cx + dx, cy + dy, outerRgb[0], outerRgb[1], outerRgb[2]);
      } else if (d2 <= 15) {
        setPixel(img, cx + dx, cy + dy, dark[0], dark[1], dark[2]);
      }
    }
  }
  // Cardinal crystalline tips
  setPixel(img, cx, cy - 4, coreRgb[0], coreRgb[1], coreRgb[2]);
  setPixel(img, cx, cy + 4, innerRgb[0], innerRgb[1], innerRgb[2]);
  setPixel(img, cx - 4, cy, innerRgb[0], innerRgb[1], innerRgb[2]);
  setPixel(img, cx + 4, cy, innerRgb[0], innerRgb[1], innerRgb[2]);
}

function paintAffixSigils(img, variant, dir) {
  const b = getOpaqueBounds(img);
  if (!b) return;
  const cx = Math.round((b.x0 + b.x1) * 0.5);
  const topY = b.y0;
  const isAmber = variant === 'leader-amber';
  const hi = isAmber ? [255, 240, 184] : [224, 250, 255];
  const mid = isAmber ? [255, 190, 85] : [66, 217, 255];
  const deep = isAmber ? [210, 120, 32] : [32, 130, 195];
  const dark = [10, 14, 22];

  // Crisp occult crown rune arc + 3 diamond sigil nodes above head
  const arcY = Math.max(5, topY - 3);
  const spanX = Math.max(16, Math.round(b.bw * 0.30));
  const arcPts = [
    [-spanX, arcY + 10], [-spanX + 3, arcY + 7], [-Math.round(spanX * 0.65), arcY + 4],
    [-Math.round(spanX * 0.35), arcY + 1], [0, arcY - 2],
    [Math.round(spanX * 0.35), arcY + 1], [Math.round(spanX * 0.65), arcY + 4],
    [spanX - 3, arcY + 7], [spanX, arcY + 10],
  ];
  for (let i = 0; i < arcPts.length - 1; i++) {
    const [x0, y0] = arcPts[i];
    const [x1, y1] = arcPts[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const px = cx + Math.round(lerp(x0, x1, s / steps));
      const py = Math.round(lerp(y0, y1, s / steps));
      setPixel(img, px, py - 1, dark[0], dark[1], dark[2]);
      setPixel(img, px, py + 2, dark[0], dark[1], dark[2]);
      setPixel(img, px, py, mid[0], mid[1], mid[2]);
      setPixel(img, px, py + 1, deep[0], deep[1], deep[2]);
    }
  }
  for (const [nx, ny] of [arcPts[0], arcPts[4], arcPts[8]]) {
    const px = cx + nx;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const md = Math.abs(dx) + Math.abs(dy);
        if (md === 0) setPixel(img, px + dx, ny + dy, 255, 255, 248);
        else if (md === 1) setPixel(img, px + dx, ny + dy, hi[0], hi[1], hi[2]);
        else if (md === 2) setPixel(img, px + dx, ny + dy, mid[0], mid[1], mid[2]);
      }
    }
  }

  // Twin side sigil rune diamonds beside shoulders
  const sy = Math.round(b.y0 + b.bh * 0.36);
  const leftX = Math.max(5, b.x0 - 2);
  const rightX = Math.min(img.w - 6, b.x1 + 2);
  const sideYShift = dir === 'east' ? -3 : dir === 'west' ? 3 : 0;
  for (const [sx, sdy] of [[leftX, -sideYShift], [rightX, sideYShift]]) {
    const py = sy + sdy;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const md = Math.abs(dx) + Math.abs(dy);
        if (md === 0) setPixel(img, sx + dx, py + dy, 255, 255, 248);
        else if (md === 1) setPixel(img, sx + dx, py + dy, hi[0], hi[1], hi[2]);
        else if (md === 2) setPixel(img, sx + dx, py + dy, mid[0], mid[1], mid[2]);
        else if (md === 3) setPixel(img, sx + dx, py + dy, dark[0], dark[1], dark[2]);
      }
    }
  }
}

function harmonizePackFrame(img, role, variant, dir, pose) {
  const { w, h, data } = img;
  const roleAccent = {
    grunt: [255, 111, 135],    // #FF6F87
    archer: [195, 153, 255],   // #C399FF
    volatile: [255, 204, 128], // #FFCC80
    bulwark: [99, 217, 245],   // #63D9F5
  }[role];

  for (let i = 0; i < w * h * 4; i += 4) {
    if (data[i + 3] === 0) continue;
    let r = data[i], g = data[i + 1], b = data[i + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (lum < 26) {
      [r, g, b] = [10, 14, 22];
    } else if (sat < 0.24 && lum < 105) {
      // Cold dark obsidian armor #151824 - #2A3346
      const t = (lum - 26) / 79;
      [r, g, b] = mixRgb(r, g, b, Math.round(lerp(21, 42, t)), Math.round(lerp(24, 51, t)), Math.round(lerp(36, 70, t)), 0.58);
    } else if (variant === 'leader-amber' && (r > b + 35 && g >= 110 && lum >= 130)) {
      // Amber leader crown & trim #FFBE55 / #FFF0B8
      const target = lum >= 200 ? [255, 240, 184] : [255, 190, 85];
      [r, g, b] = mixRgb(r, g, b, target[0], target[1], target[2], 0.55);
    } else if ((variant === 'leader-blue' || variant === 'escort-blue') && (b > r + 25 && lum >= 120)) {
      // Blue rarity electric cyan trim #42D9FF / #7BE8FF
      const target = variant === 'leader-blue' ? [66, 217, 255] : [123, 232, 255];
      [r, g, b] = mixRgb(r, g, b, target[0], target[1], target[2], 0.45);
    } else if (variant === 'leader-white' && sat < 0.22 && lum >= 140) {
      [r, g, b] = mixRgb(r, g, b, 232, 238, 245, 0.50);
    } else if (sat >= 0.30 && lum >= 95) {
      // Boost role semantic P1 accent without blowing out shading
      const boost = role === 'volatile' && lum >= 165 ? 0.58 : 0.38;
      [r, g, b] = mixRgb(r, g, b, roleAccent[0], roleAccent[1], roleAccent[2], boost);
    }
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }

  // Leader-Amber: 2 floating amber occult orbs beside shoulders (#FFBE55 / #FFF0B8)
  if (variant === 'leader-amber' && pose !== 'death') {
    const b = getOpaqueBounds(img);
    if (b) {
      const shoulderY = Math.max(10, Math.round(b.y0 + b.bh * 0.25));
      // Measure width at the shoulder band so orbs sit neatly beside shoulders rather than past wide shields/capes
      let sx0 = w, sx1 = -1;
      for (let sy = Math.max(0, shoulderY - 6); sy <= Math.min(h - 1, shoulderY + 6); sy++) {
        for (let sx = b.x0; sx <= b.x1; sx++) {
          if (data[(sy * w + sx) * 4 + 3] === 255) {
            if (sx < sx0) sx0 = sx;
            if (sx > sx1) sx1 = sx;
          }
        }
      }
      if (sx1 < sx0) { sx0 = b.x0; sx1 = b.x1; }
      const lx = Math.max(6, sx0 - 5);
      const rx = Math.min(w - 7, sx1 + 5);
      const ly = shoulderY + (dir === 'east' ? -3 : dir === 'west' ? 2 : 0);
      const ry = shoulderY + (dir === 'east' ? 2 : dir === 'west' ? -3 : 0);
      drawFloatingOrb(img, lx, ly, [230, 145, 45], [255, 190, 85], [255, 240, 184]);
      drawFloatingOrb(img, rx, ry, [230, 145, 45], [255, 190, 85], [255, 240, 184]);
    }
  }

  // Dedicated affixWindup sigil energy for 6 leader-blue / leader-amber variants
  if (pose === 'affixWindup') {
    paintAffixSigils(img, variant, dir);
  }

  cleanOutlineAndSpecks(img);
}

/**
 * Generates dedicated Volatile `selfDetonated` frame (cracked amber core burst + asymmetric obsidian shards).
 */
function buildVolatileSelfDetonatedFrame(attackImg, variant, dir) {
  const w = 216;
  const h = 216;
  const img = { w, h, data: new Uint8Array(w * h * 4) };
  const b = getOpaqueBounds(attackImg);
  const cx = b ? Math.round((b.x0 + b.x1) * 0.5) : 108;
  const cy = b ? Math.min(122, Math.round((b.y0 + b.y1) * 0.5)) : 114;
  const isBlue = variant === 'escort-blue';
  const dirShift = dir === 'east' ? 3 : dir === 'west' ? -3 : 0;

  // 1. Fractured radial energy burst (organic jagged rays)
  const rays = [
    [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7],
    [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7],
  ];
  for (let dy = -20; dy <= 20; dy++) {
    for (let dx = -20; dx <= 20; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist > 20) continue;
      let rayAlign = 0;
      if (dist > 0.5) {
        const nx = dx / dist;
        const ny = dy / dist;
        for (const [rx, ry] of rays) {
          const dot = nx * rx + ny * ry;
          if (dot > rayAlign) rayAlign = dot;
        }
      } else {
        rayAlign = 1;
      }
      const reach = rayAlign > 0.94 ? 19 : rayAlign > 0.84 ? 14 : 9.5;
      if (dist <= 4.5) {
        setPixel(img, cx + dx, cy + dy, 255, 248, 224); // #FFF8E0
      } else if (dist <= 8.5 || (dist <= reach - 4 && rayAlign > 0.90)) {
        setPixel(img, cx + dx, cy + dy, 255, 204, 128); // #FFCC80
      } else if (dist <= reach) {
        if (isBlue && rayAlign > 0.92 && Math.abs(dx) > 4 && Math.abs(dy) > 4) {
          setPixel(img, cx + dx, cy + dy, 123, 232, 255); // #7BE8FF
        } else {
          setPixel(img, cx + dx, cy + dy, 255, 148, 48); // #FF9430
        }
      }
    }
  }

  // 2. Asymmetric angular obsidian shell shards flying outward (above sole line y <= 142)
  const shards = [
    [-16 + dirShift, -14, 7, 5, 0.4],
    [15 + dirShift, -15, 6, 6, -0.5],
    [-21 + dirShift, 3, 7, 5, -0.3],
    [20 + dirShift, 2, 6, 6, 0.4],
    [-12 + dirShift, 15, 6, 5, 0.6],
    [13 + dirShift, 14, 7, 4, -0.4],
  ];
  for (const [ox, oy, sw, sh, skew] of shards) {
    const sx = cx + ox;
    const sy = Math.min(135, cy + oy);
    for (let py = -sh; py <= sh; py++) {
      for (let px = -sw; px <= sw; px++) {
        const u = (px + py * skew) / sw;
        const v = (py - px * skew * 0.5) / sh;
        const edge = Math.abs(u) + Math.abs(v);
        if (edge > 1.05) continue;
        const innerFacing = (px * ox + py * oy) < -2;
        if (edge > 0.72) {
          if (innerFacing) {
            setPixel(img, sx + px, sy + py, 255, 184, 77); // glowing crack edge
          } else {
            setPixel(img, sx + px, sy + py, 10, 14, 22);
          }
        } else if (edge > 0.35) {
          setPixel(img, sx + px, sy + py, 32, 42, 60);
        } else {
          setPixel(img, sx + px, sy + py, isBlue ? 78 : 54, isBlue ? 128 : 66, isBlue ? 158 : 88);
        }
      }
    }
  }

  cleanOutlineAndSpecks(img);
  return img;
}

// ---------------------------------------------------------------------------
// 4. Tight Trim & MaxRects Bin Packer (rotated: false, padding: 2)
// ---------------------------------------------------------------------------
function trimFrame(name, img) {
  const b = getOpaqueBounds(img);
  if (!b) {
    return {
      name,
      sourceW: img.w,
      sourceH: img.h,
      sx: 0,
      sy: 0,
      w: 1,
      h: 1,
      pixels: new Uint8Array(4),
    };
  }
  const pixels = new Uint8Array(b.bw * b.bh * 4);
  for (let y = 0; y < b.bh; y++) {
    const srcOff = ((b.y0 + y) * img.w + b.x0) * 4;
    const dstOff = y * b.bw * 4;
    pixels.set(img.data.subarray(srcOff, srcOff + b.bw * 4), dstOff);
  }
  return {
    name,
    sourceW: img.w,
    sourceH: img.h,
    sx: b.x0,
    sy: b.y0,
    w: b.bw,
    h: b.bh,
    pixels,
  };
}

function packMaxRects(items, binW, binH, padding = 2, sortFn, mode = 'bssf') {
  const sorted = [...items].sort(sortFn);
  let freeRects = [{ x: 0, y: 0, w: binW + padding, h: binH + padding }];
  const placements = [];

  for (const item of sorted) {
    const rw = item.w + padding;
    const rh = item.h + padding;
    let bestScore1 = Infinity;
    let bestScore2 = Infinity;
    let bestRect = null;

    for (const fr of freeRects) {
      if (fr.w >= rw && fr.h >= rh) {
        let s1, s2;
        if (mode === 'bl') {
          s1 = fr.y + rh;
          s2 = fr.x;
        } else if (mode === 'baf') {
          s1 = fr.w * fr.h - rw * rh;
          s2 = Math.min(Math.abs(fr.w - rw), Math.abs(fr.h - rh));
        } else {
          const leftoverH = Math.abs(fr.w - rw);
          const leftoverV = Math.abs(fr.h - rh);
          s1 = Math.min(leftoverH, leftoverV);
          s2 = Math.max(leftoverH, leftoverV);
        }
        if (s1 < bestScore1 || (s1 === bestScore1 && s2 < bestScore2)) {
          bestScore1 = s1;
          bestScore2 = s2;
          bestRect = { x: fr.x, y: fr.y, w: rw, h: rh };
        }
      }
    }
    if (!bestRect) return null;

    placements.push({ item, x: bestRect.x, y: bestRect.y });

    const nextFree = [];
    for (const fr of freeRects) {
      if (
        bestRect.x >= fr.x + fr.w ||
        bestRect.x + bestRect.w <= fr.x ||
        bestRect.y >= fr.y + fr.h ||
        bestRect.y + bestRect.h <= fr.y
      ) {
        nextFree.push(fr);
        continue;
      }
      if (bestRect.x > fr.x && bestRect.x < fr.x + fr.w) {
        nextFree.push({ x: fr.x, y: fr.y, w: bestRect.x - fr.x, h: fr.h });
      }
      if (bestRect.x + bestRect.w < fr.x + fr.w) {
        nextFree.push({ x: bestRect.x + bestRect.w, y: fr.y, w: fr.x + fr.w - (bestRect.x + bestRect.w), h: fr.h });
      }
      if (bestRect.y > fr.y && bestRect.y < fr.y + fr.h) {
        nextFree.push({ x: fr.x, y: fr.y, w: fr.w, h: bestRect.y - fr.y });
      }
      if (bestRect.y + bestRect.h < fr.y + fr.h) {
        nextFree.push({ x: fr.x, y: bestRect.y + bestRect.h, w: fr.w, h: fr.y + fr.h - (bestRect.y + bestRect.h) });
      }
    }

    freeRects = [];
    for (let i = 0; i < nextFree.length; i++) {
      const a = nextFree[i];
      let contained = false;
      for (let j = 0; j < nextFree.length; j++) {
        if (i === j) continue;
        const b = nextFree[j];
        if (a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h) {
          contained = true;
          break;
        }
      }
      if (!contained) freeRects.push(a);
    }
  }
  return placements;
}

function packOptimal(items, candidates, padding = 2) {
  const sorts = [
    (a, b) => (b.h - a.h) || (b.w - a.w),
    (a, b) => (Math.max(b.h, b.w) - Math.max(a.h, a.w)) || (b.h * b.w - a.h * a.w),
    (a, b) => (b.h * b.w - a.h * a.w) || (b.h - a.h),
    (a, b) => (b.w - a.w) || (b.h - a.h),
  ];
  const modes = ['bssf', 'baf', 'bl'];
  const ordered = [...candidates].sort((a, b) => (a[0] * a[1]) - (b[0] * b[1]));
  for (const [w, h] of ordered) {
    for (const sortFn of sorts) {
      for (const mode of modes) {
        const placements = packMaxRects(items, w, h, padding, sortFn, mode);
        if (placements) return { w, h, placements };
      }
    }
  }
  const minArea = items.reduce((s, it) => s + (it.w + padding) * (it.h + padding), 0);
  throw new Error(`Failed to pack ${items.length} frames (minArea=${minArea}) into any candidate atlas dimension`);
}

function buildAtlasArtifacts(imageFilename, items, candidates, padding = 2) {
  const packed = packOptimal(items, candidates, padding);
  const rgba = new Uint8Array(packed.w * packed.h * 4);
  const frames = {};
  const byName = [...packed.placements].sort((a, b) => a.item.name.localeCompare(b.item.name));

  for (const { item, x, y } of byName) {
    for (let py = 0; py < item.h; py++) {
      const srcOff = py * item.w * 4;
      const dstOff = ((y + py) * packed.w + x) * 4;
      rgba.set(item.pixels.subarray(srcOff, srcOff + item.w * 4), dstOff);
    }
    frames[item.name] = {
      frame: { x, y, w: item.w, h: item.h },
      rotated: false,
      trimmed: true,
      spriteSourceSize: { x: item.sx, y: item.sy, w: item.w, h: item.h },
      sourceSize: { w: item.sourceW, h: item.sourceH },
    };
  }

  const json = {
    frames,
    meta: {
      app: 'build-actors-hd2d.mjs',
      version: '1.0',
      image: imageFilename,
      format: 'RGBA8888',
      size: { w: packed.w, h: packed.h },
      scale: '1',
      padding,
    },
  };
  return { w: packed.w, h: packed.h, rgba, json };
}

// ---------------------------------------------------------------------------
// 5. Build Bindings v2 (K-A2) & Contact Preview Sheet
// ---------------------------------------------------------------------------
function buildBindingsV2() {
  const variants = PACK_VARIANT_SPECS.map((spec) => {
    const directions = {};
    for (const dir of DIRS) {
      if (spec.isVolatile) {
        directions[dir] = {
          idle: `${spec.id}/${dir}/idle`,
          move: `${spec.id}/${dir}/move`,
          windup: `${spec.id}/${dir}/windup`,
          attack: `${spec.id}/${dir}/attack`,
          hit: `${spec.id}/${dir}/hit`,
          death: `${spec.id}/${dir}/death`,
          recovery: null,
          terminal: {
            selfDetonated: `${spec.id}/${dir}/selfDetonated`,
            killed: `${spec.id}/${dir}/death`,
          },
        };
      } else {
        const entry = {
          idle: `${spec.id}/${dir}/idle`,
          move: `${spec.id}/${dir}/move`,
          windup: `${spec.id}/${dir}/windup`,
          attack: `${spec.id}/${dir}/attack`,
          recovery: `${spec.id}/${dir}/recovery`,
          hit: `${spec.id}/${dir}/hit`,
          death: `${spec.id}/${dir}/death`,
        };
        if (spec.hasAffix) {
          entry.activeAffix = {
            spines: { windup: `${spec.id}/${dir}/affixWindup`, commit: `${spec.id}/${dir}/affixWindup` },
            delayedMarks: { windup: `${spec.id}/${dir}/affixWindup`, commit: `${spec.id}/${dir}/affixWindup` },
            snareLine: { windup: `${spec.id}/${dir}/affixWindup`, commit: `${spec.id}/${dir}/affixWindup` },
          };
        }
        directions[dir] = entry;
      }
    }
    const obj = {
      id: spec.id,
      role: spec.role,
      variant: spec.variant,
      idleHeight: spec.idleHeight,
      soleOffset: spec.soleOffset,
    };
    if (spec.reinforcementScale !== undefined) obj.reinforcementScale = spec.reinforcementScale;
    obj.directions = directions;
    return obj;
  });

  return {
    schemaVersion: 2,
    revision: 1,
    contract: 'K-A2',
    atlases: {
      player: {
        atlas: 'player-hd2d',
        imagePath: 'assets/hd2d/actors/player-hd2d.png',
        jsonPath: 'assets/hd2d/actors/player-hd2d.json',
        pixelsPerWorldUnit: 24,
        worldScale: 16 / 24,
        artPpuRef: 48,
        player: {
          sourceSizePx: [144, 144],
          pivotPx: [72, 90],
          pivotNormalized: [0.5, 0.625],
          idleHeightPx: 60,
          directions: DIRS,
          poses: PLAYER_ALL_POSES,
          frameTemplate: 'player/{dir}/{pose}',
        },
        turret: {
          sourceSizePx: [72, 60],
          pivotPx: [36, 42],
          pivotNormalized: [0.5, 0.7],
          frameCount: 16,
          frameTemplate: 'turret/{index}',
        },
      },
      pack: {
        atlas: 'pack-actors-hd2d',
        imagePath: 'assets/hd2d/actors/pack-actors-hd2d.png',
        jsonPath: 'assets/hd2d/actors/pack-actors-hd2d.json',
        pixelsPerWorldUnit: 24,
        worldScale: 16 / 24,
        artPpuRef: 48,
        sourceSizePx: [216, 216],
        pivotPx: [108, 144],
        pivotNormalized: [0.5, 2 / 3],
        variants,
      },
    },
  };
}

function buildPreviewSheet(playerFramesMap, packFramesMap) {
  const W = 1280;
  const H = 720;
  const rgba = new Uint8Array(W * H * 4);
  // Dark obsidian studio backdrop #0B101B
  for (let i = 0; i < W * H * 4; i += 4) {
    rgba[i] = 11;
    rgba[i + 1] = 16;
    rgba[i + 2] = 27;
    rgba[i + 3] = 255;
  }

  const drawGridLines = (yPos, xStart, xEnd, col = [34, 48, 72]) => {
    for (let x = xStart; x < xEnd; x++) {
      const i = (yPos * W + x) * 4;
      rgba[i] = col[0];
      rgba[i + 1] = col[1];
      rgba[i + 2] = col[2];
    }
  };

  const blitSprite = (frame, dx, dy, scale = 1) => {
    if (!frame) return;
    for (let py = 0; py < frame.h; py++) {
      for (let px = 0; px < frame.w; px++) {
        const si = (py * frame.w + px) * 4;
        if (frame.pixels[si + 3] === 0) continue;
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            const tx = dx + (frame.sx + px) * scale + sx;
            const ty = dy + (frame.sy + py) * scale + sy;
            if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
            const di = (ty * W + tx) * 4;
            rgba[di] = frame.pixels[si];
            rgba[di + 1] = frame.pixels[si + 1];
            rgba[di + 2] = frame.pixels[si + 2];
            rgba[di + 3] = 255;
          }
        }
      }
    }
  };

  // Row 1: Player 4 directions + combat/skills + Turret (ground line y = 175)
  drawGridLines(175, 24, W - 24);
  const row1Keys = [
    'player/south/idle', 'player/east/idle', 'player/north/idle', 'player/west/idle',
    'player/south/light1', 'player/south/shoot', 'player/south/pulse', 'player/south/cast',
  ];
  row1Keys.forEach((k, idx) => {
    const f = playerFramesMap.get(k);
    blitSprite(f, 28 + idx * 124, 175 - 90, 1);
  });
  ['turret/0', 'turret/4', 'turret/8'].forEach((k, idx) => {
    const f = playerFramesMap.get(k);
    blitSprite(f, 1020 + idx * 78, 175 - 42, 1);
  });

  // Row 2: 4 Pack Roles (south idle & attack/affix) (ground line y = 415)
  drawGridLines(415, 24, W - 24);
  const row2Keys = [
    'grunt/escort-white/south/idle',
    'grunt/escort-white/south/attack',
    'archer/escort-white/south/idle',
    'archer/escort-white/south/attack',
    'volatile/escort-white/south/idle',
    'volatile/escort-white/south/windup',
    'volatile/escort-white/south/selfDetonated',
    'volatile/escort-blue/south/selfDetonated',
    'bulwark/escort-white/south/idle',
  ];
  row2Keys.forEach((k, idx) => {
    const f = packFramesMap.get(k);
    blitSprite(f, 10 + idx * 135, 415 - 144, 1);
  });

  // Row 3: Escort vs Leader & Rarity + affixWindup (ground line y = 665)
  drawGridLines(665, 24, W - 24);
  const row3Keys = [
    'bulwark/escort-white/south/idle',
    'bulwark/escort-blue/south/idle',
    'bulwark/leader-white/south/idle',
    'bulwark/leader-blue/south/idle',
    'bulwark/leader-blue/south/affixWindup',
    'bulwark/leader-amber/south/idle',
    'bulwark/leader-amber/south/affixWindup',
    'grunt/leader-amber/south/affixWindup',
    'archer/leader-amber/south/affixWindup',
  ];
  row3Keys.forEach((k, idx) => {
    const f = packFramesMap.get(k);
    blitSprite(f, 10 + idx * 135, 665 - 144, 1);
  });

  return encodePng(W, H, rgba);
}

// ---------------------------------------------------------------------------
// 6. Self-Verification & Manifest
// ---------------------------------------------------------------------------
function sha256File(filePath, normalizeLf = false) {
  let buf = fs.readFileSync(filePath);
  if (normalizeLf) {
    buf = Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
  }
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function assertAtlasesAndBindings(playerAtlas, packAtlas, bindings) {
  const playerKeys = Object.keys(playerAtlas.json.frames);
  const packKeys = Object.keys(packAtlas.json.frames);

  if (playerKeys.length !== 92) {
    throw new Error(`Expected 92 frames in player-hd2d, got ${playerKeys.length}`);
  }
  for (const dir of DIRS) {
    for (const pose of PLAYER_ALL_POSES) {
      const key = `player/${dir}/${pose}`;
      const f = playerAtlas.json.frames[key];
      if (!f) throw new Error(`Missing player frame: ${key}`);
      if (f.rotated !== false) throw new Error(`Frame ${key} must have rotated=false`);
      if (f.sourceSize.w !== 144 || f.sourceSize.h !== 144) throw new Error(`Invalid sourceSize on ${key}`);
    }
  }
  for (let i = 0; i < 16; i++) {
    const key = `turret/${i}`;
    const f = playerAtlas.json.frames[key];
    if (!f) throw new Error(`Missing turret frame: ${key}`);
    if (f.rotated !== false) throw new Error(`Frame ${key} must have rotated=false`);
    if (f.sourceSize.w !== 72 || f.sourceSize.h !== 60) throw new Error(`Invalid sourceSize on ${key}`);
  }

  if (packKeys.length !== 500) {
    throw new Error(`Expected 500 frames in pack-actors-hd2d, got ${packKeys.length}`);
  }
  for (const spec of PACK_VARIANT_SPECS) {
    const poses = spec.isVolatile ? [...PACK_VOLATILE_POSES, 'selfDetonated'] : [...PACK_STANDARD_POSES, ...(spec.hasAffix ? ['affixWindup'] : [])];
    for (const dir of DIRS) {
      for (const pose of poses) {
        const key = `${spec.id}/${dir}/${pose}`;
        const f = packAtlas.json.frames[key];
        if (!f) throw new Error(`Missing pack frame: ${key}`);
        if (f.rotated !== false) throw new Error(`Frame ${key} must have rotated=false`);
        if (f.sourceSize.w !== 216 || f.sourceSize.h !== 216) throw new Error(`Invalid sourceSize on ${key}`);
      }
    }
  }

  // Verify padding >= 2 and zero overlaps
  for (const [label, atlas] of [['player-hd2d', playerAtlas], ['pack-actors-hd2d', packAtlas]]) {
    const rects = Object.entries(atlas.json.frames).map(([k, v]) => ({ k, ...v.frame }));
    for (let i = 0; i < rects.length; i++) {
      const a = rects[i];
      if (a.x < 0 || a.y < 0 || a.x + a.w > atlas.w || a.y + a.h > atlas.h) {
        throw new Error(`${label} frame out of bounds: ${a.k}`);
      }
      for (let j = i + 1; j < rects.length; j++) {
        const b = rects[j];
        const overlapX = a.x < b.x + b.w + 2 && a.x + a.w + 2 > b.x;
        const overlapY = a.y < b.y + b.h + 2 && a.y + a.h + 2 > b.y;
        if (overlapX && overlapY) {
          throw new Error(`${label} padding/overlap violation between ${a.k} and ${b.k}`);
        }
      }
    }
  }

  // Verify zero semi-transparent alpha [1..254]
  let semiAlphaCount = 0;
  for (const [label, atlas] of [['player-hd2d', playerAtlas], ['pack-actors-hd2d', packAtlas]]) {
    for (let i = 3; i < atlas.rgba.length; i += 4) {
      const a = atlas.rgba[i];
      if (a !== 0 && a !== 255) semiAlphaCount++;
    }
    if (semiAlphaCount > 0) {
      throw new Error(`${label} has ${semiAlphaCount} semi-transparent pixels`);
    }
  }

  // Verify VRAM budget
  if (playerAtlas.w > 1024 || playerAtlas.h > 512) {
    throw new Error(`player-hd2d exceeds 1024x512: ${playerAtlas.w}x${playerAtlas.h}`);
  }
  const playerVramMb = (playerAtlas.w * playerAtlas.h * 4) / (1024 * 1024);
  const packVramMb = (packAtlas.w * packAtlas.h * 4) / (1024 * 1024);
  const totalVramMb = playerVramMb + packVramMb;
  if (playerVramMb > 2.0) {
    throw new Error(`player-hd2d VRAM ${playerVramMb.toFixed(2)} MB > 2.00 MB`);
  }
  if (totalVramMb >= 12.0) {
    throw new Error(`Total VRAM ${totalVramMb.toFixed(2)} MB >= 12.00 MB`);
  }

  // Verify bindings-v1.json frame resolution
  for (const v of bindings.atlases.pack.variants) {
    for (const dir of DIRS) {
      const d = v.directions[dir];
      for (const p of ['idle', 'move', 'windup', 'attack', 'hit', 'death']) {
        if (!packAtlas.json.frames[d[p]]) throw new Error(`Binding missing frame ${d[p]}`);
      }
      if (v.role === 'volatile') {
        if (d.recovery !== null) throw new Error(`Volatile recovery must be null on ${v.id}`);
        if (!packAtlas.json.frames[d.terminal.selfDetonated]) throw new Error(`Binding missing terminal.selfDetonated`);
        if (!packAtlas.json.frames[d.terminal.killed]) throw new Error(`Binding missing terminal.killed`);
      } else {
        if (!packAtlas.json.frames[d.recovery]) throw new Error(`Binding missing recovery on ${v.id}`);
      }
      if (d.activeAffix) {
        for (const ak of ['spines', 'delayedMarks', 'snareLine']) {
          if (!packAtlas.json.frames[d.activeAffix[ak].windup]) throw new Error(`Binding missing affix windup`);
          if (!packAtlas.json.frames[d.activeAffix[ak].commit]) throw new Error(`Binding missing affix commit`);
        }
      }
    }
  }

  return { playerVramMb, packVramMb, totalVramMb, semiAlphaCount };
}

function main() {
  const occultImg = decodePng(INPUTS.occultPng);
  const occultJson = JSON.parse(fs.readFileSync(INPUTS.occultJson, 'utf8'));
  const skillsImg = decodePng(INPUTS.skillsPng);
  const skillsJson = JSON.parse(fs.readFileSync(INPUTS.skillsJson, 'utf8'));
  const packImg = decodePng(INPUTS.packPng);
  const packJson = JSON.parse(fs.readFileSync(INPUTS.packJson, 'utf8'));

  // Build Player + Turret (92 frames)
  const playerTrimmed = [];
  const playerMap = new Map();

  for (const dir of DIRS) {
    for (const pose of PLAYER_BASE_POSES) {
      const key = `player/${dir}/${pose}`;
      const src = extractSourceCanvas(occultImg, occultJson.frames[key], 128);
      const up = upscale15xCrisp(src);
      harmonizePlayerFrame(up, dir, pose, false);
      const t = trimFrame(key, up);
      playerTrimmed.push(t);
      playerMap.set(key, t);
    }
    for (const pose of PLAYER_SKILL_POSES) {
      const key = `player/${dir}/${pose}`;
      const src = extractSourceCanvas(skillsImg, skillsJson.frames[key], 115);
      const up = upscale15xCrisp(src);
      harmonizePlayerFrame(up, dir, pose, true);
      const t = trimFrame(key, up);
      playerTrimmed.push(t);
      playerMap.set(key, t);
    }
  }

  for (let i = 0; i < 16; i++) {
    const key = `turret/${i}`;
    const src = extractSourceCanvas(skillsImg, skillsJson.frames[key], 120);
    const up = upscale15xCrisp(src);
    harmonizeTurretFrame(up);
    const t = trimFrame(key, up);
    playerTrimmed.push(t);
    playerMap.set(key, t);
  }

  // Build Pack Actors (500 frames)
  const packTrimmed = [];
  const packMap = new Map();

  for (const spec of PACK_VARIANT_SPECS) {
    const basePoses = spec.isVolatile ? PACK_VOLATILE_POSES : PACK_STANDARD_POSES;
    for (const dir of DIRS) {
      let attackUp = null;
      for (const pose of basePoses) {
        const key = `${spec.id}/${dir}/${pose}`;
        const src = extractSourceCanvas(packImg, packJson.frames[key], 118);
        const up = upscale15xCrisp(src);
        harmonizePackFrame(up, spec.role, spec.variant, dir, pose);
        if (pose === 'attack') attackUp = up;
        const t = trimFrame(key, up);
        packTrimmed.push(t);
        packMap.set(key, t);
      }

      if (spec.hasAffix) {
        const key = `${spec.id}/${dir}/affixWindup`;
        const src = extractSourceCanvas(packImg, packJson.frames[key], 118);
        const up = upscale15xCrisp(src);
        harmonizePackFrame(up, spec.role, spec.variant, dir, 'affixWindup');
        const t = trimFrame(key, up);
        packTrimmed.push(t);
        packMap.set(key, t);
      }

      if (spec.isVolatile) {
        const key = `${spec.id}/${dir}/selfDetonated`;
        const detUp = buildVolatileSelfDetonatedFrame(attackUp, spec.variant, dir);
        const t = trimFrame(key, detUp);
        packTrimmed.push(t);
        packMap.set(key, t);
      }
    }
  }

  // Pack atlases within VRAM budget (< 12 MB total; player <= 1024x512)
  const playerAtlas = buildAtlasArtifacts(
    'player-hd2d.png',
    playerTrimmed,
    [
      [640, 448],
      [640, 480],
      [640, 512],
      [704, 448],
      [704, 480],
      [768, 416],
      [768, 448],
      [768, 480],
      [768, 512],
      [896, 448],
      [1024, 384],
      [1024, 448],
      [1024, 512],
    ],
    2,
  );

  const packAtlas = buildAtlasArtifacts(
    'pack-actors-hd2d.png',
    packTrimmed,
    [
      [1536, 1536],
      [1536, 1664],
      [1536, 1728],
      [1536, 1760],
      [1664, 1600],
      [1664, 1632],
      [1792, 1472],
      [1792, 1504],
      [1920, 1408],
      [2048, 1280],
      [2048, 1312],
      [1728, 1536],
      [1664, 1664],
      [1792, 1536],
      [2048, 1344],
      [1792, 1600],
      [2048, 1408],
      [1920, 1536],
    ],
    2,
  );

  const bindings = buildBindingsV2();
  const stats = assertAtlasesAndBindings(playerAtlas, packAtlas, bindings);

  // Write outputs
  for (const outPath of Object.values(OUTPUTS)) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
  }
  fs.writeFileSync(OUTPUTS.playerPng, encodePng(playerAtlas.w, playerAtlas.h, playerAtlas.rgba));
  fs.writeFileSync(OUTPUTS.playerJson, `${JSON.stringify(playerAtlas.json, null, 2)}\n`, 'utf8');
  fs.writeFileSync(OUTPUTS.packPng, encodePng(packAtlas.w, packAtlas.h, packAtlas.rgba));
  fs.writeFileSync(OUTPUTS.packJson, `${JSON.stringify(packAtlas.json, null, 2)}\n`, 'utf8');
  fs.writeFileSync(OUTPUTS.bindings, `${JSON.stringify(bindings, null, 2)}\n`, 'utf8');
  fs.writeFileSync(OUTPUTS.preview, buildPreviewSheet(playerMap, packMap));

  const manifestLines = [
    '# H-P2-ART-02 — Core Actors HD-2D Atlases Manifest & Provenance',
    '',
    '- **Ticket:** `H-P2-ART-02`',
    '- **Contract:** `K-A2` (`H-P2_ACTORS_ATLAS_SPEC.md` rev1)',
    '- **Concept Reference (`ACCEPTED`):** `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-02/actors-concept-v1.png`',
    '- **Generator Script:** `docs/hd2d-redesign/art/H-P2-ART-02/scripts/build-actors-hd2d.mjs` (Node.js thuần, zero external deps)',
    '- **Scale & Pixel Density:** `1.5×` HD-2D crisp pixel-art (`Scale3x` + `2×` medoid downsample + binary alpha `0`/`255` + 1px `#0A0E16` outline), `pixelsPerWorldUnit = 24`, `worldScale = 0.6666666666666666`.',
    '',
    '## 1. Legacy Master Sources (Read-Only)',
    '',
    '| Input | SHA-256 (`bytes`) |',
    '| --- | --- |',
    `| \`public/assets/actors/occult-actors.png\` | \`${sha256File(INPUTS.occultPng)}\` |`,
    `| \`public/assets/actors/occult-actors.json\` | \`${sha256File(INPUTS.occultJson, true)}\` |`,
    `| \`public/assets/dungeon/p3/skills-v1.png\` | \`${sha256File(INPUTS.skillsPng)}\` |`,
    `| \`public/assets/dungeon/p3/skills-v1.json\` | \`${sha256File(INPUTS.skillsJson, true)}\` |`,
    `| \`public/assets/dungeon/p2/pack-actors-v1.png\` | \`${sha256File(INPUTS.packPng)}\` |`,
    `| \`public/assets/dungeon/p2/pack-actors-v1.json\` | \`${sha256File(INPUTS.packJson, true)}\` |`,
    '',
    '## 2. Production Outputs & SHA-256',
    '',
    '| File | Kích thước / Frames | VRAM RGBA8 | SHA-256 (`bytes`) | SHA-256 (`lf`) |',
    '| --- | --- | --- | --- | --- |',
    `| \`public/assets/hd2d/actors/player-hd2d.png\` | \`${playerAtlas.w}×${playerAtlas.h}\` (\`92\` frames) | \`${stats.playerVramMb.toFixed(2)} MB\` | \`${sha256File(OUTPUTS.playerPng)}\` | — |`,
    `| \`public/assets/hd2d/actors/player-hd2d.json\` | \`92\` frames (\`76\` Player + \`16\` Turret) | — | \`${sha256File(OUTPUTS.playerJson)}\` | \`${sha256File(OUTPUTS.playerJson, true)}\` |`,
    `| \`public/assets/hd2d/actors/pack-actors-hd2d.png\` | \`${packAtlas.w}×${packAtlas.h}\` (\`500\` frames) | \`${stats.packVramMb.toFixed(2)} MB\` | \`${sha256File(OUTPUTS.packPng)}\` | — |`,
    `| \`public/assets/hd2d/actors/pack-actors-hd2d.json\` | \`500\` frames (\`17\` variants × \`4\` dirs + \`24\` \`affixWindup\` + \`8\` \`selfDetonated\`) | — | \`${sha256File(OUTPUTS.packJson)}\` | \`${sha256File(OUTPUTS.packJson, true)}\` |`,
    `| \`docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json\` | Schema v2 (\`K-A2\`), \`17\` variants | — | \`${sha256File(OUTPUTS.bindings)}\` | \`${sha256File(OUTPUTS.bindings, true)}\` |`,
    `| \`docs/hd2d-redesign/art/H-P2-ART-02/sources/preview-sheet.png\` | \`1280×720\` visual contact sheet | — | \`${sha256File(OUTPUTS.preview)}\` | — |`,
    '',
    '## 3. Kiểm định tự động (`build-actors-hd2d.mjs`)',
    '',
    '| Hạng mục | Kết quả | Chi tiết |',
    '| --- | --- | --- |',
    `| \`player-hd2d\` frames | **PASS** | \`92 / 92\` (\`76\` Player \`144×144\` pivot \`[72, 90]\` + \`16\` Turret \`72×60\` pivot \`[36, 42]\`) |`,
    `| \`pack-actors-hd2d\` frames | **PASS** | \`500 / 500\` (\`420\` standard + \`24\` \`affixWindup\` + \`56\` volatile gồm \`8\` \`selfDetonated\`), \`216×216\` pivot \`[108, 144]\` |`,
    '| Missing frames / Bindings resolution | **PASS** | `0` missing frames; toàn bộ `variants` trong `bindings-v1.json` resolve 100% |',
    '| Alpha nhị phân (`0` / `255`) | **PASS** | `0` pixel bán trong suốt `alpha ∈ [1..254]` trên cả 2 atlas |',
    '| Format & Padding (`rotated: false`) | **PASS** | `trimmed: true`, `rotated: false`, `padding: 2` px (0 overlap) |',
    `| Ngân sách VRAM (\`< 12.00 MB\`) | **PASS** | \`${stats.playerVramMb.toFixed(2)} MB\` + \`${stats.packVramMb.toFixed(2)} MB\` = **\`${stats.totalVramMb.toFixed(2)} MB\`** |`,
    '',
  ].join('\n');

  fs.writeFileSync(OUTPUTS.manifest, manifestLines, 'utf8');

  console.log(JSON.stringify({
    playerAtlas: { w: playerAtlas.w, h: playerAtlas.h, frames: Object.keys(playerAtlas.json.frames).length, vramMb: Number(stats.playerVramMb.toFixed(2)) },
    packAtlas: { w: packAtlas.w, h: packAtlas.h, frames: Object.keys(packAtlas.json.frames).length, vramMb: Number(stats.packVramMb.toFixed(2)) },
    totalVramMb: Number(stats.totalVramMb.toFixed(2)),
    semiAlphaCount: stats.semiAlphaCount,
  }, null, 2));
}

main();

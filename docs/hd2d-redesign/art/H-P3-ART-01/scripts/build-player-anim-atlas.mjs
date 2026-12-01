#!/usr/bin/env node
/**
 * H-P3-ART-01: Extracts crisp 1:1 pixel-art animation frames from the generated
 * `player-south-sheet.png` and `player-east-sheet.png` (2x4 grids on #FF00FF),
 * snaps colors to the exact approved Player palette, aligns foot baseline to Y=90
 * on 144x144 (height ~60px), mirrors East -> West, and packs into `player-hd2d.png/json`.
 *
 * Keeps all 92 original base frames intact and adds:
 *   south / east / west: idle_0..3 (4f), walk_0..3 (4f) -> 24 new frames (total 116).
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../../../../..');

const PLAYER_PNG = path.join(ROOT, 'public/assets/hd2d/actors/player-hd2d.png');
const PLAYER_JSON = path.join(ROOT, 'public/assets/hd2d/actors/player-hd2d.json');
const SOUTH_SHEET = path.join(ROOT, 'docs/hd2d-redesign/art/H-P3-ART-01/sources/player-south-sheet.png');
const EAST_SHEET = path.join(ROOT, 'docs/hd2d-redesign/art/H-P3-ART-01/sources/player-east-sheet.png');
const VERIFY_OUT = path.join(ROOT, '.tmp/player-anim-verify.png');

const CANVAS_W = 144;
const CANVAS_H = 144;
const FOOT_Y = 90;
const CENTER_X = 72;
const TARGET_H = 60;

// ---------------------------------------------------------------------------
// PNG RGBA8 codec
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

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(filePath) {
  const buf = fs.readFileSync(filePath);
  let width = 0, height = 0, colorType = 6;
  const idat = [];
  let off = 8;
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    off += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = colorType === 2 ? 3 : 4;
  const stride = width * bpp;
  const reconBuf = new Uint8Array(width * height * bpp);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const dstStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const v = raw[rowStart + x];
      const a = x >= bpp ? reconBuf[dstStart + x - bpp] : 0;
      const b = y > 0 ? reconBuf[dstStart - stride + x] : 0;
      const c = y > 0 && x >= bpp ? reconBuf[dstStart - stride + x - bpp] : 0;
      let recon = v;
      if (filter === 1) recon = (v + a) & 0xff;
      else if (filter === 2) recon = (v + b) & 0xff;
      else if (filter === 3) recon = (v + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (v + paeth(a, b, c)) & 0xff;
      reconBuf[dstStart + x] = recon;
    }
  }
  if (bpp === 4) return { width, height, data: reconBuf };
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < width * height; i++, j += 3) {
    rgba[i * 4] = reconBuf[j];
    rgba[i * 4 + 1] = reconBuf[j + 1];
    rgba[i * 4 + 2] = reconBuf[j + 2];
    rgba[i * 4 + 3] = 255;
  }
  return { width, height, data: rgba };
}

function encodePng(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.allocUnsafe((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Canvas & palette helpers
// ---------------------------------------------------------------------------
function makeCanvas(w = CANVAS_W, h = CANVAS_H) {
  return { w, h, data: new Uint8Array(w * h * 4) };
}

function extractBaseFrame(atlasImg, meta) {
  const sw = meta.sourceSize?.w ?? CANVAS_W;
  const sh = meta.sourceSize?.h ?? CANVAS_H;
  const c = makeCanvas(sw, sh);
  const { x: fx, y: fy, w: fw, h: fh } = meta.frame;
  const ox = meta.spriteSourceSize?.x ?? 0;
  const oy = meta.spriteSourceSize?.y ?? 0;
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      const si = ((fy + y) * atlasImg.width + (fx + x)) * 4;
      const di = ((oy + y) * sw + (ox + x)) * 4;
      c.data[di] = atlasImg.data[si];
      c.data[di + 1] = atlasImg.data[si + 1];
      c.data[di + 2] = atlasImg.data[si + 2];
      c.data[di + 3] = atlasImg.data[si + 3] >= 128 ? 255 : 0;
    }
  }
  return c;
}

function buildPlayerPalette(baseCanvases) {
  const map = new Map();
  for (const [key, c] of baseCanvases) {
    if (!key.startsWith('player/')) continue;
    for (let i = 0; i < c.data.length; i += 4) {
      if (c.data[i + 3] === 0) continue;
      const r = c.data[i], g = c.data[i + 1], b = c.data[i + 2];
      map.set((r << 16) | (g << 8) | b, [r, g, b]);
    }
  }
  return [...map.values()];
}

function nearestPaletteColor(r, g, b, palette) {
  let best = palette[0];
  let bestDist = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const p = palette[i];
    const dr = r - p[0], dg = g - p[1], db = b - p[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

function isMagenta(r, g, b) {
  const magentaScore = r + b - 2 * g;
  return magentaScore > 95 || (r > 165 && b > 165 && g < 130);
}

/**
 * Extracts cell (row, col) from a 2x4 sheet, chroma-keys #FF00FF,
 * removes JPEG fringe/speckles, downsamples nearest-neighbor to TARGET_H,
 * snaps to Player palette, and aligns foot baseline to FOOT_Y & CENTER_X.
 */
function extractSheetCell(sheetImg, row, col, palette, targetH = TARGET_H) {
  const cols = 4, rows = 2;
  const cw = Math.floor(sheetImg.width / cols);
  const ch = Math.floor(sheetImg.height / rows);
  const x0 = col * cw;
  const y0 = row * ch;

  // Build binary foreground mask with chroma key
  const mask = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = ((y0 + y) * sheetImg.width + (x0 + x)) * 4;
      const r = sheetImg.data[si], g = sheetImg.data[si + 1], b = sheetImg.data[si + 2];
      if (!isMagenta(r, g, b)) mask[y * cw + x] = 1;
    }
  }

  // Remove isolated 1-2px JPEG compression noise
  const clean = new Uint8Array(cw * ch);
  for (let y = 1; y < ch - 1; y++) {
    for (let x = 1; x < cw - 1; x++) {
      if (!mask[y * cw + x]) continue;
      let nb = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (mask[(y + dy) * cw + (x + dx)]) nb++;
        }
      }
      if (nb >= 3) clean[y * cw + x] = 1;
    }
  }

  // Tight bounding box
  let minX = cw, minY = ch, maxX = -1, maxY = -1;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (clean[y * cw + x]) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  const srcW = maxX - minX + 1;
  const srcH = maxY - minY + 1;
  const scale = targetH / srcH;
  const dstW = Math.max(1, Math.round(srcW * scale));
  const dstH = targetH;

  const out = makeCanvas(CANVAS_W, CANVAS_H);
  const offX = CENTER_X - Math.floor(dstW / 2);
  const offY = FOOT_Y - dstH;

  for (let dy = 0; dy < dstH; dy++) {
    const sy = Math.min(maxY, minY + Math.floor((dy + 0.5) / scale));
    for (let dx = 0; dx < dstW; dx++) {
      const sx = Math.min(maxX, minX + Math.floor((dx + 0.5) / scale));
      if (!clean[sy * cw + sx]) continue;
      const si = ((y0 + sy) * sheetImg.width + (x0 + sx)) * 4;
      let r = sheetImg.data[si];
      let g = sheetImg.data[si + 1];
      let b = sheetImg.data[si + 2];
      // De-fringe magenta tint near edges
      if (r > b && r - g > 40) r = Math.max(0, Math.min(g, b));
      const [pr, pg, pb] = nearestPaletteColor(r, g, b, palette);
      const di = ((offY + dy) * CANVAS_W + (offX + dx)) * 4;
      out.data[di] = pr;
      out.data[di + 1] = pg;
      out.data[di + 2] = pb;
      out.data[di + 3] = 255;
    }
  }
  return out;
}

function mirrorHorizontal(src) {
  const dst = makeCanvas(src.w, src.h);
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const si = (y * src.w + x) * 4;
      if (src.data[si + 3] === 0) continue;
      const mx = src.w - 1 - x;
      const di = (y * src.w + mx) * 4;
      dst.data[di] = src.data[si];
      dst.data[di + 1] = src.data[si + 1];
      dst.data[di + 2] = src.data[si + 2];
      dst.data[di + 3] = 255;
    }
  }
  return dst;
}

function trimCanvas(name, c) {
  let minX = c.w, minY = c.h, maxX = -1, maxY = -1;
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.w; x++) {
      if (c.data[(y * c.w + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const data = new Uint8Array(tw * th * 4);
  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const si = ((minY + y) * c.w + (minX + x)) * 4;
      const di = (y * tw + x) * 4;
      data[di] = c.data[si];
      data[di + 1] = c.data[si + 1];
      data[di + 2] = c.data[si + 2];
      data[di + 3] = c.data[si + 3];
    }
  }
  return { name, w: tw, h: th, sx: minX, sy: minY, sw: c.w, sh: c.h, data };
}

function packShelf(items, maxW, maxH, pad = 2) {
  const sorted = [...items].sort((a, b) => b.h - a.h || b.w - a.w);
  let x = 0, y = 0, rowH = 0;
  const placed = [];
  for (const item of sorted) {
    if (x + item.w > maxW) {
      x = 0;
      y += rowH + pad;
      rowH = 0;
    }
    if (y + item.h > maxH) return null;
    placed.push({ item, x, y });
    x += item.w + pad;
    if (item.h > rowH) rowH = item.h;
  }
  return { w: maxW, h: maxH, placed };
}

function main() {
  const srcAtlas = decodePng(PLAYER_PNG);
  const srcJson = JSON.parse(fs.readFileSync(PLAYER_JSON, 'utf8'));

  // 1. Preserve ONLY the 92 original base frames
  const baseKeys = Object.keys(srcJson.frames).filter(k => !/_[0-9]+$/.test(k));
  const baseCanvases = new Map();
  const trimmed = [];
  for (const key of baseKeys) {
    const c = extractBaseFrame(srcAtlas, srcJson.frames[key]);
    baseCanvases.set(key, c);
    trimmed.push(trimCanvas(key, c));
  }

  const palette = buildPlayerPalette(baseCanvases);
  const southSheet = decodePng(SOUTH_SHEET);
  const eastSheet = decodePng(EAST_SHEET);

  // 2. Extract crisp 1:1 frames from generated sheets
  const southIdle = [0, 1, 2, 3].map(col => extractSheetCell(southSheet, 0, col, palette));
  // South walk: wide-L -> passing -> wide-R -> passing
  const southWalk = [
    extractSheetCell(southSheet, 1, 0, palette),
    extractSheetCell(southSheet, 1, 1, palette),
    extractSheetCell(southSheet, 1, 2, palette),
    extractSheetCell(southSheet, 1, 3, palette),
  ];

  // East idle: col 0, 1, 0, 3 (skip col 2 which switched to wider cloak)
  const eastIdle = [
    extractSheetCell(eastSheet, 0, 0, palette),
    extractSheetCell(eastSheet, 0, 1, palette),
    extractSheetCell(eastSheet, 0, 0, palette),
    extractSheetCell(eastSheet, 0, 3, palette),
  ];
  // East walk: stride-1 (col 1) -> passing (col 0) -> full run (col 2) -> stride-2 (col 3)
  const eastWalk = [
    extractSheetCell(eastSheet, 1, 1, palette),
    extractSheetCell(eastSheet, 1, 0, palette),
    extractSheetCell(eastSheet, 1, 2, palette),
    extractSheetCell(eastSheet, 1, 3, palette),
  ];

  const westIdle = eastIdle.map(mirrorHorizontal);
  const westWalk = eastWalk.map(mirrorHorizontal);

  const addGroup = (dir, prefix, list) => {
    list.forEach((c, idx) => trimmed.push(trimCanvas(`player/${dir}/${prefix}_${idx}`, c)));
  };
  addGroup('south', 'idle', southIdle);
  addGroup('south', 'walk', southWalk);
  addGroup('east', 'idle', eastIdle);
  addGroup('east', 'walk', eastWalk);
  addGroup('west', 'idle', westIdle);
  addGroup('west', 'walk', westWalk);

  // Save visual verification strip (2x zoom on dark bg)
  const rows = [southIdle, southWalk, eastIdle, eastWalk];
  const cellS = 72, scale = 2;
  const vw = 4 * cellS * scale, vh = rows.length * cellS * scale;
  const vbuf = new Uint8Array(vw * vh * 4);
  for (let i = 0; i < vw * vh * 4; i += 4) { vbuf[i] = 20; vbuf[i + 1] = 24; vbuf[i + 2] = 34; vbuf[i + 3] = 255; }
  rows.forEach((row, ri) => {
    row.forEach((c, ci) => {
      for (let y = 0; y < cellS; y++) {
        for (let x = 0; x < cellS; x++) {
          const sx = x + 36, sy = y + 26;
          const si = (sy * c.w + sx) * 4;
          if (c.data[si + 3] === 0) continue;
          for (let py = 0; py < scale; py++) for (let px = 0; px < scale; px++) {
            const di = (((ri * cellS + y) * scale + py) * vw + ((ci * cellS + x) * scale + px)) * 4;
            vbuf[di] = c.data[si]; vbuf[di + 1] = c.data[si + 1]; vbuf[di + 2] = c.data[si + 2]; vbuf[di + 3] = 255;
          }
        }
      }
    });
  });
  fs.mkdirSync(path.dirname(VERIFY_OUT), { recursive: true });
  fs.writeFileSync(VERIFY_OUT, encodePng(vw, vh, vbuf));

  // 3. Pack atlas
  const candidates = [[768, 512], [896, 512], [1024, 512], [1024, 576]];
  let packed = null;
  for (const [w, h] of candidates) {
    packed = packShelf(trimmed, w, h, 2);
    if (packed) break;
  }
  if (!packed) throw new Error('Failed to pack player-hd2d atlas');

  const outRgba = new Uint8Array(packed.w * packed.h * 4);
  const frames = {};
  for (const { item, x, y } of packed.placed) {
    for (let ry = 0; ry < item.h; ry++) {
      for (let rx = 0; rx < item.w; rx++) {
        const si = (ry * item.w + rx) * 4;
        const di = ((y + ry) * packed.w + (x + rx)) * 4;
        outRgba[di] = item.data[si];
        outRgba[di + 1] = item.data[si + 1];
        outRgba[di + 2] = item.data[si + 2];
        outRgba[di + 3] = item.data[si + 3];
      }
    }
    frames[item.name] = {
      frame: { x, y, w: item.w, h: item.h },
      rotated: false,
      trimmed: true,
      spriteSourceSize: { x: item.sx, y: item.sy, w: item.w, h: item.h },
      sourceSize: { w: item.sw, h: item.sh },
    };
  }

  const sortedFrames = {};
  for (const k of Object.keys(frames).sort()) sortedFrames[k] = frames[k];

  fs.writeFileSync(PLAYER_PNG, encodePng(packed.w, packed.h, outRgba));
  fs.writeFileSync(
    PLAYER_JSON,
    JSON.stringify(
      {
        frames: sortedFrames,
        meta: {
          app: 'build-player-anim-atlas.mjs',
          version: '2.0',
          image: 'player-hd2d.png',
          format: 'RGBA8888',
          size: { w: packed.w, h: packed.h },
          scale: '1',
          padding: 2,
        },
      },
      null,
      2,
    ),
  );

  console.log(
    `[H-P3-ART-01] Packed ${Object.keys(sortedFrames).length} frames (${baseKeys.length} base + ${trimmed.length - baseKeys.length} generated anim) into ${packed.w}x${packed.h}`,
  );
}

main();

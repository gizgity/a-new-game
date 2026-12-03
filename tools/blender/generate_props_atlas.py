"""Generate a crisp 512x512 HD-2D Pixel-PBR 4x4 Trim-Sheet Atlas for H-P7 Dungeon Props.

Designed to run inside Blender 5.3 Python (uses numpy + bpy.data.images, zero external deps).
Matches the exact Fractured Geometry / Neon Occult palette of public/assets/hd2d/env/
(wall-diffuse.png & floor-diffuse.png) with NearestFilter / Closest crisp pixel art.

Tile layout (col 0..3 left->right, row 0..3 bottom->top in UV space, 128x128 px per tile):
  row 3 (top, V 0.75..1.00):
    (0,3) Glowing Cyan Rune Crystal     (1,3) Warm Ember / Brazier Flame
    (2,3) Forged Steel Blades / Chains  (3,3) Deep Void Obsidian Socket
  row 2 (V 0.50..0.75):
    (0,2) Iron-Bound Wooden Crate       (1,2) Banded Dungeon Barrel
    (2,2) Occult Ceramic Urn            (3,2) Ivory Wax Candles & Bone
  row 1 (V 0.25..0.50):
    (0,1) Sarcophagus Relief Lid        (1,1) Aged Bronze / Riveted Iron
    (2,1) Tattered Occult Banner Cloth  (3,1) Stepped Dais Mosaic Trim
  row 0 (bottom, V 0.00..0.25):
    (0,0) Carved Ashlar Obsidian        (1,0) Fluted Pillar Stone
    (2,0) Rune-Carved Obsidian Slab     (3,0) Fractured Rubble Basalt
"""

import os
import bpy
import numpy as np

ATLAS_SIZE = 512
TILE = 128


def make_rng(seed: int) -> np.random.Generator:
    return np.random.default_rng(seed)


def _hex(h: str) -> np.ndarray:
    h = h.lstrip('#')
    return np.array([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)], dtype=np.float32) / 255.0


# Core palette synchronized with wall-diffuse.png & floor-diffuse.png & ART_BIBLE.md
C_GROUT = _hex('#090e18')
C_STONE_DARK = _hex('#151e2c')
C_STONE_MID = _hex('#223044')
C_STONE_LIGHT = _hex('#2f4159')
C_STONE_BEVEL = _hex('#4d6585')
C_STONE_SPEC = _hex('#6a85a8')

C_CYAN_DIM = _hex('#295d68')
C_CYAN_BRIGHT = _hex('#4ee8ff')
C_CYAN_CORE = _hex('#b2fff4')

C_IRON_DARK = _hex('#171e29')
C_IRON_MID = _hex('#2e3a4a')
C_IRON_LIGHT = _hex('#51647a')
C_BRONZE_DARK = _hex('#453528')
C_BRONZE_MID = _hex('#6e553d')
C_BRONZE_HI = _hex('#9e7d55')

C_WOOD_DARK = _hex('#2b1e17')
C_WOOD_MID = _hex('#473225')
C_WOOD_LIGHT = _hex('#634735')

C_BANNER_DARK = _hex('#271226')
C_BANNER_MID = _hex('#4d1c36')
C_BANNER_HI = _hex('#6e2948')
C_GOLD_DIM = _hex('#8c6b36')
C_GOLD_HI = _hex('#cfa75e')

C_URN_DARK = _hex('#1b2a36')
C_URN_MID = _hex('#2c4352')
C_URN_HI = _hex('#48687a')
C_URN_OCHRE = _hex('#7d6146')

C_WAX_DARK = _hex('#857a6b')
C_WAX_MID = _hex('#bfb49f')
C_WAX_HI = _hex('#e8dec8')

C_FIRE_RED = _hex('#8f1c06')
C_FIRE_ORG = _hex('#e0560c')
C_FIRE_YEL = _hex('#ffa618')
C_FIRE_WHT = _hex('#ffd659')


def pixel_noise(h: int, w: int, seed: int, scale: int = 2) -> np.ndarray:
    """Blocky pixel-art noise at `scale`-pixel chunks."""
    rng = make_rng(seed)
    small = rng.uniform(-1.0, 1.0, (h // scale, w // scale)).astype(np.float32)
    return np.repeat(np.repeat(small, scale, axis=0), scale, axis=1)


def draw_rect_block(diff, height, x0, y0, x1, y1, base_col, bevel=3, h_val=0.72, grout=2):
    """Draw a crisp pixel-art beveled stone/wood block inside a tile."""
    x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    # Grout perimeter
    diff[y0:y1, x0:x1] = C_GROUT
    height[y0:y1, x0:x1] = 0.08
    ix0, iy0 = x0 + grout, y0 + grout
    ix1, iy1 = x1 - grout, y1 - grout
    if ix1 <= ix0 + 2 or iy1 <= iy0 + 2:
        return
    # Fill body
    diff[iy0:iy1, ix0:ix1] = base_col
    height[iy0:iy1, ix0:ix1] = h_val
    # Bottom/right shadow rim
    diff[iy0:iy0 + bevel, ix0:ix1] = base_col * 0.65
    diff[iy0:iy1, ix1 - bevel:ix1] = base_col * 0.72
    height[iy0:iy0 + bevel, ix0:ix1] = h_val - 0.18
    height[iy0:iy1, ix1 - bevel:ix1] = h_val - 0.14
    # Top/left crisp pixel highlight bevel (Y increases upward in Blender image buffer!)
    diff[iy1 - bevel:iy1, ix0:ix1] = np.clip(base_col * 1.48 + 0.04, 0, 1)
    diff[iy0:iy1, ix0:ix0 + bevel] = np.clip(base_col * 1.24 + 0.02, 0, 1)
    height[iy1 - bevel:iy1, ix0:ix1] = h_val + 0.14
    height[iy0:iy1, ix0:ix0 + bevel] = h_val + 0.08


def draw_crack(diff, height, x0, y0, dx, dy, steps, width=2):
    for s in range(steps):
        x = int(x0 + dx * s)
        y = int(y0 + dy * s)
        if 2 <= x < TILE - 2 and 2 <= y < TILE - 2:
            diff[y:y + width, x:x + width] = C_GROUT
            height[y:y + width, x:x + width] = 0.05
            if y + width < TILE - 1:
                diff[y + width:y + width + 1, x:x + width] = C_STONE_BEVEL * 0.85


def draw_diamond_rune(diff, height, emis, cx, cy, r, glow_col=C_CYAN_BRIGHT, thickness=2, intensity=0.85):
    """Draw a crisp geometric occult diamond + horizontal hairline rune."""
    for y in range(max(0, cy - r - 2), min(TILE, cy + r + 3)):
        for x in range(max(0, cx - r - 2), min(TILE, cx + r + 3)):
            d = abs(x - cx) + abs(y - cy)
            if abs(d - r) < thickness:
                diff[y, x] = C_CYAN_DIM * 0.6 + glow_col * 0.55
                emis[y, x] = glow_col * intensity
                height[y, x] = 0.15
    # Horizontal wings
    for dx in range(-r - 14, -r - 2):
        x = cx + dx
        if 4 <= x < TILE - 4:
            diff[cy - 1:cy + 1, x] = C_CYAN_DIM + glow_col * 0.35
            emis[cy - 1:cy + 1, x] = glow_col * (intensity * 0.7)
            height[cy - 1:cy + 1, x] = 0.22
    for dx in range(r + 3, r + 15):
        x = cx + dx
        if 4 <= x < TILE - 4:
            diff[cy - 1:cy + 1, x] = C_CYAN_DIM + glow_col * 0.35
            emis[cy - 1:cy + 1, x] = glow_col * (intensity * 0.7)
            height[cy - 1:cy + 1, x] = 0.22


def build_tiles():
    diff_atlas = np.zeros((ATLAS_SIZE, ATLAS_SIZE, 3), dtype=np.float32)
    height_atlas = np.full((ATLAS_SIZE, ATLAS_SIZE), 0.5, dtype=np.float32)
    rough_atlas = np.full((ATLAS_SIZE, ATLAS_SIZE), 0.84, dtype=np.float32)
    emis_atlas = np.zeros((ATLAS_SIZE, ATLAS_SIZE, 3), dtype=np.float32)

    def place_tile(col: int, row: int, d, h, r, e):
        y0, y1 = row * TILE, (row + 1) * TILE
        x0, x1 = col * TILE, (col + 1) * TILE
        diff_atlas[y0:y1, x0:x1] = np.clip(d, 0.0, 1.0)
        height_atlas[y0:y1, x0:x1] = np.clip(h, 0.0, 1.0)
        rough_atlas[y0:y1, x0:x1] = np.clip(r, 0.05, 1.0)
        emis_atlas[y0:y1, x0:x1] = np.clip(e, 0.0, 1.0)

    # ------------------------------------------------------------------
    # (0,0) Carved Ashlar Obsidian (matches wall-diffuse.png)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_GROUT, dtype=np.float32)
    h = np.full((TILE, TILE), 0.1, dtype=np.float32)
    r = np.full((TILE, TILE), 0.86, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    rows_y = [(0, 32), (32, 64), (64, 96), (96, 128)]
    offsets = [0, 28, 12, 40]
    for ri, (y0, y1) in enumerate(rows_y):
        off = offsets[ri]
        xs = [0, (off % 64) or 44, ((off + 56) % 128) or 88, 128]
        xs = sorted(set([0, 128] + [x for x in xs if 14 < x < 114]))
        for xi in range(len(xs) - 1):
            tone = C_STONE_MID if (ri + xi) % 2 == 0 else C_STONE_LIGHT * 0.86
            draw_rect_block(d, h, xs[xi], y0, xs[xi + 1], y1, tone, bevel=2, h_val=0.72, grout=2)
    n = pixel_noise(TILE, TILE, 101, scale=2)
    d = d + n[:, :, None] * 0.025
    draw_crack(d, h, 24, 40, 1.0, 1.0, 16, 2)
    draw_crack(d, h, 96, 86, -1.0, 1.0, 14, 2)
    place_tile(0, 0, d, h, r, e)

    # ------------------------------------------------------------------
    # (1,0) Fluted Pillar Stone (vertical carved ribs + trim collars)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_STONE_MID, dtype=np.float32)
    h = np.full((TILE, TILE), 0.65, dtype=np.float32)
    r = np.full((TILE, TILE), 0.82, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    # Vertical flutes (8 ribs)
    for fi in range(8):
        x0 = fi * 16
        d[:, x0:x0 + 2] = C_GROUT
        d[:, x0 + 2:x0 + 5] = C_STONE_BEVEL * 0.92
        d[:, x0 + 5:x0 + 12] = C_STONE_MID
        d[:, x0 + 12:x0 + 15] = C_STONE_DARK
        d[:, x0 + 15:x0 + 16] = C_GROUT
        h[:, x0:x0 + 2] = 0.15
        h[:, x0 + 2:x0 + 5] = 0.88
        h[:, x0 + 5:x0 + 12] = 0.65
        h[:, x0 + 12:x0 + 15] = 0.38
        h[:, x0 + 15:x0 + 16] = 0.15
    # Top & bottom bronze-trimmed collar bands
    for band_y0, band_y1 in [(0, 16), (112, 128)]:
        draw_rect_block(d, h, 0, band_y0, 128, band_y1, C_STONE_LIGHT * 0.9, bevel=3, h_val=0.86, grout=1)
        d[band_y0 + 6:band_y0 + 10, :] = C_BRONZE_MID
        r[band_y0 + 6:band_y0 + 10, :] = 0.42
    d += pixel_noise(TILE, TILE, 102, scale=2)[:, :, None] * 0.02
    place_tile(1, 0, d, h, r, e)

    # ------------------------------------------------------------------
    # (2,0) Rune-Carved Obsidian Slab (framed block + glowing cyan runes)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_GROUT, dtype=np.float32)
    h = np.full((TILE, TILE), 0.1, dtype=np.float32)
    r = np.full((TILE, TILE), 0.78, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    draw_rect_block(d, h, 2, 2, 126, 126, C_STONE_DARK * 1.15, bevel=4, h_val=0.80, grout=2)
    draw_rect_block(d, h, 14, 14, 114, 114, C_STONE_MID * 0.95, bevel=3, h_val=0.62, grout=2)
    # Inner carved rune border + central diamond sigil
    draw_diamond_rune(d, h, e, 64, 64, 24, C_CYAN_BRIGHT, thickness=2, intensity=0.95)
    draw_diamond_rune(d, h, e, 64, 64, 11, C_CYAN_CORE, thickness=2, intensity=1.0)
    # Corner dots
    for cx, cy in [(26, 26), (102, 26), (26, 102), (102, 102)]:
        d[cy - 2:cy + 3, cx - 2:cx + 3] = C_CYAN_BRIGHT
        e[cy - 2:cy + 3, cx - 2:cx + 3] = C_CYAN_BRIGHT * 0.85
    d += pixel_noise(TILE, TILE, 103, scale=2)[:, :, None] * 0.02
    place_tile(2, 0, d, h, r, e)

    # ------------------------------------------------------------------
    # (3,0) Fractured Rubble Basalt (angular cracked slate)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_STONE_DARK, dtype=np.float32)
    h = np.full((TILE, TILE), 0.55, dtype=np.float32)
    r = np.full((TILE, TILE), 0.90, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    n_big = pixel_noise(TILE, TILE, 104, scale=8)
    n_sm = pixel_noise(TILE, TILE, 105, scale=2)
    d = C_STONE_MID * (0.82 + 0.25 * n_big[:, :, None] + 0.08 * n_sm[:, :, None])
    h = 0.58 + 0.22 * n_big + 0.06 * n_sm
    # Bold pixel fractures
    draw_crack(d, h, 10, 18, 1.1, 0.9, 44, 3)
    draw_crack(d, h, 52, 56, 0.8, -1.0, 38, 2)
    draw_crack(d, h, 22, 104, 1.3, -0.4, 52, 3)
    draw_crack(d, h, 86, 28, 0.4, 1.4, 48, 2)
    place_tile(3, 0, d, h, r, e)

    # ------------------------------------------------------------------
    # (0,1) Sarcophagus Relief Lid (ornate geometric coffin carving)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_GROUT, dtype=np.float32)
    h = np.full((TILE, TILE), 0.12, dtype=np.float32)
    r = np.full((TILE, TILE), 0.80, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    draw_rect_block(d, h, 2, 2, 126, 126, C_STONE_LIGHT * 0.9, bevel=4, h_val=0.82, grout=2)
    draw_rect_block(d, h, 14, 10, 114, 118, C_STONE_MID * 0.9, bevel=3, h_val=0.68, grout=2)
    # Central vertical spine & cross ribs (ancient crypt relief)
    draw_rect_block(d, h, 58, 16, 70, 112, C_STONE_LIGHT, bevel=2, h_val=0.88, grout=1)
    for ry in [34, 60, 88]:
        draw_rect_block(d, h, 24, ry, 104, ry + 10, C_STONE_LIGHT * 0.95, bevel=2, h_val=0.85, grout=1)
    # Faint occult seal at chest
    draw_diamond_rune(d, h, e, 64, 65, 16, C_CYAN_BRIGHT, thickness=2, intensity=0.65)
    d += pixel_noise(TILE, TILE, 106, scale=2)[:, :, None] * 0.02
    place_tile(0, 1, d, h, r, e)

    # ------------------------------------------------------------------
    # (1,1) Aged Bronze / Riveted Iron (forged dungeon metal)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_IRON_MID, dtype=np.float32)
    h = np.full((TILE, TILE), 0.62, dtype=np.float32)
    r = np.full((TILE, TILE), 0.38, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    draw_rect_block(d, h, 0, 0, 64, 64, C_IRON_MID, bevel=3, h_val=0.72, grout=2)
    draw_rect_block(d, h, 64, 0, 128, 64, C_IRON_MID * 0.92, bevel=3, h_val=0.72, grout=2)
    draw_rect_block(d, h, 0, 64, 128, 128, C_IRON_MID * 1.05, bevel=3, h_val=0.75, grout=2)
    # Bronze decorative trim band + rivets
    d[56:72, :] = C_BRONZE_MID
    d[69:72, :] = C_BRONZE_HI
    d[56:59, :] = C_BRONZE_DARK
    h[56:72, :] = 0.84
    r[56:72, :] = 0.32
    for rx in range(10, 128, 20):
        for ry in [10, 52, 78, 118]:
            d[ry - 2:ry + 2, rx - 2:rx + 2] = C_IRON_LIGHT
            d[ry - 2:ry, rx - 2:rx + 2] = C_IRON_DARK
            h[ry - 2:ry + 2, rx - 2:rx + 2] = 0.94
    d += pixel_noise(TILE, TILE, 107, scale=2)[:, :, None] * 0.025
    place_tile(1, 1, d, h, r, e)

    # ------------------------------------------------------------------
    # (2,1) Tattered Occult Banner Cloth (deep crimson-violet + gold trim)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_BANNER_MID, dtype=np.float32)
    h = np.full((TILE, TILE), 0.55, dtype=np.float32)
    r = np.full((TILE, TILE), 0.88, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    # Vertical fabric folds
    for x in range(TILE):
        fold = np.sin(x * 0.22) * 0.14
        d[:, x] = np.clip(C_BANNER_MID * (1.0 + fold), 0, 1)
        h[:, x] = 0.55 + fold * 0.5
    # Woven pixel grid
    d[::4, :] *= 0.92
    d[:, ::4] *= 0.94
    # Gold geometric border along left/right edges
    for bx in [6, 114]:
        d[:, bx:bx + 8] = C_GOLD_DIM
        d[:, bx + 2:bx + 6] = C_GOLD_HI
        r[:, bx:bx + 8] = 0.48
        h[:, bx:bx + 8] = 0.72
    # Central gold occult diamond sigil
    for y in range(28, 100):
        for x in range(28, 100):
            dist = abs(x - 64) + abs(y - 64)
            if abs(dist - 24) < 3 or abs(dist - 10) < 2:
                d[y, x] = C_GOLD_HI
                r[y, x] = 0.42
                h[y, x] = 0.78
    d += pixel_noise(TILE, TILE, 108, scale=2)[:, :, None] * 0.02
    place_tile(2, 1, d, h, r, e)

    # ------------------------------------------------------------------
    # (3,1) Stepped Dais / Mosaic Floor Trim
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_GROUT, dtype=np.float32)
    h = np.full((TILE, TILE), 0.12, dtype=np.float32)
    r = np.full((TILE, TILE), 0.80, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    for gy in range(0, 128, 32):
        for gx in range(0, 128, 32):
            c = C_STONE_LIGHT * 0.95 if ((gx // 32) + (gy // 32)) % 2 == 0 else C_STONE_DARK * 1.25
            draw_rect_block(d, h, gx, gy, gx + 32, gy + 32, c, bevel=2, h_val=0.74, grout=2)
    # Center cyan hairline cross
    d[62:66, 8:120] = C_CYAN_DIM * 0.8 + C_CYAN_BRIGHT * 0.3
    d[8:120, 62:66] = C_CYAN_DIM * 0.8 + C_CYAN_BRIGHT * 0.3
    e[63:65, 10:118] = C_CYAN_BRIGHT * 0.45
    e[10:118, 63:65] = C_CYAN_BRIGHT * 0.45
    d += pixel_noise(TILE, TILE, 109, scale=2)[:, :, None] * 0.02
    place_tile(3, 1, d, h, r, e)

    # ------------------------------------------------------------------
    # (0,2) Iron-Bound Wooden Crate
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_WOOD_DARK, dtype=np.float32)
    h = np.full((TILE, TILE), 0.45, dtype=np.float32)
    r = np.full((TILE, TILE), 0.78, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    # Horizontal timber planks
    for py in range(14, 114, 20):
        draw_rect_block(d, h, 14, py, 114, py + 20, C_WOOD_MID, bevel=2, h_val=0.58, grout=1)
    # Wood grain horizontal streaks
    d += pixel_noise(TILE, TILE, 110, scale=2)[:, :, None] * 0.03
    # Diagonal wooden brace
    for s in range(14, 110):
        y0 = max(14, s - 6)
        y1 = min(114, s + 6)
        d[y0:y1, s:s + 2] = C_WOOD_LIGHT
        h[y0:y1, s:s + 2] = 0.74
    # Outer dark forged iron frame + corner rivets
    for bx0, by0, bx1, by1 in [(0, 0, 128, 14), (0, 114, 128, 128), (0, 0, 14, 128), (114, 0, 128, 128)]:
        draw_rect_block(d, h, bx0, by0, bx1, by1, C_IRON_MID, bevel=2, h_val=0.88, grout=1)
        r[by0:by1, bx0:bx1] = 0.36
    for rx, ry in [(7, 7), (120, 7), (7, 120), (120, 120), (64, 7), (64, 120)]:
        d[ry - 2:ry + 2, rx - 2:rx + 2] = C_IRON_LIGHT
    place_tile(0, 2, d, h, r, e)

    # ------------------------------------------------------------------
    # (1,2) Banded Dungeon Barrel
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_WOOD_DARK, dtype=np.float32)
    h = np.full((TILE, TILE), 0.55, dtype=np.float32)
    r = np.full((TILE, TILE), 0.76, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    for sx in range(0, 128, 16):
        tone = C_WOOD_MID if (sx // 16) % 2 == 0 else C_WOOD_LIGHT * 0.85
        draw_rect_block(d, h, sx, 0, sx + 16, 128, tone, bevel=2, h_val=0.65, grout=1)
    # Two riveted iron hoops
    for hy0, hy1 in [(20, 34), (94, 108)]:
        draw_rect_block(d, h, 0, hy0, 128, hy1, C_IRON_MID, bevel=2, h_val=0.90, grout=1)
        r[hy0:hy1, :] = 0.35
        for rx in range(8, 128, 16):
            d[hy0 + 5:hy0 + 9, rx - 2:rx + 2] = C_IRON_LIGHT
    d += pixel_noise(TILE, TILE, 111, scale=2)[:, :, None] * 0.025
    place_tile(1, 2, d, h, r, e)

    # ------------------------------------------------------------------
    # (2,2) Occult Ceramic Urn (dark teal-slate + ochre geometric frieze)
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_URN_MID, dtype=np.float32)
    h = np.full((TILE, TILE), 0.60, dtype=np.float32)
    r = np.full((TILE, TILE), 0.52, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    # Subtle vertical glazing gradient
    for y in range(TILE):
        t = y / float(TILE)
        d[y, :] = C_URN_DARK * (1.0 - t) + C_URN_HI * t * 0.85
    # Ochre geometric band around belly
    d[50:78, :] = C_URN_OCHRE * 0.82
    d[50:53, :] = C_GROUT
    d[75:78, :] = C_GROUT
    h[50:78, :] = 0.74
    for x in range(0, 128, 16):
        for dy in range(-8, 9):
            w_d = 8 - abs(dy)
            d[64 + dy, x + 8 - w_d:x + 8 + w_d] = C_URN_OCHRE * 1.25
            h[64 + dy, x + 8 - w_d:x + 8 + w_d] = 0.84
    d += pixel_noise(TILE, TILE, 112, scale=2)[:, :, None] * 0.025
    place_tile(2, 2, d, h, r, e)

    # ------------------------------------------------------------------
    # (3,2) Ivory Wax Candles & Bone
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_WAX_MID, dtype=np.float32)
    h = np.full((TILE, TILE), 0.62, dtype=np.float32)
    r = np.full((TILE, TILE), 0.58, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    for y in range(TILE):
        t = y / float(TILE)
        d[y, :] = C_WAX_DARK * (1.0 - t) + C_WAX_HI * t
    # Vertical wax drips
    for dx in range(10, 120, 22):
        drip_len = 24 + (dx * 17) % 48
        d[128 - drip_len:128, dx:dx + 6] = C_WAX_HI
        h[128 - drip_len:128, dx:dx + 6] = 0.82
    d += pixel_noise(TILE, TILE, 113, scale=2)[:, :, None] * 0.02
    place_tile(3, 2, d, h, r, e)

    # ------------------------------------------------------------------
    # (0,3) Glowing Cyan Rune Crystal / Core
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_CYAN_BRIGHT, dtype=np.float32)
    h = np.full((TILE, TILE), 0.75, dtype=np.float32)
    r = np.full((TILE, TILE), 0.16, dtype=np.float32)
    e = np.full((TILE, TILE, 3), C_CYAN_BRIGHT * 0.88, dtype=np.float32)
    # Faceted crystal bands
    for y in range(TILE):
        for x in range(TILE):
            facet = ((x // 16 + y // 16) % 2) * 0.22
            core_dist = np.hypot((x - 64) / 64.0, (y - 64) / 64.0)
            glow = np.clip(1.15 - core_dist * 0.65 + facet, 0.45, 1.0)
            d[y, x] = C_CYAN_DIM * (1.0 - glow) + C_CYAN_CORE * glow
            e[y, x] = C_CYAN_BRIGHT * glow * 1.0
    place_tile(0, 3, d, h, r, e)

    # ------------------------------------------------------------------
    # (1,3) Warm Ember / Brazier Flame
    # ------------------------------------------------------------------
    d = np.zeros((TILE, TILE, 3), dtype=np.float32)
    h = np.full((TILE, TILE), 0.60, dtype=np.float32)
    r = np.full((TILE, TILE), 0.25, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    nf = pixel_noise(TILE, TILE, 114, scale=4)
    for y in range(TILE):
        t = np.clip((y / float(TILE)) + nf[y] * 0.18, 0.0, 1.0)
        for x in range(TILE):
            v = t[x]
            if v < 0.28:
                col = C_FIRE_RED
            elif v < 0.58:
                col = C_FIRE_ORG
            elif v < 0.84:
                col = C_FIRE_YEL
            else:
                col = C_FIRE_WHT
            d[y, x] = col
            e[y, x] = col * 1.0
    place_tile(1, 3, d, h, r, e)

    # ------------------------------------------------------------------
    # (2,3) Forged Steel Blades / Chains
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_IRON_LIGHT, dtype=np.float32)
    h = np.full((TILE, TILE), 0.72, dtype=np.float32)
    r = np.full((TILE, TILE), 0.26, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    for x in range(TILE):
        ridge = 1.0 - abs((x % 32) - 16) / 16.0
        d[:, x] = C_IRON_DARK * (1.0 - ridge) + C_STONE_SPEC * (0.55 + 0.55 * ridge)
        h[:, x] = 0.35 + 0.60 * ridge
    d += pixel_noise(TILE, TILE, 115, scale=2)[:, :, None] * 0.02
    place_tile(2, 3, d, h, r, e)

    # ------------------------------------------------------------------
    # (3,3) Deep Void Obsidian Socket
    # ------------------------------------------------------------------
    d = np.full((TILE, TILE, 3), C_GROUT * 0.9, dtype=np.float32)
    h = np.full((TILE, TILE), 0.15, dtype=np.float32)
    r = np.full((TILE, TILE), 0.95, dtype=np.float32)
    e = np.zeros((TILE, TILE, 3), dtype=np.float32)
    place_tile(3, 3, d, h, r, e)

    # Compute crisp Sobel tangent-space Normal Map from height_atlas
    # Clamp gradients at tile borders to prevent cross-tile bleed
    gx = np.zeros_like(height_atlas)
    gy = np.zeros_like(height_atlas)
    for row in range(4):
        for col in range(4):
            y0, y1 = row * TILE, (row + 1) * TILE
            x0, x1 = col * TILE, (col + 1) * TILE
            sub = height_atlas[y0:y1, x0:x1]
            sx = np.pad(sub, 1, mode='edge')
            gx[y0:y1, x0:x1] = (sx[1:-1, 2:] - sx[1:-1, :-2]) * 2.2
            gy[y0:y1, x0:x1] = (sx[2:, 1:-1] - sx[:-2, 1:-1]) * 2.2

    nx = -gx
    ny = -gy
    nz = np.ones_like(height_atlas)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    norm_atlas = np.stack([
        (nx * inv_len) * 0.5 + 0.5,
        (ny * inv_len) * 0.5 + 0.5,
        (nz * inv_len) * 0.5 + 0.5,
    ], axis=-1).astype(np.float32)

    return diff_atlas, norm_atlas, rough_atlas, emis_atlas


def save_png(path: str, arr: np.ndarray, is_srgb: bool = True):
    h, w = arr.shape[:2]
    if arr.ndim == 2:
        rgba = np.stack([arr, arr, arr, np.ones_like(arr)], axis=-1)
    elif arr.shape[2] == 3:
        rgba = np.concatenate([arr, np.ones((h, w, 1), dtype=np.float32)], axis=-1)
    else:
        rgba = arr

    img = bpy.data.images.new(os.path.basename(path), width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = 'sRGB' if is_srgb else 'Non-Color'
    # Blender Image pixels are flattened RGBA in row-major bottom-to-top order
    img.pixels.foreach_set(np.clip(rgba, 0.0, 1.0).ravel())
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)


def generate_atlas(out_dir: str) -> dict:
    os.makedirs(out_dir, exist_ok=True)
    diff, norm, rough, emis = build_tiles()
    paths = {
        'diffuse': os.path.join(out_dir, 'props-atlas-diffuse.png'),
        'normal': os.path.join(out_dir, 'props-atlas-normal.png'),
        'roughness': os.path.join(out_dir, 'props-atlas-roughness.png'),
        'emissive': os.path.join(out_dir, 'props-atlas-emissive.png'),
    }
    save_png(paths['diffuse'], diff, is_srgb=True)
    save_png(paths['normal'], norm, is_srgb=False)
    save_png(paths['roughness'], rough, is_srgb=False)
    save_png(paths['emissive'], emis, is_srgb=True)
    print('Saved H-P7 Pixel-PBR Atlas to:', out_dir)
    return paths


if __name__ == '__main__':
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
    out = os.path.join(root, 'docs', 'hd2d-redesign', 'art', 'H-P7-PROPS', 'textures')
    generate_atlas(out)

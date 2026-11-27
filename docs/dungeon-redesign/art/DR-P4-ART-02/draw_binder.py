"""DR-P4-ART-02 — vẽ sprite Seal Binder (Ấn Truy) bằng code theo DD-0004.

Chạy tại repo root:  py docs/dungeon-redesign/art/DR-P4-ART-02/draw_binder.py
Đầu ra:
  public/assets/dungeon/p4/binder-v1.{png,json}     atlas Phaser JSON-hash (khung 320x320 logic, đã trim)
  docs/dungeon-redesign/art/DR-P4-ART-02/manifest-v1.json   pivot, điểm neo, hash, số đo
  docs/dungeon-redesign/art/DR-P4-ART-02/contact-board.png  bảng khung (màu + xám) kèm vạch pivot/neo

Identity theo concept rev2 (DR-P4-CONCEPT-02/rev2): ba phiến đá ngà, bevel obsidian,
lõi kim cương son, mũi nhọn ngà; ấn tích là decal son trong khung vuông.
Một góc nhìn: thân lơ lửng gần đối xứng, không tạo bốn hướng (xem manifest, N/A).
Không có state "recovery sống"/"windup" riêng: windup Ấn truy dùng `idle`, windup Vành kép/Thập tự dùng `open`.
"""
import hashlib
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parents[3] / 'public' / 'assets' / 'dungeon' / 'p4'
BOX = 320
PIVOT = (160, 168)  # điểm chạm sàn dưới thân (renderer đặt bóng ở đây)
SS = 4
HOVER = 14          # thân lơ lửng trên pivot (mũi nhọn cách sàn HOVER px ở idle)
CX = 160

IVORY = ((236, 218, 190), (190, 164, 136))
IVORY_DARK = ((206, 184, 156), (150, 126, 104))
OBS = ((58, 50, 66), (24, 20, 30))
OBS_DEEP = ((34, 29, 42), (14, 11, 19))
RED = (220, 52, 30)
RED_HI = (255, 120, 70)
RED_DK = (150, 22, 12)


def rot(p, a):
    c, s = math.cos(a), math.sin(a)
    return (p[0] * c - p[1] * s, p[0] * s + p[1] * c)


class Canvas:
    def __init__(self):
        self.img = Image.new('RGBA', (BOX * SS, BOX * SS), (0, 0, 0, 0))
        self.rng = np.random.default_rng(7)

    def T(self, pts, ox, oy, a=0.0, sx=1.0, sy=1.0):
        out = []
        for x, y in pts:
            x, y = rot((x * sx, y * sy), a)
            out.append(((x + ox) * SS, (y + oy) * SS))
        return out

    def poly(self, pts, cols, grain=0.0, light=None, dark=None, edge=1.4, alpha=1.0, flash=0.0):
        """pts đã ở toạ độ canvas SS. cols=(đỉnh,đáy) gradient dọc theo bbox."""
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        x0, y0, x1, y1 = int(min(xs)) - 4, int(min(ys)) - 4, int(max(xs)) + 4, int(max(ys)) + 4
        x0, y0 = max(x0, 0), max(y0, 0)
        x1, y1 = min(x1, BOX * SS), min(y1, BOX * SS)
        w, h = x1 - x0, y1 - y0
        if w <= 0 or h <= 0:
            return
        local = [(x - x0, y - y0) for x, y in pts]
        mask = Image.new('L', (w, h), 0)
        ImageDraw.Draw(mask).polygon(local, fill=255)
        t = np.linspace(0, 1, h)[:, None, None]
        top, bot = np.array(cols[0], float), np.array(cols[1], float)
        col = top * (1 - t) + bot * t
        col = np.repeat(col, w, axis=1)
        if grain:
            n = self.rng.normal(0, grain, (h // 3 + 1, w // 3 + 1, 1))
            n = np.kron(n, np.ones((3, 3, 1)))[:h, :w]
            col = col + n
        if flash:
            col = col * (1 - flash) + 255 * flash
        rgb = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), 'RGB')
        layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        layer.paste(rgb, (0, 0))
        # bevel: cạnh quay lên-trái sáng, xuống-phải tối
        d = ImageDraw.Draw(layer)
        cx = sum(p[0] for p in local) / len(local)
        cy = sum(p[1] for p in local) / len(local)
        n_pts = len(local)
        for i in range(n_pts):
            a, b = local[i], local[(i + 1) % n_pts]
            ex, ey = b[0] - a[0], b[1] - a[1]
            ln = math.hypot(ex, ey) or 1
            nx, ny = ey / ln, -ex / ln
            mx, my = (a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy
            if nx * mx + ny * my < 0:
                nx, ny = -nx, -ny
            lit = -(nx * 0.55 + ny * 0.85)  # ánh sáng từ trên-trái
            wdt = max(1, int(edge * SS))
            if lit > 0.25 and light:
                d.line([a, b], fill=light + (255,), width=wdt)
            elif lit < -0.15 and dark:
                d.line([a, b], fill=dark + (255,), width=wdt)
        a_mask = mask if alpha >= 1 else mask.point(lambda v: int(v * alpha))
        self.img.alpha_composite(Image.composite(layer, Image.new('RGBA', (w, h), (0, 0, 0, 0)), a_mask), (x0, y0))

    def line(self, pts, color, width, alpha=255):
        lay = Image.new('RGBA', self.img.size, (0, 0, 0, 0))
        ImageDraw.Draw(lay).line(pts, fill=color + (alpha,), width=max(1, int(width * SS)), joint='curve')
        self.img.alpha_composite(lay)

    def glow(self, c, r, color, strength=0.8):
        lay = Image.new('RGBA', self.img.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        d.ellipse([c[0] - r * SS, c[1] - r * SS, c[0] + r * SS, c[1] + r * SS], fill=color + (int(255 * strength),))
        lay = lay.filter(ImageFilter.GaussianBlur(r * SS * 0.45))
        self.img.alpha_composite(lay)

    def finish(self):
        return self.img.resize((BOX, BOX), Image.LANCZOS)


# ---------- hình học cục bộ (đơn vị world px, gốc ở tâm thân; y xuống) ----------
BACK = [(-30, -34), (-8, -46), (10, -46), (30, -30), (35, 8), (19, 33), (0, 43), (-19, 33), (-35, 8)]
LEFT = [(-31, -27), (-13, -41), (-8, -6), (-12, 17), (-26, 14), (-32, -3)]
RIGHT = [(31, -27), (13, -41), (8, -6), (12, 17), (26, 14), (32, -3)]
CENTER = [(-11, -12), (11, -12), (14, 14), (0, 36), (-14, 14)]
TIP = [(-4, 30), (4, 30), (1.6, 48), (0, 52), (-1.6, 48)]
FLANGE_L = [(-9, 28), (-3, 33), (-2, 44), (-8, 38)]
FLANGE_R = [(9, 28), (3, 33), (2, 44), (8, 38)]
CORE_FRAME = [(0, -36), (15, -24), (0, -12), (-15, -24)]
GEM = [(0, -31), (8, -24), (0, -17), (-8, -24)]


def grid_glyph(cv, cx, cy, s, a, ox, oy, color=(120, 98, 84)):
    """Ký hiệu ô lưới 2x2 của phiến đá."""
    for dx in (-1, 1):
        for dy in (-1, 1):
            sq = [(cx + dx * s * 0.9 - s * 0.55, cy + dy * s * 0.9 - s * 0.55),
                  (cx + dx * s * 0.9 + s * 0.55, cy + dy * s * 0.9 - s * 0.55),
                  (cx + dx * s * 0.9 + s * 0.55, cy + dy * s * 0.9 + s * 0.55),
                  (cx + dx * s * 0.9 - s * 0.55, cy + dy * s * 0.9 + s * 0.55)]
            ImageDraw.Draw(cv.img).polygon(cv.T(sq, ox, oy, a), fill=color + (255,))
    frame = [(cx - s * 2, cy - s * 2), (cx + s * 2, cy - s * 2), (cx + s * 2, cy + s * 2), (cx - s * 2, cy + s * 2)]
    cv.line(cv.T(frame + [frame[0]], ox, oy, a), color, 0.5)


def stripe(cv, p0, p1, ox, oy, a, w=2.2):
    cv.line(cv.T([p0, p1], ox, oy, a), RED, w)
    cv.line(cv.T([(p0[0] - 0.5, p0[1]), (p1[0] - 0.5, p1[1])], ox, oy, a), RED_HI, w * 0.3, 170)


def core(cv, ox, oy, a, boost=0.0, dim=False, flash=0.0):
    cv.poly(cv.T(CORE_FRAME, ox, oy, a), OBS_DEEP, light=(96, 84, 108), dark=(8, 6, 12), flash=flash)
    gc = cv.T([(0, -24)], ox, oy, a)[0]
    if not dim:
        cv.glow(gc, 9 + 6 * boost, (255, 90, 40), 0.55 + 0.3 * boost)
    cols = ((120, 40, 24), (80, 24, 16)) if dim else ((255, 170, 90), (214, 56, 28))
    cv.poly(cv.T(GEM, ox, oy, a, 1 + 0.25 * boost, 1 + 0.25 * boost) if boost else cv.T(GEM, ox, oy, a), cols,
            light=(255, 220, 160) if not dim else None, dark=(120, 20, 10), edge=0.8, flash=flash)


def closed(cv, ox, oy, a=0.0, stuck=False, flash=0.0, crack=False, sx=1.0, sy=1.0):
    kw = dict(flash=flash)
    cv.poly(cv.T(BACK, ox, oy, a, sx, sy), OBS, grain=5, light=(110, 96, 124), dark=(8, 6, 12), **kw)
    cv.poly(cv.T(LEFT, ox, oy, a, sx, sy), IVORY_DARK, grain=6, light=(250, 238, 214), dark=(96, 78, 66), **kw)
    cv.poly(cv.T(RIGHT, ox, oy, a, sx, sy), IVORY, grain=6, light=(250, 238, 214), dark=(96, 78, 66), **kw)
    core(cv, ox, oy, a, dim=stuck, flash=flash)
    cv.poly(cv.T(FLANGE_L, ox, oy, a, sx, sy), OBS, light=(120, 104, 132), dark=(8, 6, 12), **kw)
    cv.poly(cv.T(FLANGE_R, ox, oy, a, sx, sy), OBS, light=(120, 104, 132), dark=(8, 6, 12), **kw)
    cv.poly(cv.T(CENTER, ox, oy, a, sx, sy), IVORY, grain=7, light=(255, 244, 222), dark=(100, 80, 66), edge=1.6, **kw)
    cv.poly(cv.T(TIP, ox, oy, a, sx, sy), ((250, 236, 210), (180, 152, 120)), light=(255, 250, 238), dark=(90, 70, 56), edge=0.8, **kw)
    if True:
        grid_glyph(cv, 0, 4, 1.7, a, ox, oy)
        grid_glyph(cv, -21, -4, 1.3, a, ox, oy, (132, 112, 96))
        grid_glyph(cv, 21, -4, 1.3, a, ox, oy)
        stripe(cv, (0, -2), (0, 20), ox, oy, a, 2.0)
        stripe(cv, (20, -36), (26, -24), ox, oy, a, 2.0)
        for p in ((0, 22), (-21, 8), (21, 8)):
            q = cv.T([(p[0], p[1] - 1.6), (p[0] + 1.4, p[1]), (p[0], p[1] + 1.6), (p[0] - 1.4, p[1])], ox, oy, a)
            ImageDraw.Draw(cv.img).polygon(q, fill=RED + (255,))
    if crack:
        cv.line(cv.T([(-4, -8), (-2, 0), (-6, 8), (-3, 18), (-7, 26)], ox, oy, a), (46, 34, 30), 0.9)
        cv.line(cv.T([(16, -30), (19, -22), (17, -14)], ox, oy, a), (46, 34, 30), 0.8)


def streaks(cv, ox, oy, a, n=7, length=70):
    rng = np.random.default_rng(11)
    for i in range(n):
        x = rng.uniform(-30, 30)
        y = rng.uniform(-70, -20)
        ln = rng.uniform(length * 0.5, length)
        p0 = rot((x, y), a)
        p1 = rot((x + rng.uniform(-3, 3), y - ln), a)
        pts = [((p0[0] + ox) * SS, (p0[1] + oy) * SS), ((p1[0] + ox) * SS, (p1[1] + oy) * SS)]
        cv.line(pts, (86, 76, 98), rng.uniform(0.6, 1.4), int(rng.uniform(70, 150)))


def pose_open(cv, ox, oy, boost=0.0, flash=0.0):
    """Mở: hai phiến xoè ngang thành cánh, phiến lưng nằm sau, lõi lộ ra."""
    kw = dict(flash=flash)
    back = [(-22, -30), (-6, -40), (12, -38), (24, -26), (16, -14), (-16, -14)]
    cv.poly(cv.T(back, ox, oy - 4), IVORY_DARK, grain=6, light=(250, 238, 214), dark=(96, 78, 66), **kw)
    cross = [(-26, -14), (-10, -24), (10, -24), (26, -14), (22, 4), (4, 12), (-4, 12), (-22, 4)]
    cv.poly(cv.T(cross, ox, oy), OBS_DEEP, grain=4, light=(100, 88, 112), dark=(6, 4, 10), **kw)
    wl = [(-18, -18), (-40, -26), (-74, -20), (-80, -10), (-62, 0), (-30, 4), (-16, -2)]
    wr = [(-x, y) for x, y in wl]
    cv.poly(cv.T(wl, ox, oy), IVORY_DARK, grain=6, light=(252, 240, 218), dark=(96, 78, 66), edge=1.6, **kw)
    cv.poly(cv.T(wr, ox, oy), IVORY, grain=6, light=(252, 240, 218), dark=(96, 78, 66), edge=1.6, **kw)
    core(cv, ox, oy + 8 - 24 + 24 - 0, 0.0, boost=boost, flash=flash)
    spike = [(-3, 4), (3, 4), (0, 22)]
    cv.poly(cv.T(spike, ox, oy + 6), ((250, 236, 210), (180, 152, 120)), light=(255, 250, 238), dark=(90, 70, 56), edge=0.8, **kw)
    if not flash:
        grid_glyph(cv, -55, -9, 1.5, 0, ox, oy)
        grid_glyph(cv, 55, -9, 1.5, 0, ox, oy)
        cv.line(cv.T([(44, -22), (66, -14)], ox, oy), RED, 2.0)
        cv.line(cv.T([(-60, -4), (-42, -1)], ox, oy), RED, 1.6)


def fragments(cv, ox, oy, step):
    """Chết: step 0 nứt, 1 tách rời, 2 mảnh rơi + bụi."""
    if step == 0:
        closed(cv, ox, oy, 0.0, stuck=True, crack=True)
        cv.line(cv.T([(-14, -2), (6, 10), (-4, 22)], ox, oy), (30, 22, 20), 1.0)
        return
    spread = 16 if step == 1 else 30
    drop = 0 if step == 1 else 14
    parts = [(LEFT, IVORY_DARK, (-spread, -spread * 0.4 + drop, -0.35 * step)),
             (RIGHT, IVORY, (spread, -spread * 0.3 + drop, 0.4 * step)),
             (CENTER, IVORY, (0, spread * 0.5 + drop, 0.12 * step)),
             (BACK, OBS, (0, -spread * 0.5 + drop * 0.4, 0.0))]
    for pts, cols, (dx, dy, a) in parts:
        cv.poly(cv.T(pts, ox + dx, oy + dy, a), cols, grain=6, light=(250, 238, 214) if cols is not OBS else (110, 96, 124),
                dark=(96, 78, 66) if cols is not OBS else (8, 6, 12), alpha=1.0 if step == 1 else 0.85)
    if step == 1:
        cv.glow(cv.T([(0, -24)], ox, oy)[0], 12, (255, 90, 40), 0.7)
        core(cv, ox, oy, 0.0, boost=1.0)
    else:
        cv.glow(cv.T([(0, -6)], ox, oy)[0], 16, (120, 60, 50), 0.25)


def seal_mark(size=128):
    """Decal Ấn tích: khung vuông + ấn kim cương, son đỏ; nguyên khối cho renderer nhân alpha/scale."""
    S = 4
    n = size * S
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    u = n / 100.0

    def P(pts):
        return [(x * u, y * u) for x, y in pts]

    def bar(pts, col):
        d.polygon(P(pts), fill=col + (255,))
    # khung: bốn góc ngoặc + bốn thanh giữa
    for pts in ([(8, 8), (30, 8), (30, 14), (14, 14), (14, 30), (8, 30)],
                [(92, 8), (70, 8), (70, 14), (86, 14), (86, 30), (92, 30)],
                [(8, 92), (30, 92), (30, 86), (14, 86), (14, 70), (8, 70)],
                [(92, 92), (70, 92), (70, 86), (86, 86), (86, 70), (92, 70)]):
        bar(pts, RED_DK)
        bar([(x * 0.0 + x, y) for x, y in pts], RED_DK)
    for pts in ([(36, 8), (64, 8), (64, 14), (36, 14)], [(36, 92), (64, 92), (64, 86), (36, 86)],
                [(8, 36), (14, 36), (14, 64), (8, 64)], [(92, 36), (86, 36), (86, 64), (92, 64)]):
        bar(pts, RED_DK)
    # ấn: hai chữ V, kim cương lồng, chân dưới
    bar([(50, 24), (74, 48), (50, 72), (26, 48)], RED)
    bar([(50, 33), (65, 48), (50, 63), (35, 48)], (0, 0, 0))
    d.polygon(P([(50, 33), (65, 48), (50, 63), (35, 48)]), fill=(0, 0, 0, 0))
    bar([(50, 41), (57, 48), (50, 55), (43, 48)], RED_HI)
    bar([(22, 36), (38, 26), (42, 30), (26, 41)], RED)
    bar([(78, 36), (62, 26), (58, 30), (74, 41)], RED)
    bar([(47, 63), (53, 63), (53, 82), (47, 82)], RED)
    # highlight mép trên-trái
    d2 = ImageDraw.Draw(im)
    d2.line(P([(26, 48), (50, 24)]), fill=RED_HI + (255,), width=int(1.6 * S))
    return im.resize((size, size), Image.LANCZOS)


FRAMES = []  # (name, image, anchors)


def make(name, fn, anchors):
    cv = Canvas()
    fn(cv)
    FRAMES.append((name, cv.finish(), anchors))


def main():
    oy = PIVOT[1] - HOVER - 48  # tâm thân khi lơ lửng: đáy mũi (y=+52 → ~+48) cách sàn HOVER
    cx = CX
    core_a = lambda dy=0, dx=0: {'core': [cx + dx, oy - 24 + dy]}
    make('binder/idle', lambda c: closed(c, cx, oy),
         {**core_a(), 'tip': [cx, oy + 52], 'floorShadow': list(PIVOT)})
    make('binder/hit', lambda c: closed(c, cx, oy, flash=0.5), {**core_a(), 'tip': [cx, oy + 52]})
    ry = oy - 22
    make('binder/rise', lambda c: (streaks(c, cx - 4, ry + 28, -0.1, 6, 58), closed(c, cx - 4, ry, -0.1)),
         {**core_a(-22, -4), 'tip': [cx - 4 + 5, ry + 52]})
    sa = -0.32
    sy = PIVOT[1] - 56
    make('binder/slam', lambda c: (streaks(c, cx - 8, sy, sa, 9, 86), closed(c, cx - 8, sy, sa, sy=1.08)),
         {'core': [cx - 8 + 12, sy - 24], 'tip': [cx - 8 + 20, sy + 50], 'impact': list(PIVOT)})
    oyo = PIVOT[1] - HOVER - 26
    make('binder/open', lambda c: pose_open(c, cx, oyo),
         {'core': [cx, oyo - 16], 'ringCenter': [cx, oyo - 16], 'wingTipL': [cx - 80, oyo - 10], 'wingTipR': [cx + 80, oyo - 10]})
    make('binder/open_active', lambda c: pose_open(c, cx, oyo, boost=1.0),
         {'core': [cx, oyo - 16], 'ringCenter': [cx, oyo - 16], 'wingTipL': [cx - 80, oyo - 10], 'wingTipR': [cx + 80, oyo - 10]})
    sty = PIVOT[1] - 50
    def stuck(c):
        closed(c, cx, sty, 0.0, stuck=True, crack=True)
        # mũi cắm xuống ấn tích
        cv_seal = seal_mark(48).resize((44, 22), Image.LANCZOS)
        c.img.alpha_composite(cv_seal.resize((44 * SS, 22 * SS), Image.LANCZOS), ((cx - 22) * SS, (PIVOT[1] - 12) * SS))
    make('binder/stuck', stuck, {'core': [cx, sty - 24], 'tip': [cx, sty + 52], 'sealContact': [cx, PIVOT[1]]})
    for i in range(3):
        make(f'binder/death_{i}', lambda c, i=i: fragments(c, cx, oy + (6 if i else 0), i), {'core': [cx, oy - 24]})
    FRAMES.append(('binder/seal', seal_mark(128), {'center': [64, 64], 'note': 'decal sàn 128px; renderer scale theo 1D'}))
    pack()


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def pack():
    OUT.mkdir(parents=True, exist_ok=True)
    trimmed = []
    for name, im, anc in FRAMES:
        bb = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
        trimmed.append((name, im, im.crop(bb), bb, anc))
    W, pad = 1024, 2
    x = y = rowh = 0
    place = []
    for t in trimmed:
        w, h = t[2].size
        if x + w + pad > W:
            x, y, rowh = 0, y + rowh + pad, 0
        place.append((x + pad, y + pad))
        x += w + pad
        rowh = max(rowh, h + pad)
    H = y + rowh + pad
    atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    frames, man = {}, {}
    for (name, im, crop, bb, anc), (px, py) in zip(trimmed, place):
        atlas.alpha_composite(crop, (px, py))
        w, h = crop.size
        sw = im.size[0]
        frames[name] = {'frame': {'x': px, 'y': py, 'w': w, 'h': h}, 'rotated': False, 'trimmed': True,
                        'spriteSourceSize': {'x': bb[0], 'y': bb[1], 'w': w, 'h': h},
                        'sourceSize': {'w': sw, 'h': im.size[1]}}
        man[name] = {'bbox': list(bb), 'size': [w, h], 'anchors': anc,
                     'pivot': list(PIVOT) if name != 'binder/seal' else [64, 64]}
    png = OUT / 'binder-v1.png'
    atlas.save(png, optimize=True)
    meta = {'app': 'DR-P4-ART-02/draw_binder.py', 'image': 'binder-v1.png', 'format': 'RGBA8888',
            'size': {'w': W, 'h': H}, 'scale': '1'}
    (OUT / 'binder-v1.json').write_text(json.dumps({'frames': frames, 'meta': meta}, separators=(',', ':')), encoding='utf-8')
    manifest = {
        'id': 'DR-P4-ART-02', 'revision': 1, 'date': '2026-11-27',
        'decision': 'DD-0004 (sprite Binder vẽ bằng code)',
        'lock': {'path': 'docs/dungeon-redesign/planning/locks/DR-P4_LOCK.json', 'revision': 1},
        'target': {'id': 'DR-P4-BINDER-T01', 'revision': 2,
                   'path': 'docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json'},
        'generator': 'draw_binder.py (Python Pillow, supersample x4, seed cố định)',
        'rights': 'Mã và ảnh do agent vẽ cho dự án; không dùng nguồn bên thứ ba.',
        'box': BOX, 'pivot': list(PIVOT), 'hoverPx': HOVER, 'idleHeightPx': man['binder/idle']['size'][1],
        'facings': 'N/A — một góc nhìn, thân lơ lửng gần đối xứng (concept rev2 chỉ có một góc)',
        'stateMap': {
            'idle/khép': 'binder/idle', 'windup Ấn truy': 'binder/idle', 'bay lên + bóng đuổi': 'binder/rise',
            'giáng (deadline)': 'binder/slam', 'Vành kép / Thập tự ấn windup': 'binder/open',
            'Vành kép / Thập tự ấn active': 'binder/open_active', 'kẹt': 'binder/stuck', 'hit': 'binder/hit',
            'death': 'binder/death_0..2', 'decal ấn tích': 'binder/seal'},
        'notApplicable': {'recovery sống riêng': 'K-B không có state recovery khác idle; dùng idle',
                          'bốn hướng': 'xem facings'},
        'frames': man,
        'atlas': {'png': 'public/assets/dungeon/p4/binder-v1.png', 'sha256': sha(png), 'size': [W, H]},
        'atlasJson': {'path': 'public/assets/dungeon/p4/binder-v1.json', 'sha256': sha(OUT / 'binder-v1.json')},
    }
    (ROOT / 'manifest-v1.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    board(trimmed)
    print('frames', len(frames), 'atlas', (W, H))


def board(trimmed):
    cols = 5
    cell = 260
    rows = math.ceil(len(trimmed) / cols)
    for gray in (False, True):
        bd = Image.new('RGBA', (cols * cell, rows * cell), (34, 35, 42, 255))
        d = ImageDraw.Draw(bd)
        for i, (name, im, _c, _bb, anc) in enumerate(trimmed):
            ox, oy = (i % cols) * cell, (i // cols) * cell
            if name == 'binder/seal':
                bd.alpha_composite(im, (ox + 66, oy + 40))
                d.text((ox + 8, oy + 8), name, fill=(240, 240, 244, 255))
                continue
            view = im.crop((CX - 130, 28, CX + 130, 28 + 200)).resize((260, 200))
            bd.alpha_composite(view, (ox, oy + 30))
            px, py = PIVOT[0] - (CX - 130), PIVOT[1] - 28 + 30
            d.line([(ox + px - 6, oy + py), (ox + px + 6, oy + py)], fill=(80, 220, 120, 255), width=1)
            d.line([(ox + px, oy + py - 6), (ox + px, oy + py + 6)], fill=(80, 220, 120, 255), width=1)
            for k, v in anc.items():
                if isinstance(v, list) and len(v) == 2 and k in ('core', 'tip'):
                    ax, ay = ox + v[0] - (CX - 130), oy + v[1] - 28 + 30
                    d.ellipse([ax - 2, ay - 2, ax + 2, ay + 2], outline=(80, 200, 255, 255))
            d.text((ox + 8, oy + 8), name, fill=(240, 240, 244, 255))
        out = bd.convert('RGB')
        if gray:
            out = out.convert('L').convert('RGB')
        out.save(ROOT / ('contact-board-gray.png' if gray else 'contact-board.png'))


if __name__ == '__main__':
    main()

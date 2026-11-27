"""Export DR-P4-ART-03 ImageGen sheets (Abyss Regent) -> Phaser JSON-hash atlas + registration + contact board.

Chạy tại repo root: py docs/dungeon-redesign/art/DR-P4-ART-03/export_regent.py
Đăng ký tự động: pivot = đáy bbox, x = tâm 12% điểm thấp nhất (gấu áo/chân). Scale mỗi (pha, hướng)
= IDLE_HEIGHT / chiều cao pose idle của hàng đó trong sheet body; mọi sheet đòn cùng pha dùng scale đó; transform dùng scale từ ô t0 (cũng là idle pha 1)
(ước lượng, chưa đo trên renderer). Alpha lọc ngưỡng 192 (ImageGen để halo alpha thấp).
Điểm neo là ước lượng theo bbox, xem registration-v1.json.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'source'
OUT = ROOT.parents[3] / 'public' / 'assets' / 'dungeon' / 'p4'
FACINGS = ('south', 'east', 'north', 'west')
# sheet -> (pha, nhóm, tên cột)
SHEETS = {
    'p1_body': ('p1', None, ('idle', 'move', 'hit')),
    'p1_lance': ('p1', 'lance', ('windup', 'active', 'recovery')),
    'p1_fan': ('p1', 'fan', ('windup', 'active', 'recovery')),
    'p1_seals': ('p1', 'seals', ('windup', 'active', 'recovery')),
    'p2_body': ('p2', None, ('idle', 'move', 'hit', 'death')),
    'p2_lance': ('p2', 'lance', ('windup', 'active', 'recovery')),
    'p2_fan': ('p2', 'fan', ('windup', 'active', 'recovery')),
    'p2_slam': ('p2', 'slam', ('windup', 'active', 'recovery')),
}
BOX = 384
PIVOT = (192, 216)
IDLE_HEIGHT = 112  # world px: ước lượng từ tỉ lệ Boss so với Player ~ 24px (Archer 97, Warden lớn hơn)
ALPHA_MIN = 192
ATLAS = 'regent-v1'


def cuts(profile, count):
    step = len(profile) / count
    return [0, *[min(range(round((i - .22) * step), round((i + .22) * step) + 1),
                     key=lambda x: (profile[x - 2:x + 3].sum(), abs(x - i * step))) for i in range(1, count)], len(profile)]


def load(path, rows, cols):
    src = Image.open(path).convert('RGBA')
    alpha = np.asarray(src.getchannel('A')) >= ALPHA_MIN
    out = []
    rc = cuts(alpha.sum(axis=1), rows) if rows > 1 else [0, alpha.shape[0]]
    for top, bottom in zip(rc, rc[1:]):
        cc = cuts(alpha[top:bottom].sum(axis=0), cols)
        for left, right in zip(cc, cc[1:]):
            region = alpha[top:bottom, left:right]
            sp = src.crop((left, top, right, bottom))
            sp.putalpha(Image.fromarray(region.astype(np.uint8) * 255))
            rect = sp.getbbox()
            if not rect:
                raise ValueError(f'{path.name}: empty cell')
            edge = max(int(s.sum()) for s in (region[0], region[-1], region[:, 0], region[:, -1]))
            out.append((sp.crop(rect), (left + rect[0], top + rect[1], left + rect[2], top + rect[3]), edge))
    return out


def foot_x(sp):
    a = np.asarray(sp.getchannel('A')) > 0
    ys, xs = np.nonzero(a)
    low = ys >= ys.max() - max(2, int(.12 * (ys.max() - ys.min())))
    return float(xs[low].mean())


def extreme(sp, facing):
    """Điểm bbox cực theo hướng nhìn (ước lượng mũi giáo/tay đẩy/đầu búa), toạ độ trong sprite."""
    a = np.asarray(sp.getchannel('A')) > 0
    ys, xs = np.nonzero(a)
    if facing == 'east':
        i = xs.argmax()
    elif facing == 'west':
        i = xs.argmin()
    elif facing == 'north':
        i = ys.argmin()
    else:
        i = ys.argmax()
    return float(xs[i]), float(ys[i])


def main():
    data = {s: load(SOURCE / f'{s}.png', 4, len(v[2])) for s, v in SHEETS.items()}
    data['transform'] = load(SOURCE / 'transform.png', 1, 5)
    scale = {}
    for ph, body in (('p1', 'p1_body'), ('p2', 'p2_body')):
        for r, f in enumerate(FACINGS):
            scale[(ph, f)] = IDLE_HEIGHT / data[body][r * len(SHEETS[body][2])][0].height
    frames, rec, warn = {}, {}, []

    def add(key, sprite, rect, edge, sc, sheet, facing, anchor=None):
        if edge > 3:
            warn.append(f'{key}: alpha chạm mép ô ({edge}px)')
        w, h = (max(1, round(v * sc)) for v in sprite.size)
        px = foot_x(sprite) * sc
        left, top = round(PIVOT[0] - px), PIVOT[1] - h
        if not (0 <= left and left + w <= BOX and 0 <= top):
            warn.append(f'{key}: vượt hộp logic {(left, top, w, h)}')
            return
        frames[key] = (sprite.resize((w, h), Image.Resampling.LANCZOS), (left, top))
        r = dict(sheet=f'{sheet}.png', crop=list(rect), scale=round(sc, 5), pivotPx=list(PIVOT), footX=round(foot_x(sprite), 2))
        r['anchors'] = {'headTop': [round(left + w / 2, 1), top]}
        if anchor:
            ax, ay = extreme(sprite, facing)
            r['anchors'][anchor] = [round(left + ax * sc, 1), round(top + ay * sc, 1)]
        rec[key] = r

    for sheet, (ph, grp, phases) in SHEETS.items():
        n = len(phases)
        for r, f in enumerate(FACINGS):
            for c, phase in enumerate(phases):
                sprite, rect, edge = data[sheet][r * n + c]
                key = f'regent/{ph}/{f}/{phase}' if grp is None else f'regent/{ph}/{f}/{grp}/{phase}'
                anchor = None
                if phase == 'active':
                    anchor = {'lance': 'spearTip', 'fan': 'pushHand', 'slam': 'hammerHead', 'seals': None}[grp]
                add(key, sprite, rect, edge, scale[(ph, f)], sheet, f, anchor)
    for i, (sprite, rect, edge) in enumerate(data['transform']):
        add(f'regent/transform/t{i}', sprite, rect, edge, IDLE_HEIGHT / data['transform'][0][0].height, 'transform', 'south')
    atlas = Image.new('RGBA', (2048, 2048))
    meta, x, y, shelf = {}, 2, 2, 0
    for key, (tile, (left, top)) in sorted(frames.items(), key=lambda it: -it[1][0].height):
        w, h = tile.size
        if x + w + 2 > atlas.width:
            x, y, shelf = 2, y + shelf, 0
        if y + h + 2 > atlas.height:
            raise ValueError('atlas overflow')
        atlas.alpha_composite(tile, (x, y))
        meta[key] = {'frame': dict(x=x, y=y, w=w, h=h), 'rotated': False, 'trimmed': True,
                     'spriteSourceSize': dict(x=left, y=top, w=w, h=h), 'sourceSize': dict(w=BOX, h=BOX)}
        x += w + 2
        shelf = max(shelf, h + 2)
    OUT.mkdir(parents=True, exist_ok=True)
    png = OUT / f'{ATLAS}.png'
    H = y + shelf + 2
    atlas.crop((0, 0, 2048, H)).save(png, optimize=True)
    (OUT / f'{ATLAS}.json').write_text(json.dumps({'frames': meta, 'meta': {
        'app': 'DR-P4-ART-03/export_regent.py', 'image': f'{ATLAS}.png', 'format': 'RGBA8888',
        'size': {'w': 2048, 'h': H}, 'scale': '1'}}, separators=(',', ':')), encoding='utf-8')
    (ROOT / 'registration-v1.json').write_text(json.dumps({'idleHeightWorldPx': IDLE_HEIGHT, 'box': BOX, 'pivot': list(PIVOT),
        'alphaMin': ALPHA_MIN, 'frames': rec, 'warnings': warn}, indent=1), encoding='utf-8')
    for w_ in warn:
        print('WARN', w_)
    print(len(frames), 'frames ->', png, 'atlas h', H)
    if '--inspect' in sys.argv:
        cols, cell = 12, BOX // 2
        keys = sorted(frames)
        board = Image.new('RGBA', (cols * cell, (len(keys) // cols + 1) * cell), '#101822')
        for i, k in enumerate(keys):
            tile, (left, top) = frames[k]
            c = Image.new('RGBA', (BOX, BOX))
            c.alpha_composite(tile, (left, top))
            ImageDraw.Draw(c).line([(PIVOT[0] - 8, PIVOT[1]), (PIVOT[0] + 8, PIVOT[1])], fill='#FF5050', width=2)
            board.alpha_composite(c.resize((cell, cell)), ((i % cols) * cell, (i // cols) * cell))
        board.convert('RGB').save(ROOT / 'contact-board.png')
    print('sha256', hashlib.sha256(png.read_bytes()).hexdigest())


if __name__ == '__main__':
    main()

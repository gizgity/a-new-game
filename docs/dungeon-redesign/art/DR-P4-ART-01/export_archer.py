"""Export DR-P4-ART-01 ImageGen sheets to a Phaser JSON-hash atlas + manifest.

Usage (repo root): py docs/dungeon-redesign/art/DR-P4-ART-01/export_archer.py [--inspect]
Registration is automatic: pivot = bbox bottom, x = centre of the lowest 12% of
opaque pixels (the toes); scale per facing row = body idle height -> IDLE_HEIGHT
using the tallest pose of that row in each sheet (documented estimate, see manifest).
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'source'
OUT = ROOT.parents[3] / 'public' / 'assets' / 'dungeon' / 'p4'
FACINGS = ('south', 'east', 'north', 'west')
SHEETS = {
    'body': ('idle', 'move', 'hit', 'death'),
    'nail': ('windup', 'active', 'recovery'),
    'beak': ('windup', 'active', 'recovery'),
    'sweep': ('windup', 'active', 'recovery'),
    'cord': ('windup', 'active', 'recovery'),
    'stuck': ('stuck', 'rise'),
}
BOX = 320
PIVOT = (160, 168)
IDLE_HEIGHT = 97  # world px, concept README
ALPHA_MIN = 192
ATLAS = 'archer-v1'


def cuts(profile, count):
    step = len(profile) / count
    return [0, *[
        min(range(round((i - .22) * step), round((i + .22) * step) + 1),
            key=lambda x: (profile[x - 2:x + 3].sum(), abs(x - i * step)))
        for i in range(1, count)
    ], len(profile)]


def load(path, rows, cols):
    source = Image.open(path).convert('RGBA')
    alpha = np.asarray(source.getchannel('A')) >= ALPHA_MIN
    cells = []
    row_cuts = cuts(alpha.sum(axis=1), rows)
    for top, bottom in zip(row_cuts, row_cuts[1:]):
        col_cuts = cuts(alpha[top:bottom].sum(axis=0), cols)
        for left, right in zip(col_cuts, col_cuts[1:]):
            region = alpha[top:bottom, left:right]
            sprite = source.crop((left, top, right, bottom))
            sprite.putalpha(Image.fromarray(region.astype(np.uint8) * 255))
            rect = sprite.getbbox()
            if not rect:
                raise ValueError(f'{path.name}: empty cell')
            edge = max(int(s.sum()) for s in (region[0], region[-1], region[:, 0], region[:, -1]))
            cells.append((sprite.crop(rect), (left + rect[0], top + rect[1], left + rect[2], top + rect[3]), edge))
    return cells


def foot_x(sprite):
    a = np.asarray(sprite.getchannel('A')) > 0
    ys, xs = np.nonzero(a)
    low = ys >= ys.max() - max(2, int(.12 * (ys.max() - ys.min())))
    return float(xs[low].mean())


def main():
    inspect = '--inspect' in sys.argv
    data = {s: load(SOURCE / f'{s}.png', 4, len(p)) for s, p in SHEETS.items()}
    # reference upright height per facing from body idle
    body_h = [data['body'][r * 4][0].height for r in range(4)]
    frames, records, warnings = {}, {}, []
    for sheet, phases in SHEETS.items():
        cells = data[sheet]
        n = len(phases)
        for r, facing in enumerate(FACINGS):
            row = cells[r * n:(r + 1) * n]
            ref_h = max(c[0].height for c in row) if sheet != 'body' else body_h[r]
            scale = IDLE_HEIGHT / ref_h
            for c, phase in enumerate(phases):
                sprite, rect, edge = row[c]
                key = f'archer/{facing}/{phase}' if sheet == 'body' else f'archer/{facing}/{sheet}/{phase}'
                if edge > 3:
                    warnings.append(f'{key}: alpha touches cell edge ({edge}px)')
                w, h = (max(1, round(v * scale)) for v in sprite.size)
                px = foot_x(sprite) * scale
                left, top = round(PIVOT[0] - px), PIVOT[1] - h
                if not (0 <= left and left + w <= BOX and 0 <= top):
                    warnings.append(f'{key}: exceeds logical box {(left, top, w, h)}')
                    continue
                frames[key] = (sprite.resize((w, h), Image.Resampling.LANCZOS), (left, top), BOX)
                records[key] = dict(sheet=f'{sheet}.png', crop=list(rect), scale=round(scale, 5),
                                    pivotPx=list(PIVOT), footX=round(foot_x(sprite), 2))
    prop = SOURCE / 'prop.png'
    if prop.exists():
        for i, (sprite, rect, edge) in enumerate(load(prop, 1, 2)):
            name = ('planted', 'spent')[i]
            target = 40
            s = target / sprite.height
            w, h = round(sprite.width * s), round(sprite.height * s)
            frames[f'archer/prop/nail/{name}'] = (sprite.resize((w, h), Image.Resampling.LANCZOS), ((64 - w) // 2, 56 - h), 64)
            records[f'archer/prop/nail/{name}'] = dict(sheet='prop.png', crop=list(rect), scale=round(s, 5), pivotPx=[32, 56])
    # pack
    atlas = Image.new('RGBA', (2048, 2048))
    meta, x, y, shelf = {}, 2, 2, 0
    for key, (tile, (left, top), size) in sorted(frames.items(), key=lambda it: -it[1][0].height):
        w, h = tile.size
        if x + w + 2 > atlas.width:
            x, y, shelf = 2, y + shelf, 0
        if y + h + 2 > atlas.height:
            raise ValueError('atlas overflow')
        atlas.alpha_composite(tile, (x, y))
        meta[key] = {'frame': dict(x=x, y=y, w=w, h=h), 'rotated': False, 'trimmed': True,
                     'spriteSourceSize': dict(x=left, y=top, w=w, h=h), 'sourceSize': dict(w=size, h=size)}
        x += w + 2
        shelf = max(shelf, h + 2)
    OUT.mkdir(parents=True, exist_ok=True)
    png = OUT / f'{ATLAS}.png'
    atlas.crop((0, 0, 2048, y + shelf + 2)).save(png, optimize=True)
    (OUT / f'{ATLAS}.json').write_text(json.dumps({'frames': meta, 'meta': {
        'app': 'DR-P4-ART-01/export_archer.py', 'image': f'{ATLAS}.png', 'format': 'RGBA8888',
        'size': {'w': 2048, 'h': y + shelf + 2}, 'scale': '1'}}, separators=(',', ':')), encoding='utf-8')
    (ROOT / 'registration-v1.json').write_text(json.dumps({'idleHeightWorldPx': IDLE_HEIGHT, 'box': BOX,
        'pivot': list(PIVOT), 'alphaMin': ALPHA_MIN, 'frames': records, 'warnings': warnings}, indent=1), encoding='utf-8')
    for wmsg in warnings:
        print('WARN', wmsg)
    print(len(frames), 'frames ->', png)
    if inspect:
        board = Image.new('RGBA', (BOX * 6 // 3, (len(frames) // 6 + 1) * BOX // 3), '#101822')
        for i, (key, (tile, (left, top), size)) in enumerate(sorted(frames.items())):
            cell = Image.new('RGBA', (size, size))
            cell.alpha_composite(tile, (left, top))
            ImageDraw.Draw(cell).line([(PIVOT[0] - 6, PIVOT[1]), (PIVOT[0] + 6, PIVOT[1])], fill='#FF5050')
            cell = cell.resize((size // 3, size // 3))
            board.alpha_composite(cell, ((i % 6) * BOX // 3, (i // 6) * BOX // 3))
        board.convert('RGB').save(ROOT / 'contact-board.png')
    print('sha256', hashlib.sha256(png.read_bytes()).hexdigest())


if __name__ == '__main__':
    main()

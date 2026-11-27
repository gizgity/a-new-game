"""Ảnh ghép Binder trên capture phòng thật M390 (DR-P2-CONCEPT-02) ở 1 world px = 1 CSS px.
Concept/mockup, KHÔNG phải renderer thật. Chạy: py docs/dungeon-redesign/art/DR-P4-ART-02/composite.py"""
import json
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[4]
atlas = Image.open(R / 'public/assets/dungeon/p4/binder-v1.png')
js = json.load(open(R / 'public/assets/dungeon/p4/binder-v1.json', encoding='utf-8'))['frames']
base = Image.open(R / 'docs/dungeon-redesign/planning/references/DR-P2-CONCEPT-02/M390-baseline.png').convert('RGBA')
def spr(n):
    f = js[n]; r = f['frame']; s = f['spriteSourceSize']
    return atlas.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])), (s['x'], s['y'])
def put(im, n, floor):  # floor = vị trí pivot (160,168) trên ảnh
    sp, (ox, oy) = spr(n)
    im.alpha_composite(sp, (floor[0] - 160 + ox, floor[1] - 168 + oy))
im = base.copy()
put(im, 'binder/open', (195, 300)); put(im, 'binder/idle', (110, 470)); put(im, 'binder/slam', (290, 470))
put(im, 'binder/stuck', (110, 640))
sp, _ = spr('binder/seal'); im.alpha_composite(sp.resize((64, 64)), (258, 606))
im.convert('RGB').save(Path(__file__).parent / 'composite-390.png')
im.convert('L').convert('RGB').save(Path(__file__).parent / 'composite-390-gray.png')
Image.open(Path(__file__).parent / 'composite-390.png').crop((0, 220, 390, 700)).resize((780, 960)).save(Path(__file__).parent / 'composite-390-2x.png')

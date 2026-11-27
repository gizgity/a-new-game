"""Ảnh ghép Regent lên capture phòng thật M390 (DR-P2-CONCEPT-02), 1 world px = 1 CSS px. Mockup, KHÔNG phải renderer.
Chạy: py docs/dungeon-redesign/art/DR-P4-ART-03/composite.py"""
import json
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[4]
H = Path(__file__).parent
atlas = Image.open(R / 'public/assets/dungeon/p4/regent-v1.png')
js = json.load(open(R / 'public/assets/dungeon/p4/regent-v1.json', encoding='utf-8'))['frames']
im = Image.open(R / 'docs/dungeon-redesign/planning/references/DR-P2-CONCEPT-02/M390-baseline.png').convert('RGBA')
def put(n, floor):
    f = js[n]; r = f['frame']; s = f['spriteSourceSize']
    im.alpha_composite(atlas.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])), (floor[0] - 192 + s['x'], floor[1] - 216 + s['y']))
put('regent/p1/south/idle', (110, 400)); put('regent/p2/south/idle', (290, 400))
put('regent/p1/south/lance/active', (110, 600)); put('regent/p2/south/slam/active', (290, 600))
im.convert('RGB').save(H / 'composite-390.png')
im.convert('L').convert('RGB').save(H / 'composite-390-gray.png')
Image.open(H / 'composite-390.png').crop((0, 260, 390, 680)).resize((780, 840)).save(H / 'composite-390-2x.png')

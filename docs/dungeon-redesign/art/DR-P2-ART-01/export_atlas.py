"""Register and pack source sprites to a Phaser JSON hash atlas."""
from pathlib import Path
import json
import math
import sys
import numpy as np
from PIL import Image
from sprite_sheet import split_sheet

ROOT = Path(__file__).parent
SOURCE = ROOT / 'source'
FACING = ('south', 'east', 'north', 'west')
VARIANTS = ('escort-white', 'escort-blue', 'leader-white', 'leader-blue', 'leader-amber')
HEIGHTS = {'grunt': 36, 'archer': 38, 'bulwark': 50, 'volatile': 36}
RANK_SCALE = (1, 1, 1.12, 1.22, 1.34)
PHASES = ('idle', 'move', 'windup', 'attack', 'recovery', 'hit', 'death')
BOUNDS = 144
PIVOT = (72, 96)
ATLAS = 'pack-actors-v1'


def read(name):
    return split_sheet(SOURCE / f'{name}.png')


def footprint(sprite, role, phase):
    w, h = sprite.size
    alpha = np.asarray(sprite.getchannel('A')) > 0
    yy, xx = np.nonzero(alpha)
    if role == 'volatile' or phase == 'death':
        return float(np.median(xx)), h
    # Use the middle of the grounded stance. A bright blade edge extending
    # past the toes is not part of the footprint.
    if role == 'grunt':
        rgba = np.asarray(sprite)
        red, green, blue = [rgba[:, :, i].astype(int) for i in range(3)]
        stance = alpha & (red - green >= 32) & (red - blue >= 14) & (red < 197)
        if np.any(stance):
            yy, xx = np.nonzero(stance)
    foot = int(np.quantile(yy, .994)) + 1
    feet = xx[yy >= foot - max(3, round(h * .18))]
    return (float(np.quantile(feet, .15) + np.quantile(feet, .85)) / 2, foot)


def make_frame(cell, role, phase, scale, source):
    sprite, box, issues = cell
    if issues:
        raise ValueError(f'{source} {phase}: {issues}')
    anchor_x, anchor_y = footprint(sprite, role, phase)
    width = round(sprite.width * scale)
    height = round(sprite.height * scale)
    left = PIVOT[0] - round(anchor_x * scale)
    top = PIVOT[1] - round(anchor_y * scale)
    if not 1 <= left or not 1 <= top or left + width >= BOUNDS or top + height >= BOUNDS:
        raise ValueError(f'{source} {phase}: exceeds logical box {(left, top, width, height)}')
    resized = sprite.resize((width, height), Image.Resampling.LANCZOS)
    return resized, (left, top), dict(source=source + '.png', crop=box, sourcePivot=[round(anchor_x + box[0], 2), anchor_y + box[1]], sourceScale=round(scale, 8))


def build():
    frames = {}
    bindings = {}
    repair_commit = read('grunt-escort-white-commit')
    repair_cleaver = read('grunt-leader-white-pose-r2')
    repair_bulwark = read('bulwark-blue-affix-r2')
    cleaver_cells = {(1, 2): (0, 0), (2, 2): (0, 1), (3, 2): (1, 0), (3, 3): (1, 1)}
    for role, height in HEIGHTS.items():
        variants = VARIANTS[:2] if role == 'volatile' else VARIANTS
        phases = tuple(p for p in PHASES if p != 'recovery') if role == 'volatile' else PHASES
        affix_sheet = read(role + '-affix') if role != 'volatile' else None
        for rank, variant in enumerate(variants):
            base = f'{role}-{variant}'
            source = base + '-r2' if base == 'bulwark-leader-amber' else base
            rows = read(source)
            full_height = height * RANK_SCALE[rank]
            bindings[role, variant] = scale_record = dict(id=f'{role}/{variant}', role=role, variant=variant,
                                                          idleHeight=full_height, soleOffset=height / 2 * .75,
                                                          directions={})
            for row, direction in enumerate(FACING):
                key_root = f'{role}/{variant}/{direction}'
                scale_record['directions'][direction] = binding = {}
                scale = full_height / rows[row][0][0].height
                for col, phase in enumerate(phases):
                    cell = rows[row][col]
                    used_source = source
                    pose_scale = scale
                    if base == 'grunt-escort-white' and phase == 'attack':
                        cell = repair_commit[row // 2][row % 2]
                        used_source = 'grunt-escort-white-commit'
                    if base == 'grunt-leader-white' and (row, col) in cleaver_cells:
                        r, c = cleaver_cells[row, col]
                        cell = repair_cleaver[r][c]
                        used_source = 'grunt-leader-white-pose-r2'
                    if used_source != source:
                        pose_scale *= rows[row][col][0].height / cell[0].height
                    key = f'{key_root}/{phase}'
                    frames[key] = make_frame(cell, role, phase, pose_scale, used_source)
                    binding[phase] = key
                if role == 'volatile':
                    binding['recovery'] = None
                    binding['terminal'] = {'selfDetonated': binding['attack'], 'killed': binding['death']}
                if role == 'grunt' and variant == 'escort-white':
                    scale_record['reinforcementScale'] = 40 / height
                if affix_sheet is not None and rank >= 3:
                    affix, affix_source = affix_sheet[rank - 3][row], role + '-affix'
                    if base == 'bulwark-leader-blue':
                        affix, affix_source = repair_bulwark[row // 2][row % 2], 'bulwark-blue-affix-r2'
                    affix_key = f'{key_root}/affixWindup'
                    affix_scale = full_height / affix[0].height
                    frames[affix_key] = make_frame(affix, role, 'affixWindup', affix_scale, affix_source)
                    binding['activeAffix'] = {
                        name: {'windup': affix_key, 'commit': affix_key}
                        for name in ('spines', 'delayedMarks', 'snareLine')
                    }
    return frames, list(bindings.values())


def pack(frames, bindings, out):
    atlas_w = 1024
    x, y, shelf = 2, 2, 0
    rectangles = {}
    # A transparent two-pixel gutter keeps neighboring artwork out of sampling.
    for key, (sprite, (left, top), registration) in sorted(frames.items(), key=lambda item: -item[1][0].height):
        w, h = sprite.size
        if x + w + 2 > atlas_w:
            x, y, shelf = 2, y + shelf, 0
        rectangles[key] = dict(frame=dict(x=x, y=y, w=w, h=h), rotated=False, trimmed=True,
                               spriteSourceSize=dict(x=left, y=top, w=w, h=h), sourceSize=dict(w=BOUNDS, h=BOUNDS))
        x += w + 2
        shelf = max(shelf, h + 2)
    atlas_h = 2 ** math.ceil(math.log2(y + shelf))
    assert atlas_h <= 2048, (atlas_w, atlas_h)
    atlas = Image.new('RGBA', (atlas_w, atlas_h))
    for key, entry in rectangles.items():
        r = entry['frame']
        atlas.paste(frames[key][0], (r['x'], r['y']))
    out.mkdir(parents=True, exist_ok=True)
    atlas.save(out / f'{ATLAS}.png', optimize=True)
    metadata = dict(frames=rectangles, meta=dict(image=f'{ATLAS}.png', size=dict(w=atlas_w, h=atlas_h), scale='1'))
    (out / f'{ATLAS}.json').write_text(json.dumps(metadata, separators=(',', ':')) + '\n', encoding='utf-8')
    data = dict(revision=1, atlas=ATLAS, pivotPx=PIVOT, pivotNormalized=[n / BOUNDS for n in PIVOT],
                variants=bindings, registrations={key: frame[2] for key, frame in frames.items()})
    (out / 'bindings-v1.json').write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
    print(f'{len(frames)} frames • {len(bindings)} actor variants • {atlas_w}x{atlas_h} • {atlas_w * atlas_h * 4} RGBA bytes')


if __name__ == '__main__':
    pack(*build(), out=Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT)

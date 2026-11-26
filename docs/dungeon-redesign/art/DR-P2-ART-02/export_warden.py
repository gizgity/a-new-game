"""Export dedicated ImageGen production sheets to a Phaser JSON hash atlas."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'source'
FACINGS = ('south', 'east', 'north', 'west')
SHEETS = {
    'body': ('idle', 'move', 'hit', 'death'),
    'sweep': ('windup', 'active', 'recovery'),
    'slam': ('windup', 'active', 'recovery'),
    'hook': ('windup', 'active', 'recovery'),
}
BODY_BOX = 192
BODY_PIVOT = (96, 132)
IDLE_HEIGHT = 80
ATLAS_NAME = 'chain-warden-v1'


def cuts(profile, count):
    step = len(profile) / count
    return [0, *[
        min(range(round((i - .22) * step), round((i + .22) * step) + 1),
            key=lambda x: (profile[x - 2:x + 3].sum(), abs(x - i * step)))
        for i in range(1, count)
    ], len(profile)]


def load_sheet(path, rows, cols):
    source = Image.open(path)
    if source.mode != 'RGBA':
        raise ValueError(f'{path.name} missing transparent alpha')
    alpha = np.asarray(source.getchannel('A')) >= 192
    row_cuts = cuts(alpha.sum(axis=1), rows)
    cells = []
    for top, bottom in zip(row_cuts, row_cuts[1:]):
        col_cuts = cuts(alpha[top:bottom].sum(axis=0), cols)
        for left, right in zip(col_cuts, col_cuts[1:]):
            sprite = source.crop((left, top, right, bottom))
            region = alpha[top:bottom, left:right]
            sprite.putalpha(Image.fromarray(region.astype(np.uint8) * 255))
            rect = sprite.getbbox()
            if not rect:
                raise ValueError(f'Empty cell in {path.name}: {len(cells)}')
            bounds = (left + rect[0], top + rect[1], left + rect[2], top + rect[3])
            edge = max(int(side.sum()) for side in (region[0], region[-1], region[:, 0], region[:, -1]))
            cells.append((sprite.crop(rect), bounds, edge))
    source.close()
    return cells


def key_for(sheet, direction, phase):
    suffix = phase if sheet == 'body' else f'{sheet}/{phase}'
    return f'warden/{direction}/{suffix}'


def inspect(path):
    path.mkdir(parents=True, exist_ok=True)
    board = Image.new('RGBA', (1010, 4 * 510), '#101822')
    draw = ImageDraw.Draw(board)
    font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 12)
    for block, (sheet, phases) in enumerate(SHEETS.items()):
        source = SOURCE / f'{sheet}.png'
        if not source.exists():
            continue
        cells = load_sheet(source, 4, len(phases))
        for i, (sprite, rect, edge) in enumerate(cells):
            row, col = divmod(i, len(phases))
            p = phases[col]
            x = 8 + col * 250
            y = block * 510 + row * 125
            sprite.thumbnail((230, 102), Image.Resampling.LANCZOS)
            board.alpha_composite(sprite, (x + (230 - sprite.width) // 2, y + 104 - sprite.height))
            draw.text((x, y + 105), f'{sheet} {FACINGS[row]} {p} {rect[2]-rect[0]}x{rect[3]-rect[1]} edge={edge}',
                      font=font, fill='#FFC090' if edge > 3 else '#E5EDF3')
            print(f'{key_for(sheet,FACINGS[row],p):30s} {rect} edge={edge}')
    board.save(path / 'source-contact.png')


def frames_from_source(registration):
    selections = registration['frames']
    base = {s: load_sheet(SOURCE / f'{s}.png', len(FACINGS), len(p)) for s, p in SHEETS.items()}
    supplements = {name: load_sheet(SOURCE / name, *grid) for name, grid in registration.get('supplements', {}).items()}
    frames = {}
    for sheet, phases in SHEETS.items():
        for row, facing in enumerate(FACINGS):
            for col, phase in enumerate(phases):
                key = key_for(sheet, facing, phase)
                reg = selections[key]
                if 'use' in reg:
                    source, index = reg['use']
                    sprite, rect, edge = supplements[source][index]
                else:
                    source, index = sheet + '.png', row * len(phases) + col
                    sprite, rect, edge = base[sheet][index]
                if edge > 3:
                    raise ValueError(f'{key}: source alpha touches the cell edge ({edge} pixels)')
                # Coordinates are fractions of each trimmed production crop; the
                # crown and the soles set scale while the nearest weapon may extend.
                x, foot, crown, body_height = reg['anchor']
                scale = body_height / ((foot - crown) * sprite.height)
                width, height = (round(length * scale) for length in sprite.size)
                left = BODY_PIVOT[0] - round(x * sprite.width * scale)
                top = BODY_PIVOT[1] - round(foot * sprite.height * scale)
                if not (0 <= left < left + width <= BODY_BOX and 0 <= top < top + height <= BODY_BOX):
                    raise ValueError(f'{key}: pose exceeds the logical box: {(left, top, width, height)}')
                registration_record = dict(source=source, crop=rect, pivot=[x, foot], scale=round(scale, 8))
                if 'muzzle' in reg:
                    mx, my = reg['muzzle']
                    registration_record['muzzleOffsetPx'] = [left + round(mx * width) - BODY_PIVOT[0],
                                                            top + round(my * height) - BODY_PIVOT[1]]
                frames[key] = (sprite.resize((width, height), Image.Resampling.LANCZOS), (left, top), BODY_BOX, registration_record)
    head_source = registration.get('head', 'head.png')
    head, rect, edge = load_sheet(SOURCE / head_source, 1, 1)[0]
    if edge > 0:
        raise ValueError('Projectile source contains opaque edge')
    # Fit the visible head inside its graphical diameter; simulation owns the radius.
    alpha_points = np.argwhere(np.asarray(head.getchannel('A')) > 0) + .5
    scale = min(25.6 / max(head.size), 12.8 / np.linalg.norm(alpha_points - np.array(head.size[::-1]) / 2, axis=1).max())
    width, height = (round(length * scale) for length in head.size)
    frames['warden/projectile/hook-head'] = (
        head.resize((width, height), Image.Resampling.LANCZOS), ((32 - width) // 2, (32 - height) // 2), 32,
        dict(source=head_source, crop=rect, pivot=[.5, .5], scale=round(scale, 8)),
    )
    return frames


def write_atlas(frames, destination):
    atlas = Image.new('RGBA', (1024, 1024))
    metadata = {}
    occupancy = np.zeros(atlas.size[::-1], dtype=bool)
    x, y, shelf = 2, 2, 0
    for key, (tile, (left, top), size, _) in sorted(frames.items(), key=lambda item: -item[1][0].height):
        w, h = tile.size
        if x + w + 2 > atlas.width:
            x, y, shelf = 2, y + shelf, 0
        assert y + h + 2 <= atlas.height, key
        region = occupancy[y-1:y+h+1, x-1:x+w+1]
        assert not region.any(), key
        region[:] = True
        atlas.paste(tile, (x, y))
        metadata[key] = dict(frame=dict(x=x, y=y, w=w, h=h), rotated=False, trimmed=True,
                             spriteSourceSize=dict(x=left, y=top, w=w, h=h), sourceSize=dict(w=size, h=size))
        x += w + 2
        shelf = max(shelf, h + 2)
    assert not (np.asarray(atlas.getchannel('A'))[~occupancy] > 0).any()
    destination.mkdir(parents=True, exist_ok=True)
    atlas.save(destination / f'{ATLAS_NAME}.png', optimize=True)
    content = dict(frames=metadata, meta=dict(image=f'{ATLAS_NAME}.png', size=dict(w=atlas.width, h=atlas.height), scale='1'))
    (destination / f'{ATLAS_NAME}.json').write_text(json.dumps(content, separators=(',', ':')) + '\n', encoding='utf-8')
    return metadata


def write_bindings(frames, metadata, path):
    faces = {}
    for facing in FACINGS:
        files = {name: key_for('body', facing, name) for name in SHEETS['body']}
        files['actions'] = {
            sheet: {phase: key_for(sheet, facing, phase) for phase in SHEETS[sheet]} for sheet in ('sweep', 'slam', 'hook')
        }
        width, h = frames[files['idle']][0].size
        assert h == IDLE_HEIGHT, (facing, h)
        faces[facing] = files
    sockets = {direction: frames[face['actions']['hook']['active']][3]['muzzleOffsetPx'] for direction, face in faces.items()}
    result = dict(revision=1, atlas=ATLAS_NAME, bodyPivotPx=BODY_PIVOT, bodyPivotNormalized=[n / BODY_BOX for n in BODY_PIVOT],
                  idleHeightWorldPx=IDLE_HEIGHT, soleOffsetScreenPxAtZoom1=8.8,
                  projectile=dict(frame='warden/projectile/hook-head', pivotNormalized=[.5, .5],
                                  defaultAngle='east', worldDiameter=25.6, position='snapshot.head',
                                  tetherBodyOffsetsPx=sockets),
                  facings=faces, registrations={key: frame[3] for key, frame in frames.items()})
    assert len(metadata) == len(frames) == 53
    path.write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    parser.add_argument('--inspect', action='store_true')
    args = parser.parse_args()
    if args.inspect:
        inspect(args.output)
        return
    registration = json.loads((ROOT / 'registration-v1.json').read_text(encoding='utf-8'))
    frames = frames_from_source(registration)
    metadata = write_atlas(frames, args.output)
    write_bindings(frames, metadata, args.output / 'bindings-v1.json')
    print('PASS: 52 registered boss poses, four 80 px idle silhouettes and one detached hook head')


if __name__ == '__main__':
    main()

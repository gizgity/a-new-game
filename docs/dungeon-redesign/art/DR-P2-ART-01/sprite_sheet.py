import numpy as np
from PIL import Image


def cuts(profile, cells):
    step = len(profile) / cells
    return [0, *[
        min(range(round((i - .22) * step), round((i + .22) * step) + 1),
            key=lambda x: (profile[x - 2:x + 3].sum(), abs(x - i * step)))
        for i in range(1, cells)
    ], len(profile)]


def split_sheet(path):
    image = Image.open(path)
    if image.mode != 'RGBA':
        raise ValueError(f'{path.name}: {image.mode}')
    alpha = np.asarray(image.getchannel('A')) >= 192
    if path.stem.endswith('-affix'):
        nrows, ncols = 2, 4
    elif path.stem.endswith(('-commit', '-pose-r2', '-affix-r2')):
        nrows, ncols = 2, 2
    else:
        nrows, ncols = 4, 6 if 'volatile' in path.name else 7
    rows = cuts(alpha.sum(axis=1), nrows)
    data = []
    for top, bottom in zip(rows, rows[1:]):
        cols = cuts(alpha[top:bottom].sum(axis=0), ncols)
        row = []
        for left, right in zip(cols, cols[1:]):
            sprite = image.crop((left, top, right, bottom))
            channel = sprite.getchannel('A')
            mask = channel.point(lambda v: 255 if v >= 192 else 0)
            bounds = mask.getbbox()
            if bounds is None:
                row.append((None, None, ['empty']))
                continue
            pixels = alpha[top:bottom, left:right]
            edges = [int(pixels[0].sum()), int(pixels[-1].sum()), int(pixels[:, 0].sum()), int(pixels[:, -1].sum())]
            issues = [f'nontransparent-edge:{edges}'] if max(edges) > 2 else []
            sprite.putalpha(mask)
            sprite = sprite.crop(bounds)
            absolute = (left + bounds[0], top + bounds[1], left + bounds[2], top + bounds[3])
            if min(sprite.size) < 10:
                issues.append('too-small')
            row.append((sprite, absolute, issues))
        data.append(row)
    return data

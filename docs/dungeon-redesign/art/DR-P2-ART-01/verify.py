from pathlib import Path
import json
import sys
import numpy as np
from PIL import Image

root = Path(__file__).parent
atlas_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else root
bindings = Path(sys.argv[2]) if len(sys.argv) > 2 else root / 'bindings-v1.json'
data = json.loads(bindings.read_text())
atlas_meta = json.loads((atlas_dir / 'pack-actors-v1.json').read_text())
atlas = Image.open(atlas_dir / 'pack-actors-v1.png')
w, h = atlas.size
assert atlas.mode == 'RGBA'
assert {'w': w, 'h': h} == atlas_meta['meta']['size']
assert data['pivotPx'] == [72, 96]
assert len(data['variants']) == 17
assert len({v['id'] for v in data['variants']}) == 17
keys = set()
affix_frames = set()
for variant in data['variants']:
    assert set(variant['directions']) == {'south', 'east', 'north', 'west'}
    role, rank = variant['role'], variant['variant']
    for poses in variant['directions'].values():
        required = ('idle', 'move', 'windup', 'attack', 'hit', 'death')
        keys.update(poses[name] for name in required)
        if role == 'volatile':
            assert poses['recovery'] is None
            assert poses['terminal'] == {'killed': poses['death'], 'selfDetonated': poses['attack']}
        else:
            keys.add(poses['recovery'])
        if rank in ('leader-blue', 'leader-amber'):
            affix = poses['activeAffix']
            assert set(affix) == {'spines', 'delayedMarks', 'snareLine'}
            for action in affix.values():
                assert action['windup'] == action['commit'] != poses['windup']
                affix_frames.add(action['windup'])
        else:
            assert 'activeAffix' not in poses
    if variant['id'] == 'grunt/escort-white':
        assert variant['idleHeight'] * variant['reinforcementScale'] == 40
assert len(keys) == 468 and len(affix_frames) == 24 and not keys.intersection(affix_frames)
assert keys | affix_frames == set(atlas_meta['frames']) == set(data['registrations'])

alpha = np.asarray(atlas.getchannel('A'))
occupancy = np.zeros((h, w), dtype=bool)
for key, entry in atlas_meta['frames'].items():
    clip, box = entry['frame'], entry['spriteSourceSize']
    x, y, width, height = (clip[k] for k in ('x', 'y', 'w', 'h'))
    assert 2 <= x and 2 <= y and x + width < w and y + height < h
    assert entry['trimmed'] and not entry['rotated']
    assert box['w'] == width and box['h'] == height and entry['sourceSize'] == {'w': 144, 'h': 144}
    assert 1 <= box['x'] < box['x'] + width < 144 and 1 <= box['y'] < box['y'] + height < 144
    assert np.any(alpha[y:y + height, x:x + width] > 192), key
    rect = occupancy[y - 1:y + height + 1, x - 1:x + width + 1]
    assert not np.any(rect), key
    rect[:] = True
    ref = data['registrations'][key]
    with Image.open(root / 'source' / ref['source']) as sheet:
        a, b, c, d = ref['crop']
        assert 0 <= a < c <= sheet.width and 0 <= b < d <= sheet.height, key
assert not np.any(alpha[~occupancy])
print('PASS: 17 variants, 468 role poses, 24 affix poses, valid registrations, nonoverlapping atlas, 40 px reinforcement.')

"""Pack the two independent DR-P2-ART-04 sources into a Phaser image atlas."""

import json
from pathlib import Path

from PIL import Image


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
PUBLIC = REPO / "public/assets/dungeon/p2"
STEM = "skill-vfx-r2-v1"
SCALE = 2
GUTTER = 2
ATLAS_WIDTH = 1024

# Registration points are measured on the original source. Sizes come from
# the rev2 review composition and are in world px before camera projection.
PHASES = [
    ("a5-fissure", (220, 421), (57, 34)),
    ("a5-tongue", (660, 421), (86, 108)),
    ("a5-split", (1098, 423), (125, 109)),
    ("a5-smoke", (1555, 421), (108, 98)),
    ("a6-wind-0", (215, 845), (96, 106)),
    ("a6-wind-1", (654, 845), (96, 106)),
    ("a6-wind-2", (1085, 847), (96, 106)),
    ("a6-wind-3", (1538, 848), (96, 106)),
]
ACCENTS = [
    ("a1-blade", (231, 245), (97, 87)),
    ("a2-dart", (836, 240), (44, 16)),
    ("a3-crest", (1096, 326), (50, 30)),
    ("a4-arc", (1547, 243), (144, 20)),
    ("a7-plate", (235, 668), (28, 24)),
    ("a8-shards", (660, 728), (52, 28)),
    ("a8-amber", (998, 664), (26, 12)),
    ("a2-contact", (1532, 672), (19, 15)),
]
GRID = (0, 443, 887, 1330, 1774)
FIRE_GRID = (0, 440, 875, 1335, 1774)


def load_frames(name, definitions, first_row=GRID):
    with Image.open(HERE / name) as source:
        assert source.mode == "RGBA" and source.size == (1774, 887)
        for index, (key, (ax, ay), size) in enumerate(definitions):
            row, col = divmod(index, 4)
            cuts = GRID if row else first_row
            x0, x1 = cuts[col:col + 2]
            y0, y1 = (443, 887) if row else (0, 443)
            tile = source.crop((x0, y0, x1, y1))
            # Drop faint chroma specks from ImageGen before resampling.
            alpha = tile.getchannel("A").point(lambda value: 0 if value < 32 else value)
            assert alpha.getextrema() == (0, 255), key
            box = alpha.getbbox()
            assert box and all(
                (box[0] > 0, box[1] > 0, box[2] < tile.width, box[3] < tile.height)
            ), f"Artwork touches cell edge: {key}"
            tile.putalpha(alpha)
            cropped = tile.crop(box)
            pivot = {
                "x": round((ax - x0 - box[0]) / cropped.width, 5),
                "y": round((ay - y0 - box[1]) / cropped.height, 5),
            }
            assert all(0 <= value <= 1 for value in pivot.values()), key
            sprite = cropped.resize(tuple(value * SCALE for value in size), Image.Resampling.LANCZOS)
            yield key, sprite, pivot, size


def export():
    frames = [
        *load_frames("phases-source-v1.png", PHASES, FIRE_GRID),
        *load_frames("accents-source-v1.png", ACCENTS),
    ]
    placement = []
    x = y = GUTTER
    row_height = 0
    for key, sprite, pivot, size in frames:
        if x + sprite.width + GUTTER > ATLAS_WIDTH:
            x = GUTTER
            y += row_height + GUTTER * 2
            row_height = 0
        placement.append((key, sprite, pivot, size, x, y))
        row_height = max(row_height, sprite.height)
        x += sprite.width + GUTTER * 2

    atlas = Image.new("RGBA", (ATLAS_WIDTH, y + row_height + GUTTER))
    metadata = {"frames": {}, "meta": {
        "image": f"{STEM}.webp", "format": "RGBA8888",
        "size": {"w": atlas.width, "h": atlas.height}, "scale": "1",
        "pixelsPerWorldUnit": SCALE,
    }}
    for key, sprite, pivot, size, x, y in placement:
        atlas.paste(sprite, (x, y))
        w, h = sprite.size
        metadata["frames"][key] = {
            "frame": {"x": x, "y": y, "w": w, "h": h},
            "rotated": False, "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
            "sourceSize": {"w": w, "h": h},
            "pivot": pivot, "worldSize": {"w": size[0], "h": size[1]},
        }
    atlas.save(PUBLIC / f"{STEM}.webp", lossless=True, method=6)
    (PUBLIC / f"{STEM}.json").write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    export()

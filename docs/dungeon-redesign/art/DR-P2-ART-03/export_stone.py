"""Export the DR-P2-ART-03 stone face from its independent ImageGen source."""
from pathlib import Path
from sys import argv

from PIL import Image


SOURCE = Path(__file__).with_name("petrified-source-v1.png")
SIZE = 192


def export(destination: Path) -> None:
    with Image.open(SOURCE) as image:
        assert image.mode == "RGBA"
        alpha = image.getchannel("A")
        solid = alpha.point(lambda value: 255 if value >= 128 else 0).getbbox()
        assert solid is not None
        left, top, right, bottom = solid
        side = max(right - left, bottom - top) + 12
        crop_left = (left + right - side) // 2
        crop_top = (top + bottom - side) // 2
        face = image.crop((crop_left, crop_top, crop_left + side, crop_top + side))
        # Ignore nearly transparent flecks from the generated edge.
        face.putalpha(face.getchannel("A").point(lambda value: 0 if value < 24 else value))
        face = face.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
        face.save(destination, "WEBP", lossless=True, method=6)


if __name__ == "__main__":
    export(Path(argv[1]))

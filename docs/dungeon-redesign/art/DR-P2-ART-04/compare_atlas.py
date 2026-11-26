"""Create static scale comparisons from the atlas and unaltered P2 captures."""

import json

from PIL import Image, ImageDraw, ImageFont, ImageOps

from export_atlas import PUBLIC, REPO, STEM


EVIDENCE = REPO / "docs/dungeon-redesign/evidence"
OUTPUT = EVIDENCE / "DR-P2-ART-04"
Q = 0.75
FONT = ImageFont.truetype("segoeui.ttf", 15)
VIEWPORTS = {
    "M320": ("DR-P2-HIT-VISIBILITY/M320-slice.webp", 0.625, (220, 338), (259, 361)),
    "M390": ("DR-P2-VERIFY-01/M390-crowd.webp", 0.76171875, (246, 446), (286, 465)),
    "L844": ("DR-P2-HIT-VISIBILITY/L844-slice.webp", 1.015625, (535, 218), (585, 250)),
    "D1440": ("DR-P2-VERIFY-01/D1440-crowd.webp", 2.6041666666666665, (940, 558), (1051, 638)),
}


def screenshot(relative):
    return Image.open(EVIDENCE / relative).convert("RGBA")


class Atlas:
    def __init__(self):
        self.data = json.loads((PUBLIC / f"{STEM}.json").read_text(encoding="utf-8"))
        self.image = Image.open(PUBLIC / f"{STEM}.webp").convert("RGBA")

    def stamp(self, layer, key, point, zoom, opacity=1):
        meta = self.data["frames"][key]
        x, y, w, h = (meta["frame"][key] for key in ("x", "y", "w", "h"))
        px, py = (meta["pivot"][key] for key in ("x", "y"))
        w_world, h_world = (meta["worldSize"][key] for key in ("w", "h"))
        size = (max(1, round(w_world * zoom)), max(1, round(h_world * zoom * Q)))
        sprite = self.image.crop((x, y, x + w, y + h)).resize(size, Image.Resampling.LANCZOS)
        if opacity < 1:
            sprite.putalpha(sprite.getchannel("A").point(lambda value: round(value * opacity)))
        start = (round(point[0] - px * size[0]), round(point[1] - py * size[1]))
        layer.alpha_composite(sprite, start)


def restore_warm_lines(base, candidate):
    """Approximate the threat overlay using visible warm highlights already in the capture."""
    warm_mask = Image.new("L", base.size)
    base_pixels = base.load()
    mask_pixels = warm_mask.load()
    for y in range(base.height):
        for x in range(base.width):
            r, g, b, _ = base_pixels[x, y]
            if r >= 186 and r >= g >= 0.74 * r and b <= g - 28:
                mask_pixels[x, y] = 255
    return Image.composite(base, candidate, warm_mask)


def mix(atlas, base, zoom, fire, wind):
    result = base.copy()
    atlas.stamp(result, "a6-wind-2", wind, zoom, 0.76)
    atlas.stamp(result, "a5-split", fire, zoom, 0.88)
    return restore_warm_lines(base, result)


def gray(image):
    return ImageOps.grayscale(image).convert("RGBA")


def save(image, name):
    image.convert("RGB").save(OUTPUT / name, "WEBP", quality=90, method=6)


def panel_sheet(panels, title, columns):
    gutter = 10
    label = 23
    top = 29
    w = max(img.width for _, img in panels)
    h = max(img.height for _, img in panels)
    rows = (len(panels) + columns - 1) // columns
    canvas = Image.new("RGBA", (columns * (w + gutter) + gutter, top + rows * (h + label + gutter)), "#101820")
    draw = ImageDraw.Draw(canvas)
    draw.text((gutter, 6), title, fill="#edf4ec", font=FONT)
    for index, (caption, img) in enumerate(panels):
        row, col = divmod(index, columns)
        x, y = gutter + col * (w + gutter), top + row * (h + label + gutter)
        draw.text((x, y), caption, fill="#c3dbd5", font=FONT)
        canvas.paste(img, (x, y + label))
    return canvas


def viewport_check(atlas):
    panels = []
    data = {}
    for key, (relative, zoom, fire, wind) in VIEWPORTS.items():
        base = screenshot(relative)
        candidate = mix(atlas, base, zoom, fire, wind)
        save(candidate, f"{key}-mixed-v1.webp")
        # Crop at native resolution. A larger desktop crop would change the scale of the board.
        cx, cy = fire
        left = max(0, min(base.width - 320, cx - 124))
        upper = max(0, min(base.height - 200, cy - 155))
        window = (left, upper, left + 320, upper + 200)
        for label, image in (("baseline", base), ("ghép", candidate), ("xám", gray(candidate))):
            panels.append((f"{key} · {label}", image.crop(window)))
        data[key] = {"capture": relative, "viewport": list(base.size), "zoom": zoom,
                     "fire": fire, "wind": wind, "comparisonCrop": window}
    save(panel_sheet(panels, "A5 + A6 · ảnh ghép trên P2 · crop 1:1 CSS px", 3), "mixed-compare-v1.webp")
    return data


def skill_check(atlas):
    origin = (197, 408)
    origins = {"M320": (171, 312), "M390": origin, "L844": (441, 181), "D1440": (743, 461)}
    windows = {
        "M320": (116, 245, 318, 423), "M390": (141, 318, 386, 509),
        "L844": (355, 85, 699, 330), "D1440": (650, 276, 1190, 669),
    }
    reference_zoom = VIEWPORTS["M390"][1]
    skills = [
        [("a1-blade", (235, 420))],
        [("a2-dart", (275, 414)), ("a2-contact", (279, 414))],
        [("a3-crest", (214, 453)), ("a3-crest", (249, 435)), ("a3-crest", (269, 400))],
        [("a4-arc", (273, 408))],
        [("a5-split", (246, 446))],
        [("a6-wind-2", (286, 465))],
        [("a7-plate", (177, 410)), ("a7-plate", (179, 389)), ("a7-plate", (215, 389)),
         ("a7-plate", (221, 409)), ("a7-plate", (209, 427)), ("a7-plate", (183, 427))],
        [("a8-shards", (261, 413)), ("a8-amber", (276, 399))],
    ]
    skill_cases = {}
    with Image.open(PUBLIC.parent / "p3/skills-v1.png") as sheet:
        turret = sheet.convert("RGBA").crop((0, 224, 48, 264))
    for key, (relative, zoom, *_) in VIEWPORTS.items():
        base = screenshot(relative)
        crop = windows[key]
        ratio = zoom / reference_zoom
        target_x, target_y = origins[key]

        def project(point):
            return (round(target_x + (point[0] - origin[0]) * ratio),
                    round(target_y + (point[1] - origin[1]) * ratio))

        panels = []
        for index, stamps in enumerate(skills, 1):
            candidate = base.copy()
            for frame, point in stamps:
                atlas.stamp(candidate, frame, project(point), zoom, 0.90)
            if index == 8:
                turret_at_scale = turret.resize((round(48 * zoom), round(40 * zoom)), Image.Resampling.NEAREST)
                x, y = project((261, 410))
                candidate.alpha_composite(turret_at_scale, (round(x - 24 * zoom), round(y - 28 * zoom)))
            panels.append((f"A{index} · chất liệu", restore_warm_lines(base, candidate).crop(crop)))
        save(panel_sheet(panels, f"A1–A8 · ảnh ghép trên P2 {key} · crop 1:1 CSS px", 4), f"{key}-skills-v1.webp")
        skill_cases[key] = {"capture": relative, "zoom": zoom, "player": origins[key], "crop": crop}

    phases = ("a5-fissure", "a5-tongue", "a5-split", "a5-smoke",
              "a6-wind-0", "a6-wind-1", "a6-wind-2", "a6-wind-3")
    base = screenshot(VIEWPORTS["M390"][0])
    anchor = (252, 450)
    phase_crop = (186, 359, 342, 494)
    panels = []
    for frame in phases:
        candidate = base.copy()
        atlas.stamp(candidate, frame, anchor, reference_zoom, 0.85)
        panels.append((frame, candidate.crop(phase_crop)))
    save(panel_sheet(panels, "A5 và A6 · từng pha cùng điểm neo · crop 1:1 CSS px", 4), "phase-compare-v1.webp")
    return {"cases": skill_cases, "M390SkillStamps": skills,
            "M390PhaseCrop": phase_crop, "M390PhaseAnchor": anchor}


def corner_check(atlas):
    trace = json.loads((EVIDENCE / "DR-P2-CODE-09/trace.json").read_text(encoding="utf-8"))
    cases = {}
    for key in ("M390", "D1440"):
        zoom = VIEWPORTS[key][1]
        panels = []
        cases[key] = []
        for index, item in enumerate(trace["corners"][key], 1):
            relative = f"DR-P2-CODE-09/{key}-corner-{index}.webp"
            base = screenshot(relative)
            w, h = base.size
            x, y = item["point"]
            dx = 1 if x < w / 2 else -1
            dy = 1 if y < h / 2 else -1
            fire = (x + round(dx * 55 * zoom), y + round(dy * 47 * zoom * Q))
            wind = (x + round(dx * 95 * zoom), y + round(dy * 72 * zoom * Q))
            crop = (0 if dx == 1 else w - 320, 0 if dy == 1 else h - 218)
            window = (*crop, crop[0] + 320, crop[1] + 218)
            result = mix(atlas, base, zoom, fire, wind)
            corner = f"{'trên' if dy == 1 else 'dưới'} {'trái' if dx == 1 else 'phải'}"
            panels.extend(((f"{corner} · baseline", base.crop(window)), (f"{corner} · ghép", result.crop(window))))
            cases[key].append({"capture": relative, "player": [x, y],
                               "zoom": zoom, "fire": fire, "wind": wind, "crop": window})
        save(panel_sheet(panels, f"{key} · bốn góc P2 · ảnh ghép ở 1:1 CSS px", 4), f"{key}-corners-v1.webp")
    return cases


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    atlas = Atlas()
    report = {"kind": "static-composite", "projection": Q, "viewports": viewport_check(atlas),
              "skills": skill_check(atlas), "corners": corner_check(atlas)}
    (OUTPUT / "composites-v1.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

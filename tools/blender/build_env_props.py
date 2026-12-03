r"""Build 14 handcrafted HD-2D Pixel-PBR 3D Dungeon Props in Blender 5.3.

Outputs (all in docs/hd2d-redesign/art/H-P7-PROPS/ during visual-gate review):
  - textures/props-atlas-{diffuse,normal,roughness,emissive}.png (512x512 crisp NearestFilter)
  - dungeon-props-kit.blend (editable Blender 5.3 source)
  - dungeon-props-kit.glb   (glTF 2.0 binary kit ready for Three.js InstancedMesh)
  - contact_sheet.png       (1920x1080 studio lineup of all 14 props + Player & Wall scale refs)
  - room_mockup.png         (1920x1080 full HD-2D room composition at exact 35deg FOV / 50deg pitch)

Run:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python tools/blender/build_env_props.py
"""

import json
import math
import os
import sys
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..', '..'))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from generate_props_atlas import generate_atlas

OUT_ROOT = os.path.join(REPO_ROOT, 'docs', 'hd2d-redesign', 'art', 'H-P7-PROPS')
TEX_DIR = os.path.join(OUT_ROOT, 'textures')
ENV_TEX_DIR = os.path.join(REPO_ROOT, 'public', 'assets', 'hd2d', 'env')
ACTOR_DIR = os.path.join(REPO_ROOT, 'public', 'assets', 'hd2d', 'actors')

# 4x4 Trim-sheet tile coordinates (col 0..3, row 0..3 bottom->top)
T_ASHLAR = (0, 0)
T_FLUTED = (1, 0)
T_RUNE_SLAB = (2, 0)
T_RUBBLE = (3, 0)
T_SARC_LID = (0, 1)
T_IRON = (1, 1)
T_BANNER = (2, 1)
T_MOSAIC = (3, 1)
T_CRATE = (0, 2)
T_BARREL = (1, 2)
T_URN = (2, 2)
T_WAX = (3, 2)
T_CYAN = (0, 3)
T_FIRE = (1, 3)
T_STEEL = (2, 3)
T_VOID = (3, 3)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_tile_uvs(faces, uv_layer, tile, box_scale=0.55):
    """Assign crisp box-projected UVs tightly clamped inside 1 tile of the 4x4 trim sheet."""
    col, row = tile
    pad = 0.004  # ~2px margin to prevent any edge bleed
    u0 = col * 0.25 + pad
    v0 = row * 0.25 + pad
    span = 0.25 - pad * 2.0

    for f in faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        # Compute local planar bounds so each face fills nicely without stretching wildly
        coords = []
        for loop in f.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x, co.y
            elif ax >= ay:
                u, v = co.y, co.z
            else:
                u, v = co.x, co.z
            coords.append((u, v))
        us = [c[0] for c in coords]
        vs = [c[1] for c in coords]
        umin, umax = min(us), max(us)
        vmin, vmax = min(vs), max(vs)
        du = max(umax - umin, 1e-4)
        dv = max(vmax - vmin, 1e-4)
        for loop, (u, v) in zip(f.loops, coords):
            nu = (u - umin) / du
            nv = (v - vmin) / dv
            # Optionally fit proportional inside [0,1]
            if box_scale > 0 and du < 4.0 and dv < 4.0:
                nu = min(max(nu, 0.0), 1.0)
                nv = min(max(nv, 0.0), 1.0)
            loop[uv_layer].uv = (u0 + nu * span, v0 + nv * span)


def add_box(bm, uv_layer, center, size, tile, rot=(0.0, 0.0, 0.0), bevel=0.04, taper_top=1.0):
    """Add a beveled, optionally tapered box with crisp tile UVs."""
    sx, sy, sz = size
    verts_before = set(bm.verts)
    faces_before = set(bm.faces)
    res = bmesh.ops.create_cube(bm, size=1.0)
    verts = res['verts']
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
        if taper_top != 1.0 and v.co.z > 0:
            v.co.x *= taper_top
            v.co.y *= taper_top

    edges = list({e for v in verts for e in v.link_edges})
    if bevel > 0.0:
        b = min(bevel, sx * 0.22, sy * 0.22, sz * 0.22)
        bmesh.ops.bevel(bm, geom=edges, offset=b, segments=1, affect='EDGES', clamp_overlap=True)
    all_verts = [v for v in bm.verts if v not in verts_before]
    part_faces = [f for f in bm.faces if f not in faces_before]

    # Map UVs in local space BEFORE rotating/translating
    for f in part_faces:
        f.normal_update()
    set_tile_uvs(part_faces, uv_layer, tile)

    mat = Matrix.Translation(Vector(center)) @ Euler(rot, 'XYZ').to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=mat, verts=all_verts)
    return all_verts


def add_prism(bm, uv_layer, center, r_bot, r_top, height, segs, tile,
              rot=(0.0, 0.0, 0.0), bevel=0.025, slant_top=0.0, jag=0.0):
    """Add a beveled polygonal column/cylinder with optional diagonal fracture slant."""
    verts_before = set(bm.verts)
    faces_before = set(bm.faces)
    res = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r_bot,
        radius2=r_top,
        depth=height,
    )
    verts = res['verts']
    if slant_top != 0.0 or jag != 0.0:
        for i, v in enumerate(verts):
            if v.co.z > 0:
                ang = math.atan2(v.co.y, v.co.x)
                v.co.z += (v.co.x / max(r_top, 0.1)) * slant_top
                if jag != 0.0:
                    v.co.z += math.sin(ang * 3.0 + 0.7) * jag

    edges = list({e for v in verts for e in v.link_edges})
    if bevel > 0.0:
        b = min(bevel, r_bot * 0.25, r_top * 0.25, height * 0.2)
        bmesh.ops.bevel(bm, geom=edges, offset=b, segments=1, affect='EDGES', clamp_overlap=True)
    all_verts = [v for v in bm.verts if v not in verts_before]
    part_faces = [f for f in bm.faces if f not in faces_before]

    for f in part_faces:
        f.normal_update()
    set_tile_uvs(part_faces, uv_layer, tile)

    mat = Matrix.Translation(Vector(center)) @ Euler(rot, 'XYZ').to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=mat, verts=all_verts)
    return all_verts


def add_lathe(bm, uv_layer, center, profile_rz, segs, tile, rot=(0.0, 0.0, 0.0), cap_top=True):
    """Build a revolved 3D silhouette (urns, brazier bowls, barrels, chalices) with clean UVs."""
    col, row = tile
    pad = 0.005
    u0 = col * 0.25 + pad
    v0 = row * 0.25 + pad
    span = 0.25 - pad * 2.0

    rings = []
    for r, z in profile_rz:
        ring = []
        for s in range(segs):
            a = (2.0 * math.pi * s) / segs
            v = bm.verts.new((math.cos(a) * r, math.sin(a) * r, z))
            ring.append(v)
        rings.append(ring)

    faces = []
    n_rings = len(rings)
    for ri in range(n_rings - 1):
        v_lo = ri / float(n_rings - 1)
        v_hi = (ri + 1) / float(n_rings - 1)
        r0 = rings[ri]
        r1 = rings[ri + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            try:
                f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
                u_a = s / float(segs)
                u_b = (s + 1) / float(segs)
                uvs = [(u_a, v_lo), (u_b, v_lo), (u_b, v_hi), (u_a, v_hi)]
                for loop, (lu, lv) in zip(f.loops, uvs):
                    loop[uv_layer].uv = (u0 + lu * span, v0 + lv * span)
                faces.append(f)
            except ValueError:
                pass

    # Bottom cap
    try:
        fb = bm.faces.new(list(reversed(rings[0])))
        for loop in fb.loops:
            loop[uv_layer].uv = (u0 + 0.5 * span, v0 + 0.1 * span)
        faces.append(fb)
    except ValueError:
        pass

    if cap_top:
        try:
            ft = bm.faces.new(rings[-1])
            for loop in ft.loops:
                loop[uv_layer].uv = (u0 + 0.5 * span, v0 + 0.9 * span)
            faces.append(ft)
        except ValueError:
            pass

    all_verts = [v for ring in rings for v in ring]
    mat = Matrix.Translation(Vector(center)) @ Euler(rot, 'XYZ').to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=mat, verts=all_verts)
    return all_verts


def add_crystal(bm, uv_layer, center, r, h, tile, rot=(0.0, 0.0, 0.0)):
    """Faceted double-ended occult crystal shard."""
    segs = 6
    top = bm.verts.new((0.0, 0.0, h * 0.5))
    bot = bm.verts.new((0.0, 0.0, -h * 0.5))
    mid_hi = []
    mid_lo = []
    for s in range(segs):
        a = (2.0 * math.pi * s) / segs
        mid_hi.append(bm.verts.new((math.cos(a) * r * 0.85, math.sin(a) * r * 0.85, h * 0.18)))
        mid_lo.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, -h * 0.14)))
    faces = []
    for s in range(segs):
        sn = (s + 1) % segs
        faces.append(bm.faces.new((mid_hi[s], mid_hi[sn], top)))
        faces.append(bm.faces.new((mid_lo[s], mid_lo[sn], mid_hi[sn], mid_hi[s])))
        faces.append(bm.faces.new((bot, mid_lo[sn], mid_lo[s])))
    for f in faces:
        f.normal_update()
    set_tile_uvs(faces, uv_layer, tile)
    all_verts = [top, bot] + mid_hi + mid_lo
    mat = Matrix.Translation(Vector(center)) @ Euler(rot, 'XYZ').to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=mat, verts=all_verts)
    return all_verts


def add_chain_line(bm, uv_layer, p0, p1, links, sag=0.14, tile=T_IRON):
    """Create a hanging iron chain with alternating rotated box links."""
    v0 = Vector(p0)
    v1 = Vector(p1)
    for i in range(links):
        t = (i + 0.5) / float(links)
        pos = v0.lerp(v1, t)
        pos.z -= math.sin(t * math.pi) * sag
        tangent = (v1 - v0).normalized()
        yaw = math.atan2(tangent.y, tangent.x)
        pitch = -math.asin(max(-1.0, min(1.0, tangent.z)))
        roll = (math.pi * 0.5) if (i % 2 == 1) else 0.0
        seg_len = (v1 - v0).length / float(links) * 1.15
        add_box(bm, uv_layer, pos, (seg_len, 0.09, 0.05), tile, rot=(roll, pitch, yaw), bevel=0.01)


def add_flame_cluster(bm, uv_layer, center, scale=1.0):
    """Charred glowing coal bed + sharp faceted upward pixel flame tongues."""
    cx, cy, cz = center
    # Charred obsidian coal chunks glowing at base
    coals = [
        (-0.16, 0.08, 0.04, 0.22),
        (0.15, -0.06, 0.04, 0.20),
        (0.02, 0.14, 0.05, 0.18),
        (-0.04, -0.15, 0.04, 0.19),
    ]
    for ox, oy, oz, sz in coals:
        add_box(bm, uv_layer, (cx + ox * scale, cy + oy * scale, cz + oz * scale),
                (sz * scale, sz * scale, sz * 0.65 * scale), T_RUBBLE, rot=(0.2, -0.2, ox * 4), bevel=0.02)
    # Glowing molten ember core
    add_prism(bm, uv_layer, (cx, cy, cz + 0.08 * scale), 0.26 * scale, 0.18 * scale, 0.14 * scale, 6, T_FIRE, bevel=0.015)
    # Razor-sharp asymmetrical vertical flame tongues (no bulbous cone!)
    tongues = [
        (0.0, 0.0, 0.42, 0.11, 0.72, (0.04, -0.06, 0.3)),
        (-0.14, 0.06, 0.28, 0.08, 0.46, (0.22, 0.18, 1.1)),
        (0.15, -0.05, 0.30, 0.08, 0.50, (-0.18, -0.22, 2.3)),
        (0.06, 0.14, 0.25, 0.07, 0.38, (-0.22, 0.14, 3.8)),
        (-0.09, -0.14, 0.24, 0.07, 0.36, (0.20, -0.18, 5.1)),
    ]
    for ox, oy, oz, r, h, rot in tongues:
        add_crystal(bm, uv_layer, (cx + ox * scale, cy + oy * scale, cz + oz * scale), r * scale, h * scale, T_FIRE, rot=rot)


def add_candle(bm, uv_layer, pos, h=0.45, r=0.065):
    x, y, z = pos
    add_prism(bm, uv_layer, (x, y, z + h * 0.5), r, r * 0.92, h, 8, T_WAX, bevel=0.01)
    add_crystal(bm, uv_layer, (x, y, z + h + 0.09), r * 0.65, 0.18, T_FIRE)


# ==============================================================================
# 14 HANDCRAFTED MODULAR DUNGEON PROPS
# ==============================================================================

def build_pillar_intact(bm, uv):
    """1. Monumental Carved Obsidian Pillar (2x2 footprint, 4.4u tall)."""
    # 2-tier stepped plinth
    add_box(bm, uv, (0, 0, 0.18), (1.92, 1.92, 0.36), T_ASHLAR, bevel=0.05)
    add_box(bm, uv, (0, 0, 0.56), (1.56, 1.56, 0.42), T_RUNE_SLAB, bevel=0.05, taper_top=0.92)
    # Bronze collar base ring
    add_prism(bm, uv, (0, 0, 0.86), 0.72, 0.66, 0.20, 8, T_IRON, bevel=0.03)
    # Tall fluted octagonal shaft
    add_prism(bm, uv, (0, 0, 2.26), 0.60, 0.55, 2.66, 8, T_FLUTED, bevel=0.03)
    # Mid-shaft iron band + cyan rune collar
    add_prism(bm, uv, (0, 0, 2.15), 0.65, 0.65, 0.22, 8, T_IRON, bevel=0.025)
    add_prism(bm, uv, (0, 0, 2.15), 0.67, 0.67, 0.07, 8, T_CYAN, bevel=0.01)
    # Stepped corbel capital
    add_prism(bm, uv, (0, 0, 3.68), 0.58, 0.78, 0.28, 8, T_IRON, bevel=0.03)
    add_box(bm, uv, (0, 0, 3.98), (1.54, 1.54, 0.34), T_RUNE_SLAB, bevel=0.05)
    add_box(bm, uv, (0, 0, 4.26), (1.76, 1.76, 0.24), T_ASHLAR, bevel=0.04)


def build_pillar_broken(bm, uv):
    """2. Shattered Pillar + Fallen Column Drum + Rubble (2x2 footprint, 2.5u tall)."""
    # Heavy plinth + fractured pedestal
    add_box(bm, uv, (-0.10, 0.0, 0.18), (1.88, 1.88, 0.36), T_ASHLAR, bevel=0.05)
    add_box(bm, uv, (-0.10, 0.0, 0.55), (1.52, 1.52, 0.40), T_RUNE_SLAB, bevel=0.05, taper_top=0.92)
    add_prism(bm, uv, (-0.10, 0.0, 0.84), 0.70, 0.64, 0.18, 8, T_IRON, bevel=0.025)
    # Jagged diagonally fractured column stump
    add_prism(bm, uv, (-0.10, 0.0, 1.58), 0.58, 0.56, 1.38, 8, T_FLUTED, bevel=0.03, slant_top=0.42, jag=0.12)
    # Fallen column drum resting diagonally beside the base
    add_prism(bm, uv, (0.95, -0.55, 0.48), 0.52, 0.50, 1.32, 8, T_FLUTED, rot=(1.42, 0.18, 0.65), bevel=0.03, slant_top=0.16)
    add_prism(bm, uv, (0.95, -0.55, 0.48), 0.55, 0.55, 0.18, 8, T_IRON, rot=(1.42, 0.18, 0.65), bevel=0.02)
    # Scattered angular stone rubble chunks around the fracture
    chunks = [
        ((0.68, 0.58, 0.18), (0.48, 0.42, 0.34), (0.14, -0.22, 0.5)),
        ((-0.85, -0.78, 0.16), (0.44, 0.36, 0.28), (-0.18, 0.15, 1.1)),
        ((0.25, -0.95, 0.14), (0.38, 0.32, 0.24), (0.12, 0.25, 2.2)),
        ((-0.92, 0.66, 0.13), (0.34, 0.30, 0.22), (0.20, -0.10, 0.8)),
    ]
    for pos, sz, rot in chunks:
        add_box(bm, uv, pos, sz, T_RUBBLE, rot=rot, bevel=0.04, taper_top=0.78)


def build_occult_altar(bm, uv):
    """3. Grand Stepped Occult Shrine Altar (4x3 footprint, 2.55u tall)."""
    # 2-tier broad stepped stone dais
    add_box(bm, uv, (0, 0, 0.14), (3.70, 2.72, 0.28), T_ASHLAR, bevel=0.05)
    add_box(bm, uv, (0, 0, 0.38), (3.12, 2.18, 0.24), T_MOSAIC, bevel=0.04)
    # Front ritual steps
    add_box(bm, uv, (0, -1.38, 0.10), (1.45, 0.42, 0.20), T_ASHLAR, bevel=0.03)
    # Heavy carved sacrificial altar pedestal
    add_box(bm, uv, (0, 0.05, 0.86), (2.25, 1.28, 0.76), T_RUNE_SLAB, bevel=0.05, taper_top=0.90)
    # Overhanging chamfered altar slab
    add_box(bm, uv, (0, 0.05, 1.32), (2.56, 1.54, 0.24), T_ASHLAR, bevel=0.05)
    # Carved obsidian rune inset plaque on altar top (crisp detail, not blown-out white!)
    add_box(bm, uv, (0, 0.05, 1.47), (1.46, 0.92, 0.08), T_RUNE_SLAB, bevel=0.02)
    # Thin cyan energy inlay bars flanking the rune slab
    add_box(bm, uv, (-0.82, 0.05, 1.46), (0.07, 0.86, 0.06), T_CYAN, bevel=0.01)
    add_box(bm, uv, (0.82, 0.05, 1.46), (0.07, 0.86, 0.06), T_CYAN, bevel=0.01)
    # Rear dark obsidian reredos monolith + floating crystal core
    add_box(bm, uv, (-0.72, 0.62, 1.72), (0.48, 0.36, 1.68), T_ASHLAR, rot=(0, -0.08, 0), bevel=0.04, taper_top=0.72)
    add_box(bm, uv, (0.72, 0.62, 1.72), (0.48, 0.36, 1.68), T_ASHLAR, rot=(0, 0.08, 0), bevel=0.04, taper_top=0.72)
    add_crystal(bm, uv, (0.0, 0.46, 2.12), 0.26, 0.88, T_CYAN, rot=(0.06, 0.0, 0.4))
    # 4 corner ritual candle pillars on the dais
    for cx, cy in [(-1.32, -0.82), (1.32, -0.82), (-1.32, 0.82), (1.32, 0.82)]:
        add_prism(bm, uv, (cx, cy, 0.72), 0.18, 0.15, 0.48, 6, T_IRON, bevel=0.02)
        add_candle(bm, uv, (cx, cy, 0.96), h=0.38, r=0.065)
        add_candle(bm, uv, (cx + 0.08, cy - 0.06, 0.96), h=0.25, r=0.05)


def build_sarcophagus(bm, uv):
    """4. Carved Stone Crypt Sarcophagus with Askew Cracked Lid (3x2 footprint, 1.55u tall)."""
    # Stepped crypt plinth
    add_box(bm, uv, (0, 0, 0.14), (2.78, 1.76, 0.28), T_ASHLAR, bevel=0.05)
    # Tapered stone coffin casket
    add_box(bm, uv, (0, 0, 0.68), (2.36, 1.32, 0.82), T_RUNE_SLAB, bevel=0.05, taper_top=1.06)
    # Dark hollow interior recess revealed under the shifted lid
    add_box(bm, uv, (0, 0, 1.04), (2.06, 1.04, 0.16), T_VOID, bevel=0.01)
    add_box(bm, uv, (0.35, -0.12, 1.08), (0.95, 0.32, 0.05), T_CYAN, bevel=0.01)
    # Heavy relief-carved lid slid slightly askew (storytelling!)
    add_box(bm, uv, (-0.12, 0.10, 1.24), (2.52, 1.44, 0.26), T_SARC_LID, rot=(0.0, 0.0, 0.08), bevel=0.05, taper_top=0.90)
    add_box(bm, uv, (-0.12, 0.10, 1.42), (2.04, 0.98, 0.16), T_SARC_LID, rot=(0.0, 0.0, 0.08), bevel=0.04, taper_top=0.84)
    # Bronze side carrying rings & corner brackets
    for sx in (-0.82, 0.82):
        for sy in (-0.68, 0.68):
            add_box(bm, uv, (sx, sy, 0.72), (0.24, 0.10, 0.24), T_IRON, bevel=0.02)
    # Small wax candles left on the corner of the plinth
    add_candle(bm, uv, (-1.18, -0.68, 0.28), h=0.36, r=0.06)
    add_candle(bm, uv, (-1.04, -0.74, 0.28), h=0.24, r=0.05)


def build_low_barricade(bm, uv):
    """5. Ruined Tactical Cover Wall with Iron Spikes & Chains (3x1 footprint, 1.70u tall)."""
    # Stepped foundation curb
    add_box(bm, uv, (0, 0, 0.15), (2.94, 1.06, 0.30), T_ASHLAR, bevel=0.04)
    # 3 staggered broken masonry blocks (varying heights for jagged ruin silhouette)
    add_box(bm, uv, (-0.96, 0, 0.74), (0.94, 0.82, 0.96), T_ASHLAR, rot=(0, -0.03, 0.02), bevel=0.05)
    add_box(bm, uv, (0.0, 0.02, 0.88), (1.02, 0.86, 1.24), T_RUNE_SLAB, bevel=0.05)
    add_box(bm, uv, (0.98, -0.02, 0.66), (0.90, 0.80, 0.80), T_RUBBLE, rot=(0.04, 0.06, -0.03), bevel=0.05)
    # Coping cap on center & left blocks
    add_box(bm, uv, (0.0, 0.02, 1.54), (1.14, 0.96, 0.18), T_ASHLAR, bevel=0.04)
    # Forged iron defensive stakes + diagonal timber brace
    for sx, sz in [(-1.12, 1.38), (-0.74, 1.34), (0.78, 1.20), (1.14, 1.16)]:
        add_prism(bm, uv, (sx, -0.18, sz), 0.075, 0.015, 0.68, 6, T_STEEL, rot=(0.32, 0, 0), bevel=0.01)
    add_box(bm, uv, (0.42, 0.42, 0.68), (0.16, 0.16, 1.28), T_CRATE, rot=(-0.58, 0.0, 0.1), bevel=0.02)
    add_chain_line(bm, uv, (-1.05, -0.35, 1.18), (0.95, -0.35, 1.05), links=9, sag=0.22)


def build_supply_cluster(bm, uv):
    """6. Garrison Supply Cluster: Crates + Barrels + Weapon Rack (2x2 footprint, 1.95u tall)."""
    # Main heavy iron-bound crate
    add_box(bm, uv, (-0.42, 0.25, 0.50), (0.98, 0.98, 1.00), T_CRATE, rot=(0, 0, 0.12), bevel=0.04)
    # Second medium crate angled beside it
    add_box(bm, uv, (0.52, 0.36, 0.40), (0.82, 0.82, 0.80), T_CRATE, rot=(0, 0, -0.26), bevel=0.04)
    # Smaller crate stacked askew on top
    add_box(bm, uv, (-0.34, 0.28, 1.32), (0.68, 0.68, 0.66), T_CRATE, rot=(0, 0, 0.52), bevel=0.035)
    # 2 bulging banded dungeon barrels in front
    barrel_prof = [(0.30, 0.0), (0.37, 0.22), (0.39, 0.46), (0.37, 0.70), (0.30, 0.92)]
    add_lathe(bm, uv, (-0.48, -0.58, 0.0), barrel_prof, 10, T_BARREL)
    add_lathe(bm, uv, (0.34, -0.52, 0.0), [(r * 0.92, z * 0.88) for r, z in barrel_prof], 10, T_BARREL, rot=(0.06, -0.04, 0.4))
    # Iron weapon rack standing behind crates with 2 forged blades
    add_box(bm, uv, (0.48, 0.82, 0.88), (0.10, 0.10, 1.72), T_IRON, bevel=0.015)
    add_box(bm, uv, (-0.18, 0.86, 0.88), (0.10, 0.10, 1.72), T_IRON, bevel=0.015)
    add_box(bm, uv, (0.15, 0.84, 1.38), (0.82, 0.12, 0.10), T_IRON, bevel=0.015)
    add_box(bm, uv, (0.15, 0.84, 0.42), (0.82, 0.12, 0.10), T_IRON, bevel=0.015)
    # 2 tall dungeon halberds / greatswords leaning in rack
    for wx, tilt in [(0.02, 0.08), (0.30, -0.07)]:
        add_prism(bm, uv, (wx, 0.78, 1.02), 0.035, 0.035, 1.85, 6, T_CRATE, rot=(0.08, tilt, 0), bevel=0.005)
        add_box(bm, uv, (wx + tilt * 0.5, 0.72, 1.78), (0.18, 0.05, 0.52), T_STEEL, rot=(0.08, tilt, 0), bevel=0.012, taper_top=0.25)


def build_ruined_archway(bm, uv):
    """7. Monumental Ruined Archway framing corridor entries (5x2 span, 3u open center, 4.7u tall)."""
    for side in (-1.0, 1.0):
        px = side * 2.05
        # Massive pier plinth & stepped masonry column
        add_box(bm, uv, (px, 0, 0.22), (1.36, 1.64, 0.44), T_ASHLAR, bevel=0.05)
        add_box(bm, uv, (px, 0, 1.85), (1.06, 1.28, 2.86), T_ASHLAR, bevel=0.05)
        # Inner rune frieze panel facing the archway opening
        add_box(bm, uv, (px - side * 0.52, 0, 1.85), (0.14, 0.88, 2.20), T_RUNE_SLAB, bevel=0.02)
        # Iron collar & corbel springer blocks curving inward
        add_box(bm, uv, (px, 0, 3.38), (1.28, 1.48, 0.28), T_IRON, bevel=0.04)
        add_box(bm, uv, (px - side * 0.32, 0, 3.82), (1.18, 1.24, 0.68), T_ASHLAR, rot=(0, side * 0.26, 0), bevel=0.05)
        # Broken jagged arch voussoirs (left higher than right for ruined drama!)
        arch_len = 1.28 if side < 0 else 0.96
        add_box(bm, uv, (px - side * (0.82 if side < 0 else 0.66), 0, 4.26 if side < 0 else 4.14),
                (arch_len, 1.08, 0.54), T_RUBBLE, rot=(0, side * 0.54, 0), bevel=0.05)
        # Glowing cyan rune keystone inlay on front face
        add_box(bm, uv, (px, -0.66, 2.55), (0.34, 0.12, 0.68), T_CYAN, bevel=0.02)
    # Hanging broken chains from the fractured arch tips
    add_chain_line(bm, uv, (-0.85, 0.0, 4.05), (-0.78, 0.0, 2.75), links=7, sag=0.0)
    add_chain_line(bm, uv, (1.12, 0.0, 3.85), (1.18, 0.0, 2.95), links=5, sag=0.0)


def build_wall_buttress(bm, uv):
    """8. Architectural Wall Pilaster / Buttress (wall-flush, 1.6 x 1.1 x 3.55u tall)."""
    # Anchored against North wall (+Y is wall back, -Y protrudes into room)
    add_box(bm, uv, (0, 0.0, 0.24), (1.56, 1.04, 0.48), T_ASHLAR, bevel=0.05)
    add_box(bm, uv, (0, 0.08, 1.72), (1.18, 0.86, 2.56), T_FLUTED, bevel=0.05, taper_top=0.86)
    # Vertical recessed rune strip on front face
    add_box(bm, uv, (0, -0.34, 1.78), (0.34, 0.12, 1.88), T_RUNE_SLAB, bevel=0.02)
    # Heavy iron collar & stepped top corbel capping at wall height
    add_box(bm, uv, (0, 0.06, 3.08), (1.36, 0.98, 0.26), T_IRON, bevel=0.04)
    add_box(bm, uv, (0, 0.04, 3.36), (1.52, 1.08, 0.34), T_ASHLAR, bevel=0.04)
    # Mounted iron wall sconce with glowing ember on the front!
    add_box(bm, uv, (0, -0.48, 2.25), (0.20, 0.36, 0.16), T_IRON, bevel=0.02)
    add_prism(bm, uv, (0, -0.62, 2.40), 0.12, 0.22, 0.24, 6, T_IRON, bevel=0.02)
    add_flame_cluster(bm, uv, (0, -0.62, 2.52), scale=0.52)


def build_occult_banner(bm, uv):
    """9. Hanging Tattered Occult Wall Banner (wall-flush, 1.25 x 0.45 x 3.15u tall)."""
    # Wall iron mounting brackets & spear-tipped crossbar
    add_box(bm, uv, (-0.54, 0.04, 2.86), (0.14, 0.34, 0.14), T_IRON, bevel=0.02)
    add_box(bm, uv, (0.54, 0.04, 2.86), (0.14, 0.34, 0.14), T_IRON, bevel=0.02)
    add_prism(bm, uv, (0, -0.10, 2.86), 0.055, 0.055, 1.56, 8, T_IRON, rot=(0, math.pi * 0.5, 0), bevel=0.01)
    # Spearhead finials at both ends
    for sx in (-0.84, 0.84):
        add_crystal(bm, uv, (sx, -0.10, 2.86), 0.09, 0.26, T_STEEL, rot=(0, math.pi * 0.5, 0))
    # Forked hanging tattered cloth banner (3 layered draped sections + forked tails)
    add_box(bm, uv, (0, -0.12, 2.38), (1.12, 0.07, 0.92), T_BANNER, rot=(0.04, 0, 0), bevel=0.015)
    add_box(bm, uv, (0, -0.15, 1.56), (1.08, 0.07, 0.82), T_BANNER, rot=(-0.03, 0, 0), bevel=0.015)
    # Forked tattered lower tails
    add_box(bm, uv, (-0.30, -0.13, 0.88), (0.44, 0.06, 0.72), T_BANNER, rot=(0.05, 0, 0.04), bevel=0.01, taper_top=1.15)
    add_box(bm, uv, (0.30, -0.14, 0.94), (0.44, 0.06, 0.58), T_BANNER, rot=(-0.04, 0, -0.05), bevel=0.01, taper_top=1.15)


def build_rune_obelisk(bm, uv):
    """10. Fractured Levitating-Core Occult Obelisk (1.6 x 1.6 x 3.95u tall)."""
    # Stepped octagonal rune base
    add_prism(bm, uv, (0, 0, 0.16), 0.92, 0.86, 0.32, 8, T_ASHLAR, bevel=0.04)
    add_prism(bm, uv, (0, 0, 0.46), 0.72, 0.62, 0.30, 8, T_MOSAIC, bevel=0.035)
    # Lower jagged monolith shaft
    add_box(bm, uv, (0, 0, 1.24), (0.86, 0.86, 1.32), T_RUNE_SLAB, bevel=0.05, taper_top=0.80)
    # Iron containment prongs gripping the levitating cyan crystal core
    for ang in [0.0, math.pi * 0.5, math.pi, math.pi * 1.5]:
        cx = math.cos(ang) * 0.38
        cy = math.sin(ang) * 0.38
        add_box(bm, uv, (cx, cy, 2.22), (0.14, 0.14, 0.78), T_IRON, rot=(0, 0, ang), bevel=0.02)
    add_crystal(bm, uv, (0, 0, 2.28), 0.30, 0.96, T_CYAN, rot=(0.0, 0.0, 0.4))
    # Floating upper fractured obelisk spire tip
    add_box(bm, uv, (0, 0, 3.22), (0.64, 0.64, 0.96), T_RUNE_SLAB, rot=(0.03, -0.02, 0.04), bevel=0.04, taper_top=0.42)
    add_prism(bm, uv, (0, 0, 3.82), 0.24, 0.02, 0.36, 4, T_ASHLAR, rot=(0.03, -0.02, math.pi * 0.25 + 0.04), bevel=0.01)


def build_standing_brazier(bm, uv):
    """11. Heavy Iron & Obsidian Standing Brazier (1.3 x 1.3 x 2.45u tall)."""
    # Stepped octagonal stone base
    add_prism(bm, uv, (0, 0, 0.15), 0.68, 0.60, 0.30, 8, T_ASHLAR, bevel=0.035)
    # 4 splayed forged-iron legs + central twisted shaft
    add_prism(bm, uv, (0, 0, 0.96), 0.22, 0.18, 1.38, 6, T_IRON, bevel=0.025)
    for ang in [math.pi * 0.25, math.pi * 0.75, math.pi * 1.25, math.pi * 1.75]:
        lx = math.cos(ang) * 0.36
        ly = math.sin(ang) * 0.36
        add_box(bm, uv, (lx, ly, 0.88), (0.14, 0.16, 1.36), T_IRON, rot=(0, 0.16, ang), bevel=0.02)
    # Ribbed octagonal forged-iron fire bowl
    bowl_prof = [(0.26, 0.0), (0.48, 0.12), (0.62, 0.34), (0.66, 0.48), (0.54, 0.48), (0.44, 0.24)]
    add_lathe(bm, uv, (0, 0, 1.52), bowl_prof, 8, T_IRON, cap_top=True)
    # Glowing coal bed & layered pixel fire flames
    add_flame_cluster(bm, uv, (0, 0, 1.94), scale=1.08)


def build_iron_cage_post(bm, uv):
    """12. Hanging Dungeon Gibbet & Iron Cage (1.5 x 1.5 x 3.65u tall)."""
    # Heavy stone anchor block
    add_box(bm, uv, (-0.36, 0, 0.24), (0.86, 0.86, 0.48), T_ASHLAR, bevel=0.04)
    # Vertical iron gibbet post + angled cross-arm + diagonal brace
    add_box(bm, uv, (-0.36, 0, 1.96), (0.20, 0.20, 3.12), T_IRON, bevel=0.025)
    add_box(bm, uv, (0.14, 0, 3.42), (1.32, 0.18, 0.18), T_IRON, bevel=0.02)
    add_box(bm, uv, (-0.06, 0, 3.06), (0.14, 0.14, 0.92), T_IRON, rot=(0, 0.76, 0), bevel=0.015)
    # Hanging chain down to tilted octagonal dungeon cage
    add_chain_line(bm, uv, (0.62, 0, 3.34), (0.62, 0, 2.52), links=5, sag=0.0)
    # Cage top & bottom iron rings + 6 vertical bars + faint cursed core inside
    cage_c = (0.62, 0, 1.78)
    cage_rot = (0.08, -0.09, 0.3)
    add_prism(bm, uv, (0.62, 0, 2.38), 0.44, 0.18, 0.24, 6, T_IRON, rot=cage_rot, bevel=0.02)
    add_prism(bm, uv, (0.62, 0, 1.18), 0.46, 0.46, 0.12, 6, T_IRON, rot=cage_rot, bevel=0.02)
    add_prism(bm, uv, (0.62, 0, 1.78), 0.47, 0.47, 0.08, 6, T_IRON, rot=cage_rot, bevel=0.015)
    for s in range(6):
        a = (2.0 * math.pi * s) / 6.0 + 0.3
        bx = 0.62 + math.cos(a) * 0.42
        by = math.sin(a) * 0.42
        add_box(bm, uv, (bx, by, 1.78), (0.065, 0.065, 1.18), T_IRON, rot=cage_rot, bevel=0.01)
    # Faint occult lantern/soul ember inside cage
    add_crystal(bm, uv, (0.62, 0, 1.56), 0.16, 0.36, T_CYAN, rot=(0.1, 0.2, 0.5))


def build_urn_cluster(bm, uv):
    """13. Funerary Urn Cluster: 4 Sculpted Ceramic Urns + Shards + Candle (1.55 x 1.45 x 1.18u)."""
    urn_tall = [(0.20, 0.0), (0.28, 0.22), (0.34, 0.52), (0.26, 0.80), (0.16, 0.96), (0.22, 1.08), (0.18, 1.14)]
    urn_squat = [(0.24, 0.0), (0.36, 0.24), (0.34, 0.50), (0.20, 0.66), (0.24, 0.76), (0.20, 0.80)]
    # Tall hero urn
    add_lathe(bm, uv, (-0.28, 0.20, 0.0), urn_tall, 10, T_URN)
    # Squat wide jar right next to it
    add_lathe(bm, uv, (0.34, 0.14, 0.0), urn_squat, 10, T_URN)
    # Medium slender urn tucked behind
    add_lathe(bm, uv, (0.08, 0.54, 0.0), [(r * 0.82, z * 0.86) for r, z in urn_tall], 10, T_URN)
    # 4th urn knocked over on its side in foreground
    add_lathe(bm, uv, (-0.12, -0.42, 0.24), [(r * 0.76, z * 0.76) for r, z in urn_squat], 10, T_URN, rot=(1.48, 0.1, 0.65))
    # Broken ceramic shards + small ritual candle
    add_box(bm, uv, (0.42, -0.36, 0.06), (0.24, 0.18, 0.08), T_URN, rot=(0.1, 0.2, 0.7), bevel=0.015)
    add_box(bm, uv, (-0.56, -0.28, 0.05), (0.18, 0.16, 0.07), T_URN, rot=(-0.1, 0.1, 1.8), bevel=0.015)
    add_candle(bm, uv, (0.16, -0.32, 0.0), h=0.34, r=0.06)


def build_rubble_cluster(bm, uv):
    """14. Sculpted Dungeon Rubble & Broken Masonry Cluster (1.9 x 1.7 x 0.88u)."""
    pieces = [
        # Large leaning broken masonry slab
        ((-0.26, 0.16, 0.34), (0.96, 0.68, 0.62), (0.18, -0.26, 0.35), T_ASHLAR),
        # Fractured dark basalt chunk beside it
        ((0.46, -0.14, 0.26), (0.76, 0.62, 0.48), (-0.16, 0.20, -0.45), T_RUBBLE),
        # Broken rune stone wedge
        ((0.06, 0.56, 0.22), (0.66, 0.48, 0.40), (0.22, 0.12, 1.15), T_RUNE_SLAB),
        # Medium foreground stones
        ((-0.56, -0.42, 0.16), (0.54, 0.44, 0.30), (0.12, 0.18, 0.85), T_RUBBLE),
        ((0.24, -0.58, 0.13), (0.44, 0.36, 0.24), (-0.18, -0.12, 2.1), T_ASHLAR),
        ((0.78, 0.38, 0.12), (0.38, 0.34, 0.22), (0.14, -0.24, 0.4), T_RUBBLE),
    ]
    for pos, sz, rot, tile in pieces:
        add_box(bm, uv, pos, sz, tile, rot=rot, bevel=0.045, taper_top=0.80)
    # Half-buried broken pillar drum segment
    add_prism(bm, uv, (-0.12, -0.22, 0.22), 0.30, 0.28, 0.68, 8, T_FLUTED, rot=(1.38, 0.24, 0.9), bevel=0.025)


PROP_SPECS = [
    # (name, builder, footprint_cells, category)
    ('pillar_intact', build_pillar_intact, (2, 2), 'macro'),
    ('pillar_broken', build_pillar_broken, (2, 2), 'macro'),
    ('occult_altar', build_occult_altar, (4, 3), 'macro'),
    ('sarcophagus', build_sarcophagus, (3, 2), 'macro'),
    ('low_barricade', build_low_barricade, (3, 1), 'macro'),
    ('supply_cluster', build_supply_cluster, (2, 2), 'macro'),
    ('ruined_archway', build_ruined_archway, (5, 2), 'macro'),
    ('wall_buttress', build_wall_buttress, (2, 1), 'wall'),
    ('occult_banner', build_occult_banner, (1, 1), 'wall'),
    ('rune_obelisk', build_rune_obelisk, (2, 2), 'wall'),
    ('standing_brazier', build_standing_brazier, (1, 1), 'wall'),
    ('iron_cage_post', build_iron_cage_post, (2, 2), 'wall'),
    ('urn_cluster', build_urn_cluster, (2, 2), 'clutter'),
    ('rubble_cluster', build_rubble_cluster, (2, 2), 'clutter'),
]


def create_pixel_pbr_material(name: str, tex_paths: dict) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Metallic'].default_value = 0.14
    bsdf.inputs['Emission Strength'].default_value = 1.45
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])

    def load_tex(key: str, srgb: bool):
        node = nt.nodes.new('ShaderNodeTexImage')
        img = bpy.data.images.load(tex_paths[key], check_existing=True)
        img.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
        node.image = img
        node.interpolation = 'Closest'  # NearestFilter crisp HD-2D Pixel Art!
        return node

    t_diff = load_tex('diffuse', True)
    t_rough = load_tex('roughness', False)
    t_norm = load_tex('normal', False)
    t_emis = load_tex('emissive', True)

    nt.links.new(t_diff.outputs['Color'], bsdf.inputs['Base Color'])
    nt.links.new(t_rough.outputs['Color'], bsdf.inputs['Roughness'])
    nt.links.new(t_emis.outputs['Color'], bsdf.inputs['Emission Color'])

    norm_map = nt.nodes.new('ShaderNodeNormalMap')
    norm_map.inputs['Strength'].default_value = 0.85
    nt.links.new(t_norm.outputs['Color'], norm_map.inputs['Color'])
    nt.links.new(norm_map.outputs['Normal'], bsdf.inputs['Normal'])

    return mat


def build_all_props(mat: bpy.types.Material) -> dict:
    props_col = bpy.data.collections.new('PropsKit')
    bpy.context.scene.collection.children.link(props_col)

    built = {}
    for name, fn, footprint, cat in PROP_SPECS:
        bm = bmesh.new()
        uv = bm.loops.layers.uv.new('UVMap')
        fn(bm, uv)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat)
        obj = bpy.data.objects.new(name, mesh)
        props_col.objects.link(obj)
        built[name] = obj
        print(f'  Built prop: {name:18s} | verts={len(mesh.vertices):4d} | faces={len(mesh.polygons):4d} | footprint={footprint}')
    return built


def export_kit(props: dict, blend_path: str, glb_path: str):
    """Save clean .blend and export all 14 props centered at origin inside dungeon-props-kit.glb."""
    for obj in props.values():
        obj.location = (0.0, 0.0, 0.0)
        obj.rotation_euler = (0.0, 0.0, 0.0)
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    bpy.ops.object.select_all(action='DESELECT')
    for obj in props.values():
        obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
    )
    print(f'Exported GLB ({os.path.getsize(glb_path) / 1024:.1f} KB): {glb_path}')


# ==============================================================================
# VISUAL-GATE RENDERING (Contact Sheet + Real HD-2D Room Mockup)
# ==============================================================================

def load_player_billboard(name: str, location, pitch_rad: float = math.radians(50.0)):
    """Create a 1:1 runtime-scale Player HD-2D billboard sprite cropped from player-hd2d.png."""
    meta_path = os.path.join(ACTOR_DIR, 'player-hd2d.json')
    png_path = os.path.join(ACTOR_DIR, 'player-hd2d.png')
    with open(meta_path, 'r', encoding='utf-8') as f:
        meta = json.load(f)

    # Find south idle frame
    frame_key = None
    for cand in ('player/south/idle', 'player/south/idle_0', 'player/south/walk_0'):
        if cand in meta['frames']:
            frame_key = cand
            break
    if not frame_key:
        frame_key = next(iter(meta['frames'].keys()))
    fr = meta['frames'][frame_key]['frame']
    img = bpy.data.images.load(png_path, check_existing=True)
    iw, ih = img.size

    # Runtime HD-2D scale is 24 PPU -> w/24, h/24 world units
    ppu = 24.0
    w_world = fr['w'] / ppu
    h_world = fr['h'] / ppu

    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    v0 = bm.verts.new((-w_world * 0.5, 0.0, 0.0))
    v1 = bm.verts.new((w_world * 0.5, 0.0, 0.0))
    v2 = bm.verts.new((w_world * 0.5, 0.0, h_world))
    v3 = bm.verts.new((-w_world * 0.5, 0.0, h_world))
    face = bm.faces.new((v0, v1, v2, v3))

    # JSON y=0 is top; Blender V=0 is bottom
    u0 = fr['x'] / float(iw)
    u1 = (fr['x'] + fr['w']) / float(iw)
    v_top = 1.0 - fr['y'] / float(ih)
    v_bot = 1.0 - (fr['y'] + fr['h']) / float(ih)
    for loop, uv_pt in zip(face.loops, [(u0, v_bot), (u1, v_bot), (u1, v_top), (u0, v_top)]):
        loop[uv].uv = uv_pt

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    mat = bpy.data.materials.new(name + '_Mat')
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Roughness'].default_value = 0.85
    bsdf.inputs['Emission Strength'].default_value = 0.32
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Closest'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Emission Color'])
    nt.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha'])
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    mesh.materials.append(mat)

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    # Tilt top toward +Y so billboard faces the 50deg downward camera cleanly (matches ThreeActorLayer!)
    obj.rotation_euler = (math.radians(-30.0), 0.0, 0.0)
    return obj


def make_env_material(name: str, prefix: str, uv_scale: float = 1.0, emis_strength: float = 0.25):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Metallic'].default_value = 0.04
    bsdf.inputs['Emission Strength'].default_value = emis_strength
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])

    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (uv_scale, uv_scale, 1.0)
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector'])

    def load(suffix: str, srgb: bool):
        p = os.path.join(ENV_TEX_DIR, f'{prefix}-{suffix}.png')
        node = nt.nodes.new('ShaderNodeTexImage')
        img = bpy.data.images.load(p, check_existing=True)
        img.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
        node.image = img
        node.interpolation = 'Closest'
        nt.links.new(mp.outputs['Vector'], node.inputs['Vector'])
        return node

    t_d = load('diffuse', True)
    t_r = load('roughness', False)
    t_n = load('normal', False)
    t_e = load('emissive', True)

    nt.links.new(t_d.outputs['Color'], bsdf.inputs['Base Color'])
    nt.links.new(t_r.outputs['Color'], bsdf.inputs['Roughness'])
    nt.links.new(t_e.outputs['Color'], bsdf.inputs['Emission Color'])
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nm.inputs['Strength'].default_value = 0.75
    nt.links.new(t_n.outputs['Color'], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    return mat


def configure_eevee(res_x=1920, res_y=1080):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = 0.25

    world = bpy.data.worlds.new('DungeonWorld')
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get('Background')
    if bg:
        bg.inputs['Color'].default_value = (0.022, 0.032, 0.062, 1.0)
        bg.inputs['Strength'].default_value = 0.9


def add_light(col, name, kind, loc, energy, color, rot=(0, 0, 0), radius=0.6):
    ld = bpy.data.lights.new(name, type=kind)
    ld.energy = energy
    ld.color = color
    if hasattr(ld, 'shadow_soft_size'):
        ld.shadow_soft_size = radius
    if kind == 'SUN':
        ld.angle = math.radians(6.0)
    obj = bpy.data.objects.new(name, ld)
    obj.location = loc
    obj.rotation_euler = rot
    col.objects.link(obj)
    return obj


def instance_prop(col, src_obj, loc, yaw_deg=0.0, scale=1.0):
    inst = bpy.data.objects.new(src_obj.name + '_inst', src_obj.data)
    inst.location = loc
    inst.rotation_euler = (0.0, 0.0, math.radians(yaw_deg))
    inst.scale = (scale, scale, scale)
    col.objects.link(inst)
    return inst


def render_contact_sheet(props: dict, out_path: str):
    """Render all 14 props in 2 tidy studio rows + Player & 3.2u Wall scale reference."""
    stage = bpy.data.collections.new('ContactSheetStage')
    bpy.context.scene.collection.children.link(stage)
    # Hide master objects during staging
    for obj in props.values():
        obj.hide_render = True

    floor_mat = make_env_material('StageFloorMat', 'floor', uv_scale=10.0, emis_strength=0.12)
    wall_mat = make_env_material('StageWallMat', 'wall', uv_scale=1.0, emis_strength=0.14)

    # Studio floor plane
    bpy.ops.mesh.primitive_plane_add(size=40.0, location=(0.0, 0.0, 0.0))
    fl = bpy.context.active_object
    fl.data.materials.append(floor_mat)
    stage.objects.link(fl)
    bpy.context.scene.collection.objects.unlink(fl)

    # Row 1 (back, Y = +3.6): 7 Macro Blocking Props
    row1 = [
        ('pillar_intact', -11.5),
        ('pillar_broken', -8.0),
        ('occult_altar', -3.6),
        ('sarcophagus', 1.4),
        ('low_barricade', 5.4),
        ('supply_cluster', 9.0),
        ('ruined_archway', 13.6),
    ]
    for name, x in row1:
        instance_prop(stage, props[name], (x, 3.6, 0.0), yaw_deg=-14.0 if name != 'ruined_archway' else 0.0)

    # Row 2 (front, Y = -2.4): 7 Wall/Mid/Cluster Props + Scale Refs (Player + 3.2u Wall block)
    row2 = [
        ('wall_buttress', -11.5),
        ('occult_banner', -8.4),
        ('rune_obelisk', -5.2),
        ('standing_brazier', -2.0),
        ('iron_cage_post', 1.2),
        ('urn_cluster', 4.6),
        ('rubble_cluster', 8.0),
    ]
    for name, x in row2:
        instance_prop(stage, props[name], (x, -2.4, 0.0), yaw_deg=-10.0)

    # Runtime scale references on far right of Row 2: Player HD-2D sprite + 3.2u Wall block
    player = load_player_billboard('ScaleRef_Player', (11.2, -2.4, 0.0))
    stage.objects.link(player)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(13.6, -2.2, 1.6))
    wref = bpy.context.active_object
    wref.scale = (2.0, 1.0, 3.2)
    wref.data.materials.append(wall_mat)
    stage.objects.link(wref)
    bpy.context.scene.collection.objects.unlink(wref)

    # Studio HD-2D lighting (key moonlight + cool fill + warm/cyan accents)
    add_light(stage, 'KeySun', 'SUN', (0, 0, 12), 2.8, (0.78, 0.88, 1.0), rot=(math.radians(42), math.radians(-18), math.radians(24)))
    add_light(stage, 'FillRim', 'AREA', (10, 12, 9), 420, (0.55, 0.80, 1.0), rot=(math.radians(-42), 0, math.radians(150)), radius=6.0)
    add_light(stage, 'WarmFill', 'POINT', (-2.0, -2.4, 3.2), 140, (1.0, 0.65, 0.30), radius=0.8)
    add_light(stage, 'CyanFill', 'POINT', (-4.2, 3.2, 3.4), 160, (0.35, 0.90, 1.0), radius=0.9)
    add_light(stage, 'RightFill', 'POINT', (11.5, 0.5, 4.5), 180, (0.85, 0.92, 1.0), radius=1.2)

    # Camera framed cleanly with full margin on all 14 props + Player + 3.2u Wall ref
    cam_data = bpy.data.cameras.new('ContactCam')
    cam_data.lens = 35.0
    cam_obj = bpy.data.objects.new('ContactCam', cam_data)
    cam_obj.location = (1.1, -28.0, 18.2)
    direction = Vector((1.1, 0.8, 1.4)) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    stage.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    bpy.context.scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print('Rendered Contact Sheet:', out_path)

    # Cleanup stage
    for obj in list(stage.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(stage)


def add_wall_segment(col, mat, x0, y0, x1, y1, height=3.2):
    """Add a world-UV wall block matching ThreeDungeonEnvironment (WALL_UV_SCALE = 0.25)."""
    cx = (x0 + x1) * 0.5
    cy = (y0 + y1) * 0.5
    sx = abs(x1 - x0)
    sy = abs(y1 - y0)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    res = bmesh.ops.create_cube(bm, size=1.0)
    for v in res['verts']:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z = (v.co.z + 0.5) * height
    for f in bm.faces:
        f.normal_update()
        ax, ay, az = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if az > 0.5:
                loop[uv].uv = (co.x * 0.25, co.y * 0.25)
            elif ax > ay:
                loop[uv].uv = (co.y * 0.25, co.z / height)
            else:
                loop[uv].uv = (co.x * 0.25, co.z / height)
    mesh = bpy.data.meshes.new('RoomWall')
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    obj = bpy.data.objects.new('RoomWall', mesh)
    obj.location = (cx, cy, 0.0)
    col.objects.link(obj)
    return obj


def render_room_mockup(props: dict, out_path: str):
    """Render a full composed 26x24 HD-2D Dungeon Room at EXACT game camera (FOV 35deg, pitch 50deg)."""
    stage = bpy.data.collections.new('RoomMockupStage')
    bpy.context.scene.collection.children.link(stage)
    for obj in props.values():
        obj.hide_render = True

    floor_mat = make_env_material('RoomFloorMat', 'floor', uv_scale=8.0, emis_strength=0.14)
    wall_mat = make_env_material('RoomWallMat', 'wall', uv_scale=1.0, emis_strength=0.18)

    # Room floor (32x32 world units -> matches FLOOR_UV_SCALE = 0.25 => 8 repeats!)
    bpy.ops.mesh.primitive_plane_add(size=32.0, location=(0.0, 0.0, 0.0))
    fl = bpy.context.active_object
    fl.data.materials.append(floor_mat)
    stage.objects.link(fl)
    bpy.context.scene.collection.objects.unlink(fl)

    # Room Walls (North wall with recessed bay alcove, West wall, East wall with corridor opening)
    # Main room interior: X in [-12, +12], Y in [-10, +10]; North recessed bay: X in [-5, +5], Y in [10, 14]
    add_wall_segment(stage, wall_mat, -13.0, 10.0, -5.0, 11.2)   # North-West wall
    add_wall_segment(stage, wall_mat, 5.0, 10.0, 13.0, 11.2)     # North-East wall
    add_wall_segment(stage, wall_mat, -6.2, 10.0, -5.0, 14.2)    # Bay Left wall
    add_wall_segment(stage, wall_mat, 5.0, 10.0, 6.2, 14.2)      # Bay Right wall
    add_wall_segment(stage, wall_mat, -6.2, 14.0, 6.2, 15.2)     # Bay Back North wall
    add_wall_segment(stage, wall_mat, -13.2, -11.0, -12.0, 11.2) # West wall
    add_wall_segment(stage, wall_mat, 12.0, 3.0, 13.2, 11.2)     # East wall north of corridor
    add_wall_segment(stage, wall_mat, 12.0, -11.0, 13.2, -3.0)   # East wall south of corridor

    # ---- ARCHITECTURAL WALL DRESSING (Buttresses + Banners + Bay Shrine) ----
    for bx in (-9.2, 9.2):
        instance_prop(stage, props['wall_buttress'], (bx, 9.55, 0.0), yaw_deg=0.0)
    for bx in (-3.6, 3.6):
        instance_prop(stage, props['wall_buttress'], (bx, 13.55, 0.0), yaw_deg=0.0)
    for by in (-5.0, 4.5):
        instance_prop(stage, props['wall_buttress'], (-11.55, by, 0.0), yaw_deg=90.0)
    instance_prop(stage, props['wall_buttress'], (11.55, 7.0, 0.0), yaw_deg=-90.0)

    # Hanging Occult Banners between buttresses
    for bx in (-7.2, 7.2):
        instance_prop(stage, props['occult_banner'], (bx, 9.92, 0.0), yaw_deg=0.0)
    for bx in (-1.4, 1.4):
        instance_prop(stage, props['occult_banner'], (bx, 13.92, 0.0), yaw_deg=0.0)
    instance_prop(stage, props['occult_banner'], (-11.92, 0.0, 0.0), yaw_deg=90.0)

    # ---- NORTH RECESSED BAY (Hero Occult Shrine Setpiece!) ----
    instance_prop(stage, props['occult_altar'], (0.0, 11.4, 0.0), yaw_deg=0.0)
    instance_prop(stage, props['standing_brazier'], (-3.2, 10.6, 0.0), yaw_deg=15.0)
    instance_prop(stage, props['standing_brazier'], (3.2, 10.6, 0.0), yaw_deg=-15.0)
    instance_prop(stage, props['urn_cluster'], (-4.1, 12.6, 0.0), yaw_deg=25.0)
    instance_prop(stage, props['urn_cluster'], (4.0, 12.5, 0.0), yaw_deg=-40.0)

    # ---- COLONNADE FRAMING CENTRAL COMBAT LANE (Symmetrical 2x2 Pillars + Rubble) ----
    instance_prop(stage, props['pillar_intact'], (-4.8, 4.6, 0.0), yaw_deg=0.0)
    instance_prop(stage, props['pillar_broken'], (4.8, 4.6, 0.0), yaw_deg=18.0)
    instance_prop(stage, props['pillar_broken'], (-4.8, -2.6, 0.0), yaw_deg=-115.0)
    instance_prop(stage, props['pillar_intact'], (4.8, -2.6, 0.0), yaw_deg=90.0)
    instance_prop(stage, props['rubble_cluster'], (-3.8, 5.6, 0.0), yaw_deg=30.0)
    instance_prop(stage, props['rubble_cluster'], (3.6, -3.5, 0.0), yaw_deg=-50.0)

    # ---- WEST WING: CATACOMB CRYPT (Sarcophagi + Tactical Cover Wall + Obelisk) ----
    instance_prop(stage, props['sarcophagus'], (-9.2, 2.2, 0.0), yaw_deg=90.0)
    instance_prop(stage, props['sarcophagus'], (-9.2, -3.4, 0.0), yaw_deg=90.0)
    instance_prop(stage, props['low_barricade'], (-8.4, 6.2, 0.0), yaw_deg=0.0)
    instance_prop(stage, props['rune_obelisk'], (-10.4, 8.2, 0.0), yaw_deg=25.0)
    instance_prop(stage, props['urn_cluster'], (-10.6, -6.2, 0.0), yaw_deg=45.0)

    # ---- EAST WING: RUINED ARCHWAY CORRIDOR ENTRY + GARRISON CORNER ----
    instance_prop(stage, props['ruined_archway'], (11.2, 0.0, 0.0), yaw_deg=90.0)
    instance_prop(stage, props['standing_brazier'], (9.4, 3.2, 0.0), yaw_deg=0.0)
    instance_prop(stage, props['standing_brazier'], (9.4, -3.2, 0.0), yaw_deg=0.0)
    instance_prop(stage, props['supply_cluster'], (8.8, 7.6, 0.0), yaw_deg=-15.0)
    instance_prop(stage, props['iron_cage_post'], (10.2, -7.2, 0.0), yaw_deg=-145.0)
    instance_prop(stage, props['low_barricade'], (1.2, -6.4, 0.0), yaw_deg=6.0)
    instance_prop(stage, props['rubble_cluster'], (-2.2, -7.4, 0.0), yaw_deg=110.0)

    # ---- REAL 1:1 PLAYER HD-2D SPRITE IN CENTER COMBAT LANE ----
    player = load_player_billboard('HeroPlayer', (0.0, 1.0, 0.0))
    stage.objects.link(player)

    # ---- ATMOSPHERIC HD-2D LIGHTING (Matching ThreeLightingAndPost.ts) ----
    add_light(stage, 'MoonSun', 'SUN', (0, 0, 16), 2.1, (0.68, 0.80, 1.0), rot=(math.radians(38), math.radians(-16), math.radians(22)))
    # Player subtle cool-jade rim light
    add_light(stage, 'PlayerLight', 'POINT', (0.0, 0.6, 2.8), 110, (0.72, 0.96, 1.0), radius=0.9)
    # Shrine cyan crystal glow
    add_light(stage, 'ShrineCyan', 'POINT', (0.0, 11.2, 2.8), 260, (0.28, 0.92, 1.0), radius=0.7)
    add_light(stage, 'ObeliskCyan', 'POINT', (-10.0, 7.8, 2.8), 150, (0.28, 0.88, 1.0), radius=0.6)
    # Warm amber brazier fires (Octopath / Curse of the Dead Gods warm-vs-cool contrast!)
    add_light(stage, 'BrazierL', 'POINT', (-3.2, 10.4, 2.7), 220, (1.0, 0.60, 0.22), radius=0.5)
    add_light(stage, 'BrazierR', 'POINT', (3.2, 10.4, 2.7), 220, (1.0, 0.60, 0.22), radius=0.5)
    add_light(stage, 'ArchBrazierN', 'POINT', (9.2, 3.2, 2.7), 200, (1.0, 0.58, 0.20), radius=0.5)
    add_light(stage, 'ArchBrazierS', 'POINT', (9.2, -3.2, 2.7), 180, (1.0, 0.58, 0.20), radius=0.5)

    # ---- EXACT GAME CAMERA: Vertical FOV = 35 deg, Pitch = 50 deg ----
    cam_data = bpy.data.cameras.new('GameCam')
    cam_data.lens_unit = 'FOV'
    cam_data.sensor_fit = 'VERTICAL'
    cam_data.angle = math.radians(35.0)
    cam_obj = bpy.data.objects.new('GameCam', cam_data)

    target = Vector((0.0, 2.2, 0.8))
    dist = 28.5
    pitch = math.radians(50.0)
    cam_obj.location = (target.x, target.y - math.cos(pitch) * dist, target.z + math.sin(pitch) * dist)
    cam_obj.rotation_euler = (target - cam_obj.location).to_track_quat('-Z', 'Y').to_euler()
    stage.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    bpy.context.scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print('Rendered Room Mockup:', out_path)

    # Cleanup stage
    for obj in list(stage.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(stage)


def main():
    os.makedirs(OUT_ROOT, exist_ok=True)
    clear_scene()
    tex_paths = generate_atlas(TEX_DIR)
    mat = create_pixel_pbr_material('DungeonPropsPixelPBR', tex_paths)
    props = build_all_props(mat)

    blend_path = os.path.join(OUT_ROOT, 'dungeon-props-kit.blend')
    glb_path = os.path.join(OUT_ROOT, 'dungeon-props-kit.glb')
    export_kit(props, blend_path, glb_path)

    configure_eevee(1920, 1080)
    render_contact_sheet(props, os.path.join(OUT_ROOT, 'contact_sheet.png'))
    render_room_mockup(props, os.path.join(OUT_ROOT, 'room_mockup.png'))
    print('ALL DONE!')


if __name__ == '__main__':
    main()

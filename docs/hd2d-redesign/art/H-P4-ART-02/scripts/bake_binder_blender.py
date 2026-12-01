"""
H-P4-ART-02 (rev2): Blender 3D-to-HD2D Seal Binder baker — 100% faithful to the
approved concept art (`docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/`):
  - Central diamond-rotated square obsidian socket well + floating amber-crimson octahedron crystal
  - Chiseled dark-obsidian pendulum spire with gold-trimmed pointed tip
  - 3 thick beveled sandstone-ivory stone slabs backed by dark obsidian husks:
      * Front slab: vertical crimson ridge stripe + 4-square seal glyph
      * Left & Right slabs: wrap around the upper-left/right crown when closed,
        hinge 90 deg outward flat like massive carved stone wings when `open` / `open_active`!
      * Right slab has the signature transverse crimson shoulder stripe
  - Renders 10 crisp HD-2D poses (diffuse + Raw linear camera-space 3D normal map).
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Euler

argv = sys.argv
out_dir = argv[argv.index("--") + 1] if "--" in argv else os.path.abspath(".tmp/binder_bake")
os.makedirs(out_dir, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_render_engine(scene):
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
        try:
            scene.render.engine = eng
            break
        except Exception:
            continue
    scene.render.resolution_x = 160
    scene.render.resolution_y = 160
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.filter_size = 0.01
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    if hasattr(scene, "eevee"):
        try:
            scene.eevee.taa_render_samples = 16
        except Exception:
            pass


def make_stone_material(name, base_rgba, dark_mul=0.72, light_mul=1.14, roughness=0.68, bump_strength=0.18, bump_scale=12.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.30

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = bump_scale
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.65

    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = bump_scale * 0.42

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (
        base_rgba[0] * dark_mul,
        base_rgba[1] * dark_mul,
        base_rgba[2] * dark_mul,
        1.0,
    )
    ramp.color_ramp.elements[1].color = (
        min(1.0, base_rgba[0] * light_mul),
        min(1.0, base_rgba[1] * light_mul),
        min(1.0, base_rgba[2] * light_mul),
        1.0,
    )

    mix_b = nt.nodes.new("ShaderNodeMath")
    mix_b.operation = "MULTIPLY_ADD"
    mix_b.inputs[1].default_value = 0.55

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.035

    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(tex_coord.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], mix_b.inputs[0])
    nt.links.new(vor.outputs["Distance"], mix_b.inputs[2])
    nt.links.new(mix_b.outputs["Value"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_emissive_material(name, base_rgba, emit_rgba, strength=2.2):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = base_rgba
    bsdf.inputs["Roughness"].default_value = 0.25
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = emit_rgba
        bsdf.inputs["Emission Strength"].default_value = strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_normal_override_material():
    mat = bpy.data.materials.new("NormalBakeOverride")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    geom = nt.nodes.new("ShaderNodeNewGeometry")
    vtrans = nt.nodes.new("ShaderNodeVectorTransform")
    vtrans.vector_type = "NORMAL"
    vtrans.convert_from = "WORLD"
    vtrans.convert_to = "CAMERA"
    vnorm = nt.nodes.new("ShaderNodeVectorMath")
    vnorm.operation = "NORMALIZE"
    vmul = nt.nodes.new("ShaderNodeVectorMath")
    vmul.operation = "SCALE"
    vmul.inputs["Scale"].default_value = 0.5
    vadd = nt.nodes.new("ShaderNodeVectorMath")
    vadd.operation = "ADD"
    vadd.inputs[1].default_value = (0.5, 0.5, 0.5)
    nt.links.new(geom.outputs["Normal"], vtrans.inputs["Vector"])
    nt.links.new(vtrans.outputs["Vector"], vnorm.inputs[0])
    nt.links.new(vnorm.outputs["Vector"], vmul.inputs[0])
    nt.links.new(vmul.outputs["Vector"], vadd.inputs[0])
    nt.links.new(vadd.outputs["Vector"], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def add_bevel(obj, width=0.045, segments=2):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"


def make_extruded_poly(name, pts2d, thickness, mat, bevel=0.04, z_taper=1.0):
    """Creates a thick beveled 3D stone slab from a 2D XY polygon extruded along -Z."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    top = [bm.verts.new((x, y, thickness * 0.5)) for x, y in pts2d]
    bot = [bm.verts.new((x * z_taper, y * z_taper, -thickness * 0.5)) for x, y in pts2d]
    n = len(pts2d)
    bm.faces.new(top)
    bm.faces.new(list(reversed(bot)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((top[i], bot[i], bot[j], top[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if bevel > 0:
        add_bevel(obj, bevel, 2)
    return obj


def add_seal_glyph(parent, loc, rot, scale, mat_glyph, mat_red):
    """Adds the iconic 4-square carved seal glyph + small red diamond below it."""
    g = bpy.data.objects.new("SealGlyph", None)
    bpy.context.collection.objects.link(g)
    g.parent = parent
    g.location = loc
    g.rotation_euler = rot
    g.scale = (scale, scale, scale)
    # Outer square frame (4 thin bars) + inner cross
    bars = [
        ((0, 0.14, 0), (0.30, 0.035, 0.03)),
        ((0, -0.14, 0), (0.30, 0.035, 0.03)),
        ((-0.14, 0, 0), (0.035, 0.30, 0.03)),
        ((0.14, 0, 0), (0.035, 0.30, 0.03)),
        ((0, 0, 0), (0.28, 0.03, 0.03)),
        ((0, 0, 0), (0.03, 0.28, 0.03)),
    ]
    for pos, scl in bars:
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        b = bpy.context.active_object
        b.location = pos
        b.scale = scl
        b.data.materials.append(mat_glyph)
        b.parent = g
    # Tiny red diamond below glyph
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    d = bpy.context.active_object
    d.location = (0, -0.26, 0)
    d.rotation_euler = Euler((0, 0, math.pi / 4), "XYZ")
    d.scale = (0.08, 0.08, 0.03)
    d.data.materials.append(mat_red)
    d.parent = g


def create_central_core(mat_obsidian, mat_bronze, mat_well, mat_crystal):
    """Diamond-rotated square obsidian socket well + dark spire + floating amber octahedron crystal."""
    core_root = bpy.data.objects.new("CoreSocketRoot", None)
    bpy.context.collection.objects.link(core_root)

    # Central dark obsidian vertical shaft
    shaft = make_extruded_poly(
        "CoreShaft",
        [(0, 0.62), (0.62, 0), (0, -0.62), (-0.62, 0)],
        1.65,
        mat_obsidian,
        bevel=0.05,
        z_taper=0.72,
    )
    shaft.location = (0, 0, 0.1)
    shaft.parent = core_root

    # Recessed square well rim (4 beveled bronze-obsidian walls around dark hollow pit)
    rim_r = 0.44
    for angle in (0, math.pi * 0.5, math.pi, math.pi * 1.5):
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        w = bpy.context.active_object
        w.scale = (0.58, 0.14, 0.28)
        ca, sa = math.cos(angle + math.pi / 4), math.sin(angle + math.pi / 4)
        w.location = (ca * rim_r * 0.72, sa * rim_r * 0.72, 0.96)
        w.rotation_euler = Euler((0, 0, angle - math.pi / 4), "XYZ")
        w.data.materials.append(mat_bronze)
        add_bevel(w, 0.02, 1)
        w.parent = core_root

    # Dark interior well floor so crystal pops with high contrast
    well = make_extruded_poly(
        "CoreWell",
        [(0, 0.40), (0.40, 0), (0, -0.40), (-0.40, 0)],
        0.16,
        mat_well,
        bevel=0.0,
    )
    well.location = (0, 0, 0.88)
    well.parent = core_root

    # Sharp faceted amber-orange octahedron crystal floating inside socket
    mesh = bpy.data.meshes.new("CoreCrystal")
    bm = bmesh.new()
    vt = bm.verts.new((0, 0, 0.24))
    vb = bm.verts.new((0, 0, -0.24))
    v0 = bm.verts.new((0.18, 0, 0))
    v1 = bm.verts.new((0, 0.18, 0))
    v2 = bm.verts.new((-0.18, 0, 0))
    v3 = bm.verts.new((0, -0.18, 0))
    for a, b in ((v0, v1), (v1, v2), (v2, v3), (v3, v0)):
        bm.faces.new((vt, a, b))
        bm.faces.new((vb, b, a))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    gem = bpy.data.objects.new("CoreCrystal", mesh)
    bpy.context.collection.objects.link(gem)
    gem.location = (0, 0, 1.04)
    gem.data.materials.append(mat_crystal)
    gem.parent = core_root

    # Tapered obsidian bottom spire with gold-trimmed blade tip (iconic pendulum bottom!)
    spire_mesh = bpy.data.meshes.new("BottomSpire")
    bm = bmesh.new()
    rings = [
        (-0.65, 0.46, 0.40),
        (-1.08, 0.26, 0.22),
        (-1.55, 0.11, 0.09),
        (-1.92, 0.015, 0.015),
    ]
    rv = []
    for z, rx, ry in rings:
        rv.append([
            bm.verts.new((0, -ry, z)),
            bm.verts.new((rx, 0, z)),
            bm.verts.new((0, ry, z)),
            bm.verts.new((-rx, 0, z)),
        ])
    for r in range(len(rv) - 1):
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((rv[r][i], rv[r][j], rv[r + 1][j], rv[r + 1][i]))
    bm.faces.new(rv[0])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(spire_mesh)
    bm.free()
    spire = bpy.data.objects.new("BottomSpire", spire_mesh)
    bpy.context.collection.objects.link(spire)
    spire.data.materials.append(mat_obsidian)
    spire.parent = core_root

    # Gold trim ridges on the lower spire
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        tr = bpy.context.active_object
        tr.scale = (0.04, 0.04, 0.72)
        tr.location = (sx * 0.14, -0.14, -1.28)
        tr.rotation_euler = Euler((0.18, sx * 0.22, 0), "XYZ")
        tr.data.materials.append(mat_bronze)
        tr.parent = core_root

    return core_root, gem


def create_front_pillar(mat_sandstone, mat_obsidian, mat_crimson, mat_glyph):
    """Front carved sandstone pillar with dark obsidian backing, vertical crimson stripe & seal glyph."""
    pivot = bpy.data.objects.new("FrontPillarPivot", None)
    bpy.context.collection.objects.link(pivot)
    pivot.location = (0, -0.56, 0.0)

    # Thick sandstone front slab (oriented standing vertically facing -Y)
    poly = [
        (0.0, 0.96),
        (0.36, 0.72),
        (0.38, -0.52),
        (0.20, -0.96),
        (0.0, -1.24),
        (-0.20, -0.96),
        (-0.38, -0.52),
        (-0.36, 0.72),
    ]
    slab = make_extruded_poly("FrontSlab", poly, 0.28, mat_sandstone, bevel=0.045, z_taper=0.92)
    slab.rotation_euler = Euler((math.pi / 2, 0, 0), "XYZ")
    slab.location = (0, -0.18, -0.04)
    slab.parent = pivot

    # Dark chiseled obsidian husk behind slab
    husk = make_extruded_poly("FrontHusk", [(x * 1.06, y * 1.02) for x, y in poly], 0.26, mat_obsidian, bevel=0.04, z_taper=0.86)
    husk.rotation_euler = Euler((math.pi / 2, 0, 0), "XYZ")
    husk.location = (0, 0.02, -0.12)
    husk.parent = pivot

    # Bold vertical crimson stripe on upper ridge
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    stripe = bpy.context.active_object
    stripe.scale = (0.085, 0.06, 0.74)
    stripe.location = (0, -0.32, 0.34)
    stripe.data.materials.append(mat_crimson)
    stripe.parent = pivot

    # Carved 4-square seal glyph on lower face
    add_seal_glyph(pivot, (0, -0.32, -0.32), Euler((math.pi / 2, 0, 0), "XYZ"), 0.82, mat_glyph, mat_crimson)
    return pivot


def create_side_wing_pillar(name, side, mat_sandstone, mat_obsidian, mat_crimson, mat_glyph, has_stripe):
    """Thick curved-crown sandstone side pillar (left or right) that hinges 90 deg outward when open."""
    pivot = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(pivot)
    pivot.location = (side * 0.52, 0.05, 0.12)

    # Tall beveled cheek slab with top hood shoulder
    poly = [
        (0.0, 1.05),
        (0.42, 0.88),
        (0.46, -0.45),
        (0.24, -0.96),
        (0.0, -1.16),
        (-0.24, -0.82),
        (-0.34, 0.45),
    ]
    slab = make_extruded_poly(f"{name}_Slab", [(x * side, y) for x, y in poly], 0.30, mat_sandstone, bevel=0.045, z_taper=0.92)
    slab.rotation_euler = Euler((math.pi / 2, 0, side * 0.58), "XYZ")
    slab.location = (side * 0.22, -0.05, -0.02)
    slab.parent = pivot

    husk = make_extruded_poly(f"{name}_Husk", [(x * side * 1.06, y * 1.04) for x, y in poly], 0.28, mat_obsidian, bevel=0.04, z_taper=0.86)
    husk.rotation_euler = Euler((math.pi / 2, 0, side * 0.58), "XYZ")
    husk.location = (side * 0.10, 0.10, -0.10)
    husk.parent = pivot

    if has_stripe:
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        st = bpy.context.active_object
        st.scale = (0.44, 0.09, 0.09)
        st.location = (side * 0.32, -0.14, 0.54)
        st.rotation_euler = Euler((0.2, 0, side * 0.58), "XYZ")
        st.data.materials.append(mat_crimson)
        st.parent = pivot

    add_seal_glyph(
        pivot,
        (side * 0.36, -0.18, -0.14),
        Euler((math.pi / 2, 0, side * 0.58), "XYZ"),
        0.65,
        mat_glyph,
        mat_crimson,
    )
    return pivot


def create_rear_cap(mat_sandstone, mat_obsidian):
    """Rear sculpted sandstone crown cap behind the central diamond socket."""
    poly = [
        (0.0, 0.65),
        (0.54, 0.32),
        (0.46, -0.25),
        (0.0, -0.45),
        (-0.46, -0.25),
        (-0.54, 0.32),
    ]
    cap = make_extruded_poly("RearCap", poly, 0.42, mat_sandstone, bevel=0.05, z_taper=0.92)
    cap.location = (0, 0.56, 0.92)
    cap.rotation_euler = Euler((-0.25, 0, 0), "XYZ")
    husk = make_extruded_poly("RearHusk", [(x * 1.08, y * 1.08) for x, y in poly], 0.45, mat_obsidian, bevel=0.04, z_taper=0.86)
    husk.location = (0, 0.04, -0.26)
    husk.parent = cap
    return cap


def setup_camera_and_lights(scene):
    # Top-down 3/4 isometric camera (~46 deg pitch matching binder-closed-rise.png!)
    cam_data = bpy.data.cameras.new("IsoCam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 4.9
    cam = bpy.data.objects.new("IsoCam", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = Vector((0.0, -5.6, 5.2))
    cam.rotation_euler = (Vector((0.0, 0.0, -0.15)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    # Warm-ivory top-left key light to carve bold 3D sandstone bevels
    key_d = bpy.data.lights.new("KeyLight", "AREA")
    key_d.energy = 210
    key_d.size = 3.2
    key_d.color = (1.0, 0.96, 0.88)
    key = bpy.data.objects.new("KeyLight", key_d)
    bpy.context.collection.objects.link(key)
    key.location = (-3.4, -3.6, 5.4)
    key.rotation_euler = (Vector((0, 0, 0)) - key.location).to_track_quat("-Z", "Y").to_euler()

    # Cool blue-violet right rim light to separate dark obsidian edges cleanly
    rim_d = bpy.data.lights.new("RimLight", "AREA")
    rim_d.energy = 115
    rim_d.size = 2.8
    rim_d.color = (0.64, 0.74, 1.0)
    rim = bpy.data.objects.new("RimLight", rim_d)
    bpy.context.collection.objects.link(rim)
    rim.location = (4.0, 1.6, 3.8)
    rim.rotation_euler = (Vector((0, 0, 0)) - rim.location).to_track_quat("-Z", "Y").to_euler()

    # Soft fill from bottom-front so stone shadows stay readable
    fill_d = bpy.data.lights.new("FillLight", "AREA")
    fill_d.energy = 45
    fill_d.size = 4.0
    fill_d.color = (0.85, 0.82, 0.92)
    fill = bpy.data.objects.new("FillLight", fill_d)
    bpy.context.collection.objects.link(fill)
    fill.location = (1.2, -5.2, 1.5)
    fill.rotation_euler = (Vector((0, 0, 0)) - fill.location).to_track_quat("-Z", "Y").to_euler()

    # Subtle warm core light inside the socket well
    core_l = bpy.data.lights.new("CoreBounce", "POINT")
    core_l.energy = 12
    core_l.color = (1.0, 0.36, 0.12)
    core_obj = bpy.data.objects.new("CoreBounce", core_l)
    bpy.context.collection.objects.link(core_obj)
    core_obj.location = (0.0, -0.3, 1.35)
    return cam, core_l


def build_and_render():
    clear_scene()
    scene = bpy.context.scene
    set_render_engine(scene)

    mat_obsidian = make_stone_material("ObsidianStone", (0.12, 0.10, 0.15, 1.0), dark_mul=0.65, light_mul=1.25, roughness=0.72, bump_strength=0.22, bump_scale=11.0)
    mat_sandstone = make_stone_material("SandstoneIvory", (0.88, 0.81, 0.68, 1.0), dark_mul=0.76, light_mul=1.12, roughness=0.62, bump_strength=0.18, bump_scale=14.0)
    mat_bronze = make_stone_material("BronzeTrim", (0.58, 0.46, 0.32, 1.0), dark_mul=0.72, light_mul=1.2, roughness=0.45, bump_strength=0.10, bump_scale=16.0)
    mat_well = make_stone_material("DarkWell", (0.03, 0.025, 0.04, 1.0), dark_mul=0.5, light_mul=1.0, roughness=0.85, bump_strength=0.05, bump_scale=10.0)
    mat_glyph = make_stone_material("GlyphDark", (0.28, 0.20, 0.16, 1.0), dark_mul=0.8, light_mul=1.0, roughness=0.8, bump_strength=0.05, bump_scale=10.0)
    mat_hit_stone = make_stone_material("HitStone", (0.95, 0.94, 0.98, 1.0), dark_mul=0.88, light_mul=1.08, roughness=0.4, bump_strength=0.12, bump_scale=14.0)
    mat_crimson = make_emissive_material("CrimsonInlay", (0.82, 0.16, 0.11, 1.0), (0.90, 0.18, 0.10, 1.0), strength=0.65)
    mat_core = make_emissive_material("AmberCrystal", (0.98, 0.34, 0.08, 1.0), (1.0, 0.34, 0.08, 1.0), strength=2.6)
    mat_normal = make_normal_override_material()

    root = bpy.data.objects.new("BinderRoot", None)
    bpy.context.collection.objects.link(root)

    core_root, gem = create_central_core(mat_obsidian, mat_bronze, mat_well, mat_core)
    front_p = create_front_pillar(mat_sandstone, mat_obsidian, mat_crimson, mat_glyph)
    left_p = create_side_wing_pillar("LeftWing", -1.0, mat_sandstone, mat_obsidian, mat_crimson, mat_glyph, False)
    right_p = create_side_wing_pillar("RightWing", 1.0, mat_sandstone, mat_obsidian, mat_crimson, mat_glyph, True)
    rear_cap = create_rear_cap(mat_sandstone, mat_obsidian)

    for obj in (core_root, front_p, left_p, right_p, rear_cap):
        obj.parent = root

    cam, core_light = setup_camera_and_lights(scene)
    all_meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    orig_mats = {o: list(o.data.materials) for o in all_meshes}

    # (name, root_loc, root_rot_deg, wing_open, front_hide, core_energy, hit_flash, scatter)
    poses = [
        ("idle",        (0.0, 0.0,  0.00), (0,  0,  0), 0.00, False, 2.4, False, 0.0),
        ("hit",         (0.0, 0.1,  0.04), (-6, 0,  0), 0.06, False, 4.0, True,  0.0),
        ("rise",        (0.0, 0.0,  0.32), (-4, 0,  0), 0.00, False, 3.0, False, 0.0),
        ("slam",        (0.0, 0.0, -0.05), (10, 0, -22), 0.00, False, 3.4, False, 0.0),
        ("open",        (0.0, 0.0,  0.00), (0,  0,  0), 1.00, True,  3.2, False, 0.0),
        ("open_active", (0.0, 0.0,  0.00), (0,  0,  0), 1.05, True,  6.5, False, 0.0),
        ("stuck",       (0.0, 0.0, -0.10), (8,  0,  8), 0.14, False, 1.4, False, 0.0),
        ("death_0",     (0.0, 0.0, -0.05), (4,  0, -4), 0.22, False, 1.0, False, 0.12),
        ("death_1",     (0.0, 0.0, -0.08), (6,  0, -6), 0.62, False, 0.5, False, 0.36),
        ("death_2",     (0.0, 0.0, -0.12), (8,  0, -8), 1.05, False, 0.15, False, 0.72),
    ]

    for name, rloc, rrot, wopen, fhide, cenergy, hit_flash, scatter in poses:
        root.location = Vector(rloc)
        root.rotation_euler = Euler([math.radians(a) for a in rrot], "XYZ")

        # Left & Right petals hinge 90 deg outward flat like binder-open.png!
        left_p.location = Vector((-0.52 - 0.55 * wopen - 0.45 * scatter, 0.05 - 0.15 * wopen, 0.12 + 0.18 * wopen - 0.15 * scatter))
        left_p.rotation_euler = Euler((0.0, -1.48 * wopen, 0.25 * wopen), "XYZ")
        right_p.location = Vector((0.52 + 0.55 * wopen + 0.45 * scatter, 0.05 - 0.15 * wopen, 0.12 + 0.18 * wopen - 0.15 * scatter))
        right_p.rotation_euler = Euler((0.0, 1.48 * wopen, -0.25 * wopen), "XYZ")

        # Front pillar tucks away during wide-open (matching binder-open.png 3-petal open) or shatters downward
        front_p.hide_render = fhide
        for ch in front_p.children_recursive:
            ch.hide_render = fhide
        front_p.location = Vector((0.0, -0.56 - 0.35 * scatter, -0.32 * scatter))
        front_p.rotation_euler = Euler((-0.28 * scatter, 0.0, 0.0), "XYZ")

        rear_cap.location = Vector((0.0, 0.56 + 0.18 * wopen + 0.25 * scatter, 0.92 - 0.12 * wopen))

        core_bsdf = mat_core.node_tree.nodes.get("Principled BSDF")
        if core_bsdf and "Emission Strength" in core_bsdf.inputs:
            core_bsdf.inputs["Emission Strength"].default_value = cenergy
        core_light.energy = cenergy * 4.5

        for o in all_meshes:
            o.data.materials.clear()
            if hit_flash and o.name not in ("CoreCrystal", "CoreWell"):
                o.data.materials.append(mat_hit_stone)
            else:
                for m in orig_mats[o]:
                    o.data.materials.append(m)

        # Pass 1: Diffuse HD-2D render
        scene.view_settings.view_transform = "Standard"
        scene.render.filepath = os.path.join(out_dir, f"{name}_diffuse.png")
        bpy.ops.render.render(write_still=True)

        # Pass 2: True 3D camera-space Normal Map render (Raw linear)
        scene.view_settings.view_transform = "Raw"
        for o in all_meshes:
            o.data.materials.clear()
            o.data.materials.append(mat_normal)
        scene.render.filepath = os.path.join(out_dir, f"{name}_normal.png")
        bpy.ops.render.render(write_still=True)

    print(f"[H-P4-ART-02] Rendered {len(poses)} concept-faithful Blender Binder poses to {out_dir}")


if __name__ == "__main__":
    build_and_render()

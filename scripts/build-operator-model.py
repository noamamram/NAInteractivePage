"""Scan → web GLB for the contact operator: restyle the baked uniform as casual clothes, trim tactical bulges, keep the Mixamo rig.

Run:  blender -b --factory-startup -P scripts/build-operator-model.py -- media-src/models/noam3D.fbx <scratch-dir> public/models/noam-operator.glb
"""
import bpy, sys, os
import numpy as np

args = sys.argv[sys.argv.index("--") + 1:]
src, outdir, glb_out = args[0], args[1], args[2]
os.makedirs(outdir, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=src)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
body = next(o for o in bpy.data.objects if o.type == 'MESH')
img = bpy.data.images[0]
W, H = img.size
tex = np.array(img.pixels[:], dtype=np.float32).reshape(H, W, 4)[:, :, :3].copy()  # rows bottom-up, sRGB values


def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def box_blur(a, r):
    """Separable box blur via cumulative sums (edge-clamped), on axis 0 then 1."""
    for axis in (0, 1):
        pad = [(0, 0)] * a.ndim
        pad[axis] = (r + 1, r)
        p = np.pad(a, pad, mode='edge')
        c = np.cumsum(p, axis=axis)
        n = a.shape[axis]
        a = (np.take(c, range(2 * r + 1, 2 * r + 1 + n), axis=axis) - np.take(c, range(0, n), axis=axis)) / (2 * r + 1)
    return a


# ---- geometry: smooth knee pads, cargo pockets and leg straps (vertex-group weighted)
me = body.data
mw = body.matrix_world
V = np.array([tuple(mw @ v.co) for v in me.vertices], dtype=np.float32)
x, y, z = V[:, 0], V[:, 1], V[:, 2]
ax = np.abs(x)
# Radial clamp: inside the knee-pad / cargo-pocket zone, trim anything sticking out past the
# leg profile interpolated between a calf band and an upper-thigh band (per angle). Never inflates.
from mathutils import Vector
amw = arm.matrix_world
def jw(name):
    return np.array(amw @ arm.data.bones[name].head_local, dtype=np.float32)
Vn = V.copy()
for side, pre in ((1, "Left"), (-1, "Right")):
    J = [jw(f"mixamorig:{pre}UpLeg"), jw(f"mixamorig:{pre}Leg"), jw(f"mixamorig:{pre}Foot")]
    sel = np.where((np.sign(x) == side) & (ax < 0.3) & (z < 0.98))[0]
    zz = z[sel]
    # leg axis (x, y) as a function of height, through hip → knee → ankle
    jz = np.array([J[2][2], J[1][2], J[0][2]]); jx = np.array([J[2][0], J[1][0], J[0][0]]); jy = np.array([J[2][1], J[1][1], J[0][1]])
    cx = np.interp(zz, jz, jx); cy = np.interp(zz, jz, jy)
    dx, dy = x[sel] - cx, y[sel] - cy
    r = np.hypot(dx, dy); th = np.arctan2(dy, dx)
    NB = 36
    bins = ((th + np.pi) / (2 * np.pi) * NB).astype(int) % NB
    def band(z0, z1):
        out = np.zeros(NB)
        for k in range(NB):
            m = (zz >= z0) & (zz < z1) & (np.abs(((bins - k + NB // 2) % NB) - NB // 2) <= 1)
            out[k] = np.median(r[m]) if m.any() else np.nan
        return out
    lo, hi = band(0.29, 0.34), band(0.88, 0.93)
    lo = np.where(np.isnan(lo), np.nanmedian(lo), lo); hi = np.where(np.isnan(hi), np.nanmedian(hi), hi)
    t = np.clip((zz - 0.315) / (0.905 - 0.315), 0, 1)
    ref = lo[bins] * (1 - t) + hi[bins] * t + 0.006
    zone = sm(0.33, 0.38, zz) * (1 - sm(0.86, 0.9, zz))
    excess = np.maximum(r - ref, 0)
    newr = r - excess * 0.88 * zone
    k = np.where(r > 1e-6, newr / np.maximum(r, 1e-6), 1)
    Vn[sel, 0] = cx + dx * k
    Vn[sel, 1] = cy + dy * k
    print(pre, "trimmed verts", int((excess * zone > 0.002).sum()), "max", float((excess * zone).max()))
inv = mw.inverted()
for i in np.where(np.any(np.abs(Vn - V) > 1e-7, axis=1))[0]:
    me.vertices[i].co = inv @ Vector(Vn[i].tolist())
V = Vn
x, y, z = V[:, 0], V[:, 1], V[:, 2]

# ---- rasterise rest-pose world position into UV space
uvs = np.array([d.uv[:] for d in me.uv_layers.active.data], dtype=np.float32)
me.calc_loop_triangles()
posmap = np.zeros((H, W, 3), np.float32)
have = np.zeros((H, W), bool)
for t in me.loop_triangles:
    li = list(t.loops)
    uv = uvs[li] * [W, H]
    P = V[list(t.vertices)]
    x0, y0 = np.floor(uv.min(0)).astype(int)
    x1, y1 = np.ceil(uv.max(0)).astype(int)
    x0, y0 = max(x0, 0), max(y0, 0)
    x1, y1 = min(x1, W - 1), min(y1, H - 1)
    if x1 < x0 or y1 < y0:
        continue
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
    (ax_, ay_), (bx, by), (cx, cy) = uv
    den = (by - cy) * (ax_ - cx) + (cx - bx) * (ay_ - cy)
    if abs(den) < 1e-9:
        continue
    l1 = ((by - cy) * (gx - cx) + (cx - bx) * (gy - cy)) / den
    l2 = ((cy - ay_) * (gx - cx) + (ax_ - cx) * (gy - cy)) / den
    l3 = 1 - l1 - l2
    inside = (l1 >= -0.02) & (l2 >= -0.02) & (l3 >= -0.02)
    if not inside.any():
        continue
    pos = l1[..., None] * P[0] + l2[..., None] * P[1] + l3[..., None] * P[2]
    sub = posmap[y0:y1 + 1, x0:x1 + 1]
    sub[inside] = pos[inside]
    have[y0:y1 + 1, x0:x1 + 1] |= inside
# dilate into the gutters so mip-mapping never pulls in the old colours
for _ in range(8):
    miss = ~have
    if not miss.any():
        break
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        src_have = np.roll(have, (dy, dx), (0, 1))
        fill = miss & src_have
        posmap[fill] = np.roll(posmap, (dy, dx), (0, 1))[fill]
        have |= fill
        miss = ~have

px_, py_, pz = posmap[..., 0], posmap[..., 1], posmap[..., 2]
pax = np.abs(px_)

# ---- region weights per texel
r, g, b = tex[..., 0], tex[..., 1], tex[..., 2]
skin = sm(1.17, 1.24, r / np.maximum(g, 1e-3)) * (1 - sm(0.74, 0.8, b / np.maximum(r, 1e-3))) * sm(0.12, 0.25, r)
hand = sm(0.735, 0.75, pax) * sm(1.2, 1.3, pz)
front_k = 1 - sm(-0.04, 0.0, py_)
head = front_k * sm(1.5, 1.53, pz) + (1 - front_k) * sm(1.6, 1.63, pz)
shoes = 1 - sm(0.125, 0.15, pz)
belt = sm(0.995, 1.008, pz) * (1 - sm(1.062, 1.075, pz)) * (1 - sm(0.3, 0.35, pax))
pants = sm(0.125, 0.15, pz) * (1 - sm(0.995, 1.008, pz))
top = sm(0.995, 1.008, pz) * (1 - belt) * (1 - hand) * (1 - head)
# near the neckline / cuffs keep whatever is really skin
guard = np.maximum(sm(1.38, 1.44, pz) * (1 - sm(0.11, 0.14, pax)), sm(0.64, 0.68, pax) * sm(1.2, 1.3, pz))
Lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
neck = sm(1.38, 1.44, pz) * (1 - sm(0.11, 0.14, pax))
skin = np.maximum(skin, neck * (1 - sm(0.36, 0.44, Lum)))  # beard / deep shadow stays
top *= 1 - skin * guard
mask_unseen = ~have
for m in (belt, pants, top, shoes):
    m[mask_unseen] = 0

# ---- recolour: keep the scan's folds/shading (high-pass luminance), swap the dye
L = 0.2126 * r + 0.7152 * g + 0.0722 * b
Lb = box_blur(box_blur(box_blur(L, 10), 10), 10)
detail = np.clip(L / np.maximum(Lb, 1e-3), 0.55, 1.35)
# fade printed knee pads, cargo pockets and leg straps out of the denim
flatten = sm(0.2, 0.26, pz) * (1 - sm(0.86, 0.92, pz)) * (1 - sm(0.3, 0.34, pax)) * 0.6
detail = detail * (1 - flatten) + flatten * np.clip(detail, 0.85, 1.12)
Lb_leg = box_blur(box_blur(Lb, 40), 40)
Lb = Lb * (1 - flatten) + Lb_leg * flatten


def dye(region_w, rgb, low_gain=0.3, contrast=1.0):
    sel = region_w > 0.5
    ref = np.median(Lb[sel]) if sel.any() else 0.5
    shade = (Lb / ref) ** low_gain  # broad lighting, compressed so pads/labels don't show
    k = (detail ** contrast * shade)[..., None]
    return np.clip(np.array(rgb, np.float32) * k, 0, 1)


new = tex.copy()
for w, col in (
    (top, dye(top, (0.13, 0.36, 0.64), contrast=1.15)),      # blue zip top
    (pants, dye(pants, (0.17, 0.22, 0.31), contrast=1.25)),  # dark denim
    (belt, dye(belt, (0.11, 0.09, 0.08))),                   # black leather belt
):
    new = new * (1 - w[..., None]) + col * w[..., None]
# sneakers: just clean them up a little (brighter, neutral)
sh = shoes[..., None]
gray = L[..., None] * np.array([1.0, 1.0, 1.0], np.float32)
new = new * (1 - sh) + np.clip(gray * 1.12 + 0.04, 0, 1) * sh

out = np.concatenate([new, np.ones((H, W, 1), np.float32)], axis=2)
img2 = bpy.data.images.new("noam_casual", W, H)
img2.pixels[:] = out.ravel()
img2.filepath_raw = os.path.join(outdir, "noam_casual.png")
img2.file_format = 'PNG'
img2.save()
# debug mask preview
dbg = np.stack([top, pants, belt], axis=2)
img3 = bpy.data.images.new("dbg", W, H)
img3.pixels[:] = np.concatenate([dbg, np.ones((H, W, 1), np.float32)], axis=2).ravel()
img3.filepath_raw = os.path.join(outdir, "regions.png")
img3.file_format = 'PNG'
img3.save()

# swap the texture in the material
mat = body.material_slots[0].material
for n in mat.node_tree.nodes:
    if n.type == 'TEX_IMAGE':
        n.image = img2
    if n.type == 'BSDF_PRINCIPLED':
        n.inputs['Roughness'].default_value = 0.8
        if 'Specular IOR Level' in n.inputs:
            n.inputs['Specular IOR Level'].default_value = 0.3

# ---- export GLB (skin only, no animation), JPEG texture
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(
    filepath=glb_out,
    export_format='GLB',
    export_image_format='JPEG',
    export_image_quality=86,
    export_animations=False,
    export_skins=True,
    export_morph=False,
    export_apply=False,
    export_yup=True,
    export_texcoords=True,
    export_normals=True,
)
print("DONE", glb_out, os.path.getsize(glb_out))

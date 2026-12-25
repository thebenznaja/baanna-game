"""Small modelling kit for BaanNa's farm sprites (Blender as a Python module).

Game axes: x runs right-down on screen, y runs left-down, z is up. One unit is one
48x24 tile; one unit of height is 29.4 game pixels. Light comes from the upper left.
"""
import math, random
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, noise

PX = 33.941  # game pixels per unit across the screen
UP = 29.394  # game pixels per unit of height
R = random.Random(5)
_mats = {}
_count = [0]


def label():
    """Names in order of making: Blender lists objects by name."""
    _count[0] += 1
    return "p%06d" % _count[0]


def P(p):
    return Vector((p[1], p[0], p[2]))  # game to Blender: mirrors so that x runs right


def reset(seed=5):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    R.seed(seed)
    noise.seed_set(seed)


def rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1,)


def mat(light, dark=None, grain=None, scale=1.0, spot=None, spots=0.5, rough=0.8, metal=0.0, edge=0.45, vary=0.22, glow=0, tint=False):
    """Painted surface: two tones broken by noise, worn light edges, dark corners.
    grain: 0/1/2 stretches the noise along that local axis. spot: a third colour in patches."""
    key = (light, dark, grain, scale, spot, spots, rough, metal, edge, vary, glow, tint)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new("m%d" % len(_mats))
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    N = lambda t, **k: [setattr(o := n.new(t), a, b) for a, b in k.items()] and o or n[-1]
    def mk(t, **k):
        o = n.new(t)
        for a, b in k.items():
            setattr(o, a, b)
        return o
    def mix(kind, fac, a, b):
        o = mk("ShaderNodeMix", data_type="RGBA", blend_type=kind)
        for sock, v in ((0, fac), (6, a), (7, b)):
            if hasattr(v, "node"):
                l.new(v, o.inputs[sock])
            else:
                o.inputs[sock].default_value = v
        return o.outputs[2]
    def ramp(src, a, b):
        o = mk("ShaderNodeMapRange")
        o.inputs[1].default_value, o.inputs[2].default_value = a, b
        l.new(src, o.inputs[0])
        return o.outputs[0]
    co = mk("ShaderNodeTexCoord")
    info = mk("ShaderNodeObjectInfo")
    mp = mk("ShaderNodeMapping")
    l.new(co.outputs["Object"], mp.inputs[0])
    off = mk("ShaderNodeVectorMath", operation="SCALE")
    off.inputs[0].default_value = (37, 17, 53)
    l.new(info.outputs["Random"], off.inputs["Scale"])
    l.new(off.outputs[0], mp.inputs[1])
    s = [9 * scale] * 3
    if rough < .5:
        s = [2.2 * scale] * 3
    if grain is not None:
        s = [26 * scale] * 3
        s[grain] = 1.8 * scale
    mp.inputs[3].default_value = s
    tex = mk("ShaderNodeTexNoise")
    tex.inputs["Detail"].default_value = 5
    tex.inputs["Roughness"].default_value = 0.6
    l.new(mp.outputs[0], tex.inputs[0])
    dark = dark or light
    col = mix("MIX", ramp(tex.outputs[0], 0.36, 0.64), rgb(dark), rgb(light))
    if tint:  # per-strand colour stored on the mesh
        at = mk("ShaderNodeAttribute", attribute_name="tint")
        col = mix("MULTIPLY", 1.0, col, at.outputs[0])
    if spot:
        t2 = mk("ShaderNodeTexNoise")
        t2.inputs["Scale"].default_value = 3.2 * scale
        t2.inputs["Detail"].default_value = 6
        t2.inputs["Roughness"].default_value = 0.68
        l.new(co.outputs["Object"], t2.inputs[0])
        col = mix("MIX", ramp(t2.outputs[0], 1 - spots - 0.02, 1 - spots + 0.03), col, rgb(spot))
    if vary:
        hs = mk("ShaderNodeHueSaturation")
        vr = mk("ShaderNodeMapRange")
        vr.inputs[3].default_value, vr.inputs[4].default_value = 1 - vary, 1 + vary * 0.7
        l.new(info.outputs["Random"], vr.inputs[0])
        l.new(vr.outputs[0], hs.inputs["Value"])
        l.new(col, hs.inputs["Color"])
        col = hs.outputs[0]
    if edge:  # worn edges: where the rounded normal leaves the flat one
        bv = mk("ShaderNodeBevel", samples=6)
        bv.inputs[0].default_value = 0.035
        geo = mk("ShaderNodeNewGeometry")
        dot = mk("ShaderNodeVectorMath", operation="DOT_PRODUCT")
        l.new(bv.outputs[0], dot.inputs[0])
        l.new(geo.outputs["Normal"], dot.inputs[1])
        e = ramp(dot.outputs["Value"], 0.985, 0.80)
        em = mk("ShaderNodeMath", operation="MULTIPLY")
        em.inputs[1].default_value = edge
        l.new(e, em.inputs[0])
        col = mix("SCREEN", em.outputs[0], col, mix("MIX", 0.5, rgb(light), (1, .75, .45, 1)))
    ao = mk("ShaderNodeAmbientOcclusion", samples=8)
    ao.inputs["Distance"].default_value = 0.35
    col = mix("MULTIPLY", 1.0, col, mix("MIX", ramp(ao.outputs["AO"], 0.15, 0.85), (0.30, 0.16, 0.12, 1), (1, 1, 1, 1)))
    b = mk("ShaderNodeBsdfPrincipled")
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Specular IOR Level"].default_value = 0.25 if rough > 0.5 else 0.6
    l.new(col, b.inputs["Base Color"])
    bump = mk("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.35 if rough >= .5 else 0.05
    bump.inputs["Distance"].default_value = 0.02
    l.new(tex.outputs[0], bump.inputs["Height"])
    l.new(bump.outputs[0], b.inputs["Normal"])
    if glow:
        b.inputs["Emission Color"].default_value = rgb(light)
        b.inputs["Emission Strength"].default_value = glow
    out = mk("ShaderNodeOutputMaterial")
    l.new(b.outputs[0], out.inputs[0])
    _mats[key] = m
    return m


# Named surfaces. w* take the grain axis.
wood = lambda g=0: mat("#b06c3a", "#7a4322", g)
pale = lambda g=0: mat("#cf9a5c", "#a06a35", g)
deep = lambda g=0: mat("#80502f", "#55301a", g)
grey = lambda g=0: mat("#a2806a", "#6f5344", g)
bamboo = lambda g=0: mat("#e0b45c", "#b98235", g, rough=0.5)
stone = lambda: mat("#b8ada0", "#8d8278", scale=1.2)
tin = lambda: mat("#a8382a", "#7f261d", 0, spot="#868a88", spots=0.42, rough=0.55, edge=0.5, vary=0.12)
steel = lambda: mat("#9aa3a8", "#6c757b", rough=0.4, metal=0.35)
iron = lambda g=0: mat("#4d4a4a", "#2f2c2d", rough=0.5, metal=0.2)
rubber = lambda: mat("#46403e", "#2c2827", rough=0.9, edge=0.3)
clay = lambda: mat("#b9643a", "#86401f", scale=0.8, rough=0.5)
sack = lambda: mat("#c9a468", "#97713c", scale=4, edge=0)


def obj(verts, faces, m, smooth=False, tints=None, fix=True):
    me = bpy.data.meshes.new("o")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    if fix:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if tints is not None:
        a = me.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.asarray(tints, dtype=np.float32).ravel())
    o = bpy.data.objects.new(label(), me)
    me.materials.append(m)
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    bpy.context.collection.objects.link(o)
    return o


def soften(o, w=0.018, seg=2):
    b = o.modifiers.new("b", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = "ANGLE"
    return o


def beam(a, b, w, h, m, up=(0, 0, 1), jitter=0, bevel=0.018):
    """Box from a to b, w wide, h high; m is a wood function (grain follows the beam) or a material."""
    a, b = P(a), P(b)
    x = (b - a); L = x.length; x.normalize()
    u = P(up)
    if abs(x.dot(u)) > 0.95:
        u = Vector((1, 0, 0))
    y = u.cross(x).normalized(); z = x.cross(y)
    j = lambda: R.uniform(-jitter, jitter)
    vs = [(sx * L / 2 + j(), sy * w / 2 + j(), sz * h / 2 + j()) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    o = obj(vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m(0) if callable(m) else m)
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = (a + b) / 2
    o.matrix_world = M
    return soften(o, min(bevel, w * 0.3, h * 0.3))


def box(x0, x1, y0, y1, z0, z1, m, bevel=0.018, jitter=0):
    d = [x1 - x0, y1 - y0, z1 - z0]; k = d.index(max(d))
    c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]
    a, b = list(c), list(c); a[k] -= d[k] / 2; b[k] += d[k] / 2
    if k == 2:
        return _raw(x0, x1, y0, y1, z0, z1, m(2) if callable(m) else m, bevel, jitter)
    return beam(a, b, d[1 - k], d[2], m, jitter=jitter, bevel=bevel)


def _raw(x0, x1, y0, y1, z0, z1, m, bevel, jitter):
    c = P(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); j = lambda: R.uniform(-jitter, jitter)
    vs = [P((x, y, z)) - c + Vector((j(), j(), j())) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    o = obj(vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    o.location = c
    return soften(o, bevel)


def tube(a, b, r, m, r2=None, seg=16, knots=0):
    """Round pole; knots adds bamboo joints."""
    a, b = P(a), P(b); x = b - a; L = x.length; r2 = r if r2 is None else r2
    rings = [(0, r), (L, r2)]
    if knots:
        rings = []
        n = max(1, round(L / knots))
        for i in range(n):
            t = i * L / n
            rings += [(t, r), (t + 0.02, r * 1.22), (t + 0.045, r), (t + L / n - 0.012, r * 0.98)]
        rings.append((L, r))
    vs, fs = [], []
    for t, q in rings:
        vs += [(t, q * math.cos(k * math.tau / seg), q * math.sin(k * math.tau / seg)) for k in range(seg)]
    for i in range(len(rings) - 1):
        for k in range(seg):
            fs.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    fs += [tuple(range(seg)), tuple(range((len(rings) - 1) * seg, len(rings) * seg))]
    o = obj(vs, fs, m(0) if callable(m) else m, True)
    o.matrix_world = Matrix.Translation(a) @ x.to_track_quat("X", "Z").to_matrix().to_4x4()
    e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = 1.0
    return o


def ball(p, r, m, squash=(1, 1, 1), lumps=0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
    off = Vector((R.uniform(0, 90), 0, 0))
    for v in bm.verts:
        k = 1 + lumps * noise.noise(v.co * 1.6 + off)
        v.co = Vector((v.co.x * r * squash[1] * k, v.co.y * r * squash[0] * k, v.co.z * r * squash[2] * k))
    me = bpy.data.meshes.new("b"); bm.to_mesh(me); bm.free(); me.materials.append(m)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o = bpy.data.objects.new(label(), me); bpy.context.collection.objects.link(o); o.location = P(p)
    return o


def lathe(p, prof, m, seg=28):
    vs, fs = [], []
    for r, z in prof:
        vs += [(r * math.cos(k * math.tau / seg), r * math.sin(k * math.tau / seg), z) for k in range(seg)]
    for i in range(len(prof) - 1):
        for k in range(seg):
            fs.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    o = obj(vs, fs, m, True); o.location = P(p)
    return o


def wheel(x, y, r, w, hub, spokes=0, lugs=0):
    """Upright wheel rolling along x, centred at height r."""
    c = (x, y, r)
    prof = [(r * .62, -w * .45), (r * .9, -w * .5), (r, -w * .3), (r, w * .3), (r * .9, w * .5), (r * .62, w * .45), (r * .62, -w * .45)]
    rot = Matrix.Rotation(math.pi / 2, 4, "Y")
    def put(o):
        o.matrix_world = Matrix.Translation(P(c)) @ rot
    put(lathe(c, prof, rubber()))
    put(lathe(c, [(0, w * .32), (r * .25, w * .36), (r * .3, w * .2), (r * .56, w * .16), (r * .64, w * .42), (r * .64, -w * .4), (0, -w * .3)], hub))
    for i in range(lugs):
        t = i * math.tau / lugs
        o = beam((x + r * math.cos(t), y - w * .5, r + r * math.sin(t)), (x + r * math.cos(t + .16), y + w * .5, r + r * math.sin(t + .16)), .05, .045, rubber(), up=(math.cos(t), 0, math.sin(t)))
    for i in range(5):
        t = i * math.tau / 5
        ball((x + r * .16 * math.cos(t), y + w * .36, r + r * .16 * math.sin(t)), .018, iron())


def tin_roof(x0, x1, ya, za, yb, zb, m, waves=13, rows=2):
    """Corrugated sheets from the ridge (ya, za) down to the eave (yb, zb)."""
    for row in range(rows):
        sheets = max(2, round((x1 - x0) / 0.75))
        for k in range(sheets):
            a, b = x0 + (x1 - x0) * k / sheets, x0 + (x1 - x0) * (k + 1) / sheets + 0.03
            t0, t1 = row / rows, (row + 1) / rows + (0.04 if row < rows - 1 else 0) + R.uniform(0, .015)
            n, L = 48, 6; vs, fs = [], []
            lift = 0.012 * (rows - row) + 0.006 * (k % 2); warp = R.uniform(-.012, .012)
            for i in range(n + 1):
                x = a + (b - a) * i / n; w = 0.022 * math.sin(i / n * math.tau * waves / sheets * 1.6)
                for j in range(L + 1):
                    t = t0 + (t1 - t0) * j / L
                    vs.append(P((x, ya + (yb - ya) * t, za + (zb - za) * t + w + lift + warp * j / L)))
            for i in range(n):
                for j in range(L):
                    q = i * (L + 1) + j; fs.append((q, q + 1, q + L + 2, q + L + 1))
            o = obj(vs, fs, m, True); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.015
    return


def thatch(x0, x1, ya, za, yb, zb, layers=5, per=300, m=None):
    """Bundles of straw in overlapping courses from ridge to eave, ragged at the bottom."""
    m = m or mat("#e6b866", "#bd8438", edge=0, vary=0, tint=True)
    obj([P(q) for q in ((x0, ya, za), (x1, ya, za), (x1, yb * .97 + ya * .03, zb * .97 + za * .03), (x0, yb * .97 + ya * .03, zb * .97 + za * .03))], [(0, 1, 2, 3)], mat("#8a5a26", vary=0, edge=0), fix=False)
    vs, fs, ts = [], [], []
    ln = math.hypot(yb - ya, zb - za); nx = (0, -(zb - za) / ln * (1 if yb > ya else -1), abs(yb - ya) / ln)
    for c in range(layers):
        for i in range(per):
            x = x0 + (x1 - x0) * (i + R.random()) / per
            t0 = max(0, c / layers - .05); t1 = (c + 1) / layers + R.uniform(.02, .10)
            w = R.uniform(.010, .020); lift = .035 + .05 * (1 - .3 * R.random()); sk = R.uniform(-.05, .05)
            def pt(t, dx, up):
                return P((x + dx, ya + (yb - ya) * t + nx[1] * up, za + (zb - za) * t + nx[2] * up - (.03 if t > 1 else 0)))
            k = len(vs); shade = R.uniform(.72, 1.12) * (.86 + .14 * (c % 2))
            vs += [pt(t0, -w, .01), pt(t0, w, .01), pt((t0 + t1) / 2, sk / 2 + w, lift), pt((t0 + t1) / 2, sk / 2 - w, lift), pt(t1, sk, lift * .55)]
            ts += [(shade * .55, shade * .5, shade * .45, 1)] * 2 + [(shade, shade, shade * .95, 1)] * 2 + [(shade * 1.1, shade * 1.05, shade * .9, 1)]
            fs += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
    return obj(vs, fs, m, tints=ts, fix=False)


def dirt(rx, ry, cx=0, cy=0, straw=0, tufts=6, stones=8, color=("#b98a5c", "#8d6238")):
    """Trodden patch the building stands on, with a ragged edge."""
    n = 220; vs, fs = [P((cx, cy, .012))], []
    for ring in (0.6, 0.93, 1.0):
        for i in range(n):
            t = i * math.tau / n; c, s = math.cos(t), math.sin(t)
            q = (abs(c) ** 3.2 + abs(s) ** 3.2) ** (-1 / 3.2)  # rounded rectangle
            k = q * (1 + .07 * noise.noise(Vector((c * 2, s * 2, 3))) + .035 * noise.noise(Vector((c * 9, s * 9, 1)))) * ring
            vs.append(P((cx + rx * c * k, cy + ry * s * k, .012 if ring < 1 else 0)))
    for i in range(n):
        j = (i + 1) % n
        fs.append((0, 1 + i, 1 + j))
        for r in (0, 1):
            fs.append((1 + r * n + i, 1 + (r + 1) * n + i, 1 + (r + 1) * n + j, 1 + r * n + j))
    obj(vs, fs, mat(color[0], color[1], scale=.9, spot="#caa06d", spots=.42, edge=0, vary=0), fix=False)["soft"] = 1
    for _ in range(stones):
        t = R.uniform(0, math.tau); k = R.uniform(.6, .95)
        ball((cx + rx * k * math.cos(t), cy + ry * k * math.sin(t), .015), R.uniform(.025, .05), stone(), (1.2, 1, .6), .4)
    for _ in range(tufts):
        t = R.uniform(-.7, 2.3) if R.random() < .75 else R.uniform(0, math.tau)
        c, s = math.cos(t), math.sin(t); q = (abs(c) ** 3.2 + abs(s) ** 3.2) ** (-1 / 3.2) * .95
        tuft((cx + rx * c * q, cy + ry * s * q, 0), R.uniform(.12, .22))
    if straw:
        blades(cx, cy, rx * .85, ry * .85, straw)


def blades(cx, cy, rx, ry, count, z=.02, colors=("#ffd76a", "#dba53c")):
    vs, fs, ts = [], [], []
    for _ in range(count):
        a = R.uniform(0, math.tau); k = math.sqrt(R.random()); x, y = cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)
        t = R.uniform(0, math.pi); L = R.uniform(.06, .14); w = .013; c, s = math.cos(t), math.sin(t); i = len(vs); h = z + R.uniform(0, .02)
        vs += [P((x - c * L - s * w, y - s * L + c * w, h)), P((x + c * L - s * w, y + s * L + c * w, h)), P((x + c * L + s * w, y + s * L - c * w, h)), P((x - c * L + s * w, y - s * L - c * w, h))]
        v = R.uniform(.75, 1.15); ts += [(v, v, v, 1)] * 4; fs.append((i, i + 1, i + 2, i + 3))
    obj(vs, fs, mat(colors[0], colors[1], edge=0, vary=0, tint=True), tints=ts, fix=False)["soft"] = 1


def tuft(p, h, n=16, colors=("#a4cf45", "#6a9a2c"), spread=.8, w=.022, tip=None):
    """Blades of grass or rice leaning outwards from p."""
    vs, fs, ts = [], [], []
    for _ in range(n):
        a = R.uniform(0, math.tau); lean = R.uniform(.1, spread) * h; hh = h * R.uniform(.65, 1.1); c, s = math.cos(a), math.sin(a); bx, by = p[0] + c * .03, p[1] + s * .03
        i = len(vs); v = R.uniform(.75, 1.2)
        for t in (0, .35, .7, 1):
            x, y, z = bx + c * lean * t * t, by + s * lean * t * t, p[2] + hh * (t - .28 * t ** 3 * (lean / h)); q = w * (1 - t) + .002
            vs += [P((x - s * q, y + c * q, z)), P((x + s * q, y - c * q, z))]; b = v * (.75 + .6 * t); ts += [(b, b, b, 1)] * 2
        fs += [(i + k, i + k + 1, i + k + 3, i + k + 2) for k in (0, 2, 4)]
    obj(vs, fs, mat(colors[0], colors[1], edge=0, vary=0, tint=True), tints=ts, fix=False)["soft"] = 1


def bag(p, r=.2, tie=True, lying=False):
    """Rice sack: a plump pillow with gathered, tied corners."""
    def pillow(cx, cy, cz, a, b, c):
        vs, fs = [], []; n, m = 20, 28
        sg = lambda v, e: math.copysign(abs(v) ** e, v)
        for i in range(n + 1):
            u = -math.pi / 2 + math.pi * i / n
            for k in range(m):
                t = math.tau * k / m; q = 1 + .035 * noise.noise(Vector((math.cos(t) * 2, math.sin(t) * 2, u * 2 + cx * 9)))
                vs.append(P((cx + a * q * sg(math.cos(u), .55) * sg(math.cos(t), .7), cy + b * q * sg(math.cos(u), .55) * sg(math.sin(t), .7), cz + c * sg(math.sin(u), .75))))
        fs = [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k) for i in range(n) for k in range(m)]
        return obj(vs, fs, sack(), True)
    if lying:
        pillow(p[0], p[1], p[2] + r * .5, r * 1.45, r * .9, r * .5); beam((p[0] - r * .3, p[1] + r * .88, p[2] + r * .5), (p[0] + r * .3, p[1] + r * .88, p[2] + r * .5), .02, r * .4, mat("#3f7a4b", edge=0)); return
    pillow(p[0], p[1], p[2] + r * .95, r * .85, r * .72, r * .95)
    if tie:
        z = p[2] + r * 1.86
        lathe((p[0], p[1], z), [(r * .5, -.02), (r * .2, .035), (r * .2, .055), (r * .36, .12), (r * .28, .125), (0, .09)], sack()); lathe((p[0], p[1], z + .03), [(r * .21, 0), (r * .25, .012), (r * .21, .026)], mat("#a63c2c", edge=0))


# --- Rendering ---
def shoot(path, w, d, tall, res=3, samples=48, shadow=False, line=.62):
    """w, d: footprint in tiles centred on the origin; tall: game pixels above the middle.
    The picture is ((w+d)*24+60) wide; its bottom is (w+d)*12/2+22 px below the middle."""
    sc = bpy.context.scene
    wide = (w + d) * 24 + 60; below = (w + d) * 6 + 22; high = tall + below
    cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
    cam.type = "ORTHO"; cam.ortho_scale = max(wide, high) / PX; cam.clip_end = 200
    el = math.radians(30); back = Vector((math.cos(el) / math.sqrt(2), math.cos(el) / math.sqrt(2), math.sin(el)))
    rot = back.to_track_quat("Z", "Y"); up = rot @ Vector((0, 1, 0))
    co.rotation_mode = "QUATERNION"; co.rotation_quaternion = rot; co.location = back * 40 + up * ((tall - below) / 2 / PX)
    sc.render.resolution_x, sc.render.resolution_y = round(wide * res), round(high * res)
    sun = bpy.data.lights.new("s", "SUN"); so = bpy.data.objects.new("s", sun); sc.collection.objects.link(so)
    sun.energy = 3.6; sun.angle = .12; sun.color = (1, .90, .74)
    so.rotation_mode = "QUATERNION"; so.rotation_quaternion = P((.38, 1.0, 1.55)).to_track_quat("Z", "Y")
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.80, .84, 1, 1); bg.inputs[1].default_value = .85
    if shadow:
        g = obj([P((x, y, 0)) for x, y in ((-9, -9), (9, -9), (9, 9), (-9, 9))], [(0, 1, 2, 3)], mat("#ffffff", edge=0)); g.is_shadow_catcher = True
    passes(path, samples, line, g if shadow else None)


def passes(path, samples, line, ground=None):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.render.film_transparent = True; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.view_settings.view_transform = "Standard"; sc.render.threads_mode = "FIXED"; sc.render.threads = 2
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    # Second picture: a flat colour per object and face direction, to find the contours.
    ov = bpy.data.materials.new("id"); ov.use_nodes = True; n, l = ov.node_tree.nodes, ov.node_tree.links; n.clear()
    info, geo, e, out = (n.new("ShaderNode" + t) for t in ("ObjectInfo", "NewGeometry", "Emission", "OutputMaterial"))
    va = n.new("ShaderNodeVectorMath"); va.operation = "MULTIPLY_ADD"; va.inputs[1].default_value = (.22,) * 3
    cb = n.new("ShaderNodeCombineXYZ")
    for i, k in enumerate((1, 7.3, 23.7)):
        q = n.new("ShaderNodeMath"); q.operation = "MULTIPLY"; q.inputs[1].default_value = k; f = n.new("ShaderNodeMath"); f.operation = "FRACT"
        l.new(info.outputs["Random"], q.inputs[0]); l.new(q.outputs[0], f.inputs[0]); q2 = n.new("ShaderNodeMath"); q2.operation = "MULTIPLY_ADD"; q2.inputs[1].default_value = .55; q2.inputs[2].default_value = .22
        l.new(f.outputs[0], q2.inputs[0]); l.new(q2.outputs[0], cb.inputs[i])
    l.new(geo.outputs["Normal"], va.inputs[0]); l.new(cb.outputs[0], va.inputs[2]); l.new(va.outputs[0], e.inputs[0]); l.new(e.outputs[0], out.inputs[0])
    if ground:
        ground.hide_render = True
    for o in sc.objects:
        if o.get("soft"): o.hide_render = True
    bpy.context.view_layer.material_override = ov; sc.cycles.samples = 8; sc.cycles.use_denoising = False; sc.view_settings.view_transform = "Raw"
    sc.render.filepath = path[:-4] + "_id.png"; bpy.ops.render.render(write_still=True)
    ink(path, path[:-4] + "_id.png", line)


def ink(path, ids, strength):
    """Brown contour lines and a last colour push, so it sits with the painted sprites."""
    from PIL import Image, ImageFilter, ImageEnhance
    a = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255
    q = np.asarray(Image.open(ids).convert("RGBA")).astype(np.float32) / 255
    flat = q[..., :3] * q[..., 3:]
    e = np.zeros(flat.shape[:2], np.float32)
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        e = np.maximum(e, np.abs(flat - np.roll(flat, (dy, dx), (0, 1))).max(-1))
    e = np.clip((e - .10) / .22, 0, 1) * q[..., 3]
    e = np.asarray(Image.fromarray((e * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32) / 255
    brown = np.array([0x3a, 0x20, 0x12], np.float32) / 255
    k = np.clip(e * 1.5, 0, 1)[..., None] * strength
    col = a[..., :3] * (1 - k) + (a[..., :3] * .18 + brown * .55) * k
    solid = Image.fromarray((q[..., 3] * 255).astype(np.uint8))
    ring = np.asarray(solid.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32) / 255
    al = np.where(a[..., 3] < .05, 0, a[..., 3]); rim = np.clip(ring - q[..., 3], 0, 1) * .85
    total = np.clip(al + rim * (1 - al), 0, 1)
    col = np.where(total[..., None] > 0, (col * al[..., None] + brown * (rim * (1 - al))[..., None]) / np.maximum(total, 1e-4)[..., None], 0)
    im = Image.fromarray((np.dstack([np.clip(col, 0, 1), total]) * 255).astype(np.uint8))
    r, g, b, al2 = im.split(); c = Image.merge("RGB", (r, g, b)); c = ImageEnhance.Color(c).enhance(1.18); c = ImageEnhance.Contrast(c).enhance(1.06)
    c = c.filter(ImageFilter.UnsharpMask(1.2, 60, 2)); c.putalpha(al2); c.save(path)


def text(p, s, size, m, face="y"):
    """Flat lettering on a face that looks towards +y."""
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.size = size; c.extrude = .004; c.offset = size * .02; c.align_x = "CENTER"; c.align_y = "CENTER"
    o = bpy.data.objects.new(label(), c); c.materials.append(m); bpy.context.collection.objects.link(o)
    M = Matrix(((0, 0, 1), (1, 0, 0), (0, 1, 0))).to_4x4(); M.translation = P(p); o.matrix_world = M
    return o


def pillow(c, a, b, h, m, e=.55, lump=.035, n=20, k=28):
    """Soft filled bag: half sizes a (x), b (y), h (z) round the middle c."""
    vs = []; sg = lambda v, q: math.copysign(abs(v) ** q, v)
    for i in range(n + 1):
        u = -math.pi / 2 + math.pi * i / n
        for j in range(k):
            t = math.tau * j / k; q = 1 + lump * noise.noise(Vector((math.cos(t) * 2, math.sin(t) * 2, u * 2 + c[0] * 9 + c[1])))
            vs.append(P((c[0] + a * q * sg(math.cos(u), e) * sg(math.cos(t), .7), c[1] + b * q * sg(math.cos(u), e) * sg(math.sin(t), .7), c[2] + h * sg(math.sin(u), .75))))
    fs = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n) for j in range(k)]
    return obj(vs, fs, m, True)


def tilt(objs, about, axis, deg):
    """Turns objects round a point; axis in game directions."""
    bpy.context.view_layer.update()
    M = Matrix.Translation(P(about)) @ Matrix.Rotation(math.radians(deg), 4, P(axis)) @ Matrix.Translation(-P(about))
    for o in objs: o.matrix_world = M @ o.matrix_world


def shift(objs, d):
    bpy.context.view_layer.update()
    for o in objs: o.matrix_world = Matrix.Translation(P(d)) @ o.matrix_world


def plateau(pts, y, t, m, bevel=.02):
    """Flat shape cut from an outline of (x, z), t thick, lying across y."""
    k = len(pts); vs = [P((x, v, z)) for v in (y - t / 2, y + t / 2) for x, z in pts]
    return soften(obj(vs, [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m), bevel)


def shoot_icon(path, size=128, yaw=20, el=24, line=.6, samples=40):
    """Frames whatever has been modelled, trims it and fits it into a square."""
    from PIL import Image
    sc = bpy.context.scene; bpy.context.view_layer.update()
    a, b = math.radians(yaw), math.radians(el)
    back = P((math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b)))
    rot = back.to_track_quat("Z", "Y"); rt, up = rot @ Vector((1, 0, 0)), rot @ Vector((0, 1, 0))
    dg = bpy.context.evaluated_depsgraph_get(); us, vs = [], []
    for o in sc.objects:
        ev = o.evaluated_get(dg)
        for v in ev.bound_box:
            w = o.matrix_world @ Vector(v); us.append(w.dot(rt)); vs.append(w.dot(up))
    mid = rt * ((min(us) + max(us)) / 2) + up * ((min(vs) + max(vs)) / 2)
    cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
    cam.type = "ORTHO"; cam.ortho_scale = max(max(us) - min(us), max(vs) - min(vs)) * 1.12; co.rotation_mode = "QUATERNION"; co.rotation_quaternion = rot; co.location = mid + back * 40; cam.clip_end = 200
    for d, e_, ang in (((-.55, .8, 1.1), 3.7, .15), ((.9, .5, .3), .9, .6)):
        sun = bpy.data.lights.new("s", "SUN"); so = bpy.data.objects.new("s", sun); sc.collection.objects.link(so); sun.energy = e_; sun.angle = ang; sun.color = (1, .92, .78)
        so.rotation_mode = "QUATERNION"; so.rotation_quaternion = P(d).to_track_quat("Z", "Y")
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.84, .86, 1, 1); bg.inputs[1].default_value = .9
    sc.render.resolution_x = sc.render.resolution_y = size * 2
    passes(path, samples, line)
    im = Image.open(path); im = im.crop(im.getbbox()); im.thumbnail((size - 4, size - 4), Image.LANCZOS)
    out = Image.new("RGBA", (size, size)); out.paste(im, ((size - im.width) // 2, (size - im.height) // 2)); out.save(path)

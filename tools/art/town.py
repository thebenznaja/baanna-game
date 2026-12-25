"""Village buildings, signposts and roadside things: python tools/art/town.py OUTDIR [name ...]"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import noise
import farm as F

green = lambda g=0: mat("#3f7d62", "#2a5a48", g, rough=.6)
gold = lambda: mat("#e6b23a", "#b27c1e", rough=.35)


def window(x, y, z, w=.34, h=.42, axis=0, trim=green):
    """Four panes in a frame, on a wall facing y+ (axis 0) or x+ (axis 1)."""
    f = (lambda a0, a1, b0, b1, d0, d1, m, k=.01: box(x + a0, x + a1, y + d0, y + d1, z + b0, z + b1, m, k)) if axis == 0 else (lambda a0, a1, b0, b1, d0, d1, m, k=.01: box(x + d0, x + d1, y + a0, y + a1, z + b0, z + b1, m, k))
    f(-w / 2, w / 2, 0, h, .0, .03, mat("#f6cf7c", "#d99f48", rough=.3, edge=0, glow=.25))
    for a in (-w / 2, 0, w / 2): f(a - .022, a + .022, -.03, h + .03, .02, .06, trim)
    for b in (0, h / 2, h): f(-w / 2 - .03, w / 2 + .03, b - .022, b + .022, .02, .065, trim)


def coin(p, r, axis=0):
    o = lathe((0, 0, 0), [(0, -.03), (r, -.03), (r, .03), (r * .82, .045), (r * .82, .03), (0, .03)], gold(), 36)
    o.matrix_world = Matrix.Translation(P(p)) @ (Matrix.Rotation(math.pi / 2, 4, "X") if axis == 0 else Matrix.Rotation(math.pi / 2, 4, "Y"))


def bank():
    """Little teak bank: green trim, porch with two posts, a big baht coin."""
    F.OUT = None
    dirt(1.62, 1.2, tufts=16, straw=20)
    box(-1.3, 1.3, -.86, .56, 0, .22, mat("#b9ab97", "#8f8170", scale=1.3), .03); box(-.52, .52, .5, 1.0, 0, .12, mat("#c4b7a3", "#978a78"), .03)
    z0, z1 = .22, 1.42
    box(-1.12, 1.12, -.8, .34, z0, z1, mat("#5a3a22", edge=0)); cream = lambda g=0: mat("#ecd9ad", "#c9ad78", g)
    F.board_wall(0, .36, -1.18, 1.18, z0 + .34, z1, cream); F.board_wall(1, 1.16, -.82, .38, z0 + .34, z1, cream)
    F.plank_wall(0, .37, -1.18, 1.18, z0, z0 + .34, green); F.plank_wall(1, 1.17, -.82, .38, z0, z0 + .34, green)
    for x in (-1.18, 1.18): box(x - .05, x + .05, .33, .45, z0, z1, green)
    box(1.12, 1.24, -.86, -.76, z0, z1, green)
    box(-.24, .24, .38, .43, z0, 1.12, deep); box(-.19, .19, .42, .45, z0 + .06, 1.06, wood); box(-.14, .14, .44, .462, .74, 1.0, mat("#f6cf7c", "#d99f48", glow=.25, edge=0)); ball((.13, .47, .66), .03, gold())
    window(-.72, .37, .72); window(.72, .37, .72); window(1.17, -.24, .72, .4, .42, 1)
    for x in (-.5, .5): box(x - .05, x + .05, .86, .96, .12, 1.34, green)
    ze, rise, ye = 1.40, .78, .98
    roof = lambda: mat("#4c7f63", "#33604a", 0, spot="#86917a", spots=.3, rough=.6, edge=.5)
    F.gable(1.16, -.82, .38, z1, .62, cream)
    tin_roof(-1.36, 1.36, -.22, ze + rise, .62, ze + .02, roof(), 15); tin_roof(-1.36, 1.36, -.22, ze + rise, -1.06, ze + .02, roof(), 15)
    beam((1.38, .64, ze), (1.38, -.22, ze + rise + .03), .05, .12, pale); beam((1.38, -1.08, ze), (1.38, -.22, ze + rise + .03), .05, .12, pale)
    tube((-1.4, -.22, ze + rise + .03), (1.4, -.22, ze + rise + .03), .06, green)
    # Porch roof with the coin above it.
    tin_roof(-.68, .68, .36, 1.62, 1.08, 1.34, roof(), 9); box(-.62, .62, .94, 1.0, 1.28, 1.36, pale)
    box(-.42, .42, .60, .68, 1.62, 2.10, pale, .03); box(-.48, .48, .57, .71, 2.08, 2.16, green); coin((0, .73, 1.86), .2, 1)
    beam((-.05, .775, 1.75), (-.05, .775, 1.98), .03, .02, deep); beam((-.06, .775, 1.97), (.07, .775, 1.93), .03, .02, deep); beam((.07, .775, 1.94), (-.05, .775, 1.865), .03, .02, deep); beam((-.05, .775, 1.87), (.09, .775, 1.82), .03, .02, deep); beam((.09, .775, 1.82), (-.06, .775, 1.75), .03, .02, deep)
    for x in (-.86, .86):
        lathe((x, .78, 0), [(0, 0), (.13, 0), (.18, .16), (.2, .24), (.16, .24), (0, .2)], clay()); tuft((x, .78, .2), .34, 34, ("#79b244", "#3e7a2c"), .8, .035)
        for i in range(7): ball((x + R.uniform(-.13, .13), .78 + R.uniform(-.13, .13), .44 + R.uniform(-.05, .1)), .035, mat(("#e86a8a", "#fbe9c8", "#e6453c")[i % 3], edge=0))
    shoot(OUT("bank"), 3, 2, 116)


def workshop():
    """Open carpenter's shed: posts, tin roof, bench, planks and a saw sign."""
    dirt(1.62, 1.2, tufts=16, straw=160)
    z1 = 1.5
    F.plank_wall(0, -.78, -1.2, 1.2, .04, z1, grey); F.board_wall(1, -1.2, -.78, .2, .04, 1.0, grey)
    for x in (-1.2, 0, 1.2):
        for y in (-.78, .74): box(x - .06, x + .06, y - .06, y + .06, 0, z1 + (.0 if y > 0 else .42), deep)
    for y, z in ((.74, z1), (-.78, z1 + .42)): beam((-1.36, y, z), (1.36, y, z), .08, .1, wood)
    for x in (-1.28, -.4, .4, 1.28): beam((x, -1.0, z1 + .52), (x, 1.06, z1 - .02), .06, .08, deep)
    tin_roof(-1.42, 1.42, -1.04, z1 + .58, 1.12, z1 + .02, tin(), 17, 3)
    # Tools on the wall, bench with a half-made stool, a vice and shavings.
    for i in range(6): x = -.95 + i * .32; box(x - .02, x + .02, -.75, -.71, .86, 1.16, pale); box(x - (.07 if i % 2 else .04), x + (.07 if i % 2 else .04), -.74, -.70, 1.12, 1.22, steel(), .01)
    for x in (-.86, .14):
        for y in (-.12, .28): box(x - .045, x + .045, y - .045, y + .045, 0, .5, wood)
    box(-1.0, .28, -.2, .36, .5, .58, pale); box(-.96, .24, -.1, .26, .14, .18, wood); blades(-.3, .5, .7, .4, 260, .03, ("#ffe0a0", "#e0a95c"))
    for a in (-.62, -.38):
        for b in (-.04, .16): box(a - .02, a + .02, b - .02, b + .02, .58, .82, wood)
    box(-.68, -.32, -.1, .22, .82, .87, wood); box(.06, .22, .24, .42, .5, .68, iron()); beam((-.12, .02, .60), (.02, .22, .60), .05, .07, deep)
    # Planks leaning and stacked.
    for i in range(5): beam((.62 + i * .13, -.30 - (i % 2) * .05, .02), (.66 + i * .13, -.70, 1.34 - (i % 3) * .14), .11, .035, (pale, wood)[i % 2], up=(0, 1, .3))
    for k in range(4):
        for i in range(4): box(.42 + (k % 2) * .02, 1.42, .56 + i * .125, .56 + i * .125 + .115, .03 + k * .09, .03 + k * .09 + .075, (wood, pale, deep)[(i + k) % 3], .01)
    tube((-1.2, .98, .12), (-.62, 1.06, .12), .11, deep, seg=18); ball((-.62, 1.06, .12), .1, pale(), (.1, 1, 1))
    # The saw sign.
    box(-.56, .56, 1.12, 1.18, z1 - .30, z1 - .02, pale, .03)
    beam((-.38, 1.2, z1 - .19), (.14, 1.2, z1 - .15), .02, .10, steel(), up=(0, 0, 1)); box(.14, .34, 1.185, 1.215, z1 - .23, z1 - .08, deep, .02)
    shoot(OUT("workshop"), 3, 2, 112)


def _sign(name, emblem):
    """Teak board on two posts with a small roof."""
    dirt(.5, .32, tufts=5, stones=3)
    for x in (-.36, .36): box(x - .045, x + .045, -.045, .045, 0, 1.12, deep)
    box(-.44, .44, .02, .08, .50, 1.0, pale, .03)
    for z in (.5, 1.0): box(-.47, .47, .0, .10, z - .03, z + .03, wood)
    for s in (-1, 1): beam((-.56, s * .16 + .03, 1.06), (.56, s * .16 + .03, 1.06), .24, .035, wood, up=(0, -s * .55, 1))
    emblem(lambda x, z: (x, .09, z + .75))
    shoot(OUT("sign_" + name), 1, 1, 66)


def sign_library():
    def e(q):
        for s in (-1, 1):
            beam(q(s * .015, -.10), q(s * .24, -.05), .05, .03, mat("#3f6e9a", "#2a4f74")); beam(q(s * .01, .02), q(s * .23, .07), .05, .19, mat("#fff3d6", "#e2cfa0", edge=.1))
            for k in range(3): beam(tuple(a + b for a, b in zip(q(s * .05, .07 - k * .05), (0, .03, 0))), tuple(a + b for a, b in zip(q(s * .19, .10 - k * .05), (0, .03, 0))), .01, .012, wood)
    _sign("library", e)


def sign_clinic():
    def e(q):
        x, y, z = q(0, 0); box(-.30, .30, y - .01, y + .015, z - .19, z + .19, mat("#f6efe0", "#dcd0b8"), .02)
        box(-.055, .055, y, y + .04, z - .15, z + .15, mat("#d2382f", "#a02820"), .012); box(-.15, .15, y, y + .04, z - .055, z + .055, mat("#d2382f", "#a02820"), .012)
    _sign("clinic", e)


def sign_coop():
    def e(q):
        x, y, z = q(0, -.02); lathe((0, y + .08, z - .16), [(0, 0), (.13, 0), (.19, .13), (.16, .13), (0, .1)], mat("#c08b45", "#8c5e28", scale=3))
        for k, a in (("cabbage", -.09), ("tomato", .03), ("corn", .11), ("tomato", -.02)): F.fruit(k, (a, y + .10, z - .02 + (.05 if a == -.02 else 0)), .075)
    _sign("coop", e)


def sign_garden():
    def e(q):
        x, y, z = q(0, 0)
        for i in range(8): t = i * math.tau / 8; ball((.12 * math.cos(t), y + .03, z + .12 * math.sin(t)), .072, mat("#ee7fa2", "#cc4f7c", edge=.1), (1, .4, 1))
        ball((0, y + .05, z), .07, gold(), (1, .5, 1))
    _sign("garden", e)


# --- Roadside things, seen from the front at eye height ---
def side(name, yaw=24, el=5, size=520): shoot_icon(OUT(name), size, yaw, el, .5, 40)


def leaves(points, colors, size=.12, out=(0, 0, 0)):
    """A cloud of small leaves; points: (x, y, z, shade)."""
    for n, (a, b) in enumerate(colors):
        vs, fs, ts = [], [], []
        for x, y, z, k in points[n::len(colors)]:
            t, u = R.uniform(0, math.tau), R.uniform(-.6, .6); L, w = size * R.uniform(.7, 1.3), size * .42; dx, dy, dz = math.cos(t) * math.cos(u) * L, math.sin(t) * math.cos(u) * L, math.sin(u) * L
            i = len(vs); vs += [P((x, y, z)), P((x + dx * .5 - dy / L * w, y + dy * .5 + dx / L * w, z + dz * .5 + w * .3)), P((x + dx, y + dy, z + dz)), P((x + dx * .5 + dy / L * w, y + dy * .5 - dx / L * w, z + dz * .5 + w * .3))]
            v = k * R.uniform(.8, 1.15); ts += [(v, v, v, 1)] * 4; fs.append((i, i + 1, i + 2, i + 3))
        obj(vs, fs, mat(a, b, edge=0, vary=0, tint=True), tints=ts, fix=False)["soft"] = 1


def palm():
    top = Vector((.30, 0, 6.0)); at = lambda t: (.30 * t ** 2 + .22 * math.sin(t * 3), 0, 6.0 * t)
    for i in range(26): t = i / 26; tube(at(t), at(t + 1 / 26), .17 * (1 - .38 * t) + (.10 * (1 - t * 6) if t < 1 / 6 else 0), mat("#a98a62", "#7a5c3c"), .155 * (1 - .38 * t) + (.08 * (1 - t * 6) if t < 1 / 6 else 0))
    c = at(1)
    for i in range(26):
        a = i * 2.4 + R.uniform(-.2, .2); up = [1.25, .75, .3, -.15][i % 4] + R.uniform(-.1, .1); L = R.uniform(2.0, 2.45); pts = []
        for k in range(26):
            t = k / 25; r = L * (t - .16 * t * t) * math.cos(up * .8); z = L * (math.sin(up) * t - (.62 + .25 * math.cos(up)) * t * t); pts.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a), c[2] + .05 + z))
        vs, fs, ts = [], [], []
        for k in range(1, 26):
            x, y, z = pts[k]; t = k / 25; l = .62 * math.sin(math.pi * min(1, t * .82 + .16)); shade = R.uniform(.75, 1.1) * (.7 + .4 * (z - c[2] + 1.5) / 3)
            for s in (-1, 1):
                for h in (0, .5):
                    ox, oy = -math.sin(a) * s, math.cos(a) * s; px = [p + (q - p) * h for p, q in zip(pts[k - 1], pts[k])]
                    e = (px[0] + ox * l * .72 + math.cos(a) * l * .5, px[1] + oy * l * .72 + math.sin(a) * l * .5, px[2] - l * .55); m = tuple((p + q) / 2 + (.06 * l if j == 2 else 0) for j, (p, q) in enumerate(zip(px, e)))
                    i0 = len(vs); w = .05; vs += [P((px[0] - math.cos(a) * w, px[1] - math.sin(a) * w, px[2])), P((px[0] + math.cos(a) * w, px[1] + math.sin(a) * w, px[2])), P((m[0] + math.cos(a) * w, m[1] + math.sin(a) * w, m[2])), P((m[0] - math.cos(a) * w, m[1] - math.sin(a) * w, m[2])), P(e)]
                    ts += [(shade,) * 3 + (1,)] * 5; fs += [(i0, i0 + 1, i0 + 2, i0 + 3), (i0 + 3, i0 + 2, i0 + 4)]
        obj(vs, fs, mat("#93bf48", "#4f8a2e", edge=0, vary=0, tint=True), tints=ts, fix=False)["soft"] = 1
        for k in range(0, 24, 3): tube(pts[k], pts[k + 2 if k < 23 else 25], .03, mat("#a9b94f", "#7f9438", edge=0), .02, 8)["soft"] = 1
    for i in range(7): a = i * .9; ball((c[0] + .24 * math.cos(a), c[1] + .24 * math.sin(a), c[2] - .16 - .1 * (i % 2)), .155, mat("#9aa83e", "#6d7a28"), (1, 1, 1.2), .15)
    for i in range(9): tuft((R.uniform(-.4, .4), R.uniform(-.2, .3), 0), .3, 14)
    side("palm")


def flame():
    """Flame tree: umbrella crown in red over a grey-brown trunk."""
    bark = mat("#8f6f52", "#604630"); tips = []
    tube((0, 0, 0), (.1, 0, 1.3), .24, bark, .17); 
    for i in range(7): t = i * .9; tube((.36 * math.cos(t), .36 * math.sin(t), -.02), (0, 0, .42), .07, bark, .12)
    for i in range(6):
        a = i * math.tau / 6 + .3; m = (.1 + .8 * math.cos(a), .8 * math.sin(a), 2.25); tube((.1, 0, 1.25), m, .13, bark, .08)
        for s in (-.4, .4): e = (.1 + 1.75 * math.cos(a + s), 1.75 * math.sin(a + s), 2.8 + R.uniform(-.1, .2)); tube(m, e, .075, bark, .03); tips.append(e)
    blobs = [(x, y, z + .1, .72) for x, y, z in tips] + [(.1 + R.uniform(-1.2, 1.2), R.uniform(-1.2, 1.2), R.uniform(3.0, 3.35), .85) for _ in range(12)]
    red, leaf = [], []
    for _ in range(15000):
        x, y, z, r = R.choice(blobs); t, u = R.uniform(0, math.tau), R.uniform(-1, 1); q = math.sqrt(1 - u * u); k = R.uniform(.72, 1.04)
        px, py, pz = x + r * k * q * math.cos(t), y + r * k * q * math.sin(t), z + r * .55 * k * u; shade = .5 + .36 * (u + 1) / 1.4 + .16 * (pz - 2.6)
        (red if u > -.15 and noise.noise(Vector((px * 1.7, py * 1.7, pz * 2))) > -.32 else leaf).append((px, py, pz, shade))
    leaves(red, (("#e8482a", "#b82c18"), ("#f4672f", "#cf3f1d"), ("#ff8c46", "#e45a26")), .13); leaves(leaf, (("#6f9f3c", "#3d6b28"), ("#8ab548", "#557f2f")), .15)
    for i in range(10): tuft((R.uniform(-.6, .6), R.uniform(-.2, .5), 0), .26, 12)
    leaves([(R.uniform(-1.6, 1.6), R.uniform(-.4, .9), .03, 1) for _ in range(120)], (("#e8482a", "#b82c18"),), .08)
    side("flame")


def pole():
    c = mat("#c1b49f", "#94866f", 2); tube((0, 0, 0), (0, 0, 7.6), .15, c, .10)
    for z in (6.9, 6.3): box(-1.05, 1.05, -.13, -.03, z - .06, z + .06, wood)
    for x in (-.95, -.4, .4, .95): lathe((x, -.08, 6.96), [(0, 0), (.05, 0), (.075, .06), (.05, .1), (.07, .15), (0, .2)], mat("#8d5a3a", "#5f3822", rough=.25))
    for s in (-1, 1): beam((s * .6, -.08, 6.85), (0, -.05, 6.4), .04, .05, iron())
    for i in range(5): tuft((R.uniform(-.25, .25), R.uniform(0, .2), 0), .3, 14)
    side("pole", 0)


def gate():
    for x in (-1.05, 1.05):
        tube((x, 0, 0), (x, 0, 2.5), .12, deep, .10); lathe((x, 0, 0), [(.0, 0), (.22, 0), (.2, .2), (.12, .24)], stone())
    box(-1.3, 1.3, -.05, .07, 1.38, 2.2, pale, .04)
    for z in (1.36, 2.2): box(-1.36, 1.36, -.08, .12, z - .05, z + .05, wood)
    for s in (-1, 1): thatch(-1.62, 1.62, 0, 2.86, s * .5, 2.42, 3, 170, mat("#cf9c58", "#a06c34", edge=0, vary=0, tint=True))
    tube((-1.66, 0, 2.9), (1.66, 0, 2.9), .05, bamboo, knots=.4)
    for x in (-1.05, 1.05):
        for i in range(26): ball((x + R.uniform(-.24, .24), .12 + R.uniform(-.1, .14), .32 + R.uniform(-.28, .34)), R.uniform(.05, .08), mat(("#ea5f86", "#f59ab4", "#7fb045", "#578a34", "#fff0c8")[i % 5], edge=0))
        for _ in range(4): tuft((x + R.uniform(-.3, .3), .2, 0), .3, 14)
    side("gate", 8, 4)


def sala():
    """Waterside pavilion on posts with a layered roof."""
    for x in (-1.3, 0, 1.3):
        for y in (-.9, .9): tube((x, y, -.5), (x, y, .55), .09, deep)
    for i in range(18): box(-1.6 + i * .178, -1.6 + i * .178 + .17, -1.2, 1.2, .5, .58, wood, .01)
    for x in (-1.3, 1.3):
        for y in (-.9, .9): box(x - .07, x + .07, y - .07, y + .07, .58, 2.3, deep)
    for y in (-.9,): 
        for z in (.98, 1.2): box(-1.3, 1.3, y - .03, y + .03, z - .035, z + .035, pale)
        for i in range(14): box(-1.22 + i * .185, -1.18 + i * .185, y - .02, y + .02, .58, 1.2, pale, .005)
    for z in (.98, 1.2): box(1.27, 1.33, -.9, .9, z - .035, z + .035, pale)
    box(-1.1, 1.1, -.8, -.45, .86, .92, pale); 
    for y in (-.98, .98): box(-1.5, 1.5, y - .05, y + .05, 2.24, 2.36, wood)
    red = lambda: mat("#b5452f", "#83301f", 0, spot="#8d8a80", spots=.3, rough=.55)
    for x in (-1.5, 1.5): F.gable(x, -.95, .95, 2.34, .78, pale)
    for s in (-1, 1): tin_roof(-1.75, 1.75, 0, 3.24, s * 1.35, 2.2, red(), 18, 3); beam((1.78, s * 1.38, 2.18), (1.78, 0, 3.3), .05, .13, gold())
    tube((-1.8, 0, 3.28), (1.8, 0, 3.28), .06, gold()); 
    for x in (-1.8, 1.8): beam((x, 0, 3.26), (x * 1.06, 0, 3.62), .05, .06, gold())
    ball((.4, .5, 1.95), .13, mat("#ffd27a", glow=.8, edge=0), (1, 1, 1.2)); tube((.4, .5, 2.05), (.4, .5, 2.4), .01, iron())
    for i in range(3): beam((-.3, 1.2 + i * .16, .42 - i * .2), (.3, 1.2 + i * .16, .42 - i * .2), .15, .05, wood)
    side("sala", 32, 9, 600)


# name: (w, d, tall) of the pictures for the village map, packed by atlas.py.
places = {"bank": (3, 2, 116), "workshop": (3, 2, 112), "sign_library": (1, 1, 66), "sign_clinic": (1, 1, 66), "sign_coop": (1, 1, 66), "sign_garden": (1, 1, 66)}

names = ["bank", "workshop", "sign_library", "sign_clinic", "sign_coop", "sign_garden", "palm", "flame", "pole", "gate", "sala"]
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    OUT = lambda n: os.path.join(out, n + ".png")
    for name in sys.argv[2:] or names:
        reset(); globals()[name]()

"""Buildings and trees for the walk-through village: python tools/art/zones.py OUTDIR [name ...]
Modelled at the farm's scale and drawn 1.7 times larger, so the doors fit the people."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import noise
import farm as F, town as T
from town import green, gold, window, leaves

cream = lambda g=0: mat("#f0dfb8", "#cfb585", g)
white = lambda g=0: mat("#f5eee0", "#d9cdb8", g)
plaster = lambda: mat("#f6f0e2", "#e2d6c0", scale=.6, vary=.03)
base = lambda g=0: mat("#c0b29c", "#978976", scale=1.3)
PINK = ("#f58cae", "#d95c88"); ORANGE = ("#ea7434", "#c04c1f"); BLUE = ("#5f8fb4", "#3f6a8e"); BROWN = ("#a8643a", "#7b4425")


def tiles(a0, a1, prof, color, rows=9, axis=0, step=.032):
    """Scalloped clay tiles over a curved slope. prof: (across, z) from ridge to eave; axis 1: the ridge runs along y."""
    cols = max(4, round((a1 - a0) / .115)); nu, nv = cols * 6, rows * 6
    seg = [math.hypot(q[0] - p[0], q[1] - p[1]) for p, q in zip(prof, prof[1:])]; total = sum(seg)
    def at(t):
        d = t * total
        for (p, q), s in zip(zip(prof, prof[1:]), seg):
            if d <= s + 1e-6: k = d / s; return p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k
            d -= s
        return prof[-1]
    vs, fs, ts = [], [], []
    shade = {}
    for j in range(nv + 1):
        for i in range(nu + 1):
            c = i / 6; v = j / 6
            half = .5 * (int(v) % 2); u = (c + half) % 1; low = .22 * (1 - math.sqrt(max(0, 1 - (2 * u - 1) ** 2)))
            f = (v + low) % 1; row = int(v + low); w, z = at(min(1, v / rows))
            key = (row, int(c + half)); s = shade.setdefault(key, R.uniform(.80, 1.12)); s *= .62 + .5 * min(1, f * 2.2)
            h = step * f + .02 * math.sin(math.pi * u)
            a = a0 + (a1 - a0) * i / nu
            vs.append(P((a, w, z + h) if axis == 0 else (w, a, z + h))); ts.append((s, s, s, 1))
    for j in range(nv):
        for i in range(nu): q = j * (nu + 1) + i; fs.append((q, q + 1, q + nu + 2, q + nu + 1))
    obj(vs, fs, mat(color[0], color[1], scale=.7, edge=0, vary=0, tint=True), True, tints=ts, fix=False)


def slope(y0, z0, y1, z1, sag=.08, n=6):
    return [(y0 + (y1 - y0) * t, z0 + (z1 - z0) * t - sag * math.sin(math.pi * t)) for t in [i / n for i in range(n + 1)]]


def finial(p, d, h=.42, m=gold):
    """Curved horn at a roof tip; d: way it leans in x, y."""
    q = [(p[0] + d[0] * .16 * math.sin(t * 2.4), p[1] + d[1] * .16 * math.sin(t * 2.4), p[2] + h * t) for t in [i / 7 for i in range(8)]]
    for i in range(7): tube(q[i], q[i + 1], .045 * (1 - i / 8), m(), .045 * (1 - (i + 1) / 8), 10)


def door(x, y, z0, z1, w=.6, m=deep, frame=wood, panel_=wood):
    """Double door standing open a little, on a wall facing y+."""
    box(x - w / 2, x + w / 2, y - .02, y + .02, z0, z1, mat("#3a2417", edge=0), .005)
    for s in (-1, 1): beam((x + s * w / 2, y + .03, (z0 + z1) / 2), (x + s * w * .56, y + .30, (z0 + z1) / 2), .035, z1 - z0 - .02, m)
    for s in (-1, 1): box(x + s * w / 2 - .045 + s * .03, x + s * w / 2 + .045 + s * .03, y - .02, y + .07, z0, z1 + .05, frame)
    box(x - w / 2 - .12, x + w / 2 + .12, y - .02, y + .09, z1, z1 + .09, frame)
    ball((x, y + .03, z0 + .62), .001, gold())


def pot(x, y, k=1, colors=("#e86a8a", "#fbe9c8", "#e6453c")):
    lathe((x, y, 0), [(0, 0), (.12 * k, 0), (.17 * k, .15 * k), (.19 * k, .23 * k), (.15 * k, .23 * k), (0, .2 * k)], clay()); tuft((x, y, .19 * k), .32 * k, 30, ("#79b244", "#3e7a2c"), .8, .035)
    for i in range(9): ball((x + R.uniform(-.15, .15) * k, y + R.uniform(-.15, .15) * k, .42 * k + R.uniform(-.06, .12)), .042 * k, mat(colors[i % len(colors)], edge=0))


def steps(x, y, n=2, w=.9, h=.11, m=None):
    for i in range(n): box(x - w / 2, x + w / 2, y + i * .17, y + (i + 1) * .17 + .03, 0, h * (n - i), m or base(), .025)


def walls(w, y0, y1, z0, z1, low, high, post, split=.4):
    """Clad box: front (y1) and right side, lower part in another colour."""
    box(-w + .06, w - .06, y0 + .04, y1 - .04, z0, z1, mat("#5a3a22", edge=0))
    zs = z0 + split
    F.board_wall(0, y1, -w, w, zs, z1, high); F.board_wall(1, w, y0, y1, zs, z1, high)
    F.plank_wall(0, y1 + .01, -w, w, z0, zs, low); F.plank_wall(1, w + .01, y0, y1, z0, zs, low)
    for x in (-w, w): box(x - .055, x + .055, y1 - .04, y1 + .07, z0, z1, post)
    box(w - .05, w + .07, y0 - .02, y0 + .08, z0, z1, post)
    box(-w - .03, w + .06, y1 + .0, y1 + .05, zs - .03, zs + .03, post); box(w, w + .05, y0, y1, zs - .03, zs + .03, post)


def clinic():
    """White boards, blue tiles, red cross over the porch."""
    dirt(1.66, 1.24, tufts=16, straw=10); box(-1.34, 1.34, -.9, .52, 0, .2, base(), .03); steps(0, .5, 2, 1.1)
    blue = lambda g=0: mat("#4f86ab", "#35627f", g)
    walls(1.2, -.82, .36, .2, 1.5, blue, white, blue)
    door(0, .39, .2, 1.24, .56, blue, white); window(-.78, .40, .72, .4, .46, 0, blue); window(.78, .40, .72, .4, .46, 0, blue); window(1.24, -.24, .72, .44, .46, 1, blue)
    F.gable(1.2, -.82, .36, 1.5, .66, white)
    for s, k in ((1, 1), (-1, .74)): tiles(-1.42, 1.42, slope(-.23, 2.28, -.23 + s * .92 * k, 2.28 - .84 * k), BLUE, 8)
    tube((-1.46, -.23, 2.31), (1.46, -.23, 2.31), .06, white())
    for s, k in ((1, 1), (-1, .74)): beam((1.45, -.23 + s * .94 * k, 2.32 - .86 * k), (1.45, -.23, 2.32), .05, .13, white)
    for x in (-.52, .52): box(x - .05, x + .05, .90, 1.0, .1, 1.5, white)
    beam((-.7, .95, 1.52), (.7, .95, 1.52), .08, .1, blue); tiles(-.76, .76, slope(.34, 1.86, 1.12, 1.52, .03), BLUE, 4)
    box(-.34, .34, .98, 1.04, 1.62, 2.24, white, .04); r = mat("#d8382e", "#ab2620", vary=0); box(-.075, .075, 1.04, 1.075, 1.70, 2.16, r, .015); box(-.23, .23, 1.04, 1.075, 1.855, 2.005, r, .015)
    pot(-.95, .82, 1, ("#fff6e4", "#f7b9c8", "#fff6e4")); pot(.95, .82, 1, ("#fff6e4", "#f7b9c8", "#fff6e4"))
    box(1.3, 1.52, -.5, .2, .3, .36, wood); box(1.32, 1.36, -.46, -.4, 0, .3, wood); box(1.46, 1.5, .1, .16, 0, .3, wood)
    shoot(OUT("clinic"), 3, 2, 122)


def library():
    """Two-storey teak library with a balcony and an open-book sign."""
    dirt(1.66, 1.24, tufts=18, straw=10); box(-1.32, 1.32, -.9, .52, 0, .2, base(), .03); steps(0, .5, 2, 1.1)
    walls(1.18, -.82, .34, .2, 1.42, deep, wood, deep, .36)
    door(0, .37, .2, 1.2, .56, green, pale); window(-.76, .38, .66, .42, .5); window(.76, .38, .66, .42, .5); window(1.22, -.24, .66, .5, .5, 1)
    # Upper room, set back behind a railing.
    tiles(-1.4, 1.4, slope(.10, 1.72, 1.0, 1.40, .03), BROWN, 5); 
    for x in (-.55, .55): box(x - .05, x + .05, .82, .92, .1, 1.42, deep)
    walls(.86, -.78, .12, 1.42, 2.3, wood, cream, deep, .3); window(-.42, .16, 1.80, .36, .36); window(.42, .16, 1.80, .36, .36); window(.90, -.32, 1.80, .4, .36, 1)
    F.gable(.86, -.78, .12, 2.3, .52, cream)
    for s, k in ((1, 1), (-1, .66)): tiles(-1.08, 1.08, slope(-.33, 2.96, -.33 + s * .82 * k, 2.96 - .72 * k), BROWN, 7)
    tiles(.88, 1.42, slope(-.23, 1.78, -.23 + 1.1, 1.42, .02), BROWN, 5); 
    tube((-1.1, -.33, 2.99), (1.1, -.33, 2.99), .055, deep)
    for s in (1, -1): beam((1.1, -.33 + s * .84 * (1 if s > 0 else .66), 3.0 - .76 * (1 if s > 0 else .66)), (1.1, -.33, 3.0), .05, .12, pale); finial((1.12 * s, -.33, 2.98), (s, 0), .3, pale)
    box(-.5, .5, .96, 1.02, 1.30, 1.84, pale, .04); paper = mat("#fff6dc", "#e8d8ae", edge=.1); ink_ = mat("#3f6e9a", "#2a4f74")
    for s in (-1, 1): beam((s * .02, 1.05, 1.50), (s * .38, 1.05, 1.58), .05, .34, ink_, up=(0, 0, 1)); beam((s * .02, 1.08, 1.53), (s * .35, 1.08, 1.61), .04, .27, paper, up=(0, 0, 1))
    for s in (-1, 1):
        for k in range(3): beam((s * .07, 1.105, 1.62 - k * .07), (s * .29, 1.105, 1.67 - k * .07), .01, .014, wood)
    pot(-.95, .8, 1, ("#ffd95e", "#fff0b8", "#f5a63c")); pot(.95, .8, 1, ("#ffd95e", "#fff0b8", "#f5a63c"))
    shoot(OUT("library"), 3, 2, 146)


def coop():
    """Farmers' cooperative: open front with scales, sacks and crates."""
    dirt(1.86, 1.24, tufts=16, straw=180); box(-1.6, 1.6, -.92, .5, 0, .14, base(), .03)
    F.plank_wall(0, -.8, -1.5, 1.5, .14, 1.6, wood); F.board_wall(1, 1.5, -.82, .1, .14, 1.5, green); F.board_wall(1, -1.5, -.82, .4, .14, 1.5, green)
    for x in (-1.5, -.5, .5, 1.5): box(x - .06, x + .06, .36, .48, .14, 1.6, deep)
    beam((-1.66, .42, 1.6), (1.66, .42, 1.6), .1, .12, deep)
    red = lambda: mat("#4c8f6a", "#33684c", 0, spot="#8c9a80", spots=.28, rough=.6, edge=.5)
    F.gable(1.5, -.86, .44, 1.52, .64, green)
    tin_roof(-1.74, 1.74, -.2, 2.3, .82, 1.6, red(), 21, 3); tin_roof(-1.74, 1.74, -.2, 2.3, -.9, 1.77, red(), 21, 2); tube((-1.78, -.2, 2.33), (1.78, -.2, 2.33), .06, deep)
    for s, k in ((1, 1), (-1, .70)): beam((1.76, -.2 + s * 1.02 * k, 2.35 - .75 * k), (1.76, -.2, 2.35), .05, .12, pale)
    # Counter with produce; sacks; crates outside.
    box(-.42, .42, .10, .44, .14, .66, wood); box(-.5, .5, .06, .5, .66, .73, pale)
    for i, k in enumerate(("cabbage", "tomato", "corn", "tomato", "cabbage")): F.fruit(k, (-.36 + i * .18, .3, .80), .10)
    for q in ((-1.22, .1, .14), (-.86, .14, .14), (-1.04, -.2, .14), (-1.04, .1, .5), (1.2, -.2, .14), (.88, -.1, .14)): bag(q, .24)
    for x, y, k in ((1.02, .78, "tomato"), (1.52, .72, "cabbage"), (-1.3, .8, "corn")):
        for z in (.05, .16, .27): 
            for a in (-1, 1): box(x - .22, x + .22, y + a * .17 - .015, y + a * .17 + .015, z - .04, z + .04, pale, .008); box(x + a * .22 - .015, x + a * .22 + .015, y - .17, y + .17, z - .04, z + .04, pale, .008)
        for i in range(9): F.fruit(k, (x - .13 + (i % 3) * .13, y - .10 + (i // 3) * .10, .30), .075)
    box(-.72, .72, .86, .92, 1.42, 1.92, pale, .04); lathe((0, .95, 1.52), [(0, 0), (.18, 0), (.25, .16), (.21, .16), (0, .12)], mat("#c08b45", "#8c5e28", scale=3))
    for i, k in enumerate(("cabbage", "tomato", "corn")): F.fruit(k, (-.12 + i * .12, .98, 1.72), .1)
    for s in (-1, 1): 
        for k in range(3): beam((s * .52, .93, 1.52 + k * .12), (s * .40, .93, 1.60 + k * .12), .02, .05, gold())
    shoot(OUT("coop"), 3.4, 2, 122)


def bakery():
    """Bua's sweet shop: pink tiles in two tiers, striped awning, trays in the window."""
    dirt(1.7, 1.28, tufts=16, straw=0); box(-1.38, 1.38, -.94, .56, 0, .2, base(), .03); steps(-.62, .54, 2, .8)
    walls(1.24, -.86, .36, .2, 1.5, wood, cream, wood, .36)
    door(-.62, .39, .2, 1.24, .54, wood, white)
    # Show window with sweets.
    box(.0, 1.12, .34, .42, .62, 1.24, mat("#5a3420", edge=0)); box(-.04, 1.16, .40, .74, .56, .64, pale); box(-.02, 1.14, .42, .68, .2, .56, wood)
    for i in range(4):
        x = .13 + i * .29; lathe((x, .58, .64), [(0, 0), (.11, 0), (.13, .03), (0, .03)], gold(), 20)
        for j in range(6): ball((x + .055 * math.cos(j), .58 + .055 * math.sin(j), .70 + (.05 if j == 0 else 0)), .045, mat(("#ffb02e", "#8ccf6a", "#f59ac0", "#fff3dc")[i], edge=0))
    for z in (.86, 1.06): box(.04, 1.08, .40, .47, z, z + .025, pale); [ball((.12 + k * .13, .47, z + .06), .042, mat(("#f59ac0", "#ffe28a", "#b7e08a")[k % 3], edge=0)) for k in range(8)]
    for i in range(12):  # awning
        a = -.08 + i * .108; beam((a + .054, .40, 1.50), (a + .054, .98, 1.26), .108, .02, mat("#f7f0e4" if i % 2 else "#f17da5", edge=0, vary=0)); lathe((a + .054, .98, 1.21), [(0, 0), (.05, .02), (.054, .06), (0, .06)], mat("#f7f0e4" if i % 2 else "#f17da5", edge=0, vary=0), 10)
    window(1.28, -.26, .72, .5, .46, 1, wood)
    # Main roof and the steep upper tier.
    F.gable(1.24, -.86, .36, 1.5, .5, cream)
    for s in (1, -1): tiles(-1.5, 1.5, slope(-.25, 2.22, -.25 + s * 1.0, 1.44, .10), PINK, 8); tiles(-1.02, 1.02, slope(-.25, 2.80, -.25 + s * .62, 2.02, .12), PINK, 7)
    plateau([(-.25 - .5, 2.0), (-.25 + .5, 2.0), (-.25, 2.66)], 0, .02, cream()) if False else None
    F.gable(.92, -.75, .25, 1.98, .72, cream)
    for x, zt, dy, ze in ((1.5, 2.26, 1.02, 1.44), (1.04, 2.84, .64, 2.02)):
        for s in (1, -1):
            q = slope(-.25, zt, -.25 + s * dy, ze, .10)
            for a, b in zip(q, q[1:]): beam((x + .02, a[0], a[1]), (x + .02, b[0], b[1]), .06, .10, white())
        for sx in (1, -1): finial((sx * x, -.25, zt), (sx, 0), .40, white); finial((sx * x, -.25 + dy, ze), (0, 1), .22, white)
        tube((-x, -.25, zt + .02), (x, -.25, zt + .02), .055, white())
    lathe((-.62, .52, 1.62), [(0, 0)], gold()) if False else None
    for x in (-1.12, -.14): ball((x, .62, 1.30), .10, mat("#ffce6e", glow=1.0, edge=0), (1, 1, 1.25)); tube((x, .62, 1.4), (x, .62, 1.56), .01, iron())
    # Bougainvillea at the corner.
    leaves([(-1.42 + R.gauss(0, .16), .5 + R.gauss(0, .13), .1 + 1.5 * R.random() ** .8, R.uniform(.75, 1.15)) for _ in range(1500)], (("#f0609a", "#c23a74"), ("#f58cb8", "#d9588c"), ("#7db045", "#4b7d2c")), .085)
    pot(1.4, .84, 1, ("#f59ac0", "#fff0f4", "#f0609a"))
    shoot(OUT("bakery"), 3, 2, 142)


def temple():
    """Ordination hall: white walls, orange tiers trimmed in gold, gable to the front."""
    box(-1.5, 1.5, -2.2, 2.0, 0, .22, white(), .03); box(-1.36, 1.36, -2.06, 1.84, .22, .42, plaster(), .03); steps(0, 1.98, 4, 1.1, .1, plaster())
    z0, z1 = .42, 1.9
    box(-.98, .98, -1.9, 1.1, z0, z1, plaster(), .02)
    for y in (-1.5, -.75, 0, .75):  # side windows
        box(.97, 1.03, y - .17, y + .17, .82, 1.46, gold(), .02); box(1.02, 1.05, y - .11, y + .11, .88, 1.40, mat("#7d2a1c", "#571a12"), .01); beam((1.03, y - .17, 1.46), (1.03, y, 1.74), .05, .05, gold()); beam((1.03, y + .17, 1.46), (1.03, y, 1.74), .05, .05, gold())
    for y in (-1.88, -1.12, -.38, .38, 1.08): box(.96, 1.07, y - .06, y + .06, z0, z1, white())
    box(-.3, .3, 1.08, 1.14, z0, 1.42, mat("#7d2a1c", "#571a12"), .01); 
    for s in (-1, 1): box(s * .34 - .05, s * .34 + .05, 1.08, 1.18, z0, 1.46, gold()); beam((s * .4, 1.14, 1.44), (0, 1.14, 1.80), .07, .07, gold()); box(s * .72 - .14, s * .72 + .14, 1.08, 1.13, .84, 1.4, gold(), .01); box(s * .72 - .09, s * .72 + .09, 1.12, 1.15, .89, 1.35, mat("#7d2a1c", "#571a12"), .01)
    for x in (-.98, -.42, .42, .98): tube((x, 1.72, z0), (x, 1.72, z1), .085, white()); lathe((x, 1.72, z0), [(0, 0), (.14, 0), (.12, .08), (.09, .1)], gold()); lathe((x, 1.72, z1 - .14), [(.09, 0), (.14, .08), (.15, .14), (0, .14)], gold())
    # Roof tiers: (half width, eave z, ridge z, front y, back y)
    for wide, ze, zr, yf, yb in ((1.42, 1.86, 2.66, 2.0, -2.2), (1.02, 2.20, 3.16, 1.72, -1.9), (.72, 2.62, 3.56, 1.36, -1.5)):
        for s in (1, -1): tiles(yb, yf, slope(0, zr, s * wide, ze, .13), ORANGE, 8, 1)
        plateau([(-wide * .86, ze + .06), (wide * .86, ze + .06), (0, zr - .06)], yf - .10, .05, mat("#8f2f1e", "#6b2014")); 
        g_ = gold()
        for i in range(5):
            for s in (-1, 1): t = i / 5; beam((s * wide * .66 * (1 - t), yf - .06, ze + .14 + (zr - ze) * .66 * t), (s * wide * .30 * (1 - t), yf - .06, ze + .26 + (zr - ze) * .66 * t), .03, .045, g_)
        ball((0, yf - .05, ze + (zr - ze) * .36), .10, g_, (1, .4, 1.3))
        for s in (1, -1):
            q = slope(0, zr, s * wide, ze, .13)
            for a, b in zip(q, q[1:]): beam((a[0], yf + .02, a[1] + .02), (b[0], yf + .02, b[1] + .02), .08, .12, g_)
            finial((s * wide, yf + .02, ze), (s, 0), .34); beam((s * (wide + .01), yb, ze + .01), (s * (wide + .01), yf, ze + .01), .05, .06, g_)
        tube((0, yb, zr + .03), (0, yf, zr + .03), .05, g_); finial((0, yf, zr), (0, 1), .56)
    for x in (-1.2, 1.2): pot(x, 2.1, 1.1, ("#ffd95e", "#f59ac0", "#fff0f4"))
    shoot(OUT("temple"), 3, 4, 158)


def chedi():
    box(-1, 1, -1, 1, 0, .2, white(), .03); box(-.84, .84, -.84, .84, .2, .42, plaster(), .03)
    prof = [(0, .42), (.76, .42), (.76, .52), (.66, .56), (.68, .66), (.58, .70), (.60, .80), (.52, .84), (.52, .9), (.50, 1.0), (.47, 1.2), (.40, 1.42), (.30, 1.58), (.20, 1.66), (.24, 1.68), (.24, 1.78), (.16, 1.8)]
    for i in range(8): r = .16 - i * .014; prof += [(r + .015, 1.82 + i * .08), (r - .01, 1.86 + i * .08)]
    prof += [(.04, 2.48), (.02, 3.0), (0, 3.05)]; lathe((0, 0, 0), prof, mat("#f2c043", "#c48a22", scale=.6, rough=.35), 40); ball((0, 0, 3.05), .05, gold())
    for x in (-.86, .86):
        for y in (-.86, .86): lathe((x, y, .2), [(0, 0), (.1, 0), (.1, .1), (.06, .14), (.07, .24), (.02, .4), (0, .5)], gold())
    shoot(OUT("chedi"), 2, 2, 108)


def watgate():
    """White wall gate with a gold spire, seen on a path running up and right."""
    for s in (-1, 1):
        box(s * .72 - .16, s * .72 + .16, -.2, .2, 0, 1.6, plaster(), .02); box(s * .72 - .2, s * .72 + .2, -.24, .24, 0, .18, white(), .02); box(s * .72 - .2, s * .72 + .2, -.24, .24, 1.5, 1.62, gold(), .02)
        for k in range(3): box(s * (1.05 + k * .32) - .16, s * (1.05 + k * .32) + .16, -.08, .08, 0, .5, plaster(), .02)
        box(s * 1.4 - .55, s * 1.4 + .55, -.1, .1, .5, .56, gold(), .01)
    box(-.95, .95, -.2, .2, 1.6, 1.74, white(), .02)
    for wd, z, zr in ((1.05, 1.74, 2.3), (.7, 2.0, 2.66), (.4, 2.34, 3.0)):
        for s in (1, -1):
            q = slope(0, zr, s * wd, z, .10); tiles(-.28, .28, q, ORANGE, 5, 1)
            for a, b in zip(q, q[1:]): beam((a[0], .30, a[1]), (b[0], .30, b[1]), .05, .09, gold())
            finial((s * wd, .3, z), (s, 0), .24)
        plateau([(-wd * .85, z + .04), (wd * .85, z + .04), (0, zr - .04)], .24, .04, mat("#8f2f1e", "#6b2014"))
    finial((0, .3, 3.0), (0, 0), .5)
    shoot(OUT("watgate"), 3.6, .6, 112)


def crown(blobs, count, colors, size=.12, low=.86):
    pts = []
    for _ in range(count):
        x, y, z, r = R.choice(blobs); t, u = R.uniform(0, math.tau), R.uniform(-.8, 1); q = math.sqrt(1 - u * u); k = R.uniform(.75, 1.04)
        px, py, pz = x + r * k * q * math.cos(t), y + r * k * q * math.sin(t), z + r * .72 * k * u
        pts.append((px, py, pz, low + .42 * (u + .8) / 1.8 + .10 * noise.noise(Vector((px * 2, py * 2, pz * 2))) + .10 * (-px * .3 + py * .3)))
    leaves(pts, colors, size)


LEAF = (("#7fb53a", "#477f27"), ("#9cc94a", "#5d9430"), ("#5f9a34", "#366d24"))


def banyan():
    """The square's old bodhi tree in a round bench with flowers."""
    bark = lambda: mat("#94694a", "#5f3e29", 2, scale=.7)
    lathe((0, 0, 0), [(0, 0), (1.34, 0), (1.34, .2), (1.24, .24), (1.2, .2), (0, .2)], base(), 48)
    for i in range(30):
        a = i * math.tau / 30; b = a + math.tau / 30 * .9; beam((1.46 * math.cos(a), 1.46 * math.sin(a), .34), (1.46 * math.cos(b), 1.46 * math.sin(b), .34), .26, .05, (wood, pale)[i % 2])
        if i % 3 == 0: box(1.5 * math.cos(a) - .035, 1.5 * math.cos(a) + .035, 1.5 * math.sin(a) - .035, 1.5 * math.sin(a) + .035, 0, .32, deep)
    for i in range(15): a = i * 2.4; tube((.18 * math.cos(a), .18 * math.sin(a), 1.75), ((.28 + .1 * (i % 3)) * math.cos(a), (.28 + .1 * (i % 3)) * math.sin(a), .5), .13, bark(), .15); tube(((.28 + .1 * (i % 3)) * math.cos(a), (.28 + .1 * (i % 3)) * math.sin(a), .55), ((.75 + .12 * (i % 2)) * math.cos(a + .2), (.75 + .12 * (i % 2)) * math.sin(a + .2), .18), .13, bark(), .05)
    tips = []
    for i in range(9): a = i * math.tau / 9; e = (1.15 * math.cos(a), 1.15 * math.sin(a), 2.55 + .2 * (i % 2)); tube((.1 * math.cos(a), .1 * math.sin(a), 1.6), e, .15, bark(), .05); tips.append((*e, .72))
    crown(tips + [(R.uniform(-.8, .8), R.uniform(-.8, .8), R.uniform(3.0, 3.5), .78) for _ in range(10)], 26000, LEAF, .115)
    for i in range(3): tube((0, 0, .8 + i * .1), (0, 0, .87 + i * .1), .47 - i * .02, mat(("#e8553c", "#f2c043", "#5aa9d6")[i], edge=0))
    for _ in range(70): a = R.uniform(0, math.tau); r = R.uniform(.85, 1.14); ball((r * math.cos(a), r * math.sin(a), .28 + R.uniform(0, .08)), .045, mat(R.choice(("#f0609a", "#fff0f4", "#ffd95e", "#c98be0")), edge=0)); tuft((r * math.cos(a), r * math.sin(a), .2), .15, 6)
    shoot(OUT("banyan"), 3.4, 3.4, 142)


def tree(name, colors, blobs, tall, trunk="#8a5f3f", count=15000, size=.11, floor=None):
    bark = mat(trunk, "#573723", 2)
    tube((0, 0, 0), (.04, 0, 1.3), .15, bark, .10)
    for i in range(5): a = i * 1.3; tube((.28 * math.cos(a), .28 * math.sin(a), -.02), (0, 0, .3), .05, bark, .09)
    for x, y, z, r in blobs[:6]: tube((.03, 0, 1.0), (x * .8, y * .8, z - .1), .08, bark, .03)
    crown(blobs, count, colors, size)
    if floor: leaves([(R.gauss(0, .5), R.gauss(0, .5), .02, 1) for _ in range(110)], floor, .06)
    for _ in range(8): tuft((R.uniform(-.5, .5), R.uniform(-.5, .5), 0), .2, 12)
    shoot(OUT(name), 2, 2, tall)


def shade(): tree("shade", LEAF, [(.5, 0, 1.6, .5), (-.4, .4, 1.6, .5), (-.4, -.4, 1.7, .5), (.3, .5, 1.55, .45), (.3, -.5, 1.7, .5), (0, 0, 2.1, .6), (.2, .2, 2.0, .5)], 92)
def blossom(): tree("blossom", (("#f58cb8", "#d9588c"), ("#fbb6d0", "#ea7fa8"), ("#ffd9e6", "#f29dbe")), [(.55, 0, 1.55, .45), (-.45, .4, 1.6, .45), (-.4, -.45, 1.7, .45), (.3, .55, 1.5, .42), (.3, -.5, 1.7, .45), (0, 0, 2.05, .55)], 88, "#7a4f3c", 13000, .10, (("#fbb6d0", "#ea7fa8"),))
def golden(): tree("golden", (("#ffd23c", "#e0a318"), ("#ffe46e", "#f0b92a"), ("#8dbb3e", "#5a8c2c")), [(.5, 0, 1.5, .45), (-.45, .4, 1.55, .45), (-.4, -.4, 1.65, .45), (.3, .5, 1.45, .42), (.2, -.5, 1.7, .45), (0, 0, 2.0, .55)], 88, "#8a6a4a", 13000, .10, (("#ffd23c", "#e0a318"),))


def bush():
    crown([(.0, 0, .22, .34), (.3, .1, .16, .26), (-.28, .12, .16, .26), (.05, .3, .12, .24)], 5200, LEAF, .09, .9)
    for _ in range(16): a = R.uniform(-.6, 2.6); ball((.34 * math.cos(a), .10 + .34 * math.sin(a), .30 + R.uniform(-.12, .1)), .045, mat(R.choice(("#f0609a", "#fff0f4", "#ffd95e")), edge=0))
    shoot(OUT("bush"), 1.2, 1.2, 34)


def palm2():
    n = 16
    at = lambda t: (.34 * t ** 2, -.10 * t, 3.2 * t)
    for i in range(n): t = i / n; tube(at(t), at(t + 1 / n), .125 * (1 - .4 * t), mat("#a98a62", "#7a5c3c"), .11 * (1 - .4 * t))
    c = at(1)
    for i in range(20):
        a = i * 2.4; up = [1.1, .6, .2, -.2][i % 4]; L = R.uniform(1.15, 1.4); pts = []
        for k in range(17): t = k / 16; r = L * (t - .16 * t * t) * math.cos(up * .8); z = L * (math.sin(up) * t - (.62 + .25 * math.cos(up)) * t * t); pts.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a), c[2] + z))
        vs, fs, ts = [], [], []
        for k in range(1, 17):
            t = k / 16; l = .40 * math.sin(math.pi * min(1, t * .82 + .16)); sh = R.uniform(.75, 1.1) * (.8 + .3 * (pts[k][2] - c[2] + .8))
            for s in (-1, 1):
                ox, oy = -math.sin(a) * s, math.cos(a) * s; p = pts[k]; e = (p[0] + ox * l * .72 + math.cos(a) * l * .5, p[1] + oy * l * .72 + math.sin(a) * l * .5, p[2] - l * .5); w = .10; j = len(vs)
                vs += [P((p[0] - math.cos(a) * w, p[1] - math.sin(a) * w, p[2])), P((p[0] + math.cos(a) * w, p[1] + math.sin(a) * w, p[2])), P(e)]; ts += [(sh,) * 3 + (1,)] * 3; fs.append((j, j + 1, j + 2))
        obj(vs, fs, mat("#93bf48", "#4f8a2e", edge=0, vary=0, tint=True), tints=ts, fix=False)["soft"] = 1
    for i in range(5): a = i * 1.25; ball((c[0] + .15 * math.cos(a), c[1] + .15 * math.sin(a), c[2] - .1), .095, mat("#9aa83e", "#6d7a28"), (1, 1, 1.2), .15)
    for _ in range(6): tuft((R.uniform(-.25, .25), R.uniform(-.2, .25), 0), .2, 12)
    shoot(OUT("palm2"), 2, 2, 128)


def stall(name, a, b, goods):
    """Market stall: striped cloth roof over a sloping counter."""
    for x in (-.86, .86):
        for y, z in ((-.5, 1.62), (.5, 1.36)): box(x - .035, x + .035, y - .035, y + .035, 0, z, deep)
    box(-.92, .92, -.44, .44, .1, .46, wood); 
    for i, (y, z) in enumerate(((-.26, .74), (0, .64), (.28, .54))): box(-.96, .96, y - .14, y + .14, z - .16, z - .08, pale)
    for i in range(27):
        x = -.84 + (i % 9) * .21; y, z = ((-.26, .74), (0, .64), (.28, .54))[i // 9]; F.fruit(goods[(i % 9) // 3 if i // 9 != 1 else 2 - (i % 9) // 3], (x, y, z - .02), .095)
    for i in range(12):
        x = -1.02 + i * .17 + .085; m = mat(a if i % 2 else b, edge=0, vary=.04)
        beam((x, -.72, 1.66), (x, .84, 1.30), .17, .02, m); beam((x, .85, 1.30), (x, .87, 1.14), .17, .02, m)
    for x, k in ((-1.02, 1), (1.04, .9)): lathe((x, .66, 0), [(0, 0), (.15 * k, 0), (.22 * k, .24 * k), (.18 * k, .24 * k), (0, .18 * k)], mat("#c08b45", "#8c5e28", scale=3)); [F.fruit(goods[0], (x + .09 * math.cos(q * 2), .66 + .09 * math.sin(q * 2), .28 * k), .085) for q in range(4)]
    ball((.0, .72, 1.02), .08, mat("#ffce6e", glow=1.0, edge=0), (1, 1, 1.25)); tube((0, .72, 1.1), (0, .72, 1.3), .008, iron())
    shoot(OUT(name), 2, 1.4, 84)


def stall_blue(): stall("stall_blue", "#f7f0e4", "#4f86c6", ("cabbage", "tomato", "corn"))
def stall_gold(): stall("stall_gold", "#f7f0e4", "#f0b02e", ("tomato", "corn", "cabbage"))
def stall_red(): stall("stall_red", "#f7f0e4", "#dc4b3e", ("corn", "cabbage", "tomato"))
def stall_plum(): stall("stall_plum", "#f7f0e4", "#a878c8", ("tomato", "cabbage", "tomato"))


def barn():
    """Lin's red barn: gambrel roof, white cross-braced doors towards the front."""
    dirt(1.7, 1.8, tufts=16, straw=420); red = lambda g=2: mat("#b8402f", "#8c2a20", g)
    out = [(-1.2, .1), (1.2, .1), (1.2, 1.5), (.82, 2.2), (0, 2.6), (-.82, 2.2), (-1.2, 1.5)]
    plateau(out, -.05, 2.5, red(2)); 
    for i in range(16): x = -1.2 + i * .16; z = 2.6 - abs(x) * .487 if abs(x) < .82 else 2.2 - (abs(x) - .82) * 1.84; box(x - .006, x + .006, 1.2, 1.215, .1, max(.2, z - .05), mat("#7a231a", edge=0), .001)
    for i in range(15): y = -1.2 + i * .165; box(1.2, 1.212, y - .006, y + .006, .1, 1.5, mat("#7a231a", edge=0), .001)
    roof = lambda: mat("#8f3a2c", "#6b271e", 0, spot="#7e7a76", spots=.3, rough=.6)
    for s in (1, -1):
        for (x0, z0_), (x1, z1_) in (((0, 2.68), (.86, 2.26)), ((.84, 2.28), (1.36, 1.36))):
            vs, fs = [], []; n = 90
            for i in range(n + 1):
                y = -1.42 + 2.8 * i / n; w = .02 * math.sin(i / n * math.tau * 20)
                for t in range(5): vs.append(P((s * (x0 + (x1 - x0) * t / 4), y, z0_ + (z1_ - z0_) * t / 4 + w)))
            for i in range(n):
                for t in range(4): q = i * 5 + t; fs.append((q, q + 1, q + 6, q + 5))
            obj(vs, fs, roof(), True)
            beam((s * x0, 1.39, z0_ + .02), (s * x1, 1.39, z1_ + .02), .07, .13, white)
    tube((0, -1.44, 2.70), (0, 1.40, 2.70), .055, deep)
    y = 1.22
    for s in (-1, 1):
        a, b = (0.02, .62) if s > 0 else (-.62, -.02); box(a, b, y, y + .04, .1, 1.24, red(2), .01)
        for q in ((a, b, .1, .2), (a, b, 1.14, 1.24), (a, a + .09, .1, 1.24), (b - .09, b, .1, 1.24)): box(q[0], q[1], y + .03, y + .07, q[2], q[3], white, .01)
        beam((a + .05, y + .055, .18), (b - .05, y + .055, 1.18), .03, .08, white); beam((a + .05, y + .055, 1.18), (b - .05, y + .055, .18), .03, .08, white)
    box(-.7, .7, y, y + .08, 1.24, 1.34, white); box(-.24, .24, y - .01, y + .03, 1.62, 2.04, mat("#4a2015", edge=0)); 
    for q in ((-.28, .28, 1.58, 1.66), (-.28, .28, 2.0, 2.08), (-.28, -.2, 1.58, 2.08), (.2, .28, 1.58, 2.08), (-.03, .03, 1.6, 2.06)): box(q[0], q[1], y + .01, y + .06, q[2], q[3], white, .01)
    window(1.21, -.5, .68, .44, .42, 1, white); window(1.21, .5, .68, .44, .42, 1, white)
    for x, yy, z in ((-1.1, 1.62, .0), (-.72, 1.72, 0), (-.92, 1.66, .3)): box(x - .19, x + .19, yy - .14, yy + .14, z, z + .28, mat("#e3b04a", "#b98228", 0, scale=2), .04)
    for x in (1.44,): tube((x, .9, 0), (x, .9, .34), .12, steel(), .12); lathe((x, .9, .34), [(.12, 0), (.07, .08), (.09, .12), (0, .12)], steel())
    shoot(OUT("barn"), 3, 3.2, 112)


def hut():
    """Fishers' hut on short stilts with nets and floats."""
    box(-1.3, 1.3, -.8, .7, .34, .44, wood)
    for x in (-1.2, 0, 1.2):
        for y in (-.7, .6): tube((x, y, 0), (x, y, .4), .07, deep)
    for i in range(14): box(-1.3 + i * .187, -1.3 + i * .187 + .175, -.8, .74, .42, .48, (wood, pale)[i % 2], .01)
    F.board_wall(0, -.05, -1.16, .2, .48, 1.5, bamboo); F.board_wall(1, .2, -.72, -.05, .48, 1.5, bamboo); box(-1.1, .14, -.7, -.08, .48, 1.46, mat("#5a3a22", edge=0))
    box(-.62, -.16, -.05, .0, .48, 1.3, mat("#3a2417", edge=0)); box(-.68, -.62, -.06, .03, .48, 1.34, deep); box(-.16, -.10, -.06, .03, .48, 1.34, deep); box(-.7, -.08, -.06, .03, 1.3, 1.36, deep)
    for x in (-1.2, .3, 1.24):
        for y in (-.72, .64): tube((x, y, .4), (x, y, 1.56), .045, bamboo, knots=.3)
    for s in (1, -1): thatch(-1.5, 1.5, -.04, 2.3, -.04 + s * 1.0, 1.46, 5, 300)
    tube((-1.54, -.04, 2.33), (1.54, -.04, 2.33), .06, bamboo, knots=.4)
    for i in range(12):  # net
        beam((.42 + i * .07, .66, 1.42), (.46 + i * .06, .72, .62), .008, .008, white()); beam((.42, .67 + i * .003, 1.36 - i * .06), (1.2, .67 + i * .003, 1.36 - i * .06), .008, .008, white())
    for i in range(5): ball((.5 + i * .16, .72, .62), .045, mat("#e8553c", edge=0))
    for i in range(3): beam((-.75, .74 + i * .16, .36 - i * .13), (-.05, .74 + i * .16, .36 - i * .13), .15, .05, wood)
    lathe((-1.1, .4, .48), [(0, 0), (.13, 0), (.2, .12), (.18, .26), (.1, .32), (0, .32)], mat("#d9a45a", "#a87434", scale=3))
    for x, y in ((1.44, .5), (1.5, .1)): lathe((x, y, 0), [(0, 0), (.14, 0), (.18, .18), (.13, .32), (.15, .36), (0, .34)], clay())
    shoot(OUT("hut"), 3, 2, 112)


def boat():
    """Long-tail boat lying along x, ribbons on the prow."""
    n = 40; vs, fs = [], []
    for i in range(n + 1):
        t = i / n * 2 - 1; w = .34 * (1 - abs(t) ** 3.2); z = .10 + .34 * abs(t) ** 2.6 + (.30 * max(0, -t) ** 5); x = 1.75 * t
        for q, h in ((-1, .24), (-.9, .10), (-.5, 0), (0, -.03), (.5, 0), (.9, .10), (1, .24)): vs.append(P((x, w * q, z + h - .06)))
    for i in range(n):
        for j in range(6): q = i * 7 + j; fs.append((q, q + 1, q + 8, q + 7))
    o = obj(vs, fs, mat("#a65f34", "#75401f", 1), True); o.modifiers.new("s", "SOLIDIFY").thickness = .04
    for s in (-1, 1):
        for i in range(n): t0, t1 = i / n * 2 - 1, (i + 1) / n * 2 - 1; f = lambda t: (1.75 * t, s * .35 * (1 - abs(t) ** 3.2), .10 + .34 * abs(t) ** 2.6 + (.30 * max(0, -t) ** 5) + .19); beam(f(t0), f(t1), .05, .05, mat("#e2b04a", "#b98228"))
    for x in (-.7, -.2, .3, .8): box(x - .1, x + .1, -.28, .28, .20, .25, pale)
    for x in (-.5, .7):
        for y in (-.28, .28): tube((x, y, .2), (x, y, .92), .02, white())
    box(-.66, .86, -.36, .36, .92, .97, mat("#4f86c6", "#35629c"), .03)
    for i, c in enumerate(("#e8553c", "#f2c043", "#5aa9d6")): lathe((-1.66, 0, .52 + i * .07), [(.06, 0), (.10, .03), (.06, .07)], mat(c, edge=0)); beam((-1.68, .06, .56 + i * .05), (-1.76, .1 + i * .03, .22 + i * .04), .05, .012, mat(c, edge=0))
    box(1.45, 1.7, -.1, .1, .5, .68, iron()); beam((1.6, 0, .58), (2.15, .1, .1), .03, .03, steel())
    shoot(OUT("boat"), 4, 1, 52)


def pavilion():
    for x in (-.95, .95):
        for y in (-.75, .75): tube((x, y, -.3), (x, y, .32), .08, deep); box(x - .055, x + .055, y - .055, y + .055, .3, 1.5, deep)
    for i in range(14): box(-1.12 + i * .16, -1.12 + i * .16 + .15, -.92, .92, .26, .34, wood, .01)
    for z in (.56, .74):
        box(-.95, .95, -.78, -.72, z, z + .05, pale); box(.92, .98, -.75, .75, z, z + .05, pale); box(-.98, -.92, -.75, .75, z, z + .05, pale)
    box(-.8, .8, -.68, -.4, .5, .55, pale)
    for wd, d, ze, zr in ((1.24, 1.02, 1.46, 2.06), (.8, .64, 1.92, 2.5)):
        for s in (1, -1): tiles(-wd, wd, slope(0, zr, s * d, ze, .09), ORANGE, 6)
        F.gable(wd - .06, -d * .85, d * .85, ze, (zr - ze) * .9, pale); q = [slope(0, zr, s * d, ze, .09) for s in (1, -1)]
        for r in q:
            for a, b in zip(r, r[1:]): beam((wd + .02, a[0], a[1]), (wd + .02, b[0], b[1]), .05, .09, gold())
        tube((-wd, 0, zr + .02), (wd, 0, zr + .02), .045, gold()); [finial((s * wd, 0, zr), (s, 0), .32) for s in (1, -1)]
    shoot(OUT("pavilion"), 2.4, 2, 104)


def windmill():
    for x in (-.34, .34):
        for y in (-.34, .34): beam((x, y, 0), (x * .3, y * .3, 2.5), .06, .06, deep)
    for i in range(4):
        z = .3 + i * .55; k = 1 - .7 * z / 2.5; k2 = 1 - .7 * (z + .5) / 2.5
        for s in (-1, 1): beam((-.34 * k, .34 * s * k, z), (.34 * k2, .34 * s * k2, z + .5), .035, .035, wood); beam((.34 * s * k, -.34 * k, z), (.34 * s * k2, .34 * k2, z + .5), .035, .035, wood); beam((-.34 * k, .34 * s * k, z), (.34 * k, .34 * s * k, z), .04, .04, wood)
    tube((0, -.2, 2.6), (0, .3, 2.6), .07, iron()); beam((0, -.2, 2.6), (0, -.8, 2.6), .04, .05, wood); beam((0, -.7, 2.6), (0, -1.05, 2.6), .02, .34, mat("#c4553c", "#93392a"))
    for i in range(10): a = i * math.tau / 10; beam((.12 * math.cos(a), .32, 2.6 + .12 * math.sin(a)), (.92 * math.cos(a), .32, 2.6 + .92 * math.sin(a)), .22, .025, (wood, pale)[i % 2], up=(math.sin(a) * .5, 1, -math.cos(a) * .5))
    ball((0, .36, 2.6), .1, gold())
    shoot(OUT("windmill"), 1.4, 1.4, 112)


def cave():
    """Rocky cave mouth with ferns."""
    rock = lambda: mat("#a39c92", "#736c64", scale=.5, spot="#7f9a52", spots=.36, vary=.15)
    for i in range(46):
        a = R.uniform(0, math.pi); r = R.uniform(1.0, 1.7); x, z = r * math.cos(a) * 1.05, r * math.sin(a) * 1.1
        ball((x, -.35 + R.uniform(-.5, .25), max(.1, z)), R.uniform(.34, .56), rock(), (1, .9, .9), .7)
    for i in range(16): a = i * math.pi / 15; ball((1.0 * math.cos(a), .24, 1.12 * math.sin(a) + .05), .20, rock(), (1, 1, 1), .6)
    plateau([(.84 * math.cos(i * math.pi / 14), .02 + .95 * math.sin(i * math.pi / 14)) for i in range(15)], .34, .04, mat("#1f1a1c", edge=0, vary=0))
    for i in range(12): ball((R.uniform(-1.7, 1.7), R.uniform(.4, .8), .05), R.uniform(.08, .2), rock(), (1, 1, .7), .5)
    for _ in range(34): a = R.uniform(.1, 3.0); r = R.uniform(1.2, 1.9); tuft((r * math.cos(a), .15, r * math.sin(a) * .95), R.uniform(.2, .4), 16, ("#8cc044", "#4d8430"), 1.1)
    for _ in range(22): tuft((R.choice((-1, 1)) * R.uniform(.8, 1.8), R.uniform(.3, .9), 0), R.uniform(.2, .4), 16)
    shoot(OUT("cave"), 3.6, 2, 116)


def fence_x():
    for x in (-.5, .5): box(x - .045, x + .045, -.045, .045, 0, .62, wood)
    for z in (.24, .46): beam((-.52, .03, z), (.52, .03, z), .04, .07, pale, jitter=.004)
    shoot(OUT("fence_x"), 1, .2, 30)
def fence_y():
    for y in (-.5, .5): box(-.045, .045, y - .045, y + .045, 0, .62, wood)
    for z in (.24, .46): beam((.03, -.52, z), (.03, .52, z), .04, .07, pale, jitter=.004)
    shoot(OUT("fence_y"), .2, 1, 30)
def bench():
    for x in (-.5, .5): box(x - .04, x + .04, -.16, .16, 0, .26, deep)
    for y in (-.12, 0, .12): box(-.62, .62, y - .05, y + .05, .26, .31, pale)
    for z in (.44, .58): box(-.62, .62, -.2, -.16, z, z + .09, pale)
    for x in (-.5, .5): box(x - .03, x + .03, -.21, -.16, .26, .7, deep)
    shoot(OUT("bench"), 1.4, .6, 34)
def lamp():
    tube((0, 0, 0), (0, 0, 1.75), .045, deep); lathe((0, 0, 0), [(0, 0), (.14, 0), (.12, .1), (.05, .16)], base()); beam((0, 0, 1.68), (.34, 0, 1.68), .04, .05, deep)
    ball((.3, 0, 1.42), .13, mat("#ffce6e", "#f5a83c", glow=.9, edge=0), (1, 1, 1.25)); tube((.3, 0, 1.54), (.3, 0, 1.68), .012, iron())
    for i in range(3): lathe((.3, 0, 1.30 + i * .11), [(.10 + .03 * (i == 1), 0), (.105 + .03 * (i == 1), .012)], deep())
    shoot(OUT("lamp"), .8, .6, 62)
def board():
    for x in (-.5, .5): box(x - .05, x + .05, -.05, .05, 0, 1.2, deep)
    box(-.52, .52, .0, .05, .42, 1.06, pale, .02)
    for i, (x, z, c) in enumerate(((-.32, .82, "#fff6dc"), (0, .86, "#ffe28a"), (.3, .80, "#fbd0dc"), (-.2, .56, "#cfe8f5"), (.18, .56, "#fff6dc"))): box(x - .12, x + .12, .05, .062, z - .1, z + .1, mat(c, edge=0, vary=0), .003); ball((x, .07, z + .08), .016, mat("#d8382e", edge=0))
    for s in (1, -1): tiles(-.72, .72, slope(.02, 1.46, .02 + s * .34, 1.16, .02), BROWN, 4)
    shoot(OUT("board"), 1.4, .6, 56)
def bed(name, colors):
    """Raised flower bed 2 x 1 tiles."""
    box(-.92, .92, -.42, .42, 0, .12, mat("#7a4c2a", "#55331b", scale=2, edge=0), .03)
    for y in (-.45, .45): box(-.97, .97, y - .035, y + .035, 0, .17, wood)
    for x in (-.95, .95): box(x - .035, x + .035, -.45, .45, 0, .17, wood)
    for i in range(9):
        for j in range(4): x, y = -.8 + i * .2 + R.uniform(-.04, .04), -.32 + j * .21 + R.uniform(-.04, .04); h = R.uniform(.2, .3); tuft((x, y, .1), h, 9, ("#7fb53a", "#477f27")); c = mat(colors[(i + j) % len(colors)], edge=0); ball((x, y, .12 + h), .062, c, (1, 1, .7)); ball((x + .02, y + .05, .10 + h), .045, c)
    shoot(OUT(name), 2, 1, 26)
def bed_rose(): bed("bed_rose", ("#f0609a", "#fbb6d0", "#fff0f4"))
def bed_sun(): bed("bed_sun", ("#ffd23c", "#ffb02e", "#fff3b8"))
def bed_plum(): bed("bed_plum", ("#a878d8", "#d9b6f0", "#fff0f4"))
def crates():
    for x, y, z in ((-.3, 0, 0), (.24, .04, 0), (-.05, 0, .34)): 
        for k in range(3): 
            for a in (-1, 1): box(x - .22, x + .22, y + a * .2 - .015, y + a * .2 + .015, z + .02 + k * .1, z + .1 + k * .1, pale, .008); box(x + a * .22 - .015, x + a * .22 + .015, y - .2, y + .2, z + .02 + k * .1, z + .1 + k * .1, wood, .008)
        for i in range(9): F.fruit(("tomato", "cabbage", "corn")[int(z > 0) + (x > 0)], (x - .13 + (i % 3) * .13, y - .12 + (i // 3) * .12, z + .30), .08)
    shoot(OUT("crates"), 1.2, .8, 36)


def hay():
    for x, y, z in ((-.25, 0, 0), (.25, .05, 0), (0, .02, .3)): box(x - .24, x + .24, y - .17, y + .17, z, z + .29, mat("#e3b04a", "#b98228", 0, scale=2), .04); [box(x + k - .015, x + k + .015, y - .175, y + .175, z - .003, z + .295, mat("#8c5e28", edge=0), .004) for k in (-.12, .12)]
    blades(0, .1, .6, .45, 160); shoot(OUT("hay"), 1.2, 1, 34)
def logs():
    for x, z in ((-.24, .1), (0, .1), (.24, .1), (-.12, .3), (.12, .3), (0, .5)): tube((x, -.55, z), (x, .55, z), .115, mat("#8a5f3f", "#573723", 0), seg=18); lathe((x, .56, z), [(0, 0)], pale()) if False else ball((x, .555, z), .098, pale(), (1, .06, 1))
    shoot(OUT("logs"), 1, 1.2, 34)
def parasol():
    for i in range(12):
        a, b = i * math.tau / 12, (i + 1) * math.tau / 12; q = lambda r, z, u: P((r * math.cos(u), r * math.sin(u), z)); m = mat("#f7f0e4" if i % 2 else "#f17da5", edge=0, vary=0)
        obj([q(0, 1.72, a), q(.45, 1.58, a), q(.45, 1.58, b), q(.86, 1.32, a), q(.86, 1.32, b), q(.88, 1.22, a), q(.88, 1.22, b)], [(0, 1, 2), (1, 3, 4, 2), (3, 5, 6, 4)], m)
    tube((0, 0, 0), (0, 0, 1.75), .03, white()); ball((0, 0, 1.76), .05, white()); lathe((0, 0, .44), [(0, 0), (.34, 0), (.36, .04), (0, .06)], pale())
    for x, y in ((-.62, .1), (.62, -.05), (.1, .6)): lathe((x, y, 0), [(0, 0), (.13, 0), (.11, .14), (.15, .28), (0, .3)], wood())
    lathe((.1, .08, .5), [(0, 0), (.1, 0), (.12, .02), (0, .03)], white()); ball((.1, .08, .55), .06, mat("#f59ac0", edge=0)); pot(-.6, -.5, .8, ("#f59ac0", "#fff0f4", "#f0609a"))
    shoot(OUT("parasol"), 1.8, 1.8, 62)
def well():
    for k in range(3):
        for i in range(14): a = (i + k * .5) * math.tau / 14; ball((.5 * math.cos(a), .5 * math.sin(a), .1 + k * .16), .13, stone(), (1, 1, .7), .3)
    lathe((0, 0, 0), [(0, .3), (.42, .3)], mat("#3f9ab0", "#2b7488", rough=.2, edge=0))
    for x in (-.56, .56): box(x - .045, x + .045, -.045, .045, 0, 1.4, deep)
    tube((-.6, 0, 1.12), (.6, 0, 1.12), .05, wood); tube((0, 0, 1.1), (0, 0, .72), .012, iron()); lathe((0, 0, .5), [(0, 0), (.1, 0), (.13, .2), (.1, .2), (0, .06)], wood())
    for s in (1, -1): tiles(-.78, .78, slope(0, 1.78, s * .5, 1.34, .02), BROWN, 5)
    shoot(OUT("well"), 1.4, 1.2, 66)


# --- Things of the small happenings (docs/js/happenings.js) ---
def kite():
    m = [mat(c, edge=0, vary=0) for c in ("#e6453c", "#ffd23c", "#4f86c6", "#f7f0e4")]; top, bot, l, r, mid = (0, 0, 1.25), (0, 0, .25), (-.42, 0, .86), (.42, 0, .86), (0, .08, .86)
    for i, tri in enumerate(((top, l, mid), (top, mid, r), (l, bot, mid), (mid, bot, r))): obj([P(q) for q in tri], [(0, 1, 2)], m[i])
    beam(top, bot, .03, .03, deep); beam(l, r, .03, .03, deep)
    pts = [(0, 0, .25), (.12, .05, .16), (.02, .1, .08), (.2, .15, .04), (.36, .1, .03)]
    for a, b in zip(pts, pts[1:]): tube(a, b, .014, white())
    for i, q in enumerate(pts[1:]): ball(q, .055, m[i % 3], (1.4, .5, .7))
    shoot(OUT("kite"), 1, .6, 46)
def peddler():
    for y in (-.42, .42):
        for i in range(24): a, b = i * math.tau / 24, (i + 1) * math.tau / 24; tube((-.1 + .34 * math.cos(a), y, .34 + .34 * math.sin(a)), (-.1 + .34 * math.cos(b), y, .34 + .34 * math.sin(b)), .035, deep)
        for i in range(4): a = i * math.pi / 4; tube((-.1 - .32 * math.cos(a), y, .34 - .32 * math.sin(a)), (-.1 + .32 * math.cos(a), y, .34 + .32 * math.sin(a)), .018, wood)
    box(-.8, .6, -.36, .36, .46, .54, wood); box(-.8, .6, .33, .37, .54, .74, pale); box(-.8, .6, -.37, -.33, .54, .74, pale); box(-.84, -.8, -.37, .37, .54, .74, pale); box(.6, .64, -.37, .37, .54, .74, pale)
    for y in (-.3, .3): beam((.6, y, .5), (1.05, y, .62), .05, .05, wood)
    box(.48, .54, -.03, .03, 0, .46, deep)
    for x in (-.72, .52):
        for y in (-.32, .32): box(x - .025, x + .025, y - .025, y + .025, .54, 1.5, deep)
    cl = [mat(c, edge=0, vary=0) for c in ("#a8443c", "#f3e2bd")]
    for i in range(8): x = -.92 + i * .2; obj([P((x, -.5, 1.42)), P((x + .2, -.5, 1.42)), P((x + .2, 0, 1.72)), P((x, 0, 1.72)), P((x, .5, 1.42)), P((x + .2, .5, 1.42)), P((x, .52, 1.3)), P((x + .2, .52, 1.3))], [(0, 1, 2, 3), (3, 2, 5, 4), (4, 5, 7, 6)], cl[i % 2])
    for i in range(6): lathe((-.62 + (i % 3) * .24, -.12 + (i // 3) * .26, .56), [(0, 0), (.09, 0), (.11, .12), (.06, .2), (.07, .25), (0, .25)], mat(("#4f86c6", "#c9772f", "#4f9a62", "#a878c8", "#d9a441", "#b4534a")[i], rough=.4))
    for i in range(5): F.fruit(("tomato", "corn", "cabbage")[i % 3], (.12 + (i % 3) * .16, -.1 + (i // 3) * .24, .62), .09)
    for i, c in enumerate(("#e6453c", "#ffd23c", "#4f9a62")): ball((-.5 + i * .4, .5, 1.18), .07, mat(c, glow=.3, edge=0), (1, 1, 1.3)); tube((-.5 + i * .4, .5, 1.24), (-.5 + i * .4, .5, 1.32), .01, iron())
    shoot(OUT("peddler"), 2, 1, 80)
def shell():
    m = mat("#f7c9b2", "#d98a72", edge=0)
    for i in range(7): a = math.pi * (.14 + .72 * i / 6); tube((0, .1, .05), (.27 * math.cos(a), .02, .06 + .27 * math.sin(a)), .045, m)
    ball((0, .1, .06), .07, mat("#fbe9dc", edge=0)); shoot(OUT("shell"), .7, .4, 22)
def paper():
    m = mat("#fffaf0", "#e8dcc4", edge=0, vary=0)
    for k, (x, y, z, a) in enumerate(((-.05, 0, .03, .2), (.04, .03, .09, -.25))):
        c, s_ = math.cos(a), math.sin(a); q = lambda u, v, h: P((x + u * c - v * s_, y + u * s_ + v * c, z + h)); obj([q(-.22, -.28, .02), q(.22, -.28, 0), q(.22, .28, .05), q(-.22, .28, 0)], [(0, 1, 2, 3)], m)
        for i in range(4): tube((x - .13, y - .16 + i * .1, z + .03), (x + .13, y - .16 + i * .1, z + .035), .008, mat("#7a8fa8", edge=0))
    shoot(OUT("paper"), .7, .7, 16)
def mango1():
    for x, y, r in ((-.08, 0, .13), (.12, .08, .12)): ball((x, y, .11), r, mat("#ffc93c", "#f08a2c"), (1.25, .9, .85)); tube((x - .12, y, .16), (x - .16, y, .22), .012, deep())
    tuft((.02, -.1, 0), .16, 8, ("#7fb53a", "#477f27")); shoot(OUT("mango1"), .7, .6, 20)
def book1():
    box(-.24, .24, -.17, .17, 0, .1, mat("#7a3f8a", "#4f2460"), .015); box(-.225, .235, -.155, .165, .02, .08, mat("#fff6dc", edge=0)); box(-.24, .24, -.17, .17, .1, .115, mat("#8f4fa0", "#5f2f70")); box(-.08, .08, -.05, .05, .115, .122, mat("#ffd23c", edge=0)); tube((.1, .16, .06), (.14, .3, .02), .014, mat("#e6453c", edge=0))
    shoot(OUT("book1"), .7, .6, 18)
def medbag():
    box(-.3, .3, -.16, .16, 0, .34, mat("#f7f3ea", "#d5cbb8"), .06); box(-.31, .31, -.17, .17, .26, .3, mat("#c9d6cc", edge=0)); box(-.03, .03, .16, .175, .06, .24, mat("#e6453c", edge=0)); box(-.09, .09, .16, .175, .12, .18, mat("#e6453c", edge=0))
    for a, b in (((-.13, 0, .34), (-.1, 0, .46)), ((-.1, 0, .46), (.1, 0, .46)), ((.1, 0, .46), (.13, 0, .34))): tube(a, b, .025, deep)
    shoot(OUT("medbag"), .9, .6, 28)
def flowbasket():
    lathe((0, 0, 0), [(0, 0), (.2, 0), (.27, .22), (.24, .22), (0, .1)], straw() if callable(globals().get("straw")) else mat("#d9a95c", "#a8743a"))
    for i in range(12): a = i * 2.4; r = .05 + .015 * i; ball((r * math.cos(a), r * math.sin(a), .28 + .05 * math.sin(i)), .065, mat(("#fff6e4", "#f59ac0", "#ffd23c")[i % 3], edge=0), (1, 1, .7))
    for i in range(10): a, b = math.pi * i / 10, math.pi * (i + 1) / 10; tube((.25 * math.cos(a), 0, .22 + .3 * math.sin(a)), (.25 * math.cos(b), 0, .22 + .3 * math.sin(b)), .02, deep)
    shoot(OUT("flowbasket"), .8, .7, 32)
def turtle():
    sk = mat("#7f9a4a", "#55702c")
    ball((0, 0, .2), .36, mat("#8a6a3a", "#5a4020"), (1.15, .92, .62)); lathe((0, 0, .1), [(0, 0), (.4, 0), (.42, .05), (.36, .09)], mat("#b08a4c", "#7a5a2c"))
    for x, y in ((0, 0), (.2, .12), (-.2, .12), (.2, -.12), (-.2, -.12)): ball((x, y, .4 - .55 * (x * x + y * y) * 2), .09, mat("#a8834a", "#6f5028"), (1, 1, .35))
    ball((.5, .06, .22), .12, sk, (1.15, .9, .9)); tube((.36, .04, .16), (.48, .06, .2), .07, sk)
    for d in (-1, 1): ball((.57, .06 + d * .075, .27), .024, mat("#1f1a1c", edge=0, rough=.2))
    for x, y in ((.26, .36), (-.24, .34), (.26, -.34), (-.24, -.32)): ball((x, y, .07), .13, sk, (1.3, .8, .35))
    shoot(OUT("turtle"), 1.3, 1, 34)
def handcart():
    def wheel(y, x=0, z=.32, lie=False):
        for i in range(24):
            a, b = i * math.tau / 24, (i + 1) * math.tau / 24; f = (lambda u: (x + .32 * math.cos(u), y + .32 * math.sin(u), .05)) if lie else (lambda u: (x + .32 * math.cos(u), y, z + .32 * math.sin(u))); tube(f(a), f(b), .035, deep)
        for i in range(4): a = i * math.pi / 4; f = (lambda r: (x + r * math.cos(a), y + r * math.sin(a), .05)) if lie else (lambda r: (x + r * math.cos(a), y, z + r * math.sin(a))); tube(f(-.3), f(.3), .018, wood)
    wheel(-.4); wheel(.78, .35, lie=True)
    for i in range(4): beam((-.7, -.28 + i * .18, .46 - i * .1), (.7, -.28 + i * .18, .46 - i * .1), .16, .05, pale)
    for x in (-.7, .7): beam((x, -.36, .62), (x, .34, .26), .05, .2, wood)
    beam((-.7, -.36, .62), (.7, -.36, .62), .05, .18, wood); beam((.7, -.3, .5), (1.15, -.3, .3), .05, .05, wood)
    for i, k in enumerate(("cabbage", "tomato", "corn", "tomato", "cabbage", "corn", "tomato")): F.fruit(k, (-.6 + i * .17, .42 + (i % 3) * .14, .08), .1)
    for i in range(5): F.fruit("cabbage", (-.4 + i * .2, .05 - (i % 2) * .2, .42 + (i % 2) * .1), .11)
    shoot(OUT("handcart"), 2, 1.5, 58)
def fallen():
    tube((-1.1, 0, .17), (.35, .1, .17), .15, mat("#8a5f3f", "#573723", 0)); ball((-1.12, 0, .17), .15, mat("#e3bd86", "#b98a54"), (.25, 1, 1))
    for a, b in (((.3, .1, .2), (.9, .5, .4)), ((.3, .1, .2), (1.0, -.25, .5)), ((-.3, .05, .3), (-.1, -.3, .62))): tube(a, b, .05, deep)
    crown([(.85, .35, .38, .34), (.95, -.2, .45, .36), (.6, .1, .5, .32), (-.08, -.3, .62, .16)], 5200, LEAF, .1)
    shoot(OUT("fallen"), 2.6, 1.6, 48)


# --- The five things the village gets back (docs/js/sagas.js) and what is looked for on the way ---
def post(x, y, h, r=.09): lathe((x, y, 0), [(0, 0), (r * 1.7, 0), (r * 1.7, .12), (r, .16), (r, h)], wood())
def lantern(x, y, z, c="#ffb03c"):
    tube((x, y, z + .2), (x, y, z + .42), .012, deep()); lathe((x, y, z), [(0, 0), (.07, .0), (.12, .08), (.12, .14), (.07, .22), (0, .22)], mat(c, "#e0702a", edge=0, glow=.55))
def arch():
    for x in (-1.45, 1.45):
        box(x - .28, x + .28, -.28, .28, 0, .3, mat("#d9cbb0", "#a8957a"), .03); post(x, 0, 2.3, .13)
        for i in range(9): a = i * 2.4; ball((x + .3 * math.cos(a), .3 * math.sin(a), .34 + .05 * (i % 3)), .1, mat(("#f59ac0", "#fff6e4", "#ffd23c", "#5fa03a")[i % 4], edge=0), (1, 1, .8))
    beam((-1.75, 0, 2.2), (1.75, 0, 2.2), .16, .2, deep); beam((-1.6, 0, 1.78), (1.6, 0, 1.78), .1, .12, wood)
    box(-.8, .8, .06, .13, 1.12, 1.6, pale, .03)
    for x in (-.6, .6): tube((x, .09, 1.6), (x, .05, 1.78), .015, iron())
    for i in range(3): box(-.7 + i * .5, -.32 + i * .5, .13, .15, 1.2, 1.52, mat("#7a3f1f", edge=0), .02)
    for s in (1, -1): tiles(-1.95, 1.95, slope(0, 2.86, s * .62, 2.32, .05), BROWN, 6)
    beam((-2.0, 0, 2.88), (2.0, 0, 2.88), .09, .1, deep)
    for x in (-2.0, 2.0): beam((x, 0, 2.86), (x * 1.09, 0, 3.12), .07, .08, deep)
    for x in (-1.12, 1.12): lantern(x, .02, 1.3)
    shoot(OUT("arch"), 4.3, 1.3, 132)
def raft():
    for i in range(9): y = -.8 + i * .2; tube((-1.7, y, .08), (1.7, y, .08), .1, bamboo)
    box(-1.55, 1.55, -.8, .8, .17, .24, pale)
    for x in (-1.3, 1.3):
        for y in (-.65, .65): box(x - .045, x + .045, y - .045, y + .045, .24, 1.5, deep)
    for s in (1, -1): tiles(-1.55, 1.55, slope(0, 2.05, s * .95, 1.42, .05), BROWN, 6)
    beam((-1.6, 0, 2.07), (1.6, 0, 2.07), .08, .09, deep)
    box(-1.05, 1.05, .3, .66, .24, .62, wood); box(-1.12, 1.12, .24, .72, .62, .68, pale)
    for i in range(9): F.fruit(("tomato", "corn", "cabbage")[i % 3], (-.9 + i * .22, .46 + (i % 2) * .1, .78), .1)
    for i in range(5): lathe((-.8 + i * .4, -.35, .24), [(0, 0), (.12, 0), (.15, .16), (.08, .26), (0, .26)], mat(("#4f86c6", "#c9772f", "#4f9a62", "#a8787c", "#d9a441")[i]))
    for i in range(6): lantern(-1.35 + i * .54, .92, 1.0, ("#ffb03c", "#ff7a5c", "#ffd86a")[i % 3])
    shoot(OUT("raft"), 3.6, 2, 104)
def weir():
    m = mat("#7fd0e0", "#4aa3c0", rough=.15, edge=0)
    for r in range(3):
        for i in range(9): ball((-1.5 + i * .375 + (r % 2) * .15, -.35 + r * .3, .12 + (2 - r) * .15), .26, stone(), (1.05, .9, .8), .35)
    for i in range(8): x = -1.55 + i * .44; tube((x, -.55, 0), (x, -.5, 1.0 + .06 * (i % 3)), .06, bamboo)
    for z in (.5, .82): tube((-1.7, -.5, z), (1.7, -.5, z), .05, bamboo)
    for i in range(11): x = -1.1 + i * .22; beam((x, .12, .42), (x + .02, .7, .04), .15, .03, m); ball((x, .74, .06), .1, white(), (1.2, .9, .5))
    for x in (-1.8, 1.8): tuft((x, .1, 0), .45, 14); ball((x * .97, .3, .14), .28, stone(), (1, .9, .7), .3)
    shoot(OUT("weir"), 4, 1.7, 66)
def school():
    box(-1.7, 1.7, -1.1, 1.1, 0, .32, mat("#d9cbb0", "#a8957a"), .03); box(-1.62, 1.62, -1.02, 1.02, .32, .38, pale)
    for i in range(2): box(-.5, .5, 1.1 + i * .2, 1.32 + i * .2, 0, .22 - i * .11, mat("#d9cbb0", "#a8957a"), .02)
    for x in (-1.5, 0, 1.5):
        for y in (-.92, .92):
            if x or y < 0: box(x - .06, x + .06, y - .06, y + .06, .38, 1.72, white)
    box(-1.5, 1.5, -.98, -.92, .38, 1.66, mat("#f6e6c0", "#e0c890")); box(-.95, .95, -.92, -.87, .78, 1.46, deep); box(-.88, .88, -.87, -.85, .84, 1.4, mat("#2f6a4c", "#24523b", edge=0))
    for i in range(3): tube((-.6 + i * .42, -.84, 1.2), (-.36 + i * .42, -.84, 1.26 - i * .05), .016, white()); tube((-.6 + i * .42, -.84, 1.02), (-.3 + i * .42, -.84, 1.0), .016, white())
    for x in (-.95, 0, .95):
        for y in (-.2, .42): box(x - .3, x + .3, y - .12, y + .12, .66, .71, wood); box(x - .26, x - .2, y - .1, y + .1, .38, .66, deep); box(x + .2, x + .26, y - .1, y + .1, .38, .66, deep); box(x - .12, x + .1, y - .07, y + .08, .71, .75, mat(("#e6453c", "#4f86c6", "#ffd23c")[int(x + 1.5) % 3], edge=0))
    for s in (1, -1): tiles(-1.95, 1.95, slope(0, 2.62, s * 1.35, 1.62, .05), ORANGE, 8)
    beam((-2, 0, 2.64), (2, 0, 2.64), .09, .1, deep)
    tube((1.95, 1.05, 0), (1.95, 1.05, 2.4), .03, white()); box(1.5, 1.93, 1.04, 1.06, 2.02, 2.34, mat("#ffd23c", edge=0)); 
    shoot(OUT("school"), 4.1, 3.1, 128)
def belltower():
    box(-.95, .95, -.95, .95, 0, .3, white, .03); box(-.82, .82, -.82, .82, .3, .5, mat("#f3dfb8", "#d0b684"), .03)
    for i in range(2): box(-.35, .35, .95 + i * .18, 1.14 + i * .18, 0, .2 - i * .1, white, .02)
    for x in (-.62, .62):
        for y in (-.62, .62): lathe((x, y, .5), [(0, 0), (.13, 0), (.13, .1), (.09, .14), (.09, 2.0), (.14, 2.1), (0, 2.1)], mat("#c8452f", "#8a2a1c"))
    beam((-.75, 0, 2.52), (.75, 0, 2.52), .12, .14, deep)
    gold = mat("#e9b63c", "#a8741c", metal=.7, rough=.3); tube((0, 0, 1.75), (0, 0, 2.5), .03, iron())
    lathe((0, 0, .92), [(0, .02), (.36, 0), (.33, .1), (.28, .32), (.24, .62), (.14, .8), (0, .84)], gold); ball((0, 0, .9), .07, deep())
    for k, (r, z) in enumerate(((1.02, 2.62), (.72, 3.0), (.42, 3.36))):
        for s in (1, -1): tiles(-r, r, slope(0, z + r * .62, s * r, z, .05), ORANGE, 6 - k)
        beam((-r - .04, 0, z + r * .63), (r + .04, 0, z + r * .63), .06, .07, gold)
    lathe((0, 0, 3.58), [(0, 0), (.08, 0), (.05, .16), (.02, .4), (0, .5)], gold)
    shoot(OUT("belltower"), 2.3, 2.5, 178)
def guesthouse():
    """Long wooden guest house on low posts: three doors, a shared porch, washing on the line."""
    for x in (-1.75, -.6, .6, 1.75):
        for y in (-.9, 0, .95): box(x - .07, x + .07, y - .07, y + .07, 0, .42, deep)
    box(-1.9, 1.9, -1.0, 1.1, .4, .5, wood)
    for i in range(20): box(-1.9 + i * .19, -1.9 + i * .19 + .178, .28, 1.12, .48, .54, (wood, pale)[i % 2], .01)
    box(-1.72, 1.72, -.88, .24, .5, 1.62, mat("#5a3a22", edge=0)); F.board_wall(0, .27, -1.76, 1.76, .5, 1.66, pale); F.board_wall(1, 1.76, -.92, .27, .5, 1.66, pale)
    obj([P(q) for q in ((1.78, -.95, 1.6), (1.78, 1.0, 1.6), (1.78, -.05, 2.44))], [(0, 1, 2)], pale())
    for i, x in enumerate((-1.18, 0, 1.18)):
        door(x, .29, .54, 1.4, .46, lambda g=0, c=("#4f86c6", "#d9804a", "#4f9a62")[i]: mat(c))
        box(x + .34, x + .56, .28, .33, .9, 1.26, mat("#ffe2a0", edge=0, glow=.4)); box(x + .32, x + .58, .29, .35, 1.26, 1.31, deep); box(x + .32, x + .58, .29, .35, .85, .9, deep)
    for x in (-1.82, -.6, .6, 1.82): box(x - .045, x + .045, .98, 1.07, .54, 1.52, deep)
    for a, b in ((-1.82, -.6), (.6, 1.82)):
        beam((a, 1.02, .86), (b, 1.02, .86), .05, .05, wood)
        for i in range(7): x = a + (b - a) * (i + .5) / 7; box(x - .02, x + .02, 1.0, 1.04, .54, .86, wood)
    for s, e, z in ((1, 1.32, 1.46), (-1, 1.1, 1.62)): tiles(-2.05, 2.05, slope(-.05, 2.5, -.05 + s * e, z, .06), ORANGE, 9)
    beam((-2.1, -.05, 2.52), (2.1, -.05, 2.52), .1, .1, deep)
    for s in (-1, 1): finial((s * 2.08, -.05, 2.54), (s, 0), .34, deep)
    for i in range(4): box(-.5, .5, 1.12 + i * .15, 1.3 + i * .15, 0, .42 - i * .1, wood, .015)
    for x in (-1.5, 1.5): pot(x, 1.42, .95)
    lantern(-.6, 1.12, 1.18); lantern(.6, 1.12, 1.18)
    shoot(OUT("guesthouse"), 4.4, 3.4, 128)
def seedbank():
    """Raised seed store with jars on the open side and a drying tray."""
    for x in (-1.05, 0, 1.05):
        for y in (-.7, .7): post(x, y, .62, .1); lathe((x, y, .5), [(0, 0), (.2, 0), (.2, .06), (0, .08)], base())
    box(-1.25, 1.25, -.9, .9, .6, .7, wood)
    box(-1.02, 1.02, -.72, .36, .7, 1.72, mat("#5a3a22", edge=0)); F.board_wall(1, 1.08, -.78, .42, .7, 1.8, cream)
    box(-1.1, 1.1, .34, .4, .7, 1.78, mat("#6d4529", edge=0))
    obj([P(q) for q in ((1.1, -.95, 1.74), (1.1, .95, 1.74), (1.1, 0, 2.55))], [(0, 1, 2)], cream())
    for z in (.72, 1.06, 1.4):
        box(-1.04, 1.04, .38, .66, z, z + .05, pale)
        for i in range(8): x = -.9 + i * .257; c = ("#e0a94a", "#8fae4a", "#c25a3a", "#f0dfb0", "#6d4a7a", "#d9804a")[(i + int(z * 7)) % 6]; lathe((x, .53, z + .05), [(0, 0), (.085, 0), (.09, .15), (.06, .19), (0, .19)], mat(c, edge=.2)); lathe((x, .53, z + .235), [(0, 0), (.066, 0), (.06, .04), (0, .05)], deep())
    for x in (-1.12, 1.12): box(x - .06, x + .06, .34, .7, .7, 1.8, deep)
    for s in (1, -1): thatch(-1.45, 1.45, 0, 2.62, s * 1.18, 1.68, 6, 330)
    tube((-1.5, 0, 2.66), (1.5, 0, 2.66), .07, bamboo, knots=.4)
    for i in range(4): box(-.95, -.35, .9 + i * .17, 1.08 + i * .17, 0, .56 - i * .13, wood, .015)
    lathe((.75, 1.3, .3), [(0, 0), (.42, 0), (.46, .07), (.42, .05), (0, .03)], pale())
    for i in range(3): a = i * 2.1; tube((.75 + .3 * math.cos(a), 1.3 + .3 * math.sin(a), 0), (.75, 1.3, .32), .025, bamboo)
    for i in range(60): a, r = R.uniform(0, 6.28), .36 * math.sqrt(R.random()); ball((.75 + r * math.cos(a), 1.3 + r * math.sin(a), .36), .026, mat("#e8b84a", edge=0))
    shoot(OUT("seedbank"), 3.2, 3.2, 134)
def lighthouse():
    """Small wooden light at the end of the pier: white tower, red bands, a lit lantern room."""
    for i in range(9): a = i * .7; ball((1.0 * math.cos(a), .95 * math.sin(a), .1), R.uniform(.2, .32), base(), (1, 1, .7), .2)
    lathe((0, 0, 0), [(0, 0), (.9, 0), (.86, .3), (0, .32)], base())
    lathe((0, 0, .3), [(0, 0), (.66, 0), (.58, .75), (0, .76)], white()); lathe((0, 0, 1.04), [(0, 0), (.59, 0), (.53, .5), (0, .51)], mat("#d8513a", "#a8331f"))
    lathe((0, 0, 1.54), [(0, 0), (.53, 0), (.46, .65), (0, .66)], white()); lathe((0, 0, 2.18), [(0, 0), (.47, 0), (.42, .4), (0, .41)], mat("#d8513a", "#a8331f"))
    lathe((0, 0, 2.58), [(0, 0), (.66, 0), (.66, .07), (0, .08)], deep())
    for i in range(14): a = i * math.tau / 14; tube((.6 * math.cos(a), .6 * math.sin(a), 2.65), (.6 * math.cos(a), .6 * math.sin(a), 2.88), .018, white()); b = a + math.tau / 14; tube((.6 * math.cos(a), .6 * math.sin(a), 2.88), (.6 * math.cos(b), .6 * math.sin(b), 2.88), .02, white())
    lathe((0, 0, 2.66), [(0, 0), (.33, 0), (.33, .5), (0, .5)], mat("#ffe08a", "#ffc24a", edge=0, glow=1.6))
    for i in range(8): a = i * math.tau / 8; box(.34 * math.cos(a) - .025, .34 * math.cos(a) + .025, .34 * math.sin(a) - .025, .34 * math.sin(a) + .025, 2.66, 3.16, deep)
    lathe((0, 0, 3.15), [(0, 0), (.52, 0), (.3, .24), (.07, .42), (.05, .62), (0, .64)], mat("#c8452f", "#8a2a1c"))
    box(-.2, .2, .56, .7, .3, 1.0, mat("#4f7f9a")); box(-.26, .26, .55, .68, 1.0, 1.08, deep)
    box(-.1, .1, .44, .56, 1.75, 2.0, mat("#ffe2a0", edge=0, glow=.4))
    for i in range(3): box(-.32, .32, .72 + i * .17, .92 + i * .17, 0, .3 - i * .09, base, .02)
    lathe((.75, .75, .1), [(0, 0), (.16, 0), (.24, .12), (.2, .28), (.1, .34), (0, .34)], mat("#d9a45a", "#a87434", scale=3))
    shoot(OUT("lighthouse"), 2.6, 2.6, 176)
def nurseboat():
    """White covered boat with a green cross, moored along x."""
    n = 40; vs, fs = [], []
    for i in range(n + 1):
        t = i / n * 2 - 1; w = .52 * (1 - abs(t) ** 3.6); z = .08 + .26 * abs(t) ** 3
        for q, h in ((-1, .34), (-.92, .14), (-.5, 0), (0, -.03), (.5, 0), (.92, .14), (1, .34)): vs.append(P((1.9 * t, w * q, z + h - .06)))
    for i in range(n):
        for j in range(6): q = i * 7 + j; fs.append((q, q + 1, q + 8, q + 7))
    o = obj(vs, fs, white(), True); o.modifiers.new("s", "SOLIDIFY").thickness = .04
    f = lambda t, s: (1.9 * t, s * .53 * (1 - abs(t) ** 3.6), .08 + .26 * abs(t) ** 3 + .29)
    for s in (-1, 1):
        for i in range(n): beam(f(i / n * 2 - 1, s), f((i + 1) / n * 2 - 1, s), .06, .06, mat("#4f9a72", "#35704f"))
    box(-1.3, 1.3, -.42, .42, .28, .33, pale)
    box(-1.0, .75, -.38, .34, .33, .82, white); box(-.95, .7, .33, .37, .56, .78, mat("#bfe3ee", edge=0, glow=.15))
    for x in (-1.0, -.42, .16, .75): box(x - .03, x + .03, .32, .4, .33, 1.2, white); box(x - .03, x + .03, -.4, -.34, .33, 1.2, white)
    box(-.26, .02, .37, .41, .36, .54, mat("#ffffff", edge=0))
    for s, z in ((1, 1.16), (-1, 1.16)): tiles(-1.18, .95, slope(0, 1.44, s * .56, z, .02), ("#6fae8a", "#477f60"), 4)
    beam((-1.2, 0, 1.46), (.97, 0, 1.46), .07, .07, white())
    g = lambda _=0: mat("#2f9a5c", edge=0)
    for a, b, c, d, m in ((-.42, .22, 1.12, 1.62, white), (-.26, .06, 1.33, 1.41, g), (-.14, -.06, 1.21, 1.53, g)): box(a, b, .62 if m is white else .66, .66 if m is white else .68, c, d, m)
    box(-1.62, -1.34, -.03, .03, .6, .95, white); box(-1.56, -1.40, .03, .045, .75, .80, g); box(-1.505, -1.455, .03, .045, .69, .86, g); tube((-1.48, 0, .3), (-1.48, 0, .95), .02, white())
    lantern(1.12, .1, .98); tube((1.12, .1, .33), (1.12, .1, 1.2), .022, deep())
    lathe((1.1, -.1, .33), [(0, 0), (.14, 0), (.16, .16), (0, .18)], mat("#e8553c")); medbox = box(.95, 1.2, .12, .32, .33, .5, mat("#f4efe2"))
    shoot(OUT("nurseboat"), 4.2, 1.5, 84)
def playstage():
    """Open stage for the village play: curtains, lights, a painted back cloth of fields."""
    box(-1.7, 1.7, -.95, .95, 0, .5, wood)
    for i in range(18): box(-1.7 + i * .189, -1.7 + i * .189 + .178, -.95, .98, .48, .55, (pale, wood)[i % 2], .01)
    for i in range(17): box(-1.66 + i * .2, -1.66 + i * .2 + .17, .95, .99, .04, .46, mat(("#d8443a", "#f2b632")[i % 2]))
    for x in (-1.6, 1.6):
        for y in (-.85, .85): box(x - .065, x + .065, y - .065, y + .065, .5, 2.15, deep)
    box(-1.5, 1.5, -.86, -.80, .55, 2.05, mat("#8ccbe6", "#b9e2f0", edge=0)); box(-1.5, 1.5, -.80, -.785, .55, 1.0, mat("#9ac04a", "#78a238", edge=0)); box(-1.5, 1.5, -.785, -.77, .55, .8, mat("#e8c24a", "#caa032", edge=0))
    ball((.8, -.79, 1.72), .2, mat("#ffd23c", edge=0, glow=.3), (1, .08, 1))
    for x, h in ((-1.05, .5), (-.7, .36), (-.35, .56)): ball((x, -.785, .98), h * .8, mat("#5f8f7a", edge=0), (1, .03, 1))
    for s in (-1, 1):
        for i in range(7): x = s * (1.5 - i * .085); tube((x, .72 + .03 * (i % 2), .56), (x * .985 + s * .02, .74, 1.95), .06, mat("#c8382f", "#8f211c", edge=.2))
        beam((s * 1.55, .8, 1.15), (s * .93, .8, 1.15), .05, .06, gold())
    for i in range(16): x = -1.5 + i * .2; ball((x, .84, 1.98 - .06 * (i % 2)), .13, mat("#c8382f", "#8f211c", edge=.2), (1, .5, 1.1))
    for s, z in ((1, 2.12), (-1, 2.12)): tiles(-1.9, 1.9, slope(0, 2.85, s * 1.15, z, .07), BROWN, 7)
    beam((-1.95, 0, 2.87), (1.95, 0, 2.87), .1, .1, deep)
    for s in (-1, 1): finial((s * 1.93, 0, 2.9), (s, 0), .36)
    for i in range(9): ball((-1.6 + i * .4, 1.0, 2.0 - .1 * math.sin(i / 8 * math.pi)), .055, mat("#ffe08a", edge=0, glow=1.8))
    box(.2, .75, -.2, .1, .55, .82, pale); lathe((-.55, .1, .55), [(0, 0), (.17, 0), (.2, .12), (.17, .3), (.18, .34), (0, .33)], mat("#a8553a")); lathe((-.55, .1, .89), [(0, 0), (.18, 0), (0, .02)], cream())
    for i in range(3): box(-.4, .4, .98 + i * .16, 1.16 + i * .16, 0, .42 - i * .13, wood, .015)
    shoot(OUT("playstage"), 4.0, 3.0, 142)
def medbell():
    o = mat("#7f9a7a", "#8a6a34", spots=.5, rough=.6)
    lathe((0, 0, .02), [(0, .02), (.36, 0), (.33, .1), (.28, .32), (.24, .62), (.14, .8), (0, .84)], o); tube((-.09, 0, .84), (.09, 0, .92), .035, o); tube((.09, 0, .92), (.12, 0, .82), .035, o)
    for i in range(9): a = i * .7 - 1; ball((.31 * math.sin(a), .31 * math.cos(a), .1 + (i * .37 % 1) * .38), .05, mat("#f3e6d6", "#c9b49a", edge=0), (1, 1, .8))
    for i in range(5): tuft((.3 * math.cos(i * 1.3), .3 * math.sin(i * 1.3), 0), .12, 6, ("#6fae8a", "#3f7a5a"))
    shoot(OUT("medbell"), 1, .9, 54)
def worksite():
    for i in range(3): tube((-.9, -.4 + i * .17, .1), (.4, -.4 + i * .17, .1), .085, wood)
    for i in range(2): tube((-.86, -.31 + i * .17, .25), (.36, -.31 + i * .17, .25), .085, wood)
    for i in range(7): ball((.72 + .2 * math.cos(i * 2.4), -.15 + .2 * math.sin(i * 2.4), .1 + (i > 4) * .16), .15, stone(), (1, 1, .8), .3)
    box(-.75, -.05, .3, .7, 0, .34, pale); box(-.8, 0, .27, .73, .34, .38, wood); tube((-.6, .5, .4), (-.1, .56, .44), .025, wood()); box(-.18, 0, .46, .64, .39, .5, iron)
    box(.38, .43, .42, .47, 0, .8, deep); box(.12, .7, .47, .51, .48, .86, pale); box(.2, .62, .51, .52, .56, .78, mat("#2f6a4c", edge=0))
    shoot(OUT("worksite"), 2.1, 1.5, 58)
def tinbox():
    box(-.24, .24, -.16, .16, 0, .22, mat("#5f8f9a", "#8a5a34", spots=.6), .03); box(-.25, .25, -.17, .17, .2, .26, mat("#d9a441", "#8f5f22"), .02); box(-.04, .04, .16, .185, .12, .24, iron)
    shoot(OUT("tinbox"), .7, .6, 22)
def guitar():
    m = mat("#d98f45", "#9a5524"); d = lambda x, z: (x, .02, z)
    ball(d(-.16, .2), .2, m, (1, .4, 1)); ball(d(.06, .3), .15, m, (1, .45, 1)); ball((-.1, .09, .23), .055, deep(), (1, .4, 1)); beam(d(.12, .33), d(.5, .53), .06, .05, deep); beam(d(.48, .52), d(.6, .59), .09, .05, wood)
    shoot(OUT("guitar"), 1.2, .5, 40)
def pot1():
    lathe((0, 0, 0), [(0, 0), (.15, 0), (.21, .24), (.24, .24), (.24, .3), (.17, .3), (0, .27)], mat("#c46a3c", "#8f4424")); tuft((0, 0, .27), .28, 12); ball((.05, .02, .56), .07, mat("#fff6e4", edge=0)); ball((-.08, .04, .5), .06, mat("#f59ac0", edge=0))
    shoot(OUT("pot1"), .7, .6, 36)


# name: (w, d, tall): what shoot() was given; packed by atlas.py.
def tearow():
    """A clipped tea hedge along x, pale new shoots on top."""
    dirt(1.9, .42, tufts=6, straw=4)
    crown([(-1.5 + i * .5, 0, .24, .36) for i in range(7)] + [(-1.25 + i * .5, .06, .27, .32) for i in range(6)], 9000, (("#4f8a34", "#2f6424"), ("#6aa53e", "#417a2c"), ("#8cc04c", "#5a942f")), .075, .8)
    for _ in range(150): x = R.uniform(-1.75, 1.75); y = R.uniform(-.2, .24); tuft((x, y, .52 - abs(y) * .5 - max(0, abs(x) - 1.45) * .9), .11, 4, ("#c6e36a", "#8fbf45"), .5, .03)
    shoot(OUT("tearow"), 4, 1, 40)
def teahouse():
    """Hill farmhouse and tea room: teak boards, green tiles, a porch with red lanterns."""
    dirt(1.7, 1.5, tufts=18, straw=10); box(-1.4, 1.4, -1.1, 1.05, 0, .26, base(), .03); steps(-.5, 1.02, 2, .9, .13)
    walls(1.2, -1.0, .3, .26, 1.62, deep, wood, deep, .4); door(-.5, .33, .26, 1.32, .58, mat_red, pale); window(.55, .34, .8, .56, .5); window(1.24, -.35, .8, .5, .5, 1)
    F.gable(1.2, -1.0, .3, 1.62, .8, cream)
    J = ("#5c9a6c", "#3a6e4c")
    for s, k in ((1, 1), (-1, .74)): tiles(-1.45, 1.45, slope(-.35, 2.56, -.35 + s * 1.0 * k, 2.56 - .98 * k), J, 9)
    tube((-1.5, -.35, 2.6), (1.5, -.35, 2.6), .065, deep); [finial((1.5 * s, -.35, 2.58), (s, 0), .4) for s in (-1, 1)]
    for x in (-1.25, .1, 1.25): box(x - .055, x + .055, .88, .99, .26, 1.5, deep)
    tiles(-1.45, 1.45, slope(.26, 1.86, 1.16, 1.46, .04), J, 5)
    for x in (-.95, .55, 1.0): lantern(x, .95, 1.12, "#e2492f")
    box(.35, 1.1, .5, .82, .52, .58, pale); [box(x, x + .05, .54, .78, .26, .52, deep) for x in (.4, 1.0)]
    lathe((.6, .66, .58), [(0, 0), (.08, 0), (.11, .07), (.06, .14), (0, .16)], mat("#8a4a30", "#5e2d1c")); [lathe((x, .7, .58), [(0, 0), (.035, 0), (.045, .06), (.03, .05), (0, .02)], white()) for x in (.78, .92)]
    pot(1.5, 1.1, 1, ("#f7a8c4", "#fff0f4", "#f58cae")); shoot(OUT("teahouse"), 3.6, 3, 140)
mat_red = lambda g=0: mat("#a8402e", "#7a2a1e", g)
def teadry():
    """Bamboo trays of leaves drying in the sun on a rack."""
    for x in (-.85, .85):
        for y in (-.4, .4): tube((x, y, 0), (x, y, .62 if y > 0 else .9), .04, bamboo, knots=.3)
    for y, z in ((-.4, .84), (.4, .56)): tube((-1.0, y, z), (1.0, y, z), .035, bamboo, knots=.4)
    for i, c in enumerate(("#6f9a3e", "#4c7430", "#7a5a34")):
        x = -.62 + i * .62; M = pale
        lathe((x, 0, .70), [(0, 0), (.30, 0), (.33, .06), (.30, .05), (0, .02)], M())
        for _ in range(70): a, r = R.uniform(0, 6.28), .27 * math.sqrt(R.random()); ball((x + r * math.cos(a), r * math.sin(a), .76), .03, mat(c, edge=0), (1.4, .8, .5))
    lathe((1.2, .35, 0), [(0, 0), (.2, 0), (.28, .3), (.25, .3), (0, .24)], mat("#c9964f", "#8f6530", scale=3)); [ball((1.2 + R.uniform(-.18, .18), .35 + R.uniform(-.18, .18), .33), .06, mat("#7fae42", "#56822e", edge=0)) for _ in range(16)]
    shoot(OUT("teadry"), 2.6, 1.4, 48)
def observatory():
    """Round white tower with an open copper-green dome and a telescope looking out."""
    dirt(1.7, 1.6, tufts=16, straw=6); lathe((0, 0, 0), [(0, 0), (1.45, 0), (1.42, .2), (0, .22)], base()); steps(0, 1.36, 2, .8, .1)
    lathe((0, 0, .2), [(0, 0), (1.18, 0), (1.14, 1.3), (0, 1.32)], plaster()); lathe((0, 0, .2), [(0, 0), (1.22, 0), (1.21, .34), (1.15, .36), (0, .36)], mat("#7c94a8", "#566c80"))
    lathe((0, 0, 1.48), [(0, 0), (1.3, 0), (1.3, .1), (0, .12)], wood())
    cop = mat("#5fa39a", "#3c736c", edge=.4, rough=.5); n, m = 40, 14; vs, fs = [], []
    for j in range(m + 1):
        b = j / m * math.pi / 2
        for i in range(n): a = i * math.tau / n; vs.append(P((1.14 * math.cos(a) * math.cos(b), 1.14 * math.sin(a) * math.cos(b), 1.58 + 1.05 * math.sin(b))))
    cut = lambda i: abs(((i + .5) / n * 360 - 58 + 180) % 360 - 180) < 13
    for j in range(m):
        for i in range(n):
            if not (cut(i) and j > 1): fs.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    o = obj(vs, fs, cop, True, fix=False); o.modifiers.new("s", "SOLIDIFY").thickness = .05
    ball((0, 0, 1.75), .8, mat("#1e2c4c", "#141d36", edge=0), (1, 1, .9))
    d = (math.cos(math.radians(58)) * .62, math.sin(math.radians(58)) * .62, .74); at = lambda k: (d[0] * k, d[1] * k, 1.75 + d[2] * k)
    tube(at(.5), at(1.75), .16, white()); tube(at(1.68), at(1.86), .2, gold()); tube(at(1.0), at(1.12), .18, gold())
    for i in range(8): a = i * math.pi / 4 + .2; box(1.12 * math.cos(a) - .05, 1.12 * math.cos(a) + .05, 1.12 * math.sin(a) - .05, 1.12 * math.sin(a) + .05, 1.36, 1.5, deep)
    box(-.28, .28, 1.04, 1.2, .22, 1.18, mat("#3f6486", "#2c4964")); box(-.36, .36, 1.02, 1.24, 1.18, 1.27, deep); ball((.16, 1.21, .7), .035, gold())
    for a in (.25,): box(1.02, 1.2, .1, .5, .8, 1.16, mat("#ffe2a0", edge=0, glow=.5)); box(1.06, 1.22, .04, .56, 1.16, 1.22, deep); box(1.06, 1.22, .04, .56, .74, .8, deep)
    lantern(.62, 1.22, .98, "#ffc24a"); pot(-1.2, 1.15, .9, ("#cfd8ff", "#f4f0ff", "#9fb0f0")); shoot(OUT("observatory"), 3.2, 3.2, 150)
def scope():
    """Telescope on a tripod with a stool."""
    for a in (.5, 2.6, 4.7): tube((.34 * math.cos(a), .34 * math.sin(a), 0), (0, 0, .86), .035, wood)
    ball((0, 0, .88), .08, gold()); tube((-.3, -.2, .72), (.42, .28, 1.24), .1, mat("#3f6486", "#2c4964"), .13); tube((.38, .253, 1.21), (.5, .333, 1.30), .15, gold()); tube((-.44, -.293, .62), (-.3, -.2, .72), .05, iron())
    for x, y in ((-.72, .3), (-.52, .5), (-.9, .52)): tube((x, y, 0), (x, y, .26), .028, deep)
    lathe((-.72, .44, .26), [(0, 0), (.2, 0), (.2, .05), (0, .06)], pale()); shoot(OUT("scope"), 1.8, 1.4, 60)
def campfire():
    for i in range(10): a = i * .628; ball((.42 * math.cos(a), .42 * math.sin(a), .07), .12, base(), (1, 1, .8), .2)
    for i in range(5): a = i * 1.257; tube((.3 * math.cos(a), .3 * math.sin(a), .06), (0, 0, .34), .05, mat("#5e3a24", "#3a2214", 0))
    for i in range(9): a = i * 2.4; r = .02 + .013 * i; h = .62 - .045 * i; lathe((r * math.cos(a), r * math.sin(a), .1), [(0, 0), (.09, .06), (.06, h * .6), (0, h)], mat(("#ffd34a", "#ff9a2e", "#f4622a")[i % 3], edge=0, glow=1.4))
    for a in (.5, 2.6, 4.7): x, y = .95 * math.cos(a), .95 * math.sin(a); tube((x - .34 * math.sin(a), y + .34 * math.cos(a), .13), (x + .34 * math.sin(a), y - .34 * math.cos(a), .13), .13, wood)
    shoot(OUT("campfire"), 2.2, 2.2, 36)
def mangrove():
    """Mangrove on arching prop roots, standing in the water."""
    tube((0, 0, .62), (.04, 0, 1.5), .1, mat("#8a6248", "#5f3f2c", 1), .07)
    for i in range(11):
        a = i * 2.4; L = .34 + .06 * (i % 4); z = .62 + .06 * (i % 5); q = [(L * 1.5 * math.sin(k / 6 * 1.57) * math.cos(a), L * 1.5 * math.sin(k / 6 * 1.57) * math.sin(a), z * math.cos(k / 6 * 1.57) - .06) for k in range(7)]
        for k in range(6): tube(q[k], q[k + 1], .042, mat("#9a7050", "#6a4732"), .036)
    crown([(.4, 0, 1.45, .42), (-.38, .3, 1.45, .4), (-.3, -.4, 1.55, .4), (.25, .42, 1.38, .36), (.25, -.42, 1.55, .4), (0, 0, 1.8, .46)], 9500, (("#4c9a4a", "#2c6c3a"), ("#74b850", "#458a3c"), ("#a2d062", "#649f42")), .1, .85)
    for i in range(12): a = i * 2.4; x, y = .5 * math.cos(a), .5 * math.sin(a); tube((x, y, 1.22), (x, y, .94), .02, mat("#7a9a3c", edge=0))
    shoot(OUT("mangrove"), 2, 2, 98)
def sprout():
    for x, y, h in ((0, 0, .5), (.16, .1, .36)):
        tube((x, y, 0), (x, y, h), .022, mat("#7a9a3c", "#5a7428"))
        for k in range(4): a = k * 1.571 + h; ball((x + .09 * math.cos(a), y + .09 * math.sin(a), h + .02 + .02 * (k % 2)), .09, mat("#86c458", "#4f9240", edge=0), (1.1, 1.1, .35))
    tube((-.12, .06, 0), (-.12, .06, .56), .02, bamboo); box(-.2, -.04, .05, .075, .44, .56, mat("#5ac0c8", edge=0)); shoot(OUT("sprout"), .8, .8, 34)
def babycrab():
    red = lambda: mat("#e2603a", "#b8432a", edge=0); ball((0, 0, .12), .15, red(), (1.3, .95, .7))
    for s in (-1, 1):
        tube((s * .16, .08, .12), (s * .28, .2, .16), .03, red()); ball((s * .3, .25, .18), .075, red(), (.8, 1.1, .8)); tube((s * .06, .1, .2), (s * .07, .13, .28), .014, red()); ball((s * .07, .135, .29), .026, mat("#241812", edge=0))
        for k in range(3): tube((s * .15, -.1 + k * .07, .1), (s * .29, -.14 + k * .1, .01), .018, red())
    shoot(OUT("babycrab"), .8, .8, 16)
def crabhouse():
    """Stilt house of the crab bank: teal boards, tin roof, nets and tanks on the deck."""
    for x in (-1.35, -.45, .45, 1.35):
        for y in (-1.0, .1, 1.0): tube((x, y, -.35), (x, y, .5), .065, deep)
    for i in range(17): box(-1.5 + i * .177, -1.5 + i * .177 + .168, -1.12, 1.12, .46, .54, (wood, pale)[i % 2], .01)
    teal = lambda g=0: mat("#6db7b4", "#458885", g)
    box(-1.12, .72, -.92, .16, .54, 1.62, mat("#5a3a22", edge=0)); F.board_wall(0, .18, -1.18, .78, .54, 1.7, teal); F.board_wall(1, .78, -.98, .18, .54, 1.7, teal)
    door(-.65, .22, .54, 1.44, .52, white, pale); window(.2, .22, .95, .44, .42, 0, white); window(.82, -.4, .95, .44, .42, 1, white); F.gable(.78, -.98, .18, 1.7, .5, white)
    red = lambda: mat("#d98a5a", "#a85f38", 0, spot="#a8764e", spots=.3, rough=.6, edge=.5)
    tin_roof(-1.4, 1.0, -.4, 2.3, .5, 1.62, red(), 17, 3); tin_roof(-1.4, 1.0, -.4, 2.3, -1.1, 1.74, red(), 17, 2); tube((-1.44, -.4, 2.33), (1.04, -.4, 2.33), .05, deep)
    for x in (-1.45, -.1, 1.45): tube((x, 1.05, .5), (x, 1.05, 1.0), .035, wood)
    tube((-.1, 1.05, .95), (1.45, 1.05, .95), .025, white()); tube((1.45, 1.05, .95), (1.45, -1.0, .95), .025, white())
    for x, y in ((1.15, .62), (1.15, .0)): lathe((x, y, .54), [(0, 0), (.24, 0), (.26, .3), (.22, .3), (0, .25)], mat("#4f86c6", "#35629c")); lathe((x, y, .8), [(0, 0), (.22, 0), (0, .01)], mat("#8fd8e0", rough=.15, edge=0))
    for i in range(3): lathe((.2 + i * .26, .85, .54), [(0, 0), (.1, 0), (.13, .1), (.1, .2), (0, .2)], mat("#c9964f", "#8f6530", scale=3))
    box(-.42, .5, 1.13, 1.17, .54, .56, wood); box(-1.42, -.98, 1.12, 1.17, .98, 1.32, pale, .02); ball((-1.2, 1.18, 1.14), .09, mat("#e2603a", edge=0), (1.2, .3, .8))
    for i in range(3): box(-.95, -.35, 1.12 + i * .16, 1.29 + i * .16, .0, .42 - i * .12, wood, .015)
    shoot(OUT("crabhouse"), 3.4, 2.8, 120)

def resthut():
    """Halfway shelter on the hill path: thatch on four posts, a bench around, a kettle that is always warm."""
    dirt(1.6, 1.4, tufts=16, straw=8)
    for i in range(11): a = i * .571; ball((1.32 * math.cos(a), 1.1 * math.sin(a), .06), R.uniform(.13, .2), stone(), (1, 1, .7), .25)
    box(-1.15, 1.15, -.9, .9, 0, .2, base(), .04)
    for x in (-1.0, 1.0):
        for y in (-.75, .75): post(x, y, 1.72, .1)
    for y in (-.72,): box(-.95, .95, y - .16, y + .2, .5, .57, pale); box(-.95, .95, y - .2, y - .14, .68, 1.02, wood)
    box(-1.0, -.66, -.7, .6, .5, .57, pale)
    for x, y in ((-.8, .5), (-.3, -.7), (.4, -.7), (.88, -.7)): box(x - .05, x + .05, y - .05, y + .05, .18, .5, deep)
    lathe((.35, .15, .2), [(0, 0), (.24, 0), (.27, .16), (.2, .26), (0, .24)], mat("#a8553a", "#6f3222")); ball((.35, .15, .45), .1, mat("#ff9a3c", edge=0, glow=1.2), (1, 1, .4))
    lathe((.35, .15, .5), [(0, 0), (.15, 0), (.19, .1), (.13, .23), (.05, .27), (0, .3)], mat("#4a4f58", "#2c3038")); tube((.35, .15, .8), (.35, .15, .86), .03, deep()); tube((.5, .2, .6), (.66, .26, .72), .03, iron())
    lathe((-.78, -.1, .57), [(0, 0), (.05, 0), (.065, .08), (.05, .07), (0, .03)], white()); lathe((-.78, .16, .57), [(0, 0), (.05, 0), (.065, .08), (.05, .07), (0, .03)], white()); lathe((.1, -.66, .57), [(0, 0), (.05, 0), (.065, .08), (.05, .07), (0, .03)], white())
    lathe((1.36, .85, 0), [(0, 0), (.2, 0), (.3, .2), (.28, .42), (.18, .5), (.2, .54), (0, .52)], mat("#8a4a30", "#5e2d1c")); lathe((1.36, .85, .52), [(0, 0), (.23, 0), (.2, .05), (0, .07)], pale())
    for s in (1, -1): thatch(-1.4, 1.4, 0, 2.5, s * 1.2, 1.62, 6, 330)
    tube((-1.46, 0, 2.54), (1.46, 0, 2.54), .07, bamboo, knots=.4)
    lantern(-1.0, .86, 1.12, "#e2492f"); lantern(1.0, .86, 1.12, "#e2492f")
    for i in range(3): tube((-1.42 + i * .1, 1.0 + i * .06, .02), (-1.13 + i * .03, .82 + i * .03, 1.2), .03, bamboo, knots=.4)
    shoot(OUT("resthut"), 3.3, 3.0, 134)
def skyscreen():
    """Open-air picture screen on the star field: white cloth between bamboo masts, projector, cushions."""
    dirt(1.9, 1.3, tufts=14, straw=6)
    for x in (-1.5, 1.5):
        tube((x, -.6, 0), (x, -.6, 2.5), .075, bamboo, knots=.35); tube((x, -.6, 1.5), (x * 1.18, -1.15, 0), .045, bamboo, knots=.4); ball((x, -.6, 2.54), .1, gold())
    for z in (.62, 2.36): tube((-1.62, -.6, z), (1.62, -.6, z), .055, bamboo, knots=.4)
    box(-1.36, 1.36, -.6, -.56, .72, 2.28, mat("#22304f", edge=0)); box(-1.28, 1.28, -.56, -.54, .8, 2.2, mat("#fdf6e2", "#f3e7c8", edge=0, glow=.35))
    for i in range(9): x = -1.28 + i * .32; tube((x, -.56, 2.24), (x, -.58, 2.36), .014, deep()); tube((x, -.56, .76), (x, -.58, .62), .014, deep())
    for x, z, r in ((-.86, 1.86, .035), (-.4, 1.98, .028), (.1, 1.78, .034), (.62, 1.95, .03), (.95, 1.62, .036), (-.95, 1.4, .028), (.42, 1.45, .026)): ball((x, -.535, z), r, mat("#ffb52e", edge=0, glow=.8), (1, .2, 1))
    for x, h in ((-.9, .34), (-.45, .22), (.1, .4), (.62, .26), (.98, .36)): ball((x, -.54, .82), h, mat("#4f7f9a", edge=0), (1.1, .03, .8))
    ball((.5, -.525, 1.14), .1, mat("#e8553c", edge=0), (1, .1, 1.1)); ball((-.12, -.525, 1.14), .1, mat("#3d9a5e", edge=0), (1, .1, 1.1))
    box(.55, 1.05, .52, .95, .42, .48, pale); [box(x, x + .05, y, y + .05, 0, .42, deep) for x in (.57, .98) for y in (.55, .88)]
    box(.64, .96, .6, .88, .48, .74, mat("#3f6486", "#2c4964")); tube((.8, .6, .62), (.76, .42, .66), .07, gold()); [lathe((x, .72, .84), [(0, -.03), (.12, -.03), (.12, .03), (0, .03)], iron()) for x in (.7, .9)]
    for x, y, c in ((-1.0, .35, "#c8382f"), (-.5, .62, "#f2b632"), (-1.15, .85, "#4f86c6"), (-.1, .3, "#4f9a62"), (0, .95, "#a878c8")): ball((x, y, .1), .2, mat(c, edge=.2), (1.1, 1, .45))
    for i in range(11): ball((-1.5 + i * .3, -.6, 2.5 - .13 * math.sin(i / 10 * math.pi)), .045, mat("#ffe08a", edge=0, glow=1.8))
    shoot(OUT("skyscreen"), 3.7, 2.8, 130)
def rootdeck():
    """Lookout on stilts in the mangroves: a railed deck with a palm roof and a ladder down to the water."""
    for x in (-1.1, 0, 1.1):
        for y in (-.8, .8): tube((x * 1.08, y * 1.08, -.05), (x, y, .92), .07, deep)
    for y in (-.8, .8): beam((-1.1, y, .3), (1.1, y, .75), .05, .05, wood); beam((-1.1, y, .75), (1.1, y, .3), .05, .05, wood)
    box(-1.25, 1.25, -.95, .95, .88, .96, wood)
    for i in range(14): box(-1.25 + i * .179, -1.25 + i * .179 + .167, -.95, .97, .95, 1.01, (pale, wood)[i % 2], .01)
    for x in (-1.15, 1.15):
        for y in (-.85, .85): box(x - .05, x + .05, y - .05, y + .05, 1.0, 2.2, deep)
    for x in (-.4, .4, 1.15): box(x - .035, x + .035, .85, .92, 1.0, 1.44, wood)
    beam((-.4, .885, 1.44), (1.15, .885, 1.44), .06, .06, pale); beam((-.4, .885, 1.22), (1.15, .885, 1.22), .04, .04, wood)
    for z, w, m in ((1.44, .06, pale), (1.22, .04, wood)): beam((1.15, -.85, z), (1.15, .9, z), w, w, m); beam((-1.15, -.85, z), (1.15, -.85, z), w, w, m)
    for s in (1, -1): thatch(-1.4, 1.4, 0, 2.86, s * 1.15, 2.12, 6, 330, )
    tube((-1.46, 0, 2.9), (1.46, 0, 2.9), .065, bamboo, knots=.4)
    for x in (-.98, -.56): tube((x, 1.42, 0), (x, .95, 1.12), .035, bamboo, knots=.4)
    for i in range(5): z = .14 + i * .2; y = 1.42 - .47 * z / 1.12; tube((-1.0, y, z), (-.54, y, z), .028, bamboo())
    ball((.25, .5, 1.12), .001, gold()); tube((.55, .55, 1.0), (.55, .55, 1.5), .03, iron()); tube((.42, .68, 1.62), (.72, .38, 1.5), .06, mat("#3f6486", "#2c4964"), .085)
    box(-.1, .32, .92, .96, 1.24, 1.54, pale); ball((.11, .965, 1.37), .075, mat("#e8553c", edge=0), (1.3, .2, .8)); [tube((.11, .97, 1.37), (.11 + s * .14, .97, 1.46), .012, mat("#e8553c", edge=0)) for s in (-1, 1)]
    for x, y, h in ((-1.5, -.5, .5), (1.5, .3, .42), (1.35, -.9, .55), (-1.4, .5, .36)):
        for i in range(4): a = i * 1.6; tube((x + .16 * math.cos(a), y + .16 * math.sin(a), 0), (x, y, h * .5), .025, deep)
        tuft((x, y, h * .45), h * .7, 12, ("#6fae52", "#3f7a3a"))
    lantern(-1.15, .92, 1.7)
    shoot(OUT("rootdeck"), 3.4, 3.2, 150)
def goodshall():
    """Open hall for the village's own goods: shelves of jars and cloth, a counter with stamped labels, red cloth roof edge."""
    box(-1.65, 1.65, -.95, .95, 0, .2, base(), .04)
    box(-1.5, 1.5, -.8, -.1, .2, 1.6, mat("#5a3a22", edge=0)); F.board_wall(1, 1.52, -.84, .5, .2, 1.72, pale)
    obj([P(q) for q in ((1.54, -.98, 1.66), (1.54, .98, 1.66), (1.54, 0, 2.5))], [(0, 1, 2)], pale())
    for x in (-1.55, 0, 1.55): box(x - .06, x + .06, .72, .84, .2, 1.6, deep)
    for z in (.62, .98, 1.32):
        box(-1.46, 1.46, -.12, .16, z, z + .05, pale)
        for i in range(12):
            x = -1.34 + i * .244; k = (i * 5 + int(z * 10)) % 5
            if k < 2: lathe((x, .03, z + .05), [(0, 0), (.08, 0), (.085, .13), (.055, .17), (0, .17)], mat(("#e0a94a", "#c25a3a", "#8fae4a")[i % 3], edge=.2)); lathe((x, .03, z + .215), [(0, 0), (.065, 0), (.055, .04), (0, .05)], cream())
            elif k == 2: box(x - .1, x + .1, -.06, .12, z + .05, z + .15, mat("#4f86c6")); box(x - .09, x + .09, -.05, .12, z + .15, z + .22, mat("#d8443a"))
            elif k == 3: lathe((x, .03, z + .05), [(0, 0), (.09, 0), (.11, .1), (.1, .09), (0, .04)], mat("#c9964f", "#8f6530", scale=3))
            else: box(x - .08, x + .08, -.02, .1, z + .05, z + .2, mat("#f2dfb4")); box(x - .04, x + .04, .1, .11, z + .1, z + .16, mat("#c8382f", edge=0))
    box(-1.2, .5, .52, .84, .2, .74, wood); box(-1.27, .57, .47, .9, .74, .8, pale)
    for i in range(5): box(-1.1 + i * .3, -.9 + i * .3, .6, .74, .8, .92, mat("#f5e6bd")); box(-1.05 + i * .3, -.95 + i * .3, .74, .755, .83, .89, mat("#c8382f", edge=0))
    lathe((.42, .66, .8), [(0, 0), (.05, 0), (.03, .06), (.045, .14), (0, .16)], deep())
    for s, e, z in ((1, 1.2, 1.62), (-1, 1.15, 1.66)): tiles(-1.85, 1.85, slope(0, 2.55, s * e, z, .07), BLUE, 9)
    beam((-1.9, 0, 2.57), (1.9, 0, 2.57), .1, .1, deep)
    for s in (-1, 1): finial((s * 1.88, 0, 2.6), (s, 0), .36)
    box(-.72, .72, 1.02, 1.09, 1.3, 1.66, pale, .03); ball((0, 1.1, 1.48), .12, mat("#f2b632", edge=0), (1, .15, 1)); [ball((x, 1.1, 1.48), .055, mat("#4f9a62", edge=0), (2.4, .2, 1)) for x in (-.36, .36)]
    for i in range(9): x = -1.6 + i * .4; box(x - .13, x + .13, 1.17, 1.19, 1.42 - .05 * (i % 2), 1.6, mat(("#d8443a", "#fff3d2")[i % 2], edge=.2)) if abs(x) > .8 else None
    pot(-1.75, 1.15, .95); pot(1.8, 1.15, .95, ("#ffd23c", "#fff6e4", "#f0b02e"))
    shoot(OUT("goodshall"), 4.0, 3.0, 132)
def roundhall():
    """Round open hall with one round table and no head seat."""
    lathe((0, 0, 0), [(0, 0), (1.72, 0), (1.7, .16), (0, .18)], base()); steps(0, 1.62, 1, 1.0, .1)
    for i in range(8): a = i * math.tau / 8 + math.pi / 8; post(1.42 * math.cos(a), 1.42 * math.sin(a), 1.7, .085)
    for i in range(16): a, b = i * math.tau / 16 + math.pi / 8, (i + 1) * math.tau / 16 + math.pi / 8; beam((1.42 * math.cos(a), 1.42 * math.sin(a), 1.7), (1.42 * math.cos(b), 1.42 * math.sin(b), 1.7), .08, .1, deep)
    lathe((0, 0, .17), [(0, 0), (.16, 0), (.12, .38), (0, .38)], deep()); lathe((0, 0, .55), [(0, 0), (.62, 0), (.64, .05), (.6, .08), (0, .08)], pale())
    for i in range(9):
        a = i * math.tau / 9 + .25; x, y = .98 * math.cos(a), .98 * math.sin(a)
        lathe((x, y, .17), [(0, 0), (.14, 0), (.15, .2), (.16, .24), (0, .25)], (wood, pale, deep)[i % 3]())
    box(-.17, .17, -.1, .14, .63, .67, mat("#2f6a4c")); box(-.15, .15, -.08, .12, .67, .68, cream())
    for i in range(5): a = i * 1.256 + .5; lathe((.42 * math.cos(a), .42 * math.sin(a), .63), [(0, 0), (.04, 0), (.05, .07), (.04, .06), (0, .03)], white())
    n = 14
    for ring, (r0, z0, r1, z1) in enumerate(((1.85, 1.62, .9, 2.24), (.86, 2.3, .1, 2.86))):
        for i in range(n * 4):
            a = i * math.tau / (n * 4)
            for k in range(6 if ring == 0 else 5):
                f = (k + .5 * (i % 2)) / 6; r = r0 + (r1 - r0) * f; z = z0 + (z1 - z0) * f
                ball((r * math.cos(a), r * math.sin(a), z), .13 * (r / r0) ** .5, mat(("#b8622e", "#a85428", "#c87038")[(i + k) % 3], edge=.15), (1.0, 1.0, .5))
        lathe((0, 0, z0 - .06), [(r0 - .06, 0), (r1, z1 - z0), (r1 - .05, z1 - z0 - .03), (r0 - .16, -.02)], mat("#7a4425"))
    lathe((0, 0, 2.18), [(0, 0), (.84, 0), (.84, .12), (0, .12)], deep())
    lathe((0, 0, 2.84), [(0, 0), (.14, 0), (.1, .1), (.13, .2), (.03, .42), (0, .46)], gold())
    for i in (1, 2): a = i * math.tau / 8 + math.pi / 8; lantern(1.42 * math.cos(a), 1.42 * math.sin(a) + .1, 1.16)
    for x, y in ((-1.75, 1.0), (1.75, 1.0)): pot(x, y, 1)
    shoot(OUT("roundhall"), 4.2, 4.0, 142)
stage = {"resthut": (3.3, 3.0, 134), "skyscreen": (3.7, 2.8, 130), "rootdeck": (3.4, 3.2, 150), "goodshall": (4.0, 3.0, 132), "roundhall": (4.2, 4.0, 142),
         "tearow": (4, 1, 40), "teahouse": (3.6, 3, 140), "teadry": (2.6, 1.4, 48), "observatory": (3.2, 3.2, 150), "scope": (1.8, 1.4, 60), "campfire": (2.2, 2.2, 36), "mangrove": (2, 2, 98), "sprout": (.8, .8, 34), "babycrab": (.8, .8, 16), "crabhouse": (3.4, 2.8, 120),
         "guesthouse": (4.4, 3.4, 128), "seedbank": (3.2, 3.2, 134), "lighthouse": (2.6, 2.6, 176), "nurseboat": (4.2, 1.5, 84), "playstage": (4.0, 3.0, 142), "arch": (4.3, 1.3, 132), "raft": (3.6, 2, 104), "weir": (4, 1.7, 66), "school": (4.1, 3.1, 128), "belltower": (2.3, 2.5, 178), "medbell": (1, .9, 54), "worksite": (2.1, 1.5, 58), "tinbox": (.7, .6, 22), "guitar": (1.2, .5, 40), "pot1": (.7, .6, 36), "kite": (1, .6, 46), "peddler": (2, 1, 80), "shell": (.7, .4, 22), "paper": (.7, .7, 16), "mango1": (.7, .6, 20), "book1": (.7, .6, 18), "medbag": (.9, .6, 28), "flowbasket": (.8, .7, 32), "turtle": (1.3, 1, 34), "handcart": (2, 1.5, 58), "fallen": (2.6, 1.6, 48),
         "clinic": (3, 2, 122), "library": (3, 2, 146), "coop": (3.4, 2, 122), "bakery": (3, 2, 142), "temple": (3, 4, 158), "chedi": (2, 2, 108), "watgate": (3.6, .6, 112), "banyan": (3.4, 3.4, 142),
         "shade": (2, 2, 92), "blossom": (2, 2, 88), "golden": (2, 2, 88), "bush": (1.2, 1.2, 34), "palm2": (2, 2, 128), "stall_blue": (2, 1.4, 84), "stall_gold": (2, 1.4, 84), "stall_red": (2, 1.4, 84), "stall_plum": (2, 1.4, 84),
         "barn": (3, 3.2, 112), "hut": (3, 2, 112), "boat": (4, 1, 52), "pavilion": (2.4, 2, 104), "windmill": (1.4, 1.4, 112), "cave": (3.6, 2, 116), "fence_x": (1, .2, 30), "fence_y": (.2, 1, 30), "bench": (1.4, .6, 34),
         "lamp": (.8, .6, 62), "board": (1.4, .6, 56), "bed_rose": (2, 1, 26), "bed_sun": (2, 1, 26), "bed_plum": (2, 1, 26), "crates": (1.2, .8, 36), "hay": (1.2, 1, 34), "logs": (1, 1.2, 34), "parasol": (1.8, 1.8, 62), "well": (1.4, 1.2, 66)}

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    OUT = lambda n: os.path.join(out, n + ".png")
    for name in sys.argv[2:] or stage:
        reset(); globals()[name]()

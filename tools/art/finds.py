"""Fish, insects and cave finds for the collection: python tools/art/finds.py OUTDIR [name ...]
packfinds.py puts them in one sheet in the order of `names`."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

names = ["w%d" % i for i in range(17)] + ["b%d" % i for i in range(16)] + ["r%d" % i for i in range(14)]
flat = lambda c, d=None, **k: mat(c, d, **{"edge": .25, "vary": 0, "rough": .5, "scale": .5, **k})
gloss = lambda c, d=None, **k: mat(c, d, **{"edge": .3, "vary": 0, "rough": .2, "scale": .6, **k})
black = lambda: gloss("#231a18")


def loft(prof, m, half=0, n=26, k=28):
    """Body along x. prof(t) gives middle height, half height and half width; half: 1 back only, -1 belly only."""
    vs, fs = [], []; a0, a1 = {0: (0, math.tau), 1: (-.25, math.pi + .25), -1: (math.pi - .05, math.tau + .05)}[half]
    for i in range(n + 1):
        x, z, h, w = prof(i / n)
        if half < 0: h *= .985; w *= .985
        for j in range(k + 1): a = a0 + (a1 - a0) * j / k; vs.append(P((x, w * math.cos(a), z + h * math.sin(a))))
    fs = [(i * (k + 1) + j, i * (k + 1) + j + 1, (i + 1) * (k + 1) + j + 1, (i + 1) * (k + 1) + j) for i in range(n) for j in range(k)]
    return obj(vs, fs, m, True)


def smooth(pts, n=5):
    out = []; k = len(pts)
    for i in range(k):
        a, b, c, d = pts[i - 1], pts[i], pts[(i + 1) % k], pts[(i + 2) % k]
        for j in range(n):
            t = j / n; f = lambda p, q, r, s: .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3)
            out.append((f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])))
    return out
def fin(pts, m, y=0, t=.03): return plateau(pts, y, t, m, .012)


def fish(back, belly, fins, L=.75, H=.25, W=.13, nose=.62, tail=.24, dorsal=((-.25, .2), (-.1, .42), (.2, .36), (.3, .15)), anal=((-.3, -.12), (-.34, -.33), (-.05, -.18)), eye=.06, hump=0, fork=.1):
    def prof(t):  # t: tail to nose
        e = math.sin(math.pi * min(1, .06 + .94 * t) ** (.88 / nose)) ** .62 if t < 1 else 0
        return (-L + 2 * L * t, .5 + hump * math.sin(math.pi * t) * .5, max(.004, H * max(e, .22 * (1 - t) ** 2 * (t < .3))), max(.003, W * max(e, .1 * (1 - t))))
    loft(prof, gloss(*back), 1); loft(prof, gloss(*belly), -1)
    f = flat(*fins); z = lambda q: smooth([(x * L / .75, .5 + v) for x, v in q], 4)
    fin(smooth([(-L + .08, .5 + .03), (-L - tail, .5 + tail * 1.05), (-L - tail + fork, .5), (-L - tail, .5 - tail * 1.05), (-L + .08, .5 - .03)], 4), f)
    if dorsal: fin(z(dorsal), f)
    if anal: fin(z(anal), f)
    fin([(.30 * L, .47), (.02 * L, .5), (.0, .34), (.16 * L, .36)], flat(fins[0], fins[1]), W * .95, .02)
    if eye:
        ex = L * .70; ball((ex, W * .62, .5 + H * .22), eye, gloss("#fffdf4")); ball((ex + .012, W * .62 + eye * .6, .5 + H * .22), eye * .62, black())
    beam((L * .56, W * .82, .5 + H * .45), (L * .52, W * .9, .5 - H * .4), .012, .02, flat(fins[1]))


def whisk(L, n=2, z=.44, c="#4a3a34"):
    for i in range(n):
        for s in (1, -1): tube((L * .9, s * .05, z), (L * .9 + .16 - i * .1, s * .15, z - .14 - i * .07), .011, flat(c), .004, 6)


def marks(pts, c, r=.05, sq=(1, .3, 1)):
    for x, y, z in pts: ball((x, y, z), r, gloss(c), sq)


def w0(): fish(("#dfe6e4", "#9fb0b0"), ("#fbfaf0", "#dfe0d2"), ("#f0793a", "#c4501f"), .66, .32, .12, .7)
def w1(): fish(("#7b7a45", "#4d5030"), ("#d9c98a", "#b39f5c"), ("#5f5a34", "#3c3a22"), .62, .26, .14, .6, .2, ((-.42, .12), (-.4, .32), (-.2, .3), (-.1, .38), (.0, .31), (.12, .38), (.22, .29), (.35, .18)), fork=.02)
def w2(): fish(("#5a4f4a", "#3a3230"), ("#cbb9a0", "#a08d74"), ("#4a403c", "#302927"), .74, .19, .17, .62, .16, ((-.6, .1), (-.55, .24), (.3, .26), (.4, .12)), ((-.6, -.08), (-.55, -.22), (.05, -.22), (.1, -.1)), .045, fork=-.03); whisk(.74, 2)
def w3():
    fish(("#5f6146", "#3b3d2c"), ("#f1e8cb", "#cfc297"), ("#56573d", "#35362a"), .76, .19, .15, .62, .17, ((-.6, .1), (-.56, .26), (.25, .27), (.35, .13)), ((-.6, -.08), (-.55, -.22), (.0, -.2), (.05, -.1)), .05, fork=-.04)
    for i in range(6): beam((-.6 + i * .19, .118 - abs(i - 3) * .006, .55), (-.52 + i * .19, .135 - abs(i - 3) * .006, .42), .015, .06, flat("#33352a"))
def w4(): fish(("#8fa3b0", "#586d7d"), ("#f4f4ee", "#d3d8d6"), ("#a08c86", "#766561"), .74, .24, .16, .66, .24, ((.0, .16), (.02, .42), (.18, .2)), ((-.5, -.08), (-.46, -.27), (-.05, -.18)), .055); whisk(.74, 1)
def w5():
    fish(("#b9c0bb", "#7f8a88"), ("#f2f1e8", "#cfd2c8"), ("#8a8f8c", "#62696a"), .78, .3, .09, .72, .08, ((-.12, .28), (-.14, .46), (.0, .42), (.02, .28)), ((-.74, .02), (-.7, -.2), (.0, -.42), (.22, -.24)), .04, hump=.08, fork=.0)
    for i in range(5): marks([(-.5 + i * .15, .062 + i * .008, .42 - i * .012)], "#fbfaf2", .062); marks([(-.5 + i * .15, .075 + i * .008, .42 - i * .012)], "#28282a", .046)
def w6():
    fish(("#3d5fd0", "#2a3a94"), ("#4f86e0", "#3450b4"), ("#e0394a", "#8f1f58"), .44, .17, .11, .66, .5, ((-.7, .1), (-.75, .75), (-.1, .72), (.25, .1)), ((-.7, -.1), (-.9, -.66), (-.2, -.72), (.25, -.1)), .05, fork=-.16)
    fin([(.12, .4), (.05, -.05), (.14, .0), (.2, .4)], flat("#e0394a", "#8f1f58"), .05)
def w7(): fish(("#a8c0b4", "#6f8f88"), ("#fbfaf0", "#dfe4dc"), ("#e9d9a0", "#c4ac66"), .68, .17, .09, .64, .2, eye=.065); beam((-.55, .065, .52), (.4, .083, .53), .012, .035, gloss("#f2c33c"))
def w8():
    fish(("#b99a44", "#7c6a2c"), ("#f4e3a4", "#d4b65e"), ("#c06a3c", "#8a4322"), .8, .24, .14, .6, .26)
    for i in range(7):
        for j in range(3): ball((-.42 + i * .13 + (j % 2) * .06, .128 - abs(i - 4) * .008, .58 - j * .085), .042, gloss("#d9bd5e", "#a4842f"), (1, .2, 1))
def w9():
    m = gloss("#5f8fc0", "#3a5f96"); o = flat("#e99a4a", "#c06a26")
    for i in range(7): t = i / 6; ball((-.1 - t * .62, 0, .5 - .32 * t * t + .1 * math.sin(t * 3)), .17 - t * .085, gloss("#7fa8c8", "#4a739f"), (.75, .8, 1))
    ball((.18, 0, .54), .2, m, (1.6, .8, .95)); fin([(.35, .62), (.78, .78), (.4, .54)], o)
    fin([(-.7, .2), (-.98, .22), (-.92, .02), (-.72, .1)], o); ball((.42, .1, .6), .04, black())
    for s in (1, -1):
        p = [(.3, s * .1, .42), (.62, s * .22, .28), (.86, s * .2, .52), (1.12, s * .16, .62)]
        for a, b in zip(p, p[1:]): tube(a, b, .034, m, .03, 10)
        beam((1.08, s * .16, .6), (1.3, s * .12, .74), .04, .05, m); beam((1.1, s * .16, .6), (1.34, s * .14, .62), .035, .04, m)
        for i in range(4): tube((.2 - i * .12, s * .1, .4), (.24 - i * .14, s * .2, .1), .014, o, .008, 6)
        tube((.42, s * .04, .62), (.95, s * .1, 1.0), .009, o, .004, 6)
def w10(): fish(("#4f8f94", "#2f5f70"), ("#f6f6ee", "#d6dcd8"), ("#d8c670", "#a89244"), .72, .22, .12, .64, .24, ((-.1, .15), (-.02, .33), (.2, .18)), ((-.3, -.1), (-.3, -.24), (-.1, -.15)), .06); [marks([(-.3 + i * .14, .09, .6)], "#2c5866", .022) for i in range(6)]
def w11(): fish(("#a7b0a8", "#68736e"), ("#f6f3e6", "#d6d4c4"), ("#6f7468", "#484c44"), .78, .26, .14, .66, .2, ((-.35, .17), (-.3, .36), (-.12, .28), (.0, .46), (.2, .4), (.28, .2)), fork=.0)
def w12():
    m = gloss("#f0c9c0", "#d08c8c", spot="#b9596a", spots=.36)
    lathe((0, 0, .45), [(.02, .75), (.12, .62), (.2, .35), (.22, .1), (.17, 0), (0, 0)], m, 32); fin([(-.16, .8), (-.42, .92), (-.1, 1.18), (0, 1.22), (.1, 1.18), (.42, .92), (.16, .8)], m)
    ball((0, 0, .36), .17, m, (1, .9, .8))
    for s in (1, -1): ball((s * .13, .1, .38), .06, gloss("#fffdf4")); ball((s * .14, .15, .38), .035, black())
    for i in range(8):
        x = -.16 + i * .046; q = [(x, .02, .28), (x * 1.6, .06, .1), (x * 2.4, .04, -.08 - (i % 3) * .05), (x * 2.1, .1, -.24)]
        for j, (a, b) in enumerate(zip(q, q[1:])): tube(a, b, .034 - j * .008, m, .026 - j * .008, 8)
def w13():
    m = gloss("#5f7fc4", "#33508f", spot="#dfe6ea", spots=.33); b = gloss("#4a78d0", "#2c4f9c")
    ball((0, 0, .4), .4, m, (1.25, .5, .72))
    for i in range(-4, 5): ball((i * .1, .06, .66 - abs(i) * .028), .035, m, (1, 1, 1.4))
    for s in (1, -1):
        tube((s * .44, .05, .42), (s * .98, .05, .44), .02, m, .004, 8)
        q = [(s * .36, .1, .48), (s * .62, .14, .68), (s * .56, .16, .95)]
        for a, c in zip(q, q[1:]): tube(a, c, .06, b, .055, 12)
        beam((s * .56, .16, .93), (s * .42, .16, 1.22), .06, .1, b); beam((s * .58, .16, .95), (s * .58, .16, 1.2), .05, .07, b)
        for i in range(4): tube((s * .3, .05, .3 + i * .03), (s * (.55 + i * .08), .08, .14 + i * .04), .032, b, .02, 8); tube((s * (.55 + i * .08), .08, .14 + i * .04), (s * (.6 + i * .1), .1, -.06 + i * .07), .022, b, .006, 8)
        ball((s * .1, .16, .7), .04, black())
def w14():
    fish(("#d08a4a", "#94552a"), ("#f3d9a8", "#d4ad72"), ("#a85f30", "#743c1c"), .74, .28, .16, .62, .2, ((-.45, .15), (-.4, .4), (-.15, .34), (.1, .46), (.26, .2)), fork=-.03)
    for i in range(16): x = -.42 + (i * .37 % 1) * .85; marks([(x, .15 - abs(x) * .06, .4 + (i * .61 % 1) * .24)], "#c0392b", .026)
def w15(): fish(("#f8dcd4", "#e2b4ac"), ("#fff4ee", "#f0d6ce"), ("#f6c4bc", "#dd9a94"), .7, .18, .12, .64, .24, eye=0); whisk(.7, 2, .45, "#e8b4ac"); marks([(.3, .08, .5)], "#e88a8a", .05, (1.6, .2, 1))
def w16(): fish(("#8c98a4", "#56626f"), ("#f3f2ec", "#cfd3d2"), ("#6d7884", "#48525d"), .86, .32, .25, .7, .3, ((.0, .24), (.0, .46), (.18, .26)), ((-.5, -.1), (-.48, -.3), (-.1, -.24)), .05); beam((.78, .1, .4), (.62, .22, .38), .02, .03, flat("#3f4850"))


# --- Insects, facing the viewer like in a collection box ---
def wing(pts, m, y=0):
    for s in (1, -1): plateau([(s * x, z) for x, z in pts][::s], y, .02, m, .008)
def grow(pts, k):
    cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts); return [(cx + (x - cx) * k, cz + (z - cz) * k) for x, z in pts]
def butterfly(edge, inner, body="#2c2320", tail=0, dots=None, low=None, fat=1):
    up = smooth([(.05, .55), (.3, .92), (.78, 1.08), (.84, .82), (.62, .55), (.1, .48)])
    lo = smooth([(.06, .5), (.55, .5), (.64, .25), (.48, .02), (.3, .06), (.1, .3)])
    if tail: lo = smooth([(.06, .5), (.55, .5), (.6, .25), (.46, .06), (.44, -.22), (.36, -.2), (.33, .04), (.1, .3)])
    wing(lo, gloss(*edge), -.02); wing(up, gloss(*edge), 0); wing(grow(lo, .7), gloss(*(low or inner)), -.005); wing(grow(up, .74), gloss(*inner), .015)
    for x, z, r, c in dots or []:
        for s in (1, -1): ball((s * x, .035, z), r, gloss(c), (1, .25, 1))
    ball((0, .04, .5), .06 * fat, flat(body), (1, 1, 3.2)); ball((0, .05, .72), .062 * fat, flat(body))
    for s in (1, -1): tube((s * .02, .05, .76), (s * .16, .06, .98), .009, flat(body), .007, 6); ball((s * .16, .06, .98), .02, flat(body))
def b0(): butterfly(("#2b2623", "#1c1816"), ("#f6e58a", "#dfbf4a"), dots=[(.42, .72, .05, "#2b2623"), (.3, .3, .04, "#2b2623"), (.45, .16, .05, "#e2572c")])
def b1(): butterfly(("#fbfaf0", "#dfe0d2"), ("#fffef8", "#f0eedf"), "#6a6258", dots=[(.72, .96, .06, "#3a3532"), (.5, .74, .04, "#3a3532")])
def b2(): butterfly(("#26221f", "#141110"), ("#4a433c", "#2c2622"), "#26221f", low=("#ffd12e", "#e89f14"), dots=[(.5, .12, .045, "#26221f"), (.34, .1, .04, "#26221f")])
def b3(): butterfly(("#1f2430", "#12151e"), ("#38b6d8", "#1c7fae"), "#1f2430", 1, dots=[(.5, .2, .045, "#f0644a")])
def dragonfly(c, w, slim=1):
    m = gloss(*c)
    for z, L, a in ((.78, .78, .12), (.68, .72, -.14)): wing(smooth([(.05, z), (.3, z + a * .5 + .08), (L, z + a + .07), (L + .03, z + a - .04), (.35, z + a * .5 - .08)]), mat("#dff0f4", "#a9ccd8", rough=.2, edge=.1, vary=0), .0); [ball((s * L * .92, .02, z + a + .035), .03, flat(w), (1.6, .3, .8)) for s in (1, -1)]
    ball((0, .03, .74), .085 / slim ** .5, m, (1, 1, 1.5))
    for i in range(8): ball((0, .02, .6 - i * .085), .045 / slim, gloss(*(c if i % 2 else (c[1], c[1]))), (1, 1, 1.2))
    for s in (1, -1): ball((s * .055, .05, .93), .07 / slim ** .5, gloss(c[1], "#2a1a18"))
def b4(): dragonfly(("#e2402c", "#a02418"), "#8a2a1c")
def b5(): dragonfly(("#3f9fe0", "#1f5fa8"), "#1f3f68", 1.8)
def hopper(c, d, wing_, mantis=0):
    m = gloss(c, d); prof = lambda t: (-.7 + 1.15 * t, .42 + .12 * t, max(.004, .13 * math.sin(math.pi * min(.98, .1 + .85 * t)) ** .6), max(.004, .1 * math.sin(math.pi * min(.98, .1 + .85 * t)) ** .6)); loft(prof, m)
    ball((.5, 0, .6), .12, m, (.8, .8, 1.15)); ball((.54, .08, .66), .04, black()); fin(smooth([(-.95, .46), (-.3, .6), (.3, .62), (.2, .5), (-.4, .42)]), flat(wing_, d), .09)
    for s in (1, -1):
        tube((.52, s * .04, .7), (.9, s * .1, 1.0), .01, flat(d), .005, 6)
        tube((-.1, s * .12, .42), (-.42, s * .16, .86), .05, m, .03, 10); tube((-.42, s * .16, .86), (-.62, s * .16, .04), .022, m, .014, 8); tube((-.62, s * .16, .04), (-.48, s * .16, .02), .014, m, .01, 6)
        for x in (.15, .32): tube((x, s * .1, .45), (x + .12, s * .2, .28), .02, m, .015, 8); tube((x + .12, s * .2, .28), (x + .06, s * .22, .03), .015, m, .01, 8)
def b6(): hopper("#9fd04a", "#5c8f26", "#c9a55a")
def b7():
    m = gloss("#8fd05a", "#4f9430"); q = [(-.75, .3), (-.3, .42), (.05, .62), (.2, .95)]
    prof = lambda t: (-.8 + .75 * t, .28 + .3 * t, max(.004, .12 * math.sin(math.pi * min(.97, .08 + .8 * t)) ** .7), .08); loft(prof, m)
    tube((-.1, 0, .55), (.2, 0, 1.0), .055, m, .045, 12); ball((.26, 0, 1.08), .1, m, (1.2, 1.2, .8)); [ball((.27, s * .1, 1.13), .05, gloss("#f0f0a0", "#7a8a30")) for s in (1, -1)]
    fin(smooth([(-.98, .3), (-.4, .52), (-.02, .62), (-.1, .46), (-.5, .32)]), flat("#b6e07a", "#6fae3c"), .08)
    for s in (1, -1):
        tube((.18, s * .05, .92), (.5, s * .12, .78), .035, m, .04, 10); tube((.5, s * .12, .78), (.4, s * .12, 1.12), .045, m, .02, 10); tube((.28, s * .04, 1.15), (.5, s * .1, 1.36), .008, m, .004, 6)
        for a, b in (((-.35, .4), (-.6, .04)), ((-.1, .45), (.1, .03))): tube((a[0], s * .06, a[1]), ((a[0] + b[0]) / 2, s * .2, .52), .016, m, .013, 8); tube(((a[0] + b[0]) / 2, s * .2, .52), (b[0], s * .24, b[1]), .013, m, .008, 8)
def beetle(c, d, horn=0, spot=None, head=None, r=.36, tall=1.25):
    m = gloss(c, d)
    for s in (1, -1): o = ball((s * .025, 0, .42), r, m, (1, .55, tall))
    beam((0, r * .55, .02 + .1), (0, r * .57, .78), .014, .02, flat(d)); hm = gloss(*(head or (d, d)))
    ball((0, .02, .42 + r * tall * .92), r * .62, hm, (1.15, .75, .7)); ball((0, .04, .42 + r * tall * 1.35), r * .36, hm)
    for s in (1, -1):
        for i in range(3): z = .2 + i * .22; tube((s * r * .8, 0, z), (s * r * 1.5, .02, z + .08 * (i - 1)), .028, hm, .02, 8); tube((s * r * 1.5, .02, z + .08 * (i - 1)), (s * r * 1.75, .02, z - .16 + .12 * i), .018, hm, .008, 8)
        if not horn: tube((s * .06, .05, .95), (s * .2, .06, 1.12), .012, hm, .007, 6)
    if horn:
        for s in (1, -1): tube((0, .1, 1.0), (s * .02, .14, 1.22), .05, hm, .04, 10); tube((0, .14, 1.22), (s * .15, .14, 1.4), .036, hm, .008, 10); tube((s * .03, .16, .86), (s * .1, .3, 1.12), .035, hm, .006, 10)
    for x, z, q, col in spot or []:
        for s in (1, -1): ball((s * x, .19 - x * .16, z), q, gloss(col), (1, .35, 1))
def b8():
    beetle("#6f6a3c", "#3f3d22", r=.27, tall=1.3); wing(smooth([(.08, .85), (.32, .7), (.5, .15), (.42, -.12), (.2, .1), (.06, .5)]), mat("#e8efe0", "#b9c8b0", rough=.2, edge=.15, vary=0), .1)
    for s in (1, -1): ball((s * .17, .08, .95), .055, gloss("#c8482c"))
def b9(): beetle("#6b2f1c", "#3a1810", 1)
def b10(): beetle("#3fc46a", "#1f7f6a", r=.3, tall=1.5, head=("#e0a03a", "#3f9f4a"), spot=[(.1, .55, .035, "#ffe27a"), (.12, .3, .035, "#ffe27a")])
def b11():
    lathe((0, 0, 0), [(0, 0)], flat("#ffffff"), 4) if 0 else None
    o = ball((0, -.03, .45), .5, mat("#f8eec0", "#e6cf80", rough=.15, vary=0, edge=.2), (1, .16, 1)); ball((0, .04, .45), .36, gloss("#ffd23c", "#e0941a"), (1, .5, 1.05)); beam((0, .21, .15), (0, .22, .74), .012, .02, flat("#a8661a"))
    ball((0, .06, .82), .13, gloss("#f0b52a", "#c47a14")); [tube((s * .04, .1, .9), (s * .16, .12, 1.08), .012, flat("#7a4a14"), .006, 6) for s in (1, -1)]
def b12(): beetle("#4a3a30", "#2a201b", r=.27, tall=1.35, head=("#e06a3a", "#b0431c")); ball((0, .1, .06), .2, mat("#eaff7a", "#b8f03c", glow=2.2, edge=0, vary=0), (1, .8, .8))
def b13(): hopper("#7a4a28", "#472814", "#5f361c")
def b14():
    beetle("#8a6a40", "#5a4022", r=.32, tall=1.55); wing([(.02, .1), (.18, -.02), (.1, .5), (.02, .62)], flat("#6a4c2a", "#4a3218"), .15)
    for s in (1, -1): tube((s * .16, .05, .9), (s * .42, .1, 1.12), .06, gloss("#8a6a40", "#5a4022"), .05, 10); tube((s * .42, .1, 1.12), (s * .22, .12, 1.36), .045, gloss("#8a6a40", "#5a4022"), .01, 10)
def b15(): butterfly(("#8a3f22", "#5f2614"), ("#d8803c", "#a8501e"), "#c9905a", dots=[(.48, .8, .075, "#fbe6b8"), (.36, .28, .07, "#fbe6b8")], fat=1.7)


# --- From the cave ---
def shard(p, d, r, h, m, n=6):
    """Pointed hexagonal crystal leaning towards d."""
    vs, fs = [], []; a = Vector((d[0], d[1], 1)).normalized(); q = a.to_track_quat("Z", "Y")
    for z, k in ((0, .8), (h * .72, 1), (h, .02)):
        for i in range(n): t = i * math.tau / n; v = q @ Vector((r * k * math.cos(t), r * k * math.sin(t), z)); vs.append(P((p[0] + v.x, p[1] + v.y, p[2] + v.z)))
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)] + [tuple(range(n))]
    return obj(vs, fs, m)
def cluster(c, d, base=True, k=1, glow=0):
    m = mat(c, d, rough=.12, vary=.12, edge=.55, scale=.5, glow=glow)
    for x, y, dx, dy, r, h in ((0, 0, 0, 0, .17, .95), (-.24, .05, -.35, .1, .13, .66), (.25, .05, .4, .1, .14, .7), (.08, .22, .15, .5, .10, .42), (-.12, .24, -.2, .45, .11, .46), (.4, .1, .8, .2, .08, .4), (-.4, .12, -.8, .2, .08, .36)): shard((x * k, y * k, .05), (dx, dy), r * k, h * k, m)
    if base: [ball((x, y, .05), .2, mat("#9c9186", "#6e645c", vary=.1), (1.2, 1, .6), .6) for x, y in ((-.3, .1), (0, .2), (.3, .1), (0, -.1))]
def lump(c, d, nug, nd, n=16, metal=.3):
    ball((0, 0, .4), .46, mat("#93887e", "#655c55", scale=.8, vary=0), (1.15, .9, .8), .7)
    for i in range(n): a = R.uniform(-.2, 3.3); e = R.uniform(-.1, 1.2); ball((.48 * math.cos(a) * math.cos(e), .4 * math.sin(a) * math.cos(e), .4 + .36 * math.sin(e)), R.uniform(.05, .12), mat(nug, nd, rough=.22, metal=metal, vary=.1), (1, 1, .85), .5)
def gem(c, d, sides=8):
    vs, fs = [], []; prof = [(.02, 0), (.52, .5), (.56, .56), (.36, .76), (.0, .77)]
    for r, z in prof: vs += [P((r * math.cos((i + .5) * math.tau / sides), r * math.sin((i + .5) * math.tau / sides), z)) for i in range(sides)]
    fs = [(j * sides + i, j * sides + (i + 1) % sides, (j + 1) * sides + (i + 1) % sides, (j + 1) * sides + i) for j in range(4) for i in range(sides)]
    o = obj(vs, fs, mat(c, d, rough=.08, vary=0, edge=.75, scale=.35)); tilt([o], (0, 0, .4), (1, 0, 0), -24)
def r0(): cluster("#f4fbff", "#b9d4e0")
def r1(): lump(0, 0, "#e8894a", "#a84a22")
def r2(): lump(0, 0, "#f0f3f6", "#a9b2bc")
def r3(): cluster("#b87ae8", "#6f3aa8")
def r4(): ball((0, 0, .4), .5, mat("#7fdc9a", "#2f8f52", rough=.08, vary=0, edge=.2, scale=.5), (1.15, .55, .82)); lathe((0, 0, 0), [(0, 0)], flat("#ffffff"), 4) if 0 else None
def r5(): gem("#c0392b", "#7a1a1c", 6)
def r6(): gem("#4a7af0", "#1f3fae")
def r7(): gem("#ff4a72", "#b8143f")
def r8(): lump(0, 0, "#ffd84a", "#d08f14", 26, .5)
def r9():
    m = flat("#efd9ae", "#cfae78", rough=.7); r = lambda: flat("#b0432a", "#83301c", rough=.7)
    vs, fs = [], []; n = 18
    for j in range(n + 1):
        for i in range(n + 1): a = -.75 + 1.5 * i / n; z = j / n; q = .62 + .1 * math.sin(z * 3); lim = 1 - .13 * abs(math.sin(i * .9)) - .1 * i / n ; vs.append(P((q * math.sin(a), q * math.cos(a) - .4, .1 + z * .95 * (lim if j > n * .5 else 1))))
    fs = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    obj(vs, fs, m, True).modifiers.new("s", "SOLIDIFY").thickness = .06
    for cx, cz in ((-.17, .45), (.2, .58)):
        for t in range(34): a = t * .42; q = .018 + t * .0058; x = cx + q * math.cos(a); z = cz + q * math.sin(a); ball((x, math.sqrt(max(0, .68 ** 2 - x * x)) - .37, z), .026, r(), (1, .5, 1))
def coin(m, hole):
    vs, fs = [], []; n = 48
    for y in (-.045, .045):
        for r in (.5, None):
            for i in range(n):
                a = i * math.tau / n
                if r: x, z = r * math.cos(a), r * math.sin(a)
                else: k = hole / max(abs(math.cos(a)), abs(math.sin(a))); x, z = k * math.cos(a), k * math.sin(a)
                vs.append(P((x, y, .5 + z)))
    for i in range(n): j = (i + 1) % n; fs += [(i, j, n + j, n + i), (2 * n + i, 2 * n + j, 3 * n + j, 3 * n + i), (i, j, 2 * n + j, 2 * n + i), (n + i, n + j, 3 * n + j, 3 * n + i)]
    obj(vs, fs, m)
def r10():
    m = mat("#c99a4a", "#7f7a3c", rough=.35, metal=.3, spot="#5f9a7a", spots=.36, vary=0); coin(m, .13)
    for i in range(40): a = i * math.tau / 40; ball((.44 * math.cos(a), .05, .5 + .44 * math.sin(a)), .024, m)
    for a in (0, 1, 2, 3): t = a * math.pi / 2; beam((.24 * math.cos(t) - .07 * math.sin(t), .055, .5 + .24 * math.sin(t) + .07 * math.cos(t)), (.24 * math.cos(t) + .07 * math.sin(t), .055, .5 + .24 * math.sin(t) - .07 * math.cos(t)), .025, .05, m)
def r11():
    m = mat("#b5823c", "#5f7a58", rough=.35, metal=.3, spot="#5fa58a", spots=.4, vary=0); n = 60
    for i in range(n): a, b = i * math.tau / n, (i + 1.2) * math.tau / n; tube((.5 * math.cos(a), .5 * math.sin(a), .3), (.5 * math.cos(b), .5 * math.sin(b), .3), .085, m, None, 14)
    for i in range(15): a = i * math.tau / 15; ball((.5 * math.cos(a), .5 * math.sin(a), .385), .055, m); ball((.585 * math.cos(a), .585 * math.sin(a), .3), .05, m)
def r12():
    m = mat("#d8b88a", "#8f6c48", vary=.15, rough=.5)
    for i in range(70): a = i * .23; q = .5 * math.exp(-.095 * a); w = q * .34; x, z = q * math.cos(a), q * math.sin(a); o = ball((x, .0, .5 + z), w, m, (1, .8, 1)); o.scale = (1, 1, 1)
def r13():
    m = gloss("#6b4a34", "#3a2418", scale=1.5); n = 14
    for i in range(n): t, u = i / n, (i + 1) / n; f = lambda v: (-.3 + .75 * v ** 1.7, 0, 1.15 * (1 - v) + .02); tube(f(t), f(u), .23 * (1 - t) ** .75 + .01, m, .23 * (1 - u) ** .75 + .008, 20)
    ball((-.32, 0, 1.17), .25, mat("#b9a488", "#8a7458", vary=0), (1, .95, .55), .5)


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[2:] or names:
        reset()
        try: globals()[name](); shoot_icon(os.path.join(out, name + ".png"), yaw=14, el=14 if name[0] != "r" else 26)
        except Exception as e: print("FAILED", name, repr(e))

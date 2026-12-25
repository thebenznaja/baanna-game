"""Renders bag and menu icons: python tools/art/icons.py OUTDIR [name ...] (all without names).
sheet.py packs them in the order of `names`."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

names = ["fert", "fz0", "fz1", "fz2", "fz3", "v0", "v1", "v2", "v3", "fry", "fishfeed", "fish", "lunch", "banana_grill", "fish_soup", "kaeng_liang", "farm_tray",
         "mech", "cook", "wood_trade", "vet", "ring", "book", "plate", "bead", "map", "seed", "notebook", "key", "pick", "feed0", "feed1", "feed2", "feed3", "feed4"]
flat = lambda c, d=None, **k: mat(c, d, **{"edge": .25, "vary": 0, "rough": .5, "scale": .5, **k})
gloss = lambda c, d=None, **k: mat(c, d, **{"edge": .3, "vary": 0, "rough": .2, "scale": .6, **k})


def sackbag(body, band, label, ink, top=None):
    """Upright woven bag with a printed panel."""
    pillow((0, 0, .62), .46, .24, .62, flat(body[0], body[1], scale=2.5, rough=.7), .5, .03)
    beam((-.42, 0, 1.22), (.42, 0, 1.22), .10, .12, flat(top or body[1], rough=.7)); 
    for i in range(9): beam((-.38 + i * .095, .06, 1.20), (-.33 + i * .095, .06, 1.24), .02, .02, flat("#fff6e0"))
    vs, fs = [], []  # printed panel hugging the belly
    for i in range(9):
        for j in range(9):
            x, z = -.36 + .72 * i / 8, .26 + .70 * j / 8; vs.append(P((x, .262 - .05 * (abs(x) / .36) ** 3 - .03 * (abs(z - .61) / .35) ** 3, z)))
    fs = [(i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9) for i in range(8) for j in range(8)]
    o = obj(vs, fs, flat(band), True); o.modifiers.new("s", "SOLIDIFY").thickness = .02
    if label: text((0, .275, .44), label, .235 if len(label) < 7 else .165, flat(ink))


def leafsign(z, c="#4f9a35"):
    for s in (-1, 1):
        o = ball((s * .1, .28, z), .13, flat(c, "#2f7526"), (1.2, .18, .55)); tilt([o], (0, .28, z - .05), (0, 1, 0), -s * 35)


def fert(): sackbag(("#c79c62", "#95693a"), "#e7cf9d", "", "#5b3417", "#7a5228"); leafsign(.64); tuft((.0, .0, 1.2), .001, 1)
def fz0(): sackbag(("#f4f1e6", "#d7d5cb"), "#2f7fc0", "46-0-0", "#ffffff", "#2f7fc0"); leafsign(.76, "#bfe58a")
def fz1(): sackbag(("#f4f1e6", "#d7d5cb"), "#3d9a4e", "15-15-15", "#ffffff", "#3d9a4e"); leafsign(.76, "#ffe27a")
def fz2(): sackbag(("#f4f1e6", "#d7d5cb"), "#d8662c", "13-13-21", "#ffffff", "#d8662c"); ball((0, .30, .78), .12, gloss("#ffd24d", "#f0a92c"), (1, .35, 1))
def fz3(): sackbag(("#6f9a4a", "#4c7430"), "#f3e6bf", "", "#3f7a2f", "#4c7430"); leafsign(.66, "#3f8f34"); ball((0, .30, .46), .07, flat("#8a5a2c"), (2.2, .3, .7))


def bottle(body, cap, label, r=.3, h=.78):
    lathe((0, 0, 0), [(0, 0), (r * .92, 0), (r, .05), (r, h * .72), (r * .82, h * .88), (r * .42, h), (r * .42, h + .08), (0, h + .08)], gloss(*body), 40)
    lathe((0, 0, h + .05), [(r * .5, 0), (r * .5, .16), (r * .44, .19), (0, .19)], gloss(*cap), 24)
    lathe((0, 0, h * .16), [(r + .008, 0), (r + .012, .02), (r + .012, h * .46), (r + .008, h * .48)], flat(label), 40)


def v0():
    bottle(("#8a4a1c", "#6b3412"), ("#f4f0e4", "#d9d2c0"), "#fff3d2"); beam((-.11, .315, .32), (.11, .315, .32), .03, .075, flat("#d2392c")); beam((0, .315, .21), (0, .315, .43), .03, .075, flat("#d2392c"), up=(1, 0, 0))
    for x, c in ((.42, "#e24a38"), (.60, "#f0c23a")): n = len(bpy.data.objects); tube((x - .09, .22, .07), (x + .02, .28, .07), .065, gloss(c)); tube((x + .02, .28, .07), (x + .13, .34, .07), .065, gloss("#fbf5e6")); ball((x - .09, .22, .07), .065, gloss(c)); ball((x + .13, .34, .07), .065, gloss("#fbf5e6"))


def v1():
    bottle(("#4fa05a", "#2f7a3c"), ("#e2b93c", "#b98a22"), "#f7efcf", .34, .7); leafsign(.33)
    lathe((.52, .22, 0), [(0, 0), (.12, 0), (.15, .15), (.13, .15), (.11, .03)], gloss("#f4f0e4")); lathe((.52, .22, .11), [(.12, 0), (0, .003)], gloss("#a86b2c"))


def v2():
    o = box(-.42, .30, -.2, .2, 0, .26, gloss("#f2b8c6", "#e08ea4"), .07); box(-.44, .32, -.21, .21, .07, .19, flat("#fff6e6"), .02)
    n = len(bpy.data.objects); ball((-.06, .23, .13), .055, flat("#4a2a1c"), (1, .4, .8))
    for s in (-1, 1): beam((-.06 + s * .05, .235, .13), (-.06 + s * .11, .235, .17), .012, .015, flat("#4a2a1c")); beam((-.06 + s * .05, .235, .12), (-.06 + s * .11, .235, .09), .012, .015, flat("#4a2a1c"))
    n = len(bpy.data.objects); beam((-.19, .245, .21), (.07, .245, .05), .02, .035, flat("#d2392c"))
    for x, z, r in ((.2, .34, .10), (.36, .28, .08), (.05, .33, .07), (.40, .12, .07), (.30, .42, .055)): ball((x, .1, z), r, gloss("#f4fbff", "#cfe9f5"))


def v3():
    lathe((0, 0, 0), [(0, 0), (.32, 0), (.38, .08), (.38, .42), (.30, .52), (.30, .58), (0, .58)], gloss("#f0a82c", "#d07a18"), 40)
    lathe((0, 0, .56), [(.34, 0), (.34, .10), (.30, .13), (0, .13)], gloss("#c9402e", "#9c2a1e"))
    lathe((0, 0, .1), [(.388, 0), (.392, .02), (.392, .27), (.388, .29)], flat("#fff3d2"), 40)
    for s in (-1, 1): ball((s * .055, .40, .27), .085, flat("#e2574a"), (1, .25, 1))
    o = ball((0, .40, .205), .085, flat("#e2574a"), (1, .25, .9))
    for i, c in enumerate(("#e24a38", "#f0c23a", "#5fae48")): ball((.42 + (i % 2) * .16, .25 + i * .06, .07), .075, gloss(c), (1, 1, .8))


def fishy(body, belly, fin, L=.7):
    ball((0, 0, .3), .3 * L / .7, gloss(*body), (1.55, .42, .82)); ball((.02, .015, .24), .285 * L / .7, gloss(*belly), (1.45, .42, .62))
    for pts in ([(-.38, .3), (-.68, .54), (-.60, .3), (-.68, .06)], [(-.22, .50), (-.10, .70), (.18, .64), (.20, .50)], [(-.10, .10), (-.16, -.03), (.06, .08)]):
        k = L / .7; vs = [P((x * k, y, .3 + (z - .3) * k)) for y in (-.02, .02) for x, z in pts]; n = len(pts)
        soften(obj(vs, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], flat(*fin)), .015)
    k = L / .7; ball((.30 * k, .10 * k, .34), .055 * k, gloss("#ffffff")); ball((.315 * k, .135 * k, .345), .032 * k, gloss("#1c1614"))
    for i in range(3): beam(((-.02 - i * .11) * k, .118 * k, .44), ((-.05 - i * .11) * k, .118 * k, .22), .012, .025, flat(fin[1]))
    tube((.12 * k, .12 * k, .42), (.08 * k, .125 * k, .20), .012, flat(fin[1])); vs = 0


def fish(): fishy(("#8a9a8c", "#5f7268"), ("#e9e6d2", "#c9cbb6"), ("#7a6a5c", "#51443c"))
def fry():
    for dx, dz, dy in ((-.05, 0, 0), (.55, .32, -.2), (.45, -.34, .2)):
        n = len(bpy.data.objects); fishy(("#f0a04a", "#d8782c"), ("#fbe3b8", "#f0c98a"), ("#e0743a", "#b34c22"), .42)
        shift(list(bpy.data.objects)[n:], (dx, dy, dz))


def bowl(r, m, h=.24, rim=None):
    lathe((0, 0, 0), [(0, .02), (r * .45, 0), (r * .48, .04), (r * .85, h * .6), (r, h), (r * .95, h), (r * .8, h * .62), (0, .1)], m, 44)
    if rim: lathe((0, 0, h - .035), [(r * .97, 0), (r * 1.012, .02), (r * 1.0, .037)], rim, 44)


def fishfeed():
    bowl(.52, flat("#c89a4a", "#8f6426", scale=2.5, rough=.8), .3)
    for i in range(70): a = R.uniform(0, 6.28); k = .43 * math.sqrt(R.random()); ball((k * math.cos(a), k * math.sin(a), .27 + .14 * (1 - k / .43) + R.uniform(0, .03)), .045, mat("#8a5a30", "#5f3a1c", edge=0, vary=.25))


def rice(cx, cy, z, r):
    for i in range(int(420 * r * r / .16)):
        a = R.uniform(0, 6.28); k = r * math.sqrt(R.random()); ball((cx + k * math.cos(a), cy + k * math.sin(a), z + r * .55 * math.sqrt(max(0, 1 - (k / r) ** 2))), .026, mat("#fffdf4", "#efe6d0", edge=0, vary=.06, rough=.5), (1.5, .8, .7))
    ball((cx, cy, z), r, flat("#f3ecd9"), (.98, .98, .52))


def lunch():
    box(-.6, .6, -.42, .42, 0, .2, flat("#d99a56", "#a86a30", rough=.6), .05); box(-.55, .55, -.37, .37, .16, .21, flat("#7a4a22"), .01)
    box(-.02, .02, -.37, .37, .12, .23, flat("#d99a56"), .01); box(.02, .55, -.03, .01, .12, .23, flat("#d99a56"), .01)
    vs = [P(v) for v in ((-.52, -.34, .215), (-.04, -.34, .215), (-.04, .34, .215), (-.52, .34, .215))]; obj(vs, [(0, 1, 2, 3)], flat("#4f8f3a", "#35702a"))
    rice(-.28, 0, .2, .25)
    ball((.16, -.2, .24), .13, gloss("#fffaf0"), (1, 1, .55)); ball((.16, -.2, .28), .07, gloss("#f5a623"), (1, 1, .7)); 
    for i in range(3): ball((.36 + i * .07, -.22 + (i % 2) * .08, .26), .075, flat("#4f9a35", "#357026"), (1, 1, .9), .4)
    for i in range(5): ball((.12 + i * .085, .19 + (i % 2) * .06, .25), .075, flat(("#c25a2c", "#8a3a1a")[i % 2]), (1.2, .9, .7), .3)
    for i in range(3): lathe((.16 + i * .13, .30, .235), [(0, 0), (.055, 0), (.055, .02), (0, .02)], gloss("#a8d368"))


def plate(m, r=.62):
    lathe((0, 0, 0), [(0, 0), (r * .55, 0), (r * .62, .03), (r, .10), (r * .98, .12), (r * .6, .055), (0, .045)], m, 48)


china = lambda: gloss("#f7f4ea", "#e4e2da"); blue_ = lambda: gloss("#3a62b0", "#274a92")


def banana_grill():
    lathe((0, 0, 0), [(0, 0), (.62, 0), (.64, .03), (0, .035)], flat("#5ba046", "#3c7f2e"), 7)
    for j in range(2):
        y = -.17 + j * .34; tube((-.72, y, .16), (.72, y, .16), .024, wood)
        for i in range(3): 
            o = ball((-.36 + i * .36, y, .16), .16, mat("#efb23a", "#a8611c", scale=1.6, edge=0, vary=.12, rough=.4), (1.0, .72, .62))
            for k in (-1, 1): beam((-.40 + i * .36 + k * .045, y - .09, .262), (-.32 + i * .36 + k * .045, y + .09, .262), .02, .012, flat("#5b2c10"))
    for i in range(5): ball((-.3 + i * .16, .06 * (-1) ** i, .27), .035, gloss("#8a4313"), (1.6, 1, .6))


def soupbowl(liquid):
    bowl(.6, china(), .34, blue_()); lathe((0, 0, .27), [(.54, 0), (0, .004)], gloss(liquid), 40)
    for i in range(12): a = i * math.tau / 12; ball((.545 * math.cos(a), .545 * math.sin(a), .20), .035, blue_(), (1, 1, 1))


def fish_soup():
    soupbowl("#f3e7c6")
    for i in range(26): a = R.uniform(0, 6.28); k = .42 * math.sqrt(R.random()); ball((k * math.cos(a), k * math.sin(a), .275), .04, mat("#fffdf4", "#efe6d0", edge=0), (1.5, .9, .6))
    for i, (x, y) in enumerate(((-.16, -.05), (.10, .08), (.14, -.18))): ball((x, y, .30), .14, flat("#f2dcc4", "#cfae92"), (1.3, .8, .5), .3); beam((x - .12, y - .10, .33), (x + .10, y - .12, .33), .03, .03, flat("#6f7f78"))
    for i in range(12): a = R.uniform(0, 6.28); k = R.uniform(0, .4); lathe((k * math.cos(a), k * math.sin(a), .33), [(.018, 0), (.032, 0), (.032, .02), (.018, .02)], gloss("#5fae3a"))
    tuft((-.1, .2, .28), .2, 12, ("#7fc043", "#3f8a2a"), .9, .03)


def kaeng_liang():
    soupbowl("#c98a3a")
    for i in range(4): a = i * 1.6; box(.2 * math.cos(a) - .08, .2 * math.cos(a) + .08, .2 * math.sin(a) - .07, .2 * math.sin(a) + .07, .25, .36, gloss("#f09a2c", "#d8761c"), .03)
    for i in range(3): a = .8 + i * 2.1; lathe((.33 * math.cos(a), .33 * math.sin(a), .28), [(0, 0), (.09, 0), (.09, .05), (0, .055)], gloss("#a9d06a", "#7fae45"))
    for i in range(3): o = lathe((.1 * math.cos(i * 2), .1 * math.sin(i * 2), .31), [(.045, 0), (.085, 0), (.085, .05), (.045, .05), (.045, 0)], gloss("#f08a5a", "#d8603a"))
    tuft((0, .02, .3), .24, 16, ("#5fae3a", "#2f7a24"), 1, .05); fr = [ball((.25 * math.cos(i * 1.3 + .4), .25 * math.sin(i * 1.3 + .4), .32), .045, gloss("#f5d25a")) for i in range(4)]


def farm_tray():
    lathe((0, 0, 0), [(0, 0), (.86, 0), (.92, .10), (.88, .11), (.82, .035), (0, .035)], flat("#c98c4a", "#9a6128", scale=2), 48)
    def small(x, y, liquid, fill):
        lathe((x, y, .03), [(0, 0), (.12, 0), (.24, .13), (.22, .13), (.1, .04)], china(), 32); lathe((x, y, .13), [(.21, 0), (0, .004)], gloss(liquid), 32); fill(x, y)
    small(-.42, -.32, "#d8752c", lambda x, y: [ball((x + .1 * math.cos(i * 2), y + .1 * math.sin(i * 2), .16), .06, flat("#5f9a3a")) for i in range(3)])
    small(.42, -.32, "#b9402a", lambda x, y: [ball((x + .1 * math.cos(i * 2), y + .1 * math.sin(i * 2), .16), .055, flat("#e8c39a")) for i in range(3)])
    small(0, -.55, "#8fae45", lambda x, y: tuft((x, y, .13), .15, 14, ("#7fc043", "#3f8a2a"), .9, .03))
    lathe((-.34, .34, .03), [(0, 0), (.2, 0), (.33, .05), (.31, .06), (0, .03)], china(), 36); rice(-.34, .34, .06, .22)
    lathe((.40, .30, .03), [(0, 0), (.22, 0), (.38, .05), (.36, .06), (0, .03)], china(), 36); n = len(bpy.data.objects); fishy(("#c98a3a", "#8f5520"), ("#e0a85a", "#b87a34"), ("#8f5520", "#6b3a14"), .40)
    os_ = list(bpy.data.objects)[n:]; tilt(os_, (0, 0, .3), (1, 0, 0), 75); shift(os_, (.42, .30, -.15))


def mech():
    st = mat("#c3ccd2", "#8d989f", rough=.3, metal=.3, vary=0, scale=.8); n = len(bpy.data.objects); c, s = math.cos, math.sin
    arc = lambda cx, r, a, b, k=18: [(cx + r * c(math.radians(a + (b - a) * i / k)), .2 + r * s(math.radians(a + (b - a) * i / k))) for i in range(k + 1)]
    # Open jaw on the right, ring on the left, joined by the handle.
    plateau(arc(.62, .31, 205, 395 - 5) + [(.80, .27)] + [(.62, .30), (.53, .2), (.62, .10)][::-1] * 0 + [(.70, .29), (.56, .26), (.52, .2), (.56, .13), (.70, .06)][::1] * 0 + arc(.62, .31, 28, 155)[0:0] + [(.66, .13), (.55, .2), (.60, .32), (.80, .43)] + arc(.62, .31, 60, 155), 0, .15, st)
    beam((-.45, 0, .2), (.40, 0, .2), .11, .17, st, bevel=.04)
    plateau(arc(-.58, .24, 0, 350, 30) + arc(-.58, .13, 350, 0, 30), 0, .15, st)
    beam((-.28, .062, .2), (.26, .062, .2), .02, .07, flat("#d2492f")); tilt(list(bpy.data.objects)[n:], (0, 0, .2), (0, 1, 0), 40)


def cook():
    lathe((0, 0, 0), [(0, 0), (.42, 0), (.56, .13), (.58, .13), (.54, .11), (.4, .04), (0, .04)], gloss("#4d4a4a", "#2f2c2d"), 44)
    beam((.52, .1, .12), (1.12, .34, .2), .10, .07, wood); ball((-.06, .02, .06), .34, gloss("#fffdf6", "#efe9da"), (1.1, .95, .16), .35); ball((-.02, .0, .11), .13, gloss("#f9b52a", "#ee8f1c"), (1, 1, .6))
    for i in range(6): a = i; ball((.3 * math.cos(a), .3 * math.sin(a), .07), .03, flat("#5fae3a"), (1, 1, .5))


def wood_trade():
    n = len(bpy.data.objects); pts = [(-.75, .08), (.45, -.06), (.45, .42), (-.75, .22)]
    teeth = [(-.75 + i * .05, .08 - .14 * i / 24 - (.045 if i % 2 else 0)) for i in range(25)]; pts = teeth + [(.45, .42), (-.75, .22)]
    k = len(pts); vs = [P((x, y, z)) for y in (-.012, .012) for x, z in pts]; obj(vs, [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], mat("#cfd7dc", "#a3afb6", rough=.3, vary=0, edge=0))
    for a, b in (((.42, .36), (.80, .52)), ((.80, .52), (.92, .22)), ((.92, .22), (.80, -.06)), ((.80, -.06), (.44, .0)), ((.44, .0), (.44, .38))): beam((a[0], 0, a[1]), (b[0], 0, b[1]), .10, .13, pale, up=(0, 1, 0), bevel=.03)
    for z in (.1, .3): ball((.45, .055, z), .03, steel())
    tilt(list(bpy.data.objects)[n:], (0, 0, .2), (0, 1, 0), 28)


def vet():
    rub = gloss("#2f7f86", "#1f5f66"); st = mat("#d5dde2", "#9aa6ad", rough=.2, metal=.3, vary=0)
    def path(pts, r, m):
        for a, b in zip(pts, pts[1:]): tube(a, b, r, m, seg=12); ball(b, r, m)
    q = [(-.34 + .02 * i, 0, 1.15 - .07 * i) for i in range(6)] + [(-.24 + .24 * math.sin(i / 8 * 1.57), 0, .80 - .22 * (1 - math.cos(i / 8 * 1.57))) for i in range(1, 9)]
    path(q, .035, st if False else rub); path([(-x, y, z) for x, y, z in q], .035, rub)
    for s in (-1, 1): tube((s * .34, 0, 1.15), (s * .26, 0, 1.30), .025, st); ball((s * .25, 0, 1.31), .05, gloss("#f4efe4"))
    path([(0, 0, .58), (0, 0, .42)] + [(.26 - .26 * math.cos(i / 10 * 3.14), .03, .42 - .26 * math.sin(i / 10 * 3.14)) for i in range(1, 11)] + [(.52, .05, .5)], .035, rub)
    n = len(bpy.data.objects); lathe((.52, .06, .58), [(0, -.04), (.14, -.04), (.16, 0), (.14, .04), (.11, .05), (0, .05)], st, 32); tilt(list(bpy.data.objects)[n:], (.52, .06, .58), (1, 0, 0), -80)


def ring():
    gold = mat("#ffd25a", "#e0a02c", rough=.2, metal=.25, vary=0, edge=.3, scale=.6); n = len(bpy.data.objects)
    prof = [(.38 + .05 * math.cos(t), .06 * math.sin(t)) for t in (i * math.tau / 10 for i in range(11))]; o = lathe((0, 0, .45), prof, gold, 48); tilt([o], (0, 0, .45), (1, 0, 0), 90)
    lathe((0, 0, .84), [(.05, 0), (.14, .08), (.12, .09), (0, .05)], gold, 8)
    lathe((0, 0, .90), [(0, 0), (.15, .12), (.10, .19), (0, .19)], mat("#7fe0ea", "#3fb5cf", rough=.05, vary=0, edge=.6), 8)
    for i in range(5): t = 2.2 + i * .9; ball((.38 * math.cos(t), .06, .45 + .38 * math.sin(t)), .018, gold)
    tilt(list(bpy.data.objects)[n:], (0, 0, .4), (0, 0, 1), 25)


def tome(cover, spine, deco):
    n = len(bpy.data.objects); box(-.38, .38, -.09, .09, .02, 1.0, flat("#f6ead0", "#e2cfa6"), .01)
    box(-.40, .42, .09, .13, 0, 1.03, flat(*cover), .015); box(-.40, .42, -.13, -.09, 0, 1.03, flat(*cover), .015); box(-.44, -.38, -.13, .13, 0, 1.03, flat(spine), .03)
    deco(); tilt(list(bpy.data.objects)[n:], (0, 0, .5), (0, 1, 0), -10)


def book(): tome(("#8a4a24", "#5f2f14"), "#4a2410", lambda: (box(-.2, .26, .128, .145, .62, .82, flat("#f0dcae"), .01), [box(-.14, .20, .144, .15, .67 + i * .06, .69 + i * .06, flat("#5b3417"), .002) for i in range(2)], beam((.1, .15, .0), (.1, .15, -.14), .05, .02, flat("#c03a28"), up=(0, 1, 0))))


def notebook():
    def d():
        for x, z, c in ((-.12, .74, "#f07a8c"), (.18, .58, "#ffd25a"), (-.08, .34, "#8fc7f0"), (.22, .84, "#ffffff"), (.2, .22, "#f07a8c")):
            for i in range(5): a = i * math.tau / 5; ball((x + .065 * math.cos(a), .14, z + .065 * math.sin(a)), .045, flat(c), (1, .3, 1))
            ball((x, .15, z), .035, flat("#f0a82c"), (1, .5, 1))
    tome(("#5fae9a", "#3f8a78"), "#2f6f60", d)


def rooster(z=.06):
    m = flat("#2c2422"); ball((0, .02, z), .17, m, (1.2, .8, .2)); ball((.17, -.12, z), .09, flat("#d8662c"), (1, 1, .3)); ball((.20, -.22, z + .01), .05, flat("#d2392c"), (1.2, .8, .4)); beam((.24, -.12, z + .01), (.33, -.10, z + .01), .05, .02, flat("#f0b52c"))
    for i in range(4): beam((-.14, .0, z), (-.32 - .03 * i, -.18 + .09 * i, z), .05, .03, flat(("#2f7f5c", "#2c2422")[i % 2]))
    for x in (-.03, .07): beam((x, .12, z), (x + .02, .27, z), .025, .02, flat("#f0b52c"))


def _plate():
    n = len(bpy.data.objects); plate(china()); lathe((0, 0, .098), [(.60, 0), (.62, .012), (.585, .018)], gloss("#c9402e"), 48); rooster(.062)
    for s in (-1, 1): tuft((s * .36, .2, .06), .001, 1); ball((s * .36, .22, .06), .07, flat("#d85a78"), (1, 1, .3), .4)
    tilt(list(bpy.data.objects)[n:], (0, 0, 0), (1, 0, 0), 50)


def bead():
    ball((0, 0, .34), .34, mat("#e0b45c", "#a8742c", 2, rough=.35, vary=0, scale=.5), (1, 1, .82)); lathe((0, 0, .56), [(.10, .0), (.12, .035), (.05, .05), (.05, -.05)], flat("#6b3f18"))
    for i in range(7): t = i / 6; tube((.04 * math.sin(t * 5), 0, .58 + t * .42), (.04 * math.sin((t + .167) * 5), 0, .58 + (t + .167) * .42), .025, flat("#c03a28"))
    lathe((0, 0, .3), [(.337, 0), (.345, .02), (.337, .04)], flat("#8a5a22"), 40)


def _map():
    n = len(bpy.data.objects); vs, fs = [], []; N = 24
    for i in range(N + 1):
        for j in range(9): x = -.62 + 1.24 * i / N; vs.append(P((x, .07 * abs(((i / N * 4) % 2) - 1) * 2, .05 + .82 * j / 8 + .012 * noise.noise(Vector((i * .7, j, 0))))))
    fs = [(i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9) for i in range(N) for j in range(8)]
    o = obj(vs, fs, mat("#f0d9a0", "#d6b26c", edge=0, vary=0, scale=.6)); o.modifiers.new("s", "SOLIDIFY").thickness = .02
    zz = lambda x: .07 * abs(((x + .62) / 1.24 * 4 % 2) - 1) * 2 + .03
    pts = [(-.48 + i * .07, .28 + .13 * math.sin(i * .7) + i * .022) for i in range(13)]
    for i, (x, z) in enumerate(pts[:-1]):
        if i % 2 == 0: beam((x, zz(x), z), (x + .05, zz(x + .05), z + .02), .015, .035, flat("#c03a28"))
    x, z = .42, .64
    for s in (-1, 1): beam((x - .07, zz(x), z - .07 * s), (x + .07, zz(x), z + .07 * s), .02, .045, flat("#c03a28"))
    for x, z in ((-.40, .62), (-.24, .68), (.1, .25), (.26, .2)): ball((x, zz(x), z), .075, flat("#6fa03c"), (1, .25, .8)); 
    beam((-.1, zz(-.1), .75), (.12, zz(.12), .72), .015, .05, flat("#4fa0c8"))


def seed():
    ball((0, 0, .36), .34, mat("#a8662c", "#6b3a14", 2, rough=.35, vary=0, scale=.5), (.86, .8, 1.05)); ball((0, 0, .62), .2, flat("#dcb87a"), (1, .95, .55))
    tube((0, 0, .70), (.03, 0, .92), .03, flat("#7fae3d"))
    for s in (-1, 1): o = ball((.03 + s * .13, 0, .97), .14, flat("#8fcc4a", "#5a9a2c"), (1.2, .5, .35)); tilt([o], (.03, 0, .93), (0, 1, 0), -s * 24)


def key():
    br = mat("#e0a94a", "#a8712a", rough=.3, metal=.2, vary=0, scale=.8); n = len(bpy.data.objects)
    for cx, cz in ((-.16, 1.0), (.16, 1.0), (0, 1.22)):
        o = lathe((cx, 0, cz), [(.13 + .042 * math.cos(t), .045 * math.sin(t)) for t in (i * math.tau / 8 for i in range(9))], br, 28); tilt([o], (cx, 0, cz), (1, 0, 0), 90)
    tube((0, 0, .9), (0, 0, .12), .05, br); lathe((0, 0, .82), [(.05, 0), (.09, .02), (.09, .06), (.05, .08)], br); ball((0, 0, .12), .055, br)
    beam((0, 0, .2), (.22, 0, .2), .07, .09, br); beam((0, 0, .34), (.17, 0, .34), .07, .07, br); beam((.19, 0, .2), (.19, 0, .29), .07, .06, br)
    path = [(0, .02, 1.36), (.1, .03, 1.42), (.24, .02, 1.36), (.3, 0, 1.2)]
    for a, b in zip(path, path[1:]): tube(a, b, .025, flat("#c03a28")); ball(b, .025, flat("#c03a28"))
    tilt(list(bpy.data.objects)[n:], (0, 0, .7), (0, 1, 0), 32)


def pick():
    n = len(bpy.data.objects); pts = [(.46 * (1 if False else 1) * math.cos(t) * (1 - .32 * max(0, -math.sin(t))), .46 * math.sin(t) * (1.25 if math.sin(t) < 0 else .8)) for t in (i * math.tau / 40 for i in range(40))]
    k = len(pts); vs = [P((x, y, z + .55)) for y in (-.04, .04) for x, z in pts]; soften(obj(vs, [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], gloss("#4fb06a", "#2c8548")), .025)
    ball((.08, .05, .52), .07, flat("#fff3d2"), (1, .3, .75)); beam((.14, .055, .53), (.14, .055, .80), .02, .03, flat("#fff3d2"), up=(1, 0, 0)); beam((.14, .055, .80), (.24, .055, .70), .02, .05, flat("#fff3d2"))
    tilt(list(bpy.data.objects)[n:], (0, 0, .5), (0, 1, 0), 14)


def tub(c, fill):
    lathe((0, 0, 0), [(0, 0), (.40, 0), (.52, .42), (.55, .44), (.55, .48), (.50, .48), (.46, .36), (0, .34)], gloss(*c), 40); fill()


def grain(c, d, r, sq=(1.3, .9, .8), n=80, top=.17):
    ball((0, 0, .38), .47, flat(d), (1, 1, .38))
    for i in range(n): a = R.uniform(0, 6.28); k = .45 * math.sqrt(R.random()); ball((k * math.cos(a), k * math.sin(a), .40 + top * math.sqrt(max(0, 1 - (k / .47) ** 2))), r, mat(c, d, edge=0, vary=.3), sq)


def feed0(): tub(("#d9a25a", "#a8712c"), lambda: grain("#f5cf5a", "#d99a2c", .045, (1.4, .9, .8), 130))
def feed1():
    for i in range(3): tuft((-.12 + i * .12, 0, .28), .62, 60, ("#9fd04a", "#4f8a26"), .75, .035)
    for i in range(24): a = R.uniform(0, 6.28); beam((.1 * math.cos(a), .1 * math.sin(a), .36), (.24 * math.cos(a), .24 * math.sin(a), 0), .03, .03, mat("#7fae3d", "#4f7d20", edge=0))
    lathe((0, 0, .28), [(.13, 0), (.16, .03), (.16, .08), (.13, .11)], flat("#d9a862", "#a87434"))
def feed2():
    tub(("#d2492f", "#9c2f1e"), lambda: grain("#b9763a", "#7a4520", .07, (1, 1, .7), 60)); ball((-.09, .51, .24), .055, flat("#fff3d2"), (1, .4, 1)); ball((.09, .51, .24), .055, flat("#fff3d2"), (1, .4, 1)); beam((-.09, .53, .22), (.09, .53, .22), .03, .06, flat("#fff3d2"))
def feed3():
    tub(("#3f8fc0", "#28699a"), lambda: grain("#e0a45a", "#b06f2c", .055, (1.5, .7, .6), 70)); ball((-.02, .52, .23), .09, flat("#fff3d2"), (1.4, .3, .7)); beam((-.12, .53, .23), (-.21, .52, .23), .03, .12, flat("#fff3d2"))
def feed4():
    tub(("#8a5a30", "#5f3a1c"), lambda: grain("#e8d2a0", "#b98f50", .05, (1.2, 1, .6), 60)); 
    for x, y, c in ((-.2, .1, "#f09a2c"), (.18, -.05, "#8fc04a"), (.05, .22, "#e8c25a")): ball((x, y, .58), .11, flat(c), (1.3, .9, .7), .3)


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    table = {**globals(), "plate": _plate, "map": _map}
    for name in sys.argv[2:] or names:
        reset()
        try: table[name](); shoot_icon(os.path.join(out, name + ".png"))
        except Exception as e: print("FAILED", name, repr(e))

"""Renders the farm's big buildings and vehicles: python tools/art/farm.py OUTDIR [name ...]"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *


def plank_wall(axis, at, a, b, z0, z1, m, gap=(), step=.17, t=.05):
    """Upright boards along x (axis 0) or y (axis 1) at the given offset. gap: (from, to, up to) left open."""
    n = max(1, round((b - a) / step))
    for i in range(n):
        p, q = a + (b - a) * i / n, a + (b - a) * (i + 1) / n - .008
        lo = z0
        for g0, g1, gz in gap:
            if q > g0 + .02 and p < g1 - .02:
                lo = gz
        e = R.uniform(-.006, .006)
        if axis == 0: box(p, q, at - t / 2 + e, at + t / 2 + e, lo, z1, m, .012)
        else: box(at - t / 2 + e, at + t / 2 + e, p, q, lo, z1, m, .012)


def board_wall(axis, at, a, b, z0, z1, m, step=.15, t=.05):
    n = max(1, round((z1 - z0) / step))
    for i in range(n):
        p, q = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n - .008; e = R.uniform(-.008, .008)
        if axis == 0: box(a, b, at - t / 2 + e, at + t / 2 + e, p, q, m, .012)
        else: box(at - t / 2 + e, at + t / 2 + e, a, b, p, q, m, .012)


def gable(x, y0, y1, z, rise, m, step=.13, t=.05):
    """Triangular end wall of upright boards."""
    n = round((y1 - y0) / step); mid = (y0 + y1) / 2; h = (y1 - y0) / 2
    for i in range(n):
        p, q = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n - .008
        zp, zq = (z + rise * (1 - abs(v - mid) / h) for v in (p, q))
        vs = [P(v) for x_ in (x - t / 2, x + t / 2) for v in ((x_, p, z), (x_, q, z), (x_, q, zq), (x_, p, zp))]
        o = obj(vs, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m(2)); soften(o, .01)


def ladder(x, y0, z0, y1, z1, w, m, n=6):
    for s in (-1, 1):
        beam((x + s * w / 2, y0, z0), (x + s * w / 2, y1, z1), .055, .09, m)
    for i in range(1, n):
        t = i / n; beam((x - w / 2, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + .02), (x + w / 2, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + .02), .12, .04, m)


def granary():
    dirt(1.62, 1.62, straw=420, tufts=9)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            box(x - .13, x + .13, y - .13, y + .13, 0, .16, stone(), .03); box(x - .075, x + .075, y - .075, y + .075, .14, .82, wood, .02)
    for y in (-1, 1): box(-1.22, 1.22, y - .06, y + .06, .78, .92, deep)
    for i in range(15): box(-1.2 + i * .16, -1.2 + i * .16 + .152, -1.18, 1.18, .92, .98, wood, .01)
    z0, z1 = .98, 2.12
    box(-.98, .98, -.98, .9, z0, z1 - .02, mat("#3b2214", edge=0))
    plank_wall(0, 1.0, -1.0, 1.0, z0, z1, wood, gap=((-.32, .32, 1.82),))
    board_wall(1, 1.0, -1.0, 1.0, z0, z1, wood)
    for x in (-1, -.36, .36, 1): box(x - .055, x + .055, .98, 1.08, z0, z1 if abs(x) > .5 else 1.86, deep)
    for y in (-1, 0, 1): box(.98, 1.08, y - .055, y + .055, z0, z1, deep)
    box(-.42, .42, .98, 1.10, 1.82, 1.92, deep)
    for x in (-1.0, .36): 
        box(x, x + .64, 1.0, 1.07, 1.40, 1.48, deep)
    # Door leaf, open; grain sacks inside.
    beam((-.34, 1.08, 1.40), (-.62, 1.52, 1.40), .04, .78, pale); beam((-.36, 1.12, 1.18), (-.62, 1.54, 1.18), .05, .07, deep); beam((-.36, 1.12, 1.62), (-.62, 1.54, 1.62), .05, .07, deep)
    bag((-.12, .93, z0), .17); bag((.16, .95, z0), .16)
    ladder(0, 1.72, .02, 1.12, .96, .5, pale, 6)
    # Roof: ridge along x, overhanging.
    rise, ze, ye = 1.02, z1 - .10, 1.40
    gable(1.0, -1.0, 1.0, z1, .74, wood)
    box(1.0, 1.06, -.16, .16, z1 + .2, z1 + .48, mat("#2c1a10", edge=0)); 
    for i in range(3): box(1.05, 1.09, -.17, .17, z1 + .22 + i * .09, z1 + .26 + i * .09, pale, .008)
    for x in (-1.3, -.43, .43, 1.30):
        for s in (-1, 1): beam((x, s * ye, ze - .03), (x, 0, ze + rise - .03), .07, .09, deep)
    tin_roof(-1.38, 1.38, 0, ze + rise, 1.46, ze - .03, tin(), 15); tin_roof(-1.38, 1.38, 0, ze + rise, -1.46, ze - .03, tin(), 15)
    for s in (-1, 1): beam((1.40, s * 1.48, ze - .06), (1.40, 0, ze + rise + .03), .05, .13, wood)
    tube((-1.42, 0, ze + rise + .03), (1.42, 0, ze + rise + .03), .065, mat("#a83628", "#7d241b", 0, spot="#8d9292", spots=.4))
    # Around it: sacks, a jar, a winnowing tray.
    bag((1.28, .45, 0), .21); bag((1.32, -.02, 0), .19); bag((1.02, 1.36, 0), .2, lying=True)
    lathe((-1.2, 1.34, 0), [(.13, 0), (.2, .1), (.23, .24), (.2, .38), (.13, .46), (.15, .5), (.12, .5), (.11, .44)], clay())
    shoot(OUT("granary"), 3, 3, 122)


def pot(p, r, m=None, lid=False, soup=None):
    x, y, z = p
    lathe(p, [(0, 0), (r * .7, .01), (r, r * .45), (r * .95, r * .9), (r * 1.08, r * .95), (r * 1.08, r * 1.02), (r * .88, r * 1.0), (r * .85, r * .8), (0, r * .78)], m or steel())
    for s in (-1, 1): ball((x + s * r * 1.08, y, z + r * .8), r * .16, m or steel())
    if soup: lathe((x, y, z + r * .86), [(r * .87, 0), (0, .004)], mat(soup, edge=0, rough=.3))
    if lid: lathe((x, y, z + r * .98), [(r * 1.0, 0), (r * .8, r * .18), (r * .15, r * .28), (r * .15, r * .42), (0, r * .44)], m or steel())


def fruit(kind, p, r=.07):
    x, y, z = p
    if kind == "leaf": tuft((x, y, z), .2, 14, ("#7fc043", "#3f8a2a"), .9, .035); return
    if kind == "corn":
        ball((x, y, z + r), r, mat("#f3c537", "#d79a1c", scale=4, edge=0), (1.9, .8, .8)); ball((x - r * 1.2, y, z + r * .8), r * .8, mat("#7fae3d", "#4f7d20", edge=0), (1.5, 1, .7)); return
    c = {"tomato": ("#e0402c", "#b02318"), "mango": ("#f4b52c", "#dd8a1c"), "melon": ("#4f8f38", "#2d5f22"), "pumpkin": ("#e2822a", "#b45a17"), "egg": ("#f3dcc0", "#dcb892"), "aubergine": ("#7d4a93", "#4e2a63"), "chili": ("#d42c20", "#8f1812"), "cabbage": ("#a9cf6a", "#6fa03c")}[kind]
    sq = {"mango": (1.25, .9, .9), "melon": (1.35, 1, 1), "pumpkin": (1.1, 1.1, .8), "aubergine": (1.6, .7, .7), "chili": (1.9, .4, .4), "egg": (.85, .85, 1)}.get(kind, (1, 1, .92))
    ball((x, y, z + r * .9), r, mat(*c, rough=.35, edge=0, scale=1.5), sq, .08 if kind != "cabbage" else .25)
    if kind in ("tomato", "pumpkin"): ball((x, y, z + r * 1.75), r * .28, mat("#4f8a2e", edge=0), (1.4, 1.4, .5))


def crate(x0, x1, y0, y1, z, kind, h=.17, r=.075, tilt=0):
    for q in (0, 1):
        box(x0, x1, y0 - .02, y0 + .02, z + q * h * .52, z + q * h * .52 + h * .44, pale, .008); box(x0, x1, y1 - .02, y1 + .02, z + q * h * .52, z + q * h * .52 + h * .44, pale, .008)
        box(x0 - .02, x0 + .02, y0, y1, z + q * h * .52, z + q * h * .52 + h * .44, pale, .008); box(x1 - .02, x1 + .02, y0, y1, z + q * h * .52, z + q * h * .52 + h * .44, pale, .008)
    box(x0, x1, y0, y1, z, z + h * .4, mat("#5b3a1c", edge=0), .005)
    if not kind: return
    nx, ny = max(1, int((x1 - x0) / (r * 1.9))), max(1, int((y1 - y0) / (r * 1.9)))
    for layer in range(2):
        for i in range(nx - layer):
            for j in range(ny - layer):
                fruit(kind, (x0 + (x1 - x0) * (i + .5 + layer * .5) / nx + R.uniform(-.01, .01), y0 + (y1 - y0) * (j + .5 + layer * .5) / ny, z + h * .5 + layer * r * 1.2), r * R.uniform(.9, 1.08))


def kitchen():
    dirt(1.66, 1.14, tufts=9, straw=90)
    # Low brick-edged floor.
    box(-1.36, 1.36, -.88, .88, 0, .13, mat("#b77e5f", "#8d5a42", scale=1.4), .02)
    for i in range(10): box(-1.38 + i * .276, -1.38 + i * .276 + .262, .84, .93, .0, .15, mat("#b9603f", "#8c3f28"), .012)
    for i in range(6): box(1.32, 1.41, -.88 + i * .296, -.88 + i * .296 + .282, .0, .15, mat("#b9603f", "#8c3f28"), .012)
    f = .14
    # Back walls of woven bamboo, with a shelf.
    board_wall(0, -.80, -1.24, 1.24, f, 1.02, bamboo, .10, .04); board_wall(1, -1.24, -.80, .3, f, 1.02, bamboo, .10, .04)
    box(-1.1, 1.0, -.76, -.52, 1.22, 1.27, wood); box(-1.1, 1.0, -.80, -.76, .5, 1.3, deep, .01)
    for i, c in enumerate(("#b9643a", "#4c8a6a", "#d9b27a", "#8a3b2c", "#b9643a", "#5b7f9a")):
        x = -.95 + i * .36; lathe((x, -.64, 1.27), [(0, 0), (.075, 0), (.1, .07), (.09, .14), (.055, .17), (.07, .2), (0, .2)], mat(c, None, rough=.35))
    for x in (-1.24, 1.24):
        for y in (-.80, .80): tube((x, y, f), (x, y, 1.92 if y > 0 else 1.92), .06, bamboo, knots=.38)
    for y in (-.8, .8): tube((-1.3, y, 1.86), (1.3, y, 1.86), .05, bamboo, knots=.4)
    for x in (-1.24, 1.24): tube((x, -.86, 1.88), (x, .86, 1.88), .05, bamboo, knots=.4)
    # Clay stove with two fires.
    box(-1.05, .30, -.38, .26, f, .66, mat("#bf7048", "#8f4a2c", scale=1.2), .05)
    for x in (-.70, -.02):
        lathe((x, .262, .34), [(.0, 0)] , iron()) if False else None
        box(x - .15, x + .15, .22, .275, .22, .46, mat("#1d100a", edge=0), .05); ball((x, .26, .28), .07, mat("#ffb52e", glow=5, edge=0, vary=0), (1.5, .3, 1)); ball((x + .04, .27, .25), .045, mat("#ff6a1c", glow=4, edge=0, vary=0), (1.4, .3, 1))
        beam((x - .1, .2, .235), (x + .02, .52, .19), .05, .05, deep); beam((x + .1, .2, .235), (x + .05, .50, .19), .05, .05, wood)
        lathe((x, -.06, .66), [(.2, 0), (.24, .03), (.2, .06), (.16, .05)], mat("#8f4a2c"))
    pot((-.70, -.06, .70), .22, soup="#e08a35"); beam((-.62, -.06, .86), (-.44, .02, 1.16), .03, .03, wood)
    lathe((-.02, -.06, .70), [(0, 0), (.12, .02), (.25, .12), (.28, .17), (.25, .165), (.1, .07), (0, .06)], iron()); 
    for i in range(7): ball((-.02 + .1 * math.cos(i * 1.1), -.06 + .1 * math.sin(i * 1.1), .82), .045, mat(("#7fae3d", "#d4402c", "#f0c98a")[i % 3], edge=0), (1.2, 1, .6), .3)
    # Chopping table, mortar, firewood, water jar.
    for x in (.62, 1.06):
        for y in (-.42, .42): box(x - .035, x + .035, y - .035, y + .035, f, .58, wood)
    for i in range(3): box(.55 + i * .195, .55 + i * .195 + .187, -.5, .5, .58, .635, pale)
    box(.68, 1.0, .02, .36, .635, .68, mat("#d9a765", "#b57d40", 0)); fruit("cabbage", (.78, .14, .68), .085); fruit("tomato", (.93, .24, .68), .05); fruit("chili", (.88, .10, .68), .05)
    lathe((.84, -.25, .635), [(0, 0), (.09, 0), (.08, .05), (.13, .17), (.10, .17), (.07, .08), (0, .07)], stone()); beam((.84, -.25, .72), (.94, -.18, .95), .05, .05, wood)
    for i in range(3):
        for j in range(3 - i): tube((-.55 + j * .13 + i * .065, .55, f + .06 + i * .11), (-.55 + j * .13 + i * .065, .84, f + .06 + i * .11), .06, deep, seg=10)
    lathe((-1.02, .62, f), [(.12, 0), (.19, .1), (.21, .24), (.17, .37), (.12, .43), (.15, .47), (.12, .47), (.1, .4), (0, .39)], clay())
    for i in range(3): tube((.2 + i * .16, .82, 1.80), (.2 + i * .16, .82, 1.62), .006, iron); ball((.2 + i * .16, .82, 1.57), .05, mat(("#efe3cf", "#c03a28", "#efe3cf")[i], edge=0), (1, 1, 1.4), .2)
    # Thatch roof, ridge along x.
    ze, rise = 1.90, .74
    for x in (-1.5, 1.5):
        for s in (-1, 1): tube((x, s * 1.16, ze - .13), (x, -s * .1, ze + rise + .06), .05, bamboo, knots=.35)
    straw = mat("#cf9c58", "#a06c34", edge=0, vary=0, tint=True); thatch(-1.48, 1.48, 0, ze + rise, -1.12, ze - .08, 5, 190, straw); thatch(-1.48, 1.48, 0, ze + rise, 1.12, ze - .08, 5, 260, straw)
    tube((-1.6, 0, ze + rise + .07), (1.6, 0, ze + rise + .07), .06, bamboo, knots=.4)
    for x in (-1.0, -.3, .4, 1.1): 
        for s in (-1, 1): tube((x, s * .1, ze + rise + .06), (x, s * .42, ze + rise - .20), .028, bamboo, knots=.3)
    shoot(OUT("kitchen"), 3, 2, 116)


def well():
    dirt(1.14, 1.14, tufts=8)
    box(-.82, .82, -.82, .82, 0, .09, mat("#bdb6a8", "#978f81", scale=1.5), .03)
    # Steel-braced wooden tower with a blue tank.
    c, h = -.34, .36
    for x in (c - h, c + h):
        for y in (c - h, c + h): beam((x, y, .09), (c + (x - c) * .86, c + (y - c) * .86, 1.62), .085, .085, wood)
    for z in (.5, 1.1):
        q = h * (1 - .14 * z / 1.6)
        beam((c - q, c + q, z), (c + q, c + q, z), .05, .07, deep); beam((c + q, c - q, z), (c + q, c + q, z), .05, .07, deep)
    beam((c - h, c + h, .5), (c + h * .9, c + h * .9, 1.1), .035, .05, deep); beam((c + h, c + h, .5), (c + h * .9, c - h * .9, 1.1), .035, .05, deep)
    for i in range(6): box(c - .48 + i * .16, c - .48 + i * .16 + .15, c - .48, c + .48, 1.62, 1.68, pale)
    blue = mat("#5d8c98", "#3f6875", rough=.65, vary=.12, spot="#96714f", spots=.34)
    prof = [(0, 1.68), (.38, 1.68)]
    for i in range(5): z = 1.70 + i * .15; prof += [(.40, z), (.425, z + .03), (.425, z + .07), (.40, z + .10)]
    lathe((c, c, 0), prof + [(.40, 2.44), (.33, 2.54), (.14, 2.60), (.14, 2.66), (0, 2.67)], blue, 40)
    ladder(c + .02, c + .62, .09, c + .46, 1.75, .2, pale, 8)
    # Pump head and pipe.
    pipe = mat("#6f8f98", "#4c6a74", rough=.5); red = mat("#b4482f", "#823020", rough=.5)
    lathe((.18, .30, .09), [(.17, 0), (.17, .10), (.08, .12), (.08, .42), (.12, .44), (.12, .5), (0, .54)], red)
    tube((.18, .30, .40), (.18, .62, .40), .045, red); tube((.18, .62, .42), (.18, .62, .28), .04, red)
    tube((.10, .30, .36), (c + .2, .30, .36), .035, pipe); tube((c + .2, .30, .36), (c + .2, .30, .36 + .02), .035, pipe); tube((c + .2, .30, .36), (c + .2, c + .2, .36), .035, pipe); tube((c + .2, c + .2, .34), (c + .2, c + .2, 1.70), .035, pipe)
    # Trough catching the drip.
    lathe((.18, .66, .09), [(0, 0), (.14, 0), (.17, .13), (.15, .13), (.13, .06)], steel()); lathe((.18, .66, .19), [(.148, 0), (0, .002)], mat("#6fd0dc", rough=.1, edge=0))
    # Solar panel on its frame, facing left-front (y+).
    a, b = Vector((.0, 0, 0)), None
    x0, x1, yl, zl, yh, zh = .42, .92, .62, .42, -.42, 1.02
    for x in (x0 + .06, x1 - .06): beam((x, yl - .12, .09), (x, yl - .12, .48), .05, .05, steel()); beam((x, yh + .1, .09), (x, yh + .1, .98), .05, .05, steel())
    beam(((x0 + x1) / 2, yl, zl), ((x0 + x1) / 2, yh, zh), x1 - x0 + .06, .05, steel(), up=(0, .5, 1))
    cell = mat("#34507a", "#233a5c", rough=.3, vary=.25, edge=.2)
    for i in range(3):
        for j in range(5):
            t0, t1 = j / 5 + .012, (j + 1) / 5 - .012; X = x0 + (x1 - x0) * (i + .5) / 3
            beam((X, yl + (yh - yl) * t0, zl + (zh - zl) * t0 + .035), (X, yl + (yh - yl) * t1, zl + (zh - zl) * t1 + .035), (x1 - x0) / 3 - .02, .02, cell, up=(0, .5, 1), bevel=.004)
    shoot(OUT("well"), 2, 2, 112)


def front(goods=True):
    dirt(1.6, 1.12, tufts=8, straw=50)
    for i in range(9): box(-1.3 + i * .29, -1.3 + i * .29 + .28, -.72, .30, .05, .12, wood, .01)
    plank_wall(0, -.72, -1.24, 1.24, .12, 1.72, wood); board_wall(1, -1.24, -.70, .1, .12, 1.1, wood)
    for x in (-1.24, 1.24): box(x - .055, x + .055, -.76, -.65, 0, 2.18, deep); box(x - .055, x + .055, .58, .69, 0, 1.70, deep)
    # Back shelf with jars and eggs.
    box(-1.12, 1.12, -.69, -.42, 1.02, 1.07, pale); box(-1.12, 1.12, -.69, -.42, .62, .67, pale)
    if goods:
        for i in range(7): lathe((-.98 + i * .32, -.55, 1.07), [(0, 0), (.08, 0), (.09, .05), (.09, .16), (.06, .19), (.075, .2), (.075, .24), (0, .245)], mat(("#c4452e", "#d99a2f", "#7a9a3c", "#e2c27c")[i % 4], rough=.25))
    # Counter: sloping crates on a slatted front.
    plank_wall(0, .60, -1.12, 1.12, .0, .56, pale, step=.19); board_wall(1, 1.12, .02, .60, 0, .56, pale, .14)
    box(-1.18, 1.18, .0, .66, .56, .62, wood); box(-1.12, 1.12, .0, .06, .1, .56, deep)
    kinds = ["tomato", "mango", "cabbage", "aubergine"]
    for i in range(4): crate(-1.1 + i * .56, -1.1 + i * .56 + .5, .1, .58, .62, kinds[i] if goods else None, .16, .072)
    if goods:
        for x, k in ((-.75, "pumpkin"), (-.42, "melon")): fruit(k, (x, .86, 0), .16)
    crate(.28, .82, .74, 1.04, .02, "corn" if goods else None, .2, .07)
    lathe((1.36, .52, 0), [(.12, 0), (.18, .03), (.2, .2), (.17, .2), (.15, .05)], mat("#c89a4a", "#8f6426", scale=3)); 
    if goods: tuft((1.36, .52, .14), .3, 26, ("#7fc043", "#3f8a2a"), .8, .035)
    # Striped awning with a scalloped edge.
    n = 9; xa, xb, ya, za, yb, zb = -1.44, 1.44, -.80, 2.26, .98, 1.74
    for i in range(n):
        a, b = xa + (xb - xa) * i / n, xa + (xb - xa) * (i + 1) / n
        m = mat("#2f8a5c", "#22694a", edge=.2, vary=.05, scale=.6) if i % 2 == 0 else mat("#fbeecb", "#e8d3a2", edge=.2, vary=.04, scale=.6)
        vs, fs = [], []; L, C = 10, 6
        for j in range(L + 1):
            for k in range(C + 1):
                t = j / L; u = k / C; vs.append(P((a + (b - a) * u, ya + (yb - ya) * t, za + (zb - za) * t - .07 * math.sin(math.pi * t) + .012 * math.sin(math.pi * u))))
        for k in range(C + 1): u = k / C; vs.append(P((a + (b - a) * u, yb + .012, zb - .10 - .07 * math.sin(math.pi * u))))
        fs = [(j * (C + 1) + k, j * (C + 1) + k + 1, (j + 1) * (C + 1) + k + 1, (j + 1) * (C + 1) + k) for j in range(L + 1) for k in range(C)]
        o = obj(vs, fs, m, True); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .018; e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = .8
    for x in (-1.42, 1.42): beam((x, ya, za - .03), (x, yb, zb - .05), .05, .06, deep)
    tube((-1.46, ya, za), (1.46, ya, za), .05, wood)
    # Sign with a rice ear, standing on the ridge.
    box(-.5, .5, -.72, -.65, 2.26, 2.62, pale, .03); box(-.56, .56, -.75, -.62, 2.58, 2.65, deep); box(-.56, .56, -.75, -.62, 2.22, 2.29, deep)
    for x in (-.5, .5): box(x - .04, x + .04, -.75, -.62, 2.18, 2.7, deep)
    for s in (-1, 1):
        for i in range(6): ball((s * (.05 + i * .055), -.635, 2.38 + .10 * math.sin(i / 5 * 1.6)), .034, mat("#8a3b1c", edge=0, vary=0), (1.5, .5, .8))
    fruit("tomato", (0, -.62, 2.38), .06)
    lathe((.95, .80, 1.42), [(0, -.0), (.05, 0), (.085, .08), (.05, .17), (0, .18)], mat("#ffcf66", glow=1.6, edge=0)); tube((.95, .80, 1.6), (.95, .80, 1.74), .008, iron())
    shoot(OUT("front" if goods else "front0"), 3, 2, 126)


def front0(): front(False)


def tractor():
    """Two-wheeled walking tractor, the iron buffalo."""
    red = mat("#d43c28", "#a32618", rough=.35, edge=.6, vary=.05); wh = mat("#f0c02e", "#c8931a", rough=.4)
    wheel(.02, -.40, .40, .22, wh, lugs=16)
    tube((.02, -.42, .40), (.02, .42, .40), .06, iron())
    box(-.22, .20, -.16, .16, .30, .58, iron(), .04)
    box(.12, .78, -.21, .21, .40, .50, iron(), .02); box(.16, .72, -.20, .20, .50, .82, red, .05); box(.24, .62, -.21, .21, .82, .87, mat("#a32618", rough=.4), .02)
    box(.72, .78, -.17, .17, .52, .78, steel(), .02)
    for i in range(5): box(.775, .795, -.15, .15, .55 + i * .045, .57 + i * .045, iron(), .004)
    for i in range(4): box(.26 + i * .09, .31 + i * .09, .195, .212, .58, .74, iron(), .004)
    lathe((.30, .0, .87), [(.075, 0), (.085, .02), (.085, .1), (.05, .13), (0, .13)], mat("#ece4d2", rough=.4)); tube((.56, .08, .87), (.56, .08, 1.18), .032, iron()); tube((.56, .08, 1.18), (.48, .08, 1.24), .032, iron())
    ball((.80, .0, .64), .055, mat("#fff0b0", glow=.8, edge=0)); 
    for s in (-1, 1):
        tube((-.12, s * .10, .56), (-.62, s * .24, .86), .032, red); tube((-.62, s * .24, .86), (-1.12, s * .30, .90), .032, red); tube((-1.0, s * .287, .892), (-1.18, s * .31, .905), .045, rubber())
    tube((-.62, -.24, .86), (-.62, .24, .86), .025, red)
    beam((-.2, 0, .38), (-.62, 0, .34), .08, .08, iron()); beam((-.58, 0, .42), (-.72, 0, .06), .06, .07, iron())
    vs = [P(v) for v in ((-.60, -.02, .02), (-.92, .22, .06), (-.90, .24, .30), (-.66, .0, .28))]; o = obj(vs, [(0, 1, 2, 3)], steel()); o.modifiers.new("s", "SOLIDIFY").thickness = .025
    wheel(.02, .40, .40, .22, wh, lugs=16)
    shoot(OUT("tractor"), 2, 1, 52, res=4, shadow=True)


def shell(pts, y0, y1, m, bevel=.05):
    """Side profile (x, z) pushed out from y0 to y1."""
    n = len(pts); vs = [P((x, y, z)) for y in (y0, y1) for x, z in pts]
    o = obj(vs, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, True)
    soften(o, bevel, 3); return o


def truck():
    """Old white-and-blue pickup with a wooden stake bed."""
    body = mat("#6d98a3", "#4a7280", rough=.6, edge=.6, vary=.10, spot="#9c6a48", spots=.38); cream = mat("#e2cfa4", "#bfa677", rough=.6, edge=.5, vary=.10, spot="#a98058", spots=.34)
    glass = mat("#7fa9ad", "#4f7a82", rough=.2, edge=0, vary=0); chrome = steel(); hub = mat("#e9e2d2", "#bdb5a4", rough=.3)
    for x in (-1.12, 1.12): wheel(x, -.62, .31, .2, hub)
    box(-1.80, 1.7, -.55, .55, .28, .42, iron(), .02)
    # Bonnet and cab.
    shell([(.95, .36), (1.78, .36), (1.82, .50), (1.80, .78), (1.70, .86), (.95, .92)], -.62, .62, body, .06)
    shell([(-.02, .36), (1.0, .36), (1.0, .92), (-.02, .92)], -.66, .66, body, .04)
    shell([(.0, .92), (.98, .92), (.74, 1.46), (.10, 1.46)], -.60, .60, cream, .06)
    shell([(-.04, 1.42), (.80, 1.42), (.74, 1.52), (.04, 1.54)], -.63, .63, cream, .03)
    for s in (1,):
        q = lambda x, z: (x, s * .605, z)
        for w in ([(.10, .96), (.46, .96), (.46, 1.38), (.17, 1.38)], [(.52, .96), (.88, .96), (.70, 1.38), (.52, 1.38)]):
            o = obj([P(q(*v)) for v in w], [(0, 1, 2, 3)], glass); o.modifiers.new("s", "SOLIDIFY").thickness = .012
    o = obj([P(v) for v in ((.955, -.52, .97), (.955, .52, .97), (.785, .48, 1.38), (.785, -.48, 1.38))], [(0, 1, 2, 3)], glass); o.modifiers.new("s", "SOLIDIFY").thickness = -.03
    box(.07, .93, .655, .668, .42, .44, mat("#3f7295", edge=0), .003); box(.945, .96, .655, .668, .42, .90, mat("#3f7295", edge=0), .003); box(.05, .065, .655, .668, .42, .90, mat("#3f7295", edge=0), .003)
    box(.16, .30, .66, .69, .78, .81, chrome, .01); box(-.03, 1.76, .655, .675, .60, .66, cream, .01)
    # Front: grille, lamps, bumper.
    box(1.79, 1.83, -.30, .30, .54, .74, iron(), .02)
    for i in range(5): box(1.82, 1.845, -.29, .29, .555 + i * .037, .572 + i * .037, chrome, .004)
    for y in (-.46, .46): 
        ball((1.80, y, .66), .10, chrome, (.35, 1, 1)); ball((1.83, y, .66), .078, mat("#fff3c0", glow=.7, edge=0), (.35, 1, 1))
    box(1.80, 1.90, -.66, .66, .34, .45, chrome, .03); box(1.90, 1.912, -.17, .17, .36, .44, cream, .004)
    tube((1.00, .66, .98), (1.03, .78, 1.02), .014, chrome); box(1.0, 1.04, .72, .84, .97, 1.12, chrome, .015)
    # Wooden bed with crates and sacks.
    for i in range(7): box(-1.84 + i * .255, -1.84 + i * .255 + .245, -.62, .62, .42, .48, wood, .008)
    crate(-1.7, -1.16, -.45, .10, .48, "cabbage", .24, .09); crate(-1.08, -.5, -.45, .10, .48, "tomato", .24, .08); bag((-.27, -.3, .48), .2); bag((-.28, .14, .48), .2)
    crate(-1.68, -1.1, .18, .52, .48, "corn", .22, .08); fruit("pumpkin", (-.85, .32, .48), .16)
    for y in (-.64, .64):
        for x in (-1.78, -1.2, -.65, -.1): box(x - .035, x + .035, y - .03, y + .03, .40, .98, deep)
        for z in (.52, .68, .84): box(-1.84, -.06, y - .02 + (.03 if y > 0 else -.03), y + .02 + (.03 if y > 0 else -.03), z, z + .11, wood, .01)
    for z in (.52, .68, .84): box(-1.87, -1.83, -.64, .64, z, z + .11, wood, .01)
    for x in (-1.12, 1.12):
        wheel(x, .60, .31, .2, hub)
        for i in range(9):
            t0, t1 = math.pi * i / 9, math.pi * (i + 1) / 9; r = .385
            beam((x + r * math.cos(t0), .64, .31 + r * math.sin(t0)), (x + r * math.cos(t1), .64, .31 + r * math.sin(t1)), .16, .04, body if x > 0 else iron(), up=(math.cos((t0 + t1) / 2), 0, math.sin((t0 + t1) / 2)), bevel=.008)
    shoot(OUT("truck"), 4, 2, 68, res=3.5, shadow=True)


def etaen():
    """Home-built farm truck: open engine, steering wheel, wooden bed."""
    blue = mat("#5586a0", "#3a637c", rough=.6, edge=.6, vary=.1, spot="#93694a", spots=.36); yl = mat("#d9a83c", "#a97a24", rough=.55); hub = mat("#d9412c", "#a02a1c", rough=.4)
    wheel(-.78, -.50, .37, .2, hub); wheel(.92, -.42, .28, .16, hub)
    for y in (-.28, .28): box(-1.36, 1.30, y - .05, y + .05, .40, .50, iron(), .015)
    for i in range(6): box(-1.4 + i * .28, -1.4 + i * .28 + .27, -.56, .56, .50, .56, wood, .008)
    for z in (.60, .76, .92):
        for y in (-.57, .57): box(-1.42, .28, y - .02, y + .02, z, z + .12, (wood, yl, wood)[round((z - .6) / .16)] , .01)
        box(-1.44, -1.40, -.57, .57, z, z + .12, wood, .01); box(.24, .28, -.57, .57, z, z + .12, wood, .01)
    for x in (-1.38, -.58, .22):
        for y in (-.60, .60): box(x - .035, x + .035, y - .03, y + .03, .46, 1.12, deep)
    for i in range(3): bag((-1.08 + i * .46, -.22, .56), .22)
    for i in range(3): tuft((-1.1 + i * .42, .25, .60), .55, 34, ("#ffd76a", "#c98f2c"), .5, .03)
    box(-1.3, .12, .08, .42, .56, .70, mat("#e8bf58", "#b98a2e", 0, scale=2, edge=0), .05)
    # Seat, wheel, engine.
    box(.40, .72, -.30, .30, .50, .70, deep, .02); box(.40, .74, -.31, .31, .70, .78, mat("#8a3b2c", "#5f2219"), .04)
    tube((1.02, 0, .80), (.86, 0, 1.14), .025, iron())
    ring = lathe((0, 0, 0), [(.19, -.018), (.215, 0), (.19, .018), (.168, 0), (.19, -.018)], rubber()); q = Vector(P((-.42, 0, .9))).to_track_quat("Z", "Y"); ring.matrix_world = Matrix.Translation(P((.85, 0, 1.15))) @ q.to_matrix().to_4x4()
    for k in range(3):
        t = k * math.tau / 3; e = q @ Vector((.18 * math.cos(t), .18 * math.sin(t), 0)); o = P((.85, 0, 1.15)); a = o + e; tube((o.y, o.x, o.z), (a.y, a.x, a.z), .013, iron())
    box(.92, 1.36, -.26, .26, .48, .84, blue, .05); box(.98, 1.28, -.27, .27, .84, .89, mat("#28649a"), .02); box(1.35, 1.40, -.2, .2, .52, .78, steel(), .015)
    for i in range(4): box(1.395, 1.41, -.17, .17, .55 + i * .055, .575 + i * .055, iron(), .004)
    for i in range(4): box(1.0 + i * .08, 1.045 + i * .08, .255, .27, .56, .76, iron(), .004)
    tube((1.2, -.12, .88), (1.2, -.12, 1.28), .035, iron()); 
    for y in (-.30, .30): tube((1.30, y, .55), (1.30, y, .76), .018, iron()); ball((1.33, y, .80), .075, mat("#fff0b0", glow=.7, edge=0), (.6, 1, 1)); ball((1.30, y, .80), .082, steel(), (.6, 1, 1))
    wheel(-.78, .60, .37, .2, hub); wheel(.92, .44, .28, .16, hub)
    for y in (.60,):
        for i in range(7):
            t0, t1 = math.pi * (i + .5) / 8, math.pi * (i + 1.5) / 8
            beam((.92 + .34 * math.cos(t0), .46, .28 + .34 * math.sin(t0)), (.92 + .34 * math.cos(t1), .46, .28 + .34 * math.sin(t1)), .16, .03, blue, up=(math.cos((t0 + t1) / 2), 0, math.sin((t0 + t1) / 2)), bevel=.006)
    shoot(OUT("etaen"), 3, 2, 62, res=3.5, shadow=True)


def harvester():
    """Small tracked rice harvester: reel in front, canopy, grain tank and spout."""
    red = mat("#c9672e", "#94421c", rough=.55, edge=.6, vary=.12, spot="#8a6a4c", spots=.4); cream = mat("#e2cfa4", "#bfa677", rough=.6, edge=.5, vary=.1); rub = mat("#3d3934", "#26231f", rough=.8)
    for y in (-.46, .46):
        shell([(-.95, .10), (-.80, .0), (.52, .0), (.68, .12), (.62, .32), (.48, .38), (-.82, .38), (-.98, .28)], y - .13, y + .13, rub, .04)
        for i in range(11): box(-.86 + i * .135, -.80 + i * .135, y - .145, y + .145, .37, .40, rub, .01)
        for i in range(4): tube((-.66 + i * .36, y + .12, .18), (-.66 + i * .36, y + .16, .18), .10, steel())
    box(-1.0, .55, -.52, .52, .40, .52, iron(), .02)
    # Threshing body, tank, engine cover.
    shell([(-1.10, .52), (.02, .52), (.02, 1.02), (-.95, 1.02), (-1.10, .86)], -.54, .54, red, .05)
    shell([(-.72, 1.02), (-.02, 1.02), (.06, 1.30), (-.80, 1.30)], -.50, .30, cream, .04)
    lathe((-.36, -.10, 1.27), [(.30, 0), (.20, .08), (0, .14)], mat("#e3b84c", "#b98a2c", grain=None, vary=.3))
    for i in range(5): box(-.92 + i * .14, -.84 + i * .14, .535, .555, .64, .86, iron(), .004)
    box(-1.0, -.1, .54, .555, .92, .97, cream, .005)
    # Driver's place under a canopy.
    box(.05, .55, -.50, .50, .50, .58, deep, .02); box(.12, .34, .02, .36, .58, .78, mat("#5b4634"), .04); box(.08, .15, .02, .36, .74, 1.02, mat("#5b4634"), .03)
    box(.46, .56, -.05, .42, .58, .92, red, .03); tube((.50, .19, .92), (.42, .19, 1.06), .02, iron())
    for x in (.06, .54):
        for y in (-.44, .46): tube((x, y, .55), (x, y, 1.72), .024, steel())
    box(-.06, .70, -.56, .58, 1.70, 1.77, red, .04)
    # Spout folded back over the tank.
    tube((-.62, .42, 1.0), (-.62, .42, 1.50), .06, cream); tube((-.62, .42, 1.50), (-1.15, .10, 1.62), .06, cream)
    # Header: feeder house, trough, reel.
    beam((.50, 0, .52), (1.02, 0, .26), .42, .22, red); box(1.0, 1.22, -.84, .84, .08, .34, red, .03); box(1.18, 1.52, -.84, .84, .06, .10, steel(), .01)
    for y in (-.86, .86): shell([(.98, .05), (1.70, .05), (1.52, .22), (1.10, .48), (.98, .42)], y - .025, y + .025, red, .01)
    for i in range(9): beam((1.50, -.76 + i * .19, .08), (1.64, -.76 + i * .19, .07), .05, .02, steel())
    import math
    for a in range(5):
        q = a * 2 * math.pi / 5 + .3; X, Z = 1.36 + .24 * math.cos(q), .50 + .24 * math.sin(q)
        tube((X, -.80, Z), (X, .80, Z), .022, pale)
        for y in (-.78, 0, .78): tube((1.36, y, .50), (X, y, Z), .014, steel())
    tube((1.36, -.84, .50), (1.36, .84, .50), .03, iron())
    ball((.60, .40, .84), .05, mat("#fff0b0", glow=.8, edge=0)); ball((.60, -.36, .84), .05, mat("#fff0b0", glow=.8, edge=0))
    shoot(OUT("harvester"), 3, 2, 84, shadow=True)


def feeder():
    """Feed silo on legs with a timer box and pipes down to two troughs."""
    dirt(1.12, 1.12, tufts=8, straw=60)
    c, h = -.22, .34; tin = mat("#a9b3ac", "#7d8a86", rough=.55, edge=.5, vary=.16, spot="#a5744c", spots=.42); green = mat("#5f8a5c", "#3f6644", rough=.6, vary=.12, spot="#9a744c", spots=.3)
    for x in (c - h, c + h):
        for y in (c - h, c + h): beam((x, y, .02), (x, y, 1.05), .075, .075, wood)
    for z in (.36, .86):
        beam((c - h, c + h, z), (c + h, c + h, z), .05, .07, deep); beam((c + h, c - h, z), (c + h, c + h, z), .05, .07, deep)
    prof = [(0, .52), (.09, .52), (.44, .98)]
    for i in range(5): z = 1.0 + i * .16; prof += [(.44, z), (.465, z + .03), (.465, z + .08), (.44, z + .11)]
    lathe((c, c, 0), prof + [(.44, 1.80)], tin, 40); lathe((c, c, 1.80), [(.52, 0), (.52, .03), (.10, .34), (.10, .40), (0, .42)], green, 40)
    ladder(c + .02, c + .62, .02, c + .47, 1.72, .19, pale, 8)
    # Two pipes and troughs full of feed.
    grain_ = mat("#dba53c", "#a8742a", vary=.35)
    for a, b in (((.62, -.30), (.62, -.30)), ((-.38, .70), (-.38, .70))):
        x, y = a; tube((c, c, .56), (x, y, .34), .05, tin)
        long = .34
        if x > 0: box(x - .17, x + .17, y - long, y + long, .04, .24, wood, .02); box(x - .13, x + .13, y - long + .04, y + long - .04, .22, .27, grain_, .03)
        else: box(x - long, x + long, y - .17, y + .17, .04, .24, wood, .02); box(x - long + .04, x + long - .04, y - .13, y + .13, .22, .27, grain_, .03)
    # Clock box on a post.
    beam((.42, .46, .02), (.42, .46, .72), .06, .06, wood); box(.30, .54, .40, .56, .66, .98, green, .03); tube((.42, .56, .84), (.42, .585, .84), .085, mat("#f6ecd2", edge=.1))
    beam((.42, .59, .84), (.42, .59, .90), .012, .01, iron()); beam((.42, .59, .84), (.46, .59, .84), .012, .01, iron())
    bag((.80, .74, .0), .15)
    shoot(OUT("feeder"), 2, 2, 104)


def drone():
    """Spraying drone parked on a wooden landing pad with its bottles."""
    import math
    dirt(1.10, 1.10, tufts=9)
    for i in range(8): box(-.80 + i * .2, -.80 + i * .2 + .185, -.80, .80, .03, .11, wood if i % 2 else pale, .012)
    lathe((0, 0, .111), [(.60, 0), (.60, .006), (.52, .006), (.52, 0)], mat("#f0e4c4", edge=0), 48)
    body = mat("#e9dfc8", "#bcae92", rough=.4, edge=.5); red = mat("#c9672e", "#94421c", rough=.5); z = .52
    for s in (-1, 1):
        tube((-.34, s * .30, .13), (.34, s * .30, .13), .028, iron())
        for x in (-.2, .2): tube((x, s * .30, .13), (x * .6, s * .14, z), .022, iron())
    lathe((0, 0, .26), [(0, 0), (.17, .02), (.20, .10), (.20, .22), (.14, .26)], mat("#8fc0c4", "#5e949b", rough=.25)) # tank
    shell([(-.27, z), (.27, z), (.33, z + .09), (.20, z + .20), (-.20, z + .20), (-.33, z + .09)], -.20, .20, body, .05)
    box(-.12, .12, -.21, .21, z + .17, z + .23, red, .03); ball((.32, 0, z + .08), .05, mat("#2d3f52", rough=.1, edge=0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            a = (sx * .20, sy * .14, z + .10); b = (sx * .60, sy * .56, z + .16)
            tube(a, b, .034, red); lathe((b[0], b[1], z + .10), [(.06, 0), (.07, .04), (.07, .14), (.03, .17), (0, .18)], iron())
            q = .6 + sx * .5 + sy * .3; dx, dy = .30 * math.cos(q), .30 * math.sin(q)
            beam((b[0] - dx, b[1] - dy, z + .285), (b[0] + dx, b[1] + dy, z + .285), .05, .012, mat("#57504a", edge=.2))
            tube((b[0], b[1], z + .10), (b[0], b[1], z - .06), .014, steel())
    for x, y, m in ((.92, .30, "#5d9a5a"), (.94, .06, "#d9a23a"), (.96, -.18, "#5d8c98")):
        lathe((x, y, .02), [(0, 0), (.09, 0), (.095, .03), (.095, .20), (.04, .26), (.04, .31), (0, .31)], mat(m, rough=.35)); lathe((x, y, .30), [(.05, 0), (.05, .05), (0, .05)], red)
    shoot(OUT("drone"), 2, 2, 74)


def _scaffold(w, d, name):
    a, b = w / 2 - .22, d / 2 - .22
    dirt(w / 2 + .1, d / 2 + .1, tufts=5, straw=60, stones=12)
    box(-a, a, -b, b, 0, .10, mat("#c4b59a", "#9d8c70", scale=1.6), .02)
    xs = [-a, 0, a] if w > 2 else [-a, a]; ys = [-b, 0, b] if d > 2 else [-b, b]
    for x in xs:
        for y in ys:
            if x in (-a, a) or y in (-b, b): tube((x, y, .1), (x, y, 2.05 + R.uniform(-.1, .15)), .05, bamboo, knots=.42)
    for z in (.95, 1.8):
        for y in (-b, b): tube((-a - .16, y + .06, z), (a + .16, y + .06, z), .042, bamboo, knots=.42)
        for x in (-a, a): tube((x + .06, -b - .16, z + .06), (x + .06, b + .16, z + .06), .042, bamboo, knots=.42)
        for x in xs: 
            for y in (-b, b): ball((x, y + .03, z + .02), .062, mat("#7d5a33", edge=0), (1, 1, .8))
    tube((-a, b + .1, .15), (0 if w > 2 else a, b + .1, 1.78), .035, bamboo, knots=.42); tube((a + .1, b, .15), (a + .1, -b, 1.78), .035, bamboo, knots=.42)
    # Half-built frame and work floor.
    for x in (-a * .62, a * .62):
        for y in (-b * .6, b * .6): box(x - .06, x + .06, y - .06, y + .06, .1, 1.35, wood)
    for y in (-b * .6, b * .6): box(-a * .75, a * .75, y - .05, y + .05, 1.35, 1.46, wood)
    plank_wall(0, -b * .6, -a * .62, a * .3, .1, .95, pale)
    for i in range(3): box(-a - .1, a * .2, b - .32 + i * .11, b - .32 + i * .11 + .10, 1.03, 1.07, pale, .008)
    ladder(a * .45, b + .42, .02, b + .06, 1.5, .26, pale, 7)
    for i in range(4): beam((-a + .02 * i, b + .28 + (i % 2) * .13, .05 + (i // 2) * .07), (-a * .1 + .03 * i, b + .30 + (i % 2) * .13, .05 + (i // 2) * .07), .12, .06, (wood, pale)[i % 2])
    for i in range(5): box(a + .18 + (i % 2) * .02, a + .38 + (i % 2) * .02, -b * .4 + (i % 2) * .16, -b * .4 + (i % 2) * .16 + .14, .02 + (i // 2) * .09, .10 + (i // 2) * .09, mat("#b9603f", "#8c3f28"), .012)
    shoot(OUT(name), w, d, 104)


def build33(): _scaffold(3, 3, "build33")
def build32(): _scaffold(3, 2, "build32")
def build22(): _scaffold(2, 2, "build22")


def _rice(stage):
    """One tile of rice: 1 seedlings, 2 green, 3 in ear, 4 gold, 5 stubble."""
    for i in range(3):
        for j in range(2):
            p = ((i - 1) * .31 + R.uniform(-.03, .03), (j - .5) * .46 + R.uniform(-.03, .03), 0)
            if stage == 1: tuft(p, .30, 11, ("#a6d84e", "#6ba62c"), .5, .016)
            if stage == 2: tuft(p, .62, 24, ("#7cc043", "#3e8424"), .5, .02)
            if stage == 5: tuft(p, .16, 11, ("#d9b45c", "#a17a30"), .35, .018)
            if stage in (3, 4):
                tuft(p, .64, 18, ("#93c343", "#4f8a26") if stage == 3 else ("#e6b640", "#b27a1f"), .55, .02)
                for _ in range(4):
                    a = R.uniform(0, math.tau); r = R.uniform(.05, .15); x, y = p[0] + r * math.cos(a), p[1] + r * math.sin(a); z = R.uniform(.55, .68)
                    for k in range(5): ball((x + k * .016 * math.cos(a), y + k * .016 * math.sin(a), z - .028 * k - .006 * k * k), .021, mat("#cfd36a", "#a3a83e", edge=0) if stage == 3 else mat("#ffd45a", "#e0a02c", edge=0), (1, 1, 1.3))
    for o in bpy.data.objects: o["soft"] = 1
    shoot(OUT("rice%d" % stage), 1, 1, 30, res=4, line=.4)


def _field(wet):
    """The paddy's ground: mud or shallow water inside a low earth bank with grass."""
    n, a = 110, 2.46; vs, fs, tone = [], [], []
    def high(x, y):
        e = a - max(abs(x), abs(y)) + .05 * noise.noise(Vector((x * 1.6, y * 1.6, 5)))  # distance from the edge
        t = max(0, 1 - abs(e - .15) / .17); return .15 * t * t * (3 - 2 * t) + .02 * noise.noise(Vector((x * 5, y * 5, 2))) + (.0 if e > .3 else .01)
    for i in range(n + 1):
        for j in range(n + 1): x, y = -a + 2 * a * i / n, -a + 2 * a * j / n; vs.append(P((x, y, high(x, y))))
    fs = [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(n) for j in range(n)]
    obj(vs, fs, mat("#a77a4c", "#7c5531", scale=.9, spot="#8c9a45", spots=.36, edge=0, vary=0), True)["soft"] = 1
    if wet: b = a - .33; o = obj([P(q) for q in ((-b, -b, .022), (b, -b, .022), (b, b, .022), (-b, b, .022))], [(0, 1, 2, 3)], mat("#7f9a86", "#5f7f74", rough=.12, edge=0, vary=0, scale=.5)); o["soft"] = 1
    for i in range(150):
        t = R.uniform(-a, a); q = a - R.uniform(.02, .3); p = [(t, q), (t, -q), (q, t), (-q, t)][i % 4]
        tuft((p[0], p[1], .08), R.uniform(.09, .2), 12)
    for i in range(16): t = R.uniform(-a, a); ball((t, a - .12, .15) if i % 2 else (a - .12, t, .15), R.uniform(.02, .04), stone(), (1.2, 1, .6), .4)
    shoot(OUT("field%d" % wet), 5, 5, 78, res=2, line=.35)


def field0(): _field(0)
def field1(): _field(1)
def rice1(): _rice(1)
def rice2(): _rice(2)
def rice3(): _rice(3)
def rice4(): _rice(4)
def rice5(): _rice(5)


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    OUT = lambda n: os.path.join(out, n + ".png")
    for name in sys.argv[2:]:
        reset(); globals()[name]()

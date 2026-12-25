"""Inside the cave: python tools/art/cave.py OUTDIR [name ...]. packfinds.py packs them."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import finds as F

# name: footprint in tiles, height in game pixels
items = {"wall0": (2, 2, 150), "wall1": (2, 2, 150), "wall2": (2, 2, 150), "rim0": (1.6, 1.6, 40), "rim1": (1.6, 1.6, 40), "crag0": (1, 1, 48), "crag1": (1, 1, 48), "ore": (1, 1, 48), "bits": (1, 1, 20),
         "ladder": (1.2, 1.2, 160), "hole": (1.5, 1.5, 50), "spire": (1, 1, 84), "crys0": (1.1, 1.1, 60), "crys1": (1.1, 1.1, 60), "crys2": (1.1, 1.1, 60), "lantern": (.7, .7, 66), "spring": (3, 3, 30), "chest": (1.1, .9, 44), "chest1": (1.1, .9, 60),
         "bat0": (1, 1, 50), "bat1": (1, 1, 50), "spike": (.7, .7, 74), "shroom": (.9, .9, 34), "pots": (1.2, 1, 44)}
rock = lambda: mat("#a89a8a", "#6f6459", scale=.55, spot="#8d8276", spots=.4, vary=.16)
dark = lambda: mat("#8a7d70", "#564c44", scale=.55, vary=.16)
OUT = lambda n: os.path.join(sys.argv[1], n + ".png")
def shot(n): w, d, t = items[n]; shoot(OUT(n), w, d, t, samples=40)


def wall(seed, n):
    R.seed(seed)
    for lv, (r, z) in enumerate(((.86, .25), (.8, .85), (.66, 1.5), (.5, 2.1), (.34, 2.6))):
        for i in range(7 - lv): a = R.uniform(0, 6.28); ball((r * .62 * math.cos(a), r * .62 * math.sin(a), z + R.uniform(-.15, .15)), R.uniform(.42, .6) * (1 - lv * .09), rock() if (i + lv) % 3 else dark(), (1, 1, 1.15), .75)
    for i in range(7): a = R.uniform(-.4, 2); ball((.92 * math.cos(a), .92 * math.sin(a), .08), R.uniform(.1, .22), rock(), (1, 1, .8), .6)
    shot(n)
def wall0(): wall(3, "wall0")
def wall1(): wall(8, "wall1")
def wall2(): wall(15, "wall2")
def rim(seed, n):
    R.seed(seed)
    for i in range(11): ball((R.uniform(-.6, .6), R.uniform(-.6, .6), .12), R.uniform(.2, .4), rock() if i % 3 else dark(), (1, 1, .8), .7)
    shot(n)
def rim0(): rim(2, "rim0")
def rim1(): rim(9, "rim1")
def crag(seed, n, nug=None):
    R.seed(seed); ball((0, 0, .3), .42, mat("#b0a497", "#776c61", scale=.7, vary=.05), (1.05, 1, .85), .8)
    for i in range(4): a = R.uniform(0, 6.28); ball((.34 * math.cos(a), .34 * math.sin(a), .14), R.uniform(.12, .22), mat("#a3978a", "#6d6359", scale=.7), (1, 1, .85), .7)
    if nug:
        for i in range(15): a = R.uniform(-.9, 2.5); e = R.uniform(.1, 1.3); ball((.4 * math.cos(a) * math.cos(e), .4 * math.sin(a) * math.cos(e), .3 + .34 * math.sin(e)), R.uniform(.04, .085), mat(*nug, rough=.15, glow=.35, edge=.6), (1, 1, .9), .4)
    shot(n)
def crag0(): crag(4, "crag0")
def crag1(): crag(12, "crag1")
def ore(): crag(6, "ore", ("#ffe9a0", "#e0a030"))
def bits():
    for i in range(8): ball((R.uniform(-.35, .35), R.uniform(-.35, .35), .05), R.uniform(.05, .11), rock(), (1, 1, .7), .6)
    shot("bits")
def rungs(x0, y0, z0, x1, y1, z1, n, m):
    for s in (-.2, .2): tube((x0 + s, y0 - s, z0), (x1 + s, y1 - s, z1), .045, m, None, 12)
    for i in range(1, n): t = i / n; x, y, z = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t; tube((x - .22, y + .22, z), (x + .22, y - .22, z), .034, m, None, 10)
def ladder(): rungs(.1, .1, 0, -.35, -.35, 3.6, 11, bamboo); [ball((x, y, .06), .13, rock(), (1, 1, .7), .5) for x, y in ((-.2, .5), (.5, -.2), (.45, .4))]; shot("ladder")
def hole():
    lathe((0, 0, 0), [(.56, .035), (.5, .03), (0, .03)], mat("#17120f", edge=0, vary=0), 40)
    for i in range(16): a = i * math.tau / 16; ball((.62 * math.cos(a), .62 * math.sin(a), .06), R.uniform(.11, .17), rock(), (1, 1, .75), .6)
    rungs(.1, .1, .02, -.14, -.14, .9, 4, bamboo); shot("hole")
def spire():
    m = mat("#c9b69c", "#8d7a66", scale=.6, vary=.08)
    for x, y, h, r in ((0, 0, 1.45, .3), (.3, .1, .8, .2), (-.18, .28, .6, .17), (.12, .34, .35, .13)):
        lathe((x, y, 0), [(r * (1 - t) ** .8 * (1 + .1 * math.sin(t * 22)) + .012, h * t) for t in [i / 16 for i in range(17)]], m, 18)
    shot("spire")
def crys(n, c, d): F.cluster(c, d, True, 1, .5); shot(n)
def crys0(): crys("crys0", "#8fe0ff", "#3a8fd0")
def crys1(): crys("crys1", "#d09aff", "#7a3ac0")
def crys2(): crys("crys2", "#ffe08a", "#e09a2c")
def lantern():
    tube((0, 0, 0), (0, 0, 1.0), .045, wood, None, 12); beam((0, 0, .98), (.34, 0, 1.02), .05, .05, wood); [ball((x, y, .05), .12, rock(), (1, 1, .8), .5) for x, y in ((.1, .1), (-.1, .08), (.02, -.12))]
    lathe((.3, 0, .55), [(0, 0), (.13, 0), (.13, .04), (.1, .05)], iron()); lathe((.3, 0, .6), [(.1, 0), (.13, .1), (.1, .24)], mat("#fff0b0", "#ffc04a", glow=2.4, edge=0, vary=0), 20); lathe((.3, 0, .83), [(.13, 0), (.05, .1), (0, .12)], iron()); tube((.3, 0, .94), (.3, 0, 1.0), .015, iron(), None, 8); shot("lantern")
def spring():
    lathe((0, 0, 0), [(1.15, .06), (0, .065)], mat("#6fd8ea", "#2f9fc4", rough=.05, scale=.5, edge=0, vary=0, glow=.25), 48)
    for i in range(30): a = i * math.tau / 30; ball((1.2 * math.cos(a), 1.2 * math.sin(a), .08), R.uniform(.13, .22), rock() if i % 3 else dark(), (1, 1, .75), .6)
    for i in range(6): a = R.uniform(0, 6.28); tuft((1.3 * math.cos(a), 1.3 * math.sin(a), 0), .22, 14, ("#7fd0a0", "#3a8a6a"))
    shot("spring")
def chestbox(open_):
    n = len(bpy.data.objects); box(-.42, .42, -.26, .26, 0, .4, wood, .03)
    for x in (-.36, 0, .36): box(x - .045, x + .045, -.275, .275, 0, .41, gold_(), .01)
    if open_: lathe((0, 0, .36), [(.3, 0), (0, .02)], mat("#ffe27a", "#ffb52c", glow=2, edge=0, vary=0), 20)
    k = len(bpy.data.objects)
    for i in range(9):
        a, b = math.pi * i / 9, math.pi * (i + 1) / 9; beam((-.42, .26 * math.cos((a + b) / 2), .4 + .2 * math.sin((a + b) / 2)), (.42, .26 * math.cos((a + b) / 2), .4 + .2 * math.sin((a + b) / 2)), .1, .05, wood, up=(0, math.cos((a + b) / 2), math.sin((a + b) / 2)))
        for x in (-.36, 0, .36): beam((x - .045, .28 * math.cos((a + b) / 2), .4 + .22 * math.sin((a + b) / 2)), (x + .045, .28 * math.cos((a + b) / 2), .4 + .22 * math.sin((a + b) / 2)), .1, .04, gold_(), up=(0, math.cos((a + b) / 2), math.sin((a + b) / 2)))
    if open_: tilt(sorted(bpy.data.objects, key=lambda o: o.name)[k:], (0, -.26, .4), (1, 0, 0), -68)
    else: box(-.07, .07, .26, .31, .3, .47, gold_(), .01)
gold_ = lambda g=0: mat("#f0bf4a", "#b07f1e", rough=.3, metal=.3)
def chest(): chestbox(0); shot("chest")
def chest1(): chestbox(1); shot("chest1")
def bat(up, n):
    m = mat("#7a5a6a", "#4a3444", vary=0, rough=.6); w = mat("#a06a7a", "#6a4050", vary=0, rough=.6); ball((0, 0, .9), .2, m, (1, 1, 1.15)); ball((.08, .08, 1.14), .16, m)
    for s in (1, -1):
        q = (s * .7071, -s * .7071); a = lambda k, z: P((q[0] * k, q[1] * k, .9 + z))
        pts = [(.1, .1), (.45, .42 * up), (1.0, .3 * up), (.86, -.08 + .1 * up), (.66, .02 + .1 * up), (.5, -.16 + .06 * up), (.34, -.04), (.14, -.14)]
        vs = [a(*p) for p in pts]; o = obj(vs, [tuple(range(len(pts)))], w); o.modifiers.new("s", "SOLIDIFY").thickness = .03
        ball((.08 + q[0] * .11, .08 + q[1] * .11, 1.32), .075, m, (.8, .8, 1.6)); ball((.19 + q[0] * .07, .19 + q[1] * .07, 1.18), .038, mat("#fff2a0", glow=1.5, edge=0, vary=0))
    shot(n)
def bat0(): bat(1, "bat0")
def bat1(): bat(-1.1, "bat1")
def spike(): lathe((0, 0, 0), [(.01, 0), (.09, .35), (.16, .8), (.26, 1.3), (.3, 1.5), (0, 1.55)], mat("#c9b69c", "#8d7a66", scale=.6), 14); shot("spike")
def shroom():
    for x, y, h, r in ((0, 0, .38, .2), (.24, .1, .24, .14), (-.18, .2, .2, .12), (.08, .3, .14, .09)): tube((x, y, 0), (x, y, h), r * .28, mat("#e8f0e0", "#b8ccc0", edge=0), r * .2, 10); lathe((x, y, h - .03), [(r, 0), (r * .85, r * .5), (r * .4, r * .8), (0, r * .85)], mat("#7af0d0", "#2fb0a0", glow=1.1, edge=.2, vary=.1), 20)
    shot("shroom")
def pots():
    m = lambda: mat("#c98a5a", "#8f5630", vary=.12, spot="#a8432a", spots=.36)
    lathe((-.2, 0, 0), [(0, 0), (.16, .02), (.3, .28), (.26, .5), (.15, .6), (.19, .7), (.15, .69), (.11, .58)], m(), 26); lathe((.3, .12, 0), [(0, 0), (.12, .02), (.2, .18), (.16, .34), (.1, .38), (.13, .44)], m(), 26)
    for i in range(6): ball((R.uniform(-.3, .5), R.uniform(.2, .45), .03), .05, m(), (1.3, 1, .4), .5)
    shot("pots")


if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for name in sys.argv[2:] or list(items):
        reset()
        globals()[name]()

"""Furniture and shells of the six village rooms: python rooms.py OUTDIR name...

A prop is modelled centred on its tiles, w along x and d along y; heights follow p.h in
docs/js/villagerooms.js. Shelves are built facing +y and turned for the left wall.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

H = lambda px: px / UP
flat = lambda a, b=None: mat(a, b or a, edge=.2, vary=.12)
paint = lambda a, b: (lambda g=0: mat(a, b, g, edge=.6, vary=.08))
teak = lambda g=0: mat("#8f5530", "#613318", g)
glass = lambda c: mat(c, c, rough=.25, edge=.2, vary=.1)
gold = lambda: mat("#e6b545", "#b37f22", rough=.35, metal=.3)
cream = lambda: flat("#f3e6c8", "#d9c59c")
BOOKS = ["#a43b2f", "#2f6a5c", "#cf9638", "#3f5688", "#82496f", "#dcc798", "#56743a", "#7a3b24"]


def everything(): return list(bpy.data.objects)
def turned(): tilt(everything(), (0, 0, 0), (0, 0, 1), 90)


def case(w, h, m, rows, fill, dep=.74, back=None, feet=.1):
    """Open shelves standing against the back wall."""
    a, y0, y1 = w / 2 - .04, -.46, -.46 + dep
    box(-a, a, y0, y0 + .04, feet, h - .04, back or deep, .005)
    n = max(1, round(w / 1.7))
    for i in range(n + 1):
        x = -a + 2 * a * i / n; box(x - .035, x + .035, y0, y1, 0, h - .05, m)
    box(-a - .08, a + .08, y0 - .02, y1 + .06, h - .07, h, m); box(-a - .04, a + .04, y0, y1 + .025, h - .13, h - .07, m, .01)
    box(-a, a, y0, y1 + .02, 0, feet + .04, m)
    step = (h - .1 - feet) / rows
    for r in range(rows):
        z = feet + .04 + r * step
        if r: box(-a + .03, a - .03, y0, y1 - .02, z - .045, z, m, .008)
        for i in range(n):
            fill(-a + 2 * a * i / n + .06, -a + 2 * a * (i + 1) / n - .06, y1, z, step - .09, r)


def books(x0, x1, y, z, h, r):
    x = x0
    while x < x1 - .05:
        if R.random() < .07: x += R.uniform(.08, .2); continue
        t = R.uniform(.045, .085); k = h * R.uniform(.62, .92); c = R.choice(BOOKS)
        o = box(x, x + t - .006, y - .34, y - R.uniform(.05, .1), z, z + k, flat(c), .008)
        if R.random() < .4: box(x + .004, x + t - .01, y - .075, y - .045, z + k * .7, z + k * .78, gold(), .002)
        x += t
    if R.random() < .5: box(x1 - .36, x1 - .1, y - .3, y - .06, z, z + .05, flat(R.choice(BOOKS)), .01)


def jar(x, y, z, r, h, c):
    lathe((x, y, z), [(0, 0), (r * .8, 0), (r, h * .12), (r, h * .68), (r * .72, h * .82), (r * .72, h * .86)], glass(c), 20)
    lathe((x, y, z + h * .84), [(r * .8, 0), (r * .8, h * .12), (r * .3, h * .16), (0, h * .16)], pale(2), 20)
    box(x - r * .5, x + r * .5, y + r * .82, y + r * 1.02, z + h * .25, z + h * .52, cream(), .004)


def row(fn, pitch):
    def fill(x0, x1, y, z, h, r):
        n = max(1, int((x1 - x0) / pitch)); q = (x1 - x0) / n
        for i in range(n): fn(x0 + q * (i + .5), y - .24, z, q, h, r, i)
    return fill


def counter(w, h, m, top=None, panel=None, dep=.8):
    a, b = w / 2 - .05, dep / 2
    box(-a, a, -b, b, .06, h - .06, m, .02); box(-a + .04, a - .04, -b + .04, b - .05, 0, .08, deep)
    n = round(w * 1.4)
    for i in range(n):
        x0 = -a + 2 * a * i / n + .06; x1 = -a + 2 * a * (i + 1) / n - .06
        box(x0, x1, b, b + .022, .16, h - .16, panel or m, .01)
    for z in (.1, h - .1): box(-a - .01, a + .01, b - .01, b + .035, z - .04, z + .03, m, .008)
    box(a, a + .022, -b + .1, b - .1, .16, h - .16, panel or m, .01)
    box(-a - .07, a + .07, -b - .06, b + .09, h - .06, h, top or teak, .015)


def table(w, d, h, m, leg=.05):
    a, b = w / 2 - .06, d / 2 - .08
    for x in (-a + .08, a - .08):
        for y in (-b + .08, b - .08): box(x - leg, x + leg, y - leg, y + leg, 0, h - .05, m)
    for y in (-b + .08, b - .08): box(-a + .1, a - .1, y - .025, y + .025, h - .17, h - .05, m)
    for x in (-a + .08, a - .08): box(x - .025, x + .025, -b + .1, b - .1, h - .17, h - .05, m)
    n = max(2, round(2 * b / .2)) if w >= d else max(2, round(2 * a / .2))
    for i in range(n):
        if w >= d: box(-a, a, -b + 2 * b * i / n, -b + 2 * b * (i + 1) / n - .006, h - .05, h, m, .01)
        else: box(-a + 2 * a * i / n, -a + 2 * a * (i + 1) / n - .006, -b, b, h - .05, h, m, .01)


def cup(x, y, z, c="#f4efe2", r=.06): lathe((x, y, z), [(0, 0), (r * .6, 0), (r, r * 1.3), (r * .85, r * 1.3), (0, r * .9)], glass(c), 18)
def dish(x, y, z, r, m): lathe((x, y, z), [(0, .0), (r * .6, 0), (r, .035), (r * .95, .045), (r * .6, .02), (0, .02)], m, 28)
def pot(x, y, z, r, c="#4f8078"):
    lathe((x, y, z), [(0, 0), (r * .6, 0), (r, r * .6), (r * .85, r * 1.15), (r * .4, r * 1.35), (0, r * 1.38)], glass(c), 24); ball((x, y, z + r * 1.45), r * .16, glass(c)); tube((x + r * .8, y, z + r * .5), (x + r * 1.6, y, z + r * 1.15), r * .16, glass(c), r * .1)


# --- Bakery ---
def sweets():
    counter(5, H(25), paint("#a8623a", "#7c4022"), teak, paint("#c98a56", "#a4673a")); z = H(25)
    cols = [("#f2c02f", "#d99a1c"), ("#7fb850", "#558c30"), ("#e795ad", "#c96b88"), ("#f6ecd8", "#dccaa4"), ("#a883c0", "#7d5a98")]
    for i in range(5):
        x = -2 + i; dish(x, .02, z, .36, mat("#c99a55", "#98682c", scale=3)); lathe((x, .02, z + .03), [(0, 0), (.3, 0), (.31, .012), (0, .014)], flat("#4b8a45", "#326a30"), 9)
        for k in range(9):
            a = k * 2.4; q = .085 * math.sqrt(k); c = flat(*cols[i]); p = (x + q * math.cos(a), .02 + q * math.sin(a), z + .085)
            if i in (1, 3): box(p[0] - .055, p[0] + .055, p[1] - .045, p[1] + .045, z + .045, z + .12, c, .012)
            else: ball(p, .062, c, (1, 1, .75))
    for x in (-1.5, 1.5): box(x - .1, x + .1, .3, .33, z, z + .13, cream(), .008)


def jars():
    cols = ["#f0c860", "#e9d2d0", "#a4c070", "#dd8aa2", "#e8a25a", "#b98a5c"]
    case(5, H(58), teak, 3, row(lambda x, y, z, q, h, r, i: jar(x, y + R.uniform(-.03, .03), z, q * .36, h * R.uniform(.68, .86), R.choice(cols)), .29))
    for x in (-1.8, .1, 1.7): lathe((x, -.15, H(58)), [(0, 0), (.17, 0), (.22, .1), (.2, .1), (0, .05)], mat("#cfa05c", "#9a6c30", scale=4), 24)


def stove():
    brick = lambda g=0: mat("#a3583c", "#74382a", g, scale=1.2)
    box(-.44, .4, -.95, .95, 0, H(22), brick, .04); box(-.47, .44, -.98, .98, H(22), H(25), mat("#b9a78c", "#8f7d64"), .02)
    for y in (-.46, .46):
        box(.39, .43, y - .19, y + .19, .1, .5, iron(), .02); box(.425, .44, y - .13, y + .13, .12, .28, mat("#ff9a30", "#ffd050", edge=0, glow=1.6), .02)
        for k in (-.1, .06): tube((.36, y + k, .08), (.62, y + k * 1.6, .05), .035, wood)
    z = H(25)
    lathe((0, -.46, z), [(.2, 0), (.34, .1), (.36, .2), (.3, .2), (0, .16)], steel())
    for k in range(2): lathe((0, -.46, z + .18 + k * .17), [(.3, 0), (.3, .15), (.27, .15), (.27, .02)], mat("#d8ad66", "#a87734", scale=3), 32); lathe((0, -.46, z + .27 + k * .17), [(.305, 0), (.315, .02), (.305, .04)], bamboo(), 32)
    lathe((0, -.46, z + .51), [(.31, 0), (.3, .05), (.1, .13), (0, .13)], mat("#d8ad66", "#a87734", scale=3), 32); ball((0, -.46, z + .67), .035, deep())
    lathe((0, .46, z), [(.12, 0), (.33, .12), (.36, .2), (.33, .2), (.1, .06), (0, .06)], iron()); lathe((0, .46, z + .13), [(0, 0), (.29, 0)], flat("#d6a04a", "#b87a2c"), 28)
    tube((.12, .55, z + .15), (.5, .85, z + .42), .018, wood)


def leaves():
    table(1, 2, H(22), wood); z = H(22)
    for k in range(5):
        o = plate_leaf((-.05 + k * .012, -.45 + k * .02, z + .012 + k * .014), .75, .34, R.uniform(-12, 12))
    for x, y in ((-.18, .3), (.05, .36), (.22, .28), (-.06, .56), (.16, .6), (-.22, .72)):
        lathe((x, y, z), [(.09, 0), (.055, .09), (0, .17)], flat("#5e9a46", "#3b7030"), 4)
        tube((x, y, z + .13), (x, y, z + .2), .006, pale)
    dish(.2, .02, z, .15, flat("#f4efe2")); ball((.2, .02, z + .05), .1, flat("#fbf5e4", "#e6d9b8"), (1, 1, .5), .15)


def plate_leaf(p, L, w, turn):
    vs, fs = [], []; n = 14
    for i in range(n + 1):
        t = i / n; q = w / 2 * math.sin(math.pi * min(1, t * .94 + .03)) ** .5
        for s in (-1, 0, 1): vs.append(P((p[0] + s * q, p[1] + (t - .5) * L, p[2] + (.02 if s else 0) + .015 * math.sin(t * 9))))
    for i in range(n): fs += [(i * 3, i * 3 + 1, i * 3 + 4, i * 3 + 3), (i * 3 + 1, i * 3 + 2, i * 3 + 5, i * 3 + 4)]
    o = obj(vs, fs, flat("#5f9f48", "#3d7a34"), fix=False); tilt([o], p, (0, 0, 1), turn); return o


def tea():
    h = H(18); lathe((0, 0, 0), [(.26, 0), (.24, .05), (.08, .09), (.07, h - .09), (.16, h - .05)], teak(2)); lathe((0, 0, h - .05), [(0, 0), (.43, 0), (.46, .025), (.43, .05), (0, .05)], pale(), 40)
    lathe((0, 0, h), [(0, 0), (.27, 0), (.28, .008), (0, .01)], flat("#c9584a", "#a43f34"), 24); pot(-.1, -.06, h + .01, .11); cup(.17, .1, h + .01); cup(-.04, .22, h + .01)


# --- Library ---
def books_back(): case(7, H(72), teak, 4, books); trinkets(7, H(72))
def books_left(): case(4, H(72), teak, 4, books); trinkets(4, H(72)); turned()
def trinkets(w, h):
    for i in range(round(w * .7)):
        x = -w / 2 + .5 + i * 1.35 + R.uniform(-.1, .1)
        if i % 3 == 0:
            for k in range(3): box(x - .18 + k * .012, x + .16 + k * .01, -.32, -.02, h + k * .06, h + k * .06 + .055, flat(R.choice(BOOKS)), .01)
        elif i % 3 == 1: potted(x, -.15, h, .11)
        else: lathe((x, -.15, h), [(0, 0), (.08, 0), (.12, .12), (.06, .24), (.08, .28), (.05, .28)], glass("#5b87a0"), 20)


def potted(x, y, z, r, m=None, leaf=("#6fa34a", "#3f7430")):
    lathe((x, y, z), [(0, 0), (r * .7, 0), (r, r * 1.3), (r * 1.1, r * 1.3), (r * 1.1, r * 1.5), (r * .9, r * 1.5), (0, r * 1.3)], m or clay(), 24)
    tuft((x, y, z + r * 1.3), r * 3, 16, leaf, 1.0, r * .28)


def reading():
    table(2, 1, H(20), wood); z = H(20)
    for x, s in ((-.35, -1), (-.35, 1)): o = box(x + (.01 if s > 0 else -.3), x + (.3 if s > 0 else -.01), -.16, .22, z + .01, z + .035, flat("#fbf4dd", "#eadfbd"), .006); tilt([o], (x, 0, z + .01), (0, 1, 0), 7 * s)
    for k in range(4):
        for s in (-1, 1): box(-.35 + s * .16 - .1, -.35 + s * .16 + .1, -.1 + k * .07, -.09 + k * .07, z + .05, z + .056, flat("#8a7458"), .001)
    for k in range(4): box(.32 + k * .015, .68 - k * .01, -.2, .1, z + k * .06, z + k * .06 + .055, flat(BOOKS[k * 2 % 8]), .01)
    lamp(.55, .25, z); 
    for x in (-.4, .45): stool(x, .5)


def stool(x, y): lathe((x, y, .28), [(0, 0), (.15, 0), (.16, .04), (0, .05)], pale(), 24); [tube((x + a * .11, y + b * .11, 0), (x + a * .07, y + b * .07, .29), .02, wood) for a in (-1, 1) for b in (-1, 1)]
def lamp(x, y, z): lathe((x, y, z), [(0, 0), (.08, 0), (.07, .03), (.015, .04), (.015, .2)], gold(), 20); lathe((x, y, z + .18), [(.13, 0), (.07, .13), (0, .13)], mat("#3d7a5e", "#2a5a44", glow=.12), 24)


def register():
    counter(1, H(24), paint("#94603a", "#6b3f22"), teak); z = H(24)
    box(-.28, .1, -.2, .2, z, z + .05, flat("#a63f34", "#7c2a22"), .012); box(-.26, .09, -.18, .185, z + .045, z + .06, cream(), .004); tube((.02, -.1, z + .075), (.12, .16, z + .075), .012, gold()); lathe((.27, .05, z), [(0, 0), (.075, 0), (.075, .13), (.06, .13), (0, .03)], glass("#4d7f8c")); 
    for k in range(3): tube((.27, .05, z + .03), (.25 + k * .03, .03 + k * .02, z + .27), .01, flat(BOOKS[k]))


def globe():
    h = H(14); lathe((0, 0, 0), [(0, 0), (.34, 0), (.3, .06), (.07, .12), (.06, h - .04), (.2, h), (0, h)], teak(2)); z = h + .36
    ball((0, 0, z), .3, mat("#5d9fbe", "#3f7d9f", rough=.4, spot="#8aa85a", spots=.45, edge=0)); 
    n = 26
    for i in range(n):
        a, b = [(-.35 + math.tau * .56 * (i + k) / n) for k in (0, 1)]; tube((.35 * math.cos(a + 1.9), 0, z + .35 * math.sin(a + 1.9)), (.35 * math.cos(b + 1.9), 0, z + .35 * math.sin(b + 1.9)), .02, gold())
    tube((.1, .26, z + .12), (.13, .36, z + .16), .008, steel()); ball((.13, .36, z + .17), .03, flat("#d2402f"))


# --- Clinic ---
white = paint("#eef0e4", "#cdd4c6"); mint = paint("#8dbfae", "#669a89")
def desk_doctor():
    counter(2, H(23), white, pale, mint); z = H(23)
    for k in range(4): box(-.8 + k * .02, -.42 + k * .015, -.2, .12, z + k * .045, z + k * .045 + .04, flat(["#c9584a", "#d9a03a", "#5b87a0", "#6a9a58"][k]), .006)
    box(-.2, .14, -.12, .24, z, z + .012, cream(), .003); tube((.0, .0, z + .03), (.12, .16, z + .03), .01, flat("#2f5a8a"))
    pts = [(.45 + .13 * math.cos(t), .06 + .1 * math.sin(t), z + .02) for t in [i * .5 for i in range(12)]]
    for a, b in zip(pts, pts[1:]): tube(a, b, .016, flat("#35524c"))
    ball((.62, .2, z + .03), .045, steel(), (1, 1, .5)); lathe((.78, -.15, z), [(0, 0), (.07, 0), (.08, .16), (.065, .16), (0, .05)], glass("#dfe8e2")); potted(.35, -.2, z, .07)


def medicine():
    c = ["#5fa595", "#e9dfbe", "#c9794e", "#7597bf", "#a8633a"]
    def bottle(x, y, z, q, h, r, i):
        k = R.choice(c); t = q * .34; hh = h * R.uniform(.55, .85)
        if R.random() < .25: box(x - t, x + t, y - .08, y + .1, z, z + hh * .7, white, .01); box(x - t * .5, x + t * .5, y + .1, y + .108, z + hh * .25, z + hh * .38, flat("#c7483c"), .001); box(x - t * .18, x + t * .18, y + .1, y + .109, z + hh * .14, z + hh * .5, flat("#c7483c"), .001)
        else: lathe((x, y, z), [(0, 0), (t, 0), (t, hh * .65), (t * .45, hh * .8), (t * .45, hh)], glass(k), 18); lathe((x, y, z + hh * .95), [(t * .55, 0), (t * .55, hh * .13), (0, hh * .13)], white(), 16); box(x - t * .7, x + t * .7, y + t * .8, y + t * 1.03, z + hh * .2, z + hh * .5, cream(), .002)
    case(3, H(60), white, 3, row(bottle, .2), back=mint)


def bed(bear=False):
    h = H(15)
    for x in (-.92, .92): 
        for y in (-.36, .36): tube((x, y, 0), (x, y, h + (.36 if x < 0 else .18)), .03, white())
        for z in (h + .02, h + (.32 if x < 0 else .15)): tube((x, -.36, z), (x, .36, z), .024, white())
    box(-.92, .92, -.4, .4, h - .2, h - .1, white, .02); pillow((0, 0, h), .9, .4, .1, flat("#f7f5ea", "#dfe0d2"), .25, .01)
    pillow((-.66, 0, h + .11), .2, .29, .08, flat("#fdfcf4", "#e3e4da"), .5); pillow((.32, 0, h + .045), .6, .42, .085, mat("#8cc0b0", "#689f8f", edge=0, vary=0), .22, .02)
    box(-.26, -.1, -.405, .405, h + .09, h + .135, flat("#f3f1e4"), .02)
    if bear:
        f = mat("#b57a42", "#8a5628", scale=3, edge=0); z = h + .13; x = .1
        ball((x, .05, z + .14), .13, f, (1, 1, 1.1)); ball((x, .07, z + .33), .11, f)
        for s in (-1, 1): ball((x + s * .085, .05, z + .43), .042, f); ball((x + s * .13, .12, z + .15), .05, f, (1, 1, 1.5)); ball((x + s * .08, .2, z + .05), .06, f, (1, 1.4, 1)); ball((x + s * .04, .175, z + .355), .014, flat("#1c1614"))
        ball((x, .175, z + .3), .045, flat("#e6c190")); ball((x, .22, z + .315), .014, flat("#1c1614"))
def bed1(): bed()
def bed2(): bed(True)


def herbs():
    table(1, 2, H(20), wood); z = H(20)
    lathe((0, -.42, z), [(0, 0), (.2, 0), (.26, .12), (.26, .42), (.22, .46), (0, .46)], glass("#a8c46a"), 30); lathe((0, -.42, z + .45), [(.25, 0), (.24, .05), (0, .08)], pale(), 30); tube((.24, -.42, z + .1), (.36, -.42, z + .1), .025, gold()); 
    dish(.05, .3, z, .26, mat("#c99a55", "#98682c", scale=3)); [cup(.05 + .13 * math.cos(a), .3 + .13 * math.sin(a), z + .03, "#dfeed0") for a in (.5, 2.6, 4.7)]
    tuft((-.15, .72, z), .3, 30, ("#7fb84a", "#4a8430"), .8, .03); tuft((.14, .74, z), .24, 24, ("#a9c95a", "#6e9434"), .9, .03)


# --- Bank ---
green = paint("#3a6b57", "#264c3d")
def bankdesk():
    counter(5, H(29), green, teak, paint("#4d846c", "#356552")); z = H(29); a = 2.4
    for x in (-a, -.8, .8, a): box(x - .035, x + .035, -.03, .03, z, z + .62, teak)
    box(-a - .05, a + .05, -.05, .05, z + .6, z + .68, teak)
    for c in (-1.6, 0, 1.6):
        for k in range(9):
            x = c - .68 + k * .17
            if c == 0 and 2 < k < 6: tube((x, 0, z + .33), (x, 0, z + .6), .012, gold())
            else: tube((x, 0, z), (x, 0, z + .6), .012, gold())
    for x, n in ((-1.75, 5), (-1.55, 3), (1.5, 4)):
        for k in range(n): lathe((x, .28, z + k * .028), [(0, 0), (.075, 0), (.075, .024), (0, .024)], gold(), 20)
    box(-.22, .2, .16, .4, z, z + .014, cream(), .003); box(1.72, 2.0, .14, .4, z, z + .06, flat("#a63f34", "#7c2a22"), .01); lathe((.5, .28, z), [(.09, 0), (.08, .05), (.02, .08), (0, .11)], gold(), 20)


def safe():
    m = lambda g=0: mat("#6f7f84", "#4f5d62", rough=.45, metal=.2, edge=.6); h = H(44)
    box(-.85, .85, -.44, .34, .08, h, m, .05); [box(x - .1, x + .1, -.35, .28, 0, .1, iron) for x in (-.65, .65)]
    box(-.74, .74, .33, .38, .18, h - .1, m, .03); box(-.64, .64, .375, .395, .28, h - .2, mat("#85959a", "#64747a", rough=.4, metal=.2), .02)
    put = lambda o: tilt([o], (.0, .42, .84), (1, 0, 0), -90)
    q = lathe((.12, .42, .84), [(0, 0), (.17, 0), (.17, .03), (.06, .05), (0, .07)], gold(), 28); put_round(q, (.12, .42, .84))
    for k in range(4): t = k * math.pi / 2 + .5; tube((.12, .47, .84), (.12 + .24 * math.cos(t), .47, .84 + .24 * math.sin(t)), .02, gold()); ball((.12 + .24 * math.cos(t), .47, .84 + .24 * math.sin(t)), .035, gold())
    q = lathe((-.38, .4, .95), [(0, 0), (.09, 0), (.08, .03), (0, .04)], iron(), 24); put_round(q, (-.38, .4, .95))
    for z in (.45, 1.15): box(-.8, -.68, .36, .42, z, z + .16, gold(), .01)
    potted(.5, -.1, h, .12); box(-.6, -.15, -.25, .1, h, h + .12, flat("#8a6a42", "#654a2a"), .01)


def put_round(o, p):
    """Turns a lathe that stands up so that it faces +y."""
    o.matrix_world = Matrix.Translation(P(p)) @ Matrix.Rotation(math.pi / 2, 4, "Y")


def files():
    h = H(58); w = 3
    box(-1.44, 1.44, -.46, .26, 0, h, teak, .02); box(-1.5, 1.5, -.48, .32, h - .06, h, teak, .015)
    for i in range(6):
        for r in range(4):
            x0 = -1.4 + i * .467; z0 = .1 + r * (h - .2) / 4
            box(x0 + .02, x0 + .447, .25, .29, z0 + .02, z0 + (h - .2) / 4 - .02, paint("#a5703f", "#7d4e28"), .015)
            box(x0 + .14, x0 + .33, .288, .3, z0 + .24, z0 + .34, cream(), .003); tube((x0 + .17, .32, z0 + .13), (x0 + .3, .32, z0 + .13), .014, gold())
    for k in range(4): box(-1.1 + k * .01, -.7, -.3, .05, h + k * .05, h + k * .05 + .045, flat(BOOKS[k + 1]), .008)
    box(.4, .95, -.32, .08, h, h + .26, mat("#b98a55", "#8a6032", scale=2), .015)


def bench():
    h = H(13); box(-.36, .36, -.94, .94, h - .16, h - .08, teak); [box(x - .04, x + .04, y - .04, y + .04, 0, h - .1, teak) for x in (-.3, .3) for y in (-.85, .85)]
    for y in (-.47, .47): pillow((0, y, h - .01), .36, .44, .08, flat("#b5513e", "#8c3a2c"), .3, .01)


def money_plant():
    h = H(16); lathe((0, 0, 0), [(0, 0), (.24, 0), (.36, .3), (.33, h), (.38, h + .02), (.38, h + .07), (.32, h + .07), (0, h)], glass("#3f7d8c"), 32)
    for i in range(34):
        a = R.uniform(0, 6.28); r = R.uniform(.05, .42); z = h + R.uniform(.12, .85) * (1.15 - r); tube((0, 0, h), (r * math.cos(a), r * math.sin(a), z), .01, flat("#5b8a3c"))
        ball((r * math.cos(a), r * math.sin(a), z), .1, flat("#79ab4a", "#477c33"), (1.1, .9, .35), .2)


# --- Co-op ---
def boxes():
    counter(3, H(22), paint("#b9793f", "#8d5528"), pale); z = H(22)
    for x, y, k, q in ((-1.05, 0, .3, 8), (-.45, -.05, .24, -10), (.15, .05, .28, 4)):
        n = everything(); box(x - k, x + k, y - k * .8, y + k * .8, z, z + k * 1.2, mat("#cf9f62", "#a87840", scale=1.5, edge=.3), .012); box(x - .04, x + .04, y - k * .81, y + k * .81, z + k * 1.2, z + k * 1.2 + .006, flat("#e8d2a0"), .001); box(x - k * .6, x + k * .3, y + k * .8, y + k * .8 + .008, z + k * .3, z + k * .8, cream(), .002); box(x - k * .5, x - k * .1, y + k * .8, y + k * .8 + .012, z + k * .42, z + k * .68, flat("#c9584a" if q > 0 else "#3f8c65"), .001)
        tilt([o for o in everything() if o not in n], (x, y, z), (0, 0, 1), q)
    box(.62, 1.0, -.2, .15, z, z + .02, cream(), .003); lathe((1.2, .05, z), [(.12, 0), (.12, .09), (.06, .09), (.06, 0)], mat("#e3c581", "#bf9a52"), 28); tube((.7, .22, z + .02), (1.0, .28, z + .02), .014, flat("#c7483c"))


def goods():
    def good(x, y, z, q, h, r, i):
        k = (i + r * 2) % 5
        if k == 0: jar(x, y, z, q * .3, h * .8, R.choice(["#e0a040", "#c9584a", "#9ab860"]))
        elif k == 1: lathe((x, y, z), [(0, 0), (q * .28, 0), (q * .38, h * .4), (q * .34, h * .4), (0, h * .1)], mat("#cfa05c", "#9a6c30", scale=4), 22); [ball((x + .06 * math.cos(a), y + .06 * math.sin(a), z + h * .42), .055, flat(R.choice(["#d9893a", "#c9584a", "#8aa84a"]))) for a in (0, 2, 4)]
        elif k == 2: box(x - q * .36, x + q * .36, y - .12, y + .12, z, z + h * .62, mat("#d8a868", "#b07f42", edge=.3), .012); box(x - q * .22, x + q * .22, y + .12, y + .128, z + h * .16, z + h * .45, cream(), .002)
        elif k == 3: pillow((x, y, z + h * .33), q * .34, .12, h * .33, flat(R.choice(["#8fae6a", "#d88a5a", "#e6d3a2"])), .5); box(x - q * .16, x + q * .16, y + .1, y + .135, z + h * .2, z + h * .45, cream(), .002)
        else: [pillow((x, y, z + .05 + t * .09), q * .38, .15, .05, flat(["#a64d53", "#4d7f8c", "#c58a3c"][t]), .3, .01) for t in range(3)]
    case(6, H(60), pale, 3, row(good, .36), back=wood)


def board_frame(draw):
    h = H(46); box(-.92, .92, -.42, -.36, .5, h + .22, teak, .015); box(-.84, .84, -.37, -.345, .58, h + .14, mat("#365a4a", "#26453a", scale=.6, edge=0), .004)
    for x in (-.8, .8): box(x - .04, x + .04, -.42, -.34, 0, .55, teak); box(x - .05, x + .05, -.44, -.1, 0, .06, teak)
    box(-.8, .8, -.36, -.27, .5, .54, teak, .008); [tube((x, -.3, .555), (x + .1, -.3, .555), .014, flat(c)) for x, c in ((-.3, "#fbf6e4"), (.1, "#f0c860"))]
    draw(.58, h + .14); turned()
chalk = lambda c="#f4eed8": flat(c)
def board_rain():
    def d(a, b):
        ball((-.45, -.34, b - .25), .11, chalk("#f3c84e"), (1, .06, 1))
        for k in range(8): t = k * .785; tube((-.45 + .15 * math.cos(t), -.34, b - .25 + .15 * math.sin(t)), (-.45 + .2 * math.cos(t), -.34, b - .25 + .2 * math.sin(t)), .009, chalk("#f3c84e"))
        for x, r in ((.3, .1), (.42, .13), (.55, .09)): ball((x, -.34, b - .22), r, chalk("#dfe8ea"), (1, .06, .8))
        for k in range(4): tube((.28 + k * .1, -.34, b - .38), (.25 + k * .1, -.34, b - .48), .009, chalk("#8fc4dd"))
        for k in range(3): box(-.65, .1 + k * .17, -.345, -.335, a + .1 + k * .11, a + .12 + k * .11, chalk(), .001)
    board_frame(d)
def board_jobs():
    def d(a, b):
        for x, z, c in ((-.62, .42, "#f4e6bf"), (-.1, .5, "#f0d08a"), (.4, .4, "#f6efdc"), (-.45, .06, "#dfe6d4"), (.12, .08, "#f4e6bf")):
            box(x, x + .34, -.345, -.33, a + z, a + z + .32, flat(c), .003); ball((x + .17, -.325, a + z + .28), .02, flat("#c9402f"))
            for k in range(3): box(x + .05, x + .28 - k * .05, -.33, -.326, a + z + .06 + k * .06, a + z + .072 + k * .06, flat("#8a7458"), .001)
    board_frame(d)


def cloth():
    table(1, 2, H(20), pale); z = H(20); c = [("#b85a3a", "#8c3f28"), ("#d79a48", "#b07428"), ("#855640", "#613a28"), ("#4d7f8c", "#35606c"), ("#bf8438", "#95611f"), ("#a14a50", "#7a3238")]
    for i, y in enumerate((-.55, .08)):
        for k in range(3): pillow((0, y, z + .055 + k * .105), .36 - k * .02, .27, .062, flat(*c[i * 3 + k]), .28, .015)
    for k in range(3): q = tube((-.32, .52 + k * .13, z + .06), (.32, .52 + k * .13, z + .06), .065, flat(*c[k * 2]))


# --- Workshop ---
def workbench():
    table(3, 1, H(23), pale, .075); z = H(23); box(-1.3, 1.3, -.3, .3, .2, .25, wood)
    box(1.12, 1.42, .3, .46, z - .22, z + .03, iron, .02); tube((1.27, .36, z - .1), (1.27, .62, z - .1), .025, steel()); tube((1.15, .6, z - .1), (1.39, .6, z - .1), .014, steel())
    beam((-1.1, -.08, z + .05), (.55, .06, z + .05), .22, .06, wood)
    pts = [(0, 0), (.62, .0), (.62, .2), (0, .1)]; o = plateau([(.0 + a, z + .09 + b) for a, b in pts], .12, .012, steel(), .002); q = box(.6, .82, .08, .16, z + .08, z + .3, teak, .03); tilt([o, q], (.3, .12, z + .1), (0, 0, 1), -20)
    for i in range(22): x, y = R.uniform(-.6, .9), R.uniform(-.25, .35); lathe((x, y, z), [(.025, 0), (.03, .02), (.02, .02)], flat("#ecc98c"), 8)
    tube((-1.25, .25, z + .04), (-.75, .3, z + .04), .025, wood); box(-.8, -.68, .19, .42, z, z + .09, iron, .015)
    pot_nails = lathe((.95, -.2, z), [(0, 0), (.1, 0), (.1, .14), (.085, .14), (0, .06)], flat("#a8432f", "#7d2e20"), 20)
    for i in range(3): box(-1.2, .9 - i * .2, -.22, .2, .26 + i * .06, .31 + i * .06, (wood, pale)[i % 2], .008)


def planks():
    for i in range(5):
        for k in range(4): beam((-.95 + R.uniform(-.05, .05), -.9 + k * .2, .07 + i * .2), (.92 + R.uniform(-.06, .05), -.9 + k * .2, .07 + i * .2), .18, .12, (pale, wood)[(i + k) % 2])
        if i < 4: [box(x - .04, x + .04, -.98, -.18, .13 + i * .2, .19 + i * .2 - .005, deep, .005) for x in (-.6, .6)]
    for i in range(3):
        for k in range(3): beam((.18 + k * .24, -.12, .07 + i * .2), (.18 + k * .24, .92 + R.uniform(-.05, .05), .07 + i * .2), .2, .13, (wood, pale)[(i + k) % 2])



def toolrack():
    h = H(52); box(-1.42, 1.42, -.46, -.4, .1, h + .2, pale, .015); [box(x - .05, x + .05, -.46, -.36, 0, h + .24, teak) for x in (-1.42, 0, 1.42)]; box(-1.5, 1.5, -.46, -.34, h + .16, h + .24, teak)
    y = -.36; b = h - .1
    def hammer(x): tube((x, y, b - .55), (x, y, b), .024, wood); box(x - .11, x + .11, y - .04, y + .04, b - .02, b + .09, iron, .015)
    def saw(x): plateau([(x - .05, b), (x + .05, b), (x + .12, b - .6), (x - .02, b - .6)], y, .012, steel(), .002); box(x - .09, x + .09, y - .02, y + .03, b - .02, b + .15, teak, .03)
    def axe(x): tube((x, y, b - .65), (x, y, b + .06), .024, wood); plateau([(x + .02, b + .05), (x + .22, b + .1), (x + .24, b - .14), (x + .02, b - .07)], y, .04, steel(), .006)
    def wrench(x): tube((x, y, b - .5), (x, y, b - .05), .026, steel()); lathe_flat(x, y, b, .08); lathe_flat(x, y, b - .53, .065)
    def square(x): box(x - .03, x + .03, y - .015, y + .015, b - .5, b + .05, steel(), .004); box(x - .03, x + .26, y - .02, y + .02, b - .02, b + .05, wood, .006)
    for i, f in enumerate((hammer, saw, axe, wrench, hammer, saw, square, wrench)): f(-1.22 + i * .345)
    box(-1.42, 1.42, -.42, -.02, .42, .47, teak); box(-1.42, 1.42, -.42, -.02, .08, .13, teak)
    for x, c in ((-1.1, "#a8432f"), (-.7, "#4d7f8c"), (.3, "#cf9638"), (1.05, "#56743a")): box(x - .15, x + .15, -.34, -.06, .47, .68, flat(c), .015); box(x - .08, x + .08, -.06, -.045, .53, .6, cream(), .002)
    for x in (-1.0, .1, .9): box(x - .3, x + .3, -.36, -.05, .13, .34, wood, .015)


def lathe_flat(x, y, z, r): put_round(lathe((x, y, z), [(r * .45, -.02), (r, -.02), (r, .02), (r * .45, .02), (r * .45, -.02)], steel(), 20), (x, y, z))


def mechbench():
    h = H(26); m = lambda g=0: mat("#667277", "#48545a", g, rough=.6, edge=.6)
    box(-.42, .4, -.94, .94, .08, h - .06, m, .03); box(-.46, .45, -.98, .98, h - .06, h, wood, .015)
    for k in range(3):
        for r in range(3): y = -.62 + k * .62; box(.39, .425, y - .28, y + .28, .14 + r * .22, .33 + r * .22, paint("#a8432f", "#7d2e20"), .012); tube((.45, y - .1, .25 + r * .22), (.45, y + .1, .25 + r * .22), .014, steel())
    box(-.25, .15, -.75, -.25, h, h + .24, mat("#5b7f9a", "#3f5f78", rough=.5), .03); tube((-.05, -.5, h + .24), (-.05, -.5, h + .44), .05, iron()); [tube((-.22 + k * .1, -.24, h + .06), (-.22 + k * .1, -.24, h + .2), .02, steel()) for k in range(4)]
    tube((.0, .05, h + .03), (.1, .5, h + .03), .028, steel()); lathe((.0, .02, h), [(.03, 0), (.08, 0), (.08, .05), (.03, .05)], steel(), 18); lathe((-.12, .7, h), [(0, 0), (.1, 0), (.1, .18), (.03, .26), (.02, .36), (0, .36)], mat("#cf9638", "#a06c1c", rough=.45), 20)


def toycar():
    h = H(15) - .1; box(-.36, .36, -.36, .36, 0, h, pale, .03); c = flat("#e58bab", "#c8668a"); z = h + .1
    box(-.32, .3, -.14, .14, z, z + .14, c, .04); box(-.2, .12, -.12, .12, z + .13, z + .27, c, .04); box(-.14, .06, .118, .126, z + .15, z + .23, flat("#cfe4ea"), .01)
    old = everything()
    for x in (-.2, .18):
        for y in (.17, -.17): wheel(x, y, .09, .06, pale())
    shift([o for o in everything() if o not in old], (0, 0, h - .01))


# --- Shells: floor and two walls with window holes; the sky is drawn behind them by the game ---
shells = {  # wall light/dark, lower wall, floor, trim, tall furniture tiles (back i, left j)
    "bakery": (("#d8a06a", "#c4854e"), ("#9c5a34", "#7a4224"), ("#b06a40", "#8a4c2a"), ("#7a3f22", "#5a2a14"), range(1, 6), ()),
    "library": (("#8ba48e", "#728c78"), ("#7a5232", "#5a3a20"), ("#b07c4a", "#8c5c32"), ("#5a3c24", "#402814"), range(1, 8), range(2, 6)),
    "clinic": (("#dfe8dc", "#c8d6ca"), ("#9cc4b6", "#7fae9f"), ("#d6c4a0", "#bfa982"), ("#5a8a7e", "#437066"), range(4, 7), ()),
    "bank": (("#d3c49c", "#bdac82"), ("#47725f", "#335a4a"), ("#96704e", "#745336"), ("#3a5f4e", "#284638"), (1, 2, 3, 7, 8), ()),
    "coop": (("#e0b87c", "#c99a5c"), ("#b98048", "#96622f"), ("#b9834e", "#946236"), ("#84502c", "#633818"), range(2, 8), (4, 5)),
    "workshop": (("#b08458", "#8e643e"), ("#8a6340", "#6a4728"), ("#a8947a", "#8c785e"), ("#5a3e28", "#402a18"), (1, 2, 3), (3, 4)),
}
def shell(name):
    wall, low, fl, trim, tb, tl = shells[name]; W, D, wh = 5.0, 4.0, H(92); g = 2 if name in ("coop", "workshop") else None
    wm = mat(wall[0], wall[1], g, scale=.5 if g is None else 1, edge=.15, vary=.05 if g is None else .16); lm = paint(*low); tm = paint(*trim); T = .12
    box(-W, W, -D, D, -H(9), -.03, mat(trim[0], trim[1]), .02)
    if name == "clinic":
        for i in range(20):
            for j in range(16): box(-W + i * .5, -W + i * .5 + .488, -D + j * .5, -D + j * .5 + .488, -.05, 0, mat(*(("#dccba8", "#c6b38c") if (i + j) % 2 else ("#a9c6b6", "#8fb0a0")), edge=.2, vary=.06), .008)
    elif name == "workshop": box(-W, W, -D, D, -.05, 0, mat(*fl, scale=.35, spot="#94806a", spots=.4, edge=0, vary=0), .01)
    else:
        for j in range(20):
            x = -W - R.uniform(0, 2.2)
            while x < W:
                e = x + R.uniform(2, 3.4); a, b = max(-W, x), min(W, e); x = e
                if b - a > .05: box(a, b - .008, -D + j * .4, -D + j * .4 + .392, -.05, 0, lambda q=0: mat(fl[0], fl[1], q, edge=.3, vary=.16), .008)
    # Walls as panels around the holes: (along, holes)
    def wall_run(n, holes, put):
        cuts = sorted(holes); x = 0
        def piece(a, b, z0, z1, m, t=0): put(a, b, z0, z1, m, t)
        for a, b in cuts + [(n, n)]:
            k = x
            step = .5 if g is not None else 99
            while k < a - 1e-3: e = min(a, k + step); piece(k, e, 0, wh, wm); k = e
            if a < n: piece(a, b, 0, H(38), wm); piece(a, b, H(76), wh, wm)
            x = b
        k = 0
        while k < n - 1e-3: piece(k, min(n, k + .5) - .01, .06, H(27), lm, .03); k += .5
        piece(0, n, 0, .2, tm, .06); piece(0, n, H(26), H(30), tm, .06); piece(0, n, wh - .2, wh, tm, .08)
        for a, b in cuts:
            for q in ((a - .12, a, H(34), H(80)), (b, b + .12, H(34), H(80)), (a - .16, b + .16, H(76), H(81)), (a - .2, b + .2, H(33), H(38)), ((a + b) / 2 - .035, (a + b) / 2 + .035, H(38), H(76)), (a, b, H(56), H(58))): piece(*q, tm, .07)
    bh = [(i + .5, i + 2) for i in (1, 4, 7) if not any(i - 1 <= a <= i + 2 for a in tb)]
    lh = [(j + .5, j + 2) for j in (1, 5) if not any(j <= b <= j + 1 for b in tl)]
    wall_run(10, bh, lambda a, b, z0, z1, m, t: box(-W + a, -W + b, -D - T, -D + t, z0, z1, m, .006))
    wall_run(8, lh, lambda a, b, z0, z1, m, t: box(-W - T, -W + t, -D + a, -D + b, z0, z1, m, .006))
    box(-W - .02, -W + .16, -D - .02, -D + .16, 0, wh, tm)
    # Door mat and a few things on the walls
    box(-.9, .9, D - .9, D - .06, 0, .03, flat(*trim), .02); box(-.72, .72, D - .76, D - .2, .02, .036, flat("#d9b070", "#b98a48"), .01)
    y = -D + .04; X = lambda i: i - W + .5
    if name == "clinic": z = H(62); box(X(8.6) - .28, X(8.6) + .28, y, y + .05, z - .09, z + .09, flat("#c7483c"), .01); box(X(8.6) - .09, X(8.6) + .09, y, y + .052, z - .28, z + .28, flat("#c7483c"), .01)
    if name == "bank": z = H(62); q = (X(5.4), y, z); put_round(lathe(q, [(0, 0), (.34, 0), (.36, .03), (.3, .05), (0, .05)], gold(), 36), q); text((q[0], y + .07, z), "B", .42, flat("#6b4a1c")); box(q[0] - .02, q[0] + .02, y + .05, y + .075, z - .24, z + .24, flat("#6b4a1c"), .002)
    if name in ("library", "bakery", "bank"):
        z, x = H(64), -W + .04; yy = -D + 4.0; o = lathe((0, 0, 0), [(0, 0), (.27, 0), (.29, .04), (.25, .05), (.24, .03), (0, .03)], teak(2), 32); f = lathe((0, 0, 0), [(0, .032), (.24, .034)], flat("#fbf4dd"), 32)
        for k in (o, f): k.matrix_world = Matrix.Translation(P((x, yy, z))) @ Matrix.Rotation(-math.pi / 2, 4, "X")
        for dy, dz in ((.0, .17), (.11, .05)): tube((x + .045, yy, z), (x + .045, yy + dy, z + dz), .014, iron())
    if name == "bakery": [plateau([(X(6.2) + k * .34, H(84)), (X(6.2) + k * .34 + .28, H(84)), (X(6.2) + k * .34 + .14, H(76))], y + .08, .012, flat(["#c9584a", "#f0d08a", "#6a9a58"][k % 3]), .002) for k in range(9)]
    if name == "coop":
        for k in range(3): c = (X(8.6) + (k - 1) * .42, y, H(62) + (k % 2) * .2); put_round(lathe(c, [(0, 0), (.17, .0), (.2, .05), (.17, .05), (0, .02)], mat("#cfa05c", "#9a6c30", scale=4), 26), c)
    if name == "workshop": [tube((X(5) + k * .16, y + .05, H(40)), (X(5) + k * .16, y + .05, H(74) - k * .1), .03, (wood, pale)[k % 2]) for k in range(5)]
    shoot(OUT("shell_" + name), 10, 8, 206, res=2.5, samples=24, line=.45)


# name: builder, footprint, picture height above the middle
props = {"sweets": (5, 1, 100), "jars": (5, 1, 118), "stove": (1, 2, 84), "leaves": (1, 2, 70), "tea": (1, 1, 60), "books_back": (7, 1, 148), "books_left": (1, 4, 130), "reading": (2, 1, 70), "register": (1, 1, 66), "globe": (1, 1, 66),
         "desk_doctor": (2, 1, 66), "medicine": (3, 1, 104), "bed1": (2, 1, 66), "bed2": (2, 1, 72), "herbs": (1, 2, 74), "bankdesk": (5, 1, 106), "safe": (2, 1, 92), "files": (3, 1, 106), "bench": (1, 2, 50), "money_plant": (1, 1, 76),
         "boxes": (3, 1, 76), "goods": (6, 1, 120), "board_rain": (1, 2, 86), "board_jobs": (1, 2, 86), "cloth": (1, 2, 66), "workbench": (3, 1, 76), "planks": (2, 2, 74), "toolrack": (3, 1, 104), "mechbench": (1, 2, 74), "toycar": (1, 1, 56)}

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    OUT = lambda n: os.path.join(out, n + ".png")
    for name in sys.argv[2:]:
        reset()
        try:
            if name.startswith("shell_"): shell(name[6:])
            else: w, d, tall = props[name]; globals()[name](); shoot(OUT(name), w, d, tall, res=3, samples=36, line=.55)
        except Exception as e:
            import traceback; traceback.print_exc()

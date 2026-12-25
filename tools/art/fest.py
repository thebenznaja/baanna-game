"""Things that stand about at the village festivals: python fest.py OUTDIR name..."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rooms import *
import rooms

fold = lambda a, b: mat(a, b, edge=0, vary=0)


def garland(p, r, n=22, c=("#fdf8ea", "#e6dcc0"), tail=True):
    for i in range(n): t = i * math.tau / n; ball((p[0] + r * math.cos(t), p[1], p[2] + r * math.sin(t)), r * .17, flat(*c), (1, 1, 1))
    if tail:
        for k in range(4): ball((p[0], p[1], p[2] - r - .05 - k * .05), .035, flat("#c9402f" if k == 3 else c[0]))


def flowers(x, y, z, r, n, cols):
    for i in range(n):
        a = R.uniform(0, 6.28); q = r * math.sqrt(R.random()); ball((x + q * math.cos(a), y + q * math.sin(a), z + r * .7 * math.sqrt(max(0, 1 - (q / r) ** 2))), R.uniform(.045, .07), flat(R.choice(cols)), (1, 1, .8), .2)


def vase(x, y, z, c, cols):
    lathe((x, y, z), [(0, 0), (.09, 0), (.13, .12), (.07, .24), (.1, .28), (.07, .28)], glass(c), 22); tuft((x, y, z + .26), .26, 14, spread=.6, w=.02); flowers(x, y, z + .36, .16, 12, cols)


def cloth_table(w, d, h, c, hem):
    box(-w / 2, w / 2, -d / 2, d / 2, 0, h - .03, fold(*c), .03)
    n = round(w * 9)
    for i in range(n): x = -w / 2 + w * (i + .5) / n; tube((x, d / 2 + .005, .02), (x, d / 2 + .005, h - .06), .035, fold(*c))
    m = round(d * 9)
    for i in range(m): y = -d / 2 + d * (i + .5) / m; tube((w / 2 + .005, y, .02), (w / 2 + .005, y, h - .06), .035, fold(*c))
    box(-w / 2 - .04, w / 2 + .04, -d / 2 - .04, d / 2 + .04, h - .09, h - .012, fold(*hem), .015); box(-w / 2 + .06, w / 2 - .06, -d / 2 + .06, d / 2 - .06, h - .05, h, fold(*c), .01)


def krathong(x, y, z, r, k=1):
    lathe((x, y, z), [(0, 0), (r * .9, 0), (r, .07 * k), (r * .9, .13 * k), (0, .13 * k)], flat("#8fae5a", "#6d8c3e"), 28)
    for ring, n, up in ((1.0, 12, .16), (.78, 10, .22)):
        for i in range(n):
            t = i * math.tau / n; c, s = math.cos(t), math.sin(t); a = (x + r * ring * .85 * c, y + r * ring * .85 * s)
            vs = [P((a[0] - s * r * .24, a[1] + c * r * .24, z + .06 * k)), P((a[0] + s * r * .24, a[1] - c * r * .24, z + .06 * k)), P((a[0] + c * r * .3, a[1] + s * r * .3, z + (.08 + up) * k)), P((a[0] + c * r * .16, a[1] + s * r * .16, z + .1 * k))]
            obj(vs, [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 1)], flat("#5c9a48", "#3a7434"))
    for i in range(9): t = i * math.tau / 9; ball((x + r * .5 * math.cos(t), y + r * .5 * math.sin(t), z + .19 * k), r * .17, flat(("#f0a43a", "#e889a8", "#f7e7c2")[i % 3]), (1, 1, .8), .2)
    ball((x, y, z + .2 * k), r * .28, flat("#e889a8", "#c4587c"), (1, 1, .7), .2)
    tube((x, y, z + .2 * k), (x, y, z + .42 * k), r * .09, flat("#f6e3a4", "#e0c274")); ball((x, y, z + .47 * k), r * .1, mat("#ffb640", "#ffe08a", edge=0, glow=2), (1, 1, 1.8))
    for dx in (-.12, .12): tube((x + dx * r * 2, y - .02, z + .18 * k), (x + dx * r * 2.4, y - .02, z + .55 * k), .007 * k, flat("#8a4a2a"))


def float_(): krathong(0, 0, 0, .36, 1.5)
def _lantern(c, d):
    prof = [(.1, 0)] + [(.13 + .19 * math.sin(math.pi * (i + .5) / 12) + (.012 if i % 2 else 0), .02 + .42 * i / 11) for i in range(12)] + [(.1, .46)]
    lathe((0, 0, .12), prof, mat(c, d, edge=.2, vary=0, glow=.35), 32)
    for z in (.1, .57): lathe((0, 0, z), [(0, 0), (.12, 0), (.12, .04), (0, .04)], gold(), 24)
    tube((0, 0, .6), (0, 0, .72), .012, deep)
    for k in range(-2, 3): tube((k * .025, 0, .1), (k * .035, 0, -.1), .01, flat("#e0a52c"))
def lantern0(): _lantern("#d8402c", "#b52c1e")
def lantern1(): _lantern("#f2b43a", "#dc9420")
def lantern2(): _lantern("#f8ecd0", "#ead6a4")


def alms():
    h = .8; cloth_table(2.5, .9, h, ("#f4ead0", "#dccca0"), ("#d9983a", "#b5741e"))
    for i in range(5):
        x = -1.0 + i * .36; lathe((x, .12, h), [(0, 0), (.1, 0), (.17, .1), (.15, .2), (.11, .21), (.14, .23), (0, .27)], mat("#4c4340", "#322a28", rough=.45), 26); ball((x, .12, h + .28), .03, gold())
    lathe((.92, .1, h), [(0, 0), (.16, 0), (.26, .16), (.24, .17), (0, .1)], gold(), 28); ball((.92, .1, h + .13), .21, flat("#fbf5e2", "#e8dcbc"), (1, 1, .6), .08)
    vase(-1.0, -.25, h, "#4d7f8c", ["#f2b23a", "#fbf0d0", "#e889a8"]); vase(.5, -.25, h, "#4d7f8c", ["#f2b23a", "#fbf0d0", "#e889a8"])
    for x in (-.55, -.1): 
        for k in range(3): ball((x + k * .09, -.2, h + .06), .065, flat(["#e8963a", "#d9a63a", "#a9b84a"][k]))


def candle():
    box(-.6, .6, -.6, .6, 0, .3, paint("#a63f34", "#7c2a22"), .03); box(-.48, .48, -.48, .48, .3, .5, gold(), .03)
    w = mat("#f0b23c", "#d08a20", scale=.6, edge=.5, vary=0)
    prof = [(0, 0), (.36, 0)]
    for i in range(14): z = .06 + i * .16; prof += [(.30 + .05 * (i % 3 == 0), z), (.32 + .05 * (i % 3 == 0), z + .06), (.27, z + .11)]
    lathe((0, 0, .5), prof + [(.24, 2.32), (.1, 2.4), (0, 2.4)], w, 40)
    for z in (.95, 1.6, 2.25):
        for i in range(10): t = i * math.tau / 10; ball((.33 * math.cos(t), .33 * math.sin(t), z), .07, w, (1, 1, 1.5), .2)
    tube((0, 0, 2.88), (0, 0, 3.0), .02, iron()); ball((0, 0, 3.1), .075, mat("#ffa030", "#ffe08a", edge=0, glow=2.2), (1, 1, 1.9))
    for s in (-1, 1): vase(s * .42, .42, .3, "#4d7f8c", ["#f2b23a", "#fbf0d0", "#e889a8"])


def waterjar():
    m = mat("#a9552f", "#7c3a1e", scale=.7, rough=.5)
    lathe((-.25, -.05, 0), [(0, 0), (.3, 0), (.55, .35), (.58, .65), (.46, .95), (.38, 1.02), (.45, 1.1), (.38, 1.1), (.36, .98)], m, 40); lathe((-.25, -.05, 1.0), [(0, 0), (.38, 0)], glass("#7cc4d8"), 32); flowers(-.25, -.05, .97, .22, 9, ["#e889a8", "#f7e7c2", "#f0a43a"])
    lathe((.52, .3, 0), [(0, 0), (.2, 0), (.32, .22), (.3, .23), (0, .12)], mat("#cfd6d8", "#9aa6aa", rough=.3, metal=.4), 30); lathe((.52, .3, .17), [(0, 0), (.27, 0)], glass("#7cc4d8"), 28); flowers(.52, .3, .13, .16, 7, ["#e889a8", "#fbf0d0"])
    tube((.5, -.42, .12), (.95, -.1, .2), .06, bamboo, knots=.2); tube((.55, -.55, .1), (1.0, -.25, .16), .055, flat("#3f8fc0")); ball((.86, -.34, .24), .09, flat("#e0b43a"))


def chedi():
    m = mat("#dcb67a", "#bd9354", scale=3, edge=0, vary=0)
    dirt(.98, .98, tufts=0, stones=3, color=("#dcb67a", "#bd9354"))
    prof = [(0, 0), (.82, 0), (.78, .16), (.64, .2), (.6, .36), (.48, .4), (.44, .58), (.34, .7), (.2, .95), (.1, 1.2), (.03, 1.45), (0, 1.46)]
    lathe((0, 0, 0), prof, m, 44)
    for x, y in ((-.7, .55), (.72, .5)): lathe((x, y, 0), [(0, 0), (.22, 0), (.16, .16), (.06, .34), (0, .42)], m, 28)
    for i in range(9):
        t = i * .7; r = .2 + .06 * (i % 6); z = 1.0 - r * 1.05; x, y = r * math.cos(t), r * math.sin(t); q = z + .5; tube((x, y, z - .1), (x, y, q), .009, pale); obj([P((x, y, q)), P((x, y, q - .17)), P((x + .2, y + .03, q - .1))], [(0, 1, 2)], flat(["#c9402f", "#f0b43a", "#3f8fc0", "#6a9a58", "#f4ead0"][i % 5]), fix=False)
    flowers(0, .62, .15, .12, 7, ["#e889a8", "#f7e7c2"])


def balloons():
    box(-.5, .5, -.3, .3, 0, .46, paint("#5b9ab8", "#3d7892"), .03); box(-.54, .54, -.34, .34, .44, .5, pale); [box(-.4 + k * .3, -.2 + k * .3, .3, .315, .14, .34, flat(["#f0b43a", "#d9584a", "#7fb050"][k]), .02) for k in range(3)]
    ball((-.28, .05, .62), .14, flat("#d9584a")); wheel(.1, .1, .07, .05, pale()); [ball((.3, 0, .58), .1, flat("#f0b43a")), box(.02, .2, -.05, .1, .5, .62, flat("#7fb050"), .02)]
    cs = ["#d9402f", "#f2b43a", "#4f9fc4", "#e07ba0", "#7fb050", "#9070b0", "#f2b43a", "#d9402f"]
    for i, (x, y, z) in enumerate(((0, 0, 3.0), (-.42, .1, 2.75), (.42, .05, 2.72), (-.2, .25, 2.38), (.24, .28, 2.35), (-.62, -.1, 2.35), (.64, -.12, 2.3), (.02, -.3, 2.62))):
        ball((x, y, z), .27, mat(cs[i], cs[i], rough=.25, edge=0, vary=.05), (1, 1, 1.2)); ball((x, y, z - .33), .035, flat(cs[i])); tube((x, y, z - .33), (x * .1, 0, .5), .006, flat("#f4ead0", "#c9b88a"))


def trays():
    box(-1.3, 1.3, -.32, .32, .28, .34, pale); [box(x - .04, x + .04, y - .04, y + .04, 0, .3, wood) for x in (-1.2, 1.2) for y in (-.25, .25)]
    fill = [("#f0cf62", "#d0a030"), ("#f0a83a", "#c87a1c"), ("#6fae48", "#467c2c"), ("#5c4a34", "#3e3022"), ("#9fc8d4", "#7cb0c0")]
    for i, c in enumerate(fill):
        x = -1.04 + i * .52; lathe((x, 0, .34), [(0, 0), (.14, 0), (.24, .07), (.22, .08), (0, .04)], mat("#c08a48", "#8a5c28", scale=3), 26)
        if i == 2: tuft((x, 0, .4), .26, 34, spread=1.0, w=.02)
        elif i == 4: lathe((x, 0, .4), [(0, 0), (.21, 0)], glass(c[0]), 26)
        else: [ball((x + .17 * math.sqrt(R.random()) * math.cos(a), .17 * math.sqrt(R.random()) * math.sin(a), .42 + R.uniform(0, .05)), .032, flat(*c)) for a in [R.uniform(0, 6.28) for _ in range(34)]]
    for s in (-1.42, 1.42): tube((s, 0, 0), (s, 0, 1.5), .035, bamboo, knots=.3); flowers(s, 0, 1.5, .14, 9, ["#f2b23a", "#fbf0d0"]); tuft((s, .05, 0), .3)


def feast():
    h = .72; cloth_table(3.4, 1.0, h, ("#f1e2c4", "#d8c498"), ("#b9503e", "#8f3a2c"))
    for x, y, r, c in ((-1.35, .1, .2, "#c96a34"), (-.8, -.15, .22, "#e2b04a"), (-.3, .18, .2, "#6fa048"), (.25, -.12, .24, "#b5432f"), (.78, .15, .2, "#e9d9a8"), (1.32, -.08, .21, "#a86a3a")):
        lathe((x, y, h), [(0, 0), (r * .5, 0), (r, r * .5), (r * .94, r * .5), (0, r * .2)], glass("#eef0e6"), 28); lathe((x, y, h + r * .36), [(0, 0), (r * .86, 0)], flat(c), 26)
        for k in range(9): a = R.uniform(0, 6.28); q = r * .7 * math.sqrt(R.random()); ball((x + q * math.cos(a), y + q * math.sin(a), h + r * .4), r * .17, flat(*[(c, "#5a8a3a"), ("#e8c25a", c), (c, c)][k % 3]), (1, 1, .7), .3)
    lathe((-.05, -.32, h), [(0, 0), (.17, 0), (.2, .22), (.15, .25), (0, .3)], mat("#d8ad66", "#a87734", scale=3), 26)
    for x in (-1.1, -.55, .02, .5, 1.05): dish(x, .38, h, .1, flat("#f7f4ea")); cup(x + .16, .36, h, "#9fc4ce", .045)
    vase(1.05, -.3, h, "#4d7f8c", ["#fbf7ea", "#f4eecc"])


def nets():
    for x in (-.95, .95): tube((x, 0, 0), (x * .96, 0, 1.75), .05, bamboo, knots=.35)
    vs = []; n, m = 22, 14
    f = lambda i, j: (-.92 + 1.84 * i / n, .05 + .08 * math.sin(i * .9), 1.62 - .22 * math.sin(math.pi * i / n) - 1.15 * j / m)
    net = flat("#d9c79a", "#b8a270")
    for i in range(n + 1):
        for j in range(m):
            a = f(i, j); 
            if i < n: b = f(i + 1, j + 1); tube(a, b, .007, net, seg=5)
            if i > 0: b = f(i - 1, j + 1); tube(a, b, .007, net, seg=5)
    for i in range(0, n + 1, 2): ball(f(i, 0), .055, flat("#d9683a", "#b04a22"))
    for x, k in ((-.5, 7), (.42, 9)):
        lathe((x, .5, 0), [(0, 0), (.24, 0), (.34, .28), (.31, .28), (.22, .04)], mat("#c08a48", "#8a5c28", scale=4), 30)
        for i in range(k): a = i * 2.4; q = .045 * i; ball((x + q * .5 * math.cos(a), .5 + q * .5 * math.sin(a), .25 + .03 * (i % 3)), .1, mat("#9fb0b0", "#6f8486", rough=.35), (1.7, .7, .6)); 


def rockets():
    box(-.7, .7, -.35, .35, 0, .42, wood, .02); [box(-.7, .7, .35, .37, z, z + .12, pale, .01) for z in (.05, .22)]
    for i, c in enumerate(["#c9402f", "#f0b43a", "#3f8fc0", "#6a9a58", "#c9402f", "#f0b43a"]):
        x = -.55 + i * .22; y = -.12 + .2 * (i % 2); h = .95 + .16 * (i * 7 % 4); tube((x, y, .3), (x, y, h), .075, flat(c)); lathe((x, y, h), [(.1, 0), (0, .2)], flat("#f4ead0"), 20); lathe((x, y, h - .25), [(.078, 0), (.082, .02), (.082, .07), (.078, .09)], gold(), 20); tube((x + .07, y, .3), (x + .07, y, h - .2), .012, bamboo)
    lathe((1.0, .15, 0), [(0, 0), (.2, 0), (.16, .5), (0, .5)], flat("#c9402f", "#9a2c20"), 26); lathe((1.0, .15, .15), [(.19, 0), (.2, .02), (.19, .12), (.175, .12)], gold(), 26)


def arch():
    old = everything()
    for x in (-1.15, 1.15): tube((x, 0, 0), (x, 0, 2.3), .06, bamboo, knots=.35); box(x - .22, x + .22, -.22, .22, 0, .16, white, .03)
    n = 26; c = ["#f6bccb", "#fbf4e6", "#ee93ab", "#fbf4e6", "#f3d38a"]; pts = [(1.15 * math.cos(math.pi * i / n), 2.3 + .72 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for a, b in zip(pts, pts[1:]): tube((a[0], 0, a[1]), (b[0], 0, b[1]), .05, bamboo)
    path = [(-1.15, z / 10) for z in range(12, 23)] + pts[::-1] + [(1.15, z / 10) for z in range(22, 11, -1)]
    for x, z in path:
        for _ in range(5): d = [R.uniform(-.13, .13) for _ in range(3)]; ball((x + d[0], d[1] + .03, z + d[2]), R.uniform(.05, .09), flat(R.choice(c)), (1, 1, .85), .25)
        if R.random() < .8: d = R.uniform(-.16, .16); ball((x + d, -.03, z + R.uniform(-.12, .12)), .09, flat("#6fa34a", "#467a30"), (1.4, .5, .6))
    for s in (-1, 1):
        for k in range(5): z = 2.05 - k * .3; ball((s * (.98 - .0 * k), .06, z), .03, flat("#fbf4e6"))
        vase(s * 1.15, .42, 0, "#e9e2d0", ["#f6bccb", "#fbf4e6", "#ee93ab"])
    for k in range(-4, 5): x = k * .24; top = 2.3 + .72 * math.sqrt(max(0, 1 - (x / 1.15) ** 2)); [ball((x, 0, top - .16 - j * .09), .026, flat("#fbf4e6")) for j in range(5 - abs(k) % 3)]


def krathongs():
    h = .66; cloth_table(2.2, .85, h, ("#355f56", "#24463f"), ("#d9983a", "#b5741e"))
    for x, y, r in ((-.75, .1, .22), (-.2, -.1, .25), (.35, .12, .22), (.85, -.05, .2)): krathong(x, y, h, r)


items = {"float_": (1, 1, 50), "lantern0": (1, 1, 34), "lantern1": (1, 1, 34), "lantern2": (1, 1, 34), "alms": (3, 1, 70), "candle": (2, 2, 118), "waterjar": (2, 2, 60), "chedi": (2, 2, 70), "balloons": (2, 1, 116), "trays": (3, 1, 76), "feast": (4, 1, 76), "nets": (2, 2, 76), "rockets": (3, 1, 70), "arch": (3, 1, 118), "krathongs": (3, 1, 66)}

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[2:]:
        reset(); w, d, tall = items[name]
        try: globals()[name](); shoot(os.path.join(out, name + ".png"), w, d, tall, res=3, samples=36, line=.55, shadow=name not in ("float_",) and not name.startswith("lantern"))
        except Exception: import traceback; traceback.print_exc()

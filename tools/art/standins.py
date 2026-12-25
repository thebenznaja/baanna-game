"""Stand-in icons for keepsakes, computer apps, cups and holidays: python tools/art/standins.py OUTDIR [name ...]
packstand.py packs them in the order of `names`. astra will redraw them; keep the order."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import icons
from icons import flat, gloss, bowl, china, tome

names = ["k_news", "k_letter", "k_weight", "k_nail", "k_recipe", "k_rota", "k_coin", "k_mark", "k_plank", "k_milk", "k_flower",
         "d_orders", "d_chart", "d_save", "cup1", "cup2", "cup3",
         "h_party", "h_child", "h_lamp", "h_flag", "h_water", "h_work", "h_royal", "h_rice", "h_candle", "h_mother", "h_father", "h_kathong", "h_law", "h_fire", "n_paper"]
paper, brass = lambda: flat("#fff5da", "#ead9ae"), lambda: mat("#f6c752", "#bf8424", rough=.25, metal=.25, vary=0, edge=.35, scale=.6)
ink_ = lambda c="#7a5a3a": flat(c)


def sheet(w=.42, h=1.1, m=None, curl=.04, z0=.02):
    """An upright sheet facing +y, slightly bowed. Things on it go at y = .03."""
    vs = [P((-w + 2 * w * i / 8, curl * math.cos(3.14 * (i / 8 - .5)) - curl, z0 + (h) * j)) for j in (0, 1) for i in range(9)]
    o = obj(vs, [(i, i + 1, i + 10, i + 9) for i in range(8)], m or paper(), True); o.modifiers.new("s", "SOLIDIFY").thickness = .025; return o


def lines(x0, x1, zs, c="#8a6a48", y=.035):
    for z in zs: beam((x0, y, z), (x1, y, z), .012, .03, ink_(c))


def lean(n, deg=-9): tilt(list(bpy.data.objects)[n:], (0, 0, .5), (0, 1, 0), deg)
def count(): return len(bpy.data.objects)


def k_news():
    n = count(); sheet(); lines(-.32, .32, (1.0,), "#6b2f1e"); lines(-.32, .32, (.90, .33, .24, .15))
    tube((0, .06, .48), (0, .06, .62), .035, flat("#51453c")); ball((0, .07, .70), .10, mat("#d8dde0", "#8f9aa0", rough=.3, vary=0), (1, .7, 1.2))
    for z in (.66, .70, .74): beam((-.09, .135, z), (.09, .135, z), .01, .012, flat("#6b757a"))
    lathe((0, .06, .44), [(0, 0), (.11, 0), (.09, .04), (0, .05)], flat("#51453c")); lean(n)


def envelope(m, seal):
    box(-.62, .62, -.05, .05, .1, .92, m, .02)
    for a, b in (((-.60, .06, .90), (0, .06, .46)), ((.60, .06, .90), (0, .06, .46)), ((-.60, .055, .12), (-.12, .055, .50)), ((.60, .055, .12), (.12, .055, .50))): beam(a, b, .015, .02, flat("#c79a62"))
    seal()


def k_letter():
    n = count(); envelope(flat("#fbe8c2", "#e6c78e"), lambda: None)
    for s, a in ((-1, 25), (1, -20), (0, 0)): o = ball((s * .13, .10, .47 + (s == 0) * .12), .13, flat("#4f9a35", "#2f7526"), (.62, .22, 1.1)); tilt([o], (0, .1, .40), (0, 1, 0), s * 40)
    tube((0, .10, .22), (0, .10, .45), .018, flat("#3f7a2c")); lean(n, -7)


def k_weight():
    lathe((0, 0, 0), [(0, 0), (.36, 0), (.40, .05), (.40, .55), (.34, .63), (.12, .66), (.10, .74), (.19, .80), (.21, .88), (.16, .96), (0, .99)], brass(), 48); text((0, .405, .20), "1", .34, flat("#7a4c12"))


def k_nail():
    st = mat("#b9a998", "#7d5638", rough=.45, metal=.2, vary=0, edge=.3); q = [(-.05, 0, .05), (-.02, 0, .35), (.05, 0, .62), (.17, 0, .88), (.32, 0, 1.08)]
    for a, b, r in zip(q, q[1:], (.05, .062, .066, .066)): tube(a, b, r, st); ball(b, .064, st)
    tube((-.07, 0, -.10), (-.05, 0, .06), .008, st, r2=.05); n = count(); lathe((.34, 0, 1.11), [(0, -.03), (.17, -.03), (.18, 0), (.15, .04), (0, .05)], st, 24); tilt(list(bpy.data.objects)[n:], (.34, 0, 1.11), (0, 1, 0), 38)


def k_recipe():
    n = count(); sheet(); lines(-.32, .1, (1.0,), "#a03c2c"); lines(-.32, .32, (.88, .79, .70)); lines(-.32, .0, (.30, .20))
    for i, c in enumerate(("#f6b8c4", "#8fce9a", "#f7e3a0", "#f6b8c4", "#8fce9a")): box(.02, .34, .03, .13, .16 + i * .07, .225 + i * .07, gloss(c), .015)
    for x, z in ((-.24, .52), (-.12, .47)): ball((x, .035, z), .075, flat("#dba53c"), (1, .12, 1.25))
    lean(n)


def board(m, body):
    n = count(); box(-.46, .46, -.07, -.01, 0, 1.2, m, .03); sheet(.38, 1.0, None, .0, .06); body(); beam((-.17, .05, 1.12), (.17, .05, 1.12), .07, .13, mat("#d7dde0", "#8f9aa0", rough=.3, vary=0)); lean(n)


def k_rota():
    def body():
        for j in range(5):
            for i in range(4): box(-.31 + i * .16, -.18 + i * .16, .03, .045, .16 + j * .155, .28 + j * .155, flat(("#ffd36b", "#9ad0a4", "#f3a9a0", "#a9c7ea")[(i + j * 3) % 4]), .008)
    board(flat("#5a8a7e", "#3c675d"), body)


def d_orders():
    def body():
        for j, z in enumerate((.82, .60, .38, .16)):
            box(-.31, -.19, .03, .05, z - .06, z + .06, flat("#fffaf0"), .01); lines(-.10, .31, (z + .02,)); lines(-.10, .16, (z - .05,), "#c9a87c")
            if j < 3: beam((-.29, .06, z), (-.25, .06, z - .05), .02, .03, flat("#3f8f34")); beam((-.25, .06, z - .05), (-.16, .06, z + .07), .02, .03, flat("#3f8f34"))
    board(flat("#c98c4a", "#8f5a24", scale=2), body)


def k_coin():
    n = count(); lathe((0, 0, .5), [(0, -.05), (.46, -.05), (.49, 0), (.46, .05), (.41, .05), (.40, .03), (0, .03)], mat("#e3e6e4", "#9fa8aa", rough=.22, metal=.25, vary=0, edge=.35), 56)
    tilt(list(bpy.data.objects)[n:], (0, 0, .5), (1, 0, 0), 90); text((0, .04, .30), "4", .5, flat("#6f7a7c")); lean(n, -12)


def k_mark():
    n = count(); sheet(.2, 1.12, flat("#8f6fbe", "#64478f"), .0, .16); lines(-.13, .13, (1.12, .28), "#ffd97a", .03)
    for i in range(5): a = i * math.tau / 5; ball((.075 * math.cos(a), .04, .72 + .075 * math.sin(a)), .05, flat("#ffe1ee"), (1, .3, 1))
    ball((0, .055, .72), .035, flat("#ffc94d")); tube((0, .02, .92), (0, .02, .50), .01, flat("#d9c4f2"))
    tube((0, .02, 1.26), (.16, .03, 1.38), .015, flat("#ffd97a")); 
    for i in range(7): tube((.16, .03, 1.38), (.20 + i * .03, .03, 1.12 - abs(i - 3) * .01), .014, flat("#ffd97a", "#d39b2c"))
    lean(n, -14)


def k_plank():
    n = count(); box(-.7, .62, -.10, .10, .25, .66, mat("#7fb6ba", "#6a7f70", 0, 1.4), .05, .02); beam((-.62, .105, .36), (.52, .105, .36), .01, .03, flat("#5c3a20")); text((-.04, .105, .44), "~ 1", .2, flat("#4a2a14"))
    for x in (-.56, .48): ball((x, .11, .55), .035, steel())
    for z in (.32, .44, .56): beam((.58, 0, z), (.76 - abs(z - .44), 0, z + .02), .12, .10, pale(0))
    lean(n, 8)


def k_milk():
    n = count(); sheet(); lines(-.32, .32, (1.0,), "#3b6f8f"); lines(-.32, .02, (.86, .76, .66, .56))
    for i, z in enumerate((.86, .76, .66)): beam((-.30, .04, .30 - i * .0), (-.10, .04, .30), .012, .02, ink_()) if not i else None
    lean(n); glass = gloss("#fffdf6", "#dfe6e4"); lathe((.30, .22, .02), [(0, 0), (.19, 0), (.20, .04), (.20, .42), (.10, .58), (.10, .68), (0, .68)], glass, 32); lathe((.30, .22, .68), [(.12, 0), (.12, .06), (0, .07)], gloss("#d8443a"), 24)


def k_flower():
    n = count(); box(-.48, .48, -.05, .0, .02, 1.16, flat("#fbf1d8", "#e8d6ac"), .01)
    for a, b in (((-.5, .02, .04), (-.5, .02, 1.14)), ((.5, .02, .04), (.5, .02, 1.14)), ((-.54, .02, .04), (.54, .02, .04)), ((-.54, .02, 1.14), (.54, .02, 1.14))): beam(a, b, .09, .09, icons.wood, up=(0, 1, 0))
    tube((0, .02, .26), (0, .02, .62), .015, flat("#6f8f45"))
    for s in (-1, 1): o = ball((s * .10, .025, .42), .09, flat("#8fae5a"), (1, .15, .5)); tilt([o], (0, 0, .42), (0, 1, 0), -s * 25)
    for i in range(8): a = i * math.tau / 8; o = ball((.15 * math.cos(a), .03, .78 + .15 * math.sin(a)), .10, flat("#f3c9d6" if i % 2 else "#ffe9f0", "#d99ab0"), (1, .16, .62)); tilt([o], (.15 * math.cos(a), .03, .78 + .15 * math.sin(a)), (0, 1, 0), -math.degrees(a))
    ball((0, .045, .78), .075, flat("#eab43c"), (1, .4, 1)); box(-.22, .22, .02, .04, .12, .22, flat("#ead2a2"), .01); lean(n, -6)


def d_chart():
    n = count(); box(-.62, .62, -.06, .0, .06, 1.02, flat("#2f6f55", "#1f5240"), .03)
    for a, b in (((-.66, .0, .06), (.66, .0, .06)), ((-.66, .0, 1.02), (.66, .0, 1.02)), ((-.62, .0, .04), (-.62, .0, 1.04)), ((.62, .0, .04), (.62, .0, 1.04))): beam(a, b, .08, .08, icons.wood, up=(0, 1, 0))
    for i, (h, c) in enumerate(((.25, "#f3a94a"), (.42, "#ffd36b"), (.36, "#8fce6a"), (.62, "#5fc0b0"))): box(-.44 + i * .24, -.28 + i * .24, .0, .10, .16, .16 + h, gloss(c), .02)
    q = [(-.36, .13, .52), (-.12, .13, .68), (.12, .13, .62), (.40, .13, .90)]
    for a, b in zip(q, q[1:]): tube(a, b, .022, flat("#fff3d2"))
    for p in q: ball(p, .04, flat("#fff3d2"))
    for s in (-1, 1): beam((s * .4, -.06, .10), (s * .5, -.2, -.22), .07, .07, icons.wood)
    lean(n, 0)


def d_save(): tome(("#2f6f55", "#1f5240"), "#1f5240", lambda: (box(-.22, .24, .13, .15, .58, .84, flat("#ffe9b8"), .01), lines(-.14, .16, (.76, .68), "#8a6a48", .155), beam((.24, .02, .62), (.24, .02, -.12), .05, .1, flat("#d8443a"))))


def cup(m):
    lathe((0, 0, 0), [(0, 0), (.30, 0), (.30, .12), (.24, .15), (0, .15)], flat("#7a4522", "#52290f"), 32)
    lathe((0, 0, .14), [(0, 0), (.20, 0), (.07, .10), (.07, .22), (.16, .30), (.34, .52), (.38, .86), (.40, .90), (.36, .90), (.32, .60), (0, .40)], m, 48)
    for s in (-1, 1):
        q = [(s * (.36 + .20 * math.sin(i / 8 * 3.14)), 0, .94 - .42 * i / 8) for i in range(9)]
        for a, b in zip(q, q[1:]): tube(a, b, .035, m); ball(b, .035, m)
    for i in range(5):
        a = math.pi / 2 + i * math.tau / 5; o = ball((.075 * math.cos(a), .355, .74 + .075 * math.sin(a)), .06, flat("#fff6cf"), (1, .3, .55)); tilt([o], (.075 * math.cos(a), .35, .74 + .075 * math.sin(a)), (0, 1, 0), -math.degrees(a))
    ball((0, .355, .74), .055, flat("#fff6cf"), (1, .4, 1))


def cup1(): cup(brass())
def cup2(): cup(mat("#eef1f2", "#9aa6ad", rough=.22, metal=.25, vary=0, edge=.35))
def cup3(): cup(mat("#e39a5c", "#96501f", rough=.28, metal=.25, vary=0, edge=.35))


def h_party():
    n = count(); lathe((0, 0, 0), [(0, 0), (.02, 0), (.27, .62), (.24, .62), (0, .45)], gloss("#e2574a", "#b5342a"), 36)
    for k in (.22, .40): lathe((0, 0, k), [(k * .43 + .012, 0), (k * .43 + .045, .07)], flat("#ffd36b"), 36)
    tilt(list(bpy.data.objects)[n:], (0, 0, .3), (0, 1, 0), 30)
    for i in range(26):
        a = R.uniform(-.2, 1.7); k = R.uniform(.35, .85); ball((.30 + k * math.cos(a) * .8, R.uniform(-.2, .2), .50 + k * math.sin(a)), .045, flat(("#ffd36b", "#5fc0b0", "#f07fa0", "#8fce6a", "#6fa8e8")[i % 5]), (1, .4, .7))


def h_child():
    m = lambda a, b: flat(a, b); vs = lambda q: [P(v) for v in q]; n = count(); q = [(0, 0, .30), (.42, 0, .85), (0, 0, 1.30), (-.42, 0, .85)]
    for i, c in enumerate(("#e2574a", "#ffd36b", "#5fc0b0", "#6fa8e8")): o = obj(vs([(0, .03, .85), q[i], q[(i + 1) % 4]]), [(0, 1, 2)], flat(c)); o.modifiers.new("s", "SOLIDIFY").thickness = .03
    beam(q[0], q[2], .03, .03, icons.wood); beam(q[1], q[3], .03, .03, icons.wood)
    for i in range(6): a, b = (.08 * math.sin(i * 1.4), 0, .30 - i * .07), (.08 * math.sin(i * 1.4 + 1.4), 0, .23 - i * .07); tube(a, b, .012, flat("#7a5a3a")); ball(b, .05, flat(("#e2574a", "#ffd36b", "#5fc0b0")[i % 3]), (1.4, .4, .6))
    lean(n, 16)


def flame(x, y, z, k=1): ball((x, y, z + .07 * k), .055 * k, mat("#ffd34a", "#ff9a2e", glow=1.2, vary=0, edge=0), (.8, .8, 1.7)); ball((x, y, z + .05 * k), .032 * k, mat("#fff6c8", glow=1.6, vary=0, edge=0), (.8, .8, 1.5))
def candle_(x, y, h, r=.05, c="#ffe08a"): tube((x, y, .1), (x, y, .1 + h), r, gloss(c)); flame(x, y, .12 + h)


def lotus(z, r, c=("#f7a8c4", "#d9648f"), rows=2):
    for j in range(rows):
        for i in range(8): a = (i + j * .5) * math.tau / 8; k = r * (1 - .28 * j); o = ball((k * .62 * math.cos(a), k * .62 * math.sin(a), z + j * .05), k * .46, flat(*c), (1, .55, .28)); tilt([o], (0, 0, z), (-math.sin(a), math.cos(a), 0), -(28 + 26 * j)); tilt([o], (k * .62 * math.cos(a), k * .62 * math.sin(a), z), (0, 0, 1), 0)
    ball((0, 0, z + .08), r * .26, flat("#ffd34a", "#e0a02c"), (1, 1, .6))


def h_lamp():
    lathe((0, 0, 0), [(0, 0), (.42, 0), (.46, .06), (.30, .12), (0, .12)], brass(), 48); lotus(.18, .46)
    for x, h in ((-.30, .55), (.30, .55), (0, .80)): candle_(x, -.05 if x else -.12, h, .045)


def h_flag():
    tube((-.52, 0, 0), (-.52, 0, 1.35), .035, icons.wood); ball((-.52, 0, 1.38), .06, brass())
    z = .55
    for h, c in ((.12, "#d2392c"), (.12, "#fdfaf2"), (.24, "#2d3f86"), (.12, "#fdfaf2"), (.12, "#d2392c")):
        vs = [P((-.48 + 1.1 * i / 12, .07 * math.sin(i * .75), z + k * h + .03 * math.sin(i * .5))) for k in (0, 1) for i in range(13)]; o = obj(vs, [(i, i + 1, i + 14, i + 13) for i in range(12)], flat(c), True); o.modifiers.new("s", "SOLIDIFY").thickness = .02; z += h


def h_water():
    bowl(.56, mat("#eef1f2", "#a3afb6", rough=.2, metal=.2, vary=0), .42); lathe((0, 0, .34), [(.51, 0), (0, .004)], gloss("#8fdcf0", "#5fb8dc"), 40)
    for i in range(9): a = i * .7; k = .36 * (i % 3 + 1) / 3; ball((k * math.cos(a), k * math.sin(a), .37), .06, flat(("#f07fa0", "#ffffff", "#ffd36b")[i % 3]), (1, 1, .4))
    for x, z, r in ((-.42, .72, .07), (-.2, .95, .09), (.12, .82, .06), (.40, .92, .08), (.56, .68, .05)): ball((x, 0, z), r, gloss("#9fe2f4", "#5fb8dc"), (.8, .8, 1.25))


def h_work():
    n = count(); st = mat("#c3ccd2", "#8d989f", rough=.3, metal=.3, vary=0); beam((0, 0, .0), (0, 0, .95), .11, .13, icons.wood, bevel=.04); beam((-.28, 0, 1.0), (.24, 0, 1.0), .19, .20, st, bevel=.03); tilt(list(bpy.data.objects)[n:], (0, 0, .5), (0, 1, 0), 35)
    n = count(); lathe((0, .12, .45), [(.15, -.05), (.30, -.05), (.30, .05), (.15, .05), (.15, -.05)], brass(), 40)
    for i in range(8): a = i * math.tau / 8; box(.29 * math.cos(a) - .06, .29 * math.cos(a) + .06, .12 + .29 * math.sin(a) - .06, .12 + .29 * math.sin(a) + .06, .40, .50, brass(), .02)
    tilt(list(bpy.data.objects)[n:], (0, .12, .45), (1, 0, 0), -90); shift(list(bpy.data.objects)[n:], (-.22, .06, -.12))


def phan(z=0): lathe((0, 0, z), [(0, 0), (.30, 0), (.26, .05), (.10, .12), (.08, .24), (.16, .32), (.46, .44), (.48, .48), (.43, .47), (0, .38)], brass(), 48)


def h_royal():
    phan()
    for j in range(7):
        r = .36 * (1 - (j / 7) ** 1.5)
        for i in range(max(1, int(r * 38))): a = i * math.tau / max(1, int(r * 38)) + j * .3; ball((r * math.cos(a), r * math.sin(a), .48 + j * .095), .075, flat(("#ffd34a", "#fff6dc")[j % 2], ("#e0a02c", "#e6d8b0")[j % 2]))
    ball((0, 0, 1.18), .07, flat("#f07fa0"), (.8, .8, 1.3))


def h_rice():
    for i in range(26):
        a = R.uniform(0, 6.28); k = R.uniform(.02, .11); u, v = math.cos(a), math.sin(a); tube((k * u * 1.6, k * v, 0), (k * u, k * v, .45), .016, flat("#d9b04a", "#b38428")); e = (k * u * 4.6, k * v * 2.6, 1.0 + R.uniform(-.06, .1)); tube((k * u, k * v, .45), e, .013, flat("#d9b04a", "#b38428"))
        for m in range(6): t = m / 6; ball((e[0] + .13 * u * t, e[1] + .06 * v * t, e[2] + .02 - .17 * t * t), .036, flat("#ffd76a", "#dba53c"), (.8, .8, 1.4))
    lathe((0, 0, .40), [(.13, 0), (.15, .03), (.13, .09)], flat("#d2492f"), 24)


def h_candle():
    phan(); lathe((0, 0, .42), [(0, 0), (.24, 0), (.20, .08), (.20, .66), (.22, .70), (0, .72)], gloss("#ffc94d", "#e39a24"), 40)
    for j in range(4):
        for i in range(9): a = (i + j * .5) * math.tau / 9; ball((.20 * math.cos(a), .20 * math.sin(a), .56 + j * .14), .042, flat("#fff0b8", "#efb84a"), (1, 1, 1.3))
    flame(0, 0, 1.14, 1.5)


def h_mother():
    for k, (x, z) in enumerate(((-.20, .74), (.22, .66), (.0, .42))):
        for i in range(7): a = i * math.tau / 7 + k; o = ball((x + .13 * math.cos(a), .0, z + .13 * math.sin(a)), .10, flat("#ffffff", "#e6ead8"), (1, .4, .6)); tilt([o], (x + .13 * math.cos(a), 0, z + .13 * math.sin(a)), (0, 1, 0), -math.degrees(a))
        ball((x, .05, z), .06, flat("#f6efb0"))
    for x, z, d in ((-.46, .46, 40), (.48, .38, -30), (.30, .96, 60), (-.42, 1.02, -50)): o = ball((x, -.05, z), .19, flat("#4f9a35", "#2f7526"), (1, .2, .55)); tilt([o], (x, 0, z), (0, 1, 0), d)


def h_father():
    tube((0, 0, 0), (0, 0, .62), .035, flat("#5f9a3a"))
    for s in (-1, 1): o = ball((s * .24, 0, .30), .26, flat("#4f9a35", "#2f7526"), (1, .18, .42)); tilt([o], (0, 0, .28), (0, 1, 0), -s * 42)
    for i, a in enumerate((90, 30, 150, -15, 195)): r = math.radians(a); o = ball((.20 * math.cos(r), .02 * (i % 2), .84 + .20 * math.sin(r)), .20, flat("#ffd83a", "#f0a61e"), (1, .3, .58)); tilt([o], (.20 * math.cos(r), 0, .84 + .20 * math.sin(r)), (0, 1, 0), -a)
    for i in range(5): ball((-.06 + i * .03, .09, .84 + .03 * (i % 2)), .03, flat("#e2574a"))


def h_kathong():
    lathe((0, 0, 0), [(0, 0), (.44, 0), (.50, .12), (0, .14)], flat("#5fae3a", "#357026"), 40)
    for i in range(14): a = i * math.tau / 14; o = ball((.46 * math.cos(a), .46 * math.sin(a), .20), .13, flat("#4f9a35", "#2f7526"), (.55, .3, 1.35)); tilt([o], (.46 * math.cos(a), .46 * math.sin(a), .10), (-math.sin(a), math.cos(a), 0), 20)
    lotus(.18, .36); candle_(0, 0, .52, .04)
    for s in (-1, 1): tube((s * .12, 0, .2), (s * .18, 0, .85), .012, flat("#a8402c"))


def h_law():
    phan(); box(-.36, .36, -.24, .24, .47, .58, flat("#fbf1d8", "#e2cfa6"), .02); box(-.38, .38, -.26, .26, .58, .62, flat("#8a2f24", "#64201a"), .02); box(-.38, .38, -.26, .26, .44, .48, flat("#8a2f24", "#64201a"), .02)
    lathe((0, 0, .62), [(0, 0), (.12, 0), (.12, .02), (0, .02)], brass(), 24); beam((-.38, .265, .53), (.38, .265, .53), .01, .025, brass())


def h_fire():
    for cx, cz, r, c in ((-.18, .92, .42, "#ffd34a"), (.36, .58, .30, "#f07fa0")):
        for i in range(12):
            a = i * math.tau / 12; tube((cx + r * .3 * math.cos(a), 0, cz + r * .3 * math.sin(a)), (cx + r * .82 * math.cos(a), 0, cz + r * .82 * math.sin(a)), .012, mat(c, c, glow=.9, vary=0, edge=0), r2=.026); ball((cx + r * math.cos(a), 0, cz + r * math.sin(a)), .045, mat("#fff3c2" if i % 2 else c, glow=1.1, vary=0, edge=0))
    tube((.02, 0, .0), (-.12, 0, .5), .012, flat("#c98c4a")); tube((.06, 0, .0), (.28, 0, .3), .012, flat("#c98c4a"))


def n_paper():
    n = count(); box(-.62, .62, -.07, .07, .06, .92, flat("#efe6cf", "#d6c8a2"), .03); box(-.62, .62, .07, .085, .52, .92, flat("#f7efd8", "#dccfa9"), .01); beam((-.48, .09, .82), (.48, .09, .82), .012, .09, flat("#5b3a24")); box(-.48, -.04, .085, .10, .56, .74, flat("#a59674"), .01)
    lines(.04, .48, (.72, .65, .58), "#8a7a5c", .095); lines(-.5, .5, (.42, .33, .24, .15), "#a59674", .075); lean(n, -8)


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[2:] or names:
        try: reset(); globals()[name](); shoot_icon(os.path.join(out, name + ".png"))
        except Exception as e: print("FAILED", name, repr(e))

"""Rooms people live in, the temple hall and the barn: python homes.py OUTDIR name...

Same rules as rooms.py: a prop is centred on its tiles and faces +y. shell_<place> are floors and walls;
their sizes, windows and wall heights must match docs/js/homes.js.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rooms import *

skin = lambda: flat("#d9a06a", "#b97c48")
frame = lambda x, y, z, w, h, c="#e8d8b0", d=.05: (box(x - w / 2, x + w / 2, y, y + d, z, z + h, teak(2), .01), box(x - w / 2 + .04, x + w / 2 - .04, y + d - .01, y + d + .012, z + .04, z + h - .04, flat(c), .004))
def person(x, y, z, k=.1, shirt="#a8564a"): ball((x, y, z + k * 1.5), k * .5, skin(), (1, .3, 1.1)); ball((x, y - .005, z + k * 1.75), k * .55, flat("#3a2418"), (1, .28, .8)); ball((x, y, z + k * .5), k * .8, flat(shirt), (1, .3, .8))
def photo(x, y, z, w=.3, h=.36, shirts=("#a8564a",)):
    frame(x, y, z, w, h, "#f2e6c6")
    for i, c in enumerate(shirts): person(x + (i - (len(shirts) - 1) / 2) * .12, y + .06, z + .06, .1, c)
def bunch(x, y, z, c, n=7, r=.1, L=.3):
    for k in range(n): a = k * 2.4; tube((x, y, z), (x + r * math.cos(a), y + r * .7 * math.sin(a), z - L), .012, flat("#6a8a44", "#4a6a2c")); ball((x + r * math.cos(a), y + r * .7 * math.sin(a), z - L), .04, flat(c))
def bed_of(a, b):
    h = H(15)
    for x in (-.9, .9):
        for y in (-.4, .4): box(x - .05, x + .05, y - .05, y + .05, 0, h + (.42 if x < 0 else .08), teak())
    box(-.94, -.86, -.4, .4, h, h + .34, teak(2), .02); box(-.9, .9, -.42, .42, h - .2, h - .06, teak(1), .02)
    pillow((0, 0, h + .02), .88, .41, .1, flat("#f7f1e0", "#e2d6b8"), .25, .01); pillow((-.62, 0, h + .13), .2, .3, .08, flat("#fdfaf0", "#e8dfc8"), .5)
    pillow((.3, 0, h + .06), .6, .43, .09, mat(a, b, edge=.1, vary=.1), .22, .02)
    for k in range(4): box(-.12 + k * .26, -.04 + k * .26, -.436, .436, h + .09, h + .152, flat("#f3e2b4"), .01)
def bed_teal(): bed_of("#4f9a90", "#35756c")
def bed_rose(): bed_of("#d67f8d", "#b25c6c")
def bed_gold(): bed_of("#d9a440", "#ad7a26")
def bed_plum(): bed_of("#9a74ae", "#755188")
def wardrobe():
    h = H(64); box(-.92, .92, -.42, .3, .08, h, teak(2), .02); box(-.98, .98, -.46, .36, h, h + .07, teak(), .02); box(-.96, .96, -.44, .34, 0, .1, deep)
    for x0, x1 in ((-.88, -.02), (.02, .88)):
        box(x0, x1, .3, .33, .14, h - .06, mat("#a5683a", "#7a4422", 2), .01); box(x0 + .12, x1 - .12, .33, .345, h * .55, h - .2, mat("#8a4e28", "#6a3819", 2), .01); box(x0 + .12, x1 - .12, .33, .345, .28, h * .5, mat("#8a4e28", "#6a3819", 2), .01)
    for x in (-.09, .09): ball((x, .36, h * .52), .035, gold())
    lathe((-.5, -.05, h + .07), [(0, 0), (.24, 0), (.26, .1), (.2, .16), (0, .16)], mat("#cfa05c", "#9a6c30", scale=4), 26); box(.2, .7, -.25, .15, h + .07, h + .25, flat("#6a7f94", "#4d6074"), .04)
def meal():
    lathe((0, 0, 0), [(0, 0), (.95, 0), (.95, .02), (0, .02)], mat("#d8b878", "#b08c4c", scale=5), 48)
    lathe((0, 0, .02), [(.34, 0), (.22, .06), (.2, .2), (.56, .26), (.62, .34), (.56, .32), (0, .3)], mat("#a4552e", "#7a3a1c"), 40); z = .33
    dish(0, .0, z, .17, white()); ball((0, 0, z + .06), .13, flat("#fffdf2", "#e9e2cc"), (1, 1, .55))
    for k, c in enumerate(("#c94a34", "#5f9a42", "#e2a53a", "#a8683a")): a = k * 1.571 + .6; p = (.34 * math.cos(a), .34 * math.sin(a)); dish(*p, z, .12, flat("#f4efe2")); [ball((p[0] + .04 * math.cos(q * 2), p[1] + .04 * math.sin(q * 2), z + .05), .042, flat(c)) for q in range(4)]
    for a in (.1, 1.67, 3.24, 4.81): p = (.78 * math.cos(a), .78 * math.sin(a)); lathe((*p, .02), [(0, 0), (.17, 0), (.19, .05), (.14, .09), (0, .09)], flat("#b0443c", "#8a2e2a"), 24)
def cook():
    counter(2, H(24), teak, lambda g=0: mat("#c9bca4", "#a2947c"), paint("#a5683a", "#7a4422")); z = H(24)
    lathe((-.5, 0, z), [(.2, 0), (.26, .05), (.26, .16), (.18, .16)], flat("#c9683c", "#9a4626")); lathe((-.5, 0, z + .15), [(.1, 0), (.28, .1), (.3, .2), (.27, .2), (.08, .08), (0, .08)], iron())
    lathe((.25, -.08, z), [(0, 0), (.2, 0), (.23, .05), (.23, .24), (.12, .3), (0, .31)], white()); ball((.25, -.08, z + .33), .04, flat("#c7483c")); jar(.62, -.16, z, .11, .3, "#e8a25a"); jar(.82, -.1, z, .09, .24, "#a4c070")
    box(-.95, .95, -.46, -.4, z, z + .62, teak(2), .01)
    for x, r in ((-.62, .15), (-.2, .12), (.5, .13)): put_round(lathe((x, -.38, z + .46), [(0, 0), (r, 0), (r + .02, .06), (r - .02, .06), (0, .03)], (steel(), iron(), gold())[int(x > 0) + int(x > -.3)], 24), (x, -.38, z + .46))
def diary():
    table(1, 1, H(20), teak); z = H(20); box(-.26, .1, -.12, .16, z, z + .05, flat("#7a4fa0", "#5a3580"), .012); box(-.24, .08, -.1, .14, z + .012, z + .04, cream(), .004); tube((.16, -.1, z + .02), (.3, .16, z + .02), .014, flat("#c7483c")); lamp(-.28, -.24, z); cup(.3, -.2, z)
def chestbox():
    box(-.42, .42, -.3, .3, .04, .4, teak(1), .02); lathe_x(-.43, .43, 0, .4, .3, teak(1))
    for x in (-.28, .28): box(x - .04, x + .04, -.31, .315, .03, .41, gold(), .008)
    box(-.07, .07, .3, .34, .3, .44, gold(), .01)
def lathe_x(x0, x1, y, z, r, m):
    n = 9
    for k in range(n): a = math.pi * (k + .5) / n; box(x0, x1, y + r * math.cos(a) - .055, y + r * math.cos(a) + .055, z, z + r * .75 * math.sin(a) + .01, m, .01)
def photos():
    box(-.42, .42, -.3, .22, .05, H(22), teak(2), .02); box(-.46, .46, -.34, .26, H(22), H(24), teak(), .01); z = H(24)
    for k in (.14, .42): box(-.36, .36, .22, .24, k, k + .2, mat("#a5683a", "#7a4422", 2), .01); ball((0, .25, k + .1), .025, gold())
    photo(-.2, -.1, z, .3, .38); photo(.16, -.04, z, .32, .3, ("#4f7f94", "#c98a3a")); lathe((.36, .1, z), [(0, 0), (.05, 0), (.06, .1), (.04, .12)], glass("#8cc0b0"), 16); ball((.36, .1, z + .2), .06, flat("#e8b23a"))
# --- One corner for each of the fifteen ---
def p_radio():
    table(2, 1, H(22), teak); z = H(22); box(-.5, .22, -.26, .06, z, z + .42, mat("#a4602f", "#7a401c", 2), .05); lathe_disc(-.3, .07, z + .21, .14, flat("#d8b878", "#a88848")); box(-.1, .16, .055, .075, z + .24, z + .36, flat("#f6e6b0"), .005)
    for x in (-.06, .1): lathe_disc(x, .07, z + .11, .045, gold())
    tube((.15, -.2, z + .42), (.42, -.24, z + .95), .012, steel()); box(.42, .86, -.2, .2, z, z + .03, cream(), .004); box(.46, .8, -.14, .1, z + .03, z + .06, flat("#8fae7a"), .004); cup(-.78, .1, z, "#6a9a90"); frame(.62, -.4, z + .28, .56, .44, "#9fc0a0")
def lathe_disc(x, y, z, r, m): put_round(lathe((x, y, z), [(0, 0), (r, 0), (r, .02), (0, .03)], m, 28), (x, y, z))
def p_seeds():
    h = H(48); box(-.92, .92, -.42, .24, 0, h, teak(2), .02); box(-.97, .97, -.46, .3, h, h + .06, teak(), .01); cs = ["#c94a34", "#5f9a42", "#e2a53a", "#a883c0", "#d8662a", "#7fb850"]
    for r in range(4):
        for i in range(6): x = -.88 + i * .295; z = .1 + r * (h - .16) / 4; box(x, x + .27, .24, .27, z, z + (h - .16) / 4 - .03, mat("#b8794a", "#8c5630", 2), .008); box(x + .05, x + .22, .27, .28, z + .12, z + .22, cream(), .003); ball((x + .135, .285, z + .06), .024, flat(cs[(i + r) % 6]))
    for x, c in ((-.6, "#6fa34a"), (-.1, "#c94a34"), (.45, "#e2a53a")): lathe((x, -.05, h + .06), [(0, 0), (.18, 0), (.22, .14), (.18, .14), (0, .08)], mat("#cfa05c", "#9a6c30", scale=4), 24); [ball((x + .08 * math.cos(k * 1.3), -.05 + .08 * math.sin(k * 1.3), h + .2), .05, flat(c)) for k in range(5)]
def p_scale():
    counter(2, H(26), teak, None, paint("#8a3428", "#6a241c")); z = H(26); box(-.72, -.2, -.14, .14, z, z + .05, gold(), .01); tube((-.46, 0, z), (-.46, 0, z + .62), .025, gold()); tube((-.8, 0, z + .56), (-.12, 0, z + .6), .018, gold())
    for x, q in ((-.8, .56), (-.12, .6)): [tube((x, 0, z + q), (x + .12 * math.cos(a), .12 * math.sin(a), z + q - .34), .006, gold()) for a in (0, 2.1, 4.2)]; dish(x, 0, z + q - .36, .16, gold())
    ball((-.8, 0, z + .26), .08, flat("#d8b04a")); box(.12, .84, -.06, .3, z, z + .05, deep, .01); box(.12, .84, -.06, -.02, z + .04, z + .09, teak()); box(.12, .84, .26, .3, z + .04, z + .09, teak())
    for i in range(7): tube((.2 + i * .094, -.04, z + .07), (.2 + i * .094, .28, z + .07), .006, iron()); [ball((.2 + i * .094, .02 + k * .06 + (i % 3) * .02, z + .075), .036, flat("#c7483c", "#9a2e24"), (1, .7, 1)) for k in range(3)]
def p_pets():
    lathe((-.45, .05, 0), [(0, 0), (.42, 0), (.5, .16), (.42, .18), (.36, .08), (0, .08)], mat("#cfa05c", "#9a6c30", scale=4), 34); f = mat("#c98a4c", "#9a6230", scale=3, edge=0)
    ball((-.42, .02, .2), .26, f, (1.15, .85, .62)); ball((-.7, .2, .26), .15, f); ball((-.8, .29, .22), .07, flat("#f2dcb4")); ball((-.85, .34, .24), .024, flat("#1c1614"))
    for x, y in ((-.62, .1), (-.8, .12)): ball((x, y, .36), .06, flat("#8a5628"), (.7, .5, 1.3))
    for a in range(12): t = a * math.pi / 6; tube((.5 + .24 * math.cos(t), -.1 + .24 * math.sin(t), .56), (.5 + .24 * math.cos(t), -.1 + .24 * math.sin(t), .98), .009, gold()); tube((.5 + .24 * math.cos(t), -.1 + .24 * math.sin(t), .98), (.5, -.1, 1.2), .009, gold())
    lathe((.5, -.1, .52), [(0, 0), (.27, 0), (.27, .05), (0, .05)], gold(), 28); ball((.48, -.06, .74), .09, flat("#f0d23c")); ball((.44, .0, .85), .06, flat("#f0d23c")); ball((.4, .05, .84), .02, flat("#e07a2c"))
    table_at(.5, -.1, .4, .5); lathe((.05, .28, 0), [(0, 0), (.12, 0), (.15, .05), (.13, .05), (0, .03)], flat("#4f8fb0"), 24)
def table_at(x, y, r, h): lathe((x, y, 0), [(0, 0), (r * .5, 0), (r * .5, .04), (.05, .06), (.05, h - .06), (r, h - .04), (r, h), (0, h)], teak(), 28)
def p_herbs():
    for x in (-.85, .85): tube((x, -.2, 0), (x, -.2, 1.55), .035, bamboo())
    for z in (1.5, 1.02): tube((-.92, -.2, z), (.92, -.2, z), .028, bamboo())
    for i, c in enumerate(("#8a9a4a", "#c98a3a", "#7a5a8a", "#b0503a", "#a8b05a")): bunch(-.66 + i * .33, -.18, 1.5, c, 7, .09, .34)
    for i, c in enumerate(("#d8b04a", "#6a8a44", "#c97a8a")): bunch(-.5 + i * .5, -.18, 1.02, c, 6, .08, .28)
    lathe((-.45, .16, 0), [(0, 0), (.2, 0), (.27, .3), (.21, .3), (0, .14)], mat("#a89a88", "#80735f", spot="#6a5e4c", spots=.3), 26); tube((-.42, .14, .2), (-.2, .3, .56), .04, wood); lathe((.35, .16, 0), [(0, 0), (.34, 0), (.38, .07), (.32, .04), (0, .03)], mat("#cfa05c", "#9a6c30", scale=4), 34); [ball((.35 + .2 * math.cos(k), .16 + .17 * math.sin(k), .07), .05, flat("#a0662f")) for k in range(6)]
def p_jam():
    case(2, H(54), teak, 3, row(lambda x, y, z, q, h, r, i: jar(x, y, z, q * .36, h * .7, ["#b8243c", "#d8552a", "#a8284c", "#e0a030"][(i + r) % 4]), .27)); z = H(54)
    frame(-.4, -.3, z + .02, .7, .46, "#f6efdc"); [(ball((-.58 + k * .19, -.235, z + .28), .05, flat(["#e8c23a", "#4f8fd0", "#d8662a"][k]), (1, .3, .8)), ball((-.52 + k * .19, -.235, z + .28), .05, flat(["#e8c23a", "#4f8fd0", "#d8662a"][k]), (1, .3, .8))) for k in range(3)]; jar(.45, -.1, z, .13, .3, "#b8243c")
def p_grind():
    for x in (-.5, .5): tilt([box(x - .05, x + .05, -.3, .3, 0, .1, wood)], (0, 0, 0), (0, 0, 1), 0); box(x - .05, x + .05, -.06, .06, 0, .62, wood)
    o = lathe((0, 0, .6), [(.05, -.09), (.36, -.09), (.37, -.06), (.37, .06), (.36, .09), (.05, .09)], mat("#a5a9a8", "#83888a", spot="#6c7071", spots=.4), 44); tilt([o], (0, 0, .6), (0, 1, 0), 90); tube((-.62, 0, .6), (.66, 0, .6), .03, iron()); tube((.66, 0, .6), (.66, .16, .44), .025, iron()); tube((.66, .16, .44), (.8, .16, .44), .03, wood)
    lathe((0, .32, 0), [(0, 0), (.16, 0), (.2, .2), (.17, .2), (0, .14)], wood(), 24); lathe((0, .32, .14), [(0, 0), (.16, 0)], glass("#6fb8d0"), 24); box(-.95, -.7, -.3, .3, 0, .34, wood, .02); tube((-.82, -.2, .4), (-.82, .3, .4), .03, pale()); box(-.92, -.72, .18, .34, .34, .46, steel(), .02)
def p_guitar():
    box(-.9, -.35, -.35, .1, .02, .6, flat("#2f3a44", "#1f2830"), .03); box(-.86, -.39, .1, .115, .08, .46, mat("#7a6a50", "#5c4e38", scale=6), .01); [ball((-.8 + k * .1, .12, .53), .022, gold()) for k in range(5)]
    m = mat("#d8923c", "#b06a22", 2, rough=.3); parts = [plateau(smooth_loop([(.15, .28), (.27, .05), (.56, .05), (.68, .28), (.57, .5), (.63, .66), (.52, .8), (.3, .8), (.19, .66), (.26, .5)]), 0, .13, m, .03)]
    lathe_disc(.42, .135, .5, .085, flat("#4a2814")); box(.385, .455, .08, .16, .74, 1.42, deep, .006); box(.36, .48, .07, .15, 1.4, 1.6, teak(), .02); box(.31, .53, .13, .15, .22, .27, deep, .006); [tube((.392 + k * .017, .165, .25), (.392 + k * .017, .165, 1.42), .003, steel()) for k in range(4)]
    tube((.2, -.2, 0), (.42, .02, .7), .025, iron()); tube((.64, -.2, 0), (.42, .02, .7), .025, iron()); [box(-.84 + k * .02, -.42 - k * .01, -.3, .02, .6 + k * .07, .66 + k * .07, flat(BOOKS[k]), .01) for k in range(3)]
def smooth_loop(pts, n=6):
    out = []; m = len(pts)
    for i in range(m):
        a, b, c, d = (pts[(i + k - 1) % m] for k in range(4))
        for k in range(n): t = k / n; out.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1)))
    return out
def p_pantry():
    case(2, H(56), teak, 3, lambda x0, x1, y, z, h, r: books(x0, x1, y, z, h, r) if r == 1 else row(lambda x, y, z, q, h, r, i: jar(x, y, z, q * .36, h * .72, ["#f0c860", "#dd8aa2", "#a4c070", "#e9d2d0"][(i + r) % 4]), .28)(x0, x1, y, z, h, r)); z = H(56); photo(-.45, -.15, z, .34, .42, ("#7a5a8a",)); lathe((.35, -.1, z), [(0, 0), (.26, 0), (.3, .12), (.25, .12), (0, .06)], mat("#cfa05c", "#9a6c30", scale=4), 28); [ball((.28 + k * .08, -.1, z + .14), .06, flat("#6fa34a")) for k in range(3)]
def p_nurse():
    table(2, 1, H(22), lambda g=0: mat("#e8e2d0", "#c8c0a8", g)); z = H(22); box(-.8, -.28, -.28, .06, z, z + .34, flat("#f4f2ea", "#d8d6ca"), .04); box(-.6, -.48, .06, .075, z + .08, z + .26, flat("#c7483c"), .004); box(-.63, -.45, .06, .076, z + .13, z + .21, flat("#c7483c"), .004); tube((-.66, -.11, z + .34), (-.42, -.11, z + .34), .03, flat("#c7483c"))
    x = .0
    for k in range(5): box(x, x + .08, -.3, .02, z, z + .32 + (k % 3) * .05, flat(["#6fa8a0", "#d88a94", "#e8c878", "#7f9ac0", "#c0d0b0"][k]), .008); x += .088
    potted(.68, -.12, z, .13); box(.12, .46, .1, .3, z, z + .02, cream(), .003); cup(.62, .24, z, "#e8a0a8"); frame(-.1, -.42, z + .44, .8, .4, "#f4efe2")
def p_orange():
    for x, y, zz in ((-.5, .05, 0), (.42, .05, 0), (-.05, -.15, .36)):
        for z in (.02, .13, .24): box(x - .42, x + .42, y + .28, y + .31, zz + z, zz + z + .08, pale(1), .006); box(x + .39, x + .42, y - .3, y + .3, zz + z, zz + z + .08, pale(1), .006)
        box(x - .4, x + .4, y - .28, y + .28, zz, zz + .24, deep, .01); [ball((x - .28 + (k % 4) * .19, y - .17 + (k // 4) * .18, zz + .31), .1, mat("#f0902a", "#d06a14", scale=4, edge=0)) for k in range(12)]
    frame(.62, -.42, .62, .5, .5, "#a83028"); [lathe_disc(.5 + k * .12, -.355, .88, .05, gold()) for k in range(3)]
def p_chair():
    v = flat("#8f6ab0", "#6a4888"); box(-.88, -.02, -.35, .3, .14, .36, v, .06); box(-.88, -.02, -.42, -.24, .3, .92, v, .08); [box(x, x + .14, -.36, .32, .14, .54, v, .05) for x in (-.96, -.08)]; pillow((-.45, .02, .42), .33, .28, .07, flat("#e8d6f0", "#c8b0d8"), .4); [tube((x, y, 0), (x, y, .16), .03, deep()) for x in (-.8, -.1) for y in (-.3, .24)]
    z = 0
    for k in range(6): a = R.uniform(-.04, .04); box(.28 + a, .66 + a, -.2, .1, z, z + .08, flat(BOOKS[k]), .012); z += .082
    box(.36, .62, -.14, .1, z, z + .03, cream(), .004); tube((.82, -.3, 0), (.82, -.3, 1.25), .02, gold()); lathe((.82, -.3, 1.15), [(.24, 0), (.13, .26), (0, .26)], mat("#f6e2a8", "#e8c878", glow=.5), 28); lathe((.82, -.3, 0), [(0, 0), (.16, 0), (.14, .04), (0, .05)], gold(), 24)
def p_rods():
    box(-.95, .95, -.46, -.42, .5, 1.7, mat("#6a94a0", "#4c7480", 2), .01); box(-.6, .5, -.42, -.405, .75, 1.55, flat("#e8dcb8", "#cdbb8c"), .01); [ball((-.35 + k * .24, -.4, 1.1 + .15 * math.sin(k * 2)), .1, flat("#8fae7a"), (1.2, .1, .8)) for k in range(4)]; tube((-.4, -.39, .9), (.35, -.39, 1.4), .008, flat("#c7483c"))
    for k in range(4): x = .58 + k * .1; tube((x, .1, 0), (x + .05, -.36, 1.85 - k * .1), .014, (bamboo, wood)[k % 2]()); lathe_disc(x + .02, .08, .5, .04, steel())
    box(.5, .98, .0, .06, .34, .4, teak()); lathe((-.4, .1, 0), [(0, 0), (.28, 0), (.36, .3), (.3, .3), (0, .16)], mat("#cfa05c", "#9a6c30", scale=4), 30); [tube((-.4 + .3 * math.cos(a), .1 + .3 * math.sin(a), .3), (-.4 + .1 * math.cos(a + 1), .1 + .1 * math.sin(a + 1), .42), .02, flat("#7fa8a0")) for a in [q * .7 for q in range(9)]]
    [ball((-.4 + .2 * math.cos(q * 2.1), .1 + .2 * math.sin(q * 2.1), .4), .06, flat("#d8552a")) for q in range(3)]
def p_milk():
    for x, y in ((-.7, .05), (-.25, -.12)): lathe((x, y, 0), [(0, 0), (.2, 0), (.21, .04), (.21, .5), (.12, .64), (.12, .74), (.16, .76), (.16, .8), (0, .82)], steel(), 32); [tube((x + q * .2, y, .42), (x + q * .27, y, .52), .02, steel()) for q in (-1, 1)]
    box(.1, .92, -.4, .2, 0, H(24), teak(2), .02); z = H(24); box(.06, .96, -.44, .24, z, z + .05, teak(), .01); z += .05
    for x, k in ((.28, 1), (.52, 1.25), (.76, .9)): lathe((x, -.1, z), [(0, 0), (.08 * k, 0), (.03, .05), (.025, .14), (.1 * k, .2), (.11 * k, .34 * k), (.09 * k, .34 * k), (0, .2)], gold(), 24)
    frame(.5, -.44, z + .5, .62, .46, "#cfe0b8"); ball((.5, -.38, z + .72), .11, white(), (1.4, .3, .8)); ball((.64, -.375, z + .78), .06, white(), (1, .3, 1)); ball((.46, -.355, z + .74), .05, flat("#2a2422"), (1, .2, 1))
def p_flowers():
    table(2, 1, H(20), lambda g=0: mat("#8fb08a", "#6c8f68", g)); z = H(20); cs = ["#e87f9a", "#f0c23c", "#a87fd0", "#f2f0e6", "#e8663c"]
    for i in range(5): x = -.78 + i * .39; potted(x, -.02 + (i % 2) * .16, z, .12); [ball((x + .1 * math.cos(k * 1.26), -.02 + (i % 2) * .16 + .09 * math.sin(k * 1.26), z + .34 + (k % 2) * .06), .05, flat(cs[i])) for k in range(5)]
    tube((-.95, -.4, 1.62), (.95, -.4, 1.62), .02, bamboo()); [tube((x, -.4, 0), (x, -.4, 1.64), .025, bamboo()) for x in (-.93, .93)]; [bunch(-.7 + i * .35, -.38, 1.62, cs[(i + 2) % 5], 7, .08, .3) for i in range(5)]
# --- Temple hall ---
def p_tea():
    counter(2, H(26), teak, None, paint("#3f6e4c", "#2c5038")); z = H(26)
    for i, c in enumerate(("#c9583c", "#3f7a5a", "#d9a441")): x = -.74 + i * .3; lathe((x, -.16, z), [(0, 0), (.12, 0), (.14, .1), (.14, .28), (.08, .33), (0, .34)], flat(c), 28); box(x - .06, x + .06, -.03, -.015, z + .1, z + .2, cream(), .003)
    box(.12, .84, -.18, .24, z, z + .05, mat("#8a5630", "#63391c", 2), .015); lathe((.36, .04, z + .05), [(0, 0), (.1, 0), (.15, .08), (.12, .18), (.03, .2), (0, .22)], mat("#8e4a30", "#64301c"), 30); tube((.48, .04, z + .13), (.6, .04, z + .22), .025, mat("#8e4a30", "#64301c"))
    for x in (.62, .76): cup(x, .1, z + .05, "#f2ead6")
    for x in (-.5, .5): frame(x, -.4, z + .42, .5, .5, "#e9dcb4"); [tube((x - .1 + k * .1, -.33, z + .54), (x - .1 + k * .1, -.33, z + .8), .012, flat("#3a4a34")) for k in range(3)]
def p_star():
    table(2, 1, H(22), teak); z = H(22); box(-.86, -.1, -.24, .24, z, z + .012, flat("#25365e", "#1a2747"), .003)
    for k in range(11): ball((-.8 + (k * .37) % .64, -.18 + (k * .23) % .38, z + .02), .016, flat("#ffe9a0"))
    for a in (.4, 2.5, 4.6): tube((.45 + .2 * math.cos(a), .16 * math.sin(a), z), (.45, 0, z + .34), .016, gold())
    tube((.24, -.06, z + .24), (.74, .1, z + .56), .06, flat("#3f6486", "#2c4964"), .08); tube((.72, .094, z + .55), (.79, .116, z + .595), .09, gold()); cup(.02, .2, z, "#d9804a"); frame(-.4, -.42, z + .3, .8, .56, "#2c3d68")
    for k, (x, q) in enumerate(((-.68, .7), (-.52, .62), (-.38, .6), (-.26, .5), (-.12, .54), (-.1, .42))): ball((x, -.35, z + q), .025, flat("#fff2b8"))
def p_crab():
    counter(2, H(24), teak, None, paint("#4f9aa0", "#36757c")); z = H(24); box(-.84, .1, -.3, .24, z, z + .02, deep(), .005)
    box(-.82, .08, -.28, .22, z + .02, z + .06, flat("#e8cf94", "#c9a964"), .01); box(-.82, .08, -.28, .22, z + .06, z + .42, glass("#9fdde6"), .01)
    for x, y in ((-.6, .08), (-.2, -.02)):
        ball((x, y, z + .13), .09, flat("#e2603a"), (1.25, .8, .7)); [ball((x + s * .15, y + .07, z + .17), .045, flat("#e2603a")) for s in (-1, 1)]; [tube((x + s * .08, y + .02, z + .1), (x + s * .17, y + .05, z + .06), .012, flat("#c24a28")) for s in (-1, 1)]
    for x, c in ((.32, "#8fd0d8"), (.54, "#a4d8b0"), (.76, "#8fd0d8")): jar(x, -.1, z, .09, .26, c)
    box(.3, .72, .06, .26, z, z + .03, cream(), .004); frame(.5, -.4, z + .4, .6, .46, "#bfe0dc"); ball((.5, -.34, z + .62), .08, flat("#e2603a"), (1.2, .3, .8))
def lotus(z, r, m, n=18):
    lathe((0, 0, z), [(0, 0), (r, 0), (r, .06), (r * .9, .1), (r * .9, .26), (r, .3), (0, .3)], m, 48)
    for k in range(n): a = k * 2 * math.pi / n; ball((r * .93 * math.cos(a), r * .93 * math.sin(a), z + .2), .13, m, (.75, .75, 1.1))
def buddha():
    red = mat("#a8302a", "#7c1e1c"); g_ = gold()
    for k, (w, d, z0, z1) in enumerate(((1.95, 1.42, 0, .3), (1.62, 1.28, .3, .62), (1.36, 1.14, .62, .95))): box(-w, w, -d, d * .92, z0, z1 - .06, red, .02); box(-w - .05, w + .05, -d, d * .92 + .05, z1 - .08, z1, g_, .012); [ball((-w + .15 + q * (2 * w - .3) / 9, d * .92 + .01, (z0 + z1) / 2 - .02), .07, g_, (1, .3, 1)) for q in range(10)]
    old = everything(); lotus(0, 1.12, mat("#e2ac3a", "#b98a28", rough=.3, metal=.3, vary=.06)); b = mat("#f2c65a", "#d9a63a", rough=.3, metal=.3, vary=.05, edge=.15); Z = .3
    blob([((0, .1, Z + .17), .46, (1.9, 1.15, .42)), ((-.72, .2, Z + .17), .34, (1.1, 1, .5)), ((.72, .2, Z + .17), .34, (1.1, 1, .5)), ((-.25, .46, Z + .16), .3, (1.8, .6, .45)), ((.25, .5, Z + .22), .28, (1.8, .55, .45)),
          ((0, -.05, Z + .45), .52, (.95, .68, .9)), ((0, -.05, Z + .78), .52, (.98, .64, .8)), ((0, -.05, Z + 1.02), .5, (1.2, .62, .6)), ((0, -.02, Z + 1.3), .2, (1, 1, 1.2)),
          ((-.6, -.02, Z + .98), .26, (1, 1, 1.1)), ((.6, -.02, Z + .98), .26, (1, 1, 1.1)), ((-.7, .02, Z + .74), .23, (1, 1, 1.3)), ((.7, .02, Z + .74), .23, (1, 1, 1.3)), ((-.68, .16, Z + .52), .21, (1, 1, 1)), ((.68, .16, Z + .52), .21, (1, 1, 1)),
          ((-.46, .36, Z + .43), .19, (1.3, 1, .9)), ((.62, .38, Z + .42), .19, (1, 1.3, .9)), ((-.18, .48, Z + .39), .18, (1.5, .9, .6)), ((.56, .56, Z + .32), .17, (.9, .9, 1.1)), ((.54, .64, Z + .16), .14, (.9, .7, 1.4))], b)
    plateau(smooth_loop([(-.42, Z + 1.06), (-.24, Z + 1.1), (-.1, Z + .62), (-.14, Z + .5), (-.28, Z + .52)], 5), .245, .03, gold(), .008)
    ball((0, .02, Z + 1.58), .33, b, (.95, .96, 1.15)); ball((0, .12, Z + 1.46), .19, b, (1, .95, .8)); [ball((s_ * .32, -.01, Z + 1.5), .055, b, (.55, .8, 2.7)) for s_ in (-1, 1)]; h = mat("#c8922e", "#a87420", rough=.45, metal=.25, scale=7, vary=.1)
    ball((0, -.05, Z + 1.77), .325, h, (1, .96, .8)); ball((0, -.05, Z + 2.0), .14, h); lathe((0, -.05, Z + 2.08), [(.08, 0), (.1, .08), (.035, .28), (0, .4)], gold(), 20)
    ink = flat("#8a5c1c"); [ball((s_ * .11, .285, Z + 1.6), .042, ink, (1.4, .25, .2)) for s_ in (-1, 1)]; ball((0, .3, Z + 1.55), .03, b, (.8, .8, 1.6))
    shift([o for o in everything() if o not in old], (0, -.12, .95))
def blob(parts, m):
    """Rounded parts that melt into one another."""
    mb = bpy.data.metaballs.new("mb"); mb.resolution = mb.render_resolution = .045; mb.threshold = .32; o = bpy.data.objects.new("mb", mb); bpy.context.scene.collection.objects.link(o)
    for p, r, k in parts: e = mb.elements.new(); e.type = "ELLIPSOID"; e.co = P(p); e.radius = r * 1.27; q = P(k); e.size_x, e.size_y, e.size_z = (abs(v) for v in q)
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    n = bpy.data.objects.new("blob", me); bpy.context.scene.collection.objects.link(n); me.materials.clear(); me.materials.append(m)
    for f in me.polygons: f.use_smooth = True
    return n
def offer():
    counter(2, H(20), lambda g=0: mat("#a8302a", "#7c1e1c", g), lambda g=0: gold(), lambda g=0: gold()); z = H(20); lathe((0, .02, z), [(0, 0), (.12, 0), (.2, .12), (.18, .2), (.15, .2), (0, .16)], gold(), 30)
    for k in range(5): tube((-.08 + k * .04, .02, z + .16), (-.12 + k * .06, 0, z + .52), .007, flat("#a8302a")); ball((-.12 + k * .06, 0, z + .53), .014, mat("#ff9a40", "#ffce70", glow=2, edge=0))
    for s_ in (-1, 1): tube((s_ * .38, 0, z), (s_ * .38, 0, z + .34), .035, flat("#f4dc8a")); ball((s_ * .38, 0, z + .41), .045, mat("#ffb648", "#fff0a0", glow=3, edge=0), (.7, .7, 1.4)); lathe((s_ * .74, 0, z), [(0, 0), (.09, 0), (.13, .14), (.07, .26), (.09, .3)], glass("#4f84a8"), 24); [ball((s_ * .74 + .09 * math.cos(k * 1.57), .09 * math.sin(k * 1.57), z + .42 + (k % 2) * .06), .07, flat("#f2a8bc", "#e07a98"), (.8, .8, 1.3)) for k in range(5)]
def siamsi():
    table(1, 1, H(20), lambda g=0: mat("#a8302a", "#7c1e1c", g)); z = H(20); lathe((-.05, .02, z), [(0, 0), (.15, 0), (.17, .3), (.15, .3), (0, .1)], mat("#d8ad66", "#a87734", 2), 26); [tube((-.05 + .06 * math.cos(k), .02 + .06 * math.sin(k), z + .1), (-.05 + .13 * math.cos(k), .02 + .13 * math.sin(k), z + .52 + (k % 3) * .04), .012, pale()) for k in range(9)]; box(.2, .4, -.1, .24, z, z + .03, cream(), .004)
def gong():
    m = lambda: mat("#a8302a", "#7c1e1c")
    for x in (-.8, .8): box(x - .07, x + .07, -.07, .07, 0, 1.6, m(), .01); box(x - .1, x + .1, -.36, .36, 0, .1, m(), .02)
    box(-1, 1, -.09, .09, 1.52, 1.68, m(), .02); [ball((x, 0, 1.76), .09, gold(), (1, 1, 1.4)) for x in (-1, 1)]; g_ = mat("#d8a63a", "#9a6c1c", rough=.3, metal=.45); put_round(lathe((0, -.04, .88), [(0, 0), (.52, 0), (.55, .03), (.55, .12), (.46, .13), (.16, .13), (.13, .19), (0, .2)], g_, 48), (0, -.04, .88)); [tube((x, 0, 1.52), (x * .9, 0, 1.36), .015, wood()) for x in (-.24, .24)]; tube((.45, .28, .1), (.68, .22, .8), .025, wood()); ball((.7, .22, .86), .09, flat("#c7483c"))
def cushion(): pillow((0, 0, .02), .4, .4, .1, flat("#c04038", "#942a26"), .35, .01); pillow((0, 0, .1), .22, .22, .05, flat("#e8b84a", "#c08a2a"), .35, .01)
def pillar():
    lathe((0, 0, 0), [(0, 0), (.36, 0), (.36, .12), (.27, .2), (.25, .3), (.23, H(116)), (.3, H(120)), (.36, H(124)), (0, H(124))], mat("#a8302a", "#7c1e1c"), 28)
    for z in (.3, .42, H(60), H(64), H(112)): lathe((0, 0, z), [(.25, 0), (.27, .03), (.25, .06)], gold(), 28)
# --- Barn ---
def haypile():
    for x, y, z, t in ((-.5, -.45, 0, 0), (.45, -.45, 0, 0), (-.5, .35, 0, 0), (-.05, -.45, .5, 4)):
        o = box(x - .44, x + .44, y - .32, y + .32, z, z + .48, mat("#e2bd58", "#b98c30", 1, scale=3, vary=.2), .05); [box(x + q - .02, x + q + .02, y - .325, y + .325, z - .002, z + .487, flat("#a8562e"), .004) for q in (-.22, .22)]
    tuft((.5, .4, 0), 20, .3, .4, "#e2bd58") if 0 else [tube((.45 + R.uniform(-.4, .4), .4 + R.uniform(-.3, .3), .02), (.45 + R.uniform(-.4, .4), .4 + R.uniform(-.3, .3), .1), .012, flat("#e2bd58", "#b98c30")) for _ in range(40)]
def trough():
    box(-1.42, 1.42, -.3, .3, .06, .14, wood); [box(-1.45, 1.45, y, y + .08, .1, .42, wood, .012) for y in (-.36, .28)]; [box(x, x + .08, -.34, .34, 0, .46, wood, .012) for x in (-1.45, -.04, 1.37)]
    [tube((R.uniform(-1.3, 1.3), R.uniform(-.24, .24), .3), (R.uniform(-1.3, 1.3), R.uniform(-.2, .2), .44), .014, flat("#a8b84a", "#d8b04a")) for _ in range(0)]; [ball((-1.2 + k * .2, .06 * math.sin(k * 2), .32), .13, flat(("#9ab04a", "#d8b850")[k % 2]), (1.1, 1.3, .7)) for k in range(13)]
def milking():
    lathe((-.2, .02, .26), [(0, 0), (.17, 0), (.18, .05), (0, .06)], wood(), 24); [tube((-.2 + .12 * math.cos(a), .02 + .12 * math.sin(a), 0), (-.2 + .08 * math.cos(a), .02 + .08 * math.sin(a), .28), .025, wood()) for a in (0, 2.1, 4.2)]
    lathe((.22, .1, 0), [(0, 0), (.14, 0), (.2, .3), (.17, .3), (0, .2)], steel(), 28); lathe((.22, .1, .22), [(0, 0), (.165, 0)], white(), 28); arc = [(.22 + .19 * math.cos(math.pi * k / 8), .1, .3 + .16 * math.sin(math.pi * k / 8)) for k in range(9)]; [tube(arc[k], arc[k + 1], .012, iron()) for k in range(8)]
def cans():
    for x, y in ((-.68, -.1), (-.2, -.18), (-.42, .22), (.3, -.1)): lathe((x, y, 0), [(0, 0), (.2, 0), (.21, .04), (.21, .5), (.12, .64), (.12, .74), (.16, .76), (.16, .8), (0, .82)], steel(), 32)
    lathe((.72, .1, 0), [(0, 0), (.16, 0), (.22, .3), (.19, .3), (0, .1)], flat("#4f8fb0", "#386e8c"), 26)
def stall():
    for y in (-.95, 0, .95): box(-.06, .06, y - .06, y + .06, 0, .86, wood, .015)
    for z in (.3, .62): box(-.03, .03, -.98, .98, z, z + .12, pale(1), .012)
# (tiles along x, tiles along y, height)
items = {
    **{"bed_" + c: (2, 1, 60) for c in ("teal", "rose", "gold", "plum")}, "wardrobe": (2, 1, 110), "meal": (2, 2, 40), "cook": (2, 1, 84), "diary": (1, 1, 60), "chestbox": (1, 1, 50), "photos": (1, 1, 70),
    "p_tea": (2, 1, 96), "p_star": (2, 1, 96), "p_crab": (2, 1, 92), "p_radio": (2, 1, 90), "p_seeds": (2, 1, 100), "p_scale": (2, 1, 76), "p_pets": (2, 1, 84), "p_herbs": (2, 1, 100), "p_jam": (2, 1, 110), "p_grind": (2, 1, 70), "p_guitar": (2, 1, 96), "p_pantry": (2, 1, 110), "p_nurse": (2, 1, 90), "p_orange": (2, 1, 80), "p_chair": (2, 1, 90), "p_rods": (2, 1, 110), "p_milk": (2, 1, 96), "p_flowers": (2, 1, 100),
    "buddha": (4, 3, 210), "offer": (2, 1, 70), "siamsi": (1, 1, 70), "gong": (2, 1, 110), "cushion": (1, 1, 30), "pillar": (1, 1, 160),
    "haypile": (2, 2, 70), "trough": (3, 1, 50), "milking": (1, 1, 50), "cans": (2, 1, 66), "stall": (1, 2, 70),
}


# --- Shells. name: w, d, wall height, wall, lower wall, floor, trim, back windows, left windows, style ---
teaks = (("#b9804e", "#99622f"), ("#94603a", "#744524"), ("#b07a46", "#8c5a2e"), ("#6a3c20", "#4a2712"))
reeds = (("#dcb878", "#bc9250"), ("#b98a50", "#966a34"), ("#b8854e", "#946236"), ("#7a5228", "#573718"))
shells = {
    "h_head": (8, 7, 92, *teaks, (4,), (1, 4), "board"), "h_daeng": (8, 7, 92, *reeds, (3,), (1, 4), "reed"),
    "h_chai": (8, 7, 92, ("#c9685a", "#a84c40"), ("#7a3028", "#5c201c"), ("#a87444", "#82552c"), ("#5a241c", "#401612"), (4,), (1, 4), "plain"),
    "h_piak": (8, 7, 92, *reeds, (3,), (1, 4), "reed"), "h_ma": (8, 7, 92, *reeds, (4,), (1, 4), "reed"),
    "h_seng": (8, 7, 92, ("#a9b078", "#8a925a"), ("#4f7a56", "#3a5c40"), ("#a9713f", "#85542a"), ("#5a3420", "#3e2212"), (4,), (1, 4), "board"),
    "h_kan": (8, 7, 92, ("#8e9cc4", "#707ea8"), ("#46547e", "#333e62"), ("#a87c50", "#845c34"), ("#3a3f5e", "#272b44"), (3,), (1, 4), "plain"),
    "h_ing": (8, 7, 92, ("#bfe0d8", "#9cc4bc"), ("#5fa3a0", "#458280"), ("#c4a478", "#a08258"), ("#3f7472", "#2b5453"), (4,), (1, 4), "board"),
    "h_ann": (8, 7, 92, ("#f0d6a8", "#dcba82"), ("#8fae8a", "#70906c"), ("#c09258", "#9a7040"), ("#7c5a34", "#5a3e20"), (3,), (1, 4), "plain"),
    "h_pha": (8, 7, 92, *teaks, (4,), (1, 4), "board"), "h_ton": (8, 7, 92, ("#a9bccb", "#8ca2b4"), ("#5a7288", "#435a70"), ("#a87c50", "#845c34"), ("#3f5264", "#2c3c4c"), (3,), (1, 4), "plain"),
    "h_bua": (8, 7, 92, ("#f2cfc0", "#dcae9c"), ("#b0686a", "#8f4e52"), ("#b98450", "#946236"), ("#7a4038", "#592a26"), (4,), (1, 4), "plain"),
    "h_fon": (8, 7, 92, ("#d8e8e2", "#bcd2ca"), ("#7fb0a4", "#639186"), ("#cdb084", "#aa8c60"), ("#5a8a7e", "#437066"), (3,), (1, 4), "plain"),
    "h_mei": (8, 7, 92, ("#e8a860", "#cb8a40"), ("#a83a2e", "#862820"), ("#a4703e", "#7e5228"), ("#6c261c", "#4e1712"), (4,), (1, 4), "plain"),
    "h_pim": (8, 7, 92, ("#cfbedd", "#b19cc4"), ("#8468a0", "#695082"), ("#a87c50", "#845c34"), ("#594270", "#412e54"), (3,), (1, 4), "plain"),
    "h_sai": (8, 7, 92, ("#a8ccc8", "#86aeaa"), ("#5a8a8c", "#43706f"), ("#c4a478", "#a08258"), ("#365e60", "#244546"), (4,), (1, 4), "board"),
    "h_lin": (8, 7, 92, ("#d4c88c", "#b8ab6c"), ("#7f8d4e", "#636f38"), ("#b98a54", "#94693a"), ("#5c5a30", "#42401e"), (3,), (1, 4), "board"),
    "h_mali": (8, 7, 92, ("#f0ece0", "#d8d2c0"), ("#a8c49c", "#88a87c"), ("#c8bca4", "#a89c84"), ("#4f8a68", "#37694c"), (1, 3, 5), (1, 3, 5), "plain"),
    "vihara": (14, 11, 128, ("#c04a3c", "#9c3028"), ("#f2ead4", "#d8ccac"), ("#b0583c", "#8a3f2a"), ("#d8a63a", "#a87820"), (2, 10), (2, 5, 8), "temple"),
    "barnroom": (12, 9, 110, ("#a8644a", "#86472f"), ("#7a3a2c", "#5c281e"), ("#c8a468", "#a48248"), ("#efe6d2", "#cfc3a6"), (1, 5, 9), (2, 6), "board"),
}
def shell(name):
    w, d, up, wall, low, fl, trim, bw, lw, style = shells[name]; W, D, wh = w / 2, d / 2, H(up); T = .12
    g = 2 if style == "board" else None; wm = mat(wall[0], wall[1], g, scale=1 if g else .5, edge=.15, vary=.16 if g else .05); lm = paint(*low); tm = paint(*trim) if style != "temple" else (lambda q=0: mat(*trim, rough=.35, metal=.3))
    box(-W, W, -D, D, -H(9), -.03, mat(trim[0], trim[1]), .02)
    if style == "temple":
        for i in range(w):
            for j in range(d): box(-W + i, -W + i + .985, -D + j, -D + j + .985, -.05, 0, mat(*(fl if (i + j) % 2 else ("#c87a54", "#a45a3a")), edge=.2, vary=.06), .008)
        box(-.95, .95, -D + 3.4, D - .1, 0, .02, flat("#9a2a28", "#7c1e1e"), .01); [box(x, x + .08, -D + 3.4, D - .1, .015, .03, gold(), .004) for x in (-.95, .87)]
    else:
        for j in range(round(d / .4)):
            x = -W - R.uniform(0, 2.2)
            while x < W:
                e = x + R.uniform(2, 3.4); a, b = max(-W, x), min(W, e); x = e; y = -D + j * d / round(d / .4)
                if b - a > .05: box(a, b - .008, y, y + .392, -.05, 0, lambda q=0: mat(fl[0], fl[1], q, edge=.3, vary=.16), .008)
        if name == "barnroom": [tube((x, y, .015), (x + R.uniform(-.2, .2), y + R.uniform(-.2, .2), .02), .012, flat("#e2bd58", "#c49a3c")) for x, y in ((R.uniform(-W + .3, W - .3), R.uniform(-D + .3, D - .3)) for _ in range(260))]
        else:
            c = flat(*low); lathe((1.0, -.5, 0), [(0, 0), (1.62, 0), (1.62, .02), (0, .02)], c, 56); lathe((1.0, -.5, .012), [(0, 0), (1.42, 0), (1.42, .02), (0, .02)], flat("#f0e0bc", "#dcc798"), 56); lathe((1.0, -.5, .024), [(0, 0), (1.3, 0), (1.3, .016), (0, .016)], c, 56)
    cane = [bamboo() for _ in range(3)]; tone = tm(); tm = lambda q=0: tone
    def wall_run(n, holes, put):
        x = 0
        for a, b in sorted(holes) + [(n, n)]:
            k = x; step = .5 if g or style == "reed" else 99
            while k < a - 1e-3: e = min(a, k + step); put(k, e, 0, wh, wm, 0); k = e
            if a < n: put(a, b, 0, H(38), wm, 0); put(a, b, H(76), wh, wm, 0)
            x = b
        k = 0
        while k < n - 1e-3: put(k, min(n, k + .5) - .01, .06, H(27), lm, .03); k += .5
        put(0, n, 0, .2, tm(), .06); put(0, n, H(26), H(30), tm(), .06); put(0, n, wh - .2, wh, tm(), .08)
        if style == "reed": # split bamboo, tied to rails
            q = 0
            while q < n - .02:
                if not any(a - .02 < q < b for a, b in holes): put(q, q + .07, H(30), wh - .2, cane[int(q * 12) % 3], .035)
                else: put(q, q + .07, H(80), wh - .2, cane[int(q * 12) % 3], .035)
                q += .083
        if style == "temple":
            put(0, n, wh - .5, wh - .34, tm(), .05); q = .5
            while q < n: put(q - .05, q + .05, H(84), H(96), tm(), .04); q += 1
        for a, b in holes:
            for z in ((a - .12, a, H(34), H(80)), (b, b + .12, H(34), H(80)), (a - .16, b + .16, H(76), H(81)), (a - .2, b + .2, H(33), H(38)), ((a + b) / 2 - .035, (a + b) / 2 + .035, H(38), H(76)), (a, b, H(56), H(58))): put(*z, tm(), .07)
            if style in ("plain", "board") and name != "barnroom": c = flat(*low); put(a - .1, a + .26, H(36), H(80), c, .1); put(b - .26, b + .1, H(36), H(80), c, .1)
    wall_run(w, [(i + .5, i + 2) for i in bw], lambda a, b, z0, z1, m, t: box(-W + a, -W + b, -D - T, -D + t, z0, z1, m, .006))
    wall_run(d, [(j + .5, j + 2) for j in lw], lambda a, b, z0, z1, m, t: box(-W - T, -W + t, -D + a, -D + b, z0, z1, m, .006))
    box(-W - .02, -W + .16, -D - .02, -D + .16, 0, wh, tm()); x = 5 - W # the door is between tiles 4 and 5
    if style != "temple": box(x - .9, x + .9, D - .9, D - .06, 0, .03, flat(*trim), .02); box(x - .72, x + .72, D - .76, D - .2, .02, .036, flat("#d9b070", "#b98a48"), .01)
    shoot(OUT("shell_" + name), w, d, up + (w + d) * 6 + 10, res=2.5, samples=20, line=.45)


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    OUT = lambda n: os.path.join(out, n + ".png")
    for name in sys.argv[2:]:
        reset()
        try:
            if name.startswith("shell_"): shell(name[6:])
            else: w, d, tall = items[name]; globals()[name](); shoot(OUT(name), w, d, tall, res=3, samples=32, line=.55)
        except Exception as e:
            import traceback; traceback.print_exc(); print("FAILED", name)

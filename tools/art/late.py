"""Late goals on the farm: the homestay (4 x 3 tiles) and the flower field (5 x 5) in its three seasons."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from farm import *
import zones as Z

OUT = None


def homestay():
    """Raised wooden guest house with a front porch, a tiled roof, a hammock and lanterns."""
    dirt(2.02, 1.52, straw=120, tufts=12)
    for x in (-1.6, -.55, .5, 1.55):
        for y in (-1.05, 0, 1.1): box(x - .1, x + .1, y - .1, y + .1, 0, .1, stone(), .02); box(x - .06, x + .06, y - .06, y + .06, .08, .52, deep, .02)
    for i in range(22): box(-1.72 + i * .156, -1.72 + i * .156 + .148, -1.16, 1.2, .5, .56, wood, .01)
    box(-1.74, 1.74, 1.16, 1.22, .42, .54, deep); box(1.68, 1.74, -1.16, 1.2, .42, .54, deep)
    f, w = .56, 1.72
    box(-1.5, 1.44, -1.02, .28, f, w - .02, mat("#4a2c1a", edge=0))
    cream = lambda g=0: mat("#f2dcae", "#d4b57c", g)
    plank_wall(0, .30, -1.52, 1.46, f, w, pale, gap=((-.32, .30, 1.44),)); board_wall(1, 1.46, -1.04, .30, f, w, cream, .16)
    for x in (-1.52, -.36, .34, 1.46): box(x - .045, x + .045, .30, .38, f, w, deep)
    for x in (-1.08, .74):
        box(x, x + .42, .33, .37, .90, 1.44, mat("#ffd98a", glow=.35, edge=0)); box(x + .19, x + .23, .36, .39, .90, 1.44, deep, .006); box(x, x + .42, .36, .39, 1.15, 1.19, deep, .006)
        for q in (x - .15, x + .43): box(q, q + .14, .35, .41, .86, 1.48, mat("#3f8a78", "#2a6457", 2))
        box(x - .06, x + .48, .36, .48, .78, .85, wood); [ball((x + .04 + k * .09, .43, .89), .055, mat(("#f27a9a", "#fff2d8", "#f2b43a")[k % 3], edge=0)) for k in range(5)]
    for y in (-.62,): box(1.47, 1.51, y - .22, y + .22, .92, 1.42, mat("#ffd98a", glow=.35, edge=0)); box(1.50, 1.53, y - .02, y + .02, .92, 1.42, deep, .006); box(1.50, 1.54, y - .28, y + .28, .85, .92, deep)
    box(-.31, .29, .10, .14, f, 1.44, mat("#5a3420", edge=0)); beam((.29, .38, 1.0), (.52, .72, 1.0), .04, .86, mat("#8a4b28", "#5d2f18", 2))
    # Porch: posts, rail, hammock, table.
    for x in (-1.62, -.58, .56, 1.62): box(x - .05, x + .05, 1.08, 1.18, f, 1.62, deep)
    for a, b in ((-1.62, -.58), (.56, 1.62)):
        for z in (.78, .98): box(a, b, 1.11, 1.15, z, z + .045, wood)
        n = 6
        for k in range(1, n): box(a + (b - a) * k / n - .016, a + (b - a) * k / n + .016, 1.115, 1.145, f, .98, pale, .005)
    n = 12; vs = []
    for i in range(n + 1):
        t = i / n; x = .62 + .92 * t; z = 1.22 - .42 * math.sin(math.pi * t) ** .8
        for y in (.58, .92): vs.append(P((x, y, z + (.05 if 0 < i < n else 0) * (1 if y > .8 else 0))))
    o = obj(vs, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], mat("#d8523e", "#f0c46a", 0, scale=.6), True); o.modifiers.new("s", "SOLIDIFY").thickness = .03
    lathe((-1.1, .74, f), [(0, 0), (.05, 0), (.04, .24), (0, .24)], deep()); lathe((-1.1, .74, f + .24), [(0, 0), (.24, 0), (.24, .04), (0, .05)], pale()); lathe((-1.1, .74, f + .29), [(0, 0), (.05, 0), (.07, .08), (0, .07)], mat("#4c8a6a", rough=.35))
    for x in (-1.42, -.78): lathe((x, .78, f), [(0, 0), (.11, 0), (.12, .14), (.11, .17), (0, .18)], mat("#c89a4a", "#8f6426", scale=3))
    # Steps in the middle.
    for i in range(3): box(-.42, .42, 1.2 + i * .15, 1.2 + (i + 1) * .15 + .03, 0, .44 - i * .14, wood, .02)
    # Roof: clay tiles, ridge along x, the front slope reaching over the porch.
    ze, zr = 1.52, 2.62
    gable(1.44, -1.06, 1.12, 1.62, .84, cream)
    Z.tiles(-1.86, 1.86, [(.0, zr), (.55, 2.12), (1.0, 1.78), (1.42, ze + .04)], ("#d9703c", "#a8441f"), rows=9)
    Z.tiles(-1.86, 1.86, [(.0, zr), (-.55, 2.12), (-1.24, ze + .1)], ("#d9703c", "#a8441f"), rows=6)
    for s_, y in ((1, 1.42), (-1, -1.24)): beam((1.88, 0, zr + .03), (1.88, y, ze + (.06 if s_ > 0 else .12)), .06, .13, pale); beam((-1.88, 0, zr + .03), (-1.88, y, ze + (.06 if s_ > 0 else .12)), .06, .13, pale)
    beam((-1.92, 0, zr + .05), (1.92, 0, zr + .05), .13, .09, deep)
    beam((1.88, -.05, zr + .02), (1.92, .02, zr + .34), .05, .08, pale)
    for x in (-1.1, 1.1): Z.lantern(x, 1.2, 1.16)
    # Sign, pots, sandals, bicycle-free path stones.
    beam((-1.9, 1.62, 0), (-1.9, 1.62, .78), .06, .06, deep); beam((-1.28, 1.62, 0), (-1.28, 1.62, .78), .06, .06, deep); box(-2.0, -1.18, 1.60, 1.66, .46, .82, pale, .03)
    box(-1.86, -1.72, 1.66, 1.675, .55, .72, mat("#3f8a78", edge=0), .005); plateau([(-1.90, .70), (-1.68, .70), (-1.79, .80)], 1.668, .015, mat("#c94a34", edge=0), .003); box(-1.60, -1.30, 1.66, 1.675, .66, .70, deep, .004); box(-1.60, -1.38, 1.66, 1.675, .57, .61, deep, .004)
    Z.pot(-.72, 1.50, 1.0); Z.pot(.72, 1.50, 1.0, ("#ffd23c", "#fff6e4", "#f0b02e")); Z.pot(1.7, 1.42, .9, ("#f59ac0", "#fff6e4", "#e0559a"))
    shoot(OUT("homestay"), 4, 3, 140, shadow=True)


def _flowers(kind):
    """Five rows of flowers between grassy paths, with a low fence corner and a bench."""
    heads = {0: ("#ffb21f", "#ff8a1c", "#ffd24a"), 1: ("#f27ab0", "#fbd3e4", "#c94f9a"), 2: ("#ffcf2e", "#ffbf1a", "#ffdf66")}[kind]
    dirt(2.42, 2.42, straw=0, tufts=30, stones=14, color=("#a87a4c", "#7d5530"))
    for r in range(5):
        y = -1.9 + r * .95
        lathe_row = box(-2.1, 2.1, y - .27, y + .27, 0, .10, mat("#8a5c36", "#5f3b20", scale=2, edge=0), .05); lathe_row["soft"] = 1
        for i in range(17 if kind < 2 else 12):
            n = 17 if kind < 2 else 12; x = -2.0 + 4.0 * i / (n - 1) + R.uniform(-.05, .05); yy = y + R.uniform(-.09, .09); h = R.uniform(.26, .36) if kind < 2 else R.uniform(.52, .68)
            tuft((x, yy, .08), h, 14, ("#6fae3e", "#3c7a2a"), .75, .04)
            if kind == 2:  # sunflowers look at the light
                c = P((x, yy, .1 + h)); lathe((x, yy, .08), [(.018, 0), (.014, h), (0, h)], mat("#5a9a34", edge=0), 6)
                for j in range(11): a = j * math.tau / 11; b = ball((x + .12 * math.cos(a), yy + .07 + .035 * math.sin(a), .12 + h + .105 * math.sin(a)), .05, mat(heads[j % 3], edge=0), (1, .45, 1))
                ball((x, yy + .09, .12 + h), .075, mat("#6b3c1c", "#43230f", scale=3, edge=0), (1, .5, 1))
            else:
                for j in range(4 if kind == 0 else 5):
                    q = (x + R.uniform(-.12, .12), yy + R.uniform(-.10, .14), .10 + h * R.uniform(.72, 1.12)); c = R.choice(heads)
                    if kind == 0: ball(q, R.uniform(.05, .075), mat(c, "#e0701a", scale=3, edge=0), (1, 1, .72), .5)
                    else:
                        for t in range(5): a = t * math.tau / 5; ball((q[0] + .042 * math.cos(a), q[1] + .03 * math.sin(a), q[2] + .02 * math.sin(a)), .032, mat(c, edge=0), (1, 1, .5))
                        ball((q[0], q[1] + .02, q[2] + .015), .024, mat("#ffd23c", edge=0))
    for a, b in (((-2.36, -2.36), (2.36, -2.36)), ((-2.36, -2.36), (-2.36, 2.36))):
        for k in range(8): t = k / 7; x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; box(x - .04, x + .04, y - .04, y + .04, 0, .46, Z.white, .02)
        for z in (.2, .36): beam((*a, z), (*b, z), .035, .06, Z.white)
    shoot(OUT("flowers%d" % kind), 5, 5, 84, shadow=False)


def flowers0(): _flowers(0)
def flowers1(): _flowers(1)
def flowers2(): _flowers(2)


# --- What the village fund pays for (dreams.js) ---
def solarlamp():
    lathe((0, 0, 0), [(0, 0), (.16, 0), (.16, .07), (.07, .12), (0, .12)], stone()); lathe((0, 0, .1), [(.05, 0), (.036, 1.55), (0, 1.55)], mat("#4a6b62", "#2f4a44", edge=.2), 12)
    beam((0, 0, 1.58), (.42, .12, 1.66), .045, .045, mat("#4a6b62", "#2f4a44")); box(.28, .56, .04, .20, 1.56, 1.62, mat("#e8e4d4", edge=.2), .02); box(.30, .54, .055, .185, 1.52, 1.565, mat("#fff2b4", "#ffc95a", glow=1.6, edge=0), .01)
    obj([P(q) for q in ((-.30, -.20, 1.72), (.24, -.20, 1.72), (.24, .20, 1.56), (-.30, .20, 1.56))], [(0, 1, 2, 3)], mat("#24405e", "#16283f", 2, rough=.2, scale=5), True).modifiers.new("s", "SOLIDIFY").thickness = .035
    for x in (-.32, .26): beam((x, -.21, 1.735), (x, .21, 1.575), .03, .05, steel())
    shoot(OUT("solarlamp"), .8, .6, 72)


def playground():
    dirt(1.7, 1.25, straw=0, tufts=10, color=("#d9b070", "#b0844c"))
    red, blue, yel, grn = (mat(a, b, rough=.45, edge=.3) for a, b in (("#dd4a36", "#ac3022"), ("#3f8fb8", "#2a6a8c"), ("#f2b93a", "#cc8f1e"), ("#5aa15a", "#3c7a3e")))
    # Swing for two.
    for x in (-1.42, -.18):
        for y in (-.42, .42): tube((x, 0, 1.36), (x, y, .02), .04, red)
    tube((-1.5, 0, 1.36), (-.1, 0, 1.36), .045, red)
    for x, c, y in ((-1.08, yel, .10), (-.52, blue, -.08)):
        for q in (-.13, .13): tube((x + q, 0, 1.34), (x + q, y, .44), .013, iron())
        box(x - .17, x + .17, y - .08, y + .08, .40, .44, c, .015)
    # Slide.
    for x in (.42, .82):
        for y in (-.92, -.42): tube((x, y, 0), (x, y, 1.22 if y < -.5 else 1.22), .035, blue)
    box(.40, .84, -.94, -.40, .80, .85, yel, .02); [box(.40, .44, -.94, -.40, .98 + k * .12, 1.01 + k * .12, blue, .008) for k in range(2)]
    n = 9; vs = []
    for i in range(n + 1): t = i / n; y = -.40 + 1.36 * t; z = .84 - .74 * t ** .9 if t < .92 else .14; vs += [P(q) for q in ((.44, y, z + .13), (.47, y, z), (.77, y, z), (.80, y, z + .13))]
    o = obj(vs, [(4 * i + k, 4 * i + k + 1, 4 * i + k + 5, 4 * i + k + 4) for i in range(n) for k in range(3)], red, True); o.modifiers.new("s", "SOLIDIFY").thickness = .03
    ladder(.62, -1.10, .02, -.95, .82, .3, yel, 4)
    # Spring horse and a ball.
    lathe((1.28, .30, 0), [(.09, 0), (.06, .05), (.09, .1), (.06, .15), (.09, .2), (0, .22)], iron()); ball((1.28, .30, .34), .15, grn, (1.7, .8, .8)); beam((1.44, .30, .36), (1.56, .30, .62), .10, .10, grn); ball((1.62, .30, .64), .09, grn, (1.4, .8, .8)); tube((1.50, .18, .54), (1.50, .42, .54), .02, yel)
    ball((-.2, .86, .10), .10, mat("#f6f0e0", "#dd4a36", 2, scale=3))
    shoot(OUT("playground"), 3.4, 2.6, 92)


def cliniccar():
    wh = mat("#f7f3e6", "#dcd6c2", rough=.35, edge=.25, vary=.04); teal = mat("#2f9a8c", "#1f7468", rough=.4, edge=.2); glass_ = mat("#6fa7b8", "#3d7083", rough=.12, edge=.1)
    for y in (-.44,): [wheel(x, y, .20, .13, steel()) for x in (-.72, .70)]
    pts = [(-1.18, .24), (1.10, .24), (1.20, .34), (1.20, .60), (.98, .68), (.72, 1.12), (.60, 1.18), (-1.12, 1.18), (-1.20, 1.08)]
    shell(pts, -.46, .46, wh, .05)
    box(-1.19, 1.19, .455, .475, .46, .58, teal, .01); box(-1.215, -1.195, -.44, .44, .46, .58, teal, .01)
    for a, b in ((-1.02, -.52), (-.44, .02)): box(a, b, .45, .475, .74, 1.05, glass_, .02)
    obj([P(q) for q in ((.10, .478, .74), (.80, .478, .74), (.62, .478, 1.06), (.10, .478, 1.06))], [(0, 1, 2, 3)], glass_, True)
    obj([P(q) for q in ((.995, -.38, .715), (.995, .38, .715), (.745, .36, 1.10), (.745, -.36, 1.10))], [(0, 1, 2, 3)], glass_, True)
    box(.055, .075, .462, .48, .30, 1.10, mat("#b8b3a2", edge=0), .003); box(.14, .24, .47, .50, .66, .69, steel(), .008)
    red = mat("#d43c30", edge=0); box(-.80, -.72, .474, .488, .26, .45, red, .004); box(-.86, -.66, .474, .488, .32, .39, red, .004)
    box(-.24, .12, -.20, .20, 1.18, 1.23, steel(), .02); box(-.22, -.08, -.17, .17, 1.22, 1.33, mat("#e24a3a", glow=.35, edge=0), .03); box(-.04, .10, -.17, .17, 1.22, 1.33, mat("#4a86d8", glow=.35, edge=0), .03)
    for y in (-.32, .32): ball((1.20, y, .50), .075, mat("#fff2c0", glow=.7, edge=0), (.5, 1, 1))
    box(1.17, 1.25, -.46, .46, .24, .33, steel(), .02)
    for x in (-.72, .70): wheel(x, .44, .20, .13, steel())
    shoot(OUT("cliniccar"), 2.7, 1.3, 76)


def studyboard():
    """Notice board of the school fund with a little roof, a book box and a globe."""
    for x in (-.72, .72): box(x - .05, x + .05, -.05, .05, 0, 1.42, deep)
    box(-.68, .68, -.03, .03, .52, 1.24, mat("#2f6a50", "#204a38", scale=2, edge=.1), .01)
    for a, b, c, d in ((-.74, .74, 1.22, 1.29), (-.74, .74, .47, .54)): box(a, b, -.045, .05, c, d, pale, .01)
    for i in range(4): box(-.58 + i * .31, -.58 + i * .31 + .23, .035, .045, .80 - (i % 2) * .1, 1.12 - (i % 2) * .08, mat(("#fff6df", "#ffe39a", "#fbd3dc", "#d6ecd8")[i], edge=0), .004)
    for i in range(3): box(-.42 + i * .3, -.24 + i * .3, .035, .045, .58, .61, mat("#f4f1e2", edge=0), .003)
    Z.tiles(-.92, .92, [(.0, 1.62), (.36, 1.36)], ("#4d8aa0", "#2f6074"), rows=3); Z.tiles(-.92, .92, [(.0, 1.62), (-.36, 1.36)], ("#4d8aa0", "#2f6074"), rows=3); beam((-.95, 0, 1.64), (.95, 0, 1.64), .07, .06, deep)
    box(-.62, .10, .30, .60, 0, .26, wood, .02)
    for i in range(7): box(-.56 + i * .088, -.56 + i * .088 + .072, .36, .54, .24, .42 + (i % 3) * .035, mat(("#c94a34", "#e2a53a", "#3f7f9a", "#5f9a42", "#8a5aa0", "#d8762a", "#3a6a5a")[i], edge=.1), .006)
    lathe((.44, .42, 0), [(0, 0), (.13, 0), (.05, .05), (.03, .12), (0, .12)], deep()); ball((.44, .42, .27), .15, mat("#5aa7c8", "#6fae55", 0, scale=2.6, edge=0))
    shoot(OUT("studyboard"), 1.9, 1.3, 78)


def fairhall():
    """Open hall by the road where the village sells its goods."""
    dirt(1.95, 1.45, straw=60, tufts=10)
    box(-1.72, 1.72, -1.16, 1.16, 0, .12, mat("#c9a47c", "#a37c56", scale=1.4), .02)
    for x in (-1.6, 0, 1.6):
        for y in (-1.04, 1.04): box(x - .07, x + .07, y - .07, y + .07, .1, 1.5, deep); box(x - .11, x + .11, y - .11, y + .11, .1, .22, stone(), .02)
    for y in (-1.04, 1.04): box(-1.7, 1.7, y - .05, y + .05, 1.44, 1.56, deep)
    for i, (x, k) in enumerate(((-1.36, "tomato"), (-.70, "mango"), (.12, "pumpkin"), (.80, "cabbage"))):
        box(x, x + .6, .10, .62, .12, .52, pale, .02); crate(x + .02, x + .58, .12, .60, .52, k, .14, .075)
    box(-1.5, 1.5, -.92, -.60, .12, .60, wood, .02)
    for i in range(9): lathe((-1.36 + i * .34, -.76, .60), [(0, 0), (.08, 0), (.095, .06), (.09, .17), (.06, .2), (.075, .25), (0, .26)], mat(("#c4452e", "#d99a2f", "#7a9a3c", "#e2c27c", "#8a4a78")[i % 5], rough=.25))
    gable(1.62, -1.04, 1.04, 1.52, .62, pale)
    Z.tiles(-1.95, 1.95, [(.0, 2.36), (.6, 1.94), (1.36, 1.5)], ("#4f9a6a", "#2f7048"), rows=9); Z.tiles(-1.95, 1.95, [(.0, 2.36), (-.6, 1.94), (-1.36, 1.5)], ("#4f9a6a", "#2f7048"), rows=6)
    for s_ in (1, -1): beam((1.97, 0, 2.38), (1.97, 1.38 * s_, 1.5), .06, .13, pale)
    beam((-2.0, 0, 2.40), (2.0, 0, 2.40), .12, .09, deep)
    for i in range(7): x = -1.5 + i * .5; obj([P(q) for q in ((x - .11, 1.12, 1.44), (x + .11, 1.12, 1.44), (x, 1.12, 1.22))], [(0, 1, 2)], mat(("#e2523c", "#f2b93a", "#4f9fc4")[i % 3], edge=0), True)
    shoot(OUT("fairhall"), 4, 3, 122)


def pack(folder):
    """Buildings one by one, the fund's things in one sheet; prints the zoneArt lines for dreams.js."""
    from PIL import Image
    docs = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../docs/assets")
    for n in ("homestay", "flowers0", "flowers1", "flowers2"): Image.open(os.path.join(folder, n + ".png")).save(os.path.join(docs, "farm_%s.webp" % n), quality=86, method=6)
    x, cut = 0, []
    for n, tall in (("fairhall", 122), ("playground", 92), ("cliniccar", 76), ("studyboard", 78), ("solarlamp", 72)):
        im = Image.open(os.path.join(folder, n + ".png")); b = im.getchannel("A").point(lambda v: 255 * (v > 6)).getbbox()
        print('  %s: ["fund_props", %d, 0, %d, %d, %d, %d, %s],' % (n, x, b[2] - b[0], b[3] - b[1], round(im.width / 2 - b[0]), tall * 3 - b[1], round((b[2] - b[0]) / 3, 1))); cut.append((im.crop(b), x)); x += b[2] - b[0] + 4
    sheet = Image.new("RGBA", (x, max(i.height for i, _ in cut))); [sheet.paste(i, (q, 0)) for i, q in cut]; sheet.save(os.path.join(docs, "fund_props.webp"), quality=86, method=6)


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    OUT = lambda n: os.path.join(out, n + ".png")
    if sys.argv[2:] == ["pack"]: pack(out); sys.exit()
    for name in sys.argv[2:]:
        reset(); globals()[name]()

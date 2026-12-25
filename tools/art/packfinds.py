"""Packs the collection and the cave: python tools/art/packfinds.py FINDSDIR CAVEDIR (needs Pillow, numpy).
Writes finds.webp, cave_props.webp, cave_floor.webp and docs/js/caveatlas.js."""
import sys, os, re, json
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); docs = os.path.join(here, "../../docs"); finds, cave = sys.argv[1:3]
names = ["w%d" % i for i in range(17)] + ["b%d" % i for i in range(16)] + ["r%d" % i for i in range(14)]
sheet = Image.new("RGBA", (8 * 96, 6 * 96))
for i, n in enumerate(names): sheet.paste(Image.open(os.path.join(finds, n + ".png")).resize((96, 96), Image.LANCZOS), (i % 8 * 96, i // 8 * 96))
sheet.save(os.path.join(docs, "assets/finds.webp"), quality=88, method=6)

src = open(os.path.join(here, "cave.py"), encoding="utf8").read(); items = eval(src[src.index("items = {") + 8:src.index("}\n", src.index("items = {")) + 1])
cut = []
for name, (w, d, tall) in items.items():
    im = Image.open(os.path.join(cave, name + ".png")); x0, y0, x1, y1 = im.getchannel("A").point(lambda v: 255 * (v > 6)).getbbox()
    cut.append((name, im.crop((x0, y0, x1, y1)), im.width / 2 - x0, tall * 3 - y0))
cut.sort(key=lambda c: -c[1].height); x = y = row = 0; spots = {}
for name, im, ax, ay in cut:
    if x + im.width > 1500: x = 0; y += row + 4; row = 0
    spots[name] = [x, y, im.width, im.height, round(ax), round(ay)]; x += im.width + 4; row = max(row, im.height)
sheet = Image.new("RGBA", (1500, y + row))
for name, im, *_ in cut: sheet.paste(im, tuple(spots[name][:2]))
sheet.save(os.path.join(docs, "assets/cave_props.webp"), quality=84, method=6)
with open(os.path.join(docs, "js/caveatlas.js"), "w", encoding="utf8") as f:
    f.write("// Made by tools/art/packfinds.py; same numbers as in propatlas.js.\npropAtlas.cave_props = {\n" + "".join("  %s: %s,\n" % (k, json.dumps(v)) for k, v in sorted(spots.items())) + "};\n")

# A floor that repeats without a seam: noise made of whole waves, and stones that wrap round.
N = 640; rng = np.random.default_rng(4)
def waves(lo, hi):
    q = np.fft.fft2(rng.standard_normal((N, N))); fx = np.fft.fftfreq(N) * N; r = np.hypot(fx[None], fx[:, None] * .55); out = np.real(np.fft.ifft2(q * ((r >= lo) & (r <= hi)))); return out / out.std()
big, mid, fine = waves(1, 5), waves(8, 26), waves(60, 150)
yy, xx = np.mgrid[0:N, 0:N]; px, py = rng.random(70) * N, rng.random(70) * N; d = np.full((2, N, N), 1e9)
wx, wy = xx + mid * 5, yy + np.roll(mid, 200, 0) * 3
for a, b in zip(px, py):
    u = np.abs(wx - a) % N; v = np.abs(wy - b) % N; e = np.hypot(np.minimum(u, N - u), np.minimum(v, N - v) * 2)
    near = e < d[0]; d[1] = np.where(near, d[0], np.minimum(d[1], e)); d[0] = np.where(near, e, d[0])
gap = d[1] - d[0]; crack = np.clip(1 - gap / 7, 0, 1); lip = np.clip(1 - np.abs(gap - 11) / 6, 0, 1)
v = .60 + big * .035 + mid * .04 + fine * .025 - crack * .24 + lip * .05 - np.clip(d[0] / 900, 0, .06)
rgb = np.clip(v, 0, 1)[..., None] * np.array([255, 238, 218]); Image.fromarray(rgb.astype(np.uint8)).save(os.path.join(docs, "assets/cave_floor.webp"), quality=80, method=6)

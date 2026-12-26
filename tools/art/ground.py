"""Paints the ground of every village scene over transparent grass: python3 tools/art/ground.py [scene ...]
Reads docs/js/townzones.js, writes docs/assets/zone_<id>.webp (1.5 picture pixels per game pixel)."""
import sys, os, json, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

K = 1.5
docs = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../docs")
src = open(os.path.join(docs, "js/townzones.js"), encoding="utf8").read()
zones = json.loads(src[src.index("{", src.index("const townZones")):src.rindex("}") + 1])


def field(w, h, cell, rng, octaves=3):
    """Smooth noise, about -1 to 1."""
    out = np.zeros((h, w), np.float32); amp = 1; total = 0
    for _ in range(octaves):
        a = rng.random((max(2, int(h / cell) + 3), max(2, int(w / cell) + 3))).astype(np.float32) * 2 - 1
        out += np.asarray(Image.fromarray(a).resize((w, h), Image.BICUBIC)) * amp; total += amp * .7; amp *= .5; cell = max(2, cell / 2)
    return np.clip(out / total, -1, 1)


photos = {n: np.asarray(Image.open(os.path.join(docs, "../art/photos", n + ".png"))).astype(np.float32) / 127.5 - 1 for n in ("road", "slab", "soil", "sand")}


def real(name, xx, yy, tiles):
    """Detail of a real surface (photos.py), -1 to 1, lying flat on the ground; it repeats every so many game tiles."""
    a = photos[name]; n = len(a); u, v = (xx / 24 + yy / 12) / 2 / tiles * n, (yy / 12 - xx / 24) / 2 / tiles * n
    i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - i, v - j; at = lambda p, q: a[q % n, p % n]
    return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g


def soft(mask, blur, noise, wobble):
    """Organic outline: 0 to 1 depth inside the shape, .5 at its edge."""
    m = np.asarray(mask.filter(ImageFilter.GaussianBlur(blur * K))).astype(np.float32) / 255
    return np.clip(m + noise * wobble, 0, 1)


def paint(zid, z):
    W, H = round(z["w"] * K), round(z["h"] * K); rng = np.random.default_rng(sum(map(ord, zid))); rnd = random.Random(zid)
    rgb = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32)
    n1, n2, n3 = field(W, H, 60 * K, rng), field(W, H, 14 * K, rng), field(W, H, 4 * K, rng, 2)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
    C = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    def lay(depth, colour, lo=.44, hi=.56):
        k = np.clip((depth - lo) / (hi - lo), 0, 1); k3 = k[..., None]
        a = k + al * (1 - k); rgb[:] = (colour * k3 + rgb * (al * (1 - k))[..., None]) / np.maximum(a, 1e-3)[..., None]; al[:] = a
    def blank(): im = Image.new("L", (W, H)); return im, ImageDraw.Draw(im)
    def line(d, pts, w):
        q = [(pts[i] * K, pts[i + 1] * K) for i in range(0, len(pts), 2)]; r = w * K / 2
        d.line(q, fill=255, width=round(w * K), joint="curve")
        for x, y in q: d.ellipse((x - r, y - r * .9, x + r, y + r * .9), fill=255)
    def oval(d, x, y, rx, ry): d.ellipse(((x - rx) * K, (y - ry) * K, (x + rx) * K, (y + ry) * K), fill=255)
    def mixc(a, b, t): return C(a) + (C(b) - C(a)) * np.clip(t, 0, 1)[..., None]

    # Shade under everything that stands.
    im, d = blank()
    flat = {"pavilion", "boat"}
    for name, x, y, k, a, b in z["props"]:
        if name in flat: continue
        if a <= 1: oval(d, x + 7, y + 2, 30 * k, 13 * k)
        else: d.polygon([((x + 10 + (p - q) * 24) * K, (y + 6 + (p + q) * 12) * K) for p, q in ((-a / 2, -b / 2), (a / 2, -b / 2), (a / 2, b / 2), (-a / 2, b / 2))], fill=255)
    shade = np.asarray(im.filter(ImageFilter.GaussianBlur(9 * K))).astype(np.float32) / 255

    # Sand, then dirt roads, then paving.
    if z.get("sand"):
        im, d = blank(); [oval(d, *q) for q in z["sand"]]; q = soft(im, 14, n1 * .6 + n2 * .4, .22)
        lay(q, mixc("#f6dfa0", "#e6c27c", .45 + n2 * .35 + n3 * .3) * (1 + .09 * real("sand", xx, yy, 6))[..., None] - (np.clip(1 - np.abs(q - .52) * 9, 0, 1) * 34)[..., None])
    im, d = blank(); [line(d, r[1:], r[0]) for r in z.get("roads", [])]; [oval(d, *q) for q in z.get("plaza", [])]
    road = soft(im, 7, n1 * .35 + n2 * .65, .20); worn = field(W, H, 34 * K, rng)
    dirt = mixc("#f2cb88", "#d8a059", .42 + n2 * .28 + n3 * .30 + worn * .25)
    # Trodden smooth in the middle, stones and cracks towards the edges.
    trod = 1 - .35 * np.clip((road - .62) * 3, 0, 1); dirt = dirt * (1 + .34 * trod * real("road", xx + n1 * 5, yy, 9))[..., None]
    lay(road, dirt - (np.clip(1 - np.abs(road - .50) * 8, 0, 1) * 46 + np.clip(1 - (road - .5) * 3.2, 0, 1) * 20)[..., None], .43, .53)
    paved = np.zeros((H, W), np.float32)
    if z.get("stone"):
        im, d = blank(); [oval(d, *q) for q in z["stone"]]; paved = soft(im, 6, n2, .12)
        u, v = (xx / 24 + yy / 12) / 2, (yy / 12 - xx / 24) / 2; u += .04 * n2; row = np.floor(v); u2 = u + .5 * (row % 2)
        fu, fv = u2 % 1, v % 1; edge = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv))
        idv = np.sin(np.floor(u2) * 12.99 + row * 78.23) * 43758.5; idv = idv - np.floor(idv)
        slab = mixc("#e6d6b8", "#c4ae8b", .15 + idv * .6 + n3 * .3); slab -= (np.clip(1 - edge / .06, 0, 1) * 58)[..., None]; slab += (np.clip(1 - np.abs(edge - .10) / .04, 0, 1) * 12)[..., None]; slab = slab * (1 + .10 * real("sand", xx, yy, 3.4))[..., None]
        lay(paved, slab - (np.clip(1 - np.abs(paved - .5) * 7, 0, 1) * 40)[..., None], .46, .52)
    # Rice plots.
    for x, y, a, b in z.get("fields", []):
        p, q = ((xx - x) / 24 + (yy - y) / 12) / 2, ((yy - y) / 12 - (xx - x) / 24) / 2
        inside = np.minimum(a / 2 - np.abs(p), b / 2 - np.abs(q)); lay(inside + n2 * .05 + .5, mixc("#a7793f", "#7f5628", .4 + n2 * .4) * (1 + .28 * real("soil", xx, yy, 4))[..., None], .42, .56)
        rows = np.abs(((q * 2.6 + n2 * .06) % 1) - .5) * 2; tick = np.sin(p * 46 + np.floor(q * 2.6) * 2 + n3) * .5 + .5
        crop = mixc("#5f8f4c", "#4f86a0", rows * .9); crop = np.where((rows < .5)[..., None], mixc("#9fd04a", "#5c982f", tick * .7 + rows), crop)
        lay(inside + n2 * .03 + .22, crop, .47, .53)
    # Water, a step lower than its bank.
    depth = np.zeros((H, W), np.float32); im, d = blank(); sea = None
    for q in z.get("water", []):
        if q[0] == "pond": oval(d, *q[1:])
        elif q[0] == "sea": sea = q[1]; d.rectangle((0, (sea + 6) * K, W, H), fill=255)
        else: line(d, q[2:], q[1])
    if z.get("water"):
        if sea:
            top = sea + 16 * np.sin(xx / 150) + 9 * np.sin(xx / 61 + 1) - 26 * ((xx / z["w"]) - .5); depth = np.clip((yy - top) / 90 + .5, 0, 1)
            lay(np.clip((yy - top) / 40 + 1.05, 0, 1), mixc("#d9b271", "#c39a5b", .5 + n2 * .3), .3, .8)
        else:
            depth = soft(im, 5, n2, .10); up = np.roll(depth, round(9 * K), 0)
            lay(np.maximum(depth, soft(im, 11, n2, .2)), mixc("#9a7040", "#6f4d2a", .4 + n2 * .5), .30, .42)
            k = np.clip((depth - .47) / .05, 0, 1)
        deep = np.clip((depth - .5) * (2.2 if sea else 1.9), 0, 1); w = mixc("#66d3cf", "#1f8fa6", deep * .9 + n1 * .18 + n2 * .08)
        r = np.sin((yy * 1.0 + n1 * 16 + 5 * np.sin(xx / 34)) / (7.5 if sea else 6)) ; glint = np.clip((r - .86) * 7, 0, 1) * np.clip(n2 * 2.4 + .1, 0, 1); w += (glint * 60)[..., None]
        if not sea: w -= (np.clip(1 - (depth - np.minimum(depth, up)) * 0 - np.clip((up - .3) * 5, 0, 1), 0, 1) * 44)[..., None]  # shade of the far bank
        w += (np.clip(1 - np.abs(depth - (.53 if not sea else .56)) * (26 if not sea else 13), 0, 1) * (70 if not sea else 90))[..., None]
        if sea: w += (np.clip(1 - np.abs(depth - .74 - n2 * .05) * 20, 0, 1) * 46)[..., None]
        lay(depth, w, .485, .515)
    wet = depth > .5
    a0 = np.maximum(al, shade * .42 * (~wet)); keep = (al / np.maximum(a0, 1e-3))[..., None]
    dark = np.array([42, 52, 16], np.float32); rgb = np.where((al > .02)[..., None], rgb * (1 - (shade * .38 * (~wet))[..., None]) * keep + dark * (1 - keep), dark); al = a0
    img = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8), "RGBA"); d = ImageDraw.Draw(img, "RGBA")
    P = lambda *q: [v * K for v in q]
    at = lambda m, x, y: m[min(H - 1, max(0, int(y * K))), min(W - 1, max(0, int(x * K)))]
    # Pebbles on the roads, tufts and flowers along them.
    for _ in range(int(z["w"] * z["h"] / 2300)):
        x, y = rnd.uniform(0, z["w"]), rnd.uniform(0, z["h"]); r = rnd.uniform(1.2, 3)
        if .55 < at(road, x, y) and at(paved, x, y) < .4 and not at(wet, x, y):
            c = rnd.choice(["#b98f5c", "#dcc095", "#a98660"]); d.ellipse(P(x - r, y - r * .6, x + r, y + r * .7), fill=c, outline="#8a663e90"); d.ellipse(P(x - r * .6, y - r * .5, x + r * .2, y), fill="#fff3d060")
    def blades(x, y, h, n=5):
        for i in range(n):
            t = (i - (n - 1) / 2) / n; c = rnd.choice(["#7fb53a", "#5f9a34", "#98c84a", "#4b8429"]); tip = (x + t * h * 1.5 + rnd.uniform(-1, 1), y - h * rnd.uniform(.7, 1.1)); d.polygon(P(x + t * 5 - 1.1, y, *tip, x + t * 5 + 1.1, y), fill=c)
    for _ in range(int(z["w"] * z["h"] / 90)):
        x, y = rnd.uniform(0, z["w"]), rnd.uniform(4, z["h"]); e = at(road, x, y); g = max(e, at(paved, x, y)); w = at(depth, x, y)
        if (.30 < g < .60 and w < .3) or (not sea and .12 < w < .40 and g < .5): blades(x, y, rnd.uniform(5, 10))
        elif al[min(H - 1, int(y * K)), min(W - 1, int(x * K))] < .1 and rnd.random() < .053:
            blades(x, y, rnd.uniform(5, 9), 4)
            if rnd.random() < .45:
                c = rnd.choice(["#fff6ea", "#ffd95e", "#f59ac0", "#fff6ea"])
                for i in range(5): t = i * math.tau / 5; d.ellipse(P(x + 2.2 * math.cos(t) - 1.5, y - 6 + 1.8 * math.sin(t) - 1.4, x + 2.2 * math.cos(t) + 1.5, y - 6 + 1.8 * math.sin(t) + 1.4), fill=c)
                d.ellipse(P(x - 1.2, y - 7.2, x + 1.2, y - 4.8), fill="#e79a2c")
    # Lotus on ponds and canals.
    if z.get("water") and not sea and zid != "mangrove":
        for _ in range(int((depth > .8).sum() / K / K / 1500)):
            for _try in range(30):
                x, y = rnd.uniform(0, z["w"]), rnd.uniform(0, z["h"])
                if at(depth, x, y) > .8: break
            else: continue
            for i in range(3):
                a, b, r = x + rnd.uniform(-16, 16), y + rnd.uniform(-7, 7), rnd.uniform(5, 9); d.pieslice(P(a - r, b - r * .5, a + r, b + r * .5), 30, 350, fill="#5fa544", outline="#2f6b34")
            if rnd.random() < .6:
                for t in (-1.0, -.5, 0, .5, 1.0): d.polygon(P(x - 2, y - 1, x + t * 7, y - 9 + abs(t) * 3, x + 2, y - 1), fill="#f58cb8" if t else "#ffd0e2", outline="#c9527e")
    # Wooden walkways and bridges.
    def deck(pts, w, rail):
        for i in range(0, len(pts) - 2, 2):
            x0, y0, x1, y1 = pts[i:i + 4]; L = math.hypot(x1 - x0, (y1 - y0) * 1.0); dx, dy = (x1 - x0) / L, (y1 - y0) / L; nx, ny = -dy, dx * .9; n = max(1, round(L / 9))
            for s in (-1, 1):
                for t in np.arange(0, L, 38): px, py = x0 + dx * t + nx * s * w / 2, y0 + dy * t + ny * s * w / 2; d.rectangle(P(px - 3, py, px + 3, py + 18), fill="#6b4022", outline="#3a2012")
            q = [(x0 + nx * w / 2, y0 + ny * w / 2 + 5), (x1 + nx * w / 2, y1 + ny * w / 2 + 5), (x1 - nx * w / 2, y1 - ny * w / 2 + 5), (x0 - nx * w / 2, y0 - ny * w / 2 + 5)]; d.polygon([(a * K, b * K) for a, b in q], fill="#5b3519")
            for j in range(n):
                a, b = j * L / n, (j + 1) * L / n - .7; o = rnd.uniform(-1.5, 1.5); q = [(x0 + dx * t + nx * s * (w / 2 + o), y0 + dy * t + ny * s * (w / 2 + o)) for t, s in ((a, -1), (b, -1), (b, 1), (a, 1))]
                c = rnd.choice(["#c98b4e", "#b97a40", "#d69a5a", "#bf8347"]); d.polygon([(p * K, r * K) for p, r in q], fill=c, outline="#6b4022")
            if rail:
                for s in (-1, 1):
                    e = lambda t, up: (x0 + dx * t + nx * s * w / 2, y0 + dy * t + ny * s * w / 2 - up)
                    for up in (12, 22): d.line(P(*e(0, up), *e(L, up)), fill="#5b3519", width=round(5 * K)); d.line(P(*e(0, up), *e(L, up)), fill="#c98b4e", width=round(3 * K))
                    for t in np.arange(0, L + 1, L / max(1, round(L / 30))): a, b = e(t, 0); d.rectangle(P(a - 3, b - 27, a + 3, b + 3), fill="#a5682f", outline="#4a2a14", width=2)
    for q in z.get("planks", []): deck(q, 46, False)
    for q in z.get("bridges", []): deck(q, 70, True)
    img = img.filter(ImageFilter.GaussianBlur(.35)); img.save(os.path.join(docs, "assets", "zone_%s.webp" % zid), quality=80, alpha_quality=80, method=5)
    return img


if __name__ == "__main__":
    from multiprocessing import Pool
    todo = sys.argv[1:] or list(zones)
    with Pool(2) as p: p.starmap(paint, [(n, zones[n]) for n in todo])

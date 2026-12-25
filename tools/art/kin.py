"""Stand-in pictures of the three relatives, dyed from astra's drawings of their brother or sister:
python3 tools/art/kin.py  ->  docs/assets/kin_faces.webp, kin_stand.webp, kin_act.webp (rows: villagers[who].row)"""
import os
import numpy as np
from PIL import Image

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../docs/assets/")


def hsv(rgb):
    v = rgb.max(-1); d = v - rgb.min(-1); s = d / np.maximum(v, 1e-6); r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; q = np.maximum(d, 1e-6)
    h = np.where(v == r, ((g - b) / q) % 6, np.where(v == g, (b - r) / q + 2, (r - g) / q + 4)) * 60
    return h, s, v


def rgb(h, s, v):
    k = lambda n: (n + h / 60) % 6
    f = lambda n: v - v * s * np.clip(np.minimum(k(n), 4 - k(n)), 0, 1)
    return np.stack([f(5), f(3), f(1)], -1)


near = lambda h, a, w: np.clip(1.5 - np.abs((h - a + 180) % 360 - 180) / w, 0, 1)   # soft hue window
step = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)


def mix(a, b, k): return a + (b - a) * k[..., None]


def seng(c, h, s, v, y, face):      # Hia Chai's elder brother: grey hair, a moss green jacket
    red = np.maximum(near(h, 355, 14), near(h, 8, 9) * step(s, .62, .72) * (1 - step(v, .62, .74))) * step(s, .35, .5)
    out = mix(c, rgb(h * 0 + 95, s * .62, np.clip(v * 1.12, 0, 1)), red)
    head = y < (.50 if face else .47)
    hair = head * (1 - step(v, .30, .46)) * (1 - red)
    grey = np.clip(.42 + v * 1.15, 0, .93)[..., None] * np.array([.97, .98, 1.0])
    out = mix(out, grey, hair * (step(v, .07, .16) if not face else 1) * .92)
    mango = near(h, 46, 12) * step(s, .6, .75) * step(v, .7, .8)
    return out if face else mix(out, rgb(h * 0 + 92, s * .8, v * .62), mango)


def kan(c, h, s, v, y, face):       # Ton's younger brother: chestnut hair, rust vest, brown trousers
    blue = near(h, 292, 62) * step(s, .10, .2) * (1 - step(v, .50, .66)) * (y > (.55 if face else .44))
    legs = step(y, .70, .73) if not face else y * 0
    out = mix(c, rgb(h * 0 + 18, np.clip(s * .9 + .42, 0, .74), np.clip(v * 2.0 + .04, 0, .84)), blue * (1 - legs))
    out = mix(out, rgb(h * 0 + 32, np.clip(s * .6 + .22, 0, .5), np.clip(v * 1.7 + .04, 0, .74)), blue * legs)
    hair = (y < (.42 if face else .47)) * (1 - step(v, .34, .5)) * (1 - blue)
    out = mix(out, rgb(h * 0 + 22, np.clip(s * .9 + .22, 0, .72), np.clip(v * 1.7 + .07, 0, 1)), hair * step(v, .05, .13) * .9)
    return mix(out, rgb(h * 0 + 210, s * .5, np.clip(v * 1.15, 0, 1)), near(h, 100, 30) * step(s, .25, .4))


def ing(c, h, s, v, y, face):       # Ann's younger sister: teal dress, a yellow flower, sea water in the jar
    low = y > (.55 if face else .46)
    jar = near(h, 358, 9) * step(s, .68, .8) * low
    pink = np.maximum(near(h, 4, 9), near(h, 340, 22)) * step(s, .16, .26) * (1 - jar) * step(v, .35, .5) * low * (1 - near(h, 22, 7))
    plum = near(h, 290, 34) * step(s, .08, .16) * low
    out = mix(c, rgb(h * 0 + 176, np.clip(s * 1.05 + .06, 0, .7), v * .92), pink)
    out = mix(out, rgb(h * 0 + 44, np.clip(s * .8, 0, .5), np.clip(v * 1.12, 0, 1)), plum)
    out = mix(out, rgb(h * 0 + 200, s * .7, np.clip(v * 1.2, 0, 1)), jar)
    flower = near(h, 325, 32) * step(s, .15, .28) * step(v, .55, .7) * ~low
    return mix(out, rgb(h * 0 + 44, np.clip(s * 1.5, 0, .8), np.clip(v * 1.1, 0, 1)), flower)


rows = [(2, seng), (7, kan), (5, ing)]
for sheet, cw, ch in (("faces", 260, 260), ("talk", 400, 400), ("stand", 160, 160), ("act", 160, 160)):
    im = Image.open(A + ("talk_men" if sheet == "talk" else "npc_" + sheet) + ".webp").convert("RGBA"); parts = []
    for row, dye in rows:
        a = np.asarray(im.crop((0, row * ch, im.width, (row + 1) * ch))).astype(np.float32) / 255
        h, s, v = hsv(a[..., :3]); y = np.broadcast_to((np.arange(ch) / ch)[:, None], h.shape)
        out = a.copy(); out[..., :3] = np.clip(dye(a[..., :3], h, s, v, y, sheet in ("faces", "talk")), 0, 1); parts.append(out)
    Image.fromarray((np.concatenate(parts) * 255).round().astype(np.uint8), "RGBA").save(A + ("talk_kin" if sheet == "talk" else "kin_" + sheet) + ".webp", quality=90, method=6)

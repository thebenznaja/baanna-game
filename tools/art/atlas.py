"""Packs the room and festival pictures: python tools/art/atlas.py ROOMDIR FESTDIR TOWNDIR ZONEDIR HOMEDIR (needs Pillow).
Writes room_props.webp, home_props.webp, fest_props.webp, stage_props.webp, room_<place>.webp and docs/js/propatlas.js."""
import sys, os, json, re
from PIL import Image, ImageEnhance

here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
docs = os.path.join(here, "../../docs"); res = 3
rooms, fest, town, zone, home = sys.argv[1:6]


def table(path, name):
    """Reads `name = {...}` without importing Blender."""
    src = open(os.path.join(here, path), encoding="utf8").read(); i = src.index("\n%s = {" % name) + len(name) + 4
    return eval(src[i:src.index("}\n\n", i) + 1])


def pack(folder, items, out, wide=1600, light=1, also=None):
    cut = []
    for name, (w, d, tall) in items.items():
        im = Image.open(os.path.join((also or {}).get(name, folder), name + ".png")); a = im.getchannel("A").point(lambda v: 255 * (v > 6)); x0, y0, x1, y1 = a.getbbox()
        cut.append((name, im.crop((x0, y0, x1, y1)), im.width / 2 - x0, tall * res - y0))
    cut.sort(key=lambda c: -c[1].height)
    x = y = row = 0; spots = {}
    for name, im, ax, ay in cut:
        if x + im.width > wide: x = 0; y += row + 4; row = 0
        spots[name] = [x, y, im.width, im.height, round(ax), round(ay)]; x += im.width + 4; row = max(row, im.height)
    sheet = Image.new("RGBA", (wide, y + row))
    if light != 1: cut = [(n, Image.merge("RGBA", (*ImageEnhance.Brightness(im.convert("RGB")).enhance(light).split(), im.getchannel("A"))), *_) for n, im, *_ in cut]
    for name, im, *_ in cut: sheet.paste(im, tuple(spots[name][:2]))
    sheet.save(os.path.join(docs, "assets", out + ".webp"), quality=84, method=6)
    return spots


data = {"room_props": pack(rooms, table("rooms.py", "props"), "room_props"), "home_props": pack(home, table("homes.py", "items"), "home_props", 1800), "fest_props": pack(fest, table("fest.py", "items"), "fest_props"),
        "stage_props": pack(zone, {**table("zones.py", "stage"), "bank": (3, 2, 116), "workshop": (3, 2, 112)}, "stage_props", 2040, 1.12, {"bank": town, "workshop": town})}
# Roadside things for the ride, side by side: x, y, width, height for ridescene.js.
x = 0; road = {}; ims = {n: Image.open(os.path.join(town, n + ".png")) for n in "palm flame pole gate sala".split()}
ims = {n: im.crop(im.getchannel("A").point(lambda v: 255 * (v > 6)).getbbox()) for n, im in ims.items()}
sheet = Image.new("RGBA", (sum(im.width + 4 for im in ims.values()), max(im.height for im in ims.values())))
for n, im in ims.items(): sheet.paste(im, (x, 0)); road[n] = [x, 0, im.width, im.height]; x += im.width + 4
sheet.save(os.path.join(docs, "assets/road_things.webp"), quality=84, method=6)
for place in "bakery library clinic bank coop workshop".split():
    Image.open(os.path.join(rooms, "shell_%s.png" % place)).save(os.path.join(docs, "assets", "room_%s.webp" % place), quality=80, method=6)
for name in re.findall(r'"(\w+)": \(\d+, \d+, \d+,', open(os.path.join(here, "homes.py"), encoding="utf8").read().split("\nshells = ")[1].split("\n}\n")[0]):
    Image.open(os.path.join(home, "shell_%s.png" % name)).save(os.path.join(docs, "assets", "room_%s.webp" % name), quality=78, method=6)
with open(os.path.join(docs, "js/propatlas.js"), "w", encoding="utf8") as f:
    f.write("// Made by tools/art/atlas.py: where each picture lies in its sheet, and its middle on the ground.\n// name: [x, y, width, height, middle x, middle y], %d sheet pixels per game pixel.\nconst propScale = %d, propAtlas = {\n" % (res, res))
    for sheet, spots in data.items():
        f.write("  %s: {\n" % sheet + "".join("    %s: %s,\n" % (k, json.dumps(v)) for k, v in sorted(spots.items())) + "  },\n")
    f.write("};\nconst roadAtlas = %s;\n" % json.dumps(road))

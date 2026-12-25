"""Packs rendered pictures for the game: python tools/art/sheet.py FARMDIR ICONDIR (needs Pillow)."""
import sys, os, re
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, "../../docs/assets")
farm, icons = sys.argv[1:3]
for name in "granary kitchen well front front0 field0 field1 tractor truck etaen build33 build32 build22".split():
    im = Image.open(os.path.join(farm, name + ".png")); im.save(os.path.join(out, "farm_" + name + ".webp"), quality=86, method=6)
cell = (270, 160); sheet = Image.new("RGBA", (cell[0] * 5, cell[1]))
for i in range(5):
    sheet.paste(Image.open(os.path.join(farm, "rice%d.png" % (i + 1))).resize(cell, Image.LANCZOS), (i * cell[0], 0))
sheet.save(os.path.join(out, "farm_rice.webp"), quality=86, method=6)
src = open(os.path.join(here, "icons.py"), encoding="utf8").read()
names = re.findall(r'"(\w+)"', re.search(r"^names = \[.*?\]", src, re.S | re.M).group(0))
sheet = Image.new("RGBA", (7 * 128, 5 * 128))
for i, n in enumerate(names):
    sheet.paste(Image.open(os.path.join(icons, n + ".png")), (i % 7 * 128, i // 7 * 128))
sheet.save(os.path.join(out, "extra.webp"), quality=88, method=6)

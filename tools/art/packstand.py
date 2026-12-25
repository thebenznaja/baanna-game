"""python tools/art/packstand.py ICONDIR (needs Pillow): packs standins.py into docs/assets/standin.webp, 8 per row, 128 px."""
import sys, os, re
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(here, "standins.py"), encoding="utf8").read()
names = re.findall(r'"(\w+)"', re.search(r"^names = \[.*?\]", src, re.S | re.M).group(0)); sheet = Image.new("RGBA", (8 * 128, -(-len(names) // 8) * 128))
for i, n in enumerate(names): sheet.paste(Image.open(os.path.join(sys.argv[1], n + ".png")), (i % 8 * 128, i // 8 * 128))
sheet.save(os.path.join(here, "../../docs/assets/standin.webp"), quality=88, method=6); print(sheet.size)

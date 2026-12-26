"""Real ground from Poly Haven (polyhaven.com, CC0) turned into painted-looking grey detail for tools/art/ground.py.
python3 tools/art/photos.py : downloads the photos and writes art/photos/<name>.png (repeats without a seam, mean 128)."""
import io, json, os, urllib.request
import numpy as np
from PIL import Image, ImageFilter

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../art/photos")
# our name: (Poly Haven id, size in pixels, contrast, brush width)
tiles = {"road": ("dry_ground_rocks", 400, 48, 3), "slab": ("stone_tiles_02", 320, 46, 3), "soil": ("brown_mud_dry", 256, 44, 3), "sand": ("sandy_gravel_02", 288, 30, 3)}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "game-art-tool/1.0"}), timeout=60).read()


def painted(im, size, contrast, brush):
    """Drops the colour and the large light and dark areas, and joins the grain into brush dabs."""
    g = im.convert("L").resize((size, size), Image.LANCZOS); big = Image.new("L", (size * 3, size * 3))
    for i in range(9): big.paste(g, (i % 3 * size, i // 3 * size))
    dabs = big.filter(ImageFilter.MedianFilter(brush)).filter(ImageFilter.UnsharpMask(1.2, 80, 0)); low = big.filter(ImageFilter.GaussianBlur(size / 9))
    d = (np.asarray(dabs).astype(np.float32) - np.asarray(low).astype(np.float32))[size:2 * size, size:2 * size]
    return Image.fromarray(np.clip(128 + 105 * np.tanh(d * contrast / max(1, d.std()) / 105), 0, 255).astype(np.uint8))


if __name__ == "__main__":
    os.makedirs(out, exist_ok=True)
    for name, (pid, *how) in tiles.items():
        f = json.loads(get("https://api.polyhaven.com/files/" + pid)); im = Image.open(io.BytesIO(get(f["Diffuse"]["1k"]["jpg"]["url"])))
        painted(im, *how).save(os.path.join(out, name + ".png"), optimize=True); print(name, pid)

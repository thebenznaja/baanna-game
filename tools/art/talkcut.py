"""Half-body portraits for the talk page with the background taken away.
python3 tools/art/talkcut.py MODEL.onnx WOMEN_DIR  ->  docs/assets/talk_men.webp, talk_kin.webp, talk_women.webp
MODEL: isnetis.onnx of huggingface.co/skytnt/anime-seg. WOMEN_DIR: rel2.png ... rel7.png, the 470 px
portraits inside the approved BaanNa-Relations-09-12-F.html. The rest comes from art/approved/npc-10."""
import sys, os
import numpy as np, onnxruntime as ort, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
CELL = 400
net = ort.InferenceSession(sys.argv[1])

def alpha(im, s=1024):
    a = np.asarray(im.convert('RGB')).astype('float32') / 255; h, w = a.shape[:2]
    k = s / max(h, w); nh, nw = int(h * k), int(w * k); p = np.zeros((s, s, 3), 'float32'); y, x = (s - nh) // 2, (s - nw) // 2
    p[y:y + nh, x:x + nw] = cv2.resize(a, (nw, nh))
    r = net.run(None, {net.get_inputs()[0].name: p.transpose(2, 0, 1)[None]})[0][0, 0]
    a = np.clip((cv2.resize(r[y:y + nh, x:x + nw], (w, h)) - .06) / .88, 0, 1)
    # Faint leftovers away from the figure go.
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .4).astype('uint8'))
    body = (lab == 1 + st[1:, cv2.CC_STAT_AREA].argmax()).astype('uint8')
    return a * cv2.dilate(body, np.ones((9, 9), 'uint8'))

def cut(im, a=None):
    """Colours at the soft edge come from the nearest solid pixel, so no old background shows."""
    if a is None: a = alpha(im)
    c = np.asarray(im.convert('RGB')); solid = (a > .93).astype('uint8')
    _, lab = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(solid); near = np.zeros((lab.max() + 1, 3), 'uint8'); near[lab[ys, xs]] = c[ys, xs]
    out = np.where(solid[..., None] > 0, c, near[lab])
    return Image.fromarray(np.dstack([out, (a * 255).astype('uint8')]).astype('uint8'), 'RGBA')

def sides(im, wide=.09):
    """A picture cropped at the side ends softly instead of in a straight line."""
    a = np.asarray(im).copy(); h, w = a.shape[:2]; n = int(w * wide)
    for col, idx in ((slice(0, 3), np.arange(w)), (slice(w - 3, w), np.arange(w)[::-1])):
        rows = (a[:, col, 3].max(1) > 120).astype('float32')
        if rows.sum() < h * .06: continue
        rows = cv2.GaussianBlur(cv2.dilate(rows[:, None], np.ones((int(h * .05), 1))), (1, 2 * int(h * .04) + 1), 0)
        t = np.clip(idx / n, 0, 1); t = t * t * (3 - 2 * t)
        a[..., 3] = (a[..., 3] * (1 - rows * (1 - t[None, :]))).astype('uint8')
    return Image.fromarray(a, 'RGBA')

def box(im):
    a = np.asarray(im)[..., 3] > 200; ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
    return xs[0], ys[0], xs[-1] + 1, ys[-1] + 1

def main():
    base = 'art/approved/npc-10/'
    guide = Image.open(base + '10.2/portraits.webp').convert('RGB')
    men = Image.new('RGBA', (5 * CELL, 8 * CELL))
    for row in range(8):
        pair = Image.open(base + f'source/expression-{row // 2 * 2 + 1}-{row // 2 * 2 + 2}.webp').convert('RGB')
        four = Image.open(base + f"source/portrait-{'1-4' if row < 4 else '5-8'}.webp")
        for col in range(5):
            g = guide.crop((col * 303, row * 303, col * 303 + 303, row * 303 + 303))
            d = np.abs(np.asarray(g).astype(int) - (254, 240, 206)).max(2) > 42
            ys, xs = np.nonzero(d.sum(1) > 3)[0], np.nonzero(d.sum(0) > 3)[0]
            bottom = (ys[-1] + 1) / 303 * CELL; tall = bottom - ys[0] / 303 * CELL; mid = (xs[0] + xs[-1] + 1) / 606 * CELL
            if col:
                w, h = pair.width / 4, pair.height / 2; r = row % 2
                p = cut(pair.crop((round((col - 1) * w), round(r * h), round(col * w), round((r + 1) * h))))
            elif row == 1: p = cut(Image.open(base + 'source/daeng-normal.webp'))
            else:
                w = four.width / 4; k = row % 4
                q = np.asarray(four.crop((round(k * w), 0, round((k + 1) * w), four.height)).convert('RGBA'))
                p = cut(Image.fromarray(q[..., :3]), q[..., 3] / 255)
            p = p.crop(box(p)); k = tall / p.height
            if not col and row != 1: p = sides(p, .16)
            p = p.resize((round(p.width * k), round(tall)), Image.LANCZOS)
            men.paste(p, (round(col * CELL + min(max(0, mid - p.width / 2), CELL - p.width)), round((row + 1) * CELL - tall)))
    men.save('docs/assets/talk_men.webp', quality=88, method=6)
    women = Image.new('RGBA', (7 * 470, 470))
    for k in range(1, 7):
        women.paste(sides(cut(Image.open(sys.argv[2] + f'/rel{k + 1}.png').convert('RGB'))), (k * 470, 0))
    women.save('docs/assets/talk_women.webp', quality=88, method=6)
    return men

if __name__ == '__main__':
    main()

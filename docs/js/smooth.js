// Keeping the game smooth on phones: the still ground is painted once onto a larger layer and only moved,
// slow devices get a coarser picture, and scenes left behind give their memory back.
const groundPad = [150, 90]; // game pixels painted beyond each side of the screen
const groundLayer = { key: "", u: 0, v: 0, el: null };
// Shows the ground whose world position at the screen's corner is (u, v); paint(q, u, v, w, h) fills an area.
function layGround(key, u, v, paint) {
  const L = groundLayer, k = c.width / W, [px, py] = groundPad, full = [key, c.width, c.height, W.toFixed(2)].join();
  if (L.key !== full || Math.abs(u - L.u) > px || Math.abs(v - L.v) > py) {
    const w = Math.ceil((W + 2 * px) * k), h = Math.ceil((H + 2 * py) * k);
    L.el ??= document.createElement("canvas");
    if (L.el.width !== w || L.el.height !== h) { L.el.width = w; L.el.height = h; }
    const q = L.el.getContext("2d", { alpha: false });
    q.setTransform(k, 0, 0, k, 0, 0);
    paint(q, u - px, v - py, W + 2 * px, H + 2 * py);
    Object.assign(L, { key: full, u, v });
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(L.el, Math.round((L.u - px - u) * k), Math.round((L.v - py - v) * k));
  g.restore();
  return true;
}

// Frames that take too long while something moves: draw fewer pixels. Steps down only, so it never flickers.
const speedSteps = [2, 1.5, 1.2], slowFrame = 30, speedSample = 90;
const speed = { last: 0, gaps: [] };
function watchSpeed(t) {
  const gap = t - speed.last; speed.last = t;
  if (gap > 250 || !busy(t) || document.hidden || panel.open) return; // a pause, not a slow frame
  speed.gaps.push(gap);
  if (speed.gaps.length < speedSample) return;
  const mid = speed.gaps.sort((a, b) => a - b)[speedSample >> 1]; speed.gaps = [];
  const next = speedSteps.find((n) => n < Math.min(sharpness, devicePixelRatio || 1));
  if (mid > slowFrame && next && !navigator.webdriver) { sharpness = next; resize(); }
}

// Each scene's ground is about 10 MB once unpacked: keep the one shown and the one before.
let zonesKept = [];
function dropZonePictures(zone) {
  zonesKept = [zone, ...zonesKept.filter((z) => z !== zone)].slice(0, 2);
  for (const name of Object.keys(townSheets)) if (name.startsWith("zone_") && !zonesKept.includes(name.slice(5))) delete townSheets[name];
}

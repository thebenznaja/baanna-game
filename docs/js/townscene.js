// Pictures of the village scenes: ground, buildings, trees round the edge, lamps at night and the ways out.
const builderCell = (n) => ["builder", (n % 3) * 320, Math.floor(n / 3) * 320, 320, 320, 160, 268];
const wildCell = (col, row) => ["wild30", col * 157, row * 157, 157, 157, 78, 138];
// Pictures already in the game: sheet, cut-out, the point on the ground, and width in game pixels at size 1.
const zoneArt = {
  house0: [...builderCell(0), 250], house1: [...builderCell(1), 270], glass: [...builderCell(5), 260],
  mango: [...wildCell(0, 0), 130], rock: [...wildCell(0, 1), 74], bamboo: ["bamboo", 0, 0, 220, 224, 110, 208, 100], banana: ["banana31", 0, 0, 240, 300, 120, 284, 100],
};
const zoneCows = [0, 1].map((n) => ({ kind: 2, days: 70, love: 60, name: "", yard: { mode: "stay", x: n, y: 0 } }));
function zoneProp(name, k, now, x, y) {
  if (name.startsWith("cow")) { g.save(); g.scale(x % 200 > 100 ? -1 : 1, 1); animalSprite(zoneCows[+name[3]], 2, petScale(zoneCows[+name[3]], 2) * 1.35 * k, 0); g.restore(); return; }
  if (name === "village") { // the sign over the way in
    const img = townSheet("road_things"), [sx, sy, w, h] = roadAtlas.gate, wide = 150 * k, tall = wide * h / w;
    if (!img.naturalWidth) return;
    g.drawImage(img, sx, sy, w, h, -wide / 2, -tall + 6, wide, tall); townText("บ้านนา", 0, -tall * 0.47, 21 * k, "#fff6dc", "#5b3018"); return;
  }
  const a = zoneArt[name];
  if (!a) { propPic(g, "stage_props", name, 0, name === "boat" ? Math.sin(now / 800 + x) * 1.6 : 0, k); return; }
  const img = townSheet(a[0]), q = a[7] * k / a[3];
  if (img.naturalWidth) g.drawImage(img, a[1], a[2], a[3], a[4], -a[5] * q, -a[6] * q, a[3] * q, a[4] * q);
}
// Trees close every side of a scene; gaps stay where a road leaves or water begins.
const zoneEdges = {};
function edgeTrees(zone) {
  if (zoneEdges[zone]) return zoneEdges[zone];
  const z = townZones[zone], out = [], n0 = zoneIds.indexOf(zone) * 7;
  const kinds = { tea: ["bamboo", "shade", "blossom", "bamboo"], star: ["shade", "bush", "golden", "shade"], mangrove: ["mangrove", "palm2", "mangrove", "bush"], hill: ["shade", "bamboo", "shade", "bamboo"], beach: ["palm2", "shade", "palm2", "bush"], park: ["shade", "blossom", "shade", "golden"], temple: ["shade", "golden", "shade", "shade"], garden: ["blossom", "shade", "golden", "shade"] }[zone] || ["shade", "shade", "golden", "bamboo", "shade", "blossom"];
  const put = (x, y, low, gap) => {
    const n = Math.abs(hash(x + n0 * 31, y * 3 + n0)) * 97, name = low ? "bush" : kinds[Math.floor(n) % kinds.length];
    if (onRoad(z, x, y, gap) || inWater(z, x, y, 24)) return;
    out.push([name, x + (n * 13 % 22) - 11, y + (n * 7 % 14) - 7, (low ? 1.7 : name === "bamboo" ? 1.15 : 1.5) + (n * 3 % 1) * 0.3]);
  };
  for (let x = -164; x < z.w + 170; x += 92) { put(x + 40, 84, false, 62); put(x, 142, false, 62); }
  for (let y = 190; y < z.h - 60; y += 104) for (const x of [-170, -80, 14, z.w - 14, z.w + 80, z.w + 170]) put(x, y + (x < 0 || x > z.w ? 40 : 0), false, 78);
  for (let x = 10; x < z.w; x += 74) put(x, z.h + 4, true, 40);
  return zoneEdges[zone] = out;
}
function zoneFence(z) {
  const out = [];
  for (const [ax, ay, bx, by] of z.fence || []) {
    const n = Math.round(Math.hypot(bx - ax, by - ay) / (26.8 * 1.45)), name = (bx - ax) * (by - ay) > 0 ? "fence_x" : "fence_y";
    for (let i = 0; i < n; i++) out.push([name, ax + (bx - ax) * (i + 0.5) / n, ay + (by - ay) * (i + 0.5) / n, 1.45]);
  }
  return out;
}
// For drawTown's list, sorted with the people.
function zoneThings(zone, left, now) {
  const z = townZones[zone];
  return [...z.props, ...edgeTrees(zone), ...(z.fences ??= zoneFence(z))].map(([name, x, y, k]) => [name === "pavilion" ? y - 6 : y, left + x, () => zoneProp(name, k, now, x, y)]);
}
// Everything of the ground that stands still, for a W × H area with the scene's corner at (x, y).
function paintZoneGround(g, zone, x, y, W, H) {
  const box = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(a, b, w, h); };
  const z = townZones[zone];
  // Past the borders the edge of the picture carries on, darker, so a wide screen has no empty bars.
  const side = townSheet("zone_" + zone), over = side.naturalWidth && (x > 0 || y > 0 || x + z.w < W || y + z.h < H);
  if (over) {
    if (meadow.naturalWidth) for (let a = x % 444 - 444; a < W; a += 444) for (let b = y % 444 - 444; b < H; b += 444) g.drawImage(meadow, a, b, 444.4, 444.4);
    const h = side.naturalHeight;
    if (x > 0) { g.drawImage(side, 0, 0, 2, h, 0, y, x + 1, z.h); g.drawImage(side, side.naturalWidth - 2, 0, 2, h, x + z.w - 1, y, W - x - z.w + 1, z.h); }
    if (y > 0) box(0, y + z.h, W, H - y - z.h, "#2a4a26");
  }
  const x0 = Math.max(0, -x), y0 = Math.max(0, -y), x1 = Math.min(z.w, W - x), y1 = Math.min(z.h, H - y);
  if (meadow.naturalWidth) for (let a = Math.floor(x0 / 444) * 444; a < x1; a += 444) for (let b = Math.floor(y0 / 444) * 444; b < y1; b += 444) g.drawImage(meadow, x + a, y + b, 444.4, 444.4);
  else box(x, y, z.w, z.h, "#7fae3c");
  box(x + x0, y + y0, x1 - x0, y1 - y0, ["#d9a52e3d", "#15783629", "#e9d9a02e"][season()]);
  const img = townSheet("zone_" + zone);
  if (img.naturalWidth) { const k = img.naturalWidth / z.w; g.imageSmoothingQuality = "high"; g.drawImage(img, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x + x0, y + y0, x1 - x0, y1 - y0); }
  else for (const r of z.roads) { g.lineWidth = r[0]; g.strokeStyle = "#dfb87a"; g.beginPath(); for (let i = 1; i < r.length; i += 2) g[i > 1 ? "lineTo" : "moveTo"](x + r[i], y + r[i + 1]); g.stroke(); }
}
function drawZoneGround(zone, x, y, now) {
  const z = townZones[zone], ready = meadow.naturalWidth && townSheet("zone_" + zone).naturalWidth;
  if (!ready || talkCam || !layGround(zone + season(), -x, -y, (q, u, v, w, h) => { q.fillStyle = "#1f3b22"; q.fillRect(0, 0, w, h); paintZoneGround(q, zone, -u, -v, w, h); })) paintZoneGround(g, zone, x, y, W, H);
  // Glints drifting on the water.
  g.fillStyle = "#ffffff";
  if (z.water) for (let i = 0; i < 46; i++) {
    const a = (i * 397 + 60) % z.w, b = (i * 211 + 90) % z.h, t = (now / 2600 + i * 0.37) % 1;
    if (!inWater(z, a, b, -14)) continue;
    g.globalAlpha = 0.55 * Math.sin(t * Math.PI); g.fillRect(x + a - 7 + t * 8, y + b, 12, 1.3); g.fillRect(x + a - 3 + t * 8, y + b + 3, 6, 1.1);
  }
  g.globalAlpha = 1;
}
function drawZoneRim(z, x, y) {
  for (const [a, b, c, d] of [[x, 0, x - 150, 0], [x + z.w, 0, x + z.w + 150, 0], [0, y, 0, y - 110], [0, y + z.h, 0, y + z.h + 110]]) {
    if (c < a ? a <= 0 : c > a ? a >= W : d < b ? b <= 0 : b >= H) continue;
    const f = g.createLinearGradient(a, b, c, d); f.addColorStop(0, "#14281400"); f.addColorStop(1, "#142814c8"); g.fillStyle = f;
    if (c < a) g.fillRect(0, 0, a, H); else if (c > a) g.fillRect(a, 0, W - a, H); else if (d < b) g.fillRect(0, 0, W, b); else g.fillRect(0, b, W, H - b);
  }
}
function drawZoneLamps(z, x, y) {
  const dark = Math.min(1, Math.max(0, (s.t - 690) / 90));
  if (!dark) return;
  g.save(); g.globalCompositeOperation = "lighter";
  for (const [name, a, b, k] of z.props) {
    const at = { lamp: [7, -48, 74], solarlamp: [13, -46, 84], campfire: [0, -16, 120], observatory: [-12, -34, 80], teahouse: [-6, -40, 90], bakery: [-34, -40, 90], temple: [-30, -40, 90] }[name];
    if (!at) continue;
    const u = x + a + at[0] * k, v = y + b + at[1] * k, r = at[2];
    if (u < -r || u > W + r || v < -r || v > H + r) continue;
    const glow = g.createRadialGradient(u, v, 2, u, v, r);
    glow.addColorStop(0, "#ffca6a"); glow.addColorStop(0.25, "#c8802c70"); glow.addColorStop(1, "#c8802c00");
    g.globalAlpha = 0.75 * dark; g.fillStyle = glow; g.fillRect(u - r, v - r, 2 * r, 2 * r);
  }
  g.restore();
}
// Names of the next scenes stand at the edges, kept on screen.
function drawZoneExits(z, x, y, now) {
  const arrow = { n: "▲", s: "▼", w: "◀", e: "▶" }, push = 2 * Math.sin(now / 320);
  for (const [side, a, b, to] of z.exits) {
    const name = to === "farm" ? "กลับฟาร์มเรา" : townZones[to].name, [dx, dy] = exitSide[side];
    let u = x + a + dx * 34, v = y + b + dy * 40;
    if (u < -60 || u > W + 60 || v < -60 || v > H + 90) continue;
    g.font = "bold 12px system-ui, sans-serif"; g.textAlign = "center";
    const text = side === "e" ? name + " ▶" : arrow[side] + " " + name, w = g.measureText(text).width + 18;
    u = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, u)) - dx * push; v = Math.max(20, Math.min(H - 104 / scale, v)) - dy * push;
    g.fillStyle = "#1d4a3ae6"; g.strokeStyle = "#e6b45a"; g.lineWidth = 1.6; g.beginPath(); g.roundRect(u - w / 2, v - 11, w, 22, 9); g.fill(); g.stroke();
    g.fillStyle = "#fff3cf"; g.fillText(text, u, v + 4);
  }
}
// The building under a tap, if it has a door.
function doorAt(px, py) {
  const [zone, x, y] = zoneSpot(px / townScale, py / townScale);
  if (!zone) return;
  return Object.keys(townRooms).find((key) => {
    const q = townPlaces[key]; if (q.zone !== zone) return false;
    const p = propOf(zone, key);
    return (Math.abs(x - p[1]) < 100 && y > p[2] - 150 && y < p[2] + 34) || Math.hypot(x - townZones[zone].places[key].at[0], y - townZones[zone].places[key].at[1]) < 30;
  });
}

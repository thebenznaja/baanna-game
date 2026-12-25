// Cycling to the village and back, after the user's reference (still camera shots with the rider growing
// smaller down the road). Each shot is a view of a flat world: x metres right of the road's middle, z metres
// away from the camera. The ground is painted once per shot; roadside things and the rider are sorted by z.
// The trip is only shown: the clock, the place and the save are settled before it starts, so it can be skipped.
const rideOn = () => localStorage.baanNaRide !== "0";
let trip = null; // { shots, n, z, back, fast, stop, offer, ... } while the scene is on screen

// Pictures that already exist: [file, x, y, w, h in the picture, height in metres].
const roadThings = {
  mango: ["wild30", 0, 0, 157, 157, 6.2], rock: ["wild30", 0, 167, 157, 146, 1.1], grass: ["wild30", 0, 313, 157, 150, 1.1],
  bamboo: ["bamboo", 0, 0, 220, 224, 7], banana: ["banana31", 0, 0, 240, 300, 4.2], bananaYoung: ["banana_young", 230, 0, 250, 214, 2.6],
  house: ["buildings.png", 1024, 512, 512, 512, 8.4], hut: ["buildings.png", 0, 0, 512, 512, 5.2], sala: ["road_things", ...roadAtlas.sala, 5.2], palm: ["road_things", ...roadAtlas.palm, 9], pole: ["road_things", ...roadAtlas.pole, 8], flame: ["road_things", ...roadAtlas.flame, 7], sign: ["road_things", ...roadAtlas.gate, 3.6], barn: ["buildings.png", 1024, 0, 512, 512, 6],
  cow: ["life-pets", 0, 256, 256, 256, 1.9], buffalo: ["life-pets", 256, 256, 256, 256, 2],
};
// side: where the canal runs (0 none); slope and curve bend the road; near: the z the camera shows first.
const rideShots = {
  home: { name: "หน้าบ้านเรา", cam: 2.7, hy: 0.4, cx: 0.46, slope: 0, curve: 0.5, end: 46, things: [["house", -12, 21], ["mango", -6.5, 11], ["banana", 6, 13], ["hut", 11, 27], ["buffalo", 8, 19], ["bananaYoung", -5.4, 17], ["palm", 9, 36], ["palm", -9, 40], ["palm", 16, 48], ["rock", 4.2, 9]], poles: 0 },
  canal: { name: "เลียบคลอง", cam: 2.8, hy: 0.42, cx: 0.4, slope: 0, curve: -0.35, end: 60, side: 1, poles: -4.6, offer: "fish", things: [["palm", -9, 17], ["palm", -13, 24], ["palm", -8, 33], ["palm", 21, 52], ["sala", 20, 31], ["mango", 24, 27], ["mango", -14, 40], ["banana", -7, 25], ["hut", 27, 44], ["palm", 23, 40], ["buffalo", -10, 21]] },
  paddy: { name: "ทุ่งหางนกยูง", cam: 6.4, hy: 0.3, cx: 0.3, slope: 0.24, curve: 0, end: 78, side: 1, poles: -5, offer: "folk", things: [["flame", -6.5, 41], ["palm", -20, 30], ["banana", -6, 27], ["bananaYoung", -7.5, 23], ["hut", -25, 66], ["cow", -12, 33], ["buffalo", -16, 37], ["palm", -13, 14], ["hut", 32, 74], ["palm", 26, 80], ["palm", 34, 84], ["palm", -30, 82], ["palm", -36, 86]] },
  bamboo: { name: "ดงไผ่", cam: 2.5, hy: 0.42, cx: 0.52, slope: 0, curve: 0.8, end: 44, poles: 0, offer: "forage", things: [...[8, 12, 16, 21, 26, 32, 39, 47].flatMap((z, i) => [["bamboo", -5.2 - (i % 3) * 0.7, z], ["bamboo", 5.6 + (i % 2), z + 2]]), ["bamboo", -10, 14], ["bamboo", 10, 18], ["bamboo", -11, 24], ["bamboo", 11, 28], ["rock", -3.7, 10]] },
  gate: { name: "ทางเข้าหมู่บ้าน", cam: 2.8, hy: 0.4, cx: 0.54, slope: 0, curve: -0.6, end: 46, poles: 5, offer: "folk", things: [["sign", -3.6, 14], ["flame", -8, 20], ["house", 13, 25], ["hut", -13, 31], ["barn", 12, 40], ["house", -15, 48], ["banana", 7, 17], ["mango", -9, 38], ["palm", 17, 35], ["palm", -17, 27], ["palm", 8, 54], ["bananaYoung", -5.5, 25]] },
};
const roadHalf = 2.5;
const roadBend = (o, z) => o.slope * z + (o.curve * Math.max(0, z - 16) ** 2) / 130;
const canalAt = (o) => [6.2, 15.5].map((x) => x * o.side);
function rideView(o, w = innerWidth, h = innerHeight) {
  const f = Math.max(h * 0.92, Math.min(w * 0.62, h * 1.15)), cx = w * (w < h ? 0.5 : o.cx), hy = h * o.hy;
  // On an upright phone the camera turns with a slanting road, so the rider stays in the picture.
  const turn = w < h ? o.slope * 0.72 : 0;
  return { w, h, f, cx, hy, at: (x, y, z) => [cx + (f * (x - turn * z + (turn ? -0.6 : 0))) / z, hy + (f * (o.cam - y)) / z, f / z] };
}

// Where the rider's wheels come into the picture.
function rideNear(o) { const v = rideView(o); return Math.max(5.2, (o.cam * v.f) / ((v.h - v.hy) * 0.9)); }

const thingArt = {};
const thingSheet = (name) => { const n = "road:" + name; return (thingArt[n] ??= Object.assign(new Image(), { src: "assets/" + (name.includes(".") ? name : name + ".webp") })); };
function paintThing(q, v, kind, x, z, sway = 0, flip = 1) {
  const pic = roadThings[kind], [px, py, m] = v.at(x, 0, z), tall = pic[5] * m, img = thingSheet(pic[0]);
  if (!img.naturalWidth) return;
  const [sx, sy, sw, sh] = pic.slice(1), wide = (tall * sw) / sh;
  if (px + wide < 0 || px - wide > v.w) return;
  q.save(); q.translate(px, py); q.transform(flip, 0, sway, 1, 0, 0);
  q.drawImage(img, sx, sy, sw, sh, -wide / 2, -tall * 0.985, wide, tall);
  if (kind === "sign") { // the village name on the empty board
    const size = tall * 0.17; q.scale(flip, 1); q.textAlign = "center"; q.textBaseline = "middle"; q.font = "700 " + size + "px 'Noto Sans Thai',Tahoma,sans-serif"; q.lineJoin = "round";
    q.lineWidth = size * 0.16; q.strokeStyle = "#4b2b14"; q.strokeText("บ้านนา", 0, -tall * 0.58); q.fillStyle = "#fff3c8"; q.fillText("บ้านนา", 0, -tall * 0.58);
  }
  q.restore();
}

// --- The still part of a shot ---
const fieldTones = { hot: [["#d8b755", "#c9a545"], ["#e2c566", "#b7a04a"], ["#a7ad4c", "#98a044"]], rain: [["#6fb23a", "#5fa332"], ["#83c247", "#6bad39"], ["#4f9a35", "#5ea83c"]], cool: [["#d9bd4c", "#c8ab3f"], ["#9dbb45", "#8aad3f"], ["#e4c95c", "#d1b349"]] };
const seasonTone = () => { const m = realDate(s.day).m; return m >= 1 && m <= 4 ? "hot" : m >= 5 && m <= 9 ? "rain" : "cool"; };
function paintGround(o, v, scale) {
  const c = document.createElement("canvas"), q = c.getContext("2d"), { w, h, f, hy, at } = v, rnd = talkRandom("ground" + o.name), tones = fieldTones[seasonTone()];
  c.width = Math.round(w * scale); c.height = Math.round(h * scale); q.scale(scale, scale);
  const poly = (pts, color) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); q.fillStyle = color; q.fill(); };
  // Sky, hills and the far trees come from astra's title picture, mirrored to fill any width.
  const sky = q.createLinearGradient(0, 0, 0, hy); sky.addColorStop(0, "#2f86dc"); sky.addColorStop(0.55, "#6db9f3"); sky.addColorStop(1, "#cfeafa");
  q.fillStyle = sky; q.fillRect(0, 0, w, hy + 2);
  const far = titleArt.base;
  if (far.naturalWidth) {
    const sw = 760, sh = 440, dh = Math.min(hy * 1.02, h * 0.42), dw = (dh * sw) / sh, layer = document.createElement("canvas"), l = layer.getContext("2d");
    layer.width = Math.ceil(dw * scale); layer.height = Math.ceil(dh * scale);
    l.drawImage(far, 0, 192, sw, sh, 0, 0, layer.width, layer.height);
    l.globalCompositeOperation = "destination-in";
    const fade = l.createLinearGradient(0, 0, 0, layer.height * 0.3); fade.addColorStop(0, "#0000"); fade.addColorStop(1, "#000"); l.fillStyle = fade; l.fillRect(0, 0, layer.width, layer.height);
    for (let i = 0, x = -dw * 0.3; x < w; x += dw - 1, i++) { q.save(); q.translate(x + (i % 2 ? dw : 0), hy - dh + 2); q.scale(i % 2 ? -1 : 1, 1); q.drawImage(layer, 0, 0, dw, dh); q.restore(); }
  }
  const nearZ = (o.cam * f) / (h - hy + 40), farZ = 260;
  const ground = q.createLinearGradient(0, hy, 0, h); ground.addColorStop(0, "#8fae52"); ground.addColorStop(0.3, "#79a63f"); ground.addColorStop(1, "#5c9032");
  q.fillStyle = ground; q.fillRect(0, hy, w, h - hy);
  // Paddies: plots between low banks, from the horizon to the verge.
  const [ca, cb] = o.side ? canalAt(o).sort((a, b) => a - b) : [0, 0];
  const zs = [farZ, 170, 120, 90, 70, 56, 45, 36, 29, 23, 18, 14, 11, 8.5, 6.5, 5, Math.min(4, nearZ)].filter((z, i, all) => i === 0 || all[i - 1] > nearZ);
  for (let i = 1; i < zs.length; i++) for (const dir of [-1, 1]) for (let n = 0; n < 7; n++) {
    const start = dir === o.side ? 17.5 : 5.4, a = start + n * 13, b = a + 12.6, z1 = zs[i - 1], z0 = zs[i] * 1.012, r = rnd(), tone = tones[Math.floor(r * 3)], p = [[a, z0], [b, z0], [b, z1], [a, z1]].map(([x, z]) => at(roadBend(o, z) + x * dir, 0, z));
    if (Math.max(...p.map((e) => e[0])) < 0 || Math.min(...p.map((e) => e[0])) > w) continue;
    const shade = q.createLinearGradient(0, p[2][1], 0, p[0][1]); shade.addColorStop(0, tone[0]); shade.addColorStop(1, tone[1]);
    poly(p, shade);
    if (z0 < 40) for (let k = 0; k < 34; k++) { // rows of rice
      const z = z0 + (z1 - z0) * rnd() ** 1.4, [x, y, m] = at(roadBend(o, z) + (a + 0.3 + rnd() * 12) * dir, 0, z), t = (0.35 + rnd() * 0.35) * m;
      q.strokeStyle = rnd() < 0.5 ? "#ffffff38" : "#33591f55"; q.lineWidth = Math.max(0.6, m * 0.035); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x, y - t * 0.6, x + (rnd() - 0.4) * t * 0.6, y - t); q.stroke();
    }
  }
  const strip = (a, b, color) => { const pts = [], back = []; for (let z = nearZ; z < farZ; z *= 1.07) { pts.push(at(roadBend(o, z) + a, 0, z)); back.unshift(at(roadBend(o, z) + b, 0, z)); } poly(pts.concat(back), color); };
  if (o.side) {
    strip(ca - 1.1, cb + 1.1, "#4f7f2f"); strip(ca - 0.35, cb + 0.35, "#6a5733");
    const water = q.createLinearGradient(0, hy, 0, h); water.addColorStop(0, "#bfe3ea"); water.addColorStop(0.25, "#5fb4bb"); water.addColorStop(1, "#176f7e");
    strip(ca, cb, water); strip(o.side > 0 ? cb - 2.2 : ca, o.side > 0 ? cb : ca + 2.2, "#0f566040");
  }
  strip(-roadHalf - 1.5, roadHalf + 1.5, "#6d9a38"); strip(-roadHalf - 0.55, roadHalf + 0.55, "#c79c63");
  const tar = q.createLinearGradient(0, hy, 0, h); tar.addColorStop(0, "#a49c98"); tar.addColorStop(1, "#6d6668");
  strip(-roadHalf, roadHalf, tar); strip(-roadHalf, -roadHalf + 0.18, "#e9dfca55"); strip(roadHalf - 0.18, roadHalf, "#e9dfca55");
  for (let i = 0; i < 260; i++) { const z = nearZ + rnd() ** 2.2 * 40, [x, y, m] = at(roadBend(o, z) + (rnd() - 0.5) * 4.8, 0, z); q.fillStyle = rnd() < 0.5 ? "#ffffff22" : "#2d272b2a"; q.beginPath(); q.ellipse(x, y, m * 0.07, m * 0.025, 0, 0, 7); q.fill(); }
  for (let z = 4.2; z < 110; z += 5) poly([[-0.09, z], [0.09, z], [0.09, z + 2.2], [-0.09, z + 2.2]].map(([x, d]) => at(roadBend(o, d) + x, 0, d)), "#ecbf48");
  // Shade of the trees and tufts of grass with flowers along the verge, far to near.
  for (const [kind, x, z] of o.things) if (!["rock", "sign"].includes(kind)) { const [px, py, m] = at(roadBend(o, z) + x, 0, z); q.fillStyle = "#16351f3d"; q.beginPath(); q.ellipse(px + m * 0.5, py, m * 2.1, m * 0.42, 0, 0, 7); q.fill(); }
  const tufts = [];
  for (let i = 0; i < 150; i++) { const z = nearZ * 1.05 + rnd() ** 1.7 * 60, side = i % 2 ? 1 : -1; tufts.push([z, side * (roadHalf + 0.9 + rnd() * (side === o.side ? 1.9 : 2.6)), rnd()]); }
  for (const [z, x, r] of tufts.sort((a, b) => b[0] - a[0])) {
    const X = roadBend(o, z) + x, [px, py, m] = at(X, 0, z);
    q.save(); q.globalAlpha = 0.95; q.translate(px, py); q.scale(0.5 + r * 0.55, 0.45 + r * 0.5); q.translate(-px, -py); paintThing(q, v, "grass", X, z, 0, r > 0.5 ? -1 : 1); q.restore();
    if (r > 0.72) for (let k = 0; k < 4; k++) { q.fillStyle = ["#e8425a", "#ff9bb6", "#fff6da", "#b58be0"][Math.floor(r * 97 + k) % 4]; q.beginPath(); q.arc(px + (((r * 41 * (k + 1)) % 1) - 0.5) * m * 0.9, py - m * (0.2 + ((r * 23 * (k + 2)) % 1) * 0.45), Math.max(0.8, m * 0.055), 0, 7); q.fill(); }
  }
  return c;
}

// --- One frame ---
let rideGround = { key: "" };
function drawRideScene(now) {
  const o = rideShots[trip.shots[trip.n]], v = rideView(o), k = c.width / innerWidth, ready = ["wild30", "buildings.png", "bamboo", "banana31", "road_things"].every((n) => thingSheet(n).naturalWidth);
  const key = [o.name, c.width, c.height, seasonTone(), ready, !!titleArt.base.naturalWidth].join();
  if (rideGround.key !== key) rideGround = { key, art: paintGround(o, v, k) };
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(rideGround.art, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = "high";
  const t = now / 1000;
  if (o.side) { // light moving on the canal
    const [a, b] = canalAt(o); g.lineCap = "round";
    for (let i = 0; i < 26; i++) { const z = 7 + ((i * 7.3) % 46), x = a + (b - a) * (0.1 + ((i * 0.37) % 0.8)), glow = Math.sin(t * 1.4 + i * 2.1); if (glow < 0) continue; const [px, py, m] = v.at(roadBend(o, z) + x, 0, z); g.strokeStyle = "rgba(255,255,255," + glow * 0.5 + ")"; g.lineWidth = Math.max(0.7, m * 0.05); g.beginPath(); g.moveTo(px - m * 0.5, py); g.lineTo(px + m * 0.5, py); g.stroke(); }
  }
  const list = o.things.map(([kind, x, z], i) => ({ z, draw: () => paintThing(g, v, kind, roadBend(o, z) + x, z, ["palm", "bamboo", "flame", "banana", "bananaYoung"].includes(kind) ? Math.sin(t * 1.1 + i) * 0.012 : 0, i % 2 && kind !== "sign" ? -1 : 1) }));
  if (o.poles) {
    const tops = [];
    for (let z = 15; z < 130; z += 15) { const X = roadBend(o, z) + o.poles; tops.push(v.at(X, 7.3, z)); list.push({ z, draw: () => paintThing(g, v, "pole", X, z) }); }
    list.push({ z: 131, draw() { g.strokeStyle = "#2b2f3599"; for (let i = 1; i < tops.length; i++) for (const d of [-1.2, 0, 1.2]) { const [a, b, m] = tops[i - 1], [x, y, n] = tops[i]; g.lineWidth = Math.max(0.5, m * 0.02); g.beginPath(); g.moveTo(a + d * m, b); g.quadraticCurveTo((a + d * m + x + d * n) / 2, (b + y) / 2 + m * 0.35, x + d * n, y); g.stroke(); } } });
  }
  const spot = trip.offer;
  if (spot?.kind === "folk") list.push({ z: spot.z, draw: () => standBy(o, v, spot, now) });
  if (spot?.kind === "forage" && !spot.done) list.push({ z: spot.z, draw() { const [x, y, m] = v.at(roadBend(o, spot.z) + spot.x, 0, spot.z), n = m * 1.1; g.drawImage(thingSheet("forage"), +spot.id[1] * 96, 0, 96, 96, x - n / 2, y - n, n, n); g.fillStyle = "#fff8c4"; g.font = m * 0.7 + "px Arial"; g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 5); g.fillText("✦", x + n * 0.3, y - n * 0.8); g.globalAlpha = 1; } });
  list.push({ z: trip.z, draw: () => drawRider(o, v, now) });
  for (const e of list.sort((a, b) => b.z - a.z)) e.draw();
  g.fillStyle = skyColor(); g.fillRect(0, 0, v.w, v.h);
  if (s.t > 760) { // the lamp on the bicycle
    const [x, y, m] = v.at(roadBend(o, trip.z) + trip.x, 0.8, trip.z + (trip.back ? -1.5 : 1.5)), r = m * 5, light = g.createRadialGradient(x, y, 0, x, y, r); light.addColorStop(0, "#ffe9a288"); light.addColorStop(1, "#ffe9a200");
    g.fillStyle = light; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  if (rain()) { g.strokeStyle = "#dff1ff70"; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 90; i++) { const x = ((i * 137.5 - t * 160) % (v.w + 60) + v.w + 60) % (v.w + 60), y = (i * 89.3 + t * (700 + (i % 5) * 60)) % (v.h + 40); g.moveTo(x, y); g.lineTo(x - 5, y + 20); } g.stroke(); }
  if (trip.fade > 0) { g.fillStyle = "rgba(12,34,28," + Math.min(1, trip.fade) + ")"; g.fillRect(0, 0, v.w, v.h); }
  g.restore();
}
function drawRider(o, v, now) {
  const x = roadBend(o, trip.z) + trip.x, [px, py, m] = v.at(x, 0, trip.z), was = [ride, dir, facing, phase, action, s.shirtOff], size = (m * 2.15) / 111;
  const lean = v.at(roadBend(o, trip.z + 4) + trip.x, 0, trip.z + 4), slant = (lean[0] - px) / Math.max(1, py - lean[1]);
  ride = 1; action = null; dir = Math.abs(slant) > 0.55 ? (trip.back ? 1 : 3) : trip.back ? 0 : 4; facing = (slant < 0) !== trip.back && dir !== 0 && dir !== 4 ? -1 : 1; phase = trip.pedal;
  g.save(); g.translate(px, py); g.scale(size, size);
  try { farmer(); } finally { [ride, dir, facing, phase, action, s.shirtOff] = was; bikePick = null; g.restore(); }
}
function standBy(o, v, spot, now) {
  const [x, y, m] = v.at(roadBend(o, spot.z) + spot.x, 0, spot.z), was = folk[spot.who];
  folk[spot.who] = { place: "square", u: -900, v: -900, path: [], dir: 0, act: spot.done ? 2 : 0, pose: spot.done ? "like" : "wave", until: now + 999 };
  g.save(); g.translate(x, y); g.scale((m * 1.6) / 88, (m * 1.6) / 88);
  try { folkSprite(spot.who, now); } finally { g.restore(); if (was) folk[spot.who] = was; else delete folk[spot.who]; }
}

// --- The trip ---
// What waits beside the road: fishing at the pavilion, someone waving, or something to pick up (each once a day).
function rideOffer(shot) {
  const o = rideShots[shot], rnd = talkRandom("ride" + s.day + shot + trip.back);
  s.npc.ride ??= [0, 0];
  if (o.offer === "fish" && !spotBlock("beach")) return { kind: "fish", z: 24, x: 0, text: "🎣 จอดตกปลา • ศาลาริมคลอง" };
  if (o.offer === "folk" && s.npc.ride[0] !== s.day) {
    const near = villagerNames.filter((w) => metWho(w) && placeOf(w) !== "home" && w !== spouse());
    if (near.length) { const who = near[Math.floor(rnd() * near.length)]; return { kind: "folk", who, z: 17, x: shot === "paddy" ? -4 : 4, text: "👋 ทัก" + who }; }
  }
  if (o.offer === "forage" && s.npc.ride[1] !== s.day) return { kind: "forage", id: "f" + Math.floor(rnd() * 4), z: 14, x: 3.4, text: "🧺 แวะเก็บของข้างทาง" };
  return null;
}
function takeOffer() {
  const spot = trip?.offer;
  if (!spot || spot.done) return;
  if (spot.kind === "fish") { spot.done = 1; trip.stop = 1; return doSpot("beach"); }
  if (spot.kind === "folk") {
    spot.done = 1; s.npc.ride[0] = s.day; addRel(spot.who, 1); save();
    tripSay(spot.who + ": “" + dayLine(spot.who) + "” ♥ +1"); tone(660, 0.12); tone(880, 0.18, "sine", 0.1); trip.stop = performance.now() + 2600;
  } else {
    if (!roomFor("bag", spot.id)) return tripSay("กระเป๋าเต็ม จัดของก่อนนะ");
    spot.done = 1; s.npc.ride[1] = s.day; tripSay("🧺 ได้" + spotGive(spot.id, 1)); save(); tone(880, 0.15); trip.stop = performance.now() + 900;
  }
  tripButtons();
}
function tripSay(text) { const el = panel.querySelector(".tripSay"); if (el) { el.textContent = text; el.hidden = false; trip.said = performance.now() + 4200; } }
function rideBell() { tone(1760, 0.35); tone(2217, 0.4, "sine", 0.09); tone(1760, 0.35, "sine", 0.26); if (trip?.offer?.kind === "folk" && !trip.offer.done) takeOffer(); }
function tripButtons() {
  const b = panel.querySelector(".tripOffer");
  if (b) { const on = trip.offer && !trip.offer.done && !trip.passed; b.hidden = !on; if (on) b.textContent = trip.offer.text; }
}
function tripShot(n) {
  const o = rideShots[trip.shots[n]];
  Object.assign(trip, { n, z: trip.back ? o.end : rideNear(o), near: rideNear(o), x: trip.back ? 1.1 : -1.1, offer: null, passed: false, fade: 1.2, leaving: false });
  trip.offer = rideOffer(trip.shots[n]);
  const name = panel.querySelector(".tripName"); if (name) name.textContent = o.name;
  panel.querySelectorAll(".tripDots i").forEach((d, i) => d.classList.toggle("on", i <= n));
  tripButtons();
}
function tripPanel() {
  const view = shopEl("div", "tripView"), top = shopEl("div", "tripTop"), badge = shopEl("div", "tripBadge"), dots = shopEl("span", "tripDots"), low = shopEl("div", "tripLow");
  for (const id of trip.shots) { const d = shopEl("i"); d.title = rideShots[id].name; dots.append(d); }
  badge.append(shopEl("small", "", trip.back ? "ปั่นกลับบ้าน" : "ปั่นไปหมู่บ้าน"), shopEl("strong", "tripName", ""), dots);
  const skip = control("ข้าม ▸", () => endTrip()), said = shopEl("p", "tripSay"), offer = control("", takeOffer), bell = control("🔔 กระดิ่ง", rideBell), fast = control("🚲 กดค้าง ปั่นเร็ว", () => {});
  said.hidden = true; said.setAttribute("role", "status"); offer.className = "tripOffer primary"; offer.hidden = true; fast.className = "tripFast";
  const press = (on) => () => { if (trip) trip.fast = on; };
  fast.onpointerdown = press(true); for (const e of ["pointerup", "pointercancel", "pointerleave", "blur"]) fast.addEventListener(e, press(false));
  fast.oncontextmenu = (e) => e.preventDefault();
  top.append(badge, skip); low.append(bell, fast);
  view.append(top, said, offer, low);
  panel.replaceChildren(view);
  if (!panel.open) panel.showModal();
  view.tabIndex = -1; view.focus({ preventScroll: true });
}
function startTrip(back, done = () => {}) {
  if (!rideOn() || !studioArt.ready()) return done();
  // The first and last views stay; the middle one changes from day to day.
  const middle = ["canal", "paddy", "bamboo"], pick = middle[(s.day + (back ? 1 : 0)) % 3];
  trip = { shots: back ? [pick, "home"] : ["home", pick, "gate"], n: 0, back, done, pedal: 0, last: 0, fast: false, stop: 0, speed: 0 };
  document.body.classList.add("onTrip");
  tripPanel(); tripShot(0);
  requestAnimationFrame(function run(now) { if (!trip) return; stepTrip(performance.now()); if (trip) requestAnimationFrame(run); });
}
function stepTrip(now) {
  const dt = Math.min(0.05, trip.last ? (now - trip.last) / 1000 : 0), o = rideShots[trip.shots[trip.n]];
  trip.last = now;
  const shown = !!panel.querySelector(".tripView"), halted = !shown || trip.stop > now || document.hidden;
  trip.speed += ((halted ? 0 : trip.fast ? 13 : 6.5) - trip.speed) * Math.min(1, dt * 4);
  const go = trip.speed * dt;
  trip.z += trip.back ? -go : go; trip.pedal = (trip.pedal + go * 1.1) % (2 * Math.PI);
  if (trip.said && now > trip.said) { trip.said = 0; const el = panel.querySelector(".tripSay"); if (el) el.hidden = true; }
  if (trip.offer && !trip.passed && (trip.back ? trip.z < trip.offer.z - 3 : trip.z > trip.offer.z + 6)) { trip.passed = true; tripButtons(); }
  if (trip.back ? trip.z < trip.near : trip.z > o.end) trip.leaving = true;
  if (!halted) trip.fade += dt * (trip.leaving ? 3.2 : -2.6);
  trip.fade = Math.max(0, trip.fade);
  if (trip.leaving && trip.fade >= 1) { if (trip.n + 1 >= trip.shots.length) return endTrip(); tripShot(trip.n + 1); }
  drawRideScene(now);
}
function endTrip() {
  if (!trip) return;
  const { done } = trip;
  trip = null; rideGround = { key: "" };
  document.body.classList.remove("onTrip");
  if (panel.querySelector(".tripView") && panel.open) panel.close();
  setTimeout(done, 60); // after the panel's own close event
}
// Esc ends the ride; closing the fishing page brings the road back.
panel.addEventListener("close", () => {
  if (!trip || panel.open) return;
  if (panel.querySelector(".tripView")) return endTrip();
  trip.stop = 0; tripPanel(); panel.querySelector(".tripName").textContent = rideShots[trip.shots[trip.n]].name;
  panel.querySelectorAll(".tripDots i").forEach((d, i) => d.classList.toggle("on", i <= trip.n)); tripButtons();
});
addEventListener("keydown", (e) => { if (trip && (e.key === "ArrowUp" || e.key === "w")) trip.fast = true; });
addEventListener("keyup", (e) => { if (trip && (e.key === "ArrowUp" || e.key === "w")) trip.fast = false; });
const rideDraw = draw;
draw = function () { if (!trip) return rideDraw(); };
const rideFishing = goFishing;
goFishing = function () { rideFishing(); if (trip) { const name = panel.querySelector(".spotView strong"); if (name) name.textContent = "🎣 ศาลาริมคลอง"; } };

// --- Where a ride begins: the map, the neighbours' book and the way home ---
const rideVisit = visitPlace;
visitPlace = function (place) {
  const out = !town;
  rideVisit(place);
  if (out && town) startTrip(false);
  else if (!out && !town) startTrip(true);
};
const rideMap = villageMap;
villageMap = function (...a) {
  rideMap(...a);
  const info = panel.querySelector(".mapInfo");
  if (!info) return;
  const b = control("🚲 ฉากปั่นจักรยาน: " + (rideOn() ? "เปิด" : "ปิด"), () => { localStorage.baanNaRide = rideOn() ? "0" : "1"; villageMap(...a); });
  b.className = "rideToggle"; info.append(b);
};

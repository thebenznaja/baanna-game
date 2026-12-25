// Pictures put together from the game's own art: news photographs and the last picture of each
// story chapter. They are stand-ins (art/requests/redraw), so better art shows up here by itself.
// A picture: { zone, at: [middle x, ground y], wide, things: [[name, x, y, size]], fx, light }.
// Places are measured from `at` in game pixels. Names: "@who:pose" a villager, "#pet:stage" an animal,
// "$id" an item, "+name" an extra icon, "!name" a stand-in icon, "me:cell" the farmer, anything else a building or prop.
const petCells = { dog: 0, cat: 1, hen: 2, cow: 3, buffalo: 4, pig: 5 }, petSize = { dog: 44, cat: 38, hen: 36, cow: 92, buffalo: 98, pig: 66 };
const crop = (id, spots, k = 1) => spots.map(([x, y]) => ["$" + id, x, y, k]);
const newsPhotos = {
  govFund: { zone: "street", at: [330, 505], wide: 430, things: [["@พี่ต้น:4", -30, 0], ["@ผู้ใหญ่บ้าน:6", 62, 8], ["@ยายมา:5", 128, 16], ["$m0", -86, 18, 1.1], ["!d_chart", -128, 14, 2]] },
  vegShortage: { zone: "market", at: [370, 500], wide: 380, things: [["@ป้าแดง:7", 0, 6], ["@ยายมา:7", 78, 22], ["crates", -96, 16, 1.5], ["$c0", -96, -22, 0.8]] },
  glut: { zone: "market", at: [800, 510], wide: 430, things: [["@เฮียชัย:7", -10, 0], ...crop("c8", [[-150, 10], [-122, 18], [-136, -12]], 1.3), ...crop("c3", [[66, 8], [94, 18], [120, 8], [80, -14], [106, -14]], 1.2), ...crop("c1", [[-84, 26], [-62, 34], [-74, 10]], 1.2)] },
  monsoon: { zone: "gate", at: [500, 505], wide: 430, fx: "rain", light: "#24405f66", things: [["fallen", 120, 24, 1.5], ["@น้าเปี๊ยก:7", 4, 0], ["#buffalo", -96, 20]] },
  drought: { zone: "gate", at: [1060, 745], wide: 420, fx: "dust", light: "#e08a2a55", things: [["@ยายมา:7", 24, -6], ["#buffalo", -80, 12], ["waterjar", 96, 8, 1.1]] },
  otopFair: { zone: "square", at: [640, 590], wide: 470, fx: "flags", things: [["stall_gold", -130, -6, 1.5], ["stall_plum", 130, -6, 1.5], ["@ครูแอน:4", 0, 4], ["$o0", -34, 26, 1], ["$o3", 36, 28, 1], ["@มะลิ:2", 78, 30], ["@พี่ต้น:6", -76, 30]] },
  eggShortage: { zone: "market", at: [610, 520], wide: 340, things: [["crates", 0, 8, 1.7], ["$egg", 0, -34, 1.1], ["#hen", -84, 20], ["#hen", 92, 26], ["@บัว:0", 134, 8]] },
  fertSpike: { zone: "lane", at: [660, 480], wide: 380, things: [["$fz0", -92, 12, 2], ["$fz1", -44, 22, 2], ["$fz2", 8, 14, 2], ["@น้าเปี๊ยก:7", 84, 8]] },
  healthTrend: { zone: "market", at: [900, 510], wide: 380, things: [["@น้ำฝน:2", -30, 4], ["@บัว:2", 52, 10], ["$c30", -104, 16, 1.3], ["$c33", -78, 28, 1.3], ["$c2", 108, 14, 1.3], ["$c1", 130, 28, 1.3]] },
  rateHike: { zone: "street", at: [330, 505], wide: 390, light: "#30304a33", things: [["@พี่ต้น:7", 0, 0], ["!d_chart", -92, 14, 2.6], ["@เฮียชัย:5", 84, 12]] },
  riceExport: { zone: "beach", at: [700, 640], wide: 430, things: [["boat", 96, 62, 1.1], ["@สายธาร:2", -36, 0], ["@เฮียชัย:6", 34, -8], ["!h_rice", -150, 0, 2], ["$p5", -108, 14, 1.9], ["$p5", -80, 24, 1.9], ["$p5", 84, 4, 1.9], ["$c4", 116, -4, 1.9]] },
  fruitExport: { zone: "market", at: [880, 510], wide: 420, things: [["@เฮียชัย:2", 0, 4], ["@เหมย:2", 72, 10], ...crop("c8", [[-132, 14], [-104, 24]], 1.5), ["$banana", -72, 14, 1.5], ["$c10", 122, 22, 1.5], ["$c9", 146, 12, 1.4]] },
  schoolMilk: { zone: "dairy", at: [660, 590], wide: 420, things: [["#cow", -100, 6], ["@ลิน:2", 0, 6], ["@ครูแอน:4", 80, 12], ["$milk", 122, 26, 1.3], ["$milk", 144, 18, 1.3]] },
  seedSale: { zone: "market", at: [420, 505], wide: 370, fx: "flags", things: [["@ป้าแดง:4", 0, 4], ["$c0", -92, 20, 1], ["$c3", -66, 28, 1], ["$c5", 84, 20, 1.1], ["$c17", 112, 26, 1.1]] },
  tourists: { zone: "temple", at: [620, 640], wide: 470, things: [["@พิมพ์ชนก:3", -120, 4], ["@มะลิ:1", -60, 20], ["@เหมย:4", 10, 4], ["@พี่ต้น:4", 78, 18], ["$banana", 130, 28, 1.4], ["parasol", 160, 4, 1.3]] },
  cattleMarket: { zone: "dairy", at: [620, 640], wide: 480, things: [["#cow", -140, 0], ["#buffalo", -30, 22], ["#cow:left", 84, 2], ["#buffalo:left", 170, 26], ["@น้าเปี๊ยก:6", 26, -16], ["@เฮียชัย:2", -86, -20]] },
  birdFlu: { zone: "dairy", at: [560, 610], wide: 360, light: "#30304a2e", things: [["#hen", -90, 6], ["#hen", -40, 22], ["#hen:left", 100, 12], ["@น้ำฝน:3", 30, 0], ["medbag", 66, 24, 1.3]] },
  pests: { zone: "gate", at: [1040, 745], wide: 340, things: [["$c1", -70, 6, 2.6], ["$c0", 72, 14, 2.4], ["$b0", -46, 12, 1.1], ["$b1", 92, 24, 1.1], ["@ยายมา:7", 4, -10]] },
  heatwave: { zone: "square", at: [640, 600], wide: 430, fx: "sun", light: "#ff9a2e44", things: [["@ช่างภูผา:5", -62, 6], ["@ป้าแดง:7", 22, 0], ["parasol", 96, 10, 1.5], ["waterjar", -130, 14, 1.1], ["#dog", 84, 32]] },
  coldSnap: { zone: "hill", at: [560, 480], wide: 420, fx: "mist", light: "#7fa4d055", things: [["logs", 0, 30, 1.1], ["@ยายมา:5", -72, 14], ["@พิมพ์ชนก:4", 70, 14], ["@พี่ต้น:5", 130, 4]] },
  fuel: { zone: "lane", at: [760, 520], wide: 420, light: "#30304a22", things: [["farm_truck", -30, 10, 1], ["@เฮียชัย:7", 104, 4], ["@ช่างภูผา:2", 150, 20]] },
  freeFeed: { zone: "gate", at: [420, 505], wide: 420, things: [["@น้าเปี๊ยก:4", 0, 0], ["+feed0", -112, 14, 2], ["+feed1", -70, 24, 2], ["+feed4", 60, 24, 2], ["#hen", 100, 30], ["#pig:left", 142, 8]] },
  dividend: { zone: "lane", at: [690, 485], wide: 400, things: [["@ครูแอน:4", -20, 4], ["@ผู้ใหญ่บ้าน:6", 54, 14], ["@ป้าแดง:6", -94, 14], ["!k_coin", 104, 26, 1], ["!k_coin", 128, 18, 1]] },
  feedSale: { zone: "gate", at: [320, 495], wide: 400, fx: "flags", things: [["+feed0", -106, 4, 2.2], ["+feed1", -62, 18, 2.2], ["+feed3", 62, 18, 2.2], ["+feed4", 108, 4, 2.2], ["@น้าเปี๊ยก:6", 0, 0]] },
  templeFair: { zone: "temple", at: [620, 630], wide: 480, fx: "lamps", light: "#141a3c60", things: [["stall_red", -150, 0, 1.4], ["stall_blue", 150, 0, 1.4], ["balloons", 78, 10, 1.1], ["@บัว:1", -60, 14], ["@พี่ต้น:6", 0, 24], ["@พิมพ์ชนก:3", 46, 14]] },
  fishDemand: { zone: "beach", at: [700, 560], wide: 400, things: [["@สายธาร:4", -20, 0], ["$fish", -112, 16, 2.1], ["$fish", -72, 28, 2.1], ["crates", 80, 12, 1.4], ["$fish", 80, -20, 1.6], ["@เฮียชัย:2", 136, 6]] },
  mushrooms: { zone: "hill", at: [360, 560], wide: 340, things: [["@ยายมา:2", 0, 0], ["$f1", -86, 12, 2.4], ["$f1", 74, 20, 2.1], ["$f0", 116, 4, 2], ["$f1", -44, 34, 1.6]] },
  fakeOTOP: { zone: "lane", at: [690, 485], wide: 370, light: "#30304a2e", things: [["@ผู้ใหญ่บ้าน:2", -30, 0], ["@ครูแอน:7", 48, 8], ["crates", -108, 14, 1.4], ["$o1", -108, -18, 1.1], ["$o4", 100, 26, 1.2]] },
  slump: { zone: "market", at: [660, 520], wide: 430, light: "#30304a55", things: [["@เฮียชัย:5", 116, -4], ["@ป้าแดง:5", -134, -4], ["#cat", 0, 24]] },
  lottery: { zone: "square", at: [640, 600], wide: 440, fx: "confetti", things: [["@ป้าแดง:6", 0, 0], ["@น้าเปี๊ยก:6", -78, 12], ["@ช่างภูผา:6", 74, 10], ["@เหมย:5", 138, 22], ["@พี่ต้น:6", -140, 22]] },
};
// The last picture of each chapter of the main story: the finished building and the people who built it.
const chapterPhotos = {
  arch: { zone: "gate", at: [300, 540], wide: 470, fx: "lamps", things: [["arch", -50, -28, 1.45], ["@ผู้ใหญ่บ้าน:4", 40, 10], ["@ป้าแดง:5", 104, 22], ["@ช่างภูผา:0", -136, 22], ["me:0", -82, 40], ["#dog", -28, 46]] },
  raft: { zone: "market", at: [820, 800], wide: 500, fx: "lamps", light: "#141a3c66", things: [["raft", 0, -30, 1.55], ["lantern0", -170, -62, 0.9], ["lantern1", 172, -58, 0.9], ["@เฮียชัย:6", -76, 34], ["@เหมย:5", 86, 34], ["me:0", -146, 28], ["@ช่างภูผา:4", 146, 26]] },
  weir: { zone: "hill", at: [800, 540], wide: 470, things: [["weir", 85, -60, 1.25], ["@ยายมา:6", -40, -8], ["@น้าเปี๊ยก:6", -112, 6], ["@ลิน:5", 24, 18], ["me:0", -72, 34]] },
  school: { zone: "square", at: [860, 810], wide: 470, fx: "flags", things: [["school", 0, -30, 1.4], ["@ครูแอน:6", 78, 6], ["@พี่ต้น:5", 138, 14], ["me:0", -92, 12], ["@พิมพ์ชนก:5", -146, 4], ["kite", -186, -70, 1.2]] },
  bell: { zone: "temple", at: [880, 830], wide: 560, fx: "confetti", things: [["belltower", 20, -30, 1.6], ["me:0", -36, 6], ["@ผู้ใหญ่บ้าน:4", 76, 6], ["@ยายมา:5", 132, 14], ["@ป้าแดง:6", -92, 14], ["@ช่างภูผา:6", -146, 6], ["@บัว:5", 184, 6], ["@เฮียชัย:6", -196, 12], ["#dog", 20, 26]] },
  guest: { zone: "gate", at: [290, 760], wide: 520, fx: "flags", things: [["guesthouse", -20, -30, 1.35], ["@ป้าแดง:5", -34, 14], ["me:0", 34, 16], ["@บัว:5", 118, 8], ["@ลิน:5", -128, 8], ["#dog", 74, 30]] },
  seed: { zone: "street", at: [950, 750], wide: 480, fx: "sun", things: [["seedbank", 20, -30, 1.35], ["@พี่ต้น:5", 100, 6], ["@ยายมา:6", -70, 8], ["me:0", -118, 16], ["@เหมย:5", 156, 12]] },
  light: { zone: "beach", at: [1080, 590], wide: 560, light: "#141a3c77", things: [["lighthouse", 0, -15, 1.4], ["@สายธาร:5", -56, 22], ["me:0", -112, 26], ["@น้ำฝน:5", 118, 22], ["@เฮียชัย:6", 172, 26]] },
  nurse: { zone: "market", at: [1180, 800], wide: 520, fx: "mist", things: [["nurseboat", 55, -35, 1.35], ["@น้ำฝน:5", -84, 26], ["me:0", -140, 30], ["@ผู้ใหญ่บ้าน:4", 146, 30]] },
  play: { zone: "park", at: [905, 810], wide: 540, fx: "lamps", light: "#141a3c55", things: [["playstage", 0, -30, 1.45], ["@พิมพ์ชนก:5", -20, 8], ["me:0", -120, 30], ["@ป้าแดง:6", 116, 26], ["@ช่างภูผา:0", 168, 20], ["@ครูแอน:6", -172, 22], ["#dog", -70, 40]] },
  rest: { zone: "hill", at: [290, 490], wide: 470, fx: "mist", things: [["resthut", -5, -35, 1.3], ["@แปะเส็ง:5", 82, 10], ["@น้ำฝน:4", 136, 20], ["me:0", -92, 14], ["@เฮียชัย:6", -146, 22], ["#dog", 40, 34]] },
  screen: { zone: "star", at: [310, 710], wide: 520, light: "#141a3c66", things: [["skyscreen", -40, -45, 1.35], ["@ก้าน:5", 118, -4], ["me:0", -24, 30], ["@ยายมา:6", -84, 26], ["@พี่ต้น:7", 48, 34], ["@พิมพ์ชนก:4", -146, 16], ["#cat", 86, 40]] },
  deck: { zone: "mangrove", at: [710, 680], wide: 600, fx: "sun", things: [["rootdeck", 80, 20, 1.3], ["me:0", -8, 42], ["@อิงฟ้า:5", -140, -154], ["@ครูแอน:5", -84, -144], ["@น้าเปี๊ยก:6", -26, -134]] },
  label: { zone: "lane", at: [515, 687], wide: 500, fx: "flags", things: [["goodshall", 0, -35, 1.15], ["@เหมย:4", 34, 10], ["me:0", -26, 14], ["@บัว:5", -120, 10], ["@มะลิ:4", 124, 6], ["@ป้าแดง:6", 178, 16], ["@เฮียชัย:6", -174, 16]] },
  table: { zone: "square", at: [390, 825], wide: 540, fx: "lamps", things: [["roundhall", -5, -35, 1.3], ["@ผู้ใหญ่บ้าน:4", -20, 14], ["me:0", 40, 18], ["@ยายมา:6", 124, 10], ["@ลิน:5", 180, 14], ["@ช่างภูผา:0", -126, 10], ["@ก้าน:5", -184, 16], ["#dog", 86, 34]] },
};
// Every sheet a picture needs, so it can be drawn again when one arrives.
function photoSheets(p) {
  const out = new Set(["zone_" + p.zone, "stage_props", "room_props", "home_props", "fest_props", "builder", "wild30", "bamboo", "banana31"]);
  for (const [n] of p.things) {
    if (n[0] === "@") { const v = villagers[n.slice(1).split(":")[0]]; out.add(v.row === undefined ? "npc7_love" : v.kin ? "kin_act" : "npc_act"); out.add("npc7_work"); }
    else if (n[0] === "#") out.add("life-pets");
    else if (n[0] === "!") out.add("standin");
    else if (n.startsWith("me:")) out.add("title_farmer");
    else if (n.startsWith("farm_")) out.add(n);
  }
  return out;
}
function photoThing(q, name, k = 1) {
  const cut = (img, x, y, w, h, wide, footX = 0.5, footY = 1) => { if (img.naturalWidth) q.drawImage(img, x, y, w, h, -wide * footX, -wide * h / w * footY, wide, wide * h / w); };
  const shade = (w) => { q.fillStyle = "#2a2a1c55"; q.beginPath(); q.ellipse(0, -1, w, w * 0.34, 0, 0, 7); q.fill(); };
  if (name[0] === "@") {
    const [who, pose = 0] = name.slice(1).split(":"), v = villagers[who], size = v.h / 192 * 224 * k; shade(16);
    if (v.row !== undefined) return cut(townSheet(v.kin ? "kin_act" : "npc_act"), pose * 160, v.row * 160, 160, 160, size, 0.5, 208 / 224);
    return cut(townSheet("npc7_love"), Math.min(5, pose) * 256, v.wrow * 224, 256, 224, v.h / 192 * 256 * k, 0.5, 208 / 224);
  }
  if (name[0] === "#") {
    const [pet, side] = name.slice(1).split(":"), n = petCells[pet], w = petSize[pet] * k; shade(w * 0.42);
    if (side) q.scale(-1, 1);
    return cut(townSheet("life-pets"), n % 3 * 256, Math.floor(n / 3) * 256, 256, 256, w, 0.5, 0.93);
  }
  if (name[0] === "$") { const [sheet, n] = itemSprite(name.slice(1)) || []; if (sheet) { shade(9 * k); drawCell(q, sheet, n, -12 * k, -22 * k, 24 * k, 24 * k); } return; }
  if (name[0] === "+") { shade(9 * k); drawCell(q, "extra", extraOrder.indexOf(name.slice(1)), -12 * k, -22 * k, 24 * k, 24 * k); return; }
  if (name[0] === "!") { const n = standinOrder.indexOf(name.slice(1)); shade(10 * k); drawCell(q, "standin", n, -13 * k, -24 * k, 26 * k, 26 * k); return; }
  if (name.startsWith("me:")) {
    shade(16);
    if (studioArt.ready() && (!s.outfit || gardenerReady())) { const f = 90 * k / 276; q.save(); q.scale(f, f); q.translate(0, -276); studioArt.hero(q, 1, null, { outfit: s.outfit, pose: null, preview: true }); q.restore(); return; }
    const img = townSheet("title_farmer"), w = img.naturalWidth / 9, h = img.naturalHeight / 3; return cut(img, 0, 0, w, h, 98 * k, 0.5, 0.9); }
  if (name.startsWith("farm_")) return cut(townSheet(name), 0, 0, townSheet(name).naturalWidth, townSheet(name).naturalHeight, 190 * k, 0.5, 0.86);
  if (zoneArt[name]) { const a = zoneArt[name], img = townSheet(a[0]), f = a[7] * k / a[3]; if (img.naturalWidth) q.drawImage(img, a[1], a[2], a[3], a[4], -a[5] * f, -a[6] * f, a[3] * f, a[4] * f); return; }
  if (name.startsWith("cow")) return photoThing(q, "#cow", k);
  const sheet = ["stage_props", "fest_props", "home_props", "room_props"].find((x) => propAtlas[x][name]);
  if (sheet) propPic(q, sheet, name, 0, 0, k);
}
function paintPhoto(q, p, w, h) {
  const z = townZones[p.zone], f = w / p.wide, tall = p.wide * h / w, u0 = p.at[0] - p.wide / 2, v0 = p.at[1] - tall * 0.74;
  q.save(); q.setTransform(f, 0, 0, f, -u0 * f, -v0 * f); q.imageSmoothingQuality = "high";
  if (meadow.naturalWidth) for (let a = Math.floor(u0 / 444) * 444; a < u0 + p.wide; a += 444) for (let b = Math.floor(v0 / 444) * 444; b < v0 + tall; b += 444) q.drawImage(meadow, a, b, 444.4, 444.4);
  else { q.fillStyle = "#7fae3c"; q.fillRect(u0, v0, p.wide, tall); }
  const ground = townSheet("zone_" + p.zone);
  if (ground.naturalWidth) q.drawImage(ground, 0, 0, z.w, z.h);
  const mine = p.things.map(([n, x, y, k]) => [n, p.at[0] + x, p.at[1] + y, k]), props = [...z.props, ...edgeTrees(p.zone), ...(z.fences ??= zoneFence(z))].filter(([n, x, y]) => n !== "village" && !(n.startsWith("cow") && p.zone === "dairy") &&
    x > u0 - 170 && x < u0 + p.wide + 170 && y > v0 - 10 && y < v0 + tall + 90 && !(y > p.at[1] + 14 && Math.abs(x - p.at[0]) < p.wide * 0.45));
  for (const [n, x, y, k] of [...props, ...mine].sort((a, b) => a[2] - b[2])) { q.save(); q.translate(x, y); photoThing(q, n, k); q.restore(); }
  q.restore();
  photoWeather(q, p, w, h);
}
function photoWeather(q, p, w, h) {
  const rnd = (i) => (Math.sin(i * 127.1 + 3.7) * 43758.5453 % 1 + 1) % 1, glow = (x, y, r, c, a) => { const f = q.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, c); f.addColorStop(1, c.slice(0, 7) + "00"); q.globalAlpha = a; q.fillStyle = f; q.fillRect(x - r, y - r, 2 * r, 2 * r); q.globalAlpha = 1; };
  q.save();
  if (p.light) { q.fillStyle = p.light; q.fillRect(0, 0, w, h); }
  if (p.fx === "rain") { q.strokeStyle = "#e8f4ffb0"; q.lineWidth = w / 520; q.beginPath(); for (let i = 0; i < 170; i++) { const x = rnd(i) * w * 1.2, y = rnd(i + 500) * h, l = h * (0.05 + 0.06 * rnd(i + 90)); q.moveTo(x, y); q.lineTo(x - l * 0.35, y + l); } q.stroke(); }
  if (p.fx === "dust") for (let i = 0; i < 12; i++) glow(rnd(i) * w, h * (0.45 + 0.5 * rnd(i + 40)), h * 0.3, "#f2cf8e", 0.4);
  if (p.fx === "mist") { for (let i = 0; i < 14; i++) glow(rnd(i) * w, h * rnd(i + 40), h * 0.36, "#f3f8ff", 0.42); }
  if (p.fx === "sun") { q.globalCompositeOperation = "lighter"; glow(w * 0.86, h * 0.08, h * 0.9, "#ffd97a", 0.42); }
  if (p.fx === "lamps") { q.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const x = w * (i + 0.5) / 9, y = h * (0.1 + 0.07 * Math.sin(i / 8 * Math.PI)); glow(x, y, h * 0.13, "#ffb94a", 0.34); } q.globalCompositeOperation = "source-over"; }
  if (p.fx === "flags" || p.fx === "lamps") {
    const at = (t) => [w * t, h * (0.03 + 0.09 * Math.sin(t * Math.PI))];
    q.strokeStyle = "#6b4226"; q.lineWidth = w / 420; q.beginPath(); for (let i = 0; i <= 30; i++) q[i ? "lineTo" : "moveTo"](...at(i / 30)); q.stroke();
    for (let i = 0; i < 15; i++) { const [x, y] = at((i + 0.5) / 15), r = w / 44; q.fillStyle = ["#d8443a", "#fff3d2", "#2d5fa6", "#f2b632", "#3d9a5e"][i % 5]; if (p.fx === "lamps") { q.fillStyle = "#ffcf6a"; q.beginPath(); q.ellipse(x, y + r * 0.6, r * 0.36, r * 0.5, 0, 0, 7); q.fill(); } else { q.beginPath(); q.moveTo(x - r * 0.8, y); q.lineTo(x + r * 0.8, y); q.lineTo(x, y + r * 1.7); q.fill(); } }
  }
  if (p.fx === "confetti") for (let i = 0; i < 70; i++) { q.save(); q.translate(rnd(i) * w, rnd(i + 200) * h * 0.75); q.rotate(rnd(i + 7) * 6); q.fillStyle = ["#d8443a", "#ffd34a", "#5fb8dc", "#f07fa0", "#8fce6a"][i % 5]; q.fillRect(0, 0, w / 90, w / 160); q.restore(); }
  q.restore();
}
// A canvas element with the picture; it is painted again as its sheets arrive.
function photoCanvas(p, w = 900, h = 420, cls = "photo") {
  const e = document.createElement("canvas"), q = e.getContext("2d");
  e.width = w; e.height = h; e.className = cls; e.setAttribute("aria-hidden", "true");
  let due = 0;
  const paint = () => { due = 0; q.clearRect(0, 0, w, h); paintPhoto(q, p, w, h); }, later = () => { due ||= setTimeout(paint, 60); };
  for (const n of photoSheets(p)) { const img = townSheet(n); if (!img.complete || !img.naturalWidth) img.addEventListener("load", later, { once: true }); }
  for (const n of ["items", "goods", "extra", "finds", "standin"]) { const img = sheets[n].img; if (!img.naturalWidth) img.addEventListener("load", later, { once: true }); }
  if (!meadow.naturalWidth) meadow.addEventListener?.("load", later, { once: true });
  paint();
  return e;
}

// --- In the newspaper ---
const plainFront = newsFront;
newsFront = function (paper, e) {
  plainFront(paper, e);
  const box = panel.querySelector(".newsArt");
  if (box && newsPhotos[e.id]) box.replaceChildren(photoCanvas(newsPhotos[e.id], 900, 420, "newsPhoto"));
};

// --- At the end of a chapter, and again from the grandfather's notebook ---
function chapterPicture(id) {
  const c = mainStory.find((x) => x.id === id);
  keys = {}; queue = []; panel.replaceChildren();
  const view = shopEl("div", "jadeView photoView"), head = shopEl("div", "shopHead"), names = shopEl("div");
  names.append(shopEl("strong", "", c.name), shopEl("small", "", (c.book ? "หน้าที่ " + (mainStory.indexOf(c) - 4) : "บทที่ " + (mainStory.indexOf(c) + 1)) + " • " + thaiDateText(s.story.done[id] || s.day)));
  const back = control("ดูสมุดของปู่", () => storyBook(0)); back.className = "primary";
  head.append(names, closeButton());
  const frame = shopEl("figure", "photoFrame"); frame.append(photoCanvas(chapterPhotos[id], 1000, 560), shopEl("figcaption", "", c.page), shopEl("p", "perk", "✨ " + c.perk));
  view.append(head, frame, back); panel.append(view);
  if (!panel.open) panel.showModal();
}
const plainBook = storyBook;
let chapterFresh = "";
const plainFinale = finaleOf;
finaleOf = function (key) { chapterFresh = isChapter(key) ? key : ""; plainFinale(key); };
storyBook = function (tab) {
  if (chapterFresh && storyDone(chapterFresh)) { const id = chapterFresh; chapterFresh = ""; return chapterPicture(id); }
  plainBook(tab);
  if (storyTab) return;
  // A finished chapter's picture opens large.
  panel.querySelectorAll(".sagaCard").forEach((card, i) => {
    const c = mainStory[i], small = card.querySelector(".sagaPic");
    if (!c || !storyDone(c.id) || !small) return;
    const b = control("", () => chapterPicture(c.id)); b.className = "sagaPhoto"; b.setAttribute("aria-label", "ดูภาพ" + c.name);
    b.append(photoCanvas(chapterPhotos[c.id], 320, 200)); small.replaceWith(b);
  });
};

// --- The peddler: the bamboo-hat farmer in other clothes, with a grey moustache ---
let peddlerCell = null;
function drawPeddler(now) {
  const img = townSheet("title_farmer");
  if (!img.naturalWidth) return;
  if (!peddlerCell) {
    peddlerCell = document.createElement("canvas"); peddlerCell.width = peddlerCell.height = 300;
    const q = peddlerCell.getContext("2d", { willReadFrequently: true });
    q.drawImage(img, 4 * 300, 600, 300, 300, 0, 0, 300, 300);
    const d = q.getImageData(0, 0, 300, 300), v = d.data;
    for (let k = 0; k < v.length; k += 4) {
      const y = Math.floor(k / 1200), [r, G, b] = [v[k], v[k + 1], v[k + 2]], lum = (r + G + b) / 765;
      if (v[k + 3] < 20 || y < 178) { if (y > 40 && y < 178 && lum < 0.36 && lum > 0.12 && r < 110) { const m = 150 * lum + 70; v[k] = m; v[k + 1] = m; v[k + 2] = m + 4; } continue; }
      if (Math.max(r, G, b) - Math.min(r, G, b) < 58 && lum > 0.45) { v[k] = r * 0.42; v[k + 1] = G * 0.68; v[k + 2] = b * 0.72; }
      else if (b >= r - 8 && lum < 0.45) { v[k] = r * 1.7; v[k + 1] = G * 0.85; v[k + 2] = b * 0.5; }
    }
    q.putImageData(d, 0, 0);
  }
  g.fillStyle = "#383c2466"; g.beginPath(); g.ellipse(1, -2, 16, 5.6, 0, 0, 7); g.fill();
  const sway = Math.sin(now / 640) * 0.012;
  g.save(); g.rotate(sway); g.scale(1, 1 + Math.sin(now / 520) * 0.008); g.imageSmoothingQuality = "high"; g.drawImage(peddlerCell, -52, -94, 104, 104); g.restore();
}

// --- Eating at the table ---
// The farmer behind the table, a spoon going from the plate to the mouth three times. Taps go
// through it, so it never holds up the next dish.
const plainMeals = mealMenu;
mealMenu = function (...a) {
  plainMeals(...a);
  if (mealEating) { const m = mealEating; mealEating = null; eatScene(m); }
};
function eatScene(m) {
  panel.querySelector(".eatScene")?.remove();
  const box = shopEl("div", "eatScene"), e = document.createElement("canvas"), q = e.getContext("2d"), start = performance.now(), ms = 2800;
  e.width = 640; e.height = 440; box.setAttribute("aria-hidden", "true"); box.append(e); panel.append(box);
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const step = () => {
    const now = performance.now(), t = (now - start) / ms;
    if (t >= 1 || !box.isConnected || !panel.open) return box.remove();
    const bite = (t * 3.4) % 1, eating = t < 0.88, up = eating ? ease(bite / 0.34) - ease((bite - 0.62) / 0.3) : 0, chew = eating && bite > 0.5 ? Math.sin(now / 55) * 1.4 : 0;
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 640, 440);
    q.save(); q.translate(320, 404); q.scale(1.18, 1.18); q.translate(0, -290 + 3 * up + chew); q.rotate(-0.015 * up);
    studioArt.hero(q, 0, null, { outfit: s.outfit, pose: null, preview: true });
    q.restore();
    // The table hides everything below the waist.
    q.fillStyle = "#5b2f17"; q.beginPath(); q.roundRect(40, 318, 560, 130, 18); q.fill();
    q.fillStyle = "#b46e38"; q.beginPath(); q.roundRect(46, 322, 548, 130, 15); q.fill();
    q.fillStyle = "#d39152"; q.beginPath(); q.roundRect(46, 322, 548, 62, 15); q.fill();
    q.strokeStyle = "#8a4c22"; q.lineWidth = 3; for (const y of [343, 364]) { q.beginPath(); q.moveTo(58, y); q.lineTo(582, y); q.stroke(); }
    q.fillStyle = "#3a1c0c55"; q.beginPath(); q.ellipse(320, 376, 92, 20, 0, 0, 7); q.fill();
    q.fillStyle = "#fffaf0"; q.strokeStyle = "#6b3f22"; q.lineWidth = 4; q.beginPath(); q.ellipse(320, 366, 88, 24, 0, 0, 7); q.fill(); q.stroke();
    const [sheet, n] = mealPicture(m), left = 1 - 0.55 * Math.min(1, t / 0.88), w = 96 * (0.6 + 0.4 * left);
    if (!drawCell(q, sheet, n, 320 - w / 2, 372 - w * 0.86, w, w)) { q.font = "64px system-ui"; q.textAlign = "center"; q.fillText("🍚", 320, 366); }
    for (let i = 0; i < 3; i++) { q.strokeStyle = "#ffffff" + ["70", "58", "48"][i]; q.lineWidth = 6; q.lineCap = "round"; q.beginPath(); const y = 352 - ((now / 30 + i * 13) % 34), x = [196, 214, 436][i]; q.moveTo(x, y); q.quadraticCurveTo(x + 9 * Math.sin(now / 300 + i), y - 12, x, y - 24); q.stroke(); }
    // Arm and spoon.
    const hand = [392 - 44 * up, 338 - 84 * up], elbow = [446 - 6 * up, 330 - 34 * up], sleeve = wearTone("shirt", s.outfit ? "#c05925" : "#433469", s.outfit), line = (a, b, wide, col) => { q.lineCap = "round"; q.lineWidth = wide; q.strokeStyle = col; q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.stroke(); };
    line([398, 264], elbow, 36, "#211833"); line([398, 264], elbow, 30, sleeve); line(elbow, hand, 28, "#652f1c"); line(elbow, hand, 22, "#f5ae63");
    const tip = [hand[0] - 34 - 6 * up, hand[1] + 14 - 20 * up]; line(hand, tip, 9, "#5b6268"); line(hand, tip, 5, "#dfe6ea");
    q.fillStyle = "#dfe6ea"; q.strokeStyle = "#5b6268"; q.lineWidth = 3; q.beginPath(); q.ellipse(...tip, 13, 9, -0.3, 0, 7); q.fill(); q.stroke();
    if (up > 0.02 && bite < 0.5) { q.fillStyle = "#fffdf4"; q.beginPath(); q.ellipse(tip[0], tip[1] - 4, 9, 6, 0, 0, 7); q.fill(); }
    q.fillStyle = "#f5ae63"; q.strokeStyle = "#652f1c"; q.lineWidth = 3; q.beginPath(); q.arc(...hand, 15, 0, 7); q.fill(); q.stroke();
    if (!eating) { q.fillStyle = "#e8604f"; q.font = "bold 46px system-ui"; q.textAlign = "center"; q.fillText("♥", 320 + 96, 96 - 160 * (t - 0.88)); }
    requestAnimationFrame(step);
  };
  step();
}

// --- The wedding photograph ---
const garland = (q, k) => { // jasmine and marigold round the neck
  for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, x = 11 * Math.cos(a), y = -39 + 17 * Math.sin(a); q.fillStyle = i % 3 ? "#fffdf2" : "#ffc93a"; q.strokeStyle = "#8a6a3a"; q.lineWidth = 0.7; q.beginPath(); q.arc(x * k, y * k, 2.5 * k, 0, 7); q.fill(); q.stroke(); }
  q.fillStyle = "#e2574a"; q.beginPath(); q.arc(0, -19 * k, 3 * k, 0, 7); q.fill();
};
function weddingPhoto(who) {
  const guests = ["ผู้ใหญ่บ้าน:5", "ยายมา:5", "ป้าแดง:6", "เฮียชัย:6", "ช่างภูผา:6", "น้าเปี๊ยก:6"].map((n) => "@" + n), at = [[-112, 2], [112, 2], [-160, 18], [160, 18], [-206, 4], [206, 4]];
  return { zone: "temple", at: [620, 640], wide: 520, fx: "confetti", things: [["arch", 0, -14, 1.5], ["me:0", -30, 12], ["@" + who + ":5", 34, 12], ["~", -30, 12.1], ["~", 34, 12.1], ["trays", 0, 44, 1.2], ...guests.map((n, i) => [n, ...at[i]])] };
}
const plainPhotoThing = photoThing;
photoThing = function (q, name, k = 1) { return name === "~" ? garland(q, k) : plainPhotoThing(q, name, k); };

// The village: scenes to walk through, the people in them, and the way there and back.
// Positions are "map units", 2.2 game pixels each. While the player is here s.x and s.y are
// tiles around (1000, 1000), far from any farm tile, so walking, tapping and the camera are shared
// with the farm. The game is only saved in the house, so those tiles never reach a save.
const townScale = 2.2, townAt = 1000, villageTrip = 15, tripMinutes = () => villageTrip - (typeof storyDone === "function" && storyDone("arch") ? 5 : 0), townClose = 1020;
let town = null; // { x, y } the farm tile to come back to, while in the village
// Each scene of townzones.js lies on its own stretch of map units, far from the next one, so distances
// between people in different scenes are always large. pin: the marker on the painted map page.
const townPlaces = {
  farm: { name: "ฟาร์มเรา", pin: [115, 224] }, farmgate: { name: "ทางเข้าหมู่บ้าน", pin: [120, 256], quiet: true },
  cave: { name: "ทางขึ้นเขา", pin: [160, 133] }, temple: { name: "วัด", pin: [385, 148] }, park: { name: "สวนสาธารณะ", pin: [690, 118] },
  library: { name: "ห้องสมุด", pin: [272, 186] }, bank: { name: "ธนาคาร", pin: [562, 182] }, clinic: { name: "คลินิก", pin: [530, 262] },
  square: { name: "ลานกิจกรรม", pin: [415, 258] }, coop: { name: "สหกรณ์", pin: [322, 334] }, workshop: { name: "โรงช่าง", pin: [222, 272] },
  bakery: { name: "ร้านขนมบัว", pin: [672, 300] }, market: { name: "ตลาดน้ำ", pin: [440, 412] }, beach: { name: "ท่าเรือ", pin: [650, 393] },
  laneway: { name: "ย่านช่าง", pin: [262, 250], quiet: true }, avenue: { name: "ถนนกลางหมู่บ้าน", pin: [600, 232], quiet: true },
  dairy: { name: "ฟาร์มโคนม", pin: [85, 412] }, garden: { name: "สวนดอกไม้", pin: [300, 512] },
  tea: { name: "ไร่ชาบนดอย", pin: [130, 48] }, star: { name: "ลานดูดาว", pin: [340, 34] }, mangrove: { name: "ป่าชายเลน", pin: [735, 480] },
};
// Homes and halls of homes.js; not on the map page.
for (const [key, name] of Object.entries({ h_seng: "กระท่อมชาแปะเส็ง", h_kan: "หอดูดาวของก้าน", h_ing: "ธนาคารปูอิงฟ้า", h_head: "บ้านผู้ใหญ่บ้าน", h_daeng: "บ้านป้าแดง", h_chai: "บ้านเฮียชัย", h_piak: "บ้านน้าเปี๊ยก", h_ma: "บ้านยายมา", h_ann: "บ้านครูแอน", h_pha: "บ้านช่างภูผา", h_ton: "บ้านพี่ต้น", h_bua: "บ้านบัว", h_fon: "บ้านน้ำฝน", h_mei: "บ้านเหมย", h_pim: "บ้านพิมพ์ชนก", h_sai: "บ้านสายธาร", h_lin: "บ้านลิน", h_mali: "เรือนกระจกมะลิ", vihara: "วิหาร", barnroom: "โรงนา" }))
  townPlaces[key] = { name, quiet: true, pin: Object.values(townZones).find((z) => z.places[key]).pin };
const zoneIds = Object.keys(townZones), zoneWide = 2400;
const zoneUnit = (zone, x, y) => [(zoneIds.indexOf(zone) * zoneWide + x) / townScale, y / townScale];
for (const zone of zoneIds) for (const [key, q] of Object.entries(townZones[zone].places)) {
  const [x, y] = zoneUnit(zone, ...q.at);
  Object.assign(townPlaces[key], { zone, x, y, slots: q.slots.map((a) => zoneUnit(zone, ...a)) });
}
// The scene a map unit lies in, and the position inside it in pixels.
const zoneOf = (u) => zoneIds[Math.floor((u * townScale + (zoneWide - 1440) / 2) / zoneWide)];
const zoneSpot = (u, v) => { const zone = zoneOf(u); return [zone, u * townScale - zoneIds.indexOf(zone) * zoneWide, v * townScale]; };
const townSheets = {};
function townSheet(name) {
  if (!townSheets[name]) { townSheets[name] = new Image(); townSheets[name].src = "assets/" + name + ".webp"; }
  return townSheets[name];
}
// Tile <-> map unit.
const townUnit = (x, y) => [((x - townAt) - (y - townAt)) * 24 / townScale, ((x - townAt) + (y - townAt)) * 12 / townScale];
function townTile(u, v) {
  const a = u * townScale / 24, b = v * townScale / 12;
  return [Math.round((a + b) / 2) + townAt, Math.round((b - a) / 2) + townAt];
}
const townMask = new Map(), townDoors = new Map(); // "x,y" of a door tile -> place
const lineGap = (x, y, ax, ay, bx, by, tall = 1) => {
  const dx = bx - ax, dy = (by - ay) * tall, f = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * tall * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - dx * f, (y - ay) * tall - dy * f);
};
const alongLine = (pts, x, y) => { let d = 1e9; for (let i = 0; i + 3 < pts.length; i += 2) d = Math.min(d, lineGap(x, y, pts[i], pts[i + 1], pts[i + 2], pts[i + 3])); return d; };
function inWater(z, x, y, more = 0) {
  return (z.water || []).some((q) => q[0] === "pond" ? ((x - q[1]) / (q[3] + more)) ** 2 + ((y - q[2]) / (q[4] + more)) ** 2 < 1
    : q[0] === "sea" ? y > q[1] - 14 - more + 16 * Math.sin(x / 150) : alongLine(q.slice(2), x, y) < q[1] / 2 + 4 + more);
}
const onRoad = (z, x, y, more = 0) => (z.roads || []).some((r) => alongLine(r.slice(1), x, y) < r[0] / 2 + more);
// Tiles from the middle of something standing at (px, py).
const tileGap = (x, y, px, py) => { const a = (x - px) / 24, b = (y - py) / 12; return [(a + b) / 2, (b - a) / 2]; };
// The building a place belongs to.
const propOf = (zone, key) => { const { of } = townZones[zone].places[key]; return townZones[zone].props.find((p) => (of ? p[1] === of[0] && p[2] === of[1] : p[0] === key)); };
for (const zone of zoneIds) for (const [key, q] of Object.entries(townZones[zone].places)) if (q.door) {
  const b = propOf(zone, key), [u, v] = zoneUnit(zone, b[1] + (q.door[0] - q.door[1]) * 24, b[2] + (q.door[0] + q.door[1]) * 12);
  townPlaces[key].door = townTile(u, v); townDoors.set(townPlaces[key].door.join(), key);
}
function zoneOpen(z, x, y) {
  if (x < 4 || y < 4 || x > z.w - 4 || y > z.h - 4) return false;
  const road = onRoad(z, x, y, 6);
  if (!road && (x < 66 || x > z.w - 66 || y < 190 || y > z.h - 44)) return false;
  if ((z.planks || []).some((q) => alongLine(q, x, y) < 21) || (z.bridges || []).some((q) => alongLine(q, x, y) < 28)) return true;
  if (inWater(z, x, y, 6)) return false;
  if ((z.fields || []).some(([px, py, a, b]) => { const [p, q] = tileGap(x, y, px, py); return Math.abs(p) < a / 2 + 0.2 && Math.abs(q) < b / 2 + 0.2; })) return false;
  if ((z.pens || []).some(([px, py, a, b]) => ((x - px) / a) ** 2 + ((y - py) / b) ** 2 < 1)) return false;
  if ((z.fence || []).some((q) => alongLine(q, x, y) < 15)) return false;
  return !z.props.some(([, px, py, , a, b]) => { if (!a) return false; const [p, q] = tileGap(x, y, px, py); return Math.abs(p) < a / 2 + 0.05 && Math.abs(q) < b / 2 + 0.05; });
}
function townWalkable(x, y) {
  const key = x + "," + y;
  if (townMask.has(key)) return townMask.get(key);
  const [zone, px, py] = zoneSpot(...townUnit(x, y)), ok = !!zone && (townDoors.has(key) || zoneOpen(townZones[zone], px, py));
  townMask.set(key, ok);
  return ok;
}
// Closest walkable tile to a map unit.
function townNear(u, v) {
  const [x, y] = townTile(u, v);
  let best = null, far = 1e9;
  for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (townWalkable(x + a, y + b)) {
    const [p, q] = townUnit(x + a, y + b), d = Math.hypot(p - u, (q - v) * 1.6);
    if (d < far) { far = d; best = [x + a, y + b]; }
  }
  return best;
}

// The same, but clear of the people standing around.
function townFree(u, v) {
  const [x, y] = townTile(u, v);
  let best = null, far = 1e9;
  for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (townWalkable(x + a, y + b)) {
    const [p, q] = townUnit(x + a, y + b), d = Math.hypot(p - u, (q - v) * 1.6);
    if (d < far && villagerNames.every((w) => !folk[w] || Math.hypot(folk[w].u - p, (folk[w].v - q) * 1.6) > 24)) { far = d; best = [x + a, y + b]; }
  }
  return best || townNear(u, v);
}

// --- Who is where ---
const townSlots = {};
for (const who of villagerNames) for (const place of new Set(villagers[who].day.map((d) => d[1]))) if (townPlaces[place]) {
  const list = townSlots[place] ??= [];
  list.push(who);
}
let slotOf = (who, place) => townPlaces[place].slots[Math.max(0, (townSlots[place] || []).indexOf(who)) % townPlaces[place].slots.length];
function placeOf(who, minutes = s.t) {
  const h = 6 + minutes / 60;
  let at = "home";
  for (const [from, place] of villagers[who].day) if (h >= from) at = place;
  return at;
}
let placeName = (who) => { const p = placeOf(who); return p === "home" ? "กลับบ้านแล้ว" : townPlaces[p].name; };
const folk = {}; // who -> { place, u, v, path, dir, act, until } while the village is open
function walkRoute(from, to) {
  const start = townNear(...from), goal = townNear(...to);
  if (!start || !goal) return [to];
  const q = [[...start, null]], seen = new Set([start.join()]);
  for (let n = 0; n < q.length; n++) {
    let node = q[n];
    if (node[0] === goal[0] && node[1] === goal[1]) {
      const path = [to];
      for (node = node[2]; node; node = node[2]) path.unshift(townUnit(node[0], node[1]));
      return path;
    }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = node[0] + a, y = node[1] + b, k = x + "," + y;
      if (seen.has(k) || !townWalkable(x, y)) continue;
      seen.add(k); q.push([x, y, node]);
    }
  }
  return [to];
}
// The scenes someone passes on the way, as the exits taken; and where each exit lets out in the next scene.
function zonePath(a, b) {
  const q = [[a, null, null]], seen = new Set([a]);
  for (let n = 0; n < q.length; n++) {
    let node = q[n];
    if (node[0] === b) { const out = []; for (; node[1]; node = node[1]) out.unshift(node[2]); return out; }
    for (const exit of townZones[node[0]].exits) if (townZones[exit[3]] && !seen.has(exit[3])) { seen.add(exit[3]); q.push([exit[3], node, exit]); }
  }
  return [];
}
const exitSide = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] };
const exitUnit = (zone, exit, inside) => zoneUnit(zone, exit[1] + exitSide[exit[0]][0] * inside, exit[2] + exitSide[exit[0]][1] * inside);
const wayIn = (zone, from) => exitUnit(zone, townZones[zone].exits.find((e) => e[3] === from) || townZones[zone].exits[0], 84);
function townRoute(from, to) {
  const path = []; let zone = zoneOf(from[0]), at = from;
  for (const exit of zonePath(zone, zoneOf(to[0]))) {
    path.push(...walkRoute(at, exitUnit(zone, exit, 16)));
    at = wayIn(exit[3], zone); zone = exit[3];
    path.push([...at, 1]); // steps into the next scene
  }
  return path.concat(walkRoute(at, to));
}
function placeFolk() {
  for (const who of villagerNames) {
    const place = placeOf(who);
    if (place === "home") { delete folk[who]; continue; }
    const [u, v] = slotOf(who, place);
    folk[who] = { place, u, v, path: [], dir: 0, act: 0, until: 0 };
  }
}
function moveFolk(seconds) {
  for (const who of villagerNames) {
    const place = placeOf(who);
    let f = folk[who];
    if (place === "home") { delete folk[who]; continue; }
    if (!f) { placeFolkAt(who, place); continue; }
    if (f.place !== place) { f.path = townRoute([f.u, f.v], slotOf(who, place)); f.place = place; }
    let left = 34 * seconds;
    while (left > 0 && f.path.length) {
      const [u, v, over] = f.path[0];
      if (over) { f.u = u; f.v = v; f.path.shift(); continue; }
      const du = u - f.u, dv = v - f.v, d = Math.hypot(du, dv);
      if (d <= left) { f.u = u; f.v = v; f.path.shift(); left -= d; continue; }
      f.dir = folkDir(du, dv);
      f.u += du / d * left; f.v += dv / d * left; left = 0;
    }
  }
}
function placeFolkAt(who, place) {
  const [u, v] = slotOf(who, place);
  folk[who] = { place, u, v, path: [], dir: 0, act: 0, until: 0 };
}
// Sheet columns run S SE E NE N NW W SW.
const folkDir = (du, dv) => (Math.round(Math.atan2(du, dv * 1.6) / (Math.PI / 4)) + 8) % 8;

// --- Going there and back ---
function enterVillage(place = "farm") {
  if (town) return goPlace(place);
  if (heldPet()) return say("วาง" + heldPet().name + "ก่อนไปหมู่บ้าน");
  if (s.t >= townClose) return say("ดึกแล้ว ชาวบ้านปิดบ้านกันหมด พรุ่งนี้ค่อยไปนะ");
  if (panel.open) panel.close();
  if (room >= 0) leave();
  cancelStep(); equip(0);
  digging = false; jarPlacement = false; visiting = stroking = null; action = null; ride = 0; sip = null;
  town = { x: s.x, y: s.y };
  s.t = Math.min(1079, s.t + tripMinutes());
  const p = townPlaces[place];
  placeFolk(); refreshQuests();
  townPut(...townFree(p.x, p.y));
  dir = 0; facing = 1;
  document.body.classList.add("village");
  $("speech").hidden = true;
  barHeld = ""; buildBar();
  s.npc.been = 1;
  say(p.name === "ฟาร์มเรา" ? "ถึงหมู่บ้านแล้ว • แตะพื้นเพื่อเดิน แตะชาวบ้านเพื่อคุย" : "ถึง" + p.name + "แล้ว");
}
function townPut(x, y) { s.x = fromX = camX = x; s.y = fromY = camY = y; walking = 0; queue = []; keys = {}; focusTile = null; }
function leaveVillage(quiet = false) {
  if (!town) return;
  const back = town;
  town = null; talkGoal = null;
  if (panel.open) panel.close();
  townPut(back.x, back.y);
  document.body.classList.remove("village");
  barHeld = ""; buildBar();
  if (!quiet) { s.t = Math.min(1079, s.t + tripMinutes()); say("กลับถึงฟาร์มแล้ว"); }
}
// --- From scene to scene ---
let zoneFade = -1e9;
const zoneHere = () => zoneOf(townUnit(s.x, s.y)[0]);
function showZone(zone) { dropZonePictures(zone); zoneFade = performance.now(); say(townZones[zone].name); }
// Puts the player near a map unit of another scene; nothing happens when it is this one.
function hopTo(u, v) {
  if (zoneOf(u) === zoneHere()) return false;
  townPut(...townFree(u, v + 14)); showZone(zoneOf(u));
  return true;
}
function takeExit() {
  const [zone, x, y] = zoneSpot(...townUnit(s.x, s.y)), z = townZones[zone];
  const exit = z?.exits.find(([side, ex, ey]) => (side === "w" ? x < 30 : side === "e" ? x > z.w - 30 : side === "n" ? y < 30 : y > z.h - 30) && Math.hypot(x - ex, y - ey) < 90);
  if (!exit) return false;
  if (exit[3] === "farm") { visitPlace("farm"); return true; }
  const held = keys, guest = talkGoal;
  townPut(...townFree(...wayIn(exit[3], zone))); keys = held; talkGoal = guest && folk[guest] && zoneOf(folk[guest].u) === exit[3] ? guest : null;
  showZone(exit[3]);
  return true;
}
function goPlace(place) {
  if (panel.open) panel.close();
  if (place === "farm") return leaveVillage();
  const p = townPlaces[place];
  talkGoal = null;
  if (hopTo(p.x, p.y)) return;
  travel(...townFree(p.x, p.y));
}
// A save made in an older test build could hold a village tile.
if (s.x >= 900 || s.y >= 900) { s.x = fromX = 8; s.y = fromY = 9; }

// --- Talking distance, taps and keys ---
let talkGoal = null;
const farmerUnit = () => townUnit(camX, camY);
const folkGap = (who) => { const [u, v] = farmerUnit(), f = folk[who]; return f ? Math.hypot(f.u - u, (f.v - v) * 1.6) : 1e9; };
function nearestFolk(reach = 32) {
  let best = null, far = reach;
  for (const who of folkHere()) { const d = folkGap(who); if (d < far) { far = d; best = who; } }
  return best;
}
function meet(who) {
  if (!folk[who]) return say(who + "ไม่อยู่ตอนนี้");
  if (folkGap(who) <= 32) { talkGoal = null; queue = []; faceFolk(who); return openTalk(who); }
  hopTo(folk[who].u, folk[who].v);
  talkGoal = who;
  travel(...townReach(folk[who].u, folk[who].v));
}
function faceFolk(who) {
  const f = folk[who], [u, v] = farmerUnit();
  face(f.u - u, (f.v - v) * 1.6);
  f.dir = folkDir(u - f.u, v - f.v);
}
let townCam = [0, 0]; // top-left of the screen in world pixels
function townTap(e) {
  const px = e.clientX * W / innerWidth + townCam[0], py = e.clientY * H / innerHeight + townCam[1];
  let hit = null;
  for (const who of folkHere()) {
    const f = folk[who], u = f.u * townScale, v = f.v * townScale, h = villagers[who].h;
    if (Math.abs(px - u) < 24 && py < v + 8 && py > v - h - 10 && (!hit || v > folk[hit].v * townScale)) hit = who;
  }
  if (hit) return meet(hit);
  talkGoal = null;
  const spot = townReach(px / townScale, py / townScale);
  if (!spot) return say("ตรงนั้นเดินไปไม่ได้ ลองแตะบนทางเดิน");
  travel(...spot);
}

const farmWalkable = walkable;
walkable = (x, y) => (town ? townWalkable(x, y) : farmWalkable(x, y));
const farmPick = pickForage;
pickForage = function () { if (!town) return farmPick(); };
const farmTarget = target;
target = function (e) {
  if (!town) return farmTarget(e);
  return townTile((e.clientX * W / innerWidth + townCam[0]) / townScale, (e.clientY * H / innerHeight + townCam[1]) / townScale);
};
const plainPointer = farmPointer;
farmPointer = function (e, ...rest) { return town ? townTap(e) : plainPointer(e, ...rest); };
const farmUseHand = useHand;
useHand = function (...rest) {
  if (!town) return farmUseHand(...rest);
  if (panel.open || help.open) return;
  const who = nearestFolk(46);
  if (who) return meet(who);
  const thing = nearProp();
  if (thing) return useProp(thing);
  say("เข้าไปใกล้ชาวบ้านก่อน แล้วกดคุย");
};
const farmCharge = canCharge;
canCharge = () => !town && farmCharge();
const farmSlot = runSlot;
runSlot = function (t) { if (!town) return farmSlot(t); };
const farmMount = mount;
mount = function () { return town ? say("จักรยานจอดอยู่ที่ฟาร์ม") : farmMount(); };
// Anything that belongs to the farm takes the player home first.
const townEnter = enter;
enter = function (i) { leaveVillage(true); return townEnter(i); };
const townHome = yardHome;
yardHome = function () { leaveVillage(true); return townHome(); };
const townMove = beginMove;
beginMove = function (i) { leaveVillage(true); return townMove(i); };
const townPets = petsPage;
petsPage = function (...a) { leaveVillage(true); return townPets(...a); };
const townSleep = sleepDay;
sleepDay = function (...a) { leaveVillage(true); return townSleep(...a); };

const farmBar = buildBar;
buildBar = function () {
  farmBar();
  if (!town) return;
  const bar = $("bar"), dock = bar.querySelector(".dock");
  dock.classList.add("townDock");
  dock.setAttribute("aria-label", "หมู่บ้าน");
  dock.replaceChildren(...[["🗺", "แผนที่", () => villageMap()], ["💬", "คุย", () => useHand()], ["💞", "เพื่อนบ้าน", () => friendsBook()], ["🏡", "กลับฟาร์ม", () => visitPlace("farm")]].map(([icon, label, fn]) => {
    const b = control(label, fn), i = document.createElement("span");
    i.textContent = icon; b.prepend(i); b.className = "townBtn";
    return b;
  }));
};

// --- Drawing ---
function folkSprite(who, now) {
  const f = folk[who], v = villagers[who], moving = f.path.length > 0;
  shadeFolk();
  const bob = moving ? -2.2 * Math.abs(Math.sin(now / 130)) : 0;
  if (v.row === undefined) return standIn(who, now, bob);
  const size = v.h / 192 * 224, acting = !moving && now < f.until, near = !moving && folkGap(who) < 60;
  const set = v.kin ? "kin_" : "npc_";
  let sheet = set + "stand", col = f.dir, flip = 1;
  if (acting) { sheet = set + "act"; col = 4 + f.act; }
  else if (!moving && !near) {
    // Rest most of the time, blink now and then, and work in short bursts.
    const t = (now / 1000 + v.row * 3.7) % 9;
    sheet = set + "act"; col = t > 5.5 ? 2 + (Math.floor(t * 2.5) % 2) : t % 3 < 0.16 ? 1 : 0;
  } else if (near) { const [u, w] = farmerUnit(); col = folkDir(u - f.u, w - f.v); }
  if (acting && farmerUnit()[0] < f.u) flip = -1;
  const img = townSheet(sheet);
  if (!img.naturalWidth) return standIn(who, now, bob);
  g.save();
  g.scale(flip, 1);
  g.imageSmoothingQuality = "high";
  g.drawImage(img, col * 160, v.row * 160, 160, 160, -size / 2, bob - size * 208 / 224, size, size);
  g.restore();
}
function shadeFolk() { g.fillStyle = "#383c2466"; g.beginPath(); g.ellipse(1, -2, 16, 5.6, 0, 0, 7); g.fill(); }
// Stand-in body with the approved portrait as the head, until the map sprites are drawn.
function standIn(who, now, bob) {
  const v = villagers[who], img = v.row === undefined ? townSheet("npc_women") : townSheet(v.kin ? "kin_faces" : "npc_faces");
  const sway = Math.sin(now / 620 + who.length) * 0.7;
  g.save();
  g.translate(0, bob);
  g.lineWidth = 1.4; g.strokeStyle = "#5b3020"; g.lineJoin = g.lineCap = "round";
  g.fillStyle = "#f0b98a";
  for (const x of [-5, 5]) { g.beginPath(); g.ellipse(x, -2, 3.6, 2.4, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = v.dress || "#6c7f8f";
  g.beginPath(); g.moveTo(-7, -42); g.quadraticCurveTo(-9, -26, -14 + sway, -5); g.quadraticCurveTo(0, 1, 14 + sway, -5); g.quadraticCurveTo(9, -26, 7, -42); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = v.apron || "#d8c49a";
  g.beginPath(); g.moveTo(-5, -32); g.lineTo(5, -32); g.lineTo(7.5 + sway, -9); g.quadraticCurveTo(0, -6, -7.5 + sway, -9); g.closePath(); g.fill();
  for (const d of [-1, 1]) { g.lineWidth = 6; g.strokeStyle = "#5b3020"; g.beginPath(); g.moveTo(d * 8, -39); g.lineTo(d * 12, -22); g.stroke(); g.lineWidth = 4; g.strokeStyle = d < 0 ? v.dress || "#6c7f8f" : v.dress || "#6c7f8f"; g.stroke(); g.fillStyle = "#f0b98a"; g.beginPath(); g.arc(d * 12, -20, 2.6, 0, 7); g.fill(); }
  g.beginPath(); g.arc(0, -60, 21, 0, 7);
  g.fillStyle = "#ffe9b6"; g.fill();
  if (img.naturalWidth) {
    const [x, y, r] = v.head || [0.5, 0.4, 0.34], cell = v.row === undefined ? 300 : 260;
    const sx = (v.row === undefined ? v.wrow : 0) * cell, sy = v.row === undefined ? 0 : v.row * cell;
    g.save(); g.clip(); g.imageSmoothingQuality = "high";
    g.drawImage(img, sx + (x - r) * cell, sy + (y - r) * cell, 2 * r * cell, 2 * r * cell, -21, -81, 42, 42);
    g.restore();
  }
  g.lineWidth = 2; g.strokeStyle = "#8a5a2a"; g.beginPath(); g.arc(0, -60, 21, 0, 7); g.stroke();
  g.restore();
}
function townText(text, x, y, size, fill, edge) {
  g.font = "bold " + size + "px system-ui, sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
  g.lineWidth = size / 3.2; g.strokeStyle = edge; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y);
}
let townLast = 0;
function drawTown() {
  const now = performance.now(), remain = Math.min(1, Math.max(0, (walking - now) / duration));
  camX = s.x + (fromX - s.x) * remain; camY = s.y + (fromY - s.y) * remain;
  if (!talkCam) { moveFolk(Math.min(0.2, (now - townLast) / 1000)); townLast = now; }
  if (talkGoal && !panel.open && !help.open) {
    if (!folk[talkGoal]) talkGoal = null;
    else if (folkGap(talkGoal) <= 32) meet(talkGoal);
    else if (!queue.length && now >= walking) { const who = talkGoal; talkGoal = null; if (folkGap(who) <= 60) { faceFolk(who); openTalk(who); } }
  }
  if (now >= walking && !panel.open && takeExit()) return town && drawTown();
  let [fu, fv] = farmerUnit().map((n) => n * townScale);
  if (talkCam) fu = talkGap(fu, folk[scene.who]?.u * townScale);
  const zone = zoneHere(), z = townZones[zone], left = zoneIds.indexOf(zone) * zoneWide;
  const hold = (at, size, all) => (size >= all ? (all - size) / 2 : Math.max(0, Math.min(all - size, at - size / 2)));
  townCam = talkCam ? talkFrame(fu, fv) : [left + hold(fu - left, W, z.w), hold(fv - 20, H, z.h)];
  const [ox, oy] = townCam;
  place(0, 0);
  box(0, 0, W, H, "#1f3b22");
  drawZoneGround(zone, left - ox, -oy, now);
  drawFestival(ox, oy, now);
  if (queue.length) { const [u, v] = townUnit(...queue[queue.length - 1]); g.lineWidth = 2; g.strokeStyle = "#fff6c8"; g.beginPath(); g.ellipse(u * townScale - ox, v * townScale - oy, 11, 5.5, 0, 0, 7); g.stroke(); }
  const list = [[fv, fu, farmer], ...festivalThings(), ...zoneThings(zone, left, now)];
  for (const who of folkHere()) list.push([folk[who].v * townScale, folk[who].u * townScale, () => folkSprite(who, now)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [v, u, fn] of list) { if (u < ox - 190 || u > ox + W + 190 || v < oy - 60 || v > oy + H + 210) continue; place(u - ox, v - oy); fn(); }
  place(0, 0);
  drawZoneRim(z, left - ox, -oy);
  if (rain() && !talkCam?.dry) {
    box(0, 0, W, H, "#28468044");
    for (let i = 0; i < 125; i++) { const y = (i * 37 + last / 5) % H; box(Math.floor((i * 317 + W - y / 5) % W), Math.floor(y), 1, 5, "#c4ebff99"); }
  }
  box(0, 0, W, H, skyColor());
  drawZoneLamps(z, left - ox, -oy);
  drawFestivalLights(ox, oy, now);
  if (talkCam) return;
  // Signs, names and marks stay readable at night.
  for (const [key, p] of Object.entries(townPlaces)) if (p.zone === zone && townRooms[key]) townText(p.name, p.x * townScale - ox, p.y * townScale - oy + 16, 11, "#fff3cf", "#4a2a14e0");
  drawZoneExits(z, left - ox, -oy, now);
  // A door sign says how many people are inside, and whether one of them is waiting for an errand.
  for (const key in townRooms) {
    const p = townPlaces[key];
    if (p.zone !== zone) continue;
    const n = peopleIn(key), x = p.x * townScale - ox, y = p.y * townScale - oy, wanted = n.some((who) => questMark(who) === "!");
    townText(doorMark(key) + (n.length ? " " + n.length : ""), x, y - 4, 13, "#fff3cf", "#4a2a14e0");
    if (wanted) townText("!", x, y - 20 + Math.sin(now / 300) * 1.5, 18, "#ffd84d", "#7a2a12");
  }
  const close = nearestFolk(46);
  for (const who of folkHere()) {
    const f = folk[who], x = f.u * townScale - ox, y = f.v * townScale - oy - villagers[who].h - 9;
    const mark = questMark(who) || (talkedToday(who) ? "" : "💬");
    if (who === close || mark === "!") townText(who, x, y, 10, "#ffffff", "#17382ce0");
    if (mark) townText(mark, x, y - (who === close || mark === "!" ? 13 : 0) + Math.sin(now / 300) * 1.5, mark === "!" ? 18 : 12, "#ffd84d", "#7a2a12");
  }
  drawFestivalChat(ox, oy, now); drawStreetChat(ox, oy, now);
  const dim = 1 - (now - zoneFade) / 420;
  if (dim > 0) { g.globalAlpha = dim; box(0, 0, W, H, "#10190f"); g.globalAlpha = 1; }
  drawHud();
}
const farmDraw = draw;
draw = function () { return town && room < 0 && !planning ? drawTown() : farmDraw(); };

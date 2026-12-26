// Big goals standing on the farm: granary, kitchen, paddy, well, shop and vehicles, drawn by code until astra's art.
// s.bigSites = { id: [x, y] } is the front corner; the footprint runs back from there. Tap or walk up to use one.
// A finished goal without a spot (no room yet) still works from the computer.
s.bigSites ??= {};
const siteSize = { granary: [3, 3], kitchen: [3, 2], paddy: [5, 5], well: [2, 2], front: [3, 2], tractor: [2, 1], truck: [4, 2], etaen: [3, 2], feeder: [2, 2], drone: [2, 2], harvester: [3, 2], homestay: [4, 3], flowers: [5, 5] };
const siteMoveCost = 100, siteVehicles = ["tractor", "truck", "etaen", "harvester"];
const siteIds = Object.keys(siteSize);
// Processing stations (processing.js) stand in the garden too; they move for free and show a label only when something is done.
const stationIds = Object.keys(stationTypes), isStation = (id) => id in stationTypes, placeIds = [...siteIds, ...stationIds];
for (const id of stationIds) siteSize[id] = id === "mill" || id === "pack" ? [2, 2] : [1, 1];
const stationDone = (id) => (s.stations[id]?.jobs || []).filter((j) => j.done <= s.day).length;
const siteName = (id) => (isStation(id) ? stationTypes[id].name.replace(/ \(.*/, "") : id === "etaen" ? "รถอีแต๋น" : bigGoal(id).name);
const siteIcon = (id) => (isStation(id) ? "🏭" : id === "etaen" ? "🚛" : bigGoal(id).icon);
const siteShown = (id) => (isStation(id) ? !!s.stations[id] : !!s.big[id] && (hasBig(id) || !siteVehicles.includes(id)));
const siteCost = (id) => (siteVehicles.includes(id) || isStation(id) || !s.bigSites[id] ? 0 : siteMoveCost);
const bigYards = new Map(); // tile -> goal id
function siteCells(id, x, y) {
  const cells = [], [w, d] = siteSize[id];
  for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) cells.push([x - a, y - b]);
  return cells;
}
function indexSites() {
  bigYards.clear();
  for (const id of placeIds) if (s.bigSites[id] && siteShown(id)) for (const cell of siteCells(id, ...s.bigSites[id])) bigYards.set(K(...cell), id);
}

// --- The rest of the farm treats these tiles as taken ---
const siteFreeFixed = fixed, siteFreeWalk = walkable, siteFreeFree = free, siteFreeWild = wildLand;
fixed = (x, y) => siteFreeFixed(x, y) || bigYards.has(K(x, y));
walkable = (x, y) => !bigYards.has(K(x, y)) && siteFreeWalk(x, y);
free = (x, y, who) => !bigYards.has(K(x, y)) && siteFreeFree(x, y, who);
wildLand = (x, y) => !bigYards.has(K(x, y)) && siteFreeWild(x, y);

// Why a goal cannot stand with its front corner here; "" when it can.
function bigSiteError(id, x, y) {
  const now = s.bigSites[id];
  if (now && now[0] === x && now[1] === y) return "ตำแหน่งเดิม";
  const pets = outsidePets();
  for (const [a, b] of siteCells(id, x, y)) {
    const k = K(a, b);
    if (!owned(a, b)) return "นอกที่ดิน";
    if (siteFreeFixed(a, b) || k === "8,8") return "ทับทางน้ำ ต้นไม้ หรือบ้าน";
    if (yards.has(k) || reservedSites.has(k) || (bigYards.has(k) && bigYards.get(k) !== id)) return "ทับอาคารอื่น";
    if (s.tiles[k]) return "ทับแปลงหรือบ่อน้ำ";
    if (resourceAt(a, b) >= 0) return "เก็บไม้หรือหินออกก่อน";
    if ((s.x === a && s.y === b) || pets.some((p) => p.yard.x === a && p.yard.y === b)) return "มีคนหรือสัตว์อยู่";
  }
  return siteDoor(id, x, y).length ? "" : "เว้นทางเดินด้านหน้า";
}
// Tiles right in front (screen side) from which a goal is used.
function siteDoor(id, x, y) {
  const [w, d] = siteSize[id], out = [];
  for (let a = 0; a < w; a++) out.push([x - a, y + 1]);
  for (let b = 0; b < d; b++) out.push([x + 1, y - b]);
  return out.filter(([a, b]) => walkable(a, b));
}
function putSite(id, x, y) {
  for (const [a, b] of siteCells(id, x, y)) {
    const k = K(a, b);
    s.cleared[k] = 1; delete s.hits[k];
    if (s.forage) delete s.forage[k];
    if (s.nodes?.[k]?.t === -1) delete s.nodes[k];
  }
  s.bigSites[id] = [x, y];
  indexSites();
}
// Nearest open ground to the house, clear of other buildings (more so behind, where a tall one hides things).
// The wide margin is tried first, then one free lane all round so nothing gets walled in.
function autoSite(id) {
  const [w, d] = siteSize[id], spots = [];
  for (const key of Object.keys(s.land)) {
    const [a, b] = key.split(",").map(Number);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) spots.push([a * 16 + i, b * 16 + j]);
  }
  // Processing stations gather in one work yard: round the first of them, clear of the way to the house.
  const yard = isStation(id) && stationIds.map((k) => k !== id && siteShown(k) && s.bigSites[k]).find(Boolean), [cx, cy] = yard || (isStation(id) ? [13, 4] : [10, 7]);
  const far = ([x, y]) => Math.hypot(x - (w - 1) / 2 - cx, y - (d - 1) / 2 - cy);
  spots.sort((p, q) => far(p) - far(q));
  const lane = ([x, y], front, back) => {
    for (let a = -front; a < w + back; a++) for (let b = -front; b < d + back; b++) {
      const k = K(x - a, y - b), t = s.tiles[k];
      if (yards.has(k) || bigYards.has(k) || river(x - a, y - b) || house(x - a, y - b) || (front + back < 3 && t && t.kind !== "path")) return false;
    }
    return true;
  };
  // A low vehicle also keeps clear of tall things standing in front of it.
  const spot = (siteVehicles.includes(id) && spots.find((p) => lane(p, 1, 1) && lane(p, 5, 4) && !bigSiteError(id, ...p))) || (!isStation(id) && spots.find((p) => lane(p, 1, 1) && lane(p, 2, 4) && !bigSiteError(id, ...p))) || spots.find((p) => lane(p, 1, 1) && !bigSiteError(id, ...p));
  if (spot) putSite(id, ...spot);
  return !!spot;
}
// Finds room for every goal that has none. Returns the names left without a spot.
function settleSites() {
  indexSites();
  return placeIds.filter((id) => siteShown(id) && !s.bigSites[id] && !autoSite(id)).map(siteName);
}
settleSites();
const buyBigDry = buyBig;
buyBig = function (id) {
  const had = !!s.big[id], msg = buyBigDry(id);
  if (!had && s.big[id] && siteSize[id] && siteShown(id)) {
    const ok = autoSite(id); save();
    return msg + (ok ? " • ย้ายจุดได้ที่ปุ่มย้าย" : " • ยังไม่มีที่ว่างบนแผนที่ ถางที่แล้วกดวาง");
  }
  return msg;
};
const siteMorning = morningMarket;
morningMarket = function () {
  const text = siteMorning(), left = settleSites();
  return text + (left.length ? " • 📍 ยังไม่มีที่วาง" + left.join(" ") : "");
};

// --- Walking up and tapping ---
let siteGoal = null, fieldSite = null;
panel.addEventListener("close", () => { if (!panel.open) fieldSite = null; });
const nearSite = (id) => siteDoor(id, ...s.bigSites[id]).some(([x, y]) => x === s.x && y === s.y);
function goSite(id) {
  if (ride || digging || heldPet()) return say("วางมือจากงานนี้ก่อน");
  siteGoal = null; queue = [];
  if (nearSite(id)) return sitePage(id);
  const doors = siteDoor(id, ...s.bigSites[id]).sort((a, b) => Math.hypot(a[0] - s.x, a[1] - s.y) - Math.hypot(b[0] - s.x, b[1] - s.y));
  if (!doors.length) return say("ทางเข้าถูกบังอยู่ • เปิดทางด้านหน้าก่อน");
  for (const door of doors) { travelDry(...door); if (queue.length) { siteGoal = id; return; } }
}
const travelDry = travel;
travel = function (x, y) {
  siteGoal = null;
  const id = room < 0 && bigYards.get(K(x, y));
  return id ? goSite(id) : travelDry(x, y);
};
const performBeside = perform;
perform = function (x, y) { const id = bigYards.get(K(x, y)); return id && !ride && !digging ? goSite(id) : performBeside(x, y); };
const visitDry = finishVisit;
finishVisit = function () {
  visitDry();
  if (!siteGoal || queue.length || performance.now() < walking || room >= 0 || panel.open || planning) return;
  const id = siteGoal; siteGoal = null;
  if (s.bigSites[id] && nearSite(id)) sitePage(id);
};
// Pages opened out here lead back to the building, not to the computer's shops.
const computerMenuDry = computerMenu;
computerMenu = function (...a) { return fieldSite ? sitePage(fieldSite) : computerMenuDry(...a); };
const siteDoneDry = shopDone;
shopDone = function (...a) { const r = siteDoneDry(...a); siteBackLabel(); return r; };
const shelfPageDry = shelfPage;
shelfPage = function (...a) { shelfPageDry(...a); siteBackLabel(); };
function siteBackLabel() {
  if (fieldSite) for (const b of panel.querySelectorAll("button")) if (b.textContent.includes("หน้าจอคอม")) b.textContent = "กลับ";
}
function siteActions(id) {
  const b = s.big[id], life = "สภาพ " + Math.max(0, wearLimit - b.wear) + "%" + (b.repair > s.day ? " (กำลังซ่อม)" : "") + " • น้ำมัน " + s.big.fuel + " ลิตร";
  const drive = () => { const no = townTrip(id); return no ? sitePage(id, no) : townMarket("ถึงตลาดในเมืองแล้ว", id); };
  return {
    granary: () => ["คลังใช้ไป " + usedSlots("store") + " / " + slotCapacity("store") + " ช่อง", [["ตั้งราคาขายล่วงหน้า", () => granaryApp()]]],
    kitchen: () => ["ทำกับข้าว กินเลย หรือห่อไปกินในไร่", [["เปิดเมนูครัว", () => mealMenu()]]],
    paddy: () => ["", [["ดูนา", () => paddyPage()]]],
    well: () => ["เช้านี้รดน้ำให้ " + (b.used?.[0] === s.day ? b.used[1] : 0) + " / " + wellPlots + " แปลง", []],
    front: () => ["บนชั้น " + shelfCount() + " / " + shelfSize + " ชิ้น" + (s.shelfLast ? " • ล่าสุดขายได้ " + baht(s.shelfLast[1]) : ""), [["จัดชั้นวางของ", () => shelfPage()]]],
    tractor: () => [life, [["ถือรถไถ", () => { panel.close(); equip(16); }]]],
    truck: () => [life, [["ขับไปตลาดในเมือง", drive]]],
    etaen: () => [life, [["ขับไปตลาดในเมือง", drive]]],
    harvester: () => [life, [["ถือรถเกี่ยว", () => { panel.close(); equip(17); }]]],
    feeder: () => ["เมื่อคืนให้อาหาร " + (b.used?.[0] === s.day ? b.used[1] : 0) + " ตัว • อาหารที่เหลือ " + feedNames.map((n, i) => n + " " + s.food[i]).join(" "), [["ดูสัตว์", () => petsPage()]]],
    drone: () => [(b.off ? "ปิดอยู่" : "เช้านี้ใส่ปุ๋ย " + (b.used?.[0] === s.day ? b.used[1] : 0) + " ต้น") + " • ปุ๋ยที่จะใช้ " + (droneFert() ? droneFert().name : "ยังไม่มี"),
      [["เลือกปุ๋ย", () => fertMenu()], [b.off ? "เปิดโดรน" : "ปิดโดรน", () => { b.off = !b.off; save(); sitePage(id); }]]],
    homestay: () => ["", [["ดูแขก", () => stayPage()]]],
    flowers: () => [flowerNames[flowerSeason()] + "กำลังบาน • แปลง" + ["รกมาก", "เริ่มรก", "พอดูได้", "สวยเต็มที่"][flowerFresh()] + " • วันนี้คนมา " + (b.seen?.[0] === s.day ? b.seen[1] : 0) + " คน ได้ " + baht((b.seen?.[0] === s.day ? b.seen[1] : 0) * flowerTicket),
      flowerFresh() < 3 ? [["ดูแลแปลง ใช้พลังงาน " + flowerEnergy, () => sitePage(id, tendFlowers())]] : []],
  }[id]();
}
function sitePage(id, note = "") {
  if (isStation(id)) return stationMenu(id, note);
  if (id === "paddy" && hasBig(id) && !note) { paddyPage(); sitePaddyMove(); return; }
  if (id === "homestay" && hasBig(id)) { fieldSite = id; stayPage(note); panel.querySelector(".paperActions").prepend(siteMoveButton(id)); return; }
  const { paper, actions } = panelPage(siteName(id), "goalView"), art = shopEl("div", "siteArt");
  fieldSite = id;
  art.append(siteCanvas(id, 230)); paper.append(art);
  if (!hasBig(id)) paper.append(shopRow("ช่างภูผากำลังสร้าง", "เสร็จวันที่ " + s.big[id].ready));
  else {
    const [text, does] = siteActions(id);
    if (text) paper.append(shopEl("p", "", text));
    paper.append(shopEl("p", "hint", id === "etaen" ? "ประกอบเองจากอาชีพช่างยนต์" : bigGoal(id).what));
    for (const [label, fn] of does) actions.append(pageButton(label, fn, true));
    if (siteVehicles.includes(id)) paper.append(shopEl("p", "hint", "ซ่อมและเติมน้ำมันที่คอมในบ้าน"));
  }
  if (note) { const el = shopEl("p", "toast", note); el.setAttribute("role", "status"); paper.append(el); }
  actions.prepend(siteMoveButton(id));
}
const siteMoveButton = (id) => pageButton(s.bigSites[id] ? "ย้าย" + (siteCost(id) ? " ฿" + siteCost(id) : "") : "📍 วางบนแผนที่", () => beginSite(id));
function sitePaddyMove() { panel.querySelector(".paperActions").prepend(siteMoveButton("paddy")); }

// --- Moving: the pens' planner (builder.js) with a goal in place of a pen ---
function beginSite(id) {
  if (town) return say("กลับฟาร์มก่อน");
  if (room >= 0) leave();
  const [x, y] = s.bigSites[id] || [s.x, s.y + 2];
  keys = {}; queue = []; visiting = null; walking = 0; siteGoal = null; cancelGround(); panel.close();
  planning = { big: id, i: -1, x, y, cx: x, cy: y, zoom: cameraZoom };
  cameraZoom = null; resize();
  document.body.classList.add("planning");
  planner.querySelector("strong").textContent = (s.bigSites[id] ? "ย้าย" : "วาง") + siteName(id) + " · " + (siteCost(id) ? "฿" + siteCost(id) : "ฟรี") + " · แตะเลือกจุด / WASD เลื่อนแผนที่";
  draw();
}
const movePens = movePreview, commitPens = commitMove;
movePreview = function () {
  if (!planning.big) return movePens();
  const { big: id, x, y } = planning, short = s.money < siteCost(id), err = bigSiteError(id, x, y) || (short ? "เงินไม่พอ" : ""), color = err ? "#ff6057" : "#60ef96";
  const u = W / 2 + (x - y - camX + camY) * 24, v = H / 2 + (x + y - camX - camY) * 12;
  for (const [a, b] of siteCells(id, x, y)) {
    place(u + (a - b - x + y) * 24, v + (a + b - x - y) * 12);
    tile(color + "88", 23); g.strokeStyle = color; g.lineWidth = 1.5; g.stroke();
  }
  if (id !== "paddy") { place(u, v); g.save(); g.globalAlpha = 0.6; drawSiteArt(id, g); g.restore(); }
  place(0, 0);
  const status = planner.querySelector("[role=status]"), text = err || "วางได้";
  if (status.textContent !== text) status.textContent = text;
  status.style.color = err ? "#ffb39e" : "#aaffbb";
  $("moveOK").disabled = !!err;
};
commitMove = function () {
  if (!planning?.big) return commitPens();
  const { big: id, x, y } = planning, cost = siteCost(id);
  if (bigSiteError(id, x, y) || s.money < cost) return;
  s.money -= cost;
  putSite(id, x, y); endMove(); save();
  say("วาง" + siteName(id) + "แล้ว");
};
$("moveOK").onclick = () => commitMove();
$("moveCancel").onclick = () => { const big = planning?.big; endMove(); if (!big) buildingList(); };
const penSiteError = siteError;
siteError = function (i, x, y) { return footprint(i, x, y).some(([a, b]) => bigYards.has(K(a, b))) ? "ทับอาคารอื่น" : penSiteError(i, x, y); };
const listPens = buildingList;
buildingList = function () {
  listPens();
  for (const id of siteIds.filter(siteShown)) {
    const row = shopEl("div", "siteRow");
    row.append(control(siteIcon(id) + " " + siteName(id), () => { if (s.bigSites[id]) { panel.close(); goSite(id); } else beginSite(id); }),
      control(s.bigSites[id] ? "ย้าย" + (siteCost(id) ? " ฿" + siteCost(id) : "") : "📍 วาง", () => beginSite(id)));
    panel.append(row);
  }
};

// --- Labels, like the pens' ---
const siteSigns = Object.fromEntries(placeIds.map((id) => {
  const el = control(siteIcon(id), () => { if (s.bigSites[id]) goSite(id); });
  el.className = "sign siteSign"; el.title = siteName(id); el.setAttribute("aria-label", siteName(id));
  $("doors").append(el);
  return [id, el];
}));
const labelPens = labelDoors;
labelDoors = function () {
  labelPens();
  for (const id of placeIds) {
    const q = s.bigSites[id], el = siteSigns[id];
    if (!q || !siteShown(id) || (isStation(id) && !stationDone(id))) { el.hidden = true; continue; }
    const u = ((W / 2 + (q[0] - q[1] - camX + camY) * 24) * innerWidth) / W, v = ((H / 2 + (q[0] + q[1] - camX - camY) * 12 + 5) * innerHeight) / H;
    el.hidden = u < 14 || v < 95 || u > innerWidth - 14 || v > innerHeight - 112;
    el.style.left = u + "px"; el.style.top = v + "px";
    const wait = isStation(id) || id === "homestay" && hasBig(id) && stayHere() && s.stay.g.asks.some(stayCan) || id === "flowers" && hasBig(id) && flowerFresh() < 2 || id === "paddy" && hasBig(id) && (paddyTask() >= 0 || (s.paddy && paddyAge() >= paddyDays));
    el.classList.toggle("wait", !!wait);
  }
};

// --- Drawing. Origin = middle of the front corner tile, as for the pens. ---
// Pictures are rendered by tools/art/farm.py: centred on the footprint, siteTall pixels above
// its middle, (w + d) * 6 + 22 below it.
const siteTall = { granary: 122, kitchen: 116, well: 112, front: 126, tractor: 52, truck: 68, etaen: 62, feeder: 104, drone: 74, harvester: 84, homestay: 140, flowers: 84, build: 104 };
for (const id of stationIds) siteTall[id] = siteSize[id][0] > 1 ? 76 : 40;
const sitePics = {};
function sitePic(name) {
  if (!sitePics[name]) { sitePics[name] = new Image(); sitePics[name].src = "assets/farm_" + name + ".webp"; }
  return sitePics[name];
}
for (const name of [...siteIds.filter((id) => id !== "paddy" && id !== "flowers"), ...flowerPics, "rice", "field0", "field1"]) sitePic(name);
const siteMiddle = (w, d) => [(d - w) * 12, (2 - w - d) * 6];
// live: on the map, where work in progress and an empty shelf show.
function siteLook(id, live) {
  if (live && !hasBig(id)) return "build" + siteSize[id].map((n) => Math.min(n, 3)).join("");
  if (id === "flowers") return flowerPics[flowerSeason()];
  return id === "front" && live && !shelfCount() ? "front0" : id;
}
function drawSiteArt(id, ctx, live = true) {
  const [w, d] = siteSize[id], [u, v] = siteMiddle(w, d);
  if (isStation(id)) {
    const size = w > 1 ? 80 : 46, foot = w > 1 ? 24 : 12;
    ctx.save(); ctx.translate(u, v + (w > 1 ? 8 : 3)); ctx.scale(1, 0.42); ctx.beginPath(); ctx.arc(0, 0, size * 0.44, 0, 7); ctx.fillStyle = "#1d331a48"; ctx.fill(); ctx.restore();
    drawCell(ctx, "stations", id === "tray" && live && !s.stations.tray?.jobs.length ? 7 : stationSheetIndex[id], u - size / 2, v + foot - size, size, size);
    return;
  }
  if (id === "paddy" && !live) {
    paddyGround(ctx, true);
    for (let x = 1 - w; x <= 0; x++) for (let y = 1 - d; y <= 0; y++) {
      ctx.save(); ctx.translate(...paddySpot(x, y)); drawRice(ctx, 3); ctx.restore();
    }
    return;
  }
  const look = siteLook(id, live), img = sitePic(look);
  if (!img.naturalWidth) return;
  // Soft shade on the grass, as under the pens (the pages show the picture alone).
  if (live) {
  ctx.save(); ctx.translate(u, v + 3); ctx.scale(1, 0.5);
  const r = (w + d) * 17 + 8, soft = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r); soft.addColorStop(0, "#1d331a52"); soft.addColorStop(1, "#1d331a00");
  ctx.fillStyle = soft; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore();
  }
  const wide = look.startsWith("build") ? [...look.slice(5)].reduce((a, n) => a + +n, 0) * 24 + 60 : (w + d) * 24 + 60, tall = siteTall[look.startsWith("build") ? "build" : id];
  ctx.drawImage(img, u - wide / 2, v - tall, wide, (wide * img.naturalHeight) / img.naturalWidth);
}
// The whole field's ground: mud or water inside a grassy bank (300 x 160 game pixels, middle 78 down).
function paddyGround(ctx, wet) {
  const img = sitePic("field" + (wet ? 1 : 0)), [u, v] = siteMiddle(5, 5);
  if (img.naturalWidth) ctx.drawImage(img, u - 150, v - 78, 300, 160);
}
// Rice stands a little closer together than the tiles, inside the bank.
const paddySpot = (i, j) => [(i - j) * 24 * 0.87, (i + j) * 12 * 0.87 - 48 * 0.13];
// Cells of farm_rice.webp: seedlings, green, in ear, gold, stubble. Tips lean with the wind.
function drawRice(ctx, cell, lean = 0) {
  const img = sitePic("rice");
  if (!img.naturalWidth) return;
  ctx.save(); ctx.transform(1, 0, -lean, 1, 0, 0); ctx.drawImage(img, cell * 270, 0, 270, 160, -54, -30, 108, 64); ctx.restore();
}
function drawPaddyCell(x, y) {
  const day = s.paddy ? paddyAge() : -1;
  drawRice(g, day < 0 ? 4 : day >= paddyDays ? 3 : day >= 14 ? 2 : day >= 6 ? 1 : 0, day < 0 ? 0 : Math.sin(last / 700 + x * 0.8 + y * 0.5) * 0.07);
}
// Called by draw() in main.js for every visible tile.
function drawBigSite(key, x, y, u, v, list) {
  const id = bigYards.get(key);
  if (!id) return false;
  if (id === "paddy" && hasBig(id)) {
    const [a, b] = s.bigSites[id], i = x - a, j = y - b, [du, dv] = paddySpot(i, j), wet = s.paddy && paddyAge() < 15;
    if (i === -4 && j === -4) list.push([u, v - 14, () => { g.translate(0, 96 + 14); paddyGround(g, wet); }]);
    list.push([u, v, () => { g.translate(du - (i - j) * 24, dv - (i + j) * 12); drawPaddyCell(x, y); }]);
    return true;
  }
  const [a, b] = s.bigSites[id], [w, d] = siteSize[id];
  if (a === x && b === y) list.push([u, v, () => drawSiteArt(id, g)]);
  return true;
}
// The same picture for pages, painted once its file is in.
function siteCanvas(id, width) {
  if (!siteSize[id]) return cellSpan("builder", 2, width * 0.72, "sprite sitePic"); // the big house
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
  const [w, d] = siteSize[id], [u, v] = siteMiddle(w, d), wide = (w + d) * 24 + 44, up = id === "paddy" ? 84 : siteTall[id] + 4, tall = up + (w + d) * 6 + 16;
  cv.width = wide * 2; cv.height = tall * 2; cv.style.cssText = "position:static;width:" + width + "px;height:auto;aspect-ratio:" + wide + "/" + tall; cv.className = "sitePic"; cv.setAttribute("aria-hidden", "true");
  ctx.scale(2, 2); ctx.translate(wide / 2 - u, up - v);
  const img = isStation(id) ? sheets.stations.img : sitePic(id === "paddy" ? "rice" : siteLook(id, false)), paint = () => drawSiteArt(id, ctx, false);
  if (img.naturalWidth) paint(); else img.addEventListener("load", paint, { once: true });
  return cv;
}

// The map labels show the thing itself.
for (const id of placeIds) siteSigns[id].replaceChildren(siteCanvas(id, 40));

// --- Goals page: cards in the paper look ---
goalsApp = function (msg = "") {
  atComputer = true;
  const at = panel.querySelector(".siteCards")?.parentNode.parentNode.parentNode.scrollTop || 0;
  const { paper, actions } = panelPage("เป้าหมายฟาร์ม", "goalView goalList"), cards = shopEl("div", "siteCards");
  const done = bigGoals.filter((g) => hasBig(g.id)).length;
  paper.append(shopRow("เงินสด " + baht(s.money), "ได้แล้ว " + done + " / " + bigGoals.length));
  if (msg) { const el = shopEl("p", "toast", msg); el.setAttribute("role", "status"); paper.append(el); }
  const rank = (g) => (!s.big[g.id] ? 1 : hasBig(g.id) ? 2 : 0);
  const card = (id, icon, name, what, chip, cls, ...extra) => {
    const el = shopEl("div", "siteCard " + cls), pic = shopEl("div", "goalPic"), body = shopEl("div"), top = shopEl("div", "goalTop");
    pic.append(siteCanvas(id, 104)); top.append(shopEl("strong", "", name), shopEl("span", "goalChip", chip));
    body.append(top, shopEl("p", "", what), ...extra); el.append(pic, body); cards.append(el);
  };
  const does = (...list) => { const row = shopEl("div", "goalDo"); for (const x of list) if (x) row.append(x); return row; };
  const locked = (b, off) => { b.disabled = off; return b; };
  const spotButton = (id) => siteSize[id] && !s.bigSites[id] && siteShown(id) && pageButton("📍 วางบนแผนที่", () => beginSite(id));
  for (const g of [...bigGoals].sort((a, b) => rank(a) - rank(b))) {
    const b = s.big[g.id], cost = thrift(g.cost), block = g.need?.();
    if (!b) {
      const pct = Math.min(100, Math.floor((100 * s.money) / cost.money)), mats = cost.mats.map(([i, n]) => materialNames[i] + " " + Math.min(n, haveMat(i)) + "/" + n).join(" • ");
      card(g.id, g.icon, g.name, g.what, baht(cost.money), "", bar(pct), shopEl("small", "", "เก็บเงินได้ " + pct + "%" + (mats ? " • " + mats : "") + " • ใช้เวลา " + buildDays(g.days) + " วัน"),
        does(locked(pageButton(block || (g.days > 1 ? "สร้าง " : "ซื้อ ") + baht(cost.money), () => { if (requireComputer()) goalsApp(buyBig(g.id)); }, true), !!block || !canBuild(cost))));
      continue;
    }
    if (b.ready > s.day) { card(g.id, g.icon, g.name, g.what, "เสร็จวันที่ " + b.ready, "busy", does(spotButton(g.id))); continue; }
    const life = wearLimit - b.wear, car = siteVehicles.includes(g.id);
    card(g.id, g.icon, g.name, g.what, "✓ มีแล้ว", "done", ...(car ? [shopEl("small", "", "สภาพ " + Math.max(0, life) + "%" + (b.repair > s.day ? " (กำลังซ่อม)" : ""))] : []), does(
      g.id === "paddy" && pageButton(s.paddy ? "ดูข้าวในนา" : "ไปดำนา", () => paddyPage()),
      g.id === "front" && pageButton("จัดชั้นวางของ " + shelfCount() + "/" + shelfSize, () => shelfPage()),
      g.id === "homestay" && pageButton("ดูแขก", () => stayPage()),
      g.id === "flowers" && s.bigSites.flowers && pageButton("ดูแปลงดอกไม้", () => sitePage("flowers")),
      (g.id === "drone" || g.id === "feeder") && s.bigSites[g.id] && pageButton("ดูการทำงาน", () => sitePage(g.id)),
      g.id === "granary" && pageButton("ตั้งราคาขาย", () => granaryApp()),
      g.id === "truck" && pageButton("ขับไปตลาดในเมือง", () => { if (!requireComputer()) return; const no = townTrip(); return no ? goalsApp(no) : townMarket("ถึงตลาดในเมืองแล้ว • ใช้เวลา 2 ชั่วโมง น้ำมัน " + tripFuel("truck") + " ลิตร"); }),
      car && b.wear > 0 && !(b.repair > s.day) && pageButton("ซ่อม ฿" + repairCost[g.id], () => { if (requireComputer()) goalsApp(repairMachine(g.id)); }),
      spotButton(g.id)));
  }
  if (hasBig("etaen")) card("etaen", "🚛", "รถอีแต๋น", "ประกอบเองจากอาชีพช่างยนต์ • ราคาในเมือง ×" + townWays.etaen.mult, "✓ มีแล้ว", "done",
    shopEl("small", "", "สภาพ " + Math.max(0, wearLimit - s.big.etaen.wear) + "%"), does(pageButton("ขับและซ่อมที่แอปอาชีพ", () => tradesMenu("mech")), spotButton("etaen")));
  paper.append(cards);
  fundCards(paper);
  if (siteVehicles.some((id) => s.big[id])) {
    const row = shopRow("⛽ น้ำมัน " + s.big.fuel + " ลิตร", "");
    row.lastChild.replaceWith(pageButton("เติม " + fuelPack + " ลิตร ฿" + fuelCost(), () => { if (requireComputer()) goalsApp(buyFuel()); })); paper.append(row);
  }
  actions.append(pageButton("🖥 กลับหน้าจอคอม", () => computerMenu(), true));
  if (msg) panel.scrollTop = at;
};

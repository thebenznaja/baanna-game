// Inside six village buildings. Rooms and furniture are rendered by tools/art/rooms.py;
// every piece stands on a list of tiles and h is its height for taps and signs.
// While inside, s.x and s.y are tiles around (2000, 2000); people inside get room positions too,
// so walking, tapping and talking distance work the same way as outside.
// Rooms may set size: [w, d], up: wall height, gate: first tile of the door, win: [back, left] windows,
// live(list): things that move; furniture with soft: true can be stepped on.
const hallAt = 2000;
let hallW = 10, hallD = 8, hallGate = 4, hallTop = 92; // of the room being used or drawn
function useSize(place) {
  const r = townRooms[place] || {};
  [hallW, hallD] = r.size || [10, 8]; hallGate = r.gate ?? 4; hallTop = hallWall = r.up || 92;
}
let hall = null, doorGoal = null, propGoal = null;
const roomDone = (key) => s.spots[key]?.[0] === s.day;
const roomMark = (key) => { s.spots[key] = [s.day, 1]; };

// Furniture: at = tiles, h = height, art = picture in room_props, name + text or run.
// staff: who works here and where they stand; seats: everyone else.
const townRooms = {
  bakery: { wall: "#c98d5c", floor: "#a45a35", trim: "#6d3218", staff: ["บัว", 4, 2], seats: [[8, 5], [7, 6], [1, 5], [2, 6]], props: [
    { at: [[2, 3], [3, 3], [4, 3], [5, 3], [6, 3]], h: 25, art: "sweets", icon: "🍡", name: "ชิมขนม", run: () => tasteSweet(), done: () => roomDone("sweet") },
    { at: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], h: 58, art: "jars", name: "ชั้นโหลขนม", text: "กลีบลำดวน อาลัว ทองม้วน… ป้ายลายมือของบัวทุกใบ" },
    { at: [[0, 2], [0, 3]], h: 24, art: "stove", name: "เตานึ่ง", text: "ไอร้อนหอมใบเตย ข้างในเป็นขนมชั้น" },
    { at: [[8, 1], [8, 2]], h: 22, art: "leaves", icon: "🤝", name: "ช่วยห่อขนม", job: "bakery" },
    { at: [[7, 5]], h: 18, art: "tea", name: "โต๊ะริมหน้าต่าง", text: "โต๊ะที่พี่ต้นชอบนั่งตอนเที่ยง" },
    { at: [[9, 3], [9, 4]], h: 24, art: "stove", icon: "🎓", name: "เรียนทำอาหาร", run: () => tradesMenu("cook") },
    { at: [[1, 6]], h: 18, art: "tea", name: "โต๊ะมุมร้าน", text: "มีรอยดินสอเขียนไว้ใต้โต๊ะ 'อร่อยมากครับ'" }] },
  library: { wall: "#7f9a86", floor: "#a87444", trim: "#4f3a22", staff: ["พิมพ์ชนก", 8, 2], seats: [[3, 4], [6, 4], [2, 6], [7, 6]], props: [
    { at: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]], h: 72, art: "books_back", name: "ชั้นนิทานและนิยาย", text: "มีกระดาษคั่นอยู่ในหลายเล่ม เขียนว่า 'หน้านี้ดี'" },
    { at: [[0, 2], [0, 3], [0, 4], [0, 5]], h: 72, art: "books_left", name: "ชั้นเกษตรและงานช่าง", text: "คู่มือปลูกข้าว ดูแลดิน ลับมีด ครบทุกเรื่อง" },
    { at: [[4, 3], [5, 3]], h: 20, art: "reading", icon: "📖", name: "อ่านหนังสือ", job: "library" },
    { at: [[8, 3]], h: 24, art: "register", icon: "💞", name: "สมุดเพื่อนบ้าน", run: () => friendsBook() },
    { at: [[4, 6]], h: 14, art: "globe", name: "ลูกโลก", text: "มีหมุดปักอยู่ตรงที่น่าจะเป็นบ้านนา" }] },
  clinic: { wall: "#d5e3d9", floor: "#c9b08a", trim: "#4c8076", staff: ["น้ำฝน", 6, 2], seats: [[3, 5], [4, 6], [7, 5], [2, 6]], props: [
    { at: [[6, 3], [7, 3]], h: 23, art: "desk_doctor", name: "โต๊ะตรวจ", text: "แฟ้มคนไข้เรียงตามสี ช่างภูผามีสามแฟ้ม" },
    { at: [[4, 0], [5, 0], [6, 0]], h: 60, art: "medicine", name: "ตู้ยา", text: "ยาแก้ไข้ ผ้าพันแผล และลูกอมสำหรับเด็ก" },
    { at: [[0, 2], [1, 2]], h: 15, art: "bed1", name: "เตียงคนไข้", text: "ผ้าปูใหม่ กลิ่นแดด" },
    { at: [[0, 5], [1, 5]], h: 15, art: "bed2", name: "เตียงคนไข้", text: "มีตุ๊กตาหมีนั่งเฝ้าเตียงอยู่ตัวหนึ่ง" },
    { at: [[8, 5], [8, 6]], h: 20, art: "herbs", icon: "🍵", name: "ดื่มน้ำสมุนไพร", run: () => herbTea(), done: () => roomDone("tea") }] },
  bank: { wall: "#c5b893", floor: "#8d6a4b", trim: "#2f5a4a", staff: ["พี่ต้น", 4, 2], seats: [[8, 4], [7, 6], [3, 5], [5, 5]], props: [
    { at: [[2, 3], [3, 3], [4, 3], [5, 3], [6, 3]], h: 29, art: "bankdesk", icon: "📒", name: "ดูบัญชี", run: () => bankBook() },
    { at: [[7, 0], [8, 0]], h: 44, art: "safe", name: "ตู้นิรภัย", text: "พี่ต้นเช็กว่าล็อกแล้ววันละเจ็ดรอบ" },
    { at: [[1, 0], [2, 0], [3, 0]], h: 58, art: "files", name: "ตู้เอกสาร", text: "ทุกลิ้นชักมีป้ายชื่อ รวมถึงลิ้นชักว่าง" },
    { at: [[9, 5], [9, 6]], h: 13, art: "bench", name: "ม้านั่งรอคิว", text: "บัตรคิวหมายเลข 1 ทุกใบ" },
    { at: [[0, 5]], h: 16, art: "money_plant", name: "ต้นเงินไหลมา", text: "รดน้ำทุกวันจันทร์ พุธ ศุกร์ เวลา 8:15" }] },
  coop: { wall: "#dcb377", floor: "#b07a48", trim: "#7c4424", staff: ["ครูแอน", 3, 2], seats: [[6, 5], [7, 3], [2, 6], [5, 6]], props: [
    { at: [[2, 3], [3, 3], [4, 3]], h: 22, art: "boxes", icon: "🤝", name: "ช่วยติดฉลาก", job: "coop" },
    { at: [[2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]], h: 60, art: "goods", name: "ชั้นสินค้าชุมชน", text: "ทุกกล่องมีชื่อคนทำ ครูแอนบอกว่าต้องมี" },
    { at: [[0, 4], [0, 5]], h: 46, art: "board_rain", icon: "🌦", name: "ดูพยากรณ์ฝน", run: () => rainBoard() },
    { at: [[8, 4], [8, 5]], h: 20, art: "cloth", name: "ผ้าย้อมสี", text: "สีจากดินบ้านนา ฝีมือเด็กนักเรียน" }] },
  workshop: { wall: "#a57a50", floor: "#96805f", trim: "#4d3422", staff: ["ช่างภูผา", 4, 2], seats: [[7, 5], [2, 6], [6, 6], [8, 4]], props: [
    { at: [[3, 3], [4, 3], [5, 3]], h: 23, art: "workbench", icon: "🤝", name: "ช่วยเลื่อยไม้", job: "workshop" },
    { at: [[7, 0], [8, 0], [8, 1]], h: 34, art: "planks", name: "กองไม้", text: "เขียนชอล์กไว้ 'สัก ห้ามแตะ'" },
    { at: [[1, 0], [2, 0], [3, 0]], h: 52, art: "toolrack", name: "ชั้นเครื่องมือ", text: "ทุกชิ้นมีรอยวาดเงาไว้ ขาดไปจะรู้ทันที" },
    { at: [[0, 3], [0, 4]], h: 46, art: "board_jobs", icon: "📋", name: "ดูงานก่อสร้าง", run: () => jobBoard() },
    { at: [[9, 2], [9, 3]], h: 26, art: "mechbench", icon: "🎓", name: "เรียนงานช่าง", run: () => tradesMenu(["mech", "wood"].includes(tradePick) ? tradePick : "mech") },
    { at: [[1, 6]], h: 15, art: "toycar", name: "รถไม้สีชมพู", text: "มีกากเพชรด้วย ช่างไม่ยอมพูดถึง" }] },
};
const hallName = (place) => townPlaces[place].name;
const propBlock = (p) => (p.job ? spotBlock(p.job) : p.done?.() ? "วันนี้ทำไปแล้ว พรุ่งนี้มาใหม่นะ" : "");
function useProp(p) {
  if (p.job) return doSpot(p.job);
  if (p.run) { const why = propBlock(p); keys = {}; queue = []; return why ? say(why) : p.run(); }
  say(p.name + " • " + p.text);
}
function tasteSweet() {
  if (s.full >= 100) return say("อิ่มอยู่ ไว้หิวค่อยมาชิมนะ");
  roomMark("sweet"); s.full = Math.min(100, s.full + 15); save(); tone(660, 0.2);
  say("🍡 ชิมขนมชั้นอุ่น ๆ ความอิ่มเป็น " + Math.round(s.full));
}
function herbTea() {
  if (s.energy >= maxEnergy()) return say("ยังสดชื่นอยู่ เหลือไว้ให้คนเหนื่อยก่อน");
  roomMark("tea"); s.energy = Math.min(maxEnergy(), s.energy + 10); s.t = Math.min(1079, s.t + 10); save();
  say("🍵 น้ำใบเตยเย็น ๆ พลังงานเป็น " + s.energy);
}
function notePage(title, text, notes) {
  const body = spotPage(title, text);
  for (const [icon, head, more] of notes) { const r = shopEl("div", "spotNote"); r.append(shopEl("span", "", icon), shopEl("strong", "", head), shopEl("small", "", more)); body.append(r); }
}
function bankBook() {
  const notes = [["💰", "เงินสด ฿" + s.money.toLocaleString("th-TH"), "เงินที่พกอยู่ตอนนี้"]];
  if (s.loan) notes.push(["📄", "หนี้คงเหลือ ฿" + loanBalance().toLocaleString("th-TH"), s.day > s.loan.due ? "เลยกำหนดแล้ว" : "ครบกำหนดอีก " + (s.loan.due - s.day) + " วัน"]);
  else notes.push(["✅", "ไม่มีหนี้ค้าง", "พี่ต้นหายใจโล่งขึ้นเยอะเลย"]);
  notes.push(["🖥", "กู้และชำระหนี้", "ทำที่คอมในบ้าน แอปธนาคารหมู่บ้าน"]);
  notePage("📒 บัญชีของฟาร์ม", "ธนาคารหมู่บ้าน", notes);
}
function rainOn(day) { const now = s.day; s.day = day; try { return rain(); } finally { s.day = now; } }
function rainBoard() {
  notePage("🌦 พยากรณ์ฝน", "ครูแอนกับนักเรียนช่วยกันจด ข่าวใหม่อาจทำให้เปลี่ยนได้",
    [0, 1, 2, 3].map((d) => { const wet = rainOn(s.day + d); return [wet ? "🌧" : "☀️", d === 0 ? "วันนี้" : d === 1 ? "พรุ่งนี้" : "อีก " + d + " วัน", wet ? "ฝนตก แปลงในสวนไม่ต้องรดน้ำ" : "ฟ้าโปร่ง อย่าลืมรดน้ำ"]; }));
}
function jobBoard() {
  notePage("📋 งานก่อสร้าง", "โรงช่างภูผา", [s.job
    ? ["🔨", "กำลังทำ" + positions[s.job.i][3], s.job.due > s.day ? "เสร็จในอีก " + (s.job.due - s.day) + " วัน" : "เสร็จพรุ่งนี้เช้า"]
    : ["🪵", "ยังไม่มีงานค้าง", "ช่างว่าง สั่งงานใหม่ได้"], ["🖥", "สั่งต่อเติมอาคาร", "ทำที่คอมในบ้าน แอปโรงช่างภูผา"]]);
}

// --- Tiles, coming in and going out ---
const roomTiles = {}; // place -> Map("i,j" -> prop)
function addRoom(place, r) {
  townRooms[place] = r; roomTiles[place] = new Map();
  for (const p of r.props) if (!p.soft) for (const at of p.at) roomTiles[place].set(at.join(), p);
}
for (const [place, r] of Object.entries(townRooms)) addRoom(place, r);
const hallDoor = (i, j) => j === hallD && (i === hallGate || i === hallGate + 1);
let doorMark = () => "🚪";
const hallTile = (x, y) => [x - hallAt, y - hallAt];
function hallFree(i, j) {
  if (hallDoor(i, j)) return true;
  if (i < 0 || j < 0 || i >= hallW || j >= hallD || roomTiles[hall].has(i + "," + j)) return false;
  return !Object.values(folk).some((f) => f.seat && f.seat[0] === i && f.seat[1] === j);
}
// People whose place is a building with rooms are found inside it, not on the road.
const isInside = (who) => { const f = folk[who]; return !!f && !!townRooms[f.place] && !f.path.length; };
const folkHere = () => Object.keys(folk).filter((who) => (hall ? !!folk[who].seat : !isInside(who) && zoneOf(folk[who].u) === zoneHere()));
const peopleIn = (place) => Object.keys(folk).filter((who) => folk[who].place === place && isInside(who));
function seatPeople() {
  const r = townRooms[hall], taken = new Set(Object.values(folk).filter((f) => f.seat).map((f) => f.seat.join()));
  for (const who of peopleIn(hall)) {
    const f = folk[who];
    if (f.seat) continue;
    const [i, j] = hallTile(s.x, s.y);
    const at = who === r.staff[0] ? r.staff.slice(1) : r.seats.find((q) => !taken.has(q.join()) && (q[0] !== i || q[1] !== j));
    if (!at) continue;
    taken.add(at.join());
    f.seat = at; [f.u, f.v] = townUnit(at[0] + hallAt, at[1] + hallAt); f.dir = 0;
  }
}
const streetFolk = moveFolk;
moveFolk = function (seconds) {
  // Leaving the building starts from its door outside.
  for (const who in folk) if (folk[who].seat && (!hall || placeOf(who) !== hall)) placeFolkAt(who, folk[who].place);
  streetFolk(seconds);
  if (hall) seatPeople();
};
function enterHall(place) {
  if (!town || !townRooms[place]) return;
  if (panel.open) panel.close();
  if (hall) leaveHall(true);
  hall = place; doorGoal = propGoal = null;
  useSize(place); townSheet("room_" + place);
  townPut(hallAt + hallGate, hallAt + hallD - 2);
  dir = 0; facing = 1;
  seatPeople();
  barHeld = ""; buildBar();
  const n = peopleIn(place).length;
  say(hallName(place) + (n ? "" : " • ตอนนี้ไม่มีใครอยู่"));
}
function leaveHall(quiet = false) {
  if (!hall) return;
  const place = hall;
  hall = propGoal = null;
  for (const who in folk) if (folk[who].seat) placeFolkAt(who, place);
  townPut(...townNear(townPlaces[place].x, townPlaces[place].y));
  barHeld = ""; buildBar();
  if (!quiet) say("ออกมาหน้า" + hallName(place) + "แล้ว");
}
const villageOut = leaveVillage;
leaveVillage = function (...a) { doorGoal = propGoal = null; if (hall) leaveHall(true); return villageOut(...a); };
function walkToDoor(place) {
  const p = townPlaces[place];
  hopTo(p.x, p.y);
  doorGoal = place; propGoal = null;
  travel(...p.door);
}
const streetGo = goPlace;
goPlace = function (place) {
  if (place === hall) { if (panel.open) panel.close(); return; }
  if (hall && place !== "farm") leaveHall(true);
  doorGoal = null;
  if (!townRooms[place]) return streetGo(place);
  if (panel.open) panel.close();
  talkGoal = null; walkToDoor(place);
};
// From the farm straight to a place, and through its door if it has one.
function visitPlace(place) { if (town) return goPlace(place); enterVillage(place); if (town && townRooms[place]) enterHall(place); }
const streetMeet = meet;
meet = function (who) {
  const f = folk[who];
  propGoal = null;
  if (!f) return streetMeet(who);
  if (hall && !f.seat) leaveHall(true);
  if (!hall && isInside(who)) { talkGoal = who; return walkToDoor(f.place); }
  doorGoal = null;
  if (hall && folkGap(who) > 32) {
    talkGoal = who;
    const to = besideTiles([f.seat], 2);
    if (to) return travel(...to);
  }
  return streetMeet(who);
};
// Nearest tile the player can walk to within `reach` of any of these tiles.
function besideTiles(tiles, reach = 1) {
  const start = [s.x, s.y], q = [start], seen = new Set([K(...start)]);
  for (let n = 0; n < q.length; n++) {
    const [i, j] = hallTile(...q[n]);
    if (j < hallD && tiles.some(([a, b]) => Math.max(Math.abs(a - i), Math.abs(b - j)) <= reach)) return q[n];
    for (const [a, b] of dirs) { const x = q[n][0] + a, y = q[n][1] + b; if (!seen.has(K(x, y)) && walkable(x, y)) { seen.add(K(x, y)); q.push([x, y]); } }
  }
  return null;
}
const nearTile = (p, i, j) => p.at.some(([a, b]) => Math.max(Math.abs(a - i), Math.abs(b - j)) <= 1);
function nearProp() {
  if (!hall) return null;
  const [i, j] = hallTile(s.x, s.y);
  return townRooms[hall].props.find((p) => (p.run || p.job) && nearTile(p, i, j)) || null;
}
function goProp(p) {
  const [i, j] = hallTile(s.x, s.y);
  talkGoal = null;
  if (nearTile(p, i, j)) { queue = []; return useProp(p); }
  const to = besideTiles(p.at);
  if (!to) return say("เดินไปตรงนั้นไม่ได้");
  propGoal = p; travel(...to);
}
const streetWalk = walkable;
walkable = (x, y) => (hall ? hallFree(...hallTile(x, y)) : streetWalk(x, y));

// --- Drawing the room ---
let hc = null, hallWall = 92; // the canvas being drawn on, and the wall height
const hp = (i, j, h = 0) => [(i - j) * 24, (i + j) * 12 - h];
function roomTint(hex, f) { const n = parseInt(hex.slice(1), 16); return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f)))).join() + ")"; }
function roomPoly(points, fill, edge) {
  hc.beginPath(); points.forEach(([x, y], n) => hc[n ? "lineTo" : "moveTo"](x, y)); hc.closePath();
  hc.fillStyle = fill; hc.fill();
  hc.strokeStyle = edge || fill; hc.lineWidth = edge ? 1 : 0.6; hc.stroke();
}
// Fetched on the way to the village, so the first room is ready when its door opens.
const roomLess = enterVillage;
enterVillage = function (...a) { for (const n of ["stage_props", "zone_" + zoneIds[0], "road_things", "builder", "wild30", "bamboo", "banana31", "room_props", "home_props", "fest_props", ...Object.keys(townRooms).filter((k) => !townRooms[k].size).map((k) => "room_" + k)]) townSheet(n); return roomLess(...a); };
// One picture from a sheet, its ground middle at (x, y). from/to keep only a strip of it (pixels from x).
function propPic(ctx, sheet, name, x, y, k = 1, from = -999, to = 999) {
  const img = townSheet(sheet), [sx, sy, w, h, ax, ay] = propAtlas[sheet][name], q = propScale;
  if (!img.naturalWidth) return false;
  const a = Math.max(0, ax + from * q), b = Math.min(w, ax + to * q);
  if (b > a) ctx.drawImage(img, sx + a, sy, b - a, h, x + (a - ax) / q * k, y - ay / q * k, (b - a) / q * k, h / q * k);
  return true;
}
function roomSteam(x, y) {
  for (let a = 0; a < 3; a++) {
    const t = (performance.now() / 1500 + a / 3) % 1;
    hc.globalAlpha = 0.4 * (1 - t); hc.fillStyle = "#fff"; hc.beginPath(); hc.ellipse(x + Math.sin(t * 6 + a) * 4, y - t * 26, 4 + t * 4, 3 + t * 3, 0, 0, 7); hc.fill();
  }
  hc.globalAlpha = 1;
}
// Walls and floor. The back wall runs along j = 0, the left wall along i = 0.
function drawShell(place) {
  const r = townRooms[place], w = hallWall, m = Math.floor(s.t) + 360, sky = m >= 1110 || m < 330 ? ["#152b4f", "#33507d"] : m >= 1010 ? ["#f4a45c", "#fbd9a0"] : rain() ? ["#8fa9b5", "#c4d3d6"] : ["#7fc6e8", "#dff1e2"];
  const back = (a, b, z0, z1, col, edge) => roomPoly([hp(a, -0.5, z0), hp(b, -0.5, z0), hp(b, -0.5, z1), hp(a, -0.5, z1)], col, edge);
  const left = (a, b, z0, z1, col, edge) => roomPoly([hp(-0.5, a, z0), hp(-0.5, b, z0), hp(-0.5, b, z1), hp(-0.5, a, z1)], col, edge);
  const end = hallW - 0.5, side = hallD - 0.5;
  // Floor slab, boards, light from the windows and the door mat.
  roomPoly([hp(-0.5, side), hp(end, side), hp(end, side, -9), hp(-0.5, side, -9)], roomTint(r.floor, 0.5));
  roomPoly([hp(end, side), hp(end, -0.5), hp(end, -0.5, -9), hp(end, side, -9)], roomTint(r.floor, 0.4));
  for (let j = 0; j < hallD * 2; j++) roomPoly([hp(-0.5, j / 2 - 0.5), hp(end, j / 2 - 0.5), hp(end, j / 2), hp(-0.5, j / 2)], roomTint(r.floor, [1.1, 1.02, 1.14, 0.98][(j * 3) % 4]), roomTint(r.floor, 0.8));
  hc.strokeStyle = roomTint(r.floor, 0.8); hc.beginPath();
  for (let j = 0; j < hallD * 2; j++) for (let i = (j * 1.7) % 3; i < end; i += 3) { hc.moveTo(...hp(i, j / 2 - 0.5)); hc.lineTo(...hp(i, j / 2)); }
  hc.stroke();
  const mat = hallGate - 0.5;
  roomPoly([hp(mat, side), hp(mat + 2, side), hp(mat + 2, side + 1), hp(mat, side + 1)], roomTint(r.floor, 0.72));
  roomPoly([hp(mat + 0.1, side - 0.9), hp(mat + 1.9, side - 0.9), hp(mat + 1.9, side + 0.9), hp(mat + 0.1, side + 0.9)], r.trim, "#fff0c0");
  roomPoly([hp(mat + 0.3, side - 0.6), hp(mat + 1.7, side - 0.6), hp(mat + 1.7, side + 0.6), hp(mat + 0.3, side + 0.6)], roomTint(r.trim, 1.5));
  back(-0.5, end, 0, w, roomTint(r.wall, 1.04)); left(-0.5, side, 0, w, roomTint(r.wall, 0.86));
  hc.strokeStyle = roomTint(r.wall, 0.78); hc.lineWidth = 0.8; hc.beginPath();
  for (let i = 0; i < end; i++) { hc.moveTo(...hp(i, -0.5)); hc.lineTo(...hp(i, -0.5, w)); }
  for (let j = 0; j < side; j++) { hc.moveTo(...hp(-0.5, j)); hc.lineTo(...hp(-0.5, j, w)); }
  hc.stroke();
  for (const [a, b] of [[0, 9], [w - 6, w]]) { back(-0.5, end, a, b, r.trim); left(-0.5, side, a, b, roomTint(r.trim, 0.8)); }
  // Windows sit where no tall furniture stands.
  const pane = (put, a, b) => { put(a, b, 37, 77, sky[0]); put(a, b, 38, 54, sky[1]); put(a, b, 38, 45, m >= 1110 || m < 330 ? "#1f3d33" : "#7fae5c"); };
  const tall = (test) => r.props.some((p) => p.h > 40 && p.at.some(test));
  const [backs, lefts] = r.win || [[1, 4, 7], [1, 5]];
  for (const i of backs) if (r.win || !tall(([a, b]) => b === 0 && a >= i - 1 && a <= i + 2)) pane(back, i, i + 1.5);
  for (const j of lefts) if (r.win || !tall(([a, b]) => a === 0 && b >= j && b <= j + 1)) pane(left, j, j + 1.5);
  // The rendered room has holes where the sky shows.
  const shell = townSheet("room_" + place);
  if (shell.naturalWidth) {
    const wide = (hallW + hallD) * 24 + 60, high = r.size ? hallTop + (hallW + hallD) * 6 + 10 : 206, seam = hallTop - 10.7;
    const [x, y] = hp((hallW - 1) / 2, (hallD - 1) / 2), put = (up) => hc.drawImage(shell, x - wide / 2, y - high - up, wide, wide * shell.naturalHeight / shell.naturalWidth);
    const band = (z0, z1, up) => { // the picture between two heights of the wall
      hc.save(); hc.beginPath();
      for (const q of [hp(-0.5, hallD + 1, z0), hp(-0.5, -0.5, z0), hp(hallW + 1, -0.5, z0), hp(hallW + 1, -0.5, z1), hp(-0.5, -0.5, z1), hp(-0.5, hallD + 1, z1)]) hc.lineTo(...q);
      hc.clip(); put(up); hc.restore();
    };
    // Behind the talk page the wall is taller: its top strip goes on upwards.
    if (w > hallTop) { band(-400, seam, 0); for (let n = 1; n < w - seam + 2; n++) band(seam - 1.3 + n, seam + n, n); } else put(0);
  }
  if (m >= 330 && m < 1010) for (const j of r.win ? lefts.map((q) => q + 0.2) : [1.2, 5]) roomPoly([hp(0.4, j), hp(0.4, j + 1.6), hp(3.4, j + 2.4), hp(3.4, j + 0.8)], "#fff3b02e", "#fff3b000");
}
// Long furniture is drawn in strips, one per tile, so people can stand behind and in front of it.
function hallParts(place) {
  const list = [];
  for (const p of townRooms[place].props) {
    if (!p.art) continue;
    const is = p.at.map((a) => a[0]), js = p.at.map((a) => a[1]), i0 = Math.min(...is), i1 = Math.max(...is), j0 = Math.min(...js), j1 = Math.max(...js);
    const [x, y] = hp((i0 + i1) / 2, (j0 + j1) / 2), low = p.soft ? -0.6 : 0, pic = (a, b) => propPic(hc, propAtlas.home_props?.[p.art] ? "home_props" : "room_props", p.art, x, y, 1, a, b);
    if (i0 !== i1 && j0 !== j1) { list.push([i1 + j0 + low, () => pic()]); continue; }
    const last = p.at.length - 1;
    p.at.forEach(([i, j], n) => {
      const c = (i - j) * 24 - x, right = i0 === i1; // a row along j runs to the left
      const a = right ? (n === last ? -999 : c) : n ? c - 24 : -999, b = right ? (n ? c + 24.4 : 999) : n === last ? 999 : c + 0.4;
      list.push([i + j + low, () => { pic(a, b); if (p.art === "stove" && !p.icon && !n) roomSteam(...hp(i, j, 58)); }]);
    });
  }
  townRooms[place].live?.(list);
  return list;
}
// The empty room as a picture, behind the talk page.
const roomPictures = {};
function roomPicture(place) {
  const m = s.t < 650 ? 0 : s.t < 750 ? 1 : 2, key = place + m + rain();
  if (roomPictures[key]) return roomPictures[key];
  const ready = townSheet("room_props").naturalWidth && townSheet("room_" + place).naturalWidth;
  const el = document.createElement("canvas"), before = hc, inside = hall;
  el.width = 1280; el.height = 800;
  hc = el.getContext("2d"); useSize(place); hallWall = 170;
  hc.fillStyle = roomTint(townRooms[place].wall, 0.7); hc.fillRect(0, 0, 1280, 800);
  hc.setTransform(4, 0, 0, 4, 560, 300);
  try { drawShell(place); for (const [, fn] of hallParts(place).sort((a, b) => a[0] - b[0])) fn(); }
  finally { useSize(inside); hc = before; }
  const url = "url(" + el.toDataURL("image/jpeg", 0.86) + ")";
  if (ready) roomPictures[key] = url; // otherwise try again when the art is in
  return url;
}

let hallView = [0, 0, 1]; // screen position of tile (0, 0) and the scale
function drawHall() {
  const now = performance.now(), remain = Math.min(1, Math.max(0, (walking - now) / duration));
  camX = s.x + (fromX - s.x) * remain; camY = s.y + (fromY - s.y) * remain;
  moveFolk(Math.min(0.2, (now - townLast) / 1000)); townLast = now;
  const [i, j] = hallTile(s.x, s.y);
  if (j >= hallD && now >= walking) { leaveHall(); return drawTown(); }
  if (!panel.open && !help.open && !queue.length && now >= walking) {
    if (talkGoal) { const who = talkGoal; talkGoal = null; if (folk[who]?.seat && folkGap(who) <= 46) { faceFolk(who); openTalk(who); } }
    if (propGoal) { const p = propGoal; propGoal = null; if (nearTile(p, i, j)) useProp(p); }
  }
  // Sized to show the whole room at 100% zoom; zooming still makes it larger or smaller.
  const k = Math.max(0.8, Math.min(1.7, W * cameraZoom / ((hallW + hallD) * 24 + 38), H * cameraZoom / ((hallW + hallD) * 12 + hallTop + 92))), [fx, fy] = hp(camX - hallAt, camY - hallAt);
  const hold = (at, size, lo, hi) => (size >= (hi - lo) * k ? size / 2 - (lo + hi) / 2 * k : Math.min(-lo * k, Math.max(size - hi * k, size / 2 - at * k)));
  const ox = hold(fx, W, -hallD * 24 - 12, hallW * 24 + 12), oy = hold(fy - 20, H, -hallWall - 70, (hallW + hallD) * 12 + 90);
  hallView = [ox, oy, k];
  place(0, 0); box(0, 0, W, H, roomTint(townRooms[hall].trim, 0.42));
  const at = (x, y) => { place(ox + x * k, oy + y * k); g.scale(k, k); };
  hc = g; at(0, 0); drawShell(hall);
  if (queue.length) { const [x, y] = hp(...hallTile(...queue[queue.length - 1])); g.lineWidth = 2; g.strokeStyle = "#fff6c8"; g.beginPath(); g.ellipse(x, y, 11, 5.5, 0, 0, 7); g.stroke(); }
  const list = hallParts(hall);
  list.push([camX + camY - 2 * hallAt + 0.01, () => { at(fx, fy); farmer(); at(0, 0); }]);
  const here = folkHere();
  for (const who of here) { const [a, b] = folk[who].seat, [x, y] = hp(a, b); list.push([a + b, () => { at(x, y); folkSprite(who, now); at(0, 0); }]); }
  list.sort((a, b) => a[0] - b[0]);
  for (const [, fn] of list) fn();
  if (s.t >= 750) { place(0, 0); box(0, 0, W, H, "#ff9a3a1c"); at(0, 0); }
  const near = nearProp();
  for (const p of townRooms[hall].props) {
    if (!p.icon) continue;
    const mid = p.at[p.at.length >> 1], [x, y] = hp(...mid, p.h + 22);
    g.globalAlpha = propBlock(p) ? 0.45 : 1; const up = y + Math.sin(now / 350 + mid[0]) * 1.5 - 4.5; g.fillStyle = "#fff3d2"; g.strokeStyle = "#8a5a2b"; g.lineWidth = 1.6; g.beginPath(); g.arc(x, up, p === near ? 14 : 11, 0, 7); g.fill(); g.stroke(); townText(p.icon, x, y + Math.sin(now / 350 + mid[0]) * 1.5, p === near ? 17 : 13, "#ffffff", "#3a2010b0"); g.globalAlpha = 1;
  }
  const [dx, dy] = hp(hallGate + 0.5, hallD + 0.9); townText("🚪 ออก", dx, dy + 12, 11, "#fff3cf", "#3a2010e0");
  for (const who of here) {
    const [x, y] = hp(...folk[who].seat), top = y - villagers[who].h - 9, mark = questMark(who) || (talkedToday(who) ? "" : "💬");
    townText(who, x, top, 10, "#ffffff", "#17382ce0");
    if (mark) townText(mark, x, top - 13 + Math.sin(now / 300) * 1.5, mark === "!" ? 18 : 12, "#ffd84d", "#7a2a12");
  }
  place(0, 0); drawHud();
}
function hallTap(e) {
  const [ox, oy, k] = hallView, px = (e.clientX * W / innerWidth - ox) / k, py = (e.clientY * H / innerHeight - oy) / k;
  propGoal = talkGoal = null;
  let hit = null, far = -1;
  for (const who of folkHere()) { const [a, b] = folk[who].seat, [x, y] = hp(a, b); if (Math.abs(px - x) < 20 && py < y + 6 && py > y - villagers[who].h - 8 && a + b > far) { hit = () => meet(who); far = a + b; } }
  for (const p of townRooms[hall].props) for (const [a, b] of p.at) { const [x, y] = hp(a, b); if (Math.abs(px - x) < 22 && py < y + 10 && py > y - p.h - (p.icon ? 30 : 12) && a + b > far) { hit = () => goProp(p); far = a + b; } }
  const a = Math.round((px / 24 + py / 12) / 2), b = Math.round((py / 12 - px / 24) / 2);
  if (hit && !(hallFree(a, b) && a + b > far)) return hit();
  if (b >= hallD - 1 && Math.abs(a - hallGate - 0.5) < 2.5 && b <= hallD + 2 && !(b === hallD - 1 && !hallDoor(a, hallD))) return travel(hallAt + hallGate, hallAt + hallD);
  if (hallFree(a, b)) return travel(hallAt + a, hallAt + b);
  const to = besideTiles([[Math.max(0, Math.min(hallW - 1, a)), Math.max(0, Math.min(hallD - 1, b))]], 2);
  if (to) travel(...to);
}
const streetTap = townTap;
townTap = function (e) {
  if (hall) return hallTap(e);
  doorGoal = null;
  const px = (e.clientX * W / innerWidth + townCam[0]) / townScale, py = (e.clientY * H / innerHeight + townCam[1]) / townScale;
  const door = doorAt(px * townScale, py * townScale);
  if (door && !folkHere().some((who) => Math.hypot(folk[who].u - px, folk[who].v - 14 - py) < 12)) { talkGoal = null; return walkToDoor(door); }
  return streetTap(e);
};
const hallTarget = target;
target = function (e) {
  if (!hall) return hallTarget(e);
  const [ox, oy, k] = hallView, px = (e.clientX * W / innerWidth - ox) / k, py = (e.clientY * H / innerHeight - oy) / k;
  return [Math.round((px / 24 + py / 12) / 2) + hallAt, Math.round((py / 12 - px / 24) / 2) + hallAt];
};
const streetDraw = drawTown;
drawTown = function () {
  if (hall) return drawHall();
  // Stepping onto the doorstep goes in, like any other way out of a scene.
  const step = performance.now() >= walking && !panel.open && townDoors.get(s.x + "," + s.y);
  if (step) { const guest = talkGoal; doorGoal = null; enterHall(step); talkGoal = null; if (guest && folk[guest]?.seat) meet(guest); return drawHall(); }
  if (doorGoal && !panel.open && !help.open && !queue.length && performance.now() >= walking) {
    const place = doorGoal, p = townPlaces[place], [u, v] = townUnit(s.x, s.y), guest = talkGoal;
    doorGoal = null;
    if (Math.hypot(p.x - u, (p.y - v) * 1.6) < 50) { enterHall(place); talkGoal = null; if (guest && folk[guest]?.seat) meet(guest); return drawHall(); }
  }
  streetDraw();
};
const streetBar = buildBar;
buildBar = function () {
  streetBar();
  if (!town || !hall) return;
  const home = $("bar").querySelector(".townBtn:last-child"), b = control("ออกไปนอกร้าน", () => leaveHall()), icon = document.createElement("span");
  b.textContent = "ออก"; icon.textContent = "🚪"; b.prepend(icon); b.className = "townBtn"; b.setAttribute("aria-label", "ออกจาก" + hallName(hall));
  home.replaceWith(b);
};

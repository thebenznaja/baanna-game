// Fish, insects and cave finds: what there is, where and when, catching them, and the collection.
// s.dex = { got: { id: [count, first day, longest in cm] }, bugs: [day, caught that day] }
s.dex ??= { got: {}, bugs: [0, 0] };
// Fish: water (canal, pond, creek, sea, cave), seasons (0 hot, 1 rainy, 2 cool), hours, rarity 1 to 4, length in cm.
const fishKinds = [
  { name: "ปลาตะเพียน", water: ["canal", "pond"], price: 38, rare: 1, cm: 24 },
  { name: "ปลาหมอ", water: ["canal", "pond"], seasons: [0, 1], price: 35, rare: 1, cm: 14 },
  { name: "ปลาดุก", water: ["canal", "pond"], hours: [16, 24], price: 55, rare: 1, cm: 32 },
  { name: "ปลาช่อน", water: ["canal", "pond"], seasons: [1], price: 90, rare: 2, cm: 45 },
  { name: "ปลาสวาย", water: ["canal"], seasons: [0, 2], price: 62, rare: 2, cm: 58 },
  { name: "ปลากราย", water: ["pond"], hours: [6, 10], price: 130, rare: 3, cm: 60 },
  { name: "ปลากัด", water: ["pond"], seasons: [0, 1], price: 85, rare: 2, cm: 6 },
  { name: "ปลาซิว", water: ["creek", "cave"], price: 22, rare: 1, cm: 7 },
  { name: "ปลาพลวง", water: ["creek"], seasons: [1, 2], price: 95, rare: 2, cm: 40 },
  { name: "กุ้งก้ามกราม", water: ["canal", "creek"], seasons: [1], price: 170, rare: 3, cm: 22 },
  { name: "ปลาทู", water: ["sea"], price: 40, rare: 1, cm: 18 },
  { name: "ปลากะพง", water: ["sea"], seasons: [1, 2], price: 105, rare: 2, cm: 62 },
  { name: "หมึกกล้วย", water: ["sea"], hours: [16, 24], price: 88, rare: 2, cm: 24 },
  { name: "ปูม้า", water: ["sea"], seasons: [0, 1], price: 75, rare: 1, cm: 15 },
  { name: "ปลาเก๋า", water: ["sea"], seasons: [0, 2], price: 165, rare: 3, cm: 55 },
  { name: "ปลาถ้ำสีจาง", water: ["cave"], price: 190, rare: 2, cm: 9 },
  { name: "ปลาบึก", water: ["canal"], seasons: [0], hours: [6, 12], price: 480, rare: 4, cm: 210 },
];
// Insects: scenes, hours, fly or sit. None of them come out in the rain except those with wet: true.
const bugKinds = [
  { name: "ผีเสื้อหนอนมะนาว", zones: ["garden", "park", "gate"], hours: [6, 16], price: 18, fly: 1 },
  { name: "ผีเสื้อขาวดอกรัก", zones: ["garden", "dairy", "park"], seasons: [0, 2], hours: [7, 15], price: 20, fly: 1 },
  { name: "ผีเสื้อถุงทอง", zones: ["temple", "hill", "tea"], seasons: [1], hours: [7, 16], price: 90, fly: 1 },
  { name: "ผีเสื้อหางติ่งฟ้า", zones: ["hill", "park", "tea"], seasons: [0, 1], hours: [9, 16], price: 75, fly: 1 },
  { name: "แมลงปอบ้าน", zones: ["market", "park", "gate"], seasons: [0, 1], hours: [6, 18], price: 20, fly: 1 },
  { name: "แมลงปอเข็ม", zones: ["hill", "garden", "beach", "mangrove"], hours: [6, 14], price: 35, fly: 1 },
  { name: "ตั๊กแตนหนวดสั้น", zones: ["dairy", "gate", "lane"], seasons: [1, 2], hours: [6, 18], price: 22 },
  { name: "ตั๊กแตนตำข้าว", zones: ["garden", "dairy", "tea"], hours: [6, 18], price: 45 },
  { name: "จักจั่น", zones: ["temple", "square", "hill", "tea"], seasons: [0], hours: [9, 18], price: 32 },
  { name: "กว่างชน", zones: ["hill", "lane", "star"], seasons: [1, 2], hours: [16, 24], price: 120, wet: true },
  { name: "แมลงทับ", zones: ["gate", "lane", "street"], seasons: [1], hours: [8, 16], price: 110, wet: true },
  { name: "แมลงเต่าทอง", zones: ["garden", "dairy", "square"], seasons: [0, 2], hours: [6, 16], price: 24 },
  { name: "หิ่งห้อย", zones: ["market", "park", "beach", "mangrove"], hours: [18, 24], price: 55, fly: 1 },
  { name: "จิ้งหรีด", zones: ["street", "square", "gate", "star"], hours: [17, 24], price: 22, wet: true },
  { name: "แมลงดานา", zones: ["dairy", "market"], seasons: [1], hours: [17, 24], price: 60, wet: true },
  { name: "ผีเสื้อยักษ์", zones: ["temple", "lane", "star"], seasons: [1, 2], hours: [17, 24], price: 140, fly: 1 },
];
// Cave finds: from which floor, and how often compared with the others.
const caveKinds = [
  { name: "ควอตซ์ใส", from: 1, odds: 10, price: 22 }, { name: "แร่ทองแดง", from: 1, odds: 10, price: 28 }, { name: "แร่เงิน", from: 4, odds: 8, price: 45 },
  { name: "อเมทิสต์", from: 6, odds: 8, price: 60 }, { name: "หยกเขียว", from: 8, odds: 6, price: 80 }, { name: "โกเมน", from: 10, odds: 6, price: 90 },
  { name: "ไพลิน", from: 12, odds: 4, price: 150 }, { name: "ทับทิม", from: 14, odds: 4, price: 185 }, { name: "ทองคำ", from: 16, odds: 3, price: 230 },
  { name: "เศษหม้อเขียนสี", from: 2, odds: 4, price: 55 }, { name: "เหรียญเก่า", from: 5, odds: 3, price: 95 }, { name: "กำไลสำริด", from: 11, odds: 3, price: 150 },
  { name: "หอยดึกดำบรรพ์", from: 7, odds: 4, price: 85 }, { name: "ฟันไดโนเสาร์", from: 15, odds: 2, price: 260 },
];
const dexSets = [
  { id: "w", name: "ปลา", icon: "🐟", list: fishKinds, ids: ["fish", ...fishKinds.map((_, i) => "w" + i)], perks: [[6, "ตกปลาได้เพิ่มวันละ 1 ครั้ง"], [12, "แถบเขียวตอนตกปลากว้างขึ้น"], [18, "พลังงานสูงสุด +5"]] },
  { id: "b", name: "แมลง", icon: "🦋", list: bugKinds, ids: bugKinds.map((_, i) => "b" + i), perks: [[5, "แมลงไม่ตื่นเวลาเดินเข้าใกล้"], [10, "จับแมลงได้เพิ่มวันละ 2 ตัว"], [16, "พลังงานสูงสุด +5"]] },
  { id: "r", name: "ในถ้ำ", icon: "💎", list: caveKinds, ids: caveKinds.map((_, i) => "r" + i), perks: [[4, "ทุบหินในถ้ำใช้พลังงานน้อยลง 1"], [9, "ในถ้ำเห็นแสงวาบบนหินที่มีของ"], [14, "พลังงานสูงสุด +5"]] },
];
const findOf = (id) => { const m = /^([wbr])(\d+)$/.exec(id); return m ? dexSets.find((q) => q.id === m[1]).list[+m[2]] || null : null; };
const dexSetOf = (id) => dexSets.find((q) => q.ids.includes(id));
const dexCount = (q) => q.ids.filter((id) => s.dex.got[id]).length;
const dexPerk = (set, n) => { const q = dexSets.find((x) => x.id === set); return dexCount(q) >= q.perks[n][0]; };
const dexEnergy = () => dexSets.filter((q) => dexPerk(q.id, 2)).length * 5;

const findItemInfo = itemInfo;
itemInfo = function (id) {
  const f = typeof id === "string" && findOf(id);
  return f ? { name: f.name, icon: dexSetOf(id).icon, stack: 30, kind: { w: "ปลา", b: "แมลง", r: "ของจากถ้ำ" }[id[0]] } : findItemInfo(id);
};
const findValidItem = validItemId;
validItemId = (id) => findValidItem(id) || (typeof id === "string" && !!findOf(id));
for (const q of dexSets) q.list.forEach((f, i) => { floorPrices[q.id + i] = f.price; });
const findBuyer = buyerOf;
buyerOf = function (id) {
  if (!/^w\d/.test(id)) return findBuyer(id);
  const base = Math.round(floorPrices[id] * eventMult("fish"));
  return { shop: "animals", unit: (g) => unitPrice(base, g), base };
};
for (const [who, list] of Object.entries({ "แปะเส็ง": ["b3", "r9"], "ก้าน": ["r12", "b12", "r13"], "อิงฟ้า": ["b5", "b12"], "สายธาร": ["w11", "w14", "w9"], "ครูแอน": ["b2", "b10", "b0"], "พิมพ์ชนก": ["r9", "r12", "r13"], "พี่ต้น": ["r10", "r8"], "เหมย": ["r7", "r5"], "เฮียชัย": ["r4", "r8"], "น้ำฝน": ["r0", "b3"], "มะลิ": ["b1", "b3", "r3"], "ผู้ใหญ่บ้าน": ["r11", "b9"], "ช่างภูผา": ["r1", "r2"], "ยายมา": ["w3", "b14"], "ป้าแดง": ["w10", "w0"], "น้าเปี๊ยก": ["b9", "w6"], "ลิน": ["b11", "w8"], "บัว": ["w13", "r3"] })) villagers[who].like.push(...list);

// Writes a find into the collection; returns what to say about it ("" when it is an old friend).
function dexAdd(id, cm = 0) {
  const q = dexSetOf(id);
  if (!q) return "";
  const had = s.dex.got[id], before = dexCount(q);
  const rec = s.dex.got[id] = had ? [had[0] + 1, had[1], Math.max(had[2] || 0, cm)] : [1, s.day, cm];
  if (had) return cm && cm > (had[2] || 0) && had[0] > 1 ? "ตัวใหญ่สุดที่เคยจับ!" : "";
  tone(784, 0.15, "sine", 0.1); tone(1047, 0.25, "sine", 0.22);
  const perk = q.perks.find(([n]) => n === before + 1);
  return "🆕 ลงสมุดสะสม " + (before + 1) + "/" + q.ids.length + (perk ? " • ✨ " + perk[1] : "");
}
// Things that came another way (a present, the farm pond) are entered when the book is opened.
function dexCatchUp() { for (const where of ["bag", "store"]) for (const u of slotsOf(where)) if (dexSetOf(u.id) && !s.dex.got[u.id]) s.dex.got[u.id] = [u.n, s.day, 0]; }

// --- Fishing: which water is this, and what lives in it now ---
const waterNames = { sea: "ท่าเรือ", canal: "คลองตลาดน้ำ", pond: "บึงในสวน", creek: "ลำธารทางขึ้นเขา", cave: "บึงใต้ดิน" };
const zoneWater = { mangrove: "sea", hill: "creek", park: "pond", market: "canal", beach: "sea" };
function waterKind() {
  if (typeof trip !== "undefined" && trip) return "canal";
  if (typeof pit !== "undefined" && pit) return "cave";
  return (town && zoneWater[zoneHere()]) || "sea";
}
const inTime = (f, t = s.t) => { const h = 6 + t / 60, [a, b] = f.hours || [0, 24]; return h >= a && h < b; };
const findNow = (f) => (!f.seasons || f.seasons.includes(season())) && inTime(f);
function fishPool(water) {
  const out = fishKinds.map((f, i) => ["w" + i, f]).filter(([, f]) => f.water.includes(water) && findNow(f)).map(([id, f]) => [id, [0, 10, 5, rain() ? 3 : 2, 0.7][f.rare] * (water === "sea" && f.rare > 1 && storyDone("bigship") ? 1.4 : 1), f.rare]);
  if (water === "canal" || water === "pond") out.push(["fish", 7, 1]);
  return out;
}
function pickOdds(list, x) { let left = x * list.reduce((n, q) => n + q[1], 0); return list.find((q) => (left -= q[1]) < 0) || list[list.length - 1]; }
Object.defineProperty(spotJobs.beach, "times", { get: () => 3 + dexPerk("w", 0) + (storyDone("light") ? 1 : 0) });
spotJobs.beach.about = "ใช้ 20 นาทีและพลังงาน 4 กดให้ตรงจังหวะ ปลาเปลี่ยนไปตามน้ำ ฤดู และเวลา";
const findFishing = goFishing;
goFishing = function () {
  const water = waterKind(), rnd = talkRandom("catch" + water + s.day + "/" + spotUsed("beach")), [id, , rare] = pickOdds(fishPool(water), rnd());
  fishRun = null; findFishing();
  if (!fishRun) return;
  const head = panel.querySelector(".spotView strong"), note = panel.querySelector(".spotView small");
  if (typeof trip === "undefined" || !trip) head.textContent = "🎣 " + waterNames[water];
  if (rare > 1) note.textContent = ["", "", "เงาปลาตัวเขื่อง ทุ่นขยับเร็วขึ้น", "เงาปลาแปลกตา! ทุ่นเร็วมาก ตั้งใจนะ", "เงาดำใหญ่เท่าเรือ!!"][rare] + " กดตอนทุ่นอยู่ในแถบเขียว";
  Object.assign(fishRun, { id, roll: rnd(), speed: [1, 1, 1.2, 1.45, 1.7][rare], wide: dexPerk("w", 1) ? 0.7 : 1 });
  if (fishRun.wide < 1) { const band = panel.querySelector(".fishTrack i"); band.style.left = (fishRun.zone - 0.186) * 100 + "%"; band.style.width = "37.2%"; }
};
// The catch is written down and measured.
const fishSize = (id, roll, g) => { const cm = (id === "fish" ? 25 : findOf(id).cm) * (0.72 + 0.5 * roll) * (g === "S" ? 1.12 : 1); return cm < 20 ? Math.round(cm * 10) / 10 : Math.round(cm); };

// By the water anywhere: a little way from the bank is close enough.
function byWater() {
  const [zone, x, y] = zoneSpot(...farmerUnit());
  return zoneWater[zone] && zone !== "beach" && inWater(townZones[zone], x, y, 40);
}

// --- Insects in the scenes ---
const bugsADay = () => 5 + (dexPerk("b", 1) ? 2 : 0), bugsToday = () => (s.dex.bugs[0] === s.day ? s.dex.bugs[1] : 0);
let bugSet = { key: "", list: [] };
const bugGone = new Set(); // caught or fled for good, until the next part of the day
function bugsHere() {
  const zone = zoneHere(), part = Math.floor(s.t / 180), key = zone + s.day + "/" + part;
  if (!townZones[zone]) return [];
  if (bugSet.key === key) return bugSet.list;
  bugSet = { key, list: [] };
  if (bugsToday() >= bugsADay()) return bugSet.list;
  const rnd = talkRandom("bug" + key), z = townZones[zone], pool = bugKinds.map((f, i) => ["b" + i, 1000 / (f.price + 25), f]).filter(([, , f]) => f.zones.includes(zone) && findNow(f) && (f.wet || !rain()));
  for (let i = 0; i < 60 && pool.length && bugSet.list.length < 2; i++) {
    const at = townNear(...zoneUnit(zone, 90 + rnd() * (z.w - 180), 210 + rnd() * (z.h - 300))), [q, x, y] = at ? zoneSpot(...townUnit(...at)) : [];
    const id = pickOdds(pool, rnd())[0], n = bugSet.list.length;
    if (q !== zone || bugSet.list.some((b) => flatGap([b.x, b.y], x, y) < 200)) continue;
    if (!bugGone.has(key + n)) bugSet.list.push({ id, n, key: key + n, x, y, hx: x, hy: y, still: true, turn: 0, fled: 0, seed: rnd() * 9 });
    else bugSet.list.push({ id, gone: true, x, y });
  }
  return bugSet.list;
}
// Still for a while, watchful for a while. Coming close while it is watchful scares it off.
function moveBugs(now) {
  const me = playerIn(zoneHere());
  if (!me || panel.open) return;
  for (const b of bugsHere()) {
    if (b.gone) continue;
    if (now > b.turn) { b.still = !b.still; b.turn = now + (b.still ? 1900 : 1200) + 400 * Math.sin(now); }
    b.x += (b.hx - b.x) * 0.06; b.y += (b.hy - b.y) * 0.06;
    if (!b.still && !dexPerk("b", 0) && flatGap(me, b.x, b.y) < 46 && Math.hypot(b.hx - b.x, b.hy - b.y) < 12) scareBug(b, me);
  }
}
function scareBug(b, me) {
  if (++b.fled > 3) { b.gone = true; bugGone.add(b.key); return say(itemInfo(b.id).name + "บินหนีไปแล้ว"); }
  const zone = zoneHere(), z = townZones[zone], a = Math.atan2(b.y - me[1], b.x - me[0]);
  for (const turn of [0, 0.7, -0.7, 1.5, -1.5, 2.6, 3.1]) {
    const x = b.x + Math.cos(a + turn) * 150, y = b.y + Math.sin(a + turn) * 105, at = x > 80 && x < z.w - 80 && y > 200 && y < z.h - 60 && townNear(...zoneUnit(zone, x, y));
    if (!at) continue;
    [, b.hx, b.hy] = zoneSpot(...townUnit(...at)); break;
  }
  b.still = false; b.turn = performance.now() + 1500; tone(440, 0.08, "triangle");
}
function catchBug(b) {
  if (s.energy < 2) return say("เหนื่อยเกินไปแล้ว");
  if (!roomFor("bag", b.id)) return say(bagFullText);
  if (!b.still) { say("มันระวังตัวอยู่ รอให้นิ่งก่อน"); return scareBug(b, playerIn(zoneHere())); }
  const g = ["C", "B", "A", "S"][[0.55, 0.85, 0.97, 2].findIndex((q) => (b.seed * 7.3) % 1 < q)];
  s.energy -= 2; s.t = Math.min(1079, s.t + 5); s.dex.bugs = [s.day, bugsToday() + 1];
  b.gone = true; bugGone.add(b.key);
  const text = spotGive(b.id, 1, g), more = dexAdd(b.id);
  save(); tone(660, 0.1); tone(990, 0.15, "sine", 0.08);
  say("จับ" + text + (more ? " • " + more : " • วันนี้ " + bugsToday() + "/" + bugsADay()));
}
function bugOffer() {
  if (!town || hall || (typeof pit !== "undefined" && pit) || hapRun) return null;
  const me = playerIn(zoneHere()), b = me && bugsHere().find((q) => !q.gone && flatGap(me, q.x, q.y) < 78);
  if (!b) return null;
  const name = s.dex.got[b.id] ? itemInfo(b.id).name : "แมลงอะไรนะ?";
  return { key: "bug" + b.key + b.still, text: b.still ? "✋ จับ! " + name : "🤫 รอให้นิ่ง… " + name, done: !b.still, run: () => catchBug(b) };
}
const findOffer = spotOffer;
spotOffer = function () {
  const o = findOffer();
  if (o && /^(hap|pick|run|story|store|work)/.test(o.key)) return o;
  const b = bugOffer();
  if (b || o || !town || hall || !byWater()) return b || o;
  return { key: "water" + spotUsed("beach"), text: "🎣 ตกปลา • " + waterNames[waterKind()], done: !!spotBlock("beach"), run: () => doSpot("beach") };
};
const findSprite = (id, size) => { const s_ = sheets.finds; if (!sheetReady("finds")) return; const i = itemSprite(id)[1]; g.drawImage(s_.img, (i % 8) * 96, Math.floor(i / 8) * 96, 96, 96, -size / 2, -size / 2, size, size); };
function drawBug(b, now) {
  const f = findOf(b.id), t = now / 1000 + b.seed, away = Math.hypot(b.hx - b.x, b.hy - b.y) > 12, up = f.fly ? 26 + 7 * Math.sin(t * 1.7) : away ? 16 * Math.abs(Math.sin(t * 7)) : 9;
  g.fillStyle = "#2a301c55"; g.beginPath(); g.ellipse(0, 0, 8, 3, 0, 0, 7); g.fill();
  if (b.id === "b12") { const q = g.createRadialGradient(0, -up, 0, 0, -up, 24); q.addColorStop(0, "#f4ff9acc"); q.addColorStop(1, "#d8ff6000"); g.fillStyle = q; g.fillRect(-24, -up - 24, 48, 48); }
  g.save(); g.translate(f.fly ? 6 * Math.sin(t * 0.9) : 0, -up);
  // Wings beat while it is watchful and only open and close slowly while it rests.
  const beat = f.fly ? (b.still && !away ? 0.72 + 0.28 * Math.sin(t * 2.2) : 0.35 + 0.65 * Math.abs(Math.sin(t * 15))) : 1;
  g.scale(beat * (b.hx < b.x - 2 ? -1 : 1), 1); g.rotate(f.fly ? 0.15 * Math.sin(t) : b.still ? 0 : 0.08 * Math.sin(t * 20));
  findSprite(b.id, f.fly ? 32 : 25); g.restore();
  if (!b.still) townText("!", 14, -up - 14, 13, "#ffd84d", "#7a2a12");
  else hapGlint(now + b.seed * 300);
}
const findThings = zoneThings;
zoneThings = function (zone, left, now) {
  moveBugs(now);
  return [...findThings(zone, left, now), ...bugsHere().filter((b) => !b.gone).map((b) => [b.y, left + b.x, () => drawBug(b, now)])];
};

// --- The collection, third page of the notebook (storyBook in storyline.js) ---
const dexView = { set: 0, id: "" };
const seasonText = (list) => (list ? "ฤดู" + list.map((i) => seasons[i]).join(" ") : "ทั้งปี");
const hourText = (h) => (h ? (h[0] <= 6 && h[1] >= 18 ? "กลางวัน" : h[0] >= 16 ? "เย็นถึงค่ำ" : String(h[0]).padStart(2, "0") + ":00–" + String(h[1]).padStart(2, "0") + ":00") : "ทุกเวลา");
function dexHint(id) {
  if (id === "fish") return "คลองและบึง • ทั้งปี • ทุกเวลา";
  const f = findOf(id);
  if (id[0] === "r") return "ในถ้ำ ตั้งแต่ชั้น " + f.from + " ลงไป";
  const where = id[0] === "w" ? f.water.map((w) => waterNames[w]) : f.zones.map((z) => townZones[z].name);
  return where.join(" / ") + " • " + seasonText(f.seasons) + " • " + hourText(f.hours) + (id[0] === "b" && !f.wet ? " • ไม่ออกตอนฝนตก" : "");
}
function dexPage(body) {
  dexCatchUp();
  const q = dexSets[dexView.set], pick = q.ids.includes(dexView.id) ? dexView.id : q.ids.find((id) => s.dex.got[id]) || q.ids[0], have = dexCount(q);
  const sets = shopEl("div", "dexSets"), grid = shopEl("div", "dexGrid"), info = shopEl("div", "dexInfo"), perks = shopEl("div", "dexPerks");
  dexSets.forEach((x, i) => { const b = control(x.icon + " " + x.name + " " + dexCount(x) + "/" + x.ids.length, () => { dexView.set = i; dexView.id = ""; storyBook(2); }); b.setAttribute("aria-pressed", String(i === dexView.set)); sets.append(b); });
  for (const id of q.ids) {
    const got = s.dex.got[id], b = control("", () => { dexView.id = id; const top = body.scrollTop; storyBook(2); panel.querySelector(".sagaBody").scrollTop = top; });
    b.className = "dexCell" + (got ? "" : " unknown"); b.setAttribute("aria-pressed", String(id === pick)); b.setAttribute("aria-label", got ? itemInfo(id).name : "ยังไม่เคยเจอ");
    b.append(itemArt(id, 56)); if (got) b.append(shopEl("small", "", "×" + got[0])); grid.append(b);
  }
  const got = s.dex.got[pick], text = shopEl("div"), art = itemArt(pick, 84);
  if (!got) art.classList.add("unknown");
  text.append(shopEl("strong", "", got ? itemInfo(pick).name : "???"), shopEl("p", "", dexHint(pick)));
  if (got) text.append(shopEl("p", "todo", "เจอครั้งแรก " + thaiDateText(got[1]) + (got[2] ? " • ใหญ่สุด " + got[2] + " ซม." : "") + " • ขายได้ราว ฿" + (pick === "fish" ? fishPrice : findOf(pick).price)));
  info.append(art, text);
  for (const [n, what] of q.perks) perks.append(shopEl("p", have >= n ? "on" : "", (have >= n ? "✓ " : "○ ") + "ครบ " + n + " ชนิด: " + what));
  body.append(sets, info, grid, perks);
}

// Trades: things the farmer learns from a teacher in the village and gets better at by doing.
// mech (engine repair, at the workshop) saves money on machines and ends in building a farm truck;
// cook (at the bakery) makes meals stronger and sells lunch boxes;
// wood (carpenter, at the workshop) builds cheaper and faster, makes furniture and goods to sell;
// vet (at the dairy farm) raises love, produce grade and young animals. XP comes from lessons and real work.
// s.trade = { mech: { xp, lesson, job, n }, cook: { …, today: [day, meals] }, car, carDay, stall: { k0: n }, furn: ["shelf"] }; wood also has crafts: [day, n], vet has check: day
s.trade ??= {};
// Numbers set with tools/bot/trades.js: all four trades together should stay well below the farm (about ฿2,000 a day).
const tradeSteps = [0, 40, 130, 320, 650];
const jobsPerDay = 2; // over all trades
const lessonCost = [300, 350, 500, 700], tradeLabour = [70, 95, 125, 155, 190], tradeStars = [0.8, 1, 1.2];
const lessonTime = 60, lessonEnergy = 5, jobTime = 60, jobEnergy = 12;
const stallLabour = 25, stallSize = [0, 0, 0, 5, 8];
const trades = {
  mech: { icon: "🔧", name: "ช่างยนต์", teacher: "ช่างภูผา", place: "workshop", what: "ซ่อมเครื่อง ดูแลรถ และประกอบรถเอง", ranks: ["ลูกมือ", "ช่างฝึกหัด", "ช่างซ่อม", "ช่างประกอบ", "นายช่างใหญ่"],
    perks: ["รับซ่อมเครื่องให้ชาวบ้านที่โรงช่าง วันละ 1 งาน", "ซ่อมรถตัวเองได้ทันที จ่ายแค่ 40% ของค่าจ้าง", "รถสึกช้าลงครึ่งหนึ่ง • ไปตลาดในเมืองใช้น้ำมันน้อยลง 1 ลิตร", "ประกอบรถอีแต๋นเอง ขับไปขายของในเมืองได้", "รถไถติดผานใหญ่ ไถทีละ 5×5 ช่อง"],
    steps: ["หมุนให้แน่น", "จูนเครื่อง", "ลองสตาร์ต"], needle: "🔩",
    lessons: ["จับประแจแบบนี้ อย่ารีบ", "ฟังเสียงเครื่องก่อน แล้วค่อยเปิดฝา", "น็อตทุกตัวมีที่ของมัน", "รถดีเริ่มจากโครงตรง"] },
  cook: { icon: "🍳", name: "พ่อครัว", teacher: "บัว", place: "bakery", what: "ทำอาหารอร่อยขึ้น และขายข้าวกล่อง", ranks: ["ลูกมือครัว", "คนครัว", "พ่อครัว", "หัวหน้าครัว", "ครูครัวไทย"],
    perks: ["รับทำอาหารตามสั่งที่ร้านขนมบัว วันละ 1 งาน", "วัตถุดิบเกรดดีให้พลังงานเพิ่ม B +2 • A +4 • S +6 • สูตรกล้วยปิ้ง", "อาหารทุกจานที่ปรุงเองทำให้หิวช้าลง 30% • สูตรข้าวต้มปลา", "ตั้งแผงข้าวกล่อง วันละ 5 กล่อง (ต้องต่อเติมครัว) • สูตรแกงเลียง", "แผงวางได้ 8 กล่อง • สูตรสำรับชาวนา"],
    steps: ["คุมไฟ", "ใส่เครื่อง", "ยกลง"], needle: "🔥",
    lessons: ["วันนี้เริ่มจากคุมไฟก่อนนะคะ ไฟแรงไปขนมจะร้องไห้", "ชิมบ่อย ๆ ค่ะ ลิ้นเราเป็นครูที่ดีที่สุด", "ใส่เครื่องตามลำดับนะคะ กลิ่นจะมาเอง", "จานนี้ยายสอนบัวเองเลยค่ะ ตั้งใจดูนะคะ"] },
};
Object.assign(trades, {
  wood: { icon: "🪚", name: "ช่างไม้", teacher: "ช่างภูผา", place: "workshop", what: "สร้างบ้านถูกลง ทำเฟอร์นิเจอร์และของไม้ขาย", ranks: ["ลูกมือช่างไม้", "ช่างเลื่อย", "ช่างไม้", "ช่างเฟอร์นิเจอร์", "ครูช่างไม้"],
    perks: ["รับงานไม้ให้ชาวบ้านที่โรงช่าง วันละ 1 งาน", "อาคาร งานใหญ่ และเครื่องแปรรูป ใช้วัสดุน้อยลง 25%", "งานก่อสร้างเสร็จเร็วขึ้น 1 วัน • ทำของไม้ขายได้วันละ 2 ชิ้น", "ต่อเฟอร์นิเจอร์ไว้ในบ้านเอง 3 แบบ", "ของไม้ขายได้ราคาดีขึ้น วันละ 3 ชิ้น"],
    steps: ["วัดไม้", "เลื่อยตามเส้น", "ตอกลิ่ม"], needle: "🔨",
    lessons: ["วัดสองครั้ง ตัดครั้งเดียว", "ไม้มีลาย ตามลายมันไป", "เข้าลิ่มให้แน่น ไม่ต้องใช้ตะปู", "ของที่คนใช้ทุกวัน ต้องลบเหลี่ยมให้"] },
  vet: { icon: "🩺", name: "หมอสัตว์", teacher: "น้าเปี๊ยก", place: "dairy", what: "ดูแลสัตว์ให้แข็งแรง ไข่และนมเกรดดีขึ้น", ranks: ["ผู้ช่วยหมอ", "คนดูแลสัตว์", "หมอสัตว์ฝึกหัด", "หมอสัตว์", "หมอสัตว์ประจำหมู่บ้าน"],
    perks: ["รับดูแลสัตว์ให้ชาวบ้านที่ฟาร์มโคนม วันละ 1 งาน", "ให้ยาแล้วหายทันที • ตรวจสุขภาพทั้งฟาร์มวันละครั้ง ป่วยยากขึ้น ทุกตัว ♥ +3", "ไข่และนมดีขึ้น 1 เกรด", "ตั้งท้องและฟักไข่เร็วขึ้น 25%", "ลูกสัตว์เกิดมาพร้อม ♥ 40 • ขายสัตว์ได้ราคาเพิ่ม 20%"],
    steps: ["ฟังเสียงหัวใจ", "ป้อนยา", "ปลอบให้นิ่ง"], needle: "💗",
    lessons: ["เข้าไปช้า ๆ ให้มันได้กลิ่นเราก่อนนะหลาน", "ดูตา ดูหู ดูขี้! สามอย่างนี้บอกหมดเลย", "อาหารดี คอกแห้ง ไข่ก็สวย ง่าย ๆ แค่นี้แหละ", "แม่ท้องแก่ต้องเงียบ ๆ น้ายังต้องกระซิบเลย"] },
});
const woodWork = [["ผู้ใหญ่บ้าน", "ม้านั่งศาลา"], ["ป้าแดง", "แผงผัก"], ["พิมพ์ชนก", "ชั้นหนังสือ"], ["มะลิ", "กระบะดอกไม้"], ["บัว", "ถาดไม้ใส่ขนม"], ["ยายมา", "เก้าอี้โยก"], ["ครูแอน", "โต๊ะนักเรียน"], ["สายธาร", "พายเรือ"], ["ลิน", "รั้วคอกลูกวัว"]];
const vetWork = [["ลิน", "ลูกวัวตัวเล็ก"], ["ยายมา", "แมวแก่"], ["ผู้ใหญ่บ้าน", "ไก่ชน"], ["สายธาร", "หมาเรือ"], ["ป้าแดง", "เป็ดสามตัว"], ["มะลิ", "กระต่ายในสวน"], ["พี่ต้น", "ปลาทองตู้ธนาคาร"], ["เฮียชัย", "หมาเฝ้าล้ง"], ["ครูแอน", "ลูกแมวหน้าโรงเรียน"]];
const tradeCustomers = [["ผู้ใหญ่บ้าน", "เครื่องปั่นไฟศาลา"], ["น้าเปี๊ยก", "มอเตอร์ไซค์พ่วงข้าง"], ["ลิน", "เครื่องรีดนม"], ["สายธาร", "เครื่องเรือหางยาว"], ["เหมย", "ตู้แช่น้ำแข็ง"],
  ["พี่ต้น", "จักรยานไฟฟ้า"], ["ป้าแดง", "เครื่องสูบน้ำ"], ["เฮียชัย", "รถสามล้อขนของ"], ["ครูแอน", "พัดลมห้องเรียน"]];
const carParts = [
  { name: "โครงเหล็ก", icon: "🏗", cost: { money: 5000, mats: [] } }, { name: "เครื่องยนต์", icon: "⚙", cost: { money: 8000, mats: [] } },
  { name: "ล้อและเพลา", icon: "🛞", cost: { money: 4000, mats: [] } }, { name: "กระบะไม้", icon: "🪵", cost: { money: 1500, mats: [[0, 20]] } },
  { name: "พ่นสีและไฟหน้า", icon: "🎨", cost: { money: 1500, mats: [] } }];

// --- Levels ---
function tradeLevel(id) { const t = s.trade[id]; return t ? tradeSteps.filter((n) => t.xp >= n).length : 0; }
function tradeXp(id, n) {
  const t = s.trade[id];
  if (!t) return;
  const before = tradeLevel(id);
  t.xp += n;
  const lv = tradeLevel(id);
  if (lv > before) { tone(880, 0.12); tone(1320, 0.18, "sine", 0.1); tradeRankUp(id, lv); }
}
function tradeRankUp(id, lv) {
  queueLevelUp({ medal: () => tradeMedal(id), name: trades[id].name + " • " + trades[id].ranks[lv - 1], lv, perk: trades[id].perks[lv - 1] });
}
function tradeMedal(id) {
  const medal = shopEl("div", "skillMedal tradeMedal");
  medal.append(extraArt(id, 46));
  return medal;
}
const tradeTired = (minutes, energy) => (s.energy < energy ? "ต้องมีพลังงาน " + energy : s.t + minutes >= 1075 ? "ดึกเกินไปแล้ว" : "");
const tradeSpend = (minutes, energy) => { s.t += minutes; s.energy -= energy; };
// Rooms are entered; the dairy farm is outdoors, so there it means standing close.
function atTrade(id) {
  const key = trades[id].place;
  if (townRooms[key]) return hall === key;
  if (!town || hall) return false;
  const [u, v] = townUnit(s.x, s.y);
  return Math.hypot(townPlaces[key].x - u, (townPlaces[key].y - v) * 1.6) < 60;
}
const tradePlaceName = (id) => townPlaces[trades[id].place].name;

// --- The hands-on part: three taps, each a little faster. 1 to 3 stars. ---
let tradeRun = null;
const tapScore = (at, zone) => { const off = Math.abs(at - zone); return off < 0.05 ? 2 : off < 0.12 ? 1 : 0; };
const tapStars = (points) => (points >= 5 ? 3 : points >= 3 ? 2 : 1);
const needleAt = (ms, round) => { const f = (ms / (1150 - round * 170)) % 2; return f < 1 ? f : 2 - f; };
function tradeGame(id, title, text, done) {
  const T = trades[id], body = spotPage(T.icon + " " + title, text), step = shopEl("h3", "tradeStep"), track = shopEl("div", "fishTrack tradeTrack"), band = shopEl("i"), needle = shopEl("span", "", T.needle);
  const dots = shopEl("div", "tradeDots"), tap = control("ตอนนี้!", () => tradeTap());
  for (let i = 0; i < 3; i++) dots.append(shopEl("span", "", "○"));
  dots.setAttribute("aria-live", "polite");
  tap.className = "primary";
  track.append(band, needle); body.append(step, track, dots, tap);
  const rnd = talkRandom(id + s.day + title);
  const run = tradeRun = { id, round: 0, points: 0, done, dots, next() { run.zone = 0.2 + rnd() * 0.6; run.start = performance.now(); band.style.left = (run.zone - 0.13) * 100 + "%"; run.show(); }, show() { step.textContent = run.round + 1 + "/3 • " + (run.words || T.steps)[run.round]; } };
  run.next(); tap.focus();
  (function move() { if (tradeRun !== run || !panel.open) return; needle.style.left = needleAt(performance.now() - run.start, run.round) * 100 + "%"; requestAnimationFrame(move); })();
}
function tradeTap(at = tradeRun && needleAt(performance.now() - tradeRun.start, tradeRun.round)) {
  const run = tradeRun;
  if (!run) return;
  const got = tapScore(at, run.zone);
  run.points += got;
  run.dots.children[run.round].textContent = ["✗ พลาด", "○ พอได้", "◎ เป๊ะ"][got];
  tone([240, 620, 880][got], 0.12);
  if (++run.round < 3) return run.next();
  tradeEnd(tapStars(run.points));
}
function tradeEnd(stars) {
  const run = tradeRun;
  if (!run) return;
  tradeRun = null;
  const lines = run.done(stars);
  save();
  if (!panel.open) { say(lines.join(" • ")); return run.back?.(); }
  const body = panel.querySelector(".spotBody"), ok = control("ตกลง", () => (run.back ? run.back() : tradesMenu(run.id)));
  ok.className = "primary";
  // A key still held from the last tap must not press the button.
  ok.onkeydown = (e) => { if (e.repeat) e.preventDefault(); };
  body.replaceChildren(skillStarsOf(stars), ...lines.map((x) => shopEl("p", "", x)), ok);
  ok.focus();
}
function skillStarsOf(n) { const e = shopEl("div", "tradeStars", "⭐".repeat(n)); e.setAttribute("aria-label", n + " ดาว"); return e; }
// Leaving halfway still finishes the work, at one star: time and materials are already used.
panel.addEventListener("close", () => { if (tradeRun && !panel.open) tradeEnd(1); });

// --- Lessons: once a day per trade, with the teacher there ---
function lessonBlock(id) {
  const T = trades[id], lv = tradeLevel(id);
  if (lv >= 5) return "เรียนจบหลักสูตรแล้ว";
  if (!atTrade(id)) return "เรียนที่" + tradePlaceName(id);
  if (placeOf(T.teacher) !== T.place) return T.teacher + "ไม่อยู่ตอนนี้";
  if (s.trade[id]?.lesson === s.day) return "วันนี้เรียนแล้ว พรุ่งนี้มาใหม่";
  return tradeTired(lessonTime, lessonEnergy) || (s.money < lessonFee(id) ? "เงินไม่พอ" : "");
}
const lessonFee = (id) => lessonCost[Math.max(0, tradeLevel(id) - 1)];
function takeLesson(id) {
  if (lessonBlock(id)) return tradesMenu(id);
  const T = trades[id], first = !s.trade[id], line = T.lessons[Math.max(0, tradeLevel(id) - 1)];
  s.money -= lessonFee(id);
  known(T.teacher);
  s.trade[id] ??= { xp: 0, lesson: 0, job: 0, n: 0 };
  s.trade[id].lesson = s.day;
  tradeSpend(lessonTime, lessonEnergy); save();
  tradeGame(id, "เรียน" + T.name, T.teacher + ": “" + line + "”", (stars) => {
    const xp = 8 + stars * 2;
    if (first) tradeRankUp(id, 1);
    tradeXp(id, xp);
    return [first ? "เริ่มเรียน" + T.name + "แล้ว" : "จบบทเรียนวันนี้", "ได้ " + xp + " XP"];
  });
}

// --- One paid job a day ---
const itemWorth = (id) => buyerOf(id)?.base || itemBase(id) || 0;
const mealWorth = (m) => Math.round(m.inputs.reduce((sum, [id, n]) => sum + itemWorth(id) * n, 0));
const orderDish = (m) => !m.free && mealSteps[meals.indexOf(m)][0] !== null;
function tradeJob(id) {
  const rnd = talkRandom("job" + id + s.day), labour = tradeLabour[Math.max(0, tradeLevel(id) - 1)];
  if (id !== "cook") {
    const list = { mech: tradeCustomers, wood: woodWork, vet: vetWork }[id], [who, thing] = list[Math.floor(rnd() * list.length)];
    return { who, thing, labour, title: { mech: "ซ่อม", wood: "ทำ", vet: "ดูแล" }[id] + thing };
  }
  const list = meals.filter((m) => orderDish(m) && !m.kitchen && !m.trade);
  return { who: villagerNames[Math.floor(rnd() * villagerNames.length)], meal: list[Math.floor(rnd() * list.length)], labour };
}
const jobsToday = () => Object.keys(trades).filter((id) => s.trade[id]?.job === s.day).length;
function jobBlock(id) {
  if (!tradeLevel(id)) return "เรียนบทแรกก่อน";
  if (!atTrade(id)) return "รับงานที่" + tradePlaceName(id);
  if (s.trade[id].job === s.day) return "วันนี้รับงานแล้ว";
  if (jobsToday() >= jobsPerDay) return "วันนี้ครบ " + jobsPerDay + " งานแล้ว";
  if (id === "wood" && haveMat(0) < jobWood) return "ต้องมีไม้ " + jobWood;
  return tradeTired(jobTime, jobEnergy);
}
function startTradeJob(id, meal) {
  if (jobBlock(id) || (id === "cook" && !(meal && orderDish(meal) && canCook(meal)))) return tradesMenu(id);
  const job = tradeJob(id), back = meal ? mealWorth(meal) : id === "wood" ? jobWood * floorPrices.m0 : 0, labour = job.labour * (meal && meal === job.meal ? 1.5 : 1);
  if (meal) for (const [item, n] of meal.inputs) removeItem("bag", item, n);
  if (id === "wood") payMat(0, jobWood);
  s.trade[id].job = s.day; tradeSpend(jobTime, jobEnergy); save();
  tradeGame(id, meal ? "ทำ" + meal.name : job.title, "งานของ" + job.who, (stars) => {
    const pay = back + Math.round(labour * tradeStars[stars - 1]), xp = 4 + stars;
    s.money += pay; s.trade[id].n++;
    logTrade(meal ? "ทำ" + meal.name + "ให้" + job.who : job.title, 1, pay);
    known(job.who); addRel(job.who, 1); tradeXp(id, xp);
    return ["ได้ ฿" + pay + (back ? " (รวมค่าวัตถุดิบ ฿" + back + ")" : ""), job.who + " ♥ +1 • " + xp + " XP"];
  });
}

// --- Mechanic: repairing your own machines ---
const selfRepairCost = (id) => Math.round(repairCost[id] * 0.4);
function selfRepairBlock(id) {
  const b = s.big[id];
  if (tradeLevel("mech") < 2) return "ปลดล็อกที่ระดับ 2";
  if (b.repair > s.day) return "กำลังซ่อมที่โรงช่าง";
  if (b.wear < 20) return "สภาพยังดีอยู่";
  return !atComputer ? "สั่งอะไหล่ที่คอมในบ้าน" : tradeTired(45, 8) || (s.money < selfRepairCost(id) ? "เงินไม่พอ" : "");
}
function selfRepair(id) {
  if (selfRepairBlock(id)) return tradesMenu("mech");
  const b = s.big[id];
  s.money -= selfRepairCost(id); tradeSpend(45, 8); save();
  tradeGame("mech", "ซ่อม" + machineName(id), "ยิ่งแม่น สภาพรถยิ่งใหม่", (stars) => {
    b.wear = Math.min(b.wear, [25, 10, 0][stars - 1]);
    tradeXp("mech", 6 + stars);
    return ["สภาพ" + machineName(id) + "เป็น " + (wearLimit - b.wear) + "%", "ได้ " + (6 + stars) + " XP"];
  });
}
const machineName = (id) => (id === "etaen" ? "รถอีแต๋น" : bigGoal(id).name);
// The farm truck, one part a day.
const carDone = () => (s.trade.car || 0) >= carParts.length;
function carBlock() {
  if (tradeLevel("mech") < 4) return "ปลดล็อกที่ระดับ 4";
  if (s.trade.carDay === s.day) return "วันนี้ประกอบแล้ว พรุ่งนี้ต่อ";
  return !atComputer ? "สั่งอะไหล่ที่คอมในบ้าน" : tradeTired(90, 15) || (canBuild(carParts[s.trade.car || 0].cost) ? "" : "เงินหรือไม้ไม่พอ");
}
function addCarPart() {
  if (carDone() || carBlock()) return tradesMenu("mech");
  const part = carParts[s.trade.car || 0];
  build(part.cost);
  s.trade.car = (s.trade.car || 0) + 1; s.trade.carDay = s.day; tradeSpend(90, 15);
  if (carDone()) {
    s.big.etaen = { ready: s.day, wear: 0 }; s.big.fuel += fuelPack;
    queueLevelUp({ medal: () => shopEl("div", "skillMedal tradeMedal", "🚛"), top: "ประกอบเสร็จแล้ว!", name: "รถอีแต๋นของเรา", lv: 5, perk: "ขับไปขายของในเมืองได้วันละเที่ยว ราคา ×" + townWays.etaen.mult + " • แถมน้ำมัน " + fuelPack + " ลิตร" });
  }
  tradeXp("mech", 8); save();
  tradesMenu("mech", "ใส่" + part.name + "แล้ว • ได้ 8 XP");
}

// --- Carpenter: furniture for the house and goods to sell ---
const jobWood = 4, craftWood = 8;
const furnMade = (key) => !!s.trade.furn?.includes(key);
const furniture = [
  { key: "shelf", icon: "📚", name: "ชั้นไม้ริมผนัง", what: "คลังเพิ่ม 20 ช่อง", cost: { money: 1500, mats: [[0, 25]] }, piece: { kind: "books", x: 9, y: 208, w: 72, d: 44, h: 120, run: () => say("ชั้นไม้ฝีมือเรา • คลังมี " + s.inv.storeSize + " ช่อง") } },
  { key: "seat", icon: "🛋", name: "เบาะนั่งเล่น", what: "แตะเพื่อนั่งพักในบ้าน พลังงาน +10 วันละครั้ง", cost: { money: 900, mats: [[0, 10], [5, 10]] }, piece: { kind: "mat", x: 95, y: 350, w: 92, d: 60, h: 20, run: () => sitDown() } },
  { key: "bed", icon: "🛏", name: "เตียงไม้สัก", what: "พลังงานสูงสุด +10", cost: { money: 3000, mats: [[0, 40]] } },
];
const woodEnergy = () => (furnMade("bed") ? 10 : 0);
function placeFurniture() {
  for (const f of furniture) if (f.piece && furnMade(f.key) && !roomLayouts[5].includes(f.piece)) roomLayouts[5].push(f.piece);
  furnitureCache = null;
}
placeFurniture();
function sitDown() {
  if (s.trade.sat === s.day) return say("วันนี้นั่งพักไปแล้ว");
  if (s.energy >= maxEnergy()) return say("พลังงานเต็มแล้ว");
  s.trade.sat = s.day; s.t += 15; s.energy = Math.min(maxEnergy(), s.energy + 10); save();
  say("นั่งพักบนเบาะฝีมือเรา • พลังงาน " + Math.round(s.energy));
}
const furnBlock = (f) => (!atComputer ? "สั่งของที่คอมในบ้าน" : tradeTired(90, 12) || (canBuild(f.cost) ? "" : "เงินหรือวัสดุไม่พอ"));
function makeFurnishing(f) {
  if (tradeLevel("wood") < 4 || furnMade(f.key) || furnBlock(f)) return tradesMenu("wood");
  build(f.cost); tradeSpend(90, 12);
  (s.trade.furn ??= []).push(f.key);
  if (f.key === "shelf") s.inv.storeSize += 20;
  placeFurniture(); tradeXp("wood", 8); save();
  tradesMenu("wood", "ทำ" + f.name + "เสร็จแล้ว • ได้ 8 XP");
}
const craftMax = () => [0, 0, 0, 2, 2, 3][tradeLevel("wood")], craftPay = () => (tradeLevel("wood") >= 5 ? 120 : 90);
const craftsToday = () => (s.trade.wood?.crafts?.[0] === s.day ? s.trade.wood.crafts[1] : 0);
function craftBlock() {
  if (craftsToday() >= craftMax()) return "วันนี้ครบแล้ว";
  return !atComputer ? "ขายผ่านคอมในบ้าน" : haveMat(0) < craftWood ? "ต้องมีไม้ " + craftWood : tradeTired(45, 8);
}
function craftWoodItem() {
  if (tradeLevel("wood") < 3 || craftBlock()) return tradesMenu("wood");
  const name = ["ช้อนไม้", "ของเล่นไม้", "กล่องไม้"][(s.day + craftsToday()) % 3], pay = craftPay();
  payMat(0, craftWood); tradeSpend(45, 8);
  s.trade.wood.crafts = [s.day, craftsToday() + 1];
  s.money += pay; logTrade(name + "ทำเอง", 1, pay); tradeXp("wood", 2); save();
  tradesMenu("wood", "ขาย" + name + "ได้ ฿" + pay + " • ได้ 2 XP");
}

// --- Vet: the daily round. Grades, pregnancies and prices read tradeLevel("vet") where they are worked out. ---
const checkBlock = () => (s.trade.vet.check === s.day ? "วันนี้ตรวจแล้ว" : town ? "ทำที่ฟาร์มของเรา" : tradeTired(30, 6));
function checkAnimals() {
  if (tradeLevel("vet") < 2 || checkBlock()) return tradesMenu("vet");
  const herd = s.pets.filter(Boolean);
  s.trade.vet.check = s.day; tradeSpend(30, 6);
  for (const p of herd) p.love = Math.min(100, p.love + 3);
  tradeXp("vet", 3); save();
  tradesMenu("vet", "ตรวจครบ " + herd.length + " ตัว ทุกตัว ♥ +3 • ได้ 3 XP");
}
const plainVetGrade = productGrade;
productGrade = function (love) {
  const g = plainVetGrade(love);
  return tradeLevel("vet") >= 3 ? grades[Math.min(grades.length - 1, grades.indexOf(g) + 1)] : g;
};
const plainVetPrice = animalPrice;
animalPrice = function (p, i) { return Math.round(plainVetPrice(p, i) * (tradeLevel("vet") >= 5 ? 1.2 : 1)); };
// The dairy farm has two things to do, so its button opens a small choice.
const plainDairyOffer = spotOffer;
spotOffer = function () {
  const o = plainDairyOffer();
  return o?.key === "dairy" ? { key: "dairy", text: "🐮 ฟาร์มโคนม", done: false, run: () => dairyPage() } : o;
};
function dairyPage() {
  keys = {}; queue = [];
  const body = spotPage("🐮 ฟาร์มโคนม", "ช่วยงานลิน หรือเรียนกับน้าเปี๊ยก");
  body.append(tradeRow("🤝", "ช่วยลินล้างคอก", spotJobs.dairy.about, "ช่วยงาน", spotBlock("dairy"), () => { panel.close(); doSpot("dairy"); }),
    tradeRow("🎓", "เรียนหมอสัตว์", trades.vet.what, "ดูบทเรียน", "", () => tradesMenu("vet")));
}

// --- Cook: stronger meals, new dishes and the lunch-box stall ---
const tradeMeals = [
  [{ name: "กล้วยปิ้ง", inputs: [["banana", 2]], full: 35, energy: 12, trade: 2 }, 0, "ปิ้งกล้วยไฟอ่อนจนผิวเกรียม ทุบพอแบน แล้วปิ้งซ้ำ"],
  [{ name: "ข้าวต้มปลา", inputs: [["p5", 1], ["fish", 1]], full: 85, energy: 25, trade: 3 }, 1, "ต้มข้าวให้บาน ใส่เนื้อปลานิล ปิดไฟแล้วโรยพริกไทย"],
  [{ name: "แกงเลียงผักรวม", inputs: [["c9", 1], ["f0", 1], ["c2", 1]], full: 70, energy: 30, trade: 4 }, 1, "โขลกเครื่องแกง ละลายในน้ำเดือด ใส่ฟักทองก่อน แล้วตามด้วยผักใบ"],
  [{ name: "สำรับชาวนา", inputs: [["p5", 1], ["fish", 1], ["egg", 1], ["c0", 1]], full: 100, energy: 50, trade: 5 }, 0, "ทอดปลา เจียวไข่ ผัดผักบุ้ง จัดลงถาดพร้อมข้าวร้อน ๆ"],
];
for (const [m, pan, how] of tradeMeals) { meals.push(m); mealSteps.push([pan, how]); }
const plainTradeCook = canCook;
canCook = function (m) { return m.trade && tradeLevel("cook") < m.trade ? false : plainTradeCook(m); };
const gradeEnergy = { B: 2, A: 4, S: 6 };
// Cooking something real earns XP, five dishes a day at most.
function cookedOne(m) {
  const t = s.trade.cook;
  if (!t || !orderDish(m)) return;
  if (t.today?.[0] !== s.day) t.today = [s.day, 0];
  if (t.today[1]++ < 5) tradeXp("cook", 1);
}
const plainTradeEat = eat;
eat = function (m) {
  const made = s.cooked, g = tradeLevel("cook") >= 2 && orderDish(m) ? mealGrade(m) : null;
  plainTradeEat(m);
  if (s.cooked === made) return;
  if (gradeEnergy[g]) s.energy = Math.min(maxEnergy(), s.energy + gradeEnergy[g]);
  if (tradeLevel("cook") >= 3 && orderDish(m)) s.wellFed = s.day;
  cookedOne(m); save();
};
const plainTradePack = packLunch;
packLunch = function (m) { const made = s.cooked; plainTradePack(m); if (s.cooked > made) { cookedOne(m); save(); } };
const boxPrice = (id) => mealWorth(kitchenMeals[+id[1]]) + stallLabour;
const stallCount = () => Object.values(s.trade.stall || {}).reduce((a, b) => a + b, 0);
const stallRoom = () => (stallSize[tradeLevel("cook") - 1] || 0) - stallCount();
function stallPut(id, n) {
  n = Math.min(n, stallRoom(), countItem("bag", id));
  if (n < 1) return;
  removeItem("bag", id, n);
  s.trade.stall ??= {}; s.trade.stall[id] = (s.trade.stall[id] || 0) + n;
  save(); tradesMenu("cook", "วางข้าวกล่องบนแผง " + n + " กล่อง • ได้เงินพรุ่งนี้เช้า");
}
const plainTradeMorning = morningMarket;
morningMarket = function () {
  const text = plainTradeMorning(), n = stallCount();
  if (!n) return text;
  const total = Object.entries(s.trade.stall).reduce((sum, [id, k]) => sum + boxPrice(id) * k, 0);
  s.money += total; s.trade.stall = {};
  logTrade("ข้าวกล่องที่แผง", n, total); tradeXp("cook", 2);
  return text + " • 🍱 แผงข้าวกล่องขายหมด " + n + " กล่อง ได้ ฿" + total;
};

// --- The page ---
let tradePick = "mech";
function tradeRow(icon, title, text, label, why, run) {
  const row = shopEl("div", "tradeRow"), words = shopEl("div");
  words.append(shopEl("strong", "", title), shopEl("small", "", text));
  row.append(shopEl("span", "", icon), words);
  if (label) {
    const b = control(why || label, run);
    b.disabled = !!why; if (!why) b.className = "primary";
    row.append(b);
  }
  return row;
}
function tradesMenu(id = tradePick, note = "") {
  tradePick = id;
  keys = {}; queue = [];
  const old = panel.querySelector(".tradesView") ? panel.scrollTop : 0;
  panel.replaceChildren();
  const view = shopEl("div", "jadeView skillsView tradesView"), head = shopEl("div", "shopHead"), names = shopEl("div"), nav = shopEl("nav"), layout = shopEl("div", "skillLayout"), foot = shopEl("div", "shopFoot");
  names.append(shopEl("strong", "", "เรียนรู้อาชีพ"), shopEl("small", "", "฿" + s.money.toLocaleString("en-US") + " · พลังงาน " + Math.round(s.energy) + " · " + clockText() + " น."));
  head.append(names, closeButton());
  nav.setAttribute("aria-label", "อาชีพ");
  for (const [key, T] of Object.entries(trades)) {
    const lv = tradeLevel(key), b = control("", () => tradesMenu(key)), body = shopEl("span", "skillBody"), row = shopEl("span", "shopRow");
    b.dataset.trade = key; b.setAttribute("aria-pressed", String(key === id)); b.setAttribute("aria-label", T.name + (lv ? " ระดับ " + lv : " ยังไม่ได้เรียน"));
    row.append(shopEl("span", "", T.name), shopEl("small", "", lv ? "ระดับ " + lv : "ยังไม่ได้เรียน"));
    body.append(row, tradeBar(key));
    const face = shopEl("span", "skillTile tradeTile"); face.append(extraArt(key, 34)); b.append(face, body);
    nav.append(b);
  }
  layout.append(nav, tradePaper(id));
  foot.append(shopEl("span", "", note || "รับงานวันนี้ " + jobsToday() + "/" + jobsPerDay + " งาน (รวมทุกสาย)"), town ? control(hall ? "กลับเข้าห้อง" : "กลับไปเดินต่อ", () => panel.close()) : atComputer ? control("🖥 กลับหน้าจอคอม", () => computerMenu()) : control("📈 ทักษะเครื่องมือ", () => skillsMenu()));
  if (note) foot.firstChild.setAttribute("role", "status");
  view.append(head, layout, foot); panel.append(view);
  if (!panel.open) panel.showModal();
  panel.scrollTop = old;
}
function tradeBar(id) {
  const lv = tradeLevel(id), xp = s.trade[id]?.xp || 0, from = tradeSteps[lv - 1] || 0, to = tradeSteps[lv], track = shopEl("div", "skillTrack"), fill = shopEl("div");
  fill.style.width = (!lv ? 0 : to ? (100 * (xp - from)) / (to - from) : 100) + "%";
  track.append(fill);
  return track;
}
function tradePaper(id) {
  const T = trades[id], lv = tradeLevel(id), xp = s.trade[id]?.xp || 0, next = tradeSteps[lv], paper = shopEl("div", "skillPaper"), hero = shopEl("div", "skillHero"), body = shopEl("div", "skillBody"), title = shopEl("div", "shopRow");
  title.append(shopEl("h2", "", T.name), skillStars(lv));
  body.append(title, shopRow(lv ? T.ranks[lv - 1] : "ยังไม่ได้เรียน", lv ? xp + (next ? " / " + next : "") + " XP" : "ครู: " + T.teacher), tradeBar(id), shopEl("small", "", !lv ? T.what : next ? "อีก " + (next - xp) + " XP ถึงระดับ " + (lv + 1) : "ชำนาญสูงสุดแล้ว"));
  hero.append(tradeMedal(id), body);
  const todo = shopEl("div", "tradeRows");
  if (lv < 5) todo.append(tradeRow("🎓", lv ? "เรียนกับ" + T.teacher : "สมัครเรียนกับ" + T.teacher, "฿" + lessonFee(id) + " • 1 ชั่วโมง • พลังงาน " + lessonEnergy + " • ได้ 10–14 XP", "เรียน", lessonBlock(id), () => takeLesson(id)));
  if (lv) {
    const job = tradeJob(id), why = jobBlock(id);
    if (id !== "cook") todo.append(tradeRow({ mech: "🧰", wood: "🪵", vet: "🐾" }[id], job.title + "ให้" + job.who, "ค่าแรงราว ฿" + job.labour + (id === "wood" ? " + ค่าไม้ • ใช้ไม้ " + jobWood : "") + " • 1 ชั่วโมง • พลังงาน " + jobEnergy, "รับงาน", why, () => startTradeJob(id)));
    else {
      const ready = meals.filter((m) => orderDish(m) && canCook(m));
      todo.append(tradeRow("🍽", job.who + "อยากกิน" + job.meal.name, "ทำจานอื่นแทนได้ แต่จานนี้ค่าแรง ×1.5 • ค่าแรง ฿" + job.labour + " + ค่าวัตถุดิบ • 1 ชั่วโมง • พลังงาน " + jobEnergy, why || !ready.length ? "ทำ" : "", why || "ยังไม่มีวัตถุดิบในกระเป๋า"));
      if (!why && ready.length) {
        const row = shopEl("div", "giftRow tradeDishes");
        for (const m of ready.sort((a, b) => (b === job.meal) - (a === job.meal))) {
          const b = control("", () => startTradeJob(id, m));
          b.className = "giftBtn"; b.append(mealArt(m, 48), shopEl("span", "", m.name)); if (m === job.meal) b.append(shopEl("i", "", "💖"));
          row.append(b);
        }
        todo.append(row);
      }
    }
  }
  ({ mech: mechRows, cook: cookRows, wood: woodRows, vet: vetRows })[id](todo, lv);
  const steps = shopEl("div", "skillSteps");
  T.perks.forEach((perk, i) => {
    const step = shopEl("div", "skillStep " + (i < lv ? "active" : i === lv ? "next" : ""));
    step.append(shopEl("b", "dot", i + 1), shopEl("span", "", perk), shopEl("small", "", (i < lv ? "✓ " : i === lv ? "ถัดไป · " : "") + (i ? tradeSteps[i] + " XP" : "บทแรก")));
    steps.append(step);
  });
  paper.append(hero, todo, steps);
  return paper;
}
function mechRows(todo, lv) {
  if (lv >= 2) for (const m of ["tractor", "truck", "etaen"]) if (hasBig(m))
    todo.append(tradeRow({ tractor: "🚜", truck: "🛻", etaen: "🚛" }[m], machineName(m) + " สภาพ " + Math.max(0, wearLimit - s.big[m].wear) + "%", "ซ่อมเอง ฿" + selfRepairCost(m) + (m === "etaen" ? "" : " (จ้างซ่อม ฿" + repairCost[m] + ")") + " • 45 นาที • ใช้ได้ทันที", "ซ่อมเอง", selfRepairBlock(m), () => selfRepair(m)));
  if (lv >= 4 && !carDone()) {
    const n = s.trade.car || 0, part = carParts[n];
    todo.append(tradeRow(part.icon, "รถอีแต๋น " + n + "/" + carParts.length + " ชิ้น • ต่อไป" + part.name, costText(part.cost) + " • 1 ชั่วโมงครึ่ง • พลังงาน 15 • วันละชิ้น", "ประกอบ", carBlock(), () => addCarPart()));
  }
  if (hasBig("etaen")) todo.append(tradeRow("🏙", "ขับรถอีแต๋นไปตลาดในเมือง", "ราคา ×" + townWays.etaen.mult + " • น้ำมัน " + tripFuel("etaen") + " ลิตร (มี " + s.big.fuel + ") • 2 ชั่วโมงครึ่ง • วันละเที่ยว", "ออกรถ", atComputer ? "" : "ออกรถจากคอมในบ้าน", () => {
    const no = townTrip("etaen");
    if (no) tradesMenu("mech", no); else townMarket("ถึงตลาดในเมืองแล้ว", "etaen");
  }));
}
function woodRows(todo, lv) {
  if (lv >= 3) todo.append(tradeRow("🧸", "ทำของไม้ขาย " + craftsToday() + "/" + craftMax(), "ใช้ไม้ " + craftWood + " (มี " + haveMat(0) + ") ได้ ฿" + craftPay() + " • 45 นาที • พลังงาน 8", "ทำขาย", craftBlock(), () => craftWoodItem()));
  if (lv >= 4) for (const f of furniture) todo.append(furnMade(f.key) ? tradeRow(f.icon, f.name, "✓ อยู่ในบ้านแล้ว • " + f.what) :
    tradeRow(f.icon, f.name, f.what + " • " + costText(f.cost) + " • 1 ชั่วโมงครึ่ง • พลังงาน 12", "ทำ", furnBlock(f), () => makeFurnishing(f)));
}
function vetRows(todo, lv) {
  if (lv >= 2) todo.append(tradeRow("🩺", "ตรวจสุขภาพสัตว์ทั้งฟาร์ม", s.pets.filter(Boolean).length + " ตัว ♥ +3 ทุกตัว • 30 นาที • พลังงาน 6", "ตรวจ", checkBlock(), () => checkAnimals()));
}
function cookRows(todo, lv) {
  if (lv < 4) return;
  const boxes = lunchIds.filter((x) => countItem("bag", x));
  todo.append(tradeRow("🏪", "แผงข้าวกล่อง " + stallCount() + "/" + stallSize[lv - 1] + " กล่อง", "ขายหมดทุกเช้า ได้ค่าวัตถุดิบ + ฿" + stallLabour + " ต่อกล่อง" + (hasBig("kitchen") ? boxes.length ? "" : " • ห่อข้าวกล่องได้ที่ครัวในบ้าน" : " • ต้องต่อเติมครัวก่อน")));
  for (const b of boxes) todo.append(tradeRow("🍱", itemInfo(b).name + " ×" + countItem("bag", b), "กล่องละราว ฿" + boxPrice(b) + " ตามราคาพรุ่งนี้", "วางขาย", stallRoom() > 0 ? "" : "แผงเต็มแล้ว", () => stallPut(b, 99)));
}
// The practice corners in the two buildings are in villagerooms.js; this is the app on the house computer.
shops.splice(shops.findIndex((x) => x.id === "status"), 0,
  { id: "trades", icon: "🎓", name: "อาชีพ", who: "ช่างภูผา", what: "ช่างยนต์ พ่อครัว ช่างไม้ หมอสัตว์", open: () => tradesMenu() });

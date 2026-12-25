// Big farm goals worth saving for, each changing how the farm plays:
// - granary: 60 more storage slots and standing sell orders that sell from storage when a crop's
//   price reaches the target, so holding stock against the stock-like prices pays off;
// - walk-behind tractor: tool 16 tills a 3×3 square and clears grass in one go, using fuel and wearing out;
// - kitchen: six richer dishes that keep the farmer full longer, and lunch boxes to eat in the field;
// - pickup truck: a daily trip to the town market that pays more and dents prices half as much.
// Machines use fuel and wear out; Chang Chit repairs them overnight. Bought at the computer (🎯).
s.big ??= {};
s.big.fuel ??= 0;
s.big.sellAt ??= {};
const bigGoals = [
  { id: "granary", icon: "🏚", name: "ยุ้งฉาง", cost: { money: 8000, mats: [[0, 30], [2, 10]] }, days: 3,
    what: "คลังเพิ่ม 60 ช่อง • ตั้งราคาขายพืชล่วงหน้า ถึงราคาเมื่อไรขายจากคลังให้เองตอนเช้า" },
  { id: "kitchen", icon: "🍳", name: "ต่อเติมครัว", cost: { money: 12000, mats: [[0, 20], [2, 15]] }, days: 4,
    what: "เมนูใหม่ 6 อย่าง อิ่มนานทั้งวัน • ห่อข้าวกล่องไปกินในไร่ได้" },
  { id: "tractor", icon: "🚜", name: "รถไถเดินตาม", cost: { money: 25000, mats: [] }, days: 1,
    what: "พรวนดินและถางหญ้าทีละ 3×3 ช่อง • ใช้น้ำมันครั้งละ 1 ลิตร สึกหรอต้องซ่อม" },
  { id: "truck", icon: "🛻", name: "รถกระบะ", cost: { money: 90000, mats: [] }, days: 1,
    what: "ขับไปตลาดในเมืองวันละครั้ง ขายผลผลิตได้ราคา ×1.2 และราคาตกช้าลงครึ่งหนึ่ง • ใช้น้ำมัน 3 ลิตรต่อเที่ยว" },
];
const fuelPack = 10, fuelPrice = 35, granarySlots = 60, sellOrderMax = 5;
const tractorFuel = 1, truckFuel = 3, truckMinutes = 120, townMult = 1.2;
const wearLimit = 100, repairCost = { tractor: 1200, truck: 3000, etaen: 1500 }, wearPerUse = { tractor: 1, truck: 5, etaen: 5 };
// The farmer's level as a mechanic (trades.js): from 3 machines wear half as fast and trips need a litre less.
const mechLevel = () => (typeof tradeLevel === "function" ? tradeLevel("mech") : 0);
const townWays = { truck: { mult: townMult, fuel: truckFuel, minutes: truckMinutes, name: "รถกระบะ" }, etaen: { mult: 1.1, fuel: 2, minutes: 150, name: "รถอีแต๋น" } };
const tripFuel = (id) => townWays[id].fuel - (mechLevel() >= 3 ? 1 : 0);
function wearMachine(id) {
  const b = s.big[id];
  if (mechLevel() >= 3 && (b.half = !b.half)) return;
  b.wear += wearPerUse[id];
}
const hasBig = (id) => !!s.big[id] && s.big[id].ready <= s.day;
const machineReady = (id) => hasBig(id) && !(s.big[id].repair > s.day) && s.big[id].wear < wearLimit;
const fuelCost = () => Math.round(fuelPack * fuelPrice * newsMul("fuel"));
const bigGoal = (id) => bigGoals.find((g) => g.id === id);

function buyBig(id) {
  const g = bigGoal(id);
  if (s.big[id]) return g.name + "มีแล้ว";
  if (g.need?.()) return g.need();
  const cost = thrift(g.cost), days = buildDays(g.days);
  if (!canBuild(cost)) return "เงินหรือวัสดุไม่พอ";
  build(cost);
  s.big[id] = { ready: s.day + days, wear: 0 };
  if (["tractor", "truck", "harvester"].includes(id)) s.big.fuel += fuelPack;
  save();
  return g.days > 1 ? "ช่างภูผาเริ่มสร้าง" + g.name + " เสร็จวันที่ " + (s.day + days) : "สั่ง" + g.name + "แล้ว มาส่งพรุ่งนี้เช้า" + (id === "drone" ? "" : " (แถมน้ำมัน " + fuelPack + " ลิตร)");
}
function bigMorning() {
  let text = "";
  for (const g of bigGoals) {
    const b = s.big[g.id];
    if (b && !b.done && b.ready <= s.day) {
      b.done = true;
      if (typeof queueBuilt === "function") queueBuilt("g" + g.id);
      text += " • " + g.icon + " " + g.name + (g.days > 1 ? "สร้างเสร็จแล้ว" : "มาส่งแล้ว");
      if (g.id === "granary") s.inv.storeSize += granarySlots;
      if (g.id === "upstairs") s.inv.storeSize += upstairsSlots;
      const tool = { tractor: 16, harvester: 17 }[g.id];
      if (tool && !bag.gear.includes(tool)) { bag.gear.push(tool); toolbar(); }
    }
    if (b && b.repair === s.day) { b.wear = 0; delete b.repair; text += " • 🔧 ช่างภูผาซ่อม" + g.name + "เสร็จแล้ว"; }
  }
  text += granaryMorning();
  return text;
}
const plainBigMorning = morningMarket;
morningMarket = function () {
  return plainBigMorning() + bigMorning();
};
function repairMachine(id) {
  const b = s.big[id], cost = repairCost[id];
  if (!b || !b.wear) return "ยังไม่ต้องซ่อม";
  if (b.repair > s.day) return "กำลังซ่อมอยู่";
  if (s.money < cost) return "เงินไม่พอ";
  s.money -= cost; b.repair = s.day + 1; save();
  return "ช่างภูผารับซ่อม" + bigGoal(id).name + " เสร็จพรุ่งนี้เช้า";
}
function buyFuel() {
  const c = fuelCost();
  if (s.money < c) return "เงินไม่พอ";
  s.money -= c; s.big.fuel += fuelPack; save();
  return "เติมน้ำมัน " + fuelPack + " ลิตร • มี " + s.big.fuel + " ลิตร";
}

// --- Granary: standing sell orders ---
function sellCropFrom(where, i, g, n, mult = 1, impact = 1) {
  const id = "c" + i;
  n = Math.min(n, countItem(where, id, g));
  let total = 0;
  for (let k = 0; k < n; k++) {
    total += unitPrice(priceToday(i) * mult, g);
    s.supply[i] = (s.supply[i] || 0) + impact;
  }
  removeGrade(where, id, g, n);
  s.money += total;
  return total;
}
function granaryMorning() {
  if (!hasBig("granary")) return "";
  let text = "";
  for (const [key, target] of Object.entries(s.big.sellAt)) {
    const i = +key, have = countItem("store", "c" + i);
    if (!have || priceToday(i) < target) continue;
    let total = 0;
    for (const g of [...grades].reverse()) total += sellCropFrom("store", i, g, countItem("store", "c" + i, g));
    delete s.big.sellAt[key];
    text += " • 🏚 ราคา" + crops[i][0] + "ถึง ฿" + target + " ขายจากยุ้ง " + have + " ชิ้น ได้ ฿" + total;
  }
  return text;
}
function granaryApp(msg = "") {
  atComputer = true;
  farmDialog("🏚 ยุ้งฉาง • ตั้งราคาขายล่วงหน้า", msg || "ฝากพืชไว้ในคลัง แล้วตั้งราคาที่อยากขาย • เช้าวันไหนราคาถึง ยุ้งจะขายทั้งหมดในคลังให้ • ตั้งได้ " + sellOrderMax + " ชนิด");
  const stored = crops.map((_, i) => i).filter((i) => countItem("store", "c" + i));
  if (!stored.length) farmRow("ยังไม่มีพืชในคลัง • ฝากได้ที่หน้ากระเป๋า");
  for (const i of stored) {
    const today = priceToday(i), target = s.big.sellAt[i];
    const steps = [1.1, 1.25, 1.4].map((f) => Math.round(today * f));
    farmRow(crops[i][0] + " ×" + countItem("store", "c" + i) + " • วันนี้ ฿" + today + (target ? " • ตั้งขายที่ ฿" + target : ""),
      target ? [["ยกเลิก", () => { delete s.big.sellAt[i]; save(); granaryApp("ยกเลิกราคาขาย" + crops[i][0]); }]] :
      steps.map((p) => ["ขายเมื่อถึง ฿" + p, () => {
        if (Object.keys(s.big.sellAt).length >= sellOrderMax) return granaryApp("ตั้งได้สูงสุด " + sellOrderMax + " ชนิด");
        s.big.sellAt[i] = p; save(); granaryApp("ตั้งขาย" + crops[i][0] + "เมื่อราคาถึง ฿" + p);
      }]));
  }
  shopDone();
}

// --- Tractor: tool 16 ---
gear[16] = "รถไถ";
hints[16] = "แตะพื้นเพื่อพรวนและถางหญ้า 3×3 ช่อง • ใช้น้ำมันครั้งละ 1 ลิตร";
if (hasBig("tractor") && !bag.gear.includes(16)) bag.gear.push(16);
function tillable(x, y) {
  const k = K(x, y);
  return owned(x, y) && !s.tiles[k] && !fixed(x, y) && !house(x, y) && !yards.has(k) && resourceAt(x, y) < 0 &&
    s.forage?.[k] === undefined && !outsidePets().some((p) => p.yard.x === x && p.yard.y === y) && !(x === 8 && y === 8);
}
function plough(x, y) {
  if (!machineReady("tractor")) return say(s.big.tractor?.repair > s.day ? "รถไถอยู่ที่ร้านซ่อม" : "รถไถพัง • ส่งซ่อมที่คอม → เป้าหมายฟาร์ม");
  if (s.big.fuel < tractorFuel) return say("น้ำมันหมด • เติมที่คอม → เป้าหมายฟาร์ม");
  const reach = mechLevel() >= 5 ? 2 : 1, effort = reach + 1; // the big plough: 5×5
  if (s.energy < effort) return say("พลังไม่พอขับรถไถ");
  let n = 0;
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    const a = x + dx, b = y + dy, k = K(a, b);
    if (weed(a, b) && owned(a, b) && !s.tiles[k]) { s.cleared[k] = 1; if (s.nodes) delete s.nodes[k]; }
    if (!tillable(a, b) || weed(a, b)) continue;
    s.tiles[k] = skillLevel(9) >= 3 ? { kind: "soil", prep: 10 } : { kind: "soil" };
    n++;
  }
  if (!n) return say("ไม่มีช่องว่างให้ไถตรงนี้");
  s.big.fuel -= tractorFuel;
  wearMachine("tractor");
  s.energy -= effort;
  save();
  say("ไถแล้ว " + n + " ช่อง • น้ำมันเหลือ " + s.big.fuel + " ลิตร • สภาพรถ " + (wearLimit - s.big.tractor.wear) + "%");
}

// --- Kitchen: richer dishes and lunch boxes ---
const kitchenMeals = [
  { name: "ข้าวผัดไข่", inputs: [["p5", 1], ["egg", 1]], full: 75, energy: 15 },
  { name: "แกงเขียวหวานมะเขือ", inputs: [["p4", 1], ["c15", 2]], full: 70, energy: 15 },
  { name: "ปลานิลทอดน้ำปลา", inputs: [["fish", 1]], full: 65, energy: 15 },
  { name: "ผัดฟักทองใส่ไข่", inputs: [["c9", 1], ["egg", 1]], full: 60, energy: 12 },
  { name: "ยำแตงกวา", inputs: [["c3", 2], ["c1", 1]], full: 45, energy: 10 },
  { name: "ผัดผักรวมเมืองหนาว", inputs: [["c22", 1], ["c20", 1], ["c28", 1]], full: 55, energy: 12 },
].map((m) => ({ ...m, kitchen: true }));
const lunchIds = kitchenMeals.map((_, i) => "k" + i);
meals.push(...kitchenMeals);
const kitchenItemInfo = itemInfo;
itemInfo = function (id) {
  if (/^k[0-5]$/.test(id)) return { name: "ข้าวกล่อง" + kitchenMeals[+id[1]].name, icon: "🍱", stack: 10, kind: "อาหาร" };
  return kitchenItemInfo(id);
};
const kitchenValidItem = validItemId;
validItemId = (id) => kitchenValidItem(id) || /^k[0-5]$/.test(id);
const kitchenCanCook = canCook;
canCook = function (m) {
  return m.kitchen && !hasBig("kitchen") ? false : kitchenCanCook(m);
};
// Kitchen dishes keep the farmer full: hunger runs 30% slower for the rest of the day.
const plainEat = eat;
eat = function (m) {
  const full = s.full;
  plainEat(m);
  if (m.kitchen && s.full > full) s.wellFed = s.day;
};
function packLunch(m) {
  if (!canCook(m)) return mealMenu("วัตถุดิบไม่พอ");
  const id = "k" + kitchenMeals.indexOf(m);
  if (!roomFor("bag", id, 1)) return mealMenu(bagFullText);
  for (const [item, n] of m.inputs) removeItem("bag", item, n);
  addItem("bag", id, 1);
  s.cooked++;
  save();
  mealMenu("ห่อ" + m.name + "ใส่กล่องแล้ว • กินได้ทุกที่จากปุ่ม 🍱");
}
function eatLunch() {
  const id = lunchIds.filter((x) => countItem("bag", x)).sort((a, b) => kitchenMeals[+b[1]].full - kitchenMeals[+a[1]].full)[0];
  if (!id) return say("ไม่มีข้าวกล่อง");
  if (s.full >= 100) return say("อิ่มแล้ว กินไม่ไหว");
  const m = kitchenMeals[+id[1]];
  removeItem("bag", id, 1);
  s.full = Math.min(100, s.full + m.full);
  s.energy = Math.min(maxEnergy(), s.energy + m.energy);
  s.wellFed = s.day;
  save(); lunchBadge();
  say("กินข้าวกล่อง" + m.name + " • อิ่ม " + Math.round(s.full) + " • ⚡+" + m.energy);
}
const lunchBtn = control("🍱", () => eatLunch(), "lunchBtn");
lunchBtn.title = "กินข้าวกล่อง";
hudChips.append(lunchBtn);
function lunchBadge() {
  const n = lunchIds.reduce((t, id) => t + countItem("bag", id), 0);
  lunchBtn.hidden = !n;
  lunchBtn.textContent = "🍱" + (n > 1 ? n : "");
}
lunchBadge();
const plainLunchSave = save;
save = function (...a) { const r = plainLunchSave(...a); lunchBadge(); return r; };

// --- Truck: town market trip ---
function townTrip(id = "truck") {
  const way = townWays[id], fuel = tripFuel(id);
  if (!machineReady(id)) return s.big[id]?.repair > s.day ? way.name + "อยู่ที่ร้านซ่อม" : way.name + "พัง • ซ่อมก่อน";
  if (s.big[id].trip === s.day) return "วันนี้ไปตลาดในเมืองแล้ว";
  if (s.big.fuel < fuel) return "น้ำมันไม่พอ ต้องใช้ " + fuel + " ลิตร";
  if (s.t + way.minutes > 960) return "ตลาดในเมืองปิดแล้ว • ไปก่อน 20:00";
  s.big.fuel -= fuel;
  s.big[id].trip = s.day;
  wearMachine(id);
  s.t += way.minutes;
  save();
  return "";
}
function townMarket(msg = "", id = "truck") {
  const mult = townWays[id].mult;
  atComputer = true;
  farmDialog("🛻 ตลาดในเมือง • ฿" + s.money, msg || "ราคา ×" + mult + " ของล้ง • ขายมากราคาตกช้ากว่าล้งครึ่งหนึ่ง • ขายจากกระเป๋าและคลัง");
  let any = false;
  crops.forEach((c, i) => {
    for (const g of grades) {
      const n = countItem("bag", "c" + i, g) + countItem("store", "c" + i, g);
      if (!n) continue;
      any = true;
      farmRow(c[0] + " เกรด " + g + " ×" + n + " • ชิ้นละ ฿" + unitPrice(priceToday(i) * mult, g), [["ขายหมด", () => {
        const got = sellCropFrom("bag", i, g, n, mult, 0.5) + sellCropFrom("store", i, g, n, mult, 0.5);
        save(); townMarket("ขาย" + c[0] + " ได้ ฿" + got, id);
      }]]);
    }
  });
  if (!any) farmRow("ไม่มีผลผลิตในกระเป๋าหรือคลัง");
  shopDone();
}

// --- Goals app: the page is in farmsites.js ---
let goalsApp;
shops.splice(shops.findIndex((x) => x.id === "status"), 0,
  { id: "goals", icon: "🎯", name: "เป้าหมายฟาร์ม", who: "ช่างภูผา", what: "ยุ้งฉาง รถไถ นาข้าว บ่อบาดาล ร้านหน้าฟาร์ม", open: () => goalsApp() });

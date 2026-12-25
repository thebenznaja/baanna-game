// Farm help: three modern machines (feeder, harvester, spraying drone), manure compost and the dog's nose.
bigGoals.push(
  { id: "feeder", icon: "🥣", name: "ถังให้อาหารอัตโนมัติ", cost: { money: 18000, mats: [[0, 20], [3, 6]] }, days: 2,
    what: "ก่อนสิ้นวันให้อาหารสัตว์ทุกตัวที่ยังไม่ได้กิน จากอาหารที่มีอยู่ • หัวใจจะไม่ลด แต่ไม่เพิ่มเหมือนให้เอง" },
  { id: "drone", icon: "🛸", name: "โดรนใส่ปุ๋ย", cost: { money: 38000, mats: [[3, 10]] }, days: 1,
    what: "ทุกเช้าใส่ปุ๋ยให้ต้นที่ยังไม่ได้ใส่ 20 ต้น จากปุ๋ยในกระเป๋าหรือคลัง ไม่ใช้พลังงาน" },
  { id: "harvester", icon: "🌾", name: "รถเกี่ยว", cost: { money: 28000, mats: [] }, days: 1,
    what: "เก็บพืชที่สุกแล้วครั้งละ 5×5 ช่อง และถางต้นเหี่ยวให้ • ใช้น้ำมันครั้งละ 1 ลิตร พลังงาน 2" },
);
repairCost.harvester = 1500; wearPerUse.harvester = 1;

// --- Feeder: feeds whoever was forgotten, just before the night counts who ate ---
function feederNight() {
  if (!hasBig("feeder")) return;
  let n = 0, short = 0;
  for (const p of s.pets) {
    if (!p || p.fed === s.day) continue;
    const f = foodId(kindOf(p));
    if (s.food[f] > 0) { s.food[f]--; p.fed = s.day; n++; } else short++;
  }
  s.big.feeder.used = [s.day + 1, n, short];
}
const nightByHand = night;
night = function () { feederNight(); manureNight(); nightByHand(); };

// --- Drone: one dose each for up to dronePlots growing plants ---
const dronePlots = 20;
function droneFert() {
  const have = (id) => countItem("bag", id) + countItem("store", id);
  return fertilizers.find((f) => f.id === s.fzSel && have(f.id)) || fertilizers.find((f) => have(f.id));
}
function droneMorning() {
  const b = s.big.drone;
  if (!hasBig("drone") || b.off || b.used?.[0] === s.day) return "";
  let n = 0;
  for (const p of Object.values(s.tiles)) {
    if (n >= dronePlots) break;
    if (p.kind !== "plant" || p.wilted || p.fz || p.age >= harvestDays(p)) continue;
    const f = droneFert();
    if (!f) break;
    removeItem(countItem("bag", f.id) ? "bag" : "store", f.id, 1);
    p.care = Math.min(100, (p.care ?? careStart) + fertBonus(f, p.id)); p.fz = f.id; n++;
  }
  b.used = [s.day, n];
  return n ? " • 🛸 โดรนใส่ปุ๋ยให้ " + n + " ต้น" : "";
}

// --- Harvester: tool 17 ---
gear[17] = "รถเกี่ยว";
hints[17] = "แตะแปลงที่สุกเพื่อเก็บ 5×5 ช่อง • ใช้น้ำมันครั้งละ 1 ลิตร";
if (hasBig("harvester") && !bag.gear.includes(17)) bag.gear.push(17);
const reapSize = 5;
function reapField(x, y) {
  const r = (reapSize - 1) / 2;
  if (!machineReady("harvester")) return say(s.big.harvester?.repair > s.day ? "รถเกี่ยวอยู่ที่ร้านซ่อม" : "รถเกี่ยวพัง • ส่งซ่อมที่คอม → เป้าหมายฟาร์ม");
  if (s.big.fuel < tractorFuel) return say("น้ำมันหมด • เติมที่คอม → เป้าหมายฟาร์ม");
  if (s.energy < 2) return say("พลังไม่พอขับรถเกี่ยว");
  let got = 0, cut = 0, full = false;
  for (let a = x - r; a <= x + r; a++) for (let b = y - r; b <= y + r; b++) {
    const k = K(a, b), p = s.tiles[k];
    if (p?.kind !== "plant") continue;
    if (p.wilted) { s.tiles[k] = { kind: "soil" }; cut++; continue; }
    if (p.age < harvestDays(p)) continue;
    if (!roomFor("bag", "c" + p.id, 1, cropGrade(p))) { full = true; continue; }
    s.tiles[k] = harvestPlant(p) || { kind: "soil" }; got++;
  }
  if (!got && !cut) return say(full ? bagFullText : "ตรงนี้ยังไม่มีอะไรสุก");
  s.big.fuel -= tractorFuel; wearMachine("harvester"); s.energy -= 2; save();
  say("เกี่ยวได้ " + got + " ต้น" + (cut ? " • ถางต้นเหี่ยว " + cut : "") + (full ? " • " + bagFullText : "") + " • น้ำมันเหลือ " + s.big.fuel + " ลิตร");
}

// --- Manure: fed animals leave some every night; the compost bin turns it into fertilizer fz4 ---
const manureMax = 60, manureNeed = 4, manureGrass = 3, manureBags = 3, manureOf = [1 / 3, 1, 1, 0, 0, 0, 0.5];
s.manure ??= 0;
fertilizers.push({ id: "fz4", name: "ปุ๋ยคอกหมัก (ทำเอง)", price: 0, all: 16, note: "ใช้ได้ทุกพืช" });
function manureNight() {
  for (const p of s.pets) if (p && p.fed === s.day) s.manure = Math.min(manureMax, s.manure + manureOf[kindOf(p)]);
}
function startManure() {
  const st = s.stations.compost;
  if (st.jobs.length >= stationSlots[st.lv]) return stationMenu("compost", "ช่องเต็ม • รอให้เสร็จหรือเก็บก่อน");
  if (s.manure < manureNeed || s.food[1] < manureGrass) return stationMenu("compost", "ต้องมีมูลสัตว์ " + manureNeed + " กองและหญ้า " + manureGrass + " กำ");
  if (s.energy < 3) return stationMenu("compost", "ตักมูลใช้พลังงาน 3");
  s.manure -= manureNeed; s.food[1] -= manureGrass; s.energy -= 3;
  st.jobs.push({ fert: 2, done: s.day + 3, g: "C" }); save();
  stationMenu("compost", "เริ่มหมักปุ๋ยคอก • เสร็จวันที่ " + (s.day + 3));
}

// --- The dog's nose: one buried find a day, seen only while a dog is out walking ---
const dogTrust = 30;
const farmDogs = () => residents(3).filter((p) => p.love >= dogTrust && !p.sick);
const dogOut = () => farmDogs().find((p) => p.yard);
function dogMorning() {
  s.sniff = null;
  const dog = farmDogs().sort((a, b) => b.love - a.love)[0];
  if (!dog) return "";
  const rnd = wildRandom(s.day * 7919 + 104729);
  const pool = ownedTiles().filter(([x, y]) => {
    const k = K(x, y), far = Math.hypot(x - 8, y - 8);
    return far > 3 && far < 22 && wildLand(x, y) && !s.nodes?.[k] && resourceAt(x, y) < 0 && walkable(x, y) && s.forage?.[k] === undefined;
  });
  if (!pool.length) return "";
  const finds = [["f1", 2], ["f3", 2], ["m5", 2], ["m4", 3]];
  if (dog.love >= 55) finds.push(["m3", 2], ["m3", 2], ["seed", 3]);
  if (dog.love >= 80) finds.push(["coin", 120], ["seed", 5]);
  const [x, y] = pool[Math.floor(rnd() * pool.length)], [id, n] = finds[Math.floor(rnd() * finds.length)];
  s.sniff = { k: K(x, y), id, n };
  return " • 🐶 " + dog.name + "ได้กลิ่นอะไรบางอย่าง พาออกไปเดินสิ";
}
function dogDig(dog) {
  const q = s.sniff;
  if (!s.energy) { say(dog.name + "ขุดรออยู่ แต่คุณหมดแรงแล้ว"); return true; }
  let what;
  if (q.id === "coin") { s.money += q.n; logTrade("เหรียญเก่าที่" + dog.name + "ขุดเจอ", 1, q.n); what = "เหรียญเก่า ฿" + q.n; }
  else if (q.id === "seed") {
    const list = crops.map((_, i) => i).filter((i) => inSeason(i) && seedCost(i) <= 30), i = list[s.day % Math.max(1, list.length)] ?? 0;
    bag.seeds[i] += q.n; what = "ถุงเมล็ด" + crops[i][0] + " ×" + q.n; toolbar();
  } else {
    if (!roomFor("bag", q.id, q.n)) { say(bagFullText); return true; }
    addItem("bag", q.id, q.n); what = itemInfo(q.id).name + " ×" + q.n;
  }
  s.sniff = null; s.energy--; dog.love = Math.min(100, dog.love + 2); save();
  say("🐶 " + dog.name + "ขุดเจอ" + what + "! • ♥ +2");
  return true;
}
const pickPlain = pickForage;
pickForage = function (x, y) {
  const dog = s.sniff && dogOut();
  if (dog) {
    const [a, b] = s.sniff.k.split(",").map(Number), px = x ?? s.x, py = y ?? s.y;
    if (a === px && b === py) return dogDig(dog);
    if (!s.sniff.told) {
      s.sniff.told = 1;
      const u = a - b - s.x + s.y, v = a + b - s.x - s.y;
      say("🐶 โฮ่ง! " + dog.name + "ได้กลิ่นทาง" + (Math.abs(u) * 2 < Math.abs(v) ? "" : u < 0 ? "ซ้าย" : "ขวา") + (Math.abs(v) * 2 < Math.abs(u) ? "" : v < 0 ? "บน" : "ล่าง") + " • มองหากองดินที่มีเครื่องหมาย !");
    }
  }
  return pickPlain(x, y);
};
function drawSniff() {
  shade(9); oval(0, -2, 10, 5, "#7c5230"); oval(-2, -4, 7, 3.6, "#9a6a40"); oval(5, 1, 3, 1.8, "#8a5d38");
  const up = Math.abs(Math.sin(last / 260)) * 4;
  oval(0, -21 - up, 7, 7, "#fff4d0"); g.fillStyle = "#b4482f"; g.font = "bold 11px system-ui"; g.textAlign = "center"; g.fillText("!", 0, -17 - up);
}

const marketBeforeHands = morningMarket;
morningMarket = function () {
  const text = marketBeforeHands(), u = s.big.feeder?.used;
  return text + droneMorning() + (u?.[0] === s.day && u[2] ? " • 🥣 อาหารในถังหมด สัตว์ " + u[2] + " ตัวอดเมื่อวาน" : "") + dogMorning();
};

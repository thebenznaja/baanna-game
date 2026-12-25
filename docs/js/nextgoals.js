// The second set of big goals: a large rice paddy, a solar well, the upper floor and a shop in front of the farm.
bigGoals.push(
  { id: "paddy", icon: "🌾", name: "นาข้าวแปลงใหญ่", cost: { money: 35000, mats: [[0, 20], [5, 20]] }, days: 4,
    what: "ปลูกข้าวหอมมะลิหรือข้าวเหนียวรอบละ 20 วัน ดูแล 3 ครั้ง ได้ข้าว 40 หน่วย • ทำนาได้หน้าฝน" },
  { id: "well", icon: "☀️", name: "บ่อบาดาลกับปั๊มโซลาร์", cost: { money: 45000, mats: [[2, 30], [5, 10]] }, days: 5,
    what: "รดน้ำให้เองทุกเช้า 80 แปลง โดยไม่ต้องมีคลองหรือท่อ • ทำนาได้ทุกฤดู" },
  { id: "upstairs", icon: "🏡", name: "ห้องนอนชั้นบน", cost: { money: 60000, mats: [[0, 80], [2, 30]] }, days: 6, need: () => (s.buildLv[5] < 3 ? "ต้องมีบ้านระดับ 3 ก่อน" : ""),
    what: "พลังงานสูงสุด +20 • นอนดึกเสียพลังน้อยลงครึ่งหนึ่ง • คลังเพิ่ม 40 ช่อง" },
  { id: "front", icon: "🏪", name: "ร้านหน้าฟาร์ม", cost: { money: 45000, mats: [[0, 60], [2, 20]] }, days: 5,
    what: "วางของบนชั้น 40 ชิ้น ลูกค้าแวะซื้อทุกเช้าในราคา ×1.25 และราคาตลาดไม่ตก • วันหยุดคนเยอะ" },
);
const upstairsSlots = 40;

// --- Paddy: s.paddy = { id: crop, day: planted, care: [0..2] } ---
const paddyRice = [4, 13], paddyDays = 20, paddyYield = 40, paddySeeds = 40;
const paddyCare = [{ at: 5, name: "ใส่ปุ๋ยข้าว", icon: "🧪" }, { at: 10, name: "ถอนหญ้าในนา", icon: "🌿" }, { at: 15, name: "ไล่นกกินข้าว", icon: "🐦" }];
const paddyWindow = 4;
const paddyAge = () => (s.paddy ? s.day - s.paddy.day : 0);
const paddyTask = () => (s.paddy ? paddyCare.findIndex((c, i) => !s.paddy.care.includes(i) && paddyAge() >= c.at && paddyAge() < c.at + paddyWindow) : -1);
const paddyGrade = () => ["C", "B", "A", "S"][s.paddy.care.length];
const paddyWork = () => (machineReady("tractor") && s.big.fuel >= 3 ? { energy: 12, minutes: 60, fuel: 3 } : { energy: 30, minutes: 120, fuel: 0 });
const paddyFee = (id) => paddySeeds * seedCost(id);
function plantPaddy(id) {
  const w = paddyWork(), fee = paddyFee(id);
  if (s.paddy) return "ในนามีข้าวอยู่แล้ว";
  if (season() !== 1 && !hasBig("well")) return "ทำนาได้หน้าฝน • มีบ่อบาดาลแล้วทำได้ทุกฤดู";
  if (s.money < fee) return "ค่าเมล็ดไม่พอ ต้องใช้ ฿" + fee;
  const tired = tradeTired(w.minutes, w.energy);
  if (tired) return tired;
  s.money -= fee; logTrade("ซื้อ เมล็ด" + crops[id][0], paddySeeds, -fee);
  tradeSpend(w.minutes, w.energy);
  if (w.fuel) { s.big.fuel -= w.fuel; wearMachine("tractor"); }
  s.paddy = { id, day: s.day, care: [] }; save();
  return "ดำนา" + crops[id][0] + "แล้ว • ใส่ปุ๋ยได้ในอีก 5 วัน";
}
function tendPaddy() {
  const i = paddyTask(), tired = tradeTired(60, 15);
  if (i < 0) return "ตอนนี้ยังไม่มีงานในนา";
  if (tired) return tired;
  tradeSpend(60, 15); s.paddy.care.push(i);
  if (typeof addFarmXp === "function") addFarmXp("rice", 5);
  save();
  return paddyCare[i].name + "แล้ว • ข้าวตอนนี้เกรด " + paddyGrade();
}
function reapPaddy() {
  if (!s.paddy || paddyAge() < paddyDays) return "ข้าวยังไม่สุก";
  const id = "c" + s.paddy.id, g = paddyGrade(), tired = tradeTired(120, 25);
  if (tired) return tired;
  if (!roomFor("store", id, paddyYield, g)) return "คลังเต็ม ต้องมีที่ว่างสำหรับข้าว " + paddyYield + " หน่วย";
  tradeSpend(120, 25); addItem("store", id, paddyYield, g); s.paddy = null;
  if (typeof addFarmXp === "function") addFarmXp("rice", 20);
  save();
  return "เกี่ยวข้าวได้ " + paddyYield + " หน่วย เกรด " + g + " • เก็บเข้าคลังแล้ว";
}
function paddyPage(note = "") {
  const { paper, actions } = panelPage("นาข้าวแปลงใหญ่", "goalView"), age = paddyAge(), w = paddyWork();
  const say2 = (fn) => () => paddyPage(fn());
  if (!s.paddy) {
    paper.append(shopEl("p", "", "ท้องนาว่างอยู่ เลือกพันธุ์ข้าวแล้วลงแขกดำนาได้เลย"), shopRow("เวลาและแรง", w.minutes / 60 + " ชั่วโมง • พลังงาน " + w.energy + (w.fuel ? " • น้ำมัน " + w.fuel + " ลิตร" : "")));
    for (const id of paddyRice) paper.append(tradeRow("🌾", crops[id][0], "เมล็ด " + paddySeeds + " ถุง ฿" + paddyFee(id) + " • ได้ " + paddyYield + " หน่วย • วันนี้หน่วยละ ฿" + priceToday(id), "ดำนา", "", say2(() => plantPaddy(id))));
    if (season() !== 1 && !hasBig("well")) paper.append(shopEl("p", "hint", "ตอนนี้ไม่ใช่หน้าฝน ต้องมีบ่อบาดาลก่อนจึงทำนานอกฤดูได้"));
  } else {
    const track = shopEl("div", "skillTrack"), fill = shopEl("div"), ripe = age >= paddyDays;
    fill.style.width = Math.min(100, (100 * age) / paddyDays) + "%"; track.append(fill);
    paper.append(shopRow(crops[s.paddy.id][0], ripe ? "สุกแล้ว" : "วันที่ " + age + " / " + paddyDays), track, shopRow("ดูแลแล้ว " + s.paddy.care.length + " / 3 ครั้ง", "เกรด " + paddyGrade()));
    paddyCare.forEach((c, i) => {
      const done = s.paddy.care.includes(i), now = i === paddyTask(), missed = !done && age >= c.at + paddyWindow;
      paper.append(tradeRow(c.icon, c.name, done ? "✓ ทำแล้ว" : missed ? "พลาดรอบนี้ไปแล้ว" : now ? "ทำได้ถึงวันที่ " + (c.at + paddyWindow - 1) + " • 1 ชั่วโมง • พลังงาน 15" : "เริ่มได้วันที่ " + c.at, now ? "ทำเลย" : "", "", say2(tendPaddy)));
    });
    if (ripe) paper.append(tradeRow("🌾", "เกี่ยวข้าว", "ได้ " + paddyYield + " หน่วย เข้าคลัง • 2 ชั่วโมง • พลังงาน 25", "เกี่ยว", "", say2(reapPaddy)));
  }
  if (note) { const el = shopEl("p", "toast", note); el.setAttribute("role", "status"); paper.append(el); }
  actions.append(pageButton("กลับไปทำสวน", () => panel.close(), true));
}

// --- Solar well: 80 dry plots a day ---
const wellPlots = 80, irrigateDry = irrigate;
irrigate = function () {
  irrigateDry();
  if (!hasBig("well")) return;
  if (s.big.well.used?.[0] !== s.day) s.big.well.used = [s.day, 0];
  for (const p of Object.values(s.tiles)) {
    if (s.big.well.used[1] >= wellPlots) return;
    if (p.kind !== "plant" || p.wet || p.wilted) continue;
    p.wet = p.auto = true; s.big.well.used[1]++;
  }
};

// --- Upper floor ---
const plainRestFactor = restFactor;
restFactor = function (minutes, passedOut) {
  const f = plainRestFactor(minutes, passedOut);
  if (!hasBig("upstairs") || passedOut) return f;
  const early = plainRestFactor(0, false);
  return early - (early - f) / 2;
};

// --- Farm-front shop: s.shelf = { "c5|B": 4 } ---
const shelfSize = 40, shelfMult = 1.25;
const shelfCount = () => Object.values(s.shelf || {}).reduce((a, b) => a + b, 0);
const shelfPrice = (key) => { const [id, g] = key.split("|"); return Math.round(buyerOf(id).unit(g) * shelfMult); };
// 8–14 visitors a day, 6 more at weekends and on holidays. Each looks at one thing; dear things sell more slowly.
function shelfVisitors() { return 8 + Math.floor(Math.random() * 7) + ([0, 6].includes(realDate().w) || holidaysOn().length ? 6 : 0); }
function shelfPut(key, n) {
  const [id, g] = key.split("|"), inBag = countItem("bag", id, g);
  n = Math.min(n, shelfSize - shelfCount(), inBag + countItem("store", id, g));
  if (n < 1) return;
  removeGrade("bag", id, g, Math.min(n, inBag)); if (n > inBag) removeGrade("store", id, g, n - inBag);
  s.shelf ??= {}; s.shelf[key] = (s.shelf[key] || 0) + n; save();
}
function shelfTake(key) {
  const [id, g] = key.split("|"), n = s.shelf[key], fit = Math.min(n, spaceFor("store", id, g));
  addItem("store", id, fit, g);
  if (fit < n) s.shelf[key] = n - fit; else delete s.shelf[key];
  save(); return fit;
}
function shelfMorning() {
  if (!hasBig("front") || !shelfCount()) return "";
  let sold = 0, total = 0;
  for (let v = shelfVisitors(); v > 0 && shelfCount(); v--) {
    const keys = Object.keys(s.shelf), key = keys[Math.floor(Math.random() * keys.length)], price = shelfPrice(key);
    if (Math.random() > 250 / price) continue;
    if (!--s.shelf[key]) delete s.shelf[key];
    s.money += price; total += price; sold++;
  }
  if (!sold) return " • 🏪 ร้านหน้าฟาร์มวันนี้ยังขายไม่ได้";
  logTrade("ร้านหน้าฟาร์ม", sold, total);
  s.shelfLast = [sold, total];
  return " • 🏪 ร้านหน้าฟาร์มขายได้ " + sold + " ชิ้น ฿" + total;
}
const plainShelfMorning = morningMarket;
morningMarket = function () { return plainShelfMorning() + shelfMorning(); };
function shelfPage(note = "") {
  const { paper, actions } = panelPage("ร้านหน้าฟาร์ม", "goalView"), room = shelfSize - shelfCount();
  atComputer = true;
  paper.append(shopRow("บนชั้น " + shelfCount() + " / " + shelfSize + " ชิ้น", s.shelfLast ? "ล่าสุดขาย " + s.shelfLast[0] + " ชิ้น " + baht(s.shelfLast[1]) : "ลูกค้ามาทุกเช้า"));
  const line = (key, n, ...buttons) => {
    const [id, g] = key.split("|"), row = shopEl("div", "slot shelfRow"), words = shopEl("div", "", itemInfo(id).name + " เกรด " + g + " ×" + n);
    words.append(shopEl("small", "", "ชิ้นละ " + baht(shelfPrice(key))));
    row.append(itemArt(id, 40), words, ...buttons); paper.append(row);
  };
  for (const [key, n] of Object.entries(s.shelf || {})) line(key, n, pageButton("เก็บลง", () => { if (requireComputer()) shelfPage("เก็บเข้าคลัง " + shelfTake(key) + " ชิ้น"); }));
  paper.append(shopEl("h4", "", "ของที่วางขายได้"));
  const have = {};
  for (const where of ["bag", "store"]) for (const u of slotsOf(where)) if (buyerOf(u.id) && !/^m\d|^f\d/.test(u.id)) have[u.id + "|" + u.g] = (have[u.id + "|" + u.g] || 0) + u.n;
  const keys = Object.keys(have).sort((a, b) => shelfPrice(b) - shelfPrice(a));
  for (const key of keys) line(key, have[key], ...(room ? [1, 5].filter((n) => n === 1 || have[key] > 1).map((n) => pageButton("+" + Math.min(n, have[key], room), () => { if (requireComputer()) { shelfPut(key, n); shelfPage(); } })) : []));
  if (!keys.length) paper.append(shopEl("p", "hint", "ไม่มีผลผลิตในกระเป๋าหรือคลัง"));
  if (note) paper.append(shopEl("p", "toast", note));
  paper.append(shopEl("p", "hint", "ของราคาเกิน ฿250 ขายได้ช้ากว่า • เสาร์ อาทิตย์ และวันหยุดมีลูกค้าเพิ่ม"));
  actions.append(pageButton("🖥 กลับหน้าจอคอม", () => computerMenu(), true));
}
// Garden menu: the paddy is worked from the farm, not from the computer.
const gardenMenuDry = gardenMenu;
gardenMenu = function (...a) {
  gardenMenuDry(...a);
  if (!panel.open || !hasBig("paddy") || room >= 0) return;
  const b = control("🌾 นาข้าวแปลงใหญ่" + (paddyTask() >= 0 ? " • มีงานรออยู่" : s.paddy && paddyAge() >= paddyDays ? " • ข้าวสุกแล้ว" : ""), () => paddyPage());
  b.className = "paddyBtn"; panel.querySelector(".row")?.after(b);
};
const reminderDry = reminderLines;
reminderLines = function () {
  const out = reminderDry();
  if (s.paddy && paddyTask() >= 0) out.push("🌾 ถึงเวลา" + paddyCare[paddyTask()].name + " (เมนู → งานในสวน)");
  if (s.paddy && paddyAge() >= paddyDays) out.push("🌾 ข้าวในนาสุกแล้ว ไปเกี่ยวได้");
  return out;
};

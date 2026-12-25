// Tools shop, processing stations, OTOP packing and brand.
// Each station stands in the garden (farmsites.js) and opens there or from the processing menu.
const processedGoods = [
  { name: "กล้วยตาก", icon: "🍌" },
  { name: "กล้วยกวน", icon: "🍯" },
  { name: "พริกแห้ง", icon: "🌶" },
  { name: "ผักกาดดอง", icon: "🫙" },
  { name: "น้ำพริกแกง", icon: "🥣" },
  { name: "ข้าวหอมมะลิสาร", icon: "🍚" },
  { name: "ข้าวเหนียวสาร", icon: "🍙" },
  { name: "ไข่เค็ม", icon: "🥚" },
];
// inputs: [item id, count]; days 0 = done at once for 5 energy; value = output price over input value.
const processRecipes = [
  { out: 0, n: 2, at: "tray", days: 3, value: 1.8, inputs: [["banana", 3]] },
  { out: 1, n: 3, at: "stove", days: 2, value: 1.7, inputs: [["banana", 4], ["m4", 1]] },
  { out: 2, n: 4, at: "tray", days: 2, value: 1.4, inputs: [["c1", 5]] },
  { out: 3, n: 3, at: "crock", days: 4, value: 1.2, inputs: [["c21", 4]] },
  { out: 4, n: 2, at: "mortar", days: 0, value: 1.4, inputs: [["c1", 2], ["c27", 2], ["c30", 1], ["c33", 1]] },
  { out: 5, n: 1, at: "mill", days: 1, value: 1.3, inputs: [["c4", 2]] },
  { out: 6, n: 1, at: "mill", days: 1, value: 1.3, inputs: [["c13", 2]] },
  { out: 7, n: 3, at: "crock", days: 5, value: 1.5, inputs: [["egg", 3]] },
];
const stationTypes = {
  tray: { name: "ถาดตากแดด (ไม้ไผ่)", cost: { money: 180, mats: [[5, 4]] } },
  stove: { name: "เตาฟืนกับกระทะ", cost: { money: 350, mats: [[2, 6], [0, 4]] } },
  crock: { name: "โอ่งหมักดอง", cost: { money: 250, mats: [] } },
  mortar: { name: "ครกหิน", cost: { money: 300, mats: [[2, 4]] } },
  mill: { name: "โรงสีข้าว", cost: { money: 600, mats: [[0, 6], [2, 4]] } },
  pack: { name: "ตู้บรรจุ OTOP", cost: { money: 800, mats: [[0, 4]] } },
  compost: { name: "ถังหมักปุ๋ย", cost: { money: 200, mats: [] } },
};
const stationSlots = [0, 4, 6, 8];
const otopPremium = 1.5, brandFee = 500, packDays = 1, packBatch = 5;
const bagUpgrades = [
  { name: "เป้ผ้า", money: 300, add: 8 },
  { name: "ตะกร้าหาบ", money: 450, add: 8 },
];
s.stations ??= {};
s.bagLevel ??= 0;
const itemBase = (id) =>
  id[0] === "c" ? crops[+id.slice(1)][2] : id === "banana" ? bananaPrice : id === "egg" ? 30 : id === "milk" ? 75 :
  floorPrices[id] || 0;
function productPrice(i) {
  const r = processRecipes.find((r) => r.out === i);
  return Math.round(r.inputs.reduce((sum, [id, n]) => sum + itemBase(id) * n, 0) * r.value / r.n);
}
const stars = { B: "★★★", A: "★★★★", S: "★★★★★" };

const coreItemInfo = itemInfo;
itemInfo = function (id) {
  if (/^p[0-7]$/.test(id)) return { name: processedGoods[+id[1]].name, icon: processedGoods[+id[1]].icon, stack: 30, kind: "สินค้าแปรรูป" };
  if (/^o[0-7]$/.test(id)) return { name: processedGoods[+id[1]].name + (s.brand ? " " + s.brand : "") + " OTOP", icon: "🎁", stack: 30, kind: "สินค้า OTOP" };
  if (id === "fert") return { name: "ปุ๋ยหมัก", icon: "🟫", stack: 50, kind: "ปุ๋ย" };
  return coreItemInfo(id);
};
const coreValidItem = validItemId;
validItemId = (id) => coreValidItem(id) || (typeof id === "string" && /^(p[0-7]|o[0-7]|fert)$/.test(id));

// Take n units, best grade first, and return the grades taken.
function takeBest(id, n) {
  const taken = [], list = slotsOf("bag");
  for (const g of [...grades].reverse())
    for (let i = list.length - 1; i >= 0 && taken.length < n; i--) {
      const u = list[i];
      if (u.id !== id || u.g !== g) continue;
      while (u.n && taken.length < n) { u.n--; taken.push(g); }
      if (!u.n) list.splice(i, 1);
    }
  return taken;
}
const gradeScore = { C: 40, B: 62, A: 82, S: 95 };
function blendGrade(taken, lv) {
  const avg = taken.reduce((sum, g) => sum + gradeScore[g], 0) / taken.length;
  return gradeOf(avg + 8 * (lv - 1));
}
const instantLeft = (st) => stationSlots[st.lv] - (st.usedDay === s.day ? st.used || 0 : 0);
const hasInputs = (r) => r.inputs.every(([id, n]) => countItem("bag", id) >= n);
// A carpenter (trades.js) needs a quarter less material from level 2 and a day less from level 3.
const woodLevel = () => (typeof tradeLevel === "function" ? tradeLevel("wood") : 0);
const thrift = (c) => (woodLevel() >= 2 ? { ...c, mats: c.mats.map(([i, n]) => [i, Math.ceil(n * 0.75)]) } : c);
const buildDays = (days) => (woodLevel() >= 3 ? Math.max(1, days - 1) : days);
function canBuild(c) {
  return s.money >= c.money && c.mats.every(([i, n]) => haveMat(i) >= n);
}
function build(c) {
  s.money -= c.money;
  for (const [i, n] of c.mats) payMat(i, n);
}
const upgradeCost = (type, lv) => {
  const c = stationTypes[type].cost, f = lv === 1 ? 1.5 : 2.5;
  return { money: Math.round(c.money * f), mats: c.mats.map(([i, n]) => [i, Math.ceil(n * f)]) };
};
const costText = (c) => "฿" + c.money + c.mats.map(([i, n]) => " " + materialNames[i] + " " + n).join("");

function startRecipe(type, r) {
  const st = s.stations[type];
  if (st.jobs.length >= stationSlots[st.lv]) return stationMenu(type, "ช่องเต็ม • รอให้เสร็จหรือเก็บก่อน");
  if (!hasInputs(r)) return stationMenu(type, "วัตถุดิบไม่พอ");
  if (!r.days && s.energy < 5) return stationMenu(type, "ตำน้ำพริกใช้พลังงาน 5");
  // Instant recipes still count against the station's slots, once per slot per day.
  if (!r.days && instantLeft(st) <= 0) return stationMenu(type, "วันนี้ใช้ครบ " + stationSlots[st.lv] + " ครั้งแล้ว • พรุ่งนี้ใช้ได้อีก");
  const taken = r.inputs.flatMap(([id, n]) => takeBest(id, n));
  const job = { r: processRecipes.indexOf(r), done: s.day + r.days, g: blendGrade(taken, st.lv) };
  if (!r.days) {
    st.usedDay = s.day;
    st.used = (st.used || 0) + 1;
    s.energy -= 5;
    gainItem("p" + r.out, r.n, job.g);
    save();
    return stationMenu(type, "ได้" + processedGoods[r.out].name + " ×" + r.n + " เกรด " + job.g);
  }
  st.jobs.push(job);
  save();
  stationMenu(type, "เริ่มทำ" + processedGoods[r.out].name + " • เสร็จวันที่ " + job.done);
}
function collectJob(type, index) {
  const st = s.stations[type], job = st.jobs[index];
  if (!job || job.done > s.day) return;
  const [id, n] = job.pack != null ? ["o" + job.pack, job.n] : job.fert === 2 ? ["fz4", manureBags] : job.fert ? ["fert", 2] : ["p" + processRecipes[job.r].out, processRecipes[job.r].n];
  if (!roomFor("bag", id, n, job.g)) return stationMenu(type, bagFullText);
  addItem("bag", id, n, job.g);
  st.jobs.splice(index, 1);
  save();
  stationMenu(type, "เก็บ" + itemInfo(id).name + " ×" + n + " เกรด " + job.g);
}
// --- Pages, in the paper look of the shops ---
const stationArt = (type, size) => cellSpan("stations", type === "tray" && !s.stations.tray?.jobs.length ? 7 : stationSheetIndex[type], size, "sprite");
const stationTitle = (type) => stationTypes[type].name.replace(/ \(.*/, "");
function stationRow(art, title, text, label, why, run) {
  const row = tradeRow("", title, text, label, why, run);
  row.firstChild.append(art);
  return row;
}
function jobText(job) {
  const [id, n] = job.pack != null ? ["o" + job.pack, job.n] : job.fert === 2 ? ["fz4", manureBags] : job.fert ? ["fert", 2] : ["p" + processRecipes[job.r].out, processRecipes[job.r].n];
  return [id, itemInfo(id).name + " ×" + n];
}
function stationNote(type) {
  return type === "pack" ? "บรรจุสินค้าแปรรูปเกรด B ขึ้นไป ครั้งละไม่เกิน " + packBatch + " ชิ้น ใช้ " + packDays + " วัน • ป้าย OTOP ขายได้ ×" + otopPremium :
    type === "compost" ? "ปุ๋ยที่หมักเองใส่ด้วยถุงปุ๋ย หรือเปิดใช้ปุ๋ยหมักตอนหว่านในหน้าแปรรูป" :
    "ใช้วัตถุดิบเกรดดีก่อน • เกรดสินค้ามาจากวัตถุดิบและระดับเครื่อง";
}
function stationMenu(type, msg = "") {
  const st = s.stations[type], slots = stationSlots[st.lv], full = st.jobs.length >= slots ? "ช่องเต็ม" : "";
  const { paper, actions } = panelPage(stationTitle(type), "goalView stationView"), done = stationDone(type);
  paper.append(shopRow("ระดับ " + st.lv + (st.lv < 3 ? " • อัปเกรดที่คอม" : " • สูงสุดแล้ว"), "ใช้อยู่ " + st.jobs.length + " / " + slots + " ช่อง"));
  if (msg) { const el = shopEl("p", "toast", msg); el.setAttribute("role", "status"); paper.append(el); }
  const jobs = shopEl("div", "tradeRows"), work = shopEl("div", "tradeRows");
  st.jobs.forEach((job, i) => {
    const [id, name] = jobText(job), left = job.done - s.day;
    jobs.append(stationRow(itemArt(id, 34), name, "เกรด " + job.g, "เก็บ", left > 0 ? "อีก " + left + " วัน" : "", () => collectJob(type, i)));
  });
  if (st.jobs.length) paper.append(jobs);
  paper.append(shopEl("p", "hint", stationNote(type)));
  if (type === "pack") packRows(work, full);
  else if (type === "compost") {
    work.append(stationRow(itemArt("fert", 34), "ปุ๋ยหมัก ×2", "หญ้า " + s.food[1] + "/5 • 3 วัน", "หมัก", full || (s.food[1] < 5 ? "หญ้าไม่พอ" : ""), () => {
      s.food[1] -= 5;
      st.jobs.push({ fert: true, done: s.day + 3, g: "C" }); save();
      stationMenu(type, "เริ่มหมักปุ๋ย • เสร็จวันที่ " + (s.day + 3));
    }), stationRow(itemArt("fz4", 34), "ปุ๋ยคอกหมัก ×" + manureBags, "มูลสัตว์ " + Math.floor(s.manure) + "/" + manureNeed + " • หญ้า " + s.food[1] + "/" + manureGrass + " • 3 วัน • พลังงาน 3", "หมัก",
      full || (s.manure < manureNeed ? "มูลสัตว์ไม่พอ" : s.food[1] < manureGrass ? "หญ้าไม่พอ" : ""), startManure));
  } else for (const r of processRecipes.filter((r) => r.at === type)) {
    const need = r.inputs.map(([id, n]) => itemInfo(id).name + " " + countItem("bag", id) + "/" + n).join(" • "), left = r.days ? 1 : instantLeft(st);
    work.append(stationRow(itemArt("p" + r.out, 34), processedGoods[r.out].name + " ×" + r.n, need + " • " + (r.days ? r.days + " วัน" : "ทันที พลังงาน 5 • วันนี้เหลือ " + left + " ครั้ง"), "เริ่มทำ",
      !hasInputs(r) ? "ของไม่พอ" : r.days ? full : left <= 0 ? "ครบแล้ววันนี้" : "", () => startRecipe(type, r)));
  }
  paper.append(work);
  actions.append(pageButton(s.bigSites[type] ? "ย้ายจุดวาง" : "📍 วางในสวน", () => beginSite(type)), pageButton("เครื่องทั้งหมด", () => processingMenu()));
  if (done > 1) actions.append(pageButton("เก็บทั้งหมด " + done, () => {
    for (let i = st.jobs.length - 1; i >= 0; i--) if (st.jobs[i].done <= s.day) collectJob(type, i);
  }, true));
}
function packGoods(i, g, n) {
  let left = n;
  for (let k = slotsOf("bag").length - 1; k >= 0 && left; k--) {
    const u = slotsOf("bag")[k];
    if (u.id !== "p" + i || u.g !== g) continue;
    const t = Math.min(left, u.n); u.n -= t; left -= t;
    if (!u.n) slotsOf("bag").splice(k, 1);
  }
  s.stations.pack.jobs.push({ pack: i, n, done: s.day + packDays, g });
  save();
  stationMenu("pack", "เริ่มบรรจุ " + processedGoods[i].name + " • เสร็จวันที่ " + (s.day + packDays));
}
function packRows(work, full) {
  if (!s.brand) return work.append(shopEl("p", "", "ต้องลงทะเบียนตราสินค้าที่คอมในบ้านก่อน (฿" + brandFee + ")"));
  processedGoods.forEach((p, i) => {
    const ok = ["S", "A", "B"].map((g) => [g, countItem("bag", "p" + i, g)]).find(([, n]) => n > 0);
    if (!ok) return;
    const [g, have] = ok, n = Math.min(packBatch, have);
    work.append(stationRow(itemArt("p" + i, 34), p.name + " เกรด " + g, "มี " + have + " ชิ้น • " + stars[g], "บรรจุ " + n + " ชิ้น", full, () => packGoods(i, g, n)));
  });
  if (!work.childElementCount) work.append(shopEl("p", "", "ยังไม่มีสินค้าแปรรูปเกรด B ขึ้นไปในกระเป๋า"));
}
// Sale prices: processed goods use their recipe value; OTOP adds a packaging premium. Events apply.
function goodsPrice(id, g) {
  // OTOP: packaging premium plus a star bonus (A ★★★★ +0.1, S ★★★★★ +0.2) on top of the grade price.
  const i = +id[1], base = productPrice(i) * (id[0] === "o" ? otopPremium + ({ A: 0.1, S: 0.2 }[g] || 0) : 1);
  return unitPrice(base * eventMult(id[0] === "o" ? "otop" : id), g);
}
function processingMenu(msg = "") {
  const { paper, actions } = panelPage("แปรรูปและปุ๋ย", "goalView stationView"), rows = shopEl("div", "tradeRows");
  paper.append(shopEl("p", "hint", msg || "ซื้อและอัปเกรดเครื่องที่คอมในบ้าน เครื่องที่มีแล้วตั้งอยู่ในสวน เดินไปแตะได้เลย"));
  const own = (type) => !!s.stations[type];
  for (const type of Object.keys(stationTypes).sort((a, b) => own(b) - own(a))) {
    const st = s.stations[type], makes = type === "pack" ? "กล่อง OTOP" : type === "compost" ? "ปุ๋ยหมัก ปุ๋ยคอกหมัก" : processRecipes.filter((r) => r.at === type).map((r) => processedGoods[r.out].name).join(" ");
    const done = st ? stationDone(type) : 0;
    rows.append(st ? stationRow(stationArt(type, 40), stationTitle(type) + " ระดับ " + st.lv, (done ? "เสร็จแล้ว " + done + " • " : "") + "ใช้อยู่ " + st.jobs.length + "/" + stationSlots[st.lv] + " ช่อง • " + makes, done ? "ไปเก็บ" : "เปิด", "", () => stationMenu(type)) :
      stationRow(stationArt(type, 40), stationTitle(type), "ทำ" + makes, "ซื้อที่คอม", "ซื้อที่คอม"));
  }
  paper.append(rows);
  actions.append(pageButton((s.useFert ? "✓ " : "") + "ใส่ปุ๋ยหมักตอนหว่าน (มี " + countItem("bag", "fert") + ")", () => { s.useFert = !s.useFert; save(); processingMenu(); }));
}
function registerBrand() {
  if (s.brand) return;
  if (s.money < brandFee) return say("ลงทะเบียนตราสินค้า ฿" + brandFee);
  const name = (prompt("ชื่อตราสินค้าของฟาร์ม (ไม่เกิน 20 ตัวอักษร)", "บ้านนา") || "").trim().slice(0, 20);
  if (!name) return;
  s.money -= brandFee;
  s.brand = name;
  save();
  computerMenu();
  say("ลงทะเบียนตรา \"" + name + "\" แล้ว • บรรจุ OTOP ได้ที่ตู้บรรจุ");
}
// Fertilizer on sowing: called by farming.js; returns extra starting care.
function sowFertilizer() {
  if (!s.useFert || !countItem("bag", "fert")) return 0;
  removeItem("bag", "fert", 1);
  return 10 + newsPlus("compost");
}
extras.append(control("🏭 แปรรูป", () => processingMenu()));

// The house computer is the only place to buy, sell and upgrade.
// Its desktop lists shops, each run by a villager, plus the bank, farm status and saving.
let atComputer = false;
panel.addEventListener("close", () => { atComputer = false; });
function requireComputer() {
  if (atComputer) return true;
  say("ซื้อ ขาย และอัปเกรด ทำได้ที่คอมในบ้าน");
  return false;
}
s.kits.jar ??= 0;
s.kits.sprinklerUp ??= 0;
s.kits.sapling ??= [0, 0, 0];
s.loan ??= null;

// New items: fry and fish feed are bought, fish are caught from the pond.
const fryPrice = 20, fishFeedPrice = 10, fishPrice = 70;
const hubItemInfo = itemInfo;
itemInfo = function (id) {
  if (id === "fry") return { name: "ลูกปลานิล", icon: "🐠", stack: 30, kind: "ลูกปลา" };
  if (id === "fishfeed") return { name: "อาหารปลา", icon: "🟤", stack: 50, kind: "อาหารปลา" };
  if (id === "fish") return { name: "ปลานิล", icon: "🐟", stack: 30, kind: "ปลา" };
  return hubItemInfo(id);
};
const hubValidItem = validItemId;
validItemId = (id) => hubValidItem(id) || ["fry", "fishfeed", "fish"].includes(id);

// --- Desktop ---
const shops = [
  { id: "seeds", icon: "🌱", name: "ร้านเมล็ดพันธุ์ป้าแดง", who: "ป้าแดง", what: "ซื้อเมล็ดพันธุ์", open: () => seedShop() },
  { id: "market", icon: "📈", name: "ล้งรับซื้อเฮียชัย", who: "เฮียชัย", what: "ขายผลผลิต • ดูกราฟราคา", open: () => produceBoard() },
  { id: "animals", icon: "🐓", name: "ร้านสัตว์น้าเปี๊ยก", who: "น้าเปี๊ยก", what: "ซื้อสัตว์ อาหาร ลูกปลา • ขายไข่ นม ปลา", open: () => animalShop() },
  { id: "wild", icon: "🧺", name: "แผงของป่ายายมา", who: "ยายมา", what: "ขายของป่าและวัสดุ ราคาคงที่", open: () => wildStall() },
  { id: "coop", icon: "🎁", name: "สหกรณ์ OTOP ครูแอน", who: "ครูแอน", what: "ขายสินค้าแปรรูป OTOP และกล้วย", open: () => coopShop() },
  { id: "builder", icon: "🔨", name: "โรงช่างภูผา", who: "ช่างภูผา", what: "อัปเกรดอาคาร เครื่องมือ ที่ดิน และของใช้", open: () => builderShop() },
  { id: "bank", icon: "🏦", name: "ธนาคารหมู่บ้าน", who: "พี่ต้น", what: "กู้เงินและชำระหนี้", open: () => bankApp() },
  { id: "status", icon: "📊", name: "สถานะฟาร์ม", who: "", what: "5 ด้านของฟาร์มและทักษะเครื่องมือ", open: () => statusMenu() },
  { id: "save", icon: "💾", name: "บันทึกเกม", who: "", what: "บันทึก ส่งออก นำเข้า ตราสินค้า", open: () => { saveApp(); addBack(); } },
];
const greetings = {
  "ป้าแดง": ["เมล็ดใหม่มาวันนี้จ้ะ", "ปลูกตามฤดูนะลูก งามกว่า", "ซื้อห้าเมล็ดคุ้มกว่าจ้ะ"],
  "เฮียชัย": ["ดูกราฟก่อนขายนะ ราคาขึ้นลงทุกวัน", "ขายทีละมากราคาจะตกนะ", "ของเกรดดีให้ราคาดี"],
  "น้าเปี๊ยก": ["สัตว์ต้องกินทุกวันนะ", "ลูกปลาสามตัวพอดีบ่อ", "ไข่สดเกรดดีขายได้ราคา"],
  "ยายมา": ["ยายรับทุกวัน ราคาไม่ขึ้นไม่ลง", "เห็ดป่าวันนี้งามไหมหลาน", "ไม้ ฟืน หิน ยายรับหมด"],
  "ครูแอน": ["สินค้า OTOP ติดดาวขายดีมาก", "ทำของดีมีเกรด สหกรณ์รับซื้อ"],
  "ช่างภูผา": ["งานไหนก็ทำได้ ขอวัสดุครบ", "ต่อเติมแล้วฟาร์มจะสบายขึ้น"],
  "พี่ต้น": ["กู้ได้ตามฐานะฟาร์ม คืนก่อนกำหนดได้ทุกเมื่อ", "ดอกเบี้ยคิดรายวันนะครับ"],
};
const greet = (who) => (who ? who + ": \"" + greetings[who][s.day % greetings[who].length] + "\"" : "");
let saveApp = computerMenu; // replaced in saveslots.js
computerMenu = function () {
  atComputer = true;
  keys = {}; queue = []; panel.replaceChildren();
  const head = document.createElement("div");
  head.className = "deskHead";
  head.innerHTML = "<b>🖥 คอมพิวเตอร์ของปู่</b><span></span>";
  head.querySelector("span").textContent = "฿" + s.money + (s.loan ? " • หนี้ ฿" + loanBalance() : "") + " • วันที่ " + s.day;
  head.append(control("ปิด ×", () => panel.close()));
  const grid = document.createElement("div");
  grid.className = "deskGrid";
  for (const shop of shops) {
    const b = document.createElement("button");
    b.className = "deskApp";
    b.innerHTML = '<span class="deskIcon"></span><b></b><small></small>';
    if (shop.who) b.querySelector(".deskIcon").append(npcFace(shop.who, 48));
    else b.querySelector(".deskIcon").textContent = shop.icon;
    b.querySelector("b").textContent = shop.name;
    b.querySelector("small").textContent = shop.what;
    b.onclick = () => { atComputer = true; shop.open(); };
    grid.append(b);
  }
  panel.append(head, grid);
  if (!panel.open) panel.showModal();
  atComputer = true;
};
function addBack() {
  const b = control("🖥 กลับหน้าจอคอม", () => computerMenu());
  b.className = "deskBack";
  panel.append(b);
}
// Opens a shop page: title, the villager's greeting or a message, then rows, then back.
function shopPage(id, msg = "") {
  const shop = shops.find((x) => x.id === id);
  atComputer = true;
  farmDialog(shop.icon + " " + shop.name + " • ฿" + s.money, msg || greet(shop.who) || shop.what);
}
function shopDone() {
  addBack();
  atComputer = true;
}

// Seeds, produce, wild food and the co-op are one page in shop.js.

// Na Piak's animal shop is in animalstore.js.
let animalShop;
// The builder (every upgrade) is in builderview.js.

// --- Bank ---
const loanDailyRate = 0.002, loanLateRate = 0.004, loanDays = 60;
// Today's daily rate; newspaper news can double it or make it free.
const loanRate = (late = loanLate()) => (late ? loanLateRate : loanDailyRate) * newsMul("interest") * (typeof storyDone === "function" && storyDone("table") ? 0.5 : 1);
// Credit grows with the farm's status and land, up to ฿20,000.
function loanLimit() {
  return Math.round(newsMul("loanLimit") * Math.min(20000, 2000 + 100 * farmPct() + 200 * (Object.keys(s.land).length - 1)));
}
const loanBalance = () => (s.loan ? Math.ceil(s.loan.principal + s.loan.interest) : 0);
const loanLate = () => !!s.loan && s.day > s.loan.due;
// Each morning: interest accrues; when overdue, a third of the cash goes to the debt.
function loanMorning() {
  if (!s.loan) return "";
  s.loan.interest += s.loan.principal * loanRate();
  if (!loanLate()) return s.day === s.loan.due ? " • ครบกำหนดชำระหนี้วันนี้" : "";
  const take = Math.min(loanBalance(), Math.floor(s.money / 3));
  if (take > 0) repayLoan(take);
  return " • เลยกำหนดชำระ ธนาคารหักเงินสด ฿" + take;
}
function repayLoan(amount) {
  amount = Math.min(amount, loanBalance(), s.money);
  if (amount <= 0) return 0;
  s.money -= amount;
  const toInterest = Math.min(amount, s.loan.interest);
  s.loan.interest -= toInterest;
  s.loan.principal -= amount - toInterest;
  if (s.loan.principal + s.loan.interest < 0.5) s.loan = null;
  return amount;
}
function bankApp(msg = "") {
  shopPage("bank", msg);
  const limit = loanLimit();
  if (s.loan) {
    farmRow("ยอดหนี้ ฿" + loanBalance() + " (เงินต้น ฿" + Math.ceil(s.loan.principal) + " ดอกเบี้ย ฿" + Math.ceil(s.loan.interest) + ")" +
      " • ดอกเบี้ยวันละ " + (loanRate() * 100).toFixed(1) + "% • " +
      (loanLate() ? "เลยกำหนด " + (s.day - s.loan.due) + " วัน ธนาคารหักเงินสด 1/3 ทุกเช้า" : "ครบกำหนดวันที่ " + s.loan.due + " (อีก " + (s.loan.due - s.day) + " วัน)"));
    for (const n of [500, 1000, 5000]) if (n < loanBalance()) choice("ชำระ ฿" + n, () => { if (!requireComputer()) return; const p = repayLoan(n); save(); bankApp(p ? "ชำระแล้ว ฿" + p : "เงินไม่พอ"); }).disabled = s.money < n;
    choice("ชำระทั้งหมด ฿" + loanBalance(), () => { if (!requireComputer()) return; const p = repayLoan(loanBalance()); save(); bankApp(s.loan ? "ชำระแล้ว ฿" + p + " ยังเหลือ ฿" + loanBalance() : "ปิดหนี้แล้ว ขอบคุณครับ"); }).disabled = s.money < 1;
  } else {
    farmRow("วงเงินกู้ของฟาร์ม ฿" + limit + " (คิดจากสถานะฟาร์ม " + farmPct() + "% และที่ดิน " + Object.keys(s.land).length + " แปลง)");
    farmRow("ดอกเบี้ยวันละ " + (loanRate(false) * 100).toFixed(1) + "%" + (newsMul("interest") === 1 ? " (ประมาณเดือนละ 6%)" : " (ตามข่าว 📰)") + " • คืนภายใน " + loanDays + " วัน คืนก่อนได้ไม่มีค่าปรับ • เลยกำหนดดอกเบี้ยเป็น 2 เท่า และหักเงินสด 1/3 ทุกเช้าจนกว่าจะหมด");
    for (const n of [1000, 3000, 5000, limit]) if (n <= limit) choice("กู้ ฿" + n, () => {
      if (!requireComputer() || s.loan) return;
      s.loan = { principal: n, interest: 0, taken: s.day, due: s.day + loanDays };
      s.money += n; save(); bankApp("อนุมัติ ฿" + n + " • ครบกำหนดวันที่ " + s.loan.due);
    });
  }
  shopDone();
}

// --- Gates on the old ways in ---
const plainPetShop = petShop;
petShop = function (note) { if (requireComputer()) { plainPetShop(note); } };
const plainBuyAnimal = buyAnimal;
buyAnimal = function (i) { return requireComputer() ? plainBuyAnimal(i) : undefined; };
const plainBuy = buy;
buy = function (x, y) { return requireComputer() ? plainBuy(x, y) : undefined; };

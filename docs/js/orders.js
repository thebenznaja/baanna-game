// Villager orders: up to three requests on the computer at once. Each asks for an item, an amount
// and a lowest grade by a due day, and pays well above the market. Delivering raises friendship
// with that villager, and friendship raises what they pay. Missing the date costs a little friendship.
// The first 30 days bring starter orders for cheap in-season crops at double pay, so a new farm
// has a steady income while it learns the market.
s.orders ??= { list: [], made: 0, done: 0 };
s.rel ??= {};
// The builder was called ช่างชิด before design 9.10.
if ("ช่างชิด" in s.rel) { s.rel["ช่างภูผา"] = Math.max(s.rel["ช่างภูผา"] || 0, s.rel["ช่างชิด"]); delete s.rel["ช่างชิด"]; }
for (const o of s.orders.list) if (o.who === "ช่างชิด") o.who = "ช่างภูผา";
const orderMax = 3, starterDays = 30;
const orderWho = {
  crop: "เฮียชัย", herb: "ป้าแดง", animal: "น้าเปี๊ยก", wild: "ยายมา", goods: "ครูแอน", wood: "ช่างภูผา",
};
const relBonus = (who) => Math.min(0.25, Math.floor((s.rel[who] || 0) / 4) / 100);
const relHearts = (who) => "♥ " + Math.floor((s.rel[who] || 0) / 10) + "/10";
const gradeAtLeast = (g, min) => grades.indexOf(g) >= grades.indexOf(min);
function orderBase(id) {
  if (/^[po]\d$/.test(id)) return productPrice(+id[1]) * (id[0] === "o" ? otopPremium : 1);
  if (id === "fish") return fishPrice;
  return itemBase(id);
}
// What the farm can make now, so every order is possible.
function orderChoices(day) {
  const out = [], starter = day <= starterDays;
  crops.forEach((c, i) => {
    if (!inSeason(i, day)) return;
    if (starter && (c[1] > 15 || c[3] > 12)) return;
    out.push({ id: "c" + i, who: herbCrops.includes(i) ? "herb" : "crop", grow: c[3] });
  });
  if (starter) return out;
  if (residents(0).some((p) => p.sex === "f")) out.push({ id: "egg", who: "animal" });
  if (residents(2).length) out.push({ id: "milk", who: "animal" });
  if (Object.values(s.tiles).some((t) => t.kind === "pond")) out.push({ id: "fish", who: "animal" });
  for (const id of ["f0", "f1", "f2", "f3", "banana"]) out.push({ id, who: "wild" });
  for (const id of ["m0", "m2", "m5"]) out.push({ id, who: "wood" });
  for (const r of processRecipes) if (s.stations?.[r.at]) out.push({ id: "p" + r.out, who: "goods", grow: r.days + 2 });
  if (s.brand && s.stations?.packer) for (const r of processRecipes) if (s.stations?.[r.at]) out.push({ id: "o" + r.out, who: "goods", grow: r.days + 4 });
  return out;
}
function makeOrder(day = s.day) {
  const rnd = wildRandom(day * 48271 + s.orders.made * 69621 + 11);
  const taken = new Set(s.orders.list.map((o) => o.id));
  const pool = orderChoices(day).filter((c) => !taken.has(c.id));
  if (!pool.length) return null;
  const c = pool[Math.floor(rnd() * pool.length)], starter = day <= starterDays;
  const base = Math.max(1, orderBase(c.id));
  const r = rnd();
  const g = starter ? "C" : r < 0.35 ? "C" : r < 0.75 ? "B" : r < 0.95 ? "A" : "S";
  // Aim each order at roughly ฿150-600 of market value.
  const goal = starter ? 120 + rnd() * 120 : 150 + rnd() * 450;
  const n = Math.max(2, Math.min(40, Math.round(goal / base)));
  const due = day + (c.grow || 0) + 4 + Math.floor(rnd() * 7);
  const who = orderWho[c.who];
  const pay = Math.round(base * n * gradeMult[g] * (1.6 + rnd() * 0.4) * (starter ? 2 : 1) * (1 + relBonus(who)) * (typeof storyDone === "function" && storyDone("guest") ? 1.1 : 1) * (typeof storyDone === "function" && storyDone("fathersorange") ? 1.05 : 1));
  s.orders.made++;
  const o = { id: c.id, who, g, n, due, pay, from: day };
  s.orders.list.push(o);
  return o;
}
// Units at or above the grade, in the bag and the store.
const orderHave = (o) => ["bag", "store"].reduce((t, w) => t + grades.filter((g) => gradeAtLeast(g, o.g)).reduce((n, g) => n + countItem(w, o.id, g), 0), 0);
function takeForOrder(o) {
  let left = o.n;
  for (const g of grades) {
    if (!gradeAtLeast(g, o.g)) continue;
    for (const w of ["bag", "store"]) {
      const list = slotsOf(w);
      for (let i = list.length - 1; i >= 0 && left; i--) {
        const u = list[i];
        if (u.id !== o.id || u.g !== g) continue;
        const take = Math.min(left, u.n);
        u.n -= take; left -= take;
        if (!u.n) list.splice(i, 1);
      }
    }
  }
}
function deliverOrder(o) {
  if (orderHave(o) < o.n || !s.orders.list.includes(o)) return false;
  takeForOrder(o);
  s.money += o.pay;
  s.rel[o.who] = Math.min(100, (s.rel[o.who] || 0) + 5);
  s.orders.list.splice(s.orders.list.indexOf(o), 1);
  s.orders.done++;
  addFarmXp(o.id[0] === "c" ? cropField(+o.id.slice(1)) : o.id === "fish" ? "fish" : ["egg", "milk"].includes(o.id) ? "animal" : "garden", 2);
  save();
  return true;
}
function ordersMorning() {
  let text = "";
  const late = s.orders.list.filter((o) => s.day > o.due);
  for (const o of late) {
    s.rel[o.who] = Math.max(0, (s.rel[o.who] || 0) - 3);
    text += " • 📋 ใบสั่งของ" + o.who + " หมดเวลา";
  }
  s.orders.list = s.orders.list.filter((o) => s.day <= o.due);
  if (s.orders.list.length < orderMax) {
    const o = makeOrder();
    if (o) text += " • 📋 " + o.who + "สั่ง" + itemInfo(o.id).name + " ×" + o.n + " (ดูที่คอม)";
  }
  return text;
}
const plainOrderMorning = morningMarket;
morningMarket = function () {
  return plainOrderMorning() + ordersMorning();
};
// A new farm starts with its first starter order.
if (!s.orders.made) makeOrder();

function ordersApp(msg = "") {
  atComputer = true;
  farmDialog("📋 ใบสั่งของจากชาวบ้าน • ฿" + s.money, msg || "ส่งของครบตามเกรดก่อนหมดเวลา ได้เงินมากกว่าขายตลาด และสนิทกับคนสั่งมากขึ้น (ยิ่งสนิท ยิ่งให้ราคาดี สูงสุด +25%) • ส่งได้ทั้งจากกระเป๋าและคลัง");
  if (!s.orders.list.length) farmRow("ยังไม่มีใบสั่ง • ใบสั่งใหม่มาทุกเช้า");
  for (const o of s.orders.list) {
    const have = orderHave(o), left = o.due - s.day;
    const name = itemInfo(o.id).name;
    farmRow(itemInfo(o.id).icon + " " + o.who + " " + relHearts(o.who) + " • " + name + " ×" + o.n + " เกรด " + o.g + (o.g === "S" ? "" : " ขึ้นไป") +
      " • มี " + have + " • " + (left ? "เหลือ " + left + " วัน" : "วันสุดท้าย") + " • ได้ ฿" + o.pay + (o.from <= starterDays ? " (ราคาพิเศษช่วงแรก)" : ""), [
      ["ส่งของ", () => {
        if (!requireComputer()) return;
        ordersApp(deliverOrder(o) ? "ส่ง" + name + "ให้" + o.who + "แล้ว ได้ ฿" + o.pay + " • สนิทขึ้น " + relHearts(o.who) : "ยังมี" + name + "เกรด " + o.g + " ขึ้นไปไม่พอ");
      }],
      ["ไม่รับ", () => {
        s.orders.list.splice(s.orders.list.indexOf(o), 1);
        s.rel[o.who] = Math.max(0, (s.rel[o.who] || 0) - 1);
        save(); ordersApp("ปฏิเสธใบสั่งของ" + o.who + " • ใบใหม่มาพรุ่งนี้");
      }],
    ]);
    const row = panel.lastElementChild;
    const send = [...row.querySelectorAll("button")].find((b) => b.textContent === "ส่งของ");
    if (send) send.disabled = have < o.n;
  }
  const friends = Object.entries(s.rel).filter(([, v]) => v > 0);
  if (friends.length) farmRow("ความสนิท • " + friends.map(([w, v]) => w + " " + relHearts(w) + " (" + v + ")").join(" • "));
  shopDone();
}
shops.splice(shops.findIndex((x) => x.id === "status"), 0,
  { id: "orders", icon: "📋", name: "ใบสั่งของจากชาวบ้าน", who: "", what: "ส่งของตามสั่ง ได้เงินพิเศษ", open: () => ordersApp() });

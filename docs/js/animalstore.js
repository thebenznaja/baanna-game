// Na Piak's animal shop in the look of the farm shop (design 9.3): young animals, feed and medicine, selling animals.
// Eggs, milk and fish are sold on the farm shop's own page.
const storeTabs = ["ซื้อสัตว์", "อาหารและยา", "ขายสัตว์", "ขายไข่ นม ปลา"];
const store = { tab: 0, key: "", qty: 1, sex: "f" };
const feedPrice = (i) => Math.max(1, Math.round(fees[i] * newsMul("feed")));
const raises = { 0: "ตัวเมียออกไข่วันละ 1 ฟอง", 1: "แรงงานคู่ทุ่ง ขายได้ราคาดีเมื่อโต", 2: "ตัวเมียให้นมวันละ 1 หน่วย", 3: "เพื่อนเฝ้าสวน", 4: "เพื่อนขี้อ้อน", 6: "เลี้ยงโตไว้ขาย" };
function petFace(i, stage, size) {
  const cell = petCell[i], el = shopEl("span", "petArt");
  el.style.cssText = "width:" + size + "px;height:" + size + "px;background-image:url(" + petSheets[stage] + ");background-position:" + (cell % 3) * 50 + "% " + (cell > 2 ? 100 : 0) + "%";
  return el;
}
function storeItems() {
  if (store.tab === 0) return penKinds.map((i) => "a" + i);
  if (store.tab === 1) return [...fees.map((_, i) => "feed" + i), ...medicines.map((m) => m.id), "fry", "fishfeed", ...(sickPets().some((p) => !p.sick.cure) ? ["call"] : [])];
  return penKinds.flatMap((i) => residents(i)).map((p) => "p" + s.pets.indexOf(p));
}
// Things sold by number: name, picture, price, how many are owned, room left.
function storeGoods(key) {
  if (key === "call") return { name: "น้าเปี๊ยกมารักษาถึงฟาร์ม", art: "vet", icon: "🩺", price: houseCall * sickPets().filter((p) => !p.sick.cure).length, have: "", room: 1, what: "ให้ยาสัตว์ป่วยทุกตัว หายพรุ่งนี้ • ไม่ต้องมียาเอง" };
  if (key.startsWith("feed")) { const i = +key.slice(4); return { name: feedNames[i], art: "feed" + i, icon: ["🌾", "🌿", "🦴", "🐟", "🥬"][i] || "🥣", price: feedPrice(i), have: s.food[i] + " มื้อ", room: 999, what: "1 มื้อต่อตัวต่อวัน", unit: "มื้อ" }; }
  const m = medicineOf(key), info = itemInfo(key);
  return { name: info.name, icon: info.icon, id: key, price: m ? m.price : key === "fry" ? fryPrice : fishFeedPrice, have: countItem("bag", key) + " ชิ้น", room: spaceFor("bag", key),
    what: m ? m.what : key === "fry" ? "ปล่อยบ่อละ 3 ตัว" : "ให้ปลาในบ่อวันละครั้ง", unit: "ชิ้น" };
}
animalShop = function (note = "", tab = store.tab, key = store.key) {
  if (tab === 3) return openShop(1, note, { filter: "animal" });
  if (tab !== store.tab || key !== store.key) store.qty = 1;
  Object.assign(store, { tab, key });
  atComputer = true;
  keys = {}; queue = [];
  const items = storeItems();
  if (!items.includes(store.key)) { store.key = items[0] || ""; store.qty = 1; }
  const old = panel.querySelector(".animalStore .shopList"), at = old && old.dataset.tab === String(tab) ? old.scrollTop : 0;
  panel.replaceChildren();
  const view = shopEl("div", "jadeView farmShop animalStore"), head = shopEl("div", "shopHead"), names = shopEl("div"), wallet = shopEl("div", "wallet"), nav = shopEl("nav");
  names.append(shopEl("strong", "", "ร้านสัตว์น้าเปี๊ยก"), shopEl("small", "", greet("น้าเปี๊ยก")));
  wallet.append(shopEl("span", "coin", "฿"), shopEl("span", "", s.money.toLocaleString("en-US")));
  head.append(names, wallet, closeButton());
  storeTabs.forEach((label, i) => { const b = control(label, () => animalShop("", i, "")); b.setAttribute("aria-pressed", String(i === tab)); nav.append(b); });
  const floor = shopEl("div", "shopFloor"), left = shopEl("div"), caption = shopEl("div", "shopCaption"), list = shopEl("div", "shopList");
  list.dataset.tab = tab;
  const ill = sickPets().length;
  caption.append(shopEl("span", "", items.length + (tab === 1 ? " รายการ" : tab ? " ตัว" : " ชนิด")), shopEl("span", ill ? "warn" : "", ill ? "🤒 ป่วยอยู่ " + ill + " ตัว" : ["ราคาต่อตัว", "ราคาต่อชิ้น", "ราคาวันนี้"][tab]));
  for (const k of items) list.append(storeCard(k));
  if (!items.length) list.append(shopEl("p", "shopNone", "ยังไม่มีสัตว์ในฟาร์ม"));
  left.append(caption, list);
  const bill = shopEl("aside", "shopBill");
  if (store.key) [buyBill, goodsBill, sellBill][tab](bill, store.key); else bill.append(shopEl("p", "shopNone", "ซื้อสัตว์ตัวแรกได้ที่แท็บซื้อสัตว์"));
  floor.append(left, bill);
  const foot = shopEl("div", "shopFoot"), status = shopEl("span", "shopNote", note);
  status.setAttribute("role", "status");
  foot.append(status, control("🖥 กลับหน้าจอคอม", () => computerMenu()));
  view.append(head, shopEl("div", "awning"), nav, floor, foot);
  panel.append(view);
  if (!panel.open) panel.showModal();
  if (at) list.scrollTop = at; else list.querySelector(".chosen")?.scrollIntoView({ block: "nearest" });
};
function storeCard(key) {
  const b = control("", () => animalShop("", store.tab, key));
  b.className = "shopCard" + (key === store.key ? " chosen" : ""); b.dataset.key = key; b.setAttribute("aria-pressed", String(key === store.key));
  if (store.tab === 0) {
    const i = +key.slice(1), n = residents(i).length, max = capacity(i);
    b.append(petFace(i, 0, 50), shopEl("span", "cardName", "ลูก" + kinds[i]), shopEl("small", "cardCount", n + "/" + max), shopEl("b", "", n >= max ? "คอกเต็ม" : baht(costs[i])));
    if (n >= max) b.classList.add("off");
  } else if (store.tab === 1) {
    const it = storeGoods(key);
    b.append(it.id ? itemArt(it.id, 50) : it.art ? extraArt(it.art, 50) : emojiArt(it.icon)(50), shopEl("span", "cardName", it.name), shopEl("b", "", baht(it.price)));
    const wanted = sickPets().some((p) => !p.sick.cure && illnesses[p.sick.k].med === key);
    if (wanted) b.append(shopEl("small", "cardCount", "ต้องใช้"));
  } else {
    const p = s.pets[+key.slice(1)], i = kindOf(p);
    b.append(petFace(i, age(p, i), 50), shopEl("span", "cardName", p.name + " " + sexIcon[p.sex]), shopEl("b", "", baht(animalPrice(p, i))));
    if (p.sick || p.preg) b.append(shopEl("small", "cardCount", p.sick ? illnesses[p.sick.k].icon : "🤰"));
  }
  return b;
}
function billHead(bill, art, name, small) {
  const title = shopEl("div", "billTitle"), words = shopEl("div");
  words.append(shopEl("h3", "", name), shopEl("small", "", small));
  title.append(art, words); bill.append(title);
}
function buyBill(bill, key) {
  const i = +key.slice(1), herd = residents(i), males = herd.filter((p) => p.sex === "m").length, full = herd.length >= capacity(i), info = shopEl("div", "billInfo"), pick = shopEl("div", "billQty sexPick");
  billHead(bill, petFace(i, 0, 72), "ลูก" + kinds[i], raises[i]);
  info.append(shopRow("ในคอก", herd.length + " / " + capacity(i) + " (♂" + males + " ♀" + (herd.length - males) + ")", full ? "warn" : "good"), shopRow("อาหาร", feedNames[foodId(i)]),
    shopRow("มีลูกได้เมื่อ", "มีทั้ง ♂ และ ♀"));
  for (const [sex, label] of [["f", "♀ ตัวเมีย"], ["m", "♂ ตัวผู้"]]) { const b = control(label, () => { store.sex = sex; animalShop(); }); b.setAttribute("aria-pressed", String(store.sex === sex)); pick.append(b); }
  const go = control("ซื้อ" + (store.sex === "f" ? "ตัวเมีย" : "ตัวผู้") + "　" + baht(costs[i]), () => {
    if (!requireComputer()) return;
    const p = buyAnimal(i, store.sex);
    if (!p) return animalShop("ซื้อไม่ได้");
    logTrade("ซื้อ ลูก" + kinds[i], 1, -costs[i]); save();
    animalShop("ได้ลูก" + kinds[i] + sexIcon[p.sex] + " ชื่อ " + p.name + " แล้ว • รออยู่ที่" + positions[i][3]);
  }), totals = shopEl("div", "billTotal");
  go.className = "primary"; go.disabled = full || s.money < costs[i];
  totals.append(shopRow("เงินหลังรายการ", full ? "คอกเต็ม ขยายที่ช่างภูผา" : s.money < costs[i] ? "เงินไม่พอ" : baht(s.money - costs[i]), go.disabled ? "warn" : "good"));
  bill.append(info, pick, totals, go);
}
function goodsBill(bill, key) {
  const it = storeGoods(key), info = shopEl("div", "billInfo"), limit = key === "call" ? (s.money >= it.price ? 1 : 0) : Math.min(it.room, Math.floor(s.money / it.price));
  billHead(bill, it.id ? itemArt(it.id, 72) : it.art ? extraArt(it.art, 72) : emojiArt(it.icon)(72), it.name, it.what);
  if (it.have) info.append(shopRow("มีอยู่", it.have));
  const need = sickPets().filter((p) => !p.sick.cure && illnesses[p.sick.k].med === key);
  if (need.length) info.append(shopRow("สัตว์ที่ต้องใช้", need.map((p) => p.name).join(" "), "warn"));
  if (key.startsWith("feed")) { const i = +key.slice(4), eaters = s.pets.filter((p) => p && foodId(kindOf(p)) === i).length; info.append(shopRow("กินวันละ", eaters + " มื้อ", eaters > s.food[i] ? "warn" : "good")); }
  const totals = shopEl("div", "billTotal"), go = control("", () => buyGoods(key)), set = (n) => { store.qty = Math.max(1, Math.min(limit || 1, n)); paint(); }, count = shopEl("strong", "storeCount");
  go.className = "primary";
  const paint = () => {
    const total = it.price * store.qty; count.textContent = store.qty;
    totals.replaceChildren(shopRow("ต้องจ่าย", baht(total)), shopRow("เงินหลังรายการ", limit ? baht(s.money - total) : s.money < it.price ? "เงินไม่พอ" : "กระเป๋าเต็ม", limit ? "good" : "warn"));
    go.textContent = (key === "call" ? "เรียกน้าเปี๊ยก" : "ซื้อ") + "　" + baht(total); go.disabled = !limit;
  };
  bill.append(info);
  if (key !== "call") {
    const qty = shopEl("div", "billQty"), less = control("−", () => set(store.qty - 1)), more = control("+", () => set(store.qty + 1));
    less.setAttribute("aria-label", "ลดจำนวน"); more.setAttribute("aria-label", "เพิ่มจำนวน");
    qty.append(less, count, more, control("+5", () => set(store.qty + (store.qty === 1 ? 4 : 5))), control("สูงสุด", () => set(Math.min(limit, 50))));
    bill.append(qty);
  }
  set(store.qty); bill.append(totals, go);
}
function buyGoods(key) {
  const it = storeGoods(key), n = key === "call" ? 1 : store.qty, total = it.price * n;
  if (!requireComputer() || s.money < total || n > it.room) return animalShop("ซื้อไม่ได้");
  s.money -= total;
  if (key === "call") for (const p of sickPets()) p.sick.cure ||= s.day;
  else if (key.startsWith("feed")) s.food[+key.slice(4)] += n;
  else addItem("bag", key, n);
  logTrade((key === "call" ? "" : "ซื้อ ") + it.name, n, -total); save();
  store.qty = 1;
  animalShop(key === "call" ? "น้าเปี๊ยกให้ยาครบทุกตัวแล้ว • พรุ่งนี้หาย" : "ซื้อ" + it.name + " ×" + n + " แล้ว");
}
function sellBill(bill, key) {
  const p = s.pets[+key.slice(1)], i = kindOf(p), info = shopEl("div", "billInfo"), price = animalPrice(p, i), totals = shopEl("div", "billTotal");
  billHead(bill, petFace(i, age(p, i), 72), p.name + " " + sexIcon[p.sex], kinds[i] + " · " + stages[age(p, i)]);
  info.append(shopRow("ความผูกพัน", "♥ " + Math.round(p.love)), shopRow("สุขภาพ", p.sick ? "ป่วยเป็น" + illnesses[p.sick.k].name + " ราคาครึ่งเดียว" : "แข็งแรง", p.sick ? "warn" : "good"));
  if (p.preg) info.append(shopRow("ตั้งท้อง", "ราคา +20%", "good"));
  info.append(shopEl("small", "", "วัยโตเต็มที่ได้ราคาสูงสุด • ยิ่งผูกพันยิ่งแพง"));
  const go = control("ขาย　" + baht(price), () => {
    const no = control("ยกเลิก", () => shopConfirm.close()), yes = control("ยืนยันขาย", () => {
      if (!shopConfirm.open || !requireComputer()) return;
      shopConfirm.close();
      const got = sellAnimal(p);
      if (got) logTrade("ขาย " + kinds[i] + " " + p.name, 1, got);
      save();
      animalShop(got ? "ขาย " + p.name + " ได้ " + baht(got) : "ขายไม่ได้ • วางสัตว์ที่อุ้มอยู่ก่อน", 2, "");
    }), buttons = shopEl("div", "billButtons");
    yes.className = "primary"; no.className = "outline"; buttons.append(no, yes);
    shopConfirm.replaceChildren(shopEl("h3", "", "ขาย " + p.name + "?"), shopEl("p", "", "ขายแล้วเอาคืนไม่ได้"), shopRow("ยอดรับ", baht(price)), buttons);
    shopConfirm.showModal();
  });
  go.className = "primary";
  totals.append(shopRow("เงินหลังรายการ", baht(s.money + price), "good"));
  bill.append(info, totals, go);
}
Object.assign(shops.find((x) => x.id === "animals"), { what: "ซื้อขายสัตว์ อาหาร ยา • ขายไข่ นม ปลา", open: () => animalShop("", 0, "") });

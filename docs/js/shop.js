// The farm shop (design 9.3): buy seeds, sell goods, market prices and past trades on one page.
// It is opened from the house computer. Each kind of goods is still bought by its own villager at that villager's price.
s.trades ??= [];
const tradeLogSize = 60;
const shopTabs = ["ซื้อเมล็ด", "ขายของ", "ราคาตลาด", "รายการ"];
const buyers = {
  market: { filter: "crop", label: "พืชผล" },
  animals: { filter: "animal", label: "ไข่ นม ปลา" },
  wild: { filter: "wild", label: "ของป่าและวัสดุ" },
  coop: { filter: "goods", label: "แปรรูป OTOP และกล้วย" },
};
// key: chosen seed or crop id ("c3", "fz1"), or "id|grade" when selling.
const shop = { tab: 0, key: "", qty: 1, filter: "", query: "" };
const baht = (n) => "฿" + Math.round(n).toLocaleString("en-US");
const seedCost = (i) => Math.max(1, Math.round(crops[i][1] * newsMul("seeds")));
const fertCost = (f) => Math.round(f.price * (f.id === "fz3" ? 1 : newsMul("fert")));

// Who buys an item and what one unit of grade g fetches today. Null when nobody buys it.
function buyerOf(id) {
  if (/^c\d+$/.test(id)) return { shop: "market", unit: (g) => unitPrice(priceToday(+id.slice(1)), g), base: priceToday(+id.slice(1)) };
  const animal = { egg: 30, milk: 75, fish: fishPrice }[id];
  if (animal) return { shop: "animals", unit: (g) => unitPrice(animal * eventMult(id), g), base: animal * eventMult(id) };
  if (id in floorPrices) return { shop: "wild", unit: (g) => unitPrice(floorPrices[id], g), base: floorPrices[id] };
  if (/^[po]\d$/.test(id)) return { shop: "coop", unit: (g) => goodsPrice(id, g), base: goodsPrice(id, "C") };
  if (id === "banana") { const each = Math.round(bananaPrice * eventMult("banana")); return { shop: "coop", unit: () => each, base: each, flat: true }; }
  return null;
}
// What n units fetch. Each crop sold lowers the price of the next one, so crops are priced one by one.
function saleTotal(id, g, n) {
  if (!/^c\d+$/.test(id)) return buyerOf(id).unit(g) * n;
  const i = +id.slice(1), before = s.supply[i];
  let total = 0;
  for (let k = 0; k < n; k++) { total += unitPrice(priceToday(i), g); s.supply[i] = (s.supply[i] || 0) + 1; }
  if (before === undefined) delete s.supply[i]; else s.supply[i] = before;
  return total;
}
function sellUnits(id, g, n) {
  n = Math.min(n, countItem("bag", id, g));
  if (/^c\d+$/.test(id)) return sellCropFrom("bag", +id.slice(1), g, n);
  const total = saleTotal(id, g, n);
  removeGrade("bag", id, g, n);
  s.money += total;
  return total;
}
function logTrade(name, n, total) {
  s.trades.push({ d: s.day, name, n, t: total, m: s.money });
  s.trades = s.trades.slice(-tradeLogSize);
}

// --- What each tab lists ---
function sellable() {
  const seen = new Set();
  for (const u of slotsOf("bag")) if (buyerOf(u.id)) seen.add(u.id + "|" + u.g);
  const worth = (key) => { const [id, g] = key.split("|"); return buyerOf(id).unit(g) * countItem("bag", id, g); };
  return [...seen].sort((a, b) => worth(b) - worth(a));
}
function shopFilters() {
  const bySeason = seasons.map((name, i) => ["s" + i, "เฉพาะฤดู" + name]);
  if (shop.tab === 1) return [["", "ทุกหมวด"], ...Object.values(buyers).map((b) => [b.filter, b.label])];
  if (shop.tab === 2) return [["", "ทุกฤดูปลูก"], ["now", "ในฤดูตอนนี้"], ["have", "ที่มีในกระเป๋า"], ...bySeason];
  return [["", "เมล็ดและปุ๋ย"], ["now", "ปลูกได้ตอนนี้"], ["fert", "ปุ๋ย"], ...bySeason];
}
function shopItems() {
  const f = shop.filter, named = (id) => itemInfo(id).name.includes(shop.query.trim());
  if (shop.tab === 1) return sellable().filter((key) => {
    const id = key.split("|")[0];
    return named(id) && (!f || buyers[buyerOf(id).shop].filter === f);
  });
  const fits = (i) => !f || (f === "now" ? inSeason(i) : f === "have" ? countItem("bag", "c" + i) > 0 : f === "s" + crops[i][4]);
  const list = crops.map((_, i) => i).filter((i) => named("c" + i) && fits(i));
  if (shop.tab === 2) return list.sort((a, b) => priceToday(b) / crops[b][2] - priceToday(a) / crops[a][2]).map((i) => "c" + i);
  list.sort((a, b) => inSeason(b) - inSeason(a) || crops[a][1] - crops[b][1]);
  return [...list.map((i) => "c" + i), ...(!f || f === "fert" ? fertilizers.filter((x) => x.price).map((x) => x.id).filter(named) : [])];
}
// Everything the bill needs about the chosen thing: price of one, how many are possible and the total.
function shopDeal() {
  if (shop.tab === 1) {
    const [id, g] = shop.key.split("|"), limit = countItem("bag", id, g);
    return { sale: true, id, g, limit, unit: buyerOf(id).unit(g), total: saleTotal(id, g, Math.min(shop.qty, limit)), name: itemInfo(id).name + (buyerOf(id).flat ? "" : " เกรด " + g) };
  }
  const id = shop.key, fert = fertById(id), unit = fert ? fertCost(fert) : seedCost(+id.slice(1));
  const limit = Math.min(999, Math.floor(s.money / unit), fert ? spaceFor("bag", id) : Infinity);
  return { sale: false, id, fert, limit, unit, total: unit * shop.qty, name: (fert ? "" : "เมล็ด") + itemInfo(id).name };
}

// --- Drawing ---
function shopEl(tag, cls = "", text = "") {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== "") el.textContent = text;
  return el;
}
function itemArt(id, size) {
  const art = itemSprite(id);
  if (art) return cellSpan(art[0], art[1], size, "sprite shopArt");
  const el = shopEl("span", "shopArt emoji", itemInfo(id).icon);
  el.style.width = el.style.height = size + "px";
  el.style.fontSize = Math.round(size * 0.68) + "px";
  return el;
}
function shopRow(label, value, cls = "") {
  const row = shopEl("div", "shopRow " + cls);
  row.append(shopEl("span", "", label), shopEl("b", "", value));
  return row;
}
// Today's price against the normal price, in words.
function boardLevel(i) {
  const r = priceToday(i) / crops[i][2];
  return r >= 1.12 ? ["good", "ราคาดี"] : r <= 0.88 ? ["low", "ราคาต่ำ"] : ["", "ปกติ"];
}
function changeText(i) {
  const ch = priceChange(i);
  return (ch > 0.004 ? "▲" : ch < -0.004 ? "▼" : "•") + Math.abs(Math.round(ch * 100)) + "%";
}
function openShop(tab, note = "", options = {}) {
  atComputer = true;
  keys = {}; queue = [];
  Object.assign(shop, { tab, key: "", qty: 1, filter: "", query: "" }, options);
  panel.replaceChildren();
  const view = shopEl("div", "jadeView farmShop"), head = shopEl("div", "shopHead"), names = shopEl("div");
  names.append(shopEl("strong"), shopEl("small"));
  const wallet = shopEl("div", "wallet");
  wallet.append(shopEl("span", "coin", "฿"), shopEl("span"));
  head.append(names, wallet, closeButton());
  const nav = shopEl("nav");
  shopTabs.forEach((label, i) => {
    const b = control(label + (i === 3 ? " (" + s.trades.length + ")" : ""), () => openShop(i));
    b.setAttribute("aria-pressed", String(i === tab));
    nav.append(b);
  });
  const foot = shopEl("div", "shopFoot"), status = shopEl("span", "shopNote", note);
  status.setAttribute("role", "status");
  foot.append(status, control("🖥 กลับหน้าจอคอม", () => computerMenu()));
  view.append(head, shopEl("div", "awning"), nav, tab === 3 ? shopHistory() : shopFloor(), foot);
  panel.append(view);
  drawShop();
  if (!panel.open) panel.showModal();
}
function shopFloor() {
  const floor = shopEl("div", "shopFloor"), left = shopEl("div"), controls = shopEl("div", "shopControls");
  const query = document.createElement("input"), filter = document.createElement("select");
  query.type = "search"; query.placeholder = "ค้นหาสินค้า"; query.value = shop.query; query.setAttribute("aria-label", "ค้นหาสินค้า");
  filter.setAttribute("aria-label", "หมวดสินค้า");
  for (const [id, label] of shopFilters()) filter.add(new Option(label, id, false, id === shop.filter));
  const change = () => { shop.query = query.value; shop.filter = filter.value; shop.key = ""; shop.qty = 1; drawShop(); };
  query.oninput = filter.onchange = change;
  controls.append(query, filter);
  const caption = shopEl("div", "shopCaption");
  caption.append(shopEl("span"), shopEl("span"));
  left.append(controls, caption, shopEl("div", "shopList"));
  floor.append(left, shopEl("aside", "shopBill"));
  return floor;
}
function shopHistory() {
  const box = shopEl("div", "shopLog");
  for (const r of [...s.trades].reverse()) {
    const row = shopEl("div", "shopRow"), what = shopEl("span", "", r.name + " × " + r.n);
    what.append(shopEl("small", "", shortDateText(r.d) + " · คงเหลือ " + baht(r.m)));
    row.append(what, shopEl("b", r.t > 0 ? "in" : "", (r.t > 0 ? "+" : "−") + baht(Math.abs(r.t))));
    box.append(row);
  }
  if (!s.trades.length) box.append(shopEl("p", "shopNone", "ยังไม่มีรายการซื้อขาย"));
  return box;
}
// The villager in charge: Pa Daeng for seeds, otherwise whoever buys the listed goods.
function shopKeeper() {
  if (shop.tab === 0) return "seeds";
  if (shop.tab === 1) return Object.keys(buyers).find((id) => buyers[id].filter === shop.filter) || "";
  return shop.tab === 2 ? "market" : "";
}
function drawShop() {
  const view = panel.querySelector(".farmShop"), find = (q) => view.querySelector(q);
  const keeper = shops.find((x) => x.id === shopKeeper());
  find(".shopHead strong").textContent = keeper ? keeper.name : "ร้านเกษตรบ้านนา";
  find(".shopHead small").textContent = keeper ? greet(keeper.who) : shop.tab === 3 ? "ซื้อขาย " + tradeLogSize + " รายการล่าสุด" : shortDateText() + " · ราคาประจำวัน";
  find(".wallet span:last-child").textContent = s.money.toLocaleString("en-US");
  if (shop.tab === 3) return;
  const items = shopItems(), list = find(".shopList"), [count, unit] = find(".shopCaption").children;
  if (!items.includes(shop.key)) { shop.key = items[0] || ""; shop.qty = 1; }
  count.textContent = items.length + " รายการ";
  const worth = shop.tab === 1 ? items.reduce((sum, key) => { const [id, g] = key.split("|"); return sum + saleTotal(id, g, countItem("bag", id, g)); }, 0) : 0;
  unit.textContent = ["ราคาต่อถุง", "ขายทั้งหมดได้ราว " + baht(worth), "ราคารับซื้อเกรด C"][shop.tab];
  list.replaceChildren();
  for (const key of items) {
    const [id, g] = key.split("|"), i = +id.slice(1), b = control("", () => { shop.key = key; shop.qty = 1; markCard(); drawBill(); });
    b.className = "shopCard"; b.dataset.key = key;
    b.append(itemArt(id, 50), shopEl("span", "cardName", itemInfo(id).name));
    if (shop.tab === 1) {
      const buyer = buyerOf(id);
      if (!buyer.flat) b.prepend(cellSpan("grades", gradeIndex[g], 20, "gradeBadge sprite"));
      b.append(shopEl("small", "cardCount", "×" + countItem("bag", id, g)), shopEl("b", "", baht(buyer.unit(g))));
    } else if (shop.tab === 2) {
      const [level, text] = boardLevel(i);
      b.append(shopEl("b", "", baht(priceToday(i))), shopEl("em", level, text + " " + changeText(i)));
    } else {
      b.append(shopEl("b", "", baht(fertById(id) ? fertCost(fertById(id)) : seedCost(i))));
      if (!fertById(id) && !inSeason(i)) { b.classList.add("off"); b.append(shopEl("small", "cardCount", "นอกฤดู")); }
    }
    list.append(b);
  }
  if (!items.length) list.append(shopEl("p", "shopNone", shop.query || shop.filter ? "ไม่พบสินค้าในหมวดนี้" : "ไม่มีของขายในกระเป๋า • ของในคลังนำออกได้ที่หน้ากระเป๋า"));
  markCard();
  drawBill();
}
function markCard() {
  for (const b of panel.querySelectorAll(".shopCard")) {
    const on = b.dataset.key === shop.key;
    b.classList.toggle("chosen", on);
    b.setAttribute("aria-pressed", String(on));
  }
}
function drawBill() {
  const bill = panel.querySelector(".shopBill");
  bill.replaceChildren();
  if (!shop.key) return bill.append(shopEl("p", "shopNone", "เลือกสินค้าเพื่อดูราคา"));
  const id = shop.key.split("|")[0], i = +id.slice(1), crop = /^c\d+$/.test(id) ? crops[i] : null;
  const title = shopEl("div", "billTitle"), words = shopEl("div"), info = shopEl("div", "billInfo");
  const name = (text, small) => { words.append(shopEl("h3", "", text), shopEl("small", "", small)); title.append(itemArt(id, 72), words); };

  if (shop.tab === 2) {
    const have = countItem("bag", id), h = priceHistory(i);
    name(crop[0], "ความต้องการ: " + demandLabel(i));
    info.append(shopRow("ราคาปกติ", baht(crop[2])), shopRow("ต่ำสุด – สูงสุด " + h.length + " วัน", baht(Math.min(...h)) + " – " + baht(Math.max(...h))), shopEl("small", "", partsText(i)));
    const chart = priceChart(h, 260, 56);
    chart.className = "billChart";
    const prices = shopEl("div", "gradePrices");
    for (const g of grades) prices.append(shopRow("เกรด " + g, baht(unitPrice(priceToday(i), g)), "good"));
    const buttons = shopEl("div", "billButtons");
    buttons.append(control("ดูเมล็ดพันธุ์", () => openShop(0, "", { key: id })));
    if (have) buttons.append(control("ไปขาย ×" + have, () => openShop(1, "", { key: sellable().find((k) => k.startsWith(id + "|")) })));
    for (const b of buttons.children) b.className = "primary";
    return bill.append(title, info, chart, prices, buttons);
  }

  const deal = shopDeal();
  shop.qty = Math.max(1, Math.min(shop.qty, deal.limit));
  if (deal.sale) {
    const buyer = buyerOf(id);
    name(deal.name, "ในกระเป๋า " + deal.limit + " ชิ้น");
    info.append(shopRow("ผู้รับซื้อ", shops.find((x) => x.id === buyer.shop).who));
    if (!buyer.flat) info.append(id[0] === "o" ? shopRow("สินค้า OTOP", "เกรด " + deal.g) : shopRow("ราคา × เกรด " + deal.g, baht(buyer.base) + " × " + gradeMult[deal.g]));
    if (crop) info.append(shopRow("ความต้องการ", demandLabel(i)));
  } else if (deal.fert) {
    const f = deal.fert;
    name(deal.name, "มีอยู่ " + countItem("bag", id) + " ถุง");
    info.append(shopRow("คะแนนดูแล", "+" + (f.leaf || f.fruit || f.all) + (f.leaf || f.fruit ? " (พืชอื่น +" + f.all + ")" : "")), shopRow("คุ้มกับพืชราคา", baht(fertBreakEven(f)) + " ขึ้นไป"), shopEl("small", "", f.note + " · ใส่ได้ต้นละครั้งต่อรอบ"));
  } else {
    const now = inSeason(i);
    name(deal.name, "มีเมล็ดอยู่ " + bag.seeds[i] + " ถุง");
    info.append(shopRow("ฤดูปลูก", cropWindow(i), now ? "good" : "warn"), shopRow("เก็บครั้งแรก", crop[3] + " วัน"), shopRow("เก็บซ้ำ", crop[5] ? "ทุก " + crop[5] + " วัน" : "ครั้งเดียว"), shopRow("รับซื้อวันนี้ · C", baht(priceToday(i))));
    if (!now) info.append(shopEl("small", "warn", "นอกฤดูปลูก ควรเก็บเมล็ดไว้ก่อน"));
  }
  const qty = shopEl("div", "billQty"), amount = document.createElement("input"), totals = shopEl("div", "billTotal"), go = control("", () => reviewDeal());
  amount.type = "number"; amount.min = 1; amount.max = Math.max(1, deal.limit); amount.value = shop.qty; amount.inputMode = "numeric"; amount.setAttribute("aria-label", "จำนวน");
  go.className = "primary";
  const refresh = () => {
    const d = shopDeal(), short = !d.limit;
    totals.replaceChildren(shopRow(d.sale ? "ได้รับ" : "ต้องจ่าย", baht(d.total)),
      shopRow("เงินหลังรายการ", short ? (s.money < d.unit ? "เงินไม่พอ" : "กระเป๋าเต็ม") : baht(s.money + (d.sale ? d.total : -d.total)), short ? "warn" : "good"));
    if (d.sale && d.total < d.unit * shop.qty) totals.append(shopEl("small", "", "ขายทีละมากราคาจะลดลง เฉลี่ยชิ้นละ " + baht(d.total / shop.qty)));
    go.textContent = (d.sale ? "ขายสินค้า" : d.fert ? "ซื้อปุ๋ย" : "ซื้อเมล็ด") + "　" + baht(d.total);
    go.disabled = short;
  };
  const set = (n) => { shop.qty = Math.max(1, Math.min(deal.limit || 1, Math.floor(+n) || 1)); amount.value = shop.qty; refresh(); };
  // While typing, an empty box is allowed; it goes back to a real number when left.
  amount.oninput = () => { if (amount.value) set(amount.value); else go.disabled = true; };
  amount.onblur = () => set(amount.value);
  const less = control("−", () => set(shop.qty - 1)), more = control("+", () => set(shop.qty + 1));
  less.setAttribute("aria-label", "ลดจำนวน"); more.setAttribute("aria-label", "เพิ่มจำนวน");
  qty.append(less, amount, more, control("+5", () => set(shop.qty + (shop.qty === 1 ? 4 : 5))), control(deal.sale ? "ทั้งหมด" : "สูงสุด", () => set(deal.limit)));
  refresh();
  bill.append(title, info, shopRow(deal.sale ? "ขายต่อชิ้น" : "ซื้อต่อถุง", baht(deal.unit), "billPrice"), qty, totals, go);
}

// --- Confirm, then trade once ---
const shopConfirm = document.createElement("dialog");
shopConfirm.id = "shopConfirm";
document.body.append(shopConfirm);
panel.addEventListener("close", () => { if (shopConfirm.open) shopConfirm.close(); });
function reviewDeal() {
  const d = shopDeal();
  if (!d.limit || shop.qty > d.limit) return;
  const buttons = shopEl("div", "billButtons"), no = control("ยกเลิก", () => shopConfirm.close()), yes = control("ยืนยัน", () => commitDeal());
  yes.className = "primary"; no.className = "outline";
  buttons.append(no, yes);
  shopConfirm.replaceChildren(shopEl("h3", "", "ยืนยันการ" + (d.sale ? "ขาย" : "ซื้อ")), shopEl("p", "", d.name + " × " + shop.qty),
    shopRow(d.sale ? "ยอดรับ" : "ยอดจ่าย", baht(d.total)), shopRow("เงินหลังรายการ", baht(s.money + (d.sale ? d.total : -d.total))), buttons);
  shopConfirm.showModal();
  yes.focus();
}
function commitDeal() {
  if (!shopConfirm.open) return;
  shopConfirm.close();
  const d = shopDeal(), n = shop.qty;
  if (!requireComputer() || !d.limit || n > d.limit) return drawShop();
  let total = -d.total;
  if (d.sale) total = sellUnits(d.id, d.g, n);
  else {
    s.money -= d.total;
    if (d.fert) addItem("bag", d.id, n); else bag.seeds[+d.id.slice(1)] += n;
  }
  logTrade((d.sale ? "ขาย " : "ซื้อ ") + d.name, n, total);
  save(); toolbar();
  const keep = panel.querySelector(".shopList").scrollTop;
  shop.qty = 1;
  drawShop();
  panel.querySelector(".shopList").scrollTop = keep;
  panel.querySelector(".farmShop nav").lastChild.textContent = shopTabs[3] + " (" + s.trades.length + ")";
  panel.querySelector(".shopNote").textContent = (d.sale ? "ขาย " : "ซื้อ ") + d.name + " × " + n + " • " + (total > 0 ? "+" : "−") + baht(Math.abs(total));
}

// The desktop's shop icons open the matching tab.
function seedShop(note = "") { openShop(0, note); }
function produceBoard(note = "") {
  const crop = sellable().some((key) => /^c\d/.test(key));
  openShop(crop ? 1 : 2, note, crop ? { filter: "crop" } : {});
}
function wildStall(note = "") { openShop(1, note, { filter: "wild" }); }
function coopShop(note = "") { openShop(1, note, { filter: "goods" }); }
shops.find((x) => x.id === "seeds").what = "ซื้อเมล็ดพันธุ์และปุ๋ย";

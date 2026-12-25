// Clothes, part two: the shop, the closet and what villagers say. The list and the dyeing are in dye.js.
// --- The shop (at the computer) and the closet (wardrobe or bag): one page ---
const closet = { part: "shirt", pick: "", shop: false };
function clothesArt(c, size) {
  const e = document.createElement("canvas"), q = e.getContext("2d"), n = 2; e.width = e.height = size * n; e.className = "clothArt"; e.style.width = e.style.height = size + "px"; e.setAttribute("aria-hidden", "true");
  const base = { shirt: ["#43528f", "#bd583a"], pants: ["#784630", "#686030"], cloth: ["#c23a4a", "#4a7a44"] }[c.part][s.outfit], tone = c.tone || base, k = size * n / 64;
  q.scale(k, k); q.lineJoin = "round";
  const shape = new Path2D(c.part === "shirt" ? "M21 8Q32 18 43 8L60 20 52 34 46 30V57H18V30L12 34 4 20Z" : c.part === "pants" ? "M17 8H47L52 56H36L32 27 28 56H12Z" : "M8 14H56V50H8Z");
  q.fillStyle = tone; q.fill(shape); q.save(); q.clip(shape);
  if (c.part === "cloth") { q.fillStyle = "#fff6e2"; for (let x = 8; x < 56; x += 12) q.fillRect(x, 0, 5, 64); q.globalAlpha = 0.75; for (let y = 14; y < 56; y += 12) q.fillRect(0, y, 64, 5); q.globalAlpha = 1; q.fillStyle = tone; q.fillRect(8, 14, 48, 3); q.fillRect(8, 47, 48, 3); }
  if (c.pattern) { q.fillStyle = c.ink; for (let x = 0; x < 64; x++) for (let y = 0; y < 64; y++) if (wearPattern(c, x * 1.3 | 0, y * 1.3 | 0)) q.fillRect(x, y, 1.05, 1.05); }
  q.fillStyle = "#00000018"; q.fillRect(40, 0, 24, 64); q.restore();
  q.strokeStyle = "#5b3020"; q.lineWidth = 2.4; q.stroke(shape);
  if (c.part === "shirt") { q.strokeStyle = "#ffd98a"; q.lineWidth = 2; for (const y of [26, 34, 42]) { q.beginPath(); q.moveTo(27, y); q.lineTo(37, y); q.stroke(); } }
  return e;
}
const clothesShop = (note = "") => { closet.shop = true; atComputer = true; clothesPage(note); };
const closetPage = (note = "") => { closet.shop = false; clothesPage(note); };
function clothesPage(note = "") {
  keys = {}; queue = [];
  const { shop, part } = closet, items = clothes.filter((c) => c.part === part && (shop || hasClothes(c.id)));
  if (!items.some((c) => c.id === closet.pick)) closet.pick = s.wear[part];
  const c = clothesById[closet.pick], old = panel.querySelector(".clothesShop .shopList"), at = old?.dataset.part === part ? old.scrollTop : 0;
  panel.replaceChildren();
  const view = shopEl("div", "jadeView farmShop animalStore clothesShop"), head = shopEl("div", "shopHead"), names = shopEl("div"), wallet = shopEl("div", "wallet"), nav = shopEl("nav");
  names.append(shopEl("strong", "", shop ? "ร้านเสื้อผ้าเหมย" : "ตู้เสื้อผ้า"), shopEl("small", "", shop ? "“ลองได้ ไม่คิดเงิน ถ่ายรูปคิด”" : "ใส่คู่กันได้ทุกแบบ • ซื้อเพิ่มที่คอมในบ้าน"));
  wallet.append(shopEl("span", "coin", "฿"), shopEl("span", "", s.money.toLocaleString("en-US")));
  head.append(names, wallet, closeButton());
  for (const p in wearParts) { const b = control(wearParts[p], () => { closet.part = p; closet.pick = ""; clothesPage(); }); b.setAttribute("aria-pressed", String(p === part)); nav.append(b); }
  const floor = shopEl("div", "shopFloor"), left = shopEl("div"), caption = shopEl("div", "shopCaption"), list = shopEl("div", "shopList"); list.dataset.part = part;
  const all = clothes.filter((q) => q.part === part);
  caption.append(shopEl("span", "", "มีแล้ว " + all.filter((q) => hasClothes(q.id)).length + "/" + all.length + " แบบ"), shopEl("span", "", "แตะเพื่อลองใส่"));
  for (const q of items) {
    const b = control("", () => { closet.pick = q.id; clothesPage(); }), on = s.wear[part] === q.id;
    b.className = "shopCard" + (q === c ? " chosen" : ""); b.dataset.key = q.id; b.setAttribute("aria-pressed", String(q === c));
    b.append(clothesArt(q, 50), shopEl("span", "cardName", q.name), shopEl("b", "", on ? "ใส่อยู่" : hasClothes(q.id) ? "มีแล้ว" : baht(q.price)));
    list.append(b);
  }
  left.append(caption, list);
  const bill = shopEl("aside", "shopBill"), stage = shopEl("div", "wearStage"), front = document.createElement("canvas"), title = shopEl("div", "billTitle"), words = shopEl("div");
  front.width = 300; front.height = 326; front.setAttribute("aria-label", "ลองใส่" + c.name); front.setAttribute("role", "img");
  wearTry = { ...s.wear, [part]: c.id }; try { farmerArt(front, { tool: 0, outfit: s.outfit }); } finally { wearTry = null; }
  stage.append(front, control("🔄 " + jackets[1 - s.outfit], () => { s.outfit = 1 - s.outfit; s.shirtOff = false; save(); clothesPage(); }));
  words.append(shopEl("h3", "", c.name), shopEl("small", "", c.what)); title.append(words);
  const on = s.wear[part] === c.id && !s.shirtOff, own = hasClothes(c.id), totals = shopEl("div", "billTotal");
  const go = control(on ? "ใส่อยู่" : own ? "ใส่เลย" : "ซื้อและใส่　" + baht(c.price), () => (own ? putOn(c.id) : buyClothes(c.id)));
  go.className = "primary"; go.disabled = on || (!own && s.money < c.price);
  if (!own) totals.append(shopRow("เงินหลังรายการ", s.money < c.price ? "เงินไม่พอ" : baht(s.money - c.price), s.money < c.price ? "warn" : ""));
  bill.append(stage, title, totals, go); floor.append(left, bill);
  const foot = shopEl("div", "shopFoot"), status = shopEl("span", "shopNote", note); status.setAttribute("role", "status"); foot.append(status);
  if (shop) foot.append(control("🖥 กลับหน้าจอคอม", () => computerMenu()));
  view.append(head, ...(shop ? [shopEl("div", "awning")] : []), nav, floor, foot); panel.append(view);
  if (!panel.open) panel.showModal();
  if (at) list.scrollTop = at; else list.querySelector(".chosen")?.scrollIntoView({ block: "nearest" });
}
function putOn(id) {
  const c = clothesById[id];
  if (!c || !hasClothes(id)) return;
  s.wear[c.part] = id; s.shirtOff = false; save(); tone(720, 0.1, "sine");
  clothesPage("ใส่" + c.name + "แล้ว");
}
function buyClothes(id) {
  const c = clothesById[id];
  if (!closet.shop || !requireComputer() || hasClothes(id) || s.money < c.price) return clothesPage("ซื้อไม่ได้");
  s.money -= c.price; s.closet.push(id); s.wear[c.part] = id; s.shirtOff = false;
  logTrade("ซื้อ " + c.name, 1, -c.price); save(); tone(660, 0.12); tone(880, 0.16, "sine", 0.08);
  clothesPage("ได้" + c.name + "แล้ว • ลองไปอวดชาวบ้านดู");
}
shops.splice(shops.findIndex((q) => q.id === "builder"), 0, { id: "clothes", icon: "👕", name: "ร้านเสื้อผ้าเหมย", who: "เหมย", what: "เสื้อ กางเกง ผ้าขาวม้า ลองก่อนซื้อได้", open: () => clothesShop() });

// --- Villagers notice a new shirt: once per person and shirt, one point of friendship, two for a favourite ---
const shirtFans = { "ผู้ใหญ่บ้าน": "s1", "ป้าแดง": "s2", "เฮียชัย": "s4", "น้าเปี๊ยก": "s10", "ยายมา": "s11", "ครูแอน": "s1", "ช่างภูผา": "s7", "พี่ต้น": "s9", "บัว": "s5", "น้ำฝน": "s1", "เหมย": "s3", "พิมพ์ชนก": "s11", "สายธาร": "s6", "ลิน": "s10", "มะลิ": "s8", "แปะเส็ง": "s2", "ก้าน": "s7", "อิงฟ้า": "s6" };
const shirtWords = { // [any new shirt, the favourite one]
  "แปะเส็ง": ["ผ้าใหม่แข็งไปหน่อย ซักสักสิบครั้งแล้วจะสบาย", "เขียวเหมือนยอดชาเช้านี้ ลื้อยืนในแถวอั๊วคงเผลอเด็ด"],
  "ก้าน": ["เสื้อใหม่เหรอครับ เหมือนฟ้าเปลี่ยนฤดูเลย", "ดำทั้งตัว ยืนกลางลานแล้วเห็นแต่ดาวครับ เท่มาก"],
  "อิงฟ้า": ["ใส่มาป่าชายเลนนี่กล้ามากเลยค่ะ อีกห้านาทีเปื้อนแน่", "สีทะเล! ปูต้องนึกว่าน้ำขึ้นแน่เลยค่ะ"],
  "ผู้ใหญ่บ้าน": ["เสื้อใหม่เรอะ ดี ๆ เดี๋ยวผมประกาศเสียงตามสายให้", "ขาวสะอาดแบบนี้ ไปนั่งประชุมอำเภอแทนผมได้เลยนะ"],
  "ป้าแดง": ["อุ๊ย หล่อขึ้นตั้งหลายบาท!", "เขียวเหมือนต้นกล้าป้าเลย เกือบรดน้ำให้แล้ว!"],
  "เฮียชัย": ["ผ้าดี ๆ ต่อราคามาได้เท่าไหร่ล่ะ", "เหลืองทองแบบนี้เรียกทรัพย์! ยืนหน้าร้านอั๊วสักชั่วโมงสิ"],
  "น้าเปี๊ยก": ["ใส่มาให้ไก่ดูเรอะ มันมองกันทั้งเล้าเลย", "ลายนี้น้ามีตัวหนึ่ง ใส่จนเมียขอเอาไปทำผ้าขี้ริ้ว ฮ่า ๆ"],
  "ยายมา": ["ผ้าใหม่กลิ่นแป้งเชียว หันหลังให้ยายดูตะเข็บหน่อย", "ไหมยกดอก... ยายเคยทอผืนแบบนี้ ให้ตาใส่วันแต่ง"],
  "ครูแอน": ["เด็ก ๆ ต้องถามแน่เลยค่ะว่าซื้อที่ไหน", "เสื้อขาวเหมือนวันเปิดเทอมเลยค่ะ เห็นแล้วอยากแจกดาว"],
  "ช่างภูผา": ["...เสื้อดี อย่าใส่มาโรงช่าง", "...สีดำ เลอะน้ำมันก็ไม่เห็น เลือกเป็นนี่"],
  "พี่ต้น": ["เสื้อใหม่นี่ฟังดูเป็นเพลงได้นะ", "ลายทาง! เหมือนบรรทัดห้าเส้นเลย ขอเขียนโน้ตลงไปได้ไหม"],
  "บัว": ["เข้ากับพี่มากเลยค่ะ เอ่อ... บัวหมายถึงสีน่ะค่ะ", "ชมพูเหมือนขนมชั้นที่บัวทำเช้านี้เลยค่ะ"],
  "น้ำฝน": ["ผ้าระบายอากาศดี หมออนุมัติค่ะ", "ขาวทั้งตัว คนไข้เรียกคุณว่าหมอไปสองคนแล้วนะคะ"],
  "เหมย": ["ลายเซ็นร้านฉันชัด ๆ เดินไปทั่วหมู่บ้านเลยนะ ถือว่าค่าโฆษณา", "แดงร้านเหมยเป๊ะ... ใส่บ่อย ๆ ก็ได้ ไม่ได้ชม แค่บอก"],
  "พิมพ์ชนก": ["สีนี้... เหมือนปกหนังสือเล่มที่ฉันชอบเลยค่ะ", "เหมือนพระเอกบทที่สิบสองเลยค่ะ อ๊ะ ฉันพูดออกเสียงเหรอ"],
  "สายธาร": ["ใหม่ขนาดนี้ อย่าเพิ่งขึ้นเรือ เดี๋ยวคาวปลาติด", "สีเดียวกับน้ำตรงร่องลึก ฉันจำตรงนั้นได้ดีที่สุด"],
  "ลิน": ["วัวฉันมองตาม แปลว่าผ่าน", "ลายตาหมากรุก! เดี๋ยวนะ นี่จะแย่งงานฉันใช่ไหม"],
  "มะลิ": ["เสื้อใหม่ของคุณทำให้ดอกไม้ฉันดูจืดเลย", "ดอกไม้เต็มตัวเลย ยืนเฉย ๆ เดี๋ยวผีเสื้อมาเกาะนะ"],
};
const wornMemory = memoryLine;
memoryLine = function (who) {
  const id = s.wear.shirt, key = who + ":" + id;
  if (id === "s0" || s.shirtOff || s.praised.includes(key) || !shirtWords[who]) return wornMemory(who);
  const fan = shirtFans[who] === id; s.praised.push(key);
  scene.gain += addRel(who, fan ? 2 : 1); save();
  return [shirtWords[who][fan ? 1 : 0], fan ? 4 : 1];
};

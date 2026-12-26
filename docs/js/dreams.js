// Late goals: a homestay with guests, a flower field with visitors (both big goals on the map),
// and the village fund: gifts to the village, paid at the computer, that are seen there and help a little for good.
// Prices and pay were set with tools/bot/year.js: a farm that owns everything else has money left from about day 250.
bigGoals.push(
  { id: "flowers", icon: "🌼", name: "ทุ่งดอกไม้", cost: { money: 65000, mats: [[5, 20], [2, 10]] }, days: 6,
    what: "ดอกไม้เปลี่ยนตามฤดู คนแวะมาถ่ายรูปทุกวัน เสาร์อาทิตย์และวันหยุดคนเยอะ • ต้องดูแลแปลงทุก 2–4 วัน" },
  { id: "homestay", icon: "🏡", name: "โฮมสเตย์บ้านนา", cost: { money: 140000, mats: [[0, 60], [5, 30], [2, 20]] }, days: 8,
    what: "รับแขกมาพักครั้งละ 2 คืน แขกอยากกินของจากฟาร์ม 3 อย่าง • ยิ่งดูแลดี ดาวยิ่งขึ้น ค่าห้องยิ่งแพง" },
);

// --- Flower field. s.big.flowers.fresh: 3 just tended … 0 overgrown; seen: [day, visitors] ---
const flowerNames = ["ดาวกระจาย", "ดาวเรือง", "ทานตะวัน"], flowerPics = ["flowers1", "flowers0", "flowers2"]; // hot, rainy, cool season
const flowerTicket = 20, flowerEnergy = 12;
const flowerSeason = (day = s.day) => { const r = realDate(day); return seasonOfDate(r.m, r.d); };
const flowerFresh = () => s.big.flowers.fresh ?? 3;
function flowerVisitors(day = s.day, wet = rain()) {
  const w = realDate(day).w, busy = holidaysOn(day).length ? 3 : w === 0 || w === 6 ? 2 : 1;
  return Math.round(10 * busy * (wet ? 0.4 : 1) * [0.2, 0.5, 0.85, 1][flowerFresh()]);
}
function flowerMorning() {
  if (!hasBig("flowers")) return "";
  const b = s.big.flowers;
  if (b.done && b.seen && s.day % 2 === 0) b.fresh = Math.max(0, flowerFresh() - 1);
  const n = flowerVisitors(); b.seen = [s.day, n]; s.money += n * flowerTicket;
  return " • 🌼 คนมาชมดอกไม้ " + n + " คน +฿" + n * flowerTicket;
}
function tendFlowers() {
  if (flowerFresh() >= 3) return "แปลงดอกไม้สวยอยู่แล้ว";
  if (s.energy < flowerEnergy) return "พลังงานไม่พอ (ใช้ " + flowerEnergy + ")";
  s.energy -= flowerEnergy; s.t = Math.min(1079, s.t + 30); s.big.flowers.fresh = 3; addFarmXp("garden", 1); save();
  return "ตัดแต่งและรดน้ำแล้ว พรุ่งนี้คนมาเยอะขึ้นแน่";
}

// --- Homestay. s.stay = { g: guest or null, pts: 0-16, n: guests so far, last, log: [[guest, served, paid]] }
// guest = { w: index in stayGuests, from, to: day of leaving, asks: [[item, n, served 0/1]], met } ---
const stayGuests = [
  { name: "คู่รักจากกรุงเทพฯ", icon: "👫", hello: "ในเมืองไม่ได้ยินเสียงจิ้งหรีดเลยค่ะ คืนนี้ขอนั่งฟังให้หนำใจ", eat: "อยากกินอะไรที่เพิ่งเก็บจากต้น", good: "ปีหน้าเราจะกลับมาฉลองครบรอบที่นี่" },
  { name: "ลุงช่างภาพนก", icon: "📷", hello: "ลุงตื่นตีห้านะ ถ้าได้ยินเสียงกุกกักไม่ใช่ขโมย ลุงเอง", eat: "ขอของกินง่าย ๆ พกไปนั่งเฝ้านกได้", good: "ได้รูปนกกระเต็นคาบปลา ลุงอัดส่งมาให้ใบหนึ่ง" },
  { name: "ครอบครัวลูกแฝด", icon: "👨‍👩‍👧‍👦", hello: "เด็ก ๆ ไม่เคยเห็นไก่ตัวเป็น ๆ ครับ เคยเห็นแต่ในกล่อง", eat: "ลูกกินยาก แต่ถ้าเห็นว่ามาจากสวนน่าจะยอม", good: "แฝดกินผักหมดจาน แม่เขาเกือบร้องไห้" },
  { name: "นักเขียนที่เขียนไม่ออก", icon: "✍️", hello: "ผมมาหาประโยคแรกครับ หามาสามเดือนแล้ว", eat: "ขออะไรที่มีกลิ่น กลิ่นช่วยให้นึกออก", good: "ได้ประโยคแรกแล้วครับ มันเริ่มที่ชานเรือนหลังนี้" },
  { name: "สาวแบกเป้จากโปรตุเกส", icon: "🎒", hello: "ซาหวัดดีค่ะ! ฉันพูดไทยได้สามคำ อร่อย เผ็ด แล้วก็อร่อย", eat: "อยากชิมของที่ชาวบ้านกินจริง ๆ", good: "ตอนนี้พูดได้สี่คำแล้วค่ะ 'คิดถึง'" },
  { name: "คุณยายกับหลานชาย", icon: "👵", hello: "ยายเกิดบ้านแบบนี้แหละ พาหลานมาดูว่าใต้ถุนเป็นยังไง", eat: "ขอของที่ยายเคยกินตอนเด็ก", good: "หลานถามว่าทำไมบ้านเราไม่มีใต้ถุน ยายตอบไม่ได้เลย" },
  { name: "เชฟที่ลาพักร้อน", icon: "👨‍🍳", hello: "ผมสัญญากับเมียว่าจะไม่เข้าครัว ช่วยเก็บมีดให้ห่างผมทีครับ", eat: "ขอดูวัตถุดิบหน่อย แค่ดูจริง ๆ", good: "ผมผิดสัญญาครับ แต่เมียกินไปสองจาน" },
  { name: "ชมรมดูดาวมหา'ลัย", icon: "🔭", hello: "พวกหนูนอนกลางวันนะคะ กลางคืนไม่อยู่ อย่าตกใจ", eat: "ขอเสบียงรอบดึกค่ะ อะไรก็ได้ที่อยู่ท้อง", good: "เห็นฝนดาวตกสิบเจ็ดดวง ยกให้พี่ดวงหนึ่ง" },
  { name: "นักดนตรีวงดุริยางค์", icon: "🎻", hello: "ขอซ้อมตอนบ่ายได้ไหมครับ ควายจะว่าอะไรหรือเปล่า", eat: "ขอมื้อเบา ๆ ก่อนซ้อม", good: "ควายยืนฟังจนจบเพลงครับ ผู้ฟังที่ดีที่สุดในชีวิต" },
  { name: "พี่ที่เพิ่งลาออก", icon: "🧳", hello: "ยังไม่รู้จะทำอะไรต่อครับ รู้แค่ว่าอยากตื่นโดยไม่มีนาฬิกาปลุก", eat: "อะไรก็ได้ที่ไม่ใช่กาแฟกล่อง", good: "ตื่นเองตอนหกโมง ยังไม่รู้จะทำอะไรต่อ แต่ไม่กลัวแล้ว" },
];
s.stay ??= { g: null, pts: 0, n: 0, last: -1, log: [] };
const stayStars = () => Math.min(5, 1 + Math.floor(s.stay.pts / 4));
const stayRoom = () => 450 + 150 * (stayStars() - 1) + (hasBig("flowers") && flowerFresh() ? 100 : 0); // a night
const stayHere = () => !!s.stay.g && s.stay.g.from <= s.day;
const stayHave = (id) => countItem("bag", id) + countItem("store", id);
const stayWorth = (id) => (/^k\d$/.test(id) ? 110 : orderBase(id));
const stayPay = ([id, n]) => Math.round(stayWorth(id) * n * (1.5 + 0.1 * stayStars()));
const stayCan = (a) => !a[2] && stayHave(a[0]) >= a[1];
// Things the farm has, or can get in the two days before the guest comes.
function stayWishes(rnd) {
  const pool = new Set(), stock = [...new Set([...s.inv.bag, ...s.inv.store].map((u) => u.id))].filter((id) => /^(c\d+|p\d|egg|milk|banana|f[0-3]|k\d)$/.test(id) && stayHave(id) >= 2);
  stock.forEach((id) => pool.add(id));
  for (const c of orderChoices(s.day)) if (!(c.grow > 3) && !/^[mo]\d/.test(c.id)) pool.add(c.id);
  for (const id of ["f0", "f1", "banana", "egg"]) if (id !== "egg" || residents(0).some((p) => p.sex === "f")) pool.add(id);
  if (hasBig("kitchen")) lunchIds.forEach((id) => pool.add(id));
  const list = [...pool], asks = [];
  while (asks.length < 3 && list.length) {
    const id = list.splice(Math.floor(rnd() * list.length), 1)[0], most = /^k/.test(id) ? 2 : 8;
    asks.push([id, Math.max(1, Math.min(most, Math.round((100 + rnd() * 90) / stayWorth(id)))), 0]);
  }
  return asks;
}
function bookGuest() {
  const st = s.stay, rnd = wildRandom(s.day * 7919 + st.n * 104729 + 5);
  let w = Math.floor(rnd() * stayGuests.length); if (w === st.last) w = (w + 1) % stayGuests.length;
  st.last = w; st.g = { w, from: s.day + 2, to: s.day + 4, asks: stayWishes(rnd), met: 0 };
}
function leaveGuest() {
  const st = s.stay, g = st.g, ok = g.asks.filter((a) => a[2]).length, pay = stayRoom() * 2, who = stayGuests[g.w];
  st.pts = Math.max(0, Math.min(16, st.pts + [-2, 0, 1, 2][ok])); st.n++;
  s.money += pay; st.log = [[g.w, ok, pay], ...st.log].slice(0, 5); st.g = null;
  return " • 🧳 " + who.name + "กลับแล้ว ค่าห้อง +฿" + pay + (ok === 3 ? " “" + who.good + "”" : ok ? "" : " (ไม่ได้กินของที่ขอเลย ดาวตก)");
}
function stayMorning() {
  if (!hasBig("homestay")) return "";
  let text = "";
  if (s.stay.g && s.day >= s.stay.g.to) text += leaveGuest();
  if (!s.stay.g) { bookGuest(); text += " • 📞 " + stayGuests[s.stay.g.w].name + "จองห้องวันที่ " + s.stay.g.from; }
  else if (s.day === s.stay.g.from) text += " • 🧳 " + stayGuests[s.stay.g.w].name + "มาถึงโฮมสเตย์แล้ว";
  return text;
}
function serveGuest(i) {
  const a = s.stay.g?.asks[i];
  if (!a || !stayHere()) return "แขกยังไม่มา";
  if (!stayCan(a)) return a[2] ? "ยกไปให้แล้ว" : "ของไม่พอ";
  let left = a[1]; for (const where of ["bag", "store"]) { const n = Math.min(left, countItem(where, a[0])); if (n) removeItem(where, a[0], n); left -= n; }
  const pay = stayPay(a); a[2] = 1; s.money += pay; tone(880, 0.12); save();
  return "ยก" + itemInfo(a[0]).name + "ไปให้แล้ว ได้ ฿" + pay + (s.stay.g.asks.every((x) => x[2]) ? " • ครบทุกอย่าง แขกยิ้มแก้มปริ" : "");
}
function talkGuest() {
  const g = s.stay.g;
  if (!g.met) { g.met = 1; s.stay.pts = Math.min(16, s.stay.pts + 1); save(); }
}
function stayPage(note = "") {
  const { paper, actions } = panelPage("โฮมสเตย์บ้านนา", "goalView stayView"), st = s.stay, g = st.g, art = shopEl("div", "siteArt");
  art.append(siteCanvas("homestay", 210)); paper.append(art);
  paper.append(shopRow("★".repeat(stayStars()) + "☆".repeat(5 - stayStars()), "ค่าห้องคืนละ " + baht(stayRoom())));
  if (note) { const el = shopEl("p", "toast", note); el.setAttribute("role", "status"); paper.append(el); }
  if (!g) paper.append(shopEl("p", "", "ห้องว่าง พรุ่งนี้เช้าน่าจะมีคนโทรมาจอง"));
  else {
    const who = stayGuests[g.w], head = shopEl("div", "stayGuest"), words = shopEl("div"), here = stayHere();
    words.append(shopEl("strong", "", who.name), shopEl("p", "", "“" + (here ? (g.met ? who.eat : who.hello) : who.eat) + "”"), shopEl("small", "", here ? "พักถึงเช้าวันที่ " + g.to : "มาถึงวันที่ " + g.from + " เตรียมของไว้ก่อนได้"));
    head.append(shopEl("span", "stayFace", who.icon), words); paper.append(head);
    if (here && !g.met) actions.append(pageButton("คุยกับแขก", () => { talkGuest(); stayPage(); }, true));
    g.asks.forEach((a, i) => {
      const [id, n, ok] = a, row = shopEl("div", "stayAsk" + (ok ? " done" : "")), text = shopEl("div");
      text.append(shopEl("strong", "", itemInfo(id).name + " ×" + n), shopEl("small", "", ok ? "ยกไปให้แล้ว" : "มี " + stayHave(id) + " (กระเป๋าและคลัง) • ได้ " + baht(stayPay(a))));
      row.append(itemArt(id, 40), text);
      if (!ok) { const b = pageButton(here ? "ยกไปให้" : "รอแขกมา", () => stayPage(serveGuest(i)), true); b.disabled = !here || !stayCan(a); row.append(b); }
      paper.append(row);
    });
  }
  if (st.log.length) paper.append(shopEl("p", "hint", "แขกที่ผ่านมา: " + st.log.map(([w, ok]) => stayGuests[w].icon + " " + ok + "/3").join("  ") + " • ทั้งหมด " + st.n + " คณะ"));
  paper.append(shopEl("p", "hint", "ได้ของครบ 3 อย่าง +2 คะแนน • คุยกับแขก +1 • ไม่ได้อะไรเลย −2 • ทุก 4 คะแนนได้ 1 ดาว" + (hasBig("flowers") ? " • ทุ่งดอกไม้สวย ค่าห้อง +฿100" : "")));
}
const dreamMorning = morningMarket;
morningMarket = function () { return dreamMorning() + flowerMorning() + stayMorning() + fundMorning(); };

// --- Village fund. s.fund = { done: { id: day }, on: null or [id, ready day], x: points towards a spare skill point } ---
s.fund ??= { done: {}, on: null, x: 0 };
const fundGifts = [
  { id: "lights", icon: "💡", name: "ไฟทางโซลาร์", cost: 30000, art: "solarlamp", perk: "คุยถูกใจตอนค่ำ ได้หัวใจเพิ่ม 1 แต้ม", who: "ผู้ใหญ่บ้าน", thanks: "กลางคืนไม่ต้องคลำทางแล้ว ขอบใจนะ",
    put: [["gate", 400, 575], ["hill", 480, 690], ["lane", 1190, 575], ["street", 180, 590], ["park", 215, 560], ["beach", 560, 440], ["dairy", 730, 510], ["garden", 700, 580], ["tea", 760, 640], ["mangrove", 245, 545], ["temple", 930, 730]].map(([z, x, y]) => [z, "solarlamp", x, y, 1.3, 0.6, 0.6]) },
  { id: "play", icon: "🛝", name: "สนามเด็กเล่น", cost: 40000, art: "playground", perk: "ทุกวันอาทิตย์ ทุกคนที่รู้จักสนิทขึ้นเล็กน้อย", who: "ครูแอน", thanks: "เด็ก ๆ ไม่ยอมกลับบ้านเลยค่ะ", put: [["park", "playground", 598, 750, 1.1, 4, 3]] },
  { id: "clinic", icon: "🚑", name: "รถพยาบาลชุมชน", cost: 50000, art: "cliniccar", perk: "ตรวจสุขภาพฟรี พลังงานสูงสุด +5", who: "น้ำฝน", thanks: "คราวนี้คนไข้บนดอยไม่ต้องรอแล้วค่ะ", put: [["street", "cliniccar", 662, 598, 1.15, 3, 1.7]] },
  { id: "study", icon: "🎓", name: "ทุนเรียนเกษตร", cost: 60000, art: "studyboard", perk: "เด็กทุนมาช่วยงาน ทักษะเครื่องมือขึ้นเร็วขึ้น 1 ใน 4", who: "พิมพ์ชนก", thanks: "ปีนี้มีเด็กบ้านนาได้เรียนต่อสามคนค่ะ", put: [["lane", "studyboard", 1210, 640, 1.2, 2.2, 1]] },
  { id: "hall", icon: "🏪", name: "ศาลาตลาดชุมชน", cost: 70000, art: "fairhall", perk: "ของทุกอย่างที่ขายได้ราคาเพิ่ม 3%", who: "เฮียชัย", thanks: "คนต่างอำเภอแวะซื้อกันแล้วเนี่ย ราคาดีขึ้นเลย", put: [["gate", "fairhall", 852, 588, 1.1, 4.6, 3.4]] },
];
Object.assign(zoneArt, {
  fairhall: ["fund_props", 0, 0, 489, 398, 241, 292, 163],
  playground: ["fund_props", 493, 0, 348, 267, 177, 181, 116],
  cliniccar: ["fund_props", 845, 0, 249, 209, 123, 162, 83],
  studyboard: ["fund_props", 1098, 0, 190, 226, 95, 185, 63.3],
  solarlamp: ["fund_props", 1292, 0, 83, 188, 42, 177, 27.7],
});
const fundDone = (id) => id in s.fund.done;
const fundLeft = () => fundGifts.filter((q) => !fundDone(q.id));
const fundEnergy = () => (fundDone("clinic") ? 5 : 0); // read by maxEnergy (meals.js)
function giveFund(id) {
  const q = fundGifts.find((x) => x.id === id);
  if (fundDone(id)) return "มอบไปแล้ว";
  if (s.fund.on) return "รอโครงการก่อนหน้าเสร็จก่อน";
  if (s.money < q.cost) return "เงินไม่พอ";
  s.money -= q.cost; s.fund.on = [id, s.day + 3]; save();
  return "มอบ " + baht(q.cost) + " ให้หมู่บ้านแล้ว • " + q.name + "เสร็จวันที่ " + (s.day + 3);
}
function fundMorning() {
  let text = "";
  if (fundDone("play") && realDate().w === 0) villagerNames.filter(metWho).forEach((w) => addRel(w, 1));
  if (s.fund.on && s.fund.on[1] <= s.day) {
    const q = fundGifts.find((x) => x.id === s.fund.on[0]); s.fund.done[q.id] = s.day; s.fund.on = null;
    villagerNames.filter(metWho).forEach((w) => addRel(w, 3)); applyStory();
    text = " • 🎉 " + q.name + "เปิดใช้แล้ว " + q.who + ": “" + q.thanks + "” ทุกคนสนิทขึ้น";
  }
  return text;
}
// What was given stands in the village (over what the story put there).
const storyPlaces = applyStory, fundPut = new Set(fundGifts.flatMap((q) => q.put.map((p) => p[1])));
applyStory = function () {
  storyPlaces();
  for (const z of Object.values(townZones)) if (z.props.some((p) => fundPut.has(p[0]))) z.props = z.props.filter((p) => !fundPut.has(p[0]));
  for (const q of fundGifts) if (fundDone(q.id)) for (const [zone, ...p] of q.put) { plainProps[zone] ??= townZones[zone].props; townZones[zone].props = [...townZones[zone].props, p]; }
};
applyStory();
const plainUnitPrice = unitPrice;
unitPrice = (base, g) => plainUnitPrice(fundDone("hall") ? base * 1.03 : base, g);
const plainToolXp = addXp;
addXp = function (t, n = 1) {
  if (fundDone("study") && skillTools.includes(t) && (s.fund.x = (s.fund.x || 0) + n) >= 4) { n += Math.floor(s.fund.x / 4); s.fund.x %= 4; }
  plainToolXp(t, n);
};
const plainTalkGain = talkGain;
talkGain = (who, effect, again) => plainTalkGain(who, effect, again) + (effect === 2 && s.t >= 690 && fundDone("lights") ? 1 : 0);
function fundPic(name, wide) {
  const c = document.createElement("canvas"), k = 2, [, x, y, w, h] = zoneArt[name], f = Math.min(wide / w, wide / h); c.width = c.height = wide * k; c.style.width = c.style.height = wide + "px"; c.className = "sitePic"; c.setAttribute("aria-hidden", "true");
  const img = townSheet("fund_props"), paint = () => c.getContext("2d").drawImage(img, x, y, w, h, (wide - w * f) * k / 2, (wide - h * f) * k / 2, w * f * k, h * f * k);
  img.naturalWidth ? paint() : img.addEventListener("load", paint, { once: true });
  return c;
}
// Cards under the farm goals (called by goalsApp).
function fundCards(paper) {
  const cards = shopEl("div", "siteCards"), on = s.fund.on;
  paper.append(shopRow("🏘 กองทุนหมู่บ้าน", "มอบแล้ว " + (fundGifts.length - fundLeft().length) + " / " + fundGifts.length), shopEl("p", "hint", "ของขวัญให้ทั้งหมู่บ้าน ไปดูของจริงได้ ทุกคนที่รู้จักสนิทขึ้น และได้ผลดีติดตัวตลอดไป"));
  for (const q of [...fundGifts].sort((a, b) => fundDone(a.id) - fundDone(b.id))) {
    const done = fundDone(q.id), busy = on?.[0] === q.id, el = shopEl("div", "siteCard fundCard" + (done ? " done" : busy ? " busy" : "")), pic = shopEl("div", "goalPic"), body = shopEl("div"), top = shopEl("div", "goalTop"), pct = Math.min(100, Math.floor(100 * s.money / q.cost));
    pic.append(fundPic(q.art, 92)); top.append(shopEl("strong", "", q.name), shopEl("span", "goalChip", done ? "✓ มอบแล้ว" : busy ? "เสร็จวันที่ " + on[1] : baht(q.cost)));
    body.append(top, shopEl("p", "", "✨ " + q.perk));
    if (done) body.append(shopEl("small", "", q.who + ": “" + q.thanks + "”"));
    else if (!busy) {
      const b = pageButton("มอบ " + baht(q.cost), () => { if (requireComputer()) goalsApp(giveFund(q.id)); }, true), row = shopEl("div", "goalDo"); b.disabled = !!on || s.money < q.cost; row.append(b);
      body.append(bar(pct), shopEl("small", "", "เก็บเงินได้ " + pct + "%"), row);
    }
    el.append(pic, body); cards.append(el);
  }
  paper.append(cards);
}
const dreamReminders = reminderLines;
reminderLines = function () {
  const out = dreamReminders(), g = hasBig("homestay") && s.stay.g;
  if (g && stayHere() && g.asks.some((a) => !a[2])) out.push("🧳 " + stayGuests[g.w].name + "ยังรอ " + g.asks.filter((a) => !a[2]).map((a) => itemInfo(a[0]).name).join(" ") + " (ถึงเช้าวันที่ " + g.to + ")");
  if (hasBig("flowers") && flowerFresh() < 2) out.push("🌼 ทุ่งดอกไม้เริ่มรก ไปดูแลหน่อย");
  return out;
};

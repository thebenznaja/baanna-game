// Morning newspaper: every Monday three papers arrive at the house. Each shows only its section and
// a teaser; the farmer picks one, reads the front page and that news comes true. An unpicked issue
// is picked at random the next morning. At most two news events run at once, so in practice the
// farm sees two or three events a month. Effects are looked up from the event table, so saves only
// keep {news, start, end} in s.events.
// The paper names are stand-ins for astra's mastheads (art/ART_TODO.md: news_papers).
const newsPapers = [
  { name: "เดลินา", tag: "ข่าวเช้าคนทำนา" },
  { name: "ไทยทุ่ง", tag: "ทุกเรื่องในท้องทุ่ง" },
  { name: "มติชาวนา", tag: "เศรษฐกิจและการเกษตร" },
];
const newsGovLoan = 3; // วงเงินกู้ ×3 ในข่าวรัฐบาลอัดฉีด (เปลี่ยนเป็น 10 ได้ที่นี่)
const newsMaxActive = 2, newsFirstDay = 8;
const herbCrops = [1, 2, 29, 30, 31, 32, 33, 34];
const fruitCrops = [6, 7, 8, 25];
// Sale scopes: all, crop, leafy, herb, fruit, rice, cool, egg, milk, fish, forage, goods, otop.
function newsScopeHas(scope, id) {
  const c = id[0] === "c" ? +id.slice(1) : -1;
  switch (scope) {
    case "all": return true;
    case "crop": return c >= 0;
    case "leafy": return leafyCrops.has(c);
    case "herb": return herbCrops.includes(c);
    case "fruit": return fruitCrops.includes(c) || id === "banana";
    case "rice": return c === 4 || c === 13 || id === "p5" || id === "p6";
    case "cool": return c >= 0 && crops[c][4] === 2;
    case "forage": return /^f[0-3]$/.test(id) || id === "banana";
    case "goods": return /^p[0-7]$/.test(id);
    case "otop": return id === "otop" || /^o[0-7]$/.test(id);
    case "animal": return id === "egg" || id === "milk" || id === "fish";
    default: return scope === id;
  }
}
const untilMonthEnd = () => { const r = realDate(); return new Date(Date.UTC(r.y, r.m + 1, 0)).getUTCDate() - r.d + 1; };
// sec: the section shown before picking; hint: the teaser; fx: what it does, for the front page.
// tone: good | bad | mixed. seasons: when it can appear (0 hot, 1 rainy, 2 cool). near: holidays that make it likelier.
const newsEvents = [
  { id: "govFund", sec: "การเงิน", hint: "ข่าวจากรัฐบาลถึงเกษตรกร…", tone: "good", days: untilMonthEnd,
    head: "รัฐบาลอัดฉีดเงินทุนเพื่อการเกษตร", body: "ครม. อนุมัติวงเงินพิเศษให้ธนาคารหมู่บ้านปล่อยกู้เกษตรกรปลอดดอกเบี้ยถึงสิ้นเดือน",
    fx: "วงเงินกู้ ×" + newsGovLoan + " และไม่มีดอกเบี้ยถึงสิ้นเดือน", mods: { loanLimit: newsGovLoan, interest: 0 } },
  { id: "vegShortage", sec: "เกษตร", hint: "ข่าวราคาผัก…", tone: "good", days: 10,
    head: "ผักใบขาดแคลน ราคาพุ่ง", body: "ผักบุ้ง กะหล่ำ ผักชี ขาดตลาด แม่ค้าตลาดสดบ่นหาของยาก", fx: "ผักใบขายได้ ×1.5", sell: [["leafy", 1.5]] },
  { id: "glut", sec: "เกษตร", hint: "ข่าวราคาพืชผล…", tone: "bad", days: 15,
    head: "สินค้าเกษตรล้นตลาด ราคาดิ่ง", body: "ผลผลิตออกพร้อมกันทั่วประเทศ ล้งกดราคารับซื้อ แต่สินค้าแปรรูปยังขายได้ปกติ",
    fx: "ผลผลิตสดทุกชนิด ×0.7 (สินค้าแปรรูปและ OTOP ไม่ลด)", sell: [["crop", 0.7]] },
  { id: "monsoon", sec: "อากาศ", hint: "พยากรณ์อากาศสัปดาห์นี้…", tone: "mixed", days: 3, seasons: [1],
    head: "มรสุมพาดผ่าน ฝนตกหนักสามวัน", body: "กรมอุตุฯ เตือนฝนตกหนักถึงหนักมาก ลมแรง กิ่งไม้หักโค่น",
    fx: "ฝนตก 3 วัน ไม่ต้องรดน้ำ • กิ่งไม้ร่วงเพิ่ม 3 เท่า", mods: { rain: 1, branches: 3 } },
  { id: "drought", sec: "อากาศ", hint: "พยากรณ์อากาศสัปดาห์นี้…", tone: "bad", days: 10, seasons: [0, 2],
    head: "ภัยแล้งรุนแรง ฝนทิ้งช่วง", body: "หลายอำเภอประกาศเขตภัยแล้ง เกษตรกรต้องสูบน้ำเข้าแปลงเอง",
    fx: "ไม่มีฝน 10 วัน • วันที่ดินแห้งเกรดตกเร็วขึ้น ×1.5 • ผักใบ ×1.2", mods: { rain: 0, dryPenalty: 1.5 }, sell: [["leafy", 1.2]] },
  { id: "otopFair", sec: "ภูมิภาค", hint: "ข่าวงานแสดงสินค้า…", tone: "good", days: 7,
    head: "งาน OTOP ประจำจังหวัดเปิดแล้ว", body: "ผู้คนแห่ซื้อสินค้าชุมชน ของติดดาวขายหมดทุกบูธ", fx: "สินค้า OTOP ×1.5", sell: [["otop", 1.5]] },
  { id: "eggShortage", sec: "เกษตร", hint: "ข่าวสินค้าปศุสัตว์…", tone: "good", days: 10,
    head: "ไข่ไก่ขาดตลาด", body: "ฟาร์มใหญ่ลดการผลิต ไข่ไก่ราคาขยับขึ้นทุกขนาด", fx: "ไข่ขายได้ ×1.6", sell: [["egg", 1.6]] },
  { id: "fertSpike", sec: "เศรษฐกิจ", hint: "ข่าวต้นทุนการผลิต…", tone: "bad", days: 10,
    head: "ปุ๋ยเคมีราคาพุ่งเท่าตัว", body: "วัตถุดิบนำเข้าแพง ร้านเกษตรปรับราคาปุ๋ย ชาวนาหันมาหมักปุ๋ยเอง",
    fx: "ปุ๋ยเคมีแพงขึ้น ×2 • ปุ๋ยหมักได้คะแนนดูแลเพิ่ม +5", mods: { fert: 2, compost: 5 } },
  { id: "healthTrend", sec: "สังคม", hint: "ข่าวกระแสใหม่ในเมือง…", tone: "good", days: 7,
    head: "กระแสอาหารสุขภาพมาแรง", body: "คนเมืองหันมากินสมุนไพรไทย ร้านอาหารสั่งกะเพรา ตะไคร้ ข่า เพิ่ม", fx: "สมุนไพร (พริก กะเพรา โหระพา ตะไคร้ ต้นหอม ผักชี ข่า ขิง) ×1.8", sell: [["herb", 1.8]] },
  { id: "rateHike", sec: "การเงิน", hint: "ข่าวจากธนาคาร…", tone: "bad", days: 15,
    head: "ธนาคารขึ้นดอกเบี้ยเงินกู้", body: "ธนาคารหมู่บ้านปรับอัตราดอกเบี้ยตามตลาด ลูกหนี้เดิมต้องจ่ายเพิ่ม", fx: "ดอกเบี้ยเงินกู้ ×2 (ไม่มีหนี้ไม่กระทบ)", mods: { interest: 2 } },
  { id: "riceExport", sec: "เศรษฐกิจ", hint: "ข่าวการค้าต่างประเทศ…", tone: "good", days: 15, near: ["ploughing"],
    head: "ข้าวไทยส่งออกพุ่ง", body: "ต่างประเทศสั่งข้าวหอมมะลิและข้าวเหนียวเพิ่ม โรงสีแย่งซื้อ", fx: "ข้าวและข้าวสาร ×1.4", sell: [["rice", 1.4]] },
  { id: "fruitExport", sec: "เศรษฐกิจ", hint: "ข่าวการค้าต่างประเทศ…", tone: "good", days: 10,
    head: "ผลไม้ไทยบุกตลาดจีน", body: "ล้งส่งออกตั้งโต๊ะรับซื้อผลไม้ถึงหน้าสวน", fx: "แตงโม แคนตาลูป สับปะรด สตรอว์เบอร์รี กล้วย ×1.4", sell: [["fruit", 1.4]] },
  { id: "schoolMilk", sec: "สังคม", hint: "ข่าวโรงเรียนในอำเภอ…", tone: "good", days: 10, near: ["children"],
    head: "โครงการนมโรงเรียนขยาย", body: "โรงเรียนทั่วอำเภอต้องการนมสดเพิ่ม สหกรณ์โคนมรับซื้อไม่อั้น", fx: "นม ×1.5", sell: [["milk", 1.5]] },
  { id: "seedSale", sec: "เกษตร", hint: "ข่าวร้านค้าในอำเภอ…", tone: "good", days: 7,
    head: "ร้านเมล็ดพันธุ์ลดล้างสต็อก", body: "ป้าแดงประกาศลดราคาเมล็ดทุกชนิดก่อนของใหม่เข้า", fx: "เมล็ดพันธุ์ลด 30%", mods: { seeds: 0.7 } },
  { id: "tourists", sec: "ภูมิภาค", hint: "ข่าวการท่องเที่ยว…", tone: "good", days: 7, near: ["songkran", "newyear"],
    head: "นักท่องเที่ยวแห่เที่ยวชุมชน", body: "รถทัวร์จอดเต็มลานวัด นักท่องเที่ยวตามหาของป่าและกล้วยพื้นบ้าน", fx: "ของป่าและกล้วย ×1.6", sell: [["forage", 1.6]] },
  { id: "cattleMarket", sec: "ภูมิภาค", hint: "ข่าวตลาดนัดในอำเภอ…", tone: "good", days: 7,
    head: "ตลาดนัดโค-กระบือคึกคัก", body: "พ่อค้าต่างจังหวัดมาเหมาซื้อสัตว์ ให้ราคาดีกว่าปกติ", fx: "ขายสัตว์ได้ราคา ×1.3", mods: { animalSell: 1.3 } },
  { id: "birdFlu", sec: "สังคม", hint: "ข่าวสุขภาพ…", tone: "bad", days: 10,
    head: "ข่าวไข้หวัดนกระบาดต่างจังหวัด", body: "ผู้บริโภคกังวล ยอดซื้อไข่ไก่ลดลงทั่วประเทศ แม้พื้นที่นี้ยังปลอดโรค", fx: "ไข่ขายได้ ×0.7", sell: [["egg", 0.7]] },
  { id: "pests", sec: "เกษตร", hint: "ข่าวเตือนเกษตรกร…", tone: "bad", days: 7, seasons: [1, 2],
    head: "หนอนกระทู้ระบาดหนัก", body: "เกษตรอำเภอเตือนให้ดูแลแปลงใกล้ชิด แปลงที่ขาดน้ำโดนหนอนกินหนักที่สุด", fx: "วันที่ดินแห้งเกรดตก ×2", mods: { dryPenalty: 2 } },
  { id: "heatwave", sec: "อากาศ", hint: "พยากรณ์อากาศสัปดาห์นี้…", tone: "mixed", days: 5, seasons: [0],
    head: "คลื่นความร้อนปกคลุมทั่วไทย", body: "อุณหภูมิทะลุ 40 องศา คนงานในไร่เหนื่อยง่าย ผักใบเหี่ยวขาดตลาด", fx: "หิวเร็วขึ้น ×1.4 • ผักใบ ×1.2", mods: { hunger: 1.4 }, sell: [["leafy", 1.2]] },
  { id: "coldSnap", sec: "อากาศ", hint: "พยากรณ์อากาศสัปดาห์นี้…", tone: "good", days: 7, seasons: [2],
    head: "อากาศหนาวจัดทั่วไทย", body: "ยอดดอยติดลบ นักท่องเที่ยวแห่ขึ้นเหนือ ผักเมืองหนาวขายดี", fx: "พืชฤดูหนาว ×1.3", sell: [["cool", 1.3]] },
  { id: "fuel", sec: "เศรษฐกิจ", hint: "ข่าวต้นทุนการผลิต…", tone: "bad", days: 10,
    head: "น้ำมันแพง ค่าขนส่งพุ่ง", body: "ล้งหักค่าขนส่งจากราคารับซื้อ อาหารสัตว์ปรับราคาตาม", fx: "ผลผลิตสด ×0.9 • อาหารสัตว์แพงขึ้น ×1.3 • น้ำมันแพงขึ้น ×1.4", mods: { feed: 1.3, fuel: 1.4 }, sell: [["crop", 0.9]] },
  { id: "freeFeed", sec: "เกษตร", hint: "ข่าวจากกรมปศุสัตว์…", tone: "good", days: 1,
    head: "กรมปศุสัตว์แจกอาหารสัตว์ฟรี", body: "เจ้าหน้าที่นำอาหารสัตว์มาแจกถึงบ้านเกษตรกร ชนิดละ 10 มื้อ", fx: "ได้อาหารสัตว์ทุกชนิดที่เลี้ยงอยู่ ชนิดละ 10 มื้อ",
    now() {
      const kinds = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 3], [6, 4]];
      let n = 0;
      for (const [k, food] of kinds) if (residents(k).length) { s.food[food] += 10; n++; }
      if (!n) s.food[2] += 10;
    } },
  { id: "dividend", sec: "การเงิน", hint: "ข่าวสหกรณ์ในหมู่บ้าน…", tone: "good", days: 1,
    head: "สหกรณ์ปันผลสมาชิก", body: "สหกรณ์การเกษตรมีกำไร แบ่งเงินปันผลให้สมาชิกทุกครัวเรือน", fx: "ได้เงินปันผล ฿300 + 2% ของเงินที่มี (สูงสุด ฿2,000)",
    now() { s.money += Math.min(2000, 300 + Math.floor(s.money * 0.02)); } },
  { id: "feedSale", sec: "เกษตร", hint: "ข่าวร้านค้าในอำเภอ…", tone: "good", days: 10,
    head: "อาหารสัตว์ลดราคา", body: "โรงงานอาหารสัตว์ผลิตเกิน ร้านน้าเปี๊ยกลดราคาทุกสูตร", fx: "อาหารสัตว์ลด 40%", mods: { feed: 0.6 } },
  { id: "templeFair", sec: "ภูมิภาค", hint: "ข่าวงานบุญในอำเภอ…", tone: "good", days: 7, near: ["loykrathong", "outlent", "songkran"],
    head: "งานวัดประจำปีคึกคัก", body: "ร้านค้าในงานวัดรับซื้อของแปรรูปไปขาย คนเที่ยวงานแน่นทุกคืน", fx: "สินค้าแปรรูป ×1.4", sell: [["goods", 1.4]] },
  { id: "fishDemand", sec: "เกษตร", hint: "ข่าวสินค้าปศุสัตว์…", tone: "good", days: 10, near: ["lent"],
    head: "ปลานิลขาดตลาด", body: "ร้านอาหารต้องการปลาสด พ่อค้าตระเวนรับซื้อถึงบ่อ", fx: "ปลานิล ×1.5", sell: [["fish", 1.5]] },
  { id: "mushrooms", sec: "ภูมิภาค", hint: "ข่าวจากป่าชุมชน…", tone: "good", days: 7, seasons: [1],
    head: "ฝนแรก เห็ดป่าออกดอกเต็มป่า", body: "ชาวบ้านเข้าป่าเก็บเห็ดและผักป่าได้มากที่สุดในรอบปี", fx: "ของป่าขึ้นเพิ่ม 2 เท่า", mods: { forage: 2 } },
  { id: "fakeOTOP", sec: "สังคม", hint: "ข่าวคุ้มครองผู้บริโภค…", tone: "bad", days: 10,
    head: "จับสินค้าปลอมแอบอ้าง OTOP", body: "ผู้บริโภคไม่มั่นใจ สหกรณ์ต้องลดราคารับซื้อสินค้าติดดาว", fx: "สินค้า OTOP ×0.8", sell: [["otop", 0.8]] },
  { id: "slump", sec: "เศรษฐกิจ", hint: "ข่าวเศรษฐกิจ…", tone: "bad", days: 7,
    head: "เศรษฐกิจซบเซา คนรัดเข็มขัด", body: "ยอดขายตลาดสดลดลง พ่อค้าแม่ค้ากดราคารับซื้อทุกอย่าง", fx: "ขายทุกอย่าง ×0.85", sell: [["all", 0.85]] },
  { id: "lottery", sec: "สังคม", hint: "ข่าวในหมู่บ้าน…", tone: "good", days: 5, near: ["newyear", "songkran"],
    head: "คนในหมู่บ้านถูกรางวัลใหญ่", body: "เงินสะพัดทั้งหมู่บ้าน ตลาดนัดคึกคัก ซื้อของไม่ต่อราคา", fx: "ขายทุกอย่าง ×1.15", sell: [["all", 1.15]] },
];
const newsById = (id) => newsEvents.find((e) => e.id === id);
const newsDays = (e) => (typeof e.days === "function" ? e.days() : e.days);

s.news ??= { issue: null, history: [] };
const activeNews = () => s.events.filter((e) => e.news && s.day >= e.start && s.day <= e.end).map((e) => newsById(e.news)).filter(Boolean);
// Product of an effect over the running news (1 when none).
function newsMod(key) {
  let m = 1;
  for (const e of activeNews()) if (e.mods && key in e.mods) m *= e.mods[key];
  return m;
}
// Added care points (compost) from running news.
function newsAdd(key) {
  let n = 0;
  for (const e of activeNews()) if (e.mods && key in e.mods) n += e.mods[key];
  return n;
}
// Forced weather: 1 rain, 0 dry, undefined when no news says so.
function newsRain() {
  for (const e of activeNews()) if (e.mods && "rain" in e.mods) return e.mods.rain;
}
eventMult = function (id) {
  let m = 1;
  for (const ev of s.events) {
    if (s.day < ev.start || s.day > ev.end) continue;
    if (ev.news) {
      for (const [scope, mult] of newsById(ev.news)?.sell || []) if (newsScopeHas(scope, id)) m *= mult;
    } else {
      const kind = id[0] === "c" ? "crop" : id === "egg" || id === "milk" ? "animal" : id;
      if (ev.scope === "all" || ev.scope === kind || ev.scope === id) m *= ev.mult;
    }
  }
  return Math.min(2, Math.max(0.5, m));
};

// Three different events for an issue, seeded by the day so a reload shows the same papers.
function rollIssue(day = s.day) {
  const rnd = wildRandom(day * 2246822519 + 97);
  const k = season(day), running = new Set(s.events.filter((e) => e.news && day <= e.end).map((e) => e.news));
  const recent = new Set(s.news.history.filter((h) => day - h.day < 28).map((h) => h.id));
  const soon = new Set();
  for (let d = day; d < day + 10; d++) for (const h of holidaysOn(d)) soon.add(h.id);
  const pool = newsEvents.filter((e) => (!e.seasons || e.seasons.includes(k)) && !running.has(e.id) && !recent.has(e.id));
  const weight = (e) => (e.near?.some((h) => soon.has(h)) ? 4 : 1);
  const pick = (list) => {
    const total = list.reduce((t, e) => t + weight(e), 0);
    let r = rnd() * total;
    for (const e of list) if ((r -= weight(e)) < 0) return e;
    return list[list.length - 1];
  };
  const out = [];
  const bad = pool.filter((e) => e.tone !== "good");
  if (bad.length) out.push(pick(bad));
  while (out.length < 3 && pool.length > out.length) {
    const e = pick(pool.filter((p) => !out.includes(p)));
    out.push(e);
  }
  // Shuffle so the bad one is not always first.
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out.map((e) => e.id);
}
function applyNews(id) {
  const e = newsById(id), days = Math.max(1, newsDays(e));
  s.events.push({ news: id, start: s.day, end: s.day + days - 1 });
  s.events = s.events.filter((ev) => ev.end >= s.day - 30);
  s.news.history.push({ id, day: s.day });
  s.news.history = s.news.history.slice(-20);
  e.now?.();
  save();
  return e;
}
function newsDue() {
  return s.day >= newsFirstDay && realDate().w === 1 && activeNews().length < newsMaxActive && s.news.issue?.day !== s.day;
}
// Morning: an unread issue from an earlier day is decided at random; then a new issue may arrive.
function newsMorning() {
  let text = "";
  const old = s.news.issue;
  if (old && !old.picked && old.day < s.day) {
    const id = old.papers[Math.floor(wildRandom(s.day * 911)() * old.papers.length)];
    old.picked = id;
    const e = applyNews(id);
    text += " • 📰 ไม่ได้อ่านหนังสือพิมพ์ ข่าวที่เกิดขึ้น: " + e.head;
  }
  if (newsDue()) {
    s.news.issue = { day: s.day, papers: rollIssue(), picked: null };
    text += " • 📰 หนังสือพิมพ์มาส่งที่บ้านแล้ว";
  }
  newsBadge();
  return text;
}
const plainMorningMarket = morningMarket;
morningMarket = function () {
  return plainMorningMarket() + newsMorning();
};

// --- Reading ---
const newsBtn = control("📰", () => newsOpen(), "newsBtn");
newsBtn.title = "หนังสือพิมพ์";
hudChips.append(newsBtn);
function newsUnread() {
  return !!s.news.issue && !s.news.issue.picked;
}
function newsBadge() {
  newsBtn.hidden = !newsUnread() && !activeNews().length;
  newsBtn.classList.toggle("unread", newsUnread());
}
function newsOpen() {
  if (newsUnread() && room !== 5) return say("📰 หนังสือพิมพ์วางอยู่ในบ้าน • เข้าบ้านเพื่ออ่าน");
  if (newsUnread()) return newsPick();
  newsList();
}
function newsDateText() {
  const t = realDate();
  return "วัน" + ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"][t.w] + "ที่ " + t.d + " " + thaiMonthNames[t.m] + " " + (t.y + 543);
}
function newsPick() {
  keys = {}; queue = []; panel.replaceChildren();
  const h = document.createElement("strong");
  h.textContent = "📰 หนังสือพิมพ์เช้านี้ • เลือกอ่าน 1 ฉบับ";
  panel.append(h);
  const note = document.createElement("p");
  note.textContent = "ข่าวในฉบับที่เลือกจะเกิดขึ้นจริงในเกม • เห็นแค่หัวข้อก่อนเปิดอ่าน • ไม่อ่านวันนี้ พรุ่งนี้จะสุ่มให้ 1 ฉบับ";
  panel.append(note);
  const row = document.createElement("div");
  row.className = "newsStack";
  s.news.issue.papers.forEach((id, i) => {
    const e = newsById(id), b = document.createElement("button");
    b.className = "newsFolded";
    b.innerHTML = '<span class="newsName"></span><small></small><span class="newsSec"></span><em></em>';
    b.children[0].textContent = newsPapers[i].name;
    b.children[1].textContent = newsPapers[i].tag;
    b.children[2].textContent = "หมวด" + e.sec;
    b.children[3].textContent = e.hint;
    b.onclick = () => { s.news.issue.picked = id; applyNews(id); newsBadge(); newsFront(i, e); };
    row.append(b);
  });
  panel.append(row);
  choice("อ่านทีหลัง", () => panel.close());
  if (!panel.open) panel.showModal();
}
function newsFront(paper, e) {
  keys = {}; queue = []; panel.replaceChildren();
  const page = document.createElement("article");
  page.className = "newsPage tone-" + e.tone;
  page.innerHTML = '<div class="newsHead"><span class="newsName"></span><small></small></div><div class="newsDate"></div><h2></h2><div class="newsArt"></div><p></p><div class="newsFx"><span class="newsFxTitle">ผลในเกม</span><span class="newsFxText"></span><small></small></div>';
  page.querySelector(".newsHead .newsName").textContent = newsPapers[paper].name;
  page.querySelector(".newsHead small").textContent = newsPapers[paper].tag;
  page.querySelector(".newsDate").textContent = newsDateText();
  page.querySelector("h2").textContent = e.head;
  page.querySelector(".newsArt").textContent = "ภาพข่าว: news_" + e.id;
  page.querySelector("p").textContent = e.body;
  page.querySelector(".newsFxText").textContent = e.fx;
  const ev = s.events.filter((x) => x.news === e.id).pop();
  page.querySelector(".newsFx small").textContent = e.now && newsDays(e) <= 1 ? "ได้รับทันที" :
    "นาน " + (ev.end - ev.start + 1) + " วัน ถึง " + thaiDateText(ev.end);
  panel.append(page);
  choice("รับทราบ", () => panel.close());
  if (!panel.open) panel.showModal();
}
function newsList() {
  farmDialog("📰 ข่าวที่กำลังมีผล", activeNews().length ? "ข่าวจากหนังสือพิมพ์ที่ยังมีผลอยู่" : "ไม่มีข่าวที่มีผลตอนนี้ • หนังสือพิมพ์มาส่งทุกวันจันทร์");
  for (const ev of s.events.filter((x) => x.news && s.day >= x.start && s.day <= x.end)) {
    const e = newsById(ev.news);
    if (e) farmRow(e.head + " • " + e.fx + " • ถึง " + thaiDateText(ev.end));
  }
}
newsBadge();

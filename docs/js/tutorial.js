// First seven days: a few short tasks a day that introduce the farm one part at a time.
// s.tut = { n: { task: times done }, paid: [days rewarded], seen, end }. Only new games get it; anyone can open it from วิธีเล่น.
if (!localStorage.baanNaPlay11 && s.day === 1) s.tut ??= { n: {}, paid: [] };
const goDesk = () => { panel.close(); goToDesk(); };
const tutDays = [
  { title: "แปลงผักแรก", who: "ป้าแดง", say: "เริ่มจากแปลงเล็ก ๆ ก่อนนะลูก สามต้นก็พอ", gift: "฿100", give: () => { s.money += 100; }, tasks: [
    ["till", 3, "พรวนดิน", "ถางหญ้าด้วยเคียว แล้วใช้จอบแตะพื้นใกล้ตัว", () => { panel.close(); equip(9); }],
    ["sow", 3, "หว่านเมล็ดผักบุ้ง", "กระเป๋า → เมล็ด → ผักบุ้ง แล้วแตะดินที่พรวน", () => { panel.close(); equipment(1); }],
    ["water", 3, "รดน้ำ", "ถือบัวรดน้ำ แตะต้นที่เพิ่งหว่าน", () => { panel.close(); equip(2); }]] },
  { title: "ดูแลตัวเองและเพื่อน", who: "น้าเปี๊ยก", say: "คนก็ต้องกิน หมาก็ต้องกินนะ", gift: "อาหารสุนัข 5 มื้อ", give: () => { s.food[2] += 5; }, tasks: [
    ["eat", 1, "กินข้าวที่โต๊ะ", "เข้าบ้าน แล้วแตะสำรับข้าว ข้าวเปล่ากินได้เสมอ"],
    ["pet", 1, "ดูแลลูกหมา", "ลูบหัว คุย หรือเติมรางในโรงเรือน", () => petsPage()],
    ["sleep", 1, "นอนที่เตียง", "เข้าบ้าน แตะเตียง นอนก่อนสี่ทุ่มฟื้นพลังเต็ม"]] },
  { title: "เก็บเกี่ยวและขาย", who: "เฮียชัย", say: "ผักบุ้งสองวันก็เก็บได้แล้ว เอามาขายสิ", gift: "฿150", give: () => { s.money += 150; }, tasks: [
    ["reap", 1, "เก็บผักที่โตแล้ว", "ถือตะกร้า แตะต้นที่พร้อมเก็บ", () => { panel.close(); equip(3); }],
    ["sell", 1, "ขายของที่คอมในบ้าน", "คอม → ล้งรับซื้อเฮียชัย", goDesk],
    ["seed", 1, "ซื้อเมล็ดรอบใหม่", "คอม → ร้านเมล็ดพันธุ์ป้าแดง ดูฤดูปลูกก่อนซื้อ", goDesk]] },
  { title: "ไปเที่ยวหมู่บ้าน", who: "บัว", say: "แวะมาคุยกันได้นะคะ อยู่ในหมู่บ้านนี่เอง", gift: "กล้วย 3 ลูก", give: () => addItem("bag", "banana", 3, "C", true), tasks: [
    ["village", 1, "เดินทางไปหมู่บ้าน", "เมนู → แผนที่หมู่บ้าน", () => villageMap()],
    ["talk", 1, "คุยกับชาวบ้าน 1 คน", "แตะตัวชาวบ้าน คำตอบที่ถูกใจได้หัวใจเพิ่ม"]] },
  { title: "ไม้ หิน และไก่ตัวแรก", who: "น้าเปี๊ยก", say: "อยากได้ไข่ต้องเลือกตัวเมียนะ", gift: "อาหารไก่ 5 มื้อ", give: () => { s.food[0] += 5; }, tasks: [
    ["wood", 1, "เก็บไม้ ไผ่ หรือหิน", "ใช้ขวานกับต้นไม้ ใช้ค้อนกับหิน", () => { panel.close(); equip(10); }],
    ["hen", 1, "ซื้อไก่ตัวเมีย", "คอม → ร้านสัตว์น้าเปี๊ยก โตแล้วออกไข่ทุกวัน", goDesk]] },
  { title: "งานของชาวบ้าน", who: "ผู้ใหญ่บ้าน", say: "ช่วยกันคนละไม้ละมือ หมู่บ้านก็อยู่ได้", gift: "ปุ๋ย 3 ถุง", give: () => addItem("bag", fertilizers[1].id, 3, "C", true), tasks: [
    ["orders", 1, "ดูใบสั่งของ", "คอม → ใบสั่งของชาวบ้าน ส่งตรงเวลาได้ราคาดี", goDesk],
    ["calendar", 1, "เปิดปฏิทิน", "แตะวันที่มุมขวาบน ดูวันหยุดและงานเทศกาล", () => calendarMenu()]] },
  { title: "วางแผนยาว ๆ", who: "ช่างภูผา", say: "อยากได้อะไรใหญ่ ๆ ก็ค่อย ๆ เก็บครับ", gift: "฿300", give: () => { s.money += 300; }, tasks: [
    ["goals", 1, "ดูเป้าหมายฟาร์ม", "คอม → เป้าหมายฟาร์ม", goDesk],
    ["trades", 1, "ดูอาชีพที่เรียนได้", "เมนู → อาชีพ", () => tradesMenu()]] },
];
const tutOn = () => !!s.tut && !s.tut.end;
const tutOpen = (d) => s.day > d; // day index d opens on day d + 1
const tutTaskDone = ([id, n]) => (s.tut.n[id] || 0) >= n;
const tutDayDone = (d) => tutDays[d].tasks.every(tutTaskDone);
const tutNow = () => tutDays.findIndex((_, d) => !s.tut.paid.includes(d)); // the first unfinished day
function tutMark(id, n = 1) {
  if (!tutOn()) return;
  const task = tutDays.flatMap((d) => d.tasks).find((x) => x[0] === id);
  if ((s.tut.n[id] || 0) >= task[1]) return;
  s.tut.n[id] = (s.tut.n[id] || 0) + n;
  tutCheck();
}
let tutBusy = false;
function tutCheck() {
  if (!tutOn() || tutBusy) return tutBadge();
  tutBusy = true;
  if (haveMat(0) + haveMat(2) + haveMat(5) > 0) s.tut.n.wood = 1;
  if (residents(0).some((p) => p.sex === "f")) s.tut.n.hen = 1;
  if (s.pets.some((p) => p && [p.fed, p.pat, p.talk].includes(s.day))) s.tut.n.pet = 1;
  tutDays.forEach((day, d) => {
    if (!tutOpen(d) || s.tut.paid.includes(d) || !tutDayDone(d)) return;
    s.tut.paid.push(d); day.give();
    tone(880, 0.12); tone(1320, 0.18, "sine", 0.1);
    say("📘 จบบท " + day.title + " • ได้" + day.gift);
    if (s.tut.paid.length === tutDays.length) { s.tut.end = s.day; s.money += 500; say("🎓 จบบทเรียน 7 วันแรกแล้ว • ได้ ฿500 จากผู้ใหญ่บ้าน"); }
  });
  tutBusy = false;
  tutBadge();
}
const tutBtn = control("", () => tutorialPage(), "tutBtn");
hudChips.append(tutBtn);
function tutBadge() {
  const d = tutOn() ? tutNow() : -1, show = d >= 0 && tutOpen(d);
  tutBtn.hidden = !show;
  if (show) tutBtn.textContent = "📘 " + tutDays[d].title + " " + tutDays[d].tasks.filter(tutTaskDone).length + "/" + tutDays[d].tasks.length;
}
function tutorialPage(pick) {
  s.tut ??= { n: {}, paid: [] };
  s.tut.seen = 1; tutCheck();
  const d = pick ?? (tutNow() < 0 ? tutDays.length - 1 : Math.min(tutNow(), Math.min(tutDays.length, s.day) - 1)), day = tutDays[d];
  const { paper, actions } = panelPage("บทเรียน 7 วันแรก", "tutView"), nav = shopEl("div", "tutDays"), head = shopEl("div", "morningHello"), words = shopEl("div");
  tutDays.forEach((_, i) => { const b = control(s.tut.paid.includes(i) ? "✓" : String(i + 1), () => tutorialPage(i)); b.disabled = !tutOpen(i); b.setAttribute("aria-label", "วันที่ " + (i + 1)); b.setAttribute("aria-pressed", String(i === d)); nav.append(b); });
  words.append(shopEl("h2", "", "วันที่ " + (d + 1) + " · " + day.title), shopEl("p", "", day.who + ": “" + day.say + "”"));
  head.append(npcFace(day.who, 72), words); paper.append(nav, head);
  for (const task of day.tasks) {
    const [id, n, name, how, go] = task, ok = tutTaskDone(task);
    paper.append(tradeRow(ok ? "✅" : "⬜", name + (n > 1 ? " " + Math.min(n, s.tut.n[id] || 0) + "/" + n : ""), how, !ok && go ? "พาไป" : "", "", go));
  }
  paper.append(shopRow("ทำครบได้", day.gift + (s.tut.paid.includes(d) ? " ✓ ได้แล้ว" : "")), shopEl("p", "hint", s.tut.end ? "เรียนจบแล้ว เปิดอ่านซ้ำได้ที่ ตั้งค่า → วิธีเล่น" : "ไม่ต้องรีบ บทที่ค้างทำวันไหนก็ได้ • จบครบ 7 บทได้อีก ฿500"));
  if (!s.tut.end) actions.append(pageButton("ข้ามบทเรียน", () => { if (!confirm("ข้ามบทเรียน? เปิดกลับมาดูได้ที่ ตั้งค่า → วิธีเล่น")) return; s.tut.end = -1; save(); tutBadge(); panel.close(); }));
  actions.append(pageButton("ไปทำเลย", () => panel.close(), true));
}

// --- Noticing what the farmer does ---
const tutWrap = (fn, id, when = () => true) => function (...a) { const r = fn.apply(this, a); if (when(a, r)) tutMark(id); return r; };
const performTaught = perform;
perform = function (x, y) {
  const k = K(x, y), a = s.tiles[k], was = a?.kind, wet = a?.wet, had = tool === 3 && was === "plant" ? countItem("bag", "c" + a.id) : -1, crop = a?.id;
  const r = performTaught(x, y), b = s.tiles[k];
  if (tutOn()) {
    if (tool === 9 && was !== "soil" && b?.kind === "soil") tutMark("till");
    if (was === "soil" && b?.kind === "plant") tutMark("sow");
    if (was === "plant" && !wet && b?.wet) tutMark("water");
    if (had >= 0 && countItem("bag", "c" + crop) > had) tutMark("reap");
  }
  return r;
};
eat = tutWrap(eat, "eat"); enterVillage = tutWrap(enterVillage, "village"); openTalk = tutWrap(openTalk, "talk"); ordersApp = tutWrap(ordersApp, "orders");
calendarMenu = tutWrap(calendarMenu, "calendar"); goalsApp = tutWrap(goalsApp, "goals"); tradesMenu = tutWrap(tradesMenu, "trades");
sleepDay = tutWrap(sleepDay, "sleep");
const logTradeTaught = logTrade;
logTrade = function (name, n, total) { logTradeTaught(name, n, total); if (name.startsWith("ขาย ")) tutMark("sell"); if (name.startsWith("ซื้อ เมล็ด")) tutMark("seed"); };
const saveTaught = save;
save = function (...a) { const r = saveTaught(...a); tutCheck(); return r; };
// The first page opens by itself when a new farm is entered from the title screen.
const enterGameTaught = enterGame;
enterGame = function () { enterGameTaught(); if (tutOn() && !s.tut.seen) tutorialPage(); };
const helpLesson = control("📘 บทเรียน 7 วันแรก", () => { help.close(); tutorialPage(); });
help.querySelector("button").before(helpLesson);
tutBadge();
if (sessionStorage.baanNaFreshFarm) { delete sessionStorage.baanNaFreshFarm; if (tutOn()) tutorialPage(); }

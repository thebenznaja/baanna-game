// Morning summary after sleeping: yesterday's money, what is ready, what is due, and what is coming.
// Layout of design 9.14 (panelPage in saveslots.js); the page before bed is there too.
s.ledger ??= { day: s.day, money: s.money };
const plainSleepDay = sleepDay;
sleepDay = function (passedOut = false) {
  const before = { day: s.day, money: s.ledger.day === s.day ? s.ledger.money : s.money };
  plainSleepDay(passedOut);
  const earned = s.money - before.money;
  s.ledger = { day: s.day, money: s.money };
  morningSummary(earned, passedOut);
};
function morningSummary(earned, passedOut) {
  const plants = Object.values(s.tiles).filter((t) => t.kind === "plant");
  const ready = plants.filter((p) => !p.wilted && p.age >= harvestDays(p)).length;
  const wilted = plants.filter((p) => p.wilted).length;
  const t = realDate(), lines = [];
  lines.push("เมื่อวาน " + (earned >= 0 ? "เงินเพิ่ม ฿" + earned : "ใช้ไป ฿" + -earned) + " • เงินตอนนี้ ฿" + s.money + (s.loan ? " • หนี้ ฿" + loanBalance() : ""));
  lines.push((passedOut ? "😵 หลับคาที่ " : "😴 ") + "พลังงาน " + s.energy + " • อิ่ม " + Math.round(s.full) + (rain() ? " • 🌧 ฝนตก ไม่ต้องรดน้ำ" : " • ☀️ ไม่มีฝน อย่าลืมรดน้ำ"));
  lines.push(...reminderLines());
  const idea = typeof morningIdea === "function" && !tutOn() && morningIdea();
  if (idea) lines.push(idea);
  for (const p of sickPets()) lines.push("🤒 " + p.name + " " + sickText(p));
  if (plants.length) lines.push("🌾 พร้อมเก็บ " + ready + " แปลง" + (wilted ? " • เหี่ยว " + wilted + " แปลง" : "") + " • ปลูกอยู่ " + plants.length + " แปลง");
  for (const o of s.orders?.list || []) if (o.due - s.day <= 2)
    lines.push("📋 ใบสั่งของ" + o.who + " " + itemInfo(o.id).name + " ×" + o.n + (o.due === s.day ? " ส่งวันนี้วันสุดท้าย" : " เหลือ " + (o.due - s.day) + " วัน"));
  if (typeof openContests === "function") for (const { c, day } of openContests()) if (day - s.day <= contestAnnounce)
    lines.push("🏆 " + c.name + " อีก " + (day - s.day) + " วัน" + ((s.contests.entries[contestKey(c, day)] || []).length ? " • ส่งแล้ว" : " • ยังไม่ได้ส่ง"));
  if (typeof activeNews === "function") for (const e of activeNews()) lines.push("📰 " + e.head + " • " + e.fx);
  if (typeof newsUnread === "function" && newsUnread()) lines.push("📰 หนังสือพิมพ์ฉบับใหม่รออยู่ในบ้าน");
  for (const h of holidaysOn()) if (!h.village) lines.push(h.icon + " วันนี้" + h.name);
  const { paper, actions } = panelPage("เช้าวันใหม่", "morningView"), hello = shopEl("div", "morningHello"), words = shopEl("div");
  words.append(shopEl("h2", "", "สวัสดีตอนเช้า " + farmName()), shopEl("p", "", "วัน" + ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"][t.w] + "ที่ " + t.d + " " + thaiMonthNames[t.m] + " · วันที่ " + s.day + " ของฟาร์ม"),
    shopEl("p", "", lines[0]), shopEl("small", "", prefs.auto ? "💾 บันทึกอัตโนมัติแล้ว" : ""));
  hello.append(farmerFace(s.outfit), words);
  paper.append(hello);
  for (const line of lines.slice(1)) paper.append(shopEl("div", "morningLine", line));
  panel.classList.add("daySummary");
  actions.append(pageButton("เริ่มวันใหม่", () => panel.close(), true));
  panel.addEventListener("close", () => panel.classList.remove("daySummary"), { once: true });
}

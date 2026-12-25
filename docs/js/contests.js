// Festival contests on real Thai holidays. Each is announced 14 days ahead; the farmer enters up to
// three items of the contest's kind at the computer until the day before, and the judges score them
// on the holiday morning against three village rivals. Grades score C 1, B 2, A 3, S 5, so a full
// S entry scores 15. Rivals grow stronger each game year. Entries are used up.
s.contests ??= { entries: {}, results: [] };
const contestDefs = [
  { id: "newyear", hol: "newyear", name: "ประกวดผักเมืองหนาวงานปีใหม่", judge: "เฮียชัย", scope: "cool", hint: "พืชฤดูหนาว" },
  { id: "children", hol: "children", name: "ประกวดไข่ นม และปลางานวันเด็ก", judge: "น้าเปี๊ยก", scope: "animal", hint: "ไข่ นม หรือปลานิล" },
  { id: "songkran", hol: "songkran", name: "ประกวดผลไม้งานสงกรานต์", judge: "ครูแอน", scope: "fruit", hint: "แตงโม แคนตาลูป สับปะรด สตรอว์เบอร์รี หรือกล้วย" },
  { id: "ploughing", hol: "ploughing", name: "ประกวดข้าวงานพืชมงคล", judge: "เฮียชัย", scope: "rice", hint: "ข้าวเปลือกหรือข้าวสาร" },
  { id: "lent", hol: "lent", name: "ประกวดผักสวนครัวงานเข้าพรรษา", judge: "ป้าแดง", scope: "leafy", hint: "ผักใบ" },
  { id: "outlent", hol: "outlent", name: "ประกวดสินค้าแปรรูปงานวัดออกพรรษา", judge: "ครูแอน", scope: "made", hint: "สินค้าแปรรูปหรือ OTOP" },
  { id: "loykrathong", hol: "loykrathong", name: "ประกวดกระทงใบตองงานลอยกระทง", judge: "ยายมา", scope: "f2", hint: "ใบตอง" },
];
const contestRivals = ["ลุงเพิ่ม", "ป้าสมศรี", "น้าบุญมี"];
const contestPoints = { C: 1, B: 2, A: 3, S: 5 };
const contestPrizes = [1500, 800, 400, 100];
const contestPlaces = ["🥇 ชนะเลิศ", "🥈 รองอันดับ 1", "🥉 รองอันดับ 2", "🎗 ชมเชย"];
const contestAnnounce = 14;
const contestFits = (c, id) => (c.scope === "made" ? newsScopeHas("goods", id) || newsScopeHas("otop", id) : newsScopeHas(c.scope, id));
function contestDay(c, from = s.day) {
  for (let d = from; d < from + 370; d++) if (holidaysOn(d).some((h) => h.id === c.hol)) return d;
  return null;
}
const contestKey = (c, day) => c.id + "-" + day;
const contestScore = (entry) => entry.reduce((t, u) => t + contestPoints[u.g], 0);
// Each rival enters three items; better grades come with each game year.
function rivalScores(c, day) {
  const rnd = wildRandom(day * 1103515245 + c.id.length * 7919 + 3), lift = Math.min(0.3, (gameYear(day) - 1) * 0.1);
  return contestRivals.map((name) => {
    let score = 0;
    for (let i = 0; i < 3; i++) {
      const r = rnd() + lift;
      score += r > 0.95 ? 5 : r > 0.7 ? 3 : r > 0.25 ? 2 : 1;
    }
    return { name, score };
  });
}
// Contest entries for the next 60 days, soonest first.
function openContests() {
  return contestDefs.map((c) => ({ c, day: contestDay(c) })).filter((x) => x.day !== null && x.day - s.day <= 60).sort((a, b) => a.day - b.day);
}
function bestUnits(c, n) {
  const pool = [];
  for (const w of ["bag", "store"]) for (const u of slotsOf(w)) if (contestFits(c, u.id)) pool.push({ w, u });
  pool.sort((a, b) => grades.indexOf(b.u.g) - grades.indexOf(a.u.g));
  const out = [];
  for (const { w, u } of pool) while (out.length < n && u.n - out.filter((x) => x.u === u).length > 0) out.push({ w, u });
  return out;
}
function enterContest(c, day) {
  const key = contestKey(c, day), entry = (s.contests.entries[key] ??= []);
  if (s.day >= day) return "หมดเวลาส่งแล้ว";
  const picks = bestUnits(c, 3 - entry.length);
  if (!picks.length) return "ไม่มี" + c.hint + "ในกระเป๋าหรือคลัง";
  for (const { w, u } of picks) {
    entry.push({ id: u.id, g: u.g });
    u.n--;
  }
  for (const w of ["bag", "store"]) s.inv[w] = s.inv[w].filter((u) => u.n > 0);
  save();
  return "ส่ง " + picks.length + " ชิ้นเข้า" + c.name;
}
function withdrawContest(c, day) {
  const key = contestKey(c, day), entry = s.contests.entries[key] || [];
  for (const u of entry) gainItem(u.id, 1, u.g);
  delete s.contests.entries[key];
  save();
}
function judgeContests() {
  let text = "";
  for (const c of contestDefs) {
    const key = contestKey(c, s.day), entry = s.contests.entries[key];
    if (!holidaysOn().some((h) => h.id === c.hol)) continue;
    if (s.contests.results.some((r) => r.key === key)) continue;
    if (!entry?.length) continue;
    const mine = contestScore(entry), rivals = rivalScores(c, s.day);
    const place = rivals.filter((r) => r.score > mine).length;
    const prize = contestPrizes[place];
    s.money += prize;
    if (place < 3) s.rel[c.judge] = Math.min(100, (s.rel[c.judge] || 0) + 5);
    s.contests.results.push({ key, id: c.id, day: s.day, place, score: mine, rivals: rivals.map((r) => r.score) });
    s.contests.results = s.contests.results.slice(-40);
    delete s.contests.entries[key];
    text += " • 🏆 " + c.name + ": " + contestPlaces[place] + " ได้ ฿" + prize;
  }
  // Announcements.
  for (const c of contestDefs) if (contestDay(c) === s.day + contestAnnounce) text += " • 📣 อีก " + contestAnnounce + " วัน" + c.name + " ส่งของที่คอม";
  return text;
}
const plainContestMorning = morningMarket;
morningMarket = function () {
  return plainContestMorning() + judgeContests();
};

function contestsApp(msg = "") {
  atComputer = true;
  farmDialog("🏆 งานประกวดตามเทศกาล • ฿" + s.money, msg || "ส่งของได้ 3 ชิ้นต่องาน จนถึงวันก่อนงาน ตัดสินเช้าวันงาน • คะแนน C 1 B 2 A 3 S 5 • รางวัล ฿1,500 / ฿800 / ฿400 ชมเชย ฿100 • ของที่ส่งใช้หมดไป");
  const list = openContests();
  if (!list.length) farmRow("ยังไม่มีงานประกวดใน 60 วันข้างหน้า");
  for (const { c, day } of list) {
    const entry = s.contests.entries[contestKey(c, day)] || [], left = day - s.day;
    const shown = entry.length ? entry.map((u) => itemInfo(u.id).name + " " + u.g).join(", ") + " = " + contestScore(entry) + " คะแนน" : "ยังไม่ได้ส่ง";
    farmRow("🏆 " + c.name + " • " + thaiDateText(day) + (left ? " (อีก " + left + " วัน)" : " (วันนี้)") + " • ส่ง: " + c.hint + " • " + shown,
      left > 0 ? [
        ...(entry.length < 3 ? [["ส่งของดีที่สุด", () => { if (!requireComputer()) return; contestsApp(enterContest(c, day)); }]] : []),
        ...(entry.length ? [["ถอนคืน", () => { withdrawContest(c, day); contestsApp("ถอนของคืนเข้ากระเป๋าแล้ว"); }]] : []),
      ] : []);
  }
  const won = s.contests.results.slice(-6).reverse();
  if (won.length) farmRow("ผลที่ผ่านมา • " + won.map((r) => contestPlaces[r.place] + " " + contestDefs.find((c) => c.id === r.id).name + " (" + thaiDateText(r.day) + ")").join(" • "));
  shopDone();
}
shops.splice(shops.findIndex((x) => x.id === "status"), 0,
  { id: "contests", icon: "🏆", name: "งานประกวดตามเทศกาล", who: "", what: "ส่งผลผลิตเกรดดีเข้าประกวด ชิงรางวัล", open: () => contestsApp() });

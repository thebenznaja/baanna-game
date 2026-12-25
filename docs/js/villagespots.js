// Something to do at each village place, once a day (fishing: a few times). A button appears near the place.
// All of it takes time or energy; nothing is bought or sold here, that stays at the house computer.
s.spots ??= {};
const spotJobs = {
  temple: { icon: "🪷", label: "ทำบุญ", about: "ถวายอาหาร 1 อย่าง วันนี้คำตอบที่ถูกใจได้แต้มเพิ่ม 1", run: () => makeMerit() },
  library: { icon: "📖", label: "อ่านหนังสือ", about: "ใช้ 45 นาที ได้ 8 XP ให้เครื่องมือที่เลือก", minutes: 45, run: () => readBook() },
  park: { icon: "🍃", label: "นั่งพัก", about: "ใช้ 30 นาที พลังงาน +20", minutes: 30, run: () => restInPark() },
  beach: { icon: "🎣", label: "ตกปลา", about: "วันละ 2 ครั้ง ใช้ 20 นาทีและพลังงาน 4 กดให้ตรงจังหวะ", minutes: 20, energy: 4, times: 2, run: () => goFishing() },
  cave: { icon: "🧺", label: "หาของป่า", about: "ใช้ 40 นาทีและพลังงาน 6 ได้ของป่า 3 ชิ้น", minutes: 40, energy: 6, run: () => gatherWild() },
  square: { icon: "📌", label: "กระดานข่าว", about: "ดูข่าว งานประกวด และวันเกิดที่ใกล้ถึง", free: true, run: () => noticeBoard() },
};
// Lending a hand: one helper job a day in the whole village. [person, label, what they give, count]
const helpJobs = {
  market: ["ป้าแดง", "ช่วยยกของ", "c31", 1], dairy: ["ลิน", "ช่วยล้างคอก", "milk", 1], bakery: ["บัว", "ช่วยห่อขนม", "banana", 2],
  workshop: ["ช่างภูผา", "ช่วยเลื่อยไม้", "m0", 8], coop: ["ครูแอน", "ช่วยติดฉลาก", "p0", 1], garden: ["มะลิ", "ช่วยรดดอกไม้", "f2", 6],
};
for (const [place, [who, label, id, n]] of Object.entries(helpJobs))
  spotJobs[place] = { icon: "🤝", label, about: "ช่วย" + who + " 30 นาที พลังงาน 5 ได้" + itemInfo(id).name + " ×" + n + " และหัวใจ (ช่วยได้วันละ 1 ที่)", minutes: 30, energy: 5, help: true, run: () => helpOut(place) };
const spotKey = (place) => (spotJobs[place].help ? "help" : place);
function spotUsed(place) {
  const u = s.spots[spotKey(place)];
  return u && u[0] === s.day ? u[1] : 0;
}
// "" when it can be done now, otherwise the reason.
function spotBlock(place) {
  const j = spotJobs[place];
  if (j.free) return "";
  if (spotUsed(place) >= (j.times || 1)) return j.help ? "วันนี้ช่วยงานไปแล้ว พรุ่งนี้มาใหม่นะ" : "วันนี้ทำครบแล้ว พรุ่งนี้มาใหม่นะ";
  if (j.energy && s.energy < j.energy) return "ต้องมีพลังงาน " + j.energy;
  if (j.minutes && s.t + j.minutes >= 1075) return "ดึกเกินไปแล้ว";
  if (j.help && placeOf(helpJobs[place][0]) !== place) return helpJobs[place][0] + "ไม่อยู่ตอนนี้ กลับมาใหม่นะ";
  return "";
}
function spotSpend(place) {
  const j = spotJobs[place];
  s.spots[spotKey(place)] = [s.day, spotUsed(place) + 1];
  s.energy -= j.energy || 0;
  s.t += j.minutes || 0;
  save();
}
function doSpot(place) {
  const why = spotBlock(place);
  if (why) return say(why);
  keys = {}; queue = []; talkGoal = null;
  spotJobs[place].run();
}
// What the button offers here: the nearest thing in a room, a door, or something to do outside.
function spotOffer() {
  if (!town) return null;
  if (hall) {
    const p = nearProp();
    return p && { key: hall + p.name, text: p.icon + " " + p.name, done: !!propBlock(p), run: () => useProp(p) };
  }
  const [u, v] = townUnit(s.x, s.y);
  let k = "", far = 60;
  for (const key of new Set([...Object.keys(spotJobs), ...Object.keys(townRooms)])) { const p = townPlaces[key], d = Math.hypot(p.x - u, (p.y - v) * 1.6); if (d < far) { far = d; k = key; } }
  if (!k) return null;
  if (townRooms[k]) return { key: k, text: doorMark(k) + " เข้า" + townPlaces[k].name, done: doorMark(k) !== "🚪", run: () => enterHall(k) };
  return { key: k, text: spotJobs[k].icon + " " + spotJobs[k].label, done: !!spotBlock(k), run: () => doSpot(k) };
}
const spotBtn = control("", () => spotOffer()?.run(), "spotBtn");
spotBtn.className = "gold"; spotBtn.hidden = true;
document.body.append(spotBtn);
let spotShown = "";
const spotDraw = drawTown;
drawTown = function () { spotDraw(); showOffer(); };
function showOffer() {
  const o = spotOffer(), look = o ? o.key + o.done : "";
  if (look === spotShown) return;
  spotShown = look;
  spotBtn.hidden = !o;
  if (!o) return;
  spotBtn.textContent = o.text;
  spotBtn.classList.toggle("done", o.done); spotBtn.classList.toggle("live", !!o.live);
}
const spotLeave = leaveVillage;
leaveVillage = function (...a) { const r = spotLeave(...a); spotBtn.hidden = true; spotShown = ""; return r; };

// A small page used by every activity.
function spotPage(title, text) {
  panel.replaceChildren();
  const view = shopEl("div", "jadeView spotView"), head = shopEl("div", "shopHead"), names = shopEl("div"), body = shopEl("div", "spotBody");
  names.append(shopEl("strong", "", title), shopEl("small", "", text));
  head.append(names, closeButton());
  view.append(head, body); panel.append(view);
  if (!panel.open) panel.showModal();
  return body;
}
function spotGive(id, n, g = "C") {
  const got = addItem("bag", id, n, g);
  return itemInfo(id).name + (g === "C" ? "" : " เกรด " + g) + " ×" + got + (got < n ? " (กระเป๋าเต็ม)" : "");
}

const meritOk = (id) => /^c\d+$/.test(id) || ["egg", "milk", "banana", "f0", "f1", "f3"].includes(id) || /^p\d$/.test(id);
const meritToday = () => s.npc.merit === s.day;
function makeMerit() {
  const body = spotPage("🪷 ทำบุญที่วัด", spotJobs.temple.about), row = shopEl("div", "giftRow");
  for (const id of [...new Set(s.inv.bag.map((u) => u.id))].filter(meritOk)) {
    const b = control("", () => {
      if (spotBlock("temple") || !removeItem("bag", id, 1)) return;
      s.npc.merit = s.day; spotSpend("temple"); panel.close(); tone(660, 0.3);
      say("🪷 ถวาย" + itemInfo(id).name + "แล้ว ใจเบาขึ้นทั้งวัน");
    });
    b.className = "giftBtn"; b.append(itemArt(id, 44), shopEl("span", "", itemInfo(id).name + " ×" + countItem("bag", id)));
    row.append(b);
  }
  body.append(row.children.length ? row : shopEl("p", "", "ในกระเป๋ายังไม่มีอาหารที่ถวายได้"));
}
function readBook() {
  const body = spotPage("📖 ห้องสมุด", spotJobs.library.about), row = shopEl("div", "spotRow");
  for (const t of skillTools) {
    const b = control("", () => { if (spotBlock("library")) return; spotSpend("library"); panel.close(); say("📖 อ่านเรื่อง" + gear[t] + "จบแล้ว ได้ 8 XP"); addXp(t, 8); });
    b.className = "gold"; b.append(toolIcon(t, 0, 40), shopEl("span", "", gear[t]), shopEl("small", "", "ระดับ " + skillLevel(t)));
    row.append(b);
  }
  body.append(row);
}
function restInPark() {
  if (s.energy >= maxEnergy()) return say("พลังงานเต็มแล้ว เดินเล่นต่อได้เลย");
  spotSpend("park");
  s.energy = Math.min(maxEnergy(), s.energy + 20);
  say("🍃 นั่งฟังเสียงน้ำ พลังงานเป็น " + s.energy);
}
function gatherWild() {
  if (usedSlots("bag") >= slotCapacity("bag")) return say("กระเป๋าเต็ม จัดของก่อนนะ");
  const rnd = talkRandom("cave" + s.day), got = {};
  for (let i = 0; i < 3; i++) { const id = ["f0", "f1", "f2", "f3", "m4"][Math.floor(rnd() * 5)]; got[id] = (got[id] || 0) + 1; }
  spotSpend("cave");
  say("🧺 ได้" + Object.entries(got).map(([id, n]) => spotGive(id, n)).join(" • "));
}
function helpOut(place) {
  const [who, , id, n] = helpJobs[place];
  if (!roomFor("bag", id, n)) return say("กระเป๋าเต็ม จัดของก่อนนะ");
  known(who); spotSpend(place); addRel(who, 2);
  if (folk[who]) { folk[who].act = 2; folk[who].until = performance.now() + 3500; }
  say("🤝 " + who + "ให้" + spotGive(id, n) + " • ♥ +2");
}
function noticeBoard() {
  const body = spotPage("📌 กระดานข่าวหมู่บ้าน", thaiDateText() + " · " + (rain() ? "ฝนตก" : "อากาศดี"));
  const line = (icon, title, text) => { const r = shopEl("div", "spotNote"); r.append(shopEl("span", "", icon), shopEl("strong", "", title), shopEl("small", "", text)); body.append(r); };
  for (const e of activeNews()) line("📰", e.head, e.fx);
  for (const { c, day } of openContests()) if (day - s.day <= 30) line("🏆", c.name, "อีก " + (day - s.day) + " วัน • ใช้" + c.hint);
  for (let d = 0; d < 14; d++) for (const who of villagerNames) if (birthdayOf(who, s.day + d)) line("🎂", "วันเกิด" + who, d ? "อีก " + d + " วัน" : "วันนี้");
  for (const h of holidaysOn()) line(h.icon, h.name, "วันนี้");
  if (!body.children.length) body.append(shopEl("p", "", "วันนี้ไม่มีประกาศใหม่"));
}

// --- Fishing: stop the float inside the green band; the middle of it lands a better fish. ---
let fishRun = null;
const fishAt = (ms) => { const f = (ms / 1100) % 2; return f < 1 ? f : 2 - f; };
function fishGrade(at, zone) {
  const off = Math.abs(at - zone);
  return off < 0.025 ? "S" : off < 0.055 ? "A" : off < 0.09 ? "B" : off < 0.13 ? "C" : "";
}
function goFishing() {
  if (!roomFor("bag", "fish")) return say("กระเป๋าเต็ม จัดของก่อนนะ");
  const body = spotPage("🎣 ท่าเรือ", "กดเมื่อทุ่นอยู่ในแถบเขียว ยิ่งตรงกลางปลายิ่งเกรดดี"), track = shopEl("div", "fishTrack"), band = shopEl("i"), float = shopEl("span", "", "🎣"), pull = control("ดึงเบ็ด!", () => pullFish());
  spotSpend("beach");
  const zone = 0.2 + talkRandom("fish" + s.day + spotUsed("beach"))() * 0.6;
  band.style.left = (zone - 0.13) * 100 + "%";
  track.append(band, float); pull.className = "primary";
  body.append(track, pull); pull.focus();
  const run = fishRun = { zone, start: performance.now() };
  (function move() { if (fishRun !== run || !panel.open) return; float.style.left = fishAt((performance.now() - run.start) * (run.speed || 1)) * 100 + "%"; requestAnimationFrame(move); })();
}
function pullFish(at = fishRun && fishAt((performance.now() - fishRun.start) * (fishRun.speed || 1))) {
  if (!fishRun) return;
  const { id = "fish", roll = 0, zone, wide = 1 } = fishRun, g = fishGrade(zone + (at - zone) * wide, zone), cm = g && fishSize(id, roll, g);
  fishRun = null;
  const left = spotJobs.beach.times - spotUsed("beach"), body = panel.querySelector(".spotBody");
  body.querySelector(".primary").remove();
  body.append(shopEl("p", "fishDone", g ? "ได้" + spotGive(id, 1, g) + " ยาว " + cm + " ซม.!" : "ปลาหลุดไปแล้ว ไว้ลองใหม่"));
  if (g) { tone(880, 0.2); const art = itemArt(id, 96), more = dexAdd(id, cm); art.classList.add("fishArt"); body.querySelector(".fishDone").before(art); if (more) body.append(shopEl("p", "fishNew", more)); }
  save();
  const again = control(left > 0 ? "ตกอีกครั้ง (เหลือ " + left + ")" : "เก็บเบ็ด", () => { panel.close(); if (left > 0) doSpot("beach"); });
  again.className = "primary"; body.append(again); again.focus();
}

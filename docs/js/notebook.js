// Goals notebook: what is worth doing next, worked out from the farm itself, and long-term milestones with small rewards.
// s.note = { ok: { id: day reached }, got: [ids rewarded], earn: what the last mornings brought in }
s.note ??= { ok: {}, got: [], earn: [] };
const noteEarn = () => (s.note.earn.length ? s.note.earn.reduce((a, b) => a + b, 0) / s.note.earn.length : 0);
const farmOnly = (fn) => () => { if (town) { panel.close(); return say("เรื่องนี้ต้องทำที่ฟาร์ม • กลับบ้านก่อน"); } fn(); };
const cropsReady = () => Object.values(s.tiles).filter((t) => t.kind === "plant" && !t.wilted && t.age >= harvestDays(t)).length;
// The next thing to save for: the cheapest farm goal that can be ordered, then the village fund.
function nextSaving() {
  const g = bigGoals.filter((q) => !s.big[q.id] && !q.need?.()).sort((a, b) => a.cost.money - b.cost.money)[0];
  if (g) { const c = thrift(g.cost); return { icon: g.icon, name: g.name, cost: c.money, mats: c.mats.filter(([i, n]) => haveMat(i) < n).map(([i, n]) => materialNames[i] + "อีก " + (n - haveMat(i))) }; }
  const f = !s.fund.on && fundLeft()[0];
  return f ? { icon: "🏘", name: f.name + "ให้หมู่บ้าน", cost: f.cost, mats: [] } : null;
}
// Each idea: [weight, icon, title, why, button, action, urgent].
function ideas() {
  const out = [], add = (...a) => out.push(a), days = Math.round(noteEarn());
  if (tutOn() && tutNow() >= 0 && tutOpen(tutNow())) add(100, "📘", "ทำบทเรียนต่อ", tutDays[tutNow()].title, "เปิดบทเรียน", () => tutorialPage(), 1);
  const ripe = cropsReady(), sick = sickPets();
  if (sick.length) add(95, "🤒", sick[0].name + (sick.length > 1 ? " และอีก " + (sick.length - 1) + " ตัว" : "") + "ป่วย", "ให้ยาแล้วหายเร็วขึ้น ระหว่างนี้ไม่ให้ผลผลิต", "ไปดู", farmOnly(() => petsPage()), 1);
  if (ripe) add(90, "🌾", "เก็บผัก " + ripe + " แปลง", "โตเต็มที่แล้ว ปล่อยไว้นานจะเหี่ยว", "ถือตะกร้า", farmOnly(() => { panel.close(); equip(3); }), 1);
  const order = s.orders.list.find((o) => orderHave(o) >= o.n);
  if (order) add(88, "📋", "ส่งของให้" + order.who, itemInfo(order.id).name + " ×" + order.n + " มีครบแล้ว ได้ " + baht(order.pay), "ไปที่คอม", farmOnly(goDesk), 1);
  if (hasBig("homestay") && stayHere() && s.stay.g.asks.some(stayCan)) add(87, "🧳", "ยกของไปให้แขก", stayGuests[s.stay.g.w].name + "รออยู่ที่โฮมสเตย์", "ไปหาแขก", farmOnly(() => { panel.close(); s.bigSites.homestay ? goSite("homestay") : stayPage(); }), 1);
  if (hasBig("paddy") && (paddyTask() >= 0 || (s.paddy && paddyAge() >= paddyDays) || (!s.paddy && !s.big.paddy.idle))) add(80, "🌾", s.paddy ? "ไปดูนา" : "นาว่างอยู่", s.paddy ? "ถึงเวลาทำงานในนาแล้ว" : "ดำนารอบใหม่ได้ ถ้าถึงฤดู", "ไปที่นา", farmOnly(() => { panel.close(); s.bigSites.paddy ? goSite("paddy") : paddyPage(); }), 1);
  if (s.loan && s.loan.due - s.day <= 7) add(86, "🏦", "หนี้ใกล้ครบกำหนด", "ต้องจ่าย " + baht(loanBalance()) + " ภายใน " + Math.max(0, s.loan.due - s.day) + " วัน", "ไปที่คอม", farmOnly(goDesk), 1);
  // Growing the farm.
  const save_ = nextSaving();
  if (save_) {
    const left = save_.cost - s.money, wait = left > 0 ? "เหลืออีก " + baht(left) + (days > 50 ? " ราว " + Math.ceil(left / days) + " วัน" : "") : "เงินพอแล้ว" + (save_.mats.length ? " • ขาด" + save_.mats.join(" ") : " สั่งได้เลย");
    add(left <= 0 && !save_.mats.length ? 78 : 60, save_.icon, (left > 0 ? "เก็บเงินไป" : save_.mats.length ? "เตรียมวัสดุทำ" : "สั่งทำ") + save_.name, wait, "ไปที่คอม", farmOnly(goDesk));
  }
  const at = activeStories().find(isChapter) || (nextChapter() && canStart(nextChapter().id) && nextChapter().id) || activeStories()[0] || villagerNames.flatMap(talesOf).find(canStart);
  if (at) add(s.story.on[at] ? 66 : 70, "📖", "เรื่อง “" + (s.story.on[at] || !isChapter(at) ? sagaOf(at).name : "บทต่อไปในสมุด") + "”", s.story.on[at] ? stepText(at) : sagaOf(at).lead + "มีเรื่องอยากคุยด้วย", "ไปต่อ", () => goStory(at));
  if (typeof openContests === "function") {
    const c = openContests().find((x) => x.day - s.day <= 6 && !(s.contests.entries[contestKey(x.c, x.day)] || []).length && bestUnits(x.c, 1).length);
    if (c) add(74, "🏆", c.c.name + " อีก " + (c.day - s.day) + " วัน", "มีของส่งประกวดได้แล้ว", "ไปที่คอม", farmOnly(goDesk));
  }
  if (flowerSeason(s.day + 6) !== flowerSeason()) add(72, "🍃", "ฤดูกำลังจะเปลี่ยน", "อีกไม่ถึงสัปดาห์ เลือกเมล็ดของฤดูหน้าไว้ได้แล้ว", "ดูปฏิทิน", () => calendarMenu());
  const near = villagerNames.filter((w) => metWho(w) && !talkedToday(w) && (s.rel[w] || 0) < 100 && (s.rel[w] || 0) % 10 >= 6).sort((a, b) => s.rel[b] % 10 - s.rel[a] % 10)[0];
  if (near) add(58, "💞", "คุยกับ" + near, "อีกนิดเดียวจะถึง " + (npcHearts(near) + 1) + " หัวใจ", "ดูแผนที่", () => villageMap());
  const met = villagerNames.filter(metWho).length;
  if (s.day > 3 && met < 6) add(64, "🏘", "ไปทำความรู้จักชาวบ้าน", "รู้จักแล้ว " + met + " คน จาก " + villagerNames.length + " คน", "ดูแผนที่", () => villageMap());
  const up = skillTools.map((t) => { const lv = skillLevel(t), a = skillSteps[lv - 1] || 0, b = skillSteps[lv]; return b ? [t, (skillXp(t) - a) / (b - a), lv] : [t, 0, lv]; }).sort((a, b) => b[1] - a[1])[0];
  if (up[1] >= 0.7) add(50, "📈", skillName(up[0]) + "ใกล้ขึ้นระดับ " + (up[2] + 1), "ใช้อีกนิดเดียวก็ถึง", "ดูทักษะ", () => skillsMenu());
  const made = Object.keys(s.stations).length;
  if (s.day > 14 && !made) add(68, "🏭", "ลองแปรรูปของ", "ถาดตากหรือโอ่งหมัก ทำให้ผักราคาสูงขึ้น", "ไปที่คอม", farmOnly(goDesk));
  if (s.day > 10 && s.pets.filter(Boolean).length < 3) add(62, "🐔", "เลี้ยงไก่ตัวเมีย", "ออกไข่ให้ขายและทำกับข้าวทุกวัน", "ไปที่คอม", farmOnly(goDesk));
  if (s.day > 18 && !Object.keys(trades).some((id) => tradeLevel(id))) add(56, "🎓", "เรียนอาชีพแรก", "ช่างยนต์ พ่อครัว ช่างไม้ หรือหมอสัตว์", "ดูอาชีพ", () => tradesMenu());
  const dex = dexSets.map((q) => { const n = dexCount(q), p = q.perks.find(([k]) => n < k); return p && [q, p[0] - n, p[1]]; }).filter(Boolean).sort((a, b) => a[1] - b[1])[0];
  if (s.day > 12 && dex) add(dex[1] <= 2 ? 57 : 40, dex[0].icon, "เก็บ" + dex[0].name + "อีก " + dex[1] + " ชนิด", "จะได้: " + dex[2], "ดูสมุดสะสม", () => storyBook(2));
  return out.sort((a, b) => b[0] - a[0]);
}
// Up to two pressing things, then plans, five in all.
function topIdeas() {
  const all = ideas(), now = all.filter((q) => q[6]).slice(0, 2);
  return [...now, ...all.filter((q) => !q[6]).slice(0, 5 - now.length)];
}

// --- Milestones: [id, icon, name, now, goal, reward] ---
const noteCount = (fn) => villagerNames.filter(fn).length;
const milestones = [
  ["cash1", "💰", "มีเงินเก็บ ฿10,000", () => s.money, 10000, 300],
  ["cash2", "💰", "มีเงินเก็บ ฿100,000", () => s.money, 100000, 1500],
  ["big1", "🎯", "มีเป้าหมายฟาร์มชิ้นแรก", () => bigGoals.filter((q) => hasBig(q.id)).length, 1, 300],
  ["big6", "🎯", "มีเป้าหมายฟาร์ม 6 อย่าง", () => bigGoals.filter((q) => hasBig(q.id)).length, 6, 1000],
  ["bigall", "👑", "มีเป้าหมายฟาร์มครบทุกอย่าง", () => bigGoals.filter((q) => hasBig(q.id)).length, bigGoals.length, 3000],
  ["farm40", "📊", "ฟาร์มก้าวหน้า 40%", () => farmPct(), 40, 600],
  ["farm80", "📊", "ฟาร์มก้าวหน้า 80%", () => farmPct(), 80, 2000],
  ["pets", "🐄", "เลี้ยงสัตว์ 6 ตัว", () => s.pets.filter(Boolean).length, 6, 400],
  ["house", "🏠", "ขยายบ้านเต็มที่", () => s.buildLv[5], 3, 1000],
  ["skill", "📈", "เครื่องมือชิ้นหนึ่งถึงระดับ 5", () => Math.max(...skillTools.map(skillLevel)), 5, 600],
  ["skills", "📈", "เครื่องมือทุกชิ้นถึงระดับ 3", () => Math.min(...skillTools.map(skillLevel)), 3, 1000],
  ["trade", "🎓", "ชำนาญอาชีพหนึ่งเต็มขั้น", () => Math.max(...Object.keys(trades).map(tradeLevel)), 5, 1200],
  ["station", "🏭", "มีเครื่องแปรรูป 4 ชนิด", () => Object.keys(s.stations).length, 4, 500],
  ["cook", "🍳", "ทำกับข้าว 25 จาน", () => s.cooked, 25, 400],
  ["order", "📋", "ส่งใบสั่งของ 15 ใบ", () => s.orders.done, 15, 600],
  ["errand", "🤝", "ช่วยงานชาวบ้าน 15 ครั้ง", () => s.quests.done, 15, 500],
  ["prize", "🏆", "ชนะงานประกวด", () => s.contests.results.filter((r) => r.place === 1).length, 1, 800],
  ["met", "🏘", "รู้จักชาวบ้านครบทุกคน", () => noteCount(metWho), villagerNames.length, 500],
  ["pals", "💞", "มีเพื่อนสนิท 5 หัวใจ 6 คน", () => noteCount((w) => npcHearts(w) >= 5), 6, 1000],
  ["story1", "📖", "ฟื้นบ้านนาครบ 5 บท", () => mainStory.filter((c) => storyDone(c.id)).length, 5, 1000],
  ["story3", "🖋️", "เขียนสมุดจนจบทุกหน้า", () => mainStory.filter((c) => storyDone(c.id)).length, mainStory.length, 2500],
  ["fish", "🐟", "รู้จักปลา 12 ชนิด", () => dexCount(dexSets[0]), 12, 600],
  ["bugs", "🦋", "รู้จักแมลง 12 ชนิด", () => dexCount(dexSets[1]), 12, 600],
  ["cave", "💎", "ได้ของจากถ้ำ 12 ชนิด", () => dexCount(dexSets[2]), 12, 800],
  ["star", "🏡", "โฮมสเตย์ห้าดาว", () => (hasBig("homestay") ? stayStars() : 0), 5, 2000],
  ["fund", "🎁", "มอบกองทุนหมู่บ้านครบ 5 อย่าง", () => Object.keys(s.fund.done).length, fundGifts.length, 0],
  ["year", "🌏", "อยู่บ้านนาครบหนึ่งปี", () => s.day - 1, 365, 1500],
];
// Reached once is reached for good, even if the money is spent the next day.
function checkNotes() {
  for (const [id, , , now, goal] of milestones) if (!(id in s.note.ok) && now() >= goal) s.note.ok[id] = s.day;
  return milestones.filter(([id]) => id in s.note.ok && !s.note.got.includes(id));
}
function claimNote(id) {
  const m = checkNotes().find((q) => q[0] === id);
  if (!m) return 0;
  s.note.got.push(id); s.money += m[5]; tone(880, 0.12); tone(1320, 0.18, "sine", 0.1); save(); noteBadge();
  return m[5];
}
let noteTab = 0;
function notebook(tab = noteTab, msg = "") {
  noteTab = tab;
  const { paper, actions } = panelPage("สมุดเป้าหมาย", "tutView noteView"), wait = checkNotes(), tabs = shopEl("div", "noteTabs");
  ["วันนี้น่าทำอะไร", "เป้าหมายระยะยาว" + (wait.length ? " • รับได้ " + wait.length : "")].forEach((n, i) => { const b = control(n, () => notebook(i)); b.setAttribute("aria-pressed", String(i === tab)); tabs.append(b); });
  paper.append(tabs);
  if (msg) { const el = shopEl("p", "toast", msg); el.setAttribute("role", "status"); paper.append(el); }
  if (!tab) {
    if (noteEarn() > 50) paper.append(shopRow("เงินสด " + baht(s.money), "ช่วงนี้เพิ่มวันละราว " + baht(Math.round(noteEarn()))));
    const list = topIdeas();
    for (const [, icon, title, why, label, go, now] of list) {
      const row = shopEl("div", "noteRow" + (now ? " now" : "")), text = shopEl("div"), b = pageButton(label, go, !!now);
      text.append(shopEl("strong", "", title), shopEl("small", "", why)); row.append(shopEl("span", "noteIcon", icon), text, b); paper.append(row);
    }
    if (!list.length) paper.append(shopEl("p", "", "วันนี้ไม่มีอะไรค้าง เดินเล่นได้ตามสบาย"));
  } else {
    const rank = ([id]) => (s.note.got.includes(id) ? 2 : id in s.note.ok ? 0 : 1), part = ([id, , , now, goal]) => (id in s.note.ok ? 1 : now() / goal);
    paper.append(shopRow("ทำได้แล้ว", Object.keys(s.note.ok).length + " / " + milestones.length));
    for (const m of [...milestones].sort((a, b) => rank(a) - rank(b) || part(b) - part(a))) {
      const [id, icon, name, now, goal, pay] = m, got = s.note.got.includes(id), ok = id in s.note.ok, row = shopEl("div", "noteRow" + (got ? " done" : ok ? " now" : "")), text = shopEl("div");
      text.append(shopEl("strong", "", name));
      if (!ok) text.append(bar(100 * part(m)));
      text.append(shopEl("small", "", ok ? "ทำได้วันที่ " + s.note.ok[id] : Math.max(0, Math.floor(now())).toLocaleString("en-US") + " / " + goal.toLocaleString("en-US") + (pay ? " • รางวัล " + baht(pay) : "")));
      row.append(shopEl("span", "noteIcon", icon), text);
      if (ok) row.append(got ? shopEl("b", "", "✓") : pageButton(pay ? "รับ " + baht(pay) : "ปั๊มตรา", () => { const n = claimNote(id); notebook(1, "✓ " + name + (n ? " ได้ " + baht(n) : "")); }, true));
      paper.append(row);
    }
  }
  if (wait.length > 1 && tab) actions.append(pageButton("รับทั้งหมด " + baht(wait.reduce((a, m) => a + m[5], 0)), () => { const n = wait.reduce((a, m) => a + claimNote(m[0]), 0); notebook(1, "ได้ทั้งหมด " + baht(n)); }, true));
  actions.append(pageButton("กลับไปเล่นต่อ", () => panel.close(), !wait.length || !tab));
}
// A chip under the farmer, only while a reward waits (the lessons use that place first).
const noteBtn = control("", () => notebook(1), "noteBtn");
hudChips.append(noteBtn);
function noteBadge() { const n = checkNotes().length; noteBtn.hidden = !n || tutOn(); if (n) noteBtn.textContent = "📒 รับรางวัล " + n; }
panel.addEventListener("close", () => noteBadge());
const noteMorning = morningSummary;
morningSummary = function (earned, ...a) {
  s.note.earn = [...s.note.earn, Math.max(0, earned)].slice(-7);
  noteBadge();
  return noteMorning(earned, ...a);
};
// The morning page names one plan (summary.js).
function morningIdea() { const q = ideas().find((x) => !x[6]); return q ? "📒 วันนี้น่าทำ: " + q[2] + " • " + q[3] : ""; }
noteBadge();

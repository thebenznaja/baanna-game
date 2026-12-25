// Settling disagreements (disputes.js) and letters from the neighbours (letters.js).
//
// s.sides = { on: "" | { id, a, b, w: heard that side / the witness }, done: { id: [ending 0-3, day, told] }, next: day }
//   One case at a time. Hear both sides, ask the witness or not, then decide with either of them.
//   Endings: 0 side a, 1 side b, 2 half-way without the witness, 3 half-way knowing what the witness saw.
// s.post = { "who:0": [day, read, answer or -1] } ; 0 = letter at four hearts, 1 = at eight.
s.sides ??= { on: "", done: {}, next: 0 };
s.post ??= {};
const caseById = (id) => disputes.find((c) => c.id === id);
if (s.sides.on && !caseById(s.sides.on.id)) s.sides.on = "";
for (const id in s.sides.done) if (!caseById(id)) delete s.sides.done[id];
for (const key in s.post) if (!letters[key.split(":")[0]]?.[+key.split(":")[1]]) delete s.post[key];
const caseNow = () => s.sides.on && caseById(s.sides.on.id);
const caseHearts = [[4, -2], [-2, 4], [1, 1], [4, 4]], caseGap = 6, letterAt = [4, 8], letterGap = 2;

function morningCases() {
  const S = s.sides;
  if (S.on || s.day < S.next || s.day < 5) return;
  const c = disputes.find((q) => !S.done[q.id] && [q.a, q.b, q.wit].every(metWho) && npcHearts(q.a) >= 1 && npcHearts(q.b) >= 1);
  if (c) S.on = { id: c.id, a: 0, b: 0, w: 0 };
}
const lettersUnread = () => Object.keys(s.post).filter((k) => !s.post[k][1]);
function morningPost() {
  const last = Math.max(0, ...Object.values(s.post).map((q) => q[0]));
  if (s.day - last < letterGap && last) return;
  const due = [0, 1].flatMap((n) => villagerNames.filter((w) => !s.post[w + ":" + n] && npcHearts(w) >= letterAt[n] && w !== spouse() && (!n || s.post[w + ":0"]?.[1])).map((w) => w + ":" + n));
  if (due.length) s.post[shuffled(due, "post" + s.day)[0]] = [s.day, 0, -1];
}
const casesMorning = morningMarket;
morningMarket = function () { const r = casesMorning(); morningCases(); morningPost(); return r; };

// --- Talking about the case ---
function caseButtons(who) {
  const c = caseNow(), on = s.sides.on;
  if (!c) return [];
  const title = () => { scene.title = c.icon + " " + c.name; }, side = who === c.a ? "a" : who === c.b ? "b" : who === c.wit ? "w" : "";
  if (!side) return [];
  const hear = () => {
    title();
    storyLines({ a: c.sayA, b: c.sayB, w: c.sayWit }[side], () => {
      if (!on[side]) { on[side] = 1; save(); }
      scene.note = side === "w" ? "จดไว้แล้ว: เรื่องนี้มีทางที่สาม" : on.a && on.b ? "ฟังครบสองฝั่งแล้ว ตัดสินได้เลย" + (on.w ? "" : " หรือลองถาม" + c.wit + "ก่อน") : "ไปฟังฝั่ง" + (on.a ? c.b : c.a) + "ด้วย";
      backToHub(who);
    });
  };
  if (side === "w") return on.a || on.b ? [["⚖️ " + (on.w ? "ฟังอีกครั้ง: " : "ถามเรื่อง") + c.name, hear]] : [];
  if (!on[side]) return [["⚖️ " + c.name, hear]];
  if (!on.a || !on.b) return [["⚖️ ต้องฟังฝั่ง" + (on.a ? c.b : c.a) + "ก่อน", hear, true]];
  return [["⚖️ ตัดสินเรื่อง" + c.name, () => { title(); caseDecide(c, who); }]];
}
function caseDecide(c, who) {
  const list = [0, 1, s.sides.on.w ? 3 : 2].map((i) => [c.ends[i].ask, i]);
  ask(who, "ว่ายังไง... เราสองคนตกลงกันแล้วว่าจะฟังคุณ", shuffled(list, c.id + s.day), 0, ([, i]) => {
    const e = c.ends[i], [ha, hb] = caseHearts[i], got = { [c.a]: addRel(c.a, ha), [c.b]: addRel(c.b, hb) };
    s.sides.on = ""; s.sides.done[c.id] = [i, s.day, 0]; s.sides.next = s.day + caseGap;
    scene.who = e.who; scene.gain = got[e.who]; scene.note = [c.a, c.b].map((w) => w + " " + (got[w] > 0 ? "♥ +" + got[w] : got[w] < 0 ? "♥ " + got[w] : "♥ เท่าเดิม")).join(" • ") + " • " + hapGift(e.gift);
    save(); tone(660, 0.15); tone(880, 0.25, "sine", 0.12);
    tell(e.who, e.reply, i === 3 ? 1 : i === 2 ? 0 : 1, endTalk, i === 3 ? 5 : 4);
  });
}
const caseStoryButtons = storyButtons;
storyButtons = function (who) { return [...caseButtons(who), ...caseStoryButtons(who)]; };
// Some days later somebody tells how it turned out.
const caseMemory = memoryLine;
memoryLine = function (who) {
  const line = caseMemory(who);
  if (line) return line;
  for (const c of disputes) {
    const d = s.sides.done[c.id], later = d && c.ends[d[0]].later;
    if (!d || d[2] || later[0] !== who || s.day - d[1] < 3) continue;
    d[2] = 1; save();
    return [later[1], d[0] === 3 ? 1 : 0];
  }
  return null;
};
const caseNext = () => { const c = caseNow(), on = s.sides.on; return !c ? "" : !on.a ? c.a : !on.b ? c.b : !on.w && placeOf(c.wit) !== "home" ? c.wit : c.a; };
const caseText = () => { const c = caseNow(), on = s.sides.on; return !on.a || !on.b ? "ฟังให้ครบสองฝั่ง: " + (on.a ? "✓ " : "○ ") + c.a + "  " + (on.b ? "✓ " : "○ ") + c.b : "ตัดสินได้เลยกับ" + c.a + "หรือ" + c.b + (on.w ? " • รู้ทางที่สามแล้ว" : " • " + c.wit + "อาจรู้อะไรบางอย่าง"); };
const caseMark = questMark;
questMark = function (who) {
  const c = caseNow(), on = s.sides.on;
  return caseMark(who) || (c && ((who === c.a && (!on.a || on.b)) || (who === c.b && (!on.b || on.a)) || (who === c.wit && (on.a || on.b) && !on.w)) ? "!" : "");
};
const caseReminders = reminderLines;
reminderLines = function () {
  const out = caseReminders(), c = caseNow(), mail = lettersUnread();
  if (mail.length) out.push("✉️ มีจดหมายจาก" + mail.map((k) => k.split(":")[0]).join(" "));
  if (c) out.push("⚖️ " + c.a + "กับ" + c.b + "ขัดใจกันเรื่อง" + c.name);
  return out;
};

// --- Letters ---
function readLetter(key, back = false) {
  const [who, n] = key.split(":"), q = s.post[key], e = letters[who][+n];
  keys = {}; queue = []; panel.replaceChildren();
  const view = shopEl("div", "jadeView letterView"), head = shopEl("div", "shopHead"), names = shopEl("div"), sheetEl = shopEl("article", "letterPaper"), foot = shopEl("div", "letterAsk");
  names.append(shopEl("strong", "", "จดหมายจาก" + who), shopEl("small", "", thaiDateText(q[0]))); head.append(names, closeButton());
  sheetEl.append(npcFace(who, 64), ...e.text.split("\n").map((line) => shopEl("p", "", line)));
  const done = () => { const b = control("เก็บใส่กล่อง", () => (back || lettersUnread().length ? storyBook(3) : panel.close())); b.className = "primary"; return b; };
  if (e.ask && q[2] < 0) {
    foot.append(shopEl("p", "", "เขียนตอบว่า..."));
    for (const [text, effect] of shuffled(e.ask, key)) foot.append(control(text, () => {
      if (q[2] >= 0) return;
      q[1] = 1; q[2] = effect; addRel(who, hapHearts[effect]); save(); tone(620, 0.12); readLetter(key, back);
    }));
  } else {
    let note = "";
    if (!q[1]) { note = hapGift(e.gift); addRel(who, 2); q[1] = 1; save(); tone(660, 0.15); tone(880, 0.25, "sine", 0.12); }
    if (e.ask) {
      const mine = shopEl("div", "letterBack"), a = e.ask.find((x) => x[1] === q[2]);
      mine.append(shopEl("p", "", "คุณตอบว่า “" + a[0] + "”"), shopEl("p", "", who + ": " + e.back[2 - q[2]])); if (q[2]) mine.append(shopEl("small", "", "♥ +" + hapHearts[q[2]])); foot.append(mine);
    } else if (note) foot.append(shopEl("p", "letterGift", "แนบมาในซอง: " + note + " • ♥ +2"));
    foot.append(done());
  }
  view.append(head, sheetEl, foot); panel.append(view);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
const mailBtn = control("", () => { const k = lettersUnread()[0]; if (k) readLetter(k); }, "mailBtn");
mailBtn.className = "gold"; mailBtn.hidden = true;
document.body.append(mailBtn);
const mailVisitor = drawVisitor;
drawVisitor = function (list) {
  mailVisitor(list);
  const mail = visitBtn.hidden && !panel.open && !ride && !digging ? lettersUnread() : [];
  if (mailBtn.hidden !== !mail.length) { mailBtn.hidden = !mail.length; if (mail.length) mailBtn.textContent = "✉️ จดหมายจาก" + mail[0].split(":")[0]; }
};

// --- In the notebook: a page of letters, and the cases above the neighbours' stories ---
const caseBook = storyBook;
storyBook = function (tab = storyTab) {
  caseBook(tab);
  const view = panel.querySelector(".sagaView"), tabs = view?.querySelector(".bookTabs"), body = view?.querySelector(".sagaBody");
  if (!body) return;
  const n = lettersUnread().length, b = control("จดหมาย" + (n ? " " + n : ""), () => storyBook(3)); b.setAttribute("aria-pressed", String(tab === 3)); tabs.append(b);
  const card = (icon, title, lines, cls, act) => { const row = shopEl("article", "sagaCard " + cls), text = shopEl("div"); text.append(shopEl("strong", "", title), ...lines.map(([t, k = ""]) => shopEl("p", k, t))); row.append(typeof icon === "string" ? shopEl("span", "sagaIcon", icon) : icon, text); if (act) { act.className = "primary"; row.append(act); } return row; };
  if (tab === 1) {
    const c = caseNow(), out = [];
    if (c) out.push(card(c.icon, "ต้องตัดสิน: " + c.name, [[caseText(), "todo"]], "on", control("ไปหา" + caseNext(), () => { const to = placeOf(caseNext()); if (to === "home") return say("ตอนนี้เขากลับบ้านแล้ว พรุ่งนี้ค่อยไปหา"); if (!town && s.t >= townClose) return say("ดึกแล้ว พรุ่งนี้ค่อยไปหมู่บ้าน"); panel.close(); if (town && hall) leaveHall(); visitPlace(to); })));
    body.prepend(...out);
    for (const q of disputes) if (s.sides.done[q.id]) body.append(card(q.icon, q.a + " × " + q.b + " • " + q.name, [[q.ends[s.sides.done[q.id][0]].note, "quote"]], "done"));
  }
  if (tab === 3) {
    body.replaceChildren();
    const list = Object.keys(s.post).sort((x, y) => s.post[x][1] - s.post[y][1] || s.post[y][0] - s.post[x][0]);
    if (!list.length) body.append(card("✉️", "ยังไม่มีจดหมาย", [["สนิทกันถึง 4 หัวใจแล้ว เพื่อนบ้านจะเริ่มเขียนถึงเรา"]], "wait"));
    for (const k of list) { const [who, i] = k.split(":"), q = s.post[k]; body.append(card(npcFace(who, 52), who + (q[1] ? "" : " • ยังไม่ได้อ่าน"), [[letters[who][+i].text.split("\n")[1], "quote"]], q[1] ? "done" : "on", control(q[1] ? "อ่านอีกครั้ง" : "เปิดอ่าน", () => readLetter(k, true)))); }
  }
};
morningCases();

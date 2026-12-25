// Talking with the villagers: scenes with three answers (design 9.6), hearts, gifts, small errands,
// the relationship book (9.12) and the village map page (9.7). Words are in villagers.js.
//
// s.rel[who] is 0-100; ten points make one heart. The three answers of a talk look alike and are
// shuffled each day; only the person's character tells which one is right.
// s.npc[who] = { n: scored talks, day: last scored day, gift: last gift day, gifts: gift days of the
// last week, had: talks seen, ev: heart events seen, likes: { item id: reaction }, tip: 1 if someone
// told us about them, back: last day they gave us something, sea/wet: seasontalks.js }.
s.npc ??= { been: 0, who: {} };
s.npc.who ??= {};
s.quests ??= { day: 0, seq: 0, list: [], track: 0, done: 0 };
const talkPoints = { 2: 3, 1: 1, "-1": -2 }, giftPoints = { love: 6, like: 3, plain: 1, hate: -3 };
const eventAt = [2, 6, 9], questMax = 3;
const known = (who) => s.npc.who[who] ??= { n: 0, day: 0, gift: 0, gifts: [], had: [], ev: [], likes: {}, tip: 0, back: 0 };
const metWho = (who) => who in s.npc.who && !s.npc.who[who].heard; // heard: only talked about so far (townlife.js)
const npcHearts = (who) => Math.floor((s.rel[who] || 0) / 10);
let stageOf = (who) => { const h = npcHearts(who); return h >= 9 ? "คนสำคัญ" : h >= 6 ? "คนพิเศษ" : h >= 3 ? "เพื่อนสนิท" : h >= 1 ? "คนรู้จัก" : "เพิ่งเจอกัน"; };
const heartText = (who) => { const h = npcHearts(who); return "♥".repeat(h) + "♡".repeat(10 - h); };
const talkedToday = (who) => s.npc.who[who]?.day === s.day;
const birthdayOf = (who, day = s.day) => { const r = realDate(day), [m, d] = villagers[who].born; return r.m === m && r.d === d; };
function addRel(who, n) {
  const was = s.rel[who] || 0;
  s.rel[who] = Math.max(0, Math.min(100, was + n));
  return s.rel[who] - was;
}
// What an answer earns. A right one is worth 3, or 2 from six hearts on and for a talk heard before.
function talkGain(who, effect, again = false) {
  if (effect !== 2) return talkPoints[effect];
  return (again || npcHearts(who) >= 6 ? 2 : talkPoints[2]) + (meritToday() ? 1 : 0) + (typeof storyDone === "function" && storyDone("play") ? 1 : 0);
}
// A friend's weekly present is measured by its worth (tools/bot/village.js), so nobody hands out a fortune.
const presentWorth = (h) => (h >= 6 ? 80 : 45);
const presentCount = (id, h, worth = presentWorth(h)) => Math.max(1, Math.min(3, Math.floor(worth / Math.max(1, /^p/.test(id) ? goodsPrice(id, "C") : itemBase(id) || fishPrice))));
function traitsKnown(who) {
  const k = s.npc.who[who];
  if (!k) return 0;
  return Math.min(3, (k.n >= 1) + (k.n >= 3) + (k.n >= 6) + (k.tip ? 1 : 0));
}
// Same order for a whole day, different the next one.
function talkRandom(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; h = (h + 0x9e3779b9) | 0; return (h >>> 0) / 4294967296; };
}
function shuffled(list, seed) {
  const rnd = talkRandom(seed), out = list.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// --- Pictures ---
const womenFace = (who) => villagers[who].row === undefined;
function npcFace(who, size, mood = 0) {
  const v = villagers[who], el = shopEl("span", "npcFace"), women = womenFace(who);
  el.style.width = el.style.height = size + "px";
  el.style.backgroundImage = "url(assets/" + (women ? "npc_women" : v.kin ? "kin_faces" : "npc_faces") + ".webp)";
  el.style.backgroundSize = women ? "700% 100%" : v.kin ? "500% 300%" : "500% 800%";
  el.style.backgroundPosition = women ? (v.wrow / 6) * 100 + "% 0" : (mood / 4) * 100 + "% " + (v.row / (v.kin ? 2 : 7)) * 100 + "%";
  return el;
}

// Half-body portrait without a background, like the farmer's (tools/art/talkcut.py).
function talkBust(el, who, mood = 0) {
  const v = villagers[who], sheet = who === "บัว" ? ["npc_bua", 6, 1, { 1: 1, 2: 2 }[mood] || 0, 0] : womenFace(who) ? ["talk_women", 7, 1, v.wrow, 0] : v.kin ? ["talk_kin", 5, 3, mood, v.row] : ["talk_men", 5, 8, mood, v.row];
  const [name, cols, rows, x, y] = sheet;
  el.classList.add("bust"); el.classList.toggle("elder", name === "talk_men" || name === "talk_kin");
  el.dataset.who = who;
  el.style.backgroundImage = "url(assets/" + name + ".webp)";
  el.style.backgroundSize = cols * 100 + "% " + rows * 100 + "%";
  el.style.backgroundPosition = (x / (cols - 1)) * 100 + "% " + (rows > 1 ? (y / (rows - 1)) * 100 : 0) + "%";
}

// --- The scene ---
let scene = null; // { who, log, mode, mood, gain }
function openTalk(who) {
  const first = !metWho(who), k = known(who), v = villagers[who];
  scene = { who, log: [], gain: 0, mood: 0, place: town ? townPlaces[folk[who]?.place]?.name || "หมู่บ้าน" : room === 5 ? "บ้านของเรา" : v.at, at: room === 5 ? "farm" : folk[who]?.place || "square" };
  keys = {}; queue = [];
  save();
  for (const q of s.quests.list) if (q.k === "visit" && q.who === who) { finishQuest(q); scene.note = "ภารกิจสำเร็จ: " + questName(q) + " ได้ ฿" + q.pay; break; }
  if (birthdayOf(who)) scene.mood = 1;
  if (first) return tell(who, firstLine(who), 1, () => startTopic(who));
  const memory = memoryLine(who);
  if (memory) return tell(who, memory[0], memory[1], () => startTopic(who), 4);
  startTopic(who);
}
function firstLine(who) {
  const polite = v => ["ผู้ใหญ่บ้าน", "พี่ต้น"].includes(v) ? "ครับ" : ["ครูแอน", "บัว", "น้ำฝน", "พิมพ์ชนก", "มะลิ"].includes(v) ? "ค่ะ" : "";
  return "หลานเจ้าของฟาร์มใช่ไหม" + polite(who).replace("ค่ะ", "คะ") + " " + (who === "น้ำฝน" ? "ฝน" : who) + " อยู่" + villagers[who].at + polite(who) + " แวะมาคุยได้นะ" + polite(who).replace("ค่ะ", "คะ");
}
function startTopic(who) {
  const k = known(who), v = villagers[who];
  if (k.day === s.day) return hub(who);
  const e = eventAt.findIndex((h, i) => npcHearts(who) >= h && !k.ev.includes(i));
  if (e >= 0) return playEvent(who, e);
  // The rain or a new season comes before the ordinary talks.
  const now = todayTalk(who);
  if (now) return ask(who, now.talk[0], shuffled(now.talk.slice(1), who + s.day + "a"), scene.mood, ([, effect, reply]) => {
    now.seen(); k.n++; k.day = s.day;
    scored(who, reply, effect, addRel(who, talkGain(who, effect)));
  });
  // Unseen talks first, then the ones heard longest ago.
  const left = v.talks.map((t, i) => i).filter((i) => !k.had.includes(i));
  const id = left.length ? shuffled(left, who + s.day)[0] : k.had[0];
  const [line, ...answers] = v.talks[id];
  ask(who, line, shuffled(answers, who + s.day + "a"), scene.mood, ([text, effect, reply]) => {
    const again = k.had.includes(id);
    k.had = [...k.had.filter((n) => n !== id), id];
    k.n++; k.day = s.day;
    scored(who, reply, effect, addRel(who, talkGain(who, effect, again)));
  });
}
// A heart event: setting, lines, a choice, more lines, a second choice, closing line (villagerscenes.js).
// Both answers count. It is only remembered once the second answer is given, so closing early loses nothing.
// Again from the book it plays the same, without points or presents.
function playEvent(who, i, again = false) {
  const k = known(who), e = villagers[who].events[i], from = scene.at;
  scene.title = "♥ " + e.name; scene.at = e.at;
  const run = (lines, then) => {
    if (!lines.length) return then();
    const [speaker, line, mood = 0] = lines[0];
    tell(speaker, line, mood, () => run(lines.slice(1), then), speaker === "คุณ" ? 4 : 3);
  };
  const choose = (line, mood, answers, key, then, speaker = who) => ask(speaker, line, shuffled(answers, who + e.name + key), mood, then);
  const done = () => {
    if (again) { bookWho = who; bookTab = 1; return friendsBook(); }
    scene.title = ""; scene.at = from; hub(who);
  };
  const last = e.lines[e.lines.length - 1];
  run([["", e.open], ...e.lines.slice(0, -1)], () => choose(last[1], last[2], e.ask, "", ([, one, reply]) => {
    const rest = e.more[e.more.length - 1];
    const second = () => choose(rest[1], rest[2] || 0, e.ask2, "2", ([, two, answer]) => {
      if (!again) {
        k.ev.push(i); k.n++; k.day = s.day;
        const got = addRel(who, one + two), gift = villagers[who].gifts[0], n = presentCount(gift, 0, 150), room = roomFor("bag", gift, n, "A");
        if (room) addItem("bag", gift, n, "A");
        scene.gift = room ? " • ได้" + itemInfo(gift).name + "เกรด A ×" + n : "";
        scene.gain = got; save();
        const f = folk[who];
        if (f) { f.act = 2; f.until = performance.now() + 60000; }
      }
      tell(who, answer, two === 2 ? 1 : 0, () => {
        scene.gain = 0;
        if (!again) scene.note = "บันทึกไว้ในสมุดเพื่อนบ้านแล้ว" + scene.gift;
        if (isSeven(who)) scene.pose = "moved";
        tell(who, e.end[0], e.end[1], done, 5);
      }, two === 2 ? 5 : 4);
    }, rest[0]);
    run([[who, reply, one === 2 ? 1 : 0], ...e.more.slice(0, -1)], second);
  }));
}
function replayEvent(who, i) {
  scene = { who, log: [], gain: 0, mood: 0, place: townPlaces[villagers[who].events[i].at].name, at: villagers[who].events[i].at };
  playEvent(who, i, true);
}
function scored(who, reply, effect, got) {
  scene.gain = got;
  setPose(who, answerPose(who, effect));
  save();
  tell(who, reply, effect === 2 ? 1 : effect === 1 ? 0 : 3, () => { scene.gain = 0; scene.title = ""; hub(who); }, effect === 2 ? 5 : effect === 1 ? 4 : 3);
  const f = folk[who];
  if (f) { f.pose = scene.pose; f.act = effect === 2 ? 2 : effect === 1 ? 1 : 3; f.until = performance.now() + 60000; }
}
// After the day's talk: presents, errands, news about others, goodbye.
function hub(who) {
  scene.pose = "";
  const v = villagers[who], k = known(who), h = npcHearts(who), buttons = [];
  let line = birthdayOf(who) ? "วันนี้วันเกิด" + (who === "น้ำฝน" ? "ฝน" : who) + "นะ จำได้ด้วยเหรอ" : dayLine(who), mood = birthdayOf(who) ? 1 : 0;
  if (h >= 3 && s.day - k.back >= 7 && !scene.gave) {
    const id = v.gifts[s.day % v.gifts.length], n = presentCount(id, h), g = h >= 6 ? "A" : "B";
    if (roomFor("bag", id, n, g)) {
      addItem("bag", id, n, g); k.back = s.day; scene.gave = true; save();
      line = "เก็บนี่ไว้ให้ เอาไปด้วยนะ"; mood = 1;
      scene.note = "ได้" + itemInfo(id).name + "เกรด " + g + " ×" + n;
    }
  }
  if (who === "น้ำฝน" && h >= 2 && s.npc.care !== s.day && s.energy < maxEnergy()) {
    s.npc.care = s.day; s.energy = Math.min(maxEnergy(), s.energy + 15); save();
    scene.note = "น้ำฝนช่วยดูแลมือให้ พลังงาน +15";
  }
  for (const q of s.quests.list) {
    if (q.k === "bring" && q.who === who) {
      const have = countItem("bag", q.item);
      buttons.push([(have >= q.n ? "ส่ง" : "ขาด ") + itemInfo(q.item).name + " " + Math.min(have, q.n) + "/" + q.n, () => {
        removeItem("bag", q.item, q.n); finishQuest(q); scene.note = "ภารกิจสำเร็จ ได้ ฿" + q.pay;
        tell(who, "ได้ของพอดีเลย ขอบใจมากนะ", 1, () => hub(who), 5);
      }, have < q.n]);
    }
    if (q.k === "letter" && q.who === who && !q.got) buttons.push(["รับของไปฝาก" + q.to, () => {
      q.got = 1; save(); tell(who, "ฝากซองนี้ให้" + q.to + "ทีนะ แถว" + placeName(q.to).replace("กลับบ้านแล้ว", villagers[q.to].at), 0, () => hub(who), 4);
    }]);
    if (q.k === "letter" && q.to === who && q.got) buttons.push(["ส่งซองจาก" + q.who, () => {
      finishQuest(q); addRel(q.who, 2); scene.note = "ภารกิจสำเร็จ ได้ ฿" + q.pay;
      tell(who, "จาก" + q.who + "เหรอ อุตส่าห์เดินมาส่งถึงนี่ ขอบใจนะ", 1, () => hub(who), 5);
    }]);
  }
  if (typeof storyButtons === "function") buttons.push(...storyButtons(who));
  buttons.push(...loveButtons(who));
  buttons.push([k.gift === s.day ? "ให้ของแล้ววันนี้" : "🎁 ให้ของ", () => giftPick(who), k.gift === s.day]);
  const [other, words] = v.tip;
  buttons.push(["ถามถึง" + other, () => {
    if (h >= 1) { known(other).tip = 1; save(); }
    tell(who, h >= 1 ? words : "ไว้สนิทกันกว่านี้ก่อน ค่อยเล่าเรื่องคนอื่นให้ฟังนะ", 0, () => hub(who));
  }]);
  buttons.push(["ลาก่อน", () => endTalk()]);
  drawScene({ speaker: who, line, mood, buttons, quiet: "right" });
  scene.note = "";
}
function endTalk() { if (panel.open) panel.close(); }
// Who to dim: the listener, or both while the setting is described.
const speakerSide = (speaker) => (speaker === "" ? "both" : speaker === "คุณ" ? "left" : "right");
function tell(who, line, mood, next, farmer = 3) { drawScene({ speaker: who, line, mood, farmer, quiet: speakerSide(who), buttons: [["ถัดไป ▸", next]], next: true }); }
function ask(who, line, answers, mood, pick) {
  drawScene({ speaker: who, line, mood, quiet: speakerSide(who), choices: true, buttons: answers.map((a) => [a[0], () => { scene.log.push(["คุณ", a[0]]); pick(a); }]) });
}
function drawScene({ speaker, line, mood = 0, farmer = 3, buttons, choices, next, quiet }) {
  const who = scene.who;
  scene.log.push([speaker, line]);
  panel.replaceChildren();
  const view = shopEl("div", "talkView" + (choices ? " asking" : "") + (speaker ? "" : " setting")), top = shopEl("div", "talkTop"), badge = shopEl("div", "talkBadge"), tools = shopEl("div", "talkTools");
  view.dataset.pose = scene.pose || "";
  const m = Math.floor(s.t) + 360;
  badge.append(shopEl("strong", "", scene.title || scene.place), shopEl("small", "", scene.title ? townPlaces[scene.at].name : shortDateText() + " · " + String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0") + " น."));
  const hearts = shopEl("span", "talkHearts", scene.group ? "" : heartText(who));
  if (scene.group) { hearts.classList.add("crowd"); hearts.append(...scene.group.guests.map((w) => npcFace(w, 26))); }
  hearts.setAttribute("aria-label", scene.group ? "มากัน " + scene.group.guests.length + " คน" : "หัวใจ " + npcHearts(who) + " จาก 10");
  badge.append(hearts);
  if (scene.gain) badge.append(shopEl("em", scene.gain > 0 ? "up" : "down", (scene.gain > 0 ? "+" : "") + scene.gain));
  tools.append(control("บทสนทนา", () => { log.hidden = !log.hidden; }), control("×", endTalk));
  tools.lastChild.setAttribute("aria-label", "จบการคุย");
  top.append(badge, tools);
  const stage = shopEl("div", "talkStage"), people = shopEl("div", "talkPeople");
  const left = shopEl("div", "talkLeft" + (quiet === "left" || quiet === "both" ? " quiet" : "")), right = shopEl("div", "talkRight bust" + (quiet === "right" || quiet === "both" ? " quiet" : ""));
  right.style.backgroundPosition = farmer * 20 + "% 0";
  talkBust(left, who, mood);
  if (scene.gain) left.append(shopEl("span", "talkPop " + (scene.gain > 0 ? "" : "sad"), scene.gain > 0 ? "♥" : "💧"));
  people.append(left, right);
  const box = shopEl("div", "talkBox"), name = shopEl("div", "talkName", speaker + " "), text = shopEl("p", "", line), row = shopEl("div", "talkButtons");
  name.append(shopEl("small", "", speaker === "คุณ" ? "เจ้าของฟาร์ม" : villagers[who].job));
  name.hidden = !speaker;
  text.setAttribute("aria-live", "polite");
  box.append(name, text);
  if (scene.note) { const note = shopEl("div", "talkNote", scene.note); if (scene.note.includes("แหวน")) note.prepend(extraArt("ring", 34, "sprite noteRing")); box.append(note); if (next) scene.note = ""; }
  buttons.forEach(([label, fn, off], i) => {
    const b = control("", fn);
    b.className = next ? "next" : choices ? "answer" : "hubBtn";
    if (choices) b.append(shopEl("strong", "", String(i + 1)));
    b.append(shopEl("span", "", label));
    b.disabled = !!off;
    row.append(b);
  });
  box.append(row);
  stage.append(people, box);
  const log = shopEl("div", "talkLog");
  log.hidden = true;
  for (const [n, l] of scene.log) { const p = shopEl("p"); p.append(shopEl("strong", "", n), " " + l); log.append(p); }
  log.append(control("กลับไปคุย", () => { log.hidden = true; }));
  view.append(top, stage, log);
  panel.append(view);
  if (!panel.open) panel.showModal();
  row.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
}
panel.addEventListener("keydown", (e) => {
  const view = panel.querySelector(".talkView");
  const digit = e.code.match(/^(?:Digit|Numpad)([1-9])$/);
  if (!view || !digit || e.repeat || !view.querySelector(".talkLog").hidden) return;
  view.querySelectorAll(".talkButtons button")[digit[1] - 1]?.click();
});
panel.addEventListener("close", () => {
  if (panel.open) return; // closed and opened again at once, e.g. from the book into a talk
  for (const who in folk) if (folk[who].until) folk[who].until = Math.min(folk[who].until, performance.now() + 3500);
  scene = null;
});

// --- Presents ---
function giftReaction(who, id) { const v = villagers[who]; return v.love.includes(id) ? "love" : v.like.includes(id) ? "like" : v.hate.includes(id) ? "hate" : "plain"; }
const giftsThisWeek = (who) => known(who).gifts.filter((d) => s.day - d < 7).length;
const giftable = (id) => !["fry", "fishfeed"].includes(id) && !/^fert/.test(id);
function giveGift(who, id) {
  const k = known(who);
  if (k.gift === s.day || !giftable(id) || countItem("bag", id) < 1) return null;
  const g = grades.find((x) => countItem("bag", id, x) > 0), kind = giftReaction(who, id), full = giftsThisWeek(who) >= 2 && !birthdayOf(who);
  removeItem("bag", id, 1);
  let n = giftPoints[kind];
  if (n >= 3) n += g === "S" ? 2 : g === "A" ? 1 : 0;
  if (n > 0) n = full ? 0 : birthdayOf(who) ? n * 2 : n;
  k.gift = s.day;
  k.gifts = [...k.gifts.filter((d) => s.day - d < 7), s.day];
  k.likes[id] = kind;
  const got = addRel(who, n);
  save();
  return { kind, got, full };
}
function giftPick(who) {
  const ids = [...new Set(s.inv.bag.map((u) => u.id))].filter(giftable), k = known(who), box = panel.querySelector(".talkBox");
  if (!ids.length) { scene.note = "ในกระเป๋ายังไม่มีของที่ให้ได้"; return hub(who); }
  const row = shopEl("div", "giftRow"), mark = { love: "💖", like: "🙂", plain: "😐", hate: "💢" };
  for (const id of ids) {
    const b = control("", () => {
      const r = giveGift(who, id);
      if (!r) return hub(who);
      scene.gain = r.got;
      setPose(who, giftPose(who, r.kind));
      if (r.full && r.kind !== "hate") scene.note = "สัปดาห์นี้ให้ของครบ 2 ครั้งแล้ว ครั้งนี้จึงไม่ได้หัวใจเพิ่ม";
      const f = folk[who];
      if (f) { f.act = r.kind === "hate" ? 3 : r.kind === "plain" ? 1 : 2; f.until = performance.now() + 60000; }
      const words = { love: "นี่มันของโปรดเลยนะ! รู้ได้ยังไงเนี่ย", like: "ชอบเลย ขอบใจมากนะ", plain: "ขอบใจนะ จะเก็บไว้ใช้", hate: "เอ่อ… อันนี้ไม่ค่อยถูกกันเท่าไร แต่ขอบใจนะ" };
      tell(who, words[r.kind], { love: 2, like: 1, plain: 0, hate: 3 }[r.kind], () => { scene.gain = 0; hub(who); }, r.kind === "hate" ? 3 : 5);
    });
    b.className = "giftBtn";
    b.setAttribute("aria-label", "ให้" + itemInfo(id).name);
    b.append(itemArt(id, 44), shopEl("span", "", itemInfo(id).name + " ×" + countItem("bag", id)));
    if (k.likes[id]) b.append(shopEl("i", "", mark[k.likes[id]]));
    row.append(b);
  }
  box.querySelector("p").textContent = "จะให้อะไรดี? (วันละ 1 ชิ้น สัปดาห์นี้ให้ไปแล้ว " + giftsThisWeek(who) + "/2 ครั้ง)";
  box.querySelector(".talkNote")?.remove();
  const back = control("ไม่ให้แล้ว", () => hub(who)), buttons = shopEl("div", "talkButtons");
  back.className = "next"; buttons.append(back);
  box.querySelector(".talkButtons").replaceWith(row, buttons);
}

// --- Errands: one new a day, three at most ---
const questName = (q) => q.k === "bring" ? "หา" + itemInfo(q.item).name + "ให้" + q.who : q.k === "letter" ? "ฝากของจาก" + q.who + "ถึง" + q.to : "แวะไปคุยกับ" + q.who;
function questStep(q) {
  if (q.k === "bring") return itemInfo(q.item).name + " " + Math.min(q.n, countItem("bag", q.item)) + "/" + q.n + " → " + q.who;
  if (q.k === "letter") return q.got ? "ส่งซองให้" + q.to : "ไปรับซองจาก" + q.who;
  return "คุยกับ" + q.who;
}
const questWho = (q) => (q.k === "letter" && q.got ? q.to : q.who);
function questMark(who) {
  for (const q of s.quests.list) if (questWho(q) === who && (q.k !== "bring" || countItem("bag", q.item) >= q.n)) return "!";
  return "";
}
function refreshQuests() {
  const Q = s.quests;
  Q.list = Q.list.filter((q) => q.due >= s.day);
  if (Q.day === s.day) return;
  Q.day = s.day;
  if (Q.list.length >= questMax) return;
  const rnd = talkRandom("quest" + s.day + "-" + Q.seq), pick = (list) => list[Math.floor(rnd() * list.length)];
  const busyWith = new Set(Q.list.flatMap((q) => [q.who, q.to])), free = villagerNames.filter((w) => !busyWith.has(w));
  const who = pick(free), roll = rnd(), q = { id: ++Q.seq, who, due: s.day + 3, pay: 40 };
  if (roll < 0.55) {
    // Something the farm can get: wild food, wood and stone, or a crop in season that ripens in time.
    const wild = ["f0", "f1", "f2", "f3", "m0", "m2"], liked = [...villagers[who].love, ...villagers[who].like];
    const crop = crops.map((c, i) => i).filter((i) => inSeason(i, s.day) && crops[i][3] <= 12).map((i) => "c" + i);
    const can = [...wild, ...crop], good = can.filter((id) => liked.includes(id)), fair = can.filter((id) => !villagers[who].hate.includes(id));
    q.k = "bring"; q.item = pick(good.length && rnd() < 0.7 ? good : fair);
    q.n = 2 + Math.floor(rnd() * 3);
    q.due = s.day + (q.item[0] === "c" ? crops[+q.item.slice(1)][3] + 3 : 4);
    q.pay = Math.round((itemBase(q.item) * q.n * 1.4 + 30) / 5) * 5;
  } else if (roll < 0.85) { q.k = "letter"; q.to = pick(free.filter((w) => w !== who)); q.got = 0; q.pay = 60; }
  else q.k = "visit";
  if (typeof storyDone === "function" && storyDone("raft")) q.pay = Math.round((q.pay * 1.2) / 5) * 5;
  Q.list.push(q);
}
function finishQuest(q) {
  s.quests.list = s.quests.list.filter((x) => x !== q);
  s.quests.done++;
  if (s.quests.track === q.id) s.quests.track = 0;
  s.money += q.pay;
  logTrade("ภารกิจ" + questName(q), 1, q.pay);
  addRel(questWho(q), 3);
  tone(660, 0.15); save();
}
const questMorning = morningMarket;
morningMarket = function () { const r = questMorning(); refreshQuests(); return r; };
refreshQuests();

// --- 9.7 The map page ---
let mapPick = "";
function villageMap(at = "") {
  refreshQuests();
  const tracked = s.quests.list.find((q) => q.id === s.quests.track);
  if (at) mapPick = at;
  else if (!panel.querySelector(".mapView")) mapPick = tracked && placeOf(questWho(tracked)) !== "home" ? placeOf(questWho(tracked)) : "square";
  keys = {}; queue = []; panel.replaceChildren();
  const view = shopEl("div", "jadeView mapView"), head = shopEl("div", "shopHead"), names = shopEl("div");
  names.append(shopEl("strong", "", "แผนที่หมู่บ้าน"), shopEl("small", "", "แตะสถานที่เพื่อดูว่าใครอยู่ที่นั่นตอนนี้"));
  head.append(names, control("💞 เพื่อนบ้าน", () => friendsBook()), closeButton());
  head.children[1].className = "outline";
  const layout = shopEl("div", "mapLayout"), left = shopEl("div"), map = shopEl("div", "mapArt");
  const here = {};
  for (const who of villagerNames) (here[placeOf(who)] ??= []).push(who);
  const quests = new Set(s.quests.list.map((q) => placeOf(questWho(q))));
  for (const [key, p] of Object.entries(townPlaces)) {
    if (p.quiet) continue;
    const b = control("", () => { mapPick = key; villageMap(key); });
    b.className = "mapPin" + (p.pin[0] > 700 ? " edge" : "");
    const [u, v] = p.pin;
    b.style.left = u / 8 + "%"; b.style.top = v / 6 + "%";
    b.setAttribute("aria-pressed", String(mapPick === key));
    b.append(shopEl("i", "", quests.has(key) ? "!" : key === "farm" ? "🏡" : String((here[key] || []).length || "·")), shopEl("span", "", p.name));
    map.append(b);
  }
  if (town) {
    const [u, v] = hall ? townPlaces[hall].pin : townZones[zoneHere()].pin, me = shopEl("em", "mapMe", "คุณ");
    me.style.left = u / 8 + "%"; me.style.top = v / 6 + "%"; map.append(me);
  }
  const spot = townPlaces[mapPick] || townPlaces.square, info = shopEl("div", "mapInfo"), people = shopEl("div", "mapPeople");
  const crowd = (here[mapPick] || []).concat(mapPick === "farm" ? here.farmgate || [] : []);
  for (const who of crowd) {
    const b = control("", () => friendsBook(who));
    b.append(npcFace(who, 46), shopEl("span", "", who)); people.append(b);
  }
  const go = control(town ? (mapPick === "farm" ? "กลับฟาร์ม" : "ไป" + spot.name) : "ไป" + spot.name + (mapPick === "farm" ? " (ทางเข้าหมู่บ้าน)" : ""), () => visitPlace(mapPick));
  go.className = "primary";
  go.disabled = !town && s.t >= townClose;
  if (spotJobs[mapPick]) info.append(shopEl("small", "mapDo", spotJobs[mapPick].icon + " " + spotJobs[mapPick].label + ": " + spotJobs[mapPick].about));
  info.prepend(shopEl("strong", "", spot.name));
  info.append(crowd.length ? people : shopEl("p", "", mapPick === "farm" ? "บ้านของเรา เดินมาหมู่บ้านใช้เวลา " + villageTrip + " นาที" : "ตอนนี้ไม่มีใครอยู่ที่นี่"), go);
  left.append(map, info);

  const paper = shopEl("div", "mapPaper");
  paper.append(shopEl("h2", "", "ภารกิจวันนี้"));
  if (!s.quests.list.length) paper.append(shopEl("p", "", "ยังไม่มีใครฝากงาน พรุ่งนี้มาดูใหม่นะ"));
  for (const q of s.quests.list) {
    const card = shopEl("div", "questCard"), who = questWho(q), body = shopEl("div"), on = s.quests.track === q.id;
    body.append(shopEl("strong", "", questName(q)), shopEl("small", "", questStep(q)), shopEl("small", "", "📍 " + placeName(who) + " · " + (q.due === s.day ? "วันนี้วันสุดท้าย" : "เหลือ " + (q.due - s.day) + " วัน")), shopEl("small", "questPay", "รางวัล ฿" + q.pay + " · ♥ +3"));
    const acts = shopEl("div", "questActs");
    acts.append(control(on ? "★ กำลังติดตาม" : "☆ ติดตาม", () => { s.quests.track = on ? 0 : q.id; save(); villageMap(mapPick); }));
    if (placeOf(who) !== "home") acts.append(control("ดูบนแผนที่", () => villageMap(placeOf(who) === "farmgate" ? "farm" : placeOf(who))));
    card.append(npcFace(who, 54), body, acts); paper.append(card);
  }
  layout.append(left, paper);
  view.append(head, layout);
  panel.append(view);
  if (!panel.open) panel.showModal();
}

// --- 9.12 The relationship book ---
let bookWho = "", bookTab = 0;
function friendsBook(who = "") {
  if (who) { bookWho = who; }
  if (!bookWho) bookWho = villagerNames.slice().sort((a, b) => metWho(b) - metWho(a) || (s.rel[b] || 0) - (s.rel[a] || 0))[0];
  who = bookWho;
  const v = villagers[who], k = s.npc.who[who], met = !!k, scroll = panel.querySelector(".bookList")?.scrollLeft || 0, scrollY = panel.querySelector(".bookList")?.scrollTop || 0;
  keys = {}; queue = []; panel.replaceChildren();
  const view = shopEl("div", "jadeView bookView"), head = shopEl("div", "shopHead"), names = shopEl("div");
  names.append(shopEl("strong", "", "สมุดเพื่อนบ้าน"), shopEl("small", "", "รู้จักแล้ว " + villagerNames.filter(metWho).length + " จาก " + villagerNames.length + " คน"));
  const mapBtn = control("🗺 แผนที่", () => villageMap()); mapBtn.className = "outline";
  head.append(names, mapBtn, closeButton());
  const layout = shopEl("div", "bookLayout"), list = shopEl("nav", "bookList"), page = shopEl("div", "bookPage");
  for (const n of villagerNames) {
    const b = control("", () => { bookWho = n; friendsBook(); }), t = shopEl("span");
    b.setAttribute("aria-pressed", String(n === who));
    b.classList.toggle("stranger", !metWho(n));
    t.append(shopEl("strong", "", n), shopEl("small", "", metWho(n) ? "♥ " + npcHearts(n) + "/10" : "ยังไม่ได้คุยกัน"));
    b.append(npcFace(n, 46), t); list.append(b);
  }
  const hero = shopEl("div", "bookHero"), about = shopEl("div");
  const hearts = shopEl("div", "bookHearts", heartText(who));
  hearts.setAttribute("aria-label", "หัวใจ " + npcHearts(who) + " จาก 10");
  about.append(shopEl("h2", "", who), shopEl("small", "", v.job + " · " + v.at), hearts, shopEl("span", "bookStage", met ? stageOf(who) : "ยังไม่รู้จักกัน"));
  if (met) about.append(shopEl("q", "", v.quote));
  hero.append(npcFace(who, 150, npcHearts(who) >= 3 ? 1 : 0), about);
  const tabs = shopEl("div", "bookTabs");
  ["ข้อมูล", "เหตุการณ์หัวใจ"].forEach((n, i) => { const b = control(n, () => { bookTab = i; friendsBook(); }); b.setAttribute("aria-pressed", String(bookTab === i)); tabs.append(b); });
  const body = shopEl("div", "bookBody");
  if (bookTab) v.events.forEach((e, i) => {
    const seen = k?.ev.includes(i), row = shopEl("div", "bookEvent" + (seen ? " seen" : ""));
    row.append(shopEl("strong", "", (seen ? "♥ " : "♡ ") + (seen || npcHearts(who) >= eventAt[i] ? e.name : "???")), shopEl("small", "", seen ? e.lines[0][1] : npcHearts(who) >= eventAt[i] ? "พร้อมแล้ว ไปคุยกับ" + who + "ได้เลย" : "ต้องมี " + eventAt[i] + " หัวใจ"));
    if (seen) row.append(control("▶ ดูอีกครั้ง", () => replayEvent(who, i)));
    body.append(row);
    if (i === 2) loveBook(who, body);
  });
  else {
    const row = (label, value) => { const r = shopEl("div", "bookRow"), d = shopEl("div"); r.append(shopEl("small", "", label), d); typeof value === "string" ? d.append(value) : d.append(...value); body.append(r); };
    const n = traitsKnown(who);
    row("นิสัย", v.traits.map((t, i) => shopEl("p", i < n ? "" : "hidden", i < n ? "• " + t : "• ยังไม่รู้ คุยกันให้บ่อยขึ้น หรือถามจากคนอื่น")));
    const icons = (kinds) => Object.entries(k?.likes || {}).filter(([, r]) => kinds.includes(r)).map(([id]) => { const x = shopEl("span", "bookItem"); x.append(itemArt(id, 30), itemInfo(id).name); return x; });
    const likes = icons(["love", "like"]), hates = icons(["hate"]);
    row("ของที่ชอบ", likes.length ? likes : "ยังไม่รู้ ลองให้ของดู");
    if (hates.length) row("ของที่ไม่ชอบ", hates);
    row("วันเกิด", met ? v.born[1] + " " + thaiMonthNames[v.born[0]] : "ยังไม่รู้");
    row("ตอนนี้อยู่ที่", placeName(who));
    row("วันนี้", (talkedToday(who) ? "คุยแล้ว" : "ยังไม่ได้คุย") + " · " + (k?.gift === s.day ? "ให้ของแล้ว" : "ยังไม่ได้ให้ของ"));
  }
  const place = placeOf(who), evening = place === "home" && who !== spouse(), shut = evening && homeLocked(homeOf(who));
  const act = control(place === "home" && !evening ? "อยู่ที่บ้านเรา เข้าไปแตะเพื่อคุย" : shut ? "กลับบ้านแล้ว ค่อยมาใหม่พรุ่งนี้" : evening ? "ไปหาที่บ้าน" : "ไปหา" + who, () => {
    if (evening) { panel.close(); return visitHome(who); }
    if (!town) { enterVillage(place === "farmgate" ? "farm" : place); if (town) startTrip(false, () => meet(who)); return; }
    panel.close();
    meet(who);
  });
  act.className = "primary"; act.disabled = (place === "home" && (shut || !evening)) || (!town && s.t >= townClose);
  page.append(hero, tabs, body, act);
  layout.append(list, page);
  view.append(head, layout);
  panel.append(view);
  if (!panel.open) panel.showModal();
  list.scrollLeft = scroll; list.scrollTop = scrollY;
}

// --- Calendar: birthdays of people we know, and errands ---
const plainDayEvents = dayEvents;
dayEvents = function (day, crop) {
  const out = plainDayEvents(day, crop);
  for (const who of villagerNames) if (metWho(who) && birthdayOf(who, day))
    out.push({ icon: "🎂", tag: "วันเกิด", name: "วันเกิด" + who, where: villagers[who].at, text: "ของขวัญวันนี้ได้หัวใจเป็นสองเท่า", at: "square", go: "map" });
  if (day >= s.day) for (const q of s.quests.list) if (q.due === day)
    out.push({ icon: "❗", tag: "ภารกิจ", name: questName(q), where: "วันสุดท้าย", text: questStep(q) + " • รางวัล ฿" + q.pay, at: "square", go: "map" });
  return out;
};

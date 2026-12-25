// After nine hearts: one partner (together -> engaged -> married, lives in the player's house and helps
// a little each morning) and family bonds with the other friends. Words are in lovestories.js.
// s.love = { who, stage: 0 none | 1 together | 2 engaged | 3 married, since: day of the stage, dates: count,
//   last: day of the last date, ring: 0 none | day it is ready | -1 in the pocket, wed: wedding day,
//   seen: ["name:story"], family: { name: day } }
s.love ??= { who: "", stage: 0, since: 0, dates: 0, last: 0, ring: 0, wed: 0, seen: [], family: {} };
const dateGap = 3, togetherDays = 10, ringDays = 3, weddingWait = 7;
const loveNames = ["", "คนรัก", "คู่หมั้น", "คู่ชีวิต"], storyNames = ["confess", "date1", "date2", "propose"];
const isPartner = (who) => s.love.stage > 0 && s.love.who === who;
const spouse = () => (s.love.stage === 3 ? s.love.who : "");
const isFamily = (who) => who in s.love.family;
const allHearts = (who) => npcHearts(who) >= 10 && s.npc.who[who]?.ev.length >= 3;
const storyOf = (who, key) => (key === "family" ? familyStories[who] : loveStories[who][key]);
// Each family bond makes the player a little stronger.
function bondEnergy() { return Object.keys(s.love.family).length * 2; }

function playStory(who, key, done) {
  const e = storyOf(who, key), from = scene?.at || e.at;
  if (scene?.who !== who) scene = { who, log: [], gain: 0, mood: 0, place: townPlaces[e.at].name, at: e.at };
  scene.title = (key === "family" ? "🏡 " : "💗 ") + e.name; scene.at = e.at;
  const next = (list, then) => (list.length ? tell(...list[0].slice(0, 2), list[0][2] || 0, () => next(list.slice(1), then), list[0][0] === "คุณ" ? 4 : 3) : then());
  const last = e.lines[e.lines.length - 1];
  next([["", e.open], ...e.lines.slice(0, -1)], () => ask(last[0], last[1], shuffled(e.ask, who + key), last[2] || 0, ([, reply, mood]) => {
    scene.pose = isSeven(who) ? storyPose() : "";
    tell(who, reply, mood, () => tell(who, e.end[0], e.end[1], () => {
      if (scene) { scene.title = ""; scene.at = from; }
      done();
    }, 5), 5);
  }));
}
function sawStory(who, key) { const id = who + ":" + key; if (!s.love.seen.includes(id)) s.love.seen.push(id); }
function replayStory(who, key) { scene = null; playStory(who, key, () => { scene = null; bookWho = who; bookTab = 1; friendsBook(); }); }
function setStage(stage, who = s.love.who) { s.love.who = stage ? who : ""; s.love.stage = stage; s.love.since = s.day; save(); }

// --- What can be said in a talk. Added to the buttons of hub() in talk.js. ---
function loveButtons(who) {
  const L = s.love, out = [], back = () => hub(who);
  if (who === "ช่างภูผา" && L.stage === 1) {
    if (!L.ring) {
      const ore = countItem("bag", "m3");
      out.push(["💍 ฝากทำแหวน (แร่ " + Math.min(1, ore) + "/1)", () => {
        if (!removeItem("bag", "m3", 1)) return;
        L.ring = s.day + ringDays; save();
        tell(who, "แหวน… อืม รู้แล้วว่าให้ใคร อีก " + ringDays + " วันมาเอา ไม่คิดเงิน", 1, back, 5);
      }, ore < 1]);
    } else if (L.ring > s.day) out.push(["💍 แหวนเสร็จอีก " + (L.ring - s.day) + " วัน", () => {}, true]);
    else if (L.ring > 0) out.push(["💍 รับแหวน", () => { L.ring = -1; save(); scene.note = "ได้แหวนแล้ว ไปหา" + L.who + "กัน"; tell(who, "ขัดสามรอบ… ไปเถอะ อย่าให้เขารอ", 1, back, 5); }]);
  }
  if (familyStories[who] && !isFamily(who) && allHearts(who)) out.push(["🏡 นั่งคุยกันยาว ๆ", () => playStory(who, "family", () => {
    if (!isFamily(who)) L.family[who] = s.day;
    sawStory(who, "family"); save();
    scene.note = "เป็นครอบครัวกันแล้ว • ได้" + familyStories[who].keep.join(" ") + " • พลังงานสูงสุด +2";
    hub(who);
  })]);
  if (!loveStories[who]) return out;
  if (!L.stage && allHearts(who)) out.push(["💗 บอกความในใจ", () => playStory(who, "confess", () => {
    Object.assign(L, { dates: 0, last: s.day, ring: 0, wed: 0 }); setStage(1, who); sawStory(who, "confess");
    scene.note = "คบกับ" + who + "แล้ว อีก " + dateGap + " วันชวนไปเดตได้"; hub(who);
  })]);
  if (!isPartner(who)) return out;
  if (L.stage < 3) {
    const wait = L.last + dateGap - s.day, late = s.t + 90 > 1020;
    out.push([wait > 0 ? "💐 เดตได้อีก " + wait + " วัน" : late ? "💐 วันนี้ดึกแล้ว" : "💐 ชวนไปเดต", () => {
      const key = L.dates % 2 ? "date2" : "date1";
      playStory(who, key, () => {
        L.dates++; L.last = s.day; sawStory(who, key);
        s.t = Math.min(1079, s.t + 90); s.energy = Math.min(maxEnergy(), s.energy + 20); save();
        scene.note = "ใช้เวลาด้วยกันชั่วโมงครึ่ง พลังงาน +20"; hub(who);
      });
    }, wait > 0 || late]);
  }
  if (L.stage === 1) {
    const why = L.dates < 2 ? "ไปเดตให้ครบ 2 ครั้งก่อน" : s.day - L.since < togetherDays ? "คบกันอีก " + (togetherDays - s.day + L.since) + " วันก่อน" : L.ring !== -1 ? "ต้องมีแหวนก่อน เอาแร่ 1 ก้อนไปให้ช่างภูผาทำ" : "";
    out.push(["💍 ขอแต่งงาน", () => {
      if (why) return tell("", "ยังไม่ใช่ตอนนี้… " + why, 0, back);
      playStory(who, "propose", () => {
        L.ring = 0; L.wed = weddingDate(s.day + weddingWait); setStage(2); sawStory(who, "propose");
        scene.note = "หมั้นกันแล้ว งานแต่งวันที่ " + thaiDateText(L.wed) + " ที่ลานกิจกรรม"; hub(who);
      });
    }]);
  }
  return out;
}
function loveIdle(who) { // what a partner says instead of the usual small talk
  if (!isPartner(who)) return null;
  const list = s.love.stage === 3 ? loveStories[who].home : loveStories[who].sweet;
  return list[(s.day + (s.t > 600 ? 1 : 0)) % list.length];
}
function breakUp() {
  const who = s.love.who;
  if (!who || s.love.stage > 2) return;
  s.rel[who] = Math.max(0, (s.rel[who] || 0) - 30);
  Object.assign(s.love, { dates: 0, ring: 0, wed: 0 }); setStage(0);
  say("กลับไปเป็นเพื่อนกับ" + who + "แล้ว");
}

// --- The wedding is a festival of its own (festivals.js) ---
function weddingDate(from) { let d = from; while (plainFestivalOn(d)) d++; return d; }
function weddingFest() {
  const who = s.love.who, v = loveStories[who].vow;
  return { id: "wedding", name: "งานแต่งของเรา", icon: "💒", place: "square", hours: [8, 16], colors: ["#ffb7c8", "#fff3cf", "#ffd35c"], game: "wedding",
    guests: [who, "ผู้ใหญ่บ้าน", "ป้าแดง", "ยายมา", "เฮียชัย", "น้าเปี๊ยก", "ครูแอน", "ช่างภูผา"],
    chat: [["ป้าแดง", "ป้าไม่ร้อง ป้าไม่ร้อง… ฮือ!"], ["น้าเปี๊ยก", "ถุงทองถือแหวน! เฮ้ย อย่ากลืน!"], ["เฮียชัย", "ซองอั๊วหนาสุด อย่าไปบอกใคร"], ["ยายมา", "เหมือนวันยายเลย ฝนไม่ตกด้วย"], ["ครูแอน", "เด็ก ๆ โปรยดอกไม้พร้อมค่ะ"], ["ช่างภูผา", "ซุ้มแข็งแรงดี"]],
    scene: [["", "ซุ้มไม้ไผ่พันดอกไม้ตั้งกลางลาน กลองยาวนำขบวนมาตั้งแต่ปากทาง ทั้งหมู่บ้านใส่ชุดที่ดีที่สุดของตัวเอง"],
      ["ผู้ใหญ่บ้าน", "ผมเคยพูดในงานศพปู่คุณ วันนี้ได้พูดในงานแต่งคุณ… ผมชอบวันนี้มากกว่า", 1],
      ["ป้าแดง", "ลูกคนที่สี่ของป้าแต่งงานแล้ว! ใครมีผ้าเช็ดหน้าบ้าง!", 1],
      ["ช่างภูผา", "ซุ้มนี้ไม่รื้อ จะย้ายไปไว้หน้าบ้านคุณ", 0],
      ["ยายมา", "ยื่นมือมาทั้งคู่ ยายผูกข้อมือให้ ขอให้ใจเย็นใส่กัน", 1],
      [who, v[0], 1]],
    last: [who, v[0], 1],
    ask: [["ผมจะอยู่ตรงนี้ ทุกฤดู ทุกวันธรรมดาครับ", {}, who, v[1], 1], ["ผมจะฟังก่อนพูด และกลับบ้านมากินข้าวด้วยกันครับ", {}, who, v[1], 1], ["ผมปลูกอะไรมาเยอะ แต่อยากดูแลสิ่งนี้ที่สุดครับ", {}, who, v[1], 1]],
    end: ["น้าเปี๊ยก", "ถุงทองคายแหวนแล้ว! เอ้า โห่… ฮิ้ววว!", 1] };
}
let wedMemo = [];
const plainFestivalOn = festivalOn, plainFestJoined = festJoined;
festivalOn = function (day = s.day) {
  const L = s.love;
  if (L.wed !== day || L.stage < 2) return plainFestivalOn(day);
  if (wedMemo[0] !== L.who) wedMemo = [L.who, weddingFest()];
  return wedMemo[1];
};
festJoined = (f, day = s.day) => (f.id === "wedding" ? s.love.stage === 3 : plainFestJoined(f, day));
festGames.wedding = function (f) {
  setStage(3); sawStory(s.love.who, "wedding");
  for (const who of f.guests) { addRel(who, 2); if (folk[who]) { folk[who].act = 2; folk[who].until = performance.now() + 9000; } }
  s.money += 2000; logTrade("ซองงานแต่ง", 1, 2000);
  s.t = Math.min(1079, s.t + 120); save();
  [523, 659, 784, 1047].forEach((n, i) => tone(n, 0.3, "sine", i * 0.15));
  const body = spotPage("💒 แต่งงานแล้ว!", thaiDateText() + " • " + s.love.who + "ย้ายมาอยู่บ้านเรา"), pair = shopEl("div", "wedPair"), says = shopEl("div", "festEnd");
  pair.append(npcFace(s.love.who, 120, 1), shopEl("strong", "", "♥"), shopEl("span", "wedFarmer bust"));
  const photo = shopEl("figure", "photoFrame"); photo.append(photoCanvas(weddingPhoto(s.love.who), 900, 500)); pair.replaceChildren(photo);
  says.append(npcFace(f.end[0], 64, 1), shopEl("p", "", f.end[0] + ": “" + f.end[1] + "”"));
  body.append(pair, says, shopEl("p", "", "ชาวบ้านใส่ซองช่วยงาน ฿2,000 • ♥ ทุกคนในงาน +2"), shopEl("p", "", "ตอนเช้าและตอนกลางคืน" + s.love.who + "อยู่ที่บ้าน แตะเพื่อคุยได้ และจะช่วยงานเล็ก ๆ ทุกเช้า"));
  const ok = control("ขอบคุณทุกคน", () => panel.close()); ok.className = "primary"; body.append(ok); ok.focus();
};

// --- Every morning ---
let loveNews = [];
function loveMorning() {
  const L = s.love, who = L.who;
  loveNews = [];
  if (L.stage === 2 && L.wed < s.day) { L.wed = weddingDate(s.day + 3); loveNews.push("💒 พลาดวันแต่งงาน! " + who + "ใจดี เลื่อนให้เป็น " + thaiDateText(L.wed)); }
  else if (L.stage === 2 && L.wed - s.day === 1) loveNews.push("💒 พรุ่งนี้งานแต่งของเรา ลานกิจกรรม 08:00–16:00 น.");
  if (L.stage === 1 && L.ring === s.day) loveNews.push("💍 แหวนเสร็จแล้ว ไปรับที่ช่างภูผา");
  if (L.stage === 3) {
    const h = loveStories[who].help;
    let got = "";
    if (h.kind === "full") { s.full = Math.min(100, s.full + h.n); got = "ความอิ่ม +" + h.n; }
    if (h.kind === "energy") { s.energy = Math.min(maxEnergy(), s.energy + h.n); got = "พลังงาน +" + h.n; }
    if (h.kind === "money") { s.money += h.n; got = "฿" + h.n; }
    if (h.kind === "xp") { const t = skillTools.slice().sort((a, b) => skillXp(a) - skillXp(b))[0]; addXp(t, h.n); got = gear[t] + " +" + h.n + " XP"; }
    if (h.kind === "item") got = roomFor("bag", h.id, h.n, "B") ? spotGive(h.id, h.n, "B") : "แต่กระเป๋าเต็ม";
    if (h.kind === "water") {
      const dry = Object.values(s.tiles).filter((t) => t.kind === "plant" && !t.wet && !t.wilted).slice(0, rain() ? 0 : h.n);
      for (const t of dry) t.wet = true;
      got = dry.length ? dry.length + " แปลง" : "วันนี้ดินชุ่มอยู่แล้ว";
    }
    loveNews.push("💞 " + h.text + " • " + got);
    const a = realDate(L.wed), b = realDate();
    if (a.m === b.m && a.d === b.d && s.day > L.wed) loveNews.push("💒 วันนี้ครบรอบแต่งงาน " + (b.y - a.y) + " ปี");
  }
  save();
}
const plainMorningSummary = morningSummary;
morningSummary = function (...a) { loveMorning(); return plainMorningSummary(...a); };
const loveReminders = reminderLines;
reminderLines = function () { return [...loveNews, ...loveReminders()]; };
const loveDays = dayEvents;
dayEvents = function (day, crop) {
  const out = loveDays(day, crop), L = s.love;
  if (L.stage >= 2 && L.wed === day) out.push({ icon: "💒", tag: "งานแต่ง", name: "งานแต่งของเรากับ" + L.who, where: "ลานกิจกรรม 08:00–16:00 น.", text: L.stage === 3 ? "วันที่ดีที่สุดวันหนึ่ง" : "ไปให้ทันนะ ทั้งหมู่บ้านรออยู่", at: "square", go: "map" });
  if (L.stage === 1 && L.ring === day) out.push({ icon: "💍", tag: "รับแหวน", name: "แหวนเสร็จแล้ว", where: "โรงช่าง", text: "รับจากช่างภูผาได้เลย", at: "workshop", go: "map" });
  return out;
};

// --- Living together: the partner is in the house whenever they are not out in the village ---
const homeSpot = [400, 440];
const spouseHome = () => (spouse() && placeOf(spouse()) === "home" ? spouse() : "");
const lovePlaceName = placeName;
placeName = (who) => (who === spouse() && placeOf(who) === "home" ? "บ้านเรา" : lovePlaceName(who));
const lovePlaceOf = placeOf;
placeOf = function (who, minutes = s.t) {
  if (who === spouse() && minutes < 120 && !festivalNow(minutes)) return "home"; // breakfast until eight
  return lovePlaceOf(who, minutes);
};
function addSpouse(actors) {
  const who = spouseHome();
  if (who) actors.push({ x: homeSpot[0], y: homeSpot[1], draw() { g.scale(roomFarmerScale, roomFarmerScale); sevenAtHome(who, performance.now()); if (!talkCam && !talkedToday(who)) townText("💬", 0, -90, 11, "#ffd84d", "#7a2a12"); } });
}
function tapSpouse(u, v) {
  const who = spouseHome(), [a, b] = floorPoint(...homeSpot);
  if (!who || Math.abs(u - a) > 42 || v < b - 195 || v > b + 14) return false;
  openTalk(who);
  return true;
}

// --- The neighbours book ---
const plainStageOf = stageOf;
stageOf = (who) => (isPartner(who) ? loveNames[s.love.stage] : isFamily(who) ? "ครอบครัว" : plainStageOf(who));
function loveBook(who, body) {
  const keepsakes = { "ผู้ใหญ่บ้าน": "book", "ป้าแดง": "plate", "เฮียชัย": "bead", "น้าเปี๊ยก": "map", "ยายมา": "seed", "ครูแอน": "notebook", "ช่างภูผา": "key", "พี่ต้น": "pick" };
  const row = (icon, name, text, key) => {
    const r = shopEl("div", "bookEvent" + (key ? " seen" : ""));
    r.append(shopEl("strong", "", icon + " " + name), shopEl("small", "", text));
    if (key === "family") r.prepend(extraArt(keepsakes[who], 52, "sprite keepsake"));
    if (key) r.append(control("▶ ดูอีกครั้ง", () => replayStory(who, key)));
    body.append(r);
  };
  const saw = (key) => s.love.seen.includes(who + ":" + key), full = "ต้องมี 10 หัวใจ และดูเหตุการณ์หัวใจครบ 3 ตอน";
  if (familyStories[who]) {
    const f = familyStories[who];
    return isFamily(who) ? row("🏡", f.name, "ของที่ระลึก: " + f.keep[1] + " • พลังงานสูงสุด +2", "family") : row("♡", allHearts(who) ? f.name : "???", allHearts(who) ? "พร้อมแล้ว ไปนั่งคุยกันยาว ๆ" : full);
  }
  const hints = [s.love.stage && !isPartner(who) ? "ตอนนี้คุณคบกับ" + s.love.who + "อยู่" : full, "เดตครั้งแรก หลังคบกัน " + dateGap + " วัน", "เดตครั้งที่สอง", "เดตครบ 2 ครั้ง คบกัน " + togetherDays + " วัน และมีแหวนจากช่างภูผา"];
  const nextUp = storyNames.findIndex((key) => !saw(key));
  storyNames.forEach((key, i) => { if (saw(key)) row("💗", loveStories[who][key].name, loveStories[who][key].open, key); else if (i === nextUp) row("♡", "???", hints[i]); });
  if (saw("wedding")) row("💒", "งานแต่งของเรา", thaiDateText(s.love.wed) + " • " + loveStories[who].vow[0]);
  if (isPartner(who) && s.love.stage < 3) {
    const b = control("ขอกลับไปเป็นเพื่อน", () => { if (b.dataset.sure) { panel.close(); return breakUp(); } b.dataset.sure = "1"; b.textContent = "แน่ใจนะ? หัวใจจะลด 3 ดวง"; });
    b.className = "outline breakUp"; body.append(b);
  }
}

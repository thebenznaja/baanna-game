// Life in the village: small happenings (happenings.js), people who remember what the farmer did,
// talk overheard on the street, and neighbours who drop by the farm in the morning (townwords.js).
//
// s.life = { day: last refreshed day, list: [[happening, step]], last: { happening: day }, met: { happening: times },
//   wet: [last two rainy days], seen: { deed: value already noticed }, deeds: [{ id, day, told: [who] }],
//   heard: { street talk: day }, visit: { day, who, done }, owed: 1 while in debt, paid: debts cleared }
// Steps of a happening: 0 waiting, 1 under way, 2 lost thing found and carried, -1 over.
s.life ??= { day: 0 };
for (const [k, v] of Object.entries({ list: [], last: {}, met: {}, wet: [], deeds: [], heard: {}, visit: { day: 0, who: "", done: 1 }, owed: 0, paid: 0 })) s.life[k] ??= v;
const hapById = (id) => happenings.find((h) => h.id === id);
s.life.list = s.life.list.filter(([id]) => hapById(id));
s.life.deeds = s.life.deeds.filter((d) => deedWords[d.id] || hapById(d.id.slice(3)));
const wetDay = (day) => (day === s.day ? rain() : s.life.wet.includes(day));

// --- What the farmer has done, as numbers that only grow; a bigger one is news ---
const deedNow = {
  ...Object.fromEntries(["granary", "kitchen", "tractor", "truck", "paddy", "well", "upstairs", "front"].map((id) => [id, () => +hasBig(id)])),
  house: () => s.buildLv[5], prize: () => s.contests.results.filter((r) => r.place === 1).length,
  birth: () => s.life.births || 0, trade3: () => Object.keys(trades).filter((id) => tradeLevel(id) >= 3).length,
  trade5: () => Object.keys(trades).filter((id) => tradeLevel(id) >= 5).length, debt: () => s.life.paid, wed: () => +(s.love?.stage === 3),
  ...Object.fromEntries(["arch", "raft", "weir", "school", "bell", "guest", "seed", "light", "nurse", "play", "rest", "screen", "deck", "label", "table"].map((id) => [id, () => +!!s.story?.done[id]])),
};
function noticeDeeds() {
  const L = s.life;
  if (s.births.some((b) => b.day === s.day)) L.births = (L.births || 0) + 1;
  if (L.owed && !s.loan) L.paid++;
  L.owed = +!!s.loan;
  const first = !L.seen;
  L.seen ??= {};
  for (const [id, value] of Object.entries(deedNow)) {
    const v = value();
    // An old save starts with everything already known, so nobody congratulates a year late.
    if (!first && v > (L.seen[id] || 0)) L.deeds = [...L.deeds.filter((d) => d.id !== id), { id, day: s.day, told: [] }];
    L.seen[id] = v;
  }
  L.deeds = L.deeds.filter((d) => s.day - d.day <= 14).slice(-12);
}

// --- A new day ---
const hapStep = (id) => s.life.list.find(([k]) => k === id)?.[1] ?? -1;
const setStep = (id, n) => { const e = s.life.list.find(([k]) => k === id); if (e) e[1] = n; };
const peopleOf = (h) => [h.who, h.also].filter(Boolean);
function refreshLife() {
  const L = s.life;
  if (L.day === s.day) return;
  L.day = s.day; hapRun = null;
  if (rain()) L.wet = [...L.wet, s.day].slice(-2);
  noticeDeeds();
  L.list = [];
  const rnd = talkRandom("life" + s.day);
  if (!festivalOn()) {
    // The ones not seen for longest come first, with some luck in it.
    const can = happenings.filter((h) => (!h.fit || h.fit()) && s.day - (L.last[h.id] ?? -99) >= 9)
      .map((h) => [Math.min(60, s.day - (L.last[h.id] ?? -99)) + rnd() * 25 + (h.fit ? 25 : 0), h]).sort((a, b) => b[0] - a[0]).map((q) => q[1]);
    const one = can[0], two = rnd() < 0.5 && can.find((h) => h !== one && h.zone !== one.zone && !peopleOf(h).some((w) => peopleOf(one).includes(w)) && (h.hours[0] >= 13) !== (one.hours[0] >= 13));
    for (const h of [one, two]) if (h) { L.list.push([h.id, 0]); L.last[h.id] = s.day; }
  }
  // Friends drop by on some mornings.
  const busy = L.list.flatMap(([id]) => peopleOf(hapById(id))), pals = villagerNames.filter((w) => npcHearts(w) >= 2 && !busy.includes(w) && !(s.love?.stage === 3 && s.love.who === w) && w !== L.visit.who);
  if (s.day > 7 && pals.length && s.day - L.visit.day >= 4 && !festivalOn() && !rain() && rnd() < 0.55) L.visit = { day: s.day, who: pals[Math.floor(rnd() * pals.length)], done: 0 };
}
const lifeMorning = morningMarket;
morningMarket = function () { const r = lifeMorning(); refreshLife(); return r; };

// --- Where the people of a happening stand ---
const hapPlace = { gate: "farmgate", hill: "cave", lane: "laneway", street: "avenue" };
const placeForHap = (h) => hapPlace[h.zone] || h.zone;
const hourAt = (minutes = s.t) => 6 + minutes / 60;
const hapTime = (h, minutes = s.t) => { const step = hapStep(h.id), t = hourAt(minutes); return step >= 0 && t >= h.hours[0] && t < (step ? 23 : h.hours[1]); };
const hapsNow = (minutes = s.t) => (s.life.day !== s.day || festivalNow(minutes) ? [] : s.life.list.map(([id]) => hapById(id)).filter((h) => hapTime(h, minutes)));
const hapWith = (who, minutes) => hapsNow(minutes).find((h) => peopleOf(h).includes(who));
const visitorNow = (minutes = s.t) => (s.life.visit.day === s.day && !s.life.visit.done && minutes < 240 ? s.life.visit.who : "");
const lifePlaceOf = placeOf, lifeSlotOf = slotOf, lifePlaceName = placeName;
placeOf = function (who, minutes = s.t) {
  if (visitorNow(minutes) === who) return "home";
  const h = hapWith(who, minutes);
  return h ? placeForHap(h) : lifePlaceOf(who, minutes);
};
slotOf = function (who, place) {
  const h = hapWith(who);
  return h && placeForHap(h) === place ? zoneUnit(h.zone, h.at[0] + (who === h.also ? 58 : 0), h.at[1] + (who === h.also ? 6 : 0)) : lifeSlotOf(who, place);
};
placeName = (who) => (visitorNow() === who ? "มาหาที่ฟาร์ม" : lifePlaceName(who));
// Someone already in the right place still walks over to where it happens, and back afterwards.
const lifeMove = moveFolk;
moveFolk = function (seconds) {
  lifeMove(seconds);
  for (const [id] of s.life.list) for (const who of peopleOf(hapById(id))) {
    const f = folk[who];
    if (!f || f.path.length || f.seat || townRooms[f.place]) continue;
    const [u, v] = slotOf(who, f.place);
    if (Math.hypot(u - f.u, v - f.v) > 4) f.path = townRoute([f.u, f.v], [u, v]);
  }
};

// --- Telling it ---
function storyLines(lines, then) {
  if (!lines.length) return then();
  const [who, line, mood = 0] = lines[0];
  if (villagers[who]) scene.who = who;
  tell(who, line, mood, () => storyLines(lines.slice(1), then));
}
function storyScene(who, title, at) {
  keys = {}; queue = []; talkGoal = null;
  scene = { who, log: [], gain: 0, mood: 0, title, place: townPlaces[at].name, at };
}
const hapHearts = { 2: 3, 1: 2, 0: 0 };
// Three answers, the reply, and the closing line with what was given.
function storyAsk(id, who, line, mood, answers, last) {
  scene.who = who;
  ask(who, line, shuffled(answers, id + s.day), mood, ([, effect, reply, speaker = who]) => {
    const all = typeof effect === "object" ? effect : { [who]: hapHearts[effect] }, best = Math.max(...Object.values(all));
    scene.who = speaker; scene.gain = 0;
    for (const [w, n] of Object.entries(all)) { const got = addRel(w, n); if (w === speaker) scene.gain = got; }
    tell(speaker, reply, best >= 3 ? 1 : best ? 0 : 3, () => last(best), best >= 3 ? 5 : 4);
  });
}
function hapGift([id, n]) {
  if (!roomFor("bag", id, 1)) return "กระเป๋าเต็ม เลยไม่ได้รับของฝาก";
  return "ได้" + spotGive(id, n, "B");
}
function hapDone(h, say = h.say, gift = h.gift) {
  setStep(h.id, -1); hapRun = null;
  s.life.met[h.id] = (s.life.met[h.id] || 0) + 1;
  s.life.deeds = [...s.life.deeds.filter((d) => d.id !== "hap" + h.id), { id: "hap" + h.id, day: s.day, told: [] }].slice(-12);
  s.energy = Math.max(0, s.energy - (h.energy || 0));
  s.t = Math.min(1079, s.t + 20);
  scene.who = say[0]; scene.note = hapGift(gift); save();
  tone(660, 0.15); tone(880, 0.25, "sine", 0.12);
  tell(say[0], say[1], say[2], endTalk, 5);
}
function startHap(h) {
  const step = hapStep(h.id);
  if (step < 0) return;
  if (h.kind === "swap") return peddlerPage(h);
  if (h.energy && s.energy < h.energy) return say("ต้องมีพลังงาน " + h.energy + " ถึงจะช่วยไหว");
  storyScene(h.who, h.icon + " " + h.name, placeForHap(h));
  if (step === 2) { scene.gain = addRel(h.who, 4); return hapDone(h); }
  if (h.kind === "talk") {
    const [who, line, mood] = h.lines[h.lines.length - 1];
    return storyLines(h.lines.slice(0, -1), () => storyAsk(h.id, who, line, mood, h.ask, () => { scene.gain = 0; hapDone(h); }));
  }
  if (h.kind === "find") {
    const clue = [h.who, hapSpot(h)[3], 0];
    return storyLines([...(step ? [] : h.lines), clue], () => { setStep(h.id, 1); save(); endTalk(); say("ออกไปหา" + h.thing + "ในหมู่บ้าน แล้วเอามาคืน" + h.who); });
  }
  storyLines(h.lines, () => { endTalk(); beginRun(h); });
}

// --- Chasing, gathering and looking ---
let hapRun = null; // { h, ... } while an animal is loose or things lie about; forgotten on leaving the scene
const hapSpot = (h) => h.spots[Math.floor(talkRandom(h.id + s.day)() * h.spots.length)];
const playerIn = (zone) => { const [z, x, y] = zoneSpot(...farmerUnit()); return z === zone ? [x, y] : null; };
const flatGap = (a, x, y) => Math.hypot(a[0] - x, (a[1] - y) * 1.6);
function beginRun(h) {
  setStep(h.id, 1);
  if (h.kind === "chase") { hapRun = { h, x: h.path[0][0], y: h.path[0][1], n: 0, going: 0, face: 1, last: performance.now() }; return say("เดินเข้าไปใกล้ ๆ มันจะวิ่งหนี 3 ครั้ง"); }
  const items = [], rnd = talkRandom(h.id + s.day + "/" + (s.life.met[h.id] || 0)), [ax, ay, aw, ah] = h.area;
  for (let i = 0; i < 400 && items.length < h.n; i++) {
    const at = townNear(...zoneUnit(h.zone, ax + rnd() * aw, ay + rnd() * ah)), [z, x, y] = at ? zoneSpot(...townUnit(...at)) : [];
    if (z === h.zone && x > 60 && x < townZones[z].w - 60 && y < townZones[z].h - 60 && items.every((q) => flatGap([q.x, q.y], x, y) > 80)) items.push({ x, y, got: 0 });
  }
  hapRun = { h, items, got: 0, end: performance.now() + h.secs * 1000 };
  say("เดินผ่านเพื่อเก็บให้ทันใน " + h.secs + " วินาที");
}
function stopRun() { if (hapRun) { setStep(hapRun.h.id, 0); hapRun = null; } }
function endGather() {
  const { h, got, items } = hapRun, good = got >= Math.ceil(items.length * 0.75);
  storyScene(h.who, h.icon + " " + h.name, placeForHap(h));
  scene.gain = addRel(h.who, good ? 4 : 2); scene.log.push(["", "เก็บได้ " + got + "/" + items.length]);
  hapDone(h, good ? h.say : h.poor, good ? h.gift : [h.gift[0], Math.max(1, Math.floor(h.gift[1] / 2))]);
}
function runHap(now) {
  const r = hapRun, me = r && playerIn(r.h.zone);
  if (!r) return;
  if (!me || hall) { say(r.h.name + "ยังไม่จบ กลับไปเริ่มใหม่ได้"); return stopRun(); }
  if (panel.open) { if (r.end) r.end += now - (r.seen || now); r.seen = now; r.last = now; return; }
  r.seen = now;
  if (r.items) {
    for (const q of r.items) if (!q.got && flatGap(me, q.x, q.y) < 40) { q.got = now; r.got++; tone(520 + r.got * 60, 0.09); }
    if (r.got === r.items.length || now > r.end) endGather();
    return;
  }
  const dt = Math.min(0.1, (now - r.last) / 1000); r.last = now;
  if (r.going) {
    const [x, y] = r.h.path[r.n], d = Math.hypot(x - r.x, y - r.y), step = 250 * dt;
    if (d <= step) { r.x = x; r.y = y; r.going = 0; } else { r.x += (x - r.x) / d * step; r.y += (y - r.y) / d * step; }
    return;
  }
  if (flatGap(me, r.x, r.y) > 62) return;
  if (r.n < r.h.path.length - 1) { r.n++; r.going = 1; r.face = Math.sign(r.h.path[r.n][0] - r.x) || 1; tone(300, 0.12, "triangle"); return; }
  if (me) {
    storyScene(r.h.who, r.h.icon + " " + r.h.name, placeForHap(r.h));
    scene.gain = addRel(r.h.who, 4); hapDone(r.h);
  }
}

// --- The peddler: goods for goods ---
function peddlerDeals(h) {
  const rnd = talkRandom("peddler" + s.day), goods = shuffled(peddlerGoods, "goods" + s.day).slice(0, 3);
  const wants = shuffled([...crops.map((c, i) => i).filter((i) => inSeason(i, s.day) && crops[i][3] <= 14).map((i) => "c" + i), "egg", "f1", "m0"], "wants" + s.day);
  return goods.map(([id, n], i) => {
    const want = wants.filter((w) => w !== id)[i], worth = itemBase(id) * n;
    return { id, n, want, need: Math.max(1, Math.round(worth * (0.85 + rnd() * 0.2) / itemBase(want))) };
  });
}
function peddlerPage(h, note = "") {
  const body = spotPage(h.icon + " " + h.name, "“ไม่รับเงินจ้า รับแต่ของสด ๆ จากไร่” เลือกแลกได้ 1 อย่าง");
  for (const d of peddlerDeals(h)) {
    const row = shopEl("div", "spotNote swapRow"), have = countItem("bag", d.want), b = control(have >= d.need ? "แลก" : "มี " + have, () => {
      if (countItem("bag", d.want) < d.need) return;
      if (!roomFor("bag", d.id, 1)) return say("กระเป๋าเต็ม จัดของก่อนนะ");
      removeItem("bag", d.want, d.need);
      setStep(h.id, -1); s.life.met[h.id] = (s.life.met[h.id] || 0) + 1;
      const got = spotGive(d.id, d.n, "B"); s.t = Math.min(1079, s.t + 10); save(); tone(660, 0.15); panel.close(); say("แลกได้" + got);
    });
    b.className = "primary"; b.disabled = have < d.need;
    row.append(itemArt(d.id, 44), shopEl("strong", "", itemInfo(d.id).name + " ×" + d.n), shopEl("small", "", "แลกกับ" + itemInfo(d.want).name + " ×" + d.need), b);
    body.append(row);
  }
}

// --- The button, taps and talking to someone in the middle of it ---
function hapOffer() {
  if (!town || hall) return null;
  const r = hapRun, now = performance.now();
  if (r) {
    const text = r.items ? "เก็บได้ " + r.got + "/" + r.items.length + " • เหลือ " + Math.max(0, Math.ceil((r.end - now) / 1000)) + " วิ" : "ไล่ต้อน " + r.n + "/" + (r.h.path.length - 1);
    return { key: "run" + text, text: r.h.icon + " " + text, done: false, live: true, run() {} };
  }
  for (const h of hapsNow()) {
    const step = hapStep(h.id), at = playerIn(h.zone);
    if (at && step !== 1 && flatGap(at, ...h.at) < 130) return { key: "hap" + h.id + step, text: step === 2 ? "คืน" + h.thing : "❗ " + h.label, done: false, run: () => startHap(h) };
    if (h.kind === "find" && step === 1) {
      const [zone, x, y] = hapSpot(h), me = playerIn(zone);
      if (me && flatGap(me, x, y) < 110) return { key: "pick" + h.id, text: "✋ เก็บ" + h.thing, done: false, run() { setStep(h.id, 2); save(); tone(660, 0.12); tone(880, 0.18, "sine", 0.1); say("เจอ" + h.thing + "แล้ว เอาไปคืน" + h.who + "ที่" + townZones[h.zone].name); } };
    }
  }
  return null;
}
const lifeOffer = spotOffer;
spotOffer = function () { return hapOffer() || lifeOffer(); };
const lifeTalk = openTalk;
openTalk = function (who) {
  const h = town && !hall && hapWith(who), step = h ? hapStep(h.id) : -1;
  if (h && !hapRun && (step === 0 || step === 2 || h.kind === "find") && !(step === 1 && s.npc.who[who]?.asked === s.day)) {
    if (step === 1) known(who).asked = s.day; // the clue once more, ordinary talk after that
    return startHap(h);
  }
  const r = lifeTalk(who);
  delete s.npc.who[who]?.heard;
  return r;
};
const lifeLeave = leaveVillage;
leaveVillage = function (...a) { stopRun(); gossip = null; return lifeLeave(...a); };
const lifeEnter = enterVillage;
enterVillage = function (...a) { refreshLife(); return lifeEnter(...a); };

// --- Pictures ---
const hapPet = {}, wideProps = { handcart: 105, fallen: 96, peddler: 0, turtle: 56 };
function hapAnimal(kind, moving, face) {
  const p = hapPet[kind] ??= { kind, days: 70, love: 60, name: "", yard: { mode: "stay", x: 0, y: 0 } };
  movement(p).dir = 2;
  g.save(); g.scale(face, 1); animalSprite(p, kind, petScale(p, kind) * 1.35, moving ? 1 : 0); g.restore();
}
function hapMark(now, up) {
  const y = -up - 3 * Math.abs(Math.sin(now / 260));
  g.fillStyle = "#e8472f"; g.strokeStyle = "#fff3cf"; g.lineWidth = 2; g.beginPath(); g.arc(0, y, 11, 0, 7); g.fill(); g.stroke();
  townText("!", 0, y + 5.5, 16, "#fff", "#a82a1a");
}
function hapThings(zone, left, now) {
  const out = [], add = (x, y, fn, over = 0) => out.push([y + over, left + x, () => { g.translate(0, -over); fn(); }]);
  for (const h of hapsNow()) {
    const step = hapStep(h.id), here = h.zone === zone, [x, y] = h.at;
    if (here && h.kind !== "find" && h.kind !== "gather" && h.prop) {
      const [a, b, over] = h.id === "kite" ? [884, 700, 90] : [x + (wideProps[h.prop] ?? 50), y - 8, 0];
      add(a, b, () => propPic(g, "stage_props", h.prop, 0, h.id === "kite" ? Math.sin(now / 500) * 2 : 0, 1.5), over);
      if (h.id === "peddler") add(x + 62, y + 8, () => drawPeddler(now));
    }
    if (here && h.near) add(...h.near, () => hapAnimal(h.animal, false, -1));
    if (here && h.kind === "chase" && hapRun?.h !== h) add(...h.path[0], () => hapAnimal(h.animal, false, 1));
    if (here && step !== 1) add(x, y, () => hapMark(now, h.who ? villagers[h.who].h + 50 : 122), 1);
    if (h.kind === "find" && step === 1) { const [z, a, b] = hapSpot(h); if (z === zone) add(a, b, () => { propPic(g, "stage_props", h.prop, 0, 0, 1.5); hapGlint(now); }); }
    if (here && h.kind === "gather" && !hapRun) for (let i = 0; i < 5; i++) add(x + [-90, 80, -150, 150, 40][i], y + [30, 40, -10, 0, 60][i], () => propPic(g, "stage_props", h.prop, 0, 0, 1.5));
  }
  const r = hapRun;
  if (r?.h.zone === zone) {
    if (r.items) for (const q of r.items) {
      const t = q.got ? (now - q.got) / 400 : 0;
      if (t < 1) add(q.x + (r.h.drift ? Math.sin(now / 700 + q.x) * 9 : 0), q.y, () => { g.globalAlpha = 1 - t; propPic(g, "stage_props", r.h.prop, 0, -26 * t - (r.h.drift ? 3 + 3 * Math.sin(now / 420 + q.y) : 0), 1.7); g.globalAlpha = 1; if (!q.got) hapGlint(now + q.x * 9); });
    } else add(r.x, r.y, () => { hapAnimal(r.h.animal, r.going, r.face); if (r.going) townText("💨", -34 * r.face, -12, 14, "#fff", "#6b6b6b"); });
  }
  return out;
}
function hapGlint(now) {
  const t = (now % 1500) / 500;
  if (t > 1) return;
  g.fillStyle = "#fffbe0"; const r = 7 * Math.sin(t * Math.PI);
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.25 : r; g.lineTo(9 + Math.cos(a) * q, -20 + Math.sin(a) * q); } g.fill();
}
const lifeThings = zoneThings;
zoneThings = function (zone, left, now) { return [...lifeThings(zone, left, now), ...hapThings(zone, left, now)]; };
const lifeLamps = drawZoneLamps;
drawZoneLamps = function (z, x, y) {
  lifeLamps(z, x, y);
  const h = hapsNow().find((q) => q.sky && townZones[q.zone] === z), now = performance.now();
  if (!h) return;
  g.save();
  if (h.sky === "rainbow") {
    const cx = x + 600, cy = y + 660;
    g.globalAlpha = 0.3; g.lineWidth = 8;
    ["#e8453c", "#f5983c", "#ffe14a", "#5fbf5a", "#4aa3e0", "#5a62c8", "#9a5ac8"].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, 340 - i * 8, Math.PI * 1.04, Math.PI * 1.96); g.stroke(); });
  } else {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 44; i++) {
      const u = x + (i * 263 % z.w) + Math.sin(now / 1900 + i) * 26, v = y + 170 + (i * 149 % (z.h - 200)) + Math.cos(now / 1500 + i * 2) * 18, a = Math.max(0, Math.sin(now / 620 + i * 1.7));
      if (!a || u < -10 || u > W + 10 || v < -10 || v > H + 10) continue;
      const q = g.createRadialGradient(u, v, 0, u, v, 11); q.addColorStop(0, "#f4ff9a"); q.addColorStop(0.25, "#b9e04a90"); q.addColorStop(1, "#b9e04a00");
      g.globalAlpha = a; g.fillStyle = q; g.fillRect(u - 11, v - 11, 22, 22);
    }
  }
  g.restore();
};
const lifeDraw = drawTown;
drawTown = function () { runHap(performance.now()); return lifeDraw(); };

// --- Remembering: one line before the day's talk ---
// Called by openTalk (talk.js). Returns [line, face] or null.
function memoryLine(who) {
  const k = known(who), words = memoryWords[who], gone = s.day - (k.last ?? s.day), fresh = k.last !== s.day;
  k.last = s.day;
  if (!fresh || birthdayOf(who)) return null;
  if (gone >= 8 && npcHearts(who) >= 1 && !(s.love?.stage === 3 && s.love.who === who)) return [words.away, 2];
  if (k.loved && s.day > k.loved[1]) { const [id, day] = k.loved; delete k.loved; if (s.day - day <= 10) return [words.thanks.replace("{x}", itemInfo(id).name), 1]; }
  for (const d of s.life.deeds) {
    const h = d.id.startsWith("hap") && hapById(d.id.slice(3)), line = h ? h.echo?.[0] === who && h.echo[1] : deedWords[d.id]?.[who];
    if (!line || d.told.includes(who) || (h && d.day === s.day)) continue;
    d.told.push(who);
    return [line, 1];
  }
  return null;
}
const lifeGift = giveGift;
giveGift = function (who, id) { const r = lifeGift(who, id); if (r?.kind === "love") known(who).loved = [id, s.day]; return r; };

// --- Talk on the street between two people ---
let gossip = null, gossipNext = 0;
const talkText = (line, q) => (q[4] ? line.replace("{x}", itemInfo(q[4]).name) : line);
function findGossip() {
  const here = folkHere().filter((w) => !folk[w].path.length && !hapWith(w));
  return streetTalks.findIndex(([a, b], i) => here.includes(a) && here.includes(b) && folk[a].place === folk[b].place && s.day - (s.life.heard[i] ?? -99) >= 12 && Math.min(folkGap(a), folkGap(b)) < 170);
}
function learnGossip(q, i) {
  const [, , , about, item] = q, met = metWho(about), k = known(about);
  if (!met) k.heard = 1; // known by hearsay only; the first meeting is still to come
  if (item) k.likes[item] = giftReaction(about, item); else k.tip = 1;
  s.life.heard[i] = s.day; save();
  say("👂 " + (item ? "ได้ยินว่า" + about + "ชอบ" + itemInfo(item).name : "รู้นิสัยของ" + about + "เพิ่มขึ้น") + " • จดในสมุดเพื่อนบ้านแล้ว");
}
const lifeChat = drawStreetChat;
drawStreetChat = function (ox, oy, now) {
  if (gossip) {
    const q = streetTalks[gossip.i], n = Math.max(0, Math.floor((now - gossip.start) / 3100)), who = q[n % 2];
    const apart = !folk[q[0]] || !folk[q[1]] || folk[q[0]].path.length || folk[q[1]].path.length || hall || Math.min(folkGap(q[0]), folkGap(q[1])) > 230 || festivalNow() || hapRun;
    if (panel.open) { gossip.start += now - (gossip.seen || now); gossip.seen = now; return; }
    gossip.seen = now;
    if (apart) { gossip = null; gossipNext = now + 6000; return; }
    if (n >= q[2].length) { learnGossip(q, gossip.i); gossip = null; gossipNext = now + 14000; return; }
    return townBubble(who, talkText(q[2][n], q), ox, oy);
  }
  if (now > gossipNext && !panel.open && !festivalNow() && !hall && !hapRun) {
    gossipNext = now + 1500;
    const i = findGossip();
    if (i >= 0) { gossip = { i, start: now, seen: now }; return; }
  }
  if (!hapRun) lifeChat(ox, oy, now);
};

// --- A neighbour at the farm in the morning ---
let visitTile = null, visitGoal = false, visitAt = null; // visitAt: where the feet are on screen
function visitSpot() {
  const open = (x, y) => walkable(x, y) && !s.tiles[K(x, y)] && resourceAt(x, y) < 0 && !weed(x, y) && !yards.has(K(x, y));
  if (visitTile?.[2] === s.day && walkable(visitTile[0], visitTile[1])) return visitTile;
  const list = [];
  for (let x = 4; x < 16; x++) for (let y = 4; y < 16; y++) if (walkable(x, y) && (x !== s.x || y !== s.y)) list.push([Math.hypot(x - 9.5, y - 9.5) + (open(x, y) ? 0 : 50), x, y]);
  list.sort((a, b) => a[0] - b[0]);
  return visitTile = list.length ? [list[0][1], list[0][2], s.day] : null;
}
const visitNear = () => { const q = visitorNow() && visitSpot(); return !!q && Math.max(Math.abs(q[0] - s.x), Math.abs(q[1] - s.y)) <= 2; };
function openVisit() {
  const who = visitorNow();
  if (!who) return;
  const [line, answers, last] = memoryWords[who].visit;
  visitGoal = false;
  storyScene(who, "👋 " + who + "มาหา", "farm");
  storyAsk("visit" + who, who, line, 0, answers, () => {
    const id = villagers[who].gifts[0], n = presentCount(id, 0);
    s.life.visit.done = 1; known(who).last = s.day; s.t = Math.min(1079, s.t + 15); scene.gain = 0; scene.note = hapGift([id, n]); save();
    tell(who, last, 1, endTalk, 5);
  });
}
const visitBtn = control("", openVisit, "visitBtn");
visitBtn.className = "gold"; visitBtn.hidden = true;
document.body.append(visitBtn);
// Called by draw() in main.js with its list of things on the farm.
function drawVisitor(list) {
  const who = talkCam?.guest || visitorNow(), near = visitNear() && !panel.open;
  if (visitBtn.hidden !== !near) { visitBtn.hidden = !near; visitBtn.textContent = "👋 คุยกับ" + who; }
  if (!who) { visitAt = null; return; }
  const q = talkCam?.spot || visitSpot();
  if (!q) return;
  const x = q[0] - camX, y = q[1] - camY, u = W / 2 + (talkCam ? -46 : (x - y) * 24), v = H / 2 + (talkCam ? 1 : (x + y) * 12), now = performance.now();
  visitAt = [u, v];
  if (visitGoal && near && !queue.length && now >= walking) return void setTimeout(openVisit);
  list.push([u, v, () => {
    const was = folk[who], [fu, fv] = farmerUnit();
    folk[who] = { ...(talkCam && scene.pose && { pose: scene.pose }), place: "square", u: fu + (u - W / 2) / townScale, v: fv + (v - H / 2) / townScale, path: [], dir: 0, act: 0, until: talkCam && scene.pose ? Infinity : 0 };
    try { folkSprite(who, now); } finally { if (was) folk[who] = was; else delete folk[who]; }
    if (!talkCam) hapMark(now, villagers[who].h + 14);
  }]);
}
const lifePointer = farmPointer;
farmPointer = function (e, ...rest) {
  visitGoal = false;
  if (!town && visitAt && visitorNow() && !ride && !digging && !panel.open) {
    const px = e.clientX * W / innerWidth, py = e.clientY * H / innerHeight;
    if (Math.abs(px - visitAt[0]) < 24 && py < visitAt[1] + 6 && py > visitAt[1] - 110) {
      if (visitNear()) return openVisit();
      const [x, y] = visitSpot(), to = [[1, 1], [1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [x + a, y + b]).find((q) => walkable(...q));
      if (to) { cancelStep(); visitGoal = true; return travel(...to); }
    }
  }
  return lifePointer(e, ...rest);
};

// --- Telling the player ---
const hapHours = (h) => h.hours.map((n) => String(Math.floor(n)).padStart(2, "0") + ":" + (n % 1 ? "30" : "00")).join("–");
const hapHear = (h) => (hapStep(h.id) === 1 && h.kind === "find" ? "กำลังตามหา" + h.thing + " • คำใบ้: " + hapSpot(h)[3] : hapStep(h.id) === 2 ? "เอา" + h.thing + "ไปคืน" + h.who : "ได้ยินว่ามีเรื่องที่นี่");
const hapsLeft = () => (s.life.day === s.day && !festivalOn() ? s.life.list.map(([id]) => hapById(id)).filter((h) => hapStep(h.id) >= 0 && (hapStep(h.id) || hourAt() < h.hours[1])) : []);
const lifeReminders = reminderLines;
reminderLines = function () {
  refreshLife();
  const out = lifeReminders(), who = visitorNow();
  if (who) out.push("👋 " + who + "มาหา รออยู่แถวหน้าบ้านถึง 10:00 น.");
  for (const h of hapsLeft()) out.push("❗ ได้ยินว่าวันนี้มีเรื่องที่" + townZones[h.zone].name + " " + hapHours(h) + " น.");
  return out;
};
const lifeMap = villageMap;
villageMap = function (...a) {
  refreshLife();
  const r = lifeMap(...a), paper = panel.querySelector(".mapPaper");
  for (const h of paper ? hapsLeft() : []) {
    const card = shopEl("div", "questCard festCard hapCard"), body = shopEl("div"), acts = shopEl("div", "questActs"), open = hapTime(h);
    body.append(shopEl("strong", "", "มีเรื่องที่" + townZones[h.zone].name), shopEl("small", "", hapHours(h) + " น. · " + hapHear(h)));
    acts.append(control(open ? "ไปดู" : "ยังไม่ถึงเวลา", () => { if (town && hall) leaveHall(); visitPlace(placeForHap(h)); }));
    acts.firstChild.disabled = !open || (!town && s.t >= townClose);
    card.append(shopEl("span", "festIcon", "❗"), body, acts);
    paper.querySelector("h2").after(card);
  }
  return r;
};
const lifeBoard = noticeBoard;
noticeBoard = function (...a) {
  const r = lifeBoard(...a), body = panel.querySelector(".spotBody"), done = happenings.filter((h) => s.life.met[h.id]).length;
  if (!body) return r;
  const row = (icon, title, text) => { const q = shopEl("div", "spotNote"); q.append(shopEl("span", "", icon), shopEl("strong", "", title), shopEl("small", "", text)); return q; };
  body.prepend(...hapsLeft().map((h) => row("❗", "มีเรื่องที่" + townZones[h.zone].name, hapHours(h) + " น. • " + hapHear(h))));
  body.append(row("📔", "เรื่องเล่าในหมู่บ้าน " + done + "/" + happenings.length, done ? happenings.filter((h) => s.life.met[h.id]).map((h) => h.icon + " " + h.name).join(" • ") : "ช่วยเหลือชาวบ้านแล้วจะจดไว้ที่นี่"));
  return r;
};
refreshLife();

// Village festivals: on real Thai holidays (and three village days, kinfests.js) people gather at one place, chat with each other, and the
// player can join once a year: a group scene with one question, a small game, then a present and hearts.
// Data is in festivaldata.js. Nothing is recorded until the game is finished, so closing early costs nothing.
// s.fest[id] = [day last joined, best stars 1-3, times joined].
s.fest ??= {};
const festMinutes = 60;
// Where the crowd stands (map units), clear of the edges of the walkable roads.
const festSlots = {
  temple: [[345, 140], [372, 147], [398, 150], [424, 149], [450, 146], [476, 143], [322, 130], [500, 134]],
  square: [[362, 305], [388, 300], [416, 307], [442, 300], [468, 306], [494, 298], [340, 300], [518, 291]],
  park: [[624, 161], [644, 153], [664, 158], [684, 146], [692, 130], [712, 119], [604, 168], [732, 113]],
  dairy: [[58, 419], [80, 417], [104, 409], [36, 412], [124, 420], [30, 392], [44, 352], [62, 340]],
  beach: [[604, 396], [626, 394], [648, 392], [670, 391], [692, 390], [582, 396], [566, 388], [712, 402]],
};
// Written on the painted map; each place's offsets carry over to its scene.
const festFrom = { temple: [410, 148], square: [430, 304], park: [680, 146], dairy: [85, 412], beach: [650, 393] };
const festShift = (place, u, v) => [u - festFrom[place][0] + townPlaces[place].x, v - festFrom[place][1] + townPlaces[place].y];
for (const place in festSlots) festSlots[place] = festSlots[place].map((q) => festShift(place, ...q));
let festMemo = [];
function festivalOn(day = s.day) {
  const key = day + ":" + (s.calOffset || 0);
  if (festMemo[0] !== key) { const ids = holidaysOn(day).map((h) => h.id); festMemo = [key, festivals.find((f) => ids.includes(f.id)) || null]; }
  return festMemo[1];
}
const festOpen = (f, minutes = s.t) => { const h = 6 + minutes / 60; return h >= f.hours[0] && h < f.hours[1]; };
const festivalNow = (minutes = s.t) => { const f = festivalOn(); return f && festOpen(f, minutes) ? f : null; };
let festJoined = (f, day = s.day) => !!s.fest[f.id] && day - s.fest[f.id][0] < 10; // Songkran lasts three days
const festHours = (f) => f.hours.map((h) => String(h).padStart(2, "0") + ":00").join("–") + " น.";
const festStars = (n) => "★".repeat(n) + "☆".repeat(3 - n);

// --- The crowd ---
const plainPlaceOf = placeOf, plainSlotOf = slotOf;
placeOf = function (who, minutes = s.t) {
  const f = festivalNow(minutes);
  return f && f.guests.includes(who) ? f.place : plainPlaceOf(who, minutes);
};
slotOf = function (who, place) {
  const f = festivalNow(), i = f && f.place === place ? f.guests.indexOf(who) : -1;
  return i >= 0 ? festSlots[place][i] : plainSlotOf(who, place);
};
function festNear() {
  const f = festivalNow();
  if (!f || !town || hall) return null;
  const [u, v] = townUnit(s.x, s.y), p = townPlaces[f.place];
  return [[p.x, p.y, 90], ...festSlots[f.place].map(([x, y]) => [x, y, 45])].some(([x, y, far]) => Math.hypot(x - u, (y - v) * 1.6) < far) ? f : null;
}
const plainSpotOffer = spotOffer;
spotOffer = function () {
  const f = festNear();
  if (!f || festJoined(f)) return plainSpotOffer();
  return { key: "fest" + f.id, text: f.icon + " ร่วม" + f.name, done: false, run: () => joinFestival(f) };
};
const plainEnterVillage = enterVillage;
enterVillage = function (...a) {
  const was = town, r = plainEnterVillage(...a), f = festivalNow();
  if (!was && town && f && !festJoined(f)) say(f.icon + " วันนี้มี" + f.name + "ที่" + townPlaces[f.place].name + " ไปร่วมงานกัน!");
  return r;
};

// --- The scene ---
function joinFestival(f, again = false) {
  if (!again && (festJoined(f) || !festivalNow())) return say("งานวันนี้จบแล้ว");
  if (!again && s.t + festMinutes > 1079) return say("ดึกเกินไปแล้ว");
  keys = {}; queue = []; talkGoal = null;
  const lines = f.scene.slice(), first = lines.findIndex((l) => l[0]);
  if (!again && s.fest[f.id]) lines[first] = f.last;
  scene = { who: lines[first][0], group: f, log: [], gain: 0, mood: 0, title: f.icon + " " + f.name, place: townPlaces[f.place].name, at: f.place };
  const next = (n) => {
    const [who, line, mood = 0] = lines[n];
    if (who && who !== "คุณ") scene.who = who;
    if (n < lines.length - 1) return tell(who, line, mood, () => next(n + 1));
    ask(who, line, shuffled(f.ask, f.id + s.day), mood, ([, points, replier, reply, face]) => {
      scene.who = replier;
      tell(replier, reply, face, () => {
        if (again) { scene.who = f.end[0]; return tell(f.end[0], f.end[1], f.end[2], () => festivalBook()); }
        scene = null;
        festGames[f.game](f, (stars, note) => festDone(f, points, stars, note));
      }, 5);
    });
  };
  next(0);
}
// Hearts: 1 for everyone there, 1 more at three stars, plus the points of the answer.
function festDone(f, points, stars, note) {
  const old = s.fest[f.id], g = ["C", "B", "A"][stars - 1];
  s.fest[f.id] = [s.day, Math.max(stars, old?.[1] || 0), (old?.[2] || 0) + 1];
  for (const who of f.guests) {
    addRel(who, 1 + (stars === 3 ? 1 : 0) + (points[who] || 0));
    if (folk[who]) { folk[who].act = 2; folk[who].until = performance.now() + 9000; }
  }
  const gift = spotGive(f.gift, stars, g);
  s.t = Math.min(1079, s.t + festMinutes);
  save(); tone(660, 0.15); tone(880, 0.3, "sine", 0.15);
  const body = spotPage(f.icon + " " + f.name, note), star = shopEl("div", "festStars", festStars(stars)), says = shopEl("div", "festEnd");
  star.setAttribute("aria-label", stars + " ดาวจาก 3");
  says.append(npcFace(f.end[0], 76, f.end[2]), shopEl("p", "", f.end[0] + ": “" + f.end[1] + "”"));
  const warm = Object.keys(points).join(" และ ");
  body.append(star, says, shopEl("p", "", "ได้" + gift), shopEl("p", "", "♥ ทุกคนในงาน +" + (stars === 3 ? 2 : 1) + " • " + warm + " ประทับใจเป็นพิเศษ"));
  const ok = control("เดินเล่นในงานต่อ", () => panel.close());
  ok.className = "primary"; body.append(ok); ok.focus();
}

// --- The games. Each calls done(stars, what happened). ---
let festRun = null; // the running game; replaced when another starts, ignored once the panel closes
const festGames = {
  // Bring something from the bag; helping out is always possible.
  share(f, done) {
    const body = spotPage(f.icon + " " + f.play[0], f.play[1]), row = shopEl("div", "giftRow");
    for (const u of s.inv.bag) if (meritOk(u.id)) {
      const b = control("", () => {
        if (!s.inv.bag.includes(u) || u.n < 1) return;
        u.n--; s.inv.bag = s.inv.bag.filter((x) => x.n > 0);
        done(u.g === "A" || u.g === "S" ? 3 : 2, "ทุกคนชอบ" + itemInfo(u.id).name + "เกรด " + u.g + "ของเรา");
      });
      b.className = "giftBtn"; b.append(itemArt(u.id, 44), shopEl("span", "", itemInfo(u.id).name + " เกรด " + u.g + " ×" + u.n));
      row.append(b);
    }
    body.append(row.children.length ? row : shopEl("p", "", "ในกระเป๋าไม่มีอาหาร แต่มาช่วยแรงได้นะ"));
    const help = control(f.play[2] + " (1 ดาว)", () => done(1, "มาช่วยแรงก็นับเป็นน้ำใจ"));
    help.className = "primary"; body.append(help);
  },
  // Twelve people pop up one by one; splash everyone but the elders.
  splash(f, done) {
    const body = spotPage(f.icon + " " + f.play[0], f.play[1]), grid = shopEl("div", "splashGrid"), count = shopEl("p", "", "เตรียมขันน้ำ…");
    const cells = Array.from({ length: 9 }, (_, i) => { const b = control("", () => hit(i)); b.setAttribute("aria-label", "ช่อง " + (i + 1)); grid.append(b); return b; });
    count.setAttribute("aria-live", "polite");
    body.append(count, grid);
    const elders = ["ยายมา", "ผู้ใหญ่บ้าน"], young = f.guests.filter((w) => !elders.includes(w)), rnd = talkRandom("splash" + s.day);
    const run = festRun = { n: 0, good: 0, at: -1, who: "", hit };
    function settle() { // an elder left dry counts
      if (run.at < 0) return;
      if (elders.includes(run.who)) run.good++;
      clear();
    }
    function clear() { const c = cells[run.at]; c.replaceChildren(); c.className = ""; run.at = -1; }
    function hit(i) {
      if (festRun !== run || i !== run.at) return;
      const elder = elders.includes(run.who), c = cells[i];
      clear(); c.className = elder ? "oops" : "wet"; c.textContent = elder ? "🙏" : "💦";
      if (!elder) { run.good++; tone(740, 0.08); } else tone(220, 0.2);
      setTimeout(() => { if (run.at !== i && c.className) { c.className = ""; c.textContent = ""; } }, 350);
      count.textContent = "ถูกจังหวะ " + run.good + " • เหลือ " + (12 - run.n);
    }
    run.step = () => {
      if (festRun !== run || !panel.open) return clearInterval(run.timer);
      settle();
      if (run.n === 12) { clearInterval(run.timer); festRun = null; return done(run.good >= 10 ? 3 : run.good >= 6 ? 2 : 1, "สาดถูกจังหวะ " + run.good + " จาก 12 เปียกกันทั้งลาน"); }
      run.n++;
      run.who = rnd() < 0.25 ? elders[Math.floor(rnd() * 2)] : young[Math.floor(rnd() * young.length)];
      run.at = Math.floor(rnd() * 9);
      cells[run.at].className = "up"; cells[run.at].replaceChildren(npcFace(run.who, 72), shopEl("small", "", run.who));
      count.textContent = "ถูกจังหวะ " + run.good + " • เหลือ " + (12 - run.n);
    };
    run.timer = setInterval(run.step, 1150);
  },
  krathong(f, done) {
    const pick = { base: 1, flower: 0, wish: 0 }, leaf = countItem("bag", "f2") > 0;
    const parts = {
      base: ["ฐาน", ["🍃 ใบตอง" + (leaf ? " (ใช้ 1 ใบ)" : " (ไม่มีในกระเป๋า)"), "🎋 กาบกล้วย", "🍞 ขนมปัง ปลากินได้"]],
      flower: ["ดอกไม้", ["🌼 ดาวเรือง", "🪷 บัวหลวง", "🌸 กล้วยไม้"]],
      wish: ["คำอธิษฐาน", ["🤝 ให้คนในหมู่บ้านรักกัน", "💪 ให้แข็งแรงทั้งปี", "🪙 ให้ค้าขายดี"]],
    };
    if (leaf) pick.base = 0;
    const body = spotPage(f.icon + " " + f.play[0], f.play[1]), look = shopEl("div", "krathong"), form = shopEl("div", "krathongForm");
    const show = () => {
      look.replaceChildren(shopEl("span", "flame", "🕯"), shopEl("span", "bloom", ["🌼", "🪷", "🌸"][pick.flower].repeat(3)), shopEl("i", "base" + pick.base));
      form.replaceChildren();
      for (const [key, [label, list]] of Object.entries(parts)) {
        const row = shopEl("div", "krathongRow");
        row.append(shopEl("strong", "", label));
        list.forEach((name, i) => { const b = control(name, () => { pick[key] = i; show(); }); b.setAttribute("aria-pressed", String(pick[key] === i)); b.disabled = key === "base" && i === 0 && !leaf; row.append(b); });
        form.append(row);
      }
    };
    show();
    const go = control("ลอยกระทง", () => {
      if (go.disabled) return;
      go.disabled = true; form.remove(); look.classList.add("float"); tone(520, 0.5); tone(780, 0.6, "sine", 0.4);
      const run = festRun = {};
      setTimeout(() => {
        if (festRun !== run || !panel.open) return;
        festRun = null;
        if (pick.base === 0) removeItem("bag", "f2", 1);
        let got = "";
        if (pick.wish === 0) { for (const who of f.guests) addRel(who, 1); got = "ทุกคนในงานรู้สึกอุ่นใจ ♥ +1"; }
        else if (pick.wish === 1) { s.energy = maxEnergy(); got = "รู้สึกสดชื่น พลังงานเต็ม"; }
        else { s.money += 200; got = "เจอซองที่ท่าน้ำ ฿200 เหมือนคำขอได้ยินแล้ว"; }
        done(pick.base === 0 ? 3 : 2, "กระทงลอยไปกับแสงจันทร์ • " + got);
      }, 2600);
    });
    go.className = "primary"; body.append(look, form, go);
  },
  // Four presses inside the moving green band.
  beat(f, done) {
    const [title, how, press, mark, good, miss] = f.play, body = spotPage(f.icon + " " + title, how);
    const track = shopEl("div", "fishTrack festTrack"), band = shopEl("i"), float = shopEl("span", "", mark), dots = shopEl("p", "festDots"), b = control(press, () => run.press()), rnd = talkRandom("beat" + f.id + s.day);
    const run = festRun = { n: 0, good: 0, marks: [], start: performance.now() };
    const zone = () => { run.zone = 0.18 + rnd() * 0.64; band.style.left = (run.zone - 0.13) * 100 + "%"; dots.textContent = run.marks.join(" ") + " ○".repeat(4 - run.n); };
    run.press = (at = fishAt(performance.now() - run.start)) => {
      if (festRun !== run) return;
      const ok = !!fishGrade(at, run.zone);
      run.n++; run.good += ok; run.marks.push(ok ? "●" : "✕"); tone(ok ? 700 + run.n * 60 : 200, 0.15);
      if (run.n < 4) return zone();
      festRun = null;
      done(run.good === 4 ? 3 : run.good >= 2 ? 2 : 1, (run.good >= 2 ? good : miss) + " " + run.good + " จาก 4 ครั้ง");
    };
    zone(); track.append(band, float); b.className = "primary"; body.append(dots, track, b); b.focus();
    (function move() { if (festRun !== run || !panel.open) return; float.style.left = fishAt(performance.now() - run.start) * 100 + "%"; requestAnimationFrame(move); })();
  },
  quiz(f, done) {
    const list = shuffled(kidQuestions, "quiz" + s.day).slice(0, 3);
    let right = 0;
    const next = (n, told = "") => {
      if (n === 3) return done(Math.max(1, right), "ตอบถูก " + right + " จาก 3 ข้อ เด็ก ๆ ปรบมือให้");
      const [q, ...answers] = list[n], body = spotPage(f.icon + " " + f.play[0], "ข้อ " + (n + 1) + " จาก 3" + told), row = shopEl("div", "quizRow");
      body.append(shopEl("p", "quizAsk", "🧒 “" + q + "”"));
      for (const a of shuffled(answers, q + s.day)) row.append(control(a, () => { const ok = a === answers[0]; right += ok; tone(ok ? 800 : 220, 0.15); next(n + 1, ok ? " • ข้อก่อนถูกต้อง!" : " • ข้อก่อนตอบว่า " + answers[0]); }));
      body.append(row); row.firstChild.focus();
    };
    next(0);
  },
  ox(f, done) {
    const trays = [["🌾", "ข้าวเปลือก", "ปีนี้ข้าวงาม"], ["🌽", "ข้าวโพด", "ปีนี้พืชไร่ดี"], ["🌿", "หญ้าสด", "ปีนี้น้ำท่าบริบูรณ์"]];
    const body = spotPage(f.icon + " " + f.play[0], f.play[1]), row = shopEl("div", "oxRow"), ox = shopEl("div", "ox", "🐃");
    trays.forEach(([icon, name], i) => row.append(control(icon + " " + name, () => {
      if (row.dataset.done) return;
      row.dataset.done = "1";
      const eats = Math.floor(talkRandom("ox" + s.day + gameYear())() * 3), run = festRun = {};
      row.children[i].setAttribute("aria-pressed", "true"); ox.style.left = (eats * 2 + 1) / 6 * 100 + "%"; tone(180, 0.4, "triangle");
      setTimeout(() => { if (festRun !== run || !panel.open) return; festRun = null; done(eats === i ? 3 : 2, "ทองดีเลือก" + trays[eats][1] + " ยายมาทำนายว่า" + trays[eats][2]); }, 1700);
    })));
    const pen = shopEl("div", "oxPen"); pen.append(ox);
    body.append(pen, row);
  },
};

// --- Page listing all of them ---
function nextFestivals() {
  const out = new Map();
  for (let d = s.day; d < s.day + 370 && out.size < festivals.length; d++) for (const h of holidaysOn(d)) {
    const f = festivals.find((x) => x.id === h.id);
    if (f && !out.has(f) && !(festJoined(f) && d - s.day < 10)) out.set(f, d);
  }
  return [...out].sort((a, b) => a[1] - b[1]);
}
function festivalBook() {
  scene = null;
  const body = spotPage("🎊 สมุดเทศกาล", "งานของหมู่บ้านทั้งปี ร่วมได้ปีละครั้ง");
  for (const [f, day] of nextFestivals()) {
    const mine = s.fest[f.id], row = shopEl("div", "spotNote festNote"), away = day - s.day;
    row.append(shopEl("span", "", f.icon), shopEl("strong", "", f.name + (mine ? " " + festStars(mine[1]) : "")),
      shopEl("small", "", thaiDateText(day) + " " + festHours(f) + " • " + townPlaces[f.place].name + " • " + (away ? "อีก " + away + " วัน" : "วันนี้")));
    if (mine) row.append(control("▶ ดูอีกครั้ง", () => joinFestival(f, true)));
    body.append(row);
  }
}
const plainNoticeBoard = noticeBoard;
noticeBoard = function () {
  plainNoticeBoard();
  const b = control("🎊 สมุดเทศกาล", () => festivalBook()); b.className = "primary";
  panel.querySelector(".spotBody").append(b);
};
spotJobs.square.about = "ดูข่าว งานประกวด วันเกิด และเทศกาลของหมู่บ้าน";

// --- Telling the player: morning summary, calendar, map page ---
const plainReminders = reminderLines;
reminderLines = function () {
  const out = plainReminders(), f = festivalOn();
  if (f && !festJoined(f)) out.push(f.icon + " วันนี้มี" + f.name + " ที่" + townPlaces[f.place].name + " " + festHours(f));
  return out;
};
const plainFestDays = dayEvents;
dayEvents = function (day, crop) {
  const out = plainFestDays(day, crop);
  for (const h of holidaysOn(day)) {
    const f = festivals.find((x) => x.id === h.id);
    if (f) out.push({ icon: f.icon, tag: "งานหมู่บ้าน", name: f.name, where: townPlaces[f.place].name + " " + festHours(f), text: festJoined(f, day) && day >= s.fest[f.id][0] ? "ร่วมงานปีนี้แล้ว " + festStars(s.fest[f.id][1]) : "ชาวบ้านมารวมกัน มีกิจกรรมและของฝาก • ร่วมได้ปีละครั้ง", at: f.place, go: "map" });
  }
  return out;
};
const plainVillageMap = villageMap;
villageMap = function (...a) {
  const r = plainVillageMap(...a), f = festivalOn(), paper = panel.querySelector(".mapPaper");
  if (!f || !paper || festJoined(f) || 6 + s.t / 60 >= f.hours[1]) return r;
  const card = shopEl("div", "questCard festCard"), body = shopEl("div"), acts = shopEl("div", "questActs");
  body.append(shopEl("strong", "", f.name), shopEl("small", "", "📍 " + townPlaces[f.place].name + " · " + festHours(f)));
  acts.append(control(festOpen(f) ? "ไปร่วมงาน" : "ยังไม่ถึงเวลา", () => { if (town && hall) leaveHall(); visitPlace(f.place); }));
  acts.firstChild.disabled = !festOpen(f) || (!town && s.t >= townClose);
  card.append(shopEl("span", "festIcon", f.icon), body, acts);
  paper.querySelector("h2").after(card);
  return r;
};

// --- Drawing, called by drawTown: decorations under the people, lights over the night, speech on top ---
const festCenter = (f) => { const list = festSlots[f.place]; return [list.reduce((t, p) => t + p[0], 0) / list.length, list.reduce((t, p) => t + p[1], 0) / list.length]; };
function festRopes(f) { // pairs of pole tops around the place
  const [u, v] = [townPlaces[f.place].x, townPlaces[f.place].y];
  return [[u - 92, v - 58, u - 4, v - 66], [u - 4, v - 66, u + 84, v - 58]];
}
function drawFestival(ox, oy, now) {
  const f = festivalNow();
  if (!f) return;
  const k = townScale;
  for (const [a, b, c, d] of festRopes(f)) {
    const x1 = a * k - ox, y1 = b * k - oy, x2 = c * k - ox, y2 = d * k - oy;
    for (const [x, y] of [[x1, y1], [x2, y2]]) {
      for (const [w, c] of [[5, "#6b4022"], [3.2, "#d9a84f"]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y + 112); g.stroke(); }
      g.lineWidth = 4.4; g.strokeStyle = "#a87430"; for (let n = 14; n < 110; n += 24) { g.beginPath(); g.moveTo(x, y + n); g.lineTo(x, y + n + 1.6); g.stroke(); }
    }
    g.lineWidth = 1.2; g.strokeStyle = "#5b3a1c"; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 26, x2, y2); g.stroke();
    for (let i = 1; i < 12; i++) {
      const t = i / 12, x = x1 + (x2 - x1) * t, y = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + 26) + t * t * y2, sway = Math.sin(now / 500 + i) * 1.5;
      if (f.night) { if (i % 2) propPic(g, "fest_props", "lantern" + (i >> 1) % 3, x, y + 21, 1.05); continue; }
      const cut = (a, b) => { g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + b, y); g.lineTo(x + sway, y + 13); g.closePath(); g.fill(); };
      g.fillStyle = f.colors[i % 3]; cut(-6, 6); g.fillStyle = "#5b2a1024"; cut(1, 6);
    }
  }
}
// Things standing at each festival: picture, place on the map (open ground) and size.
const festThings = {
  newyear: [["alms", 314, 150, 1.1], ["alms", 530, 140, 1.1]], outlent: [["alms", 314, 150, 1.1], ["alms", 530, 140, 1.1]],
  lent: [["candle", 312, 150, 1.2], ["candle", 528, 141, 1.2]],
  children: [["balloons", 588, 181, 1.15], ["balloons", 706, 149, 1.15]],
  songkran: [["waterjar", 462, 318, 1.2], ["chedi", 530, 314, 1.2]],
  ploughing: [["trays", 76, 435, 1.2]], mother: [["feast", 540, 314, 1.1]],
  loykrathong: [["krathongs", 622, 417, 1.15]], father: [["nets", 624, 419, 1.2]],
  newyearseve: [["rockets", 464, 319, 1.1], ["feast", 542, 314, 1.1]], wedding: [["arch", 412, 296, 1.35], ["feast", 542, 314, 1.1]],
};
function festivalThings() { // for drawTown's list, sorted with the people
  const f = festivalNow();
  return f ? (festThings[f.id] || []).map(([name, a, b, k]) => [name, ...festShift(f.place, a, b), k]).map(([name, u, v, k]) => [v * townScale, u * townScale, () => propPic(g, "fest_props", name, 0, 0, k)]) : [];
}
function drawFestivalLights(ox, oy, now) {
  const f = festivalNow();
  if (!f) return;
  const k = townScale;
  if (f.night) {
    g.save(); g.globalCompositeOperation = "lighter";
    for (const [a, b, c, d] of festRopes(f)) for (let i = 1; i < 12; i++) {
      const t = i / 12, x = (a + (c - a) * t) * k - ox, y1 = b * k, y2 = d * k, y = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + 26) + t * t * y2 - oy + 5;
      g.globalAlpha = 0.32 + 0.12 * Math.sin(now / 300 + i * 2); g.fillStyle = "#ffb650"; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill();
    }
    g.restore();
  }
  if (f.id === "loykrathong") for (let i = 0; i < 9; i++) {
    const t = (now / 26000 + i / 9) % 1, [u, v] = festShift("beach", 610 + t * 150, 440 + (i % 3) * 13), x = u * k - ox, y = (v + Math.sin(now / 900 + i) * 1.2) * k - oy;
    g.globalAlpha = Math.min(1, t * 8, (1 - t) * 8); g.fillStyle = "#ffcf6a55"; g.beginPath(); g.arc(x, y - 3, 13, 0, 7); g.fill();
    propPic(g, "fest_props", "float_", x, y, 0.75); g.globalAlpha = 1;
  }
  if (f.id === "newyearseve") for (let i = 0; i < 3; i++) {
    const t = (now / 2600 + i / 3) % 1, n = Math.floor(now / 2600 + i / 3) + i * 7, x = W * (0.2 + ((n * 37) % 60) / 100), y = H * (0.12 + ((n * 23) % 18) / 100);
    g.fillStyle = f.colors[n % 3]; g.globalAlpha = 1 - t;
    for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2, r = 46 * Math.sqrt(t); g.fillRect(x + Math.cos(a) * r - 1.5, y + Math.sin(a) * r + 14 * t * t - 1.5, 3, 3); }
    g.globalAlpha = 1;
  }
}
// One person speaks at a time; the lines follow each other like a conversation.
function drawFestivalChat(ox, oy, now) {
  const f = festivalNow();
  if (!f || panel.open || now % 3800 > 3300) return;
  const [who, line] = f.chat[Math.floor(now / 3800) % f.chat.length];
  if (folk[who] && !folk[who].path.length) townBubble(who, line, ox, oy);
}
// A speech bubble over someone standing in the village.
function townBubble(who, line, ox, oy) {
  const p = folk[who];
  const px = p.u * townScale - ox, py = p.v * townScale - oy - villagers[who].h - 26;
  if (px < -20 || px > W + 20 || py < 0 || py > H) return;
  g.font = "bold 12px system-ui, sans-serif"; g.textAlign = "center";
  // A long line breaks at the space nearest its middle.
  let rows = [line];
  if (g.measureText(line).width > Math.min(230, W - 30) && line.includes(" ")) {
    const mid = line.length / 2, cut = [...line.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    rows = [line.slice(0, cut), line.slice(cut + 1)];
  }
  const w = Math.max(...rows.map((r) => g.measureText(r).width)) + 18, up = (rows.length - 1) * 15;
  if (w > W - 8) return;
  const x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, px));
  g.fillStyle = "#fffbe9"; g.strokeStyle = "#7a4a1e"; g.lineWidth = 1.5;
  g.beginPath(); g.roundRect(x - w / 2, py - 15 - up, w, 22 + up, 9); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(px - 4, py + 6.5); g.lineTo(px + 4, py + 6.5); g.lineTo(px, py + 13); g.closePath(); g.fill();
  g.fillStyle = "#492811"; rows.forEach((r, i) => g.fillText(r, x, py - up + i * 15));
}

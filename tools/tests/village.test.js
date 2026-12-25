// The village: the walkable map, where people are, three-answer talks, hearts, presents, errands,
// the map page and the relationship book, saves, and layouts.
const { fixture } = require("./lib");
module.exports = async (t) => {
  let p = await t.open();
  const data = await p.evaluate(() => {
    const bad = [], items = (list) => list.every(validItemId);
    for (const [who, v] of Object.entries(villagers)) {
      if (v.talks.length < 8 || v.idle.length !== 3 || v.traits.length !== 3 || v.events.length !== 3) bad.push(who + " counts");
      for (const [i, x] of v.talks.entries()) if (x.slice(1).map((a) => a[1]).sort().join() !== "-1,1,2") bad.push(who + " talk " + i);
      for (const e of v.events) if ([e.ask, e.ask2].some((q) => q?.length !== 3 || !q.every((a) => a[1] > 0 && a[2]) || new Set(q.map((a) => a[0])).size !== 3) || !e.open || e.more?.length !== 3 || !e.end?.[0] || !townPlaces[e.at] || !e.more.every((l) => l[0] === who || l[0] === "คุณ")) bad.push(who + " " + e.name);
      if (!items([...v.love, ...v.like, ...v.hate, ...v.gifts]) || new Set([...v.love, ...v.like, ...v.hate]).size !== v.love.length + v.like.length + v.hate.length) bad.push(who + " items");
      if (!villagers[v.tip[0]] || v.tip[0] === who) bad.push(who + " tip");
    }
    // The right answer must not stand out by length: count how often it is the longest of the three.
    let long = 0, all = 0;
    for (const v of Object.values(villagers)) for (const x of v.talks) { const a = x.slice(1), r = a.find((y) => y[1] === 2); all++; if (a.every((y) => y === r || y[0].length < r[0].length)) long++; }
    return { bad, people: villagerNames.length, share: long / all };
  });
  t.check("18 people have complete talks, events and real items", data.people === 18 && !data.bad.length, data);
  t.check("the right answer is not simply the longest", data.share > 0.15 && data.share < 0.6, data.share);

  // Every one of the 45 scenes plays to its end.
  const scenes = await p.evaluate(() => {
    const bad = [];
    for (const who of villagerNames) villagers[who].events.forEach((e, i) => {
      replayEvent(who, i); let asked = 0, n = 0;
      for (; n < 16 && !panel.querySelector(".bookEvent"); n++) { const b = [...panel.querySelectorAll(".talkButtons button")]; if (b.length === 3) asked++; if (/undefined|null/.test(panel.textContent)) bad.push(who + i + " text"); b[(n * 7 + i) % b.length].click(); }
      if (asked !== 2 || n !== 7 + e.lines.length) bad.push(who + i + " " + asked + "/" + n);
      panel.close();
    });
    bookTab = 0; return bad;
  });
  t.check("all 45 heart scenes play through two choices", !scenes.length, scenes);

  const map = await p.evaluate(() => {
    const o = { far: [], apart: [] };
    const home = [s.x, s.y], time = s.t;
    enterVillage();
    o.in = !!town && s.x > 900 && document.body.classList.contains("village") && s.t === time + villageTrip;
    // One start in each scene: its first way in. The walk itself never leaves a scene.
    const q = zoneIds.map((z) => townNear(...exitUnit(z, townZones[z].exits[0], 84))), seen = new Set(q.map((a) => K(...a)));
    for (let n = 0; n < q.length; n++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const x = q[n][0] + a, y = q[n][1] + b;
      if ((a || b) && !seen.has(K(x, y)) && walkable(x, y) && openStep(q[n][0], q[n][1], x, y)) { seen.add(K(x, y)); q.push([x, y]); }
    }
    o.tiles = q.length;
    for (const [key, pl] of Object.entries(townPlaces)) for (const [u, v] of [[pl.x, pl.y], ...pl.slots]) {
      const n = townNear(u, v);
      if (!n || !seen.has(K(...n))) { o.far.push(key + " " + u + "," + v); continue; }
      const [a, b] = townUnit(...n);
      if (Math.hypot(a - u, (b - v) * 1.6) > 24) o.far.push(key + " gap " + Math.round(Math.hypot(a - u, (b - v) * 1.6)));
    }
    for (let m = 0; m < 1080; m += 30) {
      const spots = new Set();
      for (const who of villagerNames) { const at = placeOf(who, m); if (at === "home") continue; const k = slotOf(who, at).join(); if (spots.has(k)) o.apart.push(who + " " + m); spots.add(k); }
    }
    leaveVillage();
    o.back = !town && s.x === home[0] && s.y === home[1] && !document.body.classList.contains("village");
    return o;
  });
  t.check("going to the village and back takes 15 minutes and keeps the farm spot", map.in && map.back, map);
  t.check("every place and person can be reached on foot", !map.far.length && map.tiles > 300, map);
  t.check("no two people share a spot at any hour", !map.apart.length, map.apart);

  const talk = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), btns = () => [...panel.querySelectorAll(".talkButtons button")], text = () => panel.querySelector(".talkBox p").textContent;
    s.t = 120; s.day = 40; s.rel = {}; s.npc = { been: 1, who: {} }; s.quests = { day: 40, seq: 0, list: [], track: 0, done: 0 };
    enterVillage("bakery"); draw();
    openTalk("บัว");
    o.intro = panel.open && btns().length === 1; btns()[0].click();
    o.three = btns().length === 3 && panel.querySelector(".talkView").classList.contains("asking");
    todayTalk = () => null; // the ordinary talks; season.test.js has the others
    const answerFor = (who, effect) => { const line = text(); const x = villagers[who].talks.find((y) => y[0] === line); const a = x.slice(1).find((y) => y[1] === effect); return btns().find((b) => b.textContent.endsWith(a[0])); };
    answerFor("บัว", 2).click();
    o.right = s.rel["บัว"] === 3 && !!panel.querySelector(".talkPop"); btns()[0].click();
    o.hub = btns().length === 3; const before = s.rel["บัว"];
    btns()[2].click(); openTalk("บัว");
    o.once = !panel.querySelector(".asking") && s.rel["บัว"] === before; endTalk();
    s.day++; s.rel["บัว"] = 5; openTalk("บัว"); answerFor("บัว", -1).click();
    o.wrong = s.rel["บัว"] === 3 && !!panel.querySelector(".talkPop.sad"); endTalk();
    // Every talk is heard once before one comes back, and a repeat is worth less.
    const heard = [...known("บัว").had];
    for (let i = 0; i < 6; i++) { s.day++; openTalk("บัว"); answerFor("บัว", 2).click(); endTalk(); s.rel["บัว"] = 5; }
    o.all = new Set(known("บัว").had).size === 8;
    s.day++; s.rel["บัว"] = 10; openTalk("บัว"); answerFor("บัว", 2).click(); o.again = s.rel["บัว"] === 12; endTalk();
    o.traits = traitsKnown("บัว") === 3; s.npc.merit = s.day + 1; s.day++; s.rel["บัว"] = 10; openTalk("บัว"); answerFor("บัว", 2).click(); o.merit = s.rel["บัว"] === 13; endTalk();
    // A heart event plays instead of the day's talk, once.
    s.day++; s.rel["บัว"] = 25; s.inv.bag = []; openTalk("บัว");
    o.setting = !!panel.querySelector(".setting") && panel.querySelector(".talkName").hidden;
    for (let i = 0; i < 4 && btns().length === 1; i++) btns()[0].click();
    o.event = text() === villagers["บัว"].events[0].lines.at(-1)[1] && btns().length === 3;
    btns()[0].click(); o.half = !known("บัว").ev.length && s.rel["บัว"] === 25; endTalk();
    // Closed half way: it starts over next time, and both answers are needed.
    openTalk("บัว"); const ev0 = villagers["บัว"].events[0], choose = (q) => { for (let i = 0; i < 8 && btns().length === 1; i++) btns()[0].click(); const b = btns().find((x) => x.textContent.endsWith(q.find((a) => a[1] === 2)[0])); b?.click(); return !!b; };
    o.restart = choose(ev0.ask); o.second = choose(ev0.ask2) && s.rel["บัว"] === 29; btns()[0].click(); o.closing = text() === ev0.end[0]; btns()[0].click(); o.toHub = btns().length >= 3 && !panel.querySelector(".asking");
    const relNow = s.rel["บัว"], bagNow = JSON.stringify(s.inv.bag); endTalk(); replayEvent("บัว", 0); o.replay = choose(ev0.ask) && choose(ev0.ask2) && s.rel["บัว"] === relNow && JSON.stringify(s.inv.bag) === bagNow; btns()[0].click(); btns()[0].click(); o.replayBook = !!panel.querySelector(".bookEvent"); bookTab = 0; panel.close(); if (!known("บัว").gift) openTalk("บัว");
    o.eventDone = known("บัว").ev.join() === "0" && s.rel["บัว"] > 25 && countItem("bag", villagers["บัว"].gifts[0]) === 3; endTalk();
    // Order of the answers changes between days.
    const orders = new Set(); for (let d = 0; d < 12; d++) orders.add(shuffled([0, 1, 2], "บัว" + d + "a").join()); o.shuffle = orders.size >= 4;
    s.day++; s.rel["ลิน"] = 0; openTalk("ลิน"); btns()[0].click(); panel.dispatchEvent(new KeyboardEvent("keydown", { code: "Digit2", bubbles: true })); o.keys = talkedToday("ลิน"); endTalk();
    await wait(30);
    return o;
  });
  for (const [k, ok] of Object.entries(talk)) t.check("talk: " + k, ok, talk);

  const gifts = await p.evaluate(() => {
    const o = {}; s.day = 60; s.rel = { "ป้าแดง": 50 }; s.npc.who = {};
    s.inv.bag = [{ id: "c29", g: "C", n: 9 }, { id: "m3", g: "C", n: 9 }, { id: "c10", g: "C", n: 9 }];
    const give = (id) => { s.day++; const r = giveGift("ป้าแดง", id); return r?.got; };
    o.love = give("c29") === 6; o.sameDay = giveGift("ป้าแดง", "c29") === null && countItem("bag", "c29") === 8;
    o.hate = give("m3") === -3; o.weekly = give("c29") === 0;
    s.day += 8; o.nextWeek = give("c29") === 6; s.day += 8; o.plain = give("c10") === 1;
    o.learned = known("ป้าแดง").likes.c29 === "love" && known("ป้าแดง").likes.m3 === "hate";
    while (!birthdayOf("ป้าแดง")) s.day++;
    s.day--; o.birthday = give("c29") === 12;
    s.rel["ป้าแดง"] = 99; s.day += 9; give("c29"); o.cap = s.rel["ป้าแดง"] === 100;
    return o;
  });
  for (const [k, ok] of Object.entries(gifts)) t.check("gift: " + k, ok, gifts);

  const quests = await p.evaluate(() => {
    const o = {}, kinds = new Set(); let bad = 0, most = 0, pays = 0, made = 0;
    s.quests = { day: 0, seq: 0, list: [], track: 0, done: 0 };
    for (let d = 1; d < 366; d++) { s.day = d; const n = s.quests.seq; refreshQuests(); refreshQuests(); if (s.quests.seq - n > 1) bad++; most = Math.max(most, s.quests.list.length);
      for (const q of s.quests.list) { kinds.add(q.k); if (q.due < d || !questName(q) || (q.k === "bring" && !validItemId(q.item)) || (q.k === "letter" && q.to === q.who)) bad++; } if (s.quests.seq > n) { made++; pays += s.quests.list.at(-1).pay; } if (d % 2) s.quests.list.shift(); }
    o.kinds = kinds.size === 3; o.valid = !bad && most <= 3; o.pay = pays / made > 40 && pays / made < 400; o.avg = Math.round(pays / made);
    const btn = (x) => [...panel.querySelectorAll(".talkButtons button")].find((b) => b.textContent.includes(x));
    s.day = 400; s.t = 200; s.rel = {}; s.money = 100; s.npc.who = {}; for (const w of ["ยายมา", "ครูแอน", "พี่ต้น"]) known(w).day = 400;
    s.quests.list = [{ id: 1, k: "bring", who: "ยายมา", item: "f1", n: 2, due: 402, pay: 70 }, { id: 2, k: "letter", who: "ครูแอน", to: "พี่ต้น", got: 0, due: 402, pay: 60 }, { id: 3, k: "visit", who: "พี่ต้น", due: 402, pay: 40 }];
    s.inv.bag = [{ id: "f1", g: "C", n: 1 }];
    openTalk("ยายมา"); o.lack = btn("เห็ดป่า").disabled; endTalk();
    addItem("bag", "f1", 2); o.mark = questMark("ยายมา") === "!"; openTalk("ยายมา"); btn("เห็ดป่า").click(); o.bring = s.money === 170 && countItem("bag", "f1") === 1 && s.rel["ยายมา"] === 3; endTalk();
    o.markMoves = questMark("ครูแอน") === "!"; openTalk("ครูแอน"); btn("รับของ").click(); endTalk();
    openTalk("พี่ต้น"); o.visit = s.money === 210; btn("ส่งซอง").click(); o.letter = s.money === 270 && s.rel["ครูแอน"] === 2 && s.rel["พี่ต้น"] === 6 && !s.quests.list.length; endTalk();
    s.quests.list = [{ id: 9, k: "visit", who: "บัว", due: 399, pay: 40 }]; s.quests.day = 0; refreshQuests(); o.expires = !s.quests.list.some((q) => q.id === 9);
    return o;
  });
  for (const [k, ok] of Object.entries(quests)) t.check("errand: " + k, ok, quests);

  const guard = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    s.t = 200; if (!town) enterVillage();
    const spot = K(town.x, town.y);
    enter(5); o.enter = !town && room === 5 && K(s.x, s.y) === spot; leave();
    enterVillage(); s.day = 401; sleepDay(true); o.sleep = !town && s.x < 900; if (room >= 0) leave(); if (panel.open) panel.close();
    enterVillage(); mount(); o.bike = !ride; runSlot(9); o.slot = tool === 0; o.charge = canCharge() === false; petsPage(); o.pets = !town; panel.close();
    s.t = 1030; enterVillage(); o.late = !town; s.t = 200;
    // People walk to their next place while the player watches.
    enterVillage("market"); s.t = 295; placeFolk(); s.t = 301; const f = folk["ยายมา"], a = [f.u, f.v]; s.t = 235; placeFolk(); s.t = 245; draw(); await wait(700); const y = folk["ยายมา"];
    o.walks = y.place === "market" && y.path.length > 0;
    s.t = 1000; for (let i = 0; i < 3; i++) draw(); o.home = !folk["ยายมา"];
    // Tapping someone far away walks there and starts the talk.
    s.t = 200; placeFolk(); s.quests.list = []; meet("เหมย"); for (let i = 0; i < 80 && !panel.open; i++) await wait(100); o.meet = !!panel.querySelector(".talkView"); if (panel.open) panel.close();
    leaveVillage();
    return o;
  });
  for (const [k, ok] of Object.entries(guard)) t.check("village: " + k, ok, guard);

  const spots = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    s.day = 500; s.t = 200; s.energy = 50; s.spots = {}; s.rel = {}; s.inv.bag = [{ id: "c1", g: "C", n: 2 }];
    enterVillage("temple"); draw(); o.button = !spotBtn.hidden && spotBtn.textContent.includes("ทำบุญ");
    spotBtn.click(); panel.querySelector(".giftBtn").click(); o.merit = meritToday() && countItem("bag", "c1") === 1 && !!spotBlock("temple");
    townPut(...townNear(townPlaces.library.x, townPlaces.library.y)); const xp = skillXp(9), t0 = s.t; doSpot("library"); [...panel.querySelectorAll(".spotRow button")][1].click(); o.read = skillXp(9) === xp + 8 && s.t === t0 + 45;
    doSpot("park"); o.rest = s.energy === 70; doSpot("park"); o.restOnce = s.energy === 70;
    doSpot("cave"); o.wild = s.energy === 64 && s.inv.bag.reduce((n, u) => n + u.n, 0) === 4;
    s.t = 200; s.life.list = []; doSpot("bakery"); o.help = s.rel["บัว"] === 2 && countItem("bag", "banana") === 2 && s.energy === 59; doSpot("dairy"); o.helpOnce = s.energy === 59;
    doSpot("beach"); const z = fishRun.zone; fishRun.id = "fish"; pullFish(z); o.fishS = countItem("bag", "fish", "S") === 1; doSpot("beach"); fishRun.id = "fish"; pullFish(fishRun.zone > 0.5 ? 0 : 1); o.miss = countItem("bag", "fish") === 1; doSpot("beach"); pullFish(fishRun.zone > 0.5 ? 0 : 1); doSpot("beach"); o.thrice = !fishRun && s.energy === 47;
    if (panel.open) panel.close(); doSpot("square"); o.board = panel.open; panel.close();
    s.day++; s.energy = 3; o.tired = !!spotBlock("beach") && !spotBlock("library"); s.energy = 50; s.t = 1060; o.late = !!spotBlock("park");
    // Gone when back on the farm.
    s.t = 200; draw(); leaveVillage(); await wait(80); o.hidden = spotBtn.hidden; return o;
  });
  for (const [k, ok] of Object.entries(spots)) t.check("activity: " + k, ok, spots);

  const fair = await p.evaluate(() => {
    const o = {}, v = (id) => (/^p/.test(id) ? goodsPrice(id, "C") : itemBase(id) || fishPrice);
    o.presents = villagerNames.every((w) => villagers[w].gifts.every((id) => [3, 6].every((h) => { const n = presentCount(id, h); return n >= 1 && n <= 3 && n * v(id) <= Math.max(presentWorth(h), 160); })));
    o.help = Object.values(helpJobs).every(([, , id, n]) => n * v(id) >= 30 && n * v(id) <= 80);
    const was = s.rel["บัว"], merit = s.npc.merit; s.npc.merit = 0; s.rel["บัว"] = 59; o.early = talkGain("บัว", 2) === 3 && talkGain("บัว", 2, true) === 2; s.rel["บัว"] = 60; o.late = talkGain("บัว", 2) === 2 && talkGain("บัว", 2, true) === 2 && talkGain("บัว", 1) === 1 && talkGain("บัว", -1) === -2; s.rel["บัว"] = was; s.npc.merit = merit;
    return o;
  });
  t.check("village rewards stay within their budget", Object.values(fair).every((x) => x === true), fair);
  const keep = await p.evaluate(() => { s.rel["ลิน"] = 34; known("ลิน").likes.c5 = "love"; s.quests.track = 0; s.quests.day = 0; refreshQuests(); commitSave(); return { npc: JSON.stringify(s.npc), q: JSON.stringify(s.quests) }; });
  await p.reload(); await p.waitForTimeout(1300);
  t.check("friends and errands survive a reload", await p.evaluate((k) => JSON.stringify(s.npc) === k.npc && JSON.stringify(s.quests) === k.q && s.rel["ลิน"] === 34, keep));
  const imp = await p.evaluate(async () => {
    const o = {}; let alerts = 0; window.alert = () => alerts++; window.confirm = () => false;
    const base = JSON.parse(JSON.stringify(s));
    const f = async (d) => { alerts = 0; await restoreSave({ files: [new File([JSON.stringify(d)], "a.json")], value: "" }); return alerts; };
    o.good = (await f(base)) === 0; o.who = (await f({ ...base, npc: { who: { "ใครก็ไม่รู้": {} } } })) === 1; o.quest = (await f({ ...base, quests: { day: 1, seq: 1, done: 0, list: [{ id: 1, k: "bring", who: "ลิน", item: "zz", n: 1, due: 3, pay: 5 }] } })) === 1;
    return o;
  }).catch((e) => ({ error: String(e).slice(0, 200) }));
  for (const [k, ok] of Object.entries(imp)) t.check("import: " + k, ok === true, imp);
  const old = await t.open({ save: fixture("save-v030.json") });
  t.check("an old save opens the village, the map and the book", await old.evaluate(() => { s.t = 100; enterVillage(); draw(); villageMap(); const a = panel.querySelectorAll(".mapPin").length === 18; friendsBook(); return a && panel.querySelectorAll(".bookList button").length === 18 && !!town; }));

  for (const [w, h] of [[1280, 720], [390, 844], [360, 640], [844, 390]]) {
    const q = await t.open({ viewport: { width: w, height: h }, wait: 900 });
    const bad = await q.evaluate(() => {
      const out = [], check = (name, all) => {
        if (panel.scrollWidth > panel.clientWidth + 1) out.push(name + " wide");
        for (const b of panel.querySelectorAll(all)) { const r = b.getBoundingClientRect(); if (r.height < 43.5 && !b.closest("[hidden]")) out.push(name + " small " + b.textContent.slice(0, 12) + " " + Math.round(r.height)); if (r.left < -1 || r.right > innerWidth + 1) if (!b.closest(".bookList,.mapPeople")) out.push(name + " out " + b.textContent.slice(0, 12)); }
      };
      s.t = 200; s.quests = { day: s.day, seq: 2, list: [{ id: 1, k: "bring", who: "ยายมา", item: "f1", n: 2, due: s.day + 2, pay: 70 }, { id: 2, k: "letter", who: "ผู้ใหญ่บ้าน", to: "พิมพ์ชนก", got: 0, due: s.day, pay: 60 }], track: 1, done: 0 };
      enterVillage("market"); draw(); const bar = [...document.querySelectorAll("#bar button")]; if (bar.length !== 6 || bar.some((b) => b.getBoundingClientRect().right > innerWidth + 1)) out.push("bar");
      for (const who of ["บัว", "เหมย", "ผู้ใหญ่บ้าน", "ครูแอน"]) { openTalk(who); panel.querySelector(".talkButtons button").click();
        check(who, "button"); const box = panel.querySelector(".talkBox").getBoundingClientRect(), top = panel.querySelector(".talkBadge").getBoundingClientRect(); if (box.bottom > innerHeight + 1 || box.top < top.bottom - 2) out.push(who + " box " + Math.round(box.top) + "-" + Math.round(box.bottom)); panel.close(); }
      for (const k of ["temple", "library", "square", "beach"]) { if (panel.open) panel.close(); s.t = 200; s.energy = 50; doSpot(k); check(k, "button"); } fishRun = null; draw(); const sb = spotBtn.getBoundingClientRect(), dk = document.querySelector(".dock").getBoundingClientRect(); if (sb.width && (sb.bottom > dk.top || sb.right > innerWidth)) out.push("spot button");
      for (const who of villagerNames) villagers[who].events.forEach((e, i) => { replayEvent(who, i); const long = [e.open, ...e.lines.map((l) => l[1]), ...e.more.map((l) => l[1]), e.end[0]].sort((a, b) => b.length - a.length)[0]; tell(who, long, 0, () => {}); check(who + i, "button"); const q = [...e.ask, ...e.ask2].sort((a, b) => b[0].length - a[0].length).slice(0, 3); ask(who, long, q, 0, () => {}); check(who + i + " ask", "button"); panel.close(); });
      villageMap(); check("map", "button"); friendsBook(); check("book", "button"); bookTab = 1; friendsBook(); check("events", "button"); bookTab = 0; panel.close();
      return out;
    });
    t.check("fits " + w + "×" + h, !bad.length, bad);
  }
};

// After nine hearts: story data, going out, the ring, the proposal, the wedding, living together, family, saves, sizes.
module.exports = async (t) => {
  let p = await t.open();
  const setup = () => {
    window.btns = () => [...panel.querySelectorAll(".talkButtons button")];
    window.btn = (text) => btns().find((b) => b.textContent.includes(text));
    window.full = (who) => { s.rel[who] = 100; const k = known(who); k.ev = [0, 1, 2]; k.day = k.last = s.day; };
    window.run = () => { let asked = 0, n = 0; for (; n < 16 && panel.open && panel.querySelector(".talkBox"); n++) { const b = btns(); if (b.length === 3 && panel.querySelector(".asking")) asked++; else if (b.length !== 1) break; b[n % b.length].click(); } return [asked, n]; };
    window.go = (who) => { if (panel.open) panel.close(); s.t = 200; full(who); openTalk(who); };
  };
  await p.evaluate(setup);
  const data = await p.evaluate(() => {
    const bad = [], women = Object.keys(loveStories), family = Object.keys(familyStories);
    if ([...women, ...family].sort().join() !== villagerNames.slice().sort().join()) bad.push("people");
    const check = (who, key, e) => { if (!e.name || !e.open || !townPlaces[e.at] || e.lines.length < 3 || !e.lines.every((l) => ["", "คุณ", who].includes(l[0]) && l[1]) || e.ask.length !== 3 || !e.ask.every((a) => a[0] && a[1]) || e.end.length !== 2) bad.push(who + " " + key); };
    for (const who of women) { for (const k of storyNames) check(who, k, loveStories[who][k]); const v = loveStories[who]; if (v.vow.length !== 2 || v.sweet.length < 3 || v.home.length < 5 || !v.help.kind) bad.push(who + " extras"); }
    for (const who of family) { check(who, "family", familyStories[who]); if (familyStories[who].keep.length !== 2) bad.push(who + " keep"); }
    return bad;
  });
  t.check("every villager has a story after nine hearts", !data.length, data);
  const plays = await p.evaluate(() => {
    const bad = [];
    for (const who of villagerNames) for (const key of loveStories[who] ? storyNames : ["family"]) {
      let ended = 0; scene = null; playStory(who, key, () => { ended++; panel.close(); });
      const [asked, n] = run(); if (asked !== 1 || ended !== 1 || n < 6) bad.push([who, key, asked, n, ended].join(" ")); panel.close();
    }
    return bad;
  });
  t.check("all 39 stories play to the end", !plays.length, plays);

  const r = await p.evaluate(() => {
    const o = {}, L = () => s.love; s.day = 20; s.inv.bag = [];
    // Not before ten hearts and all three events.
    go("บัว"); s.rel["บัว"] = 95; hub("บัว"); o.notYet = !btn("บอกความในใจ"); s.rel["บัว"] = 100; hub("บัว"); btn("บอกความในใจ").click();
    btns()[0].click(); panel.close(); o.closed = L().stage === 0;
    go("บัว"); btn("บอกความในใจ").click(); run(); o.together = L().stage === 1 && L().who === "บัว" && stageOf("บัว") === "คนรัก";
    go("ลิน"); o.onlyOne = !btn("บอกความในใจ"); go("บัว"); o.dateWait = btn("เดตได้อีก 3 วัน").disabled;
    btn("ขอแต่งงาน").click(); o.tooSoon = panel.textContent.includes("เดตให้ครบ") && L().stage === 1;
    s.day += 3; s.energy = 50; go("บัว"); let t0 = s.t; btn("ชวนไปเดต").click(); run(); o.date = L().dates === 1 && s.t === t0 + 90 && s.energy === 70 && L().seen.includes("บัว:date1");
    s.day += 3; go("บัว"); s.t = 1000; hub("บัว"); o.late = btn("ดึกแล้ว").disabled; s.t = 200; hub("บัว"); btn("ชวนไปเดต").click(); run(); o.date2 = L().seen.includes("บัว:date2");
    // The ring takes one ore and three days at the workshop.
    go("ช่างภูผา"); o.needOre = btn("ฝากทำแหวน").disabled; addItem("bag", "m3", 1); hub("ช่างภูผา"); btn("ฝากทำแหวน").click(); o.ordered = countItem("bag", "m3") === 0 && L().ring === s.day + 3;
    go("ช่างภูผา"); o.making = btn("แหวนเสร็จอีก 3 วัน").disabled; s.day += 3; go("ช่างภูผา"); btn("รับแหวน").click(); o.ring = L().ring === -1;
    go("บัว"); btn("ขอแต่งงาน").click(); o.early = panel.textContent.includes("อีก 1 วัน"); s.day += 1;
    go("บัว"); btn("ขอแต่งงาน").click(); run(); o.engaged = L().stage === 2 && L().wed >= s.day + 7 && L().ring === 0;
    o.calendar = dayEvents(L().wed).some((e) => e.tag === "งานแต่ง"); panel.close();
    // Missing the day only moves it.
    const w = L().wed; s.day = w + 1; loveMorning(); o.moved = L().stage === 2 && L().wed > s.day && loveNews[0].includes("เลื่อน");
    s.day = L().wed; s.t = 60; o.before = !festivalNow(); s.t = 150; enterVillage("square");
    const f = festivalNow(); o.crowd = f?.id === "wedding" && f.guests.every((g) => folk[g]?.place === "square") && spotOffer().text.includes("งานแต่ง");
    const money = s.money; s.rel["ป้าแดง"] = 10; spotOffer().run(); run(); o.married = L().stage === 3 && s.money === money + 2000 && s.rel["ป้าแดง"] === 12 && !!panel.querySelector(".wedPair");
    o.after = !spotOffer()?.text.includes("งานแต่ง") && festivalNow() === f; panel.close(); leaveVillage(true);
    // Home before eight and at night, at work in between.
    s.day++; s.t = 10; o.home = spouseHome() === "บัว"; s.t = 200; o.work = !spouseHome() && placeOf("บัว") === "bakery"; s.t = 930; o.night = spouseHome() === "บัว" && placeName("บัว") === "บ้านเรา";
    enter(5); draw(); const [a, b] = floorPoint(...homeSpot); known("บัว").day = known("บัว").back = s.day;
    o.tap = tapSpouse(a, b - 60) && panel.querySelector(".talkBox p").textContent === dayLine("บัว") && loveStories["บัว"].home.includes(loveIdle("บัว")); panel.close();
    o.miss = !tapSpouse(a + 200, b); go("บัว"); o.noMore = !btn("ชวนไปเดต") && !btn("ขอแต่งงาน"); panel.close(); breakUp(); o.stays = L().stage === 3; leave();
    // Family.
    const e0 = maxEnergy(); go("ช่างภูผา"); btn("นั่งคุยกันยาว").click(); run(); o.family = isFamily("ช่างภูผา") && maxEnergy() === e0 + 2 && stageOf("ช่างภูผา") === "ครอบครัว"; go("ช่างภูผา"); o.familyOnce = !btn("นั่งคุยกันยาว"); panel.close();
    // Book.
    bookTab = 1; friendsBook("บัว"); const rows = [...panel.querySelectorAll(".bookEvent")].map((x) => x.textContent); o.book = rows.some((x) => x.includes("งานแต่งของเรา")) && rows.filter((x) => x.includes("ดูอีกครั้ง")).length === 7;
    const before = JSON.stringify([s.love, s.rel, s.t, s.money]); replayStory("บัว", "propose"); run(); o.replay = !!panel.querySelector(".bookEvent") && JSON.stringify([s.love, s.rel, s.t, s.money]) === before; panel.close(); bookTab = 0;
    return o;
  });
  for (const [k, ok] of Object.entries(r)) t.check(k, ok, r);

  const help = await p.evaluate(() => {
    const o = {}; const set = (who) => { s.love.who = who; s.love.stage = 3; s.love.wed = s.day - 3; loveMorning(); return loveNews.at(-1); };
    s.full = 50; set("บัว"); o.full = s.full === 70; s.energy = 50; set("น้ำฝน"); o.energy = s.energy === 65; const m = s.money; set("เหมย"); o.money = s.money === m + 80;
    const xp = skillTools.reduce((n, x) => n + skillXp(x), 0); set("พิมพ์ชนก"); o.xp = skillTools.reduce((n, x) => n + skillXp(x), 0) === xp + 6;
    s.inv.bag = []; set("สายธาร"); set("ลิน"); o.items = countItem("bag", "fish") === 1 && countItem("bag", "milk") === 1;
    while (rain()) s.day++; for (let i = 0; i < 12; i++) s.tiles[K(20 + i, 20)] = { kind: "plant", crop: 0, growth: 0, wet: false }; set("มะลิ");
    o.water = Object.values(s.tiles).filter((x) => x.kind === "plant" && x.wet).length === 10; for (let i = 0; i < 12; i++) delete s.tiles[K(20 + i, 20)];
    s.day = 400; let d = s.day; const w = realDate(s.love.wed = 30); while (realDate(d).m !== w.m || realDate(d).d !== w.d) d++; s.day = d; s.love.who = "บัว"; loveMorning(); o.year = loveNews.some((l) => l.includes("ครบรอบแต่งงาน"));
    // Leaving someone before the wedding.
    Object.assign(s.love, { who: "ลิน", stage: 1 }); s.rel["ลิน"] = 100; breakUp(); o.leave = !s.love.stage && !s.love.who && s.rel["ลิน"] === 70;
    s.day++; const day = s.day; Object.assign(s.love, { who: "บัว", stage: 3, wed: day - 5 }); s.full = 60; sleepDay(); o.summary = panel.textContent.includes("บัวทำข้าวเช้าไว้ให้"); panel.close();
    return o;
  });
  for (const [k, ok] of Object.entries(help)) t.check("morning: " + k, ok, help);

  const saved = await p.evaluate(() => { commitSave(); return [localStorage.baanNaPlay11, JSON.stringify(s.love)]; });
  const p2 = await t.open({ save: saved[0] });
  t.check("love survives a save", await p2.evaluate(() => JSON.stringify(s.love)) === saved[1]);

  await Promise.all([[1280, 720], [390, 844], [360, 640], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height } });
    await q.evaluate(setup);
    const bad = await q.evaluate(() => {
      const out = [], fits = (name) => { for (const b of panel.querySelectorAll(".talkButtons button")) { const z = b.getBoundingClientRect(); if (z.bottom > innerHeight + 1 || z.top < 0 || z.left < 0 || z.right > innerWidth || z.height < 40) out.push(name + " " + b.textContent + " " + Math.round(z.bottom)); } };
      for (const who of villagerNames) for (const key of loveStories[who] ? storyNames : ["family"]) {
        const e = storyOf(who, key); scene = null; playStory(who, key, () => {});
        for (let i = 0; i < 12 && btns().length === 1; i++) { fits(who + key + i); btns()[0].click(); } fits(who + key + " ask"); btns()[0].click(); fits(who + key + " reply"); btns()[0].click(); fits(who + key + " end"); panel.close();
      }
      Object.assign(s.love, { who: "บัว", stage: 1, dates: 2, last: 0, since: 0 }); s.day = 40; go("บัว"); scene.note = "ใช้เวลาด้วยกันชั่วโมงครึ่ง พลังงาน +20"; hub("บัว"); fits("hub");
      bookTab = 1; friendsBook("บัว"); if (panel.scrollWidth > panel.clientWidth + 1) out.push("book"); bookTab = 0; panel.close();
      s.love.stage = 2; s.love.wed = s.day; s.t = 150; festGames.wedding(festivalOn()); if (panel.scrollWidth > panel.clientWidth + 1) out.push("wedding"); panel.close();
      s.t = 10; enter(5); draw(); const [a, b] = floorPoint(...homeSpot), x = ox + a * unit, y = oy + (b - 80) * unit; if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) out.push("partner off screen");
      return out;
    });
    t.check("fits " + width + "x" + height, !bad.length, bad.slice(0, 8));
  }));
  t.check("no page errors", !t.errors.length, t.errors);
};

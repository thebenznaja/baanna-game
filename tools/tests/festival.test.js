// Village festivals: data, the crowd, the group scene, every game, rewards once a year, saves and screen sizes.
module.exports = async (t) => {
  let p = await t.open();
  await p.evaluate(() => {
    window.dayOf = (id, from = s.day) => { for (let d = from; d < from + 800; d++) if (holidaysOn(d).some((h) => h.id === id)) return d; };
    window.btns = () => [...panel.querySelectorAll(".talkButtons button")];
    window.toGame = (f, pick = 0) => { joinFestival(f); for (let i = 0; i < 12 && btns().length === 1; i++) btns()[0].click(); btns()[pick].click(); btns()[0].click(); };
    window.at = (id) => { if (town) leaveVillage(true); const f = festivals.find((x) => x.id === id); s.day = dayOf(id); s.t = (f.hours[0] - 6) * 60 + 5; s.fest = {}; return f; };
  });
  const data = await p.evaluate(() => {
    const bad = [];
    for (const f of festivals) {
      if (!thaiHolidays.some((h) => h.id === f.id) || !festGames[f.game] || !validItemId(f.gift) && !itemInfo(f.gift)) bad.push(f.id + " ids");
      if (f.guests.length > 8 || new Set(f.guests).size !== f.guests.length || f.guests.some((w) => !villagers[w])) bad.push(f.id + " guests");
      const talk = [...f.scene.slice(1), f.last, f.end, ...f.chat, ...f.ask.map((a) => [a[2], a[3]])];
      if (talk.some(([w, l]) => !f.guests.includes(w) || !l)) bad.push(f.id + " speaker " + talk.find(([w]) => !f.guests.includes(w)));
      if (f.ask.length !== 3 || f.ask.some((a) => Object.values(a[1]).reduce((x, y) => x + y) !== 4 || Object.keys(a[1]).some((w) => !f.guests.includes(w)))) bad.push(f.id + " ask");
      if (f.chat.some(([, l]) => l.length > 32)) bad.push(f.id + " long chat");
      if (festSlots[f.place].some(([u, v]) => { const n = townNear(u, v); if (!n) return true; const [a, b] = townUnit(...n); return Math.hypot(a - u, b - v) > 12; })) bad.push(f.id + " slots");
      if (townRooms[f.place]) bad.push(f.id + " indoors");
    }
    if (kidQuestions.some((q) => new Set(q).size !== 4)) bad.push("quiz");
    return bad;
  });
  t.check("festival data is complete", !data.length, data);
  t.check("every festival has things to look at", await p.evaluate(() => [...festivals.map((f) => f.id), "wedding"].every((id) => festThings[id]?.length && festThings[id].every(([n]) => propAtlas.fest_props[n]))));

  const all = await p.evaluate(() => {
    const out = {};
    for (const { id } of festivals) {
      const f = at(id), r = out[id] = {};
      r.note = reminderLines().some((l) => l.includes(f.name)) && dayEvents(s.day).some((e) => e.name === f.name);
      enterVillage(f.place);
      r.crowd = f.guests.every((w) => folk[w]?.place === f.place) && new Set(f.guests.map((w) => folk[w].u + "," + folk[w].v)).size === f.guests.length;
      r.offer = spotOffer()?.text.includes(f.name);
      const rel = JSON.stringify(s.rel), t0 = s.t;
      joinFestival(f); let n = 0; for (; n < 12 && btns().length === 1; n++) btns()[0].click();
      r.scene = n === f.scene.length - 1 && btns().length === 3; panel.close();
      r.free = JSON.stringify(s.rel) === rel && s.t === t0 && !s.fest[id];
      s.t = (f.hours[1] - 6) * 60 + 1; r.over = f.guests.some((w) => placeOf(w) !== f.place) && !spotOffer()?.text.includes(f.name);
      for (let i = 0; i < 3; i++) draw();
    }
    return out;
  });
  for (const [id, r] of Object.entries(all)) t.check(id + ": announced, crowd, scene, ends on time", Object.values(r).every(Boolean), r);

  const games = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((r) => setTimeout(r, ms)), stars = (id) => s.fest[id]?.[1];
    // Bringing food uses one, good grades give three stars, and it only works once a year.
    let f = at("newyear"); s.inv.bag = []; addItem("bag", "c0", 2, "A"); enterVillage(f.place); s.rel = {}; let t0 = s.t;
    const answer = f.ask.find((a) => a[0] === (toGame(f), scene, f.ask[0][0])); void answer;
    panel.querySelector(".giftBtn").click();
    o.share = stars("newyear") === 3 && countItem("bag", "c0") === 1 && countItem("bag", f.gift) === 3 && s.t === t0 + 60;
    o.hearts = f.guests.every((w) => s.rel[w] >= 2) && f.guests.reduce((n, w) => n + s.rel[w], 0) === f.guests.length * 2 + 4;
    panel.close(); joinFestival(f); o.once = !panel.open && !spotOffer()?.text.includes(f.name);
    o.summary = !reminderLines().some((l) => l.includes(f.name));
    // Next year: the other greeting, and stars keep the best.
    const y2 = dayOf("newyear", s.day + 300); leaveVillage(true); s.day = y2; s.t = 100; s.inv.bag = []; enterVillage(f.place);
    joinFestival(f); btns()[0].click(); o.nextYear = panel.querySelector(".talkBox p").textContent === f.last[1]; panel.close();
    toGame(f); panel.querySelector(".spotBody .primary").click(); o.best = s.fest.newyear.join() === y2 + ",3,2"; panel.close();
    // Replay gives nothing.
    const before = JSON.stringify([s.rel, s.fest, s.inv, s.t, s.money]); joinFestival(f, true); for (let i = 0; i < 14 && !panel.querySelector(".festNote"); i++) btns()[0].click();
    o.replay = !!panel.querySelector(".festNote") && JSON.stringify([s.rel, s.fest, s.inv, s.t, s.money]) === before; panel.close();
    // Quiz.
    f = at("children"); s.inv.bag = []; enterVillage(f.place); toGame(f);
    for (let i = 0; i < 3; i++) { const q = kidQuestions.find((x) => panel.querySelector(".quizAsk").textContent.includes(x[0])); [...panel.querySelectorAll(".quizRow button")].find((b) => b.textContent === q[1]).click(); }
    o.quiz = stars("children") === 3; panel.close();
    // Four presses.
    for (const id of ["lent", "father", "newyearseve"]) { f = at(id); s.inv.bag = []; enterVillage(f.place); toGame(f); for (let i = 0; i < 4; i++) festRun.press(festRun.zone); o[id] = stars(id) === 3; panel.close(); }
    f = at("lent"); enterVillage(f.place); toGame(f); for (let i = 0; i < 4; i++) festRun.press(-1); o.missed = stars("lent") === 1; panel.close();
    // Splash: all right, then only elders; steps are driven by hand.
    f = at("songkran"); s.inv.bag = []; enterVillage(f.place); toGame(f); let run = festRun; clearInterval(run.timer);
    for (let i = 0; i < 13; i++) { run.step(); if (run.at >= 0 && !["ยายมา", "ผู้ใหญ่บ้าน"].includes(run.who)) run.hit(run.at); }
    o.splash = stars("songkran") === 3 && run.good === 12; panel.close();
    s.day++; o.threeDays = festJoined(f) && festivalOn() === f; s.fest = {}; toGame(f); run = festRun; clearInterval(run.timer);
    for (let i = 0; i < 13; i++) { run.step(); if (run.at >= 0 && ["ยายมา", "ผู้ใหญ่บ้าน"].includes(run.who)) run.hit(run.at); }
    o.elders = stars("songkran") === 1 && run.good === 0; panel.close();
    // Timed ones: closing half way records nothing, finishing does.
    f = at("ploughing"); s.inv.bag = []; enterVillage(f.place); toGame(f); panel.querySelector(".oxRow button").click(); panel.close(); await wait(1800); o.closed = !s.fest.ploughing;
    toGame(f); panel.querySelector(".oxRow button").click(); await wait(1900); o.ox = stars("ploughing") >= 2; panel.close();
    f = at("loykrathong"); s.inv.bag = []; addItem("bag", "f2", 1, "C"); s.money = 10; enterVillage(f.place); toGame(f);
    [...panel.querySelectorAll(".krathongRow button")].at(-1).click(); panel.querySelector(".spotBody > .primary").click(); await wait(2800);
    o.krathong = stars("loykrathong") === 3 && s.money === 210 && countItem("bag", "f2") === 3; panel.close();
    // Notice board and map card.
    f = at("songkran"); enterVillage("square"); noticeBoard(); o.board = panel.textContent.includes("สมุดเทศกาล"); festivalBook(); o.list = panel.querySelectorAll(".festNote").length === festivals.length; panel.close();
    villageMap(); o.card = !!panel.querySelector(".festCard button:not(:disabled)"); panel.close(); leaveVillage(true);
    return o;
  });
  for (const [k, ok] of Object.entries(games)) t.check("game: " + k, ok, games);

  // Saved and loaded; a broken record is refused.
  const saved = await p.evaluate(() => { s.fest = { songkran: [57, 3, 1] }; commitSave(); return localStorage.baanNaPlay11; });
  p = await t.open({ save: saved });
  t.check("festival record survives a save", await p.evaluate(() => s.fest.songkran?.join()) === "57,3,1");

  await Promise.all([[1280, 720], [390, 844], [360, 640], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height } });
    const bad = await q.evaluate(() => {
      const out = [], b1 = () => [...panel.querySelectorAll(".talkButtons button")];
      const fits = (name, sel) => { if (panel.scrollWidth > panel.clientWidth + 1) out.push(name + " sideways"); for (const b of panel.querySelectorAll(sel)) { const r = b.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.height < 40) out.push(name + " " + b.textContent + Math.round(r.height)); } };
      s.inv.bag = []; addItem("bag", "c0", 1, "A"); addItem("bag", "egg", 1, "B");
      for (const f of festivals) {
        let d = s.day; while (!holidaysOn(d).some((h) => h.id === f.id)) d++;
        s.day = d; s.t = (f.hours[0] - 6) * 60 + 5; enterVillage(f.place); draw();
        const o = spotBtn.getBoundingClientRect(); if (!o.width || o.left < 0 || o.right > innerWidth) out.push(f.id + " offer");
        joinFestival(f);
        for (let i = 0; i < 12 && b1().length === 1; i++) { const r = b1()[0].getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) out.push(f.id + " line " + i); b1()[0].click(); }
        for (const b of panel.querySelectorAll(".talkTools button")) { const r = b.getBoundingClientRect(); if (r.right > innerWidth || r.left < panel.querySelector(".talkBadge").getBoundingClientRect().right) out.push(f.id + " tools"); }
        for (const b of b1()) { const r = b.getBoundingClientRect(); if (r.bottom > innerHeight || r.height < 40) out.push(f.id + " answer"); }
        b1()[0].click(); b1()[0].click(); fits(f.id, "button"); festRun = null;
        festDone(f, f.ask[0][1], 3, "ทดสอบ"); fits(f.id + " end", "button"); panel.close(); villageMap(); fits(f.id + " map", ".festCard button"); panel.close(); leaveVillage(true);
      }
      festivalBook(); fits("book", "button"); panel.close();
      return out;
    });
    t.check("fits " + width + "x" + height, !bad.length, bad);
  }));
  t.check("no page errors", !t.errors.length, t.errors);
};

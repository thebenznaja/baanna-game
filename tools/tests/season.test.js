// Talks that follow the season, the rain, the hour and the newspaper.
module.exports = async (t) => {
  const p = await t.open();
  const data = await p.evaluate(() => {
    const bad = [];
    if (Object.keys(seasonTalks).sort().join() !== villagerNames.slice().sort().join()) bad.push("people");
    for (const [who, v] of Object.entries(seasonTalks)) {
      if (v.talks.length !== 4 || v.small.length !== 5 || v.news.length !== 2) bad.push(who + " counts");
      v.talks.forEach((x, i) => { if (x.length !== 4 || x.slice(1).map((a) => a[1]).sort().join() !== "-1,1,2" || x.flat().some((y) => y === "")) bad.push(who + " talk " + i); });
      const best = v.talks.map((x) => x.slice(1).findIndex((a) => a[1] === 2)); if (new Set(best).size < 2) bad.push(who + " best answer always in one place");
    }
    for (const e of newsEvents) if (Object.keys(newsLines[e.id] || {}).filter((who) => villagers[who]).length !== 2) bad.push("news " + e.id);
    if (Object.keys(newsLines).length !== newsEvents.length) bad.push("extra news");
    return bad;
  });
  t.check("every villager and paper has words", !data.length, data);
  const r = await p.evaluate(() => {
    const o = {}, text = () => panel.querySelector(".talkBox p").textContent, btns = () => [...panel.querySelectorAll(".talkButtons button")];
    const answer = (talk, effect) => btns().find((b) => b.textContent.endsWith(talk.slice(1).find((a) => a[1] === effect)[0])).click();
    const dayIn = (k, wet, from = 20) => { for (s.day = from; season() !== k || seasonDay() < 3 || rain() !== wet; s.day++); return s.day; };
    const T = seasonTalks["บัว"].talks, k = known("บัว"); s.t = 200;
    dayIn(0, false); o.first = todayTalk("บัว") === null; k.n = 1;
    for (const n of [0, 1, 2]) { dayIn(n, false, s.day + 1); s.rel["บัว"] = 5; k.wet = s.day; openTalk("บัว"); o["season" + n] = text() === T[n][0]; answer(T[n], 2); o["points" + n] = s.rel["บัว"] === 8; endTalk(); s.day++; k.wet = s.day; o["once" + n] = todayTalk("บัว") === null; }
    s.day += 300; dayIn(0, false, s.day); o.nextYear = todayTalk("บัว").talk === T[0];
    dayIn(1, true, s.day); k.wet = 0; s.rel["บัว"] = 5; openTalk("บัว"); o.rain = text() === T[3][0]; answer(T[3], -1); o.wrong = s.rel["บัว"] === 3; endTalk();
    const d = s.day; dayIn(1, true, d + 1); k.sea = seasonKey(); o.rainRests = s.day - d < rainTalkGap && todayTalk("บัว") === null;
    // Closing without an answer does not use the talk up.
    k.wet = 0; openTalk("บัว"); endTalk(); o.closed = k.wet === 0 && k.day !== s.day;
    // Small talk: every kind turns up, and it stays the same for a while.
    const small = seasonTalks["บัว"].small, seen = new Set(); s.events = []; o.steady = dayLine("บัว") === dayLine("บัว");
    for (let i = 0; i < 40; i++) { dayIn(2, i % 2 === 0, s.day + 1); s.t = i % 4 < 2 ? 200 : 760; seen.add(dayLine("บัว")); }
    o.small = small.slice(2).every((x) => seen.has(x)) && villagers["บัว"].idle.some((x) => seen.has(x)) && !seen.has(small[0]) && !seen.has(small[1]);
    s.events = [{ news: "eggShortage", start: s.day, end: s.day + 90 }]; seen.clear(); const others = new Set();
    for (let i = 0; i < 40; i++) { s.day++; seen.add(dayLine("บัว")); others.add(dayLine("ลิน")); }
    o.news = seen.has(newsLines.eggShortage["บัว"]) && others.has(seasonTalks["ลิน"].news[0]);
    s.day += 100; o.newsOver = newsLine("บัว") === ""; s.events = [];
    Object.assign(s.love, { who: "บัว", stage: 3 }); let sweet = 0; for (let i = 0; i < 40; i++) { s.day++; if (loveStories["บัว"].home.includes(dayLine("บัว"))) sweet++; } o.partner = sweet > 12 && sweet < 40; Object.assign(s.love, { who: "", stage: 0 });
    // The picture behind the talk.
    const view = () => panel.querySelector(".talkView"); s.rel = {}; town = true; room = -1; folk["ป้าแดง"] ??= { place: "market" }; folk["ป้าแดง"].place = "market";
    dayIn(1, true, s.day); s.t = 800; openTalk("ป้าแดง"); o.sky = view().classList.contains("night") && !!view().querySelector(".talkRain"); endTalk();
    dayIn(1, false, s.day); s.t = 200; openTalk("ป้าแดง"); o.dry = view().classList.contains("day") && !view().querySelector(".talkRain"); endTalk(); town = false;
    return o;
  });
  for (const [k, ok] of Object.entries(r)) t.check(k, ok, r);
  const street = await p.evaluate(() => {
    s.t = 250; while (rain() || festivalOn()) s.day++; enterVillage("market"); gossipNext = 1e12; const said = [], plain = townBubble; townBubble = (who, line, ...a) => { said.push([who, line]); return plain(who, line, ...a); };
    for (const who of folkHere()) { folk[who].path = []; folk[who].u = farmerUnit()[0] + 20; folk[who].v = farmerUnit()[1]; }
    const n = folkHere().length; for (let i = 0; i < 6; i++) drawStreetChat(...townCam, i * 7600 + 100); const loud = said.length; drawStreetChat(...townCam, 5000);
    leaveVillage(true); return [n > 0 && loud === 6 && said.length === 6 && said.every(([w, l]) => l === dayLine(w)), n, said.slice(0, 2)];
  });
  t.check("people on the street talk now and then", street[0], street);
  const saved = await p.evaluate(() => { const k = known("บัว"); k.sea = 7; k.wet = 3; commitSave(); return localStorage.baanNaPlay11; });
  const p2 = await t.open({ save: saved });
  t.check("what was heard survives a save", await p2.evaluate(() => s.npc.who["บัว"].sea === 7 && s.npc.who["บัว"].wet === 3));
  await Promise.all([[1280, 720], [390, 844], [360, 640], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height } });
    const bad = await q.evaluate(() => {
      const out = [], fits = (n) => { for (const b of panel.querySelectorAll(".talkButtons button,.talkTools button")) { const z = b.getBoundingClientRect(); if (z.bottom > innerHeight + 1 || z.top < 0 || z.left < 0 || z.right > innerWidth || z.height < 38) out.push(n + " " + b.textContent); } };
      const real = todayTalk; let talk = null; todayTalk = () => ({ talk, seen() {} }); town = true; folk["บัว"] ??= { place: "market" };
      for (const who of villagerNames) seasonTalks[who].talks.forEach((x, i) => { talk = x; known(who).n = 1; known(who).day = 0; openTalk(who); fits(who + i); panel.querySelector(".talkButtons button").click(); fits(who + i + " reply"); endTalk(); });
      todayTalk = real; let line = ""; dayLine = () => line;
      for (const who of villagerNames) for (const l of [...seasonTalks[who].small, ...seasonTalks[who].news, ...Object.values(newsLines).map((n) => n[who]).filter(Boolean)]) { line = l; known(who).day = s.day; openTalk(who); fits(who + " " + l); endTalk(); }
      town = false; return out;
    });
    t.check("fits " + width + "x" + height, !bad.length, bad.slice(0, 8));
  }));
  t.check("no page errors", !t.errors.length, t.errors);
};

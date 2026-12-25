// The three relatives and their scenes: the way there, tea, stars, mangroves, and what an old save does.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)); tone = () => {};
    s.day = 40; while (rain() || festivalOn()) s.day++;
    const quiet = () => { s.life.day = s.day; s.life.list = []; s.life.visit.done = 1; }; quiet();
    // The scenes hang together: every exit has one that leads back.
    o.exits = zoneIds.every((z) => townZones[z].exits.every(([, , , to]) => to === "farm" || townZones[to].exits.some((e) => e[3] === z)));
    o.known = kinNames.every((w) => villagers[w].kin && ownStories[w] && seasonTalks[w] && memoryWords[w] && letters[w] && shirtWords[w] && homeOf(w));
    // Pictures: faces and walking come from the kin sheets.
    const face = npcFace("ก้าน", 60, 1); o.face = face.style.backgroundImage.includes("kin_faces") && face.style.backgroundPosition.startsWith("25% 50%");
    s.t = 200; enterVillage("tea"); await wait(400);
    o.sheets = ["kin_stand", "kin_act"].every((n) => townSheet(n)) && !!folk["แปะเส็ง"];
    const finish = (stars) => tradeEnd(stars);
    // Tea.
    s.kin = { tea: 0, stars: [], trees: [] }; s.energy = 50; const t0 = s.t, rel = s.rel["แปะเส็ง"] || 0;
    doSpot("tea"); finish(3); o.tea = s.kin.tea === 2 && s.energy === 45 && Math.round(s.t - t0) === 30 && s.rel["แปะเส็ง"] === rel + 3 && !!spotBlock("tea"); panel.close();
    s.energy = 40; morningMarket(); o.night = s.kin.tea === 1 && s.energy === 50;
    s.energy = maxEnergy(); morningMarket(); o.saved = s.kin.tea === 1; quiet();
    s.kin.tea = 1; s.t = 1000; s.energy = 5; s.full = 5; sleepDay(); o.slept = s.kin.tea === 0 && s.kin.wake > 0 && s.energy < maxEnergy() + 1 && reminderLines().some((l) => l.includes("ชา")); quiet(); while (rain() || festivalOn()) s.day++; quiet();
    // Stars: not by day, not in rain; the right ones finish it.
    leaveVillage(true); s.t = 300; enterVillage("star"); o.day = spotBlock("star").includes("สว่าง"); s.t = 800; o.dusk = spotBlock("star") === "";
    s.energy = 50; doSpot("star"); const sign = sky.i, need = skySigns[sign].at.length;
    o.sky = skySigns[sign].seasons.includes(season()) && panel.querySelectorAll(".skyStar").length === need + 9;
    const box = panel.querySelector(".skyField").getBoundingClientRect(); o.inside = [...panel.querySelectorAll(".skyStar")].every((b) => { const q = b.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2; return x > box.x && x < box.right && y > box.y && y < box.bottom; });
    panel.querySelector('.skyStar[data-n="-1"]').click();
    for (let i = 0; i < need; i++) panel.querySelector('.skyStar[data-n="' + i + '"]').click();
    o.found = s.kin.stars.join() === String(sign) && s.energy === 60 && !!spotBlock("star"); starBook(); o.book = panel.querySelectorAll(".signCard").length === 8 && panel.querySelectorAll(".signCard.unseen").length === 7; panel.close();
    const top = maxEnergy(); s.kin.stars = skySigns.map((_, i) => i); o.all = maxEnergy() === top + 5; s.kin.stars = [sign];
    o.seasons = [0, 1, 2].every((n) => skySigns.filter((q) => q.seasons.includes(n)).length >= 4) && skySigns.every((q) => q.lines.every((l) => l.every((k) => q.at[k])));
    // Mangroves.
    leaveVillage(true); s.t = 200; enterVillage("mangrove"); s.energy = 50; const before = zoneThings("mangrove", 0, 0).length;
    doSpot("mangrove"); finish(2); panel.close(); o.planted = s.kin.trees.length === 1 && s.energy === 44 && zoneThings("mangrove", 0, 0).length === before + 1; draw();
    const times = spotJobs.beach.times; s.kin.trees = [1, 2, 3, 4]; o.fish = spotJobs.beach.times === times + 1;
    const rare = () => fishPool("sea").filter((q) => q[2] >= 3).reduce((n, q) => n + q[1], 0), few = rare(); s.kin.trees = Array(8).fill(1); o.rare = rare() >= few;
    s.kin.trees = Array(12).fill(1); draw(); s.spots = {}; s.energy = 50; doSpot("mangrove"); finish(3); panel.close(); o.full = s.kin.trees.length === 12;
    o.water = treeSpots.every(([x, y]) => inWater(townZones.mangrove, x, y));
    // The three days in the far scenes: real dates, and both new games at their best and worst.
    leaveVillage(true); const dayOf = (id) => { for (let d = s.day; d < s.day + 400; d++) if (holidaysOn(d).some((h) => h.id === id)) return d; };
    const btns = () => [...panel.querySelectorAll(".talkButtons button")], back = () => getComputedStyle(panel.querySelector(".talkView")).backgroundImage;
    const play = (id) => { const f = festivals.find((x) => x.id === id); s.day = dayOf(id); s.t = (f.hours[0] - 6) * 60 + 5; delete s.fest[id]; enterVillage(f.place); joinFestival(f); o.behind = (o.behind ?? true) && back().includes("back_" + f.place); for (let i = 0; i < 12 && btns().length === 1; i++) btns()[0].click(); btns()[0].click(); btns()[0].click(); return festRun; };
    let run = play("starfall"); clearInterval(run.timer); for (let i = 0; i < 11; i++) { run.step(); if (run.star) run.star.click(); } o.meteors = s.fest.starfall[1] === 3 && countItem("bag", "p1") === 3; panel.close();
    draw(); leaveVillage(true); run = play("starfall"); clearInterval(run.timer); for (let i = 0; i < 11; i++) run.step(); o.asleep = s.fest.starfall[1] === 1; panel.close(); leaveVillage(true);
    for (const [good, stars] of [[true, 3], [false, 1]]) {
      run = play("crabday"); const cells = [...panel.querySelectorAll(".splashGrid button")]; cells[0].click(); if (run.picked.length) o.early = false;
      for (let n = 0; n < 3; n++) { run.hide(); cells.filter((_, i) => run.birds.includes(i) !== good).slice(0, 3).forEach((c) => c.click()); run.next(); }
      o["crabs" + stars] = s.fest.crabday[1] === stars; panel.close(); leaveVillage(true);
    }
    o.dates = ["newtea", "crabday", "starfall"].map((id) => { const r = realDate(dayOf(id)); return r.m + 1 + "/" + r.d; }).join() === "5/21,7/26,12/14";
    s.day = dayOf("newtea"); o.oneLabel = dayEvents(s.day).filter((e) => e.name.includes("ชาใหม่")).length === 1;
    commitSave();
    o.save = JSON.parse(localStorage.baanNaPlay11).kin.trees.length === 12;
    return o;
  });
  for (const [k, ok] of Object.entries(r)) t.check("kin: " + k, ok === true, ok);
};

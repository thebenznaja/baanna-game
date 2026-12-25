// Random play: 6,000 actions over many days, then random clicks on every computer app.
// Looks for thrown errors, negative money and a save that will not load.
module.exports = async (t) => {
  // Two farms of 3,000 actions side by side, each with its own dice.
  const playOne = async (dice) => {
  const p = await t.open();
  const play = await p.evaluate((dice) => {
    let rs = dice;
    const R = () => { rs = (rs + 0x6d2b79f5) | 0; let x = Math.imul(rs ^ (rs >>> 15), 1 | rs); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const pick = (a) => a[Math.floor(R() * a.length)];
    const caught = new Set(); let negative = 0;
    const tryit = (name, f) => { try { f(); } catch (e) { caught.add(name + ": " + e.message); } if (s.money < 0) negative++; };
    const clickSome = (share) => panel.querySelectorAll("button").forEach((b) => { if (R() < share && !b.disabled && !/ลบเซฟ|นำเข้า|ส่งออก/.test(b.textContent)) b.click(); });
    s.money = 20000; villagerNames.forEach((w, i) => { if (i % 2) s.rel[w] = 40; }); // half of the homes are open
    for (let step = 0; step < 3000; step++) {
      const r = R();
      if (r < 0.55) tryit("perform", () => {
        leaveVillage(true);
        if (room >= 0) leave(); if (panel.open) panel.close();
        tool = pick([0, 1, 2, 3, 4, 8, 9, 10, 11, 12, 13, 14, 15]); seed = pick([0, 1, 2, 3, 4, 20, 29]);
        s.x = Math.floor(R() * 16); s.y = Math.floor(R() * 16); if (!walkable(s.x, s.y)) { s.x = 8; s.y = 9; }
        walking = 0; sip = null; perform(s.x + Math.floor(R() * 5) - 2, s.y + Math.floor(R() * 5) - 2);
      });
      else if (r < 0.62) tryit("sleep", () => sleepDay());
      else if (r < 0.7) tryit("room", () => { if (room >= 0) leave(); else enter(Math.floor(R() * 7)); if (panel.open) panel.close(); });
      else if (r < 0.8) tryit("computer", () => { computerMenu(); clickSome(0.15); if (panel.open) panel.close(); });
      else if (r < 0.86) tryit("menus", () => { pick([glassMenu, gardenMenu, waterMenu, processingMenu, mealMenu, calendarMenu, statusMenu, skillsMenu, petsPage, fertMenu, basketMenu, buildingList, () => builderShop("", Math.floor(R() * 5))])(); clickSome(0.2); if (panel.open) panel.close(); digging = false; ride = 0; jarPlacement = false; });
      else if (r < 0.93) tryit("bag", () => { equipment(Math.floor(R() * 4)); clickSome(0.1); if (panel.open) panel.close(); });
      else if (r < 0.965) tryit("village", () => {
        if (panel.open) panel.close(); s.t = Math.floor(R() * 900); enterVillage(pick(Object.keys(townPlaces)));
        if (!town) return;
        if (R() < 0.5) { enterHall(pick(Object.keys(townRooms))); draw(); if (hall) { hallTap({ clientX: R() * innerWidth, clientY: R() * innerHeight }); goProp(pick(townRooms[hall].props)); } if (panel.open) panel.close(); if (R() < 0.3) s.t = Math.floor(R() * 1000); draw(); if (R() < 0.3) leaveHall(); }
        draw(); const near = Object.keys(folk);
        if (near.length && R() < 0.7) { openTalk(pick(near)); for (let i = 0; i < 8 && panel.open; i++) { const b = [...panel.querySelectorAll(".talkButtons button,.giftBtn")].filter((x) => !x.disabled); if (b.length) pick(b).click(); } }
        else if (R() < 0.6) { doSpot(pick(Object.keys(spotJobs))); clickSome(0.3); }
        else { pick([villageMap, friendsBook])(); clickSome(0.15); }
        if (panel.open) panel.close(); draw();
      });
      else tryit("draw", () => draw());
    }
    tryit("save", () => commitSave());
    return { caught: [...caught].slice(0, 5), negative, day: s.day };
  }, dice);
  t.check("6,000 random actions throw nothing", !play.caught.length, play.caught);
  t.check("money never goes negative", play.negative === 0, play.negative);
  await p.reload(); await p.waitForTimeout(1500);
  t.check("the save loads again", await p.evaluate(() => s.day) === play.day);
  };
  const plays = Promise.all([playOne(12345), playOne(777)]);

  // Every button on every computer app, 3,000 times.
  let p = await t.open();
  const hub = await p.evaluate(() => {
    let rs = 11; const R = () => { rs = (rs * 1103515245 + 12345) % 2147483648; return rs / 2147483648; };
    const caught = new Set(); let negative = 0;
    s.money = 40000; s.materials[0] = 99; s.materials[2] = 99; s.materials[5] = 99;
    for (let i = 0; i < 3000; i++) {
      try {
        if (R() < 0.05) for (const id of ["c3", "c8", "egg", "milk", "fish", "banana", "f0", "m0", "p0", "o0"]) addItem("bag", id, 1 + Math.floor(R() * 5), grades[Math.floor(R() * 4)], true);
        if (R() < 0.04) sleepDay();
        if (!panel.open) computerMenu();
        const bs = [...panel.querySelectorAll("button")].filter((b) => !b.disabled && !/ลบเซฟ|นำเข้า|ส่งออก/.test(b.textContent));
        if (bs.length) bs[Math.floor(R() * bs.length)].click();
        if (s.money < 0) negative++;
      } catch (e) { caught.add(e.message); }
    }
    return { caught: [...caught].slice(0, 5), negative };
  });
  t.check("3,000 random computer clicks throw nothing", !hub.caught.length, hub.caught);
  t.check("computer clicks never make money negative", hub.negative === 0, hub.negative);
  await plays;
};

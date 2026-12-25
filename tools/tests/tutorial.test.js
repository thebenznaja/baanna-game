// The seven-day lessons for a new farm.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}; o.on = tutOn() && !tutBtn.hidden && tutBtn.textContent.includes("0/3");
    const spots = []; for (let x = 6; x < 12 && spots.length < 3; x++) for (let y = 7; y < 12 && spots.length < 3; y++) if (Math.hypot(x - s.x, y - s.y) <= 4 && !fixed(x, y) && !s.tiles[K(x, y)] && !yards.has(K(x, y)) && !(x === 8 && y === 8) && !outsidePets().some((q) => q.yard.x === x && q.yard.y === y)) spots.push([x, y]);
    const m = s.money; for (const [x, y] of spots) { s.cleared[K(x, y)] = 1; delete s.nodes[K(x, y)]; tool = 9; perform(x, y); seed = 0; tool = 1; perform(x, y); if (rain()) s.tiles[K(x, y)].wet = false; tool = 2; perform(x, y); } save();
    o.first = s.tut.paid.includes(0) && s.money === m + 100 && spots.length === 3;
    o.locked = !tutOpen(1) && tutBtn.hidden;
    tutorialPage(); o.page = panel.querySelectorAll(".tutDays button:not(:disabled)").length === 1; panel.close();
    eat(meals[0]); s.pets[3].pat = s.day; save(); sleepDay(); panel.close(); o.second = s.tut.paid.includes(1);
    addItem("bag", "c0", 1); logTrade("ขาย ผักบุ้ง", 1, 25); logTrade("ซื้อ เมล็ดพริก", 1, -25); s.tut.n.reap = 1; s.day = 7; save(); o.third = s.tut.paid.includes(2);
    enterVillage(); openTalk("บัว"); panel.close(); leaveVillage(true); save(); o.fourth = s.tut.paid.includes(3) && countItem("bag", "banana") === 3;
    addItem("bag", "m0", 1); atComputer = true; buyAnimal(0, "f"); save(); o.fifth = s.tut.paid.includes(4);
    atComputer = true; ordersApp(); calendarMenu(); goalsApp(); const c = s.money; tradesMenu(); o.end = !!s.tut.end && s.tut.paid.length === 7 && s.money === c + 800 && tutBtn.hidden; panel.close();
    commitSave(); return o;
  });
  for (const [k, name] of [["on", "a new farm starts the lessons"], ["first", "tilling, sowing and watering three plots finish day one"], ["locked", "the next day waits"], ["page", "only open days can be chosen"], ["second", "eating, petting and sleeping finish day two"], ["third", "harvest, sale and seeds finish day three"], ["fourth", "the village finishes day four"], ["fifth", "wood and a hen finish day five"], ["end", "all seven days pay the last gift"]]) t.check(name, r[k], r);
  p = await t.open({ save: await p.evaluate(() => { delete s.tut; return JSON.stringify(s); }) });
  t.check("old farms are left alone", await p.evaluate(() => !s.tut && tutBtn.hidden));
  p = await t.open({ title: true, viewport: { width: 390, height: 844 } });
  const intro = await p.evaluate(() => { enterGame(); const ok = panel.open && !!panel.querySelector(".tutView") && panel.scrollWidth <= panel.clientWidth + 1; [...panel.querySelectorAll("button")].find((b) => b.textContent === "ข้ามบทเรียน").click(); return ok && !panel.open && tutBtn.hidden; });
  t.check("the first lesson opens on entering a new farm and can be skipped", intro);
};

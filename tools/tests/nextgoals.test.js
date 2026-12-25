// Second set of big goals: paddy, solar well, upper floor, farm-front shop.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}; s.money = 400000; s.inv.storeSize = 200; healthNight = () => {};
    const stock = () => { for (const [m, n] of [["m0", 200], ["m2", 100], ["m5", 60]]) addItem("store", m, n, "C", true); }; stock();
    o.need = buyBig("upstairs").includes("ระดับ 3"); s.buildLv[5] = 3; const size = s.inv.storeSize, top = maxEnergy(), late = restFactor(1020, false);
    for (const id of ["paddy", "well", "upstairs", "front"]) buyBig(id);
    s.day = 150; while (season() !== 1) s.day++; morningMarket(); finished.length = 0;
    o.built = ["paddy", "well", "upstairs", "front"].every(hasBig) && s.inv.storeSize === size + 40 && maxEnergy() === top + 20;
    { const e = s.day; s.t = 600; sleepDay(); panel.close(); o.wake = s.energy === maxEnergy(); s.day = e; } s.full = 90; o.late = restFactor(1020, false) > late && restFactor(0, false) === 1;
    // Well.
    s.tiles = {}; for (let i = 0; i < 100; i++) s.tiles[(20 + i % 10) + "," + (20 + Math.floor(i / 10))] = { kind: "plant", id: 0, age: 0 };
    irrigate(); irrigate(); o.well = Object.values(s.tiles).filter((x) => x.wet && x.auto).length === 80; s.tiles = {};
    // Paddy: three visits make grade S; a missed one lowers it.
    const full = () => { s.energy = 150; s.t = 60; }; full();
    const m = s.money; plantPaddy(4); o.plant = s.paddy.id === 4 && s.money === m - paddyFee(4) && s.energy === 120; o.once = plantPaddy(4).includes("อยู่แล้ว"); o.early = tendPaddy().includes("ยังไม่มี");
    for (const d of [5, 11, 16]) { s.day = s.paddy.day + d; full(); tendPaddy(); }
    o.unripe = reapPaddy().includes("ยังไม่สุก"); s.day = s.paddy.day + 20; full(); o.remind = reminderLines().some((l) => l.includes("สุกแล้ว")); reapPaddy();
    o.reap = countItem("store", "c4", "S") === 40 && s.paddy === null;
    full(); plantPaddy(13); s.day += 20; full(); reapPaddy(); o.plain = countItem("store", "c13", "C") === 40;
    delete s.big.well; while (season() === 1) s.day++; full(); o.season = plantPaddy(4).includes("หน้าฝน") && !s.paddy;
    // Shop in front of the farm.
    atComputer = true; addItem("bag", "c5", 3, "A"); addItem("store", "c5", 60, "A"); s.inv.bag = s.inv.bag.filter((u) => u.id !== "c4"); s.inv.store = s.inv.store.filter((u) => u.id !== "c4" && u.id !== "c13"); shelfPage(); [...panel.querySelectorAll(".shelfRow button")].find((b) => b.textContent === "+5").click();
    for (let i = 0; i < 20; i++) shelfPut("c5|A", 5); o.shelf = shelfCount() === 40 && shelfPrice("c5|A") === Math.round(buyerOf("c5").unit("A") * 1.25);
    const rnd = Math.random, cash = s.money, before = s.supply[5] || 0; Math.random = () => 0; s.trade.stall = {}; const text = shelfMorning(), n = 40 - shelfCount(); Math.random = rnd;
    o.sold = n >= 8 && s.money === cash + n * shelfPrice("c5|A") && text.includes("ร้านหน้าฟาร์ม") && (s.supply[5] || 0) === before;
    shelfTake("c5|A"); o.back = shelfCount() === 0;
    goalsApp(); o.app = ["ไปดำนา", "จัดชั้นวางของ"].every((w) => panel.textContent.includes(w)) && !panel.textContent.includes("undefined"); panel.close();
    gardenMenu(); o.garden = !!panel.querySelector(".paddyBtn"); panel.close(); shelfPut("c5|A", 5); commitSave(); return o;
  });
  for (const [k, name] of [["need", "the upper floor needs house level 3"], ["built", "all four are built and work"], ["wake", "waking fills the raised energy limit too"], ["late", "the upper floor halves the loss of a late night"], ["well", "the well waters 80 plots a day"], ["plant", "planting costs seed, time and energy"], ["once", "one crop at a time"], ["early", "care has its days"], ["unripe", "rice takes 20 days"], ["remind", "ripe rice is announced"], ["reap", "three visits give 40 grade S rice"], ["plain", "no care gives grade C"], ["season", "rainy season only without the well"], ["shelf", "the shelf holds 40 pieces at 1.25 times the price"], ["sold", "visitors buy in the morning without lowering prices"], ["back", "goods can be taken back"], ["app", "the goals app leads to them"], ["garden", "the garden menu has the paddy"]]) t.check(name, r[k], r);
  await p.reload(); await p.waitForTimeout(900);
  t.check("they survive a reload", await p.evaluate(() => hasBig("paddy") && hasBig("front") && shelfCount() === 5));
  for (const [width, height] of [[390, 844], [844, 390]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => { for (const id of ["paddy", "front"]) s.big[id] = { ready: 1, wear: 0, done: true }; addItem("bag", "c5", 9, "A"); const ok = () => panel.scrollWidth <= panel.clientWidth + 1;
      paddyPage(); const a = ok(); s.paddy = { id: 4, day: s.day - 6, care: [] }; paddyPage(); const b = ok(); shelfPage(); return [a, b, ok()]; });
    t.check("goal pages fit " + width + "×" + height, fit.every(Boolean), fit);
  }
};

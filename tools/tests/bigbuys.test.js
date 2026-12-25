// Big goals: granary sell orders, tractor, kitchen and lunch boxes, truck trips, fuel, wear and repair.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(() => {
    const o = {};
    s.money = 200000;
    // Materials for the buildings.
    s.inv.store.push({ id: "m0", g: "C", n: 50 }, { id: "m2", g: "C", n: 25 });
    computerMenu();
    o.app = [...panel.querySelectorAll(".deskApp b")].some((b) => b.textContent === "เป้าหมายฟาร์ม");
    goalsApp();
    o.rows = panel.textContent.includes("ยุ้งฉาง") && panel.textContent.includes("รถกระบะ");
    o.poor = (() => { const m = s.money; s.money = 100; const msg = buyBig("truck"); s.money = m; return msg === "เงินหรือวัสดุไม่พอ"; })();
    const before = s.money, store = s.inv.storeSize;
    o.buy = ["granary", "kitchen", "tractor", "truck"].map((id) => buyBig(id));
    o.paid = before - s.money === 8000 + 12000 + 25000 + 90000 && s.big.fuel === 20;
    o.twice = buyBig("tractor").includes("มีแล้ว");
    // Machines arrive tomorrow; buildings take 3-4 days.
    o.notYet = !hasBig("tractor") && !bag.gear.includes(16);
    s.day++; morningMarket();
    o.tractor = hasBig("tractor") && bag.gear.includes(16) && !hasBig("granary");
    s.day += 3; morningMarket();
    o.built = hasBig("granary") && hasBig("kitchen") && s.inv.storeSize === store + granarySlots;
    panel.close();
    return o;
  });
  t.check("the computer has the farm goals app", r.app && r.rows, r);
  t.check("buying needs the money and materials", r.poor, r);
  t.check("all four goals can be bought once", r.paid && r.twice, r);
  t.check("machines arrive the next morning", r.notYet && r.tractor, r);
  t.check("the granary adds 60 storage slots when built", r.built, r);

  const tr = await p.evaluate(() => {
    const o = {};
    // Clear a spot beside the farmer.
    const x = s.x + 2, y = s.y;
    const spots = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) spots.push([x + dx, y + dy]);
    const free = spots.filter(([a, b]) => tillable(a, b) && !weed(a, b)).length;
    const fuel = s.big.fuel, e = s.energy;
    tool = 16; perform(x, y);
    const tilled = spots.filter(([a, b]) => s.tiles[K(a, b)]?.kind === "soil").length;
    o.tilled = free === 0 ? "skip" : tilled >= free;
    o.cost = s.big.fuel === fuel - 1 && s.energy === e - 2 && s.big.tractor.wear === 1;
    // Out of fuel; worn out; repair overnight.
    s.big.fuel = 0; const msg1 = (perform(x - 1, y), $("msg").textContent);
    o.noFuel = msg1.includes("น้ำมัน");
    s.big.fuel = 5; s.big.tractor.wear = 100;
    o.broken = !machineReady("tractor");
    const m = s.money;
    o.repair = repairMachine("tractor").includes("พรุ่งนี้") && s.money === m - repairCost.tractor;
    s.day++; morningMarket();
    o.fixed = machineReady("tractor") && s.big.tractor.wear === 0;
    // Fuel price follows the fuel news.
    const base = fuelCost();
    s.events = [{ news: "fuel", start: s.day, end: s.day }];
    o.news = fuelCost() === Math.round(base * 1.4);
    s.events = [];
    tool = 0;
    return o;
  });
  t.check("the tractor tills a 3x3 square", tr.tilled === true || tr.tilled === "skip", tr);
  t.check("each pass uses 1 litre, 2 energy and wears the tractor", tr.cost, tr);
  t.check("no fuel, no ploughing", tr.noFuel, tr);
  t.check("a worn tractor is repaired overnight", tr.broken && tr.repair && tr.fixed, tr);
  t.check("fuel costs more during the fuel news", tr.news, tr);

  const k = await p.evaluate(() => {
    const o = {};
    s.inv.bag = [];
    addItem("bag", "p5", 2); addItem("bag", "egg", 2);
    s.full = 20;
    mealMenu();
    o.listed = panel.textContent.includes("ข้าวผัดไข่");
    eat(meals.find((m) => m.name === "ข้าวผัดไข่"));
    o.ate = s.full === 95 && s.wellFed === s.day;
    const before = s.full; tickHunger(60);
    o.slow = Math.abs(before - s.full - 60 / 18 * 0.7) < 1e-6;
    packLunch(meals.find((m) => m.name === "ข้าวผัดไข่"));
    o.packed = countItem("bag", "k0") === 1 && !lunchBtn.hidden;
    s.full = 10; s.wellFed = 0; eatLunch();
    o.lunch = s.full === 85 && countItem("bag", "k0") === 0 && lunchBtn.hidden;
    panel.close();
    return o;
  });
  t.check("kitchen dishes show at the table", k.listed, k);
  t.check("kitchen dishes fill more and slow hunger for the day", k.ate && k.slow, k);
  t.check("lunch boxes are packed and eaten in the field", k.packed && k.lunch, k);

  const g = await p.evaluate(() => {
    const o = {};
    s.inv.store = s.inv.store.filter((u) => u.id[0] !== "c");
    addItem("store", "c6", 10, "B");
    const target = priceToday(6) + 1;
    s.big.sellAt = { 6: target };
    const m = s.money;
    // Below target: nothing sells.
    o.wait = granaryMorning() === "" && countItem("store", "c6") === 10;
    s.big.sellAt = { 6: priceToday(6) };
    const text = granaryMorning();
    o.sold = text.includes("ขายจากยุ้ง") && countItem("store", "c6") === 0 && s.money > m && !s.big.sellAt[6];
    // Truck: one trip a day, 3 litres, 2 hours, better prices.
    s.t = 100; s.big.fuel = 10; s.supply = {};
    addItem("bag", "c6", 5, "C");
    const town = unitPrice(priceToday(6) * townMult, "C"), local = unitPrice(priceToday(6), "C");
    o.better = town > local;
    o.trip = townTrip() === "" && s.big.fuel === 7 && s.t === 220;
    o.once = townTrip().includes("แล้ว");
    townMarket();
    [...panel.querySelectorAll("button")].find((b) => b.textContent === "ขายหมด").click();
    o.halfImpact = s.supply[6] === 2.5;
    s.day++; s.t = 900;
    o.late = townTrip().includes("ปิด");
    panel.close();
    return o;
  });
  t.check("granary sell orders wait for the target price", g.wait && g.sold, g);
  t.check("the truck goes to town once a day for 3 litres and 2 hours", g.trip && g.once && g.late, g);
  t.check("town prices are higher and drop half as fast", g.better && g.halfImpact, g);

  const saved = await p.evaluate(() => { commitSave(); return JSON.parse(localStorage.baanNaPlay11).big; });
  await p.reload(); await p.waitForTimeout(800);
  const back = await p.evaluate(() => ({ big: s.big, gear: bag.gear.includes(16) }));
  t.check("machines and buildings survive a reload", JSON.stringify(back.big) === JSON.stringify(saved) && back.gear, back);
};

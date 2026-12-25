// Computer shops, stock-like prices, bank, wild food, headman, events, processing and OTOP.
module.exports = async (t) => {
  let p = await t.open();
  const click = (label) => p.evaluate((label) => {
    const b = [...panel.querySelectorAll("button")].find((b) => b.textContent.startsWith(label));
    if (!b) return "missing"; if (b.disabled) return "disabled"; b.click(); return "ok";
  }, label);

  // Trading happens only at the computer.
  const gate = await p.evaluate(() => { const m = s.money; atComputer = false; openShop(0); atComputer = false; reviewDeal(); commitDeal(); const same = s.money === m && bag.seeds[0] === 5; panel.close(); return same; });
  t.check("buying outside the computer is refused", gate);
  await p.evaluate(() => { s.money = 20000; computerMenu(); });
  t.check("the desktop lists 14 apps", await p.evaluate(() => panel.querySelectorAll(".deskApp").length) === 14);

  // Selling a lot pushes the price down; today's price is stable.
  const prices = await p.evaluate(() => {
    addItem("bag", "c8", 40, "B");
    const before = priceToday(8), m = s.money;
    openShop(1, "", { key: "c8|B" });
    [...panel.querySelectorAll("button")].find((b) => b.textContent === "ทั้งหมด").click();
    const quoted = shopDeal().total, untouched = priceToday(8) === before;
    reviewDeal(); commitDeal();
    return { before, after: priceToday(8), stable: priceToday(5) === priceToday(5), untouched, exact: s.money - m === quoted, left: countItem("bag", "c8"), quoted, flat: unitPrice(before, "B") * 40 };
  });
  t.check("selling 40 drops the price by up to 30%", prices.after < prices.before && prices.after >= Math.floor(prices.before * 0.69), prices);
  t.check("the bill shows exactly what the sale pays", prices.exact && prices.untouched && prices.left === 0 && prices.quoted < prices.flat, prices);

  // Bank: borrow, interest, overdue deduction.
  const bank = await p.evaluate(() => {
    computerMenu(); bankApp();
    const m = s.money;
    [...panel.querySelectorAll("button")].find((b) => b.textContent === "กู้ ฿3000").click();
    const got = s.money - m;
    for (let i = 0; i < 10; i++) sleepDay();
    const owed = loanBalance();
    s.day = s.loan.due + 1; s.money = 9000;
    loanMorning();
    return { got, owed, after: s.loan ? loanBalance() : 0, cash: s.money };
  });
  t.check("a ฿3,000 loan pays out and grows 0.2% a day", bank.got === 3000 && bank.owed === 3060, bank);
  t.check("an overdue loan takes a third of cash", bank.cash === 6000 && bank.after > 0 && bank.after < bank.owed, bank);

  // Wild food, basic market, headman, events.
  p = await t.open();
  const wild = await p.evaluate(() => {
    const spots = Object.keys(s.forage).length;
    const [k] = Object.keys(s.forage); const [x, y] = k.split(",").map(Number);
    const nb = dirs.map(([a, b]) => [x + a, y + b]).find(([a, b]) => walkable(a, b));
    s.x = nb[0]; s.y = nb[1]; s.energy = 50; walk(x, y);
    const picked = !s.forage[k] && slotsOf("bag").length === 1;
    s.events = [{ scope: "crop", mult: 1.5, start: s.day, end: s.day, label: "a" }, { scope: "c5", mult: 1.5, start: s.day, end: s.day, label: "b" }];
    const capped = eventMult("c5"); s.events = [];
    s.money = 5; bag.seeds.fill(0); s.inv.bag = []; s.inv.store = [];
    for (const k of Object.keys(s.tiles)) if (s.tiles[k].kind === "plant") delete s.tiles[k];
    s.glass.beds = []; delete s.helpTerm;
    sleepDay(); const help = bag.seeds[0];
    bag.seeds[0] = 0; sleepDay();
    return { spots, picked, capped, help, again: bag.seeds[0] };
  });
  t.check("six wild foods a morning, picked by walking", wild.spots === 6 && wild.picked, wild);
  t.check("stacked events stop at 2×", wild.capped === 2, wild.capped);
  t.check("the headman helps a stuck farm once a season", wild.help === 5 && wild.again === 0, wild);

  // Processing: bananas to dried bananas, OTOP needs a brand, mortar limited per day.
  p = await t.open();
  const proc = await p.evaluate(() => {
    s.money = 20000; s.materials[0] = 40; s.materials[2] = 40; s.materials[5] = 20; atComputer = true;
    for (const type of ["tray", "mortar", "pack"]) { build(stationTypes[type].cost); s.stations[type] = { lv: 1, jobs: [] }; }
    addItem("bag", "banana", 2, "S"); addItem("bag", "banana", 1, "B");
    startRecipe("tray", processRecipes[0]);
    for (let i = 0; i < 3; i++) sleepDay();
    collectJob("tray", 0);
    const dried = gradeSummary("p0");
    stationMenu("pack"); const needsBrand = panel.textContent.includes("ลงทะเบียน");
    for (const id of ["c1", "c27"]) addItem("bag", id, 20, "C", true);
    for (const id of ["c30", "c33"]) addItem("bag", id, 10, "C", true);
    s.energy = 100; let made = 0;
    for (let i = 0; i < 6; i++) { const before = countItem("bag", "p4"); startRecipe("mortar", processRecipes[4]); if (countItem("bag", "p4") > before) made++; }
    return { dried, needsBrand, made, otop: [goodsPrice("p0", "B"), goodsPrice("o0", "B"), goodsPrice("o0", "S")] };
  });
  t.check("S, S and B bananas dry into grade A", proc.dried === "A2", proc.dried);
  t.check("OTOP packing needs a brand first", proc.needsBrand);
  t.check("the mortar works 4 times a day at level 1", proc.made === 4, proc.made);
  t.check("OTOP pays more, and more for S", proc.otop[1] > proc.otop[0] * 1.4 && proc.otop[2] > proc.otop[1], proc.otop);
};

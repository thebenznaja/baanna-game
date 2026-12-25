// Trades: lessons, daily jobs, the timing game, mechanic and cook perks, the home-built farm truck.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}, btn = (x) => [...panel.querySelectorAll("button")].find((b) => b.textContent === x);
    const play = (n) => { for (let i = 0; i < 3; i++) tradeTap(tradeRun.zone + [0.3, 0.08, 0][n - 1]); };
    window.play = play; window.at = (id, h) => { if (panel.open) panel.close(); if (!town) enterVillage(); s.t = (h - 6) * 60; placeFolk(); if (hall) leaveHall(); enterHall(trades[id].place); };
    s.money = 100000; s.energy = 100; s.skills = {};
    o.start = tradeLevel("mech") === 0 && lessonBlock("mech").includes("เรียนที่");
    tradesMenu("mech"); o.page = panel.textContent.includes("ยังไม่ได้เรียน") && panel.querySelectorAll(".skillStep.active").length === 0 && !panel.textContent.includes("undefined"); panel.close();
    at("mech", 9);
    o.corner = townRooms.workshop.props.some((x) => x.name === "เรียนงานช่าง") && townRooms.bakery.props.some((x) => x.name === "เรียนทำอาหาร");
    tradesMenu("mech"); const m = s.money, e = s.energy, c = s.t; btn("เรียน").click(); o.game = !!tradeRun && !!panel.querySelector(".tradeTrack");
    play(3); o.lesson = s.trade.mech.xp === 14 && s.money === m - 300 && s.energy === e - 5 && s.t === c + 60 && tradeLevel("mech") === 1;
    btn("ตกลง").click(); o.once = lessonBlock("mech").includes("พรุ่งนี้");
    // The daily job.
    const job = tradeJob("mech"), before = s.money, rel = s.rel[job.who] || 0; startTradeJob("mech"); play(2);
    o.job = s.money === before + 70 && s.trade.mech.job === s.day && s.trade.mech.xp === 20 && s.rel[job.who] === rel + 1 && jobBlock("mech").includes("แล้ว");
    // Closing halfway finishes at one star.
    s.day++; s.energy = 100; at("mech", 9); takeLesson("mech"); tradeTap(tradeRun.zone);
    return o;
  });
  for (const [k, name] of [["start", "nothing is learned at the start"], ["page", "the page opens before any lesson"], ["corner", "both buildings have a practice corner"], ["game", "a lesson opens the timing game"], ["lesson", "a lesson costs money, time and energy and gives XP"], ["once", "one lesson a day"], ["job", "one paid job a day, with a heart"]]) t.check(name, r[k], r);
  const half = await p.evaluate(async () => { const xp = s.trade.mech.xp; panel.close(); await new Promise((f) => setTimeout(f, 700)); const up = panel.querySelector(".levelView")?.textContent || ""; if (panel.open) panel.close(); return { got: s.trade.mech.xp - xp, run: tradeRun, up }; });
  t.check("leaving the game halfway still counts at one star", half.got === 10 && half.run === null, half);

  const mech = await p.evaluate(() => {
    const o = {}, set = (lv) => { s.trade.mech.xp = tradeSteps[lv - 1]; };
    if (hall) leaveHall(); if (town) leaveVillage(true); levelUps.length = 0; s.t = 100; s.energy = 100; s.money = 100000; s.big.fuel = 20;
    s.big.truck = { ready: 1, wear: 60, done: true }; s.big.tractor = { ready: 1, wear: 0, done: true };
    set(1); o.locked = selfRepairBlock("truck").includes("ระดับ 2"); set(2); atComputer = false; o.away = selfRepairBlock("truck").includes("คอม");
    atComputer = true; const m = s.money; selfRepair("truck"); play(3); o.repair = s.big.truck.wear === 0 && s.money === m - 1200 && machineReady("truck");
    set(2); wearMachine("tractor"); wearMachine("tractor"); const full = s.big.tractor.wear; set(3); s.big.tractor.wear = 0; for (let i = 0; i < 4; i++) wearMachine("tractor"); o.wear = full === 2 && s.big.tractor.wear === 2 && tripFuel("truck") === 2;
    // Build the farm truck, one part a day.
    o.early = carBlock().includes("ระดับ 4"); set(4); s.inv.store = []; addItem("store", "m0", 20); const cash = s.money;
    atComputer = true; addCarPart(); o.oneADay = carBlock().includes("พรุ่งนี้") && s.trade.car === 1;
    for (let i = 0; i < 4; i++) { s.day++; s.energy = 100; s.t = 100; atComputer = true; addCarPart(); }
    o.built = carDone() && hasBig("etaen") && cash - s.money === 20000 && countItem("store", "m0") === 0;
    s.t = 100; const fuel = s.big.fuel; o.trip = townTrip("etaen") === "" && s.big.fuel === fuel - 1 && s.t === 250 && townTrip("etaen").includes("แล้ว") && townTrip("truck") === "";
    s.inv.bag = []; addItem("bag", "c6", 1, "C"); s.supply = {}; const price = unitPrice(priceToday(6) * 1.1, "C"), was = s.money; townMarket("", "etaen"); [...panel.querySelectorAll("button")].find((b) => b.textContent === "ขายหมด").click(); o.price = s.money === was + price;
    goalsApp(); o.goals = panel.textContent.includes("รถอีแต๋น"); panel.close();
    // The big plough.
    const x = 60, y = 60, all = (n) => { let k = 0; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) k += s.tiles[K(x + a, y + b)]?.kind === "soil"; return k; };
    const can = tillable; tillable = (a, b) => !s.tiles[K(a, b)]; const w = weed; weed = () => false;
    s.energy = 100; set(4); plough(x, y); o.small = all(3) === 9 && s.energy === 98; set(5); s.tiles = {}; plough(x, y); o.big = all(3) === 25 && s.energy === 95; tillable = can; weed = w; s.tiles = {};
    levelUps.length = 0; return o;
  });
  for (const [k, name] of [["locked", "own repairs need level 2"], ["away", "parts are ordered at the computer"], ["repair", "own repair costs 40% and is ready at once"], ["wear", "level 3 halves wear and saves a litre"], ["early", "the farm truck needs level 4"], ["oneADay", "one part a day"], ["built", "five parts make the farm truck for 20,000"], ["trip", "both trucks make their own daily trip"], ["price", "the farm truck sells at x1.1"], ["goals", "the goals app lists it"], ["small", "the plough stays 3x3 below level 5"], ["big", "level 5 ploughs 5x5"]]) t.check(name, mech[k], mech);

  const cook = await p.evaluate(() => {
    const o = {}, set = (lv) => { s.trade.cook.xp = tradeSteps[lv - 1]; }, dish = (n) => meals.find((m) => m.name === n);
    s.trade.cook = { xp: 0, lesson: 0, job: 0, n: 0 }; s.inv.bag = []; s.energy = 60; s.t = 100; s.big.kitchen = null; delete s.big.kitchen;
    // A dish to order: ingredients come back in money, the wanted dish pays half as much labour again.
    const job = tradeJob("cook"); for (const [id, n] of job.meal.inputs) addItem("bag", id, n);
    at("cook", 9); tradesMenu("cook"); o.list = !!panel.querySelector(".tradeDishes .giftBtn"); const m = s.money, back = mealWorth(job.meal); panel.querySelector(".tradeDishes .giftBtn").click(); play(2);
    o.order = s.money === m + back + 105 && job.meal.inputs.every(([id]) => !countItem("bag", id)); panel.close(); leaveHall(); leaveVillage(true);
    // Grades give energy from level 2, XP stops after five dishes a day.
    const eatEgg = (g) => { s.inv.bag = []; addItem("bag", "egg", 1, g); s.full = 10; s.energy = 20; eat(dish("ข้าวไข่เจียว")); return s.energy - 20; };
    set(1); o.plain = eatEgg("S") === 5; set(2); o.grade = eatEgg("C") === 5 && eatEgg("S") === 11; s.wellFed = 0; eatEgg("C"); o.notYet = s.wellFed !== s.day; set(3); eatEgg("C"); o.full = s.wellFed === s.day;
    const xp = s.trade.cook.xp; for (let i = 0; i < 6; i++) eatEgg("C"); o.cap = s.trade.cook.xp === xp;
    // Recipes and the stall.
    s.inv.bag = []; addItem("bag", "banana", 2); set(1); o.lock = !canCook(dish("กล้วยปิ้ง")) && mealLocked(dish("กล้วยปิ้ง")); set(2); o.open = canCook(dish("กล้วยปิ้ง")); mealMenu(); o.book = panel.textContent.includes("พ่อครัวระดับ 5"); panel.close();
    addItem("bag", "k4", 7); set(3); o.noStall = stallRoom() <= 0; set(4); stallPut("k4", 99); o.stall = stallCount() === 5 && countItem("bag", "k4") === 2; s.day++; const price = boxPrice("k4"), was = s.money; const line = morningMarket(); o.sold = s.money - was >= price * 5 && line.includes("แผงข้าวกล่อง") && stallCount() === 0 && price === mealWorth(kitchenMeals[4]) + 25;
    panel.close(); levelUps.length = 0; s.trade.stall = { k4: 2 }; commitSave(); return Object.assign(o, { save: JSON.stringify(s.trade) });
  });
  for (const [k, name] of [["list", "the order lists dishes the bag can make"], ["order", "an order returns the ingredients' worth plus labour"], ["plain", "grades add nothing before level 2"], ["grade", "good ingredients give energy from level 2"], ["notYet", "table dishes are ordinary at level 2"], ["full", "level 3 slows hunger"], ["cap", "five dishes a day give XP"], ["lock", "recipes stay locked"], ["open", "recipes open with the level"], ["book", "the recipe book names the level"], ["noStall", "no stall before level 4"], ["stall", "the stall holds five boxes"], ["sold", "boxes sell the next morning"]]) t.check(name, cook[k], cook);
  await p.reload(); await p.waitForTimeout(900);
  const kept = await p.evaluate(() => JSON.stringify(s.trade));
  t.check("trades survive a reload", kept === cook.save, { kept, was: cook.save });
  for (const [w, h] of [[1280, 720], [390, 844], [360, 640], [844, 390]]) {
    await p.setViewportSize({ width: w, height: h });
    const bad = await p.evaluate(() => ["mech", "cook", "wood", "vet"].map((id) => { s.trade[id] = { xp: 210, lesson: 0, job: 0, n: 0 }; tradesMenu(id); const w = panel.scrollWidth - panel.clientWidth, small = [...panel.querySelectorAll("button:not(:disabled)")].filter((b) => b.getBoundingClientRect().height < 36).map((b) => b.textContent); panel.close(); return w > 1 || small.length ? [id, w, small] : null; }).filter(Boolean));
    t.check("the page fits " + w + "×" + h, !bad.length, bad);
  }
};

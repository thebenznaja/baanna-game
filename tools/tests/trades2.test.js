// Carpenter and vet: cheaper and faster building, furniture, wooden goods, herd care, grades and births.
module.exports = async (t) => {
  let p = await t.open();
  const wood = await p.evaluate(() => {
    const o = {}, set = (lv) => { s.trade.wood.xp = tradeSteps[lv - 1]; }, play = (n) => { for (let i = 0; i < 3; i++) tradeTap(tradeRun.zone + [0.3, 0.08, 0][n - 1]); };
    window.play = play; s.money = 200000; s.energy = 100; s.trade.wood = { xp: 0, lesson: 0, job: 0, n: 0 }; s.inv.bag = []; s.inv.store = [];
    enterVillage(); s.t = 180; placeFolk(); enterHall("workshop");
    o.needs = jobBlock("wood").includes("ไม้ 4"); addItem("bag", "m0", 10); const m = s.money, job = tradeJob("wood"); startTradeJob("wood"); play(2);
    o.job = s.money === m + 70 + 16 && haveMat(0) === 6 && s.rel[job.who] >= 1; panel.close(); leaveHall(); leaveVillage(true);
    // Material and time savings on buildings, big goals and stations.
    const cost = () => [buildingJobs().find((j) => j.key === "b5"), bigJobs().find((j) => j.key === "ggranary"), stationJobs()[0]].map((j) => j.cost.mats.map(([, n]) => n).join("/") + ":" + (j.days || 0));
    set(1); const a = cost(); set(2); const b = cost(); set(3); const c = cost(); o.costs = [a, b, c];
    const n = (x) => x.split(":")[0].split("/").map(Number), d = (x) => +x.split(":")[1];
    o.less = a.every((x, i) => n(x).every((v, k) => n(b[i])[k] === Math.ceil(v * 0.75))) && a.every((x, i) => d(x) === d(b[i]));
    o.faster = d(c[0]) === Math.max(1, d(a[0]) - 1) && d(c[1]) === 2;
    s.inv.store = []; addItem("store", "m0", 30); addItem("store", "m2", 8); s.inv.bag = []; const day = s.day; buyBig("granary"); o.bought = haveMat(0) === 7 && haveMat(2) === 0 && s.big.granary.ready === day + 2; delete s.big.granary;
    // Goods to sell.
    s.inv.store = []; addItem("store", "m0", 90); addItem("store", "m0", 90); s.t = 100; s.energy = 100; atComputer = false; o.away = craftBlock().includes("คอม"); atComputer = true;
    const cash = s.money, w = haveMat(0); craftWoodItem(); atComputer = true; craftWoodItem(); atComputer = true; craftWoodItem(); o.craft = s.money === cash + 180 && haveMat(0) === w - 16 && craftBlock().includes("ครบ");
    set(5); o.craft5 = craftMax() === 3 && craftPay() === 120;
    // Furniture.
    set(3); atComputer = true; makeFurnishing(furniture[0]); o.early = !s.trade.furn; set(4); s.energy = 100; const size = s.inv.storeSize, top = maxEnergy(); addItem("store", "m5", 10);
    for (const f of furniture) { s.energy = 100; s.t = 100; atComputer = true; makeFurnishing(f); }
    o.furn = s.trade.furn.join() === "shelf,seat,bed" && s.inv.storeSize === size + 20 && maxEnergy() === top + 10 && roomLayouts[5].filter((x) => x.run).length === 2;
    atComputer = true; makeFurnishing(furniture[0]); o.once = s.inv.storeSize === size + 20; panel.close();
    s.energy = 50; sitDown(); sitDown(); o.sit = s.energy === 60; levelUps.length = 0;
    return o;
  });
  for (const [k, name] of [["needs", "a wood job needs 4 wood"], ["job", "a wood job pays labour and the wood"], ["less", "level 2 saves a quarter of the materials"], ["faster", "level 3 saves a day"], ["bought", "the granary is bought at the lower price"], ["away", "goods are sold at the computer"], ["craft", "two goods a day at level 3"], ["craft5", "three better goods at level 5"], ["early", "no furniture before level 4"], ["furn", "furniture gives storage, energy and stands in the house"], ["once", "each piece is made once"], ["sit", "the seat gives energy once a day"]]) t.check(name, wood[k], wood);

  const vet = await p.evaluate(() => {
    const o = {}, set = (lv) => { s.trade.vet.xp = tradeSteps[lv - 1]; };
    s.energy = 100; s.t = 180; enterVillage(); s.t = 180; placeFolk();
    const d = townPlaces.dairy; o.far = !atTrade("vet"); [s.x, s.y] = townNear(d.x, d.y); o.near = atTrade("vet"); const offer = spotOffer(); o.offer = offer?.key === "dairy"; offer?.run(); o.page = panel.querySelectorAll(".tradeRow button").length === 2; [...panel.querySelectorAll("button")].find((b) => b.textContent === "ดูบทเรียน").click();
    const m = s.money; takeLesson("vet"); play(3); o.lesson = s.trade.vet?.xp === 14 && s.money === m - 300; startTradeJob("vet"); play(1); o.job = s.trade.vet.job === s.day && s.money === m - 300 + 56; s.trade.wood.job = 0; s.trade.mech = { xp: 0, lesson: 0, job: s.day, n: 1 }; s.trade.cook = { xp: 0, lesson: 0, job: 0, n: 0 }; const was = hall; hall = "bakery"; o.two = jobBlock("cook").includes("2 งาน"); s.trade.mech.job = 0; o.two = o.two && !jobBlock("cook").includes("2 งาน"); hall = was; panel.close(); leaveVillage(true); levelUps.length = 0;
    // Herd care.
    s.buildLv[0] = 2; atComputer = true; const hen = buyAnimal(0, "f"), cock = buyAnimal(0, "m"); atComputer = false; hen.days = cock.days = 40; hen.love = cock.love = 60; s.energy = 100; s.t = 100;
    set(1); checkAnimals(); o.locked = hen.love === 60; set(2); checkAnimals(); checkAnimals(); o.check = hen.love === 63 && checkBlock().includes("แล้ว"); panel.close();
    o.grade = [2, 3].map((lv) => (set(lv), [20, 60, 80, 95].map((v) => productGrade(v)).join(""))).join() === "CBAS,BASS";
    const night1 = (lv) => { set(lv); delete hen.preg; hen.mates = []; hen.pair = 9; hen.restUntil = 0; hen.fed = cock.fed = s.day; breedingNight(); return hen.preg?.due - hen.preg?.since; };
    o.carry = night1(3) === 7 && night1(4) === 6; o.text = breedText(hen, 0).includes("/6");
    set(4); const price = animalPrice(cock, 0); set(5); o.price = Math.abs(animalPrice(cock, 0) - price * 1.2) <= 1;
    hen.preg.due = s.day + 1; breedingNight(); const chick = s.pets.find((q) => q?.unnamed); o.baby = chick?.love === 40;
    commitSave(); return Object.assign(o, { save: JSON.stringify(s.trade), max: maxEnergy() });
  });
  for (const [k, name] of [["far", "the dairy is not a classroom from afar"], ["near", "standing by the dairy counts"], ["offer", "the dairy offers its page"], ["page", "the page lists helping and learning"], ["lesson", "a vet lesson works outdoors"], ["job", "a vet job pays by stars"], ["two", "two paid jobs a day over all trades"], ["locked", "no check before level 2"], ["check", "the check gives love once a day"], ["grade", "eggs and milk go up a grade at level 3"], ["carry", "pregnancy is a quarter shorter at level 4"], ["text", "the pen shows the shorter time"], ["price", "animals sell for a fifth more at level 5"], ["baby", "young are born with 40 love at level 5"]]) t.check(name, vet[k], vet);
  await p.reload(); await p.waitForTimeout(900);
  const kept = await p.evaluate(() => ({ trade: JSON.stringify(s.trade), max: maxEnergy(), pieces: roomLayouts[5].filter((x) => x.run).length }));
  t.check("trades and furniture survive a reload", kept.trade === vet.save && kept.max === vet.max && kept.pieces === 2, kept);
};

// Farm help: feeder, drone, harvester, manure compost, the dog's nose, and processing stations in the garden.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}, btn = (w) => [...panel.querySelectorAll("button")].find((b) => b.textContent.includes(w)); panel.close(); healthNight = () => {}; s.events = [];
    s.money = 300000; s.inv.storeSize = 300; s.inv.bagSize = 200; for (const [m, n] of [["m0", 100], ["m3", 60]]) addItem("store", m, n, "C", true);
    for (const id of ["feeder", "drone", "harvester"]) buyBig(id); s.day += 3; morningMarket(); finished.length = 0;
    o.arrive = ["feeder", "drone", "harvester"].every((id) => hasBig(id) && s.bigSites[id]) && bag.gear.includes(17) && s.big.fuel >= 10;
    // Feeder: only the unfed, only with feed in stock, no hearts gained or lost.
    atComputer = true; s.buildLv[0] = 1; buyAnimal(0, "f"); buyAnimal(0, "f"); atComputer = false; const [a, b] = residents(0).slice(-2); for (const q of s.pets) if (q) q.fed = s.day;
    a.fed = b.fed = 0; a.love = b.love = 50; s.food[foodId(0)] = 1; const days = [a.days, b.days]; feederNight(); nightByHand();
    o.feeder = s.food[foodId(0)] === 0 && a.love === 50 && b.love === 42 && a.days === days[0] + 1 && b.days === days[1]; s.big.feeder.used[0] = s.day; o.empty = morningMarket().includes("อาหารในถังหมด"); s.big.feeder.used = null;
    // Drone: 20 plants, one dose each, not ripe or wilted ones; off means off.
    s.tiles = {}; for (let i = 0; i < 30; i++) s.tiles[20 + i % 6 + "," + (20 + Math.floor(i / 6))] = { kind: "plant", id: 0, age: i === 0 ? 99 : 0, wilted: i === 1, planted: s.day, care: 50 };
    s.inv.bag = s.inv.bag.filter((u) => !/^f(z|ert)/.test(u.id)); addItem("bag", "fz1", 5, "C"); addItem("store", "fz1", 40, "C"); s.fzSel = "fz1"; s.big.drone.used = null; droneMorning(); droneMorning();
    const done = Object.values(s.tiles).filter((q) => q.fz); o.drone = done.length === 20 && done.every((q) => q.care === 62 && !q.wilted && q.age < 9) && countItem("bag", "fz1") === 0 && countItem("store", "fz1") === 25;
    s.big.drone.used = null; s.big.drone.off = true; droneMorning(); o.off = Object.values(s.tiles).filter((q) => q.fz).length === 20;
    // Harvester: a 5×5 square at once for two energy; wilted cut; unripe left.
    s.tiles = {}; for (let x = 19; x < 24; x++) for (let y = 19; y < 24; y++) s.tiles[K(x, y)] = { kind: "plant", id: 0, age: 99, planted: s.day, care: 50 }; s.tiles["20,20"].wilted = true; s.tiles["22,22"].age = 0;
    s.energy = 50; const fuel = s.big.fuel, had = countItem("bag", "c0"); s.x = 18; s.y = 19; for (let i = 16; i < 26; i++) for (let j = 16; j < 26; j++) { s.cleared[K(i, j)] = 1; } s.land["1,1"] = 1; tool = 17; perform(21, 21); tool = 0;
    o.reap = countItem("bag", "c0") === had + 23 && s.energy === 48 && s.big.fuel === fuel - 1 && s.big.harvester.wear === 1 && s.tiles["20,20"].kind === "soil" && s.tiles["22,22"].kind === "plant"; reapField(30, 30); o.idle = s.big.fuel === fuel - 1;
    s.big.harvester.wear = 100; reapField(22, 22); o.broken = $("msg").textContent.includes("พัง"); const m = s.money; repairMachine("harvester"); o.repair = s.money === m - 1500; s.tiles = {};
    // Manure and compost.
    s.manure = 0; for (const q of s.pets) if (q) q.fed = s.day; a.fed = b.fed = s.day; manureNight(); o.manure = s.manure > 0.6; for (let i = 0; i < 300; i++) manureNight(); o.cap = s.manure === 60;
    s.stations.compost = { lv: 1, jobs: [] }; s.stations.tray = { lv: 1, jobs: [] }; s.stations.mill = { lv: 1, jobs: [] }; settleSites(); s.food[1] = 9; s.energy = 50;
    stationMenu("compost"); const cook = () => [...panel.querySelectorAll(".tradeRow")].find((q) => q.textContent.startsWith("ปุ๋ยคอก") && !q.textContent.includes("เกรด")).querySelector("button").click(); cook(); cook(); o.start = s.manure === 52 && s.food[1] === 3 && s.stations.compost.jobs.length === 2; o.wait = !btn("เก็บ");
    s.day += 3; stationMenu("compost"); btn("เก็บทั้งหมด").click(); o.bags = countItem("bag", "fz4") === 6 && !s.stations.compost.jobs.length; o.dose = fertBonus(fertById("fz4"), 0) === 16 && !!itemSprite("fz4") && itemInfo("fz4").name.includes("คอก");
    // Stations in the garden.
    o.placed = ["compost", "tray", "mill"].every((id) => s.bigSites[id] && siteCells(id, ...s.bigSites[id]).every((c) => !walkable(...c))); panel.close();
    draw(); labelDoors(); o.quiet = siteSigns.tray.hidden && siteSigns.compost.hidden; s.stations.tray.jobs.push({ r: 0, done: s.day, g: "B" }); [s.x, s.y] = siteDoor("tray", ...s.bigSites.tray)[0]; o.ready = stationDone("tray") === 1;
    goSite("tray"); o.opens = panel.open && panel.textContent.includes("กล้วยตาก"); btn("เก็บ").click(); o.took = countItem("bag", "p0") === 2; const cash = s.money; btn("ย้ายจุดวาง").click(); o.moving = planning.big === "tray" && siteCost("tray") === 0; endMove(); o.free = s.money === cash;
    for (const id of ["feeder", "drone", "harvester"]) { sitePage(id); if (/undefined|NaN/.test(panel.textContent)) o.bad = id; } panel.close(); o.pages = !o.bad;
    // Dog: finds only when it is out and trusted.
    let dog = residents(3)[0]; if (!dog) { atComputer = true; buyAnimal(3, "f"); atComputer = false; dog = residents(3)[0]; } dog.love = 20; delete dog.sick; dogMorning(); o.shy = !s.sniff; dog.love = 90; const seen = new Set();
    for (let d = 0; d < 60; d++) { s.day++; dogMorning(); if (s.sniff) seen.add(s.sniff.id); } o.kinds = ["f1", "m3", "seed", "coin"].every((x) => seen.has(x));
    s.forage = {}; s.sniff = { k: K(s.x, s.y), id: "m3", n: 2 }; s.energy = 50; delete dog.yard; const ore = countItem("bag", "m3"); pickForage(); o.inside = !!s.sniff; dog.yard = { x: s.x + 1, y: s.y, mode: "follow", face: 1 }; pickForage(); o.dig = !s.sniff && countItem("bag", "m3") === ore + 2 && dog.love === 92;
    s.sniff = { k: K(s.x + 5, s.y), id: "coin", n: 120 }; pickForage(); o.points = $("msg").textContent.includes("ได้กลิ่นทาง"); draw(); s.sniff.k = K(s.x, s.y); const c0 = s.money; pickForage(); o.coin = s.money === c0 + 120;
    s.sniff = { k: "3,3", id: "seed", n: 3 }; commitSave(); return o;
  });
  for (const [k, name] of [["arrive", "the three machines arrive and stand in the garden"], ["feeder", "the feeder feeds the forgotten while feed lasts"], ["empty", "an empty feeder is reported"], ["drone", "the drone gives 20 plants one dose, from bag and store"], ["off", "the drone can be switched off"], ["reap", "the harvester takes 5×5 for two energy"], ["idle", "nothing ripe costs nothing"], ["broken", "a worn harvester refuses"], ["repair", "and can be repaired"], ["manure", "fed animals leave manure"], ["cap", "manure is capped"], ["start", "manure compost takes its inputs"], ["wait", "nothing to collect early"], ["bags", "collect-all gives the bags"], ["dose", "the new fertilizer works"], ["placed", "stations stand in the garden"], ["quiet", "stations show no label until something is done"], ["ready", "a finished job counts"], ["opens", "walking up opens the station"], ["took", "the job is collected"], ["moving", "a station can be moved"], ["free", "for free"], ["pages", "machine pages read well"], ["shy", "a dog that does not trust you finds nothing"], ["kinds", "a loved dog finds every kind"], ["inside", "nothing is found while the dog is home"], ["dig", "with the dog out the find is dug up"], ["points", "the dog points the way"], ["coin", "a coin pays"]]) t.check(name, r[k], r);
  await p.reload(); await p.waitForTimeout(900);
  t.check("all of it survives a reload", await p.evaluate(() => s.sniff?.id === "seed" && s.manure === 52 && hasBig("drone") && s.big.drone.off && !!s.bigSites.mill && bag.gear.includes(17) && countItem("bag", "fz4") === 6));
};

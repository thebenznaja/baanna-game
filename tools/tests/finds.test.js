// Fish, insects, cave finds, the collection and the cave itself.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(async () => {
    const o = { bad: [] }, wait = (ms) => new Promise((f) => setTimeout(f, ms));
    // Every kind has a picture, a price and a buyer, and can be met at some time of the year.
    const all = dexSets.flatMap((q) => q.ids);
    for (const id of all) if (!validItemId(id) || !itemSprite(id) || !itemInfo(id).name || !(id === "fish" || floorPrices[id] > 0) || !buyerOf(id)?.unit("C")) o.bad.push(id);
    o.names = new Set(all.map((id) => itemInfo(id).name)).size === all.length && all.length === 48 && itemInfo("banana").name === "กล้วยหวี" && !findOf("banana") && !validItemId("w17") && !validItemId("r14") && !validItemId("b16");
    const months = [70, 170, 260].map((d) => { s.day = d; while (rain()) s.day++; return [s.day, season()]; });
    o.seasons = new Set(months.map((q) => q[1])).size === 3;
    const met = new Set();
    for (const [d] of months) for (let m = 0; m < 1080; m += 60) { s.day = d; s.t = m; for (const w of Object.keys(waterNames)) for (const [id] of fishPool(w)) met.add(id); bugKinds.forEach((f, i) => { if (findNow(f)) met.add("b" + i); if (!f.zones.every((z) => townZones[z])) o.bad.push("zone b" + i); }); }
    o.met = all.filter((id) => id[0] !== "r" && !met.has(id));
    o.waters = months.every(([d]) => [0, 200, 500, 800, 1000].every((m) => { s.day = d; s.t = m; return Object.keys(waterNames).every((w) => fishPool(w).length >= 1); }));
    s.day = months[0][0]; s.t = 200; o.calf = !fishPool("canal").some((q) => q[0] === "w3") && fishPool("canal").some((q) => q[0] === "w16");

    // Fishing at three waters: the kind fits the water, the size is kept, the bag gets it.
    s.dex = { got: {}, bugs: [0, 0] }; s.spots = {}; s.inv.bag = []; s.energy = 90;
    o.catch = [];
    for (const [place, water] of [["market", "canal"], ["park", "pond"], ["beach", "sea"]]) {
      enterVillage(place); const w = waterKind(); doSpot("beach"); const id = fishRun.id, ok = w === water && fishPool(water).some((q) => q[0] === id); pullFish(fishRun.zone);
      o.catch.push(ok && countItem("bag", id) >= 1 && s.dex.got[id]?.[2] > 0 && panel.textContent.includes("ซม.")); panel.close();
    }
    doSpot("beach"); o.quota = !fishRun && spotUsed("beach") === 3; panel.open && panel.close();
    // Water's edge offers fishing.
    s.spots = {}; o.creek = false; enterVillage("cave"); for (let y = 880; y > 300 && !o.creek; y -= 10) { const q = townNear(...zoneUnit("hill", 900, y)); if (q) { townPut(...q); o.creek = byWater() && waterKind() === "creek" && !!spotOffer(); } }

    // Insects: they come, can be caught when still, flee when not, and there is an end to it.
    const find = (z) => { for (let k = 0; k < 40; k++) { s.day++; if (rain() || festivalOn()) continue; s.life.day = s.day; s.life.list = []; s.t = 300; enterVillage(z); const l = bugsHere().filter((b) => !b.gone); if (l.length) return l[0]; } };
    let b = find("garden"); o.came = !!b; townPut(...townNear(...zoneUnit(zoneHere(), b.x, b.y)));
    b.x = b.hx; b.y = b.hy; s.inv.bag = []; b.still = true; const e0 = s.energy = 50; const offer = bugOffer(); o.offer = offer?.text.includes("จับ") && !offer.done; offer.run();
    o.caught = countItem("bag", b.id) === 1 && s.energy === e0 - 2 && bugsToday() === 1 && !!s.dex.got[b.id] && b.gone && !bugsHere().some((q) => !q.gone && q.key === b.key);
    b = find("park"); b.still = false; const at = [b.x, b.y]; scareBug(b, [b.x - 30, b.y]); o.flees = b.fled === 1 && !b.gone && (b.hx !== at[0] || b.hy !== at[1]); for (let k = 0; k < 3; k++) scareBug(b, [b.x, b.y]); o.away = b.gone;
    s.dex.bugs = [s.day, bugsADay()]; bugSet = { key: "", list: [] }; o.enough = bugsHere().length === 0; s.dex.bugs = [0, 0];
    b = find("garden"); s.inv.bag = Array.from({ length: slotCapacity("bag") }, () => ({ id: "m0", g: "C", n: 99 })); b.still = true; catchBug(b); o.fullBag = !b.gone; s.inv.bag = [];

    // The collection and what it gives.
    s.dex.got = {}; const top = maxEnergy(); o.noPerk = spotJobs.beach.times === 3 && bugsADay() === 5 && pitCost() === 3;
    for (const id of all) s.dex.got[id] = [1, 1, 0]; o.perks = maxEnergy() === top + 15 && spotJobs.beach.times === 4 && bugsADay() === 7 && pitCost() === 2;
    s.dex.got = {}; for (let i = 0; i < 5; i++) dexAdd("w" + i, 10); o.sixth = dexAdd("w5", 10).includes("เพิ่มวันละ 1"); dexAdd("w5", 30); o.big = s.dex.got.w5[0] === 2 && s.dex.got.w5[2] === 30;
    s.inv.bag = [{ id: "r4", g: "C", n: 2 }]; storyBook(2); o.book = panel.querySelectorAll(".dexCell").length === 18 && panel.querySelectorAll(".dexCell.unknown").length === 12 && !!s.dex.got.r4;
    [...panel.querySelectorAll(".dexSets button")][2].click(); o.sets = panel.querySelectorAll(".dexCell").length === 14; panel.querySelector(".dexCell.unknown").click(); o.hint = panel.querySelector(".dexInfo").textContent.includes("???") && panel.querySelector(".dexInfo").textContent.includes("ชั้น"); panel.close();
    return o;
  });
  for (const [k, ok] of Object.entries(r)) t.check("finds: " + k, Array.isArray(ok) ? (k === "catch" ? ok.every(Boolean) : !ok.length) : ok, r[k]);

  const c = await p.evaluate(async () => {
    const o = { bad: [] }, wait = (ms) => new Promise((f) => setTimeout(f, ms));
    s.day = 70; while (rain() || festivalOn()) s.day++; s.life.day = s.day; s.life.list = []; s.t = 100; s.energy = 100; s.inv.bag = []; s.cave = { best: 0, spring: 0, chests: [], trips: 0 }; s.dex.got = {};
    enterVillage("cave"); const o1 = spotOffer(); o.mouth = o1?.key === "cavemouth"; o1.run(); o.page = panel.querySelectorAll(".swapRow").length === 2; panel.querySelector(".swapRow button").click(); o.inside = pit?.n === 1 && !panel.open && walkable(s.x, s.y);
    // Every floor, many times over: the rocks can all be reached in some order, and the way down is found.
    const bfs = () => { const st = pitTile(s.x, s.y), q = [st], seen = new Set([pitKey(...st)]); for (const [i, j] of q) for (const [a, b] of side4) { const k = pitKey(i + a, j + b); if (!seen.has(k) && pitFree(i + a, j + b)) { seen.add(k); q.push([i + a, j + b]); } } return seen; };
    let rocks = 0, floors = 0;
    for (let trip = 0; trip < 30; trip++) for (let n = 1; n <= pitLast; n++) {
      s.cave.trips = trip; pit = makePit(n); townPut(...pit.start.map((q) => q + pitAt)); floors++;
      if (!walkable(s.x, s.y)) o.bad.push(trip + "/" + n + " start");
      const list = [...pit.things.values()], ladder = list.find((q) => q.kind === "ladder"); if (!ladder || pitGap(ladder, ...pit.start) > 1) o.bad.push(trip + "/" + n + " ladder");
      const stones = list.filter((q) => q.kind === "rock"); rocks += stones.length; if (!pit.rest && stones.length < 18) o.bad.push(trip + "/" + n + " few " + stones.length);
      for (let more = true; more;) { more = false; for (const q of stones) if (pit.things.has(pitKey(q.i, q.j)) && pitBeside(q)) { pit.things.delete(pitKey(q.i, q.j)); more = true; } }
      if (stones.some((q) => pit.things.has(pitKey(q.i, q.j)))) o.bad.push(trip + "/" + n + " shut in");
      const seen = bfs(), solid = [...pit.floor].filter((k) => { const [i, j] = k.split(",").map(Number); return pitFree(i, j) && !seen.has(k); }); if (solid.length && !pit.rest) o.bad.push(trip + "/" + n + " cut off " + solid.length);
      if (pit.rest) for (const kind of ["spring", "chest", ...(n < 20 ? ["hole"] : [])]) { const q = list.find((x) => x.kind === kind); if (!q || !pitBeside(q)) o.bad.push(trip + "/" + n + " " + kind); }
    }
    o.many = rocks / floors > 9;
    // Breaking: costs energy, gives things, opens the way down.
    s.cave.trips = 3; enterPit(2); pit.bats = []; const e0 = s.energy; let hits = 0;
    while (!pit.open && hits < 80) { const q = [...pit.things.values()].filter((x) => x.kind === "rock" && pitBeside(x))[0]; townPut(...pitBeside(q)); pit.swing = 0; s.energy = 100; pitUse(q); hits++; }
    const hole = [...pit.things.values()].find((q) => q.kind === "hole"); o.hole = !!hole && hits <= 9 && s.energy === 97 && !pitBlocks(hole); o.loot = s.inv.bag.length > 0;
    pit.swing = 0; townPut(...pitBeside(hole)); o.offer = pitOffer().text.includes("ชั้น 3"); useHand(); o.down = pit.n === 3 && !pit.open;
    s.energy = 1; const rock = [...pit.things.values()].find((q) => q.kind === "rock"), had = rock.hits; pit.swing = 0; pitUse(rock); o.tired = rock.hits === had && s.energy === 1;
    // The rest floor: water once a day, chest once ever, and a new starting point.
    enterPit(5); s.energy = 40; const at = (k) => [...pit.things.values()].find((q) => q.kind === k); pitUse(at("spring")); pitUse(at("spring")); o.spring = s.energy === 60; o.best = s.cave.best === 5;
    pitUse(at("chest")); o.chest = panel.open && countItem("bag", "r0") >= 3 && panel.textContent.includes("พักตรงนี้"); panel.close(); const n0 = countItem("bag", "r0"); pitChest(); o.once = !panel.open && countItem("bag", "r0") === n0;
    enterPit(20); o.last = !at("hole") && !!at("chest");
    // A lake under the tenth floor.
    enterPit(10); s.spots = {}; s.energy = 60; { const q = [...pit.floor].map((k) => k.split(",").map(Number)).find(([i, j]) => pitFree(i, j) && pitShore(i, j)); o.lakeSeen = pit.water.size >= 8 && !!q; townPut(q[0] + pitAt, q[1] + pitAt); } for (const k of ["spring", "chest", "hole", "ladder"]) pit.things.forEach((q, key) => q.kind === k && pit.things.delete(key)); o.lake = pitOffer()?.key.startsWith("pitfish"); pitOffer().run(); o.caveFish = ["w7", "w15"].includes(fishRun.id); pullFish(fishRun.zone); panel.close();
    // Hurt and worn out: outside, with everything kept.
    enterPit(12); const bag = JSON.stringify(s.inv.bag); s.energy = 3; pitHurt(4, "x"); o.faint = !pit && !!town && s.energy === 8 && JSON.stringify(s.inv.bag) === bag && zoneHere() === "hill";
    // Dodging: a bat's dash misses someone who has moved away, a stone falls where one stood.
    enterPit(12); pit.bats = []; pit.next = 0; s.energy = 50; draw(); await wait(60); const f = pit.fall && { ...pit.fall }; pit.fall && (pit.fall.i += 3); await wait(1500); o.dodge = !!f && s.energy === 50; o.hit = false; if (pit) { pit.next = 0; await wait(1500); o.hit = s.energy === 43; }
    // Saved inside the cave, the farmer wakes up on the farm.
    leaveVillage(true); o.home = !pit && !town && s.x < 900; panel.open && panel.close();
    o.block = (s.t = 1050, !!pitBlock()); s.t = 200; enterVillage("cave"); enterPit(12); o.saved = !!commitSave(); return o;
  });
  for (const [k, ok] of Object.entries(c)) t.check("cave: " + k, Array.isArray(ok) ? !ok.length : ok, Array.isArray(ok) ? ok.slice(0, 12) : c);
  await p.reload(); await p.waitForTimeout(900);
  t.check("cave: reload", await p.evaluate(() => s.cave.best >= 5 && s.dex.got.r0?.[0] > 0 && s.x < 900));
  // Files from before the cave open, and nonsense is refused.
  const old = await p.evaluate(() => { const q = JSON.parse(localStorage.baanNaPlay11); delete q.dex; delete q.cave; return JSON.stringify(q); });
  const p2 = await t.open({ save: old });
  t.check("old saves", await p2.evaluate(() => s.day > 60 && s.dex.bugs.length === 2 && s.cave.best === 0 && !Object.keys(s.dex.got).length));
};

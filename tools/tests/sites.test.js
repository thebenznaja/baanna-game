// Big goals standing on the farm, the goals page and the help topics.
module.exports = async (t) => {
  let p = await t.open();
  const until = (fn) => p.waitForFunction(fn, null, { timeout: 15000 }).then(() => true, () => false);
  const r = await p.evaluate(() => {
    const o = {}; panel.close(); s.money = 800000; for (const [m, n] of [["m0", 400], ["m2", 200], ["m5", 160], ["m3", 40]]) addItem("store", m, n, "C", true);
    buyBig("granary"); o.building = !!s.bigSites.granary && !hasBig("granary"); buyBig("truck"); o.wait = !s.bigSites.truck;
    s.day += 9; morningMarket(); finished.length = 0; o.arrive = !!s.bigSites.truck;
    for (const id of ["kitchen", "tractor", "paddy", "well", "front", "feeder", "drone", "harvester", "homestay", "flowers"]) buyBig(id); s.big.etaen = { ready: 1, wear: 0 }; s.day += 9; morningMarket(); finished.length = 0;
    o.all = siteIds.every((id) => s.bigSites[id]);
    const seen = new Set(); o.clear = siteIds.every((id) => siteCells(id, ...s.bigSites[id]).every(([a, b]) => { const k = K(a, b), ok = !seen.has(k) && !yards.has(k) && !s.tiles[k] && !river(a, b) && !house(a, b) && owned(a, b); seen.add(k); return ok; }));
    o.blocks = siteIds.every((id) => siteCells(id, ...s.bigSites[id]).every(([a, b]) => !walkable(a, b) && fixed(a, b) && !tillable(a, b) && !free(a, b) && !wildLand(a, b)));
    // Every pen, the house side and each goal can still be reached.
    const open = new Set([K(s.x, s.y)]), q = [[s.x, s.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of dirs) if (!open.has(K(x + a, y + b)) && walkable(x + a, y + b)) { open.add(K(x + a, y + b)); q.push([x + a, y + b]); } }
    o.reach = siteIds.every((id) => siteDoor(id, ...s.bigSites[id]).some(([a, b]) => open.has(K(a, b)))) && penKinds.every((i) => dirs.some(([a, b]) => open.has(K(s.sites[i][0] + a, s.sites[i][1] + b))));
    o.list = (buildingList(), panel.textContent.includes("รถกระบะ") && panel.textContent.includes("ยุ้งฉาง")); panel.close(); save();
    travel(...s.bigSites.granary); o.walks = siteGoal === "granary" && !panel.open; return o;
  });
  for (const [k, name] of [["building", "a building takes its place when ordered"], ["wait", "a vehicle has no place before it arrives"], ["arrive", "it is parked when it arrives"], ["all", "every goal finds a place"], ["clear", "places overlap nothing"], ["blocks", "their tiles are taken"], ["reach", "nothing is walled in"], ["list", "the building list has them"], ["walks", "tapping one walks there"]]) t.check(name, r[k], r);
  t.check("every building picture and the icon sheet load", await until(() => ["build33", "build32", "build22", "front0", ...siteIds.filter((i) => i !== "paddy").map((i) => siteLook(i, false)), ...flowerPics, "rice"].every((n) => sitePic(n).naturalWidth) && sheets.extra.img.naturalWidth === 896 && extraOrder.length === 35));
  t.check("its page opens on arrival", await until(() => panel.open && !!panel.querySelector(".siteArt")));
  const u = await p.evaluate(() => {
    const o = {}, btn = (w) => [...panel.querySelectorAll("button")].find((b) => b.textContent.includes(w));
    btn("ตั้งราคาขาย").click(); const back = btn("กลับ"); o.label = !!back && !btn("หน้าจอคอม"); back.click(); o.back = !!panel.querySelector(".siteArt");
    // Moving.
    const m = s.money, old = s.bigSites.granary; btn("ย้าย").click(); o.plan = planning.big === "granary" && !panel.open; movePreview(); o.same = $("moveOK").disabled;
    let spot; for (let x = -10; x < 30 && !spot; x++) for (let y = -10; y < 30 && !spot; y++) if (!bigSiteError("granary", x, y)) spot = [x, y];
    planning.x = spot[0]; planning.y = spot[1]; movePreview(); $("moveOK").click();
    o.moved = !planning && K(...s.bigSites.granary) === K(...spot) && s.money === m - 100 && !siteCells("granary", ...spot).some((c) => !bigYards.has(K(...c)));
    o.pen = siteError(0, ...spot) !== "";
    beginSite("truck"); $("moveCancel").click(); o.cancel = !planning && !panel.open;
    for (const id of siteIds) { sitePage(id); if (/undefined|NaN/.test(panel.textContent)) o.bad = id; } panel.close(); o.pages = !o.bad;
    s.paddy = { id: 4, day: s.day - 12, care: [] }; draw(); s.big.kitchen.ready = s.day + 2; draw();
    // Computer page.
    delete s.big.front; delete s.bigSites.front; indexSites(); goalsApp(); o.cards = panel.querySelectorAll(".siteCard").length === bigGoals.length + 1 + fundGifts.length && panel.textContent.includes("เสร็จวันที่"); btn("สร้าง ฿45,000").click(); o.buy = !!s.big.front && panel.textContent.includes("ย้ายจุดได้"); s.big.kitchen.ready = 1; panel.close();
    commitSave(); return o;
  });
  for (const [k, name] of [["label", "pages opened outside do not lead to the shops"], ["back", "back returns to the building"], ["plan", "moving uses the planner"], ["same", "the same spot is refused"], ["moved", "moving costs 100 baht"], ["pen", "pens cannot be put on top"], ["cancel", "moving can be cancelled"], ["pages", "every goal has a page"], ["cards", "the goals page has a card for each"], ["buy", "ordering works from its card"]]) t.check(name, u[k], u);
  await p.reload(); await p.waitForTimeout(900);
  t.check("places survive a reload", await p.evaluate(() => siteIds.filter((id) => s.bigSites[id] && bigYards.has(K(...s.bigSites[id]))).length === siteIds.length));
  const full = await p.evaluate(() => { const land = s.land; s.bigSites = {}; indexSites(); s.land = {}; const left = settleSites().length; s.land = land; goalsApp(); const has = panel.textContent.includes("วางบนแผนที่"); panel.close(); return left === siteIds.length && has; });
  t.check("without room a goal still works and can be placed by hand", full);
  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => { const o = []; for (const id of siteIds) s.big[id] = { ready: 1, wear: 10, done: true }; settleSites(); const ok = (d) => d.scrollWidth <= d.clientWidth + 1;
      goalsApp(); o.push(ok(panel)); sitePage("truck"); o.push(ok(panel)); panel.close(); help.showModal(); o.push(helpTopics.every((_, i) => { helpPage(i); return ok(help) && help.querySelectorAll(".helpLine").length > 2; })); help.querySelector(".closeX").click(); o.push(!help.open); return o; });
    t.check("goals and help fit " + width + "×" + height, fit.every(Boolean), fit);
  }
};

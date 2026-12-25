// The builder page (design 9.10): jobs, materials, hiring, finished work, the old name in saves, and layout.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(async () => {
    const o = {}, all = (x) => [...panel.querySelectorAll(x)], wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const pick = (name) => all(".buildJob").find((b) => b.children[1].firstChild.textContent === name).click();
    const go = () => panel.querySelector(".buildCost button"), yes = () => buildAsk.querySelector(".primary").click();
    const tab = (i) => all(".buildTabs button")[i].click(), text = () => panel.querySelector(".buildLayout").textContent;
    s.inv.bag = []; s.inv.store = []; s.money = 100; s.job = null; s.big = { ...s.big }; for (const g of bigGoals) delete s.big[g.id];
    quote(5);
    o.look = !atComputer && go().textContent === "จ้างที่คอม"; panel.close(); await wait(30);
    builderShop();
    o.jobs = all(".buildJob").length === 8 && all(".buildTile").length === 2 && text().includes(houseNames[1]);
    o.short = go().disabled && text().includes("ขาด เงิน") && all(".buildMat .lack").length === 2;
    s.money = 3000; addItem("bag", "m0", 12); addItem("store", "m0", 10); addItem("bag", "m2", 10);
    builderShop(); go().click();
    o.ask = buildAsk.open && s.money === 3000 && !s.job; buildAsk.querySelector(".outline").click();
    o.cancel = !buildAsk.open && s.money === 3000 && !s.job;
    go().click(); const confirm = buildAsk.querySelector(".primary"); confirm.click(); confirm.click();
    o.hire = s.money === 500 && haveMat(0) === 2 && haveMat(2) === 0 && s.job.i === 5 && s.job.due === s.day + 3;
    s.money = 50000; pick("โรงเรือน"); go().click(); yes(); await wait(60);
    o.glass = s.glass.level === 1 && s.money === 48200 && buildDone.open; buildDone.close();
    pick("เล้าไก่"); o.oneJob = go().disabled && text().includes("ช่างกำลังต่อเติม");
    tab(1); pick(bigGoals[2].name); go().click(); yes();
    o.big = s.big.tractor.ready === s.day + 1 && s.money === 23200;
    tab(2); const money = s.money, jars = s.kits.jar; pick("ตุ่มน้ำในสวน"); go().click();
    o.kit = s.kits.jar === jars + 1 && s.money === money - jarPrice;
    addItem("bag", "m0", 5); addItem("bag", "m2", 5); s.levels[10] = 1; builderShop("", 2, "t10"); go().click();
    o.tool = s.levels[10] === 2 && text().includes("สูงสุด");
    tab(3); pick(stationTypes.crock.name); delete s.stations.crock; builderShop("", 3, "scrock"); go().click();
    o.station = s.stations.crock.lv === 1;
    tab(4); const land = Object.keys(s.land).length; go().click(); if (buildAsk.open) yes();
    o.land = Object.keys(s.land).length === land + 1;
    panel.close(); await wait(30);
    s.day = s.job.due - 1; sleepDay(); await wait(700);
    o.waits = s.buildLv[5] === 2 && (!panel.open || !buildDone.open);
    if (panel.open) panel.close(); await wait(900);
    const seen = []; for (let i = 0; i < 4 && buildDone.open; i++) { seen.push(buildDone.textContent); buildDone.close(); await wait(350); }
    o.done = seen.some((x) => x.includes(houseNames[1])) && seen.some((x) => x.includes("มาส่งแล้ว")) && seen.length === 2;
    s.buildLv.fill(3); s.glass.level = 3; for (const g of bigGoals) s.big[g.id] = { ready: 1, wear: 0, done: true }; s.levels[10] = s.levels[11] = 2; s.bagLevel = bagUpgrades.length;
    for (const k in stationTypes) s.stations[k] = { lv: 3, jobs: [] };
    o.clean = [0, 1, 2, 3, 4].every((n) => builderJobs(n).every((j) => { builderShop("", n, j.key); return !/undefined|NaN/.test(panel.textContent); }));
    panel.close();
    s.rel["ช่างชิด"] = 7; delete s.rel["ช่างภูผา"]; commitSave();
    return { ...o, seen };
  });
  for (const [key, name] of Object.entries({ look: "away from the computer it only shows prices", jobs: "lists buildings and compares house levels", short: "says what is missing", ask: "asks before spending", cancel: "cancel spends nothing", hire: "hiring pays once from bag and store", glass: "greenhouse is ready at once", oneJob: "one building job at a time", big: "orders big goals", kit: "buys supplies", tool: "upgrades tools", station: "buys processing stations", land: "expands land", waits: "finished window waits for the summary", done: "shows each finished job once", clean: "no broken text at the top levels" }))
    t.check(name, r[key], r);
  await p.reload(); await p.waitForTimeout(800);
  t.check("old builder name moves to the new one", await p.evaluate(() => s.rel["ช่างภูผา"] === 7 && !("ช่างชิด" in s.rel)));

  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const bad = await p.evaluate(() => { s.money = 200000; const bad = []; for (let n = 0; n < 5; n++) for (const j of builderJobs(n)) { builderShop("", n, j.key); if (panel.scrollWidth > panel.clientWidth || [...panel.querySelectorAll(".buildView button")].some((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)) bad.push(j.key); } return bad; });
    t.check("fits " + width + "×" + height, !bad.length, bad);
  }
};

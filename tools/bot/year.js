// Year bot: sensible players through a whole year. They keep some cash, mix their crops, and buy the big goals as money allows.
// Usage (game served): BAANNA_URL=http://127.0.0.1:8010/ node tools/bot/year.js [days=360] [out.json]
// TALES=none (default) | paced (friends' stories end one by one from day 60, a new one every 7 days) | now (all from the first day). The game draws its luck from the date, so a run always gives the same numbers.
// "paced" and "now" cover the stories of farstories*.js only; add +all for the notebook chapters too.
// casual: 30 plots, raw crops; keen: 60 plots, raw; maker: 60 plots, processes and packs OTOP.
// Village income is added as measured by village.js ("some": about 300 a day at first, 430 later). Materials are taken as gathered.
const { chromium } = require("playwright");
const fs = require("fs");
const days = +(process.argv[2] || 360), out = process.argv[3];
const tales = process.env.TALES || "none";
const players = { casual: { plots: 30 }, keen: { plots: 60 }, maker: { plots: 60, make: true } };
(async () => {
  const b = await chromium.launch(), report = {};
  await Promise.all(Object.entries(players).map(async ([name, how]) => {
    const ctx = await b.newContext({ viewport: { width: 900, height: 600 } }), errors = [];
    await ctx.addInitScript(() => { sessionStorage.baanNaInGame = 1; });
    const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message)); p.on("dialog", (d) => d.accept());
    await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1500);
    report[name] = await p.evaluate(async ([days, how, tales]) => {
      draw = () => {}; morningSummary = () => {}; s.tut = null; prefs.auto = false; s.bagLevel = 2; s.inv.bagSize = 200;
      let seedN = 11; Math.random = () => ((seedN = (seedN * 16807) % 2147483647) - 1) / 2147483646;
      const quiet = () => { if (panel.open) panel.close(); if (room >= 0) leave(); };
      const plan = []; for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) if (!fixed(x, y) && !yards.has(K(x, y)) && !s.tiles[K(x, y)] && !house(x, y) && Math.abs(x - 8) + Math.abs(y - 8) > 1) plan.push([x, y]);
      plan.sort((a, b) => Math.hypot(a[0] - 9, a[1] - 10) - Math.hypot(b[0] - 9, b[1] - 10));
      const act = (x, y, t) => { s.x = x; s.y = y + 1; if (!walkable(s.x, s.y)) { s.x = x + 1; s.y = y; } tool = t; walking = 0; sip = null; const e = s.energy; perform(x, y); return e - s.energy; };
      const daily = [], bought = {}, sales = { raw: 0, made: 0, village: 0 }; let plots = 0; const late = { guests: 0, flowers: 0, visits: 0 };
      const recipeFor = (i) => how.make && processRecipes.find((r) => r.inputs[0][0] === "c" + i && s.stations[r.at]);
      for (let d = 0; d < days; d++) {
        const before = { ...sales }, told = tales.includes("all") ? [...mainStory.map((c) => c.id), ...Object.keys(farStories)] : Object.keys(farStories);
        if (!tales.startsWith("none")) told.forEach((k, i) => { if (!storyDone(k) && (tales.startsWith("now") || d >= 60 + i * (tales.includes("all") ? 5 : 7))) s.story.done[k] = s.day; });
        for (let k = 0; k < 2; k++) if (canCook(meals[0]) && s.full < 100) eat(meals[0]);
        quiet();
        if (how.make) {
          if (!s.brand && s.money > 4000) { s.money -= brandFee; s.brand = "บอต"; }
          for (const type of ["tray", "crock", "mill", "mortar", "pack"]) {
            const st = s.stations[type], c = st ? st.lv < 3 && upgradeCost(type, st.lv) : stationTypes[type].cost;
            if (c && s.money > c.money + 2000) { s.money -= c.money; if (st) st.lv++; else s.stations[type] = { lv: 1, jobs: [] }; }
          }
          for (const [type, st] of Object.entries(s.stations)) for (let i = st.jobs.length - 1; i >= 0; i--) if (st.jobs[i].done <= s.day) collectJob(type, i);
          for (const r of processRecipes) { const st = s.stations[r.at]; for (let n = 0; st && n < 8 && hasInputs(r) && (r.days ? st.jobs.length < stationSlots[st.lv] : s.energy > 30); n++) startRecipe(r.at, r); }
          if (s.stations.pack && s.brand) processedGoods.forEach((_, i) => { for (const g of ["S", "A", "B"]) while (countItem("bag", "p" + i, g) && s.stations.pack.jobs.length < stationSlots[s.stations.pack.lv]) packGoods(i, g, Math.min(packBatch, countItem("bag", "p" + i, g))); });
          quiet();
          // Boxes go to market, and goods that found no room in the cabinet after a few days' worth.
          processedGoods.forEach((_, i) => { for (const [id, keep] of [["o" + i, 0], ["p" + i, 40]]) for (const g of grades) { const n = Math.max(0, countItem("bag", id, g) - (g === "C" ? 0 : keep)); if (n) { const v = goodsPrice(id, g) * n; removeItem("bag", id, n, g); s.money += v; sales.made += v; } } });
        }
        crops.forEach((_, i) => { const r = recipeFor(i), need = r ? r.inputs[0][1] * stationSlots[s.stations[r.at].lv] : 0; if (countItem("bag", "c" + i) > need) { const m = s.money; if (r) { const extra = countItem("bag", "c" + i) - need; for (const g of grades) { let n = Math.min(extra, countItem("bag", "c" + i, g)); if (n) { sellCropFrom("bag", i, g, n); break; } } } else sellCrop(i); sales.raw += s.money - m; } });
        const v = Math.round((d < 5 ? 0 : d < 60 ? 300 : 430) * (storyDone("fathersorange") ? 1.02 : 1)); /* orders are under half of it */ s.money += v; sales.village += v; // the village
        // Big goals, cheapest first, with a cushion left over.
        for (const goal of [...bigGoals].sort((a, b) => a.cost.money - b.cost.money)) if (!s.big[goal.id] && s.money > goal.cost.money * 1.15 + 1000) { s.money -= goal.cost.money; s.big[goal.id] = { ready: s.day, wear: 0, done: true }; bought[goal.id] = s.day; break; }
        // The late goals (dreams.js): guests are fed from the farm at what the food would have fetched, flowers are tended, gifts come last.
        if (hasBig("homestay") && stayHere()) { talkGuest(); for (const a of s.stay.g.asks) if (!a[2]) { const net = stayPay(a) - Math.round(stayWorth(a[0]) * a[1]); a[2] = 1; s.money += net; late.guests += net; } }
        if (hasBig("flowers") && flowerFresh() < 2 && s.energy >= flowerEnergy) tendFlowers();
        if (bigGoals.every((q) => s.big[q.id]) && fundLeft().length && !s.fund.on && s.money > fundLeft()[0].cost + 3000) { bought["fund " + fundLeft()[0].id] = s.day; giveFund(fundLeft()[0].id); }
        const mine = () => plan.slice(0, plots);
        for (const [x, y] of mine()) {
          const t = s.tiles[K(x, y)]; if (s.energy < 1) break;
          if (t?.kind === "plant" && t.wilted) act(x, y, 8); else if (t?.kind === "plant" && t.age >= harvestDays(t)) act(x, y, 3); else if (t?.kind === "plant" && !t.wet && !rain()) act(x, y, 2);
        }
        const grown = {}; for (const [x, y] of mine()) { const t = s.tiles[K(x, y)]; if (t?.kind === "plant") grown[t.id] = (grown[t.id] || 0) + 1; }
        for (const [x, y] of mine()) {
          if (s.tiles[K(x, y)]?.kind !== "soil" || s.energy < 2) continue;
          // Baht per plot and day; a crop never fills more than a sixth of the field, and seed money keeps a reserve.
          const worth = (i) => { const [, cost, , first, , again] = crops[i], r = recipeFor(i), price = Math.max(marketPrice(i), r ? productPrice(r.out) * otopPremium * r.n / r.inputs.reduce((a, q) => a + q[1], 0) : 0); return again ? (price * Math.floor((30 - first) / again + 1) - cost) / 30 : (price - cost) / first; };
          const best = crops.map((_, i) => i).filter((i) => inSeason(i) && crops[i][1] <= s.money * (d < 20 ? 0.12 : 0.05) && (grown[i] || 0) < Math.max(5, how.plots / 6) && (d > 12 || crops[i][3] <= 7)).sort((a, b) => worth(b) - worth(a))[0];
          if (best === undefined) break;
          if (!bag.seeds[best]) { s.money -= seedCost(best); bag.seeds[best]++; }
          grown[best] = (grown[best] || 0) + 1; seed = best; act(x, y, 1); if (!rain()) act(x, y, 2);
        }
        const goal = Math.min(how.plots, plots + 5, plan.length);
        while (s.energy > 15 && plots < goal) {
          const [x, y] = plan[plots], node = resourceAt(x, y), t = weed(x, y) ? 8 : node >= 0 ? resources[node]?.[2] : !s.tiles[K(x, y)] ? 9 : 0;
          if (t) { if (!act(x, y, t)) plan.splice(plots, 1); continue; }
          if (s.tiles[K(x, y)]?.kind === "soil") plots++; else plan.splice(plots, 1);
        }
        daily.push([s.day, s.money, sales.raw - before.raw, sales.made - before.made, s.energy, plots]);
        quiet(); { const n = s.stay.n, b = s.big.flowers; sleepDay(); if (s.stay.n > n) { late.guests += s.stay.log[0][2]; late.visits++; } if (b?.seen?.[0] === s.day) late.flowers += b.seen[1] * flowerTicket; } if (d % 10 === 0) await new Promise((f) => setTimeout(f));
      }
      const month = []; for (let i = 0; i < daily.length; i += 30) { const q = daily.slice(i, i + 30); month.push({ raw: Math.round(q.reduce((a, x) => a + x[2], 0) / q.length), made: Math.round(q.reduce((a, x) => a + x[3], 0) / q.length), left: q.at(-1)[1] }); }
      return { perDay: Object.fromEntries(Object.entries(sales).map(([k, v]) => [k, Math.round(v / days)])), month, bought, late, stars: stayStars(), start: daily.slice(0, 30).map((x) => x[1]), lowest: Math.min(...daily.slice(1).map((x) => x[1])), energyLeft: Math.round(daily.reduce((a, x) => a + x[4], 0) / days) };
    }, [days, how, tales]);
    if (errors.length) report[name].errors = errors.slice(0, 3); await ctx.close();
  }));
  for (const k of Object.keys(players)) console.log(k, JSON.stringify(report[k]));
  if (out) fs.writeFileSync(out, JSON.stringify(report)); await b.close();
})();

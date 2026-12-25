// Goals bot: what the second set of big goals earns, and what illness and female-only produce cost.
// Usage (game served at http://127.0.0.1:8000/): node tools/bot/goals.js [out.json]
// The solar well is measured with the farm bot instead: BAANNA_WELL=1 node tools/bot/baseline.js 120
const { chromium } = require("playwright");
const fs = require("fs");
const runs = {
  // A year of rice. care: visits kept out of 3; well: may plant all year; tractor: ploughs with it.
  "paddy rainy": { kind: "paddy", care: 3 }, "paddy rainy, no care": { kind: "paddy", care: 0 },
  "paddy well": { kind: "paddy", care: 3, well: true }, "paddy well+tractor": { kind: "paddy", care: 3, well: true, tractor: true },
  // The same harvest sold on the shelf and to the market. n: pieces brought a day.
  "front 14 a day": { kind: "front", n: 14 }, "front 30 a day": { kind: "front", n: 30 }, "front dear goods": { kind: "front", n: 14, dear: true },
  // Three hens and two cows from day 100. feed: chance of being fed; cure: treats illness; ill: false switches illness off.
  "animals good": { kind: "animals", feed: 1, cure: true, pat: true }, "animals good, no illness": { kind: "animals", feed: 1, cure: true, pat: true, ill: false },
  "animals vitamins": { kind: "animals", feed: 1, cure: true, pat: true, vitamin: true }, "animals never treated": { kind: "animals", feed: 1, pat: true },
  "animals careless": { kind: "animals", feed: 0.7 }, "animals house call": { kind: "animals", feed: 1, pat: true, call: true },
};
(async () => {
  const b = await chromium.launch(), report = {}, list = Object.entries(runs);
  const run = async ([name, how]) => {
    const ctx = await b.newContext({ viewport: { width: 900, height: 600 } }), errors = [];
    await ctx.addInitScript(() => { sessionStorage.baanNaInGame = 1; });
    const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1200);
    report[name] = await p.evaluate(async (how) => {
      draw = () => {}; morningSummary = () => {}; s.tut = null; s.events = []; prefs.auto = false;
      let seed = 7; Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; // the same luck for every run
      const own = (id) => { s.big[id] = { ready: 1, wear: 0, done: true }; };
      const wake = async () => { if (panel.open) panel.close(); s.t = 600; sleepDay(); s.energy = 150; s.t = 60; s.full = 90; s.events = []; if (s.day % 20 === 0) await new Promise((f) => setTimeout(f)); };
      s.money = 1e6; s.inv.storeSize = 300; s.inv.bagSize = 200;
      if (how.kind === "paddy") {
        own("paddy"); if (how.well) own("well"); if (how.tractor) { own("tractor"); s.big.fuel = 1e4; }
        let crops_ = 0, sold = 0, seedCostAll = 0, energy = 0, fuel = 0; const got = {}; const spent = (fn) => { const e = s.energy, f = s.big.fuel; const m = fn(); energy += e - s.energy; fuel += f - s.big.fuel; return m; };
        s.big.fuel ??= 0;
        for (let d = 0; d < 365; d++) {
          if (!s.paddy) { const id = priceToday(4) >= priceToday(13) ? 4 : 13, m = s.money; spent(() => plantPaddy(id)); seedCostAll += m - s.money; }
          else if (paddyTask() >= 0 && s.paddy.care.length < how.care) spent(tendPaddy);
          else if (paddyAge() >= paddyDays) { spent(reapPaddy); crops_++; }
          // Sells eight units a day so the price can recover.
          for (const id of ["c4", "c13"]) for (const g of grades) { const n = Math.min(8, countItem("store", id, g)); if (n) { sold += sellCropFrom("store", +id.slice(1), g, n); got[g] = (got[g] || 0) + n; break; } }
          await wake();
        }
        const net = sold - seedCostAll - fuel * fuelPrice;
        return { harvests: crops_, units: got, sold, seeds: seedCostAll, fuel, netPerDay: Math.round(net / 365), energyPerDay: +(energy / 365).toFixed(1), bahtPerEnergy: +(net / energy).toFixed(1), payback: Math.round(35000 / (net / 365)) };
      }
      if (how.kind === "front") {
        // Whole harvest to the market, against shelf first and the rest to the market.
        const basket = (d) => { const pool = how.dear ? [6, 7, 8, 9] : [0, 2, 3, 5, 11, 12, 20, 24, 28, 31, 34]; return Array.from({ length: how.n }, (_, k) => pool[(d * 3 + k * 5) % pool.length]); };
        const live = async (shelf) => {
          s.day = 100; s.supply = {}; s.shelf = {}; s.inv.bag = []; s.inv.store = []; let total = 0, onShelf = 0; if (shelf) own("front"); else delete s.big.front;
          for (let d = 0; d < 120; d++) {
            for (const i of basket(d)) addItem("bag", "c" + i, 1, "B");
            if (shelf) for (const u of [...slotsOf("bag")].sort((a, b) => shelfPrice(b.id + "|B") - shelfPrice(a.id + "|B"))) shelfPut(u.id + "|B", u.n);
            for (const u of [...slotsOf("bag")]) total += sellCropFrom("bag", +u.id.slice(1), "B", u.n);
            const m = s.money; await wake(); if (shelf) { total += s.money - m; onShelf += s.money - m; }
          }
          return [total, onShelf];
        };
        const [market] = await live(false), [mixed, onShelf] = await live(true), gain = (mixed - market) / 120;
        return { marketPerDay: Math.round(market / 120), withShopPerDay: Math.round(mixed / 120), shelfPerDay: Math.round(onShelf / 120), gainPerDay: Math.round(gain), payback: Math.round(45000 / gain) };
      }
      // Animals. fed/pat set as the pen's own actions do; produce at its grade's price.
      if (how.ill === false) healthNight = () => {};
      s.day = 100; s.buildLv[0] = 1; s.buildLv[2] = 1; s.pets = s.pets.map(() => null); s.big.kitchen = null; delete s.big.kitchen;
      const herd = [];
      for (const [i, n] of [[0, 3], [2, 2]]) for (let k = 0; k < n; k++) { atComputer = true; buyAnimal(i, "f"); const q = residents(i).at(-1); q.sex = "f"; q.days = i ? 20 : 8; q.love = 50; herd.push([q, i]); }
      let feed = 0, med = 0, made = 0, units = 0, illDays = 0, cases = 0, animalDays = 0, lost = 0; const was = new Set(), days = 90;
      for (let d = 0; d < days; d++) {
        for (const [q, i] of herd) {
          q.days = Math.min(q.days, i ? 60 : 40); animalDays++; q.preg = null;
          if (q.sick) { illDays++; if (!was.has(q)) { cases++; was.add(q); } } else was.delete(q);
          if (Math.random() < how.feed) { q.fed = s.day; q.love = Math.min(100, q.love + 5); feed += fees[i === 2 ? 1 : 0]; }
          if (how.pat) { q.pat = s.day; q.love = Math.min(100, q.love + 2); }
          const worth = unitPrice(i ? 75 : 30, productGrade(q.love));
          if (q.fed === s.day) { if (q.sick) lost += worth; else { made += worth; units++; } }
          if (q.sick && !q.sick.cure) {
            if (how.call) { med += houseCall; delete q.sick; } else if (how.cure) { const id = illnesses[q.sick.k].med; med += medicineOf(id).price; addItem("bag", id, 1); giveMedicine(q); }
          }
          if (how.vitamin && !(q.vitamin >= s.day)) { med += medicineOf("v3").price; addItem("bag", "v3", 1); giveVitamin(q); }
        }
        await wake();
      }
      return { producePerDay: Math.round(made / days), feedPerDay: Math.round(feed / days), medicinePerDay: +(med / days).toFixed(1), netPerDay: Math.round((made - feed - med) / days), casesPerMonth: +((cases * 30) / days).toFixed(1), illShare: Math.round((100 * illDays) / animalDays) + "%", love: Math.round(herd.reduce((a, [q]) => a + q.love, 0) / herd.length) };
    }, how);
    if (errors.length) report[name].errors = errors.slice(0, 3);
    await ctx.close();
  };
  await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < list.length; i += 3) await run(list[i]); }));
  for (const [k] of list) console.log(k.padEnd(26), JSON.stringify(report[k]));
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(report, null, 1));
  await b.close();
})();

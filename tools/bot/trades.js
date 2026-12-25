// Trades bot: what the four trades earn and cost, next to the farm bot (baseline.js).
// It takes lessons, daily jobs, crafts and the lunch-box stall through the real functions.
// Usage (game served at http://127.0.0.1:8000/): node tools/bot/trades.js [days=120] [out.json]
// Players: "each trade alone" and "all four", every day; "some" does one trade every other day without paid lessons after the first.
// At most two paid jobs a day over all trades, so "all" takes them in the order mech, cook, wood, vet.
// Energy for trades is refilled daily, and what was used is reported, so it can be weighed against the farm's.
const { chromium } = require("playwright");
const fs = require("fs");
const days = +(process.argv[2] || 120), out = process.argv[3];
const players = { mech: { ids: ["mech"] }, cook: { ids: ["cook"] }, wood: { ids: ["wood"] }, vet: { ids: ["vet"] }, all: { ids: ["mech", "cook", "wood", "vet"] }, some: { ids: ["mech"], every: 2, lessons: false } };
(async () => {
  const b = await chromium.launch(), report = {}, list = Object.entries(players);
  const run = async ([name, how]) => {
    const ctx = await b.newContext({ viewport: { width: 900, height: 600 } }), errors = [];
    await ctx.addInitScript(() => { sessionStorage.baanNaInGame = 1; localStorage.baanNaRide = "0"; });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message)); p.on("dialog", (d) => d.accept());
    await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1500);
    report[name] = await p.evaluate(async ([days, how]) => {
      draw = () => {}; morningSummary = () => {};
      const rnd = talkRandom("trades bot"), reach = {}, month = [], byLevel = {};
      let lessons = 0, earned = 0, spentEnergy = 0, spentTime = 0;
      s.bagLevel = 2; s.big.kitchen = { ready: 1, wear: 0, done: true };
      // Two stars most of the time.
      const play = () => { while (tradeRun) tradeTap(tradeRun.zone + [0, 0.03, 0.08, 0.1, 0.2][Math.floor(rnd() * 5)]); };
      // Runs fn and books money, minutes and energy; materials are counted at shop price by the caller.
      const act = (id, fn, extra = 0) => {
        const m = s.money, e = s.energy, t = s.t, lv = tradeLevel(id); fn(); play(); levelUps.length = 0;
        const got = s.money - m + extra, row = (byLevel[id] ??= {})[lv] ??= { baht: 0, energy: 0, minutes: 0, days: 0 };
        row.baht += got; row.energy += e - s.energy; row.minutes += s.t - t; earned += got; spentEnergy += e - s.energy; spentTime += s.t - t;
      };
      const teach = atTrade, where = placeOf; let near = "";
      atTrade = (id) => near === id; placeOf = (who) => (near && trades[near].teacher === who ? trades[near].place : where(who));
      for (let d = 0; d < days; d++) {
        s.t = 60; s.full = 90; s.money = 1e6; s.inv.bag = []; s.inv.store = [];
        if (d % (how.every || 1) === 0) for (const id of how.ids) {
          near = id; s.t = 60; s.energy = 100;
          const fee = lessonFee(id);
          if (!lessonBlock(id) && (how.lessons !== false || !s.trade[id])) { const e = s.energy, t = s.t; takeLesson(id); play(); lessons += fee; spentEnergy += e - s.energy; spentTime += s.t - t; }
          levelUps.length = 0;
          byLevel[id] ??= {}; (byLevel[id][tradeLevel(id)] ??= { baht: 0, energy: 0, minutes: 0, days: 0 }).days++;
          if (id === "wood") addItem("bag", "m0", 40);
          if (id === "cook" && !jobBlock(id)) { const m = tradeJob("cook").meal; for (const [x, n] of m.inputs) addItem("bag", x, n); act(id, () => startTradeJob("cook", m), -mealWorth(m)); }
          else if (!jobBlock(id)) act(id, () => startTradeJob(id), id === "wood" ? -jobWood * floorPrices.m0 : 0);
          near = "";
          if (id === "wood") for (let i = 0; i < 4; i++) { atComputer = true; if (tradeLevel("wood") >= 3 && !craftBlock()) act(id, () => craftWoodItem(), -craftWood * floorPrices.m0); }
          if (id === "vet" && tradeLevel("vet") >= 2) act(id, () => checkAnimals());
          if (id === "cook") {
            // Three ordinary dishes of its own a day, and boxes for the stall.
            for (let i = 0; i < 3; i++) cookedOne(meals[1]);
            const room = stallRoom();
            if (room > 0) { s.inv.bag = []; addItem("bag", "k4", room); stallPut("k4", room); act(id, () => { s.money += room * stallLabour; }); }
          }
          levelUps.length = 0;
        }
        for (const id of how.ids) for (let l = 1; l <= 5; l++) if (tradeLevel(id) >= l) (reach[id] ??= {})[l] ??= d + 1;
        if (panel.open) panel.close();
        s.trade.stall = {}; await new Promise((f) => setTimeout(f)); s.day++;
        if ((d + 1) % 30 === 0) month.push(Math.round(earned));
      }
      const show = Object.fromEntries(Object.entries(byLevel).map(([id, o]) => [id, Object.fromEntries(Object.entries(o).map(([l, r]) => [l, { bahtPerDay: Math.round(r.baht / Math.max(1, r.days)), perEnergy: +(r.baht / Math.max(1, r.energy)).toFixed(1), perHour: Math.round((r.baht / Math.max(1, r.minutes)) * 60) }]))]));
      return { bahtPerDay: month.map((v, i) => Math.round((v - (month[i - 1] || 0)) / 30)), lessonsPaid: lessons, energyPerDay: Math.round(spentEnergy / days), minutesPerDay: Math.round(spentTime / days), reach, byLevel: show };
    }, [days, how]);
    report[name].errors = errors.slice(0, 3);
    await ctx.close();
  };
  await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < list.length; i += 3) await run(list[i]); }));
  for (const [k] of list) console.log(k, JSON.stringify(report[k]));
  if (out) fs.writeFileSync(out, JSON.stringify(report, null, 1));
  await b.close();
})();

// What the spraying drone and the harvester are worth a day, from the game's own care, grade and price rules.
// Usage (game served): BAANNA_URL=http://127.0.0.1:8010/ node tools/bot/machines.js
// plots: field size, all planted with crops of the season; energy is worth what it earns elsewhere on the farm.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(), c = await b.newContext(); await c.addInitScript(() => { sessionStorage.baanNaInGame = 1; });
  const p = await c.newPage(); await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    draw = () => {}; s.events = []; s.skills = {}; const out = [], now = s.day;
    // One plant from seed to harvest; returns its price at the grade reached.
    const grow = (id, hand, f) => {
      s.day = now; const q = { kind: "plant", id, age: 0, ...startCare(3) }; if (f) q.care = Math.min(100, q.care + fertBonus(f, id));
      let days = 0; while (q.age < harvestDays(q) && days < 60) { q.wet = true; q.hand = hand; q.auto = !hand; nightCare(q, false); q.age++; days++; s.day++; }
      const g = cropGrade(q); s.day = now; return [unitPrice(crops[id][2], g), Math.max(1, days)];
    };
    const list = crops.map((_, i) => i).filter((i) => harvestDays({ id: i }) <= 14);
    for (const hand of [true, false]) {
      let gain = 0, turn = 0;
      for (const i of list) { const [plain, d] = grow(i, hand), best = Math.max(0, ...fertilizers.filter((f) => f.price).map((f) => grow(i, hand, f)[0] - plain - f.price)); gain += best / list.length; turn += d / list.length; }
      for (const plots of [40, 80, 140]) for (const energy of [6, 15]) {
        const ripe = plots / turn, doses = Math.min(dronePlots, ripe);
        const size = typeof reapSize === "number" ? reapSize : 3, runs = ripe / (size * size * 0.8); // a fifth of each square is empty or unripe
        const reap = ripe * energy - runs * (2 * energy + tractorFuel * fuelPrice + repairCost.harvester * wearPerUse.harvester / 100);
        out.push({ watering: hand ? "hand" : "canal", plots, energyWorth: energy, days: +turn.toFixed(1), gainPerDose: +gain.toFixed(1), drone: Math.round(doses * (gain + energy)), harvester: Math.round(reap) });
      }
    }
    const price = (id) => bigGoals.find((x) => x.id === id).cost.money;
    for (const o of out) { o.dronePays = Math.round(price("drone") / o.drone); o.harvesterPays = o.harvester > 0 ? Math.round(price("harvester") / o.harvester) : "never"; }
    return out;
  });
  console.table(r); await b.close();
})();

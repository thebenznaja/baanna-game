// What a day of energy brings in the cave, by the floor it starts from, and what a day of insects and fish is worth.
// Usage (game served): BAANNA_URL=http://127.0.0.1:8010/ node tools/bot/caves.js
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(), c = await b.newContext(); await c.addInitScript(() => { sessionStorage.baanNaInGame = 1; });
  const p = await c.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1500);
  console.table(await p.evaluate(() => {
    draw = () => {}; s.events = []; const out = [], runs = 60, value = (id, g) => unitPrice(itemBase(id), g);
    for (const skill of [1, 5]) for (const from of [0, 5, 10, 15]) for (const way of ["every rock", "ore first, then down"]) {
      let baht = 0, spent = 0, floor = 0, ore = 0; s.skills[11] = skill > 1 ? 300 : 0;
      for (let r = 0; r < runs; r++) {
        s.day = 100 + r; s.cave.trips = r; let e = 100 + (from ? 20 : 0), n = from + 1; // a drink at the rest floor
        for (; n <= pitLast && e >= 3; n++) {
          pit = makePit(n); if (pit.rest) continue;
          const rocks = [...pit.things.values()].filter((q) => q.kind === "rock"), list = way[0] === "o" ? [...rocks.filter((q) => q.ore), ...rocks.filter((q) => !q.ore)] : rocks; let broke = 0;
          const need = Math.max(pit.find, way[0] === "o" ? rocks.filter((q) => q.ore).length : rocks.length);
          for (const t of list) { if (broke >= need || e < 3 * t.hits) break; e -= 3 * t.hits; spent += 3 * t.hits; broke++; const l = pitLoot(t); if (l) { baht += value(l[0], l[2]) * l[1]; if (l[0][0] === "r") ore++; } }
          e -= Math.floor(n / 6) * 2; if (e < 3) break; // bats and stones, now and then
        }
        floor += n; pit = null;
      }
      out.push({ skill, from: from + 1, way, bahtPerDay: Math.round(baht / runs), bahtPerEnergy: +(baht / spent).toFixed(1), reaches: Math.round(floor / runs), finds: +(ore / runs).toFixed(1) });
    }
    s.skills[11] = 0; const mean = (list, n) => { let t = 0; for (const f of list) t += f.price / list.length; return Math.round(t * n * 1.12); };
    out.push({ way: "insects, all " + bugsADay() + " a day", bahtPerDay: mean(bugKinds, bugsADay()) }, { way: "fish, 2 a day", bahtPerDay: mean(fishKinds.filter((f) => f.rare < 4), 2) });
    return out;
  }));
  await b.close();
})();

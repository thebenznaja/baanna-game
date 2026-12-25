// Village bot: measures what a day in the village is worth, next to the farm bot (baseline.js).
// It plays through the real talk pages, errands and place jobs, and values every item at today's shop price.
// Usage (game served at http://127.0.0.1:8000/): node tools/bot/village.js [days=120] [out.json]
// Two players: "all" tours the whole village every day and knows people well (80% right answers);
// "some" goes every other day, stays for the afternoon and answers right half of the time.
const { chromium } = require("playwright");
const fs = require("fs");
const days = +(process.argv[2] || 120), out = process.argv[3];
const players = { all: { every: 1, hours: [8, 12.5, 16.5, 18.5], right: 0.8, gifts: true }, some: { every: 2, hours: [14, 17], right: 0.5, gifts: false } };
(async () => {
  const b = await chromium.launch(), report = {};
  await Promise.all(Object.entries(players).map(async ([name, how]) => {
    const ctx = await b.newContext({ viewport: { width: 900, height: 600 } }), errors = [];
    await ctx.addInitScript(() => { sessionStorage.baanNaInGame = 1; localStorage.baanNaRide = "0"; });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message)); p.on("dialog", (d) => d.accept());
    await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1500);
    report[name] = await p.evaluate(async ([days, how]) => {
      draw = () => {}; s.bagLevel = 2;
      const rnd = talkRandom("village bot"), worth = {}, energy = { spent: 0, got: 0 }, xp = { n: 0 }, reach = {}, count = {}, month = [];
      const value = (id, g) => (buyerOf(id) ? buyerOf(id).unit(g) : itemBase(id));
      let tag = "other";
      const give = addItem; addItem = function (where, id, n, g = "C") { const got = give(where, id, n, g); if (tag !== "none") { worth[tag] = (worth[tag] || 0) + value(id, g) * got; count[tag] = (count[tag] || 0) + got; } return got; };
      const learn = addXp; addXp = function (t, n = 1) { xp.n += n; return learn(t, n); };
      const pay = finishQuest; finishQuest = function (q) { worth.errands = (worth.errands || 0) + q.pay; count.errands = (count.errands || 0) + 1; return pay(q); };
      const stock = (id, n) => { const was = tag; tag = "none"; if (countItem("bag", id) < n) addItem("bag", id, n, "C"); tag = was; };
      const answers = (who) => { // text -> effect, for every talk this person can start
        const m = new Map(); for (const t of [...villagers[who].talks, ...Object.values(seasonTalks[who] || {}).flat(1)]) if (Array.isArray(t)) for (const a of t.slice(1)) if (Array.isArray(a)) m.set(a[0], a[1]); return m; };
      const btns = () => [...panel.querySelectorAll(".talkButtons button")];
      const talk = (who) => {
        const book = answers(who);
        for (const q of s.quests.list) if (q.k === "bring" && q.who === who) { stock(q.item, q.n); worth.errands = (worth.errands || 0) - value(q.item, "C") * q.n; }
        tag = "presents"; openTalk(who);
        for (let i = 0; i < 40 && panel.open; i++) {
          const list = btns(), bye = list.find((x) => x.textContent.includes("ลาก่อน"));
          if (bye) {
            const errand = list.find((x) => !x.disabled && (/^ส่ง/.test(x.textContent) || x.textContent.startsWith("รับของไปฝาก"))), gift = list.find((x) => !x.disabled && x.textContent.includes("ให้ของ"));
            if (errand) { errand.click(); continue; }
            if (gift && how.gifts && giftsThisWeek(who) < 2) { const id = villagers[who].like[0]; stock(id, 1); worth.gifts = (worth.gifts || 0) - value(id, "C"); giveGift(who, id); }
            endTalk(); break;
          }
          if (list.length >= 3) {
            const good = rnd() < how.right, effect = (x) => { for (const [text, e] of book) if (x.textContent.includes(text)) return e; return 1; };
            const order = list.slice().sort((x, y) => effect(y) - effect(x)); (good ? order[0] : order[1 + Math.floor(rnd() * 2)]).click();
          } else if (list.length) list[0].click(); else break;
        }
        if (panel.open) endTalk();
      };
      const job = (place, name) => { if (spotBlock(place)) return false; tag = name; const e = s.energy, had = s.energy; doSpot(place); if (s.energy < had) energy.spent += e - s.energy; else energy.got += s.energy - e; return true; };
      for (let d = 0; d < days; d++) {
        s.full = 90; s.money = Math.max(s.money, 1000); s.inv.bag = []; s.energy = 90; refreshQuests();
        if (s.day % how.every === 0) {
          for (const h of how.hours) {
            s.t = Math.max(s.t, (h - 6) * 60); if (!town) enterVillage(); if (!town) break; placeFolk();
            for (const who of villagerNames) if (folk[who] && !talkedToday(who)) talk(who);
            for (const q of [...s.quests.list]) if (folk[questWho(q)] && q.k === "letter") talk(questWho(q));
            for (const place of Object.keys(helpJobs)) if (job(place, "help")) break;
          }
          s.energy = 60; job("cave", "forage"); s.energy = 60; job("park", "rest"); tag = "fishing";
          for (let i = 0; i < 2; i++) { s.energy = 60; if (spotBlock("beach")) break; energy.spent += 4; goFishing(); const z = fishRun.zone; pullFish(z + [0.01, 0.04, 0.07, 0.1, 0.2][Math.floor(rnd() * 5)]); panel.close(); }
          if (!spotBlock("library")) { spotSpend("library"); addXp(9, 8); }
        }
        for (const who of villagerNames) for (const h of [2, 6, 9, 10]) if (npcHearts(who) >= h) (reach[h] ??= {})[who] ??= d + 1;
        tag = "none"; if (panel.open) panel.close(); if (town) leaveVillage(true); if (room >= 0) leave();
        await new Promise((f) => setTimeout(f)); sleepDay(); if (panel.open) panel.close(); if (room >= 0) leave();
        if ((d + 1) % 30 === 0) month.push(Math.round(Object.values(worth).reduce((a, b) => a + b, 0)));
      }
      const per = Object.fromEntries(Object.entries(worth).map(([k, v]) => [k, Math.round(v / days)])), mid = (o = {}) => { const v = Object.values(o).sort((a, b) => a - b); return v.length ? [v[0], v[v.length >> 1], v[v.length - 1], v.length] : null; };
      return { bahtPerDay: per, total: Math.round(Object.values(worth).reduce((a, b) => a + b, 0) / days), months: month.map((v, i) => Math.round((v - (month[i - 1] || 0)) / 30)), count, errandsDone: s.quests.done, energyPerDay: [Math.round(energy.spent / days), Math.round(energy.got / days)], xpPerDay: +(xp.n / days).toFixed(1), heartsFirstMedianLastPeople: Object.fromEntries([2, 6, 9, 10].map((h) => [h, mid(reach[h])])) };
    }, [days, how]);
    report[name].errors = errors.slice(0, 3);
  }));
  for (const [k, v] of Object.entries(report)) console.log(k, JSON.stringify(v));
  if (out) fs.writeFileSync(out, JSON.stringify(report, null, 1));
  await b.close();
})();

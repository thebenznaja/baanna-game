// Village life: small happenings, villagers remembering, talk on the street and morning visitors.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(async () => {
    const o = { bad: [], runs: {} }, wait = (ms) => new Promise((f) => setTimeout(f, ms));
    const until = async (fn, ms = 6000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(40)) if (fn()) return true; return false; };
    const quiet = () => { while (rain() || festivalOn()) s.day++; };
    const next = () => panel.querySelector(".talkButtons button")?.click();
    const through = (pick) => { for (let i = 0; i < 20 && panel.open; i++) { const v = panel.querySelector(".asking"); if (v) { const b = [...v.querySelectorAll(".talkButtons button")]; (b.find((x) => x.textContent.includes(pick)) || b[0]).click(); } else next(); } };
    // The words.
    const effects = (a, id) => a.length === 3 && a.every((x) => x[0] && x[2]) && (typeof a[0][1] === "object" ? a.every((x) => Object.keys(x[1]).every((w) => villagers[w]) && villagers[x[3]]) : a.map((x) => x[1]).sort().join() === "0,1,2") || o.bad.push(id + " answers");
    for (const h of happenings) {
      const spots = [h.at, ...(h.path || []), ...(h.spots || []).map((q) => [q[1], q[2], q[0]])];
      for (const [x, y, z = h.zone] of spots) { const n = townNear(...zoneUnit(z, x, y)), q = n && zoneSpot(...townUnit(...n)); if (!q || q[0] !== z || Math.hypot(q[1] - x, q[2] - y) > 45) o.bad.push(h.id + " spot " + x + "," + y); }
      if (!townPlaces[placeForHap(h)] || townPlaces[placeForHap(h)].zone !== h.zone) o.bad.push(h.id + " place");
      if (h.prop && !propAtlas.stage_props[h.prop]) o.bad.push(h.id + " picture");
      if (h.kind === "swap") continue;
      if (![h.who, h.say[0], h.echo[0]].every((w) => villagers[w]) || h.echo[0] === h.who || !itemInfo(h.gift[0]) || itemBase(h.gift[0]) * h.gift[1] > 220) o.bad.push(h.id + " people or gift");
      if (h.ask) effects(h.ask, h.id);
    }
    for (const w of villagerNames) { const m = memoryWords[w]; if (!m?.away || !m.thanks.includes("{x}")) o.bad.push(w + " memory"); else effects(m.visit[1], w); }
    for (const [id, l] of Object.entries(deedWords)) if (!deedNow[id] || Object.keys(l).some((w) => !villagers[w])) o.bad.push("deed " + id);
    streetTalks.forEach(([a, b, lines, about, item], i) => {
      if (![a, b, about].every((w) => villagers[w]) || lines.length !== 4 || (item && giftReaction(about, item) !== "love" && giftReaction(about, item) !== "like") || !!item !== lines.join().includes("{x}")) o.bad.push("street " + i);
      let together = false; for (let m = 0; m < 1000; m += 20) { const at = lifePlaceOf(a, m); if (at !== "home" && !townRooms[at] && at === lifePlaceOf(b, m)) together = true; }
      if (!together) o.bad.push("street " + i + " never meet");
    });
    o.about = new Set(streetTalks.map((q) => q[3])).size;
    // A year of days: how often, how varied.
    const keep = JSON.stringify(s), kinds = new Set(); let days = 0, count = 0, visits = 0;
    for (const w of villagerNames) s.rel[w] = 30;
    for (let d = 20; d < 385; d++) { s.day = d; refreshLife(); days += s.life.list.length > 0; count += s.life.list.length; for (const [id] of s.life.list) kinds.add(id); if (s.life.visit.day === d) { visits++; s.life.visit.done = 1; } }
    o.year = [days, count, kinds.size, visits];
    Object.assign(s, JSON.parse(keep));
    s.day = 30; s.energy = 100; quiet(); s.life.day = s.day;
    const go = (id) => { const h = hapById(id); panel.open && panel.close(); if (town) leaveVillage(true); s.energy = 100; s.inv.bag = []; s.life.list = [[id, 0]]; s.t = (h.hours[0] - 6) * 60 + 10; enterVillage(placeForHap(h)); townPut(...townNear(...zoneUnit(h.zone, h.at[0] - 40, h.at[1] + 20))); return h; };
    // Talking: the best answer, hearts, a present, and it is over.
    let h = go("kite"); const was = s.rel[h.who] || 0; o.offer = spotOffer().text.includes(h.label); spotOffer().run(); through("ลองคิดกัน");
    o.talk = s.rel[h.who] === was + 3 && countItem("bag", "f3") === 4 && hapStep("kite") === -1 && !hapOffer() && s.life.met.kite === 1;
    go("cart"); startHap(hapById("cart")); endTalk(); o.again = hapStep("cart") === 0;
    h = go("price"); startHap(h); const a1 = s.rel["เฮียชัย"] || 0, b1 = s.rel["เหมย"] || 0; through("ผ่าครึ่ง"); o.two = s.rel["เฮียชัย"] === a1 + 1 && s.rel["เหมย"] === b1 + 2;
    // Every other talk happening ends too.
    o.stuck = happenings.filter((q) => q.kind === "talk").filter((q) => { go(q.id); startHap(q); through(""); return hapStep(q.id) !== -1 || panel.open; }).map((q) => q.id);
    // Chasing: it runs three times, then it is caught.
    for (const id of ["cow", "hen", "shoe"]) {
      h = go(id); startHap(h); through(""); let ran = 0;
      for (let i = 0; i < 9 && hapRun; i++) { const n = hapRun.n; const at = townNear(...zoneUnit(h.zone, hapRun.x, hapRun.y)); townPut(...at); await until(() => !hapRun || hapRun.n !== n, 1500); ran += !!hapRun && hapRun.n !== n; await until(() => !hapRun || !hapRun.going, 4000); }
      through(""); o.runs[id] = [ran, hapStep(id), s.inv.bag.length];
    }
    // Gathering: everything can be reached in time on foot, and all of it counts.
    const steps = (a, b) => { const q = [[...a, 0]], seen = new Set([a.join()]); for (let n = 0; n < q.length; n++) { const [x, y, d] = q[n]; if (x === b[0] && y === b[1]) return d; for (const [c, e] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = x + c + "," + (y + e); if (!seen.has(k) && townWalkable(x + c, y + e) && openStep(x, y, x + c, y + e)) { seen.add(k); q.push([x + c, y + e, d + 1]); } } } return 999; };
    o.pace = {};
    for (const id of ["mango", "papers", "shells"]) {
      h = go(id); startHap(h); through("");
      let at = [s.x, s.y], left = hapRun.items.map((q) => townNear(...zoneUnit(h.zone, q.x, q.y))), all = 0; const n = left.length;
      while (left.length) { left.sort((a, b) => steps(at, a) - steps(at, b)); all += steps(at, left[0]); at = left.shift(); }
      travel(s.x + 1, s.y); await wait(60); o.pace[id] = [n === h.n, Math.round(all * duration / 100) / 10, h.secs];
      for (const q of hapRun.items.slice()) { if (!hapRun) break; townPut(...townNear(...zoneUnit(h.zone, q.x, q.y))); await until(() => q.got, 1500); }
      await until(() => panel.open, 1500); through(""); o.runs[id] = [hapStep(id), countItem("bag", h.gift[0]) === h.gift[1]];
    }
    h = go("mango"); startHap(h); through(""); hapRun.end = performance.now() - 1; await until(() => panel.open); through(""); o.poor = hapStep("mango") === -1 && countItem("bag", "c30") === 1;
    h = go("mango"); startHap(h); through(""); goPlace("square"); await wait(200); o.left = hapStep("mango") === 0 && !hapRun;
    // Lost things: a clue, another scene, and back.
    for (const id of ["book", "medicine", "basket"]) {
      h = go(id); startHap(h); through(""); const [zone, x, y] = hapSpot(h), mid = hapStep(id); townPut(...townNear(...zoneUnit(zone, x, y))); await wait(60); const pick = spotOffer(); pick.run(); const have = hapStep(id);
      townPut(...townNear(...zoneUnit(h.zone, h.at[0] - 30, h.at[1]))); await wait(60); spotOffer().run(); through(""); o.runs[id] = [mid, have, hapStep(id)];
    }
    // The peddler takes goods, once.
    h = go("peddler"); startHap(h); const d = peddlerDeals(h)[0]; o.poorBag = panel.querySelector(".swapRow button").disabled; addItem("bag", d.want, d.need, "C"); const cash = s.money; startHap(h); panel.querySelector(".swapRow button").click();
    o.swap = countItem("bag", d.id) === d.n && countItem("bag", d.want) === 0 && s.money === cash && hapStep("peddler") === -1;
    o.fair = [1, 2, 3, 4, 5, 6, 7, 8].every((k) => { s.day += k; const ok = peddlerDeals(h).every((q) => itemBase(q.want) * q.need > itemBase(q.id) * q.n * 0.45 && q.want !== q.id); s.day -= k; return ok; });
    leaveVillage(true);
    // Remembering.
    s.life.deeds = []; const k = known("บัว"); s.rel["บัว"] = 40; k.last = s.day - 9; o.away = memoryLine("บัว")?.[0] === memoryWords["บัว"].away && !memoryLine("บัว");
    k.last = s.day - 1; k.loved = ["banana", s.day - 1]; o.thanks = memoryLine("บัว")?.[0].includes(itemInfo("banana").name) && !k.loved;
    const seen0 = s.life.seen.granary; s.big.granary = { ready: s.day, wear: 0 }; noticeDeeds(); known("เฮียชัย").last = s.day - 1; o.deed = !seen0 && memoryLine("เฮียชัย")?.[0] === deedWords.granary["เฮียชัย"];
    known("เฮียชัย").last = s.day - 1; o.once = memoryLine("เฮียชัย") === null;
    s.life.deeds = [{ id: "hapcow", day: s.day - 1, told: [] }]; known("ป้าแดง").last = s.day - 1; o.echo = memoryLine("ป้าแดง")?.[0] === hapById("cow").echo[1]; delete s.big.granary;
    // Street talk: heard to the end it tells something, also about a stranger.
    s.life.list = []; s.life.heard = {}; delete s.npc.who["ช่างภูผา"]; s.t = 390; enterVillage("market"); gossipNext = 0; gossip = null; for (const w of ["เฮียชัย", "ยายมา"]) Object.assign(folk[w], { path: [], u: farmerUnit()[0] + 15, v: farmerUnit()[1] }); const i = streetTalks.findIndex((q) => q[0] === "เฮียชัย" && q[1] === "ยายมา");
    gossip = { i, start: performance.now(), seen: performance.now() }; const said = [], plain = townBubble; townBubble = (w, l, ...a) => { said.push(w + l); return plain(w, l, ...a); };
    for (let n = 0; n <= 4; n++) { gossip && (gossip.start = performance.now() - n * 3100 - 50); drawStreetChat(...townCam, performance.now()); }
    townBubble = plain; o.street = said.length === 4 && s.life.heard[i] === s.day && known("ช่างภูผา").tip === 1 && !metWho("ช่างภูผา"); openTalk("ช่างภูผา"); o.first = scene.log[0][1].includes("หลานเจ้าของฟาร์ม"); endTalk(); o.met = metWho("ช่างภูผา");
    leaveVillage(true);
    // Visitor.
    s.t = 20; s.inv.bag = []; s.life.visit = { day: s.day, who: "น้ำฝน", done: 0 }; o.home = placeOf("น้ำฝน", 30) === "home" && reminderLines().some((l) => l.includes("น้ำฝนมาหา")); await wait(150);
    const q = visitSpot(); s.x = fromX = camX = q[0]; s.y = fromY = camY = q[1] + 1; await until(() => !visitBtn.hidden, 1500); o.btn = !visitBtn.hidden; const v0 = s.rel["น้ำฝน"] || 0; visitBtn.click(); through("เหนื่อยครับ"); o.visit = s.rel["น้ำฝน"] === v0 + 3 && s.life.visit.done === 1 && s.inv.bag.length === 1;
    // Notices, and the save.
    s.life.list = [["price", 0]]; s.t = 30; villageMap(); o.card = !!panel.querySelector(".hapCard"); panel.close(); noticeBoard(); o.board = panel.textContent.includes("เรื่องเล่าในหมู่บ้าน"); panel.close();
    commitSave(); o.saved = JSON.stringify(s.life); return o;
  });
  t.check("every happening, memory and street talk is complete and in reach", !r.bad.length, r.bad);
  t.check("street talks tell about all eighteen", r.about === 18, r.about);
  t.check("a year has something on most days, of every kind, and about one visit a week", r.year[0] > 300 && r.year[1] < 560 && r.year[2] === 36 && r.year[3] > 25 && r.year[3] < 80, r.year);
  for (const k of ["offer", "talk", "again", "two", "poor", "left", "poorBag", "swap", "fair", "away", "thanks", "deed", "once", "echo", "street", "first", "met", "home", "btn", "visit", "card", "board"]) t.check("life: " + k, r[k] === true, [r[k], r.runs]);
  t.check("every talk happening can be finished", !r.stuck.length, r.stuck);
  t.check("animals run off three times and are caught", ["cow", "hen", "shoe"].every((k) => r.runs[k].join() === "3,-1,1"), r.runs);
  t.check("all things can be gathered in time", Object.values(r.pace).every(([n, need, secs]) => n && need < secs * 0.9) && ["mango", "papers", "shells"].every((k) => r.runs[k][0] === -1 && r.runs[k][1]), [r.pace, r.runs]);
  t.check("lost things are found and returned", ["book", "medicine", "basket"].every((k) => r.runs[k].join() === "1,2,-1"), r.runs);
  await p.reload(); await p.waitForTimeout(700);
  t.check("it is all in the save", await p.evaluate((q) => JSON.stringify(s.life) === q, r.saved), r.saved);
};

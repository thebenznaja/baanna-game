// The main story and the eighteen personal stories, played from the first line to the last.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(async () => {
    const o = { bad: [], cost: {}, days: {} }, wait = (ms) => new Promise((f) => setTimeout(f, ms));
    // The words and places.
    const chains = [...mainStory.map((c) => [c.id, c]), ...Object.entries(ownStories), ...Object.keys(farStories).map((k) => [k, sagaOf(k)])], lead = (k) => sagaOf(k).lead;
    const reach = (z, x, y, far) => { const n = townNear(...zoneUnit(z, x, y)), q = n && zoneSpot(...townUnit(...n)); return q && q[0] === z && Math.hypot(q[1] - x, (q[2] - y) * 1.6) < far; };
    const asks = (a) => a.length === 3 && a.map((x) => x[1]).sort().join() === "0,1,2" && a.every((x) => x[0] && x[2]);
    if (Object.keys(ownStories).sort().join() !== villagerNames.slice().sort().join()) o.bad.push("people");
    for (const [k, c] of chains) {
      const said = [...c.open, ...c.end.flatMap((l) => (Array.isArray(l[1]) ? l[1].map((x) => [l[0], x]) : [l])), ...c.steps.flatMap((x) => x.lines || [])];
      if (!said.every((l) => ["", "คุณ", ...villagerNames].includes(l[0]) && l[1])) o.bad.push(k + " speaker");
      let questions = 0;
      for (const x of c.steps) {
        if (x.ask) { questions++; if (!asks(x.ask) || x.lines[x.lines.length - 1][0] !== x.who) o.bad.push(k + " ask"); }
        if (x.k === "choose" && !(x.ways.length === 3 && x.ways.every((w) => w.length === 3 && w.every(Boolean)) && c.end.some((l) => Array.isArray(l[1]) && l[1].length === 3) && x.lines[x.lines.length - 1][0] === x.who)) o.bad.push(k + " choose");
        if (x.items && !x.items.every(([id, n]) => (id === "veg" || itemInfo(id)) && n > 0)) o.bad.push(k + " items");
        if (x.k === "join") for (const [w, [line, a]] of Object.entries(x.who)) if (!villagers[w] || !line || !asks(a)) o.bad.push(k + " join " + w);
        if (x.k === "find" && (!reach(x.zone, ...x.at, 100) || !propAtlas.stage_props[x.prop])) o.bad.push(k + " find " + x.thing);
        if (x.k === "work" && x.zone && !reach(x.zone, ...x.at, 140)) o.bad.push(k + " work place");
        if ((x.k === "store" || x.k === "work") && !x.zone && !reach(c.zone, ...c.site, 160)) o.bad.push(k + " site");
      }
      if (farStories[k] && !(villagers[c.lead] && sagaOf(c.after) && c.perk && c.hearts <= 10 && c.steps.filter((x) => x.k === "choose").length === 1)) o.bad.push(k + " far");
      if ((ownStories[k] || farStories[k]) && (!questions || !c.keep[2] || (itemBase(c.gift[0]) || 30) * c.gift[1] < 80 || itemBase(c.gift[0]) * c.gift[1] > 460 && c.gift[0] !== "p1")) o.bad.push(k + " question or gift " + questions + " " + itemBase(c.gift[0]) * c.gift[1]);
      o.cost[k] = Math.round(c.steps.flatMap((x) => x.items || []).reduce((n, [id, m]) => n + (id === "veg" ? 40 : itemBase(id)) * m, 0));
    }
    for (const book of [undefined, 2, 3]) {
    const joined = mainStory.filter((c) => c.book === book).flatMap((c) => c.steps.filter((x) => x.k === "join").flatMap((x) => Object.keys(x.who)));
    if (new Set(joined).size !== joined.length) o.bad.push("asked twice");
    }
    // Early on nothing pushes; then the headman has something to say.
    const meetAll = () => { for (const w of villagerNames) { const k = known(w); k.day = k.last = s.day; k.n = 3; } };
    o.early = storyWait("arch") !== "" && !reminderLines().some((l) => l.includes("📖"));
    s.day = 40; while (rain() || festivalOn()) s.day++; refreshLife(); s.life.list = []; s.life.visit.done = 1; s.life.deeds = [];
    o.strangers = !canStart("arch") && storyWait("arch") === "" && reminderLines().some((l) => l.includes("สมุดของปู่"));
    meetAll(); o.start = canStart("arch"); o.gate = storyWait("raft").includes("บทก่อนหน้า"); o.hearts = storyWait("บัว").includes("4 หัวใจ");
    // Playing one step at a time, the way a player would.
    const buttons = () => [...panel.querySelectorAll(".talkButtons button")], btn = (x) => buttons().find((b) => b.textContent.includes(x));
    const flow = (pick) => { for (let i = 0; i < 25 && panel.open && !btn("ลาก่อน"); i++) { const all = buttons(); (panel.querySelector(".asking") && all.find((b) => pick && b.textContent.includes(pick)) || all[0])?.click(); } };
    const talk = (w) => { scene = null; panel.open && panel.close(); keys = {}; storyScene(w, "", "square"); hub(w); };
    const best = (a) => a.find((x) => x[1] === 2)[0], stand = async (z, at) => { if (!town) enterVillage(placeForHap({ zone: z })); townPut(...townNear(...zoneUnit(z, ...at))); await wait(30); };
    const nextDay = () => { s.day++; s.t = 100; s.energy = 100; s.life.day = s.day; s.life.list = []; s.npc && meetAll(); };
    const play = async (key) => {
      const c = sagaOf(key), from = s.day; talk(c.lead);
      const b = btn(c.name); if (!b) return "no start button"; b.click(); flow(); if (!s.story.on[key]) return "not begun";
      for (let guard = 0; guard < 60 && !storyDone(key); guard++) {
        const st = stepNow(key), was = JSON.stringify(s.story.on[key]);
        if (!stepText(key) || stepText(key).includes("undefined")) return "text " + stepText(key);
        if (st.k === "meet") { talk(st.who); btn("💬").click(); flow(st.ask && best(st.ask)); }
        else if (st.k === "choose") { talk(st.who); btn("✒️").click(); flow(st.ways[2][0]); if (s.story.pick[key] !== 2) return "choice not kept"; }
        else if (st.k === "give") { known(st.who).back = s.day; s.inv.bag = []; for (const [id, n] of st.items) addItem("bag", id === "veg" ? "c0" : id, n, "C"); talk(st.who); btn("ให้ของ:").click(); flow(st.ask && best(st.ask)); if (st.items.some(([id]) => haveItem(id))) return "items left"; }
        else if (st.k === "find") { await stand(st.zone, st.at); const f = spotOffer(); if (!f?.text.includes(st.thing)) return "find " + st.thing + " " + [f?.text, town, zoneHere(), !!hall, !!hapRun, s.t, JSON.stringify(playerIn(st.zone))]; f.run(); talk(c.lead); btn("คืน" + st.thing).click(); flow(); }
        else if (st.k === "join") { const w = Object.keys(st.who).find((x) => !st.d.joined?.includes(x)); talk(w); btn("🤝").click(); flow(best(st.who[w][1])); }
        else if (st.k === "store") { { const w = workAt(key, st); await stand(w.zone, w.at); } for (const [id, n] of st.items) { addItem("bag", id === "veg" ? "c0" : id, n, "C"); const f = spotOffer(); if (!f.text.includes("ใส่ของ")) return "store " + f.text; f.run(); [...panel.querySelectorAll(".swapRow button")].find((x) => !x.disabled)?.click(); if (panel.open) panel.close(); } }
        else { const w = workAt(key, st); await stand(w.zone, w.at); const f = spotOffer(); if (!f.text.includes("ลงแรง 0") && !f.text.includes("ลงแรง ")) return "work " + f.text; f.run(); tradeEnd(3); panel.querySelector(".primary").click(); if (!storyDone(key) && scene) flow(); if (!storyDone(key)) { if (stepNow(key).k === "work" && !spotOffer()) return "no offer " + JSON.stringify([s.story.on[key], !!town, !!hall, !!scene, panel.open, s.t, zoneSpot(...farmerUnit()), panel.textContent.slice(0,80)]); if (stepNow(key).k === "work" && !spotOffer().done && stepNow(key).d.last === s.day) return "twice a day"; nextDay(); } }
        if (panel.open) { if (scene) flow(); if (panel.open) panel.close(); }
        if (!storyDone(key) && JSON.stringify(s.story.on[key]) === was) return "stuck at " + was + " " + st.k;
      }
      o.days[key] = s.day - from; return storyDone(key) ? "" : "never ends";
    };
    s.inv.bag = [];
    // A poor answer only means waiting until tomorrow.
    talk("ผู้ใหญ่บ้าน"); btn("ซุ้มประตู").click(); flow(); const st0 = stepNow("arch"), w0 = Object.keys(st0.who)[0]; talk(w0); btn("🤝").click(); flow(st0.who[w0][1].find((x) => x[1] === 0)[0]); talk(w0);
    o.no = !stepNow("arch").d.joined && btn("พรุ่งนี้ค่อยชวนใหม่")?.disabled === true; panel.close(); nextDay(); delete s.story.on.arch;
    const trip = tripMinutes(), power = maxEnergy(), props = townZones.square.props.length; o.play = {};
    for (const c of mainStory) { for (const w of villagerNames) s.rel[w] = Math.max(s.rel[w] || 0, 25); s.inv.bag = []; if (!storyWait(c.id).match(/^$|วันที่/)) o.bad.push(c.id + " waits " + storyWait(c.id)); while (!canStart(c.id) && s.day < 400) nextDay(); const why = await play(c.id); if (why) o.play[c.id] = why; }
    const none = s.story.done; o.second = {};
    const both = (id, f) => { s.story.done = { ...none }; delete s.story.done[id]; const a = f(); s.story.done = none; return [a, f()]; };
    o.second.light = both("light", () => spotJobs.beach.times).join(); o.second.nurse = both("nurse", () => Math.round(restFactor(1080, true) * 100)).join(); o.second.play = both("play", () => talkGain("บัว", 2)).join();
    o.second.guest = both("guest", () => { s.orders.made = 7; s.orders.list = []; return makeOrder().pay; }).map((n, i, a) => (i ? +(n / a[0]).toFixed(1) : 1)).join();
    const was = [...bag.seeds], day0 = s.day; for (let way = 0; way < 3; way++) { s.story.pick.seed = way; s.day = none.seed + 14 + way * 7; const b = [...bag.seeds], text = seedGift(); (o.second.seed ??= []).push(bag.seeds.reduce((n, x, i) => n + x - b[i], 0) + (text.includes("ธนาคารเมล็ด") ? "" : "?") + (bag.seeds.every((x, i) => x === b[i] || inSeason(i)) ? "" : "!")); s.day++; if (seedGift()) o.second.seed.push("daily"); } s.day = day0; was.forEach((n, i) => { bag.seeds[i] = n; }); s.story.pick.seed = 2; s.orders.list = [];
    o.perks = tripMinutes() === trip - 5 && maxEnergy() === power + 10 && townZones.square.props.length === props - 2 && townZones.gate.props.some((q) => q[0] === "arch");
    // The third notebook.
    o.third = {}; o.third.loan = both("table", () => Math.round(loanRate(false) * 1e6)).join(); o.third.label = both("label", () => goodsPrice("p1", "C")).join();
    s.day = none.deck + 10; const fz = () => countItem("store", "fz3") + countItem("bag", "fz3"), fz0 = fz(); const word = mudGift(); o.third.mud = fz() - fz0 + (word.includes("3 ถุง") ? "" : "?"); s.day++; if (mudGift()) o.third.mud += "daily";
    s.day = 40; o.third.rain = 0; for (; s.day < 400; s.day++) { const w = rainWord(), soon = [1, 2, 3].find((n) => rainOn(s.day + n)); if (!!w !== (!rain() && !!soon) || (w && !w.includes(soon === 1 ? "พรุ่งนี้" : "อีก " + soon))) o.bad.push("rain word " + s.day); else if (w) o.third.rain++; } s.day = day0;
    await stand("hill", sagaOf("rest").site); s.energy = 50; const cup = spotOffer(); cup?.run(); cup?.run(); o.third.tea = s.energy + (spotOffer()?.done ? "" : "?") + (cup?.key.startsWith("resttea") ? "" : cup?.text);
    s.skills[1] = 0; const t0 = skillTools[0]; s.skills[t0] = 0; for (let i = 0; i < 10; i++) addXp(t0, 1); o.school = s.skills[t0] === 12;
    leaveVillage(true); for (let i = 0; i < 20; i++) s.tiles["5," + (20 + i)] = { kind: "plant", crop: 0, age: 1, wet: false }; const wetNow = Object.values(s.tiles).filter((q) => q.wet).length; s.story.water = null; irrigate(); irrigate(); o.weir = Object.values(s.tiles).filter((q) => q.auto).length - wetNow; for (let i = 0; i < 20; i++) delete s.tiles["5," + (20 + i)];
    noticeDeeds(); o.deeds = ["arch", "raft", "weir", "school", "bell", "guest", "seed", "light", "nurse", "play", "rest", "screen", "deck", "label", "table"].every((id) => s.life.seen[id] === 1 && Object.keys(deedWords[id]).length >= 2 && Object.keys(deedWords[id]).every((w) => villagers[w])); s.life.deeds = [];
    // Nobody is walled in by the new buildings.
    o.open = Object.entries(townPlaces).filter(([k, q]) => k !== "farm" && !reach(q.zone, ...townZones[q.zone].places[k].at, 60)).map((q) => q[0]).join() || true;
    for (const w of villagerNames) { s.rel[w] = 65; known(w).ev = [0, 1, 2]; }
    for (const w of villagerNames) { s.inv.bag = []; s.rel[w] = 95; nextDay(); const why = await play(w); if (why) o.play[w] = why; }
    // What came after, with what each one gives.
    o.far = {}; o.farWait = [storyWait("oldtea").includes("วันที่"), storyWait("toprow").includes("ให้จบก่อน")].join(); s.day += 3;
    for (const k of Object.keys(farStories)) { s.inv.bag = []; for (const w of villagerNames) s.rel[w] = 95; while (!canStart(k) && s.day < 1500) nextDay(); const why = await play(k); if (why) o.play[k] = why; }
    const all = s.story.done, two = (id, f) => { s.story.done = { ...all }; delete s.story.done[id]; const a = f(); s.story.done = all; return a + ">" + f(); };
    o.far.room = two("oldtea", () => teaRoom() + "/" + teaRest()); o.far.power = two("eighth", maxEnergy); s.kin.sky = s.day; s.full = 90; o.far.rest = two("dusk", () => { const t = s.t; s.t = 1020; const a = restFactor(1020, false); s.t = 0; s.day++; const b = restFactor(1020, false); s.day--; s.t = t; return a === b ? Math.round(a * 100) : "differs"; });
    const mul = (id, k) => two(id, () => newsMul(k)), q = (id, f) => two(id, f).split(">").map(Number);
    o.far2 = [mul("house14", "dryPenalty"), mul("fourplate", "seeds"), mul("oldgold", "feed"), mul("apprentice", "branches"), mul("piggy", "loanLimit"), mul("threehundred", "hunger"), mul("heldcall", "animalSell"), mul("lostvoice", "fert")].map((x) => { const [a, b] = x.split(">").map(Number); return Math.round(b / a * 100); }).join();
    if (panel.open) panel.close(); if (town) leaveVillage(true);
    o.far3 = { hat: q("hat", maxEnergy), price: q("nextscale", () => marketPrice(6)), otop: q("onetable", () => productPrice(0)), sea: q("bigship", () => fishPool("sea").filter((f) => f[2] > 1).reduce((n, f) => n + f[1], 0)), xp: q("page213", () => { s.story.xp = 0; return schoolXp(100); }), forage: q("sound", () => { spawnForage(); return Object.keys(s.forage).length; }) };
    s.day = all.withdraw + 14; const fish = () => countItem("store", "fish") + countItem("bag", "fish"), f0 = fish(); fishGift(); o.far.fish = fish() - f0; s.day++; if (fishGift()) o.far.fish += "daily";
    o.left = activeStories().length; o.all = villagerNames.every(storyDone);
    // Leaving the closing scene halfway does not lose it.
    delete s.story.done["เหมย"]; s.story.on["เหมย"] = { i: 1, d: {} }; talk("ผู้ใหญ่บ้าน"); btn("💬").click(); for (let i = 0; i < 12 && !s.story.on["เหมย"].end; i++) buttons()[0].click(); endTalk(); if (panel.open) panel.close(); await wait(50);
    o.halfway = s.story.on["เหมย"]?.end === 1; talk("เหมย"); btn("💬").click(); flow(); o.resumed = storyDone("เหมย"); if (panel.open) panel.close();
    // Pages.
    delete s.story.done.bell; s.story.on.bell = { i: 2, d: { got: { m1: 5 } } }; storyBook(0); o.page = panel.querySelectorAll(".sagaCard").length === 5 && panel.querySelectorAll(".sagaCard.done").length === 4 && panel.querySelector(".sagaCard.on .todo").textContent.includes("5/20"); storyBook(1); o.shelf = panel.querySelectorAll(".sagaCard").length === 39 && panel.querySelectorAll(".sagaCard .perk").length >= 39; panel.close(); villageMap(); o.map = !!panel.querySelector(".sagaQuest"); panel.close();
    if (town) leaveVillage(true); commitSave(); o.saved = JSON.stringify(s.story); return o;
  });
  t.check("stories are complete and every place can be reached", !r.bad.length, r.bad);
  t.check("all fifty-four stories can be played to the end", !Object.keys(r.play).length && r.all, r.play);
  t.check("building takes some days, nothing costs a fortune", mainDays(r) && Object.values(r.cost).every((n) => n <= 1800), [r.days, r.cost]);
  for (const k of ["early", "strangers", "start", "gate", "hearts", "no", "perks", "school", "deeds", "open", "halfway", "resumed", "page", "shelf", "map"]) t.check("story: " + k, r[k] === true, r[k]);
  t.check("the fifteen sequels give what they say", r.far2 === "50,95,90,125,120,90,105,90" && r.far3.hat[1] - r.far3.hat[0] === 3 && r.far3.price[1] > r.far3.price[0] && r.far3.otop[1] > r.far3.otop[0] && r.far3.sea[1] > r.far3.sea[0] && r.far3.xp.join() === "120,130" && r.far3.forage.join() === "6,8", [r.far2, r.far3]);
  t.check("two buildings of one scene stand together", await p.evaluate(() => { s.story.done.guest = 1; s.story.done.arch = 1; applyStory(); return ["arch", "guesthouse"].every((n) => townZones.gate.props.some((q) => q[0] === n)); }));
  t.check("the second notebook gives what it says", r.second.light === "3,4" && r.second.nurse === "60,80" && r.second.guest === "1,1.1" && r.second.seed.join() === "6,2,4" && +r.second.play.split(",")[1] - r.second.play.split(",")[0] === 1, r.second);
  t.check("the third notebook gives what it says", +r.third.loan.split(",")[0] === 2 * r.third.loan.split(",")[1] && r.third.label.split(",")[1] / r.third.label.split(",")[0] > 1.05 && r.third.mud === "3" && r.third.rain > 5 && r.third.tea === "62", r.third);
  t.check("the later stories wait their turn and give what they say", r.farWait === "true,true" && r.far.room === "6/10>9/14" && +r.far.power.split(">")[1] - r.far.power.split(">")[0] === 5 && +r.far.rest.split(">")[1] > +r.far.rest.split(">")[0] && r.far.fish === 3, [r.farWait, r.far]);
  t.check("the weir waters twelve plots a day, once", r.weir === 12, r.weir);
  t.check("no story is left over", r.left === 0, r.left);
  await p.reload(); await p.waitForTimeout(700);
  t.check("stories and buildings are in the save", await p.evaluate((q) => JSON.stringify(s.story) === q && townZones.gate.props.some((x) => x[0] === "arch") && !townZones.temple.props.some((x) => x[0] === "belltower"), r.saved), r.saved);
};
const mainDays = (r) => ["arch", "raft", "weir", "school", "bell", "guest", "seed", "light", "nurse", "play", "rest", "screen", "deck", "label", "table"].every((k) => r.days[k] >= 1 && r.days[k] <= 9);

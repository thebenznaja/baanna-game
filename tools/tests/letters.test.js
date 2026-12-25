// Clothes, disagreements to settle, letters, and the composed pictures and icons.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(async () => {
    const o = { bad: [] }, wait = (ms) => new Promise((f) => setTimeout(f, ms));
    // Words are complete.
    const people = new Set();
    for (const c of disputes) {
      for (const w of [c.a, c.b, c.wit]) villagers[w] ? people.add(w) : o.bad.push(c.id + " " + w);
      if (new Set([c.a, c.b, c.wit]).size !== 3 || c.ends.length !== 4 || !c.ends.every((e) => e.ask && e.reply && e.note && [c.a, c.b].includes(e.who) && villagers[e.later[0]] && itemInfo(e.gift[0]) && itemBase(e.gift[0]) * e.gift[1] <= 260)) o.bad.push(c.id);
    }
    o.people = people.size;
    for (const w of villagerNames) {
      const L = letters[w];
      if (!L || L.length !== 2 || L[0].ask.map((a) => a[1]).sort().join() !== "0,1,2" || L[0].back.length !== 3 || !itemInfo(L[1].gift[0]) || !shirtWords[w] || !clothesById[shirtFans[w]]) o.bad.push("letter " + w);
    }
    // A case: both sides, the witness, the decision and what comes after.
    while (festivalOn() || rain()) s.day++;
    s.day = Math.max(s.day, 8); s.life.day = s.day; s.life.list = []; s.life.visit.done = 1;
    for (const w of villagerNames) { known(w).day = s.day; known(w).last = s.day; known(w).n = 1; s.rel[w] = 12; }
    s.sides = { on: "", done: {}, next: 0 }; morningCases();
    const c = caseNow(), click = (re) => { const b = [...panel.querySelectorAll(".talkButtons button")].find((x) => re.test(x.textContent) && !x.disabled); b?.click(); return !!b; };
    const upto = (re, n = 12) => { for (let i = 0; i < n; i++) { if (click(re)) return true; if (!click(/ถัดไป/)) return false; } return false; };
    const talkTo = (w) => { storyScene(w, "", "square"); hub(w); };
    o.mark = [questMark(c.a), questMark(c.b)];
    talkTo(c.a); o.hearA = click(/⚖️/) && upto(/ไม่มีวันเจอ/, 6) === false && s.sides.on.a === 1;
    talkTo(c.a); o.locked = [...panel.querySelectorAll("button")].some((b) => /ต้องฟังฝั่ง/.test(b.textContent) && b.disabled);
    talkTo(c.b); click(/⚖️/); upto(/xx/, 6); o.hearB = s.sides.on.b;
    const copy = JSON.stringify(s.sides);
    talkTo(c.b); click(/⚖️ ตัดสิน/); o.three = panel.querySelectorAll(".talkButtons button").length; o.half = [...panel.querySelectorAll(".talkButtons button")].some((b) => b.textContent.includes(c.ends[2].ask));
    panel.close(); s.sides = JSON.parse(copy);
    talkTo(c.wit); click(/⚖️/); upto(/xx/, 6); o.wit = s.sides.on.w;
    const was = [s.rel[c.a], s.rel[c.b]];
    talkTo(c.a); click(/⚖️ ตัดสิน/); o.third = click(new RegExp(c.ends[3].ask.slice(0, 12))); o.gain = [s.rel[c.a] - was[0], s.rel[c.b] - was[1]];
    upto(/xx/, 4); o.decided = s.sides.done[c.id]?.[0]; panel.close();
    const later = c.ends[3].later; s.day += 4; known(later[0]).last = s.day;
    o.later = memoryLine(later[0])?.[0] === later[1] && memoryLine(later[0]) === null;
    o.gap = (() => { s.sides.next = s.day + 1; morningCases(); return s.sides.on === ""; })();
    storyBook(1); o.note = panel.textContent.includes(c.ends[3].note);
    // Letters.
    s.post = {}; for (const w of villagerNames) s.rel[w] = 45; morningPost(); const k = Object.keys(s.post)[0];
    o.one = Object.keys(s.post).length; morningPost(); o.still = Object.keys(s.post).length;
    readLetter(k); const best = letters[k.split(":")[0]][0].ask.find((a) => a[1] === 2)[0], rel = s.rel[k.split(":")[0]];
    [...panel.querySelectorAll(".letterAsk button")].find((b) => b.textContent === best).click();
    o.answer = [s.post[k][1], s.post[k][2], s.rel[k.split(":")[0]] - rel]; readLetter(k); o.once = panel.querySelectorAll(".letterAsk button").length;
    for (const w of villagerNames) s.rel[w] = 85; s.day += 3; s.post = Object.fromEntries(villagerNames.map((w) => [w + ":0", [s.day - 3, 1, 1]])); morningPost();
    const k2 = Object.keys(s.post).find((x) => x.endsWith(":1")); o.second = !!k2; if (k2) { readLetter(k2); o.gift = /แนบมา/.test(panel.textContent); readLetter(k2); o.giftOnce = !/แนบมา/.test(panel.textContent); }
    storyBook(3); o.page = panel.querySelectorAll(".sagaCard").length; panel.close();
    // Clothes: bought only at the computer, worn in any mix, noticed once.
    s.money = 1000; s.closet = []; s.wear = firstWear(); atComputer = false; closet.shop = true; buyClothes("s3"); o.noDesk = s.closet.length;
    clothesShop(); buyClothes("s3"); o.bought = [s.money, s.wear.shirt, s.closet.join()]; buyClothes("s3"); o.twice = s.money; buyClothes("s11"); o.poor = s.closet.length;
    o.cards = panel.querySelectorAll(".shopCard").length; closetPage(); o.own = panel.querySelectorAll(".shopCard").length; putOn("s11"); o.notOwned = s.wear.shirt; panel.close();
    storyScene("เหมย", "", "market"); s.praised = []; o.praise = [memoryLine("เหมย")?.[0] === shirtWords["เหมย"][1], memoryLine("เหมย")?.[0] === shirtWords["เหมย"][1]]; scene = null;
    for (let i = 0; i < 60 && !studioArt.ready(); i++) await wait(50);
    const shot = (id) => { s.wear.shirt = id; const e = document.createElement("canvas"); e.width = 300; e.height = 326; farmerArt(e, { tool: 0, outfit: 0 }); return e.toDataURL(); };
    o.look = shot("s0") !== shot("s3"); s.wear.shirt = "s3"; o.old = wearTone("shirt", "#433469", 0) !== "#433469"; s.wear.shirt = "s0"; o.same = wearTone("shirt", "#433469", 0);
    const odd = { closet: ["s3", "zz", 4], wear: { shirt: "s9", pants: 5 } }; checkCloset(odd); o.odd = JSON.stringify([odd.closet, odd.wear]);
    const none = {}; checkCloset(none); o.none = JSON.stringify(none.wear);
    // Composed pictures and icons.
    o.news = Object.keys(newsPhotos).length; o.chapters = Object.keys(chapterPhotos).length;
    const m = meals.map((q) => mealPicture(q)).filter((q) => q && sheets[q[0]] && Number.isInteger(q[1])).length; o.meals = m === meals.length;
    return o;
  });
  t.check("disputes, letters and shirt words are complete", !r.bad.length && r.people === 18, r.bad);
  t.check("a case marks both sides and waits until both are heard", r.mark.join() === "!,!" && r.hearA && r.locked && r.hearB === 1, r);
  t.check("three answers; the real third way only after the witness", r.three === 3 && r.half && r.wit === 1 && r.third && r.decided === 3 && r.gain.join() === "4,4", r);
  t.check("somebody tells how it went, once, and the book keeps it", r.later && r.gap && r.note, r);
  t.check("one letter at a time, answered once", r.one === 1 && r.still === 1 && r.answer.join() === "1,2,3" && r.once === 1, r);
  t.check("the second letter brings one present", r.second && r.gift && r.giftOnce && r.page >= 15, r);
  t.check("clothes are bought once, at the computer, with enough money", r.noDesk === 0 && r.bought.join() === "780,s3,s3" && r.twice === 780 && r.poor === 1 && r.cards === 12 && r.own === 2 && r.notOwned === "s3", r);
  t.check("a new shirt is noticed once", r.praise[0] && !r.praise[1], r.praise);
  t.check("clothes change the farmer; the first ones stay as drawn", r.look && r.old && r.same === "#433469", r);
  t.check("old and odd saves get the first clothes", r.odd === '[["s3"],{"shirt":"s0","pants":"p0","cloth":"c0"}]' && r.none === '{"shirt":"s0","pants":"p0","cloth":"c0"}', [r.odd, r.none]);
  t.check("every news event, chapter and dish has a picture", r.news === 30 && r.chapters === 10 && r.meals, r);
  await p.close();
};

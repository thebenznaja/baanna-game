// The eighteen homes, the temple hall and the cow barn.
module.exports = async (t) => {
  const p = await t.open();
  const a = await p.evaluate(() => {
    const o = { bad: [] }; tone = () => {}; s.day = 70; while (rain() || festivalOn()) s.day++; s.life.day = s.day; s.life.list = []; s.life.visit.done = 1; s.energy = 60;
    o.all = villagerNames.every((w) => homeOf(w)) && Object.keys(homes).length === villagerNames.length;
    for (const w of villagerNames) { known(w); s.rel[w] = 70; }
    const big = Object.keys(townRooms).filter((k) => townRooms[k].size); o.count = big.length === 20;
    enterVillage("square");
    for (const place of big) {
      const r = townRooms[place];
      if (!townPlaces[place]?.door || townDoors.get(townPlaces[place].door.join()) !== place) o.bad.push(place + " door");
      for (const m of [300, 930]) {
        s.t = m; enterHall(place); draw();
        if (hall !== place) { o.bad.push(place + " closed"); continue; }
        const w = homes[place]?.who, home = w && placeOf(w) === "home";
        if (!!home !== !!(w && folk[w]?.seat)) o.bad.push(place + " owner " + m);
        if (home && !besideTiles([folk[w].seat], 2)) o.bad.push(place + " owner unreachable");
        for (const q of r.props) if (!besideTiles(q.at) && !["พระประธาน", "รางหญ้า"].includes(q.name)) o.bad.push(place + " " + q.name + " unreachable");
        for (const q of r.props) for (const [i, j] of q.at) if (i < 0 || j < 0 || i >= hallW || j >= hallD) o.bad.push(place + " " + q.name + " outside");
        const used = r.props.filter((q) => !q.soft).flatMap((q) => q.at.map(String)); if (new Set(used).size !== used.length) o.bad.push(place + " overlap");
        if ([r.staff.slice(1), ...r.seats].some((x) => roomTiles[place].has(x.join()))) o.bad.push(place + " seat in furniture");
        for (const q of r.props) if (q.art && !propAtlas.home_props[q.art] && !propAtlas.room_props[q.art]) o.bad.push(place + " art " + q.art);
        leaveHall(true); draw();
        if (hallW !== 10 && hall) o.bad.push("size"); if (w && folk[w] && home) { moveFolk(0.1); if (folk[w]) o.bad.push(w + " left on the street"); }
        const [x, y] = [s.x, s.y]; if (!townWalkable(x, y)) o.bad.push(place + " out");
      }
    }
    leaveVillage(true); return o;
  });
  t.check("every home, hall and barn opens, and everything in it can be reached", !a.bad.length && a.all && a.count, a.bad.slice(0, 12));

  const o = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((f) => setTimeout(f, ms)), next = () => [...panel.querySelectorAll("button")].find((b) => /ถัดไป|จบ|ลาก่อน/.test(b.textContent) || b.classList.contains("next"));
    const play = async () => { for (let i = 0; i < 12 && panel.open; i++) { const b = next() || panel.querySelector(".talkView button:last-of-type"); if (!b) break; b.click(); await wait(20); } };
    s.homes = { read: [], ate: 0, n: 0, luck: [0, 0], sharp: 0 }; s.spots = {}; s.inv.bag = []; s.t = 300;
    // Strangers stay outside.
    s.rel["ยายมา"] = 10; enterVillage("farm"); enterHall("h_ma"); o.locked = !hall && doorMark("h_ma") === "🔒" && /2 หัวใจ/.test($("msg").textContent); s.rel["ยายมา"] = 20; enterHall("h_ma"); o.opens = hall === "h_ma";
    const prop = (icon) => townRooms[hall].props.find((q) => q.icon === icon);
    s.full = 40; useProp(prop("🍚")); o.away = !panel.open && s.full === 40;
    s.t = 900; draw(); o.home = !!folk["ยายมา"]?.seat; useProp(prop("🍚")); o.shy = !panel.open; s.rel["ยายมา"] = 35;
    useProp(prop("🍚")); o.dinner = !!panel.querySelector(".talkView") && scene.at === hall; await play(); o.ate = Math.abs(s.full - 80) < 2 && /* hunger ticks meanwhile */ s.rel["ยายมา"] === 38 && s.homes.ate === s.day && s.t >= 930; useProp(prop("🍚")); o.ateOnce = !panel.open;
    useProp(prop("📔")); o.private = !panel.open; s.rel["ยายมา"] = 60; useProp(prop("📔")); o.book = panel.textContent.includes("สิบใบ") && s.rel["ยายมา"] === 65 && known("ยายมา").likes[villagers["ยายมา"].love[0]] === "love"; panel.close(); useProp(prop("📔")); o.bookOnce = s.rel["ยายมา"] === 65; panel.close();
    s.energy = 40; useProp(prop("🍵")); o.tea = s.energy === 48; useProp(prop("🍵")); o.teaOnce = s.energy === 48;
    // One rest a day among all homes; news stays free.
    s.rel["น้าเปี๊ยก"] = 50; enterHall("h_piak"); useProp(prop("🐕")); o.shared = s.energy === 48;
    const pages = { h_head: "📻", h_daeng: "🌱", h_chai: "🧮", h_ann: "🦋", h_mei: "👂", h_pim: "🔎", h_sai: "🐟" }; o.pages = [];
    for (const [k, icon] of Object.entries(pages)) { enterHall(k); useProp(prop(icon)); if (!panel.open || !panel.querySelectorAll(".spotNote").length || /undefined|NaN/.test(panel.textContent)) o.pages.push(k); panel.close(); }
    o.pages = !o.pages.length;
    o.care = []; for (const [k, h] of Object.entries(homes)) if (homeCare.includes(h.corner[4])) { delete s.spots.homecare; s.energy = 40; s.full = 40; const n = s.inv.bag.length; enterHall(k); useProp(townRooms[k].props[0]); if (!roomDone("homecare") || !(s.energy > 40 || s.homes.sharp || s.inv.bag.length > n)) o.care.push(k); }
    o.care = !o.care.length; const cost = pitCost(); s.homes.sharp = 0; o.sharp = pitCost() === cost + 1;
    // The temple hall.
    enterHall("vihara"); o.size = hallW === 14 && hallD === 11 && hallTile(s.x, s.y).join() === "6,9"; s.energy = 40; useProp(prop("🪷")); o.pray = s.energy === 43;
    useProp(prop("🧘")); o.sit = !!tradeRun; for (let i = 0; i < 3; i++) tradeTap(tradeRun.zone); o.calm = s.energy === 56 && roomDone("sit"); panel.querySelector(".spotBody button").click(); o.back = !panel.open && hall === "vihara";
    useProp(prop("🥢")); [...panel.querySelectorAll("button")].find((b) => b.textContent.includes("เขย่า")).click(); o.fortune = s.homes.luck[0] === s.day && panel.textContent.includes("ใบที่"); panel.close();
    const odds = (n) => { s.homes.luck = [s.day, n]; const q = fishPool("sea").filter((x) => x[2] >= 3); return q.reduce((m, x) => m + x[1], 0); }; const none = odds(0), good = odds(3); o.luck = good >= none; s.homes.luck[0] = s.day - 1; o.luckEnds = luckNow() === 0;
    useProp(prop("🔔")); o.gong = !panel.open;
    // The barn.
    enterHall("barnroom"); s.inv.bag = []; s.energy = 40; s.rel["ลิน"] = 50; useProp(prop("🥛")); for (let i = 0; i < 3; i++) tradeTap(tradeRun.zone); o.milk = countItem("bag", "milk") === 2 && s.energy === 34; panel.close(); tradeRun = null; useProp(prop("🥛")); o.milkOnce = !tradeRun; useProp(prop("🌾")); o.hay = s.rel["ลิน"] === 52 && s.energy === 31;
    // In through the door on foot, and to see someone at home from the neighbours' book.
    leaveHall(true); s.t = 900; townPut(...townNear(...zoneUnit("lane", 250, 800))); travel(...townPlaces.h_pha.door); for (let i = 0; i < 80 && !hall; i++) { await wait(100); } o.walk = hall === "h_pha"; leaveHall(true);
    friendsBook("ป้าแดง"); const go = [...panel.querySelectorAll("button")].find((b) => b.textContent.includes("ไปหาที่บ้าน")); o.visit = !!go; if (panel.open) panel.close(); visitHome("ป้าแดง"); for (let i = 0; i < 80 && !hall; i++) await wait(100); o.there = hall === "h_daeng" && !!folk["ป้าแดง"]?.seat;
    s.t = 1021; await wait(300); draw(); o.late = true; if (town) leaveVillage(true); if (panel.open) panel.close(); s.homes.read = ["h_ma"]; s.t = 300; o.saved = commitSave() !== false;
    return o;
  });
  for (const [k, ok] of Object.entries(o)) t.check("home: " + k, ok, o);
  await p.reload(); await p.waitForTimeout(700);
  t.check("home: reload keeps what was read", await p.evaluate(() => s.homes.read.join() === "h_ma"));
  const saves = await p.evaluate(() => { const q = JSON.parse(localStorage.baanNaPlay11), old = { ...q }; delete old.homes; return [JSON.stringify(old), JSON.stringify({ ...q, homes: { read: 5 } })]; });
  const [p2, p3] = await Promise.all([t.open({ save: saves[0] }), t.open()]);
  t.check("home: saves from before open", await p2.evaluate(() => s.homes.read.length === 0));
  await Promise.all([[1280, 720], [390, 844], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height } });
    const bad = await q.evaluate(async () => {
      const out = []; for (const w of villagerNames) s.rel[w] = 70; s.t = 300; enterVillage();
      for (const place of ["h_head", "h_piak", "h_mali", "vihara", "barnroom"]) {
        enterHall(place); draw(); await new Promise((r) => setTimeout(r, 60)); draw();
        const [ox, oy, k] = hallView, [x, y] = hp(...hallTile(s.x, s.y)), sx = (ox + x * k) / W, sy = (oy + y * k) / H; if (sx < 0.05 || sx > 0.95 || sy < 0.1 || sy > 0.92) out.push(place + " player off screen");
        townPut(...besideTiles(townRooms[place].props.find((z) => z.icon).at)); draw(); const b = spotBtn.getBoundingClientRect(), d = document.querySelector(".dock").getBoundingClientRect(); if (!b.width || b.left < 0 || b.right > innerWidth || (b.bottom > d.top && b.right > d.left)) out.push(place + " button");
      }
      for (const f of ["radio", "seeds", "prices", "bugs", "fish", "hint"]) { homeActs[f](); if (panel.scrollWidth > panel.clientWidth + 1) out.push(f + " page"); panel.close(); }
      return out;
    });
    t.check("home: rooms fit " + width + "x" + height, !bad.length, bad);
  }));
  t.check("home: pictures load", await p3.evaluate(async () => {
    enterVillage(); const names = ["home_props", ...Object.keys(townRooms).filter((k) => townRooms[k].size).map((k) => "room_" + k)]; names.forEach(townSheet);
    for (let i = 0; i < 100 && !names.every((n) => townSheet(n).naturalWidth); i++) await new Promise((r) => setTimeout(r, 100)); return names.every((n) => townSheet(n).naturalWidth);
  }));
  t.check("home: no page errors", !(t.errors || []).length, t.errors);
};

// Inside the village buildings: doors, people, furniture, daily extras, errands of the day, layouts.
module.exports = async (t) => {
  const p = await t.open();
  const base = await p.evaluate(() => {
    const o = { bad: [] };
    s.t = 200; s.day = 40; s.npc = { been: 1, who: {} }; s.quests = { day: 40, seq: 0, list: [], track: 0, done: 0 };
    for (const place of Object.keys(townRooms).filter((k) => !townRooms[k].size)) { // homes.test.js has the rest
      // At every half hour everybody inside has a seat of their own that can be talked to.
      for (let m = 0; m < 1000; m += 30) {
        s.t = m; if (!town) enterVillage(); s.t = m; placeFolk(); enterHall(place); draw();
        const inside = villagerNames.filter((w) => placeOf(w) === place), seats = inside.map((w) => folk[w].seat?.join());
        if (seats.some((x) => !x) || new Set(seats).size !== seats.length) o.bad.push(place + " seats " + m);
        for (const w of inside) if (folk[w].seat && !besideTiles([folk[w].seat], 2)) o.bad.push(w + " unreachable");
        for (const pr of townRooms[place].props) if (!besideTiles(pr.at)) o.bad.push(pr.name + " unreachable");
        leaveHall(true);
        if (Object.values(folk).some((f) => f.seat)) o.bad.push(place + " kept a seat");
      }
      const r = townRooms[place]; if ([r.staff.slice(1), ...r.seats].some((x) => roomTiles[place].has(x.join()))) o.bad.push(place + " seat in furniture");
    }
    leaveVillage(true); return o;
  });
  t.check("everyone inside has a seat and everything can be reached", !base.bad.length, base.bad.slice(0, 8));

  const o = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), until = async (f) => { for (let i = 0; i < 120 && !f(); i++) await wait(100); return !!f(); };
    s.t = 200; s.energy = 50; s.full = 50; s.spots = {}; s.rel = {}; s.inv.bag = []; const home = [s.x, s.y];
    enterVillage("bakery"); draw();
    o.hidden = !folkHere().includes("บัว") && peopleIn("bakery").includes("บัว");
    o.door = spotBtn.textContent.includes("เข้าร้านขนมบัว"); spotBtn.click(); draw();
    o.inside = hall === "bakery" && folkHere().includes("บัว") && [...document.querySelectorAll(".townBtn")].some((b) => b.textContent.includes("ออก"));
    goProp(townRooms.bakery.props[0]); o.sweet = await until(() => s.full > 62 && s.full <= 65); useProp(townRooms.bakery.props[0]); o.sweetOnce = s.full <= 65;
    goProp(townRooms.bakery.props[3]); o.help = await until(() => s.rel["บัว"] === 2);
    meet("บัว"); o.talk = await until(() => panel.querySelector(".talkView.inBakery")); panel.close();
    // Out through the door, on foot.
    travel(hallAt + 4, hallAt + hallD); o.out = await until(() => !hall && !!town); draw(); o.street = s.x < 1500 && s.x > 900;
    // Meeting someone who is indoors: walk to the door, go in, and talk there.
    townPut(...townNear(townPlaces.square.x, townPlaces.square.y)); meet("น้ำฝน"); o.fetch = await until(() => hall === "clinic" && panel.querySelector(".talkView.inRoom")); o.picture = /url\("?data:image/.test(getComputedStyle(panel.querySelector(".talkView")).backgroundImage); panel.close();
    s.energy = 50; useProp(townRooms.clinic.props[4]); o.tea = s.energy === 60; useProp(townRooms.clinic.props[4]); o.teaOnce = s.energy === 60;
    visitPlace("library"); o.walkOver = await until(() => hall === "library"); goPlace("square"); o.toSquare = !hall && !!town;
    enterHall("coop"); const day = s.day; rainBoard(); o.rain = s.day === day && panel.querySelectorAll(".spotNote").length === 4; const say2 = [...panel.querySelectorAll("strong + small")].length > 0; const next = panel.querySelectorAll(".spotNote")[1].textContent.includes("ฝนตก"); s.day++; o.rainTrue = say2 && next === rain(); s.day = day; panel.close();
    enterHall("bank"); s.loan = null; bankBook(); o.bank = panel.textContent.includes("ไม่มีหนี้"); panel.close();
    enterHall("workshop"); s.job = { i: 1, due: s.day + 2 }; jobBoard(); o.job = panel.textContent.includes("อีก 2 วัน"); s.job = null; panel.close();
    // People go home while the player is inside, and the clock moves them on.
    enterHall("library"); s.t = 715; draw(); s.t = 725; draw(); o.moves = !folk["พิมพ์ชนก"]?.seat; draw();
    leaveVillage(true); o.home = !hall && !town && s.x === home[0] && s.y === home[1];
    s.t = 200; visitPlace("bank"); o.direct = hall === "bank"; sleepDay(true); o.sleep = !hall && !town; if (room >= 0) leave(); if (panel.open) panel.close();
    // Tapping: floor, person, furniture and the door.
    s.t = 200; visitPlace("bakery"); draw(); await wait(60); draw(); const at = (i, j, up = 0) => { const [x, y] = hp(i, j, up), [ox, oy, k] = hallView; return { clientX: (ox + x * k) * innerWidth / W, clientY: (oy + y * k) * innerHeight / H }; };
    hallTap(at(4, 5)); o.tapFloor = await until(() => s.x === hallAt + 4 && s.y === hallAt + 5); await wait(300); draw();
    const [i, j] = folk["บัว"].seat; hallTap(at(i, j, 50)); o.tapPerson = await until(() => panel.querySelector(".talkView")); if (panel.open) panel.close(); draw();
    hallTap(at(4.5, hallD + 0.5)); o.tapDoor = await until(() => !hall); leaveVillage(true);
    return o;
  });
  for (const [k, ok] of Object.entries(o)) t.check("room: " + k, ok, o);

  const errands = t.errors ? t.errors.length : 0;
  t.check("no page errors", !errands, t.errors);
  await Promise.all([[1280, 720], [390, 844], [360, 640], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height } });
    const bad = await q.evaluate(async () => {
      const out = []; s.t = 200; s.energy = 60; enterVillage();
      for (const place of Object.keys(townRooms).filter((k) => !townRooms[k].size)) { // homes.test.js has the rest
        enterHall(place); draw(); await new Promise((r) => setTimeout(r, 60)); draw();
        const [ox, oy, k] = hallView, [x, y] = hp(...hallTile(s.x, s.y)), sx = (ox + x * k) / W, sy = (oy + y * k) / H;
        if (sx < 0.05 || sx > 0.95 || sy < 0.1 || sy > 0.92) out.push(place + " player off screen");
        const pr = townRooms[place].props.find((z) => z.icon), to = besideTiles(pr.at); townPut(...to); draw();
        const b = spotBtn.getBoundingClientRect(), d = document.querySelector(".dock").getBoundingClientRect();
        if (!b.width || b.left < 0 || b.right > innerWidth || (b.bottom > d.top && b.right > d.left)) out.push(place + " button");
        for (const run of [rainBoard, bankBook, jobBoard]) { run(); if (panel.scrollWidth > panel.clientWidth + 1) out.push("page"); panel.close(); }
      }
      return out;
    });
    t.check("rooms fit " + width + "x" + height, !bad.length, bad);
  }));
  const art = await t.open();
  t.check("rooms and furniture have their pictures", await art.evaluate(async () => {
    s.t = 240; enterVillage();
    const names = ["stage_props", "road_things", "room_props", "fest_props", ...Object.keys(townRooms).filter((k) => !townRooms[k].size).map((k) => "room_" + k)];
    for (let i = 0; i < 100 && !names.every((n) => townSheet(n).naturalWidth); i++) await new Promise((r) => setTimeout(r, 100));
    return names.every((n) => townSheet(n).naturalWidth) && Object.values(townRooms).filter((r) => !r.size).every((r) => r.props.every((q) => propAtlas.room_props[q.art]));
  }));
};

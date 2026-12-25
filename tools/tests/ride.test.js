// The cycling scene: there and back, the three things beside the road, skipping, switching it off, and layout.
module.exports = async (t) => {
  const p = await t.open({ ride: true });
  const r = await p.evaluate(async () => {
    const o = {}, wait = (ms) => new Promise((f) => setTimeout(f, ms)), until = async (f, ms = 6000) => { const e = performance.now() + ms; while (!f() && performance.now() < e) await wait(30); return !!f(); };
    const name = () => panel.querySelector(".tripName")?.textContent, btn = (text) => [...panel.querySelectorAll("button")].find((b) => !b.hidden && b.textContent.includes(text));
    const start = (day, place = "square") => { if (town) leaveVillage(true); s.day = day; s.t = 200; visitPlace(place); };
    const day = (n) => { let d = 60; while (d % 3 !== n || rain(d) || holidaysOn(d).length) d++; return d; };
    s.npc.who = {}; known("ลิน").n = 1; known("ครูแอน").n = 1;
    villageMap("square"); o.toggle = !!btn("ฉากปั่นจักรยาน: เปิด"); btn("ไปลานกิจกรรม").click();
    o.begins = !!trip && panel.open && !!town && name() === "หน้าบ้านเรา"; const clock = s.t; await wait(500); o.clock = s.t === clock; o.moves = trip.z > trip.near; o.kept = ride === 0 && !!town;
    // The whole way, pedalling fast.
    const names = new Set(); trip.fast = true; while (trip) { names.add(name()); await wait(40); trip && (trip.fast = true); if (names.size > 3) break; }
    o.three = names.size === 3 && !names.has(undefined); await wait(120); o.arrives = !trip && !panel.open && !!town && !document.body.classList.contains("onTrip");
    visitPlace("farm"); o.back = !!trip && trip.back && !town; btn("ข้าม").click(); await wait(80); o.home = !trip && !panel.open && s.x < 900;
    // Fishing at the canal: the road waits, then goes on.
    start(day(0)); tripShot(1); o.canal = name() === "เลียบคลอง"; s.energy = 80; s.inv.bag = []; const cast = btn("จอดตกปลา"); cast.click();
    o.fishing = !!panel.querySelector(".fishTrack") && panel.textContent.includes("ศาลาริมคลอง") && spotUsed("beach") === 1; const at = trip.z; await wait(300); o.waits = trip.z - at < 1.5;
    fishRun.id = "fish"; pullFish(fishRun.zone); o.fish = countItem("bag", "fish") === 1; panel.close(); await wait(80); o.resumes = !!trip && !!panel.querySelector(".tripView") && name() === "เลียบคลอง" && !btn("จอดตกปลา"); endTrip(); await wait(80);
    // Someone to greet and something to pick up, once a day.
    start(day(1)); s.npc.ride = [0, 0]; tripShot(1); const who = trip.offer?.who, had = s.rel[who] || 0; o.wave = !!who && !!btn("ทัก" + who); rideBell();
    o.greet = s.rel[who] === had + 1 && !panel.querySelector(".tripSay").hidden && panel.querySelector(".tripOffer").hidden; tripShot(2); o.once = !trip.offer; await wait(60); endTrip(); await wait(80);
    start(day(2)); s.inv.bag = []; tripShot(1); const id = trip.offer?.id; btn("เก็บของ").click(); o.forage = countItem("bag", id) === 1; tripShot(1); o.forageOnce = !trip.offer; panel.close(); await wait(80); o.esc = !trip && !!town;
    // Switched off, or from the neighbours' book.
    leaveVillage(true); villageMap("square"); btn("ฉากปั่นจักรยาน").click(); o.off = !rideOn() && !!btn("ฉากปั่นจักรยาน: ปิด"); btn("ไปลานกิจกรรม").click(); o.direct = !trip && !!town; leaveVillage(true); localStorage.baanNaRide = "1";
    s.t = 240; friendsBook("ครูแอน"); [...panel.querySelectorAll("button.primary")].pop().click(); o.book = !!trip; btn("ข้าม").click(); o.meets = await until(() => talkGoal === "ครูแอน" || panel.querySelector(".talkView")); if (panel.open) panel.close(); leaveVillage(true);
    return o;
  });
  for (const [k, ok] of Object.entries(r)) t.check(k, ok === true, r);
  await Promise.all([[1280, 720], [390, 844], [360, 640], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height }, ride: true });
    const bad = await q.evaluate(async () => {
      const out = []; s.day = 61; s.t = 200; known("ลิน").n = 1; visitPlace("square"); s.npc.ride = [0, 0]; s.energy = 90;
      for (const back of [false, true]) for (const id of Object.keys(rideShots)) {
        trip.back = back; trip.shots = [id, id, id]; tripShot(1); tripSay("ลิน: “ทดสอบข้อความยาวสักหน่อย จะได้รู้ว่าพอดีจอไหม วันนี้อากาศดีนะ” ♥ +1");
        const boxes = [...panel.querySelectorAll("button:not([hidden]),.tripBadge,.tripSay")].map((b) => [b.textContent.slice(0, 12), b.getBoundingClientRect()]);
        for (const [n, z] of boxes) if (z.left < 0 || z.right > innerWidth || z.top < 0 || z.bottom > innerHeight || z.height < 38) out.push(id + " " + n);
        for (let i = 0; i < boxes.length; i++) for (let j = 0; j < i; j++) { const a = boxes[i][1], b = boxes[j][1]; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push(id + " overlap " + boxes[i][0] + "/" + boxes[j][0]); }
        // The rider stays in the picture the whole way.
        const o = rideShots[id], v = rideView(o); for (const z of [rideNear(o), rideNear(o) + 6, 25, o.end]) { const [x, y] = v.at(roadBend(o, z) + trip.x, 0, z); if (x < 20 || x > innerWidth - 20 || y > innerHeight - 15) out.push([id, "rider", z, Math.round(x), Math.round(y)].join(" ")); }
      }
      endTrip(); return out;
    });
    t.check("fits " + width + "x" + height, !bad.length, bad.slice(0, 8));
  }));
  t.check("no page errors", !t.errors.length, t.errors);
};

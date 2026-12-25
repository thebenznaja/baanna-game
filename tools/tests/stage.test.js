// The game itself behind a talk: everyone cut out, the pair visible on every screen, and nothing left changed.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(async () => {
    const o = {}, load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
    // No portrait has a background: the corners at the top are clear and there is a figure in the middle.
    const el = shopEl("div"), e = document.createElement("canvas"), q = e.getContext("2d", { willReadFrequently: true }), bad = []; e.width = e.height = 100;
    for (const who of villagerNames) for (const mood of [0, 1, 2, 3, 4]) {
      talkBust(el, who, mood);
      const img = await load(el.style.backgroundImage.slice(5, -2)), [cols, rows] = el.style.backgroundSize.split(" ").map((n) => parseFloat(n) / 100), [x, y] = el.style.backgroundPosition.split(" ").map((n) => parseFloat(n) / 100);
      const w = img.naturalWidth / cols, h = img.naturalHeight / rows; q.clearRect(0, 0, 100, 100); q.drawImage(img, Math.round(x * (cols - 1)) * w, Math.round(y * (rows - 1)) * h, w, h, 0, 0, 100, 100);
      const a = (x, y) => q.getImageData(x, y, 1, 1).data[3];
      if (a(2, 2) > 10 || a(97, 2) > 10 || a(50, 80) < 250) bad.push([who, mood, a(2, 2), a(97, 2), a(50, 80)].join(" "));
    }
    o.cut = !bad.length || bad;
    // The loop keeps drawing while a talk is open, and only then.
    s.day = 40; s.t = 200; while (rain() || festivalOn()) s.day++; s.life.day = s.day; s.life.list = []; s.life.visit.done = 1;
    let n = 0; const real = drawStage; drawStage = (v) => { n++; return real(v); };
    storyScene("ลิน", "ทดสอบ", "dairy"); tell("ลิน", "ทดสอบ", 1, () => {}); for (let i = 0; i < 80 && n <= 3; i++) await new Promise((ok) => setTimeout(ok, 60)); o.moves = n > 3; endTalk();
    const m = n; await new Promise((ok) => setTimeout(ok, 200)); o.stops = n <= m + 1;
    return o;
  });
  for (const [k, ok] of Object.entries(r)) t.check(k, ok === true, r);
  await Promise.all([[1479, 731], [390, 844], [360, 640], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height } });
    const bad = await q.evaluate(async () => {
      const out = [], seen = {}, sprite = folkSprite, me = farmer, home = sevenAtHome, mark = (k) => { const m = g.getTransform(); (seen[k] ??= []).push([m.e * innerWidth / c.width, m.f * innerHeight / c.height, m.a * innerWidth / c.width]); };
      folkSprite = (who, now) => { mark(who); return sprite(who, now); }; farmer = (...a) => { mark("me"); return me(...a); }; sevenAtHome = (...a) => { mark(a[0]); return home(...a); };
      const state = () => JSON.stringify([s.x, s.y, s.t, fromX, fromY, walking, dir, facing, !!town, room, hall, queue, Object.keys(folk).sort().map((w) => [w, folk[w].place, folk[w].u, folk[w].seat]), W, H, talkCam, hall && [hallW, hallD]]);
      const look = (name) => {
        const was = state(); for (const k in seen) delete seen[k];
        draw(); if (state() !== was) out.push(name + ": something stayed changed");
        const box = panel.querySelector(".talkBox").getBoundingClientRect(), badge = panel.querySelector(".talkBadge").getBoundingClientRect(), pos = [seen[scene.who]?.[0], seen.me?.[0]];
        if (!pos[0] || !pos[1]) return out.push(name + ": missing " + Object.keys(seen));
        for (const [x, y, k] of pos) if (x < 20 || x > innerWidth - 20 || y > box.top + 2 || y - 80 * k < (innerWidth < 741 ? badge.bottom - 30 : 0)) out.push([name, x, y, k, box.top, badge.bottom].map((n) => (typeof n === "number" ? Math.round(n) : n)).join(" "));
        if (Math.abs(pos[0][0] - pos[1][0]) < 20) out.push(name + ": one over the other");
      };
      s.day = 40; s.t = 200; while (rain() || festivalOn()) s.day++; s.life.day = s.day; s.life.list = []; s.life.visit.done = 1;
      const all = (from) => { for (const at of Object.keys(townPlaces)) { const who = at.includes("a") ? "ลิน" : "ยายมา"; scene = null; storyScene(who, "ทดสอบ", at); tell(who, "ทดสอบ ทดสอบ ทดสอบ", 0, () => {}); look(from + ">" + at); scene.who = "บัว"; scene.pose = "greet"; draw(); endTalk(); } };
      all("farm"); room = 5; all("house"); room = -1; enterVillage("square"); all("village"); enterHall("clinic"); all("clinic"); leaveHall(true);
      for (const who of folkHere()) { townPut(...townNear(folk[who].u + 22, folk[who].v)); openTalk(who); look("live " + who); if (!stagePlans.get(scene).live) out.push(who + " is not live"); endTalk(); }
      leaveVillage(true); Object.assign(s.love, { who: "บัว", stage: 3 }); s.t = 930; room = 5; openTalk("บัว"); scene.title = ""; scene.at = "farm"; look("home"); endTalk(); room = -1; draw();
      return out;
    });
    t.check("the pair is seen " + width + "x" + height, !bad.length, bad.slice(0, 8));
  }));
  const wet = await t.open();
  t.check("rain and night come from the game", await wet.evaluate(() => {
    s.day = 40; while (!rain() || festivalOn()) s.day++; s.t = 200; enterVillage("market"); const who = folkHere()[0]; townPut(...townNear(folk[who].u + 22, folk[who].v)); openTalk(who); scene.title = "";
    const seen = [], plain = g.fillRect; g.fillRect = function (...a) { seen.push(String(g.fillStyle).slice(0, 16)); return plain.apply(g, a); }; draw(); const live = seen.includes("rgba(40, 70, 128"); seen.length = 0;
    scene = null; storyScene("ก้าน", "ทดสอบ", "star"); tell("ก้าน", "ทดสอบ", 0, () => {}); draw(); const told = !seen.includes("rgba(40, 70, 128"); endTalk(); return live && told;
  }));
};

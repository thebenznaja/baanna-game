// astra's seven women: sheets, poses, walking, moods of a couple, and the farmer's 89 px scale.
module.exports = async (t) => {
  const p = await t.open();
  await p.evaluate(async () => { for (const n of ["stand", "work", "greet", "gift", "love"]) { const i = townSheet("npc7_" + n); if (!i.complete) await new Promise((r) => (i.onload = i.onerror = r)); } });
  const r = await p.evaluate(async () => {
    const o = {}, women = Object.keys(loveStories), btns = () => [...panel.querySelectorAll(".talkButtons button")];
    o.sheets = [["stand", 8], ["work", 4], ["greet", 4], ["gift", 4], ["love", 6]].every(([n, c]) => townSheet("npc7_" + n).naturalWidth === c * 256 && townSheet("npc7_" + n).naturalHeight === 1568);
    o.heights = women.map((w) => villagers[w].h).join() === "84,85,84,86,87,89,86"; o.seven = women.every(isSeven) && villagerNames.filter(isSeven).length === 7;
    // Draw each picture alone and measure it.
    const size = (fn, k = 3) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 600, 600); g.save(); g.setTransform(k, 0, 0, k, 300, 450); fn(); g.restore(); const d = g.getImageData(0, 0, 600, 600).data; let a = 600, b = 0; for (let y = 0; y < 600; y++) for (let x = 0; x < 600; x++) if (d[(y * 600 + x) * 4 + 3] > 150) { a = Math.min(a, y); b = Math.max(b, y); break; } return [(450 - a) / k, (b - 450) / k]; };
    const bad = [];
    for (const who of women) for (let d = 0; d < 8; d++) for (const now of [0, 130, 260, 390]) { const [up, down] = size(() => { if (!sevenWalk(who, d, now)) bad.push("no walk"); }); if (Math.abs(up - villagers[who].h) > 5 || down > 5) bad.push([who, d, now, up, down].join(" ")); }
    for (const who of women) for (const name of ["wave", ...Object.keys(sevenPoses)]) { const [up, down] = size(() => sevenPose(name, who, 1500)); if (Math.abs(up - villagers[who].h) > 13 || down > 4) bad.push([who, name, up, down].join(" ")); }
    o.poses = !bad.length || bad.slice(0, 6);
    s.shirtOff = false; ride = null; dir = 1; o.farmer = []; o.stands = []; const toolWas = tool; tool = 6;
    for (const outfit of [0, 1]) { s.outfit = outfit; o.stands.push(size(farmer).map((n) => Math.round(n))); }
    tool = toolWas; s.outfit = 0; o.farmer = (Math.abs(o.stands[0][0] + o.stands[0][1] - 89) <= 2 && o.stands[1][0] + o.stands[1][1] >= 80) || o.stands; delete o.stands;
    // Presents and answers choose a pose, in the talk and on the map.
    s.day = 40; s.t = 200; while (rain() || festivalOn()) s.day++; enterVillage("market"); const who = "เหมย"; known(who).n = 1; known(who).day = s.day; s.rel[who] = 90; s.inv.bag = []; addItem("bag", villagers[who].love[0], 1);
    openTalk(who); o.quiet = !panel.querySelector(".talkSd"); btns().find((b) => b.textContent.includes("ให้ของ")).click(); panel.querySelector(".giftBtn").click();
    o.gift = !!panel.querySelector(".talkSd.moved") && folk[who].pose === "moved"; btns()[0].click(); o.cleared = !panel.querySelector(".talkSd"); endTalk();
    o.answers = answerPose("บัว", 2) === "greet" && answerPose("เหมย", 2) === "shy" && answerPose("บัว", 1) === "" && answerPose("บัว", -1) === "sulk" && answerPose("เหมย", -1) === "sad";
    // A couple's moods: once a day, no hearts.
    Object.assign(s.love, { who: "มะลิ", stage: 1, since: s.day - 9, seen: ["มะลิ:confess"] }); s.rel["มะลิ"] = 100; Object.assign(known("มะลิ"), { n: 3, day: s.day - 5, ev: [0, 1, 2] }); s.npc.who[who].gift = 0;
    const text = () => panel.querySelector(".talkBox p").textContent; openTalk("มะลิ"); o.sulk = text() === loveWords["มะลิ"].sulk && !!panel.querySelector(".talkSd.sulk");
    for (let i = 0; i < 3; i++) btns()[0].click(); o.then = !!panel.querySelector(".asking") && s.rel["มะลิ"] === 100; endTalk(); o.once = coupleMood("มะลิ") === "";
    s.day++; known("มะลิ").day = s.day - 1; s.npc.who[who].gift = s.day - 1; o.jealous = coupleMood("มะลิ") === "jealous"; s.npc.who[who].gift = s.day - 3; o.calm = coupleMood("มะลิ") === ""; o.others = coupleMood("เหมย") === "";
    breakUp(); o.leave = !s.love.stage && text() === loveWords["มะลิ"].sad && !!panel.querySelector(".talkSd.sad"); btns()[0].click(); o.closed = !panel.open;
    scene = null; playStory("ลิน", "confess", () => { endTalk(); }); for (let i = 0; i < 12 && !panel.querySelector(".asking"); i++) btns()[0].click(); btns()[0].click(); o.accept = !!panel.querySelector(".talkSd.accept"); btns()[0].click(); btns()[0].click();
    o.words = women.every((w) => ["sulk", "jealous", "sad", "why", "ok"].every((k) => loveWords[w][k]));
    leaveVillage(true); return o;
  });
  for (const [k, ok] of Object.entries(r)) t.check(k, ok === true, r);
  const saved = await p.evaluate(() => { s.love.mind = 12; commitSave(); return localStorage.baanNaPlay11; });
  const p2 = await t.open({ save: saved });
  t.check("saves", await p2.evaluate(() => s.love.mind === 12));
  await Promise.all([[1280, 720], [390, 844], [360, 640], [844, 390]].map(async ([width, height]) => {
    const q = await t.open({ viewport: { width, height } });
    const bad = await q.evaluate(async () => {
      const out = [];
      for (const who of Object.keys(loveStories)) for (const name of Object.keys(sevenPoses)) {
        scene = { who, log: [], gain: 0, mood: 0, place: "x", at: "market", pose: name }; tell(who, "ทดสอบ", 0, () => {});
        const el = panel.querySelector(".talkSd"); el.style.animation = "none"; const z = el.getBoundingClientRect(), b = panel.querySelector(".talkBox").getBoundingClientRect(), top = panel.querySelector(".talkTop").getBoundingClientRect();
        if (z.left < 0 || z.right > innerWidth || z.top < top.bottom - 45 || z.width < 60 || z.bottom > b.top + 20) out.push([who, name, Math.round(z.top), Math.round(z.bottom), Math.round(b.top)].join(" "));
        endTalk();
      }
      return out;
    });
    t.check("figure fits " + width + "x" + height, !bad.length, bad.slice(0, 5));
  }));
  t.check("no page errors", !t.errors.length, t.errors);
};

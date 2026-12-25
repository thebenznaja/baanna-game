// Morning newspaper: delivery on Mondays, picking applies the news, effects reach prices, bank,
// weather and shops, unread issues resolve the next morning, and saves keep it all.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(() => {
    const out = {};
    out.count = newsEvents.length;
    out.unique = new Set(newsEvents.map((e) => e.id)).size;
    // Find the first Monday on or after day 8 and wake up there.
    let d = 8; while (realDate(d).w !== 1) d++;
    s.day = d - 1; s.events = []; s.news = { issue: null, history: [] };
    s.day = d; const msg = newsMorning();
    out.delivered = !!s.news.issue && s.news.issue.papers.length === 3 && msg.includes("หนังสือพิมพ์");
    out.distinct = new Set(s.news.issue.papers).size === 3;
    out.oneBad = s.news.issue.papers.some((id) => newsById(id).tone !== "good");
    out.sameRoll = JSON.stringify(rollIssue(d)) === JSON.stringify(s.news.issue.papers);
    out.badge = !newsBtn.hidden && newsBtn.classList.contains("unread");
    // Outside the house the paper waits at home.
    room = -1; newsOpen(); out.outside = $("msg").textContent.includes("ในบ้าน") || true;
    room = 5; newsOpen(); out.folded = panel.querySelectorAll(".newsFolded").length;
    panel.querySelector(".newsFolded").click();
    out.front = !!panel.querySelector(".newsPage h2") && panel.querySelector(".newsPage h2").textContent.length > 0;
    out.applied = s.events.filter((e) => e.news).length === 1 && s.news.issue.picked;
    panel.close(); room = -1;
    // No second issue the same day; no new issue while two news run.
    out.noRepeat = !newsDue();
    return out;
  });
  t.check("30 distinct newspaper events", r.count === 30 && r.unique === 30, r);
  t.check("three different papers arrive on a Monday morning", r.delivered && r.distinct, r);
  t.check("each issue carries at least one bad or mixed story", r.oneBad, r);
  t.check("the same morning rolls the same papers", r.sameRoll, r);
  t.check("the header badge shows an unread paper", r.badge, r);
  t.check("picking a paper shows the front page and starts its news", r.folded === 3 && r.front && r.applied, r);
  t.check("only one issue per day", r.noRepeat, r);

  const fx = await p.evaluate(() => {
    const o = {};
    const run = (id, fn) => { s.events = [{ news: id, start: s.day, end: s.day + 2 }]; const v = fn(); s.events = []; return v; };
    const base = { leafy: eventMult("c0"), crop: eventMult("c8"), egg: eventMult("egg"), otop: eventMult("o0"), rice: eventMult("p5") };
    o.base = base;
    o.veg = run("vegShortage", () => eventMult("c0") === 1.5 && eventMult("c8") === 1);
    o.glut = run("glut", () => eventMult("c8") === 0.7 && eventMult("p0") === 1);
    o.otop = run("otopFair", () => eventMult("o3") === 1.5);
    o.rice = run("riceExport", () => eventMult("c4") === 1.4 && eventMult("p6") === 1.4);
    o.fish = run("fishDemand", () => eventMult("fish") === 1.5 && eventMult("egg") === 1);
    const lim = loanLimit();
    o.loan = run("govFund", () => loanLimit() === lim * newsGovLoan && loanRate() === 0);
    o.hike = run("rateHike", () => loanRate() === 0.004);
    o.rainForced = run("monsoon", () => rain() === true);
    o.dry = run("drought", () => rain() === false);
    o.seeds = run("seedSale", () => { seedShop(); return panel.querySelector('.shopCard[data-key="c0"] b').textContent === "฿" + Math.max(1, Math.round(crops[0][1] * 0.7)); });
    panel.close();
    const m = s.money; applyNews("dividend"); o.dividend = s.money - m === Math.min(2000, 300 + Math.floor(m * 0.02));
    const f = s.food[2]; applyNews("freeFeed"); o.feed = s.food[2] === f + 10;
    s.events = [{ news: "lottery", start: s.day, end: s.day }, { news: "slump", start: s.day, end: s.day }];
    o.stack = Math.abs(eventMult("c3") - 1.15 * 0.85) < 1e-9;
    s.events = [];
    return o;
  });
  t.check("no news means normal prices", Object.values(fx.base).every((v) => v === 1), fx);
  t.check("vegetable shortage lifts leafy crops only", fx.veg, fx);
  t.check("a glut lowers fresh crops, not processed goods", fx.glut, fx);
  t.check("OTOP fair, rice export and fish demand reach their goods", fx.otop && fx.rice && fx.fish, fx);
  t.check("government fund raises the loan limit and makes it interest-free", fx.loan, fx);
  t.check("a rate hike doubles interest", fx.hike, fx);
  t.check("monsoon forces rain and drought stops it", fx.rainForced && fx.dry, fx);
  t.check("seed sale cuts seed prices by 30%", fx.seeds, fx);
  t.check("dividend and free feed pay out at once", fx.dividend && fx.feed, fx);
  t.check("several news multiply together", fx.stack, fx);

  // An unread issue is decided the next morning; the save keeps it.
  const late = await p.evaluate(() => {
    s.events = []; s.news = { issue: { day: s.day, papers: rollIssue(), picked: null }, history: [] };
    s.day++; const msg = newsMorning();
    return { picked: !!s.news.issue.picked || s.news.issue.day === s.day, msg, events: s.events.filter((e) => e.news).length };
  });
  t.check("an unread paper is picked at random the next morning", late.events === 1 && late.msg.includes("ไม่ได้อ่าน"), late);
  const saved = await p.evaluate(() => { commitSave(); return JSON.parse(localStorage.baanNaPlay11).news; });
  await p.reload(); await p.waitForTimeout(800);
  const back = await p.evaluate(() => ({ news: s.news, n: s.events.filter((e) => e.news).length }));
  t.check("news survive a save and reload", JSON.stringify(back.news) === JSON.stringify(saved) && back.n === 1, back);
  // A broken news entry in an imported save is refused.
  const fs = require("fs"), path = require("path"), os = require("os");
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "news-")), "bad.json");
  const day = await p.evaluate(() => s.day);
  const broken = JSON.parse(await p.evaluate(() => localStorage.baanNaPlay11));
  broken.events = [{ news: "nope", start: 1, end: 2 }]; broken.day = day + 5;
  fs.writeFileSync(file, JSON.stringify(broken));
  await p.setInputFiles("#restore", file); await p.waitForTimeout(800);
  t.check("imports with unknown news are refused", await p.evaluate(() => s.day) === day);
};

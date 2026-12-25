// Villager orders, festival contests, the morning summary and the easier first season.
module.exports = async (t) => {
  const p = await t.open();
  const o = await p.evaluate(() => {
    const r = {};
    r.first = s.orders.list.length === 1 && s.orders.list[0].g === "C" && s.orders.list[0].id[0] === "c";
    const first = s.orders.list[0];
    r.starterPay = first.pay >= Math.round(itemBase(first.id) * first.n * 3.2 * 0.99);
    // Not enough: refused, nothing taken.
    const m = s.money;
    r.refused = !deliverOrder(first) && s.money === m;
    // Enough in the store counts too.
    addItem("store", first.id, first.n, "B");
    r.delivered = deliverOrder(first) && s.money === m + first.pay && countItem("store", first.id) === 0 && s.rel[first.who] === 5;
    // Grade below the order's grade does not count.
    s.day = 40;
    s.orders.list = [];
    const o2 = makeOrder(); o2.g = "A";
    addItem("bag", o2.id, o2.n, "B");
    r.lowGrade = orderHave(o2) === 0;
    addItem("bag", o2.id, o2.n, "S");
    r.highGrade = orderHave(o2) === o2.n;
    // Mornings fill up to three orders and drop late ones with a friendship cost.
    s.rel[o2.who] = 10; o2.due = s.day - 1;
    const text = ordersMorning();
    r.late = !s.orders.list.includes(o2) && s.rel[o2.who] === 7 && text.includes("หมดเวลา");
    for (let i = 0; i < 5; i++) ordersMorning();
    r.max = s.orders.list.length === 3;
    r.distinct = new Set(s.orders.list.map((x) => x.id)).size === 3;
    // The computer lists the app.
    computerMenu();
    r.app = [...panel.querySelectorAll(".deskApp b")].some((b) => b.textContent.includes("ใบสั่งของ"));
    ordersApp();
    r.rows = panel.querySelectorAll(".row").length >= 4;
    panel.close();
    return r;
  });
  t.check("a new farm starts with one starter order for a crop", o.first, o);
  t.check("starter orders pay double", o.starterPay, o);
  t.check("an order without the goods is refused", o.refused, o);
  t.check("delivering from the store pays and raises friendship", o.delivered, o);
  t.check("lower grades do not count; higher grades do", o.lowGrade && o.highGrade, o);
  t.check("late orders expire and cost friendship", o.late, o);
  t.check("up to three different orders at once", o.max && o.distinct, o);
  t.check("the computer has the orders app", o.app && o.rows, o);

  const c = await p.evaluate(() => {
    const r = {};
    const songkran = contestDefs.find((x) => x.id === "songkran");
    s.day = 1;
    const day = contestDay(songkran);
    r.date = realDate(day).m === 3 && realDate(day).d === 13;
    // Announced 14 days ahead.
    s.day = day - contestAnnounce;
    r.announce = judgeContests().includes("สงกรานต์");
    // Enter the best three fruit; other items are ignored.
    s.inv.bag = []; s.inv.store = [];
    addItem("bag", "c6", 2, "S"); addItem("bag", "c6", 3, "C"); addItem("bag", "c0", 5, "S"); addItem("bag", "banana", 1, "A");
    r.entered = enterContest(songkran, day).includes("3");
    const entry = s.contests.entries[contestKey(songkran, day)];
    r.best = contestScore(entry) === 13 && countItem("bag", "c6", "S") === 0 && countItem("bag", "c0") === 5;
    // Withdraw and enter again.
    withdrawContest(songkran, day);
    r.back = countItem("bag", "c6", "S") === 2 && countItem("bag", "banana") === 1;
    enterContest(songkran, day);
    // Judged on the holiday morning.
    const m = s.money; s.day = day;
    const text = judgeContests();
    const res = s.contests.results.at(-1);
    r.judged = text.includes("สงกรานต์") && res.id === "songkran" && s.money - m === contestPrizes[res.place];
    r.once = judgeContests() === "" || !judgeContests().includes("🏆");
    // Too late to enter on the day.
    r.late = enterContest(songkran, day) === "หมดเวลาส่งแล้ว";
    r.rivals = rivalScores(songkran, day).every((x) => x.score >= 3 && x.score <= 15);
    s.day = day - 20; contestsApp();
    r.app = panel.textContent.includes("สงกรานต์");
    panel.close();
    return r;
  });
  t.check("Songkran contest falls on 13 April", c.date, c);
  t.check("contests are announced 14 days ahead", c.announce, c);
  t.check("entering picks the best three fitting items", c.entered && c.best, c);
  t.check("an entry can be withdrawn back to the bag", c.back, c);
  t.check("judging on the holiday pays the prize once", c.judged && c.once, c);
  t.check("no entries on the contest day", c.late, c);
  t.check("rival scores stay in range", c.rivals, c);
  t.check("the contest app lists the coming festival", c.app, c);

  const e = await p.evaluate(() => {
    const r = {};
    s.day = 10; s.supply = { 0: 48 };
    r.early = supplyFactor(0) === 0.85;
    s.day = 40;
    r.later = supplyFactor(0) === 0.7;
    // Summary after sleeping in bed.
    s.day = 20; s.ledger = { day: 20, money: s.money }; s.money += 250;
    sleepDay();
    r.summary = panel.open && panel.classList.contains("daySummary") && panel.textContent.includes("เงินเพิ่ม ฿250");
    panel.close();
    return r;
  });
  e.cleared = await p.evaluate(() => new Promise((ok) => setTimeout(() => ok(!panel.classList.contains("daySummary")), 50)));
  t.check("the first 30 days absorb twice the sales before prices drop", e.early && e.later, e);
  t.check("waking up shows the day summary", e.summary && e.cleared, e);

  const saved = await p.evaluate(() => { commitSave(); return JSON.parse(localStorage.baanNaPlay11); });
  await p.reload(); await p.waitForTimeout(800);
  const back = await p.evaluate(() => ({ o: s.orders.list.length, rel: s.rel, res: s.contests.results.length }));
  t.check("orders, friendship and contest results survive a reload",
    back.o === saved.orders.list.length && JSON.stringify(back.rel) === JSON.stringify(saved.rel) && back.res === saved.contests.results.length, back);
};

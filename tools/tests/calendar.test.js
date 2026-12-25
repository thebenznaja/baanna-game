// The village calendar (design 9.8): what it shows is what the game does, reminders, and layout.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}, q = (x) => panel.querySelector(x), all = (x) => [...panel.querySelectorAll(x)];
    const has = (d, tag) => dayEvents(d).some((e) => e.tag === tag);
    calendarMenu();
    o.two = all(".calCell").length === 14 && all(".calCell.today").length === 1;
    const month = all(".calTabs button")[1]; month.click();
    o.month = all(".calCell").length === 28 && q(".calBanner h2").textContent.includes("กุมภาพันธ์");
    q(".calBanner button[aria-label=เดือนถัดไป]").click();
    o.next = all(".calCell").length === 31 && q(".calCell").textContent.startsWith("1");
    // 1 March 2026 is a Sunday, so it has no blanks before it.
    o.weekday = q(".calDays").children[7] === q(".calCell");
    all(".calActions button").find((b) => b.textContent === "วันนี้").click();
    o.back = all(".calCell").length === 14;
    // Real dates: Songkran and its contest on 13 April.
    let d = s.day; while (!(realDate(d).m === 3 && realDate(d).d === 13)) d++;
    o.songkran = has(d, "สงกรานต์") && has(d, "ประกวด") && has(d + 2, "สงกรานต์") && !has(d + 1, "ประกวด");
    s.loan = { principal: 100, interest: 0, taken: s.day, due: s.day + 5 };
    o.loan = has(s.day + 5, "ครบหนี้");
    s.orders.list = [{ id: "c0", who: "เฮียชัย", g: "C", n: 3, due: s.day + 2, pay: 90, from: s.day }];
    o.order = has(s.day + 2, "ส่งของ");
    // A forecast harvest comes true when the plant is watered every day.
    const crop = crops.findIndex((_, i) => inSeason(i) && crops[i][3] <= 6);
    s.tiles["9,9"] = { kind: "plant", id: crop, age: 0, wet: false, planted: s.day };
    const due = [...harvestForecast().keys()][0], plant = s.tiles["9,9"];
    o.forecast = due === s.day + crops[crop][3];
    // Mark tomorrow-but-one and check the two mornings.
    s.food = [50, 50, 50, 50, 50];
    calendarMenu();
    all(".calCell")[2].click();
    all(".calActions button").find((b) => b.textContent.includes("ตั้งเตือน")).click();
    o.star = s.remind.length === 1 && all(".calCell")[2].textContent.includes("★");
    panel.close();
    const morning = () => { plant.wet = true; sleepDay(); const x = panel.textContent; panel.close(); return x; };
    o.before = morning().includes("★ เตือน: พรุ่งนี้ ใบสั่งของเฮียชัย");
    o.onDay = morning().includes("★ เตือน: วันนี้ ใบสั่งของเฮียชัย");
    o.after = !morning().includes("★") && !s.remind.length;
    while (s.day < due) morning();
    o.ripe = plant.age >= harvestDays(plant) && has(s.day, "เก็บเกี่ยว");
    // A pregnancy's date is the morning the baby arrives.
    atComputer = true; s.money = 99999; const hen = buyAnimal(0, "f"); atComputer = false;
    hen.days = 40; hen.preg = { since: s.day, due: s.day + 3, father: 1 };
    o.birthMark = has(s.day + 3, "คลอด");
    const n = residents(0).length, dueDay = s.day + 3;
    while (s.day < dueDay - 1) morning();
    o.birth = residents(0).length === n; morning(); o.birth &&= residents(0).length === n + 1;
    if (room >= 0) leave();
    goToDesk(); o.desk = room === 5; leave();
    // A year of pages has no broken text.
    calendarMenu(); all(".calTabs button")[1].click(); let text = "";
    for (let i = 0; i < 12; i++) { text += panel.textContent; q(".calBanner button[aria-label=เดือนถัดไป]").click(); }
    o.clean = !/undefined|NaN|\[object/.test(text);
    panel.close();
    return o;
  });
  for (const [k, name] of Object.entries({ two: "shows 14 days from today", month: "shows this month", next: "moves to the next month", weekday: "days sit under their weekday", back: "returns to today", songkran: "holiday and contest on the real date", loan: "loan due day", order: "order due day", forecast: "harvest forecast", star: "marks a reminder", before: "reminds the morning before", onDay: "reminds on the day", after: "drops past reminders", ripe: "forecast matches the real harvest", birthMark: "birth day is shown", birth: "birth happens on that day", desk: "leads to the house computer", clean: "a year without broken text" }))
    t.check(name, r[k], r);

  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => [0, 1].every((i) => { calendarMenu(); panel.querySelectorAll(".calTabs button")[i].click(); return panel.scrollWidth <= panel.clientWidth && [...panel.querySelectorAll(".calCell")].every((b) => b.scrollHeight <= b.clientHeight + 1); }));
    t.check("fits " + width + "×" + height, fit);
  }
};

// Bedtime summary (9.14), save slots, autosave and settings (9.15).
module.exports = async (t) => {
  let p = await t.open();
  const btn = `window.btn = (x) => [...document.querySelectorAll("#panel button, #title button")].find((b) => b.textContent === x);`;
  await p.evaluate(btn);
  const r = await p.evaluate(() => {
    const o = {}; const m0 = s.money;
    addItem("bag", "c5", 4, "B"); atComputer = true; const got = sellUnits("c5", "B", 4); logTrade("ขาย ข้าวโพด เกรด B", 4, got); save();
    s.money -= 100; logTrade("ซื้อ เมล็ดข้าวโพด", 2, -100); save(); atComputer = false; s.money += 70; save(); s.money += 30;
    rest(); const text = panel.textContent;
    o.bed = panel.querySelectorAll(".bookList .shopRow").length === 3 && text.includes("ข้าวโพด เกรด B × 4") && text.includes("อื่น ๆ");
    o.net = text.includes("สุทธิ " + (got ? "+" : "−") + baht(got)) && text.includes("เงินต้นวัน " + baht(m0)) && text.includes("คงเหลือ " + baht(s.money));
    o.awake = s.day === 1; o.pic = panel.querySelectorAll(".bookList .shopArt").length === 2;
    btn("บันทึกเกม").click(); panel.querySelector(".slot .kitGreen").click(); o.slot = slotData(0).day === 1 && !unsaved && panel.textContent.includes("บันทึกช่อง 1 แล้ว");
    btn("กลับไปสรุป").click(); btn("เข้านอน").click();
    o.slept = s.day === 2 && !!panel.querySelector(".morningView") && panel.textContent.includes("บันทึกอัตโนมัติแล้ว") && Object.keys(s.book).length === 0;
    o.auto = slotData(3).day === 2 && JSON.parse(localStorage.baanNaPlay11).day === 2 && !unsaved && !$("msg").textContent.startsWith("บันทึกแล้ว");
    btn("เริ่มวันใหม่").click();
    s.money = 7; saveApp(); [...panel.querySelectorAll(".slot .kitGreen")][1].click(); o.second = slotData(1).money === 7;
    // Settings.
    farmMenu(); const dark = panel.querySelector('[data-pref="dark"]'), big = panel.querySelector('[data-pref="big"]'), auto = panel.querySelector('[data-pref="auto"]');
    dark.click(); big.click(); auto.click(); o.prefs = document.body.classList.contains("pref-dark") && document.body.classList.contains("pref-big") && localStorage.baanNaPrefs.includes('"auto":false');
    btn("โหลดเกม").click(); o.load = panel.querySelectorAll(".slot").length === 4;
    return o;
  });
  for (const [k, name] of [["bed", "the bed shows the day's money by name"], ["net", "net, start and rest add up"], ["awake", "looking at it does not sleep"], ["pic", "goods have their picture"], ["slot", "saving to a slot saves the game"], ["slept", "going to bed starts the next morning's page"], ["auto", "autosave writes the game and the auto slot"], ["second", "slots are separate"], ["prefs", "settings apply and are kept"], ["load", "the load page lists four slots"]]) t.check(name, r[k], r);
  await p.evaluate(() => panel.querySelector(".slot .kitGreen").click());
  await p.waitForTimeout(1800); await p.waitForLoadState("load"); await p.evaluate(btn);
  const loaded = await p.evaluate(() => ({ day: s.day, prev: JSON.parse(localStorage.baanNaPlayPrev).money, big: document.body.classList.contains("pref-big"), auto: prefs.auto }));
  t.check("loading a slot brings that day back and keeps the other as backup", loaded.day === 1 && loaded.prev === 7, loaded);
  t.check("settings survive a reload", loaded.big && !loaded.auto, loaded);
  const title = await p.evaluate(() => { showTitle(); btn("โหลดเกม").click(); const n = document.querySelectorAll("#title .slot").length; showTitle(); btn("ตั้งค่า").click(); return { n, prefs: document.querySelectorAll("#title .prefRow").length }; });
  t.check("the title screen has the same load and settings", title.n === 4 && title.prefs === 3, title);
  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => [false, true].map((big) => { prefs.big = big; applyPrefs(); for (let i = 0; i < 12; i++) logTrade("ขาย ของชิ้นที่ชื่อยาวพอสมควร " + i, 3, 1200); for (let i = 0; i < 3; i++) localStorage[slotKey(i)] = JSON.stringify({ day: 300, money: 1234567, brand: "ไร่สุขสมบูรณ์ทวีทรัพย์", savedAt: 1 });
      return [() => bedtime(), () => saveApp(), () => slotsPanel(false), () => farmMenu(), () => morningSummary(100, false)].every((f) => { f(); const ok = panel.scrollWidth <= panel.clientWidth + 1; panel.close(); return ok; }); }));
    t.check("pages fit " + width + "×" + height + ", also with large text", fit.every(Boolean), fit);
  }
};

// Saving at the computer, delete save, old saves, import and undo, tab lock.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { fixture } = require("./lib");

module.exports = async (t) => {
  // Save only at the computer.
  let p = await t.open();
  const fresh = await p.evaluate(() => ({ unsaved, stored: !!localStorage.baanNaPlay11 }));
  t.check("new game starts unsaved", fresh.unsaved && !fresh.stored, fresh);
  await p.evaluate(() => { prefs.auto = false; s.money = 4321; save(); sleepDay(); });
  t.check("with autosave off, sleeping does not write the save", await p.evaluate(() => !localStorage.baanNaPlay11));
  const saved = await p.evaluate(() => { computerMenu(); saveApp(); [...panel.querySelectorAll("button")].find((b) => b.textContent === "บันทึก").click();
    return { money: JSON.parse(localStorage.baanNaPlay11).money, unsaved }; });
  t.check("the computer saves", saved.money === 4321 && !saved.unsaved, saved);
  await p.evaluate(() => { panel.close(); s.money = 99; save(); });
  await p.reload(); await p.waitForTimeout(1500);
  t.check("reload without saving returns to the last save", await p.evaluate(() => s.money) === 4321);
  await p.evaluate(() => { saveApp(); [...panel.querySelectorAll("button")].find((b) => b.textContent.includes("ลบเซฟ")).click(); });
  await p.waitForTimeout(1500);
  const wiped = await p.evaluate(() => ({ stored: !!localStorage.baanNaPlay11, day: s.day, money: s.money }));
  t.check("delete save starts over", !wiped.stored && wiped.day === 1, wiped);

  // Old saves from v0.26, v0.29 and v0.30 load, sleep and use tools.
  for (const name of ["save-v026.json", "save-v029.json", "save-v030.json"]) {
    const old = JSON.parse(fixture(name));
    old.materials = [4, 1, 2, 0, 3, 1]; old.store = [10, 0, 5, 0, 0, 2]; old.products = [3, 1]; old.bag.goods[0] = 7;
    p = await t.open({ save: old });
    const r = await p.evaluate(() => {
      const items = { mat: [...s.materials], store: [...s.store], prod: [...s.products], g0: bag.goods[0], hits: s.hits["4,11"] };
      sleepDay();
      s.x = 8; s.y = 9; tool = 8; perform(8, 10);
      return { ...items, day: s.day, json: Object.keys(JSON.parse(JSON.stringify(s))).filter((k) => ["materials", "store", "products"].includes(k)) };
    });
    t.check(name + " keeps items", JSON.stringify([r.mat, r.store, r.prod, r.g0]) === JSON.stringify([[4, 1, 2, 0, 3, 1], [10, 0, 5, 0, 0, 2], [3, 1], 7]), r);
    t.check(name + " keeps a half-felled tree", r.hits === 1, r.hits);
    t.check(name + " saves without the old arrays", r.json.length === 0, r.json);
  }

  // Import, undo import, refuse a broken file.
  p = await t.open();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "baanna-"));
  const good = path.join(dir, "good.json"), bad = path.join(dir, "bad.json");
  const day77 = await p.evaluate(() => { s.day = 77; commitSave(); return localStorage.baanNaPlay11; });
  const imported = JSON.parse(day77); imported.day = 33;
  fs.writeFileSync(good, JSON.stringify(imported));
  const broken = JSON.parse(fixture("save-v029.json")); broken.sites = ["x"];
  fs.writeFileSync(bad, JSON.stringify(broken));
  await p.setInputFiles("#restore", good); await p.waitForTimeout(2000); await p.waitForLoadState("load");
  t.check("import replaces the game", await p.evaluate(() => s.day) === 33);
  await p.evaluate(() => restorePrevious()); await p.waitForTimeout(2000); await p.waitForLoadState("load");
  t.check("undo import brings the old save back", await p.evaluate(() => s.day) === 77);
  await p.setInputFiles("#restore", bad); await p.waitForTimeout(800);
  t.check("a broken file is refused", await p.evaluate(() => s.day) === 77);

  // Tab lock: the newest tab owns the save; the old one stops and cannot write.
  const ctx = p.context();
  await p.evaluate(() => { s.money = 4321; });
  const p2 = await ctx.newPage();
  p2.on("dialog", (d) => d.accept());
  await p2.goto(t.url); await p2.waitForTimeout(2500);
  const locked = await p.evaluate(() => [saveBlocked, !!document.querySelector("#tabLock[open]")]);
  t.check("the older tab locks", locked[0] && locked[1], locked);
  await p.evaluate(() => commitSave());
  t.check("the locked tab cannot save", await p2.evaluate(() => JSON.parse(localStorage.baanNaPlay11).money) !== 4321);
};

// Only females give eggs and milk; illness and medicine; Na Piak's shop page.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}, rnd = Math.random; s.money = 50000; s.buildLv[0] = 2; atComputer = true;
    const hen = buyAnimal(0, "f"), cock = buyAnimal(0, "m"); atComputer = false;
    for (const a of [hen, cock]) { a.days = 40; a.love = 60; a.born = -40; a.fed = s.day; }
    enter(0); selectAnimal(cock); care("collect"); o.male = countItem("bag", "egg") === 0 && ![...$("care").querySelectorAll("button")].some((b) => b.textContent === "เก็บไข่");
    petsPage(cock); o.maleShelf = ![...panel.querySelectorAll("button")].some((b) => b.textContent === "เก็บไข่"); panel.close();
    selectAnimal(hen); care("collect"); o.female = countItem("bag", "egg") === 1;
    // Illness.
    o.grace = sickChance(hen, 0) === 0; s.day = 40; hen.fed = cock.fed = 40; hen.born = cock.born = 1;
    const calm = sickChance(hen, 0); hen.fed = 0; o.hungry = sickChance(hen, 0) > calm + 0.03; hen.vitamin = 45; o.vitamin = sickChance(hen, 0) < 0.04; delete hen.vitamin;
    Math.random = () => 0; healthNight(); o.one = sickPets().length === 1; for (const a of sickPets()) delete a.sick;
    Math.random = () => 0.999; hen.fed = 40; hen.sick = { k: 0, since: 40, cure: 0 };
    hen.got = 0; care("collect"); o.noEgg = countItem("bag", "egg") === 1; o.half = animalPrice(hen, 0) < animalPrice({ ...hen, sick: undefined }, 0) * 0.55;
    o.none = giveMedicine(hen).includes("ไม่มี"); addItem("bag", "v0", 2); addItem("bag", "v3", 1);
    petsPage(hen); [...panel.querySelectorAll("button")].find((b) => b.textContent === "ให้ยา").click(); o.dose = hen.sick.cure === 40 && countItem("bag", "v0") === 1; panel.close();
    healthNight(); s.day++; o.cured = !hen.sick && s.breedNews.includes("หายป่วย");
    s.trade.vet = { xp: 40, lesson: 0, job: 0, n: 0 }; hen.sick = { k: 0, since: 41, cure: 0 }; giveMedicine(hen); o.vet = !hen.sick;
    cock.sick = { k: 2, since: s.day, cure: 0 }; const love = cock.love; for (let i = 0; i < 6; i++) { healthNight(); s.day++; } o.self = !cock.sick && cock.love < love;
    hen.love = cock.love = 80; hen.sick = { k: 1, since: s.day, cure: 0 }; hen.fed = cock.fed = s.day; hen.pair = 5; breedingNight(); o.breed = !hen.preg;
    giveVitamin(hen); o.vit = residents(0).every((q) => q.vitamin === s.day + 9) && s.energy <= maxEnergy();
    leave(); Math.random = rnd;
    // Shop.
    const btn = (x) => [...panel.querySelectorAll(".shopBill button")].find((b) => b.textContent.startsWith(x)), text = () => panel.textContent;
    atComputer = true; animalShop("", 0, "a2"); btn("♂").click(); const m = s.money; btn("ซื้อตัวผู้").click(); o.buy = residents(2).at(-1).sex === "m" && s.money === m - costs[2];
    animalShop("", 1, "v1"); btn("+").click(); const c = s.money; btn("ซื้อ").click(); o.med = countItem("bag", "v1") === 2 && s.money === c - 80;
    animalShop("", 1, "feed0"); const f = s.food[0]; btn("+5").click(); btn("ซื้อ").click(); o.feed = s.food[0] === f + 5;
    animalShop("", 1, "call"); btn("เรียก").click(); o.call = hen.sick.cure === s.day && !storeItems().includes("call");
    animalShop("", 2, "p" + s.pets.indexOf(cock)); btn("ขาย").click(); const w = s.money, price = animalPrice(cock, 0); shopConfirm.querySelector(".primary").click(); o.sell = s.money === w + price && !s.pets.includes(cock);
    animalShop("", 3); o.eggs = shop.tab === 1 && shop.filter === "animal"; panel.close(); o.logged = s.trades.length >= 5;
    commitSave(); return o;
  });
  for (const [k, name] of [["male", "a cock gives no egg"], ["maleShelf", "his page has no egg shelf"], ["female", "a hen does"], ["grace", "no illness in the first ten days"], ["hungry", "missed meals raise the risk"], ["vitamin", "vitamins lower it"], ["one", "at most one falls ill a night"], ["noEgg", "no eggs while ill"], ["half", "ill animals sell for half"], ["none", "treatment needs the right medicine"], ["dose", "medicine is given from the animal's page"], ["cured", "well the next morning"], ["vet", "a level 2 vet cures at once"], ["self", "gets well alone after six days, with less love"], ["breed", "ill animals do not breed"], ["vit", "vitamins last ten days"], ["buy", "the shop sells the chosen sex"], ["med", "medicine is bought by number"], ["feed", "feed is bought by number"], ["call", "Na Piak treats all ill animals"], ["sell", "selling asks first"], ["eggs", "eggs and milk open the farm shop"], ["logged", "trades are in the history"]]) t.check(name, r[k], r);

  // An old farm with only male hens keeps its eggs once.
  p = await t.open({ save: await p.evaluate(() => { delete s.femaleOnly; for (const a of residents(0)) a.sex = "m"; return JSON.stringify(s); }) });
  t.check("an old farm without a hen gets one", await p.evaluate(() => residents(0).filter((a) => a.sex === "f").length === 1));
  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => { s.buildLv = [3, 3, 3, 3, 3, 3, 3]; s.money = 99999; atComputer = true; for (const i of penKinds) while (buyAnimal(i)); s.pets[3].sick = { k: 0, since: 1, cure: 0 };
      return [0, 1, 2].map((tab) => { animalShop("", tab, ""); return panel.scrollWidth <= panel.clientWidth && [...panel.querySelectorAll(".shopCard")].every((c) => c.scrollHeight <= c.clientHeight + 1); }); });
    t.check("the shop fits " + width + "×" + height, fit.every(Boolean), fit);
  }
};

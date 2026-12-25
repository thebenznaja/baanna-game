// The farm animals page (design 9.5): care in the pen, yard walks, produce, names and layout.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}, q = (x) => panel.querySelector(x);
    const btn = (text) => [...panel.querySelectorAll(".skillPaper button")].find((b) => b.textContent.startsWith(text));
    s.money = 99999; s.buildLv[0] = 2; atComputer = true;
    const hen = buyAnimal(0, "f"), chick = buyAnimal(0, "m"), cow = buyAnimal(2, "f"); atComputer = false;
    for (const a of [hen, cow]) { a.days = 40; a.love = 74; }
    s.food = [2, 1, 5, 5, 5];
    const pup = s.pets[3];
    petsPage();
    o.lists = panel.querySelectorAll(".petsView nav button").length === 4;
    petsPage(hen);
    o.away = !btn("เติมราง") && !btn("เก็บไข่") && !!btn("ไปที่");
    btn("ไปที่").click();
    o.went = room === 0 && panel.open && currentPet() === hen;
    o.noEggYet = btn("เก็บไข่").disabled;
    btn("เติมราง").click();
    o.fed = hen.fed === s.day && hen.love === 81 && s.food[0] === 1 && btn("✓ เติมราง").disabled && !!q(".petSpark");
    btn("คุย").click(); btn("ลูบหัว").click();
    o.love = hen.love === 86;
    btn("✓ คุย").click(); o.onceADay = hen.love === 86;
    btn("เก็บไข่").click();
    o.egg = countItem("bag", "egg", "A") === 1 && btn("✓ เก็บแล้ว").disabled;
    btn("เติมทุกช่อง").click();
    o.all = chick.fed === s.day && s.food[0] === 0;
    petsPage(chick); o.pick = currentPet() === chick;
    btn("อุ้ม").click(); o.carry = carry && !panel.open;
    petsPage(hen); o.locked = currentPet() === chick && panel.textContent.includes("วางหรือหยุดจูงตัวเดิมก่อน");
    btn("วางลง").click(); o.putDown = !carry;
    panel.close(); leave();
    recall(3); petsPage(pup); btn("ออกสวน").click(); o.out = !!pup.yard;
    btn("จูง").click(); o.closes = !panel.open;
    petsPage(pup); btn("กลับโรงเรือน").click(); o.back = !pup.yard;
    renameAnimal(hen);
    const input = petRename.querySelector("input"), ok = petRename.querySelector(".primary");
    input.value = chick.name; ok.click(); o.taken = petRename.open && hen.name !== chick.name;
    input.value = "<b>แดง</b>"; ok.click(); petsPage(hen);
    o.renamed = !petRename.open && q(".skillPaper h2").textContent === "<b>แดง</b>" && !q(".skillPaper h2 b");
    o.clean = !panel.textContent.includes("undefined") && !panel.textContent.includes("NaN");
    panel.close();
    s.pets = []; petsPage(); o.none = !!q(".shopNone"); panel.close();
    return o;
  });
  for (const [k, name] of Object.entries({ lists: "lists every animal", away: "care needs the pen", went: "the button leads to that animal in its pen", noEggYet: "no egg before feeding", fed: "feeding uses one meal and adds love", love: "talking and petting add love", onceADay: "love for talking only once a day", egg: "the egg has the grade of the love score", all: "fills every trough that food allows", pick: "choosing on the page selects it in the pen", carry: "carrying closes the page", locked: "cannot switch while carrying", putDown: "puts it down", out: "lets it out", closes: "leading closes the page to walk", back: "calls it back", taken: "refuses a name used in the pen", renamed: "names are shown as plain text", clean: "no broken values", none: "says where to buy when there are none" }))
    t.check(name, r[k], r);

  const art = await p.evaluate(async () => Promise.all(petSheets.map((src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i.width === 768 && i.height === 512); i.onerror = () => ok(false); i.src = src; }))));
  t.check("portraits exist for four ages", art.every(Boolean), art);

  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => {
      s.buildLv = [3, 3, 3, 3, 3, 3, 3]; s.money = 99999; atComputer = true;
      for (const i of penKinds) while (buyAnimal(i));
      atComputer = false;
      return [0, 2, 3].every((i) => { enter(i); petsPage(); const ok = panel.scrollWidth <= panel.clientWidth && [...panel.querySelectorAll("nav button")].every((b) => b.scrollHeight <= b.clientHeight + 1); panel.close(); leave(); return ok; });
    });
    t.check("a full farm fits " + width + "×" + height, fit);
  }
};

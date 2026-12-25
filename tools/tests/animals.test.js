// Male and female animals, pregnancy, birth, naming, no repeat or kin pairs, selling.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(() => {
    s.money = 50000; s.buildLv[2] = 3; atComputer = true; healthNight = () => {};
    // A new farm starts with the puppy only, so the first cow is bought.
    const m1 = residents(2)[0] || buyAnimal(2, "m"); m1.sex = "m";
    const f1 = buyAnimal(2, "f");
    const care = () => { for (const c of residents(2)) { c.fed = s.day; c.love = 80; if (!c.unnamed && c.days < 30) c.days = 30; } };
    const run = (n) => { for (let d = 0; d < n; d++) { care(); sleepDay(); } };
    const out = { sexes: s.pets.every((p) => !p || p.sex === "m" || p.sex === "f") };
    run(4); out.pregnant = !!f1.preg && f1.preg.father === m1.id;
    run(16); out.born = residents(2).length === 3;
    const baby = residents(2).find((c) => c.unnamed);
    out.baby = !!baby && baby.motherId === f1.id && baby.fatherId === m1.id;
    if (baby) { baby.name = "ลูก1"; delete baby.unnamed; }
    run(16); out.repeatBlocked = !f1.preg;
    const m2 = buyAnimal(2, "m"); run(6); out.newMale = !!f1.preg && f1.preg.father === m2.id;
    const son = { id: 999, sex: "m", motherId: f1.id, fatherId: m1.id };
    const daughter = { id: 998, sex: "f", motherId: f1.id, fatherId: m1.id };
    const halfBrother = { id: 997, sex: "m", motherId: f1.id, fatherId: m2.id };
    out.kin = [canPair(f1, son), canPair(daughter, halfBrother), canPair({ id: 996, sex: "f" }, son)];
    const calf = residents(2).find((c) => c.name === "ลูก1");
    const before = s.money, n = residents(2).length;
    out.price = animalPrice(calf, 2);
    out.sold = sellAnimal(calf) === out.price && s.money - before === out.price && residents(2).length === n - 1;
    return out;
  });
  t.check("every animal has a sex", r.sexes);
  t.check("a fed, fond pair conceives after 4 nights", r.pregnant, r);
  t.check("the calf is born after 14 days with both parents recorded", r.born && r.baby, r);
  t.check("the same pair does not breed again", r.repeatBlocked);
  t.check("a new male can sire the next calf", r.newMale);
  t.check("no mother-son or half-sibling pairs; unrelated pairs are fine", JSON.stringify(r.kin) === "[false,false,true]", r.kin);
  t.check("animals sell at their price", r.sold, r);

  // Naming event on the first visit after a birth, not again after naming.
  const named = await p.evaluate(() => {
    const f = residents(2).find((c) => c.sex === "f");
    const b = baby(2); b.unnamed = true; b.sex = "f"; b.id = newPetId(); b.mother = f.name;
    s.pets[freeSlot(2)] = b;
    enter(2);
    const asked = panel.open && !!panel.querySelector(".nameInput");
    panel.querySelector(".nameInput").value = "มะพร้าว";
    [...panel.querySelectorAll("button")].find((x) => x.textContent === "ตั้งชื่อ").click();
    leave(); enter(2);
    return { asked, name: b.name, again: panel.open };
  });
  t.check("first visit asks for a name, and the name sticks", named.asked && named.name === "มะพร้าว" && !named.again, named);
};

// Bag slots, skills and charging, grades, fertilizer, water system, hunger and sleep.
module.exports = async (t) => {
  let p = await t.open();
  // Bag: full bag refuses a harvest without spending energy; the store takes and gives back.
  const bagr = await p.evaluate(() => {
    for (let i = 0; i < 25; i++) bag.goods[i] = bag.goods[i] + 1;
    const full = [s.inv.bag.length, roomFor("bag", "c30")];
    s.tiles["8,10"] = { kind: "plant", id: 30, age: 99 }; s.x = 8; s.y = 9; tool = 3;
    const e = s.energy; perform(8, 10);
    const refused = s.energy === e && s.tiles["8,10"].kind === "plant";
    for (let i = slotsOf("bag").length - 1; i >= 0; i--) moveUnit("bag", "store", i);
    perform(8, 10);
    return { full, refused, picked: bag.goods[30] === 1, stored: slotsOf("store").length > 0 };
  });
  t.check("a full bag refuses a harvest and costs nothing", bagr.full[0] === 20 && !bagr.full[1] && bagr.refused, bagr);
  t.check("after storing, the harvest goes in", bagr.picked && bagr.stored, bagr);

  // Grades from care, then fertilizer.
  const grade = await p.evaluate(() => {
    const grow = (opts) => {
      const k = "14,14"; delete s.nodes?.[k];
      s.tiles[k] = { kind: "plant", id: 20, age: 0, planted: s.day, ...startCare(opts.prep ? 10 : 0) };
      s.x = 14; s.y = 13;
      if (opts.fert) { addItem("bag", opts.fert, 1); s.fzSel = opts.fert; tool = 15; perform(14, 14); }
      let g = 0;
      while (s.tiles[k].age < harvestDays(s.tiles[k]) && g++ < 40) { if (opts.water && !rain()) { s.tiles[k].wet = true; s.tiles[k].hand = true; } sleepDay(); }
      for (let i = 0; i < (opts.late || 0); i++) sleepDay();
      return cropGrade(s.tiles[k]);
    };
    s.day = 4;
    return { cared: grow({ water: true }), dry: grow({}), late: grow({ water: true, late: 6 }), fert: grow({ water: true, fert: "fz1" }), organic: grow({ water: true, fert: "fz3" }) };
  });
  t.check("hand watering gives B, neglect gives C, late gives C", grade.cared === "B" && grade.dry === "C" && grade.late === "C", grade);
  t.check("15-15-15 lifts to A, bio-organic to S", grade.fert === "A" && grade.organic === "S", grade);

  // Charging with a real mouse hold: hoe level 5 works 3 tiles for 1 energy.
  p = await t.open();
  const at = await p.evaluate(() => {
    s.skills[9] = 300; s.energy = 100;
    for (const k of ["9,12", "10,12", "11,12", "12,12"]) { delete s.tiles[k]; delete s.nodes?.[k]; s.cleared[k] = 1; }
    s.x = 8; s.y = 12; camX = 8; camY = 12; equip(9);
    return [W / 2 + (9 - 12 - camX + camY) * 24, H / 2 + (9 + 12 - camX - camY) * 12, innerWidth / W, innerHeight / H];
  });
  await p.waitForTimeout(400);
  await p.mouse.move(at[0] * at[2], at[1] * at[3]); await p.mouse.down(); await p.waitForTimeout(1300); await p.mouse.up();
  await p.waitForFunction(() => ["9,12", "10,12", "11,12"].every((k) => s.tiles[k]?.kind === "soil"), null, { timeout: 4000 }).catch(() => {});
  const hoe = await p.evaluate(() => ({ soil: ["9,12", "10,12", "11,12"].filter((k) => s.tiles[k]?.kind === "soil").length, energy: s.energy }));
  t.check("a full charge hoes 3 tiles for 1 energy", hoe.soil === 3 && hoe.energy === 99, hoe);

  // Water: canal waters its neighbours, pipes reach 16 tiles, sprinkler upgrade with a kit.
  const water = await p.evaluate(() => {
    s.tiles["3,40"] = { kind: "ditch" };
    for (let x = 4; x < 22; x++) s.tiles[K(x, 40)] = { kind: "pipe" };
    flow();
    const reach = [s.tiles["19,40"].dist, !!s.tiles["20,40"].water];
    s.tiles["10,41"] = { kind: "sprinkler", lv: 1 };
    for (const k of ["9,42", "10,42", "11,42", "10,43"]) s.tiles[k] = { kind: "plant", id: 0, age: 0, planted: s.day, ...startCare() };
    flow();
    const lv1 = ["9,42", "10,42", "11,42"].every((k) => s.tiles[k].wet) && !s.tiles["10,43"].wet;
    s.kits.sprinklerUp = 1; s.x = 10; s.y = 40; tool = 14; perform(10, 41);
    [...panel.querySelectorAll("button")].find((b) => b.textContent.startsWith("ใส่ชุดอัปเกรด")).click();
    return { reach, lv1, lv2: s.tiles["10,41"].lv === 2 && s.tiles["10,43"].wet };
  });
  t.check("pipes carry water 16 tiles, not 17", water.reach[0] === 16 && !water.reach[1], water.reach);
  t.check("sprinkler waters 3×3, then 5×5 after an upgrade kit", water.lv1 && water.lv2, water);

  // Sleep and hunger.
  const rest = await p.evaluate(() => {
    const at = (time, passed) => { s.t = time; s.full = 60; sleepDay(passed); return s.energy; };
    const out = { early: at(600), late: at(1020), passOut: at(1080, true) };
    s.full = 10; s.t = 300; sleepDay(); out.hungry = s.energy;
    s.full = 20; out.rice = [eat(meals[0]), eat(meals[0]), s.full, freeRiceLeft()];
    return out;
  });
  t.check("bedtime decides energy: 100, 85, 60, hungry 80", rest.early === 100 && rest.late === 85 && rest.passOut === 60 && rest.hungry === 80, rest);
  t.check("two free bowls of rice a day", rest.rice[2] === 70 && rest.rice[3] === 0, rest.rice);
  t.check("no sleep buttons outside the bed", await p.evaluate(() => ![...document.querySelectorAll("button")].some((b) => /🌙 นอน/.test(b.textContent))));

  // Outdoor jar: a real click on the tall jar sprite drinks (it used to only react on hover).
  p = await t.open({ viewport: { width: 1280, height: 800 } });
  const spot = await p.evaluate(() => { const x = s.x + 1, y = s.y; s.tiles[K(x, y)] = { kind: "jar" }; s.energy = 50;
    const u = W / 2 + (x - y - camX + camY) * 24, v = H / 2 + (x + y - camX - camY) * 12;
    return [u * innerWidth / W, (v - 25) * innerHeight / H]; });
  await p.waitForTimeout(300);
  await p.mouse.move(spot[0], spot[1]); await p.waitForTimeout(300);
  t.check("hovering the jar does not drink", await p.evaluate(() => !sip));
  await p.mouse.click(spot[0], spot[1]); await p.waitForTimeout(3000);
  t.check("clicking the outdoor jar drinks +15", await p.evaluate(() => s.energy === 65), await p.evaluate(() => [s.energy, $("msg").textContent]));
};

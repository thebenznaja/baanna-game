// Seasons, felling and mid-hit saves, daily wild growth, bananas and moving trees, jars.
module.exports = async (t) => {
  let p = await t.open();
  // Season change on real dates (15→16 May, 15→16 Oct, 15→16 Feb): out-of-season crops wilt,
  // all-season crops stay. A new farm starts on 16 Feb, so the last days are 89, 242 and 365.
  const ends = await p.evaluate(() => [1, 90, 243].map((d) => d + seasonLength(d) - 1));
  t.check("seasons are 89, 153 and 123 days", ends.join() === "89,242,365", ends);
  for (const d of ends) {
    const r = await p.evaluate((d) => {
      s.day = d;
      s.tiles["5,9"] = { kind: "plant", id: [5, 13, 20][season()], age: 0, planted: d - 2, wet: true };
      s.tiles["6,9"] = { kind: "plant", id: 0, age: 0, planted: d - 2, wet: true };
      sleepDay();
      return { day: s.day, wilt: !!s.tiles["5,9"].wilted, keep: !s.tiles["6,9"].wilted };
    }, d);
    t.check("day " + d + " → " + (d + 1) + ": seasonal crop wilts, all-season crop stays", r.wilt && r.keep, r);
  }

  // A half-felled tree survives save and reload; big nodes need a level 2 tool.
  p = await t.open();
  const hit = await p.evaluate(() => {
    let k = Object.keys(s.nodes).find((k) => s.nodes[k].t === 0 && nodeLevel(s.nodes[k]) >= 2);
    const [x, y] = k.split(",").map(Number);
    s.x = x; s.y = y + 1; if (!walkable(s.x, s.y)) { s.x = x + 1; s.y = y; }
    tool = 10; s.energy = 80; perform(x, y); commitSave();
    return { k, hits: s.hits[k], energy: s.energy };
  });
  t.check("one axe hit leaves a mark and costs 1 energy", hit.hits === 1 && hit.energy === 79, hit);
  await p.reload(); await p.waitForTimeout(1500);
  t.check("the mark is still there after reload", await p.evaluate((k) => s.hits[k], hit.k) === 1);
  const big = await p.evaluate(() => {
    for (const [x, y] of ownedTiles()) {
      const r = resourceAt(x, y);
      if (r !== 1 && r !== 3) continue;
      s.x = x; s.y = y + 1; s.levels = { 10: 1, 11: 1 }; tool = resources[r][2];
      const e = s.energy; perform(x, y);
      const refused = s.energy === e;
      s.levels = { 10: 2, 11: 2 };
      for (let i = 0; i < 3; i++) perform(x, y);
      return { refused, gone: resourceAt(x, y) < 0 };
    }
  });
  t.check("level 1 tool is refused on a stump or big rock, level 2 breaks it", big.refused && big.gone, big);

  // Wild growth from nothing: reaches its targets, keeps paths open, never on worked land.
  p = await t.open();
  const grow = await p.evaluate(() => {
    for (const k of Object.keys(s.nodes)) delete s.nodes[k];
    let lost = 0, bad = 0;
    for (let d = 0; d < 60; d++) {
      const before = reachable();
      sleepDay();
      const after = reachable();
      for (const k of before) if (!after.has(k) && !s.nodes[k] && !s.tiles[k] && resourceAt(...k.split(",").map(Number)) < 0) lost++;
    }
    for (const k of Object.keys(s.nodes)) { const [x, y] = k.split(",").map(Number); if (s.tiles[k] || yards.has(k) || house(x, y) || river(x, y)) bad++; }
    const { count, land } = wildCounts(ownedTiles());
    const snap = JSON.stringify(s.nodes);
    spawnWild(); const a = JSON.stringify(s.nodes);
    s.nodes = JSON.parse(snap); spawnWild();
    return { lost, bad, weeds: count[-1] / land, trees: count[0] / land, same: JSON.stringify(s.nodes) === a };
  });
  t.check("growth never cuts off a reachable tile", grow.lost === 0, grow.lost);
  t.check("growth never lands on tiles, pens, house or river", grow.bad === 0, grow.bad);
  t.check("weeds and trees near their targets after 60 days", grow.weeds > 0.12 && grow.trees > 0.015, grow);
  t.check("the same morning always grows the same way", grow.same);

  // Bananas: pick a ripe bunch with the basket, then it needs 5 days.
  const banana = await p.evaluate(() => {
    const k = Object.keys(s.nodes).find((k) => s.nodes[k].t === 6);
    const [x, y] = k.split(",").map(Number);
    s.nodes[k].r = s.day; s.x = x; s.y = y + 1; if (!walkable(s.x, s.y)) { s.x = x + 1; s.y = y; }
    tool = 3; s.energy = 50; perform(x, y);
    const got = countItem("bag", "banana");
    perform(x, y);
    return { got, next: s.nodes[k].r - s.day, again: countItem("bag", "banana") };
  });
  t.check("basket picks a ripe banana bunch", banana.got === 1 && banana.next === 5 && banana.again === 1, banana);

  // Moving a tree costs energy only.
  const move = await p.evaluate(() => {
    const k = Object.keys(s.nodes).find((k) => s.nodes[k].t === 0);
    const [x, y] = k.split(",").map(Number);
    s.x = x; s.y = y + 1; if (!walkable(s.x, s.y)) { s.x = x + 1; s.y = y; }
    s.energy = 100; const m = s.money; tool = 4; perform(x, y);
    [...panel.querySelectorAll("button")].find((b) => b.textContent.startsWith("ขุดล้อม")).click();
    const dug = { money: s.money - m, energy: 100 - s.energy, carried: !!s.carried };
    let spot = null;
    for (let a = -3; a <= 3 && !spot; a++) for (let b = -3; b <= 3 && !spot; b++) {
      const sx = s.x + a, sy = s.y + b;
      if ((a || b) && wildLand(sx, sy) && !s.nodes[K(sx, sy)] && resourceAt(sx, sy) < 0 && !nearBig(sx, sy)) spot = [sx, sy];
    }
    perform(...spot);
    return { ...dug, planted: s.nodes[K(...spot)]?.t === 0 && !s.carried };
  });
  t.check("digging up a tree costs 12 energy and no money", move.money === 0 && move.energy === 12 && move.carried, move);
  t.check("the tree can be planted elsewhere", move.planted, move);

  // Garden jar: two cups a day, then the next day again.
  p = await t.open();
  const jar = await p.evaluate(async () => {
    let J;
    for (let x = 5; x < 14 && !J; x++) for (let y = 8; y < 14 && !J; y++)
      if (walkable(x, y) && !fixed(x, y) && !s.tiles[K(x, y)] && !weed(x, y) && K(x, y) !== "8,8" && resourceAt(x, y) < 0) J = [x, y];
    s.x = J[0]; s.y = J[1] - 1; s.kits.jar = 1; purchaseJar(J); s.energy = 40;
    const out = [];
    for (let i = 0; i < 3; i++) { walking = 0; perform(...J); out.push(!!sip); for (let k = 0; k < 100 && sip; k++) await new Promise((r) => setTimeout(r, 100)); }
    sleepDay(); s.energy = 40; walking = 0; perform(...J); out.push(!!sip);
    return out;
  });
  t.check("a jar gives two cups a day", JSON.stringify(jar) === "[true,true,false,true]", jar);
};

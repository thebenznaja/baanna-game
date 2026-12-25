// The 9.1 farm screen and the 9.2 farmer's pack, on a phone and on a computer.
module.exports = async (t) => {
  const p = await t.open();
  await p.setViewportSize({ width: 1280, height: 760 });
  const top = await p.evaluate(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    s.money = 12345; s.energy = 40; s.full = 55; s.t = 150; drawHud();
    const o = { text: header.textContent, bar: hudEls.bars[0].style.width, full: hudEls.bars[1].style.width };
    s.t = 860; drawHud(); o.night = hudEls.sky.className;
    s.t = 150; barHeld = ""; buildBar(); o.slots = document.querySelectorAll("#bar .slotBtn").length;
    await frame();
    const cv = hudEls.face, d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    o.face = d.some((v, i) => i % 4 === 3 && v > 0);
    return o;
  });
  t.check("the top row shows real energy, fullness, money and time", top.text.includes("40 / ") && top.text.includes("55 / 100") && top.text.includes("12,345") && top.text.includes("08:30") && top.bar === "40%" && top.full === "55%", top);
  t.check("the farmer's face is drawn and the sky follows the hour", top.face && /night/.test(top.night), top);
  t.check("a computer shows all nine shortcuts", top.slots === 9, top);

  const menu = await p.evaluate(() => {
    document.querySelector(".hudMenu").click();
    const names = [...panel.querySelectorAll(".hudOptions button")].map((b) => b.textContent), opened = [];
    panel.close();
    for (let i = 0; i < names.length; i++) {
      if (/จักรยาน/.test(names[i])) continue;
      hudMenu(); panel.querySelectorAll(".hudOptions button")[i].click();
      opened.push(panel.open); if (panel.open) panel.close();
    }
    return { names, opened };
  });
  t.check("every menu entry opens its screen", menu.names.length === 13 && menu.opened.every(Boolean), menu);

  const pack = await p.evaluate(() => {
    const o = {}, press = (text) => [...panel.querySelectorAll("button")].find((b) => b.textContent === text).click();
    s.inv.bag.length = s.inv.store.length = 0;
    addItem("bag", "c0", 12, "B"); addItem("bag", "egg", 3, "A");
    equipment();
    o.cells = panel.querySelectorAll(".inv .unit").length + panel.querySelectorAll(".inv .empty").length;
    press("+"); press("+"); press("เก็บเข้าคลัง");
    o.partial = [countItem("bag", "c0"), countItem("store", "c0", "B")];
    press("สุด"); press("เก็บเข้าคลัง");
    o.all = [countItem("bag", "c0"), countItem("store", "c0")];
    press("คลัง"); press("นำออก"); o.back = countItem("bag", "c0");
    press("กระเป๋า"); press("ฝากทั้งหมด"); o.empty = [slotsOf("bag").length, countItem("store", "c0"), countItem("store", "egg")];
    s.inv.storeSize = 0; addItem("bag", "m0", 2, "C", true); equipment(3); press("เก็บเข้าคลัง");
    o.fullNote = panel.querySelector(".packNote").textContent; o.kept = countItem("bag", "m0"); s.inv.storeSize = 60;
    panel.close(); return o;
  });
  t.check("the bag tab shows every slot", pack.cells === 20, pack);
  t.check("chosen amounts move to the store and back without loss", pack.partial.join() === "9,3" && pack.all.join() === "0,12" && pack.back === 1 && pack.empty.join() === "0,12,3", pack);
  t.check("a full store refuses and says so", pack.kept === 2 && pack.fullNote.includes("คลังเต็ม"), pack);

  const wear = await p.evaluate(() => {
    const o = {}, press = (text) => [...panel.querySelectorAll("button")].find((b) => b.textContent === text).click();
    const pick = (text) => [...panel.querySelectorAll(".gearGrid button,.inv button")].find((b) => b.textContent.startsWith(text)).click();
    bag.seeds[3] = 2; equip(0); equipment(1); pick("จอบ"); o.before = tool; press("ถือในมือ"); o.hoe = tool;
    press("เมล็ด"); pick(crops[3][0]); press("ถือในมือ"); o.seed = [tool, seed];
    press("เก็บ"); o.hand = tool;
    press("ถอด"); o.off = s.shirtOff; press("เสื้อผ้า"); pick("เสื้อชาวสวน"); press("สวมชุด"); o.outfit = [s.outfit, s.shirtOff];
    panel.close(); return o;
  });
  t.check("tools, seeds and clothes can be held and worn", wear.before === 0 && wear.hoe === 9 && wear.seed.join() === "1,3" && wear.hand === 0 && wear.off === true && wear.outfit.join() === "1,false", wear);

  const slot = await p.evaluate(() => {
    let used = 0; const plain = useHand; useHand = () => { used++; };
    const hoe = () => document.querySelectorAll("#bar .slotBtn")[s.shortcuts.indexOf(9)];
    hoe().click(); const held = tool, first = used; hoe().click(); useHand = plain;
    return { held, first, used };
  });
  t.check("the first tap on a slot holds it and the next tap uses it", slot.held === 9 && !slot.first && slot.used === 1, slot);

  // Small screens: five slots at a time, nothing off the page, no sideways scrolling in the pack.
  const small = {};
  for (const [w, h] of [[360, 640], [390, 844], [844, 390]]) {
    await p.setViewportSize({ width: w, height: h });
    small[w] = await p.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 80));
      const slots = () => document.querySelectorAll("#bar .slotBtn").length, o = {};
      equip(0); o.first = slots(); document.querySelector("#bar .more").click(); o.second = slots();
      equip(10); o.follows = !!document.querySelector("#bar .active");
      const boxes = [...document.querySelectorAll("header button,#stats,.hudMoney,#bar>*,#bar button")].filter((e) => e.offsetParent && !e.hidden).map((e) => e.getBoundingClientRect());
      o.inside = boxes.every((r) => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight);
      const a = hudProfile.getBoundingClientRect(), b = $("stats").getBoundingClientRect(); o.apart = a.right <= b.left;
      o.wide = []; for (const i of [0, 1, 2, 3, 4]) { equipment(i); if (panel.scrollWidth > panel.clientWidth) o.wide.push(i); panel.close(); }
      return o;
    });
  }
  t.check("small screens page the shortcuts and fit everything", Object.values(small).every((o) => o.first === 6 && o.second === 5 && o.follows && o.inside && o.apart && !o.wide.length), small);
};

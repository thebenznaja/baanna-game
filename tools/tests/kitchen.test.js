// The kitchen page (design 9.9): recipes, tools, ingredients, eating, lunch boxes, and layout.
module.exports = async (t) => {
  let p = await t.open();
  const r = await p.evaluate(() => {
    const o = {}, all = (x) => [...panel.querySelectorAll(x)], hint = () => panel.querySelector(".kitHint").textContent;
    const card = (name) => all(".kitCard").find((b) => b.querySelector("span:not(.sprite):not(.dishPlate)").textContent === name);
    const act = (text) => all(".kitCtrl button").find((b) => b.textContent === text);
    const slot = (i) => all(".kitSlot")[i];
    o.steps = mealSteps.length === meals.length && meals.every((m) => m.inputs.every(([id]) => itemInfo(id)));
    s.inv.bag = []; s.inv.store = []; s.full = 30; s.energy = 50; delete s.big.kitchen;
    addItem("bag", "c2", 1, "S"); addItem("bag", "c1", 2, "S"); addItem("store", "egg", 3);
    mealMenu();
    o.all = all(".kitCard").length === meals.length && kit.meal.name === "ผัดกะเพรา";
    all(".kitFilter button")[1].click(); o.can = all(".kitCard").length === 2;
    all(".kitFilter button")[2].click(); o.cannot = all(".kitCard").length === meals.length - 2;
    all(".kitFilter button")[0].click();
    card("ข้าวผัดไข่").click(); o.locked = hint().includes("ต่อเติมครัว") && act("ทำกินเลย").disabled && !act("ห่อข้าวกล่อง");
    card("ข้าวไข่เจียว").click(); o.store = hint().includes("คลัง") && slot(0).disabled && act("ทำกินเลย").disabled;
    card("ผัดกะเพรา").click();
    o.empty = act("ทำกินเลย").disabled;
    slot(0).click(); slot(1).click(); o.byHand = !act("ทำกินเลย").disabled;
    all(".kitTool")[1].click(); o.wrongTool = act("ทำกินเลย").disabled && hint().includes("กระทะ");
    all(".kitTool")[0].click(); act("เอาออก").click(); act("ใส่ตามสูตร").click();
    act("ทำกินเลย").click();
    o.ate = s.full === 75 && s.energy === 55 && s.cooked === 1 && countItem("bag", "c1") === 1 && countItem("bag", "c2") === 0;
    o.done = dishDone.open && dishDone.querySelector(".dishRank").textContent === "S" && dishDone.textContent.includes("อิ่ม +45");
    dishDone.querySelector("button").click();
    o.after = !dishDone.open && act("ทำกินเลย").disabled && hint().includes("ยังขาด");
    s.big.kitchen = { ready: 1, wear: 0, done: true };
    addItem("bag", "p5", 1, "B"); addItem("bag", "egg", 1, "C"); s.full = 100;
    card("ข้าวผัดไข่").click(); act("ใส่ตามสูตร").click();
    o.stuffed = act("ทำกินเลย").disabled && !act("ห่อข้าวกล่อง").disabled && hint().includes("ห่อเก็บ");
    act("ห่อข้าวกล่อง").click();
    o.packed = countItem("bag", "k0") === 1 && s.cooked === 2 && s.full === 100 && dishDone.open;
    panel.close();
    // One frame for the close event.
    return new Promise((ok) => setTimeout(() => {
      o.closes = !dishDone.open;
      s.full = 10; mealMenu(); card("ข้าวเปล่ากับน้ำปลา").click(); act("กินเลย").click(); dishDone.close(); act("กินเลย").click(); dishDone.close();
      o.rice = s.full === 60 && act("กินเลย").disabled && hint().includes("หมดแล้ว");
      o.clean = meals.every((m) => { pickMeal(m); mealMenu(); return !/undefined|NaN/.test(panel.textContent); });
      panel.close();
      ok(o);
    }, 60));
  });
  for (const [k, name] of Object.entries({ steps: "every meal has a method", all: "lists all meals and picks one that can be made", can: "filter: can cook", cannot: "filter: missing things", locked: "kitchen dishes are locked until it is built", store: "says when the food is in the store", empty: "nothing cooks without ingredients", byHand: "ingredients go in by hand", wrongTool: "the wrong tool does not cook", ate: "cooking uses the food and fills", done: "shows the dish with its grade", after: "back in the kitchen the food is gone", stuffed: "too full to eat, can still pack", packed: "packs a lunch box", closes: "closing the page closes the dish window", rice: "two free bowls a day", clean: "no broken text" }))
    t.check(name, r[k], r);

  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => { s.big.kitchen = { ready: 1, wear: 0, done: true }; return meals.every((m) => { mealMenu(); pickMeal(m); return [false, true].every((d) => { kit.detail = d; mealMenu(); return panel.scrollWidth <= panel.clientWidth && [...panel.querySelectorAll(".kitView button")].every((b) => b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1); }); }); });
    t.check("fits " + width + "×" + height, fit);
  }
};

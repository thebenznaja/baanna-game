// The farm shop page (design 9.3): tabs, filters, quantities, confirmation, history, phone layout.
module.exports = async (t) => {
  let p = await t.open();
  const buy = await p.evaluate(() => {
    const o = {}, q = (x) => panel.querySelector(x);
    s.money = 100; atComputer = true; seedShop();
    o.cards = panel.querySelectorAll(".shopCard").length === crops.length + 4;
    q('.shopCard[data-key="c0"]').click();
    [...panel.querySelectorAll(".billQty button")].at(-1).click();
    o.max = shop.qty === Math.floor(100 / seedCost(0));
    q(".billQty input").value = "3"; q(".billQty input").oninput();
    q(".shopBill .primary").click();
    o.asks = shopConfirm.open && s.money === 100;
    shopConfirm.querySelector(".outline").click();
    o.cancel = !shopConfirm.open && s.money === 100 && bag.seeds[0] === 5;
    q(".shopBill .primary").click();
    const yes = shopConfirm.querySelector(".primary"); yes.click(); yes.click();
    o.once = s.money === 100 - 3 * seedCost(0) && bag.seeds[0] === 8;
    o.log = s.trades.length === 1 && s.trades[0].t === -3 * seedCost(0);
    s.money = 0; seedShop();
    o.broke = q(".shopBill .primary").disabled;
    s.money = 500; openShop(0, "", { filter: "fert" });
    o.fert = panel.querySelectorAll(".shopCard").length === 4;
    const f = shop.key; reviewDeal(); commitDeal(); o.fertBought = countItem("bag", f) === 1;
    return o;
  });
  for (const [k, name] of [["cards", "lists every seed and four fertilizers"], ["max", "max is what the money buys"], ["asks", "asks before buying"], ["cancel", "cancel changes nothing"], ["once", "a double click pays once"], ["log", "the purchase is in the history"], ["broke", "no money, no buying"], ["fert", "fertilizer filter"], ["fertBought", "fertilizer goes into the bag"]])
    t.check(name, buy[k], buy);

  const sell = await p.evaluate(() => {
    const o = {}, ids = ["c5", "egg", "milk", "fish", "banana", "f1", "m0", "p0", "o0"];
    s.inv.bag = []; for (const id of ids) addItem("bag", id, 3, "B");
    addItem("bag", "fz1", 2);
    openShop(1);
    o.all = panel.querySelectorAll(".shopCard").length === ids.length;
    const count = (f) => { openShop(1, "", { filter: f }); return panel.querySelectorAll(".shopCard").length; };
    o.groups = [count("crop"), count("animal"), count("wild"), count("goods")].join() === "1,3,2,3";
    o.pays = ids.every((id) => {
      const g = slotsOf("bag").find((u) => u.id === id).g, m = s.money;
      openShop(1, "", { key: id + "|" + g }); shop.qty = 2;
      const total = shopDeal().total; reviewDeal(); commitDeal();
      return total > 0 && s.money === m + total && countItem("bag", id) === 1;
    });
    o.names = panel.textContent.includes("นม") || itemInfo("milk").name === "นม";
    o.seedsKept = countItem("bag", "fz1") === 2;
    s.inv.bag = []; openShop(1); o.empty = !!panel.querySelector(".shopNone");
    return o;
  });
  t.check("sells everything villagers buy, grouped", sell.all && sell.groups, sell);
  t.check("each kind pays its quoted total and leaves the rest", sell.pays && sell.seedsKept && sell.names, sell);
  t.check("an empty bag shows a message", sell.empty);

  const market = await p.evaluate(() => {
    const o = {}, n = () => panel.querySelectorAll(".shopCard").length;
    openShop(2); o.all = n() === crops.length && panel.querySelectorAll(".shopCard .sprite").length === crops.length;
    const sel = panel.querySelector(".shopControls select"), query = panel.querySelector(".shopControls input");
    sel.value = "now"; sel.onchange(); o.season = n() === crops.filter((_, i) => inSeason(i)).length;
    sel.value = ""; query.value = "แตงโม"; query.oninput(); o.search = n() === 1;
    o.demand = !panel.textContent.includes("undefined");
    [...panel.querySelectorAll("button")].find((b) => b.textContent === "ดูเมล็ดพันธุ์").click();
    o.jump = shop.tab === 0 && crops[+shop.key.slice(1)][0] === "แตงโม";
    for (let i = 0; i < 70; i++) logTrade("x", 1, 1);
    openShop(3); o.log = s.trades.length === 60 && panel.querySelectorAll(".shopLog .shopRow").length === 60;
    return o;
  });
  t.check("market lists every crop with art; season filter and search", market.all && market.season && market.search && market.demand, market);
  t.check("market jumps to that crop's seeds", market.jump, market);
  t.check("history keeps the last 60 trades", market.log, market);

  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => [0, 1, 2].map((tab) => {
      addItem("bag", "c5", 5, "B"); openShop(tab);
      const names = [...panel.querySelectorAll(".shopCard")].every((c) => c.scrollHeight <= c.clientHeight + 1);
      return panel.scrollWidth <= panel.clientWidth && names;
    }));
    t.check("no sideways scroll or clipped cards at " + width + "×" + height, fit.every(Boolean), fit);
  }
};

// The dining table and kitchen (design 9.9): recipe book on the left, stove on the right.
// Pick a dish, put in what the bag has, cook it. Eating and lunch-box rules are in meals.js and bigbuys.js.
const kitchenTools = ["กระทะ", "หม้อ", "ครก"];
// Per meal, in the order of `meals`: tool (null = none) and how it is made.
const mealSteps = [
  [null, "ตักข้าวร้อน ๆ จากหม้อ เหยาะน้ำปลาพริก กินรองท้องได้ทุกวัน"],
  [0, "ตีไข่ให้ฟู เทลงน้ำมันร้อน ทอดจนเหลืองกรอบ แล้วโปะบนข้าว"],
  [0, "ตั้งกระทะให้ร้อนจัด ใส่ผักบุ้ง ผัดไฟแรงเร็ว ๆ ให้ยังกรอบ"],
  [0, "ผัดพริกให้หอม ใส่ใบกะเพราเป็นอย่างสุดท้าย แล้วตักราดข้าว"],
  [1, "ต้มน้ำแกงให้เดือด ใส่ฟักเขียวหั่นชิ้น เคี่ยวจนเนื้อใส"],
  [1, "ลวกผักป่าในน้ำเดือดสักครู่ ตักขึ้นจิ้มน้ำพริก"],
  [1, "ต้มตะไคร้กับข่าให้หอม ใส่เห็ดป่า แล้วปรุงให้เปรี้ยวเผ็ด"],
  [null, "ปอกเปลือกแล้วกินได้เลย"],
  [null, "ปั้นข้าวเหนียวจากกระติบ กินกับไข่เค็มผ่าซีก"],
  [1, "ซาวข้าวหอมมะลิ หุงจนเม็ดนุ่ม แล้วพักให้ระอุ"],
  [0, "เจียวไข่ให้สุก ใส่ข้าวหอมมะลิลงผัดไฟแรงจนเม็ดร่วน"],
  [1, "ผัดน้ำพริกแกงให้แตกมัน เติมน้ำ แล้วใส่มะเขือต้มจนนุ่ม"],
  [0, "ทอดปลานิลให้หนังกรอบ ราดน้ำปลา"],
  [0, "ผัดฟักทองจนนุ่ม ตอกไข่ลงไป แล้วคลุกให้ทั่ว"],
  [2, "โขลกพริกพอแตก ใส่แตงกวา ตำเบา ๆ แล้วปรุงรส"],
  [0, "ผัดผักเมืองหนาวไฟแรงให้พอสลด ผักจะยังหวานกรอบ"],
];
// Dishes drawn large in the approved kitchen sheet; other table meals use the small meal icons.
const kitchenCells = { "ข้าวผัดไข่": 0, "ข้าวไข่เจียว": 3, "ยำแตงกวา": 5 };
const kitchenExtra = { "กล้วยปิ้ง": 13, "ข้าวต้มปลา": 14, "แกงเลียงผักรวม": 15, "สำรับชาวนา": 16 };
// Sheet and cell of a dish, for canvases (a dish without art shows its main ingredient).
function mealPicture(m) {
  const i = meals.indexOf(m);
  if (m.name in kitchenCells) return ["kitchen", kitchenCells[m.name]];
  if (kitchenExtra[m.name]) return ["extra", kitchenExtra[m.name]];
  if (i < 10) return ["meals", i];
  return itemSprite(m.inputs[m.inputs.length > 1 && m.inputs[0][0][0] === "p" ? 1 : 0][0]) || ["meals", 0];
}
function mealArt(m, size) {
  const i = meals.indexOf(m);
  if (m.name in kitchenCells) return cellSpan("kitchen", kitchenCells[m.name], size);
  const extra = kitchenExtra[m.name];
  if (extra) return cellSpan("extra", extra, size);
  if (i < 10) return cellSpan("meals", i, size);
  // No dish art yet: show the main ingredient on a plate.
  const plate = shopEl("span", "dishPlate");
  plate.style.width = plate.style.height = size + "px";
  plate.append(itemArt(m.inputs[m.inputs.length > 1 && m.inputs[0][0][0] === "p" ? 1 : 0][0], Math.round(size * 0.68)));
  return plate;
}
const mealLocked = (m) => (!!m.kitchen && !hasBig("kitchen")) || (!!m.trade && tradeLevel("cook") < m.trade);
const lockText = (m) => (m.trade ? "พ่อครัวระดับ " + m.trade : "ต่อเติมครัว");
const mealLacks = (m) => m.inputs.filter(([id, n]) => countItem("bag", id) < n);
const mealGain = (m) => "อิ่ม +" + m.full + (m.energy ? " · พลัง +" + m.energy : "");
// Grade of a dish from the units it will use: cooking takes the lowest grades first.
function mealGrade(m) {
  const taken = [];
  for (const [id, n] of m.inputs) {
    let left = n;
    for (const g of grades) { const k = Math.min(left, countItem("bag", id, g)); for (let i = 0; i < k; i++) taken.push(g); left -= k; }
  }
  return taken.length ? blendGrade(taken, 1) : null;
}
const kit = { meal: null, tool: null, added: new Set(), filter: 0, detail: false };
function pickMeal(m) {
  kit.meal = m; kit.tool = mealSteps[meals.indexOf(m)][0]; kit.added = new Set();
}
function mealMenu(note = "") {
  const old = panel.querySelector(".kitView"), scroll = old?.querySelector(".kitGrid")?.scrollTop || 0;
  if (!old) { kit.filter = 0; kit.detail = false; pickMeal(meals.find((m) => !m.free && canCook(m)) || meals[0]); }
  const m = kit.meal, step = mealSteps[meals.indexOf(m)], ready = meals.filter(canCook), redraw = (fn) => () => { fn(); mealMenu(); };
  // Drop anything the bag no longer has enough of.
  for (const [id, n] of m.inputs) if (countItem("bag", id) < n) kit.added.delete(id);
  keys = {}; queue = [];
  panel.replaceChildren();
  const view = shopEl("div", "jadeView kitView"), head = shopEl("div", "shopHead"), names = shopEl("div");
  names.append(shopEl("strong", "", "ครัวชานเรือน"), shopEl("small", "", "อิ่ม " + Math.round(s.full) + "/100 · พลังงาน " + Math.round(s.energy) + " · ทำแล้ว " + s.cooked + " จาน"));
  head.append(names, closeButton());
  const tabs = shopEl("div", "calTabs kitTabs"), layout = shopEl("div", "kitLayout" + (kit.detail ? " detail" : "")), book = shopEl("div", "calSide"), stove = shopEl("div", "calSide");
  ["สมุดสูตร", "หน้าเตา"].forEach((name, i) => {
    const b = control(name, redraw(() => { kit.detail = !!i; }));
    b.setAttribute("aria-pressed", String(kit.detail === !!i));
    tabs.append(b);
  });

  // Recipe book.
  const title = shopEl("div", "shopRow"), filter = shopEl("div", "kitFilter"), grid = shopEl("div", "kitGrid");
  title.append(shopEl("h2", "", "สมุดสูตรอาหารไทย"), shopEl("small", "", meals.length + " สูตร"));
  ["ทั้งหมด", "ทำได้ (" + ready.length + ")", "ขาดของ (" + (meals.length - ready.length) + ")"].forEach((name, i) => {
    const b = control(name, redraw(() => { kit.filter = i; }));
    b.setAttribute("aria-pressed", String(kit.filter === i));
    filter.append(b);
  });
  for (const x of meals) {
    const can = canCook(x), lacks = mealLacks(x);
    if (kit.filter && kit.filter !== (can ? 1 : 2)) continue;
    const b = control("", redraw(() => { pickMeal(x); kit.detail = true; }));
    b.className = "kitCard" + (mealLocked(x) ? " locked" : "");
    b.setAttribute("aria-pressed", String(x === m));
    b.append(mealArt(x, 66), shopEl("span", "", x.name), shopEl("small", can ? "ready" : "lack",
      mealLocked(x) ? "🔒 " + lockText(x) : x.free ? (can ? "เหลือ " + freeRiceLeft() + " จาน" : "หมดแล้ววันนี้") : can ? "พร้อมทำ · อิ่ม +" + x.full : "ขาด" + itemInfo(lacks[0][0]).name + (lacks.length > 1 ? " ฯลฯ" : "")));
    grid.append(b);
  }
  if (!grid.children.length) grid.append(shopEl("small", "", kit.filter === 1 ? "ยังไม่มีวัตถุดิบพอทำเมนูไหน" : "มีของครบทุกเมนู"));
  book.append(title, filter, grid);

  // Stove.
  const hero = shopEl("div", "kitHero"), words = shopEl("div"), lacks = mealLacks(m), locked = mealLocked(m);
  words.append(shopEl("small", "", "สูตรที่ " + (meals.indexOf(m) + 1) + (step[0] === null ? "" : " · " + kitchenTools[step[0]])), shopEl("h2", "", m.name), shopEl("p", "", mealGain(m)));
  if (m.kitchen) words.append(shopEl("small", "", "หิวช้าลง 30% ทั้งวัน · ห่อเป็นข้าวกล่องได้"));
  hero.append(mealArt(m, 140), words);
  stove.append(hero);
  if (step[0] !== null) {
    const tools = shopEl("div", "kitTools");
    kitchenTools.forEach((name, i) => {
      const b = control("", redraw(() => { kit.tool = i; }));
      b.className = "kitTool";
      b.setAttribute("aria-pressed", String(kit.tool === i));
      b.append(cellSpan("kitchen", 6 + i, 46), name);
      tools.append(b);
    });
    stove.append(shopEl("h3", "", "อุปกรณ์ครัว"), tools);
  }
  const full = kit.added.size === m.inputs.length, rightTool = kit.tool === step[0];
  if (m.inputs.length) {
    const row = shopEl("div", "shopRow"), slots = shopEl("div", "kitSlots");
    row.append(shopEl("h3", "", "วัตถุดิบ " + kit.added.size + "/" + m.inputs.length), shopEl("small", "", "แตะเพื่อใส่หรือเอาออก"));
    for (const [id, n] of m.inputs) {
      const have = countItem("bag", id), stored = countItem("store", id), on = kit.added.has(id);
      const b = control("", redraw(() => { if (on) kit.added.delete(id); else kit.added.add(id); }));
      b.className = "kitSlot";
      b.disabled = have < n;
      b.setAttribute("aria-pressed", String(on));
      b.append(shopEl("i", "", on ? "✓" : ""), itemArt(id, 42), shopEl("span", "", itemInfo(id).name),
        shopEl("small", have < n ? "lack" : "", have < n ? "มี " + have + "/" + n + (stored ? " · คลัง " + stored : "") : "มี " + have + " · ใช้ " + n));
      slots.append(b);
    }
    stove.append(row, slots);
  }
  const text = shopEl("div", "kitText");
  text.append(shopEl("strong", "", "วิธีทำ  "), step[1]);
  const inStore = lacks.length && lacks.every(([id, n]) => countItem("bag", id) + countItem("store", id) >= n);
  const hint = shopEl("div", "kitHint", note || (locked ? (m.trade ? "ปลดล็อกเมื่อเป็น" + lockText(m) + " • เรียนที่ร้านขนมบัว" : "ปลดล็อกเมนูนี้โดยต่อเติมครัวที่คอม → เป้าหมายฟาร์ม") : m.free && !canCook(m) ? "ข้าวจากยุ้งหมดแล้ววันนี้" :
    lacks.length ? (inStore ? "มีของอยู่ในคลัง นำออกใส่กระเป๋าก่อน" : "ยังขาด" + lacks.map(([id]) => itemInfo(id).name).join(" และ ")) :
    !rightTool ? "สูตรนี้ต้องใช้" + kitchenTools[step[0]] : !full ? "ใส่วัตถุดิบให้ครบก่อนลงมือทำ" : s.full >= 100 ? "อิ่มแล้ว กินไม่ไหว" + (m.kitchen ? " แต่ห่อเก็บไว้ได้" : "") : m.free ? "ข้าวจากยุ้งของปู่ วันละ " + freeRicePerDay + " จาน" : "พร้อมปรุงแล้ว"));
  hint.setAttribute("role", "status");
  const ctrl = shopEl("div", "kitCtrl"), ok = canCook(m) && full && rightTool;
  if (m.inputs.length) {
    const fill = control(full ? "เอาออก" : "ใส่ตามสูตร", redraw(() => { kit.added = new Set(full ? [] : m.inputs.map(([id]) => id)); }));
    fill.className = "primary";
    fill.disabled = locked || !!lacks.length;
    ctrl.append(fill);
  }
  if (m.kitchen && !locked) {
    const pack = control("ห่อข้าวกล่อง", () => cookMeal(true));
    pack.className = "kitGreen"; pack.disabled = !ok;
    ctrl.append(pack);
  }
  const cook = control(m.inputs.length ? "ทำกินเลย" : "กินเลย", () => cookMeal(false));
  cook.className = "kitGreen"; cook.disabled = !ok || s.full >= 100;
  ctrl.append(cook);
  stove.append(text, hint, ctrl);
  layout.append(book, stove);
  view.append(head, tabs, layout);
  panel.append(view);
  if (!panel.open) panel.showModal();
  grid.scrollTop = scroll;
}

// --- Finished dish ---
const dishDone = document.createElement("dialog");
dishDone.id = "dishDone";
document.body.append(dishDone);
panel.addEventListener("close", () => { if (dishDone.open) dishDone.close(); });
function cookMeal(pack) {
  const m = kit.meal, made = s.cooked, g = mealGrade(m), full = s.full, energy = s.energy;
  kit.added = new Set();
  if (pack) packLunch(m); else eat(m);
  if (s.cooked === made) return;
  mealMenu();
  const box = shopEl("div"), glow = shopEl("div", "dishGlow"), close = control("กลับเข้าครัว", () => dishDone.close());
  glow.append(mealArt(m, 190));
  if (g) glow.append(shopEl("b", "dishRank g" + g, g));
  box.append(shopEl("h2", "", pack ? "ห่อใส่กล่องแล้ว" : m.inputs.length ? "เสร็จแล้ว หอมจัง!" : "อิ่มท้อง!"), glow, shopEl("h2", "", m.name),
    shopEl("p", "", pack ? "กินได้ทุกที่จากปุ่ม 🍱 · " + mealGain(m) : "อิ่ม +" + Math.round(s.full - full) + (s.energy > energy ? " · พลัง +" + Math.round(s.energy - energy) : "")));
  if (g) box.append(shopEl("small", "", "วัตถุดิบโดยรวมเกรด " + g));
  box.append(close);
  dishDone.replaceChildren(box);
  dishDone.showModal();
}

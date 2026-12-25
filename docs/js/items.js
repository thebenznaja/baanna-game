// Item units and slot storage.
// A unit is one kind of item at one grade. Equal units share a slot: {id, g, n}.
// Ids: "c<crop>" produce, "m<material>" wood and stone, "egg", "milk", "banana".
// Older code still reads bag.goods, s.materials, s.store, s.products and s.fruit:
// those are views onto the slots and are not written to the save.
const grades = ["C", "B", "A", "S"];
const bagFullText = "กระเป๋าเต็ม • ขายหรือฝากคลังก่อน";
const bagSlots = 20, storeSlots = 60;
const materialNames = ["ไม้", "ไม้เนื้อแข็ง", "หิน", "แร่", "ฟืน", "ไม้ไผ่"];
function itemInfo(id) {
  if (id[0] === "c") return { name: crops[+id.slice(1)][0], icon: "🥬", stack: 99, kind: "ผลผลิต" };
  if (/^m\d+$/.test(id)) return { name: materialNames[+id.slice(1)], icon: ["🪵", "🪵", "🪨", "💎", "🔥", "🎋"][+id.slice(1)], stack: 50, kind: "วัสดุ" };
  if (id === "egg") return { name: "ไข่", icon: "🥚", stack: 30, kind: "ผลผลิตสัตว์" };
  if (id === "milk") return { name: "นม", icon: "🥛", stack: 30, kind: "ผลผลิตสัตว์" };
  if (id === "banana") return { name: "กล้วยหวี", icon: "🍌", stack: 50, kind: "ผลไม้" };
  if (/^f[0-3]$/.test(id)) return { name: ["ผักป่า", "เห็ดป่า", "ใบตอง", "มะขามป่า"][+id[1]], icon: ["🌿", "🍄", "🍃", "🟤"][+id[1]], stack: 50, kind: "ของป่า" };
  return null;
}
function validItemId(id) {
  return typeof id === "string" && (/^c\d+$/.test(id) ? +id.slice(1) < crops.length :
    /^m\d+$/.test(id) ? +id.slice(1) < materialNames.length : /^f[0-3]$/.test(id) || ["egg", "milk", "banana"].includes(id));
}

const slotsOf = (where) => s.inv[where];
const slotCapacity = (where) => (where === "basket" ? 6 : where === "bag" ? s.inv.bagSize : s.inv.storeSize);
// A carried tree takes one bag slot.
const usedSlots = (where) => slotsOf(where).length + (where === "bag" && s.carried ? 1 : 0);
function countItem(where, id, g) {
  return slotsOf(where).reduce((sum, u) => sum + (u.id === id && (!g || u.g === g) ? u.n : 0), 0);
}
// How many more of this unit fit without new slots beyond capacity.
function spaceFor(where, id, g = "C") {
  const stack = itemInfo(id).stack;
  let free = slotsOf(where).reduce((sum, u) => sum + (u.id === id && u.g === g ? stack - u.n : 0), 0);
  free += Math.max(0, slotCapacity(where) - usedSlots(where)) * stack;
  return free;
}
function roomFor(where, id, n = 1, g = "C") {
  return spaceFor(where, id, g) >= n;
}
// Adds up to n and returns how many fit. With force, the rest goes over capacity so nothing is lost.
function addItem(where, id, n, g = "C", force = false) {
  const stack = itemInfo(id).stack, list = slotsOf(where);
  let left = n;
  for (const u of list) {
    if (!left) break;
    if (u.id !== id || u.g !== g || u.n >= stack) continue;
    const put = Math.min(left, stack - u.n);
    u.n += put;
    left -= put;
  }
  while (left > 0 && (force || usedSlots(where) < slotCapacity(where))) {
    const put = Math.min(left, stack);
    list.push({ id, g, n: put });
    left -= put;
  }
  return n - left;
}
// Removes n, lowest grade first, and returns how many were removed.
function removeItem(where, id, n) {
  const list = slotsOf(where);
  let left = n;
  for (const g of grades)
    for (let i = list.length - 1; i >= 0 && left; i--) {
      const u = list[i];
      if (u.id !== id || u.g !== g) continue;
      const take = Math.min(left, u.n);
      u.n -= take;
      left -= take;
      if (!u.n) list.splice(i, 1);
    }
  return n - left;
}
// Removes up to n of one grade, newest slots first.
function removeGrade(where, id, g, n) {
  const list = slotsOf(where);
  let left = n;
  for (let i = list.length - 1; i >= 0 && left; i--) {
    const u = list[i];
    if (u.id !== id || u.g !== g) continue;
    const take = Math.min(left, u.n);
    u.n -= take;
    left -= take;
    if (!u.n) list.splice(i, 1);
  }
  return n - left;
}
// Gains from older code paths: bag first, then the store, then over the bag's capacity.
function gainItem(id, n, g = "C") {
  const put = addItem("bag", id, n, g);
  if (put < n) {
    const stored = addItem("store", id, n - put, g);
    if (put + stored < n) addItem("bag", id, n - put - stored, g, true);
  }
}
function moveUnit(from, to, index, n = Infinity) {
  const u = slotsOf(from)[index];
  if (!u) return 0;
  const moved = addItem(to, u.id, Math.min(u.n, n), u.g);
  u.n -= moved;
  if (!u.n) slotsOf(from).splice(index, 1);
  return moved;
}
function sortSlots(where) {
  const order = (u) => (u.id[0] === "c" ? 0 : u.id[0] === "m" ? 2 : 1) * 1000 + (parseInt(u.id.slice(1)) || 0);
  slotsOf(where).sort((a, b) => order(a) - order(b) || grades.indexOf(b.g) - grades.indexOf(a.g));
}

// A numeric array view: reads count items, writes add or remove the difference.
function countView(where, ids) {
  return new Proxy(new Array(ids.length).fill(0), {
    get(target, key) {
      if (typeof key === "string" && /^\d+$/.test(key)) return +key < ids.length ? countItem(where, ids[+key]) : undefined;
      if (key === "length") return ids.length;
      return Reflect.get(target, key);
    },
    set(target, key, value) {
      if (typeof key !== "string" || !/^\d+$/.test(key) || +key >= ids.length) return true;
      const id = ids[+key], now = countItem(where, id), want = Math.max(0, Math.floor(value));
      if (want > now) {
        if (where === "bag") gainItem(id, want - now);
        else addItem(where, id, want - now, "C", true);
      } else if (want < now) removeItem(where, id, now - want);
      return true;
    },
  });
}
function hideView(owner, key, view) {
  Object.defineProperty(owner, key, { get: () => view, set() {}, enumerable: false, configurable: true });
}

// One-time move from the old count arrays to slots.
if (!s.inv) {
  const old = { goods: s.bag?.goods || [], materials: s.materials || [], store: s.store || [], products: s.products || [], banana: s.fruit?.banana || 0 };
  s.inv = { bag: [], store: [], bagSize: bagSlots, storeSize: storeSlots };
  old.store.forEach((n, i) => n > 0 && addItem("store", "m" + i, n, "C", true));
  old.goods.forEach((n, i) => n > 0 && i < crops.length && gainItem("c" + i, n));
  old.materials.forEach((n, i) => n > 0 && gainItem("m" + i, n));
  old.products.forEach((n, i) => n > 0 && gainItem(i ? "milk" : "egg", n));
  if (old.banana > 0) gainItem("banana", old.banana);
}
for (const key of ["materials", "store", "products", "fruit"]) delete s[key];
s.bag ??= { seeds: Array(crops.length).fill(0), gear: [8, 9, 2, 3, 4] };
delete s.bag.goods;
hideView(s.bag, "goods", countView("bag", crops.map((_, i) => "c" + i)));
hideView(s, "materials", countView("bag", materialNames.map((_, i) => "m" + i)));
hideView(s, "store", countView("store", materialNames.map((_, i) => "m" + i)));
hideView(s, "products", countView("bag", ["egg", "milk"]));
hideView(s, "fruit", new Proxy({}, {
  get: (_, key) => (key === "banana" ? countItem("bag", "banana") : undefined),
  set: (_, key, value) => {
    if (key !== "banana") return true;
    const now = countItem("bag", "banana"), want = Math.max(0, Math.floor(value));
    if (want > now) gainItem("banana", want - now);
    else removeItem("bag", "banana", now - want);
    return true;
  },
}));
function validInventory(v) {
  const unitOk = (u) => u && validItemId(u.id) && grades.includes(u.g) && Number.isSafeInteger(u.n) && u.n > 0;
  const basket = v?.basket ?? [];
  return Array.isArray(basket) && basket.length <= 6 &&
    basket.every(u => unitOk(u) && u.n <= itemInfo(u.id).stack) &&
    v && Array.isArray(v.bag) && Array.isArray(v.store) && v.bag.every(unitOk) && v.store.every(unitOk) &&
    Number.isSafeInteger(v.bagSize) && v.bagSize > 0 && Number.isSafeInteger(v.storeSize) && v.storeSize > 0;
}

// One slot of the bag or the store, with its icon, grade and count.
function unitButton(u, onclick) {
  const info = itemInfo(u.id), b = document.createElement("button");
  b.className = "unit";
  b.innerHTML = '<span class="unitIcon"></span><span class="unitName"></span><span class="unitCount"></span>';
  const sprite = typeof itemSprite === "function" && itemSprite(u.id);
  if (sprite) b.querySelector(".unitIcon").replaceWith(cellSpan(sprite[0], sprite[1], 43, "unitIcon sprite"));
  else b.querySelector(".unitIcon").textContent = info.icon;
  b.querySelector(".unitName").textContent = info.name;
  b.querySelector(".unitCount").textContent = "×" + u.n;
  if (typeof cellSpan === "function") {
    b.prepend(cellSpan("grades", gradeIndex[u.g], 20, "gradeBadge sprite"));
    if (u.id[0] === "o" && u.g in otopIndex) b.append(cellSpan("otop", otopIndex[u.g], 30, "otopBadge sprite"));
  }
  b.title = info.kind + " เกรด " + u.g;
  b.onclick = onclick;
  return b;
}

// Approved sprite sheets (art/ART_TODO.md). Each sheet has fixed cells; the game keeps its
// code-drawn placeholder until a sheet has loaded, so nothing breaks offline or on a slow start.
const sheets = {
  items: { src: "assets/items.webp", w: 64, h: 64, cols: 10 },
  goods: { src: "assets/goods.webp", w: 64, h: 64, cols: 5 },
  meals: { src: "assets/meals.webp", w: 64, h: 64, cols: 5 },
  extra: { src: "assets/extra.webp", w: 128, h: 128, cols: 7 },
  standin: { src: "assets/standin.webp", w: 128, h: 128, cols: 8 },
  finds: { src: "assets/finds.webp", w: 96, h: 96, cols: 8 },
  builder: { src: "assets/builder.webp", w: 320, h: 320, cols: 3 },
  kitchen: { src: "assets/kitchen.webp", w: 200, h: 200, cols: 3 },
  grades: { src: "assets/grades.webp", w: 20, h: 20, cols: 4 },
  otop: { src: "assets/otop.webp", w: 96, h: 72, cols: 3 },
  bags: { src: "assets/bags.webp", w: 64, h: 64, cols: 2 },
  tools: { src: "assets/tools.webp", w: 160, h: 160, cols: 7 },
  ring: { src: "assets/charge_ring.webp", w: 116, h: 116, cols: 2 },
  stations: { src: "assets/stations.webp", w: 192, h: 192, cols: 4 },
  forage: { src: "assets/forage.webp", w: 96, h: 96, cols: 5 },
  saplings: { src: "assets/saplings.webp", w: 144, h: 144, cols: 2 },
  pipes: { src: "assets/pipes.webp", w: 96, h: 48, cols: 16 },
  canal: { src: "assets/canal.webp", w: 96, h: 48, cols: 16 },
  sprinkler: { src: "assets/sprinkler.webp", w: 240, h: 112, cols: 2 },
  bridge: { src: "assets/bridge.webp", w: 192, h: 148, cols: 1 },
  bananaRipe: { src: "assets/banana_ripe.webp", w: 72, h: 72, cols: 1 },
  carriedTree: { src: "assets/carried_tree.webp", w: 96, h: 96, cols: 1 },
};
for (const sheet of Object.values(sheets)) {
  sheet.img = new Image();
  sheet.img.src = sheet.src;
}
const sheetReady = (name) => sheets[name].img.naturalWidth > 0;
// Canvas: draw cell `index` of a sheet into (x, y, w, h). Returns false if the sheet is not ready.
function drawCell(ctx, name, index, x, y, w, h) {
  const s = sheets[name];
  if (!s.img.naturalWidth) return false;
  ctx.drawImage(s.img, (index % s.cols) * s.w, Math.floor(index / s.cols) * s.h, s.w, s.h, x, y, w, h);
  return true;
}
// DOM: a span showing one cell at `size` px wide, as a CSS background (scales with the sheet).
function cellSpan(name, index, size, className = "sprite") {
  const s = sheets[name], el = document.createElement("span"), k = size / s.w;
  el.className = className;
  el.style.width = size + "px";
  el.style.height = Math.round(s.h * k) + "px";
  el.style.backgroundImage = "url(" + s.src + ")";
  el.style.backgroundSize = Math.round(s.img.naturalWidth * k || s.w * s.cols * k) + "px auto";
  el.style.backgroundPosition = -(index % s.cols) * size + "px " + -Math.floor(index / s.cols) * Math.round(s.h * k) + "px";
  return el;
}
// Inventory icon for an item id, or null to keep the emoji.
const itemOrder = [...crops.map((_, i) => "c" + i), ...materialNames.map((_, i) => "m" + i), "egg", "milk", "banana", "f0", "f1", "f2", "f3"];
// Rendered by tools/art/icons.py, in this order.
const extraOrder = "fert fz0 fz1 fz2 fz3 v0 v1 v2 v3 fry fishfeed fish lunch banana_grill fish_soup kaeng_liang farm_tray mech cook wood vet ring book plate bead map seed notebook key pick feed0 feed1 feed2 feed3 feed4".split(" ");
// Rendered by tools/art/standins.py, in this order; also until astra draws them.
const standinOrder = "k_news k_letter k_weight k_nail k_recipe k_rota k_coin k_mark k_plank k_milk k_flower d_orders d_chart d_save cup1 cup2 cup3 h_party h_child h_lamp h_flag h_water h_work h_royal h_rice h_candle h_mother h_father h_kathong h_law h_fire n_paper".split(" ");
const standinArt = (name, size, cls) => cellSpan("standin", standinOrder.indexOf(name), size, cls);
const extraArt = (name, size, cls) => cellSpan("extra", extraOrder.indexOf(name), size, cls);
function itemSprite(id) {
  const i = itemOrder.indexOf(id), x = /^k[0-5]$/.test(id) ? 12 : id === "fz4" ? 0 : extraOrder.indexOf(id);
  if (x >= 0 && x <= 12) return ["extra", x];
  if (i >= 0) return ["items", i];
  if (/^[po][0-7]$/.test(id)) return ["goods", +id[1]];
  const f = /^([wbr])(\d+)$/.exec(id); // fish, insects, cave finds (finds.js)
  if (f) return ["finds", { w: 0, b: 17, r: 33 }[f[1]] + +f[2]];
  return null;
}
const gradeIndex = { C: 0, B: 1, A: 2, S: 3 };
const otopIndex = { B: 0, A: 1, S: 2 };
// Toolbar and menu icons for the seven tools with approved art.
const toolSheetIndex = { 8: 0, 9: 1, 2: 2, 3: 3, 4: 4, 10: 5, 11: 6 };
// Rebuild the toolbar once the tool sheet arrives, since its icons are drawn once.
sheets.tools.img.addEventListener("load", () => { if (typeof toolbar === "function") toolbar(); });

// Puts a sheet icon in front of a button or row. Returns the element.
function addIcon(el, name, index, size = 28) {
  if (el) el.prepend(cellSpan(name, index, size, "sprite rowIcon"));
  return el;
}
const stationSheetIndex = { tray: 0, stove: 1, crock: 2, mortar: 3, mill: 4, pack: 5, compost: 6 };

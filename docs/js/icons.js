// Drawn icons in place of emoji. The words stay as they are in the code: when a panel or a message
// shows one of these emoji, it is covered by a picture of the same size (the text stays for screen readers).
const petIcon = { "🐔": 2, "🐓": 2, "🐃": 4, "🐄": 3, "🐮": 3, "🐕": 0, "🐶": 0, "🐈": 1, "🐱": 1, "🐷": 5 };
const standinIcon = { "🎉": "h_party", "🧒": "h_child", "🪔": "h_lamp", "🇹🇭": "h_flag", "💦": "h_water", "🛠": "h_work", "👑": "h_royal", "🌾": "h_rice", "🕯": "h_candle", "💙": "h_mother", "🕊": "h_father", "💛": "h_father",
  "📜": "h_law", "🎆": "h_fire", "🏆": "cup1", "🥇": "cup1", "🥈": "cup2", "🥉": "cup3", "📋": "d_orders", "📊": "d_chart", "💾": "d_save", "📰": "n_paper", "🪙": "k_coin" };
const itemIcon = { "🥚": "egg", "🥛": "milk", "🍌": "banana", "🐟": "fish", "🐠": "fry", "🌽": "c5", "🥬": "c28", "🪵": "m0", "🪨": "m2", "🎋": "m5", "🍄": "f1" };
const extraIcon = { "🩺": "vet", "🔧": "mech", "🪚": "wood", "🍳": "cook", "💍": "ring", "🗺": "map", "🌱": "seed" };
// Keepsakes from the villagers' stories are known by their names: [emoji, name] -> picture.
const keepIcon = { "ผู้ใหญ่บ้าน": "k_news", "ป้าแดง": "k_letter", "เฮียชัย": "k_weight", "น้าเปี๊ยก": "+map", "ยายมา": "+seed", "ครูแอน": "+notebook", "ช่างภูผา": "k_nail", "พี่ต้น": "+pick", "บัว": "k_recipe", "น้ำฝน": "k_rota", "เหมย": "k_coin", "พิมพ์ชนก": "k_mark", "สายธาร": "k_plank", "ลิน": "k_milk", "มะลิ": "k_flower" };
const iconCells = new Map(); // emoji -> [sheet address, cell, columns, height / width]
const fromSheet = (name, n) => [sheets[name].src, n, sheets[name].cols, sheets[name].h / sheets[name].w];
for (const [e, n] of Object.entries(petIcon)) iconCells.set(e, ["assets/life-pets.webp", n, 3, 1]);
for (const [e, n] of Object.entries(standinIcon)) iconCells.set(e, fromSheet("standin", standinOrder.indexOf(n)));
for (const [e, id] of Object.entries(itemIcon)) iconCells.set(e, fromSheet(...itemSprite(id)));
for (const [e, n] of Object.entries(extraIcon)) iconCells.set(e, fromSheet("extra", extraOrder.indexOf(n)));
iconCells.set("🏠", fromSheet("builder", 0));
const keepCells = new Map(Object.entries(keepIcon).map(([who, n]) => [ownStories[who].keep.slice(0, 2).join(" "), n[0] === "+" ? fromSheet("extra", extraOrder.indexOf(n.slice(1))) : fromSheet("standin", standinOrder.indexOf(n))]));
const iconFinder = new RegExp([...keepCells.keys()].map((k) => k.replace(/ .*/, "") + "\uFE0F?(?=" + k.replace(/^\S+/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")").concat([...iconCells.keys()].map((e) => e + "\uFE0F?")).join("|"), "gu");
function iconSpan(text, [src, n, cols, tall]) {
  const e = document.createElement("emo-pic"), size = 1.35;
  e.textContent = text;
  e.style.cssText = "height:" + size * tall + "em;background-image:url(" + src + ");background-size:" + cols * size + "em auto;background-position:-" + (n % cols) * size + "em -" + Math.floor(n / cols) * size * tall + "em";
  return e;
}
function dressText(node) {
  const text = node.nodeValue, up = node.parentElement;
  if (!up || up.closest("emo-pic, textarea, option, script, style, svg") || text.search(iconFinder) < 0) return;
  // One wrapper, so a flex row still counts icon and words as one piece.
  const line = document.createElement("emo-line"); let from = 0;
  for (const m of text.matchAll(iconFinder)) {
    const keep = [...keepCells].find(([k]) => text.startsWith(k.replace(/^\S+/, m[0]), m.index) && k.startsWith(m[0].replace("\uFE0F", "")));
    line.append(text.slice(from, m.index), iconSpan(m[0], keep ? keep[1] : iconCells.get(m[0].replace("\uFE0F", ""))));
    from = m.index + m[0].length;
  }
  line.append(text.slice(from));
  node.replaceWith(line);
}
function dressIcons(root) {
  if (root.nodeType === 3) return dressText(root);
  if (root.nodeType !== 1 || root.localName === "emo-line") return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [];
  while (walk.nextNode()) found.push(walk.currentNode);
  found.forEach(dressText);
}
const iconWatch = new MutationObserver((list) => { for (const m of list) for (const n of m.addedNodes) if (n.isConnected) dressIcons(n); });
for (const id of ["panel", "care", "msg", "doors"]) { const el = $(id); if (el) { dressIcons(el); iconWatch.observe(el, { childList: true, subtree: true }); } }

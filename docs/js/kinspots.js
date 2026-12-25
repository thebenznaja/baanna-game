// What there is to do in the three far scenes: picking tea, reading the stars, planting mangroves.
// s.kin = { tea: pouches for a good night (0-6), stars: [signs found], trees: [day each mangrove was planted] }
s.kin ??= {};
s.kin.tea ??= 0; s.kin.stars ??= []; s.kin.trees ??= [];
const teaMost = 6, teaRest = 10;
const kinEnergy = () => (s.kin.stars.length >= skySigns.length ? 5 : 0) + (s.kin.trees.length >= treeSpots.length ? 5 : 0);

Object.assign(spotJobs, {
  tea: { icon: "🍃", label: "เก็บยอดชา", about: "ใช้ 30 นาทีและพลังงาน 5 ได้ห่อชา คืนที่ชงดื่มก่อนนอน เช้ามาพลังงาน +" + teaRest, minutes: 30, energy: 5, run: () => pickTea() },
  star: { icon: "🔭", label: "ดูดาว", about: "หลังหกโมงเย็นวันที่ฝนไม่ตก หากลุ่มดาวให้ครบ " + 8 + " กลุ่ม", minutes: 30, run: () => watchStars() },
  mangrove: { icon: "🌱", label: "ปลูกโกงกาง", about: "ใช้ 30 นาทีและพลังงาน 6 ต้นที่ปลูกจะโตขึ้นในฉากจริง", minutes: 30, energy: 6, run: () => plantMangrove() },
});
const kinBlock = spotBlock;
spotBlock = function (place) {
  if (place === "star") {
    if (s.t < 720) return "ฟ้ายังสว่างอยู่ มาหลังหกโมงเย็นนะ";
    if (rain()) return "คืนนี้เมฆเต็มฟ้า รอวันที่ฝนไม่ตก";
  }
  return kinBlock(place);
};

// --- Tea ---
function pickTea() {
  tradeGame("vet", "เก็บยอดชา", "เด็ดใบคู่กับตูมหนึ่ง กดให้ตรงแถบเขียว", (stars) => {
    spotSpend("tea");
    const n = Math.min(teaMost - s.kin.tea, stars >= 3 ? 2 : 1), near = placeOf("แปะเส็ง") === "tea";
    s.kin.tea += n; if (near) addRel("แปะเส็ง", stars); save();
    return [["ได้ใบแก่ปนมาเยอะ แต่ก็หอม", "ยอดอ่อนเต็มครึ่งตะกร้า", near ? "แปะเส็งพยักหน้าช้า ๆ “มือเบาดี”" : "ยอดอ่อนล้วน ๆ ทั้งตะกร้า"][stars - 1] || "ได้มานิดหน่อย", n ? "ได้ห่อชา " + n + " ห่อ (มี " + s.kin.tea + "/" + teaMost + ")" : "ห่อชาเต็มแล้ว ชงดื่มก่อนนะ", "คืนนี้ก่อนนอนจะชงดื่มให้เอง ตื่นมาพลังงาน +" + teaRest];
  });
  hallWords("🍃 เก็บยอดชา", ["ใบคู่", "ตูมอ่อน", "ยอดสุดท้าย"], "🍃", () => panel.close());
}
const kinMorning = morningMarket;
morningMarket = function () {
  const r = kinMorning();
  s.kin.wake = 0;
  if (s.kin.tea > 0 && s.energy < maxEnergy()) { s.kin.tea--; const was = s.energy; s.energy = Math.min(maxEnergy(), was + teaRest); s.kin.wake = s.energy - was; }
  return r;
};

const kinReminders = reminderLines;
reminderLines = function () { const list = kinReminders(); if (s.kin.wake) list.push("🍵 ชาก่อนนอนของแปะเส็ง เช้านี้พลังงาน +" + s.kin.wake + " (เหลือ " + s.kin.tea + " ห่อ)"); return list; };

// --- Stars: find the ones that make the figure on the card, among others, with the sky turned a little ---
const skySigns = [
  { name: "ดาวไถ", icon: "🌾", seasons: [0, 2], text: "ฝรั่งเรียกเข็มขัดนายพราน ชาวนาไทยเห็นเป็นคันไถ ขึ้นหัวค่ำเมื่อหมดหน้านา", at: [[-52, -40], [40, -52], [-16, 0], [2, 4], [20, 8], [-36, 58], [54, 46]], lines: [[0, 2], [2, 3], [3, 4], [4, 1], [2, 5], [4, 6]] },
  { name: "ดาวลูกไก่", icon: "🐥", seasons: [0, 2], text: "ลูกไก่กระโดดตามแม่เข้ากองไฟด้วยความกตัญญู จึงได้ขึ้นมาอยู่ด้วยกันบนฟ้า", at: [[-34, 14], [-14, -4], [-6, 22], [12, -20], [20, 10], [40, 4]], lines: [[0, 1], [1, 3], [1, 2], [2, 4], [4, 5], [3, 4]] },
  { name: "ดาวธง", icon: "🚩", seasons: [0, 2], text: "รูปตัววีเหมือนธงสามเหลี่ยม ฝรั่งเห็นเป็นหน้าวัว", at: [[-50, -34], [-22, -8], [4, 14], [26, -6], [54, -30]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { name: "ดาวจระเข้", icon: "🐊", seasons: [0, 1], text: "เจ็ดดวง หางยาว หัวชี้ไปหาดาวเหนือ คนเดินเรือใช้หาทาง", at: [[-72, -22], [-46, -32], [-20, -22], [4, -8], [12, 26], [52, 30], [58, -6]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { name: "ดาวแมงป่อง", icon: "🦂", seasons: [0, 1], text: "หางงอนยาวอยู่ทางใต้ ดวงใจสีแดงชื่อดาวปาริชาต", at: [[-60, -44], [-34, -34], [-20, -10], [-10, 18], [8, 44], [36, 50], [56, 32]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { name: "ดาวว่าวปักเป้า", icon: "🪁", seasons: [0, 1], text: "สี่ดวงเป็นรูปว่าว ฝรั่งเรียกกางเขนใต้ ชี้ทิศใต้ให้คนเดินทะเล", at: [[0, -52], [-36, -4], [32, -12], [6, 52]], lines: [[0, 1], [1, 3], [3, 2], [2, 0]] },
  { name: "ดาวค้างคาว", icon: "🦇", seasons: [1, 2], text: "ห้าดวงเหมือนค้างคาวกางปีก อยู่ตรงข้ามดาวจระเข้พอดี", at: [[-60, -24], [-30, 22], [0, -10], [30, 24], [60, -20]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { name: "ดาวสามเหลี่ยมฤดูฝน", icon: "🔺", seasons: [1, 2], text: "สองในสามดวงคือหญิงทอผ้ากับชายเลี้ยงวัว ได้เจอกันปีละครั้ง", at: [[-14, -56], [-52, 30], [56, 14], [8, -10]], lines: [[0, 1], [1, 2], [2, 0], [0, 3]] },
];
let sky = null;
function quietButton(text, fn) { const b = control(text, fn); b.className = "outline"; return b; }
function starBook() {
  const body = spotPage("🔭 สมุดดาวของก้าน", "พบแล้ว " + s.kin.stars.length + "/" + skySigns.length + " • ครบทุกกลุ่ม พลังงานสูงสุด +5"), list = shopEl("div", "signList");
  skySigns.forEach((q, i) => {
    const got = s.kin.stars.includes(i), row = shopEl("div", "signCard" + (got ? "" : " unseen")), words = shopEl("div");
    words.append(shopEl("strong", "", got ? q.name : "ยังไม่พบ"), shopEl("small", "", got ? q.text : "มองเห็นใน" + q.seasons.map((n) => "ฤดู" + seasons[n]).join(" และ")));
    row.append(signPicture(q, 74, got), words); list.append(row);
  });
  body.append(list, quietButton("ปิดสมุด", () => panel.close()));
}
function signPicture(q, size, lines = true, turn = 0) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), put = (tag, at) => { const e = document.createElementNS(svg.namespaceURI, tag); for (const k in at) e.setAttribute(k, at[k]); box_.append(e); return e; };
  const box_ = document.createElementNS(svg.namespaceURI, "g");
  svg.setAttribute("viewBox", "-90 -75 180 150"); svg.setAttribute("width", size); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "signArt");
  box_.setAttribute("transform", "rotate(" + turn + ")"); svg.append(box_);
  if (lines) for (const [a, b] of q.lines) put("line", { x1: q.at[a][0], y1: q.at[a][1], x2: q.at[b][0], y2: q.at[b][1], stroke: "#9fc3ff", "stroke-width": 2 });
  for (const [x, y] of lines ? q.at : []) put("circle", { cx: x, cy: y, r: 5, fill: "#fff3bd" });
  if (!lines) put("text", { x: 0, y: 20, "text-anchor": "middle", "font-size": 60, fill: "#7f93c4" }).textContent = "?";
  return svg;
}
function watchStars() {
  const now = skySigns.map((q, i) => i).filter((i) => skySigns[i].seasons.includes(season())), left = now.filter((i) => !s.kin.stars.includes(i));
  const rnd = talkRandom("sky" + s.day), pool = left.length ? left : now, i = pool[Math.floor(rnd() * pool.length)], q = skySigns[i];
  const turn = Math.round((rnd() - 0.5) * 70), a = turn * Math.PI / 180, spots = q.at.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
  const mx = (rnd() - 0.5) * 60, my = (rnd() - 0.5) * 24;
  const stars = spots.map(([x, y], n) => [x + mx, y + my, n]);
  for (let tries = 0; stars.length < q.at.length + 9 && tries < 400; tries++) {
    const x = (rnd() - 0.5) * 270, y = (rnd() - 0.5) * 176;
    if (stars.every(([p, r]) => Math.hypot(p - x, r - y) > 25)) stars.push([x, y, -1]);
  }
  stars.sort((p, r) => p[0] - r[0]);
  sky = { i, hit: new Set(), miss: 0 };
  const body = spotPage("🔭 หา" + q.name, "แตะดาว " + q.at.length + " ดวงให้ตรงกับแผ่นดาว ฟ้าคืนนี้เอียงไปนิดหนึ่ง"), field = shopEl("div", "skyField"), card = shopEl("div", "skyCard"), word = shopEl("p", "", "ยังไม่ได้แตะดวงไหนเลย");
  word.setAttribute("aria-live", "polite"); card.append(signPicture(q, 118), shopEl("small", "", "แผ่นดาว"));
  const art = document.createElementNS("http://www.w3.org/2000/svg", "svg"); art.setAttribute("viewBox", "-150 -100 300 200"); art.setAttribute("aria-hidden", "true"); field.append(art);
  stars.forEach(([x, y, n], k) => {
    const b = control("", () => {
      if (sky.hit.has(n) || b.disabled) return;
      if (n < 0) { sky.miss++; b.disabled = true; b.classList.add("wrong"); tone(220, 0.15, "sine"); word.textContent = "ดวงนี้ไม่ใช่ ลองเทียบมุมกับแผ่นดาวอีกที"; return; }
      sky.hit.add(n); b.classList.add("right"); b.setAttribute("aria-pressed", "true"); tone(523 + sky.hit.size * 70, 0.2, "sine");
      for (const [p, r] of q.lines) if ((p === n || r === n) && sky.hit.has(p) && sky.hit.has(r)) {
        const l = document.createElementNS(art.namespaceURI, "line"), at = { x1: spots[p][0] + mx, y1: spots[p][1] + my, x2: spots[r][0] + mx, y2: spots[r][1] + my, stroke: "#9fc3ff", "stroke-width": 1.6 };
        for (const m in at) l.setAttribute(m, at[m]); art.append(l);
      }
      word.textContent = "เจอแล้ว " + sky.hit.size + " จาก " + q.at.length;
      if (sky.hit.size === q.at.length) starsDone(q, body);
    });
    b.className = "skyStar"; b.setAttribute("aria-label", "ดาวดวงที่ " + (k + 1)); b.dataset.n = n;
    b.style.left = (x + 150) / 3 + "%"; b.style.top = (y + 100) / 2 + "%"; field.append(b);
  });
  body.append(card, field, word, quietButton("พอแค่นี้ก่อน", () => panel.close()));
}
function starsDone(q, body) {
  const fresh = !s.kin.stars.includes(sky.i), near = placeOf("ก้าน") === "star", rest = Math.max(4, 12 - sky.miss * 2);
  spotSpend("star");
  if (fresh) { s.kin.stars.push(sky.i); if (near) addRel("ก้าน", 3); }
  s.energy = Math.min(maxEnergy(), s.energy + rest); save();
  [659, 784, 1047].forEach((f, k) => tone(f, 0.4, "sine", k * 0.18));
  body.querySelectorAll("button, p").forEach((e) => { if (e.classList.contains("skyStar")) e.disabled = true; else e.remove(); });
  const all = s.kin.stars.length === skySigns.length;
  body.append(shopEl("h3", "", q.icon + " " + q.name), shopEl("p", "", q.text), shopEl("p", "fishNew", (fresh ? "🆕 ลงสมุดดาว " + s.kin.stars.length + "/" + skySigns.length + " • " : "") + "พลังงาน +" + rest + (fresh && all ? " • ✨ ครบทุกกลุ่ม พลังงานสูงสุด +5" : "")));
  const acts = shopEl("div", "row"); acts.append(quietButton("เปิดสมุดดาว", () => starBook()), quietButton("ปิด", () => panel.close())); body.append(acts);
}

// --- Mangroves: every tree planted stands in the scene and grows ---
const treeSpots = [[560, 620], [600, 480], [640, 680], [700, 470], [820, 650], [860, 610], [880, 440], [960, 530], [1000, 610], [1060, 500], [780, 740], [900, 740]];
const treeSteps = [[4, "ตกปลาที่ท่าเรือได้เพิ่มวันละ 1 ครั้ง"], [8, "เจอปลาหายากในทะเลง่ายขึ้น"], [12, "พลังงานสูงสุด +5"]];
const treeAge = (day) => s.day - day;
const kinTimes = Object.getOwnPropertyDescriptor(spotJobs.beach, "times"), beachTimes = () => (kinTimes.get ? kinTimes.get() : kinTimes.value);
Object.defineProperty(spotJobs.beach, "times", { configurable: true, enumerable: true, get: () => beachTimes() + (s.kin.trees.length >= 4 ? 1 : 0) });
function plantMangrove() {
  const full = s.kin.trees.length >= treeSpots.length, near = placeOf("อิงฟ้า") === "mangrove";
  tradeGame("vet", "ปลูกโกงกาง", "กดให้ตรงจังหวะคลื่นถอย", (stars) => {
    spotSpend("mangrove");
    if (!full) s.kin.trees.push(s.day);
    if (near) addRel("อิงฟ้า", stars);
    save();
    const n = s.kin.trees.length, step = !full && treeSteps.find(([k]) => k === n), next = treeSteps.find(([k]) => k > n);
    return [full ? "เดินดูต้นที่ปลูกไว้ครบทุกต้น ผูกหลักให้แน่นขึ้น" : ["ต้นเอียงไปนิด แต่รากจับโคลนแล้ว", "ปักลงโคลนนุ่ม ๆ พอดี", near ? "อิงฟ้าปรบมือจนโคลนกระเด็น “ตรงเป๊ะเลยค่ะ!”" : "ตั้งตรงสวยทั้งต้น"][stars - 1] || "ปักลงไปแล้ว ต้องลุ้นคลื่นหน่อย",
      "ป่าของเรา " + n + "/" + treeSpots.length + " ต้น", step ? "✨ " + step[1] : next ? "ครบ " + next[0] + " ต้น: " + next[1] : "ป่าเต็มแล้ว ขอบคุณนะ"];
  });
  hallWords(full ? "🌳 ดูแลป่าชายเลน" : "🌱 ปลูกโกงกาง", ["คลื่นถอย", "กดโคลน", "ผูกหลัก"], "🌊", () => panel.close());
}
const kinPool = fishPool;
fishPool = function (water) { const list = kinPool(water); return water === "sea" && s.kin.trees.length >= 8 ? list.map(([id, odds, rare]) => [id, rare >= 3 ? odds * 1.3 : odds, rare]) : list; };
const kinThings = zoneThings;
zoneThings = function (zone, left, now) {
  const list = kinThings(zone, left, now);
  if (zone === "mangrove") s.kin.trees.forEach((day, i) => {
    const [x, y] = treeSpots[i], age = treeAge(day), name = age < 4 ? "sprout" : "mangrove", k = age < 4 ? 1.5 : age < 10 ? 0.8 : age < 20 ? 1.15 : 1.5;
    list.push([y, left + x, () => propPic(g, "stage_props", name, 0, 0, k)]);
  });
  return list;
};
// In these scenes the day's work is offered wherever one stands, until it is done; after that the usual things are.
const kinOffer = spotOffer;
spotOffer = function () {
  const o = kinOffer(), zone = town && !hall && zoneHere();
  if (!spotJobs[zone] || !["tea", "star", "mangrove"].includes(zone)) return o;
  if (o && zone === "mangrove" && o.key.startsWith("water")) o.text = "🎣 ตกปลา • ป่าชายเลน";
  if ((!o || o.key.startsWith("water")) && !spotBlock(zone)) return { key: zone, text: spotJobs[zone].icon + " " + spotJobs[zone].label, done: false, run: () => doSpot(zone) };
  return o;
};
// A talk in the far scenes has the scene itself behind it, not the painted map.
const kinScene = drawScene;
drawScene = function (q) {
  const r = kinScene(q), view = panel.querySelector(".talkView"), zone = townPlaces[scene?.at]?.zone;
  if (view && !townRooms[scene.at] && ["tea", "star", "mangrove"].includes(zone)) { view.classList.add("inRoom"); view.style.setProperty("--room", (scene.title && (s.t >= 720 || zone === "star") ? "linear-gradient(#0b1440b8,#0b144078)," : "") + "url(../assets/back_" + zone + ".webp)"); }
  return r;
};

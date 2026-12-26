// Running the main story and the personal stories of sagas.js.
// s.story = { on: { key: { i: step, d: its progress } }, done: { key: day }, xp: spare points of the school }
// key: a chapter id, or a villager's name for a personal story. Progress d by kind of step:
//   join { joined: [who], no: { who: day } }, store { got: { item: n } }, work { n, last }, find { got: 1 }
s.story ??= { on: {}, done: {}, xp: 0 };
s.story.pick ??= {}; // the way chosen in a chapter of sagas2.js: { chapter: 0-2 }
const isChapter = (key) => mainStory.some((c) => c.id === key);
const sagaOf = (key) => mainStory.find((c) => c.id === key) || (ownStories[key] && { id: key, lead: key, icon: "📗", ...ownStories[key] }) || (Object.hasOwn(farStories, key) && { id: key, ...farStories[key] }) || undefined;
for (const key of Object.keys(s.story.on)) if (!sagaOf(key)?.steps[s.story.on[key].i]) delete s.story.on[key];
const storyDone = (key) => key in s.story.done;
const storyGap = 3, ownMax = 3;
const nextChapter = () => mainStory.find((c) => !storyDone(c.id));
const activeStories = () => Object.keys(s.story.on);
const palCount = () => villagerNames.filter((w) => npcHearts(w) >= 2).length;
// Why a story cannot start yet; "" when its first scene is waiting.
function storyWait(key) {
  if (s.story.on[key] || storyDone(key)) return "";
  if (isChapter(key)) {
    const c = sagaOf(key), before = mainStory[mainStory.indexOf(c) - 1];
    if (before && !storyDone(before.id)) return "ทำบทก่อนหน้าให้จบก่อน";
    const day = before ? s.story.done[before.id] + storyGap : 5;
    if (s.day < day) return "เริ่มได้วันที่ " + day + " ของเกม";
    return palCount() < c.pals ? "สนิทกับชาวบ้าน 2 หัวใจให้ครบ " + c.pals + " คน (ตอนนี้ " + palCount() + ")" : "";
  }
  const far = Object.hasOwn(farStories, key) && farStories[key];
  if (far) {
    if (!storyDone(far.after)) return "ทำเรื่อง “" + sagaOf(far.after).name + "” ให้จบก่อน";
    if (npcHearts(far.lead) < far.hearts) return "สนิทกันถึง " + far.hearts + " หัวใจก่อน";
    const day = s.story.done[far.after] + storyGap;
    if (s.day < day) return "มีเรื่องต่อวันที่ " + day + " ของเกม";
  }
  const { after } = far ? {} : ownStories[key];
  if (!far && npcHearts(key) < 4) return "สนิทกันถึง 4 หัวใจก่อน";
  if (after !== undefined && !known(key).ev.includes(after)) return "ผ่านเหตุการณ์หัวใจที่ " + (after + 1) + " กับ" + key + "ก่อน";
  return activeStories().filter((k) => !isChapter(k)).length >= ownMax ? "ทำเรื่องที่ค้างไว้ให้จบก่อน (ทำพร้อมกันได้ " + ownMax + " เรื่อง)" : "";
}
const readyTale = (who) => talesOf(who).find(canStart); // the next personal story someone would tell
const canStart = (key) => !s.story.on[key] && !storyDone(key) && metWho(sagaOf(key).lead) && !storyWait(key);
const stepNow = (key) => { const on = s.story.on[key]; return on && (on.end ? { k: "meet", who: sagaOf(key).lead, lines: [], end: 1, d: {} } : { ...sagaOf(key).steps[on.i], d: on.d }); };

// --- Things asked for; "veg" is any crop, the cheapest and plainest first ---
const vegSlots = () => s.inv.bag.filter((u) => u && /^c\d+$/.test(u.id));
const haveItem = (id) => (id === "veg" ? vegSlots().reduce((n, u) => n + u.n, 0) : countItem("bag", id));
const nameItem = (id) => (id === "veg" ? "ผักอะไรก็ได้" : itemInfo(id).name);
function takeItem(id, n) {
  if (id !== "veg") return removeItem("bag", id, n);
  const kinds = [...new Set(vegSlots().map((u) => u.id))].sort((a, b) => itemBase(a) - itemBase(b));
  for (const k of kinds) { const m = Math.min(n, countItem("bag", k)); if (m) removeItem("bag", k, m); n -= m; }
}

// --- Going on ---
function startStory(key) {
  const c = sagaOf(key);
  scene.title = c.icon + " " + c.name;
  storyLines(c.open, () => { s.story.on[key] = { i: 0, d: {} }; s.t = Math.min(1079, s.t + 10); save(); scene.note = "เริ่มเรื่อง “" + c.name + "” แล้ว ดูต่อได้ที่ เมนู → เรื่องราว"; backToHub(c.lead); });
}
function backToHub(who) { if (!scene) return; scene.who = who; scene.title = ""; hub(who); }
// Moves on; after the last step the closing scene plays with the leader.
function nextStep(key, after) {
  const on = s.story.on[key], c = sagaOf(key);
  if (on.i + 1 < c.steps.length) { on.i++; on.d = {}; save(); return after(); }
  on.end = 1; save(); // closing scene; can be heard again from the leader if it is left halfway
  finaleOf(key);
}
function finaleOf(key) {
  const c = sagaOf(key), main = isChapter(key);
  if (!scene) storyScene(c.lead, "", main ? placeForHap(c) : town ? placeForHap({ zone: zoneSpot(...farmerUnit())[0] }) : "farm");
  scene.title = c.icon + " " + c.name;
  storyLines(c.end.slice(0, -1).map(([w, line, mood]) => [w, Array.isArray(line) ? line[s.story.pick[key] || 0] : line, mood]), () => {
    delete s.story.on[key]; s.story.done[key] = s.day;
    const [who, line, mood = 1] = c.end[c.end.length - 1], n = addRel(c.lead, 8);
    if (main) for (const st of c.steps) if (st.k === "join") for (const w of Object.keys(st.who)) addRel(w, 3);
    scene.who = c.lead; scene.gain = n;
    scene.note = main ? "✨ " + c.perk : c.keep[0] + " ได้" + c.keep[1] + " • " + hapGift(c.gift) + (c.perk ? " • ✨ " + c.perk : "");
    applyStory();
    if (town && !hall && !townWalkable(s.x, s.y)) townPut(...townFree(...farmerUnit()));
    save(); tone(523, 0.2); tone(659, 0.3, "sine", 0.15); tone(784, 0.5, "sine", 0.3);
    tell(who, line, mood, () => { endTalk(); if (main) storyBook(0); }, 5);
  });
}
// What can be said about stories; added to the talk menu by hub() in talk.js.
function storyButtons(who) {
  const out = [], c = nextChapter(), title = (key) => { const q = sagaOf(key); scene.title = q.icon + " " + q.name; };
  if (c && c.lead === who && canStart(c.id)) out.push(["📖 " + c.name, () => startStory(c.id)]);
  const tale = readyTale(who);
  if (tale) out.push(["📗 " + sagaOf(tale).name, () => startStory(tale)]);
  for (const key of activeStories()) {
    const st = stepNow(key), lead = sagaOf(key).lead;
    const go = () => nextStep(key, () => backToHub(who));
    const playStep = () => {
      if (st.end) return finaleOf(key);
      title(key);
      if (!st.ask) return storyLines(st.lines, go);
      const [w, line, mood] = st.lines[st.lines.length - 1];
      storyLines(st.lines.slice(0, -1), () => storyAsk(key + s.day, w, line, mood || 0, st.ask, () => { scene.gain = 0; go(); }));
    };
    if (st.k === "choose" && st.who === who) out.push(["✒️ " + sagaOf(key).name, () => {
      title(key);
      const [w, line, mood = 0] = st.lines[st.lines.length - 1];
      storyLines(st.lines.slice(0, -1), () => ask(w, line, st.ways.map((x, n) => [x[0], n]), mood, ([, n]) => { s.story.pick[key] = n; scene.gain = addRel(w, 3); save(); tell(w, st.ways[n][1], 1, () => { scene.gain = 0; go(); }, 5); }));
    }]);
    if (st.k === "meet" && st.who === who) out.push(["💬 เรื่อง" + sagaOf(key).name, playStep]);
    if (st.k === "give" && st.who === who) {
      const short = st.items.filter(([id, n]) => haveItem(id) < n);
      out.push([short.length ? "ยังขาด " + short.map(([id, n]) => nameItem(id) + " " + haveItem(id) + "/" + n).join(", ") : "ให้ของ: " + sagaOf(key).name, () => { for (const [id, n] of st.items) takeItem(id, n); playStep(); }, short.length > 0]);
    }
    if (st.k === "find" && lead === who) out.push(st.d.got ? ["คืน" + st.thing, playStep] : ["ถามเรื่อง" + st.thing, () => { title(key); tell(who, isChapter(key) && key === "bell" ? "สายธารบอกว่าลากขึ้นมาไว้บนหาดแล้ว ใกล้สะพานท่าเรือ" : st.clue, 0, () => backToHub(who)); }]);
    if (st.k === "join" && st.who[who] && !st.d.joined?.includes(who)) {
      const wait = st.d.no?.[who] === s.day, [line, answers] = st.who[who];
      out.push([wait ? "พรุ่งนี้ค่อยชวนใหม่" : "🤝 ชวนมาช่วย" + sagaOf(key).name, () => {
        const d = s.story.on[key].d; title(key);
        storyAsk(key + s.day, who, line, 0, answers, (hearts) => {
          scene.gain = 0;
          if (!hearts) { (d.no ??= {})[who] = s.day; save(); return backToHub(who); }
          (d.joined ??= []).push(who);
          const all = Object.keys(st.who).length;
          scene.note = who + "มาช่วยแล้ว " + d.joined.length + "/" + all; tone(660, 0.15);
          if (d.joined.length >= all) return go();
          save(); backToHub(who);
        });
      }, wait]);
    }
  }
  return out;
}

// --- At the building site, and where things lie ---
const workAt = (key, st) => (st.zone ? { zone: st.zone, at: st.at } : { zone: sagaOf(key).zone, at: sagaOf(key).site });
const storeLeft = (st) => st.items.filter(([id, n]) => (st.d.got?.[id] || 0) < n);
function storyOffer() {
  if (!town || hall || hapRun) return null;
  for (const key of activeStories()) {
    const st = stepNow(key), c = sagaOf(key);
    if (st.k === "find" && !st.d.got) {
      const me = playerIn(st.zone);
      if (me && flatGap(me, ...st.at) < 110) return { key: "story" + key, text: "✋ เก็บ" + st.thing, done: false, run() { s.story.on[key].d.got = 1; save(); tone(660, 0.12); tone(880, 0.18, "sine", 0.1); say("เจอ" + st.thing + "แล้ว เอาไปให้" + c.lead); } };
    }
    if (st.k !== "store" && st.k !== "work") continue;
    const { zone, at } = workAt(key, st), me = playerIn(zone);
    if (!me || flatGap(me, ...at) > 165) continue;
    if (st.k === "store") return { key: "store" + key + JSON.stringify(st.d), text: "📦 ใส่ของ: " + c.name, done: false, run: () => storePage(key) };
    const rest = st.d.last === s.day;
    return { key: "work" + key + st.d.n + rest, text: "🔨 " + (rest ? "วันนี้ลงแรงแล้ว " : "ลงแรง ") + (st.d.n || 0) + "/" + st.days, done: rest, run: () => workStory(key) };
  }
  return null;
}
const storySpot = spotOffer;
spotOffer = function () { const o = storySpot(); return o && /^(hap|pick|run)/.test(o.key) ? o : storyOffer() || o; };
function storePage(key) {
  const c = sagaOf(key), st = stepNow(key), d = s.story.on[key].d, got = d.got ??= {};
  const body = spotPage(c.icon + " " + c.name, "ทยอยใส่ได้ ของเอามาจากกระเป๋า");
  for (const [id, n] of st.items) {
    const row = shopEl("div", "spotNote swapRow"), left = n - (got[id] || 0), put = Math.min(left, haveItem(id));
    const b = control(!left ? "ครบแล้ว" : put ? "ใส่ " + put : "ไม่มีในกระเป๋า", () => {
      if (!put) return;
      takeItem(id, put); got[id] = (got[id] || 0) + put; save(); tone(520, 0.12);
      if (storeLeft(stepNow(key)).length) return storePage(key);
      panel.close(); nextStep(key, () => say("ของครบแล้ว! ลงแรงสร้างได้เลย"));
    });
    b.className = "primary"; b.disabled = !put;
    row.append(itemArt(id === "veg" ? "c0" : id, 44), shopEl("strong", "", nameItem(id)), shopEl("small", "", (got[id] || 0) + "/" + n), b);
    body.append(row);
  }
}
function workStory(key) {
  const c = sagaOf(key), st = stepNow(key), d = s.story.on[key].d;
  if (d.last === s.day) return say("วันนี้ลงแรงไปแล้ว พรุ่งนี้มาต่อ");
  if (s.energy < st.energy) return say("ต้องมีพลังงาน " + st.energy + " ถึงจะลงแรงได้");
  if (s.t > 1020) return say("ดึกแล้ว พรุ่งนี้ค่อยมาทำต่อ");
  keys = {}; queue = []; talkGoal = null;
  tradeGame("wood", c.icon + " " + c.name, st.text || "ชาวบ้านมาช่วยกันสร้าง วันที่ " + ((d.n || 0) + 1) + " จาก " + st.days, (stars) => {
    d.n = (d.n || 0) + 1; d.last = s.day;
    s.energy = Math.max(0, s.energy - st.energy); s.t = Math.min(1079, s.t + 45); addRel(c.lead, stars);
    return ["งานคืบหน้า " + d.n + "/" + st.days, "พลังงาน −" + st.energy + " • หัวใจ" + c.lead + " +" + stars];
  });
  if (st.text) tradeRun.words = ["ค่อย ๆ จับ", "ออกแรง", "เก็บงาน"], tradeRun.show();
  tradeRun.back = () => { panel.close(); if (d.n >= st.days) nextStep(key, () => say("เรียบร้อย! ต่อไป: " + stepText(key).split(":")[0])); };
}

// --- Finished things stand in their scenes for good ---
const plainProps = {};
function applyStory() {
  for (const zone of new Set(mainStory.map((c) => c.zone))) {
    const done = mainStory.filter((c) => c.zone === zone && storyDone(c.id)), z = townZones[zone]; // a scene can hold two of them
    if (!done.length) continue;
    const base = plainProps[zone] ??= z.props, drop = done.flatMap((c) => c.drop || []);
    z.props = [...base.filter(([, x, y]) => !drop.some(([a, b]) => a === x && b === y)), ...done.map((c) => [c.prop, ...c.site, c.size, ...(c.block || [0, 0])])];
  }
}
applyStory();
const storyThings = zoneThings;
zoneThings = function (zone, left, now) {
  const out = storyThings(zone, left, now), add = (x, y, name, k) => out.push([y, left + x, () => { propPic(g, "stage_props", name, 0, 0, k); }]);
  for (const key of activeStories()) {
    const st = stepNow(key), c = sagaOf(key);
    if (isChapter(key) && c.zone === zone && (st.k === "store" || st.k === "work")) add(...siteFoot(c), "worksite", 1.5);
    if (st.k === "work" && st.zone === zone) out.push([st.at[1], left + st.at[0], () => { propPic(g, "stage_props", st.zone === "beach" ? "boat" : "pot1", 0, 0, 1.6); }]);
    if (st.k === "find" && st.zone === zone && !st.d.got) out.push([st.at[1], left + st.at[0], () => { propPic(g, "stage_props", st.prop, 0, 0, 1.5); hapGlint(now); }]);
    if ((st.k === "store" || st.k === "work") && workAt(key, st).zone === zone && st.d.last !== s.day) { const [x, y] = isChapter(key) ? siteFoot(c) : st.at; out.push([y + 1, left + x, () => { g.translate(0, -1); hapMark(now, 78); }]); }
  }
  return out;
};
// Building materials lie on dry ground next to what is being built in the water.
const siteFoot = (c) => c.pile || c.site;

// --- Perks ---
const storyIrrigate = irrigate;
irrigate = function () {
  storyIrrigate();
  if (!storyDone("weir")) return;
  let n = 12 - (s.story.water?.[0] === s.day ? s.story.water[1] : 0);
  for (const p of Object.values(s.tiles)) { if (n <= 0) break; if (p.kind === "plant" && !p.wet && !p.wilted) { p.wet = p.auto = true; n--; } }
  s.story.water = [s.day, 12 - n];
};
const schoolXp = (n) => { const rate = (storyDone("school") ? 0.2 : 0) + (storyDone("page213") ? 0.1 : 0); if (!rate) return n; const all = (s.story.xp || 0) + n * rate, more = Math.floor(all + 1e-9); s.story.xp = Math.round((all - more) * 100) / 100; return n + more; };
const storyAddXp = addXp, storyTradeXp = tradeXp;
addXp = function (t, n = 1) { return storyAddXp(t, skillTools.includes(t) ? schoolXp(n) : n); };
tradeXp = function (id, n) { return storyTradeXp(id, schoolXp(n)); };

// The second notebook: orders.js (guest), finds.js (light), meals.js (nurse) and talk.js (play) ask storyDone themselves.
function seedGift() {
  if (!storyDone("seed") || (s.day - s.story.done.seed) % 7 || s.day === s.story.done.seed) return "";
  const pool = crops.map((c, i) => i).filter((i) => inSeason(i)), way = s.story.pick.seed || 0;
  const list = way === 0 ? pool.sort((a, b) => crops[a][3] - crops[b][3]).slice(0, 5) : way === 1 ? pool.sort((a, b) => crops[b][2] - crops[a][2]).slice(0, 5) : pool;
  const got = {};
  shuffled(list, "seed" + s.day).slice(0, way === 2 ? 4 : 1).forEach((i) => { got[i] = way === 0 ? 6 : way === 1 ? 2 : 1; });
  for (const i in got) bag.seeds[i] += got[i];
  return " • ธนาคารเมล็ดแบ่งให้: " + Object.entries(got).map(([i, n]) => crops[i][0] + " " + n).join(", ");
}
const seedMorning = morningMarket;
morningMarket = function () { return seedMorning() + seedGift(); };
// The third notebook: a cup of tea on the hill road, word of the rain, fertilizer from the mangroves, better prices.
const restTea = 12;
const teaOffer = spotOffer;
spotOffer = function () {
  const o = teaOffer();
  if (o || !town || hall || !storyDone("rest")) return o;
  const c = sagaOf("rest"), me = playerIn(c.zone), had = s.story.tea === s.day;
  if (!me || flatGap(me, ...c.site) > 120) return o;
  return { key: "resttea" + had, text: had ? "🍵 วันนี้ดื่มแล้ว" : "🍵 พักดื่มชา", done: had, run() {
    if (s.story.tea === s.day) return say("วันนี้ดื่มไปแล้ว เหลือไว้ให้คนถัดไป");
    if (s.energy >= maxEnergy()) return say("ยังไม่เหนื่อยเลย เก็บไว้ดื่มขากลับดีกว่า");
    s.story.tea = s.day; s.t = Math.min(1079, s.t + 10); const was = s.energy; s.energy = Math.min(maxEnergy(), s.energy + restTea); save(); tone(523, 0.15); tone(659, 0.2, "sine", 0.1);
    say("ชายังอุ่นอยู่ พลังงาน +" + Math.round(s.energy - was));
  } };
};
function rainWord() {
  if (!storyDone("screen") || rain()) return "";
  const d = [1, 2, 3].find((n) => rainOn(s.day + n));
  return d ? "🌧 ก้านบอกว่า" + (d === 1 ? "พรุ่งนี้" : "อีก " + d + " วัน") + "ฝนจะตก" : "";
}
function mudGift() {
  if (!storyDone("deck") || s.day === s.story.done.deck || (s.day - s.story.done.deck) % 5) return "";
  const to = ["store", "bag"].find((b) => roomFor(b, "fz3", 3));
  if (!to) return "";
  addItem(to, "fz3", 3);
  return " • 🦀 อิงฟ้าฝากปุ๋ยอินทรีย์มาให้ 3 ถุง" + (to === "store" ? " (อยู่ในคลัง)" : "");
}
// The fishermen's thanks for the crab bank.
function fishGift() {
  if (!storyDone("withdraw") || s.day === s.story.done.withdraw || (s.day - s.story.done.withdraw) % 7) return "";
  const to = ["store", "bag"].find((b) => roomFor(b, "fish", 3));
  if (!to) return "";
  addItem(to, "fish", 3);
  return " • 🐟 คนเรือฝากปลานิลมาให้ 3 ตัว" + (to === "store" ? " (อยู่ในคลัง)" : "");
}
const fishMorning = morningMarket;
morningMarket = function () { return fishMorning() + fishGift(); };
const mudMorning = morningMarket;
morningMarket = function () { return mudMorning() + mudGift(); };
const plainProduct = productPrice;
productPrice = function (i) { return Math.round(plainProduct(i) * (storyDone("label") ? 1.08 : 1) * (storyDone("onetable") ? 1.03 : 1)); };
// The light on the pier turns all night, in the colour that was chosen; the stage has its row of bulbs.
const storyLamps = drawZoneLamps;
drawZoneLamps = function (z, ox, oy) {
  storyLamps(z, ox, oy);
  const dark = Math.max(0, Math.min(1, (s.t - 690) / 60)), glow = (x, y, r, c, a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, c); f.addColorStop(1, c.slice(0, 7) + "00"); g.globalAlpha = a * dark; g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (!dark) return;
  g.save(); g.globalCompositeOperation = "lighter";
  if (z === townZones.beach && storyDone("light")) {
    const c = sagaOf("light"), x = c.site[0] + ox, y = c.site[1] + oy - 122 * c.size, tone = ["#ff9a3c", "#e8f0ff", "#7dff9a"][s.story.pick.light || 0], a = performance.now() / 2600;
    glow(x, y, 70, tone, 0.8);
    for (const turn of [0, Math.PI]) {
      const u = Math.cos(a + turn), v = Math.sin(a + turn) * 0.5, f = g.createLinearGradient(x, y, x + u * 420, y + v * 420);
      f.addColorStop(0, tone + "b0"); f.addColorStop(1, tone + "00"); g.globalAlpha = 0.6 * dark; g.fillStyle = f;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + u * 420 - v * 90, y + v * 420 + u * 45); g.lineTo(x + u * 420 + v * 90, y + v * 420 - u * 45); g.fill();
    }
  }
  if (z === townZones.park && storyDone("play")) { const c = sagaOf("play"); glow(c.site[0] + ox, c.site[1] + oy - 70, 130, "#ffd27a", 0.55); }
  if (z === townZones.hill && storyDone("rest")) { const c = sagaOf("rest"); glow(c.site[0] + ox, c.site[1] + oy - 36, 120, "#ffb85a", 0.55); }
  if (z === townZones.star && storyDone("screen")) { const c = sagaOf("screen"); glow(c.site[0] + ox + 14, c.site[1] + oy - 92, 150, "#e8f0ff", 0.4 + 0.06 * Math.sin(performance.now() / 90)); }
  if (z === townZones.mangrove && storyDone("deck")) { const c = sagaOf("deck"); glow(c.site[0] + ox - 40, c.site[1] + oy - 80, 90, "#ffd27a", 0.5); }
  if (z === townZones.lane && storyDone("label")) { const c = sagaOf("label"); glow(c.site[0] + ox, c.site[1] + oy - 44, 110, "#ffd27a", 0.45); }
  if (z === townZones.square && storyDone("table")) { const c = sagaOf("table"); glow(c.site[0] + ox, c.site[1] + oy - 36, 130, "#ffb85a", 0.55); }
  if (z === townZones.gate && storyDone("guest")) { const c = sagaOf("guest"); glow(c.site[0] + ox, c.site[1] + oy - 40, 110, "#ffb85a", 0.5); }
  g.restore();
};

// --- The notebook "สมุดบันทึก"; its third page is in finds.js ---
function stepText(key) {
  const st = stepNow(key), c = sagaOf(key), list = (items, has) => items.map(([id, n]) => nameItem(id) + " " + Math.min(n, has(id)) + "/" + n).join(" • ");
  if (st.k === "meet") return "ไปคุยกับ" + st.who;
  if (st.k === "choose") return "ไปช่วย" + st.who + "ตัดสินใจ";
  if (st.k === "give") return (st.text || "หาของให้" + st.who) + ": " + list(st.items, haveItem) + " → " + st.who;
  if (st.k === "find") return st.d.got ? "เอา" + st.thing + "ไปให้" + c.lead : "ตามหา" + st.thing + " “" + st.clue + "”";
  if (st.k === "join") return "ชวนคนมาช่วย: " + Object.keys(st.who).map((w) => (st.d.joined?.includes(w) ? "✓ " : "○ ") + w).join("  ");
  if (st.k === "store") return "ขนของไปกองไว้ที่" + townZones[c.zone].name + ": " + list(st.items, (id) => st.d.got?.[id] || 0);
  return (st.text || "ลงแรงสร้างที่" + townZones[c.zone].name) + " วันละครั้ง " + (st.d.n || 0) + "/" + st.days + (st.d.last === s.day ? " • วันนี้ทำแล้ว" : "");
}
// Whom or where to go for the step: a place of the village, or "" when that person is at home.
function stepPlace(key) {
  const st = stepNow(key), c = sagaOf(key);
  let who = st ? st.who : c.lead;
  if (st?.k === "join") who = Object.keys(st.who).find((w) => !st.d.joined?.includes(w) && st.d.no?.[w] !== s.day && placeOf(w) !== "home") || c.lead;
  if (st?.k === "find") { if (!st.d.got) return placeForHap(st); who = c.lead; }
  if (st?.k === "store" || st?.k === "work") return placeForHap(workAt(key, st));
  return placeOf(who) === "home" ? "" : placeOf(who);
}
function goStory(key) {
  const to = stepPlace(key);
  if (!to) return say("ตอนนี้เขากลับบ้านแล้ว พรุ่งนี้ค่อยไปหา");
  if (!town && s.t >= townClose) return say("ดึกแล้ว พรุ่งนี้ค่อยไปหมู่บ้าน");
  panel.close(); if (town && hall) leaveHall();
  visitPlace(to);
}
let storyTab = 0;
function storyBook(tab = storyTab) {
  storyTab = tab; keys = {}; queue = []; panel.replaceChildren();
  const view = shopEl("div", "jadeView bookView sagaView"), head = shopEl("div", "shopHead"), names = shopEl("div"), tabs = shopEl("div", "bookTabs"), body = shopEl("div", "sagaBody");
  const own = villagerNames.flatMap(talesOf).filter(storyDone).length, chapters = mainStory.filter((c) => storyDone(c.id)).length;
  names.append(shopEl("strong", "", "สมุดบันทึก"), shopEl("small", "", (chapters < 5 ? "ฟื้นบ้านนา " + chapters + "/5 บท" : chapters < 10 ? "หน้าใหม่ " + (chapters - 5) + "/5 หน้า" : "หน้าที่คนอื่นเขียน " + (chapters - 10) + "/5 หน้า") + " • เรื่องของเพื่อนบ้าน " + own + "/" + villagerNames.flatMap(talesOf).length));
  head.append(names, closeButton());
  [["สมุดของปู่", 0], ["เรื่องของเพื่อนบ้าน", 1], ["สมุดสะสม", 2]].forEach(([n, i]) => { const b = control(n, () => storyBook(i)); b.setAttribute("aria-pressed", String(tab === i)); tabs.append(b); });
  const card = (key, icon, title, lines, state) => {
    const row = shopEl("article", "sagaCard " + state), text = shopEl("div");
    text.append(shopEl("strong", "", title), ...lines.filter(Boolean).map(([t, cls = ""]) => shopEl("p", cls, t)));
    row.append(typeof icon === "string" ? shopEl("span", "sagaIcon", icon) : icon, text);
    if (state === "on" || state === "ready") { const b = control(state === "on" ? "ไปทำต่อ" : "ไปหา" + sagaOf(key).lead, () => goStory(key)); b.className = "primary"; row.append(b); }
    body.append(row);
  };
  if (tab === 2) dexPage(body);
  else if (!tab) mainStory.forEach((c, i) => {
    if ((c.book && !storyDone("bell")) || (c.book === 3 && !storyDone("play"))) return;
    if (i === 5) body.append(shopEl("h3", "sagaPart", "✒️ หน้าใหม่ ลายมือของคุณ"));
    if (i === 10) body.append(shopEl("h3", "sagaPart", "🖋️ หน้าที่คนอื่นเขียน"));
    const done = storyDone(c.id), on = !!s.story.on[c.id], ready = canStart(c.id), open = done || on;
    card(c.id, open ? sagaPic(c) : ready ? "📖" : "🔒", (c.book ? "หน้าที่ " + (i - 4) : "บทที่ " + (i + 1)) + (open || ready ? " " + c.name : " ???"),
      done ? [[c.page, "quote"], pickWords(c), ["✨ " + c.perk, "perk"]] : on ? [[c.page, "quote"], [stepText(c.id), "todo"], [stepBar(c.id), "bar"], ["เมื่อเสร็จ: " + c.perk]] :
        [[ready ? c.lead + "มีเรื่องอยากคุยด้วย" : !metWho(c.lead) && !storyWait(c.id) ? "ไปทำความรู้จัก" + c.lead + "ที่" + villagers[c.lead].at : storyWait(c.id)]], done ? "done" : on ? "on" : ready || (!metWho(c.lead) && !storyWait(c.id)) ? "ready" : "wait");
  });
  else {
    const order = (w) => (s.story.on[w] ? 0 : canStart(w) ? 1 : storyDone(w) ? 2 : 3);
    for (const w of villagerNames.slice().sort((a, b) => order(a) - order(b))) {
      const c = ownStories[w], n = order(w);
      card(w, npcFace(w, 52), w + (n < 3 ? " • " + c.name : ""), n === 0 ? [[stepText(w), "todo"], [stepBar(w), "bar"]] : n === 1 ? [["มีเรื่องอยากให้ช่วย"]] : n === 2 ? [[c.keep[0] + " " + c.keep[1], "perk"], [c.keep[2], "quote"]] : [[metWho(w) ? storyWait(w) : "ยังไม่รู้จักกัน"]], ["on", "ready", "done", "wait"][n]);
    }
    const later = Object.keys(farStories).filter((k) => storyDone(farStories[k].after));
    if (later.length) body.append(shopEl("h3", "sagaPart", "🍃 เรื่องที่ตามมา"));
    for (const k of later.sort((a, b) => order(a) - order(b))) {
      const c = sagaOf(k), n = order(k);
      card(k, npcFace(c.lead, 52), c.lead + " • " + (n < 3 ? c.name : "???"), n === 0 ? [[stepText(k), "todo"], [stepBar(k), "bar"]] : n === 1 ? [["มีเรื่องอยากคุยด้วย"]] : n === 2 ? [pickWords(c), [c.keep[0] + " " + c.keep[1] + " • " + c.keep[2], "quote"], ["✨ " + c.perk, "perk"]] : [[storyWait(k)]], ["on", "ready", "done", "wait"][n]);
    }
  }
  view.append(head, tabs, body); panel.append(view);
  if (!panel.open) panel.showModal();
}
const pickWords = (c) => { const st = c.steps.find((x) => x.k === "choose"); return st && c.id in s.story.pick ? ["คุณเลือก: " + st.ways[s.story.pick[c.id]][2]] : null; };
const stepBar = (key) => { const c = sagaOf(key), i = s.story.on[key].i; return c.steps.map((_, n) => (n < i || s.story.on[key].end ? "●" : n === i ? "◉" : "○")).join(" "); };
function sagaPic(c) {
  const e = document.createElement("canvas"), k = 2; e.width = e.height = 64 * k; e.className = "sagaPic"; e.setAttribute("aria-hidden", "true");
  const draw = () => { const [, , w, h] = propAtlas.stage_props[c.prop], f = Math.min(58 / w, 58 / h), q = e.getContext("2d"); q.setTransform(k, 0, 0, k, 0, 0); q.clearRect(0, 0, 64, 64); q.drawImage(townSheet("stage_props"), ...propAtlas.stage_props[c.prop].slice(0, 4), 32 - w * f / 2, 32 - h * f / 2, w * f, h * f); };
  const img = townSheet("stage_props"); img.naturalWidth ? draw() : img.addEventListener("load", draw, { once: true });
  return e;
}

// --- Telling the player ---
const storyMark = questMark;
questMark = function (who) {
  if (storyMark(who)) return "!";
  const c = nextChapter();
  if ((c?.lead === who && canStart(c.id)) || readyTale(who)) return "!";
  return activeStories().some((key) => { const st = stepNow(key); return ((st.k === "meet" || st.k === "choose") && st.who === who) || (st.k === "give" && st.who === who && st.items.every(([id, n]) => haveItem(id) >= n)) || (st.k === "find" && st.d.got && sagaOf(key).lead === who) || (st.k === "join" && st.who[who] && !st.d.joined?.includes(who) && st.d.no?.[who] !== s.day); }) ? "!" : "";
};
const storyReminders = reminderLines;
reminderLines = function () {
  const out = storyReminders(), c = nextChapter(), one = villagerNames.find(readyTale), main = activeStories().find(isChapter);
  if (c && (canStart(c.id) || (!s.story.on[c.id] && !storyWait(c.id)))) out.push("📖 " + c.lead + (c.book ? "มีเรื่องอยากให้เขียนลงสมุด" : "มีเรื่องสมุดของปู่ อยากคุยด้วย") + " (หาที่" + villagers[c.lead].at + ")");
  if (main) out.push("📖 " + sagaOf(main).name + ": " + stepText(main).split(" “")[0]);
  if (rainWord()) out.push(rainWord());
  if (one) out.push("📗 " + one + "มีเรื่องอยากให้ช่วย");
  return out;
};
const storyMap = villageMap;
villageMap = function (...a) {
  const r = storyMap(...a), paper = panel.querySelector(".mapPaper");
  for (const key of paper ? activeStories().reverse() : []) {
    const c = sagaOf(key), box = shopEl("div", "questCard festCard sagaQuest"), body = shopEl("div"), acts = shopEl("div", "questActs"), to = stepPlace(key);
    body.append(shopEl("strong", "", c.name), shopEl("small", "", stepText(key)));
    acts.append(control(to ? "ไปทำต่อ" : "กลับบ้านแล้ว", () => goStory(key))); acts.firstChild.disabled = !to || (!town && s.t >= townClose);
    box.append(shopEl("span", "festIcon", isChapter(key) ? "📖" : "📗"), body, acts);
    paper.querySelector("h2").after(box);
  }
  return r;
};

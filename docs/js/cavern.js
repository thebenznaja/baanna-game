// The cave behind the hill road: twenty floors of rocks to break, made anew on every trip.
// s.cave = { best: deepest rest floor reached, spring: day it was last drunk from, chests: [floors opened], trips }
// While inside, s.x and s.y are tiles around (3000, 3000), like the rooms at 2000; pit holds the floor and is never saved.
s.cave ??= { best: 0, spring: 0, chests: [], trips: 0 };
const pitAt = 3000, pitN = 33, pitLast = 20, pitRest = 5;
let pit = null;
const pitThemes = [
  { name: "โถงหินปูน", tint: "#d8c4a4", glow: "#ffca7a", decor: ["spire", "spire", "shroom"] },
  { name: "ถ้ำธารน้ำ", tint: "#8fb8c8", glow: "#8fe0ff", decor: ["crys0", "shroom", "spire"] },
  { name: "โพรงอเมทิสต์", tint: "#b49ad0", glow: "#d8a0ff", decor: ["crys1", "crys1", "spire"] },
  { name: "ห้องเมืองเก่า", tint: "#dcb274", glow: "#ffe08a", decor: ["crys2", "pots", "spire"] },
];
// Words scratched on the wall at the rest floors, and what the chest there holds.
const pitWalls = {
  5: ["“พักตรงนี้ก่อน น้ำในแอ่งดื่มได้ ข้าลองแล้ว ไม่ตาย”", "ลายมือเดียวกับในสมุดของปู่", [["r0", 3], ["m1", 5]]],
  10: ["“ชั้นสิบ ได้ยินเสียงน้ำใต้ดิน ถ้าวันไหนคลองแห้ง คำตอบอยู่ข้างล่างนี่”", "มีรูปปลาเล็ก ๆ ไม่มีตา สลักอยู่ข้าง ๆ", [["r3", 2], ["r9", 2]]],
  15: ["“มีคนอยู่ที่นี่มาก่อนเราหลายพันปี เขาก็ปั้นหม้อ ปลูกข้าว แล้วก็คิดถึงบ้านเหมือนกัน”", "ข้างใต้มีรอยมือสีแดงเก่ามาก กับรอยมือใหม่กว่า วางเทียบกันอยู่", [["r11", 1], ["r5", 2]]],
  20: ["“ถึงก้นถ้ำแล้ว ไม่มีสมบัติอะไรหรอก มีแต่ความเงียบกับแสงสวย ๆ ถ้าหลานลงมาถึงตรงนี้ได้ ก็แปลว่าหลานไม่กลัวที่มืดแล้ว ปู่ดีใจ”", "ลงชื่อปู่ มีวันที่ เป็นวันเกิดของเรา", [["r13", 1], ["r8", 2], ["r7", 1]]],
};
const pitTile = (x, y) => [x - pitAt, y - pitAt], pitKey = (i, j) => i + "," + j;
const pitHits = (n) => Math.max(1, (n <= 5 ? 1 : n <= 14 ? 2 : 3) - (skillLevel(11) >= 3 ? 1 : 0));
let pitCost = () => 3 - (dexPerk("r", 0) ? 1 : 0);
const side4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], side8 = [...side4, [1, 1], [-1, 1], [1, -1], [-1, -1]];

// --- Making a floor ---
// A main chamber in the middle, with smaller ones around it joined by passages: more of them further down.
// One chamber of every ordinary floor is a nest with more ore; the wet floors have an underground lake.
function makePit(n) {
  const rnd = talkRandom("pit" + s.day + "/" + s.cave.trips + "/" + n), rest = n % pitRest === 0, mid = (pitN - 1) / 2, theme = Math.min(3, Math.floor((n - 1) / 5));
  const p = { n, rest, theme, floor: new Set(), water: new Set(), things: new Map(), walls: [], bats: [], drops: [], chips: [], broke: 0, find: rest ? 0 : 3 + Math.floor(rnd() * 6), next: performance.now() + 9000, open: rest };
  const carve = (ci, cj, R, put = p.floor) => {
    const a1 = rnd() * 7, a2 = rnd() * 7;
    for (let i = 0; i < pitN; i++) for (let j = 0; j < pitN; j++) {
      const a = Math.atan2(j - cj, i - ci), r = R * (1 + 0.15 * Math.sin(2 * a + a1) + 0.12 * Math.sin(3 * a + a2));
      if (Math.hypot(i - ci, j - cj) < r) put.add(pitKey(i, j));
    }
  };
  const R = rest ? 5.6 : 6;
  carve(mid, mid, R);
  const wet = theme === 1 || n === pitLast, count = rest ? 1 : 2 + Math.floor((n + 1) / 7), turn = rnd() * 7, rooms = [];
  for (let k = 0; k < count; k++) {
    const a = turn + (k + (rnd() - 0.5) * 0.3) * 2 * Math.PI / count, lake = wet && !k, r = lake ? 4.3 : 3.1 + rnd() * 1.1, far = 9.6 + rnd() * 0.8, c = [mid + far * Math.cos(a), mid + far * Math.sin(a)];
    rooms.push({ c, r, lake }); carve(...c, r);
    for (let i = 0; i < pitN; i++) for (let j = 0; j < pitN; j++) { // the passage
      const u = (i - mid) * Math.cos(a) + (j - mid) * Math.sin(a), v = (j - mid) * Math.cos(a) - (i - mid) * Math.sin(a);
      if (u > 0 && u < far && Math.abs(v + 0.7 * Math.sin(u * 0.8)) < 1.5) p.floor.add(pitKey(i, j));
    }
    if (lake) { const w = new Set(); carve(mid + (far + 1.2) * Math.cos(a), mid + (far + 1.2) * Math.sin(a), 2.7, w); for (const q of w) if (p.floor.has(q)) p.water.add(q); }
  }
  // The floor is everything that can be walked to from its middle; what the lake cuts off becomes lake.
  const dry = (k) => p.floor.has(k) && !p.water.has(k);
  const reach = (free) => { const seen = new Set([pitKey(mid, mid)]), q = [[mid, mid]]; for (const [i, j] of q) for (const [a, b] of side4) { const k = pitKey(i + a, j + b); if (dry(k) && !seen.has(k) && free(k)) { seen.add(k); q.push([i + a, j + b]); } } return seen; };
  const land = reach(() => true);
  for (const k of [...p.floor]) if (!land.has(k)) { const [i, j] = k.split(",").map(Number); if (p.water.has(k) || side4.some(([a, b]) => p.water.has(pitKey(i + a, j + b)))) p.water.add(k); else p.floor.delete(k); }
  const all = [...p.floor].map((k) => k.split(",").map(Number)), cells = [...land].map((k) => k.split(",").map(Number)), at = (i, j) => p.floor.has(pitKey(i, j)), ground = (i, j) => land.has(pitKey(i, j));
  const edge = new Set(); for (const [i, j] of all) for (const [a, b] of side8) if (!at(i + a, j + b)) edge.add(pitKey(i + a, j + b));
  for (const k of edge) { const [i, j] = k.split(",").map(Number), back = at(i + 1, j) || at(i, j + 1) || at(i + 1, j + 1); p.walls.push([i, j, (back ? "wall" : "rim") + Math.floor(rnd() * (back ? 3 : 2)), 0.92 + rnd() * 0.2]); }
  const put = (i, j, kind, more) => p.things.set(pitKey(i, j), { i, j, kind, ...more });
  // The way up stands against the back wall of the main chamber; the player starts in front of it.
  const back = cells.filter(([i, j]) => !at(i - 1, j - 1) && ground(i + 1, j + 1) && ground(i + 1, j) && ground(i, j + 1)), main = back.filter(([i, j]) => Math.hypot(i - mid, j - mid) < R * 1.3);
  const up = (main.length ? main : back).sort((a, b) => a[0] + a[1] - b[0] - b[1] || Math.abs(a[0] - a[1]) - Math.abs(b[0] - b[1]))
    .find((c, x, list) => x === list.length - 1 || reach((k) => k !== pitKey(...c)).size === land.size - 1); // never in front of a corner
  put(...up, "ladder"); p.start = [up[0] + 1, up[1] + 1];
  if (rest) {
    // A quiet room: water, a lamp, a chest, words on the wall, and the hole standing open.
    put(mid - 2, mid + 1, "spring", { wide: 1 }); put(mid + 2, mid - 2, "lantern"); put(mid + 2, mid + 1, "chest"); if (n < pitLast) put(mid, mid + 3, "hole");
  }
  const open = cells.filter(([i, j]) => !p.things.has(pitKey(i, j)) && (i !== mid || j !== mid) && Math.max(Math.abs(i - p.start[0]), Math.abs(j - p.start[1])) > 1 && !(rest && Math.max(Math.abs(i - mid), Math.abs(j - mid)) < 4));
  for (let i = open.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [open[i], open[j]] = [open[j], open[i]]; }
  const decorate = (kind, near) => {
    const x = near ? open.findIndex(([i, j]) => Math.hypot(i - near.c[0], j - near.c[1]) < near.r) : open.length - 1;
    if (x < 0) return;
    const [c] = open.splice(x, 1); put(...c, kind);
    if (reach((k) => !p.things.has(k)).size < land.size - p.things.size) p.things.delete(pitKey(...c)); // never walls anything off
  };
  // Every chamber has its own light.
  for (const q of rooms) decorate(q.lake ? "shroom" : rnd() < 0.5 ? "lantern" : pitThemes[theme].decor[0], q);
  for (const kind of [...pitThemes[theme].decor, ...(rest ? [] : ["lantern", ...pitThemes[theme].decor])]) decorate(kind);
  const nest = rest ? null : rooms[rooms.length - 1], inNest = ([i, j]) => nest && Math.hypot(i - nest.c[0], j - nest.c[1]) < nest.r;
  if (!rest) for (let i = Math.min(open.length, 22 + Math.floor(n / 3)); i > 0; i--) { const c = open.pop(), ore = rnd() < (inNest(c) ? 0.24 : 0.07) + n * 0.002; put(...c, "rock", { look: ore ? "ore" : rnd() < 0.5 ? "crag0" : "crag1", ore, hits: pitHits(n), roll: [rnd(), rnd(), rnd()] }); }
  for (let i = rest || n < 3 ? 0 : 2 + Math.floor(n / 6); i > 0; i--) { const [a, b] = cells[Math.floor(cells.length * (0.3 + 0.7 * rnd()))]; p.bats.push({ x: a, y: b, hx: a, hy: b, mode: "rest", until: performance.now() + 2500 + rnd() * 3000 }); }
  if (p.water.size) { const w = [...p.water].map((k) => k.split(",").map(Number)); p.lake = [0, 1].map((q) => w.reduce((v, c) => v + c[q], 0) / w.length); }
  return p;
}
const pitShore = (i, j) => side8.some(([a, b]) => pit.water.has(pitKey(i + a, j + b)));
const pitBlocks = (t) => t && t.kind !== "hole";
function pitFree(i, j) {
  if (!pit.floor.has(pitKey(i, j)) || pit.water.has(pitKey(i, j)) || pitBlocks(pit.things.get(pitKey(i, j)))) return false;
  return ![...pit.things.values()].some((t) => t.wide && Math.abs(t.i - i) <= 1 && Math.abs(t.j - j) <= 1);
}

// --- In, down and out ---
function enterPit(n) {
  if (!town) return;
  if (panel.open) panel.close();
  if (hall) leaveHall(true);
  if (!pit) s.cave.trips++;
  pit = makePit(n); talkGoal = null;
  for (const name of ["cave_props", "cave_floor"]) townSheet(name);
  townPut(...pit.start.map((q) => q + pitAt)); dir = 0; facing = 1; pit.shown = performance.now();
  if (pit.rest && n > s.cave.best) { s.cave.best = n; save(); }
  barHeld = ""; buildBar();
  say("ชั้น " + n + " • " + pitThemes[pit.theme].name + (pit.rest ? " • ลานพัก" : ""));
}
function leavePit(text = "ออกมาถึงปากถ้ำแล้ว") {
  if (!pit) return;
  pit = null;
  townPut(...townNear(townPlaces.cave.x, townPlaces.cave.y)); placeFolk();
  barHeld = ""; buildBar(); zoneFade = performance.now();
  if (text) say(text);
}
function pitDown() {
  if (pit.n >= pitLast) return;
  s.t = Math.min(1079, s.t + 5); tone(300, 0.15, "triangle"); tone(220, 0.2, "triangle", 0.12);
  enterPit(pit.n + 1);
}
// Out of strength: carried out by the one who lives at the cave mouth. Nothing is lost but an hour.
function pitFaint() {
  s.t = Math.min(1079, s.t + 60); s.energy = 8;
  leavePit("ยายมาพยุงออกมาจากถ้ำ “หมดแรงแล้วยังจะฝืนอีกนะหลาน” • พลังงาน 8"); save();
}
function cavePage() {
  const body = spotPage("⛰ ปากถ้ำ", "มี " + pitLast + " ชั้น ลานพักทุก 5 ชั้น ครั้งหน้าเริ่มจากลานพักได้"), gather = spotBlock("cave");
  const row = (icon, name, text, label, fn, off) => { const r = shopEl("div", "spotNote swapRow"), b = control(label, fn); b.className = "primary"; b.disabled = !!off; r.append(shopEl("span", "", icon), shopEl("strong", "", name), shopEl("small", "", text), b); body.append(r); };
  for (let n = 0; n <= s.cave.best; n += pitRest) row(n ? "🏮" : "⛏", n ? "ลานพักชั้น " + n : "เริ่มจากชั้น 1", n ? pitThemes[Math.min(3, n / 5 - 1)].name : "ทุบหินหาแร่และบันไดลง ใช้พลังงานครั้งละ " + pitCost(), "ลงถ้ำ", () => { const why = pitBlock(); if (why) return say(why); s.t += 5; enterPit(n || 1); });
  row("🧺", "หาของป่ารอบถ้ำ", gather || spotJobs.cave.about, "หาของ", () => { panel.close(); doSpot("cave"); }, gather);
}
const pitBlock = () => (s.t >= 1020 ? "ดึกแล้ว พรุ่งนี้ค่อยลงถ้ำ" : s.energy < 10 ? "ต้องมีพลังงาน 10 ถึงจะลงถ้ำได้" : "");

// --- What can be done from here ---
const pitGap = (t, i, j) => Math.max(Math.abs(t.i - i), Math.abs(t.j - j)) - (t.wide ? 1 : 0);
const pitUses = { rock: 1, ladder: 1, hole: 1, spring: 1, chest: 1 };
function pitNear() {
  const [i, j] = pitTile(s.x, s.y), all = [...pit.things.values()].filter((t) => pitUses[t.kind] && pitGap(t, i, j) <= 1 && !(t.kind === "chest" && s.cave.chests.includes(pit.n)));
  const [di, dj] = dirs[dir] || [0, 0];
  // The hole underfoot first, then whatever is straight ahead.
  return all.sort((a, b) => (b.kind === "hole") - (a.kind === "hole") || (b.i === i + di && b.j === j + dj) - (a.i === i + di && a.j === j + dj) || Math.hypot(a.i - i, a.j - j) - Math.hypot(b.i - i, b.j - j))[0] || null;
}
function pitOffer() {
  const t = pitNear();
  if (!t) return pitShore(...pitTile(s.x, s.y)) ? { key: "pitfish" + spotUsed("beach"), text: "🎣 ตกปลา • บึงใต้ดิน", done: !!spotBlock("beach"), run: () => doSpot("beach") } : null;
  const o = { rock: ["⛏ ทุบหิน" + (t.hits > 1 ? " (อีก " + t.hits + ")" : ""), s.energy < pitCost()], ladder: ["🪜 กลับขึ้นปากถ้ำ"], hole: ["🪜 ลงไปชั้น " + (pit.n + 1)], spring: ["💧 ดื่มน้ำในแอ่ง", s.cave.spring === s.day], chest: ["🎁 เปิดหีบ"] }[t.kind];
  return { key: "pit" + t.kind + pitKey(t.i, t.j) + (t.hits || ""), text: o[0], done: !!o[1], run: () => pitUse(t) };
}
function pitUse(t) {
  if (panel.open || performance.now() - (pit.swing || 0) < 230) return;
  if (t.kind === "ladder") return leavePit();
  if (t.kind === "hole") return pitDown();
  if (t.kind === "chest") return pitChest();
  if (t.kind === "spring") {
    if (s.cave.spring === s.day) return say("วันนี้ดื่มไปแล้ว ให้แอ่งได้พักบ้าง");
    s.cave.spring = s.day; s.energy = Math.min(maxEnergy(), s.energy + 20); save(); tone(880, 0.2);
    return say("💧 น้ำเย็นจนชาลิ้น พลังงานเป็น " + Math.round(s.energy));
  }
  pitHit(t);
}
// What a rock holds is settled when the floor is made.
function pitLoot(t) {
  const [a, b, c] = t.roll, n = pit.n;
  // Rocks that take two blows give a little more often.
  const luck = n > 5 && n < 15 ? 0.16 : 0.1;
  if (t.ore || a < luck) return ["r" + pickOdds(caveKinds.map((f, i) => [i, f.from <= n ? f.odds * (f.price > 40 ? 1 : Math.max(0.25, 1 - n / 18)) : 0]), b)[0], 1, c < 0.6 ? "C" : c < 0.88 ? "B" : c < 0.97 ? "A" : "S"];
  if (a < luck + 0.07) return ["m3", 1, "C"];
  return a < 0.75 ? ["m2", 1, "C"] : null;
}
function pitHit(t) {
  const cost = pitCost(), loot = pitLoot(t);
  if (s.energy < cost) return say("หมดแรงทุบแล้ว ปีนบันไดกลับขึ้นไปพักก่อนนะ");
  if (t.hits <= 1 && loot && !roomFor("bag", loot[0], 1, loot[2])) return say(bagFullText);
  const now = performance.now(), [i, j] = pitTile(s.x, s.y);
  pit.swing = now; t.shake = now; t.hits--; s.energy -= cost; s.t = Math.min(1079, s.t + 3); queue = [];
  if (t.i !== i || t.j !== j) { const [x0, y0] = hp(i, j), [x1, y1] = hp(t.i, t.j); face(x1 - x0, y1 - y0); }
  for (let k = 0; k < 7; k++) pit.chips.push({ i: t.i, j: t.j, a: k * 0.9 + (now % 6), v: 26 + (k * 37 % 30), at: now });
  tone(t.hits ? 190 : 130, 0.09, "square");
  if (t.hits > 0) return;
  pit.things.delete(pitKey(t.i, t.j)); pit.broke++; addXp(11, 1);
  let text = "";
  if (loot) {
    const got = spotGive(...loot), more = dexAdd(loot[0]); pit.drops.push({ i: t.i, j: t.j, id: loot[0], at: now });
    text = (loot[0][0] === "r" ? "✨ เจอ" : "ได้") + got + (more ? " • " + more : "");
  }
  // The way down lies under one of the first few rocks.
  if (!pit.open && (pit.broke >= pit.find || ![...pit.things.values()].some((q) => q.kind === "rock"))) {
    pit.open = true; pit.things.set(pitKey(t.i, t.j), { i: t.i, j: t.j, kind: "hole" }); tone(520, 0.2, "sine", 0.15); tone(660, 0.25, "sine", 0.3);
    text = "🪜 เจอบันไดลงแล้ว!" + (text ? " • " + text : "");
  }
  if (text) say(text);
  save();
}
function pitChest() {
  const [words, more, gifts] = pitWalls[pit.n];
  if (s.cave.chests.includes(pit.n)) return;
  if (usedSlots("bag") + gifts.length > slotCapacity("bag")) return say(bagFullText);
  s.cave.chests.push(pit.n);
  const body = spotPage("📜 รอยสลักบนผนังถ้ำ", "ลานพักชั้น " + pit.n), row = shopEl("div", "giftRow");
  const notes = gifts.map(([id, n]) => { const got = spotGive(id, n, "B"), note = dexAdd(id), b = shopEl("div", "giftBtn"); b.append(itemArt(id, 56), shopEl("span", "", got)); row.append(b); return note; }).filter(Boolean);
  body.append(shopEl("p", "caveWords", words), shopEl("p", "", more), row, ...notes.map((q) => shopEl("p", "fishNew", q)));
  const ok = control(pit.n === pitLast ? "ขอบคุณครับปู่" : "เก็บไว้", () => panel.close()); ok.className = "primary"; body.append(ok);
  save(); tone(523, 0.2); tone(659, 0.2, "sine", 0.15); tone(784, 0.35, "sine", 0.3);
}

// --- Bats and falling stone ---
function pitHurt(n, text) {
  s.energy = Math.max(0, s.energy - n); pit.hurt = performance.now(); tone(150, 0.2, "sawtooth"); queue = [];
  if (s.energy <= 0) return pitFaint();
  say(text + " พลังงาน −" + n);
}
function movePit(now) {
  const p = pit, dt = Math.min(0.1, (now - (p.last || now)) / 1000), me = [camX - pitAt, camY - pitAt]; p.last = now;
  if (panel.open || help.open) { p.next += dt * 1000; for (const b of p.bats) b.until += dt * 1000; if (p.fall) p.fall.at += dt * 1000; return; }
  for (const b of p.bats) {
    const d = Math.hypot(b.x - me[0], b.y - me[1]);
    if (b.mode === "rest" && now > b.until && d < 5) { b.mode = "aim"; b.until = now + 750; tone(1500, 0.06, "square"); tone(1800, 0.06, "square", 0.09); }
    else if (b.mode === "aim" && now > b.until) { const a = Math.atan2(me[1] - b.y, me[0] - b.x); b.mode = "dash"; b.vx = Math.cos(a) * 6.5; b.vy = Math.sin(a) * 6.5; b.until = now + 900; }
    else if (b.mode === "dash") {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (d < 0.75) { b.mode = "back"; pitHurt(4, "🦇 ค้างคาวบินชน!"); if (!pit) return; }
      else if (now > b.until) b.mode = "back";
    } else if (b.mode === "back") {
      const e = Math.hypot(b.hx - b.x, b.hy - b.y);
      if (e < 0.2) { b.mode = "rest"; b.until = now + 3500; } else { b.x += (b.hx - b.x) / e * Math.min(e, 3.4 * dt); b.y += (b.hy - b.y) / e * Math.min(e, 3.4 * dt); }
    }
  }
  if (p.n > 10 && !p.rest) {
    if (!p.fall && now > p.next) { p.fall = { i: s.x - pitAt, j: s.y - pitAt, at: now + 1150 }; tone(90, 0.4, "sawtooth"); }
    if (p.fall && now > p.fall.at) {
      const { i, j } = p.fall; p.fall = null; p.next = now + 6500 + (now % 4000);
      for (let k = 0; k < 9; k++) p.chips.push({ i, j, a: k * 0.7, v: 30 + (k * 31 % 26), at: now });
      if (Math.hypot(i - me[0], j - me[1]) < 0.7) pitHurt(7, "🪨 หินย้อยหล่นใส่!"); else tone(110, 0.15, "square");
    }
  }
}

// --- Drawing ---
let pitGround = null, pitDark = null;
function pitFloorPicture() {
  const img = townSheet("cave_floor"), key = pit.n + "/" + s.cave.trips + (img.naturalWidth ? 1 : 0);
  if (pitGround?.key === key) return pitGround;
  const el = document.createElement("canvas"), q = 1.5, wide = pitN * 48 + 96, high = pitN * 24 + 96, c = el.getContext("2d");
  el.width = wide * q; el.height = high * q; c.setTransform(q, 0, 0, q, wide / 2 * q, 48 * q);
  // One soft-edged shape out of all tiles, filled with rock and the colour of this part of the cave.
  c.lineJoin = "round"; c.lineWidth = 26; c.fillStyle = c.strokeStyle = "#fff"; c.beginPath();
  for (const k of pit.floor) { const [x, y] = hp(...k.split(",").map(Number)); c.moveTo(x, y - 12); c.lineTo(x + 24, y); c.lineTo(x, y + 12); c.lineTo(x - 24, y); c.closePath(); }
  c.fill(); c.stroke(); c.globalCompositeOperation = "source-in";
  if (img.naturalWidth) { const fill = c.createPattern(img, "repeat"); fill.setTransform(new DOMMatrix().scale(0.66)); c.fillStyle = fill; } else c.fillStyle = "#8d8074";
  c.fillRect(-wide / 2, -48, wide, high); c.globalCompositeOperation = "multiply"; c.fillStyle = pitThemes[pit.theme].tint;
  // Multiply would also paint outside the shape; keep to what is already there.
  c.globalCompositeOperation = "source-atop"; c.globalAlpha = 0.34; c.fillRect(-wide / 2, -48, wide, high); c.globalAlpha = 1;
  if (pit.water.size) { // the lake: a pale shore, then deep water
    const pool = () => { c.beginPath(); for (const k of pit.water) { const [x, y] = hp(...k.split(",").map(Number)); c.moveTo(x + 28, y); c.ellipse(x, y, 28, 14, 0, 0, 7); } };
    c.lineJoin = "round"; for (const [w, col] of [[20, "#5a4c40"], [13, "#c9d6c4"], [8, "#4f9fb4"], [1, "#2f7f9c"]]) { pool(); c.lineWidth = w; c.strokeStyle = c.fillStyle = col; c.stroke(); c.fill(); }
    const [x, y] = hp(...pit.lake), deep = c.createRadialGradient(x, y, 6, x, y, 120); deep.addColorStop(0, "#123f63d0"); deep.addColorStop(1, "#123f6300"); pool(); c.fillStyle = deep; c.fill();
  }
  return pitGround = { key, el, wide, high };
}
const pitPic = (name, k = 1.5) => propPic(g, "cave_props", name, 0, 0, k);
const pitLights = { lantern: [200, "#ffc46a"], crys0: [105, "#7fd8ff"], crys1: [105, "#cf90ff"], crys2: [105, "#ffd070"], shroom: [80, "#70f0d0"], spring: [150, "#7fe0ff"], ladder: [120, "#fff0c0"], hole: [70, "#ffdf90"] };
function drawPit() {
  const now = performance.now(), remain = Math.min(1, Math.max(0, (walking - now) / duration));
  camX = s.x + (fromX - s.x) * remain; camY = s.y + (fromY - s.y) * remain;
  movePit(now);
  if (!pit) return drawTown();
  if (s.t >= 1070) { leavePit("ดึกมากแล้ว ยายมาส่องไฟมาตามกลับ"); return drawTown(); }
  if (pit.goal && !queue.length && now >= walking && !panel.open) { const t = pit.goal; pit.goal = null; if (pit.things.get(pitKey(t.i, t.j)) === t && pitGap(t, ...pitTile(s.x, s.y)) <= 1) pitUse(t); if (!pit) return drawTown(); }
  const [fx, fy] = hp(camX - pitAt, camY - pitAt), shake = now - (pit.hurt || -1e9) < 260 ? 4 * Math.sin(now / 18) : 0, ox = W / 2 - fx + shake, oy = H / 2 + 24 - fy;
  townCam = [-ox, -oy];
  place(0, 0); box(0, 0, W, H, "#0d0a10");
  const gr = pitFloorPicture(); g.imageSmoothingQuality = "high"; g.drawImage(gr.el, ox - gr.wide / 2, oy - 48, gr.wide, gr.high);
  let ring = 0;
  for (const k of pit.water) { // slow rings and glints
    if (++ring % 3) continue;
    const [x, y] = hp(...k.split(",").map(Number)), t = (now / 2600 + ring * 0.37) % 1;
    g.strokeStyle = "rgba(205,244,255," + 0.42 * (1 - t) + ")"; g.lineWidth = 1.2; g.beginPath(); g.ellipse(ox + x, oy + y, 3 + 13 * t, 1.5 + 6 * t, 0, 0, 7); g.stroke();
  }
  if (queue.length) { const [x, y] = hp(...pitTile(...queue[queue.length - 1])); g.lineWidth = 2; g.strokeStyle = "#fff6c8"; g.beginPath(); g.ellipse(ox + x, oy + y, 11, 5.5, 0, 0, 7); g.stroke(); }
  const list = [], add = (i, j, fn, over = 0) => { const [x, y] = hp(i, j); if (ox + x > -150 && ox + x < W + 150 && oy + y > -60 && oy + y < H + 230) list.push([i + j + over, x, y, fn]); };
  for (const [i, j, name, k] of pit.walls) add(i, j, () => pitPic(name, k * (name[0] === "w" ? 1.15 : 1.25)));
  const near = pitNear();
  for (const t of pit.things.values()) add(t.i, t.j, () => {
    if (t.shake && now - t.shake < 160) g.translate(3 * Math.sin(now / 14), 0);
    pitPic(t.kind === "rock" ? t.look : t.kind === "chest" && s.cave.chests.includes(pit.n) ? "chest1" : t.kind, t.kind === "rock" ? 1.35 : t.kind === "spring" ? 1.15 : 1.4);
    if (t.kind === "rock" && t.hits < pitHits(pit.n)) { g.strokeStyle = "#2a1c18b0"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8, -20); g.lineTo(-1, -13); g.lineTo(-4, -7); g.moveTo(-1, -13); g.lineTo(8, -16); g.stroke(); }
    if (t.kind === "rock" && dexPerk("r", 1) && pitLoot(t)?.[0][0] === "r") hapGlint(now + t.i * 330);
    if (t === near && t.kind !== "rock" && t.kind !== "spring") hapMark(now, t.kind === "ladder" ? 96 : 56);
  }, t.kind === "hole" ? -0.9 : t.kind === "spring" ? 0.4 : 0);
  list.push([camX + camY - 2 * pitAt + 0.02, fx, fy, () => { pitFarmer(now); }]);
  for (const d of pit.drops) { const t = (now - d.at) / 1100; if (t < 1) add(d.i, d.j, () => { g.globalAlpha = Math.min(1, 3 - 3 * t); g.translate(0, -34 - 30 * t); const [sheet, n] = itemSprite(d.id) || [], q = sheets[sheet]; if (q?.img.naturalWidth) g.drawImage(q.img, n % q.cols * q.w, Math.floor(n / q.cols) * q.h, q.w, q.h, -15, -15, 30, 30); g.globalAlpha = 1; }, 2); }
  pit.drops = pit.drops.filter((d) => now - d.at < 1100); pit.chips = pit.chips.filter((q) => now - q.at < 420);
  for (const q of pit.chips) add(q.i, q.j, () => { const t = (now - q.at) / 420; g.globalAlpha = 1 - t; box(Math.cos(q.a) * q.v * t - 2, -16 + Math.sin(q.a) * q.v * 0.5 * t - 30 * t * (1 - t) - 2, 4, 4, "#c9b8a4"); g.globalAlpha = 1; }, 1);
  if (pit.fall) add(pit.fall.i, pit.fall.j, () => { const t = 1 - (pit.fall.at - now) / 1150; g.fillStyle = "#e0402c55"; g.beginPath(); g.ellipse(0, 0, 9 + 13 * t, 4 + 7 * t, 0, 0, 7); g.fill(); g.translate(0, -230 * (1 - t * t)); pitPic("spike", 1.2); }, 1.5);
  for (const b of pit.bats) add(b.x, b.y, () => { g.fillStyle = "#0006"; g.beginPath(); g.ellipse(0, 0, 11, 4, 0, 0, 7); g.fill(); const wing = b.mode === "rest" ? Math.floor(now / 260) % 2 : Math.floor(now / 80) % 2; g.translate(b.mode === "aim" ? 2 * Math.sin(now / 20) : 0, -26 - 4 * Math.sin(now / 230 + b.hx)); pitPic("bat" + wing, 1.05); if (b.mode === "aim") townText("!", 0, -50, 18, "#ffd84d", "#a82a1a"); }, 1);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, x, y, fn] of list) { place(ox + x, oy + y); fn(); }
  place(0, 0); drawPitDark(ox, oy, fx, fy, now);
  if (now - (pit.hurt || -1e9) < 260) box(0, 0, W, H, "#c0302033");
  g.textAlign = "center"; townText("ชั้น " + pit.n + "/" + pitLast + " • " + pitThemes[pit.theme].name, W / 2, (innerWidth < 760 ? 128 : 26) * H / innerHeight, 13, "#fff3cf", "#1d120ce0");
  for (const t of pit.things.values()) if (t.kind === "ladder" || t.kind === "hole") { const [x, y] = hp(t.i, t.j); townText(t.kind === "ladder" ? "▲ ปากถ้ำ" : "▼ ชั้น " + (pit.n + 1), ox + x, oy + y + 16, 10, "#fff3cf", "#2a1a10e0"); }
  // The ladders can be out of sight on a big floor: an arrow at the edge of the screen points to them.
  for (const t of pit.things.values()) if (t.kind === "ladder" || t.kind === "hole") {
    const [x, y] = hp(t.i, t.j), dx = ox + x - W / 2, dy = oy + y - 30 - H / 2, k = Math.max(Math.abs(dx) / (W / 2 - 24), Math.abs(dy) / (H / 2 - 74));
    if (k > 1.06) townText(["➡", "↘", "⬇", "↙", "⬅", "↖", "⬆", "↗"][Math.round(Math.atan2(dy, dx) / (Math.PI / 4) + 8) % 8] + (t.kind === "ladder" ? " ปากถ้ำ" : " ทางลง"), W / 2 + dx / k, H / 2 + dy / k, 11, t.kind === "ladder" ? "#fff3cf" : "#ffe08a", "#1d120cd0");
  }
  const dim = 1 - (now - pit.shown) / 480;
  if (dim > 0) { g.globalAlpha = dim; box(0, 0, W, H, "#0d0a10"); g.globalAlpha = 1; }
  drawHud(); showOffer();
}
// The hammer coming down: the farmer's own swing, as on the farm.
function pitFarmer(now) {
  const t = now - (pit.swing || -1e9), was = action;
  if (t < 340) action = { t: 11, x: 0, y: 0, start: now - t - 60, ms: 420 };
  try { farmer(); } finally { action = was; }
}
function drawPitDark(ox, oy, fx, fy, now) {
  const q = 0.5; pitDark ??= document.createElement("canvas");
  const w = Math.ceil(W * q), h = Math.ceil(H * q), c = pitDark.getContext("2d");
  if (pitDark.width !== w || pitDark.height !== h) { pitDark.width = w; pitDark.height = h; }
  c.setTransform(q, 0, 0, q, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H); c.fillStyle = pit.rest ? "#0b0812a8" : "#0b0812d2"; c.fillRect(0, 0, W, H);
  const lamps = [[ox + fx, oy + fy - 30, 250 + 6 * Math.sin(now / 210), "#ffdca0", 1]];
  for (const t of pit.things.values()) if (pitLights[t.kind]) { const [r, col] = pitLights[t.kind], [x, y] = hp(t.i, t.j); lamps.push([ox + x, oy + y - (t.kind === "lantern" ? 46 : 18), r + 5 * Math.sin(now / 260 + t.i), col, t.kind === "lantern" ? 0.95 : 0.7]); }
  if (pit.lake) { const [x, y] = hp(...pit.lake); lamps.push([ox + x, oy + y, 190 + 6 * Math.sin(now / 700), "#6fd8ff", 0.75]); }
  c.globalCompositeOperation = "destination-out";
  for (const [x, y, r, , a] of lamps) { if (x < -r || x > W + r || y < -r || y > H + r) continue; const f = c.createRadialGradient(x, y, r * 0.15, x, y, r); f.addColorStop(0, "rgba(0,0,0," + a + ")"); f.addColorStop(0.5, "rgba(0,0,0," + a * 0.72 + ")"); f.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = f; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.drawImage(pitDark, 0, 0, W, H);
  g.save(); g.globalCompositeOperation = "lighter";
  for (const [x, y, r, col] of lamps.slice(1)) { if (x < -r || x > W + r || y < -r || y > H + r) continue; const f = g.createRadialGradient(x, y, 2, x, y, r * 0.6); f.addColorStop(0, col + "50"); f.addColorStop(1, col + "00"); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (const t of pit.things.values()) if (t.kind === "lantern") { const [x, y] = hp(t.i, t.j), f = g.createRadialGradient(ox + x + 12, oy + y - 32, 1, ox + x + 12, oy + y - 32, 17); f.addColorStop(0, "#ffd88af0"); f.addColorStop(0.4, "#ffb84a90"); f.addColorStop(1, "#ffb84a00"); g.fillStyle = f; g.fillRect(ox + x - 6, oy + y - 50, 36, 36); }
  g.restore();
}

// --- The rest of the game, while underground ---
const pitWalkable = walkable;
walkable = (x, y) => (pit ? pitFree(...pitTile(x, y)) : pitWalkable(x, y));
const pitDraw = drawTown;
drawTown = function () { return pit ? drawPit() : pitDraw(); };
const pitSpot = spotOffer;
spotOffer = function () {
  if (pit) return pitOffer();
  const o = pitSpot();
  return o?.key === "cave" ? { key: "cavemouth", text: "⛰ ปากถ้ำ", done: false, run: () => { keys = {}; queue = []; cavePage(); } } : o;
};
const pitTargetWas = target;
target = function (e) {
  if (!pit) return pitTargetWas(e);
  const px = e.clientX * W / innerWidth + townCam[0], py = e.clientY * H / innerHeight + townCam[1];
  return [Math.round((px / 24 + py / 12) / 2) + pitAt, Math.round((py / 12 - px / 24) / 2) + pitAt];
};
const pitPointer = farmPointer;
farmPointer = function (e, ...rest) {
  if (!pit) return pitPointer(e, ...rest);
  if (panel.open || help.open) return;
  const px = e.clientX * W / innerWidth + townCam[0], py = e.clientY * H / innerHeight + townCam[1], [i, j] = pitTile(...target(e)), me = pitTile(s.x, s.y);
  const t = [...pit.things.values()].filter((q) => { const [x, y] = hp(q.i, q.j); return pitUses[q.kind] && Math.abs(px - x) < (q.wide ? 60 : 26) && py < y + 14 && py > y - (q.kind === "ladder" ? 110 : 44); }).sort((a, b) => b.i + b.j - a.i - a.j)[0];
  pit.goal = null;
  if (t && !rest[1]) {
    if (pitGap(t, ...me) <= 1) return pitUse(t);
    const to = pitBeside(t);
    if (!to) return say("ยังเข้าไปไม่ถึง ทุบหินเปิดทางก่อน");
    pit.goal = t; return travel(...to);
  }
  // Rock or water: walk to the nearest ground that can be reached.
  const q = [me], seen = new Set([pitKey(...me)]); let best = me, far = 1e9;
  for (const [a, b] of q) { const d = Math.hypot(a - i, b - j); if (d < far) { far = d; best = [a, b]; } for (const [c, o] of side4) if (!seen.has(pitKey(a + c, b + o)) && pitFree(a + c, b + o)) { seen.add(pitKey(a + c, b + o)); q.push([a + c, b + o]); } }
  if (far < 6) return travel(best[0] + pitAt, best[1] + pitAt);
};
// Nearest free tile next to a thing.
function pitBeside(t) {
  const start = pitTile(s.x, s.y), q = [start], seen = new Set([pitKey(...start)]);
  for (const [i, j] of q) { if (pitGap(t, i, j) <= 1) return [i + pitAt, j + pitAt]; for (const [a, b] of side4) { const k = pitKey(i + a, j + b); if (!seen.has(k) && pitFree(i + a, j + b)) { seen.add(k); q.push([i + a, j + b]); } } }
  return null;
}
const pitHand = useHand;
useHand = function (...rest) { if (!pit) return pitHand(...rest); if (panel.open || help.open) return; const o = pitOffer(); return o ? o.run() : say("เข้าไปใกล้หินหรือบันไดก่อน"); };
const pitLeave = leaveVillage, pitGo = goPlace, pitMeet = meet;
leaveVillage = function (...a) { leavePit(""); return pitLeave(...a); };
goPlace = function (...a) { leavePit(""); return pitGo(...a); };
meet = function (...a) { leavePit(""); return pitMeet(...a); };
const pitBar = buildBar;
buildBar = function () {
  pitBar();
  if (!pit) return;
  const all = $("bar").querySelectorAll(".townBtn"), swap = (old, icon, text, fn) => { const b = control(text, fn), i = document.createElement("span"); i.textContent = icon; b.prepend(i); b.className = "townBtn"; old.replaceWith(b); };
  swap(all[1], "⛏", "ใช้", () => useHand()); swap(all[3], "🪜", "ขึ้นถ้ำ", () => leavePit());
};

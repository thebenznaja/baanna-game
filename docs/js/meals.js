// Hunger, meals at the dining table, sleeping only in bed, and the colour of the day.
// Fullness (s.full) runs 0-100: it drops with the clock and overnight, meals refill it.
s.full ??= 80;
s.cooked ??= 0;                       // dishes made so far
s.freeRice ??= { day: 0, used: 0 };
const fullPerMinute = 1 / 18;        // about 60 a day awake
const fullOvernight = 10;
const freeRicePerDay = 2;
// Meals: inputs are [item id, count]; full is fullness gained, energy a small bonus.
const meals = [
  { name: "ข้าวเปล่ากับน้ำปลา", note: "ข้าวจากยุ้งของปู่ วันละ " + freeRicePerDay + " จาน", inputs: [], full: 25, energy: 0, free: true },
  { name: "ข้าวไข่เจียว", inputs: [["egg", 1]], full: 40, energy: 5 },
  { name: "ผัดผักบุ้ง", inputs: [["c0", 2]], full: 35, energy: 5 },
  { name: "ผัดกะเพรา", inputs: [["c2", 1], ["c1", 1]], full: 45, energy: 5 },
  { name: "แกงจืดฟักเขียว", inputs: [["c17", 1]], full: 45, energy: 5 },
  { name: "ผักป่าลวกจิ้มน้ำพริก", inputs: [["f0", 2]], full: 30, energy: 3 },
  { name: "ต้มยำเห็ด", inputs: [["f1", 2], ["c30", 1], ["c33", 1]], full: 55, energy: 10 },
  { name: "กล้วยน้ำว้า", inputs: [["banana", 1]], full: 20, energy: 3 },
  { name: "ข้าวเหนียวไข่เค็ม", inputs: [["p7", 1]], full: 40, energy: 5 },
  { name: "ข้าวหอมมะลิหุงใหม่", inputs: [["p5", 1]], full: 60, energy: 10 },
];
const maxEnergy = () => ([0, 100, 120, 150][s.buildLv?.[5] || 1] || 100) + (typeof bondEnergy === "function" ? bondEnergy() : 0) + (typeof fundEnergy === "function" ? fundEnergy() : 0) + (typeof tradeLevel === "function" ? woodEnergy() : 0) + (typeof hasBig === "function" && hasBig("upstairs") ? 20 : 0) + (typeof storyDone === "function" && storyDone("bell") ? 10 : 0) + (typeof dexEnergy === "function" ? dexEnergy() : 0) + (typeof kinEnergy === "function" ? kinEnergy() : 0) + (typeof storyDone === "function" && storyDone("hat") ? 3 : 0);
const freeRiceLeft = () => freeRicePerDay - (s.freeRice.day === s.day ? s.freeRice.used : 0);
function canCook(m) {
  if (m.free) return freeRiceLeft() > 0;
  return m.inputs.every(([id, n]) => countItem("bag", id) >= n);
}
let mealEating = null; // the dish to show being eaten (pictures.js)
function eat(m) {
  if (!canCook(m)) return mealMenu(m.free ? "ข้าวจากยุ้งหมดแล้ววันนี้" : "วัตถุดิบไม่พอ");
  if (s.full >= 100) return mealMenu("อิ่มแล้ว กินไม่ไหว");
  if (m.free) {
    if (s.freeRice.day !== s.day) s.freeRice = { day: s.day, used: 0 };
    s.freeRice.used++;
  } else for (const [id, n] of m.inputs) removeItem("bag", id, n);
  s.full = Math.min(100, s.full + m.full);
  s.energy = Math.min(maxEnergy(), s.energy + m.energy);
  s.cooked++;
  save();
  tone(620, 0.1); tone(820, 0.12, "sine", 0.08);
  mealEating = m;
  mealMenu("กิน" + m.name + " • อิ่ม " + Math.round(s.full) + (m.energy ? " • ⚡+" + m.energy : ""));
}
// The table and kitchen page (mealMenu) is in kitchenview.js.
// Called from the game clock.
function tickHunger(minutes) {
  const before = s.full;
  s.full = Math.max(0, s.full - minutes * fullPerMinute * newsMul("hunger") * (s.wellFed === s.day ? 0.7 : 1));
  if (before > 30 && s.full <= 30) say("เริ่มหิวแล้ว • กินข้าวที่โต๊ะในบ้าน");
  if (before > 0 && s.full <= 0) say("หิวมาก • ใช้เครื่องมือเหนื่อยเป็นสองเท่า");
}

// Sleep restores energy by bedtime: full before 22:00, then down to 70% at midnight;
// passing out at midnight gives 60%. Very hungry nights restore less.
function restFactor(minutes, passedOut) {
  const hour = 6 + minutes / 60;
  let f = passedOut ? 0.6 : hour < 22 ? 1 : 1 - 0.15 * (hour - 22);
  if (typeof storyDone === "function" && storyDone("nurse")) f = 1 - (1 - f) / 2; // the nurse looks after the farmer too
  if (typeof storyDone === "function" && storyDone("dusk") && s.kin?.sky === (s.t ? s.day : s.day - 1) && !passedOut) f = 1 - (1 - f) / 2; // a night with the stars (at waking the day has already changed and the clock is at 0)
  if (s.full < 20) f -= 0.2;
  return Math.max(0.4, f);
}
function clockText(minutes = s.t) {
  const m = Math.floor(minutes) + 360;
  return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
}

// The colour of the day: dawn, noon, evening, night. Hours run 6:00 to 24:00.
const skyStops = [
  [6, [255, 170, 110], 0.2],
  [8, [255, 236, 190], 0.04],
  [12, [255, 250, 225], 0.03],
  [15.5, [255, 214, 150], 0.06],
  [17.5, [255, 130, 60], 0.22],
  [19, [100, 55, 135], 0.36],
  [20.5, [24, 32, 96], 0.56],
  [22, [12, 18, 66], 0.66],
  [24, [6, 10, 40], 0.74],
];
function skyColor(minutes = s.t) {
  const h = 6 + minutes / 60;
  let i = skyStops.findIndex(([at]) => at > h);
  if (i <= 0) i = i === 0 ? 1 : skyStops.length - 1;
  const [a, ca, la] = skyStops[i - 1], [b, cb, lb] = skyStops[i];
  const f = Math.min(1, Math.max(0, (h - a) / (b - a)));
  const mix = (x, y) => Math.round(x + (y - x) * f);
  return "rgba(" + mix(ca[0], cb[0]) + "," + mix(ca[1], cb[1]) + "," + mix(ca[2], cb[2]) + "," + (la + (lb - la) * f).toFixed(3) + ")";
}
function dayPhase(minutes = s.t) {
  const h = 6 + minutes / 60;
  return h < 10 ? "🌅" : h < 16 ? "☀️" : h < 19 ? "🌇" : "🌙";
}

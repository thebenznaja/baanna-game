// Crop prices that move like a stock board. Today's price for each crop is
// base × season × trend × market mood × weather × supply × events, kept within 0.5-1.9 × base.
// - trend: each crop's own mean-reverting random walk, seeded by day, so a reload never re-rolls;
// - market mood: one walk shared by all crops;
// - weather: rain floods the market with leafy greens; dry hot days make them dear;
// - supply: what the farmer sold recently pushes that crop's price down (up to 30%), and recovers 30% a day;
// - events: s.events (market.js).
s.supply ??= {};
s.priceLog ??= [];
const priceLogDays = 30;
const leafyCrops = new Set([0, 2, 29, 31, 32, 21, 28, 22]);
const walkMemo = { day: 0, trend: [crops.map(() => 0)], mood: [0] };
function marketNoise(seed) {
  const r = wildRandom(seed);
  return (r() + r() + r() - 1.5) / 1.5;
}
function extendWalks(day) {
  for (let d = walkMemo.day + 1; d <= day; d++) {
    const prev = walkMemo.trend[d - 1];
    walkMemo.trend[d] = prev.map((w, i) => 0.85 * w + 0.055 * marketNoise(d * 7919 + i * 104729 + 17));
    walkMemo.mood[d] = 0.9 * walkMemo.mood[d - 1] + 0.02 * marketNoise(d * 31337 + 5);
  }
  walkMemo.day = Math.max(walkMemo.day, day);
}
function seasonFactor(i, day = s.day) {
  return crops[i][4] < 0 ? [1.08, 0.92, 1][season(day)] : inSeason(i, day) ? 0.95 : 1.25;
}
function weatherFactor(i, day = s.day) {
  if (!leafyCrops.has(i)) return 1;
  const wet = day % [7, 2, 6][season(day)] === 0;
  return wet ? 0.94 : season(day) === 0 ? 1.05 : 1;
}
// The first 30 days the village market absorbs twice as much before prices drop.
const supplyFactor = (i) => 1 - Math.min(0.3, (s.supply[i] || 0) / (s.day <= 30 ? 320 : 160));
// The parts of today's price, as multipliers, for the price board.
function priceParts(i, day = s.day) {
  extendWalks(day);
  return {
    season: seasonFactor(i, day),
    trend: 1 + walkMemo.trend[day][i],
    mood: 1 + walkMemo.mood[day],
    weather: weatherFactor(i, day),
    supply: day === s.day ? supplyFactor(i) : 1,
    event: day === s.day && typeof eventMult === "function" ? eventMult("c" + i) : 1,
  };
}
function priceToday(i) {
  const base = crops[i][2], p = priceParts(i);
  const raw = base * p.season * p.trend * p.mood * p.weather * p.supply * p.event;
  return Math.round(Math.min(base * 1.9, Math.max(base * 0.5, raw)) * (typeof storyDone === "function" && storyDone("nextscale") ? 1.03 : 1));
}
// Demand level 0-4 from today's price against the base price.
function priceLevel(i) {
  const r = priceToday(i) / crops[i][2];
  return r >= 1.15 ? 4 : r >= 1.03 ? 3 : r >= 0.97 ? 2 : r >= 0.85 ? 1 : 0;
}
// Morning: remember yesterday's closing prices, then let the farmer's supply recover.
function closeMarketDay() {
  const day = s.day - 1;
  if (day >= 1 && !s.priceLog.some((e) => e.d === day)) {
    const saved = s.day;
    s.day = day;
    const p = crops.map((_, i) => priceToday(i));
    s.day = saved;
    s.priceLog.push({ d: day, p });
    s.priceLog = s.priceLog.slice(-priceLogDays);
  }
  for (const k of Object.keys(s.supply)) {
    s.supply[k] *= 0.7;
    if (s.supply[k] < 0.5) delete s.supply[k];
  }
}
function priceHistory(i) {
  const past = s.priceLog.filter((e) => e.d < s.day).map((e) => e.p[i]);
  return [...past, priceToday(i)];
}
function priceChange(i) {
  const h = priceHistory(i);
  return h.length < 2 ? 0 : (h[h.length - 1] - h[h.length - 2]) / h[h.length - 2];
}
// Small line chart on a canvas: green when up over the period, red when down.
function priceChart(values, w = 120, h = 36) {
  const cv = document.createElement("canvas");
  cv.width = w * 2; cv.height = h * 2;
  cv.style.width = w + "px"; cv.style.height = h + "px";
  const ctx = cv.getContext("2d");
  ctx.scale(2, 2);
  const lo = Math.min(...values), hi = Math.max(...values), span = hi - lo || 1;
  const up = values[values.length - 1] >= values[0];
  ctx.strokeStyle = up ? "#2e8b3a" : "#c0392b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  values.forEach((v, k) => {
    const x = 3 + (k / Math.max(1, values.length - 1)) * (w - 6), y = h - 4 - ((v - lo) / span) * (h - 8);
    k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle;
  const last = values[values.length - 1];
  ctx.beginPath();
  ctx.arc(w - 3, h - 4 - ((last - lo) / span) * (h - 8), 2.2, 0, 7);
  ctx.fill();
  return cv;
}
function partsText(i) {
  const p = priceParts(i), pct = (m) => (m >= 1 ? "▲" : "▼") + Math.abs(Math.round((m - 1) * 100)) + "%";
  const out = [];
  if (p.season !== 1) out.push((p.season > 1 ? "นอกฤดู " : "ในฤดู ") + pct(p.season));
  if (Math.abs(p.trend - 1) >= 0.01) out.push("แนวโน้ม " + pct(p.trend));
  if (Math.abs(p.mood - 1) >= 0.01) out.push("ตลาดรวม " + pct(p.mood));
  if (p.weather !== 1) out.push((p.weather < 1 ? "ฝนตกผักล้น " : "แดดแรงผักแพง ") + pct(p.weather));
  if (p.supply < 1) out.push("เราขายไปมาก " + pct(p.supply));
  if (p.event !== 1) out.push("อีเวนต์ " + pct(p.event));
  return out.join(" • ") || "ราคาปกติ";
}

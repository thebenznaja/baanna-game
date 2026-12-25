// Clothes: shirts, trousers and checked cloths (sash, hat band or headcloth), bought at the computer
// from Mei's shop and worn in any mix over either style of dress. Only the look changes: the
// approved farmer is dyed, so every pose, tool and bicycle picture follows.
// id: [part, name, price, colour (null = as drawn), pattern, second colour, words]
const clothes = [
  { id: "s0", part: "shirt", name: "ผ้าเดิมของชุด", price: 0, tone: null, what: "ม่อฮ่อมครามหรือแดงดินเผา ตามแบบชุดที่ใส่" },
  { id: "s1", part: "shirt", name: "ฝ้ายขาวตากแดด", price: 180, tone: "#e9e3d0", what: "เย็นสบาย เปื้อนง่าย ซักบ่อยหน่อย" },
  { id: "s2", part: "shirt", name: "เขียวใบตอง", price: 220, tone: "#4f8f3c", what: "ย้อมใบหูกวาง ยืนในแปลงแล้วแทบหาไม่เจอ" },
  { id: "s3", part: "shirt", name: "แดงชาด", price: 220, tone: "#b8322c", what: "สีเดียวกับป้ายร้านส้มของเหมย" },
  { id: "s4", part: "shirt", name: "เหลืองดอกคูน", price: 240, tone: "#e0a624", what: "สีหน้าร้อนตอนคูนบานทั้งถนน" },
  { id: "s5", part: "shirt", name: "ชมพูกลีบบัว", price: 240, tone: "#dc7f98", what: "คนใส่มั่นใจ คนมองยิ้มตาม" },
  { id: "s6", part: "shirt", name: "ฟ้าน้ำทะเล", price: 240, tone: "#3f8fb8", what: "ลมท่าเรือติดมากับผ้า" },
  { id: "s7", part: "shirt", name: "ดำย้อมมะเกลือ", price: 260, tone: "#454049", what: "ย้อมมะเกลือเจ็ดน้ำ ไม่ตกสีไปอีกสิบปี" },
  { id: "s8", part: "shirt", name: "ลายดอกสงกรานต์", price: 420, tone: "#2f8fae", pattern: "flower", ink: "#ffe07a", what: "ใส่แล้วต้องมีคนสาดน้ำใส่ ช่วยไม่ได้" },
  { id: "s9", part: "shirt", name: "ลายทางชาวเรือ", price: 360, tone: "#e6e0cf", pattern: "stripe", ink: "#2f5f8f", what: "สายธารบอกว่าลายนี้ปลาไม่กลัว" },
  { id: "s10", part: "shirt", name: "ตาหมากรุกชาวไร่", price: 360, tone: "#b5443a", pattern: "check", ink: "#f0d9a8", what: "ลายที่ลินใส่จนวัวจำได้" },
  { id: "s11", part: "shirt", name: "ไหมม่วงยกดอกทอง", price: 980, tone: "#7b3f94", pattern: "gold", ink: "#f5cf6a", what: "ไหมทั้งผืน เก็บไว้ใส่วันสำคัญ" },
  { id: "p0", part: "pants", name: "ผ้าเดิมของชุด", price: 0, tone: null, what: "กางเกงขาก๊วยที่ใส่มาตั้งแต่วันแรก" },
  { id: "p1", part: "pants", name: "ยีนส์ฟอก", price: 200, tone: "#4d6d93", what: "ทนหนามทนโคลน" },
  { id: "p2", part: "pants", name: "ดำสุภาพ", price: 180, tone: "#48434c", what: "เข้ากับเสื้อได้ทุกตัว" },
  { id: "p3", part: "pants", name: "ครีมผ้าดิบ", price: 180, tone: "#cbb78c", what: "เบาที่สุดในร้าน" },
  { id: "p4", part: "pants", name: "เขียวขี้ม้า", price: 180, tone: "#6f7a45", what: "กระเป๋าลึก ใส่เมล็ดได้ทั้งซอง" },
  { id: "p5", part: "pants", name: "โจงไหมแดงเลือดนก", price: 520, tone: "#8e2f3a", what: "ผ้างานพิธี นุ่งแล้วหลังตรงเอง" },
  { id: "c0", part: "cloth", name: "ผ้าเดิมของชุด", price: 0, tone: null, what: "ขาวม้าแดงหรือเขียว ตามแบบชุดที่ใส่" },
  { id: "c1", part: "cloth", name: "ขาวม้าคราม", price: 90, tone: "#2f5fa6", what: "คาดเอว แถบหมวก และผ้าโพกหัวสีเดียวกัน" },
  { id: "c2", part: "cloth", name: "ขาวม้าเหลืองทอง", price: 90, tone: "#dba021", what: "มองเห็นแต่ไกล ใครเรียกก็ไม่หลง" },
  { id: "c3", part: "cloth", name: "ขาวม้าม่วงเม็ดมะปราง", price: 90, tone: "#8a4a9e", what: "เม็ดมะปรางแท้ ๆ เหมยเทียบสีเอง" },
  { id: "c4", part: "cloth", name: "ขาวม้าชมพู", price: 90, tone: "#d95f86", what: "ขายดีที่สุดช่วงกุมภา" },
  { id: "c5", part: "cloth", name: "ขาวม้าส้มอิฐ", price: 90, tone: "#d06a2c", what: "สีเดียวกับหลังคาบ้าน" },
];
const clothesById = Object.fromEntries(clothes.map((c) => [c.id, c])), wearParts = { shirt: "เสื้อ", pants: "กางเกง", cloth: "ผ้าขาวม้า" };
const firstWear = () => ({ shirt: "s0", pants: "p0", cloth: "c0" });
// Saves from before the shop, and anything odd in a save, fall back to the clothes as drawn.
function checkCloset(data) {
  const own = Array.isArray(data.closet) ? [...new Set(data.closet.filter((id) => clothesById[id]?.price))] : [], wear = firstWear();
  for (const p in wear) { const id = data.wear?.[p]; if (clothesById[id]?.part === p && (!clothesById[id].price || own.includes(id))) wear[p] = id; }
  data.closet = own; data.wear = wear;
  data.praised = Array.isArray(data.praised) ? [...new Set(data.praised.filter((q) => typeof q === "string" && q.length < 40))].slice(-400) : [];
}
checkCloset(s);
let wearTry = null; // what is being looked at in the shop, before paying
const wearOf = (part) => clothesById[wearTry?.[part] || s.wear?.[part]] || clothesById[firstWear()[part]];
const hasClothes = (id) => !clothesById[id].price || s.closet.includes(id);

// --- Dyeing ---
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), lumOf = ([r, G, b]) => 0.3 * r + 0.59 * G + 0.11 * b;
// How bright the middle of each part is in the drawings, for style 0 (hat) and 1 (headcloth).
const wearMid = { shirt: [58, 96], pants: [82, 92], cloth: [92, 78] }, toneMemo = new Map();
function toned(to, lum, mid) {
  const k = lum / mid, f = k <= 1 ? Math.pow(k, 0.8) : 1, w = k > 1 ? Math.min(0.55, (k - 1) * 0.42) : 0;
  return to.map((v) => Math.min(255, v * f + (255 - v) * w));
}
function wearTone(part, hex, style) {
  const c = wearOf(part);
  if (!c.tone) return hex;
  const key = part + hex + style + c.id;
  if (!toneMemo.has(key)) toneMemo.set(key, "rgb(" + toned(rgbOf(c.tone), lumOf(rgbOf(hex)), wearMid[part][style ? 1 : 0]).map(Math.round).join() + ")");
  return toneMemo.get(key);
}
function wearPattern(c, x, y) {
  if (c.pattern === "stripe") return y % 13 < 5;
  if (c.pattern === "check") return x % 17 < 4 || y % 17 < 4;
  const n = c.pattern === "gold" ? 13 : 23, row = Math.floor(y / n), a = (x + (row % 2) * n / 2) % n - n / 2, b = y % n - n / 2;
  if (c.pattern === "gold") return Math.abs(a) + Math.abs(b) < 3.4;
  const r = Math.hypot(a, b), t = Math.atan2(b, a); return r < 7.4 * (0.62 + 0.38 * Math.cos(5 * t));
}
const dyedMemo = {};
// kind "hero": the sheet with the hat, already at full size. "gardener", "gardener-back": the headcloth.
function dyedArt(kind, img) {
  const shirt = wearOf("shirt"), cloth = wearOf("cloth"), key = (kind === "hero" ? shirt.id : "") + cloth.id;
  if (!img || (!cloth.tone && (kind !== "hero" || !shirt.tone))) return img;
  const memo = dyedMemo[kind] ??= new Map();
  if (memo.has(key)) return memo.get(key);
  const c = document.createElement("canvas"), w = c.width = img.width, h = c.height = img.height, q = c.getContext("2d", { willReadFrequently: true });
  q.drawImage(img, 0, 0);
  // Only the parts the game cuts from: the first two columns of the hat sheet, the heads of the others.
  const wide = kind === "hero" ? Math.min(w, 560) : w, d = q.getImageData(0, 0, wide, h), v = d.data, to = cloth.tone && rgbOf(cloth.tone), top = shirt.tone && rgbOf(shirt.tone), ink = shirt.ink && rgbOf(shirt.ink);
  for (let k = 0; k < v.length; k += 4) {
    if (v[k + 3] < 8) continue;
    const r = v[k], G = v[k + 1], b = v[k + 2], hi = Math.max(r, G, b), lo = Math.min(r, G, b), sat = hi ? (hi - lo) / hi : 0;
    let out = null;
    if (kind === "hero") {
      if (to && r === hi && sat > 0.5 && G < r * 0.42 && b < r * 0.55 && b > G * 0.85 && r > 60) out = toned(to, lumOf([r, G, b]), 72);
      else if (top && b === hi && sat > 0.24 && b > r * 1.12 && r >= G) {
        const x = k / 4 % wide, y = Math.floor(k / 4 / wide), lum = lumOf([r, G, b]);
        out = toned(shirt.pattern && wearPattern(shirt, x, y) ? ink : top, lum, 58);
      }
    } else if (to && G === hi && sat > 0.18 && Math.floor(k / 4 / wide) < h * (kind === "gardener" ? 1 : 0.42)) {
      const y = Math.floor(k / 4 / wide) / h; // the leaves in the basket stay green
      if (kind !== "gardener" || y % 0.5 < 0.215) out = toned(to, lumOf([r, G, b]), 78);
    }
    if (out) { v[k] = out[0]; v[k + 1] = out[1]; v[k + 2] = out[2]; }
  }
  q.putImageData(d, 0, 0);
  if (memo.size > 5) memo.delete(memo.keys().next().value);
  memo.set(key, c);
  return c;
}

// Animal health: only females give eggs and milk; animals can fall ill and need the right medicine.
// p.sick = { k: illness, since: first ill day, cure: day the medicine was given (0 = none) }
// An ill animal gives no produce, does not breed, loses 4 love a night and sells for half. It never dies:
// without medicine it gets well by itself after six days. At most one animal falls ill a night.
const illnesses = [
  { name: "หวัด", icon: "🤧", med: "v0", why: "โดนฝนหรืออากาศเย็น" },
  { name: "ท้องอืด", icon: "🤢", med: "v1", why: "อดอาหารหรือกินไม่เป็นเวลา" },
  { name: "เห็บหมัด", icon: "🪲", med: "v2", why: "ไม่ได้ลูบหรือแปรงขนหลายวัน" },
];
const medicines = [
  { id: "v0", name: "ยาแก้หวัดสัตว์", icon: "💊", price: 45, what: "รักษาหวัด หายเช้าวันรุ่งขึ้น" },
  { id: "v1", name: "ยาแก้ท้องอืด", icon: "🧴", price: 40, what: "รักษาท้องอืด หายเช้าวันรุ่งขึ้น" },
  { id: "v2", name: "ยาเห็บหมัด", icon: "🧼", price: 40, what: "รักษาเห็บหมัด หายเช้าวันรุ่งขึ้น" },
  { id: "v3", name: "วิตามินรวมสัตว์", icon: "🍯", price: 20, what: "ขวดเดียวผสมอาหารได้ทั้งคอก • โอกาสป่วยเหลือหนึ่งในห้า 10 วัน" },
];
const medicineOf = (id) => medicines.find((m) => m.id === id);
const sickDays = 6, vitaminDays = 10, healthGrace = 10, houseCall = 120;
const itemInfoNoMeds = itemInfo;
itemInfo = function (id) {
  const m = medicineOf(id);
  return m ? { name: m.name, icon: m.icon, stack: 20, kind: "ยาสัตว์" } : itemInfoNoMeds(id);
};
const validNoMeds = validItemId;
validItemId = (id) => validNoMeds(id) || !!medicineOf(id);

const givesProduce = (p, i) => (i === 0 || i === 2) && p.sex === "f";
const sickPets = () => s.pets.filter((p) => p?.sick);
// Before v0.33 males gave produce too. A pen of grown-up savings with no female at all gets one, once.
if (!s.femaleOnly) {
  s.femaleOnly = 1;
  for (const i of [0, 2]) { const pen = residents(i); if (pen.length && !pen.some((p) => p.sex === "f")) pen[0].sex = "f"; }
}

// Chance that an animal falls ill tonight. s.day is still the day that is ending.
function sickChance(p, i) {
  if (s.day < healthGrace || p.sick || s.day - p.born < 5) return 0;
  let c = 0.008;
  if (p.fed !== s.day) c += 0.06;
  if (rain()) c += 0.012;
  if (season() === 2) c += 0.008;
  if (p.love < 40) c += 0.015;
  if (residents(i).some((q) => q !== p && q.sick && !q.sick.cure)) c += 0.03;
  if (s.buildLv[i] >= 2) c *= 0.7;
  if (p.vitamin >= s.day) c /= 5;
  if (s.trade?.vet?.check === s.day) c /= 2;
  return c;
}
function illnessFor(p) {
  if (p.fed !== s.day) return 1;
  if (rain() || season() === 2) return 0;
  return s.day - Math.max(p.pat || 0, p.groomDay || 0) > 3 ? 2 : Math.floor(Math.random() * 3);
}
function healthNight() {
  const news = [];
  for (const p of sickPets()) {
    if (p.sick.cure || s.day + 1 - p.sick.since >= sickDays) {
      news.push("💚 " + p.name + " หายป่วยแล้ว");
      delete p.sick;
    } else p.love = Math.max(0, p.love - 4);
  }
  const well = s.pets.filter((p) => p && !p.sick), at = Math.floor(Math.random() * Math.max(1, well.length));
  for (let n = 0; n < well.length; n++) {
    const p = well[(at + n) % well.length];
    if (Math.random() >= sickChance(p, kindOf(p))) continue;
    p.sick = { k: illnessFor(p), since: s.day + 1, cure: 0 };
    news.push(illnesses[p.sick.k].icon + " " + p.name + " ป่วยเป็น" + illnesses[p.sick.k].name);
    break;
  }
  if (news.length) s.breedNews = [s.breedNews, ...news].filter(Boolean).join(" • ");
}
const nightWell = night;
night = function () { nightWell(); healthNight(); };

function sickText(p) {
  const ill = illnesses[p.sick.k], m = medicineOf(ill.med);
  return ill.icon + " ป่วยเป็น" + ill.name + " • " + (p.sick.cure ? "ให้ยาแล้ว พรุ่งนี้หาย" : "ต้องใช้" + m.name + " (มี " + countItem("bag", m.id) + ")");
}
// Medicine from the bag. A trained vet (level 2) cures at once.
function giveMedicine(p) {
  if (!p?.sick) return "ไม่ได้ป่วย";
  if (p.sick.cure) return "ให้ยาแล้ว พรุ่งนี้หาย";
  const ill = illnesses[p.sick.k];
  if (!countItem("bag", ill.med)) return "ไม่มี" + medicineOf(ill.med).name + " • ซื้อที่คอมในบ้าน → ร้านสัตว์น้าเปี๊ยก";
  removeItem("bag", ill.med, 1);
  p.love = Math.min(100, p.love + 2);
  if (tradeLevel("vet") >= 2) { delete p.sick; save(); return "รักษา " + p.name + " หายทันที • ♥ +2"; }
  p.sick.cure = s.day; save();
  return "ให้ยา " + p.name + " แล้ว • พรุ่งนี้หาย • ♥ +2";
}
// One bottle does the whole pen: per animal it cost more than illness does (tools/bot/goals.js).
function giveVitamin(p) {
  if (p.vitamin >= s.day) return "ได้วิตามินแล้ว ถึงวันที่ " + p.vitamin;
  if (!countItem("bag", "v3")) return "ไม่มีวิตามิน • ซื้อที่คอมในบ้าน → ร้านสัตว์น้าเปี๊ยก";
  removeItem("bag", "v3", 1);
  const pen = residents(kindOf(p));
  for (const q of pen) q.vitamin = s.day + vitaminDays - 1;
  save();
  return (pen.length > 1 ? "ทั้งคอก " + pen.length + " ตัว" : p.name) + " ได้วิตามินแล้ว • ป้องกันป่วย " + vitaminDays + " วัน";
}
const wellPrice = animalPrice;
animalPrice = function (p, i) { return Math.round(wellPrice(p, i) * (p.sick ? 0.5 : 1)); };

// Pen bar and pictures.
const careUIWell = careUI;
careUI = function (note = "") {
  careUIWell(note);
  const p = currentPet(), ui = $("care");
  if (!p?.sick || !ui || room < 0 || room === 5) return;
  const info = shopEl("span", "breedInfo sickInfo", sickText(p));
  ui.prepend(info);
  if (!p.sick.cure) ui.append(control("💊 ให้ยา", () => careUI(giveMedicine(p))));
};
const wellSprite = animalSprite;
// Sick: the head hangs, the breath is slow, and a bubble shows the medicine it needs (green once given).
// Expecting: a rounder belly. Males of full age stand a little taller.
animalSprite = function (p, i, size, ...rest) {
  const now = performance.now(), ill = p?.sick && !p.sick.cure, round = p?.preg && i ? 1.09 : 1, tall = p?.sex === "m" && i && age(p, i) > 1 ? 1.06 : 1;
  g.save();
  if (ill) { const b = Math.sin(now / 760) * 0.02; g.transform(1, 0, -0.07, 0.93 + b, 0, 0); }
  g.scale(round * tall, tall * (round > 1 ? 1.02 : 1));
  wellSprite(p, i, size, ...rest);
  g.restore();
  if (!p?.sick) return;
  const med = +illnesses[p.sick.k].med.slice(1), r = Math.max(9, size * 0.17), y = -size * 0.86 + Math.sin(now / 420) * 1.5;
  g.save(); g.translate(size * 0.34, y);
  const face = g.getTransform(); if (face.a < 0) g.scale(-1, 1);
  g.fillStyle = "#fffaf0"; g.strokeStyle = p.sick.cure ? "#3f8f4a" : "#b5532f"; g.lineWidth = 1.6;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(-r * 0.9, r * 1.15, r * 0.2, 0, 7); g.fill(); g.stroke();
  if (!drawCell(g, "extra", extraOrder.indexOf("v" + med), -r * 0.8, -r * 0.8, r * 1.6, r * 1.6)) { g.textAlign = "center"; g.fillStyle = "#5b3020"; g.font = Math.round(r) + "px system-ui"; g.fillText(illnesses[p.sick.k].icon, 0, r * 0.4); }
  g.restore();
};

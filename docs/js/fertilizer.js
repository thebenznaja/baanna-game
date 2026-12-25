// Fertilizer: one dose per growth cycle raises a plant's care score, and so its grade.
// Bought at Pa Daeng's shop on the computer, or made as compost; applied with the fertilizer bag (tool 15).
// A grade step is worth about 12-15% of the crop's price, so each fertilizer pays off on crops
// priced above its break-even, shown in the shop.
const fertilizers = [
  { id: "fert", name: "ปุ๋ยหมัก (ทำเอง)", price: 0, all: 10 },
  { id: "fz0", name: "ปุ๋ยยูเรีย 46-0-0", price: 8, all: 6, leaf: 16, note: "เร่งใบ ดีกับผักใบ" },
  { id: "fz1", name: "ปุ๋ยสูตรเสมอ 15-15-15", price: 10, all: 12, note: "ใช้ได้ทุกพืช" },
  { id: "fz2", name: "ปุ๋ยสูตร 13-13-21", price: 12, all: 6, fruit: 16, note: "เร่งผลและหัว ดีกับพืชผล พืชหัว ข้าว" },
  { id: "fz3", name: "ปุ๋ยอินทรีย์ชีวภาพ", price: 22, all: 20, note: "แรงที่สุด ใช้ได้ทุกพืช" },
];
const gradeStepValue = 0.12;
const fertById = (id) => fertilizers.find((f) => f.id === id);
gear[15] = "ถุงปุ๋ย";
hints[15] = "แตะต้นที่ยังไม่สุก ใส่ปุ๋ยได้รอบละครั้ง • เลือกชนิดในกระเป๋า";
if (!bag.gear.includes(15)) bag.gear.push(15);
s.fzSel ??= "fz1";

const fertItemInfo = itemInfo;
itemInfo = function (id) {
  if (/^fz[0-4]$/.test(id)) return { name: fertById(id).name, icon: "🧪", stack: 50, kind: "ปุ๋ย" };
  return fertItemInfo(id);
};
const fertValidItem = validItemId;
validItemId = (id) => fertValidItem(id) || /^fz[0-4]$/.test(id);

function fertBonus(f, cropId) {
  const g = careGroup(cropId);
  if (f.leaf && (g === careGroups.leaf || g === careGroups.head)) return f.leaf;
  if (f.fruit && [careGroups.fruit, careGroups.berry, careGroups.melon, careGroups.gourd, careGroups.root, careGroups.grain].includes(g)) return f.fruit;
  return f.all + (f.id === "fert" ? newsPlus("compost") : 0);
}
// Crops priced at or above this base price earn back the fertilizer by one grade step.
const fertBreakEven = (f) => Math.ceil(f.price / gradeStepValue);
function chosenFert() {
  const pick = fertById(s.fzSel);
  if (pick && countItem("bag", pick.id)) return pick;
  return fertilizers.find((f) => countItem("bag", f.id)) || null;
}
function fertilize(x, y, k, p) {
  if (p?.kind !== "plant") return say("ใส่ปุ๋ยที่ต้นพืชในแปลง");
  if (p.wilted) return say("ต้นเหี่ยวแล้ว ใส่ปุ๋ยไม่ได้");
  if (p.age >= harvestDays(p)) return say("สุกแล้ว เก็บเกี่ยวได้เลย");
  if (p.fz) return say("รอบนี้ใส่ปุ๋ยแล้ว (" + fertById(p.fz)?.name + ")");
  const f = chosenFert();
  if (!f) return say("ไม่มีปุ๋ย • ซื้อที่คอมในบ้าน หรือหมักจากหญ้า");
  const add = fertBonus(f, p.id);
  removeItem("bag", f.id, 1);
  p.care = Math.min(100, (p.care ?? careStart) + add);
  p.fz = f.id;
  s.energy--;
  save();
  say("ใส่" + f.name + " • คะแนนดูแล +" + add + " • เกรดตอนนี้ประมาณ " + cropGrade(p));
}
function fertMenu() {
  farmDialog("🧪 ถุงปุ๋ย", "เลือกปุ๋ยที่จะใส่ • ใส่ได้ต้นละครั้งต่อรอบ ก่อนสุก • ซื้อเพิ่มที่คอม → ร้านเมล็ดพันธุ์ป้าแดง");
  for (const f of fertilizers) {
    const n = countItem("bag", f.id);
    choice((s.fzSel === f.id ? "✓ " : "") + f.name + " ×" + n + " • +" + (f.leaf || f.fruit || f.all) + (f.note ? " " + f.note : ""), () => {
      s.fzSel = f.id; save(); equip(15);
    }).disabled = !n;
  }
}
extras.append(control("🧪 ถุงปุ๋ย", () => fertMenu()));

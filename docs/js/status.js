// Farm status in five fields, shown as percentages, plus a window for tool skills.
// Each field gains points from its own work; 100% takes 1000 points, early points count most.
const farmFields = [
  { id: "animal", name: "ปศุสัตว์", icon: "🐄", how: "ให้อาหาร เก็บไข่และนม" },
  { id: "field", name: "ทำไร่", icon: "🌽", how: "เก็บพืชไร่ เช่น ข้าวโพด แตง มัน ถั่ว" },
  { id: "rice", name: "ทำนา", icon: "🌾", how: "เก็บข้าวหอมมะลิและข้าวเหนียว" },
  { id: "fish", name: "เพาะพันธุ์ปลา", icon: "🐟", how: "ปล่อยลูกปลา ให้อาหาร จับปลา" },
  { id: "garden", name: "ทำสวน", icon: "🥬", how: "เก็บผัก สมุนไพร กล้วย" },
];
const fieldCrops = new Set([5, 6, 7, 8, 9, 10, 17, 18, 23, 35, 36]);
const fieldTitles = ["มือใหม่", "ฝึกหัด", "พอทำได้", "ชำนาญ", "เชี่ยวชาญ", "ปราชญ์ชาวบ้าน"];
s.farmXp ??= {};
const cropField = (id) => (id === 4 || id === 13 ? "rice" : fieldCrops.has(id) ? "field" : "garden");
function fieldPct(id) {
  const xp = Math.min(1000, s.farmXp[id] || 0);
  return Math.floor(100 * Math.sqrt(xp / 1000));
}
const fieldTitle = (pct) => fieldTitles[pct >= 100 ? 5 : Math.floor(pct / 20)];
const farmPct = () => Math.round(farmFields.reduce((sum, f) => sum + fieldPct(f.id), 0) / farmFields.length);
function addFarmXp(id, n = 1) {
  const before = fieldPct(id);
  s.farmXp[id] = (s.farmXp[id] || 0) + n;
  const after = fieldPct(id);
  if (Math.floor(after / 10) > Math.floor(before / 10)) {
    const f = farmFields.find((f) => f.id === id);
    say("📊 " + f.icon + " " + f.name + " " + after + "% • " + fieldTitle(after));
  }
}

function bar(pct, cls = "") {
  const b = document.createElement("div");
  b.className = "statBar " + cls;
  const fill = document.createElement("span");
  fill.style.width = Math.max(0, Math.min(100, pct)) + "%";
  b.append(fill);
  return b;
}
// The five fields of the farm; tool skills have their own page.
function statusMenu() {
  keys = {}; queue = []; panel.replaceChildren();
  const view = document.createElement("div");
  view.className = "statusView";
  const head = document.createElement("div");
  head.className = "statusHead";
  head.innerHTML = "<b>📊 สถานะฟาร์ม</b><span></span>";
  head.querySelector("span").textContent = "ภาพรวม " + farmPct() + "% • " + fieldTitle(farmPct());
  head.append(control("ปิด ×", () => panel.close()));
  const nav = document.createElement("nav");
  ["5 ด้านของฟาร์ม", "ทักษะเครื่องมือ"].forEach((label, i) => {
    const b = control(label, () => (i ? skillsMenu() : statusMenu()));
    b.setAttribute("aria-pressed", String(!i));
    nav.append(b);
  });
  view.append(head, nav);
  for (const f of farmFields) {
    const pct = fieldPct(f.id), xp = s.farmXp[f.id] || 0;
    const card = document.createElement("div");
    card.className = "statCard";
    const title = document.createElement("div");
    title.className = "statTitle";
    title.textContent = f.icon + " " + f.name;
    const value = document.createElement("b");
    value.textContent = pct + "%";
    title.append(value);
    const note = document.createElement("small");
    const nextPct = Math.min(100, (Math.floor(pct / 10) + 1) * 10);
    const nextXp = Math.ceil(1000 * (nextPct / 100) ** 2);
    note.textContent = fieldTitle(pct) + " • " + f.how + (pct < 100 ? " • อีก " + Math.max(0, nextXp - xp) + " แต้มถึง " + nextPct + "%" : " • เต็มแล้ว");
    card.append(title, bar(pct), note);
    view.append(card);
  }
  panel.append(view);
  if (!panel.open) panel.showModal();
  if (typeof atComputer !== "undefined" && atComputer) addBack();
}

// Tidy farm menu: only game settings stay here (sound, music, volume, run, keys, help, install).
// Everything else moved to where it belongs:
// - 🌿 งานในสวน: greenhouse, water, processing, fertilizer, placing bought items, animal ageing
// - 🗺 อาคาร: back to the yard
// - the date in the status box opens the calendar
// - 💻 คอม → บันทึกเกม: delete save
// - bike and basket were already in 🌿 งานในสวน and the 🚲 button; outfits in the bag and wardrobe.
const pickExtra = (text) => [...extras.children].find((b) => b.textContent.trim().startsWith(text));
// extras is not in the page while the menu is closed, so look inside it, not with $().
const volBtn = extras.querySelector("#vol");
const menuParts = {
  run: pickExtra("วิ่ง"),
  keys: pickExtra("⚙ ตั้งปุ่ม"),
  help: pickExtra("?"),
  install: pickExtra("ติดตั้งเกม") || pickExtra("สถานะเกม"),
  installNote: [...extras.children].find((el) => el.tagName === "SMALL"),
  farm: [seniorToggle, placeBtn, pickExtra("🌱 โรงเรือน"), pickExtra("💧 ระบบน้ำ"), pickExtra("🏭 แปรรูป"), pickExtra("🧪 ถุงปุ๋ย")].filter(Boolean),
};
if (menuParts.help) menuParts.help.textContent = "? วิธีเล่น";

function volumeRow() {
  const row = document.createElement("div");
  row.className = "volumeRow";
  const label = document.createElement("span");
  const show = () => { label.textContent = "🔉 ระดับเสียง " + Math.round(soundVolume() * 100) + "%"; };
  const step = (d) => {
    localStorage.baanNaVolume = String(Math.round(Math.min(1, Math.max(0, soundVolume() + d)) * 10) / 10);
    show();
    if (typeof tone === "function") tone(660, 0.12);
  };
  const down = control("−", () => step(-0.1)), up = control("+", () => step(0.1));
  down.setAttribute("aria-label", "ลดเสียง");
  up.setAttribute("aria-label", "เพิ่มเสียง");
  show();
  row.append(label, down, up);
  return row;
}
function menuSection(title, ...items) {
  const h = document.createElement("h4");
  h.textContent = title;
  const grid = document.createElement("div");
  grid.className = "farmExtras";
  grid.append(...items.filter(Boolean));
  return [h, grid];
}
farmMenu = function () {
  jarPlacement = false;
  keys = {}; queue = []; panel.replaceChildren();
  const { paper, actions } = panelPage("ตั้งค่า", "settingsView");
  musicBtn.textContent = musicLabel();
  const closeThen = (b) => { if (b && !b.dataset.closes) { b.dataset.closes = 1; b.addEventListener("click", () => panel.close(), true); } return b; };
  if (menuParts.installNote) menuParts.installNote.className = "menuNote";
  paper.append(
    ...menuSection("เสียง", volBtn, musicBtn, volumeRow()),
    ...menuSection("การเล่น", menuParts.run, closeThen(menuParts.keys), closeThen(menuParts.help)),
    ...menuSection("แอป", closeThen(menuParts.install), menuParts.installNote),
    ...menuSection("การแสดงผลและเซฟ"));
  paper.lastChild.replaceWith(...Object.keys(prefNames).map(prefRow));
  actions.append(pageButton("โหลดเกม", () => slotsPanel(false, "", farmMenu)), pageButton("กลับไปเล่นต่อ", () => panel.close(), true));
};
volBtn.textContent = s.mute ? "🔇 เสียงประกอบ: ปิด" : "🔊 เสียงประกอบ: เปิด";

// 🌿 งานในสวน gets the farm work buttons.
const gardenMenuPlain = gardenMenu;
gardenMenu = function (note) {
  gardenMenuPlain(note);
  if (!panel.open) return;
  const [fx, fy] = frontTile();
  placeBtn.hidden = !(s.kits?.jar > 0 || s.kits?.sapling?.some((n) => n > 0) || s.tiles[K(fx, fy)]?.kind === "orchard");
  updateSeniorLabel();
  const h = document.createElement("h4");
  h.textContent = "งานในสวน";
  const grid = document.createElement("div");
  grid.className = "farmExtras";
  grid.append(...menuParts.farm.filter((b) => room < 0 || b === seniorToggle));
  const hr = panel.querySelector("hr");
  if (hr) hr.before(h, grid); else panel.querySelector(".row")?.after(h, grid);
};
$("petMap").onclick = () => petsPage();

// 🗺 อาคาร gets "back to the yard".
const buildingListPlain = buildingList;
buildingList = function () {
  buildingListPlain();
  const back = control("🏡 กลับลาน", () => { panel.close(); yardHome(); });
  back.className = "yardBack";
  panel.querySelector("p")?.after(back);
};

// The date opens the calendar.
const statsBox = $("stats");
statsBox.title = "ปฏิทินและวันหยุด";
statsBox.setAttribute("role", "button");
statsBox.tabIndex = 0;
statsBox.onclick = () => { if (!titleShown) calendarMenu(); };
statsBox.onkeydown = (e) => { if (e.key === "Enter") calendarMenu(); };

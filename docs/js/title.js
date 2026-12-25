// Title screen 9.16 C (approved design): logo, tagline and four buttons over the farm art.
// It only uses the game's real save (localStorage.baanNaPlay11): no demo slots.
// The game clock waits while it is open (main.js checks titleShown).
let titleShown = false;
const titleOutfits = ["ม่อฮ่อม", "ชาวสวน"];

function savedGameInfo() {
  try {
    const data = JSON.parse(localStorage.baanNaPlay11 || "null");
    return data && typeof data.day === "number" ? data : null;
  } catch { return null; }
}
function titleButton(label, fn, className = "") {
  const b = document.createElement("button");
  b.textContent = label;
  if (className) b.className = className;
  b.onclick = fn;
  return b;
}
function titleLayer() {
  let el = document.getElementById("title");
  if (!el) {
    el = document.createElement("div");
    el.id = "title";
    el.hidden = true;
    document.body.append(el);
  }
  return el;
}
function showTitle() {
  titleShown = true;
  const el = titleLayer(), saved = savedGameInfo();
  el.hidden = false;
  el.className = "titleHome";
  el.replaceChildren();
  const main = document.createElement("main");
  const brand = document.createElement("h1");
  brand.className = "brand";
  brand.setAttribute("aria-label", "บ้านนา");
  const tag = document.createElement("p");
  tag.textContent = "ฤดูแห่งความทรงจำ";
  const buttons = document.createElement("div");
  buttons.className = "buttons";
  buttons.append(
    titleButton("เริ่มเกมใหม่", titleCreate, "start"),
    titleButton(saved ? "เล่นต่อ · วันที่ " + saved.day : "เล่นต่อ · ยังไม่มีเซฟ", enterGame, "continue"),
    titleButton("โหลดเกม", titleLoad),
    titleButton("ตั้งค่า", () => titleSettings()),
  );
  buttons.children[1].disabled = !saved;
  main.append(brand, tag, buttons);
  el.append(main);
  (saved ? buttons.children[1] : buttons.children[0]).focus();
}
function titlePage(heading, back = showTitle) {
  const el = titleLayer();
  el.className = "titlePage";
  el.replaceChildren();
  const box = document.createElement("main");
  const head = document.createElement("div");
  head.className = "titleHead";
  const h = document.createElement("h1");
  h.textContent = "❖ " + heading;
  head.append(h, titleButton("กลับ", back));
  const paper = document.createElement("article");
  const actions = document.createElement("div");
  actions.className = "actions";
  box.append(head, paper, actions);
  el.append(box);
  return { paper, actions };
}
// New game: choose one of the two real jackets. An existing save is kept as the backup
// that the computer's "กลับไปเซฟก่อนนำเข้า" can bring back.
function titleCreate() {
  const saved = savedGameInfo();
  let pick = 0;
  const { paper, actions } = titlePage("เริ่มต้นชีวิตชาวนา");
  const choices = document.createElement("div");
  choices.className = "choices";
  titleOutfits.forEach((name, i) => {
    const b = titleButton("", () => {
      pick = i;
      [...choices.children].forEach((c, j) => c.classList.toggle("on", j === i));
    }, i ? "" : "on");
    const actor = document.createElement("span");
    actor.className = "actor";
    actor.style.setProperty("--y", i * 50 + "%");
    b.append(actor, "ชุด" + name);
    choices.append(b);
  });
  paper.append(choices);
  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = saved
    ? "มีเซฟเดิมวันที่ " + saved.day + " • เริ่มใหม่แล้วเซฟเดิมจะถูกเก็บเป็นสำรอง กู้คืนได้ที่คอมในบ้าน → กลับไปเซฟก่อนนำเข้า (สำรองได้ครั้งละ 1 เซฟ)"
    : "เลือกชุดแล้วเริ่มวันแรก • เปลี่ยนชุดได้ภายหลังที่กระเป๋า → เสื้อผ้า";
  paper.append(hint);
  actions.append(titleButton("เริ่มวันแรก", () => {
    if (saved) {
      if (!confirm("เริ่มเกมใหม่? เซฟเดิมวันที่ " + saved.day + " จะถูกเก็บเป็นสำรองแทนสำรองก่อนหน้า")) return;
      saveBlocked = true;
      localStorage.setItem("baanNaPlayPrev", localStorage.baanNaPlay11);
      localStorage.removeItem("baanNaPlay11");
      sessionStorage.baanNaNewOutfit = pick;
      sessionStorage.baanNaInGame = sessionStorage.baanNaFreshFarm = 1;
      location.reload();
      return;
    }
    s.outfit = pick;
    s.shirtOff = false;
    enterGame();
  }, "start"));
}
function titleLoad() {
  // restoreSave() checks the file, keeps the old save as backup and reloads into the game.
  sessionStorage.baanNaInGame = 1;
  document.getElementById("restore").click();
}
function titleSettings() {
  const { paper, actions } = titlePage("ตั้งค่า");
  const row = document.createElement("div");
  row.className = "row";
  const label = document.createElement("span");
  const show = () => { label.textContent = "ระยะกล้องในฟาร์ม " + Math.round(cameraZoom * 100) + "%"; };
  row.append(label,
    titleButton("−", () => { setZoom(Math.round((cameraZoom - 0.1) * 100) / 100); show(); }),
    titleButton("+", () => { setZoom(Math.round((cameraZoom + 0.1) * 100) / 100); show(); }));
  show();
  const note = document.createElement("p");
  note.className = "hint";
  note.textContent = "เกมบันทึกที่คอมในบ้านเท่านั้น • ส่งออก นำเข้า และกู้เซฟสำรองทำที่คอม • ลบเซฟอยู่ที่คอม → บันทึกเกม";
  paper.append(row, note);
  actions.append(titleButton("กลับหน้าแรก", showTitle, "start"));
}
function enterGame() {
  titleShown = false;
  sessionStorage.baanNaInGame = 1;
  const el = document.getElementById("title");
  if (el) el.hidden = true;
  last = 0;
  if (typeof toolbar === "function") toolbar();
  document.getElementById("view")?.focus?.();
}

// Keys must not move the farmer or open menus behind the title.
for (const type of ["keydown", "keyup"]) addEventListener(type, (e) => {
  if (!titleShown) return;
  const el = document.getElementById("title");
  if (el && el.contains(e.target)) return;
  e.stopImmediatePropagation();
}, true);
titleLayer().addEventListener("keydown", (e) => e.stopPropagation());

// After "เริ่มเกมใหม่" over an old save, the reload lands here with the chosen jacket.
if (sessionStorage.baanNaNewOutfit !== undefined) {
  s.outfit = Number(sessionStorage.baanNaNewOutfit) ? 1 : 0;
  s.shirtOff = false;
  delete sessionStorage.baanNaNewOutfit;
}
// Show the title once per browser tab; reloads inside a session (import, new game) go straight in.
// The first showTitle() call is at the end of titlefx.js, after it adds motion and music.

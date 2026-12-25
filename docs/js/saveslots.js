// Bedtime summary (design 9.14) and settings, three save slots and the autosave (design 9.15).
// The game being played is still localStorage.baanNaPlay11. A slot is a copy of it: saving to a slot also
// saves the game, loading a slot makes it the game and keeps the replaced one as baanNaPlayPrev.
const prefs = { dark: false, big: false, auto: true };
try { Object.assign(prefs, JSON.parse(localStorage.baanNaPrefs || "{}")); } catch {}
const prefNames = { dark: "ลดแสงฉากหลัง", big: "ขยายข้อความในเมนู", auto: "บันทึกอัตโนมัติเมื่อเข้านอน" };
function applyPrefs() { for (const k of ["dark", "big"]) document.body.classList.toggle("pref-" + k, !!prefs[k]); }
applyPrefs();
function prefRow(k) {
  const row = shopEl("label", "row prefRow"), box = document.createElement("input");
  box.type = "checkbox"; box.checked = prefs[k]; box.dataset.pref = k;
  box.onchange = () => { prefs[k] = box.checked; localStorage.baanNaPrefs = JSON.stringify(prefs); applyPrefs(); };
  row.append(shopEl("span", "", prefNames[k]), box);
  return row;
}
// A page on cream paper inside the game's dialog. titlePage() is its twin on the title screen.
function panelPage(heading, cls = "") {
  keys = {}; queue = [];
  panel.replaceChildren();
  const view = shopEl("div", "jadeView paperView " + cls), head = shopEl("div", "shopHead"), paper = shopEl("article"), actions = shopEl("div", "paperActions");
  head.append(shopEl("strong", "", "❖ " + heading), closeButton());
  view.append(head, paper, actions);
  panel.append(view);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  return { paper, actions };
}
function pageButton(label, fn, main = false) { const b = control(label, fn); b.className = main ? "primary start" : "kitGreen"; return b; }
const farmerFace = (outfit) => { const a = shopEl("span", "actor"); a.style.setProperty("--y", (outfit ? 1 : 0) * 50 + "%"); return a; };
const farmName = (data = s) => data.brand || "บ้านนา";

// --- The day's book: what came in and went out, by name. Trades name themselves; the rest is named by where the farmer is. ---
s.book ??= {}; // label: [pieces, baht]
let bookSeen = s.money, bookNamed = 0, bookPlace = "";
const bookPlaces = { builder: "งานช่างภูผา", bank: "เงินกู้และชำระหนี้", goals: "งานใหญ่และเครื่องจักร", orders: "ใบสั่งของชาวบ้าน", contests: "งานประกวด", trades: "งานอาชีพ" };
function bookAdd(label, n, total) { const row = (s.book[label] ??= [0, 0]); row[0] += n; row[1] += total; }
const plainLogTrade = logTrade;
logTrade = function (name, n, total) { plainLogTrade(name, n, total); bookAdd(name, n, total); bookNamed += total; };
function bookCatchUp() {
  const rest = s.money - bookSeen - bookNamed;
  if (Math.abs(rest) >= 1) bookAdd(atComputer && bookPlaces[bookPlace] || (typeof town !== "undefined" && town ? "งานในหมู่บ้าน" : "อื่น ๆ"), 1, rest);
  bookSeen = s.money; bookNamed = 0;
}
for (const shop of shops) { const open = shop.open; shop.open = () => { bookPlace = shop.id; return open(); }; }
const plainBookSave = save;
save = function (...a) { bookCatchUp(); return plainBookSave(...a); };

// --- Before bed ---
function bedtime(note = "") {
  bookCatchUp();
  const { paper, actions } = panelPage("สรุปก่อนนอน", "bedView"), rows = Object.entries(s.book).filter(([, [, t]]) => t).sort((a, b) => b[1][1] - a[1][1]);
  const got = rows.reduce((sum, [, [, t]]) => sum + Math.max(0, t), 0), paid = rows.reduce((sum, [, [, t]]) => sum + Math.max(0, -t), 0), net = got - paid;
  const money = (n) => (n < 0 ? "−" : "+") + baht(Math.abs(n));
  const list = shopEl("div", "bookList");
  for (const [name, [n, t]] of rows) {
    const row = shopRow(name.replace(/^ขาย /, "") + (n > 1 ? " × " + n : ""), money(t), t > 0 ? "in" : "out"), id = bookIcon(name);
    row.prepend(id ? itemArt(id, 34) : shopEl("span", "bookDot", t > 0 ? "＋" : "−"));
    list.append(row);
  }
  if (!rows.length) list.append(shopEl("p", "hint", "วันนี้ยังไม่มีเงินเข้าออก"));
  const total = shopEl("div", "shopRow bookTotal");
  total.append(shopEl("span", "", "สุทธิ " + money(net)), shopEl("b", "", "คงเหลือ " + baht(s.money)));
  paper.append(shopRow(farmName() + " · " + shortDateText(), "เงินต้นวัน " + baht(s.money - net)), list, shopRow("รับ " + baht(got), "จ่าย " + baht(paid)), total);
  const full = Math.round(restFactor(s.t, false) * 100), hungry = s.pets.filter((p) => p && p.fed !== s.day).length;
  paper.append(shopEl("p", "hint", "นอนตอนนี้ (" + clockText() + " น.) ฟื้นพลัง " + full + "%" + (hungry ? " • 🐾 ยังมีสัตว์หิว " + hungry + " ตัว" : "") + " • " + (prefs.auto ? "บันทึกอัตโนมัติเมื่อขึ้นวันใหม่" : "ปิดบันทึกอัตโนมัติอยู่")));
  if (note) paper.append(shopEl("p", "toast", note));
  actions.append(pageButton("บันทึกเกม", () => slotsPanel(true, "", bedtime)), pageButton("เข้านอน", () => { panel.close(); goToSleep(); }, true));
}
// The picture of a traded thing, found by its name in the day's book.
function bookIcon(name) {
  const word = name.replace(/^(ขาย|ซื้อ) ?/, "").replace(/ เกรด .$/, "");
  if (word.startsWith("เมล็ด")) { const i = crops.findIndex((c) => "เมล็ด" + c[0] === word); return i < 0 ? "" : "c" + i; }
  return [...crops.map((_, i) => "c" + i), ...materialNames.map((_, i) => "m" + i), "egg", "milk", "fish", "banana", "f0", "f1", "f2", "f3", ...medicines.map((m) => m.id)].find((id) => itemInfo(id).name === word) || "";
}
function goToSleep() {
  sleepDay();
  $("info").textContent = "ตื่นแล้ว • วันที่ " + s.day + " • พลังงาน " + s.energy;
}
rest = function () { if (!sip) bedtime(); };
const sleepBeforeSave = sleepDay;
sleepDay = function (...a) {
  const out = sleepBeforeSave(...a);
  s.book = {}; bookSeen = s.money; bookNamed = 0;
  if (prefs.auto) {
    const text = $("msg").textContent;
    if (commitSave()) try { localStorage[slotKey(3)] = localStorage.baanNaPlay11; } catch {}
    say(text);
  }
  return out;
};

// --- Slots 0–2 by hand, 3 by itself ---
const slotKey = (i) => "baanNaSlot" + (i === 3 ? "Auto" : i + 1);
function slotData(i) { try { const d = JSON.parse(localStorage[slotKey(i)] || "null"); return d && typeof d.day === "number" ? d : null; } catch { return null; } }
function slotCards(paper, write, done) {
  for (let i = 0; i < 4; i++) {
    if (write && i === 3) continue;
    const d = slotData(i), card = shopEl("div", "slot"), words = shopEl("div", "", (i === 3 ? "อัตโนมัติ" : "ช่อง " + (i + 1)) + " · " + (d ? farmName(d) : "ว่าง"));
    if (d) card.append(farmerFace(d.outfit));
    if (d) words.append(shopEl("small", "", "วันที่ " + d.day + " · ฿" + d.money.toLocaleString("en-US") + (d.savedAt ? " · บันทึกเมื่อ " + new Date(d.savedAt).toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "")));
    card.append(words);
    if (write) card.append(pageButton(d ? "เขียนทับ" : "บันทึก", () => saveSlot(i, done)));
    else if (d) card.append(pageButton("โหลด", () => loadSlot(i)));
    if (d && i < 3) { const del = control("ลบ", () => { if (confirm("ลบช่อง " + (i + 1) + " (วันที่ " + d.day + ")?")) { localStorage.removeItem(slotKey(i)); done("ลบช่อง " + (i + 1) + " แล้ว"); } }); del.className = "slotDel"; card.append(del); }
    paper.append(card);
  }
}
function saveSlot(i, done) {
  const old = slotData(i);
  if (old && !confirm("เขียนทับช่อง " + (i + 1) + " (วันที่ " + old.day + ")?")) return;
  if (!commitSave()) return done("บันทึกไม่ได้ กรุณาตรวจพื้นที่เบราว์เซอร์");
  try { localStorage[slotKey(i)] = localStorage.baanNaPlay11; } catch { return done("พื้นที่เต็ม • เกมบันทึกแล้ว แต่ไม่ได้เก็บลงช่อง " + (i + 1)); }
  done("บันทึกช่อง " + (i + 1) + " แล้ว • วันที่ " + s.day);
}
function loadSlot(i) {
  const d = slotData(i);
  if (!d || !confirm("โหลดวันที่ " + d.day + " เงิน ฿" + d.money + " แทนเกมปัจจุบัน?" + (unsaved && !titleShown ? " ความคืบหน้าที่ยังไม่บันทึกจะหาย" : ""))) return;
  try { if (localStorage.baanNaPlay11) localStorage.baanNaPlayPrev = localStorage.baanNaPlay11; localStorage.baanNaPlay11 = localStorage[slotKey(i)]; } catch { return alert("โหลดไม่ได้ กรุณาตรวจพื้นที่เบราว์เซอร์"); }
  saveBlocked = true;
  sessionStorage.baanNaInGame = 1;
  location.reload();
}
// The saving page. back: where the lower button leads (bedtime, the computer or the settings).
function slotsPanel(write, note = "", back = computerMenu) {
  const { paper, actions } = panelPage(write ? "บันทึกเกม" : "โหลดเกม", "slotView");
  slotCards(paper, write, (text) => slotsPanel(write, text, back));
  if (note) { const el = shopEl("p", "toast", note); el.setAttribute("role", "status"); paper.append(el); }
  paper.append(shopEl("p", "hint", (savedCopy() ? "เซฟล่าสุดวันที่ " + savedCopy().day : "ยังไม่เคยบันทึก") + (unsaved ? " • มีความคืบหน้าที่ยังไม่บันทึก" : " • บันทึกครบแล้ว")));
  actions.append(pageButton(back === bedtime ? "กลับไปสรุป" : back === computerMenu ? "🖥 กลับหน้าจอคอม" : "กลับ", () => back(), true));
  return { paper, actions };
}
saveApp = function (note = "") {
  const { paper } = slotsPanel(true, note), copy = savedCopy(), more = shopEl("div", "saveMore");
  atComputer = true;
  const add = (label, fn, off = false) => { const b = pageButton(label, fn); b.disabled = off; more.append(b); };
  add("โหลดเกม", () => slotsPanel(false));
  add(copy ? "📤 ส่งออกเซฟล่าสุด วันที่ " + copy.day : "📤 ส่งออก (ยังไม่มีเซฟ)", () => exportSaved(), !copy);
  add("📥 นำเข้าไฟล์เซฟ", () => $("restore").click());
  add(s.brand ? "🏷 ตราสินค้า: " + s.brand : "🏷 ลงทะเบียนตราสินค้า OTOP ฿" + brandFee, () => registerBrand(), !!s.brand || s.money < brandFee);
  if (localStorage.getItem("baanNaPlayPrev")) add("↩ กลับไปเซฟก่อนหน้า", restorePrevious);
  add("🗑 ลบเซฟแล้วเริ่มใหม่", deleteSave);
  paper.append(more);
};
shops.find((x) => x.id === "save").open = () => saveApp();

// --- Title screen: load page and the shared settings ---
titleLoad = function (note = "") {
  const { paper, actions } = titlePage("โหลดเกม");
  slotCards(paper, false, titleLoad);
  if (![0, 1, 2, 3].some(slotData)) paper.append(shopEl("p", "hint", "ยังไม่มีเซฟในช่อง • บันทึกได้ที่คอมในบ้าน หรือตอนเข้านอน"));
  if (note) paper.append(shopEl("p", "toast", note));
  actions.append(titleButton("📥 นำเข้าไฟล์เซฟ", () => { sessionStorage.baanNaInGame = 1; $("restore").click(); }), titleButton("กลับหน้าแรก", showTitle, "start"));
};
const titleSettingsPlain = titleSettings;
titleSettings = function () {
  titleSettingsPlain();
  const paper = document.querySelector("#title article");
  for (const k of Object.keys(prefNames)) paper.append(prefRow(k));
  const note = paper.querySelector(".hint");
  note.textContent = "บันทึกเองได้ที่คอมในบ้านและหน้าสรุปก่อนนอน • ส่งออก นำเข้า และลบเซฟทำที่คอม";
  paper.append(note);
  document.querySelector("#title .actions").prepend(titleButton("โหลดเกม", () => titleLoad()));
};

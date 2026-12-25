// The skills page (design 9.4) and the level-up window, showing the real XP in s.skills.
let skillPick = 0;
const skillName = (t) => gear[t];
function skillArt(t, size) { return cellSpan("tools", toolSheetIndex[t], size, "sprite skillArt"); }
function skillStars(lv) {
  const stars = shopEl("span", "skillStars", "★".repeat(lv));
  stars.append(shopEl("span", "off", "★".repeat(5 - lv)));
  stars.setAttribute("aria-label", "ระดับ " + lv + " จาก 5");
  return stars;
}
function skillTrack(t) {
  const lv = skillLevel(t), from = skillSteps[lv - 1], to = skillSteps[lv];
  const track = shopEl("div", "skillTrack"), fill = shopEl("div");
  fill.style.width = (to ? (100 * (skillXp(t) - from)) / (to - from) : 100) + "%";
  track.append(fill);
  return track;
}
function skillMedal(t) {
  const medal = shopEl("div", "skillMedal");
  medal.append(skillArt(t, 80));
  return medal;
}
// What a full charge does at the current level, from the same numbers the tool uses.
function chargeText(t) {
  const spec = chargeSpec(t);
  if (!spec) return "ปลดล็อกการชาร์จที่ระดับ 2";
  const verb = { 8: "ถาง", 9: "พรวน", 2: "รดน้ำ", 3: "เก็บเกี่ยว", 4: "ขุด" }[t];
  return (spec.hits ? "ตีได้สูงสุด " + spec.hits + " ครั้ง" : verb + "ได้ " + spec.tiles + " ช่อง") + (spec.free ? " · ใช้พลังงานแค่ 1" : "");
}
function skillsMenu(pick) {
  if (pick === undefined) pick = skillTools.includes(tool) ? tool : skillPick || skillTools[0];
  skillPick = pick;
  keys = {}; queue = [];
  panel.replaceChildren();
  const view = shopEl("div", "jadeView skillsView"), head = shopEl("div", "shopHead"), names = shopEl("div");
  names.append(shopEl("strong", "", "ทักษะชาวนา"), shopEl("small", "", "เลือกเครื่องมือเพื่อดูความชำนาญ"));
  head.append(names, closeButton());
  const nav = shopEl("nav");
  nav.setAttribute("aria-label", "เครื่องมือ");
  for (const t of skillTools) {
    const b = control("", () => skillsMenu(t)), tile = shopEl("span", "skillTile"), body = shopEl("span", "skillBody"), row = shopEl("span", "shopRow");
    b.dataset.tool = t;
    b.setAttribute("aria-pressed", String(t === pick));
    b.setAttribute("aria-label", skillName(t) + " ระดับ " + skillLevel(t));
    tile.append(skillArt(t, 44));
    row.append(shopEl("span", "", skillName(t)), shopEl("small", "", "ระดับ " + skillLevel(t)));
    body.append(row, skillTrack(t));
    b.append(tile, shopEl("span", "skillShort", "Lv." + skillLevel(t)), body);
    nav.append(b);
  }
  const layout = shopEl("div", "skillLayout"), foot = shopEl("div", "shopFoot");
  layout.append(nav, skillPaper(pick));
  foot.append(shopEl("span", "", "ใช้เครื่องมือสำเร็จและเสียพลังงาน ได้ครั้งละ 1 XP"),
    atComputer ? control("🖥 กลับหน้าจอคอม", () => computerMenu()) : control("📊 สถานะฟาร์ม", () => statusMenu()));
  view.append(head, layout, foot);
  panel.append(view);
  if (!panel.open) panel.showModal();
}
function skillPaper(t) {
  const lv = skillLevel(t), xp = skillXp(t), next = skillSteps[lv];
  const paper = shopEl("div", "skillPaper"), hero = shopEl("div", "skillHero"), body = shopEl("div", "skillBody"), title = shopEl("div", "shopRow");
  title.append(shopEl("h2", "", skillName(t)), skillStars(lv));
  body.append(title, shopRow("ระดับ " + lv, xp + (next ? " / " + next : "") + " XP"), skillTrack(t),
    shopEl("small", "", next ? "อีก " + (next - xp) + " XP ถึงระดับ " + (lv + 1) : "ชำนาญสูงสุดแล้ว"));
  hero.append(skillMedal(t), body);
  const steps = shopEl("div", "skillSteps");
  skillPerks[t].forEach((perk, i) => {
    const step = shopEl("div", "skillStep " + (i < lv ? "active" : i === lv ? "next" : ""));
    step.append(shopEl("b", "dot", i + 1), shopEl("span", "", perk), shopEl("small", "", (i < lv ? "✓ " : i === lv ? "ถัดไป · " : "") + skillSteps[i] + " XP"));
    steps.append(step);
  });
  const hold = control("ถือ" + skillName(t), () => { equip(t); if (panel.open && !heldPet()) panel.close(); });
  hold.className = "primary";
  paper.append(hero, steps, chargeTrial(t), hold);
  return paper;
}
// A ring to practise the one-second hold. It never spends energy or gives XP.
function chargeTrial(t) {
  const box = shopEl("div", "chargeTrial"), ringBtn = control("", () => {}), inner = shopEl("span"), words = shopEl("div"), tiles = shopEl("div", "chargeTiles");
  const spec = chargeSpec(t), idle = spec ? "กดวงกลมค้าง 1 วินาที" : "ยังชาร์จไม่ได้";
  const prompt = shopEl("div", "", idle);
  ringBtn.className = "trialRing";
  ringBtn.disabled = !spec;
  ringBtn.setAttribute("aria-label", "กดค้างเพื่อลองชาร์จ");
  inner.append(skillArt(t, 36));
  ringBtn.append(inner);
  words.append(prompt, shopEl("small", "", chargeText(t)));
  box.append(ringBtn, words, tiles);
  let from = null;
  const tick = () => {
    if (from === null || !ringBtn.isConnected) return;
    const p = Math.min(1, (performance.now() - from) / chargeMs);
    ringBtn.style.setProperty("--p", p * 100 + "%");
    prompt.textContent = p < 1 ? "กำลังชาร์จ " + Math.floor(p * 100) + "%" : "ชาร์จเต็มแล้ว";
    if (p < 1) return requestAnimationFrame(tick);
    from = null;
    ringBtn.classList.add("ready");
    for (let i = 0; i < (spec.tiles || spec.hits); i++) tiles.append(shopEl("i"));
  };
  const start = () => {
    if (!spec || from !== null) return;
    from = performance.now();
    tiles.replaceChildren();
    ringBtn.classList.remove("ready");
    tick();
  };
  const stop = () => {
    if (from === null) return;
    from = null;
    ringBtn.style.setProperty("--p", "0%");
    prompt.textContent = idle;
  };
  ringBtn.oncontextmenu = (e) => e.preventDefault();
  ringBtn.onpointerdown = (e) => { if (e.button === 0 && spec) { ringBtn.setPointerCapture(e.pointerId); start(); } };
  ringBtn.onpointerup = ringBtn.onpointercancel = ringBtn.onblur = ringBtn.onkeyup = stop;
  ringBtn.onkeydown = (e) => { if ([" ", "Enter"].includes(e.key)) { e.preventDefault(); if (!e.repeat) start(); } };
  return box;
}

// --- Level-up window ---
// It waits for the tool's action to finish, and for any open window to close.
const levelUps = [];
function queueLevelUp(t) {
  if (!levelUps.includes(t)) levelUps.push(t);
  setTimeout(showLevelUp, 450);
}
function showLevelUp() {
  if (!levelUps.length || panel.open || help.open || charging) return;
  // An entry is a tool number, or { medal, name, lv, perk, top } from trades.js.
  const t = levelUps.shift(), up = typeof t === "object" ? t : { medal: () => skillMedal(t), name: skillName(t) + " ระดับ " + skillLevel(t), lv: skillLevel(t), perk: skillPerks[t][skillLevel(t) - 1] };
  keys = {}; queue = [];
  const view = shopEl("div", "jadeView levelView"), ok = control("ตกลง", () => panel.close());
  ok.className = "primary";
  // A key still held from using the tool must not press the button.
  ok.onkeydown = (e) => { if (e.repeat) e.preventDefault(); };
  view.append(shopEl("small", "", up.top || "ความชำนาญเพิ่มขึ้น"), up.medal(), shopEl("h2", "", up.name), skillStars(up.lv), shopEl("p", "", up.perk), ok);
  panel.replaceChildren(view);
  panel.showModal();
  ok.focus();
}
for (const el of [panel, help]) el.addEventListener("close", () => { if (levelUps.length) setTimeout(showLevelUp, 200); });

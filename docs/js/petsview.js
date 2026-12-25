// The farm animals page (design 9.5): every animal, its hearts, today's care, produce and yard walks.
// Feeding, talking and collecting still happen in the animal's own pen; from elsewhere the page leads there.
// By age. The young sheet is a copy of life-young.webp with its leftover background removed.
const petSheets = ["assets/pets-young.webp", "assets/life-teen.webp", "assets/life-pets.webp", "assets/life-elder.webp"];
const petCell = { 3: 0, 4: 1, 0: 2, 2: 3, 1: 4, 6: 5 };
let petPick = null;
function petArt(p, size) {
  const i = kindOf(p), cell = petCell[i], el = shopEl("span", "petArt");
  el.style.cssText = "width:" + size + "px;height:" + size + "px;background-image:url(" + petSheets[age(p, i)] + ");background-position:" + (cell % 3) * 50 + "% " + (cell > 2 ? 100 : 0) + "%";
  return el;
}
// Health rows come from animalcare.js.
const allPets = () => penKinds.flatMap((i) => residents(i));
const petFed = (p) => p.fed === s.day;
function petHint(p, i, inPen) {
  const mine = inPen && currentPet() === p;
  if (mine && carry) return "กำลังอุ้ม" + p.name;
  if (mine && follow) return "กำลังจูง" + p.name;
  if (p.yard) return p.yard.mode === "held" ? "กำลังอุ้ม" + p.name : p.yard.mode === "follow" ? p.name + "กำลังเดินตาม" : petFed(p) ? p.name + "เดินเล่นอยู่ในสวน" : "เรียกกลับโรงเรือนเพื่อเติมอาหารและคุย";
  if (!petFed(p)) return "วันนี้" + p.name + "ยังไม่ได้กิน" + (inPen ? " ลองกดเติมรางดูนะ" : "");
  if (p.talk !== s.day) return "ลองคุยกับ" + p.name + " เพื่อเพิ่มความสนิท";
  if (p.pat !== s.day) return "ลองลูบหัว" + p.name + "ดูสิ";
  return "วันนี้ดูแลครบแล้ว";
}
function petsPage(p, note = "", heart = false) {
  if (digging) equip(0);
  const list = allPets();
  if (!list.includes(p)) p = [currentPet(), heldPet(), petPick].find((q) => q && list.includes(q)) || list.find((q) => !petFed(q)) || list[0];
  // Opening an animal of this pen also makes it the one being cared for.
  if (p && !p.yard && room === kindOf(p) && currentPet() !== p && !selectAnimal(p)) { p = currentPet(); note = "วางหรือหยุดจูงตัวเดิมก่อนเลือกตัวอื่น"; }
  petPick = p;
  keys = {}; queue = [];
  const scroll = panel.querySelector(".petsView nav"), at = scroll ? [scroll.scrollLeft, scroll.scrollTop] : null;
  panel.replaceChildren();
  const view = shopEl("div", "jadeView skillsView petsView"), head = shopEl("div", "shopHead"), names = shopEl("div");
  const out = list.filter((q) => q.yard);
  names.append(shopEl("strong", "", "เพื่อนในฟาร์ม"), shopEl("small", "", "ทั้งหมด " + list.length + " ตัว · ยังไม่ได้กิน " + list.filter((q) => !petFed(q)).length + " · ในสวน " + out.length));
  head.append(names, closeButton());
  const layout = shopEl("div", "skillLayout"), foot = shopEl("div", "shopFoot"), nav = shopEl("nav");
  nav.setAttribute("aria-label", "เลือกสัตว์");
  for (const q of list) {
    const i = kindOf(q), state = petFed(q) ? "อิ่มแล้ว" : "หิว", b = control("", () => petsPage(q));
    const tile = shopEl("span", "skillTile"), body = shopEl("span", "skillBody"), top = shopEl("span", "shopRow"), low = shopEl("span", "shopRow");
    b.setAttribute("aria-pressed", String(q === p));
    b.setAttribute("aria-label", q.name + " " + kinds[i] + " " + state);
    tile.append(petArt(q, 50));
    top.append(shopEl("span", "cardName", q.name), shopEl("small", "petLove", "♥ " + Math.round(q.love)));
    low.append(shopEl("small", "", kinds[i] + " · " + stages[age(q, i)]), shopEl("small", petFed(q) ? "" : "petLove", state));
    body.append(top, low);
    b.append(tile, shopEl("span", "skillShort cardName", q.name), shopEl("span", "skillShort" + (petFed(q) ? "" : " petLove"), state), body);
    nav.append(b);
  }
  layout.append(nav, p ? petPaper(p, note, heart) : shopEl("p", "shopNone", "ยังไม่มีสัตว์ • ซื้อได้ที่คอมในบ้าน → ร้านสัตว์น้าเปี๊ยก"));
  foot.append(shopEl("span", "", "ทุก 20 คะแนน ได้หัวใจเพิ่ม 1 ดวง"));
  if (out.length > 1) foot.append(control("เรียกกลับทุกตัว", () => { s.pets.forEach((_, slot) => recall(slot)); save(); if (room >= 0) careUI(); petsPage(p, "กลับโรงเรือนครบแล้ว"); }));
  view.append(head, layout, foot);
  panel.append(view);
  if (!panel.open) panel.showModal();
  if (at) nav.scrollTo(...at);
  nav.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function petPaper(p, note, heart) {
  const i = kindOf(p), slot = s.pets.indexOf(p), inPen = room === i && !p.yard, love = Math.round(p.love), hearts = Math.floor(love / 20);
  const walking = inPen && (carry || follow), held = p.yard?.mode === "held", outside = room < 0, pen = residents(i);
  const paper = shopEl("div", "skillPaper"), hero = shopEl("div", "skillHero"), medal = shopEl("div", "skillMedal petMedal"), body = shopEl("div", "skillBody");
  const button = (label, fn, { off = false, main = false, on = false } = {}) => {
    const b = control(label, fn);
    b.className = main ? "primary" : "petBtn";
    b.disabled = off;
    if (on) b.classList.add("done");
    return b;
  };
  const row = (...buttons) => { const el = shopEl("div", "petActions"); el.append(...buttons); return el; };
  // Care in the pen: run it, then show what it said.
  const tend = (fn) => () => { const before = p.love; fn(); petsPage(p, $("info").textContent, p.love > before); };
  const visit = (id) => () => { panel.close(); visitPet(p, id); };

  medal.append(petArt(p, 150));
  if (heart) medal.append(shopEl("span", "petSpark", "♥"));
  const title = shopEl("div", "shopRow"), name = control("เปลี่ยนชื่อ", () => renameAnimal(p)), bond = shopEl("div", "shopRow"), hs = shopEl("span", "petHearts", "♥".repeat(hearts)), track = shopEl("div", "skillTrack"), fill = shopEl("div");
  name.className = "petRenameBtn";
  title.append(shopEl("h2", "", p.name), name);
  hs.append(shopEl("span", "off", "♡".repeat(5 - hearts)));
  bond.append(hs, shopEl("b", "", love + " / 100"));
  fill.style.width = love + "%";
  track.append(fill);
  body.append(title, shopEl("div", "petSub", kinds[i] + " · " + stages[age(p, i)] + " · " + (s.day - p.born + 1) + " วัน"), bond, track,
    shopEl("small", "", hearts === 5 ? "สนิทที่สุดแล้ว" : "อีก " + (20 - (love % 20)) + " คะแนนถึงหัวใจดวงถัดไป"));
  hero.append(medal, body);

  const today = shopEl("div", "shopRow petToday"), place = shopEl("div", "shopRow petPlace"), food = s.food[foodId(i)];
  today.append(shopEl("b", "", "การดูแลวันนี้"), shopEl("span", "petPill" + (petFed(p) ? " fed" : ""), petFed(p) ? "อิ่มแล้ว" : "หิว"));
  place.append(shopEl("span", "", p.yard ? (held ? "กำลังอุ้มอยู่" : p.yard.mode === "follow" ? "เดินตามอยู่ในสวน" : "เดินเล่นในสวน") : positions[i][3] + " ระดับ " + s.buildLv[i] + " · " + pen.length + "/" + capacity(i) + " ตัว"), shopEl("span", "", feedNames[foodId(i)] + " × " + food));
  paper.append(hero, shopEl("div", "petBreed", breedText(p, i)), today, place);

  if (inPen) {
    const hungry = pen.filter((q) => !q.yard && !petFed(q)).length;
    paper.append(row(
      button(petFed(p) ? "✓ เติมรางแล้ว" : food ? "เติมราง" : "อาหารหมด", tend(() => care("feed")), { off: petFed(p) || !food || walking, main: !petFed(p) }),
      button(p.talk === s.day ? "✓ คุยแล้ว" : "คุย", tend(() => care("talk")), { off: walking, on: p.talk === s.day }),
      button(p.pat === s.day ? "✓ ลูบแล้ว" : "ลูบหัว", tend(() => care("pat")), { off: walking, on: p.pat === s.day })));
    if (pen.length > 1) {
      const all = shopEl("div", "petActions");
      all.append(shopEl("span", "petPlace", "รางที่ยังต้องเติม " + hungry + " ช่อง"), button("เติมทุกช่อง", tend(feedHerd), { off: !hungry || !food || walking }));
      paper.append(all);
    }
  } else if (!p.yard) {
    paper.append(row(button("ไปที่" + positions[i][3] + "เพื่อดูแล", () => goToPen(p), { main: true, off: !!heldPet() })));
  } else {
    paper.append(row(button(p.pat === s.day ? "✓ ลูบแล้ว" : "ลูบหัว", visit("pat"), { off: !outside || !!heldPet(), on: p.pat === s.day })));
  }

  if (p.sick || inPen) {
    const row = shopEl("div", "petShelf" + (p.sick ? " ill" : "")), ill = p.sick && illnesses[p.sick.k], words = shopEl("div", "", ill ? "ป่วยเป็น" + ill.name : "สุขภาพแข็งแรง");
    words.append(shopEl("small", "", ill ? (p.sick.cure ? "ให้ยาแล้ว พรุ่งนี้หาย" : "ต้องใช้" + medicineOf(ill.med).name + " มี " + countItem("bag", ill.med)) : p.vitamin >= s.day ? "วิตามินคุ้มครองอีก " + (p.vitamin - s.day + 1) + " วัน" : "วิตามินช่วยให้ป่วยยากขึ้น มี " + countItem("bag", "v3")));
    row.append(itemArt(ill ? ill.med : "v3", 40), words);
    if (ill ? !p.sick.cure && (inPen || p.yard) : !(p.vitamin >= s.day)) row.append(button(ill ? "ให้ยา" : "ให้วิตามิน", () => { const text = ill ? giveMedicine(p) : giveVitamin(p); if (room >= 0) careUI(); petsPage(p, text); }, { off: walking || !countItem("bag", ill ? ill.med : "v3"), main: !!ill }));
    paper.append(row);
  }
  if (givesProduce(p, i)) {
    const got = p.got === s.day, ready = age(p, i) >= 2 && petFed(p) && !got && !p.sick, shelf = shopEl("div", "petShelf"), words = shopEl("div", "", i ? "นมวัว" : "ไข่ไก่");
    words.append(shopEl("small", "", got ? "เก็บวันนี้แล้ว" : age(p, i) < 2 ? "รอให้โตเต็มวัย" : !petFed(p) ? "ให้อาหารก่อนเก็บ" : "พร้อมเก็บ · เกรด " + productGrade(p.love)));
    shelf.append(itemArt(i ? "milk" : "egg", 40), words);
    if (inPen) shelf.append(button(got ? "✓ เก็บแล้ว" : i ? "รีดนม" : "เก็บไข่", tend(() => care("collect")), { off: !ready || walking, main: true }));
    paper.append(shelf);
  }

  if (walking) paper.append(row(button(carry ? "วางลง" : "หยุดจูง", tend(() => care("hold")), { main: true })));
  else if (held) paper.append(row(button("วางลง", visit("free"), { main: true }), ...(canRidePet(p) && !ride && outside ? [button("🚲 พาขึ้นตะกร้ารถ", () => { panel.close(); mount(); })] : [])));
  else if (p.yard) {
    const busy = !!heldPet() || !outside;
    paper.append(row(
      button("กลับโรงเรือน", () => { recall(slot); save(); if (room >= 0) careUI(); petsPage(p, p.name + " กลับโรงเรือนแล้ว"); }),
      p.yard.mode === "follow" ? button("หยุดจูง", visit("free"), { main: true, off: !outside }) : button("จูง", visit("lead"), { off: busy }),
      ...(canLift(slot) ? [button("อุ้ม", visit("lift"), { off: busy })] : [])));
  } else {
    paper.append(row(
      button("ออกสวน", () => { const ok = releasePet(slot); save(); if (room >= 0) careUI(); petsPage(p, ok ? p.name + " ออกไปเดินเล่นแล้ว • กลับเองเมื่อสิ้นวัน" : "ไม่มีที่ว่างใกล้ตัว ลองเดินไปที่โล่ง"); }),
      ...(inPen ? [button(portable() ? "อุ้ม" : "จูง", () => { care("hold"); panel.close(); })] : [])));
  }
  const status = shopEl("div", "petNotice", note || petHint(p, i, inPen));
  status.setAttribute("role", "status");
  paper.append(status);
  return paper;
}
// Walk into the animal's pen and open its page there, unless a newborn is waiting for a name.
function goToPen(p) {
  const i = kindOf(p);
  panel.close();
  if (room >= 0) leave();
  enter(i);
  if (!panel.open && room === i) petsPage(p);
}

// --- Rename ---
const petRename = document.createElement("dialog");
petRename.id = "petRename";
document.body.append(petRename);
panel.addEventListener("close", () => { if (petRename.open) petRename.close(); });
function renameAnimal(p) {
  const input = document.createElement("input"), error = shopEl("small"), buttons = shopEl("div", "billButtons");
  input.maxLength = 20; input.value = p.name; input.className = "nameInput"; input.setAttribute("aria-label", "ชื่อสัตว์");
  error.setAttribute("role", "alert");
  const submit = () => {
    const name = input.value.trim();
    if (!name || residents(kindOf(p)).some((q) => q !== p && q.name === name)) { error.textContent = "ใส่ชื่อที่ยังไม่ซ้ำในคอกนี้"; return; }
    p.name = name;
    delete p.unnamed;
    petRename.close();
    save();
    if (room >= 0) careUI();
    if (panel.open) petsPage(p, "เปลี่ยนชื่อแล้ว");
  };
  const no = control("ยกเลิก", () => petRename.close()), yes = control("ตกลง", submit);
  no.className = "outline"; yes.className = "primary";
  buttons.append(no, yes);
  input.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) submit(); };
  petRename.replaceChildren(shopEl("h3", "", "ตั้งชื่อ" + kinds[kindOf(p)]), input, error, buttons);
  petRename.showModal();
  input.focus(); input.select();
}

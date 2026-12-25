// Male and female animals, pairing, pregnancy and births, with a naming event at the pen.
// A grown female and a grown male of the same kind, both fed and fond enough (♥ 40+),
// pair up night by night; after enough nights she is pregnant, and gives birth when the
// time is up and the pen has room. The first visit to that pen after a birth names the baby.
const breedRules = {
  // pair: nights together; carry: days pregnant (eggs to hatch for chickens); rest: days before again
  0: { pair: 2, carry: 7, rest: 5, word: "ฟักไข่" },
  1: { pair: 5, carry: 16, rest: 12, word: "ตั้งท้อง" },
  2: { pair: 4, carry: 14, rest: 12, word: "ตั้งท้อง" },
  3: { pair: 3, carry: 8, rest: 10, word: "ตั้งท้อง" },
  4: { pair: 3, carry: 8, rest: 10, word: "ตั้งท้อง" },
  6: { pair: 3, carry: 10, rest: 10, word: "ตั้งท้อง" },
};
const sexIcon = { m: "♂", f: "♀" };
const babyNames = {
  0: ["ไข่ต้ม", "ข้าวโพด", "ปุยฝ้าย", "เจี๊ยบ"], 1: ["ทองคำ", "เพชร", "ดำนิล", "บุญมี"],
  2: ["นมเย็น", "ขาวมณี", "ส้มจี๊ด", "ทองหยอด"], 3: ["ถั่วแดง", "ขนมปัง", "โกโก้", "ลาเต้"],
  4: ["ส้มโอ", "มะปราง", "ข้าวหลาม", "ชาไทย"], 6: ["หมูแดง", "ตุ๋ยตุ๋ย", "ขนมจีบ", "ซาลาเปา"],
};
const minLove = 40;
s.births ??= [];
// Every animal gets a stable id so parents and past mates can be remembered.
s.petSeq ??= 1;
const newPetId = () => s.petSeq++;
s.pets.forEach((p) => { if (p && !p.id) p.id = newPetId(); });
// No repeat pairs and no close kin: a female will not breed with a male she has bred with,
// her father, her son, or her full or half brother. So a lasting herd needs new blood:
// two males and two females (newborns count once grown) to keep having young.
function canPair(f, m) {
  if ((f.mates || []).includes(m.id)) return false;
  if (m.id === f.fatherId || f.id === m.motherId) return false;
  if ((f.motherId && f.motherId === m.motherId) || (f.fatherId && f.fatherId === m.fatherId)) return false;
  return true;
}
// Existing animals get a sex once: alternate by slot so a pen of several holds both.
s.pets.forEach((p, slot) => { if (p && !p.sex) p.sex = (Math.floor(slot / 5) + slot) % 2 ? "f" : "m"; });
const randomSex = () => (Math.random() < 0.5 ? "m" : "f");
const grown = (p, i) => age(p, i) >= 2;
const kindOfSlot = (slot) => petKind(slot);
function freeSlot(i) {
  let slot = i === 6 ? 36 : i;
  while (s.pets[slot]) slot += i === 6 ? 1 : 5;
  return slot;
}
// Buying lets the farmer pick the sex.
const buyAnimalUnsexed = buyAnimal;
buyAnimal = function (i, sex) {
  const p = buyAnimalUnsexed(i);
  if (p) { p.sex = sex || randomSex(); p.id = newPetId(); }
  return p;
};
function breedingNight() {
  const news = [];
  for (const i of penKinds) {
    const rule = breedRules[i], herd = residents(i);
    const males = herd.filter((p) => p.sex === "m" && !p.sick && grown(p, i) && p.fed === s.day && p.love >= minLove);
    const mateFor = (f) => males.find((m) => canPair(f, m));
    for (const f of herd.filter((p) => p.sex === "f" && grown(p, i))) {
      if (f.preg) {
        if (s.day + 1 < f.preg.due) continue;
        if (residents(i).length >= capacity(i)) { news.push(kinds[i] + " " + f.name + " ใกล้คลอดแต่คอกเต็ม • ขยายคอกหรือย้ายสัตว์ออก"); continue; }
        const slot = freeSlot(i), b = baby(i);
        b.name = "ลูก" + f.name;
        b.sex = randomSex();
        b.unnamed = true;
        if (typeof tradeLevel === "function" && tradeLevel("vet") >= 5) b.love = 40;
        b.mother = f.name;
        b.id = newPetId();
        b.motherId = f.id;
        b.fatherId = f.preg.father;
        s.pets[slot] = b;
        delete f.preg;
        f.restUntil = s.day + 1 + rule.rest;
        s.births.push({ kind: i, slot, day: s.day + 1 });
        if (typeof addFarmXp === "function") addFarmXp("animal", 10);
        news.push("🎉 " + kinds[i] + " " + f.name + (i === 0 ? " ฟักลูกเจี๊ยบ" : " คลอดลูก") + "แล้ว! ไปตั้งชื่อที่คอก" + kinds[i]);
        continue;
      }
      const mate = !f.sick && f.fed === s.day && f.love >= minLove && !(f.restUntil > s.day) && mateFor(f);
      f.pair = mate ? (f.pair || 0) + 1 : Math.max(0, (f.pair || 0) - 1);
      if (mate && f.pair >= rule.pair) {
        const vet = typeof tradeLevel === "function" ? tradeLevel("vet") : 0, carry = vet >= 4 ? Math.ceil(rule.carry * 0.75) : rule.carry;
        f.preg = { since: s.day + 1, due: s.day + 1 + carry, father: mate.id };
        f.mates = [...(f.mates || []), mate.id];
        f.pair = 0;
        news.push(kinds[i] + " " + f.name + " " + rule.word + "แล้ว • อีก " + carry + " วัน");
      }
    }
  }
  s.breedNews = news.join(" • ");
}
const nightPlain = night;
night = function () {
  nightPlain();
  breedingNight();
};
function breedingNews() {
  const text = s.breedNews ? " • " + s.breedNews : "";
  s.breedNews = "";
  return text;
}

// Naming event: the first visit to the pen after a birth.
function namingEvent(i) {
  const p = residents(i).find((a) => a.unnamed);
  if (!p) return false;
  keys = {}; queue = []; panel.replaceChildren();
  const view = shopEl("div", "jadeView levelView"), medal = shopEl("div", "skillMedal petMedal");
  medal.append(petArt(p, 100));
  const note = shopEl("p", "", "ตั้งชื่อให้น้องหน่อย (ไม่เกิน 16 ตัวอักษร)");
  const input = document.createElement("input");
  input.maxLength = 16;
  input.value = babyNames[i][s.day % babyNames[i].length];
  input.className = "nameInput";
  input.setAttribute("aria-label", "ชื่อลูก" + kinds[i]);
  const ideas = shopEl("div", "nameIdeas");
  for (const n of babyNames[i]) ideas.append(control(n, () => { input.value = n; }));
  view.append(shopEl("small", "", "🎉 ลูกของ" + (p.mother || "แม่" + kinds[i])), medal, shopEl("h2", "", "ลูก" + kinds[i] + "ตัวใหม่ " + sexIcon[p.sex]), note, input, ideas);
  panel.append(view);
  const ok = control("ตั้งชื่อ", () => {
    const name = input.value.trim().slice(0, 16);
    if (!name) return;
    if (residents(i).some((a) => a !== p && a.name === name)) { note.textContent = "ชื่อนี้มีในคอกแล้ว ลองชื่ออื่น"; return; }
    p.name = name;
    delete p.unnamed;
    save();
    panel.close();
    if (typeof careUI === "function") careUI("ยินดีต้อนรับ " + name + " " + sexIcon[p.sex]);
    namingEvent(i);
  });
  ok.className = "primary";
  view.append(ok);
  panel.showModal();
  input.focus();
  return true;
}
const enterPlain = enter;
enter = function (i) {
  enterPlain(i);
  if (room === i && i !== 5) namingEvent(i);
};
// Sex, pairing and pregnancy in words, for the pen card and the animal's page.
function breedText(p, i) {
  const rule = breedRules[i];
  let state = "";
  if (!grown(p, i)) state = "ยังไม่โตพอผสมพันธุ์";
  else if (p.preg) state = rule.word + " " + (s.day - p.preg.since + 1) + "/" + (p.preg.due - p.preg.since) + " วัน";
  else if (p.sex === "f") {
    if (p.restUntil > s.day) state = "พักฟื้นอีก " + (p.restUntil - s.day) + " วัน";
    else if (!residents(i).some((m) => m.sex === "m" && grown(m, i) && canPair(p, m))) state = "ไม่มีตัวผู้ที่ผสมได้ (ต้องไม่ใช่คู่เดิม พ่อ ลูก หรือพี่น้อง)";
    else state = "อยู่กับตัวผู้ " + (p.pair || 0) + "/" + rule.pair + " คืน (ทั้งคู่ต้องโต อิ่ม และ ♥ " + minLove + "+)";
  }
  return sexIcon[p.sex] + (p.sex === "m" ? " ตัวผู้" : " ตัวเมีย") + (state ? " • " + state : "");
}
const careUIPlain = careUI;
careUI = function (note = "") {
  careUIPlain(note);
  const p = currentPet(), ui = $("care");
  if (!p || !ui || room < 0 || room === 5) return;
  const info = document.createElement("span");
  info.className = "breedInfo";
  info.textContent = breedText(p, room);
  ui.prepend(info);
};

// Selling animals at Na Piak's shop: price by kind, age, affection and pregnancy.
const ageValue = [0.6, 0.9, 1.3, 0.8];
function animalPrice(p, i) {
  return Math.round(costs[i] * ageValue[age(p, i)] * (1 + p.love / 200) * (p.preg ? 1.2 : 1) * newsMul("animalSell"));
}
function sellAnimal(p) {
  const slot = s.pets.indexOf(p);
  if (slot < 0 || heldPet() === p) return 0;
  const price = animalPrice(p, petKind(slot));
  s.pets[slot] = null;
  if (selectedSlot === slot) selectedSlot = -1;
  s.money += price;
  return price;
}

// The seven women as astra drew them (art/approved/seven-sd): standing in eight directions, walking,
// at work, greeting, taking a present and six moods of love.
// Sheets npc7_*: rows follow villagers[who].wrow, cells 256x224, feet at (128, 208), 192 px tall.
// Every pose except the standing ones looks to the right; it is mirrored to face the farmer.
const sevenPoses = {
  waveA: ["greet", 0], waveB: ["greet", 1], greet: ["greet", 2], wai: ["greet", 3],
  favorite: ["gift", 0], like: ["gift", 1], neutral: ["gift", 2], dislike: ["gift", 3],
  shy: ["love", 0], sulk: ["love", 1], jealous: ["love", 2], sad: ["love", 3], moved: ["love", 4], accept: ["love", 5],
};
// How each mood leans, sways and hops while it is shown (from astra's previews).
const poseMove = { wai: [1, 0], shy: [0.45, 1], sulk: [0.12, -1.6], jealous: [0, -0.5], sad: [0.8, 0.35], moved: [0.38, 1], accept: [0, 1.2], dislike: [0.95, 0], neutral: [0.36, 0] };
const waveSpeed = [8.2, 7.3, 10.5, 7, 11, 9, 6.8], workSpeed = [2.5, 1.9, 2.45, 2.85, 3, 2.4, 2.75], workTurn = [1.2, 0.68, 1.1, 1.75, 1.8, 1.3, 1.35];
const isSeven = (who) => villagers[who]?.row === undefined;
function sevenCell(sheet, who, col, lean = 0, sway = 0, lift = 0) {
  const img = townSheet("npc7_" + sheet), k = villagers[who].h / 192;
  if (!img.naturalWidth) return false;
  g.save();
  g.translate(0, -lift); g.rotate(0.045 * lean + 0.017 * sway); g.scale(1, 1 - 0.065 * lean);
  g.imageSmoothingQuality = "high";
  g.drawImage(img, col * 256, villagers[who].wrow * 224, 256, 224, -128 * k, -208 * k, 256 * k, 224 * k);
  g.restore();
  return true;
}
function sevenPose(name, who, now) {
  const row = villagers[who].wrow, t = now / 1000;
  if (name === "wave") { const w = Math.sin(t * waveSpeed[row] + row); return sevenCell("greet", who, w > 0 ? 0 : 1, 0, w); }
  const [sheet, col] = sevenPoses[name], [lean, sway] = poseMove[name] || [0, 0], beat = Math.sin(Math.PI * (t % 3) / 3);
  return sevenCell(sheet, who, col, lean * beat, sway * beat, name === "accept" || name === "favorite" ? 6 * Math.max(0, Math.sin(Math.min(1, (t % 3) / 0.72) * Math.PI)) : 0);
}
function sevenRest(who, now, work) {
  const row = villagers[who].wrow, t = now / 1000 + row * 3.7, busy = work && t % 12 > 6;
  return sevenCell("work", who, busy ? (t % workSpeed[row] > workTurn[row] ? 3 : 2) : t % 2.75 < 0.18 ? 1 : 0);
}

// --- Walking (Walk.html): legs are drawn in code, the skirt, boots and arms are cut from the standing picture ---
// Coordinates belong to a 300 px tall picture. Five directions are cut; the other three are mirrored.
const walkArms = [[[50, 41, 35, 75], [79, 40, 70, 76], [95, 40, 92, 76], [113, 39, 125, 74]], [[48, 43, 32, 77], [61, 43, 48, 77], [81, 45, 78, 80], [105, 42, 116, 76]], [[43, 54, 35, 73], [53, 54, 45, 74], [75, 54, 74, 75], [103, 54, 110, 73]], [[35, 59, 29, 72], [53, 59, 46, 71], [74, 59, 72, 72], [103, 59, 108, 72]], [[65, 39, 59, 64], [87, 40, 84, 65], [103, 39, 105, 64], [116, 38, 125, 64]], [[54, 15, 42, 52], [67, 14, 57, 51], [79, 14, 85, 52], [103, 14, 113, 52]]];
const walkHip = [85, 80, 86, 74, 99, 81], walkFill = ["#cb7363", "#f6e1db", "#4c2b27", "#704759", "#31415b", "#3e4a5f"];
const walkHem = [269, 254, 268, 265, 218, 201, 263], walkShoe = [281, 278, 281, 281, 273, 251, 281], walkStride = [21, 23, 22, 19, 31, 32, 18], walkTempo = [1.08, 1.14, 1.18, 1, 1.16, 1.1, 0.94];
const walkCuts = {};
function limb(c, x, y, u, v, w, color) { c.strokeStyle = color; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); }
function walkCut(row, j) {
  const key = row * 10 + j, img = townSheet("npc7_stand");
  if (walkCuts[key] || !img.naturalWidth) return walkCuts[key];
  const canvas = (w) => { const a = document.createElement("canvas"); a.width = w; a.height = 300; return a; };
  // The person fills the cell from row 16 to 208; find the left and right edge.
  const cell = canvas(400), cc = cell.getContext("2d", { willReadFrequently: true });
  cc.imageSmoothingQuality = "high";
  cc.drawImage(img, j * 256, row * 224 + 16, 256, 192, 0, 0, 400, 300);
  const all = cc.getImageData(0, 0, 400, 300).data;
  let x0 = 400, x1 = 0;
  for (let y = 0; y < 300; y += 2) for (let x = 0; x < 400; x++) if (all[(y * 400 + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
  const width = x1 - x0 + 1, im = canvas(width), a = canvas(width), b = a.getContext("2d");
  im.getContext("2d").drawImage(cell, -x0, 0); b.drawImage(im, 0, 0);
  let l = 0, r = width - 1;
  const sole = (x) => all[(291 * 400 + x + x0) * 4 + 3];
  while (l < r && sole(l) < 130) l++;
  while (r > l && sole(r) < 130) r--;
  const cx = (l + r) / 2, hip = cx - (j === 2 ? 6 : j === 0 || j === 4 ? 0 : 4), arms = [];
  if (row < 6) {
    let [x, y, u, v] = walkArms[row][j === 4 ? 0 : j];
    if (j === 4) { u += hip - walkHip[row]; x += hip - walkHip[row]; }
    y += 140; v += 140;
    const list = [[x, y, u, v, 1]];
    if ((!j || j === 4) && row !== 3) list.push([2 * hip - x, y, 2 * hip - u, v, -1]);
    for (const [x, y, u, v, side] of list) {
      const arm = canvas(width), c = arm.getContext("2d");
      limb(c, x, y + 6, u, v, 22, "black"); c.globalCompositeOperation = "source-in"; c.drawImage(im, 0, 0);
      b.globalCompositeOperation = "destination-out"; limb(b, x, y + 9, u, v, 24, "black");
      b.globalCompositeOperation = "destination-over";
      const off = j === 2 ? 0 : side * (j === 3 ? -7 : 8);
      limb(b, x + off, y + 3, u + off, v - 1, 23, walkFill[row]);
      b.globalCompositeOperation = "source-over";
      arms.push({ arm, x, y, side });
    }
  }
  return (walkCuts[key] = { a, arms, cx, hip, l, r });
}
function sevenWalk(who, d, now) {
  const row = villagers[who].wrow, j = d > 4 ? 8 - d : d, p = walkCut(row, j);
  if (!p) return false;
  const { sin, cos, PI, abs, max, round } = Math, { a, arms, cx, hip, l, r } = p, trousers = row === 4 || row === 5;
  const ph = (now / 1000) * 2 * PI * walkTempo[row] + row * 0.59, side = sin(j * PI / 4), front = cos(j * PI / 4), u = sin(ph), lift = cos(ph);
  const bob = -4 * lift * lift, k = villagers[who].h / 300, near = j <= 2 ? -1 : 1, cut = walkHem[row], top = walkShoe[row];
  g.save();
  g.scale(d > 4 ? -k : k, k); g.translate(-hip, -300); g.imageSmoothingQuality = "high";
  for (const z of [-1, 1]) {
    const leg = z * near, adv = z * u, up = max(0, z * lift), root = hip + leg * 14 * abs(front), dx = side * adv * walkStride[row], dy = front * adv * 7 - up * (trousers ? 14 : 10);
    const ax = root + dx, ay = top + dy + 5, ry = cut - 10 + bob, kx = root + dx * 0.55 + side * up * 8, ky = (ry + ay) / 2, dark = z < 0 && side > 0.1, w = trousers ? 25 : 19;
    const color = trousers ? (dark ? "#2e3549" : "#44506b") : dark ? "#ba7554" : "#f5ba87";
    for (const [w0, col] of [[w + 4, "#593329"], [w, color], [1.5, dark ? "#602e2220" : "#ffe7c34a"]]) { limb(g, root, ry, kx, ky, w0, col); limb(g, kx, ky, ax, ay, w0, col); }
    const ref = j === 1 || j === 3 ? walkCut(row, j === 1 ? 0 : 4) : p, mid = round(ref.cx);
    const from = j === 2 ? l - 3 : leg < 0 ? ref.l - 3 : mid, to = j === 2 ? r + 4 : leg < 0 ? mid : ref.r + 4, width = to - from;
    g.save(); g.translate(ax, top + dy - 1); g.rotate(-side * up * 0.17);
    g.drawImage(ref.a, from, top, width, 300 - top, -width / 2 + (j === 2 ? 6 : side * 3), 0, width, 300 - top);
    g.restore();
  }
  g.translate(hip, bob); g.rotate(0.018 * front * u); g.translate(-hip, 0);
  g.drawImage(a, 0, 0, a.width, cut, 0, 0, a.width, cut);
  for (const { arm, x, y, side: sign } of arms) { g.save(); g.translate(x, y); g.rotate(u * sign * (j === 4 ? -1 : 1) * (0.11 + 0.29 * side)); g.drawImage(arm, -x, -y); g.restore(); }
  g.restore();
  return true;
}

// --- On the map and in the rooms ---
// folk[who].pose names a pose until folk[who].until; without one the usual act is turned into a pose.
const actPose = ["greet", "greet", "greet", "sulk"];
function showPose(who, name, ms = 60000) {
  const f = folk[who];
  if (f) { f.pose = isSeven(who) ? name : ""; f.until = performance.now() + ms; }
}
const atWork = (who, place) => place === placeOf(who, 240) && !festivalNow();
function sevenSprite(who, now) {
  const f = folk[who], moving = f.path.length > 0, left = farmerUnit()[0] < f.u, gap = folkGap(who);
  if (moving) return sevenWalk(who, f.dir, now);
  if (now < f.until || (gap < 105 && gap >= 60 && !talkedToday(who) && metWho(who))) {
    // Someone she knows is coming: she waves until they are close or have talked.
    g.save(); g.scale(left ? -1 : 1, 1);
    const ok = sevenPose(now < f.until ? f.pose || actPose[f.act] : "wave", who, now);
    g.restore();
    return ok;
  }
  f.pose = "";
  if (gap < 60) { const [u, v] = farmerUnit(); return sevenCell("stand", who, folkDir(u - f.u, v - f.v)); }
  return sevenRest(who, now, atWork(who, f.place));
}
const plainFolkSprite = folkSprite;
folkSprite = function (who, now) {
  if (!isSeven(who)) return plainFolkSprite(who, now);
  shadeFolk();
  if (!sevenSprite(who, now)) standIn(who, now, 0); // until the pictures have loaded
};
// A partner at home rests, and some bring their work along.
function sevenAtHome(who, now) {
  shadeFolk();
  if (!sevenRest(who, now, ["บัว", "พิมพ์ชนก", "มะลิ"].includes(who))) standIn(who, now, 0);
}

// --- In a talk: a small figure between the two portraits shows how she feels ---
function talkFigure(who, name) {
  if (!name || !isSeven(who) || (who === "บัว" && scene?.at === "bakery" && name !== "accept")) return null; // the bakery picture already shows them both
  const [sheet, col] = sevenPoses[name], el = shopEl("div", "talkSd " + name);
  el.style.backgroundImage = "url(assets/npc7_" + sheet + ".webp)";
  el.style.backgroundSize = (sheet === "love" ? 6 : 4) * 100 + "% 700%";
  el.style.backgroundPosition = (col / (sheet === "love" ? 5 : 3)) * 100 + "% " + (villagers[who].wrow / 6) * 100 + "%";
  el.setAttribute("aria-hidden", "true");
  return el;
}
// The mood that goes with an answer (2 right, 1 fine, -1 wrong) or a present.
function answerPose(who, effect) {
  const close = npcHearts(who) >= 6;
  return effect === 2 ? (close ? "shy" : "greet") : effect === 1 ? "" : close && !isPartner(who) ? "sad" : "sulk";
}
const giftPose = (who, kind) => ({ love: npcHearts(who) >= 8 ? "moved" : "favorite", like: "like", plain: "neutral", hate: "dislike" })[kind];
function setPose(who, name) { if (scene) scene.pose = name; if (name) showPose(who, name); }

// Moments of a couple. The words are astra's samples; none of them changes a heart.
const loveWords = {
  "บัว": { sulk: "บัวเก็บชิ้นแรกไว้ให้จนร้านปิดเลยนะคะ ตั้งหลายวันแล้ว", jealous: "ของขวัญเมื่อวาน… คุณเอาไปฝากใครเหรอคะ", sad: "บัวนึกว่าเราจะได้ทำขนมด้วยกันไปอีกนาน ๆ… แต่บัวเข้าใจค่ะ", why: "ผมคิดถึงขนมของบัวทุกวันเลยครับ… คิดถึงคนทำด้วย", ok: "…งั้นชิ้นแรกพรุ่งนี้ก็ยังเป็นของคุณค่ะ" },
  "น้ำฝน": { sulk: "คนไข้ยังมาตรงเวลากว่าคุณเลยนะคะ", jealous: "เมื่อวานเห็นเอาของไปให้เขา… เป็นห่วงเขามากเลยเนอะ", sad: "ฝนรอฟังจากคุณมาตลอดเลยนะ… ขอบคุณที่บอกกันตรง ๆ ค่ะ", why: "ขอโทษครับฝน งานในสวนยุ่ง แต่ผมควรบอกก่อน", ok: "บอกแบบนี้ฝนก็หายแล้วค่ะ… เกือบหายนะ" },
  "เหมย": { sulk: "วันนี้งดต่อรองทุกอย่าง รวมถึงเรื่องง้อด้วย", jealous: "แหม แวะไปให้ของร้านข้าง ๆ เชียวนะ", sad: "ฉันยิ้มขายของได้ทั้งวันนะ แต่ตอนนี้ยิ้มไม่ออกเลย… ไปเถอะ", why: "งั้นผมจ่ายเต็มราคาครับ พร้อมดอกเบี้ยที่หายไป", ok: "ฮึ… ดอกเบี้ยคือเดินไปส่งฉันที่ท่าเรือ ตกลงตามนี้" },
  "พิมพ์ชนก": { sulk: "เล่มที่จองไว้ พิมพ์เก็บให้ตั้งนานแล้วนะคะ", jealous: "ปกติคุณก็ให้ของคนอื่นด้วยเหรอคะ… พิมพ์แค่ถามค่ะ", sad: "พิมพ์ยังไม่อยากให้เรื่องของเราจบตรงนี้เลย… แต่จะเก็บไว้อย่างดีค่ะ", why: "ผมคั่นหน้าของเราไว้ตลอดครับ ไม่ได้ปิดเล่มไปไหน", ok: "…งั้นอ่านต่อจากหน้าเดิมนะคะ" },
  "สายธาร": { sulk: "คราวหน้าฉันออกเรือคนเดียวแล้วนะ!", jealous: "เมื่อวานเอาอะไรไปให้ใครเหรอ บอกมาเร็ว", sad: "ฉันนั่งรอที่ท่าจนเรือลำสุดท้ายกลับมาแล้ว… เอาเถอะ ทะเลยังอยู่", why: "ออกเดี๋ยวนี้เลยครับ คนช้าล้างเรือ!", ok: "ฮะ! นี่แหละง้อฉันถูกวิธี!" },
  "ลิน": { sulk: "บอกว่าจะมาช่วยรีดนมแต่เช้า จำได้ไหม", jealous: "เห็นเอาของไปให้เขา คุยกันสนุกเชียว… เออ ฉันหึง พูดตรง ๆ", sad: "ขอบใจที่บอกกันตรง ๆ… ฉันไปดูวัวก่อนนะ อย่าเพิ่งมอง", why: "ลืมครับ ผมผิดเอง พรุ่งนี้ตีสี่ครึ่งเจอกันที่คอก", ok: "ไม่แก้ตัวสักคำ… เออ หายโกรธก็ได้" },
  "มะลิ": { sulk: "มะลิรอจนดอกไม้ในแจกันบานหมดแล้วนะคะ", jealous: "ของเมื่อวาน… เอาไปให้ใครเหรอคะ ดอกไม้มันกระซิบมา", sad: "มะลิยังเก็บดอกไม้ที่คุณให้ไว้อยู่นะคะ… มันแห้งแล้ว แต่ยังหอม", why: "ผมก็นับวันจากดอกไม้ในสวนครับ มันบานช้าเพราะรอมะลิ", ok: "…คุณตอบแบบนี้ แจกันก็ยอมแพ้ค่ะ" },
};
// Before the day's talk: she minds four days without a word, or a present to another woman yesterday or today.
function coupleMood(who) {
  if (!isPartner(who) || talkedToday(who) || s.love.mind === s.day) return "";
  if (s.day - Math.max(known(who).day, s.love.since) >= 4) return "sulk";
  return Object.keys(loveWords).some((w) => w !== who && s.npc.who[w]?.gift > 0 && s.day - s.npc.who[w].gift <= 1) ? "jealous" : "";
}
function coupleTalk(who, then) {
  const mood = coupleMood(who), w = loveWords[who];
  if (!mood) return then();
  s.love.mind = s.day; save();
  scene.pose = mood;
  tell(who, w[mood], 3, () => tell("คุณ", mood === "sulk" ? w.why : "ฝากตามประสาเพื่อนบ้านครับ คนที่ผมคิดถึงอยู่ตรงนี้", 0, () => {
    scene.pose = "shy";
    tell(who, mood === "sulk" ? w.ok : "…พูดแบบนี้ จะให้งอนต่อยังไงล่ะ", 1, () => { scene.pose = ""; then(); }, 5);
  }, 4));
}
const plainOpenTopic = startTopic;
startTopic = function (who) { return isSeven(who) ? coupleTalk(who, () => plainOpenTopic(who)) : plainOpenTopic(who); };
const plainBreakUp = breakUp;
breakUp = function () {
  const who = s.love.who, stage = s.love.stage;
  plainBreakUp();
  if (!who || stage > 2) return;
  scene = { who, log: [], gain: 0, mood: 3, place: villagers[who].at, at: folk[who]?.place && townPlaces[folk[who].place] ? folk[who].place : "park", pose: "sad" };
  tell(who, loveWords[who].sad, 3, endTalk);
};
// Stories: the yes of a confession or proposal, shy on a date, moved at the end of a heart event.
const plainPlayStory = playStory;
playStory = function (who, key, done) {
  storyKey = key;
  return plainPlayStory(who, key, () => { storyKey = ""; if (scene) scene.pose = ""; done(); });
};
let storyKey = "";
const storyPose = () => (storyKey === "confess" || storyKey === "propose" ? "accept" : storyKey ? "shy" : "moved");

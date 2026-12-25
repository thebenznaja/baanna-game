s.bag ??= {
  seeds: Array(crops.length).fill(0),
  goods: Array(crops.length).fill(0),
  gear: [8, 9, 2, 3, 4],
};
const bag = s.bag,
  panel = $("panel"),
  gear = {
    10: "ขวาน",
    11: "ค้อน",
    12: "ที่ปูทาง",
    0: "มือเปล่า",
    8: "เคียว",
    9: "จอบ",
    2: "บัวรดน้ำ",
    3: "ตะกร้า",
    4: "พลั่ว",
    6: "➕ ที่ดิน",
  };
const hints = {
  10: "ตัดไม้ กิ่งไม้ กอไผ่ • Lv.2 ตัดตอไม้",
  11: "ทุบหิน • Lv.2 ทุบหินก้อนใหญ่",
  0: "แตะพื้นเพื่อเดิน",
  12: "ปูทางบนพื้นว่าง • ใช้ซ้ำเพื่อรื้อ",
  8: "แตะโคนหญ้าเพื่อถาง",
  9: "พรวนช่องว่างก่อนหว่าน",
  2: "แตะต้นกล้าเพื่อรดน้ำ",
  3: "แตะพืชที่โตแล้วเพื่อเก็บเข้ากระเป๋า",
  4: "แตะดินเพื่อขุด หรือแตะร่องเพื่อถม",
  6: "แตะแปลงมืดข้างฟาร์มเพื่อขยายฟรี",
};
for (let t of [10, 11, 12]) if (!bag.gear.includes(t)) bag.gear.push(t);
for(const list of [bag.seeds,bag.goods])while(list.length<crops.length)list.push(0);
tool = s.hand ?? 0;
seed = s.selectedSeed ?? 0;
function equip(t, id = seed, keepOpen=false) {
  if(t && heldPet())return petMenu(heldPet());
  visiting=null;
  ride = 0;
  digging = false;
  queue = [];
  if (t === 1 && !bag.seeds[id]) return showBag(true);
  action=null;
  tool = s.hand = t;
  seed = s.selectedSeed = id;
  if(!keepOpen)panel.close();
  toolbar();
  save();
  say(t===12?hints[t]:t && t!==6 ? "ถือ"+handName()+" • E ใช้ตรงหน้า หรือแตะสองครั้งที่เป้าหมาย" : hints[t]);
}
function slot(t, label, fn) {
  let el = document.createElement("button");
  if ([1, 2, 3, 4, 8, 9, 10, 11, 12].includes(t)) {
    let cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    let ctx = cv.getContext("2d");
    ctx.translate(32, 32);
    ctx.scale(2, 2);
    icon(ctx, t);
    el.append(cv);
  }
  el.append(label);
  el.onclick = fn;
  el.classList.toggle("selected", tool === t);
  return el;
}
function toolbar(){ if(typeof buildBar==="function")buildBar(); }
// The bag, or the shop when the farmer sits at the house computer.
function showBag(shop, notice = "") {
  if (shop && atComputer) return seedShop(notice);
  equipment(shop ? 2 : 3, 0, 1, notice || (shop ? "ซื้อขายได้ที่คอมในบ้าน" : ""));
}
toolbar();

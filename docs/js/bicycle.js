// Cargo uses the existing grade-aware inventory. The passenger stays in its
// original pet slot, held on foot and drawn inside the basket while riding.
s.inv.basket ??= [];
function canRidePet(p) {
  if (!p) return false;
  const i = kindOf(p);
  return (i === 3 || i === 4) && age(p, i) === 0;
}
function basketMenu(message = "") {
  keys = {};
  queue = [];
  visiting = null;
  panel.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = "🧺 ตะกร้าจักรยาน " + usedSlots("basket") + "/6";
  panel.append(title);
  choice("ปิด ×", () => panel.close());
  const note = document.createElement("p"),
    p = heldPet();
  note.textContent =
    message ||
    (canRidePet(p)
      ? p.name + (ride ? " นั่งในตะกร้า" : " พร้อมขึ้นรถ")
      : "อุ้มลูกหมาหรือลูกแมววัยเด็กแล้วขึ้นรถได้ 1 ตัว");
  panel.append(note);
  choice(ride ? "ลงรถ" : "ขึ้นรถ", bike).disabled =
    !ride && !!p && !canRidePet(p);
  for (const from of ["basket", "bag"]) {
    const to = from === "bag" ? "basket" : "bag";
    const caption = document.createElement("h3");
    caption.textContent =
      from === "basket" ? "ในตะกร้า • แตะเพื่อหยิบคืน" : "ในกระเป๋า • แตะเพื่อฝาก";
    panel.append(caption);
    slotsOf(from).forEach((u, i) => {
      const item = itemInfo(u.id);
      choice(item.icon + " " + item.name + " · " + u.g + " × " + u.n, () => {
        const moved = moveUnit(from, to, i);
        if (moved) save();
        basketMenu(
          moved
            ? "ย้าย " + item.name + " × " + moved
            : to === "bag"
              ? "กระเป๋าเต็ม"
              : "ตะกร้าเต็ม",
        );
      });
    });
    if (from === "basket")
      for (let j = usedSlots(from); j < 6; j++)
        choice("ช่อง " + (j + 1) + " ว่าง", () => {}).disabled = true;
  }
  if (!panel.open) panel.showModal();
}
let bikePick = null;
function basketTarget(e) {
  if (!bikePick) return false;
  const r = c.getBoundingClientRect();
  return (
    Math.hypot(
      ((e.clientX - r.left) * c.width) / r.width - bikePick.e,
      ((e.clientY - r.top) * c.height) / r.height - bikePick.f,
    ) <
    Math.abs(c.width / W) * 14
  );
}
function drawRide() {
  const outfit = s.outfit && !s.shirtOff;
  bikePick = null;
  if (!studioArt.ready() || (outfit && !gardenerReady())) return fallbackRide();
  const now = performance.now(),
    moving = now < walking;
  if (moving)
    phase =
      (phase + Math.max(0, Math.min(60, now - rideTime)) * 0.01) %
      (2 * Math.PI);
  rideTime = now;
  const pi = Math.PI,
    theta = phase,
    { sin, cos } = Math;
  const side = sin((dir * pi) / 4),
    depth = cos((dir * pi) / 4),
    ink = "#342129",
    jade = "#148778";
  const bob = moving ? 2 * cos(theta * 2) : 0;
  // Longitudinal distance, height and lateral offset projected separately.
  const point = (x, y, z = 0) => [
    x * side - z * depth,
    y + 0.43 * (depth * x + side * z),
  ];
  function line(x, y, u, v, color, w) {
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.lineWidth = w;
    g.strokeStyle = color;
    g.stroke();
  }
  function bar(a, b, col, w) {
    line(...point(...a), ...point(...b), col, w);
  }
  function tube(x, y, u, v) {
    const a = [x, y],
      b = [u, v];
    bar(a, b, ink, 9);
    bar(a, b, jade, 6);
    bar([x, y - 2], [u, v - 2], "#8cd5a7", 1.5);
  }
  g.save();
  g.scale(facing * 0.255, 0.255);
  g.translate(0, -43);
  for (const x of [-77, 77]) oval(...point(x, 44), 40, 10, "#39241350");
  function wheel(x) {
    g.save();
    g.translate(...point(x, 0));
    g.transform(Math.max(0.23, side), depth * 0.43, 0, 1, 0, 0);
    for (const [r, w, col] of [
      [42, 10, ink],
      [42, 5, "#655243"],
      [38, 2, "#ffdb91"],
      [49, 7, ink],
      [49, 4, jade],
    ]) {
      g.beginPath();
      g.arc(0, 0, r, r === 49 ? pi * 1.05 : 0, r === 49 ? pi * 1.91 : 2 * pi);
      g.lineWidth = w;
      g.strokeStyle = col;
      g.stroke();
    }
    g.rotate(theta * 2);
    for (let n = 0; n < 16; n++)
      line(
        0,
        0,
        37 * cos((n * pi) / 8),
        37 * sin((n * pi) / 8),
        "#9b8864",
        1.5,
      );
    oval(0, -35, 4, 2, "#fff7cb");
    g.restore();
    oval(...point(x, 0), 5, 5, "#bf9949");
  }
  function leg(sign) {
    const z = sign * 19,
      x = sign * 20 * cos(theta),
      y = -14 + sign * 20 * sin(theta),
      hx = -30,
      hy = -69 + bob;
    const dx = x - hx,
      dy = y - 11 - hy,
      d = Math.hypot(dx, dy),
      m = Math.sqrt(Math.max(0, 44 ** 2 - (d * d) / 4));
    const knee = [
      (hx + x) / 2 + (m * dy) / d,
      (hy + y - 11) / 2 - (m * dx) / d,
      z,
    ];
    bar([0, -14], [x, y, z], "#554334", 6);
    bar([x - 10, y, z - 5], [x + 12, y, z + 5], ink, 6);
    for (const [a, b, w] of [
      [[hx, hy, z * 0.7], knee, 29],
      [knee, [x, y - 13, z], 24],
    ]) {
      bar(a, b, ink, w);
      bar(a, b, wearTone("pants", outfit ? "#65602f" : "#68432d", outfit), w - 4);
    }
    bar([x - 7, y - 10, z - 4], [x + 13, y - 9, z + 4], "#502614", 16);
    bar([x - 7, y - 5, z - 6], [x + 16, y - 5, z + 6], ink, 5);
    bar([x - 4, y - 13, z - 4], [x + 10, y - 12, z + 4], "#be8348", 4);
  }
  function front() {
    wheel(77);
    tube(77, 0, 49, -87);
    bar([77, 0], [107, -54], "#473523", 3);
    bar([61, -54], [113, -54], ink, 5);
    bar([49, -87, -38], [49, -87, 38], ink, 6);
    for (const z of [-36, 36]) bar([49, -87, z], [32, -87, z], "#5c341f", 7);
    oval(...point(45, -93, 24), 6, 5, "#e8b044");
    g.save();
    g.translate(...point(89, 0));
    g.scale(1 + 0.25 * Math.abs(depth), 1);
    g.translate(-89, 0);
    paintBasket(line);
    g.restore();
  }
  function rear() {
    wheel(-77);
    for (const x of [-114, -54]) bar([-77, 0], [x, -54], "#4c4838", 2.4);
    tube(-117, -54, -32, -54);
    tube(-77, 0, -31, -64);
    tube(-77, 0, 0, -14);
  }
  function hand(sign) {
    const z = sign * 26;
    shapedArm(
      g,
      ...point(-22, -111 + bob, z * 0.8),
      ...point(-1, -81 + bob, z * 1.45),
      ...point(32, -87, z * 1.38),
      outfit,
      true,
    );
  }
  if (dir < 3) rear();
  else front();
  leg(-1);
  tube(-31, -64, 0, -14);
  tube(0, -14, 54, -65);
  tube(-29, -54, 52, -55);
  bar([-50, -65], [-15, -65], ink, 12);
  if (dir >= 2) hand(-1);
  leg(1);
  if (dir === 1 || dir === 2) front();
  if (dir === 0) leg(-1);
  g.save();
  g.translate(...point(-19, -101 + bob));
  g.rotate(0.12 * side);
  if (outfit) {
    if (dir === 1 || dir === 2) gardenPack(g, -41, -37);
    g.save();
    g.translate(0, -198);
    gardenShirt(g, dir);
    g.restore();
  } else {
    g.fillStyle = s.shirtOff ? "#f1d5af" : wearTone("shirt", "#373066", 0);
    g.beginPath();
    g.roundRect(-31, -39, 60, 76, 13);
    g.fill();
    if (dir < 3)
      for (const a of [-20, -10, 0]) line(-8, a, 12, a, "#ffcb69", 3);
    line(-29, 22, 24, 22, "#a6302c", 13);
    for (let a = -26; a < 25; a += 10) line(a, 17, a, 27, "#f2b099", 2);
  }
  g.save();
  g.translate(0, -198);
  studioArt.rideHead(g, dir, outfit);
  g.restore();
  g.restore();
  if (dir === 0) front();
  if (dir < 2) hand(-1);
  hand(1);
  if (dir >= 3) rear();
  if (outfit && dir >= 3) gardenPack(g, -19 * side, -134);
  g.restore();
}
function paintBasket(line) {
  const pi = Math.PI,
    { cos, sin } = Math;
  const basket = new Path2D(
    "M58 -94 Q84 -89 120 -94 L113 -61 Q112 -55 104 -55 H76 Q67 -55 66 -61Z",
  );
  g.save();
  g.fillStyle = "#a25922";
  g.fill(basket);
  g.strokeStyle = "#502b17";
  g.lineWidth = 3;
  g.stroke(basket);
  g.clip(basket);
  for (let j = 0; j < 10; j++) {
    let y = -92 + 4 * j;
    for (let k = -1; k < 10; k++) {
      let x = 56 + k * 9 + (j % 2) * 4.5;
      line(x, y, x + 7.6, y, "#e89e47", 3.3);
      line(x + 1, y - 1, x + 6, y - 1, "#ffda85", 1);
    }
  }
  let shade = g.createLinearGradient(59, 0, 118, 0);
  ["#783205a8", "#ffd57932", "#fcd17113", "#6a260695"].forEach((v, j) =>
    shade.addColorStop(j / 3, v),
  );
  g.fillStyle = shade;
  g.fillRect(56, -96, 68, 44);
  g.restore();
  for (let x of [68, 109]) {
    line(x, -92, x + (x < 80 ? 5 : -3), -58, "#71391a", 4);
    line(x, -92, x + (x < 80 ? 5 : -3), -58, "#d4893b", 2);
  }
  oval(89, -94, 33, 6, "#512b17");
  oval(89, -94, 31.5, 4.7, "#ffc365");
  oval(89, -94, 28, 3.5, "#75401c");
  for (let k = 0; k < 13; k++) {
    let a = (pi * k) / 12;
    line(
      89 + 31 * cos(a),
      -94 + 4 * sin(a),
      88 + 31 * cos(a),
      -92 + 4 * sin(a),
      "#b56928",
      1.3,
    );
  }
  oval(89, -73, 6, 5, "#763b17");
  oval(89, -73, 4.8, 4, "#ffcf74");
  oval(89, -73, 3, 2.5, "#ae5124");
  g.save();
  g.translate(89, -77);
  bikePick = g.getTransform();
  g.restore();
  const p = heldPet();
  if (canRidePet(p)) {
    g.save();
    g.translate(89, -80);
    g.beginPath();
    g.rect(-51, -110, 102, 96);
    g.clip();
    animalSprite(p, kindOf(p), 108, 0, true);
    g.restore();
  }
}

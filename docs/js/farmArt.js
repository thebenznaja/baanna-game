// All crops use source art coordinates; WebP files are downsampled for mobile.
const farmArt = {};
for (const id of [
  "computer",
  "dining",
  "gardener",
  "gardener-back",
  "bamboo",
  "branches",
  "banana_young",
  "trough",
]) {
  const image = new Image();
  image.onload = () => (farmArt[id] = image);
  image.src = "assets/" + id + ".webp";
}
function gardenerReady() {
  return farmArt.gardener && farmArt["gardener-back"];
}
function gardenHead(ctx, d, blink) {
  const rear = d > 2;
  const [x, y, w, h] = [
    [152, 8, 331, 282],
    [750, 8, 349, 282],
    [134, 637, 345, 281],
    [1118, 10, 414, 382],
    [250, 8, 420, 376],
  ][d];
  const name = rear ? "gardener-back" : "gardener", img = dyedArt(name, farmArt[name]);
  const scale = img.width / (rear ? 1774 : 1254);
  ctx.drawImage(
    img,
    x * scale,
    (y + (d === 1 && blink ? 627 : 0)) * scale,
    w * scale,
    h * scale,
    -94,
    12,
    180,
    157,
  );
}
function gardenShirt(ctx, d) {
  ctx.fillStyle = wearTone("shirt", "#aa441b", 1);
  ctx.beginPath();
  ctx.roundRect(-33, 158, 66, 68, 12);
  ctx.fill();
  if (d < 3) {
    for (const y of [178, 191, 204]) {
      ctx.fillStyle = "#ffc16b";
      ctx.fillRect(d * 8 - 11, y, 22, 4);
    }
  }
  ctx.fillStyle = wearTone("cloth", "#365435", 1);
  ctx.fillRect(-32, 206, 64, 12);
  ctx.fillStyle = "#efda97";
  for (let x = -29; x < 32; x += 10) ctx.fillRect(x, 206, 4, 12);
}
function gardenPack(ctx, x, y) {
  const img = farmArt["gardener-back"],
    k = img.width / 1774;
  ctx.drawImage(img, 394 * k, 385 * k, 132 * k, 197 * k, x - 25, y, 50, 73);
}
function drawGatherable(x, y, type, level, done) {
  const bamboo = type === 5,
    img = farmArt[bamboo ? "bamboo" : "branches"];
  if (!img) return false;
  const h = bamboo ? [0, 29, 42, 55][level] - done * 5 : 21;
  const w = bamboo ? h * 0.98 : 32;
  if (nodeTools(type).includes(tool))
    toolHits.push({
      tool,
      x,
      y,
      u: W / 2 + (x - y - camX + camY) * 24,
      v: H / 2 + (x + y - camX - camY) * 12,
      r: w * 0.45,
      h,
    });
  g.save();
  shade(w * 0.32);
  if (bamboo) g.transform(1, 0, -fieldBreeze(x, y) * 0.04, 1, 0, 0);
  else if (hash(x, y) > 0) g.scale(-1, 1);
  if (!(bamboo && level === 1 && drawCell(g, "saplings", 1, -12, 3 - 24, 24, 24)))
    g.drawImage(img, -w / 2, (bamboo ? 3 : 9) - h, w, h);
  if (done)
    for (let i = 0; i < level; i++)
      oval(
        (i - level / 2 + 0.5) * 7,
        -h - 3,
        2.6,
        2.6,
        i < done ? "#754328" : "#ffe184",
      );
  g.restore();
  return true;
}

// A 240-unit strip follows the far bank from right to left. Cache the
// banks separately so foliage and rock detail are not repainted every frame.
let riverCache;
function riverSection(g, q, t, moving) {
  const { sin, cos, PI } = Math;
  let seed = 449,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const line = (x, y, u, v, w, col) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  };
  const dot = (x, y, r, h, col) => {
    g.beginPath();
    g.ellipse(x, y, r, h, 0, 0, PI * 2);
    g.fillStyle = col;
    g.fill();
  };
  g.save();
  g.lineCap = "round";
  g.translate(0, 140);
  const edge = (x, s) =>
    s *
    ([10.4, 15.1, 12.7][q] +
      1.6 * sin(x * 0.13 + s) +
      0.8 * sin(x * 0.35 + s) +
      1.4 * cos(x * 0.055 - s));
  const Y = (x, k) => k - 0.5 * x;
  function bank(s, d, col) {
    g.beginPath();
    g.moveTo(-10, Y(-10, (r + 7.5) * s));
    for (let x = -10; x < 294; x += 1) g.lineTo(x, Y(x, edge(x, s) + d * s));
    g.lineTo(294, Y(294, (r + 7.5) * s));
    g.closePath();
    g.fillStyle = col;
    g.fill();
  }
  g.save();
  g.transform(1, -0.5, 0, 1, 0, 0);
  const r = [10.4, 15.1, 12.7][q];
  let gradient = g.createLinearGradient(0, -r, 0, r);
  [
    [
      "#255944",
      "#52976c",
      "#6ac696",
      "#30c6a0",
      "#1fb9aa",
      "#21bdb1",
      "#4dd7ba",
      "#90e2be",
      "#c1e5a5",
      "#f5d996",
    ],
    [
      "#174a39",
      "#118579",
      "#16b7aa",
      "#0a9caf",
      "#057eab",
      "#088bb6",
      "#12b6c7",
      "#3cd7cd",
      "#88e7c4",
      "#b1e7a3",
    ],
    [
      "#2d5665",
      "#5c9ab6",
      "#68bfd9",
      "#409dd2",
      "#317ec1",
      "#398fcc",
      "#5eb6dc",
      "#84d7ee",
      "#bae6ee",
      "#daeeeb",
    ],
  ][q].forEach((c, i) => gradient.addColorStop(i / 9, c));
  if (!moving) {
    g.fillStyle = gradient;
    g.fillRect(-10, -r - 2, 310, 2 * r + 4);
    for (let i = 0; i < 210; i++) {
      let x = rand() * 300,
        y = rand() * 26 - 13;
      dot(
        x,
        y,
        rand() * 7 + 0.5,
        rand() * 1.2,
        i % 2 ? "#005b9120" : "#bcffdf26",
      );
    }
  } else {
    for (let i = 0; i < 84; i++) {
      let v = (rand() * 2 - 1) * (r - 2),
        x =
          ((rand() * 320 -
            (t % 32) * (Math.abs(v) > 6 ? 1 : 2) * [10, 20, 10][q] +
            1600) %
            320) -
          20;
      v += sin(x * 0.37 + t * PI * 0.5 + i) * 0.66;
      let a = 0.45 + 0.32 * sin(t * PI * 0.5 + i),
        w = rand() * 9 + 1;
      g.strokeStyle = "rgba(204,255,248," + a + ")";
      g.lineWidth = 0.25 + rand() * 0.47;
      g.beginPath();
      g.moveTo(x, v);
      g.quadraticCurveTo(x + w * 0.5, v + sin(i) * 2, x + w, v);
      g.stroke();
      if (i % 3 == 0) dot(x - 2, v, 0.75, 0.49, "#ebffff");
    }
  }
  g.restore();
  if (!moving)
    for (let s of [-1, 1]) {
      bank(s, -2.1, s < 0 ? "#114e43aa" : "#fff4a477");
      bank(s, -1.4, "#57371e");
      bank(s, -0.4, "#91512a");
      bank(s, 1, "#ba7437");
      bank(s, 2.4, "#e8a952");
      for (let i = 0; i < 500; i++) {
        let x = rand() * 302 - 10,
          y = Y(x, edge(x, s) + s * (rand() * 5 - 0.5));
        dot(
          x,
          y,
          rand() * 2,
          0.4 + rand(),
          ["#69301788", "#e2a55d99", "#53331799"][i % 3],
        );
      }
      bank(s, 4.1, "#534722");
      bank(s, 5.3, "#718421");
      bank(s, 6.4, "#94ad25");
      for (let i = 0; i < 490; i++) {
        let x = rand() * 302 - 10,
          y = Y(x, edge(x, s) + s * (4 + rand() * 5));
        dot(
          x,
          y,
          rand() * 2 + 0.4,
          rand() * 1.3 + 0.3,
          ["#647e13", "#809813", "#b4ca30", "#cddc44", "#577c18"][i % 5],
        );
      }
      for (let i = 0; i < 36; i++) {
        let x = rand() * 300 - 10,
          y = Y(x, edge(x, s) + s * (5 + rand() * 3)),
          z = rand() * 5 + 1;
        for (let k = -3; k <= 3; k++) {
          let h = z * rand() + 1;
          line(x, y, x + k * h * 0.25, y - h, 1.1, "#395d15");
          line(
            x + 0.2,
            y - 0.5,
            x + k * h * 0.25,
            y - h - 0.6,
            0.55,
            k > 0 ? "#a4be26" : "#e0df4d",
          );
        }
        if (i % 5 === 0) {
          dot(x, y - z, 1.1, 1, "#fff6ce");
          dot(x, y - z, 0.52, 0.5, "#ffb329");
        }
      }
      for (const x of s < 0
        ? [15, 65, 71, 117, 193, 245, 250]
        : [41, 89, 94, 167, 214, 273]) {
        let y = Y(x, edge(x, s) - s * 2.2),
          r = rand() * 3.5 + 1.6;
        dot(x, y + 1, r * 1.3, r * 0.72, "#075558aa");
        dot(x, y, r, r * 0.78, "#504331");
        dot(x, y - 0.65, r * 0.95, r * 0.64, "#92866a");
        dot(x - 0.65, y - r * 0.44, r * 0.68, r * 0.33, "#d2c9a4");
        g.beginPath();
        g.ellipse(x, y, r + 1, r * 0.9, -0.34, -0.9, 1.95);
        g.lineWidth = 0.68;
        g.strokeStyle = "#e6ffef";
        g.stroke();
      }
    }
  if (moving)
    for (let i = 0; i < 14; i++) {
      let x = rand() * 280,
        y = Y(x, rand() * 14 - 7),
        r = Math.max(0, sin(PI * t + i * 4)) ** 6 * 2;
      if (r > 0.12) {
        line(x - r, y, x + r, y, 0.55, "white");
        line(x, y - r, x, y + r, 0.55, "white");
      }
    }
  g.restore();
}
function drawRiver() {
  const q = season(),
    t = stillCrops?.matches ? 0 : last / 1000;
  if (riverCache?.q !== q) {
    const canvas = layer(840, 540),
      ctx = canvas.getContext("2d");
    ctx.scale(3, 3);
    riverSection(ctx, q, 0, false);
    riverCache = { q, canvas };
  }
  const x = W / 2 + (2 - camX + camY) * 24,
    y = H / 2 + (2 - camX - camY) * 12;
  for (let i = Math.floor(-x / 240); x + 240 * i < W; i++) {
    const u = x + 240 * i,
      v = y - 120 * i;
    if (v < -35 || v > H + 155) continue;
    g.save();
    g.translate(u - 20, v - 130);
    g.beginPath();
    g.rect(20, 0, 240.2, 180);
    g.clip();
    g.drawImage(riverCache.canvas, 0, 0, 280, 180);
    riverSection(g, q, t - (240 * i) / (q === 1 ? 20 : 10), true);
    g.restore();
  }
}

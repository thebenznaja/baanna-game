// How easily the farmer walks: in every scene and room, hold each arrow from many spots and count dead stops;
// tap many spots and count refusals; list walkable pockets nothing leads to.
// Usage (game served): BAANNA_URL=http://127.0.0.1:8010/ node tools/bot/walks.js
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(), c = await b.newContext(); await c.addInitScript(() => { sessionStorage.baanNaInGame = 1; });
  const p = await c.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1500);
  const rows = await p.evaluate(() => {
    draw = () => {}; s.events = []; s.t = 200; panel.close(); tone = () => {}; const said = []; say = (t) => said.push(t);
    const arrows = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]], out = [];
    const press = (d) => (typeof heldStep === "function" ? heldStep(...d) : walk(s.x + d[0], s.y + d[1]));
    const measure = (name, tiles) => {
      const start = [s.x, s.y], seen = new Set(), q = [start]; seen.add(K(...start));
      for (const [x, y] of q) for (const [a, b] of dirs) { const k = K(x + a, y + b); if (!seen.has(k) && walkable(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } }
      let stops = 0, runs = 0, beside = 0;
      for (let n = 0; n < q.length; n += Math.max(1, Math.floor(q.length / 150))) for (const d of arrows) {
        [s.x, s.y] = q[n]; runs++;
        for (let i = 0; i < 12; i++) if (!press(d)) { // stopped: is there still open ground a little ahead?
          const ahead = [2, 3, 4].some((m) => walkable(s.x + d[0] * m, s.y + d[1] * m) && seen.has(K(s.x + d[0] * m, s.y + d[1] * m)));
          stops++; if (ahead) beside++; break;
        }
      }
      [s.x, s.y] = start; const cut = tiles.filter(([x, y]) => walkable(x, y) && !seen.has(K(x, y)));
      out.push({ place: name, open: q.length, cutOff: cut.length, "stopped %": Math.round(stops / runs * 100), "stopped, way ahead %": Math.round(beside / runs * 100) }); return seen;
    };
    enterVillage("bakery");
    for (const z of zoneIds) {
      const mid = townZones[z], ex = mid.exits[0], [u, v] = exitUnit(z, ex, 90); townPut(...townFree(u, v)); const tiles = [];
      const [cx, cy] = townTile(...zoneUnit(z, mid.w / 2, mid.h / 2)); for (let a = -70; a <= 70; a++) for (let b = -70; b <= 70; b++) { const [zz] = zoneSpot(...townUnit(cx + a, cy + b)); if (zz === z) tiles.push([cx + a, cy + b]); }
      const seen = measure(z, tiles); let no = 0, taps = 0; const from = [s.x, s.y];
      for (let x = 40; x < mid.w; x += 60) for (let y = 60; y < mid.h; y += 50) { [s.x, s.y] = from; said.length = 0; const spot = (typeof townReach === "function" ? townReach : townNear)(...zoneUnit(z, x, y)); if (!spot) { continue; } taps++; travel(...spot); if (said.some((t) => t.includes("ไม่ได้"))) no++; }
      out.at(-1)["taps refused"] = no + "/" + taps; queue = [];
    }
    return out;
  });
  console.table(rows); await b.close();
})();

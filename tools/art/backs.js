// Pictures behind the talk in the far scenes, taken from the scenes themselves with nobody in them.
// Usage (game served at http://127.0.0.1:8000/): node tools/art/backs.js [folder for the png files]; then save them as
// docs/assets/back_<scene>.webp, 1400 wide. Stand-ins until the designer paints them.
const { chromium } = require("playwright"), fs = require("fs"), out = process.argv[2] || ".";
const from = { tea: [620, 500], star: [640, 470], mangrove: [560, 520] };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 2 });
  await p.addInitScript(() => { sessionStorage.baanNaInGame = 1; localStorage.baanNaRide = "0"; });
  await p.goto(process.env.BAANNA_URL || "http://127.0.0.1:8000/"); await p.waitForTimeout(1500);
  for (const [zone, at] of Object.entries(from)) {
    await p.evaluate(([zone, at]) => {
      if (panel.open) panel.close(); if (town) leaveVillage(true);
      do s.day++; while (rain() || festivalOn()); s.t = 240; s.life.day = s.day; s.life.list = [];
      s.kin.trees = [1, 1, 1, 1]; enterVillage(zone);
      farmer = () => {}; moveFolk = () => {}; for (const who in folk) delete folk[who]; townText = () => {}; drawZoneExits = () => {}; townPut(...townNear(...zoneUnit(zone, ...at)));
    }, [zone, at]);
    await p.waitForTimeout(1200);
    fs.writeFileSync(out + "/back_" + zone + ".png", Buffer.from((await p.evaluate(() => { draw(); return c.toDataURL("image/png"); })).split(",")[1], "base64"));
  }
  await b.close();
})();

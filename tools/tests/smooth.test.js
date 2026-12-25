// The ground layer shows the same picture as painting afresh, slow devices get fewer pixels, old scenes are let go.
module.exports = async (t) => {
  const page = await t.open();
  const r = await page.evaluate(async () => {
    const o = {}; s.events = []; s.t = 200; panel.close(); keys = {};
    const until = async (f) => { for (let i = 0; i < 80 && !f(); i++) await new Promise((ok) => setTimeout(ok, 50)); };
    // Mean difference per colour of the bare ground, drawn from the layer and afresh, before and after small moves.
    const differs = (paint) => {
      const shot = () => { place(0, 0); paint(); return g.getImageData(0, 0, c.width, c.height).data; };
      const a = shot(), lay = layGround; layGround = () => false; const b = shot(); layGround = lay;
      let n = 0; for (let i = 0; i < a.length; i += 16) n += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]); return n / (a.length / 8);
    };
    await until(() => fieldAtlas.naturalWidth && meadow.naturalWidth); o.farm = [];
    for (const [x, y] of [[8, 8], [9, 7.5], [10.25, 8], [16, 3]]) { camX = x; camY = y; o.farm.push(+differs(() => seasonGround()).toFixed(2)); }
    enterVillage("bakery"); o.town = [];
    for (const z of ["street", "beach", "mangrove"]) { await until(() => townSheet("zone_" + z).naturalWidth); for (const [x, y] of [[-100, -60], [-130, -90], [20, 0], [-400, -200]]) o.town.push(+differs(() => drawZoneGround(z, x, y, 0)).toFixed(2)); }
    let paints = 0; const el = groundLayer.el; for (let i = 0; i < 30; i++) layGround("probe", i * 4, 0, () => paints++); o.paints = paints; o.same = groundLayer.el === el;
    for (const z of zoneIds) { townSheet("zone_" + z); dropZonePictures(z); } o.kept = Object.keys(townSheets).filter((n) => n.startsWith("zone_")).length;
    const was = sharpness; sharpness = 1; resize(); o.wide = c.width === innerWidth; sharpness = was; resize(); return o;
  });
  t.check("the farm's ground layer matches fresh painting", r.farm.every((n) => n < 6), r.farm);
  t.check("so does every scene's", r.town.every((n) => n < 9), r.town);
  t.check("walking a little repaints nothing", r.paints === 1 && r.same, r);
  t.check("only two scenes' ground stays in memory", r.kept === 2, r.kept);
  t.check("a slow device draws fewer pixels", r.wide, r);
};

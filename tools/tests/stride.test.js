// Easy walking: held arrows go around things, taps on unreachable ground go to the nearest spot, doors stay deliberate.
module.exports = async (t) => {
  const page = await t.open();
  const r = await page.evaluate(() => {
    const o = { through: [], loops: [] }; s.events = []; s.t = 200; s.energy = 100; panel.close(); keys = {}; const drawWas = draw; draw = () => {}; say = () => {};
    const arrows = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]];
    // Hold each arrow from many spots: how often it stops with open ground just ahead; every step lands on open ground and gains.
    const hold = (name) => {
      const start = [s.x, s.y], q = [start], seen = new Set([K(...start)]);
      for (const [x, y] of q) for (const [a, b] of dirs) { const k = K(x + a, y + b); if (!seen.has(k) && walkable(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } }
      let runs = 0, bad = 0, clock = 0;
      for (let n = 0; n < q.length; n += Math.max(1, Math.floor(q.length / 60))) for (const [a, b] of arrows) {
        [s.x, s.y] = q[n]; strideWay = ""; runs++; const been = new Map();
        for (let i = 0; i < 40; i++) {
          if (!heldStep(a, b, clock += 300)) { if ([2, 3].some((m) => seen.has(K(s.x + a * m, s.y + b * m)))) bad++; break; }
          if (!walkable(s.x, s.y)) o.through.push(name);
          const k = K(s.x, s.y); been.set(k, (been.get(k) || 0) + 1); if (been.get(k) > 1) { o.loops.push(name + k); break; }
        }
      }
      [s.x, s.y] = start; return bad / runs;
    };
    // The farm: a short push only turns to face a tree; a longer one goes around.
    let spot = null; for (let x = 2; x < 60 && !spot; x++) for (let y = 2; y < 60 && !spot; y++) if (walkable(x, y) && !walkable(x + 1, y) && resourceAt(x + 1, y) >= 0 && walkable(x, y + 1) && walkable(x + 1, y + 1) && walkable(x + 2, y + 1) && walkable(x + 2, y)) spot = [x, y];
    [s.x, s.y] = spot || [0, 0]; strideWay = ""; o.farmSpot = !!spot; o.face = !heldStep(1, 0, 1000) && !heldStep(1, 0, 1100) && s.x === spot?.[0] && s.y === spot?.[1];
    o.round = heldStep(1, 0, 1400); for (let i = 0; i < 4; i++) heldStep(1, 0, 1500 + i); o.passed = s.x > (spot?.[0] ?? 0) + 1;
    enterVillage("bakery"); o.zones = {};
    for (const z of zoneIds) { townPut(...townFree(...exitUnit(z, townZones[z].exits[0], 90))); o.zones[z] = hold(z); }
    // A sidestep never slips through a door.
    o.doors = 0; for (const key of townDoors.keys()) { const [x, y] = key.split(",").map(Number); for (const [a, b] of arrows) if (walkable(x - a, y - b)) for (const [c, d] of arrows) { if (c === a && d === b) continue; [s.x, s.y] = [x - a, y - b]; const path = wayAround(c, d); if (path?.some((p) => p.join() === key)) o.doors++; } }
    // Taps on the far bank, on roofs and in the sea.
    townPut(...townFree(...exitUnit("hill", townZones.hill.exits[0], 90))); o.taps = 0;
    for (const z of ["hill"]) for (let x = 40; x < townZones[z].w; x += 90) for (let y = 40; y < townZones[z].h; y += 80) { const to = townReach(...zoneUnit(z, x, y)); travel(...to); if (!queue.length && (to[0] !== s.x || to[1] !== s.y)) o.taps++; } queue = [];
    o.halls = {}; for (const place of Object.keys(townRooms)) { try { enterHall(place); o.halls[place] = hold(place); leaveHall(); } catch (e) { o.halls[place] = String(e); } }
    draw = drawWas; return o;
  });
  const worst = (q) => Object.entries(q).filter(([, n]) => !(n <= 0.06));
  t.check("a held arrow keeps going in every scene", !worst(r.zones).length, worst(r.zones));
  t.check("and inside every building", !worst(r.halls).length && Object.keys(r.halls).length > 15, worst(r.halls));
  t.check("never into walls, never in circles", !r.through.length && !r.loops.length, [r.through.slice(0, 5), r.loops.slice(0, 5)]);
  t.check("no door is entered by a sidestep", r.doors === 0, r.doors);
  t.check("every tap finds somewhere to walk", r.taps === 0, r.taps);
  t.check("on the farm a short push only faces, a long one goes around", r.farmSpot && r.face && r.round && r.passed, r);
  // The real key, held: across the square past everything in the way.
  await page.evaluate(() => { if (hall) leaveHall(); panel.close(); townPut(...townFree(...zoneUnit("square", 200, 520))); keys = {}; });
  const from = await page.evaluate(() => townUnit(s.x, s.y)[0]); await page.keyboard.down("ArrowRight"); await page.waitForFunction((x) => townUnit(s.x, s.y)[0] - x > 300, from, { timeout: 8000 }).catch(() => {}); await page.keyboard.up("ArrowRight"); // by distance: a busy machine draws fewer frames
  const to = await page.evaluate(() => [townUnit(s.x, s.y)[0], zoneSpot(...farmerUnit()).join(), panel.open]); t.check("the real arrow key carries the farmer along", to[0] - from > 300, [from, ...to]);
};

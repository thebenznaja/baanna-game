// Walking through the village: scenes joined at their edges, doors, and villagers crossing scenes.
module.exports = async (t) => {
  const p = await t.open();
  const r = await p.evaluate(async () => {
    const o = { bad: [] }, wait = (ms) => new Promise((f) => setTimeout(f, ms));
    const until = async (fn, ms = 9000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(60)) if (fn()) return true; return false; };
    for (const z of zoneIds) for (const e of townZones[z].exits) if (e[3] !== "farm" && !townZones[e[3]]?.exits.some((b) => b[3] === z)) o.bad.push(z + " " + e[3] + " one way");
    for (const a of zoneIds) for (const b of zoneIds) if (a !== b && !zonePath(a, b).length) o.bad.push(a + " to " + b);
    for (const z of zoneIds) for (const [name] of [...townZones[z].props, ...edgeTrees(z)]) if (!zoneArt[name] && !propAtlas.stage_props[name] && !/^cow|^village$/.test(name)) o.bad.push(z + " picture " + name);
    // Every exit and door can be walked to from the scene's first way in, and every arrival spot is clear of exits.
    for (const z of zoneIds) {
      const q = [townNear(...exitUnit(z, townZones[z].exits[0], 84))], seen = new Set([K(...q[0])]);
      for (let n = 0; n < q.length; n++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = q[n][0] + a, y = q[n][1] + b; if (!seen.has(K(x, y)) && townWalkable(x, y)) { seen.add(K(x, y)); q.push([x, y]); } }
      for (const e of townZones[z].exits) if (!q.some(([x, y]) => { const [, a, b] = zoneSpot(...townUnit(x, y)); return Math.hypot(a - e[1], b - e[2]) < 34; })) o.bad.push(z + " exit " + e[3]);
      for (const key in townRooms) if (townPlaces[key].zone === z && !seen.has(townPlaces[key].door.join())) o.bad.push("door " + key);
    }
    s.energy = 100; s.t = 200; enterVillage("square"); s.t = 200; placeFolk();
    const zone = zoneHere(), e = townZones.square.exits.find((q) => q[3] === "street");
    travel(...townNear(...exitUnit("square", e, 8))); o.crossed = zone === "square" && await until(() => zoneHere() === "street"); await wait(400); o.stays = zoneHere() === "street";
    const [dx, dy] = townPlaces.clinic.door; travel(dx, dy); o.door = await until(() => hall === "clinic"); await wait(300);
    leaveHall(); await wait(400); o.out = !hall && zoneHere() === "street";
    goPlace("park"); o.jump = zoneHere() === "park";
    // Someone walks from the market to the temple through the square.
    const f = folk[folkHere.call(0)[0]] || Object.values(folk)[0], from = townPlaces.market, to = townPlaces.temple;
    f.u = from.x; f.v = from.y; f.path = townRoute([from.x, from.y], [to.x, to.y]); o.steps = f.path.filter((a) => a[2]).length; const been = new Set();
    while (f.path.length) { const q = f.path.shift(); been.add(zoneOf(q[0])); f.u = q[0]; f.v = q[1]; } o.route = [...been].join(); o.arrived = zoneOf(f.u) === "temple";
    goPlace("farm"); await wait(100); o.home = !town;
    enterVillage("farmgate"); travel(...townNear(...exitUnit("gate", townZones.gate.exits[0], 8))); o.walkHome = await until(() => !town || !!panel.open);
    return o;
  });
  t.check("scenes connect both ways and every exit, door and picture is there", !r.bad.length, r.bad);
  t.check("walking off the edge leads into the next scene and stays there", r.crossed && r.stays, r);
  t.check("walking onto a doorstep goes inside, and out again", r.door && r.out, r);
  t.check("the map jumps to another scene", r.jump, r);
  t.check("villagers cross scenes on their way", r.steps === 2 && r.route === "market,square,temple" && r.arrived, r);
  t.check("the way home works from the map and on foot", r.home && r.walkHome, r);
};

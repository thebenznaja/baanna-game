// Behind a talk is the game itself: the place where it happens, with everyone in it, drawn on the game
// canvas by the usual code. Only the camera differs (talkCam, terrain.js): nearer, and the pair stands in
// the space the portraits and the text box leave free.
// When the scene is somewhere else than the player (a heart event, a story), the player and the cast are
// put there for the length of one drawing and back again; nothing of it is ever saved.
const stagePlans = new WeakMap(); // scene -> { at, live, cast }
let stageAim = null; // eased camera: { key, x, y }
const talkView = () => panel.open && panel.querySelector(".talkView");
function stagePlan() {
  const at = scene.at, who = scene.who;
  let p = stagePlans.get(scene);
  if (!p || p.at !== at) {
    const here = town && folkHere().includes(who) && folkGap(who) <= 80;
    const live = room >= 0 ? room === 5 && at === "farm" && spouseHome() === who
      : !town ? at === "farm" && visitorNow() === who && visitNear()
      : typeof pit !== "undefined" && pit ? false
      : hall ? hall === at && folkHere().includes(who)
      : !townRooms[at] && townPlaces[at]?.zone === zoneHere() && (here || !!scene.group);
    stagePlans.set(scene, p = { at, live, cast: [] });
  }
  if (villagers[who] && !p.cast.includes(who)) p.cast.push(who);
  return p;
}
// The free space, in CSS pixels: between the badge and the portraits on a tall screen, between the portraits on a wide one.
function stageFrame(view) {
  const box = view.querySelector(".talkBox").getBoundingClientRect(), badge = view.querySelector(".talkBadge").getBoundingClientRect(), bust = view.querySelector(".talkRight").getBoundingClientRect();
  const tall = innerWidth <= 740, top = tall ? badge.bottom : badge.top, foot = tall ? Math.max(top + 90, bust.top + bust.height * 0.1) : box.top * 0.84;
  const size = Math.max(84, Math.min(tall ? 150 : 215, (foot - top) * (tall ? 0.72 : 0.6)));
  return { foot, size, bottom: tall ? innerHeight - bust.top - bust.height * 0.2 : (innerHeight - box.top) * 0.8 };
}
const talkUnit = (u, v) => { const a = u * townScale / 24, b = v * townScale / 12; return [(a + b) / 2 + townAt, (b - a) / 2 + townAt]; };
// Puts the player and the cast at the place of the scene; returns what puts everything back.
function stageSet(p) {
  const was = { x: s.x, y: s.y, t: s.t, fromX, fromY, camX, camY, walking, dir, facing, town, room, hall, pit, queue, view: hallView, cam: townCam }, held = {};
  const put = (who, f) => { if (!(who in held)) held[who] = folk[who]; folk[who] = { path: [], dir: 0, act: 0, until: 0, ...f }; };
  const stand = (x, y) => { s.x = fromX = camX = x; s.y = fromY = camY = y; };
  walking = 0; queue = []; pit = null; room = -1;
  const from = Object.keys(folk).filter((w) => folk[w].seat);
  if (p.at === "farm") {
    town = false; hall = null;
    const q = visitSpot() || [9, 9];
    stand(...([[1, -1], [1, 0], [0, 1], [0, -1]].map(([a, b]) => [q[0] + a, q[1] + b]).find((e) => walkable(...e)) || q));
    talkCam.guest = p.cast[p.cast.length - 1]; talkCam.spot = q;
  } else if (townRooms[p.at]) {
    town ||= {}; hall = p.at; useSize(hall); townSheet("room_" + hall);
    for (const w of from) if (folk[w].place !== hall) { held[w] = folk[w]; delete folk[w]; }
    const r = townRooms[hall], free = (i, j) => i >= 0 && j >= 0 && i < hallW && j < hallD && !roomTiles[hall].has(i + "," + j);
    const near = (i, j, list) => list.map(([a, b]) => [i + a, j + b]).filter(([a, b]) => free(a, b));
    // The first of the cast on a seat with room beside it, the player to the right.
    const seats = [...r.seats, [hallGate, hallD - 3]].filter(([i, j]) => free(i, j)), beside = [[1, -1], [1, 0], [0, -1], [2, -1], [0, 1]];
    const seat = p.seat ??= seats.find(([i, j]) => near(i, j, beside.slice(0, 1)).length) || seats[0];
    const me = near(...seat, beside)[0] || [hallGate, hallD - 2], rest = near(...seat, [[-1, 1], [-1, 0], [0, 1], [-2, 1], [-1, 2]]);
    p.cast.forEach((w, n) => { const at = n ? rest[n - 1] : seat, [u, v] = at ? townUnit(at[0] + hallAt, at[1] + hallAt) : []; if (at) put(w, { place: hall, seat: at, u, v }); });
    stand(me[0] + hallAt, me[1] + hallAt);
  } else {
    town ||= {}; hall = null;
    const [u, v] = p.spot ??= townPlaces[p.at].slots.find(([a, b]) => townWalkable(...townTile(a + 20, b))) || townPlaces[p.at].slots[0];
    p.cast.forEach((w, n) => put(w, { place: "square", u: u - [0, 21, 41, 62][n % 4], v: v + [0, 3, -3, 2][n % 4] }));
    stand(...talkUnit(u + 21, v));
  }
  if (scene.title) { s.t = townPlaces[p.at].zone === "star" ? 800 : Math.min(s.t, 420); talkCam.dry = true; } // told scenes set their own hour
  const f = folk[scene.who];
  if (f) {
    const [a, b] = farmerUnit();
    f.dir = folkDir(a - f.u, b - f.v);
    if (scene.pose) { f.pose = scene.pose; f.until = Infinity; }
  }
  return () => {
    for (const w in held) if (held[w]) folk[w] = held[w]; else delete folk[w];
    s.x = was.x; s.y = was.y; s.t = was.t; ({ fromX, fromY, camX, camY, walking, dir, facing, town, room, hall, pit, queue } = was);
    hallView = was.view; townCam = was.cam; if (hall) useSize(hall);
  };
}
function drawStage(view) {
  const p = stagePlan(), frame = stageFrame(view), w0 = W, h0 = H, key = p.at + p.live, k = frame.size / 89, first = stageAim?.key !== key;
  if (first) stageAim = { key, foot: frame.foot };
  stageAim.foot += (frame.foot - stageAim.foot) * 0.18;
  W = innerWidth / k; H = innerHeight / k;
  talkCam = { ay: stageAim.foot / innerHeight, k, lift: 0, bottom: frame.bottom, first, aim: stageAim };
  const back = p.live ? null : stageSet(p);
  const side = dir, look = facing, f = folk[scene.who];
  // The player looks at the one who speaks.
  if (room < 0) { dir = 1; facing = f && town && f.u > farmerUnit()[0] ? 1 : -1; }
  if (!town && room < 0) talkCam.guest ||= scene.who;
  try {
    if (!town && room < 0) { const h = H, ay = talkCam.ay; H = 2 * Math.max(ay, 1 - ay) * h; talkCam.lift = Math.max(0, (1 - 2 * ay) * h); }
    stageDraw();
  } finally {
    talkCam = null; W = w0; H = h0; dir = side; facing = look;
    back?.();
  }
}
// Two who talk are drawn side by side, never one over the other.
const talkGap = (me, other) => (Math.abs(me - other) < 46 ? other + (me < other ? -46 : 46) : me);
// Top-left of the picture so that the pair is in its place; eased when the speaker changes.
function talkFrame(x, y) {
  const f = folk[scene?.who], q = talkCam.aim;
  if (f && folkGap(scene.who) < 90) { x = (x + f.u * townScale) / 2; y = Math.max(y, f.v * townScale); }
  if (talkCam.first) { q.x = x; q.y = y; }
  q.x += (x - q.x) * 0.14; q.y += (y - q.y) * 0.14;
  return [q.x - W / 2, q.y - H * talkCam.ay];
}
const stageDraw = draw;
draw = function () {
  const view = !planning && scene && talkView();
  if (view && (townPlaces[scene.at] || scene.at === "farm")) return drawStage(view);
  stageAim = null;
  return stageDraw();
};

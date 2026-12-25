// Easy walking: a held arrow goes around small things instead of stopping dead at them, and a tap on
// ground that cannot be reached walks to the nearest spot that can.
const strideReach = 4, strideWait = 260; // steps looked ahead; ms of pushing before the farmer sidesteps on the farm
let stridePath = [], strideWay = "", strideFrom = 0, strideLast = 0;
const strideShut = (x, y) => !walkable(x, y) || (hall ? hallDoor(...hallTile(x, y)) : town && !pit && townDoors.has(x + "," + y)); // never slips through a door by itself
// Shortest way to the far side of whatever is ahead; null when there is no small way around.
function wayAround(a, b) {
  const want = Math.abs(a) + Math.abs(b), q = [[s.x, s.y, null, 0]], seen = new Set([K(s.x, s.y)]);
  let near = null;
  for (const node of q) {
    const [x, y, , n] = node, gain = (x - s.x) * a + (y - s.y) * b;
    if (gain >= want) { near = node; break; }
    if (gain > 0 && n === 1 && !near) near = node; // at least closer, along a long wall
    if (n >= strideReach) continue;
    // Straight on first, then ever further to the side.
    const turns = [[a, b], ...[[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]].filter(([c, d]) => c * a + d * b >= 0 && (c !== a || d !== b)).sort((p, r) => (r[0] * a + r[1] * b) / Math.hypot(...r) - (p[0] * a + p[1] * b) / Math.hypot(...p))];
    for (const [c, d] of turns) {
      const u = x + c, v = y + d;
      if (seen.has(K(u, v)) || strideShut(u, v) || !openStep(x, y, u, v)) continue;
      seen.add(K(u, v)); q.push([u, v, node, n + 1]);
    }
  }
  if (!near) return null;
  const path = [];
  for (let node = near; node[2]; node = node[2]) path.unshift([node[0], node[1]]);
  return path;
}
// One step for a held arrow, (a, b) being the tile direction.
function heldStep(a, b, now = performance.now()) {
  const way = a + "," + b;
  if (way !== strideWay || now - strideLast > 500) { strideWay = way; stridePath = []; strideFrom = 0; }
  strideLast = now;
  const next = stridePath.shift();
  if (next) { if (walk(...next)) return true; stridePath = []; }
  if (walk(s.x + a, s.y + b)) { strideFrom = 0; return true; }
  // On the farm a push also turns to face a tree or pond, so sidestep only when the push goes on.
  if (!town && !walkable(s.x + a, s.y + b)) { strideFrom ||= now; if (now - strideFrom < strideWait) return false; }
  const path = wayAround(a, b);
  if (!path) return false;
  strideFrom = 0; stridePath = path.slice(1);
  return walk(...path[0]);
}
// The reachable tile closest to a point of the village.
function townReach(u, v) {
  const q = [[s.x, s.y]], seen = new Set([K(s.x, s.y)]); let best = null, far = 1e9;
  for (const [x, y] of q) {
    const [p, r] = townUnit(x, y), d = Math.hypot(p - u, (r - v) * 1.6);
    if (d < far) { far = d; best = [x, y]; }
    for (const [a, b] of dirs) if (!seen.has(K(x + a, y + b)) && walkable(x + a, y + b)) { seen.add(K(x + a, y + b)); q.push([x + a, y + b]); }
  }
  return best;
}

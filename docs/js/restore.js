async function restoreSave(input) {
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const counts = (list, n) =>
      Array.isArray(list) &&
      list.length === n &&
      list.every((x) => Number.isSafeInteger(x) && x >= 0);
    if (
      !data ||
      (data.job && (!Number.isInteger(data.job.i)||data.job.i<0||data.job.i>6||!Number.isSafeInteger(data.job.due))) ||
      ![data.x, data.y, data.day, data.money, data.energy].every(
        Number.isSafeInteger,
      ) ||
      !Number.isFinite(data.t) ||
      !data.land?.[K(F(data.x), F(data.y))] ||
      (data.hits && (typeof data.hits!=="object"||Array.isArray(data.hits)||Object.values(data.hits).some(v=>v!==1&&v!==2))) ||
      !validExpansion(data) ||
      !data.tiles ||
      typeof data.tiles !== "object" ||
      (data.inv ? !validInventory(data.inv) : !counts(data.bag?.goods,5)&&!counts(data.bag?.goods,crops.length)) ||
      (!counts(data.bag?.seeds,5)&&!counts(data.bag?.seeds,crops.length)) ||
      !Array.isArray(data.bag.gear) ||
      !Array.isArray(data.pets) ||
      data.pets.length < 5 || data.pets.length>40 ||
      !data.pets.every((p,k)=>p==null||(typeof p.name==="string"&&(p.restDays===undefined||Number.isSafeInteger(p.restDays)&&p.restDays>=0)&&(!p.sick||[0,1,2].includes(p.sick.k)&&Number.isSafeInteger(p.sick.since)&&Number.isSafeInteger(p.sick.cure))&&(p.vitamin===undefined||Number.isSafeInteger(p.vitamin))&&Number.isInteger(p.days)&&p.days>=0&&Number.isFinite(p.love)&&p.love>=0&&p.love<=100&&(k>=36?k-36:Math.floor(k/5))<limits[petKind(k)][([2,3].includes(data.buildLv?.[petKind(k)])?data.buildLv[petKind(k)]:1)-1])) ||
      (!counts(data.food,4)&&!counts(data.food,5)) ||
      (!data.inv && !counts(data.products, 2)) ||
      !Object.values(data.tiles).every(
        (t) =>
          t.kind !== "pond" ||
          (typeof t.root === "string" &&
            data.tiles[t.root]?.kind === "pond" &&
            [0, 3].includes(data.tiles[t.root].fish) &&
            [0, 1, 2, 3].includes(data.tiles[t.root].growth)),
      ) ||
      !Object.values(data.tiles).every(
        (p) =>
          ["jar","orchard","soil", "plant", "ditch", "pond", "path", "pipe", "sprinkler"].includes(p.kind) &&
          (p.kind !== "sprinkler" || [1, 2].includes(p.lv)) &&
          (p.kind !== "plant" || crops[p.id]),
      ) ||
      (data.materials && !counts(data.materials, 6)) ||
      (data.store && !counts(data.store, 6)) ||
      (data.sites && (!Array.isArray(data.sites) || !data.sites.every(
        (q) => q == null || (Array.isArray(q) && q.length === 2 && q.every(Number.isSafeInteger)),
      ))) ||
      (data.buildLv && !Array.isArray(data.buildLv)) ||
      (data.movedPens && !Array.isArray(data.movedPens)) ||
      (data.nodes && (typeof data.nodes !== "object" || Array.isArray(data.nodes) ||
        !Object.entries(data.nodes).every(([k, n]) => /^-?\d+,-?\d+$/.test(k) && n &&
          [-1, 0, 4, 5, 6].includes(n.t) && Number.isSafeInteger(n.b) &&
          (n.lv === undefined || [1, 2, 3].includes(n.lv)) && (n.r === undefined || Number.isSafeInteger(n.r))))) ||
      (data.carried && (![0, 5, 6].includes(data.carried.t) || !Number.isSafeInteger(data.carried.b))) ||
      (data.fruit && !(Number.isSafeInteger(data.fruit.banana) && data.fruit.banana >= 0)) ||
      (data.skills && (typeof data.skills !== "object" || !Object.entries(data.skills).every(([t, xp]) => skillTools.includes(+t) && Number.isSafeInteger(xp) && xp >= 0))) ||
      (data.forage && (typeof data.forage !== "object" || !Object.values(data.forage).every((t) => [0, 1, 2, 3, 4].includes(t)))) ||
      (data.events && (!Array.isArray(data.events) || !data.events.every((e) => e && Number.isSafeInteger(e.start) && Number.isSafeInteger(e.end) &&
        (typeof e.news === "string" ? !!newsById(e.news) : typeof e.scope === "string" && Number.isFinite(e.mult) && e.mult > 0 && typeof e.label === "string")))) ||
      (data.orders && (typeof data.orders !== "object" || !Array.isArray(data.orders.list) || !data.orders.list.every((o) => o &&
        validItemId(o.id) && grades.includes(o.g) && typeof o.who === "string" && [o.n, o.due, o.pay, o.from].every(Number.isSafeInteger) && o.n > 0))) ||
      (data.rel && (typeof data.rel !== "object" || !Object.values(data.rel).every((v) => Number.isFinite(v) && v >= 0 && v <= 100))) ||
      (data.npc && (typeof data.npc !== "object" || (data.npc.ride && !(Array.isArray(data.npc.ride) && data.npc.ride.length === 2 && data.npc.ride.every(Number.isSafeInteger))) || (data.npc.who && (typeof data.npc.who !== "object" || !Object.entries(data.npc.who).every(([who, k]) => villagers[who] && k &&
        [k.n, k.day, k.gift, k.back, k.sea ?? 0, k.wet ?? 0].every(Number.isSafeInteger) && [k.gifts, k.had, k.ev].every((a) => Array.isArray(a) && a.every(Number.isSafeInteger)) &&
        k.had.every((i) => villagers[who].talks[i]) && k.ev.every((i) => villagers[who].events[i]) && k.likes && Object.keys(k.likes).every(validItemId)))))) ||
      (data.love && (typeof data.love !== "object" || !(data.love.stage === 0 ? data.love.who === "" : [1, 2, 3].includes(data.love.stage) && loveStories[data.love.who]) ||
        ![data.love.since, data.love.dates, data.love.last, data.love.ring, data.love.wed, data.love.mind ?? 0].every(Number.isSafeInteger) || !Array.isArray(data.love.seen) || !data.love.seen.every((v) => typeof v === "string" && villagers[v.split(":")[0]]) ||
        !data.love.family || typeof data.love.family !== "object" || !Object.entries(data.love.family).every(([who, d]) => familyStories[who] && Number.isSafeInteger(d)))) ||
      (data.fest && (typeof data.fest !== "object" || !Object.entries(data.fest).every(([id, u]) => festivals.some((f) => f.id === id) && Array.isArray(u) && u.length === 3 && u.every(Number.isSafeInteger) && u[1] >= 1 && u[1] <= 3))) ||
      (data.story && (typeof data.story !== "object" || !data.story.on || typeof data.story.on !== "object" || !data.story.done || typeof data.story.done !== "object" ||
        !Object.values(data.story.on).every((q) => q && Number.isSafeInteger(q.i) && q.i >= 0 && q.d && typeof q.d === "object") || !Object.values(data.story.done).every((n) => Number.isSafeInteger(n)) ||
        (data.story.tea !== undefined && !Number.isSafeInteger(data.story.tea)) ||
        (data.story.pick && (typeof data.story.pick !== "object" || !Object.values(data.story.pick).every((n) => [0, 1, 2].includes(n)))))) ||
      (data.dex && (typeof data.dex !== "object" || !data.dex.got || typeof data.dex.got !== "object" || !Array.isArray(data.dex.bugs) || data.dex.bugs.length !== 2 || !data.dex.bugs.every(Number.isSafeInteger) ||
        !Object.entries(data.dex.got).every(([id, q]) => validItemId(id) && Array.isArray(q) && q.length === 3 && Number.isSafeInteger(q[0]) && q[0] > 0 && Number.isSafeInteger(q[1]) && Number.isFinite(q[2])))) ||
      (data.homes && (typeof data.homes !== "object" || !Array.isArray(data.homes.read) || !data.homes.read.every((k) => typeof k === "string") || ![data.homes.ate, data.homes.n, data.homes.sharp].every((n) => Number.isSafeInteger(n) && n >= 0) ||
        !Array.isArray(data.homes.luck) || data.homes.luck.length !== 2 || !data.homes.luck.every((n) => Number.isSafeInteger(n) && n >= 0) || data.homes.luck[1] > 3)) ||
      (data.cave && (typeof data.cave !== "object" || ![data.cave.best, data.cave.spring, data.cave.trips].every((n) => Number.isSafeInteger(n) && n >= 0) || data.cave.best > 20 || data.cave.best % 5 || !Array.isArray(data.cave.chests) || !data.cave.chests.every(Number.isSafeInteger))) ||
      (data.sides && (typeof data.sides !== "object" || !Number.isSafeInteger(data.sides.next) || !data.sides.done || typeof data.sides.done !== "object" || (data.sides.on && (typeof data.sides.on !== "object" || typeof data.sides.on.id !== "string")) ||
        !Object.values(data.sides.done).every((q) => Array.isArray(q) && q.length === 3 && [0, 1, 2, 3].includes(q[0]) && Number.isSafeInteger(q[1])))) ||
      (data.post && (typeof data.post !== "object" || !Object.values(data.post).every((q) => Array.isArray(q) && q.length === 3 && Number.isSafeInteger(q[0]) && [0, 1].includes(q[1]) && [-1, 0, 1, 2].includes(q[2])))) ||
      (data.kin && (typeof data.kin !== "object" || !Number.isSafeInteger(data.kin.tea) || data.kin.tea < 0 || data.kin.tea > teaMost || (data.kin.sky !== undefined && !Number.isSafeInteger(data.kin.sky)) ||
        !Array.isArray(data.kin.stars) || new Set(data.kin.stars).size !== data.kin.stars.length || !data.kin.stars.every((i) => skySigns[i]) ||
        !Array.isArray(data.kin.trees) || data.kin.trees.length > treeSpots.length || !data.kin.trees.every(Number.isSafeInteger))) ||
      (data.life && (typeof data.life !== "object" || !Number.isSafeInteger(data.life.day) || !["list", "wet", "deeds"].every((k) => data.life[k] === undefined || Array.isArray(data.life[k])) ||
        !(data.life.list || []).every((q) => Array.isArray(q) && typeof q[0] === "string" && [-1, 0, 1, 2].includes(q[1])) || !(data.life.deeds || []).every((d) => d && typeof d.id === "string" && Number.isSafeInteger(d.day) && Array.isArray(d.told)) ||
        !["last", "met", "heard", "seen"].every((k) => data.life[k] === undefined || (data.life[k] && typeof data.life[k] === "object")) || (data.life.visit && !(Number.isSafeInteger(data.life.visit.day) && (data.life.visit.who === "" || villagers[data.life.visit.who]))))) ||
      (data.spots && (typeof data.spots !== "object" || !Object.values(data.spots).every((u) => Array.isArray(u) && u.length === 2 && u.every(Number.isSafeInteger)))) ||
      (data.quests && (typeof data.quests !== "object" || !Array.isArray(data.quests.list) || ![data.quests.day, data.quests.seq, data.quests.done].every(Number.isSafeInteger) ||
        !data.quests.list.every((q) => q && villagers[q.who] && ["bring", "letter", "visit"].includes(q.k) && [q.id, q.due, q.pay].every(Number.isSafeInteger) &&
          (q.k !== "bring" || (validItemId(q.item) && Number.isSafeInteger(q.n) && q.n > 0)) && (q.k !== "letter" || villagers[q.to])))) ||
      (data.contests && (typeof data.contests !== "object" || typeof data.contests.entries !== "object" || !Array.isArray(data.contests.results) ||
        !Object.values(data.contests.entries).every((e) => Array.isArray(e) && e.length <= 3 && e.every((u) => u && validItemId(u.id) && grades.includes(u.g))))) ||
      (data.big && (typeof data.big !== "object" || !Number.isSafeInteger(data.big.fuel ?? 0) || (data.big.fuel ?? 0) < 0 ||
        !["granary", "kitchen", "tractor", "truck", "etaen", "paddy", "well", "upstairs", "front", "feeder", "drone", "harvester", "homestay", "flowers"].every((id) => !data.big[id] || (Number.isSafeInteger(data.big[id].ready) && Number.isSafeInteger(data.big[id].wear))) ||
        (data.big.sellAt && (typeof data.big.sellAt !== "object" || !Object.entries(data.big.sellAt).every(([i, p]) => crops[+i] && Number.isFinite(p) && p > 0))))) ||
      (data.news && (typeof data.news !== "object" || !Array.isArray(data.news.history) ||
        !data.news.history.every((h) => h && newsById(h.id) && Number.isSafeInteger(h.day)) ||
        (data.news.issue && (!Number.isSafeInteger(data.news.issue.day) || !Array.isArray(data.news.issue.papers) ||
          !data.news.issue.papers.every((id) => newsById(id)) || (data.news.issue.picked && !newsById(data.news.issue.picked)))))) ||
      (data.stations && (typeof data.stations !== "object" || !Object.entries(data.stations).every(([type, st]) =>
        type in stationTypes && st && [1, 2, 3].includes(st.lv) && Array.isArray(st.jobs) &&
        st.jobs.every((j) => j && Number.isSafeInteger(j.done) && grades.includes(j.g) &&
          (j.fert || (j.pack != null ? Number.isInteger(j.pack) && j.pack >= 0 && j.pack < processedGoods.length && Number.isSafeInteger(j.n) : processRecipes[j.r])))))) ||
      (data.manure !== undefined && !(data.manure >= 0 && data.manure <= 60)) ||
      (data.sniff && (typeof data.sniff.k !== "string" || !["f1", "f3", "m3", "m4", "m5", "seed", "coin"].includes(data.sniff.id) || !(data.sniff.n > 0 && data.sniff.n <= 120))) ||
      (data.brand !== undefined && (typeof data.brand !== "string" || data.brand.length > 20)) ||
      (data.loan && !(Number.isFinite(data.loan.principal) && Number.isFinite(data.loan.interest) && Number.isSafeInteger(data.loan.due))) ||
      (data.farmXp && (typeof data.farmXp !== "object" || !Object.values(data.farmXp).every((v) => Number.isFinite(v) && v >= 0))) ||
      (data.priceLog && !Array.isArray(data.priceLog)) ||
      (data.trade && (typeof data.trade !== "object" || !["mech", "cook", "wood", "vet"].every((id) => { const t = data.trade[id]; return !t || [t.xp, t.lesson, t.job, t.n].every((v) => Number.isSafeInteger(v) && v >= 0); }) ||
        (data.trade.furn && !(Array.isArray(data.trade.furn) && data.trade.furn.every((k) => ["shelf", "seat", "bed"].includes(k)))) ||
        !Number.isSafeInteger(data.trade.car ?? 0) || (data.trade.car ?? 0) < 0 || (data.trade.car ?? 0) > 5 ||
        (data.trade.stall && (typeof data.trade.stall !== "object" || !Object.entries(data.trade.stall).every(([id, n]) => /^k[0-5]$/.test(id) && Number.isSafeInteger(n) && n >= 0))))) ||
      (data.cooked !== undefined && !(Number.isSafeInteger(data.cooked) && data.cooked >= 0)) ||
      (data.remind && (!Array.isArray(data.remind) || !data.remind.every(Number.isInteger))) ||
      (data.trades && (!Array.isArray(data.trades) || !data.trades.every((r) => r && typeof r.name === "string" && [r.d, r.n, r.t, r.m].every(Number.isFinite)))) ||
      (data.paddy && (!paddyRice.includes(data.paddy.id) || !Number.isSafeInteger(data.paddy.day) || !Array.isArray(data.paddy.care) || !data.paddy.care.every((i) => [0, 1, 2].includes(i)))) ||
      (data.shelf && (typeof data.shelf !== "object" || !Object.entries(data.shelf).every(([k, n]) => validItemId(k.split("|")[0]) && !!buyerOf(k.split("|")[0]) && grades.includes(k.split("|")[1]) && Number.isSafeInteger(n) && n > 0))) ||
      (data.tut && (typeof data.tut !== "object" || !data.tut.n || typeof data.tut.n !== "object" || !Array.isArray(data.tut.paid) || !data.tut.paid.every((d) => Number.isInteger(d) && d >= 0 && d < 7))) ||
      (data.big?.flowers && !([undefined, 0, 1, 2, 3].includes(data.big.flowers.fresh) && (!data.big.flowers.seen || (Array.isArray(data.big.flowers.seen) && data.big.flowers.seen.every(Number.isSafeInteger))))) ||
      (data.stay && (typeof data.stay !== "object" || ![data.stay.pts, data.stay.n, data.stay.last].every(Number.isSafeInteger) || data.stay.pts < 0 || data.stay.pts > 16 ||
        !Array.isArray(data.stay.log) || !data.stay.log.every((q) => Array.isArray(q) && stayGuests[q[0]] && q.every(Number.isSafeInteger)) ||
        (data.stay.g && !(stayGuests[data.stay.g.w] && [data.stay.g.from, data.stay.g.to].every(Number.isSafeInteger) && Array.isArray(data.stay.g.asks) && data.stay.g.asks.every((a) => Array.isArray(a) && validItemId(a[0]) && Number.isSafeInteger(a[1]) && a[1] > 0 && [0, 1].includes(a[2])))))) ||
      (data.fund && (typeof data.fund !== "object" || !data.fund.done || typeof data.fund.done !== "object" || !Object.entries(data.fund.done).every(([id, d]) => fundGifts.some((q) => q.id === id) && Number.isSafeInteger(d)) ||
        (data.fund.on && !(Array.isArray(data.fund.on) && fundGifts.some((q) => q.id === data.fund.on[0]) && Number.isSafeInteger(data.fund.on[1]))) || !((data.fund.x ?? 0) >= 0 && (data.fund.x ?? 0) < 4))) ||
      (data.note && (typeof data.note !== "object" || !data.note.ok || typeof data.note.ok !== "object" || !Object.values(data.note.ok).every(Number.isSafeInteger) || !Array.isArray(data.note.got) || !data.note.got.every((id) => milestones.some((m) => m[0] === id)) ||
        new Set(data.note.got).size !== data.note.got.length || !Array.isArray(data.note.earn) || !data.note.earn.every((n) => Number.isFinite(n) && n >= 0))) ||
      (data.bigSites && (typeof data.bigSites !== "object" || !Object.entries(data.bigSites).every(([id, q]) => siteSize[id] && Array.isArray(q) && q.length === 2 && q.every(Number.isSafeInteger)))) ||
      (data.book && (typeof data.book !== "object" || !Object.values(data.book).every((r) => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite)))) ||
      (data.full !== undefined && !(Number.isFinite(data.full) && data.full >= 0 && data.full <= 100)) ||
      (data.kits && !(Number.isSafeInteger(data.kits.sprinkler) && data.kits.sprinkler >= 0)) ||
      (data.hitDay && (typeof data.hitDay !== "object" || !Object.values(data.hitDay).every(Number.isSafeInteger)))
    )
      throw Error();
    if (
      !confirm(
        "นำเข้าเซฟวันที่ " +
          data.day +
          " เงิน " +
          data.money +
          " บาท แทนเซฟปัจจุบันหรือไม่?",
      )
    )
      return;
    // Keep the last saved game (not unsaved progress) so the import can be undone.
    localStorage.setItem("baanNaPlayPrev", localStorage.baanNaPlay11 || JSON.stringify(s));
    localStorage.setItem("baanNaPlay11", JSON.stringify(data));
    saveBlocked = true;
    location.reload();
  } catch {
    alert("นำเข้าไม่ได้ โปรดตรวจไฟล์เซฟ และพื้นที่จัดเก็บ");
  }
}
// Importing keeps the replaced save. Swap back to it, keeping the imported one in its place.
function restorePrevious() {
  const prev = localStorage.getItem("baanNaPlayPrev");
  if (!prev) return;
  let data;
  try { data = JSON.parse(prev); } catch { return alert("เซฟก่อนนำเข้าเสียหาย กู้คืนไม่ได้"); }
  if (!confirm("กลับไปใช้เซฟก่อนนำเข้า วันที่ " + data.day + " เงิน " + data.money + " บาท? เซฟปัจจุบันจะเก็บไว้แทน กดซ้ำเพื่อสลับกลับได้")) return;
  localStorage.setItem("baanNaPlayPrev", localStorage.baanNaPlay11 || JSON.stringify(s));
  localStorage.setItem("baanNaPlay11", prev);
  saveBlocked = true;
  location.reload();
}

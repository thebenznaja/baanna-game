// The builder's workshop (design 9.10): every upgrade as a job with a picture, materials, price and time.
// Prices and effects come from builder.js, bigbuys.js, processing.js, irrigation.js, seasons.js and jar.js.
const builderTabs = ["อาคาร", "งานใหญ่", "ของใช้", "แปรรูป", "ที่ดิน"];
const houseNames = ["เรือนไม้หลังเล็ก", "เรือนไทยมีชาน", "เรือนไทยสองชั้น"];
const jobPage = { tab: 0, key: "b5" };
const emojiArt = (icon) => (size) => {
  const el = shopEl("span", "buildArt emoji", icon);
  el.style.cssText = "width:" + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.62) + "px";
  return el;
};
const cellArt = (sheet, cell) => (size) => cellSpan(sheet, cell, size, "sprite buildArt");
// Pens without their own picture use the building drawn on the farm map.
function penArt(i) {
  const own = { 0: 3, 2: 4 }[i];
  if (own !== undefined) return cellArt("builder", own);
  return (size) => {
    const [x, y, w, h] = frames[i], k = size / Math.max(w, h), el = shopEl("span", "buildArt"), pic = shopEl("span", "", i === 6 ? "🐷" : "");
    el.style.cssText = "width:" + size + "px;height:" + size + "px";
    pic.style.cssText = "display:grid;place-items:center;font-size:" + Math.round(size * 0.22) + "px;width:" + w * k + "px;height:" + h * k + "px;background:url(" + art.src + ") " + -x * k + "px " + -y * k + "px/" + art.naturalWidth * k + "px auto no-repeat";
    el.append(pic);
    return el;
  };
}
// A job: key, art(size), name, sub, title, perk, cost {money, mats}, days, run() -> message.
// done: finished text, block: why it cannot start now, compare: [[label, art, name], ...], more: extra buttons.
function buildingJobs() {
  const jobs = [5, 0, 2, 1, 6, 3, 4].map((i) => {
    const lv = s.buildLv[i], rate = buildRates[i][lv - 1], name = positions[i][3], home = i === 5, look = home ? cellArt("builder", Math.min(lv, 2)) : penArt(i);
    const job = { key: "b" + i, art: look, name: home ? "บ้านของเรา" : name, title: "อัปเกรด" + (home ? "บ้าน" : name), sub: "ระดับ " + lv + (rate ? " → " + (lv + 1) + " · " + buildDays(rate[3]) + " วัน" : "") };
    if (home && rate) job.compare = [["ระดับ " + lv, cellArt("builder", lv - 1), houseNames[lv - 1]], ["ระดับ " + (lv + 1), cellArt("builder", lv), houseNames[lv]]];
    else job.compare = [["ระดับ " + (rate ? lv + 1 : lv), look, home ? houseNames[2] : name]];
    if (!rate) return { ...job, done: "ระดับสูงสุดแล้ว", perk: home ? "นอนแล้วฟื้นพลังเต็ม 150 หน่วย" : "จุได้ " + capacity(i) + " ตัว • รางเติมอาหารเองตอนเช้า" };
    const [fee, wood, stone, plainDays] = rate, days = buildDays(plainDays);
    job.perk = home ? "นอนแล้วฟื้นพลังเต็ม " + (lv === 1 ? 120 : 150) + " หน่วย • เพิ่ม" + (lv === 1 ? "มุมน้ำดื่ม" : "โต๊ะช่าง") :
      "จุ " + capacity(i) + " → " + limits[i][lv] + " ตัว • " + (lv === 1 ? "มุมเสบียงและรางใหม่ ให้อาหารเองได้ 7 ♥ ต่อวัน" : "มุมดูแลขนและรางอัตโนมัติ เติมอาหารตอนเช้าจากเสบียง");
    if (s.job?.i === i) return { ...job, sub: "กำลังสร้าง", done: "กำลังสร้าง · อีก " + (s.job.due - s.day) + " วัน" };
    return { ...job, days, cost: thrift({ money: fee, mats: [[0, wood], [2, stone]] }), block: s.job ? "ช่างกำลังต่อเติม" + positions[s.job.i][3] : "", verb: "จ้างช่างภูผา",
      run: (j) => { build(j.cost); s.job = { i, due: s.day + days }; return "เริ่มงานแล้ว • เสร็จเช้าวันที่ " + shortDateText(s.day + days); } };
  });
  const h = s.glass, glass = { key: "glass", art: cellArt("builder", 5), name: "โรงเรือน", title: h.level ? "อัปเกรดโรงเรือน" : "สร้างโรงเรือน", sub: h.level < 3 ? (h.level ? "ระดับ " + h.level + " → " + (h.level + 1) : "สร้างใหม่") + " · เสร็จทันที" : "ระดับ 3" };
  jobs.push(h.level >= 3 ? { ...glass, done: "ระดับสูงสุดแล้ว", perk: nursery[3] + " ช่อง • ปลูกได้ทุกฤดู รดน้ำอัตโนมัติ" } :
    { ...glass, cost: { money: feesGlass[h.level], mats: [] }, verb: "จ้างช่างภูผา", built: true,
      perk: nursery[h.level + 1] + " ช่อง • " + ["ปลูกพืชนอกฤดูได้ ตั้งฤดูเอง", "ปรับอุณหภูมิรายแปลง ปลูกทุกฤดูพร้อมกัน", "รดน้ำอัตโนมัติ"][h.level],
      run: () => { s.money -= feesGlass[h.level]; h.level++; return "โรงเรือนระดับ " + h.level + " พร้อมใช้"; } });
  return jobs;
}
function bigJobs() {
  return bigGoals.map((g) => {
    const b = s.big[g.id], job = { key: "g" + g.id, art: emojiArt(g.icon), name: g.name, title: g.name, perk: g.what, sub: g.days > 1 ? "สร้าง " + buildDays(g.days) + " วัน" : "ส่งพรุ่งนี้" };
    if (!b) return { ...job, cost: thrift(g.cost), days: buildDays(g.days), block: g.need?.() || "", verb: g.days > 1 ? "จ้างช่างภูผา" : "สั่งซื้อ", run: () => buyBig(g.id) };
    if (b.ready > s.day) return { ...job, sub: "กำลังมา", done: "เสร็จวันที่ " + shortDateText(b.ready) };
    return { ...job, sub: "มีแล้ว", done: "มีแล้ว", more: [["🎯 ใช้งานและซ่อมที่เป้าหมายฟาร์ม", () => goalsApp()]] };
  });
}
function gearJobs() {
  const jobs = [10, 11].map((t) => {
    const lv = s.levels[t], need = recipes[t], job = { key: "t" + t, art: cellArt("tools", toolSheetIndex[t]), name: gear[t], title: "อัปเกรด" + gear[t], perk: t === 10 ? "ตัดตอไม้ใหญ่ได้" : "ทุบหินใหญ่ได้", sub: "ระดับ " + lv + (lv === 1 ? " → 2" : "") };
    return lv > 1 ? { ...job, done: "ระดับสูงสุดแล้ว" } : { ...job, cost: { money: 0, mats: need.map((n, i) => [i, n]).filter(([, n]) => n) }, verb: "อัปเกรด", run: (j) => { build(j.cost); s.levels[t] = 2; return gear[t] + " ระดับ 2 แล้ว"; } };
  });
  const bagUp = bagUpgrades[s.bagLevel];
  jobs.push({ key: "bag", art: cellArt("bags", Math.min(s.bagLevel, bagUpgrades.length - 1)), name: bagUp ? bagUp.name : "กระเป๋า", title: bagUp ? bagUp.name : "กระเป๋า", sub: s.inv.bagSize + " ช่อง",
    ...(bagUp ? { perk: "กระเป๋า " + s.inv.bagSize + " → " + (s.inv.bagSize + bagUp.add) + " ช่อง", cost: { money: bagUp.money, mats: [] }, verb: "ซื้อ", run: () => { s.money -= bagUp.money; s.inv.bagSize += bagUp.add; s.bagLevel++; return "กระเป๋า " + s.inv.bagSize + " ช่อง"; } } :
      { perk: "กระเป๋าใหญ่สุดแล้ว " + s.inv.bagSize + " ช่อง", done: "ระดับสูงสุดแล้ว" }) });
  const kit = (key, look, name, perk, cost, have, add, note) => jobs.push({ key, art: look, name, title: name, perk, cost, sub: have === null ? "ในบ้าน" : "มี " + have, verb: "ซื้อ", run: () => { build(cost); add(); return note; } });
  const jarArt = (size) => { const el = shopEl("span", "buildArt"); el.style.cssText = "width:" + size + "px;height:" + size + "px;background:url(assets/rice-jar.webp) center/contain no-repeat"; return el; };
  kit("jar", jarArt, "ตุ่มน้ำในสวน", "ดื่มแล้วได้พลังงาน • วางจากเมนูตุ่ม", { money: jarPrice, mats: [] }, s.kits.jar, () => s.kits.jar++, "ได้ตุ่ม 1 ใบ • วางได้จากเมนูตุ่ม");
  if (!s.homeJar) kit("homejar", jarArt, "ตุ่มน้ำในบ้าน", "วางข้างกระถางในบ้านให้ทันที", { money: jarPrice, mats: [] }, null, () => { s.homeJar = true; }, "วางตุ่มในบ้านแล้ว");
  const sprinklerArt = (cell) => (size) => { const el = shopEl("span", "buildArt"); el.style.cssText = "width:" + size + "px;height:" + size + "px;overflow:hidden"; const pic = cellSpan("sprinkler", cell, size * 2.1); pic.style.margin = "0 " + -size * 0.55 + "px"; el.append(pic); return el; };
  const mats = (c) => ({ money: c.money, mats: [[5, c.bamboo], [2, c.stone]] });
  kit("spr", sprinklerArt(0), "ชุดสปริงเกลอร์", "รดน้ำรอบตัว 3×3 ช่อง • วางติดท่อหรือคลองที่มีน้ำ", mats(sprinklerKit), s.kits.sprinkler, () => s.kits.sprinkler++, "ได้ชุดสปริงเกลอร์ 1 ชุด");
  kit("spr2", sprinklerArt(1), "สปริงเกลอร์ ระดับ 2", "เพิ่มระยะรดน้ำเป็น 5×5 ช่อง • ใช้กับสปริงเกลอร์ที่วางแล้ว", mats(sprinklerUpgrade), s.kits.sprinklerUp, () => s.kits.sprinklerUp++, "ได้ชุดอัปเกรด 1 ชุด");
  saplings.forEach(([name, w, cost, days], sp) => kit("tree" + sp, emojiArt("🌳"), "กล้า" + name, "ใช้ที่ " + w + "×" + w + " ช่อง • โตใน " + days + " วัน • ปลูกจากเมนูสวนไม้", { money: cost, mats: [] }, s.kits.sapling[sp], () => s.kits.sapling[sp]++, "ได้กล้า" + name));
  return jobs;
}
function stationJobs() {
  return Object.entries(stationTypes).map(([type, info]) => {
    const st = s.stations[type], cell = stationSheetIndex[type], job = { key: "s" + type, art: cellArt("stations", cell), name: info.name, title: st ? "อัปเกรด" + info.name : info.name, sub: st ? "ระดับ " + st.lv + (st.lv < 3 ? " → " + (st.lv + 1) : "") : "ยังไม่มี" };
    if (st?.lv >= 3) return { ...job, perk: "ทำพร้อมกันได้ " + stationSlots[3] + " งาน", done: "ระดับสูงสุดแล้ว" };
    const cost = thrift(st ? upgradeCost(type, st.lv) : info.cost), next = (st?.lv || 0) + 1;
    return { ...job, cost, perk: "ทำพร้อมกันได้ " + stationSlots[next] + " งาน" + (st ? " • ของที่ทำได้เกรดดีขึ้น" : " • ใช้ที่เมนู → งานในสวน → แปรรูป"), verb: st ? "อัปเกรด" : "ซื้อ",
      run: () => { build(cost); if (st) st.lv++; else { s.stations[type] = { lv: 1, jobs: [] }; settleSites(); } return info.name + " ระดับ " + next + " พร้อมใช้"; } };
  });
}
function landJobs() {
  const near = new Set(), home = Object.keys(s.land).map((k) => k.split(",").map(Number));
  for (const [x, y] of home) for (const [a, b] of dirs) if (!s.land[K(x + a, y + b)]) near.add(K(x + a, y + b));
  return [...near].slice(0, 12).map((key) => ({ key: "l" + key, art: emojiArt("🟩"), name: "แปลง " + key, title: "ขยายที่ดินแปลง " + key, sub: "16×16 ช่อง · ฟรี", cost: { money: 0, mats: [] }, verb: "ขยายที่ดิน",
    perk: "ตอนนี้มีที่ดิน " + home.length + " แปลง • ขยายได้เฉพาะแปลงที่ติดกับของเดิม", run: () => { const [x, y] = key.split(",").map(Number); buy(x, y); return "ขยายที่ดินแปลง " + key + " แล้ว"; } }));
}
const builderJobs = (tab) => [buildingJobs, bigJobs, gearJobs, stationJobs, landJobs][tab]();
const jobShort = (job) => [...(s.money < job.cost.money ? ["เงิน " + baht(job.cost.money - s.money)] : []), ...job.cost.mats.filter(([i, n]) => haveMat(i) < n).map(([i, n]) => materialNames[i] + " " + (n - haveMat(i)))];

function builderShop(msg = "", tab = 0, key) {
  atComputer = true;
  builderPage(msg, tab, key);
}
// From the building list anywhere on the farm: the same page, to look only.
function quote(i) { builderPage("", 0, "b" + i); }
function builderPage(msg = "", tab = jobPage.tab, key = jobPage.key) {
  const jobs = builderJobs(tab), job = jobs.find((j) => j.key === key) || jobs[0], here = atComputer;
  jobPage.tab = tab; jobPage.key = job.key;
  const old = panel.querySelector(".buildView .buildJobs"), at = old && old.dataset.tab === String(tab) ? [old.scrollLeft, old.scrollTop] : null;
  keys = {}; queue = [];
  panel.replaceChildren();
  const view = shopEl("div", "jadeView buildView"), head = shopEl("div", "shopHead"), names = shopEl("div"), tabs = shopEl("div", "calTabs buildTabs");
  names.append(shopEl("strong", "", "โรงช่างภูผา"), shopEl("small", "", here ? greet("ช่างภูผา") : "ดูราคาได้ทุกที่ จ้างที่คอมในบ้าน"));
  head.append(names, shopEl("strong", "shopMoney", baht(s.money)), closeButton());
  builderTabs.forEach((name, i) => {
    const b = control(name, () => builderPage("", i));
    b.setAttribute("aria-pressed", String(i === tab));
    tabs.append(b);
  });
  const layout = shopEl("div", "buildLayout"), list = shopEl("div", "calSide buildList"), side = shopEl("div", "calSide"), grid = shopEl("div", "buildJobs");
  grid.dataset.tab = tab;
  for (const j of jobs) {
    const b = control("", () => builderPage("", tab, j.key)), body = shopEl("span", "", j.name);
    b.className = "buildJob";
    b.setAttribute("aria-pressed", String(j === job));
    body.append(shopEl("small", j.cost && !jobShort(j).length && !j.block ? "ready" : "", j.sub));
    b.append(j.art(54), body);
    grid.append(b);
  }
  list.append(shopEl("h2", "", "เลือกงานช่าง"), grid);

  const top = shopEl("div", "shopRow"), compare = shopEl("div", "buildCompare"), tiles = job.compare || [["", job.art, job.name]];
  top.append(shopEl("h2", "", job.title), shopEl("small", "", job.done ? "" : job.days ? "ใช้เวลา " + job.days + " วัน" : "ได้ทันที"));
  if (tiles.length === 1) compare.classList.add("one"); else compare.append(shopEl("span", "buildArrow", "➜"));
  for (const [label, look, name] of tiles) {
    const tile = shopEl("div", "buildTile");
    tile.append(shopEl("small", "", label), look(tiles.length > 1 ? 190 : 170), shopEl("span", "", name));
    compare.append(tile);
  }
  side.append(top, compare, shopEl("p", "buildPerk", "✦ " + job.perk));
  const foot = shopEl("div", "buildCost"), words = shopEl("div");
  if (job.cost) {
    if (job.cost.mats.length) {
      const row = shopEl("div", "shopRow"), mats = shopEl("div", "buildMats");
      row.append(shopEl("h3", "", "วัสดุก่อสร้าง"), shopEl("small", "", "มีอยู่ / ต้องใช้ (รวมในคลัง)"));
      for (const [i, n] of job.cost.mats) {
        const m = shopEl("div", "buildMat"), t = shopEl("span", "", materialNames[i]);
        t.append(shopEl("small", haveMat(i) < n ? "lack" : "ready", haveMat(i) + " / " + n));
        m.append(itemArt("m" + i, 38), t);
        mats.append(m);
      }
      side.append(row, mats);
    }
    const short = jobShort(job);
    words.append(shopEl("strong", "", job.cost.money ? (job.days > 1 ? "ค่าช่าง " : "ราคา ") + baht(job.cost.money) : "ไม่เสียเงิน"),
      shopEl("small", short.length ? "lack" : "", msg || job.block || (short.length ? "ขาด " + short.join(" · ") : job.cost.money ? "จ่ายแล้วเหลือ " + baht(s.money - job.cost.money) : "พร้อมทำ")));
    const go = here ? control(job.verb, () => askJob(job)) : control("จ้างที่คอม", () => goToDesk());
    go.className = "kitGreen";
    go.disabled = here ? !!job.block || short.length > 0 : room === 5;
    foot.append(words, go);
  } else words.append(shopEl("strong", "", job.done), shopEl("small", "", msg)), foot.append(words);
  words.setAttribute("role", "status");
  if (job.more) { const more = shopEl("div", "buildMore"); for (const [label, fn] of job.more) { const b = control(label, fn); b.disabled = !here; more.append(b); } side.append(more); }
  side.append(foot);
  layout.append(list, side);
  const bottom = shopEl("div", "shopFoot");
  bottom.append(shopEl("span", "", s.job ? "กำลังต่อเติม" + positions[s.job.i][3] + " · อีก " + (s.job.due - s.day) + " วัน" : "ช่างว่าง รับงานอาคารได้ครั้งละ 1 งาน"),
    here ? control("🖥 กลับหน้าจอคอม", () => computerMenu()) : control("อาคารทั้งหมด", () => buildingList()));
  view.append(head, tabs, layout, bottom);
  panel.append(view);
  if (!panel.open) panel.showModal();
  if (at) grid.scrollTo(...at); else grid.querySelector("[aria-pressed=true]").scrollIntoView({ block: "nearest", inline: "nearest" });
}

// --- Confirm and finished windows ---
const buildAsk = document.createElement("dialog");
buildAsk.id = "buildAsk";
document.body.append(buildAsk);
panel.addEventListener("close", () => { if (buildAsk.open) buildAsk.close(); });
function startJob(job) {
  if (!requireComputer() || job.block || jobShort(job).length) return;
  const note = job.run(job);
  save();
  builderPage(note);
  if (job.built) { finished.push(job.key); showBuilt(); }
}
function askJob(job) {
  // Small one-off purchases go straight through.
  if (!job.days && job.cost.money < 1000) return startJob(job);
  const buttons = shopEl("div", "billButtons"), no = control("ยกเลิก", () => buildAsk.close()), yes = control("ยืนยัน", () => { if (!buildAsk.open) return; buildAsk.close(); startJob(job); });
  no.className = "outline"; yes.className = "primary";
  buttons.append(no, yes);
  buildAsk.replaceChildren(shopEl("h3", "", "ยืนยันงานช่าง"), shopEl("p", "", job.title + (job.days ? " · เสร็จ " + shortDateText(s.day + job.days) : " · ได้ทันที")),
    shopRow("จ่าย", baht(job.cost.money)), ...job.cost.mats.map(([i, n]) => shopRow(materialNames[i], String(n))), shopRow("เงินคงเหลือ", baht(s.money - job.cost.money)), buttons);
  buildAsk.showModal();
  yes.focus();
}
// Finished work is shown once the morning summary (or any other page) is closed.
const finished = [], buildDone = document.createElement("dialog");
buildDone.id = "buildDone";
document.body.append(buildDone);
function queueBuilt(key) { finished.push(key); setTimeout(showBuilt, 450); }
function showBuilt() {
  if (!finished.length || buildDone.open || help.open || (panel.open && !panel.querySelector(".buildView"))) return;
  const key = finished.shift(), job = [...buildingJobs(), ...bigJobs()].find((j) => j.key === key);
  const home = key === "b5", i = key[0] === "b" ? +key.slice(1) : -1, box = shopEl("div"), glow = shopEl("div", "dishGlow");
  keys = {}; queue = [];
  glow.append(home ? cellArt("builder", s.buildLv[5] - 1)(200) : job.art(190));
  const lv = i >= 0 ? s.buildLv[i] : key === "glass" ? s.glass.level : 0;
  box.append(shopEl("h2", "", key[0] === "g" && key !== "glass" && bigGoal(key.slice(1)).days === 1 ? "มาส่งแล้ว!" : "สร้างเสร็จแล้ว!"), glow, shopEl("h2", "", home ? houseNames[lv - 1] : job.name + (lv ? " ระดับ " + lv : "")),
    shopEl("p", "", home ? "นอนแล้วฟื้นพลังเต็ม " + [0, 100, 120, 150][lv] + " หน่วย" : i >= 0 ? "จุสัตว์ได้ " + capacity(i) + " ตัว" : key === "glass" ? "ใช้ได้ที่เมนู → งานในสวน" : job.perk));
  const ok = control("ตกลง", () => buildDone.close());
  ok.onkeydown = (e) => { if (e.repeat) e.preventDefault(); };
  box.append(ok);
  buildDone.replaceChildren(box);
  buildDone.showModal();
}
for (const el of [panel, help, buildDone]) el.addEventListener("close", () => { if (finished.length) setTimeout(showBuilt, 200); });

// The village calendar (design 9.8): two weeks or a month, with everything the farm already has a
// date for: holidays, contests, orders, debt, building work, births, harvests, news and seasons.
s.remind ??= [];
const calPlaces = { farm: 26, temple: 0, square: 39, market: 69 };
const holidayTags = { newyear: "ปีใหม่", children: "วันเด็ก", makha: "มาฆบูชา", chakri: "วันจักรี", songkran: "สงกรานต์", labour: "แรงงาน", coronation: "ฉัตรมงคล", ploughing: "พืชมงคล", visakha: "วิสาขบูชา", queen: "พระราชินี", asanha: "อาสาฬหฯ", lent: "เข้าพรรษา", king: "ร.10", mother: "วันแม่", kingnine: "ร.9", outlent: "ออกพรรษา", chulalongkorn: "ปิยมหาราช", loykrathong: "ลอยกระทง", father: "วันพ่อ", constitution: "รัฐธรรมนูญ", newyearseve: "สิ้นปี" };
let calMode = 0, calPick = 0, calMonthAt = 0;
// Harvest days if every plant is watered daily: Map(day => {crop: plots}).
function harvestForecast() {
  const out = new Map();
  for (const p of Object.values(s.tiles)) {
    if (p.kind !== "plant" || p.wilted) continue;
    const day = s.day + Math.max(0, harvestDays(p) - p.age);
    if (!inSeason(p.id, day)) continue;
    if (!out.has(day)) out.set(day, {});
    out.get(day)[p.id] = (out.get(day)[p.id] || 0) + 1;
  }
  return out;
}
// Everything dated on one day. go: what the action button does ("desk" or an animal).
function dayEvents(day, crop = harvestForecast()) {
  const out = [], add = (icon, tag, name, where, text, at, go) => out.push({ icon, tag, name, where, text, at, go });
  for (const h of holidaysOn(day)) if (!h.village) add(h.icon, holidayTags[h.id] || h.name, h.name, "วันหยุดไทย", "", h.tags.includes("buddhist") ? "temple" : "square");
  if (day >= s.day) {
    for (const c of contestDefs) if (holidaysOn(day).some((h) => h.id === c.hol) && contestDay(c) === day) {
      const n = (s.contests.entries[contestKey(c, day)] || []).length;
      add("🏆", "ประกวด", c.name, "ตัดสินโดย" + c.judge, "ใช้" + c.hint + " 3 ชิ้น ยิ่งเกรดดียิ่งได้คะแนน • ส่งแล้ว " + n + "/3" + (day > s.day ? " • ส่งที่คอมได้ถึง " + thaiDateText(day - 1) : " • ปิดรับแล้ว"), "square", day > s.day && n < 3 ? "desk" : null);
    }
    if (s.loan?.due === day) add("🏦", "ครบหนี้", "ครบกำหนดชำระหนี้", "ธนาคาร", "ยอดวันนี้ ฿" + loanBalance() + " รวมดอกเบี้ยแล้ว • ชำระที่คอม", "market", "desk");
    for (const o of s.orders.list) if (o.due === day)
      add("📋", "ส่งของ", "ใบสั่งของ" + o.who, "วันสุดท้ายที่ส่งได้", itemInfo(o.id).name + " ×" + o.n + " เกรด " + o.g + (o.g === "S" ? "" : " ขึ้นไป") + " • มีแล้ว " + Math.min(orderHave(o), o.n) + "/" + o.n + " • ได้ ฿" + o.pay, "market", "desk");
    for (const i of penKinds) for (const p of residents(i)) if (p.preg?.due === day)
      add(symbols[i], "คลอด", p.name + (i ? "คลอดลูก" : "ฟักไข่ออก"), positions[i][3], "แวะไปที่" + positions[i][3] + "เพื่อตั้งชื่อลูก", "farm", p);
    if (s.job?.due === day) add("🔨", "ช่างเสร็จ", "ต่อเติม" + positions[s.job.i][3] + "เสร็จ", "ช่างภูผา", "", "farm");
    for (const g of bigGoals) {
      const b = s.big[g.id];
      if (b && !b.done && b.ready === day) add(g.icon, g.days > 1 ? "สร้างเสร็จ" : "มาส่ง", g.name + (g.days > 1 ? "สร้างเสร็จ" : "มาส่ง"), "ช่างภูผา", "", "farm");
      if (b?.repair === day) add("🔧", "ซ่อมเสร็จ", "ซ่อม" + g.name + "เสร็จ", "ช่างภูผา", "", "farm");
    }
    const ripe = crop.get(day);
    if (ripe) add("🌾", "เก็บเกี่ยว", day === s.day ? "มีพืชพร้อมเก็บ" : "พืชจะพร้อมเก็บ", "แปลงของเรา", Object.entries(ripe).map(([i, n]) => crops[i][0] + " " + n + " แปลง").join(", ") + (day > s.day ? " • ถ้ารดน้ำทุกวัน" : ""), "farm");
    for (const e of s.events) if (e.news && e.end === day && e.start <= s.day) {
      const news = newsById(e.news);
      if (news) add("📰", "ข่าวจบ", "วันสุดท้ายของข่าว", "หนังสือพิมพ์", news.head + " • " + news.fx, "market");
    }
  }
  if (seasonDay(day) === 1) add(["☀️", "🌧", "🍃"][season(day)], "ฤดู" + seasons[season(day)], "เข้าสู่ฤดู" + seasons[season(day)], "ทั้งหมู่บ้าน", "พืชของฤดูก่อนที่ยังอยู่กลางแจ้งจะเหี่ยว", "farm");
  return out;
}
const calMonthStart = (day) => day - realDate(day).d + 1;
const calMonthDays = (first) => { const t = realDate(first); return new Date(Date.UTC(t.y, t.m + 1, 0)).getUTCDate(); };
function calendarMenu(fresh = true) {
  if (fresh) { calMode = 0; calPick = s.day; }
  if (!calMode || !calMonthAt) calMonthAt = calMonthStart(s.day);
  keys = {}; queue = [];
  const crop = harvestForecast(), memo = new Map(), at = (d) => { if (!memo.has(d)) memo.set(d, dayEvents(d, crop)); return memo.get(d); };
  const redraw = (fn) => () => { fn(); calendarMenu(false); };
  const first = calMode ? calMonthAt : s.day, count = calMode ? calMonthDays(first) : 14, t = realDate(first), now = realDate();
  const picked = at(calPick), top = panel.querySelector(".calView") ? panel.scrollTop : 0;
  panel.replaceChildren();
  const view = shopEl("div", "jadeView calView"), head = shopEl("div", "shopHead"), names = shopEl("div"), tabs = shopEl("div", "calTabs");
  names.append(shopEl("strong", "", "ปฏิทินหมู่บ้าน"), shopEl("small", "", thaiWeekdays[now.w] + " " + now.d + " " + thaiMonthNames[now.m] + " " + (now.y + 543) + " · ฤดู" + seasons[season()] + " วันที่ " + seasonDay() + "/" + seasonLength()));
  ["14 วันนี้", "ทั้งเดือน"].forEach((name, i) => {
    const b = control(name, redraw(() => { calMode = i; calMonthAt = calMonthStart(calPick); if (!i && calPick >= s.day + 14) calPick = s.day; if (!i && calPick < s.day) calPick = s.day; }));
    b.setAttribute("aria-pressed", String(calMode === i));
    tabs.append(b);
  });
  head.append(names, tabs, closeButton());

  const layout = shopEl("div", "calLayout"), paper = shopEl("div", "calPaper" + (calMode ? " calMonth" : "")), banner = shopEl("div", "calBanner"), title = shopEl("div"), days = shopEl("div", "calDays");
  banner.style.backgroundPosition = "center,center " + (calPlaces[picked[0]?.at] ?? 41) + "%";
  title.append(shopEl("small", "", calMode ? "ปีที่ " + gameYear(first) + " ของฟาร์ม" : thaiDateText(first) + " – " + thaiDateText(first + 13)), shopEl("h2", "", calMode ? thaiMonthNames[t.m] + " " + (t.y + 543) : "สองสัปดาห์ในหมู่บ้าน"));
  banner.append(title);
  if (calMode) {
    const move = (to) => redraw(() => { calMonthAt = to; calPick = Math.max(to, to === calMonthStart(s.day) ? s.day : to); });
    const back = control("‹", move(calMonthStart(first - 1))), next = control("›", move(first + count));
    back.setAttribute("aria-label", "เดือนก่อน"); next.setAttribute("aria-label", "เดือนถัดไป");
    back.disabled = first <= s.day; next.disabled = first > s.day + 365;
    banner.append(back, next);
  }
  // Both views line up under the weekday names; the two-week view starts on today's weekday.
  for (let i = 0; i < 7; i++) days.append(shopEl("div", "calWeek", thaiWeekdays[calMode ? i : (t.w + i) % 7]));
  if (calMode) for (let i = 0; i < t.w; i++) days.append(shopEl("span"));
  for (let d = first; d < first + count; d++) {
    const list = at(d), r = realDate(d), b = control("", redraw(() => { calPick = d; }));
    b.className = "calCell" + (d === s.day ? " today" : "") + (d < s.day ? " past" : "");
    b.setAttribute("aria-pressed", String(d === calPick));
    b.setAttribute("aria-label", thaiDateText(d) + (d === s.day ? " วันนี้" : "") + (list.length ? " " + list.map((e) => e.name).join(", ") : " วันว่าง"));
    b.append(String(r.d));
    if (list.length) b.append(shopEl("i", "", [...new Set(list.map((e) => e.icon))].slice(0, 2).join("")));
    if (!calMode) {
      const tag = shopEl("span", "", list.length ? list[0].tag : "·");
      if (list.length > 1) tag.append(shopEl("span", "calMore", " +" + (list.length - 1)));
      b.append(tag);
    }
    if (s.remind.includes(d) && d >= s.day) b.append(shopEl("em", "", "★"));
    days.append(b);
  }
  paper.append(banner, days, shopEl("div", "calNote", "สีทองคือวันนี้　★ ตั้งเตือนแล้ว" + (calMode ? "" : "　· วันว่าง")));

  const side = shopEl("div", "calSide");
  side.append(shopEl("h2", "", "งานที่จะถึง"));
  // The next dated days from here on, one line per day.
  for (let d = Math.max(first, s.day), n = 0; n < 5 && d < s.day + 480; d++) {
    const list = at(d);
    if (!list.length) continue;
    n++;
    const b = control("", redraw(() => { calPick = d; if (d >= s.day + 14) calMode = 1; if (calMode) calMonthAt = calMonthStart(d); })), date = shopEl("b", "", String(realDate(d).d)), body = shopEl("span", "", list[0].name);
    b.className = "calEvent";
    b.setAttribute("aria-pressed", String(d === calPick));
    date.append(shopEl("small", "", thaiMonthShort[realDate(d).m]));
    body.append(shopEl("small", "", (d === s.day ? "วันนี้" : d === s.day + 1 ? "พรุ่งนี้" : "อีก " + (d - s.day) + " วัน") + (list.length > 1 ? " · และอีก " + (list.length - 1) + " เรื่อง" : " · " + list[0].where)));
    b.append(date, body);
    side.append(b);
  }
  const info = shopEl("div", "calInfo"), actions = shopEl("div", "calActions");
  info.setAttribute("role", "status");
  info.append(shopEl("h3", "", thaiDateText(calPick) + " · " + (picked.length ? picked.length > 1 ? picked.length + " เรื่อง" : picked[0].tag : "วันว่าง")));
  if (!picked.length) info.append(shopEl("p", "", calPick < s.day ? "ผ่านไปแล้ว" : (calPick === s.day ? "วันนี้" : "วันนั้น") + "ยังไม่มีอะไรนัดไว้"));
  for (const e of picked) {
    const p = shopEl("p");
    p.append(shopEl("b", "", e.icon + " " + e.name), e.text ? " • " + e.text : "");
    info.append(p);
  }
  if (picked.length && calPick > s.day) {
    const on = s.remind.includes(calPick);
    actions.append(control(on ? "★ เลิกเตือน" : "☆ ตั้งเตือน", redraw(() => { s.remind = on ? s.remind.filter((d) => d !== calPick) : [...s.remind, calPick]; save(); })));
  }
  const go = picked.find((e) => e.go)?.go;
  if (go === "desk") { if (room !== 5) actions.append(control("ไปที่คอม", goToDesk)); }
  else if (go === "map") actions.append(control("ดูแผนที่", () => villageMap()));
  else if (go) actions.append(control("ไปดู" + go.name, () => petsPage(go)));
  if (calPick !== s.day || calMode) actions.append(control("วันนี้", () => calendarMenu()));
  side.append(info);
  if (actions.children.length) side.append(actions);
  layout.append(paper, side);

  const foot = shopEl("div", "shopFoot"), marks = s.remind.filter((d) => d >= s.day).length;
  foot.append(shopEl("span", "", marks ? "ตั้งเตือนไว้ " + marks + " วัน · เตือนเช้าวันก่อนและวันจริง" : "ตั้งเตือนแล้ว เกมจะบอกเช้าวันก่อนและวันจริง"), control("📈 ฤดูและตลาด", () => farmCalendar()));
  view.append(head, layout, foot);
  panel.append(view);
  if (!panel.open) panel.showModal();
  panel.scrollTop = top;
}
function goToDesk() {
  panel.close();
  if (room >= 0) leave();
  enter(5);
  if (room === 5 && !panel.open) say("แตะโต๊ะคอมเพื่อเปิดร้าน งานประกวด และใบสั่งของ");
}
// Lines for the morning summary: marked days that are today or tomorrow. Past marks are dropped.
function reminderLines() {
  s.remind = s.remind.filter((d) => d >= s.day);
  return [0, 1].filter((n) => s.remind.includes(s.day + n)).flatMap((n) => {
    const list = dayEvents(s.day + n);
    return list.length ? ["★ เตือน: " + (n ? "พรุ่งนี้ " : "วันนี้ ") + list.map((e) => e.name).join(" • ")] : [];
  });
}

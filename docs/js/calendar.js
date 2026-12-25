// Thai calendar on real dates (the 365-day year is in seasons.js), with real Thai holidays.
// Fixed holidays use their real dates. Buddhist holidays follow the lunar calendar and move every
// year: the table holds the announced dates for 2569-2571 (2026-2028); later years repeat it.
const thaiMonths = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const thaiMonthNames = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const thaiWeekdays = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const thaiMonthShort = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
// Status box date, e.g. "19 ก.พ." plus the holiday icon. Tapping it opens the calendar.
function shortDateText(day = s.day) {
  const t = realDate(day), h = holidaysOn(day)[0];
  return t.d + " " + thaiMonthShort[t.m] + (h ? " " + h.icon : "");
}
// id is a stable key for events; tags group holidays for events. m is 0-based.
const thaiHolidays = [
  { id: "newyear", name: "วันขึ้นปีใหม่", m: 0, d: 1, icon: "🎉", tags: ["newyear"] },
  { id: "children", name: "วันเด็กแห่งชาติ", m: 0, d: "sat2", icon: "🧒", tags: ["family"] },
  { id: "makha", name: "วันมาฆบูชา", lunar: "makha", icon: "🪔", tags: ["buddhist"] },
  { id: "chakri", name: "วันจักรี", m: 3, d: 6, icon: "🇹🇭", tags: ["national"] },
  { id: "songkran", name: "วันสงกรานต์", m: 3, d: 13, days: 3, icon: "💦", tags: ["festival", "newyear"] },
  { id: "labour", name: "วันแรงงาน", m: 4, d: 1, icon: "🛠", tags: ["national"] },
  { id: "coronation", name: "วันฉัตรมงคล", m: 4, d: 4, icon: "👑", tags: ["royal"] },
  { id: "ploughing", name: "วันพืชมงคล", lunar: "ploughing", icon: "🌾", tags: ["farming", "royal"] },
  { id: "visakha", name: "วันวิสาขบูชา", lunar: "visakha", icon: "🪔", tags: ["buddhist"] },
  { id: "queen", name: "วันเฉลิมพระชนมพรรษาพระราชินี", m: 5, d: 3, icon: "👑", tags: ["royal"] },
  { id: "asanha", name: "วันอาสาฬหบูชา", lunar: "asanha", icon: "🪔", tags: ["buddhist"] },
  { id: "lent", name: "วันเข้าพรรษา", lunar: "lent", icon: "🕯", tags: ["buddhist"] },
  { id: "king", name: "วันเฉลิมพระชนมพรรษา ร.10", m: 6, d: 28, icon: "👑", tags: ["royal"] },
  { id: "mother", name: "วันแม่แห่งชาติ", m: 7, d: 12, icon: "💙", tags: ["family"] },
  { id: "kingnine", name: "วันนวมินทรมหาราช", m: 9, d: 13, icon: "🕊", tags: ["royal"] },
  { id: "outlent", name: "วันออกพรรษา", lunar: "outlent", icon: "🪔", tags: ["buddhist"] },
  { id: "chulalongkorn", name: "วันปิยมหาราช", m: 9, d: 23, icon: "👑", tags: ["royal"] },
  { id: "loykrathong", name: "วันลอยกระทง", lunar: "loy", icon: "🪷", tags: ["festival"] },
  { id: "father", name: "วันพ่อแห่งชาติ", m: 11, d: 5, icon: "💛", tags: ["family", "royal"] },
  { id: "constitution", name: "วันรัฐธรรมนูญ", m: 11, d: 10, icon: "📜", tags: ["national"] },
  { id: "newyearseve", name: "วันสิ้นปี", m: 11, d: 31, icon: "🎆", tags: ["newyear"] },
];
// [month, day] (0-based month). Lent is the day after Asanha; end of Lent and Loy Krathong are
// the full moons of the 11th and 12th lunar months. Royal Ploughing is set each year by the palace:
// 2569 is the announced 13 May; 2570-2571 are estimates until announced. 2571 dates are provisional.
const lunarDates = {
  2026: { makha: [2, 3], visakha: [4, 31], asanha: [6, 29], lent: [6, 30], outlent: [9, 26], loy: [10, 24], ploughing: [4, 13] },
  2027: { makha: [1, 21], visakha: [4, 20], asanha: [6, 18], lent: [6, 19], outlent: [9, 15], loy: [10, 13], ploughing: [4, 12] },
  2028: { makha: [1, 10], visakha: [4, 8], asanha: [6, 6], lent: [6, 7], outlent: [9, 3], loy: [10, 1], ploughing: [4, 11] },
};
const lunarYear = (y) => lunarDates[y] || lunarDates[2026 + (((y - 2026) % 3) + 3) % 3];
// Real date of a holiday in a real year: [month, day].
function holidayDate(h, y) {
  if (h.lunar) return lunarYear(y)[h.lunar];
  if (h.d === "sat2") { const first = new Date(Date.UTC(y, 0, 1)).getUTCDay(); return [0, 1 + ((6 - first + 7) % 7) + 7]; }
  return [h.m, h.d];
}
const thaiDate = (day = s.day) => { const r = realDate(day); return { ...r, year: gameYear(day) }; };
const thaiDateText = (day = s.day) => { const t = realDate(day); return t.d + " " + thaiMonths[t.m]; };
function holidaysOn(day = s.day) {
  const r = realDate(day);
  return thaiHolidays.filter((h) => {
    const [m, d] = holidayDate(h, r.y);
    return r.m === m && r.d >= d && r.d < d + (h.days || 1);
  });
}
const holidayToday = () => holidaysOn()[0] || null;
function upcomingHolidays(n = 6) {
  const out = [];
  for (let d = s.day; d < s.day + 370 && out.length < n; d++)
    for (const h of holidaysOn(d)) if (!out.some((o) => o.h.id === h.id)) out.push({ h, day: d });
  return out;
}
function holidayMorning() {
  const h = holidaysOn();
  return h.length ? " • " + h.map((x) => x.icon + " " + x.name).join(" • ") : "";
}

// The calendar page is in calendarview.js.
for (const b of [...extras.querySelectorAll("button")]) if (b.textContent.includes("ฤดูและตลาด")) b.remove();
extras.prepend(control("📅 ปฏิทินและวันหยุด", () => calendarMenu()));

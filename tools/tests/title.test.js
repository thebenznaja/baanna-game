// Title screen 9.16 C: shows once per tab, pauses the clock, continues the real save,
// new game keeps the old save as backup, and keys do not reach the farm behind it.
module.exports = async (t) => {
  let p = await t.open({ title: true, viewport: { width: 1280, height: 800 } });
  const first = await p.evaluate(() => ({ shown: titleShown, visible: !document.getElementById("title").hidden,
    cont: document.querySelector("#title .continue").disabled, t0: s.t }));
  t.check("title shows on a fresh tab with no save", first.shown && first.visible && first.cont, first);
  const x0 = await p.evaluate(() => s.x);
  await p.keyboard.down("d"); await p.waitForTimeout(600); await p.keyboard.up("d");
  const paused = await p.evaluate((t0) => ({ dt: s.t - t0, x: s.x }), first.t0);
  t.check("clock waits and keys do not move the farmer", paused.dt === 0 && paused.x === x0, paused);

  // New game with no save: the chosen jacket is used.
  await p.click("#title .start"); await p.waitForTimeout(200);
  await p.locator("#title .choices button").nth(1).click();
  await p.locator("#title .actions .start").click(); await p.waitForTimeout(400);
  await p.evaluate(() => panel.close()); // the first lesson
  const started = await p.evaluate(() => ({ shown: titleShown, outfit: s.outfit, hidden: document.getElementById("title").hidden }));
  t.check("new game picks the outfit and enters the farm", !started.shown && started.hidden && started.outfit === 1, started);
  await p.waitForTimeout(700);
  t.check("clock runs after entering", await p.evaluate((t0) => s.t > t0, first.t0));

  // Save at the computer, then a new tab shows "continue · day".
  await p.evaluate(() => { s.day = 7; s.money = 2468; commitSave(); });
  await p.reload(); await p.waitForTimeout(1200);
  t.check("reload in the same tab skips the title", await p.evaluate(() => !titleShown));
  p = await t.open({ title: true, save: await p.evaluate(() => localStorage.baanNaPlay11) });
  const cont = await p.evaluate(() => document.querySelector("#title .continue").textContent);
  t.check("continue shows the saved day", cont.includes("วันที่ 7"), cont);
  await p.click("#title .continue"); await p.waitForTimeout(300);
  t.check("continue loads the real save", await p.evaluate(() => !titleShown && s.money === 2468 && s.day === 7));

  // New game over a save keeps it as the backup.
  p = await t.open({ title: true, save: await p.evaluate(() => localStorage.baanNaPlay11) });
  await p.click("#title .start"); await p.waitForTimeout(200);
  await p.locator("#title .actions .start").click(); await p.waitForTimeout(1800); await p.waitForLoadState("load");
  const fresh = await p.evaluate(() => ({ day: s.day, shown: titleShown, prev: JSON.parse(localStorage.baanNaPlayPrev || "null")?.money,
    cur: !!localStorage.baanNaPlay11 }));
  t.check("new game over a save keeps it as backup", fresh.day === 1 && !fresh.shown && fresh.prev === 2468 && !fresh.cur, fresh);

  // A new farm has only grandpa's puppy, and the farm menu leaves shopping to the computer.
  const start = await p.evaluate(() => {
    farmMenu();
    const labels = [...panel.querySelectorAll(".farmExtras button")].filter((b) => !b.hidden).map((b) => b.textContent);
    panel.close();
    return { pets: s.pets.map((a, i) => a && i).filter((i) => i !== null), labels };
  });
  t.check("a new farm starts with the puppy only", start.pets.length === 1 && start.pets[0] === 3, start.pets);
  t.check("farm menu has no shop, status or save entries", !start.labels.some((l) => /ตุ่มน้ำ ฿|สวนไม้|สถานะฟาร์ม|คอมพิวเตอร์|^บันทึก$|วางของที่ซื้อ/.test(l)), start.labels);
  t.check("settings menu keeps only sound, music, run, keys, help and install",
    start.labels.length === 8 && ["เสียงประกอบ", "เพลงในสวน", "วิ่ง", "ตั้งปุ่ม", "วิธีเล่น", "ติดตั้งเกม"].every((w) => start.labels.some((l) => l.includes(w))), start.labels);
  await p.waitForFunction(() => document.querySelector(".hudDate").textContent, null, { timeout: 10000 }).catch(() => {}); // drawn with the first frame
  const moved = await p.evaluate(() => {
    gardenMenu(); const garden = panel.textContent; panel.close();
    buildingList(); const yard = !!panel.querySelector(".yardBack"); panel.close();
    saveApp(); const del = panel.textContent.includes("ลบเซฟ"); panel.close();
    $("stats").click(); const cal = !!panel.querySelector(".calView"); panel.close();
    farmMenu(); panel.querySelector('[aria-label="ลดเสียง"]').click(); const vol = localStorage.baanNaVolume; panel.close();
    return { garden: ["โรงเรือน", "ระบบน้ำ", "แปรรูป", "ถุงปุ๋ย", "สัตว์แก่ตามวัย"].every((w) => garden.includes(w)), yard, del, cal, vol,
      date: /\d+ [ก-ฮ]+\.[ก-ฮ]+\./.test($("stats").textContent) && !/ร้อน|ฝน|หนาว/.test($("stats").textContent) };
  });
  t.check("other menu items moved to garden, buildings, computer and the date", moved.garden && moved.yard && moved.del && moved.cal, moved);
  t.check("volume steps down and the status box shows the date", moved.vol === "0.9" && moved.date, moved);


  // Title motion and music (BaanNa-Title-Motion, BaanNa-ChaCha).
  p = await t.open({ title: true, viewport: { width: 1280, height: 800 }, wait: 2000 });
  const motion = await p.evaluate(() => ({ moving: document.getElementById("title").classList.contains("moving"),
    canvas: !!document.querySelector("#title #titleArt"), loop: titleMusic.audio?.loop, src: titleMusic.audio?.src || "" }));
  t.check("title animates on a canvas", motion.moving && motion.canvas, motion);
  t.check("title music loops", motion.loop && /BaanNa-ChaCha\.(ogg|m4a)$/.test(motion.src), motion);
  const logo = await p.evaluate(() => document.querySelector("#title .brand").getBoundingClientRect().height);
  t.check("logo is large on desktop", logo >= 350, logo);
  await p.mouse.click(5, 795); await p.waitForTimeout(400);
  t.check("first tap starts the music", await p.evaluate(() => !titleMusic.audio.paused));
  await p.click("#title .titleSound"); await p.waitForTimeout(100);
  t.check("sound button mutes and remembers", await p.evaluate(() => titleMusic.audio.paused && localStorage.baanNaTitleMute === "1"));
  await p.click("#title .titleSound"); await p.waitForTimeout(300);
  await p.click("#title .start"); await p.waitForTimeout(200);
  await p.locator("#title .actions .start").click(); await p.waitForTimeout(1200);
  t.check("entering the game stops music and motion", await p.evaluate(() => !titleShown && titleMusic.audio.paused));
  await p.waitForTimeout(800);
  const farm = await p.evaluate(() => ({ on: !!farmMusic.audio && !farmMusic.audio.paused, loop: farmMusic.audio?.loop,
    src: farmMusic.audio?.src.split("/").pop() }));
  t.check("farm music (รำวงริมทุ่ง) loops in the game", farm.on && farm.loop && /BaanNa-Meadow\.(ogg|m4a)$/.test(farm.src), farm);
  await p.evaluate(() => { room = 0; }); await p.waitForTimeout(1500);
  t.check("farm music is quieter indoors", await p.evaluate(() => farmMusic.audio.volume < 0.2));
  await p.evaluate(() => { room = -1; farmMenu(); });
  t.check("music switch sits beside the sound switch", await p.evaluate(() => document.getElementById("vol").nextElementSibling?.id === "musicBtn"));
  await p.click("#musicBtn"); await p.waitForTimeout(200);
  t.check("music switch turns farm music off and remembers", await p.evaluate(() => farmMusic.audio.paused && localStorage.baanNaFarmMute === "1"));
  const reqs = await p.evaluate(async () => {
    const r = await fetch("assets/title_plate.webp"); const a = await fetch("assets/audio/BaanNa-ChaCha.m4a");
    return [r.ok, a.ok]; });
  t.check("plate and AAC fallback are served", reqs.every(Boolean), reqs);

  // Phone portrait: every button fits on screen.
  p = await t.open({ title: true, viewport: { width: 360, height: 740 } });
  const fit = await p.evaluate(() => [...document.querySelectorAll("#title .buttons button")].every((b) => {
    const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.height >= 40; }));
  t.check("buttons fit a 360×740 phone", fit);
};

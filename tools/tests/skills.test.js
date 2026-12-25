// The skills page (design 9.4), its practice ring, and the level-up window.
module.exports = async (t) => {
  let p = await t.open();
  const view = await p.evaluate(() => {
    const o = {}, q = (x) => panel.querySelector(x);
    s.skills = { 9: 60, 2: 149, 10: 305 };
    skillsMenu(9);
    o.tools = panel.querySelectorAll(".skillsView nav button").length === 7;
    o.steps = panel.querySelectorAll(".skillStep.active").length === 3 && q(".skillStep.next span").textContent === skillPerks[9][3];
    o.text = q(".skillPaper").textContent.includes("60 / 150 XP") && q(".skillPaper").textContent.includes("อีก 90 XP");
    // The ring's words must match what the charge really does.
    o.charge = skillTools.every((k) => [0, 20, 60, 150, 300].every((xp) => { s.skills[k] = xp; const c = chargeSpec(k); return c ? chargeText(k).includes(String(c.tiles || c.hits)) && chargeText(k).includes("พลังงาน") === c.free : chargeText(k).includes("ระดับ 2"); }));
    s.skills = { 9: 60, 10: 305 };
    q('nav button[data-tool="10"]').click();
    o.max = q(".skillPaper").textContent.includes("ชำนาญสูงสุดแล้ว") && !q(".skillStep.next") && !panel.textContent.includes("undefined");
    q('nav button[data-tool="3"]').click();
    o.locked = q(".trialRing").disabled;
    q('nav button[data-tool="9"]').click(); q(".skillPaper .primary").click();
    o.hold = !panel.open && tool === 9;
    statusMenu(); [...panel.querySelectorAll("nav button")][1].click(); o.status = !!q(".skillsView");
    skillsMenu(9);
    return o;
  });
  for (const [k, name] of [["tools", "lists seven tools"], ["steps", "marks unlocked and next perks"], ["text", "shows real XP and what is left"], ["charge", "charge text matches the tool's charge at every level"], ["max", "level 5 has no next step"], ["locked", "no practice before level 2"], ["hold", "the button puts the tool in hand"], ["status", "the farm status page leads here"]])
    t.check(name, view[k], view);

  const box = await p.locator(".trialRing").boundingBox(), before = await p.evaluate(() => [s.energy, s.skills[9]].join());
  await p.mouse.move(box.x + 29, box.y + 29); await p.mouse.down(); await p.waitForTimeout(300); await p.mouse.up();
  const short = await p.evaluate(() => panel.querySelectorAll(".chargeTiles i").length);
  await p.mouse.down(); await p.waitForTimeout(1250); await p.mouse.up();
  const full = await p.evaluate(() => [panel.querySelectorAll(".chargeTiles i").length, [s.energy, s.skills[9]].join()]);
  t.check("holding one second fills the ring; practice costs and gives nothing", short === 0 && full[0] === 2 && full[1] === before, { short, full, before });

  await p.evaluate(() => { panel.close(); s.skills = { 9: 19 }; s.energy = 50; tool = 9; addXp(9); });
  await p.waitForTimeout(700);
  const up = await p.evaluate(() => { const v = panel.querySelector(".levelView"); const text = v?.textContent || ""; v?.querySelector("button").click(); return { text, closed: !panel.open }; });
  t.check("levelling up shows the new perk once", up.text.includes("จอบ ระดับ 2") && up.text.includes("พรวน 2 ช่อง") && up.closed, up);
  const wait = await p.evaluate(async () => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    equipment(1); s.skills[2] = 19; addXp(2); await pause(700);
    const kept = !panel.querySelector(".levelView");
    panel.close(); await pause(400);
    const shown = !!panel.querySelector(".levelView") && panel.open;
    panel.close(); await pause(400);
    return { kept, shown, once: !panel.open };
  });
  t.check("the window waits until another page is closed", wait.kept && wait.shown && wait.once, wait);

  for (const [width, height] of [[390, 844], [360, 640], [844, 390], [1280, 760]]) {
    p = await t.open({ viewport: { width, height } });
    const fit = await p.evaluate(() => skillTools.every((k) => { skillsMenu(k); return panel.scrollWidth <= panel.clientWidth && [...panel.querySelectorAll(".skillStep,.shopRow")].every((r) => r.scrollWidth <= r.clientWidth + 1); }));
    t.check("fits " + width + "×" + height, fit);
  }
};

// Runs the BaanNa browser tests: node tools/tests/run.js [name ...]
// Each *.test.js exports async (t) => { ... } and records results with t.check().
const fs = require("fs");
const path = require("path");
const { chromium, startServer, harness } = require("./lib");

(async () => {
  const only = process.argv.slice(2);
  const files = fs.readdirSync(__dirname).filter((f) => f.endsWith(".test.js"))
    .filter((f) => !only.length || only.some((o) => f.startsWith(o)));
  const server = await startServer();
  const url = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch();
  let failed = 0, passed = 0;
  for (const file of files) {
    const t = harness(browser, url, file);
    const started = Date.now();
    try {
      await require(path.join(__dirname, file))(t);
    } catch (e) {
      t.check("ran without throwing", false, e.stack || String(e));
    }
    await t.close();
    t.check("no page errors", !t.errors.length, t.errors.slice(0, 5));
    const bad = t.results.filter((r) => !r.ok);
    passed += t.results.length - bad.length;
    failed += bad.length;
    console.log((bad.length ? "✗ " : "✓ ") + file + " • " + (t.results.length - bad.length) + "/" + t.results.length + " • " + ((Date.now() - started) / 1000).toFixed(1) + "s");
    for (const r of bad) console.log("   ✗ " + r.label + (r.detail !== undefined ? " → " + JSON.stringify(r.detail).slice(0, 400) : ""));
  }
  await browser.close();
  server.close();
  console.log("\n" + passed + " passed, " + failed + " failed");
  process.exit(failed ? 1 : 0);
})();

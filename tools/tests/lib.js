// Shared helpers for the BaanNa browser tests: a static server for docs/, fresh game pages,
// and a check() that records results instead of stopping at the first failure.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..", "..", "docs");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webp": "image/webp", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".png": "image/png", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml" };

function startServer() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const file = path.join(root, url === "/" ? "index.html" : url);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); return res.end();
    }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

// One harness per test file.
function harness(browser, url, name) {
  const results = [];
  const errors = [];
  const contexts = [];
  return {
    name, url, results, errors,
    check(label, ok, detail) {
      results.push({ label, ok: !!ok, detail: ok ? undefined : detail });
    },
    // A fresh game in a new browser profile. Dialogs are accepted; prompts get their default.
    // title: true keeps the title screen; other tests start inside the farm.
    async open({ viewport = { width: 900, height: 600 }, save, wait = 1500, title = false, ride = false } = {}) {
      const ctx = await browser.newContext({ viewport });
      contexts.push(ctx);
      if (!title) await ctx.addInitScript(() => { sessionStorage.baanNaInGame = 1; });
      if (!ride) await ctx.addInitScript(() => { localStorage.baanNaRide = "0"; }); // arrive at once
      if (save) await ctx.addInitScript((data) => {
        if (!sessionStorage.seeded) { localStorage.baanNaPlay11 = data; sessionStorage.seeded = 1; }
      }, typeof save === "string" ? save : JSON.stringify(save));
      const page = await ctx.newPage();
      page.on("pageerror", (e) => errors.push(e.message + " " + (e.stack || "").split("\n")[1]));
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      page.on("dialog", (d) => d.accept(d.type() === "prompt" ? d.defaultValue() || "ทดสอบ" : undefined));
      await page.goto(url);
      await page.waitForTimeout(wait);
      return page;
    },
    async close() { for (const c of contexts) await c.close(); },
  };
}

const fixture = (name) => fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8");

module.exports = { chromium, startServer, harness, fixture };

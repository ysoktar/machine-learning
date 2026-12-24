// Builds nothing: run `npm run build` first. Serves dist/ on its own port, drives every page in Chromium
// at 1280 and 390 px, and fails on: more or fewer than one header and sidebar, page or console errors,
// widgets left unmounted, error boxes, and content wider than the viewport.
// usage: node .claude/skills/verify-site/verify.cjs [evidence-dir] [page.html ...]
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const repo = path.resolve(__dirname, "../../..");
const dist = path.join(repo, "dist");
const out = path.resolve(process.argv[2] || path.join(repo, "verify-evidence"));
const only = process.argv.slice(3);
const port = 8790 + Math.floor(Math.random() * 100);

(async () => {
  if (!fs.existsSync(path.join(dist, "index.html"))) { console.error("dist/ is missing: run npm run build"); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const server = spawn(process.execPath, [path.join(repo, "scripts/serve.mjs"), "dist"], { env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
  const base = `http://localhost:${port}/`;
  for (let i = 0; i < 50; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }

  const pages = only.length ? only : fs.readdirSync(path.join(repo, "site")).filter((f) => f.endsWith(".html")); // dist/ also has redirect stubs
  const browser = await chromium.launch();
  const problems = [];
  try {
    for (const vw of [1280, 390]) {
      const ctx = await browser.newContext({ viewport: { width: vw, height: 900 } });
      for (const p of pages) {
        const pg = await ctx.newPage();
        const errs = [];
        pg.on("console", (m) => { if (m.type() === "error" && !/favicon/.test(m.text())) errs.push(m.text()); });
        pg.on("pageerror", (e) => errs.push("pageerror: " + e.message));
        await pg.goto(base + p, { waitUntil: "networkidle" });
        const found = await pg.evaluate((vw) => {
          const r = [];
          const headers = document.querySelectorAll(".site-header").length, sidebars = document.querySelectorAll(".sidebar").length;
          if (headers !== 1 || sidebars !== 1) r.push(`${headers} headers, ${sidebars} sidebars`);
          document.querySelectorAll("[data-widget]").forEach((e) => r.push("unmounted widget " + e.dataset.widget));
          document.querySelectorAll(".err").forEach((e) => r.push("error box: " + e.textContent.slice(0, 80)));
          if (document.documentElement.scrollWidth > vw + 1) r.push("page scrolls sideways: " + document.documentElement.scrollWidth + "px");
          return r;
        }, vw);
        for (const x of [...found, ...errs]) problems.push(`${p} @${vw}: ${x}`);
        if (p === "index.html" || only.length) await pg.screenshot({ path: path.join(out, `${p.replace(".html", "")}-${vw}.png`) });
        await pg.close();
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.kill();
  }
  const report = problems.length ? problems.join("\n") : `ok: ${pages.length} pages at 1280 and 390 px`;
  fs.writeFileSync(path.join(out, "report.txt"), report + "\n");
  console.log(report);
  process.exit(problems.length ? 1 : 0);
})();

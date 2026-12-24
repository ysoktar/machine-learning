// Build the static site into dist/ (a plain copy of site/), plus the downloadable offline copy as a zip.
import { cpSync, rmSync, readdirSync, statSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";
import { buildOffline, ZIP_NAME } from "./offline.mjs";
import { writeServiceWorker } from "./sw.mjs";
import { renderTex } from "./tex.mjs";
import { searchScript } from "./search-index.mjs";
import { writeNotFound, writeRedirects } from "./redirects.mjs";

const root = join(import.meta.dirname, "..");
const out = join(root, "dist");
rmSync(out, { recursive: true, force: true });
cpSync(join(root, "site"), out, { recursive: true });
for (const lang of ["tr", "en"]) writeFileSync(join(out, `js/search-${lang}.js`), searchScript(join(root, "site"), lang));
// Cache busting: every deploy gets its own ?v=… on stylesheets, scripts and module imports, so browsers that cached an
// older copy (GitHub Pages serves with max-age=600) always load the new files instead of mixing old and new modules.
let version;
try { version = execSync("git rev-parse --short HEAD", { cwd: root }).toString().trim(); } catch { version = String(Date.now()); }
const tag = (url) => `${url}?v=${version}`;
(function bust(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { bust(p); continue; }
    if (f.endsWith(".html")) {
      const t = renderTex(readFileSync(p, "utf8"), f).replace(/(src|href)="((?:js|css)\/[^"?]+\.(?:js|css))"/g, (_, attr, url) => `${attr}="${tag(url)}"`)
        // inline module scripts import js/ files too; they need the same tag or the browser loads a second copy of the module
        .replace(/(from\s*|import\(\s*)(["'])(\.\/js\/[^"'?]+\.js)\2/g, (_, pre, q, url) => `${pre}${q}${tag(url)}${q}`);
      writeFileSync(p, t);
    } else if (f.endsWith(".js")) {
      const t = readFileSync(p, "utf8").replace(/(from\s*|import\(\s*)(["'])(\.{1,2}\/[^"'?]+\.js)\2/g, (_, pre, q, url) => `${pre}${q}${tag(url)}${q}`);
      writeFileSync(p, t);
    }
  }
})(out);
console.log(`cache-busting version: ${version}`);
// the footer shows which version a reader has (useful for the installed app); the commit date keeps builds reproducible
let when = new Date();
try { when = new Date(execSync("git log -1 --format=%cI", { cwd: root }).toString().trim()); } catch { /* not a git checkout */ }
const stamp = when.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
const layoutFile = join(out, "js/layout.js");
writeFileSync(layoutFile, readFileSync(layoutFile, "utf8").replace("__BUILD_DATE__", stamp));
console.log(`version date: ${stamp}`);
const zipBytes = buildOffline(root, out, stamp);
console.log(`${ZIP_NAME}: ${(zipBytes / 1024).toFixed(0)} KB`);
// the zip is a download for computers; the installed app does not need it offline
console.log(`sw.js: ${writeServiceWorker(out, version, new Set([ZIP_NAME]))} files cached for offline use`);
// after the service worker, so the stubs are neither cached nor in the zip
writeNotFound(out);
console.log(`redirects: ${writeRedirects(out)} old addresses`);
let files = 0, bytes = 0;
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f), s = statSync(p);
    if (s.isDirectory()) walk(p); else { files++; bytes += s.size; }
  }
})(out);
console.log(`dist/: ${files} files, ${(bytes / 1024).toFixed(0)} KB`);

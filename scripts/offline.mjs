// Build the downloadable copy of the site: dist/yapay-ogrenme-site.zip.
// Browsers refuse ES modules from file:// pages, so the offline copy bundles js/layout.js and everything it imports
// (dynamic imports included) into one classic script, js/app.js, which runs when index.html is double-clicked.
import { cpSync, rmSync, readdirSync, statSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { deflateRawSync } from "node:zlib";
import { renderTex } from "./tex.mjs";
import { searchScript } from "./search-index.mjs";

export const ZIP_NAME = "yapay-ogrenme-site.zip";
const FOLDER = "yapay-ogrenme";
const ESBUILD = "esbuild@0.24.0";

const README = `Yapay Öğrenme çalışma sitesi (çevrimdışı kopya)
================================================

Klasörün içindeki index.html dosyasını çift tıklayın. Site tarayıcıda açılır ve internet gerektirmez.
İngilizce sürüm için index.en.html dosyasını açın.
"Çalıştım" işaretleri ve alıştırma skorları bu kopyada ayrı saklanır; çevrimiçi sitedekiler buraya gelmez.

Machine Learning study site (offline copy)
==========================================

Double-click index.html in this folder. The site opens in your browser and needs no internet connection.
For the English version, open index.en.html.
"Studied" marks and practice scores are stored separately in this copy; the ones from the online site do not carry over.
`;

/** Rewrite a page so it loads the bundle instead of modules. */
function rewritePage(src) {
  return src
    // the download section links to the zip, which the offline copy does not contain
    .replace(/<!-- online-only -->[\s\S]*?<!-- \/online-only -->\n?/g, "")
    .replace(/<script type="module" src="js\/layout\.js"><\/script>/, '<script defer src="js/app.js"></script>')
    // inline module scripts become classic scripts that read the bundle's exports once the deferred bundle has run
    .replace(/<script type="module">([\s\S]*?)<\/script>/g, (_, body) => {
      const code = body.replace(/import\s*\{([^}]*)\}\s*from\s*["']\.\/js\/layout\.js["'];?/g, (_m, names) => `const {${names}} = ML470;`);
      if (/\bimport\b/.test(code)) throw new Error("offline build: an inline module imports something other than js/layout.js");
      return `<script>document.addEventListener("DOMContentLoaded", () => {${code}});</script>`;
    });
}

const files = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));

// --- a minimal zip writer (stored names in UTF-8, deflate) so the build keeps having no installed dependencies ---
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(entries) {
  const parts = [], central = [];
  let offset = 0;
  const dosTime = 0, dosDate = (2026 - 1980) << 9 | 12 << 5 | 1; // fixed date: identical input gives an identical zip
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, "utf8"), packed = deflateRawSync(data, { level: 9 }), crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
    local.writeUInt16LE(dosTime, 10); local.writeUInt16LE(dosDate, 12); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(packed.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameBuf.length, 26);
    const head = Buffer.alloc(46);
    head.writeUInt32LE(0x02014b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(20, 6); head.writeUInt16LE(0x0800, 8); head.writeUInt16LE(8, 10);
    head.writeUInt16LE(dosTime, 12); head.writeUInt16LE(dosDate, 14); head.writeUInt32LE(crc, 16);
    head.writeUInt32LE(packed.length, 20); head.writeUInt32LE(data.length, 24); head.writeUInt16LE(nameBuf.length, 28); head.writeUInt32LE(offset, 42);
    parts.push(local, nameBuf, packed); central.push(head, nameBuf);
    offset += 30 + nameBuf.length + packed.length;
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, dir, end]);
}

/** Build the offline copy from site/ and write the zip into outDir. Returns the zip size in bytes. */
export function buildOffline(root, outDir, stamp) {
  const stage = mkdtempSync(join(tmpdir(), "ml470-offline-"));
  try {
    cpSync(join(root, "site"), stage, { recursive: true });
    const layoutFile = join(stage, "js/layout.js");
    if (stamp) writeFileSync(layoutFile, readFileSync(layoutFile, "utf8").replace("__BUILD_DATE__", stamp));
    execFileSync("npx", ["-y", ESBUILD, layoutFile, "--bundle", "--format=iife", "--global-name=ML470",
      "--target=es2020", "--minify", "--legal-comments=none", "--define:globalThis.ML470_OFFLINE=true", `--outfile=${join(stage, "js/app.js")}`], { stdio: ["ignore", "ignore", "inherit"] });
    // the bundle replaces every module; theme-init.js stays because it is a classic script that runs before paint
    for (const f of files(join(stage, "js"))) if (!/[\\/]js[\\/](app|theme-init)\.js$/.test(f)) rmSync(f);
    rmSync(join(stage, "js/lib"), { recursive: true, force: true });
    for (const lang of ["tr", "en"]) writeFileSync(join(stage, `js/search-${lang}.js`), searchScript(join(root, "site"), lang));
    for (const f of files(stage)) if (f.endsWith(".html")) writeFileSync(f, rewritePage(renderTex(readFileSync(f, "utf8"), f)));
    writeFileSync(join(stage, "BENİOKU-README.txt"), README);
    const entries = files(stage).sort().map((f) => ({ name: `${FOLDER}/${relative(stage, f).split(/[\\/]/).join("/")}`, data: readFileSync(f) }));
    const buf = zip(entries);
    writeFileSync(join(outDir, ZIP_NAME), buf);
    return buf.length;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

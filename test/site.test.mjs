// Site structure: every page in the navigation exists, every internal link and #anchor resolves, every widget exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const site = join(import.meta.dirname, "..", "site");
const pages = readdirSync(site).filter((f) => f.endsWith(".html"));
const html = Object.fromEntries(pages.map((p) => [p, readFileSync(join(site, p), "utf8")]));
const layout = readFileSync(join(site, "js", "layout.js"), "utf8");
const widgets = readFileSync(join(site, "js", "widgets.js"), "utf8");

// the same slug rule as layout.js (headings get ids at run time)
const slug = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bolum";
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
function anchors(src) {
  const ids = new Set([...src.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of src.matchAll(/<h([23])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/g)) if (!/\sid=/.test(m[0])) ids.add(slug(strip(m[2])));
  return ids;
}

test("every navigation entry has a page with the right data-page", () => {
  const ids = [...layout.matchAll(/\{ id: "([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 15);
  for (const id of ids) {
    const f = id === "index" ? "index.html" : `${id}.html`;
    assert.ok(html[f], `missing page ${f}`);
    assert.match(html[f], new RegExp(`data-page="${id}"`), f);
  }
});

test("internal links and anchors resolve", () => {
  for (const [p, src] of Object.entries(html)) {
    for (const m of src.matchAll(/href="([^"#:]*)(#[^"]*)?"/g)) {
      const [, file, hash] = m;
      if (file.startsWith("http") || file.startsWith("mailto")) continue;
      if (file === "yapay-ogrenme-site.zip") continue; // written by scripts/offline.mjs at build time
      const target = file || p;
      if (target.startsWith("css/") || target.startsWith("img/") || target === "manifest.webmanifest") { assert.ok(existsSync(join(site, target)), `${p}: ${target}`); continue; }
      assert.ok(html[target], `${p}: broken link ${target}`);
      if (hash && hash.length > 1) assert.ok(anchors(html[target]).has(decodeURIComponent(hash.slice(1))), `${p}: missing anchor ${target}${hash}`);
    }
  }
});

test("every data-widget is implemented", () => {
  for (const [p, src] of Object.entries(html)) for (const m of src.matchAll(/data-widget="([^"]+)"/g))
    assert.ok(new RegExp(`W\\.${m[1]} = `).test(widgets), `${p}: unknown widget ${m[1]}`);
});

test("quizzes have a valid answer and options", () => {
  for (const [p, src] of Object.entries(html)) for (const m of src.matchAll(/<div class="quiz" data-answer="(\d)">([\s\S]*?)<\/ol>/g)) {
    const n = (m[2].match(/<li/g) || []).length;
    assert.ok(Number(m[1]) >= 1 && Number(m[1]) <= n, `${p}: answer ${m[1]} of ${n}`);
  }
});

test("nothing on the site is tied to the calendar of one term", () => {
  // exam days, rooms and due dates of a past term and the name of a term make the site look out of date
  const dated = /\b(Güz|Bahar|Fall|Spring) 20\d\d|\bbu dönem\b|this term\b|\b\d{1,2} (Eylül|Ekim|Kasım|Aralık|September|October|November|December|Sep|Oct|Nov|Dec)\b|finalde (yok|var)\b|not on the final\b|data-widget="countdown"/i;
  for (const [p, src] of Object.entries(html)) assert.doesNotMatch(src, dated, p);
  assert.doesNotMatch(layout, dated);
});

test("old addresses point to pages and sections that exist", async () => {
  const { MOVED } = await import("../scripts/redirects.mjs");
  for (const [from, to] of Object.entries(MOVED)) for (const ext of [".html", ".en.html"]) {
    const [page, hash] = to.split("#");
    assert.ok(!html[from + ext], `${from + ext} was merged but still exists`);
    assert.ok(html[page + ext], `${from}: ${page + ext} is missing`);
    if (hash) assert.ok(html[page + ext].includes(`id="${hash}"`), `${from}: no #${hash} in ${page + ext}`);
  }
});

// English copies: <id>.en.html next to every <id>.html, with the same sections in the same order
import { headingIds } from "./headings.mjs";
const enPages = pages.filter((p) => p.endsWith(".en.html"));

test("every page has an English copy that is marked as English and mirrors the Turkish sections", () => {
  assert.equal(enPages.length * 2, pages.length);
  for (const p of enPages) {
    const id = p.replace(".en.html", "");
    assert.match(html[p], /<html lang="en">/, p);
    assert.match(html[p], new RegExp(`data-page="${id}"`), p);
    assert.deepEqual(headingIds(html[p]), headingIds(html[`${id}.html`]), `${p}: headings differ from the Turkish page (run node scripts/en-ids.mjs)`);
    const tr = [...html[`${id}.html`].matchAll(/data-widget="([^"]+)"/g)].map((m) => m[1]);
    const en = [...html[p].matchAll(/data-widget="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(en, tr, `${p}: widgets differ from the Turkish page`);
  }
});

// Proper names keep their Turkish letters, and text marked lang="tr" (the Turkish names in the glossary) is Turkish on purpose; anything else with ğ, ı, ş or İ is text left untranslated.
const TURKISH_NAMES = /^(BİL|Yumuşak|Türkçe|İngilizce)$/;
test("English pages contain no untranslated Turkish", () => {
  for (const p of enPages) {
    const text = html[p].replace(/<script[\s\S]*?<\/script>/g, "").replace(/<span[^>]*lang="tr"[^>]*>[^<]*<\/span>/g, "").replace(/<[^>]+>/g, " ").replace(/data-[a-z-]+="[^"]*"/g, "");
    const left = [...new Set(text.match(/[\p{L}']*[ğışĞİŞ][\p{L}']*/gu) || [])].filter((w) => !TURKISH_NAMES.test(w));
    assert.deepEqual(left, [], `${p}: Turkish words left`);
  }
});

test("search results point to pages and headings that exist, in both languages", async () => {
  const { searchRows } = await import("../scripts/search-index.mjs");
  for (const lang of ["tr", "en"]) {
    const rows = searchRows(site, lang);
    assert.ok(rows.length > 200, `${lang}: only ${rows.length} sections`);
    for (const [page, id, head, text] of rows) {
      const f = page + (lang === "en" ? ".en.html" : ".html");
      assert.ok(html[f], f);
      if (id) assert.ok(headingIds(html[f]).includes(id), `${f}#${id}`);
      assert.doesNotMatch(head + text, /<\w|\\[a-z(]/, `${f}#${id}: markup left in the text`);
    }
  }
});

// Full-text search data for js/search.js. One classic script per language, js/search-tr.js and js/search-en.js, that sets
// window.ML470_SEARCH; a <script> tag loads it on the first search, which also works in the offline copy (file://).
// Written into dist/ and the zip at build time and generated on request by the dev server; it is not kept in the repo.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { headingIds } from "../test/headings.mjs";

const ENT = { amp: "&", lt: "<", gt: ">", nbsp: " ", quot: '"' };
const text = (s) => s
  .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ").replace(/<!--[\s\S]*?-->/g, " ")
  .replace(/\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/g, " … ") // TeX source is noise in a result line
  .replace(/<\/?(?:strong|em|b|i|u|span|a|code|sub|sup)(?:\s[^>]*)?>/g, "").replace(/<[^>]+>/g, " ")
  .replace(/&(amp|lt|gt|nbsp|quot);/g, (_, e) => ENT[e]).replace(/(?:…\s*){2,}/g, "… ").replace(/\s+/g, " ").trim();

/** Rows [page id, heading id or "", heading text or "", section text] for every section of every page. */
export function searchRows(site, lang) {
  const ext = lang === "en" ? ".en.html" : ".html";
  const rows = [];
  for (const f of readdirSync(site).filter((x) => (lang === "en" ? x.endsWith(ext) : x.endsWith(ext) && !x.endsWith(".en.html"))).sort()) {
    const id = f.slice(0, -ext.length);
    if (id === "sozluk") continue; // the terms come from js/glossary-data.js, with their definitions
    const src = readFileSync(join(site, f), "utf8"), ids = headingIds(src);
    const body = src.slice(src.indexOf("</h1>") + 5, src.lastIndexOf("</main>"));
    const heads = [...body.matchAll(/<h([23])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/g)];
    rows.push([id, "", "", text(body.slice(0, heads[0]?.index ?? body.length))]);
    heads.forEach((m, i) => rows.push([id, ids[i], text(m[2]), text(body.slice(m.index + m[0].length, heads[i + 1]?.index ?? body.length))]));
  }
  return rows;
}
export const searchScript = (site, lang) => `window.ML470_SEARCH=${JSON.stringify(searchRows(site, lang))};\n`;

// Gives the h2/h3 headings of every English page (<id>.en.html) the same ids as the Turkish page, in order, so links
// with #anchors and the language switch land on the same section. Run after writing or editing an English page:
//   node scripts/en-ids.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { headingIds } from "../test/headings.mjs";

const site = join(import.meta.dirname, "..", "site");
for (const f of readdirSync(site).filter((x) => x.endsWith(".en.html"))) {
  const tr = headingIds(readFileSync(join(site, f.replace(".en.html", ".html")), "utf8"));
  let src = readFileSync(join(site, f), "utf8"), i = 0;
  src = src.replace(/<h([23])((?:\s[^>]*)?)>/g, (m, n, attrs) => {
    const id = tr[i++];
    if (id === undefined) return m;
    const rest = attrs.replace(/\sid="[^"]*"/, "");
    return `<h${n} id="${id}"${rest}>`;
  });
  const count = (src.match(/<h[23][\s>]/g) || []).length;
  if (count !== tr.length) console.error(`${f}: ${count} headings, the Turkish page has ${tr.length}`);
  writeFileSync(join(site, f), src);
}

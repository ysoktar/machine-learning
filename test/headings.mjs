// Heading ids as layout.js assigns them at run time: an explicit id, or a slug of the heading text made unique.
const slug = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bolum";
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** The ids of a page's h2 and h3 headings, in document order. */
export function headingIds(src) {
  const used = new Set([...src.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const out = [];
  for (const m of src.matchAll(/<h([23])((?:\s[^>]*)?)>([\s\S]*?)<\/h\1>/g)) {
    const own = m[2].match(/\sid="([^"]+)"/);
    if (own) { out.push(own[1]); continue; }
    const tocAttr = m[2].match(/\sdata-toc="([^"]+)"/);
    const base = slug(tocAttr ? tocAttr[1] : strip(m[3]));
    let s = base, k = 2;
    while (used.has(s)) s = `${base}-${k++}`;
    used.add(s); out.push(s);
  }
  return out;
}

// Search over the whole site: pages, sections and their text, and the glossary with its definitions.
// Opens from the header button, Ctrl/⌘ K or "/". The text index is loaded on the first use (scripts/search-index.mjs).
import { h, $$, L, LANG } from "./lib/ui.js";
import { TERMS } from "./glossary-data.js";

// letter by letter, so positions in the folded text are positions in the original ("agac" finds "ağaç")
const FOLD = { ı: "i", ğ: "g", ü: "u", ş: "s", ö: "o", ç: "c", â: "a", î: "i", û: "u", "-": " ", "’": "'" };
export const fold = (s) => [...String(s)].map((c) => { const l = c === "I" ? "i" : c === "İ" ? "i" : c.toLowerCase(); return l.length === c.length ? FOLD[l] ?? l : c; }).join("");

let rows = null, loading = null;
/** The index sits next to the page's own script and carries the same ?v=… tag, so a new deploy never mixes versions. */
function load() {
  loading ||= new Promise((ok, no) => {
    const main = document.querySelector('script[src*="js/layout.js"], script[src*="js/app.js"]')?.getAttribute("src") || "";
    const s = h("script", { src: `js/search-${LANG}.js${main.includes("?") ? main.slice(main.indexOf("?")) : ""}` });
    s.onload = () => { rows = window.ML470_SEARCH.map(([page, id, head, text]) => ({ page, id, head, text, fh: fold(head), ft: fold(text) })); ok(); };
    s.onerror = () => { loading = null; no(new Error("search index")); };
    document.head.append(s);
  });
  return loading;
}

const terms = TERMS.map((t) => (LANG === "en" ? { name: t.termEn || t.term, other: "", def: t.defEn || t.def, id: t.id } : { name: t.term, other: t.en || "", def: t.def, id: t.id }))
  .map((t) => ({ ...t, fn: fold(`${t.name} ${t.other}`), fd: fold(t.def) }));

/** The word itself or, when the text only has it with another suffix, its beginning ("ağacı" → "ağaç…"). */
const stemIn = (text, w) => (text.includes(w) ? w : [1, 2].map((k) => w.slice(0, -k)).find((s) => s.length >= 4 && text.includes(s)));

/** 0 when a word is missing, otherwise higher for the start of the text, the start of a word and the whole phrase. */
function hit(text, words) {
  let sum = 0;
  for (const w of words) {
    const s = stemIn(text, w);
    if (!s) return 0;
    const i = text.indexOf(s);
    const atWord = i === 0 || new RegExp(`[^\\p{L}\\p{N}]${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(text);
    sum += (i === 0 ? 3 : atWord ? 2 : 0.5) * (s === w ? 1 : 0.8);
  }
  return sum / words.length + (words.length > 1 && text.includes(words.map((w, i) => (i === words.length - 1 ? stemIn(text, w) : w)).join(" ")) ? 1 : 0);
}

export function find(query, pages) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length || (words.length === 1 && words[0].length < 2)) return null;
  const out = [];
  for (const t of terms) {
    const n = hit(t.fn, words);
    if (n) out.push({ kind: "term", score: 60 + 10 * n - t.name.length / 10, title: t.name, sub: t.other, text: t.def, href: ["sozluk", t.id] });
  }
  for (const p of pages) {
    const n = hit(fold(p.title), words) * 2 || hit(fold(`${p.title} ${p.desc} ${p.week ? L(`${p.week}. hafta`, `week ${p.week}`) : ""}`), words);
    if (n) out.push({ kind: "page", score: 62 + 10 * n, title: p.title, sub: p.week ? L(`${p.week}. hafta`, `Week ${p.week}`) : p.part, text: p.desc, href: [p.id, ""] });
  }
  for (const r of rows || []) {
    const head = r.head ? hit(r.fh, words) : 0, body = head ? 0 : hit(`${r.fh} ${r.ft}`, words);
    if (!head && !body) continue;
    const p = pages.find((x) => x.id === r.page);
    if (!p || (!r.head && !body)) continue;
    // a section where the word keeps coming back is about it
    const often = Math.min(8, r.ft.split(words[0]).length - 1);
    out.push({ kind: "section", score: (head ? 55 + 8 * head : 12 + 6 * body) + often - (p.week ? 0 : 6), title: r.head || p.title, sub: r.head ? p.title : "", week: p.week, text: snippet(r, words), href: [r.page, r.id] });
  }
  // the opening text of a page that is already listed as a page would be the same link twice
  const seen = new Set(), items = out.sort((a, b) => b.score - a.score).filter((x) => { const k = x.href.join("#"); return !seen.has(k) && seen.add(k); }).slice(0, 40);
  return { words, items };
}

function snippet(r, words) {
  const at = Math.max(0, Math.min(...words.map((w) => r.ft.indexOf(stemIn(r.ft, w) ?? w)).filter((i) => i >= 0), r.text.length));
  if (at === r.text.length || at < 60) return r.text.slice(0, 170) + (r.text.length > 170 ? "…" : "");
  const from = r.text.indexOf(" ", at - 50) + 1;
  return "…" + r.text.slice(from, from + 170) + (r.text.length > from + 170 ? "…" : "");
}

/** The text with every searched word marked, as nodes. */
function marked(text, words) {
  const f = fold(text), cut = [];
  for (const x of words) { const w = stemIn(f, x); if (w) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + w.length)) cut.push([i, i + w.length]); }
  cut.sort((a, b) => a[0] - b[0]);
  const out = [];
  let last = 0;
  for (const [a, b] of cut) { if (a < last) continue; out.push(text.slice(last, a), h("mark", {}, text.slice(a, b))); last = b; }
  return [...out, text.slice(last)];
}

const KIND = { term: L("Terim", "Term"), page: L("Sayfa", "Page"), section: L("Bölüm", "Section") };
let dlg = null;

export function openSearch(pages, href) {
  if (!dlg) build(pages, href);
  if (!dlg.open) { document.body.classList.remove("nav-open"); dlg.showModal(); }
  const inp = dlg.querySelector("input");
  inp.focus(); inp.select();
}

function build(pages, href) {
  const inp = h("input", { type: "search", class: "sr-in", placeholder: L("Konu, terim ya da soru arayın", "Search topics, terms or questions"), autocomplete: "off", spellcheck: "false", enterkeyhint: "go",
    role: "combobox", "aria-expanded": "true", "aria-controls": "sr-list", "aria-label": L("Sitede ara", "Search the site") });
  const list = h("div", { id: "sr-list", class: "sr-list", role: "listbox", "aria-label": L("Sonuçlar", "Results") });
  const status = h("p", { class: "sr-status small muted", role: "status" });
  dlg = h("dialog", { class: "search", "aria-label": L("Sitede ara", "Search the site") },
    h("div", { class: "sr-top" }, h("span", { class: "ic ic-search", "aria-hidden": "true" }), inp, h("button", { type: "button", class: "btn small", onclick: () => dlg.close() }, L("Kapat", "Close"))), status, list);
  let sel = -1;
  const pick = (i) => {
    const a = $$("a", list);
    sel = a.length ? (i + a.length) % a.length : -1;
    a.forEach((x, k) => x.setAttribute("aria-selected", String(k === sel)));
    if (sel >= 0) { a[sel].scrollIntoView({ block: "nearest" }); inp.setAttribute("aria-activedescendant", a[sel].id); } else inp.removeAttribute("aria-activedescendant");
  };
  const draw = () => {
    const res = find(inp.value, pages);
    list.replaceChildren();
    if (!res) { status.textContent = L("En az iki harf yazın. Türkçe karakterler olmadan da arayabilirsiniz: “agac”, “ağaç” ile aynıdır.", "Type at least two letters."); pick(0); return; }
    status.textContent = res.items.length ? (res.items.length === 40 ? L("En yakın 40 sonuç", "The 40 closest results") : L(`${res.items.length} sonuç`, `${res.items.length} result${res.items.length === 1 ? "" : "s"}`))
      : L("Sonuç yok. Daha kısa bir kelime ya da terimin İngilizcesini deneyin.", "No results. Try a shorter word.");
    list.append(...res.items.map((r, i) => h("a", { href: href(r.href[0]) + (r.href[1] ? `#${r.href[1]}` : ""), id: `sr-${i}`, role: "option", tabindex: "-1" },
      h("div", { class: "sr-head" }, h("span", { class: `sr-kind k-${r.kind}` }, KIND[r.kind]), h("b", {}, marked(r.title, res.words)), r.sub ? h("span", { class: "muted small" }, r.week ? `${L("H", "W")}${r.week} · ` : "", marked(r.sub, res.words)) : null),
      h("div", { class: "sr-text" }, marked(r.text, res.words)))));
    pick(0);
  };
  inp.addEventListener("input", draw);
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); pick(sel + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); pick(sel - 1); }
    else if (e.key === "Enter") { e.preventDefault(); $$("a", list)[sel]?.click(); }
  });
  // a result on the page that is already open only moves the page, so the box has to close
  list.addEventListener("click", (e) => { if (e.target.closest("a")) dlg.close(); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  draw();
  load().then(draw, () => { status.textContent = L("Sayfa metinleri yüklenemedi; yalnız terimlerde ve sayfa adlarında aranıyor.", "The page texts could not be loaded; only terms and page names are searched."); });
}

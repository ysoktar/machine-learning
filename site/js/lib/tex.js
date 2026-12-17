// Turn the TeX in an HTML string into typeset math with KaTeX. Pages write formulas between \( … \) (inline) and
// \[ … \] (display). The build calls this for every page (scripts/tex.mjs); the practice widgets call it in the browser
// for the solutions they show, after loading KaTeX on demand.

// KaTeX splits ç, ğ, ş, ö, ü into a letter plus a loose accent; \char keeps the precomposed letter (from the text font)
const precompose = (tex) => tex.replace(/[çğşöüÇĞŞÖÜİ]/g, (c) => `\\char"${c.codePointAt(0).toString(16).toUpperCase()}{}`);
// a display formula is typeset in inline mode with \displaystyle, so on a phone it wraps after = + ← and after \quad
// instead of running off the screen; outside \text{…} every \quad and every "label: " is a place where the line may break
const breakable = (tex) => tex.split(/(\\text\{[^{}]*\})/).map((p, i) => (i % 2 === 0 ? p.replace(/\\(q?quad)(?![a-z])/g, "\\$1\\allowbreak") : p.endsWith(": }") ? `${p}\\allowbreak` : p)).join("");
const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

/** Typeset every \( … \) and \[ … \] in html; returns [html, count]. Throws on a TeX error. */
export function typeset(html, katex, where = "") {
  let count = 0;
  const out = html.replace(/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g, (_, display, inline) => {
    count++;
    const tex = decode(display ?? inline);
    const opts = { displayMode: false, throwOnError: true, strict: "ignore", output: "htmlAndMathml" };
    try {
      return display != null ? `<span class="kd">${katex.renderToString(precompose(`\\displaystyle ${breakable(tex)}`), opts)}</span>` : katex.renderToString(precompose(tex), opts);
    } catch (e) {
      throw new Error(`${where}: TeX error in "${tex}": ${e.message}`);
    }
  });
  return [out, count];
}

let loading = null;
/** In the browser: load KaTeX (and its stylesheet) once, then typeset html. */
export async function typesetLater(html) {
  if (!/\\[([]/.test(html)) return html;
  if (!loading) {
    if (!document.querySelector('link[href*="katex.min.css"]')) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "css/katex/katex.min.css" }));
    loading = import("../../vendor/katex.min.js").then((m) => m.default);
  }
  const katex = await loading;
  const warn = console.warn;
  console.warn = () => {};
  try { return typeset(html, katex)[0]; } finally { console.warn = warn; }
}

// Typeset the formulas of a page at build time. Pages write TeX between \( … \) (inline) and \[ … \] (display);
// KaTeX turns each into HTML plus MathML, so readers get real fractions, sums and subscripts without any script
// running in the browser. The page that has formulas also gets the KaTeX stylesheet (fonts are local, in css/katex/).
import { createRequire } from "node:module";
import { join } from "node:path";

const katex = createRequire(import.meta.url)(join(import.meta.dirname, "..", "vendor/katex/katex.min.cjs"));
const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const CSS = '<link rel="stylesheet" href="css/katex/katex.min.css">';

// KaTeX splits ç, ğ, ş, ö, ü into a letter plus a loose accent; \char keeps the precomposed letter (from the text font)
const TR = /[çğşöüÇĞŞÖÜİ]/g;
const precompose = (tex) => tex.replace(TR, (c) => `\\char"${c.codePointAt(0).toString(16).toUpperCase()}{}`);
// a display formula is typeset in inline mode with \displaystyle, so on a phone it wraps after = + ← and after \quad
// instead of running off the screen; outside \text{…} every \quad becomes a place where the line may break
const breakable = (tex) => tex.split(/(\\text\{[^{}]*\})/).map((p, i) => (i % 2 === 0 ? p.replace(/\\(q?quad)(?![a-z])/g, "\\$1\\allowbreak") : p.endsWith(": }") ? `${p}\\allowbreak` : p)).join("");

/** Return the page with every \( … \) and \[ … \] typeset; throws on a TeX error so a broken formula fails the build. */
export function renderTex(html, file = "") {
  let count = 0;
  const warn = console.warn;
  console.warn = () => {}; // "No character metrics for 'ç'": the browser draws it from the fallback font, which is fine
  try {
    const out = html.replace(/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g, (_, display, inline) => {
      count++;
      const tex = decode(display ?? inline);
      try {
        const opts = { displayMode: false, throwOnError: true, strict: "ignore", output: "htmlAndMathml" };
        return display != null ? `<span class="kd">${katex.renderToString(precompose(`\\displaystyle ${breakable(tex)}`), opts)}</span>` : katex.renderToString(precompose(tex), opts);
      } catch (e) {
        throw new Error(`${file}: TeX error in "${tex}": ${e.message}`);
      }
    });
    return count ? out.replace('<link rel="stylesheet" href="css/style.css">', `${CSS}\n<link rel="stylesheet" href="css/style.css">`) : html;
  } finally {
    console.warn = warn;
  }
}

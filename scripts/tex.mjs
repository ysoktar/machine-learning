// Typeset the formulas of a page at build time (the build, the offline copy and the dev server call this), so readers
// get real fractions, sums and subscripts without running KaTeX in the browser. A page with formulas also gets the
// KaTeX stylesheet; its fonts are local, in site/css/katex/. The TeX handling itself is shared with the browser.
import katex from "../site/vendor/katex.min.js";
import { typeset } from "../site/js/lib/tex.js";

const CSS = '<link rel="stylesheet" href="css/katex/katex.min.css">';

/** Return the page with every \( … \) and \[ … \] typeset; throws on a TeX error so a broken formula fails the build. */
export function renderTex(html, file = "") {
  const warn = console.warn;
  console.warn = () => {}; // "No character metrics for 'ç'": the browser draws it from the fallback font, which is fine
  try {
    const [out, count] = typeset(html, katex, file);
    // the practice widgets typeset their solutions in the browser, so their pages need the stylesheet too
    return count || html.includes('data-widget="qbank"') ? out.replace('<link rel="stylesheet" href="css/style.css">', `${CSS}\n<link rel="stylesheet" href="css/style.css">`) : html;
  } finally {
    console.warn = warn;
  }
}

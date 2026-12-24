// Small pages at the addresses of pages that were merged into others, so old bookmarks and shared links keep working.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Old page id → page id (with an optional section) that holds its content now. */
export const MOVED = {
  "final-hazirlik": "exam-final",
  "sample-final": "exam-final#ornek-final",
  "deneme-final": "exam-final#deneme-finali",
  "sample-midterm": "exam-midterm#ornek-ara-sinav",
  "vize-sonrasi": "w8-nn",
  "q-next": "soru-bankasi#bir-sonraki-adim",
  "q-read": "soru-bankasi#tablo-ve-kod-okuma",
  "q-terms": "soru-bankasi#terim-listesi",
  "q-order": "soru-bankasi#siralama-ve-eslestirme",
  "q-words": "soru-bankasi#kelime-havuzu",
};

export function writeRedirects(out) {
  let n = 0;
  for (const [from, to] of Object.entries(MOVED)) for (const lang of ["tr", "en"]) {
    const ext = lang === "en" ? ".en.html" : ".html";
    const [page, hash] = to.split("#");
    if (existsSync(join(out, from + ext))) throw new Error(`${from + ext} still exists; remove it from MOVED`);
    const url = page + ext + (hash ? `#${hash}` : "");
    const text = lang === "en" ? "This page has moved." : "Bu sayfa taşındı.";
    writeFileSync(join(out, from + ext), `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${text}</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${url}"><p>${text} <a href="${url}">${url}</a></p></html>\n`);
    n++;
  }
  return n;
}

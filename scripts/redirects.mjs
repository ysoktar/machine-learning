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

/** GitHub Pages shows 404.html for every unknown address, at any depth, so its links are absolute. */
export function writeNotFound(out, base = "/machine-learning/") {
  writeFileSync(join(out, "404.html"), `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sayfa bulunamadı</title><meta name="robots" content="noindex"><link rel="icon" href="${base}img/favicon.svg" type="image/svg+xml">
<style>:root{color-scheme:light dark}body{font:1.05rem/1.6 system-ui,sans-serif;max-width:34rem;margin:18vh auto 0;padding:0 1.2rem}h1{font-size:1.6rem;margin:0 0 .4rem}a{color:#0e766c}@media(prefers-color-scheme:dark){a{color:#5cc8bb}}</style>
<h1>Bu adreste bir sayfa yok</h1><p>Bağlantı eskimiş ya da yanlış yazılmış olabilir. <a href="${base}index.html">Bütün sayfaların listesine gidin</a>.</p><p lang="en">There is no page at this address. <a href="${base}index.en.html">Go to the list of all pages</a>.</p></html>\n`);
}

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

// The home page: where the reader left off, progress over the twelve weeks, the page cards, and moving the progress
// to another device. Everything is read from this browser's own storage.
import { h, $, store, L } from "./lib/ui.js";

const weekKey = (w) => `check-w${w}${L("", "-en")}`;
/** Keys that are progress (not appearance), for the progress file. */
const PROGRESS = /^(studied:|check-|drill-stats$|termquiz-score$|qb:|last$)/;

export function buildHome(NAV, href) {
  const pages = NAV.flatMap((p) => p.items), weeks = pages.filter((p) => p.week);
  const studied = (id) => store.get(`studied:${id}`, false);
  const resume = $("#resume"), last = store.get("last", null), lastPage = last && pages.find((p) => p.id === last.id);
  const n = weeks.filter((w) => studied(w.id)).length;
  if (lastPage || n) {
    // the next week to study: the first one without a mark
    const next = weeks.find((w) => !studied(w.id));
    const drill = store.get("drill-stats", { ok: 0, all: 0 });
    resume.append(h("div", { class: "resume" },
      lastPage ? h("a", { class: "resume-go", href: href(lastPage.id) + (last.hash ? `#${last.hash}` : "") }, h("span", { class: "small muted" }, L("Kaldığınız yerden devam edin", "Continue where you left off")), h("b", {}, lastPage.title), last.head ? h("span", { class: "small" }, last.head) : null) : null,
      h("div", { class: "resume-sum" },
        h("div", { class: "small" }, L(`12 haftanın ${n} tanesini çalıştınız.`, `You have studied ${n} of the 12 weeks.`), next && next.id !== lastPage?.id ? [" ", L("Sıradaki: ", "Next: "), h("a", { href: href(next.id) }, next.title), "."] : null),
        h("div", { class: "weekbar", role: "img", "aria-label": L(`12 haftanın ${n} tanesi çalışıldı`, `${n} of 12 weeks studied`) }, weeks.map((w) => h("span", { class: studied(w.id) ? "on" : null, title: w.title }))),
        drill.all ? h("div", { class: "small muted" }, L(`Alıştırma üretecinde ${drill.all} sorudan ${drill.ok} tanesi tam doğru.`, `${drill.ok} of ${drill.all} generator questions fully right.`)) : null)));
  }

  const parts = $("#parts");
  for (const p of NAV) {
    const items = p.items.filter((x) => x.id !== "index");
    parts.append(h("h3", { class: "cards-title" }, p.part), h("div", { class: "cards" }, items.map((it) => {
      const ticks = it.week ? store.get(weekKey(it.week), []).length : 0;
      const state = [studied(it.id) ? h("span", { class: "card-done" }, h("span", { class: "ic ic-check", "aria-hidden": "true" }), L("çalışıldı", "studied")) : null, ticks && !studied(it.id) ? h("span", {}, L(`${ticks} madde tamam`, `${ticks} items done`)) : null];
      return h("a", { class: "card", href: href(it.id) },
        it.week || state.some(Boolean) ? h("div", { class: "card-top" }, h("span", {}, it.week ? L(`${it.week}. hafta`, `Week ${it.week}`) : ""), state) : null,
        h("h4", {}, it.title), h("p", {}, it.desc));
    })));
  }

  const msg = h("p", { class: "small", role: "status" });
  const save = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (PROGRESS.test(k)) data[k] = localStorage.getItem(k); }
    const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify({ site: "ml470", data })], { type: "application/json" })), download: L("yapay-ogrenme-ilerleme.json", "machine-learning-progress.json") });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    msg.textContent = L("İlerleme dosyası indirildi. Öteki cihazda bu sayfayı açıp dosyayı yükleyin.", "The progress file was downloaded. Open this page on the other device and load the file.");
  };
  const file = h("input", { type: "file", accept: ".json,application/json", hidden: true });
  file.addEventListener("change", async () => {
    try {
      const { site, data } = JSON.parse(await file.files[0].text());
      const rows = Object.entries(data).filter(([k, v]) => PROGRESS.test(k) && typeof v === "string");
      if (site !== "ml470" || !rows.length) throw new Error("not a progress file");
      for (const [, v] of rows) JSON.parse(v); // every value must be readable before any is written
      for (const [k, v] of rows) localStorage.setItem(k, v);
      location.reload();
    } catch { msg.textContent = L("Bu dosya bu sitenin ilerleme dosyası değil; hiçbir şey değiştirilmedi.", "This is not a progress file of this site; nothing was changed."); }
    file.value = "";
  });
  $("#progress-file").append(h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn", onclick: save }, L("İlerlememi dosyaya kaydet", "Save my progress to a file")),
    h("button", { type: "button", class: "btn", onclick: () => file.click() }, L("Dosyadan yükle", "Load from a file")), file), msg);
}

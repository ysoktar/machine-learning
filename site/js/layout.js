// Site chrome shared by every page: header, navigation, pager, footer, theme, quizzes, "studied" marks, widgets.
// A page only contains its article; <div data-widget="name"> placeholders are filled by js/widgets.js.
import { h, $, $$, store, L, LANG, fitPlots, copyText } from "./lib/ui.js";

// replaced by scripts/build.mjs with the commit date of the deployed version; left as is in the unbuilt site/
const BUILD = "__BUILD_DATE__";

/** Site map: one list of topics for the whole course, then exams and practice. */
const NAV_SRC = [
  { part: "Başlangıç", en: "Getting started", items: [
    { id: "index", title: "Genel bakış", desc: "Dersin akışı, dönem boyunca ve sınavdan önce nasıl çalışılacağı, sitenin kullanımı.", en: "Overview", enDesc: "How the course flows, how to study during the term and before exams, how to use this site." },
    { id: "on-bilgi", title: "Matematik ön bilgisi", desc: "Semboller, log ve üstel, vektör ve iç çarpım, türev ve zincir kuralı, olasılık: elle hesap püf noktalarıyla.", en: "Maths background", enDesc: "Symbols, logs and exponentials, vectors and dot products, derivatives and the chain rule, probability: with tricks for working by hand." },
    { id: "sozluk", title: "Terim ve formül sözlüğü", desc: "Bütün terimler sade Türkçeyle, formüller sembol sembol, aranabilir.", en: "Glossary of terms and formulas", enDesc: "Every term in plain words, every formula symbol by symbol, searchable." },
  ] },
  { part: "Konular", en: "Topics", short: "H1–12", items: [
    { id: "w1-intro", week: 1, title: "Giriş ve temel kavramlar", desc: "T/E/P, öğrenme türleri, hipotez uzayı, Find-S, ezber ve genelleme.", en: "Introduction and basic concepts", enDesc: "T/E/P, types of learning, hypothesis space, Find-S, memorising versus generalizing." },
    { id: "w2-data", week: 2, title: "Veri, öznitelik, değerlendirme", desc: "Kodlama, ölçekleme, PCA, CV, karmaşıklık matrisi, ROC-AUC, regresyon ölçütleri.", en: "Data, features, evaluation", enDesc: "Encoding, scaling, PCA, CV, confusion matrix, ROC-AUC, regression metrics." },
    { id: "w3-knn", week: 3, title: "kNN ve model seçimi", desc: "Kayıp ve risk, kNN, yanlılık-varyans, düzenlileştirme, veri sızıntısı.", en: "kNN and model selection", enDesc: "Loss and risk, kNN, bias-variance, regularization, data leakage." },
    { id: "w4-linear", week: 4, title: "Doğrusal modeller", desc: "En küçük kareler, gradyan inişi, lojistik regresyon, perceptron, softmax.", en: "Linear models", enDesc: "Least squares, gradient descent, logistic regression, perceptron, softmax." },
    { id: "w5-trees", week: 5, title: "Karar ağaçları", desc: "Entropi, bilgi kazancı (ID3), kazanç oranı, Gini, sürekli eşik, budama.", en: "Decision trees", enDesc: "Entropy, information gain (ID3), gain ratio, Gini, continuous thresholds, pruning." },
    { id: "w6-ensembles", week: 6, title: "Topluluk yöntemleri", desc: "Bagging, OOB, rastgele orman, AdaBoost, gradyan artırma, stacking.", en: "Ensemble methods", enDesc: "Bagging, OOB, random forest, AdaBoost, gradient boosting, stacking." },
    { id: "w7-svm", week: 7, title: "Destek vektör makineleri", desc: "Marj, destek vektörleri, elle w ve b, yumuşak marj ve C, çekirdekler.", en: "Support vector machines", enDesc: "Margin, support vectors, w and b by hand, soft margin and C, kernels." },
    { id: "w8-nn", week: 8, title: "Yapay sinir ağları", desc: "XOR, etkinleştirmeler, MLP tasarımı (Boole, bölge), ileri/geri yayılım, Adam.", en: "Neural networks", enDesc: "XOR, activations, MLP design (Boolean, region), forward and backward propagation, Adam." },
    { id: "w9-cnn", week: 9, title: "Derin öğrenme ve CNN", desc: "Eğitim püf noktaları, evrişim hesabı, çıktı boyutu ve parametre sayısı.", en: "Deep learning and CNNs", enDesc: "Training tricks, computing a convolution, output size and parameter count." },
    { id: "w10-seq", week: 10, title: "Diziler, dikkat, Transformer", desc: "RNN, LSTM ve GRU, elle dikkat hesabı, Transformer, gömmeler ve kosinüs, Word2Vec, LLM.", en: "Sequences, attention, Transformer", enDesc: "RNN, LSTM and GRU, attention by hand, Transformer, embeddings and cosine, Word2Vec, LLMs." },
    { id: "w11-unsup", week: 11, title: "Gözetimsiz öğrenme, Naive Bayes", desc: "k-ortalamalar elle, dendrogram, siluet, DBSCAN, GMM/EM, otokodlayıcı, Naive Bayes, anomali tespiti.", en: "Unsupervised learning, Naive Bayes", enDesc: "k-means by hand, dendrogram, silhouette, DBSCAN, GMM/EM, autoencoder, Naive Bayes, anomaly detection." },
    { id: "w12-rl", week: 12, title: "Pekiştirmeli öğrenme", desc: "MDP, değer yinelemesi, Q-öğrenme, ε-greedy, TD ve Monte Carlo, DQN; adillik ve MLOps.", en: "Reinforcement learning", enDesc: "MDP, value iteration, Q-learning, ε-greedy, TD and Monte Carlo, DQN; fairness and MLOps." },
  ] },
  { part: "Alıştırma ve başvuru", en: "Practice and reference", items: [
    { id: "drill", title: "Alıştırma üreteci", desc: "Bütün haftaların hesap kalıplarından sınırsız rastgele soru, cevap denetimi ve adım adım çözüm.", en: "Practice generator", enDesc: "Unlimited random questions from every week's calculation patterns, with answer checking and step-by-step solutions." },
    { id: "soru-bankasi", title: "Soru bankası", desc: "Beş türde numaralı sorular: hesap adımı, tablo ve kod okuma, terim, sıralama ve eşleştirme, boşluk doldurma.", en: "Question bank", enDesc: "Numbered questions of five kinds: calculation steps, reading tables and code, terms, ordering and matching, fill in the blanks." },
    { id: "hyper", title: "Hiperparametre tablosu", desc: "“X artarsa yanlılık, varyans ve aşırı uyum ne olur?” tablosu, alıştırmalı.", en: "Hyperparameter table", enDesc: "The “if X increases, what happens to bias, variance and overfitting?” table, with practice." },
    { id: "cheatsheet", title: "Formül kâğıdı", desc: "Bütün formüller, log₂ ve eˣ tabloları, Türkçe–İngilizce terimler; yazdırılabilir.", en: "Formula sheet", enDesc: "Every formula, log₂ and eˣ tables, Turkish–English terms; printable." },
  ] },
  { part: "Sınavlar", en: "Exams", items: [
    { id: "exam-midterm", title: "Ara sınav", desc: "Kâğıdın biçimi, sık hatalar, cevaplı kısa sorular ve örnek sınavın adım adım çözümü.", en: "Midterm", enDesc: "Format of the paper, common mistakes, short questions with answers and the sample exam solved step by step." },
    { id: "exam-final", title: "Final", desc: "Kâğıdın biçimi, elle çözülecek kalıplar, çözümlü örnek final ve sayaçlı, tam uzunlukta deneme.", en: "Final", enDesc: "Format of the paper, hand-computed patterns, the solved sample final and a full-length practice paper with a timer." },
  ] },
];
export const NAV = NAV_SRC.map((p) => ({ ...p, part: L(p.part, p.en), short: p.short && L(p.short, "W1–12"),
  items: p.items.map((it) => ({ ...it, title: L(it.title, it.en), desc: L(it.desc, it.enDesc) })) }));
const ALL = NAV.flatMap((p) => p.items.map((it) => ({ ...it, part: p.part })));
export const PAGES = ALL;
export const pageInfo = (id) => ALL.find((p) => p.id === id);
// every page has an English copy next to it (test/site.test.mjs checks this)
const file = (id, lang) => (lang === "en" ? `${id}.en.html` : `${id}.html`);
/** Link to a page in the reader's current language. */
export const href = (id) => file(id, LANG);

const LOGO = `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
  <circle cx="6" cy="8" r="3" fill="var(--accent)"/><circle cx="6" cy="20" r="3" fill="var(--accent)"/>
  <circle cx="15" cy="6" r="2.6" fill="var(--text-2)"/><circle cx="15" cy="14" r="2.6" fill="var(--text-2)"/><circle cx="15" cy="22" r="2.6" fill="var(--text-2)"/>
  <circle cx="23.5" cy="14" r="3" fill="var(--accent)"/>
  <path d="M6 8L15 6M6 8L15 14M6 8L15 22M6 20L15 6M6 20L15 14M6 20L15 22M15 6L23.5 14M15 14L23.5 14M15 22L23.5 14" stroke="var(--text-2)" stroke-width="0.9" opacity="0.6"/></svg>`;
const THEME_ICONS = {
  auto: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/></svg>',
  light: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/></svg>',
  dark: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z"/></svg>',
};
const THEME_NAMES = { auto: L("Otomatik", "Auto"), light: L("Açık", "Light"), dark: L("Koyu", "Dark") };
const getTheme = () => store.get("theme-v", "auto");
function setTheme(t) {
  store.set("theme-v", t);
  try { if (t === "auto") localStorage.removeItem("theme"); else localStorage.setItem("theme", t); } catch { /* ignore */ }
  if (t === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", t);
}

/** The theme button and, on Turkish pages, the button that shows or hides the English names in brackets. On a phone they
 * sit at the top of the menu instead of the header, so both places show the same state. */
function buildSettings() {
  const themeBtn = h("button", { class: "icon-btn theme-btn", type: "button", "aria-label": L("Renk teması", "Colour theme") });
  const paint = () => { const t = getTheme(); themeBtn.innerHTML = THEME_ICONS[t] + `<span class="label">${THEME_NAMES[t]}</span>`; themeBtn.title = `${L("Tema", "Theme")}: ${THEME_NAMES[t]}`; };
  themeBtn.addEventListener("click", () => { const o = ["auto", "light", "dark"]; setTheme(o[(o.indexOf(getTheme()) + 1) % 3]); document.dispatchEvent(new Event("settings")); });
  let enBtn = null;
  const paintEn = () => {
    const on = store.get("show-en", true);
    document.documentElement.classList.toggle("hide-en", !on);
    enBtn.setAttribute("aria-pressed", String(on));
    enBtn.title = on ? "Terimlerin yanındaki İngilizce karşılıklar gösteriliyor (gizlemek için tıklayın)" : "Terimlerin İngilizce karşılıkları gizli (göstermek için tıklayın)";
    enBtn.innerHTML = `<span class="en-mark">(en)</span><span class="label">${on ? "Karşılıklar açık" : "Karşılıklar kapalı"}</span>`;
  };
  if (LANG === "tr") {
    enBtn = h("button", { class: "icon-btn en-btn", type: "button" });
    enBtn.addEventListener("click", () => { store.set("show-en", !store.get("show-en", true)); document.dispatchEvent(new Event("settings")); });
  }
  const all = () => { paint(); if (enBtn) paintEn(); };
  document.addEventListener("settings", all);
  all();
  return [enBtn, themeBtn];
}

const showSearch = () => import("./search.js").then((m) => m.openSearch(ALL, href));

function buildHeader() {
  // the language switch opens the same page, at the same section, in the other language
  const id = document.body.dataset.page || "index";
  const other = LANG === "en" ? "tr" : "en";
  const langBtn = h("a", { class: "icon-btn lang-btn", href: file(id, other), lang: other, title: L("Bu sayfayı İngilizce aç", "Open this page in Turkish"),
    onclick: (e) => { e.currentTarget.href = file(id, other) + location.hash; } },
  h("span", { class: "lang-mark" }, other.toUpperCase()), h("span", { class: "label" }, L("English", "Türkçe")));
  const search = h("button", { class: "icon-btn search-btn", type: "button", "aria-label": L("Sitede ara", "Search the site"), title: L("Sitede ara (kısayol: / tuşu)", "Search the site (shortcut: the / key)"), onclick: showSearch },
    h("span", { class: "ic ic-search", "aria-hidden": "true" }), h("span", { class: "label" }, L("Ara", "Search")), h("kbd", { class: "label", "aria-hidden": "true" }, "/"));
  document.addEventListener("keydown", (e) => {
    const typing = e.target.closest?.("input, textarea, select, [contenteditable]");
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); showSearch(); }
  });
  const menu = h("button", { class: "icon-btn menu-btn", type: "button", "aria-label": L("Menüyü aç", "Open the menu"), "aria-expanded": "false" });
  menu.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="1.8"><path d="M2 4.5h14M2 9h14M2 13.5h14"/></svg>';
  menu.addEventListener("click", () => { const open = document.body.classList.toggle("nav-open"); menu.setAttribute("aria-expanded", String(open)); });
  const brand = h("a", { class: "brand", href: href("index") });
  brand.innerHTML = LOGO;
  brand.append(h("span", { class: "brand-title" }, L("Yapay Öğrenme", "Machine Learning")), h("span", { class: "brand-sub" }, L("BİL/YAP 470 · çalışma sitesi", "BİL/YAP 470 · study site")));
  return h("header", { class: "site-header" }, menu, brand, h("div", { class: "header-spacer" }), h("div", { class: "header-actions" }, search, langBtn, buildSettings()));
}

const studiedKey = (id) => `studied:${id}`;
function buildSidebar(current) {
  const nav = h("nav", { class: "sidebar", "aria-label": L("Site", "Site") }, h("div", { class: "side-settings" }, buildSettings()));
  for (const part of NAV) {
    const ol = h("ol");
    for (const it of part.items) {
      const a = h("a", { href: href(it.id) },
        h("span", {}, it.title,
          h("span", { class: "ic ic-check nav-check", role: "img", hidden: !store.get(studiedKey(it.id), false), "data-check": it.id, "aria-label": L("Çalıştım olarak işaretlendi", "Marked as studied"), title: L("Çalıştım olarak işaretlendi", "Marked as studied") })),
        it.week ? h("span", { class: "nav-week" }, `${L("H", "W")}${it.week}`) : null);
      if (it.id === current) a.setAttribute("aria-current", "page");
      ol.append(h("li", {}, a));
    }
    nav.append(h("div", { class: "nav-part" }, h("div", { class: "nav-part-title" }, h("span", {}, part.part), part.short ? h("span", {}, part.short) : null), ol));
  }
  return nav;
}

function buildKicker(info) {
  // only the week number tells the reader where they are; the part name above every title was noise
  if (!info?.week) return null;
  return h("div", { class: "kicker" }, h("span", { class: "chip" }, L(`${info.week}. hafta`, `Week ${info.week}`)));
}
function buildPager(id) {
  const i = ALL.findIndex((p) => p.id === id);
  if (i < 0) return null;
  const prev = ALL[i - 1], next = ALL[i + 1];
  return h("nav", { class: "pager", "aria-label": L("Sayfalar", "Pages") },
    prev ? h("a", { href: href(prev.id) }, h("div", { class: "dir" }, L("← Önceki", "← Previous")), prev.title) : h("span"),
    next ? h("a", { class: "next", href: href(next.id) }, h("div", { class: "dir" }, L("Sonraki →", "Next →")), next.title) : null);
}
function buildFooter() {
  return h("footer", { class: "site-footer" },
    h("p", {}, L("BİL/YAP 470 – BİL 570 Yapay Öğrenme dersi için bir öğrenci tarafından hazırlanmış, resmî olmayan bir çalışma sitesi. ",
        "An unofficial study site made by a student for BİL/YAP 470 – BİL 570 Machine Learning. "),
      L("Ders slaytlarının kendisi burada yok; anlatımlar ve örnekler yeniden yazıldı, bütün sayısal çözümler sitedeki hesaplayıcılarla (ve testlerle) doğrulandı. ",
        "The course slides themselves are not here; the explanations and examples were rewritten, and every numerical solution was checked with the site's calculators (and tests). "),
      L("Kesin bilgi için ders platformunu ve izlenceyi esas alın.", "For authoritative information, go by the course platform and the syllabus.")),
    // the offline copy (scripts/offline.mjs) defines ML470_OFFLINE and has no zip to link to
    globalThis.ML470_OFFLINE ? null : h("p", {}, L("Siteyi telefona uygulama olarak yüklemek ya da bilgisayara indirmek için ", "To install the site on your phone as an app or download it to a computer, see "),
      h("a", { href: `${href("index")}#indir` }, L("ana sayfadaki indirme bölümüne bakın", "the download section on the home page")), "."),
    BUILD.startsWith("__") ? null : h("p", {}, L(`Bu sürüm: ${BUILD}. `, `This version: ${BUILD}. `),
      globalThis.ML470_OFFLINE ? L("İndirilen kopya kendiliğinden güncellenmez; yeni sürüm için zip'i yeniden indirin.", "The downloaded copy does not update itself; download the zip again for a new version.")
        : L("Telefona yüklenen uygulama, internet varken her açılışta yeni sürümü kendiliğinden alır.", "The app installed on a phone picks up the new version by itself whenever it is opened with internet.")));
}

/** "Studied" toggle, under the H1 and again at the end of the page; both and the menu change together (stored per browser). */
function buildStudied(id) {
  const c = h("input", { type: "checkbox", class: "studied-in", checked: store.get(studiedKey(id), false) });
  c.addEventListener("change", () => {
    store.set(studiedKey(id), c.checked);
    for (const x of $$(".studied-in")) x.checked = c.checked;
    for (const x of $$(`[data-check="${id}"]`)) x.hidden = !c.checked;
  });
  return h("label", { class: "studied" }, c, L("Bu sayfayı çalıştım", "I have studied this page"));
}

/** A link sign next to every section heading: it puts the section's address in the address bar and on the clipboard. */
function addHeadingLinks(content) {
  for (const hd of $$(":scope > h2[id], :scope > h3[id]", content)) {
    const a = h("a", { class: "hd-link", href: `#${hd.id}`, "aria-label": L("Bu bölümün bağlantısını kopyala", "Copy the link to this section"), title: L("Bu bölümün bağlantısını kopyala", "Copy the link to this section") }, "#");
    a.addEventListener("click", () => copyText(new URL(`#${hd.id}`, location.href).href, a));
    hd.append(a);
  }
}

/** Remember the page and section being read; the home page offers to continue there (js/home.js). */
function rememberPlace(id, content) {
  const heads = $$(":scope > h2[id]", content);
  const save = () => {
    const cur = heads.filter((x) => x.getBoundingClientRect().top < innerHeight * 0.4).pop();
    store.set("last", { id, hash: cur?.id || "", head: cur ? tocText(cur) : "" });
  };
  let timer = 0;
  addEventListener("scroll", () => { clearTimeout(timer); timer = setTimeout(save, 400); }, { passive: true });
  save();
}

/** On paper nothing can be opened, so every closed box is opened for printing; the colours are those of the light theme.
 * Both go back afterwards. */
function openForPrint() {
  let opened = [];
  addEventListener("beforeprint", () => { opened = $$("main details:not([open])"); for (const d of opened) d.open = true; document.documentElement.setAttribute("data-theme", "light"); });
  addEventListener("afterprint", () => { for (const d of opened) d.open = false; opened = []; setTheme(getTheme()); });
}

/**
 * Quizzes: <div class="quiz" data-answer="2"><p>Soru</p><ol><li data-why="…">…</li>…</ol><div class="explain">…</div></div>
 */
export function enhanceQuizzes(root = document) {
  let number = $$(".quiz[data-ready]", root).length;
  const all = $$(".quiz:not([data-ready])", root);
  for (const q of all) {
    number++;
    q.dataset.ready = "1";
    const answer = Number(q.dataset.answer);
    const items = $$(":scope > ol > li", q);
    const explain = $(":scope > .explain", q);
    const question = q.querySelector(":scope > p, :scope > .q");
    const extra = $$(":scope > table, :scope > .table-wrap, :scope > pre", q);
    const opts = h("div", { class: "quiz-options" });
    const fb = h("div", { class: "quiz-feedback", "aria-live": "polite" });
    const buttons = [];
    const letter = (i) => "ABCDEFG"[i];
    const finish = (revealed) => {
      for (const x of buttons) { x.disabled = true; x.classList.remove("wrong"); }
      buttons[answer - 1].classList.add("correct");
      const list = items.map((li, i) => (li.dataset.why ? `<li class="${i + 1 === answer ? "ok" : "no"}"><strong>${letter(i)}</strong> ${i + 1 === answer ? "✓" : "✗"} ${li.dataset.why}</li>` : "")).join("");
      fb.innerHTML = `<span class="verdict ${revealed ? "no" : "ok"}">${revealed ? L(`Doğru cevap: ${letter(answer - 1)}.`, `Correct answer: ${letter(answer - 1)}.`) : L("Doğru.", "Correct.")}</span> ${explain ? explain.innerHTML : ""}` + (list ? `<ul class="quiz-whys">${list}</ul>` : "");
      // figures or widgets inside an explanation are mounted when the explanation is shown
      if (fb.querySelector("[data-widget]")) import("./widgets.js").then((m) => m.mountAll(fb));
    };
    items.forEach((li, i) => {
      const b = h("button", { type: "button" }, h("span", { class: "opt-letter" }, letter(i)), h("span", { html: li.innerHTML }));
      buttons.push(b);
      b.addEventListener("click", () => {
        const ok = i + 1 === answer;
        const first = !q.dataset.tried;
        q.dataset.tried = "1";
        q.dispatchEvent(new CustomEvent("quizanswer", { bubbles: true, detail: { correct: ok, firstTry: first } }));
        if (ok) { finish(false); return; }
        for (const x of buttons) x.classList.remove("wrong");
        b.classList.add("wrong");
        fb.replaceChildren(h("span", { class: "verdict no" }, L("Yanlış.", "Wrong.")), " ", h("span", { html: li.dataset.why || L("Bu seçenek doğru değil.", "This option is not correct.") }), " ",
          h("button", { type: "button", class: "link-btn", onclick: () => finish(true) }, L("Cevabı göster", "Show the answer")));
      });
      opts.append(b);
    });
    q.replaceChildren(h("div", { class: "quiz-label" }, L("Soru ", "Question ") + number), question ? h("div", { class: "quiz-q", html: question.innerHTML }) : "", ...extra, opts, fb);
  }
  // running score when a page has several quizzes
  if (all.length >= 3 && !$(".score-box", root)) {
    let right = 0, done = 0;
    const box = h("div", { class: "score-box", hidden: true });
    root.addEventListener("quizanswer", (e) => {
      if (!e.detail.firstTry) return;
      done++; if (e.detail.correct) right++;
      box.hidden = false;
      box.textContent = L(`İlk denemede doğru: ${right} / ${done} (sayfada ${all.length} soru)`, `Right on the first try: ${right} / ${done} (${all.length} questions on the page)`);
    });
    root.append(box);
  }
}

const slug = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bolum";
const tocText = (hd) => (hd.dataset.toc || [...hd.childNodes].filter((n) => !n.classList?.contains("hd-link")).map((n) => n.textContent).join("")).replace(/\s+/g, " ").trim();

/**
 * In-page navigation, built after the widgets are mounted:
 *   - "Bu sayfada" under the introduction (the page's sections)
 *   - "Bu bölümde" at the start of a section with several sub-sections
 *   - a table of contents that stays in view: a right-hand column on wide screens, a bar under the header otherwise;
 *     the section being read is highlighted and its sub-sections open
 */
function buildPageNav(content, id) {
  const all = $$(":scope > h2, :scope > h3", content);
  const used = new Set($$("[id]").map((e) => e.id));
  for (const hd of all) {
    if (hd.id) continue;
    const base = slug(tocText(hd));
    let s = base, k = 2;
    while (used.has(s)) s = `${base}-${k++}`;
    hd.id = s; used.add(s);
  }
  const tree = [];
  for (const hd of all) {
    if (hd.tagName === "H2") tree.push({ hd, subs: [] });
    else if (tree.length) tree[tree.length - 1].subs.push(hd);
  }
  if (id === "index" || tree.length < 3) return;
  const link = (hd, cls) => h("a", { href: `#${hd.id}`, class: cls || null, "data-target": hd.id }, tocText(hd));

  if (!$(".page-toc", content)) {
    const toc = h("details", { class: "page-toc", "aria-label": L("Bu sayfada", "On this page") }, h("summary", { class: "page-toc-title" }, L(`Bu sayfada: ${tree.length} bölüm`, `On this page: ${tree.length} sections`)),
      h("ol", {}, tree.map((t) => h("li", {}, link(t.hd)))));
    ($(":scope > .studied", content) || $(":scope > .lead", content) || $(":scope > h1", content)).after(toc);
  }
  for (const t of tree) {
    if (t.subs.length < 3 || t.hd.nextElementSibling?.classList.contains("section-toc")) continue;
    t.hd.after(h("nav", { class: "section-toc", "aria-label": `${tocText(t.hd)}: ${L("bu bölümde", "in this section")}` }, h("span", { class: "page-toc-title" }, L("Bu bölümde", "In this section")), t.subs.map((s) => link(s))));
  }

  const info = pageInfo(id);
  const i = ALL.findIndex((p) => p.id === id);
  const prev = ALL[i - 1], next = ALL[i + 1];
  const top = () => h("a", { href: "#", class: "toc-top", onclick: (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } }, L("↑ Sayfanın başı", "↑ Top of the page"));
  const railPager = () => h("nav", { class: "toc-pager", "aria-label": L("Önceki ve sonraki sayfa", "Previous and next page") },
    prev ? h("a", { href: href(prev.id), class: "prev" }, h("span", { class: "dir" }, L("← Önceki", "← Previous")), h("span", {}, prev.title)) : null,
    next ? h("a", { href: href(next.id), class: "next" }, h("span", { class: "dir" }, L("Sonraki →", "Next →")), h("span", {}, next.title)) : null);
  const makeList = () => h("ol", { class: "toc-list" }, tree.map((t) => {
    const li = h("li", { "data-section": t.hd.id });
    const row = h("div", { class: "toc-row" }, link(t.hd, "toc-h2"));
    if (t.subs.length) {
      const chev = h("button", { type: "button", class: "toc-chev", "aria-label": `${tocText(t.hd)}: ${L("alt başlıkları aç/kapat", "show or hide subsections")}`, "aria-expanded": "false" }, h("span", { "aria-hidden": "true" }, "▸"));
      chev.addEventListener("click", (e) => { e.stopPropagation(); li.dataset.user = li.classList.contains("open") ? "closed" : "open"; spy(); });
      row.append(chev);
      li.append(row, h("ol", { class: "toc-subs" }, t.subs.map((s) => h("li", {}, link(s, "toc-h3")))));
    } else li.append(row);
    return li;
  }));
  const rail = h("aside", { class: "toc-rail", "aria-label": L("İçindekiler", "Contents") },
    info ? h("div", { class: "toc-rail-head" }, info.week ? h("span", { class: "toc-rail-ch" }, L(`${info.week}. hafta`, `Week ${info.week}`)) : null, h("span", { class: "toc-rail-title" }, info.title)) : null,
    h("div", { class: "page-toc-title" }, L("İçindekiler", "Contents")), makeList(), top(), railPager());
  const main = content.closest(".main");
  main.classList.add("has-rail");
  main.append(rail);

  const label = h("span", { class: "toc-current" });
  const toggle = h("button", { type: "button", class: "toc-toggle", "aria-expanded": "false" }, h("span", { class: "toc-bar-title" }, L("Bu sayfada", "On this page")), label, h("span", { class: "toc-caret", "aria-hidden": "true" }, "▾"));
  const panel = h("div", { class: "toc-panel", hidden: true }, makeList(), top(), railPager());
  const bar = h("div", { class: "toc-bar" }, toggle, panel);
  const setOpen = (open) => { panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
  toggle.addEventListener("click", () => { setOpen(panel.hidden); if (!panel.hidden) spy(); });
  panel.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".toc-bar")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  document.body.append(bar);

  const offset = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) + 64;
  let ticking = false;
  const follow = (box) => {
    const active = $$("a.current", box).pop();
    if (!active || box.scrollHeight <= box.clientHeight) return;
    const r = active.getBoundingClientRect(), rr = box.getBoundingClientRect();
    if (r.top < rr.top + 30 || r.bottom > rr.bottom - 30) box.scrollTop += r.top - rr.top - rr.height / 2;
  };
  function spy() {
    ticking = false;
    const lim = offset();
    let cur = null, curSub = null;
    for (const t of tree) if (t.hd.getBoundingClientRect().top <= lim) { cur = t; curSub = null; for (const s of t.subs) if (s.getBoundingClientRect().top <= lim) curSub = s; }
    for (const list of [rail, panel]) {
      for (const li of $$(":scope .toc-list > li", list)) {
        const reading = !!cur && li.dataset.section === cur.hd.id;
        const open = li.dataset.user === "open" || (reading && li.dataset.user !== "closed");
        li.classList.toggle("open", open);
        li.querySelector(".toc-chev")?.setAttribute("aria-expanded", String(open));
        if (!reading && li.dataset.user === "closed") delete li.dataset.user;
      }
      for (const a of $$("a[data-target]", list)) a.classList.toggle("current", a.dataset.target === (curSub || cur?.hd)?.id || (a.dataset.target === cur?.hd.id && a.classList.contains("toc-h2")));
    }
    label.textContent = cur ? tocText(curSub || cur.hd) : "";
    bar.classList.toggle("show", window.scrollY > 280);
    follow(rail);
    if (!panel.hidden) follow(panel);
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();
}


/** "How to study this page" box: the order to follow and what the coloured boxes mean. */
const HOWTO_TR = {
  week: {
    title: "<span class='ic ic-book' aria-hidden='true'></span>Bu sayfa nasıl çalışılır?",
    steps: [
      "<b><span class='ic ic-target' aria-hidden='true'></span>Sınav haritasına</b> 1 dakika göz atın: bu haftadan ne sorulduğunu ve puanın nereden geldiğini söyler. Terimleri henüz bilmiyorsanız sorun değil.",
      "Bölümleri <b>yukarıdan aşağı</b> okuyun. Her bölüm sarı bir <b><span class='ic ic-idea' aria-hidden='true'></span>sezgi</b> kutusuyla başlar; önce fikri anlayın, formül sonra gelir.",
      "Her formülün altındaki <b>“Nasıl okunur?”</b> satırları sembolleri tek tek açıklar. Altı <span class=\"term-demo\">noktalı çizili</span> bir kelimeye takılırsanız üzerine gelin ya da dokunun; kısa tanımı açılır.",
      "Mor çerçeveli <b><span class='ic ic-guide' aria-hidden='true'></span>araç kılavuzunu</b> okuyup aracı kullanın. “Şunu deneyin” adımlarını yapın ve “Ne görmelisiniz?” cümlesinde yazanı araçta kendiniz gözleyin.",
      "<b><span class='ic ic-try' aria-hidden='true'></span>Hemen dene</b> sorularını cevabı açmadan çözün; yapamazsanız bir önceki paragrafa dönün.",
      "<b><span class='ic ic-recipe' aria-hidden='true'></span>Tarif</b> kutuları sınavda kâğıda neyi hangi sırayla yazacağınızı gösterir; sınav tipi problemleri bu tariflerle çözün.",
      "Son olarak <b>sık hatalar</b> listesine bakın ve <b>sınama sorularını</b> çözün. Sağdaki içindekiler sayfada nerede olduğunuzu gösterir. Bitirince en üstteki “Bu sayfayı çalıştım” kutusunu işaretleyin.",
    ],
  },
  exam: {
    title: "<span class='ic ic-book' aria-hidden='true'></span>Bu sayfa nasıl kullanılır?",
    steps: [
      "Önce soruyu kâğıtta süre tutarak kendiniz çözün, sonra çözümü açıp adım adım karşılaştırın.",
      "Takıldığınız her adımın yanında ilgili haftanın sayfasına bağlantı var: oradaki <span class='ic ic-idea' aria-hidden='true'></span>sezgi ve <span class='ic ic-recipe' aria-hidden='true'></span>tarif kutularına dönün.",
      "Çözüm içindeki araçlar aynı veriyle hazır gelir: bir sayıyı değiştirip sonucun nasıl değiştiğine bakın.",
    ],
  },
  tool: {
    title: "<span class='ic ic-book' aria-hidden='true'></span>Bu sayfa nasıl kullanılır?",
    steps: [
      "Aracın üstündeki <span class='ic ic-guide' aria-hidden='true'></span>kutusunu okuyun; aracın ne yaptığını ve neyi denemeniz gerektiğini söyler.",
      "Cevabı önce kendiniz bulun, sonra denetleyin. Yanlışsa çözümü açmadan bir kez daha deneyin.",
      "Bir türde üst üste 3 doğru yaptıysanız o konu hazırdır; zayıf olduğunuz türe geçin.",
    ],
  },
};
const HOWTO_EN = {
  week: {
    title: "<span class='ic ic-book' aria-hidden='true'></span>How to study this page",
    steps: [
      "Spend a minute on the <b><span class='ic ic-target' aria-hidden='true'></span>exam map</b>: it says what is asked from this week and where the points come from. It is fine if you do not know the terms yet.",
      "Read the sections <b>from top to bottom</b>. Each one starts with a yellow <b><span class='ic ic-idea' aria-hidden='true'></span>intuition</b> box: understand the idea first, the formula comes after.",
      "The <b>“How to read it”</b> lines under each formula explain the symbols one by one. If a <span class=\"term-demo\">dotted</span> word stops you, hover over it or tap it to see a short definition.",
      "Read the purple-framed <b><span class='ic ic-guide' aria-hidden='true'></span>tool guide</b> and use the tool: do the “Try this” steps and check the “What should you see?” sentence for yourself.",
      "Solve the <b><span class='ic ic-try' aria-hidden='true'></span>Try it now</b> questions without opening the answer; if you cannot, go back one paragraph.",
      "The <b><span class='ic ic-recipe' aria-hidden='true'></span>Recipe</b> boxes tell you step by step what to write on paper in the exam; solve the exam-style problems with them.",
      "Finally go through the <b>common mistakes</b> list and the <b>check questions</b>. The contents on the right show where you are; when you finish, tick “I have studied this page”.",
    ],
  },
  exam: {
    title: "<span class='ic ic-book' aria-hidden='true'></span>How to use this page",
    steps: [
      "Solve the question on paper yourself first (time it), then open the solution and compare step by step.",
      "Next to the steps there are links to the week's page: go back to the <span class='ic ic-idea' aria-hidden='true'></span>intuition and <span class='ic ic-recipe' aria-hidden='true'></span>recipe boxes there.",
      "The tools inside a solution come loaded with the same data: change a number and see how the result changes.",
    ],
  },
  tool: {
    title: "<span class='ic ic-book' aria-hidden='true'></span>How to use this page",
    steps: [
      "Read the <span class='ic ic-guide' aria-hidden='true'></span>box above the tool: it says what the tool does and what to try.",
      "Find your answer yourself first, then check it; if it is wrong, try once more before opening the solution.",
      "Three right answers in a row on one type means that topic is ready; move to your weakest type.",
    ],
  },
};
const HOWTO = LANG === "en" ? HOWTO_EN : HOWTO_TR;
const HOWTO_KIND = { "exam-midterm": "exam", "exam-final": "exam", drill: "tool", hyper: "tool" };
function buildHowto(id, info) {
  const kind = HOWTO_KIND[id] || (info?.week ? "week" : null);
  if (!kind) return null;
  const k = HOWTO[kind];
  const open = store.get("howto-open-" + kind, false);
  const d = h("details", { class: "howto", open }, h("summary", { html: k.title }), h("ol", {}, k.steps.map((st) => h("li", { html: st }))));
  d.addEventListener("toggle", () => store.set("howto-open-" + kind, d.open));
  return d;
}

/**
 * The top of a week page used to be a wall of boxes before the first section. Keep the five-sentence summary open
 * right under the title; fold "what is asked in the exam", "where this week comes from" and "how this page works"
 * into one row of closed boxes the reader opens on demand.
 */
function compactIntro(content, howto) {
  const anchor = $(":scope > .studied", content) || $(":scope > .lead", content);
  if (!anchor) return;
  const essence = $(":scope > .essence", content);
  if (essence) anchor.after(essence);
  const fold = (el, title, cls) => {
    if (!el) return null;
    const d = h("details", { class: "pre " + cls }, h("summary", {}, title));
    d.append(...[...el.childNodes].filter((n) => !(n.classList && (n.classList.contains("callout-title") || n.classList.contains("bridge-title")))));
    el.replaceWith(d);
    return d;
  };
  const exam = fold($(":scope > .callout.exam", content), L("Sınavda bu haftadan ne çıkar?", "What the exam asks from this week"), "pre-exam");
  const bridge = fold($(":scope > .bridge", content), L("Nereden geldik, nereye gidiyoruz?", "Where we came from, where we are going"), "pre-bridge");
  const row = h("div", { class: "pre-row" });
  for (const d of [bridge, exam, howto]) if (d) { d.classList.add("pre"); row.append(d); }
  (essence || anchor).after(row);
  const words = $(":scope > .words", content);
  if (words) row.after(words);
  // opening one box widens it to the full row; the others stay compact
  row.addEventListener("toggle", () => row.classList.toggle("has-open", !![...row.children].some((d) => d.open)), true);
}

/** "Words you will learn here": every glossary term taught this week, generated so no week falls behind. */
async function buildWords(content, week) {
  const { TERMS } = await import("./glossary-data.js");
  const terms = TERMS.filter((t) => t.week === week).sort((a, b) => a.term.localeCompare(b.term, "tr"));
  if (!terms.length) return;
  const old = $(":scope > .words", content);
  const box = h("div", { class: "words" },
    h("div", { class: "words-title" }, L(`Bu hafta öğreneceğiniz ${terms.length} terim`, `${terms.length} terms you learn this week`), h("span", { class: "words-hint" }, L(" · tanım için üzerine gelin, sözlük için tıklayın", " · hover for the definition, click for the glossary"))),
    h("div", { class: "words-list" }, terms.map((t) => LANG === "en"
      ? h("a", { href: `${href("sozluk")}#${t.id}`, class: "word-chip no-gl", title: t.defEn || t.def }, t.en || t.term)
      : h("a", { href: `sozluk.html#${t.id}`, class: "word-chip no-gl", title: `${t.def}${t.en ? ` (${t.en})` : ""}` }, t.term, t.en ? h("span", { class: "en-tag" }, t.en) : null))));
  if (old) old.replaceWith(box);
  else ($(":scope > .pre-row", content) || $(":scope > .essence", content) || $(":scope > .lead", content))?.after(box);
}

/** Colour Python in <pre class="code"> blocks: comments, strings, numbers, keywords, function calls. */
const PY_KW = new Set("import from as for in if elif else while def class return with lambda not and or is None True False pass break continue yield try except raise global".split(" "));
function highlightCode(root) {
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  for (const pre of $$("pre.code", root)) {
    if (pre.dataset.hl) continue;
    const src = pre.textContent, out = [];
    const re = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?(?:e-?\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|([\s\S])/g;
    let m;
    while ((m = re.exec(src))) {
      const [t, com, str, num, call, word] = m;
      if (com) out.push(`<span class="tok-c">${esc(com)}</span>`);
      else if (str) out.push(`<span class="tok-s">${esc(str)}</span>`);
      else if (num) out.push(`<span class="tok-n">${num}</span>`);
      else if (call) out.push(`<span class="${PY_KW.has(call) ? "tok-k" : "tok-f"}">${call}</span>`);
      else if (word) out.push(PY_KW.has(word) ? `<span class="tok-k">${word}</span>` : word);
      else out.push(esc(t));
    }
    pre.innerHTML = out.join("");
    pre.dataset.hl = "1";
  }
}

async function init() {
  const id = document.body.dataset.page || "index";
  const info = pageInfo(id);
  const main = $("main");
  main.classList.add("main");
  main.id = "content";
  const content = $(".content", main);
  const h1 = $("h1", content);
  const kicker = buildKicker(info);
  if (h1 && kicker) h1.before(kicker);
  if (h1 && id !== "index") ($(":scope > .lead", content) || h1).after(buildStudied(id));
  const howto = buildHowto(id, info);
  if (howto) ($(":scope > .studied", content) || h1).after(howto);
  if (info?.week) compactIntro(content, howto);
  const pager = buildPager(id);
  if (id !== "index") content.append(h("div", { class: "page-end" }, buildStudied(id)));
  if (pager) content.append(pager);
  content.append(buildFooter());
  const layout = h("div", { class: "layout" }, buildSidebar(id));
  main.replaceWith(layout);
  layout.append(main);
  document.body.prepend(h("a", { class: "skip-link", href: "#content" }, L("İçeriğe geç", "Skip to content")), buildHeader(), h("div", { class: "scrim", onclick: () => document.body.classList.remove("nav-open") }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("nav-open"); });
  for (const b of $$("[data-print]", content)) b.addEventListener("click", () => print());
  // English pages link to the Turkish file names; point each link at the English copy where one exists
  if (LANG === "en") for (const a of $$("a[href]", content)) {
    const m = a.getAttribute("href").match(/^([\w-]+)\.html(#.*)?$/);
    if (m && pageInfo(m[1])) a.setAttribute("href", `${m[1]}.en.html${m[2] || ""}`);
  }
  if (id === "index") (await import("./home.js")).buildHome(NAV, href);
  enhanceQuizzes(content);
  highlightCode(content);
  if ($("[data-widget]", content)) {
    const { mountAll } = await import("./widgets.js");
    mountAll(content);
  }
  fitPlots(content);
  if (info?.week) await buildWords(content, info.week);
  // English pages match the English term names and show the English definitions (glossary.js)
  if (id !== "sozluk") {
    const { annotateTerms, installTermPopover } = await import("./glossary.js");
    annotateTerms(content, info?.week || 0, id);
    installTermPopover();
  }
  buildPageNav(content, id);
  addHeadingLinks(content);
  openForPrint();
  const cur = $(".sidebar [aria-current]"), side = $(".sidebar");
  if (cur && side) side.scrollTop = Math.max(0, cur.offsetTop - side.clientHeight / 2);
  if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
  if (id !== "index") rememberPlace(id, content);
}

// A page may load this module a second time under another URL (an inline <script> importing NAV); build the page only once.
if (!window.__layoutDone) { window.__layoutDone = true; init(); }

// Installed app (Add to Home screen): the service worker exists only in the built site (scripts/sw.mjs) and needs https
// or localhost; the file:// offline copy skips it.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
// Chrome on Android offers installation through this event; the home page's install button uses it when it fires.
let installEvent = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); installEvent = e;
  const btn = document.getElementById("install-app");
  if (btn) btn.hidden = false;
});
document.addEventListener("click", async (e) => {
  if (!e.target.closest("#install-app") || !installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice;
  installEvent = null; e.target.closest("#install-app").hidden = true;
});

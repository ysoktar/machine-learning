// Interactive widgets. A page places <div data-widget="name" data-…></div>; mountAll() replaces each one.
// Every number shown here comes from lib/ml.js, which is unit-tested against the course's worked examples.
import { h, $, $$, table, frame, num, select, checkbox, button, area, parseNums, parseRows, errorBox, store, parseBits, parsePosNeg, parseLabels, readNumber, L, LANG } from "./lib/ui.js";
import * as ml from "./lib/ml.js";
import { scatter, lines } from "./lib/plot.js";
import { figure } from "./figures.js";
import * as I from "./interactive.js";
import { GUIDE, GUIDE_EN } from "./guides.js";
import { TERMS } from "./glossary-data.js";
import { qbank } from "./qbank.js";

const f = ml.fmt;
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
const sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]).replace("-", "⁻");
const pm = (v) => `${v < 0 ? "−" : "+"} ${f(Math.abs(v))}`;   // "+ 2" / "− 2" instead of "+ −2"
const par = (v) => (v < 0 ? `(${f(v)})` : f(v));
const sub = (n) => String(n).replace(/\d/g, (d) => SUB[d]);

const f2 = (x) => ml.fmt(x, 2);
const tag = (t) => h("span", { class: "tag " + t }, t);
const signTxt = (y) => (y > 0 ? "+1" : "−1");
/** "a·x₁ + b·x₂ + c" with proper signs. */
const lin = (w, b) => { const t = w.map((c, i) => [c, `x${"₁₂₃₄"[i]}`]).filter(([c]) => Math.abs(c) > 1e-12).map(([c, x], k) => `${c < 0 ? (k ? " − " : "−") : k ? " + " : ""}${Math.abs(Math.abs(c) - 1) < 1e-12 ? "" : f(Math.abs(c))}${x}`).join(""); return `${t}${b < 0 ? " − " : " + "}${f(Math.abs(b))}`; };
const vec = (v, d = 3) => `(${v.map((x) => f(x, d)).join(", ")})`;
const W = {};
W.fig = (ds) => figure(ds);

export function mountAll(root) {
  for (const el of $$("[data-widget]", root)) {
    const make = W[el.dataset.widget];
    if (!make) { el.replaceWith(errorBox(L(`Bilinmeyen araç: ${el.dataset.widget}`, `Unknown tool: ${el.dataset.widget}`))); continue; }
    try {
      const made = make(el.dataset, el);
      const g = (LANG === "en" ? GUIDE_EN : GUIDE)[el.dataset.widget];
      const bodyEl = made.querySelector?.(":scope > .widget-body");
      if (g && bodyEl && el.dataset.guide !== "off") {
        // one sentence always visible; the try-this list and the takeaway fold away until asked for
        bodyEl.prepend(h("div", { class: "guide-lite" },
          h("p", {}, h("span", { class: "ic ic-guide", "aria-hidden": "true" }), " ", g.what),
          g.tryit?.length || g.see ? h("details", { class: "guide" }, h("summary", {}, L("Ne denemeli, ne görmeli?", "What to try, what to see")),
            g.tryit?.length ? h("ol", {}, g.tryit.map((t) => h("li", {}, t))) : null,
            g.see ? h("p", { class: "see" }, h("b", {}, L("Ne görmelisiniz? ", "What should you see? ")), g.see) : null) : null));
      }
      el.replaceWith(made);
    } catch (e) { console.error(e); el.replaceWith(errorBox(L("Araç yüklenemedi: ", "The tool could not load: ") + e.message)); }
  }
}

/** Re-run `render` whenever any input inside `body` changes. */
function live(body, render) {
  const run = () => { try { render(); } catch (e) { console.error(e); } };
  body.addEventListener("input", (e) => { if (!e.target.closest(".out")) run(); });
  body.addEventListener("change", (e) => { if (!e.target.closest(".out")) run(); });
  queueMicrotask(run);
  return run;
}
/** replaceChildren that skips null/false (conditional parts). */
const put = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false && k !== ""));
const outBox = () => h("div", { class: "out", "aria-live": "polite" });
function cmTable({ TP, FP, FN, TN }) {
  return h("table", { class: "cm" },
    h("tr", {}, h("th", {}), h("th", {}, L("Tahmin +", "Predicted +")), h("th", {}, L("Tahmin −", "Predicted −"))),
    h("tr", {}, h("th", {}, L("Gerçek +", "Actual +")), h("td", { class: "d" }, `TP = ${TP}`), h("td", { class: "o" }, `FN = ${FN}`)),
    h("tr", {}, h("th", {}, L("Gerçek −", "Actual −")), h("td", { class: "o" }, `FP = ${FP}`), h("td", { class: "d" }, `TN = ${TN}`)));
}
function metricRows(m, c) {
  return table(L(["Ölçüt", "Formül", "Hesap", "Değer"], ["Metric", "Formula", "Calculation", "Value"]), [
    ["Accuracy", "(TP+TN)/n", `(${c.TP}+${c.TN})/${m.n}`, { v: f(m.accuracy), cls: "num" }],
    ["Precision", "TP/(TP+FP)", `${c.TP}/(${c.TP}+${c.FP})`, { v: f(m.precision), cls: "num" }],
    ["Recall (TPR)", "TP/(TP+FN)", `${c.TP}/(${c.TP}+${c.FN})`, { v: f(m.recall), cls: "num" }],
    ["Specificity", "TN/(TN+FP)", `${c.TN}/(${c.TN}+${c.FP})`, { v: f(m.specificity), cls: "num" }],
    ["F1", "2TP/(2TP+FP+FN)", `${2 * c.TP}/(${2 * c.TP}+${c.FP}+${c.FN})`, { v: f(m.f1), cls: "num" }],
    ["FPR", "FP/(FP+TN)", `${c.FP}/(${c.FP}+${c.TN})`, { v: f(m.fpr), cls: "num" }],
  ]);
}
/** "x1 x2 label [name]" lines -> points with y in {+1,-1} (accepts + - 1 -1 evet hayır). */
function parsePoints(text, { dims = 2, named = true } = {}) {
  const rows = parseRows(text);
  return rows.map((r, i) => {
    const x = r.slice(0, dims).map(Number);
    if (x.some((v) => !Number.isFinite(v))) throw new Error(L(`${i + 1}. satır: sayı bekleniyordu`, `line ${i + 1}: a number was expected`));
    const lab = (r[dims] ?? "").toLowerCase();
    const y = ["+", "+1", "1", "evet", "e", "yes", "pos"].includes(lab) ? 1 : ["-", "−", "-1", "−1", "0", "hayır", "h", "no", "neg"].includes(lab) ? -1 : NaN;
    if (Number.isNaN(y)) throw new Error(L(`${i + 1}. satır: etiket + ya da − olmalı`, `line ${i + 1}: the label must be + or −`));
    return { x, y, name: named ? r[dims + 1] || (rows.length <= 26 ? String.fromCharCode(65 + i) : "p" + (i + 1)) : undefined };
  });
}
const bounds = (pts, pad = 0.15, extra = []) => {
  const xs = [...pts.map((p) => p.x[0]), ...extra.map((e) => e[0])], ys = [...pts.map((p) => p.x[1]), ...extra.map((e) => e[1])];
  let [a, b] = [Math.min(...xs), Math.max(...xs)], [c, d] = [Math.min(...ys), Math.max(...ys)];
  const sx = (b - a || 1) * pad, sy = (d - c || 1) * pad;
  return { xlim: [a - sx, b + sx], ylim: [c - sy, d + sy] };
};

// ======================================================================= week 1
W.hypspace = () => {
  const { el, body } = frame(L("Hipotez uzayını say: VE'li kısıtlar (EnjoySport dili)", "Count the hypothesis space: conjunctive constraints (the EnjoySport language)"));
  const inp = h("input", { type: "text", value: "3 2 2 2 2 2", style: { width: "14rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("Her özniteliğin değer sayısı: ", "Number of values of each feature: "), inp)), h("p", { class: "field-hint" }, L("Boşlukla ayırın. EnjoySport: Gökyüzü 3, diğer beş öznitelik 2 değerli.", "Separate with spaces. EnjoySport: Sky has 3 values, the other five features 2.")), out);
  live(body, () => {
    const v = parseNums(inp.value).filter((x) => x >= 1);
    if (!v.length) { put(out, errorBox(L("En az bir sayı girin.", "Enter at least one number."))); return; }
    const inst = v.reduce((a, b) => a * b, 1);
    const sem = 1 + v.reduce((a, b) => a * (b + 1), 1);
    const syn = v.reduce((a, b) => a * (b + 2), 1);
    put(out, table(L(["Ne sayılıyor?", "Hesap", "Sonuç"], ["What is counted?", "Calculation", "Result"]), [
      [L("Örnek (gün) sayısı", "Number of examples (days)"), v.join(" · "), { v: inst.toLocaleString("en-US"), cls: "num" }],
      [L("Sözdizimsel hipotez (değer, ?, Ø)", "Syntactic hypotheses (value, ?, Ø)"), v.map((x) => `(${x}+2)`).join(" · "), { v: syn.toLocaleString("en-US"), cls: "num" }],
      [L("Anlamca farklı hipotez", "Semantically distinct hypotheses"), `1 + ${v.map((x) => `(${x}+1)`).join(" · ")}`, { v: sem.toLocaleString("en-US"), cls: "num" }],
      [L("Olası bütün kavramlar (evet/hayır etiketlemeleri)", "All possible concepts (yes/no labellings)"), `2${sup(inst)}`, { v: inst <= 60 ? (2 ** inst).toLocaleString("en-US") : `2${sup(inst)} ≈ 10${sup(Math.round(inst * Math.log10(2)))}`, cls: "num" }],
    ]), h("p", { class: "small muted" }, L("İçinde Ø geçen her hipotez hiçbir günü kabul etmez; hepsi aynı (boş) kavramdır, bu yüzden bir kez sayılır: “1 +”. Hipotez dilinin ifade edebildiği kavramlar, bütün kavramların küçücük bir kesridir: tümevarımsal yanlılık budur.", "Every hypothesis containing Ø accepts no day; they are all the same (empty) concept, so it is counted once: “1 +”. The concepts the hypothesis language can express are a tiny fraction of all concepts: that is inductive bias.")));
  });
  return el;
};

W.finds = () => {
  const { el, body } = frame(L("Find-S adım adım", "Find-S step by step"));
  const t = area(L("Güneşli Ilık Normal Kuvvetli Ilık Aynı Evet\nGüneşli Ilık Yüksek Kuvvetli Ilık Aynı Evet\nYağmurlu Soğuk Yüksek Kuvvetli Ilık Değişken Hayır\nGüneşli Ilık Yüksek Kuvvetli Serin Değişken Evet", "Sunny Warm Normal Strong Warm Same Yes\nSunny Warm High Strong Warm Same Yes\nRainy Cold High Strong Warm Change No\nSunny Warm High Strong Cool Change Yes"), 5);
  const out = outBox();
  body.append(h("p", { class: "field-hint" }, L("Her satır bir örnek: öznitelik değerleri, en sonda Evet/Hayır.", "One example per line: the feature values, then Yes/No at the end.")), t, out);
  live(body, () => {
    const rows = parseRows(t.value);
    if (!rows.length) return;
    const d = rows[0].length - 1;
    let hyp = Array(d).fill("Ø");
    const steps = [["h₀", L("başlangıç", "start"), `⟨${hyp.join(", ")}⟩`]];
    rows.forEach((r, i) => {
      const lab = r[d].toLowerCase();
      const posEx = ["evet", "yes", "+", "1"].includes(lab);
      if (posEx) hyp = hyp.map((c, j) => (c === "Ø" ? r[j] : c === r[j] ? c : "?"));
      steps.push([`h${sub(i + 1)}`, L(`${i + 1}. örnek (${r[d]})`, `example ${i + 1} (${r[d]})`), posEx ? `⟨${hyp.join(", ")}⟩` : L("değişmez: negatif örnekler kullanılmaz", "unchanged: negative examples are not used")]);
    });
    const consistentNeg = rows.filter((r) => !["evet", "yes", "+", "1"].includes(r[d].toLowerCase())).every((r) => !hyp.every((c, j) => c === "?" || c === r[j]));
    put(out, table(L(["Adım", "Görülen örnek", "Hipotez h (en özelden genele)"], ["Step", "Example seen", "Hypothesis h (from most specific to general)"]), steps),
      h("p", {}, L("Son hipotez: ", "Final hypothesis: "), h("strong", {}, `⟨${hyp.join(", ")}⟩`), ". ", consistentNeg ? L("Negatif örneklerin hepsini reddediyor (veriyle tutarlı).", "It rejects every negative example (consistent with the data).") : h("span", { class: "bad" }, L("Bir negatif örneği kabul ediyor: veri VE'li dille ifade edilemiyor (ya da gürültülü).", "It accepts a negative example: the data cannot be expressed in the conjunctive language (or it is noisy)."))));
  });
  return el;
};

/** Worked solution as numbered steps: what we compute (a sentence), the formula, the numbers put in, the result. */
function steps(items) {
  return h("ol", { class: "steps-box" }, items.filter(Boolean).map((it) => h("li", {},
    h("p", { class: "st-what" }, it.what),
    it.formula ? h("p", { class: "st-formula" }, it.formula) : null,
    it.calc ? h("p", { class: "st-calc" }, it.calc, it.result != null ? [" = ", h("b", {}, it.result)] : null) : null,
    it.note ? h("p", { class: "st-note" }, it.note) : null)));
}

// polynomial fit (bias–variance in one picture). Fitted in u = 2x − 1 ∈ [−1, 1]: with raw x ∈ [0, 1] the degree-9
// normal equations are too ill-conditioned for double precision and the solver gave up (flat zero curve).
function polyfit(xs, ys, deg, lambda = 0) {
  const us = xs.map((x) => 2 * x - 1);
  const A = Array.from({ length: deg + 1 }, (_, i) => Array.from({ length: deg + 1 }, (_, j) => ml.sum(us.map((u) => u ** (i + j))) + (i === j && i > 0 ? lambda : 0)));
  const b = Array.from({ length: deg + 1 }, (_, i) => ml.sum(us.map((u, k) => u ** i * ys[k])));
  const c = ml.solve(A, b) || Array(deg + 1).fill(0);
  return (x) => c.reduce((s, ci, k) => s + ci * (2 * x - 1) ** k, 0);
}
W.polyfit = () => {
  const { el, body } = frame(L("Ezber mi, öğrenme mi? Polinom derecesi ve hata", "Memorising or learning? Polynomial degree and error"));
  const rnd = ml.rng(470);
  const noise = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return (s - 3) * 0.3; };
  const truth = (x) => Math.sin(2 * Math.PI * x);
  const tr = Array.from({ length: 10 }, (_, i) => { const x = (i + 0.5) / 10; return [x, truth(x) + noise()]; });
  const te = Array.from({ length: 100 }, () => { const x = rnd(); return [x, truth(x) + noise()]; });
  const deg = h("input", { type: "range", min: 0, max: 9, value: 3 });
  const lam = select(L("Düzenlileştirme λ: ", "Regularization λ: "), [["0", "0"], ["0.0001", "0.0001"], ["0.01", "0.01"], ["1", "1"]], "0");
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("Derece M: ", "Degree M: "), deg, h("b", { class: "mval" }, "3")), lam.label), out);
  const rmse = (p, d) => Math.sqrt(ml.mean(d.map(([x, y]) => (y - p(x)) ** 2)));
  live(body, () => {
    const M = Number(deg.value);
    $(".mval", body).textContent = " " + M;
    const lamV = Number(lam.get());
    const curve = (p) => Array.from({ length: 241 }, (_, i) => { const x = i / 240; return [x, p(x)]; });
    const c = polyfit(tr.map((p) => p[0]), tr.map((p) => p[1]), M, lamV);
    const errs = Array.from({ length: 10 }, (_, m) => { const cm = polyfit(tr.map((p) => p[0]), tr.map((p) => p[1]), m, lamV); return [m, rmse(cm, tr), rmse(cm, te)]; });
    const fit = lines({ series: [
      { pts: Array.from({ length: 121 }, (_, i) => [i / 120, truth(i / 120)]), cls: "curve3", name: L("gerçek f(x) = sin 2πx", "true f(x) = sin 2πx"), color: "s3" },
      { pts: curve(c), cls: "curve1", name: L(`M = ${M} polinomu`, `degree-${M} polynomial`), color: "pos" },
      { pts: tr, cls: "curve2", dots: true, noLine: true, name: L("10 eğitim noktası", "10 training points"), color: "neg" },
    ], xlim: [0, 1], ylim: [-1.8, 1.8], xlabel: "x", ylabel: "t", aria: L("Polinom uydurma", "Polynomial fit") });
    const err = lines({ series: [
      { pts: errs.map((e) => [e[0], e[1]]), cls: "curve1", name: L("eğitim RMSE", "training RMSE"), color: "pos" },
      { pts: errs.map((e) => [e[0], e[2]]), cls: "curve2", name: "test RMSE", color: "neg" },
    ], xlim: [0, 9], ylim: [0, 1.5], xstep: 1, xlabel: "M", ylabel: "RMSE", aria: L("Hata eğrileri", "Error curves") });
    const [, trE, teE] = errs[M];
    const verdict = M <= 1 ? L("yetersiz uyum (yüksek yanlılık): iki hata da yüksek", "underfitting (high bias): both errors are high") : teE > trE * 3 && M >= 7 ? L("aşırı uyum (yüksek varyans): eğitim hatası ≈ 0, test hatası büyük", "overfitting (high variance): training error ≈ 0, test error large") : L("makul: test hatası düşük", "reasonable: the test error is low");
    put(out, h("div", { class: "two-col" }, fit, err), h("p", {}, L(`M = ${M} iken eğitim RMSE ${f2(trE)}, test RMSE ${f2(teE)}. Tanı: `, `At M = ${M}, training RMSE ${f2(trE)}, test RMSE ${f2(teE)}. Diagnosis: `), h("strong", {}, verdict), "."),
      h("p", { class: "small muted" }, L("Dereceyi 9'a çekin: polinom 10 noktanın hepsinden geçer, aralarda savrulur. Sonra λ'yı büyütün: aynı M = 9 sakinleşir (düzenlileştirme).", "Pull the degree up to 9: the polynomial passes through all 10 points and swings wildly between them. Then increase λ: the same M = 9 calms down (regularization).")));
  });
  return el;
};

// ======================================================================= week 2
W.scaling = () => {
  const { el, body } = frame(L("Ölçekleme: min-max ve z-score", "Scaling: min-max and z-score"));
  const tr = h("input", { type: "text", value: "2 4 4 4 5 5 7 9", style: { width: "16rem" } });
  const te = h("input", { type: "text", value: "", style: { width: "8rem" }, placeholder: L("örn. 7", "e.g. 7") });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("Eğitim değerleri: ", "Training values: "), tr), h("label", {}, L("Test değeri(leri): ", "Test value(s): "), te)), out);
  live(body, () => {
    const x = parseNums(tr.value).filter(Number.isFinite), t = parseNums(te.value).filter(Number.isFinite);
    if (x.length < 2) { put(out, errorBox(L("En az iki eğitim değeri girin.", "Enter at least two training values."))); return; }
    const mm = ml.minmax(x), z = ml.zscore(x);
    const dev = x.map((v) => (v - z.mean) ** 2);
    const rows = x.map((v, i) => [f(v), { v: f2(mm.values[i]), cls: "num" }, f2(v - z.mean), f2(dev[i]), { v: f2(z.values[i]), cls: "num" }]);
    put(out, 
      h("div", { class: "kv" }, h("span", {}, "min = ", h("b", {}, f(mm.min))), h("span", {}, "max = ", h("b", {}, f(mm.max))), h("span", {}, "μ = ", h("b", {}, `${f(ml.sum(x))}/${x.length} = ${f(z.mean)}`)),
        h("span", {}, "σ² = Σ(x−μ)²/n = ", h("b", {}, `${f(ml.sum(dev))}/${x.length} = ${f(z.sd ** 2)}`)), h("span", {}, "σ = ", h("b", {}, f(z.sd)))),
      scalingSvg(x, mm.values, z.values, t), h("p", { class: "small muted" }, L("Üç doğru aynı noktaları gösterir: ölçekleme noktaların sırasını ve aralarındaki oranları korur, yalnız ekseni kaydırıp esnetir. min-max her şeyi [0, 1]'e, z-score ortalamayı 0'a ve yayılımı 1'e getirir.", "The three lines show the same points: scaling keeps the order of the points and the ratios between them and only shifts and stretches the axis. min-max brings everything into [0, 1]; z-score brings the mean to 0 and the spread to 1.")),
      table(["x", "min-max (x−min)/(max−min)", "x − μ", "(x − μ)²", "z = (x−μ)/σ"], rows),
      t.length ? h("p", {}, L("Test değerleri ", "Test values are transformed with the "), h("strong", {}, L("eğitimin", "training")), L(" min/max/μ/σ'sıyla dönüştürülür: ", " min/max/μ/σ: "), t.map((v) => `${f(v)} → min-max ${f2(ml.minmax([v], x).values[0])}, z ${f2(ml.zscore([v], x).values[0])}`).join("; "), L(". (min-max [0,1] dışına taşabilir; bu normaldir.)", ". (min-max can fall outside [0, 1]; that is normal.)")) : null);
  });
  return el;
};

W.confusion = (ds) => {
  const { el, body } = frame(L("Tahminlerden karmaşıklık matrisine ve ölçütlere", "From predictions to the confusion matrix and metrics"));
  const mode = select(L("Girdi: ", "Input: "), [["vec", L("gerçek ve tahmin dizileri", "actual and predicted sequences")], ["counts", L("TP, FN, FP, TN sayıları", "TP, FN, FP, TN counts")]], ds.mode || "vec");
  const y = h("input", { type: "text", value: ds.y || "1 1 1 1 1 1 0 0 0 0", style: { width: "15rem" } });
  const p = h("input", { type: "text", value: ds.p || "1 1 1 1 0 0 1 0 0 0", style: { width: "15rem" } });
  const tp = num("TP ", 60), fn = num("FN ", 60), fp = num("FP ", 40), tn = num("TN ", 120);
  const vecRow = h("div", { class: "controls" }, h("label", {}, L("gerçek y: ", "actual y: "), y), h("label", {}, L("tahmin ŷ: ", "predicted ŷ: "), p));
  const cntRow = h("div", { class: "controls" }, tp.label, fn.label, fp.label, tn.label);
  const out = outBox();
  body.append(h("div", { class: "controls" }, mode.label), vecRow, cntRow, out);
  live(body, () => {
    const vm = mode.get() === "vec";
    vecRow.hidden = !vm; cntRow.hidden = vm;
    let c, extra = null;
    if (vm) {
      const a = parseBits(y.value), b = parseBits(p.value);
      if (a.length !== b.length || !a.length) { put(out, errorBox(L("İki dizi aynı uzunlukta olmalı (1 = pozitif, 0 = negatif).", "The two sequences must have the same length (1 = positive, 0 = negative)."))); return; }
      c = ml.confusion(a, b, 1);
      extra = table([L("örnek", "example"), ...a.map((_, i) => i + 1)], [[L("gerçek", "actual"), ...a], [L("tahmin", "predicted"), ...b], [L("durum", "outcome"), ...c.tags.map(tag)]], { cls: "center compact" });
    } else c = { TP: tp.get(), FN: fn.get(), FP: fp.get(), TN: tn.get() };
    const m = ml.metrics(c);
    put(out, extra || "", h("div", { class: "two-col" }, h("div", {}, cmTable(c), h("p", { class: "small muted" }, L(`Denetim: TP+FN = ${c.TP + c.FN} pozitif, FP+TN = ${c.FP + c.TN} negatif, toplam ${m.n}.`, `Check: TP+FN = ${c.TP + c.FN} positives, FP+TN = ${c.FP + c.TN} negatives, ${m.n} in total.`))), h("div", {}, h("p", { class: "small" }, L(`Dengeli accuracy = (TPR + TNR)/2 = ${f(m.balanced)}`, `Balanced accuracy = (TPR + TNR)/2 = ${f(m.balanced)}`)))), metricRows(m, c));
  });
  return el;
};

W.roc = (ds) => {
  const { el, body } = frame(L("Sıralı skorlardan ROC eğrisi ve AUC", "ROC curve and AUC from sorted scores"));
  const inp = h("input", { type: "text", value: ds.seq || "+ + − + − + − −", style: { width: "18rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("Skora göre sıralı (en yüksek önce) gerçek sınıflar: ", "Actual classes sorted by score (highest first): "), inp)), h("p", { class: "field-hint" }, L("+ / − (ya da 1 / 0) yazın; aralara boşluk ya da virgül koymak isteğe bağlıdır (++−+ de olur). Eşik “ilk k örnek pozitif” diye kaydırılır.", "Type + / − (or 1 / 0); spaces or commas between them are optional (++−+ works too). The threshold is moved as “the first k examples are positive”.")), out);
  live(body, () => {
    const labs = parsePosNeg(inp.value);
    if (labs.length < 2) return;
    const r = ml.roc(labs);
    const plot = lines({ series: [{ pts: r.table.map((t) => [t.FPR, t.TPR]), cls: "curve1", name: "ROC", color: "pos" }, { pts: [[0, 0], [1, 1]], cls: "curve3", name: L("rastgele (AUC 0.5)", "random (AUC 0.5)"), color: "s3" }], xlim: [0, 1], ylim: [0, 1], xstep: 0.25, ystep: 0.25, xlabel: "FPR", ylabel: "TPR" });
    put(out, 
      table([L("ilk k pozitif", "first k positive"), ...r.table.map((t) => t.k)], [["TP", ...r.table.map((t) => t.TP)], ["FP", ...r.table.map((t) => t.FP)], [`TPR = TP/${r.P}`, ...r.table.map((t) => f2(t.TPR))], [`FPR = FP/${r.N}`, ...r.table.map((t) => f2(t.FPR))]], { cls: "center compact" }),
      h("div", { class: "two-col" }, plot, h("div", {},
        h("p", {}, L("Köşe noktaları (FPR, TPR): ", "Corner points (FPR, TPR): "), r.corners.map((c) => `(${f2(c[0])}, ${f2(c[1])})`).join(", ")),
        h("p", {}, L("AUC (çift sayma): her negatifin önünde kaç pozitif var? Toplam ", "AUC (counting pairs): how many positives are ahead of each negative? In total "), h("b", {}, r.goodPairs), ` / (${r.P}·${r.N} = ${r.pairs}) = `, h("b", {}, f(r.auc)), "."),
        h("p", { class: "small muted" }, L("Yorum: rastgele seçilen bir pozitifin rastgele bir negatiften yüksek skor alma olasılığı. Yamuk kuralı aynı sayıyı verir.", "Meaning: the probability that a randomly chosen positive scores higher than a randomly chosen negative. The trapezoid rule gives the same number.")))));
  });
  return el;
};

W.regmetrics = () => {
  const { el, body } = frame(L("Regresyon ölçütleri: MSE, RMSE, MAE, R²", "Regression metrics: MSE, RMSE, MAE, R²"));
  const y = h("input", { type: "text", value: "3 5 4 6 8 10", style: { width: "14rem" } });
  const p = h("input", { type: "text", value: "2.5 5 4.5 6 7 10", style: { width: "14rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, "y: ", y), h("label", {}, "ŷ: ", p)), out);
  live(body, () => {
    const a = parseNums(y.value), b = parseNums(p.value);
    if (a.length !== b.length || a.length < 2) { put(out, errorBox(L("Aynı uzunlukta iki dizi girin.", "Enter two sequences of the same length."))); return; }
    const r = ml.regressionMetrics(a, b);
    put(out, table(["i", ...a.map((_, i) => i + 1), "Σ"], [
      ["y", ...a.map((v) => f(v)), f(ml.sum(a))], ["ŷ", ...b.map((v) => f(v)), ""], ["y − ŷ", ...r.errors.map((v) => f(v)), ""],
      ["(y − ŷ)²", ...r.errors.map((v) => f(v * v)), f(r.sse)], ["|y − ŷ|", ...r.errors.map((v) => f(Math.abs(v))), f(ml.sum(r.errors.map(Math.abs)))],
      [`(y − ȳ)², ȳ = ${f(r.ybar)}`, ...a.map((v) => f((v - r.ybar) ** 2)), f(r.sst)]], { cls: "center compact" }),
    steps([
      { what: L("MSE, hataların karelerinin ortalamasıdır; kare aldığı için büyük hataları ağır cezalandırır.", "MSE is the mean of the squared errors; because it squares them, it punishes large errors heavily."), formula: "MSE = (1/n)·Σ(y − ŷ)²", calc: `MSE = ${f(r.sse)}/${a.length}`, result: f(r.mse) },
      { what: L("RMSE, MSE'nin kareköküdür; sonucu yeniden y'nin birimine getirir.", "RMSE is the square root of MSE; it brings the result back to the unit of y."), formula: "RMSE = √MSE", calc: `RMSE = √${f(r.mse)}`, result: f(r.rmse) },
      { what: L("MAE, hataların mutlak değerlerinin ortalamasıdır; büyük hatalara MSE kadar duyarlı değildir.", "MAE is the mean of the absolute errors; it is less sensitive to large errors than MSE."), formula: "MAE = (1/n)·Σ|y − ŷ|", calc: `MAE = ${f(ml.sum(r.errors.map(Math.abs)))}/${a.length}`, result: f(r.mae) },
      { what: L("R², modelin hatasını her şeye ortalamayı (ȳ) söylemenin hatasıyla karşılaştırır; 1 kusursuz, 0 ortalama kadar iyi demektir.", "R² compares the model's error with the error of answering the mean (ȳ) for everything; 1 means perfect, 0 means only as good as the mean."), formula: "R² = 1 − Σ(y − ŷ)² / Σ(y − ȳ)²", calc: `ȳ = ${f(r.ybar)}; R² = 1 − ${f(r.sse)}/${f(r.sst)}`, result: f(r.r2) },
    ]));
  });
  return el;
};

W.pca = (ds) => {
  const { el, body } = frame(L("2 boyutlu PCA, elle hesap gibi", "2-D PCA, as you would compute it by hand"));
  const t = area(ds.pts || "1 1\n2 3\n3 2\n4 4", 5);
  const out = outBox();
  body.append(h("p", { class: "field-hint" }, L("Her satır bir nokta: x₁ x₂. Kovaryans n − 1 ile.", "One point per line: x₁ x₂. Covariance with n − 1.")), t, out);
  live(body, () => {
    const pts = parseRows(t.value).map((r) => r.slice(0, 2).map(Number)).filter((p) => p.every(Number.isFinite));
    if (pts.length < 2) return;
    const r = ml.pca2(pts);
    const n1 = pts.length - 1;
    const c = r.centered;
    const rows = pts.map((p, i) => [f(p[0]), f(p[1]), f(c[i][0]), f(c[i][1]), f(c[i][0] ** 2), f(c[i][1] ** 2), f(c[i][0] * c[i][1]), f(r.scores[i])]);
    rows.push({ row: [L("Σ / ort.", "Σ / mean"), "", "", "", f(ml.sum(c.map((q) => q[0] ** 2))), f(ml.sum(c.map((q) => q[1] ** 2))), f(ml.sum(c.map((q) => q[0] * q[1]))), ""], cls: "hl" });
    const mx = pts.map((p) => p[0]), my = pts.map((p) => p[1]);
    const R = Math.max(...mx, ...my) - Math.min(...mx, ...my) || 1;
    const P = r.pc1, M0 = r.mean;
    const plot = scatter({ ...bounds(pts.map((x) => ({ x })), 0.25), points: pts.map((x, i) => ({ x, y: 1, name: String(i + 1) })),
      segments: [[[M0[0] - P[0] * R, M0[1] - P[1] * R], [M0[0] + P[0] * R, M0[1] + P[1] * R]]], xlabel: "x₁", ylabel: "x₂", aria: "PCA" });
    put(out, 
      h("p", {}, `μ = (${f(r.mean[0])}, ${f(r.mean[1])})`),
      table(["x₁", "x₂", "x₁−μ₁", "x₂−μ₂", "(x₁−μ₁)²", "(x₂−μ₂)²", L("çarpım", "product"), L("PC1 skoru", "PC1 score")], rows, { cls: "compact" }),
      h("div", { class: "two-col" }, steps([
        { what: L("Her sütunun ortalamasını bulur ve noktaları merkezleriz (tablonun 3. ve 4. sütunları).", "We find the mean of each column and centre the points (columns 3 and 4 of the table)."), formula: "μ = (Σx₁ / n, Σx₂ / n)", calc: `μ = (${f(r.mean[0])}, ${f(r.mean[1])})` },
        { what: L("Kovaryans matrisini kurarız: tablodaki üç toplamı n − 1'e böleriz.", "We build the covariance matrix: divide the three sums in the table by n − 1."), formula: "s₁₁ = Σd₁² / (n − 1), s₂₂ = Σd₂² / (n − 1), s₁₂ = Σd₁d₂ / (n − 1)",
          calc: h("span", { class: "mat-eq", style: { justifyContent: "flex-start" } }, L(`toplamlar / ${n1}: S = `, `sums / ${n1}: S = `), h("span", { class: "mat" }, ...[r.cov[0][0], r.cov[0][1], r.cov[1][0], r.cov[1][1]].map((v) => h("span", {}, f(v))))) },
        { what: L("Özdeğerleri buluruz: det(S − λI) = 0 denkleminin kökleri. Her özdeğer bir yöndeki yayılmadır.", "We find the eigenvalues: the roots of det(S − λI) = 0. Each eigenvalue is the spread along one direction."), formula: "λ = (s₁₁ + s₂₂)/2 ± √( ((s₁₁ − s₂₂)/2)² + s₁₂² )",
          calc: `λ² − ${f(r.trace)}·λ + ${f(r.det)} = 0 ⇒ λ₁ = ${f(r.eig[0])}, λ₂ = ${f(r.eig[1])}`,
          note: L(`Denetim: λ₁ + λ₂ = s₁₁ + s₂₂ = ${f(r.trace)} ve λ₁·λ₂ = det(S) = ${f(r.det)} olmalı.`, `Check: λ₁ + λ₂ = s₁₁ + s₂₂ = ${f(r.trace)} and λ₁·λ₂ = det(S) = ${f(r.det)} must hold.`) },
        { what: L("PC1'in yönünü buluruz: büyük özdeğerin özvektörü, uzunluğu 1 yapılarak.", "We find the direction of PC1: the eigenvector of the larger eigenvalue, scaled to length 1."), formula: "(S − λ₁I)·v = 0, u₁ = v / ‖v‖", calc: `u₁ ≈ ${vec(r.pc1)}` },
        { what: L("PC1'in toplam yayılmanın ne kadarını taşıdığını buluruz.", "We find how much of the total spread PC1 carries."), formula: "λ₁ / (λ₁ + λ₂)", calc: `${f(r.eig[0])} / ${f(r.trace)}`, result: L(`%${f(100 * r.ratio, 1)}`, `${f(100 * r.ratio, 1)}%`),
          note: r.ratio >= 0.9 ? L("Tek bileşen yayılmanın %90'ından fazlasını taşıyor: veriyi tek boyuta indirmek makul.", "One component carries more than 90% of the spread: reducing the data to one dimension is reasonable.") : L("PC1 %90'ın altında: tek boyuta inmek çok bilgi kaybettirir.", "PC1 is below 90%: going down to one dimension loses a lot of information.") },
        { what: L("Tablonun son sütunu, her noktanın PC1 üzerindeki konumudur (PC1 skoru).", "The last column of the table is each point's position along PC1 (the PC1 score)."), formula: "zᵢ = (xᵢ − μ)·u₁" },
      ]), plot));
  });
  return el;
};

// ======================================================================= week 3: kNN
W.loo = (ds) => {
  const { el, body } = frame(L("Birini dışarıda bırak (LOO) ile k seçimi", "Choosing k with leave-one-out (LOO)"));
  const t = area(ds.pts || "1 2 + A\n2 2 + B\n1 4 + C\n6 3 + D\n4 2 - E\n4 5 - F\n5 3 - G\n4 4 - H", 7);
  const ks = h("input", { type: "text", value: "1 3 5", style: { width: "7rem" } });
  const out = outBox();
  body.append(t, h("div", { class: "controls" }, h("label", {}, L("denenecek k değerleri: ", "k values to try: "), ks)), out);
  live(body, () => {
    let pts;
    try { pts = parsePoints(t.value); } catch (e) { put(out, errorBox(e.message)); return; }
    const K = parseNums(ks.value).filter((v) => v >= 1 && v < pts.length);
    const res = ml.loo(pts, K);
    const head = [L("nokta", "point"), L("sınıf", "class"), ...res.flatMap((r) => [L(`k=${r.k} komşular (d²)`, `k=${r.k} neighbours (d²)`), L("tahmin", "prediction")])];
    const rows = pts.map((p, i) => [p.name, signTxt(p.y), ...res.flatMap((r) => [r.rows[i].top.map((n) => `${n.name}(${f(n.d)})`).join(" "), { v: signTxt(r.rows[i].pred) + (r.rows[i].ok ? "" : L(" (yanlış)", " (wrong)")), cls: r.rows[i].ok ? "good" : "bad" }])]);
    const best = res.reduce((a, b) => (b.acc > a.acc ? b : a), res[0]);
    put(out, table(head, rows, { cls: "compact" }), h("p", {}, res.map((r) => L(`k = ${r.k}: LOO doğruluğu ${r.rows.filter((x) => x.ok).length}/${pts.length} = ${f(r.acc)}`, `k = ${r.k}: LOO accuracy ${r.rows.filter((x) => x.ok).length}/${pts.length} = ${f(r.acc)}`)).join(" · "), best ? h("strong", {}, L(` → seçim k = ${best.k}`, ` → choose k = ${best.k}`)) : null),
      h("p", { class: "small muted" }, L("Eğitim doğruluğu k = 1'de hep 1.0'dır (her nokta kendi komşusudur); seçim ölçütü olamaz. LOO = n katlı çapraz doğrulama.", "Training accuracy is always 1.0 at k = 1 (every point is its own neighbour), so it cannot be the selection criterion. LOO = n-fold cross-validation.")));
  });
  return el;
};

// ======================================================================= week 4: linear models
W.lsq = (ds) => {
  const { el, body } = frame(L("En küçük kareler (tek değişkenli), tablo hâlinde", "Least squares (one variable), as a table"));
  const x = h("input", { type: "text", value: ds.x || "1 2 3 4", style: { width: "10rem" } });
  const y = h("input", { type: "text", value: ds.y || "2 4 5 7", style: { width: "10rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, "x: ", x), h("label", {}, "y: ", y)), out);
  live(body, () => {
    const a = parseNums(x.value), b = parseNums(y.value);
    if (a.length !== b.length || a.length < 2) { put(out, errorBox(L("Aynı uzunlukta iki dizi girin.", "Enter two sequences of the same length."))); return; }
    const r = ml.leastSquares1(a, b);
    const rows = a.map((xi, i) => [i + 1, f(xi), f(b[i]), f(xi - r.xbar), f(b[i] - r.ybar), f((xi - r.xbar) * (b[i] - r.ybar)), f((xi - r.xbar) ** 2), f(r.pred[i]), f(r.residuals[i] ** 2)]);
    rows.push({ row: ["Σ", `x̄ = ${f(r.xbar)}`, `ȳ = ${f(r.ybar)}`, "0", "0", f(r.sxy), f(r.sxx), "", f(r.sse)], cls: "hl" });
    const pts = a.map((xi, i) => ({ x: [xi, b[i]], y: 1 }));
    const plot = scatter({ ...bounds(pts, 0.2), points: pts, labels: false, lines: [{ w: [r.w1, -1], b: r.w0, cls: "accent" }], xlabel: "x", ylabel: "y" });
    const n = a.length, sst = r.sst;
    put(out,
      h("p", { class: "small" }, L("Hesap tablosu: her satır bir nokta. Son satırdaki toplamlar aşağıdaki formüllerde kullanılır.", "Working table: one row per point. The sums in the last row are used in the formulas below.")),
      table(["i", "x", "y", "x − x̄", "y − ȳ", "(x − x̄)(y − ȳ)", "(x − x̄)²", "ŷ", "(y − ŷ)²", "(y − ȳ)²"], [
        ...a.map((xi, i) => [i + 1, f(xi), f(b[i]), f(xi - r.xbar), f(b[i] - r.ybar), f((xi - r.xbar) * (b[i] - r.ybar)), f((xi - r.xbar) ** 2), f(r.pred[i]), f(r.residuals[i] ** 2), f((b[i] - r.ybar) ** 2)]),
        { row: ["Σ", f(ml.sum(a)), f(ml.sum(b)), "0", "0", f(r.sxy), f(r.sxx), "", f(r.sse), f(sst)], cls: "hl" }], { cls: "compact" }),
      h("div", { class: "two-col" }, steps([
        { what: L("Önce x ve y'nin ortalamalarını buluruz; doğru her zaman (x̄, ȳ) noktasından geçer.", "First we find the means of x and y; the line always passes through (x̄, ȳ)."), formula: "x̄ = Σx / n, ȳ = Σy / n",
          calc: `x̄ = ${f(ml.sum(a))}/${n} = ${f(r.xbar)}, ȳ = ${f(ml.sum(b))}/${n}`, result: f(r.ybar) },
        { what: L("Eğimi buluruz: x ile y'nin birlikte değişiminin, x'in kendi değişimine oranı.", "We find the slope: how x and y vary together, divided by how x varies on its own."), formula: "w₁ = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²",
          calc: L(`Tablodaki iki sütunun toplamları: w₁ = ${f(r.sxy)}/${f(r.sxx)}`, `The sums of the two columns in the table: w₁ = ${f(r.sxy)}/${f(r.sxx)}`), result: f(r.w1) },
        { what: L("Kesişimi buluruz: doğru (x̄, ȳ)'den geçtiği için ȳ = w₀ + w₁·x̄ olmalı.", "We find the intercept: since the line passes through (x̄, ȳ), ȳ = w₀ + w₁·x̄ must hold."), formula: "w₀ = ȳ − w₁·x̄",
          calc: `w₀ = ${f(r.ybar)} − ${f(r.w1)}·${f(r.xbar)}`, result: f(r.w0) },
        { what: L("Doğruyu yazarız; tablodaki ŷ sütunu her x için bu doğrunun tahminidir.", "We write the line; the ŷ column in the table is this line's prediction for each x."), formula: "ŷ = w₀ + w₁·x",
          calc: `ŷ = ${f(r.w0)} + ${f(r.w1)}·x` },
        { what: L("Hatayı ölçeriz: tahmin hatalarının karelerinin ortalaması.", "We measure the error: the mean of the squared prediction errors."), formula: "MSE = (1/n)·Σ(y − ŷ)²",
          calc: `MSE = ${f(r.sse)}/${n}`, result: f(r.mse) },
        { what: L("Doğrunun, her şeye ortalamayı söylemekten ne kadar iyi olduğunu ölçeriz (1'e yakınsa iyi).", "We measure how much better the line is than answering the mean for everything (close to 1 is good)."), formula: "R² = 1 − Σ(y − ŷ)² / Σ(y − ȳ)²",
          calc: `R² = 1 − ${f(r.sse)}/${f(sst)}`, result: f(r.r2),
          note: L(`Denetim: artıkların toplamı Σ(y − ŷ) = ${f(ml.sum(r.residuals))}; sabit terimi olan her en küçük kareler çözümünde 0 çıkar.`, `Check: the sum of the residuals Σ(y − ŷ) = ${f(ml.sum(r.residuals))}; it comes out 0 for every least-squares fit with a constant term.`) },
      ]), plot));
  });
  return el;
};

W.gd = () => {
  const { el, body } = frame(L("Gradyan inişi: ŷ = w·x, L(w) = (1/n) Σ (w xᵢ − yᵢ)²", "Gradient descent: ŷ = w·x, L(w) = (1/n) Σ (w xᵢ − yᵢ)²"));
  const pts = h("input", { type: "text", value: "1 2; 2 4", style: { width: "9rem" } });
  const eta = num("η ", 0.1, { width: "4.5rem" }), w0 = num(L("w başlangıç ", "starting w "), 0, { width: "4.5rem" }), st = num(L("adım ", "steps "), 5, { step: 1, min: 1, width: "4rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("noktalar (x y; …): ", "points (x y; …): "), pts), eta.label, w0.label, st.label), out);
  live(body, () => {
    const P = pts.value.split(/[;\n]/).map((s) => parseNums(s)).filter((p) => p.length === 2);
    if (!P.length) return;
    const r = ml.gdNoBias(P, w0.get(), eta.get(), Math.min(60, Math.max(1, Math.round(st.get()))));
    const div = Math.abs(r.w) > 1e6 || r.steps.some((s) => Math.abs(s.next) > Math.abs(s.w) * 1.5 + 5);
    put(out, h("p", { class: "small" }, L(`∂L/∂w = (2/n) Σ (w xᵢ − yᵢ) xᵢ · güncelleme w ← w − η·∂L/∂w`, `∂L/∂w = (2/n) Σ (w xᵢ − yᵢ) xᵢ · update w ← w − η·∂L/∂w`)),
      table([L("adım", "step"), "w", "L(w)", "∂L/∂w", L("yeni w", "new w")], r.steps.map((s) => [s.step, f(s.w), f(s.loss), f(s.grad), f(s.next)]), { cls: "compact" }),
      h("p", {}, div ? h("span", { class: "bad" }, L("Iraksıyor: η bu eğrilik için çok büyük, her adım minimumu aşıp daha uzağa düşüyor.", "Diverging: η is too large for this curvature; every step overshoots the minimum and lands farther away.")) : L(`Son w = ${f(r.w)}, L = ${f(r.loss)}.`, `Final w = ${f(r.w)}, L = ${f(r.loss)}.`)));
  });
  return el;
};

W.gates = () => {
  const { el, body } = frame(L("Mantık kapısı tek nöronla: z = w₁x₁ + w₂x₂ + b ≥ 0 ise çıktı 1", "A logic gate with one neuron: output 1 if z = w₁x₁ + w₂x₂ + b ≥ 0"));
  const w1 = num("w₁ ", 1, { width: "4rem" }), w2 = num("w₂ ", 1, { width: "4rem" }), b = num("b ", -1.5, { width: "4rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, w1.label, w2.label, b.label, button("AND", () => { w1.input.value = 1; w2.input.value = 1; b.input.value = -1.5; body.dispatchEvent(new Event("input")); }),
    button("OR", () => { w1.input.value = 1; w2.input.value = 1; b.input.value = -0.5; body.dispatchEvent(new Event("input")); }),
    button("NAND", () => { w1.input.value = -1; w2.input.value = -1; b.input.value = 1.5; body.dispatchEvent(new Event("input")); })), out);
  live(body, () => {
    const X = [[0, 0], [0, 1], [1, 0], [1, 1]];
    const z = X.map(([a, c]) => w1.get() * a + w2.get() * c + b.get());
    const o = z.map((v) => (v >= 0 ? 1 : 0)).join("");
    const names = { "0001": "AND", "0111": "OR", "1110": "NAND", "1000": "NOR", "0110": "XOR", "1001": "XNOR", "0000": L("hep 0", "always 0"), "1111": L("hep 1", "always 1") };
    // picture: the four inputs coloured by the neuron's output, its line w₁x₁ + w₂x₂ + b = 0 and the two sides
    const W1 = w1.get(), W2 = w2.get(), B = b.get();
    const flat = Math.abs(W1) < 1e-12 && Math.abs(W2) < 1e-12;
    const pic = scatter({ xlim: [-0.5, 1.5], ylim: [-0.5, 1.5], xstep: 0.5, ystep: 0.5, equal: true, labels: true,
      points: X.map((x, i) => ({ x, y: z[i] >= 0 ? 1 : -1, name: `(${x[0]}, ${x[1]})` })),
      ...(flat ? { shadeFn: () => (B >= 0 ? 1 : -1), shadeRes: 4 } : { shade: { w: [W1, W2], b: B }, lines: [{ w: [W1, W2], b: B, cls: "accent" }] }),
      xlabel: "x₁", ylabel: "x₂", aria: L("Nöronun sınırı", "The neuron's boundary") });
    const xorPic = scatter({ xlim: [-0.5, 1.5], ylim: [-0.5, 1.5], xstep: 0.5, ystep: 0.5, equal: true, labels: true,
      points: X.map((x) => ({ x, y: x[0] !== x[1] ? 1 : -1, name: `(${x[0]}, ${x[1]})` })), xlabel: "x₁", ylabel: "x₂", aria: "XOR" });
    put(out, h("div", { class: "two-col" },
        h("figure", { class: "fig" }, pic, h("figcaption", {}, L(`Bu nöronun sınırı ${flat ? "yok (w = 0): bütün düzlem tek sınıf" : `${lin([W1, W2], B)} = 0 doğrusu`}. Mavi taraf çıktı 1, kırmızı taraf çıktı 0; daireler 1, kareler 0 çıkan girdiler.`, `This neuron's boundary is ${flat ? "missing (w = 0): the whole plane is one class" : `the line ${lin([W1, W2], B)} = 0`}. The blue side outputs 1, the red side 0; circles are inputs that give 1, squares inputs that give 0.`))),
        h("figure", { class: "fig" }, xorPic, h("figcaption", {}, L("XOR'da 1 çıkması gereken iki girdi (mavi) çapraz köşelerde, 0 çıkması gerekenler (kırmızı) öbür iki köşede. Hangi doğruyu çizerseniz çizin, iki maviyi iki kırmızıdan ayıramazsınız.", "In XOR the two inputs that must give 1 (blue) sit on opposite corners and the ones that must give 0 (red) on the other two. Whatever line you draw, you cannot separate the two blues from the two reds.")))),
      table(["x₁", "x₂", "z", L("çıktı", "output")], X.map((x, i) => [x[0], x[1], f(z[i]), z[i] >= 0 ? 1 : 0]), { cls: "center compact" }),
      h("p", {}, L("Bu nöron ", "This neuron computes "), h("strong", {}, names[o] || L(`çıktı ${o}`, `output ${o}`)), L(" hesaplıyor. XOR (çıktılar 0, 1, 1, 0) ise hiçbir (w₁, w₂, b) ile elde edilemez. Nedeni: (0, 1) ve (1, 0) girdilerinde 1 çıkması için w₂ + b ≥ 0 ve w₁ + b ≥ 0 olmalı; bu ikisini toplayınca w₁ + w₂ + 2b ≥ 0 bulunur. (0, 0) girdisinde 0 çıkması için b < 0 olmalı, bu da w₁ + w₂ + b ≥ −b > 0 demektir. Oysa (1, 1) girdisinde 0 çıkması için w₁ + w₂ + b < 0 gerekir: çelişki.", ". XOR (outputs 0, 1, 1, 0), however, cannot be obtained with any (w₁, w₂, b). The reason: to output 1 on (0, 1) and (1, 0), w₂ + b ≥ 0 and w₁ + b ≥ 0 must hold; adding them gives w₁ + w₂ + 2b ≥ 0. To output 0 on (0, 0), b < 0 must hold, which means w₁ + w₂ + b ≥ −b > 0. But to output 0 on (1, 1), w₁ + w₂ + b < 0 is needed: a contradiction.")));
  });
  return el;
};

W.logstep = (ds) => {
  const { el, body } = frame(L("Lojistik regresyon: tek bir gradyan adımı", "Logistic regression: a single gradient step"));
  const x = h("input", { type: "text", value: ds.x || "1 2", style: { width: "6rem" } });
  const w = h("input", { type: "text", value: ds.w || "0 0", style: { width: "6rem" } });
  const b = num("b ", Number(ds.b ?? 0), { width: "4rem" }), y = select("y ", [["1", "1"], ["0", "0"]], ds.y || "1"), eta = num("η ", Number(ds.eta ?? 0.4), { width: "4rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, "x = ", x), h("label", {}, "w = ", w), b.label, y.label, eta.label), out);
  live(body, () => {
    const X = parseNums(x.value), Wv = parseNums(w.value);
    if (X.length !== Wv.length) { put(out, errorBox(L("x ve w aynı boyutta olmalı.", "x and w must have the same size."))); return; }
    const Y = Number(y.get());
    const r = ml.logisticStep(Wv, b.get(), X, Y, eta.get());
    // left: where the example sits on the sigmoid before and after the step
    const zr = Math.max(4, Math.ceil(Math.max(Math.abs(r.z), Math.abs(r.z2)) + 1));
    const sigPic = h("figure", { class: "fig" }, lines({ series: [
      { pts: Array.from({ length: 121 }, (_, i) => { const z = -zr + (2 * zr * i) / 120; return [z, ml.sigmoid(z)]; }), cls: "curve3", name: "σ(z)", color: "s3" },
      { pts: [[r.z, r.p]], cls: "curve2", dots: true, noLine: true, name: L(`önce: z = ${f(r.z)}, p = ${f(r.p)}`, `before: z = ${f(r.z)}, p = ${f(r.p)}`), color: "neg" },
      { pts: [[r.z2, r.p2]], cls: "curve1", dots: true, noLine: true, name: L(`sonra: z = ${f(r.z2)}, p = ${f(r.p2)}`, `after: z = ${f(r.z2)}, p = ${f(r.p2)}`), color: "pos" },
    ], xlim: [-zr, zr], ylim: [0, 1], ystep: 0.25, xlabel: "z", ylabel: "p", aria: L("Sigmoid üzerinde önce ve sonra", "Before and after on the sigmoid") }),
      h("figcaption", {}, L(`Örnek sigmoid eğrisinin üzerinde: kırmızı adımdan önce, mavi adımdan sonra. Gerçek etiket ${Y} olduğu için p'nin ${Y ? "1'e" : "0'a"} yaklaşması istenir.`, `The example on the sigmoid curve: red before the step, blue after. The true label is ${Y}, so p should move towards ${Y}.`)));
    // right: the example and the decision boundary w·x + b = 0 before (dashed) and after (solid), for 2 features
    let planePic = null;
    if (X.length === 2) {
      const R = Math.max(2, Math.abs(X[0]), Math.abs(X[1])) + 1;
      planePic = h("figure", { class: "fig" }, scatter({ xlim: [-R, R], ylim: [-R, R], equal: true, labels: true,
        points: [{ x: X, y: Y ? 1 : -1, name: `x (y = ${Y})` }],
        shade: { w: r.w, b: r.b },
        lines: [{ w: Wv, b: b.get(), cls: "dash" }, { w: r.w, b: r.b, cls: "accent" }], xlabel: "x₁", ylabel: "x₂", aria: L("Karar sınırı önce ve sonra", "Decision boundary before and after") }),
        h("figcaption", {}, L(`${Wv.every((v) => Math.abs(v) < 1e-12) ? "Adımdan önce w = 0 olduğu için bir sınır yoktu; düz çizgi adımdan sonraki" : "Kesikli çizgi adımdan önceki, düz çizgi adımdan sonraki"} karar sınırıdır (w·x + b = 0). Mavi taraf p > 0.5, kırmızı taraf p < 0.5. Sınır, örneği ${Y ? "mavi" : "kırmızı"} tarafa almak için ${Wv.every((v) => Math.abs(v) < 1e-12) ? "oluştu" : "döndü"}.`, `${Wv.every((v) => Math.abs(v) < 1e-12) ? "With w = 0 before the step there was no boundary; the solid line is the decision boundary after the step" : "The dashed line is the decision boundary before the step, the solid line after it"} (w·x + b = 0). The blue side is p > 0.5, the red side p < 0.5. The boundary ${Wv.every((v) => Math.abs(v) < 1e-12) ? "appeared" : "turned"} to put the example on the ${Y ? "blue" : "red"} side.`)));
    }
    put(out, table(["", "z = w·x + b", "p = σ(z)", L("kayıp −[y ln p + (1−y) ln(1−p)]", "loss −[y ln p + (1−y) ln(1−p)]")], [[L("adımdan önce", "before the step"), f(r.z), f(r.p), f(r.loss)], [L("adımdan sonra", "after the step"), f(r.z2), f(r.p2), f(r.loss2)]], { cls: "compact" }),
      h("div", { class: "two-col" }, sigPic, planePic),
      steps([
        { what: L("Tahmin hatasını buluruz: model 1 olasılığını p verdi, gerçek etiket y.", "We find the prediction error: the model gave probability p for 1, the true label is y."), formula: L("hata = p − y", "error = p − y"), calc: `${f(r.p)} − ${Y}`, result: f(r.gb) },
        { what: L("Ağırlıkları güncelleriz: hata × girdi kadar, öğrenme oranıyla çarpılıp ters yönde.", "We update the weights: by error × input, multiplied by the learning rate, in the opposite direction."), formula: "w ← w − η·(p − y)·x",
          calc: `${vec(Wv)} − ${f(eta.get())}·${par(r.gb)}·${vec(X)} = ${vec(Wv)} − ${vec(r.gw.map((g) => eta.get() * g))}`, result: vec(r.w) },
        { what: L("Sabit terimi güncelleriz (girdisi 1 sayılır).", "We update the bias (its input counts as 1)."), formula: "b ← b − η·(p − y)", calc: `${f(b.get())} − ${f(eta.get())}·${par(r.gb)}`, result: f(r.b) },
        { what: L("Yeni ağırlıklarla aynı örneğe yeniden bakarız.", "We look at the same example again with the new weights."), formula: "z = w·x + b, p = σ(z)", calc: `z = ${f(r.z2)}, p`, result: f(r.p2),
          note: r.loss2 < r.loss ? L(`Olasılık ${f(r.p)}'den ${f(r.p2)}'ye ${Y ? "çıktı" : "indi"}, kayıp ${f(r.loss)}'den ${f(r.loss2)}'ye düştü: adım doğru yönde.`, `The probability ${Y ? "rose" : "fell"} from ${f(r.p)} to ${f(r.p2)} and the loss dropped from ${f(r.loss)} to ${f(r.loss2)}: the step went the right way.`) : L("Kayıp artmış: η çok büyük, adım minimumun ötesine geçti.", "The loss went up: η is too large, the step went past the minimum.") },
      ]));
  });
  return el;
};

W.softmax = () => {
  const { el, body } = frame(L("Softmax ve çapraz entropi", "Softmax and cross-entropy"));
  const z = h("input", { type: "text", value: "2 1 0", style: { width: "9rem" } });
  const y = num(L("doğru sınıf (1'den) ", "true class (from 1) "), 1, { step: 1, min: 1, width: "4rem" });
  const tmp = h("input", { type: "range", min: "0.25", max: "4", step: "0.25", value: "1", style: { width: "8rem" } }), tl = h("span", { class: "small" }, "T = 1");
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("skorlar z: ", "scores z: "), z), y.label, h("label", {}, L("sıcaklık (skorları T'ye böl) ", "temperature (divide the scores by T) "), tmp, tl)), out);
  live(body, () => {
    const Tt = Number(tmp.value); tl.textContent = `T = ${Tt}`;
    const Z = parseNums(z.value).map((v) => v / Tt);
    if (!Z.length) return;
    const p = ml.softmax(Z), e = Z.map(Math.exp), s = ml.sum(e);
    const k = Math.min(Z.length, Math.max(1, Math.round(y.get()))) - 1;
    put(out, softmaxBars(Z, p, k), Tt !== 1 ? h("p", { class: "small" }, L(`Skorlar ${Tt}'e bölündü: T büyüdükçe olasılıklar eşitlenir, küçüldükçe en büyük skora yığılır. Sınavdaki softmax T = 1'dir.`, `The scores were divided by ${Tt}: as T grows the probabilities even out, as it shrinks they pile onto the largest score. The softmax in the exam has T = 1.`)) : null, table([L("sınıf", "class"), ...Z.map((_, i) => i + 1)], [[Tt !== 1 ? "z/T" : "z", ...Z.map((v) => f(v))], ["eᶻ", ...e.map((v) => f(v))], [`p = eᶻ / ${f(s)}`, ...p.map((v) => f(v))]], { cls: "center compact" }),
      h("p", {}, L(`Tahmin: ${p.indexOf(Math.max(...p)) + 1}. sınıf (olasılığı en yüksek olan). Doğru sınıf ${k + 1} olduğu için kayıp −ln p${sub(k + 1)} = −ln ${f(p[k])} = `, `Prediction: class ${p.indexOf(Math.max(...p)) + 1} (the one with the highest probability). The true class is ${k + 1}, so the loss is −ln p${sub(k + 1)} = −ln ${f(p[k])} = `), h("b", {}, f(-Math.log(p[k])))));
  });
  return el;
};

// ======================================================================= week 5: trees
const DEFAULT_ID3 = L(`Boy Saç Göz Sınıf
kısa sarı mavi +
uzun sarı kahve -
uzun kızıl mavi +
uzun koyu kahve -
kısa koyu mavi -
uzun koyu mavi -
uzun sarı mavi +
kısa sarı kahve -`, `Height Hair Eyes Class
short blond blue +
tall blond brown -
tall red blue +
tall dark brown -
short dark blue -
tall dark blue -
tall blond blue +
short blond brown -`);
function treeText(t, pad = "", label = "") {
  const cnt = (n) => `[${n.counts.join("/")}]`;
  if (t.leaf) return `${pad}${label}→ ${t.label} ${cnt(t)}\n`;
  let s = `${pad}${label}${t.feature}? ${cnt(t)}\n`;
  for (const c of t.children) s += treeText(c.child, pad + "    ", `${c.value}: `);
  return s;
}
W.id3 = (ds) => {
  const { el, body } = frame(L("ID3 adım adım: her düğümde bütün adayların kazancı", "ID3 step by step: the gain of every candidate at every node"));
  const t = area(ds.data || DEFAULT_ID3, 9);
  const crit = select(L("ölçüt ", "criterion "), [["entropy", L("entropi / bilgi kazancı", "entropy / information gain")], ["gr", L("kazanç oranı (C4.5)", "gain ratio (C4.5)")], ["gini", "Gini"]], ds.crit || "entropy");
  const out = outBox();
  body.append(h("p", { class: "field-hint" }, L("İlk satır sütun adları, son sütun sınıf. Değerler boşlukla ayrılır (boşluklu değerlere alt çizgi koyun).", "The first line holds the column names, the last column is the class. Values are separated by spaces (put an underscore in values that contain a space).")), t, h("div", { class: "controls" }, crit.label), out);
  const state = { key: "", shown: -1, guess: null };
  const run = live(body, () => {
    const rows = parseRows(t.value);
    if (rows.length < 3) return;
    const head = rows[0], data = rows.slice(1).map((r) => Object.fromEntries(head.map((k, i) => [k, r[i]])));
    const target = head.at(-1), feats = head.slice(0, -1);
    const classes = ml.uniq(data.map((r) => r[target]));
    const mode = crit.get();
    const tree = ml.id3(data, feats, target, { classes, crit: mode === "gini" ? "gini" : "entropy", useGainRatio: mode === "gr" });
    const blocks = [];
    let maxDepth = 0;
    const walk = (node, path) => {
      if (node.leaf && !node.cands) return;
      maxDepth = Math.max(maxDepth, node.depth);
      const title = path.length ? path.join(" ∧ ") : L("Kök", "Root");
      const imp = mode === "gini" ? "Gini" : "H";
      const part = [h("h4", {}, `${title}: n = ${node.rows.length}, ${L("sınıflar", "classes")} ${classes.map((c, i) => `${c}=${node.counts[i]}`).join(", ")}, ${imp} = ${f(node.imp)}`)];
      if (node.cands) {
        const rowsT = [];
        for (const c of node.cands) {
          c.branches.forEach((b, i) => rowsT.push({ row: [i === 0 ? c.feature : "", b.value, b.n, b.counts.join(" / "), f(b.imp), i === 0 ? f(c.weighted) : "", i === 0 ? f(c.gain) : "", mode === "gr" && i === 0 ? `${f(c.splitInfo)} → ${f(c.gainRatio)}` : ""], cls: !node.leaf && c.feature === node.feature ? "hl" : "" }));
        }
        const hd = [L("öznitelik", "feature"), L("değer", "value"), "n", classes.join(" / "), imp, mode === "gini" ? L("ağırlıklı Gini", "weighted Gini") : L("ağırlıklı H", "weighted H"), mode === "gini" ? L("azalma", "decrease") : "IG"];
        if (mode === "gr") hd.push("SplitInfo → GR");
        part.push(table(hd, rowsT, { cls: "compact" }));
        part.push(h("p", { class: "small" }, node.leaf ? L("Hiçbir bölme kazanç getirmiyor: yaprak (çoğunluk sınıfı).", "No split brings any gain: a leaf (majority class).") : L(`Seçilen: ${node.feature} (en büyük ${mode === "gini" ? "azalma" : mode === "gr" ? "kazanç oranı" : "kazanç"}). ${node.children.filter((c) => c.child.leaf).map((c) => `${node.feature} = ${c.value} dalı saf → yaprak “${c.child.label}”.`).join(" ")}`, `Chosen: ${node.feature} (largest ${mode === "gini" ? "decrease" : mode === "gr" ? "gain ratio" : "gain"}). ${node.children.filter((c) => c.child.leaf).map((c) => `The branch ${node.feature} = ${c.value} is pure → leaf “${c.child.label}”.`).join(" ")}`)));
      }
      blocks.push({ depth: node.depth, part });
      if (!node.leaf) for (const c of node.children) walk(c.child, [...path, `${node.feature} = ${c.value}`]);
    };
    walk(tree, []);
    const key = t.value + mode;
    if (key !== state.key) { state.key = key; state.shown = -1; state.guess = null; }
    const rootGain = tree.cands ? Object.fromEntries(tree.cands.map((c) => [c.feature, mode === "gr" ? c.gainRatio : c.gain])) : {};
    if (state.shown < 0 && tree.cands) {
      put(out, h("div", { class: "guess" }, h("b", {}, L("Önce tahmin et: ", "Guess first: ")), L(`kökte hangi öznitelik olur? Tabloya bakın: hangi sütunun değerleri sınıfları en “saf” gruplara ayırıyor?`, `which feature goes at the root? Look at the table: which column's values split the classes into the “purest” groups?`),
        h("div", { class: "btn-row" }, feats.map((ft) => h("button", { type: "button", class: "btn small", onclick: () => { state.guess = ft; state.shown = 0; run(); } }, ft)),
          h("button", { type: "button", class: "btn small", onclick: () => { state.shown = maxDepth; run(); } }, L("Tahmin etmeden bütün çözümü göster", "Show the whole solution without guessing")))));
      return;
    }
    const verdict = state.guess ? (state.guess === tree.feature ? h("div", { class: "goal done" }, L(`Doğru: kök ${tree.feature}.`, `Correct: the root is ${tree.feature}.`)) : h("div", { class: "goal" }, L(`Tahminin ${state.guess} (kazanç ${f(rootGain[state.guess])}), ama ${tree.feature} daha çok kazandırıyor (${f(rootGain[tree.feature])}). Aşağıdaki tabloda nedenini görün.`, `Your guess was ${state.guess} (gain ${f(rootGain[state.guess])}), but ${tree.feature} gains more (${f(rootGain[tree.feature])}). See why in the table below.`))) : null;
    const visible = blocks.filter((b) => b.depth <= state.shown).flatMap((b) => b.part);
    const more = state.shown < maxDepth ? h("div", { class: "stepbar" }, h("button", { type: "button", class: "btn small primary", onclick: () => { state.shown++; run(); } }, L(`Sonraki seviyeyi göster (${state.shown + 2}. seviye)`, `Show the next level (level ${state.shown + 2})`)),
      h("button", { type: "button", class: "btn small", onclick: () => { state.shown = maxDepth; run(); } }, L("Hepsini göster", "Show everything"))) : null;
    put(out, verdict, ...visible, more, state.shown >= maxDepth ? [h("p", {}, h("strong", {}, L("Son ağaç", "Final tree")), L(" (köşeli parantezde sınıf sayıları):", " (class counts in square brackets):")), treeSvg(tree), h("details", {}, h("summary", { class: "small" }, L("Ağacın metin hâli", "The tree as text")), h("div", { class: "tree" }, treeText(tree)))] : null);
  });
  return el;
};

W.threshold = (ds) => {
  const { el, body } = frame(L("Sayısal öznitelikte en iyi eşik", "The best threshold on a numeric feature"));
  const x = h("input", { type: "text", value: ds.x || "2 3 5 7 8", style: { width: "12rem" } });
  const y = h("input", { type: "text", value: ds.y || L("E E H H E", "Y Y N N Y"), style: { width: "12rem" } });
  const crit = select(L("ölçüt ", "criterion "), [["entropy", L("entropi", "entropy")], ["gini", "Gini"]], "entropy");
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("değerler: ", "values: "), x), h("label", {}, L("sınıflar: ", "classes: "), y), crit.label), out);
  live(body, () => {
    const a = parseNums(x.value), b = parseLabels(y.value, a.length);
    if (a.length !== b.length || a.length < 2) { put(out, errorBox(L("Aynı uzunlukta iki dizi girin.", "Enter two sequences of the same length."))); return; }
    const r = ml.thresholdTable(a, b, crit.get());
    const best = r.rows.reduce((p, q) => (q.gain > p.gain + 1e-12 ? q : p), r.rows[0]);
    const imp = (cnt) => (crit.get() === "gini" ? ml.gini(cnt) : ml.entropy(cnt));
    put(out, thresholdSvg(r.sorted, r.rows, best), h("p", {}, L("Sıralı: ", "Sorted: "), r.sorted.map(([v, c]) => `${f(v)}(${c})`).join("  "), ` · ${L("üst düğüm", "parent node")} ${crit.get() === "gini" ? "Gini" : "H"} = ${f(r.parent)}`),
      table(L(["eşik t (orta nokta)", "sınıf değişiyor mu?", "sol x ≤ t", "sağ x > t", "ağırlıklı", "kazanç"], ["threshold t (midpoint)", "does the class change?", "left x ≤ t", "right x > t", "weighted", "gain"]), r.rows.map((q) => ({ row: [f(q.t), q.changes ? L("evet", "yes") : L("hayır", "no"), `${q.nl}: ${q.left.join("/")}`, `${q.nr}: ${q.right.join("/")}`, f(q.weighted), f(q.gain)], cls: q === best ? "hl" : "" })), { cls: "compact" }),
      steps([
        { what: L("Değerleri küçükten büyüğe sıralarız ve aday eşikleri, yan yana duran iki değerin orta noktası olarak alırız.", "We sort the values from small to large and take the candidate thresholds as the midpoints of neighbouring values."), formula: L("aday eşik t = (aᵢ + aᵢ₊₁) / 2", "candidate threshold t = (aᵢ + aᵢ₊₁) / 2"), calc: `${L("adaylar", "candidates")}: ${r.rows.map((q) => f(q.t)).join(", ")}` },
        { what: L(`Bölmeden önceki düğümün ${crit.get() === "gini" ? "Gini" : "entropi"} değerini buluruz.`, `We find the ${crit.get() === "gini" ? "Gini" : "entropy"} of the node before the split.`), formula: crit.get() === "gini" ? "Gini = 1 − Σ pᵢ²" : "H = −Σ pᵢ·log₂ pᵢ", calc: L("üst düğüm", "parent node"), result: f(r.parent) },
        { what: L("Her eşik için iki tarafın değerini, o tarafa düşen örneklerin oranıyla ağırlıklandırıp toplarız (tablonun “ağırlıklı” sütunu).", "For each threshold we weight the value of each side by the share of examples that fall on it and add them up (the “weighted” column)."), formula: crit.get() === "gini" ? L("ağırlıklı = (n_sol / n)·Gini(sol) + (n_sağ / n)·Gini(sağ)", "weighted = (n_left / n)·Gini(left) + (n_right / n)·Gini(right)") : L("ağırlıklı = (n_sol / n)·H(sol) + (n_sağ / n)·H(sağ)", "weighted = (n_left / n)·H(left) + (n_right / n)·H(right)"),
          calc: `${L("en iyi eşik", "for the best threshold")} t = ${f(best.t)}${L(" için", "")}: (${best.nl}/${best.nl + best.nr})·${f(imp(best.left))} + (${best.nr}/${best.nl + best.nr})·${f(imp(best.right))}`, result: f(best.weighted) },
        { what: L("Kazanç, bölmenin belirsizliği ne kadar azalttığıdır; en büyük kazancı veren eşik seçilir.", "The gain is how much the split reduces uncertainty; the threshold with the largest gain is chosen."), formula: L("kazanç = üst düğüm − ağırlıklı", "gain = parent node − weighted"), calc: `${f(r.parent)} − ${f(best.weighted)}`, result: f(best.gain),
          note: L(`En iyi bölme x ≤ ${f(best.t)}. Sınavda yalnız sınıfın değiştiği eşiklere bakmak yeter: en iyi eşik her zaman onlardan biridir.`, `The best split is x ≤ ${f(best.t)}. In the exam it is enough to look only at the thresholds where the class changes: the best threshold is always one of them.`) },
      ]));
  });
  return el;
};

W.regtree = () => {
  const { el, body } = frame(L("Regresyon ağacı: SSE ile bölme", "Regression tree: splitting by SSE"));
  const x = h("input", { type: "text", value: "1 2 3 4 5 6", style: { width: "10rem" } });
  const y = h("input", { type: "text", value: "1 2 2 9 10 12", style: { width: "10rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, "x: ", x), h("label", {}, "y: ", y)), out);
  live(body, () => {
    const a = parseNums(x.value), b = parseNums(y.value);
    if (a.length !== b.length || a.length < 2) return;
    const r = ml.regressionSplits(a, b);
    const best = r.rows.reduce((p, q) => (q.total < p.total ? q : p));
    put(out, h("p", {}, L(`Kök (tek yaprak): tahmin ȳ = ${f(r.rootMean)}, SSE = ${f(r.root)}`, `Root (a single leaf): prediction ȳ = ${f(r.rootMean)}, SSE = ${f(r.root)}`)),
      table(L(["eşik", "sol ortalama", "sol SSE", "sağ ortalama", "sağ SSE", "toplam SSE"], ["threshold", "left mean", "left SSE", "right mean", "right SSE", "total SSE"]), r.rows.map((q) => ({ row: [f(q.t), f(q.meanL), f(q.sseL), f(q.meanR), f(q.sseR), f(q.total)], cls: q === best ? "hl" : "" })), { cls: "compact" }),
      steps([
        { what: L("Bölmeden önce bütün örnekler tek bir yapraktadır; yaprak ortalamayı tahmin eder ve hatası kareler toplamıdır.", "Before the split all examples are in one leaf; the leaf predicts the mean and its error is the sum of squares."), formula: "SSE = Σ(y − ȳ)²", calc: `ȳ = ${f(r.rootMean)}, SSE`, result: f(r.root) },
        { what: L("Her aday eşik için iki yaprağın kendi ortalamasını ve kendi SSE'sini hesaplarız (tablonun sütunları).", "For each candidate threshold we compute each leaf's own mean and own SSE (the columns of the table)."), formula: L("toplam SSE = Σ_sol (y − ȳ_sol)² + Σ_sağ (y − ȳ_sağ)²", "total SSE = Σ_left (y − ȳ_left)² + Σ_right (y − ȳ_right)²"),
          calc: L(`en iyi eşik x ≤ ${f(best.t)} için: ${f(best.sseL)} + ${f(best.sseR)}`, `for the best threshold x ≤ ${f(best.t)}: ${f(best.sseL)} + ${f(best.sseR)}`), result: f(best.total) },
        { what: L("Toplam SSE'yi en çok düşüren eşik seçilir.", "The threshold that lowers the total SSE most is chosen."), formula: L("azalma = SSE(kök) − toplam SSE", "decrease = SSE(root) − total SSE"), calc: `${f(r.root)} − ${f(best.total)}`, result: f(r.root - best.total),
          note: L(`Sonuç: x ≤ ${f(best.t)} ise ${f(best.meanL)}, değilse ${f(best.meanR)} tahmin edilir. Her yaprak bir sabit tahmin eder; ağaç bir merdiven işlevidir.`, `Result: predict ${f(best.meanL)} if x ≤ ${f(best.t)}, otherwise ${f(best.meanR)}. Each leaf predicts a constant; the tree is a staircase function.`) },
      ]));
  });
  return el;
};

// ======================================================================= week 6: ensembles
W.vote = () => {
  const { el, body } = frame(L("Kalabalığın bilgeliği: bağımsız oyların çoğunluk hatası", "Wisdom of the crowd: the majority error of independent votes"));
  const n = num(L("üye sayısı n (tek) ", "number of members n (odd) "), 3, { step: 2, min: 1, width: "4rem" }), p = num(L("her birinin doğruluğu p ", "accuracy of each p "), 0.8, { step: 0.05, min: 0, max: 1, width: "4.5rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, n.label, p.label), out);
  live(body, () => {
    const N = Math.max(1, Math.round(n.get())) | 1, P = p.get();
    const terms = [];
    for (let k = Math.floor(N / 2) + 1; k <= N; k++) terms.push([`C(${N},${k})·${f(1 - P, 2)}${sup(k)}·${f(P, 2)}${sup(N - k)}`, f(ml.binom(N, k) * (1 - P) ** k * P ** (N - k), 4)]);
    const series = [1, 3, 5, 7, 9, 11, 15, 21, 31, 51].map((m) => [m, ml.majorityError(m, P)]);
    put(out, h("p", {}, L("Çoğunluk ancak üyelerin yarısından fazlası yanılırsa yanılır. Bu olasılık ", "The majority is wrong only if more than half of the members are wrong. This probability is "), terms.map((t) => t[0]).join(" + "), " = ", terms.map((t) => t[1]).join(" + "), " = ", h("b", {}, f(ml.majorityError(N, P), 4)), L(` (tek üyenin hatası ${f(1 - P)})`, ` (the error of a single member is ${f(1 - P)})`)),
      lines({ series: [{ pts: series, cls: "curve2", name: L("çoğunluk hatası", "majority error"), color: "neg" }], xlim: [1, 51], ylim: [0, Math.max(0.5, 1 - P)], xlabel: "n", ylabel: L("hata", "error") }),
      h("p", { class: "small muted" }, L("p < 0.5 deneyin: kalabalık bu sefer daha kötü olur. Asıl varsayım bağımsızlık: aynı veriyle eğitilen modeller aynı yerde yanılır; bagging, rastgele öznitelikler ve yeniden ağırlıklandırma çeşitlilik üretmek içindir.", "Try p < 0.5: this time the crowd does worse. The key assumption is independence: models trained on the same data are wrong in the same places; bagging, random features and reweighting exist to create diversity.")));
  });
  return el;
};

W.bootstrap = () => {
  const { el, body } = frame(L("Bootstrap: bir örneğin dışarıda kalma olasılığı", "Bootstrap: the probability that an example is left out"));
  const n = num("n ", 10, { step: 1, min: 1, width: "5rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, n.label), out);
  live(body, () => {
    const N = Math.max(1, Math.round(n.get()));
    const q = ml.bootstrapOut(N);
    put(out, h("p", {}, `(1 − 1/${N})${sup(N)} = `, h("b", {}, f(q)), L(`. Yani bir bootstrap örneklemi ortalama olarak örneklerin yaklaşık %${f(100 * (1 - q), 1)} kadarını içerir; geri kalan %${f(100 * q, 1)} kadarı torba dışı (OOB) kalır. n → ∞ için e⁻¹ = 0.368.`, `. So a bootstrap sample contains about ${f(100 * (1 - q), 1)}% of the examples on average; the remaining ${f(100 * q, 1)}% are out of the bag (OOB). As n → ∞ this tends to e⁻¹ = 0.368.`)));
  });
  return el;
};

W.gboost = () => {
  const { el, body } = frame(L("Gradyan artırma (kare kayıp): kalıntıya kütük uydur", "Gradient boosting (squared loss): fit a stump to the residual"));
  const x = h("input", { type: "text", value: "1 2 3 4", style: { width: "8rem" } }), y = h("input", { type: "text", value: "1 3 5 7", style: { width: "8rem" } });
  const eta = num("η ", 0.5, { width: "4rem" }), R = num(L("tur ", "rounds "), 2, { step: 1, min: 1, width: "4rem" }), th = num(L("kütük eşiği (boş = en iyi) ", "stump threshold (empty = best) "), 2.5, { width: "4.5rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, "x: ", x), h("label", {}, "y: ", y), eta.label, R.label, th.label), out);
  live(body, () => {
    const a = parseNums(x.value), b = parseNums(y.value);
    if (a.length !== b.length || a.length < 2) return;
    const thr = th.input.value === "" ? undefined : th.get();
    const res = ml.gradientBoost(a, b, eta.get(), Math.min(20, Math.max(1, Math.round(R.get()))), thr);
    const rows = [["F₀ = ȳ", ...res[0].F.map((v) => f(v)), f(res[0].mse)]];
    for (const r of res.slice(1)) {
      rows.push([L(`kalıntı r = y − F${sub(r.round - 1)}`, `residual r = y − F${sub(r.round - 1)}`), ...r.residuals.map((v) => f(v)), ""]);
      rows.push([L(`kütük x ≤ ${f(r.t)}: sol ${f(r.leftMean)}, sağ ${f(r.rightMean)}`, `stump x ≤ ${f(r.t)}: left ${f(r.leftMean)}, right ${f(r.rightMean)}`), ...a.map((xi) => f(xi <= r.t ? r.leftMean : r.rightMean)), ""]);
      rows.push({ row: [`F${sub(r.round)} = F${sub(r.round - 1)} + η·f`, ...r.F.map((v) => f(v)), f(r.mse)], cls: "hl" });
    }
    put(out, table(["", ...a.map((v) => `x=${f(v)}`), "MSE"], rows, { cls: "compact" }), h("p", { class: "small muted" }, L("η = 1 deneyin: ilk tur hızla iner ama aynı kütük ikinci turda hiçbir şey ekleyemez. Küçük η + çok ağaç (erken durdurmayla) daha iyi genelleşir.", "Try η = 1: the first round drops fast, but the same stump can add nothing in the second round. A small η + many trees (with early stopping) generalizes better.")));
  });
  return el;
};

// ======================================================================= week 7: SVM
W.svmpoint = (ds) => {
  const { el, body } = frame(L("Marj, uzaklık ve menteşe kaybı", "Margin, distance and hinge loss"));
  const w = h("input", { type: "text", value: ds.w || "1 2", style: { width: "6rem" } }), b = num("b ", Number(ds.b ?? -3), { width: "4rem" });
  const t = area(ds.pts || "2 2 +\n1 1 +\n3 0 -\n0 2 -", 4);
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, "w = ", w), b.label), t, out);
  live(body, () => {
    const Wv = parseNums(w.value);
    let pts;
    try { pts = parsePoints(t.value); } catch (e) { put(out, errorBox(e.message)); return; }
    const n = ml.norm(Wv);
    put(out, h("p", {}, L(`‖w‖ = ${f(n)} · marj 1/‖w‖ = `, `‖w‖ = ${f(n)} · margin 1/‖w‖ = `), h("b", {}, f(1 / n)), L(" · sokak genişliği 2/‖w‖ = ", " · street width 2/‖w‖ = "), h("b", {}, f(2 / n))),
      table(L(["nokta", "y", "f(x) = w·x + b", "y·f(x)", "menteşe max(0, 1 − yf)", "uzaklık |f|/‖w‖", "konum"], ["point", "y", "f(x) = w·x + b", "y·f(x)", "hinge max(0, 1 − yf)", "distance |f|/‖w‖", "position"]), pts.map((p) => { const r = ml.svmPoint(Wv, b.get(), p.x, p.y); return [`(${p.x.join(", ")})`, signTxt(p.y), f(r.f), f(r.yf), f(r.hinge), f(r.distance), r.where]; }), { cls: "compact" }),
      h("p", { class: "small muted" }, L("Destek vektörü olabilecekler: y·f(x) ≤ 1 olanlar (α > 0). Sert marj çözümünde hepsi tam y·f = 1'dedir.", "The possible support vectors are those with y·f(x) ≤ 1 (α > 0). In a hard-margin solution they all sit exactly at y·f = 1.")));
  });
  return el;
};

W.softsvm = () => {
  const { el, body } = frame(L("Yumuşak marj: iki adayı ½‖w‖² + C·Σξ ile karşılaştır", "Soft margin: compare two candidates with ½‖w‖² + C·Σξ"));
  const t = area("0 0 -\n1 1 -\n3 0 +\n3 3 +\n1.5 2 +", 5);
  const w1 = h("input", { type: "text", value: "1 0", style: { width: "5rem" } }), b1 = num("b₁ ", -2, { width: "4rem" });
  const w2 = h("input", { type: "text", value: "2 2", style: { width: "5rem" } }), b2 = num("b₂ ", -5, { width: "4rem" });
  const C = h("input", { type: "text", value: "1 10", style: { width: "6rem" } });
  const out = outBox();
  body.append(t, h("div", { class: "controls" }, h("label", {}, "H1: w = ", w1), b1.label, h("label", {}, "H2: w = ", w2), b2.label, h("label", {}, L("C değerleri: ", "C values: "), C)), out);
  live(body, () => {
    let pts;
    try { pts = parsePoints(t.value); } catch (e) { put(out, errorBox(e.message)); return; }
    const H = [[parseNums(w1.value), b1.get()], [parseNums(w2.value), b2.get()]];
    const Cs = parseNums(C.value);
    const objs = H.map(([w, b]) => ml.softObjective(w, b, pts, 1));
    const plot = scatter({ ...bounds(pts, 0.3), equal: true, points: pts, lines: [{ w: H[0][0], b: H[0][1], cls: "accent" }, { w: H[1][0], b: H[1][1] }], xlabel: "x₁", ylabel: "x₂" });
    put(out, h("div", { class: "two-col" }, table([L("nokta", "point"), "y", "ξ (H1)", "ξ (H2)"], pts.map((p, i) => [`(${p.x.join(", ")})`, signTxt(p.y), f(objs[0].slacks[i]), f(objs[1].slacks[i])]), { cls: "compact" }), plot),
      table(["", "½‖w‖²", "Σξ", L("marj 1/‖w‖", "margin 1/‖w‖"), ...Cs.map((c) => `J (C = ${c})`)], H.map(([w], k) => [L(`H${k + 1} (çizgi: ${k ? "koyu" : "renkli"})`, `H${k + 1} (line: ${k ? "dark" : "coloured"})`), f(objs[k].half), f(objs[k].sumXi), f(1 / ml.norm(w)), ...Cs.map((c) => { const J = objs[k].half + c * objs[k].sumXi, J2 = objs[1 - k].half + c * objs[1 - k].sumXi; return { v: f(J) + (J < J2 ? L(" (daha küçük)", " (smaller)") : ""), cls: J < J2 ? "good" : "" }; })]), { cls: "compact" }),
      h("p", { class: "small muted" }, L("Küçük C: geniş marj için birkaç ihlali göze alır (yüksek yanlılık, düşük varyans). Büyük C: ihlal pahalı, dar marj, aykırı noktayı izler (sert marja yaklaşır).", "Small C: accepts a few violations for a wide margin (high bias, low variance). Large C: violations are expensive, the margin is narrow and follows the outlier (close to a hard margin).")));
  });
  return el;
};

W.kernel = () => {
  const { el, body } = frame(L("Çekirdekler: polinom ve RBF", "Kernels: polynomial and RBF"));
  const x = h("input", { type: "text", value: "1 1", style: { width: "5rem" } }), z = h("input", { type: "text", value: "2 0", style: { width: "5rem" } });
  const g = num("γ ", 0.5, { width: "4rem" }), d = num("d ", 2, { step: 1, width: "3.5rem" }), r = num("r ", 0, { width: "3.5rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, "x = ", x), h("label", {}, "z = ", z), g.label, d.label, r.label), out);
  live(body, () => {
    const X = parseNums(x.value), Z = parseNums(z.value);
    if (X.length !== Z.length) return;
    const d2 = ml.sum(X.map((v, i) => (v - Z[i]) ** 2));
    const extra = X.length === 2 && d.get() === 2 && r.get() === 0 && g.get() === 1
      ? (() => { const phi = (v) => [v[0] ** 2, Math.SQRT2 * v[0] * v[1], v[1] ** 2]; return h("p", { class: "small" }, L(`Açık özniteliklerle denetim: φ(x) = ${vec(phi(X))}, φ(z) = ${vec(phi(Z))}, φ(x)·φ(z) = ${f(ml.dot(phi(X), phi(Z)))}`, `Check with explicit features: φ(x) = ${vec(phi(X))}, φ(z) = ${vec(phi(Z))}, φ(x)·φ(z) = ${f(ml.dot(phi(X), phi(Z)))}`)); })()
      : h("p", { class: "small muted" }, L("γ = 1, d = 2, r = 0 seçin: (x·z)² ile φ(x)·φ(z) aynı çıkar, φ(v) = (v₁², √2·v₁v₂, v₂²).", "Choose γ = 1, d = 2, r = 0: (x·z)² and φ(x)·φ(z) come out the same, with φ(v) = (v₁², √2·v₁v₂, v₂²)."));
    put(out, h("p", {}, L(`x·z = ${f(ml.dot(X, Z))} · doğrusal K = ${f(ml.kernels.linear(X, Z))}`, `x·z = ${f(ml.dot(X, Z))} · linear K = ${f(ml.kernels.linear(X, Z))}`)),
      h("p", {}, L(`Polinom K = (γ x·z + r)ᵈ = (${f(g.get())}·${f(ml.dot(X, Z))} + ${f(r.get())})${sup(d.get())} = `, `Polynomial K = (γ x·z + r)ᵈ = (${f(g.get())}·${f(ml.dot(X, Z))} + ${f(r.get())})${sup(d.get())} = `), h("b", {}, f(ml.kernels.poly(X, Z, { gamma: g.get(), d: d.get(), r: r.get() })))),
      h("p", {}, `RBF K = exp(−γ‖x − z‖²) = exp(−${f(g.get())}·${f(d2)}) = `, h("b", {}, f(ml.kernels.rbf(X, Z, { gamma: g.get() })))), extra,
      h("p", { class: "small muted" }, L("γ büyüdükçe benzerlik daha hızlı söner: her destek vektörü yalnız yakın çevresini etkiler, sınır noktaların etrafında adalar yapar (aşırı uyum).", "As γ grows the similarity dies out faster: each support vector affects only its close surroundings, and the boundary forms islands around the points (overfitting).")));
  });
  return el;
};

// ======================================================================= week 8: neural networks
W.mlp = () => {
  const { el, body } = frame(L("2-2-1 ağı: ileri yayılım, geri yayılım, bir adım", "A 2-2-1 network: forward pass, backpropagation, one step"));
  const inputs = {
    W: h("input", { type: "text", value: "0.5 0.5; -1 1", style: { width: "8rem" } }), b: h("input", { type: "text", value: "0 -0.5", style: { width: "6rem" } }),
    v: h("input", { type: "text", value: "1 -1", style: { width: "5rem" } }), c: num("c ", -1, { width: "4rem" }),
    x: h("input", { type: "text", value: "1 2", style: { width: "5rem" } }),
  };
  const y = select("y ", [["1", "1"], ["0", "0"]], "1"), g = select(L("gizli etkinleştirme ", "hidden activation "), [["relu", "ReLU"], ["sigmoid", "sigmoid"], ["tanh", "tanh"]], "relu"), eta = num("η ", 0.1, { width: "4rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("W (satır = gizli nöron) ", "W (row = hidden neuron) "), inputs.W), h("label", {}, "b ", inputs.b), h("label", {}, "v ", inputs.v), inputs.c.label),
    h("div", { class: "controls" }, h("label", {}, "x ", inputs.x), y.label, g.label, eta.label), out);
  live(body, () => {
    const Wm = inputs.W.value.split(";").map(parseNums);
    const r = ml.mlp221({ W: Wm, b: parseNums(inputs.b.value), v: parseNums(inputs.v.value), c: inputs.c.get(), x: parseNums(inputs.x.value), y: Number(y.get()), hidden: g.get(), eta: eta.get() });
    const gn = ml.act[g.get()].name;
    put(out, h("h4", {}, L("İleri yayılım", "Forward pass")), table(L(["adım", "değer"], ["step", "value"]), [
      ["z₁ = w₁₁x₁ + w₁₂x₂ + b₁", f(r.z[0])], [`h₁ = ${gn}(z₁)`, f(r.h[0])], ["z₂ = w₂₁x₁ + w₂₂x₂ + b₂", f(r.z[1])], [`h₂ = ${gn}(z₂)`, f(r.h[1])],
      ["u = v₁h₁ + v₂h₂ + c", f(r.u)], ["ŷ = σ(u)", f(r.yhat)], ["L = −[y ln ŷ + (1−y) ln(1−ŷ)]", f(r.loss)]], { cls: "compact" }),
    h("h4", {}, L("Geri yayılım (delta kuralı)", "Backpropagation (the delta rule)")), table(L(["büyüklük", "ifade", "değer"], ["quantity", "expression", "value"]), [
      ["δ_out", "ŷ − y", f(r.dOut)], ["∂L/∂v₁", "δ_out · h₁", f(r.dv[0])], ["∂L/∂v₂", "δ_out · h₂", f(r.dv[1])], ["∂L/∂c", "δ_out", f(r.dc)],
      ["δ₁", `δ_out · v₁ · ${gn}′(z₁)`, f(r.delta[0])], ["δ₂", `δ_out · v₂ · ${gn}′(z₂)`, f(r.delta[1])],
      ["∂L/∂w₁₁, ∂L/∂w₁₂", "δ₁ · (x₁, x₂)", vec(r.dW[0])], ["∂L/∂w₂₁, ∂L/∂w₂₂", "δ₂ · (x₁, x₂)", vec(r.dW[1])], ["∂L/∂b₁, ∂L/∂b₂", "δ₁, δ₂", vec(r.db)]], { cls: "compact" }),
    h("p", {}, L(`Bir adım sonra (θ ← θ − η∇L): W = [${r.next.W.map((row) => vec(row)).join("; ")}], b = ${vec(r.next.b)}, v = ${vec(r.next.v)}, c = ${f(r.next.c)}`, `After one step (θ ← θ − η∇L): W = [${r.next.W.map((row) => vec(row)).join("; ")}], b = ${vec(r.next.b)}, v = ${vec(r.next.v)}, c = ${f(r.next.c)}`)),
    r.z.some((z) => z <= 0) && g.get() === "relu" ? h("p", { class: "small bad" }, L("Bir gizli nöronda z ≤ 0: ReLU′ = 0, o nöronun giriş ağırlıkları bu örnekte hiç güncellenmez (ölü ReLU).", "A hidden neuron has z ≤ 0: ReLU′ = 0, so that neuron's input weights are not updated at all on this example (dead ReLU).")) : null);
  });
  return el;
};

/** Parse a Boolean formula (¬ ! ~ not, ∧ & and, ∨ | or, parentheses, x1 … xn) to DNF terms. */
export function parseBool(src) {
  const toks = src.replace(/[¬!]/g, " ! ").replace(/&+/g, " & ").replace(/\|+/g, " | ").replace(/∧/g, " & ").replace(/∨/g, " | ").replace(/\(/g, " ( ").replace(/\)/g, " ) ")
    .replace(/\bnot\b/gi, " ! ").replace(/\band\b|\bve\b/gi, " & ").replace(/\bor\b|\bveya\b/gi, " | ").replace(/~/g, " ! ").split(/\s+/).filter(Boolean);
  let i = 0;
  const peek = () => toks[i], eat = (t) => { if (toks[i] !== t) throw new Error(L(`“${t}” bekleniyordu`, `“${t}” was expected`)); i++; };
  const orE = () => { let n = andE(); while (peek() === "|") { i++; n = { op: "or", a: n, b: andE() }; } return n; };
  const andE = () => { let n = notE(); while (peek() === "&") { i++; n = { op: "and", a: n, b: notE() }; } return n; };
  const notE = () => { if (peek() === "!") { i++; return { op: "not", a: notE() }; } return atom(); };
  const atom = () => {
    const t = peek();
    if (t === "(") { i++; const n = orE(); eat(")"); return n; }
    const m = /^x_?(\d+)$/i.exec(t || "");
    if (!m) throw new Error(L(`anlaşılmayan simge: ${t ?? "(son)"}`, `unknown symbol: ${t ?? "(end)"}`));
    i++;
    return { op: "var", i: Number(m[1]) - 1 };
  };
  const ast = orE();
  if (i < toks.length) throw new Error(L(`fazladan simge: ${toks[i]}`, `extra symbol: ${toks[i]}`));
  const dnf = (n, neg = false) => {
    if (n.op === "var") return [[{ i: n.i, neg }]];
    if (n.op === "not") return dnf(n.a, !neg);
    const isAnd = (n.op === "and") !== neg;
    const A = dnf(n.a, neg), B = dnf(n.b, neg);
    if (!isAnd) return [...A, ...B];
    return A.flatMap((x) => B.map((y) => [...x, ...y]));
  };
  let terms = dnf(ast).map((t) => {
    const seen = new Map();
    for (const l of t) { if (seen.has(l.i) && seen.get(l.i) !== l.neg) return null; seen.set(l.i, l.neg); }
    return [...seen.entries()].sort((a, b) => a[0] - b[0]).map(([k, neg]) => ({ i: k, neg }));
  }).filter(Boolean);
  const key = (t) => t.map((l) => (l.neg ? "!" : "") + l.i).join(",");
  const sub = (a, b) => a.every((l) => b.some((m) => m.i === l.i && m.neg === l.neg));
  terms = terms.filter((t, k) => !terms.some((u, j) => j !== k && sub(u, t) && (u.length < t.length || (u.length === t.length && j < k))));
  const uniqT = [...new Map(terms.map((t) => [key(t), t])).values()];
  const nVars = Math.max(0, ...uniqT.flat().map((l) => l.i + 1));
  return { ast, terms: uniqT, nVars };
}
W.boolmlp = (ds) => {
  const { el, body } = frame(L("Boole ifadesinden MLP (step etkinleştirme)", "An MLP from a Boolean expression (step activation)"));
  const inp = h("input", { type: "text", value: ds.expr || "(¬x1 ∧ ¬x2) ∧ (¬x3 ∨ ¬x4)", style: { width: "min(26rem, 100%)" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("ifade: ", "expression: "), inp)), h("p", { class: "field-hint" }, L("¬ (ya da !), ∧ (&), ∨ (|), parantez ve x1, x2, … yazın. step(z) = 1 ⇔ z > 0.", "Type ¬ (or !), ∧ (&), ∨ (|), parentheses and x1, x2, …. step(z) = 1 ⇔ z > 0.")), out);
  live(body, () => {
    let r;
    try { r = parseBool(inp.value); } catch (e) { put(out, errorBox(e.message)); return; }
    if (!r.terms.length) { put(out, h("p", {}, L("İfade hiçbir girdide doğru değil: çıktı nöronu w = 0, b = −1 (hep 0) yeter.", "The expression is true for no input: an output neuron with w = 0, b = −1 (always 0) is enough."))); return; }
    const net = ml.dnfToMLP(r.terms, r.nVars);
    const lit = (l) => (l.neg ? `¬x${sub(l.i + 1)}` : `x${sub(l.i + 1)}`);
    const unitRows = net.units.map((u, k) => [`h${sub(k + 1)}`, u.term.map(lit).join(" ∧ "), u.w.map((w, i) => (w ? `${w > 0 ? "+" : "−"}x${sub(i + 1)}` : "")).filter(Boolean).join(" ") + ` ${u.bias >= 0 ? "+" : "−"} ${f(Math.abs(u.bias))}`,
      (() => { const k = u.term.filter((l) => !l.neg).length; return k ? L(`${k} olumlu değişken olduğu için b = −${k} + 0.5 = ${f(0.5 - k)}`, `${k} positive variable${k > 1 ? "s" : ""}, so b = −${k} + 0.5 = ${f(0.5 - k)}`) : L("olumlu değişken olmadığı için b = 0 + 0.5 = 0.5", "no positive variables, so b = 0 + 0.5 = 0.5"); })()]);
    const X = ml.allBinary(r.nVars);
    const evalAst = (n, x) => (n.op === "var" ? !!x[n.i] : n.op === "not" ? !evalAst(n.a, x) : n.op === "and" ? evalAst(n.a, x) && evalAst(n.b, x) : evalAst(n.a, x) || evalAst(n.b, x));
    const bad = X.filter((x) => ml.evalMLP(net, x).y !== (evalAst(r.ast, x) ? 1 : 0));
    const single = net.units.length === 1;
    put(out, h("p", {}, L("VE'lerin VEYA'sı (DNF): ", "An OR of ANDs (DNF): "), h("strong", {}, r.terms.map((t) => "(" + t.map(lit).join(" ∧ ") + ")").join(" ∨ "))),
      mlpSvg(net, r.nVars),
      table(L(["gizli nöron", "terim (VE)", "z = w·x + b", "neden bu bias?"], ["hidden neuron", "term (AND)", "z = w·x + b", "why this bias?"]), unitRows, { cls: "compact" }),
      h("p", {}, single ? L("Tek terim var: bu nöronun kendisi çıktı olabilir (gizli katman gerekmez).", "There is one term: this neuron itself can be the output (no hidden layer needed).") : L(`Çıktı nöronu (VEYA): y = step(${net.units.map((_, k) => `h${sub(k + 1)}`).join(" + ")} − 0.5).`, `Output neuron (OR): y = step(${net.units.map((_, k) => `h${sub(k + 1)}`).join(" + ")} − 0.5).`)),
      h("p", { class: "small" }, L(`Doğruluk tablosunun ${X.length} satırı denetlendi: `, `All ${X.length} rows of the truth table were checked: `), bad.length ? h("span", { class: "bad" }, L(`${bad.length} satır tutmuyor!`, `${bad.length} rows do not match!`)) : h("span", { class: "good" }, L("hepsi tutuyor", "all match"))),
      h("details", {}, h("summary", { class: "small" }, L("Doğruluk tablosunu göster", "Show the truth table")), table([...Array.from({ length: r.nVars }, (_, i) => `x${sub(i + 1)}`), ...net.units.map((_, k) => `h${sub(k + 1)}`), "y"], X.map((x) => { const e = ml.evalMLP(net, x); return { row: [...x, ...e.h, e.y], cls: e.y ? "hl" : "" }; }), { cls: "center compact" })));
  });
  return el;
};

W.activations = () => {
  const { el, body } = frame(L("Etkinleştirme işlevleri ve türevleri", "Activation functions and their derivatives"));
  const z = num("z ", 0, { width: "4.5rem" });
  const out = outBox();
  body.append(h("div", { class: "controls" }, z.label), out);
  live(body, () => {
    const Z = z.get();
    const xs = Array.from({ length: 121 }, (_, i) => -6 + i * 0.1);
    put(out, h("div", { class: "two-col" },
      lines({ series: [{ pts: xs.map((x) => [x, ml.sigmoid(x)]), cls: "curve1", name: "sigmoid", color: "pos" }, { pts: xs.map((x) => [x, Math.tanh(x)]), cls: "curve2", name: "tanh", color: "neg" }, { pts: xs.map((x) => [x, Math.max(0, x) / 3]), cls: "curve3", name: "ReLU/3", color: "s3" }], xlim: [-6, 6], ylim: [-1, 2], xstep: 2, xlabel: "z" }),
      lines({ series: [{ pts: xs.map((x) => [x, ml.act.sigmoid.d(x)]), cls: "curve1", name: L("σ′ (en çok 0.25)", "σ′ (at most 0.25)"), color: "pos" }, { pts: xs.map((x) => [x, ml.act.tanh.d(x)]), cls: "curve2", name: L("tanh′ (en çok 1)", "tanh′ (at most 1)"), color: "neg" }, { pts: xs.map((x) => [x, x > 0 ? 1 : 0]), cls: "curve3", name: "ReLU′", color: "s3" }], xlim: [-6, 6], ylim: [0, 1.1], xstep: 2, xlabel: "z" })),
    table([L("işlev", "function"), "g(z)", "g′(z)"], ["sigmoid", "tanh", "relu", "step", "sign"].map((k) => [ml.act[k].name, f(ml.act[k].f(Z)), k === "step" || k === "sign" ? L("0 (türev yok)", "0 (no derivative)") : f(ml.act[k].d(Z))]), { cls: "compact" }),
    h("p", { class: "small muted" }, L("Kaybolan gradyan: geri yayılımda her sigmoid katmanı gradyanı en az 4 kat küçültür (σ′ ≤ 0.25); 10 katmanda 0.25¹⁰ ≈ 10⁻⁶. ReLU'nun türevi pozitif bölgede 1'dir.", "Vanishing gradient: in backpropagation every sigmoid layer shrinks the gradient at least 4 times (σ′ ≤ 0.25); over 10 layers that is 0.25¹⁰ ≈ 10⁻⁶. ReLU's derivative is 1 in the positive region.")));
  });
  return el;
};

// ======================================================================= week 9: CNN
W.convlayer = () => {
  const { el, body } = frame(L("Evrişim katmanı: çıktı boyutu ve parametre sayısı", "Convolutional layer: output size and parameter count"));
  const inp = h("input", { type: "text", value: "128 128 16", style: { width: "8rem" } }), k = h("input", { type: "text", value: "3 7", style: { width: "5rem" } });
  const F = num(L("filtre sayısı ", "number of filters "), 64, { step: 1, width: "5rem" }), s = h("input", { type: "text", value: "2 3", style: { width: "5rem" } }), p = h("input", { type: "text", value: "1 2", style: { width: "5rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("girdi: yükseklik genişlik kanal ", "input: height width channels "), inp), h("label", {}, L("filtre kh kw ", "filter kh kw "), k), F.label, h("label", {}, L("adım ", "stride "), s), h("label", {}, L("dolgu ", "padding "), p)), out);
  live(body, () => {
    const [H, Wd, C] = parseNums(inp.value), [kh, kw] = parseNums(k.value), S = parseNums(s.value), P = parseNums(p.value);
    const r = ml.convLayer({ inH: H, inW: Wd, inC: C, filters: F.get(), kh, kw, stride: [S[0], S[1] ?? S[0]], pad: [P[0], P[1] ?? P[0]] });
    put(out, h("p", {}, L(`Yükseklik ⌊(${H} + 2·${P[0]} − ${kh})/${S[0]}⌋ + 1 = ${r.oh}; genişlik ⌊(${Wd} + 2·${P[1] ?? P[0]} − ${kw})/${S[1] ?? S[0]}⌋ + 1 = ${r.ow}; çıktı `, `Height ⌊(${H} + 2·${P[0]} − ${kh})/${S[0]}⌋ + 1 = ${r.oh}; width ⌊(${Wd} + 2·${P[1] ?? P[0]} − ${kw})/${S[1] ?? S[0]}⌋ + 1 = ${r.ow}; output `), h("b", {}, `${r.oh}×${r.ow}×${r.oc}`), L(" (yükseklik × genişlik × kanal)", " (height × width × channels)")),
      h("p", {}, L(`Ağırlık: ${F.get()} filtre × ${kh}×${kw}×${C} = `, `Weights: ${F.get()} filters × ${kh}×${kw}×${C} = `), h("b", {}, r.weights.toLocaleString("en-US")), " · bias: ", h("b", {}, r.biases), L(` · toplam ${(r.weights + r.biases).toLocaleString("en-US")}`, ` · total ${(r.weights + r.biases).toLocaleString("en-US")}`)),
      h("p", { class: "small muted" }, L("Her filtre girdinin bütün kanallarını kapsar (derinliği C); filtre sayısı çıktı kanal sayısıdır. Parametre sayısı girdinin yüksekliğine/genişliğine bağlı değildir: ağırlık paylaşımı.", "Each filter covers all the input's channels (its depth is C); the number of filters is the number of output channels. The parameter count does not depend on the input's height/width: weight sharing.")));
  });
  return el;
};

// ======================================================================= hyperparameter drill
const HYPER_TR = [
  { m: "Genel", hp: "Model esnekliği (derece M, öznitelik sayısı…)", b: "↓", v: "↑", r: "↑", why: "Daha esnek bir model gürültüye de uyar." },
  { m: "Genel", hp: "Eğitim örneği sayısı n", b: "=", v: "↓", r: "↓", why: "Daha çok veri modeli sabitler; modelin biçimini (yanlılığı) değiştirmez." },
  { m: "Genel", hp: "Düzenlileştirme gücü λ", b: "↑", v: "↓", r: "↓", why: "Katsayılar küçülür, model basitleşir." },
  { m: "kNN", hp: "k", b: "↑", v: "↓", r: "↓", why: "Daha çok komşunun ortalaması: sınır düzleşir; k = n çoğunluk sınıfı." },
  { m: "kNN", hp: "Öznitelik sayısı d (ilgisizler dahil)", b: "↓", v: "↑", r: "↑", why: "Boyut laneti: uzaklıklar anlamını yitirir." },
  { m: "kNN", hp: "1/d ağırlıklı oylama (açılırsa)", b: "↓", v: "↑", r: "↑", why: "En yakın komşu baskın olur, model yerelleşir." },
  { m: "PCA", hp: "Bileşen sayısı", b: "↓", v: "↑", r: "↑", why: "Daha çok bilgi ama daha çok gürültü de kalır." },
  { m: "Doğrusal", hp: "Polinom öznitelik derecesi", b: "↓", v: "↑", r: "↑", why: "Hipotez uzayı doğrulardan eğrilere büyür." },
  { m: "Doğrusal", hp: "scikit-learn C (= 1/λ)", b: "↓", v: "↑", r: "↑", why: "Büyük C daha az düzenlileştirme demektir." },
  { m: "Doğrusal / MLP", hp: "Gradyan inişi epoch sayısı (ezberleyebilen modelde)", b: "↓", v: "↑", r: "↑", why: "Uyum eğitim kümesinde sıkılaşır; erken durdurma bir düzenlileştiricidir." },
  { m: L("Karar ağacı", "Decision tree"), hp: "max_depth", b: "↓", v: "↑", r: "↑", why: "Ağaç daha küçük bölgeler oyar; derinlik 1 = karar kütüğü." },
  { m: L("Karar ağacı", "Decision tree"), hp: "min_samples_leaf / min_samples_split", b: "↑", v: "↓", r: "↓", why: "Yaprak başına daha çok örnek: daha basık, kararlı ağaç." },
  { m: L("Karar ağacı", "Decision tree"), hp: "ccp_alpha (budama)", b: "↑", v: "↓", r: "↓", why: "Yaprak sayısı cezalandırılır." },
  { m: L("Karar ağacı", "Decision tree"), hp: "Yaprak sayısı |T|", b: "↓", v: "↑", r: "↑", why: "Modelin karmaşıklığı doğrudan budur." },
  { m: "Rastgele orman", hp: "Ağaç sayısı B (n_estimators)", b: "=", v: "↓", r: "↓", why: "Ortalama daha kararlı olur; hata bir platoya iner, aşırı uyum artmaz. Bedeli zaman." },
  { m: "Rastgele orman", hp: "max_features m", b: "↓", v: "↑", r: "↑", why: "Ağaçlar birbirine benzer (korelasyon artar); m = p torbalamadır." },
  { m: "Rastgele orman", hp: "min_samples_leaf", b: "↑", v: "↓", r: "↓", why: "Gürültülü veride ağaçlar daha az ezberler." },
  { m: "Gradyan artırma", hp: "Ağaç / tur sayısı M", b: "↓", v: "↑", r: "↑", why: "Her tur kalıntıya biraz daha uyar; erken durdurmayla seçilir." },
  { m: "Gradyan artırma", hp: "Öğrenme oranı η", b: "↓", v: "↑", r: "↑", why: "Büyük adımlar kalıntının gürültüsüne hızla uyar." },
  { m: "Gradyan artırma", hp: "Ağaç derinliği", b: "↓", v: "↑", r: "↑", why: "Daha yüksek dereceden etkileşimler." },
  { m: "AdaBoost", hp: "Tur sayısı T", b: "↓", v: "↑", r: "↑", why: "Gürültülü etiketlerin ağırlığını büyütmeyi sürdürür." },
  { m: "SVM", hp: "C (ihlalin bedeli)", b: "↓", v: "↑", r: "↑", why: "Dar marj, az destek vektörü; C → ∞ sert marj." },
  { m: "SVM", hp: "RBF γ", b: "↓", v: "↑", r: "↑", why: "Dar tümsekler, noktaların etrafında adalar; γ → 0 doğrusala yaklaşır." },
  { m: "SVM", hp: "Polinom derecesi d", b: "↓", v: "↑", r: "↑", why: "Kapasite büyür; d > 3 nadiren gerekir." },
  { m: "MLP", hp: "Gizli nöron sayısı (genişlik)", b: "↓", v: "↑", r: "↑", why: "Daha esnek işlev (evrensel yaklaşım)." },
  { m: "MLP", hp: "Katman sayısı (derinlik)", b: "↓", v: "↑", r: "↑", why: "Aynı esneklik daha az nöronla; eğitimi daha zor." },
  { m: "MLP", hp: "Ağırlık sönümü λ (L2)", b: "↑", v: "↓", r: "↓", why: "Ridge ile aynı mantık." },
  { m: "MLP", hp: "Dropout oranı", b: "↑", v: "↓", r: "↓", why: "Her adımda nöronların bir kısmı kapanır: bir tür topluluk/düzenlileştirme." },
  { m: "MLP", hp: "Erken durdurma sabrı (patience)", b: "↓", v: "↑", r: "↑", why: "Daha büyük sabır daha uzun eğitir." },
  { m: "CNN", hp: "Evrişim katmanı / filtre sayısı", b: "↓", v: "↑", r: "↑", why: "Kapasite artar." },
  { m: "CNN", hp: "Havuzlama katmanı sayısı", b: "↑", v: "↓", r: "↓", why: "Uzamsal ayrıntı atılır, parametre azalır." },
  { m: "RNN / Transformer", hp: "Gizli boyut / katman sayısı", b: "↓", v: "↑", r: "↑", why: "Kapasite artar; az veride seyreltme gerekir." },
  { m: "RNN / Transformer", hp: "Gömme boyutu d", b: "↓", v: "↑", r: "↑", why: "Her kelime daha çok sayıyla temsil edilir; kapasite artar." },
  { m: "RNN / Transformer", hp: "Bağlam penceresi / dizi uzunluğu", b: "↓", v: "↑", r: "↑", why: "Daha çok bağlam görülür; dikkatin maliyeti n² ile büyür." },
  { m: "RNN / Transformer", hp: "Dikkat başı sayısı h (d sabit)", b: "=", v: "=", r: "=", why: "Her baş d/h boyutludur; toplam kapasite aynı kalır." },
  { m: "RNN / Transformer", hp: "İnce ayar epoch sayısı", b: "↓", v: "↑", r: "↑", why: "Küçük etiketli veriye giderek daha çok uyar; erken durdurmayla izlenir." },
  { m: "RNN / Transformer", hp: "İnce ayar öğrenme oranı", b: "=", v: "↑", r: "↑", why: "Büyük oran ön eğitimde öğrenilen bilgiyi siler." },
  { m: "k-ortalamalar", hp: "Küme sayısı k", b: "↓", v: "↑", r: "↑", why: "WCSS hep düşer; k = n iken her nokta kendi kümesidir." },
  { m: "Pekiştirmeli öğrenme", hp: "Durum sayısı", b: "↓", v: "↑", r: "↑", why: "Daha ince gösterim; ama her durum daha az ziyaret edilir ve kestirimler gürültülenir." },
  { m: "Pekiştirmeli öğrenme", hp: "Az keşif (yetersiz keşif)", b: "↑", v: "↑", r: "↑", why: "Ajan az sayıdaki deneyimine uyar; denenmemiş eylemlerin değerleri yanlış kalır ve yetersiz bir politikada takılır." },
  { m: "Pekiştirmeli öğrenme", hp: "Aşırı sömürü", b: "↑", v: "↑", r: "↑", why: "Hep bilinen en iyi eylem seçilir; daha iyi eylemler keşfedilmez ve politika gördüğü dar deneyime göre ezberlenir." },
];
const HYPER_EN = [
  { m: "General", hp: "Model flexibility (degree M, number of features…)", b: "↓", v: "↑", r: "↑", why: "A more flexible model fits the noise too." },
  { m: "General", hp: "Number of training examples n", b: "=", v: "↓", r: "↓", why: "More data steadies the model; it does not change the model's form (its bias)." },
  { m: "General", hp: "Regularization strength λ", b: "↑", v: "↓", r: "↓", why: "The coefficients shrink and the model gets simpler." },
  { m: "kNN", hp: "k", b: "↑", v: "↓", r: "↓", why: "Averaging more neighbours flattens the boundary; k = n gives the majority class." },
  { m: "kNN", hp: "Number of features d (irrelevant ones included)", b: "↓", v: "↑", r: "↑", why: "The curse of dimensionality: distances lose their meaning." },
  { m: "kNN", hp: "1/d-weighted voting (when switched on)", b: "↓", v: "↑", r: "↑", why: "The nearest neighbour dominates and the model becomes more local." },
  { m: "PCA", hp: "Number of components", b: "↓", v: "↑", r: "↑", why: "More information, but more noise stays in too." },
  { m: "Linear", hp: "Degree of polynomial features", b: "↓", v: "↑", r: "↑", why: "The hypothesis space grows from lines to curves." },
  { m: "Linear", hp: "scikit-learn C (= 1/λ)", b: "↓", v: "↑", r: "↑", why: "A large C means less regularization." },
  { m: "Linear / MLP", hp: "Number of gradient descent epochs (for a model that can memorise)", b: "↓", v: "↑", r: "↑", why: "The fit to the training set tightens; early stopping is a regularizer." },
  { m: "Decision tree", hp: "max_depth", b: "↓", v: "↑", r: "↑", why: "The tree carves smaller regions; depth 1 = a decision stump." },
  { m: "Decision tree", hp: "min_samples_leaf / min_samples_split", b: "↑", v: "↓", r: "↓", why: "More examples per leaf: a flatter, more stable tree." },
  { m: "Decision tree", hp: "ccp_alpha (pruning)", b: "↑", v: "↓", r: "↓", why: "The number of leaves is penalised." },
  { m: "Decision tree", hp: "Number of leaves |T|", b: "↓", v: "↑", r: "↑", why: "This is the model's complexity directly." },
  { m: "Random forest", hp: "Number of trees B (n_estimators)", b: "=", v: "↓", r: "↓", why: "The average gets more stable; the error levels off at a plateau and overfitting does not grow. The cost is time." },
  { m: "Random forest", hp: "max_features m", b: "↓", v: "↑", r: "↑", why: "The trees look more alike (correlation grows); m = p is bagging." },
  { m: "Random forest", hp: "min_samples_leaf", b: "↑", v: "↓", r: "↓", why: "On noisy data the trees memorise less." },
  { m: "Gradient boosting", hp: "Number of trees / rounds M", b: "↓", v: "↑", r: "↑", why: "Each round fits the residual a little more; chosen with early stopping." },
  { m: "Gradient boosting", hp: "Learning rate η", b: "↓", v: "↑", r: "↑", why: "Large steps quickly fit the noise in the residual." },
  { m: "Gradient boosting", hp: "Tree depth", b: "↓", v: "↑", r: "↑", why: "Higher-order interactions." },
  { m: "AdaBoost", hp: "Number of rounds T", b: "↓", v: "↑", r: "↑", why: "It keeps increasing the weight of noisy labels." },
  { m: "SVM", hp: "C (the cost of a violation)", b: "↓", v: "↑", r: "↑", why: "A narrow margin and few support vectors; C → ∞ is a hard margin." },
  { m: "SVM", hp: "RBF γ", b: "↓", v: "↑", r: "↑", why: "Narrow bumps and islands around the points; γ → 0 approaches a linear model." },
  { m: "SVM", hp: "Polynomial degree d", b: "↓", v: "↑", r: "↑", why: "The capacity grows; d > 3 is rarely needed." },
  { m: "MLP", hp: "Number of hidden neurons (width)", b: "↓", v: "↑", r: "↑", why: "A more flexible function (universal approximation)." },
  { m: "MLP", hp: "Number of layers (depth)", b: "↓", v: "↑", r: "↑", why: "The same flexibility with fewer neurons; harder to train." },
  { m: "MLP", hp: "Weight decay λ (L2)", b: "↑", v: "↓", r: "↓", why: "The same idea as ridge." },
  { m: "MLP", hp: "Dropout rate", b: "↑", v: "↓", r: "↓", why: "Some neurons are switched off at each step: a kind of ensemble/regularization." },
  { m: "MLP", hp: "Early stopping patience", b: "↓", v: "↑", r: "↑", why: "More patience trains longer." },
  { m: "CNN", hp: "Number of convolutional layers / filters", b: "↓", v: "↑", r: "↑", why: "The capacity grows." },
  { m: "CNN", hp: "Number of pooling layers", b: "↑", v: "↓", r: "↓", why: "Spatial detail is thrown away and the parameters shrink." },
  { m: "RNN / Transformer", hp: "Hidden size / number of layers", b: "↓", v: "↑", r: "↑", why: "The capacity grows; with little data, dropout is needed." },
  { m: "RNN / Transformer", hp: "Embedding size d", b: "↓", v: "↑", r: "↑", why: "Each word is represented with more numbers; the capacity grows." },
  { m: "RNN / Transformer", hp: "Context window / sequence length", b: "↓", v: "↑", r: "↑", why: "More context is seen; the cost of attention grows with n²." },
  { m: "RNN / Transformer", hp: "Number of attention heads h (d fixed)", b: "=", v: "=", r: "=", why: "Each head has size d/h; the total capacity stays the same." },
  { m: "RNN / Transformer", hp: "Number of fine-tuning epochs", b: "↓", v: "↑", r: "↑", why: "It fits the small labelled set more and more; watched with early stopping." },
  { m: "RNN / Transformer", hp: "Fine-tuning learning rate", b: "=", v: "↑", r: "↑", why: "A large rate wipes out what was learned in pre-training." },
  { m: "k-means", hp: "Number of clusters k", b: "↓", v: "↑", r: "↑", why: "WCSS always falls; at k = n every point is its own cluster." },
  { m: "Reinforcement learning", hp: "Number of states", b: "↓", v: "↑", r: "↑", why: "A finer representation, but each state is visited less and the estimates get noisy." },
  { m: "Reinforcement learning", hp: "Little exploration (too little)", b: "↑", v: "↑", r: "↑", why: "The agent fits its small experience; the values of untried actions stay wrong and it gets stuck in a poor policy." },
  { m: "Reinforcement learning", hp: "Too much exploitation", b: "↑", v: "↑", r: "↑", why: "The best known action is always chosen; better actions are never discovered and the policy is memorised from its narrow experience." },
];
export const HYPER = L(HYPER_TR, HYPER_EN);
W.hyper = (ds) => {
  const { el, body } = frame(L("“X artarsa?” alıştırması", "“What if X increases?” practice"), L("Alıştırma", "Practice"));
  const models = ml.uniq(HYPER.map((r) => r.m));
  const offM = (m) => /^(RNN|Pekiştirmeli|Reinforcement)/.test(m);
  const filt = select("model ", [["", L("hepsi (önce finaldekiler)", "all (final topics first)")], ["final", L("yalnızca finaldekiler", "only final topics")], ...models.map((m) => [m, offM(m) ? `${m}${L(" (finalde yok)", " (not on final)")}` : m])], ds.model || "");
  const out = outBox();
  const opts = [["", "?"], ["↑", L("artar ↑", "increases ↑")], ["↓", L("azalır ↓", "decreases ↓")], ["=", L("değişmez =", "unchanged =")]];
  body.append(h("p", { class: "field-hint" }, L("Her satırda yanlılık, varyans ve aşırı uyum riskini seçin, sonra denetleyin. Kural: model esnekleşiyorsa yanlılık düşer, varyans ve risk yükselir; katılaşıyorsa tersi.", "In each row choose bias, variance and overfitting risk, then check. The rule: if the model gets more flexible, bias falls and variance and risk rise; if it gets stiffer, the opposite.")),
    h("div", { class: "controls" }, filt.label, button(L("Denetle", "Check"), () => check(), "primary"), button(L("Cevapları göster", "Show the answers"), () => check(true)), button(L("Sıfırla", "Reset"), () => draw())), out);
  let rows = [];
  const draw = () => {
    const sel = HYPER.filter((r) => (filt.get() === "final" ? !offM(r.m) : !filt.get() || r.m === filt.get()))
      .sort((a, b) => offM(a.m) - offM(b.m));
    rows = sel.map((r) => ({ r, s: [0, 1, 2].map(() => h("select", {}, opts.map(([v, t]) => h("option", { value: v }, t)))), why: h("td", { class: "small muted" }), tr: null }));
    const group = (t, out) => h("tr", { class: "hp-group" + (out ? " out" : "") }, h("th", { colspan: 5 }, t));
    const split = rows.some((x) => offM(x.r.m)) && rows.some((x) => !offM(x.r.m));
    const tb = h("tbody", {}, rows.flatMap((x, i) => [
      split && i === 0 ? group(L("Finalde çıkan konular (1–9. ve 11. hafta)", "Topics on the final (weeks 1–9 and 11)")) : null,
      split && offM(x.r.m) && !offM(rows[i - 1].r.m) ? group(L("Finalde çıkmayan konular (10. ve 12. hafta): sınavdan önce bunlara vakit ayırmayın", "Topics not on the final (weeks 10 and 12): do not spend time on these before the exam"), true) : null,
      (x.tr = h("tr", { class: "hp-row" }, h("td", {}, h("span", { class: "muted small" }, x.r.m + " · "), x.r.hp, offM(x.r.m) ? [" ", h("span", { class: "fin-tag out" }, L("finalde yok", "not on final"))] : null), ...x.s.map((s, i) => h("td", { "data-label": [L("Yanlılık", "Bias"), L("Varyans", "Variance"), L("Aşırı uyum riski", "Overfitting risk")][i] }, s)), x.why)),
    ].filter(Boolean)));
    put(out, h("div", { class: "table-wrap" }, h("table", { class: "simple hp-table" }, h("thead", {}, h("tr", {}, h("th", {}, L("Arttıkça…", "As it increases…")), h("th", {}, L("Yanlılık", "Bias")), h("th", {}, L("Varyans", "Variance")), h("th", {}, L("Aşırı uyum riski", "Overfitting risk")), h("th", {}, L("Neden", "Why")))), tb)), h("p", { class: "hp-score" }));
  };
  const check = (reveal = false) => {
    let ok = 0;
    for (const x of rows) {
      const want = [x.r.b, x.r.v, x.r.r];
      if (reveal) x.s.forEach((s, i) => (s.value = want[i]));
      const good = x.s.every((s, i) => s.value === want[i]);
      x.s.forEach((s, i) => s.classList.toggle("no", s.value !== want[i]));
      x.tr.classList.toggle("ok", good); x.tr.classList.toggle("no", !good);
      x.why.textContent = x.r.why;
      if (good) ok++;
    }
    $(".hp-score", out).textContent = reveal ? L("Cevaplar yazıldı.", "The answers are filled in.") : L(`${ok} / ${rows.length} satır tamamen doğru.`, `${ok} / ${rows.length} rows fully right.`);
  };
  filt.input.addEventListener("change", draw);
  draw();
  return el;
};

// ======================================================================= drill (random problems with answer checking)
const LN_TABLE = "ln 2 = 0.693, ln 3 = 1.099, ln 5 = 1.609, ln 7 = 1.946";
const GEN = {
  ig: { title: L("Bilgi kazancı (ID3 kökü)", "Information gain (ID3 root)"), wk: 5, make(R) {
    const feats = ["A", "B", "C"], vals = [["a1", "a2"], ["b1", "b2", "b3"], ["c1", "c2"]];
    const n = R.int(6, 8);
    let rows;
    for (let tries = 0; tries < 50; tries++) {
      rows = Array.from({ length: n }, () => ({ A: R.pick(vals[0]), B: R.pick(vals[1]), C: R.pick(vals[2]), y: R() < 0.55 ? "+" : "−" }));
      const ys = rows.map((r) => r.y);
      if (ys.includes("+") && ys.includes("−") && feats.every((ft) => ml.uniq(rows.map((r) => r[ft])).length > 1)) break;
    }
    const stats = feats.map((ft) => ml.splitStats(rows, ft, "y", ["+", "−"]));
    return {
      prompt: [h("p", {}, L("Her öznitelik için bilgi kazancını bulun (3 ondalık) ve kökü seçin.", "Find the information gain of each feature (3 decimals) and choose the root.")), table(["#", ...feats, "y"], rows.map((r, i) => [i + 1, r.A, r.B, r.C, r.y]), { cls: "center compact" })],
      fields: [{ label: "H(D)", v: ml.entropy(ml.countClasses(rows, "y", ["+", "−"])) }, ...stats.map((s) => ({ label: `IG(${s.feature})`, v: s.gain }))],
      solution: () => [table(L(["öznitelik", "dallar n(+/−) H", "ağırlıklı H", "IG"], ["feature", "branches n(+/−) H", "weighted H", "IG"]), stats.map((s) => [s.feature, s.branches.map((b) => `${b.value}: ${b.n}(${b.counts.join("/")}) ${f(b.imp)}`).join("; "), f(s.weighted), f(s.gain)]), { cls: "compact" }),
        h("p", {}, L("Kök: ", "Root: "), h("b", {}, stats.reduce((a, b) => (b.gain > a.gain + 1e-12 ? b : a)).feature))],
    };
  } },
  metrics: { title: L("Karmaşıklık matrisi ve ölçütler", "Confusion matrix and metrics"), wk: 2, make(R) {
    const n = R.int(10, 14);
    const y = Array.from({ length: n }, () => (R() < 0.45 ? 1 : 0)), p = y.map((t) => (R() < 0.75 ? t : 1 - t));
    if (!y.includes(1)) y[0] = 1;
    if (!p.includes(1)) p[1] = 1;
    const c = ml.confusion(y, p), m = ml.metrics(c);
    return {
      prompt: [h("p", {}, L("Pozitif sınıf 1. Accuracy, precision, recall ve F1'i bulun.", "The positive class is 1. Find accuracy, precision, recall and F1.")), table([L("örnek", "example"), ...y.map((_, i) => i + 1)], [[L("gerçek", "actual"), ...y], [L("tahmin", "predicted"), ...p]], { cls: "center compact" })],
      fields: [{ label: "Accuracy", v: m.accuracy }, { label: "Precision", v: m.precision }, { label: "Recall", v: m.recall }, { label: "F1", v: m.f1 }],
      solution: () => [table([L("örnek", "example"), ...y.map((_, i) => i + 1)], [[L("durum", "outcome"), ...c.tags.map(tag)]], { cls: "center compact" }), cmTable(c), metricRows(m, c)],
    };
  } },
  knn: { title: L("kNN elle", "kNN by hand"), wk: 3, make(R) {
    const pts = [];
    const used = new Set();
    while (pts.length < 7) { const x = [R.int(0, 7), R.int(0, 7)]; const k = x.join(); if (used.has(k)) continue; used.add(k); pts.push({ x, y: x[0] + x[1] + R.int(-2, 2) > 7 ? -1 : 1, name: String.fromCharCode(65 + pts.length) }); }
    let q; do { q = [R.int(1, 6), R.int(1, 6)]; } while (used.has(q.join()));
    const rank = ml.knnRank(pts, q);
    const ans = [1, 3, 5].map((k) => ml.knnVote(rank, k).label);
    return {
      prompt: [h("p", {}, L(`Sorgu q = (${q.join(", ")}). Öklid uzaklığıyla k = 1, 3, 5 için kararı +1 / −1 olarak yazın (eşitlikte sıradaki ad önce).`, `Query q = (${q.join(", ")}). With Euclidean distance, write the decision for k = 1, 3, 5 as +1 / −1 (on a tie, the earlier name comes first).`)), table([L("nokta", "point"), "x₁", "x₂", L("sınıf", "class")], pts.map((p) => [p.name, p.x[0], p.x[1], signTxt(p.y)]), { cls: "center compact" })],
      fields: ans.map((a, i) => ({ label: `k = ${[1, 3, 5][i]}`, v: a, tol: 0 })),
      solution: () => [table([L("sıra", "rank"), L("nokta", "point"), "d²", L("sınıf", "class")], rank.map((p, i) => [i + 1, p.name, f(p.d), signTxt(p.y)]), { cls: "compact" }), h("p", {}, ans.map((a, i) => `k=${[1, 3, 5][i]}: ${signTxt(a)}`).join(" · "))],
    };
  } },
  perceptron: { title: L("Perceptron, bir epoch", "Perceptron, one epoch"), wk: 4, make(R) {
    const pts = Array.from({ length: 4 }, () => { const x = [R.int(-1, 3), R.int(-1, 3)]; return { x, y: x[0] - x[1] + R.pick([-0.5, 0.5]) > 0 ? 1 : -1 }; });
    const w0 = [R.pick([-1, -0.5, 0, 0.5]), R.pick([-0.5, 0, 0.5, 1])], b0 = R.pick([-0.5, 0, 0.5]), eta = R.pick([0.5, 1]);
    const r = ml.perceptron(pts, w0, b0, eta, { epochs: 1 });
    return {
      prompt: [h("p", {}, L(`Başlangıç w = ${vec(w0)}, b = ${f(b0)}, η = ${f(eta)}. z ≥ 0 ise ŷ = +1. Örnekleri sırayla bir kez işleyin; son w ve b nedir?`, `Start with w = ${vec(w0)}, b = ${f(b0)}, η = ${f(eta)}. ŷ = +1 if z ≥ 0. Process the examples once in order; what are the final w and b?`)), table(["#", "x₁", "x₂", "y"], pts.map((p, i) => [i + 1, f(p.x[0]), f(p.x[1]), signTxt(p.y)]), { cls: "center compact" })],
      fields: [{ label: "w₁", v: r.w[0] }, { label: "w₂", v: r.w[1] }, { label: "b", v: r.b }],
      solution: () => [table(["#", "z", "ŷ", L("hata?", "error?"), "w", "b"], r.passes[0].steps.map((s) => [s.i + 1, f(s.z), signTxt(s.pred), s.wrong ? L("evet", "yes") : L("hayır", "no"), vec(s.w), f(s.b)]), { cls: "compact" })],
    };
  } },
  logistic: { title: L("Lojistik regresyon adımı", "Logistic regression step"), wk: 4, make(R) {
    const x = [R.int(-1, 2), R.int(0, 2)], y = R.pick([0, 1]), eta = R.pick([0.2, 0.4, 0.5]);
    const r = ml.logisticStep([0, 0], 0, x, y, eta);
    return {
      prompt: [h("p", {}, L(`w = (0, 0), b = 0, η = ${eta}, tek örnek x = (${x.join(", ")}), y = ${y}. Bir gradyan adımından sonra w ve b?`, `w = (0, 0), b = 0, η = ${eta}, one example x = (${x.join(", ")}), y = ${y}. What are w and b after one gradient step?`))],
      fields: [{ label: L("p (önce)", "p (before)"), v: r.p }, { label: "w₁", v: r.w[0] }, { label: "w₂", v: r.w[1] }, { label: "b", v: r.b }],
      solution: () => [h("p", {}, L(`Başlangıçta w = 0 olduğu için z = 0 ve p = σ(0) = 0.5 olur. Çıktı hatası p − y = ${f(r.gb)}. ∇w = ${vec(r.gw)}. w = ${vec(r.w)}, b = ${f(r.b)}. Yeni p = σ(${f(r.z2)}) = ${f(r.p2)}.`, `Since w = 0 at the start, z = 0 and p = σ(0) = 0.5. The output error is p − y = ${f(r.gb)}. ∇w = ${vec(r.gw)}. w = ${vec(r.w)}, b = ${f(r.b)}. The new p = σ(${f(r.z2)}) = ${f(r.p2)}.`))],
    };
  } },
  scaling: { title: L("min-max ve z-score", "min-max and z-score"), wk: 2, make(R) {
    let xs; do { xs = Array.from({ length: R.int(4, 6) }, () => R.int(0, 12)); } while (ml.uniq(xs).length < 3);
    const t = R.int(0, 14);
    const mm = ml.minmax([t], xs).values[0], z = ml.zscore([t], xs);
    return {
      prompt: [h("p", {}, L(`Eğitim verisi: ${xs.join(", ")}. Test değeri ${t}'i eğitim parametreleriyle ölçekleyin (σ hesaplanırken kare toplamı n'ye bölünür).`, `Training data: ${xs.join(", ")}. Scale the test value ${t} with the training parameters (for σ, the sum of squares is divided by n).`))],
      fields: [{ label: "μ", v: z.mean }, { label: "σ", v: z.sd }, { label: "min-max", v: mm }, { label: "z", v: z.values[0] }],
      solution: () => [h("p", {}, L(`min = ${Math.min(...xs)}, max = ${Math.max(...xs)}, μ = ${f(z.mean)}, σ = ${f(z.sd)}. Bu değerlerle min-max sonucu ${f(mm)}, z-skoru ${f(z.values[0])} olur.`, `min = ${Math.min(...xs)}, max = ${Math.max(...xs)}, μ = ${f(z.mean)}, σ = ${f(z.sd)}. With these values the min-max result is ${f(mm)} and the z-score ${f(z.values[0])}.`))],
    };
  } },
  auc: { title: L("ROC-AUC (çift sayma)", "ROC-AUC (counting pairs)"), wk: 2, make(R) {
    const n = R.int(6, 9);
    let l; do { l = Array.from({ length: n }, () => R() < 0.5); } while (!l.includes(true) || !l.includes(false));
    const r = ml.roc(l);
    return {
      prompt: [h("p", {}, L(`Skora göre sıralı (yüksekten düşüğe) gerçek sınıflar: ${l.map((v) => (v ? "+" : "−")).join(" ")}. AUC?`, `Actual classes sorted by score (high to low): ${l.map((v) => (v ? "+" : "−")).join(" ")}. AUC?`))],
      fields: [{ label: "AUC", v: r.auc }],
      solution: () => [h("p", {}, L(`${r.P} pozitif, ${r.N} negatif. Her negatifin önündeki pozitifler toplamı ${r.goodPairs} olduğu için AUC = ${r.goodPairs}/${r.pairs} = ${f(r.auc)}.`, `${r.P} positives, ${r.N} negatives. The positives ahead of each negative add up to ${r.goodPairs}, so AUC = ${r.goodPairs}/${r.pairs} = ${f(r.auc)}.`))],
    };
  } },
  adaboost: { title: L("AdaBoost turu", "AdaBoost round"), wk: 6, make(R) {
    const n = R.pick([8, 10]), k = R.int(1, 3);
    const w = Array(n).fill(1 / n), y = Array(n).fill(1), hh = y.map((_, i) => (i < k ? -1 : 1));
    const r = ml.adaboostRound(w, y, hh);
    return {
      prompt: [h("p", {}, L(`${n} örnek, eşit ağırlık 1/${n}. Seçilen kütük ${k} örnekte yanılıyor. ε, α ve normalleştirilmiş yeni ağırlıklar? (${LN_TABLE})`, `${n} examples with equal weight 1/${n}. The chosen stump is wrong on ${k} examples. What are ε, α and the normalized new weights? (${LN_TABLE})`))],
      fields: [{ label: "ε", v: r.eps }, { label: "α", v: r.alpha }, { label: L("yanlış w", "wrong w"), v: r.next[0] }, { label: L("doğru w", "right w"), v: r.next[n - 1] }],
      solution: () => [h("p", {}, L(`ε = ${k}/${n} = ${f(r.eps)}; α = ½ ln(${f(1 - r.eps)}/${f(r.eps)}) = ${f(r.alpha)}. Kestirme: yanlışlar × 1/(2ε) = ${f(r.factorWrong)} → ${f(r.next[0])}; doğrular × 1/(2(1−ε)) = ${f(r.factorRight)} → ${f(r.next[n - 1])}. Yanlışların toplamı 0.5.`, `ε = ${k}/${n} = ${f(r.eps)}; α = ½ ln(${f(1 - r.eps)}/${f(r.eps)}) = ${f(r.alpha)}. Shortcut: wrong ones × 1/(2ε) = ${f(r.factorWrong)} → ${f(r.next[0])}; right ones × 1/(2(1−ε)) = ${f(r.factorRight)} → ${f(r.next[n - 1])}. The wrong ones add up to 0.5.`))],
    };
  } },
  svm: { title: L("SVM: f(x), uzaklık, menteşe", "SVM: f(x), distance, hinge"), wk: 7, make(R) {
    const w = [R.int(-2, 2) || 1, R.int(-2, 2) || 1], b = R.int(-3, 3), x = [R.int(-1, 3), R.int(-1, 3)], y = R.pick([1, -1]);
    const p = ml.svmPoint(w, b, x, y);
    return {
      prompt: [h("p", {}, L(`w = ${vec(w)}, b = ${b}, nokta x = (${x.join(", ")}), y = ${signTxt(y)}. f(x), sınıra uzaklık, menteşe kaybı ve marj?`, `w = ${vec(w)}, b = ${b}, point x = (${x.join(", ")}), y = ${signTxt(y)}. f(x), distance to the boundary, hinge loss and margin?`))],
      fields: [{ label: "f(x)", v: p.f }, { label: L("uzaklık", "distance"), v: p.distance }, { label: L("menteşe", "hinge"), v: p.hinge }, { label: L("marj 1/‖w‖", "margin 1/‖w‖"), v: 1 / ml.norm(w) }],
      solution: () => [h("p", {}, L(`f = ${f(p.f)}, ‖w‖ = ${f(ml.norm(w))}, uzaklık |f|/‖w‖ = ${f(p.distance)}, y·f = ${f(p.yf)}; menteşe kaybı max(0, 1 − y·f) = ${f(p.hinge)} (${p.where}).`, `f = ${f(p.f)}, ‖w‖ = ${f(ml.norm(w))}, distance |f|/‖w‖ = ${f(p.distance)}, y·f = ${f(p.yf)}; hinge loss max(0, 1 − y·f) = ${f(p.hinge)} (${p.where}).`))],
    };
  } },
  lsq: { title: L("En küçük kareler", "Least squares"), wk: 4, make(R) {
    const x = [1, 2, 3, 4], a = R.pick([0.5, 1, 1.5, 2]), c = R.int(0, 2);
    const y = x.map((v) => Math.round(c + a * v + R.pick([-1, 0, 0, 1]) * 0.5 * 2) );
    const r = ml.leastSquares1(x, y);
    return {
      prompt: [h("p", {}, L(`x = (${x.join(", ")}), y = (${y.join(", ")}). y = w₀ + w₁x doğrusunu ve MSE'yi bulun.`, `x = (${x.join(", ")}), y = (${y.join(", ")}). Find the line y = w₀ + w₁x and the MSE.`))],
      fields: [{ label: "w₁", v: r.w1 }, { label: "w₀", v: r.w0 }, { label: "MSE", v: r.mse }],
      solution: () => [h("p", {}, L(`x̄ = ${f(r.xbar)}, ȳ = ${f(r.ybar)}, Σ(x−x̄)(y−ȳ) = ${f(r.sxy)}, Σ(x−x̄)² = ${f(r.sxx)}; buradan w₁ = ${f(r.w1)}, w₀ = ${f(r.w0)}; MSE = ${f(r.mse)}.`, `x̄ = ${f(r.xbar)}, ȳ = ${f(r.ybar)}, Σ(x−x̄)(y−ȳ) = ${f(r.sxy)}, Σ(x−x̄)² = ${f(r.sxx)}; so w₁ = ${f(r.w1)}, w₀ = ${f(r.w0)}; MSE = ${f(r.mse)}.`))],
    };
  } },
  vote: { title: L("Çoğunluk oyu hatası", "Majority vote error"), wk: 6, make(R) {
    const n = R.pick([3, 5]), p = R.pick([0.6, 0.7, 0.8, 0.9]);
    return { prompt: [h("p", {}, L(`${n} bağımsız sınıflandırıcı, her biri %${Math.round(p * 100)} doğru. Çoğunluk oyunun hata olasılığı?`, `${n} independent classifiers, each ${Math.round(p * 100)}% accurate. What is the error probability of the majority vote?`))], fields: [{ label: L("hata", "error"), v: ml.majorityError(n, p) }],
      solution: () => [h("p", {}, L(`En az ${Math.floor(n / 2) + 1} üye yanılmalı: Σ C(${n},k)·${f(1 - p, 1)}^k·${f(p, 1)}^(${n}−k) = ${f(ml.majorityError(n, p), 4)}.`, `At least ${Math.floor(n / 2) + 1} members must be wrong: Σ C(${n},k)·${f(1 - p, 1)}^k·${f(p, 1)}^(${n}−k) = ${f(ml.majorityError(n, p), 4)}.`))] };
  } },
  softmax: { title: "Softmax", wk: 4, make(R) {
    const z = [R.int(-1, 2), R.int(-1, 2), R.int(-1, 2)], k = R.int(0, 2);
    const p = ml.softmax(z);
    return { prompt: [h("p", {}, L(`Skorlar z = (${z.join(", ")}). Olasılıklar ve doğru sınıf ${k + 1} iken çapraz entropi kaybı? (e = 2.718, e⁻¹ = 0.368, e² = 7.389)`, `Scores z = (${z.join(", ")}). The probabilities, and the cross-entropy loss when the true class is ${k + 1}? (e = 2.718, e⁻¹ = 0.368, e² = 7.389)`))],
      fields: [...p.map((v, i) => ({ label: `p${i + 1}`, v })), { label: L("kayıp", "loss"), v: -Math.log(p[k]) }],
      solution: () => [h("p", {}, L(`eᶻ = ${vec(z.map(Math.exp))}, toplamları ${f(ml.sum(z.map(Math.exp)))}; her birini bu toplama bölünce p = ${vec(p)}; −ln p${k + 1} = ${f(-Math.log(p[k]))}.`, `eᶻ = ${vec(z.map(Math.exp))}, their sum is ${f(ml.sum(z.map(Math.exp)))}; dividing each by this sum gives p = ${vec(p)}; −ln p${k + 1} = ${f(-Math.log(p[k]))}.`))] };
  } },
  // ---------------------------------------------------------------- final topics (weeks 9–12); wk = page that teaches it
  convsize: { title: L("Evrişim: çıktı boyutu ve parametre", "Convolution: output size and parameters"), wk: 9, make(R) {
    const n = R.pick([28, 32, 64, 100, 128]), k = R.pick([3, 5, 7]), p = R.pick([0, 1, 2]), s = R.pick([1, 2, 3]), C = R.pick([1, 3, 16, 32]), F = R.pick([8, 16, 32, 64]);
    const o = Math.floor((n + 2 * p - k) / s) + 1, par = (k * k * C + 1) * F;
    return {
      prompt: [h("p", {}, L(`Girdi ${n}×${n}×${C} (yükseklik ${n}, genişlik ${n}, kanal ${C}); ${F} tane ${k}×${k} filtre, dolgu p = ${p}, adım s = ${s}. Çıktının yüksekliği (= genişliği) ve katmanın toplam parametre sayısı?`, `Input ${n}×${n}×${C} (height ${n}, width ${n}, ${C} channels); ${F} filters of ${k}×${k}, padding p = ${p}, stride s = ${s}. The output's height (= width) and the layer's total parameter count?`))],
      fields: [{ label: L("çıktı boyu", "output size"), v: o, tol: 0 }, { label: L("parametre", "parameters"), v: par, tol: 0 }],
      solution: () => [steps([
        { what: L("Çıktı boyu formülü (aşağı yuvarla, sonra 1 ekle).", "The output size formula (round down, then add 1)."), formula: "⌊(n + 2p − k)/s⌋ + 1", calc: `⌊(${n} + ${2 * p} − ${k})/${s}⌋ + 1 = ⌊${f((n + 2 * p - k) / s)}⌋ + 1`, result: String(o) },
        { what: L("Her filtre bütün girdi kanallarına bakar ve bir bias taşır.", "Each filter looks at all input channels and carries one bias."), formula: "(k·k·C_in + 1)·F", calc: `(${k}·${k}·${C} + 1)·${F} = ${k * k * C + 1}·${F}`, result: par.toLocaleString("en-US"), note: L(`Çıktı ${o}×${o}×${F} (yükseklik × genişlik × kanal); parametre sayısı girdinin ${n}×${n} boyutuna bağlı değildir.`, `The output is ${o}×${o}×${F}; the parameter count does not depend on the input's ${n}×${n} size.`) },
      ])],
    };
  } },
  conv1d: { title: L("1B evrişim (dolgu ve adım)", "1D convolution (padding and stride)"), wk: 9, make(R) {
    const n0 = 7, x = Array.from({ length: n0 }, () => R.int(-3, 6)), g = R.pick([[1, 0, -1], [-1, 0, 1], [1, 2, 1], [1, 1, 1], [0, 1, -1]]), p = R.pick([0, 1]), s = R.pick([1, 2]);
    const xp = [...Array(p).fill(0), ...x, ...Array(p).fill(0)], len = Math.floor((n0 + 2 * p - 3) / s) + 1;
    const out = Array.from({ length: len }, (_, i) => ml.sum(g.map((w, j) => w * xp[i * s + j])));
    return {
      prompt: [h("p", {}, L(`f = (${x.map(f).join(", ")}), filtre g = (${g.map(f).join(", ")}), sıfır dolgu p = ${p}, adım s = ${s}. Çıktının uzunluğu, ilk ve son değeri?`, `f = (${x.map(f).join(", ")}), filter g = (${g.map(f).join(", ")}), zero padding p = ${p}, stride s = ${s}. The output's length, first and last value?`))],
      fields: [{ label: L("uzunluk", "length"), v: len, tol: 0 }, { label: L("ilk", "first"), v: out[0], tol: 0 }, { label: L("son", "last"), v: out[len - 1], tol: 0 }],
      solution: () => [steps([
        { what: L("Uzunluk formülü.", "The length formula."), formula: "⌊(n + 2p − k)/s⌋ + 1", calc: `⌊(${n0} + ${2 * p} − 3)/${s}⌋ + 1`, result: String(len) },
        { what: p ? L("Sinyalin iki ucuna birer 0 eklenir.", "A 0 is added at each end of the signal.") : L("Dolgu yok.", "No padding."), calc: `(${xp.map(f).join(", ")})` },
        { what: L(`Filtre ${s} adım kayarak her pencerede çarpıp toplar.`, `The filter moves ${s} at a time and multiplies and sums in each window.`), calc: out.map((v, i) => `(${xp.slice(i * s, i * s + 3).map(f).join(", ")})·g = ${f(v)}`).join(";  ") },
      ])],
    };
  } },
  rnnp: { title: L("RNN / LSTM / GRU parametresi", "RNN / LSTM / GRU parameters"), wk: 10, make(R) {
    const d = R.pick([4, 8, 10, 16, 32, 50, 64, 128]), hh = R.pick([3, 8, 16, 20, 32, 64, 100, 256]), g = hh * (d + hh) + hh;
    return {
      prompt: [h("p", {}, L(`Girdi boyutu d = ${d}, gizli boyut h = ${hh}. Bir grubun, LSTM'in ve GRU'nun parametre sayısı?`, `Input size d = ${d}, hidden size h = ${hh}. The parameter count of one group, of an LSTM and of a GRU?`))],
      fields: [{ label: L("grup", "group"), v: g, tol: 0 }, { label: "LSTM", v: 4 * g, tol: 0 }, { label: "GRU", v: 3 * g, tol: 0 }],
      solution: () => [steps([
        { what: L("Bir kapı, girdi ile önceki gizli durumun birleşimine (d + h) bakan h çıkışlı bir katmandır.", "A gate is a layer with h outputs that looks at the input joined with the previous hidden state (d + h)."), formula: "h·(d + h) + h", calc: `${hh}·${d + hh} + ${hh}`, result: g.toLocaleString("en-US") },
        { what: L("LSTM 4 grup (unutma, girdi, çıktı, aday); GRU 3 grup.", "An LSTM has 4 groups (forget, input, output, candidate); a GRU has 3."), formula: L("4·grup, 3·grup", "4·group, 3·group"), calc: `4·${g} ${L("ve", "and")} 3·${g}`, result: `${(4 * g).toLocaleString("en-US")} ${L("ve", "and")} ${(3 * g).toLocaleString("en-US")}` },
      ])],
    };
  } },
  attn: { title: L("Dikkat ağırlıkları (iki anahtar)", "Attention weights (two keys)"), wk: 10, make(R) {
    const q = [R.int(0, 2), R.int(0, 2)];
    if (!q[0] && !q[1]) q[0] = 1;
    const K = [[R.int(0, 2), R.int(0, 2)], [R.int(0, 2), R.int(0, 2)]], V = [[R.int(0, 4), R.int(0, 4)], [R.int(0, 4), R.int(0, 4)]];
    const sc = K.map((k) => dot(q, k) / Math.SQRT2), e = sc.map(Math.exp), a = e.map((x) => x / ml.sum(e)), z = [0, 1].map((c) => a[0] * V[0][c] + a[1] * V[1][c]);
    return {
      prompt: [h("p", {}, L(`q = ${vec(q)}; k₁ = ${vec(K[0])}, k₂ = ${vec(K[1])}; v₁ = ${vec(V[0])}, v₂ = ${vec(V[1])}; dₖ = 2. Ölçekli skorların üstelleri: e^${f(sc[0])} ≈ ${f(e[0])}, e^${f(sc[1])} ≈ ${f(e[1])}. a₁ ve çıktının iki bileşeni?`, `q = ${vec(q)}; k₁ = ${vec(K[0])}, k₂ = ${vec(K[1])}; v₁ = ${vec(V[0])}, v₂ = ${vec(V[1])}; dₖ = 2. Exponentials of the scaled scores: e^${f(sc[0])} ≈ ${f(e[0])}, e^${f(sc[1])} ≈ ${f(e[1])}. a₁ and the two components of the output?`))],
      fields: [{ label: "a₁", v: a[0], tol: 0.006 }, { label: "z₁", v: z[0], tol: 0.02 }, { label: "z₂", v: z[1], tol: 0.02 }],
      solution: () => [steps([
        { what: L("Skorlar: iç çarpım, sonra √2'ye böl.", "Scores: dot product, then divide by √2."), formula: "q·kⱼ/√dₖ", calc: `${dot(q, K[0])}/1.414 = ${f(sc[0])};  ${dot(q, K[1])}/1.414 = ${f(sc[1])}` },
        { what: L("Softmax: üstelleri toplamlarına böl.", "Softmax: divide the exponentials by their sum."), formula: "aⱼ = eˢʲ/Σ eˢ", calc: `${f(e[0])}/(${f(e[0])} + ${f(e[1])})`, result: `a₁ = ${f(a[0])}, a₂ = ${f(a[1])}` },
        { what: L("Değerlerin ağırlıklı toplamı.", "The weighted sum of the values."), formula: "z = a₁v₁ + a₂v₂", calc: `${f(a[0])}·${vec(V[0])} + ${f(a[1])}·${vec(V[1])}`, result: vec(z) },
      ])],
    };
  } },
  cos: { title: L("Kosinüs benzerliği", "Cosine similarity"), wk: 10, make(R) {
    const u = [R.int(0, 3), R.int(0, 3), R.int(0, 3)], v = [R.int(0, 3), R.int(0, 3), R.int(0, 3)];
    if (!norm(u)) u[0] = 1;
    if (!norm(v)) v[2] = 2;
    const c = dot(u, v) / (norm(u) * norm(v));
    return {
      prompt: [h("p", {}, L(`u = ${vec(u)}, v = ${vec(v)}. İç çarpım ve kosinüs benzerliği?`, `u = ${vec(u)}, v = ${vec(v)}. Dot product and cosine similarity?`))],
      fields: [{ label: "u·v", v: dot(u, v), tol: 0 }, { label: "cos", v: c }],
      solution: () => [steps([
        { what: L("İç çarpım.", "Dot product."), formula: "Σ uᵢvᵢ", calc: dotTxt(u, v), result: f(dot(u, v)) },
        { what: L("Uzunluklar.", "Lengths."), formula: "‖u‖ = √Σ uᵢ²", calc: `‖u‖ = ${f(norm(u))}, ‖v‖`, result: f(norm(v)) },
        { what: L("Böl.", "Divide."), formula: "u·v/(‖u‖‖v‖)", calc: `${f(dot(u, v))}/(${f(norm(u))}·${f(norm(v))})`, result: f(c) },
      ])],
    };
  } },
  skipgram: { title: L("Word2Vec: skip-gram çift sayısı", "Word2Vec: number of skip-gram pairs"), wk: 10, make(R) {
    const n = R.int(5, 9), w = R.int(1, 3), cnt = Array.from({ length: n }, (_, i) => Math.min(i, w) + Math.min(n - 1 - i, w));
    return {
      prompt: [h("p", {}, L(`${n} kelimelik bir cümle, pencere = ${w} (her yönde ${w} komşu). Kaç skip-gram eğitim çifti çıkar? İkinci kelimenin kaç çifti vardır?`, `A sentence of ${n} words, window = ${w} (${w} neighbours on each side). How many skip-gram training pairs are there? How many pairs does the second word have?`))],
      fields: [{ label: L("toplam", "total"), v: ml.sum(cnt), tol: 0 }, { label: L("2. kelime", "word 2"), v: cnt[1], tol: 0 }],
      solution: () => [steps([
        { what: L("Her kelime solundan ve sağından en çok pencere kadar komşu alır; uçlarda daha az.", "Each word takes at most a window of neighbours on its left and its right; fewer at the ends."), calc: cnt.map((c, i) => L(`${i + 1}. kelime: ${c}`, `word ${i + 1}: ${c}`)).join(", ") },
        { what: L("Komşu sayılarını topla.", "Add up the neighbour counts."), calc: cnt.join(" + "), result: String(ml.sum(cnt)) },
      ])],
    };
  } },
  kmeans1: { title: L("k-ortalamalar: bir yineleme", "k-means: one iteration"), wk: 11, make(R) {
    let P, c, a;
    for (let t = 0; t < 40; t++) {
      P = ml.uniq(Array.from({ length: 6 }, () => R.int(0, 14))).sort((x, y) => x - y);
      if (P.length < 5) continue;
      c = [R.pick(P), R.pick(P)].sort((x, y) => x - y);
      if (c[0] === c[1]) continue;
      a = P.map((p) => (Math.abs(p - c[0]) < Math.abs(p - c[1]) ? 0 : Math.abs(p - c[0]) > Math.abs(p - c[1]) ? 1 : -1));
      if (!a.includes(-1) && a.includes(0) && a.includes(1)) break;
    }
    const m = [0, 1].map((j) => ml.sum(P.filter((_, i) => a[i] === j)) / P.filter((_, i) => a[i] === j).length);
    return {
      prompt: [h("p", {}, L(`Noktalar ${P.join(", ")}; merkezler m₁ = ${c[0]}, m₂ = ${c[1]}. Bir yineleme (atama ve güncelleme) sonra yeni merkezler?`, `Points ${P.join(", ")}; centres m₁ = ${c[0]}, m₂ = ${c[1]}. The new centres after one iteration (assignment and update)?`))],
      fields: [{ label: "m₁", v: m[0] }, { label: "m₂", v: m[1] }],
      solution: () => [steps([
        { what: L("Her noktayı en yakın merkeze ata.", "Assign each point to the nearest centre."), calc: P.map((p, i) => `${p}: |${p} − ${c[0]}| = ${Math.abs(p - c[0])}, |${p} − ${c[1]}| = ${Math.abs(p - c[1])}, ${L("küme", "cluster")} ${a[i] + 1}`).join(";  ") },
        { what: L("Her merkez kümesinin ortalaması olur.", "Each centre becomes the mean of its cluster."), formula: L("mⱼ = ortalama", "mⱼ = mean"), calc: [0, 1].map((j) => `m${sub(j + 1)} = (${P.filter((_, i) => a[i] === j).join(" + ")})/${P.filter((_, i) => a[i] === j).length}`).join(";  "), result: `${f(m[0])}, ${f(m[1])}` },
      ])],
    };
  } },
  rlreturn: { title: L("İndirimli getiri", "Discounted return"), wk: 12, make(R) {
    const nR = R.int(3, 4), r = Array.from({ length: nR }, (_, i) => (i === nR - 1 ? R.pick([5, 10, 20]) : R.pick([-1, 0, -2]))), g = R.pick([0.5, 0.8, 0.9]);
    const G = ml.sum(r.map((x, i) => x * g ** i));
    return {
      prompt: [h("p", {}, L(`Bir bölümde ödüller sırasıyla ${r.map(f).join(", ")}; γ = ${g}. Başlangıçtaki getiri G?`, `In an episode the rewards are, in order, ${r.map(f).join(", ")}; γ = ${g}. The return G at the start?`))],
      fields: [{ label: "G", v: G }],
      solution: () => [steps([{ what: L("İlk ödül indirimsiz, sonrakiler γ'nın artan kuvvetleriyle çarpılır.", "The first reward is not discounted; the later ones are multiplied by growing powers of γ."), formula: "G = r₁ + γr₂ + γ²r₃ + …", calc: r.map((x, i) => `${f(g ** i)}·${par(x)}`).join(" + "), result: f(G) }])],
    };
  } },
  qupd: { title: L("Q-öğrenme güncellemesi", "Q-learning update"), wk: 12, make(R) {
    const Q = R.int(-2, 6), r = R.pick([-2, -1, 0, 1, 2, 5]), nx = [R.int(0, 8), R.int(0, 8)], al = R.pick([0.1, 0.2, 0.5]), g = R.pick([0.5, 0.8, 0.9]), term = R() < 0.2;
    const mx = term ? 0 : Math.max(...nx), tgt = r + g * mx, nq = Q + al * (tgt - Q);
    return {
      prompt: [h("p", {}, L(`Q(s, a) = ${f(Q)}, ödül r = ${f(r)}, ${term ? "s′ son durum (bölüm bitti)" : `s′'ndeki Q değerleri ${nx.join(" ve ")}`}; α = ${al}, γ = ${g}. Hedef ve yeni Q(s, a)?`, `Q(s, a) = ${f(Q)}, reward r = ${f(r)}, ${term ? "s′ is terminal (the episode is over)" : `the Q values in s′ are ${nx.join(" and ")}`}; α = ${al}, γ = ${g}. The target and the new Q(s, a)?`))],
      fields: [{ label: L("hedef", "target"), v: tgt }, { label: L("yeni Q", "new Q"), v: nq }],
      solution: () => [steps([
        { what: term ? L("Son durumda sonraki değer 0'dır.", "In a terminal state the next value is 0.") : L("Hedef: ödül + γ·(s′'ndeki en büyük Q).", "Target: reward + γ·(the largest Q in s′)."), formula: "r + γ·max Q(s′, ·)", calc: `${f(r)} + ${g}·${f(mx)}`, result: f(tgt) },
        { what: L("Eski değer farkın α katı kadar hedefe yaklaşır.", "The old value moves towards the target by α times the difference."), formula: L("Q + α·(hedef − Q)", "Q + α·(target − Q)"), calc: `${f(Q)} + ${al}·(${f(tgt)} − ${par(Q)})`, result: f(nq) },
      ])],
    };
  } },
  egreedy: { title: L("ε-greedy olasılıkları", "ε-greedy probabilities"), wk: 12, make(R) {
    const A = R.int(2, 5), e = R.pick([0.1, 0.2, 0.3, 0.4]);
    return {
      prompt: [h("p", {}, L(`${A} eylem, ε = ${e}. En iyi eylemin ve öteki bir eylemin seçilme olasılığı?`, `${A} actions, ε = ${e}. The probability of choosing the best action, and another action?`))],
      fields: [{ label: L("en iyi", "best"), v: 1 - e + e / A }, { label: L("öteki", "other"), v: e / A }],
      solution: () => [steps([
        { what: L("Rastgele kısımda her eylem eşit pay alır.", "In the random part every action gets an equal share."), formula: "ε/|A|", calc: `${e}/${A}`, result: f(e / A) },
        { what: L("En iyi eylem açgözlü kısmı ve rastgele payını birlikte alır.", "The best action gets the greedy part plus its random share."), formula: "1 − ε + ε/|A|", calc: `${f(1 - e)} + ${f(e / A)}`, result: f(1 - e + e / A) },
      ])],
    };
  } },
  hypcount: { title: L("Hipotez uzayının büyüklüğü", "Size of the hypothesis space"), wk: 1, make(R) {
    const k = Array.from({ length: R.int(3, 5) }, () => R.int(2, 4));
    const inst = k.reduce((a, b) => a * b, 1), hyp = 1 + k.reduce((a, b) => a * (b + 1), 1);
    return {
      prompt: [h("p", {}, L(`${k.length} öznitelik var; değer sayıları sırasıyla ${k.join(", ")}. Kaç farklı örnek olabilir? VE'li kısıtlarla (değer, “?”, Ø) yazılabilen anlamca farklı kaç hipotez vardır?`, `There are ${k.length} features with ${k.join(", ")} values in order. How many distinct examples can there be? How many semantically distinct hypotheses can be written as conjunctions of constraints (a value, “?”, Ø)?`))],
      fields: [{ label: L("örnek", "examples"), v: inst, tol: 0 }, { label: L("hipotez", "hypotheses"), v: hyp, tol: 0 }],
      solution: () => [steps([
        { what: L("Her öznitelik kendi değerlerinden birini alır; seçenekler çarpılır.", "Each feature takes one of its values; the choices multiply."), formula: L("örnek = k₁ × k₂ × …", "examples = k₁ × k₂ × …"), calc: k.join(" × "), result: String(inst) },
        { what: L("Her özniteliğe “?” (hepsi olur) seçeneği eklenir; Ø içeren bütün hipotezler tek bir boş kural sayılır.", "Each feature gets the extra option “?” (anything goes); all hypotheses containing Ø count as one empty rule."), formula: L("hipotez = 1 + (k₁ + 1) × (k₂ + 1) × …", "hypotheses = 1 + (k₁ + 1) × (k₂ + 1) × …"), calc: `1 + ${k.map((x) => x + 1).join(" × ")}`, result: String(hyp), note: L(`Olası kavram sayısı ise 2^${inst}'tir: dili seçmek bir varsayımdır (tümevarımsal yanlılık).`, `The number of possible concepts, by contrast, is 2^${inst}: choosing the language is an assumption (inductive bias).`) },
      ])],
    };
  } },
  stepunit: { title: L("Step nöronuyla VE terimi", "An AND term with a step neuron"), wk: 8, make(R) {
    const n = 4, lits = [];
    for (let i = 0; i < n; i++) { const r = R(); if (r < 0.35) lits.push({ i, neg: false }); else if (r < 0.65) lits.push({ i, neg: true }); }
    if (lits.length < 2) lits.splice(0, lits.length, { i: 0, neg: false }, { i: 2, neg: true });
    const pos = lits.filter((l) => !l.neg).length, b = 0.5 - pos;
    const x = Array.from({ length: n }, () => (R() < 0.5 ? 0 : 1));
    const w = Array(n).fill(0); lits.forEach((l) => { w[l.i] = l.neg ? -1 : 1; });
    const z = dot(w, x) + b, y = z > 0 ? 1 : 0;
    const term = lits.map((l) => `${l.neg ? "¬" : ""}x${sub(l.i + 1)}`).join(" ∧ ");
    return {
      prompt: [h("p", {}, L(`Girdiler x₁…x₄ ∈ {0, 1}. “${term}” terimini tek bir step nöronuyla (step(z) = 1, z > 0 ise) kuruyoruz: olumlu değişkenlere +1, ¬'li değişkenlere −1, terimde olmayanlara 0 ağırlık. Sabit terim b nedir? x = (${x.join(", ")}) için z ve çıktı nedir?`, `Inputs x₁…x₄ ∈ {0, 1}. We build the term “${term}” with a single step neuron (step(z) = 1 if z > 0): weight +1 for positive variables, −1 for negated ones and 0 for those not in the term. What is the bias b? What are z and the output for x = (${x.join(", ")})?`))],
      fields: [{ label: "b", v: b }, { label: "z", v: z }, { label: L("çıktı", "output"), v: y, tol: 0 }],
      solution: () => [steps([
        { what: L("VE nöronu yalnız bütün koşullar sağlanınca ateşlenmeli: olumlu değişkenlerin hepsi 1, ¬'lilerin hepsi 0 iken z = (olumlu sayısı) + b > 0, bir koşul bozulunca z ≤ 0 olmalı.", "An AND neuron must fire only when every condition holds: with all positive variables 1 and all negated ones 0, z = (number of positives) + b > 0, and when one condition breaks, z ≤ 0."), formula: L("b = −(olumlu değişken sayısı) + 0.5", "b = −(number of positive variables) + 0.5"), calc: `−${pos} + 0.5`, result: f(b) },
        { what: L("Toplamı hesapla.", "Compute the sum."), formula: "z = w·x + b", calc: `${w.map((wi, i) => `${par(wi)}·${x[i]}`).join(" + ")} ${pm(b)}`, result: f(z) },
        { what: L("Step fonksiyonu.", "The step function."), formula: L("çıktı = 1, z > 0 ise", "output = 1 if z > 0"), calc: `step(${f(z)})`, result: String(y), note: y ? L("Bütün koşullar sağlandığı için nöron ateşlendi.", "Every condition holds, so the neuron fired.") : L("En az bir koşul bozulduğu için nöron ateşlenmedi.", "At least one condition fails, so the neuron did not fire.") },
      ])],
    };
  } },
  fwd221: { title: L("2-2-1 ağında ileri yayılım ve bir gradyan", "Forward pass and one gradient in a 2-2-1 network"), wk: 8, make(R) {
    const W = [[R.int(-2, 2), R.int(-2, 2)], [R.int(-2, 2), R.int(-2, 2)]], b = [R.int(-1, 1), R.int(-1, 1)], v = [R.int(-2, 2), R.int(-2, 2)], c = R.int(-1, 1), x = [R.int(0, 2), R.int(0, 2)], y = R() < 0.5 ? 0 : 1;
    const z = W.map((r, j) => dot(r, x) + b[j]), hh = z.map((t) => Math.max(0, t)), u = dot(v, hh) + c, p = 1 / (1 + Math.exp(-u));
    return {
      prompt: [h("p", {}, L(`Gizli katman ReLU, çıktı sigmoid. W = [${W.map((r) => `(${r.join(", ")})`).join(", ")}], b = (${b.join(", ")}), v = (${v.join(", ")}), c = ${c}; girdi x = (${x.join(", ")}), etiket y = ${y}. h₁, h₂ ve u = v·h + c nedir? σ(u) ≈ ${f(p)} verildiğine göre log-loss için ∂L/∂v₁ nedir?`, `ReLU hidden layer, sigmoid output. W = [${W.map((r) => `(${r.join(", ")})`).join(", ")}], b = (${b.join(", ")}), v = (${v.join(", ")}), c = ${c}; input x = (${x.join(", ")}), label y = ${y}. What are h₁, h₂ and u = v·h + c? Given σ(u) ≈ ${f(p)}, what is ∂L/∂v₁ for the log-loss?`))],
      fields: [{ label: "h₁", v: hh[0], tol: 0 }, { label: "h₂", v: hh[1], tol: 0 }, { label: "u", v: u, tol: 0 }, { label: "∂L/∂v₁", v: (p - y) * hh[0] }],
      solution: () => [steps([
        { what: L("Gizli nöronların toplamları.", "The sums of the hidden neurons."), formula: "zⱼ = Wⱼ·x + bⱼ", calc: z.map((t, j) => `z${sub(j + 1)} = ${dotTxt(W[j], x)} ${pm(b[j])} = ${f(t)}`).join(";  ") },
        { what: L("ReLU negatifleri sıfırlar.", "ReLU sets negatives to zero."), formula: "hⱼ = max(0, zⱼ)", calc: `h = (${hh.join(", ")})` },
        { what: L("Çıktı nöronunun toplamı.", "The sum of the output neuron."), formula: "u = v·h + c", calc: `${dotTxt(v, hh)} ${pm(c)}`, result: f(u) },
        { what: L("Sigmoid ve log-loss birlikte olduğunda çıktı hatası p − y olur; v₁'in gradyanı bunun h₁ katıdır.", "With a sigmoid and log-loss together, the output error is p − y; the gradient of v₁ is h₁ times that."), formula: "∂L/∂v₁ = (p − y)·h₁", calc: `(${f(p)} − ${y})·${hh[0]}`, result: f((p - y) * hh[0]) },
      ])],
    };
  } },
  dendro4: { title: L("Dendrogram: tekil ve tam bağlantı", "Dendrogram: single and complete linkage"), wk: 11, make(R) {
    const names = ["A", "B", "C", "D"];
    // six distinct distances, so no merge is ever a tie
    const d = {}, vals = new Set();
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { let v; do { v = R.int(1, 12); } while (vals.has(v)); vals.add(v); d[i + "" + j] = v; }
    const D = (i, j) => (i === j ? 0 : d[Math.min(i, j) + "" + Math.max(i, j)]);
    const run = (agg) => {
      let cl = [[0], [1], [2], [3]]; const h = [];
      while (cl.length > 1) {
        let best = null;
        for (let a = 0; a < cl.length; a++) for (let b = a + 1; b < cl.length; b++) { const v = agg(cl[a].flatMap((i) => cl[b].map((j) => D(i, j)))); if (!best || v < best.v) best = { a, b, v }; }
        h.push(best.v); const m = cl[best.a].concat(cl[best.b]); cl = cl.filter((_, k) => k !== best.a && k !== best.b); cl.push(m);
      }
      return h;
    };
    const hs = run((v) => Math.min(...v)), hc = run((v) => Math.max(...v));
    const pairs = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push(`d(${names[i]}, ${names[j]}) = ${D(i, j)}`);
    return {
      prompt: [h("p", {}, L(`Uzaklıklar: ${pairs.join(", ")}. Tekil ve tam bağlantıda üçüncü (son) birleşmenin yüksekliği nedir? İlk iki birleşmenin yükseklikleri de yazın.`, `Distances: ${pairs.join(", ")}. What is the height of the third (last) merge with single and with complete linkage? Write the heights of the first two merges too.`))],
      fields: [{ label: L("1. birleşme", "merge 1"), v: hs[0], tol: 0 }, { label: L("2. birleşme (tekil)", "merge 2 (single)"), v: hs[1], tol: 0 }, { label: L("son (tekil)", "last (single)"), v: hs[2], tol: 0 }, { label: L("son (tam)", "last (complete)"), v: hc[2], tol: 0 }],
      solution: () => [steps([
        { what: L("Her adımda en küçük küme uzaklığındaki iki küme birleşir. İlk adım iki bağlantıda da aynıdır: tablodaki en küçük uzaklık.", "At each step the two clusters with the smallest distance merge. The first step is the same for both linkages: the smallest distance in the table."), result: String(hs[0]) },
        { what: L("Tekil bağlantıda iki küme arası uzaklık en yakın çiftin uzaklığıdır.", "With single linkage the distance between two clusters is the distance of the closest pair."), calc: `${L("birleşme yükseklikleri", "merge heights")} ${hs.join(", ")}` },
        { what: L("Tam bağlantıda en uzak çiftin uzaklığı kullanılır; yükseklikler büyür.", "With complete linkage the distance of the farthest pair is used; the heights grow."), calc: `${L("birleşme yükseklikleri", "merge heights")} ${hc.join(", ")}`, note: L("Kendi matrisinizi 11. haftadaki dendrogram aracına yazıp ağacı çizdirebilirsiniz.", "You can type your own matrix into the dendrogram tool in week 11 and have it draw the tree.") },
      ])],
    };
  } },
  nb2: { title: L("Naive Bayes (Laplace düzeltmeli)", "Naive Bayes (with Laplace smoothing)"), wk: 11, make(R) {
    const pool = L(["fiyat", "kargo", "hızlı", "kırık", "iade", "güzel", "geç", "ucuz"], ["price", "shipping", "fast", "broken", "refund", "nice", "late", "cheap"]);
    const POS = L("olumlu", "positive"), NEG = L("olumsuz", "negative");
    const doc = () => { const n = R.int(2, 3), w = []; while (w.length < n) { const x = R.pick(pool); if (!w.includes(x)) w.push(x); } return w; };
    let docs, test;
    for (let t = 0; t < 50; t++) {
      docs = [{ c: POS, w: doc() }, { c: POS, w: doc() }, { c: NEG, w: doc() }, { c: NEG, w: doc() }];
      if (R() < 0.5) docs.push({ c: R() < 0.5 ? POS : NEG, w: doc() });
      const V0 = [...new Set(docs.flatMap((d) => d.w))];
      test = [R.pick(V0), R.pick(V0)];
      if (test[0] !== test[1]) break;
    }
    const V = [...new Set(docs.flatMap((d) => d.w))];
    const info = [POS, NEG].map((c) => {
      const ds = docs.filter((d) => d.c === c), all = ds.flatMap((d) => d.w), den = all.length + V.length;
      const probs = test.map((w) => (all.filter((x) => x === w).length + 1) / den);
      return { c, prior: ds.length / docs.length, den, n: all.length, probs, score: (ds.length / docs.length) * probs[0] * probs[1] };
    });
    const post = info[0].score / (info[0].score + info[1].score);
    return {
      prompt: [h("p", {}, L(`Eğitim: ${docs.map((d) => `“${d.w.join(" ")}” (${d.c})`).join(", ")}. Laplace düzeltmesiyle “${test.join(" ")}” metninin olumlu olma olasılığı nedir?`, `Training: ${docs.map((d) => `“${d.w.join(" ")}” (${d.c})`).join(", ")}. With Laplace smoothing, what is the probability that the text “${test.join(" ")}” is positive?`))],
      fields: [{ label: "|V|", v: V.length, tol: 0 }, { label: L("P(olumlu | metin)", "P(positive | text)"), v: post, tol: 0.01 }],
      solution: () => [steps([
        { what: L("Sözlükteki farklı kelime sayısı ve önseller.", "The number of distinct words in the vocabulary, and the priors."), calc: `|V| = ${V.length}; ${info.map((i) => `P(${i.c}) = ${f(i.prior)}`).join(", ")}` },
        ...info.map((i) => ({ what: L(`${i.c}: ${i.n} kelime, payda ${i.n} + ${V.length} = ${i.den}.`, `${i.c}: ${i.n} words, denominator ${i.n} + ${V.length} = ${i.den}.`), formula: L("P(w | C) = (sayı + 1)/payda", "P(w | C) = (count + 1)/denominator"), calc: test.map((w, k) => `P(${w}) = ${f(i.probs[k])}`).join(", ") + `; ${L("skor", "score")} = ${f(i.prior)}·${f(i.probs[0])}·${f(i.probs[1])}`, result: f(i.score, 5) })),
        { what: L("Skorları toplamlarına böl.", "Divide the scores by their sum."), formula: L("P(olumlu | metin) = skor(olumlu)/Σ skor", "P(positive | text) = score(positive)/Σ score"), calc: `${f(info[0].score, 5)}/(${f(info[0].score, 5)} + ${f(info[1].score, 5)})`, result: f(post) },
      ])],
    };
  } },
};
W.drill = (ds) => {
  const scope = ds.week ? ds.week.split(",") : ds.set === "final" ? ["1", "2", "3", "4", "5", "6", "7", "8", "9", "11"] : null;
  const { el, body } = frame(scope ? L(`Sınırsız alıştırma: ${ds.week ? ds.week.replace(/,/g, ", ") + ". hafta" : "finaldeki haftalar"}`, `Unlimited practice: ${ds.week ? "week " + ds.week.replace(/,/g, ", ") : "the weeks in the final"}`) : L("Alıştırma üreteci", "Practice generator"), L("Alıştırma", "Practice"));
  const types = Object.entries(GEN).filter(([, g]) => !scope || scope.includes(String(g.wk)));
  const skey = "drill-type" + (scope ? scope.join("") : "");
  const saved = store.get(skey, "any");
  const off = (g) => g.wk === 10 || g.wk === 12;
  const mixed = scope ? [["any", L("karışık", "mixed")]] : [["final", L("karışık: yalnız finaldeki haftalar", "mixed: final weeks only")], ["any", L("karışık: bütün haftalar (10 ve 12 dahil)", "mixed: all weeks (10 and 12 included)")]];
  const typ = select(L("soru türü ", "question type "), [...mixed, ...types.map(([k, g]) => [k, scope ? g.title : `${g.title}${off(g) ? L(" (finalde yok)", " (not on final)") : ""}`])], ds.type || (types.some(([k]) => k === saved) || saved === "final" ? saved : scope ? "any" : "final"));
  const seedIn = h("input", { type: "number", value: Math.floor(Math.random() * 99999), style: { width: "6.5rem" } });
  const out = outBox();
  let stats = store.get("drill-stats", { ok: 0, all: 0 });
  const scoreEl = h("span", { class: "small muted" });
  const paintScore = () => (scoreEl.textContent = stats.all ? L(`Bu tarayıcıda: ${stats.ok}/${stats.all} soru tam doğru`, `In this browser: ${stats.ok}/${stats.all} questions fully right`) : "");
  body.append(h("div", { class: "controls" }, typ.label, h("label", {}, L("soru no ", "question no "), seedIn), button(L("Yeni soru", "New question"), () => { seedIn.value = Math.floor(Math.random() * 99999); gen(); }, "primary"), scoreEl), out);
  const gen = () => {
    store.set(skey, typ.get());
    const seed = Number(seedIn.value) || 1;
    const R = ml.rng(seed);
    const pool = typ.get() === "final" ? types.filter(([, g]) => !off(g)) : types;
    const key = typ.get() === "any" || typ.get() === "final" ? pool[seed % pool.length][0] : typ.get();
    const g = GEN[key];
    const p = g.make(R);
    const inputs = p.fields.map((fl) => ({ fl, input: h("input", { type: "text", inputmode: "decimal", "aria-label": fl.label }) }));
    const sol = h("div", { hidden: true });
    const verdict = h("p");
    let counted = false;
    const check = () => {
      let all = true;
      for (const { fl, input } of inputs) {
        const v = readNumber(input.value);
        const ok = input.value.trim() !== "" && Number.isFinite(v) && (Number.isNaN(fl.v) ? false : Math.abs(v - fl.v) <= (fl.tol ?? 0.006 + Math.abs(fl.v) * 0.002));
        input.classList.toggle("ok", ok); input.classList.toggle("no", !ok);
        all &&= ok;
      }
      verdict.replaceChildren(all ? h("span", { class: "verdict ok" }, L("Hepsi doğru.", "All correct.")) : h("span", { class: "verdict no" }, L("Kırmızı kutuları yeniden hesaplayın (3 ondalık yeter).", "Recompute the red boxes (3 decimals are enough).")));
      if (!counted) { counted = true; stats = { ok: stats.ok + (all ? 1 : 0), all: stats.all + 1 }; store.set("drill-stats", stats); paintScore(); }
    };
    put(out, h("h4", {}, `${g.title} · ${L("soru", "question")} ${seed}`), ...p.prompt,
      h("div", { class: "answer-row" }, inputs.map(({ fl, input }) => h("label", {}, fl.label + " = ", input))),
      h("div", { class: "btn-row" }, button(L("Denetle", "Check"), check, "primary"), button(L("Çözümü göster", "Show the solution"), () => { sol.hidden = false; sol.replaceChildren(...p.solution(), h("p", { class: "small muted" }, L("Beklenen: ", "Expected: ") + p.fields.map((fl) => `${fl.label} = ${f(fl.v)}`).join(", "))); })),
      verdict, sol);
  };
  typ.input.addEventListener("change", gen);
  seedIn.addEventListener("change", gen);
  paintScore();
  gen();
  return el;
};

// ======================================================================= index
W.countdown = (ds) => {
  const box = h("div", { class: ds.size === "big" ? "countdown big" : "countdown" });
  // the final period opens on 7 December; the exact exam slot comes from the academic calendar
  const target = new Date("2026-12-17T14:50:00+03:00"), end = new Date("2026-12-17T17:30:00+03:00");
  const paint = () => {
    const now = new Date(), ms = target - now;
    if (ms <= 0) { box.replaceChildren(h("div", { class: "label" }, now < end ? L("Final sürüyor", "The final is under way") : L("Final bitti", "The final is over")), h("div", { class: "when" }, L("17 Aralık 2026 Perşembe, 14:50–17:30", "Thursday 17 December 2026, 14:50–17:30")), h("p", { class: "small" }, L("Kesin sınav günü ve saati için akademik takvime ve ders platformuna bakın.", "Check the academic calendar and the course platform for the exact exam day and time."))); return; }
    const d = Math.floor(ms / 864e5), hh = Math.floor((ms % 864e5) / 36e5), mm = Math.floor((ms % 36e5) / 6e4), ss = Math.floor((ms % 6e4) / 1e3);
    box.replaceChildren(h("div", { class: "label" }, L("Finale kalan", "Time to the final")), h("div", { class: "when" }, L("17 Aralık 2026 Perşembe, 14:50–17:30 · 204, 205 ve 206 numaralı sınıflar", "Thursday 17 December 2026, 14:50–17:30 · rooms 204, 205 and 206")),
      h("div", { class: "digits" }, [[d, L("gün", "days")], [hh, L("saat", "hours")], [mm, L("dakika", "minutes")], [ss, L("saniye", "seconds")]].map(([v, l]) => h("div", {}, h("b", {}, String(v).padStart(2, "0")), h("span", {}, l)))),
      h("p", { class: "small muted", style: { margin: "0.6rem 0 0" } }, L("Sınav kâğıt üzerinde yapılır ve 1–9. ile 11. haftaları kapsar. Hesap makinesi kullanılmaz; formül sayfası kitapçıktadır.", "The exam is on paper and covers weeks 1–9 and 11. No calculator is allowed; the formula sheet is in the booklet.")));
  };
  paint();
  setInterval(paint, 1000);
  return box;
};


// ======================================================================= interactive versions (drag, step, explore)
// ======================================================================= week 10: sequences, attention, embeddings
/** A bracketed matrix (same look as the .mat matrices in the text). */
const matEl = (rows, d = 3) => h("span", { class: "mat", style: `--cols:${rows[0]?.length || 1}` }, rows.flat().map((v) => h("span", {}, typeof v === "string" ? v : f(v, d))));
const matRows = (txt) => parseRows(txt).map((r) => r.map((t) => Number(t.replace(",", "."))).filter(Number.isFinite)).filter((r) => r.length);
const dot = (a, b) => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
const norm = (a) => Math.sqrt(dot(a, a));
const dotTxt = (a, b) => a.map((x, i) => `${par(x)}·${par(b[i] ?? 0)}`).join(" + ");

W.attention = () => {
  const { el, body } = frame(L("Dikkat hesabı: softmax(Q·Kᵀ/√dₖ)·V adım adım", "Computing attention: softmax(Q·Kᵀ/√dₖ)·V step by step"));
  const q = area("1 0\n0 1\n1 1", 3), k = area("1 0\n0 1\n1 1", 3), v = area("1 2\n3 0\n0 1", 3);
  const mask = checkbox(L(" nedensel maske (her kelime yalnız kendisine ve öncesine bakar)", " causal mask (each word looks only at itself and the words before it)"), false);
  const row = h("input", { type: "text", value: "3", style: { width: "3rem" } });
  const out = outBox();
  body.append(h("div", { class: "three-col" },
    h("div", {}, h("p", { class: "field-hint" }, L("Q (her satır bir sorgu qᵢ)", "Q (each row a query qᵢ)")), q),
    h("div", {}, h("p", { class: "field-hint" }, L("K (her satır bir anahtar kⱼ)", "K (each row a key kⱼ)")), k),
    h("div", {}, h("p", { class: "field-hint" }, L("V (her satır bir değer vⱼ)", "V (each row a value vⱼ)")), v)),
    h("div", { class: "controls" }, mask.label, h("label", {}, L("ayrıntısı gösterilecek satır ", "row to show in detail "), row)), out);
  live(body, () => {
    const Q = matRows(q.value), K = matRows(k.value), V = matRows(v.value);
    if (!Q.length || !K.length || !V.length) return put(out, errorBox(L("Üç matrisi de doldurun.", "Fill in all three matrices.")));
    if (K.length !== V.length) return put(out, errorBox(L("K ile V'nin satır sayısı (kelime sayısı) aynı olmalı.", "K and V must have the same number of rows (words).")));
    const dk = K[0].length, sq = Math.sqrt(dk);
    if (Q.some((r) => r.length !== dk) || K.some((r) => r.length !== dk)) return put(out, errorBox(L("Sorgu ve anahtar vektörlerinin boyutu aynı olmalı.", "The query and key vectors must have the same size.")));
    const S = Q.map((qi) => K.map((kj) => dot(qi, kj)));
    const Ss = S.map((r, i) => r.map((s, j) => (mask.get() && j > i ? -Infinity : s / sq)));
    const E = Ss.map((r) => r.map((s) => Math.exp(s)));
    const A = E.map((r) => { const t = ml.sum(r); return r.map((e) => e / t); });
    const Z = A.map((a) => V[0].map((_, c) => ml.sum(a.map((w, j) => w * V[j][c]))));
    const i = Math.min(Q.length, Math.max(1, Math.round(readNumber(row.value)) || 1)) - 1;
    const allowed = K.map((_, j) => !(mask.get() && j > i));
    const idx = K.map((_, j) => j).filter((j) => allowed[j]);
    put(out,
      h("div", { class: "mat-eq" }, "Q·Kᵀ =", matEl(S), L(" ölçekli (÷√", " scaled (÷√"), String(dk), " = ", f(sq), ") =", matEl(Ss.map((r) => r.map((x) => (x === -Infinity ? "−∞" : f(x)))))),
      h("div", { class: "mat-eq" }, L("ağırlıklar A =", "weights A ="), matEl(A), L("  çıktılar Z = A·V =", "  outputs Z = A·V ="), matEl(Z)),
      h("p", {}, h("b", {}, L(`${i + 1}. satırın (q${sub(i + 1)}) hesabı`, `The calculation for row ${i + 1} (q${sub(i + 1)})`))),
      steps([
        { what: L(`Sorguyu her anahtarla iç çarpıp skorları buluruz.${mask.get() && idx.length < K.length ? " Maske açık olduğu için sonraki kelimelerin skorları −∞ yapılır." : ""}`, `We take the dot product of the query with each key to get the scores.${mask.get() && idx.length < K.length ? " The mask is on, so the scores of later words are set to −∞." : ""}`), formula: "sⱼ = qᵢ·kⱼ",
          calc: K.map((kj, j) => (allowed[j] ? `s${sub(j + 1)} = ${dotTxt(Q[i], kj)} = ${f(S[i][j])}` : `s${sub(j + 1)} = −∞`)).join(";  ") },
        { what: L("Skorları anahtar boyutunun kareköküne böleriz.", "We divide the scores by the square root of the key size."), formula: `sⱼ / √dₖ, √${dk} = ${f(sq)}`, calc: idx.map((j) => f(Ss[i][j])).join(", ") },
        { what: L("Her skorun üstelini alıp hepsinin toplamını buluruz.", "We take the exponential of each score and find their sum."), formula: L("eˢ ve toplam Σ eˢ", "eˢ and the sum Σ eˢ"), calc: `${idx.map((j) => f(E[i][j])).join(" + ")}`, result: f(ml.sum(E[i])) },
        { what: L("Her üsteli toplama bölerek ağırlıkları buluruz (softmax); toplamları 1'dir.", "Dividing each exponential by the sum gives the weights (softmax); they add up to 1."), formula: "aⱼ = eˢʲ / Σ eˢ", calc: idx.map((j) => `a${sub(j + 1)} = ${f(E[i][j])}/${f(ml.sum(E[i]))} = ${f(A[i][j])}`).join(";  ") },
        { what: L("Değer vektörlerini bu ağırlıklarla toplarız: kelimenin bağlama göre yeni vektörü.", "We add up the value vectors with these weights: the word's new, context-aware vector."), formula: "zᵢ = Σ aⱼ·vⱼ", calc: idx.map((j) => `${f(A[i][j])}·${vec(V[j])}`).join(" + "), result: vec(Z[i]) },
      ]),
      table([L("Kelime", "Word"), ...K.map((_, j) => `a·${j + 1}`), L("çıktı z", "output z")], A.map((r, ii) => ({ row: [String(ii + 1), ...r.map((w) => ({ v: f(w), cls: "num" })), vec(Z[ii])] })), { cls: "center compact" }));
  });
  return el;
};

W.cosine = () => {
  const { el, body } = frame(L("Kosinüs benzerliği ve Öklid uzaklığı", "Cosine similarity and Euclidean distance"));
  const src = area(L("kedi: 2 1 0\nköpek: 1 2 0\nborsa: 0 1 3", "cat: 2 1 0\ndog: 1 2 0\nstocks: 0 1 3"), 4);
  const out = outBox();
  body.append(h("p", { class: "field-hint" }, L("Her satıra bir ad ve vektör yazın (ad: sayılar).", "Write a name and a vector on each line (name: numbers).")), src, out);
  live(body, () => {
    const items = src.value.split("\n").map((l) => l.trim()).filter(Boolean).map((l, n) => {
      const m = l.match(/^([^:]+):(.*)$/);
      return m ? { name: m[1].trim(), v: parseNums(m[2]) } : { name: `v${n + 1}`, v: parseNums(l) };
    }).filter((it) => it.v.length);
    if (items.length < 2) return put(out, errorBox(L("En az iki vektör yazın.", "Write at least two vectors.")));
    const pairs = [];
    for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
      const u = items[a].v, w = items[b].v, d = dot(u, w), nu = norm(u), nw = norm(w);
      pairs.push({ a: items[a].name, b: items[b].name, u, w, d, nu, nw, cos: d / (nu * nw), eu: Math.sqrt(ml.sum(u.map((x, i) => (x - (w[i] ?? 0)) ** 2))) });
    }
    const best = pairs.reduce((m, p) => (p.cos > m.cos ? p : m));
    put(out,
      table(L(["Çift", "u·v", "‖u‖", "‖v‖", "kosinüs", "Öklid"], ["Pair", "u·v", "‖u‖", "‖v‖", "cosine", "Euclidean"]), pairs.map((p) => ({ cls: p === best ? "hl" : "", row: [`${p.a}, ${p.b}`, { v: f(p.d), cls: "num" }, { v: f(p.nu), cls: "num" }, { v: f(p.nw), cls: "num" }, { v: f(p.cos), cls: "num" }, { v: f(p.eu), cls: "num" }] })), { cls: "center compact" }),
      h("p", {}, h("b", {}, L(`En benzer çift: ${best.a} ve ${best.b}. Hesabı:`, `The most similar pair: ${best.a} and ${best.b}. The calculation:`))),
      steps([
        { what: L("İç çarpım: karşılıklı bileşenlerin çarpımlarını toplarız.", "Dot product: we add up the products of matching components."), formula: "u·v = Σ uᵢvᵢ", calc: dotTxt(best.u, best.w), result: f(best.d) },
        { what: L("İki vektörün uzunluklarını buluruz.", "We find the lengths of the two vectors."), formula: "‖u‖ = √(Σ uᵢ²)", calc: `‖${best.a}‖ = √(${best.u.map((x) => `${par(x)}²`).join(" + ")}) = ${f(best.nu)};  ‖${best.b}‖ = √(${best.w.map((x) => `${par(x)}²`).join(" + ")})`, result: f(best.nw) },
        { what: L("İç çarpımı uzunlukların çarpımına böleriz.", "We divide the dot product by the product of the lengths."), formula: "cos = u·v / (‖u‖·‖v‖)", calc: `${f(best.d)} / (${f(best.nu)}·${f(best.nw)})`, result: f(best.cos),
          note: L("Kosinüs yalnız yöne bakar: bir vektörü 2 ile çarpmak kosinüsü değiştirmez ama Öklid uzaklığını değiştirir.", "Cosine looks only at direction: multiplying a vector by 2 does not change the cosine but does change the Euclidean distance.") },
      ]));
  });
  return el;
};

W.rnnparams = () => {
  const { el, body } = frame(L("RNN, LSTM ve GRU katmanının parametre sayısı", "The parameter count of an RNN, LSTM and GRU layer"));
  const d = h("input", { type: "text", value: "4", style: { width: "4rem" } }), hh = h("input", { type: "text", value: "3", style: { width: "4rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("girdi boyutu d ", "input size d "), d), h("label", {}, L("gizli boyut h ", "hidden size h "), hh)), out);
  live(body, () => {
    const D = Math.round(readNumber(d.value)), H = Math.round(readNumber(hh.value));
    if (!(D > 0 && H > 0)) return put(out, errorBox(L("d ve h pozitif tam sayı olmalı.", "d and h must be positive integers.")));
    const g = H * (D + H) + H, n = (x) => x.toLocaleString("en-US");
    put(out, steps([
      { what: L("Her kapı girdi ile önceki gizli durumun birleşimine bakar; birleşik vektörün uzunluğu d + h'dir.", "Each gate looks at the input joined with the previous hidden state; the joined vector has length d + h."), formula: "d + h", calc: `${D} + ${H}`, result: String(D + H) },
      { what: L("Bir grubun (bir kapının ya da adayın) h çıktısı vardır: h·(d + h) ağırlık ve h sabit terim.", "A group (a gate or the candidate) has h outputs: h·(d + h) weights and h biases."), formula: "h·(d + h) + h", calc: `${H}·${D + H} + ${H}`, result: n(g) },
      { what: L("Yalın RNN tek gruptur.", "A plain RNN is one group."), formula: L("1 · grup", "1 · group"), calc: `1·${n(g)}`, result: n(g) },
      { what: L("LSTM'de dört grup vardır: unutma, girdi, çıktı kapıları ve aday.", "An LSTM has four groups: the forget, input and output gates and the candidate."), formula: L("4 · grup", "4 · group"), calc: `4·${n(g)}`, result: n(4 * g) },
      { what: L("GRU'da üç grup vardır: sıfırlama, güncelleme kapıları ve aday.", "A GRU has three groups: the reset and update gates and the candidate."), formula: L("3 · grup", "3 · group"), calc: `3·${n(g)}`, result: n(3 * g), note: L("GRU, LSTM'den her zaman tam %25 daha az parametre taşır.", "A GRU always has exactly 25% fewer parameters than an LSTM.") },
    ]));
  });
  return el;
};

W.w2v = () => {
  const { el, body } = frame(L("Word2Vec eğitim çiftleri: skip-gram ve CBOW", "Word2Vec training pairs: skip-gram and CBOW"));
  const sent = h("input", { type: "text", value: L("öğrenci sınav öncesi evde ders çalışmayı sever", "the student likes to study before exams"), style: { width: "100%" } });
  const win = h("input", { type: "text", value: "2", style: { width: "3rem" } });
  const out = outBox();
  body.append(h("label", { class: "block" }, L("cümle ", "sentence "), sent), h("div", { class: "controls" }, h("label", {}, L("pencere (her yönde komşu) ", "window (neighbours on each side) "), win)), out);
  live(body, () => {
    const w = sent.value.trim().split(/\s+/).filter(Boolean), m = Math.max(1, Math.round(readNumber(win.value)) || 1);
    if (w.length < 2) return put(out, errorBox(L("En az iki kelime yazın.", "Write at least two words.")));
    const rows = w.map((c, i) => { const nb = []; for (let j = Math.max(0, i - m); j <= Math.min(w.length - 1, i + m); j++) if (j !== i) nb.push(w[j]); return { c, nb }; });
    const total = ml.sum(rows.map((r) => r.nb.length));
    put(out, table(L(["Merkez", "Skip-gram çiftleri (merkez, komşu)", "CBOW girdisi (etiketi merkez kelime)", "Sayı"], ["Centre", "Skip-gram pairs (centre, neighbour)", "CBOW input (its label is the centre word)", "Count"]),
      rows.map((r) => [r.c, r.nb.map((x) => `(${r.c}, ${x})`).join(", "), `(${r.nb.join(", ")})`, { v: String(r.nb.length), cls: "num" }]),
      { cls: "compact", foot: [{ v: L("Toplam", "Total"), span: 3 }, { v: String(total), cls: "num" }] }),
    h("p", { class: "small" }, L(`Skip-gram çifti sayısı, her kelimenin komşu sayılarının toplamıdır: ${rows.map((r) => r.nb.length).join(" + ")} = ${total}. Etiketler metnin kendisinden çıktığı için bu öz-gözetimli öğrenmedir.`, `The number of skip-gram pairs is the sum of each word's neighbour count: ${rows.map((r) => r.nb.length).join(" + ")} = ${total}. The labels come from the text itself, so this is self-supervised learning.`)));
  });
  return el;
};

W.lstmstep = () => {
  const { el, body } = frame(L("Bir LSTM adımı: kapılar belleği nasıl değiştirir?", "One LSTM step: how do the gates change the memory?"));
  const mk = (lab, val) => { const i = h("input", { type: "text", value: val, style: { width: "4rem" } }); return { i, label: h("label", {}, lab, i) }; };
  const c0 = mk(L("eski bellek cₜ₋₁ ", "old memory cₜ₋₁ "), "1"), fg = mk(L("unutma fₜ ", "forget fₜ "), "0.9"), ig = mk(L("girdi iₜ ", "input iₜ "), "0.5"), gg = mk(L("aday gₜ ", "candidate gₜ "), "0.6"), og = mk(L("çıktı oₜ ", "output oₜ "), "0.8");
  const out = outBox();
  body.append(h("div", { class: "controls" }, c0.label, fg.label, ig.label, gg.label, og.label), out);
  live(body, () => {
    const [C, F, I, G, O] = [c0, fg, ig, gg, og].map((x) => readNumber(x.i.value));
    if ([C, F, I, G, O].some((x) => !Number.isFinite(x))) return put(out, errorBox(L("Beş değeri de sayı olarak yazın.", "Write all five values as numbers.")));
    const c = F * C + I * G, hh = O * Math.tanh(c);
    const bad = [F, I, O].some((x) => x < 0 || x > 1) ? L("Not: kapılar sigmoid çıktısıdır, 0 ile 1 arasında olmalı.", "Note: the gates are sigmoid outputs and must be between 0 and 1.") : null;
    put(out, steps([
      { what: L("Unutma kapısı eski belleğin ne kadarının kalacağını seçer.", "The forget gate chooses how much of the old memory stays."), formula: "fₜ·cₜ₋₁", calc: `${f(F)}·${par(C)}`, result: f(F * C) },
      { what: L("Girdi kapısı adayın ne kadarının yazılacağını seçer.", "The input gate chooses how much of the candidate is written."), formula: "iₜ·gₜ", calc: `${f(I)}·${par(G)}`, result: f(I * G) },
      { what: L("İkisini toplayınca yeni bellek çıkar (toplamalı yol).", "Adding the two gives the new memory (the additive path)."), formula: "cₜ = fₜ·cₜ₋₁ + iₜ·gₜ", calc: `${f(F * C)} ${pm(I * G)}`, result: f(c) },
      { what: L("Çıktı kapısı belleğin tanh'ının ne kadarının dışarı verileceğini seçer.", "The output gate chooses how much of the tanh of the memory is passed out."), formula: "hₜ = oₜ·tanh(cₜ)", calc: `${f(O)}·tanh(${f(c)}) = ${f(O)}·${f(Math.tanh(c))}`, result: f(hh), note: bad },
    ]), h("p", { class: "small muted" }, L("Unutma kapısını 0 yapın: eski bellek tamamen silinir. Girdi kapısını 0 yapın: hiçbir şey yazılmaz ve bellek yalnız unutma kapısı kadar korunur.", "Set the forget gate to 0: the old memory is wiped completely. Set the input gate to 0: nothing is written and the memory is kept only as far as the forget gate allows.")));
  });
  return el;
};

// ======================================================================= week 11: clustering, Naive Bayes
const SVGNS = "http://www.w3.org/2000/svg";
const svgEl = (w, hh, inner, label) => { const e = document.createElementNS(SVGNS, "svg"); e.setAttribute("viewBox", `0 0 ${w} ${hh}`); e.setAttribute("class", "plot fig-svg"); e.setAttribute("role", "img"); e.setAttribute("aria-label", label); e.innerHTML = inner; return e; };
const d2 = (p, q) => p.reduce((s, x, i) => s + (x - (q[i] ?? 0)) ** 2, 0);
const ptTxt = (p) => (p.length === 1 ? f(p[0]) : vec(p));

/** Scatter of 1D/2D points coloured by cluster, centres drawn as rings. */
function clusterPic(P, assign, C) {
  const two = P[0].length > 1, xs = P.map((p) => p[0]).concat(C.map((c) => c[0])), ys = two ? P.map((p) => p[1]).concat(C.map((c) => c[1])) : [0];
  const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
  const W = 360, H = two ? 260 : 90, m = 22, X = (v) => m + ((v - x0) / (x1 - x0)) * (W - 2 * m), Y = (v) => (two ? H - m - ((v - y0) / (y1 - y0)) * (H - 2 * m) : H / 2);
  let s = `<line x1="${m}" y1="${two ? H - m : H / 2}" x2="${W - m}" y2="${two ? H - m : H / 2}" class="fig-grid"/>`;
  P.forEach((p, i) => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1] ?? 0)}" r="6" class="kc${assign[i] % 4}"/>`; });
  C.forEach((c, j) => { s += `<circle cx="${X(c[0])}" cy="${Y(c[1] ?? 0)}" r="11" class="kring kc${j % 4}"/><text x="${X(c[0]) + 13}" y="${Y(c[1] ?? 0) - 9}" class="lab">m${"₁₂₃₄₅₆₇₈₉"[j] || j + 1}</text>`; });
  const e = svgEl(W, H, s, L("Kümeler ve merkezler", "Clusters and centres")); e.style.maxWidth = "380px"; e.style.display = "block"; e.style.margin = "0.5rem auto"; return e;
}

W.kmeans = () => {
  const { el, body } = frame(L("k-ortalamalar adım adım", "k-means step by step"));
  const pts = area("1 1\n1.5 2\n3 4\n5 7\n3.5 5\n4.5 5\n3.5 4.5", 5), cen = area("1 1\n5 7", 3);
  const its = h("input", { type: "text", value: "3", style: { width: "3rem" } });
  const out = outBox();
  let shown = 0, cache = [];
  const title = h("strong");
  const back = button(L("Önceki yineleme", "Previous iteration"), () => { shown--; show(); });
  const fwd = button(L("Sonraki yineleme", "Next iteration"), () => { shown++; show(); }, "primary");
  const show = () => {
    title.textContent = L(`${shown + 1}. yineleme / ${cache.length}`, `Iteration ${shown + 1} / ${cache.length}`);
    back.disabled = shown === 0; fwd.disabled = shown >= cache.length - 1;
    put(out, ...cache[shown]);
  };
  body.append(h("div", { class: "two-col" }, h("div", {}, h("p", { class: "field-hint" }, L("Noktalar (her satır bir nokta; tek ya da iki sayı)", "Points (one point per line; one or two numbers)")), pts), h("div", {}, h("p", { class: "field-hint" }, L("Başlangıç merkezleri (k satır)", "Starting centres (k lines)")), cen)),
    h("div", { class: "controls" }, h("label", {}, L("yineleme sayısı ", "number of iterations "), its)), h("div", { class: "controls" }, back, fwd, title), out);
  live(body, () => {
    cache = []; back.disabled = fwd.disabled = true; title.textContent = "";
    const P = matRows(pts.value), C0 = matRows(cen.value);
    if (P.length < 2 || !C0.length) return put(out, errorBox(L("Noktaları ve en az bir merkezi yazın.", "Write the points and at least one centre.")));
    const dim = P[0].length;
    if (P.some((p) => p.length !== dim) || C0.some((c) => c.length !== dim)) return put(out, errorBox(L("Bütün noktalar ve merkezler aynı boyutta olmalı.", "All points and centres must have the same size.")));
    const n = Math.min(10, Math.max(1, Math.round(readNumber(its.value)) || 1));
    let C = C0.map((c) => c.slice()), prev = null;
    const pages = [];
    let assign = [];
    for (let t = 1; t <= n; t++) {
      const D = P.map((p) => C.map((c) => d2(p, c)));
      assign = D.map((r) => r.indexOf(Math.min(...r)));
      const NC = C.map((c, j) => { const mem = P.filter((_, i) => assign[i] === j); return mem.length ? c.map((_, d) => ml.sum(mem.map((p) => p[d])) / mem.length) : c; });
      const sse = ml.sum(P.map((p, i) => d2(p, NC[assign[i]])));
      const groups = C.map((_, j) => P.map((p, i) => [p, i]).filter(([, i]) => assign[i] === j).map(([p]) => ptTxt(p)));
      const same = prev && prev.every((a, i) => a === assign[i]);
      pages.push([clusterPic(P, assign, C),
        table([L("Nokta", "Point"), ...C.map((c, j) => L(`m${sub(j + 1)} = ${ptTxt(c)} uzaklık²`, `m${sub(j + 1)} = ${ptTxt(c)} distance²`)), L("küme", "cluster")], P.map((p, i) => [ptTxt(p), ...D[i].map((v, j) => ({ v: f(v), cls: j === assign[i] ? "num hlc" : "num" })), `${L("küme", "cluster")} ${assign[i] + 1}`]), { cls: "center compact" }),
        steps([
          { what: L("Her nokta, uzaklık karesi en küçük olan merkezin kümesine atanır.", "Each point is assigned to the cluster of the centre with the smallest squared distance."), calc: groups.map((g, j) => `${L("küme", "cluster")} ${j + 1}: {${g.join(", ")}}`).join(";  ") },
          { what: L("Her merkez, kümesindeki noktaların ortalaması olur.", "Each centre becomes the mean of the points in its cluster."), formula: "mⱼ = (1/|Cⱼ|)·Σ x", calc: NC.map((c, j) => `m${sub(j + 1)} = ${ptTxt(c)}`).join(";  ") },
          { what: L("Kare hataların toplamı (küçük olması iyi).", "The sum of squared errors (smaller is better)."), formula: "SSE = Σ ‖x − m‖²", calc: "SSE", result: f(sse), note: same ? L("Atamalar bir önceki yinelemeyle aynı: algoritma yakınsadı.", "The assignments are the same as in the previous iteration: the algorithm has converged.") : null },
        ])]);
      prev = assign; C = NC;
    }
    // one iteration at a time: the picture and its tables, stepped with buttons kept outside the output
    cache = pages; shown = Math.min(shown, pages.length - 1); show();
  });
  return el;
};

W.linkage = () => {
  const { el, body } = frame(L("Hiyerarşik kümeleme: uzaklık matrisinden dendrogram", "Hierarchical clustering: a dendrogram from a distance matrix"));
  const src = area("A B C D E\n0 1.12 4.24 5 6.36\n1.12 0 3.2 3.91 5.32\n4.24 3.2 0 1 2.12\n5 3.91 1 0 1.58\n6.36 5.32 2.12 1.58 0", 6);
  const meth = select(L("bağlantı ", "linkage "), [["single", L("tekil (en küçük)", "single (smallest)")], ["complete", L("tam (en büyük)", "complete (largest)")], ["average", L("ortalama", "average")]], "single");
  const out = outBox();
  body.append(h("p", { class: "field-hint" }, L("İlk satır adlar, sonraki satırlar simetrik uzaklık matrisi.", "The first line holds the names, the following lines a symmetric distance matrix.")), src, h("div", { class: "controls" }, meth.label), out);
  live(body, () => {
    const rows = src.value.trim().split("\n").map((l) => l.trim().split(/[\s,;]+/).filter(Boolean));
    if (rows.length < 3) return put(out, errorBox(L("Adları ve matrisi yazın.", "Write the names and the matrix.")));
    const names = rows[0], M = rows.slice(1).map((r) => r.map((t) => Number(t.replace(",", "."))));
    const n = names.length;
    if (M.length !== n || M.some((r) => r.length !== n || r.some((v) => !Number.isFinite(v)))) return put(out, errorBox(L(`${n} ad için ${n}×${n} sayı gerekir.`, `${n} names need ${n}×${n} numbers.`)));
    let cl = names.map((nm, i) => ({ name: nm, items: [i], x: i, hgt: 0 }));
    const dist = (a, b) => { const v = a.items.flatMap((i) => b.items.map((j) => M[i][j])); return meth.get() === "single" ? Math.min(...v) : meth.get() === "complete" ? Math.max(...v) : ml.sum(v) / v.length; };
    const st = [], merges = [];
    while (cl.length > 1) {
      let best = null;
      for (let a = 0; a < cl.length; a++) for (let b = a + 1; b < cl.length; b++) { const d = dist(cl[a], cl[b]); if (!best || d < best.d - 1e-12) best = { a, b, d }; }
      const A = cl[best.a], B = cl[best.b], N = { name: A.name + B.name, items: A.items.concat(B.items), hgt: best.d, kids: [A, B] };
      merges.push(N);
      const rest = cl.filter((_, i) => i !== best.a && i !== best.b);
      st.push({ what: L(`En yakın iki küme {${A.name}} ve {${B.name}}; yükseklik ${f(best.d)}'de birleşir.`, `The two closest clusters are {${A.name}} and {${B.name}}; they merge at height ${f(best.d)}.`), calc: rest.length ? L(`Yeni uzaklıklar (${meth.get() === "single" ? "en küçük" : meth.get() === "complete" ? "en büyük" : L("ortalama", "average")}): `, `New distances (${meth.get() === "single" ? "smallest" : meth.get() === "complete" ? "largest" : "average"}): `) + rest.map((r) => `d(${N.name}, ${r.name}) = ${f(dist(N, r))}`).join(";  ") : L("Tek küme kaldı.", "One cluster is left.") });
      cl = rest.concat([N]);
    }
    // dendrogram: leaves in merge order so branches never cross
    const order = []; const walk = (c) => (c.kids ? (walk(c.kids[0]), walk(c.kids[1])) : order.push(c.items[0])); walk(cl[0]);
    const W = 360, H = 220, m = 30, top = cl[0].hgt || 1, X = (i) => m + (order.indexOf(i) + 0.5) * ((W - 2 * m) / n), Y = (v) => H - m - (v / top) * (H - 2 * m);
    let s = `<line x1="${m - 6}" y1="${H - m}" x2="${m - 6}" y2="${m}" class="fig-grid"/>` + [0, top / 2, top].map((v) => `<text x="${m - 10}" y="${Y(v) + 4}" text-anchor="end" class="fig-sub">${f(v)}</text>`).join("");
    const pos = (c) => (c.kids ? c.px : X(c.items[0]));
    for (const N of merges) {
      const [a, b] = N.kids, xa = pos(a), xb = pos(b), ya = Y(a.hgt), yb = Y(b.hgt), y = Y(N.hgt);
      s += `<path d="M${xa},${ya} V${y} H${xb} V${yb}" class="fig-arrow" fill="none"/>`;
      N.px = (xa + xb) / 2;
    }
    names.forEach((nm, i) => { s += `<text x="${X(i)}" y="${H - m + 16}" text-anchor="middle" class="lab">${nm}</text>`; });
    const dg = svgEl(W, H, s, "Dendrogram"); dg.style.maxWidth = "420px"; dg.style.display = "block"; dg.style.margin = "0.5rem auto";
    put(out, dg, steps(st));
  });
  return el;
};

W.nbayes = () => {
  const { el, body } = frame(L("Naive Bayes ile metin sınıflandırma (Laplace düzeltmeli)", "Text classification with Naive Bayes (with Laplace smoothing)"));
  const src = area(L("spor: gol maç takım\nspor: maç kupa\nekonomi: faiz dolar hisse\nekonomi: hisse gol dolar", "sport: goal match team\nsport: match cup\neconomy: interest dollar shares\neconomy: shares goal dollar"), 5);
  const q = h("input", { type: "text", value: L("gol dolar", "goal dollar"), style: { width: "100%" } });
  const out = outBox();
  body.append(h("p", { class: "field-hint" }, L("Her satır: sınıf: metin", "Each line: class: text")), src, h("label", { class: "block" }, L("yeni metin ", "new text "), q), out);
  live(body, () => {
    const docs = src.value.split("\n").map((l) => l.match(/^\s*([^:]+):(.*)$/)).filter(Boolean).map((m) => ({ c: m[1].trim(), w: m[2].trim().toLocaleLowerCase("tr").split(/\s+/).filter(Boolean) }));
    if (!docs.length) return put(out, errorBox(L("“sınıf: metin” biçiminde en az bir satır yazın.", "Write at least one line in the form “class: text”.")));
    const classes = ml.uniq(docs.map((d) => d.c)), V = ml.uniq(docs.flatMap((d) => d.w)), words = q.value.trim().toLocaleLowerCase("tr").split(/\s+/).filter(Boolean);
    const info = classes.map((c) => {
      const ds = docs.filter((d) => d.c === c), all = ds.flatMap((d) => d.w), tot = all.length, den = tot + V.length;
      const probs = words.map((w) => ({ w, k: all.filter((x) => x === w).length }));
      const prior = ds.length / docs.length, score = prior * probs.reduce((s, p) => s * ((p.k + 1) / den), 1);
      return { c, n: ds.length, tot, den, probs, prior, score };
    });
    const Z = ml.sum(info.map((i) => i.score)), best = info.reduce((a, b) => (b.score > a.score ? b : a));
    put(out, steps([
      { what: L("Önsel olasılıklar: her sınıfın eğitim metinleri içindeki oranı.", "Priors: each class's share of the training texts."), formula: L("P(C) = sınıftaki metin / toplam metin", "P(C) = texts in the class / all texts"), calc: info.map((i) => `P(${i.c}) = ${i.n}/${docs.length}`).join(";  ") },
      { what: L(`Sözlükte ${V.length} farklı kelime var. Her sınıfın kelime sayısına |V| eklenerek payda bulunur.`, `The vocabulary has ${V.length} distinct words. The denominator is each class's word count plus |V|.`), formula: L("payda = toplam kelime(C) + |V|", "denominator = total words(C) + |V|"), calc: info.map((i) => `${i.c}: ${i.tot} + ${V.length} = ${i.den}`).join(";  ") },
      ...info.map((i) => ({ what: L(`${i.c} sınıfında yeni metnin kelimelerinin olasılıkları (sayı + 1)/payda:`, `The probabilities of the new text's words in class ${i.c}, (count + 1)/denominator:`), formula: L("P(w | C) = (sayı + 1)/payda", "P(w | C) = (count + 1)/denominator"),
        calc: i.probs.map((p) => `P(${p.w}) = (${p.k} + 1)/${i.den}`).join(";  ") + `;  ${L("çarpım × önsel", "product × prior")} = ${f(i.score, 6)}` })),
      { what: L("Çarpımlar karşılaştırılır; toplamlarına bölününce sonsal olasılıklar çıkar.", "The products are compared; dividing them by their sum gives the posterior probabilities."), formula: L("P(C | metin) = skor(C) / Σ skor", "P(C | text) = score(C) / Σ score"), calc: info.map((i) => `P(${i.c} | ${L("metin", "text")}) = ${f(i.score / Z)}`).join(";  "), result: `${best.c}` },
    ]), words.some((w) => !V.includes(w)) ? h("p", { class: "small muted" }, L("Sözlükte olmayan kelimeler her sınıfta aynı (1/payda) olasılığı alır.", "Words not in the vocabulary get the same probability (1/denominator) in every class.")) : null);
  });
  return el;
};

// ======================================================================= week 12: reinforcement learning
W.qlearn = () => {
  const { el, body } = frame(L("Bir Q-öğrenme güncellemesi", "One Q-learning update"));
  const mk = (lab, val, w = "4rem") => { const i = h("input", { type: "text", value: val, style: { width: w } }); return { i, label: h("label", {}, lab, i) }; };
  const q = mk(L("eski Q(s, a) ", "old Q(s, a) "), "2"), r = mk(L("ödül r ", "reward r "), "1"), nx = mk(L("sonraki durumdaki Q değerleri ", "Q values in the next state "), "4 3", "6rem"), al = mk("α ", "0.5"), ga = mk("γ ", "0.9");
  const term = checkbox(L(" s′ son durum (bölüm bitti)", " s′ is terminal (the episode is over)"), false);
  const out = outBox();
  body.append(h("div", { class: "controls" }, q.label, r.label, nx.label, al.label, ga.label, term.label), out);
  live(body, () => {
    const Q = readNumber(q.i.value), R = readNumber(r.i.value), A = readNumber(al.i.value), G = readNumber(ga.i.value), N = parseNums(nx.i.value);
    if ([Q, R, A, G].some((x) => !Number.isFinite(x))) return put(out, errorBox(L("Sayıları kontrol edin.", "Check the numbers.")));
    const mx = term.get() || !N.length ? 0 : Math.max(...N), tgt = R + G * mx, diff = tgt - Q, nq = Q + A * diff;
    put(out, steps([
      { what: term.get() ? L("Bölüm bittiği için sonraki durumun değeri 0 alınır.", "The episode is over, so the next state's value is taken as 0.") : L("Varılan durumdaki en iyi eylemin Q değerini buluruz.", "We find the Q value of the best action in the state we reached."), formula: "max Q(s′, a′)", calc: term.get() ? L("son durum", "terminal state") : `max(${N.map((x) => f(x)).join(", ")})`, result: f(mx) },
      { what: L("Yeni örnekten gelen hedef: ödül artı indirimli en iyi sonraki değer.", "The target from the new sample: the reward plus the discounted best next value."), formula: L("hedef = r + γ·max Q(s′, a′)", "target = r + γ·max Q(s′, a′)"), calc: `${f(R)} + ${f(G)}·${par(mx)}`, result: f(tgt) },
      { what: L("Hedef ile eski tahmin arasındaki fark (TD hatası).", "The difference between the target and the old estimate (the TD error)."), formula: L("fark = hedef − Q(s, a)", "difference = target − Q(s, a)"), calc: `${f(tgt)} − ${par(Q)}`, result: f(diff) },
      { what: L("Eski değeri farkın α katı kadar hedefe yaklaştırırız.", "We move the old value towards the target by α times the difference."), formula: L("Q(s, a) ← Q(s, a) + α·fark", "Q(s, a) ← Q(s, a) + α·difference"), calc: `${f(Q)} + ${f(A)}·${par(diff)}`, result: f(nq) },
    ]));
  });
  return el;
};

W.valueiter = () => {
  const { el, body } = frame(L("Değer yinelemesi: koridor dünyası", "Value iteration: a corridor world"));
  const n = h("input", { type: "text", value: "3", style: { width: "3rem" } }), goal = h("input", { type: "text", value: "10", style: { width: "4rem" } }), step = h("input", { type: "text", value: "-1", style: { width: "4rem" } }), ga = h("input", { type: "text", value: "0.9", style: { width: "4rem" } });
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("kare sayısı (hedef hariç) ", "number of squares (goal excluded) "), n), h("label", {}, L("hedef ödülü ", "goal reward "), goal), h("label", {}, L("adım ödülü ", "step reward "), step), h("label", {}, "γ ", ga)), out);
  live(body, () => {
    const N = Math.min(8, Math.max(1, Math.round(readNumber(n.value)) || 3)), Rg = readNumber(goal.value), Rs = readNumber(step.value), G = readNumber(ga.value);
    if ([Rg, Rs, G].some((x) => !Number.isFinite(x))) return put(out, errorBox(L("Sayıları kontrol edin.", "Check the numbers.")));
    const names = Array.from({ length: N }, (_, i) => String.fromCharCode(65 + i));
    let V = Array(N).fill(0);
    const rows = [["0", ...V.map((v) => ({ v: f(v), cls: "num" }))]];
    const val = (Vp, i, dir) => { const j = i + dir; if (j >= N) return Rg; return Rs + G * Vp[Math.max(0, j)]; };
    let it = 0, done = false;
    while (it < 30 && !done) {
      it++;
      const NV = V.map((_, i) => Math.max(val(V, i, 1), val(V, i, -1)));
      done = NV.every((v, i) => Math.abs(v - V[i]) < 1e-9);
      V = NV; rows.push([String(it), ...V.map((v) => ({ v: f(v), cls: "num" }))]);
    }
    const pol = V.map((_, i) => (val(V, i, 1) >= val(V, i, -1) ? L("sağ", "right") : L("sol", "left")));
    const last = N - 1;
    put(out, table([L("Yineleme", "Iteration"), ...names], rows, { cls: "center compact" }),
      steps([
        { what: L(`Hedefin hemen solundaki ${names[last]} karesinde sağa gitmek hedef ödülünü verir (G'nin değeri 0).`, `In square ${names[last]}, just left of the goal, moving right gives the goal reward (G's value is 0).`), formula: L("V(s) = max(sağ, sol)", "V(s) = max(right, left)"), calc: L(`sağ = ${f(Rg)}, sol = ${f(Rs)} + ${f(G)}·V(${names[Math.max(0, last - 1)]})`, `right = ${f(Rg)}, left = ${f(Rs)} + ${f(G)}·V(${names[Math.max(0, last - 1)]})`), result: f(V[last]) },
        N > 1 ? { what: L(`Öteki karelerde sağa gitmek: adım ödülü + γ·(sağdaki karenin değeri).`, `In the other squares, moving right: step reward + γ·(the value of the square on the right).`), formula: L("sağ = r + γ·V(s′)", "right = r + γ·V(s′)"), calc: names.slice(0, last).map((nm, i) => `V(${nm}) = ${f(Rs)} + ${f(G)}·${f(V[i + 1])} = ${f(V[i])}`).join(";  ") } : null,
        { what: done ? L(`${it - 1}. yinelemeden sonra değerler değişmedi; en iyi politika her karede max'ı veren eylemdir.`, `After iteration ${it - 1} the values stopped changing; the best policy is the action that gives the max in each square.`) : L("30 yinelemede tam yakınsamadı; son değerler gösteriliyor.", "It did not fully converge in 30 iterations; the last values are shown."), calc: names.map((nm, i) => `${nm}: ${pol[i]}`).join(", ") },
      ]));
  });
  return el;
};

// ======================================================================= step-through demos (weeks 9, 10, 12)
/** Grid of numbers as SVG cells; hl(i, j) returns a class or null. */
const gridSvg = (M, x0, y0, c, hl, fmt = (v) => f(v)) => M.map((r, i) => r.map((v, j) => `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" class="${hl(i, j) || "fig-box2"}"/><text x="${x0 + j * c + c / 2}" y="${y0 + i * c + c / 2 + 5}" text-anchor="middle" class="lab">${v === null ? "" : fmt(v)}</text>`).join("")).join("");

W.convstep = () => {
  const { el, body } = frame(L("Evrişimi adım adım izle: pencere nereye gidiyor?", "Follow the convolution step by step: where does the window go?"));
  const img = area("1 2 0 1\n0 1 3 1\n2 1 0 0\n1 0 1 2", 4), ker = area("1 0 -1\n1 0 -1\n1 0 -1", 3);
  const pad = h("input", { type: "text", value: "0", style: { width: "3rem" } }), st = h("input", { type: "text", value: "1", style: { width: "3rem" } });
  let pos = 0;
  const pic = h("div"), info = h("div");
  const prev = button(L("önceki", "previous"), () => { pos--; draw(); }), next = button(L("sonraki", "next"), () => { pos++; draw(); }, "primary"), all = button(L("hepsini doldur", "fill all"), () => { pos = 1e9; draw(); });
  body.append(h("div", { class: "two-col" }, h("div", {}, h("p", { class: "field-hint" }, L("Görüntü", "Image")), img), h("div", {}, h("p", { class: "field-hint" }, L("Filtre", "Filter")), ker)),
    h("div", { class: "controls" }, h("label", {}, L("dolgu ", "padding "), pad), h("label", {}, L("adım ", "stride "), st), prev, next, all), pic, info);
  const draw = () => {
    const I = matRows(img.value), K = matRows(ker.value), p = Math.max(0, Math.round(readNumber(pad.value)) || 0), s = Math.max(1, Math.round(readNumber(st.value)) || 1);
    if (!I.length || !K.length) return;
    const H = I.length + 2 * p, Wd = I[0].length + 2 * p, kh = K.length, kw = K[0].length;
    const P = Array.from({ length: H }, (_, i) => Array.from({ length: Wd }, (_, j) => (i < p || j < p || i >= H - p || j >= Wd - p ? 0 : I[i - p][j - p] ?? 0)));
    const oh = Math.floor((H - kh) / s) + 1, ow = Math.floor((Wd - kw) / s) + 1;
    if (oh < 1 || ow < 1) return put(pic, errorBox(L("Filtre dolgulu görüntüden büyük.", "The filter is larger than the padded image.")));
    const total = oh * ow; pos = Math.max(0, Math.min(pos, total - 1));
    const r = Math.floor(pos / ow), c = pos % ow, R0 = r * s, C0 = c * s;
    const O = Array.from({ length: oh }, (_, i) => Array.from({ length: ow }, (_, j) => (i * ow + j <= pos ? ml.sum(K.flatMap((kr, a) => kr.map((kv, b) => kv * P[i * s + a][j * s + b]))) : null)));
    const cs = Math.min(34, Math.floor(300 / Math.max(H, Wd)));
    let svgs = gridSvg(P, 4, 20, cs, (i, j) => (i >= R0 && i < R0 + kh && j >= C0 && j < C0 + kw ? "fig-hl" : i < p || j < p || i >= H - p || j >= Wd - p ? "fig-box" : null));
    const kx = 4 + Wd * cs + 30;
    svgs += `<text x="${kx - 15}" y="${20 + (H * cs) / 2}" text-anchor="middle" class="lab" style="font-size:20px">∗</text>` + gridSvg(K, kx, 20, cs, () => "fig-box3");
    const ox = kx + kw * cs + 34;
    svgs += `<text x="${ox - 17}" y="${20 + (H * cs) / 2}" text-anchor="middle" class="lab" style="font-size:20px">=</text>` + gridSvg(O, ox, 20, cs, (i, j) => (i === r && j === c ? "fig-hl" : "fig-box"));
    svgs += `<text x="4" y="12" class="fig-sub">${p ? L("gri kenar: sıfır dolgu", "grey border: zero padding") : L("dolgu yok", "no padding")} · ${L("sarı: şu anki pencere", "yellow: current window")}</text>`;
    const Wtot = ox + ow * cs + 6, Htot = 26 + Math.max(H, kh, oh) * cs;
    const sv = document.createElementNS(SVGNS, "svg"); sv.setAttribute("viewBox", `0 0 ${Wtot} ${Htot}`); sv.setAttribute("class", "plot fig-svg"); sv.style.maxWidth = `${Math.min(640, Wtot * 1.4)}px`; sv.innerHTML = svgs;
    const terms = K.flatMap((kr, a) => kr.map((kv, b) => [kv, P[R0 + a][C0 + b]]));
    put(pic, sv);
    put(info, steps([
      { what: L(`Çıktı ${oh}×${ow}. Şimdi ${pos + 1}. hücre: satır ${r + 1}, sütun ${c + 1}. Pencere, dolgulu görüntünün ${R0 + 1}. satır ${C0 + 1}. sütunundan başlar${s > 1 ? ` (adım ${s} olduğu için her seferinde ${s} kaydı)` : ""}.`, `Output ${oh}×${ow}. Now cell ${pos + 1}: row ${r + 1}, column ${c + 1}. The window starts at row ${R0 + 1}, column ${C0 + 1} of the padded image${s > 1 ? ` (the stride is ${s}, so it moves ${s} each time)` : ""}.`), formula: L("çıktı = ⌊(n + 2p − k)/s⌋ + 1", "output = ⌊(n + 2p − k)/s⌋ + 1"), calc: `⌊(${I.length} + ${2 * p} − ${kh})/${s}⌋ + 1 = ${oh}, ⌊(${I[0].length} + ${2 * p} − ${kw})/${s}⌋ + 1`, result: String(ow) },
      { what: L("Pencere ile filtrenin karşılıklı hücreleri çarpılıp toplanır (sıfırlı terimler yazılmadı).", "Matching cells of the window and the filter are multiplied and added (zero terms are not written)."), calc: terms.filter(([a, b]) => a && b).map(([a, b]) => `${par(a)}·${par(b)}`).join(" + ") || L("hepsi 0", "all 0"), result: f(O[r][c]) },
    ]));
    prev.disabled = pos === 0; next.disabled = pos === total - 1;
  };
  body.addEventListener("input", () => { pos = 0; draw(); });
  queueMicrotask(draw);
  return el;
};

W.attnplay = () => {
  const { el, body } = frame(L("Dikkat bir yumuşak aramadır: sorguyu taşı, ağırlıkları izle", "Attention is a soft lookup: move the query, watch the weights"));
  let keys = [];
  const keySrc = area(L("kedi: 1 0\nhasır: 0 1\nüstünde: 1 1", "cat: 1 0\nmat: 0 1\non: 1 1"), 4);
  const readKeys = () => { keys = keySrc.value.split("\n").map((l) => l.match(/^\s*([^:]+):(.*)$/)).filter(Boolean).map((m, i) => ({ v: m[1].trim(), k: parseNums(m[2]).slice(0, 2), c: "kc" + (i % 4) })).filter((x) => x.k.length === 2).slice(0, 4); };
  readKeys();
  let q = [1, 1];
  const scale = checkbox(L(" √dₖ ile böl", " divide by √dₖ"), true);
  const temp = h("input", { type: "range", min: "0.5", max: "4", step: "0.1", value: "1", style: { width: "9rem" } });
  const pic = h("div"), info = h("div");
  body.append(h("p", { class: "small" }, L("Düzleme tıklayarak sorgu vektörünü q (sarı) taşıyın. Anahtarlara (renkli noktalar) yönü benzeyen ve uzun bir sorgu, o anahtarın ağırlığını büyütür. Anahtarları ve kelimeleri aşağıdan değiştirebilir, en çok dört anahtar yazabilirsiniz (koordinatlar −0.5 ile 3 arasında görünür).", "Click the plane to move the query vector q (yellow). A long query pointing the same way as a key (coloured dots) increases that key's weight. You can change the keys and words below and write up to four keys (coordinates between −0.5 and 3 are visible).")),
    h("div", { class: "two-col" }, h("div", {}, h("p", { class: "field-hint" }, L("anahtarlar (kelime: x y)", "keys (word: x y)")), keySrc), h("div", { class: "controls" }, scale.label, h("label", {}, L("sorgunun uzunluğunu çarp ", "scale the query length "), temp))), pic, info);
  const S = 70, o = 30, X = (v) => o + (v + 0.5) * S, Y = (v) => 250 - (v + 0.5) * S;
  const draw = () => {
    readKeys();
    if (!keys.length) return put(info, errorBox(L("En az bir anahtar yazın: kelime: x y", "Write at least one key: word: x y")));
    const m = Number(temp.value), qq = q.map((x) => x * m), sq = scale.get() ? Math.SQRT2 : 1;
    const sc = keys.map((kk) => dot(qq, kk.k) / sq), e = sc.map(Math.exp), a = e.map((x) => x / ml.sum(e));
    let s = `<line x1="${X(-0.5)}" y1="${Y(0)}" x2="${X(3)}" y2="${Y(0)}" class="fig-grid"/><line x1="${X(0)}" y1="${Y(-0.5)}" x2="${X(0)}" y2="${Y(3)}" class="fig-grid"/>`;
    keys.forEach((kk, i) => { s += `<circle cx="${X(kk.k[0])}" cy="${Y(kk.k[1])}" r="${6 + 14 * a[i]}" class="${kk.c}" opacity="0.85"/><text x="${X(kk.k[0]) + 12}" y="${Y(kk.k[1]) + 22}" class="lab">${kk.v}</text>`; });
    s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(qq[0])}" y2="${Y(qq[1])}" class="fig-arrow" marker-end="url(#ahq)"/><circle cx="${X(qq[0])}" cy="${Y(qq[1])}" r="6" class="pt-q"/>`;
    // weight bars
    keys.forEach((kk, i) => { const y = 40 + i * 36; s += `<text x="300" y="${y + 14}" class="lab">${kk.v}</text><rect x="370" y="${y}" width="${150 * a[i]}" height="20" class="${kk.c}"/><text x="${376 + 150 * a[i]}" y="${y + 15}" class="lab">${f(a[i])}</text>`; });
    const sv = document.createElementNS(SVGNS, "svg"); sv.setAttribute("viewBox", "0 0 560 260"); sv.setAttribute("class", "plot fig-svg"); sv.style.cursor = "crosshair";
    sv.innerHTML = `<defs><marker id="ahq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fig-head"/></marker></defs>` + s;
    sv.addEventListener("click", (ev) => {
      const r = sv.getBoundingClientRect(), px = ((ev.clientX - r.left) / r.width) * 560, py = ((ev.clientY - r.top) / r.height) * 260;
      if (px > 280) return;
      q = [Math.round(((px - o) / S - 0.5) * 10) / 10 / m, Math.round(((250 - py) / S - 0.5) * 10) / 10 / m]; draw();
    });
    put(pic, sv);
    put(info, steps([
      { what: L("Skorlar: sorgunun her anahtarla iç çarpımı", "Scores: the dot product of the query with each key") + (scale.get() ? L(", √2'ye bölünmüş.", ", divided by √2.") : L(" (ölçeklemesiz).", " (unscaled).")), calc: keys.map((kk, i) => `${kk.v}: ${f(sc[i])}`).join(";  ") },
      { what: L("Softmax skorları toplamı 1 olan ağırlıklara çevirir. Sorgu uzadıkça (kaydırıcı) farklar büyür ve ağırlık en benzer anahtara yığılır; √dₖ'ye bölmek bunu yumuşatır.", "Softmax turns the scores into weights that add up to 1. As the query gets longer (slider), the differences grow and the weight piles onto the most similar key; dividing by √dₖ softens this."), calc: keys.map((kk, i) => `${kk.v}: ${f(a[i])}`).join(";  ") },
    ]));
  };
  live(body, draw);
  return el;
};

W.qcorridor = () => {
  const { el, body } = frame(L("Q-öğrenme oyun alanı: koridorda ajanı eğit", "Q-learning playground: train the agent in a corridor"));
  let N = 4, names = [];
  const mk = (lab, val) => { const i = h("input", { type: "text", value: val, style: { width: "3.5rem" } }); return { i, label: h("label", {}, lab, i) }; };
  const al = mk("α ", "0.5"), ga = mk("γ ", "0.9"), ep = mk("ε ", "0.2"), nn = mk(L("kare sayısı ", "squares "), "4"), rg = mk(L("hedef ödülü ", "goal reward "), "10"), rs = mk(L("adım ödülü ", "step reward "), "-1");
  let Q, s, epi, steps_, last, R;
  const reset = () => { N = Math.max(2, Math.min(7, Math.round(readNumber(nn.i.value)) || 4)); names = [...Array.from({ length: N }, (_, i) => String.fromCharCode(65 + i)), "G"]; Q = Array.from({ length: N }, () => [0, 0]); s = 0; epi = 0; steps_ = 0; last = null; R = ml.rng(470); };
  reset();
  const pic = h("div"), info = h("div");
  const stepOnce = () => {
    const A = readNumber(al.i.value), G = readNumber(ga.i.value), E = readNumber(ep.i.value);
    const greedy = Q[s][1] > Q[s][0] ? 1 : Q[s][0] > Q[s][1] ? 0 : R() < 0.5 ? 0 : 1;
    const explore = R() < E, act = explore ? (R() < 0.5 ? 0 : 1) : greedy;
    const s2 = act ? s + 1 : Math.max(0, s - 1), done = s2 === N, r = done ? readNumber(rg.i.value) : readNumber(rs.i.value);
    const mx = done ? 0 : Math.max(...Q[s2]), old = Q[s][act], tgt = r + G * mx, nq = old + A * (tgt - old);
    Q[s][act] = nq; last = { s, act, s2, r, mx, old, tgt, nq, explore, A, G };
    steps_++; s = done ? 0 : s2; if (done) epi++;
    return done;
  };
  const runEp = (k) => { for (let t = 0; t < k; t++) { let g = 0; while (!stepOnce() && g++ < 200); } draw(); };
  [nn.i, rg.i, rs.i].forEach((x) => x.addEventListener("change", () => { reset(); draw(); }));
  body.append(h("div", { class: "controls" }, nn.label, rg.label, rs.label), h("div", { class: "controls" }, al.label, ga.label, ep.label, button(L("bir adım", "one step"), () => { stepOnce(); draw(); }, "primary"), button(L("bir bölüm", "one episode"), () => runEp(1)), button(L("20 bölüm", "20 episodes"), () => runEp(20)), button(L("sıfırla", "reset"), () => { reset(); draw(); })), pic, info);
  const draw = () => {
    let sv = "";
    names.forEach((nm, i) => {
      const bw = 520 / names.length - 14, x = 10 + i * (520 / names.length), cx = x + bw / 2;
      sv += `<rect x="${x}" y="20" width="${bw}" height="46" rx="8" class="${i === N ? "fig-box3" : i === s ? "fig-hl" : "fig-box2"}"/><text x="${cx}" y="48" text-anchor="middle" class="lab">${nm}${i === s ? (names.length > 6 ? "*" : L(" (ajan)", " (agent)")) : ""}</text>`;
      if (i < N) {
        const best = Q[i][1] > Q[i][0] ? "→" : Q[i][0] > Q[i][1] ? "←" : "·";
        sv += `<text x="${cx}" y="86" text-anchor="middle" class="fig-sub">${L("sol", "left")} ${f(Q[i][0], 2)}</text><text x="${cx}" y="104" text-anchor="middle" class="fig-sub">${L("sağ", "right")} ${f(Q[i][1], 2)}</text><text x="${cx}" y="126" text-anchor="middle" class="lab">${best}</text>`;
      }
    });
    sv += `<text x="10" y="12" class="fig-sub">${L("Kutunun altında Q(sol) ve Q(sağ); ok, şu anki en iyi (açgözlü) eylem.", "Under each box: Q(left) and Q(right); the arrow is the current best (greedy) action.")}</text>`;
    const e2 = document.createElementNS(SVGNS, "svg"); e2.setAttribute("viewBox", "0 0 530 134"); e2.setAttribute("class", "plot fig-svg"); e2.innerHTML = sv;
    put(pic, e2, h("p", { class: "small" }, L(`Bölüm: ${epi} · adım: ${steps_}`, `Episode: ${epi} · steps: ${steps_}`)));
    put(info, last ? steps([
      { what: L(`${names[last.s]} durumunda ${last.act ? "sağa" : "sola"} gidildi (${last.explore ? "keşif: rastgele seçim" : "sömürü: en iyi bilinen eylem"}); ödül ${last.r}, varılan durum ${names[last.s2]}.`, `In state ${names[last.s]} the agent moved ${last.act ? "right" : "left"} (${last.explore ? "exploration: random choice" : "exploitation: best known action"}); reward ${last.r}, new state ${names[last.s2]}.`) },
      { what: last.s2 === N ? L("Hedefe varıldı: sonraki değer 0.", "Goal reached: the next value is 0.") : L(`Varılan durumdaki en büyük Q.`, `The largest Q in the new state.`), formula: L("hedef = r + γ·max Q(s′, ·)", "target = r + γ·max Q(s′, ·)"), calc: `${last.r} + ${f(last.G)}·${f(last.mx)}`, result: f(last.tgt) },
      { what: L("Eski değer hedefe α kadar yaklaşır.", "The old value moves toward the target by α."), formula: L("Q ← Q + α·(hedef − Q)", "Q ← Q + α·(target − Q)"), calc: `${f(last.old)} + ${f(last.A)}·(${f(last.tgt)} − ${par(last.old)})`, result: f(last.nq) },
    ]) : h("p", { class: "small muted" }, L("“bir adım” ile başlayın. Ödülün hedeften geriye doğru, bölüm bölüm yayıldığını izleyin; Bölümler arttıkça Q(sağ) değerleri değer yinelemesinin sonucuna yaklaşır: A'dan D'ye 4.58, 6.2, 8, 10. Ajan keşif yüzünden ara sıra sola gitse de hedefte max kullanıldığı için doğru değerler öğrenilir (politika dışı öğrenme).", "Start with “one step”. Watch the reward spread backwards from the goal, episode by episode. As episodes add up, the Q(right) values approach the value-iteration result: 4.58, 6.2, 8, 10 from A to D. The agent sometimes goes left because of exploration, but the target uses max, so it still learns the right values (off-policy learning).")));
  };
  queueMicrotask(draw);
  return el;
};

// ======================================================================= week 9: interactive CNN demos
const svgBox = (w, hh, inner, maxW) => { const e = document.createElementNS(SVGNS, "svg"); e.setAttribute("viewBox", `0 0 ${w} ${hh}`); e.setAttribute("class", "plot fig-svg"); if (maxW) e.style.maxWidth = maxW + "px"; e.innerHTML = inner; return e; };
const fracTxt = (v) => { for (const d of [1, 2, 3, 4, 5, 6]) { const n = v * d; if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? f(v) : `${Math.round(n) < 0 ? "−" : ""}${Math.abs(Math.round(n))}/${d}`; } return f(v, 2); };

W.conv1step = () => {
  const { el, body } = frame(L("1B evrişim: filtreyi kaydır, dolguyu ve adımı değiştir", "1D convolution: slide the filter, change padding and stride"));
  const sig = h("input", { type: "text", value: "4 3 2 -5 3 5 2 5 5 6", style: { width: "16rem" } });
  const fil = h("input", { type: "text", value: "1/3 1/3 1/3", style: { width: "8rem" } });
  const padSel = select(L("uçlar ", "ends "), [["valid", L("dolgusuz", "no padding")], ["zero", L("sıfır dolgu", "zero padding")], ["rep", L("kenar tekrarı", "edge repeat")]], "valid");
  const st = h("input", { type: "text", value: "1", style: { width: "3rem" } });
  const presets = h("span", { class: "btn-group" },
    button(L("kutu (alçak geçiren)", "box (low-pass)"), () => { fil.value = "1/3 1/3 1/3"; reset(); }),
    button(L("fark (yüksek geçiren)", "difference (high-pass)"), () => { fil.value = "-1 0 1"; reset(); }),
    button(L("basamak sinyali", "step signal"), () => { sig.value = "6 6 6 9 12 0 12 6 0 6"; reset(); }));
  let pos = 0;
  const pic = h("div"), plot = h("div"), info = h("div");
  const prev = button(L("önceki konum", "previous position"), () => { pos--; draw(); }), next = button(L("sonraki konum", "next position"), () => { pos++; draw(); }, "primary"), all = button(L("hepsi", "all"), () => { pos = 1e9; draw(); });
  body.append(h("div", { class: "controls" }, h("label", {}, L("sinyal f ", "signal f "), sig), h("label", {}, L("filtre g ", "filter g "), fil), padSel.label, h("label", {}, L("adım ", "stride "), st)),
    h("div", { class: "controls" }, presets), h("div", { class: "controls" }, prev, next, all), pic, info, plot);
  const reset = () => { pos = 0; draw(); };
  const draw = () => {
    const x = sig.value.trim().split(/[\s,;]+/).map(readNumber).filter(Number.isFinite), g = fil.value.trim().split(/[\s,;]+/).map(readNumber).filter(Number.isFinite);
    if (x.length < 2 || !g.length) return;
    const k = g.length, p = padSel.get() === "valid" ? 0 : Math.floor((k - 1) / 2) || (k > 1 ? 1 : 0), s = Math.max(1, Math.round(readNumber(st.value)) || 1);
    const padV = padSel.get() === "rep" ? [x[0], x[x.length - 1]] : [0, 0];
    const xp = [...Array(p).fill(padV[0]), ...x, ...Array(p).fill(padV[1])];
    const len = Math.floor((xp.length - k) / s) + 1;
    if (len < 1) return put(pic, errorBox(L("Filtre sinyalden uzun.", "The filter is longer than the signal.")));
    pos = Math.max(0, Math.min(pos, len - 1));
    const out = Array.from({ length: len }, (_, i) => ml.sum(g.map((w, j) => w * xp[i * s + j])));
    const cw = Math.min(46, Math.floor(560 / (xp.length + 2))), x0 = 70, start = pos * s;
    let sv = `<text x="4" y="30" class="fig-sub">f</text><text x="4" y="80" class="fig-sub">g</text><text x="4" y="130" class="fig-sub">f ∗ g</text>`;
    xp.forEach((v, i) => { const isPad = i < p || i >= xp.length - p; sv += `<rect x="${x0 + i * cw}" y="12" width="${cw}" height="30" class="${i >= start && i < start + k ? "fig-hl" : isPad ? "fig-box" : "fig-box2"}"/><text x="${x0 + i * cw + cw / 2}" y="32" text-anchor="middle" class="lab">${fracTxt(v)}</text>`; });
    g.forEach((v, j) => { sv += `<rect x="${x0 + (start + j) * cw}" y="62" width="${cw}" height="30" class="fig-box3"/><text x="${x0 + (start + j) * cw + cw / 2}" y="82" text-anchor="middle" class="lab">${fracTxt(v)}</text>`; });
    out.forEach((v, i) => { const cx = x0 + (i * s + (k - 1) / 2) * cw; sv += i <= pos ? `<rect x="${cx}" y="112" width="${cw}" height="30" class="${i === pos ? "fig-hl" : "fig-box"}"/><text x="${cx + cw / 2}" y="132" text-anchor="middle" class="lab">${fracTxt(v)}</text>` : `<rect x="${cx}" y="112" width="${cw}" height="30" class="fig-box" opacity="0.35"/>`; });
    put(pic, svgBox(x0 + xp.length * cw + 10, 150, sv, 640));
    const terms = g.map((w, j) => `${fracTxt(w)}·${par(xp[start + j])}`).join(" + ");
    put(info, steps([
      { what: L(`Çıktı uzunluğu: ${padSel.get() === "valid" ? "dolgu yok" : `iki uca ${p}'er ${padSel.get() === "rep" ? "kenar değeri" : "sıfır"} eklendi`}${s > 1 ? `, filtre ${s}'şer atlıyor` : ""}.`, `Output length: ${padSel.get() === "valid" ? "no padding" : `${p} ${padSel.get() === "rep" ? "edge value(s)" : "zero(s)"} added at each end`}${s > 1 ? `, the filter jumps by ${s}` : ""}.`), formula: "⌊(n + 2p − k)/s⌋ + 1", calc: `⌊(${x.length} + ${2 * p} − ${k})/${s}⌋ + 1`, result: String(len) },
      { what: L(`${pos + 1}. çıktı hücresi: filtre ${start + 1}. konumdan başlayan pencerenin üzerinde (sarı); karşılıklı değerler çarpılıp toplanır.`, `Output cell ${pos + 1}: the filter sits on the window starting at position ${start + 1} (yellow); matching values are multiplied and added.`), calc: terms, result: fracTxt(out[pos]) },
    ]));
    // input vs output as curves: smoothing vs edges becomes visible at a glance
    const centre = (i) => i * s + (k - 1) / 2 - p;
    const lo = Math.min(...x, ...out) - 1, hi = Math.max(...x, ...out) + 1;
    put(plot, h("figure", { class: "fig" }, lines({ series: [
      { pts: x.map((v, i) => [i, v]), cls: "curve3", dots: true, name: L("sinyal f", "signal f"), color: "s3" },
      { pts: out.map((v, i) => [centre(i), v]), cls: "curve1", dots: true, name: L("çıktı f ∗ g", "output f ∗ g"), color: "pos" },
    ], xlim: [-0.5, x.length - 0.5], ylim: [lo, hi], xstep: 1, xlabel: L("konum", "position"), ylabel: L("değer", "value"), aria: L("Sinyal ve çıktı", "Signal and output") }),
    h("figcaption", {}, L("Kutu filtrede çıktı eğrisi sinyalin yumuşatılmış hâlidir (alçak geçiren); fark filtresinde düz bölgeler 0'a iner, sıçramalar tepe yapar (yüksek geçiren).", "With the box filter the output curve is a smoothed version of the signal (low-pass); with the difference filter flat regions drop to 0 and jumps become peaks (high-pass)."))));
    prev.disabled = pos === 0; next.disabled = pos === len - 1;
  };
  body.addEventListener("input", reset); body.addEventListener("change", reset);
  queueMicrotask(draw);
  return el;
};

W.poolstep = () => {
  const { el, body } = frame(L("Havuzlama: blok blok en büyük ya da ortalama", "Pooling: block by block, max or average"));
  const img = area("1 2 0 1\n0 1 3 1\n2 1 0 0\n1 0 1 2", 4);
  const kind = select(L("tür ", "type "), [["max", L("max havuzlama", "max pooling")], ["avg", L("ortalama havuzlama", "average pooling")]], "max");
  const sz = h("input", { type: "text", value: "2", style: { width: "3rem" } });
  let pos = 0;
  const pic = h("div"), info = h("div");
  const next = button(L("sonraki blok", "next block"), () => { pos++; draw(); }, "primary"), all = button(L("hepsi", "all"), () => { pos = 1e9; draw(); });
  body.append(h("div", { class: "two-col" }, img, h("div", {}, h("div", { class: "controls" }, kind.label, h("label", {}, L("pencere = adım ", "window = stride "), sz)), h("div", { class: "controls" }, next, all))), pic, info);
  const draw = () => {
    const I = matRows(img.value), k = Math.max(1, Math.round(readNumber(sz.value)) || 2);
    if (!I.length) return;
    const oh = Math.floor(I.length / k), ow = Math.floor(I[0].length / k);
    if (!oh || !ow) return put(pic, errorBox(L("Pencere görüntüden büyük.", "The window is larger than the image.")));
    pos = Math.max(0, Math.min(pos, oh * ow - 1));
    const r = Math.floor(pos / ow), c = pos % ow;
    const block = (i, j) => I.slice(i * k, i * k + k).flatMap((row) => row.slice(j * k, j * k + k));
    const val = (i, j) => (kind.get() === "max" ? Math.max(...block(i, j)) : ml.sum(block(i, j)) / (k * k));
    const O = Array.from({ length: oh }, (_, i) => Array.from({ length: ow }, (_, j) => (i * ow + j <= pos ? val(i, j) : null)));
    const cs = 36;
    let sv = gridSvg(I, 4, 6, cs, (i, j) => (Math.floor(i / k) === r && Math.floor(j / k) === c ? "fig-hl" : (Math.floor(i / k) + Math.floor(j / k)) % 2 ? "fig-box" : null));
    const ox = 4 + I[0].length * cs + 50;
    sv += `<text x="${ox - 25}" y="${6 + (I.length * cs) / 2}" text-anchor="middle" class="lab">→</text>` + gridSvg(O, ox, 6 + ((I.length - oh) * cs) / 2, cs, (i, j) => (i === r && j === c ? "fig-hl" : "fig-box3"), (v) => f(v, 2));
    put(pic, svgBox(ox + ow * cs + 6, I.length * cs + 12, sv, 420));
    const b = block(r, c);
    put(info, steps([
      { what: L(`Görüntü ${k}×${k} bloklara bölünür; çıktı ${oh}×${ow}. Şimdiki blok (sarı): {${b.join(", ")}}.`, `The image is split into ${k}×${k} blocks; the output is ${oh}×${ow}. Current block (yellow): {${b.join(", ")}}.`), formula: kind.get() === "max" ? L("en büyük değer", "largest value") : L("ortalama", "average"), calc: kind.get() === "max" ? `max(${b.join(", ")})` : `(${b.join(" + ")})/${k * k}`, result: f(val(r, c), 3),
        note: L("Havuzlamanın öğrenilen parametresi yoktur. Blok içindeki bir değer bir hücre kaysa da çıktı çoğu zaman aynı kalır: küçük kaymalara dayanıklılık buradan gelir.", "Pooling has no learned parameters. If a value moves by one cell inside its block, the output usually stays the same: this is where robustness to small shifts comes from.") },
    ]));
    next.disabled = pos === oh * ow - 1;
  };
  body.addEventListener("input", () => { pos = 0; draw(); }); body.addEventListener("change", () => { pos = 0; draw(); });
  queueMicrotask(draw);
  return el;
};

/** Draw a CNN as a row of feature-map blocks: height ∝ spatial size, depth ∝ channels; vectors as thin bars. */
function cnnDiagram(shapes) {
  // shapes: [{label, kind, C, H, W, flat, params}] starting with the input
  const maxHW = Math.max(...shapes.filter((s) => !s.flat).map((s) => s.H), 1), maxC = Math.max(...shapes.filter((s) => !s.flat).map((s) => s.C), 1);
  const totalP = shapes.reduce((a, s) => a + (s.params || 0), 0);
  let x = 10, sv = "";
  const base = 190;
  shapes.forEach((s, i) => {
    if (s.flat) {
      const hh = Math.max(14, Math.min(150, 14 + 22 * Math.log10(s.flat)));
      sv += `<rect x="${x}" y="${base - hh}" width="12" height="${hh}" class="fig-box3"/>`;
      sv += `<text x="${x + 6}" y="${base + 16}" text-anchor="middle" class="fig-sub">${s.flat}</text>`;
      s.cx = x + 6; x += 12;
    } else {
      const hh = 20 + 130 * Math.sqrt(s.H / maxHW), d = 6 + 34 * Math.sqrt(s.C / maxC), w = 8 + 26 * Math.sqrt(s.W / maxHW) * 0.4;
      const y = base - hh;
      // front face, top face, side face (pseudo 3D)
      sv += `<polygon points="${x},${y} ${x + d},${y - d * 0.5} ${x + d + w},${y - d * 0.5} ${x + w},${y}" class="fig-box"/>`;
      sv += `<polygon points="${x + w},${y} ${x + w + d},${y - d * 0.5} ${x + w + d},${base - d * 0.5} ${x + w},${base}" class="fig-box2"/>`;
      sv += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" class="${i === 0 ? "fig-box3" : "fig-box2"}"/>`;
      sv += `<text x="${x + (w + d) / 2}" y="${base + 16}" text-anchor="middle" class="fig-sub">${s.H}×${s.W}×${s.C}</text>`;
      s.cx = x + (w + d) / 2; x += w + d;
    }
    if (i < shapes.length - 1) {
      const n = shapes[i + 1];
      sv += `<line x1="${x + 6}" y1="${base - 40}" x2="${x + 50}" y2="${base - 40}" class="fig-arrow" marker-end="url(#ahc)"/>`;
      sv += `<text x="${x + 28}" y="${base - 48}" text-anchor="middle" class="fig-sub">${n.kind}</text>`;
      if (n.params) sv += `<text x="${x + 28}" y="${base - 24}" text-anchor="middle" class="fig-sub">${n.params.toLocaleString("en-US")} p.</text><text x="${x + 28}" y="${base - 12}" text-anchor="middle" class="fig-sub">%${Math.round((100 * n.params) / totalP)}</text>`;
      x += 58;
    }
  });
  sv += `<text x="10" y="${base + 36}" class="fig-sub">${L("blok yüksekliği: uzamsal boyut (H×W) · blok derinliği: kanal sayısı", "block height: spatial size (H×W) · block depth: number of channels")}</text><text x="10" y="${base + 52}" class="fig-sub">${L("okun altındaki sayı: o katmanın parametresi (p.) ve toplamdaki payı", "numbers under the arrow: that layer's parameters (p.) and its share of the total")}</text>`;
  const W = Math.max(x + 14, 560), e = document.createElementNS(SVGNS, "svg");
  e.setAttribute("viewBox", `0 0 ${W} ${base + 60}`); e.setAttribute("class", "plot fig-svg"); e.setAttribute("role", "img"); e.setAttribute("aria-label", L("CNN mimarisi", "CNN architecture"));
  // on a phone the row of blocks keeps a readable width and the box scrolls sideways
  e.style.minWidth = `${Math.round(W * 0.78)}px`; e.style.maxWidth = "none";
  e.innerHTML = `<defs><marker id="ahc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fig-head"/></marker></defs>` + sv;
  return h("div", { class: "scroll-x" }, e);
}

W.cnnstack = () => {
  const { el, body } = frame(L("Katman katman: boyutlar ve parametreler, çizimiyle", "Layer by layer: shapes and parameters, with a drawing"));
  const inp = h("input", { type: "text", value: "32 32 3", style: { width: "7rem" } });
  const src = area("conv 16 3 1 1\npool 2\nconv 32 3 1 1\npool 2\nflatten\nfc 10", 6);
  const set = (i, s) => { inp.value = i; src.value = s; run(); };
  const add = (line) => { src.value = src.value.replace(/\s*$/, "") + "\n" + line; run(); };
  const presets = h("span", { class: "btn-group" },
    button(L("SmallCNN (derste)", "SmallCNN (from the lecture)"), () => set("32 32 3", "conv 16 3 1 1\npool 2\nconv 32 3 1 1\npool 2\nflatten\nfc 10")),
    button(L("LeNet benzeri (Problem 6)", "LeNet-like (Problem 6)"), () => set("28 28 1", "conv 8 5 0 1\npool 2\nconv 16 5 0 1\npool 2\nflatten\nfc 10")),
    button(L("VGG tarzı blok", "VGG-style block"), () => set("64 64 3", "conv 32 3 1 1\nconv 32 3 1 1\npool 2\nconv 64 3 1 1\nconv 64 3 1 1\npool 2\nflatten\nfc 100\nfc 10")),
    button(L("havuzlamasız (MLP gibi)", "no pooling (like an MLP)"), () => set("32 32 3", "flatten\nfc 256\nfc 10")));
  const adders = h("span", { class: "btn-group" }, button("+ conv 3×3", () => add("conv 32 3 1 1")), button(L("+ adım 2 conv", "+ stride-2 conv"), () => add("conv 64 3 1 2")), button("+ pool 2", () => add("pool 2")), button("+ flatten", () => add("flatten")), button("+ fc 10", () => add("fc 10")), button(L("son satırı sil", "delete last line"), () => { src.value = src.value.trim().split("\n").slice(0, -1).join("\n"); run(); }));
  const out = outBox();
  body.append(h("div", { class: "controls" }, h("label", {}, L("girdi: yükseklik genişlik kanal ", "input: height width channels "), inp)), h("div", { class: "controls" }, presets), h("div", { class: "controls" }, adders),
    h("p", { class: "field-hint" }, L("Her satır bir katman: conv F k p s (filtre sayısı, filtre boyu, dolgu, adım) · pool k · flatten · fc çıktı. Satırları istediğiniz gibi yazın, silin, sıralayın.", "Each line is a layer: conv F k p s (number of filters, filter size, padding, stride) · pool k · flatten · fc outputs. Write, delete and reorder lines as you like.")), src, out);
  const run = live(body, () => {
    let [H, Wd, C] = parseNums(inp.value);
    if (!(C > 0 && H > 0 && Wd > 0)) return put(out, errorBox(L("Girdiyi yükseklik genişlik kanal sırasıyla yazın (ör. 32 32 3).", "Write the input as height width channels (e.g. 32 32 3).")));
    let flat = null; const rows = [], shapes = [{ kind: L("girdi", "input"), C, H, W: Wd }]; let total = 0, err = null;
    for (const line of src.value.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const [t, ...a] = line.toLowerCase().split(/\s+/); const n = a.map(Number); const inS = flat ? String(flat) : `${H}×${Wd}×${C}`;
      if (t === "conv") {
        if (flat) { err = L(`“${line}”: düzleştirmeden sonra evrişim yapılamaz.`, `“${line}”: no convolution after flattening.`); break; }
        const [F, k, p = 0, s = 1] = n; const oh = Math.floor((H + 2 * p - k) / s) + 1, ow = Math.floor((Wd + 2 * p - k) / s) + 1, pr = (k * k * C + 1) * F;
        if (!(F > 0 && k > 0) || oh < 1 || ow < 1) { err = L(`“${line}”: filtre girdiden büyük ya da sayılar eksik.`, `“${line}”: the filter is larger than the input, or numbers are missing.`); break; }
        rows.push([line, inS, `${oh}×${ow}×${F}`, `(${k}·${k}·${C} + 1)·${F}`, pr]); C = F; H = oh; Wd = ow; total += pr; shapes.push({ kind: `conv ${k}×${k}${s > 1 ? ", s=" + s : ""}`, C, H, W: Wd, params: pr });
      } else if (t === "pool") {
        const [k = 2] = n; if (flat || H < k) { err = L(`“${line}”: havuzlanacak görüntü kalmadı.`, `“${line}”: there is no image left to pool.`); break; }
        H = Math.floor(H / k); Wd = Math.floor(Wd / k); rows.push([line, inS, `${H}×${Wd}×${C}`, L("yok", "none"), 0]); shapes.push({ kind: `pool ${k}`, C, H, W: Wd, params: 0 });
      } else if (t === "flatten") {
        flat = C * H * Wd; rows.push([line, inS, String(flat), L("yok", "none"), 0]); shapes.push({ kind: "flatten", flat, params: 0 });
      } else if (t === "fc") {
        const [o] = n; if (!(o > 0)) { err = L(`“${line}”: çıktı sayısı eksik.`, `“${line}”: the number of outputs is missing.`); break; }
        const i = flat ?? C * H * Wd; const pr = i * o + o; rows.push([line, String(i), String(o), `${i}·${o} + ${o}`, pr]); flat = o; total += pr; shapes.push({ kind: `fc ${o}`, flat: o, params: pr });
      } else { err = L(`Anlaşılmayan satır: “${line}”.`, `Line not understood: “${line}”.`); break; }
    }
    if (err) return put(out, errorBox(err));
    if (!rows.length) return put(out, h("p", { class: "small muted" }, L("Bir katman ekleyin.", "Add a layer.")));
    const big = rows.reduce((a, r) => (r[4] > a[4] ? r : a), rows[0]);
    put(out, cnnDiagram(shapes),
      table([L("Katman", "Layer"), L("Girdi (Y×G×K)", "Input (H×W×C)"), L("Çıktı (Y×G×K)", "Output (H×W×C)"), L("Parametre formülü", "Parameter formula"), L("Parametre", "Parameters"), L("Pay", "Share")], rows.map((r) => ({ cls: r === big && total ? "hl" : "", row: [r[0], r[1], r[2], r[3], { v: r[4].toLocaleString("en-US"), cls: "num" }, { html: `<span class="bar" style="width:${total ? Math.round((80 * r[4]) / total) : 0}px"></span> ${total ? Math.round((100 * r[4]) / total) : 0}%` }] })),
        { cls: "compact", foot: [L("Toplam", "Total"), "", "", "", { v: total.toLocaleString("en-US"), cls: "num" }, ""] }),
      h("p", { class: "small" }, L(`En çok parametre “${big[0]}” katmanında. Çizimde bloklar derinleştikçe (kanal arttıkça) kısalıyor (uzamsal boyut küçülüyor): CNN'lerin ortak kalıbı. Evrişimin parametresi yalnız filtreye bağlıdır; tam bağlı katmanınki girdisinin tamamına bağlı olduğu için genellikle en büyüğüdür. “havuzlamasız” ön ayarını deneyip farkı görün.`, `Most parameters are in the “${big[0]}” layer. In the drawing the blocks get shorter (smaller spatial size) as they get deeper (more channels): the usual CNN pattern. A convolution's parameters depend only on the filter; a fully connected layer's depend on its whole input, so it is usually the largest. Try the “no pooling” preset to see the difference.`)));
  });
  return el;
};

/** Clickable grid editor: values cycle through `cycle` on click. */
function clickGrid(M, cycle, onchange, cs = 34) {
  const wrap = h("div", { class: "click-grid", style: `--cols:${M[0].length}` });
  const paint = () => wrap.replaceChildren(...M.flatMap((r, i) => r.map((v, j) => h("button", { type: "button", class: `cg-cell ${v > 0 ? "cg-pos" : v < 0 ? "cg-neg" : "cg-zero"}`, style: `width:${cs}px;height:${cs}px`, "aria-label": L(`satır ${i + 1} sütun ${j + 1}: ${v}`, `row ${i + 1} column ${j + 1}: ${v}`),
    onclick: () => { M[i][j] = cycle[(cycle.indexOf(v) + 1) % cycle.length]; paint(); onchange(); } }, v > 0 ? `+${v}` : String(v).replace("-", "−")))));
  paint();
  return { el: wrap, repaint: paint };
}
const heatCls = (v, mx) => (v > 0 ? `fill:var(--pos);fill-opacity:${(0.15 + 0.85 * v / mx).toFixed(2)}` : v < 0 ? `fill:var(--neg);fill-opacity:${(0.15 + 0.85 * -v / mx).toFixed(2)}` : "fill:var(--surface-2)");

const TPL_EN = { "dikey çizgi": "vertical line", "yatay çizgi": "horizontal line", "“\\” köşegen": "“\\” diagonal", "“/” köşegen": "“/” diagonal", "dikey kenar 3×3": "vertical edge 3×3", "yatay kenar 3×3": "horizontal edge 3×3", "dikey çizgi 3×1": "vertical line 3×1" };
W.template = () => {
  const { el, body } = frame(L("Neden evrişim? Kendi görüntünü ve filtreni çiz, haritayı izle", "Why convolution? Draw your own image and filter, watch the map"));
  const LET = {
    "X": [[1, -1, -1, 1], [-1, 1, 1, -1], [-1, 1, 1, -1], [1, -1, -1, 1]].map((r) => r.slice()),
    "O": [[-1, 1, 1, -1], [1, -1, -1, 1], [1, -1, -1, 1], [-1, 1, 1, -1]],
    "\\": [[1, -1, -1, -1], [-1, 1, -1, -1], [-1, -1, 1, -1], [-1, -1, -1, 1]],
    "/": [[-1, -1, -1, 1], [-1, -1, 1, -1], [-1, 1, -1, -1], [1, -1, -1, -1]],
    "dikey çizgi": [[-1, 1, -1, -1], [-1, 1, -1, -1], [-1, 1, -1, -1], [-1, 1, -1, -1]],
    "yatay çizgi": [[-1, -1, -1, -1], [1, 1, 1, 1], [-1, -1, -1, -1], [-1, -1, -1, -1]],
  };
  const FIL = { "“\\” köşegen": [[1, -1], [-1, 1]], "“/” köşegen": [[-1, 1], [1, -1]], "dikey kenar 3×3": [[1, 0, -1], [1, 0, -1], [1, 0, -1]], "yatay kenar 3×3": [[1, 1, 1], [0, 0, 0], [-1, -1, -1]], "dikey çizgi 3×1": [[1], [1], [1]] };
  let N = 6, I = Array.from({ length: N }, () => Array(N).fill(-1)), K = FIL["“\\” köşegen"].map((r) => r.slice());
  const put4 = (P) => { I = Array.from({ length: N }, () => Array(N).fill(-1)); P.forEach((r, i) => r.forEach((v, j) => { if (i + 1 < N && j + 1 < N) I[i + 1][j + 1] = v; })); };
  put4(LET["X"]);
  const imgBox = h("div"), kerBox = h("div"), pic = h("div"), info = h("div");
  const shift = (di, dj) => { I = I.map((r, i) => r.map((_, j) => (I[i - di] && I[i - di][j - dj] !== undefined ? I[i - di][j - dj] : -1))); draw(true); };
  const letters = h("span", { class: "btn-group" }, Object.keys(LET).map((k) => button(L(k, TPL_EN[k] || k), () => { put4(LET[k]); draw(true); })), button(L("temizle", "clear"), () => { I = I.map((r) => r.map(() => -1)); draw(true); }));
  const filters = h("span", { class: "btn-group" }, Object.keys(FIL).map((k) => button(L(k, TPL_EN[k] || k), () => { K = FIL[k].map((r) => r.slice()); draw(true); })));
  const kh = h("input", { type: "text", value: "2 2", style: { width: "4rem" } });
  body.append(h("p", { class: "small" }, L("Görüntünün piksellerine tıklayın (+1 koyu, −1 açık) ya da bir ön ayar seçin. Filtrenin hücrelerine tıklayınca +1, 0, −1 arasında döner; boyutunu da değiştirebilirsiniz. Harita, filtrenin her konumdaki iç çarpımıdır: koyu mavi “desen burada güçlü”, koyu kırmızı “tersi burada”.", "Click the image pixels (+1 dark, −1 light) or pick a preset. Clicking a filter cell cycles it through +1, 0, −1; you can also change its size. The map is the filter's dot product at each position: dark blue means “the pattern is strong here”, dark red means “its opposite is here”.")),
    h("div", { class: "controls" }, h("span", { class: "field-hint" }, L("görüntü ön ayarları: ", "image presets: ")), letters),
    h("div", { class: "controls" }, h("span", { class: "field-hint" }, L("filtre ön ayarları: ", "filter presets: ")), filters, h("label", {}, L("filtre boyu (satır sütun) ", "filter size (rows columns) "), kh)),
    h("div", { class: "controls" }, h("span", { class: "field-hint" }, L("görüntüyü kaydır: ", "shift the image: ")), button(L("sola", "left"), () => shift(0, -1)), button(L("sağa", "right"), () => shift(0, 1)), button(L("yukarı", "up"), () => shift(-1, 0)), button(L("aşağı", "down"), () => shift(1, 0))),
    h("div", { class: "tmpl-row" }, h("div", {}, h("p", { class: "field-hint" }, L(`görüntü (${N}×${N})`, `image (${N}×${N})`)), imgBox), h("div", {}, h("p", { class: "field-hint" }, L("filtre", "filter")), kerBox), h("div", {}, h("p", { class: "field-hint" }, L("öznitelik haritası", "feature map")), pic)), info);
  kh.addEventListener("change", () => { const [a, b] = parseNums(kh.value); const r = Math.max(1, Math.min(4, a || 2)), c = Math.max(1, Math.min(4, b || a || 2)); K = Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => (K[i] && K[i][j] !== undefined ? K[i][j] : 0))); draw(true); });
  let gI, gK;
  const draw = (rebuild) => {
    if (rebuild || !gI) { gI = clickGrid(I, [-1, 1], () => draw()); gK = clickGrid(K, [1, 0, -1], () => draw()); imgBox.replaceChildren(gI.el); kerBox.replaceChildren(gK.el); kh.value = `${K.length} ${K[0].length}`; }
    const oh = N - K.length + 1, ow = N - K[0].length + 1;
    const M = Array.from({ length: oh }, (_, i) => Array.from({ length: ow }, (_, j) => ml.sum(K.flatMap((r, a) => r.map((w, b) => w * I[i + a][j + b])))));
    const best = K.flat().reduce((s, w) => s + Math.abs(w), 0) || 1, cs = 30;
    let sv = "";
    M.forEach((r, i) => r.forEach((v, j) => { sv += `<rect x="${j * cs}" y="${i * cs}" width="${cs}" height="${cs}" style="${heatCls(v, best)}" class="hm"/><text x="${j * cs + cs / 2}" y="${i * cs + cs / 2 + 5}" text-anchor="middle" class="lab">${f(v)}</text>`; }));
    put(pic, svgBox(ow * cs, oh * cs, sv, ow * cs * 1.15));
    const hits = []; M.forEach((r, i) => r.forEach((v, j) => v === best && hits.push(`(${i + 1}, ${j + 1})`)));
    put(info, steps([
      { what: L(`Harita ${oh}×${ow}: filtre ${K.length}×${K[0].length} olduğu için ${N} − ${K.length} + 1 = ${oh} satır ve ${N} − ${K[0].length} + 1 = ${ow} sütun konumu var. Her hücre, filtre ile altındaki pencerenin iç çarpımıdır.`, `The map is ${oh}×${ow}: the filter is ${K.length}×${K[0].length}, so there are ${N} − ${K.length} + 1 = ${oh} row and ${N} − ${K[0].length} + 1 = ${ow} column positions. Each cell is the dot product of the filter with the window under it.`), formula: "(I ∗ K)[i, j] = Σₐ Σ_b I[i + a, j + b]·K[a, b]" },
      { what: hits.length ? L(`Filtre deseni ${hits.join(", ")} konumlarında tam eşleşiyor (en büyük değer ${best}: filtredeki her +1 bir +1 piksele, her −1 bir −1 piksele denk geldi).`, `The filter pattern matches exactly at ${hits.join(", ")} (largest value ${best}: every +1 in the filter met a +1 pixel and every −1 met a −1 pixel).`) : L(`Hiçbir konumda tam eşleşme yok; en büyük değer ${f(Math.max(...M.flat()))} (tam eşleşme ${best} olurdu).`, `No position matches exactly; the largest value is ${f(Math.max(...M.flat()))} (an exact match would give ${best}).`),
        note: L(`Bu filtrenin ${K.flat().filter((w) => w).length} ağırlığı görüntünün bütün konumlarında aynen kullanıldı. Aynı işi tam bağlı bir katmanla yapmak her çıktı hücresi için ${N * N} ağırlık, yani ${oh * ow * N * N} ağırlık isterdi. Görüntüyü kaydırın: harita da aynı yöne kayar, filtre değişmez.`, `The ${K.flat().filter((w) => w).length} weights of this filter were reused at every position of the image. Doing the same with a fully connected layer would need ${N * N} weights per output cell, ${oh * ow * N * N} in total. Shift the image: the map shifts the same way and the filter stays the same.`) },
    ]));
  };
  queueMicrotask(() => draw(true));
  return el;
};

// ======================================================================= pictures for the midterm-week calculators
function svgWrap(w, hh, inner, maxW, label = L("Şekil", "Figure")) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  e.setAttribute("viewBox", `0 0 ${w} ${hh}`); e.setAttribute("class", "plot fig-svg"); e.setAttribute("role", "img"); e.setAttribute("aria-label", label);
  if (maxW) e.style.maxWidth = maxW + "px";
  e.innerHTML = `<defs><marker id="ahv" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fig-head"/></marker></defs>` + inner;
  return e;
}
const esc_ = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Decision tree drawn as boxes: internal nodes ask a question, leaves give the class; counts under every node. */
function treeSvg(tree) {
  const leaves = (n) => (n.leaf ? 1 : n.children.reduce((s, c) => s + leaves(c.child), 0));
  const depth = (n) => (n.leaf ? 0 : 1 + Math.max(...n.children.map((c) => depth(c.child))));
  const L = leaves(tree), D = depth(tree), colW = 118, rowH = 86, W = Math.max(260, L * colW), H = (D + 1) * rowH + 10;
  let s = "", slot = 0;
  const place = (n) => {
    if (n.leaf) { n._x = (slot++ + 0.5) * colW; return; }
    n.children.forEach((c) => place(c.child));
    n._x = (n.children[0].child._x + n.children.at(-1).child._x) / 2;
  };
  place(tree);
  const draw = (n, d) => {
    const y = 10 + d * rowH, bw = 104, bh = 40;
    if (!n.leaf) n.children.forEach((c) => {
      const ch = c.child, y2 = 10 + (d + 1) * rowH;
      s += `<line x1="${n._x}" y1="${y + bh}" x2="${ch._x}" y2="${y2}" class="fig-arrow"/>`;
      s += `<text x="${(n._x + ch._x) / 2}" y="${(y + bh + y2) / 2 + 4}" text-anchor="middle" class="fig-sub tree-edge">${esc_(c.value)}</text>`;
      draw(ch, d + 1);
    });
    s += `<rect x="${n._x - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="${n.leaf ? 18 : 6}" class="${n.leaf ? "fig-box3" : "fig-box2"}"/>`;
    s += `<text x="${n._x}" y="${y + 17}" text-anchor="middle" class="lab">${esc_(n.leaf ? n.label : n.feature + "?")}</text>`;
    s += `<text x="${n._x}" y="${y + 32}" text-anchor="middle" class="fig-sub">[${n.counts.join(" / ")}]</text>`;
  };
  draw(tree, 0);
  return h("div", { class: "scroll-x" }, svgWrap(W, H, s, Math.max(420, W), L("Karar ağacı", "Decision tree")));
}

/** Points on a number line with candidate thresholds; the best one highlighted. */
function thresholdSvg(sorted, rows, best) {
  const xs = sorted.map(([v]) => v), lo = Math.min(...xs), hi = Math.max(...xs), pad = (hi - lo || 1) * 0.08;
  const W = 520, X = (v) => 30 + ((v - lo + pad) / (hi - lo + 2 * pad)) * (W - 60);
  const cls = ml.uniq(sorted.map(([, c]) => c));
  let s = `<line x1="20" y1="60" x2="${W - 20}" y2="60" class="fig-grid"/>`;
  for (const q of rows) s += `<line x1="${X(q.t)}" y1="30" x2="${X(q.t)}" y2="86" class="${q === best ? "line accent" : "line dash"}"/><text x="${X(q.t)}" y="${q === best ? 24 : 100}" text-anchor="middle" class="fig-sub">${f(q.t)}${q === best ? L(" (en iyi)", " (best)") : ""}</text>`;
  sorted.forEach(([v, c], i) => { const dup = sorted.slice(0, i).filter(([u]) => u === v).length; s += `<circle cx="${X(v)}" cy="${60 - dup * 14}" r="7" class="kc${cls.indexOf(c) % 4}"/><text x="${X(v)}" y="${78 + 0}" text-anchor="middle" class="fig-sub">${f(v)}</text>`; });
  s += cls.map((c, i) => `<circle cx="${30 + i * 70}" cy="116" r="6" class="kc${i % 4}"/><text x="${40 + i * 70}" y="120" class="fig-sub">${esc_(c)}</text>`).join("");
  return svgWrap(W, 126, s, 560, L("Eşik adayları", "Threshold candidates"));
}

/** Raw values and their min-max and z-score positions on three aligned number lines. */
function scalingSvg(x, mm, z, tests = []) {
  const W = 520, rows = [[L("ham x", "raw x"), x, Math.min(...x, ...tests), Math.max(...x, ...tests)], ["min-max", mm, Math.min(0, ...mm), Math.max(1, ...mm)], ["z-score", z, Math.min(-2, ...z), Math.max(2, ...z)]];
  let s = "";
  rows.forEach(([name, vals, lo, hi], r) => {
    const y = 30 + r * 52, X = (v) => 90 + ((v - lo) / (hi - lo || 1)) * (W - 120);
    s += `<text x="4" y="${y + 4}" class="fig-sub">${name}</text><line x1="90" y1="${y}" x2="${W - 30}" y2="${y}" class="fig-grid"/>`;
    const ticks = name === "min-max" ? [0, 0.5, 1] : name === "z-score" ? [-2, -1, 0, 1, 2] : [lo, (lo + hi) / 2, hi];
    s += ticks.map((t) => `<line x1="${X(t)}" y1="${y - 4}" x2="${X(t)}" y2="${y + 4}" class="fig-grid"/><text x="${X(t)}" y="${y + 18}" text-anchor="middle" class="fig-sub">${f(t, 2)}</text>`).join("");
    vals.forEach((v, i) => { const dup = vals.slice(0, i).filter((u) => Math.abs(u - v) < 1e-9).length; s += `<circle cx="${X(v)}" cy="${y - dup * 9}" r="5" class="kc0" opacity="0.85"/>`; });
  });
  return svgWrap(W, 170, s, 560, L("Ölçekleme", "Scaling"));
}

/** Softmax probabilities as bars, the correct class marked. */
function softmaxBars(Z, p, k) {
  const W = 420, bw = Math.min(60, (W - 40) / Z.length - 10);
  let s = `<line x1="20" y1="140" x2="${W - 10}" y2="140" class="fig-grid"/>`;
  p.forEach((v, i) => { const x = 30 + i * (bw + 10), hh = 120 * v; s += `<rect x="${x}" y="${140 - hh}" width="${bw}" height="${hh}" class="${i === k ? "kc2" : "kc0"}"/><text x="${x + bw / 2}" y="${134 - hh}" text-anchor="middle" class="fig-sub">${f(v, 2)}</text><text x="${x + bw / 2}" y="156" text-anchor="middle" class="fig-sub">${i + 1}${i === k ? L(" (doğru)", " (correct)") : ""}</text>`; });
  return svgWrap(W, 164, s, 440, L("Softmax olasılıkları", "Softmax probabilities"));
}

/** Step-unit network from inputs through AND units to an OR output, every weight and bias written. */
function mlpSvg(net, n) {
  const units = net.units, single = units.length === 1, H = Math.max(n, units.length) * 46 + 40, W = 470;
  const yIn = (i) => 30 + (i + 0.5) * ((H - 40) / n), yH = (k) => 30 + (k + 0.5) * ((H - 40) / units.length);
  let s = `<text x="40" y="16" text-anchor="middle" class="fig-sub">${L("girdi", "input")}</text><text x="230" y="16" text-anchor="middle" class="fig-sub">${single ? L("çıktı (VE)", "output (AND)") : L("gizli: VE nöronları", "hidden: AND units")}</text>${single ? "" : `<text x="410" y="16" text-anchor="middle" class="fig-sub">${L("çıktı: VEYA", "output: OR")}</text>`}`;
  units.forEach((u, k) => u.w.forEach((w, i) => { if (!w) return; const y1 = yIn(i), y2 = yH(k); s += `<line x1="58" y1="${y1}" x2="204" y2="${y2}" class="${w > 0 ? "line accent" : "line dash"}"/>`; }));
  if (!single) units.forEach((_, k) => { s += `<line x1="256" y1="${yH(k)}" x2="384" y2="${H / 2 + 10}" class="line accent"/>`; });
  for (let i = 0; i < n; i++) s += `<circle cx="40" cy="${yIn(i)}" r="18" class="fig-box2"/><text x="40" y="${yIn(i) + 5}" text-anchor="middle" class="lab">x${"₁₂₃₄₅₆₇₈₉"[i] || i + 1}</text>`;
  units.forEach((u, k) => { s += `<circle cx="230" cy="${yH(k)}" r="24" class="fig-box"/><text x="230" y="${yH(k) + 5}" text-anchor="middle" class="lab">h${"₁₂₃₄₅₆₇₈₉"[k] || k + 1}</text><text x="260" y="${yH(k) - 18}" class="fig-sub">b = ${f(u.bias)}</text>`; });
  if (!single) s += `<circle cx="410" cy="${H / 2 + 10}" r="24" class="fig-box3"/><text x="410" y="${H / 2 + 15}" text-anchor="middle" class="lab">y</text><text x="410" y="${H / 2 + 50}" text-anchor="middle" class="fig-sub">b = −0.5</text>`;
  s += `<text x="4" y="${H + 2}" class="fig-sub">${L("düz çizgi: ağırlık +1 · kesikli çizgi: −1 · çizgi yok: 0", "solid line: weight +1 · dashed line: −1 · no line: 0")}</text><text x="4" y="${H + 18}" class="fig-sub">${L("her nöron step(w·x + b) hesaplar", "every unit computes step(w·x + b)")}</text>`;
  return svgWrap(W, H + 24, s, 520, L("MLP şeması", "MLP diagram"));
}

W.knn = I.knn;
W.hardsvm = I.hardsvm;
W.svmsteps = I.svmsteps;
W.perceptron = I.perceptron;
W.lineplay = I.lineplay;
W.sigplay = I.sigplay;
W.entplay = I.entplay;
W.gdplay = I.gdplay;
W.threshplay = I.threshplay;
W.adaboost = I.adaboost;
W.qbank = qbank;

// Section C rehearsal: a definition from the glossary with the term masked, answered by its number in a longer term list.
W.termquiz = (ds) => {
  const weeks = (ds.weeks || "1,2,3,4,5,6,7,8,9,11").split(",").map(Number);
  // on English pages the English name and definition are used; the Turkish matcher is turned off
  const pool = TERMS.map((t) => (LANG === "en" ? { ...t, term: t.termEn || t.term, def: t.defEn || t.def, match: "(?!)" } : t)).filter((t) => weeks.includes(t.week) && t.def.length > 50);
  const { el, body } = frame(L("C bölümü provası: tarifinden terimi bul", "Section C rehearsal: find the term from its description"), L("Alıştırma", "Practice"));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const mask = (t) => {
    let d = t.def;
    const pats = [t.term, t.en, ...t.term.split(/\s*[,(]\s*|\)/)].filter((x) => x && x.trim().length > 2).map((x) => esc(x.trim())).sort((a, b) => b.length - a.length);
    d = d.replace(new RegExp(t.match, "giu"), "___");
    for (const p of pats) d = d.replace(new RegExp(p, "giu"), "___");
    // Turkish adds suffixes ("kategori" → "kategorik"), so a word that starts with a term word's stem is masked too
    for (const w of t.term.split(/[^\p{L}]+/u).filter((x) => x.length >= 4)) {
      const stem = esc(w.slice(0, Math.max(4, Math.min(5, w.length - 2))));
      d = d.replace(new RegExp(`${stem.length >= 5 ? "\\p{L}*" : "(?<!\\p{L})"}${stem}\\p{L}*`, "giu"), "___");
    }
    return d.replace(/___(?:\s*___)+/g, "___");
  };
  let score = store.get("termquiz-score", { ok: 0, all: 0 });
  const round = () => {
    const list = shuffle(pool.slice()).slice(0, 12).sort((a, b) => a.term.localeCompare(b.term, LANG === "en" ? "en" : "tr"));
    const asked = shuffle(list.slice()).slice(0, 3);
    const inputs = asked.map(() => h("input", { type: "text", size: 12, autocomplete: "off", "aria-label": L("terimin numarası ya da adı", "the term's number or name") }));
    const marks = asked.map(() => h("span", { class: "small" }));
    const check = () => {
      asked.forEach((t, i) => {
        const v = inputs[i].value.trim().toLocaleLowerCase("tr");
        const n = list.indexOf(t) + 1;
        const ok = v === String(n) || v === t.term.toLocaleLowerCase("tr") || v === (t.en || "").toLocaleLowerCase("tr");
        marks[i].replaceChildren(ok ? h("span", { class: "good" }, L(" Doğru", " Correct")) : h("span", {}, h("span", { class: "bad" }, L(" Yanlış: ", " Wrong: ")), `${n} ${t.term}`));
        if (!inputs[i].disabled) { score.all++; if (ok) score.ok++; }
        inputs[i].disabled = true;
      });
      store.set("termquiz-score", score); tally.textContent = L(`Bu tarayıcıda ${score.all} sorudan ${score.ok} doğru.`, `In this browser: ${score.ok} correct out of ${score.all}.`);
    };
    const tally = h("p", { class: "small muted" }, score.all ? L(`Bu tarayıcıda ${score.all} sorudan ${score.ok} doğru.`, `In this browser: ${score.ok} correct out of ${score.all}.`) : L("Her turda üç tarif ve on iki terim gelir; cevabı numarayla ya da terimin adıyla yazabilirsiniz.", "Each round gives three descriptions and twelve terms; answer with the number or the term's name."));
    body.replaceChildren(
      h("ol", { class: "term-list" }, list.map((t) => h("li", {}, t.term))),
      h("ol", { class: "walk" }, asked.map((t, i) => h("li", {}, h("span", {}, mask(t)), h("div", { class: "controls", style: { margin: "0.35rem 0 0.2rem" } }, h("label", {}, L("Cevap ", "Answer "), inputs[i]), marks[i])))),
      h("div", { class: "btn-row" }, button(L("Denetle", "Check"), check, "primary"), button(L("Yeni tur", "New round"), round)), tally);
  };
  round();
  return el;
};

// A checklist whose ticks are remembered in this browser; the items are the <li> written inside the placeholder.
// Ticks are stored by the item's text, so adding or reordering items never moves them to another item.
W.checklist = (ds, src) => {
  const key = "check-" + (ds.key || "x");
  const items = [...src.querySelectorAll("li")].map((li) => ({ html: li.innerHTML, id: li.textContent.trim() }));
  const done = new Set(store.get(key, []).filter((id) => items.some((it) => it.id === id)));
  const prog = h("span", { class: "small muted" });
  const paint = () => { prog.textContent = L(`${done.size} / ${items.length} tamam`, `${done.size} / ${items.length} done`); };
  const list = h("ul", { class: "checklist" }, items.map(({ html, id }) => {
    const box = h("input", { type: "checkbox" }); box.checked = done.has(id);
    box.addEventListener("change", () => { if (box.checked) done.add(id); else done.delete(id); store.set(key, [...done]); paint(); });
    const span = h("span", {}); span.innerHTML = html;
    // a click on a glossary term inside the item opens its definition and must not tick the box (links already do not)
    const label = h("label", {}, box, span);
    label.addEventListener("click", (e) => { if (e.target.closest(".term")) e.preventDefault(); });
    return h("li", {}, label);
  }));
  paint();
  return h("div", { class: "checklist-box" }, h("div", { class: "checklist-head" }, h("b", {}, ds.title || L("Kontrol listesi", "Checklist")), prog), list);
};

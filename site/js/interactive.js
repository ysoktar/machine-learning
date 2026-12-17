// Teaching widgets built on the interactive point editor: drag, add and remove points; step through algorithms with
// a narration of what happens and why; explore formulas with sliders. Registered into widgets.js (W.*).
import { h, table, frame, area, parseRows, parseNums, readNumber, errorBox, checkbox, L as tl } from "./lib/ui.js";
import * as ml from "./lib/ml.js";
import { lines } from "./lib/plot.js";
// "0.5x₁ + x₂ − 2" (no "1x₂", no "+ −2")
const lin = (w, b) => { const t = w.map((c, i) => [c, `x${"₁₂₃₄"[i]}`]).filter(([c]) => Math.abs(c) > 1e-12).map(([c, x], k) => `${c < 0 ? (k ? " − " : "−") : k ? " + " : ""}${Math.abs(Math.abs(c) - 1) < 1e-12 ? "" : ml.fmt(Math.abs(c))}${x}`).join(""); return `${t || "0"}${b < 0 ? " − " : " + "}${ml.fmt(Math.abs(b))}`; };
import { pointEditor, pointsToText } from "./lib/editor.js";

const f = ml.fmt;
const vec = (v, d = 3) => `(${v.map((x) => f(x, d)).join(", ")})`;
const sgn = (y) => (y > 0 ? "+1" : "−1");
const put = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false && k !== ""));
const lab = (y) => (y > 0 ? h("span", { class: "pos" }, "+") : h("span", { class: "neg" }, "−"));

function parsePts(text, dims = 2) {
  const rows = parseRows(text);
  return rows.map((r, i) => {
    const x = r.slice(0, dims).map(Number);
    if (x.some((v) => !Number.isFinite(v))) throw new Error(tl(`${i + 1}. satır: sayı bekleniyordu`, `row ${i + 1}: a number was expected`));
    const l = (r[dims] ?? "").toLowerCase();
    const y = ["+", "+1", "1", "evet", "e", "yes", "pos"].includes(l) ? 1 : ["-", "−", "-1", "−1", "0", "hayır", "h", "no", "neg"].includes(l) ? -1 : NaN;
    if (Number.isNaN(y)) throw new Error(tl(`${i + 1}. satır: etiket + ya da − olmalı`, `row ${i + 1}: the label must be + or −`));
    return { x, y, name: r[dims + 1] || String.fromCharCode(65 + i) };
  });
}
function box(pts, pad, extra = []) {
  const xs = [...pts.map((p) => p.x[0]), ...extra.map((e) => e[0])], ys = [...pts.map((p) => p.x[1]), ...extra.map((e) => e[1])];
  const a = Math.min(...xs, 0), b = Math.max(...xs, 1), c = Math.min(...ys, 0), d = Math.max(...ys, 1);
  const sx = (b - a) * pad, sy = (d - c) * pad;
  return { xlim: [a - sx, b + sx], ylim: [c - sy, d + sy] };
}
/** segmented control: [["+", "+ ekle"], …] */
function seg(options, value, onchange) {
  let cur = value;
  const btns = options.map(([v, t]) => {
    const b = h("button", { type: "button", "aria-pressed": String(v === cur) }, t);
    b.addEventListener("click", () => { cur = v; for (const x of btns) x.setAttribute("aria-pressed", String(x === b)); onchange?.(v); });
    return b;
  });
  return { el: h("span", { class: "seg-ctl", role: "group" }, btns), get: () => cur };
}
function slider(label, min, max, step, value, oninput, fmtv = (v) => f(v, 2)) {
  const r = h("input", { type: "range", min, max, step, value });
  const o = h("output", {}, fmtv(Number(value)));
  r.addEventListener("input", () => { o.textContent = fmtv(Number(r.value)); oninput?.(); });
  return { el: h("label", { class: "slider-row" }, h("span", {}, label), r, o), get: () => Number(r.value), set: (v) => { r.value = v; o.textContent = fmtv(Number(v)); } };
}
/** textarea in a <details>, kept in sync with the canvas */
function dataBox(text, onEdit) {
  const t = area(text, 6);
  t.addEventListener("input", () => onEdit(t.value));
  return { el: h("details", { class: "data-box" }, h("summary", { class: "small" }, tl("Veriyi metin olarak gör / düzenle", "View / edit the data as text")), t), set: (v) => { if (document.activeElement !== t) t.value = v; } };
}

// ======================================================================= kNN
export function knn(ds) {
  const { el, body } = frame(tl("kNN: sorguyu sürükle, k'yı değiştir, kararın nasıl oluştuğunu izle", "kNN: drag the query, change k, and watch how the decision forms"));
  let start;
  try { start = parsePts(ds.pts || "1 2 + A\n2 1 + B\n2 3 + C\n3 2 + D\n4 4 - E\n6 4 - F\n7 1 - G\n7 6 - H"); } catch (e) { return errorBox(e.message); }
  const q0 = [Number(ds.qx ?? 4), Number(ds.qy ?? 3)];
  const mode = seg([["q", tl("◆ sorguyu taşı", "◆ move the query")], ["+", tl("● + ekle", "● add +")], ["-", tl("■ − ekle", "■ add −")]], "q");
  const k = slider(tl("k (komşu)", "k (neighbours)"), 1, 9, 1, Number(ds.k ?? 3), () => render(), (v) => String(v));
  const metric = seg([["euclid2", tl("Öklid", "Euclidean")], ["manhattan", "Manhattan"]], "euclid2", () => render());
  const shade = checkbox(tl(" arka planı boya: her noktada kNN ne derdi?", " shade the background: what would kNN say at every point?"), false, () => render());
  const out = h("div", { class: "out" });
  const B = box(start, 0.15, [q0]);
  const ed = pointEditor({ ...B, points: start, query: q0, getMode: mode.get, onChange: () => { data.set(pointsToText(ed.points)); render(); },
    hint: tl("◆ sorguyu sürükle · boş yere tıkla (seçili mod) · noktayı sürükle: taşı · noktaya tıkla: sil", "◆ drag the query · click an empty spot (selected mode) · drag a point: move it · click a point: delete it"),
    layers: (api, e) => {
      if (!e.points.length) return "";
      const r = ml.knnRank(e.points, e.query, metric.get());
      const K = Math.min(k.get(), r.length);
      // optional background: the decision kNN would make if the query stood at each point (decision regions)
      let s = shade.get() ? api.cells((a, b) => { const v = ml.knnVote(ml.knnRank(e.points, [a, b], metric.get()), K); return v.tie ? 0 : v.label; }, 40) : "";
      s += r.slice(0, K).map((p) => api.seg(e.query, p.x, "nb")).join("");
      // the k-th neighbour's distance as a "ball": a circle for Euclid, a diamond for Manhattan
      s += metric.get() === "euclid2" ? api.circle(e.query, Math.sqrt(r[K - 1].d)) : api.diamond(e.query, r[K - 1].d);
      return s;
    },
    decorate: (e) => {
      if (!e.points.length) return {};
      const r = ml.knnRank(e.points, e.query, metric.get());
      const K = Math.min(k.get(), r.length), d = {};
      r.forEach((p, i) => { d[p.name] = i < K ? { ring: "sv", note: `#${i + 1}` } : { dim: true }; });
      return d;
    } });
  const data = dataBox(pointsToText(start), (v) => { try { ed.set(parsePts(v)); render(); } catch { /* keep typing */ } });
  function render() {
    ed.redraw();
    const pts = ed.points, q = ed.query;
    if (!pts.length) { put(out, h("p", {}, tl("Grafiğe birkaç nokta ekleyin.", "Add a few points to the chart."))); return; }
    const M = metric.get();
    const r = ml.knnRank(pts, q, M);
    const K = Math.min(k.get(), r.length);
    const v = ml.knnVote(r, K);
    const nPos = r.slice(0, K).filter((p) => p.y > 0).length, nNeg = K - nPos;
    const calc = (p) => (M === "euclid2" ? `(${f(p.x[0])}−${f(q[0])})² + (${f(p.x[1])}−${f(q[1])})² = ${f(p.d)}` : `|${f(p.x[0])}−${f(q[0])}| + |${f(p.x[1])}−${f(q[1])}| = ${f(p.d)}`);
    const decision = v.tie ? tl("beraberlik (k'yı tek seçin ya da kural koyun)", "a tie (choose an odd k or set a rule)") : v.label > 0 ? "+" : "−";
    const byK = [1, 2, 3, 4, 5, 6, 7].filter((kk) => kk <= r.length).map((kk) => { const vv = ml.knnVote(r, kk); return [kk, vv.tie ? tl("berabere", "tie") : vv.label > 0 ? "+" : "−"]; });
    put(out,
      h("div", { class: "narrate" }, h("b", {}, `k = ${K}: `), tl(`q = (${f(q[0])}, ${f(q[1])}) noktasına en yakın ${K} komşu `, `The ${K} nearest neighbours of q = (${f(q[0])}, ${f(q[1])}) are `),
        r.slice(0, K).map((p) => `${p.name}(${p.y > 0 ? "+" : "−"})`).join(", "), tl(`. Bu komşuların ${nPos} tanesi artı, ${nNeg} tanesi eksi olduğu için çoğunluk oyuyla karar `, `. Since ${nPos} of these neighbours are positive and ${nNeg} are negative, the majority vote gives `), h("b", {}, decision), tl(" olur.", "."),
        v.boundaryTie ? h("span", { class: "bad" }, tl(` Dikkat: ${K}. ve ${K + 1}. komşu aynı uzaklıkta; hangisinin sayılacağı bir kurala bağlı.`, ` Note: neighbours ${K} and ${K + 1} are at the same distance; which one counts depends on a rule.`)) : null),
      h("div", { class: "vote-bar", "aria-hidden": "true" }, nPos ? h("div", { class: "vp", style: { flex: nPos } }, `+ ${nPos}`) : null, nNeg ? h("div", { class: "vn", style: { flex: nNeg } }, `− ${nNeg}`) : null),
      table(tl(["sıra", "nokta", M === "euclid2" ? "d² hesabı (karekök gerekmez)" : "L1 hesabı", "sınıf"], ["rank", "point", M === "euclid2" ? "d² computation (no square root needed)" : "L1 computation", "class"]), r.map((p, i) => ({ row: [i + 1, p.name, calc(p), lab(p.y)], cls: i < K ? "hl" : "" })), { cls: "compact" }),
      shade.get() ? h("p", { class: "small" }, tl("Arka plan: sorgu noktası o konumda olsaydı kNN'nin vereceği karar (mavi +, kırmızı −, boş beraberlik). k büyüdükçe bölgelerin sınırı yumuşar; k = 1'de her noktanın etrafında küçük adacıklar oluşur.", "Background: the decision kNN would give if the query were at that position (blue +, red −, blank a tie). As k grows, the boundary between the regions becomes smoother; with k = 1 small islands form around every point.")) : null,
      h("p", { class: "small" }, M === "euclid2" ? tl("Öklid uzaklığı d = √((x₁ − q₁)² + (x₂ − q₂)²): düz çizgi uzaklığıdır; eşit uzaklıktaki noktalar bir daire oluşturur.", "The Euclidean distance d = √((x₁ − q₁)² + (x₂ − q₂)²) is the straight-line distance; the points at equal distance form a circle.") : tl("Manhattan uzaklığı d = |x₁ − q₁| + |x₂ − q₂|: şehir bloklarında yürür gibi yalnız yatay ve dikey adımların toplamıdır; eşit uzaklıktaki noktalar bir eşkenar dörtgen oluşturur.", "The Manhattan distance d = |x₁ − q₁| + |x₂ − q₂| is the sum of horizontal and vertical steps only, like walking along city blocks; the points at equal distance form a diamond.")),
      h("p", { class: "small" }, tl("Aynı sorgu için k'ya göre karar: ", "The decision for the same query, by k: "), byK.map(([kk, d]) => `k=${kk}: ${d}`).join(" · "), tl(". k büyüdükçe karar daha uzak komşulara bağlanır.", ". As k grows, the decision depends on more distant neighbours.")));
  }
  body.append(h("div", { class: "controls" }, mode.el, metric.el, shade.label), k.el, h("div", { class: "two-col" }, ed.el, out), data.el);
  render();
  return el;
}

// ======================================================================= hard-margin SVM
export function hardsvm(ds) {
  const { el, body } = frame(tl("SVM: noktaları sürükle, en geniş sokağın nasıl değiştiğini izle", "SVM: drag the points and watch how the widest street changes"));
  let start;
  try { start = parsePts(ds.pts || "2 2 + A\n3 1 + B\n0 0 - C\n1 0 - D"); } catch (e) { return errorBox(e.message); }
  const mode = seg([["+", tl("● + ekle", "● add +")], ["-", tl("■ − ekle", "■ add −")]], "+");
  const out = h("div", { class: "out" });
  const B = box(start, 0.35);
  let sol = null;
  const ed = pointEditor({ ...B, points: start, getMode: mode.get, onChange: () => { data.set(pointsToText(ed.points)); render(); },
    layers: (api) => sol ? api.halves(sol.w, sol.b) + api.line(sol.w, sol.b - 1, "line dash") + api.line(sol.w, sol.b + 1, "line dash") + api.line(sol.w, sol.b) : "",
    decorate: () => { const d = {}; if (sol) for (const p of sol.sv) d[p.name] = { ring: "sv", note: "DV" }; return d; } });
  const data = dataBox(pointsToText(start), (v) => { try { ed.set(parsePts(v)); render(); } catch { /* keep typing */ } });
  function render() {
    const pts = ed.points;
    sol = pts.some((p) => p.y > 0) && pts.some((p) => p.y < 0) ? ml.hardMarginSVM(pts) : null;
    ed.redraw();
    if (!pts.some((p) => p.y > 0) || !pts.some((p) => p.y < 0)) { put(out, h("p", {}, tl("İki sınıftan da en az bir nokta ekleyin.", "Add at least one point from each of the two classes."))); return; }
    if (!sol) { put(out, h("div", { class: "narrate" }, h("b", { class: "bad" }, tl("Tek bir doğruyla ayrılamıyor. ", "The classes cannot be separated by a single line. ")), tl("Sert marjlı SVM'nin çözümü yok; ya yumuşak marj (birkaç ihlale izin ver) ya da çekirdek gerekir. Bir noktayı sürükleyip sınıfları ayırın.", "The hard-margin SVM has no solution; it needs either a soft margin (allowing a few violations) or a kernel. Drag a point to separate the classes."))); return; }
    const al = ml.svmAlphas(sol.w, sol.sv);
    put(out,
      h("div", { class: "narrate" }, tl("Sokağın kenarına değen ", "The "), h("b", {}, tl(`${sol.sv.length} nokta`, `${sol.sv.length} points`)), tl(` (${sol.sv.map((p) => p.name).join(", ")}) destek vektörü. Sınırın yerini yalnız onlar belirler: diğer noktaları sürükleyin, sokağa girmedikçe hiçbir şey değişmez. Bir destek vektörünü sürükleyince sokak hemen değişir.`, ` touching the edge of the street (${sol.sv.map((p) => p.name).join(", ")}) are the support vectors. Only they determine where the boundary is: drag the other points, and nothing changes unless they enter the street. When you drag a support vector, the street changes at once.`)),
      h("p", {}, tl("Kanonik denklemler (destek vektörlerinde w·x + b = ±1):", "Canonical equations (w·x + b = ±1 at the support vectors):")),
      h("ul", { class: "steps" }, sol.sv.map((p) => h("li", {}, `${p.name}: ${f(p.x[0])}·w₁ + ${f(p.x[1])}·w₂ + b = ${sgn(p.y)}`))),
      h("p", {}, tl("Çözüm: w = ", "Solution: w = "), h("b", {}, vec(sol.w)), ", b = ", h("b", {}, f(sol.b)), tl(` · ‖w‖ = ${f(sol.norm)} · marj 1/‖w‖ = `, ` · ‖w‖ = ${f(sol.norm)} · margin 1/‖w‖ = `), h("b", {}, f(sol.margin))),
      al && al.every((a) => a > -1e-9) ? h("p", { class: "small" }, tl("İkil katsayılar: ", "Dual coefficients: "), sol.sv.map((p, i) => `α_${p.name} = ${f(al[i])}`).join(", "), tl(" (diğer noktalarda α = 0).", " (α = 0 at the other points).")) : null,
      table(tl(["nokta", "y", "f(x) = w·x + b", "y·f(x)", "durum"], ["point", "y", "f(x) = w·x + b", "y·f(x)", "status"]), pts.map((p) => { const fx = ml.dot(sol.w, p.x) + sol.b; const sv = sol.sv.includes(p); return { row: [p.name, sgn(p.y), f(fx), f(p.y * fx), sv ? tl("destek vektörü (= 1)", "support vector (= 1)") : tl("sokağın dışında (> 1)", "outside the street (> 1)")], cls: sv ? "hl" : "" }; }), { cls: "compact" }));
  }
  body.append(h("div", { class: "controls" }, mode.el), h("div", { class: "two-col" }, ed.el, out), data.el);
  render();
  return el;
}

// ======================================================================= hard-margin SVM by hand, one step at a time
// Only the points are given: find the closest opposite pair, solve with it, check every point, add the point that
// breaks the condition, solve again. Each step draws what it computes.
const SVM_PRESETS = [
  [tl("Tek çift yeter", "One pair is enough"), "0 0 - A\n1 1 - B\n3 3 + C\n5 2 + D"],
  [tl("Bir nokta eklenir", "One point is added"), "0 0 - A\n1 0 - B\n2 2 + C\n3 1 + D"],
  [tl("Paralel kenarlar", "Parallel edges"), "0 0 - A\n1 0 - B\n0 1 - C\n2 2 + D\n3 1 + E\n3 3 + F"],
];
function svmSolveSet(S) {
  const pos = S.filter((p) => p.y > 0), neg = S.filter((p) => p.y < 0);
  if (pos.length === 1 && neg.length === 1) {
    const [a, c] = [pos[0], neg[0]];
    const d = [a.x[0] - c.x[0], a.x[1] - c.x[1]], dd = ml.dot(d, d);
    if (!dd) return null;
    const k = 2 / dd, w = d.map((v) => k * v);
    return { kind: "pair", a, c, d, dd, k, w, b: 1 - ml.dot(w, a.x) };
  }
  const A = pos.length >= 2 ? pos : neg, c = (A === pos ? neg : pos)[0];
  if (!c || A.length < 2) return null;
  const [a, a2] = A;
  const e = [a2.x[0] - a.x[0], a2.x[1] - a.x[1]];
  const n = [-e[1], e[0]];
  // w = k·n; the two equations k·(n·a) + b = y_a and k·(n·c) + b = y_c
  const na = ml.dot(n, a.x), nc = ml.dot(n, c.x);
  if (Math.abs(na - nc) < 1e-12) return null;
  const k = (a.y - c.y) / (na - nc), w = n.map((v) => k * v);
  return { kind: "triple", a, a2, c, e, n, na, nc, k, w, b: a.y - k * na };
}
function svmPlan(pts) {
  const pos = pts.filter((p) => p.y > 0), neg = pts.filter((p) => p.y < 0);
  const pairs = [];
  for (const a of pos) for (const c of neg) pairs.push({ a, c, d2: (a.x[0] - c.x[0]) ** 2 + (a.x[1] - c.x[1]) ** 2 });
  pairs.sort((u, v) => u.d2 - v.d2);
  const steps = [{ kind: "points" }, { kind: "dist", pairs }];
  const S = [pairs[0].a, pairs[0].c];
  for (let round = 0; round < 5; round++) {
    const sol = svmSolveSet(S);
    if (!sol) { steps.push({ kind: "fail" }); break; }
    steps.push({ kind: "solve", S: [...S], sol, round });
    const rows = pts.map((p) => { const fx = ml.dot(sol.w, p.x) + sol.b; return { p, fx, yf: p.y * fx }; });
    const viol = rows.filter((r) => r.yf < 1 - 1e-9).sort((u, v) => u.yf - v.yf);
    steps.push({ kind: "check", S: [...S], sol, rows, viol, add: viol[0] ? viol[0].p : null, round });
    if (!viol.length) break;
    S.push(viol[0].p);
  }
  return steps;
}
export function svmsteps(ds) {
  const { el, body } = frame(tl("SVM'yi yalnız noktalardan elle çözmek: adım adım", "Solving an SVM by hand from the points alone: step by step"));
  let start;
  try { start = parsePts(ds.pts || SVM_PRESETS[1][1]); } catch (e) { return errorBox(e.message); }
  const mode = seg([["+", tl("● + ekle", "● add +")], ["-", tl("■ − ekle", "■ add −")]], "+");
  const narr = h("div", { class: "narrate", "aria-live": "polite" });
  const out = h("div", { class: "out" });
  const count = h("span", { class: "count" });
  let steps = [], t = 0, ed = null;
  const cur = () => steps[t] || { kind: "points" };
  const street = (api, sol) => api.halves(sol.w, sol.b) + api.line(sol.w, sol.b - 1, "line dash") + api.line(sol.w, sol.b + 1, "line dash") + api.line(sol.w, sol.b);
  const make = (pts) => pointEditor({ ...box(pts, 0.35), points: pts, getMode: mode.get, onChange: () => { data.set(pointsToText(ed.points)); t = Math.min(t, 1); recompute(); },
    layers: (api) => {
      const s = cur();
      if (s.kind === "dist") return api.seg(s.pairs[0].a.x, s.pairs[0].c.x, "line accent");
      if (s.kind === "solve" || s.kind === "check") return street(api, s.sol);
      return "";
    },
    decorate: () => {
      const s = cur(), d = {};
      if (s.kind === "dist") { d[s.pairs[0].a.name] = { ring: "cur" }; d[s.pairs[0].c.name] = { ring: "cur" }; }
      if (s.S) for (const p of s.S) d[p.name] = { ring: "sv", note: tl("DV", "SV") };
      if (s.kind === "check") for (const r of s.viol) d[r.p.name] = { ...d[r.p.name], cross: true };
      return d;
    } });
  const holder = h("div");
  const data = dataBox(pointsToText(start), (v) => { try { ed.set(parsePts(v)); t = Math.min(t, 1); recompute(); } catch { /* keep typing */ } });
  const P = (p) => `${p.name}(${f(p.x[0])}, ${f(p.x[1])})`;
  function recompute() {
    const pts = ed.points;
    if (!pts.some((p) => p.y > 0) || !pts.some((p) => p.y < 0)) { steps = [{ kind: "points" }]; t = 0; show(); return; }
    steps = svmPlan(pts);
    t = Math.min(t, steps.length - 1);
    show();
  }
  function show() {
    const s = cur(), pts = ed.points;
    count.textContent = tl(`adım ${t + 1} / ${steps.length}`, `step ${t + 1} / ${steps.length}`);
    ed.redraw();
    if (s.kind === "points") {
      put(narr, h("b", {}, tl("1. Noktalar. ", "1. The points. ")), tl("Daireler +1, kareler −1 sınıfıdır. Elimizde yalnızca noktalar var; hangilerinin destek vektörü olduğunu hesapla bulacağız. Noktaları sürükleyebilir, boş yere tıklayarak yenisini ekleyebilirsiniz.", "Circles are class +1 and squares are class −1. We have only the points; we will find out by computation which of them are the support vectors. You can drag the points or click an empty spot to add one."));
      put(out, !pts.some((p) => p.y > 0) || !pts.some((p) => p.y < 0) ? h("p", {}, tl("İki sınıftan da en az bir nokta ekleyin.", "Add at least one point from each of the two classes.")) : h("p", { class: "small" }, tl("“İleri” ile ilk hesaba geçin.", "Press “Next” for the first computation.")));
      return;
    }
    if (s.kind === "dist") {
      const best = s.pairs[0];
      put(narr, h("b", {}, tl("2. En yakın zıt çift. ", "2. The closest opposite pair. ")), tl("Sokağın genişliğini yalnızca iki sınıfın birbirine en yakın noktaları sınırlar; geride kalan noktalar sokağa değmez. Bu yüzden farklı sınıftan her çiftin uzaklığının karesini hesaplıyoruz (karekök gerekmez). En küçüğü ", "Only the points of the two classes that are closest to each other limit the width of the street; the points further back never touch it. So we compute the squared distance of every pair from different classes (no square root is needed). The smallest is "), h("b", {}, `${P(best.c)} – ${P(best.a)}`), tl(`: uzaklık² = ${f(best.d2)}. Bu iki nokta ilk destek vektörü adaylarıdır.`, `: distance² = ${f(best.d2)}. These two points are the first support vector candidates.`));
      put(out, table(tl(["− noktası", "+ noktası", "uzaklık²"], ["− point", "+ point", "distance²"]), s.pairs.map((q) => ({ row: [P(q.c), P(q.a), `${f((q.a.x[0] - q.c.x[0]) ** 2)} + ${f((q.a.x[1] - q.c.x[1]) ** 2)} = ${f(q.d2)}`], cls: Math.abs(q.d2 - best.d2) < 1e-9 ? "hl" : "" })), { cls: "compact" }),
        s.pairs.filter((q) => Math.abs(q.d2 - best.d2) < 1e-9).length > 1 ? h("p", { class: "small" }, tl("Birden çok çift aynı en küçük değeri veriyor. İlkiyle başlamak yeter; öbür noktalar gerekirse 4. adımdaki kontrolde kendiliğinden eklenir.", "Several pairs give the same smallest value. Starting with the first is enough; the other points are added by themselves in the check of step 4 if they are needed.")) : null);
      return;
    }
    if (s.kind === "fail") { put(narr, h("b", { class: "bad" }, tl("Çözülemedi. ", "No solution. ")), tl("Bu noktalar tek bir doğruyla ayrılamıyor ya da destek vektörleri aynı doğru üzerinde. Bir noktayı sürükleyin.", "These points cannot be separated by a single line, or the support vectors lie on one line. Drag a point.")); put(out); return; }
    const sol = s.sol, no = 3 + 2 * s.round;
    if (s.kind === "solve" && sol.kind === "pair") {
      put(narr, h("b", {}, tl(`${no}. Yalnız ${sol.c.name} ve ${sol.a.name} ile çözmek. `, `${no}. Solving with ${sol.c.name} and ${sol.a.name} alone. `)), tl("Tek bir zıt çift varken sınır, iki noktayı birleştiren parçayı tam ortasından dik keser. w sınıra dik olduğu için iki noktanın farkıyla aynı yöndedir; bilinmeyen yalnızca bir çarpan (a) ve b kalır. Destek vektörlerinde skor tam ±1 olmalıdır.", "With a single opposite pair, the boundary cuts the segment joining the two points at right angles through its midpoint. Since w is perpendicular to the boundary, it points the same way as the difference of the two points; the only unknowns left are a factor (a) and b. At the support vectors the score must be exactly ±1."));
      put(out, h("ol", { class: "steps" },
        h("li", {}, tl("Fark: ", "Difference: "), `${sol.a.name} − ${sol.c.name} = ${vec(sol.d)}`, tl(", yani w = a·", ", so w = a·"), vec(sol.d)),
        h("li", {}, `${sol.a.name}: a·(${f(sol.d[0])}·${f(sol.a.x[0])} + ${f(sol.d[1])}·${f(sol.a.x[1])}) + b = +1  →  ${f(ml.dot(sol.d, sol.a.x))}a + b = +1`),
        h("li", {}, `${sol.c.name}: a·(${f(sol.d[0])}·${f(sol.c.x[0])} + ${f(sol.d[1])}·${f(sol.c.x[1])}) + b = −1  →  ${f(ml.dot(sol.d, sol.c.x))}a + b = −1`),
        h("li", {}, tl("Çıkarınca: ", "Subtracting: "), `${f(sol.dd)}a = 2  →  a = ${f(sol.k)}, b = ${f(sol.b)}`),
        h("li", {}, h("b", {}, `w = ${vec(sol.w)}, b = ${f(sol.b)}`), tl(`. Sınır: ${lin(sol.w, sol.b)} = 0.`, `. Boundary: ${lin(sol.w, sol.b)} = 0.`))));
      return;
    }
    if (s.kind === "solve") {
      const same = sol.a.y > 0 ? "+1" : "−1";
      put(narr, h("b", {}, tl(`${no}. ${sol.a.name}, ${sol.a2.name} ve ${sol.c.name} ile yeniden çözmek. `, `${no}. Solving again with ${sol.a.name}, ${sol.a2.name} and ${sol.c.name}. `)), tl(`${sol.a.name} ile ${sol.a2.name} aynı sınıftaki destek vektörleridir, ikisinde de skor ${same} olmalıdır. İki denklem çıkarılınca w·(${sol.a2.name} − ${sol.a.name}) = 0 kalır: w, bu iki noktayı birleştiren doğruya diktir. Sınır da bu doğruya paralel olur. Yön böylece bulunur; geriye yine bir çarpan ve b kalır.`, `${sol.a.name} and ${sol.a2.name} are support vectors of the same class, so the score must be ${same} at both. Subtracting the two equations leaves w·(${sol.a2.name} − ${sol.a.name}) = 0: w is perpendicular to the line joining these two points, and the boundary is parallel to that line. This gives the direction; again only a factor and b remain.`));
      put(out, h("ol", { class: "steps" },
        h("li", {}, `${sol.a2.name} − ${sol.a.name} = ${vec(sol.e)}`, tl("; buna dik yön ", "; the direction perpendicular to it is "), vec(sol.n), tl(", yani w = a·", ", so w = a·"), vec(sol.n)),
        h("li", {}, `${sol.a.name}: ${f(sol.na)}a + b = ${sgn(sol.a.y)}`),
        h("li", {}, `${sol.c.name}: ${f(sol.nc)}a + b = ${sgn(sol.c.y)}`),
        h("li", {}, tl("Çıkarınca: ", "Subtracting: "), `${f(sol.na - sol.nc)}a = ${f(sol.a.y - sol.c.y)}  →  a = ${f(sol.k)}, b = ${f(sol.b)}`),
        h("li", {}, h("b", {}, `w = ${vec(sol.w)}, b = ${f(sol.b)}`), tl(`. Sınır: ${lin(sol.w, sol.b)} = 0.`, `. Boundary: ${lin(sol.w, sol.b)} = 0.`))));
      return;
    }
    // check
    const nw = Math.hypot(...sol.w);
    const tbl = table(tl(["nokta", "y", "f = w·x + b", "y·f", "durum"], ["point", "y", "f = w·x + b", "y·f", "status"]), s.rows.map((r) => ({ row: [P(r.p), sgn(r.p.y), f(r.fx), f(r.yf), r.yf < 1 - 1e-9 ? tl("bozuyor (< 1)", "breaks it (< 1)") : Math.abs(r.yf - 1) < 1e-9 ? tl("kenarda (= 1)", "on the edge (= 1)") : tl("dışarıda (> 1)", "outside (> 1)")], cls: r.yf < 1 - 1e-9 ? "hl" : "" })), { cls: "compact" });
    if (s.viol.length) {
      put(narr, h("b", {}, tl(`${no + 1}. Kontrol: koşul bozuluyor. `, `${no + 1}. Check: the condition breaks. `)), tl("Her nokta için y·f ≥ 1 olmalıdır. Çarpı işaretli noktalar sokağın içine ya da yanlış tarafa düşüyor, yani bu sokak geçersiz. Koşulu en çok bozan ", "Every point must have y·f ≥ 1. The points marked with a cross fall inside the street or on the wrong side, so this street is not valid. The point that breaks the condition most, "), h("b", {}, P(s.add)), tl(", gözden kaçan bir destek vektörüdür. Onu da ekleyip yeniden çözüyoruz.", ", is a support vector that was missed. We add it and solve again."));
      put(out, tbl);
      return;
    }
    const sv = s.rows.filter((r) => Math.abs(r.yf - 1) < 1e-9).map((r) => r.p.name);
    const ref = ml.hardMarginSVM(pts);
    const same = ref && Math.abs(ref.norm - nw) < 1e-6;
    put(narr, h("b", { class: "good" }, tl(`${no + 1}. Kontrol: bütün noktalar y·f ≥ 1. `, `${no + 1}. Check: every point has y·f ≥ 1. `)), tl("Koşulu bozan nokta yok, çözüm bu. ", "No point breaks the condition, so this is the solution. "), h("b", {}, `w = ${vec(sol.w)}, b = ${f(sol.b)}`), tl(`. Sınır ${lin(sol.w, sol.b)} = 0. Destek vektörleri (skoru tam ±1 olanlar): ${sv.join(", ")}. ‖w‖ = ${f(nw)}; sınırdan en yakın noktaya uzaklık 1/‖w‖ = ${f(1 / nw)}, sokağın toplam genişliği 2/‖w‖ = ${f(2 / nw)}.`, `. Boundary ${lin(sol.w, sol.b)} = 0. Support vectors (score exactly ±1): ${sv.join(", ")}. ‖w‖ = ${f(nw)}; the distance from the boundary to the nearest point is 1/‖w‖ = ${f(1 / nw)}, and the full width of the street is 2/‖w‖ = ${f(2 / nw)}.`),
      same ? null : h("span", {}, " ", h("b", { class: "bad" }, tl("Not: ", "Note: ")), tl(`bu veride daha geniş bir sokak var (w = ${ref ? vec(ref.w) : "?"}). Bu, elle yöntemin nadir bir istisnasıdır; sınav sorularında karşınıza çıkmaz.`, `these data have a wider street (w = ${ref ? vec(ref.w) : "?"}). This is a rare exception to the method by hand; it does not come up in exam questions.`)));
    put(out, tbl);
  }
  const go = (d) => { t = Math.max(0, Math.min(steps.length - 1, t + d)); show(); };
  const presets = h("div", { class: "controls" }, h("span", { class: "small muted" }, tl("Örnek veri: ", "Example data: ")),
    SVM_PRESETS.map(([name, txt]) => h("button", { type: "button", class: "btn small", onclick: () => { const p = parsePts(txt); ed.set(p); data.set(txt); t = 0; recompute(); } }, name)), mode.el);
  const bar = h("div", { class: "stepbar" },
    h("button", { type: "button", class: "btn small", onclick: () => { t = 0; show(); } }, tl("Baştan", "Restart")),
    h("button", { type: "button", class: "btn small", onclick: () => go(-1) }, tl("Geri", "Back")),
    h("button", { type: "button", class: "btn small primary", onclick: () => go(1) }, tl("İleri", "Next")),
    h("button", { type: "button", class: "btn small", onclick: () => { t = steps.length - 1; show(); } }, tl("Sona git", "Go to the end")), count);
  ed = make(start);
  holder.append(ed.el);
  body.append(presets, bar, narr, h("div", { class: "two-col" }, holder, out), data.el);
  recompute();
  return el;
}

// ======================================================================= perceptron stepper
export function perceptron(ds) {
  const { el, body } = frame(tl("Perceptron adım adım: her örnekte ne oluyor, doğru neden dönüyor?", "The perceptron step by step: what happens at every example, and why does the line turn?"));
  const text0 = ds.pts || "2 3 +\n1 1 -\n3 2 +\n0 2 -\n3 4 +\n2 0 -\n1 3 +";
  const rows = parseRows(text0);
  const li = rows.length ? rows[0].findIndex((tk) => ["+", "-", "−", "+1", "-1"].includes(tk)) : -1;
  const dims = li > 0 ? li : 2;
  let start;
  try { start = parsePts(text0, dims).map((p, i) => ({ ...p, name: String(i + 1) })); } catch (e) { return errorBox(e.message); }
  const wIn = h("input", { type: "text", value: ds.w || "-0.5 0.5", style: { width: "6.5rem" } });
  const bIn = h("input", { type: "number", step: "any", value: ds.b ?? -0.7, style: { width: "4.5rem" } });
  const eIn = h("input", { type: "number", step: "any", value: ds.eta ?? 0.4, style: { width: "4.5rem" } });
  const epIn = h("input", { type: "number", step: 1, min: 1, value: ds.epochs ?? 3, style: { width: "3.8rem" } });
  const narr = h("div", { class: "narrate", "aria-live": "polite" });
  const out = h("div", { class: "out" });
  const count = h("span", { class: "count" });
  let steps = [], t = 0, timer = 0, result = null;
  const two = dims === 2;
  const B = two ? box(start, 0.25) : null;
  const ed = two ? pointEditor({ ...B, points: start, getMode: () => mode.get(), onChange: () => { data.set(pointsToText(ed.points)); t = 0; recompute(); },
    layers: (api) => {
      const cur = state();
      let s = "";
      if (cur.prev && cur.changed) s += api.line(cur.prev.w, cur.prev.b, "line ghost");
      s += api.halves(cur.w, cur.b) + api.line(cur.w, cur.b);
      return s;
    },
    decorate: (e) => {
      const cur = state(), d = {};
      for (const p of e.points) { const z = ml.dot(cur.w, p.x) + cur.b; if ((z >= 0 ? 1 : -1) !== p.y) d[p.name] = { cross: true }; }
      if (cur.step) d[cur.step.name] = { ...d[cur.step.name], ring: "cur" };
      return d;
    } }) : null;
  const mode = seg([["+", tl("● + ekle", "● add +")], ["-", tl("■ − ekle", "■ add −")]], "+");
  const data = dataBox(two ? pointsToText(start) : text0, (v) => { try { const p = parsePts(v, dims).map((q, i) => ({ ...q, name: q.name || String(i + 1) })); if (ed) ed.set(p); else start = p; recompute(); } catch { /* typing */ } });
  const pts = () => (ed ? ed.points : start);
  function recompute() {
    stop();
    const W0 = parseNums(wIn.value), b0 = readNumber(bIn.value), eta = readNumber(eIn.value);
    if (W0.length !== dims || W0.some((v) => !Number.isFinite(v))) { put(out, errorBox(tl(`w ${dims} sayı olmalı.`, `w must have ${dims} numbers.`))); return; }
    const P = pts();
    result = ml.perceptron(P, W0, b0, eta, { epochs: Math.min(30, Math.max(1, Number(epIn.value) || 1)) });
    steps = [{ w: W0, b: b0 }];
    result.passes.forEach((pass) => pass.steps.forEach((s) => steps.push({ w: s.w, b: s.b, step: { ...s, name: P[s.i].name, epoch: pass.epoch }, eta })));
    t = Math.min(t, steps.length - 1);
    show();
  }
  function state() {
    const s = steps[t] || { w: [0, 0], b: 0 };
    const prev = t > 0 ? steps[t - 1] : null;
    return { ...s, prev, changed: !!(s.step && s.step.wrong) };
  }
  function show() {
    const cur = state();
    count.textContent = tl(`adım ${t} / ${steps.length - 1}`, `step ${t} / ${steps.length - 1}`);
    if (ed) ed.redraw();
    if (!cur.step) {
      put(narr, h("b", {}, tl("Başlangıç. ", "Start. ")), `w = ${vec(cur.w)}, b = ${f(cur.b)}. ` + (Math.abs(cur.w[0]) < 1e-12 && Math.abs(cur.w[1]) < 1e-12 ? tl(`Ağırlıklar sıfır olduğu için henüz bir sınır yok: her noktada z = b = ${f(cur.b)}, bu yüzden model bütün düzleme ${cur.b >= 0 ? "+" : "−"} diyor.`, `Since the weights are zero, there is no boundary yet: at every point z = b = ${f(cur.b)}, so the model says ${cur.b >= 0 ? "+" : "−"} for the whole plane.`) : tl("Çizgi bu ağırlıkların karar sınırı; mavi bölge modelin + dediği, kırmızı bölge − dediği taraf.", "The line is the decision boundary of these weights; the blue region is the side where the model says +, and the red region is the side where it says −.")) + tl(" Çarpı işaretli noktalar şu an yanlış sınıflanıyor. “İleri” ile ilk örneğe geçin.", " The points marked with a cross are currently misclassified. Press “Next” to go to the first example."));
    } else {
      const s = cur.step, x = s.x, p = cur.prev;
      const term = (c, k) => `${c < 0 ? (k ? " − " : "−") : k ? " + " : ""}${f(Math.abs(c))}`;
      const zTxt = `${x.map((xi, j) => `${term(p.w[j], j)}·${f(xi)}`).join("")}${term(p.b, 1)} = ${f(s.z)}`;
      const head = h("b", {}, tl(`${s.epoch}. epoch, örnek ${s.name}: `, `Epoch ${s.epoch}, example ${s.name}: `));
      if (!s.wrong) put(narr, head, tl(`z = ${zTxt} olduğu için ŷ = ${sgn(s.pred)} (kural: z ≥ 0 ise +1). Gerçek etiket y = ${sgn(s.y)}, yani tahmin `, `Since z = ${zTxt}, ŷ = ${sgn(s.pred)} (rule: +1 if z ≥ 0). The true label is y = ${sgn(s.y)}, so the prediction is `), h("b", { class: "good" }, tl("doğru, hiçbir şey değişmez.", "correct, and nothing changes.")));
      else put(narr, head, tl(`z = ${zTxt} olduğu için ŷ = ${sgn(s.pred)}, ama gerçek etiket y = ${sgn(s.y)}; yani tahmin `, `Since z = ${zTxt}, ŷ = ${sgn(s.pred)}, but the true label is y = ${sgn(s.y)}; so the prediction is `), h("b", { class: "bad" }, tl("yanlış!", "wrong!")), " ",
        s.y > 0 ? tl("Pozitif örnek eksi tarafta kalmış: ağırlıklara η·x eklenir, sınır örneği + tarafa alacak yönde döner. ", "The positive example is on the negative side: η·x is added to the weights, and the boundary turns so as to bring the example to the + side. ") : tl("Negatif örnek artı tarafta kalmış: ağırlıklardan η·x çıkarılır, sınır örneği − tarafa itecek yönde döner. ", "The negative example is on the positive side: η·x is subtracted from the weights, and the boundary turns so as to push the example to the − side. "),
        `w ← ${vec(p.w)} ${s.y > 0 ? "+" : "−"} ${f(cur.eta)}·${vec(x)} = `, h("b", {}, vec(cur.w)), `; b ← ${f(p.b)} ${s.y > 0 ? "+" : "−"} ${f(cur.eta)} = `, h("b", {}, f(cur.b)), tl(". Kesikli gri çizgi eski sınır.", ". The dashed grey line is the old boundary."));
    }
    const ev = result ? result.evalRows : [];
    const wrongNow = pts().filter((q) => ((ml.dot(cur.w, q.x) + cur.b) >= 0 ? 1 : -1) !== q.y).length;
    put(out,
      h("p", { class: "small" }, tl(`Şu anki ağırlıklarla ${pts().length} örnekten ${wrongNow} tanesi yanlış. `, `With the current weights, ${wrongNow} of the ${pts().length} examples are wrong. `), result?.converged ? tl(`Algoritma ${result.passes.length}. epoch'ta hatasız bir tur yaptı ve durdu.`, `The algorithm made an error-free pass in epoch ${result.passes.length} and stopped.`) : tl(`${result?.passes.length} epoch sonunda hâlâ hata var (veri ayrılabilir değilse hiç bitmez).`, `After ${result?.passes.length} epochs there are still errors (if the data are not separable, it never ends).`)),
      h("details", {}, h("summary", { class: "small" }, tl("Bütün adımların sınav tablosu", "Exam table of all steps")),
        result ? result.passes.map((pass) => [h("h4", {}, tl(`${pass.epoch}. epoch (${pass.mistakes} güncelleme)`, `Epoch ${pass.epoch} (${pass.mistakes} updates)`)), table(tl(["#", "x", "y", "z", "ŷ", "hata?", "yeni w", "yeni b"], ["#", "x", "y", "z", "ŷ", "error?", "new w", "new b"]), pass.steps.map((s) => ({ row: [pts()[s.i].name, vec(s.x, 2), sgn(s.y), f(s.z), sgn(s.pred), s.wrong ? tl("evet", "yes") : tl("hayır", "no"), vec(s.w), f(s.b)], cls: s.wrong ? "hl" : "" })), { cls: "compact" })]) : null),
      ev.length && result.passes.length ? (() => { const c = ml.confusion(ev.map((e) => e.y), ev.map((e) => e.pred)); return h("p", { class: "small" }, tl(`Son ağırlıklarla: TP ${c.TP}, FN ${c.FN}, FP ${c.FP}, TN ${c.TN}; accuracy ${f(ml.metrics(c).accuracy)}.`, `With the final weights: TP ${c.TP}, FN ${c.FN}, FP ${c.FP}, TN ${c.TN}; accuracy ${f(ml.metrics(c).accuracy)}.`)); })() : null);
  }
  const go = (d) => { t = Math.max(0, Math.min(steps.length - 1, t + d)); show(); };
  function stop() { clearInterval(timer); timer = 0; playBtn.textContent = tl("Oynat", "Play"); }
  const playBtn = h("button", { type: "button", class: "btn small" }, tl("Oynat", "Play"));
  playBtn.addEventListener("click", () => {
    if (timer) { stop(); return; }
    if (t >= steps.length - 1) t = 0;
    playBtn.textContent = tl("■ Durdur", "■ Stop");
    timer = setInterval(() => { if (t >= steps.length - 1) stop(); else go(1); }, 1100);
  });
  const bar = h("div", { class: "stepbar" },
    h("button", { type: "button", class: "btn small", onclick: () => { stop(); t = 0; show(); } }, tl("Baştan", "Restart")),
    h("button", { type: "button", class: "btn small", onclick: () => { stop(); go(-1); } }, tl("Geri", "Back")),
    h("button", { type: "button", class: "btn small primary", onclick: () => { stop(); go(1); } }, tl("İleri", "Next")),
    playBtn,
    h("button", { type: "button", class: "btn small", onclick: () => { stop(); t = steps.length - 1; show(); } }, tl("Sona git", "Go to the end")), count);
  for (const i of [wIn, bIn, eIn, epIn]) i.addEventListener("input", () => { t = 0; recompute(); });
  body.append(h("div", { class: "controls" }, h("label", {}, "w ", wIn), h("label", {}, "b ", bIn), h("label", {}, "η ", eIn), h("label", {}, tl("en çok epoch ", "max epochs "), epIn), two ? mode.el : null),
    bar, narr, two ? h("div", { class: "two-col" }, ed.el, out) : out, data.el);
  recompute();
  return el;
}

// ======================================================================= line game: find w, b by hand
export function lineplay(ds) {
  const { el, body } = frame(tl("Doğruyu elle ayarla: w₁, w₂, b ne yapıyor?", "Set the line by hand: what do w₁, w₂ and b do?"), tl("Keşfet", "Explore"));
  let start;
  try { start = parsePts(ds.pts || "1 3 + A\n2 4 + B\n3 3.5 + C\n2 1 - D\n3 1.5 - E\n4 2 - F"); } catch (e) { return errorBox(e.message); }
  const w1 = slider("w₁", -3, 3, 0.1, ds.w1 ?? 0.5, () => render()), w2 = slider("w₂", -3, 3, 0.1, ds.w2 ?? 1, () => render()), b = slider("b", -8, 8, 0.1, ds.b ?? -2, () => render());
  const mode = seg([["+", tl("● + ekle", "● add +")], ["-", tl("■ − ekle", "■ add −")]], "+");
  const goal = h("div", { class: "goal" });
  const out = h("div", { class: "out" });
  const W = () => [w1.get(), w2.get()];
  const ed = pointEditor({ ...box(start, 0.3), points: start, getMode: mode.get, onChange: () => render(),
    layers: (api) => {
      const w = W(), B0 = b.get();
      if (Math.hypot(...w) < 1e-9) return "";
      // arrow of w from the point of the line nearest the centre of the view
      const c = [(api.x0 + api.x1) / 2, (api.y0 + api.y1) / 2];
      const t0 = -(ml.dot(w, c) + B0) / ml.dot(w, w);
      const p = [c[0] + t0 * w[0], c[1] + t0 * w[1]];
      const n = Math.hypot(...w), L = (api.x1 - api.x0) / 8;
      const q = [p[0] + (w[0] / n) * L, p[1] + (w[1] / n) * L];
      return api.halves(w, B0) + api.line(w, B0) + `<line x1="${api.X(p[0])}" y1="${api.Y(p[1])}" x2="${api.X(q[0])}" y2="${api.Y(q[1])}" class="warrow"/>` + api.text(q, " w");
    },
    decorate: (e) => { const d = {}; for (const p of e.points) { const z = ml.dot(W(), p.x) + b.get(); d[p.name] = { cross: (z >= 0 ? 1 : -1) !== p.y, note: `z=${f(z, 1)}` }; } return d; } });
  function render() {
    ed.redraw();
    const w = W(), B0 = b.get(), n = Math.hypot(...w);
    const wrong = ed.points.filter((p) => ((ml.dot(w, p.x) + B0) >= 0 ? 1 : -1) !== p.y);
    goal.className = "goal" + (wrong.length ? "" : " done");
    goal.textContent = wrong.length ? tl(`Görev: bütün noktaları doğru tarafa al. Şu an ${wrong.length} yanlış (çarpılı): ${wrong.map((p) => p.name).join(", ")}.`, `Task: bring all the points to the correct side. Right now ${wrong.length} are wrong (crossed): ${wrong.map((p) => p.name).join(", ")}.`) : tl("Bütün noktalar doğru tarafta! Şimdi aynı oranla w₁, w₂, b'yi iki katına çıkarın: sınır hiç kıpırdamaz.", "All points are on the correct side! Now double w₁, w₂ and b in the same ratio: the boundary does not move at all.");
    const eq = Math.abs(w[1]) > 1e-9 ? `x₂ = ${f(-w[0] / w[1])}·x₁ ${-B0 / w[1] < 0 ? "−" : "+"} ${f(Math.abs(B0 / w[1]))}` : Math.abs(w[0]) > 1e-9 ? `x₁ = ${f(-B0 / w[0])}` : "—";
    put(out, h("div", { class: "narrate" }, tl(`Sınır: ${lin(w, B0)} = 0  ⇔  ${eq}`, `Boundary: ${lin(w, B0)} = 0  ⇔  ${eq}`)),
      h("ul", { class: "steps small" },
        h("li", {}, h("b", {}, "b"), tl(" sınırı kendine paralel kaydırır (eğimi değişmez).", " shifts the boundary parallel to itself (the slope does not change).")),
        h("li", {}, h("b", {}, "w₁, w₂"), tl(" sınırı döndürür; ok (w) sınıra diktir ve + tarafı gösterir.", " rotate the boundary; the arrow (w) is perpendicular to the boundary and points to the + side.")),
        h("li", {}, tl("Her noktanın yanındaki z = w·x + b: işareti tarafı, |z|/‖w‖ sınıra uzaklığı verir", "The value z = w·x + b next to every point: its sign gives the side, and |z|/‖w‖ gives the distance to the boundary"), n > 0 ? ` (‖w‖ = ${f(n)}).` : ".")),
      table(tl(["nokta", "y", "z = w·x + b", "ŷ", "uzaklık"], ["point", "y", "z = w·x + b", "ŷ", "distance"]), ed.points.map((p) => { const z = ml.dot(w, p.x) + B0; const ok = (z >= 0 ? 1 : -1) === p.y; return { row: [p.name, sgn(p.y), f(z), sgn(z >= 0 ? 1 : -1), n ? f(Math.abs(z) / n) : "–"], cls: ok ? "" : "hl" }; }), { cls: "compact" }));
  }
  body.append(goal, h("div", { class: "two-col" }, h("div", {}, w1.el, w2.el, b.el, h("div", { class: "controls" }, mode.el), ed.el), out));
  render();
  return el;
}

// ======================================================================= sigmoid and log-loss explorer
export function sigplay() {
  const { el, body } = frame(tl("Sigmoid ve log-loss: skor değişince olasılık ve kayıp ne yapar?", "Sigmoid and log-loss: what do the probability and the loss do when the score changes?"), tl("Keşfet", "Explore"));
  const z = slider(tl("skor z", "score z"), -6, 6, 0.1, 1, () => render());
  const out = h("div", { class: "out" });
  function render() {
    const Z = z.get(), p = ml.sigmoid(Z);
    const zs = Array.from({ length: 121 }, (_, i) => -6 + i * 0.1);
    put(out, h("div", { class: "two-col" },
      lines({ series: [{ pts: zs.map((v) => [v, ml.sigmoid(v)]), cls: "curve1", name: "σ(z)", color: "pos" }, { pts: [[Z, 0], [Z, p]], cls: "curve3", dots: true, name: tl("şu anki z", "current z"), color: "s3" }], xlim: [-6, 6], ylim: [0, 1], xstep: 2, ystep: 0.25, xlabel: "z" }),
      h("div", {},
        h("p", {}, `p = σ(${f(Z, 1)}) = 1/(1 + exp(${f(-Z, 1)})) = `, h("b", {}, f(p))),
        h("p", {}, tl("Gerçek y = 1 ise kayıp −ln p = ", "If the true y = 1, the loss is −ln p = "), h("b", {}, f(-Math.log(p)))),
        h("p", {}, tl("Gerçek y = 0 ise kayıp −ln(1 − p) = ", "If the true y = 0, the loss is −ln(1 − p) = "), h("b", {}, f(-Math.log(1 - p)))),
        h("div", { class: "vote-bar" }, h("div", { class: "vp", style: { flex: p } }, p > 0.12 ? `P(1) ${f(p, 2)}` : ""), h("div", { class: "vn", style: { flex: 1 - p } }, 1 - p > 0.12 ? `P(0) ${f(1 - p, 2)}` : "")),
        h("p", { class: "small muted" }, tl("z'yi 5'e çekin ve y = 0 kaybına bakın: emin olup yanılmak çok pahalı. z = 0'da p = 0.5, iki kayıp da ln 2 = 0.693.", "Pull z to 5 and look at the loss for y = 0: being confident and wrong is very expensive. At z = 0, p = 0.5 and both losses are ln 2 = 0.693.")))));
  }
  body.append(z.el, out);
  render();
  return el;
}

// ======================================================================= entropy explorer
export function entplay() {
  const { el, body } = frame(tl("Entropi: bir düğüm ne kadar karışık?", "Entropy: how mixed is a node?"), tl("Keşfet", "Explore"));
  const a = slider(tl("Evet sayısı", "Number of Yes"), 0, 12, 1, 3, () => render(), (v) => String(v)), b = slider(tl("Hayır sayısı", "Number of No"), 0, 12, 1, 1, () => render(), (v) => String(v));
  const out = h("div", { class: "out" });
  function render() {
    const A = a.get(), Bn = b.get(), n = A + Bn;
    if (!n) { put(out, h("p", {}, tl("Düğüm boş.", "The node is empty."))); return; }
    const p = A / n, H = ml.entropy([A, Bn]), G = ml.gini([A, Bn]);
    const sym = (k) => (k ? `(${k}/${n})·log₂(${n}/${k})` : "0"), val = (k) => (k ? f((k / n) * -ml.log2(k / n)) : "0");
    put(out, h("div", { class: "two-col" },
      lines({ series: [{ pts: Array.from({ length: 101 }, (_, i) => [i / 100, ml.entropy([i, 100 - i])]), cls: "curve1", name: "H(p)", color: "pos" }, { pts: [[p, 0], [p, H]], cls: "curve3", dots: true, name: tl("bu düğüm", "this node"), color: "s3" }], xlim: [0, 1], ylim: [0, 1.05], xstep: 0.25, ystep: 0.25, xlabel: tl("p = Evet oranı", "p = share of Yes") }),
      h("div", {},
        h("div", { class: "vote-bar" }, A ? h("div", { class: "vp", style: { flex: A } }, tl(`Evet ${A}`, `Yes ${A}`)) : null, Bn ? h("div", { class: "vn", style: { flex: Bn } }, tl(`Hayır ${Bn}`, `No ${Bn}`)) : null),
        h("p", {}, `H = ${sym(A)} + ${sym(Bn)} = ${val(A)} + ${val(Bn)} = `, h("b", {}, f(H)), " bit", A && Bn ? "" : tl(" (0·log 0 = 0 kabul edilir)", " (0·log 0 is taken as 0)")),
        h("p", {}, "Gini = 1 − (", `${A}/${n})² − (${Bn}/${n})² = `, h("b", {}, f(G))),
        h("p", { class: "small" }, H === 0 ? tl("Saf düğüm: belirsizlik yok, burası yaprak olur.", "A pure node: there is no uncertainty, so this becomes a leaf.") : Math.abs(p - 0.5) < 1e-9 ? tl("Yarı yarıya: en belirsiz durum (1 bit).", "Half and half: the most uncertain case (1 bit).") : tl("Karışık düğüm: bölmeye devam etmek kazanç getirebilir.", "A mixed node: continuing to split can bring a gain.")))));
  }
  body.append(a.el, b.el, out);
  render();
  return el;
}

// ======================================================================= gradient descent animation
export function gdplay() {
  const { el, body } = frame(tl("Gradyan inişi: öğrenme oranını değiştir, adımları izle", "Gradient descent: change the learning rate and watch the steps"), tl("Keşfet", "Explore"));
  const eta = slider(tl("η (öğrenme oranı)", "η (learning rate)"), 0.02, 1.1, 0.02, 0.2, () => reset()), w0 = slider(tl("başlangıç w", "starting w"), -1, 5, 0.1, -0.5, () => reset());
  const L = (w) => (w - 2) ** 2 + 0.5, dL = (w) => 2 * (w - 2);
  const out = h("div", { class: "out" });
  let path = [];
  const reset = () => { path = [w0.get()]; render(); };
  const step = () => { const w = path.at(-1); path.push(w - eta.get() * dL(w)); render(); };
  function render() {
    const w = path.at(-1), e = eta.get();
    const fate = e < 0.5 ? tl("her adım minimuma biraz yaklaşır (küçük η: yavaş ama emin)", "every step gets a little closer to the minimum (small η: slow but sure)") : e < 1 ? tl("minimumun iki yanına sıçrayarak yaklaşır", "it approaches the minimum by jumping from one side to the other") : e === 1 ? tl("iki nokta arasında sonsuza kadar gidip gelir", "it goes back and forth between two points forever") : tl("her adım minimumdan daha uzağa düşer: ıraksar", "every step lands farther from the minimum: it diverges");
    const ws = Array.from({ length: 121 }, (_, i) => -1.5 + i * 0.05);
    const clipped = path.map((v) => [Math.max(-1.5, Math.min(5.5, v)), Math.min(L(v), 13)]);
    put(out, h("div", { class: "two-col" },
      lines({ series: [{ pts: ws.map((v) => [v, L(v)]), cls: "curve3", name: "L(w) = (w − 2)² + 0.5", color: "s3" }, { pts: clipped, cls: "curve2", dots: true, name: tl("adımlar", "steps"), color: "neg" }], xlim: [-1.5, 5.5], ylim: [0, 13], xstep: 1, ystep: 2, xlabel: "w" }),
      h("div", {},
        h("div", { class: "narrate" }, tl(`${path.length - 1}. adım: w = ${f(w)}, L = ${f(L(w))}. Eğim L′(w) = 2(w − 2) = ${f(dL(w))} olduğu için sonraki w = w − η·L′ = ${f(w)} − ${f(e, 2)}·(${f(dL(w))}) = `, `Step ${path.length - 1}: w = ${f(w)}, L = ${f(L(w))}. Since the slope is L′(w) = 2(w − 2) = ${f(dL(w))}, the next w = w − η·L′ = ${f(w)} − ${f(e, 2)}·(${f(dL(w))}) = `), h("b", {}, f(w - e * dL(w)))),
        h("p", { class: "small" }, tl(`Bu η ile: ${fate}. (Bu eğride sınır η = 1.)`, `With this η: ${fate}. (On this curve the limit is η = 1.)`)),
        table(tl(["adım", "w", "L(w)"], ["step", "w", "L(w)"]), path.slice(-6).map((v, i) => [path.length - Math.min(6, path.length) + i, f(v), f(L(v))]), { cls: "compact" }))));
  }
  body.append(eta.el, w0.el, h("div", { class: "stepbar" }, h("button", { type: "button", class: "btn small primary", onclick: step }, tl("Bir adım ilerle", "Take one step")), h("button", { type: "button", class: "btn small", onclick: () => { for (let i = 0; i < 10; i++) step(); } }, tl("10 adım", "10 steps")), h("button", { type: "button", class: "btn small", onclick: reset }, tl("Sıfırla", "Reset"))), out);
  reset();
  return el;
}

// ======================================================================= threshold → confusion matrix → ROC
export function threshplay(ds) {
  const { el, body } = frame(tl("Eşiği kaydır: karmaşıklık matrisi, ölçütler ve ROC birlikte değişsin", "Move the threshold: the confusion matrix, the metrics and the ROC change together"), tl("Keşfet", "Explore"));
  const scores = (ds.scores || "0.95 0.85 0.8 0.7 0.65 0.55 0.45 0.4 0.3 0.2 0.15 0.05").split(/\s+/).map(Number);
  let labels = (ds.labels || "1 1 0 1 1 0 1 0 0 1 0 0").split(/\s+/).map(Number);
  const th = slider(tl("eşik t", "threshold t"), 0, 1, 0.05, 0.5, () => render());
  const strip = h("div", { class: "score-strip" });
  const out = h("div", { class: "out" });
  function render() {
    const t = th.get();
    const pred = scores.map((s) => (s >= t ? 1 : 0));
    const c = ml.confusion(labels, pred, 1);
    const m = ml.metrics(c);
    put(strip, scores.map((s, i) => {
      const chip = h("button", { type: "button", class: `chip-ex ${labels[i] ? "is-pos" : "is-neg"} ${pred[i] ? "said-pos" : ""}`, title: tl("Gerçek sınıfı değiştirmek için tıklayın", "Click: change the true class") },
        h("span", { class: "sc" }, f(s, 2)), h("span", { class: "gt" }, labels[i] ? "+" : "−"), h("span", { class: "tg" }, c.tags[i]));
      chip.addEventListener("click", () => { labels = labels.map((v, j) => (j === i ? 1 - v : v)); render(); });
      return chip;
    }), h("div", { class: "strip-legend small" }, tl(`Soldan sağa skor azalıyor. Skoru ≥ ${f(t, 2)} olanlar (koyu çerçeveli) “pozitif” tahmin ediliyor.`, `The score decreases from left to right. Those with a score ≥ ${f(t, 2)} (with a dark frame) are predicted “positive”.`)));
    const r = ml.roc(labels.map(Boolean));
    const P = r.P, N = r.N;
    const tpr = P ? c.TP / P : 0, fpr = N ? c.FP / N : 0;
    put(out, h("div", { class: "two-col" },
      h("div", {},
        h("table", { class: "cm" }, h("tr", {}, h("th", {}), h("th", {}, tl("Tahmin +", "Predicted +")), h("th", {}, tl("Tahmin −", "Predicted −"))),
          h("tr", {}, h("th", {}, tl("Gerçek +", "Actual +")), h("td", { class: "d" }, `TP ${c.TP}`), h("td", { class: "o" }, `FN ${c.FN}`)),
          h("tr", {}, h("th", {}, tl("Gerçek −", "Actual −")), h("td", { class: "o" }, `FP ${c.FP}`), h("td", { class: "d" }, `TN ${c.TN}`))),
        table(tl(["ölçüt", "hesap", "değer"], ["metric", "computation", "value"]), [
          ["Precision", `${c.TP}/(${c.TP}+${c.FP})`, f(m.precision)], ["Recall (TPR)", `${c.TP}/(${c.TP}+${c.FN})`, f(m.recall)],
          ["FPR", `${c.FP}/(${c.FP}+${c.TN})`, f(m.fpr)], ["Accuracy", `(${c.TP}+${c.TN})/${m.n}`, f(m.accuracy)], ["F1", `${2 * c.TP}/(${2 * c.TP}+${c.FP}+${c.FN})`, f(m.f1)]], { cls: "compact" })),
      h("div", {},
        lines({ series: [{ pts: r.table.map((q) => [q.FPR, q.TPR]), cls: "curve1", name: `ROC (AUC = ${f(r.auc)})`, color: "pos" }, { pts: [[fpr, tpr], [fpr, tpr]], cls: "curve2", dots: true, name: tl(`şu anki eşik: (${f(fpr, 2)}, ${f(tpr, 2)})`, `current threshold: (${f(fpr, 2)}, ${f(tpr, 2)})`), color: "neg" }, { pts: [[0, 0], [1, 1]], cls: "curve3", name: tl("rastgele", "random"), color: "s3" }], xlim: [0, 1], ylim: [0, 1], xstep: 0.25, ystep: 0.25, xlabel: "FPR", ylabel: "TPR" }),
        h("p", { class: "small" }, t >= 0.99 ? tl("Hiç pozitif yok: TPR = FPR = 0 (sol alt köşe).", "There are no positives at all: TPR = FPR = 0 (bottom-left corner).") : t <= 0.01 ? tl("Herkes pozitif: TPR = FPR = 1 (sağ üst köşe).", "Everyone is positive: TPR = FPR = 1 (top-right corner).") : tl("Eşiği düşürdükçe nokta ROC eğrisi üzerinde sağa/yukarı ilerler.", "As you lower the threshold, the point moves right/up along the ROC curve.")))));
  }
  body.append(th.el, strip, out);
  render();
  return el;
}

// ======================================================================= AdaBoost round by round
export function adaboost(ds) {
  const { el, body } = frame(tl("AdaBoost tur tur: ağırlıklar (nokta büyüklüğü) hatalara nasıl akıyor?", "AdaBoost round by round: how do the weights (point sizes) flow to the errors?"));
  let start;
  try { start = parsePts(ds.pts || "0 0 - A\n0 0.5 - B\n0 1 + C\n0.5 0 - D\n0.5 0.5 + E\n0.5 1 + F\n1 0.5 + G\n1 1 + H"); } catch (e) { return errorBox(e.message); }
  const narr = h("div", { class: "narrate", "aria-live": "polite" });
  const out = h("div", { class: "out" });
  const count = h("span", { class: "count" });
  let res = null, rounds = [], t = 0, pool = [];
  const mode = seg([["+", tl("● + ekle", "● add +")], ["-", tl("■ − ekle", "■ add −")]], "+");
  const stumpOf = (name) => pool.find((p) => p.name === name);
  const ed = pointEditor({ ...box(start, 0.25), points: start, getMode: mode.get, onChange: () => { data.set(pointsToText(ed.points)); t = 0; recompute(); },
    layers: (api) => {
      if (!res) return "";
      if (t > rounds.length) return api.cells((a, b2) => (res.H([a, b2]) >= 0 ? 1 : -1), 40);
      if (t === 0) return "";
      const st = stumpOf(rounds[t - 1].best.name);
      const g = (st.j === 0) ? [[1, 0], -st.th] : [[0, 1], -st.th];
      const w = st.dir > 0 ? g[0] : g[0].map((v) => -v), b0 = st.dir > 0 ? g[1] : -g[1];
      return api.halves(w, b0) + api.line(w, b0);
    },
    decorate: (e) => {
      const d = {};
      if (!res) return d;
      const wts = t === 0 || t > rounds.length ? (t === 0 ? e.points.map(() => 1 / e.points.length) : rounds.at(-1).next || rounds.at(-1).w) : rounds[t - 1].w;
      const n = e.points.length;
      e.points.forEach((p, i) => {
        const size = Math.max(0.55, Math.min(2.6, Math.sqrt(wts[i] * n)));
        const wrong = t >= 1 && t <= rounds.length ? rounds[t - 1].wrong[i] : t > rounds.length ? Math.sign(res.score[i]) !== p.y : false;
        d[p.name] = { size, cross: wrong, note: f(wts[i], 3) };
      });
      return d;
    } });
  const data = dataBox(pointsToText(start), (v) => { try { ed.set(parsePts(v)); t = 0; recompute(); } catch { /* typing */ } });
  function recompute() {
    const P = ed.points;
    pool = [];
    for (const j of [0, 1]) {
      const v = ml.uniq(P.map((p) => p.x[j])).sort((a, b2) => a - b2);
      for (let i = 0; i + 1 < v.length; i++) {
        const th = (v[i] + v[i + 1]) / 2;
        pool.push({ name: `x${j + 1} ≥ ${f(th)} ise +`, j, th, dir: 1, f: (x) => (x[j] >= th ? 1 : -1) });
        pool.push({ name: `x${j + 1} < ${f(th)} ise +`, j, th, dir: -1, f: (x) => (x[j] < th ? 1 : -1) });
      }
    }
    if (!pool.length || !P.some((p) => p.y > 0) || !P.some((p) => p.y < 0)) { res = null; put(narr, tl("İki sınıftan da nokta gerekli.", "Points from both classes are needed.")); ed.redraw(); return; }
    const r = ml.adaboost(P.map((p) => p.x), P.map((p) => p.y), pool, 6);
    rounds = r.rounds.filter((x) => !x.stop);
    const used = rounds.map((x) => ({ a: x.alpha, s: stumpOf(x.best.name) }));
    res = { ...r, H: (x) => ml.sum(used.map((u) => u.a * u.s.f(x))) };
    t = Math.min(t, rounds.length + 1);
    show();
  }
  function show() {
    count.textContent = t === 0 ? tl("başlangıç", "start") : t > rounds.length ? tl("son oylama", "final vote") : tl(`tur ${t} / ${rounds.length}`, `round ${t} / ${rounds.length}`);
    ed.redraw();
    const P = ed.points;
    if (!res) return;
    if (t === 0) put(narr, h("b", {}, tl("Başlangıç. ", "Start. ")), tl(`Bütün ${P.length} noktanın ağırlığı eşit: 1/${P.length} = ${f(1 / P.length)}. Ağırlık, “bu noktayı yanlış bilmek ne kadar pahalı?” demek; büyüklükler şimdilik aynı. İlk turda en az noktayı yanlış bilen tek sorulu kural (kütük) seçilecek.`, `All ${P.length} points have equal weight: 1/${P.length} = ${f(1 / P.length)}. The weight means “how expensive is it to get this point wrong?”; for now the sizes are the same. In the first round, the one-question rule (stump) that gets the fewest points wrong will be chosen.`));
    else if (t <= rounds.length) {
      const r = rounds[t - 1], wrongNames = P.filter((_, i) => r.wrong[i]).map((p) => p.name);
      const alts = [...r.cands].sort((a, b2) => a.eps - b2.eps).slice(1, 3).map((c) => `${c.name} (ε = ${f(c.eps)})`).join(", ");
      put(narr, h("b", {}, tl(`Tur ${t}: `, `Round ${t}: `)), tl(`Ağırlıklı hatası en küçük kütük `, `The stump with the smallest weighted error is `), h("b", {}, r.best.name), tl(` — yanlış bildikleri ${wrongNames.join(", ") || "yok"}, bunların ağırlıkları toplamı ε = ${f(r.eps)}. (Rakipler: ${alts}.) `, `; it gets ${wrongNames.join(", ") || "none"} wrong, and the sum of their weights is ε = ${f(r.eps)}. (Rivals: ${alts}.) `),
        tl(`Söz hakkı α = ½ ln((1 − ε)/ε) = ½ ln(${f((1 - r.eps) / r.eps)}) = `, `Its say α = ½ ln((1 − ε)/ε) = ½ ln(${f((1 - r.eps) / r.eps)}) = `), h("b", {}, f(r.alpha)), ". ",
        tl(`Sonra yanlışların ağırlığı ×${f(r.factorWrong)}, doğrularınki ×${f(r.factorRight)} olur: yanlışlar birlikte ağırlığın yarısını taşır. Bir sonraki turda noktaların büyüklüğüne bakın.`, `Then the weight of the wrong points is multiplied by ${f(r.factorWrong)} and that of the correct ones by ${f(r.factorRight)}: together the wrong points carry half of the weight. Look at the sizes of the points in the next round.`));
    } else {
      const ok = P.filter((p, i) => Math.sign(res.score[i]) === p.y).length;
      put(narr, h("b", {}, tl("Son oylama. ", "Final vote. ")), tl(`Her kütük kendi α'sı kadar oy verir: H(x) = sign(${rounds.map((r) => `${f(r.alpha)}·h${r.t}`).join(" + ")}). Renkli bölgeler birleşik kararın taraflarıdır. ${ok}/${P.length} nokta doğru.`, `Every stump votes with its own α: H(x) = sign(${rounds.map((r) => `${f(r.alpha)}·h${r.t}`).join(" + ")}). The coloured regions are the sides of the combined decision. ${ok}/${P.length} points are correct.`));
    }
    put(out, t >= 1 && t <= rounds.length ? table(tl(["nokta", "y", "kütük der", "doğru?", "ağırlık önce", "çarpan", "ağırlık sonra"], ["point", "y", "stump says", "correct?", "weight before", "factor", "weight after"]), P.map((p, i) => { const r = rounds[t - 1]; return { row: [p.name, sgn(p.y), sgn(r.best.h[i]), r.wrong[i] ? h("span", { class: "bad" }, tl("hayır", "no")) : tl("evet", "yes"), f(r.w[i]), r.wrong[i] ? `×${f(r.factorWrong)}` : `×${f(r.factorRight)}`, f(r.next[i])], cls: r.wrong[i] ? "hl" : "" }; }), { cls: "compact" })
      : t > rounds.length ? table([tl("nokta", "point"), "y", ...rounds.map((r) => `h${r.t} (α ${f(r.alpha)})`), "Σ αh", "H"], P.map((p, i) => [p.name, sgn(p.y), ...rounds.map((r) => sgn(r.best.h[i])), f(res.score[i]), sgn(res.score[i] >= 0 ? 1 : -1)]), { cls: "compact" }) : null);
  }
  const go = (d) => { t = Math.max(0, Math.min(rounds.length + 1, t + d)); show(); };
  body.append(h("div", { class: "stepbar" },
    h("button", { type: "button", class: "btn small", onclick: () => { t = 0; show(); } }, tl("Baştan", "Restart")),
    h("button", { type: "button", class: "btn small", onclick: () => go(-1) }, tl("Geri", "Back")),
    h("button", { type: "button", class: "btn small primary", onclick: () => go(1) }, tl("Sonraki tur", "Next round")),
    h("button", { type: "button", class: "btn small", onclick: () => { t = rounds.length + 1; show(); } }, tl("Son oylamaya git", "Go to the final vote")), count, mode.el),
    narr, h("div", { class: "two-col" }, ed.el, out), data.el);
  recompute();
  return el;
}

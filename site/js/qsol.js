// Worked-solution boxes for the practice sets in qbank.js. Each entry belongs to one question group and opens under
// the group once it is checked or its answers are shown: the formulas the group uses (TeX, typeset in the browser),
// what every symbol means, and where it helps a small figure drawn with the theme's colours.
import { L } from "./lib/ui.js";

const T = (tr, en) => L(tr, en);

// ---------------------------------------------------------------- small SVG helpers (strings, class "plot")
const svg = (w, hgt, inner, label) => `<svg viewBox="0 0 ${w} ${hgt}" class="plot fig-svg" role="img" aria-label="${label}">${DEFS}${inner}</svg>`;
const DEFS = `<defs><marker id="qah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fig-head"/></marker></defs>`;
const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}"${o.a ? ` text-anchor="${o.a}"` : ""} class="${o.c || "lab"}">${s}</text>`;
const ln = (x1, y1, x2, y2, c = "fig-arrow", head = false) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"${head ? ' marker-end="url(#qah)"' : ""}/>`;
const rect = (x, y, w, hh, c = "fig-box", rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}" class="${c}"/>`;
const dot = (x, y, c, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;

/** A coordinate plane: grid at whole numbers, axes, and the points/extras drawn in data coordinates. */
function plane({ xlim, ylim, W = 320, H = 240, pad = 26, draw, label }) {
  const sx = (W - 2 * pad) / (xlim[1] - xlim[0]), sy = (H - 2 * pad) / (ylim[1] - ylim[0]);
  const X = (x) => pad + (x - xlim[0]) * sx, Y = (y) => H - pad - (y - ylim[0]) * sy;
  let s = "";
  for (let x = Math.ceil(xlim[0]); x <= xlim[1]; x++) s += ln(X(x), Y(ylim[0]), X(x), Y(ylim[1]), "fig-grid") + tx(X(x), H - pad + 14, x, { a: "middle", c: "fig-sub" });
  for (let y = Math.ceil(ylim[0]); y <= ylim[1]; y++) s += ln(X(xlim[0]), Y(y), X(xlim[1]), Y(y), "fig-grid") + tx(pad - 6, Y(y) + 4, y, { a: "end", c: "fig-sub" });
  if (xlim[0] <= 0 && xlim[1] >= 0) s += ln(X(0), Y(ylim[0]), X(0), Y(ylim[1]), "fig-arrow");
  if (ylim[0] <= 0 && ylim[1] >= 0) s += ln(X(xlim[0]), Y(0), X(xlim[1]), Y(0), "fig-arrow");
  return svg(W, H, s + draw(X, Y, sx), label);
}

/** Points on a number line with labels above and optional marks (centroids) below. */
function numberLine({ lo, hi, pts, marks = [], W = 340, H = 92, label }) {
  const X = (v) => 20 + ((v - lo) / (hi - lo)) * (W - 40);
  let s = ln(X(lo), 46, X(hi), 46, "fig-arrow");
  for (let v = lo; v <= hi; v++) s += ln(X(v), 42, X(v), 50, "fig-arrow") + tx(X(v), 64, v, { a: "middle", c: "fig-sub" });
  for (const p of pts) s += dot(X(p.v), 46, p.c || "pt-pos", 6) + (p.lab ? tx(X(p.v), 32, p.lab, { a: "middle", c: "fig-sub" }) : "");
  for (const m of marks) s += `<path d="M${X(m.v)},74 l-6,10 h12 z" class="${m.c || "pt-q"}"/>` + (m.lab ? tx(X(m.v) + 9, 84, m.lab, { c: "fig-sub" }) : "");
  return svg(W, H, s, label);
}

/** A node with its class counts and children below it, joined by labelled edges. */
function treeFig(root, kids, label) {
  const W = 340, H = 170, cw = 92;
  const gap = (W - kids.length * cw) / (kids.length + 1);
  let s = rect(W / 2 - 70, 10, 140, 46, "fig-box2") + tx(W / 2, 30, root[0], { a: "middle" }) + tx(W / 2, 47, root[1], { a: "middle", c: "fig-sub" });
  kids.forEach((k, i) => {
    const x = gap + i * (cw + gap);
    s += ln(W / 2, 56, x + cw / 2, 110, "fig-arrow", true) + tx((W / 2 + x + cw / 2) / 2 + (i < kids.length / 2 - 0.5 ? -8 : i > kids.length / 2 - 0.5 ? 8 : 6), 86, k[0], { a: i < kids.length / 2 - 0.5 ? "end" : i > kids.length / 2 - 0.5 ? "start" : "start", c: "fig-sub" });
    s += rect(x, 112, cw, 48, k[3] ? "fig-box3" : "fig-box") + tx(x + cw / 2, 132, k[1], { a: "middle" }) + tx(x + cw / 2, 150, k[2], { a: "middle", c: "fig-sub" });
  });
  return svg(W, H, s, label);
}

/** A grid of numbers; cells listed in hl are highlighted. */
function grid(M, x0, y0, c = 30, hl = [], title = "") {
  let s = title ? tx(x0 + (M[0].length * c) / 2, y0 - 8, title, { a: "middle", c: "fig-sub" }) : "";
  M.forEach((row, i) => row.forEach((v, j) => {
    s += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" class="${hl.some(([a, b]) => a === i && b === j) ? "fig-hl" : "fig-box"}"/>` + tx(x0 + j * c + c / 2, y0 + i * c + c / 2 + 4, v, { a: "middle" });
  }));
  return s;
}

/** Layers of round units joined by lines; units carry their value. */
function netFig(layers, edges, label, H = 200) {
  const W = 340, xs = [50, 170, 290];
  const pos = layers.map((units, l) => units.map((u, i) => [xs[l], H / 2 + (i - (units.length - 1) / 2) * 80]));
  let s = "";
  for (const [l, i, j, w] of edges) {
    const [x1, y1] = pos[l][i], [x2, y2] = pos[l + 1][j];
    s += ln(x1 + 22, y1, x2 - 22, y2, "fig-arrow");
    const t = 0.32, mx = x1 + 22 + (x2 - x1 - 44) * t, my = y1 + (y2 - y1) * t;
    s += tx(mx, my - 5, w, { a: "middle", c: "fig-sub" });
  }
  layers.forEach((units, l) => units.forEach((u, i) => {
    const [x, y] = pos[l][i];
    s += `<circle cx="${x}" cy="${y}" r="22" class="${u[2] || "fig-box"}"/>` + tx(x, y - 2, u[0], { a: "middle" }) + tx(x, y + 13, u[1], { a: "middle", c: "fig-sub" });
  }));
  return svg(W, H, s, label);
}

/** Boxes in a row joined by arrows (shape pipelines). */
function pipeline(boxes, label) {
  const W = 340, bw = (W - 20 - (boxes.length - 1) * 22) / boxes.length;
  let s = "";
  boxes.forEach(([a, b], i) => {
    const x = 10 + i * (bw + 22);
    s += rect(x, 20, bw, 54, i === boxes.length - 1 ? "fig-box2" : "fig-box") + tx(x + bw / 2, 44, a, { a: "middle" }) + tx(x + bw / 2, 62, b, { a: "middle", c: "fig-sub" });
    if (i) s += ln(x - 20, 47, x - 3, 47, "fig-arrow", true);
  });
  return svg(W, 90, s, label);
}

const sigmoidFig = (z0, label) => plane({ xlim: [-4, 4], ylim: [0, 1], H: 170, label, draw: (X, Y) => {
  let d = "";
  for (let i = 0; i <= 80; i++) { const z = -4 + i / 10; d += `${i ? "L" : "M"}${X(z).toFixed(1)},${Y(1 / (1 + Math.exp(-z))).toFixed(1)}`; }
  const p = 1 / (1 + Math.exp(-z0));
  return `<path d="${d}" class="curve1"/>` + ln(X(z0), Y(0), X(z0), Y(p), "line dash") + ln(X(-4), Y(p), X(z0), Y(p), "line dash") + dot(X(z0), Y(p), "pt-q", 5) + tx(X(z0) + 8, Y(p) - 6, `σ(${z0}) ≈ ${p.toFixed(2)}`, { c: "fig-sub" });
} });

// ---------------------------------------------------------------- A: next step (one entry per group of NEXT)
export const SOL_NEXT = [
  { f: [String.raw`\text{Precision} = \frac{TP}{TP + FP}, \qquad \text{Recall} = \frac{TP}{TP + FN}`, String.raw`F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}} = \frac{2\,TP}{2\,TP + FP + FN}, \qquad \text{FPR} = \frac{FP}{FP + TN}`],
    sym: T("TP gerçekte pozitif olup pozitif bulunanlar, FN gerçekte pozitif olup kaçırılanlar, FP gerçekte negatif olup pozitif denenler, TN gerçekte negatif olup negatif bulunanlardır. Kesinlik (precision) pozitif tahminlerin ne kadarının doğru olduğunu, duyarlılık (recall) gerçek pozitiflerin ne kadarının bulunduğunu söyler. FPR gerçek negatiflerin ne kadarına yanlışlıkla alarm verildiğidir.", "TP are the examples that are really positive and predicted positive, FN the real positives that are missed, FP the real negatives predicted positive and TN the real negatives predicted negative. Precision says how many of the positive predictions are right, recall how many of the real positives are found. FPR is the share of the real negatives that raise a false alarm."),
    fig: () => svg(340, 170, rect(90, 30, 100, 56, "fig-box3", 0) + rect(190, 30, 100, 56, "fig-box", 0) + rect(90, 86, 100, 56, "fig-box", 0) + rect(190, 86, 100, 56, "fig-box", 0)
      + tx(140, 22, T("tahmin +", "predicted +"), { a: "middle", c: "fig-sub" }) + tx(240, 22, T("tahmin −", "predicted −"), { a: "middle", c: "fig-sub" })
      + tx(82, 62, T("gerçek +", "true +"), { a: "end", c: "fig-sub" }) + tx(82, 118, T("gerçek −", "true −"), { a: "end", c: "fig-sub" })
      + tx(140, 63, "TP = 7", { a: "middle" }) + tx(240, 63, "FN = 3", { a: "middle" }) + tx(140, 119, "FP = 2", { a: "middle" }) + tx(240, 119, "TN = 8", { a: "middle" })
      + tx(140, 162, T("precision: bu sütun", "precision: this column"), { a: "middle", c: "fig-sub" }) + tx(296, 63, T("recall:", "recall:"), { c: "fig-sub" }) + tx(296, 77, T("bu satır", "this row"), { c: "fig-sub" }), T("Karışıklık matrisi", "Confusion matrix")),
    cap: T("Kesinlik sol sütundan (tahmin +), duyarlılık üst satırdan (gerçek +) okunur.", "Precision is read from the left column (predicted +), recall from the top row (true +).") },
  { f: [String.raw`x' = \frac{x - \min}{\max - \min}`, String.raw`z = \frac{x - \mu}{\sigma}, \qquad \mu = \frac{1}{n}\sum_i x_i, \qquad \sigma = \sqrt{\frac{1}{n}\sum_i (x_i - \mu)^2}`],
    sym: T("min ve max özniteliğin en küçük ve en büyük değeri, μ ortalaması, σ standart sapmasıdır; n değer sayısıdır. Min-max ölçekleme değerleri [0, 1] aralığına taşır. z-skoru bir değerin ortalamadan kaç standart sapma uzakta olduğunu söyler.", "min and max are the smallest and largest value of the feature, μ its mean and σ its standard deviation; n is the number of values. Min-max scaling moves the values into [0, 1]. The z-score says how many standard deviations a value lies from the mean."),
    fig: () => numberLine({ lo: 2, hi: 18, pts: [{ v: 2, lab: "0" }, { v: 6, lab: "0.25", c: "pt-q" }, { v: 10, lab: "0.5" }, { v: 18, lab: "1" }], label: T("Min-max ölçekleme", "Min-max scaling") }),
    cap: T("Altta özgün değerler, üstte ölçeklenmiş değerler. 6, 2 ile 18 arasındaki yolun dörtte birindedir.", "The original values are below and the scaled values above. 6 lies a quarter of the way from 2 to 18.") },
  { f: [String.raw`d(x, q) = \sqrt{(x_1 - q_1)^2 + (x_2 - q_2)^2}`, T(String.raw`\hat y = \text{en yakın } k \text{ komşunun çoğunluk sınıfı}`, String.raw`\hat y = \text{majority class of the } k \text{ nearest neighbours}`)],
    sym: T("q sorgu noktası, x bir eğitim noktası, x₁ ve x₂ onun öznitelikleridir. Uzaklıklar sıralanır ve en yakın k noktanın sınıfları sayılır. Karekök sıralamayı değiştirmediği için kareleri karşılaştırmak da yeterlidir.", "q is the query point, x a training point and x₁, x₂ its features. The distances are sorted and the classes of the k nearest points are counted. The square root does not change the order, so comparing the squares is enough."),
    fig: () => plane({ xlim: [-3, 3], ylim: [-2, 3], label: "kNN", draw: (X, Y, s) => `<circle cx="${X(0)}" cy="${Y(0)}" r="${2 * s}" class="ring"/><circle cx="${X(0)}" cy="${Y(0)}" r="${Math.sqrt(8) * s}" class="ring"/>`
      + [[1, 0, "+", "P1"], [1, 1, "−", "P2"], [0, 2, "−", "P3"], [-2, -1, "+", "P4"], [2, 2, "+", "P5"]].map(([x, y, c, n]) => dot(X(x), Y(y), c === "+" ? "pt-pos" : "pt-neg", 6) + tx(X(x) + 9, Y(y) - 6, `${n} ${c}`, { c: "fig-sub" })).join("")
      + dot(X(0), Y(0), "pt-q", 6) + tx(X(0) - 8, Y(0) + 16, "q", { a: "end" }) }),
    cap: T("İçteki halka k = 3 için en yakın üç noktayı (P1, P2, P3), dıştaki halka k = 5 için beş noktayı içine alır. Mavi +, kırmızı − sınıfıdır.", "The inner ring holds the three nearest points for k = 3 (P1, P2, P3), the outer ring all five for k = 5. Blue is class +, red is class −.") },
  { f: [String.raw`L = (y - \hat y)^2, \qquad \hat y = w x + b`, String.raw`\frac{\partial L}{\partial w} = -2\,(y - \hat y)\,x, \qquad \frac{\partial L}{\partial b} = -2\,(y - \hat y)`, String.raw`w \leftarrow w - \eta\,\frac{\partial L}{\partial w}, \qquad b \leftarrow b - \eta\,\frac{\partial L}{\partial b}`],
    sym: T("ŷ modelin tahmini, y gerçek değer, η öğrenme oranıdır. Türevler zincir kuralından gelir: karenin türevi 2(y − ŷ), ŷ'nin w'ye göre türevi x, b'ye göre türevi 1'dir; eksi işareti ŷ'nin y'den çıkarılmasından gelir. İki gradyan da eski w ve b ile hesaplanır, sonra ikisi birlikte güncellenir.", "ŷ is the model's prediction, y the true value and η the learning rate. The derivatives come from the chain rule: the square gives 2(y − ŷ), the derivative of ŷ with respect to w is x and with respect to b is 1; the minus sign comes from subtracting ŷ. Both gradients use the old w and b, and then both are updated together."),
    note: T("Gradyan negatifse parametre artar: model tahmini küçük bulduğu için yukarı çekilir.", "When the gradient is negative the parameter grows: the prediction is too small, so it is pulled up.") },
  { f: [String.raw`z = w \cdot x + b, \qquad p = \sigma(z) = \frac{1}{1 + e^{-z}}`, String.raw`L = -\big[\,y \ln p + (1 - y)\ln(1 - p)\,\big], \qquad \frac{\partial L}{\partial w} = (p - y)\,x`, T(String.raw`\text{softmax için: } L = -\ln p_{\text{doğru sınıf}}`, String.raw`\text{with softmax: } L = -\ln p_{\text{true class}}`)],
    sym: T("w·x iç çarpımdır (karşılıklı bileşenlerin çarpımlarının toplamı). p modelin “sınıf 1” olasılığı, y gerçek etikettir (0 ya da 1). Gradyan (p − y)x, tahminin ne kadar yanlış olduğunu girdinin kendisiyle çarpar; güncelleme w ← w − η(p − y)x'tir.", "w·x is the dot product (the sum of the products of matching components). p is the model's probability of class 1 and y the true label (0 or 1). The gradient (p − y)x multiplies how wrong the prediction is by the input itself; the update is w ← w − η(p − y)x."),
    fig: () => sigmoidFig(0, T("Sigmoid", "Sigmoid")),
    cap: T("Sigmoid eğrisi. z = 0'da p = 0.5'tir; z büyüdükçe p 1'e, küçüldükçe 0'a yaklaşır.", "The sigmoid curve. At z = 0, p = 0.5; as z grows p approaches 1 and as it falls p approaches 0.") },
  { f: [String.raw`y\,(w \cdot x + b) \le 0 \;\Rightarrow\; w \leftarrow w + y\,x, \quad b \leftarrow b + y`, T(String.raw`y\,(w \cdot x + b) > 0 \;\Rightarrow\; \text{değişiklik yok}`, String.raw`y\,(w \cdot x + b) > 0 \;\Rightarrow\; \text{no change}`)],
    sym: T("y örneğin etiketi (+1 ya da −1), w·x + b modelin skorudur. Çarpım y(w·x + b) pozitifse örnek doğru tarafta demektir. Sıfır ya da negatifse örnek yanlış tarafta (ya da tam sınırda) demektir ve ağırlık, örneğin yönüne doğru (y = +1) ya da tersine (y = −1) itilir.", "y is the example's label (+1 or −1) and w·x + b the model's score. When the product y(w·x + b) is positive the example is on the right side. When it is zero or negative the example is on the wrong side (or exactly on the boundary), and the weights are pushed towards the example (y = +1) or away from it (y = −1)."),
    note: T("Sıfır da hata sayılır; başlangıçta w = 0 olduğu için ilk örnek hep bir güncelleme doğurur.", "Zero also counts as a mistake; since w = 0 at the start, the first example always causes an update.") },
  { f: [String.raw`H(D) = -\sum_i p_i \log_2 p_i, \qquad \text{Gini}(D) = 1 - \sum_i p_i^2`, String.raw`IG(D, A) = H(D) - \sum_v \frac{|D_v|}{|D|}\, H(D_v)`],
    sym: T("pᵢ i'inci sınıfın düğümdeki oranıdır. D bölünen düğüm, \\(D_{v}\\) A özniteliğinin v değerini alan dal, |D| örnek sayısıdır. Saf bir düğümün (tek sınıf) entropisi ve Gini'si 0'dır; iki sınıf yarı yarıyaysa entropi 1, Gini 0.5 olur.", "pᵢ is the share of class i in the node. D is the node being split, \\(D_{v}\\) the branch where feature A takes the value v and |D| a number of examples. A pure node (one class) has entropy 0 and Gini 0; with two classes half and half, the entropy is 1 and the Gini 0.5."),
    fig: () => treeFig([T("kök: 4+ / 4−", "root: 4+ / 4−"), "H = 1"], [["a1", "2+ / 2−", "H = 1"], ["a2", "2+ / 0−", "H = 0", true], ["a3", "0+ / 2−", "H = 0", true]], T("A'ya göre bölme", "Split on A")),
    cap: T("Ağırlıklı entropi 4/8 · 1 + 2/8 · 0 + 2/8 · 0 = 0.5, kazanç 1 − 0.5 = 0.5. Mavi kutular saf dallardır.", "The weighted entropy is 4/8 · 1 + 2/8 · 0 + 2/8 · 0 = 0.5, so the gain is 1 − 0.5 = 0.5. The blue boxes are pure branches.") },
  { f: T([String.raw`\varepsilon = \sum_{\text{yanlış}} w_i, \qquad \alpha = \tfrac12 \ln \frac{1 - \varepsilon}{\varepsilon}`, String.raw`w_i \leftarrow w_i\, e^{\alpha} \;(\text{yanlış}), \qquad w_i \leftarrow w_i\, e^{-\alpha} \;(\text{doğru}), \qquad \text{sonra } \sum_i w_i = 1`], [String.raw`\varepsilon = \sum_{\text{wrong}} w_i, \qquad \alpha = \tfrac12 \ln \frac{1 - \varepsilon}{\varepsilon}`, String.raw`w_i \leftarrow w_i\, e^{\alpha} \;(\text{wrong}), \qquad w_i \leftarrow w_i\, e^{-\alpha} \;(\text{right}), \qquad \text{then } \sum_i w_i = 1`]),
    sym: T("ε zayıf öğrenicinin ağırlıklı hatası, yani yanlış örneklerin ağırlıklarının toplamıdır. α öğrenicinin oy gücüdür; hata küçüldükçe büyür. Kısayol: normalize ettikten sonra yanlış örneklerin toplam ağırlığı her zaman 1/2 olur, yani her yanlış ağırlık 1/(2ε) ile, her doğru ağırlık 1/(2(1 − ε)) ile çarpılmış olur.", "ε is the weak learner's weighted error, the sum of the weights of the wrong examples. α is the learner's vote; it grows as the error shrinks. Shortcut: after normalizing, the wrong examples always hold half of the total weight, so each wrong weight is multiplied by 1/(2ε) and each right weight by 1/(2(1 − ε))."),
    fig: () => svg(340, 150, [0, 1].map((r) => {
      const y0 = r ? 110 : 50, vals = r ? [0.25, 0.25, ...Array(8).fill(0.0625)] : Array(10).fill(0.1);
      return tx(8, y0 - 22, r ? T("sonra", "after") : T("önce", "before"), { c: "fig-sub" }) + vals.map((v, i) => rect(60 + i * 27, y0 - v * 160, 20, v * 160, i < 2 ? "fig-box3" : "fig-box", 2)).join("") + ln(56, y0, 334, y0, "fig-arrow");
    }).join("") + tx(60, 146, T("ilk iki örnek yanlış (mavi)", "the first two examples are wrong (blue)"), { c: "fig-sub" }), T("AdaBoost ağırlıkları", "AdaBoost weights")),
    cap: T("Önce her örnek 0.1. Sonra iki yanlış örnek 0.25'er (toplam 0.5), sekiz doğru örnek 0.0625'er (toplam 0.5) taşır.", "Before, every example holds 0.1. After, the two wrong examples hold 0.25 each (0.5 in total) and the eight right ones 0.0625 each (0.5 in total).") },
  { f: T([String.raw`\text{uzaklık} = \frac{|w \cdot x + b|}{\lVert w \rVert}, \qquad \lVert w \rVert = \sqrt{w_1^2 + w_2^2}`, String.raw`\text{marj genişliği} = \frac{2}{\lVert w \rVert}, \qquad \text{menteşe kaybı} = \max\big(0,\; 1 - y\, f(x)\big)`], [String.raw`\text{distance} = \frac{|w \cdot x + b|}{\lVert w \rVert}, \qquad \lVert w \rVert = \sqrt{w_1^2 + w_2^2}`, String.raw`\text{margin width} = \frac{2}{\lVert w \rVert}, \qquad \text{hinge loss} = \max\big(0,\; 1 - y\, f(x)\big)`]),
    sym: T("f(x) = w·x + b modelin skorudur; sınır f(x) = 0 doğrusudur, iki destek doğrusu f(x) = +1 ve f(x) = −1'dir. ‖w‖ w'nin uzunluğudur. Menteşe kaybı, örnek kendi tarafında ve destek doğrusunun ötesindeyse (y f(x) ≥ 1) 0'dır; aksi hâlde ihlal ettiği kadardır.", "f(x) = w·x + b is the model's score; the boundary is the line f(x) = 0 and the two supporting lines are f(x) = +1 and f(x) = −1. ‖w‖ is the length of w. The hinge loss is 0 when the example is on its own side beyond the supporting line (y f(x) ≥ 1); otherwise it equals the size of the violation."),
    fig: () => plane({ xlim: [-1, 3], ylim: [-1, 2], label: "SVM", draw: (X, Y) => {
      const lineAt = (c, cls) => ln(X(-1), Y((c + 2 + 3) / 4), X(3), Y((c + 2 - 9) / 4), cls);
      const fx = (2 * 3 + 4 - 2) / 25; // foot of the perpendicular from (2,1)
      return lineAt(0, "line") + lineAt(1, "line dash") + lineAt(-1, "line dash") + dot(X(2), Y(1), "pt-q", 6) + tx(X(2) + 8, Y(1) - 8, "(2, 1)", { c: "fig-sub" })
        + ln(X(2), Y(1), X(2 - 3 * fx), Y(1 - 4 * fx), "fig-arrow", true) + tx(X(2 - 1.5 * fx) + 10, Y(1 - 2 * fx) + 14, "1.6", { c: "fig-sub" })
        + dot(X(1), Y(0), "pt-neg", 6) + tx(X(1) - 8, Y(0) - 8, "(1, 0)", { a: "end", c: "fig-sub" });
    } }),
    cap: T("Düz çizgi sınır (3x₁ + 4x₂ − 2 = 0), kesikli çizgiler destek doğrularıdır. (2, 1)'in sınıra dik uzaklığı 1.6'dır. (1, 0) noktasının etiketi −1 ama pozitif tarafta duruyor, bu yüzden menteşe kaybı 2'dir.", "The solid line is the boundary (3x₁ + 4x₂ − 2 = 0) and the dashed lines are the supporting lines. The perpendicular distance from (2, 1) is 1.6. The point (1, 0) has label −1 but lies on the positive side, so its hinge loss is 2.") },
  { f: [String.raw`z_j = \sum_i w_{ji}\, x_i + b_j, \qquad h_j = \mathrm{ReLU}(z_j) = \max(0, z_j)`, T(String.raw`\text{parametre} = (\text{girdi} \times \text{birim}) + \text{birim}`, String.raw`\text{parameters} = (\text{inputs} \times \text{units}) + \text{units}`), String.raw`\frac{\partial L}{\partial w} = \frac{\partial L}{\partial \hat y} \cdot \frac{\partial \hat y}{\partial h} \cdot \frac{\partial h}{\partial z} \cdot \frac{\partial z}{\partial w} = (\hat y - y) \cdot v \cdot \mathrm{ReLU}'(z) \cdot x`],
    sym: T("xᵢ girdiler, \\(w_{ji}\\) j'inci gizli birime giden ağırlıklar, \\(b_{j}\\) onun bias'ı, \\(h_{j}\\) çıktısıdır. ReLU'nun türevi z > 0 iken 1, z < 0 iken 0'dır. L = ½(ŷ − y)² olduğunda ∂L/∂ŷ = ŷ − y olur; ½ çarpanı karenin türevindeki 2'yi götürür.", "xᵢ are the inputs, \\(w_{ji}\\) the weights into hidden unit j, \\(b_{j}\\) its bias and \\(h_{j}\\) its output. The derivative of ReLU is 1 when z > 0 and 0 when z < 0. With L = ½(ŷ − y)², ∂L/∂ŷ = ŷ − y; the factor ½ cancels the 2 from the square."),
    fig: () => netFig([[["x₁", "2"], ["x₂", "1"]], [["h₁", "2", "fig-box2"], ["h₂", "0"]], [["ŷ", "5", "fig-box3"]]],
      [[0, 0, 0, "1"], [0, 1, 0, "1"], [0, 0, 1, "1"], [0, 1, 1, "−2"], [1, 0, 0, "2"], [1, 1, 0, "−1"]], T("2-2-1 ağı", "2-2-1 network")),
    cap: T("x = (2, 1) için ileri yayılım. Çizgilerin üstünde ağırlıklar, birimlerin içinde değerler var. h₁'in bias'ı −1, ŷ'nin bias'ı +1'dir; h₂'nin girdisi 2 − 2 = 0 olduğu için ReLU onu 0'da tutar.", "The forward pass for x = (2, 1). The weights are on the lines and the values inside the units. h₁ has bias −1 and ŷ has bias +1; the input of h₂ is 2 − 2 = 0, so ReLU keeps it at 0.") },
  { f: T([String.raw`\text{çıkış}[i, j] = \sum_a \sum_b \text{girdi}[i + a,\, j + b] \cdot \text{filtre}[a, b]`, String.raw`\text{çıkış boyutu} = \Big\lfloor \frac{n + 2p - k}{s} \Big\rfloor + 1, \qquad \text{parametre} = (k_h \cdot k_w \cdot C_{\text{giriş}} + 1) \cdot C_{\text{çıkış}}`], [String.raw`\text{output}[i, j] = \sum_a \sum_b \text{input}[i + a,\, j + b] \cdot \text{filter}[a, b]`, String.raw`\text{output size} = \Big\lfloor \frac{n + 2p - k}{s} \Big\rfloor + 1, \qquad \text{parameters} = (k_h \cdot k_w \cdot C_{\text{in}} + 1) \cdot C_{\text{out}}`]),
    sym: T("n girdinin bir kenarı (yükseklik ya da genişlik), k filtrenin kenarı, p bir kenara eklenen dolgu, s adımdır; ⌊ ⌋ aşağı yuvarlamadır. \\(k_{h}\\) ve \\(k_{w}\\) filtrenin yüksekliği ve genişliği, \\(C_{\\text{giriş}}\\) girdinin kanal sayısı, \\(C_{\\text{çıkış}}\\) filtre sayısıdır (çıkışın kanal sayısı da budur). Havuzlamanın parametresi yoktur ve kanal sayısını değiştirmez.", "n is one side of the input (height or width), k the side of the filter, p the padding added to one side and s the stride; ⌊ ⌋ rounds down. \\(k_{h}\\) and \\(k_{w}\\) are the filter's height and width, \\(C_{\\text{in}}\\) the number of input channels and \\(C_{\\text{out}}\\) the number of filters (which is also the number of output channels). Pooling has no parameters and does not change the number of channels."),
    fig: () => svg(340, 130, grid([[1, 2, 0], [0, 1, 3], [2, 1, 1]], 10, 28, 30, [[0, 1], [0, 2], [1, 1], [1, 2]], T("girdi", "input")) + tx(112, 76, "∗", { a: "middle" })
      + grid([[1, 0], [0, 1]], 126, 43, 30, [], T("filtre", "filter")) + tx(208, 76, "=", { a: "middle" }) + grid([[2, 5], [1, 2]], 224, 43, 30, [[0, 1]], T("çıkış", "output")), T("Evrişim", "Convolution")),
    cap: T("Sağ üst çıkış hücresi, girdinin sarı penceresiyle filtrenin eleman eleman çarpımlarının toplamıdır: 2 · 1 + 0 · 0 + 1 · 0 + 3 · 1 = 5.", "The top-right output cell is the sum of the element-wise products of the yellow window and the filter: 2 · 1 + 0 · 0 + 1 · 0 + 3 · 1 = 5.") },
  { f: [T(String.raw`\text{atama: } c(x) = \arg\min_j |x - \mu_j|, \qquad \text{güncelleme: } \mu_j = \frac{1}{|C_j|}\sum_{x \in C_j} x`, String.raw`\text{assign: } c(x) = \arg\min_j |x - \mu_j|, \qquad \text{update: } \mu_j = \frac{1}{|C_j|}\sum_{x \in C_j} x`), String.raw`d_{\text{tek}}(A, B) = \min_{a \in A,\, b \in B} |a - b|, \qquad d_{\text{tam}}(A, B) = \max_{a \in A,\, b \in B} |a - b|`],
    sym: T("\\(\\mu_{j}\\) j'inci kümenin merkezi, \\(C_{j}\\) o kümeye atanmış noktalar, |\\(C_{j}\\)| bunların sayısıdır. k-ortalamaların bir yinelemesinde önce her nokta en yakın merkeze atanır, sonra her merkez kendi noktalarının ortalamasına taşınır. Tek bağlantı iki kümenin en yakın üyelerine, tam bağlantı en uzak üyelerine bakar.", "\\(\\mu_{j}\\) is the centre of cluster j, \\(C_{j}\\) the points assigned to it and |\\(C_{j}\\)| their number. In one k-means iteration every point is first assigned to the nearest centre, then every centre moves to the mean of its points. Single linkage looks at the closest members of two clusters, complete linkage at the farthest ones."),
    fig: () => numberLine({ lo: 0, hi: 11, pts: [1, 2, 6, 8, 10].map((v) => ({ v, c: v < 4 ? "pt-pos" : "pt-neg", lab: String(v) })), marks: [{ v: 1.5, lab: "μ₁ = 1.5" }, { v: 8, lab: "μ₂ = 8" }], H: 100, label: T("k-ortalamalar", "k-means") }),
    cap: T("Mavi noktalar μ₁'e, kırmızı noktalar μ₂'ye atanır; üçgenler yinelemeden sonraki yeni merkezlerdir.", "The blue points are assigned to μ₁ and the red points to μ₂; the triangles are the new centres after the iteration.") },
  { f: [String.raw`P(c \mid x) = \frac{P(x \mid c)\, P(c)}{\sum_{c'} P(x \mid c')\, P(c')}`, T(String.raw`P(\text{kelime} \mid c) = \frac{\text{sayı} + 1}{c \text{ sınıfındaki e-posta sayısı} + 2}`, String.raw`P(\text{word} \mid c) = \frac{\text{count} + 1}{\text{number of emails in } c + 2}`), T(String.raw`\text{PCA koordinatı} = u \cdot x = u_1 x_1 + u_2 x_2`, String.raw`\text{PCA coordinate} = u \cdot x = u_1 x_1 + u_2 x_2`)],
    sym: T("P(c) önsel olasılıktır (sınıfın verideki oranı), P(x | c) olabilirliktir, P(c | x) sonsal olasılıktır. Payda bütün sınıfların pay değerlerinin toplamıdır, bu yüzden sonsallar 1'e tamamlanır. Laplace düzeltmesindeki +1 hiç görülmemiş bir kelimenin olasılığını 0 yapmaz; +2 burada iki olası durumdan (kelime var, yok) gelir. u uzunluğu 1 olan bileşen yönü, x merkezlenmiş noktadır.", "P(c) is the prior (the share of the class in the data), P(x | c) the likelihood and P(c | x) the posterior. The denominator is the sum of the numerators of all classes, so the posteriors add up to 1. The +1 of Laplace smoothing keeps an unseen word from getting probability 0; the +2 comes from the two possible cases (word present, word absent). u is the component direction of length 1 and x the centred point."),
    fig: () => plane({ xlim: [0, 3], ylim: [0, 2], H: 200, label: "PCA", draw: (X, Y) => ln(X(0), Y(0), X(1.5), Y(2), "line accent") + ln(X(0), Y(0), X(0.6), Y(0.8), "fig-arrow", true) + tx(X(0.6) - 6, Y(0.8) - 4, "u", { a: "end" })
      + dot(X(2), Y(1), "pt-q", 6) + tx(X(2) + 8, Y(1) + 4, "x = (2, 1)", { c: "fig-sub" }) + ln(X(2), Y(1), X(1.2), Y(1.6), "line dash") + dot(X(1.2), Y(1.6), "pt-pos", 5) + tx(X(1.2) - 8, Y(1.6) - 8, T("koordinat 2", "coordinate 2"), { a: "end", c: "fig-sub" }) }),
    cap: T("x noktası u doğrultusuna dik olarak izdüşürülür; ayağı başlangıçtan 2 birim uzaktadır, yani koordinatı u·x = 2'dir.", "The point x is projected perpendicularly onto the direction u; the foot lies 2 units from the origin, so the coordinate is u·x = 2.") },
];

// ---------------------------------------------------------------- practice final, section A (one entry per group of MOCK_A)
const R = String.raw;
export const SOL_MOCK_A = [
  { f: [R`H(D) = -\sum_i p_i \log_2 p_i, \qquad IG(D, A) = H(D) - \sum_v \frac{|D_v|}{|D|}\, H(D_v)`, R`H\big(\tfrac14, \tfrac34\big) = \tfrac14 \cdot 2 + \tfrac34 \cdot (2 - \log_2 3) \approx 0.811`],
    sym: T("pᵢ bir sınıfın düğümdeki oranı, \\(D_{v}\\) özniteliğin v değerini alan dal, |\\(D_{v}\\)| / |D| o dalın ağırlığıdır. log₂(1/4) = −2 ve log₂(3/4) = log₂ 3 − 2 olduğu için yalnız log₂ 3 değeri yeterlidir.", "pᵢ is the share of a class in the node, \\(D_{v}\\) the branch where the feature takes the value v and |\\(D_{v}\\)| / |D| that branch's weight. Since log₂(1/4) = −2 and log₂(3/4) = log₂ 3 − 2, the value of log₂ 3 is all you need."),
    fig: () => treeFig([T("kök: 4 Evet / 4 Hayır", "root: 4 Yes / 4 No"), "H = 1"], [[T("Güneşli", "Sunny"), T("0 E / 2 H", "0 Y / 2 N"), "H = 0", true], [T("Bulutlu", "Cloudy"), T("2 E / 0 H", "2 Y / 0 N"), "H = 0", true], [T("Yağmurlu", "Rainy"), T("2 E / 2 H", "2 Y / 2 N"), "H = 1"]], T("Hava'ya göre bölme", "Split on Weather")),
    cap: T("Hava'ya göre bölmede iki dal saf; yalnız Yağmurlu dalı (ağırlık 4/8) karışık kalır. Kazanç 1 − 4/8 · 1 = 0.5. Rüzgâr'a göre bölmede iki dalın da entropisi 0.811'dir, kazanç yalnız 0.189 olur.", "Splitting on Weather leaves two pure branches; only Rainy (weight 4/8) stays mixed. The gain is 1 − 4/8 · 1 = 0.5. Splitting on Wind gives two branches of entropy 0.811 each, so the gain is only 0.189.") },
  { f: [R`d_{\text{Manhattan}}(x, q) = |x_1 - q_1| + |x_2 - q_2|`],
    sym: T("q = (3, 2) sorgu noktasıdır. Manhattan uzaklığı ızgara üzerinde yalnız yatay ve dikey adımlarla yürünen yolun uzunluğudur. k = 1'de en yakın noktanın sınıfı, k = 3'te en yakın üç noktanın çoğunluğu alınır.", "q = (3, 2) is the query point. The Manhattan distance is the length of a walk on the grid with horizontal and vertical steps only. For k = 1 the class of the nearest point is taken, for k = 3 the majority of the three nearest."),
    fig: () => plane({ xlim: [0, 6], ylim: [0, 6], H: 260, label: "kNN", draw: (X, Y) => `<path d="M${X(3)},${Y(1)} L${X(4)},${Y(2)} L${X(3)},${Y(3)} L${X(2)},${Y(2)} Z" class="ring"/><path d="M${X(3)},${Y(0)} L${X(5)},${Y(2)} L${X(3)},${Y(4)} L${X(1)},${Y(2)} Z" class="ring"/>`
      + [[1, 1, "+", "A"], [2, 3, "+", "B"], [4, 2, "−", "C"], [5, 5, "−", "D"], [3, 4, "+", "E"]].map(([x, y, c, n]) => dot(X(x), Y(y), c === "+" ? "pt-pos" : "pt-neg", 6) + tx(X(x) + 9, Y(y) - 6, `${n} ${c}`, { c: "fig-sub" })).join("")
      + dot(X(3), Y(2), "pt-q", 6) + tx(X(3) - 8, Y(2) + 16, "q", { a: "end" }) }),
    cap: T("Manhattan uzaklığında aynı uzaklıktaki noktalar bir elmas çizer. İç elmas uzaklık 1 (yalnız C), dış elmas uzaklık 2 (B, C, E) içindir.", "With the Manhattan distance, points at the same distance form a diamond. The inner diamond is distance 1 (only C), the outer one distance 2 (B, C, E).") },
  { f: [R`z = w \cdot x + b = w_1 x_1 + w_2 x_2 + b, \qquad p = \sigma(z)`, R`w \leftarrow w - \eta\,(p - y)\,x`],
    sym: T("η öğrenme oranı, p modelin “1” olasılığı, y gerçek etikettir. y = 1 ve p küçükken (p − y) negatiftir; güncelleme w'yi x yönünde büyütür ve bir sonraki z değerini artırır.", "η is the learning rate, p the model's probability of 1 and y the true label. With y = 1 and a small p, (p − y) is negative; the update moves w in the direction of x and raises the next z."),
    fig: () => sigmoidFig(-2, T("Sigmoid", "Sigmoid")),
    cap: T("z = −2'de p ≈ 0.12: model bu örneğe yanlışlıkla düşük olasılık veriyor, gradyan da bu yüzden büyük.", "At z = −2, p ≈ 0.12: the model wrongly gives this example a low probability, which is why the gradient is large.") },
  { f: [R`y\,(w \cdot x + b) \le 0 \;\Rightarrow\; w \leftarrow w + y\,x, \quad b \leftarrow b + y`],
    sym: T("Bir epoch, örneklerin hepsinden sırayla bir kez geçmektir. Her örnekte önce o anki w ve b ile skor hesaplanır, sonra gerekiyorsa güncellenir; bir sonraki örnek güncellenmiş değerleri kullanır.", "One epoch is a single pass over all examples in order. For each example the score is computed with the current w and b and they are updated if needed; the next example uses the updated values."),
    table: T(`<table class="simple"><thead><tr><th>Örnek</th><th>w·x + b</th><th>y(w·x + b)</th><th>Sonraki (w₁, w₂, b)</th></tr></thead><tbody><tr><th>(1, 1), +1</th><td>0</td><td>0 ≤ 0</td><td>(1, 1, 1)</td></tr><tr><th>(2, 0), −1</th><td>3</td><td>−3 ≤ 0</td><td>(−1, 1, 0)</td></tr><tr><th>(0, 2), +1</th><td>2</td><td>2 &gt; 0</td><td>${"değişmez"}</td></tr></tbody></table>`, `<table class="simple"><thead><tr><th>Example</th><th>w·x + b</th><th>y(w·x + b)</th><th>Next (w₁, w₂, b)</th></tr></thead><tbody><tr><th>(1, 1), +1</th><td>0</td><td>0 ≤ 0</td><td>(1, 1, 1)</td></tr><tr><th>(2, 0), −1</th><td>3</td><td>−3 ≤ 0</td><td>(−1, 1, 0)</td></tr><tr><th>(0, 2), +1</th><td>2</td><td>2 &gt; 0</td><td>unchanged</td></tr></tbody></table>`) },
  { f: [R`w \cdot x_+ + b = +1, \qquad w \cdot x_- + b = -1`, R`\text{marj} = \frac{2}{\lVert w \rVert}`.replace("marj", L("marj", "margin"))],
    sym: T("x₊ ve x₋ iki sınıfın birbirine en yakın noktalarıdır (destek vektörleri). İki denklem iki bilinmeyen verir. Burada iki destek vektörü aynı yükseklikte (x₂ = 1) olduğu için sınır dikeydir ve w₂ = 0'dır.", "x₊ and x₋ are the closest points of the two classes (the support vectors). The two equations give two unknowns. Here both support vectors are at the same height (x₂ = 1), so the boundary is vertical and w₂ = 0."),
    fig: () => plane({ xlim: [-1, 5], ylim: [-1, 3], label: "SVM", draw: (X, Y) => ln(X(2), Y(-1), X(2), Y(3), "line") + ln(X(1), Y(-1), X(1), Y(3), "line dash") + ln(X(3), Y(-1), X(3), Y(3), "line dash")
      + [[3, 1, "+"], [4, 2, "+"], [1, 1, "−"], [0, 0, "−"]].map(([x, y, c]) => dot(X(x), Y(y), c === "+" ? "pt-pos" : "pt-neg", 6)).join("") + `<circle cx="${X(3)}" cy="${Y(1)}" r="10" class="sv"/><circle cx="${X(1)}" cy="${Y(1)}" r="10" class="sv"/>`
      + tx(X(2) + 5, Y(2.7), "x₁ = 2", { c: "fig-sub" }) + ln(X(1), Y(-0.5), X(3), Y(-0.5), "fig-arrow", true) + tx(X(2), Y(-0.5) - 6, T("marj 2", "margin 2"), { a: "middle", c: "fig-sub" }) }),
    cap: T("Halkalı noktalar destek vektörleridir. Sınır x₁ − 2 = 0, yani w = (1, 0) ve b = −2; destek doğruları x₁ = 1 ve x₁ = 3'tür.", "The ringed points are the support vectors. The boundary is x₁ − 2 = 0, so w = (1, 0) and b = −2; the supporting lines are x₁ = 1 and x₁ = 3.") },
  { f: [R`z_1 = x_1 - x_2 + 1, \quad z_2 = 2x_1 + x_2 - 4, \quad h_j = \mathrm{ReLU}(z_j)`, R`\hat y = v_1 h_1 + v_2 h_2 + c, \qquad \frac{\partial L}{\partial v_2} = (\hat y - y)\, h_2`],
    sym: T("L = ½(ŷ − y)² olduğu için ∂L/∂ŷ = ŷ − y'dir. ŷ, v₂'ye h₂ ile çarpılmış olarak bağlıdır, bu yüzden ∂ŷ/∂v₂ = h₂'dir. Bir çıkış ağırlığının gradyanı her zaman “çıkışın hatası × o ağırlığın taşıdığı değer”dir.", "Since L = ½(ŷ − y)², ∂L/∂ŷ = ŷ − y. ŷ depends on v₂ through the product v₂h₂, so ∂ŷ/∂v₂ = h₂. The gradient of an output weight is always the output's error times the value that the weight carries."),
    fig: () => netFig([[["x₁", "1"], ["x₂", "3"]], [["h₁", "0"], ["h₂", "1", "fig-box2"]], [["ŷ", "1", "fig-box3"]]],
      [[0, 0, 0, "1"], [0, 1, 0, "−1"], [0, 0, 1, "2"], [0, 1, 1, "1"], [1, 0, 0, "v₁ = 1"], [1, 1, 0, "v₂ = 2"]], T("2-2-1 ağı", "2-2-1 network")),
    cap: T("x = (1, 3) için ileri yayılım. z₁ = −1 olduğu için h₁ = 0; z₂ = 1 olduğu için h₂ = 1. ŷ = 0 + 2 − 1 = 1, hata ŷ − y = −2.", "The forward pass for x = (1, 3). z₁ = −1, so h₁ = 0; z₂ = 1, so h₂ = 1. ŷ = 0 + 2 − 1 = 1 and the error is ŷ − y = −2.") },
  { f: [R`\frac{\partial L}{\partial w_{21}} = \underbrace{(\hat y - y)}_{\delta_{\text{out}}} \cdot v_2 \cdot \mathrm{ReLU}'(z_2) \cdot x_1`, R`\delta_j = \delta_{\text{out}} \cdot v_j \cdot \mathrm{ReLU}'(z_j), \qquad \frac{\partial L}{\partial w_{ji}} = \delta_j \cdot x_i`],
    sym: T("\\(\\delta_{\\text{out}}\\) çıkışın hatası, \\(\\delta_{j}\\) j'inci gizli birimin hatasıdır. Hata çıkıştan geriye, birimi çıkışa bağlayan ağırlıkla (\\(v_{j}\\)) ve birimin kendi türeviyle (ReLU′) çarpılarak akar. ReLU′(z) z > 0 iken 1, z < 0 iken 0'dır; kapalı bir birime giden ağırlıklar bu örnekte hiç öğrenmez.", "\\(\\delta_{\\text{out}}\\) is the output's error and \\(\\delta_{j}\\) the error of hidden unit j. The error flows back from the output, multiplied by the weight that joins the unit to the output (\\(v_{j}\\)) and by the unit's own derivative (ReLU′). ReLU′(z) is 1 when z > 0 and 0 when z < 0; the weights into a switched-off unit learn nothing from this example."),
    note: T("Sayılarla: \\(\\delta_{\\text{out}}\\) = −2; δ₂ = −2 · 2 · 1 = −4, ∂L/∂w₂₁ = −4 · x₁ = −4; δ₁ = −2 · 1 · 0 = 0, ∂L/∂w₁₁ = 0.", "With numbers: \\(\\delta_{\\text{out}}\\) = −2; δ₂ = −2 · 2 · 1 = −4, so ∂L/∂w₂₁ = −4 · x₁ = −4; δ₁ = −2 · 1 · 0 = 0, so ∂L/∂w₁₁ = 0.") },
  { f: [R`\text{atama: } c(x) = \arg\min_j \lVert x - \mu_j \rVert, \qquad \text{güncelleme: } \mu_j = \frac{1}{|C_j|}\sum_{x \in C_j} x`.replace("atama", L("atama", "assign")).replace("güncelleme", L("güncelleme", "update"))],
    sym: T("Uzaklıkları karşılaştırırken karekök almanız gerekmez; kareler aynı sırayı verir. Ortalama, x ve y koordinatları için ayrı ayrı alınır.", "To compare distances you do not need the square root; the squares give the same order. The mean is taken separately for the x and y coordinates."),
    fig: () => plane({ xlim: [0, 6], ylim: [0, 6], H: 260, label: T("k-ortalamalar", "k-means"), draw: (X, Y) => [[0, 0, 1], [2, 0, 1], [1, 3, 1], [3, 3, 2], [5, 4, 2], [6, 5, 2], [4, 6, 2]].map(([x, y, c]) => dot(X(x), Y(y), c === 1 ? "pt-pos" : "pt-neg", 6)).join("")
      + `<path d="M${X(0)},${Y(0)} m0,-9 l7,12 h-14 z" class="fig-box"/><path d="M${X(5)},${Y(5)} m0,-9 l7,12 h-14 z" class="fig-box"/>`
      + `<path d="M${X(1)},${Y(1)} m0,-9 l7,12 h-14 z" class="pt-q"/><path d="M${X(4.5)},${Y(4.5)} m0,-9 l7,12 h-14 z" class="pt-q"/>`
      + tx(X(1) + 10, Y(1) + 4, "μ₁ = (1, 1)", { c: "fig-sub" }) + tx(X(4.5) - 10, Y(4.5) + 18, "μ₂ = (4.5, 4.5)", { a: "end", c: "fig-sub" }) }),
    cap: T("Mavi noktalar μ₁'e, kırmızılar μ₂'ye atanır. Gri üçgenler eski merkezler (0, 0) ve (5, 5), renkli üçgenler yeni merkezlerdir.", "The blue points go to μ₁ and the red ones to μ₂. The grey triangles are the old centres (0, 0) and (5, 5), the coloured triangles the new ones.") },
  { f: [R`d_{\text{tek}}(A, B) = \min_{a \in A,\, b \in B} |a - b|, \qquad d_{\text{tam}}(A, B) = \max_{a \in A,\, b \in B} |a - b|`.replace(/tek/, L("tek", "single")).replace(/tam/, L("tam", "complete"))],
    sym: T("Her adımda kümeler arası uzaklıkların en küçüğü bulunur ve o iki küme birleşir; birleşmenin yüksekliği bu uzaklıktır. Tek bağlantı en yakın, tam bağlantı en uzak iki üyeye bakar.", "At every step the smallest distance between clusters is found and those two clusters merge; the height of the merge is that distance. Single linkage looks at the two closest members, complete linkage at the two farthest."),
    fig: () => {
      const X = (v) => 30 + v * 26, Y = (hh) => 150 - hh * 24;
      const link = (x1, y1, x2, y2, y) => `<path d="M${x1},${y1} V${y} H${x2} V${y2}" class="fig-arrow" fill="none"/>`;
      let s = [0, 1, 4, 9, 11].map((v) => dot(X(v), 150, "pt-pos", 5) + tx(X(v), 168, v, { a: "middle", c: "fig-sub" })).join("");
      s += link(X(0), 150, X(1), 150, Y(1)) + tx(X(0.8), Y(1) - 4, "1", { a: "middle", c: "fig-sub" });
      s += link(X(9), 150, X(11), 150, Y(2)) + tx(X(10.6), Y(2) - 4, "2", { a: "middle", c: "fig-sub" });
      s += link(X(0.5), Y(1), X(4), 150, Y(3)) + tx(X(3.3), Y(3) - 4, "3", { a: "middle", c: "fig-sub" });
      s += link(X(2.2), Y(3), X(10), Y(2), Y(5)) + tx(X(6), Y(5) - 4, "5", { a: "middle", c: "fig-sub" });
      return svg(340, 176, s, T("Tek bağlantılı dendrogram", "Single-linkage dendrogram"));
    },
    cap: T("Tek bağlantıyla dendrogram: birleşmeler 1, 2, 3 ve 5 yüksekliğinde. Tam bağlantıda üçüncü birleşme 4'te olur, çünkü 4'ün {0, 1}'e en uzak üye uzaklığı 4'tür.", "The single-linkage dendrogram: the merges are at heights 1, 2, 3 and 5. With complete linkage the third merge is at 4, because the farthest-member distance from 4 to {0, 1} is 4.") },
  { f: [R`\text{skor}(c) = P(c) \prod_j P(x_j \mid c), \qquad P(c \mid x) = \frac{\text{skor}(c)}{\sum_{c'} \text{skor}(c')}`.replaceAll("skor", L("skor", "score"))],
    sym: T("P(c) sınıfın önsel olasılığı (4/8 = 1/2), P(\\(x_{j}\\) | c) o sınıfta j'inci özniteliğin görülme oranıdır. “Naive” varsayım, sınıf bilindiğinde özniteliklerin bağımsız olmasıdır; bu yüzden olasılıklar çarpılır. Olasılığa çevirmek için her skor, skorların toplamına bölünür.", "P(c) is the prior of the class (4/8 = 1/2) and P(\\(x_{j}\\) | c) the share of class c in which feature j appears. The naive assumption is that the features are independent once the class is known, so the probabilities are multiplied. To get a probability, each score is divided by the sum of the scores."),
    note: T("Spam: 1/2 · 3/4 · 2/4 = 3/16. Normal: 1/2 · 1/4 · 2/4 = 1/16. Olasılık 3/16 ÷ 4/16 = 3/4.", "Spam: 1/2 · 3/4 · 2/4 = 3/16. Normal: 1/2 · 1/4 · 2/4 = 1/16. The probability is 3/16 ÷ 4/16 = 3/4.") },
  { f: [R`\text{AUC} = \frac{\#\{(\text{pozitif}, \text{negatif}) : s_+ > s_-\}}{P \cdot N}`.replace("pozitif", L("pozitif", "positive")).replace("negatif", L("negatif", "negative")), R`\text{Accuracy} = \frac{\mathrm{TP} + \mathrm{TN}}{n}`],
    sym: T("s₊ bir pozitifin, s₋ bir negatifin skorudur; P pozitif, N negatif örnek sayısıdır. AUC, rastgele seçilen bir pozitifin rastgele seçilen bir negatiften yüksek skor alma olasılığıdır.", "s₊ is the score of a positive and s₋ the score of a negative; P and N are the numbers of positive and negative examples. The AUC is the probability that a random positive scores higher than a random negative."),
    fig: () => numberLine({ lo: 0, hi: 10, pts: [[9, "+"], [6, "+"], [4, "+"], [7, "−"], [3, "−"]].map(([v, c]) => ({ v, c: c === "+" ? "pt-pos" : "pt-neg", lab: `0.${v}` })), marks: [{ v: 5, lab: T("eşik 0.5", "threshold 0.5") }], H: 100, label: T("Skorlar", "Scores") }),
    cap: T("Skorlar 10 ile çarpılmış bir doğru üzerinde: mavi pozitifler, kırmızı negatifler. Eşiğin sağındakiler pozitif denir: 0.9 ve 0.6 doğru (TP), 0.7 yanlış (FP); solda 0.3 doğru (TN), 0.4 kaçırılmış (FN).", "The scores on a line, times 10: blue are positives, red negatives. Everything right of the threshold is called positive: 0.9 and 0.6 are right (TP), 0.7 is wrong (FP); on the left 0.3 is right (TN) and 0.4 is missed (FN).") },
  { f: [R`\text{çıkış boyutu} = \Big\lfloor \frac{n + 2p - k}{s} \Big\rfloor + 1, \qquad \text{parametre} = (k_h \cdot k_w \cdot C_{\text{giriş}} + 1) \cdot C_{\text{çıkış}}`.replace("çıkış boyutu", L("çıkış boyutu", "output size")).replace("parametre", L("parametre", "parameters")).replace("giriş", L("giriş", "in")).replace("çıkış}", L("çıkış}", "out}"))],
    sym: T("Evrişimde çıkışın kanal sayısı filtre sayısına eşittir. Havuzlama yüksekliği ve genişliği küçültür, kanal sayısını değiştirmez ve parametresi yoktur. Bir filtrenin derinliği girdinin kanal sayısına eşittir; +1 filtrenin bias'ıdır.", "In a convolution the number of output channels equals the number of filters. Pooling shrinks the height and width, leaves the channels alone and has no parameters. A filter is as deep as the input has channels; the +1 is the filter's bias."),
    fig: () => pipeline([["28 × 28 × 1", T("girdi", "input")], ["26 × 26 × 6", T("evrişim 3 × 3, 6 filtre", "conv 3 × 3, 6 filters")], ["13 × 13 × 6", T("havuzlama 2 × 2, adım 2", "pool 2 × 2, stride 2")]], T("Boyutlar", "Shapes")),
    cap: T("Her kutu yükseklik × genişlik × kanal gösterir.", "Each box shows height × width × channels.") },
];

// upright acronyms (TP, FN, MSE …) outside \text{…}; KaTeX would set them as products of italic letters
const acr = (tex) => tex.split(/(\\text\{[^{}]*\})/).map((p, i) => (i % 2 ? p : p.replace(/(?<![\\A-Za-z])(TP|TN|FP|FN|FPR|TPR|IG|MSE)(?![A-Za-z])/g, "\\mathrm{$1}"))).join("");

/** The HTML of one solution box (TeX still inside; the caller typesets it). */
export function solHtml(s) {
  return [
    `<p class="qb-sol-h">${L("Çözüm yolu", "How to solve it")}</p>`,
    // each \\qquad separates two formulas; on separate lines they never wrap in the middle of a fraction
    s.f ? `<div class="formula">${s.f.flatMap((x) => x.split(/\s*\\qquad\s*/)).map((x) => `\\[${acr(x).replace(/,\s*$/, "")}\\]`).join("")}</div>` : "",
    s.sym ? `<p class="formula-legend"><b>${L("Burada:", "Here:")}</b> ${s.sym}</p>` : "",
    s.table ? `<div class="table-wrap">${s.table}</div>` : "",
    s.fig ? `<figure class="fig qb-fig">${s.fig()}${s.cap ? `<figcaption>${s.cap}</figcaption>` : ""}</figure>` : "",
    s.note ? `<p class="qb-note">${s.note}</p>` : "",
  ].join("");
}

/** Line chart of a few series over integer x positions (validation curves and the like). */
function chart({ xs, series, ylim, ylab, xlab, hl, label, H = 210 }) {
  const W = 340, pl = 40, pr = 14, pt = 14, pb = 38;
  const X = (i) => pl + (i / (xs.length - 1)) * (W - pl - pr), Y = (v) => H - pb - ((v - ylim[0]) / (ylim[1] - ylim[0])) * (H - pt - pb);
  let s = ln(pl, Y(ylim[0]), W - pr, Y(ylim[0]), "fig-arrow") + ln(pl, Y(ylim[0]), pl, pt, "fig-arrow");
  xs.forEach((x, i) => { s += tx(X(i), H - pb + 15, x, { a: "middle", c: "fig-sub" }); });
  [ylim[0], (ylim[0] + ylim[1]) / 2, ylim[1]].forEach((v) => { s += ln(pl, Y(v), W - pr, Y(v), "fig-grid") + tx(pl - 6, Y(v) + 4, +v.toFixed(2), { a: "end", c: "fig-sub" }); });
  if (hl != null) s += `<rect x="${X(hl) - 12}" y="${pt}" width="24" height="${H - pt - pb}" class="region-pos"/>`;
  series.forEach(({ v, cls, name }, k) => {
    s += `<path d="${v.map((y, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(y).toFixed(1)}`).join("")}" class="${cls}"/>` + v.map((y, i) => dot(X(i), Y(y), cls === "curve1" ? "pt-pos" : "pt-neg", 3.5)).join("");
    s += rect(pl + 8 + k * 130, pt + 2, 12, 4, cls === "curve1" ? "pt-pos" : "pt-neg", 1) + tx(pl + 24 + k * 130, pt + 8, name, { c: "fig-sub" });
  });
  s += tx((pl + W - pr) / 2, H - 6, xlab, { a: "middle", c: "fig-sub" });
  return svg(W, H, s, label || ylab);
}

// ---------------------------------------------------------------- B: tables and code (one entry per group of READ)
export const SOL_READ = [
  { f: [R`\text{CV} = \frac{1}{k}\sum_{i=1}^{k} \text{skor}_i`.replace("skor", L("skor", "score"))],
    sym: T("k kat sayısı, skorᵢ i'inci katın doğrulama skorudur. Her kat bir kez doğrulama kümesi olur. Karar tek bir kata göre değil, bütün katların ortalamasına göre verilir; tek kattaki yüksek değer şans olabilir.", "k is the number of folds and scoreᵢ the validation score of fold i. Every fold is the validation set once. The decision follows the mean over all folds, not a single fold; one high fold may be luck.") },
  { sym: T("C, SVM'de marj ihlallerinin cezasıdır. Küçük C geniş marja ve basit sınıra, yani eksik uyuma; büyük C ihlalleri ağır cezalandırdığı için karmaşık sınıra, yani aşırı uyuma götürür. Doğrulama skoru bu yüzden ortada bir yerde en büyük olur.", "C is the SVM's penalty for margin violations. A small C gives a wide margin and a simple boundary, so underfitting; a large C punishes violations heavily and gives a complex boundary, so overfitting. That is why the validation score peaks somewhere in the middle."),
    fig: () => chart({ xs: ["0.01", "0.1", "1", "10", "100"], series: [{ v: [0.71, 0.83, 0.86, 0.84, 0.8], cls: "curve1", name: T("doğrulama skoru", "validation score") }], ylim: [0.7, 0.9], xlab: "C", hl: 2, label: T("Izgara araması", "Grid search") }),
    cap: T("Doğrulama skoru C = 1'de en büyük (gölgeli sütun).", "The validation score peaks at C = 1 (the shaded column).") },
  { sym: T("Sabır P: doğrulama kaybı art arda P epoch boyunca o ana kadarki en iyi değerin altına inmezse eğitim durur. Yeni bir en iyi değer gelince bekleme sayacı sıfırlanır. Durunca en iyi epoch'un ağırlıkları geri yüklenir.", "Patience P: training stops when the validation loss fails to go below the best value so far for P epochs in a row. A new best value resets the waiting counter. On stopping, the weights of the best epoch are restored."),
    fig: () => chart({ xs: [1, 2, 3, 4, 5, 6, 7, 8], series: [{ v: [0.9, 0.7, 0.6, 0.55, 0.57, 0.54, 0.58, 0.6], cls: "curve2", name: T("doğrulama kaybı", "validation loss") }], ylim: [0.5, 0.9], xlab: "epoch", hl: 5, label: T("Erken durdurma", "Early stopping") }),
    cap: T("En düşük kayıp 6. epoch'ta (gölgeli). 7 ve 8 daha kötü: iki epoch bekleme dolar, eğitim durur ve 6. epoch'un ağırlıkları geri gelir.", "The lowest loss is at epoch 6 (shaded). Epochs 7 and 8 are worse: two epochs of waiting run out, training stops and the weights of epoch 6 come back.") },
  { f: [R`w \leftarrow w - \eta\, \nabla L(w)`],
    sym: T("η öğrenme oranıdır, yani her adımda gradyan yönünde ne kadar gidileceği. Çok küçük η ile kayıp çok yavaş düşer; çok büyük η ile her adım en düşük noktanın ötesine sıçrar, kayıp büyür ve sonunda sayı taşar (nan).", "η is the learning rate, how far each step goes along the gradient. With a very small η the loss falls very slowly; with a very large η every step jumps past the minimum, the loss grows and finally the numbers overflow (nan)."),
    fig: () => chart({ xs: [1, 2, 3, 4], series: [{ v: [2.3, 2.29, 2.28, 2.27], cls: "curve2", name: "η = 0.001" }, { v: [2.3, 1.1, 0.6, 0.41], cls: "curve1", name: "η = 0.1" }], ylim: [0, 2.5], xlab: "epoch", label: T("Öğrenme oranı", "Learning rate") }),
    cap: T("η = 0.1 hızla düşüyor, η = 0.001 neredeyse düz. η = 5 grafiğe sığmıyor: kayıp 41'e çıkıp nan oluyor.", "η = 0.1 falls quickly and η = 0.001 is almost flat. η = 5 does not fit on the chart: its loss climbs to 41 and becomes nan.") },
  { sym: T("Aşırı uyum (yüksek varyans): eğitim skoru yüksek, test skoru belirgin biçimde düşük; model eğitim verisini ezberlemiştir. Eksik uyum (yüksek yanlılık): iki skor da düşük ve birbirine yakın; model veriyi temsil edecek kadar esnek değildir. İyi bir model iki skoru da yüksek ve yakın tutar.", "Overfitting (high variance): the training score is high and the test score clearly lower; the model has memorized the training data. Underfitting (high bias): both scores are low and close together; the model is not flexible enough for the data. A good model keeps both scores high and close."),
    table: T(`<table class="simple"><thead><tr><th>Model</th><th>Eğitim − test</th><th>Tanı</th></tr></thead><tbody><tr><th>A</th><td>2</td><td>ikisi de düşük: eksik uyum</td></tr><tr><th>B</th><td>27</td><td>büyük fark: aşırı uyum</td></tr><tr><th>C</th><td>2</td><td>ikisi de yüksek: iyi</td></tr></tbody></table>`, `<table class="simple"><thead><tr><th>Model</th><th>Training − test</th><th>Diagnosis</th></tr></thead><tbody><tr><th>A</th><td>2</td><td>both low: underfitting</td></tr><tr><th>B</th><td>27</td><td>large gap: overfitting</td></tr><tr><th>C</th><td>2</td><td>both high: good</td></tr></tbody></table>`) },
  { f: [R`P(\text{bir örnek seçilmez}) = \Big(1 - \frac{1}{n}\Big)^n \approx e^{-1} \approx 0.368`.replace("bir örnek seçilmez", L("bir örnek seçilmez", "an example is not drawn"))],
    sym: T("Bootstrap örneklemi n örnekten yerine koyarak n çekilişle oluşur; bazı örnekler iki kez gelir, bazıları hiç gelmez. Bir ağacın örnekleminde olmayan örnekler o ağaç için torba dışıdır (out-of-bag) ve o ağacın bu örnekler üzerindeki tahmini bir doğrulama ölçüsü gibi kullanılır. Ortalama olarak örneklerin yaklaşık üçte biri torba dışında kalır.", "A bootstrap sample is made of n draws with replacement from n examples; some examples come twice and some never. The examples missing from a tree's sample are out-of-bag for that tree, and the tree's predictions on them work like a validation measure. On average about a third of the examples stay out of the bag.") },
  { f: [R`d_{\text{tek}}(A, B) = \min_{a \in A,\, b \in B} d(a, b)`.replace("tek", L("tek", "single"))],
    sym: T("Bir birleşmeden sonra yeni kümenin öteki kümelere uzaklığı, iki eski kümenin uzaklıklarının küçüğüdür. Tabloda B ve C birleşince {B, C}'nin A'ya uzaklığı min(4, 7) = 4, D'ye uzaklığı min(8, 6) = 6 olur.", "After a merge, the distance of the new cluster to every other cluster is the smaller of the two old distances. When B and C merge in the table, {B, C} is min(4, 7) = 4 from A and min(8, 6) = 6 from D."),
    fig: () => {
      const X = { A: 60, B: 140, C: 210, D: 290 }, Y = (hh) => 150 - hh * 20;
      const link = (x1, y1, x2, y2, y) => `<path d="M${x1},${y1} V${y} H${x2} V${y2}" class="fig-arrow" fill="none"/>`;
      let s = Object.entries(X).map(([k, x]) => dot(x, 150, "pt-pos", 5) + tx(x, 168, k, { a: "middle", c: "fig-sub" })).join("");
      s += link(X.B, 150, X.C, 150, Y(3)) + tx(X.C - 14, Y(3) - 4, "3", { c: "fig-sub" });
      s += link(X.A, 150, 175, Y(3), Y(4)) + tx(X.A + 6, Y(4) - 4, "4", { c: "fig-sub" });
      s += link(117, Y(4), X.D, 150, Y(6)) + tx(X.D - 14, Y(6) - 4, "6", { c: "fig-sub" });
      return svg(340, 176, s, T("Dendrogram", "Dendrogram"));
    },
    cap: T("Birleşmeler 3 (B ile C), 4 (A ile {B, C}) ve 6 (D ile geri kalanı) yüksekliğinde.", "The merges are at heights 3 (B with C), 4 (A with {B, C}) and 6 (D with the rest).") },
  { f: [R`\text{açıklanan pay} = \frac{\lambda_1 + \dots + \lambda_m}{\lambda_1 + \dots + \lambda_d}`.replace("açıklanan pay", L("açıklanan pay", "explained share"))],
    sym: T("λ'lar kovaryans matrisinin özdeğerleri, yani her temel bileşen yönündeki varyanstır. d boyut sayısı, m tutulan bileşen sayısıdır. Bileşenler büyükten küçüğe eklenir ve oran istenen eşiği geçtiği ilk m seçilir.", "The λ's are the eigenvalues of the covariance matrix, the variance along each principal direction. d is the number of dimensions and m the number of components kept. The components are added from the largest down, and the first m whose share passes the threshold is chosen."),
    fig: () => chart({ xs: [1, 2, 3, 4], series: [{ v: [0.5, 0.8, 0.95, 1], cls: "curve1", name: T("toplam pay", "cumulative share") }], ylim: [0.4, 1], xlab: T("bileşen sayısı", "number of components"), hl: 2, label: "PCA" }),
    cap: T("Birikimli pay: 0.5, 0.8, 0.95, 1. %90 çizgisini ilk geçen 3 bileşendir.", "The cumulative share is 0.5, 0.8, 0.95 and 1. The first to pass 90% is 3 components.") },
  { sym: T("Ölçekleyici, PCA, eksik değer doldurucu gibi her “fit” adımı yalnız eğitim kümesinden öğrenmelidir. Test kümesinin ortalaması ya da standart sapması eğitime girerse test skoru gerçekte olduğundan iyi görünür; buna veri sızıntısı denir. Doğru sıra: böl, ölçekleyiciyi eğitim kümesinde fit et, iki kümeyi de transform et.", "Every fit step, such as a scaler, PCA or an imputer, must learn from the training set only. If the mean or standard deviation of the test set enters training, the test score looks better than it really is; this is data leakage. The right order: split, fit the scaler on the training set, transform both sets.") },
  { f: [R`\text{Recall} = \frac{TP}{TP + FN}`],
    sym: T("Duyarlılık yalnız gerçekte pozitif olan örneklere bakar: bunların kaçını model pozitif bulmuş? Gerçekte negatif olan örnekler (FP ve TN) bu oranı etkilemez.", "Recall looks only at the examples that are really positive: how many of them did the model find? The real negatives (FP and TN) do not affect it."),
    table: T(`<table class="simple"><thead><tr><th>Sıra</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody><tr><th>y_true</th><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr><tr><th>y_pred</th><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td><td>1</td></tr><tr><th>tür</th><td>TP</td><td>TN</td><td>FN</td><td>TP</td><td>FP</td><td>TP</td></tr></tbody></table>`, `<table class="simple"><thead><tr><th>Position</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody><tr><th>y_true</th><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr><tr><th>y_pred</th><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td><td>1</td></tr><tr><th>type</th><td>TP</td><td>TN</td><td>FN</td><td>TP</td><td>FP</td><td>TP</td></tr></tbody></table>`),
    note: T("TP = 3, FN = 1, yani duyarlılık 3/4 = 0.75.", "TP = 3 and FN = 1, so the recall is 3/4 = 0.75.") },
  { sym: T("Tek öznitelikte uzaklık |x − 4|'tür. n_neighbors=3 en yakın üç eğitim noktasının çoğunluk sınıfını verir.", "With one feature the distance is |x − 4|. n_neighbors=3 gives the majority class of the three nearest training points."),
    fig: () => numberLine({ lo: 0, hi: 9, pts: [[0, 0], [1, 0], [5, 1], [6, 1], [9, 1]].map(([v, c]) => ({ v, c: c ? "pt-pos" : "pt-neg", lab: T(`sınıf ${c}`, `class ${c}`) })), marks: [{ v: 4, lab: T("sorgu 4", "query 4") }], H: 100, label: "kNN" }),
    cap: T("4'e en yakın üç nokta 5, 6 (sınıf 1) ve 1 (sınıf 0); çoğunluk 1. 9 ile 0 daha uzakta kalır.", "The three points nearest to 4 are 5 and 6 (class 1) and 1 (class 0); the majority is 1. 9 and 0 are farther away.") },
  { sym: T("export_text çıktısında her girinti bir derinlik düzeyidir. Bir örneği sınıflandırmak için kökten başlanır, her düğümde koşul denetlenir ve doğru olan dal izlenir; varılan yaprağın sınıfı tahmindir.", "In the export_text printout every indent is one level of depth. To classify an example you start at the root, check the condition at each node and follow the branch that holds; the class of the leaf you reach is the prediction."),
    fig: () => treeFig(["x2 ≤ 3.5 ?", T("evet: sol, hayır: sağ", "yes: left, no: right")], [["", "x1 ≤ 2.0 ?", T("evet A, hayır B", "yes A, no B")], ["", T("sınıf C", "class C"), "x2 > 3.5", true]], T("Karar ağacı", "Decision tree")),
    cap: T("Kök x2'ye bakar. x2 ≤ 3.5 ise x1'e göre A ya da B, değilse doğrudan C.", "The root looks at x2. If x2 ≤ 3.5, x1 decides between A and B; otherwise the answer is C.") },
  { f: [R`\text{çıkış boyutu} = \Big\lfloor \frac{n + 2p - k}{s} \Big\rfloor + 1`.replace("çıkış boyutu", L("çıkış boyutu", "output size"))],
    sym: T("PyTorch sırası (örnek sayısı, kanal, yükseklik, genişlik)'tir. nn.Conv2d(3, 8, ...) girdinin 3 kanalını 8 kanala çevirir. k = 3 ve p = 1 ile çıkış boyutu girdiyle aynı kalır (“same” dolgu).", "The PyTorch order is (batch, channels, height, width). nn.Conv2d(3, 8, ...) turns the input's 3 channels into 8. With k = 3 and p = 1 the output size equals the input size (“same” padding)."),
    fig: () => pipeline([["(16, 3, 32, 32)", T("girdi", "input")], ["(16, 8, 32, 32)", T("evrişim 3 × 3, p = 1", "conv 3 × 3, p = 1")]], T("Boyutlar", "Shapes")) },
  { f: [R`\text{nn.Linear}(a, b) \text{: } a \cdot b + b`.replace("nn.Linear", "nn.Linear")],
    sym: T("nn.Linear(a, b) a girdiyi b çıktıya bağlar: a · b ağırlık ve her çıktı için bir bias, yani b bias taşır. Etkinleştirme katmanlarının (ReLU gibi) parametresi yoktur.", "nn.Linear(a, b) joins a inputs to b outputs: a · b weights and one bias per output, so b biases. Activation layers such as ReLU have no parameters."),
    fig: () => pipeline([["8 → 4", "8 · 4 + 4 = 36"], ["ReLU", "0"], ["4 → 2", "4 · 2 + 2 = 10"]], T("Parametreler", "Parameters")),
    cap: T("Toplam 36 + 0 + 10 = 46.", "The total is 36 + 0 + 10 = 46.") },
];

// ---------------------------------------------------------------- practice final, section B (one entry per group of MOCK_B)
export const SOL_MOCK_B = [
  { sym: T("Derece arttıkça eğitim hatası hep düşer; doğrulama hatası önce düşer, sonra aşırı uyum başlayınca yükselir. Seçim doğrulama hatasının en küçük olduğu yerde yapılır.", "As the degree grows the training error always falls; the validation error falls at first and rises once overfitting begins. The choice is made where the validation error is smallest."),
    fig: () => chart({ xs: [1, 2, 5, 9], series: [{ v: [4, 1.1, 0.6, 0], cls: "curve1", name: T("eğitim", "training") }, { v: [4.2, 1.3, 1.9, 7.5], cls: "curve2", name: T("doğrulama", "validation") }], ylim: [0, 8], xlab: T("derece", "degree"), hl: 1, label: T("Model seçimi", "Model selection") }),
    cap: T("Doğrulama hatası derece 2'de en küçük (gölgeli).", "The validation error is smallest at degree 2 (shaded).") },
  { f: [R`x' = \frac{x - \min}{\max - \min} = \frac{6 - 2}{10 - 2} = 0.5`],
    sym: T("fit en küçük ve en büyük değeri yalnız verilen veriden öğrenir; transform bu iki sayıyı yeni değerlere uygular.", "fit learns the minimum and maximum from the given data only; transform applies those two numbers to new values.") },
  { sym: T("train_test_split önce test kümesini ayırır; cross_val_score yalnız kalan eğitim kümesini k kata böler.", "train_test_split first takes the test set away; cross_val_score splits only the remaining training set into k folds."),
    fig: () => pipeline([["200", T("bütün veri", "all data")], ["150 + 50", T("eğitim + test", "training + test")], ["5 × 30", T("katlar", "folds")]], T("Bölme", "Splitting")) },
  { f: [R`H(x) = \operatorname{sign}\Big(\sum_t \alpha_t\, h_t(x)\Big) = \operatorname{sign}(0.4 - 0.7 + 0.2)`],
    sym: T("hₜ(x) t'inci öğrenicinin tahmini (+1 ya da −1), αₜ onun oy gücüdür. Toplam pozitifse +1, negatifse −1 tahmin edilir; oy sayısı değil ağırlıklı toplam karar verir.", "hₜ(x) is learner t's prediction (+1 or −1) and αₜ its vote. A positive sum predicts +1 and a negative sum −1; the weighted sum decides, not the number of votes.") },
  { f: [R`\Big\lfloor \frac{28 + 0 - 5}{1} \Big\rfloor + 1 = 24, \qquad \Big\lfloor \frac{24 - 2}{2} \Big\rfloor + 1 = 12`],
    sym: T("nn.Conv2d(1, 6, kernel_size=5) 1 kanalı 6 kanala çevirir, dolgu vermediği için p = 0'dır. nn.MaxPool2d(2) 2 × 2 pencere ve adım 2 kullanır.", "nn.Conv2d(1, 6, kernel_size=5) turns 1 channel into 6 and, with no padding given, p = 0. nn.MaxPool2d(2) uses a 2 × 2 window with stride 2."),
    fig: () => pipeline([["(8, 1, 28, 28)", T("girdi", "input")], ["(8, 6, 24, 24)", T("evrişim 5 × 5", "conv 5 × 5")], ["(8, 6, 12, 12)", T("havuzlama", "pooling")]], T("Boyutlar", "Shapes")) },
  { sym: T("scikit-learn'de cm[i][j], gerçek sınıfı i olup j tahmin edilen örneklerin sayısıdır. İkili durumda cm[0][0] = TN, cm[0][1] = FP, cm[1][0] = FN, cm[1][1] = TP.", "In scikit-learn cm[i][j] counts the examples whose true class is i and predicted class is j. In the binary case cm[0][0] = TN, cm[0][1] = FP, cm[1][0] = FN and cm[1][1] = TP."),
    fig: () => svg(340, 130, rect(110, 20, 100, 44, "fig-box", 0) + rect(210, 20, 100, 44, "fig-box3", 0) + rect(110, 64, 100, 44, "fig-box", 0) + rect(210, 64, 100, 44, "fig-box", 0)
      + tx(160, 14, T("tahmin 0", "predicted 0"), { a: "middle", c: "fig-sub" }) + tx(260, 14, T("tahmin 1", "predicted 1"), { a: "middle", c: "fig-sub" }) + tx(102, 46, T("gerçek 0", "true 0"), { a: "end", c: "fig-sub" }) + tx(102, 90, T("gerçek 1", "true 1"), { a: "end", c: "fig-sub" })
      + tx(160, 46, "TN = 1", { a: "middle" }) + tx(260, 46, "FP = 2", { a: "middle" }) + tx(160, 90, "FN = 1", { a: "middle" }) + tx(260, 90, "TP = 3", { a: "middle" }) + tx(210, 125, "cm[0][1]", { a: "middle", c: "fig-sub" }), T("Karışıklık matrisi", "Confusion matrix")),
    cap: T("cm[0][1] birinci satır ikinci sütundur: gerçekte 0, tahmin 1, yani yanlış pozitif.", "cm[0][1] is the first row, second column: really 0, predicted 1, so a false positive.") },
];

// ---------------------------------------------------------------- term lists: what every asked term means
// keyed by the English name in the list; the explanation opens under the question once it is checked
export const TERM_WHY = {
  "overfitting": T("Aşırı uyum (overfitting): model eğitim verisini, gürültüsüyle birlikte ezberler. İşareti eğitim skorunun yüksek, test skorunun belirgin biçimde düşük olmasıdır (burada %99'a karşı %70). Varyans yüksektir.", "Overfitting: the model memorizes the training data, noise included. Its sign is a high training score with a clearly lower test score (here 99% against 70%). The variance is high."),
  "underfitting": T("Eksik uyum (underfitting): modelin biçimi gerçek ilişkiyi temsil edemeyecek kadar basittir. İki hata da yüksek ve birbirine yakındır. Yanlılık (bias) yüksektir.", "Underfitting: the model's form is too simple to represent the real relationship. Both errors are high and close together. The bias is high."),
  "one-hot encoding": T("One-hot kodlama: k değerli bir kategori k ikili sütuna açılır, örneğin {kırmızı, yeşil, mavi} için yeşil = (0, 1, 0). Kategorilere sahte bir sıra (1 < 2 < 3) yüklenmez.", "One-hot encoding: a category with k values becomes k binary columns, for example green = (0, 1, 0) for {red, green, blue}. No false order (1 < 2 < 3) is put on the categories."),
  "data leakage": T("Veri sızıntısı (data leakage): test kümesinin bilgisi eğitime karışır ve test skoru gerçekte olduğundan iyi görünür. Doğru sıra: önce böl, ölçekleyiciyi yalnız eğitim kümesinde fit et.", "Data leakage: information from the test set gets into training and the test score looks better than it really is. The right order: split first, then fit the scaler on the training set only."),
  "cross-validation": T("Çapraz doğrulama: veri k kata bölünür, her kat bir kez doğrulama kümesi olur ve skorların ortalaması alınır: \\(\\text{CV} = \\frac{1}{k}\\sum_{i=1}^{k} \\text{skor}_i\\).", "Cross-validation: the data is split into k folds, each fold is the validation set once and the scores are averaged: \\(\\text{CV} = \\frac{1}{k}\\sum_{i=1}^{k} \\text{score}_i\\)."),
  "hyperparameter": T("Hiperparametre: eğitimden önce seçilen, veriden öğrenilmeyen ayar (k, ağaç derinliği, öğrenme oranı η, C, λ). Değeri doğrulama kümesinde ya da çapraz doğrulamayla seçilir. Ağırlıklar ise eğitimde öğrenilen parametrelerdir.", "Hyperparameter: a setting chosen before training and not learned from the data (k, tree depth, learning rate η, C, λ). Its value is chosen on a validation set or with cross-validation. The weights, by contrast, are parameters learned in training."),
  "curse of dimensionality": T("Boyut laneti: boyut arttıkça uzay hızla büyür, noktalar seyrekleşir ve en yakın ile en uzak komşunun uzaklıkları birbirine yaklaşır. Uzaklığa dayalı kNN bundan en çok etkilenen yöntemdir.", "Curse of dimensionality: as the number of dimensions grows, the space grows fast, points become sparse and the distances to the nearest and farthest neighbours become nearly equal. Distance-based kNN suffers from it the most."),
  "bagging": T("Torbalama (bagging, bootstrap aggregating): her model ayrı bir bootstrap örnekleminde eğitilir ve tahminler oylamayla ya da ortalamayla birleştirilir. Çoğunlukla varyansı azaltır.", "Bagging (bootstrap aggregating): each model is trained on its own bootstrap sample and the predictions are combined by a vote or a mean. It mainly reduces variance."),
  "out-of-bag error": T("Torba dışı (OOB) hata: bir bootstrap örneklemi örneklerin ortalama yaklaşık %37'sini \\(\\big((1 - 1/n)^n \\approx e^{-1}\\big)\\) dışarıda bırakır. Her örneği yalnız onu görmemiş ağaçlar değerlendirir; ayrı bir doğrulama kümesine gerek kalmaz.", "Out-of-bag (OOB) error: a bootstrap sample leaves out about 37% of the examples on average \\(\\big((1 - 1/n)^n \\approx e^{-1}\\big)\\). Each example is judged only by the trees that did not see it, so no separate validation set is needed."),
  "boosting": T("Artırma (boosting): zayıf öğreniciler sırayla eğitilir; her biri öncekilerin hatalarına odaklanır (AdaBoost'ta yanlış örneklerin ağırlığı artar). Çoğunlukla yanlılığı azaltır.", "Boosting: weak learners are trained one after another, each focusing on the earlier ones' mistakes (in AdaBoost the weights of the wrong examples grow). It mainly reduces bias."),
  "support vector": T("Destek vektörü: marjın üzerinde ya da içinde kalan örnektir; sert marjda \\(y_i(w \\cdot x_i + b) = 1\\) olur ve \\(\\alpha_i > 0\\)'dır. Öteki örnekler silinse sınır değişmez.", "Support vector: an example on or inside the margin; with a hard margin \\(y_i(w \\cdot x_i + b) = 1\\) and \\(\\alpha_i > 0\\). Removing the other examples would not change the boundary."),
  "kernel trick": T("Çekirdek hilesi: \\(K(x, z) = \\phi(x) \\cdot \\phi(z)\\) eşitliği sayesinde, φ eşlemesini hiç hesaplamadan yüksek boyutlu uzaydaki iç çarpım bulunur. Örnek: RBF çekirdeği \\(K(x, z) = e^{-\\gamma \\lVert x - z \\rVert^2}\\).", "Kernel trick: since \\(K(x, z) = \\phi(x) \\cdot \\phi(z)\\), the dot product in the high-dimensional space is found without ever computing the mapping φ. Example: the RBF kernel \\(K(x, z) = e^{-\\gamma \\lVert x - z \\rVert^2}\\)."),
  "ReLU": T("ReLU: \\(\\mathrm{ReLU}(z) = \\max(0, z)\\). Türevi z > 0'da 1, z < 0'da 0'dır; pozitif bölgede gradyan küçülmediği için derin ağlarda sigmoid'den daha iyi öğrenir.", "ReLU: \\(\\mathrm{ReLU}(z) = \\max(0, z)\\). Its derivative is 1 for z > 0 and 0 for z < 0; the gradient does not shrink in the positive region, so deep networks learn better with it than with the sigmoid."),
  "backpropagation": T("Geri yayılım: zincir kuralı çıkıştan geriye uygulanır. Çıkışın hatası \\(\\delta_{\\text{out}} = \\hat y - y\\), gizli birimin hatası \\(\\delta_j = \\delta_{\\text{out}}\\, v_j\\, g'(z_j)\\), bir ağırlığın gradyanı \\(\\delta_j x_i\\)'dir.", "Backpropagation: the chain rule is applied backwards from the output. The output error is \\(\\delta_{\\text{out}} = \\hat y - y\\), a hidden unit's error \\(\\delta_j = \\delta_{\\text{out}}\\, v_j\\, g'(z_j)\\) and a weight's gradient \\(\\delta_j x_i\\)."),
  "dropout": T("Seyreltme (dropout): eğitimde her birim p olasılıkla kapatılır, kalanlar \\(\\frac{1}{1 - p}\\) ile çarpılır; testte hiçbir birim kapatılmaz. Ağ tek bir birime dayanamaz, aşırı uyum azalır.", "Dropout: in training every unit is switched off with probability p and the rest are multiplied by \\(\\frac{1}{1 - p}\\); at test time nothing is switched off. The network cannot rely on a single unit, so overfitting drops."),
  "vanishing gradient": T("Kaybolan gradyan: geri yayılımda her katmanda türevle çarpılır; sigmoid'in türevi en çok \\(\\sigma'(z) \\le 0.25\\) olduğu için gradyan katman katman küçülür ve ilk katmanlar neredeyse öğrenmez. ReLU, BN ve iyi ilk değerler bunu hafifletir.", "Vanishing gradient: backpropagation multiplies by a derivative at every layer; the sigmoid's derivative is at most \\(\\sigma'(z) \\le 0.25\\), so the gradient shrinks layer by layer and the first layers hardly learn. ReLU, BN and good initial values ease it."),
  "early stopping": T("Erken durdurma: doğrulama kaybı art arda P epoch (sabır) en iyi değerini geçemezse eğitim durur ve en iyi epoch'un ağırlıkları geri yüklenir.", "Early stopping: training stops when the validation loss fails to beat its best value for P epochs in a row (the patience), and the weights of the best epoch are restored."),
  "batch size": T("Yığın boyutu (batch size): bir gradyan güncellemesinde kullanılan örnek sayısı. n örnek ve B yığın boyutuyla bir epoch \\(\\lceil n / B \\rceil\\) güncellemedir.", "Batch size: the number of examples used for one gradient update. With n examples and batch size B, one epoch is \\(\\lceil n / B \\rceil\\) updates."),
  "stride": T("Adım (stride): filtrenin her seferinde kaç hücre kaydığı. Çıkış boyutu \\(\\big\\lfloor \\frac{n + 2p - k}{s} \\big\\rfloor + 1\\) formülündeki s'dir; adım 2 çıkışı yaklaşık yarıya indirir.", "Stride: how many cells the filter moves each time. It is the s in the output size \\(\\big\\lfloor \\frac{n + 2p - k}{s} \\big\\rfloor + 1\\); stride 2 roughly halves the output."),
  "padding": T("Dolgu (padding): girdinin çevresine sıfır eklemek. Adım 1 iken \\(p = \\frac{k - 1}{2}\\) seçilirse çıkış girdiyle aynı boyda kalır (3 × 3 filtrede p = 1).", "Padding: adding zeros around the input. With stride 1, choosing \\(p = \\frac{k - 1}{2}\\) keeps the output the same size as the input (p = 1 for a 3 × 3 filter)."),
  "max pooling": T("Maksimum havuzlama: her pencereden en büyük değeri alır. Parametresi yoktur, kanal sayısını değiştirmez; 2 × 2 pencere ve adım 2 yüksekliği ve genişliği yarıya indirir.", "Max pooling: takes the largest value of every window. It has no parameters and does not change the number of channels; a 2 × 2 window with stride 2 halves the height and width."),
  "precision": T("Kesinlik (precision): \\(\\frac{\\mathrm{TP}}{\\mathrm{TP} + \\mathrm{FP}}\\), yani pozitif denenlerin ne kadarının gerçekten pozitif olduğu. Duyarlılıkla (recall) karıştırmayın: o gerçek pozitiflerin ne kadarının bulunduğudur.", "Precision: \\(\\frac{\\mathrm{TP}}{\\mathrm{TP} + \\mathrm{FP}}\\), the share of the predicted positives that are really positive. Do not confuse it with recall, the share of the real positives that are found."),
  "information gain": T("Bilgi kazancı: \\(IG = H(D) - \\sum_v \\frac{|D_v|}{|D|} H(D_v)\\), yani bölmeden önceki entropi eksi dalların ağırlıklı entropisi. ID3 en büyük kazancı veren özniteliği seçer.", "Information gain: \\(IG = H(D) - \\sum_v \\frac{|D_v|}{|D|} H(D_v)\\), the entropy before the split minus the weighted entropy of the branches. ID3 picks the feature with the largest gain."),
  "centroid": T("Merkez (centroid): bir kümenin noktalarının ortalaması, \\(\\mu_j = \\frac{1}{|C_j|} \\sum_{x \\in C_j} x\\). k-ortalamalar her yinelemede merkezleri bu ortalamaya taşır.", "Centroid: the mean of a cluster's points, \\(\\mu_j = \\frac{1}{|C_j|} \\sum_{x \\in C_j} x\\). k-means moves the centroids to this mean in every iteration."),
  "Laplace smoothing": T("Laplace düzeltmesi: \\(P(w \\mid c) = \\frac{\\text{sayı}(w, c) + 1}{\\text{toplam}(c) + |V|}\\). Hiç görülmemiş bir kelime bütün çarpımı 0 yapmaz.", "Laplace smoothing: \\(P(w \\mid c) = \\frac{\\text{count}(w, c) + 1}{\\text{total}(c) + |V|}\\). A word never seen does not turn the whole product into 0."),
  "class imbalance": T("Sınıf dengesizliği: bir sınıf verinin çoğunu oluşturur. Doğruluk yanıltıcı olur (hep çoğunluğu söyleyen model %95 alır); duyarlılık, kesinlik, F1 ya da AUC'ye bakılır, tabakalı bölme ve sınıf ağırlıkları kullanılır.", "Class imbalance: one class makes up most of the data. Accuracy becomes misleading (a model that always says the majority gets 95%); look at recall, precision, F1 or AUC, and use a stratified split and class weights."),
  "batch normalization": T("Yığın normalleştirme (BN): \\(\\hat x = \\frac{x - \\mu_B}{\\sqrt{\\sigma_B^2 + \\varepsilon}}\\), sonra \\(y = \\gamma \\hat x + \\beta\\). μ_B ve σ²_B mini yığının istatistikleridir; γ ve β öğrenilir (kanal başına 2 parametre).", "Batch normalization (BN): \\(\\hat x = \\frac{x - \\mu_B}{\\sqrt{\\sigma_B^2 + \\varepsilon}}\\), then \\(y = \\gamma \\hat x + \\beta\\). μ_B and σ²_B are the mini-batch statistics; γ and β are learned (2 parameters per channel)."),
  "regularization": T("Düzenlileştirme: kayba karmaşıklık cezası eklemek, \\(\\min_w L(w) + \\lambda\\, \\Omega(w)\\). L2 (ridge) \\(\\lambda \\sum_j w_j^2\\), L1 (lasso) \\(\\lambda \\sum_j |w_j|\\) kullanır. λ büyüdükçe model basitleşir.", "Regularization: adding a complexity penalty to the loss, \\(\\min_w L(w) + \\lambda\\, \\Omega(w)\\). L2 (ridge) uses \\(\\lambda \\sum_j w_j^2\\), L1 (lasso) \\(\\lambda \\sum_j |w_j|\\). As λ grows the model gets simpler."),
  "L1 regularization (lasso)": T("L1 düzenlileştirme (lasso): ceza \\(\\lambda \\sum_j |w_j|\\). Mutlak değerin sıfırdaki köşesi yüzünden bazı ağırlıklar tam 0 olur, yani öznitelik seçimi de yapılır. L2 ağırlıkları küçültür ama sıfırlamaz.", "L1 regularization (lasso): the penalty is \\(\\lambda \\sum_j |w_j|\\). Because the absolute value has a corner at zero, some weights become exactly 0, so it also selects features. L2 shrinks the weights but does not zero them."),
  "weight sharing": T("Ağırlık paylaşımı: bir evrişim filtresi görüntünün her konumunda aynı ağırlıklarla kullanılır. Bu yüzden parametre sayısı \\((k_h k_w C_{\\text{in}} + 1)\\, C_{\\text{out}}\\)'tur ve görüntü boyutuna bağlı değildir.", "Weight sharing: a convolution filter is used with the same weights at every position of the image. That is why the number of parameters is \\((k_h k_w C_{\\text{in}} + 1)\\, C_{\\text{out}}\\) and does not depend on the image size."),
  "stratified sampling": T("Tabakalı örnekleme: her parçada sınıf oranları bütün verideki gibi kalır. Dengesiz veride bir doğrulama katının azınlık sınıfından hiç örnek almamasını önler.", "Stratified sampling: every part keeps the class proportions of the whole data. With imbalanced data it keeps a validation fold from getting no examples of the minority class."),
  "momentum": T("Momentum: \\(v \\leftarrow \\beta v + \\nabla L\\), \\(\\theta \\leftarrow \\theta - \\eta v\\). Önceki adımların yönü birikir; aynı yöndeki adımlar hızlanır, zikzaklar söner.", "Momentum: \\(v \\leftarrow \\beta v + \\nabla L\\), \\(\\theta \\leftarrow \\theta - \\eta v\\). The direction of earlier steps builds up; steps in the same direction speed up and zigzags die down."),
  "silhouette coefficient": T("Siluet katsayısı: \\(s = \\frac{b - a}{\\max(a, b)}\\), a kendi kümesine, b en yakın öteki kümeye ortalama uzaklıktır. s ∈ [−1, 1]; 1'e yakın iyi kümelenmiş, negatif yanlış kümede demektir.", "Silhouette coefficient: \\(s = \\frac{b - a}{\\max(a, b)}\\), where a is the mean distance to its own cluster and b to the nearest other cluster. s ∈ [−1, 1]; close to 1 means well clustered, negative means in the wrong cluster."),
  "feature map": T("Öznitelik haritası: bir filtrenin bütün girdi üzerinde kaydırılmasıyla oluşan çıktı. Bir katmanın çıktı kanalı sayısı filtre sayısına, yani öznitelik haritası sayısına eşittir.", "Feature map: the output of one filter slid over the whole input. A layer's number of output channels equals its number of filters, which is its number of feature maps."),
};

// ---------------------------------------------------------------- automatic solution boxes for the non-numeric groups
const OPT_ROW = /<tr><th>([^<]*)<\/th><td>([\s\S]*?)<\/td><\/tr>/g;
const options = (table) => Object.fromEntries([...String(table || "").matchAll(OPT_ROW)].map((m) => [m[1], m[2]]));

/**
 * The part of a solution box built from the group's own data: the steps of an ordering in the right order as a flow
 * diagram, every matching with its option and reason, every word-bank sentence filled in, and every term with its
 * meaning. `first` is the number of the group's first question; `term(i)` names a list entry.
 */
export function autoSolHtml(g, first, term) {
  const opt = options(g.table);
  const it = g.items;
  // ordering: one box, the answer is a string of letters
  if (it.length === 1 && it[0].a.t && /^[A-Z]{3,}$/.test(it[0].a.t[0]) && Object.keys(opt).length >= 3) {
    const seq = it[0].a.t[0].split("");
    return `<p class="qb-sol-h">${L("Doğru sıra", "The right order")}</p><ol class="qb-flow">${seq.map((k) => `<li><span class="qb-key">${k}</span> ${opt[k] ?? ""}</li>`).join("")}</ol>`
      + (it[0].why ? `<p class="formula-legend"><b>${L("Neden bu sıra:", "Why this order:")}</b> ${it[0].why}</p>` : "");
  }
  // matching: every box is one letter of the options
  if (Object.keys(opt).length && it.every((x) => x.a.t && /^[A-Z]$/.test(x.a.t[0]))) {
    const used = new Set(it.map((x) => x.a.t[0]));
    const spare = Object.keys(opt).filter((k) => !used.has(k));
    return `<p class="qb-sol-h">${L("Eşleşmeler", "The matches")}</p><ol class="qb-pairs" start="${first}">${it.map((x) => `<li><span class="qb-q">${x.q}</span> <span class="qb-arrow" aria-hidden="true">→</span> <b><span class="qb-key">${x.a.t[0]}</span> ${opt[x.a.t[0]]}</b>${x.why ? `<span class="qb-r">${x.why}</span>` : ""}</li>`).join("")}</ol>`
      + (spare.length ? `<p class="small muted">${L("Kullanılmayan seçenek: ", "Option not used: ")}${spare.map((k) => `${k} (${String(opt[k]).replace(/\.$/, "")})`).join(", ")}.</p>` : "");
  }
  // word bank: put the word into the blank
  if (g.words) {
    return `<p class="qb-sol-h">${L("Doldurulmuş cümleler", "The sentences filled in")}</p><ol class="qb-pairs" start="${first}">${it.map((x) => `<li>${String(x.q).replace(/_{3,}/, `<b class="qb-fill">${term(x.a.term)}</b>`)}${x.why ? `<span class="qb-r">${x.why}</span>` : ""}</li>`).join("")}</ol>`;
  }
  // term list: every question with its term and meaning
  if (g.list) {
    return `<p class="qb-sol-h">${L("Terimler ve anlamları", "The terms and what they mean")}</p><ol class="qb-pairs" start="${first}">${it.map((x) => `<li><span class="qb-q">${x.q}</span> <span class="qb-arrow" aria-hidden="true">→</span> <b>${term(x.a.term)}</b>${x.why ? `<span class="qb-r">${x.why}</span>` : ""}</li>`).join("")}</ol>`;
  }
  return "";
}

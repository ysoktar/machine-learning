// Explanatory figures (static SVG drawn with the theme's colours). <div data-widget="fig" data-fig="entropy" data-caption="…">
import { h, L, button } from "./lib/ui.js";
import { lines } from "./lib/plot.js";
import * as ml from "./lib/ml.js";

const NS = "http://www.w3.org/2000/svg";
function svg(w, hgt, inner, label) {
  const el = document.createElementNS(NS, "svg");
  el.setAttribute("viewBox", `0 0 ${w} ${hgt}`);
  el.setAttribute("class", "plot fig-svg");
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", label || L("Şekil", "Figure"));
  el.innerHTML = inner;
  return el;
}
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" ${o.anchor ? `text-anchor="${o.anchor}"` : ""} class="${o.cls || "lab"}" ${o.size ? `style="font-size:${o.size}px"` : ""}>${s}</text>`;
const box = (x, y, w, hh, label, cls = "fig-box", sub = "") => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="8" class="${cls}"/>${T(x + w / 2, y + hh / 2 + (sub ? -2 : 4), label, { anchor: "middle" })}${sub ? T(x + w / 2, y + hh / 2 + 14, sub, { anchor: "middle", cls: "fig-sub" }) : ""}`;
const arrow = (x1, y1, x2, y2, cls = "fig-arrow") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="url(#ah)"/>`;
const DEFS = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fig-head"/></marker></defs>`;
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

export const FIG = {
  // ---------------------------------------------------------------- week 11
  kmeansit: () => {
    // one iteration per view, stepped with buttons, so the figure stays one panel wide
    const P = [[1, 1], [1.5, 2], [3, 4], [5, 7], [3.5, 5], [4.5, 5], [3.5, 4.5]], nm = "ABCDEFG";
    const stages = [
      { t: L("1. yineleme", "Iteration 1"), c: [[1, 1], [5, 7]], a: [0, 0, 0, 1, 1, 1, 1],
        say: L("Başlangıç merkezleri A(1, 1) ve D(5, 7). Her nokta en yakın merkeze atanır. C(3, 4) iki merkeze de eşit uzaklıktadır (kare uzaklık 13), bu yüzden kural gereği ilk kümeye gider.",
          "The initial centres are A(1, 1) and D(5, 7). Every point is assigned to the nearest centre. C(3, 4) is equally far from both centres (squared distance 13), so by the tie rule it goes to the first cluster.") },
      { t: L("2. yineleme", "Iteration 2"), c: [[1.83, 2.33], [4.13, 5.38]], a: [0, 0, 1, 1, 1, 1, 1],
        say: L("Merkezler kümelerinin ortalamasına taşınır: μ₁ = (1.83, 2.33), μ₂ = (4.13, 5.38). C'nin μ₁'e kare uzaklığı 4.14, μ₂'ye 3.16 olduğu için C ikinci kümeye geçer.",
          "The centres move to the means of their clusters: μ₁ = (1.83, 2.33), μ₂ = (4.13, 5.38). The squared distance of C is 4.14 to μ₁ and 3.16 to μ₂, so C switches to the second cluster.") },
      { t: L("3. yineleme", "Iteration 3"), c: [[1.25, 1.5], [3.9, 5.1]], a: [0, 0, 1, 1, 1, 1, 1],
        say: L("Merkezler yeniden hesaplanır: μ₁ = (1.25, 1.5), μ₂ = (3.9, 5.1). Hiçbir noktanın kümesi değişmez, bu yüzden algoritma durur.",
          "The centres are recomputed: μ₁ = (1.25, 1.5), μ₂ = (3.9, 5.1). No point changes cluster, so the algorithm stops.") },
    ];
    const S = 34, pw = 260;
    const draw = (st) => {
      const X = (v) => 22 + (v - 0.5) * S * 1.15, Y = (v) => 262 - (v - 0.3) * S;
      let s = `<rect x="2" y="2" width="${pw}" height="266" rx="8" class="fig-box2"/>`;
      // label offsets [dx, dy, anchor] chosen so no label sits under a ring or another point
      const off = { A: [10, -6], B: [10, -6], C: [-11, 4, "end"], D: [10, -6], E: [-11, -6, "end"], F: [10, 4], G: [10, 12] };
      P.forEach((p, i) => { const [dx, dy, anchor] = off[nm[i]]; s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" class="kc${st.a[i]}"/>` + T(X(p[0]) + dx, Y(p[1]) + dy, nm[i], { cls: "fig-sub", size: 12, anchor }); });
      st.c.forEach((c, j) => { s += `<circle cx="${X(c[0])}" cy="${Y(c[1])}" r="13" class="kring kc${j}"/>`; });
      return svg(pw + 4, 272, s, `${L("k-ortalamalar", "k-means")}, ${st.t}`);
    };
    let k = 0;
    const pic = h("div", { class: "fig-step-pic" }), title = h("strong"), say = h("p", { class: "small", "aria-live": "polite" });
    const prev = button(L("Önceki", "Previous"), () => { k--; show(); }), next = button(L("Sonraki", "Next"), () => { k++; show(); }, "primary");
    const show = () => {
      const st = stages[k];
      pic.replaceChildren(draw(st)); title.textContent = `${st.t} / ${stages.length}`; say.textContent = st.say;
      prev.disabled = k === 0; next.disabled = k === stages.length - 1;
    };
    show();
    return h("div", { class: "fig-step" }, h("div", { class: "controls" }, prev, next, title), pic, say);
  },

  elbow: () => lines({ series: [
    { pts: [[1, 100], [2, 55], [3, 22], [4, 18], [5, 15.5], [6, 13.5], [7, 12], [8, 11]], cls: "curve1", dots: true, name: "WCSS", color: "pos" },
    { pts: [[3, 0], [3, 22]], cls: "curve2", name: L("dirsek: k = 3", "elbow: k = 3"), color: "neg" },
  ], xlim: [1, 8], ylim: [0, 105], xstep: 1, ystep: 20, xlabel: L("küme sayısı k", "number of clusters k"), ylabel: L("küme içi kare toplamı (WCSS)", "within-cluster sum of squares (WCSS)"), aria: L("Dirsek yöntemi", "Elbow method") }),

  dendro: () => {
    // single linkage of A(1,1) B(2,1.5) C(4,4) D(5,4) E(5.5,5.5): CD 1.00, AB 1.12, CDE 1.58, all 3.20
    const X = { A: 60, B: 120, C: 190, D: 250, E: 310 }, Y = (v) => 190 - v * 50;
    let s = `<line x1="34" y1="${Y(0)}" x2="34" y2="${Y(3.2)}" class="fig-grid"/>` + [0, 1, 2, 3].map((v) => T(28, Y(v) + 4, String(v), { anchor: "end", cls: "fig-sub" })).join("");
    const link = (x1, y1, x2, y2, y) => `<path d="M${x1},${y1} V${y} H${x2} V${y2}" class="fig-arrow" fill="none"/>`;
    s += link(X.C, Y(0), X.D, Y(0), Y(1)) + link(X.A, Y(0), X.B, Y(0), Y(1.12));
    const cd = (X.C + X.D) / 2, ab = (X.A + X.B) / 2;
    s += link(cd, Y(1), X.E, Y(0), Y(1.58));
    const cde = (cd + X.E) / 2;
    s += link(ab, Y(1.12), cde, Y(1.58), Y(3.2));
    s += T(cde + 6, Y(1.58) - 4, "1.58", { cls: "fig-sub" }) + T((ab + cde) / 2, Y(3.2) - 5, "3.20", { anchor: "middle", cls: "fig-sub" }) + T(cd, Y(1) - 4, "1.00", { anchor: "middle", cls: "fig-sub" }) + T(ab - 6, Y(1.12) - 4, "1.12", { anchor: "end", cls: "fig-sub" });
    s += `<line x1="40" y1="${Y(2.3)}" x2="336" y2="${Y(2.3)}" class="line dash"/>` + T(340, Y(2.3) + 4, L("kesim 2.3: 2 küme", "cut at 2.3: 2 clusters"), { cls: "fig-sub" });
    for (const [k, x] of Object.entries(X)) s += T(x, Y(0) + 16, k, { anchor: "middle" });
    return svg(450, 214, s, L("Tekil bağlantılı dendrogram", "Single-linkage dendrogram"));
  },

  dbscan: () => {
    const moon = (cx, cy, r, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (n - 1); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; });
    const A = moon(120, 120, 70, 0.1, Math.PI - 0.1, 11), B = moon(190, 150, 70, Math.PI + 0.1, 2 * Math.PI - 0.1, 11);
    let s = "";
    A.forEach(([x, y], i) => { s += i === 0 || i === 10 ? `<circle cx="${x}" cy="${y}" r="5.5" class="kring kc0"/>` : `<circle cx="${x}" cy="${y}" r="5.5" class="kc0"/>`; });
    B.forEach(([x, y], i) => { s += i === 0 || i === 10 ? `<circle cx="${x}" cy="${y}" r="5.5" class="kring kc1"/>` : `<circle cx="${x}" cy="${y}" r="5.5" class="kc1"/>`; });
    for (const [x, y] of [[40, 210], [300, 40], [330, 200]]) s += `<path d="M${x - 5},${y - 5} L${x + 5},${y + 5} M${x - 5},${y + 5} L${x + 5},${y - 5}" class="fig-arrow"/>`;
    const [cx, cy] = A[5];
    s += `<circle cx="${cx}" cy="${cy}" r="26" class="line dash" fill="none"/>` + T(cx + 30, cy - 18, "ε", { cls: "fig-sub", size: 14 });
    s += T(14, 236, L("dolu: çekirdek nokta · halkalı: sınır noktası · çarpı: gürültü", "filled: core point · ringed: border point · cross: noise"), { cls: "fig-sub" });
    return svg(360, 246, s, "DBSCAN");
  },

  autoenc: () => {
    let s = DEFS;
    const layer = (x, n, cls) => { let o = ""; const h0 = 120 - (n - 1) * 13; for (let i = 0; i < n; i++) o += `<circle cx="${x}" cy="${h0 + i * 26}" r="9" class="${cls}"/>`; return o; };
    s += layer(40, 7, "fig-box2") + layer(120, 5, "fig-box") + layer(200, 2, "fig-box3") + layer(280, 5, "fig-box") + layer(360, 7, "fig-box2");
    s += arrow(56, 120, 104, 120) + arrow(136, 120, 184, 120) + arrow(216, 120, 264, 120) + arrow(296, 120, 344, 120);
    s += T(40, 226, L("girdi x", "input x"), { anchor: "middle", cls: "fig-sub" }) + T(120, 226, L("kodlayıcı", "encoder"), { anchor: "middle", cls: "fig-sub" }) + T(200, 226, L("kod (darboğaz)", "code (bottleneck)"), { anchor: "middle", cls: "fig-sub" }) + T(280, 226, L("kod çözücü", "decoder"), { anchor: "middle", cls: "fig-sub" }) + T(360, 226, "x̂ ≈ x", { anchor: "middle", cls: "fig-sub" });
    s += T(200, 16, L("kayıp = ‖x − x̂‖²   (gürültü giderme: girdi gürültülü, hedef temiz)", "loss = ‖x − x̂‖²   (denoising: noisy input, clean target)"), { anchor: "middle", cls: "fig-sub" });
    return svg(400, 236, s, L("Otokodlayıcı", "Autoencoder"));
  },

  // ---------------------------------------------------------------- week 12
  rlloop: () => {
    let s = DEFS;
    s += box(180, 10, 130, 40, L("Ajan", "Agent"), "fig-box3") + box(180, 120, 130, 40, L("Çevre", "Environment"), "fig-box2");
    s += `<path d="M312,30 H390 V140 H314" class="fig-arrow" fill="none" marker-end="url(#ah)"/>` + T(396, 90, L("eylem aₜ", "action aₜ"), { cls: "fig-sub" });
    s += `<path d="M178,132 H110 V30 H176" class="fig-arrow" fill="none" marker-end="url(#ah)"/>` + `<path d="M178,150 H80 V42 H176" class="fig-arrow" fill="none" marker-end="url(#ah)"/>`;
    s += T(116, 92, L("durum sₜ₊₁", "state sₜ₊₁"), { cls: "fig-sub" }) + T(4, 110, L("ödül rₜ₊₁", "reward rₜ₊₁"), { cls: "fig-sub" });
    return svg(480, 170, s, L("Ajan ve çevre döngüsü", "Agent and environment loop"));
  },

  corridor: () => {
    let s = DEFS;
    const nm = ["A", "B", "C", "G"], v = ["6.2", "8", "10", "son"];
    nm.forEach((t, i) => {
      const x = 10 + i * 110;
      s += box(x, 20, 80, 44, t, i === 3 ? "fig-box3" : "fig-box2") + T(x + 40, 84, i === 3 ? L("+10 ile biter", "ends with +10") : `V = ${v[i]}`, { anchor: "middle", cls: "fig-sub" });
      if (i < 3) s += arrow(x + 82, 42, x + 108, 42) + T(x + 95, 34, i === 2 ? "+10" : "−1", { anchor: "middle", cls: "fig-sub" });
    });
    return svg(440, 96, s, L("Koridor dünyası", "Corridor world"));
  },

  // ---------------------------------------------------------------- week 9 (hand convolution pictures)
  conv1d: () => {
    const f = [4, 3, 2, "−5", 3, 5, 2, 5, 5, 6], o = ["3", "0", "0", "1", "10/3", "4", "4", "16/3"];
    const cw = 40, x0 = 70, cell = (x, y, t, cls) => `<rect x="${x}" y="${y}" width="${cw}" height="30" class="${cls}"/>${T(x + cw / 2, y + 20, t, { anchor: "middle" })}`;
    let s = DEFS;
    s += T(4, 26, L("f (sinyal)", "f (signal)"), { cls: "fig-sub" }) + T(4, 76, L("g (filtre)", "g (filter)"), { cls: "fig-sub" }) + T(4, 126, "f ∗ g", { cls: "fig-sub" });
    f.forEach((v, i) => { s += cell(x0 + i * cw, 6, String(v), i < 3 ? "fig-hl" : "fig-box2"); });
    for (let i = 0; i < 3; i++) s += cell(x0 + i * cw, 56, "⅓", "fig-box3");
    o.forEach((v, i) => { s += cell(x0 + (i + 1) * cw, 106, v, i === 0 ? "fig-hl" : "fig-box"); });
    s += arrow(x0 + 1.5 * cw, 88, x0 + 1.5 * cw, 104);
    s += T(x0 + 3 * cw + 8, 76, L("(4 + 3 + 2)/3 = 3; filtre birer adım sağa kayar", "(4 + 3 + 2)/3 = 3; the filter moves one step right each time"), { cls: "fig-sub" });
    return svg(x0 + 10 * cw + 6, 142, s, L("1B evrişim", "1D convolution"));
  },

  conv2d: () => {
    const I = [[1, 2, 0, 1], [0, 1, 3, 1], [2, 1, 0, 0], [1, 0, 1, 2]], K = [[1, 0, "−1"], [1, 0, "−1"], [1, 0, "−1"]], O = [[0, 2], ["−1", "−1"]];
    const c = 32;
    const grid = (M, x, y, hl) => M.map((r, i) => r.map((v, j) => `<rect x="${x + j * c}" y="${y + i * c}" width="${c}" height="${c}" class="${hl(i, j)}"/>${T(x + j * c + c / 2, y + i * c + c / 2 + 5, String(v), { anchor: "middle" })}`).join("")).join("");
    let s = DEFS;
    s += grid(I, 6, 10, (i, j) => (i < 3 && j < 3 ? "fig-hl" : "fig-box2"));
    s += T(150, 82, "∗", { anchor: "middle", size: 22 });
    s += grid(K, 170, 26, () => "fig-box3");
    s += T(286, 82, "=", { anchor: "middle", size: 22 });
    s += grid(O, 306, 42, (i, j) => (i === 0 && j === 0 ? "fig-hl" : "fig-box"));
    s += T(70, 152, "I (4×4)", { anchor: "middle", cls: "fig-sub" }) + T(218, 152, L("K (3×3, dikey kenar)", "K (3×3, vertical edge)"), { anchor: "middle", cls: "fig-sub" }) + T(338, 152, L("çıktı (2×2)", "output (2×2)"), { anchor: "middle", cls: "fig-sub" });
    s += T(382, 50, L("sol üst hücre:", "top-left cell:"), { cls: "fig-sub" }) + T(382, 68, "(1 + 0 + 2)", { cls: "fig-sub" }) + T(382, 86, "− (0 + 3 + 0)", { cls: "fig-sub" }) + T(382, 104, "= 0", { cls: "fig-sub" });
    return svg(470, 162, s, L("2B evrişim", "2D convolution"));
  },

  lrsched: () => lines({ series: [
    { pts: range(0, 40, 80).map((t) => [t, 0.1 * 0.5 ** Math.floor(t / 10)]), cls: "curve2", name: L("basamak (her 10 epoch'ta yarıya)", "step (halved every 10 epochs)"), color: "neg" },
    { pts: range(0, 40, 80).map((t) => [t, 0.1 * 0.93 ** t]), cls: "curve1", name: L("üstel: 0.1·0.93ᵗ", "exponential: 0.1·0.93ᵗ"), color: "pos" },
    { pts: range(0, 40, 80).map((t) => [t, 0.05 * (1 + Math.cos((Math.PI * t) / 40))]), cls: "curve3", name: L("kosinüs", "cosine"), color: "s3" },
  ], xlim: [0, 40], ylim: [0, 0.11], ystep: 0.02, xlabel: "epoch t", ylabel: L("öğrenme oranı η", "learning rate η"), aria: L("Öğrenme oranı çizelgeleri", "Learning rate schedules") }),

  resblock: () => {
    let s = DEFS;
    s += box(6, 60, 50, 34, "x", "fig-box2") + arrow(58, 77, 96, 77);
    s += box(98, 60, 196, 34, "Conv · BN · ReLU · Conv · BN", "fig-box") + T(196, 112, "F(x)", { anchor: "middle", cls: "fig-sub" });
    s += arrow(296, 77, 326, 77) + `<circle cx="342" cy="77" r="15" class="fig-box3"/>${T(342, 83, "+", { anchor: "middle", size: 17 })}`;
    s += arrow(358, 77, 384, 77) + box(386, 60, 92, 34, "y = F(x) + x", "fig-box2");
    s += `<path d="M31,58 V18 H342 V60" class="fig-arrow" fill="none" marker-end="url(#ah)"/>` + T(186, 12, L("kısayol (özdeşlik): x olduğu gibi eklenir", "shortcut (identity): x is added as it is"), { anchor: "middle", cls: "fig-sub" });
    return svg(482, 122, s, L("Artık blok", "Residual block"));
  },

  // ---------------------------------------------------------------- week 10
  rnnunroll: () => {
    let s = DEFS;
    const xs = [20, 135, 250, 365], bw = 76, bh = 34;
    xs.forEach((x, i) => {
      const n = "₁₂₃₄"[i];
      s += box(x, 8, bw, bh, `ŷ${n}`, "fig-box3") + box(x, 88, bw, bh, `h${n}`, "fig-box") + box(x, 168, bw, bh, `x${n}`, "fig-box2");
      s += arrow(x + bw / 2, 166, x + bw / 2, 124) + arrow(x + bw / 2, 86, x + bw / 2, 44);
      s += T(x + bw / 2 + 6, 150, "W", { cls: "fig-sub" }) + T(x + bw / 2 + 6, 70, "V", { cls: "fig-sub" });
      if (i < 3) s += arrow(x + bw + 2, 105, xs[i + 1] - 2, 105) + T(x + bw + 19, 96, "U", { anchor: "middle", cls: "fig-sub" });
    });
    return svg(460, 210, s, L("Zamanda açılmış RNN", "RNN unrolled in time"));
  },

  bnfc: () => {
    // mini-batch of 4 examples × 2 neurons; BN normalizes each column separately
    const V = [[1, 10], [2, 12], [3, 14], [6, 16]], cw = 110, ch = 28, x0 = 96, y0 = 30;
    let s = DEFS;
    s += `<rect x="${x0 - 5}" y="${y0 - 5}" width="${cw + 10}" height="${4 * ch + 10}" rx="8" class="fig-ring"/>`;
    for (let j = 0; j < 2; j++) s += T(x0 + j * cw + cw / 2, 18, L(`nöron ${j + 1}`, `neuron ${j + 1}`), { anchor: "middle", cls: "fig-sub" });
    V.forEach((r, i) => {
      s += T(x0 - 12, y0 + i * ch + ch / 2 + 4, L(`örnek ${i + 1}`, `example ${i + 1}`), { anchor: "end", cls: "fig-sub" });
      r.forEach((v, j) => { s += `<rect x="${x0 + j * cw}" y="${y0 + i * ch}" width="${cw}" height="${ch}" class="${j === 0 ? "fig-hl" : "fig-box2"}"/>` + T(x0 + j * cw + cw / 2, y0 + i * ch + ch / 2 + 5, String(v), { anchor: "middle" }); });
    });
    const st = [["μ₁ = 3", "σ²₁ = 3.5", "γ₁, β₁"], ["μ₂ = 13", "σ²₂ = 5", "γ₂, β₂"]];
    st.forEach((t, j) => {
      const cx = x0 + j * cw + cw / 2;
      s += arrow(cx, y0 + 4 * ch + 8, cx, 172);
      s += box(x0 + j * cw + 6, 174, cw - 12, 40, t[0], j === 0 ? "fig-box3" : "fig-box", t[1]);
      s += arrow(cx, 216, cx, 232);
      s += box(x0 + j * cw + 6, 234, cw - 12, 30, t[2], j === 0 ? "fig-box3" : "fig-box");
    });
    s += T(x0 - 12, 198, L("hesaplanan", "computed"), { anchor: "end", cls: "fig-sub" }) + T(x0 - 12, 253, L("öğrenilen", "learned"), { anchor: "end", cls: "fig-sub" });
    return svg(330, 274, s, L("Tam bağlı katmandan sonra BatchNorm: nöron başına istatistik ve nöron başına γ, β", "BatchNorm after a fully connected layer: per-neuron statistics and per-neuron γ, β"));
  },
  bnconv: () => {
    // rows = channels, columns = samples in the mini-batch; each cell is one H×W feature map (3×3)
    const px = 13, cell = 3 * px, cx = (n) => 92 + n * 52, cy = (c) => 34 + c * 54;
    let s = DEFS;
    for (let n = 0; n < 3; n++) s += T(cx(n) + cell / 2, 22, L(`örnek ${n + 1}`, `sample ${n + 1}`), { anchor: "middle", cls: "fig-sub" });
    s += `<rect x="${cx(0) - 6}" y="${cy(1) - 6}" width="${cx(2) + cell - cx(0) + 12}" height="${cell + 12}" rx="8" class="fig-ring"/>`;
    for (let c = 0; c < 3; c++) {
      s += T(cx(0) - 12, cy(c) + cell / 2 + 4, L(`kanal ${c + 1}`, `channel ${c + 1}`), { anchor: "end", cls: "fig-sub" });
      for (let n = 0; n < 3; n++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
        s += `<rect x="${cx(n) + j * px}" y="${cy(c) + i * px}" width="${px}" height="${px}" class="${c === 1 ? "fig-hl" : "fig-box2"}"/>`;
      const y = cy(c) + cell / 2;
      s += arrow(cx(2) + cell + 10, y, 300, y);
      s += box(304, cy(c) + 2, 150, cell - 4, `μ${"₁₂₃"[c]}, σ²${"₁₂₃"[c]}  →  γ${"₁₂₃"[c]}, β${"₁₂₃"[c]}`, c === 1 ? "fig-box3" : "fig-box");
    }
    s += T(379, 22, L("hesaplanan → öğrenilen", "computed → learned"), { anchor: "middle", cls: "fig-sub" });
    return svg(470, 196, s, L("Evrişimden sonra BatchNorm: kanal başına istatistik ve kanal başına γ, β", "BatchNorm after a convolution: per-channel statistics and per-channel γ, β"));
  },
  gradpow: () => lines({ series: [
    { pts: range(1, 15, 14).map((t) => [t, 0.75 ** t]), cls: "curve2", name: L("|J| = 0.75: söner", "|J| = 0.75: vanishes"), color: "neg" },
    { pts: range(1, 15, 14).map((t) => [t, 1]), cls: "curve3", name: L("|J| = 1: korunur", "|J| = 1: preserved"), color: "s3" },
    { pts: range(1, 15, 14).map((t) => [t, 1.15 ** t]), cls: "curve1", name: L("|J| = 1.15: patlar", "|J| = 1.15: explodes"), color: "pos" },
  ], xlim: [1, 15], ylim: [0, 9], ystep: 1, xlabel: L("geriye taşınan adım sayısı t", "number of steps carried back t"), ylabel: L("gradyanın büyüklüğü", "size of the gradient"), aria: L("Gradyan büyüklüğü adım sayısıyla", "Gradient size over the number of steps") }),

  lstmcell: () => {
    let s = DEFS;
    const y = 50, odot = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="14" class="fig-box2"/>${T(cx, cy + 5, "⊙", { anchor: "middle", size: 15 })}`;
    s += box(10, 32, 64, 36, "cₜ₋₁", "fig-box2") + odot(120, y) + `<circle cx="200" cy="${y}" r="14" class="fig-box3"/>${T(200, y + 5, "+", { anchor: "middle", size: 16 })}`;
    s += box(240, 32, 56, 36, "cₜ", "fig-box") + box(320, 34, 60, 32, "tanh", "fig-box2") + odot(420, y) + box(460, 32, 64, 36, "hₜ", "fig-box3");
    s += arrow(76, y, 104, y) + arrow(136, y, 184, y) + arrow(216, y, 238, y) + arrow(298, y, 318, y) + arrow(382, y, 404, y) + arrow(436, y, 458, y);
    // forget gate from above
    s += T(120, 14, "fₜ = σ(W_f·[xₜ; hₜ₋₁] + b_f)", { anchor: "middle", cls: "fig-sub" }) + arrow(120, 20, 120, 34);
    // input gate and candidate below the +
    s += odot(200, 150) + arrow(200, 135, 200, 66) + box(40, 135, 122, 30, "gₜ = tanh(…)", "fig-box2") + arrow(163, 150, 184, 150);
    s += T(222, 166, "iₜ = σ(W_i·[xₜ; hₜ₋₁] + b_i)", { cls: "fig-sub" });
    // output gate below the last ⊙
    s += arrow(420, 118, 420, 66) + T(420, 132, "oₜ = σ(W_o·[xₜ; hₜ₋₁] + b_o)", { anchor: "middle", cls: "fig-sub" });
    // inputs
    s += box(10, 200, 60, 28, "xₜ", "fig-box2") + box(10, 236, 60, 28, "hₜ₋₁", "fig-box2") + arrow(72, 212, 96, 168) + arrow(72, 246, 104, 168);
    return svg(540, 272, s, L("LSTM hücresi", "LSTM cell"));
  },

  attnflow: () => {
    let s = DEFS;
    const ys = [14, 92, 170], ks = ["k₁ = (1, 0)", "k₂ = (0, 1)", "k₃ = (1, 1)"], vs = ["v₁ = (1, 2)", "v₂ = (3, 0)", "v₃ = (0, 1)"];
    const sc = ["0.707", "0.707", "1.414"], a = [0.248, 0.248, 0.503];
    s += box(6, 92, 96, 36, "q₃ = (1, 1)", "fig-box3");
    ys.forEach((y, i) => {
      s += box(128, y, 92, 36, ks[i], "fig-box2") + arrow(104, 110, 126, y + 18);
      s += T(228, y + 14, L(`skor ${sc[i]}`, `score ${sc[i]}`), { cls: "fig-sub" }) + T(228, y + 30, `a = ${a[i]}`, { cls: "fig-sub" });
      s += box(306, y, 92, 36, vs[i], "fig-box2");
      s += `<line x1="400" y1="${y + 18}" x2="420" y2="110" class="fig-arrow" style="stroke-width:${1 + 7 * a[i]}px"/>`;
    });
    s += box(424, 88, 90, 44, "z₃", "fig-box", "(0.99, 1.00)");
    s += T(6, 222, L("skor = q·k / √2,   a = softmax(skorlar),   z = Σ a·v", "score = q·k / √2,   a = softmax(scores),   z = Σ a·v"), { cls: "fig-sub" });
    return svg(520, 232, s, L("Bir kelimenin dikkat hesabı", "Attention computation for one word"));
  },

  transformer: () => {
    let s = DEFS;
    const bw = 190, bh = 28, row = (k) => 26 + 40 * k;
    const dec = [[0, L("Doğrusal + softmax", "Linear + softmax"), "fig-box"], [1, L("Ekle ve normalleştir", "Add and normalize"), "fig-box2"], [2, L("İleri beslemeli ağ (FFN)", "Feed-forward network (FFN)"), "fig-box"], [3, L("Ekle ve normalleştir", "Add and normalize"), "fig-box2"], [4, L("Çapraz dikkat", "Cross-attention"), "fig-box3"], [5, L("Ekle ve normalleştir", "Add and normalize"), "fig-box2"], [6, L("Maskeli öz-dikkat", "Masked self-attention"), "fig-box3"], [7, L("Çıktı gömmesi + konum", "Output embedding + position"), "fig-box2"]];
    const ex = 14, dx = 270;
    const encRows = [[3, L("Ekle ve normalleştir", "Add and normalize"), "fig-box2"], [4, L("İleri beslemeli ağ (FFN)", "Feed-forward network (FFN)"), "fig-box"], [5, L("Ekle ve normalleştir", "Add and normalize"), "fig-box2"], [6, L("Çok başlı öz-dikkat", "Multi-head self-attention"), "fig-box3"], [7, L("Girdi gömmesi + konum", "Input embedding + position"), "fig-box2"]];
    for (const [k, t, c] of encRows) s += box(ex, row(k), bw, bh, t, c);
    for (const [k, t, c] of dec) s += box(dx, row(k), bw, bh, t, c);
    for (let k = 3; k < 7; k++) s += arrow(ex + bw / 2, row(k + 1) - 1, ex + bw / 2, row(k) + bh + 1);
    for (let k = 0; k < 7; k++) s += arrow(dx + bw / 2, row(k + 1) - 1, dx + bw / 2, row(k) + bh + 1);
    // encoder output feeds the decoder's cross-attention
    s += `<path d="M${ex + bw / 2},${row(3) - 1} V${row(2) + 6} H${dx - 24} V${row(4) + bh / 2} H${dx - 3}" class="fig-arrow" fill="none" marker-end="url(#ah)"/>`;
    s += T(ex + bw / 2, row(8) + 4, L("Kodlayıcı (N blok)", "Encoder (N blocks)"), { anchor: "middle", cls: "fig-sub" }) + T(dx + bw / 2, row(8) + 4, L("Kod çözücü (N blok)", "Decoder (N blocks)"), { anchor: "middle", cls: "fig-sub" });
    return svg(474, row(8) + 14, s, L("Transformer kodlayıcı ve kod çözücü", "Transformer encoder and decoder"));
  },

  w2vwin: () => {
    const w = L(["öğrenci", "sınav", "öncesi", "evde", "ders", "çalışmayı", "sever"], ["the", "student", "likes", "to", "study", "before", "exams"]);
    const bw = 68, gap = 6;
    let s = DEFS;
    w.forEach((t, i) => {
      const x = 4 + i * (bw + gap), cls = i === 2 ? "fig-box3" : Math.abs(i - 2) <= 2 ? "fig-box2" : "fig-box fig-gray";
      s += box(x, 50, bw, 32, t, cls);
      if (i !== 2 && Math.abs(i - 2) <= 2) { const cx = x + bw / 2, c0 = 4 + 2 * (bw + gap) + bw / 2; s += `<path d="M${c0},48 Q${(c0 + cx) / 2},${8 + 6 * Math.abs(i - 2)} ${cx},47" class="fig-arrow" fill="none" marker-end="url(#ah)"/>`; }
    });
    s += T(4, 106, L("merkez kelime: öncesi (mavi); pencere = 2 içindeki komşular (yeşil); gri kelimeler pencere dışında", "centre word: studying (blue); neighbours within window = 2 (green); grey words are outside the window"), { cls: "fig-sub" });
    s += T(4, 126, L("skip-gram çiftleri: (öncesi, öğrenci), (öncesi, sınav), (öncesi, evde), (öncesi, ders)", "skip-gram pairs: (studying, students), (studying, love), (studying, at), (studying, home)"), { cls: "fig-sub" });
    return svg(520, 136, s, L("Word2Vec penceresi", "Word2Vec window"));
  },

  cosangle: () => {
    const S = 52, ox = 34, oy = 196, X = (v) => ox + v * S, Y = (v) => oy - v * S;
    let s = DEFS + `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(5.2)}" y2="${Y(0)}" class="fig-grid"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(3.4)}" class="fig-grid"/>`;
    const vecs = [[2, 1, "a = (2, 1)", "fig-arrow"], [4, 2, "2a = (4, 2)", "fig-arrow"], [1, 2.2, "b = (1, 2.2)", "fig-arrow"]];
    for (const [a, b, , c] of vecs) s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(a)}" y2="${Y(b)}" class="${c}" marker-end="url(#ah)"/>`;
    s += T(X(2) + 4, Y(1) + 16, "a = (2, 1)", { cls: "fig-sub" }) + T(X(4) - 30, Y(2) - 8, "2a = (4, 2)", { cls: "fig-sub" }) + T(X(1) + 6, Y(2.2) - 4, "b = (1, 2.2)", { cls: "fig-sub" });
    s += `<path d="M${X(1.2)},${Y(0.6)} A ${1.34 * S} ${1.34 * S} 0 0 0 ${X(0.55)},${Y(1.21)}" class="fig-arrow" fill="none"/>` + T(X(1.05), Y(1.12), "θ", { cls: "fig-sub" });
    s += T(X(0.2), Y(3.1), L("cos(a, 2a) = 1,   Öklid(a, 2a) = 2.24", "cos(a, 2a) = 1,   Euclid(a, 2a) = 2.24"), { cls: "fig-sub" }) + T(X(0.2), Y(2.75), L("cos(a, b) = 0.78,   Öklid(a, b) = 1.56", "cos(a, b) = 0.78,   Euclid(a, b) = 1.56"), { cls: "fig-sub" });
    return svg(330, 210, s, L("Kosinüs ve açı", "Cosine and angle"));
  },

  entropy: () => lines({ series: [
    { pts: range(0.001, 0.999, 120).map((p) => [p, ml.entropy([p, 1 - p])]), cls: "curve1", name: L("entropi H(p)", "entropy H(p)"), color: "pos" },
    { pts: range(0, 1, 120).map((p) => [p, ml.gini([p, 1 - p])]), cls: "curve2", name: "Gini 1 − p² − (1−p)²", color: "neg" },
  ], xlim: [0, 1], ylim: [0, 1.05], xstep: 0.25, ystep: 0.25, xlabel: L("p (bir sınıfın oranı)", "p (share of one class)"), ylabel: L("safsızlık", "impurity"), aria: L("Entropi eğrisi", "Entropy curve") }),

  sigmoid: () => lines({ series: [
    { pts: range(-6, 6, 120).map((z) => [z, ml.sigmoid(z)]), cls: "curve1", name: "σ(z) = 1/(1 + e⁻ᶻ)", color: "pos" },
    { pts: [[-6, 0.5], [6, 0.5]], cls: "curve3", name: L("karar eşiği 0.5 (z = 0)", "decision threshold 0.5 (z = 0)"), color: "s3" },
  ], xlim: [-6, 6], ylim: [0, 1], xstep: 2, ystep: 0.25, xlabel: "z = w·x + b", ylabel: "p", aria: "Sigmoid" }),

  logloss: () => lines({ series: [
    { pts: range(0.02, 1, 100).map((p) => [p, -Math.log(p)]), cls: "curve1", name: L("gerçek y = 1: kayıp −ln p", "true y = 1: loss −ln p"), color: "pos" },
    { pts: range(0, 0.98, 100).map((p) => [p, -Math.log(1 - p)]), cls: "curve2", name: L("gerçek y = 0: kayıp −ln(1 − p)", "true y = 0: loss −ln(1 − p)"), color: "neg" },
  ], xlim: [0, 1], ylim: [0, 4], xstep: 0.25, ystep: 1, xlabel: L("modelin verdiği p = P(y = 1)", "the model's p = P(y = 1)"), ylabel: L("kayıp", "loss"), aria: "Log-loss" }),

  hinge: () => lines({ series: [
    { pts: [[-2, 1], [0, 1], [0, 0], [3, 0]], cls: "curve3", name: L("0-1 kaybı (hata mı?)", "0-1 loss (is it an error?)"), color: "s3" },
    { pts: range(-2, 3, 50).map((m) => [m, Math.max(0, 1 - m)]), cls: "curve1", name: L("menteşe max(0, 1 − y·f)", "hinge max(0, 1 − y·f)"), color: "pos" },
    { pts: range(-2, 3, 80).map((m) => [m, Math.log(1 + Math.exp(-m)) / Math.LN2]), cls: "curve2", name: L("lojistik kayıp (log₂ ölçekli)", "logistic loss (log₂ scaled)"), color: "neg" },
  ], xlim: [-2, 3], ylim: [0, 3], xstep: 1, ystep: 1, xlabel: L("y·f(x) (doğru tarafta ne kadar emin?)", "y·f(x) (how sure on the right side?)"), ylabel: L("kayıp", "loss"), aria: L("Kayıplar", "Losses") }),

  bowl: () => {
    const loss = (w) => (w - 2) ** 2 + 0.3;
    const path = (w0, eta, n) => { const p = [[w0, loss(w0)]]; let w = w0; for (let i = 0; i < n; i++) { w = w - eta * 2 * (w - 2); p.push([w, loss(w)]); } return p; };
    return lines({ series: [
      { pts: range(-1, 5, 100).map((w) => [w, loss(w)]), cls: "curve3", name: L("kayıp loss(w)", "loss(w)"), color: "s3" },
      { pts: path(-0.5, 0.1, 8), cls: "curve1", dots: true, name: L("küçük η: yavaş ama emin", "small η: slow but steady"), color: "pos" },
      { pts: path(4.6, 0.9, 6), cls: "curve2", dots: true, name: L("büyük η: sağa sola savrulur", "large η: bounces from side to side"), color: "neg" },
    ], xlim: [-1, 5], ylim: [0, 8], xstep: 1, ystep: 2, xlabel: "w", ylabel: "L(w)", aria: L("Gradyan inişi", "Gradient descent") });
  },

  bvcurve: () => {
    const c = range(0, 10, 100);
    return lines({ series: [
      { pts: c.map((x) => [x, 3 * Math.exp(-0.45 * x) + 0.05]), cls: "curve1", name: L("yanlılık² (Bias²)", "bias²"), color: "pos" },
      { pts: c.map((x) => [x, 0.05 + 0.03 * x * x]), cls: "curve2", name: L("varyans (Var)", "variance (Var)"), color: "neg" },
      { pts: c.map((x) => [x, 3 * Math.exp(-0.45 * x) + 0.1 + 0.03 * x * x + 0.4]), cls: "curve3", name: L("toplam test hatası (+ gürültü σ²)", "total test error (+ noise σ²)"), color: "s3" },
    ], xlim: [0, 10], ylim: [0, 3.6], xstep: 2, ystep: 1, xlabel: L("model karmaşıklığı →", "model complexity →"), ylabel: L("hata", "error"), aria: L("Yanlılık varyans", "Bias and variance") });
  },

  dartboard: () => {
    const rnd = ml.rng(7);
    const board = (cx, cy, title, bias, spread) => {
      let s = `<circle cx="${cx}" cy="${cy}" r="56" class="fig-ring"/><circle cx="${cx}" cy="${cy}" r="36" class="fig-ring"/><circle cx="${cx}" cy="${cy}" r="14" class="fig-bull"/>`;
      for (let i = 0; i < 9; i++) {
        const a = rnd() * 6.283, r = spread * Math.sqrt(rnd());
        s += `<circle cx="${cx + bias + r * Math.cos(a)}" cy="${cy - bias * 0.6 + r * Math.sin(a)}" r="4" class="pt-pos"/>`;
      }
      return s + T(cx, cy + 76, title, { anchor: "middle" });
    };
    return svg(460, 360, board(115, 80, L("düşük yanlılık · düşük varyans", "low bias · low variance"), 0, 9) + board(345, 80, L("düşük yanlılık · yüksek varyans", "low bias · high variance"), 0, 42)
      + board(115, 255, L("yüksek yanlılık · düşük varyans", "high bias · low variance"), 30, 9) + board(345, 255, L("yüksek yanlılık · yüksek varyans", "high bias · high variance"), 26, 40), L("Hedef tahtası", "Dartboard"));
  },

  split: () => svg(460, 130, `${DEFS}
    <rect x="10" y="20" width="300" height="40" rx="6" class="fig-box"/><rect x="310" y="20" width="70" height="40" rx="6" class="fig-box2"/><rect x="380" y="20" width="70" height="40" rx="6" class="fig-box3"/>
    ${T(160, 45, L("eğitim (%70): ağırlıkları öğren", "training (70%): learn the weights"), { anchor: "middle" })}${T(345, 45, L("doğrulama", "validation"), { anchor: "middle", size: 11 })}${T(415, 45, "test", { anchor: "middle" })}
    <line x1="345" y1="62" x2="345" y2="80" class="fig-proj"/><line x1="415" y1="62" x2="415" y2="104" class="fig-proj"/>
    ${T(160, 84, L("model burada öğrenir", "the model learns here"), { anchor: "middle", cls: "fig-sub" })}${T(350, 92, L("k, λ, derinlik seçilir", "k, λ, depth are chosen"), { anchor: "end", cls: "fig-sub" })}${T(420, 118, L("en sonda, yalnız bir kez", "at the very end, only once"), { anchor: "end", cls: "fig-sub" })}`, L("Veri bölmesi", "Data split")),

  cv: () => {
    let s = "";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) s += `<rect x="${70 + c * 66}" y="${12 + r * 30}" width="62" height="24" rx="4" class="${c === r ? "fig-box3" : "fig-box"}"/>`;
      s += T(10, 29 + r * 30, L(`Tur ${r + 1}`, `Round ${r + 1}`)) + T(410, 29 + r * 30, L(`→ skor ${r + 1}`, `→ score ${r + 1}`));
    }
    return svg(470, 175, s + T(235, 170, L("renkli kat doğrulama, diğer dördü eğitim · sonuç = ortalama ± std", "coloured fold is validation, the other four training · result = mean ± std"), { anchor: "middle", cls: "fig-sub" }), L("Çapraz doğrulama", "Cross-validation"));
  },

  neuron: () => svg(460, 200, `${DEFS}
    ${box(10, 20, 60, 34, "x₁")}${box(10, 83, 60, 34, "x₂")}${box(10, 146, 60, 34, "1", "fig-box2")}
    <circle cx="230" cy="100" r="38" class="fig-box"/>${T(230, 96, "Σ", { anchor: "middle", size: 20 })}${T(230, 116, "z = w·x + b", { anchor: "middle", cls: "fig-sub" })}
    ${arrow(70, 37, 193, 90)}${arrow(70, 100, 192, 100)}${arrow(70, 163, 193, 110)}
    ${T(120, 52, "w₁")}${T(120, 95, "w₂")}${T(120, 150, "b")}
    ${box(300, 80, 70, 40, "g(z)", "fig-box2")}${arrow(268, 100, 300, 100)}${arrow(370, 100, 410, 100)}${T(430, 105, "ŷ", { anchor: "middle", size: 16 })}
    ${T(335, 140, "sign → perceptron", { anchor: "middle", cls: "fig-sub" })}${T(335, 156, L("σ → lojistik regresyon", "σ → logistic regression"), { anchor: "middle", cls: "fig-sub" })}${T(335, 172, L("yok → doğrusal regresyon", "none → linear regression"), { anchor: "middle", cls: "fig-sub" })}`, L("Tek nöron", "A single neuron")),

  mlp: () => {
    const n = (x, y, l, cls = "fig-box") => `<circle cx="${x}" cy="${y}" r="22" class="${cls}"/>${T(x, y + 5, l, { anchor: "middle" })}`;
    let e = "";
    for (const [a, b] of [[60, 60], [60, 150]]) for (const [c, d] of [[230, 60], [230, 150]]) e += `<line x1="${a + 22}" y1="${b}" x2="${c - 22}" y2="${d}" class="fig-arrow"/>`;
    for (const [c, d] of [[230, 60], [230, 150]]) e += `<line x1="${c + 22}" y1="${d}" x2="${378}" y2="105" class="fig-arrow"/>`;
    return svg(460, 215, e + n(60, 60, "x₁") + n(60, 150, "x₂") + n(230, 60, "h₁", "fig-box2") + n(230, 150, "h₂", "fig-box2") + n(400, 105, "ŷ", "fig-box3")
      + T(60, 200, L("girdi", "input"), { anchor: "middle", cls: "fig-sub" }) + T(230, 200, L("gizli katman: h = g(Wx + b)", "hidden layer: h = g(Wx + b)"), { anchor: "middle", cls: "fig-sub" }) + T(400, 200, L("çıktı: σ(v·h + c)", "output: σ(v·h + c)"), { anchor: "middle", cls: "fig-sub" }), L("2-2-1 ağı", "2-2-1 network"));
  },

  street: () => {
    // w = (2/3, 2/3), b = −5/3: boundary x₁ + x₂ = 2.5, street edges x₁ + x₂ = 1 (score −1) and x₁ + x₂ = 4 (score +1).
    // The edges pass exactly through the support vectors (1, 0) and (2, 2), (3, 1); the margin is their distance to the boundary.
    const S = 60, ox = 30, oy = 345, lo = -0.3, hi = 4.6, X = (v) => ox + v * S, Y = (v) => oy - v * S;
    // segment of x₁ + x₂ = c inside the square [lo, hi]²
    const seg = (c) => { const a = [Math.max(lo, c - hi), Math.min(hi, c - lo)]; return [[a[0], c - a[0]], [a[1], c - a[1]]]; };
    const line = (c, cls) => { const [[x1, y1], [x2, y2]] = seg(c); return `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" class="${cls}"/>`; };
    const [[a1, b1], [a2, b2]] = seg(1), [[c1, d1], [c2, d2]] = seg(4);
    let s = `${DEFS}<polygon points="${X(a1)},${Y(b1)} ${X(a2)},${Y(b2)} ${X(c2)},${Y(d2)} ${X(c1)},${Y(d1)}" class="fig-street"/>`;
    s += line(2.5, "line") + line(1, "line dash") + line(4, "line dash");
    const pts = [[2, 2, 1, true], [3, 1, 1, true], [3.6, 2.6, 1, false], [0, 0, -1, false], [1, 0, -1, true], [0.1, 0.6, -1, false]];
    for (const [a, b, y, sv] of pts) s += (y > 0 ? `<circle cx="${X(a)}" cy="${Y(b)}" r="7" class="pt-pos"/>` : `<rect x="${X(a) - 6}" y="${Y(b) - 6}" width="12" height="12" class="pt-neg"/>`) + (sv ? `<circle cx="${X(a)}" cy="${Y(b)}" r="12" class="sv"/>` : "");
    // margin: from the support vector (1, 0) perpendicular to the boundary, ending on it at (1.75, 0.75)
    s += `<line x1="${X(1.1)}" y1="${Y(0.1)}" x2="${X(1.75)}" y2="${Y(0.75)}" class="fig-arrow" marker-end="url(#ah)"/>`;
    s += T(X(1.35), Y(-0.2), L("marj = 1/‖w‖", "margin = 1/‖w‖"), { cls: "fig-sub" });
    // each line labelled at its lower-right end
    s += T(X(-0.22), Y(1.42), "−1", { cls: "fig-sub" }) + T(X(-0.22), Y(2.92), L("0 (sınır)", "0 (boundary)"), { cls: "fig-sub" }) + T(X(-0.22), Y(4.42), "+1", { cls: "fig-sub" });
    s += T(X(-0.3), 20, L("çizgilerin ucundaki sayı: o çizgide w·x + b değeri", "number at the end of each line: the value of w·x + b on it"), { cls: "fig-sub" });
    s += T(X(-0.3), 40, L("halkalı noktalar destek vektörüdür", "ringed points are support vectors"), { cls: "fig-sub" });
    return svg(350, 370, s, L("SVM sokağı", "SVM street"));
  },

  tree: () => {
    const nb = (x, y, t, sub, cls = "fig-box") => box(x - 70, y, 140, 44, t, cls, sub);
    return svg(460, 260, `${DEFS}${nb(230, 10, L("Acele var mı?", "In a hurry?"), L("kök: en büyük IG", "root: largest IG"))}
      ${arrow(195, 54, 110, 100)}${arrow(265, 54, 340, 100)}${T(130, 80, L("hayır", "no"))}${T(320, 80, L("evet", "yes"))}
      ${nb(100, 100, L("→ Evet", "→ Yes"), L("yaprak [4/0]", "leaf [4/0]"), "fig-box3")}${nb(350, 100, L("Kiminle?", "With whom?"), L("[1 Evet / 2 Hayır]", "[1 Yes / 2 No]"))}
      ${arrow(320, 144, 270, 190)}${arrow(380, 144, 420, 190)}${T(268, 172, L("yalnız", "alone"))}${T(408, 172, L("arkadaş", "friend"))}
      ${nb(250, 190, L("→ Hayır", "→ No"), "[0/2]", "fig-box3")}${box(370, 190, 85, 44, L("→ Evet", "→ Yes"), "fig-box3", "[1/0]")}`, L("Karar ağacı", "Decision tree"));
  },

  ensemble: () => svg(470, 280, `${DEFS}
    ${T(10, 16, L("Bagging / rastgele orman: paralel, bağımsız", "Bagging / random forest: parallel, independent"))}
    ${box(10, 50, 70, 34, L("veri", "data"))}
    ${[0, 1, 2].map((i) => arrow(80, 67, 128, 41 + i * 30)).join("")}
    ${[0, 1, 2].map((i) => box(130, 28 + i * 30, 140, 26, L(`örneklem ${i + 1} → ağaç`, `sample ${i + 1} → tree`), "fig-box2")).join("")}
    ${[0, 1, 2].map((i) => arrow(270, 41 + i * 30, 304, 67)).join("")}${box(306, 50, 150, 34, L("oy / ortalama", "vote / average"), "fig-box3", L("varyans ↓", "variance ↓"))}
    ${T(10, 142, L("Boosting: sıralı, her model öncekinin hatasına odaklanır", "Boosting: sequential, each model focuses on the previous one's errors"))}
    ${box(10, 160, 80, 40, "model 1")}${arrow(90, 180, 125, 180)}${box(125, 160, 80, 40, "model 2", "fig-box", L("hataları ağır", "errors count more"))}${arrow(205, 180, 240, 180)}${box(240, 160, 80, 40, "model 3")}${arrow(320, 180, 350, 180)}${box(350, 160, 106, 40, "Σ αₜ·hₜ", "fig-box3", L("yanlılık ↓", "bias ↓"))}
    ${T(235, 236, L("AdaBoost: yanlış örneklerin ağırlığını artırır", "AdaBoost: raises the weight of misclassified examples"), { anchor: "middle", cls: "fig-sub" })}${T(235, 256, L("Gradyan artırma: kalan hataya (kalıntıya) yeni ağaç uydurur", "Gradient boosting: fits a new tree to the remaining error (residual)"), { anchor: "middle", cls: "fig-sub" })}`, L("Topluluk yöntemleri", "Ensemble methods")),

  knnidea: () => {
    const P = [[1, 2, 1], [2, 1, 1], [2, 3, 1], [3, 2, 1], [4, 4, -1], [6, 4, -1], [7, 1, -1], [7, 6, -1]];
    const S = 45, ox = 30, oy = 300, X = (v) => ox + v * S, Y = (v) => oy - v * S;
    let s = `<circle cx="${X(4)}" cy="${Y(3)}" r="${1.2 * S}" class="ring"/><circle cx="${X(4)}" cy="${Y(3)}" r="${Math.sqrt(4) * S + 1}" class="ring" style="stroke:var(--s4)"/>`;
    for (const [a, b, y] of P) s += y > 0 ? `<circle cx="${X(a)}" cy="${Y(b)}" r="7" class="pt-pos"/>` : `<rect x="${X(a) - 6}" y="${Y(b) - 6}" width="12" height="12" class="pt-neg"/>`;
    s += `<rect x="${X(4) - 7}" y="${Y(3) - 7}" width="14" height="14" transform="rotate(45 ${X(4)} ${Y(3)})" class="pt-q"/>`;
    s += T(X(4) + 12, Y(3) + 22, "q") + T(10, 326, L("İç daire, k = 1: en yakın tek komşu kare (−), karar −", "Inner circle, k = 1: the single nearest neighbour is a square (−), decision −"), { cls: "fig-sub" }) + T(10, 346, L("Dış daire, k = 3: içinde 2 daire (+), 1 kare (−), karar +", "Outer circle, k = 3: 2 circles (+) and 1 square (−) inside, decision +"), { cls: "fig-sub" });
    return svg(370, 356, s, L("kNN fikri", "The kNN idea"));
  },
};


// ---------------------------------------------------------------- figures added for the gaps found in the audit
const pt = (x, y, cls, r = 6) => cls === "pos" ? `<circle cx="${x}" cy="${y}" r="${r}" class="pt-pos"/>` : cls === "neg" ? `<rect x="${x - r + 0.5}" y="${y - r + 0.5}" width="${2 * r - 1}" height="${2 * r - 1}" class="pt-neg"/>` : `<circle cx="${x}" cy="${y}" r="${r}" class="fig-gray"/>`;
Object.assign(FIG, {
  cm: () => svg(470, 290, `
    ${T(285, 18, L("Modelin tahmini", "Model's prediction"), { anchor: "middle" })}
    ${T(205, 42, L("Pozitif dedi", "Said positive"), { anchor: "middle", cls: "fig-sub" })}${T(365, 42, L("Negatif dedi", "Said negative"), { anchor: "middle", cls: "fig-sub" })}
    <text x="22" y="165" class="lab" transform="rotate(-90 22 165)" text-anchor="middle">${L("Gerçek sınıf", "Actual class")}</text>
    ${T(80, 112, L("Gerçekte", "Actually"), { anchor: "middle", cls: "fig-sub" })}${T(80, 127, L("pozitif", "positive"), { anchor: "middle", cls: "fig-sub" })}${T(80, 212, L("Gerçekte", "Actually"), { anchor: "middle", cls: "fig-sub" })}${T(80, 227, L("negatif", "negative"), { anchor: "middle", cls: "fig-sub" })}
    <rect x="125" y="52" width="160" height="100" class="fig-ok"/><rect x="285" y="52" width="160" height="100" class="fig-bad"/>
    <rect x="125" y="152" width="160" height="100" class="fig-bad"/><rect x="285" y="152" width="160" height="100" class="fig-ok"/>
    ${T(205, 95, "TP", { anchor: "middle", size: 20 })}${T(205, 117, L("doğru pozitif", "true positive"), { anchor: "middle", cls: "fig-sub" })}${T(205, 132, L("hastaya “hasta”", "“ill” to an ill person"), { anchor: "middle", cls: "fig-sub" })}
    ${T(365, 95, "FN", { anchor: "middle", size: 20 })}${T(365, 117, L("kaçırılan", "missed"), { anchor: "middle", cls: "fig-sub" })}${T(365, 132, L("hastaya “sağlıklı”", "“healthy” to an ill person"), { anchor: "middle", cls: "fig-sub" })}
    ${T(205, 195, "FP", { anchor: "middle", size: 20 })}${T(205, 217, L("yanlış alarm", "false alarm"), { anchor: "middle", cls: "fig-sub" })}${T(205, 232, L("sağlıklıya “hasta”", "“ill” to a healthy person"), { anchor: "middle", cls: "fig-sub" })}
    ${T(365, 195, "TN", { anchor: "middle", size: 20 })}${T(365, 217, L("doğru negatif", "true negative"), { anchor: "middle", cls: "fig-sub" })}${T(365, 232, L("sağlıklıya “sağlıklı”", "“healthy” to a healthy person"), { anchor: "middle", cls: "fig-sub" })}
    ${T(285, 278, L("yeşil köşegen: doğru tahminler · kırmızı: hatalar", "green diagonal: correct predictions · red: errors"), { anchor: "middle", cls: "fig-sub" })}`, L("Karmaşıklık matrisi", "Confusion matrix")),

  cmread: () => {
    // four panels in a 2×2 grid so the numbers stay readable on a phone
    const cell = (x, y, t, n, cls) => `<rect x="${x}" y="${y}" width="80" height="56" class="${cls}"/>${T(x + 40, y + 26, t, { anchor: "middle" })}${T(x + 40, y + 44, n, { anchor: "middle", cls: "fig-sub" })}`;
    const m = (ox, oy, hl, title, formula) => `${T(ox + 80, oy + 18, title, { anchor: "middle" })}
      ${cell(ox, oy + 30, "TP", "4", hl.includes("TP") ? "fig-hl" : "fig-box")}${cell(ox + 80, oy + 30, "FN", "2", hl.includes("FN") ? "fig-hl" : "fig-box")}
      ${cell(ox, oy + 86, "FP", "1", hl.includes("FP") ? "fig-hl" : "fig-box")}${cell(ox + 80, oy + 86, "TN", "3", hl.includes("TN") ? "fig-hl" : "fig-box")}
      ${T(ox + 80, oy + 166, formula, { anchor: "middle", cls: "fig-sub" })}`;
    return svg(400, 370, m(15, 0, ["TP", "FP"], L("Precision: sol sütun", "Precision: left column"), "TP / (TP + FP) = 4/5 = 0.80") + m(225, 0, ["TP", "FN"], L("Recall: üst satır", "Recall: top row"), "TP / (TP + FN) = 4/6 = 0.67") + m(15, 188, ["FP", "TN"], L("Specificity: alt satır", "Specificity: bottom row"), "TN / (TN + FP) = 3/4 = 0.75") + m(225, 188, ["TP", "TN"], L("Accuracy: köşegen", "Accuracy: diagonal"), "(TP + TN) / n = 7/10 = 0.70"), L("Ölçütlerin matristeki yeri", "Where the metrics sit in the matrix"));
  },

  onehot: () => svg(470, 190, `${DEFS}
    ${T(60, 20, L("şehir", "city"), { anchor: "middle" })}
    ${["Ankara", L("İzmir", "Izmir"), "Ankara", L("İstanbul", "Istanbul")].map((c, i) => box(10, 30 + i * 36, 100, 30, c, "fig-box")).join("")}
    ${arrow(118, 95, 170, 95)}
    ${["Ankara", L("İzmir", "Izmir"), L("İstanbul", "Istanbul")].map((c, j) => T(225 + j * 85, 20, c, { anchor: "middle", size: 11 })).join("")}
    ${[[1, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]].map((r, i) => r.map((v, j) => box(185 + j * 85, 30 + i * 36, 80, 30, String(v), v ? "fig-box3" : "fig-box")).join("")).join("")}
    ${T(300, 182, L("her şehir için bir 0/1 sütunu; her satırda tam bir tane 1", "one 0/1 column per city; exactly one 1 in every row"), { anchor: "middle", cls: "fig-sub" })}`, L("One-hot kodlama", "One-hot encoding")),

  aucgrid: (ds) => {
    // ROC drawn on a P×N grid: each + steps up, each − steps right. Column j holds one square per positive ranked
    // above the j-th negative, so the squares under the curve are exactly the correctly ordered (+, −) pairs.
    const seq = String(ds.seq || "+ + − + − −").replace(/[\s,]/g, "").split("").map((c) => "+1p".includes(c));
    const P = seq.filter(Boolean).length, N = seq.length - P;
    const c = Math.min(56, Math.floor(260 / Math.max(P, N))), ox = 112, oy = 30 + P * c;
    const X = (i) => ox + i * c, Y = (j) => oy - j * c;
    let s = DEFS, x = 0, y = 0, good = 0;
    const hs = [];
    for (const pos of seq) { if (pos) y++; else { hs.push(y); x++; } }
    hs.forEach((hgt, j) => {
      for (let r = 0; r < P; r++) s += `<rect x="${X(j)}" y="${Y(r + 1)}" width="${c}" height="${c}" class="${r < hgt ? "auc-ok" : "auc-bad"}"/>`;
      good += hgt;
      s += T(X(j) + c / 2, oy + 16, `${j + 1}. −`, { anchor: "middle", cls: "fig-sub" });
      s += T(X(j) + c / 2, oy + 33, String(hgt), { anchor: "middle" });
    });
    for (let r = 0; r < P; r++) s += T(ox - 8, Y(r + 1) + c / 2 + 4, `${r + 1}. +`, { anchor: "end", cls: "fig-sub" });
    s += T(ox - 8, oy + 33, L("önündeki + sayısı:", "+ examples above it:"), { anchor: "end", cls: "fig-sub", size: 11 });
    // the ROC staircase itself
    let pts = [[0, 0]]; x = 0; y = 0;
    for (const pos of seq) { if (pos) y++; else x++; pts.push([x, y]); }
    s += `<polyline points="${pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(" ")}" class="auc-curve"/>`;
    s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(N)}" y2="${Y(P)}" class="line dash"/>`;
    s += T(X(N) + 8, Y(P) + 4, "ROC", { cls: "fig-sub" });
    s += T(ox + (N * c) / 2, 18, L(`AUC = yeşil kare / bütün kareler = ${good}/${P * N}`, `AUC = green squares / all squares = ${good}/${P * N}`), { anchor: "middle" });
    s += T(ox + (N * c) / 2, oy + 50, L("yatay: negatifler (FPR), dikey: pozitifler (TPR)", "horizontal: negatives (FPR), vertical: positives (TPR)"), { anchor: "middle", cls: "fig-sub", size: 11 });
    return svg(ox + N * c + 50, oy + 60, s, L("AUC ızgarası", "AUC grid"));
  },
  distballs: () => {
    // left: the two ways from x to z (straight line vs city blocks); right: all points at distance 1 (circle vs diamond)
    const S = 34, X = (ox, v) => ox + v * S, Y = (oy, v) => oy - v * S;
    let s = DEFS;
    const grid = (ox, oy, n, m) => { let g = ""; for (let i = 0; i <= n; i++) g += `<line x1="${X(ox, i)}" y1="${Y(oy, 0)}" x2="${X(ox, i)}" y2="${Y(oy, m)}" class="fig-grid"/>`; for (let j = 0; j <= m; j++) g += `<line x1="${X(ox, 0)}" y1="${Y(oy, j)}" x2="${X(ox, n)}" y2="${Y(oy, j)}" class="fig-grid"/>`; return g; };
    // panel 1: x = (1, 1), z = (4, 5)
    const o1 = [20, 250];
    s += grid(o1[0], o1[1], 5, 5);
    s += `<polyline points="${X(o1[0], 1)},${Y(o1[1], 1)} ${X(o1[0], 4)},${Y(o1[1], 1)} ${X(o1[0], 4)},${Y(o1[1], 5)}" fill="none" class="line" style="stroke: var(--neg); stroke-width: 3"/>`;
    s += `<line x1="${X(o1[0], 1)}" y1="${Y(o1[1], 1)}" x2="${X(o1[0], 4)}" y2="${Y(o1[1], 5)}" class="line accent" style="stroke-width: 3"/>`;
    s += pt(X(o1[0], 1), Y(o1[1], 1), "pos") + pt(X(o1[0], 4), Y(o1[1], 5), "pos");
    s += T(X(o1[0], 1) - 10, Y(o1[1], 1) - 8, "x (1, 1)", { anchor: "end", cls: "fig-sub" }) + T(X(o1[0], 4) - 10, Y(o1[1], 5) - 4, "z (4, 5)", { anchor: "end", cls: "fig-sub" });
    s += T(X(o1[0], 2.5), Y(o1[1], 1) + 18, L("3 birim", "3 units"), { anchor: "middle", cls: "fig-sub" }) + T(X(o1[0], 4) + 8, Y(o1[1], 3), L("4 birim", "4 units"), { cls: "fig-sub" });
    s += T(X(o1[0], 2.5), 18, L("Öklid: √(3² + 4²) = 5", "Euclid: √(3² + 4²) = 5"), { anchor: "middle", size: 13 }) + T(X(o1[0], 2.5), 36, "Manhattan: 3 + 4 = 7", { anchor: "middle", size: 13 });
    // panel 2: unit "circles" around the origin
    const o2 = [250, 250], c = [2.5, 2.5];
    s += grid(o2[0], o2[1], 5, 5);
    s += `<ellipse cx="${X(o2[0], c[0])}" cy="${Y(o2[1], c[1])}" rx="${2 * S}" ry="${2 * S}" class="ring" style="stroke: var(--accent); stroke-width: 2.5"/>`;
    s += `<polygon points="${[[c[0] + 2, c[1]], [c[0], c[1] + 2], [c[0] - 2, c[1]], [c[0], c[1] - 2]].map(([a, b]) => `${X(o2[0], a)},${Y(o2[1], b)}`).join(" ")}" fill="none" style="stroke: var(--neg); stroke-width: 2.5"/>`;
    s += pt(X(o2[0], c[0]), Y(o2[1], c[1]), "q", 5) + T(X(o2[0], c[0]) + 8, Y(o2[1], c[1]) + 16, "q", { size: 13 });
    s += T(X(o2[0], 2.5), 18, L("q'ya uzaklığı 2 olan noktalar", "points at distance 2 from q"), { anchor: "middle", size: 13 }) + T(X(o2[0], 2.5), 36, L("Öklid: daire · Manhattan: dörtgen", "Euclid: circle · Manhattan: diamond"), { anchor: "middle", cls: "fig-sub" });
    return svg(440, 270, s, L("Öklid ve Manhattan uzaklığı", "Euclidean and Manhattan distance"));
  },
  pcawalk: () => {
    // the worked example of week 2: A(0,0) B(1,1) C(3,2) D(4,1), mean (2,1), PC1 ∝ (3,1), PC2 ∝ (−1,3)
    const P = [["A", 0, 0], ["B", 1, 1], ["C", 3, 2], ["D", 4, 1]];
    const S = 70, ox = 50, oy = 240, X = (v) => ox + v * S, Y = (v) => oy - v * S;
    const m = [2, 1], u = [3 / Math.sqrt(10), 1 / Math.sqrt(10)], w = [-u[1], u[0]];
    let s = `${DEFS}`;
    for (let i = -0.5; i <= 4.51; i += 0.5) s += `<line x1="${X(i)}" y1="${Y(-0.5)}" x2="${X(i)}" y2="${Y(2.8)}" class="fig-grid"/>`;
    for (let j = -0.5; j <= 2.81; j += 0.5) s += `<line x1="${X(-0.5)}" y1="${Y(j)}" x2="${X(4.5)}" y2="${Y(j)}" class="fig-grid"/>`;
    for (let i = 0; i <= 4; i++) s += T(X(i), Y(-0.5) + 14, i, { anchor: "middle", cls: "fig-sub" });
    for (let j = 0; j <= 2; j++) s += T(X(-0.5) - 6, Y(j) + 4, j, { anchor: "end", cls: "fig-sub" });
    s += `<line x1="${X(m[0] - u[0] * 2.6)}" y1="${Y(m[1] - u[1] * 2.6)}" x2="${X(m[0] + u[0] * 2.6)}" y2="${Y(m[1] + u[1] * 2.6)}" class="line accent" marker-end="url(#ah)"/>`;
    s += `<line x1="${X(m[0])}" y1="${Y(m[1])}" x2="${X(m[0] + w[0] * 1.3)}" y2="${Y(m[1] + w[1] * 1.3)}" class="line dash" marker-end="url(#ah)"/>`;
    for (const [n, a, b] of P) {
      const t = (a - m[0]) * u[0] + (b - m[1]) * u[1], fx = m[0] + t * u[0], fy = m[1] + t * u[1];
      s += `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(fx)}" y2="${Y(fy)}" class="fig-proj"/>`;
      s += `<circle cx="${X(fx)}" cy="${Y(fy)}" r="3" class="fig-gray"/>`;
      // point label away from the PC1 line: points below it get the label underneath, points above it on top
      const below = (a - m[0]) * w[0] + (b - m[1]) * w[1] < 0;
      s += pt(X(a), Y(b), "pos") + T(X(a), Y(b) + (below ? 20 : -11), `${n}(${a}, ${b})`, { anchor: "middle", size: 12 });
    }
    s += pt(X(m[0]), Y(m[1]), "q", 5) + T(X(m[0]) - 8, Y(m[1]) - 8, "μ", { anchor: "end" });
    s += T(X(4.45), Y(1.95), "PC1 ∝ (3, 1)", { anchor: "end", cls: "fig-sub" }) + T(X(m[0] + w[0] * 1.3) - 8, Y(m[1] + w[1] * 1.3) + 4, "PC2 ∝ (−1, 3)", { anchor: "end", cls: "fig-sub" });
    return svg(400, 300, s, L("PCA örneği", "PCA example"));
  },
  pcaaxes: () => {
    const P = [[1, 2], [2, 3], [3, 3], [4, 5], [5, 4], [6, 7]];
    const S = 42, ox = 40, oy = 330, X = (v) => ox + v * S, Y = (v) => oy - v * S;
    const m = [3.5, 4], v1 = [0.72, 0.69], v2 = [-0.69, 0.72];
    let s = `${DEFS}`;
    for (let i = 0; i <= 8; i++) s += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(8)}" class="fig-grid"/><line x1="${X(0)}" y1="${Y(i)}" x2="${X(8)}" y2="${Y(i)}" class="fig-grid"/>`;
    s += `<line x1="${X(m[0] - v1[0] * 4.5)}" y1="${Y(m[1] - v1[1] * 4.5)}" x2="${X(m[0] + v1[0] * 4.5)}" y2="${Y(m[1] + v1[1] * 4.5)}" class="line accent" marker-end="url(#ah)"/>`;
    s += `<line x1="${X(m[0] - v2[0] * 1.3)}" y1="${Y(m[1] - v2[1] * 1.3)}" x2="${X(m[0] + v2[0] * 1.3)}" y2="${Y(m[1] + v2[1] * 1.3)}" class="line dash" marker-end="url(#ah)"/>`;
    for (const [a, b] of P) {
      const t = (a - m[0]) * v1[0] + (b - m[1]) * v1[1];
      s += `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(m[0] + t * v1[0])}" y2="${Y(m[1] + t * v1[1])}" class="fig-proj"/>` + pt(X(a), Y(b), "pos");
    }
    s += pt(X(m[0]), Y(m[1]), "q", 4) + pt(250, 344, "q", 4) + T(260, 348, L("= verinin ortalaması", "= mean of the data"), { cls: "fig-sub" });
    s += T(X(6.4), Y(7.55), L("PC1: en çok yayılma (%95)", "PC1: most spread (95%)"), { anchor: "end", cls: "fig-sub" }) + T(X(1.4), Y(5.6), L("PC2: dik yön (%5)", "PC2: orthogonal direction (5%)"), { cls: "fig-sub" });
    return svg(400, 356, s, L("PCA eksenleri", "PCA axes"));
  },

  rocex: () => lines({ series: [
    { pts: [[0, 0], [0, 0.25], [0, 0.5], [0.25, 0.5], [0.25, 0.75], [0.5, 0.75], [0.5, 1], [0.75, 1], [1, 1]], cls: "curve1", dots: true, name: "model (AUC = 0.81)", color: "pos" },
    { pts: [[0, 0], [1, 1]], cls: "curve3", name: L("rastgele tahmin (AUC = 0.5)", "random guess (AUC = 0.5)"), color: "s3" },
  ], xlim: [0, 1], ylim: [0, 1], xstep: 0.25, ystep: 0.25, xlabel: L("FPR (yanlış alarm oranı)", "FPR (false alarm rate)"), ylabel: "TPR (recall)", aria: L("Örnek ROC", "Example ROC") }),

  residuals: () => {
    const P = [[1, 2], [2, 3], [3, 5], [4, 6]], f = (x) => 0.5 + 1.4 * x;
    const S = 70, ox = 40, oy = 300, X = (v) => ox + v * S, Y = (v) => oy - v * 40;
    let s = "";
    for (let i = 0; i <= 5; i++) s += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(7)}" class="fig-grid"/>${T(X(i), Y(0) + 15, i, { anchor: "middle", cls: "fig-sub" })}`;
    for (let j = 0; j <= 7; j++) s += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(5)}" y2="${Y(j)}" class="fig-grid"/>${T(X(0) - 8, Y(j) + 4, j, { anchor: "end", cls: "fig-sub" })}`;
    s += `<line x1="${X(0)}" y1="${Y(f(0))}" x2="${X(5)}" y2="${Y(f(5))}" class="line accent"/>`;
    for (const [a, b] of P) s += `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(a)}" y2="${Y(f(a))}" class="fig-err"/>` + pt(X(a), Y(b), "pos") + T(X(a) + 8, (Y(b) + Y(f(a))) / 2 + 4, `y − ŷ = ${(b - f(a)).toFixed(1)}`, { cls: "fig-sub" });
    s += T(X(3.4), Y(6.6), "ŷ = 0.5 + 1.4x", { cls: "fig-sub" }) + T(X(5), Y(0) + 30, "x", { anchor: "end" }) + T(X(0) - 30, Y(7), "y");
    return svg(440, 340, s, L("Artıklar", "Residuals"));
  },

  fitpanels: () => {
    const P = [[0.05, 0.3], [0.15, 0.9], [0.25, 1.0], [0.35, 0.55], [0.45, 0.2], [0.55, -0.45], [0.65, -0.9], [0.75, -1.0], [0.85, -0.55], [0.95, 0.1]];
    const panel = (ox, title, fn, sub) => {
      const X = (v) => ox + 10 + v * 130, Y = (v) => 110 - v * 55;
      let s = `<rect x="${ox}" y="30" width="150" height="160" rx="8" class="fig-box"/>${T(ox + 75, 20, title, { anchor: "middle" })}${T(ox + 75, 210, sub, { anchor: "middle", cls: "fig-sub" })}`;
      for (const [a, b] of P) s += pt(X(a), Y(b), "pos", 3.5);
      const pts = Array.from({ length: 81 }, (_, i) => { const x = i / 80; return `${X(x)},${Math.max(32, Math.min(188, Y(fn(x))))}`; }).join(" ");
      return s + `<polyline points="${pts}" class="curve2"/>`;
    };
    const wig = (x) => P.reduce((acc, [xi, yi], i) => acc + yi * P.reduce((m, [xj], j) => (j === i ? m : (m * (x - xj)) / (xi - xj)), 1), 0);
    return svg(500, 225, panel(5, L("yetersiz uyum", "underfitting"), () => 0, L("çok basit: deseni kaçırır", "too simple: misses the pattern")) + panel(175, L("iyi uyum", "good fit"), (x) => Math.sin(2 * Math.PI * x), L("deseni yakalar, gürültüyü değil", "catches the pattern, not the noise")) + panel(345, L("aşırı uyum", "overfitting"), wig, L("her noktadan geçer, savrulur", "passes through every point, swings wildly")), L("Uyum türleri", "Kinds of fit"));
  },

  percupdate: () => {
    // old w = (−1, 1), b = −1.5 misclassifies (4, 4); update with η = 0.1: w = (−0.6, 1.4), b = −1.4 separates all six points
    const S = 52, ox = 40, oy = 290, X = (v) => ox + v * S, Y = (v) => oy - v * S;
    const line = (w, b, cls) => { const x0 = -0.5, x1 = 6; return `<line x1="${X(x0)}" y1="${Y(-(w[0] * x0 + b) / w[1])}" x2="${X(x1)}" y2="${Y(-(w[0] * x1 + b) / w[1])}" class="${cls}"/>`; };
    let s = `${DEFS}<defs><clipPath id="pclip"><rect x="${X(0)}" y="${Y(5)}" width="${X(5.5) - X(0)}" height="${Y(0) - Y(5)}"/></clipPath></defs>`;
    for (let i = 0; i <= 5; i++) s += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(5)}" class="fig-grid"/>${T(X(i), Y(0) + 15, i, { anchor: "middle", cls: "fig-sub" })}`;
    for (let j = 0; j <= 5; j++) s += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(5.5)}" y2="${Y(j)}" class="fig-grid"/>${T(X(0) - 8, Y(j) + 4, j, { anchor: "end", cls: "fig-sub" })}`;
    s += `<g clip-path="url(#pclip)">${line([-1, 1], -1.5, "line ghost")}${line([-0.6, 1.4], -1.4, "line accent")}</g>`;
    for (const [a, c] of [[1, 3], [2, 3.5]]) s += pt(X(a), Y(c), "pos");
    for (const [a, c] of [[1, 1], [3, 1], [4, 2]]) s += pt(X(a), Y(c), "neg");
    s += pt(X(4), Y(4), "pos", 7) + `<circle cx="${X(4)}" cy="${Y(4)}" r="12" class="cur"/>`;
    s += T(X(4), Y(3.45), L("(4, 4): pozitif ama", "(4, 4): positive but"), { anchor: "middle", cls: "fig-sub" }) + T(X(4), Y(3.2), L("eski sınırın eksi tarafında", "on the minus side of the old boundary"), { anchor: "middle", cls: "fig-sub" });
    s += T(X(1.15), Y(1.9), L("eski sınır", "old boundary"), { cls: "fig-sub" }) + T(X(4.6), Y(2.95), L("yeni sınır", "new boundary"), { cls: "fig-sub" });
    return svg(360, 320, s, L("Perceptron güncellemesi", "Perceptron update"));
  },

  softbars: () => {
    const z = [2, 1, 0], e = z.map(Math.exp), sm = e.reduce((a, b) => a + b), p = e.map((v) => v / sm);
    let s = "";
    z.forEach((v, i) => {
      const x = 40 + i * 140;
      s += `<rect x="${x}" y="${150 - v * 30}" width="40" height="${v * 30 + 1}" class="fig-box"/>${T(x + 20, 140 - v * 30, `z = ${v}`, { anchor: "middle", cls: "fig-sub" })}`;
      s += `<rect x="${x + 50}" y="${150 - p[i] * 120}" width="40" height="${p[i] * 120}" class="fig-box3"/>${T(x + 70, 140 - p[i] * 120, `p = ${p[i].toFixed(3)}`, { anchor: "middle", cls: "fig-sub" })}`;
      s += T(x + 45, 172, L(`sınıf ${i + 1}`, `class ${i + 1}`), { anchor: "middle" });
    });
    return svg(450, 190, `<line x1="20" y1="150" x2="430" y2="150" class="fig-arrow"/>` + s + T(225, 14, L("gri: ham skorlar · mavi: softmax olasılıkları (toplam 1)", "grey: raw scores · blue: softmax probabilities (sum 1)"), { anchor: "middle", cls: "fig-sub" }), "Softmax");
  },

  ridgelasso: () => {
    const panel = (ox, title, shape, sub) => {
      const cx = ox + 110, cy = 130;
      let s = `<line x1="${ox + 10}" y1="${cy}" x2="${ox + 210}" y2="${cy}" class="fig-arrow"/><line x1="${cx}" y1="30" x2="${cx}" y2="230" class="fig-arrow"/>${T(ox + 205, cy - 6, "w₁", { anchor: "end", cls: "fig-sub" })}${T(cx + 6, 40, "w₂", { cls: "fig-sub" })}`;
      for (const r of [30, 55, 80]) s += `<ellipse cx="${cx + 85}" cy="${cy - 75}" rx="${r * 1.15}" ry="${r * 0.7}" transform="rotate(-25 ${cx + 85} ${cy - 75})" class="fig-ring"/>`;
      const [l1, l2] = sub;
      s += shape(cx, cy) + T(ox + 110, 18, title, { anchor: "middle" }) + T(ox + 110, 248, l1, { anchor: "middle", cls: "fig-sub" }) + T(ox + 110, 262, l2, { anchor: "middle", cls: "fig-sub" });
      return s;
    };
    const circle = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="48" class="fig-box2"/><circle cx="${cx + 33}" cy="${cy - 35}" r="5" class="fig-dot"/>`;
    const diamond = (cx, cy) => `<polygon points="${cx},${cy - 58} ${cx + 58},${cy} ${cx},${cy + 58} ${cx - 58},${cy}" class="fig-box2"/><circle cx="${cx}" cy="${cy - 58}" r="5" class="fig-dot"/>`;
    return svg(460, 272, panel(5, L("Ridge: ‖w‖² ≤ t (daire)", "Ridge: ‖w‖² ≤ t (circle)"), circle, [L("çözüm yuvarlak kenarda:", "solution on the round edge:"), L("ağırlıklar küçülür, sıfır olmaz", "weights shrink, do not become zero")]) + panel(235, L("Lasso: |w₁| + |w₂| ≤ t (elmas)", "Lasso: |w₁| + |w₂| ≤ t (diamond)"), diamond, [L("çözüm köşede: w₁ = 0,", "solution at a corner: w₁ = 0,"), L("öznitelik modelden atılır", "the feature is dropped from the model")]), L("Ridge ve lasso", "Ridge and lasso"));
  },

  threshline: () => {
    const v = [[2, "E"], [3, "E"], [5, "H"], [7, "H"], [8, "E"]], X = (x) => 40 + (x - 1) * 50;
    let s = `<line x1="${X(1)}" y1="80" x2="${X(9)}" y2="80" class="fig-arrow"/>`;
    for (let i = 1; i <= 9; i++) s += `<line x1="${X(i)}" y1="76" x2="${X(i)}" y2="84" class="fig-arrow"/>${T(X(i), 100, i, { anchor: "middle", cls: "fig-sub" })}`;
    for (const [x, c] of v) s += pt(X(x), 60, c === "E" ? "pos" : "neg", 8) + T(X(x), 40, c === "E" ? L("Evet", "Yes") : L("Hayır", "No"), { anchor: "middle", cls: "fig-sub" });
    for (const [t, good] of [[2.5, 0], [4, 1], [6, 0], [7.5, 1]]) s += `<line x1="${X(t)}" y1="25" x2="${X(t)}" y2="120" class="${good ? "line accent" : "line ghost"}"/>${T(X(t), 138, `t = ${t}`, { anchor: "middle", cls: "fig-sub" })}`;
    return svg(470, 160, s + T(235, 156, L("renkli: sınıfın değiştiği aday eşikler (bakmak yeterli) · gri: değişmeyenler", "coloured: candidate thresholds where the class changes (enough to check) · grey: the rest"), { anchor: "middle", cls: "fig-sub" }), L("Eşik adayları", "Threshold candidates"));
  },

  regstep: () => {
    const P = [[1, 1], [2, 2], [3, 2], [4, 9], [5, 10], [6, 12]];
    const X = (x) => 40 + x * 55, Y = (y) => 220 - y * 15;
    let s = "";
    for (let j = 0; j <= 12; j += 3) s += `<line x1="${X(0.5)}" y1="${Y(j)}" x2="${X(6.5)}" y2="${Y(j)}" class="fig-grid"/>${T(X(0.5) - 6, Y(j) + 4, j, { anchor: "end", cls: "fig-sub" })}`;
    s += `<polyline points="${X(0.6)},${Y(5 / 3)} ${X(3.5)},${Y(5 / 3)} ${X(3.5)},${Y(31 / 3)} ${X(6.4)},${Y(31 / 3)}" class="curve2"/>`;
    s += `<line x1="${X(3.5)}" y1="${Y(13)}" x2="${X(3.5)}" y2="${Y(0)}" class="line ghost"/>${T(X(3.5) + 4, Y(12.5), "x ≤ 3.5 ?", { cls: "fig-sub" })}`;
    for (const [a, b] of P) s += pt(X(a), Y(b), "pos", 5) + T(X(a), Y(0) + 16, a, { anchor: "middle", cls: "fig-sub" });
    s += T(X(1.5), Y(5 / 3) - 8, L("sol yaprak: ortalama 1.67", "left leaf: mean 1.67"), { cls: "fig-sub" }) + T(X(4), Y(31 / 3) - 8, L("sağ yaprak: ortalama 10.33", "right leaf: mean 10.33"), { cls: "fig-sub" });
    return svg(440, 250, s, L("Regresyon ağacı", "Regression tree"));
  },

  prune: () => lines({ series: [
    { pts: [[1, 0.70], [3, 0.80], [5, 0.86], [7, 0.90], [10, 0.92], [15, 0.95], [20, 0.97], [30, 0.99], [40, 1.0]], cls: "curve1", name: L("eğitim doğruluğu", "training accuracy"), color: "pos" },
    { pts: [[1, 0.68], [3, 0.78], [5, 0.85], [7, 0.90], [10, 0.89], [15, 0.87], [20, 0.86], [30, 0.83], [40, 0.82]], cls: "curve2", name: L("doğrulama doğruluğu", "validation accuracy"), color: "neg" },
  ], xlim: [0, 40], ylim: [0.6, 1], xstep: 10, ystep: 0.1, xlabel: L("yaprak sayısı", "number of leaves"), ylabel: L("doğruluk", "accuracy"), aria: L("Budama", "Pruning") }),

  bootstrap: () => {
    const orig = [1, 2, 3, 4, 5], samples = [[1, 1, 2, 4, 5], [2, 3, 3, 4, 4], [1, 2, 2, 5, 5]];
    let s = `${DEFS}${T(20, 22, L("orijinal veri", "original data"))}`;
    orig.forEach((v, i) => { s += box(120 + i * 52, 6, 44, 28, String(v), "fig-box"); });
    samples.forEach((sm, k) => {
      const y = 70 + k * 58;
      s += T(20, y + 20, L(`örneklem ${k + 1}`, `sample ${k + 1}`));
      sm.forEach((v, i) => { s += box(120 + i * 52, y, 44, 28, String(v), "fig-box2"); });
      const out = orig.filter((v) => !sm.includes(v));
      s += T(395, y + 13, L("torba dışı:", "out of bag:"), { cls: "fig-sub" }) + T(395, y + 28, out.join(", "), { cls: "fig-sub" });
    });
    return svg(470, 250, s + T(235, 246, L("yerine koyarak çekiliş: bazı örnekler birden çok, bazıları hiç seçilmez", "sampling with replacement: some examples are picked several times, some never"), { anchor: "middle", cls: "fig-sub" }), "Bootstrap");
  },

  adaweights: () => {
    const names = ["A", "B", "C", "D", "E", "F", "G", "H"];
    const rounds = [[1 / 8, 1 / 8, 1 / 8, 1 / 8, 1 / 8, 1 / 8, 1 / 8, 1 / 8], [1 / 14, 0.5, 1 / 14, 1 / 14, 1 / 14, 1 / 14, 1 / 14, 1 / 14], [0.042, 0.292, 0.25, 0.25, 0.042, 0.042, 0.042, 0.042]];
    const wrong = [[], ["B"], ["C", "D"]];
    let s = "";
    rounds.forEach((w, r) => {
      const ox = 10 + r * 155;
      s += T(ox + 70, 18, [L("başta (eşit)", "at the start (equal)"), L("1. turdan sonra", "after round 1"), L("2. turdan sonra", "after round 2")][r], { anchor: "middle" });
      w.forEach((v, i) => {
        const hgt = v * 260, x = ox + i * 17;
        s += `<rect x="${x}" y="${180 - hgt}" width="13" height="${hgt}" class="${wrong[r].includes(names[i]) ? "fig-bad" : "fig-box3"}"/>${T(x + 6.5, 196, names[i], { anchor: "middle", cls: "fig-sub" })}`;
      });
    });
    return svg(470, 220, s + T(235, 215, L("kırmızı: bir önceki turda yanlış bilinen müşteriler; ağırlıkları büyür", "red: customers misclassified in the previous round; their weights grow"), { anchor: "middle", cls: "fig-sub" }), L("AdaBoost ağırlıkları", "AdaBoost weights"));
  },

  gbstages: () => lines({ series: [
    { pts: [[1, 1], [2, 3], [3, 5], [4, 7]], cls: "curve3", dots: true, name: L("gerçek y", "true y"), color: "s3" },
    { pts: [[0.6, 4], [4.4, 4]], cls: "curve1", name: L("F₀ = 4 (ortalama)", "F₀ = 4 (mean)"), color: "pos" },
    { pts: [[0.6, 3], [2.5, 3], [2.5, 5], [4.4, 5]], cls: "curve2", name: L("F₁ = F₀ + 0.5·kütük", "F₁ = F₀ + 0.5·stump"), color: "neg" },
    { pts: [[0.6, 2.5], [1.5, 2.5], [1.5, 3.5], [2.5, 3.5], [2.5, 4.5], [3.5, 4.5], [3.5, 5.5], [4.4, 5.5]], cls: "curve1", name: L("F₂ (her tur hatanın bir kısmını kapatır)", "F₂ (each round closes part of the error)"), color: "pos" },
  ], xlim: [0.5, 4.5], ylim: [0, 8], xstep: 1, ystep: 2, xlabel: "x", ylabel: L("tahmin", "prediction"), aria: L("Gradyan artırma", "Gradient boosting") }),

  kerneltrick: () => {
    const xs = [-3, -2.5, -2, 2, 2.5, 3], inner = [-1, -0.5, 0, 0.5, 1];
    const p1 = (x) => 30 + (x + 3.5) * 28;
    let s = `${DEFS}${T(118, 18, L("1 boyut: tek eşikle ayrılmaz", "1 dimension: no single threshold separates"), { anchor: "middle" })}<line x1="20" y1="90" x2="215" y2="90" class="fig-arrow"/>`;
    for (const x of xs) s += pt(p1(x), 90, "neg");
    for (const x of inner) s += pt(p1(x), 90, "pos");
    s += T(118, 120, "x", { anchor: "middle", cls: "fig-sub" }) + arrow(225, 90, 255, 90) + T(240, 80, "φ(x) = (x, x²)", { anchor: "middle", cls: "fig-sub" });
    const X = (x) => 270 + (x + 3.5) * 26, Y = (y) => 200 - y * 17;
    s += T(360, 18, L("2 boyut: bir doğruyla ayrılır", "2 dimensions: a line separates"), { anchor: "middle" }) + `<line x1="265" y1="${Y(0)}" x2="455" y2="${Y(0)}" class="fig-arrow"/><line x1="${X(0)}" y1="${Y(10)}" x2="${X(0)}" y2="${Y(0)}" class="fig-arrow"/>`;
    for (const x of xs) s += pt(X(x), Y(x * x), "neg");
    for (const x of inner) s += pt(X(x), Y(x * x), "pos");
    s += `<line x1="265" y1="${Y(2.5)}" x2="455" y2="${Y(2.5)}" class="line accent"/>` + T(450, Y(2.5) - 6, "x² = 2.5", { anchor: "end", cls: "fig-sub" }) + T(X(0) + 6, Y(9.5), "x²", { cls: "fig-sub" });
    return svg(470, 215, s, L("Çekirdek hilesi", "Kernel trick"));
  },

  workflow: () => {
    const steps = ["Problem", L("Veri", "Data"), L("Öznitelikler", "Features"), "Model", L("Değerlendirme", "Evaluation"), L("Kullanım", "Deployment")];
    let s = DEFS;
    // two rows of three, so labels stay readable on a phone; arrows sit in the gaps, never over a box
    const bw = 116, bh = 40, gap = 26, x0 = 6, ys = [8, 92];
    const pos = (i) => [x0 + (i % 3) * (bw + gap), ys[Math.floor(i / 3)]];
    steps.forEach((t, i) => {
      const [x, y] = pos(i);
      s += box(x, y, bw, bh, t, i === 1 || i === 2 ? "fig-box2" : "fig-box");
      if (i % 3 < 2) s += arrow(x + bw + 3, y + bh / 2, x + bw + gap - 3, y + bh / 2);
    });
    const [ax, ay] = pos(2), [bx, by] = pos(3);
    s += `<path d="M${ax + bw / 2},${ay + bh + 2} V${ay + bh + 20} H${bx + bw / 2} V${by - 3}" class="fig-arrow" fill="none" marker-end="url(#ah)"/>`;
    const W = x0 * 2 + 3 * bw + 2 * gap;
    return svg(W, 168, s + T(W / 2, 158, L("Renkli adımlar, zamanın çoğunun geçtiği yerdir: veriyi anlamak ve hazırlamak.", "The coloured steps are where most of the time goes: understanding and preparing the data."), { anchor: "middle", cls: "fig-sub" }), L("İş akışı", "Workflow"));
  },

  learntypes: () => {
    const rnd = ml.rng(5);
    const panel = (ox, title, body, sub) => `<rect x="${ox}" y="28" width="148" height="140" rx="8" class="fig-box"/>${T(ox + 74, 18, title, { anchor: "middle" })}${body}${T(ox + 74, 186, sub, { anchor: "middle", cls: "fig-sub" })}`;
    let a = "", b = "";
    for (let i = 0; i < 7; i++) { a += pt(20 + rnd() * 50, 50 + rnd() * 100, "pos", 5); a += pt(90 + rnd() * 50, 50 + rnd() * 100, "neg", 5); }
    a += `<line x1="80" y1="40" x2="82" y2="160" class="line dash"/>`;
    for (const [cx, cy] of [[200, 70], [270, 90], [225, 140]]) for (let i = 0; i < 6; i++) b += pt(cx + (rnd() - 0.5) * 34, cy + (rnd() - 0.5) * 30, "gray", 4.5);
    const c = `${DEFS}${box(330, 50, 60, 34, L("ajan", "agent"), "fig-box2")}${box(372, 120, 86, 34, L("ortam", "environment"), "fig-box3")}${arrow(392, 72, 425, 118)}${arrow(405, 137, 365, 88)}${T(420, 92, L("eylem", "action"), { cls: "fig-sub" })}${T(318, 125, L("ödül", "reward"), { cls: "fig-sub" })}`;
    return svg(470, 200, panel(5, L("gözetimli", "supervised"), a, L("etiketli örnekler, sınır öğren", "labelled data, learn a boundary")) + panel(160, L("gözetimsiz", "unsupervised"), b, L("etiket yok, grupları bul", "no labels, find groups")) + c + `<rect x="315" y="28" width="150" height="140" rx="8" class="fig-box" style="fill:none"/>` + T(390, 18, L("pekiştirmeli", "reinforcement"), { anchor: "middle" }) + T(390, 186, L("dene, ödüle göre davran", "try, act by the reward"), { anchor: "middle", cls: "fig-sub" }), L("Öğrenme türleri", "Types of learning"));
  },
});


// ---------------------------------------------------------------- sample midterm figures
const MID = [["P1", 0.1, 1, 1], ["P2", 0.3, 0.25, 1], ["P3", 0, 0.75, 1], ["P4", 0.7, 0.75, -1], ["P5", 1, 0, -1], ["P6", 0.4, 0, -1], ["P7", 0.8, 0.5, -1]];
function midPlot(extra, labelNotes = {}) {
  const S = 300, ox = 50, oy = 330, X = (v) => ox + v * S, Y = (v) => oy - v * S;
  let s = `${DEFS}<defs><clipPath id="mclip"><rect x="${X(-0.05)}" y="${Y(1.05)}" width="${X(1.05) - X(-0.05)}" height="${Y(-0.05) - Y(1.05)}"/></clipPath></defs>`;
  for (let i = 0; i <= 10; i += 2) { const v = i / 10; s += `<line x1="${X(v)}" y1="${Y(0)}" x2="${X(v)}" y2="${Y(1)}" class="fig-grid"/><line x1="${X(0)}" y1="${Y(v)}" x2="${X(1)}" y2="${Y(v)}" class="fig-grid"/>${T(X(v), Y(0) + 15, v, { anchor: "middle", cls: "fig-sub" })}${T(X(0) - 8, Y(v) + 4, v, { anchor: "end", cls: "fig-sub" })}`; }
  s += T(X(1), Y(0) + 30, L("x₁′ (rüzgâr, ölçekli)", "x₁′ (wind, scaled)"), { anchor: "end" }) + T(X(0) - 40, Y(1) - 10, L("x₂′ (görüş)", "x₂′ (visibility)"));
  s += `<g clip-path="url(#mclip)">${extra(X, Y)}</g>`;
  for (const [n, a, b, y] of MID) s += pt(X(a), Y(b), y > 0 ? "pos" : "neg", 6) + T(X(a) + 9, Y(b) - 8, n + (labelNotes[n] ? " " + labelNotes[n] : ""), { cls: labelNotes[n] ? "lab" : "fig-sub" });
  return svg(390, 370, s, L("Ölçeklenmiş noktalar", "Scaled points"));
}
Object.assign(FIG, {
  midscatter: () => midPlot((X, Y) => `<line x1="${X(0.35)}" y1="${Y(-0.1)}" x2="${X(0.35)}" y2="${Y(1.1)}" class="line accent"/><line x1="${X(0.26)}" y1="${Y(-0.1)}" x2="${X(0.74)}" y2="${Y(1.1)}" class="line dash"/>`),
  midperc: () => midPlot((X, Y) => `<polygon points="${X(-0.1)},${Y(-0.1)} ${X(1.1)},${Y(1.1)} ${X(-0.1)},${Y(1.1)}" class="region-pos"/><polygon points="${X(-0.1)},${Y(-0.1)} ${X(1.1)},${Y(1.1)} ${X(1.1)},${Y(-0.1)}" class="region-neg"/><line x1="${X(-0.1)}" y1="${Y(-0.1)}" x2="${X(1.1)}" y2="${Y(1.1)}" class="line"/>`, { P2: "(z = −0.05: FN)", P4: "(z = +0.05: FP)" }),
  dronetree: () => {
    const nb = (x, y, t, sub, cls = "fig-box") => box(x - 72, y, 144, 44, t, cls, sub);
    return svg(460, 260, `${DEFS}${nb(230, 10, L("Rüzgâr?", "Wind?"), L("IG = 0.522 (en büyük)", "IG = 0.522 (largest)"))}
      ${arrow(195, 54, 120, 100)}${arrow(265, 54, 340, 100)}${T(132, 82, L("Kuvvetli", "Strong"))}${T(312, 82, L("Hafif", "Light"))}
      ${nb(110, 100, L("→ Hayır", "→ No"), L("4, 5, 7 [0 Evet / 3 Hayır]", "4, 5, 7 [0 Yes / 3 No]"), "fig-box3")}${nb(350, 100, L("Yağış?", "Rain?"), "1, 2, 3, 6 [3 / 1]")}
      ${arrow(320, 144, 270, 190)}${arrow(380, 144, 410, 190)}${T(272, 172, L("Yok", "None"))}${T(402, 172, L("Var", "Some"))}
      ${nb(250, 190, L("→ Evet", "→ Yes"), "1, 2, 3 [3 / 0]", "fig-box3")}${box(368, 190, 88, 44, L("→ Hayır", "→ No"), "fig-box3", "6 [0 / 1]")}`, L("Dron karar ağacı", "Drone decision tree"));
  },
  lambdacurve: () => lines({ series: [
    { pts: [[0, 0.02], [1, 0.05], [2, 0.09], [3, 0.17], [4, 0.33]], cls: "curve1", dots: true, name: L("eğitim hatası", "training error"), color: "pos" },
    { pts: [[0, 0.31], [1, 0.22], [2, 0.14], [3, 0.18], [4, 0.34]], cls: "curve2", dots: true, name: L("doğrulama hatası", "validation error"), color: "neg" },
  ], xlim: [0, 4], ylim: [0, 0.4], xstep: 1, ystep: 0.1, xlabel: "λ: 0 · 0.01 · 0.1 · 1 · 10", ylabel: L("hata", "error"), aria: L("Lambda eğrisi", "Lambda curve") }),
});

// ---------------------------------------------------------------- figures for the final topics (weeks 8, 9, 11)
/** A small framed plot inside a larger SVG: maps [x0,x1]×[y0,y1] to a w×hh box at (ox, oy), draws the axes through 0. */
let panelId = 0;
function panel(ox, oy, w, hh, [x0, x1], [y0, y1]) {
  const X = (v) => ox + ((v - x0) / (x1 - x0)) * w, Y = (v) => oy + hh - ((v - y0) / (y1 - y0)) * hh;
  // everything drawn in the panel is clipped to its frame, so lines and half-planes can be given generously
  const id = "pc" + ++panelId, clip = `clip-path="url(#${id})"`;
  let s = `<clipPath id="${id}"><rect x="${ox}" y="${oy}" width="${w}" height="${hh}" rx="4"/></clipPath><rect x="${ox}" y="${oy}" width="${w}" height="${hh}" rx="4" class="fig-box" style="fill-opacity:0.35"/>`;
  if (y0 < 0 && y1 > 0) s += `<line x1="${ox}" y1="${Y(0)}" x2="${ox + w}" y2="${Y(0)}" class="fig-grid"/>`;
  if (x0 < 0 && x1 > 0) s += `<line x1="${X(0)}" y1="${oy}" x2="${X(0)}" y2="${oy + hh}" class="fig-grid"/>`;
  const poly = (pts, cls, extra = "") => `<polyline points="${pts.map(([a, b]) => `${X(a).toFixed(1)},${Y(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), b))).toFixed(1)}`).join(" ")}" class="${cls}" ${clip} ${extra}/>`;
  const line = (a, b, c, d, cls = "line dash") => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" class="${cls}" ${clip}/>`;
  const dot = (a, b, cls, r = 6) => `<circle cx="${X(a)}" cy="${Y(b)}" r="${r}" class="${cls}"/>`;
  const area = (pts, cls) => `<polygon points="${pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(" ")}" class="${cls}" ${clip}/>`;
  return { X, Y, s, poly, line, dot, area };
}
const sig = (z) => 1 / (1 + Math.exp(-z));

Object.assign(FIG, {
  // every activation with its derivative, one small panel each
  actgrid: () => {
    const Z = range(-4, 4, 160);
    const fs = [
      { n: "step", y: [-0.3, 1.3], g: (z) => (z > 0 ? 1 : 0), d: () => 0, r: "{0, 1}" },
      { n: "sign", y: [-1.4, 1.4], g: (z) => (z > 0 ? 1 : -1), d: () => 0, r: "{−1, +1}" },
      { n: "sigmoid σ", y: [-0.3, 1.3], g: sig, d: (z) => sig(z) * (1 - sig(z)), r: "(0, 1), σ′ ≤ 0.25" },
      { n: "tanh", y: [-1.4, 1.4], g: Math.tanh, d: (z) => 1 - Math.tanh(z) ** 2, r: "(−1, 1), tanh′ ≤ 1" },
      { n: "ReLU", y: [-1, 4.2], g: (z) => Math.max(0, z), d: (z) => (z > 0 ? 1 : 0), r: "[0, ∞)" },
      { n: L("doğrusal", "linear"), y: [-4.2, 4.2], g: (z) => z, d: () => 1, r: "ℝ" },
    ];
    const pw = 140, ph = 92;
    let s = "";
    fs.forEach((F, i) => {
      const ox = 8 + (i % 3) * (pw + 16), oy = 22 + Math.floor(i / 3) * (ph + 40);
      const P = panel(ox, oy, pw, ph, [-4, 4], F.y);
      // a jump is drawn as a vertical segment so step and sign read as steps, not slopes
      const jump = (fn) => Z.flatMap((z, k) => (k && Math.sign(Z[k - 1]) !== Math.sign(z) && fn(Z[k - 1]) !== fn(z) ? [[0, fn(Z[k - 1])], [0, fn(z)], [z, fn(z)]] : [[z, fn(z)]]));
      s += P.s + P.poly(jump(F.d), "curve2", 'stroke-dasharray="5 3"') + P.poly(jump(F.g), "curve1");
      s += T(ox + 6, oy - 7, F.n, {}) + T(ox + pw, oy + ph + 14, F.r, { anchor: "end", cls: "fig-sub" });
    });
    s += `<line x1="10" y1="${2 * (ph + 40) + 16}" x2="34" y2="${2 * (ph + 40) + 16}" class="curve1"/>` + T(40, 2 * (ph + 40) + 20, L("g(z): işlevin kendisi", "g(z): the function"), { cls: "fig-sub" });
    s += `<line x1="200" y1="${2 * (ph + 40) + 16}" x2="224" y2="${2 * (ph + 40) + 16}" class="curve2" stroke-dasharray="5 3"/>` + T(230, 2 * (ph + 40) + 20, L("g′(z): geri yayılımda çarpılan türev", "g′(z): the derivative used in backprop"), { cls: "fig-sub" });
    return svg(3 * (pw + 16) + 4, 2 * (ph + 40) + 28, s, L("Etkinleştirme işlevleri ve türevleri", "Activation functions and their derivatives"));
  },

  // XOR: not separable in the input plane, separable after the hidden layer
  xorplane: () => {
    const A = panel(30, 28, 190, 190, [-0.4, 1.6], [-0.4, 1.6]), B = panel(320, 28, 190, 190, [-0.4, 1.6], [-0.4, 1.6]);
    let s = DEFS + A.s + B.s;
    s += A.area([[-0.4, 0.9], [0.9, -0.4], [1.6, -0.4], [1.6, -0.1], [-0.1, 1.6], [-0.4, 1.6]], "region-pos");
    s += A.line(-0.4, 0.9, 0.9, -0.4) + A.line(-0.1, 1.6, 1.6, -0.1);
    s += T(A.X(0.95), A.Y(-0.32), "h₁", { cls: "fig-sub" }) + T(A.X(1.42), A.Y(0.12), "h₂", { cls: "fig-sub" });
    for (const [a, b, y] of [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]) s += A.dot(a, b, y ? "pt-pos" : "pt-neg") + T(A.X(a) + 8, A.Y(b) - 8, `(${a}, ${b})`, { cls: "fig-sub" });
    s += B.area([[0.5, -0.4], [1.6, -0.4], [1.6, 1.1]], "region-pos") + B.line(0.1, -0.4, 1.6, 1.1);
    s += B.dot(0, 0, "pt-neg") + T(B.X(0) + 8, B.Y(0) - 8, "(0, 0)", { cls: "fig-sub" });
    s += B.dot(1, 0, "pt-pos", 8) + T(B.X(1) - 6, B.Y(0) + 22, L("(0,1) ve (1,0) buraya", "(0,1) and (1,0) land here"), { cls: "fig-sub", anchor: "middle" });
    s += B.dot(1, 1, "pt-neg") + T(B.X(1) - 8, B.Y(1) - 8, "(1, 1)", { cls: "fig-sub", anchor: "end" });
    s += arrow(232, 123, 308, 123) + T(270, 113, L("gizli katman", "hidden layer"), { anchor: "middle", cls: "fig-sub" });
    s += T(125, 16, L("girdi uzayı (x₁, x₂)", "input space (x₁, x₂)"), { anchor: "middle" }) + T(415, 16, L("gizli uzay (h₁, h₂)", "hidden space (h₁, h₂)"), { anchor: "middle" });
    s += T(125, 236, L("tek doğru yetmez; iki doğru bir şerit çizer", "one line is not enough; two lines make a band"), { anchor: "middle", cls: "fig-sub" });
    s += T(415, 236, L("artık tek doğru ayırır: h₁ − h₂ − 0.5", "now one line separates: h₁ − h₂ − 0.5"), { anchor: "middle", cls: "fig-sub" });
    return svg(540, 246, s, L("XOR'un gizli katmanla ayrılması", "XOR separated by a hidden layer"));
  },

  // AND, OR and XOR on the unit square: the first two have a line, XOR has none
  gates: () => {
    const gs = [
      { t: "AND: step(x₁ + x₂ − 1.5)", y: (a, b) => a && b, c: 1.5 },
      { t: "OR: step(x₁ + x₂ − 0.5)", y: (a, b) => a || b, c: 0.5 },
      { t: L("XOR: tek doğru yok", "XOR: no single line"), y: (a, b) => a !== b, c: null },
    ];
    let s = "";
    gs.forEach((g, i) => {
      const P = panel(14 + i * 172, 26, 150, 150, [-0.4, 1.4], [-0.4, 1.4]);
      s += P.s;
      if (g.c !== null) s += P.area([[g.c - 10, 10], [10, g.c - 10], [10, 10]], "region-pos") + P.line(g.c - 10, 10, 10, g.c - 10, "line accent");
      else s += T(P.X(0.5), P.Y(0.5) + 6, "?", { anchor: "middle", size: 22 });
      for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) s += P.dot(a, b, g.y(a, b) ? "pt-pos" : "pt-neg");
      s += T(14 + i * 172 + 75, 16, g.t, { anchor: "middle", cls: "fig-sub" });
    });
    s += T(14, 196, L("dolu mavi: çıktı 1 · kırmızı: çıktı 0 · gölgeli taraf: step 1 verir", "blue: output 1 · red: output 0 · shaded side: step gives 1"), { cls: "fig-sub" });
    return svg(530, 204, s, L("Mantık kapıları birer doğrudur", "Logic gates are lines"));
  },

  // the three regions from the table, each edge labelled with its hidden sign unit
  regions: () => {
    let s = "";
    const lab = (P, a, b, t) => T(P.X(a), P.Y(b), t, { cls: "fig-sub", anchor: "middle" });
    const A = panel(10, 26, 160, 160, [-1, 5], [-1, 5]);
    s += A.s + A.area([[0, 0], [4, 0], [0, 4]], "region-pos") + A.line(0, -1, 0, 5, "line accent") + A.line(-1, 0, 5, 0, "line accent") + A.line(-1, 5, 5, -1, "line accent");
    s += lab(A, -0.5, 2, "h₁") + lab(A, 2, -0.6, "h₂") + lab(A, 2.9, 2.0, "h₃") + T(90, 16, L("üçgenin içi (3 nöron)", "inside the triangle (3 units)"), { anchor: "middle", cls: "fig-sub" });
    const B = panel(190, 26, 160, 160, [0, 4], [0, 3]);
    s += B.s + B.area([[0, 0], [4, 0], [4, 3], [0, 3]], "region-pos") + B.area([[1, 1], [3, 1], [3, 2], [1, 2]], "fig-box");
    for (const [a, b, c, d] of [[1, 0, 1, 3], [3, 0, 3, 3], [0, 1, 4, 1], [0, 2, 4, 2]]) s += B.line(a, b, c, d, "line accent");
    s += lab(B, 0.75, 2.6, "h₁") + lab(B, 3.25, 2.6, "h₂") + lab(B, 3.6, 0.75, "h₃") + lab(B, 3.6, 2.15, "h₄") + T(270, 16, L("dikdörtgenin dışı (4 nöron)", "outside the rectangle (4 units)"), { anchor: "middle", cls: "fig-sub" });
    const C = panel(370, 26, 160, 160, [-3, 3], [-1, 7]);
    s += C.s + C.area([[-3, -1], [-1 / 3, -1], [2, 6], [-3, 6]], "region-pos") + C.line(-1 / 3, -1, 7 / 3, 7, "line accent") + C.line(-3, 6, 3, 6, "line accent");
    s += lab(C, 1.75, 3.2, "h₁") + lab(C, -2.2, 6.4, "h₂") + T(450, 16, L("kama (2 nöron)", "wedge (2 units)"), { anchor: "middle", cls: "fig-sub" });
    s += T(10, 204, L("gölgeli bölge: ağın 1 verdiği yer · her çizgi bir gizli sign nöronu", "shaded: where the network outputs 1 · each line is one hidden sign unit"), { cls: "fig-sub" });
    return svg(540, 212, s, L("Bölge tanıyan ağlar", "Networks that recognise regions"));
  },

  // the same quadratic loss with three learning rates: exact, since w_t = (1 − 2η)^t
  lrloss: () => lines({ series: [
    { pts: range(0, 20, 20).map((t) => [t, (1 - 2 * 0.02) ** (2 * t)]), cls: "curve3", dots: true, name: L("η = 0.02: çok küçük, yavaş iner", "η = 0.02: too small, slow"), color: "s3" },
    { pts: range(0, 20, 20).map((t) => [t, (1 - 2 * 0.3) ** (2 * t)]), cls: "curve1", dots: true, name: L("η = 0.3: uygun, hızla iner", "η = 0.3: good, fast"), color: "pos" },
    { pts: range(0, 20, 20).map((t) => [t, (1 - 2 * 1.04) ** (2 * t)]), cls: "curve2", dots: true, name: L("η = 1.04: çok büyük, ıraksar", "η = 1.04: too large, diverges"), color: "neg" },
  ], xlim: [0, 20], ylim: [0, 1.6], xstep: 5, ystep: 0.5, xlabel: L("adım t", "step t"), ylabel: L("kayıp L(w) = w²", "loss L(w) = w²"), aria: L("Öğrenme hızı ve kayıp", "Learning rate and loss") }),

  // plain gradient descent zig-zags across a narrow valley; momentum averages the zig-zag away
  optpaths: () => {
    const f = (x, y) => [0.15 * x, 3 * y];          // gradient of 0.5·(0.15x² + 3y²): steep across, flat along
    const gd = [[-9, 2]], mo = [[-9, 2]];
    for (let t = 0, p = [-9, 2]; t < 20; t++) { const g = f(...p); p = [p[0] - 0.6 * g[0], p[1] - 0.6 * g[1]]; gd.push(p); }
    for (let t = 0, p = [-9, 2], m = [0, 0]; t < 20; t++) { const g = f(...p); m = [0.7 * m[0] + g[0], 0.7 * m[1] + g[1]]; p = [p[0] - 0.25 * m[0], p[1] - 0.25 * m[1]]; mo.push(p); }
    const P = panel(10, 10, 500, 200, [-10, 2], [-2.5, 2.5]);
    let s = P.s;
    for (const r of [1, 3, 5, 7, 9]) s += `<ellipse cx="${P.X(0)}" cy="${P.Y(0)}" rx="${P.X(r) - P.X(0)}" ry="${P.Y(0) - P.Y(r / Math.sqrt(20))}" class="fig-grid" fill="none"/>`;
    s += P.poly(gd, "curve2") + gd.map(([a, b]) => P.dot(a, b, "pt-neg", 2.5)).join("") + P.poly(mo, "curve1") + mo.map(([a, b]) => P.dot(a, b, "pt-pos", 2.5)).join("");
    s += P.dot(0, 0, "pt-q", 5) + T(P.X(0) + 8, P.Y(0) + 16, L("en küçük", "minimum"), { cls: "fig-sub" });
    s += `<line x1="16" y1="228" x2="40" y2="228" class="curve2"/>` + T(46, 232, L("SGD (η = 0.6), 20 adım: dar vadide sağa sola salınır, dibe yavaş yaklaşır", "SGD (η = 0.6), 20 steps: zig-zags across the valley and creeps toward the bottom"), { cls: "fig-sub" });
    s += `<line x1="16" y1="246" x2="40" y2="246" class="curve1"/>` + T(46, 250, L("momentum (η = 0.25, β = 0.7), 20 adım: salınım söner, vadi boyunca hızlanıp dibe varır", "momentum (η = 0.25, β = 0.7), 20 steps: the zig-zag dies out, it speeds along the valley and reaches the bottom"), { cls: "fig-sub" });
    return svg(520, 258, s, L("SGD ve momentumun yolu", "Paths of SGD and momentum"));
  },

  // training loss keeps falling, validation loss turns up: stop at its minimum
  earlystop: () => {
    const tr = (t) => 2 * Math.exp(-t / 7) + 0.1, va = (t) => 2 * Math.exp(-t / 7) + 0.3 + 0.0016 * t * t;
    const T0 = range(0, 50, 100), best = T0.reduce((a, t) => (va(t) < va(a) ? t : a), 0);
    return lines({ series: [
      { pts: T0.map((t) => [t, tr(t)]), cls: "curve1", name: L("eğitim kaybı: hep düşer", "training loss: keeps falling"), color: "pos" },
      { pts: T0.map((t) => [t, va(t)]), cls: "curve2", name: L("doğrulama kaybı: bir yerden sonra artar", "validation loss: turns up after a while"), color: "neg" },
      { pts: [[best, 0], [best, 2.5]], cls: "curve3", name: L(`en iyi epoch ≈ ${Math.round(best)}: ağırlıklar buradan alınır`, `best epoch ≈ ${Math.round(best)}: keep these weights`), color: "s3" },
    ], xlim: [0, 50], ylim: [0, 2.5], xstep: 10, ystep: 0.5, xlabel: "epoch", ylabel: L("kayıp", "loss"), aria: L("Erken durdurma", "Early stopping") });
  },

  // dropout: a different random sub-network at every training step
  dropout: () => {
    const layers = [3, 4, 4, 2], off = [[], [1, 3], [0, 2], []];
    const net = (ox, drop, title) => {
      const pos = layers.map((n, l) => Array.from({ length: n }, (_, i) => [ox + 20 + l * 66, 40 + (i + 0.5) * (150 / n)]));
      let s = T(ox + 119, 16, title, { anchor: "middle", cls: "fig-sub" });
      for (let l = 0; l + 1 < layers.length; l++) pos[l].forEach((a, i) => pos[l + 1].forEach((b, j) => {
        const dead = drop && (off[l].includes(i) || off[l + 1].includes(j));
        if (!dead) s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="fig-arrow" stroke-opacity="0.55"/>`;
      }));
      pos.forEach((col, l) => col.forEach(([x, y], i) => {
        const dead = drop && off[l].includes(i);
        s += `<circle cx="${x}" cy="${y}" r="11" class="${l === 0 ? "fig-box2" : l === 3 ? "fig-box3" : "fig-box"}" ${dead ? 'opacity="0.3"' : ""}/>`;
        if (dead) s += `<path d="M${x - 7},${y - 7} L${x + 7},${y + 7} M${x - 7},${y + 7} L${x + 7},${y - 7}" class="line"/>`;
      }));
      return s;
    };
    return svg(520, 206, net(0, false, L("tam ağ (test)", "full network (test time)")) + net(270, true, L("bir eğitim adımı: p = 0.5 ile kapananlar", "one training step: units dropped with p = 0.5"))
      + T(10, 200, L("her adımda başka nöronlar kapanır; testte hepsi açıktır ve çıktılar buna göre ölçeklenir", "different units are dropped at every step; at test time all are on and outputs are scaled"), { cls: "fig-sub" }), "Dropout");
  },

  // weights of a fully connected first layer vs a convolution layer, on a log scale
  fcparams: () => {
    const rows = [
      [L("5×5 gri, 3 nöron", "5×5 grey, 3 units"), 75, "75", "fig-box"],
      [L("5×5 renkli, 3 nöron", "5×5 colour, 3 units"), 225, "225", "fig-box"],
      [L("1000×1000 renkli, 3 nöron", "1000×1000 colour, 3 units"), 9e6, "9·10⁶", "fig-box"],
      [L("224×224 renkli, 4096 nöron", "224×224 colour, 4096 units"), 6.2e8, "6.2·10⁸", "fig-box"],
      [L("1000×1000 renkli, 1000 nöron", "1000×1000 colour, 1000 units"), 3e9, "3·10⁹", "fig-box"],
      [L("evrişim: 64 filtre 3×3×3 (her boyutta)", "conv: 64 filters 3×3×3 (any size)"), 1792, "1792", "fig-box3"],
    ];
    const x0 = 210, W = 290, X = (v) => x0 + (Math.log10(v) / 10) * W;
    let s = "";
    for (let k = 0; k <= 10; k += 2) s += `<line x1="${X(10 ** k)}" y1="14" x2="${X(10 ** k)}" y2="${20 + rows.length * 30}" class="fig-grid"/>` + T(X(10 ** k), 34 + rows.length * 30, `10${"⁰¹²³⁴⁵⁶⁷⁸⁹"[k] || "¹⁰"}`.replace("10¹⁰", "10¹⁰"), { anchor: "middle", cls: "fig-sub" });
    rows.forEach(([name, v, txt, cls], i) => {
      const y = 18 + i * 30;
      s += T(x0 - 8, y + 15, name, { anchor: "end", cls: "fig-sub" }) + `<rect x="${x0}" y="${y}" width="${X(v) - x0}" height="20" rx="3" class="${cls}"/>` + T(X(v) + 6, y + 15, txt, { cls: "fig-sub" });
    });
    s += T(x0, 52 + rows.length * 30, L("ağırlık sayısı (logaritmik ölçek: her çizgi 100 kat)", "number of weights (log scale: each line is 100×)"), { cls: "fig-sub" });
    return svg(560, 60 + rows.length * 30, s, L("Tam bağlı katmanla evrişimin ağırlık sayısı", "Weights of a fully connected layer vs a convolution"));
  },

  // year vs depth, bubble area ∝ parameters
  archs: () => {
    const A = [["LeNet-5", 1998, 5, 0.06], ["AlexNet", 2012, 8, 60], ["VGG-16", 2014, 16, 138], ["GoogLeNet", 2014, 22, 7], ["ResNet-50", 2015, 50, 25]];
    const P = panel(46, 14, 440, 200, [1996, 2022], [0, 56]), left = ["VGG-16", "AlexNet", "ResNet-50"];
    let s = P.s;
    for (let d = 10; d <= 50; d += 10) s += `<line x1="${P.X(1996)}" y1="${P.Y(d)}" x2="${P.X(2022)}" y2="${P.Y(d)}" class="fig-grid"/>` + T(P.X(1996) - 6, P.Y(d) + 4, String(d), { anchor: "end", cls: "fig-sub" });
    for (const y of [2000, 2005, 2010, 2015, 2020]) s += T(P.X(y), 230, String(y), { anchor: "middle", cls: "fig-sub" });
    A.forEach(([n, y, d, p], i) => {
      const r = 4 + Math.sqrt(p) * 2.1;
      s += `<circle cx="${P.X(y)}" cy="${P.Y(d)}" r="${r}" class="kc${i % 4}" opacity="0.6"/>` + T(P.X(y) + (left.includes(n) ? -r - 4 : r + 4), P.Y(d) + 4, `${n} (${p < 1 ? L("60 bin", "60k") : p + L(" milyon", "M")})`, { cls: "fig-sub", anchor: left.includes(n) ? "end" : null });
    });
    s += T(4, 12, L("katman sayısı", "depth (layers)"), { cls: "fig-sub" }) + T(486, 246, L("daire alanı ∝ parametre sayısı", "circle area ∝ parameters"), { anchor: "end", cls: "fig-sub" });
    return svg(500, 252, s, L("CNN mimarileri: yıl, derinlik, parametre", "CNN architectures: year, depth, parameters"));
  },

  // where k-means goes wrong: rings and clusters of very different size
  kmeansfail: () => {
    const R = ml.rng(11), ring = [];
    for (let i = 0; i < 26; i++) { const a = (2 * Math.PI * i) / 26; ring.push([0.6 * Math.cos(a) + 0.1 * (R() - 0.5), 0.6 * Math.sin(a) + 0.1 * (R() - 0.5), 0]); }
    for (let i = 0; i < 34; i++) { const a = (2 * Math.PI * i) / 34; ring.push([2 * Math.cos(a) + 0.15 * (R() - 0.5), 2 * Math.sin(a) + 0.15 * (R() - 0.5), 1]); }
    const big = [], g = () => R() + R() + R() - 1.5;
    for (let i = 0; i < 40; i++) big.push([g() * 2.6, g() * 1.4, 0]);
    for (let i = 0; i < 10; i++) big.push([3.4 + (R() - 0.5) * 0.5, (R() - 0.5) * 0.5, 1]);
    const lloyd = (P, c) => { for (let it = 0; it < 20; it++) { const a = P.map((p) => (ml.dist.euclid(p.slice(0, 2), c[0]) <= ml.dist.euclid(p.slice(0, 2), c[1]) ? 0 : 1)); c = [0, 1].map((k) => { const m = P.filter((_, i) => a[i] === k); return m.length ? [ml.sum(m.map((p) => p[0])) / m.length, ml.sum(m.map((p) => p[1])) / m.length] : c[k]; }); } return { c, a: P.map((p) => (ml.dist.euclid(p.slice(0, 2), c[0]) <= ml.dist.euclid(p.slice(0, 2), c[1]) ? 0 : 1)) }; };
    const draw = (P, ox, rng, init, title) => {
      const Q = panel(ox, 26, 240, 200, rng[0], rng[1]), r = lloyd(P, init);
      let s = Q.s + P.map((p, i) => Q.dot(p[0], p[1], `kc${r.a[i]}`, 3.6)).join("") + r.c.map((c, k) => Q.dot(c[0], c[1], `kring kc${k}`, 9)).join("");
      return s + T(ox + 120, 16, title, { anchor: "middle", cls: "fig-sub" });
    };
    return svg(510, 258, draw(ring, 6, [[-2.6, 2.6], [-2.4, 2.4]], [[-1, 0], [1, 0]], L("iç içe halkalar: düz bir sınırla ikiye böler", "nested rings: split by a straight boundary"))
      + draw(big, 264, [[-3.2, 4.2], [-2.6, 2.6]], [[-1, 0], [3, 0]], L("geniş küme ile küçük küme: geniş kümeyi böler", "a wide and a small cluster: the wide one is cut"))
      + T(6, 246, L("renkler k-ortalamaların bulduğu kümeler, halkalar merkezler; gerçek gruplar başka", "colours: clusters found by k-means, rings: centres; the true groups differ"), { cls: "fig-sub" }), L("k-ortalamaların zayıflıkları", "Where k-means fails"));
  },

  // silhouette of one point: a = mean distance to its own cluster, b = to the nearest other one
  silhouette: () => {
    const C1 = [[1, 1], [1.6, 1.4], [1.2, 2], [2, 1.8]], C2 = [[4.2, 1.2], [4.8, 1.8], [4.4, 2.4]], p = C1[3];
    const a = ml.sum(C1.slice(0, 3).map((q) => ml.dist.euclid(p, q))) / 3, b = ml.sum(C2.map((q) => ml.dist.euclid(p, q))) / 3, sv = (b - a) / Math.max(a, b);
    const P = panel(10, 10, 360, 170, [0.4, 5.4], [0.5, 2.9]);
    let s = P.s;
    C1.slice(0, 3).forEach((q) => { s += P.line(p[0], p[1], q[0], q[1], "line accent"); });
    C2.forEach((q) => { s += P.line(p[0], p[1], q[0], q[1]); });
    s += C1.map((q) => P.dot(q[0], q[1], "kc0", 6)).join("") + C2.map((q) => P.dot(q[0], q[1], "kc1", 6)).join("") + P.dot(p[0], p[1], "pt-q", 7) + T(P.X(p[0]) - 2, P.Y(p[1]) - 12, "i", { anchor: "middle" });
    s += T(384, 50, `a(i) = ${f2(a)}`, {}) + T(384, 68, L("kendi kümesine ortalama", "mean to own cluster"), { cls: "fig-sub" });
    s += T(384, 98, `b(i) = ${f2(b)}`, {}) + T(384, 116, L("en yakın öteki kümeye", "mean to nearest other"), { cls: "fig-sub" });
    s += T(384, 146, `s(i) = (b − a)/max = ${f2(sv)}`, {}) + T(384, 164, L("1'e yakın: doğru kümede", "near 1: in the right cluster"), { cls: "fig-sub" });
    return svg(560, 190, s, L("Siluet katsayısı", "Silhouette coefficient"));
  },

  // two classes with Gaussian likelihoods: Bayes picks the larger p(x|C)·P(C)
  bayescurves: () => {
    const N = (x, m, sd) => Math.exp(-((x - m) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
    const a = (x) => 0.6 * N(x, 2, 1), b = (x) => 0.4 * N(x, 5, 1.2), X = range(-1, 9, 200);
    const cut = X.find((x) => x > 2 && b(x) > a(x));
    return lines({ series: [
      { pts: X.map((x) => [x, a(x)]), cls: "curve1", name: "p(x | C₁)·P(C₁), P(C₁) = 0.6", color: "pos" },
      { pts: X.map((x) => [x, b(x)]), cls: "curve2", name: "p(x | C₂)·P(C₂), P(C₂) = 0.4", color: "neg" },
      { pts: [[cut, 0], [cut, 0.26]], cls: "curve3", name: L(`karar sınırı x ≈ ${f2(cut)}: solunda C₁, sağında C₂`, `decision boundary x ≈ ${f2(cut)}: C₁ to the left, C₂ to the right`), color: "s3" },
    ], xlim: [-1, 9], ylim: [0, 0.26], xstep: 1, ystep: 0.05, xlabel: "x", ylabel: L("p(x | C)·P(C)", "p(x | C)·P(C)"), aria: L("Bayes karar sınırı", "Bayes decision boundary") });
  },

  // −log₂ p: the surprise of an outcome, used by entropy
  surprise: () => lines({ series: [
    { pts: range(0.02, 1, 98).map((p) => [p, -Math.log2(p)]), cls: "curve1", name: "−log₂ p", color: "pos" },
    { pts: range(0.001, 0.999, 120).map((p) => [p, ml.entropy([p, 1 - p])]), cls: "curve2", name: L("H(p) iki sınıf", "H(p), two classes"), color: "neg" },
    { pts: [0.5, 0.25, 0.125].map((p) => [p, -Math.log2(p)]), cls: "curve3", dots: true, noLine: true, name: L("½ → 1, ¼ → 2, ⅛ → 3 bit", "½ → 1, ¼ → 2, ⅛ → 3 bits"), color: "s3" },
  ], xlim: [0, 1], ylim: [0, 4], xstep: 0.25, ystep: 1, xlabel: "p", ylabel: L("bit", "bits"), aria: "−log₂ p" }),
});
const f2 = (v) => String(+v.toFixed(2));

export function figure(ds) {
  const make = FIG[ds.fig];
  if (!make) return h("p", { class: "err" }, L("Bilinmeyen şekil: ", "Unknown figure: ") + ds.fig);
  return h("figure", { class: "fig" }, make(ds), ds.formula ? h("div", { class: "formula fig-formula" }, ds.formula.split(/\s{2,}·\s{2,}/).map((part) => h("span", { class: "ff" }, part.trim()))) : null, ds.legend ? h("p", { class: "formula-legend" }, h("b", {}, L("Burada: ", "Here: ")), ds.legend) : null, ds.caption ? h("figcaption", {}, ds.caption) : null);
}

// Numbered practice (question bank) and the full-length practice final, in the five sections of the final: A next step, B tables and code, C term list,
// D ordering and matching, E word bank. A page places <div data-widget="qbank" data-set="next|read|terms|order|words">.
import { h, L, LANG, frame, button, store } from "./lib/ui.js";
import { typesetLater } from "./lib/tex.js";
import { SOL_NEXT, SOL_READ, SOL_MOCK_A, SOL_MOCK_B, TERM_WHY, solHtml, autoSolHtml } from "./qsol.js";

const T = (tr, en) => L(tr, en);
const tbl = (head, rows) => `<table class="simple"><thead><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table>`;
const mat = (M) => `<span class="mat" style="--cols:${M[0].length}">${M.flat().map((c) => `<span>${c}</span>`).join("")}</span>`;
const opts = (rows) => tbl([T("Harf", "Letter"), T("Seçenek", "Option")], rows);

// ------------------------------------------------------------------ A: the next step
const NEXT = [
  { title: T("Karışıklık matrisi", "Confusion matrix"),
    intro: T("İkili bir sınıflandırıcı 20 test örneğinde değerlendiriliyor. Tablo örnekleri gerçek sınıfa ve tahmin edilen sınıfa göre sayıyor.", "A binary classifier is evaluated on 20 test examples. The table counts the examples by true class and predicted class."),
    table: tbl(["", T("Tahmin +", "Predicted +"), T("Tahmin −", "Predicted −")], [[T("Gerçek +", "True +"), 7, 3], [T("Gerçek −", "True −"), 2, 8]]),
    items: [
      { q: T("Kesinliği (precision) yazın.", "Write the precision."), a: { n: [7 / 9], show: "7/9 ≈ 0.778" },
        why: T("Kesinlik = TP / (TP + FP) = 7 / (7 + 2) = 7/9 ≈ 0.778.", "Precision = TP / (TP + FP) = 7 / (7 + 2) = 7/9 ≈ 0.778.") },
      { q: T("F1 skorunu yazın.", "Write the F1 score."), a: { n: [14 / 19], show: "14/19 ≈ 0.737" },
        why: T("F1 = 2TP / (2TP + FP + FN) = 14 / (14 + 2 + 3) = 14/19 ≈ 0.737. Aynı sonuç 2PR / (P + R) formülünden de çıkar (P = 7/9, R = 7/10).", "F1 = 2TP / (2TP + FP + FN) = 14 / (14 + 2 + 3) = 14/19 ≈ 0.737. The formula 2PR / (P + R) gives the same result (P = 7/9, R = 7/10).") },
      { q: T("Yanlış pozitif oranını (FPR) yazın.", "Write the false positive rate (FPR)."), a: { n: [0.2] },
        why: T("FPR = FP / (FP + TN) = 2 / (2 + 8) = 0.2.", "FPR = FP / (FP + TN) = 2 / (2 + 8) = 0.2.") },
    ] },
  { title: T("Ölçekleme", "Scaling"),
    items: [
      { q: T("Bir özniteliğin değerleri 2, 6, 10, 18. Min-max ölçeklemeyle [0, 1] aralığına taşınınca 6 değeri kaç olur?", "A feature takes the values 2, 6, 10, 18. What does the value 6 become after min-max scaling to [0, 1]?"), a: { n: [0.25] },
        why: T("(x − min) / (max − min) = (6 − 2) / (18 − 2) = 4/16 = 0.25.", "(x − min) / (max − min) = (6 − 2) / (18 − 2) = 4/16 = 0.25.") },
      { q: T("Değerler 2, 4, 4, 4, 5, 5, 7, 9. Standart sapma n'ye bölünerek hesaplanıyor. 9 değerinin z-skorunu yazın.", "The values are 2, 4, 4, 4, 5, 5, 7, 9. The standard deviation divides by n. Write the z-score of the value 9."), a: { n: [2] },
        why: T("Ortalama 40/8 = 5. Farkların kareleri 9, 1, 1, 1, 0, 0, 4, 16; toplamı 32, n'ye bölünce varyans 4, standart sapma 2. z = (9 − 5) / 2 = 2.", "The mean is 40/8 = 5. The squared deviations are 9, 1, 1, 1, 0, 0, 4, 16; their sum is 32, so the variance is 32/8 = 4 and the standard deviation is 2. z = (9 − 5) / 2 = 2.") },
    ] },
  { title: T("kNN", "kNN"),
    intro: T("Sorgu noktası (0, 0). Uzaklık Öklid uzaklığıdır. Cevap olarak sınıfı (+ ya da −) yazın.", "The query point is (0, 0). The distance is Euclidean. Write the class (+ or −) as the answer."),
    table: tbl([T("Nokta", "Point"), "x₁", "x₂", T("Sınıf", "Class")], [["P1", 1, 0, "+"], ["P2", 1, 1, "−"], ["P3", 0, 2, "−"], ["P4", "−2", "−1", "+"], ["P5", 2, 2, "+"]]),
    items: [
      { q: T("k = 3 için tahmin edilen sınıfı yazın.", "Write the predicted class for k = 3."), a: { t: ["-", "negatif", "negative", "eksi"], show: "−" },
        why: T("Uzaklıklar: P1 = 1, P2 = √2 ≈ 1.41, P3 = 2, P4 = √5 ≈ 2.24, P5 = √8 ≈ 2.83. En yakın üç nokta P1 (+), P2 (−), P3 (−); çoğunluk −.", "Distances: P1 = 1, P2 = √2 ≈ 1.41, P3 = 2, P4 = √5 ≈ 2.24, P5 = √8 ≈ 2.83. The three nearest are P1 (+), P2 (−), P3 (−); the majority is −.") },
      { q: T("k = 5 için tahmin edilen sınıfı yazın.", "Write the predicted class for k = 5."), a: { t: ["+", "pozitif", "positive", "artı"], show: "+" },
        why: T("Beş noktanın hepsi oy verir: üç + (P1, P4, P5) ve iki − (P2, P3). Çoğunluk +.", "All five points vote: three + (P1, P4, P5) and two − (P2, P3). The majority is +.") },
    ] },
  { title: T("Doğrusal regresyonda gradyan inişi", "Gradient descent for linear regression"),
    intro: T("Model ŷ = wx + b, tek eğitim örneği x = 1, y = 4. Kayıp L = (y − ŷ)². Mevcut değerler w = 1, b = 0.", "The model is ŷ = wx + b with a single training example x = 1, y = 4. The loss is L = (y − ŷ)². Current values: w = 1, b = 0."),
    items: [
      { q: T("Mevcut değerlerdeki L kaybını yazın.", "Write the loss L at the current values."), a: { n: [9] },
        why: T("ŷ = 1 · 1 + 0 = 1, L = (4 − 1)² = 9.", "ŷ = 1 · 1 + 0 = 1, so L = (4 − 1)² = 9.") },
      { q: T("η = 0.1 ile tek adım atılıyor ve iki parametre aynı anda güncelleniyor. Adımdan sonraki (w, b) değerini yazın.", "One step is taken with η = 0.1 and both parameters are updated at the same time. Write (w, b) after the step."), a: { n: [1.6, 0.6], show: "(1.6, 0.6)" },
        why: T("∂L/∂w = −2(y − ŷ)x = −6 ve ∂L/∂b = −2(y − ŷ) = −6. w = 1 − 0.1 · (−6) = 1.6, b = 0 − 0.1 · (−6) = 0.6.", "∂L/∂w = −2(y − ŷ)x = −6 and ∂L/∂b = −2(y − ŷ) = −6. w = 1 − 0.1 · (−6) = 1.6 and b = 0 − 0.1 · (−6) = 0.6.") },
    ] },
  { title: T("Lojistik regresyon ve çapraz entropi", "Logistic regression and cross-entropy"),
    intro: T("p = σ(w·x + b), w = (1, −1), b = 0. Örnek x = (2, 2), y = 1. Kayıp çapraz entropidir; w'ye göre gradyanı (p − y)x olur.", "p = σ(w·x + b) with w = (1, −1) and b = 0. The example is x = (2, 2), y = 1. The loss is the cross-entropy; its gradient with respect to w is (p − y)x."),
    items: [
      { q: T("p değerini yazın.", "Write p."), a: { n: [0.5] },
        why: T("w·x + b = 2 − 2 + 0 = 0 ve σ(0) = 0.5.", "w·x + b = 2 − 2 + 0 = 0 and σ(0) = 0.5.") },
      { q: T("η = 0.5 ile tek gradyan inişi adımından sonraki w vektörünü yazın.", "Write the vector w after one gradient descent step with η = 0.5."), a: { n: [1.5, -0.5], show: "(1.5, −0.5)" },
        why: T("Gradyan (0.5 − 1)(2, 2) = (−1, −1). w − 0.5 · (−1, −1) = (1 + 0.5, −1 + 0.5) = (1.5, −0.5).", "The gradient is (0.5 − 1)(2, 2) = (−1, −1). w − 0.5 · (−1, −1) = (1 + 0.5, −1 + 0.5) = (1.5, −0.5).") },
      { q: T("Başka bir sınıflandırıcının softmax çıktısı (0.25, 0.5, 0.25), doğru sınıf ise 1. sınıf. Çapraz entropi kaybını yazın (ln 2 = 0.693).", "Another classifier's softmax output is (0.25, 0.5, 0.25) and the true class is class 1. Write the cross-entropy loss (ln 2 = 0.693)."), a: { n: [Math.log(4)], show: "ln 4 ≈ 1.386" },
        why: T("Kayıp yalnızca doğru sınıfın olasılığına bakar: −ln 0.25 = ln 4 = 2 ln 2 ≈ 1.386.", "The loss looks only at the probability of the true class: −ln 0.25 = ln 4 = 2 ln 2 ≈ 1.386.") },
    ] },
  { title: T("Perceptron", "Perceptron"),
    intro: T("Kural: y(w·x + b) ≤ 0 ise w ← w + yx ve b ← b + y; değilse hiçbir şey değişmez. Cevabı (w₁, w₂, b) olarak yazın.", "Rule: if y(w·x + b) ≤ 0 then w ← w + yx and b ← b + y; otherwise nothing changes. Write the answer as (w₁, w₂, b)."),
    items: [
      { q: T("w = (1, −1), b = 0 iken x = (1, 2), y = +1 örneği geliyor. Bu örnekten sonraki (w₁, w₂, b) değerini yazın.", "With w = (1, −1) and b = 0 the example x = (1, 2), y = +1 arrives. Write (w₁, w₂, b) after this example."), a: { n: [2, 1, 1], show: "(2, 1, 1)" },
        why: T("w·x + b = 1 − 2 + 0 = −1 ve y · (−1) = −1 ≤ 0, yani güncelleme var. w = (1 + 1, −1 + 2) = (2, 1), b = 0 + 1 = 1.", "w·x + b = 1 − 2 + 0 = −1 and y · (−1) = −1 ≤ 0, so there is an update. w = (1 + 1, −1 + 2) = (2, 1) and b = 0 + 1 = 1.") },
      { q: T("w = (2, 1), b = 1 iken x = (3, 0), y = −1 örneği geliyor. Bu örnekten sonraki (w₁, w₂, b) değerini yazın.", "With w = (2, 1) and b = 1 the example x = (3, 0), y = −1 arrives. Write (w₁, w₂, b) after this example."), a: { n: [-1, 1, 0], show: "(−1, 1, 0)" },
        why: T("w·x + b = 6 + 0 + 1 = 7 ve y · 7 = −7 ≤ 0, yani güncelleme var. w = (2 − 3, 1 − 0) = (−1, 1), b = 1 − 1 = 0.", "w·x + b = 6 + 0 + 1 = 7 and y · 7 = −7 ≤ 0, so there is an update. w = (2 − 3, 1 − 0) = (−1, 1) and b = 1 − 1 = 0.") },
    ] },
  { title: T("Karar ağacı", "Decision tree"),
    intro: T("İkinci soru, 8 örnekli (4 +, 4 −) bir düğümün üç değerli A özniteliğine göre bölünmesiyle ilgilidir; tablo her değer için örnekleri sayıyor.", "The second question is about splitting a node with 8 examples (4 +, 4 −) on a feature A with three values; the table counts the examples for each value."),
    table: tbl(["A", "+", "−"], [["a1", 2, 2], ["a2", 2, 0], ["a3", 0, 2]]),
    items: [
      { q: T("Bir düğümde 6 tane + ve 2 tane − örnek var. Düğümün Gini değerini yazın.", "A node holds 6 examples of class + and 2 of class −. Write its Gini impurity."), a: { n: [0.375], show: "3/8 = 0.375" },
        why: T("Gini = 1 − (6/8)² − (2/8)² = 1 − 9/16 − 1/16 = 6/16 = 3/8.", "Gini = 1 − (6/8)² − (2/8)² = 1 − 9/16 − 1/16 = 6/16 = 3/8.") },
      { q: T("Tablodaki düğümü A'ya göre bölmenin bilgi kazancını yazın.", "Write the information gain of splitting the node in the table on A."), a: { n: [0.5] },
        why: T("Kökün entropisi 1'dir (4 +, 4 −). a1 dalı (2, 2) entropi 1, a2 ve a3 dalları saf olduğu için entropi 0. Ağırlıklı ortalama 4/8 · 1 = 0.5, kazanç 1 − 0.5 = 0.5.", "The root has entropy 1 (4 +, 4 −). Branch a1 (2, 2) has entropy 1; branches a2 and a3 are pure, so their entropy is 0. The weighted mean is 4/8 · 1 = 0.5, so the gain is 1 − 0.5 = 0.5.") },
    ] },
  { title: T("AdaBoost", "AdaBoost"),
    intro: T("10 örneğin her birinin ağırlığı 0.1. Zayıf öğrenici 2 örneği yanlış sınıflandırıyor. α = ½ ln((1 − ε) / ε); yanlış örneklerin ağırlığı e^α ile, doğruların ağırlığı e^(−α) ile çarpılır, sonra ağırlıklar toplamı 1 olacak biçimde normalize edilir.", "Each of 10 examples has weight 0.1. The weak learner misclassifies 2 of them. α = ½ ln((1 − ε) / ε); the weights of the wrong examples are multiplied by e^α and those of the right ones by e^(−α), then the weights are normalized to sum to 1."),
    items: [
      { q: T("α değerini yazın (ln 2 = 0.693).", "Write α (ln 2 = 0.693)."), a: { n: [Math.log(2)], show: "ln 2 ≈ 0.693" },
        why: T("ε = 2 · 0.1 = 0.2. α = ½ ln(0.8 / 0.2) = ½ ln 4 = ln 2 ≈ 0.693.", "ε = 2 · 0.1 = 0.2. α = ½ ln(0.8 / 0.2) = ½ ln 4 = ln 2 ≈ 0.693.") },
      { q: T("Normalize edildikten sonra yanlış sınıflandırılmış bir örneğin ağırlığını yazın.", "Write the weight of one misclassified example after normalization."), a: { n: [0.25], show: "1/4 = 0.25" },
        why: T("e^α = 2. Yanlış örnekler 0.1 · 2 = 0.2, doğrular 0.1 / 2 = 0.05 olur. Toplam 2 · 0.2 + 8 · 0.05 = 0.8. Normalize edince 0.2 / 0.8 = 0.25.", "e^α = 2. The wrong examples become 0.1 · 2 = 0.2 and the right ones 0.1 / 2 = 0.05. The total is 2 · 0.2 + 8 · 0.05 = 0.8. After normalizing, 0.2 / 0.8 = 0.25.") },
    ] },
  { title: T("SVM", "SVM"),
    intro: T("Eğitilmiş doğrusal SVM: f(x) = w·x + b, w = (3, 4), b = −2.", "A trained linear SVM: f(x) = w·x + b with w = (3, 4) and b = −2."),
    items: [
      { q: T("x = (2, 1) noktasının karar sınırına uzaklığını yazın.", "Write the distance of the point x = (2, 1) from the decision boundary."), a: { n: [1.6], show: "8/5 = 1.6" },
        why: T("f(x) = 6 + 4 − 2 = 8 ve ‖w‖ = √(9 + 16) = 5. Uzaklık |f(x)| / ‖w‖ = 8/5 = 1.6.", "f(x) = 6 + 4 − 2 = 8 and ‖w‖ = √(9 + 16) = 5. The distance is |f(x)| / ‖w‖ = 8/5 = 1.6.") },
      { q: T("Marjın genişliğini (iki destek doğrusu arasındaki uzaklığı) yazın.", "Write the width of the margin (the distance between the two supporting lines)."), a: { n: [0.4], show: "2/5 = 0.4" },
        why: T("Marj genişliği 2 / ‖w‖ = 2/5 = 0.4.", "The margin width is 2 / ‖w‖ = 2/5 = 0.4.") },
      { q: T("x = (1, 0), y = −1 örneğinin menteşe kaybını yazın.", "Write the hinge loss of the example x = (1, 0), y = −1."), a: { n: [2] },
        why: T("f(x) = 3 + 0 − 2 = 1. Menteşe kaybı max(0, 1 − y f(x)) = max(0, 1 + 1) = 2. Örnek sınırın yanlış tarafında.", "f(x) = 3 + 0 − 2 = 1. The hinge loss is max(0, 1 − y f(x)) = max(0, 1 + 1) = 2. The example is on the wrong side of the boundary.") },
    ] },
  { title: T("Sinir ağı", "Neural network"),
    intro: T("İlk iki soru şu 2-2-1 ağını kullanır: h₁ = ReLU(x₁ + x₂ − 1), h₂ = ReLU(x₁ − 2x₂), ŷ = 2h₁ − h₂ + 1.", "The first two questions use this 2-2-1 network: h₁ = ReLU(x₁ + x₂ − 1), h₂ = ReLU(x₁ − 2x₂), ŷ = 2h₁ − h₂ + 1."),
    items: [
      { q: T("Girdi x = (2, 1). (h₁, h₂, ŷ) değerini yazın.", "The input is x = (2, 1). Write (h₁, h₂, ŷ)."), a: { n: [2, 0, 5], show: "(2, 0, 5)" },
        why: T("h₁ = ReLU(2 + 1 − 1) = 2, h₂ = ReLU(2 − 2) = 0, ŷ = 4 − 0 + 1 = 5.", "h₁ = ReLU(2 + 1 − 1) = 2, h₂ = ReLU(2 − 2) = 0, ŷ = 4 − 0 + 1 = 5.") },
      { q: T("Girdi x = (3, 1). (h₁, h₂, ŷ) değerini yazın.", "The input is x = (3, 1). Write (h₁, h₂, ŷ)."), a: { n: [3, 1, 6], show: "(3, 1, 6)" },
        why: T("h₁ = ReLU(3 + 1 − 1) = 3, h₂ = ReLU(3 − 2) = 1, ŷ = 6 − 1 + 1 = 6.", "h₁ = ReLU(3 + 1 − 1) = 3, h₂ = ReLU(3 − 2) = 1, ŷ = 6 − 1 + 1 = 6.") },
      { q: T("Başka bir ağ tam bağlantılı: 3 girdi, 4 birimlik tek gizli katman, 1 çıkış; her gizli ve çıkış biriminin bir bias değeri var. Toplam parametre sayısını yazın.", "Another network is fully connected: 3 inputs, one hidden layer of 4 units and 1 output; every hidden and output unit has a bias. Write the total number of parameters."), a: { n: [21] },
        why: T("Gizli katman 3 · 4 + 4 = 16, çıkış 4 · 1 + 1 = 5; toplam 21.", "The hidden layer has 3 · 4 + 4 = 16, the output 4 · 1 + 1 = 5; the total is 21.") },
      { q: T("Tek gizli birimli bir ağ: h = ReLU(wx + b), ŷ = vh + c, kayıp L = ½(ŷ − y)². Değerler x = 1, w = 2, b = 0, v = 3, c = 0, y = 4. ∂L/∂w değerini yazın.", "A network with one hidden unit: h = ReLU(wx + b), ŷ = vh + c, loss L = ½(ŷ − y)². The values are x = 1, w = 2, b = 0, v = 3, c = 0, y = 4. Write ∂L/∂w."), a: { n: [6] },
        why: T("İleri: h = 2, ŷ = 6. Geri: ∂L/∂ŷ = ŷ − y = 2; ∂ŷ/∂h = v = 3; ReLU'nun türevi 1 (girdi 2 > 0); ∂z/∂w = x = 1. Çarpım 2 · 3 · 1 · 1 = 6.", "Forward: h = 2, ŷ = 6. Backward: ∂L/∂ŷ = ŷ − y = 2; ∂ŷ/∂h = v = 3; the ReLU derivative is 1 (its input 2 > 0); ∂z/∂w = x = 1. The product is 2 · 3 · 1 · 1 = 6.") },
    ] },
  { title: T("Evrişim ve havuzlama", "Convolution and pooling"),
    intro: T("İlk iki soru için girdi 3 × 3 (yükseklik 3, genişlik 3, tek kanal), filtre 2 × 2. Filtre adım 1 ile, dolgusuz kayar ve çevrilmez; her çıkış, eleman eleman çarpımların toplamıdır. Çıkış 2 × 2 olur.", "For the first two questions the input is 3 × 3 (height 3, width 3, one channel) and the filter is 2 × 2. The filter slides with stride 1 and no padding and is not flipped; each output is the sum of the element-wise products. The output is 2 × 2."),
    table: `<div class="mat-pair"><div><p class="small muted">${T("Girdi", "Input")}</p>${mat([[1, 2, 0], [0, 1, 3], [2, 1, 1]])}</div><div><p class="small muted">${T("Filtre", "Filter")}</p>${mat([[1, 0], [0, 1]])}</div><div><p class="small muted">${T("Havuzlama sorusunun girdisi (4 × 4)", "Input of the pooling question (4 × 4)")}</p>${mat([[1, 3, 2, 0], [4, 2, 1, 5], [0, 1, 3, 2], [2, 6, 1, 1]])}</div></div>`,
    items: [
      { q: T("Öznitelik haritasının sağ üst hücresini yazın.", "Write the top-right cell of the feature map."), a: { n: [5] },
        why: T("Pencere 1–2. satırlar ve 2–3. sütunlar: [[2, 0], [1, 3]]. 2 · 1 + 0 · 0 + 1 · 0 + 3 · 1 = 5.", "The window is rows 1–2 and columns 2–3: [[2, 0], [1, 3]]. 2 · 1 + 0 · 0 + 1 · 0 + 3 · 1 = 5.") },
      { q: T("Öznitelik haritasının sol alt hücresini yazın.", "Write the bottom-left cell of the feature map."), a: { n: [1] },
        why: T("Pencere 2–3. satırlar ve 1–2. sütunlar: [[0, 1], [2, 1]]. 0 · 1 + 1 · 0 + 2 · 0 + 1 · 1 = 1.", "The window is rows 2–3 and columns 1–2: [[0, 1], [2, 1]]. 0 · 1 + 1 · 0 + 2 · 0 + 1 · 1 = 1.") },
      { q: T("4 × 4 girdiye adımı 2 olan 2 × 2 maksimum havuzlama uygulanıyor. Çıkışın dört hücresini satır satır yazın.", "2 × 2 max pooling with stride 2 is applied to the 4 × 4 input. Write the four output cells row by row."), a: { n: [4, 5, 6, 3], show: "4, 5, 6, 3" },
        why: T("Dört blok: sol üst {1, 3, 4, 2} → 4; sağ üst {2, 0, 1, 5} → 5; sol alt {0, 1, 2, 6} → 6; sağ alt {3, 2, 1, 1} → 3.", "Four blocks: top-left {1, 3, 4, 2} → 4; top-right {2, 0, 1, 5} → 5; bottom-left {0, 1, 2, 6} → 6; bottom-right {3, 2, 1, 1} → 3.") },
      { q: T("32 × 32 × 3 (yükseklik × genişlik × kanal) bir görüntü, 8 tane 5 × 5 filtreli bir evrişimden (adım 1, dolgu 2), ardından adımı 2 olan 2 × 2 maksimum havuzlamadan geçiyor. Çıkışı (yükseklik, genişlik, kanal) olarak yazın.", "A 32 × 32 × 3 (height × width × channels) image goes through a convolution with 8 filters of size 5 × 5 (stride 1, padding 2) and then through 2 × 2 max pooling with stride 2. Write the output as (height, width, channels)."), a: { n: [16, 16, 8], show: "(16, 16, 8)" },
        why: T("Evrişim: (32 + 2 · 2 − 5) / 1 + 1 = 32, kanal sayısı filtre sayısına eşit: 32 × 32 × 8. Havuzlama yüksekliği ve genişliği yarıya indirir, kanala dokunmaz: 16 × 16 × 8.", "Convolution: (32 + 2 · 2 − 5) / 1 + 1 = 32, and the number of channels equals the number of filters: 32 × 32 × 8. Pooling halves the height and width and leaves the channels alone: 16 × 16 × 8.") },
      { q: T("Bir önceki sorudaki evrişim katmanının parametre sayısını yazın (her filtrenin bir bias değeri var).", "Write the number of parameters of the convolutional layer in the previous question (each filter has one bias)."), a: { n: [608] },
        why: T("Bir filtre 5 · 5 · 3 = 75 ağırlık ve 1 bias taşır, yani 76 parametre. 8 filtre: 76 · 8 = 608. Havuzlamanın parametresi yoktur.", "One filter has 5 · 5 · 3 = 75 weights and 1 bias, so 76 parameters. 8 filters: 76 · 8 = 608. Pooling has no parameters.") },
    ] },
  { title: T("Kümeleme", "Clustering"),
    intro: T("Bütün noktalar bir doğru üzerindedir.", "All points lie on a line."),
    items: [
      { q: T("1, 2, 6, 8, 10 noktalarında k = 2 ile k-ortalamalar çalışıyor. Mevcut merkezler μ₁ = 2, μ₂ = 6. Bir yineleme (önce atama, sonra merkezleri ortalamaya taşıma) sonraki (μ₁, μ₂) değerini yazın.", "k-means with k = 2 runs on the points 1, 2, 6, 8, 10. The current centroids are μ₁ = 2 and μ₂ = 6. Write (μ₁, μ₂) after one iteration (assign first, then move each centroid to the mean)."), a: { n: [1.5, 8], show: "(1.5, 8)" },
        why: T("1 ve 2, μ₁'e daha yakın; 6, 8 ve 10, μ₂'ye daha yakın (8 için uzaklıklar 6 ve 2). Yeni merkezler (1 + 2) / 2 = 1.5 ve (6 + 8 + 10) / 3 = 8.", "1 and 2 are nearer to μ₁; 6, 8 and 10 are nearer to μ₂ (for 8 the distances are 6 and 2). The new centroids are (1 + 2) / 2 = 1.5 and (6 + 8 + 10) / 3 = 8.") },
      { q: T("İki küme {2, 5} ve {9, 14}. (tek bağlantı uzaklığı, tam bağlantı uzaklığı) değerini yazın.", "Two clusters {2, 5} and {9, 14}. Write (single-linkage distance, complete-linkage distance)."), a: { n: [4, 12], show: "(4, 12)" },
        why: T("Tek bağlantı en yakın iki üyeye bakar: 9 − 5 = 4. Tam bağlantı en uzak iki üyeye bakar: 14 − 2 = 12.", "Single linkage looks at the closest pair of members: 9 − 5 = 4. Complete linkage looks at the farthest pair: 14 − 2 = 12.") },
    ] },
  { title: T("Naive Bayes ve PCA", "Naive Bayes and PCA"),
    intro: T("İlk iki soru: 6 e-postanın 3'ü spam, 3'ü normal. “ücretsiz” kelimesi spam e-postaların 2'sinde, normal e-postaların hiçbirinde geçiyor. Laplace düzeltmesi: P(kelime | sınıf) = (sayı + 1) / (sınıftaki e-posta sayısı + 2).", "The first two questions: of 6 emails, 3 are spam and 3 are normal. The word “free” appears in 2 of the spam emails and in none of the normal ones. Laplace smoothing: P(word | class) = (count + 1) / (number of emails in the class + 2)."),
    items: [
      { q: T("P(ücretsiz | spam) değerini yazın.", "Write P(free | spam)."), a: { n: [0.6], show: "3/5 = 0.6" },
        why: T("(2 + 1) / (3 + 2) = 3/5.", "(2 + 1) / (3 + 2) = 3/5.") },
      { q: T("Yalnızca bu kelimeye bakılarak, “ücretsiz” geçen bir e-postanın spam olma olasılığını yazın.", "Looking at this word alone, write the probability that an email containing “free” is spam."), a: { n: [0.75], show: "3/4 = 0.75" },
        why: T("P(ücretsiz | normal) = (0 + 1) / (3 + 2) = 1/5. Önsel olasılıklar eşit (1/2). Sonsal = (1/2 · 3/5) / (1/2 · 3/5 + 1/2 · 1/5) = 3/4.", "P(free | normal) = (0 + 1) / (3 + 2) = 1/5. The priors are equal (1/2). Posterior = (1/2 · 3/5) / (1/2 · 3/5 + 1/2 · 1/5) = 3/4.") },
      { q: T("PCA'nın ilk temel bileşeni u = (0.6, 0.8). Merkezlenmiş x = (2, 1) noktasının bu bileşen üzerindeki koordinatını yazın.", "The first principal component of PCA is u = (0.6, 0.8). Write the coordinate of the centred point x = (2, 1) on this component."), a: { n: [2] },
        why: T("İz düşüm u·x = 0.6 · 2 + 0.8 · 1 = 1.2 + 0.8 = 2.", "The projection is u·x = 0.6 · 2 + 0.8 · 1 = 1.2 + 0.8 = 2.") },
    ] },
];
// ------------------------------------------------------------------ B: reading tables and code
const READ = [
  { title: T("Çapraz doğrulama", "Cross-validation"),
    intro: T("Üç model 4 katlı çapraz doğrulamayla karşılaştırılıyor. Tablo her modelin her kattaki doğrulama doğruluğunu (%) veriyor. Ortalama doğruluğu en yüksek model seçilir.", "Three models are compared with 4-fold cross-validation. The table gives each model's validation accuracy (%) on each fold. The model with the highest mean accuracy is chosen."),
    table: tbl([T("Model", "Model"), T("Kat 1", "Fold 1"), T("Kat 2", "Fold 2"), T("Kat 3", "Fold 3"), T("Kat 4", "Fold 4")], [["A", 80, 82, 78, 84], ["B", 90, 70, 85, 75], ["C", 79, 83, 81, 85]]),
    items: [{ q: T("Seçilen modelin harfini yazın.", "Write the letter of the chosen model."), a: { t: ["C"] },
      why: T("Ortalamalar: A = 324/4 = 81, B = 320/4 = 80, C = 328/4 = 82. Tek bir katta en yüksek değer B'de olsa da ortalaması en yüksek olan C'dir.", "The means are A = 324/4 = 81, B = 320/4 = 80, C = 328/4 = 82. B has the single highest fold, but C has the highest mean.") }] },
  { title: T("Izgara araması", "Grid search"),
    intro: T("Bir SVM için C değeri 5 katlı çapraz doğrulamayla seçiliyor. Tablo her C değerinin ortalama doğrulama skorunu veriyor.", "The C value of an SVM is chosen with 5-fold cross-validation. The table gives the mean validation score of every C value."),
    table: tbl(["C", T("Ortalama doğrulama skoru", "Mean validation score")], [["0.01", "0.71"], ["0.1", "0.83"], ["1", "0.86"], ["10", "0.84"], ["100", "0.80"]]),
    items: [{ q: T("Seçilen C değerini yazın.", "Write the chosen value of C."), a: { n: [1] },
      why: T("En yüksek ortalama skor 0.86, C = 1'de. Küçük C eksik uyuma, büyük C aşırı uyuma gider; seçilen değer ikisinin arasındadır.", "The highest mean score, 0.86, is at C = 1. A small C leads to underfitting and a large C to overfitting; the chosen value lies between them.") }] },
  { title: T("Erken durdurma", "Early stopping"),
    intro: T("Eğitim sırasında her epoch'tan sonra doğrulama kaybı ölçülüyor. Sabır (patience) 2: doğrulama kaybı art arda 2 epoch boyunca o ana kadarki en iyi değerin altına inmezse eğitim durur ve en iyi epoch'un ağırlıkları geri yüklenir.", "The validation loss is measured after every epoch. The patience is 2: if the validation loss does not go below the best value so far for 2 epochs in a row, training stops and the weights of the best epoch are restored."),
    table: tbl(["Epoch", T("Doğrulama kaybı", "Validation loss")], [[1, "0.90"], [2, "0.70"], [3, "0.60"], [4, "0.55"], [5, "0.57"], [6, "0.54"], [7, "0.58"], [8, "0.60"]]),
    items: [{ q: T("Hangi epoch'un ağırlıkları geri yüklenir? Epoch numarasını yazın.", "The weights of which epoch are restored? Write the epoch number."), a: { n: [6] },
      why: T("4. epoch'ta en iyi değer 0.55. 5. epoch daha kötü (1. bekleme), ama 6. epoch 0.54 ile yeni en iyi değer olur ve sayaç sıfırlanır. 7 ve 8. epoch'lar daha kötü olduğu için eğitim 8. epoch'tan sonra durur ve 6. epoch'un ağırlıkları geri gelir.", "At epoch 4 the best value is 0.55. Epoch 5 is worse (first wait), but epoch 6 reaches 0.54, a new best, and the counter resets. Epochs 7 and 8 are worse, so training stops after epoch 8 and the weights of epoch 6 come back.") }] },
  { title: T("Öğrenme oranı", "Learning rate"),
    intro: T("Aynı ağ üç farklı öğrenme oranıyla eğitiliyor. Tablo ilk dört epoch'un eğitim kaybını veriyor.", "The same network is trained with three different learning rates. The table gives the training loss of the first four epochs."),
    table: tbl(["η", "Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4"], [["0.001", "2.30", "2.29", "2.28", "2.27"], ["0.1", "2.30", "1.10", "0.60", "0.41"], ["5", "2.30", "7.9", "41", "nan"]]),
    items: [{ q: T("Çok küçük olan öğrenme oranını yazın.", "Write the learning rate that is too small."), a: { n: [0.001] },
      why: T("η = 0.001'de kayıp düşüyor ama çok yavaş: dört epoch'ta yalnızca 0.03. η = 5'te kayıp büyüyüp nan oluyor, yani bu oran çok büyük. η = 0.1 uygun olandır.", "With η = 0.001 the loss falls, but very slowly: only 0.03 in four epochs. With η = 5 the loss grows until it becomes nan, so that rate is too large. η = 0.1 is the suitable one.") }] },
  { title: T("Aşırı ve eksik uyum", "Overfitting and underfitting"),
    intro: T("Aynı veri üzerinde eğitilen üç modelin doğruluğu (%).", "The accuracy (%) of three models trained on the same data."),
    table: tbl([T("Model", "Model"), T("Eğitim", "Training"), T("Test", "Test")], [["A", 70, 68], ["B", 99, 72], ["C", 88, 86]]),
    items: [{ q: T("En çok aşırı uyuma (overfitting) uğrayan modelin harfini yazın.", "Write the letter of the model that overfits the most."), a: { t: ["B"] },
      why: T("B eğitimde %99'a çıkıyor ama testte %72'de kalıyor; aradaki 27 puanlık fark aşırı uyumun işaretidir. A'nın iki skoru da düşük ve birbirine yakın, bu eksik uyumdur.", "B reaches 99% on training but only 72% on test; the 27-point gap is the sign of overfitting. Both scores of A are low and close together, which is underfitting.") }] },
  { title: T("Torba dışı örnekler", "Out-of-bag examples"),
    intro: T("3 ağaçlı bir rastgele orman 6 örnek (1–6 numaralı) üzerinde eğitiliyor. Tablo her ağacın bootstrap örneklemini listeliyor. Bir örnek, bir ağacın bootstrap örnekleminde yoksa o ağaç için torba dışıdır.", "A random forest of 3 trees is trained on 6 examples (numbered 1–6). The table lists the bootstrap sample of every tree. An example is out-of-bag for a tree if it is not in that tree's bootstrap sample."),
    table: tbl([T("Ağaç", "Tree"), T("Bootstrap örneklemi", "Bootstrap sample")], [[1, "1, 2, 2, 4, 5, 5"], [2, "1, 3, 3, 4, 6, 6"], [3, "2, 2, 3, 5, 6, 6"]]),
    items: [
      { q: T("3. ağaç için torba dışı olan bütün örneklerin numaralarını herhangi bir sırayla yazın.", "Write the numbers of all examples that are out-of-bag for tree 3, in any order."), a: { set: [1, 4], show: "1, 4" },
        why: T("3. ağacın örnekleminde 2, 3, 5 ve 6 var; 1 ve 4 yok.", "Tree 3's sample contains 2, 3, 5 and 6; 1 and 4 are missing.") },
      { q: T("5. örneğin torba dışı hatası hesaplanırken hangi ağaçlar oy verir? Ağaç numaralarını yazın.", "Which trees vote when the out-of-bag error of example 5 is computed? Write the tree numbers."), a: { set: [2], show: "2" },
        why: T("Yalnızca 5. örneği görmemiş ağaçlar oy verir. 5, 1. ve 3. ağacın örnekleminde var, 2. ağacınkinde yok.", "Only trees that have not seen example 5 vote. Example 5 is in the samples of trees 1 and 3, but not in that of tree 2.") },
    ] },
  { title: T("Tek bağlantılı kümeleme", "Single-linkage clustering"),
    intro: T("Dört nokta arasındaki uzaklıklar tabloda. Birleştirici kümeleme tek bağlantıyla (en küçük üye uzaklığı) çalışıyor.", "The table gives the distances between four points. Agglomerative clustering runs with single linkage (the smallest distance between members)."),
    table: tbl(["", "A", "B", "C", "D"], [["A", 0, 4, 7, 9], ["B", 4, 0, 3, 8], ["C", 7, 3, 0, 6], ["D", 9, 8, 6, 0]]),
    items: [{ q: T("İkinci birleşmenin yüksekliğini (uzaklığını) yazın.", "Write the height (distance) of the second merge."), a: { n: [4] },
      why: T("İlk birleşme en küçük uzaklıktır: B ve C, 3'te. Sonra {B, C} ile A arası min(4, 7) = 4, {B, C} ile D arası min(8, 6) = 6, A ile D arası 9. En küçüğü 4; ikinci birleşme A ile {B, C} arasında, 4 yüksekliğinde olur.", "The first merge is the smallest distance: B and C at 3. Then {B, C} to A is min(4, 7) = 4, {B, C} to D is min(8, 6) = 6 and A to D is 9. The smallest is 4, so the second merge joins A and {B, C} at height 4.") }] },
  { title: T("PCA ve açıklanan varyans", "PCA and explained variance"),
    intro: T("Dört boyutlu bir verinin kovaryans matrisinin özdeğerleri büyükten küçüğe 5, 3, 1.5, 0.5.", "The eigenvalues of the covariance matrix of a four-dimensional data set are, from largest to smallest, 5, 3, 1.5 and 0.5."),
    items: [{ q: T("Toplam varyansın en az %90'ını korumak için gereken en küçük bileşen sayısını yazın.", "Write the smallest number of components that keeps at least 90% of the total variance."), a: { n: [3] },
      why: T("Toplam 10. İlk bileşen %50, ilk iki bileşen %80, ilk üç bileşen %95 açıklar. %90'ı geçen ilk sayı 3'tür.", "The total is 10. The first component explains 50%, the first two 80% and the first three 95%. The first count that passes 90% is 3.") }] },
  { title: T("Veri sızıntısı", "Data leakage"),
    intro: T("Aşağıdaki betik scikit-learn ile bir modeli eğitip değerlendiriyor.", "The script below trains and evaluates a model with scikit-learn."),
    code: "1  X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\n2  scaler = StandardScaler().fit(X)\n3  X_train = scaler.transform(X_train)\n4  X_test = scaler.transform(X_test)\n5  model = LogisticRegression().fit(X_train, y_train)\n6  print(model.score(X_test, y_test))",
    items: [{ q: T("Veri sızıntısına yol açan satırın numarasını yazın.", "Write the number of the line that causes data leakage."), a: { n: [2] },
      why: T("2. satır ölçekleyiciyi bütün X üzerinde eğitiyor, yani test kümesinin ortalaması ve standart sapması da eğitime giriyor. Doğrusu StandardScaler().fit(X_train) yazmaktır.", "Line 2 fits the scaler on the whole of X, so the mean and standard deviation of the test set also enter training. The correct line is StandardScaler().fit(X_train).") }] },
  { title: T("Duyarlılık (recall)", "Recall"),
    intro: T("Aşağıdaki betik çalıştırılıyor.", "The script below is run."),
    code: "1  from sklearn.metrics import recall_score\n2  y_true = [1, 0, 1, 1, 0, 1]\n3  y_pred = [1, 0, 0, 1, 1, 1]\n4  print(recall_score(y_true, y_pred))",
    items: [{ q: T("4. satırın yazdırdığı sayıyı yazın.", "Write the number that line 4 prints."), a: { n: [0.75] },
      why: T("Gerçekten pozitif olan dört örnekten (1, 3, 4 ve 6. sıradakiler) üçü doğru bulunmuş, 3. sıradaki kaçırılmış. Duyarlılık 3/4 = 0.75.", "Of the four truly positive examples (positions 1, 3, 4 and 6), three are found and the one at position 3 is missed. Recall is 3/4 = 0.75.") }] },
  { title: T("kNN kodu", "kNN code"),
    intro: T("Aşağıdaki betik çalıştırılıyor.", "The script below is run."),
    code: "1  X = [[0], [1], [5], [6], [9]]\n2  y = [0, 0, 1, 1, 1]\n3  knn = KNeighborsClassifier(n_neighbors=3).fit(X, y)\n4  print(knn.predict([[4]]))",
    items: [{ q: T("4. satırın yazdırdığı sınıfı yazın.", "Write the class that line 4 prints."), a: { n: [1] },
      why: T("4'e uzaklıklar 4, 3, 1, 2, 5. En yakın üç nokta 5 (sınıf 1), 6 (sınıf 1) ve 1 (sınıf 0); çoğunluk 1.", "The distances to 4 are 4, 3, 1, 2 and 5. The three nearest points are 5 (class 1), 6 (class 1) and 1 (class 0); the majority is 1.") }] },
  { title: T("Karar ağacı çıktısı", "Decision tree printout"),
    intro: T("scikit-learn'ün export_text fonksiyonu eğitilmiş bir ağacı şöyle yazdırıyor.", "scikit-learn's export_text prints a trained tree like this."),
    code: "|--- x2 <= 3.5\n|   |--- x1 <= 2.0\n|   |   |--- class: A\n|   |--- x1 >  2.0\n|   |   |--- class: B\n|--- x2 >  3.5\n|   |--- class: C",
    items: [{ q: T("x₁ = 3, x₂ = 2 örneği için ağacın tahmin ettiği sınıfı yazın.", "Write the class that the tree predicts for the example x₁ = 3, x₂ = 2."), a: { t: ["B"] },
      why: T("x₂ = 2 ≤ 3.5 olduğu için sol dala gidilir; x₁ = 3 > 2.0 olduğu için B yaprağına varılır.", "x₂ = 2 ≤ 3.5, so the example goes down the left branch; x₁ = 3 > 2.0, so it reaches leaf B.") }] },
  { title: T("Tensör boyutları", "Tensor shapes"),
    intro: T("Aşağıdaki betik PyTorch'ta çalıştırılıyor. PyTorch görüntü tensörlerini (örnek sayısı, kanal, yükseklik, genişlik) sırasıyla tutar.", "The script below is run in PyTorch. PyTorch stores image tensors in the order (batch, channels, height, width)."),
    code: "1  x = torch.zeros(16, 3, 32, 32)\n2  conv = nn.Conv2d(3, 8, kernel_size=3, padding=1)\n3  print(conv(x).shape)",
    items: [{ q: T("3. satırın yazdırdığı dört sayıyı sırayla yazın.", "Write the four numbers that line 3 prints, in order."), a: { n: [16, 8, 32, 32], show: "16, 8, 32, 32" },
      why: T("Örnek sayısı 16 olarak kalır. Kanal sayısı filtre sayısına (8) eşit olur. 3 × 3 filtre ve dolgu 1 ile yükseklik ve genişlik değişmez: (32 + 2 − 3) / 1 + 1 = 32.", "The batch stays 16. The number of channels becomes the number of filters, 8. With a 3 × 3 filter and padding 1 the height and width stay the same: (32 + 2 − 3) / 1 + 1 = 32.") }] },
  { title: T("Parametre sayısı", "Number of parameters"),
    intro: T("Aşağıdaki betik PyTorch'ta çalıştırılıyor.", "The script below is run in PyTorch."),
    code: "1  net = nn.Sequential(nn.Linear(8, 4), nn.ReLU(), nn.Linear(4, 2))\n2  print(sum(p.numel() for p in net.parameters()))",
    items: [{ q: T("2. satırın yazdırdığı sayıyı yazın.", "Write the number that line 2 prints."), a: { n: [46] },
      why: T("İlk katman 8 · 4 ağırlık ve 4 bias, yani 36. İkinci katman 4 · 2 ağırlık ve 2 bias, yani 10. ReLU'nun parametresi yoktur. Toplam 46.", "The first layer has 8 · 4 weights and 4 biases, so 36. The second has 4 · 2 weights and 2 biases, so 10. ReLU has no parameters. The total is 46.") }] },
];

// ------------------------------------------------------------------ C: term list
const TERM_LIST = [
  ["bagging", "torbalama"], ["batch size", "yığın boyutu"], ["bias", "yanlılık"], ["boosting", "artırma"], ["class imbalance", "sınıf dengesizliği"],
  ["cross-validation", "çapraz doğrulama"], ["curse of dimensionality", "boyut laneti"], ["data leakage", "veri sızıntısı"], ["dropout", "seyreltme"], ["early stopping", "erken durdurma"],
  ["epoch", "epoch"], ["feature scaling", "öznitelik ölçekleme"], ["gradient descent", "gradyan inişi"], ["hyperparameter", "hiperparametre"], ["kernel trick", "çekirdek hilesi"],
  ["learning rate", "öğrenme oranı"], ["max pooling", "maksimum havuzlama"], ["one-hot encoding", "one-hot kodlama"], ["out-of-bag error", "torba dışı hata"], ["overfitting", "aşırı uyum"],
  ["padding", "dolgu"], ["precision", "kesinlik"], ["recall", "duyarlılık"], ["regularization", "düzenlileştirme"], ["ReLU", "ReLU"],
  ["softmax", "softmax"], ["support vector", "destek vektörü"], ["underfitting", "eksik uyum"], ["vanishing gradient", "kaybolan gradyan"], ["variance", "varyans"],
  ["stride", "adım"], ["information gain", "bilgi kazancı"], ["centroid", "merkez"], ["Laplace smoothing", "Laplace düzeltmesi"], ["batch normalization", "yığın normalizasyonu"],
  ["backpropagation", "geri yayılım"],
];
const termQ = (k, tr, en) => ({ q: T(tr, en), a: { term: k } });
const TERMS_Q = [
  { title: T("Terim listesi", "Term list"), list: TERM_LIST,
    intro: T("Her soru listedeki bir terimi tarif ediyor. Kutuya terimin numarasını ya da adını yazın. Listede sorulardan fazla terim var ve bir terim en çok bir kez kullanılıyor.", "Each question describes one term of the list. Write the term's number or name in the box. The list has more terms than questions and a term is used at most once."),
    items: [
      termQ(20, "Bir model eğitim kümesinde %99, test kümesinde %70 doğruluğa ulaşıyor. Bu sorunun adı nedir?", "A model reaches 99% accuracy on the training set and 70% on the test set. Name this problem."),
      termQ(28, "Eğrisel bir ilişkiye düz bir doğru uyduruluyor; eğitim ve test hataları ikisi de yüksek ve birbirine yakın. Bu sorunun adı nedir?", "A straight line is fitted to a curved relationship; the training and test errors are both high and close together. Name this problem."),
      termQ(18, "k değerli kategorik bir öznitelik, yalnızca biri 1 olan k tane ikili sütuna çevriliyor. Bu işlemin adı nedir?", "A categorical feature with k values is turned into k binary columns, exactly one of which is 1. Name this operation."),
      termQ(8, "Ölçekleyici veri bölünmeden önce bütün veri üzerinde eğitiliyor ve test kümesinin bilgisi eğitime karışıyor. Bu hatanın adı nedir?", "The scaler is fitted on all the data before the split, so information from the test set gets into training. Name this mistake."),
      termQ(6, "Veri k parçaya bölünüyor; her parça bir kez doğrulama kümesi, geri kalanı eğitim kümesi oluyor. Bu yöntemin adı nedir?", "The data is split into k parts; each part serves once as the validation set while the rest is the training set. Name this method."),
      termQ(14, "Eğitimden önce seçilen ve veriden öğrenilmeyen değer; örneğin kNN'deki k ya da ağacın en büyük derinliği. Buna ne denir?", "A value chosen before training and not learned from the data, such as k in kNN or the maximum depth of a tree. What is it called?"),
      termQ(7, "Boyut sayısı arttıkça noktalar birbirinden uzaklaşıyor ve “en yakın komşu” anlamını yitiriyor. Bu olgunun adı nedir?", "As the number of dimensions grows, points move far apart and “nearest neighbour” loses its meaning. Name this phenomenon."),
      termQ(1, "Bootstrap örneklemleri üzerinde birçok ağaç eğitip oylarını birleştirmek. Bu yöntemin adı nedir?", "Training many trees on bootstrap samples and combining their votes. Name this method."),
      termQ(19, "Her örnek yalnızca onu bootstrap örnekleminde görmemiş ağaçlarla değerlendirilerek hesaplanan hata. Adı nedir?", "The error computed by evaluating every example only with the trees that did not see it in their bootstrap sample. What is it called?"),
      termQ(4, "Zayıf öğreniciler sırayla eğitiliyor ve her biri öncekilerin yanlış bildiği örneklere ağırlık veriyor. Bu yöntem ailesinin adı nedir?", "Weak learners are trained one after another, each giving weight to the examples the earlier ones got wrong. Name this family of methods."),
      termQ(27, "SVM'de marjın üzerinde ya da içinde kalan ve sınırı tek başına belirleyen eğitim örnekleri. Bunlara ne denir?", "In an SVM, the training examples that lie on or inside the margin and alone decide the boundary. What are they called?"),
      termQ(15, "Yüksek boyutlu öznitelik uzayındaki iç çarpımı, eşlemeyi hiç hesaplamadan özgün girdilerin bir fonksiyonuyla bulmak. Bunun adı nedir?", "Getting the dot product in a high-dimensional feature space from a function of the original inputs, without ever computing the mapping. What is this called?"),
      termQ(25, "Çıkışı max(0, z) olan etkinleştirme fonksiyonu. Adı nedir?", "The activation function whose output is max(0, z). Name it."),
      termQ(36, "Kaybın her ağırlığa göre gradyanını zincir kuralıyla çıkış katmanından geriye doğru hesaplayan algoritma. Adı nedir?", "The algorithm that computes the gradient of the loss with respect to every weight with the chain rule, going back from the output layer. Name it."),
      termQ(9, "Eğitim sırasında her gizli birimin çıkışı p olasılıkla sıfırlanıyor. Bu düzenlileştirme yönteminin adı nedir?", "During training, every hidden unit's output is set to zero with probability p. Name this regularization method."),
      termQ(29, "Çok katmanlı sigmoid ağlarda gradyan geriye doğru giderken küçülüyor ve ilk katmanlar neredeyse öğrenmiyor. Bu sorunun adı nedir?", "In deep sigmoid networks the gradient shrinks as it goes back and the first layers hardly learn. Name this problem."),
      termQ(10, "Doğrulama kaybı iyileşmeyi bırakınca eğitimi kesip en iyi ağırlıkları tutmak. Bu yöntemin adı nedir?", "Stopping training when the validation loss stops improving and keeping the best weights. Name this method."),
      termQ(2, "Tek bir gradyan güncellemesi için kullanılan örnek sayısı. Adı nedir?", "The number of examples used for one gradient update. What is it called?"),
      termQ(31, "Evrişimde filtrenin her seferinde kaç hücre kaydığını belirleyen sayı. Adı nedir?", "In a convolution, the number that says how many cells the filter moves each time. What is it called?"),
      termQ(21, "Çıkışın yüksekliği ve genişliği aynı kalsın diye girdinin çevresine sıfır eklemek. Bunun adı nedir?", "Adding zeros around the input so that the output keeps the same height and width. What is this called?"),
      termQ(17, "Her 2 × 2 bölgeyi içindeki en büyük değere indiren katman. Adı nedir?", "The layer that reduces every 2 × 2 region to its largest value. Name it."),
      termQ(22, "Pozitif tahmin edilen örnekler içinde gerçekten pozitif olanların oranı. Adı nedir?", "Of the examples predicted positive, the fraction that are really positive. What is it called?"),
      termQ(32, "Bir düğümü bir özniteliğe göre bölünce entropide oluşan azalma. Adı nedir?", "The drop in entropy when a node is split on a feature. What is it called?"),
      termQ(33, "k-ortalamalarda bir kümeye atanmış noktaların ortalaması. Adı nedir?", "In k-means, the mean of the points assigned to a cluster. What is it called?"),
      termQ(34, "Naive Bayes'te hiç görülmemiş bir kelime olasılığı sıfırlamasın diye her sayıya 1 eklemek. Bunun adı nedir?", "In Naive Bayes, adding 1 to every count so that an unseen word does not make the probability zero. What is this called?"),
      termQ(5, "Örneklerin %95'i tek bir sınıfta; her zaman o sınıfı söyleyen model %95 doğruluk alıyor. Bu durumun adı nedir?", "95% of the examples are in one class; a model that always predicts that class gets 95% accuracy. Name this situation."),
      termQ(35, "Bir katmanın girdilerini her mini yığında ortalama 0, varyans 1 olacak biçimde normalize edip sonra öğrenilen bir ölçek ve kaydırma uygulamak. Bunun adı nedir?", "Normalizing a layer's inputs over each mini-batch to mean 0 and variance 1, then applying a learned scale and shift. What is this called?"),
      termQ(24, "Kayba ağırlıkların büyüklüğü için bir ceza terimi (örneğin λ‖w‖²) eklemek. Bunun genel adı nedir?", "Adding a penalty on the size of the weights (for example λ‖w‖²) to the loss. What is the general name for this?"),
    ] },
];

// ------------------------------------------------------------------ D: ordering and matching
const ORDER = [
  { title: T("Sıralama: k-ortalamalar", "Ordering: k-means"), intro: T("Adımlar karışık sırada verilmiştir. Dört harfi doğru sırayla tek kutuya yazın.", "The steps are listed in a mixed order. Write the four letters in the correct order in one box."),
    table: opts([["A", T("Her merkezi kendisine atanan noktaların ortalamasına taşı.", "Move each centroid to the mean of the points assigned to it.")], ["B", T("k başlangıç merkezi seç.", "Choose k initial centroids.")], ["C", T("Her noktayı en yakın merkeze ata.", "Assign each point to its nearest centroid.")], ["D", T("Hiçbir atama değişmediyse dur, değiştiyse atama adımına dön.", "Stop if no assignment changed; otherwise go back to the assignment step.")]]),
    items: [{ q: T("Dört harfi doğru sırayla yazın.", "Write the four letters in the correct order."), a: { t: ["BCAD"] }, why: T("Önce merkezler seçilir (B), noktalar atanır (C), merkezler taşınır (A), sonra durma koşulu denetlenir (D).", "First the centroids are chosen (B), the points are assigned (C), the centroids are moved (A) and then the stopping rule is checked (D).") }] },
  { title: T("Sıralama: ID3 ile bir düğüm", "Ordering: one node of ID3"), intro: T("Adımlar karışık sırada verilmiştir.", "The steps are listed in a mixed order."),
    table: opts([["A", T("Düğümü seçilen özniteliğin değerlerine göre böl.", "Split the node on the values of the chosen feature.")], ["B", T("Her öznitelik için bilgi kazancını hesapla.", "Compute the information gain of every feature.")], ["C", T("Düğümdeki örneklerin entropisini hesapla.", "Compute the entropy of the node's examples.")], ["D", T("Kazancı en büyük özniteliği seç.", "Choose the feature with the largest gain.")], ["E", T("Her çocuk düğümde, saf olana ya da öznitelik kalmayana kadar aynı işi tekrarla.", "Repeat on every child until it is pure or no features are left.")]]),
    items: [{ q: T("Beş harfi doğru sırayla yazın.", "Write the five letters in the correct order."), a: { t: ["CBDAE"] }, why: T("Kazanç, düğümün entropisinden çocukların ağırlıklı entropisi çıkarılarak bulunur; bu yüzden önce düğümün entropisi (C), sonra kazançlar (B), seçim (D), bölme (A) ve özyineleme (E) gelir.", "The gain is the node's entropy minus the weighted entropy of the children, so the node's entropy comes first (C), then the gains (B), the choice (D), the split (A) and the recursion (E).") }] },
  { title: T("Sıralama: sızıntısız bir iş akışı", "Ordering: a workflow without leakage"), intro: T("Adımlar karışık sırada verilmiştir.", "The steps are listed in a mixed order."),
    table: opts([["A", T("Ölçekleyiciyi yalnızca eğitim kümesi üzerinde eğit (fit).", "Fit the scaler on the training set only.")], ["B", T("Veriyi eğitim ve test kümelerine böl.", "Split the data into a training set and a test set.")], ["C", T("Eğitilen ölçekleyiciyle iki kümeyi de dönüştür.", "Transform both sets with the fitted scaler.")], ["D", T("Modeli eğitim kümesi üzerinde eğit.", "Train the model on the training set.")], ["E", T("Modeli test kümesinde bir kez değerlendir.", "Evaluate the model once on the test set.")]]),
    items: [{ q: T("Beş harfi doğru sırayla yazın.", "Write the five letters in the correct order."), a: { t: ["BACDE"] }, why: T("Bölme her şeyden önce gelir (B); aksi hâlde test kümesinin bilgisi ölçekleyiciye sızar. Sonra ölçekleyici eğitilir (A), iki küme dönüştürülür (C), model eğitilir (D) ve en sonda test edilir (E).", "The split comes before everything (B); otherwise information from the test set leaks into the scaler. Then the scaler is fitted (A), both sets are transformed (C), the model is trained (D) and it is tested at the very end (E).") }] },
  { title: T("Sıralama: bir eğitim adımı", "Ordering: one training step"), intro: T("Mini yığınla eğitilen bir sinir ağının tek adımı. Adımlar karışık sırada verilmiştir.", "One step of training a neural network with mini-batches. The steps are listed in a mixed order."),
    table: opts([["A", T("Ağırlıkları w ← w − η∇L ile güncelle.", "Update the weights with w ← w − η∇L.")], ["B", T("İleri yayılımla çıkışları hesapla.", "Compute the outputs with a forward pass.")], ["C", T("Kaybı hesapla.", "Compute the loss.")], ["D", T("Geri yayılımla gradyanları hesapla.", "Compute the gradients with backpropagation.")], ["E", T("Eğitim kümesinden bir mini yığın al.", "Take a mini-batch from the training set.")]]),
    items: [{ q: T("Beş harfi doğru sırayla yazın.", "Write the five letters in the correct order."), a: { t: ["EBCDA"] }, why: T("Önce veri alınır (E), ileri yayılım yapılır (B), kayıp hesaplanır (C), gradyanlar geri yayılımla bulunur (D) ve ağırlıklar güncellenir (A).", "First the data is taken (E), the forward pass runs (B), the loss is computed (C), the gradients are found by backpropagation (D) and the weights are updated (A).") }] },
  { title: T("Sıralama: AdaBoost'un bir turu", "Ordering: one round of AdaBoost"), intro: T("Adımlar karışık sırada verilmiştir.", "The steps are listed in a mixed order."),
    table: opts([["A", T("Ağırlıkları toplamı 1 olacak biçimde normalize et.", "Normalize the weights so that they sum to 1.")], ["B", T("Ağırlıklı hata ε'u hesapla.", "Compute the weighted error ε.")], ["C", T("Zayıf öğreniciyi ağırlıklı veri üzerinde eğit.", "Train the weak learner on the weighted data.")], ["D", T("α = ½ ln((1 − ε) / ε) değerini hesapla.", "Compute α = ½ ln((1 − ε) / ε).")], ["E", T("Yanlış örneklerin ağırlığını artır, doğruların ağırlığını azalt.", "Increase the weights of the wrong examples and decrease those of the right ones.")]]),
    items: [{ q: T("Beş harfi doğru sırayla yazın.", "Write the five letters in the correct order."), a: { t: ["CBDEA"] }, why: T("Öğrenici eğitilir (C), hatası ölçülür (B), oy gücü α hesaplanır (D), ağırlıklar α ile güncellenir (E) ve normalize edilir (A).", "The learner is trained (C), its error is measured (B), its vote α is computed (D), the weights are updated with α (E) and normalized (A).") }] },
  { title: T("Sıralama: bir CNN'in katmanları", "Ordering: the layers of a CNN"), intro: T("Küçük bir görüntü sınıflandırıcısının katmanları karışık sırada verilmiştir.", "The layers of a small image classifier are listed in a mixed order."),
    table: opts([["A", T("Tam bağlantılı katman", "Fully connected layer")], ["B", T("Evrişim katmanı", "Convolutional layer")], ["C", T("Softmax", "Softmax")], ["D", T("Maksimum havuzlama", "Max pooling")], ["E", T("Düzleştirme (flatten)", "Flatten")], ["F", "ReLU"]]),
    items: [{ q: T("Altı harfi girdiden çıkışa doğru sırayla yazın.", "Write the six letters in order from input to output."), a: { t: ["BFDEAC"] }, why: T("Evrişim (B), ardından etkinleştirme (F), havuzlama (D); öznitelik haritaları tek bir vektöre düzleştirilir (E), tam bağlantılı katmana girer (A) ve softmax olasılıkları verir (C).", "Convolution (B), then the activation (F) and pooling (D); the feature maps are flattened into one vector (E), go into the fully connected layer (A) and softmax gives the probabilities (C).") }] },
  { title: T("Eşleştirme: problem türleri", "Matching: kinds of problems"), intro: T("Her algoritmayı çözdüğü problem türüyle eşleştirin. Her kutuya tek harf yazın; bir seçenek en çok bir kez kullanılır ve bazı seçenekler kullanılmaz.", "Match each algorithm with the kind of problem it solves. Write one letter per box; an option is used at most once and some options are not used."),
    table: opts([["A", T("Gözetimsiz: kümeleme", "Unsupervised: clustering")], ["B", T("Gözetimli: sınıflandırma", "Supervised: classification")], ["C", T("Gözetimli: regresyon", "Supervised: regression")], ["D", T("Gözetimsiz: boyut indirgeme", "Unsupervised: dimensionality reduction")], ["E", T("Gözetimsiz: anomali tespiti", "Unsupervised: anomaly detection")]]),
    items: [
      { q: "k-means", a: { t: ["A"] }, why: T("Etiket kullanmadan noktaları k kümeye ayırır.", "It splits the points into k clusters without using labels.") },
      { q: "PCA", a: { t: ["D"] }, why: T("Veriyi daha az sayıda bileşene indirir; etiket kullanmaz.", "It reduces the data to fewer components and uses no labels.") },
      { q: T("Doğrusal regresyon", "Linear regression"), a: { t: ["C"] }, why: T("Sürekli bir hedefi tahmin eder.", "It predicts a continuous target.") },
      { q: T("Lojistik regresyon", "Logistic regression"), a: { t: ["B"] }, why: T("Adında regresyon geçse de bir sınıfın olasılığını verir, yani sınıflandırıcıdır.", "Although its name says regression, it gives the probability of a class, so it is a classifier.") },
    ] },
  { title: T("Eşleştirme: etkinleştirmenin çıkış aralığı", "Matching: the output range of an activation"), intro: T("Her etkinleştirme fonksiyonunu çıkış aralığıyla eşleştirin.", "Match each activation function with its output range."),
    table: opts([["A", T("(0, 1) arasında tek bir sayı", "A single number in (0, 1)")], ["B", "(−1, 1)"], ["C", "[0, ∞)"], ["D", T("Bütün gerçel sayılar", "All real numbers")], ["E", T("Toplamı 1 olan pozitif sayılardan bir vektör", "A vector of positive numbers that sum to 1")]]),
    items: [
      { q: "sigmoid", a: { t: ["A"] }, why: "σ(z) = 1 / (1 + e^(−z)) ∈ (0, 1)." },
      { q: "tanh", a: { t: ["B"] }, why: T("tanh, sigmoid'in sıfır merkezli biçimidir ve (−1, 1) aralığındadır.", "tanh is the zero-centred form of the sigmoid and lies in (−1, 1).") },
      { q: "ReLU", a: { t: ["C"] }, why: T("max(0, z) hiçbir zaman negatif olmaz ve üstten sınırsızdır.", "max(0, z) is never negative and has no upper bound.") },
      { q: "softmax", a: { t: ["E"] }, why: T("K skoru, toplamı 1 olan K olasılığa çevirir.", "It turns K scores into K probabilities that sum to 1.") },
    ] },
  { title: T("Eşleştirme: sorun ve çözüm", "Matching: problem and remedy"), intro: T("Her sorunu en uygun çözümle eşleştirin.", "Match each problem with the most suitable remedy."),
    table: opts([["A", T("Düzenlileştirmeyi artır ya da daha çok veri topla.", "Increase regularization or collect more data.")], ["B", T("Modelin kapasitesini artır (daha esnek bir model).", "Increase the model's capacity (a more flexible model).")], ["C", T("Tabakalı bölme ve sınıf ağırlıkları kullan.", "Use a stratified split and class weights.")], ["D", T("Ön işlemeyi yalnızca eğitim kümesi üzerinde eğit.", "Fit the preprocessing on the training set only.")], ["E", T("Öznitelikleri ölçekle.", "Scale the features.")], ["F", T("Öğrenme oranını küçült.", "Reduce the learning rate.")]]),
    items: [
      { q: T("Aşırı uyum", "Overfitting"), a: { t: ["A"] }, why: T("Aşırı uyumda varyans yüksektir; ceza ve veri varyansı düşürür.", "Overfitting means high variance; a penalty and more data bring the variance down.") },
      { q: T("Eksik uyum", "Underfitting"), a: { t: ["B"] }, why: T("Eksik uyumda yanlılık yüksektir; daha esnek bir model yanlılığı düşürür.", "Underfitting means high bias; a more flexible model brings the bias down.") },
      { q: T("Sınıf dengesizliği", "Class imbalance"), a: { t: ["C"] }, why: T("Tabakalı bölme her kümede sınıf oranını korur, sınıf ağırlıkları azınlık sınıfının hatasını pahalılaştırır.", "A stratified split keeps the class ratio in every set, and class weights make mistakes on the minority class more costly.") },
      { q: T("Veri sızıntısı", "Data leakage"), a: { t: ["D"] }, why: T("Test kümesinin bilgisi eğitime girmemelidir.", "Information from the test set must not enter training.") },
      { q: T("kNN'de bir öznitelik metre, öteki gram cinsinden ve uzaklığa gram baskın çıkıyor.", "In kNN one feature is in metres and the other in grams, and the grams dominate the distance."), a: { t: ["E"] }, why: T("Uzaklık tabanlı yöntemlerde birimi büyük olan öznitelik baskın çıkar; ölçekleme bunu düzeltir.", "In distance-based methods the feature with the larger unit dominates; scaling fixes this.") },
    ] },
  { title: T("Eşleştirme: kümeler arası uzaklık", "Matching: distance between clusters"), intro: T("Her bağlantı türünü tanımıyla eşleştirin.", "Match each kind of linkage with its definition."),
    table: opts([["A", T("İki kümenin üyeleri arasındaki en küçük uzaklık", "The smallest distance between members of the two clusters")], ["B", T("İki kümenin üyeleri arasındaki en büyük uzaklık", "The largest distance between members of the two clusters")], ["C", T("Üyeler arasındaki bütün uzaklıkların ortalaması", "The mean of all distances between members")], ["D", T("İki kümenin örnek sayılarının farkı", "The difference between the sizes of the two clusters")]]),
    items: [
      { q: T("Tek bağlantı (single linkage)", "Single linkage"), a: { t: ["A"] }, why: T("En yakın iki üyeye bakar ve uzun, zincir gibi kümeler üretebilir.", "It looks at the closest pair of members and can produce long, chain-like clusters.") },
      { q: T("Tam bağlantı (complete linkage)", "Complete linkage"), a: { t: ["B"] }, why: T("En uzak iki üyeye bakar ve sıkı, yuvarlak kümeler üretir.", "It looks at the farthest pair of members and produces tight, round clusters.") },
      { q: T("Ortalama bağlantı (average linkage)", "Average linkage"), a: { t: ["C"] }, why: T("Bütün üye çiftlerinin uzaklıklarının ortalamasını alır.", "It takes the mean distance over all pairs of members.") },
    ] },
  { title: T("Eşleştirme: topluluk yöntemleri", "Matching: ensemble methods"), intro: T("Her yöntemi onu tanımlayan özellikle eşleştirin.", "Match each method with the property that defines it."),
    table: opts([["A", T("Bootstrap örneklemlerinde eğitilen ağaçların oylarını birleştirerek varyansı düşürür.", "Lowers the variance by combining the votes of trees trained on bootstrap samples.")], ["B", T("Öğrenicileri sırayla eğitir; her biri öncekilerin hatalarına odaklanır ve yanlılığı düşürür.", "Trains learners one after another; each focuses on the earlier mistakes and lowers the bias.")], ["C", T("Torbalamaya ek olarak her bölmede özniteliklerin rastgele bir alt kümesine bakar.", "In addition to bagging, looks at a random subset of the features at every split.")], ["D", T("Temel modellerin tahminleri üzerinde bir üst model eğitir.", "Trains a meta-model on the predictions of the base models.")], ["E", T("Tek ve çok derin bir ağaç kullanır.", "Uses a single, very deep tree.")]]),
    items: [
      { q: T("Torbalama (bagging)", "Bagging"), a: { t: ["A"] }, why: T("Ortalama almak varyansı düşürür.", "Averaging lowers the variance.") },
      { q: T("Artırma (boosting)", "Boosting"), a: { t: ["B"] }, why: T("Her yeni öğrenici kalan hatayı düzeltmeye çalışır.", "Each new learner tries to fix the remaining error.") },
      { q: T("Rastgele orman", "Random forest"), a: { t: ["C"] }, why: T("Öznitelik alt kümesi ağaçları birbirinden farklılaştırır ve korelasyonu düşürür.", "The feature subset makes the trees differ and lowers their correlation.") },
      { q: T("Yığma (stacking)", "Stacking"), a: { t: ["D"] }, why: T("Temel modellerin çıktıları üst modelin girdisi olur.", "The outputs of the base models become the input of the meta-model.") },
    ] },
];

// ------------------------------------------------------------------ E: word bank
const bank = (title, words, items) => ({ title, list: words.map((w) => [w, null]), words: true,
  intro: T("Her cümle için boşluğu dolduran kelimenin numarasını yazın. Kelimeler sınavda olduğu gibi İngilizce kalır. Bir kelime en çok bir kez kullanılır ve üç kelime kullanılmaz.", "For each sentence write the number of the word that fills the blank. A word is used at most once and three words are not used."),
  items: items.map(([k, tr, en, wtr, wen]) => ({ q: T(tr, en), a: { term: k }, why: T(wtr, wen) })) });
const WORDS = [
  bank(T("Kelime havuzu 1: model değerlendirme", "Word bank 1: evaluating models"), ["bias", "variance", "validation", "test", "training", "leakage", "imbalance", "regularization"], [
    [2, "Farklı bir örneklemle eğitildiğinde tahminleri çok değişen bir modelin ______ değeri yüksektir.", "A model whose predictions change a lot when it is trained on a different sample has high ______.", "Örneklemden örnekleme oynaklık varyanstır.", "Fluctuation from sample to sample is variance."],
    [3, "Hiperparametreler test kümesinde değil, ______ kümesinde seçilir.", "Hyperparameters are chosen on the ______ set, never on the test set.", "Doğrulama kümesi seçim için, test kümesi yalnızca son rapor için kullanılır.", "The validation set is for choosing; the test set is only for the final report."],
    [1, "Açıkça eğrisel bir ilişkiye uydurulan doğrusal bir modelin ______ değeri yüksektir.", "A linear model fitted to a clearly curved relationship has high ______.", "Modelin biçimi gerçeği temsil edemiyor; bu yanlılıktır.", "The model's form cannot represent the truth; that is bias."],
    [4, "______ kümesi yalnızca bir kez, en sonda, son başarımı raporlamak için kullanılır.", "The ______ set is used only once, at the very end, to report the final performance.", "Test kümesine bakarak karar vermek onu doğrulama kümesine çevirir.", "Making decisions by looking at the test set turns it into a validation set."],
    [8, "Kayba λ‖w‖² eklemek bir ______ biçimidir.", "Adding λ‖w‖² to the loss is a form of ______.", "L2 cezası ağırlıkları küçültür ve modeli basitleştirir.", "The L2 penalty shrinks the weights and makes the model simpler."],
  ]),
  bank(T("Kelime havuzu 2: ağaçlar ve topluluklar", "Word bank 2: trees and ensembles"), ["entropy", "Gini", "leaf", "root", "pruning", "bootstrap", "stump", "margin"], [
    [7, "Derinliği 1 olan karar ağacına karar ______ denir.", "A decision tree of depth 1 is called a decision ______.", "Tek bölmeli ağaç karar kütüğüdür; AdaBoost'ta sık kullanılır.", "A one-split tree is a decision stump; AdaBoost often uses it."],
    [1, "−Σ p log₂ p ile hesaplanan safsızlık ölçüsünün adı ______'dir.", "The impurity measure computed as −Σ p log₂ p is called ______.", "Bu entropidir; Gini ise 1 − Σ p² ile hesaplanır.", "This is entropy; Gini is computed as 1 − Σ p²."],
    [5, "Doğrulama doğruluğunu artırmayan dalları kesip atmaya ______ denir.", "Removing branches that do not improve validation accuracy is called ______.", "Budama ağacı küçültür ve varyansı düşürür.", "Pruning makes the tree smaller and lowers its variance."],
    [6, "n örnekten yerine koyarak çekilen n örneklik kümeye ______ örneklemi denir.", "A set of n examples drawn with replacement from n examples is a ______ sample.", "Bootstrap örneklemi torbalamanın ve rastgele ormanın temelidir.", "The bootstrap sample is the basis of bagging and random forests."],
    [4, "Bir ağacın ilk bölmesi ______ düğümünde yapılır.", "The first split of a tree is made at the ______ node.", "Kök düğüm bütün örnekleri içerir.", "The root node holds all the examples."],
  ]),
  bank(T("Kelime havuzu 3: SVM ve etkinleştirmeler", "Word bank 3: SVMs and activations"), ["hinge", "kernel", "margin", "slack", "sigmoid", "ReLU", "softmax", "neuron"], [
    [3, "SVM'de iki destek doğrusu arasındaki uzaklığa ______ denir.", "In an SVM the distance between the two supporting lines is the ______.", "SVM bu marjı en büyük yapan sınırı arar.", "The SVM looks for the boundary that makes this margin as wide as possible."],
    [1, "max(0, 1 − y f(x)) kaybına ______ kaybı denir.", "The loss max(0, 1 − y f(x)) is called the ______ loss.", "Menteşe kaybı, marjın dışındaki doğru örneklerde sıfırdır.", "The hinge loss is zero for correct examples outside the margin."],
    [2, "Bir öznitelik uzayındaki iç çarpıma eşit olan K(x, z) fonksiyonuna ______ denir.", "A function K(x, z) that equals a dot product in some feature space is called a ______.", "Çekirdek, eşlemeyi hesaplamadan iç çarpımı verir.", "A kernel gives the dot product without computing the mapping."],
    [4, "i. örneğin marjı ne kadar ihlal ettiğini ölçen ξᵢ değişkenine ______ değişkeni denir.", "The variable ξᵢ that measures how much example i violates the margin is a ______ variable.", "Gevşek değişkenler yumuşak marjlı SVM'de ihlale izin verir; C onların bedelidir.", "Slack variables allow violations in the soft-margin SVM; C is their cost."],
    [6, "Türevi her pozitif girdide 1 olduğu için ______, sigmoid'e göre kaybolan gradyandan daha az etkilenir.", "Because its derivative is 1 for every positive input, ______ suffers less from vanishing gradients than the sigmoid.", "ReLU'nun pozitif bölgede türevi 1'dir, sigmoid'inki ise en çok 0.25'tir.", "ReLU has derivative 1 in the positive region, while the sigmoid's is at most 0.25."],
  ]),
  bank(T("Kelime havuzu 4: evrişimli ağlar", "Word bank 4: convolutional networks"), ["filter", "channel", "stride", "padding", "pooling", "flatten", "epoch", "batch"], [
    [5, "Adımı 2 olan 2 × 2 maksimum ______ katmanı yüksekliği ve genişliği yarıya indirir.", "A 2 × 2 max ______ layer with stride 2 halves the height and width.", "Havuzlama yükseklik ve genişliği küçültür, kanal sayısına dokunmaz.", "Pooling shrinks the height and width and leaves the number of channels alone."],
    [2, "Bir RGB görüntünün üç ______'ı vardır.", "An RGB image has three ______s.", "Kırmızı, yeşil ve mavi üç kanaldır.", "Red, green and blue are the three channels."],
    [7, "Eğitim kümesinin tamamından bir kez geçmeye bir ______ denir.", "One full pass over the training set is one ______.", "Bir epoch, birçok mini yığın güncellemesinden oluşur.", "One epoch is made up of many mini-batch updates."],
    [6, "Tam bağlantılı katmandan önce öznitelik haritaları ______ adımıyla tek uzun bir vektöre çevrilir.", "Before a fully connected layer, the feature maps are turned into one long vector by a ______ step.", "Örneğin 4 × 4 × 8 haritalar 128 uzunluğunda bir vektör olur.", "For example, 4 × 4 × 8 maps become a vector of length 128."],
    [1, "Evrişim katmanındaki her ______ bir öznitelik haritası üretir.", "Each ______ in a convolutional layer produces one feature map.", "Çıkıştaki kanal sayısı filtre sayısına eşittir.", "The number of output channels equals the number of filters."],
  ]),
  bank(T("Kelime havuzu 5: gözetimsiz öğrenme ve Naive Bayes", "Word bank 5: unsupervised learning and Naive Bayes"), ["centroid", "dendrogram", "silhouette", "elbow", "prior", "likelihood", "posterior", "outlier"], [
    [2, "Hiyerarşik kümelemede birleşmelerin sırasını ve yüksekliğini gösteren ağaç çizimine ______ denir.", "The tree diagram that shows the order and height of the merges in hierarchical clustering is called a ______.", "Dendrogram yatay bir çizgiyle kesilince kümeler elde edilir.", "Cutting the dendrogram with a horizontal line gives the clusters."],
    [4, "k seçmek için WCSS k'ya karşı çizilir ve eğrinin büküldüğü k alınır; buna ______ yöntemi denir.", "To choose k, WCSS is plotted against k and the k where the curve bends is taken; this is the ______ method.", "Dirsek noktasından sonra k'yı artırmak WCSS'yi pek düşürmez.", "After the elbow, raising k hardly lowers WCSS."],
    [5, "Naive Bayes'te hiçbir öznitelik görülmeden önceki P(y) olasılığına ______ denir.", "In Naive Bayes, the probability P(y) before any feature is seen is the ______.", "Önsel olasılık sınıfların eğitim kümesindeki oranıdır.", "The prior is the share of each class in the training set."],
    [7, "Önsel olasılık ve olabilirlikten Bayes kuralıyla hesaplanan P(y | x) olasılığına ______ denir.", "The probability P(y | x), computed from the prior and the likelihood with Bayes' rule, is the ______.", "Sonsal olasılık, kanıt görüldükten sonraki olasılıktır.", "The posterior is the probability after the evidence has been seen."],
    [8, "Bütün öteki noktalardan uzakta duran ve k-ortalamaların bir merkezini kendine çekebilen noktaya ______ denir.", "A point far from all the others that can pull a k-means centroid towards itself is an ______.", "Ortalama aykırı değerlere duyarlıdır; bu yüzden k-ortalamalar da öyledir.", "The mean is sensitive to outliers, and so is k-means."],
  ]),
];

// ------------------------------------------------------------------ full-length practice final (100 points)
const CLASS_NEG = { t: ["-", "negatif", "negative", "eksi"], show: "−" }, CLASS_POS = { t: ["+", "pozitif", "positive", "artı"], show: "+" };
const MOCK_A = [
  { title: T("A1 · Karar ağacı: bilgi kazancı", "A1 · Decision tree: information gain"), pts: 2,
    intro: T("8 örnek, hedef “Oyna” (4 Evet, 4 Hayır). log₂ 3 = 1.585 alın.", "8 examples, target “Play” (4 Yes, 4 No). Take log₂ 3 = 1.585."),
    table: tbl(["#", T("Hava", "Weather"), T("Rüzgâr", "Wind"), T("Oyna", "Play")], [[1, T("Güneşli", "Sunny"), T("Var", "Yes"), T("Hayır", "No")], [2, T("Güneşli", "Sunny"), T("Yok", "No"), T("Hayır", "No")], [3, T("Bulutlu", "Cloudy"), T("Var", "Yes"), T("Evet", "Yes")], [4, T("Bulutlu", "Cloudy"), T("Yok", "No"), T("Evet", "Yes")], [5, T("Yağmurlu", "Rainy"), T("Var", "Yes"), T("Hayır", "No")], [6, T("Yağmurlu", "Rainy"), T("Var", "Yes"), T("Hayır", "No")], [7, T("Yağmurlu", "Rainy"), T("Yok", "No"), T("Evet", "Yes")], [8, T("Yağmurlu", "Rainy"), T("Yok", "No"), T("Evet", "Yes")]]),
    items: [
      { q: T("Kökü Hava özniteliğine göre bölmenin bilgi kazancını yazın.", "Write the information gain of splitting the root on Weather."), a: { n: [0.5] },
        why: T("Kökün entropisi 1. Güneşli (0 Evet, 2 Hayır) ve Bulutlu (2, 0) saf, entropileri 0. Yağmurlu (2, 2) entropi 1, ağırlığı 4/8. Kazanç 1 − 4/8 · 1 = 0.5.", "The root's entropy is 1. Sunny (0 Yes, 2 No) and Cloudy (2, 0) are pure, with entropy 0. Rainy (2, 2) has entropy 1 and weight 4/8. The gain is 1 − 4/8 · 1 = 0.5.") },
      { q: T("Kökü Rüzgâr özniteliğine göre bölmenin bilgi kazancını yazın.", "Write the information gain of splitting the root on Wind."), a: { n: [0.189], show: "≈ 0.189" },
        why: T("Rüzgâr Var: 1 Evet, 3 Hayır. Rüzgâr Yok: 3 Evet, 1 Hayır. İkisinin de entropisi −(1/4) log₂(1/4) − (3/4) log₂(3/4) = 0.5 + 0.75 · (2 − 1.585) = 0.811. Kazanç 1 − 0.811 = 0.189. Hava daha çok kazandırdığı için kökte Hava seçilir.", "Wind Yes: 1 Yes, 3 No. Wind No: 3 Yes, 1 No. Both have entropy −(1/4) log₂(1/4) − (3/4) log₂(3/4) = 0.5 + 0.75 · (2 − 1.585) = 0.811. The gain is 1 − 0.811 = 0.189. Weather gains more, so the root splits on Weather.") },
    ] },
  { title: T("A2 · kNN", "A2 · kNN"), pts: 2,
    intro: T("Sorgu noktası (3, 2). Uzaklık Manhattan uzaklığıdır: |Δx₁| + |Δx₂|. Cevap olarak sınıfı (+ ya da −) yazın.", "The query point is (3, 2). The distance is the Manhattan distance |Δx₁| + |Δx₂|. Write the class (+ or −) as the answer."),
    table: tbl([T("Nokta", "Point"), "x₁", "x₂", T("Sınıf", "Class")], [["A", 1, 1, "+"], ["B", 2, 3, "+"], ["C", 4, 2, "−"], ["D", 5, 5, "−"], ["E", 3, 4, "+"]]),
    items: [
      { q: T("k = 1 için tahmin edilen sınıfı yazın.", "Write the predicted class for k = 1."), a: CLASS_NEG,
        why: T("Uzaklıklar: A = 3, B = 2, C = 1, D = 5, E = 2. En yakın nokta C (−).", "Distances: A = 3, B = 2, C = 1, D = 5, E = 2. The nearest point is C (−).") },
      { q: T("k = 3 için tahmin edilen sınıfı yazın.", "Write the predicted class for k = 3."), a: CLASS_POS,
        why: T("En yakın üç nokta C (−), B (+) ve E (+); çoğunluk +.", "The three nearest are C (−), B (+) and E (+); the majority is +.") },
    ] },
  { title: T("A3 · Lojistik regresyon", "A3 · Logistic regression"), pts: 2,
    intro: T("p = σ(w·x + b), w = (1, 2), b = −1. Örnek x = (1, −1), y = 1. σ(−2) ≈ 0.12 alın. Çapraz entropi kaybının w'ye göre gradyanı (p − y)x'tir.", "p = σ(w·x + b) with w = (1, 2) and b = −1. The example is x = (1, −1), y = 1. Take σ(−2) ≈ 0.12. The gradient of the cross-entropy loss with respect to w is (p − y)x."),
    items: [
      { q: T("z = w·x + b değerini yazın.", "Write z = w·x + b."), a: { n: [-2] },
        why: T("z = 1 · 1 + 2 · (−1) − 1 = −2.", "z = 1 · 1 + 2 · (−1) − 1 = −2.") },
      { q: T("η = 0.5 ile tek adımdan sonraki w vektörünü yazın.", "Write the vector w after one step with η = 0.5."), a: { n: [1.44, 1.56], show: "(1.44, 1.56)" },
        why: T("p = 0.12. Gradyan (0.12 − 1)(1, −1) = (−0.88, 0.88). w − 0.5 · (−0.88, 0.88) = (1 + 0.44, 2 − 0.44) = (1.44, 1.56).", "p = 0.12. The gradient is (0.12 − 1)(1, −1) = (−0.88, 0.88). w − 0.5 · (−0.88, 0.88) = (1 + 0.44, 2 − 0.44) = (1.44, 1.56).") },
    ] },
  { title: T("A4 · Perceptron: bir epoch", "A4 · Perceptron: one epoch"), pts: 2,
    intro: T("Başlangıç w = (0, 0), b = 0. Kural: y(w·x + b) ≤ 0 ise w ← w + yx, b ← b + y. Örnekler sırayla: x⁽¹⁾ = (1, 1), y = +1; x⁽²⁾ = (2, 0), y = −1; x⁽³⁾ = (0, 2), y = +1.", "Start with w = (0, 0), b = 0. Rule: if y(w·x + b) ≤ 0 then w ← w + yx, b ← b + y. The examples in order: x⁽¹⁾ = (1, 1), y = +1; x⁽²⁾ = (2, 0), y = −1; x⁽³⁾ = (0, 2), y = +1."),
    items: [
      { q: T("İlk iki örnekten sonraki (w₁, w₂, b) değerini yazın.", "Write (w₁, w₂, b) after the first two examples."), a: { n: [-1, 1, 0], show: "(−1, 1, 0)" },
        why: T("1. örnek: w·x + b = 0, y · 0 = 0 ≤ 0, güncelleme: w = (1, 1), b = 1. 2. örnek: w·x + b = 2 + 0 + 1 = 3, y · 3 = −3 ≤ 0, güncelleme: w = (1 − 2, 1 − 0) = (−1, 1), b = 0.", "Example 1: w·x + b = 0 and y · 0 = 0 ≤ 0, so update: w = (1, 1), b = 1. Example 2: w·x + b = 2 + 0 + 1 = 3 and y · 3 = −3 ≤ 0, so update: w = (1 − 2, 1 − 0) = (−1, 1), b = 0.") },
      { q: T("Bu epoch'ta toplam kaç güncelleme yapılır?", "How many updates are made in this epoch?"), a: { n: [2] },
        why: T("3. örnekte w·x + b = 0 + 2 + 0 = 2 ve y · 2 = 2 > 0; güncelleme yok. Toplam 2.", "For example 3, w·x + b = 0 + 2 + 0 = 2 and y · 2 = 2 > 0; no update. The total is 2.") },
    ] },
  { title: T("A5 · SVM: destek vektörleri, w ve b", "A5 · SVM: support vectors, w and b"), pts: 2,
    intro: T("Sert marjlı doğrusal SVM. Pozitif noktalar (3, 1) ve (4, 2); negatif noktalar (1, 1) ve (0, 0). Destek vektörlerinde w·x + b = +1 ya da −1 olur.", "A hard-margin linear SVM. The positive points are (3, 1) and (4, 2); the negative points are (1, 1) and (0, 0). At the support vectors w·x + b = +1 or −1."),
    items: [
      { q: T("(w₁, w₂, b) değerini yazın.", "Write (w₁, w₂, b)."), a: { n: [1, 0, -2], show: "(1, 0, −2)" },
        why: T("İki sınıfın en yakın noktaları (3, 1) ve (1, 1); aralarındaki doğru yataydır, yani w = (w₁, 0). 3w₁ + b = 1 ve w₁ + b = −1 denklemlerinden w₁ = 1, b = −2. Sınır x₁ = 2 doğrusudur; öteki noktalar marjın dışında kalır.", "The closest points of the two classes are (3, 1) and (1, 1); the line between them is horizontal, so w = (w₁, 0). From 3w₁ + b = 1 and w₁ + b = −1 we get w₁ = 1, b = −2. The boundary is the line x₁ = 2; the other points stay outside the margin.") },
      { q: T("Marjın genişliğini (2 / ‖w‖) yazın.", "Write the width of the margin (2 / ‖w‖)."), a: { n: [2] },
        why: T("‖w‖ = 1, genişlik 2 / 1 = 2. Bu, iki destek vektörü arasındaki uzaklıktır.", "‖w‖ = 1, so the width is 2 / 1 = 2. This is the distance between the two support vectors.") },
    ] },
  { title: T("A6 · 2-2-1 ağı: ileri yayılım", "A6 · 2-2-1 network: forward pass"), pts: 2,
    intro: T("h₁ = ReLU(x₁ − x₂ + 1), h₂ = ReLU(2x₁ + x₂ − 4), ŷ = v₁h₁ + v₂h₂ + c; v₁ = 1, v₂ = 2, c = −1. Kayıp L = ½(ŷ − y)². Girdi x = (1, 3), hedef y = 3.", "h₁ = ReLU(x₁ − x₂ + 1), h₂ = ReLU(2x₁ + x₂ − 4), ŷ = v₁h₁ + v₂h₂ + c with v₁ = 1, v₂ = 2, c = −1. The loss is L = ½(ŷ − y)². The input is x = (1, 3) and the target is y = 3."),
    items: [
      { q: T("(h₁, h₂, ŷ) değerini yazın.", "Write (h₁, h₂, ŷ)."), a: { n: [0, 1, 1], show: "(0, 1, 1)" },
        why: T("h₁ = ReLU(1 − 3 + 1) = ReLU(−1) = 0, h₂ = ReLU(2 + 3 − 4) = 1, ŷ = 0 + 2 − 1 = 1.", "h₁ = ReLU(1 − 3 + 1) = ReLU(−1) = 0, h₂ = ReLU(2 + 3 − 4) = 1, ŷ = 0 + 2 − 1 = 1.") },
      { q: T("∂L/∂v₂ değerini yazın.", "Write ∂L/∂v₂."), a: { n: [-2] },
        why: T("∂L/∂v₂ = (ŷ − y) · h₂ = (1 − 3) · 1 = −2.", "∂L/∂v₂ = (ŷ − y) · h₂ = (1 − 3) · 1 = −2.") },
    ] },
  { title: T("A7 · 2-2-1 ağı: gizli katmanın gradyanı", "A7 · 2-2-1 network: a hidden-layer gradient"), pts: 2,
    intro: T("A6'daki ağ, girdi ve hedef. h₂'nin içindeki x₁ ağırlığına w₂₁ (değeri 2), h₁'in içindeki x₁ ağırlığına w₁₁ (değeri 1) diyelim.", "The network, input and target of A6. Call the weight of x₁ inside h₂ w₂₁ (its value is 2) and the weight of x₁ inside h₁ w₁₁ (its value is 1)."),
    items: [
      { q: T("∂L/∂w₂₁ değerini yazın.", "Write ∂L/∂w₂₁."), a: { n: [-4] },
        why: T("Zincir kuralı: (ŷ − y) · v₂ · ReLU′(z₂) · x₁ = (−2) · 2 · 1 · 1 = −4. z₂ = 1 > 0 olduğu için ReLU′ = 1.", "Chain rule: (ŷ − y) · v₂ · ReLU′(z₂) · x₁ = (−2) · 2 · 1 · 1 = −4. Since z₂ = 1 > 0, ReLU′ = 1.") },
      { q: T("∂L/∂w₁₁ değerini yazın.", "Write ∂L/∂w₁₁."), a: { n: [0] },
        why: T("z₁ = −1 < 0 olduğu için ReLU′(z₁) = 0; h₁'e giden bütün ağırlıkların gradyanı bu örnekte 0'dır.", "Since z₁ = −1 < 0, ReLU′(z₁) = 0, so every weight into h₁ has gradient 0 for this example.") },
    ] },
  { title: T("A8 · k-ortalamalar: bir yineleme", "A8 · k-means: one iteration"), pts: 2,
    intro: T("Noktalar (0, 0), (2, 0), (1, 3), (3, 3), (5, 4), (6, 5), (4, 6). Uzaklık Öklid uzaklığıdır. Mevcut merkezler μ₁ = (0, 0), μ₂ = (5, 5). Bir yineleme: önce her nokta en yakın merkeze atanır, sonra her merkez kendi noktalarının ortalamasına taşınır.", "The points are (0, 0), (2, 0), (1, 3), (3, 3), (5, 4), (6, 5), (4, 6). The distance is Euclidean. The current centroids are μ₁ = (0, 0) and μ₂ = (5, 5). One iteration: first assign every point to its nearest centroid, then move each centroid to the mean of its points."),
    items: [
      { q: T("Yinelemeden sonraki μ₁ değerini yazın.", "Write μ₁ after the iteration."), a: { n: [1, 1], show: "(1, 1)" },
        why: T("(1, 3): μ₁'e √10 ≈ 3.16, μ₂'ye √20 ≈ 4.47, yani μ₁. (3, 3): μ₁'e √18 ≈ 4.24, μ₂'ye √8 ≈ 2.83, yani μ₂. μ₁'in noktaları (0, 0), (2, 0), (1, 3); ortalama (1, 1).", "(1, 3): √10 ≈ 3.16 to μ₁ and √20 ≈ 4.47 to μ₂, so μ₁. (3, 3): √18 ≈ 4.24 to μ₁ and √8 ≈ 2.83 to μ₂, so μ₂. μ₁'s points are (0, 0), (2, 0), (1, 3); their mean is (1, 1).") },
      { q: T("Yinelemeden sonraki μ₂ değerini yazın.", "Write μ₂ after the iteration."), a: { n: [4.5, 4.5], show: "(4.5, 4.5)" },
        why: T("μ₂'nin noktaları (3, 3), (5, 4), (6, 5), (4, 6); toplam (18, 18), ortalama (4.5, 4.5).", "μ₂'s points are (3, 3), (5, 4), (6, 5), (4, 6); their sum is (18, 18) and their mean (4.5, 4.5).") },
    ] },
  { title: T("A9 · Dendrogram", "A9 · Dendrogram"), pts: 2,
    intro: T("Bir doğru üzerindeki beş nokta: 0, 1, 4, 9, 11. Birleştirici kümeleme her adımda en yakın iki kümeyi birleştirir.", "Five points on a line: 0, 1, 4, 9, 11. Agglomerative clustering merges the two closest clusters at every step."),
    items: [
      { q: T("Tek bağlantıyla (en küçük üye uzaklığı) son birleşmenin yüksekliğini yazın.", "With single linkage (the smallest member distance), write the height of the last merge."), a: { n: [5] },
        why: T("Birleşmeler: {0, 1} 1'de, {9, 11} 2'de, {0, 1, 4} 3'te (4 − 1), son olarak iki küme 5'te (9 − 4).", "Merges: {0, 1} at 1, {9, 11} at 2, {0, 1, 4} at 3 (4 − 1), and finally the two clusters at 5 (9 − 4).") },
      { q: T("Tam bağlantıyla (en büyük üye uzaklığı) üçüncü birleşmenin yüksekliğini yazın.", "With complete linkage (the largest member distance), write the height of the third merge."), a: { n: [4] },
        why: T("{0, 1} 1'de, {9, 11} 2'de. Sonra 4'ün {0, 1}'e uzaklığı max(4, 3) = 4, {9, 11}'e uzaklığı max(5, 7) = 7. Üçüncü birleşme {0, 1, 4}, 4 yüksekliğinde.", "{0, 1} at 1, {9, 11} at 2. Then 4 is max(4, 3) = 4 from {0, 1} and max(5, 7) = 7 from {9, 11}. The third merge is {0, 1, 4} at height 4.") },
    ] },
  { title: T("A10 · Naive Bayes", "A10 · Naive Bayes"), pts: 2,
    intro: T("8 e-posta: 4 spam, 4 normal. Spam e-postaların 3'ünde bağlantı, 2'sinde büyük harfli başlık var. Normal e-postaların 1'inde bağlantı, 2'sinde büyük harfli başlık var. Düzeltme yapılmıyor. Yeni e-postada bağlantı var, büyük harfli başlık yok.", "8 emails: 4 spam and 4 normal. Of the spam emails, 3 contain a link and 2 have a capitalised subject. Of the normal emails, 1 contains a link and 2 have a capitalised subject. No smoothing is used. The new email contains a link and has no capitalised subject."),
    items: [
      { q: T("Spam sınıfının skorunu P(spam) · P(bağlantı | spam) · P(büyük yok | spam) yazın.", "Write the spam score P(spam) · P(link | spam) · P(no capitals | spam)."), a: { n: [3 / 16], show: "3/16 = 0.1875" },
        why: T("1/2 · 3/4 · 2/4 = 3/16.", "1/2 · 3/4 · 2/4 = 3/16.") },
      { q: T("Bu e-postanın spam olma olasılığını yazın.", "Write the probability that this email is spam."), a: { n: [0.75], show: "3/4 = 0.75" },
        why: T("Normal skoru 1/2 · 1/4 · 2/4 = 1/16. Normalize edince (3/16) / (3/16 + 1/16) = 3/4.", "The normal score is 1/2 · 1/4 · 2/4 = 1/16. Normalizing gives (3/16) / (3/16 + 1/16) = 3/4.") },
    ] },
  { title: T("A11 · ROC-AUC ve doğruluk", "A11 · ROC-AUC and accuracy"), pts: 2,
    intro: T("Beş test örneğinin skorları. Pozitifler: 0.9, 0.6, 0.4. Negatifler: 0.7, 0.3.", "The scores of five test examples. Positives: 0.9, 0.6, 0.4. Negatives: 0.7, 0.3."),
    items: [
      { q: T("AUC değerini yazın (pozitif-negatif çiftlerinde pozitifin skoru daha büyük olanların oranı).", "Write the AUC (the share of positive-negative pairs in which the positive has the higher score)."), a: { n: [2 / 3], show: "4/6 = 2/3 ≈ 0.667" },
        why: T("6 çift var. 0.9 iki negatiften de büyük (2), 0.6 yalnızca 0.3'ten (1), 0.4 yalnızca 0.3'ten (1). 4/6 = 2/3.", "There are 6 pairs. 0.9 beats both negatives (2), 0.6 beats only 0.3 (1) and 0.4 beats only 0.3 (1). 4/6 = 2/3.") },
      { q: T("Eşik 0.5 (skor ≥ 0.5 ise pozitif) iken doğruluğu yazın.", "Write the accuracy with threshold 0.5 (positive if the score ≥ 0.5)."), a: { n: [0.6], show: "3/5 = 0.6" },
        why: T("Pozitif denenler 0.9, 0.7, 0.6: TP = 2, FP = 1. Negatif denenler 0.4, 0.3: FN = 1, TN = 1. Doğruluk (2 + 1) / 5 = 0.6.", "Predicted positive: 0.9, 0.7, 0.6, so TP = 2 and FP = 1. Predicted negative: 0.4, 0.3, so FN = 1 and TN = 1. Accuracy is (2 + 1) / 5 = 0.6.") },
    ] },
  { title: T("A12 · Evrişimli ağ", "A12 · Convolutional network"), pts: 2,
    intro: T("Çıkış boyutu: ⌊(n + 2p − k) / s⌋ + 1.", "Output size: ⌊(n + 2p − k) / s⌋ + 1."),
    items: [
      { q: T("28 × 28 × 1 (yükseklik × genişlik × kanal) bir görüntü, 6 tane 3 × 3 filtreli bir evrişimden (adım 1, dolgusuz), ardından adımı 2 olan 2 × 2 maksimum havuzlamadan geçiyor. Çıkışı (yükseklik, genişlik, kanal) olarak yazın.", "A 28 × 28 × 1 (height × width × channels) image goes through a convolution with 6 filters of size 3 × 3 (stride 1, no padding) and then 2 × 2 max pooling with stride 2. Write the output as (height, width, channels)."), a: { n: [13, 13, 6], show: "(13, 13, 6)" },
        why: T("Evrişim: 28 − 3 + 1 = 26, yani 26 × 26 × 6. Havuzlama: ⌊(26 − 2) / 2⌋ + 1 = 13, yani 13 × 13 × 6.", "Convolution: 28 − 3 + 1 = 26, so 26 × 26 × 6. Pooling: ⌊(26 − 2) / 2⌋ + 1 = 13, so 13 × 13 × 6.") },
      { q: T("6 kanallı bir girdiye 16 tane 3 × 3 filtre uygulayan evrişim katmanının parametre sayısını yazın (her filtrenin bir bias değeri var).", "Write the number of parameters of a convolutional layer that applies 16 filters of size 3 × 3 to a 6-channel input (each filter has one bias)."), a: { n: [880] },
        why: T("Bir filtre 3 · 3 · 6 = 54 ağırlık ve 1 bias, yani 55. 16 filtre: 55 · 16 = 880.", "One filter has 3 · 3 · 6 = 54 weights and 1 bias, so 55. 16 filters: 55 · 16 = 880.") },
    ] },
];
const MOCK_B = [
  { title: T("B1 · Model seçimi", "B1 · Model selection"), pts: 3,
    intro: T("Polinom regresyonunda dört derece deneniyor. Tablo eğitim ve doğrulama hatalarını (MSE) veriyor.", "Four degrees are tried in polynomial regression. The table gives the training and validation errors (MSE)."),
    table: tbl([T("Derece", "Degree"), T("Eğitim hatası", "Training error"), T("Doğrulama hatası", "Validation error")], [[1, "4.0", "4.2"], [2, "1.1", "1.3"], [5, "0.6", "1.9"], [9, "0.0", "7.5"]]),
    items: [{ q: T("Seçilmesi gereken dereceyi yazın.", "Write the degree that should be chosen."), a: { n: [2] },
      why: T("Seçim doğrulama hatasına göre yapılır; en küçüğü 1.3, derece 2'de. Derece 9 eğitimde 0 hata verse de doğrulamada 7.5'e çıkıyor: aşırı uyum.", "The choice is made on the validation error; the smallest, 1.3, is at degree 2. Degree 9 has zero training error but 7.5 on validation: overfitting.") }] },
  { title: T("B2 · Min-max ölçekleme kodu", "B2 · Min-max scaling code"), pts: 3, intro: T("Aşağıdaki betik çalıştırılıyor.", "The script below is run."),
    code: "1  sc = MinMaxScaler().fit([[2], [4], [10]])\n2  print(sc.transform([[6]]))",
    items: [{ q: T("2. satırın yazdırdığı sayıyı yazın.", "Write the number that line 2 prints."), a: { n: [0.5] },
      why: T("Ölçekleyici en küçük 2 ve en büyük 10 değerini öğrenir. (6 − 2) / (10 − 2) = 0.5.", "The scaler learns the minimum 2 and the maximum 10. (6 − 2) / (10 − 2) = 0.5.") }] },
  { title: T("B3 · Çapraz doğrulama kodu", "B3 · Cross-validation code"), pts: 3, intro: T("X'te 200 örnek var.", "X has 200 examples."),
    code: "1  X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25)\n2  scores = cross_val_score(model, X_tr, y_tr, cv=5)",
    items: [{ q: T("2. satırda her doğrulama katında kaç örnek vardır?", "How many examples does each validation fold of line 2 hold?"), a: { n: [30] },
      why: T("Test kümesi 200 · 0.25 = 50 örnek alır, eğitim kümesinde 150 kalır. Beş kat: 150 / 5 = 30.", "The test set takes 200 · 0.25 = 50 examples and 150 stay in training. Five folds: 150 / 5 = 30.") }] },
  { title: T("B4 · AdaBoost oylaması", "B4 · AdaBoost vote"), pts: 3,
    intro: T("Eğitilmiş üç zayıf öğrenicinin ağırlıkları ve bir örnek için tahminleri tabloda. Son karar sign(Σ αₜhₜ(x)) ile verilir.", "The table gives the weights of three trained weak learners and their predictions for one example. The final decision is sign(Σ αₜhₜ(x))."),
    table: tbl([T("Öğrenici", "Learner"), "α", T("Tahmin", "Prediction")], [[1, "0.4", "+1"], [2, "0.7", "−1"], [3, "0.2", "+1"]]),
    items: [{ q: T("Topluluğun tahminini (+1 ya da −1) yazın.", "Write the ensemble's prediction (+1 or −1)."), a: { n: [-1], show: "−1" },
      why: T("0.4 − 0.7 + 0.2 = −0.1 < 0, yani −1. Çoğunluk +1 dese de ağırlığı en büyük öğrenici kararı belirliyor.", "0.4 − 0.7 + 0.2 = −0.1 < 0, so −1. The majority says +1, but the learner with the largest weight decides.") }] },
  { title: T("B5 · Tensör boyutları", "B5 · Tensor shapes"), pts: 3, intro: T("PyTorch, görüntüleri (örnek sayısı, kanal, yükseklik, genişlik) sırasıyla tutar.", "PyTorch stores images in the order (batch, channels, height, width)."),
    code: "1  x = torch.zeros(8, 1, 28, 28)\n2  conv = nn.Conv2d(1, 6, kernel_size=5)\n3  pool = nn.MaxPool2d(2)\n4  print(pool(conv(x)).shape)",
    items: [{ q: T("4. satırın yazdırdığı dört sayıyı sırayla yazın.", "Write the four numbers that line 4 prints, in order."), a: { n: [8, 6, 12, 12], show: "8, 6, 12, 12" },
      why: T("Evrişim (dolgusuz, adım 1): 28 − 5 + 1 = 24 ve 6 kanal. Havuzlama yarıya indirir: 12. Sonuç (8, 6, 12, 12).", "Convolution (no padding, stride 1): 28 − 5 + 1 = 24 with 6 channels. Pooling halves it: 12. The result is (8, 6, 12, 12).") }] },
  { title: T("B6 · Karışıklık matrisi kodu", "B6 · Confusion matrix code"), pts: 3, intro: T("scikit-learn'de confusion_matrix'in satırları gerçek sınıf, sütunları tahmin edilen sınıftır.", "In scikit-learn the rows of confusion_matrix are the true class and the columns the predicted class."),
    code: "1  y_true = [0, 0, 1, 1, 1, 0, 1]\n2  y_pred = [0, 1, 1, 0, 1, 1, 1]\n3  cm = confusion_matrix(y_true, y_pred)\n4  print(cm[0][1])",
    items: [{ q: T("4. satırın yazdırdığı sayıyı yazın.", "Write the number that line 4 prints."), a: { n: [2] },
      why: T("cm[0][1], gerçekte 0 olup 1 tahmin edilen örneklerin sayısıdır (yanlış pozitif): 2. ve 6. sıradakiler, yani 2.", "cm[0][1] counts the examples that are really 0 but predicted 1 (false positives): positions 2 and 6, so 2.") }] },
];
const MOCK_TERMS = [["bagging", "torbalama"], ["bias", "yanlılık"], ["bootstrap", "bootstrap"], ["cross-entropy", "çapraz entropi"], ["dropout", "seyreltme"], ["entropy", "entropi"], ["feature map", "öznitelik haritası"], ["hinge loss", "menteşe kaybı"], ["k-fold cross-validation", "k katlı çapraz doğrulama"], ["kernel", "çekirdek"], ["L1 regularization (lasso)", "L1 düzenlileştirme"], ["L2 regularization (ridge)", "L2 düzenlileştirme"], ["margin", "marj"], ["momentum", "momentum"], ["pruning", "budama"], ["silhouette coefficient", "siluet katsayısı"], ["stratified sampling", "tabakalı örnekleme"], ["weight sharing", "ağırlık paylaşımı"]];
const MOCK_C = [
  { title: T("Bölüm C · Terim listesi", "Section C · Term list"), pts: 2, list: MOCK_TERMS,
    intro: T("Her soru listedeki bir terimi tarif ediyor. Kutuya terimin numarasını ya da adını yazın. Bir terim en çok bir kez kullanılır.", "Each question describes one term of the list. Write the term's number or name in the box. A term is used at most once."),
    items: [
      termQ(11, "Bazı katsayıları tam olarak sıfıra iterek öznitelik seçimi de yapan ceza terimi. Adı nedir?", "The penalty that pushes some coefficients exactly to zero and so also selects features. What is it called?"),
      termQ(18, "Bir CNN'de aynı filtre ağırlıklarının görüntünün her konumunda kullanılması; parametre sayısını küçük tutar. Buna ne denir?", "In a CNN, the same filter weights are used at every position of the image, which keeps the number of parameters small. What is this called?"),
      termQ(17, "Veriyi her parçada bütün verideki sınıf oranları korunacak biçimde bölmek. Buna ne denir?", "Splitting the data so that every part keeps the class proportions of the whole data. What is this called?"),
      termQ(14, "Gradyan inişinde bir önceki güncellemenin bir kısmını şimdikine ekleyerek adımları hızlandırıp yumuşatmak. Buna ne denir?", "In gradient descent, adding a fraction of the previous update to the current one to speed up and smooth the steps. What is this called?"),
      termQ(16, "Bir nokta için (b − a) / max(a, b); a kendi kümesine, b en yakın öteki kümeye ortalama uzaklık. Adı nedir?", "For one point, (b − a) / max(a, b), where a is the mean distance to its own cluster and b to the nearest other cluster. What is it called?"),
      termQ(7, "Evrişim katmanında tek bir filtrenin bütün girdi üzerindeki çıktısı. Adı nedir?", "In a convolutional layer, the output of one filter over the whole input. What is it called?"),
    ] },
];
const MOCK_D = [
  { title: T("D1 · Sıralama: hiperparametre seçimi", "D1 · Ordering: choosing a hyperparameter"), pts: 3, intro: T("Adımlar karışık sırada verilmiştir. Bütün harfleri doğru sırayla tek kutuya yazın (ya hep ya hiç).", "The steps are listed in a mixed order. Write all letters in the correct order in one box (all or nothing)."),
    table: opts([["A", T("Test skorunu bir kez raporla.", "Report the test score once.")], ["B", T("Bir test kümesini ayır.", "Split off a test set.")], ["C", T("Her aday değer için k katlı ortalama doğrulama skorunu hesapla.", "For each candidate value compute the mean validation score over k folds.")], ["D", T("Ortalaması en iyi olan değeri seç.", "Choose the value with the best mean.")], ["E", T("Seçilen değerle modeli bütün eğitim kümesinde yeniden eğit.", "Retrain the model on the whole training set with the chosen value.")]]),
    items: [{ q: T("Beş harfi doğru sırayla yazın.", "Write the five letters in the correct order."), a: { t: ["BCDEA"] }, why: T("Test kümesi en başta ayrılır (B), çapraz doğrulama yalnızca eğitim kümesinde yapılır (C), en iyi değer seçilir (D), model yeniden eğitilir (E) ve test bir kez, en sonda kullanılır (A).", "The test set is split off first (B), cross-validation runs on the training set only (C), the best value is chosen (D), the model is retrained (E) and the test set is used once, at the end (A).") }] },
  { title: T("D2 · Sıralama: SVM'yi elle çözmek", "D2 · Ordering: solving an SVM by hand"), pts: 3, intro: T("Adımlar karışık sırada verilmiştir.", "The steps are listed in a mixed order."),
    table: opts([["A", T("Denklemleri w ve b için çöz.", "Solve the equations for w and b.")], ["B", T("Destek vektörlerini (iki sınıfın en yakın noktalarını) bul.", "Find the support vectors (the closest points of the two classes).")], ["C", T("Marjı 2 / ‖w‖ ile hesapla.", "Compute the margin as 2 / ‖w‖.")], ["D", T("Destek vektörleri için w·x + b = +1 ve −1 denklemlerini yaz.", "Write w·x + b = +1 and −1 for the support vectors.")]]),
    items: [{ q: T("Dört harfi doğru sırayla yazın.", "Write the four letters in the correct order."), a: { t: ["BDAC"] }, why: T("Önce destek vektörleri bulunur (B), onlar için denklemler yazılır (D), w ve b çözülür (A) ve marj hesaplanır (C).", "First the support vectors are found (B), their equations are written (D), w and b are solved (A) and the margin is computed (C).") }] },
  { title: T("D3 · Eşleştirme: duruma uygun yöntem", "D3 · Matching: the method that fits"), pts: 1, intro: T("Her durumu en uygun yöntemle eşleştirin. Her kutuya tek harf yazın; bir seçenek en çok bir kez kullanılır ve bir seçenek kullanılmaz.", "Match each situation with the method that fits best. Write one letter per box; an option is used at most once and one option is not used."),
    table: opts([["A", "kNN"], ["B", T("Karar ağacı", "Decision tree")], ["C", T("RBF çekirdekli SVM", "SVM with an RBF kernel")], ["D", "Naive Bayes"], ["E", T("k-ortalamalar", "k-means")], ["F", "PCA"], ["G", T("Lojistik regresyon", "Logistic regression")]]),
    items: [
      { q: T("Kararları “eğer … ise …” kuralları olarak okunabilen bir model isteniyor.", "A model whose decisions can be read as “if … then …” rules is needed."), a: { t: ["B"] }, why: T("Kökten yaprağa her yol bir kuraldır.", "Every path from the root to a leaf is a rule.") },
      { q: T("Kelime sayılarıyla metin sınıflandırma; eğitim çok hızlı olmalı ve öznitelikler sınıf verildiğinde bağımsız kabul ediliyor.", "Text classification with word counts; training must be very fast and the features are assumed independent given the class."), a: { t: ["D"] }, why: T("Bu, Naive Bayes'in “naive” varsayımıdır; eğitim yalnızca saymaktır.", "That is the “naive” assumption of Naive Bayes; training is just counting.") },
      { q: T("Etiket yok; müşteriler k gruba ayrılacak.", "There are no labels; customers are to be split into k groups."), a: { t: ["E"] }, why: T("Gözetimsiz kümeleme, k önceden verilir.", "Unsupervised clustering with k given in advance.") },
      { q: T("Birbiriyle ilişkili 100 öznitelik ilişkisiz 10 özniteliğe indirilecek.", "100 correlated features are to be reduced to 10 uncorrelated ones."), a: { t: ["F"] }, why: T("Temel bileşenler birbirine diktir ve varyansın çoğunu az bileşende toplar.", "Principal components are orthogonal and gather most of the variance in a few components.") },
      { q: T("Eğitim aşaması yok; tahmin, saklanan örneklere bakılarak yapılıyor.", "There is no training phase; a prediction is made by looking at the stored examples."), a: { t: ["A"] }, why: T("kNN tembel bir öğrenicidir: bütün iş tahmin anında yapılır.", "kNN is a lazy learner: all the work happens at prediction time.") },
      { q: T("Doğrusal bir sınırla ikili bir sonucun olasılığı isteniyor.", "The probability of a binary outcome is needed, with a linear boundary."), a: { t: ["G"] }, why: T("σ(w·x + b) bir olasılık verir ve sınırı w·x + b = 0 doğrusudur.", "σ(w·x + b) gives a probability and its boundary is the line w·x + b = 0.") },
    ] },
];
const MOCK_E = [
  { ...bank(T("Bölüm E · Kelime havuzu 1", "Section E · Word bank 1"), ["accuracy", "recall", "precision", "threshold", "fold", "stratified", "leakage", "ROC"], [
    [4, "Karar ______ değerini düşürmek, sınıflandırıcının daha sık pozitif demesine yol açar.", "Lowering the decision ______ makes the classifier say positive more often.", "Eşik düşünce daha çok örnek pozitif tarafa geçer.", "With a lower threshold more examples cross to the positive side."],
    [5, "5 katlı çapraz doğrulamada her ______ bir kez doğrulama kümesi olur.", "In 5-fold cross-validation each ______ serves once as the validation set.", "Veri beş kata bölünür.", "The data is split into five folds."],
    [8, "Bütün eşikler için TPR'nin FPR'ye karşı çizildiği eğriye ______ eğrisi denir.", "The curve of TPR against FPR over all thresholds is the ______ curve.", "Altındaki alan AUC'dur.", "The area under it is the AUC."],
    [2, "Hasta birini kaçırmanın pahalı olduğu bir testte en önemli ölçüt ______ değeridir.", "For a test where missing a sick patient is costly, the most important metric is ______.", "Duyarlılık, gerçek pozitiflerin ne kadarının bulunduğunu ölçer.", "Recall measures how many of the real positives are found."],
    [1, "%99'u negatif olan bir veride işe yaramaz bir modelin bile ______ değeri yüksek olabilir.", "On data that is 99% negative, even a useless model can have high ______.", "Her zaman negatif diyen model %99 doğruluk alır.", "A model that always says negative gets 99% accuracy."],
  ]), pts: 1 },
  { ...bank(T("Bölüm E · Kelime havuzu 2", "Section E · Word bank 2"), ["gradient", "activation", "convolution", "pooling", "learning rate", "epoch", "neuron", "bias"], [
    [2, "Doğrusal olmayan bir ______ fonksiyonu yoksa derin bir ağ hâlâ doğrusal bir modeldir.", "Without a nonlinear ______ function, a deep network is still a linear model.", "Doğrusal katmanların bileşimi yine doğrusaldır.", "A composition of linear layers is still linear."],
    [1, "Kaybın kısmi türevlerinden oluşan vektör yokuş yukarıyı gösterir; gradyan inişi ______ yönünün tersine adım atar.", "The vector of partial derivatives of the loss points uphill; gradient descent steps against the ______.", "w ← w − η∇L.", "w ← w − η∇L."],
    [5, "______ çok büyükse kayıp zıplar ve ıraksayabilir.", "If the ______ is too large, the loss jumps around and may diverge.", "Büyük adımlar vadinin dibini aşar.", "Large steps overshoot the bottom of the valley."],
    [4, "Bir ______ katmanının parametresi yoktur ve yüksekliği ile genişliği küçültür.", "A ______ layer has no parameters and shrinks the height and width.", "Havuzlama yalnızca en büyüğü ya da ortalamayı alır.", "Pooling only takes the maximum or the mean."],
    [3, "Bir ______ katmanı girdi üzerinde küçük bir filtre kaydırır ve ağırlıklarını bütün konumlarda paylaşır.", "A ______ layer slides a small filter over the input and shares its weights across positions.", "Evrişim, ağırlık paylaşımıyla parametre sayısını küçük tutar.", "Convolution keeps the number of parameters small through weight sharing."],
  ]), pts: 1 },
];

NEXT.forEach((g, i) => { g.sol = SOL_NEXT[i]; });
MOCK_A.forEach((g, i) => { g.sol = SOL_MOCK_A[i]; });
READ.forEach((g, i) => { g.sol = SOL_READ[i]; });
MOCK_B.forEach((g, i) => { g.sol = SOL_MOCK_B[i]; });
// term questions explain the term they ask for
for (const g of [...TERMS_Q, ...MOCK_C]) for (const it of g.items) if (!it.why) it.why = TERM_WHY[g.list[it.a.term - 1][0]];
export const QSETS = { next: NEXT, read: READ, terms: TERMS_Q, order: ORDER, words: WORDS, mockA: MOCK_A, mockB: MOCK_B, mockC: MOCK_C, mockD: MOCK_D, mockE: MOCK_E };

// ------------------------------------------------------------------ answer checking
const lc = (s) => String(s).toLocaleLowerCase(LANG === "en" ? "en" : "tr").replace(/[−–]/g, "-");
const loose = (s) => lc(s).replace(/[\s().,;:'"’`\-_]/g, "");
const tight = (s) => lc(s).replace(/[\s().,;:'"’`_]/g, "");
const frac = (tok) => { const [a, b] = tok.split("/").map(Number); return b === undefined ? a : a / b; };
/** Numbers in a typed answer; with dec, "0,5" is a decimal comma, without it the comma separates values. */
const nums = (s, dec) => {
  let t = String(s).replace(/[−–]/g, "-");
  if (dec) t = t.replace(/(\d),(\d)/g, "$1.$2");
  return (t.match(/-?\d+(?:\.\d+)?(?:\s*\/\s*-?\d+(?:\.\d+)?)?/g) || []).map((x) => frac(x.replace(/\s/g, "")));
};
const close = (got, want) => got.length === want.length && got.every((x, i) => Math.abs(x - want[i]) <= 0.0011);
const fmt = (x) => String(Math.round(x * 1000) / 1000);

function judge(a, v, list) {
  if (!String(v).trim()) return false;
  if (a.term != null) {
    const [en, tr] = list[a.term - 1];
    const m = /^\s*(\d+)\s*\.?\s*$/.exec(v);
    return m ? Number(m[1]) === a.term : [en, tr].filter(Boolean).some((x) => loose(x) === loose(v));
  }
  if (a.t) return a.t.some((x) => tight(x) === tight(v) || (loose(x) !== "" && loose(x) === loose(v)));
  const want = a.n || a.set;
  return [true, false].some((dec) => {
    const got = nums(v, dec);
    return a.set ? close([...got].sort((p, q) => p - q), [...want].sort((p, q) => p - q)) : close(got, want);
  });
}
function shown(a, list) {
  if (a.show) return a.show;
  if (a.term != null) { const [en, tr] = list[a.term - 1]; return `${a.term} (${en}${tr && LANG !== "en" && tr !== en ? `, ${tr}` : ""})`; }
  if (a.t) return a.t[0];
  const w = a.n || a.set;
  return w.length > 1 ? `(${w.map(fmt).join(", ")})` : fmt(w[0]);
}
const fill = (a) => (a.term != null ? String(a.term) : a.t ? a.t[0] : (a.n || a.set).map(fmt).join(", "));

// every qbank widget on a page continues the same numbering and reports to the page's total
let seq = 0;
const REG = [];
const SECTION = { mockA: "A", mockB: "B", mockC: "C", mockD: "D", mockE: "E" };

function timerWidget() {
  const KEY = "mock-final-end", MIN = 160;
  const { el, body } = frame(L("Süre: 160 dakika", "Time: 160 minutes"), L("Sayaç", "Timer"));
  const clock = h("p", { class: "qb-clock" });
  const btn = button("", () => toggle(), "primary");
  let end = 0, tick = 0;
  try { end = Number(localStorage.getItem(KEY)) || 0; } catch { end = 0; }
  const save = () => { try { if (end) localStorage.setItem(KEY, String(end)); else localStorage.removeItem(KEY); } catch { /* private mode: the timer still runs on this page */ } };
  const show = () => {
    const left = end ? Math.max(0, end - Date.now()) : MIN * 60000;
    const m = Math.floor(left / 60000), sec = Math.floor((left % 60000) / 1000);
    clock.textContent = end && !left ? L("Süre doldu. Kalemi bırakın ve cevaplarınızı denetleyin.", "Time is up. Put the pen down and check your answers.") : L(`Kalan süre ${m}:${String(sec).padStart(2, "0")}`, `Time left ${m}:${String(sec).padStart(2, "0")}`);
    btn.textContent = end ? L("Sayacı sıfırla", "Reset the timer") : L("Sınavı başlat", "Start the exam");
    pill.hidden = !end;
    pill.textContent = left ? `${m}:${String(sec).padStart(2, "0")}` : L("Süre doldu", "Time is up");
    pill.classList.toggle("low", m < 10);
    if (end && !left) clearInterval(tick);
  };
  // while the exam runs, the time stays in a corner of the screen
  const pill = h("div", { class: "qb-pill", hidden: true, role: "timer", "aria-label": L("Kalan süre", "Time left") });
  document.body.append(pill);
  const run = () => { clearInterval(tick); tick = setInterval(show, 1000); show(); };
  const toggle = () => { if (end) { end = 0; clearInterval(tick); } else { end = Date.now() + MIN * 60000; run(); } save(); show(); };
  body.append(h("p", {}, L("Sayaç sayfayı kapatsanız da bu tarayıcıda kaldığı yerden devam eder. Yazdığınız cevaplar da saklanır. Gerçek sınavdaki gibi kapalı kitap, hesap makinesiz çalışın ve formül kâğıdına yalnızca sınavda verilen kadar bakın.", "The timer carries on in this browser even if you close the page, and your answers are kept too. Work as in the real exam: closed book, no calculator, and look at the formula sheet only as much as the exam allows.")), clock, h("div", { class: "btn-row" }, btn));
  if (end) run(); else show();
  return el;
}

function totalWidget() {
  const { el, body } = frame(L("Kâğıdın tamamı: puanınız", "The whole paper: your score"), L("100 puan", "100 points"));
  const out = h("div", { class: "qb-total" });
  const run = (reveal) => {
    const by = {};
    for (const r of REG) { const x = r.check(reveal); const k = r.section || "?"; by[k] = by[k] || [0, 0]; by[k][0] += x[0]; by[k][1] += x[1]; }
    const sum = Object.values(by).reduce((a, [p, m]) => [a[0] + p, a[1] + m], [0, 0]);
    out.replaceChildren(
      h("div", { class: "table-wrap" }, h("table", { class: "simple" }, h("thead", {}, h("tr", {}, h("th", {}, L("Bölüm", "Section")), h("th", {}, L("Puan", "Points")))),
        h("tbody", {}, Object.entries(by).map(([k, [p, m]]) => h("tr", {}, h("td", {}, k), h("td", {}, `${p} / ${m}`))), h("tr", {}, h("th", {}, L("Toplam", "Total")), h("th", {}, `${sum[0]} / ${sum[1]}`))))),
      ...(reveal ? [h("p", { class: "small muted" }, L("Cevaplar yazıldı; bu puan sizin değil.", "The answers are filled in; this score is not yours."))] : []));
  };
  body.append(h("p", {}, L("Bütün kutuları doldurduktan sonra kâğıdı tek seferde denetleyin. Her kutunun altında doğru cevap ve kısa açıklama çıkar; A ve B bölümlerinde gerçek sınavda işleminiz kısmi puan da alabilir, burada yalnızca kutu sayılır.", "When every box is filled, check the whole paper at once. The right answer and a short explanation appear under each box. In sections A and B the real exam may also give partial credit for your working; here only the box counts.")),
    h("div", { class: "btn-row" }, button(L("Bütün kâğıdı denetle", "Check the whole paper"), () => run(false), "primary"), button(L("Bütün cevapları göster", "Show all the answers"), () => run(true)), button(L("Kâğıdı boşalt", "Empty the paper"), () => { if (confirm(L("Yazdığınız bütün cevaplar silinsin mi?", "Delete all the answers you typed?"))) { for (const r of REG) r.clear(); out.replaceChildren(); } })), out);
  return el;
}

export function qbank(ds) {
  if (ds.set === "timer") return timerWidget();
  if (ds.set === "total") return totalWidget();
  const groups = QSETS[ds.set] || [];
  const wrap = h("div", { class: "qbank" });
  // typed answers are kept in this browser, so a reload or a closed tab never empties a half-solved paper
  const KEY = `qb:${ds.set}`, saved = store.get(KEY, {}), first = seq;
  const keep = (i, v) => { if (v.trim()) saved[i] = v; else delete saved[i]; store.set(KEY, saved); };
  let n = seq;
  for (const g of groups) {
    const start = n + 1;
    const rows = g.items.map((it) => {
      n++;
      const inp = h("input", { type: "text", class: "qb-in", autocomplete: "off", spellcheck: "false", "aria-label": L(`${n}. sorunun cevabı`, `Answer to question ${n}`) });
      const slot = n - first;
      inp.value = saved[slot] || "";
      inp.addEventListener("input", () => { keep(slot, inp.value); inp.classList.remove("ok", "no"); });
      const mark = h("span", { class: "qb-mark small", "aria-live": "polite" });
      const why = h("p", { class: "qb-why small", hidden: true });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      return { it, inp, slot, mark, why, li: h("li", { value: n }, h("div", { html: it.q }), h("div", { class: "qb-ans" }, h("label", {}, L("Cevap ", "Answer "), inp), mark), why) };
    });
    const score = h("p", { class: "small muted qb-score" });
    // the worked solution under the group: formulas, symbols and a figure; built and typeset the first time it opens
    const sol = h("div", { class: "qb-sol", hidden: true });
    const termName = (k) => { const [en, tr] = g.list[k - 1]; return `${en}${tr && LANG !== "en" && tr !== en ? ` (${tr})` : ""}`; };
    let solBuilt = false;
    const openSol = () => {
      sol.hidden = false;
      if (solBuilt) return;
      solBuilt = true;
      const raw = (g.sol ? solHtml(g.sol) : "") + autoSolHtml(g, start, termName);
      sol.replaceChildren(h("p", { class: "small muted" }, L("Çözüm hazırlanıyor…", "Preparing the solution…")));
      typesetLater(raw).then((html) => { sol.innerHTML = html; }).catch(() => { sol.innerHTML = raw; });
    };
    const check = (reveal = false) => {
      let ok = 0;
      for (const r of rows) {
        if (reveal) r.inp.value = fill(r.it.a); // shown, not saved: a reload brings the reader's own answers back
        const good = judge(r.it.a, r.inp.value, g.list);
        if (good) ok++;
        r.mark.replaceChildren(good ? h("span", { class: "good" }, L("Doğru", "Correct")) : h("span", {}, h("span", { class: "bad" }, r.inp.value.trim() ? L("Yanlış. ", "Wrong. ") : L("Boş. ", "Empty. ")), L("Doğru cevap: ", "Right answer: "), shown(r.it.a, g.list)));
        r.inp.classList.toggle("ok", good); r.inp.classList.toggle("no", !good);
        if (r.it.why) {
          r.why.innerHTML = r.it.why; r.why.hidden = false;
          if (/\\[([]/.test(r.it.why)) typesetLater(r.it.why).then((html) => { r.why.innerHTML = html; }).catch(() => {});
        }
      }
      openSol();
      const pt = g.pts || 1;
      score.textContent = reveal ? L("Cevaplar yazıldı.", "The answers are filled in.") : g.pts ? L(`${rows.length} kutudan ${ok} doğru: ${ok * pt} / ${rows.length * pt} puan.`, `${ok} of ${rows.length} boxes right: ${ok * pt} / ${rows.length * pt} points.`) : L(`${rows.length} sorudan ${ok} doğru.`, `${ok} of ${rows.length} right.`);
      return [ok * pt, rows.length * pt];
    };
    const clear = () => { for (const r of rows) { r.inp.value = ""; keep(r.slot, ""); r.mark.replaceChildren(); r.why.hidden = true; r.inp.classList.remove("ok", "no"); } score.textContent = ""; sol.hidden = true; };
    REG.push({ check, clear, section: SECTION[ds.set] });
    const nums = start === n ? L(`Soru ${start}`, `Question ${start}`) : L(`Sorular ${start}–${n}`, `Questions ${start}–${n}`);
    const badge = g.pts ? `${nums} · ${L(`${(n - start + 1) * g.pts} puan`, `${(n - start + 1) * g.pts} points`)}` : nums;
    const { el, body } = frame(g.title, badge);
    body.append(...[
      g.intro ? h("p", { html: g.intro }) : null,
      g.table ? h("div", { class: "table-wrap", html: g.table }) : null,
      g.code ? h("pre", { class: "code" }, h("code", {}, g.code)) : null,
      g.list ? h("ol", { class: "term-list" + (g.words ? " words" : "") }, g.list.map(([en, tr]) => h("li", {}, en, tr && LANG !== "en" && tr !== en ? h("span", { class: "muted" }, ` (${tr})`) : null))) : null,
      h("ol", { class: "qb-list" }, rows.map((r) => r.li)),
      h("div", { class: "btn-row" }, button(L("Denetle", "Check"), () => check(), "primary"), button(L("Cevapları göster", "Show the answers"), () => check(true)), button(L("Temizle", "Clear"), clear)),
      score, sol].filter(Boolean));
    wrap.append(el);
  }
  seq = n;
  return wrap;
}

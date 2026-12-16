// Generated from the glossary page data: hover definitions for terms (see glossary.js).
export const TERMS = [
{
"term": "Accuracy",
"def": "Bütün tahminlerin yüzde kaçı doğru? En sezgisel ölçüt ama sınıflar dengesizse yanıltır: 1000 işlemin 20'si sahteyse “hepsi normal” diyen model %98 alır. ((TP + TN) / n)",
"id": "t-accuracy-dogruluk",
"termEn": "Accuracy",
"defEn": "What share of all predictions is correct? The most intuitive measure, but it misleads when the classes are imbalanced: if 20 of 1000 transactions are fraud, a model that says “all normal” scores 98%. ((TP + TN) / n)",
"match": "accuracy",
"week": 2,
"en": "accuracy"
},
{
"term": "AdaBoost",
"def": "Zayıf modelleri (genelde tek sorulu karar kütükleri) sırayla eğitir; her turda yanlış bilinen örneklerin ağırlığını artırır ki sonraki model onlara odaklansın. Sonunda modeller α ağırlıklı oy verir. (α = ½ ln((1 − ε)/ε))",
"id": "t-adaboost",
"termEn": "AdaBoost",
"defEn": "Trains weak models (usually one-question decision stumps) one after another; each round raises the weight of the misclassified examples so that the next model focuses on them. At the end the models vote with weights α. (α = ½ ln((1 − ε)/ε))",
"match": "AdaBoost",
"week": 6,
"en": "adaptive boosting"
},
{
"term": "Adillik",
"def": "Modelin farklı gruplara sistematik olarak farklı davranmaması; demografik eşitlik, fırsat eşitliği gibi ölçütlerle ölçülür.",
"id": "t-adillik",
"termEn": "Fairness",
"defEn": "A model not treating different groups systematically differently; measured with criteria such as demographic parity and equal opportunity.",
"match": "adillik",
"week": 12,
"en": "fairness"
},
{
"term": "Ağırlık",
"def": "Modelin öğrendiği sayılardan biri: bir özniteliğin karara ne kadar ve hangi yönde katkı yaptığı. w = (2, −1) ise x₁ artınca skor artar, x₂ artınca azalır. (ŷ = w·x + b)",
"id": "t-agirlik",
"termEn": "Weight",
"defEn": "One of the numbers a model learns: how much, and in which direction, a feature contributes to the decision. If w = (2, −1), the score rises as x₁ grows and falls as x₂ grows. (ŷ = w·x + b)",
"match": "ağırlık(?!lı|land)",
"week": 4,
"en": "weight",
"skip": [
"w6-ensembles"
]
},
{
"term": "Aktarımlı öğrenme",
"def": "Büyük bir veri setinde önceden eğitilmiş bir modeli alıp kendi küçük verinizde yalnız son katmanlarını eğitmek (ya da hafifçe ince ayar yapmak). Erken katmanlar kenar, doku gibi genel desenleri zaten öğrenmiştir.",
"id": "t-aktarimli-ogrenme",
"termEn": "Transfer learning",
"defEn": "Taking a model pretrained on a large data set and training only its last layers on your own small data (or fine-tuning it lightly). The early layers have already learned general patterns such as edges and textures.",
"match": "aktarımlı öğrenme",
"week": 9,
"en": "transfer learning"
},
{
"term": "Ampirik risk",
"def": "Eğitim verisindeki ortalama kayıp, yani eğitim hatası. Gerçek risk (bütün olası örneklerdeki ortalama kayıp) bilinmediği için bunu küçültürüz. (R̂(h) = (1/n)Σ L)",
"id": "t-ampirik-risk",
"termEn": "Empirical risk",
"defEn": "The average loss on the training data, that is the training error. The true risk (the average loss over all possible examples) is unknown, so we minimise this instead. (R̂(h) = (1/n)Σ L)",
"match": "ampirik risk",
"week": 3,
"en": "empirical risk"
},
{
"term": "Anomali tespiti",
"def": "Verinin büyük çoğunluğundan belirgin biçimde farklı örnekleri bulmak (sahtekârlık, arıza); genellikle gözetimsiz yapılır.",
"id": "t-anomali-tespiti",
"termEn": "Anomaly detection",
"defEn": "Finding examples that differ clearly from the vast majority of the data (fraud, faults); usually done without supervision.",
"match": "anomali",
"week": 11,
"en": "anomaly detection"
},
{
"term": "Artık bağlantı",
"def": "Bir bloğun çıktısına girdisini doğrudan eklemek (ResNet). Gradyan kısayoldan bozulmadan geri akar. (y = F(x) + x)",
"id": "t-artik-baglanti",
"termEn": "Residual (skip) connection",
"defEn": "Adding the input of a block directly to its output (ResNet). The gradient flows back through the shortcut undisturbed. (y = F(x) + x)",
"match": "artık bağlantı",
"week": 9,
"en": "residual (skip) connection"
},
{
"term": "Aşırı uyum",
"def": "Modelin eğitim verisini, gürültüsüyle birlikte ezberlemesi: eğitim hatası çok düşük, yeni verideki hata yüksek. Sınavı ezberleyip konuyu anlamamış öğrenci gibi. (eğitim ≪ doğrulama hatası)",
"id": "t-asiri-uyum",
"termEn": "Overfitting",
"defEn": "The model memorising the training data together with its noise: very low training error, high error on new data. Like a student who memorised the exam without understanding the subject. (training ≪ validation error)",
"match": "aşırı uyum",
"week": 3,
"en": "overfitting"
},
{
"term": "AUC",
"def": "ROC eğrisinin altındaki alan. Rastgele seçilen bir pozitife, rastgele seçilen bir negatiften daha yüksek skor verme olasılığı. 0.5 rastgele, 1 kusursuz; eşik seçmekten bağımsızdır. (doğru sıralı (pozitif, negatif) çift / (P·N))",
"id": "t-auc",
"termEn": "AUC",
"defEn": "The area under the ROC curve. The probability of giving a randomly chosen positive a higher score than a randomly chosen negative. 0.5 is random, 1 is perfect; it does not depend on choosing a threshold. (correctly ordered (positive, negative) pairs / (P·N))",
"match": "AUC",
"week": 2,
"en": "area under the ROC curve"
},
{
"term": "Bagging",
"def": "Veriden yerine koyarak çekilmiş birçok örneklem (bootstrap) oluşturup her birinde ayrı model eğitmek ve oylarını birleştirmek. Tek tek kararsız modellerin (derin ağaçların) varyansını azaltır.",
"id": "t-bagging-torbalama",
"termEn": "Bagging",
"defEn": "Drawing many samples with replacement (bootstrap) from the data, training a separate model on each and combining their votes. Reduces the variance of individually unstable models (deep trees).",
"match": "bagging|torbalama",
"week": 6,
"en": "bootstrap aggregating"
},
{
"term": "Batch, mini-batch, SGD",
"def": "Gradyanı her adımda kaç örnekle hesapladığımız: hepsiyle (batch), tek örnekle (SGD) ya da 32–512 örnekle (mini-batch, derin öğrenmede standart).",
"id": "t-batch-mini-batch-sgd",
"termEn": "Batch, mini-batch, SGD",
"defEn": "How many examples the gradient is computed with at each step: all of them (batch), a single example (SGD) or 32–512 examples (mini-batch, the standard in deep learning).",
"match": "mini-batch|SGD",
"week": 4,
"en": "batch / stochastic gradient descent"
},
{
"term": "BERT ve GPT",
"def": "Transformer'ın iki ailesi. BERT yalnız kodlayıcıdır, iki yöne bakar ve maskelenmiş kelimeyi tahmin eder; GPT yalnız kod çözücüdür, yalnız geçmişi görür ve sonraki kelimeyi tahmin eder.",
"id": "t-bert-ve-gpt",
"termEn": "BERT and GPT",
"defEn": "Two families of the Transformer. BERT is encoder-only, looks in both directions and predicts a masked word; GPT is decoder-only, sees only the past and predicts the next word.",
"match": "BERT|GPT",
"week": 10,
"en": "BERT / GPT"
},
{
"term": "Bias",
"def": "Doğrusal modeldeki sabit sayı: karar sınırını orijinden kaydırır. “Yanlılık-varyans”taki yanlılıkla aynı kelime ama farklı kavram. (ŷ = w·x + b)",
"id": "t-bias-yanlilik-terimi-b",
"termEn": "Bias term (b)",
"defEn": "The constant number in a linear model: it shifts the decision boundary away from the origin. The same word as the bias in “bias-variance” but a different concept. (ŷ = w·x + b)",
"match": "(?<!inductive )bias",
"week": 4,
"en": "bias / intercept"
},
{
"term": "Bilgi kazancı",
"def": "Bir özniteliğe göre bölünce belirsizliğin (entropinin) ne kadar azaldığı. ID3 her düğümde kazancı en büyük özniteliği seçer. (IG = H(D) − Σ (|D_v|/|D|)·H(D_v))",
"id": "t-bilgi-kazanci",
"termEn": "Information gain",
"defEn": "How much the uncertainty (entropy) decreases when splitting on a feature. ID3 chooses the feature with the largest gain at every node. (IG = H(D) − Σ (|D_v|/|D|)·H(D_v))",
"match": "bilgi kazanc|bilgi kazanım",
"week": 5,
"en": "information gain"
},
{
"term": "Boosting",
"def": "Modelleri sırayla eğitip her yenisini öncekilerin hatalarına odaklayan topluluk yöntemi (AdaBoost, gradyan artırma). Yanlılığı azaltır.",
"id": "t-boosting-artirma",
"termEn": "Boosting",
"defEn": "An ensemble method that trains models one after another and focuses each new one on the errors of the previous ones (AdaBoost, gradient boosting). Reduces bias.",
"match": "boosting",
"week": 6,
"en": "boosting"
},
{
"term": "Bootstrap örneklemi",
"def": "n örnekten yerine koyarak n örnek çekmek. Bazı örnekler birkaç kez, ortalama %37'si hiç seçilmez (torba dışı). ((1 − 1/n)ⁿ → 0.368)",
"id": "t-bootstrap-orneklemi",
"termEn": "Bootstrap sample",
"defEn": "Drawing n examples with replacement from n examples. Some examples are picked several times, and on average 37% are never picked (out of bag). ((1 − 1/n)ⁿ → 0.368)",
"match": "bootstrap",
"week": 6,
"en": "bootstrap sample"
},
{
"term": "Boyut laneti",
"def": "Öznitelik sayısı arttıkça uzay o kadar hızlı büyür ki veri seyrekleşir ve bütün uzaklıklar birbirine benzer; “en yakın komşu” anlamını yitirir.",
"id": "t-boyut-laneti",
"termEn": "Curse of dimensionality",
"defEn": "As the number of features grows, the space grows so fast that the data becomes sparse and all distances look alike; “nearest neighbour” loses its meaning.",
"match": "boyut laneti",
"week": 3,
"en": "curse of dimensionality"
},
{
"term": "BPTT",
"def": "RNN'yi zamanda açıp derin bir ağ gibi geri yayılım yapmak. Bütün adımlar aynı ağırlıkları paylaştığı için adımların gradyanları toplanır.",
"id": "t-bptt-zamanda-geri-yayilim",
"termEn": "BPTT (backpropagation through time)",
"defEn": "Unrolling an RNN in time and backpropagating as in a deep network. All steps share the same weights, so the gradients of the steps are added up.",
"match": "BPTT|zamanda geri yayılım",
"week": 10,
"en": "backpropagation through time"
},
{
"term": "Budama",
"def": "Karar ağacını küçültmek: ya büyümeden durdurmak (ön budama) ya da tam büyütüp yararsız dalları kesmek (sonradan budama). Aşırı uyuma karşı. (R_α(T) = R(T) + α·|T|)",
"id": "t-budama",
"termEn": "Pruning",
"defEn": "Making a decision tree smaller: either stopping it before it grows (pre-pruning) or growing it fully and cutting useless branches (post-pruning). Against overfitting. (R_α(T) = R(T) + α·|T|)",
"match": "budama",
"week": 5,
"en": "pruning"
},
{
"term": "Çapraz doğrulama",
"def": "Veriyi k parçaya bölüp her seferinde birini doğrulama, kalanını eğitim yaparak k kez değerlendirmek; sonucun ortalaması ± std. Küçük veride tek bölmeden daha güvenilir. (k-katlı CV)",
"id": "t-capraz-dogrulama",
"termEn": "Cross-validation",
"defEn": "Splitting the data into k parts and evaluating k times, each time using one part for validation and the rest for training; the result is the mean ± std. More reliable than a single split on small data. (k-fold CV)",
"match": "çapraz doğrulama",
"week": 2,
"en": "cross-validation"
},
{
"term": "Çekirdek",
"def": "İki noktanın “benzerliğini” ölçen fonksiyon; SVM'de veriyi açıkça yüksek boyuta taşımadan oradaki iç çarpımı hesaplamayı sağlar (çekirdek hilesi). (RBF: exp(−γ‖x − z‖²))",
"id": "t-cekirdek-kernel",
"termEn": "Kernel",
"defEn": "A function that measures the “similarity” of two points; in SVMs it computes the dot product in a high-dimensional space without moving the data there explicitly (the kernel trick). (RBF: exp(−γ‖x − z‖²))",
"match": "çekirdek|kernel",
"week": 7,
"en": "kernel"
},
{
"term": "Çoğunluk sınıfı",
"def": "Hiçbir şey öğrenmeden her örneğe en sık sınıfı söylemek. Her model en azından bunu geçmeli.",
"id": "t-cogunluk-sinifi-taban-cizgisi",
"termEn": "Majority baseline",
"defEn": "Saying the most frequent class for every example without learning anything. Every model should at least beat this.",
"match": "taban çizgisi|çoğunluk sınıfı",
"week": 3,
"en": "majority baseline"
},
{
"term": "Dal",
"def": "Karar ağacında bir sorunun bir cevabına karşılık gelen kol (örneğin “Rüzgâr = Hafif” dalı).",
"id": "t-dal",
"termEn": "Branch",
"defEn": "The arm of a decision tree that corresponds to one answer of a question (for example the “Wind = Light” branch).",
"match": "dal(?!ga)",
"week": 5,
"en": "branch"
},
{
"term": "DBSCAN",
"def": "Kümeleri yoğun bölgeler olarak bulan algoritma (ε yarıçapı, minPts); her biçimdeki kümeyi bulur, gürültüyü ayrıca işaretler.",
"id": "t-dbscan",
"termEn": "DBSCAN",
"defEn": "An algorithm that finds clusters as dense regions (radius ε, minPts); it finds clusters of any shape and marks noise separately.",
"match": "DBSCAN",
"week": 11,
"en": "density-based clustering"
},
{
"term": "Değer fonksiyonu",
"def": "Bir durumun (V) ya da durum-eylem çiftinin (Q) gelecekte getireceği beklenen indirimli toplam ödül. (V(s), Q(s, a))",
"id": "t-deger-fonksiyonu",
"termEn": "Value function",
"defEn": "The expected discounted total reward that a state (V) or a state-action pair (Q) will bring in the future. (V(s), Q(s, a))",
"match": "değer fonksiyonu|değer yinelemesi",
"week": 12,
"en": "value function"
},
{
"term": "Dendrogram",
"def": "Hiyerarşik kümelemede birleşmelerin sırasını ve uzaklığını gösteren ağaç; yatay bir kesim küme sayısını belirler.",
"id": "t-dendrogram",
"termEn": "Dendrogram",
"defEn": "The tree that shows the order and distance of the merges in hierarchical clustering; a horizontal cut sets the number of clusters.",
"match": "dendrogram",
"week": 11,
"en": "dendrogram"
},
{
"term": "Destek vektörü",
"def": "SVM'de karar sınırına en yakın, “sokağın” kenarına değen noktalar. Çözüm yalnız onlara bağlıdır; diğer noktaları silmek sınırı değiştirmez. (y·(w·x + b) = 1)",
"id": "t-destek-vektoru",
"termEn": "Support vector",
"defEn": "In an SVM, the points closest to the decision boundary that touch the edge of the “street”. The solution depends only on them; deleting the other points does not change the boundary. (y·(w·x + b) = 1)",
"match": "destek vektör",
"week": 7,
"en": "support vector"
},
{
"term": "Dikkat mekanizması",
"def": "Her kelimenin bütün kelimelere bakıp hangisinin ne kadar önemli olduğuna karar vermesi: sorgu ile anahtarların benzerlikleri softmax ile ağırlığa çevrilir, değerler bu ağırlıklarla toplanır. (softmax(Q·Kᵀ/√dₖ)·V)",
"id": "t-dikkat-mekanizmasi",
"termEn": "Attention mechanism",
"defEn": "Each word looking at all the words and deciding how important each one is: the similarities of the query with the keys are turned into weights by softmax, and the values are summed with these weights. (softmax(Q·Kᵀ/√dₖ)·V)",
"match": "dikkat mekanizması|öz-dikkat|çok başlı dikkat|maskeli dikkat|çapraz dikkat",
"week": 10,
"en": "attention mechanism"
},
{
"term": "Dirsek yöntemi",
"def": "k-ortalamalarda farklı k değerleri için küme içi kare toplamını çizip eğrinin büküldüğü (düzleştiği) k'yı seçmek.",
"id": "t-dirsek-yontemi",
"termEn": "Elbow method",
"defEn": "In k-means, plotting the within-cluster sum of squares for different values of k and choosing the k where the curve bends (flattens).",
"match": "dirsek yöntemi",
"week": 11,
"en": "elbow method"
},
{
"term": "Doğrulama kümesi",
"def": "Hiperparametre seçmek ve modelleri karşılaştırmak için ayrılan veri. Test kümesi en sona saklanır.",
"id": "t-dogrulama-kumesi",
"termEn": "Validation set",
"defEn": "Data set aside for choosing hyperparameters and comparing models. The test set is kept for the very end.",
"match": "doğrulama kümesi|doğrulama(?! eğrisi)",
"week": 2,
"en": "validation set"
},
{
"term": "Dolgu",
"def": "Evrişimden önce görüntünün ya da sinyalin kenarlarına sıfır (ya da kenar değeri) eklemek; “same” dolgu çıktıyı girdiyle aynı boyda tutar. (p = (k − 1)/2 (adım 1 iken same))",
"id": "t-dolgu",
"termEn": "Padding",
"defEn": "Adding zeros (or the edge value) around the edges of an image or signal before convolution; “same” padding keeps the output the same size as the input. (p = (k − 1)/2 (same, with stride 1))",
"match": "dolgu",
"week": 9,
"en": "padding"
},
{
"term": "DQN",
"def": "Q tablosu yerine durumdan Q değerlerini tahmin eden sinir ağı; deneyim tekrarı ve hedef ağla eğitilir.",
"id": "t-dqn-derin-q-agi",
"termEn": "DQN (deep Q-network)",
"defEn": "A neural network that predicts the Q values from the state instead of a Q table; trained with experience replay and a target network.",
"match": "DQN",
"week": 12,
"en": "deep Q-network"
},
{
"term": "Dropout",
"def": "Eğitimde her adımda nöronların bir kısmını rastgele kapatmak; ağ tek bir nörona güvenmeyi öğrenmez. Düzenlileştiricidir.",
"id": "t-dropout-seyreltme",
"termEn": "Dropout",
"defEn": "Switching off a random part of the neurons at every training step; the network does not learn to rely on a single neuron. It is a regulariser.",
"match": "dropout|seyreltme",
"week": 9,
"en": "dropout"
},
{
"term": "Düğüm",
"def": "Karar ağacında bir soru sorulan nokta; ağacın en üstteki düğümü köktür.",
"id": "t-dugum",
"termEn": "Node",
"defEn": "A point in a decision tree where a question is asked; the topmost node of the tree is the root.",
"match": "düğüm",
"week": 5,
"en": "node"
},
{
"term": "Düzenlileştirme",
"def": "Kayba “karmaşıklık cezası” ekleyerek modeli basit kalmaya zorlamak (ridge, lasso, budama, dropout). Aşırı uyumu azaltır, biraz yanlılık ekler. (min kayıp + λ·ceza)",
"id": "t-duzenlilestirme",
"termEn": "Regularisation",
"defEn": "Forcing a model to stay simple by adding a “complexity penalty” to the loss (ridge, lasso, pruning, dropout). Reduces overfitting and adds a little bias. (min loss + λ·penalty)",
"match": "düzenlileştirme",
"week": 3,
"en": "regularization"
},
{
"term": "Eğitim",
"def": "Modelin parametrelerini eğitim verisine bakarak ayarlama süreci; genelde kaybı küçültmek demektir.",
"id": "t-egitim",
"termEn": "Training",
"defEn": "The process of setting the parameters of a model by looking at the training data; usually it means minimising the loss.",
"match": "eğitim",
"week": 1,
"en": "training"
},
{
"term": "En küçük kareler",
"def": "Tahminlerle gerçek değerler arasındaki farkların karelerinin toplamını en küçük yapan doğruyu bulmak. (w₁ = Σ(x − x̄)(y − ȳ)/Σ(x − x̄)², w₀ = ȳ − w₁x̄)",
"id": "t-en-kucuk-kareler",
"termEn": "Least squares",
"defEn": "Finding the line that minimises the sum of the squared differences between the predictions and the true values. (w₁ = Σ(x − x̄)(y − ȳ)/Σ(x − x̄)², w₀ = ȳ − w₁x̄)",
"match": "en küçük kareler",
"week": 4,
"en": "least squares"
},
{
"term": "Entropi",
"def": "Bir kümenin ne kadar “karışık” olduğu. Hepsi aynı sınıfsa 0, iki sınıf yarı yarıyaysa 1 bit. “Bu örneğin sınıfını öğrenmek için ortalama kaç evet/hayır sorusu gerekir?” (H = −Σ pᵢ log₂ pᵢ)",
"id": "t-entropi",
"termEn": "Entropy",
"defEn": "How “mixed” a set is. 0 if all examples are of the same class, 1 bit if two classes are half and half. “On average, how many yes/no questions are needed to learn the class of this example?” (H = −Σ pᵢ log₂ pᵢ)",
"match": "entropi",
"week": 5,
"en": "entropy"
},
{
"term": "Epoch",
"def": "Eğitim verisinin tamamının üzerinden bir kez geçmek.",
"id": "t-epoch",
"termEn": "Epoch",
"defEn": "One pass over the whole training data.",
"match": "epoch",
"week": 4,
"en": "epoch"
},
{
"term": "Erken durdurma",
"def": "Doğrulama hatası birkaç epoch boyunca iyileşmezse eğitimi durdurmak; aşırı uyum başlamadan en iyi noktada kalmak.",
"id": "t-erken-durdurma",
"termEn": "Early stopping",
"defEn": "Stopping training if the validation error does not improve for a few epochs; staying at the best point before overfitting starts.",
"match": "erken durdurma",
"week": 8,
"en": "early stopping"
},
{
"term": "Eşik",
"def": "Skoru sınıfa çeviren sınır: p ≥ 0.5 ise pozitif. Eşiği değiştirmek precision/recall dengesini değiştirir. Ağaçlarda “x ≤ 4” bölmesindeki 4 de bir eşiktir.",
"id": "t-esik",
"termEn": "Threshold",
"defEn": "The boundary that turns a score into a class: positive if p ≥ 0.5. Changing the threshold changes the balance of precision and recall. The 4 in a tree split “x ≤ 4” is also a threshold.",
"match": "eşik",
"week": 2,
"en": "threshold"
},
{
"term": "Etiket",
"def": "Bir örneğin doğru cevabı: e-postanın spam olup olmadığı, evin fiyatı. Gözetimli öğrenmede model etiketlerden öğrenir. (y)",
"id": "t-etiket",
"termEn": "Label",
"defEn": "The correct answer of an example: whether an email is spam, the price of a house. In supervised learning the model learns from the labels. (y)",
"match": "etiket(?!leyerek)",
"week": 1,
"en": "label / target"
},
{
"term": "Etkinleştirme işlevi",
"def": "Nöronun toplamını (z) çıktıya çeviren doğrusal olmayan fonksiyon: sigmoid, tanh, ReLU, step, sign. (h = g(z))",
"id": "t-etkinlestirme-islevi",
"termEn": "Activation function",
"defEn": "The non-linear function that turns the sum of a neuron (z) into its output: sigmoid, tanh, ReLU, step, sign. (h = g(z))",
"match": "etkinleştirme",
"week": 8,
"en": "activation function"
},
{
"term": "Evrişim",
"def": "Küçük bir filtreyi görüntü (ya da sinyal) üzerinde kaydırıp her konumda çarpımların toplamını almak. Aynı filtre her yerde kullanıldığı için parametre azdır. (çıktı = ⌊(n + 2p − k)/s⌋ + 1)",
"id": "t-evrisim",
"termEn": "Convolution",
"defEn": "Sliding a small filter over an image (or signal) and taking the sum of the products at every position. The same filter is used everywhere, so there are few parameters. (output = ⌊(n + 2p − k)/s⌋ + 1)",
"match": "evrişim",
"week": 9,
"en": "convolution"
},
{
"term": "F1",
"def": "Precision ve recall'un harmonik ortalaması: ikisi de yüksekse yüksek. Dengesiz veride accuracy'den çok daha bilgilendirici. (2·Precision·Recall / (Precision + Recall) = 2TP / (2TP + FP + FN))",
"id": "t-f1",
"termEn": "F1 score",
"defEn": "The harmonic mean of precision and recall: high only if both are high. Much more informative than accuracy on imbalanced data. (2·Precision·Recall / (Precision + Recall) = 2TP / (2TP + FP + FN))",
"match": "F1",
"week": 2,
"en": "F1 score"
},
{
"term": "Find-S",
"def": "En özel hipotezden başlayıp her pozitif örnekte uymayan kısıtı genelleyen (“?” yapan) kavram öğrenme algoritması.",
"id": "t-find-s",
"termEn": "Find-S",
"defEn": "A concept learning algorithm that starts from the most specific hypothesis and, at every positive example, generalises the constraints that do not fit (turns them into “?”).",
"match": "Find-S",
"week": 1,
"en": "Find-S"
},
{
"term": "Genelleme",
"def": "Modelin görmediği yeni veride de iyi çalışması. Makine öğrenmesinin asıl amacı.",
"id": "t-genelleme",
"termEn": "Generalisation",
"defEn": "A model working well on new data it has not seen. The real goal of machine learning.",
"match": "genelleme",
"week": 1,
"en": "generalization"
},
{
"term": "Geri yayılım",
"def": "Sinir ağında kaybın her ağırlığa göre türevini, çıktıdan girdiye doğru zincir kuralıyla verimli hesaplamak. (δ = δ_sonraki·v·g′(z))",
"id": "t-geri-yayilim",
"termEn": "Backpropagation",
"defEn": "Computing the derivative of the loss with respect to every weight of a neural network efficiently, with the chain rule, from the output back to the input. (δ = δ_next·v·g′(z))",
"match": "geri yayılım",
"week": 8,
"en": "backpropagation"
},
{
"term": "Gevşek değişken",
"def": "Yumuşak marjlı SVM'de bir noktanın marj kuralını ne kadar çiğnediği: 0 = sorun yok, 0–1 arası sokağın içinde, 1'den büyük yanlış tarafta. (ξ = max(0, 1 − y·f(x)))",
"id": "t-gevsek-degisken",
"termEn": "Slack variable (ξ)",
"defEn": "In a soft-margin SVM, how much a point violates the margin rule: 0 = no problem, between 0 and 1 inside the street, above 1 on the wrong side. (ξ = max(0, 1 − y·f(x)))",
"match": "gevşek değişken",
"week": 7,
"en": "slack variable (ξ)"
},
{
"term": "Gini safsızlığı",
"def": "Entropiye benzer karışıklık ölçüsü (CART kullanır): rastgele iki örnek çekince farklı sınıftan olma olasılığı. (1 − Σ pᵢ²)",
"id": "t-gini-safsizligi",
"termEn": "Gini impurity",
"defEn": "A measure of mixedness similar to entropy (used by CART): the probability that two randomly drawn examples are of different classes. (1 − Σ pᵢ²)",
"match": "gini",
"week": 5,
"en": "Gini impurity"
},
{
"term": "Gizli durum",
"def": "RNN'nin o ana kadar okuduklarının özetini taşıyan vektör. Her adımda yeni girdiyle güncellenir.",
"id": "t-gizli-durum",
"termEn": "Hidden state",
"defEn": "The vector that carries a summary of what an RNN has read so far. It is updated with the new input at every step.",
"match": "gizli durum",
"week": 10,
"en": "hidden state"
},
{
"term": "Gizli katman",
"def": "Girdi ile çıktı arasındaki nöron katmanı; her nöronu bir doğru ya da bir öznitelik gibi çalışır. (h = g(Wx + b))",
"id": "t-gizli-katman",
"termEn": "Hidden layer",
"defEn": "A layer of neurons between the input and the output; each of its neurons works like a line or a feature. (h = g(Wx + b))",
"match": "gizli katman",
"week": 8,
"en": "hidden layer"
},
{
"term": "GMM ve EM",
"def": "Veriyi Gauss dağılımlarının karışımıyla modelleyen yumuşak kümeleme; parametreler E (sorumluluklar) ve M (güncelleme) adımlarıyla bulunur.",
"id": "t-gmm-ve-em",
"termEn": "GMM and EM",
"defEn": "A soft clustering that models the data as a mixture of Gaussian distributions; the parameters are found with the E (responsibilities) and M (update) steps.",
"match": "GMM|Gauss karışım|EM algoritma",
"week": 11,
"en": "Gaussian mixture model / expectation–maximization"
},
{
"term": "Gömme vektörü",
"def": "Bir kelimeyi (ya da görüntüyü, cümleyi) kısa ve yoğun bir sayı vektörüyle temsil etmek; anlamca benzer olanlar uzayda birbirine yakın düşer.",
"id": "t-gomme-vektoru",
"termEn": "Embedding",
"defEn": "Representing a word (or an image, a sentence) with a short, dense vector of numbers; things similar in meaning fall close to each other in the space.",
"match": "gömme(?!li)",
"week": 10,
"en": "embedding"
},
{
"term": "Gözetimli öğrenme",
"def": "Her örneğin doğru cevabının (etiketinin) verildiği öğrenme; model girdiden etikete giden kuralı öğrenir.",
"id": "t-gozetimli-ogrenme",
"termEn": "Supervised learning",
"defEn": "Learning where the correct answer (label) of every example is given; the model learns the rule that goes from the input to the label.",
"match": "gözetimli",
"week": 1,
"en": "supervised learning"
},
{
"term": "Gözetimsiz öğrenme",
"def": "Etiket olmadan verinin içindeki yapıyı bulmak: kümeleme, boyut indirgeme, yoğunluk kestirimi, anomali tespiti.",
"id": "t-gozetimsiz-ogrenme",
"termEn": "Unsupervised learning",
"defEn": "Finding the structure in data without labels: clustering, dimensionality reduction, density estimation, anomaly detection.",
"match": "gözetimsiz",
"week": 11,
"en": "unsupervised learning"
},
{
"term": "Gradyan",
"def": "Kaybın her parametreye göre türevlerinden oluşan vektör; kaybın en hızlı arttığı yön. Ters yöne gidilir. (∇L)",
"id": "t-gradyan",
"termEn": "Gradient",
"defEn": "The vector of the derivatives of the loss with respect to each parameter; the direction in which the loss increases fastest. One moves in the opposite direction. (∇L)",
"match": "gradyan(?! inişi| artırma)",
"week": 0,
"en": "gradient"
},
{
"term": "Gradyan artırma",
"def": "Her turda, o ana kadarki modelin kalıntılarına (hatalarına) küçük bir ağaç uydurup η ile çarparak eklemek. (F ← F + η·f)",
"id": "t-gradyan-artirma",
"termEn": "Gradient boosting",
"defEn": "In every round, fitting a small tree to the residuals (errors) of the model so far and adding it multiplied by η. (F ← F + η·f)",
"match": "gradyan artırma",
"week": 6,
"en": "gradient boosting"
},
{
"term": "Gradyan inişi",
"def": "Kaybı küçültmek için parametreleri gradyanın tersi yönünde küçük adımlarla güncellemek. (w ← w − η∇L)",
"id": "t-gradyan-inisi",
"termEn": "Gradient descent",
"defEn": "Updating the parameters with small steps in the direction opposite to the gradient in order to reduce the loss. (w ← w − η∇L)",
"match": "gradyan inişi",
"week": 4,
"en": "gradient descent"
},
{
"term": "Gradyan kırpma",
"def": "Gradyanın uzunluğu bir eşiği aşınca onu, yönünü koruyarak eşik uzunluğuna küçültmek. Patlayan gradyanı önler, kaybolanı çözmez. (‖g‖ > c ise g ← c·g/‖g‖)",
"id": "t-gradyan-kirpma",
"termEn": "Gradient clipping",
"defEn": "When the length of the gradient exceeds a threshold, shrinking it to the threshold length while keeping its direction. Prevents exploding gradients; does not solve vanishing ones. (if ‖g‖ > c, g ← c·g/‖g‖)",
"match": "gradyan kırpma",
"week": 10,
"en": "gradient clipping"
},
{
"term": "GRU",
"def": "LSTM'nin sade hâli: ayrı bellek yok, iki kapı (sıfırlama ve güncelleme). Yaklaşık %25 daha az parametre. (hₜ = (1 − zₜ)⊙hₜ₋₁ + zₜ⊙h′ₜ)",
"id": "t-gru",
"termEn": "GRU",
"defEn": "A simpler form of the LSTM: no separate memory, two gates (reset and update). About 25% fewer parameters. (hₜ = (1 − zₜ)⊙hₜ₋₁ + zₜ⊙h′ₜ)",
"match": "GRU(?![a-zçğıöşüA-ZÇĞİÖŞÜ])",
"week": 10,
"en": "gated recurrent unit"
},
{
"term": "Havuzlama",
"def": "Görüntüyü küçük bloklara bölüp her bloktan tek değer (en büyük ya da ortalama) bırakmak. Boyutu küçültür, parametresi yoktur.",
"id": "t-havuzlama",
"termEn": "Pooling",
"defEn": "Splitting an image into small blocks and keeping a single value (the largest or the mean) from each block. Shrinks the size and has no parameters.",
"match": "havuzlama",
"week": 9,
"en": "pooling"
},
{
"term": "Hiperparametre",
"def": "Eğitimle öğrenilmeyen, bizim seçtiğimiz ayar: kNN'de k, ağaçta derinlik, SVM'de C ve γ, öğrenme oranı. Doğrulama kümesi ya da CV ile seçilir.",
"id": "t-hiperparametre",
"termEn": "Hyperparameter",
"defEn": "A setting that is not learned in training but chosen by us: k in kNN, depth in a tree, C and γ in an SVM, the learning rate. Chosen with a validation set or CV.",
"match": "hiperparametre",
"week": 0,
"en": "hyperparameter"
},
{
"term": "Hipotez uzayı",
"def": "Modelin ifade edebildiği bütün fonksiyonlar. Doğrusal modelin hipotez uzayı bütün doğrulardır; öğrenme bu uzayda iyi bir hipotez aramaktır.",
"id": "t-hipotez-uzayi",
"termEn": "Hypothesis space",
"defEn": "All the functions a model can express. The hypothesis space of a linear model is all lines; learning is searching this space for a good hypothesis.",
"match": "hipotez uzayı",
"week": 1,
"en": "hypothesis space"
},
{
"term": "i.i.d.",
"def": "Eğitim ve test örneklerinin aynı dağılımdan ve birbirinden bağımsız geldiği varsayımı. Bozulursa (zaman serisi, aynı hastanın görüntüleri) skorlar iyimser çıkar.",
"id": "t-i-i-d",
"termEn": "i.i.d.",
"defEn": "The assumption that the training and test examples come from the same distribution and independently of each other. If it breaks (time series, images of the same patient), the scores come out optimistic.",
"match": "i\\.i\\.d\\.",
"week": 3,
"en": "independent and identically distributed"
},
{
"term": "ID3",
"def": "Karar ağacı kurma algoritması: her düğümde bilgi kazancı en yüksek özniteliğe göre böl, dallarda tekrarla.",
"id": "t-id3",
"termEn": "ID3",
"defEn": "A decision tree building algorithm: at every node split on the feature with the highest information gain, and repeat in the branches.",
"match": "ID3",
"week": 5,
"en": "Iterative Dichotomiser 3"
},
{
"term": "İç çarpım",
"def": "İki vektörün karşılıklı elemanlarını çarpıp toplamak: w·x = w₁x₁ + w₂x₂ + … Doğrusal modellerin skoru budur. (w·x)",
"id": "t-i-c-carpim",
"termEn": "Dot product",
"defEn": "Multiplying the matching elements of two vectors and adding them: w·x = w₁x₁ + w₂x₂ + … This is the score of linear models. (w·x)",
"match": "iç çarpım",
"week": 0,
"en": "dot product"
},
{
"term": "İleri yayılım",
"def": "Girdiden başlayıp katman katman çıktıyı ve kaybı hesaplamak.",
"id": "t-i-leri-yayilim",
"termEn": "Forward pass",
"defEn": "Computing the output and the loss layer by layer, starting from the input.",
"match": "ileri yayılım",
"week": 8,
"en": "forward pass"
},
{
"term": "İnce ayar",
"def": "Önceden eğitilmiş bir modeli kendi küçük etiketli verinizde düşük öğrenme oranıyla biraz daha eğitmek.",
"id": "t-i-nce-ayar",
"termEn": "Fine-tuning",
"defEn": "Training a pretrained model a little more on your own small labelled data with a low learning rate.",
"match": "ince ayar",
"week": 9,
"en": "fine-tuning"
},
{
"term": "İndirim çarpanı",
"def": "Gelecekteki ödülleri küçülten 0 ile 1 arası sayı; uzak ödüller γ'nın kuvvetleriyle çarpılır. (G = r₁ + γr₂ + γ²r₃ + …)",
"id": "t-i-ndirim-carpani",
"termEn": "Discount factor (γ)",
"defEn": "A number between 0 and 1 that shrinks future rewards; distant rewards are multiplied by powers of γ. (G = r₁ + γr₂ + γ²r₃ + …)",
"match": "indirim çarpanı|indirimli",
"week": 12,
"en": "discount factor (γ)"
},
{
"term": "k-ortalamalar",
"def": "Her noktayı en yakın merkeze atayıp merkezleri kümelerin ortalaması yaparak, atamalar değişmeyene kadar tekrarlayan kümeleme algoritması. (SSE = Σⱼ Σ ‖x − mⱼ‖²)",
"id": "t-k-ortalamalar-k-means",
"termEn": "k-means",
"defEn": "A clustering algorithm that assigns every point to the nearest centre and makes the centres the means of the clusters, repeating until the assignments stop changing. (SSE = Σⱼ Σ ‖x − mⱼ‖²)",
"match": "k-ortalamalar|k-means",
"week": 11,
"en": "k-means"
},
{
"term": "Kalıntı",
"def": "Gerçek değer ile tahmin arasındaki fark: y − ŷ.",
"id": "t-kalinti-artik",
"termEn": "Residual",
"defEn": "The difference between the true value and the prediction: y − ŷ.",
"match": "kalıntı",
"week": 4,
"en": "residual"
},
{
"term": "Karar kütüğü",
"def": "Tek bölmeli (derinliği 1) karar ağacı: “x₂ ≥ 0.5 ise Evet”. AdaBoost'ta en sık kullanılan zayıf model.",
"id": "t-karar-kutugu",
"termEn": "Decision stump",
"defEn": "A decision tree with a single split (depth 1): “Yes if x₂ ≥ 0.5”. The weak model used most often in AdaBoost.",
"match": "karar kütüğü",
"week": 6,
"en": "decision stump"
},
{
"term": "Karar sınırı",
"def": "Modelin bir sınıftan diğerine geçtiği çizgi/yüzey. Doğrusal modelde w·x + b = 0 doğrusu.",
"id": "t-karar-siniri",
"termEn": "Decision boundary",
"defEn": "The line or surface where a model switches from one class to another. In a linear model, the line w·x + b = 0.",
"match": "karar sınırı",
"week": 4,
"en": "decision boundary"
},
{
"term": "Karmaşıklık matrisi",
"def": "Gerçek sınıfa (satır) ve tahmine (sütun) göre örnekleri sayan 2×2 tablo: TP, FN, FP, TN. Bütün sınıflandırma ölçütleri buradan çıkar.",
"id": "t-karmasiklik-matrisi",
"termEn": "Confusion matrix",
"defEn": "The 2×2 table that counts the examples by their true class (row) and prediction (column): TP, FN, FP, TN. All classification metrics come from it.",
"match": "karmaşıklık matrisi|karışıklık matrisi",
"week": 2,
"en": "confusion matrix"
},
{
"term": "Kategorik öznitelik",
"def": "Değerleri sayı değil kategori olan öznitelik (şehir, renk, beden). Kullanmadan önce sayıya kodlanır.",
"id": "t-kategorik-oznitelik",
"termEn": "Categorical feature",
"defEn": "A feature whose values are categories, not numbers (city, colour, size). It is encoded as numbers before use.",
"match": "kategorik",
"week": 2,
"en": "categorical feature"
},
{
"term": "Kavram",
"def": "Bütün olası örneklerden hangilerinin pozitif olduğunu söyleyen etiketleme; öğrenmeye çalıştığımız gerçek kural.",
"id": "t-kavram",
"termEn": "Concept",
"defEn": "The labelling that says which of all possible examples are positive; the true rule we are trying to learn.",
"match": "kavram",
"week": 1,
"en": "concept",
"auto": false
},
{
"term": "Kaybolan / patlayan gradyan",
"def": "Geri yayılımda gradyan birçok çarpandan geçer; çarpanlar 1'den küçükse sıfıra yaklaşır (ilk katmanlar ya da ilk adımlar öğrenemez), büyükse patlar (kayıp NaN olur). (|J|ᵗ)",
"id": "t-kaybolan-patlayan-gradyan",
"termEn": "Vanishing / exploding gradient",
"defEn": "In backpropagation the gradient passes through many factors; if the factors are below 1 it approaches zero (the first layers or the first steps cannot learn), if they are above 1 it explodes (the loss becomes NaN). (|J|ᵗ)",
"match": "kaybolan gradyan|patlayan gradyan|kaybolan ve patlayan gradyan",
"week": 9,
"en": "vanishing / exploding gradient"
},
{
"term": "Kayıp",
"def": "Tek bir tahminin ne kadar kötü olduğunu ölçen sayı. Eğitim, ortalama kaybı küçültmektir. (kare: (y − ŷ)², log-loss, menteşe)",
"id": "t-kayip-fonksiyonu",
"termEn": "Loss function",
"defEn": "A number that measures how bad a single prediction is. Training is minimising the average loss. (squared: (y − ŷ)², log-loss, hinge)",
"match": "kayıp fonksiyonu|(?<!müşteri |bilgi |bir )kayıp|(?<!müşteri |bilgi )kaybı|(?<!müşteri |bilgi )kaybın",
"week": 3,
"en": "loss function"
},
{
"term": "Kazanç oranı",
"def": "Bilgi kazancının bölme bilgisine bölünmesi; çok değerli öznitelikleri (müşteri no gibi) kayırmayı düzeltir (C4.5). (IG / SplitInfo)",
"id": "t-kazanc-orani",
"termEn": "Gain ratio",
"defEn": "Information gain divided by the split information; it corrects the preference for features with many values (such as a customer number) (C4.5). (IG / SplitInfo)",
"match": "kazanç oranı",
"week": 5,
"en": "gain ratio"
},
{
"term": "Keşif ve sömürü",
"def": "Yeni eylemleri denemek (keşif) ile bilinen en iyi eylemi kullanmak (sömürü) arasındaki denge.",
"id": "t-kesif-ve-somuru",
"termEn": "Exploration vs exploitation",
"defEn": "The balance between trying new actions (exploration) and using the best known action (exploitation).",
"match": "keşif|sömürü",
"week": 12,
"en": "exploration vs exploitation"
},
{
"term": "kNN",
"def": "Yeni örneği, eğitim verisindeki en yakın k komşusunun çoğunluk oyuyla sınıflamak. Eğitimde hiçbir şey öğrenmez, yalnız veriyi saklar.",
"id": "t-knn",
"termEn": "kNN",
"defEn": "Classifying a new example by the majority vote of its k nearest neighbours in the training data. It learns nothing in training and only stores the data.",
"match": "kNN",
"week": 3,
"en": "k-nearest neighbours"
},
{
"term": "Konum kodlaması",
"def": "Dikkat sırayı bilmediği için her konuma özgü bir vektörü kelimenin gömmesine eklemek. (PE(p, 2i) = sin(p/10000^(2i/d)))",
"id": "t-konum-kodlamasi",
"termEn": "Positional encoding",
"defEn": "Attention does not know the order, so a vector specific to each position is added to the word's embedding. (PE(p, 2i) = sin(p/10000^(2i/d)))",
"match": "konum kodlaması",
"week": 10,
"en": "positional encoding"
},
{
"term": "Kosinüs benzerliği",
"def": "İki vektör arasındaki açının kosinüsü: yalnız yöne bakar, uzunluğu görmezden gelir. 1 aynı yön, 0 ilgisiz, −1 zıt yön. (cos(u, v) = u·v / (‖u‖·‖v‖))",
"id": "t-kosinus-benzerligi",
"termEn": "Cosine similarity",
"defEn": "The cosine of the angle between two vectors: it looks only at the direction and ignores the length. 1 same direction, 0 unrelated, −1 opposite direction. (cos(u, v) = u·v / (‖u‖·‖v‖))",
"match": "kosinüs benzerliği",
"week": 10,
"en": "cosine similarity"
},
{
"term": "Kovaryans",
"def": "İki değişkenin birlikte nasıl değiştiği: biri artarken öteki de artıyorsa pozitif. (Σ(x − x̄)(y − ȳ)/(n − 1))",
"id": "t-kovaryans",
"termEn": "Covariance",
"defEn": "How two variables change together: positive if one increases while the other increases too. (Σ(x − x̄)(y − ȳ)/(n − 1))",
"match": "kovaryans",
"week": 2,
"en": "covariance"
},
{
"term": "Kök",
"def": "Karar ağacının en üstteki düğümü; ID3'te bilgi kazancı en büyük öznitelik buraya konur.",
"id": "t-kok",
"termEn": "Root",
"defEn": "The topmost node of a decision tree; in ID3 the feature with the largest information gain is placed here.",
"match": "kök(?!ü al|ünü al|ü hiç)",
"week": 5,
"en": "root",
"skip": [
"on-bilgi",
"w2-data"
]
},
{
"term": "Kümeleme",
"def": "Benzer örnekleri aynı gruba, farklı olanları ayrı gruplara koymak; etiket kullanılmaz.",
"id": "t-kumeleme",
"termEn": "Clustering",
"defEn": "Putting similar examples in the same group and different ones in separate groups; no labels are used.",
"match": "kümeleme|kümelem",
"week": 11,
"en": "clustering"
},
{
"term": "Laplace düzeltmesi",
"def": "Sayımlara 1 ekleyerek eğitimde görülmemiş bir değerin olasılığının 0 çıkmasını önlemek. ((sayı + 1)/(toplam + |V|))",
"id": "t-laplace-duzeltmesi",
"termEn": "Laplace smoothing",
"defEn": "Adding 1 to the counts so that a value never seen in training does not get probability 0. ((count + 1)/(total + |V|))",
"match": "Laplace",
"week": 11,
"en": "Laplace (add-one) smoothing"
},
{
"term": "Lasso",
"def": "Ağırlıkların mutlak değerleri toplamını cezalandıran düzenlileştirme; bazı ağırlıkları tam sıfır yaparak öznitelik seçer. (L + λΣ|wⱼ|)",
"id": "t-lasso",
"termEn": "Lasso (L1)",
"defEn": "Regularisation that penalises the sum of the absolute values of the weights; it selects features by making some weights exactly zero. (L + λΣ|wⱼ|)",
"match": "lasso",
"week": 4,
"en": "lasso (L1)"
},
{
"term": "LLM",
"def": "Çok büyük metin derleminde sonraki kelime tahminiyle eğitilmiş, sonra yönerge ayarı ve insan geri bildirimiyle iyileştirilmiş Transformer.",
"id": "t-llm-buyuk-dil-modeli",
"termEn": "LLM (large language model)",
"defEn": "A Transformer trained on a huge text corpus by next-word prediction, then improved with instruction tuning and human feedback.",
"match": "LLM|büyük dil model",
"week": 10,
"en": "large language model"
},
{
"term": "Log-loss",
"def": "Olasılık tahminlerinin kaybı: doğru sınıfa verilen olasılığın negatif logaritması. Emin olup yanılmayı çok ağır cezalandırır. (−[y ln p + (1 − y) ln(1 − p)])",
"id": "t-log-loss-capraz-entropi",
"termEn": "Log-loss (cross-entropy)",
"defEn": "The loss of probability predictions: the negative logarithm of the probability given to the correct class. Punishes being confident and wrong very heavily. (−[y ln p + (1 − y) ln(1 − p)])",
"match": "log-loss|çapraz entropi",
"week": 4,
"en": "log loss / cross-entropy"
},
{
"term": "Lojistik regresyon",
"def": "Doğrusal skoru sigmoidden geçirerek pozitif sınıfın olasılığını veren sınıflandırıcı. Adı “regresyon” ama sınıflandırma yapar. (p = σ(w·x + b))",
"id": "t-lojistik-regresyon",
"termEn": "Logistic regression",
"defEn": "A classifier that passes a linear score through the sigmoid to give the probability of the positive class. Called “regression” but it classifies. (p = σ(w·x + b))",
"match": "lojistik regresyon",
"week": 4,
"en": "logistic regression"
},
{
"term": "LSTM",
"def": "Ayrı bir hücre durumu (bellek) ve üç kapısı (unutma, girdi, çıktı) olan RNN hücresi. Belleği toplamayla güncellediği için uzun bağımlılıkları öğrenebilir. (cₜ = fₜ⊙cₜ₋₁ + iₜ⊙gₜ, hₜ = oₜ⊙tanh(cₜ))",
"id": "t-lstm",
"termEn": "LSTM",
"defEn": "An RNN cell with a separate cell state (memory) and three gates (forget, input, output). It updates the memory by addition, so it can learn long dependencies. (cₜ = fₜ⊙cₜ₋₁ + iₜ⊙gₜ, hₜ = oₜ⊙tanh(cₜ))",
"match": "LSTM(?![a-zçğıöşüA-ZÇĞİÖŞÜ])",
"week": 10,
"en": "long short-term memory"
},
{
"term": "Marj",
"def": "SVM'de karar sınırı ile en yakın noktalar arasındaki uzaklık. SVM bunu en büyük yapan sınırı seçer. (1/‖w‖)",
"id": "t-marj",
"termEn": "Margin",
"defEn": "In an SVM, the distance between the decision boundary and the nearest points. The SVM chooses the boundary that makes it largest. (1/‖w‖)",
"match": "marj",
"week": 7,
"en": "margin"
},
{
"term": "MDP",
"def": "Durumlar, eylemler, geçiş olasılıkları, ödüller ve indirim çarpanıyla tanımlanan karar problemi; gelecek yalnız şimdiki duruma bağlıdır. ((S, A, T, R, γ))",
"id": "t-mdp-markov-karar-sureci",
"termEn": "MDP (Markov decision process)",
"defEn": "A decision problem defined by states, actions, transition probabilities, rewards and a discount factor; the future depends only on the current state. ((S, A, T, R, γ))",
"match": "MDP|Markov karar",
"week": 12,
"en": "Markov decision process"
},
{
"term": "Menteşe kaybı",
"def": "SVM'nin kaybı: nokta doğru tarafta ve marjın dışındaysa 0, değilse marja ne kadar girdiyse o kadar. (max(0, 1 − y·f(x)))",
"id": "t-mentese-kaybi",
"termEn": "Hinge loss",
"defEn": "The loss of the SVM: 0 if the point is on the right side and outside the margin, otherwise as much as it has entered the margin. (max(0, 1 − y·f(x)))",
"match": "menteşe kaybı",
"week": 7,
"en": "hinge loss"
},
{
"term": "min-max ölçekleme",
"def": "Değerleri [0, 1] aralığına sıkıştırmak. ((x − min)/(max − min))",
"id": "t-min-max-olcekleme",
"termEn": "Min-max scaling",
"defEn": "Squeezing the values into the interval [0, 1]. ((x − min)/(max − min))",
"match": "min-max",
"week": 2,
"en": "min-max scaling"
},
{
"term": "MLOps ve veri kayması",
"def": "Modelleri üretimde izlemek, sürümlemek ve yeniden eğitmek; veri kayması, girdi dağılımının zamanla değişip başarıyı düşürmesidir.",
"id": "t-mlops-ve-veri-kaymasi",
"termEn": "MLOps and data drift",
"defEn": "Monitoring, versioning and retraining models in production; data drift is the input distribution changing over time and lowering performance.",
"match": "MLOps|veri kayması",
"week": 12,
"en": "MLOps / data drift"
},
{
"term": "MLP",
"def": "Nöronların katmanlar hâlinde bağlandığı sinir ağı; gizli katmanlar sayesinde XOR gibi doğrusal olmayan problemleri çözer.",
"id": "t-mlp-cok-katmanli-algilayici",
"termEn": "MLP (multilayer perceptron)",
"defEn": "A neural network whose neurons are connected in layers; thanks to its hidden layers it solves non-linear problems such as XOR.",
"match": "MLP|çok katmanlı algılayıcı",
"week": 8,
"en": "multilayer perceptron"
},
{
"term": "Model",
"def": "Veriden öğrenilmiş, girdiyi alıp tahmin üreten kural ya da fonksiyon (bir doğru, bir ağaç, bir sinir ağı).",
"id": "t-model",
"termEn": "Model",
"defEn": "A rule or function learned from data that takes an input and produces a prediction (a line, a tree, a neural network).",
"match": "model",
"week": 1,
"en": "model"
},
{
"term": "Momentum ve Adam",
"def": "Gradyan inişinin hızlandırılmış biçimleri: momentum geçmiş gradyanların yürüyen ortalamasıyla ilerler; Adam bunu her parametre için ayrı ölçekleme ile birleştirir. (m ← βm + g, θ ← θ − ηm)",
"id": "t-momentum-ve-adam",
"termEn": "Momentum and Adam",
"defEn": "Accelerated forms of gradient descent: momentum moves with a running average of past gradients; Adam combines this with a separate scaling for each parameter. (m ← βm + g, θ ← θ − ηm)",
"match": "momentum|Adam(?![a-zçğıöşü])",
"week": 8,
"en": "momentum / Adam optimizer",
"skip": [
"w10-seq"
]
},
{
"term": "MSE, MAE, RMSE",
"def": "Regresyon hata ölçütleri: hataların karelerinin ortalaması, mutlak değerlerinin ortalaması, MSE'nin karekökü.",
"id": "t-mse-mae-rmse",
"termEn": "MSE, MAE, RMSE",
"defEn": "Regression error measures: the mean of the squared errors, the mean of their absolute values, and the square root of the MSE.",
"match": "MSE|MAE|RMSE",
"week": 2,
"en": "mean squared / absolute error"
},
{
"term": "Naive Bayes",
"def": "Sınıf bilindiğinde özniteliklerin bağımsız olduğunu varsayan olasılıksal sınıflandırıcı; önsel ile her özniteliğin olasılığı çarpılır. (P(C | x) ∝ P(C)·Π P(xᵢ | C))",
"id": "t-naive-bayes",
"termEn": "Naive Bayes",
"defEn": "A probabilistic classifier that assumes the features are independent given the class; the prior is multiplied by the probability of each feature. (P(C | x) ∝ P(C)·Π P(xᵢ | C))",
"match": "Naive Bayes",
"week": 11,
"en": "naive Bayes"
},
{
"term": "Normalleştirme",
"def": "Öznitelikleri karşılaştırılabilir ölçeğe getirmek (min-max, z-score). Uzaklık ve gradyan temelli yöntemler için şart.",
"id": "t-normallestirme",
"termEn": "Normalisation",
"defEn": "Bringing the features to comparable scales (min-max, z-score). Essential for distance- and gradient-based methods.",
"match": "(?<!toplu )normalleştirme|normalizasyon",
"week": 2,
"en": "normalization / feature scaling",
"skip": [
"w6-ensembles"
]
},
{
"term": "One-hot kodlama",
"def": "Sırasız bir kategoriyi her değer için ayrı 0/1 sütunuyla göstermek: Ankara = (1, 0, 0).",
"id": "t-one-hot-kodlama",
"termEn": "One-hot encoding",
"defEn": "Representing an unordered category with a separate 0/1 column for each value: Ankara = (1, 0, 0).",
"match": "one-hot",
"week": 2,
"en": "one-hot encoding"
},
{
"term": "OOB hata",
"def": "Her örneği, onu eğitimde hiç görmemiş ağaçların oyuyla tahmin edip ölçülen hata: bagging'de bedava doğrulama.",
"id": "t-oob-torba-disi-hata",
"termEn": "OOB (out-of-bag) error",
"defEn": "The error measured by predicting each example with the vote of the trees that never saw it in training: free validation in bagging.",
"match": "OOB|torba dışı",
"week": 6,
"en": "out-of-bag error"
},
{
"term": "Otokodlayıcı",
"def": "Girdisini dar bir orta katmandan geçirip yeniden üretmeyi öğrenen ağ; orta katman sıkıştırılmış temsildir. Gürültü giderme ve anomali tespitinde de kullanılır. (kayıp = ‖x − x̂‖²)",
"id": "t-otokodlayici",
"termEn": "Autoencoder",
"defEn": "A network that learns to reproduce its input by passing it through a narrow middle layer; the middle layer is a compressed representation. Also used for denoising and anomaly detection. (loss = ‖x − x̂‖²)",
"match": "otokodlayıcı",
"week": 11,
"en": "autoencoder"
},
{
"term": "Öğrenme oranı",
"def": "Gradyan inişinde her adımın büyüklüğü. Küçükse yavaş, büyükse savrulur ya da ıraksar.",
"id": "t-ogrenme-orani",
"termEn": "Learning rate (η)",
"defEn": "The size of each step in gradient descent. If small, slow; if large, it bounces around or diverges.",
"match": "öğrenme oranı",
"week": 4,
"en": "learning rate (η)"
},
{
"term": "Örnek",
"def": "Veri tablosundaki bir satır: bir müşteri, bir e-posta, bir gün. Model her örnek için bir tahmin yapar.",
"id": "t-ornek-gozlem",
"termEn": "Instance (example)",
"defEn": "One row of the data table: a customer, an email, a day. The model makes a prediction for each example.",
"match": "örnek(?!le)",
"week": 1,
"en": "instance / sample",
"auto": false
},
{
"term": "Öznitelik",
"def": "Bir örneği anlatan ölçülebilir özellik: yaş, gelir, piksel değeri. Tablodaki bir sütun.",
"id": "t-oznitelik",
"termEn": "Feature",
"defEn": "A measurable property that describes an example: age, income, a pixel value. A column of the table.",
"match": "öznitelik",
"week": 2,
"en": "feature"
},
{
"term": "Öznitelik önemi",
"def": "Bir özniteliğin modelin kararlarına ne kadar katkı yaptığının ölçüsü; ağaçlarda safsızlık azalmalarının toplamı ya da permütasyonla ölçülür.",
"id": "t-oznitelik-onemi",
"termEn": "Feature importance",
"defEn": "A measure of how much a feature contributes to the decisions of a model; in trees, the sum of the impurity decreases, or measured by permutation.",
"match": "öznitelik önemi",
"week": 6,
"en": "feature importance"
},
{
"term": "Öznitelik seçimi / çıkarımı",
"def": "Seçim: var olan sütunlardan bir alt küme tutmak (yorumlanabilir). Çıkarım: eskilerden yeni sütunlar türetmek (PCA).",
"id": "t-oznitelik-secimi-cikarimi",
"termEn": "Feature selection / extraction",
"defEn": "Selection: keeping a subset of the existing columns (interpretable). Extraction: deriving new columns from the old ones (PCA).",
"match": "öznitelik seçimi|öznitelik çıkarımı",
"week": 2,
"en": "feature selection / extraction"
},
{
"term": "Parametre",
"def": "Modelin eğitim sırasında veriden öğrendiği sayılar (doğrusal modelde ağırlıklar, ağaçta bölme eşikleri). Bizim seçtiğimiz ayarlar ise hiperparametredir.",
"id": "t-parametre",
"termEn": "Parameter",
"defEn": "The numbers a model learns from data during training (the weights in a linear model, the split thresholds in a tree). The settings we choose are hyperparameters.",
"match": "parametre",
"week": 1,
"en": "parameter"
},
{
"term": "PCA",
"def": "Veriyi en çok yayıldığı (varyansı en büyük) dik yönlere döndürüp az sayıda yönle özetlemek. Etiket kullanmaz. (λₖ/Σλ açıklanan varyans)",
"id": "t-pca",
"termEn": "PCA",
"defEn": "Rotating the data onto the orthogonal directions in which it spreads most (largest variance) and summarising it with a few directions. Uses no labels. (λₖ/Σλ explained variance)",
"match": "PCA",
"week": 2,
"en": "principal component analysis"
},
{
"term": "Pekiştirmeli öğrenme",
"def": "Bir ajanın çevreyle etkileşerek, doğru eylem söylenmeden yalnız ödül sinyaliyle toplam ödülü en büyük yapan davranışı öğrenmesi.",
"id": "t-pekistirmeli-ogrenme",
"termEn": "Reinforcement learning",
"defEn": "An agent learning, by interacting with an environment, the behaviour that maximises the total reward, with only a reward signal and without being told the correct action.",
"match": "pekiştirmeli",
"week": 12,
"en": "reinforcement learning"
},
{
"term": "Perceptron",
"def": "En basit doğrusal sınıflandırıcı: skor ≥ 0 ise +1. Yalnız yanlış sınıfladığı örnekte ağırlıklarını o örneğe doğru çeker. (hatada w ← w + η·y·x)",
"id": "t-perceptron-algilayici",
"termEn": "Perceptron",
"defEn": "The simplest linear classifier: +1 if the score ≥ 0. It pulls its weights towards an example only when it misclassifies that example. (on an error w ← w + η·y·x)",
"match": "perceptron|algılayıcı",
"week": 4,
"en": "perceptron"
},
{
"term": "Politika",
"def": "Ajanın her durumda hangi eylemi seçeceğini belirleyen kural: π(s). (π(s))",
"id": "t-politika",
"termEn": "Policy",
"defEn": "The rule that decides which action the agent chooses in each state: π(s). (π(s))",
"match": "politika",
"week": 12,
"en": "policy"
},
{
"term": "Precision",
"def": "“Pozitif dediklerimin kaçı gerçekten pozitif?” Yanlış alarm (FP) pahalıysa önemli (spam filtresi). (TP/(TP + FP))",
"id": "t-precision-kesinlik",
"termEn": "Precision",
"defEn": "“How many of those I called positive are really positive?” Important when a false alarm (FP) is expensive (a spam filter). (TP/(TP + FP))",
"match": "precision|kesinlik",
"week": 2,
"en": "precision"
},
{
"term": "Q-öğrenme",
"def": "Durum-eylem değerlerini deneyimden öğrenen modelsiz yöntem; hedefte varılan durumdaki en iyi Q kullanılır. (Q ← Q + α[r + γ max Q(s′, ·) − Q])",
"id": "t-q-ogrenme",
"termEn": "Q-learning",
"defEn": "A model-free method that learns state-action values from experience; the target uses the best Q of the state reached. (Q ← Q + α[r + γ max Q(s′, ·) − Q])",
"match": "Q-öğrenme",
"week": 12,
"en": "Q-learning"
},
{
"term": "RAG",
"def": "Erişimle zenginleştirilmiş üretim: soruyla ilgili belgeleri gömme benzerliğiyle bulup isteme ekleyerek dil modeline cevap ürettirmek.",
"id": "t-rag",
"termEn": "RAG",
"defEn": "Retrieval-augmented generation: finding the documents related to a question by embedding similarity and adding them to the prompt so that a language model produces the answer.",
"match": "RAG(?![a-zçğıöşüA-ZÇĞİÖŞÜ])",
"week": 10,
"en": "retrieval-augmented generation"
},
{
"term": "Rastgele orman",
"def": "Bootstrap örneklemleri + her bölmede rastgele öznitelik alt kümesiyle eğitilmiş birçok ağacın oyu. (m ≈ √p)",
"id": "t-rastgele-orman",
"termEn": "Random forest",
"defEn": "The vote of many trees trained on bootstrap samples with a random subset of features at every split. (m ≈ √p)",
"match": "rastgele orman",
"week": 6,
"en": "random forest"
},
{
"term": "RBF çekirdeği",
"def": "İki noktanın benzerliğini uzaklıklarıyla azalan bir çan eğrisiyle ölçen çekirdek; γ büyüdükçe tümsekler daralır. (K(x, z) = exp(−γ‖x − z‖²))",
"id": "t-rbf-cekirdegi",
"termEn": "RBF kernel",
"defEn": "A kernel that measures the similarity of two points with a bell curve that decreases with their distance; the bumps get narrower as γ grows. (K(x, z) = exp(−γ‖x − z‖²))",
"match": "RBF",
"week": 7,
"en": "RBF (Gaussian) kernel"
},
{
"term": "Recall",
"def": "“Gerçek pozitiflerin kaçını yakaladım?” Kaçırmak (FN) pahalıysa önemli (kanser taraması). (TP/(TP + FN))",
"id": "t-recall-duyarlilik-tpr",
"termEn": "Recall (sensitivity, TPR)",
"defEn": "“How many of the real positives did I catch?” Important when missing one (FN) is expensive (cancer screening). (TP/(TP + FN))",
"match": "recall|duyarlılık",
"week": 2,
"en": "recall / sensitivity"
},
{
"term": "Regresyon",
"def": "Tahmin edilen şeyin bir sayı olduğu gözetimli görev: fiyat, sıcaklık, süre.",
"id": "t-regresyon",
"termEn": "Regression",
"defEn": "A supervised task where the predicted thing is a number: price, temperature, duration.",
"match": "regresyon(?! ağac)",
"week": 1,
"en": "regression"
},
{
"term": "Regresyon ağacı",
"def": "Yapraklarında sayı tahmin eden karar ağacı; bölme, dallardaki kare hatayı (varyansı) en çok azaltan eşikle seçilir.",
"id": "t-regresyon-agaci-cart",
"termEn": "Regression tree (CART)",
"defEn": "A decision tree that predicts a number in its leaves; the split is chosen with the threshold that reduces the squared error (variance) in the branches most.",
"match": "regresyon ağac|CART",
"week": 5,
"en": "regression tree / CART"
},
{
"term": "ReLU",
"def": "Negatifleri 0 yapan, pozitifleri olduğu gibi geçiren etkinleştirme; pozitif bölgede türevi 1 olduğu için gradyan sönmez. (max(0, z))",
"id": "t-relu",
"termEn": "ReLU",
"defEn": "An activation that sets negatives to 0 and passes positives as they are; its derivative is 1 in the positive region, so the gradient does not vanish. (max(0, z))",
"match": "ReLU",
"week": 8,
"en": "rectified linear unit"
},
{
"term": "Ridge",
"def": "Ağırlıkların kareleri toplamını cezalandıran düzenlileştirme; ağırlıkları küçültür ama sıfırlamaz. (L + λΣwⱼ²)",
"id": "t-ridge",
"termEn": "Ridge (L2)",
"defEn": "Regularisation that penalises the sum of the squares of the weights; it shrinks the weights but does not make them zero. (L + λΣwⱼ²)",
"match": "ridge",
"week": 4,
"en": "ridge (L2)"
},
{
"term": "RNN",
"def": "Diziyi elemanlarını teker teker okuyarak işleyen ağ. Her adımda yeni girdiyi bir önceki gizli durumla birleştirir; aynı ağırlıklar her adımda kullanılır. (hₜ = tanh(W·xₜ + U·hₜ₋₁ + b))",
"id": "t-rnn-ozyinelemeli-sinir-agi",
"termEn": "RNN (recurrent neural network)",
"defEn": "A network that processes a sequence by reading its elements one by one. At every step it combines the new input with the previous hidden state; the same weights are used at every step. (hₜ = tanh(W·xₜ + U·hₜ₋₁ + b))",
"match": "RNN|özyinelemeli",
"week": 10,
"en": "recurrent neural network"
},
{
"term": "ROC eğrisi",
"def": "Eşik değiştikçe (FPR, TPR) noktalarının çizdiği eğri.",
"id": "t-roc-egrisi",
"termEn": "ROC curve",
"defEn": "The curve traced by the (FPR, TPR) points as the threshold changes.",
"match": "ROC",
"week": 2,
"en": "ROC curve"
},
{
"term": "R²",
"def": "Regresyon modelinin “hep ortalamayı söylemek”e göre ne kadar iyi olduğu: 1 kusursuz, 0 ortalama kadar, negatif daha kötü. (1 − SSE/SST)",
"id": "t-r",
"termEn": "R²",
"defEn": "How much better a regression model is than “always saying the mean”: 1 perfect, 0 as good as the mean, negative worse. (1 − SSE/SST)",
"match": "R²",
"week": 2,
"en": "coefficient of determination"
},
{
"term": "Sigmoid",
"def": "Her sayıyı 0 ile 1 arasına sıkıştıran S biçimli fonksiyon; olasılık gibi okunur. (σ(z) = 1/(1 + e⁻ᶻ))",
"id": "t-sigmoid",
"termEn": "Sigmoid",
"defEn": "An S-shaped function that squeezes every number into the interval between 0 and 1; read like a probability. (σ(z) = 1/(1 + e⁻ᶻ))",
"match": "sigmoid",
"week": 4,
"en": "sigmoid / logistic function"
},
{
"term": "Siluet katsayısı",
"def": "Bir noktanın kendi kümesine ne kadar iyi oturduğunu komşu kümeyle karşılaştırarak ölçen −1 ile 1 arası değer. (s = (b − a)/max(a, b))",
"id": "t-siluet-katsayisi",
"termEn": "Silhouette coefficient",
"defEn": "A value between −1 and 1 that measures how well a point fits its own cluster by comparing it with the neighbouring cluster. (s = (b − a)/max(a, b))",
"match": "siluet",
"week": 11,
"en": "silhouette coefficient"
},
{
"term": "Sınıf",
"def": "Sınıflandırmada etiketin alabileceği kategorilerden biri: Evet/Hayır, +/−, spam/değil.",
"id": "t-sinif",
"termEn": "Class",
"defEn": "One of the categories a label can take in classification: Yes/No, +/−, spam/not spam.",
"match": "sınıf(?!la|ı?ndır)",
"week": 1,
"en": "class"
},
{
"term": "Sınıflandırma",
"def": "Tahmin edilen şeyin bir kategori olduğu gözetimli görev: spam mı değil mi, hangi rakam.",
"id": "t-siniflandirma",
"termEn": "Classification",
"defEn": "A supervised task where the predicted thing is a category: spam or not, which digit.",
"match": "sınıflandırma",
"week": 1,
"en": "classification"
},
{
"term": "Skor",
"def": "Modelin bir örnek için ürettiği ham sayı (örneğin z = w·x + b); eşikle karşılaştırılarak sınıfa çevrilir.",
"id": "t-skor",
"termEn": "Score",
"defEn": "The raw number a model produces for an example (for example z = w·x + b); it is turned into a class by comparing it with a threshold.",
"match": "skor",
"week": 2,
"en": "score"
},
{
"term": "Softmax",
"def": "Birden çok sınıfın skorlarını toplamı 1 olan olasılıklara çevirir. (e^{zₖ}/Σe^{zⱼ})",
"id": "t-softmax",
"termEn": "Softmax",
"defEn": "Turns the scores of several classes into probabilities that sum to 1. (e^{zₖ}/Σe^{zⱼ})",
"match": "softmax",
"week": 4,
"en": "softmax"
},
{
"term": "Specificity",
"def": "“Gerçek negatiflerin kaçını doğru bıraktım?” (TN/(TN + FP))",
"id": "t-specificity-ozgulluk",
"termEn": "Specificity (TNR)",
"defEn": "“How many of the real negatives did I correctly leave alone?” (TN/(TN + FP))",
"match": "specificity|özgüllük",
"week": 2,
"en": "specificity / TNR"
},
{
"term": "Stacking",
"def": "Farklı modellerin tahminlerini girdi olarak alan ikinci bir modelle (meta model) bunları birleştirmek.",
"id": "t-stacking-yiginlama",
"termEn": "Stacking",
"defEn": "Combining different models with a second model (a meta model) that takes their predictions as input.",
"match": "stacking|yığınlama",
"week": 6,
"en": "stacking"
},
{
"term": "SVM",
"def": "Sınıfları en geniş “sokakla” ayıran doğrusal sınıflandırıcı; çekirdeklerle doğrusal olmayan sınırlar da çizer. (min ½‖w‖²)",
"id": "t-svm",
"termEn": "SVM",
"defEn": "A linear classifier that separates the classes with the widest “street”; with kernels it also draws non-linear boundaries. (min ½‖w‖²)",
"match": "SVM",
"week": 7,
"en": "support vector machine"
},
{
"term": "t-SNE ve UMAP",
"def": "Yüksek boyutlu veriyi görselleştirmek için iki boyuta indiren, yerel komşuluğu koruyan yöntemler; kümeler arası uzaklıklar yorumlanmaz.",
"id": "t-t-sne-ve-umap",
"termEn": "t-SNE and UMAP",
"defEn": "Methods that reduce high-dimensional data to two dimensions for visualisation while preserving the local neighbourhood; distances between clusters are not interpreted.",
"match": "t-SNE|UMAP",
"week": 11,
"en": "t-SNE / UMAP"
},
{
"term": "Tahmin",
"def": "Modelin bir örnek için verdiği cevap; ŷ (y şapka) ile gösterilir. (ŷ)",
"id": "t-tahmin",
"termEn": "Prediction",
"defEn": "The answer a model gives for an example; written ŷ (y hat). (ŷ)",
"match": "tahmin",
"week": 1,
"en": "prediction",
"lower": true
},
{
"term": "tanh",
"def": "Çıktısı −1 ile 1 arasında, sıfır merkezli, türevlenebilir etkinleştirme; sign fonksiyonunun yumuşak hâli. (tanh′(z) = 1 − tanh²(z))",
"id": "t-tanh",
"termEn": "tanh",
"defEn": "An activation with output between −1 and 1, centred at zero and differentiable; a smooth form of the sign function. (tanh′(z) = 1 − tanh²(z))",
"match": "tanh",
"week": 8,
"en": "hyperbolic tangent"
},
{
"term": "TD öğrenme",
"def": "Her geçişten sonra değeri, ödül artı sonraki durumun tahminine doğru biraz kaydırarak öğrenmek; bölümün bitmesini beklemez. (V(s) ← V(s) + α[r + γV(s′) − V(s)])",
"id": "t-td-ogrenme",
"termEn": "TD learning",
"defEn": "Learning by shifting a value a little towards the reward plus the estimate of the next state after every transition; it does not wait for the episode to end. (V(s) ← V(s) + α[r + γV(s′) − V(s)])",
"match": "zamansal fark|TD öğren|TD hata",
"week": 12,
"en": "temporal difference learning"
},
{
"term": "Tek / tam bağlantı",
"def": "Hiyerarşik kümelemede iki küme arasındaki uzaklık: tek bağlantıda en yakın, tam bağlantıda en uzak nokta çiftinin uzaklığı. (min d(a, b) / max d(a, b))",
"id": "t-tek-tam-baglanti",
"termEn": "Single / complete linkage",
"defEn": "The distance between two clusters in hierarchical clustering: in single linkage the distance of the closest pair of points, in complete linkage that of the farthest pair. (min d(a, b) / max d(a, b))",
"match": "tek bağlantı|tam bağlantı",
"week": 11,
"en": "single / complete linkage"
},
{
"term": "Test kümesi",
"def": "Yalnız en sonda, bir kez, modelin gerçek başarımını tahmin etmek için kullanılan veri. Karar vermek için kullanılırsa “görülmemiş” olmaktan çıkar.",
"id": "t-test-kumesi",
"termEn": "Test set",
"defEn": "Data used only at the very end, once, to estimate the real performance of the model. If it is used to make decisions it is no longer “unseen”.",
"match": "test kümesi|(?<!hastalık )test(?!ler| etme)",
"week": 2,
"en": "test set"
},
{
"term": "Token",
"def": "Dil modelinin işlediği en küçük metin parçası: bir kelime ya da kelime parçası.",
"id": "t-token",
"termEn": "Token",
"defEn": "The smallest piece of text a language model processes: a word or a piece of a word.",
"match": "token",
"week": 10,
"en": "token"
},
{
"term": "Toplu normalleştirme",
"def": "Bir katmanın değerlerini her mini yığın içinde ortalaması 0, varyansı 1 olacak biçimde ölçekleyip öğrenilen γ ve β ile yeniden ölçeklemek. Eğitimi hızlandırır ve kararlı kılar. (x̂ = (x − μ_B)/√(σ²_B + ε), y = γx̂ + β)",
"id": "t-toplu-normallestirme-bn",
"termEn": "Batch normalisation (BN)",
"defEn": "Scaling the values of a layer within each mini-batch to mean 0 and variance 1, then rescaling them with the learned γ and β. Speeds up and stabilises training. (x̂ = (x − μ_B)/√(σ²_B + ε), y = γx̂ + β)",
"match": "toplu normalleştirme",
"week": 9,
"en": "batch normalization"
},
{
"term": "Transformer",
"def": "Özyineleme kullanmayan, yalnız dikkat katmanları, ileri beslemeli ağlar, artık bağlantılar ve konum kodlamasıyla kurulan ağ (2017). BERT ve GPT bu mimaridir.",
"id": "t-transformer",
"termEn": "Transformer",
"defEn": "A network without recurrence, built only from attention layers, feed-forward networks, residual connections and positional encoding (2017). BERT and GPT use this architecture.",
"match": "Transformer",
"week": 10,
"en": "Transformer"
},
{
"term": "Tümevarımsal yanlılık",
"def": "Bir öğrenme algoritmasının veriyle eşit uyumlu hipotezler arasından birini seçmesini sağlayan varsayımları (doğrusal, basit, pürüzsüz…). Hiç varsayımı olmayan bir öğrenme algoritması genelleyemez.",
"id": "t-tumevarimsal-yanlilik",
"termEn": "Inductive bias",
"defEn": "The assumptions (linear, simple, smooth…) that let a learning algorithm choose one of the hypotheses that fit the data equally well. A learning algorithm with no assumptions cannot generalise.",
"match": "tümevarımsal yanlılık",
"week": 1,
"en": "inductive bias"
},
{
"term": "Varyans",
"def": "Eğitim verisi biraz değişince modelin ne kadar değiştiği. Karmaşık modellerde yüksektir.",
"id": "t-varyans-model",
"termEn": "Variance (of a model)",
"defEn": "How much a model changes when the training data changes a little. High in complex models.",
"match": "varyans",
"week": 3,
"en": "variance",
"skip": [
"w2-data",
"on-bilgi",
"w11-unsup"
]
},
{
"term": "VC boyutu",
"def": "Bir model ailesinin her türlü etiketlemesini ayırabildiği en büyük nokta sayısı; kapasitenin ölçüsü. Düzlemdeki doğrular için 3.",
"id": "t-vc-boyutu",
"termEn": "VC dimension",
"defEn": "The largest number of points that a model family can separate under every possible labelling; a measure of capacity. 3 for lines in the plane.",
"match": "VC boyut",
"week": 7,
"en": "VC dimension"
},
{
"term": "Veri çoğaltma",
"def": "Eğitim örneklerinden etiketi değiştirmeyen dönüşümlerle (kırpma, çevirme, döndürme) yeni örnekler üretmek. Yalnız eğitim kümesine uygulanır.",
"id": "t-veri-cogaltma",
"termEn": "Data augmentation",
"defEn": "Producing new examples from the training examples with transformations that do not change the label (cropping, flipping, rotating). Applied only to the training set.",
"match": "veri çoğaltma",
"week": 9,
"en": "data augmentation"
},
{
"term": "Veri sızıntısı",
"def": "Test (ya da gelecek) bilgisinin eğitime karışması: ölçekleyiciyi bütün veride fit etmek, etiketi ele veren öznitelik kullanmak. Skor gerçek olamayacak kadar iyi çıkar.",
"id": "t-veri-sizintisi",
"termEn": "Data leakage",
"defEn": "Test (or future) information leaking into training: fitting the scaler on all the data, using a feature that gives the label away. The score comes out too good to be true.",
"match": "veri sızıntısı",
"week": 3,
"en": "data leakage"
},
{
"term": "Word2Vec",
"def": "Kelime gömmelerini, her kelimenin penceredeki komşularını tahmin eden sığ bir ağla öğrenmek. Skip-gram merkezden komşuyu, CBOW komşulardan merkezi tahmin eder.",
"id": "t-word2vec",
"termEn": "Word2Vec",
"defEn": "Learning word embeddings with a shallow network that predicts each word's neighbours in a window. Skip-gram predicts the neighbour from the centre, CBOW the centre from the neighbours.",
"match": "Word2Vec|skip-gram|CBOW",
"week": 10,
"en": "Word2Vec"
},
{
"term": "XOR problemi",
"def": "Girdilerden yalnız biri 1 iken 1 veren fonksiyon; tek bir doğruyla ayrılamaz, bu yüzden gizli katman gerektirir.",
"id": "t-xor-problemi",
"termEn": "XOR problem",
"defEn": "The function that gives 1 when exactly one of its inputs is 1; it cannot be separated by a single line, so it needs a hidden layer.",
"match": "XOR",
"week": 8,
"en": "XOR problem"
},
{
"term": "Yanlılık",
"def": "Modelin basitliğinden gelen sistematik hata: sinüs eğrisine doğru uydurmak. Daha çok veri bunu düzeltmez.",
"id": "t-yanlilik-model",
"termEn": "Bias (of a model)",
"defEn": "The systematic error that comes from the simplicity of a model: fitting a line to a sine curve. More data does not fix it.",
"match": "yanlılık",
"week": 3,
"en": "bias",
"skip": [
"on-bilgi"
]
},
{
"term": "Yanlılık-varyans ayrışımı",
"def": "Beklenen test hatası = yanlılık² + varyans + gürültü. Esneklik arttıkça yanlılık düşer, varyans artar.",
"id": "t-yanlilik-varyans-ayrisimi",
"termEn": "Bias-variance decomposition",
"defEn": "Expected test error = bias² + variance + noise. As flexibility grows, bias falls and variance rises.",
"match": "yanlılık-varyans ayrışımı",
"week": 3,
"en": "bias-variance decomposition"
},
{
"term": "Yaprak",
"def": "Karar ağacında soru sorulmayan, sınıf (ya da sayı) tahmin eden son düğüm.",
"id": "t-yaprak",
"termEn": "Leaf",
"defEn": "The final node of a decision tree where no question is asked and a class (or a number) is predicted.",
"match": "yaprak",
"week": 5,
"en": "leaf"
},
{
"term": "Yetersiz uyum",
"def": "Model veriyi yakalayamayacak kadar basit: eğitim hatası da test hatası da yüksek.",
"id": "t-yetersiz-uyum",
"termEn": "Underfitting",
"defEn": "The model is too simple to capture the data: both the training error and the test error are high.",
"match": "yetersiz uyum",
"week": 3,
"en": "underfitting"
},
{
"term": "Yumuşak marj",
"def": "SVM'nin birkaç noktanın marjı çiğnemesine C ile ayarlanan bir bedel karşılığında izin veren biçimi; ayrılamayan ya da aykırı noktalı veride gerekli. (½‖w‖² + C·Σξ)",
"id": "t-yumusak-marj",
"termEn": "Soft margin",
"defEn": "The form of the SVM that lets a few points violate the margin at a cost set by C; needed for data that is not separable or has outliers. (½‖w‖² + C·Σξ)",
"match": "yumuşak marj",
"week": 7,
"en": "soft margin"
},
{
"term": "z-score",
"def": "Değerden ortalamayı çıkarıp standart sapmaya bölmek: “ortalamadan kaç standart sapma uzakta?” ((x − μ)/σ)",
"id": "t-z-score",
"termEn": "z-score",
"defEn": "Subtracting the mean from a value and dividing by the standard deviation: “how many standard deviations from the mean?” ((x − μ)/σ)",
"match": "z-score|z-skoru",
"week": 2,
"en": "standardization"
},
{
"term": "ε-greedy",
"def": "Olasılık ε ile rastgele, 1 − ε ile en iyi bilinen eylemi seçerek keşif ile sömürüyü dengeleme. (P(en iyi) = 1 − ε + ε/|A|)",
"id": "t-greedy",
"termEn": "ε-greedy",
"defEn": "Balancing exploration and exploitation by choosing a random action with probability ε and the best known action with probability 1 − ε. (P(best) = 1 − ε + ε/|A|)",
"match": "ε-greedy",
"week": 12,
"en": "epsilon-greedy"
}
];

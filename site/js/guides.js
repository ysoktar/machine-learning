// "How to use this tool" boxes shown at the top of each widget: what it shows, what to try, what you should notice.
// The point is that a tool supports the explanation around it instead of being thrown at the reader.
export const GUIDE = {
  conv1step: {
    what: "Filtreyi sinyalin üzerinde konum konum kaydırır; dolguyu (yok, sıfır, kenar tekrarı) ve adımı değiştirebilirsiniz. Altta sinyal ile çıktı aynı grafikte çizilir.",
    tryit: ["“sonraki konum” ile ilk üç hücrenin 3, 0, 0 olduğunu izleyin.", "Uçları “sıfır dolgu” yapın: ilk hücre 7/3 olur ve çıktı 10 uzunluğa çıkar.", "“basamak sinyali”ni seçip kutu ve fark filtreleri arasında geçiş yapın: biri yumuşatır, öteki sıçramaları yakalar."],
    see: "Alçak geçiren filtre ani değişimleri bastırır, yüksek geçiren filtre yalnız değişimleri bırakır; adım 2 çıktıyı yaklaşık yarıya indirir.",
  },
  poolstep: {
    what: "Görüntüyü bloklara böler ve her bloğun en büyüğünü ya da ortalamasını alır; şu anki blok ve çıktı hücresi birlikte vurgulanır.",
    tryit: ["Max havuzlamada sonucun [[2, 3], [2, 2]] olduğunu görün.", "Ortalamaya geçin.", "Sol üst bloktaki 2'yi bir hücre kaydırın (blok içinde kalacak biçimde): çıktı değişiyor mu?"],
    see: "Havuzlama parametresizdir ve boyutu küçültür; blok içindeki küçük kaymalar çıktıyı değiştirmez.",
  },
  template: {
    what: "Kendi görüntünüzü (6×6, piksellere tıklayarak) ve kendi filtrenizi (hücrelere tıklayarak, boyutu serbest) çizersiniz; filtrenin her konumdaki iç çarpımı renkli bir öznitelik haritası olarak çıkar.",
    tryit: ["X harfinde “\\” ve “/” köşegen filtrelerini karşılaştırın: güçlü yanıt nerelerde?", "Görüntüyü ok düğmeleriyle kaydırın: harita da kayar, filtre aynı kalır.", "Dikey kenar 3×3 filtresini seçip kendi bir kenarınızı çizin; sonra filtrenin bir hücresini değiştirip haritanın nasıl bozulduğunu izleyin."],
    see: "Bir filtre, kendisine benzeyen deseni bulan küçük bir şablondur; aynı birkaç ağırlık her konumda kullanıldığı için parametre azdır ve desen nereye kayarsa kaysın bulunur.",
  },
  cnnstack: {
    what: "Katmanları satır satır yazdığınız (ya da düğmelerle eklediğiniz) bir CNN'i çizer: her katmanın çıktısı, yüksekliği uzamsal boyutu, derinliği kanal sayısını gösteren bir blok olur; altta boyutlar ve parametrelerin tablosu.",
    tryit: ["SmallCNN'de toplamın 25,578 olduğunu ve parametrenin %80'inin son tam bağlı katmanda toplandığını görün.", "“+ pool 2” ekleyerek tam bağlı katmanın parametresini nasıl düşürdüğünü izleyin.", "“havuzlamasız (MLP gibi)” ön ayarıyla aynı görüntüde parametre sayısının nasıl patladığını görün."],
    see: "CNN'ler derine indikçe kanal sayısını artırıp uzamsal boyutu küçültür; parametreler filtrelerde değil çoğunlukla son tam bağlı katmanda toplanır.",
  },
  convstep: {
    what: "Filtreyi görüntünün üzerinde konum konum kaydırır: sarı pencere, filtre ve doldurulan çıktı hücresi birlikte görünür; her hücrenin çarpım toplamı yazılır.",
    tryit: ["“sonraki” ile dört konumu gezip çıktının 0, 2, −1, −1 olduğunu görün.", "Dolguyu 1 yapın: gri sıfır kenarı belirir ve çıktı 4×4 olur.", "Adımı 2 yapın: pencerenin ikişer atladığını ve bazı konumların hiç kullanılmadığını izleyin."],
    see: "Çıktı boyutu formülü, pencerenin sığabildiği konum sayısını sayar; adım büyüdükçe konum sayısı azalır.",
  },
  attnplay: {
    what: "Kendi yazdığınız (en çok dört) anahtarın bulunduğu bir düzlemde sorgu vektörünü tıklayarak taşırsınız; dikkat ağırlıkları çubuklarda ve noktaların büyüklüğünde anında değişir.",
    tryit: ["Sorguyu (1, 0) yönüne getirin: “kedi” ve “üstünde” ağırlık kazanır.", "Kaydırıcıyla sorguyu uzatın: ağırlık tek bir anahtara yığılır.", "√dₖ kutusunu kapatın: aynı sorguda dağılım daha keskin olur."],
    see: "Dikkat, sorguya en çok benzeyen anahtarlara daha çok ağırlık veren yumuşak bir aramadır; ölçek ne kadar büyükse arama o kadar “sert” olur.",
  },
  qcorridor: {
    what: "Bir koridorda ε-greedy davranan bir ajanı adım adım ya da bölüm bölüm eğitir; her adımda yapılan Q güncellemesini yazar. Kare sayısını, ödülleri, α, γ ve ε değerlerini serbestçe değiştirebilirsiniz.",
    tryit: ["Birkaç kez “bir adım”a basın: ilk bölümde yalnız hedefin yanındaki kare olumlu değer alır.", "“20 bölüm”e basın: değerler 4.58, 6.2, 8, 10'a yaklaşır, oklar sağı gösterir.", "ε'u 0 yapıp sıfırlayın: ajan hiç keşif yapmazsa ne oluyor?"],
    see: "Ödül hedeften geriye doğru, her bölümde bir iki kare yayılır; Q-öğrenme, keşif yaparken bile en iyi değerleri öğrenir.",
  },
  kmeans: {
    what: "Verdiğiniz noktalar ve başlangıç merkezleriyle k-ortalamaları yineleme yineleme yürütür: her yinelemede uzaklık kareleri tablosu, atama, yeni merkezler ve SSE.",
    tryit: ["Varsayılan veri derste çözülen örnektir. “Sonraki yineleme” düğmesiyle ilerleyin ve 2. yinelemede C'nin ikinci kümeye geçtiğini görün.", "Merkezleri “3 4” ve “4.5 5” yapın: Problem 1(a).", "Kendi noktalarınızı ve merkezlerinizi yazın; tek boyutlu veri de olur."],
    see: "SSE her yinelemede azalır ya da aynı kalır; atamalar değişmeyince algoritma durur. Kötü başlangıç daha çok yineleme gerektirir.",
  },
  linkage: {
    what: "Bir uzaklık matrisinden birleştirici hiyerarşik kümeleme yapar; her birleşmeyi ve güncellenen uzaklıkları yazar, dendrogramı çizer.",
    tryit: ["Varsayılan matris derste çözülen 5 noktadır: tekil bağlantıda yükseklikler 1.00, 1.12, 1.58, 3.20.", "Bağlantıyı “tam” yapın: 2.12 ve 6.36 olur.", "Problem 2'nin matrisini yazın."],
    see: "Tam bağlantı en uzak çifte, tekil bağlantı en yakın çifte bakar; birleşme sırası çoğu zaman aynı kalır, yükseklikler değişir.",
  },
  nbayes: {
    what: "Etiketli metinlerden önsel ve Laplace düzeltmeli kelime olasılıklarını çıkarıp yeni bir metnin sınıf olasılıklarını adım adım hesaplar.",
    tryit: ["Varsayılan örnek derste çözülendir: sonuç ekonomi (0.719).", "Test metnini “gol maç” yapın.", "Problem 3'ün üç sınıflı verisini yazın (olumlu, olumsuz, nötr)."],
    see: "Önsel olasılık ve tek bir güçlü kelime kararı değiştirebilir; Laplace düzeltmesi görülmemiş kelimelerin çarpımı sıfırlamasını önler.",
  },
  qlearn: {
    what: "Tek bir Q-öğrenme güncellemesini dört adımda hesaplar: en iyi sonraki değer, hedef, fark ve yeni Q.",
    tryit: ["Varsayılan değerlerde sonucun 3.3 olduğunu görün.", "“s′ son durum” kutusunu işaretleyin: hedef yalnız ödül olur.", "α'yı 1 yapın: yeni değer doğrudan hedefe eşit olur."],
    see: "α, eski tahminin hedefe ne kadar yaklaştırılacağını belirler; γ, gelecekteki değerin ne kadar önemsendiğini.",
  },
  valueiter: {
    what: "Düz bir koridorda değer yinelemesini çalıştırır: her yinelemede her karenin değeri, en iyi eylemin ödülü artı varılan karenin indirimli değeridir.",
    tryit: ["Varsayılan ayarlarla değerlerin (6.2, 8, 10) olduğunu görün.", "γ'yı 0.5 yapın: uzaktaki kareler hedefi çok daha az önemser.", "Adım ödülünü 0 yapın: değerler yalnız γ ile küçülür."],
    see: "Hedefin değeri her yinelemede bir kare geriye yayılır; değerler değişmeyi bırakınca en iyi politika okunur.",
  },
  attention: {
    what: "Q, K ve V matrislerinden dikkat ağırlıklarını ve çıktıları hesaplar; seçtiğiniz satır için skor, ölçekleme, softmax ve ağırlıklı toplamı adım adım yazar.",
    tryit: ["Varsayılan değerler sayfadaki elle örnektir: 3. satırın ağırlıklarının 0.248, 0.248, 0.503 çıktığını görün.", "Q'nun ilk satırını 2 0 yapın: ağırlıklar nasıl keskinleşiyor?", "Nedensel maskeyi açın ve 2. satıra bakın: üçüncü kelimenin ağırlığı 0 oluyor."],
    see: "Her satırın ağırlıkları toplamı 1'dir ve çıktı, değer vektörlerinin bu ağırlıklarla karışımıdır. Sorgu büyüdükçe dağılım tek bir kelimeye yığılır.",
  },
  cosine: {
    what: "Yazdığınız vektörlerin her çifti için iç çarpımı, uzunlukları, kosinüs benzerliğini ve Öklid uzaklığını hesaplar; en benzer çiftin hesabını adım adım gösterir.",
    tryit: ["Varsayılan kedi, köpek, borsa örneğinde en benzer çiftin kedi ve köpek olduğunu görün.", "Yeni bir satır ekleyin: “kedi2: 4 2 0”. Kedi ile kosinüsü 1, Öklid uzaklığı ise büyük çıkar."],
    see: "Kosinüs yalnız yöne bakar, Öklid uzaklığı uzunluk farkını da sayar; metin karşılaştırmada kosinüsün tercih edilmesinin nedeni budur.",
  },
  rnnparams: {
    what: "Girdi ve gizli boyuttan yalın RNN, LSTM ve GRU katmanlarının parametre sayısını formülle adım adım hesaplar.",
    tryit: ["Varsayılan d = 4, h = 3 için 24, 96 ve 72 sonuçlarını okuyun.", "d = 128, h = 256 yazın: sayfadaki Problem 4'ün cevabı (394,240 ve 295,680)."],
    see: "Her kapı d + h uzunluğunda bir vektöre bakar; LSTM dört, GRU üç grup taşıdığı için GRU her zaman %25 daha küçüktür.",
  },
  w2v: {
    what: "Bir cümle ve pencere boyu için bütün skip-gram çiftlerini ve CBOW örneklerini listeler, toplam çift sayısını bulur.",
    tryit: ["Pencereyi 1 yapın: 7 kelimeden 12 çift çıkar (geçmiş finaldeki “2-gram” sorusu).", "Kendi 6 kelimelik cümlenizi yazın ve çiftleri önce kâğıtta sayın."],
    see: "Cümlenin uçlarındaki kelimelerin daha az komşusu vardır; toplam, her kelimenin komşu sayılarının toplamıdır.",
  },
  lstmstep: {
    what: "Kapı değerleri verilmiş bir LSTM hücresinde yeni belleği (cₜ) ve yeni gizli durumu (hₜ) adım adım hesaplar.",
    tryit: ["Unutma kapısını 0 yapın: eski bellek tamamen silinir.", "Girdi kapısını 0 yapın: belleğe hiçbir şey yazılmaz.", "Çıktı kapısını 0 yapın: bellek korunur ama dışarıya hiçbir şey verilmez."],
    see: "Bellek çarpılarak değil toplanarak güncellenir; kapılar yalnız ne kadarının kalacağını ve ne kadarının ekleneceğini ayarlar.",
  },
  hypspace: {
    what: "Her özniteliğin kaç değer alabildiğini yazınca kaç farklı örnek (gün), kaç farklı hipotez ve kaç olası kavram olduğunu hesaplar.",
    tryit: ["Varsayılan EnjoySport değerlerini (3 2 2 2 2 2) okuyun: 96 gün, 973 hipotez.", "Sona bir “2” daha ekleyin (yeni öznitelik): sayılar nasıl büyüyor?"],
    see: "Hipotez sayısı (VE'li dilin ifade edebildikleri), olası kavram sayısının (2^gün) yanında çok küçüktür: dili seçmek bir varsayımdır (tümevarımsal yanlılık).",
  },
  finds: {
    what: "Find-S algoritmasını örnek örnek izler: en özel hipotezden başlar, her pozitif örnekte uymayan kısıtı “?” yapar.",
    tryit: ["Tablodaki 3. satırın (Hayır) hipotezi değiştirmediğine dikkat edin.", "Bir satırın sonunu Evet yapın ya da bir değeri değiştirin: hangi kısıt “?” oluyor?"],
    see: "Find-S yalnız pozitif örneklerden öğrenir; sonuç, verideki pozitiflerin hepsini kapsayan en dar VE'li kuraldır.",
  },
  polyfit: {
    what: "10 gürültülü noktaya farklı derecelerde polinom uydurur. Solda eğri, sağda eğitim ve test hatası.",
    tryit: ["Dereceyi 0'dan 9'a kadar tek tek kaydırın ve iki hatayı izleyin.", "M = 9'da λ'yı 0.01 yapın: eğri sakinleşiyor mu?"],
    see: "Eğitim hatası derece arttıkça hep düşer; test hatası önce düşer, sonra (aşırı uyumla) yükselir. En iyi model test hatasının en düşük olduğu yerdedir.",
  },
  scaling: {
    what: "Bir sayı dizisini min-max ve z-score ile ölçekler; sınavdaki ara sütunları (x − μ, (x − μ)²) da gösterir.",
    tryit: ["Diziye 100 gibi uç bir değer ekleyin: min-max değerleri nasıl sıkışıyor?", "Test değeri kutusuna bir sayı yazın: eğitimin min, max, μ ve σ'sı kullanılıyor."],
    see: "Tek bir uç değer min-max'ı bozar; z-score daha dayanıklıdır. Test verisi her zaman eğitimin parametreleriyle dönüştürülür.",
  },
  confusion: {
    what: "Gerçek ve tahmin dizilerinden her örneği TP/FN/FP/TN diye etiketler, 2×2 matrisi kurar ve bütün ölçütleri formülleriyle hesaplar.",
    tryit: ["Tahmin dizisinde bir 0'ı 1 yapın: hangi kutu değişti, precision mı recall mı etkilendi?", "Girdi türünü “sayılar” yapıp 4 sayıyı doğrudan girin."],
    see: "FP artarsa precision düşer, FN artarsa recall düşer. Accuracy ikisini birden gizleyebilir.",
  },
  threshplay: {
    what: "Bir modelin 12 örneğe verdiği skorlar ve gerçek sınıflar. Eşiği kaydırınca hangi örneklere “pozitif” dendiği, karmaşıklık matrisi, ölçütler ve ROC eğrisindeki nokta birlikte değişir.",
    tryit: ["Eşiği en yükseğe çekin: hiç pozitif yok, precision tanımsız, recall 0.", "Eşiği yavaş yavaş düşürün: her + geçişte ROC noktası yukarı, her − geçişte sağa gider.", "Precision ile recall'un ters yönde hareket ettiği aralığı bulun."],
    see: "Eşik bir takastır: düşük eşik daha çok yakalar (recall ↑) ama daha çok yanlış alarm verir (precision ↓). ROC eğrisi bütün eşiklerin özeti, AUC tek sayılık özeti.",
  },
  roc: {
    what: "Skora göre sıralı + / − dizisinden ROC tablosunu, eğrisini ve AUC'yi (çift sayarak) çıkarır.",
    tryit: ["Diziyi hepsi önce + sonra − olacak şekilde yazın: AUC kaç?", "Sırayı tersine çevirin: AUC ne oldu?"],
    see: "Pozitifler ne kadar öndeyse eğri sol üst köşeye o kadar yaklaşır; kusursuz sıralama AUC = 1, rastgele 0.5.",
  },
  regmetrics: {
    what: "Gerçek ve tahmin değerlerinden hata tablosunu ve MSE, RMSE, MAE, R²'yi hesaplar.",
    tryit: ["Bir tahmini 5 birim kaydırın: MSE mi MAE mi daha çok arttı?"],
    see: "Kare aldığı için MSE tek büyük hatadan çok etkilenir; MAE doğrusal artar.",
  },
  pca: {
    what: "2B noktalarda PCA'yı elle yapılan sırayla gösterir: merkezleme, kovaryans, özdeğerler, PC1 yönü ve açıklanan varyans. Grafikte kesikli çizgi PC1.",
    tryit: ["Noktaları neredeyse bir doğru üzerine dizin: PC1'in payı %100'e yaklaşıyor mu?", "Noktaları bir kare gibi dağıtın: iki bileşen eşit mi?"],
    see: "Veri bir yönde uzanıyorsa o yön PC1 olur ve varyansın çoğunu taşır; o zaman tek boyuta inmek az bilgi kaybettirir.",
  },
  knn: {
    what: "Mavi daireler + sınıfı, kırmızı kareler − sınıfı, sarı elmas sorgu (q). q'ya en yakın k nokta halkalanır ve q'ya çizgiyle bağlanır; sağda uzaklık hesapları ve oylama var.",
    tryit: ["q'yu sürükleyip iki sınıfın arasında gezdirin: karar nerede değişiyor?", "k kaydırıcısını 1'den 7'ye çekin: aynı q için karar değişiyor mu?", "Manhattan'a geçin: komşuların sırası değişiyor mu?"],
    see: "Küçük k tek bir komşuya teslim olur (gürültüye duyarlı), büyük k uzaktaki noktaları da sayar. k, kNN'nin esneklik düğmesidir.",
  },
  loo: {
    what: "Doğrulama kümesi yokken k seçmek için: her nokta sırayla dışarıda bırakılır, kalanlarla tahmin edilir, doğruluk sayılır (birini dışarıda bırak, LOO).",
    tryit: ["Tablodaki “yanlış” işaretli satırlara bakın: hangi noktalar yanlış tahmin ediliyor, neden?", "Denenecek k'lara 5 ekleyin."],
    see: "Eğitim doğruluğu (k = 1'de hep %100) yanıltıcıdır; LOO dürüst bir tahmindir ve en iyi k'yı gösterir.",
  },
  lsq: {
    what: "Tek değişkenli en küçük kareleri sınav tablosu gibi sütun sütun kurar ve doğruyu çizer.",
    tryit: ["Bir y değerini çok büyütün (aykırı nokta): eğim ne kadar değişiyor?"],
    see: "Doğru her zaman (x̄, ȳ)'den geçer ve artıkların toplamı 0'dır; tek bir aykırı nokta doğruyu kendine çekebilir.",
  },
  gdplay: {
    what: "Basit bir kayıp eğrisi L(w) üzerinde gradyan inişini adım adım çizer. Kırmızı noktalar w'nin her adımdaki yeri.",
    tryit: ["η = 0.2 ile “Bir adım”a birkaç kez basın: adımlar nasıl küçülüyor?", "η'yı 0.9 yapın: iki yana savrulma; 1.06 yapın: ıraksama."],
    see: "Her adım eğimin tersine gider; eğim minimumda 0 olduğu için adımlar kendiliğinden küçülür. η çok büyükse minimumu aşar.",
  },
  gd: {
    what: "Aynı gradyan inişini sınavdaki gibi tablo hâlinde yazar (ŷ = w·x, verilen noktalar).",
    tryit: ["η'yı 1 yapıp ıraksamayı tabloda görün."],
    see: "Her satırda: eğimi hesapla, w − η·eğim ile yeni w'yi bul.",
  },
  lineplay: {
    what: "Bir doğrusal sınıflandırıcının ağırlıklarını (w₁, w₂) ve kesişimini (b) elle ayarlıyorsunuz. Renkli bölgeler modelin + ve − dediği taraflar, ok w vektörü, çarpılı noktalar yanlış sınıflananlar.",
    tryit: ["Yalnız b'yi değiştirin: doğru kendine paralel kayıyor.", "Yalnız w₁ ya da w₂'yi değiştirin: doğru dönüyor.", "Görev: bütün çarpıları yok edin."],
    see: "w doğruya diktir ve + tarafı gösterir; b sınırı kaydırır. Her noktanın z = w·x + b değeri hem tarafını (işaret) hem uzaklığını (büyüklük) söyler.",
  },
  gates: {
    what: "Tek bir nöronun (z = w₁x₁ + w₂x₂ + b ≥ 0 ise çıktı 1) hangi mantık kapısını hesapladığını gösterir.",
    tryit: ["AND, OR, NAND düğmelerine basıp ağırlıkları inceleyin.", "XOR'u (0110) veren bir w, b bulmaya çalışın."],
    see: "AND/OR/NAND tek doğruyla ayrılır; XOR ayrılmaz: bu yüzden gizli katman gerekir.",
  },
  sigplay: {
    what: "Skor z'yi kaydırınca sigmoid'in verdiği olasılığı ve iki durumdaki log-loss'u gösterir.",
    tryit: ["z = 0: p = 0.5 ve iki kayıp da 0.693.", "z = 4'e çekin ve y = 0 kaybına bakın."],
    see: "Model doğru sınıfa yüksek olasılık verirse kayıp küçük kalır; emin olup yanılırsa kayıp çok büyür.",
  },
  logstep: {
    what: "Tek bir örnek üzerinde lojistik regresyonun bir gradyan adımını sınav sırasıyla hesaplar: z, p, kayıp, gradyan, yeni w ve b, yeni p.",
    tryit: ["y'yi 0 yapın: ağırlıklar bu sefer hangi yöne değişiyor?", "η'yı büyütün: kayıp hâlâ düşüyor mu?"],
    see: "Adım her zaman doğru sınıfın olasılığını artırır (kayıp düşer); düşmüyorsa η çok büyüktür ya da işaret yanlıştır.",
  },
  perceptron: {
    what: "Perceptron'u örnek örnek oynatır. Halkalı nokta şu an işlenen örnek, kesikli gri çizgi bir önceki sınır, çarpılı noktalar şu an yanlış sınıflananlar; üstteki kutu her adımda ne olduğunu ve nedenini anlatır.",
    tryit: ["“İleri” ile adım adım gidin ve her güncellemede doğrunun nasıl döndüğünü izleyin.", "Bir noktayı sürükleyip veriyi ayrılamaz yapın: algoritma hiç durmuyor.", "η'yı değiştirin: doğru ne kadar hızlı dönüyor?"],
    see: "Yalnız yanlış sınıflanan örnekler değişikliğe yol açar; her güncelleme sınırı o örneğin doğru tarafa geçeceği yöne çevirir. Ayrılabilir veride sonunda hatasız bir tur gelir.",
  },
  softmax: {
    what: "Sınıf skorlarını olasılıklara çevirir ve çapraz entropi kaybını hesaplar.",
    tryit: ["Bir skoru 3 artırın: olasılıklar nasıl yeniden dağılıyor?"],
    see: "Olasılıklar her zaman toplamı 1 olacak şekilde paylaşılır; en büyük skor en büyük payı alır.",
  },
  entplay: {
    what: "Bir düğümdeki Evet/Hayır sayılarını değiştirdikçe entropi ve Gini'nin hesabını ve eğrideki yerini gösterir.",
    tryit: ["Sayıları eşitleyin (örn. 4 ve 4): entropi 1.", "Birini 0 yapın: entropi 0 (saf düğüm)."],
    see: "Entropi karışıklığın ölçüsüdür: en çok yarı yarıyada, hiç saf düğümde. Ağaç her bölmede bu karışıklığı en çok azaltan soruyu seçer.",
  },
  id3: {
    what: "Tablodaki veriden ID3 ağacını kurar. Önce kökü tahmin etmenizi ister, sonra her seviyede bütün adayların kazanç tablosunu açar.",
    tryit: ["Tahmininizi seçin ve kazanç tablosunda neden doğru/yanlış olduğuna bakın.", "“Sonraki seviye” ile ağacın nasıl derinleştiğini izleyin.", "Ölçütü Gini ya da kazanç oranı yapın: kök değişiyor mu?"],
    see: "Kök, dallarını en saf yapan özniteliktir (en büyük kazanç). Saf dallar hemen yaprak olur; karışık dallarda aynı hesap kalan özniteliklerle tekrarlanır.",
  },
  threshold: {
    what: "Sayısal bir öznitelik için bütün aday eşikleri (ardışık değerlerin ortaları) ve her birinin kazancını hesaplar.",
    tryit: ["“Sınıf değişiyor mu?” sütununa bakın: en iyi eşik hep “evet” olanlardan biri mi?"],
    see: "Sınıfın değişmediği yere eşik koymak kazanç getirmez; sınavda yalnız sınıfın değiştiği orta noktaları denemek yeter.",
  },
  regtree: {
    what: "Regresyon ağacında bir bölmenin SSE'yi (kareler toplamını) ne kadar azalttığını hesaplar.",
    tryit: ["y değerlerini iki grup belirgin olacak şekilde değiştirin."],
    see: "En iyi bölme, iki tarafı kendi içinde en tutarlı yapan (SSE'yi en çok düşüren) eşiktir.",
  },
  vote: {
    what: "Bağımsız n modelin her biri p olasılıkla doğruysa çoğunluk oyunun hata olasılığını hesaplar.",
    tryit: ["p = 0.8 iken n'yi 1, 3, 5'e çıkarın.", "p'yi 0.45 yapın: kalabalık bu sefer daha mı kötü?"],
    see: "Modeller %50'den iyi ve bağımsızsa çoğunluk tek modelden iyidir. Gerçekte modeller benzer hatalar yaptığı için kazanç daha küçüktür.",
  },
  bootstrap: {
    what: "Yerine koyarak n çekilişte belirli bir örneğin hiç seçilmeme olasılığını verir.",
    tryit: ["n'yi 4, 10, 1000 yapın: değer nereye yaklaşıyor?"],
    see: "≈ %37 torba dışında kalır; bu örnekler o ağaç için bedava test verisidir.",
  },
  adaboost: {
    what: "AdaBoost'u tur tur oynatır. Noktaların büyüklüğü ağırlıklarıdır; seçilen kütüğün sınırı çizgiyle, yanlış bildiği noktalar çarpıyla gösterilir.",
    tryit: ["“Sonraki tur”a basın ve yanlış bilinen noktanın nasıl büyüdüğünü izleyin.", "Her turda seçilen kütüğün neden o olduğunu (ağırlıklı hata) okuyun."],
    see: "Her tur, önceki turların yanlış bildiği noktalara ağırlık verir; sonunda zayıf kütüklerin ağırlıklı oyu bütün noktaları doğru bilebilir.",
  },
  gboost: {
    what: "Gradyan artırmanın her turunda kalıntıları, kalıntılara uydurulan kütüğü ve güncellenen tahmini tablo hâlinde gösterir.",
    tryit: ["η'yı 1 yapın: ikinci tur bir şey ekleyebiliyor mu?"],
    see: "Her tur, o ana kadarki hatanın (kalıntının) bir kısmını düzeltir.",
  },
  svmpoint: {
    what: "Verilen w, b için marjı ve her noktanın sınıra göre konumunu (y·f, menteşe kaybı) hesaplar.",
    tryit: ["Bir noktayı sınıra yaklaştırın: y·f 1'in altına inince menteşe kaybı başlıyor."],
    see: "y·f ≥ 1: sokağın dışında, kayıp 0. 0 < y·f < 1: sokağın içinde. y·f < 0: yanlış tarafta.",
  },
  svmsteps: {
    what: "Yalnızca noktalar verildiğinde SVM'yi elle çözme yöntemini adım adım uygular: en yakın zıt çift, o çiftle çözüm, kontrol, koşulu bozan noktayı ekleme ve yeniden çözme. Her adım şekle çizilir.",
    tryit: ["“Tek çift yeter” örneğinde kontrol adımında hiçbir nokta koşulu bozmuyor mu?", "Bir noktayı sınıra doğru sürükleyin: ne zaman eklenmesi gerekiyor?"],
    see: "Destek vektörlerini tahmin etmek gerekmez: en yakın çiftten başlayıp koşulu bozan noktaları eklemek doğru çözüme götürür.",
  },
  hardsvm: {
    what: "Noktalar için en geniş sokağı (sert marjlı SVM) hesaplar. Düz çizgi karar sınırı, kesikli çizgiler sokağın kenarları, halkalı (DV) noktalar destek vektörleri.",
    tryit: ["Destek vektörü olmayan bir noktayı sürükleyin: sokak değişmiyor.", "Bir destek vektörünü sürükleyin: sokak hemen değişiyor.", "Bir noktayı karşı sınıfın içine götürün: çözüm kayboluyor."],
    see: "SVM'nin çözümü yalnız destek vektörlerine bağlıdır. Sınavdaki hesap: destek vektörlerini seç, her biri için w·x + b = ±1 yaz, çöz.",
  },
  softsvm: {
    what: "İki aday sınırı yumuşak marj amacıyla (½‖w‖² + C·Σξ) karşılaştırır.",
    tryit: ["C değerlerine 0.1 ve 100 ekleyin: hangi aday ne zaman kazanıyor?"],
    see: "Küçük C geniş marjı tercih eder (birkaç ihlal olur), büyük C ihlalsizliği (dar marj).",
  },
  kernel: {
    what: "İki nokta için doğrusal, polinom ve RBF çekirdek değerlerini hesaplar.",
    tryit: ["γ'yı büyütün: RBF benzerliği ne kadar hızlı düşüyor?"],
    see: "Çekirdek, iki noktanın yüksek boyutlu bir uzaydaki iç çarpımıdır; o uzaya hiç gitmeden hesaplanır.",
  },
  hyper: {
    what: "Her satır için yanlılık, varyans ve aşırı uyum riskinin nasıl değiştiğini seçip denetleyin.",
    tryit: ["Önce kuralı hatırlayın: esneklik artarsa yanlılık ↓, varyans ↑."],
    see: "Kırmızı satırların “neden” sütununu okuyun: sınavda tek cümlelik gerekçe istenir.",
  },
  drill: {
    what: "Seçtiğiniz türden rastgele bir sınav sorusu üretir; cevaplarınızı denetler ve çözümü gösterir.",
    tryit: ["Önce kendi başınıza çözün, sonra “Denetle”.", "Kırmızı kutu varsa çözümü açmadan bir kez daha deneyin."],
    see: "Her soru bir numarayla tekrar üretilebilir; aynı türden 3 soruyu üst üste doğru yaptıysanız o konu hazır.",
  },
};

/** The same boxes in English, for the English pages. A widget without an entry here shows no guide there. */
export const GUIDE_EN = {
  conv1step: {
    what: "This tool slides the filter over the signal position by position; you can change the padding (none, zero, edge repeat) and the stride. Below, the signal and the output are drawn on the same chart.",
    tryit: ["Use “next position” and watch the first three cells come out as 3, 0, 0.", "Set the ends to “zero padding”: the first cell becomes 7/3 and the output grows to length 10.", "Choose the “step signal” and switch between the box and the difference filters."],
    see: "A low-pass filter suppresses sudden changes, and a high-pass filter keeps only the changes; a stride of 2 roughly halves the output.",
  },
  poolstep: {
    what: "This tool splits the image into blocks and takes the largest value or the average of each block; the current block and the output cell are highlighted together.",
    tryit: ["See that max pooling gives [[2, 3], [2, 2]].", "Switch to the average.", "Move the 2 in the top-left block by one cell, keeping it inside the block: does the output change?"],
    see: "Pooling has no parameters and shrinks the size; small shifts inside a block do not change the output.",
  },
  template: {
    what: "You draw your own image (6×6, by clicking pixels) and your own filter (by clicking cells, any size); the dot product of the filter at every position comes out as a coloured feature map.",
    tryit: ["On the letter X, compare the “\\” and “/” diagonal filters: where is the response strong?", "Shift the image with the arrow buttons: the map shifts too, while the filter stays the same.", "Choose the 3×3 vertical edge filter and draw an edge of your own."],
    see: "A filter is a small template that finds the pattern resembling it; since the same few weights are used at every position, there are few parameters, and the pattern is found wherever it moves.",
  },
  cnnstack: {
    what: "This tool draws a CNN whose layers you write line by line (or add with the buttons): the output of every layer becomes a block whose height shows the spatial size and whose depth shows the number of channels; below is a table of sizes and parameters.",
    tryit: ["In SmallCNN, see that the total is 25,578 and that 80% of the parameters sit in the last fully connected layer.", "Add a 2×2 pooling layer and watch how it lowers the parameters of the fully connected layer.", "Choose the version without pooling (like an MLP) and compare the totals."],
    see: "As CNNs go deeper, they increase the number of channels and shrink the spatial size; the parameters are mostly collected not in the filters but in the last fully connected layer.",
  },
  convstep: {
    what: "This tool slides the filter over the image position by position: the yellow window, the filter and the output cell being filled are shown together, and the sum of products of every cell is written out.",
    tryit: ["Use “next” to visit the four positions and see that the output is 0, 2, −1, −1.", "Set the padding to 1: a grey border of zeros appears and the output becomes 4×4.", "Set the stride to 2: see that the window jumps by two and that some positions are never visited."],
    see: "The output size formula counts the number of positions where the window fits; as the stride grows, the number of positions falls.",
  },
  attnplay: {
    what: "On a plane holding the keys you wrote (at most four), you move the query vector by clicking; the attention weights change at once in the bars and in the sizes of the points.",
    tryit: ["Bring the query to the direction (1, 0): “cat” and “on” gain weight.", "Lengthen the query with the slider: the weight piles up on a single key.", "Turn off the √dₖ box: for the same query the distribution becomes sharper."],
    see: "Attention is a soft lookup that gives more weight to the keys most similar to the query; the larger the scale, the “harder” the lookup becomes.",
  },
  qcorridor: {
    what: "This tool trains an agent that behaves ε-greedily in a corridor, step by step or episode by episode, and writes out the Q update made at every step. You can freely change the number of cells, the rewards, α, γ and ε.",
    tryit: ["Press “one step” a few times: in the first episode only the cell next to the goal gets a positive value.", "Press “20 episodes”: the values approach 4.58, 6.2, 8 and 10, and the arrows point right.", "Set ε to 0 and reset: what happens if the agent never explores?"],
    see: "The reward spreads backwards from the goal by one or two cells per episode; Q-learning learns the best values even while it explores.",
  },
  kmeans: {
    what: "This tool runs k-means iteration by iteration with the points and the starting centres you give: in every iteration it shows the table of squared distances, the assignment, the new centres and the SSE.",
    tryit: ["The default data is the example solved in class. Step forward with “Next iteration” and see that C moves to the second cluster in iteration 2.", "Set the centres to “3 4” and “4.5 5”: this is Problem 1(a).", "Write your own points and centres; one-dimensional data also works."],
    see: "The SSE decreases or stays the same in every iteration; when the assignments stop changing, the algorithm stops. A bad start needs more iterations.",
  },
  linkage: {
    what: "This tool performs agglomerative hierarchical clustering from a distance matrix; it writes out every merge and the updated distances, and draws the dendrogram.",
    tryit: ["The default matrix holds the 5 points solved in class: with single linkage the heights are 1.00, 1.12, 1.58 and 3.20.", "Switch to complete linkage: the heights become 2.12 and 6.36.", "Write the matrix of Problem 2."],
    see: "Complete linkage looks at the farthest pair and single linkage at the closest pair; the order of merges often stays the same, while the heights change.",
  },
  nbayes: {
    what: "From labelled texts, this tool extracts the priors and the Laplace-smoothed word probabilities and computes the class probabilities of a new text step by step.",
    tryit: ["The default example is the one solved in class: the result is economy (0.719).", "Change the test text to “goal match”.", "Write the three-class data of Problem 3 (positive, negative, neutral)."],
    see: "The prior and a single strong word can change the decision; Laplace smoothing keeps unseen words from making the product zero.",
  },
  qlearn: {
    what: "This tool computes a single Q-learning update in four steps: the best next value, the target, the difference and the new Q.",
    tryit: ["See that the result is 3.3 with the default values.", "Tick the terminal-state box for s′: the target becomes the reward alone.", "Set α to 1: the new value becomes exactly the target."],
    see: "α decides how far the old estimate is moved towards the target; γ decides how much the future value counts.",
  },
  valueiter: {
    what: "This tool runs value iteration in a straight corridor: in every iteration the value of every cell is the reward of the best action plus the discounted value of the cell it reaches.",
    tryit: ["With the default settings, see that the values are (6.2, 8, 10).", "Set γ to 0.5: distant cells care much less about the goal.", "Set the step reward to 0: the values shrink only through γ."],
    see: "The value of the goal spreads one cell backwards in every iteration; when the values stop changing, the best policy can be read off.",
  },
  attention: {
    what: "This tool computes the attention weights and the outputs from the matrices Q, K and V; for the row you choose, it writes out the scores, the scaling, the softmax and the weighted sum step by step.",
    tryit: ["The default values are the worked example on the page: see that the weights of row 3 come out as 0.248, 0.248 and 0.503.", "Change the first row of Q to 2 0: how do the weights sharpen?", "Turn on the causal mask and look at row 2: the weight of the third word becomes 0."],
    see: "The weights of every row sum to 1, and the output is a mixture of the value vectors with these weights. As the query grows, the distribution piles up on a single word.",
  },
  cosine: {
    what: "For every pair of the vectors you write, this tool computes the dot product, the lengths, the cosine similarity and the Euclidean distance; it shows the computation for the most similar pair step by step.",
    tryit: ["In the default example (cat, dog, stocks), see that the most similar pair is cat and dog.", "Add a new line, “cat2: 4 2 0”. Its cosine with cat is 1, while its Euclidean distance is large."],
    see: "The cosine looks only at the direction, while the Euclidean distance also counts the difference in length; this is why the cosine is preferred for comparing texts.",
  },
  rnnparams: {
    what: "From the input and hidden sizes, this tool computes the number of parameters of plain RNN, LSTM and GRU layers step by step with the formula.",
    tryit: ["For the default d = 4, h = 3, read the results 24, 96 and 72.", "Enter d = 128, h = 256: this is the answer to Problem 4 on the page (394,240 and 295,680)."],
    see: "Every gate looks at a vector of length d + h; since the LSTM has four groups and the GRU three, the GRU is always 25% smaller.",
  },
  w2v: {
    what: "For a sentence and a window size, this tool lists all skip-gram pairs and CBOW examples and finds the total number of pairs.",
    tryit: ["Set the window to 1: 7 words give 12 pairs (the “2-gram” question of a past final).", "Write a sentence of your own with 6 words and count the pairs on paper first."],
    see: "The words at the ends of the sentence have fewer neighbours; the total is the sum of the neighbour counts of all words.",
  },
  lstmstep: {
    what: "In an LSTM cell whose gate values are given, this tool computes the new memory (cₜ) and the new hidden state (hₜ) step by step.",
    tryit: ["Set the forget gate to 0: the old memory is erased completely.", "Set the input gate to 0: nothing is written into the memory.", "Set the output gate to 0: the memory is kept, but nothing is given out."],
    see: "The memory is updated by addition, not by multiplication; the gates only set how much of it stays and how much is added.",
  },
  hypspace: {
    what: "When you write how many values each feature can take, this tool computes how many different examples (days), how many different hypotheses and how many possible concepts there are.",
    tryit: ["Read the default EnjoySport values (3 2 2 2 2 2): 96 days and 973 hypotheses.", "Add one more “2” at the end (a new feature): how do the numbers grow?"],
    see: "The number of hypotheses (what the conjunctive language can express) is very small next to the number of possible concepts (2^days): choosing the language is an assumption (inductive bias).",
  },
  finds: {
    what: "This tool traces the Find-S algorithm example by example: it starts from the most specific hypothesis and, at every positive example, turns each constraint that does not fit into “?”.",
    tryit: ["Notice that row 3 of the table (No) does not change the hypothesis.", "Change the end of a row to Yes, or change a value: which constraint becomes “?”?"],
    see: "Find-S learns only from positive examples; the result is the narrowest conjunctive rule that covers all the positives in the data.",
  },
  polyfit: {
    what: "This tool fits polynomials of different degrees to 10 noisy points. On the left is the curve, and on the right the training and test errors.",
    tryit: ["Move the degree one by one from 0 to 9 and watch the two errors.", "At M = 9, set λ to 0.01: does the curve calm down?"],
    see: "The training error always falls as the degree increases; the test error first falls and then rises (through overfitting). The best model is where the test error is lowest.",
  },
  scaling: {
    what: "This tool scales a list of numbers with min-max and z-score; it also shows the intermediate columns of the exam (x − μ, (x − μ)²).",
    tryit: ["Add an extreme value such as 100 to the list: how do the min-max values get squeezed?", "Write a number in the test value box: the min, max, μ and σ of the training data are used."],
    see: "A single extreme value spoils min-max; the z-score is more robust. Test data is always transformed with the parameters of the training data.",
  },
  confusion: {
    what: "From the lists of true and predicted labels, this tool tags every example as TP/FN/FP/TN, builds the 2×2 matrix and computes all metrics with their formulas.",
    tryit: ["Change a 0 in the prediction list to 1: which cell changed, and was precision or recall affected?", "Switch the input type to numbers and enter the 4 counts directly."],
    see: "If FP increases, precision falls; if FN increases, recall falls. Accuracy can hide both.",
  },
  threshplay: {
    what: "These are the scores a model gave to 12 examples, together with their true classes. When you move the threshold, the examples called “positive”, the confusion matrix, the metrics and the point on the ROC curve change together.",
    tryit: ["Pull the threshold to the top: there are no positives, precision is undefined and recall is 0.", "Lower the threshold slowly: at every + that passes, the ROC point moves up, and at every − it moves right.", "Find the range where precision and recall move in opposite directions."],
    see: "The threshold is a trade-off: a low threshold catches more (recall ↑) but raises more false alarms (precision ↓). The ROC curve summarizes all thresholds, and the AUC is its one-number summary.",
  },
  roc: {
    what: "From the list of + and − sorted by score, this tool builds the ROC table and curve and the AUC (by counting pairs).",
    tryit: ["Write the list with all + first and then all −: what is the AUC?", "Reverse the order: what happened to the AUC?"],
    see: "The further ahead the positives are, the closer the curve gets to the top-left corner; a perfect ranking gives AUC = 1, and a random one 0.5.",
  },
  regmetrics: {
    what: "From the true and predicted values, this tool computes the error table and MSE, RMSE, MAE and R².",
    tryit: ["Shift one prediction by 5 units: did the MSE or the MAE grow more?"],
    see: "Since it squares the errors, the MSE is strongly affected by a single large error; the MAE grows linearly.",
  },
  pca: {
    what: "This tool shows PCA on 2D points in the order it is done by hand: centring, the covariance, the eigenvalues, the direction of PC1 and the explained variance. The dashed line on the chart is PC1.",
    tryit: ["Arrange the points almost on a line: does the share of PC1 approach 100%?", "Spread the points like a square: are the two components equal?"],
    see: "If the data stretches along one direction, that direction becomes PC1 and carries most of the variance; then reducing to one dimension loses little information.",
  },
  knn: {
    what: "Blue circles are the + class, red squares are the − class, and the yellow diamond is the query (q). The k points nearest to q are ringed and joined to q with lines; on the right are the distance computations and the vote.",
    tryit: ["Drag q between the two classes: where does the decision change?", "Move the k slider from 1 to 7: does the decision change for the same q?", "Switch to Manhattan: does the order of the neighbours change?"],
    see: "A small k gives in to a single neighbour (sensitive to noise), while a large k also counts distant points. k is the flexibility knob of kNN.",
  },
  loo: {
    what: "This is for choosing k when there is no validation set: every point is left out in turn, predicted from the rest, and the correct predictions are counted (leave-one-out, LOO).",
    tryit: ["Look at the rows marked “wrong” of the table: which points are predicted wrongly, and why?", "Add 5 to the k values to try."],
    see: "The training accuracy (always 100% at k = 1) is misleading; LOO is an honest estimate and shows the best k.",
  },
  lsq: {
    what: "This tool builds one-variable least squares column by column like an exam table and draws the line.",
    tryit: ["Make one y value very large (an outlier): how much does the slope change?"],
    see: "The line always passes through (x̄, ȳ), and the residuals sum to 0; a single outlier can pull the line towards itself.",
  },
  gdplay: {
    what: "This tool draws gradient descent step by step on a simple loss curve L(w). The red points are the position of w at each step.",
    tryit: ["With η = 0.2, press “One step” a few times: how do the steps shrink?", "Set η to 0.9: it swings from side to side; set it to 1.06: it diverges."],
    see: "Every step goes against the slope; since the slope is 0 at the minimum, the steps shrink by themselves. If η is too large, it overshoots the minimum.",
  },
  gd: {
    what: "This tool writes the same gradient descent as a table, as in the exam (ŷ = w·x, with the given points).",
    tryit: ["Set η to 1 and see the divergence in the table."],
    see: "In every row: compute the slope, then find the new w with w − η·slope.",
  },
  lineplay: {
    what: "You set the weights (w₁, w₂) and the intercept (b) of a linear classifier by hand. The coloured regions are the sides where the model says + and −, the arrow is the vector w, and the crossed points are the misclassified ones.",
    tryit: ["Change only b: the line shifts parallel to itself.", "Change only w₁ or w₂: the line rotates.", "Task: get rid of all the crosses."],
    see: "w is perpendicular to the line and points to the + side; b shifts the boundary. The value z = w·x + b of every point tells both its side (the sign) and its distance (the size).",
  },
  gates: {
    what: "This tool shows which logic gate a single neuron computes (the output is 1 if z = w₁x₁ + w₂x₂ + b ≥ 0).",
    tryit: ["Press the AND, OR and NAND buttons and study the weights.", "Try to find w and b that give XOR (0110)."],
    see: "AND, OR and NAND can be separated by a single line; XOR cannot, which is why a hidden layer is needed.",
  },
  sigplay: {
    what: "When you move the score z, this tool shows the probability given by the sigmoid and the log-loss in both cases.",
    tryit: ["At z = 0, p = 0.5 and both losses are 0.693.", "Pull z to 4 and look at the loss for y = 0."],
    see: "If you give a high probability to the correct class, the loss is small; if you are confident and wrong, the loss becomes very large.",
  },
  logstep: {
    what: "On a single example, this tool computes one gradient step of logistic regression in exam order: z, p, the loss, the gradient, the new w and b, and the new p.",
    tryit: ["Set y to 0: in which direction do the weights change this time?", "Increase η: does the loss still fall?"],
    see: "The step always increases the probability of the correct class (the loss falls); if it does not, η is too large or a sign is wrong.",
  },
  perceptron: {
    what: "This tool plays the perceptron example by example. The ringed point is the example being processed, the dashed grey line is the previous boundary, and the crossed points are the ones currently misclassified; the box at the top explains what happens at every step and why.",
    tryit: ["Go step by step with “Next” and watch how the line turns at every update.", "Drag a point to make the data inseparable: the algorithm never stops.", "Change η: how fast does the line turn?"],
    see: "Only misclassified examples cause a change; every update turns the boundary in the direction that brings that example to the correct side. On separable data an error-free pass eventually comes.",
  },
  softmax: {
    what: "This tool turns class scores into probabilities and computes the cross-entropy loss.",
    tryit: ["Increase one score by 3: how are the probabilities redistributed?"],
    see: "The probabilities are always shared so that they sum to 1; the largest score gets the largest share.",
  },
  entplay: {
    what: "As you change the numbers of Yes and No in a node, this tool shows the computation of the entropy and the Gini index and their place on the curve.",
    tryit: ["Make the numbers equal (for example 4 and 4): the entropy is 1.", "Set one of them to 0: the entropy is 0 (a pure node)."],
    see: "Entropy is a measure of mixing: it is largest at half and half and zero in a pure node. At every split the tree chooses the question that reduces this mixing the most.",
  },
  id3: {
    what: "This tool builds the ID3 tree from the data in the table. First it asks you to guess the root, and then at every level it opens the gain table of all candidates.",
    tryit: ["Choose your guess and look at the gain table to see why it is right or wrong.", "Use the button for the next level and watch how the tree grows deeper.", "Switch the criterion to Gini or to the gain ratio: does the root change?"],
    see: "The root is the feature that makes its branches purest (the largest gain). Pure branches become leaves at once; in mixed branches the same computation is repeated with the remaining features.",
  },
  threshold: {
    what: "For a numerical feature, this tool computes all candidate thresholds (the midpoints of consecutive values) and the gain of each.",
    tryit: ["Look at the column that says whether the class changes: is the best threshold always one of the rows where it does?"],
    see: "Putting a threshold where the class does not change brings no gain; in the exam it is enough to try only the midpoints where the class changes.",
  },
  regtree: {
    what: "In a regression tree, this tool computes how much a split reduces the SSE (the sum of squares).",
    tryit: ["Change the y values so that two groups stand out clearly."],
    see: "The best split is the threshold that makes each side most consistent within itself (the one that lowers the SSE the most).",
  },
  vote: {
    what: "If each of n independent models is correct with probability p, this tool computes the error probability of the majority vote.",
    tryit: ["With p = 0.8, raise n to 1, 3 and 5.", "Set p to 0.45: is the crowd worse this time?"],
    see: "If the models are better than 50% and independent, the majority is better than a single model. In reality the models make similar errors, so the gain is smaller.",
  },
  bootstrap: {
    what: "This tool gives the probability that a given example is never chosen in n draws with replacement.",
    tryit: ["Set n to 4, 10 and 1000: what value does it approach?"],
    see: "About 37% stays out of the bag; these examples are free test data for that tree.",
  },
  adaboost: {
    what: "This tool plays AdaBoost round by round. The size of a point is its weight; the boundary of the chosen stump is shown with a line, and the points it gets wrong are shown with a cross.",
    tryit: ["Press “Next round” and watch how a misclassified point grows.", "In every round, read why the chosen stump is that one (the weighted error)."],
    see: "Every round gives weight to the points the previous rounds got wrong; in the end the weighted vote of weak stumps can get all points right.",
  },
  gboost: {
    what: "For every round of gradient boosting, this tool shows in a table the residuals, the stump fitted to the residuals and the updated prediction.",
    tryit: ["Set η to 1: can the second round add anything?"],
    see: "Every round corrects part of the error (the residual) left so far.",
  },
  svmpoint: {
    what: "For a given w and b, this tool computes the margin and the position of every point relative to the boundary (y·f and the hinge loss).",
    tryit: ["Move a point closer to the boundary: when y·f drops below 1, the hinge loss starts."],
    see: "y·f ≥ 1: outside the street, with loss 0. 0 < y·f < 1: inside the street. y·f < 0: on the wrong side.",
  },
  svmsteps: {
    what: "This tool applies the method for solving an SVM by hand from the points alone, step by step: the closest opposite pair, the solution with that pair, the check, adding the point that breaks the condition, and solving again. Every step is drawn.",
    tryit: ["In the “One pair is enough” example, does any point break the condition at the check step?", "Drag a point towards the boundary: when does it have to be added?"],
    see: "You do not have to guess the support vectors: starting from the closest pair and adding the points that break the condition leads to the right solution.",
  },
  hardsvm: {
    what: "This tool computes the widest street for the points (the hard-margin SVM). The solid line is the decision boundary, the dashed lines are the edges of the street, and the ringed points (SV) are the support vectors.",
    tryit: ["Drag a point that is not a support vector: the street does not change.", "Drag a support vector: the street changes at once.", "Move a point into the other class: the solution disappears."],
    see: "The solution of the SVM depends only on the support vectors. The computation in the exam: choose the support vectors, write w·x + b = ±1 for each, and solve.",
  },
  softsvm: {
    what: "This tool compares two candidate boundaries with the soft-margin objective (½‖w‖² + C·Σξ).",
    tryit: ["Add 0.1 and 100 to the C values: which candidate wins when?"],
    see: "A small C prefers a wide margin (with a few violations), and a large C prefers no violations (a narrow margin).",
  },
  kernel: {
    what: "For two points, this tool computes the values of the linear, polynomial and RBF kernels.",
    tryit: ["Increase γ: how fast does the RBF similarity fall?"],
    see: "A kernel is the dot product of two points in a high-dimensional space; it is computed without ever going to that space.",
  },
  hyper: {
    what: "For every row, choose how the bias, the variance and the risk of overfitting change, and check your answer.",
    tryit: ["First recall the rule: if the flexibility increases, the bias goes ↓ and the variance goes ↑."],
    see: "Read the “why” column of the red rows: the exam asks for a one-sentence justification.",
  },
  drill: {
    what: "This tool generates a random exam question of the type you choose; it checks your answers and shows the solution.",
    tryit: ["First solve it on your own, then press “Check”.", "If there is a red box, try once more before opening the solution."],
    see: "Every question can be regenerated from its number; if you got 3 questions of the same type right in a row, that topic is ready.",
  },
};

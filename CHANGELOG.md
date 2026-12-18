# Değişiklikler

## 0.8.0 · 2026-12-18
- Hızlı arama (`Ctrl+K` veya `/` veya üst çubuktaki Ara düğmesi): 425 ders, 60 sembol, 16 cümle, tarih olayları ve laboratuvar araçları arasında Türkçe uyumlu anlık arama.
- İlerleme panosu (`#/ilerleme`) ve Defterim (`#/defter`): 12 haftalık çalışma ısı haritası, testlerden gelen zayıf konular, "bugün şuradan devam et" önerisi ve bitirilen derslerin kural/formül defteri.
- Görünüm ve ses: Ayarlar'da Koyu / Kâğıt (açık) tema, Rahat / Büyük yazı boyutu ve isteğe bağlı Web Audio ses efektleri.
- Karalama tahtası: Ders, Pratik, Tekrar ve Test ekranlarında tahta üzerinde renkli kalem, silgi ve geri al destekli karalama katmanı.
- Matematiğin dili stüdyosu genişledi: bilgi kartlarında 3B çevirme, aralıklı tekrar (SRS kutu sistemi) ve tarih/ders bağlantıları; yeni **Formül kur** (taşlarla formül yazma) ve **60 sn Sembol Avı / Zihinden İşlem** hız oyunu.
- Keşfet Laboratuvarı (`#/lab`): canlı fonksiyon grafik çizici (türev teğeti ve integral alanı ile), sürüklenebilir üçgen ve birim çember, Monte Carlo π ve iki zar olasılık deneyi, Eratosthenes kalburu, asal çarpan ayrıştırma ve taban çevirici.
- Pratikte seri rozeti (`3× seri!`) ve ders bitiminde kutlama geri bildirimi.

## 0.7.0 · 2026-12-17
- Düzeltme: KaTeX üsleri artık komşu şıkkın tıklamasını çalamıyor; iki sütunlu şıkların dikey aralığı artırıldı.
- Telefon: çözüm satırlarının son sığdırma kademesi sıkılaştırıldı; bilinen yedi dikey taşma giderildi.
- Test: devam eden denemenin soruları, cevapları, işaretleri, sırası ve başlangıç zamanı sayfa yenilemede geri yükleniyor.
- Tekrar: bir dersin iki sorusu, mümkünse farklı soru üreteçlerinden geliyor.
- Tarayıcı testleri: temel kullanıcı akışları, erişilebilirlik, taşma ve şık hit-test denetimleri eklendi. `npm run e2e` çalışır durumda.
- Doğrulama: STRICT içerik, bağımlılık audit'i, gerçek tarayıcı akışları ve mobil/masaüstü tam ders gezileri yerel komutlarla çalıştırılabiliyor; mevcut Pages iş akışı test veya derleme başarısızsa dağıtımı durduruyor.
- PWA: cache adı paket sürümüyle damgalanıyor, yalnız uygulamanın eski cache'leri temizleniyor ve cache yazımı tamamlanmadan yanıt dönmüyor.
- Bakım: Vitest 4, Playwright ve axe-core eklendi; bütün bağımlılık audit'i temiz. Node 22.12+, `.nvmrc` ve MIT `LICENSE` dosyası eklendi.

## 0.6.0 · 2026-12-16
- Menü: sağ üstte üç çizgili menü; içinde Ayarlar ve İlerlemeyi sıfırla. "Kaydı sil" düğmesinin adı "İlerlemeyi sıfırla" oldu.
- Kademe seçici: her kademenin rengi, simgesi ve ilerleme çubuğu var; telefonda tek düğme ve seçim penceresi.
- Görsel anlatım: 16 dosyada çizimli adımlar arttı; her derste en az bir sürgü, çoğunda oynat düğmesi. Çizimli adım oranı: İlkokul %70, İleri %45, Üniversite %37 (önce %41, %20, %12).
- Her dosyayı ayrı bir denetçi yeniden hesapladı: soru çizimleri yanıtı göstermez, sürgü alt yazıları sonraki sorunun yanıtını söylemez.
- Çizim motoru: parametrik eğri, ok alanı, iki eğri arası alan, eşit eksen, π çentikleri, histogram, sürgüde oynat, formül ve tabloyu sığdırma, renkli çubuk, renkli nokta, adsız nokta, pul grubu rengi, tablo hücre rengi.
- Telefon: çizime az yer kalınca adım metni küçülür.

## 0.5.0 · 2026-12-16
- 410 dersin hepsi yazıldı: İlkokul, Ortaokul, Lise I, Lise II, Geometri, İleri matematik ve Üniversite matematiği.
- Düzeltme: karşılama ekranındaki Başla düğmesi ikinci ekranı açmıyordu.
- Çizim: elips ve boyalı daire dilimi.
- Denetim: şık karşılaştırmasında işlev adları ve iç içe kesirler korunur; ✓ ve ✗ işaretlerine izin.
- Telefon testi (360×640): Geometri 505 adım, Üniversite 1002 adım; 4 adımda küçük taşma kaldı.

## 0.4.0 · 2026-12-16
- Ortaokul kademesi tamamlandı (65 ders): doğrusal denklemler, açılar ve çokgenler, alan, çember ve Pisagor, cisimler, veri ve olasılık.
- Lise I: sayılar (taban dersi dahil), eşitsizlik ve mutlak değer, üslü ve köklü sayılar.
- Lise II: fonksiyonlar.
- İleri: ispat, sonsuzluk, sayılar kuramı, algoritmalar, çizge kuramı, lineer cebir, soyut cebir, çözülen ve çözülemeyen problemler.
- Üniversite: çok değişkenli analiz, diferansiyel denklemler, cebir.
- Tarih: Rudolff kaydında basım yeri düzeltildi.

## 0.3.0 · 2026-12-16
- Yeni kademe: **Üniversite matematiği** (14 ders alanı, 78 ders planı): çok değişkenli analiz, diferansiyel denklemler, vektör uzayları, cebir, reel ve karmaşık analiz, genel ve cebirsel topoloji, diferansiyel ve projektif geometri, sayısal analiz, olasılık kuramı ve istatistik, kombinatorik, mantık ve hesaplanabilirlik, Fourier analizi, fonksiyonel analiz.
- Plan 410 derse çıktı.
- İleri kademe: olasılık ve topoloji üniteleri hazır.
- Ortaokul: 2–9. üniteler hazır.
- Site GitHub Pages'te yayında.
- Telefonda kademe seçici ızgara düzeninde.

## 0.2.0 · 2026-12-15
- Yeni kademe: **İleri matematik** (12 ünite, 66 ders planı): ispat, sonsuzluk, sayılar kuramı, algoritmalar, çizge kuramı, lineer ve soyut cebir, gerçel ve karmaşık analiz, olasılık, topoloji, çözülen ve çözülemeyen problemler (Fermat, Poincaré, Goldbach, Collatz, Riemann hipotezi, P ve NP, Gödel).
- Lise kademeleri sınav adıyla değil konuyla adlandırıldı: Lise I, Lise II.
- Yeni ders: sayı tabanları (ikilik, beşlik, onaltılık).
- Arayüz: Öğren, Pratik, Tekrar, Test, Tarih, karşılama ve Ayarlar ekranları.
- Telefon düzeni: tek sütun, sayfa kaydırması yok; ekran tuş takımı.
- GitHub Pages iş akışı, çevrimdışı çalışma ve uygulama simgeleri.
- Hazır üniteler: ilkokulun tamamı, ortaokul doğal sayılar, Lise I mantık, kümeler, ikinci derece denklemler, sayma ve olasılık.

## 0.1.0 · 2026-12-15
- Proje iskeleti, içerik modeli, görsel motoru, matematik tarihi çizelgesi ve ilk ünite.

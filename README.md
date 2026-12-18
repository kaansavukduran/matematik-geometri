# Matematik Kadıköy

Saymaktan üniversite matematiğine, Riemann hipotezine kadar matematik ve geometri. Her ekranda tek bir küçük adım var: oku, dene, geç. Her kuralın **neden** doğru olduğu anlatılır; her konunun **ne zaman, kim tarafından** bulunduğu ve **bugün nerede kullanıldığı** gösterilir.

Arayüz [Terminal Kadıköy](https://github.com/kaansavukduran/terminalkadikoy) örnek alınarak kuruldu.

## Bölümler

| Bölüm | Ne yapar |
|---|---|
| Öğren | Ders adım adım ilerler: açıklama, çözümlü örnek, seçmeli soru, sayı yazma. Solda metin, sağda tahta (çizim) ve karalama katmanı. |
| Pratik | Kademe → ünite → ders seç. Sorular her seferinde yeniden üretilir. Üç doğru üst üste gelince sorular zorlaşır, seri rozeti görünür. |
| Tekrar | Bitirilen ders 1, 3, 7, 16 ve 35 gün sonra iki soruyla geri gelir. |
| Test | Süreli deneme. Sonda net, ünite dökümü ve bütün çözümler. Sayfa yenilense bile devam eden test geri yüklenir. |
| Keşfet | Etkileşimli matematik laboratuvarı: canlı fonksiyon grafik çizici (teğet & integral), sürüklenebilir üçgen ve birim çember, Monte Carlo π, iki zar deneyi, Eratosthenes kalburu, asal çarpanlar ve taban çevirici. |
| Tarih | Matematiğin tarihi, dönem dönem, bir olay bir ekran. |
| İlerleme & Defterim | 12 haftalık çalışma ısı haritası, testlerden gelen zayıf konular, bitirilen derslerin kural/formül defteri ve `Ctrl+K` / `/` hızlı arama. |

## Kademeler

| Kademe | İçerik |
|---|---|
| İlkokul | Sayma, dört işlem, kesirler, ölçme, şekiller, veri |
| Ortaokul | Çarpanlar, kesirler, tam ve rasyonel sayılar, oran, cebir, üslü ve köklü sayılar, geometri, olasılık |
| Matematiğin dili | 60 temel sembolün aralıklı tekrarlı (SRS) 3B bilgi kartları, aranabilir sözlük, cümle okuma, taşlarla formül kurma, 60 sn Sembol Avı / Zihinden İşlem oyunu ve 15 okuma-yazma dersi |
| Lise I | Mantık, kümeler, sayılar ve tabanlar, problemler, fonksiyonlar, polinomlar, sayma ve olasılık |
| Lise II | Trigonometri, logaritma, diziler, limit, türev, integral |
| Geometri | Üçgenler, dörtgenler, çember, analitik geometri, katı cisimler |
| Üniversite matematiği | Matematik bölümü dersleri: çok değişkenli analiz, diferansiyel denklemler, vektör uzayları, cebir, reel ve karmaşık analiz, topoloji, diferansiyel geometri, sayısal analiz, olasılık ve istatistik, kombinatorik, mantık, Fourier, fonksiyonel analiz |
| İleri matematik | İspat, sonsuzluk, sayılar kuramı, algoritmalar, çizgeler, lineer ve soyut cebir, analiz, topoloji, çözülen ve çözülemeyen problemler |

Hangi ünitelerin hazır olduğu [PLAN.md](PLAN.md) dosyasındadır. Henüz yazılmamış üniteler uygulamada "yakında" olarak görünür.

## Çalıştırma

Gereksinim: **Node.js 22.12 veya üzeri** (`.nvmrc`).

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # birim ve içerik testleri
npm run check      # STRICT içerik denetimi
npm run build      # dist/ klasörüne derler ve PWA cache sürümünü damgalar
```

Gerçek tarayıcı testleri:

```bash
npx playwright install chromium
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 &

npm run e2e                 # onboarding, ders, pratik, tekrar, test, kayıt, PWA ve erişilebilirlik
npm run e2e:walk            # 425 dersin bütün adımları, 360×640
npm run e2e:walk:desktop    # 425 dersin bütün adımları, 1366×768
```

Walk testleri metin/tahta taşmasını, KaTeX veya SVG hatasını ve bir şıkkın hit-test alanının başka bir şık tarafından kapatılmasını başarısızlık sayar.

## GitHub Pages'te yayın

`.github/workflows/pages.yml` her gönderimde `npm ci`, birim/içerik testleri ve üretim derlemesini çalıştırır; bunlar geçerse siteyi Pages'e yükler. STRICT, audit ve gerçek tarayıcı denetimleri yukarıdaki komutlarla yerel olarak çalıştırılabilir. Bir kez şu ayar gerekir:

1. GitHub'da depoyu aç.
2. **Settings → Pages** sayfasına git.
3. **Build and deployment → Source** alanında **GitHub Actions** seç.

Sonraki gönderimlerde dağıtım otomatiktir; ayrıca **Re-run all jobs** gerekmez.

Adres: `https://kaansavukduran.github.io/matematik-geometri/`

## İçerik yazmak

Ders yazım kuralları [docs/ICERIK-REHBERI.md](docs/ICERIK-REHBERI.md) dosyasındadır. Yapı tek dosyada tutulur: `src/content/plan.ts`. Her ünite `src/content/<kademe>/<dosya>.ts` dosyasıdır.

## Lisans

Kod MIT lisanslıdır. Kullanılan kütüphaneler ve fontlar için [CREDITS.md](CREDITS.md).

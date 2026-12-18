// The curriculum map: the single list of stages, modules and lessons, in learning order.
// The lesson texts are in src/content/<stage>/<file>.ts; a module file exports the lessons with the ids below.
import type { StageId } from './types';

export interface LessonPlan {
  id: string;
  title: string;
}
export interface ModulePlan {
  /** file name in the stage folder, without '.ts' */
  file: string;
  title: string;
  lessons: LessonPlan[];
}
export interface StagePlan {
  id: StageId;
  title: string;
  /** short name for narrow places */
  short: string;
  blurb: string;
  /** options in a test question of this stage */
  options: 4 | 5;
  modules: ModulePlan[];
}

const m = (file: string, title: string, lessons: [string, string][]): ModulePlan => ({ file, title, lessons: lessons.map(([id, t]) => ({ id, title: t })) });

export const PLAN: StagePlan[] = [
  {
    id: 'ilkokul',
    title: 'İlkokul',
    short: 'İlkokul',
    blurb: 'Saymak, dört işlem, kesirler, ölçme ve şekiller. Hiçbir ön bilgi gerekmez.',
    options: 4,
    modules: [
      m('01-sayilar', 'Sayılar ve sayma', [
        ['ilk-sayma', 'Saymak ve rakamlar'],
        ['ilk-basamak', 'Onluk ve birlik: basamak değeri'],
        ['ilk-yuzler', 'Yüzlükler ve binlikler'],
        ['ilk-karsilastir', 'Sayıları karşılaştırma ve sıralama'],
        ['ilk-sayi-dogrusu', 'Sayı doğrusu ve ritmik sayma'],
        ['ilk-yuvarlama', 'Yuvarlama ve tahmin'],
      ]),
      m('02-toplama-cikarma', 'Toplama ve çıkarma', [
        ['ilk-toplama', 'Toplama nedir?'],
        ['ilk-eldeli', 'Eldeli toplama'],
        ['ilk-cikarma', 'Çıkarma nedir?'],
        ['ilk-onluk-bozma', 'Onluk bozarak çıkarma'],
        ['ilk-top-cik-iliski', 'Toplama ile çıkarma arasındaki bağ'],
        ['ilk-top-cik-problem', 'Toplama ve çıkarma problemleri'],
      ]),
      m('03-carpma-bolme', 'Çarpma ve bölme', [
        ['ilk-carpma', 'Çarpma: tekrarlı toplama'],
        ['ilk-carpim-tablosu', 'Çarpım tablosu'],
        ['ilk-carpma-ozellik', 'Çarpmanın özellikleri'],
        ['ilk-cok-basamak-carpma', 'Çok basamaklı çarpma'],
        ['ilk-bolme', 'Bölme: eşit paylaştırma'],
        ['ilk-kalan', 'Kalanlı bölme'],
        ['ilk-uzun-bolme', 'Bölme işlemi adım adım'],
        ['ilk-dort-islem-problem', 'Dört işlem problemleri'],
      ]),
      m('04-kesirler', 'Kesirlerle tanışma', [
        ['ilk-yarim-ceyrek', 'Bütün, yarım, çeyrek'],
        ['ilk-pay-payda', 'Pay ve payda'],
        ['ilk-kesir-karsilastir', 'Kesirleri karşılaştırma'],
        ['ilk-kesir-kadar', 'Bir çokluğun kesir kadarı'],
        ['ilk-kesir-toplama', 'Paydası eşit kesirlerde toplama ve çıkarma'],
      ]),
      m('05-olcme', 'Ölçme', [
        ['ilk-uzunluk', 'Uzunluk ölçme'],
        ['ilk-zaman', 'Saat ve zaman'],
        ['ilk-para', 'Para'],
        ['ilk-tartma-sivi', 'Tartma ve sıvı ölçme'],
        ['ilk-cevre', 'Çevre'],
        ['ilk-alan', 'Alan: birim kareler'],
      ]),
      m('06-sekiller', 'Şekiller ve örüntüler', [
        ['ilk-nokta-dogru', 'Nokta, doğru, doğru parçası, ışın'],
        ['ilk-aci', 'Açı: dar, dik, geniş'],
        ['ilk-sekiller', 'Üçgen, kare, dikdörtgen, çember'],
        ['ilk-simetri', 'Simetri'],
        ['ilk-oruntu', 'Örüntüler'],
        ['ilk-cisimler', 'Küp, prizma, silindir, küre'],
      ]),
      m('07-veri', 'Veri', [
        ['ilk-cetele', 'Çetele ve sıklık tablosu'],
        ['ilk-sutun-grafik', 'Sütun grafiği'],
      ]),
    ],
  },
  {
    id: 'ortaokul',
    title: 'Ortaokul',
    short: 'Ortaokul',
    blurb: 'Kesirler, tam sayılar, oran, cebir, üslü ve köklü sayılar, geometri, veri ve olasılık.',
    options: 4,
    modules: [
      m('01-dogal-sayilar', 'Doğal sayılar ve işlemler', [
        ['ort-buyuk-sayilar', 'Milyonlar ve milyarlar'],
        ['ort-islem-onceligi', 'İşlem önceliği ve parantez'],
        ['ort-us-giris', 'Kare, küp ve üs'],
      ]),
      m('02-carpanlar-katlar', 'Çarpanlar ve katlar', [
        ['ort-carpan-kat', 'Çarpan ve kat'],
        ['ort-bolunebilme', 'Bölünebilme kuralları'],
        ['ort-asal', 'Asal sayılar ve asal çarpanlar'],
        ['ort-ebob', 'EBOB: en büyük ortak bölen'],
        ['ort-ekok', 'EKOK: en küçük ortak kat'],
      ]),
      m('03-kesirler', 'Kesirler', [
        ['ort-denk-kesir', 'Denk kesirler ve sadeleştirme'],
        ['ort-kesir-turleri', 'Basit, bileşik ve tam sayılı kesir'],
        ['ort-kesir-toplama', 'Kesirlerde toplama ve çıkarma'],
        ['ort-kesir-carpma', 'Kesirlerde çarpma'],
        ['ort-kesir-bolme', 'Kesirlerde bölme'],
      ]),
      m('04-ondalik-yuzde', 'Ondalık gösterim ve yüzde', [
        ['ort-ondalik', 'Ondalık gösterim'],
        ['ort-ondalik-islem', 'Ondalık sayılarla işlemler'],
        ['ort-yuzde', 'Yüzde'],
        ['ort-yuzde-hesap', 'Yüzde hesapları: artış, azalış, indirim'],
      ]),
      m('05-tam-rasyonel', 'Tam sayılar ve rasyonel sayılar', [
        ['ort-negatif', 'Negatif sayılar'],
        ['ort-tam-toplama', 'Tam sayılarda toplama ve çıkarma'],
        ['ort-tam-carpma', 'Tam sayılarda çarpma ve bölme'],
        ['ort-mutlak-deger', 'Mutlak değer'],
        ['ort-rasyonel', 'Rasyonel sayılar'],
        ['ort-rasyonel-islem', 'Rasyonel sayılarla işlemler'],
      ]),
      m('06-oran-oranti', 'Oran ve orantı', [
        ['ort-oran', 'Oran'],
        ['ort-dogru-oranti', 'Doğru orantı'],
        ['ort-ters-oranti', 'Ters orantı'],
        ['ort-olcek', 'Ölçek ve haritalar'],
      ]),
      m('07-cebir', 'Cebire giriş', [
        ['ort-degisken', 'Harf sayının yerini tutar: değişken'],
        ['ort-cebirsel-ifade', 'Cebirsel ifadeler ve benzer terimler'],
        ['ort-denklem-terazi', 'Denklem: terazi fikri'],
        ['ort-denklem-cozme', 'Birinci dereceden denklem çözme'],
        ['ort-denklem-problem', 'Denklem kurma'],
        ['ort-esitsizlik', 'Eşitsizlikler'],
      ]),
      m('08-uslu-koklu', 'Üslü ve kareköklü ifadeler', [
        ['ort-us-kurallari', 'Üs kuralları'],
        ['ort-negatif-us', 'Sıfırıncı kuvvet ve negatif üs'],
        ['ort-bilimsel', 'Bilimsel gösterim'],
        ['ort-karekok', 'Karekök'],
        ['ort-karekok-islem', 'Kareköklü ifadelerle işlemler'],
        ['ort-irrasyonel', 'Gerçek sayılar: rasyonel ve irrasyonel'],
      ]),
      m('09-ozdeslik', 'Özdeşlikler ve çarpanlara ayırma', [
        ['ort-dagilma', 'Dağılma özelliği'],
        ['ort-tam-kare', 'Tam kare özdeşlikleri'],
        ['ort-iki-kare-farki', 'İki kare farkı'],
        ['ort-carpanlara-ayirma', 'Çarpanlara ayırma'],
      ]),
      m('10-dogrusal', 'Koordinat sistemi ve doğrular', [
        ['ort-koordinat', 'Koordinat sistemi'],
        ['ort-dogrusal-iliski', 'Doğrusal ilişkiler ve grafik'],
        ['ort-egim', 'Eğim'],
        ['ort-denklem-sistemi', 'İki bilinmeyenli denklem sistemleri'],
      ]),
      m('11-acilar-cokgenler', 'Açılar ve çokgenler', [
        ['ort-acilar', 'Açı ölçme ve açı çeşitleri'],
        ['ort-paralel-acilar', 'Paralel doğrularda açılar'],
        ['ort-ucgen', 'Üçgenler ve iç açılar toplamı'],
        ['ort-ucgen-esitsizligi', 'Üçgen eşitsizliği'],
        ['ort-dortgenler', 'Dörtgenler'],
        ['ort-cokgenler', 'Çokgenler'],
      ]),
      m('12-alan-cember-pisagor', 'Alan, çember ve Pisagor', [
        ['ort-alan', 'Üçgen ve dörtgenlerin alanı'],
        ['ort-cember', 'Çember ve π'],
        ['ort-daire-alan', 'Dairenin alanı'],
        ['ort-pisagor', 'Pisagor teoremi'],
        ['ort-eslik-benzerlik', 'Eşlik ve benzerlik'],
        ['ort-donusum', 'Öteleme, yansıma, dönme'],
      ]),
      m('13-cisimler', 'Geometrik cisimler', [
        ['ort-prizma', 'Prizmalar: yüzey alanı ve hacim'],
        ['ort-silindir', 'Silindir'],
        ['ort-piramit-koni-kure', 'Piramit, koni ve küre'],
      ]),
      m('14-veri-olasilik', 'Veri ve olasılık', [
        ['ort-ortalama', 'Ortalama, ortanca, tepe değer'],
        ['ort-grafikler', 'Çizgi ve daire grafiği'],
        ['ort-olasilik', 'Olasılık'],
      ]),
    ],
  },
  {
    id: 'dil',
    title: 'Matematiğin dili',
    short: 'Mat. dili',
    blurb: 'Sembol bilgi kartları, sözlük ve matematik cümlelerini okuma-yazma.',
    options: 4,
    modules: [
      m('01-dilbilgisi', 'Dilbilgisi ve karşılaştırma', [
        ['dil-yapi-taslari', 'İsimler, fiiller ve bağlaçlar'],
        ['dil-esitlik-denklik', 'Eşitlik, denklik ve yaklaşıklık'],
        ['dil-siralama-aralik', 'Sıralama ve aralık okuma'],
      ]),
      m('02-mantik-ispat', 'Mantık ve ispat dili', [
        ['dil-baglaclar', 'Ve, veya, değil, ise, ancak ve ancak'],
        ['dil-niceleyiciler', 'Her ve en az bir: niceleyiciler'],
        ['dil-sonuc-ispat', 'O hâlde, çünkü ve ispat akışı'],
      ]),
      m('03-kumeler-sayilar', 'Kümeler ve sayı dünyaları', [
        ['dil-kume-aitlik', 'Eleman, alt küme ve boş küme'],
        ['dil-kume-islemler', 'Birleşim, kesişim, fark ve ortak özellik'],
        ['dil-sayi-kumeleri', 'Sayı kümeleri: N, Z, Q, R, C'],
      ]),
      m('04-cebir-fonksiyon', 'Cebir, fonksiyon ve sayma', [
        ['dil-indis-toplam', 'İndis, toplam ve çarpım sembolleri'],
        ['dil-fonksiyon-okuma', 'Fonksiyon, ok ve eşleme dili'],
        ['dil-sayma-sinir', 'Mutlak değer, faktöriyel, kombinasyon ve sonsuz'],
      ]),
      m('05-geometri-kalkulus', 'Geometri, kalkülüs ve cümleler', [
        ['dil-geometri-sembol', 'Geometri sembollerini okuma'],
        ['dil-kalkulus-sembol', 'Değişim ve birikim dili: kalkülüs'],
        ['dil-cumle-okuma', 'Uzun matematik cümlelerini okuma ve yazma'],
      ]),
    ],
  },
  {
    id: 'tyt',
    title: 'Lise I: temel matematik',
    short: 'Lise I',
    blurb: 'Mantık, kümeler, sayılar, problemler, fonksiyonlar, polinomlar, sayma ve olasılık. TYT konularını kapsar.',
    options: 5,
    modules: [
      m('01-mantik', 'Mantık', [
        ['tyt-onerme', 'Önermeler ve doğruluk değeri'],
        ['tyt-baglaclar', 'Ve, veya, değil'],
        ['tyt-ise', 'İse ve ancak ve ancak'],
        ['tyt-niceleyici', 'Her ve bazı: niceleyiciler'],
      ]),
      m('02-kumeler', 'Kümeler', [
        ['tyt-kume', 'Küme, eleman, gösterim'],
        ['tyt-alt-kume', 'Alt küme ve alt küme sayısı'],
        ['tyt-kume-islem', 'Birleşim, kesişim, fark, tümleyen'],
        ['tyt-kume-problem', 'Küme problemleri'],
        ['tyt-kartezyen', 'Sıralı ikili ve kartezyen çarpım'],
      ]),
      m('03-sayilar', 'Sayılar', [
        ['tyt-sayi-kumeleri', 'Sayı kümeleri'],
        ['tyt-tek-cift', 'Tek, çift ve ardışık sayılar'],
        ['tyt-basamak', 'Sayı basamakları ve çözümleme'],
        ['tyt-taban', 'Sayı tabanları: ikilik, beşlik, onaltılık'],
        ['tyt-bolme', 'Bölme ve kalan'],
        ['tyt-bolunebilme', 'Bölünebilme kuralları'],
        ['tyt-asal-carpan', 'Asal çarpanlar ve bölen sayısı'],
        ['tyt-ebob-ekok', 'EBOB ve EKOK problemleri'],
        ['tyt-faktoriyel', 'Faktöriyel'],
        ['tyt-rasyonel', 'Rasyonel sayılar ve sıralama'],
        ['tyt-devirli', 'Ondalık ve devirli ondalık sayılar'],
      ]),
      m('04-esitsizlik-mutlak', 'Eşitsizlik ve mutlak değer', [
        ['tyt-aralik', 'Aralıklar ve basit eşitsizlikler'],
        ['tyt-esitsizlik-ozellik', 'Eşitsizliklerin özellikleri'],
        ['tyt-mutlak-deger', 'Mutlak değer'],
        ['tyt-mutlak-denklem', 'Mutlak değerli denklem ve eşitsizlikler'],
      ]),
      m('05-uslu-koklu', 'Üslü ve köklü sayılar', [
        ['tyt-uslu', 'Üslü sayılar'],
        ['tyt-uslu-denklem', 'Üslü denklemler'],
        ['tyt-koklu', 'Köklü sayılar'],
        ['tyt-eslenik', 'Paydayı rasyonel yapma: eşlenik'],
      ]),
      m('06-cebir', 'Çarpanlara ayırma ve denklemler', [
        ['tyt-ozdeslikler', 'Özdeşlikler'],
        ['tyt-carpan-ayirma', 'Çarpanlara ayırma yöntemleri'],
        ['tyt-rasyonel-ifade', 'Rasyonel ifadeleri sadeleştirme'],
        ['tyt-oran-oranti', 'Oran ve orantı'],
        ['tyt-denklem', 'Birinci dereceden denklemler'],
        ['tyt-denklem-sistemi', 'Denklem sistemleri'],
      ]),
      m('07-problemler', 'Problemler', [
        ['tyt-sayi-problem', 'Sayı ve kesir problemleri'],
        ['tyt-yas-problem', 'Yaş problemleri'],
        ['tyt-isci-problem', 'İşçi ve havuz problemleri'],
        ['tyt-hareket-problem', 'Hareket problemleri'],
        ['tyt-yuzde-problem', 'Yüzde problemleri'],
        ['tyt-kar-zarar', 'Kâr ve zarar problemleri'],
        ['tyt-karisim', 'Karışım problemleri'],
        ['tyt-grafik-problem', 'Grafik ve tablo problemleri'],
        ['tyt-mantik-problem', 'Sayısal mantık problemleri'],
      ]),
      m('08-fonksiyon', 'Fonksiyonlar', [
        ['tyt-fonksiyon', 'Fonksiyon nedir?'],
        ['tyt-fonk-gosterim', 'Tanım, değer ve görüntü kümesi'],
        ['tyt-fonk-grafik', 'Fonksiyon grafiği okuma'],
        ['tyt-fonk-turleri', 'Birebir, örten, sabit, birim, doğrusal'],
        ['tyt-bileske', 'Bileşke fonksiyon'],
        ['tyt-ters-fonk', 'Ters fonksiyon'],
      ]),
      m('09-polinom', 'Polinomlar', [
        ['tyt-polinom', 'Polinom kavramı'],
        ['tyt-polinom-islem', 'Polinomlarda işlemler'],
        ['tyt-polinom-bolme', 'Polinom bölmesi ve kalan teoremi'],
        ['tyt-polinom-carpan', 'Polinomları çarpanlara ayırma'],
      ]),
      m('10-ikinci-derece', 'İkinci dereceden denklemler', [
        ['tyt-ikinci-derece', 'İkinci dereceden denklem'],
        ['tyt-diskriminant', 'Diskriminant ve kök formülü'],
        ['tyt-kok-katsayi', 'Kökler ile katsayılar arasındaki bağ'],
        ['tyt-karmasik', 'Karmaşık sayılar: i ile tanışma'],
      ]),
      m('11-sayma-olasilik', 'Sayma ve olasılık', [
        ['tyt-sayma', 'Toplama ve çarpma yoluyla sayma'],
        ['tyt-permutasyon', 'Permütasyon'],
        ['tyt-tekrarli-perm', 'Tekrarlı permütasyon'],
        ['tyt-kombinasyon', 'Kombinasyon'],
        ['tyt-binom', 'Pascal üçgeni ve binom açılımı'],
        ['tyt-olasilik', 'Olasılık'],
        ['tyt-kosullu', 'Koşullu olasılık ve bağımsız olaylar'],
      ]),
      m('12-veri', 'Veri ve istatistik', [
        ['tyt-merkezi-egilim', 'Ortalama, ortanca, mod'],
        ['tyt-yayilim', 'Açıklık, çeyrekler, standart sapma'],
        ['tyt-veri-grafik', 'Histogram ve kutu grafiği'],
      ]),
    ],
  },
  {
    id: 'ayt',
    title: 'Lise II: analize giriş',
    short: 'Lise II',
    blurb: 'Parabol, trigonometri, logaritma, diziler, limit, türev ve integral. AYT konularını kapsar.',
    options: 5,
    modules: [
      m('01-fonksiyon-ileri', 'Fonksiyonlarda uygulamalar', [
        ['ayt-fonk-donusum', 'Grafik dönüşümleri: öteleme ve simetri'],
        ['ayt-tek-cift', 'Tek ve çift fonksiyon'],
        ['ayt-parcali', 'Parçalı ve mutlak değer fonksiyonu'],
        ['ayt-artan-azalan', 'Artan, azalan ve ortalama değişim hızı'],
      ]),
      m('02-parabol', 'Parabol ve eşitsizlikler', [
        ['ayt-parabol', 'Parabol'],
        ['ayt-tepe', 'Tepe noktası ve simetri ekseni'],
        ['ayt-parabol-dogru', 'Parabol ile doğru'],
        ['ayt-isaret', 'İşaret tablosu'],
        ['ayt-ikinci-esitsizlik', 'İkinci dereceden eşitsizlikler'],
        ['ayt-esitsizlik-sistemi', 'Eşitsizlik sistemleri'],
      ]),
      m('03-trigonometri-1', 'Trigonometri: temeller', [
        ['ayt-aci-olcu', 'Derece ve radyan'],
        ['ayt-dik-ucgen-trig', 'Dik üçgende sinüs, kosinüs, tanjant'],
        ['ayt-birim-cember', 'Birim çember'],
        ['ayt-trig-ozdeslik', 'Temel trigonometrik özdeşlikler'],
        ['ayt-indirgeme', 'Bölgeler ve indirgeme'],
        ['ayt-trig-grafik', 'Trigonometrik grafikler ve periyot'],
      ]),
      m('04-trigonometri-2', 'Trigonometri: formüller ve denklemler', [
        ['ayt-toplam-fark', 'Toplam ve fark formülleri'],
        ['ayt-iki-kat', 'İki kat açı formülleri'],
        ['ayt-sinus-kosinus', 'Sinüs ve kosinüs teoremi'],
        ['ayt-ters-trig', 'Ters trigonometrik fonksiyonlar'],
        ['ayt-trig-denklem', 'Trigonometrik denklemler'],
      ]),
      m('05-logaritma', 'Üstel fonksiyon ve logaritma', [
        ['ayt-ustel', 'Üstel fonksiyon'],
        ['ayt-logaritma', 'Logaritma nedir?'],
        ['ayt-log-kurallar', 'Logaritma kuralları'],
        ['ayt-taban-degistirme', 'Taban değiştirme'],
        ['ayt-e-ln', 'e sayısı ve doğal logaritma'],
        ['ayt-log-denklem', 'Üstel ve logaritmik denklemler'],
        ['ayt-log-uygulama', 'Logaritma nerede? Deprem, ses, pH'],
      ]),
      m('06-diziler', 'Diziler', [
        ['ayt-dizi', 'Dizi ve genel terim'],
        ['ayt-aritmetik', 'Aritmetik dizi'],
        ['ayt-geometrik', 'Geometrik dizi'],
        ['ayt-toplam-sembolu', 'Toplam sembolü ve dizi toplamları'],
      ]),
      m('07-limit', 'Limit ve süreklilik', [
        ['ayt-limit-fikri', 'Limit fikri: yaklaşmak'],
        ['ayt-sag-sol', 'Sağdan ve soldan limit'],
        ['ayt-limit-kurallar', 'Limit kuralları'],
        ['ayt-belirsizlik', '0/0 belirsizliği'],
        ['ayt-sonsuz-limit', 'Sonsuzda limit'],
        ['ayt-sureklilik', 'Süreklilik'],
      ]),
      m('08-turev-1', 'Türev: tanım ve kurallar', [
        ['ayt-degisim-orani', 'Anlık değişim oranı'],
        ['ayt-turev-tanim', 'Türevin tanımı ve teğetin eğimi'],
        ['ayt-turev-kurallar', 'Kuvvet ve toplam kuralı'],
        ['ayt-carpim-bolum', 'Çarpım ve bölüm türevi'],
        ['ayt-zincir', 'Zincir kuralı'],
        ['ayt-teget-normal', 'Teğet ve normal denklemi'],
      ]),
      m('09-turev-2', 'Türev: uygulamalar', [
        ['ayt-artan-azalan-turev', 'Türev ile artan ve azalan'],
        ['ayt-ekstremum', 'Yerel maksimum ve minimum'],
        ['ayt-ikinci-turev', 'İkinci türev ve büküm noktası'],
        ['ayt-optimizasyon', 'Maksimum ve minimum problemleri'],
        ['ayt-turev-grafik', 'Türev grafiğini yorumlama'],
      ]),
      m('10-integral', 'İntegral', [
        ['ayt-ters-turev', 'Belirsiz integral'],
        ['ayt-integral-kurallar', 'İntegral alma kuralları'],
        ['ayt-degisken-degistirme', 'Değişken değiştirme'],
        ['ayt-riemann', 'Alan fikri ve Riemann toplamı'],
        ['ayt-belirli-integral', 'Belirli integral ve temel teorem'],
        ['ayt-integral-alan', 'İntegral ile alan'],
        ['ayt-iki-egri-alan', 'İki eğri arasındaki alan'],
      ]),
    ],
  },
  {
    id: 'geometri',
    title: 'Geometri',
    short: 'Geometri',
    blurb: 'Açılar, üçgenler, dörtgenler, çember, analitik geometri ve katı cisimler.',
    options: 5,
    modules: [
      m('01-acilar', 'Doğruda ve üçgende açılar', [
        ['geo-temel', 'Nokta, doğru, düzlem, açı'],
        ['geo-dogruda-aci', 'Doğruda açılar'],
        ['geo-paralel', 'Paralel doğrular ve kesen'],
        ['geo-ucgen-aci', 'Üçgende açılar'],
        ['geo-aci-kenar', 'Açı-kenar bağıntıları'],
      ]),
      m('02-ozel-ucgenler', 'Özel üçgenler', [
        ['geo-dik-ucgen', 'Dik üçgen ve Pisagor'],
        ['geo-ozel-uclu', '30-60-90 ve 45-45-90 üçgenleri'],
        ['geo-oklid', 'Öklid bağıntıları'],
        ['geo-ikizkenar', 'İkizkenar üçgen'],
        ['geo-eskenar', 'Eşkenar üçgen'],
      ]),
      m('03-yardimci-elemanlar', 'Açıortay, kenarortay, yükseklik', [
        ['geo-aciortay', 'Açıortay'],
        ['geo-kenarortay', 'Kenarortay ve ağırlık merkezi'],
        ['geo-yukseklik', 'Yükseklik ve orta dikme'],
      ]),
      m('04-benzerlik-alan', 'Benzerlik ve alan', [
        ['geo-eslik', 'Üçgenlerde eşlik'],
        ['geo-benzerlik', 'Üçgenlerde benzerlik'],
        ['geo-thales', 'Thales ve temel orantı teoremi'],
        ['geo-ucgen-alan', 'Üçgenin alanı'],
        ['geo-alan-oran', 'Alan oranları'],
        ['geo-alan-formulleri', 'Sinüslü alan ve Heron formülü'],
      ]),
      m('05-cokgen-dortgen', 'Çokgenler ve dörtgenler', [
        ['geo-cokgen', 'Çokgenler'],
        ['geo-dortgen', 'Dörtgenler'],
        ['geo-yamuk', 'Yamuk'],
        ['geo-paralelkenar', 'Paralelkenar'],
        ['geo-eskenar-dortgen', 'Eşkenar dörtgen ve deltoid'],
        ['geo-dikdortgen-kare', 'Dikdörtgen ve kare'],
      ]),
      m('06-cember', 'Çember ve daire', [
        ['geo-cember-temel', 'Çemberin elemanları'],
        ['geo-cember-aci', 'Çemberde açılar'],
        ['geo-kiris-teget', 'Kiriş ve teğet'],
        ['geo-cember-uzunluk', 'Çemberde uzunluk: kuvvet'],
        ['geo-daire', 'Daire: çevre, alan, dilim'],
      ]),
      m('07-analitik', 'Analitik geometri', [
        ['geo-nokta-analitik', 'Noktanın analitiği'],
        ['geo-dogru-denklem', 'Doğrunun denklemi'],
        ['geo-dogru-durum', 'İki doğrunun durumu ve uzaklık'],
        ['geo-donusum', 'Dönüşümler: öteleme, yansıma, dönme'],
        ['geo-cember-analitik', 'Çemberin denklemi'],
      ]),
      m('08-kati-cisimler', 'Katı cisimler', [
        ['geo-prizma', 'Prizmalar'],
        ['geo-piramit', 'Piramit'],
        ['geo-silindir-koni', 'Silindir ve koni'],
        ['geo-kure', 'Küre'],
      ]),
    ],
  },
  {
    id: 'ileri',
    title: 'İleri matematik',
    short: 'İleri',
    blurb: 'İspat, sonsuzluk, sayılar kuramı, algoritmalar, cebir, analiz, topoloji ve çözülmemiş problemler.',
    options: 5,
    modules: [
      m('01-ispat', 'Matematikçi gibi düşünmek: ispat', [
        ['ileri-ispat-nedir', 'İspat nedir? Tanım, aksiyom, teorem'],
        ['ileri-dogrudan-ispat', 'Doğrudan ispat'],
        ['ileri-olmayana-ergi', 'Olmayana ergi: √2 rasyonel değildir'],
        ['ileri-tumevarim', 'Tümevarım'],
        ['ileri-guvercin', 'Güvercin yuvası ilkesi'],
        ['ileri-karsi-ornek', 'Karşı örnek ve yanlış ispatlar'],
      ]),
      m('02-sonsuzluk', 'Kümeler ve sonsuzluk', [
        ['ileri-eslemeler', 'Birebir ve örten eşlemeler'],
        ['ileri-hilbert-oteli', 'Hilbert oteli: sayılabilir sonsuzluk'],
        ['ileri-kesirler-sayilabilir', 'Kesirler de sayılabilir'],
        ['ileri-cantor-kosegen', 'Cantor\'un köşegen yöntemi'],
        ['ileri-kuvvet-kumesi', 'Sonsuzluğun basamakları'],
        ['ileri-russell', 'Russell paradoksu ve aksiyomlar'],
      ]),
      m('03-sayilar-kurami', 'Sayılar kuramı', [
        ['ileri-oklid-algoritmasi', 'Öklid algoritması'],
        ['ileri-bezout', 'Bezout eşitliği ve Diofant denklemleri'],
        ['ileri-asallar-sonsuz', 'Asallar sonsuzdur'],
        ['ileri-moduler', 'Modüler aritmetik'],
        ['ileri-fermat-kucuk', 'Fermat\'nın küçük teoremi'],
        ['ileri-euler-phi', 'Euler\'in phi fonksiyonu'],
        ['ileri-rsa', 'RSA: asallarla şifreleme'],
      ]),
      m('04-algoritmalar', 'Algoritmalar', [
        ['ileri-algoritma-nedir', 'Algoritma nedir?'],
        ['ileri-ikili-arama', 'İkili arama'],
        ['ileri-siralama', 'Sıralama algoritmaları'],
        ['ileri-karmasiklik', 'Ne kadar hızlı? Büyük O gösterimi'],
        ['ileri-ozyineleme', 'Özyineleme: Hanoi kuleleri'],
        ['ileri-en-kisa-yol', 'En kısa yol: Dijkstra'],
      ]),
      m('05-cizge', 'Çizge kuramı', [
        ['ileri-cizge-temel', 'Çizge: nokta ve çizgi'],
        ['ileri-euler-yolu', 'Königsberg köprüleri ve Euler yolu'],
        ['ileri-agaclar', 'Ağaçlar'],
        ['ileri-euler-formulu', 'Euler formülü: K − A + Y = 2'],
        ['ileri-boyama', 'Harita boyama ve dört renk'],
      ]),
      m('06-lineer-cebir', 'Lineer cebir', [
        ['ileri-vektorler', 'Vektörler'],
        ['ileri-matrisler', 'Matrisler'],
        ['ileri-matris-carpimi', 'Matris çarpımı ve dönüşümler'],
        ['ileri-determinant', 'Determinant: alanın çarpanı'],
        ['ileri-gauss-eleme', 'Gauss eleme yöntemi'],
        ['ileri-ozdeger', 'Özvektör ve özdeğer'],
      ]),
      m('07-soyut-cebir', 'Soyut cebir', [
        ['ileri-grup', 'Grup nedir?'],
        ['ileri-simetri-grubu', 'Simetri grupları'],
        ['ileri-lagrange', 'Alt grup ve Lagrange teoremi'],
        ['ileri-halka-cisim', 'Halka ve cisim'],
        ['ileri-galois', 'Galois: beşinci dereceden denklem'],
      ]),
      m('08-analiz', 'Gerçel analiz', [
        ['ileri-gercel-sayilar', 'Gerçel sayılar ve tamlık'],
        ['ileri-epsilon', 'Limitin kesin tanımı'],
        ['ileri-seriler', 'Sonsuz toplamlar'],
        ['ileri-taylor', 'Taylor serisi'],
        ['ileri-e-pi', 'e ve π: aşkın sayılar'],
      ]),
      m('09-karmasik', 'Karmaşık sayılar ve zeta', [
        ['ileri-kutupsal', 'Kutupsal biçim ve Euler formülü'],
        ['ileri-birim-kokleri', 'Birimin kökleri'],
        ['ileri-cebirin-temel', 'Cebirin temel teoremi'],
        ['ileri-zeta', 'Zeta fonksiyonu ve Basel problemi'],
      ]),
      m('10-olasilik-ileri', 'Olasılık ve istatistik', [
        ['ileri-beklenen-deger', 'Beklenen değer'],
        ['ileri-buyuk-sayilar', 'Büyük sayılar yasası'],
        ['ileri-normal', 'Normal dağılım'],
        ['ileri-monte-carlo', 'Monte Carlo: rastgelelikle hesap'],
      ]),
      m('11-topoloji', 'Topoloji ve yeni geometriler', [
        ['ileri-topoloji', 'Topoloji: fincan ile simit'],
        ['ileri-mobius', 'Möbius şeridi'],
        ['ileri-oklid-disi', 'Öklid dışı geometriler'],
        ['ileri-fraktal', 'Fraktallar ve kesirli boyut'],
      ]),
      m('12-problemler', 'Çözülen ve çözülemeyen problemler', [
        ['ileri-fermat-son', 'Fermat\'nın son teoremi'],
        ['ileri-poincare', 'Poincaré sanısı'],
        ['ileri-goldbach-ikiz', 'Goldbach ve ikiz asallar'],
        ['ileri-collatz', 'Collatz sanısı'],
        ['ileri-asal-sayma', 'Asal sayılar teoremi'],
        ['ileri-riemann', 'Riemann hipotezi'],
        ['ileri-p-np', 'P ve NP'],
        ['ileri-godel', 'Gödel: ispatlanamayan doğrular'],
      ]),
    ],
  },
  {
    id: 'universite',
    title: 'Üniversite matematiği',
    short: 'Üniversite',
    blurb: 'Matematik bölümünün dersleri: analiz, cebir, topoloji, diferansiyel denklemler, geometri, sayısal yöntemler, olasılık.',
    options: 5,
    modules: [
      m('01-cok-degiskenli', 'Çok değişkenli analiz', [
        ['uni-cok-degiskenli', 'İki değişkenli fonksiyonlar ve yüzeyler'],
        ['uni-kismi-turev', 'Kısmi türev'],
        ['uni-gradyan', 'Gradyan ve yönlü türev'],
        ['uni-ekstremum', 'Ekstremum ve Lagrange çarpanları'],
        ['uni-katli-integral', 'Katlı integral'],
        ['uni-vektor-analizi', 'Diverjans, rotasyonel ve Green teoremi'],
      ]),
      m('02-diferansiyel-denklemler', 'Diferansiyel denklemler', [
        ['uni-ode-nedir', 'Diferansiyel denklem nedir?'],
        ['uni-ayrilabilir', 'Değişkenlerine ayrılabilen denklemler'],
        ['uni-lineer-birinci', 'Birinci mertebe lineer denklemler'],
        ['uni-ikinci-mertebe', 'İkinci mertebe ve titreşim'],
        ['uni-faz-duzlemi', 'Sistemler ve faz düzlemi'],
        ['uni-laplace-donusumu', 'Laplace dönüşümü'],
      ]),
      m('03-vektor-uzaylari', 'Vektör uzayları', [
        ['uni-vektor-uzayi', 'Vektör uzayı ve alt uzay'],
        ['uni-taban-boyut', 'Doğrusal bağımsızlık, taban, boyut'],
        ['uni-lineer-donusum', 'Lineer dönüşüm, çekirdek, görüntü'],
        ['uni-gram-schmidt', 'İç çarpım ve Gram–Schmidt'],
        ['uni-kosegenlestirme', 'Köşegenleştirme'],
        ['uni-svd', 'Tekil değer ayrışımı'],
      ]),
      m('04-cebir', 'Cebir: gruptan cisme', [
        ['uni-homomorfizma', 'Homomorfizma ve izomorfizma'],
        ['uni-bolum-grubu', 'Normal alt grup ve bölüm grubu'],
        ['uni-ideal', 'Halka ve ideal'],
        ['uni-polinom-halkasi', 'Polinom halkaları ve indirgenemezlik'],
        ['uni-cisim-genislemesi', 'Cisim genişlemeleri'],
        ['uni-sonlu-cisim', 'Sonlu cisimler'],
      ]),
      m('05-reel-analiz', 'Reel analiz', [
        ['uni-metrik-uzay', 'Metrik uzaylar'],
        ['uni-cauchy-dizisi', 'Cauchy dizileri ve tamlık'],
        ['uni-duzgun-sureklilik', 'Düzgün süreklilik'],
        ['uni-riemann-kesin', 'Riemann integralinin kesin tanımı'],
        ['uni-fonksiyon-dizisi', 'Fonksiyon dizileri ve düzgün yakınsama'],
        ['uni-lebesgue', 'Ölçü ve Lebesgue integrali'],
      ]),
      m('06-karmasik-analiz', 'Karmaşık analiz', [
        ['uni-holomorf', 'Karmaşık türev ve holomorf fonksiyon'],
        ['uni-cauchy-riemann', 'Cauchy–Riemann denklemleri'],
        ['uni-kontur', 'Eğri boyunca integral'],
        ['uni-cauchy-teoremi', 'Cauchy teoremi ve integral formülü'],
        ['uni-rezidu', 'Laurent serisi ve rezidü'],
        ['uni-konform', 'Konform dönüşümler'],
      ]),
      m('07-topoloji', 'Genel ve cebirsel topoloji', [
        ['uni-acik-kume', 'Açık ve kapalı kümeler'],
        ['uni-topolojik-uzay', 'Topolojik uzay ve süreklilik'],
        ['uni-kompaktlik', 'Kompaktlık'],
        ['uni-baglantililik', 'Bağlantılılık'],
        ['uni-temel-grup', 'Temel grup'],
        ['uni-yuzeyler', 'Yüzeylerin sınıflandırılması'],
      ]),
      m('08-diferansiyel-geometri', 'Diferansiyel ve projektif geometri', [
        ['uni-egrilik', 'Eğriler ve eğrilik'],
        ['uni-gauss-egriligi', 'Yüzeyler ve Gauss eğriliği'],
        ['uni-jeodezik', 'Jeodezikler: en kısa yollar'],
        ['uni-projektif', 'Projektif geometri'],
        ['uni-hiperbolik', 'Hiperbolik düzlem modelleri'],
      ]),
      m('09-sayisal-analiz', 'Sayısal analiz', [
        ['uni-kayan-nokta', 'Bilgisayarda sayılar ve hata'],
        ['uni-newton-yontemi', 'Kök bulma: ikiye bölme ve Newton'],
        ['uni-interpolasyon', 'İnterpolasyon'],
        ['uni-sayisal-integral', 'Sayısal integral'],
        ['uni-euler-yontemi', 'Diferansiyel denklemleri sayısal çözme'],
      ]),
      m('10-olasilik-istatistik', 'Olasılık kuramı ve istatistik', [
        ['uni-olasilik-aksiyom', 'Olasılık aksiyomları'],
        ['uni-rastgele-degisken', 'Rastgele değişken, varyans'],
        ['uni-dagilimlar', 'Binom, Poisson, üstel dağılımlar'],
        ['uni-merkezi-limit', 'Merkezî limit teoremi'],
        ['uni-guven-araligi', 'Tahmin ve güven aralığı'],
        ['uni-hipotez-testi', 'Hipotez testi'],
        ['uni-regresyon', 'Doğrusal regresyon ve en küçük kareler'],
      ]),
      m('11-kombinatorik', 'Kombinatorik', [
        ['uni-icerme-dislama', 'İçerme–dışlama ilkesi'],
        ['uni-yineleme', 'Yineleme bağıntıları'],
        ['uni-uretec-fonksiyon', 'Üreteç fonksiyonlar'],
        ['uni-catalan', 'Catalan sayıları'],
        ['uni-ramsey', 'Ramsey kuramı'],
      ]),
      m('12-mantik-hesaplanabilirlik', 'Mantık ve hesaplanabilirlik', [
        ['uni-onermeler-hesabi', 'Önermeler hesabı ve çıkarım'],
        ['uni-birinci-derece', 'Birinci dereceden mantık'],
        ['uni-turing-makinesi', 'Turing makinesi'],
        ['uni-durma-problemi', 'Durma problemi'],
        ['uni-ispat-asistani', 'Bilgisayarla ispat'],
      ]),
      m('13-fourier-kdd', 'Fourier analizi ve kısmi türevli denklemler', [
        ['uni-fourier-serisi', 'Fourier serisi'],
        ['uni-fourier-donusumu', 'Fourier dönüşümü'],
        ['uni-isi-denklemi', 'Isı denklemi'],
        ['uni-dalga-denklemi', 'Dalga denklemi'],
        ['uni-laplace-denklemi', 'Laplace denklemi'],
      ]),
      m('14-fonksiyonel-analiz', 'Fonksiyonel analiz', [
        ['uni-normlu-uzay', 'Normlu ve Banach uzayları'],
        ['uni-hilbert-uzayi', 'Hilbert uzayları'],
        ['uni-operator', 'Sınırlı lineer operatörler'],
        ['uni-spektral', 'Spektral kuram ve kuantum mekaniği'],
      ]),
    ],
  },
];

export const stagePlan = (id: StageId): StagePlan => PLAN.find((s) => s.id === id)!;

export interface Where {
  stage: StagePlan;
  module: ModulePlan;
  lesson: LessonPlan;
  /** index of the module in the stage, index of the lesson in the module */
  mi: number;
  li: number;
}

const index = new Map<string, Where>();
PLAN.forEach((stage) => stage.modules.forEach((module, mi) => module.lessons.forEach((lesson, li) => index.set(lesson.id, { stage, module, lesson, mi, li }))));

export const where = (lessonId: string): Where | undefined => index.get(lessonId);

/** every lesson in learning order */
export const ORDER: string[] = PLAN.flatMap((s) => s.modules.flatMap((mo) => mo.lessons.map((l) => l.id)));

export function nextLesson(id: string): string | null {
  const i = ORDER.indexOf(id);
  return i >= 0 && i + 1 < ORDER.length ? ORDER[i + 1] : null;
}

# İçerik rehberi

Bu belge bir ders dosyasının nasıl yazıldığını anlatır. Kuralların çoğu kodla denetlenir (`src/content/check.ts`). Denetimden geçmeyen ders yayımlanmaz.

Örnek dosya: `src/content/ilkokul/01-sayilar.ts`. Yazmadan önce onu oku. Türler: `src/content/types.ts`. Ders haritası: `src/content/plan.ts`.

## 1. Öğrenci kim?

Hiçbir şey bilmeyen biri. Her dersi ilk kez görüyor. Amaç ezber değil, **kavramak**.

- Her adımda **tek yeni fikir** ver. Bilgi yığma.
- Her terimi ilk kullandığın adımda tanımla. Tanımlanan terimi **kalın** yaz.
- Önceki derslerde öğretilen bilgiyi kullanabilirsin (`plan.ts` sırasına bak). Sonraki derslerin bilgisini kullanma.
- "Neden böyle?" sorusunu yanıtla. Kuralı verme; kuralın nereden geldiğini göster, sonra adını koy.
- Somuttan soyuta git: önce nesne veya çizim, sonra sayı, en son harf.
- Kademeye göre konuş: **ilkokul** 7–10 yaş (çok kısa cümle, günlük nesneler), **ortaokul** 11–14 yaş, **tyt / ayt / geometri** 15–18 yaş (sınav dili, "ÖSYM bunu nasıl sorar?" bakışı, tuzaklar).

## 2. Dil

- Türkçe. Kısa cümle: en çok 20 kelime. Etken çatı. Bir cümlede bir iş.
- "Sen" diye hitap et. Emoji, argo, deyim, şaka, abartı yok. "Çok kolay", "basitçe" gibi sözler yok.
- Aynı şeye hep aynı adı ver (bir yerde "payda" dediysen başka yerde "alt sayı" deme).
- Ondalık ayırıcı **virgül**: `$2,5$`. Koordinat yazarken virgülden sonra boşluk bırak: `$(2, 3)$`.
- Matematik `$...$` içinde LaTeX. Ortalanmış formül kendi satırında tek başına: `$$...$$`. `$...$` içine Türkçe kelime yazma (gerekirse `\text{...}` kullanma; cümleyi dışarı al).
- Çarpma işareti: ilkokulda `\times`, sonra `\cdot`. Bölme: ilkokulda `\div`, sonra kesir.
- Derece: `$60^\circ$`. Yüzde: metinde "yüzde 20", formülde `$\%20$` (Türkçede işaret önce gelir).
- Bir adımın düz metni en çok **330 karakter** (çizimli adımda 220 civarında tut). Telefon ekranında kaydırma olmadan sığmalı.

## 3. Bir dersin yapısı

Bir ders **8–14 adımdır**. Önerilen sıra:

| # | Adım | Tür | Not |
|---|---|---|---|
| 1 | Neden? | `explain`, `tag: 'neden'` | Günlük bir durum veya bir soru. Tanım verme. |
| 2–4 | Fikir | `explain` | Her biri tek fikir. Çoğunda çizim (`viz`). Kural öğretiyorsa `rule` ekle. |
| arada | Hızlı denetim | `quiz` | Az önce anlatılanı hemen sorar. |
| 5–6 | Çözümlü örnek | `example` | `lines`: her satır tek küçük işlem. En çok 7 satır. |
| 7 | Sen yap | `input` | Öğrenci sayı yazar. 1–3 ipucu, sonra çözüm. |
| 8 | Dikkat | `explain`, `tag: 'dikkat'` | En sık yapılan hata ve nedeni. |
| 9 | Soru | `quiz` | Çeldiriciler tipik hataların sonucudur. |
| 10 | Tarih | `explain`, `tag: 'tarih'`, `when`, `who` | Bölüm 6'ya bak. |
| 11 | Nerede kullanılır | `explain`, `tag: 'kullanim'` | Gerçek, somut, öğrencinin tanıdığı 2–3 yer. |
| 12 | Özet | `explain`, `tag: 'ozet'` | 2–3 madde + "Karıştırma: ..." (en çok karıştırılan iki şey). |

Zorunlu olanlar (kod denetler):

- İlk adım `explain`.
- En az **3** soru adımı (`quiz` veya `input`), en az **1** `example`.
- `tarih` (içinde `when`), `kullanim` ve `ozet` etiketli adımlar.
- Art arda en çok **3** `explain`. Dördüncüden önce bir soru veya örnek koy.
- En az **1** soru üreteci (`gens`). Hedef: **3 üreteç**; her biri farklı bir soru türü.

`rule`: adımın öğrettiği kural veya formül, tek cümle (en çok 160 karakter). Öğrencinin **Defter**ine gider. Bir derste 2–5 `rule` olsun.

## 4. Adım türleri

```ts
{ k: 'explain', text, viz?, tag?, when?, who?, rule? }
{ k: 'example', text, viz?, lines: [...] }            // satırlar tek tek açılır
{ k: 'quiz', text, viz?, options: [...], answer: 1, why }   // answer: doğru şıkkın sırası (0'dan başlar)
{ k: 'input', text, viz?, answer: 12, unit?, lowest?, hints: [...], solution }
```

- `quiz.options`: 2–5 şık, her biri en çok 90 karakter, hepsi farklı. Doğru şıkkın yerini derste değiştir (hep aynı sırada olmasın).
- `quiz.why`: doğru yanıtın nedeni (en çok 260 karakter). Yanlış şıkların hangi hatadan çıktığını söylersen daha iyi.
- `input.answer`: sayı (`12`, `-3`), ondalık (`'2,5'`) veya kesir (`'3/4'`). Metin yanıt isteme. `lowest: true` → kesrin sade hâli istenir. Öğrenci `0,75` yazarsa `3/4` ile eşit sayılır.
- `input.hints`: küçük itmeden büyük itmeye. Son ipucu bile yanıtı söylemez. `solution` söyler.
- `example.lines`: her satır en çok 150 karakter. Her satırda **ne yaptığını** söyle: "Her iki taraftan 3 çıkar: $x = 4$".

## 5. Çizimler (`viz`)

Çizim anlatıyorsa kullan; süs için kullanma. Renkler rol taşır: verilen ölçü yeşil, sorulan (`?`, `x`) sarı olur (geo çiziminde kendiliğinden). `tone` değerleri: `fg` `dim` `acc` `ok` `info` `warn` `err` `vio`.

```ts
// Sayı doğrusu: noktalar, zıplamalar (toplama/çıkarma), aralıklar (eşitsizlik)
{ t: 'numline', min: 0, max: 10, step?: 1, labelEvery?: 2, tickText?: [{ x: 3, s: '3:25' }],  // tickText: çentikte sayı yerine yazı
  marks: [{ x: 3, label: '3', tone?: 'info' }],
  jumps: [{ from: 3, to: 8, label: '+5' }],
  ranges: [{ from: -2, to: 3, openFrom: true }] }      // from yoksa −∞, to yoksa +∞

// Kesir: şerit veya daire
{ t: 'frac', items: [{ n: 3, d: 4, label: '3/4' }, { n: 2, d: 3, tone: 'info' }], shape?: 'bar' | 'pie' }

{ t: 'blocks', n: 365, hideCount?: true }               // onluk taban blokları (en çok 999 civarı); hideCount: altta döküm yazmaz (soru için)
{ t: 'dots', groups: [6, 5], perRow?: 5, strike?: 2, labels?: ['6', '5'], tones?: ['acc', 'dim'] }   // pullar; strike: son n pul çizilir; tones: grup başına renk
{ t: 'array', rows: 3, cols: 5, markRows?: 1, hideCount?: true }  // satır × sütun (çarpma, bölme); hideCount: alt yazı yok (soruda yanıtı vermesin)
{ t: 'grid', w: 8, h: 5, rects: [{ x: 1, y: 1, w: 4, h: 3, label: '12', tone? }], cells?: [[0, 0], [1, 0, 'ok']], note? }  // kareli kâğıt; küçük ızgara en az 220 geniş çizilir, not kesilmez; hücreye ton verilebilir
{ t: 'ruler', max: 12, from?: 2, to: 9, unit?: 'cm' }
{ t: 'clock', h: 3, m: 30 }
{ t: 'balance', left: 'x + 3', right: '7', tilt?: -1 | 0 | 1 }   // terazi: denklem resmi (düz metin, LaTeX değil)
{ t: 'table', head?: ['$x$', '$y$'], rows: [['1', '3'], ['2', { s: '5', tone: 'ok' }]] }   // hücreler Md; { s, tone } hücreye zemin rengi verir
{ t: 'formula', tex: 'a^2 + b^2 = c^2', note?: 'Dik üçgende' }   // büyük formül
{ t: 'venn', sets: ['A', 'B'], regions: { a: '5', ab: '3', b: '4', out: '2' }, shade: ['ab'] }  // 2 veya 3 küme; bölgeler: a b c ab ac bc abc out
{ t: 'chart', kind: 'bar' | 'line' | 'pie' | 'hist', data: [{ label: 'Elma', value: 5, tone?: 'err' }], unit?, title?, yMax?, hideValues?, short? }  // short: alçak çizim (uzun metinli adım)  // hideValues: çubuk üstü sayı yok; yMax: eksenin üstü sabit (sürgüyle büyüyen çubuklar); tone: tek çubuğu, noktayı veya daire dilimini renklendirir (karşılaştırılan çift)
{ t: 'tree', root: { label: '60', kids: [{ label: '2', tone: 'ok' }, { label: '30', kids: [...] }] } }  // çarpan ağacı; edge: dal üstü yazı (olasılık ağacı)
{ t: 'ucircle', deg: 130, show: ['sin', 'cos'] }          // birim çember
{ t: 'solid', kind: 'cube' | 'prism' | 'cylinder' | 'cone' | 'sphere' | 'pyramid', labels: { w, d, h, r, s } }

// Fonksiyon grafiği
{ t: 'plot', x: [-4, 4], y: [-3, 7], short?,  // short: alçak çizim (170), uzun metinli adımda telefonda büyük kalır
  fns: [{ f: (x) => x * x - 2, label: 'y = x² − 2', tone?, dash?, from?, to? }],
  pts: [{ x: 0, y: -2, label: 'T', open?: true }],
  segs: [{ a: [0, 0], b: [2, 3], dash: true }],
  segs: [{ a: [0, 0], b: [2, 3], dash: true, arrow?: true }],   // arrow: b ucunda ok (vektör)
  area: { f: (x) => x * x, from: 1, to: 3 },             // eğri ile x ekseni arası boyanır
  area: { f: (x) => x, g: (x) => x * x, from: 0, to: 1 },   // g varsa: iki eğri arası
  areas: [{ f, from, to, tone? }, ...],                  // birden çok bölge (Riemann dikdörtgenleri, olasılık)
  curves: [{ p: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], arrow?, label?, tone?, dash? }],   // parametrik eğri
  field: { f: (x, y) => [-y, x], n?: 11, tone? },        // ok alanı: gradyan, yön alanı, akış (oklar eş boydadır, yalnız yönü gösterir)
  texts: [{ at: [1, 2], s: 'A', tone? }],               // düzlemde serbest yazı (LaTeX yok)
  piTicks?: true,                                        // x ekseni π/2, π, 3π/2 ... ile etiketlenir
  bare?: true,                                           // ızgara, eksen ve sayı yok (grafik olmayan resim: disk, döşeme)
  hideNums?: ['x'],                                      // o eksenin sayıları yazılmaz
  legend?: 'br',                                         // açıklamanın köşesi: tl (varsayılan), tr, bl, br; pencere dışındaki pts çizilmez
  equal?: true,                                          // iki eksende bir birim eş uzunlukta (çember yuvarlak kalır)
  vlines: [1], hlines: [2], tick?, yTick?, xLabel?, yLabel? }   // yTick: yalnız y ekseni adımı; eksene sığmayan tick kendiliğinden uygun adıma döner

// Geometri çizimi. Koordinatlar matematikteki gibi: x sağa, y yukarı. Çizim kendiliğinden ölçeklenir.
{ t: 'geo',
  pts: { A: [0, 0], B: [4, 0], C: [0, 3] },             // nokta adı: tek harf (+ rakam veya '): A, B, P1, A'
  polys: ['ABC', { p: 'ABD', fill: 'acc' }],            // kapalı şekil
  segs: ['AB', { s: 'BC', label: 'x', dash?, tick?: 1, arrow? }],   // tick: eş kenar işareti; 'ABCD' kırık çizgi (A–B–C–D)
  lines: ['AB', { l: 'CD', ray: true }],                // sonsuz doğru / ışın
  circles: [{ c: 'O', r: 3 }, { c: 'O', through: 'A' }],
  arcs: [{ c: 'O', from: 'A', to: 'B', label?, sector?: true }],   // saat yönünün tersine; sector: dilim boyanır
  ellipses: [{ c: 'O', rx: 3, ry: 1, fill?, tone?, dash? }],   // eksenlere paralel elips
  angles: ['ABC', { a: 'ABC', label: '60°' }],          // B köşesindeki açı (BA ile BC arası)
  rights: ['BAC'],                                      // A köşesine dik açı işareti
  texts: [{ at: [1, 1], s: '12 cm²' }],
  hide: ['P'],                                          // hiç çizilmeyen yardımcı nokta (ne nokta ne ad)
  noName: ['Q'],                                        // nokta çizilir, adı yazılmaz
  ptTone: { A: 'acc', B: 'info' },                      // büyük renkli nokta (çizge boyama)
  axes: true,                                           // koordinat eksenleri ve ızgara
  note: 'Şekil ölçekli değildir.' }

// Sürgülü çizim: öğrenci bir sayıyı değiştirir, çizim ve alt yazı değişir
{ t: 'dyn', param: { label: 'Adım',  /* etikette $n$ gibi formül olabilir */ min: 1, max: 6, step?: 1, value: 2, unit? },
  view: (v) => ({ t: 'numline', min: 0, max: 24, jumps: [...] }),
  caption: (v) => `...`,
  play?: true }                                          // oynat düğmesi: değer min'den max'a kendiliğinden yürür (animasyon)
```

Kurallar:

- Geometri çiziminde açı ölçüleri ve kenar uzunlukları çizimle **tutarlı** olsun (30°-60°-90° diyorsan noktaları ona göre hesapla). Tutarlı değilse `note: 'Şekil ölçekli değildir.'` yaz.
- Etiket kısa olsun: `'5 cm'`, `'x'`, `'60°'`, `'?'`. Etikette LaTeX yok; düz metin ve Unicode (`²`, `√`, `π`, `α`, `β`, `θ`) kullan.
- Bir çizimde en çok ~7 öğe. Kalabalık çizim öğretmez.
- Her derste en az bir `dyn` (sürgü) olması iyidir; zorunlu değildir. Fikir "değişince ne olur?" sorusuna uyuyorsa kullan.
- `play: true` yalnız hareketin kendisi öğretiyorsa: bir noktanın eğri üzerinde yürümesi, bir algoritmanın adımları, bir toplamın terim terim büyümesi, bir limitin yaklaşması. Adım sayısı 8–150 arası olsun (az adım: kare kare ilerler; çok adım: akıcı hareket).
- Soru üreteçlerinde de `viz` kullanabilirsin (özellikle geometri, grafik, kesir, sayı doğrusu).

## 6. Tarih ve kullanım adımları

- Tarih adımı için önce `src/content/history.ts` dosyasına bak. Dersinle ilgili bir olay varsa **onun bilgilerini** kullan (tarih, kişi, yer). `when` ve `who` alanlarını oradaki gibi yaz.
- Uyan olay yoksa yalnız **emin olduğun**, yaygın bilinen bir bilgi yaz. Kesin tarih bilmiyorsan "dolayı" de ("MÖ 300 dolayı", "17. yüzyıl"). İsim, tarih, alıntı **uydurma**. Emin değilsen kavramın hangi ihtiyaçtan doğduğunu anlat ve `when` alanına dönemi yaz.
- Tarih adımı şunu yanıtlar: Bu fikir **ne zaman**, **kim** tarafından, **hangi ihtiyaçtan** bulundu?
- Kullanım adımı gerçek ve somut olsun: "Mühendislikte kullanılır" yetmez. "Köprü halatının eğrisi bir paraboldür" gibi yaz.

## 7. Soru üreteçleri (`gens`)

Pratik ve Test bölümleri soruları buradan üretir. Bir üreteç her çağrıda **farklı sayılarla** bir soru yapar. Yanıtı kod hesaplar; elle yazılmış yanıt yoktur.

```ts
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, tex, gcd, lcm, poly, sgn, sqrtTex, primeFactors, divisors, comb, perm, fact, isPrime, simp, tr } from '../../core/num';

(r, lv) => {
  const a = r.int(2, lv === 1 ? 9 : 20);     // r: int(a, b), nz(a, b) (0 olmaz), pick(list), shuffle(list), bool(p?)
  const b = r.int(2, 9);
  return numQ({
    text: `$${a} \\cdot ${b}$ işleminin sonucu kaçtır?`,
    ans: a * b,
    wrong: [a + b, a * (b + 1), a * b - a],    // tipik hataların sonuçları; eksik kalırsa yakın değerler eklenir
    sol: [`$${a} \\cdot ${b} = ${a * b}$`],     // çözüm: 1–8 satır, her satır tek adım
    unit?: 'cm', hint?: '...', viz?: {...},
  });
}
```

- `numQ({ ans, wrong? })`: yanıt sayı. `fracQ({ ans: [pay, payda], wrong?: [[p, q], ...] })`: yanıt kesir (kendiliğinden sadeleşir). `mcq({ right, wrong: [...] })`: yanıt metin veya ifade (en az 4 yanlış şık yaz).
- `lv`: 1 kolay (dersin ilk örneği düzeyi), 2 orta, 3 zor. TYT/AYT/geometride 3. seviye **sınav düzeyi** olsun: iki fikri birleştir, tuzak koy.
- **Çeldiriciler tipik hatalardan gelsin**: işaret hatası, yanlış formül, işlemi yarıda bırakma, pay ile paydayı karıştırma. Rastgele sayı çeldirici değildir.
- Sayıları öyle seç ki sonuç **temiz** çıksın (tam sayı veya sade kesir). Bölme varsa önce sonucu seç, sonra çarparak soruyu kur.
- Aynı üreteç 40 kez çalışınca en az **6 farklı soru** vermeli; şıklar birbirinden farklı olmalı; ilkokul/ortaokulda en az **3**, tyt/ayt/geometride en az **4** yanlış şık olmalı.
- `sol` çözümü **adım adım** göstersin; son satır sonucu söylesin. Her satır en çok 170 karakter.
- Soru metni en çok 420 karakter. Problem sorularında adları ve nesneleri değiştir (`r.pick(['Ali', 'Ece', 'Can', 'Elif'])`).
- LaTeX içinde sayı yazarken `tex(x)` kullan (ondalık virgül ve binlik boşluk). Kesir için `fr(pay, payda)`. Polinom için `poly([1, -3, 2])` → `x^2 - 3x + 2`. İşaretli terim için `sgn(-3, 'x')` → `- 3x`.
- Negatif sayıyı işlemde paranteze al: `$5 \\cdot (-3)$`.
- `Math.random` kullanma; yalnız `r`.

## 8. Denetim

Dosyanı yazınca şu iki komutu çalıştır ve **hata kalmayana kadar** düzelt:

```bash
node scripts/tc.mjs src/content/<kademe>/<dosya>.ts                     # tür denetimi (yalnız senin dosyan)
ONLY=<kademe>/<dosya-başı> npx vitest run tests/content.test.ts          # içerik kuralları
SAMPLES=1 ONLY=<kademe>/<dosya-başı> npx vitest run tests/content.test.ts  # üretilen soru örneklerini de yazdırır
```

Sonra `SAMPLES=1` çıktısını **oku**: her soru matematikçe doğru mu, tek doğru yanıtı var mı, çözüm sonuca varıyor mu, çeldiricilerden biri de doğru olmuyor mu? Derslerdeki `quiz` ve `input` yanıtlarını da elle bir kez daha hesapla. Bu denetimi kod yapamaz; sen yaparsın.

## 9. Dosya biçimi

```ts
// <Kademe> · <Ünite adı>
import type { Lesson } from '../types';
import { numQ } from '../../core/q';

const birinci: Lesson = { id: '<plan.ts içindeki kimlik>', goal: 'Bu dersten sonra ... yapabilirsin.', steps: [...], gens: [...] };
// ...
export default [birinci, ikinci] satisfies Lesson[];   // sıra plan.ts ile aynı
```

- Ders kimlikleri ve sıraları `plan.ts` ile **aynı** olmalı. Başlıklar `plan.ts` içindedir; ders dosyasında başlık yok.
- Yalnız kendi dosyanı yaz. Başka dosyayı değiştirme. Yeni bağımlılık ekleme.
- Kod yorumları İngilizce ve kısa; öğrencinin gördüğü her metin Türkçe.

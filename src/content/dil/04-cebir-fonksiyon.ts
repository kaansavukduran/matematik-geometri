// Matematiğin dili · Cebir, fonksiyon ve sayma
import type { Lesson, Rng } from '../types';
import { mcq, numQ } from '../../core/q';
import { comb, fact } from '../../core/num';

const indisToplam: Lesson = {
  id: 'dil-indis-toplam',
  goal: 'Bu dersten sonra a_n indislerini, Σ toplam ve Π çarpım sembollerini açıp okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Yüz tane sayıyı ayrı ayrı harflerle ($a, b, c, \\ldots$) adlandıramaz, $1 + 2 + \\cdots + 100$ gibi uzun toplamları her seferinde yazamayız. İndis ve $\\sum$ bu uzunluğu tek işarete indirir.',
      viz: { t: 'formula', tex: '\\sum_{k=1}^{4} k = 1 + 2 + 3 + 4', note: 'Alttaki başlangıç, üstteki bitiş, sağdaki toplanan terimdir.' },
    },
    {
      k: 'explain',
      text: 'Harfin sağ altındaki küçük sayı **indistir** ($a_1, a_2, a_3$): üs değildir, sadece sıra etiketidir.\n\n**Büyük Sigma** ($\\sum$) indisi alttan üste birer birer artırır ve çıkan terimleri **toplar**.',
      rule: 'Alt indis ($a_n$) sıra etiketidir; $\\sum$ alttan üste terimleri toplar, $\\prod$ çarpar.',
      viz: {
        t: 'dyn',
        param: { label: 'Üst sınır $n$', min: 1, max: 6, value: 3 },
        view: (v) => ({
          t: 'formula',
          tex: `\\sum_{k=1}^{${v}} k = ${Array.from({ length: v }, (_, i) => i + 1).join(' + ')} = ${(v * (v + 1)) / 2}`,
        }),
        caption: (v) => `$k = 1$\'den $${v}$\'e kadar toplam: $${(v * (v + 1)) / 2}$.`,
      },
    },
    {
      k: 'quiz',
      text: '$\\sum_{k=1}^{3} 2k$ ifadesinin açık toplamı hangisidir?',
      options: ['$2 + 4 + 6$', '$1 + 2 + 3$', '$2 \\cdot 4 \\cdot 6$', '$2 + 3 + 4$'],
      answer: 0,
      why: '$k$ sırasıyla $1, 2, 3$ olur; $2k$ terimleri $2, 4, 6$ çıkar ve toplanır: $2 + 4 + 6$.',
    },
    {
      k: 'explain',
      text: '**Büyük Pi** ($\\prod$) toplam sembolüyle birebir aynı kuralda çalışır, ama terimleri toplamak yerine **çarpar**.\n\nÖrneğin $\\prod_{k=1}^{4} k = 1 \\cdot 2 \\cdot 3 \\cdot 4 = 24$ olur.',
      rule: '$\\prod_{k=1}^{n} a_k$, $a_1 \\cdot a_2 \\cdots a_n$ çarpımının kısa yazımıdır.',
      viz: { t: 'formula', tex: '\\prod_{k=1}^{4} k = 1 \\cdot 2 \\cdot 3 \\cdot 4 = 24' },
    },
    {
      k: 'example',
      text: '$\\sum_{k=2}^{4} (k + 1)$ toplamını adım adım açalım.',
      lines: [
        'Başlangıç $k = 2$, bitiş $k = 4$; yani $k = 2, 3, 4$ değerleri alınır.',
        '$k = 2 \\Rightarrow 2 + 1 = 3$.',
        '$k = 3 \\Rightarrow 3 + 1 = 4$.',
        '$k = 4 \\Rightarrow 4 + 1 = 5$.',
        'Toplam: $3 + 4 + 5 = 12$.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\prod_{k=1}^{3} (k + 1)$ çarpımının sonucu kaçtır?',
      options: ['$9$', '$12$', '$24$', '$6$'],
      answer: 2,
      why: '$k = 1, 2, 3$ için terimler $2, 3, 4$ olur; çarpımları $2 \\cdot 3 \\cdot 4 = 24$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Toplamın içindeki sayaç harfinin ($k, i, j$) adı sonucu değiştirmez.\n\n$\\sum_{k=1}^{3} k$ ile $\\sum_{i=1}^{3} i$ aynı toplamı ($1 + 2 + 3 = 6$) gösterir.',
    },
    {
      k: 'input',
      text: '$\\sum_{k=1}^{4} 2k$ toplamının sonucu kaçtır?',
      answer: 20,
      hints: ['$k = 1, 2, 3, 4$ değerlerini $2k$ içinde yerine yaz.', '$2 + 4 + 6 + 8$ toplamını hesapla.'],
      solution: '$2 + 4 + 6 + 8 = 20$ bulunur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1755',
      who: 'Leonhard Euler',
      text: 'Leonhard Euler 1755\'te Yunanca büyük Sigma ($\\Sigma$) harfini toplam işareti olarak kullandı. Büyük Pi ($\\Pi$) ise 1812\'de Carl Friedrich Gauss ile yaygınlaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'İstatistikte ortalama formülü ($\\frac{1}{n}\\sum x_i$), makine öğrenmesinde hata toplamı ve yazılımdaki `for` döngüleri doğrudan $\\sum$ ve $\\prod$ düşüncesidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Alt indis ($a_k$) sıra numarasıdır, kuvvet değildir.\n- $\\sum$ toplar, $\\prod$ çarpar; alt sınır başlangıç, üst sınır bitiştir.\n- Karıştırma: Büyük $\\Pi$ çarpım sembolüdür, küçük $\\pi \\approx 3,14$ çember sabitidir.',
    },
  ],
  gens: [
    (r: Rng) => {
      const n = r.int(3, 5);
      const c = r.int(1, 5);
      const mode = r.bool();
      const terms = Array.from({ length: n }, (_, i) => (mode ? (i + 1) * c : i + 1 + c));
      const ans = terms.reduce((a, b) => a + b, 0);
      const expr = mode ? (c === 1 ? 'k' : `${c}k`) : `(k + ${c})`;
      return numQ({
        text: `$\\sum_{k=1}^{${n}} ${expr}$ toplamının sonucu kaçtır?`,
        ans,
        wrong: [ans + c, ans - c, terms[terms.length - 1]],
        sol: [`Terimler: $${terms.join(' + ')} = ${ans}$.`],
      });
    },
    (r: Rng) => {
      const a = r.int(1, 3);
      const len = r.int(2, 3);
      const b = a + len;
      const terms = Array.from({ length: len + 1 }, (_, i) => a + i);
      const ans = terms.reduce((p, x) => p * x, 1);
      const sum = terms.reduce((s, x) => s + x, 0);
      return numQ({
        text: `$\\prod_{k=${a}}^{${b}} k$ çarpımının sonucu kaçtır?`,
        ans,
        wrong: [sum, ans + b, Math.max(1, ans - a)],
        sol: [`$\\prod$ terimleri çarpar: $${terms.join(' \\cdot ')} = ${ans}$.`],
      });
    },
    (r: Rng) => {
      const n = r.int(3, 8);
      const cases: [string, string, string[]][] = [
        [`\\sum_{k=1}^{${n}} k`, `$1$\'den $${n}$\'e kadar sayıların toplamı`, [`$1$\'den $${n}$\'e kadar sayıların çarpımı`, `yalnız $${n}$ sayısı`, `$${n}$ tane $1$\'in çarpımı`]],
        [`\\prod_{k=1}^{${n}} k`, `$1$\'den $${n}$\'e kadar sayıların çarpımı`, [`$1$\'den $${n}$\'e kadar sayıların toplamı`, `$${n}$ sayısının karesi`, `$1$ ile $${n}$\'in toplamı`]],
      ];
      const [tex, right, wrong] = r.pick(cases);
      return mcq({
        text: `$${tex}$ ifadesi Türkçe nasıl okunur?`,
        right,
        wrong,
        sol: [`$${tex}$: ${right}.`],
      });
    },
  ],
};

const fonksiyonOkuma: Lesson = {
  id: 'dil-fonksiyon-okuma',
  goal: 'Bu dersten sonra f: A → B, x ↦ f(x), f⁻¹ ve f ∘ g fonksiyon yazımlarını hatasız okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Fonksiyon, her girdiye tek bir çıktı veren kuraldır. Matematik bu makinenin hem giriş–çıkış kümelerini hem de kuralını iki farklı okla yazar.',
      viz: {
        t: 'table',
        head: ['Yazım', 'Okunuşu', 'Anlamı'],
        rows: [
          ['$f: A \\to B$', '$f$, $A$\'dan $B$\'ye', 'Tanım ve değer kümesi'],
          ['$x \\mapsto 2x$', '$x$, $2x$\'e eşlenir', 'Tekil eleman kuralı'],
          ['$f(3) = 6$', '$f$ üç eşittir altı', '$3$ girdisinin çıktısı'],
          ['$f^{-1}$', '$f$\'nin tersi', 'Ters fonksiyon'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Düz ok ($\\to$) **kümeler** arasında kullanılır: $f: \\mathbb{R} \\to \\mathbb{R}$.\n\nSol ucunda dik çizgi olan kuyruklu ok ($\\mapsto$) ise **eleman kuralını** gösterir: $x \\mapsto x^2 + 1$.',
      rule: '$\\to$ tanım kümesinden değer kümesine; $\\mapsto$ bir girdiden çıktısına gider.',
      viz: { t: 'formula', tex: 'f: \\mathbb{R} \\to [0, \\infty),\\; x \\mapsto x^2', note: 'Önce kümeler ($\\to$), sonra eleman kuralı ($\\mapsto$).' },
    },
    {
      k: 'quiz',
      text: '$g: \\mathbb{Z} \\to \\mathbb{N}$ yazısında $\\mathbb{Z}$ neyi gösterir?',
      options: ['Çıktı (değer) kümesini', 'Girdi (tanım) kümesini', 'Ters fonksiyonu', 'Değişkenin değerini'],
      answer: 1,
      why: 'Okun solundaki küme ($\\mathbb{Z}$) girdilerin alındığı **tanım kümesidir**; sağındaki ($\\mathbb{N}$) değer kümesidir.',
    },
    {
      k: 'explain',
      text: 'İki fonksiyon art arda uygulandığında **bileşke** ($f \\circ g$) yazılır.\n\n$(f \\circ g)(x) = f(g(x))$ demektir: önce içteki $g$, sonra dıştaki $f$ çalışır.',
      rule: '$(f \\circ g)(x) = f(g(x))$: bileşke sağdan sola (içten dışa) uygulanır.',
    },
    {
      k: 'example',
      text: '$f: \\mathbb{R} \\to \\mathbb{R},\\; x \\mapsto 3x - 1$ fonksiyonunda $f(4)$ değerini bulalım.',
      lines: [
        '$x \\mapsto 3x - 1$ kuralı $f(x) = 3x - 1$ ile aynıdır.',
        'Parantez içindeki $4$, çarpma değil girdidir: $x$ yerine $4$ yazılır.',
        '$f(4) = 3 \\cdot 4 - 1 = 11$ bulunur.',
      ],
    },
    {
      k: 'quiz',
      text: '$f(x)$ yazımındaki parantez ne anlama gelir?',
      options: ['$f$ ile $x$\'in çarpımı', '$f$ fonksiyonunun $x$ girdisindeki çıktısı', '$x$\'in $f$\'ye bölümü', '$f$ kümesinin elemanı'],
      answer: 1,
      why: 'Fonksiyon dilinde $f(x)$, "$f$ çarpı $x$" değil "$f$\'nin $x$ noktasındaki değeri" demektir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$f^{-1}(x)$ ifadesindeki $-1$ kuvvet değil, **ters fonksiyon** işaretidir.\n\nYani $f^{-1}(x)$ genel olarak $\\frac{1}{f(x)}$ demek değildir!',
    },
    {
      k: 'input',
      text: '$f(x) = 2x + 3$ ve $g(x) = x + 1$ ise $(f \\circ g)(2)$ kaçtır?',
      answer: 9,
      hints: ['Önce içteki $g(2)$ değerini hesapla.', '$g(2) = 3$ bulunur; şimdi $f(3)$ hesapla.'],
      solution: '$g(2) = 2 + 1 = 3$ ve $f(3) = 2 \\cdot 3 + 3 = 9$ olur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1734',
      who: 'Leonhard Euler',
      text: '$f(x)$ yazımını ilk kez Leonhard Euler 1734\'te kullandı. Modern $f: A \\to B$ ok gösterimi ise 20. yüzyılda topoloji ve cebirle standartlaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yazılımda bir fonksiyonun tip imzası (`fn(x: number) -> string`) birebir matematikteki $f: A \\to B$ yazımının devamıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $f: A \\to B$ kümeleri, $x \\mapsto f(x)$ kuralı anlatır.\n- $(f \\circ g)(x) = f(g(x))$ içten dışa okunur.\n- Karıştırma: $f(x)$ çarpma değildir; $f^{-1}$ de $\\frac{1}{f}$ değildir.',
    },
  ],
  gens: [
    (r: Rng) => {
      const a = r.int(2, 6);
      const b = r.int(1, 7);
      const x = r.int(2, 6);
      const ans = a * x + b;
      return numQ({
        text: `$f: \\mathbb{R} \\to \\mathbb{R},\\; x \\mapsto ${a}x + ${b}$ kuralına göre $f(${x})$ kaçtır?`,
        ans,
        wrong: [a + b + x, a * x - b, a * (x + b)],
        sol: [`$x \\mapsto ${a}x + ${b}$ kuralında $x = ${x}$ yazılır.`, `$f(${x}) = ${a} \\cdot ${x} + ${b} = ${ans}$.`],
      });
    },
    (r: Rng) => {
      const a = r.int(2, 4);
      const b = r.int(1, 5);
      const c = r.int(1, 4);
      const x = r.int(1, 4);
      const gx = x + c;
      const ans = a * gx + b;
      const rev = a * x + b + c;
      return numQ({
        text: `$f(x) = ${a}x + ${b}$ ve $g(x) = x + ${c}$ ise $(f \\circ g)(${x})$ kaçtır?`,
        ans,
        wrong: [rev, ans + a, ans - b],
        sol: [`$(f \\circ g)(${x}) = f(g(${x}))$.`, `$g(${x}) = ${gx}$, ardından $f(${gx}) = ${a} \\cdot ${gx} + ${b} = ${ans}$.`],
      });
    },
    (r: Rng) => {
      const pairs: [string, string, string][] = [
        ['f: A \\to B', '$f$, $A$ tanım kümesinden $B$ değer kümesine fonksiyondur', 'Düz ok kümeler arası geçişi belirtir.'],
        ['x \\mapsto x^2', 'her $x$ elemanı karesine eşlenir', 'Kuyruklu ok eleman kuralını gösterir.'],
        ['f \\circ g', 'önce $g$, sonra $f$ uygulanan bileşke fonksiyon', 'Bileşke sağdan sola uygulanır.'],
        ['f^{-1}', '$f$ fonksiyonunun tersi', 'Üstteki $-1$ ters fonksiyon işaretidir.'],
      ];
      const [tex, right, why] = r.pick(pairs);
      const wrong = r.shuffle(pairs.filter((p) => p[0] !== tex)).map((p) => p[1]);
      const prefix = r.pick(['Fonksiyon dilinde', 'Matematik yazımında', 'Okuma kuralına göre']);
      return mcq({
        text: `${prefix} $${tex}$ ifadesi nasıl okunur?`,
        right,
        wrong,
        sol: [`$${tex}$: ${right}.`, why],
      });
    },
  ],
};

const saymaSinir: Lesson = {
  id: 'dil-sayma-sinir',
  goal: 'Bu dersten sonra |x|, n!, C(n,k), a | b, ± ve ∞ sembollerini tek bakışta okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sayma, bölünebilme ve sınır ifadeleri sık tekrar ettiği için kendi kısa sembollerini kazanmıştır. Bunları doğru okumak lise matematiğini çok hızlandırır.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Örnek'],
        rows: [
          ['$|x|$', 'mutlak değer', '$|-4| = 4$'],
          ['$n!$', '$n$ faktöriyel', '$4! = 24$'],
          ['$\\binom{n}{k}$', '$n$\'den $k$ seç', '$\\binom{5}{2} = 10$'],
          ['$a \\mid b$', '$a$, $b$\'yi tam böler', '$3 \\mid 12$'],
          ['$\\pm$', 'artı veya eksi', '$x = \\pm 3$'],
          ['$\\infty$', 'sonsuz', '$x \\to +\\infty$'],
        ],
      },
    },
    {
      k: 'explain',
      text: '$|x|$ sayının sıfıra uzaklığıdır, asla negatif çıkmaz.\n\n$n!$ ise $1$\'den $n$\'ye kadar tam sayıların çarpımıdır ($4! = 4 \\cdot 3 \\cdot 2 \\cdot 1 = 24$, tanım gereği $0! = 1$).',
      rule: '$|x|$ sıfıra uzaklıktır; $n!$ ($1 \\cdots n$ çarpımı) sıralama sayısını, $\\binom{n}{k}$ seçme sayısını verir.',
    },
    {
      k: 'quiz',
      text: '$\\binom{5}{2}$ gösterimi neyi ifade eder?',
      options: ['$5$ bölü $2$ kesrini', '$5$ elemanlı kümeden $2$ eleman seçme sayısını', '$5$ üzeri $2$ kuvvetini', '$5$ ile $2$\'nin farkını'],
      answer: 1,
      why: 'Parantez içinde kesir çizgisi olmadan üst üste yazım **kombinasyondur**: "$5$\'in $2$\'li kombinasyonu" ($10$).',
    },
    {
      k: 'explain',
      text: '$a \\mid b$ yazısı bir bölme işlemi değil, **bir cümledir**: "$a$, $b$\'yi kalansız böler."\n\n$\\pm$ ise iki ayrı değeri kısaltır: $x = \\pm 5$ demek $x = 5 \\lor x = -5$ demektir.',
      rule: '$a \\mid b$ kesir değil "$a$, $b$\'yi tam böler" yargısıdır; $\\pm$ artı ve eksi iki durumu birleştirir.',
    },
    {
      k: 'example',
      text: 'Üç sembolü birlikte hesaplayalım: $|-7|$, $3!$ ve $\\binom{4}{2}$.',
      lines: [
        '$|-7| = 7$ (eksi yedinin sıfıra uzaklığı yedidir).',
        '$3! = 3 \\cdot 2 \\cdot 1 = 6$.',
        '$\\binom{4}{2} = \\frac{4 \\cdot 3}{2 \\cdot 1} = 6$ ($4$ kişiden $2$ kişilik ekip seçmek).',
      ],
    },
    {
      k: 'quiz',
      text: '$4 \\mid 20$ ifadesi nasıl okunur?',
      options: ['$4$ bölü $20$', '$4$, $20$\'yi tam böler', '$4$ ile $20$ paraleldir', '$20$, $4$\'ü tam böler'],
      answer: 1,
      why: 'Dikey çizgi "$a \\mid b$" soldaki sayının sağdakini kalansız böldüğünü söyler: $4$, $20$\'yi tam böler.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\infty$ (sonsuz) normal bir sayı değildir; bu yüzden $\\infty - \\infty = 0$ gibi aritmetik kuralları uygulanmaz. Sadece sınırsız büyüme yönünü anlatır.',
    },
    {
      k: 'input',
      text: '$|-6| + 3!$ işleminin sonucu kaçtır?',
      answer: 12,
      hints: ['$|-6| = 6$ olur.', '$3! = 3 \\cdot 2 \\cdot 1 = 6$ olur; ikisini topla.'],
      solution: '$|-6| = 6$ ve $3! = 6$ olduğundan $6 + 6 = 12$ bulunur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1655, 1808 ve 1841',
      who: 'Wallis, Kramp ve Weierstrass',
      text: 'Sonsuzluk ($\\infty$) işaretini 1655\'te John Wallis, faktöriyeli ($n!$) 1808\'de Christian Kramp, mutlak değer çizgilerini ($|x|$) ise 1841\'de Karl Weierstrass yaygınlaştırdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Şifre kombinasyonları ($n!$, $\\binom{n}{k}$), ölçüm hata payları ($10 \\pm 0,2$ cm) ve kriptografide bölünebilme ($p \\mid n$) bu sembollerle yazılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $|x|$ mutlak değer, $n!$ faktöriyel, $\\binom{n}{k}$ kombinasyon.\n- $a \\mid b$ tam bölme yargısı, $\\pm$ artı-eksi, $\\infty$ sınırsız büyüme.\n- Karıştırma: $\\binom{5}{2}$ kesir ($\\frac{5}{2}$) değildir; $a \\mid b$ de bölme ($a/b$) değildir.',
    },
  ],
  gens: [
    (r: Rng) => {
      const n = r.int(3, 5);
      const a = r.int(2, 9);
      const ans = fact(n) + a;
      return numQ({
        text: `$|-${a}| + ${n}!$ işleminin sonucu kaçtır?`,
        ans,
        wrong: [fact(n) - a, n + a, fact(n) * a],
        sol: [`$|-${a}| = ${a}$ ve $${n}! = ${fact(n)}$.`, `Toplam: $${a} + ${fact(n)} = ${ans}$.`],
      });
    },
    (r: Rng) => {
      const n = r.int(4, 7);
      const k = r.int(2, Math.min(3, n - 1));
      const ans = comb(n, k);
      return numQ({
        text: `$\\binom{${n}}{${k}}$ kombinasyonunun değeri kaçtır?`,
        ans,
        wrong: [n * k, ans + n, Math.max(1, ans - k)],
        sol: [`$\\binom{${n}}{${k}} = \\frac{${n}!}{${k}!(${n}-${k})!} = ${ans}$.`],
      });
    },
    (r: Rng) => {
      const a = r.int(2, 7);
      const k = r.int(2, 6);
      const b = a * k;
      const cases: [string, string, string[]][] = [
        [`${a} \\mid ${b}`, `$${a}$, $${b}$ sayısını tam böler`, [`$${a}$ bölü $${b}$ kesri`, `$${b}$, $${a}$ sayısını tam böler`, `$${a}$ ile $${b}$ paraleldir`]],
        [`x = \\pm ${a}`, `$x$ eşittir $${a}$ veya $-${a}$`, [`$x$ yalnız $${a}$ değerini alır`, `$x$ sayısı $${a}$ değerinden büyüktür`, `$x$ ile $${a}$ yaklaşıktır`]],
        [`\\binom{${b}}{${a}}`, `$${b}$ elemandan $${a}$ eleman seçme sayısı`, [`$${b}$ bölü $${a}$ kesri`, `$${b}$ üzeri $${a}$`, `$${b}$ faktöriyel`]],
      ];
      const [tex, right, wrong] = r.pick(cases);
      return mcq({
        text: `$${tex}$ yazısı Türkçe nasıl okunur?`,
        right,
        wrong,
        sol: [`$${tex}$: ${right}.`],
      });
    },
  ],
};

export default [indisToplam, fonksiyonOkuma, saymaSinir] satisfies Lesson[];

// Matematiğin dili · Geometri, kalkülüs ve cümleler
import type { Lesson, Rng } from '../types';
import { mcq, numQ } from '../../core/q';

const geometriSembol: Lesson = {
  id: 'dil-geometri-sembol',
  goal: 'Bu dersten sonra π, θ, ⊥, ∥, ∠, △, ≅ ve ∼ geometri sembollerini doğru okuyup yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir şekli sözle tarif etmek sayfalar sürer. Geometri sembolleri doğruların dikliğini, paralelliğini, açıları ve üçgen ilişkilerini şeklin küçük resimleriyle anlatır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [0, 3] },
        polys: [{ p: 'ABC', fill: 'info' }],
        rights: ['BAC'],
        angles: [{ a: 'ABC', label: 'θ', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: 'İşaretlerin çoğu şeklinin kendisini andırır: $\\perp$ dik kesişen çizgi (**diktir**), $\\parallel$ hiç kesişmeyen iki çizgi (**paraleldir**), $\\angle$ açı, $\\triangle$ üçgendir.',
      rule: '$\\perp$ diklik, $\\parallel$ paralellik, $\\angle$ açı, $\\triangle$ üçgen, $\\cong$ eşlik, $\\sim$ benzerlik gösterir.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Örnek'],
        rows: [
          ['$\\perp$', 'diktir ($90^\\circ$)', '$d_1 \\perp d_2$'],
          ['$\\parallel$', 'paraleldir', '$AB \\parallel CD$'],
          ['$\\angle$', 'açısı', '$\\angle ABC = 60^\\circ$'],
          ['$\\triangle$', 'üçgeni', '$\\triangle ABC$'],
          ['$\\cong$ / $\\sim$', 'eştir / benzerdir', '$\\triangle ABC \\sim \\triangle DEF$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$\\angle ABC$ yazımında açının **köşesi** hangi noktadır?',
      options: ['$A$', '$B$', '$C$', 'Üçü de köşedir'],
      answer: 1,
      why: 'Üç harfli açı adında ortadaki harf ($B$) her zaman açının köşesidir.',
    },
    {
      k: 'explain',
      text: '**Eşlik** ($\\cong$) hem biçimin hem boyutun birebir aynı olduğunu söyler. **Benzerlik** ($\\sim$) ise açıların eşit, kenarların orantılı olduğunu bildirir.\n\nHarflerin **sırası** hangi köşenin hangisine karşılık geldiğini gösterir.',
      rule: '$\\triangle ABC \\cong \\triangle DEF$ yazımında 1. köşe 1. köşeye ($A \\leftrightarrow D$), 2. köşe 2. köşeye eşleşir.',
    },
    {
      k: 'example',
      text: '$d_1 \\perp d_3 \\land d_2 \\perp d_3 \\therefore d_1 \\parallel d_2$ geometri cümlesini okuyalım.',
      lines: [
        '$d_1 \\perp d_3$: "$d_1$ doğrusu $d_3$\'e diktir."',
        '$\\land$: "ve"',
        '$d_2 \\perp d_3$: "$d_2$ doğrusu $d_3$\'e diktir."',
        '$\\therefore d_1 \\parallel d_2$: "O hâlde $d_1$ ile $d_2$ paraleldir."',
      ],
    },
    {
      k: 'quiz',
      text: '$\\triangle ABC \\sim \\triangle KLM$ ise $\\angle B$ açısı hangisine eşittir?',
      options: ['$\\angle K$', '$\\angle L$', '$\\angle M$', '$\\angle A$'],
      answer: 1,
      why: 'Harf sırasına göre 2. köşe olan $B$, diğer üçgende 2. köşe olan $L$ ile eşleşir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Bilinmeyen açılar genelde Yunan harfleriyle adlandırılır: $\\theta$ (teta), $\\alpha$ (alfa), $\\beta$ (beta). $\\pi$ ise her çemberin çevre/çap oranıdır ($\\approx 3,14$).',
    },
    {
      k: 'input',
      text: '$\\triangle ABC \\cong \\triangle DEF$ ve $\\angle A = 50^\\circ$, $\\angle E = 60^\\circ$ ise $\\angle C$ kaç derecedir?',
      answer: 70,
      unit: '°',
      hints: ['Eşlik sırasına göre $\\angle B = \\angle E = 60^\\circ$ olur.', 'Üçgenin iç açıları toplamı $180^\\circ$\'dir: $180 - 50 - 60$.'],
      solution: '$\\angle B = \\angle E = 60^\\circ$ olduğundan $\\angle C = 180^\\circ - 50^\\circ - 60^\\circ = 70^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1706 ve 1937',
      who: 'William Jones ve Mustafa Kemal Atatürk',
      text: 'William Jones 1706\'da çember oranı için $\\pi$ harfini seçti. 1937\'de ise Mustafa Kemal Atatürk üçgen, açı, paralel, dikey gibi bugünkü Türkçe geometri terimlerini kaleme aldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Mimari teknik çizimlerde diklik ($\\perp$), paralellik ($\\parallel$) ve ölçekli maketlerde benzerlik ($\\sim$) birebir bu dille okunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\perp$ dik, $\\parallel$ paralel, $\\angle$ açı (köşe ortada), $\\triangle$ üçgen.\n- $\\cong$ eş (aynı boyut), $\\sim$ benzer (orantılı boyut); harf sırası kritiktir.\n- Karıştırma: $\\triangle$ üçgen adı, $\\Delta$ (Delta) ise değişim miktarıdır.',
    },
  ],
  gens: [
    (r: Rng) => {
      const items: [string, string, string][] = [
        ['\\perp', 'diktir ($90^\\circ$)', 'İki doğrunun dik kesiştiğini söyler.'],
        ['\\parallel', 'paraleldir', 'İki doğrunun kesişmediğini söyler.'],
        ['\\cong', 'eştir (hem biçim hem boyut aynı)', 'Eşlik işaretidir.'],
        ['\\sim', 'benzerdir (açılar eşit, kenarlar orantılı)', 'Benzerlik işaretidir.'],
        ['\\angle', 'açısı', 'Açı adlandırma sembolüdür.'],
        ['\\triangle', 'üçgeni', 'Üçgen adlandırma sembolüdür.'],
        ['\\pi', 'çemberin çevresinin çapına oranı', 'Sabit irrasyonel sayıdır ($\\approx 3,14$).'],
        ['\\theta', 'bilinmeyen açı (teta)', 'Açıları gösteren yaygın Yunan harfidir.'],
      ];
      const [sym, right, note] = r.pick(items);
      const wrong = r.shuffle(items.filter((x) => x[0] !== sym)).slice(0, 3).map((x) => x[1]);
      return mcq({
        text: `Geometri dilinde $${sym}$ sembolü neyi gösterir?`,
        right,
        wrong,
        sol: [`$${sym}$: ${right}.`, note],
      });
    },
    (r: Rng) => {
      const a = r.int(30, 75);
      const b = r.int(35, 75);
      const c = 180 - a - b;
      return numQ({
        text: `$\\triangle ABC \\cong \\triangle DEF$ ve $\\angle A = ${a}^\\circ$, $\\angle E = ${b}^\\circ$ ise $\\angle C$ kaç derecedir?`,
        ans: c,
        unit: '°',
        wrong: [a, b, 180 - a],
        sol: [`Eşlik sırasından $\\angle B = \\angle E = ${b}^\\circ$.`, `$\\angle C = 180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$.`],
      });
    },
    (r: Rng) => {
      const sets: [string, string, string][] = [
        ['A', 'B', 'C'],
        ['K', 'L', 'M'],
        ['P', 'R', 'S'],
        ['D', 'E', 'F'],
        ['X', 'Y', 'Z'],
        ['M', 'N', 'T'],
      ];
      const [x, y, z] = r.pick(sets);
      return mcq({
        text: `$\\angle ${x}${y}${z}$ açısının köşesi hangi noktadır?`,
        right: `$${y}$`,
        wrong: [`$${x}$`, `$${z}$`, `$${x}${z}$`],
        sol: [`Üç harfli açı yazımında ortadaki harf köşedir: $${y}$.`],
      });
    },
  ],
};

const kalkulusSembol: Lesson = {
  id: 'dil-kalkulus-sembol',
  goal: 'Bu dersten sonra Δ, lim, dy/dx, ∂, ∫ ve ∇ kalkülüs sembollerinin ne anlattığını okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Hareket eden bir aracın anlık hızını ya da eğri bir bölgenin alanını konuşurken yeni kelimeler gerekir. Kalkülüs sembolleri **yaklaşma**, **değişim hızı** ve **birikim** dilidir.',
      viz: {
        t: 'plot',
        short: true,
        x: [0, 3.5],
        y: [0, 5],
        fns: [{ f: (x) => 0.4 * x * x + 0.5, label: 'f(x)', tone: 'info' }],
        area: { f: (x) => 0.4 * x * x + 0.5, from: 0.5, to: 2.8, tone: 'ok' },
      },
    },
    {
      k: 'explain',
      text: '$\\Delta$ (**Delta**) sonlu bir değişimdir: $\\Delta x = x_2 - x_1$.\n\n$\\lim_{x \\to a}$ ise "$x$, $a$\'ya yaklaşırken hedef değer nedir?" sorusunu yazar.',
      rule: '$\\Delta$ sonlu farkı, $\\lim_{x \\to a}$ ise $x$ değeri $a$\'ya yaklaşırken hedefi belirtir.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Fikri'],
        rows: [
          ['$\\Delta$', 'delta', 'Sonlu değişim ($x_2 - x_1$)'],
          ['$\\lim$', 'limit', 'Hedefe yaklaşma'],
          ['$\\frac{dy}{dx}$ / $f\'(x)$', 'türev', 'Anlık değişim hızı'],
          ['$\\partial$', 'kısmi türev', 'Tek değişkene göre hız'],
          ['$\\int$', 'integral', 'Birikim / alan'],
          ['$\\nabla$', 'nabla (gradyan)', 'En dik artış yönü'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$\\Delta x = x_2 - x_1$ yazısındaki $\\Delta$ sembolü ne anlatır?',
      options: ['Sonsuz toplam', 'İki değer arasındaki sonlu değişim', 'Eğri altındaki alan', 'Dik açı'],
      answer: 1,
      why: 'Büyük Delta ($\\Delta$), son değer ile ilk değer arasındaki sonlu farkı (değişim miktarını) gösterir.',
    },
    {
      k: 'explain',
      text: '**Türev** ($\\frac{dy}{dx}$ veya $f\'(x)$) anlık değişim hızıdır. Birden çok değişken varsa kıvrık $\\partial$ (**kısmi türev**) kullanılır.\n\n**İntegral** ($\\int$) ise küçük parçaları biriktirerek toplam alanı verir; türevin tersidir.',
      rule: '$\\frac{dy}{dx}$ anlık hızı (türev), $\\partial$ çok değişkenli kısmi türevi, $\\int$ birikimi (integral) anlatır.',
    },
    {
      k: 'example',
      text: 'Üç kalkülüs ifadesini sade Türkçe ile okuyalım.',
      lines: [
        '$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$: "$x$ sıfıra yaklaşırken $\\frac{\\sin x}{x}$ oranının limiti $1$\'dir."',
        '$\\frac{dy}{dx}$: "$y$\'nin $x$\'e göre anlık değişim hızı (türevi)."',
        '$\\int_0^3 f(x)\\,dx$: "$f(x)$ eğrisinin $0$\'dan $3$\'e kadar birikimi (integrali)."',
      ],
    },
    {
      k: 'quiz',
      text: 'Uzamış $S$ harfine benzeyen $\\int$ sembolü hangi fikri temsil eder?',
      options: ['Anlık hızı', 'Sonsuz küçük parçaların birikimini (integrali)', 'İki sayının farkını', 'Boş kümeyi'],
      answer: 1,
      why: '$\\int$ sembolü Latince "toplam" (*Summa*) sözcüğünün baş harfinden gelir; birikimi ve alanı ifade eder.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ters üçgen şeklindeki $\\nabla$ (**nabla / gradyan**) işareti, bir tepede en dik tırmanış yönünü gösteren kısmi türevler vektörüdür. Düz üçgen $\\Delta$ (değişim) ile yönünü karıştırma.',
    },
    {
      k: 'input',
      text: 'Bir araç $t_1 = 2$ anında $x_1 = 10$ m, $t_2 = 5$ anında $x_2 = 28$ m konumundadır. $\\Delta x$ değişimi kaç metredir?',
      answer: 18,
      unit: 'm',
      hints: ['$\\Delta x = x_2 - x_1$ formülünü kullan.', '$28 - 10$ farkını hesapla.'],
      solution: '$\\Delta x = 28 - 10 = 18$ m bulunur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1684',
      who: 'Gottfried Wilhelm Leibniz',
      text: 'Bugün kullandığımız $\\frac{dy}{dx}$ ve $\\int$ sembollerini 1684\'te Gottfried Wilhelm Leibniz tasarladı. Lagrange ise 1797\'de kısa $f\'(x)$ yazımını ekledi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Araç hız göstergesi türev ($\\frac{dx}{dt}$), kilometre sayacı integral ($\\int v\\,dt$), yapay zekâ eğitim algoritmaları ise gradyan ($\\nabla$) kullanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\Delta$ sonlu fark, $\\lim$ yaklaşma, $\\frac{dy}{dx}$ / $f\'(x)$ türev, $\\partial$ kısmi türev.\n- $\\int$ birikim/alan, $\\nabla$ en hızlı artış yönü (gradyan).\n- Karıştırma: $\\Delta$ (sonlu değişim) ile $\\nabla$ (ters üçgen: gradyan) ayrıdır.',
    },
  ],
  gens: [
    (r: Rng) => {
      const items: [string, string, string][] = [
        ['\\lim_{x \\to a}', '$x$, $a$\'ya yaklaşırken limit', 'Fonksiyonun hedef değerini sorar.'],
        ['\\frac{dy}{dx}', '$y$\'nin $x$\'e göre türevi (anlık değişim hızı)', 'Leibniz türev yazımıdır.'],
        ["f'(x)", '$f$ fonksiyonunun türevi', 'Lagrange türev yazımıdır.'],
        ['\\partial', 'kısmi türev (çok değişkenli)', 'Tek değişkene göre türev gösterir.'],
        ['\\int', 'integral (birikim / alan)', 'Uzamış S: sürekli toplam.'],
        ['\\Delta', 'sonlu değişim miktarı (Delta)', 'Son değer eksi ilk değerdir.'],
        ['\\nabla', 'gradyan (en hızlı artış yönü)', 'Ters üçgen: kısmi türevler vektörü.'],
      ];
      const [sym, right, note] = r.pick(items);
      const wrong = r.shuffle(items.filter((x) => x[0] !== sym)).slice(0, 3).map((x) => x[1]);
      return mcq({
        text: `Kalkülüs dilinde $${sym}$ sembolü ne anlama gelir?`,
        right,
        wrong,
        sol: [`$${sym}$: ${right}.`, note],
      });
    },
    (r: Rng) => {
      const x1 = r.int(3, 18);
      const dx = r.int(4, 20);
      const x2 = x1 + dx;
      return numQ({
        text: `$x_1 = ${x1}$ ve $x_2 = ${x2}$ iken $\\Delta x$ değişimi kaçtır?`,
        ans: dx,
        wrong: [x1 + x2, dx + 2, Math.max(1, dx - 2)],
        sol: [`$\\Delta x = x_2 - x_1 = ${x2} - ${x1} = ${dx}$.`],
      });
    },
    (r: Rng) => {
      const a = r.int(1, 6);
      const b = r.int(a + 2, a + 8);
      const cases: [string, string, string[]][] = [
        [`\\int_${a}^${b} f(x)\\,dx`, `$f(x)$ eğrisinin $${a}$ ile $${b}$ arasındaki birikimi`, [`$f$\'nin $${a}$ noktasındaki anlık hızı`, `$${b}$ ile $${a}$\'nın farkı`, `$x$ sayısı $${a}$\'ya yaklaşırken limit`]],
        [`\\lim_{x \\to ${a}} f(x) = ${b}`, `$x$ sayısı $${a}$\'ya yaklaşırken $f(x)$ değeri $${b}$\'ye yaklaşır`, [`$f(${b}) = ${a}$ eşitliği`, `$f$\'nin $${a}$\'dan $${b}$\'ye integrali`, `$${a}$ ile $${b}$\'nin toplamı`]],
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

const cumleOkuma: Lesson = {
  id: 'dil-cumle-okuma',
  goal: 'Bu dersten sonra uzun matematik cümlelerini kapsamdan yargıya soldan sağa okuyup yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Artık tek tek sembolleri tanıyorsun. Şimdi onları birleştirip tam bir matematik cümlesini akıcı biçimde okuma ve yazma zamanı.',
      viz: { t: 'formula', tex: 'A \\cap B = \\varnothing \\therefore \\forall x \\in A,\\; x \\notin B', note: 'Tek bakışta iki cümle ve bir mantıksal çıkarım.' },
    },
    {
      k: 'explain',
      text: 'Altın okuma sırası şudur: önce **kapsam** ("kimler için geçerli?"), sonra **koşul** ("hangi şartta?"), en son **yargı** ("ne oluyor?").',
      rule: 'Matematik cümleleri soldan sağa önce kapsam (kimler için?), sonra yargı (ne oluyor?) sırasıyla okunur.',
      viz: {
        t: 'table',
        head: ['Bölüm', 'Örnek parça', 'Türkçe karşılığı'],
        rows: [
          [{ s: '1. Kapsam', tone: 'vio' }, '$\\forall x \\in \\mathbb{R},$', 'Her gerçek $x$ için'],
          [{ s: '2. Koşul', tone: 'info' }, '$x \\neq 0 \\Rightarrow$', '$x$ sıfır değilse'],
          [{ s: '3. Yargı', tone: 'ok' }, '$x^2 > 0$', '$x^2$ pozitiftir'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$\\forall x \\in \\mathbb{R},\\; x^2 \\ge 0$ cümlesinin **kapsam** bölümü hangisidir?',
      options: ['$x^2 \\ge 0$', '$\\forall x \\in \\mathbb{R}$', '$\\ge 0$', '$x^2$'],
      answer: 1,
      why: '$\\forall x \\in \\mathbb{R}$ ("her gerçek $x$ sayısı için") yargının kimler için geçerli olduğunu belirler.',
    },
    {
      k: 'example',
      text: '$A \\cap B = \\varnothing \\therefore \\forall x \\in A,\\; x \\notin B$ cümlesini adım adım okuyalım.',
      lines: [
        '$A \\cap B = \\varnothing$: "$A$ ile $B$\'nin kesişimi boş kümedir."',
        '$\\therefore$: "o hâlde"',
        '$\\forall x \\in A,$: "$A$\'daki her $x$ elemanı için"',
        '$x \\notin B$: "$x$, $B$\'nin elemanı değildir."',
      ],
    },
    {
      k: 'quiz',
      text: '"$A$, $B$\'nin alt kümesidir; o hâlde $A$\'daki her $x$, $B$\'dedir" cümlesinin yazımı hangisidir?',
      options: [
        '$A \\subseteq B \\therefore \\forall x \\in A,\\; x \\in B$',
        '$A \\cap B \\therefore \\exists x \\in A,\\; x \\notin B$',
        '$A \\cup B \\because \\forall x \\in A,\\; x \\in B$',
        '$A \\in B \\therefore \\forall x \\in A,\\; x \\subseteq B$',
      ],
      answer: 0,
      why: 'Alt küme ($\\subseteq$), o hâlde ($\\therefore$), her $x \\in A$ ($\\forall x \\in A$) ve $x \\in B$ sırayla yazılır.',
    },
    {
      k: 'explain',
      text: 'Türkçeden matematiğe çevirirken ters yolu izle: önce **"her / en az bir"** sözcüklerini niceleyiciye çevir, sonra kümeyi ($\\in$) yaz, en son yargı fiilini ($=$, $<$, $\\Rightarrow$) kur.',
      rule: 'Yazma sırası: niceleyici ($\\forall$/$\\exists$) → küme ($\\in$) → koşul ($\\Rightarrow$) → yargı.',
    },
    {
      k: 'quiz',
      text: '$x \\in A \\setminus B \\Leftrightarrow x \\in A \\land x \\notin B$ cümlesi neyi tanımlar?',
      options: ['Birleşim kümesini', 'Kesişim kümesini', 'Küme farkını', 'Boş kümeyi'],
      answer: 2,
      why: '$A$\'da olup $B$\'de olmayan elemanlar tam olarak $A \\setminus B$ küme farkıdır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Uzun bir formül gördüğünde gözünü korkutma. Bağlaçlardan ($\\Rightarrow$, $\\Leftrightarrow$, $\\therefore$, virgül) bölerek küçük parçalara ayır; her parça zaten tek bir kısa cümledir.',
    },
    {
      k: 'quiz',
      text: '$\\exists! x \\in \\mathbb{N},\\; x + 4 = 9$ cümlesinde yargı bölümünü hangi ifade taşır?',
      options: ['$\\exists!$', '$x \\in \\mathbb{N}$', '$x + 4 = 9$', '$\\mathbb{N}$'],
      answer: 2,
      why: '$\\exists! x \\in \\mathbb{N}$ kapsamı verir; $x + 4 = 9$ ise o eleman hakkındaki yargı cümlesidir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1889 – 1910',
      who: 'Peano, Frege ve Russell',
      text: 'Giuseppe Peano ve Gottlob Frege, matematiğin tamamının tek bir evrensel sembolik dille yazılabileceğini gösterdi. Bugün dünyanın her yerinde aynı formüller aynı biçimde okunur.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Ders kitapları, araştırma makaleleri ve uluslararası olimpiyat soruları bu ortak dil sayesinde Türkçe, İngilizce veya Japonca bilen herkesçe aynı kesinlikle anlaşılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Önce kapsam ($\\forall$, $\\exists$, $\\in$), sonra yargı ($=$, $\\le$, $\\Rightarrow$) okunur.\n- Uzun cümleleri $\\Rightarrow$, $\\Leftrightarrow$, $\\therefore$ bağlaçlarından böl.\n- Alıştırma için Matematiğin dili bölümündeki **Bilgi kartları** ve **Cümle okuma** aracını kullan.',
    },
  ],
  gens: [
    (r: Rng) => {
      const n = r.int(2, 9);
      const cases: [string, string, string[]][] = [
        [
          `\\forall x \\in \\mathbb{R},\\; x^2 + ${n} > 0`,
          `Her gerçek $x$ sayısı için $x^2 + ${n}$ sıfırdan büyüktür.`,
          [
            `En az bir gerçek $x$ sayısı için $x^2 + ${n} > 0$ olur.`,
            `Her doğal $x$ sayısı için $x^2 + ${n} = 0$ olur.`,
            `Hiçbir gerçek sayı $x^2 + ${n} > 0$ sağlamaz.`,
          ],
        ],
        [
          `\\exists! x \\in \\mathbb{N},\\; x + ${n} = ${n + 4}`,
          `$${n}$ fazlası $${n + 4}$ eden tek bir doğal sayı vardır.`,
          [
            `Her doğal sayının $${n}$ fazlası $${n + 4}$ eder.`,
            `$${n}$ fazlası $${n + 4}$ eden doğal sayı yoktur.`,
            `$${n}$ fazlası $${n + 4}$ eden sonsuz doğal sayı vardır.`,
          ],
        ],
        [
          `x > ${n} \\Rightarrow x > ${n - 1}`,
          `$x$, $${n}$\'ten büyük ise $${n - 1}$\'ten de büyüktür.`,
          [
            `$x$, $${n}$\'ten büyük ancak ve ancak $${n - 1}$\'ten büyüktür.`,
            `$x$, $${n}$\'ten küçük ise $${n - 1}$\'ten büyüktür.`,
            `$x$, $${n}$\'e eşit veya $${n - 1}$\'e eşittir.`,
          ],
        ],
      ];
      const [tex, right, wrong] = r.pick(cases);
      return mcq({
        text: `$${tex}$ matematik cümlesinin doğru Türkçe okunuşu hangisidir?`,
        right,
        wrong,
        sol: ['Önce kapsam ve bağlaçlar, sonra yargı fiili okunur.', `Doğru okunuş: ${right}`],
      });
    },
    (r: Rng) => {
      const k = r.int(2, 8);
      const cases: [string, string, string[]][] = [
        [
          `Her tam sayı için $x + ${k}$ yine bir tam sayıdır.`,
          `$\\forall x \\in \\mathbb{Z},\\; x + ${k} \\in \\mathbb{Z}$`,
          [
            `$\\exists x \\in \\mathbb{Z},\\; x + ${k} \\in \\mathbb{Z}$`,
            `$\\forall x \\in \\mathbb{N},\\; x + ${k} \\notin \\mathbb{Z}$`,
            `$\\forall x \\subseteq \\mathbb{Z},\\; x + ${k} = \\mathbb{Z}$`,
          ],
        ],
        [
          `$A$ ile $B$\'nin kesişimi boştur; o hâlde $A$\'daki her $x$, $B$\'de değildir.`,
          `$A \\cap B = \\varnothing \\therefore \\forall x \\in A,\\; x \\notin B$`,
          [
            `$A \\cup B = \\varnothing \\therefore \\forall x \\in A,\\; x \\in B$`,
            `$A \\cap B = \\varnothing \\because \\exists x \\in A,\\; x \\notin B$`,
            `$A \\setminus B = \\varnothing \\therefore \\forall x \\in A,\\; x \\in B$`,
          ],
        ],
        [
          `$x$, $${k}$\'ten büyüktür ve $${k + 5}$\'ten küçüktür.`,
          `$x > ${k} \\land x < ${k + 5}$`,
          [
            `$x > ${k} \\lor x < ${k + 5}$`,
            `$x \\ge ${k} \\land x \\ge ${k + 5}$`,
            `$x < ${k} \\Rightarrow x > ${k + 5}$`,
          ],
        ],
      ];
      const [tr, right, wrong] = r.pick(cases);
      return mcq({
        text: `"${tr}" cümlesinin sembolik yazımı hangisidir?`,
        right,
        wrong,
        sol: [`Doğru sembolik yazım: ${right}.`],
      });
    },
    (r: Rng) => {
      const a = r.int(2, 9);
      const b = a * 2;
      const cases: [string, string, string, string[]][] = [
        [`\\forall x \\in \\mathbb{R},\\; x^2 + ${a} \\ge ${a}`, '$\\forall x \\in \\mathbb{R}$', 'Kapsam, yargının hangi kümedeki elemanlar için geçerli olduğunu söyler.', [`$x^2 + ${a}$`, `$\\ge ${a}$`, `$${a}$`]],
        [`\\exists x \\in \\mathbb{Z},\\; 2x = ${b}`, '$\\exists x \\in \\mathbb{Z}$', 'Kapsam, hangi kümede varlık arandığını bildirir.', [`$2x = ${b}$`, `$=${b}$`, `$2x$`]],
      ];
      const [tex, right, why, wrong] = r.pick(cases);
      return mcq({
        text: `$${tex}$ cümlesinde **kapsam** bölümü hangisidir?`,
        right,
        wrong,
        sol: [why, `Kapsam: ${right}.`],
      });
    },
  ],
};

export default [geometriSembol, kalkulusSembol, cumleOkuma] satisfies Lesson[];

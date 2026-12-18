// Matematiğin dili · Dilbilgisi ve karşılaştırma
import type { Lesson, Rng } from '../types';
import { mcq, numQ } from '../../core/q';

const yapiTaslari: Lesson = {
  id: 'dil-yapi-taslari',
  goal: 'Bu dersten sonra bir matematik ifadesini isim, fiil ve bağlaç parçalarına ayırarak okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir formüle ilk baktığında karmaşık işaretler görebilirsin. Oysa matematik de Türkçe gibi bir dildir.\n\nHer formül, kısa işaretlerle yazılmış eksiksiz bir cümledir.',
      viz: { t: 'formula', tex: '\\forall x \\in \\mathbb{R},\\; x^2 \\ge 0', note: 'Tek satırda tam bir matematik cümlesi.' },
    },
    {
      k: 'explain',
      text: 'Bu dilde üç ana yapı taşı vardır: **isimler** (sayılar, kümeler, şekiller), **fiiller** (eşittir, küçüktür, elemanıdır) ve **bağlaçlar** (her, en az bir, ve, veya).',
      rule: 'Her matematik cümlesi isim (nesne), fiil (ilişki) ve bağlaçlardan (kapsam/iskelet) oluşur.',
      viz: {
        t: 'table',
        head: ['Yapı taşı', 'Görevi', 'Örnekler'],
        rows: [
          [{ s: '**İsim**', tone: 'info' }, 'Nesne / kavram', '$3$, $x$, $A$, $\\mathbb{R}$'],
          [{ s: '**Fiil**', tone: 'acc' }, 'Yargı / ilişki', '$=$, $<$, $\\in$, $\\perp$'],
          [{ s: '**Bağlaç**', tone: 'vio' }, 'Kapsam / iskelet', '$\\forall$, $\\exists$, $\\land$, $\\lor$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$3 + 5 = 8$ cümlesindeki **fiil** hangi işarettir?',
      options: ['$=$', '$+$', '$3$', '$8$'],
      answer: 0,
      why: '$=$ işareti "eşittir" yargısını kurar, yani cümlenin fiilidir. $3 + 5$ ise bir işlemle yeni bir isim üretir.',
    },
    {
      k: 'explain',
      text: 'Sadece isim ve işlemden oluşan bir ifade ($2x + 1$ gibi) tek başına **cümle** değildir; doğru ya da yanlış denemez.\n\nİçinde bir **fiil** ($=$, $<$, $\\in$ gibi) olduğunda cümle olur.',
      rule: 'Fiil içermeyen ifade yalnız bir nesnedir; fiil eklenince doğru veya yanlış olabilen bir cümle olur.',
      viz: {
        t: 'table',
        head: ['Yazım', 'Tür', 'Doğru / yanlış denir mi?'],
        rows: [
          ['$2x + 1$', 'İfade (isim)', 'Hayır'],
          ['$2x + 1 = 9$', { s: 'Cümle', tone: 'ok' }, 'Evet'],
          ['$5 < 9$', { s: 'Cümle', tone: 'ok' }, 'Evet'],
        ],
      },
    },
    {
      k: 'example',
      text: 'Şu matematik cümlesini yapı taşlarına ayırıp Türkçe okuyalım: $x > 0 \\land x < 10$.',
      lines: [
        'İsimler: $x$, $0$ ve $10$.',
        'Fiiller: $>$ ("büyüktür") ve $<$ ("küçüktür").',
        'Bağlaç: $\\land$ ("ve"), iki yargıyı birleştirir.',
        'Okunuş: "$x$ sıfırdan büyüktür ve ondan küçüktür."',
      ],
    },
    {
      k: 'quiz',
      text: 'Aşağıdakilerden hangisi tam bir matematik **cümlesidir**?',
      options: ['$x^2 + 3x$', '$A \\cup B$', '$4 + 6 = 10$', '$\\frac{n+1}{2}$'],
      answer: 2,
      why: '$4 + 6 = 10$ ifadesinde $=$ fiili vardır ve doğruluk yargısı taşır. Diğerleri yalnızca nesne veya işlemdir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Uzun formülleri okurken önce **fiili** bul. Fiilin solu ve sağı hangi iki nesnenin karşılaştırıldığını hemen gösterir.',
    },
    {
      k: 'input',
      text: '$3 + 4 = 7$ ve $2 < 9$ cümlelerinin ikisinde toplam kaç tane **fiil** sembolü vardır?',
      answer: 2,
      hints: ['Fiil, yargı kuran karşılaştırma veya ilişki sembolüdür.', 'İlk cümlede $=$, ikinci cümlede $<$ fiildir.'],
      solution: 'Birinci cümlede $=$, ikinci cümlede $<$ olmak üzere toplam **2** fiil sembolü vardır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1591',
      who: 'François Viète',
      text: 'Eski çağlarda denklemler uzun düz yazılarla anlatılırdı. François Viète, bilinmeyenleri ve bilinenleri sistemli harflerle yazarak sembolik matematik dilini başlattı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bilgisayar dilleri de aynı mantıkla çalışır: değişkenler isim, karşılaştırma işaretleri fiil, `and`/`or` komutları ise bağlaçtır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İsimler nesneleri, fiiller ilişkileri, bağlaçlar mantık iskeletini kurar.\n- Yalnız fiil içeren yazımlar tam cümledir.\n- Karıştırma: $+$ bir işlemdir (isim üretir), $=$ ise fiildir (yargı kurar).',
    },
  ],
  gens: [
    (r: Rng) => {
      const items: [string, string, string][] = [
        ['=', 'Fiil (yargı kurar)', 'Eşitlik ilişkisi kuran ana fiildir.'],
        ['<', 'Fiil (yargı kurar)', 'Sıralama yargısı kurar.'],
        ['\\in', 'Fiil (yargı kurar)', '"Elemanıdır" yargısını kurar.'],
        ['\\perp', 'Fiil (yargı kurar)', '"Diktir" ilişkisini bildirir.'],
        ['\\forall', 'Bağlaç / kapsam', '"Her ... için" diyerek kapsam kurar.'],
        ['\\exists', 'Bağlaç / kapsam', '"En az bir vardır" diyerek kapsam kurar.'],
        ['\\land', 'Bağlaç / kapsam', 'İki cümleyi "ve" ile bağlar.'],
        ['\\lor', 'Bağlaç / kapsam', 'İki cümleyi "veya" ile bağlar.'],
        ['\\mathbb{R}', 'İsim (nesne)', 'Gerçek sayılar kümesini adlandırır.'],
        ['\\pi', 'İsim (nesne)', 'Sabit bir sayıyı adlandırır.'],
        ['\\varnothing', 'İsim (nesne)', 'Boş kümeyi adlandırır.'],
        ['\\sum', 'İşlem (operatör)', 'Sayıları toplayarak yeni bir değer üretir.'],
      ];
      const [sym, role, why] = r.pick(items);
      const roles = ['İsim (nesne)', 'Fiil (yargı kurar)', 'Bağlaç / kapsam', 'İşlem (operatör)'];
      return mcq({
        text: `Matematik dilinde $${sym}$ sembolünün görevi hangisidir?`,
        right: role,
        wrong: roles.filter((x) => x !== role),
        sol: [`$${sym}$: ${role}.`, why],
      });
    },
    (r: Rng) => {
      const a = r.int(2, 9);
      const b = r.int(2, 9);
      const sentences = [`$${a}x + ${b} = ${a + b}$`, `$${a} < ${a + b}$`, `$${a} \\neq ${a + b}$`];
      const exprs = [`$${a}x + ${b}$`, `$${a} \\cdot ${b}$`, `$x^2 + ${a}$`, `$${b}x - ${a}$`, `$\\frac{x + ${a}}{${b}}$`];
      const right = r.pick(sentences);
      const wrong = r.shuffle(exprs).slice(0, 3);
      return mcq({
        text: 'Aşağıdakilerden hangisi fiil içeren tam bir **matematik cümlesidir**?',
        right,
        wrong,
        sol: ['Tam bir cümle, doğru ya da yanlış denebilen bir fiil ($=$, $<$, $\\neq$) içerir.', `Bu nedenle doğru cevap ${right} olur.`],
      });
    },
    (r: Rng) => {
      const a = r.int(1, 8);
      const b = r.int(a + 2, 16);
      const ops: [string, string, string][] = [
        ['=', 'eşittir', 'denk değildir'],
        ['<', 'küçüktür', 'büyüktür'],
        ['\\neq', 'eşit değildir', 'eşittir'],
        ['\\le', 'küçük veya eşittir', 'kesin büyüktür'],
      ];
      const [sym, tr, opp] = r.pick(ops);
      return mcq({
        text: `$${a} ${sym} ${b}$ cümlesindeki $${sym}$ fiili Türkçe nasıl okunur?`,
        right: tr,
        wrong: [opp, 'elemanıdır', 'veya'],
        sol: [`$${sym}$ işareti "${tr}" diye okunur.`],
      });
    },
  ],
};

const esitlikDenklik: Lesson = {
  id: 'dil-esitlik-denklik',
  goal: 'Bu dersten sonra =, ≠, ≈, ≡, := ve ∝ işaretlerini birbirinden ayırarak okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Türkçede "aynı", "yaklaşık" ve "orantılı" farklı şeylerdir. Matematikte her birinin ayrı bir işareti vardır.\n\nHepsine $=$ yazmak anlamı bozar.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Örnek'],
        rows: [
          ['$=$', 'eşittir', '$3 + 2 = 5$'],
          ['$\\neq$', 'eşit değildir', '$x \\neq 0$'],
          ['$\\approx$', 'yaklaşık eşittir', '$\\pi \\approx 3,14$'],
          ['$\\equiv$', 'denktir / özdeştir', '$17 \\equiv 2 \\pmod{5}$'],
          ['$:=$', 'olarak tanımlanır', '$f(x) := x^2$'],
          ['$\\propto$', 'doğru orantılıdır', '$C \\propto r$'],
        ],
      },
    },
    {
      k: 'explain',
      text: '$=$ kesin eşitliktir. Yuvarlama yaptığında ise **yaklaşık eşittir** ($\\approx$) kullanılır.\n\nÖrneğin $\\pi = 3,14$ yanlıştır; doğrusu $\\pi \\approx 3,14$ yazımıdır.',
      rule: 'Kesin değerde $=$, yuvarlama veya ölçüm yakınlığında $\\approx$ kullanılır.',
    },
    {
      k: 'quiz',
      text: 'Bir sayının tam değil, yuvarlanmış değerini yazarken hangi işaret kullanılır?',
      options: ['$\\approx$', '$=$', '$\\equiv$', '$\\propto$'],
      answer: 0,
      why: 'Dalgalı iki çizgi ($\\approx$) "yaklaşık olarak eşittir" demektir.',
    },
    {
      k: 'explain',
      text: 'Üç çizgili **denktir** ($\\equiv$) işareti, her değer için özdeşliği veya aynı kalanı gösterir.\n\nİki noktalı $:=$ ise yeni bir sembol tanımlarken kullanılır: $k := 2n$.',
      rule: '$\\equiv$ özdeşlik veya kalan denkliği; $:=$ yeni bir tanım kurar.',
      viz: { t: 'formula', tex: 'f(x) := 2x + 1', note: 'İki nokta hangi taraftaysa yeni adlandırılan ifade o taraftadır.' },
    },
    {
      k: 'example',
      text: 'Şu üç yazımın farkını tek tek okuyalım: $x \\neq 0$, $\\sqrt{2} \\approx 1,41$ ve $C \\propto r$.',
      lines: [
        '$x \\neq 0$: "$x$ sıfıra eşit değildir" (payda sıfır olamaz).',
        '$\\sqrt{2} \\approx 1,41$: "Kök iki yaklaşık olarak $1,41$ değerindedir."',
        '$C \\propto r$: "Çember çevresi $C$, yarıçap $r$ ile doğru orantılıdır."',
      ],
    },
    {
      k: 'quiz',
      text: '"Çevre $C$, yarıçap $r$ ile doğru orantılıdır" cümlesi nasıl yazılır?',
      options: ['$C = r$', '$C \\approx r$', '$C \\propto r$', '$C \\neq r$'],
      answer: 2,
      why: '$\\propto$ işareti "ile doğru orantılıdır" anlamına gelir; yani bir $k$ sabiti için $C = k \\cdot r$ olur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$=$ işareti "sonucu hesapla" tuşu değildir; iki tarafın aynı değerde olduğunu söyleyen iki yönlü bir terazidir.\n\nBu yüzden $7 = 3 + 4$ de $3 + 4 = 7$ kadar doğrudur.',
    },
    {
      k: 'input',
      text: '$C \\propto r$ ilişkisinde $C = 3r$ olsun. $r = 4$ iken $C$ kaç olur?',
      answer: 12,
      hints: ['$C = 3r$ eşitliğinde $r$ yerine $4$ yaz.'],
      solution: '$C = 3 \\cdot 4 = 12$ bulunur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1557',
      who: 'Robert Recorde',
      text: 'Robert Recorde, "eşittir" sözünü yüzlerce kez yazmaktan sıkıldığı için iki paralel çizgiyi ($=$) seçti: "Hiçbir iki şey birbirine iki eşit paralel çizgi kadar eşit olamaz."',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Fizikte $F \\propto a$ (kuvvet ivmeyle orantılı), mühendislikte $\\pi \\approx 3,1416$ ve bilgisayar biliminde $:=$ tanım ataması günlük olarak kullanılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $=$ kesin eşitlik, $\\neq$ farklılık, $\\approx$ yaklaşık değer.\n- $\\equiv$ özdeşlik/denklik, $:=$ tanım, $\\propto$ doğru orantı.\n- Karıştırma: $\\approx$ (yaklaşık) ile $\\equiv$ (denk) farklıdır.',
    },
  ],
  gens: [
    (r: Rng) => {
      const pairs: [string, string, string][] = [
        ['=', 'kesin olarak eşittir', 'İki tarafın aynı değerde olduğunu söyler.'],
        ['\\neq', 'eşit değildir', 'İki değerin birbirinden farklı olduğunu söyler.'],
        ['\\approx', 'yaklaşık olarak eşittir', 'Yuvarlanmış yakın değeri gösterir.'],
        ['\\equiv', 'denktir veya her zaman özdeştir', 'Özdeşlik ya da modüler denklik bildirir.'],
        [':=', 'olarak tanımlanır', 'Yeni bir sembolün tanımını verir.'],
        ['\\propto', 'ile doğru orantılıdır', 'Bir büyüklüğün diğerinin sabit katı olduğunu söyler.'],
      ];
      const [sym, right, note] = r.pick(pairs);
      const wrong = r.shuffle(pairs.filter((p) => p[0] !== sym)).slice(0, 3).map((p) => p[1]);
      return mcq({
        text: `$${sym}$ sembolü Türkçe nasıl okunur?`,
        right,
        wrong,
        sol: [`$${sym}$: "${right}".`, note],
      });
    },
    (r: Rng) => {
      const cases: [string, string, string][] = [
        ['$x$ sıfır olamaz', '$x \\neq 0$', 'Farklılığı $\\neq$ gösterir.'],
        ['$\\pi$ yaklaşık $3,14$ değerindedir', '$\\pi \\approx 3,14$', 'Yuvarlama $\\approx$ ile yazılır.'],
        ['$y$, $x$ ile doğru orantılıdır', '$y \\propto x$', 'Doğru orantı $\\propto$ ile yazılır.'],
        ['$g(x)$, $3x$ olarak tanımlanır', '$g(x) := 3x$', 'Tanım eşitliği $:=$ ile yazılır.'],
        ['$11$, mod $5$ içinde $1$ sayısına denktir', '$11 \\equiv 1 \\pmod{5}$', 'Kalan denkliği $\\equiv$ ile yazılır.'],
        ['$2a$, $a + a$ ile kesin eşittir', '$2a = a + a$', 'Kesin eşitlik $=$ ile yazılır.'],
      ];
      const [tr, right, why] = r.pick(cases);
      const wrong = r.shuffle(cases.filter((c) => c[1] !== right)).slice(0, 3).map((c) => c[1]);
      return mcq({
        text: `"${tr}" cümlesinin sembolik yazımı hangisidir?`,
        right,
        wrong,
        sol: [why, `Doğru yazım: ${right}.`],
      });
    },
    (r: Rng) => {
      const k = r.int(2, 9);
      const x = r.int(2, 10);
      return numQ({
        text: `$y \\propto x$ ilişkisinde $y = ${k}x$ olsun. $x = ${x}$ için $y$ kaçtır?`,
        ans: k * x,
        wrong: [k + x, k * (x + 1), k * x - k],
        sol: [`$y = ${k} \\cdot ${x} = ${k * x}$`],
      });
    },
  ],
};

const siralamaAralik: Lesson = {
  id: 'dil-siralama-aralik',
  goal: 'Bu dersten sonra <, >, ≤, ≥ işaretlerini ve [a, b], (a, b) aralık gösterimlerini okuyup yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '"En az 18 yaş" veya "en çok 50 kg" gibi sınırlar günlük hayatta çok çıkar. Matematik bunları dört sıralama işaretiyle kesinleştirir.',
      viz: { t: 'numline', min: -2, max: 8, ranges: [{ from: 1, to: 5, openTo: true, tone: 'ok' }], marks: [{ x: 1, label: '1', tone: 'ok' }, { x: 5, label: '5', tone: 'warn' }] },
    },
    {
      k: 'explain',
      text: 'Sivri uç her zaman **küçük** sayıyı, açık ağız **büyük** sayıyı gösterir.\n\nAlttaki çizgi ($\\le$, $\\ge$) sınır değerinin de **dahil** olduğunu söyler.',
      rule: '$<$ ve $>$ sınırı hariç tutar; $\\le$ ("en çok") ve $\\ge$ ("en az") sınırı dahil eder.',
      viz: {
        t: 'table',
        head: ['İşaret', 'Türkçe karşılığı', 'Sınır dahil mi?'],
        rows: [
          ['$x < 5$', '$5$\'ten küçük', 'Hayır'],
          ['$x \\le 5$', 'en çok $5$', { s: 'Evet', tone: 'ok' }],
          ['$x > 2$', '$2$\'den büyük', 'Hayır'],
          ['$x \\ge 2$', 'en az $2$', { s: 'Evet', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: '"Bir kutuda **en az** $6$ kalem var" cümlesi nasıl yazılır?',
      options: ['$k < 6$', '$k > 6$', '$k \\le 6$', '$k \\ge 6$'],
      answer: 3,
      why: '"En az 6", altının kendisi veya daha fazlası demektir; yani $k \\ge 6$.',
    },
    {
      k: 'explain',
      text: 'İki sınır arasındaki bütün gerçek sayılar **aralık** biçiminde yazılır.\n\nKöşeli parantez $[$ sınırı **dahil**, yay parantez $($ sınırı **hariç** tutar.',
      rule: 'Aralıklarda köşeli parantez $[\\,]$ sınırı dahil eder, yay parantez $(\\,)$ hariç tutar.',
      viz: {
        t: 'dyn',
        param: { label: 'Üst sınır', min: 2, max: 6, value: 4 },
        view: (v) => ({ t: 'numline', min: 0, max: 7, ranges: [{ from: 1, to: v, openTo: true, tone: 'info' }] }),
        caption: (v) => `$[1, ${v})$ aralığı: $1 \\le x < ${v}$ ($1$ dahil, $${v}$ hariç).`,
      },
    },
    {
      k: 'example',
      text: '$[-2, 4)$ aralığını eşitsizlik olarak yazalım ve içindeki tam sayıları bulalım.',
      lines: [
        'Sol köşeli parantez $[-2$: $-2$ dahildir, yani $-2 \\le x$.',
        'Sağ yay parantez $4)$: $4$ hariçtir, yani $x < 4$.',
        'Birleşik yazım: $-2 \\le x < 4$.',
        'Tam sayılar: $-2, -1, 0, 1, 2, 3$ (toplam $6$ tane).',
      ],
    },
    {
      k: 'quiz',
      text: '$3 < x \\le 7$ eşitsizliğinin aralık gösterimi hangisidir?',
      options: ['$[3, 7]$', '$(3, 7]$', '$[3, 7)$', '$(3, 7)$'],
      answer: 1,
      why: '$3$ hariç olduğundan yay parantez $($, $7$ dahil olduğundan köşeli parantez $]$ kullanılır: $(3, 7]$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sonsuzluk ($\\infty$) bir sayı değildir; bu yüzden yanına asla köşeli parantez konmaz.\n\n$x \\ge 0$ aralığı $[0, \\infty)$ olarak yazılır.',
    },
    {
      k: 'input',
      text: '$(2, 7]$ aralığında kaç tane tam sayı vardır?',
      answer: 5,
      hints: ['$2$ hariç, $7$ dahildir.', 'Sayıları listele: $3, 4, 5, 6, 7$.'],
      solution: '$2$ dahil değil, $7$ dahildir. Tam sayılar $3, 4, 5, 6, 7$ olmak üzere **5** tanedir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1631',
      who: 'Thomas Harriot',
      text: 'Küçüktür ($<$) ve büyüktür ($>$) işaretleri ilk kez Thomas Harriot\'un 1631\'de basılan cebir kitabında kullanıldı. Kısa sürede tüm Avrupa\'ya yayıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hava sıcaklığı tahmin aralıkları, hız sınırları ($v \\le 90$) ve yazılımda geçerli girdi aralıkları bu gösterimle tanımlanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $<$ / $>$ hariç, $\\le$ / $\\ge$ dahil demektir.\n- $[a, b]$ ikisi dahil, $(a, b)$ ikisi hariç, $[a, b)$ sol dahil sağ hariç.\n- Karıştırma: "en çok $10$" ifadesi $x \\le 10$ demektir, $x \\ge 10$ değil.',
    },
  ],
  gens: [
    (r: Rng) => {
      const n = r.int(2, 20);
      const kinds: [string, string, string[]][] = [
        [`en az $${n}$`, `$x \\ge ${n}$`, [`$x > ${n}$`, `$x \\le ${n}$`, `$x < ${n}$`]],
        [`en çok $${n}$`, `$x \\le ${n}$`, [`$x < ${n}$`, `$x \\ge ${n}$`, `$x > ${n}$`]],
        [`$${n}$ sayısından kesin büyük`, `$x > ${n}$`, [`$x \\ge ${n}$`, `$x < ${n}$`, `$x \\le ${n}$`]],
        [`$${n}$ sayısından kesin küçük`, `$x < ${n}$`, [`$x \\le ${n}$`, `$x > ${n}$`, `$x \\ge ${n}$`]],
      ];
      const [tr, right, wrong] = r.pick(kinds);
      return mcq({
        text: `"$x$, ${tr}" cümlesinin eşitsizlik yazımı hangisidir?`,
        right,
        wrong,
        sol: [`"${tr}" ifadesi ${right} şeklinde yazılır.`],
      });
    },
    (r: Rng) => {
      const a = r.int(-5, 4);
      const b = r.int(a + 2, a + 9);
      const leftInc = r.bool();
      const rightInc = r.bool();
      const lo = leftInc ? '\\le' : '<';
      const hi = rightInc ? '\\le' : '<';
      const lb = leftInc ? '[' : '(';
      const rb = rightInc ? ']' : ')';
      const right = `$${lb}${a}, ${b}${rb}$`;
      const all = [`$[${a}, ${b}]$`, `$(${a}, ${b})$`, `$[${a}, ${b})$`, `$(${a}, ${b}]$`];
      return mcq({
        text: `$${a} ${lo} x ${hi} ${b}$ eşitsizliğinin aralık gösterimi hangisidir?`,
        right,
        wrong: all.filter((x) => x !== right),
        sol: [
          `$${a}$ ${leftInc ? 'dahil (köşeli parantez)' : 'hariç (yay parantez)'}.`,
          `$${b}$ ${rightInc ? 'dahil (köşeli parantez)' : 'hariç (yay parantez)'}.`,
          `Aralık: ${right}.`,
        ],
      });
    },
    (r: Rng) => {
      const a = r.int(-3, 5);
      const len = r.int(3, 8);
      const b = a + len;
      const leftInc = r.bool();
      const rightInc = r.bool();
      const ans = b - a - 1 + (leftInc ? 1 : 0) + (rightInc ? 1 : 0);
      const lb = leftInc ? '[' : '(';
      const rb = rightInc ? ']' : ')';
      return numQ({
        text: `$${lb}${a}, ${b}${rb}$ aralığında kaç tane tam sayı vardır?`,
        ans,
        wrong: [ans + 1, ans - 1, b - a + 2],
        sol: [
          `Sınırlar: $${a}$ ${leftInc ? 'dahil' : 'hariç'}, $${b}$ ${rightInc ? 'dahil' : 'hariç'}.`,
          `Aralıktaki tam sayı sayısı: $${ans}$.`,
        ],
      });
    },
  ],
};

export default [yapiTaslari, esitlikDenklik, siralamaAralik] satisfies Lesson[];

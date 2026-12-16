// İleri · Algoritmalar
import type { Geo, Lesson, Rng, Visual } from '../types';
import { mcq, numQ } from '../../core/q';
import { comb, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** the rows of Euclid's algorithm: a = q·b + r, until r = 0 */
function euclid(a: number, b: number): { a: number; b: number; q: number; r: number }[] {
  const rows: { a: number; b: number; q: number; r: number }[] = [];
  while (b > 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    rows.push({ a, b, q, r });
    a = b;
    b = r;
  }
  return rows;
}

/** carries in the column addition of two whole numbers */
function carries(a: number, b: number): number {
  let c = 0;
  let n = 0;
  while (a > 0 || b > 0) {
    const s = (a % 10) + (b % 10) + c;
    c = s >= 10 ? 1 : 0;
    n += c;
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }
  return n;
}

/** worst case of binary search in a sorted list of n items: the smallest k with 2^k > n */
function bsMax(n: number): number {
  let k = 0;
  while (2 ** k <= n) k++;
  return k;
}

/** binary search for t in 1..n with mid = floor((lo + hi) / 2): the middles that are looked at */
function bsPath(n: number, t: number): number[] {
  let lo = 1;
  let hi = n;
  const mids: number[] = [];
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    mids.push(mid);
    if (mid === t) break;
    if (t < mid) hi = mid - 1;
    else lo = mid + 1;
  }
  return mids;
}

/** one pass of bubble sort from left to right */
function bubblePass(xs: number[]): number[] {
  const a = [...xs];
  for (let i = 0; i + 1 < a.length; i++) if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]];
  return a;
}

/** one pass from right to left (the smallest item moves to the front) */
function bubblePassBack(xs: number[]): number[] {
  const a = [...xs];
  for (let i = a.length - 2; i >= 0; i--) if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]];
  return a;
}

/** comparisons used when two sorted lists are merged */
function mergeCount(a: number[], b: number[]): number {
  let i = 0;
  let j = 0;
  let c = 0;
  while (i < a.length && j < b.length) {
    c++;
    if (a[i] <= b[j]) i++;
    else j++;
  }
  return c;
}

/** k different whole numbers from lo..hi */
function distinct(r: Rng, k: number, lo: number, hi: number): number[] {
  const out: number[] = [];
  while (out.length < k) {
    const v = r.int(lo, hi);
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

const listTex = (xs: number[]) => `$[${xs.join(', ')}]$`;

/** every comparison of a full bubble sort (all n − 1 passes): the list after it */
function bubbleTrace(xs: number[]): { list: number[]; pass: number; a: number; b: number; swap: boolean }[] {
  const a = [...xs];
  const out: { list: number[]; pass: number; a: number; b: number; swap: boolean }[] = [];
  for (let p = 1; p < a.length; p++) {
    for (let i = 0; i + p < a.length; i++) {
      const x = a[i];
      const y = a[i + 1];
      const swap = x > y;
      if (swap) [a[i], a[i + 1]] = [y, x];
      out.push({ list: [...a], pass: p, a: x, b: y, swap });
    }
  }
  return out;
}

// ---------------------------------------------------------------- Algoritma nedir?
const EUC = euclid(252, 198);

const algoritma: Lesson = {
  id: 'ileri-algoritma-nedir',
  goal: 'Bir algoritmanın girdisini, çıktısını ve adımlarını tanıyabilir, bir algoritmanın neden durduğunu ve neden doğru sonuç verdiğini gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir robota "iki sayıyı topla" diyorsun. Robot hiçbir şey bilmiyor; yalnız tek tek, kesin komutları yerine getiriyor.\n\nOna toplamayı nasıl anlatırsın? "Kafandan bul" diyemezsin. Her adımı yazman gerekir.',
    },
    {
      k: 'explain',
      text: 'Bir **algoritma**, bir işi bitiren adım listesidir. Üç şartı vardır:\n\n- Bir **girdi** alır (örnek: iki sayı).\n- Her adım kesindir; yoruma yer bırakmaz.\n- **Sonlu** sayıda adımdan sonra durur ve bir **çıktı** verir.',
      viz: {
        t: 'geo',
        pts: {
          G1: [0, 4.6], G2: [7, 4.6], G3: [7, 5.8], G4: [0, 5.8],
          H1: [0, 2.3], H2: [7, 2.3], H3: [7, 3.5], H4: [0, 3.5],
          J1: [0, 0], J2: [7, 0], J3: [7, 1.2], J4: [0, 1.2],
          E1: [3.5, 4.6], E2: [3.5, 3.5], F1: [3.5, 2.3], F2: [3.5, 1.2],
        },
        polys: [{ p: 'G1G2G3G4', fill: 'ok', tone: 'ok' }, { p: 'H1H2H3H4', fill: 'acc', tone: 'acc' }, { p: 'J1J2J3J4', fill: 'warn', tone: 'warn' }],
        segs: [{ s: 'E1E2', arrow: true }, { s: 'F1F2', arrow: true }],
        texts: [
          { at: [3.5, 5.2], s: 'girdi: 478 ve 356', tone: 'ok' },
          { at: [3.5, 2.9], s: 'adımlar: sütun sütun topla', tone: 'acc' },
          { at: [3.5, 0.6], s: 'çıktı: 834', tone: 'warn' },
        ],
        hide: ['G1', 'G2', 'G3', 'G4', 'H1', 'H2', 'H3', 'H4', 'J1', 'J2', 'J3', 'J4', 'E1', 'E2', 'F1', 'F2'],
      },
      rule: 'Algoritma: girdi alan, kesin adımlarla ilerleyen, sonlu adımda durup çıktı veren tarif.',
    },
    {
      k: 'explain',
      text: 'Okulda öğrendiğin alt alta toplama bir algoritmadır. Sağdan başla; bir sütunu topla. Toplam 10 veya fazlaysa birler basamağını yaz, 1 **elde**yi sola taşı.\n\n$478 + 356$:',
      viz: {
        t: 'table',
        head: ['Sütun', 'İşlem', 'Yaz', 'Elde'],
        rows: [
          ['birler', '$8 + 6 = 14$', '$4$', '$1$'],
          ['onlar', '$7 + 5 + 1 = 13$', '$3$', '$1$'],
          ['yüzler', '$4 + 3 + 1 = 8$', '$8$', '$0$'],
        ],
      },
      rule: 'Alt alta toplama bir algoritmadır: sütun sütun topla, 10\'u geçen kısmı elde olarak sola taşı.',
    },
    {
      k: 'quiz',
      text: 'Hangisi bir algoritma **değildir**?',
      options: [
        'Sayı 2\'den küçük olana kadar 2 çıkar; kalanı yaz.',
        'Listenin her elemanına bak, en büyüğünü aklında tut.',
        'Çorbaya biraz tuz ekle, kıvamı gelince ocağı kapat.',
        'İki sayıdan büyüğünü küçüğüne böl, kalanı yaz.',
        'Kelimeleri ilk harflerine göre sözlük sırasına diz.',
      ],
      answer: 2,
      why: '"Biraz" ve "kıvamı gelince" kesin değildir; iki kişi farklı yapar. Algoritmada her adım tek anlamlı olmalı.',
    },
    {
      k: 'explain',
      text: 'Ünlü bir algoritma: **Öklid algoritması**. Girdi: iki doğal sayı. Çıktı: en büyük ortak bölenleri (EBOB).\n\nBüyüğü küçüğe böl. Böleni ve kalanı al, yine böl. Kalan $0$ olunca dur: son bölen EBOB\'dur. Sürgüyle adım adım ilerle.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 1, max: EUC.length, value: 1 },
        view: (v) => ({
          t: 'table',
          head: ['Bölünen', 'Bölen', 'Bölüm', 'Kalan'],
          rows: EUC.slice(0, v).map((s) => [`$${s.a}$`, `$${s.b}$`, `$${s.q}$`, `$${s.r}$`]),
        }),
        caption: (v) => (v < EUC.length ? `$${EUC[v - 1].a} = ${EUC[v - 1].q} \\cdot ${EUC[v - 1].b} + ${EUC[v - 1].r}$. Kalan $0$ değil; devam.` : `Kalan $0$. Son bölen: $\\text{EBOB}(252, 198) = ${EUC[v - 1].b}$`),
      },
    },
    {
      k: 'example',
      text: 'İspat: Öklid algoritması her girdide **durur**.',
      lines: [
        'Her bölmede kalan, bölenden küçüktür: $0 \\le r < b$.',
        'Bir sonraki adımda bölen $r$ olur. Yani bölen her adımda kesin olarak küçülür.',
        'Bölenler doğal sayılardır: $b > r_1 > r_2 > \\dots \\ge 0$',
        'Doğal sayılar sonsuza kadar küçülemez. En çok $b$ adımda kalan $0$ olur.',
        'Kalan $0$ olunca algoritma durur. Demek ki adım sayısı sonludur.',
      ],
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'EBOB(252, 198): her adımdaki bölen',
        data: EUC.map((s, i) => ({ label: `${i + 1}. adım`, value: s.b })),
      },
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Durması yetmez; doğru sonuç da vermeli. $a = q \\cdot b + r$ olsun.\n\n$d$ hem $a$\'yı hem $b$\'yi bölerse $r = a - q b$\'yi de böler. Tersine, $b$ ile $r$\'yi bölen $a$\'yı da böler. Ortak bölenler aynı kalır; EBOB da aynı kalır.',
      viz: {
        t: 'table',
        head: ['Çift', 'Ortak bölenler', 'EBOB'],
        rows: [
          ['$252, 198$', '$1, 2, 3, 6, 9, 18$', '$18$'],
          ['$198, 54$', '$1, 2, 3, 6, 9, 18$', '$18$'],
          ['$54, 36$', '$1, 2, 3, 6, 9, 18$', '$18$'],
          ['$36, 18$', '$1, 2, 3, 6, 9, 18$', '$18$'],
        ],
      },
      rule: '$a = q \\cdot b + r$ ise $\\text{EBOB}(a, b) = \\text{EBOB}(b, r)$. Öklid algoritması bu yüzden doğrudur.',
    },
    {
      k: 'input',
      text: 'Öklid algoritmasıyla $\\text{EBOB}(144, 60)$ değerini bul.',
      answer: 12,
      viz: {
        t: 'table',
        head: ['Bölünen', 'Bölen', 'Bölüm', 'Kalan'],
        rows: [
          ['$144$', '$60$', '?', '?'],
          ['…', '…', '…', '…'],
        ],
      },
      hints: ['İlk bölme: $144 = 2 \\cdot 60 + 24$', 'Şimdi $60$\'ı $24$\'e böl; kalan $0$ olana kadar devam et.'],
      solution: '$144 = 2 \\cdot 60 + 24$, $60 = 2 \\cdot 24 + 12$, $24 = 2 \\cdot 12 + 0$. Kalan $0$; son bölen $12$. EBOB $= 12$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Kesin adımlar yetmez; algoritma **durmalı**. "$x = 10$ ile başla; $x = 0$ olana kadar $x$\'ten $3$ çıkar" tarifi hiç durmaz:\n\n$$10, \\; 7, \\; 4, \\; 1, \\; -2, \\; -5, \\; \\dots$$\n\nSayı $0$\'ın üstünden atlar. Durma şartı her girdi için sağlanmalı.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 7, value: 0 },
        view: (v) => ({
          t: 'numline',
          min: -12,
          max: 12,
          labelEvery: 2,
          marks: [{ x: 0, label: '0', tone: 'warn' }, { x: 10 - 3 * v, label: String(10 - 3 * v), tone: 'acc' }],
          jumps: Array.from({ length: v }, (_, i) => ({ from: 10 - 3 * i, to: 7 - 3 * i, label: '−3', tone: 'acc' as const })),
        }),
        caption: (v) =>
          v === 0 ? 'Başlangıç: $x = 10$. Durma şartı: $x = 0$.' : `${v}. adım: $x = ${10 - 3 * v}$. ${10 - 3 * v > 0 ? '$0$ değil; devam.' : '$0$\'ı geçti; $x$ hep küçülür, hiç $0$ olmaz.'}`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Bir tarif: "Pozitif bir $n$ al. $n \\ne 1$ olduğu sürece $n$ çiftse $n$\'yi $2$\'ye böl; tekse dur ve $n$\'yi yaz." $n = 48$ için çıktı nedir?',
      viz: { t: 'numline', min: 0, max: 50, step: 2, labelEvery: 4, marks: [{ x: 48, label: '48', tone: 'ok' }], jumps: [{ from: 48, to: 24, label: 'yarısı' }] },
      options: ['$1$', '$6$', '$24$', '$3$', '$48$'],
      answer: 3,
      why: '$48 \\to 24 \\to 12 \\to 6 \\to 3$. $3$ tektir; tarif durur ve $3$ yazar. $1$ diyen, tek sayıda durmayı unutmuştur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '820 dolayı',
      who: 'el-Hârizmî',
      text: 'Bağdat\'ta yaşayan Hârizmî, hesap ve denklem çözmeyi adım adım anlatan kitaplar yazdı. Kitapları Latinceye çevrilince yazarın adı *Algoritmi* biçimine girdi.\n\n**Algoritma** sözü buradan gelir. Öklid algoritması ise çok daha eskidir: MÖ 300 dolayı yazılan *Elemanlar*\'da vardır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Telefonundaki hesap makinesi, okuldaki toplama algoritmasının ikili sayılardaki biçimini kullanır.\n- Şifreli internet bağlantısı (RSA) anahtar kurarken Öklid algoritmasını çalıştırır.\n- Arama motoru, sıralama ve arama algoritmalarıyla saniyede milyonlarca sayfa tarar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Algoritma: girdi, kesin adımlar, sonlu adımda çıktı.\n- Bir algoritma için iki şey gösterilir: **durur** ve **doğru** sonuç verir.\n- Öklid: $\\text{EBOB}(a, b) = \\text{EBOB}(b, r)$; kalan küçüldüğü için durur.\n\nKarıştırma: **kesin adım** ile **durma** ayrı şartlardır.',
    },
  ],
  gens: [
    // gcd with Euclid's algorithm
    (r, lv) => {
      let x = 0;
      let y = 0;
      let g = 0;
      do {
        g = lv === 1 ? r.int(2, 9) : lv === 2 ? r.int(6, 25) : r.int(12, 60);
        x = r.int(lv === 1 ? 3 : 5, lv === 1 ? 12 : lv === 2 ? 25 : 40);
        y = r.int(2, x - 1);
      } while (euclid(x, y).at(-1)!.b !== 1 || euclid(x, y).length < (lv === 3 ? 3 : 2));
      const a = g * x;
      const b = g * y;
      const rows = euclid(a, b);
      const last = rows[rows.length - 1];
      return numQ({
        text: `Öklid algoritmasıyla $\\text{EBOB}(${a}, ${b})$ değerini bul.`,
        ans: g,
        wrong: [last.q, last.a, rows[0].r === g ? g * 2 : rows[0].r, a - b, g * 2],
        sol: [...rows.slice(0, 6).map((s) => `$${s.a} = ${s.q} \\cdot ${s.b} + ${s.r}$`), `Kalan $0$ oldu. Son bölen: EBOB $= ${g}$`],
      });
    },
    // number of divisions in Euclid's algorithm
    (r, lv) => {
      const fib = [5, 8, 13, 21, 34, 55, 89, 144, 233];
      let a: number;
      let b: number;
      if (lv === 3 && r.bool(0.5)) {
        const i = r.int(3, fib.length - 2);
        a = fib[i + 1];
        b = fib[i];
      } else {
        do {
          a = r.int(lv === 1 ? 20 : 60, lv === 1 ? 99 : lv === 2 ? 300 : 999);
          b = r.int(lv === 1 ? 6 : 15, a - 1);
        } while (euclid(a, b).length < 2 || euclid(a, b).length > 6);
      }
      const rows = euclid(a, b);
      const n = rows.length;
      return numQ({
        text: `$\\text{EBOB}(${a}, ${b})$ Öklid algoritmasıyla bulunuyor. Kalanı $0$ olan bölme dahil, kaç bölme yapılır?`,
        ans: n,
        wrong: [n - 1, n + 1, rows[rows.length - 1].b, n + 2],
        sol: [...rows.map((s) => `$${s.a} = ${s.q} \\cdot ${s.b} + ${s.r}$`).slice(0, 7), `Toplam $${n}$ bölme yapıldı.`].slice(0, 8),
      });
    },
    // carries in column addition
    (r, lv) => {
      const d = lv === 1 ? 2 : lv === 2 ? 3 : 5;
      const lo = 10 ** (d - 1);
      const hi = 10 ** d - 1;
      let a = 0;
      let b = 0;
      do {
        a = r.int(lo, hi);
        b = r.int(lo, hi);
      } while (lv > 1 && carries(a, b) === 0);
      const c = carries(a, b);
      return numQ({
        text: `Alt alta toplama algoritmasıyla $${tex(a)} + ${tex(b)}$ hesaplanıyor. Toplam boyunca kaç kez **elde** (sola taşınan $1$) oluşur?`,
        ans: c,
        wrong: [c + 1, c - 1, d, c + 2],
        sol: ['Sağdaki sütundan başla; her sütunu önceki eldeyle birlikte topla.', 'Toplam $10$ veya fazlaysa bir elde oluşur.', `$${tex(a)} + ${tex(b)} = ${tex(a + b)}$`, `Elde sayısı: $${c}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İkili arama
const BS_PATH = bsPath(100, 70);
const LIN = [42, 7, 91, 15, 63, 28, 80, 54];

/** bisection for x² = 2 on [1, 2]: the interval after v halvings */
function bisect(v: number): [number, number] {
  let lo = 1;
  let hi = 2;
  for (let i = 0; i < v; i++) {
    const m = (lo + hi) / 2;
    if (m * m < 2) lo = m;
    else hi = m;
  }
  return [lo, hi];
}

const ikiliArama: Lesson = {
  id: 'ileri-ikili-arama',
  goal: 'Sıralı bir listede ikili aramayı yürütebilir, $n$ elemanlı listede en çok kaç adım gerektiğini $\\log_2$ ile hesaplayabilir ve nedenini gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir oyun: $1$ ile $100$ arasında bir sayı tuttum. Sen tahmin ediyorsun; ben "büyük" (tuttuğum daha büyük), "küçük" veya "bildin" diyorum.\n\n$1, 2, 3, \\dots$ diye sorarsan $100$ tahmin gerekebilir. Sayıyı her durumda en az kaç tahminde garantiyle bulursun?',
    },
    {
      k: 'explain',
      text: 'İyi strateji: kalan aralığın **ortasını** sor. Yanıt ne olursa olsun, aralığın yarısı elenir.\n\nBuna **ikili arama** denir. Tutulan sayı $70$ olsun. Sürgüyle soruları izle.',
      viz: {
        t: 'dyn',
        param: { label: 'Soru', min: 0, max: BS_PATH.length, value: 0 },
        view: (v) => {
          let lo = 1;
          let hi = 100;
          for (let i = 0; i < v - 1; i++) {
            const m = BS_PATH[i];
            if (70 < m) hi = m - 1;
            else lo = m + 1;
          }
          if (v === 0) return { t: 'numline', min: 0, max: 100, step: 10, ranges: [{ from: 1, to: 100, tone: 'info' }] };
          return { t: 'numline', min: 0, max: 100, step: 10, ranges: [{ from: lo, to: hi, tone: 'info' }], marks: [{ x: BS_PATH[v - 1], label: String(BS_PATH[v - 1]), tone: v === BS_PATH.length ? 'ok' : 'warn' }] };
        },
        play: true,
        caption: (v) => (v === 0 ? 'Başlangıç: aday aralığı $1$–$100$, yani $100$ aday.' : v < BS_PATH.length ? `${v}. soru: "$${BS_PATH[v - 1]}$ mi?" Yanıt: "${70 < BS_PATH[v - 1] ? 'küçük' : 'büyük'}".` : `${v}. soru: "$70$ mi?" Yanıt: "bildin". Toplam $${v}$ soru.`),
      },
    },
    {
      k: 'explain',
      text: 'Ortadaki sayı sorulunca o sayı da elenir. Kalan aday sayısı $n$ iken soru sonrası en çok $\\lfloor n/2 \\rfloor$ aday kalır. ($\\lfloor x \\rfloor$: "$x$\'in tabanı", $x$\'ten büyük olmayan en büyük tam sayı.)\n\n$100 \\to 50 \\to 25 \\to 12 \\to 6 \\to 3 \\to 1$. Son adayı da sorarsın: en çok $7$ soru.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Her sorudan sonra kalan en çok aday',
        data: [100, 50, 25, 12, 6, 3, 1].map((n, i) => ({ label: String(i), value: n })),
      },
      rule: 'İkili arama her soruda kalan adayları en az yarıya indirir.',
    },
    {
      k: 'quiz',
      text: 'Aynı oyun $1$ ile $1000$ arasında oynanıyor. Ortayı sorarak sayıyı her durumda en çok kaç soruda bulursun?',
      viz: { t: 'numline', min: 0, max: 1000, step: 100, ranges: [{ from: 1, to: 1000, tone: 'info' }], marks: [{ x: 500, label: '500?', tone: 'warn' }] },
      options: ['$500$', '$9$', '$10$', '$100$', '$11$'],
      answer: 2,
      why: '$1000 \\to 500 \\to 250 \\to 125 \\to 62 \\to 31 \\to 15 \\to 7 \\to 3 \\to 1$: 9 soru, son aday için 1 soru daha. Toplam $10$. Ayrıca $2^{10} = 1024 > 1000$.',
    },
    {
      k: 'example',
      text: 'İspat ($k$ üzerine tümevarım): $k$ soru, en çok $2^k - 1$ elemanlı sıralı listeye yeter.',
      lines: [
        '$k = 1$: tek soru, tek eleman. $2^1 - 1 = 1$. Doğru.',
        'Varsay: $k - 1$ soru, $2^{k-1} - 1$ elemana yetiyor.',
        'Ortadakini sor; iki yanda en çok $2^{k-1} - 1$ eleman.',
        'Yanıt "küçük" veya "büyük": kalan yarıya $k - 1$ soru yeter.',
        'Toplam eleman: $2(2^{k-1} - 1) + 1 = 2^k - 1$',
        'Sonuç: $n$ elemana yeten en küçük $k$: $2^k > n$.',
      ],
      viz: {
        t: 'tree',
        root: {
          label: '4',
          tone: 'acc',
          kids: [
            { label: '2', edge: 'küçük', kids: [{ label: '1', edge: 'küçük' }, { label: '3', edge: 'büyük' }] },
            { label: '6', edge: 'büyük', kids: [{ label: '5', edge: 'küçük' }, { label: '7', edge: 'büyük' }] },
          ],
        },
      },
    },
    {
      k: 'explain',
      text: '$2^k = n$ eşitliğindeki $k$ sayısına $\\log_2 n$ denir ("$2$ tabanında logaritma $n$"). Adım sayısı $\\log_2 n$ civarındadır; $n$ büyüse de çok yavaş artar.',
      viz: {
        t: 'table',
        head: ['Eleman sayısı $n$', 'En çok soru'],
        rows: [
          ['$10$', '$4$'],
          ['$1000$', '$10$'],
          ['$1$ milyon', '$20$'],
          ['$1$ milyar', '$30$'],
        ],
      },
      rule: '$n$ elemanlı sıralı listede ikili arama en çok $\\lfloor \\log_2 n \\rfloor + 1$ adım sürer: $2^k > n$ olan en küçük $k$.',
    },
    {
      k: 'input',
      text: 'Bir sözlükte $500\\,000$ kelime var ve alfabetik sıralı. İkili aramayla bir kelime en çok kaç karşılaştırmada bulunur?',
      answer: 19,
      hints: ['$2^k > 500\\,000$ olan en küçük $k$\'yi ara.', '$2^{10} = 1024$ ve $2^{20} = 1\\,048\\,576$. $2^{19}$ kaçtır?'],
      solution: '$2^{18} = 262\\,144 \\le 500\\,000$ ama $2^{19} = 524\\,288 > 500\\,000$. En çok $19$ karşılaştırma.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İkili arama yalnız **sıralı** listede çalışır. Sırasız listede ortadaki elemana bakmak, aranan elemanın hangi yarıda olduğunu söylemez.\n\nO zaman elemanlara tek tek bakmak gerekir: **doğrusal arama**. En kötü durumda $n$ adım. Tahtada $54$ aranıyor.',
      viz: {
        t: 'dyn',
        param: { label: 'Bakış', min: 1, max: LIN.length, value: 1 },
        view: (v) => ({ t: 'table', head: LIN.map((x) => `$${x}$`), rows: [LIN.map((_, i) => (i < v ? '✓' : ''))] }),
        caption: (v) => (v < LIN.length ? `${v}. bakış: $${LIN[v - 1]} \\ne 54$. Ötekiler hakkında bilgi yok; devam.` : `${v}. bakış: $54$ bulundu. Sonuncuydu: $${LIN.length}$ bakış.`),
        play: true,
      },
      rule: 'İkili arama yalnız sıralı listede çalışır. Sırasız listede en kötü durumda $n$ elemanın hepsine bakılır.',
    },
    {
      k: 'quiz',
      text: '$1000$ elemanlı **sırasız** bir listede bir sayı aranıyor. Sayı listede olmayabilir. En kötü durumda kaç elemana bakmak gerekir?',
      options: ['$10$', '$500$', '$999$', '$1000$', '$11$'],
      answer: 3,
      why: 'Sırasız listede bir elemana bakmak diğerleri hakkında bilgi vermez. Sayı yoksa bunu söylemek için $1000$ elemanın hepsine bakmak gerekir. $10$, sıralı liste için geçerliydi.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1946',
      who: 'John Mauchly',
      text: 'Sözlükte ortadan açıp yarıyı elemek çok eski bir alışkanlıktır. Yöntemin bilgisayar için bilinen ilk yazılı anlatımı, John Mauchly\'nin 1946\'da verdiği derslerdedir.\n\nKısa görünür ama doğru yazmak zordur: sınırlarda $\\pm 1$ hatası çok yaygındır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Veritabanı, sıralı dizinle milyonlarca kayıttan birini yaklaşık 20 adımda bulur.\n- Yazılımcılar hatayı getiren sürümü ikili aramayla bulur (git bisect).\n- Bir denklemin kökü, aralığı yarıya bölerek aranır: ikiye bölme yöntemi. Tahtada $x^2 = 2$.',
      viz: {
        t: 'dyn',
        param: { label: 'Bölme', min: 0, max: 7, value: 0 },
        view: (k) => {
          const [lo, hi] = bisect(k);
          return {
            t: 'plot',
            x: [0.9, 2.1],
            y: [-1.2, 2.2],
            fns: [{ f: (x) => x * x - 2, label: 'y = x² − 2', tone: 'acc' }],
            segs: [{ a: [lo, 0], b: [hi, 0], tone: 'info' }],
            vlines: [lo, hi],
            pts: [{ x: Math.SQRT2, y: 0, label: '√2', tone: 'warn' }],
          };
        },
        caption: (k) => {
          const [lo, hi] = bisect(k);
          const d = (x: number) => x.toFixed(4).replace('.', '{,}');
          return `${k === 0 ? 'Başlangıç' : `${k}. bölme`}: √2 ∈ $[${d(lo)}; \\, ${d(hi)}]$`;
        },
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İkili arama: ortaya bak, yarıyı ele.\n- $n$ elemanda en çok $2^k > n$ olan en küçük $k$ adım, yani yaklaşık $\\log_2 n$.\n- $k$ adım en çok $2^k - 1$ elemana yeter.\n\nKarıştırma: ikili arama **sıralı** liste ister; sırasız listede doğrusal arama gerekir.',
      viz: {
        t: 'table',
        head: ['', 'Doğrusal', 'İkili'],
        rows: [
          ['Liste', 'sırasız olabilir', 'sıralı olmalı'],
          ['En kötü', '$n$ bakış', '$\\lfloor \\log_2 n \\rfloor + 1$'],
          ['$n = 10^6$', '$10^6$', '$20$'],
        ],
      },
    },
  ],
  gens: [
    // worst case for n items
    (r, lv) => {
      const n = lv === 1 ? r.int(10, 120) : lv === 2 ? r.pick([r.int(200, 5000), 2 ** r.int(8, 12)]) : r.pick([r.int(10_000, 5_000_000), 2 ** r.int(14, 22), 2 ** r.int(14, 22) - 1]);
      const k = bsMax(n);
      return numQ({
        text: `$${tex(n)}$ elemanlı sıralı bir listede ikili arama yapılıyor. Aranan eleman en kötü durumda en çok kaç karşılaştırmada bulunur (veya listede olmadığı anlaşılır)?`,
        ans: k,
        wrong: [k - 1, k + 1, Math.ceil(n / 2) > 100 ? k + 2 : Math.ceil(n / 2), k + 3],
        sol: [`$2^{${k - 1}} = ${tex(2 ** (k - 1))} \\le ${tex(n)}$`, `$2^{${k}} = ${tex(2 ** k)} > ${tex(n)}$`, `$2^k > n$ olan en küçük $k$: $${k}$`, `En çok $${k}$ karşılaştırma.`],
      });
    },
    // run binary search
    (r, lv) => {
      const n = lv === 1 ? r.pick([15, 20, 31, 40]) : lv === 2 ? r.pick([50, 63, 80, 100]) : r.pick([127, 200, 255, 500]);
      const t = r.int(1, n);
      const path = bsPath(n, t);
      const c = path.length;
      return numQ({
        text: `$1, 2, \\dots, ${n}$ sayıları sıralı. İkili aramayla $${t}$ aranıyor. Her adımda $\\lfloor (\\text{alt} + \\text{üst}) / 2 \\rfloor$ ortadaki sayıyla karşılaştırılıyor. $${t}$ kaçıncı karşılaştırmada bulunur?`,
        ans: c,
        wrong: [c + 1, c - 1, bsMax(n) === c ? c + 2 : bsMax(n), c + 3],
        sol: [`Bakılan ortalar sırayla: $${path.join(', \\; ')}$`, `$${t}$, $${c}$. karşılaştırmada bulunur.`],
      });
    },
    // how many items can k comparisons handle
    (r, lv) => {
      const k = lv === 1 ? r.int(3, 6) : lv === 2 ? r.int(7, 12) : r.int(13, 24);
      const ans = 2 ** k - 1;
      return numQ({
        text: `İkili aramada en çok $${k}$ karşılaştırma yapılabiliyor. Aramanın her durumda sonuç verdiği sıralı listenin en çok kaç elemanı olabilir?`,
        ans,
        wrong: [2 ** k, 2 * k, 2 ** (k - 1), k * k, 2 ** (k - 1) - 1],
        sol: [`$k$ karşılaştırma en çok $2^k - 1$ elemana yeter: orta eleman ve iki yanda $2^{k-1} - 1$ eleman.`, `$2^{${k}} - 1 = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sıralama
const BUB0 = [5, 1, 4, 2, 8];
const BUB = bubbleTrace(BUB0);

const sirala: Lesson = {
  id: 'ileri-siralama',
  goal: 'Kabarcık sıralamasını ve birleştirerek sıralamayı adım adım yürütebilir, karşılaştırma sayılarını hesaplayıp karşılaştırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İkili arama hızlıdır ama sıralı liste ister. Elindeki iskambil kartlarını sıralamak kolay. Bir milyon sayıyı sıralamak için bilgisayara tam olarak ne yaptırırsın?\n\nİki yöntem göreceğiz ve hangisinin daha az **karşılaştırma** yaptığını sayacağız.',
    },
    {
      k: 'explain',
      text: '**Kabarcık sıralaması**: soldan başla, yan yana iki sayıyı karşılaştır. Soldaki büyükse yerlerini değiştir. Sona kadar böyle git: bu bir **tur**dur.\n\n$[5, 1, 4, 2, 8]$ listesini oynat: ilk $4$ karşılaştırma ilk turdur.',
      viz: {
        t: 'dyn',
        param: { label: 'Karşılaştırma', min: 0, max: BUB.length, value: 0 },
        view: (v) => {
          const list = v === 0 ? BUB0 : BUB[v - 1].list;
          return { t: 'chart', kind: 'bar', title: v === 0 ? 'Başlangıç' : `Tur ${BUB[v - 1].pass}`, data: list.map((x) => ({ label: String(x), value: x })) };
        },
        caption: (v) => {
          if (v === 0) return 'Başlangıç. Tam sıralama: $4 + 3 + 2 + 1 = 10$ karşılaştırma.';
          const c = BUB[v - 1];
          return `${v}. karşılaştırma: $${c.a}, ${c.b}$ ${c.swap ? 'değiştir' : 'kalsın'}.`;
        },
        play: true,
      },
      rule: 'Kabarcık sıralaması: yan yana iki sayıyı karşılaştır, sıra bozuksa yer değiştir; turları liste sıralanana kadar tekrarla.',
    },
    {
      k: 'quiz',
      text: '$[4, 3, 2, 1]$ listesine kabarcık sıralamasının **ilk turu** uygulanıyor. Tur bitince liste ne olur?',
      viz: { t: 'chart', kind: 'bar', title: 'Başlangıç: [4, 3, 2, 1]', data: [4, 3, 2, 1].map((x) => ({ label: String(x), value: x })) },
      options: ['$[1, 2, 3, 4]$', '$[3, 4, 2, 1]$', '$[3, 2, 1, 4]$', '$[1, 4, 3, 2]$', '$[4, 3, 2, 1]$'],
      answer: 2,
      why: '$4$ her karşılaştırmada büyük çıkar ve sona kadar taşınır: $[3, 4, 2, 1] \\to [3, 2, 4, 1] \\to [3, 2, 1, 4]$. Tek tur listeyi sıralamaz.',
    },
    {
      k: 'example',
      text: 'İspat: $n$ sayıda kabarcık sıralaması en çok $\\frac{n(n-1)}{2}$ karşılaştırma yapar.',
      lines: [
        'Bir turda en büyük sayı ile karşılaşınca o her karşılaştırmayı kazanır ve sona taşınır.',
        'Demek ki $k$ turdan sonra son $k$ yer doğru sayılarla dolar.',
        '$n - 1$ tur yeter: son $n - 1$ yer doluysa ilk yer de doğrudur.',
        'Tur $1$: $n - 1$ karşılaştırma. Tur $2$: $n - 2$. ... Son tur: $1$.',
        'Toplam: $1 + 2 + \\dots + (n-1) = \\frac{n(n-1)}{2}$ (Gauss\'un eşleştirmesi).',
        '$n = 1000$ için: $\\frac{1000 \\cdot 999}{2} = 499\\,500$ karşılaştırma.',
      ],
    },
    {
      k: 'explain',
      text: '**Birleştirerek sıralama** başka yoldan gider: listeyi ikiye böl, her yarıyı aynı yolla sırala, sonra iki sıralı yarıyı **birleştir**.\n\nBirleştirme: iki listenin başlarını karşılaştır; küçüğü al. Bir liste bitince diğerini karşılaştırmasız ekle.',
      viz: {
        t: 'table',
        head: ['Karşılaştır', 'Al', 'Birleşen'],
        rows: [
          ['$1$ – $2$', '$1$', '$1$'],
          ['$4$ – $2$', '$2$', '$1, 2$'],
          ['$4$ – $3$', '$3$', '$1, 2, 3$'],
          ['$4$ – $9$', '$4$', '$1, 2, 3, 4$'],
          ['$7$ – $9$', '$7$', '$1, 2, 3, 4, 7$'],
          ['sol bitti', '$9$', '$1, 2, 3, 4, 7, 9$'],
        ],
      },
      rule: 'İki sıralı liste birleştirilirken her karşılaştırma bir sayıyı yerine koyar; $p + q$ sayı en çok $p + q - 1$ karşılaştırmayla birleşir.',
    },
    {
      k: 'input',
      text: 'Sıralı $[2, 5, 8]$ ve $[1, 3, 4]$ listeleri birleştiriliyor. Kaç karşılaştırma yapılır?',
      viz: { t: 'table', head: ['Sol liste', 'Sağ liste'], rows: [['$2$', '$1$'], ['$5$', '$3$'], ['$8$', '$4$']] },
      answer: 4,
      hints: ['Başları karşılaştır: $2$ – $1$. Küçük olan $1$ alınır.', 'Sağ liste bittiği an dur; kalanlar karşılaştırmasız eklenir.'],
      solution: '$2$–$1$: $1$. $2$–$3$: $2$. $5$–$3$: $3$. $5$–$4$: $4$. Sağ liste bitti; $5, 8$ karşılaştırmasız eklenir. Toplam $4$ karşılaştırma.',
    },
    {
      k: 'explain',
      text: '$8$ sayıyı düşün. Bölme $3$ kat iner: $8 \\to 4 \\to 2 \\to 1$. Her katta birleştirmeler toplam en çok $8$ karşılaştırma yapar.\n\nKat sayısı $\\log_2 n$, her kat en çok $n$: toplam en çok $n \\log_2 n$.',
      viz: {
        t: 'tree',
        root: { label: '8', kids: [{ label: '4', kids: [{ label: '2' }, { label: '2' }] }, { label: '4', kids: [{ label: '2' }, { label: '2' }] }] },
      },
      rule: 'Birleştirerek sıralama $n$ sayıyı en çok yaklaşık $n \\log_2 n$ karşılaştırmayla sıralar.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Küçük listede fark önemsizdir; büyük listede çok büyür. Sürgüyle $n$\'yi büyüt: kabarcık $\\frac{n(n-1)}{2}$, birleştirme en çok $n \\log_2 n$.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 8, max: 64, step: 8, value: 8 },
        view: (n) => ({
          t: 'chart',
          kind: 'bar',
          unit: 'karşılaştırma',
          data: [
            { label: 'Kabarcık', value: (n * (n - 1)) / 2 },
            { label: 'Birleştirme', value: Math.round(n * Math.log2(n)) },
          ],
        }),
        caption: (n) => `$n = ${n}$: kabarcık $${tex((n * (n - 1)) / 2)}$, birleştirme en çok $${tex(Math.round(n * Math.log2(n)))}$ karşılaştırma.`,
      },
    },
    {
      k: 'quiz',
      text: '$n = 1024$ sayı sıralanıyor. Birleştirerek sıralamanın en çok $n \\log_2 n$ sınırı kaç karşılaştırma eder?',
      options: ['$523\\,776$', '$2048$', '$1\\,048\\,576$', '$10\\,240$', '$1024$'],
      answer: 3,
      why: '$\\log_2 1024 = 10$, yani $1024 \\cdot 10 = 10\\,240$. Kabarcık ise $\\frac{1024 \\cdot 1023}{2} = 523\\,776$ yapar: yaklaşık 50 kat fazla.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1945',
      who: 'John von Neumann',
      text: 'Birleştirerek sıralamayı John von Neumann, ilk elektronik bilgisayarlar tasarlanırken 1945\'te önerdi.\n\nBüyük bir işi aynı türden küçük işlere bölmek, sonra parçaları birleştirmek: buna **böl ve yönet** denir. Tahtada her kutu: önce parça, ok sonrası sıralı hâli.',
      viz: {
        t: 'tree',
        root: {
          label: '5 1 4 2 → 1 2 4 5',
          tone: 'acc',
          kids: [
            { label: '5 1 → 1 5', kids: [{ label: '5' }, { label: '1' }] },
            { label: '4 2 → 2 4', kids: [{ label: '4' }, { label: '2' }] },
          ],
        },
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- E-ticaret sitesi ürünleri fiyata göre sıralarken birleştirme fikrine dayanan yöntemler kullanır.\n- Telefon rehberin kişileri alfabetik tutar; böylece ikili aramayla anında bulur.\n- Arama motoru sonuçları puana göre sıralayıp en iyileri ilk sayfaya koyar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Kabarcık: yan yana karşılaştır; en çok $\\frac{n(n-1)}{2}$ karşılaştırma.\n- Birleştirme: böl, sırala, birleştir; en çok yaklaşık $n \\log_2 n$.\n- Büyük $n$\'de fark dev olur.\n\nKarıştırma: **bir tur** listeyi sıralamaz; yalnız en büyüğü sona taşır.',
      viz: {
        t: 'table',
        head: ['', 'Kabarcık', 'Birleştirme'],
        rows: [
          ['En çok', '$\\frac{n(n-1)}{2}$', '$\\approx n \\log_2 n$'],
          ['$n = 1000$', '$499\\,500$', '$\\approx 9966$'],
        ],
      },
    },
  ],
  gens: [
    // comparisons of bubble sort
    (r, lv) => {
      const n = lv === 1 ? r.int(4, 12) : lv === 2 ? r.int(15, 60) : r.pick([100, 200, 500, 1000, 2000]);
      const ans = (n * (n - 1)) / 2;
      return numQ({
        text: `Kabarcık sıralaması $${tex(n)}$ sayıya uygulanıyor ve $${n - 1}$ turun hepsi yapılıyor. Toplam kaç karşılaştırma yapılır?`,
        ans,
        wrong: [n * n, (n * (n + 1)) / 2, n * (n - 1), (n - 1) * (n - 1)],
        sol: [`Tur $1$: $${n - 1}$, tur $2$: $${n - 2}$, ..., son tur: $1$ karşılaştırma.`, `$1 + 2 + \\dots + ${n - 1} = \\frac{${n} \\cdot ${n - 1}}{2}$`, `$= ${tex(ans)}$`],
      });
    },
    // merging two sorted lists
    (r, lv) => {
      const p = lv === 1 ? 3 : lv === 2 ? 4 : 5;
      const q = lv === 1 ? 3 : lv === 2 ? r.int(3, 4) : r.int(4, 6);
      const all = distinct(r, p + q, 1, lv === 3 ? 60 : 30);
      const a = all.slice(0, p).sort((x, y) => x - y);
      const b = all.slice(p).sort((x, y) => x - y);
      const c = mergeCount(a, b);
      return numQ({
        text: `Sıralı ${listTex(a)} ve ${listTex(b)} listeleri birleştiriliyor: başlar karşılaştırılıyor, küçük olan alınıyor; bir liste bitince diğeri karşılaştırmasız ekleniyor. Kaç karşılaştırma yapılır?`,
        ans: c,
        wrong: [p + q, p + q - 1, p * q, c + 1, c - 1],
        sol: ['Her karşılaştırma bir sayıyı birleşen listeye koyar.', `Birleşen liste: ${listTex([...a, ...b].sort((x, y) => x - y))}`, 'Bir liste bittiğinde kalan sayılar karşılaştırmasız eklenir.', `Karşılaştırma sayısı: $${c}$`],
      });
    },
    // the list after one pass of bubble sort
    (r, lv) => {
      const n = lv === 1 ? 4 : lv === 2 ? 5 : 6;
      let xs: number[];
      do xs = distinct(r, n, 1, 9);
      while (bubblePass(xs).join() === [...xs].sort((x, y) => x - y).join() || bubblePass(xs).join() === xs.join());
      const right = bubblePass(xs);
      const cands = [xs, [...xs].sort((x, y) => x - y), bubblePassBack(xs), bubblePass(right), [xs[1], xs[0], ...xs.slice(2)], [...xs].reverse(), [...xs].sort((x, y) => y - x)];
      const seen = new Set([right.join()]);
      const wrong: string[] = [];
      for (const c of cands) {
        if (wrong.length >= 4) break;
        if (seen.has(c.join())) continue;
        seen.add(c.join());
        wrong.push(listTex(c));
      }
      while (wrong.length < 4) {
        const c = r.shuffle(xs);
        if (seen.has(c.join())) continue;
        seen.add(c.join());
        wrong.push(listTex(c));
      }
      const steps: string[] = [];
      const a = [...xs];
      for (let i = 0; i + 1 < a.length; i++) {
        const sw = a[i] > a[i + 1];
        if (sw) [a[i], a[i + 1]] = [a[i + 1], a[i]];
        steps.push(`$${sw ? a[i + 1] : a[i]}, ${sw ? a[i] : a[i + 1]}$: ${sw ? 'değiştir' : 'kalsın'}`);
      }
      return mcq({
        text: `${listTex(xs)} listesine kabarcık sıralamasının **ilk turu** uygulanıyor (soldan sağa, yan yana iki sayı). Tur bitince liste ne olur?`,
        right: listTex(right),
        wrong,
        sol: [steps.join('; '), `Tur sonunda: ${listTex(right)}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Büyük O
/** x ≈ m · 10^e for LaTeX */
function sci(x: number): string {
  if (x < 1000) return tex(Math.round(x * 10) / 10);
  const e = Math.floor(Math.log10(x));
  const m = Math.round((x / 10 ** e) * 10) / 10;
  return `${tex(m)} \\cdot 10^{${e}}`;
}

/** a time in seconds as Turkish text */
function human(s: number): string {
  if (s < 1) return '1 saniyeden kısa';
  if (s < 60) return `yaklaşık $${tex(Math.round(s))}$ saniye`;
  if (s < 3600) return `yaklaşık $${tex(Math.round(s / 60))}$ dakika`;
  if (s < 86400) return `yaklaşık $${tex(Math.round(s / 3600))}$ saat`;
  if (s < 365.25 * 86400) return `yaklaşık $${tex(Math.round(s / 86400))}$ gün`;
  return `yaklaşık $${sci(s / (365.25 * 86400))}$ yıl`;
}

const O_CLASSES = ['O(1)', 'O(\\log n)', 'O(n)', 'O(n \\log n)', 'O(n^2)', 'O(n^3)', 'O(2^n)'];

const karmasiklik: Lesson = {
  id: 'ileri-karmasiklik',
  goal: 'Bir algoritmanın adım sayısını büyük O ile sınıflandırabilir, $n$ büyüdükçe sürenin nasıl değiştiğini hesaplayabilir ve $2^n$ büyümesinin neden umutsuz olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İki program $1000$ sayıyı $1$ saniyede sıralıyor. Sayılar $1$ milyon olunca biri yarım saat kadar, öteki $12$ gün kadar sürüyor.\n\nDemek ki hızı ölçmek için saniye yetmez. Asıl soru: girdi büyüyünce **adım sayısı nasıl büyür?**',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: '1 milyon sayıyı sıralama süresi',
        unit: 'dakika',
        data: [
          { label: 'Birinci', value: 33 },
          { label: 'İkinci', value: 16667 },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Adım sayısı $n$\'ye bağlı bir fonksiyondur: $f(n) = 3n^2 + 5n + 2$ gibi. $n$ büyüyünce $n^2$ terimi her şeyi ezer; katsayı $3$ da makineden makineye değişir.\n\nBu yüzden yalnız büyüme biçimini yazarız: $f(n) = O(n^2)$, "$f$, büyük O $n$ kare".',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 40, value: 1 },
        view: (n) => ({
          t: 'chart',
          kind: 'bar',
          title: `f(${n}) = ${3 * n * n + 5 * n + 2}`,
          data: [
            { label: '3n²', value: 3 * n * n },
            { label: '5n', value: 5 * n },
            { label: '2', value: 2 },
          ],
        }),
        caption: (n) => `$n = ${n}$: $3n^2$ payı: yüzde $${Math.round((300 * n * n) / (3 * n * n + 5 * n + 2))}$.`,
        play: true,
      },
      rule: '$f(n) = O(g(n))$: bir $c$ sayısı ve bir $n_0$ vardır; her $n \\ge n_0$ için $f(n) \\le c \\cdot g(n)$.',
    },
    {
      k: 'explain',
      text: 'Sık görülen büyüme biçimleri. Sütunlar soldan sağa hızla büyür; son sütun patlar.',
      viz: {
        t: 'table',
        head: ['$n$', '$\\log_2 n$', '$n \\log_2 n$', '$n^2$', '$2^n$'],
        rows: [
          ['$10$', '$3{,}3$', '$33$', '$100$', '$1024$'],
          ['$20$', '$4{,}3$', '$86$', '$400$', '${\\approx 10^6}$'],
          ['$50$', '$5{,}6$', '$282$', '$2500$', '${\\approx 10^{15}}$'],
          ['$100$', '$6{,}6$', '$664$', '$10\\,000$', '${\\approx 10^{30}}$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Bir algoritma $f(n) = 4n^2 + 100n + 7$ adım atıyor. Büyük O gösterimi nedir?',
      options: ['$O(n)$', '$O(n^2)$', '$O(4n^2)$', '$O(100n)$', '$O(n^3)$'],
      answer: 1,
      why: '$n$ büyüyünce $n^2$ terimi baskın olur. Katsayı $4$ yazılmaz: büyük O sabit çarpanları gizler. $O(4n^2)$ yanlış değil ama gereksizdir; doğru yazım $O(n^2)$.',
    },
    {
      k: 'explain',
      text: 'Grafikte $n$, $n \\log_2 n$, $n^2$ ve $2^n$ birlikte. Küçük $n$\'de birbirine yakınlar. $n = 4$\'ten sonra $2^n$, $n^2$\'yi de geçer ve hızla dikleşir.',
      viz: {
        t: 'plot',
        x: [0, 10],
        y: [0, 100],
        fns: [
          { f: (x) => x, label: 'n', tone: 'ok' },
          { f: (x) => x * Math.log2(x), label: 'n log n', tone: 'info', from: 1 },
          { f: (x) => x * x, label: 'n²', tone: 'warn' },
          { f: (x) => 2 ** x, label: '2ⁿ', tone: 'err' },
        ],
        xLabel: 'n',
        yLabel: 'adım',
      },
    },
    {
      k: 'example',
      text: 'İspat: $3n^2 + 5n + 2 = O(n^2)$.',
      lines: [
        'Tanıma göre bir $c$ ve bir $n_0$ bulmalıyız.',
        '$n \\ge 1$ ise $n \\le n^2$, yani $5n \\le 5n^2$.',
        '$n \\ge 1$ ise $1 \\le n^2$, yani $2 \\le 2n^2$.',
        'Topla: $3n^2 + 5n + 2 \\le 3n^2 + 5n^2 + 2n^2 = 10n^2$',
        '$c = 10$ ve $n_0 = 1$ işe yarar. İspat bitti.',
      ],
      viz: {
        t: 'plot',
        x: [0, 4],
        y: [0, 170],
        fns: [
          { f: (x) => 3 * x * x + 5 * x + 2, label: '3n² + 5n + 2', tone: 'acc' },
          { f: (x) => 10 * x * x, label: '10n²', tone: 'info', dash: true },
        ],
        pts: [{ x: 1, y: 10, label: 'n₀ = 1', tone: 'ok' }],
        vlines: [1],
        xLabel: 'n',
      },
    },
    {
      k: 'input',
      text: 'Bir algoritma $O(n^2)$: adım sayısı yaklaşık $c \\cdot n^2$. Girdi $10$ katına çıkarsa süre yaklaşık kaç katına çıkar?',
      answer: 100,
      hints: ['$n$ yerine $10n$ yaz: $c \\cdot (10n)^2$', '$(10n)^2 = 100 n^2$'],
      solution: '$c \\cdot (10n)^2 = 100 \\cdot c n^2$. Süre yaklaşık $100$ katına çıkar.',
    },
    {
      k: 'explain',
      text: '$2^n$ neden umutsuz? $n$\'ye $1$ eklemek süreyi ikiye katlar. Örnek: $n$ eşyadan en iyi seçimi her alt kümeyi deneyerek bulmak $2^n$ deneme ister.\n\nSaniyede $10^9$ adım atan bir makine düşün. Sürgüyle $n$\'yi değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 20, max: 80, step: 5, value: 30 },
        view: (n) => ({ t: 'formula', tex: `2^{${n}} \\approx ${sci(2 ** n)}`, note: 'adım' }),
        caption: (n) => `Saniyede $10^9$ adımla süre: ${human(2 ** n / 1e9)}.`,
      },
      rule: '$O(n^k)$ algoritmada $n$ ikiye katlanınca süre $2^k$ katına çıkar; $O(2^n)$ algoritmada $n$\'ye $1$ eklemek süreyi ikiye katlar.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Büyük O bir **üst sınırdır** ve sabitleri gizler. Küçük $n$\'de $O(n^2)$ bir yöntem, katsayısı büyük $O(n \\log n)$ bir yöntemden hızlı olabilir.\n\nBüyük O, $n$ **büyüdüğünde** kimin kazanacağını söyler. Tahtada $n^2$ ile $20\\, n \\log_2 n$.',
      viz: {
        t: 'plot',
        x: [0, 240],
        y: [0, 60000],
        fns: [
          { f: (x) => x * x, label: 'n²', tone: 'warn' },
          { f: (x) => 20 * x * Math.log2(x), label: '20 n log n', tone: 'info', from: 1 },
        ],
        vlines: [143],
        xLabel: 'n',
        yLabel: 'adım',
      },
    },
    {
      k: 'quiz',
      text: 'Makine saniyede $10^9$ adım atıyor. $n = 10^6$ sayıyı $n^2$ adımda sıralayan bir algoritma yaklaşık ne kadar sürer?',
      options: ['$1$ milisaniye', '$1$ saniye', 'yaklaşık $17$ dakika', 'yaklaşık $32$ yıl', '$0{,}02$ saniye'],
      answer: 2,
      why: '$n^2 = 10^{12}$ adım. $10^{12} / 10^9 = 1000$ saniye, yaklaşık $17$ dakika. $n \\log_2 n \\approx 2 \\cdot 10^7$ adım ise $0{,}02$ saniye sürerdi.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1894',
      who: 'Paul Bachmann',
      text: '$O$ simgesi ilk kez 1894\'te Paul Bachmann\'ın sayılar kuramı kitabında görüldü. Edmund Landau yaygınlaştırdı. Bilgisayar bilimi bu yazımı algoritmaların hızını ölçmek için aldı.\n\n1971\'de Stephen Cook, hızla denetlenen her problemin hızla çözülüp çözülemeyeceğini sordu. Bu P ve NP sorusu bugün hâlâ açıktır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Arama motoru milyarlarca sayfayla çalışır; $O(n^2)$ bir yöntem orada hiç bitmez.\n- Harita uygulaması milyonlarca kavşakta rota bulur; ancak $n \\log n$ civarı yöntemler yetişir.\n- Şifrelemede $128$ bitlik bir anahtarı denemekle bulmak $2^{128}$ deneme ister: kimse bitiremez.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Büyük O, adım sayısının $n$ ile büyüme biçimidir; sabitler ve küçük terimler atılır.\n- Sıra: $\\log n < n < n \\log n < n^2 < n^3 < 2^n$.\n- $2^n$: $n$\'ye $1$ eklemek süreyi ikiye katlar.\n\nKarıştırma: büyük O **büyüme hızını** söyler, saniyeyi söylemez.',
      viz: {
        t: 'table',
        head: ['Sınıf', '$n$ ikiye katlanınca adım'],
        rows: [
          ['$O(\\log n)$', 'sabit kadar artar'],
          ['$O(n)$', '$2$ katı'],
          ['$O(n^2)$', '$4$ katı'],
          ['$O(n^3)$', '$8$ katı'],
          ['$O(2^n)$', 'karesi alınır'],
        ],
      },
    },
  ],
  gens: [
    // which O class
    (r, lv) => {
      const a = r.int(2, 9);
      const b = r.int(2, 50);
      const c = r.int(1, 99);
      const forms: [string, number][] =
        lv === 1
          ? [
              [`${a}n + ${c}`, 2],
              [`${a}n^2 + ${b}n + ${c}`, 4],
              [`${a}n^3 + ${b}n^2`, 5],
              [`${c}`, 0],
            ]
          : lv === 2
            ? [
                [`${a}n \\log_2 n + ${b}n`, 3],
                [`n^2 + ${b * 100}n`, 4],
                [`${b}\\log_2 n + ${c}`, 1],
                [`\\frac{n^3}{${a}} + ${b}n^2 \\log_2 n`, 5],
              ]
            : [
                [`n^{${r.int(5, 12)}} + 2^n`, 6],
                [`${b * 1000}n + \\frac{n^2}{${a}}`, 4],
                [`${b * 100}n \\log_2 n + ${a}n`, 3],
                [`(n + ${a})(n + ${b})`, 4],
                [`n^3 + ${b * 100}n^2 \\log_2 n`, 5],
              ];
      const [f, k] = r.pick(forms);
      const others = O_CLASSES.filter((_, i) => i !== k);
      const near = others.filter((_, i) => Math.abs((i >= k ? i + 1 : i) - k) <= 2);
      const wrong = [...r.shuffle(near), ...r.shuffle(others.filter((o) => !near.includes(o)))].slice(0, 4).map((o) => `$${o}$`);
      return mcq({
        text: `Bir algoritmanın adım sayısı $f(n) = ${f}$. Büyük O gösterimi nedir?`,
        right: `$${O_CLASSES[k]}$`,
        wrong,
        sol: ['$n$ büyüyünce en hızlı büyüyen terim baskın olur.', 'Sabit çarpanlar ve daha yavaş büyüyen terimler atılır.', `Sonuç: $f(n) = ${O_CLASSES[k]}$`],
      });
    },
    // how many times slower
    (r, lv) => {
      if (lv === 3 && r.bool(0.5)) {
        const d = r.int(3, 12);
        const ans = 2 ** d;
        return numQ({
          text: `Bir algoritma yaklaşık $2^n$ adım atıyor. Girdi büyüklüğü $n$\'den $n + ${d}$\'ye çıkarsa süre kaç katına çıkar?`,
          ans,
          wrong: [2 * d, d, d * d, 2 ** (d - 1), 2 ** (d + 1)],
          sol: [`$\\frac{2^{n + ${d}}}{2^n} = 2^{${d}}$`, `Süre $${tex(ans)}$ katına çıkar.`],
        });
      }
      const k = lv === 1 ? r.int(1, 2) : lv === 2 ? r.int(2, 3) : 3;
      const m = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(2, 6) : r.int(4, 10);
      const ans = m ** k;
      const name = k === 1 ? 'n' : `n^${k}`;
      return numQ({
        text: `Bir algoritma $O(${name})$: adım sayısı yaklaşık $c \\cdot ${name}$. Girdi $${m}$ katına çıkarsa süre yaklaşık kaç katına çıkar?`,
        ans,
        wrong: [m * k, m, m ** (k + 1), k ** m, m + k],
        sol: [`$n$ yerine $${m}n$ yaz: $c \\cdot (${m}n)${k === 1 ? '' : `^${k}`}$`, `$= ${m}${k === 1 ? '' : `^${k}`} \\cdot c \\cdot ${name}$`, `Süre $${ans}$ katına çıkar.`],
      });
    },
    // running time on a machine
    (r, lv) => {
      if (lv === 1 || (lv === 3 && r.bool(0.4))) {
        const c = r.pick([1, 2, 3, 5]);
        const a = lv === 1 ? 5 : 6;
        const s = c * c * 10 ** (2 * a - 9);
        return numQ({
          text: `Bir makine saniyede $10^9$ adım atıyor. $n^2$ adımlı bir algoritma $n = ${c === 1 ? '' : `${c} \\cdot `}10^{${a}}$ için kaç saniye sürer?`,
          ans: s,
          wrong: [s * 10, s / 10, (2 * c * 10 ** (2 * a - 9)) / c === s ? s * 4 : (2 * c * 10 ** (2 * a)) / 1e9, s * 100],
          unit: 'saniye',
          sol: [`Adım: $n^2 = ${c * c === 1 ? '' : `${c * c} \\cdot `}10^{${2 * a}}$`, `Süre: $\\frac{${c * c === 1 ? '' : `${c * c} \\cdot `}10^{${2 * a}}}{10^9} = ${tex(s)}$ saniye`],
        });
      }
      if (lv === 2) {
        const c = r.int(1, 5);
        const a = r.pick([3, 4]);
        const s = c ** 3 * 10 ** (3 * a - 9);
        return numQ({
          text: `Bir makine saniyede $10^9$ adım atıyor. $n^3$ adımlı bir algoritma $n = ${c === 1 ? '' : `${c} \\cdot `}10^{${a}}$ için kaç saniye sürer?`,
          ans: s,
          wrong: [c * c * 10 ** (2 * a - 9) >= 1 ? c * c * 10 ** (2 * a - 9) : s * 10, s * 10, s / 10, 3 * c * 10 ** (3 * a - 9)],
          unit: 'saniye',
          sol: [`Adım: $n^3 = ${c === 1 ? '' : `${c ** 3} \\cdot `}10^{${3 * a}}$`, `Süre: $${c === 1 ? '' : `${c ** 3} \\cdot `}10^{${3 * a}} / 10^9 = ${tex(s)}$ saniye`],
        });
      }
      const n = r.int(35, 45);
      const s = 2 ** (n - 30);
      return numQ({
        text: `Bir makine saniyede $2^{30}$ (yaklaşık bir milyar) adım atıyor. $2^n$ adımlı bir algoritma $n = ${n}$ için kaç saniye sürer?`,
        ans: s,
        wrong: [n - 30, 2 * (n - 30), 2 ** (n - 31), 2 ** (n - 29), (n - 30) ** 2],
        unit: 'saniye',
        sol: [`Adım: $2^{${n}}$`, `Süre: $\\frac{2^{${n}}}{2^{30}} = 2^{${n - 30}} = ${tex(s)}$ saniye`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Özyineleme
const fibs = (n: number): number[] => {
  const f = [0, 1, 1];
  for (let i = 3; i <= n; i++) f.push(f[i - 1] + f[i - 2]);
  return f;
};

const DISK_TONE = ['warn', 'ok', 'info', 'vio'] as const;

/** Hanoi towers: pegs[i] lists the disks on peg A, B, C from the bottom up (1 = the smallest disk) */
function hanoiGeo(pegs: number[][], n: number): Geo {
  const h = 0.7;
  const top = h * n + 0.7;
  const pts: Record<string, [number, number]> = { K1: [0, 0], K2: [0, top], L1: [4, 0], L2: [4, top], M1: [8, 0], M2: [8, top], Z1: [-1.9, 0], Z2: [9.9, 0] };
  const polys: { p: string; fill: (typeof DISK_TONE)[number]; tone: (typeof DISK_TONE)[number] }[] = [];
  pegs.forEach((peg, i) =>
    peg.forEach((d, j) => {
      const x = 4 * i;
      const w = 0.35 + 0.38 * d;
      const y = j * h;
      pts[`W${d}1`] = [x - w, y];
      pts[`W${d}2`] = [x + w, y];
      pts[`W${d}3`] = [x + w, y + h];
      pts[`W${d}4`] = [x - w, y + h];
      polys.push({ p: `W${d}1W${d}2W${d}3W${d}4`, fill: DISK_TONE[d - 1], tone: DISK_TONE[d - 1] });
    }),
  );
  return {
    t: 'geo',
    pts,
    segs: [{ s: 'K1K2', tone: 'dim' }, { s: 'L1L2', tone: 'dim' }, { s: 'M1M2', tone: 'dim' }, { s: 'Z1Z2', tone: 'dim' }],
    polys,
    texts: [{ at: [0, -0.6], s: 'A' }, { at: [4, -0.6], s: 'B' }, { at: [8, -0.6], s: 'C' }],
    hide: Object.keys(pts),
  };
}

/** the moves of the shortest Hanoi solution: [disk, from, to] */
function hanoiMoves(n: number, from = 0, to = 2, via = 1): [number, number, number][] {
  if (n === 0) return [];
  return [...hanoiMoves(n - 1, from, via, to), [n, from, to], ...hanoiMoves(n - 1, via, to, from)];
}

const H3 = hanoiMoves(3);
/** the pegs after the first v moves of the 3-disk solution */
function hanoiState(v: number): number[][] {
  const pegs = [[3, 2, 1], [], []];
  for (const [, f, t] of H3.slice(0, v)) pegs[t].push(pegs[f].pop()!);
  return pegs;
}
const PEG = ['A', 'B', 'C'];

const HANOI = hanoiGeo([[3, 2, 1], [], []], 3);

const ozyineleme: Lesson = {
  id: 'ileri-ozyineleme',
  goal: 'Özyinelemeli bir tanımı çalıştırabilir, Hanoi kulelerinin $2^n - 1$ hamle gerektirdiğini tümevarımla ispatlayabilir ve özyinelemenin gizli maliyetini görebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$5! = 5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1$. ($n!$: "$n$ faktöriyel", $1$\'den $n$\'ye kadar sayıların çarpımı.)\n\nDikkat et: $5! = 5 \\cdot 4!$. Büyük problemi, aynı türden **daha küçük** bir probleme bağladık. $4!$ de $3!$\'e bağlanır, ve böyle gider.',
      viz: {
        t: 'table',
        head: ['$n$', '$n! = n \\cdot (n-1)!$'],
        rows: [
          ['$1$', '$1$'],
          ['$2$', '$2 \\cdot 1 = 2$'],
          ['$3$', '$3 \\cdot 2 = 6$'],
          ['$4$', '$4 \\cdot 6 = 24$'],
          ['$5$', '$5 \\cdot 24 = 120$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Kendini daha küçük girdiyle kullanan tanıma **özyinelemeli** tanım denir. İki parçası vardır:\n\n- **Taban durumu**: doğrudan bilinen değer, $0! = 1$.\n- **Özyineleme adımı**: $n! = n \\cdot (n - 1)!$',
      viz: {
        t: 'tree',
        root: { label: '4! = 4·3!', kids: [{ label: '3! = 3·2!', kids: [{ label: '2! = 2·1!', kids: [{ label: '1! = 1·0!', kids: [{ label: '0! = 1', tone: 'ok' }] }] }] }] },
      },
      rule: 'Özyinelemeli tanım: bir taban durumu ve büyük girdiyi daha küçük girdiye bağlayan bir adım.',
    },
    {
      k: 'quiz',
      text: '**Fibonacci dizisi**: $F_1 = F_2 = 1$ ve $F_n = F_{n-1} + F_{n-2}$. $F_8$ kaçtır?',
      options: ['$13$', '$21$', '$34$', '$16$', '$8$'],
      answer: 1,
      why: '$1, 1, 2, 3, 5, 8, 13, 21$: sekizinci terim $21$. $13$ yedinci, $34$ dokuzuncu terimdir.',
    },
    {
      k: 'explain',
      text: '**Hanoi kuleleri**: $A$ çubuğunda büyükten küçüğe dizilmiş diskler var. Hepsini $C$ çubuğuna taşı.\n\n- Her hamlede tek disk, en üstteki taşınır.\n- Büyük disk küçük diskin üstüne konmaz.',
      viz: HANOI,
    },
    {
      k: 'explain',
      text: '$n$ diski $A$\'dan $C$\'ye taşımak için:\n\n1. Üstteki $n - 1$ diski $B$\'ye taşı (aynı yolla).\n2. En büyük diski $C$\'ye taşı.\n3. $n - 1$ diski $B$\'den $C$\'ye taşı.\n\n$h(n)$ hamle sayısı olsun: $h(n) = 2h(n - 1) + 1$ ve $h(1) = 1$.',
      viz: {
        t: 'dyn',
        param: { label: 'Hamle', min: 0, max: H3.length, value: 0 },
        view: (v) => hanoiGeo(hanoiState(v), 3),
        caption: (v) => {
          if (v === 0) return 'Başlangıç: $3$ disk $A$\'da.';
          const [d, f, t] = H3[v - 1];
          const part = v <= 3 ? '1. aşama: üstteki $2$ disk $B$\'ye' : v === 4 ? '2. aşama: en büyük disk $C$\'ye' : '3. aşama: $2$ disk $B$\'den $C$\'ye';
          return `${v}. hamle: $${d}$ numaralı disk $${PEG[f]} \\to ${PEG[t]}$. ${part}.`;
        },
        play: true,
      },
      rule: 'Hanoi: $h(1) = 1$ ve $h(n) = 2h(n-1) + 1$.',
    },
    {
      k: 'example',
      text: 'İspat: $n$ diskli Hanoi $h(n) = 2^n - 1$ hamlede çözülür.',
      lines: [
        'Hesapla: $h(1) = 1$, $h(2) = 3$, $h(3) = 7$, $h(4) = 15$. Tahmin: $2^n - 1$.',
        'Taban: $h(1) = 1 = 2^1 - 1$. Doğru.',
        'Varsay: $h(n - 1) = 2^{n-1} - 1$.',
        'Adım: $h(n) = 2h(n - 1) + 1 = 2(2^{n-1} - 1) + 1$',
        'Sadeleştir: $2^n - 2 + 1 = 2^n - 1$. Tümevarım tamam.',
      ],
      viz: { t: 'chart', kind: 'bar', title: 'h(n) = 2ⁿ − 1', data: [1, 2, 3, 4, 5].map((n) => ({ label: `n = ${n}`, value: 2 ** n - 1 })) },
    },
    {
      k: 'input',
      text: '$10$ diskli Hanoi kulesi en az kaç hamlede çözülür?',
      answer: 1023,
      viz: {
        t: 'table',
        head: ['Disk $n$', '$1$', '$2$', '$3$', '$4$', '$10$'],
        rows: [['Hamle $h(n)$', '$1$', '$3$', '$7$', '$15$', '?']],
      },
      hints: ['$h(n) = 2^n - 1$', '$2^{10} = 1024$'],
      solution: '$h(10) = 2^{10} - 1 = 1024 - 1 = 1023$ hamle.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Daha azı neden olmaz? En büyük disk en az bir kez oynar. Oynamadan önce öteki $n - 1$ disk üçüncü çubukta toplanmış olmalı: en az $h(n-1)$ hamle.\n\nSon oynadıktan sonra onlar yine üstüne taşınmalı: en az $h(n-1)$ hamle daha. Toplam en az $2h(n-1) + 1$.\n\nTahtada en büyük disk oynamadan hemen önceki an.',
      viz: hanoiGeo([[3], [2, 1], []], 3),
      rule: 'Hanoi\'de $2^n - 1$ hamle hem yeter hem gereklidir: daha az hamleyle çözülemez.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Özyineleme aynı işi tekrar tekrar yapabilir. $F_n$\'yi tanımı doğrudan çalıştırarak hesaplarsan $F_{n-2}$ iki kez, $F_{n-3}$ üç kez hesaplanır. Çağrı sayısı $2F_n - 1$ olur. Sürgüyle $n$\'yi büyüt.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 5, max: 40, step: 5, value: 10 },
        view: (n) => ({
          t: 'chart',
          kind: 'bar',
          unit: 'çağrı',
          title: `F(${n}) için`,
          data: [
            { label: 'Doğrudan', value: 2 * fibs(n)[n] - 1 },
            { label: 'Tablolu', value: n },
          ],
        }),
        caption: (n) => `Doğrudan: $2F_{${n}} - 1 = ${tex(2 * fibs(n)[n] - 1)}$ çağrı. Sonuçları tabloda saklarsan: $${n}$ hesap.`,
      },
    },
    {
      k: 'quiz',
      text: '$4$ diskli Hanoi en az hamleyle çözülüyor. **En küçük** disk kaç kez hareket eder?',
      viz: hanoiGeo([[4, 3, 2, 1], [], []], 4),
      options: ['$4$', '$1$', '$15$', '$8$', '$7$'],
      answer: 3,
      why: '$n$ diskte en küçük disk iki alt problemin her birinde oynar: $s(n) = 2s(n-1)$, $s(1) = 1$. Yani $s(4) = 2^3 = 8$. Toplam $15$ hamlenin yarısından fazlası onundur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1883',
      who: 'Édouard Lucas',
      text: 'Fransız matematikçi Édouard Lucas, Hanoi kulesi oyununu 1883\'te bir oyuncak olarak tanıttı. Fibonacci dizisi üzerine de çalıştı.\n\nFibonacci dizisi ise 1202\'de Fibonacci\'nin *Liber Abaci* kitabındaki tavşan probleminden gelir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgisayar, bir klasörün boyutunu bulmak için içindeki her klasörün boyutunu aynı yolla bulur.\n- Birleştirerek sıralama özyinelemelidir: yarıları kendini çağırarak sıralar.\n- Programlar sık kullanılan sonuçları saklayarak (önbellek) tekrar hesaptan kurtulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Özyineleme: taban durumu + daha küçük girdiye bağlayan adım.\n- Hanoi: $h(n) = 2h(n-1) + 1$, yani $h(n) = 2^n - 1$.\n- Doğrudan özyineleme aynı işi tekrarlayabilir; sonuçları sakla.\n\nKarıştırma: taban durumu olmayan tanım **hiç durmaz**.',
    },
  ],
  gens: [
    // Hanoi moves
    (r, lv) => {
      if (lv === 3) {
        const n = r.int(5, 12);
        const k = r.int(1, n - 1);
        const ans = 2 ** (n - k);
        return numQ({
          text: `$${n}$ diskli Hanoi kulesi en az hamleyle çözülüyor. Disklere küçükten büyüğe $1, 2, \\dots, ${n}$ numara verildi. $${k}$ numaralı disk kaç kez hareket eder?`,
          ans,
          wrong: [2 ** (n - k + 1), 2 ** (k - 1) === ans ? 2 ** n - 1 : 2 ** (k - 1), ans - 1, n - k + 1, 2 ** n - 1],
          sol: [`En büyük disk ($${n}$ numara) $1$ kez oynar.`, 'Her küçük disk, bir büyüğünün iki alt probleminin ikisinde de oynar: hareket sayısı her adımda ikiye katlanır.', `$${k}$ numaralı disk: $2^{${n} - ${k}} = ${tex(ans)}$ kez.`],
        });
      }
      const n = lv === 1 ? r.int(3, 8) : r.int(9, 20);
      const ans = 2 ** n - 1;
      return numQ({
        text: `$${n}$ diskli Hanoi kulesi en az kaç hamlede çözülür?`,
        ans,
        wrong: [2 ** n, 2 ** (n - 1), 2 * n - 1, n * n, 2 ** (n - 1) - 1],
        sol: [`$h(n) = 2h(n-1) + 1$ bağıntısından $h(n) = 2^n - 1$.`, `$h(${n}) = 2^{${n}} - 1 = ${tex(ans)}$`],
      });
    },
    // run a recursive definition
    (r, lv) => {
      if (lv === 3) {
        const x = r.int(1, 5);
        const y = r.int(1, 6);
        const m = r.int(6, 9);
        const b = [0, x, y];
        for (let i = 3; i <= m; i++) b.push(b[i - 1] + b[i - 2]);
        return numQ({
          text: `$b_1 = ${x}$, $b_2 = ${y}$ ve $n \\ge 3$ için $b_n = b_{n-1} + b_{n-2}$. $b_{${m}}$ kaçtır?`,
          ans: b[m],
          wrong: [b[m - 1], b[m + 0] + b[m - 1], b[m - 2] + b[m - 3] + b[m - 1] === b[m] ? b[m] + 1 : b[m - 2] + b[m - 3] + b[m - 1], b[m] - b[m - 2]],
          sol: [`Terimleri sırayla hesapla: $${b.slice(1).join(', \\; ')}$`, `$b_{${m}} = ${b[m]}$`],
        });
      }
      const p = lv === 1 ? 1 : 2;
      const q = lv === 1 ? r.int(2, 9) : r.nz(-3, 5);
      const s = r.int(1, 6);
      const m = lv === 1 ? r.int(4, 9) : r.int(4, 6);
      const a = [0, s];
      for (let i = 2; i <= m + 1; i++) a.push(p * a[i - 1] + q);
      const rec = p === 1 ? `a_{n-1} ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : `2a_{n-1} ${q < 0 ? '-' : '+'} ${Math.abs(q)}`;
      return numQ({
        text: `$a_1 = ${s}$ ve $n \\ge 2$ için $a_n = ${rec}$. $a_{${m}}$ kaçtır?`,
        ans: a[m],
        wrong: [a[m - 1], a[m + 1], p * a[m - 1], a[m] - q],
        positive: false,
        sol: [`Taban: $a_1 = ${s}$`, `Kuralı tekrar uygula: $${a.slice(1, m + 1).join(', \\; ')}$`, `$a_{${m}} = ${a[m]}$`],
      });
    },
    // calls of the naive Fibonacci
    (r, lv) => {
      const n = lv === 1 ? r.int(4, 7) : lv === 2 ? r.int(8, 12) : r.int(13, 20);
      const F = fibs(n + 1);
      const calls = (k: number): number => (k <= 2 ? 1 : 1 + calls(k - 1) + calls(k - 2));
      const ans = calls(n);
      return numQ({
        text: `Bir program $F_n$\'yi doğrudan tanımla hesaplıyor: $n \\le 2$ ise $1$ döndürüyor, yoksa kendini $n-1$ ve $n-2$ için çağırıp topluyor. $F_{${n}}$ hesaplanırken (ilk çağrı dahil) toplam kaç çağrı yapılır?`,
        ans,
        wrong: [F[n], 2 * F[n], n, calls(n - 1), 2 ** (n - 1)],
        sol: [`Çağrı sayısı $C_n$: $C_1 = C_2 = 1$ ve $C_n = 1 + C_{n-1} + C_{n-2}$.`, `Bu, $C_n = 2F_n - 1$ verir.`, `$F_{${n}} = ${tex(F[n])}$, yani $C_{${n}} = 2 \\cdot ${tex(F[n])} - 1 = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- En kısa yol
type Graph = { pts: Record<string, [number, number]>; edges: [string, string][]; target: string };

const G4: Graph = { pts: { A: [0, 1], B: [2, 2.2], C: [2, -0.2], D: [4, 1] }, edges: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D']], target: 'D' };
const G5: Graph = { pts: { A: [0, 1], B: [2, 2.2], C: [2, -0.2], D: [4, 2.2], E: [4, -0.2] }, edges: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['D', 'E']], target: 'E' };
const G6: Graph = { pts: { A: [0, 2], B: [2, 4], C: [2, 0], D: [4, 4], E: [4, 0], F: [6, 2] }, edges: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['D', 'E'], ['D', 'F'], ['E', 'F']], target: 'F' };
const MAP_W = [4, 2, 1, 5, 8, 10, 2, 6, 3];

function graphViz(g: Graph, w: number[], hl = -1): Visual {
  return { t: 'geo', pts: g.pts, segs: g.edges.map(([a, b], i) => ({ s: a + b, label: String(w[i]), tone: i === hl ? ('warn' as const) : ('dim' as const) })) };
}

type DFrame = { dist: Record<string, number>; fin: string[]; cur: string; parent: Record<string, string>; phase: 'start' | 'pick' | 'update'; changed: string[] };

/** Dijkstra from A on the map, frame by frame: start, then for each round "pick the vertex" and "update its neighbours" */
function dijkstraFrames(g: Graph, w: number[]): DFrame[] {
  const names = Object.keys(g.pts);
  const dist: Record<string, number> = {};
  names.forEach((n) => (dist[n] = Infinity));
  dist.A = 0;
  const parent: Record<string, string> = {};
  const fin: string[] = [];
  const frames: DFrame[] = [{ dist: { ...dist }, fin: [], cur: '', parent: {}, phase: 'start', changed: [] }];
  while (fin.length < names.length) {
    let u = '';
    for (const n of names) if (!fin.includes(n) && (u === '' || dist[n] < dist[u])) u = n;
    fin.push(u);
    frames.push({ dist: { ...dist }, fin: [...fin], cur: u, parent: { ...parent }, phase: 'pick', changed: [] });
    const changed: string[] = [];
    g.edges.forEach(([a, b], i) => {
      const o = a === u ? b : b === u ? a : '';
      if (o && !fin.includes(o) && dist[u] + w[i] < dist[o]) {
        dist[o] = dist[u] + w[i];
        parent[o] = u;
        changed.push(o);
      }
    });
    if (fin.length < names.length) frames.push({ dist: { ...dist }, fin: [...fin], cur: u, parent: { ...parent }, phase: 'update', changed });
  }
  return frames;
}

/** where the distance label of each map vertex is written (away from the edges) */
const LBL: Record<string, [number, number]> = { A: [-0.75, 2], B: [2, 4.45], C: [2, -0.45], D: [4, 4.45], E: [4, -0.45], F: [6.75, 2] };

/** the map with the labels of one Dijkstra frame: finalized vertices and their tree edges in acc */
function dijkstraViz(f: DFrame): Geo {
  const names = Object.keys(G6.pts);
  const tree = (a: string, b: string) => (f.fin.includes(b) && f.parent[b] === a) || (f.fin.includes(a) && f.parent[a] === b);
  return {
    t: 'geo',
    pts: G6.pts,
    segs: G6.edges.map(([a, b], i) => ({ s: a + b, label: String(MAP_W[i]), tone: tree(a, b) ? ('acc' as const) : ('dim' as const) })),
    circles: names.map((n) => ({ c: n, r: 0.13, fill: n === f.cur ? ('warn' as const) : f.fin.includes(n) ? ('acc' as const) : ('dim' as const), tone: n === f.cur ? ('warn' as const) : f.fin.includes(n) ? ('acc' as const) : ('dim' as const) })),
    texts: names.map((n) => ({
      at: LBL[n],
      s: `${n}: ${f.dist[n] === Infinity ? '∞' : f.dist[n]}`,
      tone: n === f.cur ? ('warn' as const) : f.fin.includes(n) ? ('acc' as const) : f.changed.includes(n) ? ('info' as const) : ('fg' as const),
    })),
    hide: names,
  };
}

/** Dijkstra from A: the order in which the vertices become final, with their distances */
function dijkstra(g: Graph, w: number[]): { v: string; d: number }[] {
  const names = Object.keys(g.pts);
  const dist: Record<string, number> = {};
  names.forEach((n) => (dist[n] = Infinity));
  dist.A = 0;
  const done: { v: string; d: number }[] = [];
  const fin = new Set<string>();
  while (fin.size < names.length) {
    let u = '';
    for (const n of names) if (!fin.has(n) && (u === '' || dist[n] < dist[u])) u = n;
    fin.add(u);
    done.push({ v: u, d: dist[u] });
    g.edges.forEach(([a, b], i) => {
      const o = a === u ? b : b === u ? a : '';
      if (o && !fin.has(o) && dist[u] + w[i] < dist[o]) dist[o] = dist[u] + w[i];
    });
  }
  return done;
}

/** lengths of all simple paths from A to the target */
function pathLengths(g: Graph, w: number[]): number[] {
  const out: number[] = [];
  const walk = (u: string, seen: Set<string>, len: number) => {
    if (u === g.target) {
      out.push(len);
      return;
    }
    g.edges.forEach(([a, b], i) => {
      const o = a === u ? b : b === u ? a : '';
      if (o && !seen.has(o)) walk(o, new Set([...seen, o]), len + w[i]);
    });
  };
  walk('A', new Set(['A']), 0);
  return out;
}

const DF = dijkstraFrames(G6, MAP_W);

const enKisa: Lesson = {
  id: 'ileri-en-kisa-yol',
  goal: 'Ağırlıklı bir çizgede Dijkstra algoritmasını tablo ile adım adım yürütebilir, neden doğru çalıştığını ve ne zaman bozulduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Harita uygulamasına "eve git" diyorsun. Bir saniyede rota geliyor. Bütün yolları tek tek mi denedi?\n\nKüçük bir $10 \\times 10$ ızgarada bile yalnız sağa ve yukarı giden $\\binom{20}{10} = 184\\,756$ farklı yol var. Hepsini denemek çözüm değil.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [10, 10], P1: [6, 0], P2: [6, 4], P3: [10, 4], Q1: [0, 7], Q2: [5, 7], Q3: [5, 10] },
        segs: [
          { s: 'AP1', tone: 'acc' }, { s: 'P1P2', tone: 'acc' }, { s: 'P2P3', tone: 'acc' }, { s: 'P3B', tone: 'acc' },
          { s: 'AQ1', tone: 'info' }, { s: 'Q1Q2', tone: 'info' }, { s: 'Q2Q3', tone: 'info' }, { s: 'Q3B', tone: 'info' },
        ],
        hide: ['P1', 'P2', 'P3', 'Q1', 'Q2', 'Q3'],
        axes: true,
        note: 'İki yol; ikisi de 10 sağ, 10 yukarı.',
      },
    },
    {
      k: 'explain',
      text: 'Haritayı sadeleştir: kavşaklar **köşe**, yollar **kenar** olsun. Her kenarın üstüne uzunluğunu yaz: bu sayıya **ağırlık** denir. Böyle bir yapıya **ağırlıklı çizge** denir.\n\nSoru: $A$\'dan $F$\'ye ağırlıkları toplamı en küçük yol hangisi?',
      viz: graphViz(G6, MAP_W),
    },
    {
      k: 'explain',
      text: '**Dijkstra algoritması**: her köşeye bir geçici uzaklık yaz. Başta $A$ için $0$, ötekiler için $\\infty$ (sonsuz).\n\nHer turda kesinleşmemiş köşelerden uzaklığı **en küçük** olanı kesinleştir. Sonra onun komşularını güncelle: daha kısa bir yol bulunduysa yeni değeri yaz.',
      viz: dijkstraViz(DF[0]),
      rule: 'Dijkstra: her turda geçici uzaklığı en küçük köşeyi kesinleştir, komşularının uzaklığını $d(u) + w$ ile güncelle.',
    },
    {
      k: 'quiz',
      text: 'Haritada $A$ kesinleşti; $B$\'ye $4$, $C$\'ye $2$ yazıldı. Sonraki turda hangi köşe kesinleşir?',
      viz: dijkstraViz({ ...DF[2], cur: '', changed: [] }),
      options: ['$B$', '$D$', '$F$', '$C$', '$E$'],
      answer: 3,
      why: 'Geçici uzaklıklar: $B = 4$, $C = 2$, ötekiler $\\infty$. En küçüğü $C$. $C$\'ye $2$\'den kısa bir yol olamaz: başka her yol en az $4$ ile başlar.',
    },
    {
      k: 'example',
      text: '$A$\'dan başlayarak haritada Dijkstra\'yı tamamla.',
      viz: {
        t: 'table',
        head: ['Kesinleşen', '$B$', '$C$', '$D$', '$E$', '$F$'],
        rows: [
          ['$A$ ($0$)', '$4$', '$2$', '$\\infty$', '$\\infty$', '$\\infty$'],
          ['$C$ ($2$)', '$3$', '', '$10$', '$12$', '$\\infty$'],
          ['$B$ ($3$)', '', '', '$8$', '$12$', '$\\infty$'],
          ['$D$ ($8$)', '', '', '', '$10$', '$14$'],
          ['$E$ ($10$)', '', '', '', '', '$13$'],
        ],
      },
      lines: [
        '$C$ kesinleşti ($2$): $B = 2 + 1 = 3 < 4$; $D = 10$, $E = 12$.',
        '$B$ kesinleşti ($3$): $D = 3 + 5 = 8 < 10$.',
        '$D$ kesinleşti ($8$): $E = 8 + 2 = 10 < 12$; $F = 14$.',
        '$E$ kesinleşti ($10$): $F = 10 + 3 = 13 < 14$.',
        'Son tur: $F$ kesinleşir. En kısa uzaklık $13$.',
        'Yol: $A \\to C \\to B \\to D \\to E \\to F$, yani $2 + 1 + 5 + 2 + 3 = 13$.',
      ],
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kesinleşen değer neden doğru? $u$ en küçük geçici uzaklıklı köşe olsun. $u$\'ya giden her yol, kesinleşmiş bölgeden ilk çıkışında bir $v$ köşesine girer. O ana kadar uzunluk en az $d(v) \\ge d(u)$ olur.\n\nKalan kenarlar negatif değil. Yol $d(u)$\'dan kısa olamaz.',
      viz: {
        t: 'geo',
        pts: { O: [1, 0], A: [0, 0], X: [2.6, 0.7], v: [4.6, 1.3], u: [5.2, -1.2] },
        ellipses: [{ c: 'O', rx: 2.2, ry: 1.5, fill: 'acc', tone: 'acc', dash: true }],
        segs: [{ s: 'AX', tone: 'dim', dash: true }, { s: 'Xv', tone: 'info', arrow: true }, { s: 'vu', label: '≥ 0', tone: 'warn', dash: true, arrow: true }],
        texts: [{ at: [1, -1.95], s: 'kesinleşmiş bölge', tone: 'acc' }, { at: [4.6, 2], s: 'd(v) ≥ d(u)', tone: 'info' }],
        hide: ['O', 'X'],
        note: 'Şekil ölçekli değildir.',
      },
      rule: 'Kenar ağırlıkları negatif değilse Dijkstra\'nın kesinleştirdiği her uzaklık gerçek en kısa uzaklıktır.',
    },
    {
      k: 'input',
      text: 'Aynı haritada $C$–$E$ yolu kısaltıldı: ağırlığı $10$ yerine $4$ oldu. $A$\'dan $F$\'ye en kısa uzaklık şimdi kaçtır?',
      answer: 9,
      viz: graphViz(G6, [4, 2, 1, 5, 8, 4, 2, 6, 3], 5),
      hints: ['$E$\'ye şimdi $C$ üzerinden $2 + 4$ ile ulaşılıyor.', '$E$\'den $F$\'ye $3$. Eski yolu da karşılaştır.'],
      solution: '$E$: $2 + 4 = 6$ (eski $10$\'dan kısa). $F$: $6 + 3 = 9$. $D$ üzerinden $8 + 6 = 14$. En kısa uzaklık $9$: $A \\to C \\to E \\to F$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Negatif ağırlık Dijkstra\'yı bozar. Tek yönlü yollar: $A \\to B$ için $2$, $A \\to C$ için $3$, $C \\to B$ için $-2$.\n\nDijkstra önce $B$\'yi $2$ ile kesinleştirir. Ama $A \\to C \\to B$ yolu $3 - 2 = 1$ eder. Kesinleşmiş değer yanlış kaldı.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 1.5], C: [3, -1.5] },
        segs: [{ s: 'AB', label: '2', arrow: true }, { s: 'AC', label: '3', arrow: true }, { s: 'CB', label: '−2', arrow: true, tone: 'err' }],
      },
    },
    {
      k: 'quiz',
      text: 'Dijkstra\'nın her zaman doğru sonuç vermesi için hangi şart gerekir?',
      options: ['Çizgede döngü olmaması', 'Kenar ağırlıklarının negatif olmaması', 'Her köşenin derecesinin çift olması', 'Ağırlıkların hepsinin farklı olması', 'Köşe sayısının $100$\'den az olması'],
      answer: 1,
      why: 'İspatın son adımında "kalan kenarlar yolu kısaltamaz" dedik; bu, ağırlıklar negatif olmayınca doğrudur. Döngü, eşit ağırlık veya çizgenin büyüklüğü sorun değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1959',
      who: 'Edsger Dijkstra',
      text: 'Hollandalı bilgisayar bilimci Edsger Dijkstra, en kısa yol yöntemini 1959\'da yayımladı. Yöntem kâğıt kalemle yürütülecek kadar sadedir; bugün milyonlarca köşeli haritada çalışır. Tahtada oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: DF.length - 1, value: 0 },
        view: (v) => dijkstraViz(DF[v]),
        caption: (v) => {
          const f = DF[v];
          if (f.phase === 'start') return 'Başlangıç: $A = 0$, ötekiler $\\infty$.';
          if (f.phase === 'pick') return `$${f.cur}$ kesinleşti: $${f.dist[f.cur]}$.`;
          return f.changed.length ? `Güncellenen: ${f.changed.map((n) => `$${n} = ${f.dist[n]}$`).join(', ')}.` : 'Kısalan yol yok.';
        },
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Harita uygulaması kavşakları köşe, yolları kenar yapar; ağırlık olarak süreyi kullanır.\n- İnternet yönlendiricileri veri paketine en kısa yolu bu tür algoritmalarla seçer.\n- Oyunlardaki karakterler, engellerin arasından Dijkstra\'nın bir türeviyle (A*) yol bulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Ağırlıklı çizge: köşeler, kenarlar, kenar uzunlukları.\n- Dijkstra: en küçük geçici uzaklığı kesinleştir, komşuları güncelle.\n- Ağırlıklar negatif değilse sonuç doğrudur.\n\nKarıştırma: **en az kenarlı** yol ile **en kısa** yol farklıdır.',
    },
  ],
  gens: [
    // shortest distance in a small map
    (r, lv) => {
      const g = lv === 1 ? G4 : lv === 2 ? G5 : G6;
      let w: number[];
      let lens: number[];
      let best: number;
      do {
        w = g.edges.map(() => r.int(1, lv === 3 ? 12 : 9));
        lens = pathLengths(g, w);
        best = Math.min(...lens);
      } while (lens.filter((x) => x === best).length > 1);
      const order = dijkstra(g, w);
      const d = order.find((o) => o.v === g.target)!.d;
      const others = [...new Set(lens.filter((x) => x !== d))].sort((x, y) => x - y);
      return numQ({
        text: `Kenarların üstünde uzunlukları yazıyor. $A$\'dan $${g.target}$\'ye en kısa yolun uzunluğu kaçtır?`,
        viz: graphViz(g, w),
        ans: d,
        wrong: others.slice(0, 4),
        sol: ['Dijkstra: her turda geçici uzaklığı en küçük köşeyi kesinleştir.', `Kesinleşme sırası: ${order.map((o) => `$${o.v}$ ($${o.d}$)`).join(', ')}`, `En kısa uzaklık: $${d}$`],
      });
    },
    // the order of Dijkstra
    (r, lv) => {
      let w: number[];
      let order: { v: string; d: number }[];
      do {
        w = G6.edges.map(() => r.int(1, 9));
        order = dijkstra(G6, w);
      } while (new Set(order.map((o) => o.d)).size < order.length);
      const k = lv === 1 ? 2 : lv === 2 ? r.int(3, 4) : r.int(5, 6);
      const right = order[k - 1].v;
      const wrong = ['B', 'C', 'D', 'E', 'F'].filter((x) => x !== right).map((x) => `$${x}$`);
      return mcq({
        text: `Haritada $A$\'dan başlayarak Dijkstra algoritması yürütülüyor. $A$ birinci sırada kesinleşiyor. **${k}.** sırada hangi köşe kesinleşir?`,
        viz: graphViz(G6, w),
        right: `$${right}$`,
        wrong,
        sol: ['Her turda geçici uzaklığı en küçük köşe kesinleşir; sonra komşuları güncellenir.', `Sıra: ${order.map((o) => `$${o.v}$ ($${o.d}$)`).join(', ')}`, `${k}. sırada: $${right}$`],
      });
    },
    // why not try every path: paths in a grid
    (r, lv) => {
      const m = lv === 1 ? r.int(2, 3) : lv === 2 ? r.int(3, 5) : r.int(5, 8);
      const n = lv === 1 ? r.int(2, 3) : lv === 2 ? r.int(3, 5) : r.int(5, 8);
      const ans = comb(m + n, n);
      return numQ({
        text: `$${m} \\times ${n}$ boyutunda bir sokak ızgarası var: sağa $${m}$, yukarı $${n}$ blok. Sol alt köşeden sağ üst köşeye yalnız sağa ve yukarı giderek kaç farklı yol vardır?`,
        ans,
        wrong: [m * n, m + n, 2 ** (m + n), comb(m + n - 1, n), ans * 2],
        sol: [`Her yol $${m + n}$ hamledir: $${m}$ sağ ve $${n}$ yukarı.`, `Yolu belirlemek için $${m + n}$ hamleden hangi $${n}$ tanesinin yukarı olduğunu seç.`, `$\\binom{${m + n}}{${n}} = ${tex(ans)}$`],
      });
    },
  ],
};

export default [algoritma, ikiliArama, sirala, karmasiklik, ozyineleme, enKisa] satisfies Lesson[];

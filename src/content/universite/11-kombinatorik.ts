// Üniversite · Kombinatorik
import type { Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { comb, fact, sgn, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** wrong options that differ from the right one and from each other, filled from `pad` up to 4 */
function four(right: string, cands: string[], pad: string[] = []): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of [...cands, ...pad]) {
    if (out.length >= 4) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}

/** a number in parentheses when it is negative */
const p = (x: number) => (x < 0 ? `(${tex(x)})` : tex(x));

/** a sum of terms [coefficient, body] in LaTeX */
function sum(terms: [number, string][]): string {
  let out = '';
  for (const [c, b] of terms) {
    if (c === 0) continue;
    const a = Math.abs(c);
    const coef = b && a === 1 ? '' : tex(a);
    if (!out) out = `${c < 0 ? '-' : ''}${coef}${b}`;
    else out += ` ${c < 0 ? '-' : '+'} ${coef}${b}`;
  }
  return out || '0';
}

/** derangement numbers D_0 … D_12 */
const DER: number[] = [1, 0];
for (let n = 2; n <= 12; n++) DER.push((n - 1) * (DER[n - 1] + DER[n - 2]));

/** Catalan numbers C_0 … C_12 */
const cat = (n: number) => comb(2 * n, n) / (n + 1);

const lcm2 = (a: number, b: number) => {
  let x = a;
  let y = b;
  while (y) [x, y] = [y, x % y];
  return (a * b) / x;
};

// ---------------------------------------------------------------- İçerme–dışlama
/** 1 … 30 in rows of six: multiples of 2 acc, of 3 info, of 6 (both) warn */
const by23 = Array.from({ length: 5 }, (_, i) =>
  Array.from({ length: 6 }, (_, j) => {
    const k = 6 * i + j + 1;
    const tone = k % 6 === 0 ? ('warn' as const) : k % 2 === 0 ? ('acc' as const) : k % 3 === 0 ? ('info' as const) : null;
    return tone ? { s: String(k), tone } : String(k);
  }),
);

const icermeDislama: Lesson = {
  id: 'uni-icerme-dislama',
  goal: 'İçerme–dışlama ilkesini ispatlayabilir, bölünebilme ve düzensizlik (derangement) sayılarını onunla hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$1$ ile $100$ arasında kaç sayı $2$ veya $3$ ile bölünür? $2$ ile bölünen $50$, $3$ ile bölünen $33$ sayı var. Ama yanıt $83$ değil.\n\n$6, 12, 18, \\dots$ iki listede de var: iki kez saydın. Fazla sayılanları düzenli biçimde düzeltmenin yolu nedir?',
      viz: { t: 'table', rows: by23 },
    },
    {
      k: 'explain',
      text: '$A$: $2$ ile bölünenler, $B$: $3$ ile bölünenler. Ortak bölge $A \\cap B$ ($6$ ile bölünenler, $16$ tane) iki kez sayıldı. Bir kez çıkar:\n\n$$|A \\cup B| = 50 + 33 - 16 = 67$$\n\n$|A|$, $A$ kümesinin eleman sayısıdır.',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '34', ab: '16', b: '17', out: '33' }, shade: ['ab'] },
      rule: 'İki küme: $|A \\cup B| = |A| + |B| - |A \\cap B|$.',
    },
    {
      k: 'explain',
      text: 'Üç kümede ikili kesişimleri çıkarınca orta bölge $A \\cap B \\cap C$ üç kez eklenip üç kez çıkarılmış olur: hiç sayılmaz. Onu geri eklersin.\n\nGenel kural: tekleri ekle, ikilileri çıkar, üçlüleri ekle, dörtlüleri çıkar... İşaret her adımda değişir.',
      viz: { t: 'venn', sets: ['A', 'B', 'C'], shade: ['abc'] },
      rule: '$|A \\cup B \\cup C| = |A| + |B| + |C| - |A \\cap B| - |A \\cap C| - |B \\cap C| + |A \\cap B \\cap C|$',
    },
    {
      k: 'quiz',
      text: '$1$ ile $100$ arasında (ikisi dahil) kaç sayı $2$ veya $5$ ile bölünür?',
      options: ['$70$', '$40$', '$60$', '$50$', '$10$'],
      answer: 2,
      viz: { t: 'venn', sets: ['2 ile', '5 ile'], shade: ['a', 'ab', 'b'] },
      why: '$50 + 20 - 10 = 60$. $10$ ile bölünen $10$ sayı iki kez sayıldı. $70$ kesişimi çıkarmayı unutmaktır; $40$ ise hiçbiriyle bölünmeyenlerin sayısıdır.',
    },
    {
      k: 'example',
      text: 'Formül neden doğru? Bir elemanın formülde kaç kez sayıldığına bak. ($\\binom{k}{j}$: $k$ nesneden $j$ tanesini seçme sayısı.)',
      lines: [
        'Bir $x$ elemanı kümelerin tam $k \\ge 1$ tanesinde olsun.',
        'Tekler toplamında $x$ tam $\\binom{k}{1}$ kez sayılır.',
        'İkili kesişimlerde $\\binom{k}{2}$ kez çıkarılır, üçlülerde $\\binom{k}{3}$ kez eklenir, ve böyle sürer.',
        'Toplam: $\\binom{k}{1} - \\binom{k}{2} + \\binom{k}{3} - \\dots$',
        'Binom açılımı: $0 = (1 - 1)^k = 1 - \\binom{k}{1} + \\binom{k}{2} - \\dots$',
        'Öyleyse toplam tam $1$: her eleman bir kez sayılır. Hiçbir kümede olmayan eleman hiç sayılmaz.',
      ],
    },
    {
      k: 'explain',
      text: '$1, 2, \\dots, n$ sayılarının hiçbirini kendi yerinde bırakmayan sıralamasına **düzensizlik** denir; sayısı $D_n$.\n\n$A_i$: $i$ yerinde kalan sıralamalar. $k$ tanesi sabitse kalanlar $(n-k)!$ yolla dizilir. İçerme–dışlama formülü verir. Sürgüyle $D_n / n!$ oranını izle.',
      rule: '$D_n = n! \\left(1 - \\frac{1}{1!} + \\frac{1}{2!} - \\dots + \\frac{(-1)^n}{n!}\\right)$, $D_n / n! \\to 1/e$.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 10, value: 4 },
        view: (n) => ({
          t: 'plot',
          x: [0, 11],
          y: [0, 0.6],
          tick: 1,
          hlines: [1 / Math.E],
          pts: Array.from({ length: n }, (_, i) => ({ x: i + 1, y: DER[i + 1] / fact(i + 1), tone: i + 1 === n ? ('acc' as const) : ('info' as const) })),
          xLabel: 'n',
          yLabel: 'Dₙ/n!',
        }),
        caption: (n) => `$D_{${n}} = ${tex(DER[n])}$, $D_{${n}} / ${n}! \\approx ${tex(Math.round((DER[n] / fact(n)) * 10000) / 10000)}$. Kesikli: $1/e \\approx 0{,}3679$.`,
        play: true,
      },
    },
    {
      k: 'example',
      text: 'Dört mektup dört zarfa konuyor. Hiçbiri kendi zarfına girmesin. Kaç yol vardır? Tahtada dokuz düzensizliğin hepsi var.',
      viz: {
        t: 'table',
        rows: [
          ['$2143$', '$2341$', '$2413$'],
          ['$3142$', '$3412$', '$3421$'],
          ['$4123$', '$4312$', '$4321$'],
        ],
      },
      lines: [
        'Bütün sıralamalar: $4! = 24$.',
        'En az bir mektup doğru yerde: $\\binom{4}{1} \\cdot 3! = 24$ çıkar.',
        'İkili kesişimler: $\\binom{4}{2} \\cdot 2! = 12$ ekle.',
        'Üçlüler: $\\binom{4}{3} \\cdot 1! = 4$ çıkar. Dörtlü: $\\binom{4}{4} \\cdot 0! = 1$ ekle.',
        '$D_4 = 24 - 24 + 12 - 4 + 1 = 9$.',
      ],
    },
    {
      k: 'input',
      text: '$D_5$ kaçtır? (Beş mektubun hiçbiri kendi zarfına girmiyor.)',
      viz: { t: 'table', head: ['$n$', '$1$', '$2$', '$3$', '$4$', '$5$'], rows: [['$D_n$', '$0$', '$1$', '$2$', '$9$', { s: '?', tone: 'warn' }]] },
      answer: 44,
      hints: ['$D_5 = 5! - \\binom{5}{1} 4! + \\binom{5}{2} 3! - \\binom{5}{3} 2! + \\binom{5}{4} 1! - \\binom{5}{5} 0!$', 'Terimler: $120, 120, 60, 20, 5, 1$.'],
      solution: '$D_5 = 120 - 120 + 60 - 20 + 5 - 1 = 44$. Denetim: $D_n = (n-1)(D_{n-1} + D_{n-2}) = 4(9 + 2) = 44$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Kesişimin boyu, sayıların **çarpımına** değil **ortak katlarına** bağlıdır. $4$ ve $6$ ile bölünenlerin kesişimi $12$\'nin katlarıdır, $24$\'ün değil.\n\nÜç kümede üçlü kesişimi geri eklemeyi unutma: yoksa orta bölge hiç sayılmaz.',
      rule: '$1, \\dots, N$ içinde $a$ ve $b$ ile bölünenler: $\\lfloor N / \\mathrm{okek}(a, b) \\rfloor$ tane.',
      viz: {
        t: 'numline',
        min: 0,
        max: 24,
        step: 1,
        labelEvery: 4,
        marks: [
          { x: 4, label: '4', tone: 'acc' },
          { x: 6, label: '6', tone: 'info' },
          { x: 8, label: '8', tone: 'acc' },
          { x: 12, label: '12', tone: 'warn' },
          { x: 16, label: '16', tone: 'acc' },
          { x: 18, label: '18', tone: 'info' },
          { x: 20, label: '20', tone: 'acc' },
          { x: 24, label: '24', tone: 'warn' },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$1$ ile $60$ arasında (ikisi dahil) kaç sayı $4$ veya $6$ ile bölünür?',
      options: ['$25$', '$23$', '$40$', '$20$', '$15$'],
      answer: 3,
      why: '$15 + 10 - 5 = 20$: kesişim $12$\'nin katlarıdır. $25$ kesişimi çıkarmamaktır. $23$, kesişimi $24$\'ün katları sanmaktır. $40$ hiçbiriyle bölünmeyenlerdir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1708 dolayı',
      who: 'Pierre Rémond de Montmort',
      text: 'Montmort bir kart oyununu inceledi: kartlar sırayla açılır; $k$. açılan kart $k$ değerindeyse bir "karşılaşma" olur. Hiç karşılaşma olmaması olasılığı nedir?\n\nYanıt $D_n / n!$ oldu. $n$ büyüdükçe bu oran $1/e$\'ye yaklaşır. Düzensizlik problemi bu sorudan doğdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Euler\'in $\\varphi(n)$ fonksiyonu: $\\varphi(n) = n \\prod_{p \\mid n} (1 - 1/p)$ formülü, asal bölenler üzerine içerme–dışlamadır. RSA şifrelemesi bunu kullanır.\n- Hediye çekilişi: $n$ kişi isim çeker. Kimsenin kendini çekmeme olasılığı yaklaşık $0{,}37$.\n- Güvenilirlik: "en az bir parça bozulur" olasılığı kesişimlerle düzeltilerek hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Birleşimi sayarken tekleri ekle, ikilileri çıkar, üçlüleri ekle...\n- İspat: her eleman $1 - (1-1)^k = 1$ kez sayılır.\n- Düzensizlik: $D_n = n! \\sum_{k=0}^{n} (-1)^k / k!$, oran $1/e$\'ye gider.\n\nKarıştırma: $a$ ve $b$ ile bölünenler $\\mathrm{okek}(a, b)$\'nin katlarıdır, $a \\cdot b$\'nin değil.',
      viz: {
        t: 'table',
        head: ['$k$', 'tekler', 'ikililer', 'üçlüler', 'dörtlü', 'toplam'],
        rows: [
          ['$1$', '$+1$', '', '', '', { s: '$1$', tone: 'ok' }],
          ['$2$', '$+2$', '$-1$', '', '', { s: '$1$', tone: 'ok' }],
          ['$3$', '$+3$', '$-3$', '$+1$', '', { s: '$1$', tone: 'ok' }],
          ['$4$', '$+4$', '$-6$', '$+4$', '$-1$', { s: '$1$', tone: 'ok' }],
        ],
      },
    },
  ],
  gens: [
    // count the numbers 1..N divisible by one of two or three numbers
    (r, lv) => {
      const fl = (x: number, d: number) => Math.floor(x / d);
      if (lv === 3) {
        const [a, b, c] = r.pick([
          [2, 3, 5],
          [2, 3, 7],
          [3, 5, 7],
          [2, 5, 7],
          [4, 6, 9],
        ]);
        const N = r.int(10, 30) * 10;
        let ans = 0;
        for (let k = 1; k <= N; k++) if (k % a === 0 || k % b === 0 || k % c === 0) ans++;
        const s1 = fl(N, a) + fl(N, b) + fl(N, c);
        const ab = lcm2(a, b);
        const ac = lcm2(a, c);
        const bc = lcm2(b, c);
        const abc = lcm2(ab, c);
        const s2 = fl(N, ab) + fl(N, ac) + fl(N, bc);
        const s3 = fl(N, abc);
        return numQ({
          text: `$1$ ile $${N}$ arasında (ikisi dahil) kaç tam sayı $${a}$, $${b}$ veya $${c}$ sayılarından en az biriyle bölünür?`,
          ans,
          wrong: [s1, s1 - s2, N - ans, s1 - s2 - s3, fl(N, a * b) + fl(N, a * c) + fl(N, b * c)],
          sol: [`Tekler: $${fl(N, a)} + ${fl(N, b)} + ${fl(N, c)} = ${s1}$`, `İkililer (okek ${ab}, ${ac}, ${bc}): $${fl(N, ab)} + ${fl(N, ac)} + ${fl(N, bc)} = ${s2}$`, `Üçlü (okek ${abc}): $${s3}$`, `$${s1} - ${s2} + ${s3} = ${ans}$`],
        });
      }
      const [a, b] = lv === 1 ? r.pick([[2, 3], [2, 5], [3, 5], [3, 7], [2, 7], [5, 7]]) : r.pick([[4, 6], [6, 9], [4, 10], [6, 8], [6, 10], [9, 12], [10, 15]]);
      const N = lv === 1 ? r.int(5, 15) * 10 : r.int(10, 30) * 10;
      const l = lcm2(a, b);
      const ans = fl(N, a) + fl(N, b) - fl(N, l);
      return numQ({
        text: `$1$ ile $${N}$ arasında (ikisi dahil) kaç tam sayı $${a}$ veya $${b}$ ile bölünür?`,
        ans,
        wrong: [fl(N, a) + fl(N, b), fl(N, a) + fl(N, b) - fl(N, a * b), N - ans, fl(N, l)],
        sol: [`$${a}$ ile bölünenler: $\\lfloor ${N}/${a} \\rfloor = ${fl(N, a)}$`, `$${b}$ ile bölünenler: $${fl(N, b)}$`, `İkisiyle birden: $\\mathrm{okek} = ${l}$, $\\lfloor ${N}/${l} \\rfloor = ${fl(N, l)}$`, `$${fl(N, a)} + ${fl(N, b)} - ${fl(N, l)} = ${ans}$`],
      });
    },
    // derangements, and permutations with exactly k fixed points
    (r, lv) => {
      if (lv === 3) {
        const n = r.int(5, 8);
        const k = r.int(1, 3);
        const ans = comb(n, k) * DER[n - k];
        return numQ({
          text: `$${n}$ mektup $${n}$ zarfa birer birer konuyor. **Tam** $${k}$ mektubun kendi zarfına girdiği kaç dağıtım vardır?`,
          ans,
          wrong: [DER[n - k], comb(n, k), comb(n, k) * fact(n - k), DER[n], fact(n) - DER[n]],
          sol: [`Doğru yerdeki $${k}$ mektubu seç: $\\binom{${n}}{${k}} = ${comb(n, k)}$`, `Kalan $${n - k}$ mektubun hiçbiri doğru yerde olmamalı: $D_{${n - k}} = ${DER[n - k]}$`, `$${comb(n, k)} \\cdot ${DER[n - k]} = ${ans}$`],
        });
      }
      const n = lv === 1 ? r.int(3, 5) : r.int(6, 8);
      const terms = Array.from({ length: n + 1 }, (_, k) => fact(n) / fact(k));
      return numQ({
        text: `$${n}$ kişi şapkalarını bırakıyor. Şapkalar rastgele geri veriliyor. Hiç kimsenin kendi şapkasını almadığı kaç dağıtım vardır?`,
        ans: DER[n],
        wrong: [fact(n) - DER[n], fact(n - 1), DER[n - 1], fact(n) - n, DER[n + 1]],
        sol: [`$D_n = \\sum_{k=0}^{n} (-1)^k \\frac{n!}{k!}$`, `Terimler: $${terms.map((t) => tex(t)).join(', ')}$`, `İşaretleri değiştirerek topla: $D_{${n}} = ${tex(DER[n])}$`],
      });
    },
    // onto functions: no empty box
    (r, lv) => {
      const n = lv === 1 ? 2 : lv === 2 ? 3 : r.pick([3, 4]);
      const m = lv === 1 ? r.int(3, 7) : lv === 2 ? r.int(3, 5) : n === 3 ? r.int(5, 6) : r.int(4, 6);
      let ans = 0;
      const parts: string[] = [];
      for (let k = 0; k <= n; k++) {
        const t = comb(n, k) * (n - k) ** m;
        ans += (k % 2 ? -1 : 1) * t;
        parts.push(`${k === 0 ? '' : k % 2 ? '- ' : '+ '}\\binom{${n}}{${k}} ${n - k}^{${m}}`);
      }
      const stop1 = n ** m - n * (n - 1) ** m;
      return numQ({
        text: `$${m}$ farklı top $${n}$ farklı kutuya konuyor. Hiçbir kutu boş kalmayacak biçimde kaç dağıtım vardır?`,
        ans,
        wrong: [n ** m, stop1, comb(m - 1, n - 1), stop1 + comb(n, 2) * (n - 2) ** m + 1, ans * n],
        sol: [`Tüm dağıtımlar: $${n}^{${m}} = ${n ** m}$`, `$A_i$: $i$. kutu boş. $k$ kutu boşsa $(${n} - k)^{${m}}$ dağıtım var.`, `$${parts.join(' ')}$`, `Sonuç: $${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yineleme bağıntıları
/** Fibonacci numbers F_0 … F_20 */
const FIB: number[] = [0, 1];
for (let i = 2; i <= 20; i++) FIB.push(FIB[i - 1] + FIB[i - 2]);

const yineleme: Lesson = {
  id: 'uni-yineleme',
  goal: 'Sabit katsayılı lineer yineleme bağıntısını karakteristik denklemle çözebilir ve Fibonacci dizisinin kapalı formülünü (Binet) çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Fibonacci dizisi $F_n = F_{n-1} + F_{n-2}$ kuralıyla ilerler: $0, 1, 1, 2, 3, 5, 8, \\dots$ $F_{100}$\'ü bulmak için önceki $99$ terimi hesaplamak gerekir mi?\n\nBu derste $F_n$\'yi doğrudan veren bir formül kuracağız.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 2, max: 9, value: 6 },
        play: true,
        view: (n) => ({
          t: 'chart',
          kind: 'bar',
          yMax: 34,
          data: Array.from({ length: n + 1 }, (_, i) => ({ label: String(i), value: FIB[i], tone: i === n ? ('acc' as const) : i >= n - 2 ? ('info' as const) : ('dim' as const) })),
        }),
        caption: (n) => `$F_{${n}} = F_{${n - 1}} + F_{${n - 2}} = ${FIB[n - 1]} + ${FIB[n - 2]} = ${FIB[n]}$.`,
      },
    },
    {
      k: 'explain',
      text: 'Her terimi önceki terimlerden veren kurala **yineleme bağıntısı** denir. Bu derste şu türle çalışacağız:\n\n$$a_n = c_1 a_{n-1} + c_2 a_{n-2}$$\n\n$c_1, c_2$ sabit sayılardır. Bağıntı **ikinci mertebeden, lineer, homojen** ve sabit katsayılıdır. $a_0$ ve $a_1$ verilince dizi tek türlü belirlenir.',
      rule: '$a_n = c_1 a_{n-1} + c_2 a_{n-2}$ ve iki başlangıç değeri ($a_0$, $a_1$) diziyi tek türlü belirler.',
      viz: {
        t: 'table',
        head: ['$n$', '$0$', '$1$', '$2$', '$3$', '$4$', '$5$'],
        rows: [['$F_n$', { s: '$0$', tone: 'ok' }, { s: '$1$', tone: 'ok' }, '$1$', '$2$', '$3$', '$5$']],
      },
    },
    {
      k: 'explain',
      text: 'Birinci mertebeden $a_n = 2a_{n-1}$ bağıntısının çözümü $a_n = A \\cdot 2^n$\'dir. Öyleyse $a_n = r^n$ biçiminde bir çözüm deneyelim:\n\n$$r^n = c_1 r^{n-1} + c_2 r^{n-2} \\Rightarrow r^2 = c_1 r + c_2$$\n\nBuna **karakteristik denklem** denir. Kökü olan her $r$ bir çözüm verir.',
      rule: 'Karakteristik denklem: $r^2 - c_1 r - c_2 = 0$. Her kök $r$ için $a_n = r^n$ bir çözümdür.',
      viz: {
        t: 'plot',
        x: [-2, 2.5],
        y: [-1, 4],
        tick: 1,
        fns: [
          { f: (x) => x * x, label: 'y = r²', tone: 'acc' },
          { f: (x) => x + 1, label: 'y = r + 1', tone: 'info' },
        ],
        pts: [
          { x: (1 - Math.sqrt(5)) / 2, y: (3 - Math.sqrt(5)) / 2, label: 'ψ ≈ −0,618', tone: 'warn' },
          { x: (1 + Math.sqrt(5)) / 2, y: (3 + Math.sqrt(5)) / 2, label: 'φ ≈ 1,618', tone: 'warn' },
        ],
        xLabel: 'r',
      },
    },
    {
      k: 'quiz',
      text: '$a_n = 5a_{n-1} - 6a_{n-2}$ bağıntısının karakteristik denkleminin kökleri hangileridir?',
      options: ['$-2$ ve $-3$', '$2$ ve $3$', '$1$ ve $6$', '$-1$ ve $6$', '$5$ ve $-6$'],
      answer: 1,
      why: '$r^2 = 5r - 6$, yani $r^2 - 5r + 6 = (r - 2)(r - 3) = 0$. $-2$ ve $-3$ işaret hatasıdır; $5$ ve $-6$ katsayıları kök sanmaktır.',
    },
    {
      k: 'explain',
      text: 'İki çözümün her lineer birleşimi de çözümdür: bağıntı lineerdir. Çözümler $2$ boyutlu bir vektör uzayı oluşturur ($a_0$, $a_1$ seçimi).\n\nKökler $r_1 \\ne r_2$ ise $r_1^n$ ve $r_2^n$ bağımsızdır, yani bir taban oluşturur.',
      rule: 'Kökler farklıysa genel çözüm: $a_n = A r_1^n + B r_2^n$. $A$ ve $B$ başlangıç değerlerinden bulunur.',
      viz: {
        t: 'table',
        head: ['$n$', '$0$', '$1$', '$2$', '$3$', '$4$'],
        rows: [
          ['$2^n$', '$1$', '$2$', '$4$', '$8$', '$16$'],
          ['$3^n$', '$1$', '$3$', '$9$', '$27$', '$81$'],
          [{ s: '$2^n + 3^n$', tone: 'acc' }, '$2$', '$5$', '$13$', '$35$', '$97$'],
        ],
      },
    },
    {
      k: 'example',
      text: '$a_n = 5a_{n-1} - 6a_{n-2}$, $a_0 = 1$, $a_1 = 4$. Kapalı formülü bul.',
      viz: {
        t: 'table',
        head: ['$n$', '$0$', '$1$', '$2$', '$3$', '$4$'],
        rows: [
          ['bağıntı', '$1$', '$4$', '$14$', '$46$', '$146$'],
          ['$-2^n + 2 \\cdot 3^n$', { s: '$1$', tone: 'ok' }, { s: '$4$', tone: 'ok' }, { s: '$14$', tone: 'ok' }, { s: '$46$', tone: 'ok' }, { s: '$146$', tone: 'ok' }],
        ],
      },
      lines: [
        'Kökler $2$ ve $3$: $a_n = A \\cdot 2^n + B \\cdot 3^n$.',
        '$n = 0$: $A + B = 1$.',
        '$n = 1$: $2A + 3B = 4$.',
        'İlk denklemin $2$ katını çıkar: $B = 2$, sonra $A = -1$.',
        '$a_n = -2^n + 2 \\cdot 3^n$.',
        'Denetim: bağıntıdan $a_2 = 5 \\cdot 4 - 6 \\cdot 1 = 14$; formülden $-4 + 18 = 14$.',
      ],
    },
    {
      k: 'example',
      text: 'Fibonacci için $r^2 = r + 1$. Kökler $\\varphi = \\frac{1 + \\sqrt5}{2}$ ve $\\psi = \\frac{1 - \\sqrt5}{2}$. Sürgüyle $F_{n+1}/F_n$ oranını izle.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 12, value: 5 },
        view: (n) => {
          const F = [0, 1];
          for (let i = 2; i <= 14; i++) F.push(F[i - 1] + F[i - 2]);
          return {
            t: 'plot',
            x: [0, 13],
            y: [0.8, 2.2],
            hlines: [(1 + Math.sqrt(5)) / 2],
            pts: Array.from({ length: n }, (_, i) => ({ x: i + 1, y: F[i + 2] / F[i + 1], tone: i + 1 === n ? ('acc' as const) : ('info' as const) })),
            xLabel: 'n',
          };
        },
        caption: (n) => {
          const F = [0, 1];
          for (let i = 2; i <= 14; i++) F.push(F[i - 1] + F[i - 2]);
          return `$F_{${n + 1}} / F_{${n}} = ${F[n + 1]}/${F[n]} \\approx ${tex(Math.round((F[n + 1] / F[n]) * 10000) / 10000)}$. Sınır $\\varphi \\approx 1{,}618$.`;
        },
      },
      lines: [
        '$F_n = A \\varphi^n + B \\psi^n$.',
        '$F_0 = 0$: $A + B = 0$, yani $B = -A$.',
        '$F_1 = 1$: $A(\\varphi - \\psi) = 1$. $\\varphi - \\psi = \\sqrt5$, öyleyse $A = 1/\\sqrt5$.',
        'Binet formülü: $F_n = \\dfrac{\\varphi^n - \\psi^n}{\\sqrt5}$.',
        '$|\\psi| < 1$ olduğundan $\\psi^n \\to 0$: $F_n$, $\\varphi^n / \\sqrt5$ sayısına en yakın tam sayıdır.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Kök çift katlıysa ($r_1 = r_2 = r$) $A r^n + B r^n$ tek bir sabit taşır; iki başlangıç değerini karşılayamaz. İkinci çözüm $n r^n$\'dir:\n\n$$a_n = (A + Bn) r^n$$\n\nAyrıca bağıntıda sabit terim varsa (homojen değilse) önce bir özel çözüm bulman gerekir.\n\nTahtada $a_n = 2a_{n-1} - a_{n-2}$ (çift kök $1$), $a_0 = 1$, $a_1 = 3$.',
      rule: 'Çift katlı kök $r$: genel çözüm $a_n = (A + Bn) r^n$.',
      viz: {
        t: 'plot',
        x: [0, 5.5],
        y: [0, 12],
        tick: 1,
        legend: 'br',
        fns: [
          { f: (x) => 1 + 2 * x, label: 'aₙ = 1 + 2n', tone: 'acc', dash: true },
        ],
        pts: Array.from({ length: 6 }, (_, n) => ({ x: n, y: 1 + 2 * n, tone: 'acc' as const })),
        xLabel: 'n',
      },
    },
    {
      k: 'input',
      text: '$a_n = 4a_{n-1} - 4a_{n-2}$, $a_0 = 1$, $a_1 = 6$. $a_3$ kaçtır? (Kapalı formülle bul, bağıntıyla denetle.)',
      answer: 56,
      hints: ['$r^2 - 4r + 4 = (r - 2)^2$: çift katlı kök $2$.', '$a_n = (A + Bn) 2^n$. $a_0 = A = 1$; $a_1 = 2(1 + B) = 6$.'],
      solution: '$B = 2$, $a_n = (1 + 2n) 2^n$, $a_3 = 7 \\cdot 8 = 56$. Denetim: $a_2 = 24 - 4 = 20$, $a_3 = 80 - 24 = 56$.',
    },
    {
      k: 'quiz',
      text: '$a_n = 3a_{n-1} + 4a_{n-2}$ bağıntısının genel çözümü hangisidir?',
      options: ['$A \\cdot 3^n + B \\cdot 4^n$', '$A \\cdot (-4)^n + B$', '$(A + Bn) \\cdot 4^n$', '$A \\cdot 4^n + B \\cdot (-1)^n$', '$A \\cdot (-4)^n + B \\cdot 1^n$'],
      answer: 3,
      why: '$r^2 - 3r - 4 = (r - 4)(r + 1) = 0$: kökler $4$ ve $-1$. Katsayıları ($3$, $4$) kök sanmak ya da işareti ters almak tipik hatadır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1730 ve 1843',
      who: 'Abraham de Moivre, Jacques Binet',
      text: 'Fibonacci dizisi 1202\'de tavşan problemiyle ortaya çıktı. De Moivre 18. yüzyılda lineer yineleme bağıntılarını kuvvet serileriyle çözdü ve Fibonacci formülünü buldu.\n\nBinet 1843\'te formülü yeniden yayımladı; formül bugün onun adıyla bilinir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kredi: borç her ay $b_n = (1 + i) b_{n-1} - T$ ile değişir. Kapalı formül taksit tutarını verir.\n- Ses işlemede yankı ve süzgeçler $y_n = x_n + c\\, y_{n-1}$ gibi bağıntılarla çalışır.\n- Algoritma analizi: bir programın adım sayısı çoğu zaman bir yineleme bağıntısıyla yazılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: {
        t: 'table',
        head: ['kökler', 'genel çözüm'],
        rows: [
          ['$r_1 \\ne r_2$', '$A r_1^n + B r_2^n$'],
          ['$r_1 = r_2 = r$', '$(A + Bn)\\, r^n$'],
        ],
      },
      text: '- $a_n = r^n$ dene: $r^2 = c_1 r + c_2$.\n- Farklı kökler: $A r_1^n + B r_2^n$. Çift kök: $(A + Bn) r^n$.\n- $A$ ve $B$ başlangıç değerlerinden çıkar.\n\nKarıştırma: bağıntının katsayıları ($c_1$, $c_2$) ile karakteristik denklemin kökleri farklı şeylerdir.',
    },
  ],
  gens: [
    // compute a term by running the recurrence
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 3);
        const q = r.nz(-3, 3);
        const a0 = r.int(0, 4);
        const a = [a0];
        for (let i = 1; i <= 4; i++) a.push(k * a[i - 1] + q);
        return numQ({
          text: `$a_n = ${k} a_{n-1} ${sgn(q)}$ ve $a_0 = ${a0}$ ise $a_4$ kaçtır?`,
          ans: a[4],
          wrong: [a[3], k * a[4] + q, k ** 4 * a0, a[4] - 2 * q],
          positive: false,
          sol: a.slice(1).map((v, i) => `$a_${i + 1} = ${k} \\cdot ${p(a[i])} ${sgn(q)} = ${v}$`),
        });
      }
      const n = lv === 2 ? 5 : 6;
      let c1 = 0;
      let c2 = 0;
      if (lv === 2) {
        c1 = r.int(1, 3);
        c2 = r.nz(-2, 3);
      } else {
        const r1 = r.pick([-2, -1, 2, 3]);
        const r2 = r.pick([1, 2, 3, -3].filter((x) => x !== r1));
        c1 = r1 + r2;
        c2 = -r1 * r2;
      }
      const a = [r.int(0, 3), r.int(1, 4)];
      for (let i = 2; i <= n; i++) a.push(c1 * a[i - 1] + c2 * a[i - 2]);
      const b = [a[0], a[1]];
      for (let i = 2; i <= n; i++) b.push(c1 * b[i - 1] - c2 * b[i - 2]);
      return numQ({
        text: `$a_n = ${sum([[c1, 'a_{n-1}'], [c2, 'a_{n-2}']])}$, $a_0 = ${a[0]}$, $a_1 = ${a[1]}$ ise $a_${n}$ kaçtır?`,
        ans: a[n],
        wrong: [a[n - 1], a[n + 0] + a[n - 1], b[n], c1 * a[n] + c2 * a[n - 1]],
        positive: false,
        sol: a.slice(2).map((v, i) => `$a_${i + 2} = ${c1} \\cdot ${p(a[i + 1])} ${c2 < 0 ? '-' : '+'} ${Math.abs(c2)} \\cdot ${p(a[i])} = ${v}$`),
      });
    },
    // the form of the general solution
    (r, lv) => {
      const pow = (x: number) => `${p(x)}^n`;
      if (lv === 3) {
        const k = r.pick([-3, -2, 2, 3, 4]);
        const c1 = 2 * k;
        const c2 = -k * k;
        const right = `$(A + Bn) \\cdot ${pow(k)}$`;
        return mcq({
          text: `$a_n = ${sum([[c1, 'a_{n-1}'], [c2, 'a_{n-2}']])}$ bağıntısının genel çözümü hangisidir?`,
          right,
          wrong: four(right, [`$A \\cdot ${pow(k)} + B \\cdot ${pow(-k)}$`, `$(A + Bn) \\cdot ${pow(-k)}$`, `$A \\cdot ${pow(c1)} + B \\cdot ${pow(c2)}$`, `$(A + Bn) \\cdot ${pow(2 * k)}$`, `$A \\cdot ${pow(k)} + B$`]),
          sol: [`Karakteristik denklem: $r^2 ${sgn(-c1, 'r')} ${sgn(-c2)} = 0$`, `$(r ${sgn(-k)})^2 = 0$: çift katlı kök $r = ${k}$`, `Genel çözüm: $(A + Bn) \\cdot ${pow(k)}$`],
        });
      }
      const pool = lv === 1 ? [1, 2, 3, 4, 5] : [-4, -3, -2, -1, 1, 2, 3, 4, 5];
      const [r1, r2] = r.shuffle(pool).slice(0, 2).sort((x, y) => x - y);
      const c1 = r1 + r2;
      const c2 = -r1 * r2;
      const right = `$A \\cdot ${pow(r1)} + B \\cdot ${pow(r2)}$`;
      return mcq({
        text: `$a_n = ${sum([[c1, 'a_{n-1}'], [c2, 'a_{n-2}']])}$ bağıntısının genel çözümü hangisidir?`,
        right,
        wrong: four(right, [`$A \\cdot ${pow(-r1)} + B \\cdot ${pow(-r2)}$`, `$A \\cdot ${pow(c1)} + B \\cdot ${pow(c2)}$`, `$(A + Bn) \\cdot ${pow(r2)}$`, `$A \\cdot ${pow(r1 * r2)} + B$`, `$A \\cdot ${pow(r1 + 1)} + B \\cdot ${pow(r2 + 1)}$`]),
        sol: [`Karakteristik denklem: $r^2 = ${sum([[c1, 'r'], [c2, '']])}$`, `$r^2 ${sgn(-c1, 'r')} ${sgn(-c2)} = (r ${sgn(-r1)})(r ${sgn(-r2)}) = 0$`, `Kökler $${r1}$ ve $${r2}$: $a_n = A \\cdot ${pow(r1)} + B \\cdot ${pow(r2)}$`],
      });
    },
    // find a constant of the closed form from the initial values
    (r, lv) => {
      const pool = lv === 1 ? [1, 2, 3] : [-3, -2, -1, 1, 2, 3, 4];
      let [r1, r2] = r.shuffle(pool).slice(0, 2).sort((x, y) => x - y);
      // a_0 and a_2 only fix A and B when r1² ≠ r2²
      if (lv === 3 && r1 === -r2) r2 = r2 + 1;
      const A = r.nz(-3, 3);
      const B = r.nz(-3, 4);
      const c1 = r1 + r2;
      const c2 = -r1 * r2;
      const a0 = A + B;
      const a1 = A * r1 + B * r2;
      const a2 = A * r1 * r1 + B * r2 * r2;
      const second = lv === 3 ? `a_2 = ${a2}` : `a_1 = ${a1}`;
      return numQ({
        text: `$a_n = ${sum([[c1, 'a_{n-1}'], [c2, 'a_{n-2}']])}$, $a_0 = ${a0}$, $${second}$. Çözüm $a_n = A r_1^n + B r_2^n$ biçimindedir; $r_1 < r_2$ karakteristik köklerdir. $B$ kaçtır?`,
        ans: B,
        wrong: [A, -B, lv === 3 ? a2 - a0 : a1 - a0, B + A],
        positive: false,
        sol: [`$r^2 ${sgn(-c1, 'r')} ${sgn(-c2)} = 0$: $r_1 = ${r1}$, $r_2 = ${r2}$`, `$A + B = ${a0}$`, lv === 3 ? `$${r1 * r1}A + ${r2 * r2}B = ${a2}$` : `$${r1}A ${sgn(r2, 'B')} = ${a1}$`, `Birinci denklemden $A$ yok edilir: $B = ${B}$ (ve $A = ${A}$).`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Üreteç fonksiyonlar
/** the four ways to pay 6 with 1s and 2s, one row each: j coins of 2 (acc) and 6 − 2j coins of 1 (info) */
const pay6 = [0, 1, 2, 3].flatMap((j) => {
  const y = 3 - j;
  const twos = Array.from({ length: j }, (_, i) => ({ x: 2 * i, y, w: 2, h: 1, tone: 'acc' as const, label: '2' }));
  const ones = Array.from({ length: 6 - 2 * j }, (_, i) => ({ x: 2 * j + i, y, w: 1, h: 1, tone: 'info' as const, label: '1' }));
  return [...twos, ...ones];
});

const uretecFonksiyon: Lesson = {
  id: 'uni-uretec-fonksiyon',
  goal: 'Bir dizinin üreteç fonksiyonunu yazabilir, çarpımın katsayısıyla sayma problemleri çözebilir ve Fibonacci dizisinin üreteç fonksiyonunu çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Yalnız $1$ ve $2$ liralık paralarla $6$ lira kaç yolla ödenir? Sayarsan $4$ bulursun. Peki $100$ lira?\n\nPolinom çarpımında üsler toplanır: $x^2 \\cdot x^4 = x^6$. Paraların değerleri de toplanır. Saymayı çarpmaya çeviren bir araç kuracağız.',
      viz: { t: 'grid', w: 6, h: 4, rects: pay6 },
    },
    {
      k: 'explain',
      text: '$(a_n)$ dizisinin **üreteç fonksiyonu**:\n\n$$G(x) = \\sum_{n \\ge 0} a_n x^n = a_0 + a_1 x + a_2 x^2 + \\dots$$\n\nBurada $x$ bir yer tutucudur: $x^n$\'in katsayısı dizinin $n$. terimidir. Böyle sonsuz toplama **biçimsel kuvvet serisi** denir; yakınsaklık gerekmez.',
      rule: 'Üreteç fonksiyonu: $G(x) = \\sum a_n x^n$. $x^n$\'in katsayısı $a_n$\'dir.',
      viz: {
        t: 'table',
        head: ['$n$', '$0$', '$1$', '$2$', '$3$', '$4$'],
        rows: [
          ['$a_n = 2^n$', '$1$', '$2$', '$4$', '$8$', '$16$'],
          ['$G$ içinde', { s: '$1$', tone: 'acc' }, { s: '$2x$', tone: 'acc' }, { s: '$4x^2$', tone: 'acc' }, { s: '$8x^3$', tone: 'acc' }, { s: '$16x^4$', tone: 'acc' }],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Temel örnek: $(1 - x)(1 + x + \\dots + x^N) = 1 - x^{N+1}$. Her sabit $n$ için $x^n$ katsayısı, $N$ yeterince büyükken değişmez.\n\nBu yüzden biçimsel olarak $(1 - x)(1 + x + x^2 + \\dots) = 1$, yani:\n\n$$\\frac{1}{1 - x} = \\sum_{n \\ge 0} x^n$$',
      rule: '$\\dfrac{1}{1 - ax} = \\sum_{n \\ge 0} a^n x^n$: $a_n = a^n$ dizisinin üreteç fonksiyonu.',
      viz: {
        t: 'table',
        head: ['$N = 3$', '$x^0$', '$x^1$', '$x^2$', '$x^3$', '$x^4$'],
        rows: [
          ['$1 \\cdot S$', '$1$', '$1$', '$1$', '$1$', '$0$'],
          ['$-x \\cdot S$', '$0$', '$-1$', '$-1$', '$-1$', '$-1$'],
          ['toplam', { s: '$1$', tone: 'ok' }, { s: '$0$', tone: 'ok' }, { s: '$0$', tone: 'ok' }, { s: '$0$', tone: 'ok' }, { s: '$-1$', tone: 'warn' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$a_n = 3^n$ dizisinin ($1, 3, 9, 27, \\dots$) üreteç fonksiyonu hangisidir?',
      options: ['$\\frac{3}{1 - x}$', '$\\frac{1}{1 + 3x}$', '$\\frac{1}{(1 - x)^3}$', '$\\frac{1}{1 - 3x}$', '$\\frac{1}{3 - x}$'],
      answer: 3,
      why: '$\\frac{1}{1 - 3x} = \\sum (3x)^n = \\sum 3^n x^n$. $\\frac{1}{1 + 3x}$ işaretleri değiştirir: $1, -3, 9, \\dots$ $\\frac{3}{1 - x}$ ise $3, 3, 3, \\dots$ dizisidir.',
    },
    {
      k: 'explain',
      text: 'İki seriyi çarp: $A(x) B(x)$ içinde $x^n$\'in katsayısı\n\n$$c_n = \\sum_{k=0}^{n} a_k b_{n-k}$$\n\nolur. Yani $n$\'yi "$A$\'dan $k$, $B$\'den $n - k$" diye bölmenin bütün yollarının toplamı. Bu işleme **evrişim** (konvolüsyon) denir.',
      rule: 'Çarpımın katsayısı evrişimdir: $[x^n]\\, A(x)B(x) = \\sum_{k=0}^{n} a_k b_{n-k}$.',
      viz: {
        t: 'table',
        head: ['$k$', '$0$', '$1$', '$2$', '$3$', '$4$'],
        rows: [
          ['$A$\'dan', '$x^0$', '$x^1$', '$x^2$', '$x^3$', '$x^4$'],
          ['$B$\'den', '$x^4$', '$x^3$', '$x^2$', '$x^1$', '$x^0$'],
          ['katkı', { s: '$a_0 b_4$', tone: 'acc' }, { s: '$a_1 b_3$', tone: 'acc' }, { s: '$a_2 b_2$', tone: 'acc' }, { s: '$a_3 b_1$', tone: 'acc' }, { s: '$a_4 b_0$', tone: 'acc' }],
        ],
      },
    },
    {
      k: 'example',
      text: '$1$ ve $2$ liralık paralarla $6$ lira kaç yolla ödenir (sıra önemsiz)?',
      viz: { t: 'table', head: ['$2$ liralık', '$1$ liralık'], rows: [['$0$', '$6$'], ['$1$', '$4$'], ['$2$', '$2$'], ['$3$', '$0$']] },
      lines: [
        '$1$ liralıklar: $1 + x + x^2 + \\dots = \\frac{1}{1 - x}$ (her üs bir tutar).',
        '$2$ liralıklar: $1 + x^2 + x^4 + \\dots = \\frac{1}{1 - x^2}$.',
        'Yanıt: $\\frac{1}{(1 - x)(1 - x^2)}$ içinde $x^6$\'nın katsayısı.',
        '$x^6$ ancak $x^{2j} \\cdot x^{6 - 2j}$ ile oluşur: $j = 0, 1, 2, 3$.',
        'Yanıt: $4$ yol. Genel olarak $n$ lira için $\\lfloor n/2 \\rfloor + 1$.',
      ],
    },
    {
      k: 'example',
      text: 'Fibonacci dizisinin üreteç fonksiyonunu bul. Sürgü kısmi toplamı fonksiyonla karşılaştırır.',
      viz: {
        t: 'dyn',
        param: { label: 'Terim', min: 1, max: 12, value: 3 },
        play: true,
        view: (N) => {
          const F = [0, 1];
          for (let i = 2; i <= N; i++) F.push(F[i - 1] + F[i - 2]);
          const S = (x: number) => F.reduce((s, f, i) => s + f * x ** i, 0);
          return {
            t: 'plot',
            x: [-0.6, 0.6],
            y: [-1, 4],
            fns: [
              { f: (x: number) => x / (1 - x - x * x), label: 'F(x)', tone: 'acc', to: 0.56 },
              { f: S, label: 'kısmi toplam', tone: 'info', dash: true },
            ],
            vlines: [0.5],
          };
        },
        caption: (N) => {
          const F = [0, 1];
          for (let i = 2; i <= N; i++) F.push(F[i - 1] + F[i - 2]);
          const s = F.reduce((t, f, i) => t + f * 0.5 ** i, 0);
          return `$x^{${N}}$ terimine kadar: $x = 0{,}5$ için $\\approx ${tex(Math.round(s * 1000) / 1000)}$; $F(0{,}5) = 2$.`;
        },
      },
      lines: [
        '$F(x) = \\sum F_n x^n$, $F_0 = 0$, $F_1 = 1$.',
        '$xF(x)$ içinde $x^n$\'in katsayısı $F_{n-1}$; $x^2F(x)$ içinde $F_{n-2}$.',
        '$F(x) - xF(x) - x^2F(x)$: $n \\ge 2$ için katsayı $F_n - F_{n-1} - F_{n-2} = 0$.',
        'Geriye $F_0 + (F_1 - F_0)x = x$ kalır: $F(x) = \\dfrac{x}{1 - x - x^2}$.',
        'Basit kesirlere ayırırsan Binet formülü yeniden çıkar.',
      ],
    },
    {
      k: 'input',
      text: '$\\dfrac{1}{(1 - x)(1 - 2x)}$ serisinde $x^4$\'ün katsayısı kaçtır?',
      answer: 31,
      hints: ['$\\frac{1}{1 - x}$ katsayıları hep $1$, $\\frac{1}{1 - 2x}$ katsayıları $2^k$.', 'Evrişim: $\\sum_{k=0}^{4} 1 \\cdot 2^k$.'],
      solution: '$1 + 2 + 4 + 8 + 16 = 31$. (Genel olarak $2^{n+1} - 1$.)',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$x^n$\'in **katsayısı** ile $G$\'nin bir noktadaki **değeri** farklı şeylerdir. Saymada yalnız katsayılar önemlidir; $x$\'e sayı vermek gerekmez.\n\nSayı verirsen yakınsaklık gerekir: $\\frac{x}{1 - x - x^2}$ serisi yalnız $|x| < 1/\\varphi \\approx 0{,}618$ için yakınsar.',
      viz: {
        t: 'plot',
        x: [-0.9, 0.9],
        y: [-4, 6],
        vlines: [-0.618, 0.618],
        legend: 'bl',
        fns: [
          { f: (x) => x / (1 - x - x * x), label: 'x / (1 − x − x²)', tone: 'acc', to: 0.6 },
          { f: (x) => x / (1 - x - x * x), tone: 'acc', from: 0.66 },
          { f: (x) => FIB.slice(0, 13).reduce((t, c, i) => t + c * x ** i, 0), label: 'x¹²\'ye kadar toplam', tone: 'info', dash: true },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$1$, $2$ ve $5$ liralık paralardan istediğin kadar var. $n$ liranın kaç yolla ödendiğini hangi üreteç fonksiyonu sayar?',
      options: ['$(1 + x)(1 + x^2)(1 + x^5)$', '$\\frac{1}{(1 - x)(1 - x^2)(1 - x^5)}$', '$\\frac{1}{1 - x - x^2 - x^5}$', '$\\frac{1}{1 - 8x}$', '$\\frac{1}{(1 - x)^3}$'],
      answer: 1,
      why: 'Her para türü $\\frac{1}{1 - x^d}$ verir: o paradan $0, 1, 2, \\dots$ tane. $(1 + x)\\dots$ her paradan en çok bir tane demektir. $\\frac{1}{1 - x - x^2 - x^5}$ ise sıranın önemli olduğu sayımdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '18. yüzyıl',
      who: 'Abraham de Moivre, Leonhard Euler',
      text: 'De Moivre yineleme bağıntılarını çözmek için kuvvet serilerini kullandı. Euler 1748\'deki *Introductio* kitabında bir sayıyı parçalara ayırma yollarını sayarken $\\prod \\frac{1}{1 - x^k}$ çarpımını kullandı.\n\nBu, üreteç fonksiyonun sayma aracı olarak ilk büyük başarısıdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'chart', kind: 'bar', title: 'iki zarın toplamı: 36 durumdan kaçı', data: Array.from({ length: 11 }, (_, i) => ({ label: String(i + 2), value: 6 - Math.abs(i - 5) })) },
      text: '- Olasılık: zarın üreteç fonksiyonu $\\frac{1}{6}(x + \\dots + x^6)$. Karesi iki zarın toplamının dağılımını verir.\n- Sinyal işleme: $z$-dönüşümü bir üreteç fonksiyonudur; sayısal süzgeçler onunla tasarlanır.\n- Algoritma analizi: hızlı sıralamanın ortalama karşılaştırma sayısı üreteç fonksiyonla bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $G(x) = \\sum a_n x^n$; $\\frac{1}{1 - ax} \\leftrightarrow a^n$.\n- Çarpım = evrişim: seçimleri birleştirir.\n- Yineleme bağıntısı $G$ için bir cebirsel denkleme döner: $F(x) = \\frac{x}{1 - x - x^2}$.\n\nKarıştırma: "her paradan istediğin kadar" $\\frac{1}{1 - x^d}$, "en çok bir tane" $1 + x^d$ verir.',
    },
  ],
  gens: [
    // a coefficient of a rational generating function
    (r, lv) => {
      const n = r.int(3, lv === 3 ? 4 : 5);
      const ek = n === 5 ? "'in" : "'ün";
      if (lv === 1) {
        const a = r.pick([2, 3, 4, 5, -2, -3]);
        return numQ({
          text: `$\\dfrac{1}{1 ${sgn(-a, 'x')}}$ serisinde $x^${n}$${ek} katsayısı kaçtır?`,
          ans: a ** n,
          wrong: [a * n, n * a ** (n - 1), a ** (n + 1), a ** (n - 1), -(a ** n)],
          positive: false,
          sol: [`$\\frac{1}{1 - ax} = \\sum a^n x^n$, burada $a = ${a}$`, `Katsayı: $${p(a)}^${n} = ${a ** n}$`],
        });
      }
      if (lv === 2) {
        const a = r.pick([2, 3, -2, 4]);
        const c = r.pick([1, 2, 3, -1, -2].filter((x) => x !== -a));
        const ans = a ** n + c * a ** (n - 1);
        return numQ({
          text: `$\\dfrac{1 ${sgn(c, 'x')}}{1 ${sgn(-a, 'x')}}$ serisinde $x^${n}$${ek} katsayısı kaçtır?`,
          ans,
          wrong: [a ** n, c * a ** n, a ** n + c, (a + c) ** n, a ** n * c * a ** (n - 1)],
          positive: false,
          sol: [`$\\frac{1}{1 - ${p(a)}x}$ katsayıları $${p(a)}^k$`, `$(1 ${sgn(c, 'x')})$ ile çarpınca: $[x^${n}] = ${p(a)}^${n} ${sgn(c)} \\cdot ${p(a)}^${n - 1}$`, `$= ${a ** n} ${c * a ** (n - 1) < 0 ? '-' : '+'} ${Math.abs(c * a ** (n - 1))} = ${ans}$`],
        });
      }
      const [a, b] = r.shuffle([1, 2, 3, 4]).slice(0, 2).sort((x, y) => x - y);
      let ans = 0;
      for (let k = 0; k <= n; k++) ans += a ** k * b ** (n - k);
      return numQ({
        text: `$\\dfrac{1}{(1 ${sgn(-a, 'x')})(1 ${sgn(-b, 'x')})}$ serisinde $x^${n}$${ek} katsayısı kaçtır?`,
        ans,
        wrong: [a ** n * b ** n, a ** n + b ** n, (a + b) ** n, ans - a ** n, ans - b ** n],
        sol: [`Katsayılar: $${a}^k$ ve $${b}^k$`, `Evrişim: $\\sum_{k=0}^{${n}} ${a}^k \\cdot ${b}^{${n} - k}$`, `$= ${Array.from({ length: n + 1 }, (_, k) => a ** k * b ** (n - k)).join(' + ')} = ${ans}$`],
      });
    },
    // pay an amount with coins: the coefficient of a product
    (r, lv) => {
      const coins = lv === 1 ? [1, 2] : lv === 2 ? r.pick([[1, 3], [2, 3], [1, 4], [2, 5]]) : [1, 2, 5];
      const n = lv === 1 ? r.int(5, 14) : lv === 2 ? r.int(8, 16) : r.int(8, 16);
      const ways = Array(n + 1).fill(0);
      ways[0] = 1;
      for (const c of coins) for (let s = c; s <= n; s++) ways[s] += ways[s - c];
      const ord = Array(n + 1).fill(0);
      ord[0] = 1;
      for (let s = 1; s <= n; s++) for (const c of coins) if (s >= c) ord[s] += ord[s - c];
      const big = coins[coins.length - 1];
      const rows: string[] = [];
      for (let j = 0; j * big <= n; j++) {
        const rest = n - j * big;
        let w = 0;
        if (coins.length === 3) w = Math.floor(rest / 2) + 1;
        else w = rest % coins[0] === 0 ? 1 : 0;
        rows.push(`${j}: ${w}`);
      }
      return numQ({
        text: `Yalnız ${coins.join(', ').replace(/, (\d+)$/, ' ve $1')} liralık paralar var; her birinden istediğin kadar kullanabilirsin. Sıra önemsiz. $${n}$ lira kaç farklı biçimde ödenir?`,
        ans: ways[n],
        wrong: [ord[n], ways[n] + 1, ways[n] - 1, Math.floor(n / big) + 1],
        sol: [`Üreteç fonksiyon: $${coins.map((c) => `\\frac{1}{1 - x${c === 1 ? '' : `^${c}`}}`).join(' \\cdot ')}$; $x^{${n}}$ katsayısını ara.`, `En büyük para (${big}) sayısına göre say (sayı: yol). ${rows.join(', ')}`, `Toplam: $${ways[n]}$`],
      });
    },
    // which function generates the sequence
    (r, lv) => {
      const k = r.pick([2, 3, 4, 5]);
      if (lv === 1) {
        const neg = r.bool();
        const right = neg ? `$\\frac{1}{1 + ${k}x}$` : `$\\frac{1}{1 - ${k}x}$`;
        return mcq({
          text: `$a_n = ${neg ? `(-${k})^n` : `${k}^n`}$ dizisinin üreteç fonksiyonu hangisidir?`,
          right,
          wrong: four(right, [neg ? `$\\frac{1}{1 - ${k}x}$` : `$\\frac{1}{1 + ${k}x}$`, `$\\frac{${k}}{1 - x}$`, `$\\frac{1}{(1 - x)^{${k}}}$`, `$\\frac{1}{${k} - x}$`, `$\\frac{x}{1 - ${k}x}$`]),
          sol: [`$\\frac{1}{1 - ax} = \\sum a^n x^n$`, `$a = ${neg ? -k : k}$: $${right.slice(1, -1)}$`],
        });
      }
      if (lv === 2) {
        const c = r.pick([2, 3, 5]);
        const right = `$\\frac{${c}x}{1 - ${k}x}$`;
        return mcq({
          text: `$a_0 = 0$ ve $n \\ge 1$ için $a_n = ${c} \\cdot ${k}^{n-1}$ olan dizinin üreteç fonksiyonu hangisidir?`,
          right,
          wrong: four(right, [`$\\frac{${c}}{1 - ${k}x}$`, `$\\frac{${c}x}{1 + ${k}x}$`, `$\\frac{x}{1 - ${c * k}x}$`, `$\\frac{${c}x^2}{1 - ${k}x}$`, `$\\frac{${c}}{1 - x}$`]),
          sol: [`$\\sum_{n \\ge 1} ${c} \\cdot ${k}^{n-1} x^n = ${c}x \\sum_{m \\ge 0} ${k}^m x^m$`, `$= \\frac{${c}x}{1 - ${k}x}$`],
        });
      }
      const pp = r.int(1, 3);
      const q = r.pick([1, 2, 3, -1, -2]);
      const right = `$\\frac{x}{1 ${sgn(-pp, 'x')} ${sgn(-q, 'x^2')}}$`;
      return mcq({
        text: `$a_0 = 0$, $a_1 = 1$ ve $a_n = ${sum([[pp, 'a_{n-1}'], [q, 'a_{n-2}']])}$ olan dizinin üreteç fonksiyonu hangisidir?`,
        right,
        wrong: four(right, [`$\\frac{x}{1 ${sgn(pp, 'x')} ${sgn(q, 'x^2')}}$`, `$\\frac{1}{1 ${sgn(-pp, 'x')} ${sgn(-q, 'x^2')}}$`, `$\\frac{x}{1 ${sgn(-q, 'x')} ${sgn(-pp, 'x^2')}}$`, `$\\frac{x^2}{1 ${sgn(-pp, 'x')} ${sgn(-q, 'x^2')}}$`, `$\\frac{x}{1 ${sgn(-pp, 'x')}}$`]),
        sol: [`$G - ${pp === 1 ? '' : pp}xG ${sgn(-q, 'x^2')}G$: $n \\ge 2$ katsayıları sıfırlanır`, `Kalan: $a_0 + (a_1 - ${pp}a_0)x = x$`, `$G(x) = ${right.slice(1, -1)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Catalan sayıları
const valid = (w: string) => {
  let h = 0;
  for (const c of w) {
    h += c === '(' ? 1 : -1;
    if (h < 0) return false;
  }
  return h === 0;
};

/** the corners of a regular polygon with k corners named A, B, C, …, the first one on top */
function ngon(k: number, r = 3) {
  const pts: Record<string, [number, number]> = {};
  for (let i = 0; i < k; i++) pts['ABCDEFGH'[i]] = [Math.round(r * Math.sin((2 * Math.PI * i) / k) * 100) / 100, Math.round(r * Math.cos((2 * Math.PI * i) / k) * 100) / 100];
  return pts;
}

/** the Dyck path of (()()): "(" one step right, ")" one step up */
const DYCK = '(()())';
function dyckPart(t: number) {
  const segs: { a: [number, number]; b: [number, number]; tone: 'acc' }[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < DYCK.length && i < t; i++) {
    const f = Math.min(1, t - i);
    const [dx, dy] = DYCK[i] === '(' ? [f, 0] : [0, f];
    segs.push({ a: [x, y], b: [x + dx, y + dy], tone: 'acc' });
    x += dx;
    y += dy;
  }
  return { segs, x, y };
}

const catalan: Lesson = {
  id: 'uni-catalan',
  goal: 'Catalan sayılarını parantez dizileri ve ızgara yollarıyla tanır, yineleme bağıntısını ve yansıma yöntemiyle kapalı formülü çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üç çift parantezi doğru eşleşecek biçimde kaç türlü dizebilirsin?\n\n$((()))$, $(()())$, $(())()$, $()(())$, $()()()$\n\nBeş tane. Aynı sayılar ağaçlarda, çokgen bölmelerinde ve ızgara yollarında da çıkar. Neden hep aynı sayılar?',
      viz: {
        t: 'dyn',
        param: { label: 'Bölme', min: 1, max: 5, value: 1 },
        view: (k) => {
          const L = 'ABCDE';
          const c = (i: number) => L[(k - 1 + i) % 5];
          return {
            t: 'geo',
            pts: ngon(5),
            polys: [
              { p: c(0) + c(1) + c(2), fill: 'acc' as const },
              { p: c(0) + c(2) + c(3), fill: 'info' as const },
              { p: c(0) + c(3) + c(4), fill: 'vio' as const },
            ],
          };
        },
        caption: (k) => `Beşgen, bölünüş ${k}/5: köşegenler ${'ABCDE'[k - 1]} köşesinden.`,
      },
    },
    {
      k: 'explain',
      text: '$n$ tane "(" ve $n$ tane ")" içeren bir diziye **dengeli** denir, eğer soldan okurken hiçbir anda ")" sayısı "(" sayısını geçmiyorsa.\n\nDengeli dizilerin sayısı $C_n$, **$n$. Catalan sayısı**dır.',
      viz: { t: 'table', head: ['$n$', '$0$', '$1$', '$2$', '$3$'], rows: [['$C_n$', '$1$', '$1$', '$2$', '$5$']] },
      rule: '$C_n$: $n$ çift parantezin dengeli dizilme sayısı. Her ön ekte ")" sayısı "(" sayısını geçmez.',
    },
    {
      k: 'quiz',
      text: 'Hangisi dengeli **değildir**?',
      options: ['$(()())$', '$()(())$', '$(())()$', '$())(()$', '$((()))$'],
      answer: 3,
      why: '$())(()$ dizisinin ilk üç karakteri $())$: burada ")" sayısı $2$, "(" sayısı $1$. Toplamda eşit olmaları yetmez; her ön ekte koşul sağlanmalı.',
    },
    {
      k: 'explain',
      text: '"(" yerine sağa, ")" yerine yukarı bir birim adım at. Dengeli dizi, $(0, 0)$ noktasından $(n, n)$ noktasına giden ve hiç $y = x$ çizgisinin üstüne çıkmayan bir yol olur. Bu yollara **Dyck yolu** denir.\n\nÇizim: $(()())$ yolu.',
      viz: {
        t: 'dyn',
        param: { label: 'Okunan', min: 0, max: 6, step: 0.5, value: 6 },
        play: true,
        view: (t) => {
          const { segs, x, y } = dyckPart(t);
          return {
            t: 'plot',
            x: [0, 3],
            y: [0, 3],
            tick: 1,
            fns: [{ f: (z: number) => z, tone: 'dim' as const, dash: true, label: 'y = x' }],
            segs,
            pts: [{ x, y, tone: 'warn' as const }],
          };
        },
        caption: (t) => {
          const w = DYCK.slice(0, Math.floor(t));
          const o = [...w].filter((c) => c === '(').length;
          return w ? `Okunan: **${w}** · "(" sayısı $${o}$, ")" sayısı $${w.length - o}$.` : 'Henüz bir şey okunmadı: $(0, 0)$ noktası.';
        },
      },
    },
    {
      k: 'explain',
      text: 'İlk "(" bir ")" ile eşleşir. Dizi $(\\,A\\,)\\,B$ biçimindedir: $A$ ve $B$ dengelidir. $A$ içinde $k$ çift varsa $B$ içinde $n - 1 - k$ çift vardır.\n\nHer $k$ için $C_k \\cdot C_{n-1-k}$ seçim vardır. Toplarsan bağıntı çıkar.\n\nTahtada $(())()$: $A = ()$, $B = ()$.',
      viz: {
        t: 'plot',
        x: [0, 3],
        y: [0, 3],
        tick: 1,
        fns: [{ f: (z) => z, tone: 'dim', dash: true }],
        segs: [
          { a: [0, 0], b: [1, 0], tone: 'warn' },
          { a: [1, 0], b: [2, 0], tone: 'acc' },
          { a: [2, 0], b: [2, 1], tone: 'acc' },
          { a: [2, 1], b: [2, 2], tone: 'warn' },
          { a: [2, 2], b: [3, 2], tone: 'info' },
          { a: [3, 2], b: [3, 3], tone: 'info' },
        ],
        texts: [
          { at: [1.5, 0.35], s: 'A', tone: 'acc' },
          { at: [2.55, 2.35], s: 'B', tone: 'info' },
        ],
      },
      rule: '$C_0 = 1$, $C_n = \\sum_{k=0}^{n-1} C_k\\, C_{n-1-k}$.',
    },
    {
      k: 'input',
      text: 'Bağıntıyı kullanarak $C_4$\'ü bul. ($C_0 = C_1 = 1$, $C_2 = 2$, $C_3 = 5$.)',
      answer: 14,
      hints: ['$C_4 = C_0C_3 + C_1C_2 + C_2C_1 + C_3C_0$'],
      solution: '$C_4 = 5 + 2 + 2 + 5 = 14$.',
    },
    {
      k: 'explain',
      text: 'Kapalı formül:\n\n$$C_n = \\frac{1}{n+1}\\binom{2n}{n} = \\binom{2n}{n} - \\binom{2n}{n+1}$$\n\nSürgüyle büyümeyi izle: ardışık oran $4$\'e yaklaşır.',
      rule: '$C_n = \\frac{1}{n+1}\\binom{2n}{n} = \\binom{2n}{n} - \\binom{2n}{n+1}$.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 8, value: 4 },
        view: (n) => ({ t: 'chart', kind: 'bar', data: Array.from({ length: n + 1 }, (_, k) => ({ label: String(k), value: cat(k) })), title: 'Cₖ' }),
        caption: (n) => `$C_{${n}} = \\frac{1}{${n + 1}}\\binom{${2 * n}}{${n}} = ${cat(n)}$. Oran $C_{${n}} / C_{${n - 1}} \\approx ${tex(Math.round((cat(n) / cat(n - 1)) * 100) / 100)}$.`,
      },
    },
    {
      k: 'example',
      text: 'Yansıma yöntemiyle ispat. Kırmızı yol kötü; mavi kesikli parça yansımasıdır.',
      viz: {
        t: 'plot',
        x: [0, 4],
        y: [0, 4],
        tick: 1,
        fns: [
          { f: (x) => x, tone: 'dim', dash: true },
          { f: (x) => x + 1, tone: 'warn', dash: true, label: 'y = x + 1' },
        ],
        segs: [
          { a: [0, 0], b: [1, 0], tone: 'err' },
          { a: [1, 0], b: [1, 2], tone: 'err' },
          { a: [1, 2], b: [1, 3], tone: 'err' },
          { a: [1, 3], b: [3, 3], tone: 'err' },
          { a: [1, 2], b: [2, 2], tone: 'info', dash: true },
          { a: [2, 2], b: [2, 4], tone: 'info', dash: true },
        ],
        pts: [{ x: 1, y: 2, tone: 'warn' }],
      },
      lines: [
        '$(0, 0)$\'dan $(n, n)$\'ye tüm yollar: $\\binom{2n}{n}$.',
        'Kötü yol $y = x$\'i aşar: $y = x + 1$\'e değer.',
        'İlk değdiği yerden sonrasını bu çizgiye göre yansıt: sağ ve yukarı adımlar yer değiştirir.',
        'Yansıyan yol $(n - 1, n + 1)$\'de biter. Bu eşleme birebir ve örtendir.',
        '$(n - 1, n + 1)$\'e giden yollar: $\\binom{2n}{n+1}$.',
        'İyi yollar: $\\binom{2n}{n} - \\binom{2n}{n+1} = \\frac{1}{n+1}\\binom{2n}{n}$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Bölen $n$ değil $n + 1$\'dir: $C_3 = \\frac{20}{4} = 5$.\n\nİndislere de dikkat et: $n$ çift parantez, $n$ düğümlü ikili ağaçlar, $n + 1$ çarpanın parantezlenmesi ve $n + 2$ kenarlı dışbükey çokgenin üçgenlere bölünmesi hepsi $C_n$ verir.',
      rule: '$n + 2$ kenarlı dışbükey çokgen, köşegenlerle $C_n$ yolla üçgenlere bölünür.',
      viz: {
        t: 'table',
        head: ['$C_3 = 5$ sayar', 'boyut'],
        rows: [
          ['parantez çifti', { s: '$3$', tone: 'acc' }],
          ['ikili ağaç düğümü', { s: '$3$', tone: 'acc' }],
          ['parantezlenen çarpan', { s: '$4$', tone: 'info' }],
          ['çokgenin kenarı', { s: '$5$', tone: 'vio' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Dışbükey bir altıgen, kesişmeyen köşegenlerle kaç farklı biçimde üçgenlere bölünür?',
      viz: {
        t: 'geo',
        pts: ngon(6),
        polys: ['ABCDEF'],
        segs: [
          { s: 'AC', tone: 'acc' },
          { s: 'AD', tone: 'acc' },
          { s: 'DF', tone: 'acc' },
        ],
        note: 'Bir örnek bölme: 3 köşegen, 4 üçgen.',
      },
      options: ['$42$', '$5$', '$20$', '$14$', '$6$'],
      answer: 3,
      why: 'Altıgen $n + 2 = 6$ kenarlı: $n = 4$, $C_4 = 14$. $42 = C_5$ ve $5 = C_3$ indis kaymasıdır; $20 = \\binom{6}{3}$ yanlış formüldür.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1751 ve 1838',
      who: 'Leonhard Euler, Eugène Catalan',
      text: 'Euler, Goldbach\'a yazdığı bir mektupta çokgenlerin üçgenlere bölünme sayılarını hesapladı: $1, 2, 5, 14, 42, \\dots$\n\nCatalan 1838\'de aynı sayıları parantezleme probleminde buldu. Sayılar bugün onun adını taşır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Derleyiciler: $a \\cdot b \\cdot c \\cdot d$ gibi bir ifadenin ayrıştırma ağaçları Catalan sayısıyla sayılır.\n- Matris zinciri çarpımında $n + 1$ matrisi parantezlemenin $C_n$ yolu vardır; en ucuzu dinamik programlamayla seçilir.\n- Biyoloji: RNA\'nın kesişmeyen eşleşme yapıları Catalan türü sayılarla sayılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $C_n$: dengeli diziler = Dyck yolları = ikili ağaçlar = çokgen üçgenlemeleri.\n- $C_n = \\sum C_k C_{n-1-k}$.\n- Yansıma: $C_n = \\binom{2n}{n} - \\binom{2n}{n+1} = \\frac{1}{n+1}\\binom{2n}{n}$.\n\nKarıştırma: $n + 2$ kenarlı çokgen $C_n$ verir, $C_{n+2}$ değil.',
    },
  ],
  gens: [
    // a Catalan number in one of its forms
    (r, lv) => {
      const n = lv === 1 ? r.int(3, 5) : lv === 2 ? r.int(4, 7) : r.int(4, 8);
      const ans = cat(n);
      const base = [comb(2 * n, n), cat(n - 1), cat(n + 1), comb(2 * n, n + 1)];
      if (lv === 3) {
        const m = n + 2;
        return numQ({
          text: `Dışbükey ${m} kenarlı bir çokgen, birbirini kesmeyen köşegenlerle kaç farklı biçimde üçgenlere bölünür?`,
          ans,
          wrong: [cat(m), cat(m - 1), ...base],
          sol: [`$${m}$ kenarlı çokgen: $n + 2 = ${m}$, $n = ${n}$`, `$C_{${n}} = \\frac{1}{${n + 1}}\\binom{${2 * n}}{${n}} = \\frac{${comb(2 * n, n)}}{${n + 1}} = ${ans}$`],
        });
      }
      const forms = lv === 1 ? [`$${n}$ çift parantez kaç farklı dengeli dizi oluşturur?`] : [`$${n}$ düğümlü kaç farklı ikili ağaç vardır? (Her düğümün sol ve sağ çocuğu olabilir.)`, `$${n + 1}$ çarpanlı $x_1 x_2 \\cdots x_{${n + 1}}$ çarpımı sırayı bozmadan kaç farklı biçimde parantezlenir?`];
      return numQ({
        text: r.pick(forms),
        ans,
        wrong: base,
        sol: [`Bu sayı $C_{${n}}$ Catalan sayısıdır.`, `$C_{${n}} = \\frac{1}{${n + 1}}\\binom{${2 * n}}{${n}} = \\frac{${comb(2 * n, n)}}{${n + 1}} = ${ans}$`],
      });
    },
    // lattice paths, with and without the diagonal condition
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 6);
        const b = r.int(2, 5);
        return numQ({
          text: `Izgarada $(0, 0)$ noktasından $(${a}, ${b})$ noktasına yalnız sağa ve yukarı birim adımlarla kaç yol vardır?`,
          ans: comb(a + b, a),
          wrong: [a * b, 2 ** (a + b), comb(a + b, a) - 1, comb(a + b - 1, a), (a + b) * 2],
          sol: [`Yol $${a + b}$ adımdır; $${a}$ tanesi sağa.`, `Sağ adımların yerini seç: $\\binom{${a + b}}{${a}} = ${comb(a + b, a)}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(3, 7);
        const ans = comb(2 * n, n + 1);
        return numQ({
          text: `$(0, 0)$ noktasından $(${n}, ${n})$ noktasına sağa ve yukarı birim adımlarla gidiliyor. Kaç yol en az bir kez $y > x$ bölgesine girer?`,
          ans,
          wrong: [comb(2 * n, n), cat(n), comb(2 * n, n + 2), comb(2 * n, n) - 1],
          sol: [`Kötü yollar $y = x + 1$\'e değer. İlk değmeden sonrasını yansıt.`, `Yansıyan yollar $(${n - 1}, ${n + 1})$\'de biter: $\\binom{${2 * n}}{${n + 1}} = ${ans}$`],
        });
      }
      const b = r.int(2, 5);
      const a = b + r.int(1, 3);
      const ans = comb(a + b, b) - comb(a + b, b - 1);
      return numQ({
        text: `$(0, 0)$ noktasından $(${a}, ${b})$ noktasına sağa ve yukarı birim adımlarla gidiliyor. Yol hiçbir zaman $y > x$ bölgesine girmiyor. Kaç yol vardır?`,
        ans,
        wrong: [comb(a + b, b), comb(a + b, b - 1), cat(b), cat(a), comb(a + b, b) - comb(a + b, b - 2)],
        sol: [`Bütün yollar: $\\binom{${a + b}}{${b}} = ${comb(a + b, b)}$`, `Kötü yolu $y = x + 1$\'e ilk değdiği yerden yansıt: bitiş $(${b - 1}, ${a + 1})$`, `Kötü yollar: $\\binom{${a + b}}{${b - 1}} = ${comb(a + b, b - 1)}$`, `İyi yollar: $${comb(a + b, b)} - ${comb(a + b, b - 1)} = ${ans}$`],
      });
    },
    // recognise a balanced word
    (r, lv) => {
      const n = lv + 2;
      const letters = [...'('.repeat(n), ...')'.repeat(n)];
      let right = '()'.repeat(n);
      for (let g = 0; g < 400; g++) {
        const w = r.shuffle(letters).join('');
        if (valid(w)) {
          right = w;
          break;
        }
      }
      const bad: string[] = [];
      for (let g = 0; g < 400 && bad.length < 4; g++) {
        const w = r.shuffle(letters).join('');
        if (!valid(w) && !bad.includes(w)) bad.push(w);
      }
      let h = 0;
      const heights = [...right].map((c) => (h += c === '(' ? 1 : -1));
      return mcq({
        text: `Hangisi $${n}$ çift parantezden oluşan **dengeli** bir dizidir?`,
        right: `$${right}$`,
        wrong: bad.map((w) => `$${w}$`),
        sol: ['Soldan oku: "(" için $+1$, ")" için $-1$. Ara toplam hiç negatif olmamalı, sonunda $0$ olmalı.', `$${right}$ için ara toplamlar: $${heights.join(', ')}$`, 'Öteki dizilerde bir yerde ara toplam $-1$ olur.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ramsey kuramı
const LETTERS = 'ABCDEFGH';

/** a 2-colouring of K_n: an edge is red when its ends are neighbours on the circle */
function ringColouring(n: number) {
  const red = (i: number, j: number) => {
    const d = Math.abs(i - j);
    return Math.min(d, n - d) === 1;
  };
  let tri = '';
  let triRed = false;
  for (let i = 0; i < n && !tri; i++)
    for (let j = i + 1; j < n && !tri; j++)
      for (let k = j + 1; k < n && !tri; k++)
        if (red(i, j) === red(j, k) && red(j, k) === red(i, k)) {
          tri = LETTERS[i] + LETTERS[j] + LETTERS[k];
          triRed = red(i, j);
        }
  return { red, tri, triRed };
}

/** K_n on a regular polygon: the edges in `reds` are red, all others blue and dashed */
function kn(n: number, reds: string[]) {
  const segs: { s: string; tone: 'err' | 'info'; dash?: boolean }[] = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const e = LETTERS[i] + LETTERS[j];
      segs.push(reds.includes(e) ? { s: e, tone: 'err' } : { s: e, tone: 'info', dash: true });
    }
  return segs;
}

const ramsey: Lesson = {
  id: 'uni-ramsey',
  goal: '$R(3, 3) = 6$ olduğunu ispatlayabilir, Ramsey sayılarının tanımını ve üst sınır bağıntısını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Altı kişilik her toplulukta ya birbirini tanıyan üç kişi ya da birbirini hiç tanımayan üç kişi vardır. Beş kişide bu garanti değildir.\n\nTam bir düzensizlik imkânsızdır: yeterince büyük her yapıda düzenli bir parça bulunur. Ramsey kuramı bu fikri inceler.',
      viz: {
        t: 'geo',
        pts: ngon(6),
        polys: [{ p: 'ABF', fill: 'warn' }],
        segs: kn(6, ['AB', 'AF', 'BC', 'BF', 'CE', 'DE', 'DF']),
        note: 'Kırmızı: tanışır, mavi: tanışmaz. A, B, F birbirini tanıyor.',
      },
    },
    {
      k: 'explain',
      text: '$K_n$: $n$ köşeli, her iki köşesi bir kenarla bağlı **tam çizge**. Kenarları kırmızı ve maviye boya.\n\n$R(3, 3)$: $K_n$\'nin **her** boyamasında tek renkli bir üçgen bulunmasını sağlayan en küçük $n$. Kişiler köşe, "tanışır" kırmızı, "tanışmaz" mavidir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 2], B: [2, 2], C: [2, 0], D: [0, 0] },
        segs: kn(4, ['AB', 'AD', 'BC']),
        note: 'K₄ için bir boyama.',
      },
      rule: '$R(s, t)$: $K_n$\'nin her kırmızı-mavi boyamasında kırmızı $K_s$ ya da mavi $K_t$ bulunmasını sağlayan en küçük $n$.',
    },
    {
      k: 'explain',
      text: '$K_5$ için bir boyama: beşgenin kenarları kırmızı, köşegenler (yıldız) mavi. Kırmızı kenarlar bir beşgen, mavi kenarlar da bir beşgen oluşturur. İkisinde de üçgen yok.\n\nÖyleyse $R(3, 3) > 5$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 3], B: [2.85, 0.93], C: [1.76, -2.43], D: [-1.76, -2.43], E: [-2.85, 0.93] },
        segs: [
          { s: 'AB', tone: 'err' },
          { s: 'BC', tone: 'err' },
          { s: 'CD', tone: 'err' },
          { s: 'DE', tone: 'err' },
          { s: 'EA', tone: 'err' },
          { s: 'AC', tone: 'info', dash: true },
          { s: 'CE', tone: 'info', dash: true },
          { s: 'EB', tone: 'info', dash: true },
          { s: 'BD', tone: 'info', dash: true },
          { s: 'DA', tone: 'info', dash: true },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$K_6$\'da kaç kenar vardır?',
      viz: { t: 'geo', pts: ngon(6), segs: kn(6, []).map((e) => ({ s: e.s, tone: 'dim' as const })) },
      options: ['$15$', '$30$', '$12$', '$6$', '$36$'],
      answer: 0,
      why: 'Her kenar iki köşe seçimidir: $\\binom{6}{2} = 15$. $30 = 6 \\cdot 5$ her kenarı iki kez sayar; $36 = 6^2$ köşeyi kendisiyle de eşler.',
    },
    {
      k: 'example',
      text: '$R(3, 3) \\le 6$: $K_6$\'nın her boyamasında tek renkli üçgen vardır.',
      viz: {
        t: 'geo',
        pts: { V: [0, 0], A: [3.4, 2.6], B: [2, 0], C: [3.4, -2.6], D: [-2, -1.8], E: [-2.4, 0.8] },
        segs: [
          { s: 'VA', tone: 'err' },
          { s: 'VB', tone: 'err' },
          { s: 'VC', tone: 'err' },
          { s: 'VD', tone: 'info', dash: true },
          { s: 'VE', tone: 'info', dash: true },
          { s: 'AB', tone: 'warn', dash: true, label: '?' },
          { s: 'BC', tone: 'warn', dash: true, label: '?' },
          { s: 'AC', tone: 'warn', dash: true, label: '?' },
        ],
      },
      lines: [
        'Bir $v$ köşesi seç. $v$\'den $5$ kenar çıkar.',
        'Güvercin yuvası: $5$ kenarın en az $3$\'ü aynı renktedir. Kırmızı olsun: $va$, $vb$, $vc$.',
        '$ab$, $bc$, $ac$ kenarlarından biri kırmızıysa, o kenar ve $v$ kırmızı bir üçgen yapar.',
        'Hiçbiri kırmızı değilse $abc$ mavi bir üçgendir.',
        'Her durumda tek renkli üçgen var. $R(3, 3) > 5$ ile birlikte: $R(3, 3) = 6$.',
      ],
    },
    {
      k: 'explain',
      text: '**Ramsey teoremi**: her $s, t$ için $R(s, t)$ sonludur. İspat aynı fikri kullanır: bir köşenin kırmızı ve mavi komşularına bak.\n\nBuradan $R(s, t) \\le R(s-1, t) + R(s, t-1)$ çıkar. Başlangıç: $R(2, t) = t$ (tek kırmızı kenar bir $K_2$\'dir).',
      rule: '$R(s, t) \\le R(s - 1, t) + R(s, t - 1)$ ve $R(2, t) = t$. Sonuç: $R(s, t) \\le \\binom{s + t - 2}{s - 1}$.',
      viz: {
        t: 'table',
        head: ['sınır', '$t = 2$', '$t = 3$', '$t = 4$', '$t = 5$'],
        rows: [
          ['$s = 2$', { s: '$2$', tone: 'ok' }, { s: '$3$', tone: 'ok' }, { s: '$4$', tone: 'ok' }, { s: '$5$', tone: 'ok' }],
          ['$s = 3$', { s: '$3$', tone: 'ok' }, { s: '$6$', tone: 'acc' }, { s: '?', tone: 'warn' }, '$15$'],
          ['$s = 4$', { s: '$4$', tone: 'ok' }, { s: '?', tone: 'warn' }, '$20$', '$35$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Sürgü $n$\'yi değiştirir. Boyama kuralı: çember üstünde komşu köşeler kırmızı, ötekiler mavi. Tek renkli üçgen varsa boyanır.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 4, max: 8, value: 5 },
        view: (n) => {
          const { red, tri } = ringColouring(n);
          const pts: Record<string, [number, number]> = {};
          for (let i = 0; i < n; i++) pts[LETTERS[i]] = [Math.round(3 * Math.sin((2 * Math.PI * i) / n) * 100) / 100, Math.round(3 * Math.cos((2 * Math.PI * i) / n) * 100) / 100];
          const segs = [];
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) segs.push({ s: LETTERS[i] + LETTERS[j], tone: red(i, j) ? ('err' as const) : ('info' as const), dash: !red(i, j) });
          return { t: 'geo', pts, segs, polys: tri ? [{ p: tri, fill: 'warn' as const }] : [] };
        },
        caption: (n) => {
          const { tri, triRed } = ringColouring(n);
          return tri ? `$n = ${n}$: ${tri} üçgeni tek renkli (${triRed ? 'kırmızı' : 'mavi'}). $n \\ge 6$ için **her** boyamada böyle bir üçgen vardır.` : `$n = ${n}$: bu boyamada tek renkli üçgen yok. Demek ki $R(3, 3) > ${n}$.`;
        },
      },
    },
    {
      k: 'input',
      text: '$R(2, 4) = 4$ ve $R(3, 3) = 6$. Bağıntı $R(3, 4)$ için hangi üst sınırı verir?',
      answer: 10,
      hints: ['$R(3, 4) \\le R(2, 4) + R(3, 3)$'],
      solution: '$R(3, 4) \\le 4 + 6 = 10$. Gerçek değer $9$\'dur: sınır her zaman keskin değildir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Alt sınır ve üst sınır farklı iş ister. $R(s, t) > n$ için **tek** bir iyi boyama göstermek yeter. $R(s, t) \\le n$ için **her** boyamayı kapsayan bir ispat gerekir.\n\nBu yüzden Ramsey sayıları zordur: $R(4, 4) = 18$ bilinir, ama $R(5, 5)$\'in kesin değeri hâlâ bilinmiyor.',
      viz: {
        t: 'table',
        head: ['', '$R(3, 3) > 5$', '$R(3, 3) \\le 6$'],
        rows: [
          ['ne gerekir', { s: 'tek bir örnek', tone: 'ok' }, { s: 'her boyama', tone: 'warn' }],
          ['nasıl', 'beşgen + yıldız', 'güvercin yuvası'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$R(3, 3) > 5$ olduğunu göstermek için ne yeterlidir?',
      options: ['$K_5$\'in her boyamasında tek renkli üçgen bulmak', '$K_5$\'in $10$ kenarı olduğunu göstermek', '$K_5$\'in tek renkli üçgensiz bir boyamasını göstermek', '$K_6$\'nın tek renkli üçgensiz bir boyamasını bulmak', '$K_5$\'in rastgele bir boyamasını denemek'],
      answer: 2,
      why: '$R(3, 3) > 5$ demek: $K_5$\'in üçgensiz bir boyaması **var**. Tek örnek yeter. $K_6$ için böyle bir boyama yoktur; "her boyamada üçgen" ise tersini, $R \\le 5$\'i söylerdi.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1930',
      who: 'Frank Ramsey',
      text: 'Ramsey bu teoremi bir mantık probleminin yan sonucu olarak 1930\'da yayımladı; aynı yıl genç yaşta öldü.\n\nErdős ve Szekeres 1935\'te teoremi geometriye uyguladı ve kuramı yaygınlaştırdı. Erdős sonra rastgele boyamayla $R(k, k)$ için üstel bir alt sınır buldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Erdős–Szekeres: $n^2 + 1$ farklı sayıdan oluşan her dizide $n + 1$ uzunlukta artan ya da azalan bir alt dizi vardır. Veri analizinde ve sıralama algoritmalarında kullanılır.\n- Erdős\'in rastgele boyama fikri **olasılıksal yöntemi** başlattı: kodlama kuramında iyi kodların varlığı böyle ispatlanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $R(3, 3) = 6$: $K_5$\'te üçgensiz boyama var, $K_6$\'da yok.\n- İspat: bir köşeden çıkan $5$ kenarın $3$\'ü aynı renkte.\n- $R(s, t) \\le R(s-1, t) + R(s, t-1)$.\n\nKarıştırma: alt sınır için bir örnek yeter; üst sınır için her boyama incelenmeli.',
    },
  ],
  gens: [
    // edges, colourings and the pigeonhole step
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(5, 14);
        const e = comb(n, 2);
        return numQ({
          text: `$K_{${n}}$ tam çizgesinde kaç kenar vardır?`,
          ans: e,
          wrong: [n * (n - 1), n * n, comb(n, 3), n - 1, 2 * n],
          sol: [`Her kenar iki köşe seçimidir.`, `$\\binom{${n}}{2} = \\frac{${n} \\cdot ${n - 1}}{2} = ${e}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(3, 5);
        const k = n === 5 ? 2 : r.pick([2, 3]);
        const e = comb(n, 2);
        return numQ({
          text: `$K_{${n}}$ çizgesinin her kenarı $${k}$ renkten biriyle boyanıyor. Kaç farklı boyama vardır?`,
          ans: k ** e,
          wrong: [k ** n, k * e, e ** k, n ** k, k ** (n * n)],
          sol: [`Kenar sayısı: $\\binom{${n}}{2} = ${e}$`, `Her kenar için $${k}$ seçim: $${k}^{${e}} = ${k ** e}$`],
        });
      }
      const n = r.int(6, 20);
      const k = r.pick([2, 3]);
      const ans = Math.ceil((n - 1) / k);
      return numQ({
        text: `$K_{${n}}$ çizgesinin kenarları $${k}$ renge boyanıyor. Bir köşeden çıkan kenarlar arasında aynı renkte **en az** kaç kenar olduğu kesindir?`,
        ans,
        wrong: [Math.floor((n - 1) / k), Math.ceil(n / k) === ans ? ans + 1 : Math.ceil(n / k), n - 1, ans - 1, ans + 2],
        sol: [`Bir köşeden $${n - 1}$ kenar çıkar.`, `Güvercin yuvası: $${k}$ renkten biri en az $\\lceil ${n - 1}/${k} \\rceil$ kez kullanılır.`, `$\\lceil ${n - 1}/${k} \\rceil = ${ans}$`],
      });
    },
    // the upper bound from the recursion
    (r, lv) => {
      if (lv === 1) {
        const t = r.int(3, 12);
        return numQ({
          text: `$R(2, ${t})$ kaçtır? (Kırmızı $K_2$ tek bir kırmızı kenardır.)`,
          ans: t,
          wrong: [t - 1, t + 1, 2 * t, comb(t, 2)],
          sol: [`$K_{${t}}$ içinde bir kenar kırmızıysa kırmızı $K_2$ vardır; yoksa her şey mavidir: mavi $K_{${t}}$.`, `$K_{${t - 1}}$ çizgesinin tamamen mavi boyaması ikisini de içermez.`, `$R(2, ${t}) = ${t}$`],
        });
      }
      const [s, t] = lv === 2 ? [3, r.int(3, 7)] : r.pick([[4, 4], [4, 5], [3, 8], [4, 6], [5, 5], [3, 9], [5, 6]]);
      const ans = comb(s + t - 2, s - 1);
      return numQ({
        text: `$R(2, t) = t$ ve $R(s, t) \\le R(s - 1, t) + R(s, t - 1)$ bağıntısı (eşitlikle) art arda kullanılıyor. $R(${s}, ${t})$ için elde edilen üst sınır kaçtır?`,
        ans,
        wrong: [comb(s + t, s), s * t, comb(s + t - 2, s - 2), s + t, comb(s + t - 1, s - 1)],
        sol: ['Sınır Pascal üçgeni gibi toplanır: $B(s, t) = B(s-1, t) + B(s, t-1)$.', `Çözüm: $B(s, t) = \\binom{s + t - 2}{s - 1}$`, `$\\binom{${s + t - 2}}{${s - 1}} = ${ans}$`],
      });
    },
    // concepts
    (r, lv) => {
      const pool: { q: string; right: string; wrong: string[]; sol: string }[][] = [
        [
          {
            q: '$R(3, 3) = 6$ eşitliği ne söyler?',
            right: '$K_6$\'nın her kırmızı-mavi boyamasında tek renkli üçgen vardır',
            wrong: ['$K_6$\'nın bazı boyamalarında tek renkli üçgen vardır', '$K_6$\'da tam $6$ tane tek renkli üçgen vardır', '$K_5$\'in her boyamasında tek renkli üçgen vardır', '$K_6$\'nın kenarları en az $6$ renge boyanmalıdır'],
            sol: 'Ramsey sayısı "her boyamada" garanti verir. $K_5$\'te üçgensiz boyama vardır; bu yüzden $6$ en küçük değerdir.',
          },
          {
            q: '$R(3, 3) \\le 6$ ispatındaki güvercin yuvası adımı hangisidir?',
            right: 'Bir köşeden çıkan $5$ kenarın en az $3$\'ü aynı renktedir',
            wrong: ['$6$ köşenin en az $3$\'ü aynı renktedir', 'Bir köşeden çıkan $5$ kenarın en az $2$\'si aynı renktedir', 'Her üçgenin en az iki kenarı farklı renktedir', '$15$ kenarın hepsi aynı renktedir'],
            sol: 'Köşeler boyanmaz, kenarlar boyanır. $5$ kenar $2$ renge dağılınca bir renk en az $3$ kez çıkar; $2$ kenar üçgen kurmaya yetmez.',
          },
          {
            q: 'Hangi $K_5$ boyamasında tek renkli üçgen **yoktur**?',
            right: 'Beşgenin kenarları kırmızı, köşegenleri mavi',
            wrong: ['Bütün kenarlar kırmızı', 'Bir köşenin $4$ kenarı kırmızı, öteki kenarlar mavi', 'Beşgenin kenarları ve bir köşegen kırmızı, kalanlar mavi', 'Bir üçgenin kenarları mavi, kalanlar kırmızı'],
            sol: 'Kırmızılar bir beşgen, maviler bir yıldız (o da beşgen) oluşturur; beşgende üçgen yoktur. Öteki boyamaların her birinde bir üçgen tek renklidir.',
          },
        ],
        [
          {
            q: '$R(s, t) > n$ olduğunu göstermek için ne yeterlidir?',
            right: '$K_n$\'nin kırmızı $K_s$ ve mavi $K_t$ içermeyen tek bir boyaması',
            wrong: ['$K_n$\'nin her boyamasında kırmızı $K_s$ bulmak', '$K_{n+1}$ için böyle bir boyama bulmak', '$n$\'nin $s + t$\'den küçük olması', '$K_n$\'de bir kırmızı $K_s$ bulmak'],
            sol: '$R(s, t)$ "her boyamada garanti" için en küçük sayıdır. $K_n$\'de garanti bozuluyorsa, yani kötü bir boyama varsa, $R(s, t) > n$ olur.',
          },
          {
            q: '$R(s, t) \\le n$ olduğunu göstermek için ne gerekir?',
            right: '$K_n$\'nin **her** boyamasında kırmızı $K_s$ ya da mavi $K_t$ olduğunu göstermek',
            wrong: ['$K_n$\'nin tek bir boyamasında kırmızı $K_s$ bulmak', '$K_{n-1}$\'in her boyamasını incelemek', 'Rastgele boyamaların çoğunda $K_s$ bulmak', '$n \\ge s \\cdot t$ olduğunu göstermek'],
            sol: 'Üst sınır bir garantidir: istisnasız her boyama kapsanmalı. Tek örnek ya da "çoğu boyama" yetmez.',
          },
        ],
        [
          {
            q: 'Hangisi bilinen **kesin** bir Ramsey sayısıdır?',
            right: '$R(4, 4) = 18$',
            wrong: ['$R(3, 3) = 5$', '$R(4, 4) = 20$', '$R(3, 4) = 10$', '$R(2, 5) = 6$'],
            sol: '$R(4, 4) = 18$ ve $R(3, 4) = 9$ bilinir. $20$ ve $10$, bağıntının verdiği üst sınırlardır; gerçek değer değildir. $R(2, 5) = 5$.',
          },
          {
            q: 'Erdős–Szekeres teoremine göre $n^2 + 1$ farklı sayıdan oluşan her dizide ne vardır?',
            right: '$n + 1$ uzunlukta artan ya da azalan bir alt dizi',
            wrong: ['$n + 1$ uzunlukta artan bir alt dizi', '$n^2$ uzunlukta monoton bir alt dizi', '$n + 1$ uzunlukta ardışık artan bir blok', '$2n$ uzunlukta azalan bir alt dizi'],
            sol: 'Garanti "artan **ya da** azalan"dır: $n, n-1, \\dots, 1$ dizisinde artan alt dizi kısadır. Alt dizi ardışık olmak zorunda değildir.',
          },
        ],
      ];
      const it = r.pick(pool[lv - 1]);
      return mcq({ text: it.q, right: it.right, wrong: r.shuffle(it.wrong), sol: [it.sol] });
    },
  ],
};

export default [icermeDislama, yineleme, uretecFonksiyon, catalan, ramsey] satisfies Lesson[];

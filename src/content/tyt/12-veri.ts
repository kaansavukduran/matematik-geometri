// TYT · Veri ve istatistik
import type { Lesson, Plot } from '../types';
import { mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
const sorted = (xs: number[]): number[] => [...xs].sort((a, b) => a - b);
function median(xs: number[]): number {
  const s = sorted(xs);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
/** [Q1, ortanca, Q3]: the median of an odd list belongs to neither half */
function quartiles(xs: number[]): [number, number, number] {
  const s = sorted(xs);
  const h = Math.floor(s.length / 2);
  return [median(s.slice(0, h)), median(s), median(s.slice(s.length - h))];
}
/** a list of numbers for a formula */
const list = (xs: number[]): string => xs.map(tex).join(', \\; ');
/** the first n options that are different from each other and from the right one */
function others(right: string, cands: string[], n = 4): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of cands) {
    if (out.length >= n) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}
/** a whole number as a candidate wrong answer, or nothing */
const intOr = (x: number): number[] => (Number.isInteger(x) ? [x] : []);
/** standard deviation with n − 1 */
const sd = (xs: number[]): number => {
  const m = sum(xs) / xs.length;
  return Math.sqrt(sum(xs.map((x) => (x - m) ** 2)) / (xs.length - 1));
};

// ---------------------------------------------------------------- Merkezi eğilim
const merkeziEgilim: Lesson = {
  id: 'tyt-merkezi-egilim',
  goal: 'Aritmetik ortalama, ortanca ve tepe değeri bulabilir; veri eklenip çıkınca ortalamanın değişimini ve ağırlıklı ortalamayı hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Beş kişilik bir firmada aylık maaşlar (bin TL): $25, 27, 28, 30, 140$. Patron "ortalama maaş $50$ bin" diyor.\n\nHesap doğru: $250 \\div 5 = 50$. Ama beş kişiden dördü $30$ bin veya daha az alıyor. Tek bir sayı veriyi ne zaman doğru özetler?`,
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'A', value: 25 }, { label: 'B', value: 27 }, { label: 'C', value: 28 }, { label: 'D', value: 30 }, { label: 'E', value: 140 }], unit: 'bin TL' },
    },
    {
      k: 'explain',
      text: `**Aritmetik ortalama**: verilerin toplamı bölü veri sayısı. $\\bar{x}$ ("x bar" diye okunur) ile gösterilir: $\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n}$.\n\nNeden böyle? Ortalama, toplamı herkese **eşit paylaştırınca** her birine düşen paydır. $2, 6, 4, 8$ pul eşitlenince her grupta $5$ pul olur.`,
      viz: { t: 'dots', groups: [2, 6, 4, 8], perRow: 4, labels: ['2', '6', '4', '8'] },
      rule: '$\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n}$; buradan toplam $= n \\cdot \\bar{x}$.',
    },
    {
      k: 'explain',
      text: `**Ortanca** (medyan): veriyi küçükten büyüğe sırala, tam ortadakini al. Veri sayısı çiftse ortadaki iki değerin ortalamasını al.\n\n**Tepe değer** (mod): en çok tekrar eden değer. Hiçbir değer tekrar etmiyorsa tepe değer yoktur; birden çok tepe değer de olabilir.`,
      viz: {
        t: 'numline',
        min: 0,
        max: 11,
        marks: [
          { x: 2, label: '2' },
          { x: 4, label: '4, 4', tone: 'info' },
          { x: 5.5, label: 'ortanca', tone: 'warn' },
          { x: 7, label: '7' },
          { x: 9, label: '9' },
          { x: 10, label: '10' },
        ],
      },
      rule: 'Ortanca: sıralı verinin ortası (veri sayısı çiftse ortadaki iki değerin ortalaması). Tepe değer: en çok tekrar eden değer.',
    },
    {
      k: 'quiz',
      text: `$2, 9, 4, 9, 6, 12$ verisinin ortancası kaçtır?`,
      options: ['$6,5$', '$7$', '$7,5$', '$9$', '$6$'],
      answer: 2,
      why: `Sırala: $2, 4, 6, 9, 9, 12$. Ortadaki iki değer $6$ ve $9$: $\\frac{6 + 9}{2} = 7{,}5$. $6{,}5$ sıralamadan ortadakileri alır; $7$ ortalamadır; $9$ tepe değerdir.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Öbürlerinden çok uzak bir veriye **aykırı değer** denir. Aykırı değer ortalamayı kendine çeker; ortancayı pek değiştirmez.\n\nSürgüyle son veriyi büyüt: ortalama artar, ortanca yerinde kalır. Gelir gibi uç değerli verilerde ortanca daha doğru bilgi verir.`,
      viz: {
        t: 'dyn',
        param: { label: 'Son veri', min: 20, max: 100, step: 10, value: 20 },
        view: (v) => ({ t: 'chart', kind: 'bar', data: [10, 12, 13, 15, v].map((x, i) => ({ label: 'ABCDE'[i], value: x })) }),
        caption: (v) => `Veri: $10, 12, 13, 15, ${v}$. Ortalama $${tex((50 + v) / 5)}$, ortanca $13$.`,
      },
      rule: 'Aykırı değer ortalamayı kendine çeker, ortancayı pek değiştirmez.',
    },
    {
      k: 'explain',
      text: `$n$ verinin ortalaması $\\bar{x}$ ise toplamı $n \\cdot \\bar{x}$'tir. Veri ekleyip çıkarırken ortalamayla değil, **toplamla** çalış.\n\nOrtalaması $60$ olan $4$ notun toplamı $240$. $80$ eklenince toplam $320$, veri sayısı $5$: yeni ortalama $64$. Eklenen sayı ortalamadan büyükse ortalama artar.`,
      rule: 'Veri eklenip çıkarılınca önce toplamı bul: toplam $= n \\cdot \\bar{x}$.',
    },
    {
      k: 'example',
      text: `$10$ öğrencinin not ortalaması $62$. Bir öğrenci sınıftan ayrılınca kalan $9$ öğrencinin ortalaması $60$ oluyor. Ayrılan öğrencinin notu kaçtır?`,
      lines: [
        `Eski toplam: $10 \\cdot 62 = 620$`,
        `Yeni toplam: $9 \\cdot 60 = 540$`,
        `Ayrılanın notu iki toplamın farkıdır: $620 - 540 = 80$`,
        `Kontrol: $80 > 62$. Ortalamadan büyük bir not çıkınca ortalama düşer; sonuç tutarlı.`,
      ],
    },
    {
      k: 'explain',
      text: `Her verinin önemi aynı değilse **ağırlıklı ortalama** kullanılır: her değeri ağırlığıyla çarp, topla, ağırlıkların toplamına böl.\n\nHaftada $3$ saatlik dersten $80$, $1$ saatlik dersten $40$ aldın: $\\frac{3 \\cdot 80 + 1 \\cdot 40}{3 + 1} = 70$. Düz ortalama $60$ çıkardı; uzun ders daha ağır basar.`,
      viz: {
        t: 'table',
        head: ['Ders', 'Not', 'Ağırlık', 'Not $\\cdot$ ağırlık'],
        rows: [
          ['A', '$80$', '$3$', '$240$'],
          ['B', '$40$', '$1$', '$40$'],
          ['Toplam', '–', '$4$', '$280$'],
        ],
      },
      rule: 'Ağırlıklı ortalama $= \\frac{a_1x_1 + a_2x_2 + \\dots}{a_1 + a_2 + \\dots}$ ($a$: ağırlık)',
    },
    {
      k: 'quiz',
      text: `Bir sınıfta $20$ kızın not ortalaması $75$, $30$ erkeğin not ortalaması $70$'tir. Sınıfın not ortalaması kaçtır?`,
      options: ['$72,5$', '$72$', '$71$', '$73$', '$74$'],
      answer: 1,
      why: `Toplam: $20 \\cdot 75 + 30 \\cdot 70 = 1500 + 2100 = 3600$. Kişi sayısı $50$: $3600 \\div 50 = 72$. $72{,}5$ iki ortalamanın düz ortalamasıdır; grupların büyüklüğünü unutur.`,
    },
    {
      k: 'input',
      text: `$5$ sayının ortalaması $12$. Bu sayılara iki sayı eklenince $7$ sayının ortalaması $14$ oluyor. Eklenen iki sayının toplamı kaçtır?`,
      answer: 38,
      hints: ['Önce eski toplamı bul: $5 \\cdot 12$.', 'Yeni toplam: $7 \\cdot 14 = 98$.'],
      solution: `Eski toplam $60$, yeni toplam $98$. Eklenenlerin toplamı $98 - 60 = 38$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '850 dolayı',
      who: 'el-Kindî',
      text: `Bağdatlı Kindî, şifreli bir metni çözmek için harfleri saymayı önerdi. Metinde en çok geçen işaret, dilde en çok kullanılan harftir.\n\nBugünkü adıyla bu bir **tepe değer** aramasıdır. Veriyi sayarak sonuç çıkarmanın bilinen ilk yazılı örneği sayılır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Lisede yıl sonu başarı puanı, derslerin haftalık saatleriyle ağırlıklandırılmış bir ortalamadır.\n\nHaberlerde "ortanca gelir" kullanılır; çünkü çok zengin birkaç kişi ortalamayı yukarı çeker. Ayakkabı mağazası en çok satılan numarayı, yani tepe değeri, fazla stoklar.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Ortalama: toplam bölü veri sayısı. Ortanca: sıralı verinin ortası. Tepe değer: en sık değer.\n- Veri ekleyip çıkarırken toplamla çalış: toplam $= n \\cdot \\bar{x}$.\n- Ağırlıklı ortalama: değerleri ağırlıklarıyla çarp, ağırlıkların toplamına böl.\n\nKarıştırma: iki grubun ortalamasını birleştirirken grupların büyüklüğünü hesaba kat.`,
    },
  ],
  gens: [
    // mean, median, mode of a list
    (r, lv) => {
      if (lv === 1) {
        const n = r.pick([5, 7]);
        let xs: number[] = [];
        do {
          const m = r.int(6, 18);
          xs = Array.from({ length: n - 1 }, () => r.int(2, 25));
          xs.push(n * m - sum(xs));
        } while (xs[n - 1] < 1 || xs[n - 1] > 30);
        const m = sum(xs) / n;
        return numQ({
          text: `$${list(xs)}$ verisinin aritmetik ortalaması kaçtır?`,
          ans: m,
          wrong: [median(xs), ...intOr(sum(xs) / (n - 1)), xs[(n - 1) / 2]],
          sol: [`Toplam: $${xs.join(' + ')} = ${sum(xs)}$`, `Veri sayısı $${n}$: $${sum(xs)} \\div ${n} = ${m}$`],
        });
      }
      if (lv === 2) {
        const n = r.pick([6, 8]);
        let xs: number[] = [];
        do xs = Array.from({ length: n }, () => r.int(1, 30));
        while (new Set(xs).size < n - 1 || median(xs) === (xs[n / 2 - 1] + xs[n / 2]) / 2);
        const s = sorted(xs);
        const med = median(xs);
        return numQ({
          text: `$${list(xs)}$ verisinin ortancası kaçtır?`,
          ans: med,
          wrong: [(xs[n / 2 - 1] + xs[n / 2]) / 2, s[n / 2 - 1], s[n / 2], Math.round((sum(xs) / n) * 10) / 10],
          sol: [`Küçükten büyüğe sırala: $${list(s)}$`, `Veri sayısı $${n}$, çift. Ortadaki iki değer: $${s[n / 2 - 1]}$ ve $${s[n / 2]}$`, `Ortanca: $\\frac{${s[n / 2 - 1]} + ${s[n / 2]}}{2} = ${tex(med)}$`],
        });
      }
      let xs: number[] = [];
      let t = 0;
      do {
        t = r.int(3, 15);
        const rest = r.shuffle([...Array(20)].map((_, i) => i + 1).filter((v) => v !== t)).slice(0, 4);
        xs = r.shuffle([t, t, t, ...rest]);
      } while (sum(xs) % 7 !== 0);
      const m = sum(xs) / 7;
      const med = median(xs);
      return numQ({
        text: `$${list(xs)}$ verisinin aritmetik ortalaması, ortancası ve tepe değerinin toplamı kaçtır?`,
        ans: m + med + t,
        wrong: [m + xs[3] + t, m + med, 2 * t + m, m + med + 3],
        sol: [`Ortalama: $${sum(xs)} \\div 7 = ${m}$`, `Sırala: $${list(sorted(xs))}$. Ortanca (4. değer): $${med}$`, `Tepe değer: $${t}$ (üç kez geçiyor)`, `Toplam: $${m} + ${med} + ${t} = ${m + med + t}$`],
      });
    },
    // the mean when data is added, removed or corrected
    (r, lv) => {
      if (lv === 1) {
        let n = 0;
        let m = 0;
        let m2 = 0;
        let x = 0;
        do {
          n = r.int(3, 9);
          m = r.int(10, 40);
          m2 = m + r.nz(-3, 4);
          x = (n + 1) * m2 - n * m;
        } while (x < 1 || x > 100);
        return numQ({
          text: `Aritmetik ortalaması $${m}$ olan $${n}$ sayıya $${x}$ sayısı eklenirse yeni ortalama kaç olur?`,
          ans: m2,
          wrong: [...intOr((m + x) / 2), ...intOr((n * m + x) / n), m],
          sol: [`Eski toplam: $${n} \\cdot ${m} = ${n * m}$`, `Yeni toplam: $${n * m} + ${x} = ${n * m + x}$; veri sayısı $${n + 1}$`, `Yeni ortalama: $${n * m + x} \\div ${n + 1} = ${m2}$`],
        });
      }
      if (lv === 2) {
        let n = 0;
        let m = 0;
        let m2 = 0;
        let x = 0;
        do {
          n = r.int(5, 12);
          m = r.int(40, 80);
          m2 = m + r.nz(-4, 4);
          x = n * m - (n - 1) * m2;
        } while (x < 10 || x > 100);
        return numQ({
          text: `$${n}$ öğrencinin not ortalaması $${m}$. Bir öğrenci ayrılınca kalan $${n - 1}$ öğrencinin ortalaması $${m2}$ oluyor. Ayrılan öğrencinin notu kaçtır?`,
          ans: x,
          wrong: [m - m2, n * (m - m2), m + m2 - x === x ? m : m + (m - m2)],
          sol: [`Eski toplam: $${n} \\cdot ${m} = ${n * m}$`, `Yeni toplam: $${n - 1} \\cdot ${m2} = ${(n - 1) * m2}$`, `Ayrılanın notu: $${n * m} - ${(n - 1) * m2} = ${x}$`],
        });
      }
      const n = r.int(5, 12);
      const m = r.int(20, 60);
      const k = r.nz(-3, 3);
      const b = r.int(10, 60);
      const a = b + n * k;
      const ans = m + k;
      return numQ({
        text: `$${n}$ sayının ortalaması $${m}$ olarak hesaplanmış. Sonra bir sayının $${a}$ yerine yanlışlıkla $${b}$ yazıldığı anlaşılmış. Doğru ortalama kaçtır?`,
        ans,
        wrong: [m - k, m + (a - b), m, m + 2 * k],
        sol: [`Yanlış toplam: $${n} \\cdot ${m} = ${n * m}$`, `Doğru toplam: $${n * m} - ${b} + ${a} = ${n * m + a - b}$`, `Doğru ortalama: $${n * m + a - b} \\div ${n} = ${ans}$`],
      });
    },
    // weighted mean
    (r, lv) => {
      if (lv === 1) {
        let n1 = 0;
        let n2 = 0;
        let m1 = 0;
        let m2 = 0;
        do {
          n1 = r.int(5, 30);
          n2 = r.int(5, 30);
          m1 = r.int(50, 90);
          m2 = r.int(50, 90);
        } while ((n1 * m1 + n2 * m2) % (n1 + n2) !== 0 || n1 === n2 || m1 === m2);
        const M = (n1 * m1 + n2 * m2) / (n1 + n2);
        return numQ({
          text: `Bir okulda A şubesindeki $${n1}$ öğrencinin not ortalaması $${m1}$, B şubesindeki $${n2}$ öğrencinin not ortalaması ise $${m2}$. İki şubenin birlikte not ortalaması kaçtır?`,
          ans: M,
          wrong: [(m1 + m2) / 2, ...intOr((n2 * m1 + n1 * m2) / (n1 + n2)), M + 1],
          sol: [`Toplam puan: $${n1} \\cdot ${m1} + ${n2} \\cdot ${m2} = ${n1 * m1 + n2 * m2}$`, `Öğrenci sayısı: $${n1 + n2}$`, `Ortalama: $${n1 * m1 + n2 * m2} \\div ${n1 + n2} = ${M}$`],
        });
      }
      if (lv === 2) {
        const names = r.shuffle(['Matematik', 'Fizik', 'Kimya', 'Türkçe', 'Tarih', 'Biyoloji']).slice(0, 3);
        let h: number[] = [];
        let g: number[] = [];
        do {
          h = [r.int(1, 6), r.int(1, 6), r.int(1, 6)];
          g = [r.int(8, 20) * 5, r.int(8, 20) * 5, r.int(8, 20) * 5];
        } while (sum(h.map((x, i) => x * g[i])) % sum(h) !== 0 || new Set(h).size < 2);
        const M = sum(h.map((x, i) => x * g[i])) / sum(h);
        return numQ({
          text: `Bir öğrencinin notları ve derslerin haftalık saatleri: ${names.map((s, i) => `${s} $${g[i]}$ (haftada $${h[i]}$ saat)`).join(', ')}. Saatlere göre ağırlıklı ortalaması kaçtır?`,
          ans: M,
          wrong: [Math.round((sum(g) / 3) * 10) / 10, ...intOr(sum(h.map((x, i) => x * g[i])) / 3), M + 5],
          sol: [`Not $\\cdot$ saat: $${h.map((x, i) => `${g[i]} \\cdot ${x}`).join(' + ')} = ${sum(h.map((x, i) => x * g[i]))}$`, `Saatlerin toplamı: $${sum(h)}$`, `Ağırlıklı ortalama: $${sum(h.map((x, i) => x * g[i]))} \\div ${sum(h)} = ${M}$`],
        });
      }
      let n1 = 0;
      let n2 = 0;
      let m1 = 0;
      let m2 = 0;
      let M = 0;
      do {
        n1 = r.int(4, 30);
        n2 = r.int(4, 30);
        m1 = r.int(60, 95);
        m2 = r.int(40, 75);
        M = (n1 * m1 + n2 * m2) / (n1 + n2);
      } while (!Number.isInteger(M) || n1 === n2 || m1 <= m2 || M === m1 || M === m2);
      return numQ({
        text: `Bir sınıfta $${n1}$ kızın not ortalaması $${m1}$, erkeklerin not ortalaması ise $${m2}$. Sınıfın ortalaması $${M}$ ise sınıfta kaç erkek vardır?`,
        ans: n2,
        wrong: [n1, n1 + n2, ...intOr((n1 * (M - m2)) / (m1 - M))],
        sol: [
          `Erkek sayısı $e$ olsun. Kızların toplamı ortalamanın $${m1 - M}$ üstünde: $${n1} \\cdot ${m1 - M} = ${n1 * (m1 - M)}$ puan fazla.`,
          `Erkeklerin her biri ortalamanın $${M - m2}$ altında; fazlalığı bunlar kapatır.`,
          `$e \\cdot ${M - m2} = ${n1 * (m1 - M)}$, yani $e = ${n2}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yayılım
const yayilim: Lesson = {
  id: 'tyt-yayilim',
  goal: 'Açıklığı, çeyrekleri, çeyrekler açıklığını ve standart sapmayı hesaplayıp yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `İki okçu beşer atış yapıyor. Ali: $7, 8, 8, 8, 9$. Ece: $4, 6, 8, 10, 12$. İkisinin de ortalaması $8$.\n\nAma Ali'nin atışları birbirine yakın, Ece'ninkiler dağınık. Ortalama bu farkı göstermez. Verinin ne kadar **yayıldığını** ölçen sayılar gerekir.`,
      viz: {
        t: 'plot',
        x: [3, 13],
        y: [0, 3],
        tick: 1,
        pts: [
          ...[7, 8, 9].map((x) => ({ x, y: 2, tone: 'ok' as const })),
          ...[4, 6, 8, 10, 12].map((x) => ({ x, y: 1, tone: 'info' as const })),
          { x: 7, y: 2, label: 'Ali', tone: 'ok' },
          { x: 4, y: 1, label: 'Ece', tone: 'info' },
        ],
        xLabel: 'puan',
      },
    },
    {
      k: 'explain',
      text: `**Açıklık**: en büyük değer eksi en küçük değer. Ali için $9 - 7 = 2$, Ece için $12 - 4 = 8$.\n\nAçıklık hızlı hesaplanır ama yalnız iki uca bakar. Tek bir aykırı değer açıklığı çok büyütür.`,
      rule: 'Açıklık: en büyük değer eksi en küçük değer.',
    },
    {
      k: 'explain',
      text: `Veriyi sırala, ortancayla ikiye böl. Alt yarının ortancası **alt çeyrek** ($Q_1$), üst yarının ortancası **üst çeyrek** ($Q_3$) olur. Veri sayısı tekse ortanca iki yarıya da katılmaz.\n\n**Çeyrekler açıklığı** $Q_3 - Q_1$'dir. Verinin ortadaki yarısı bu aralıktadır; uç değerlerden etkilenmez.`,
      viz: {
        t: 'numline',
        min: 0,
        max: 13,
        ranges: [{ from: 3, to: 9, tone: 'info' }],
        marks: [
          { x: 1, label: '1' },
          { x: 3, label: 'Q₁ = 3', tone: 'info' },
          { x: 4, label: '4' },
          { x: 6, label: 'ortanca', tone: 'warn' },
          { x: 7, label: '7' },
          { x: 9, label: 'Q₃ = 9', tone: 'info' },
          { x: 12, label: '12' },
        ],
      },
      rule: '$Q_1$: alt yarının ortancası. $Q_3$: üst yarının ortancası. Çeyrekler açıklığı $= Q_3 - Q_1$.',
    },
    {
      k: 'quiz',
      text: `$2, 4, 5, 7, 8, 10, 11, 13$ verisinin çeyrekler açıklığı kaçtır?`,
      options: ['$11$', '$6$', '$5$', '$7$', '$4,5$'],
      answer: 1,
      why: `Alt yarı $2, 4, 5, 7$: $Q_1 = 4{,}5$. Üst yarı $8, 10, 11, 13$: $Q_3 = 10{,}5$. Fark $10{,}5 - 4{,}5 = 6$. $11$ açıklıktır; $4{,}5$ ise yalnız $Q_1$.`,
    },
    {
      k: 'explain',
      text: `Bir verinin ortalamadan farkına **sapma** denir: $x - \\bar{x}$. Ece'nin sapmaları: $-4, -2, 0, 2, 4$.\n\nSapmaların toplamı hep $0$'dır; çünkü ortalama, fazlalıkların eksikleri tam kapattığı noktadır. Bu yüzden sapmaların **karesi** alınır; kare negatif olmaz.`,
      rule: 'Sapma $= x - \\bar{x}$. Sapmaların toplamı her zaman $0$\'dır.',
    },
    {
      k: 'example',
      text: `$6, 6, 8, 10, 10$ verisinin standart sapmasını bul.`,
      lines: [
        `Ortalama: $\\frac{40}{5} = 8$`,
        `Sapmalar: $-2, -2, 0, 2, 2$`,
        `Kareleri: $4, 4, 0, 4, 4$. Toplamları $16$.`,
        `Veri sayısının bir eksiğine böl: $\\frac{16}{5 - 1} = 4$. Bu sayıya **varyans** denir.`,
        `**Standart sapma**, varyansın kareköküdür: $\\sqrt{4} = 2$`,
      ],
    },
    {
      k: 'explain',
      text: `Örnekteki adımların formülü:\n\n$$s = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n - 1}}$$\n\n$\\sum$ "toplam" diye okunur. Lise ders kitaplarında $n - 1$'e bölünür. $s$ küçükse veriler ortalamaya yakın, büyükse dağınıktır. Sürgüyle verileri aç: $s$ büyür.`,
      viz: {
        t: 'dyn',
        param: { label: 'Uzaklık', min: 0, max: 4, value: 2 },
        view: (v) => ({ t: 'numline', min: 0, max: 16, labelEvery: 2, marks: [{ x: 8 - v, label: `${8 - v}`, tone: 'info' }, { x: 8, label: '8', tone: 'warn' }, { x: 8 + v, label: `${8 + v}`, tone: 'info' }] }),
        caption: (v) => `Veri: $${8 - v}, 8, ${8 + v}$. $s = \\sqrt{\\frac{${v * v} + 0 + ${v * v}}{2}} = ${v}$`,
      },
      rule: '$s = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n - 1}}$ ve varyans $= s^2$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Her veriye aynı sayı eklenirse veriler birlikte kayar; aralarındaki uzaklık değişmez. Standart sapma aynı kalır.\n\nHer veri $k$ ile çarpılırsa sapmalar da $k$ katına çıkar; standart sapma $|k|$ katına çıkar. Varyans ile karıştırma: varyans $s^2$'dir.`,
      rule: 'Her veriye sabit eklemek $s$\'yi değiştirmez. Her veriyi $k$ ile çarpmak $s$\'yi $|k|$ katına çıkarır.',
    },
    {
      k: 'quiz',
      text: `Standart sapması $4$ olan bir veri grubunda her veri $3$ ile çarpılıp sonuca $2$ ekleniyor. Yeni veri grubunun standart sapması kaçtır?`,
      options: ['$14$', '$4$', '$36$', '$12$', '$6$'],
      answer: 3,
      why: `Eklenen $2$ yayılmayı değiştirmez. $3$ ile çarpmak her sapmayı $3$ katına çıkarır: $4 \\cdot 3 = 12$. $14$, eklenen $2$'yi de sayar; $36$ varyansla karıştırır.`,
    },
    {
      k: 'input',
      text: `$5, 5, 5, 13$ verisinin standart sapması kaçtır?`,
      answer: 4,
      hints: ['Ortalama: $\\frac{28}{4} = 7$. Sapmaları yaz.', 'Sapmalar $-2, -2, -2, 6$. Karelerini topla ve $n - 1 = 3$\'e böl.'],
      solution: `Kareler: $4 + 4 + 4 + 36 = 48$. $\\frac{48}{3} = 16$. $s = \\sqrt{16} = 4$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1893 – 1894',
      who: 'Karl Pearson',
      text: `Ortalama, verinin merkezini söyler ama yayılmasını söylemez. Londra'da çalışan Pearson, yayılmayı ölçen sayıya **standart sapma** adını verdi.\n\nİki sınıfın ortalaması aynı olabilir: birinde notlar birbirine yakın, diğerinde dağınıktır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bir fabrika her şişeye $500$ mL koymak ister. Dolum miktarlarının standart sapması büyürse makine ayara alınır.\n\nSınavlarda ham puanlar, ortalama ve standart sapma kullanılarak standart puana çevrilir. Böylece farklı oturumların puanları karşılaştırılabilir.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Açıklık: en büyük eksi en küçük. Çeyrekler açıklığı: $Q_3 - Q_1$.\n- Standart sapma: sapmaların karelerini topla, $n - 1$'e böl, karekök al.\n- Sabit eklemek $s$'yi değiştirmez; $k$ ile çarpmak $|k|$ katına çıkarır.\n\nKarıştırma: varyans $s^2$, standart sapma $s$.`,
    },
  ],
  gens: [
    // range and quartiles
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(6, 9);
        const xs = Array.from({ length: n }, () => r.int(1, 60));
        const R = Math.max(...xs) - Math.min(...xs);
        const [q1, , q3] = quartiles(xs);
        return numQ({
          text: `$${list(xs)}$ verisinin açıklığı kaçtır?`,
          ans: R,
          wrong: [Math.abs(xs[n - 1] - xs[0]), Math.max(...xs), ...intOr(q3 - q1), sorted(xs)[n - 1] - sorted(xs)[1]],
          sol: [`En büyük değer $${Math.max(...xs)}$, en küçük değer $${Math.min(...xs)}$`, `Açıklık: $${Math.max(...xs)} - ${Math.min(...xs)} = ${R}$`],
        });
      }
      if (lv === 2) {
        let xs: number[] = [];
        do xs = Array.from({ length: 8 }, () => r.int(1, 40));
        while (new Set(xs).size < 8);
        const s = sorted(xs);
        const [q1, med, q3] = quartiles(xs);
        const askLow = r.bool();
        return numQ({
          text: `$${list(xs)}$ verisinin ${askLow ? 'alt' : 'üst'} çeyreği ($${askLow ? 'Q_1' : 'Q_3'}$) kaçtır?`,
          ans: askLow ? q1 : q3,
          wrong: [askLow ? q3 : q1, med, askLow ? s[1] : s[6], askLow ? s[2] : s[5]],
          sol: [`Sırala: $${list(s)}$`, `Alt yarı: $${list(s.slice(0, 4))}$, üst yarı: $${list(s.slice(4))}$`, askLow ? `$Q_1 = \\frac{${s[1]} + ${s[2]}}{2} = ${tex(q1)}$` : `$Q_3 = \\frac{${s[5]} + ${s[6]}}{2} = ${tex(q3)}$`],
        });
      }
      const n = r.pick([7, 9]);
      let xs: number[] = [];
      do xs = Array.from({ length: n }, () => r.int(1, 50));
      while (new Set(xs).size < n);
      const s = sorted(xs);
      const [q1, , q3] = quartiles(xs);
      const h = (n + 1) / 2;
      const wq1 = median(s.slice(0, h));
      const wq3 = median(s.slice(h - 1));
      return numQ({
        text: `$${list(xs)}$ verisinin çeyrekler açıklığı kaçtır?`,
        ans: q3 - q1,
        wrong: [wq3 - wq1, s[n - 1] - s[0], q3, q3 - median(s)],
        sol: [
          `Sırala: $${list(s)}$. Ortanca: $${median(s)}$ (yarılara katılmaz)`,
          `Alt yarı: $${list(s.slice(0, (n - 1) / 2))}$, yani $Q_1 = ${tex(q1)}$`,
          `Üst yarı: $${list(s.slice((n + 1) / 2))}$, yani $Q_3 = ${tex(q3)}$`,
          `Çeyrekler açıklığı: $${tex(q3)} - ${tex(q1)} = ${tex(q3 - q1)}$`,
        ],
      });
    },
    // standard deviation
    (r, lv) => {
      if (lv === 3) {
        const a = r.pick([2, 3, 4, 5, -2, -3]);
        const b = r.nz(-9, 9);
        const s = r.int(1, 6);
        const askVar = r.bool();
        const ans = askVar ? a * a * s * s : Math.abs(a) * s;
        const what = askVar ? 'varyansı' : 'standart sapması';
        return numQ({
          text: `Standart sapması $${s}$ olan bir veri grubundaki her veri $${tex(a)}$ ile çarpılıp sonuca $${tex(b)}$ ekleniyor. Yeni veri grubunun ${what} kaçtır?`,
          ans,
          wrong: askVar ? [a * a * s, Math.abs(a) * s, (Math.abs(a) * s + b) ** 2, a * a * s * s + b] : [Math.abs(a) * s + b, s + b, a * a * s, s],
          sol: [
            `Her veriye $${tex(b)}$ eklemek yayılmayı değiştirmez.`,
            `$${tex(a)}$ ile çarpmak her sapmayı $${tex(a)}$ katına çıkarır; standart sapma $|${tex(a)}| = ${Math.abs(a)}$ katına çıkar: $${Math.abs(a) * s}$`,
            ...(askVar ? [`Varyans standart sapmanın karesidir: $${Math.abs(a) * s}^2 = ${ans}$`] : []),
          ],
        });
      }
      const pats = lv === 1 ? [[-1, 0, 1]] : [[-1, -1, 0, 1, 1], [-4, -1, -1, 3, 3], [-2, -2, -2, 6]];
      const pat = r.pick(pats);
      const k = r.int(1, lv === 1 ? 6 : 3);
      const c = r.int(lv === 1 ? 6 : 10, 30);
      const xs = r.shuffle(pat.map((d) => c + k * d));
      const n = xs.length;
      const ss = sum(pat.map((d) => (k * d) ** 2));
      const s = Math.sqrt(ss / (n - 1));
      return numQ({
        text: `$${list(xs)}$ verisinin standart sapması kaçtır?`,
        ans: s,
        wrong: [ss / (n - 1), ...intOr(Math.sqrt(ss / n)), ss, Math.max(...xs) - Math.min(...xs)],
        sol: [
          `Ortalama: $${sum(xs)} \\div ${n} = ${c}$`,
          `Sapmalar: $${list(sorted(xs).map((x) => x - c))}$`,
          `Karelerin toplamı: $${ss}$`,
          `$n - 1 = ${n - 1}$ ile böl: varyans $= ${ss / (n - 1)}$`,
          `$s = \\sqrt{${ss / (n - 1)}} = ${s}$`,
        ],
      });
    },
    // which data set is spread more?
    (r, lv) => {
      const fmt = (xs: number[]) => `$${xs.join(', \\; ')}$`;
      let sets: number[][] = [];
      let ok = false;
      const askMin = lv === 3;
      while (!ok) {
        if (lv === 1) {
          const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5);
          sets = ds.map((d) => {
            const c = r.int(10, 40);
            return [c - d, c, c + d];
          });
        } else {
          sets = Array.from({ length: 5 }, () => {
            const c = r.int(10, 40);
            const spread = r.int(1, 8);
            return sorted(Array.from({ length: 4 }, () => c + r.int(-spread, spread)));
          });
          if (lv === 3) {
            // a set of large numbers with a small spread: big numbers do not mean a big spread
            const c = r.int(100, 200);
            sets[0] = [c, c + 1, c + 1, c + 2];
          }
        }
        const s = sets.map(sd);
        const best = askMin ? Math.min(...s) : Math.max(...s);
        ok = s.filter((v) => Math.abs(v - best) < 0.05).length === 1 && new Set(sets.map(fmt)).size === 5;
      }
      const s = sets.map(sd);
      const bi = s.indexOf(askMin ? Math.min(...s) : Math.max(...s));
      const right = fmt(sets[bi]);
      return mcq({
        text: `Aşağıdaki veri gruplarından hangisinin standart sapması en ${askMin ? 'küçüktür' : 'büyüktür'}?`,
        right,
        wrong: others(right, sets.map(fmt)),
        sol: [
          `Standart sapma, verilerin ortalamadan ne kadar uzak olduğunu ölçer; sayıların büyüklüğünü değil.`,
          `Her grubun ortalamasını bul ve verilerin ona uzaklığına bak.`,
          `${askMin ? 'En toplu' : 'En dağınık'} grup: ${right} ($s \\approx ${tex(Math.round(s[bi] * 100) / 100)}$)`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Histogram ve kutu grafiği
/** a box plot drawn with segments: [en küçük, Q1, ortanca, Q3, en büyük] at height y */
function boxSegs(f: number[], y: number, tone: 'acc' | 'info' | 'ok' = 'acc'): NonNullable<Plot['segs']> {
  const [a, q1, m, q3, b] = f;
  const lo = y - 0.4;
  const hi = y + 0.4;
  return [
    { a: [q1, lo], b: [q3, lo], tone },
    { a: [q1, hi], b: [q3, hi], tone },
    { a: [q1, lo], b: [q1, hi], tone },
    { a: [q3, lo], b: [q3, hi], tone },
    { a: [m, lo], b: [m, hi], tone: 'warn' },
    { a: [a, y], b: [q1, y], tone },
    { a: [q3, y], b: [b, y], tone },
    { a: [a, y - 0.2], b: [a, y + 0.2], tone },
    { a: [b, y - 0.2], b: [b, y + 0.2], tone },
  ];
}
/** one box plot with its five numbers written above it */
function boxPlot(f: number[]): Plot {
  const pad = Math.max(5, Math.round((f[4] - f[0]) / 8));
  return {
    t: 'plot',
    x: [f[0] - pad, f[4] + pad],
    y: [0, 2.5],
    segs: boxSegs(f, 1),
    pts: f.map((v, i) => ({ x: v, y: i === 0 || i === 4 ? 1 : 1.4, label: `${v}`, tone: i === 2 ? ('warn' as const) : ('info' as const) })),
  };
}
/** the histogram of the heights in the lesson: a step function with a coloured area */
const heights = (x: number): number => (x < 150 || x >= 190 ? 0 : x < 160 ? 6 : x < 170 ? 11 : x < 180 ? 9 : 4);

const veriGrafik: Lesson = {
  id: 'tyt-veri-grafik',
  goal: 'Histogram kurup okuyabilir, kutu grafiğini yorumlayabilir ve bir veri için uygun grafiği seçebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir sınıftaki $30$ öğrencinin boyları tek tek yazılmış: $152, 167, 158, 171, 183, \\dots$\n\nOtuz sayıyı okuyarak "boylar nasıl dağılmış, çoğu hangi aralıkta?" sorusunu yanıtlamak zordur. Veriyi gruplara ayırıp çizmek gerekir.`,
    },
    {
      k: 'explain',
      text: `**Histogram**, sayısal veriyi eşit genişlikte gruplara ayırır ve her grubun **sıklığını** (o gruba kaç veri düştüğünü) sütunla gösterir. Gruplar arasında boşluk olmadığı için sütunlar bitişiktir.\n\n**Grup genişliği**: açıklığı grup sayısına böl; bölümden büyük en küçük doğal sayıyı al.`,
      viz: { t: 'plot', x: [145, 195], y: [0, 12], fns: [{ f: heights, label: 'sıklık' }], area: { f: heights, from: 150, to: 190 }, vlines: [160, 170, 180], tick: 10, xLabel: 'boy (cm)', yLabel: 'öğrenci' },
      rule: 'Grup genişliği: açıklık ÷ grup sayısı; bölümden büyük en küçük doğal sayı alınır.',
    },
    {
      k: 'input',
      text: `Bir veri grubunda en küçük değer $23$, en büyük değer $71$'dir. Veri $5$ gruba ayrılacak. Grup genişliği kaç olmalıdır?`,
      answer: 10,
      hints: ['Önce açıklığı bul: $71 - 23$.', '$48 \\div 5 = 9{,}6$. Bundan büyük en küçük doğal sayı hangisi?'],
      solution: `Açıklık $48$. $48 \\div 5 = 9{,}6$; bundan büyük en küçük doğal sayı $10$. Gruplar $23$–$32$, $33$–$42$, $43$–$52$, $53$–$62$, $63$–$72$ olur; $71$ son gruba düşer.`,
    },
    {
      k: 'quiz',
      text: `Grafik $30$ öğrencinin boylarını gösteriyor. Boyu $160$ cm veya daha uzun olan kaç öğrenci vardır?`,
      viz: { t: 'chart', kind: 'bar', data: [{ label: '150–159', value: 6 }, { label: '160–169', value: 11 }, { label: '170–179', value: 9 }, { label: '180–189', value: 4 }], title: 'Boy (cm)' },
      options: ['$24$', '$13$', '$11$', '$30$', '$20$'],
      answer: 0,
      why: `$160$–$169$, $170$–$179$ ve $180$–$189$ gruplarını topla: $11 + 9 + 4 = 24$. $13$ yalnız $170$ ve üstünü sayar; $11$ yalnız bir grubu alır.`,
    },
    {
      k: 'explain',
      text: `**Kutu grafiği** veriyi beş sayıyla özetler: en küçük, $Q_1$, ortanca, $Q_3$, en büyük.\n\nKutu $Q_1$'den $Q_3$'e uzanır; içindeki çizgi ortancadır. Kutudan uçlara giden çizgilere **bıyık** denir. Sürgüyle en büyük değeri değiştir: yalnız sağ bıyık uzar, kutu yerinde kalır.`,
      viz: {
        t: 'dyn',
        param: { label: 'En büyük', min: 70, max: 120, step: 10, value: 80 },
        view: (v) => ({ ...boxPlot([20, 35, 45, 60, v]), x: [10, 130] }),
        caption: (v) => `Açıklık $${v - 20}$, çeyrekler açıklığı $60 - 35 = 25$`,
      },
      rule: 'Kutu grafiği: en küçük, $Q_1$, ortanca, $Q_3$, en büyük. Kutunun uzunluğu çeyrekler açıklığıdır.',
    },
    {
      k: 'example',
      text: `Kutu grafiğine göre veri hakkında ne söylenebilir?`,
      viz: boxPlot([20, 35, 45, 60, 80]),
      lines: [
        `Açıklık: $80 - 20 = 60$`,
        `Çeyrekler açıklığı: $60 - 35 = 25$`,
        `Verilerin yaklaşık yarısı $35$ ile $60$ arasındadır (kutunun içi).`,
        `Verilerin yaklaşık dörtte biri $60$'tan büyüktür (sağ bıyık).`,
        `Ortanca kutunun soluna yakın: $45 - 35 = 10$, $60 - 45 = 15$. Kutunun sağ yarısı daha dağınık.`,
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Kutu grafiği **ortalamayı göstermez**; kutunun içindeki çizgi ortancadır.\n\nUzun bıyık "çok veri" demek değildir. Her bıyıkta ve kutunun her yarısında verilerin yaklaşık dörtte biri bulunur. Uzun parça, o çeyreğin daha **dağınık** olduğunu gösterir.`,
    },
    {
      k: 'quiz',
      text: `Üstteki kutu A sınıfının, alttaki kutu B sınıfının notlarını gösteriyor. Hangisi doğrudur?`,
      viz: {
        t: 'plot',
        x: [25, 85],
        y: [0, 4],
        segs: [...boxSegs([30, 50, 55, 60, 70], 3), ...boxSegs([40, 45, 60, 75, 80], 1, 'info')],
        pts: [
          { x: 30, y: 3, label: 'A: 30', tone: 'acc' },
          { x: 70, y: 3, label: '70', tone: 'acc' },
          { x: 40, y: 1, label: 'B: 40', tone: 'info' },
          { x: 80, y: 1, label: '80', tone: 'info' },
        ],
        tick: 5,
      },
      options: ['A sınıfının ortancası daha büyüktür.', 'B sınıfının çeyrekler açıklığı daha büyüktür.', 'A sınıfının açıklığı daha küçüktür.', 'B sınıfının ortalaması $60$\'tır.', 'İki sınıfın en düşük notu aynıdır.'],
      answer: 1,
      why: `Kutunun uzunluğu çeyrekler açıklığıdır: A için $60 - 50 = 10$, B için $75 - 45 = 30$. Açıklıklar eşittir ($40$). Ortancalar $55$ ve $60$. Kutu grafiği ortalamayı göstermez.`,
    },
    {
      k: 'explain',
      text: `Grafiği verinin türüne ve sorulan soruya göre seç. Adlarla gruplanan veri (meyve, renk) için sütun veya daire grafiği; ölçülen sayılar (boy, süre) için histogram veya kutu grafiği uygundur. Zamanla değişim çizgi grafiğiyle izlenir.`,
      viz: {
        t: 'table',
        head: ['Grafik', 'Ne için?'],
        rows: [
          ['Sütun', 'Kategorileri karşılaştırmak'],
          ['Daire', 'Bütünün parçalarını göstermek'],
          ['Çizgi', 'Zamanla değişimi izlemek'],
          ['Histogram', 'Sayısal verinin dağılımı'],
          ['Kutu', 'Yayılımı karşılaştırmak'],
        ],
      },
      rule: 'Kategori → sütun; bütünün parçaları → daire; zaman → çizgi; sayısal dağılım → histogram; yayılım karşılaştırması → kutu.',
    },
    {
      k: 'quiz',
      text: `Bir öğrenci $40$ gün boyunca okula gidiş süresini (dakika) kaydetti. Sürelerin hangi aralıklarda yoğunlaştığını görmek için en uygun grafik hangisidir?`,
      options: ['Daire grafiği', 'Çizgi grafiği', 'Sütun grafiği', 'Histogram', 'Resim grafiği'],
      answer: 3,
      why: `Süre ölçülen bir sayıdır. Hangi aralıkta yoğunlaştığını görmek için veriyi gruplayıp sıklıklarına bakarsın: histogram. Daire grafiği bütünün parçaları, çizgi grafiği zamanla değişim içindir.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1977',
      who: 'John Tukey',
      text: `Tukey, bir veri grubunu beş sayıyla özetledi: en küçük, alt çeyrek, ortanca, üst çeyrek, en büyük. Bunları bir kutu ve iki çizgiyle çizdi.\n\nAmacı, hesaba girişmeden önce veriye hızlıca bakmaktı. "Bit" sözünü de ilk kullanan odur.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bir sağlık ocağı, aşı olanların yaşlarını histogramla gösterebilir: hangi yaş grubunda yoğunluk olduğu hemen görülür.\n\nİklim çalışmalarında bir ayın sıcaklıkları yıllara göre kutu grafikleriyle yan yana konur. Okullar da iki şubenin sınav sonuçlarını böyle karşılaştırır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Histogram: sayısal veriyi eşit gruplara ayırır; sütunlar bitişiktir.\n- Grup genişliği: açıklık ÷ grup sayısı; bölümden büyük en küçük doğal sayı.\n- Kutu grafiği: en küçük, $Q_1$, ortanca, $Q_3$, en büyük.\n\nKarıştırma: kutudaki çizgi ortalama değil, ortancadır.`,
    },
  ],
  gens: [
    // group width, number of groups, reading a histogram
    (r, lv) => {
      if (lv === 1) {
        let a = 0;
        let b = 0;
        let k = 0;
        do {
          a = r.int(10, 60);
          b = a + r.int(20, 90);
          k = r.int(4, 8);
        } while ((b - a) % k === 0);
        const R = b - a;
        const w = Math.floor(R / k) + 1;
        return numQ({
          text: `Bir veri grubunda en küçük değer $${a}$, en büyük değer $${b}$. Veri $${k}$ gruba ayrılacak. Grup genişliği kaç olmalıdır?`,
          ans: w,
          wrong: [Math.floor(R / k), R, k, Math.floor(b / k) + 1],
          sol: [`Açıklık: $${b} - ${a} = ${R}$`, `$${R} \\div ${k} = ${tex(Math.round((R / k) * 100) / 100)}$`, `Bölümden büyük en küçük doğal sayı: $${w}$`],
        });
      }
      if (lv === 2) {
        let a = 0;
        let b = 0;
        let w = 0;
        do {
          a = r.int(10, 60);
          b = a + r.int(20, 90);
          w = r.int(5, 15);
        } while ((b - a) % w === 0 || (b - a) / w > 12);
        const R = b - a;
        const k = Math.floor(R / w) + 1;
        return numQ({
          text: `En küçük değeri $${a}$, en büyük değeri $${b}$ olan bir veri, genişliği $${w}$ olan gruplara ayrılıyor. İlk grup $${a}$ ile başlıyor. Kaç grup oluşur?`,
          ans: k,
          wrong: [k - 1, k + 1, w, ...[Math.round(R / w)].filter((x) => x !== k)],
          sol: [`Açıklık: $${b} - ${a} = ${R}$`, `$${R} \\div ${w} = ${tex(Math.round((R / w) * 100) / 100)}$; $${k - 1}$ grup yetmez, çünkü $${k - 1} \\cdot ${w} = ${(k - 1) * w}$ açıklığı kapsamaz.`, `$${k}$ grup gerekir: $${k} \\cdot ${w} = ${k * w} > ${R}$`],
        });
      }
      const T = r.pick([20, 25, 50]);
      const w = r.pick([5, 10]);
      const a0 = r.int(2, 8) * 10;
      let f: number[] = [];
      do f = Array.from({ length: 5 }, () => r.int(1, T / 2));
      while (sum(f) !== T);
      const j = r.int(2, 4);
      const cnt = sum(f.slice(0, j));
      const pct = (cnt * 100) / T;
      const cut = a0 + j * w;
      return numQ({
        text: `Histogram $${T}$ verinin dağılımını gösteriyor. Verilerin yüzde kaçı $${cut}$ sayısından küçüktür?`,
        viz: { t: 'chart', kind: 'bar', data: f.map((v, i) => ({ label: `${a0 + i * w}–${a0 + (i + 1) * w - 1}`, value: v })) },
        ans: pct,
        wrong: [cnt, 100 - pct, ((cnt + f[j]) * 100) / T, (f[j - 1] * 100) / T],
        sol: [`$${cut}$ sayısından küçük olanlar ilk $${j}$ gruptadır: $${f.slice(0, j).join(' + ')} = ${cnt}$`, `Yüzde: $\\frac{${cnt}}{${T}} \\cdot 100 = ${pct}$`],
      });
    },
    // reading a box plot
    (r, lv) => {
      let f: number[] = [];
      do {
        const a = r.int(10, 40);
        const q1 = a + r.int(3, 15);
        const m = q1 + r.int(2, 12);
        const q3 = m + r.int(2, 12);
        const b = q3 + r.int(3, 20);
        f = [a, q1, m, q3, b];
      } while (new Set(f).size < 5);
      const [a, q1, m, q3, b] = f;
      if (lv === 1) {
        const askR = r.bool();
        const ans = askR ? b - a : q3 - q1;
        return numQ({
          text: `Kutu grafiği verilen verinin ${askR ? 'açıklığı' : 'çeyrekler açıklığı'} kaçtır?`,
          viz: boxPlot(f),
          ans,
          wrong: askR ? [q3 - q1, b - m, m - a, b] : [b - a, q3 - m, m - q1, q3],
          sol: askR ? [`Açıklık: en büyük eksi en küçük`, `$${b} - ${a} = ${ans}$`] : [`Çeyrekler açıklığı: kutunun uzunluğu, $Q_3 - Q_1$`, `$${q3} - ${q1} = ${ans}$`],
        });
      }
      if (lv === 2) {
        let g: number[] = [];
        do {
          const d = r.nz(-8, 8);
          g = [a + r.int(-5, 5), q1 + d, m + r.int(-3, 3), q3 + r.int(-6, 10), b + r.int(-5, 5)];
        } while (!(g[0] < g[1] && g[1] < g[2] && g[2] < g[3] && g[3] < g[4]) || Math.abs(g[3] - g[1] - (q3 - q1)) < 3);
        const ans = Math.abs(g[3] - g[1] - (q3 - q1));
        return numQ({
          text: `Üstteki kutu A, alttaki kutu B grubunu gösteriyor. İki grubun çeyrekler açıklıkları arasındaki fark kaçtır?`,
          viz: {
            t: 'plot',
            x: [Math.min(a, g[0]) - 5, Math.max(b, g[4]) + 5],
            y: [0, 4],
            segs: [...boxSegs(f, 3), ...boxSegs(g, 1, 'info')],
            pts: [...[q1, q3].map((x) => ({ x, y: 3.4, label: `${x}`, tone: 'acc' as const })), ...[g[1], g[3]].map((x) => ({ x, y: 1.4, label: `${x}`, tone: 'info' as const }))],
          },
          ans,
          wrong: [Math.abs(g[4] - g[0] - (b - a)), Math.abs(g[2] - m), q3 - q1, g[3] - g[1]],
          sol: [`A: $Q_3 - Q_1 = ${q3} - ${q1} = ${q3 - q1}$`, `B: $Q_3 - Q_1 = ${g[3]} - ${g[1]} = ${g[3] - g[1]}$`, `Fark: $${ans}$`],
        });
      }
      const N = r.pick([20, 40, 60, 80, 100, 120]);
      const names = ['en küçük değer', '$Q_1$', 'ortanca', '$Q_3$', 'en büyük değer'];
      const i = r.int(0, 3);
      let j = r.int(i + 1, 4);
      if (j - i === 4) j = 3;
      const ans = ((j - i) * N) / 4;
      return numQ({
        text: `$${N}$ veriden oluşan bir grubun kutu grafiği verilmiştir. Yaklaşık kaç veri ${names[i]} ($${f[i]}$) ile ${names[j]} ($${f[j]}$) arasındadır?`,
        viz: boxPlot(f),
        ans,
        wrong: [N / 4, N / 2, (3 * N) / 4, f[j] - f[i]].filter((x) => x !== ans),
        sol: [`Beş sayı veriyi dört parçaya böler; her parçada verilerin yaklaşık dörtte biri vardır.`, `Bu iki değer arasında $${j - i}$ parça var.`, `$${j - i} \\cdot \\frac{${N}}{4} = ${ans}$`],
      });
    },
    // which graph fits the data?
    (r, lv) => {
      const G = ['Sütun grafiği', 'Daire grafiği', 'Çizgi grafiği', 'Histogram', 'Kutu grafiği'];
      const why = [
        'Adlarla ayrılmış grupları karşılaştırmak sütun grafiğinin işidir.',
        'Bir bütünün parçalara nasıl bölündüğü daire grafiğiyle gösterilir.',
        'Zamanla değişim çizgi grafiğiyle izlenir.',
        'Ölçülen sayıların hangi aralıklarda toplandığı histogramla görülür.',
        'Ortanca ve yayılımı yan yana karşılaştırmak için kutu grafiği kullanılır.',
      ];
      const pool: [string, number][][] = [
        [
          ['Bir sınıftaki öğrencilerin en sevdiği spor dalları ve her birini seçen kişi sayısı', 0],
          ['Bir ailenin aylık bütçesinin kira, gıda, ulaşım ve diğer harcamalara bölünüşü', 1],
          ['Bir şehirde bir hafta boyunca her gün öğle saatinde ölçülen sıcaklık', 2],
          ['Bir okuldaki $200$ öğrencinin boylarının hangi aralıklarda yoğunlaştığı', 3],
        ],
        [
          ['Bir dükkânın $12$ aylık satışlarının aydan aya nasıl değiştiği', 2],
          ['Bir seçimde partilerin aldığı oyların toplam içindeki payları', 1],
          ['$100$ koşucunun bitirme sürelerinin dağılımı', 3],
          ['Üç farklı markanın bir yıldaki satış adetlerinin karşılaştırılması', 0],
        ],
        [
          ['İki sınıfın sınav puanlarının ortancalarını ve yayılımlarını yan yana karşılaştırmak', 4],
          ['Beş fabrikadaki günlük üretim sürelerinin çeyreklerini karşılaştırmak', 4],
          ['Bir hastanede doğan $500$ bebeğin doğum ağırlıklarının hangi aralıklarda toplandığı', 3],
          ['Bir öğrencinin dönem boyunca deneme sınavlarındaki netlerinin değişimi', 2],
        ],
      ];
      const [s, k] = r.pick(pool.slice(0, lv).flat());
      return mcq({
        text: `Aşağıdaki veri için en uygun grafik hangisidir?\n\n${s}`,
        right: G[k],
        wrong: G.filter((_, i) => i !== k),
        sol: [why[k], `Yanıt: ${G[k]}`],
      });
    },
  ],
};

export default [merkeziEgilim, yayilim, veriGrafik] satisfies Lesson[];

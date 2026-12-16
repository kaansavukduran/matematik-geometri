// İleri · Matematikçi gibi düşünmek: ispat
import type { Lesson, Tone } from '../types';
import { mcq, numQ } from '../../core/q';
import { isPrime, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** smallest prime factor (n ≥ 2) */
function spf(n: number): number {
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return p;
  return n;
}

/** the Turkish case ending of a number as it is read aloud: ek(6, 'e') = "'ya", ek(40, 'den') = "'tan" */
function ek(n: number, kind: 'e' | 'i' | 'de' | 'den' | 'in'): string {
  const ones = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const m = Math.abs(Math.round(n));
  const word = m === 0 ? 'sıfır' : m % 10 ? ones[m % 10] : m % 100 ? tens[(m % 100) / 10] : m % 1000 ? 'yüz' : m % 1e6 ? 'bin' : 'milyon';
  const vowels = [...word].filter((c) => 'aeıioöuü'.includes(c));
  const v = vowels[vowels.length - 1];
  const back = 'aıou'.includes(v);
  const last = word[word.length - 1];
  const endsVowel = 'aeıioöuü'.includes(last);
  const hard = 'çfhkpsşt'.includes(last);
  const four = back ? ('ou'.includes(v) ? 'u' : 'ı') : 'öü'.includes(v) ? 'ü' : 'i';
  const two = back ? 'a' : 'e';
  switch (kind) {
    case 'e':
      return `'${endsVowel ? 'y' : ''}${two}`;
    case 'i':
      return `'${endsVowel ? 'y' : ''}${four}`;
    case 'in':
      return `'${endsVowel ? 'n' : ''}${four}n`;
    case 'de':
      return `'${hard ? 't' : 'd'}${two}`;
    default:
      return `'${hard ? 't' : 'd'}${two}n`;
  }
}

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

/** n² + n + 41 for n = 0 … upTo on a chart with 10 columns: green = prime, red = not prime */
const eulerChart = (upTo: number) => ({
  t: 'grid' as const,
  w: 10,
  h: 5,
  rects: Array.from({ length: upTo + 1 }, (_, i) => ({ x: i % 10, y: 4 - Math.floor(i / 10), w: 1, h: 1, tone: (isPrime(i * i + i + 41) ? 'ok' : 'err') as Tone, label: String(i) })),
  note: 'Yeşil: asal. Kırmızı: asal değil.',
});

/** an even number n ≥ 4 as p + q with two primes, p as near to n/2 as possible */
const goldbach = (n: number): [number, number] => {
  for (let p = n / 2; p >= 2; p--) if (isPrime(p) && isPrime(n - p)) return [p, n - p];
  return [2, n - 2];
};

// ---------------------------------------------------------------- İspat nedir?
const ispatNedir: Lesson = {
  id: 'ileri-ispat-nedir',
  goal: 'Örneklerle denemenin neden ispat olmadığını açıklayabilir; tanım, aksiyom, teorem ve sanıyı ayırt edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir oyun: $n^2 + n + 41$ ifadesine $n = 0, 1, 2, \\dots$ koy.\n\nÇıkan sayılar: $41, 43, 47, 53, 61, \\dots$ Hepsi asal. Peki bu ifade **her** $n$ için asal mı?',
      viz: {
        t: 'table',
        head: ['$n$', '$0$', '$1$', '$2$', '$3$', '$4$', '$5$'],
        rows: [['$n^2 + n + 41$', '$41$', '$43$', '$47$', '$53$', '$61$', '$71$']],
      },
    },
    {
      k: 'explain',
      text: 'Sürgüyle $n$ değerini değiştir ya da oynat. $n = 0$\'dan $n = 39$\'a kadar 40 değerin hepsi asal çıkar.\n\nBu kadar çok örnek, "her zaman asal" demeye yeter mi? $n = 40$\'a bak.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 0, max: 49, value: 5 },
        play: true,
        view: (n) => eulerChart(n),
        caption: (n) => {
          const v = n * n + n + 41;
          return isPrime(v) ? `$${n}^2 + ${n} + 41 = ${v}$: asal.` : `$${n}^2 + ${n} + 41 = ${v} = ${spf(v)} \\cdot ${v / spf(v)}$: asal **değil**.`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$n = 40$ için $n^2 + n + 41$ ifadesini $40 \\cdot 40 + 40 + 41$ diye yaz. İlk iki terimi birleştir. Ne çıkar?',
      options: ['$1681$, asal bir sayı', '$40 \\cdot 41 + 41 = 41 \\cdot 41$: asal değil', '$1641$, asal bir sayı', '$40 \\cdot 42$: asal değil', '$41 \\cdot 40$: asal değil'],
      answer: 1,
      why: '$40 \\cdot 40 + 40 = 40 \\cdot 41$. Buna $41$ eklenince $41 \\cdot (40 + 1) = 41 \\cdot 41 = 1681$ olur. İki sayının çarpımıdır; asal değildir. 40 örnek doğru çıktı, 41. örnek bozuldu.',
    },
    {
      k: 'explain',
      text: 'Ders: örnekler bir önermeyi **destekler**, ama ispat etmez. Sonsuz çok $n$ var; hepsini tek tek deneyemezsin. Tahtada yeşil: denenen 40 değer.\n\nBir önermenin **her** durumda doğru olduğunu ancak bir **ispat** gösterir: her durumu birden kapsayan bir akıl yürütme.',
      rule: 'Örneklerle denemek ispat değildir. Bir önermenin her durumda doğru olduğunu yalnız ispat gösterir.',
      viz: { t: 'numline', min: 0, max: 60, step: 10, ranges: [{ from: 0, to: 39, tone: 'ok' }], marks: [{ x: 40, label: 'n = 40', tone: 'err' }] },
    },
    {
      k: 'explain',
      text: '- **Önerme**: doğru ya da yanlış olan cümle.\n- **Tanım**: bir sözcüğün anlamını sabitler.\n- **Aksiyom**: ispatsız kabul edilen başlangıç önermesi.\n- **Teorem**: aksiyomlardan ispatla çıkan önerme.\n- **Sanı**: doğru sanılan ama henüz ispatlanmamış önerme.',
      rule: 'Aksiyom ispatsız kabul edilir. Teorem, aksiyomlardan ve önceki teoremlerden mantıkla çıkarılır. Sanı henüz ispatlanmamıştır.',
      viz: { t: 'tree', root: { label: 'Aksiyomlar ve tanımlar', kids: [{ label: 'Teorem 1', kids: [{ label: 'Teorem 3', tone: 'ok' }] }, { label: 'Teorem 2', kids: [{ label: 'Teorem 4', tone: 'ok' }] }] } },
    },
    {
      k: 'quiz',
      text: '"İki noktadan bir ve yalnız bir doğru geçer." Öklid geometrisi bu cümleyi ispatlamadan, başlangıç olarak kabul eder. Bu cümle o sistemde nedir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 1.5] }, lines: ['AB'] },
      options: ['Teorem', 'Tanım', 'Sanı', 'Aksiyom', 'Karşı örnek'],
      answer: 3,
      why: 'İspatsız kabul edilen başlangıç önermesi aksiyomdur. Teorem ispatla elde edilir. Tanım bir sözcüğün anlamını verir; bu cümle bir sözcük tanımlamıyor, bir şeyin doğru olduğunu söylüyor.',
    },
    {
      k: 'example',
      text: 'Bir sayının **asal** olması: $1$\'den büyük olması ve $1$ ile kendisinden başka böleni olmaması. Bu tanımla $n = 41$ için ifadenin asal olmadığını ispatla.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [5.1, 0], D: [6.2, 0], E: [6.2, 2], F: [5.1, 2], G: [4, 2], H: [0, 2] },
        polys: [{ p: 'ABGH', fill: 'acc' }, { p: 'BCFG', fill: 'info' }, { p: 'CDEF', fill: 'vio' }],
        segs: [{ s: 'AH', label: '41' }, { s: 'AB', label: '41' }, { s: 'BC', label: '1' }, { s: 'CD', label: '1' }],
        texts: [{ at: [2, 1], s: '41²' }, { at: [4.55, 1], s: '41' }, { at: [5.65, 1], s: '41' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        note: 'Şekil ölçekli değildir.',
      },
      lines: [
        '$n = 41$ koy: $41^2 + 41 + 41$',
        'Her terimde $41$ çarpanı var. Dışarı al: $41 \\cdot (41 + 1 + 1)$',
        'Parantezi hesapla: $41 \\cdot 43$',
        'Sayının $41$ diye bir böleni var ve $41$, sayının kendisi değil.',
        'Tanıma göre asal değildir. Bu bir hesap değil, bir ispattır: hiçbir şeyi denemeden gösterdik.',
      ],
    },
    {
      k: 'input',
      text: 'Aynı fikirle: $n = 41$ iken $n^2 + n + 41 = 41 \\cdot 43$. Peki $n = 82$ iken $n^2 + n + 41$ sayısını $41 \\cdot m$ biçiminde yaz. $m$ kaçtır?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [5.1, 0], D: [6.2, 0], E: [6.2, 2], F: [5.1, 2], G: [4, 2], H: [0, 2] },
        polys: [{ p: 'ABGH', fill: 'acc' }, { p: 'BCFG', fill: 'info' }, { p: 'CDEF', fill: 'vio' }],
        segs: [{ s: 'AH', label: '41' }, { s: 'AD', label: 'm = ?' }],
        texts: [{ at: [2, 1], s: '82²' }, { at: [4.55, 1], s: '82' }, { at: [5.65, 1], s: '41' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        note: 'Şekil ölçekli değildir.',
      },
      answer: 167,
      hints: ['$82 = 2 \\cdot 41$. Her terimde $41$ çarpanı var mı?', '$82^2 + 82 + 41 = 41 \\cdot (2 \\cdot 82 + 2 + 1)$'],
      solution: '$82^2 = 41 \\cdot 164$, $82 = 41 \\cdot 2$, $41 = 41 \\cdot 1$. Toplam: $41 \\cdot (164 + 2 + 1) = 41 \\cdot 167$. Yani $m = 167$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Milyarlarca örnek bile ispat yerine geçmez. Bilgisayarla çok büyük sınırlara kadar denenmiş ama hâlâ ispatlanmamış önermeler vardır. Onlara **sanı** denir, teorem denmez.\n\nTersine, tek bir aykırı örnek bir önermeyi kesin olarak çürütür.',
      viz: { t: 'dots', groups: [41], perRow: 14, strike: 1, labels: ['40 doğru örnek, 1 aykırı örnek'] },
    },
    {
      k: 'quiz',
      text: 'Bir önermenin **her** doğal sayı için doğru olduğunu hangisi gösterir?',
      options: ['İlk bir milyon sayıda denenmesi', 'Ünlü bir matematikçinin doğru olduğunu söylemesi', 'Aksiyomlardan adım adım çıkarılması', 'Rastgele seçilen 100 sayıda doğru çıkması', 'Hiç karşı örnek bulunamamış olması'],
      answer: 2,
      why: 'Yalnız ispat her durumu birden kapsar. Deneme, rastgele örnek ve "karşı örnek bulunamadı" önermeyi destekler ama kanıtlamaz. Bir kişinin sözü de ispat değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid, İskenderiye',
      text: 'Öklid, dönemin geometrisini 13 kitaplık *Elementler* (Elemanlar) adlı eserde topladı. Birkaç tanım ve aksiyomla başladı; yüzlerce önermeyi bunlardan tek tek ispatladı.\n\nBu düzen, "tanım, aksiyom, teorem, ispat" biçimi, bugünkü matematiğin de iskeletidir. Tahtada ilk önermesi: bir kenar üzerine eşkenar üçgen.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [1, 1.7321] },
        circles: [{ c: 'A', through: 'B', tone: 'dim' }, { c: 'B', through: 'A', tone: 'dim' }],
        polys: [{ p: 'ABC', fill: 'acc' }],
        segs: [{ s: 'AB', tick: 1 }, { s: 'BC', tick: 1 }, { s: 'CA', tick: 1 }],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Uçak, tren ve tıp cihazı yazılımlarında hata bir kazaya yol açabilir. Bu yüzden bazı kritik yazılımların doğruluğu bilgisayar destekli ispatla denetlenir; yalnız test etmek yetmez.\n\nİşlemci üreticileri de çiplerdeki aritmetik devrelerin doğruluğunu böyle ispatlar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Örnekler destekler, ispat etmez: $n^2 + n + 41$ kırk kez asal çıkar, sonra bozulur.\n- Aksiyom kabul edilir, teorem ispatlanır, sanı henüz ispatlanmamıştır.\n\nKarıştırma: "denendi, hep doğru çıktı" ile "ispatlandı" aynı şey değildir.',
    },
  ],
  gens: [
    // the first n where a·n² + b·n + c is not prime
    (r, lv) => {
      const fams: [number, number, number][] =
        lv === 1 ? [[1, 1, 3], [1, 1, 5], [1, 1, 11], [2, 0, 3], [2, 0, 5]] : lv === 2 ? [[1, 1, 17], [2, 0, 11], [1, -1, 17], [2, 0, 13]] : [[1, 1, 41], [1, -1, 41], [2, 0, 29]];
      const [a, b, c] = r.pick(fams);
      const f = (n: number) => a * n * n + b * n + c;
      const ftex = `${a === 1 ? '' : a}n^2${b === 1 ? ' + n' : b === -1 ? ' - n' : ''} + ${c}`;
      let n = 0;
      while (isPrime(f(n))) n++;
      const v = f(n);
      return numQ({
        text: `$f(n) = ${ftex}$ olsun. $n = 0, 1, 2, \\dots$ değerlerini sırayla dene. $f(n)$ ilk kez hangi $n$ için asal **değildir**?`,
        ans: n,
        wrong: [c, c - 2, n + 1, n - 1, c + 1],
        sol: [
          n > 2 ? `$f(0) = ${f(0)}$, $f(1) = ${f(1)}$, ..., $f(${n - 1}) = ${f(n - 1)}$: hepsi asal.` : `$f(0) = ${f(0)}$${n === 2 ? `, $f(1) = ${f(1)}$` : ''}: asal.`,
          `$f(${n}) = ${tex(v)}$`,
          `$${tex(v)} = ${spf(v)} \\cdot ${tex(v / spf(v))}$: asal değil.`,
          `Cevap: $n = ${n}$. Önceki ${n} örnek doğru çıktı ama önerme "her $n$ için" doğru değil.`,
        ],
      });
    },
    // classify a sentence: definition, axiom, theorem, conjecture
    (r, lv) => {
      const T = 'Teorem (ispatlanmış önerme)';
      const A = 'Aksiyom (ispatsız kabul)';
      const D = 'Tanım';
      const S = 'Sanı (henüz ispatlanmamış)';
      const F = 'Yanlış önerme (karşı örneği var)';
      const items: [string, string, string][] = [
        ['Bir tam sayı $2k$ biçiminde yazılabiliyorsa ona çift sayı denir.', D, 'Bir sözcüğün ("çift") anlamını sabitliyor.'],
        ['Asal sayılar sonsuz çoktur.', T, 'Öklid bunu ispatladı (MÖ 300 dolayı).'],
        ['$\\sqrt{2}$ iki tam sayının oranı olarak yazılamaz.', T, 'Olmayana ergi yöntemiyle ispatlanmıştır.'],
        ['İki noktadan bir ve yalnız bir doğru geçer.', A, 'Öklid geometrisinde başlangıç olarak, ispatsız kabul edilir.'],
        ['Her doğal sayının bir sonraki doğal sayısı vardır.', A, 'Doğal sayıların (Peano) aksiyomlarından biridir.'],
        ['$2$\'den büyük her çift sayı iki asal sayının toplamıdır.', S, 'Goldbach sanısıdır: çok büyük sayılara kadar denendi ama ispatı yok.'],
        ['Farkı 2 olan asal çiftleri (ikiz asallar) sonsuz çoktur.', S, 'İkiz asal sanısıdır; henüz ispatlanmamıştır.'],
        ['$n^2 + n + 41$ her doğal sayı $n$ için asaldır.', F, '$n = 40$ için $41 \\cdot 41$ çıkar: karşı örnek var.'],
        ['Her asal sayı tektir.', F, '$2$ asaldır ve çifttir: karşı örnek.'],
        ['$1$\'den büyük olup $1$ ve kendisinden başka böleni olmayan sayıya asal denir.', D, 'Bir sözcüğün ("asal") anlamını sabitliyor.'],
        ['$1 + 2 + \\dots + n = \\frac{n(n+1)}{2}$ her $n \\geq 1$ için doğrudur.', T, 'Tümevarımla ispatlanmıştır.'],
        ['Bir üçgenin iç açıları toplamı $180^\\circ$\'dir (Öklid geometrisinde).', T, 'Paralellik aksiyomundan ispatlanır.'],
      ];
      const pool = lv === 1 ? items.filter((x) => x[1] === D || x[1] === F || x[1] === A) : items;
      const [s, right, why] = r.pick(pool);
      return mcq({
        text: `Aşağıdaki cümle hangisidir?\n\n"${s}"`,
        right,
        wrong: [T, A, D, S, F].filter((x) => x !== right),
        sol: [why, `Cevap: ${right}`],
      });
    },
    // count the ways to write an even number as a sum of two primes
    (r, lv) => {
      const n = 2 * (lv === 1 ? r.int(5, 12) : lv === 2 ? r.int(13, 30) : r.int(31, 60));
      const pairs: [number, number][] = [];
      for (let p = 2; p <= n / 2; p++) if (isPrime(p) && isPrime(n - p)) pairs.push([p, n - p]);
      const k = pairs.length;
      const shown = pairs.slice(0, 6).map(([p, q]) => `${p} + ${q}`).join(', ');
      return numQ({
        text: `"Her çift sayı iki asalın toplamıdır" önermesini örneklerle deniyorsun. $${n}$ sayısı $p + q$ biçiminde ($p \\leq q$, ikisi de asal) kaç farklı biçimde yazılır?`,
        ans: k,
        wrong: [k + 1, k - 1, 2 * k, k + 2],
        sol: [`$p \\leq ${n / 2}$ olan her $p$ asalını dene; $${n} - p$ de asal mı bak.`, `Bulunanlar: $${shown}$${k > 6 ? ', ...' : ''}`, `Toplam $${k}$ biçim. Her denemenin başarılı olması önermeyi destekler, ispat etmez.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Doğrudan ispat
const dogrudan: Lesson = {
  id: 'ileri-dogrudan-ispat',
  goal: '"P ise Q" biçimindeki bir önermeyi tanımlardan ve cebirden yararlanarak adım adım ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$3 + 5 = 8$, $7 + 9 = 16$, $11 + 13 = 24$. İki tek sayının toplamı hep çift çıkıyor.\n\nAma örneklerin ispat olmadığını gördün. **Bütün** tek sayılar için bunu nasıl gösterirsin? Sonsuz çok tek sayı var.',
      viz: { t: 'dots', groups: [3, 5, 8], perRow: 2, labels: ['3', '+ 5', '= 8'] },
    },
    {
      k: 'explain',
      text: 'Önce "çift" ve "tek" sözcüklerini kesinleştir. Pulları ikişer ikişer eşle.\n\n**Çift** sayı: bir $k$ tam sayısı için $2k$ biçiminde yazılabilen sayı. **Tek** sayı: $2k + 1$ biçimindeki sayı. Tek sayıda bir pul eşsiz kalır.',
      viz: { t: 'dots', groups: [6, 7], perRow: 2, labels: ['6 = 2·3', '7 = 2·3+1'] },
      rule: 'Çift sayı $2k$, tek sayı $2k + 1$ biçimindedir ($k$ bir tam sayı).',
    },
    {
      k: 'explain',
      text: 'Birçok teorem "**eğer $P$ ise $Q$**" biçimindedir. $P$ varsayımdır, $Q$ sonuçtur.\n\n**Doğrudan ispat**: $P$\'yi doğru kabul et. Tanımları ve bilinen kuralları kullan. Her adım bir öncekinden çıksın. Sonunda $Q$\'ya ulaş.',
      viz: { t: 'formula', tex: 'P \\Rightarrow Q', note: '"P ise Q" diye okunur.' },
      rule: 'Doğrudan ispat: P\'yi varsay; tanımlarla ve bilinen kurallarla adım adım Q\'ya ulaş.',
    },
    {
      k: 'example',
      text: '**Teorem.** $a$ ve $b$ tek ise $a + b$ çifttir. Tahtada $a = 7$; $b$\'yi sürgüyle değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 3, max: 13, step: 2, value: 5 },
        view: (b) => ({
          t: 'grid',
          w: 4 + (b - 1) / 2,
          h: 2,
          rects: [
            { x: 0, y: 0, w: 3, h: 2, tone: 'acc', label: '6' },
            { x: 3, y: 0, w: 1, h: 1, tone: 'acc', label: '1' },
            { x: 3, y: 1, w: 1, h: 1, tone: 'info', label: '1' },
            { x: 4, y: 0, w: (b - 1) / 2, h: 2, tone: 'info', label: String(b - 1) },
          ],
        }),
        caption: (b) => `$7 + ${b} = ${7 + b} = 2 \\cdot ${(7 + b) / 2}$. Artan iki kare bir sütun oldu.`,
      },
      lines: [
        'Varsay: $a$ ve $b$ tek.',
        'Tanımı kullan: $a = 2m + 1$ ve $b = 2n + 1$; $m$, $n$ birer tam sayı.',
        'Topla: $a + b = 2m + 2n + 2$',
        '$2$ parantezine al: $a + b = 2(m + n + 1)$',
        'Tam sayıların toplamı tam sayıdır. $k = m + n + 1$ de.',
        '$a + b = 2k$: tanıma göre çifttir. İspat bitti.',
      ],
    },
    {
      k: 'quiz',
      text: 'İspatta neden $a = 2m + 1$ ve $b = 2n + 1$ yazdık da ikisine de $2m + 1$ demedik?',
      options: ['Böyle yazınca hesap kısalır.', 'Aynı harf, $a$ ile $b$\'nin eşit olduğunu söylerdi; ispat yalnız $a = b$ için geçerli olurdu.', '$n$ harfi $m$\'den büyüktür.', 'Tek sayılar yalnız $2n + 1$ biçiminde yazılır.', 'İki harf kullanmak zorunlu bir kuraldır.'],
      answer: 1,
      why: '$a$ ve $b$ herhangi iki tek sayıdır; farklı olabilirler. İkisine de $2m + 1$ dersen $a = b$ demiş olursun ve ispat yalnız $3 + 3$, $5 + 5$ gibi durumları kapsar.',
    },
    {
      k: 'explain',
      text: 'İkinci teorem: **ardışık iki tam sayının çarpımı çifttir**. Sürgüyle $n$\'yi değiştir: $n$ satır, $n + 1$ sütun hep iki eş parçaya ayrılır.\n\nNeden? $n$ ile $n + 1$\'den biri her zaman çifttir. Çarpımda bir çift çarpan varsa çarpım çifttir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 10, value: 4 },
        play: true,
        view: (n) => {
          const half = String((n * (n + 1)) / 2);
          // the even side is cut in two: rows when n is even, columns when n + 1 is even
          return n % 2 === 0
            ? { t: 'grid', w: n + 1, h: n, rects: [{ x: 0, y: n / 2, w: n + 1, h: n / 2, tone: 'acc', label: half }, { x: 0, y: 0, w: n + 1, h: n / 2, tone: 'info', label: half }] }
            : { t: 'grid', w: n + 1, h: n, rects: [{ x: 0, y: 0, w: (n + 1) / 2, h: n, tone: 'acc', label: half }, { x: (n + 1) / 2, y: 0, w: (n + 1) / 2, h: n, tone: 'info', label: half }] };
        },
        caption: (n) => `${n % 2 === 0 ? `$n = ${n}$ çift` : `$n + 1 = ${n + 1}$ çift`}: $${n} \\cdot ${n + 1} = ${n * (n + 1)} = 2 \\cdot ${(n * (n + 1)) / 2}$`,
      },
    },
    {
      k: 'example',
      text: '**Teorem.** Her $n$ tam sayısı için $n(n+1)$ çifttir. **Durum ayırma** ile ispatla: her olasılığı ayrı ayrı ele al.',
      viz: {
        t: 'tree',
        root: {
          label: 'n tam sayı',
          kids: [
            { label: 'n = 2k', edge: 'çift', kids: [{ label: 'n çift', tone: 'ok' }] },
            { label: 'n = 2k + 1', edge: 'tek', kids: [{ label: 'n + 1 çift', tone: 'ok' }] },
          ],
        },
      },
      lines: [
        'Her tam sayı ya çifttir ya tektir. İki durum var.',
        'Durum 1: $n = 2k$. O zaman $n(n+1) = 2 \\cdot [k(2k+1)]$: çift.',
        'Durum 2: $n = 2k + 1$. O zaman $n + 1 = 2(k + 1)$.',
        '$n(n+1) = 2 \\cdot [(2k+1)(k+1)]$: çift.',
        'Başka durum yok. İki durumda da çift: teorem her $n$ için doğru.',
      ],
    },
    {
      k: 'input',
      text: '$n$ tek ise $n = 2k + 1$ ve $n^2 - 1 = 4k^2 + 4k = 4k(k + 1)$ olur. $k(k+1)$ çifttir (az önceki teorem). Öyleyse $n^2 - 1$, $4$\'ten büyük hangi sayıya **her zaman** bölünür?',
      viz: {
        t: 'grid',
        w: 5,
        h: 5,
        rects: [
          { x: 0, y: 0, w: 3, h: 2, tone: 'acc', label: '6' },
          { x: 3, y: 0, w: 2, h: 3, tone: 'info', label: '6' },
          { x: 2, y: 3, w: 3, h: 2, tone: 'ok', label: '6' },
          { x: 0, y: 2, w: 2, h: 3, tone: 'vio', label: '6' },
        ],
        note: 'n = 5, k = 2: 5² − 1 = 4 · 6',
      },
      answer: 8,
      hints: ['$k(k+1) = 2j$ diye yaz.', '$n^2 - 1 = 4 \\cdot 2j$'],
      solution: '$k(k+1) = 2j$ olduğundan $n^2 - 1 = 4 \\cdot 2j = 8j$. Her tek $n$ için $n^2 - 1$ sayısı $8$\'e bölünür. Dene: $3^2 - 1 = 8$, $5^2 - 1 = 24$, $7^2 - 1 = 48$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"$P$ ise $Q$" ispatlandı diye "$Q$ ise $P$" ispatlanmış olmaz. Buna önermenin **karşıtı** denir ve ayrı bir önermedir.\n\nİki tekin toplamı çifttir. Ama toplamı çift olan iki sayı tek olmak zorunda değildir: $2 + 4 = 6$.',
      rule: '"P ise Q" ile karşıtı "Q ise P" farklı önermelerdir; biri doğruyken öbürü yanlış olabilir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], I: [-0.9, -0.1] },
        ellipses: [
          { c: 'O', rx: 3.2, ry: 1.7, tone: 'info', fill: 'info' },
          { c: 'I', rx: 1.5, ry: 0.95, tone: 'acc', fill: 'acc' },
        ],
        texts: [
          { at: [0.6, 1.25], s: 'a + b çift', tone: 'info' },
          { at: [-0.9, 0.3], s: 'a ve b tek', tone: 'acc' },
          { at: [-0.9, -0.45], s: '3 + 5' },
          { at: [1.9, -0.3], s: '2 + 4', tone: 'warn' },
        ],
        hide: ['O', 'I'],
      },
    },
    {
      k: 'quiz',
      text: '"$a + b$ çift ise $a$ ve $b$ tektir." Bu önerme için hangisi doğrudur?',
      options: ['Doğrudur; az önce ispatladık.', 'Doğrudur; $3 + 5 = 8$ bunu gösterir.', 'Yanlıştır; $3 + 4 = 7$ karşı örnektir.', 'Yanlıştır; $2 + 4 = 6$ karşı örnektir.', 'Doğru mu yanlış mı bilinemez.'],
      answer: 3,
      why: 'Bu, ispatladığımız teoremin karşıtıdır. $2 + 4 = 6$ çifttir ama $2$ ve $4$ tek değildir. $3 + 4 = 7$ çift olmadığı için önermeyle ilgisizdir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 600 dolayı',
      who: 'Thales',
      text: 'Mısırlılar ve Babilliler çok şey hesaplıyordu ama nedenini yazmıyordu. Anlatılana göre Thales, bir bilginin **neden** doğru olduğunu göstermeye çalışan ilk kişidir.\n\nÖrneğin çapın çemberi iki eş parçaya böldüğünü göstermek istedi.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [-2, 0], B: [2, 0] },
        arcs: [
          { c: 'O', from: 'B', to: 'A', sector: true, tone: 'acc' },
          { c: 'O', from: 'A', to: 'B', sector: true, tone: 'info' },
        ],
        segs: [{ s: 'AB', label: 'çap' }],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Veri iletiminde **eşlik biti** kullanılır: her paketteki $1$ sayısı çift olacak biçimde sona bir bit eklenir (tahtada kalın yazılan bit). Alıcı sayıyı tek bulursa hata olduğunu anlar.\n\nBunun neden çalıştığı, tek ve çift sayıların toplama kurallarıyla doğrudan ispatlanır.',
      viz: {
        t: 'table',
        head: ['Veri', '1 sayısı', 'Gönderilen'],
        rows: [
          ['1011001', '4 (çift)', '1011001**0**'],
          ['1101011', '5 (tek)', '1101011**1**'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Doğrudan ispat: $P$\'yi varsay, tanımlarla adım adım $Q$\'ya ulaş.\n- Çift $2k$, tek $2k + 1$; farklı sayılara farklı harf ver.\n- Durum ayırma: her olasılığı ayrı ispatla.\n\nKarıştırma: "$P$ ise $Q$" ile karşıtı "$Q$ ise $P$".',
    },
  ],
  gens: [
    // write the sum of two odd numbers as 2k
    (r, lv) => {
      const m = r.int(lv === 1 ? 1 : 5, lv === 1 ? 9 : 40);
      const n = r.int(lv === 1 ? 1 : 5, lv === 1 ? 9 : 40);
      const three = lv === 3;
      const p = r.int(2, 20);
      const k = three ? m + n + p + 1 : m + n + 1;
      const a = 2 * m + 1;
      const b = 2 * n + 1;
      return numQ({
        text: three
          ? `$a = 2m + 1$, $b = 2n + 1$ tek, $c = 2p$ çift olsun ve $m = ${m}$, $n = ${n}$, $p = ${p}$. $a + b + c$ toplamı $2k$ biçiminde yazılırsa $k$ kaçtır?`
          : `İspattaki gibi $a = 2m + 1$ ve $b = 2n + 1$ yaz. $m = ${m}$, $n = ${n}$ iken $a + b = 2k$ olur. $k$ kaçtır?`,
        ans: k,
        wrong: three ? [m + n + p, 2 * k, m + n + 1, k + 1] : [m + n, 2 * k, m + n + 2, a + b],
        sol: three
          ? [`$a + b + c = 2m + 1 + 2n + 1 + 2p = 2(m + n + p + 1)$`, `$k = ${m} + ${n} + ${p} + 1 = ${k}$`, `Denetle: $${a} + ${b} + ${2 * p} = ${a + b + 2 * p} = 2 \\cdot ${k}$`]
          : [`$a + b = 2m + 2n + 2 = 2(m + n + 1)$`, `$k = m + n + 1 = ${m} + ${n} + 1 = ${k}$`, `Denetle: $${a} + ${b} = ${a + b} = 2 \\cdot ${k}$`],
      });
    },
    // the largest number that always divides a product of consecutive numbers
    (r, lv) => {
      const c = lv === 1 ? 2 : lv === 2 ? 3 : 4;
      const n0 = r.int(2, 30);
      const terms = Array.from({ length: c }, (_, i) => (i === 0 ? 'n' : `(n+${i})`)).join('');
      let f = 1;
      for (let i = 2; i <= c; i++) f *= i;
      const ex = Array.from({ length: c }, (_, i) => n0 + i).reduce((x, y) => x * y, 1);
      return numQ({
        text: `$${terms}$ çarpımı ($${c}$ ardışık tam sayının çarpımı) her $n$ tam sayısı için hangi en büyük sayıya **her zaman** bölünür? (Örnek: $n = ${n0}$ için çarpım $${tex(ex)}$.)`,
        ans: f,
        wrong: [c, 2 * c, f * 2, c * c, f + c, f / 2],
        sol: [
          c === 2 ? '$n$ ile $n + 1$\'den biri çifttir.' : `${c} ardışık sayıdan biri ${c}'e bölünür ve en az biri çifttir.`,
          c === 2 ? 'Biri her zaman çifttir: çarpım $2$ ile bölünür.' : c === 3 ? 'Hem $2$ hem $3$ çarpanı var: çarpım $2 \\cdot 3 = 6$ ile bölünür.' : 'Dört ardışık sayıda iki çift sayı vardır ve biri 4\'e bölünür: $8$ çarpanı. Biri de 3\'e bölünür: $8 \\cdot 3 = 24$.',
          `$n = 1$ için çarpım tam olarak $${f}$ çıkar. Daha büyük bir sayı bunu bölemez.`,
          `Cevap: $${f}$`,
        ],
      });
    },
    // parity of an expression with an even m and an odd n
    (r, lv) => {
      const c1 = r.int(1, 9);
      const c2 = lv === 1 ? 0 : r.int(1, 9);
      const c3 = r.int(1, 9);
      const c4 = lv === 3 ? r.int(1, 9) : 0;
      const c5 = r.int(1, 9);
      const terms: string[] = [];
      terms.push(`${c1 === 1 ? '' : c1}mn`);
      if (c2) terms.push(`${c2 === 1 ? '' : c2}m^2`);
      terms.push(`${c3 === 1 ? '' : c3}n`);
      if (c4) terms.push(`${c4 === 1 ? '' : c4}n^2`);
      terms.push(String(c5));
      const parity = (c3 + c4 + c5) % 2;
      const EV = 'Her zaman çifttir.';
      const OD = 'Her zaman tektir.';
      const right = parity ? OD : EV;
      const oddParts = [c3 ? `${c3}n` : '', c4 ? `${c4}n^2` : '', String(c5)].filter(Boolean);
      return mcq({
        text: `$m$ çift, $n$ tek bir tam sayı olsun. $${terms.join(' + ')}$ ifadesi için hangisi doğrudur?`,
        right,
        wrong: [parity ? EV : OD, 'Tek ya da çift olması $m$\'ye bağlıdır.', 'Tek ya da çift olması $n$\'ye bağlıdır.', 'Tam sayı olmayabilir.'],
        sol: [
          '$m = 2a$ yaz: $m$ çarpanı olan her terim çifttir.',
          `Geriye kalan terimler: $${oddParts.join(' + ')}$`,
          `$n$ tek olduğundan $n$ ve $n^2$ tektir. Tek ile tek sayının çarpımı tek, tek ile çiftinki çifttir.`,
          `Kalanlarda tek olan terimlerin sayısı: $${(c3 % 2) + (c4 % 2) + (c5 % 2)}$. Bu sayı ${parity ? 'tek' : 'çift'}; toplam ${parity ? 'tek' : 'çift'}.`,
          `Cevap: ${right}`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Olmayana ergi
const ergi: Lesson = {
  id: 'ileri-olmayana-ergi',
  goal: 'Olmayana ergi yöntemini anlatabilir, √2\'nin rasyonel olmadığını satır satır ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir dedektif düşünür: "Şüpheli suçluysa saat 9\'da olay yerindeydi. Ama saat 9\'da başka şehirde görüldü."\n\nVarsayım imkânsız bir sonuca götürdü. Öyleyse varsayım yanlıştır: şüpheli suçlu değildir.',
      viz: {
        t: 'geo',
        pts: { P: [0, 0], Q: [10, 2.2], A1: [1.6, 1.7], B1: [1.6, 0.75], A2: [8.4, 1.7], B2: [8.4, 0.75] },
        segs: [
          { s: 'A1B1', arrow: true, tone: 'acc' },
          { s: 'A2B2', arrow: true, tone: 'info' },
        ],
        texts: [
          { at: [1.6, 2.2], s: 'Varsayım: suçlu', tone: 'acc' },
          { at: [1.6, 0.2], s: "9'da olay yerinde", tone: 'acc' },
          { at: [8.4, 2.2], s: 'Bilinen gerçek', tone: 'info' },
          { at: [8.4, 0.2], s: "9'da başka şehirde", tone: 'info' },
          { at: [5, 0.2], s: 'çelişki', tone: 'err' },
        ],
        hide: ['P', 'Q', 'A1', 'B1', 'A2', 'B2'],
      },
    },
    {
      k: 'explain',
      text: '**Olmayana ergi**: $Q$\'yu ispatlamak için tersini, "$Q$ değil"i varsay. Mantıkla bir **çelişkiye** ulaş: aynı anda hem doğru hem yanlış olan bir şey.\n\nDoğru adımlar yanlış sonuç veremez. Hata varsayımdadır; demek ki $Q$ doğrudur.',
      viz: { t: 'formula', tex: '\\neg Q \\;\\Rightarrow\\; \\bot', note: '¬Q: "Q değil" diye okunur. ⊥: çelişki.' },
      rule: 'Olmayana ergi: Q\'nun değilini varsay, bir çelişki bul. Varsayım yanlıştır; öyleyse Q doğrudur.',
    },
    {
      k: 'explain',
      text: 'Önce bir **yardımcı teorem**: $a^2$ çift ise $a$ çifttir.\n\nNeden? $a$ tek olsaydı $a = 2k + 1$ olurdu. O zaman $a^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$, yani tek. Oysa $a^2$ çift. Öyleyse $a$ tek olamaz. Tahtada: kenarı tek olan karede hep $1$ kare artar.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 1, max: 4, value: 2 },
        view: (k) => ({
          t: 'grid',
          w: 2 * k + 1,
          h: 2 * k + 1,
          rects: [
            { x: 0, y: 0, w: 2 * k, h: 2 * k, tone: 'acc', label: String(4 * k * k) },
            { x: 2 * k, y: 0, w: 1, h: 2 * k, tone: 'info', label: String(2 * k) },
            { x: 0, y: 2 * k, w: 2 * k, h: 1, tone: 'info', label: String(2 * k) },
            { x: 2 * k, y: 2 * k, w: 1, h: 1, tone: 'warn', label: '1' },
          ],
        }),
        caption: (k) => `$a = ${2 * k + 1}$: $a^2 = ${4 * k * k} + ${4 * k} + 1 = ${(2 * k + 1) ** 2}$. Çift + çift + $1$: tek.`,
      },
      rule: 'Bir tam sayının karesi çift ise sayının kendisi de çifttir.',
    },
    {
      k: 'quiz',
      text: '$a$ bir tam sayı ve $a^2$ çift. Hangisi **kesin** doğrudur?',
      options: ['$a$ tektir.', '$a$ $4$\'e bölünür.', '$a$ çifttir.', '$a^2$ $8$\'e bölünür.', '$a$ asaldır.'],
      answer: 2,
      why: 'Yardımcı teorem: $a^2$ çift ise $a$ çifttir. $a = 2$ alırsan $a$ $4$\'e bölünmez, $a^2 = 4$ de $8$\'e bölünmez; $a = 6$ asal değildir.',
    },
    {
      k: 'explain',
      text: 'Kenarı $1$ olan karenin köşegeni $\\sqrt{2}$\'dir (Pisagor).\n\n**Rasyonel** sayı, iki tam sayının oranıdır: $\\frac{a}{b}$, $b \\neq 0$. Her kesir **en sade** hâle getirilebilir: pay ile paydanın $1$\'den büyük ortak böleni kalmaz.\n\n**Teorem.** $\\sqrt{2}$ rasyonel değildir.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] }, polys: ['ABCD'], segs: [{ s: 'AB', label: '1' }, { s: 'BC', label: '1' }, { s: 'AC', label: '√2', tone: 'warn' }], rights: ['ABC'] },
    },
    {
      k: 'example',
      text: '**İspat** (olmayana ergi). Sürgüyle $b$\'yi değiştir: $a^2$ ile $2b^2$ hiç eşit çıkmıyor. Nedeni:',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 1, max: 30, value: 5 },
        view: (b) => {
          const a = Math.round(b * Math.SQRT2);
          return { t: 'table', head: ['$b$', '$a$ (en yakın)', '$a^2$', '$2b^2$'], rows: [[`$${b}$`, `$${a}$`, `$${a * a}$`, `$${2 * b * b}$`]] };
        },
        caption: (b) => {
          const a = Math.round(b * Math.SQRT2);
          return `$a^2 - 2b^2 = ${a * a - 2 * b * b}$, sıfır değil.`;
        },
      },
      lines: [
        'Tersini varsay: $\\sqrt{2} = \\frac{a}{b}$ ve kesir en sade.',
        'Kare al: $2 = \\frac{a^2}{b^2}$, yani $a^2 = 2b^2$. $a^2$ çift.',
        'Yardımcı teorem: $a$ çift. $a = 2c$ yaz.',
        'Yerine koy: $4c^2 = 2b^2$, yani $b^2 = 2c^2$. $b^2$ çift.',
        'Yardımcı teorem: $b$ de çift.',
        '$a$ ve $b$ ikisi de $2$\'ye bölünür. Ama kesir en sadeydi. Çelişki.',
        'Varsayım yanlış: $\\sqrt{2}$ rasyonel değildir.',
      ],
    },
    {
      k: 'explain',
      text: 'Aynı yöntem: **en büyük asal yoktur**. Tersini varsay: asallar sonlu, listesi $p_1, p_2, \\dots, p_k$.\n\n$N = p_1 p_2 \\cdots p_k + 1$ sayısını kur. $N$\'yi listedeki her asala bölünce kalan $1$\'dir. Ama $N > 1$\'in bir asal böleni olmalı. Listede olmayan bir asal: çelişki. Tahtada liste $2, 3, 5$; $N = 31$.',
      viz: {
        t: 'dyn',
        param: { label: 'Kaçıncı asal', min: 1, max: 3, value: 3 },
        view: (i) => {
          const p = [2, 3, 5][i - 1];
          return {
            t: 'numline',
            min: 0,
            max: 32,
            labelEvery: 5,
            jumps: [...Array.from({ length: 30 / p }, (_, j) => ({ from: j * p, to: (j + 1) * p })), { from: 30, to: 31, label: '+1', tone: 'warn' }],
            marks: [{ x: 31, tone: 'warn' }],
          };
        },
        caption: (i) => {
          const p = [2, 3, 5][i - 1];
          return `${["2'şer", "3'er", "5'er"][i - 1]} sayınca $30$'a varılır. $31 = ${p} \\cdot ${30 / p} + 1$: kalan $1$.`;
        },
      },
      rule: 'Asal sayıların sonu yoktur: her sonlu asal listesinin dışında bir asal daha vardır.',
    },
    {
      k: 'input',
      text: 'Listen yalnız $2, 3, 5, 7$ olsun. $N = 2 \\cdot 3 \\cdot 5 \\cdot 7 + 1$ kaçtır?',
      answer: 211,
      hints: ['Önce çarp: $2 \\cdot 3 \\cdot 5 \\cdot 7$', '$2 \\cdot 3 \\cdot 5 \\cdot 7 = 210$'],
      solution: '$2 \\cdot 3 \\cdot 5 \\cdot 7 = 210$, $N = 211$. $211$\'i $2$, $3$, $5$, $7$\'ye bölünce kalan $1$\'dir. $211$ asaldır ve listede yoktur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'En sık hata: değili yanlış kurmak. "**Her** $n$ için $P(n)$" önermesinin değili "**en az bir** $n$ için $P(n)$ değil"dir; "hiçbir $n$ için $P(n)$" değildir.\n\nYanlış varsayımdan yola çıkarsan bulduğun çelişki hiçbir şey ispatlamaz.',
      viz: { t: 'dots', groups: [8], perRow: 8, strike: 1, labels: ['7 doğru, 1 karşı örnek'] },
      rule: '"Her n için P(n)" önermesinin değili "en az bir n için P(n) değil"dir.',
    },
    {
      k: 'quiz',
      text: '"Her doğal sayı $n$ için $n^2 + n + 41$ asaldır." Bu önermenin değili hangisidir?',
      options: ['Hiçbir $n$ için $n^2 + n + 41$ asal değildir.', 'Her $n$ için $n^2 + n + 41$ asal değildir.', '$n^2 + n + 41$ bazen asaldır.', 'En az bir $n$ için $n^2 + n + 41$ asal değildir.', 'Her $n$ için $n^2 + n + 41$ çifttir.'],
      answer: 3,
      why: '"Her" önermesinin değili "en az bir tanesi için değil"dir. Önermeyi çürütmek için tek bir $n$ yeter ($n = 40$). "Hiçbir" ve "her ... değil" çok daha güçlü ve burada yanlış önermelerdir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 450 dolayı',
      who: 'Pisagorcular',
      text: 'Pisagorcular her uzunluğun iki tam sayının oranı olduğuna inanırdı. Kenarı $1$ olan karenin köşegeni bu inancı yıktı. Tahtada: köşegen pergelle sayı doğrusuna indirilir.\n\nAnlatılana göre bu buluş okulu sarstı. **İrrasyonel** sayıların keşfi, olmayana erginin bilinen ilk büyük başarılarındandır.',
      viz: {
        t: 'plot',
        x: [-0.25, 1.75],
        y: [-0.25, 1.25],
        equal: true,
        tick: 0.5,
        xLabel: '',
        yLabel: '',
        segs: [
          { a: [0, 0], b: [1, 0], tone: 'ok' },
          { a: [1, 0], b: [1, 1], tone: 'ok', label: '1' },
          { a: [0, 0], b: [1, 1], tone: 'warn' },
        ],
        curves: [{ p: (t) => [Math.SQRT2 * Math.cos(t), Math.SQRT2 * Math.sin(t)], t: [0, Math.PI / 4], tone: 'warn', dash: true }],
        pts: [{ x: Math.SQRT2, y: 0, label: '√2', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'A4 kâğıdının uzun kenarının kısa kenarına oranı $\\sqrt{2}$\'dir: kâğıdı ortadan katlayınca aynı oran korunur. Bu oran hiçbir tam sayı oranıyla tam yazılamaz.\n\nBilgisayar da $\\sqrt{2}$\'yi tam saklayamaz; hep yaklaşık bir değerle hesaplar.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1.4142, 0], C: [1.4142, 1], D: [0, 1], M: [0.7071, 0], N: [0.7071, 1] },
        polys: [
          { p: 'AMND', fill: 'acc' },
          { p: 'MBCN', fill: 'info' },
        ],
        segs: [{ s: 'MN', dash: true }, { s: 'AB', label: '√2' }, { s: 'AD', label: '1' }, { s: 'DN', label: '√2/2' }],
        texts: [
          { at: [0.3536, 0.5], s: 'A5' },
          { at: [1.0607, 0.5], s: 'A5' },
        ],
        hide: ['A', 'B', 'C', 'D', 'M', 'N'],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Olmayana ergi: değilini varsay, çelişki bul.\n- $\\sqrt{2} = \\frac{a}{b}$ en sade varsayılır; $a$ ile $b$ ikisi de çift çıkar.\n- Aynı yöntem: asallar sonsuzdur.\n\nKarıştırma: "her ... için" önermesinin değili "en az bir ... için değil"dir, "hiçbiri" değildir.',
    },
  ],
  gens: [
    // which number is rational
    (r, lv) => {
      const nonSq = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 24];
      const sq = (n: number) => Number.isInteger(Math.sqrt(n));
      if (lv === 1) {
        const s = r.int(2, 15);
        const ws = r.shuffle(nonSq).slice(0, 4);
        return mcq({
          text: 'Aşağıdakilerden hangisi **rasyonel** bir sayıdır?',
          right: `$\\sqrt{${s * s}}$`,
          wrong: ws.map((w) => `$\\sqrt{${w}}$`),
          sol: [`$${s * s} = ${s}^2$ olduğundan $\\sqrt{${s * s}} = ${s} = \\frac{${s}}{1}$: rasyonel.`, `Diğerlerinin altındaki sayılar tam kare değil. $\\sqrt{2}$ ispatındaki yolla bunların karekökü irrasyoneldir.`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 9);
        let b = r.int(2, 9);
        if (a === b) b = b === 9 ? 2 : b + 1;
        const ws = r.shuffle(nonSq.filter((x) => x < 12)).slice(0, 4);
        const den = r.pick([4, 9, 16, 25]);
        return mcq({
          text: 'Aşağıdakilerden hangisi **rasyonel** bir sayıdır?',
          right: `$\\sqrt{\\frac{${a * a}}{${b * b}}}$`,
          wrong: ws.map((w, i) => (i % 2 ? `$\\sqrt{\\frac{${w}}{${den}}}$` : `$\\sqrt{\\frac{${den}}{${w}}}$`)),
          sol: [`$\\sqrt{\\frac{${a * a}}{${b * b}}} = \\frac{${a}}{${b}}$: iki tam sayının oranı, rasyonel.`, `Diğerlerinde pay ya da payda tam kare değil; kök irrasyonel kalır.`],
        });
      }
      // level 3: products of two roots
      const x = r.pick([2, 3, 5, 6, 7]);
      const k = r.int(2, 4);
      const y = x * k * k;
      const cands: string[] = [];
      for (const t of [2, 3, 5, 6, 7]) for (const z of [3, 5, 6, 8, 10, 12, 14]) if (t < z && !sq(t * z)) cands.push(`$\\sqrt{${t}} \\cdot \\sqrt{${z}}$`);
      return mcq({
        text: 'Aşağıdakilerden hangisi **rasyonel** bir sayıdır?',
        right: `$\\sqrt{${x}} \\cdot \\sqrt{${y}}$`,
        wrong: r.shuffle(cands).slice(0, 4),
        sol: [`$\\sqrt{${x}} \\cdot \\sqrt{${y}} = \\sqrt{${x * y}}$`, `$${x * y} = ${x * k}^2$, yani sonuç $${x * k}$: rasyonel.`, 'Diğerlerinde kökün altındaki çarpım tam kare değil; sonuç irrasyonel.'],
      });
    },
    // how many square roots from 1 to N are irrational
    (r, lv) => {
      const N = lv === 1 ? r.int(10, 30) : lv === 2 ? r.int(40, 120) : r.int(150, 600);
      const s = Math.floor(Math.sqrt(N));
      return numQ({
        text: `$\\sqrt{1}, \\sqrt{2}, \\sqrt{3}, \\dots, \\sqrt{${N}}$ sayılarından kaç tanesi **irrasyoneldir**? (Bilgi: bir doğal sayının karekökü ya tam sayıdır ya irrasyoneldir.)`,
        ans: N - s,
        wrong: [s, N - s - 1, N - s + 1, N],
        sol: [`Tam kare olanların kökü tam sayıdır: $1, 4, 9, \\dots, ${s * s}$.`, `$${s}^2 = ${s * s} \\leq ${N} < ${(s + 1) * (s + 1)} = ${s + 1}^2$: $${s}$ tam kare var.`, `Kalanların kökü irrasyonel: $${N} - ${s} = ${N - s}$`],
      });
    },
    // Euclid's number: the smallest prime factor of p1·…·pk + 1
    (r, lv) => {
      const k = lv === 1 ? r.int(2, 3) : lv === 2 ? r.int(2, 4) : r.int(3, 5);
      const list = r
        .shuffle(PRIMES.slice(0, lv === 1 ? 5 : 8))
        .slice(0, k)
        .sort((a, b) => a - b);
      const N = list.reduce((x, y) => x * y, 1) + 1;
      const p = spf(N);
      return numQ({
        text: `Listen $${list.join(', ')}$ asallarından oluşsun. $N = ${list.join(' \\cdot ')} + 1$ sayısının **en küçük asal böleni** kaçtır?`,
        ans: p,
        wrong: [list[list.length - 1], list[0], N - 1, p === N ? N + 2 : N],
        sol: [
          `$N = ${tex(N - 1)} + 1 = ${tex(N)}$`,
          `$N$'yi listedeki her asala bölünce kalan $1$: hiçbiri $N$'yi bölmez.`,
          p === N ? `$\\sqrt{N}$'den küçük hiçbir asal $N$'yi bölmüyor: $N$ asaldır.` : `Küçük asalları dene: $${tex(N)} = ${p} \\cdot ${tex(N / p)}$`,
          `En küçük asal bölen: $${tex(p)}$. Listede yok; yeni bir asal bulundu.`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tümevarım
/** n columns: column i holds i + 1 cells of one staircase and n − i cells of the other */
const stairs = (n: number) => ({
  t: 'grid' as const,
  w: n,
  h: n + 1,
  rects: Array.from({ length: n }, (_, i) => [
    { x: i, y: 0, w: 1, h: i + 1, tone: 'acc' as const },
    { x: i, y: i + 1, w: 1, h: n - i, tone: 'info' as const },
  ]).flat(),
});

/** a row of dominoes: the first `fallen` of them lean to the right, each as far as the next one lets it */
const dominoes = (fallen: number, total = 8) => {
  const gap = 0.8; // from one domino to the next
  const w = 0.2;
  const h = 1.5;
  // a domino turns about its lower right corner until its top touches the next one
  const sin = (gap - w) / h;
  const cos = Math.sqrt(1 - sin * sin);
  const pts: Record<string, [number, number]> = { G1: [-0.3, 0], G2: [total * gap + 0.6, 0] };
  const polys: { p: string; fill?: Tone; tone?: Tone }[] = [];
  for (let i = 0; i < total; i++) {
    const x = i * gap;
    const corners: [number, number][] =
      i < fallen
        ? [
            [x + w - w * cos, w * sin],
            [x + w, 0],
            [x + w + h * sin, h * cos],
            [x + w - w * cos + h * sin, w * sin + h * cos],
          ]
        : [
            [x, 0],
            [x + w, 0],
            [x + w, h],
            [x, h],
          ];
    corners.forEach((c, j) => (pts[`${'ABCD'[j]}${i}`] = c));
    polys.push(i < fallen ? { p: `A${i}B${i}C${i}D${i}`, fill: 'acc', tone: 'acc' } : { p: `A${i}B${i}C${i}D${i}` });
  }
  return {
    t: 'geo' as const,
    pts,
    polys,
    segs: [{ s: 'G1G2', tone: 'dim' as const }],
    texts: [...Array.from({ length: total }, (_, i) => ({ at: [i * gap + w / 2, -0.3] as [number, number], s: String(i + 1), tone: 'dim' as const })), { at: [total * gap + 0.3, 0.75] as [number, number], s: '…' }],
    hide: Object.keys(pts),
  };
};

const TONES4: Tone[] = ['acc', 'info', 'ok', 'vio'];
/** the first n odd numbers as L shapes on a board: together they fill an n×n square */
const oddLs = (n: number, board: number) => ({
  t: 'grid' as const,
  w: board,
  h: board,
  rects: Array.from({ length: n }, (_, i) =>
    i === 0
      ? [{ x: 0, y: 0, w: 1, h: 1, tone: TONES4[0], label: '1' }]
      : [
          { x: i, y: 0, w: 1, h: i + 1, tone: TONES4[i % 4] },
          { x: 0, y: i, w: i, h: 1, tone: TONES4[i % 4], label: String(2 * i + 1) },
        ],
  ).flat(),
});

/** the first rows of Pascal's triangle; 3 + 3 = 6 is marked */
const PASCAL = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]].flatMap((row, r) =>
  row.map((v, j) => ({ at: [j - r / 2, -0.75 * r] as [number, number], s: String(v), tone: (r === 3 && (j === 1 || j === 2) ? 'ok' : r === 4 && j === 2 ? 'warn' : 'fg') as Tone })),
);

const tumevarim: Lesson = {
  id: 'ileri-tumevarim',
  goal: 'Tümevarım ilkesini anlatabilir; taban adımı ve tümevarım adımıyla bir toplam formülünü ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sonsuz uzunlukta bir sıra domino taşı düşün. Hepsinin devrileceğinden nasıl emin olursun? Hepsini tek tek izleyemezsin.\n\nİki şey yeter: **ilk taş** devrilir ve **her taş** devrilince bir sonrakini devirir. Oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Devrilen taş', min: 0, max: 8, value: 0 },
        play: true,
        view: (v) => dominoes(v),
        caption: (v) => (v === 0 ? 'Henüz hiçbir taş devrilmedi.' : v < 8 ? `İlk $${v}$ taş devrildi; $${v}$. taş $${v + 1}$. taşı devirir.` : 'Her taş sonrakini devirir: sıra ne kadar uzun olsa da hepsi devrilir.'),
      },
    },
    {
      k: 'explain',
      text: 'Bir formül bul: $1 + 2 + \\dots + n$. Merdiveni iki kez çiz; ikincisini ters çevir. İkisi birlikte $n \\times (n+1)$ dikdörtgeni olur.\n\nMerdiven dikdörtgenin yarısıdır. Sürgüyle $n$\'yi değiştir.',
      viz: { t: 'dyn', param: { label: 'n', min: 1, max: 8, value: 4 }, view: (n) => stairs(n), caption: (n) => `$1 + \\dots + ${n} = \\frac{${n} \\cdot ${n + 1}}{2} = ${(n * (n + 1)) / 2}$` },
      rule: '$1 + 2 + \\dots + n = \\frac{n(n+1)}{2}$',
    },
    {
      k: 'explain',
      text: '$P(n)$, $n$\'ye bağlı bir önerme olsun. **Tümevarım ilkesi**:\n\n- **Taban adımı**: $P(1)$ doğru.\n- **Tümevarım adımı**: her $k \\geq 1$ için, $P(k)$ doğruysa $P(k+1)$ de doğru.\n\nİkisi ispatlanırsa $P(n)$ her $n \\geq 1$ için doğrudur. $P(k)$ varsayımına **tümevarım hipotezi** denir.',
      rule: 'Tümevarım: P(1) doğruysa ve her k için P(k) ⇒ P(k+1) ise, P(n) her n ≥ 1 için doğrudur.',
      viz: {
        t: 'geo',
        pts: { A1: [0.6, 0], B1: [1.4, 0], A2: [2.6, 0], B2: [3.4, 0], A3: [4.6, 0], B3: [5.4, 0], A4: [6.6, 0], B4: [7.4, 0] },
        segs: [
          { s: 'A1B1', arrow: true, tone: 'acc' },
          { s: 'A2B2', arrow: true, tone: 'acc' },
          { s: 'A3B3', arrow: true, tone: 'acc' },
          { s: 'A4B4', arrow: true, tone: 'acc' },
        ],
        texts: [
          { at: [0, 0], s: 'P(1)', tone: 'ok' },
          { at: [2, 0], s: 'P(2)' },
          { at: [4, 0], s: 'P(3)' },
          { at: [6, 0], s: 'P(4)' },
          { at: [8, 0], s: '…' },
          { at: [0, -0.7], s: 'taban', tone: 'ok' },
          { at: [1, 0.55], s: 'adım', tone: 'acc' },
          { at: [3, 0.55], s: 'adım', tone: 'acc' },
          { at: [5, 0.55], s: 'adım', tone: 'acc' },
          { at: [7, 0.55], s: 'adım', tone: 'acc' },
        ],
        hide: ['A1', 'B1', 'A2', 'B2', 'A3', 'B3', 'A4', 'B4'],
      },
    },
    {
      k: 'quiz',
      text: 'Biri tümevarım adımını ($P(k) \\Rightarrow P(k+1)$) ispatladı ama taban adımını hiç denetlemedi. Ne söylenebilir?',
      viz: dominoes(0),
      options: ['Önerme her $n$ için doğrudur.', 'Önerme yalnız çift $n$ için doğrudur.', 'Hiçbir şey: hiçbir taşın devrildiği bilinmiyor.', 'Önerme her $n$ için yanlıştır.', 'Önerme $n = 2$\'den başlayarak doğrudur.'],
      answer: 2,
      why: 'Adım yalnız "bir taş devrilirse sonraki de devrilir" der. İlk taş devrilmezse zincir başlamaz. Örnek: "$n = n + 1$" önermesi için adım çalışır ($k = k + 1$ ise $k + 1 = k + 2$) ama önerme hiçbir $n$ için doğru değildir.',
    },
    {
      k: 'example',
      text: '**Teorem.** Her $n \\geq 1$ için $1 + 2 + \\dots + n = \\frac{n(n+1)}{2}$.',
      lines: [
        'Taban: $n = 1$. Sol yan $1$, sağ yan $\\frac{1 \\cdot 2}{2} = 1$. Doğru.',
        'Tümevarım hipotezi: $1 + \\dots + k = \\frac{k(k+1)}{2}$ olsun.',
        'İki yana $k + 1$ ekle: $1 + \\dots + k + (k+1) = \\frac{k(k+1)}{2} + (k+1)$',
        '$(k+1)$ ortak çarpanını al: $(k+1)\\left(\\frac{k}{2} + 1\\right) = \\frac{(k+1)(k+2)}{2}$',
        'Bu, formülün $n = k + 1$ için yazılmış hâlidir: $P(k+1)$ doğru.',
        'Taban ve adım tamam: formül her $n \\geq 1$ için doğrudur.',
      ],
    },
    {
      k: 'input',
      text: '$1 + 2 + 3 + \\dots + 100$ toplamı kaçtır?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [3, 1.2], D: [0, 1.2] },
        polys: [
          { p: 'ABC', fill: 'acc' },
          { p: 'ACD', fill: 'info' },
        ],
        segs: [
          { s: 'AB', label: '100' },
          { s: 'BC', label: '101' },
        ],
        texts: [
          { at: [2.1, 0.3], s: '1 + 2 + … + 100', tone: 'acc' },
          { at: [0.85, 0.9], s: 'aynı toplam', tone: 'info' },
        ],
        hide: ['A', 'B', 'C', 'D'],
        note: 'Şekil ölçekli değildir.',
      },
      answer: 5050,
      hints: ['Formül: $\\frac{n(n+1)}{2}$, burada $n = 100$.'],
      solution: '$\\frac{100 \\cdot 101}{2} = 5050$',
    },
    {
      k: 'explain',
      text: 'Tek sayıları topla: $1 = 1$, $1 + 3 = 4$, $1 + 3 + 5 = 9$. Hep tam kare çıkıyor.\n\nŞekilde her renk bir L harfidir. Oynat: bir kareye L eklemek onu bir büyük kareye çevirir: $k^2 + (2k + 1) = (k+1)^2$.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 9, value: 4 },
        play: true,
        view: (n) => oddLs(n, 9),
        caption: (n) => (n === 1 ? '$1 = 1^2$' : `$1 + ${n === 2 ? '' : '\\dots + '}${2 * n - 1} = ${n}^2 = ${n * n}$`),
      },
      rule: '$1 + 3 + 5 + \\dots + (2n - 1) = n^2$',
    },
    {
      k: 'example',
      text: '**Teorem.** Her $n \\geq 1$ için $1 + 3 + \\dots + (2n - 1) = n^2$.',
      viz: {
        t: 'grid',
        w: 4,
        h: 4,
        rects: [
          { x: 0, y: 0, w: 3, h: 3, tone: 'acc', label: '9' },
          { x: 3, y: 0, w: 1, h: 4, tone: 'info' },
          { x: 0, y: 3, w: 3, h: 1, tone: 'info', label: '7' },
        ],
        note: 'k = 3: 9 + 7 = 16 = 4²',
      },
      lines: [
        'Taban: $n = 1$. Sol yan $1$, sağ yan $1^2 = 1$. Doğru.',
        'Hipotez: $1 + 3 + \\dots + (2k - 1) = k^2$ olsun.',
        'Sonraki tek sayı: $2(k+1) - 1 = 2k + 1$. İki yana ekle.',
        'Sağ yan: $k^2 + 2k + 1 = (k + 1)^2$',
        'Bu, $P(k+1)$\'dir. Taban ve adım tamam: her $n$ için doğru.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ünlü bir yanlış "ispat": "Her at sürüsünde bütün atlar aynı renktir." Adımda $k + 1$ at, ortak atları olan iki $k$\'lık gruba bölünür.\n\nHata: $k = 1$ iken iki grubun ortak atı yoktur. Adım **her** $k$ için çalışmalıdır; tek bir kopuk halka zinciri koparır.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 1, max: 6, value: 3 },
        view: (k) => {
          // k + 1 horses in a row: the first k in one group, the last k in the other
          const pts: Record<string, [number, number]> = { P: [0.3, -1.25], Q: [7.7, 1.25], A: [(1 + k) / 2, 0.12], B: [(3 + k) / 2, -0.12] };
          for (let i = 1; i <= k + 1; i++) pts[`H${i}`] = [i, 0];
          return {
            t: 'geo',
            pts,
            ellipses: [
              { c: 'A', rx: (k - 1) / 2 + 0.45, ry: 0.62, tone: 'acc', fill: 'acc' },
              { c: 'B', rx: (k - 1) / 2 + 0.45, ry: 0.62, tone: 'info', fill: 'info' },
            ],
            circles: Array.from({ length: k + 1 }, (_, i) => ({ c: `H${i + 1}`, r: 0.2, fill: 'fg' as const })),
            texts: [
              { at: [1, 1.05], s: `ilk ${k} at`, tone: 'acc' },
              { at: [k + 1, -1.05], s: `son ${k} at`, tone: 'info' },
            ],
            hide: Object.keys(pts),
          };
        },
        caption: (k) => (k === 1 ? '$k = 1$: $2$ at. İki grubun ortak atı **yok**; zincir burada kopar.' : `$k = ${k}$: $${k + 1}$ at. İki grubun $${k - 1}$ ortak atı var.`),
      },
    },
    {
      k: 'quiz',
      text: '$1 + 3 + 5 + \\dots + 19$ toplamı kaçtır?',
      options: ['$81$', '$190$', '$100$', '$121$', '$361$'],
      answer: 2,
      why: '$19 = 2n - 1$ ise $n = 10$: toplamda 10 tek sayı var. Toplam $10^2 = 100$. $81$, terim sayısını 9 sanmaktan; $361 = 19^2$, son terimin karesini almaktan gelir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1000 dolayı – 17. yüzyıl',
      who: 'el-Kerecî, Pascal',
      text: '1000 dolayında el-Kerecî, binom katsayıları ve küplerin toplamı için bir sonraki adımı öncekinden çıkaran akıl yürütmeler kullandı.\n\n17. yüzyılda Pascal, aritmetik üçgen (tahtada) üzerine yazdığı çalışmada yöntemi açıkça uyguladı: önce ilk durum, sonra "bir durumdan sonrakine".',
      viz: { t: 'geo', pts: { P: [-2.6, -3.2], Q: [2.6, 0.2] }, texts: PASCAL, hide: ['P', 'Q'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bilgisayar programlarındaki döngülerin doğruluğu tümevarımla ispatlanır: döngü başında bir koşul doğrudur ve her tur onu korur. Öyleyse döngü bitince de doğrudur.\n\nBileşik faiz formülü $A(1 + r)^n$ da yıl yıl tümevarımla çıkar. Tahtada her sütun bir öncekinin $1{,}1$ katı.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: '1000 TL, yıllık %10 bileşik faiz',
        unit: 'TL',
        data: [
          { label: 'başta', value: 1000 },
          { label: '1. yıl', value: 1100 },
          { label: '2. yıl', value: 1210 },
          { label: '3. yıl', value: 1331 },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Taban adımı: $P(1)$ doğru.\n- Tümevarım adımı: $P(k) \\Rightarrow P(k+1)$.\n- $1 + \\dots + n = \\frac{n(n+1)}{2}$, $1 + 3 + \\dots + (2n-1) = n^2$.\n\nKarıştırma: tümevarım hipotezi $P(k)$\'yı varsaymaktır; ispatlanacak olan $P(k+1)$\'dir.',
    },
  ],
  gens: [
    // sums with the formulas proved by induction
    (r, lv) => {
      const kind = lv === 1 ? r.pick(['nat', 'odd']) : lv === 2 ? r.pick(['range', 'oddTo']) : r.pick(['sq', 'pow']);
      if (kind === 'nat') {
        const n = r.int(10, 80);
        const s = (n * (n + 1)) / 2;
        return numQ({ text: `$1 + 2 + 3 + \\dots + ${n}$ toplamı kaçtır?`, ans: s, wrong: [n * (n + 1), (n * (n - 1)) / 2, (n * n) / 2, s + n], sol: [`Formül: $\\frac{n(n+1)}{2}$, $n = ${n}$`, `$\\frac{${n} \\cdot ${n + 1}}{2} = ${tex(s)}$`] });
      }
      if (kind === 'odd') {
        const n = r.int(6, 40);
        return numQ({ text: `İlk $${n}$ tek sayının toplamı ($1 + 3 + 5 + \\dots + ${2 * n - 1}$) kaçtır?`, ans: n * n, wrong: [(2 * n - 1) ** 2, (n - 1) ** 2, n * (n + 1), (n + 1) ** 2], sol: [`İlk $n$ tek sayının toplamı $n^2$'dir.`, `$${n}^2 = ${n * n}$`] });
      }
      if (kind === 'range') {
        const a = r.int(5, 30);
        const b = a + r.int(10, 50);
        const s = (b * (b + 1)) / 2 - ((a - 1) * a) / 2;
        return numQ({
          text: `$${a} + ${a + 1} + \\dots + ${b}$ toplamı kaçtır?`,
          ans: s,
          wrong: [(b * (b + 1)) / 2 - (a * (a + 1)) / 2, (b * (b + 1)) / 2, s + b, s - a],
          sol: [`$1$'den $${b}$${ek(b, 'e')} kadar topla, $1$'den $${a - 1}$${ek(a - 1, 'e')} kadar olanı çıkar.`, `$\\frac{${b} \\cdot ${b + 1}}{2} - \\frac{${a - 1} \\cdot ${a}}{2} = ${tex((b * (b + 1)) / 2)} - ${tex(((a - 1) * a) / 2)}$`, `$= ${tex(s)}$`],
        });
      }
      if (kind === 'oddTo') {
        const n = r.int(15, 60);
        const last = 2 * n - 1;
        return numQ({ text: `$1 + 3 + 5 + \\dots + ${last}$ toplamı kaçtır?`, ans: n * n, wrong: [last * last, (n - 1) ** 2, (n + 1) ** 2, (last * (last + 1)) / 2], sol: [`Son terim $2n - 1 = ${last}$, öyleyse $n = ${n}$ terim var.`, `Toplam $n^2 = ${n}^2 = ${tex(n * n)}$`] });
      }
      if (kind === 'sq') {
        const n = r.int(5, 25);
        const s = (n * (n + 1) * (2 * n + 1)) / 6;
        return numQ({
          text: `Tümevarımla ispatlanan formül: $1^2 + 2^2 + \\dots + n^2 = \\frac{n(n+1)(2n+1)}{6}$. Buna göre $1^2 + 2^2 + \\dots + ${n}^2$ kaçtır?`,
          ans: s,
          wrong: [((n * (n + 1)) / 2) ** 2, (n * (n + 1)) / 2, s - n * n, s + (n + 1) ** 2],
          sol: [`$n = ${n}$ koy: $\\frac{${n} \\cdot ${n + 1} \\cdot ${2 * n + 1}}{6}$`, `$= \\frac{${tex(n * (n + 1) * (2 * n + 1))}}{6} = ${tex(s)}$`],
        });
      }
      const n = r.int(6, 16);
      return numQ({
        text: `Tümevarımla ispatlanan formül: $1 + 2 + 4 + \\dots + 2^{n-1} = 2^n - 1$. Buna göre $1 + 2 + 4 + \\dots + ${tex(2 ** (n - 1))}$ kaçtır?`,
        ans: 2 ** n - 1,
        wrong: [2 ** (n - 1) - 1, 2 ** n, 2 ** (n + 1) - 1, 2 ** (n - 1)],
        sol: [`Son terim $${tex(2 ** (n - 1))} = 2^{${n - 1}}$, öyleyse $n = ${n}$.`, `Toplam $2^{${n}} - 1 = ${tex(2 ** n)} - 1 = ${tex(2 ** n - 1)}$`],
      });
    },
    // the term added in the induction step
    (r, lv) => {
      const k = r.int(4, lv === 1 ? 15 : 40);
      const kind = lv === 1 ? 'nat' : lv === 2 ? r.pick(['odd', 'nat']) : r.pick(['sq', 'pow', 'odd']);
      const T: Record<string, [string, number, number[], string]> = {
        nat: ['1 + 2 + \\dots + k', k + 1, [k, k + 2, 2 * k + 1], `Sonraki terim $k + 1 = ${k + 1}$`],
        odd: ['1 + 3 + \\dots + (2k - 1)', 2 * k + 1, [2 * k - 1, 2 * k + 3, k + 1, (k + 1) ** 2], `Sonraki tek sayı $2(k+1) - 1 = 2k + 1 = ${2 * k + 1}$`],
        sq: ['1^2 + 2^2 + \\dots + k^2', (k + 1) ** 2, [k * k, k + 1, 2 * k + 1, (k + 2) ** 2], `Sonraki terim $(k+1)^2 = ${k + 1}^2 = ${(k + 1) ** 2}$`],
        pow: ['1 + 2 + 4 + \\dots + 2^{k-1}', 0, [], ''],
      };
      if (kind === 'pow') {
        const kk = r.int(4, 14);
        return numQ({
          text: `$1 + 2 + 4 + \\dots + 2^{k-1} = 2^k - 1$ önermesini tümevarımla ispatlıyorsun. $k = ${kk}$ iken $P(k)$'dan $P(k+1)$'e geçmek için sol yana hangi sayı eklenir?`,
          ans: 2 ** kk,
          wrong: [2 ** (kk - 1), 2 ** (kk + 1), 2 ** kk - 1, 2 * kk],
          sol: [`$P(k)$'nın son terimi $2^{k-1}$. Sonraki terim $2^k$.`, `$k = ${kk}$: $2^{${kk}} = ${tex(2 ** kk)}$`],
        });
      }
      const [lhs, ans, wrong, line] = T[kind];
      return numQ({
        text: `$${lhs}$ toplamı için formülü tümevarımla ispatlıyorsun. $k = ${k}$ iken $P(k)$'dan $P(k+1)$'e geçmek için sol yana hangi sayı eklenir?`,
        ans,
        wrong,
        sol: ['Tümevarım adımında sol yana yalnız bir sonraki terim eklenir.', line],
      });
    },
    // guess the closed form of a recurrence, then use it
    (r, lv) => {
      if (lv === 1) {
        const c = r.int(1, 9);
        const d = r.int(2, 9);
        const N = r.int(12, 40);
        const v = c + (N - 1) * d;
        return numQ({
          text: `$a_1 = ${c}$ ve her $n$ için $a_{n+1} = a_n + ${d}$. $a_{${N}}$ kaçtır? (Kalıbı tahmin et; tümevarımla doğrulanır.)`,
          ans: v,
          wrong: [c + N * d, N * d, c + (N - 2) * d, v + c],
          sol: [`$a_1 = ${c}$, $a_2 = ${c + d}$, $a_3 = ${c + 2 * d}$: her adımda $${d}$ ekleniyor.`, `Tahmin: $a_n = ${c} + (n - 1) \\cdot ${d}$. Tümevarım: $a_{n+1} = a_n + ${d} = ${c} + n \\cdot ${d}$.`, `$a_{${N}} = ${c} + ${N - 1} \\cdot ${d} = ${v}$`],
        });
      }
      if (lv === 2) {
        const N = r.int(10, 30);
        return numQ({
          text: `$a_1 = 1$ ve her $n$ için $a_{n+1} = a_n + 2n + 1$. $a_{${N}}$ kaçtır? (İlk terimleri yaz, kalıbı bul.)`,
          ans: N * N,
          wrong: [(N - 1) ** 2, (N + 1) ** 2, 2 * N + 1, N * (N + 1)],
          sol: ['$a_1 = 1$, $a_2 = 4$, $a_3 = 9$, $a_4 = 16$: tahmin $a_n = n^2$.', 'Tümevarım: $a_{n+1} = n^2 + 2n + 1 = (n+1)^2$.', `$a_{${N}} = ${N}^2 = ${N * N}$`],
        });
      }
      const three = r.bool();
      const N = three ? r.int(5, 9) : r.int(8, 15);
      const b = three ? 3 : 2;
      const v = b ** N - 1;
      return numQ({
        text: three ? `$a_1 = 2$ ve her $n$ için $a_{n+1} = 3a_n + 2$. $a_{${N}}$ kaçtır?` : `$a_1 = 1$ ve her $n$ için $a_{n+1} = 2a_n + 1$. $a_{${N}}$ kaçtır?`,
        ans: v,
        wrong: [b ** (N - 1) - 1, b ** (N + 1) - 1, b ** N, b ** N + 1],
        sol: three
          ? ['$a_1 = 2$, $a_2 = 8$, $a_3 = 26$, $a_4 = 80$: hepsi bir $3$ kuvvetinin $1$ eksiği.', 'Tahmin $a_n = 3^n - 1$. Adım: $3(3^n - 1) + 2 = 3^{n+1} - 1$.', `$a_{${N}} = 3^{${N}} - 1 = ${tex(v)}$`]
          : ['$a_1 = 1$, $a_2 = 3$, $a_3 = 7$, $a_4 = 15$: hepsi bir $2$ kuvvetinin $1$ eksiği.', 'Tahmin $a_n = 2^n - 1$. Adım: $2(2^n - 1) + 1 = 2^{n+1} - 1$.', `$a_{${N}} = 2^{${N}} - 1 = ${tex(v)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Güvercin yuvası
const MONTHS = ['O', 'Ş', 'M', 'N', 'M', 'H', 'T', 'A', 'E', 'E', 'K', 'A'];
/** 13 learners in the upper row, the 12 months under them: one learner has no month of her own */
const classAndMonths = {
  t: 'grid' as const,
  w: 13,
  h: 2,
  cells: Array.from({ length: 13 }, (_, i) => [i, 1] as [number, number]),
  rects: MONTHS.map((m, i) => ({ x: i, y: 0, w: 1, h: 1, tone: 'info' as const, label: m })),
  note: 'Üstte 13 öğrenci, altta 12 ay',
};
/** five objects in four boxes, in different ways */
const FIVE_IN_FOUR = [
  [2, 1, 1, 1],
  [1, 1, 1, 2],
  [1, 3, 0, 1],
  [0, 0, 5, 0],
  [1, 2, 2, 0],
];

const guvercin: Lesson = {
  id: 'ileri-guvercin',
  goal: 'Güvercin yuvası ilkesini ve genelleştirilmiş biçimini ispatlayabilir, "en az kaç" sorularında kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sınıfta 13 öğrenci var. İkisinin aynı ayda doğduğundan emin olabilir misin?\n\nKimsenin doğum gününü bilmeden cevap: **evet**. Nasıl bu kadar emin olabiliyoruz?',
      viz: classAndMonths,
    },
    {
      k: 'explain',
      text: '**Güvercin yuvası ilkesi**: $n + 1$ güvercin $n$ yuvaya girerse, en az bir yuvada en az $2$ güvercin vardır.\n\nŞekilde 5 güvercin, 4 yuva. Nasıl dağıtırsan dağıt, bir yuva kalabalık olur.',
      viz: { t: 'dots', groups: [2, 1, 1, 1], perRow: 2, labels: ['1.', '2.', '3.', '4.'] },
      rule: 'Güvercin yuvası: n + 1 nesne n kutuya konursa bir kutuda en az 2 nesne olur.',
    },
    {
      k: 'explain',
      text: '**İspat** (olmayana ergi): Her yuvada en çok $1$ güvercin olsun. O zaman toplam güvercin sayısı en çok $n$ olur.\n\nAma $n + 1$ güvercin var ve $n + 1 > n$. Çelişki. Öyleyse bir yuvada en az $2$ güvercin vardır. Tahtada $n = 8$: oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Güvercin', min: 1, max: 9, value: 4 },
        play: true,
        view: (v) => ({
          t: 'grid',
          w: 8,
          h: 2,
          cells: Array.from({ length: Math.min(v, 8) }, (_, i) => [i, 0] as [number, number]),
          rects: v > 8 ? [{ x: 3, y: 1, w: 1, h: 1, tone: 'warn', label: '9.' }] : [],
          note: 'Her sütun bir yuva: 8 yuva',
        }),
        caption: (v) => (v <= 8 ? `$${v}$ güvercin, $8$ yuva: her yuvada en çok $1$ güvercin.` : '$9$. güvercine boş yuva yok: bir yuvada $2$ güvercin.'),
      },
    },
    {
      k: 'quiz',
      text: '13 öğrenciyi doğdukları aya göre ayırıyorsun. Hangisi **kesin** doğrudur?',
      viz: classAndMonths,
      options: ['Her ayda en az bir öğrenci doğmuştur.', 'En az iki öğrenci aynı ayda doğmuştur.', 'Ocak\'ta iki öğrenci doğmuştur.', 'En az üç öğrenci aynı ayda doğmuştur.', 'Hiçbir ayda ikiden çok öğrenci yoktur.'],
      answer: 1,
      why: 'Yuva: 12 ay. Güvercin: 13 öğrenci. $13 > 12$, öyleyse bir ayda en az 2 öğrenci vardır. Hangi ay olduğunu ilke söylemez; üç kişi olması da gerekmez.',
    },
    {
      k: 'explain',
      text: '**Genel biçim**: $n$ nesne $k$ kutuya konursa bir kutuda en az $\\lceil n/k \\rceil$ nesne olur.\n\n$\\lceil x \\rceil$, "$x$\'in tavanı" diye okunur: $x$\'ten küçük olmayan en küçük tam sayı. $\\lceil 2{,}25 \\rceil = 3$, $\\lceil 4 \\rceil = 4$.',
      viz: {
        t: 'dyn',
        param: { label: 'Nesne sayısı', min: 4, max: 21, value: 9 },
        view: (n) => ({ t: 'dots', groups: [0, 1, 2, 3].map((i) => Math.floor(n / 4) + (i < n % 4 ? 1 : 0)), perRow: 3, labels: n < 8 ? ['1.', '2.', '3.', '4.'] : ['1. kutu', '2. kutu', '3. kutu', '4. kutu'] }),
        caption: (n) => `$${n}$ nesne, $4$ kutu: en kalabalık kutuda en az $\\lceil ${n}/4 \\rceil = ${Math.ceil(n / 4)}$ nesne.`,
      },
      rule: 'Genel güvercin yuvası: n nesne k kutuya konursa bir kutuda en az ⌈n/k⌉ nesne olur.',
    },
    {
      k: 'example',
      text: '100 kişi var. Aynı ayda doğmuş en az kaç kişi olduğu kesindir?',
      viz: { t: 'chart', kind: 'hist', title: 'En eşit dağılım: 4 ayda 9, 8 ayda 8 kişi', data: MONTHS.map((m, i) => ({ label: m, value: i < 4 ? 9 : 8 })) },
      lines: [
        'Kutular aylar: $k = 12$. Nesneler kişiler: $n = 100$.',
        'Kişileri aylara olabildiğince eşit dağıt: $12 \\cdot 8 = 96$.',
        'Kalan $4$ kişi bir yere gitmek zorunda; bir ay $9$ kişiye çıkar.',
        'Olmayana ergi: her ayda en çok $8$ kişi olsaydı toplam en çok $96$ olurdu.',
        'Sonuç: bir ayda en az $\\lceil 100/12 \\rceil = 9$ kişi.',
      ],
    },
    {
      k: 'input',
      text: '$50$ top $7$ kutuya konuyor. En kalabalık kutuda **en az** kaç top olduğu kesindir?',
      answer: 8,
      hints: ['$\\lceil 50/7 \\rceil$ hesapla.', '$7 \\cdot 7 = 49 < 50$'],
      solution: 'Her kutuda en çok $7$ top olsaydı toplam en çok $49$ olurdu. $50 > 49$, öyleyse bir kutuda en az $\\lceil 50/7 \\rceil = 8$ top vardır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İlke **hangi** kutunun kalabalık olduğunu söylemez; yalnız böyle bir kutunun **var** olduğunu söyler.\n\nAyrıca nesne sayısı kutu sayısını aşmalı: 12 kişi 12 farklı ayda doğmuş olabilir.',
      viz: {
        t: 'dyn',
        param: { label: 'Dağılım', min: 1, max: 5, value: 1 },
        view: (i) => ({ t: 'dots', groups: FIVE_IN_FOUR[i - 1], perRow: 3, labels: ['1.', '2.', '3.', '4.'] }),
        caption: (i) => {
          const d = FIVE_IN_FOUR[i - 1];
          const most = Math.max(...d);
          const boxes = d.flatMap((x, j) => (x === most ? [`${j + 1}.`] : []));
          return `$5$ nesne, $4$ kutu. En kalabalık: ${boxes.join(' ve ')} kutu ($${most}$ nesne).`;
        },
      },
    },
    {
      k: 'explain',
      text: 'Kenarı $2$ olan bir kareye $5$ nokta koy. İkisinin arası en çok $\\sqrt{2}$ olur. Neden?\n\nKareyi 4 küçük kareye böl: yuvalar. 5 nokta, 4 yuva: iki nokta aynı küçük karededir. Küçük karede en uzak iki nokta köşegenin uçlarıdır: $\\sqrt{2}$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2], E: [1, 0], F: [1, 2], G: [0, 1], H: [2, 1], P1: [0.4, 0.5], P2: [1.6, 0.3], P3: [1.5, 1.6], P4: [0.3, 1.4], P5: [0.7, 1.8] },
        polys: ['ABCD'],
        segs: [{ s: 'EF', dash: true }, { s: 'GH', dash: true }, { s: 'P4P5', tone: 'warn' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      },
    },
    {
      k: 'quiz',
      text: 'Kenarı $2$ olan bir karenin içine $5$ nokta koyuyorsun. Hangisi **kesin** doğrudur?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2], E: [1, 0], F: [1, 2], G: [0, 1], H: [2, 1] },
        polys: ['ABCD'],
        segs: [
          { s: 'EF', dash: true, tone: 'dim' },
          { s: 'GH', dash: true, tone: 'dim' },
          { s: 'AB', label: '2' },
          { s: 'BC', label: '2' },
        ],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      },
      options: ['Noktalardan biri karenin merkezindedir.', 'Üç nokta aynı küçük karededir.', 'Her iki noktanın arası en az $1$\'dir.', 'Hiçbir iki noktanın arası $\\sqrt{2}$\'den küçük değildir.', 'Arası en çok $\\sqrt{2}$ olan iki nokta vardır.'],
      answer: 4,
      why: '4 küçük kare yuvadır, 5 nokta güvercindir. İki nokta aynı küçük karededir ve küçük karenin köşegeni $\\sqrt{2}$\'dir. Diğer seçenekler noktalar uygun yerleştirilince bozulur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1834 dolayı',
      who: 'Peter Gustav Lejeune Dirichlet',
      text: 'Fikir daha eskidir ama ilk kez açıkça Dirichlet\'nin sayılar kuramı çalışmalarında bir ilke olarak kullanıldı. Almancada adı "çekmece ilkesi"dir.\n\nDirichlet onu, kesirlerle gerçel sayılara ne kadar iyi yaklaşılabileceğini ispatlamak için kullandı. Tahtada $k\\sqrt{2}$\'nin kesir kısımları, $k = 0, \\dots, 5$: 6 sayı, 5 aralık.',
      viz: {
        t: 'numline',
        min: 0,
        max: 1,
        step: 0.2,
        marks: [
          { x: 0, label: '0', tone: 'warn' },
          { x: 0.0711, label: '5', tone: 'warn' },
          { x: 0.2426, label: '3' },
          { x: 0.4142, label: '1' },
          { x: 0.6569, label: '4' },
          { x: 0.8284, label: '2' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Her dosyayı küçülten kayıpsız sıkıştırma programı yoktur. $n$ bitlik $2^n$ dosya vardır; daha kısa dosyaların sayısı $2^n - 1$\'dir. İki dosya aynı çıktıya düşer ve geri açılamaz (tahtada $n = 2$).\n\nŞifrelemedeki özet (hash) fonksiyonlarında çakışmaların var olması da aynı nedenledir.',
      viz: {
        t: 'geo',
        pts: { L: [0, 0], R: [4, -0.2], A1: [0.45, 1.5], B1: [3.35, 0.9], A2: [0.45, 0.5], B2: [3.6, -0.15], A3: [0.45, -0.5], B3: [3.6, -1.05], A4: [0.45, -1.5], B4: [3.6, -1.35] },
        ellipses: [
          { c: 'L', rx: 0.9, ry: 2.1, tone: 'acc' },
          { c: 'R', rx: 0.9, ry: 1.7, tone: 'info' },
        ],
        segs: [
          { s: 'A1B1', arrow: true },
          { s: 'A2B2', arrow: true },
          { s: 'A3B3', arrow: true },
          { s: 'A4B4', arrow: true, tone: 'err' },
        ],
        texts: [
          { at: [0, 2.5], s: '2 bitlik: 4 dosya', tone: 'acc' },
          { at: [4, 2.5], s: 'daha kısa: 3 dosya', tone: 'info' },
          { at: [0, 1.5], s: '00' },
          { at: [0, 0.5], s: '01' },
          { at: [0, -0.5], s: '10' },
          { at: [0, -1.5], s: '11' },
          { at: [4, 0.8], s: 'boş' },
          { at: [4, -0.2], s: '0' },
          { at: [4, -1.2], s: '1' },
        ],
        hide: ['L', 'R', 'A1', 'B1', 'A2', 'B2', 'A3', 'B3', 'A4', 'B4'],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $n + 1$ nesne, $n$ kutu: bir kutuda en az 2 nesne.\n- $n$ nesne, $k$ kutu: bir kutuda en az $\\lceil n/k \\rceil$.\n- İspatı olmayana ergidir.\n\nKarıştırma: ilke kalabalık bir kutunun **var** olduğunu söyler, **hangisi** olduğunu söylemez.',
    },
  ],
  gens: [
    // at least ⌈n/k⌉ in one box
    (r, lv) => {
      const ctx = r.pick([
        { k: 12, q: (n: number) => `$${n}$ kişinin doğduğu aylara bakıyorsun. Aynı ayda doğmuş en az kaç kişi olduğu kesindir?` },
        { k: 7, q: (n: number) => `$${n}$ kişinin haftanın hangi gününde doğduğuna bakıyorsun. Aynı günde doğmuş en az kaç kişi olduğu kesindir?` },
        { k: 4, q: (n: number) => `$${n}$ öğrencinin kan grubuna bakıyorsun (A, B, AB, 0). Aynı kan grubundan en az kaç öğrenci olduğu kesindir?` },
        { k: 5, q: (n: number) => `$${n}$ kitap $5$ rafa yerleştiriliyor. En kalabalık rafta en az kaç kitap olduğu kesindir?` },
        { k: 9, q: (n: number) => `$${n}$ top $9$ kutuya atılıyor. En kalabalık kutuda en az kaç top olduğu kesindir?` },
      ]);
      const k = ctx.k;
      let n = lv === 1 ? r.int(k + 1, 3 * k) : lv === 2 ? r.int(3 * k, 12 * k) : r.int(12 * k, 40 * k);
      if (n % k === 0 && lv > 1) n += r.int(1, k - 1);
      const c = Math.ceil(n / k);
      return numQ({
        text: ctx.q(n),
        ans: c,
        wrong: [Math.floor(n / k) === c ? c - 1 : Math.floor(n / k), c + 1, k, Math.round(n / 2)],
        sol: [`Kutu sayısı $k = ${k}$, nesne sayısı $n = ${n}$.`, `Her kutuda en çok $${c - 1}$ olsaydı toplam en çok $${k} \\cdot ${c - 1} = ${k * (c - 1)}$ olurdu; bu $${n}$${ek(n, 'den')} az.`, `Öyleyse bir kutuda en az $\\lceil ${n}/${k} \\rceil = ${c}$ var.`],
      });
    },
    // how many to guarantee m in one box
    (r, lv) => {
      const ctx = r.pick([
        ['Bir çekmecede 5 renk çorap var.', 5, 'çorap', 'renkte'],
        ['Bir torbada 3 renk bilye var.', 3, 'bilye', 'renkte'],
        ['Kişileri burçlarına göre ayırıyorsun (12 burç).', 12, 'kişi', 'burçta'],
        ['Kişileri doğdukları güne göre ayırıyorsun (7 gün).', 7, 'kişi', 'günde'],
        ['Bir kutuda 4 renk kalem var.', 4, 'kalem', 'renkte'],
      ] as const);
      const k = ctx[1];
      const m = lv === 1 ? 2 : lv === 2 ? r.int(3, 5) : r.int(6, 12);
      const ans = k * (m - 1) + 1;
      return numQ({
        text: `${ctx[0]} Gözün kapalı seçiyorsun. Aynı ${ctx[3]} en az $${m}$ ${ctx[2]} olmasını **garanti** etmek için en az kaç ${ctx[2]} seçmelisin?`,
        ans,
        wrong: [k * m, k * (m - 1), k * m + 1, k + m],
        sol: [`En kötü durum: her gruptan $${m - 1}$ tane, toplam $${k} \\cdot ${m - 1} = ${k * (m - 1)}$. Henüz garanti yok.`, `Bir tane daha seçince bir grup $${m}$${ek(m, 'e')} çıkar.`, `Cevap: $${k * (m - 1)} + 1 = ${ans}$`],
      });
    },
    // choosing numbers: two with the same remainder, a pair with a fixed sum, one dividing another
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(3, 12);
        return numQ({
          text: `İstediğin tam sayıları seçiyorsun. Seçtiklerin arasında $${k}$${ek(k, 'e')} bölündüğünde **aynı kalanı** veren iki sayı olmasını garanti etmek için en az kaç sayı seçmelisin?`,
          ans: k + 1,
          wrong: [k, k - 1, 2 * k, k + 2],
          sol: [`$${k}$${ek(k, 'e')} bölümden kalan $0, 1, \\dots, ${k - 1}$ olabilir: $${k}$ yuva.`, `$${k}$ sayı farklı kalanlar verebilir. $${k + 1}$. sayı bir yuvayı tekrarlar.`, `Cevap: $${k + 1}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(5, 25);
        return numQ({
          text: `$\\{1, 2, \\dots, ${2 * n}\\}$ kümesinden sayı seçiyorsun. Toplamı $${2 * n + 1}$ olan iki sayıyı garanti etmek için en az kaç sayı seçmelisin?`,
          ans: n + 1,
          wrong: [n, 2 * n, n + 2, 2 * n + 1],
          sol: [`Sayıları toplamı $${2 * n + 1}$ olan çiftlere ayır: $\\{1, ${2 * n}\\}, \\{2, ${2 * n - 1}\\}, \\dots, \\{${n}, ${n + 1}\\}$.`, `Bunlar $${n}$ yuvadır. Her yuvadan bir sayı alırsan $${n}$ sayıda toplam henüz garanti değil.`, `$${n + 1}$. sayı bir çifti tamamlar. Cevap: $${n + 1}$`],
        });
      }
      const n = r.int(5, 30);
      return numQ({
        text: `$\\{1, 2, \\dots, ${2 * n}\\}$ kümesinden sayı seçiyorsun. Birinin diğerini böldüğü iki sayıyı garanti etmek için en az kaç sayı seçmelisin?`,
        ans: n + 1,
        wrong: [n, 2 * n, n + 2, n - 1],
        sol: [`Her sayıyı $2^a \\cdot t$ biçiminde yaz; $t$ tek. $t$ değerleri $1, 3, \\dots, ${2 * n - 1}$: $${n}$ yuva.`, `$${n + 1}$ sayıdan ikisinin $t$'si aynıdır; küçüğü büyüğü böler.`, `$${n + 1}, ${n + 2}, \\dots, ${2 * n}$ ($${n}$ sayı) seçilirse hiçbiri diğerini bölmez; $${n}$ yetmez.`, `Cevap: $${n + 1}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Karşı örnek
const karsi: Lesson = {
  id: 'ileri-karsi-ornek',
  goal: 'Bir genel önermeyi tek bir karşı örnekle çürütebilir ve yanlış bir ispattaki hatalı adımı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Arkadaşın diyor ki: "Her asal sayı tektir." $3, 5, 7, 11, 13$ hep tek.\n\nOnu yanıltmak için kaç örnek gerekir? Yalnız bir tane: $2$ asaldır ve çifttir.',
      viz: {
        t: 'numline',
        min: 1,
        max: 14,
        labelEvery: 1,
        marks: [
          { x: 2, label: 'çift asal', tone: 'warn' },
          { x: 3, tone: 'ok' },
          { x: 5, tone: 'ok' },
          { x: 7, tone: 'ok' },
          { x: 11, tone: 'ok' },
          { x: 13, tone: 'ok' },
        ],
      },
    },
    {
      k: 'explain',
      text: '"**Her** $x$ için $P(x)$" biçimindeki önermeyi çürütmek için $P$\'nin yanlış olduğu **tek bir** $x$ yeter. Bu $x$\'e **karşı örnek** denir.\n\nSürgüyle dene: "$2^n > n^2$" önermesi $n = 1$\'de doğru, sonra bozuluyor.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 8, value: 3 },
        view: (n) => ({ t: 'chart', kind: 'bar', data: [{ label: '2ⁿ', value: 2 ** n }, { label: 'n²', value: n * n }] }),
        caption: (n) => `$2^{${n}} = ${2 ** n}$, $${n}^2 = ${n * n}$: ${2 ** n > n * n ? `$n = ${n}$ önermeyi sağlıyor.` : `$n = ${n}$ bir **karşı örnektir**.`}`,
      },
      rule: '"Her x için P(x)" önermesini çürütmek için tek bir karşı örnek yeter.',
    },
    {
      k: 'quiz',
      text: '"Her $n \\geq 1$ tam sayısı için $n^2 + 1$ asaldır." Hangisi bu önermeye karşı örnektir?',
      options: ['$n = 1$', '$n = 2$', '$n = 4$', '$n = 6$', '$n = 3$'],
      answer: 4,
      why: '$3^2 + 1 = 10 = 2 \\cdot 5$: asal değil. Diğerleri: $1^2 + 1 = 2$, $2^2 + 1 = 5$, $4^2 + 1 = 17$, $6^2 + 1 = 37$, hepsi asal. Bu yüzden karşı örnek değiller.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1966',
      who: 'L. J. Lander ve T. R. Parkin',
      text: 'Euler 18. yüzyılda şunu sandı: bir 5. kuvveti başka 5. kuvvetlerin toplamı olarak yazmak için en az 5 terim gerekir.\n\nSanı yaklaşık 200 yıl ayakta kaldı. 1966\'da bilgisayar aramasıyla 4 terimli bir karşı örnek bulundu. Tek bir eşitlik sanıyı yıktı.',
      viz: { t: 'formula', tex: '\\begin{gathered} 27^5 + 84^5 + 110^5 \\\\ + \\, 133^5 = 144^5 \\end{gathered}' },
    },
    {
      k: 'input',
      text: 'Karşı örneği kısmen denetle. $27^5 + 84^5 + 110^5 + 133^5$ toplamının **son basamağı** kaçtır? (İpucu: bir sayının 5. kuvveti, sayının son basamağıyla biter.)',
      viz: { t: 'table', head: ['$d$', '$2$', '$3$', '$4$', '$7$'], rows: [['$d^5$', '$32$', '$243$', '$1024$', '$16807$']] },
      answer: 4,
      hints: ['Son basamaklar: $7$, $4$, $0$, $3$. Bunların 5. kuvvetleri de $7$, $4$, $0$, $3$ ile biter.', '$7 + 4 + 0 + 3 = 14$'],
      solution: 'Son basamaklar $7 + 4 + 0 + 3 = 14$, yani toplam $4$ ile biter. $144^5$ de $4^5 = 1024$ gibi $4$ ile biter. Denetim tutarlı.',
    },
    {
      k: 'example',
      text: 'Bir "ispat": $1 = 2$. Hatayı bul.',
      viz: { t: 'balance', left: '1 + 1', right: '1', tilt: -1 },
      lines: [
        '$a = b$ olsun; ikisi de $1$.',
        'İki yanı $a$ ile çarp: $a^2 = ab$',
        'İki yandan $b^2$ çıkar: $a^2 - b^2 = ab - b^2$',
        'Çarpanlara ayır: $(a - b)(a + b) = b(a - b)$',
        'İki yanı $(a - b)$\'ye böl: $a + b = b$',
        '$a = b = 1$ koy: $2 = 1$. Bir adım hatalı olmalı.',
      ],
    },
    {
      k: 'quiz',
      text: 'Bu "ispatta" hangi adım hatalıdır?',
      options: ['İki yanı $a$ ile çarpmak', 'İki yandan $b^2$ çıkarmak', 'İki yanı $(a - b)$\'ye bölmek', 'Çarpanlara ayırmak', '$a = b$ varsaymak'],
      answer: 2,
      why: '$a = b$ olduğu için $a - b = 0$. Sıfıra bölme tanımsızdır. $(a - b)(a + b) = b(a - b)$ eşitliği doğrudur ($0 = 0$); ama iki yanı sıfıra bölüp $a + b = b$ yazamazsın.',
    },
    {
      k: 'explain',
      text: 'Bir eşitliğin iki yanını bir ifadeyle bölmek ancak ifade sıfır değilse geçerlidir. Yanlış ispatların en sık gizli tuzağı budur. Tahtada: sıfırla çarpınca $2$ de $1$ de $0$ olur; geri dönüş yok.\n\nBir ispat yanlış bir sonuca varıyorsa, en az bir adımı hatalıdır. Hatayı bulmak da bir matematik becerisidir.',
      viz: {
        t: 'geo',
        pts: { L: [0, 0], R: [3.6, 0], A1: [0.35, 0.6], B1: [3.2, 0.1], A2: [0.35, -0.6], B2: [3.2, -0.1] },
        ellipses: [
          { c: 'L', rx: 0.8, ry: 1.4, tone: 'acc' },
          { c: 'R', rx: 0.7, ry: 0.8, tone: 'info' },
        ],
        segs: [
          { s: 'A1B1', arrow: true, tone: 'acc' },
          { s: 'A2B2', arrow: true, tone: 'acc' },
        ],
        texts: [
          { at: [0, 0.6], s: '2' },
          { at: [0, -0.6], s: '1' },
          { at: [3.6, 0], s: '0' },
          { at: [1.8, 1.1], s: '× 0', tone: 'acc' },
        ],
        hide: ['L', 'R', 'A1', 'B1', 'A2', 'B2'],
        note: '2 · 0 = 1 · 0, ama 2 ≠ 1',
      },
      rule: 'Bir eşitliği bir ifadeye bölmeden önce o ifadenin sıfır olmadığını göster.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Tersi doğru değildir: karşı örnek **bulamamak** ispat değildir. Goldbach sanısı ("$2$\'den büyük her çift sayı iki asalın toplamıdır") bilgisayarla $10^{18}$ mertebesindeki sayılara kadar denendi. Oynat: $60$\'a kadar dene.\n\nKarşı örnek bulunmadı; yine de ispatlanmadığı için hâlâ bir sanıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'Çift sayı', min: 4, max: 60, step: 2, value: 20 },
        play: true,
        view: (n) => {
          const [p, q] = goldbach(n);
          return {
            t: 'numline',
            min: 0,
            max: 60,
            step: 10,
            jumps: [
              { from: 0, to: p, label: String(p), tone: 'acc' },
              { from: p, to: n, label: String(q), tone: 'info' },
            ],
            marks: [{ x: n, tone: 'warn' }],
          };
        },
        caption: (n) => {
          const [p, q] = goldbach(n);
          return `$${n} = ${p} + ${q}$: karşı örnek değil. Ama denemek ispat değildir.`;
        },
      },
      rule: 'Karşı örnek bulamamak ispat değildir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi **tek bir örnekle** çürütülebilir?',
      options: ['"Bazı asal sayılar çifttir."', '"Asal sayılar sonsuz çoktur."', '"Her asal sayı tektir."', '"$\\sqrt{2}$ rasyoneldir."', '"Bazı tam kareler $3$ ile biter."'],
      answer: 2,
      why: '"Her" önermesi tek karşı örnekle ($2$) çürür. "Bazı ... " önermesini çürütmek için **hiçbir** örneğin uymadığını göstermek gerekir; bu bir ispattır. $\\sqrt{2}$\'nin rasyonel olmadığı da ispatla gösterilir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yazılım testi karşı örnek aramaktır. Başarısız tek bir test, programın hatalı olduğunu kesin gösterir. Ama Dijkstra\'nın dediği gibi, test hatanın varlığını gösterebilir, yokluğunu asla.\n\nŞifrelemede de bir yöntemi çökertmek için tek bir başarılı saldırı yeter.',
      viz: { t: 'dots', groups: [12], perRow: 12, strike: 1, labels: ['11 test geçti, 1 test kaldı'] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- "Her" önermesine tek karşı örnek yeter.\n- Yanlış sonuç, hatalı bir adım demektir; en sık hata sıfıra bölmedir.\n- Karşı örnek bulamamak ispat değildir.\n\nKarıştırma: "her" önermesini çürütmek tek örnekle olur; "bazı" önermesini çürütmek ispat ister.',
    },
  ],
  gens: [
    // find the counterexample among five numbers
    (r, lv) => {
      const claims: [string, (n: number) => boolean, string][] = [
        ['$n$ tek ise $n$ asaldır.', (n) => !(n % 2 === 1 && !isPrime(n)), 'tek ama asal değil'],
        ['$n$ $3$\'e bölünüyorsa $6$\'ya bölünür.', (n) => !(n % 3 === 0 && n % 6 !== 0), '$3$\'e bölünüyor ama $6$\'ya bölünmüyor'],
        ['$n$ $4$\'e bölünüyorsa $8$\'e bölünür.', (n) => !(n % 4 === 0 && n % 8 !== 0), '$4$\'e bölünüyor ama $8$\'e bölünmüyor'],
        ['$n^2 + n + 1$ asaldır.', (n) => isPrime(n * n + n + 1), '$n^2 + n + 1$ asal değil'],
        ['$2^n + 1$ asaldır.', (n) => isPrime(2 ** n + 1), '$2^n + 1$ asal değil'],
        ['$n$ asal ise $2^n - 1$ asaldır.', (n) => !(isPrime(n) && !isPrime(2 ** n - 1)), 'asal ama $2^n - 1$ asal değil'],
        ['$n$\'nin rakamları toplamı $6$\'ya bölünüyorsa $n$ de $6$\'ya bölünür.', (n) => !(String(n).split('').reduce((a, d) => a + Number(d), 0) % 6 === 0 && n % 6 !== 0), 'rakamları toplamı $6$\'ya bölünüyor ama kendisi bölünmüyor'],
      ];
      const pool = lv === 1 ? claims.slice(0, 3) : lv === 2 ? claims.slice(2, 5) : claims.slice(4);
      for (let tries = 0; tries < 50; tries++) {
        const [c, ok, why] = r.pick(pool);
        const range = Array.from({ length: c.includes('2^n') ? 14 : 60 }, (_, i) => i + 1);
        const bad = range.filter((n) => !ok(n));
        const good = range.filter((n) => ok(n));
        if (!bad.length || good.length < 4) continue;
        const x = r.pick(bad);
        const ws = r.shuffle(good).slice(0, 4);
        const detail = c.includes('2^n') ? `$2^{${x}} ${c.includes('- 1') ? '-' : '+'} 1 = ${tex(2 ** x + (c.includes('- 1') ? -1 : 1))}$` : c.includes('n^2') ? `$${x}^2 + ${x} + 1 = ${x * x + x + 1}$` : `$n = ${x}$`;
        return mcq({
          text: `"${c}" Aşağıdakilerden hangisi bu önermeye bir **karşı örnektir**?`,
          right: `$n = ${x}$`,
          wrong: ws.map((w) => `$n = ${w}$`),
          sol: [`Karşı örnek: varsayımı sağlayan ama sonucu sağlamayan sayı.`, `${detail}: ${why}.`, `Diğer seçenekler önermeyi sağlıyor (ya da varsayımı sağlamıyor), karşı örnek değil.`],
        });
      }
      return mcq({ text: '"Her asal sayı tektir." Hangisi bu önermeye karşı örnektir?', right: '$2$', wrong: ['$3$', '$9$', '$15$', '$1$'], sol: ['$2$ asaldır ve çifttir.'] });
    },
    // the gap in a false identity
    (r, lv) => {
      const a = r.int(1, lv === 1 ? 9 : 6);
      let b = r.int(1, lv === 1 ? 9 : 6);
      if (a === b) b += 1;
      if (lv === 1)
        return numQ({
          text: `Bir öğrenci "$(a + b)^2 = a^2 + b^2$" yazıyor. $a = ${a}$, $b = ${b}$ için sol yan ile sağ yanın farkı (sol − sağ) kaçtır?`,
          ans: 2 * a * b,
          wrong: [a * b, 0, (a + b) ** 2, a * a + b * b],
          sol: [`Sol: $(${a} + ${b})^2 = ${(a + b) ** 2}$`, `Sağ: $${a}^2 + ${b}^2 = ${a * a + b * b}$`, `Fark $${2 * a * b} = 2ab$. Sıfır değil: tek bir karşı örnek, eşitliğin genel olmadığını gösterir.`],
        });
      if (lv === 2)
        return numQ({
          text: `Bir öğrenci "$(a + b)^3 = a^3 + b^3$" yazıyor. $a = ${a}$, $b = ${b}$ için sol yan ile sağ yanın farkı (sol − sağ) kaçtır?`,
          ans: 3 * a * b * (a + b),
          wrong: [a * b * (a + b), 3 * a * b, 0, 2 * a * b],
          sol: [`Sol: $(${a} + ${b})^3 = ${(a + b) ** 3}$`, `Sağ: $${a}^3 + ${b}^3 = ${a ** 3 + b ** 3}$`, `Fark $${3 * a * b * (a + b)} = 3ab(a+b)$. Eşitlik genel değil.`],
        });
      return numQ({
        text: `Bir öğrenci "$2^{a + b} = 2^a + 2^b$" yazıyor. $a = ${a}$, $b = ${b}$ için sol yan ile sağ yanın farkı (sol − sağ) kaçtır?`,
        ans: 2 ** (a + b) - 2 ** a - 2 ** b,
        wrong: [2 ** (a + b), 2 ** a * 2 ** b - 2 ** (a * b), 2 ** (a + b) - 2 ** (a * b), 0],
        sol: [`Sol: $2^{${a + b}} = ${2 ** (a + b)}$`, `Sağ: $2^{${a}} + 2^{${b}} = ${2 ** a + 2 ** b}$`, `Fark: $${2 ** (a + b) - 2 ** a - 2 ** b}$. Doğrusu $2^{a+b} = 2^a \\cdot 2^b$'dir.`],
      });
    },
    // counterexample to "a | bc ⇒ a | b or a | c"
    (r, lv) => {
      const bases: [number, number, number][] = [
        [4, 2, 2],
        [6, 2, 3],
        [8, 2, 4],
        [9, 3, 3],
        [10, 2, 5],
        [12, 4, 3],
        [12, 6, 2],
        [15, 3, 5],
        [18, 6, 3],
      ];
      const [a, p, q] = r.pick(lv === 1 ? bases.slice(0, 5) : bases);
      const m1 = r.pick([1, 5, 7]);
      const m2 = r.pick([1, 7, 11]);
      const b = p * m1;
      const c = q * m2;
      const ok = b % a !== 0 && c % a !== 0 && (b * c) % a === 0;
      const B = ok ? b : p;
      const C = ok ? c : q;
      const wrong: string[] = [];
      for (let t = 0; t < 200 && wrong.length < 4; t++) {
        const x = r.int(2, 20);
        const y = r.int(2, 20);
        const isCounter = (x * y) % a === 0 && x % a !== 0 && y % a !== 0;
        const s = `$b = ${x}$, $c = ${y}$`;
        if (!isCounter && !wrong.includes(s) && !(x === B && y === C)) wrong.push(s);
      }
      return mcq({
        text: `Önerme: "$${a} \\mid bc$ ise $${a} \\mid b$ veya $${a} \\mid c$." ($x \\mid y$: "$x$, $y$'yi böler" diye okunur.) Hangisi bu önermeye karşı örnektir?`,
        right: `$b = ${B}$, $c = ${C}$`,
        wrong,
        sol: [`Karşı örnek: $${a} \\mid bc$ olmalı ama $${a}$ ne $b$'yi ne $c$'yi bölmeli.`, `$${B} \\cdot ${C} = ${B * C} = ${a} \\cdot ${(B * C) / a}$: $${a}$ böler.`, `$${a}$, $${B}$${ek(B, 'i')} de $${C}$${ek(C, 'i')} de bölmez. Önerme $${a}$ asal olmadığı için yanlıştır.`],
      });
    },
  ],
};

export default [ispatNedir, dogrudan, ergi, tumevarim, guvercin, karsi] satisfies Lesson[];

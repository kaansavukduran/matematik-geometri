// TYT · Üslü ve köklü sayılar
import type { Lesson, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, sqrtTex, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
/** the first n options that are different from each other and from the right one */
function uniq(right: string, cands: string[], n = 4): string[] {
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
/** a linear expression in LaTeX: lin([[2, 'x']], -3) = '2x - 3' */
function lin(terms: [number, string][], c = 0): string {
  let out = '';
  for (const [k, v] of terms) {
    if (k === 0) continue;
    const body = (Math.abs(k) === 1 ? '' : tex(Math.abs(k))) + v;
    out += out ? ` ${k < 0 ? '-' : '+'} ${body}` : `${k < 0 ? '-' : ''}${body}`;
  }
  if (c !== 0) out += out ? ` ${c < 0 ? '-' : '+'} ${tex(Math.abs(c))}` : tex(c);
  return out || '0';
}
/** a number in brackets when it is negative: (-3) */
const par = (x: number) => (x < 0 ? `(${tex(x)})` : tex(x));
/** b^e as a fraction [pay, payda] */
const powFrac = (b: number, e: number): [number, number] => (e >= 0 ? [b ** e, 1] : [1, b ** -e]);
/** the order of three named numbers from the smallest: "$b < a < c$", and the other orders as wrong options */
function orderQ(names: string[], vals: number[]): { right: string; wrong: string[] } {
  const idx = [0, 1, 2].sort((i, j) => vals[i] - vals[j]);
  const s = (o: number[]) => `$${o.map((i) => names[i]).join(' < ')}$`;
  const perms = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  const right = s(idx);
  // the reversed order first: it is the most common mistake
  const wrong = uniq(right, [s([...idx].reverse()), ...perms.map(s)]);
  return { right, wrong };
}

// ---------------------------------------------------------------- Üslü sayılar
const uslu: Lesson = {
  id: 'tyt-uslu',
  goal: 'Üs kurallarını nedeniyle kullanır, negatif ve kesirli tabanla işlem yapar, büyük kuvvetleri karşılaştırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir bakteri her saat ikiye bölünür. $10$ saat sonra sayısı $2 \\cdot 2 \\cdot \\ldots \\cdot 2$ olur: on tane $2$'nin çarpımı.\n\nBöyle uzun çarpımları kısa yazmak ve hızlı hesaplamak için bir yazım gerekir. Sürgüyle saati değiştir.`,
      viz: {
        t: 'dyn',
        param: { label: 'Saat', min: 0, max: 6, value: 3 },
        view: (n) => ({ t: 'dots', groups: [2 ** n], perRow: 8 }),
        caption: (n) => `$${n}$ saat sonra $2^{${n}} = ${2 ** n}$ bakteri.`,
      },
    },
    {
      k: 'explain',
      text: `$a^n$, $n$ tane $a$'nın çarpımıdır. $a$ **taban**, $n$ **üs** adını alır. "$a$ üssü $n$" diye okunur.\n\nTabloda üs birer azalınca sonuç $2$'ye bölünür. Aynı kuralı sürdürünce $2^0 = 1$ ve $2^{-1} = \\frac{1}{2}$ çıkar.`,
      viz: { t: 'table', head: ['$2^3$', '$2^2$', '$2^1$', '$2^0$', '$2^{-1}$', '$2^{-2}$'], rows: [['$8$', '$4$', '$2$', '$1$', '$\\frac{1}{2}$', '$\\frac{1}{4}$']] },
      rule: `$a^0 = 1$ ($a \\ne 0$), $a^{-n} = \\frac{1}{a^n}$, $\\left(\\frac{a}{b}\\right)^{-n} = \\left(\\frac{b}{a}\\right)^n$`,
    },
    {
      k: 'explain',
      text: `Kurallar çarpanları saymaktan gelir. $a^3 \\cdot a^2$ içinde $3 + 2 = 5$ tane $a$ var. $(a^3)^2$ içinde $2$ kez $3$ tane, yani $6$ tane $a$ var.\n\nBölmede pay ile paydadaki ortak çarpanlar sadeleşir: $\\frac{a^5}{a^2} = a^3$.`,
      viz: { t: 'table', head: ['Kural', 'Neden?'], rows: [['$a^m \\cdot a^n = a^{m+n}$', 'çarpanlar art arda dizilir'], ['$\\frac{a^m}{a^n} = a^{m-n}$', '$n$ tanesi sadeleşir'], ['$(a^m)^n = a^{mn}$', '$n$ grup, her biri $m$ tane'], ['$a^n \\cdot b^n = (ab)^n$', 'çarpanlar ikişer eşlenir']] },
      rule: `$a^m \\cdot a^n = a^{m+n}$, $\\frac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, $a^n \\cdot b^n = (ab)^n$`,
    },
    {
      k: 'quiz',
      text: `$\\frac{(2^3)^2 \\cdot 2^{-4}}{2^0}$ işleminin sonucu kaçtır?`,
      options: ['$32$', '$2$', '$4$', '$\\frac{1}{4}$', '$16$'],
      answer: 2,
      why: `$(2^3)^2 = 2^6$. $2^6 \\cdot 2^{-4} = 2^2$. Payda $2^0 = 1$. Sonuç $4$. $2$ bulan, $(2^3)^2$'yi $2^5$ sanır. $32$ bulan, $2^9$ sanır.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$(-2)^4 = 16$ ama $-2^4 = -16$. Parantez yoksa üs yalnız $2$'ye aittir; eksi dışarıda kalır.\n\nNegatif taban çift üste pozitif, tek üste negatif sonuç verir. Neden? Eksiler ikişer ikişer artıya döner; tek kalan eksi sonuca geçer.`,
      viz: { t: 'table', head: ['$(-2)^1$', '$(-2)^2$', '$(-2)^3$', '$(-2)^4$'], rows: [['$-2$', '$4$', '$-8$', '$16$']] },
      rule: `Negatif taban: çift üs pozitif, tek üs negatif sonuç verir. $-a^n$ ile $(-a)^n$ farklıdır.`,
    },
    {
      k: 'quiz',
      text: `$-3^2 + (-2)^3$ işleminin sonucu kaçtır?`,
      options: ['$1$', '$-17$', '$17$', '$-1$', '$-12$'],
      answer: 1,
      why: `$-3^2 = -9$: üs yalnız $3$'e ait. $(-2)^3 = -8$: tek üs. Toplam $-17$. $1$ bulan, $-3^2$'yi $9$ sanır. $-12$ bulan, tabanı üsle çarpar.`,
    },
    {
      k: 'explain',
      text: `$2^n + 2^n$, iki tane $2^n$ demektir: $2 \\cdot 2^n = 2^{n+1}$. Toplamda üsler toplanmaz.\n\nTerimler farklıysa ortak çarpanı dışarı al: $5^{n+2} - 5^n = 5^n \\cdot 25 - 5^n = 5^n(25 - 1) = 24 \\cdot 5^n$.`,
      rule: `$a$ tane $a^n$ toplanınca $a^{n+1}$ olur. $a^m + a^n \\ne a^{m+n}$; toplamada ortak çarpan dışarı alınır.`,
    },
    {
      k: 'example',
      text: `$\\frac{3^{x+2} - 3^x}{3^x + 3^{x+1}}$ ifadesinin değeri kaçtır?`,
      lines: [
        `Her terimi $3^x$ cinsinden yaz: $3^{x+2} = 3^x \\cdot 9$, $3^{x+1} = 3^x \\cdot 3$`,
        `Payda ortak çarpan $3^x$: $3^x(9 - 1) = 8 \\cdot 3^x$`,
        `Paydada: $3^x(1 + 3) = 4 \\cdot 3^x$`,
        `$3^x$ sadeleşir: $\\frac{8}{4} = 2$`,
        `$x$ ne olursa olsun sonuç $2$'dir.`,
      ],
    },
    {
      k: 'explain',
      text: `$2^{30}$ mu büyük, $4^{14}$ mü? Tabanları eşitle: $4^{14} = 2^{28}$. Taban $1$'den büyükse üssü büyük olan büyüktür.\n\nTaban eşitlenmezse üsleri eşitle: $2^{300} = 8^{100}$, $3^{200} = 9^{100}$. Şimdi tabanlara bak: $3^{200}$ daha büyük.`,
      viz: { t: 'plot', x: [-3, 3], y: [-0.5, 8], fns: [{ f: (x) => 2 ** x, label: 'y = 2ˣ' }, { f: (x) => 0.5 ** x, label: 'y = 0,5ˣ', tone: 'info', dash: true }], pts: [{ x: 0, y: 1, label: '(0, 1)' }] },
      rule: `Kuvvetleri karşılaştırırken tabanları ya da üsleri eşitle. Taban $1$'den büyükse büyük üs büyük sonuç verir; $0$ ile $1$ arasındaysa tersi.`,
    },
    {
      k: 'input',
      text: `$\\frac{4^5 \\cdot 8^2}{2^{10}}$ işleminin sonucu kaçtır?`,
      answer: 64,
      hints: ['Hepsini $2$ tabanında yaz: $4 = 2^2$, $8 = 2^3$.', '$4^5 = 2^{10}$ ve $8^2 = 2^6$. Şimdi üsleri topla ve çıkar.'],
      solution: `$\\frac{2^{10} \\cdot 2^6}{2^{10}} = 2^6 = 64$. Yanıt: $64$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1637',
      who: 'René Descartes',
      text: `Descartes, *Geometri* adlı eserinde kuvvetleri tabanın sağ üstüne küçük bir sayıyla yazdı: $x^3$. Ondan önce kuvvetler $xxx$ gibi art arda ya da sözle yazılırdı.\n\nBu kısa yazım, üs kurallarını bir bakışta görünür yaptı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bilgisayar belleği ikinin kuvvetleriyle büyür: $2^{10} = 1024$ bayt bir kilobayt sayılır.\n\nBilim insanları çok büyük ve çok küçük sayıları $10$'un kuvvetiyle yazar. Dünya'nın kütlesi yaklaşık $6 \\cdot 10^{24}$ kg, bir bakterinin boyu yaklaşık $10^{-6}$ m'dir.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $a^0 = 1$, $a^{-n} = \\frac{1}{a^n}$. Çarpmada üsler toplanır, bölmede çıkarılır, kuvvetin kuvvetinde çarpılır.\n- Negatif taban: çift üs $+$, tek üs $-$.\n- Toplamada ortak çarpan al: $2^n + 2^n = 2^{n+1}$.\n\nKarıştırma: $-2^4 = -16$, $(-2)^4 = 16$.`,
    },
  ],
  gens: [
    // simplify a product of powers to a number
    (r, lv) => {
      if (lv === 1) {
        const b = r.pick([2, 3]);
        const e = r.int(0, b === 2 ? 6 : 4);
        const m = r.int(2, 9);
        const n = r.int(1, 8);
        const k = m + n - e;
        const ans = b ** e;
        return numQ({
          text: `$\\frac{${b}^{${m}} \\cdot ${b}^{${n}}}{${b}^{${k}}}$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [b ** (e + 1), b ** Math.max(0, e - 1) === ans ? ans * b * b : b ** (e - 1), b * e, e],
          sol: [`Çarpmada üsler toplanır: $${b}^{${m}} \\cdot ${b}^{${n}} = ${b}^{${m + n}}$`, `Bölmede üsler çıkarılır: $${b}^{${m + n} - ${k}} = ${b}^{${e}}$`, `$${b}^{${e}} = ${ans}$`],
        });
      }
      let text: string;
      let e: number;
      let naive: number;
      let sol: string[];
      if (lv === 2) {
        const m = r.int(1, 5);
        const n = r.int(1, 4);
        e = r.int(-3, 6);
        // 2m + 3n − 4k = e must hold with a whole k
        let k = (2 * m + 3 * n - e) / 4;
        let nn = n;
        for (let t = 0; t < 12 && (!Number.isInteger(k) || k < 1); t++) {
          nn += 1;
          k = (2 * m + 3 * nn - e) / 4;
        }
        text = `$\\frac{4^{${m}} \\cdot 8^{${nn}}}{16^{${k}}}$ işleminin sonucu kaçtır?`;
        naive = m + nn - k;
        sol = [`Hepsini $2$ tabanında yaz: $4 = 2^2$, $8 = 2^3$, $16 = 2^4$`, `$4^{${m}} = 2^{${2 * m}}$, $8^{${nn}} = 2^{${3 * nn}}$, $16^{${k}} = 2^{${4 * k}}$`, `Üs: $${2 * m} + ${3 * nn} - ${4 * k} = ${e}$`];
      } else {
        const m = r.int(1, 6);
        const n = r.int(1, 4);
        e = r.int(-3, 5);
        let k = (m + 2 * n - e) / 3;
        let mm = m;
        for (let t = 0; t < 12 && (!Number.isInteger(k) || k < 1); t++) {
          mm += 1;
          k = (mm + 2 * n - e) / 3;
        }
        text = `$(0{,}5)^{-${mm}} \\cdot 4^{${n}} \\cdot 8^{${-k}}$ işleminin sonucu kaçtır?`;
        naive = -mm + 2 * n - 3 * k;
        sol = [`$0{,}5 = \\frac{1}{2} = 2^{-1}$, öyleyse $(0{,}5)^{-${mm}} = 2^{${mm}}$`, `$4^{${n}} = 2^{${2 * n}}$ ve $8^{${-k}} = 2^{${-3 * k}}$`, `Üs: $${mm} + ${2 * n} ${-3 * k < 0 ? '-' : '+'} ${Math.abs(3 * k)} = ${e}$`];
      }
      const [p, q] = powFrac(2, e);
      return fracQ({
        text,
        ans: [p, q],
        wrong: [powFrac(2, e + 1), powFrac(2, e - 1), powFrac(2, -e), powFrac(2, naive), [2 * e, 1]],
        sol: [...sol, `$2^{${e}} = ${fr(p, q)}$`],
      });
    },
    // common factor in a sum
    (r, lv) => {
      const b = r.pick([2, 3, 5]);
      if (lv === 1) {
        const m = b === 2 ? r.int(1, 3) : 1;
        const K = b ** m;
        const n = r.int(2, 12);
        return numQ({
          text: `$${K}$ tane $${b}^{${n}}$ sayısının toplamı $${b}^x$ ise $x$ kaçtır?`,
          ans: n + m,
          wrong: [n * K, n + K, n * m === n + m ? n + m + 2 : n * m, n + m + 1],
          sol: [`$${K}$ tane $${b}^{${n}}$ toplamı: $${K} \\cdot ${b}^{${n}}$`, `$${K} = ${b}^{${m}}$, öyleyse $${b}^{${m}} \\cdot ${b}^{${n}} = ${b}^{${n + m}}$`, `$x = ${n + m}$`],
        });
      }
      const lo = lv === 2 ? 0 : -1;
      const hi = b === 5 ? 2 : 3;
      let p = r.int(lo + 1, hi);
      let q = r.int(lo, p - 1);
      let rr = r.int(lo, hi);
      let s = r.int(lo, hi);
      if (rr === s) s = rr === lo ? lo + 1 : lo;
      if (b === 2 && p === q + 1 && rr === s + 1 && r.bool()) [p, q, rr, s] = [p, q, s, rr];
      const m = Math.min(p, q, rr, s);
      const N = b ** (p - m) - b ** (q - m);
      const D = b ** (rr - m) + b ** (s - m);
      const ex = (k: number) => (k === 0 ? 'x' : `x ${k < 0 ? '-' : '+'} ${Math.abs(k)}`);
      const pw = (k: number) => `${b}^{${ex(k)}}`;
      const g = gcd(N, D);
      return fracQ({
        text: `$\\frac{${pw(p)} - ${pw(q)}}{${pw(rr)} + ${pw(s)}}$ ifadesinin değeri kaçtır?`,
        ans: [N, D],
        wrong: [[b ** (p - m) + b ** (q - m), D], [D, N], [N, Math.abs(b ** (rr - m) - b ** (s - m))], [b ** (p - q), 1], [N, D * b]],
        sol: [
          `Her terimi $${pw(m)}$ cinsinden yaz: üsteki fazlalık katsayı olur.`,
          `Pay: $${pw(m)} \\cdot (${b ** (p - m)} - ${b ** (q - m)}) = ${N} \\cdot ${pw(m)}$`,
          `Payda: $${pw(m)} \\cdot (${b ** (rr - m)} + ${b ** (s - m)}) = ${D} \\cdot ${pw(m)}$`,
          `$${pw(m)}$ sadeleşir: $\\frac{${N}}{${D}}${g > 1 ? ` = ${fr(N, D)}` : ''}$`,
        ],
      });
    },
    // order of large powers
    (r, lv) => {
      const names = ['a', 'b', 'c'];
      if (lv === 1) {
        const exps = r.shuffle(range(20, 40)).slice(0, 3);
        // write 2^e as 2^e, 4^(e/2) or 8^(e/3) when possible
        const shown = exps.map((e, i) => {
          const opts: [number, number][] = [[2, e]];
          if (e % 2 === 0) opts.push([4, e / 2]);
          if (e % 3 === 0) opts.push([8, e / 3]);
          if (e % 4 === 0) opts.push([16, e / 4]);
          const [base, k] = opts[(i + exps[0]) % opts.length];
          return { s: `${base}^{${k}}`, base, k, e };
        });
        const { right, wrong } = orderQ(names, exps);
        return mcq({
          text: `$a = ${shown[0].s}$, $b = ${shown[1].s}$, $c = ${shown[2].s}$ sayılarının sıralaması hangisidir?`,
          right,
          wrong,
          sol: [...shown.map((x, i) => `$${names[i]} = ${x.s} = 2^{${x.e}}$`), `Taban aynı ve $1$'den büyük: üssü büyük olan büyüktür.`, `Yanıt: ${right}`],
        });
      }
      // b^(g·t) = (b^t)^g: compare b^t
      const forms: [number, number][] = [
        [2, 2],
        [2, 3],
        [3, 2],
        [5, 1],
        [6, 1],
        [7, 1],
        [3, 1],
        [2, 1],
        [10, 1],
        [11, 1],
      ];
      let pick: [number, number][] = [];
      for (let i = 0; i < 50; i++) {
        pick = r.shuffle(forms).slice(0, 3);
        const v = pick.map(([b, t]) => b ** t);
        if (new Set(v).size === 3 && new Set(pick.map(([b]) => b)).size === 3) break;
      }
      const g = r.pick([10, 20, 25, 30]);
      const shown = pick.map(([b, t]) => {
        const e = g * t;
        if (lv === 3 && r.bool()) return `\\left(\\frac{1}{${b}}\\right)^{-${e}}`;
        return `${b}^{${e}}`;
      });
      const eff = pick.map(([b, t]) => b ** t);
      const { right, wrong } = orderQ(names, eff);
      return mcq({
        text: `$a = ${shown[0]}$, $b = ${shown[1]}$, $c = ${shown[2]}$ sayılarının sıralaması hangisidir?`,
        right,
        wrong,
        sol: [
          ...(lv === 3 ? [`$\\left(\\frac{1}{k}\\right)^{-n} = k^n$: önce negatif üsleri at.`] : []),
          `Üsleri eşitle; hepsini $${g}$. kuvvet olarak yaz.`,
          `$a = ${eff[0]}^{${g}}$, $b = ${eff[1]}^{${g}}$, $c = ${eff[2]}^{${g}}$`,
          `Üs aynı: tabanı büyük olan büyüktür.`,
          `Yanıt: ${right}`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Üslü denklemler
/** a power of a whole number in a question: 0,25, 1/9 … */
const DEC: Record<number, string> = { 2: '0{,}5', 4: '0{,}25', 8: '0{,}125', 5: '0{,}2', 25: '0{,}04' };
const inv = (n: number) => (DEC[n] ? `(${DEC[n]})` : `\\left(\\frac{1}{${n}}\\right)`);

/** the solutions of (x − a)^E(x) = 1, with the false ones */
function powOne(a: number, zeros: number[], expAt: (x: number) => number) {
  const good = new Set<number>();
  const all = new Set<number>();
  const why: string[] = [];
  for (const z of zeros) {
    all.add(z);
    if (z - a !== 0) {
      good.add(z);
      why.push(`Üs sıfır: $x = ${tex(z)}$. Taban $${tex(z - a)} \\ne 0$: geçerli.`);
    } else why.push(`Üs sıfır: $x = ${tex(z)}$. Ama taban da $0$; $0^0$ tanımsız: atılır.`);
  }
  good.add(a + 1);
  all.add(a + 1);
  why.push(`Taban $1$: $x = ${tex(a + 1)}$. Geçerli.`);
  const m = a - 1;
  all.add(m);
  const e = expAt(m);
  if (e % 2 === 0) {
    good.add(m);
    why.push(`Taban $-1$: $x = ${tex(m)}$. Üs $${tex(e)}$, çift: geçerli.`);
  } else why.push(`Taban $-1$: $x = ${tex(m)}$. Üs $${tex(e)}$, tek: $(-1)^{${e}} = -1$. Atılır.`);
  return { good: [...good], all: [...all], why };
}

const usluDenklem: Lesson = {
  id: 'tyt-uslu-denklem',
  goal: 'Tabanları veya üsleri eşitleyerek üslü denklemleri çözebilir, bir kuvvetin 1 olduğu durumları ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$2^x = 32$ ise $x$ kaçtır? Soru şu: $2$'yi kaç kez çarparsan $32$ olur? Beş kez: $x = 5$.\n\nBilinmeyen üste olunca denkleme **üslü denklem** denir. Çözmenin anahtarı iki tarafı aynı tabanda yazmaktır.`,
      viz: { t: 'formula', tex: '2^x = 32 = 2^5 \\;\\Rightarrow\\; x = 5' },
    },
    {
      k: 'explain',
      text: `$y = 2^x$ grafiği hep yükselir. Bu yüzden iki farklı üs aynı sonucu veremez: $2^m = 2^n$ ise $m = n$.\n\nTaban $1$ olamaz: $1^5 = 1^7$ ama $5 \\ne 7$. Aynı nedenle taban $0$ veya $-1$ de olamaz.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -2, max: 3, value: 2 },
        view: (x) => ({ t: 'plot', x: [-2.5, 3.5], y: [-0.5, 9], fns: [{ f: (v) => 2 ** v, label: 'y = 2ˣ' }], pts: [{ x, y: 2 ** x, label: `(${x}, ${x < 0 ? `1/${2 ** -x}` : 2 ** x})`, tone: 'acc' }], hlines: [2 ** x] }),
        caption: (x) => `$2^{${x}} = ${fr(...powFrac(2, x))}$. Bu değeri veren başka üs yok.`,
      },
      rule: `$a > 0$, $a \\ne 1$ ve $a^m = a^n$ ise $m = n$.`,
    },
    {
      k: 'example',
      text: `$4^{x+1} = 8^{x-1}$ denklemini çöz.`,
      lines: [
        `Tabanları eşitle: $4 = 2^2$, $8 = 2^3$`,
        `$(2^2)^{x+1} = (2^3)^{x-1}$`,
        `Kuvvetin kuvvetinde üsler çarpılır: $2^{2x+2} = 2^{3x-3}$`,
        `Tabanlar eşit, öyleyse üsler eşit: $2x + 2 = 3x - 3$`,
        `$x = 5$`,
        `Kontrol: $4^6 = 2^{12}$ ve $8^4 = 2^{12}$. Doğru.`,
      ],
    },
    {
      k: 'quiz',
      text: `$27^x = 9^{x+2}$ ise $x$ kaçtır?`,
      options: ['$2$', '$4$', '$-4$', '$6$', '$\\frac{4}{5}$'],
      answer: 1,
      why: `$27 = 3^3$, $9 = 3^2$. $3x = 2(x + 2) = 2x + 4$, $x = 4$. $2$ bulan, $2$'yi yalnız $x$ ile çarpar: $3x = 2x + 2$.`,
    },
    {
      k: 'explain',
      text: `$a^n = b^n$ ise tabanlar için ne söylenir? $n$ tek ise $a = b$: $x^3 = 8$ ise $x = 2$.\n\n$n$ çift ise iki seçenek var: $a = b$ veya $a = -b$. Çünkü $(-3)^2 = 3^2 = 9$. Eksi durumu unutmak bir kök kaybettirir.`,
      viz: { t: 'table', head: ['Denklem', 'Üs', 'Çözüm'], rows: [['$x^3 = 8$', 'tek', '$x = 2$'], ['$x^3 = -8$', 'tek', '$x = -2$'], ['$x^2 = 9$', 'çift', '$x = 3$ veya $x = -3$']] },
      rule: `$a^n = b^n$ olsun. $n$ tek ise $a = b$; $n$ çift ise $a = b$ veya $a = -b$.`,
    },
    {
      k: 'input',
      text: `$(x - 1)^4 = 81$ denklemini sağlayan $x$ değerlerinin toplamı kaçtır?`,
      answer: 2,
      hints: ['$81 = 3^4$. Üs çift: kaç seçenek var?', '$x - 1 = 3$ veya $x - 1 = -3$.'],
      solution: `$x - 1 = 3$ ise $x = 4$. $x - 1 = -3$ ise $x = -2$. Toplam: $4 + (-2) = 2$`,
    },
    {
      k: 'explain',
      text: `Bir kuvvet $1$'e eşitse üç durum vardır:\n\n- Üs sıfır: $a^0 = 1$ ($a \\ne 0$).\n- Taban $1$: $1^x = 1$.\n- Taban $-1$ ve üs çift: $(-1)^4 = 1$.`,
      viz: { t: 'table', head: ['$7^0$', '$1^{9}$', '$(-1)^{6}$', '$(-1)^{5}$'], rows: [['$1$', '$1$', '$1$', '$-1$']] },
      rule: `$a^x = 1$ ise: $x = 0$ ve $a \\ne 0$; ya da $a = 1$; ya da $a = -1$ ve $x$ çift.`,
    },
    {
      k: 'example',
      text: `$(x - 2)^{x+3} = 1$ denklemini sağlayan $x$ değerlerinin toplamı kaçtır?`,
      lines: [
        `Üs sıfır: $x + 3 = 0$, $x = -3$. Taban $-5 \\ne 0$: geçerli.`,
        `Taban $1$: $x - 2 = 1$, $x = 3$. Geçerli.`,
        `Taban $-1$: $x - 2 = -1$, $x = 1$. Üs $1 + 3 = 4$, çift: geçerli.`,
        `Çözümler: $-3$, $1$, $3$`,
        `Toplam: $1$`,
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Üssü sıfır yapan değeri bulunca tabanı kontrol et. Taban da $0$ olursa $0^0$ çıkar. Bu ifade **tanımsızdır**; o değer kök sayılmaz.\n\nTaban $-1$ olunca da üssün çift olduğunu kontrol et: $(-1)^3 = -1$.`,
      rule: `$0^0$ tanımsızdır. $a^x = 1$ çözümlerinde tabanı ve üssün çiftliğini kontrol et.`,
    },
    {
      k: 'quiz',
      text: `$(x + 1)^{x - 2} = 1$ denklemini kaç farklı $x$ değeri sağlar?`,
      options: ['$1$', '$2$', '$3$', '$4$', '$0$'],
      answer: 2,
      why: `Üs sıfır: $x = 2$, taban $3$. Taban $1$: $x = 0$. Taban $-1$: $x = -2$, üs $-4$ çift. Üçü de geçerli. Yalnız üssü sıfır yapan diyen $1$ bulur.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1614',
      who: 'John Napier',
      text: `$2^x = 10$ gibi denklemlerde tabanlar eşitlenemez; $x$ bir tam sayı değildir. Napier bu tür hesaplar için logaritmayı geliştirdi ve tablolarını 1614'te yayımladı.\n\nLogaritma çarpmayı toplamaya çevirdi. Gök bilimcilerin aylar süren hesapları günlere indi.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bir ilacın kandaki miktarı her $6$ saatte yarıya iner. Ne zaman ilk miktarın $\\frac{1}{8}$'i kalır?\n\n$\\left(\\frac{1}{2}\\right)^n = \\frac{1}{8} = \\left(\\frac{1}{2}\\right)^3$, öyleyse $n = 3$ yarılanma: $18$ saat. Radyoaktif yaş tayini de bu hesaba dayanır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Tabanları eşitle, sonra üsleri eşitle (taban $0$, $1$, $-1$ olmasın).\n- Üsler eşitse: tek üste $a = b$; çift üste $a = \\pm b$.\n- $a^x = 1$: üs sıfır, taban $1$, taban $-1$ ve çift üs.\n\nKarıştırma: $0^0$ tanımsızdır; kök sayılmaz.`,
    },
  ],
  gens: [
    // make the bases equal
    (r, lv) => {
      const c = r.pick([2, 3, 5]);
      const maxE = c === 2 ? 4 : c === 3 ? 3 : 2;
      if (lv === 1) {
        const k = r.int(2, c === 2 ? 7 : c === 3 ? 5 : 4);
        const x = r.int(-4, 6);
        const p = r.pick([1, 2]);
        const q = k - p * x;
        const ex = lin([[p, 'x']], q);
        return numQ({
          text: `$${c}^{${ex}} = ${c ** k}$ ise $x$ kaçtır?`,
          ans: x,
          wrong: [k, k + q, k - q, -x, x + 1],
          positive: false,
          sol: [`$${c ** k} = ${c}^{${k}}$`, `Tabanlar eşit: $${ex} = ${k}$`, `$x = ${tex(x)}$`],
        });
      }
      let m = 1;
      let n = 1;
      let x = 0;
      let p = 1;
      let q = 0;
      let rr = 1;
      let s = 0;
      for (let i = 0; i < 300; i++) {
        m = r.int(1, maxE);
        n = r.int(1, maxE);
        if (m === n) continue;
        x = r.int(-5, 6);
        p = r.int(1, 2);
        rr = r.int(1, 2);
        const sm = lv === 3 ? -m : m;
        if (sm * p === n * rr) continue;
        q = r.nz(-5, 5);
        const t = sm * (p * x + q) - n * rr * x;
        if (t % n) continue;
        s = t / n;
        if (s === 0) continue;
        break;
      }
      const sm = lv === 3 ? -m : m;
      const L = lin([[p, 'x']], q);
      const R = lin([[rr, 'x']], s);
      const left = lv === 3 ? inv(c ** m) : `${c ** m}`;
      const naive = p !== rr ? (s - q) / (p - rr) : x + 2;
      const toBase = (k: number) => (k === 1 ? `${c}` : `(${c}^{${k}})`);
      return numQ({
        text: `$${left}^{${L}} = ${c ** n}^{${R}}$ ise $x$ kaçtır?`,
        ans: x,
        wrong: [Number.isInteger(naive) ? naive : x - 1, -x, x + 1, x - 2],
        positive: false,
        sol: [
          lv === 3 ? `$${left} = ${c}^{${-m}}$ ve $${c ** n} = ${c}^{${n}}$` : `$${c ** m} = ${c}^{${m}}$ ve $${c ** n} = ${c}^{${n}}$`,
          `$${lv === 3 ? `${c}^{${-m}(${L})}` : `${toBase(m)}^{${L}}`} = ${toBase(n)}^{${R}}$`,
          `Üsler eşit: $${sm === 1 ? L : sm === -1 ? `-(${L})` : `${sm}(${L})`} = ${n === 1 ? '' : n}${n === 1 ? R : `(${R})`}$`,
          `$${lin([[sm * p, 'x']], sm * q)} = ${lin([[n * rr, 'x']], n * s)}$`,
          `$x = ${tex(x)}$`,
        ],
      });
    },
    // a power equal to 1
    (r, lv) => {
      if (lv === 1) {
        const k = r.pick([2, 3, 5, 7, 10, -3]);
        const p = r.int(1, 4);
        const x = r.int(-6, 8);
        const q = p * x;
        const ex = lin([[p, 'x']], -q);
        return numQ({
          text: `$${par(k)}^{${ex}} = 1$ ise $x$ kaçtır?`,
          ans: x,
          wrong: [q === x ? x + 1 : q, -x, x + 1, x - 1, 1],
          positive: false,
          sol: [`Taban $${tex(k)}$; ne $0$, ne $1$, ne $-1$.`, `Öyleyse üs sıfır olmalı: $${ex} = 0$`, `$x = ${tex(x)}$`],
        });
      }
      const a = r.int(-5, 5);
      let zeros: number[];
      let E: string;
      let expAt: (x: number) => number;
      if (lv === 2) {
        const e = r.int(-6, 6);
        zeros = [e];
        E = lin([[1, 'x']], -e);
        expAt = (x) => x - e;
      } else {
        const t = r.int(1, 4);
        zeros = [-t, t];
        E = `x^2 - ${t * t}`;
        expAt = (x) => x * x - t * t;
      }
      const res = powOne(a, zeros, expAt);
      const ans = sum(res.good);
      const askCount = lv === 3 && r.bool();
      const base = lin([[1, 'x']], -a);
      return numQ({
        text: `$(${base})^{${E}} = 1$ denklemini sağlayan ${askCount ? 'kaç farklı $x$ değeri vardır' : '$x$ değerlerinin toplamı kaçtır'}?`,
        ans: askCount ? res.good.length : ans,
        wrong: askCount ? [res.all.length, zeros.length, res.good.length + 1, res.good.length - 1] : [sum(res.all), sum(zeros), ans - (a + 1), sum(res.good.filter((x) => x !== a - 1)), ans + 1],
        positive: false,
        sol: [...res.why, askCount ? `Geçerli çözüm sayısı: $${res.good.length}$` : `Toplam: $${tex(ans)}$`],
      });
    },
    // equal exponents: odd and even
    (r, lv) => {
      if (lv === 1) {
        const k = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const a = r.nz(-6, 6);
        const x = k - a;
        return numQ({
          text: `$(${lin([[1, 'x']], a)})^3 = ${tex(k ** 3)}$ ise $x$ kaçtır?`,
          ans: x,
          wrong: [-k - a, k + a, k ** 3 - a, -x],
          positive: false,
          sol: [`$${tex(k ** 3)} = ${par(k)}^3$`, `Üs tek: tabanlar eşittir. $${lin([[1, 'x']], a)} = ${tex(k)}$`, `$x = ${tex(x)}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 4);
        const n = k === 2 ? r.pick([4, 6]) : 4;
        const a = r.nz(-6, 6);
        const askSum = r.bool();
        const x1 = a + k;
        const x2 = a - k;
        const ans = askSum ? x1 + x2 : x1 * x2;
        return numQ({
          text: `$(${lin([[1, 'x']], -a)})^{${n}} = ${k ** n}$ denkleminin köklerinin ${askSum ? 'toplamı' : 'çarpımı'} kaçtır?`,
          ans,
          wrong: askSum ? [x1, x1 + 1, -ans, 2 * k] : [x1, -ans, x1 * x1, a * a + k * k],
          positive: false,
          sol: [`$${k ** n} = ${k}^{${n}}$. Üs çift: iki seçenek var.`, `$${lin([[1, 'x']], -a)} = ${k}$ ise $x = ${tex(x1)}$`, `$${lin([[1, 'x']], -a)} = -${k}$ ise $x = ${tex(x2)}$`, `${askSum ? 'Toplam' : 'Çarpım'}: $${tex(ans)}$`],
        });
      }
      // (2x − a)^n = (x + b)^n
      let a = 0;
      let b = 0;
      for (let i = 0; i < 100; i++) {
        a = r.int(-8, 8);
        b = r.nz(-8, 8);
        if ((a - b) % 3 === 0 && a + b !== (a - b) / 3) break;
      }
      if ((a - b) % 3 !== 0 || a + b === (a - b) / 3) [a, b] = [5, 2];
      const n = r.pick([5, 6, 7, 8]);
      const even = n % 2 === 0;
      const x1 = a + b;
      const x2 = (a - b) / 3;
      const ans = even ? x1 + x2 : x1;
      const L = lin([[2, 'x']], -a);
      const R = lin([[1, 'x']], b);
      return numQ({
        text: `$(${L})^{${n}} = (${R})^{${n}}$ denklemini sağlayan $x$ değerlerinin toplamı kaçtır?`,
        ans,
        wrong: [even ? x1 : x1 + x2, -ans, x2, ans + 1],
        positive: false,
        sol: [
          `Üs $${n}$, ${even ? 'çift: tabanlar eşit ya da ters işaretli' : 'tek: tabanlar eşit'}.`,
          `$${L} = ${R}$ ise $x = ${tex(x1)}$`,
          ...(even ? [`$${L} = -(${R})$ ise $3x = ${tex(a - b)}$, $x = ${tex(x2)}$`] : [`Tek üste $${L} = -(${R})$ seçeneği yoktur.`]),
          `Toplam: $${tex(ans)}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Köklü sayılar
const SQF = [2, 3, 5, 6, 7, 10, 11];
/** the n-th root in LaTeX */
const rt = (n: number, inner: string | number) => (n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${n}]{${inner}}`);
/** c·root: 3√2, −√2, √2 */
const cRoot = (c: number, root: string) => (c === 1 ? root : c === -1 ? `-${root}` : `${c}${root}`);
/** a power of a number in LaTeX: 2, 2^{3} */
const pw = (b: number, k: number) => (k === 1 ? `${b}` : `${b}^{${k}}`);

/** three roots with values close to each other, for an ordering question */
function rootTriple(r: Rng, lv: 1 | 2 | 3): { s: string[]; v: number[]; sol: string[] } {
  for (let i = 0; i < 400; i++) {
    if (lv === 1) {
      const items = [0, 1, 2].map(() => ({ k: r.int(2, 5), m: r.pick(SQF.slice(0, 5)) }));
      const v = items.map((x) => x.k * x.k * x.m);
      if (new Set(v).size < 3 || Math.max(...v) / Math.min(...v) > 2) continue;
      return { s: items.map((x) => cRoot(x.k, rt(2, x.m))), v, sol: items.map((x, j) => `$${cRoot(x.k, rt(2, x.m))} = \\sqrt{${v[j]}}$`) };
    }
    const degs = lv === 2 ? [2, 3, 6] : [2, 3, 4];
    const L = lv === 2 ? 6 : 12;
    const ins = lv === 2 ? [r.int(2, 8), r.int(3, 20), r.int(10, 300)] : [r.int(2, 12), r.int(3, 40), r.int(5, 120)];
    if (degs.some((d, j) => Math.round(ins[j] ** (1 / d)) ** d === ins[j])) continue;
    const v = ins.map((x, j) => x ** (L / degs[j]));
    if (new Set(v).size < 3 || Math.max(...v) / Math.min(...v) > 3) continue;
    const order = r.shuffle([0, 1, 2]);
    const s = order.map((j) => rt(degs[j], ins[j]));
    const vv = order.map((j) => v[j]);
    const sol = order.map((j) => (L === degs[j] ? `$${rt(L, ins[j])}$ olduğu gibi kalır.` : `$${rt(degs[j], ins[j])} = ${rt(L, `${ins[j]}^{${L / degs[j]}}`)} = ${rt(L, tex(v[j]))}$`));
    return { s, v: vv, sol };
  }
  return { s: ['2\\sqrt{3}', '3\\sqrt{2}', '\\sqrt{15}'], v: [12, 18, 15], sol: ['$2\\sqrt{3} = \\sqrt{12}$', '$3\\sqrt{2} = \\sqrt{18}$', '$\\sqrt{15}$ aynı kalır'] };
}

const koklu: Lesson = {
  id: 'tyt-koklu',
  goal: 'n. dereceden kökü ve kesirli üssü bilir, kökleri sadeleştirip sıralayabilir, iç içe kökleri açabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Hacmi $64$ cm³ olan küpün bir kenarı kaç cm? Hangi sayının küpü $64$ eder? $4 \\cdot 4 \\cdot 4 = 64$: kenar $4$ cm.\n\nKarekök, alanı bilinen karenin kenarını verir. Hacmi bilinen küpün kenarı için ise üçüncü dereceden kök gerekir.`,
      viz: { t: 'solid', kind: 'cube', labels: { w: '?', d: '?', h: '?' } },
    },
    {
      k: 'explain',
      text: `$\\sqrt[n]{a} = b$ demek $b^n = a$ demektir. "$a$'nın $n$. dereceden kökü" diye okunur. $\\sqrt[3]{a}$'ya küp kök denir.\n\n$n$ tek ise negatif sayının da kökü vardır: $\\sqrt[3]{-8} = -2$. $n$ çift ise içi negatif olamaz; sonuç da negatif olmaz.`,
      viz: { t: 'table', head: ['Kök', 'Neden?'], rows: [['$\\sqrt[3]{27} = 3$', '$3^3 = 27$'], ['$\\sqrt[3]{-8} = -2$', '$(-2)^3 = -8$'], ['$\\sqrt[4]{16} = 2$', '$2^4 = 16$'], ['$\\sqrt[4]{-16}$', 'gerçek sayı değil']] },
      rule: `$\\sqrt[n]{a} = b \\iff b^n = a$. Çift dereceli kökün içi negatif olamaz; sonucu da negatif değildir.`,
    },
    {
      k: 'explain',
      text: `Üs kuralına göre $\\left(a^{1/n}\\right)^n = a^1 = a$. Demek ki $a^{1/n}$, $n$. kuvveti $a$ olan sayıdır: $a^{1/n} = \\sqrt[n]{a}$.\n\nGenel hâli aşağıda. Örnek: $8^{2/3} = (\\sqrt[3]{8})^2 = 2^2 = 4$.`,
      viz: { t: 'formula', tex: 'a^{\\frac{m}{n}} = \\sqrt[n]{a^m} = \\left(\\sqrt[n]{a}\\right)^m' },
      rule: `$a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$. Kök bir kesirli üstür; bütün üs kuralları köklerde de geçerlidir.`,
    },
    {
      k: 'quiz',
      text: `$16^{\\frac{3}{4}}$ kaçtır?`,
      options: ['$12$', '$8$', '$64$', '$2$', '$6$'],
      answer: 1,
      why: `$\\sqrt[4]{16} = 2$ ve $2^3 = 8$. $12$ bulan, $16 \\cdot \\frac{3}{4}$ yapar. $64$ bulan, $16^{3/2}$ hesaplar. $2$ bulan, küpü almayı unutur.`,
    },
    {
      k: 'explain',
      text: `$\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$. Bu yüzden içteki tam kare çarpan dışarı çıkar: $\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}$.\n\nToplamada yalnız içi aynı kökler birleşir: $3\\sqrt{2} + 5\\sqrt{2} = 8\\sqrt{2}$, tıpkı $3$ elma ile $5$ elma gibi. $\\sqrt{2} + \\sqrt{3}$ birleşmez.`,
      viz: { t: 'table', head: ['Kök', 'Ayır', 'Sade'], rows: [['$\\sqrt{72}$', '$\\sqrt{36 \\cdot 2}$', '$6\\sqrt{2}$'], ['$\\sqrt{45}$', '$\\sqrt{9 \\cdot 5}$', '$3\\sqrt{5}$'], ['$\\sqrt[3]{54}$', '$\\sqrt[3]{27 \\cdot 2}$', '$3\\sqrt[3]{2}$']] },
      rule: `$\\sqrt{a^2 b} = a\\sqrt{b}$ ($a \\ge 0$). Yalnız kök içleri ve dereceleri aynı olan terimler toplanır.`,
    },
    {
      k: 'example',
      text: `$\\sqrt{50} + \\sqrt{18} - \\sqrt{32}$ işleminin sonucu nedir?`,
      lines: [
        `Her kökte en büyük tam kare çarpanı bul.`,
        `$\\sqrt{50} = \\sqrt{25 \\cdot 2} = 5\\sqrt{2}$`,
        `$\\sqrt{18} = \\sqrt{9 \\cdot 2} = 3\\sqrt{2}$`,
        `$\\sqrt{32} = \\sqrt{16 \\cdot 2} = 4\\sqrt{2}$`,
        `Hepsi $\\sqrt{2}$ cinsinden: $5\\sqrt{2} + 3\\sqrt{2} - 4\\sqrt{2} = 4\\sqrt{2}$`,
      ],
    },
    {
      k: 'explain',
      text: `$2\\sqrt{3}$ mü büyük, $3\\sqrt{2}$ mi? Katsayıyı köke al: $2\\sqrt{3} = \\sqrt{12}$, $3\\sqrt{2} = \\sqrt{18}$. İçi büyük olan büyüktür.\n\nDereceler farklıysa dereceleri eşitle: $\\sqrt{3} = \\sqrt[6]{27}$, $\\sqrt[3]{5} = \\sqrt[6]{25}$. Öyleyse $\\sqrt{3} > \\sqrt[3]{5}$.`,
      viz: { t: 'numline', min: 3, max: 4.5, step: 0.25, labelEvery: 2, marks: [{ x: Math.sqrt(12), label: '2√3', tone: 'info' }, { x: Math.sqrt(18), label: '3√2', tone: 'warn' }] },
      rule: `Kökleri karşılaştırmak için katsayıyı köke al ($a\\sqrt{b} = \\sqrt{a^2 b}$, $a > 0$) ve dereceleri eşitle.`,
    },
    {
      k: 'quiz',
      text: `$a = 2\\sqrt{5}$, $b = 3\\sqrt{2}$, $c = \\sqrt{19}$ sayılarının sıralaması hangisidir?`,
      options: ['$a < b < c$', '$b < c < a$', '$c < b < a$', '$b < a < c$', '$a < c < b$'],
      answer: 1,
      why: `$a = \\sqrt{20}$, $b = \\sqrt{18}$, $c = \\sqrt{19}$. İçleri sırala: $18 < 19 < 20$. Yanıt $b < c < a$. $a < b < c$ diyen katsayılara bakar.`,
    },
    {
      k: 'explain',
      text: `$(\\sqrt{x} + \\sqrt{y})^2 = x + y + 2\\sqrt{xy}$. Tersinden oku: $\\sqrt{a + 2\\sqrt{b}} = \\sqrt{x} + \\sqrt{y}$; burada $x + y = a$ ve $xy = b$.\n\n$\\sqrt{7 + 2\\sqrt{10}}$: toplamı $7$, çarpımı $10$ olan sayılar $5$ ve $2$. Sonuç $\\sqrt{5} + \\sqrt{2}$. Eksi işaretinde büyüğü öne yaz.`,
      rule: `$\\sqrt{a \\pm 2\\sqrt{b}} = \\sqrt{x} \\pm \\sqrt{y}$; burada $x + y = a$, $xy = b$ ve $x > y$.`,
    },
    {
      k: 'input',
      text: `$\\sqrt{9 + 2\\sqrt{14}} = \\sqrt{a} + \\sqrt{b}$ ve $a > b$ olduğuna göre $a - b$ kaçtır?`,
      answer: 5,
      hints: ['Toplamı $9$, çarpımı $14$ olan iki sayı ara.', 'Sayılar $7$ ve $2$.'],
      solution: `$7 + 2 = 9$ ve $7 \\cdot 2 = 14$. Öyleyse $a = 7$, $b = 2$ ve $a - b = 5$. Kontrol: $(\\sqrt{7} + \\sqrt{2})^2 = 9 + 2\\sqrt{14}$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1525',
      who: 'Christoff Rudolff',
      text: `$\\sqrt{\\ }$ işareti ilk kez Rudolff'un 1525'te basılan cebir kitabında görüldü. Latince *radix* ("kök") sözünün baş harfi r'den türediği düşünülür.\n\nÜstündeki çizgi sonradan eklendi. Kesirli üs yazımı ise daha sonra yaygınlaştı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `A4 kâğıdının uzun kenarı kısa kenarının $\\sqrt{2}$ katıdır. Bu yüzden ikiye katlayınca aynı oran korunur: A5 de aynı biçimdedir.\n\nPiyanoda bir oktav $12$ yarım sese bölünür. Her yarım ses bir öncekinin $\\sqrt[12]{2}$ katı frekanstadır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $\\sqrt[n]{a} = a^{1/n}$; çift dereceli kökün içi negatif olamaz.\n- Tam kare çarpanı dışarı al; yalnız aynı kökleri topla.\n- Sıralamak için katsayıyı içeri al, dereceleri eşitle. $\\sqrt{a \\pm 2\\sqrt{b}} = \\sqrt{x} \\pm \\sqrt{y}$.\n\nKarıştırma: $\\sqrt{9 + 16} = 5$, $3 + 4$ değil.`,
    },
  ],
  gens: [
    // simplify roots
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 9);
        const m = r.pick(SQF);
        return numQ({
          text: `$\\sqrt{${k * k * m}} = a\\sqrt{b}$ biçiminde yazılırsa ($b$ en küçük) $a + b$ kaçtır?`,
          ans: k + m,
          wrong: [k * k + m, k * m, k + k * m, k + m + 1],
          sol: [`$${k * k * m}$ içindeki en büyük tam kare: $${k * k}$`, `$\\sqrt{${k * k * m}} = \\sqrt{${k * k} \\cdot ${m}} = ${k}\\sqrt{${m}}$`, `$a + b = ${k} + ${m} = ${k + m}$`],
        });
      }
      if (lv === 2 || r.bool()) {
        const n = lv === 2 ? 2 : 3;
        const m = n === 2 ? r.pick(SQF.slice(0, 5)) : r.pick([2, 3, 4, 5]);
        let ks: number[] = [];
        let sg: number[] = [];
        let total = 0;
        for (let i = 0; i < 50; i++) {
          ks = r.shuffle(range(1, n === 2 ? 7 : 4)).slice(0, 3);
          sg = [1, r.pick([1, -1]), -1];
          total = sum(ks.map((k, j) => k * sg[j]));
          if (total !== 0 && total !== 1) break;
        }
        if (total === 0) total = ks[0] + ks[1] - ks[2];
        const inside = ks.map((k) => k ** n * m);
        const expr = inside.map((x, j) => `${j === 0 ? '' : sg[j] > 0 ? ' + ' : ' - '}${rt(n, x)}`).join('');
        const root = rt(n, m);
        const right = `$${cRoot(total, root)}$`;
        const insum = sum(inside.map((x, j) => x * sg[j]));
        return mcq({
          text: `$${expr}$ işleminin sonucu nedir?`,
          right,
          wrong: uniq(right, [insum > 0 ? `$${rt(n, insum)}$` : `$0$`, `$${cRoot(sum(ks), root)}$`, `$${cRoot(-total, root)}$`, `$${cRoot(total + 1, root)}$`, `$${cRoot(total, rt(n, 3 * m))}$`, `$${cRoot(total - 1, root)}$`]),
          sol: [...inside.map((x, j) => (ks[j] === 1 ? `$${rt(n, x)}$ zaten sade.` : `$${rt(n, x)} = ${rt(n, `${ks[j] ** n} \\cdot ${m}`)} = ${cRoot(ks[j], root)}$`)), `Hepsi $${root}$ cinsinden. Katsayıları topla: $${total}$`, `Yanıt: ${right}`],
        });
      }
      // √(a ± 2√b)
      let x = 0;
      let y = 0;
      for (let i = 0; i < 100; i++) {
        x = r.int(2, 12);
        y = r.int(1, x - 1);
        const sq = (v: number) => Number.isInteger(Math.sqrt(v));
        if (!sq(x * y) && !(sq(x) && sq(y))) break;
      }
      if (Number.isInteger(Math.sqrt(x * y))) [x, y] = [5, 2];
      const plus = r.bool();
      const op = plus ? '+' : '-';
      const a = x + y;
      const b = x * y;
      const right = `$${sqrtTex(x)} ${op} ${sqrtTex(y)}$`;
      return mcq({
        text: `$\\sqrt{${a} ${op} 2\\sqrt{${b}}}$ ifadesinin eşiti hangisidir?`,
        right,
        wrong: uniq(right, [`$\\sqrt{${a}} ${op} \\sqrt{${b}}$`, `$${sqrtTex(x)} ${plus ? '-' : '+'} ${sqrtTex(y)}$`, plus ? `$\\sqrt{${a}} + \\sqrt{2}$` : `$${sqrtTex(y)} - ${sqrtTex(x)}$`, `$${sqrtTex(x + 1)} ${op} ${sqrtTex(y > 1 ? y - 1 : y + 2)}$`, `$\\sqrt{${a}} ${op} 2\\sqrt[4]{${b}}$`]),
        sol: [`Toplamı $${a}$, çarpımı $${b}$ olan iki sayı ara: $${x}$ ve $${y}$.`, `$(\\sqrt{${x}} ${op} \\sqrt{${y}})^2 = ${x} + ${y} ${op} 2\\sqrt{${b}}$`, ...(plus ? [] : [`Kök negatif olamaz: büyük olan $\\sqrt{${x}}$ önde olmalı.`]), `Yanıt: ${right}`],
      });
    },
    // fractional exponents
    (r, lv) => {
      if (lv < 3) {
        let b = 2;
        let n = 2;
        let m = 1;
        for (let i = 0; i < 100; i++) {
          b = r.int(2, 5);
          n = r.int(2, 4);
          m = r.int(1, n + 2);
          if (gcd(m, n) === 1 && m !== n && b ** n <= 625 && b ** m <= 625) break;
        }
        if (gcd(m, n) !== 1) [b, n, m] = [2, 3, 2];
        const a = b ** n;
        if (lv === 1) {
          return numQ({
            text: `$${a}^{\\frac{${m}}{${n}}}$ kaçtır?`,
            ans: b ** m,
            wrong: [Number.isInteger((a * m) / n) ? (a * m) / n : b * m, b ** (m + 1), b * m, b ** Math.max(1, m - 1) === b ** m ? b ** m * b * b : b ** Math.max(1, m - 1)],
            sol: [`$${a}^{\\frac{${m}}{${n}}} = \\left(${rt(n, a)}\\right)^{${m}}$`, `$${rt(n, a)} = ${b}$, çünkü $${b}^{${n}} = ${a}$`, `$${pw(b, m)} = ${b ** m}$`],
          });
        }
        return fracQ({
          text: `$${a}^{-\\frac{${m}}{${n}}}$ kaçtır?`,
          ans: [1, b ** m],
          wrong: [[b ** m, 1], [1, b ** (m + 1)], [-1, b ** m], [1, b * m], [m, n * b]],
          sol: [`Negatif üs ters çevirir: $${a}^{-\\frac{${m}}{${n}}} = \\frac{1}{${a}^{\\frac{${m}}{${n}}}}$`, `$${rt(n, a)} = ${b}$, öyleyse $${a}^{\\frac{${m}}{${n}}} = ${pw(b, m)} = ${b ** m}$`, `Sonuç: $${fr(1, b ** m)}$`],
        });
      }
      // nested roots: ⁿ¹√(b^p · ⁿ²√(b^q)) = b^x
      const b = r.pick([2, 3, 5]);
      const n1 = r.int(2, 3);
      const n2 = r.int(2, 4);
      const p = r.int(1, 3);
      const q = r.int(1, 3);
      const num = p * n2 + q;
      const den = n1 * n2;
      return fracQ({
        text: `$${rt(n1, `${pw(b, p)} \\cdot ${rt(n2, pw(b, q))}`)} = ${b}^x$ ise $x$ kaçtır?`,
        ans: [num, den],
        wrong: [[p + q, den], [p * n1 + q, den], [num, n1 + n2], [p * q, den], [num + 1, den]],
        sol: [`İçteki kök: $${rt(n2, pw(b, q))} = ${b}^{${fr(q, n2)}}$`, `Kök içi: $${b}^{${p}} \\cdot ${b}^{${fr(q, n2)}} = ${b}^{${fr(num, n2)}}$`, `Dış kök üssü $${n1}$'e böler: $${b}^{${fr(num, den)}}$`, `$x = ${fr(num, den)}$`],
      });
    },
    // order roots
    (r, lv) => {
      const t = rootTriple(r, lv);
      const { right, wrong } = orderQ(['a', 'b', 'c'], t.v);
      return mcq({
        text: `$a = ${t.s[0]}$, $b = ${t.s[1]}$, $c = ${t.s[2]}$ sayılarının sıralaması hangisidir?`,
        right,
        wrong,
        sol: [lv === 1 ? 'Katsayıları köke al.' : `Dereceleri eşitle: hepsini $${lv === 2 ? 6 : 12}$. dereceden kök yap.`, ...t.sol, `Kök içleri büyüdükçe sayı büyür. Yanıt: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eşlenik
/** (n/d)·root as one fraction: 2√3, √3/2, −3√5/4 */
function radFr(n: number, d: number, root: string): string {
  const g = gcd(Math.abs(n), Math.abs(d));
  let a = n / g;
  let b = d / g;
  if (b < 0) {
    a = -a;
    b = -b;
  }
  if (b === 1) return cRoot(a, root);
  const top = Math.abs(a) === 1 ? root : `${Math.abs(a)}${root}`;
  return `${a < 0 ? '-' : ''}\\frac{${top}}{${b}}`;
}
/** p + q·root as LaTeX: 6 + 2√3, 3 − √2 */
const bin = (p: number, q: number, root: string) => (p === 0 ? cRoot(q, root) : `${p} ${q < 0 ? '-' : '+'} ${cRoot(Math.abs(q), root)}`);

const eslenik: Lesson = {
  id: 'tyt-eslenik',
  goal: 'Paydadaki kökü eşlenikle çarparak yok edebilir, iki kare farkını köklü ifadelerde kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$\\frac{1}{\\sqrt{2}}$ kaçtır? $\\sqrt{2} \\approx 1{,}414$. Elle $1 \\div 1{,}414$ bölmesi zordur.\n\nAma $\\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2}$ ve $1{,}414 \\div 2 = 0{,}707$ hemen bulunur. Paydadaki kökten kurtulmak hesabı kolaylaştırır.`,
    },
    {
      k: 'explain',
      text: `Bir kesri $1$ ile çarpmak değerini değiştirmez. $\\frac{\\sqrt{3}}{\\sqrt{3}} = 1$ ile çarp:\n\n$$\\frac{2}{\\sqrt{3}} = \\frac{2 \\cdot \\sqrt{3}}{\\sqrt{3} \\cdot \\sqrt{3}} = \\frac{2\\sqrt{3}}{3}$$\n\nPaydada kök kalmayınca **payda rasyonel yapılmış** olur.`,
      rule: `$\\frac{a}{\\sqrt{b}} = \\frac{a\\sqrt{b}}{b}$: pay ve paydayı $\\sqrt{b}$ ile çarp.`,
    },
    {
      k: 'quiz',
      text: `$\\frac{6}{\\sqrt{3}}$ ifadesinin paydası rasyonel yapılmış hâli hangisidir?`,
      options: ['$6\\sqrt{3}$', '$2\\sqrt{3}$', '$\\frac{\\sqrt{3}}{2}$', '$3\\sqrt{2}$', '$2$'],
      answer: 1,
      why: `$\\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}$. $6\\sqrt{3}$ bulan, paydaya bölmeyi unutur. $\\frac{\\sqrt{3}}{2}$ bulan, kesri ters çevirir.`,
    },
    {
      k: 'explain',
      text: `Paydada $\\sqrt[3]{2}$ varsa $\\sqrt[3]{2}$ ile çarpmak yetmez: $\\sqrt[3]{4}$ olur. Kökün içini tam küpe tamamla: $\\sqrt[3]{2} \\cdot \\sqrt[3]{4} = \\sqrt[3]{8} = 2$.\n\n$$\\frac{1}{\\sqrt[3]{2}} = \\frac{\\sqrt[3]{4}}{\\sqrt[3]{2} \\cdot \\sqrt[3]{4}} = \\frac{\\sqrt[3]{4}}{2}$$`,
      rule: `Paydada $\\sqrt[n]{a^m}$ varsa pay ve paydayı $\\sqrt[n]{a^{n-m}}$ ile çarp; payda $a$ olur.`,
    },
    {
      k: 'explain',
      text: `$(a - b)(a + b)$ çarpımını aç: $a^2 + ab - ab - b^2 = a^2 - b^2$. Ortadaki terimler birbirini götürür. Buna **iki kare farkı** denir.\n\nKöklerde çok işe yarar: $(\\sqrt{5} - \\sqrt{2})(\\sqrt{5} + \\sqrt{2}) = 5 - 2 = 3$. Kökler kaybolur.`,
      viz: { t: 'table', head: ['$a$', '$b$', '$(a - b)(a + b)$', '$a^2 - b^2$'], rows: [['$5$', '$2$', '$3 \\cdot 7 = 21$', '$25 - 4 = 21$'], ['$\\sqrt{5}$', '$\\sqrt{2}$', '?', '$5 - 2 = 3$']] },
      rule: `$(a - b)(a + b) = a^2 - b^2$. Kökler kareye girince kaybolur.`,
    },
    {
      k: 'explain',
      text: `$a - \\sqrt{b}$ ifadesinin **eşleniği** $a + \\sqrt{b}$'dir: yalnız ortadaki işaret değişir. Çarpımları kök içermez: $a^2 - b$.\n\n$$\\frac{1}{3 - \\sqrt{2}} = \\frac{3 + \\sqrt{2}}{(3 - \\sqrt{2})(3 + \\sqrt{2})} = \\frac{3 + \\sqrt{2}}{7}$$`,
      viz: { t: 'formula', tex: '(a - \\sqrt{b})(a + \\sqrt{b}) = a^2 - b', note: 'Eşleniğiyle çarpım kök içermez.' },
      rule: `Paydada $a - \\sqrt{b}$ varsa pay ve paydayı eşleniği $a + \\sqrt{b}$ ile çarp (ya da tersi); payda $a^2 - b$ olur.`,
    },
    {
      k: 'example',
      text: `$\\frac{4}{\\sqrt{7} + \\sqrt{3}}$ ifadesinin paydasını rasyonel yap.`,
      lines: [
        `Paydanın eşleniği: $\\sqrt{7} - \\sqrt{3}$`,
        `Pay ve paydayı onunla çarp: $\\frac{4(\\sqrt{7} - \\sqrt{3})}{(\\sqrt{7} + \\sqrt{3})(\\sqrt{7} - \\sqrt{3})}$`,
        `Payda iki kare farkı: $7 - 3 = 4$`,
        `$4$ sadeleşir: $\\sqrt{7} - \\sqrt{3}$`,
      ],
    },
    {
      k: 'quiz',
      text: `$\\frac{1}{\\sqrt{3} - \\sqrt{2}}$ ifadesinin eşiti hangisidir?`,
      options: ['$\\sqrt{3} - \\sqrt{2}$', '$\\frac{\\sqrt{3} + \\sqrt{2}}{5}$', '$1$', '$\\sqrt{3} + \\sqrt{2}$', '$\\sqrt{6}$'],
      answer: 3,
      why: `Eşlenikle çarp: payda $3 - 2 = 1$, pay $\\sqrt{3} + \\sqrt{2}$. $\\frac{\\sqrt{3} + \\sqrt{2}}{5}$ bulan, paydada $3 + 2$ alır.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Eşlenikle çarparken **payı da** çarp. Yalnız paydayı çarpmak kesrin değerini değiştirir.\n\nBir de: $(\\sqrt{5} - \\sqrt{2})^2$ iki kare farkı değildir. Açılımı $5 - 2\\sqrt{10} + 2 = 7 - 2\\sqrt{10}$ olur; $5 - 2$ değil.`,
    },
    {
      k: 'input',
      text: `$\\frac{1}{\\sqrt{5} - 2} - \\frac{1}{\\sqrt{5} + 2}$ işleminin sonucu kaçtır?`,
      answer: 4,
      hints: ['Her kesri kendi eşleniğiyle çarp. Paydalar ne olur?', '$(\\sqrt{5} - 2)(\\sqrt{5} + 2) = 5 - 4 = 1$. İki kesir de paydasız kalır.'],
      solution: `Birinci kesir $\\sqrt{5} + 2$, ikinci kesir $\\sqrt{5} - 2$ olur. Fark: $(\\sqrt{5} + 2) - (\\sqrt{5} - 2) = 4$. Yanıt: $4$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: "1970'lere kadar",
      text: `Cep hesap makinesi 1970'lerde yaygınlaştı. Ondan önce kökler tablodan okunur, bölmeler elle yapılırdı.\n\nPaydası rasyonel kesirde, uzun bir ondalık sayı küçük bir tam sayıya bölünür. Bu yüzden kitaplar sonucu hep bu biçimde yazmayı öğretti; alışkanlık bugün de sürer.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Prizdeki alternatif akımda etkin gerilim, tepe geriliminin $\\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2} \\approx 0{,}707$ katıdır.\n\nTrigonometri tablolarında $\\frac{1}{\\sqrt{2}}$ yerine $\\frac{\\sqrt{2}}{2}$ yazılır. Sonuçları bu biçimde yazınca karşılaştırmak da kolaylaşır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $\\frac{a}{\\sqrt{b}} = \\frac{a\\sqrt{b}}{b}$; $n$. dereceden kökte içi tam kuvvete tamamla.\n- $(a - b)(a + b) = a^2 - b^2$.\n- Paydada $a \\pm \\sqrt{b}$ varsa eşlenikle çarp; payda $a^2 - b$ olur.\n\nKarıştırma: eşlenik $a - \\sqrt{b}$ için $a + \\sqrt{b}$'dir, $-a - \\sqrt{b}$ değil.`,
    },
  ],
  gens: [
    // one root in the denominator
    (r, lv) => {
      if (lv < 3) {
        const a = r.pick([2, 3, 5, 6, 7]);
        const b = lv === 1 ? 1 : r.int(2, 5);
        const k = lv === 1 ? a * r.int(1, 4) : r.int(1, 12);
        const root = rt(2, a);
        const right = `$${radFr(k, a * b, root)}$`;
        const den = b === 1 ? root : `${b}${root}`;
        return mcq({
          text: `$\\frac{${k}}{${den}}$ ifadesinin paydası rasyonel yapılmış hâli hangisidir?`,
          right,
          wrong: uniq(right, [`$${radFr(k, b, root)}$`, `$${radFr(a * b, k, root)}$`, `$${fr(k, a * b)}$`, `$${radFr(k, a * a * b, root)}$`, `$${radFr(k * a, b, root)}$`, `$${radFr(k + 1, a * b, root)}$`]),
          sol: [`Pay ve paydayı $${root}$ ile çarp.`, `Payda: $${den} \\cdot ${root} = ${a * b}$`, `$\\frac{${k === 1 ? '' : k}${root}}{${a * b}} = ${radFr(k, a * b, root)}$`],
        });
      }
      const a = r.pick([2, 3, 5]);
      const sq = r.bool();
      const k = a * r.int(1, 3);
      const denIn = sq ? a * a : a;
      const mulIn = sq ? a : a * a;
      const root = rt(3, mulIn);
      const right = `$${radFr(k, a, root)}$`;
      return mcq({
        text: `$\\frac{${k}}{${rt(3, denIn)}}$ ifadesinin paydası rasyonel yapılmış hâli hangisidir?`,
        right,
        wrong: uniq(right, [`$${radFr(k, denIn, rt(3, denIn))}$`, `$${radFr(k, a, rt(3, denIn))}$`, `$${radFr(k, a * a, root)}$`, `$${radFr(k, 1, root)}$`, `$${radFr(k, a, rt(2, a))}$`]),
        sol: [`Payda $${rt(3, denIn)} = ${rt(3, sq ? `${a}^2` : a)}$. İçi $${a}^3$ olsun diye $${rt(3, sq ? a : `${a}^2`)} = ${root}$ ile çarp.`, `Payda: $${rt(3, a ** 3)} = ${a}$`, `Sonuç: $\\frac{${k}${root}}{${a}} = ${radFr(k, a, root)}$`],
      });
    },
    // conjugate in the denominator
    (r, lv) => {
      if (lv < 3) {
        let p = 0;
        let q = 0;
        let d = 1;
        for (let i = 0; i < 200; i++) {
          if (lv === 1) {
            p = r.int(2, 5);
            q = p * p - r.int(1, 3);
          } else {
            q = r.pick(SQF);
            p = r.pick(SQF.filter((x) => x > q));
          }
          d = lv === 1 ? p * p - q : p - q;
          if (d > 0 && !Number.isInteger(Math.sqrt(q)) && (lv === 1 || !Number.isInteger(Math.sqrt(p)))) break;
        }
        const t = r.int(1, 4);
        const k = d * t;
        const minus = r.bool();
        const first = lv === 1 ? `${p}` : rt(2, p);
        const den = `${first} ${minus ? '-' : '+'} ${rt(2, q)}`;
        const conj = (s: number) => (lv === 1 ? bin(t * p, s * t, rt(2, q)) : `${cRoot(t, rt(2, p))} ${s < 0 ? '-' : '+'} ${cRoot(t, rt(2, q))}`).replace(/^1\\/, '\\');
        const right = `$${conj(minus ? 1 : -1)}$`;
        const conjK = lv === 1 ? bin(k * p, (minus ? 1 : -1) * k, rt(2, q)) : `${cRoot(k, rt(2, p))} ${minus ? '+' : '-'} ${cRoot(k, rt(2, q))}`;
        return mcq({
          text: `$\\frac{${k}}{${den}}$ ifadesinin eşiti hangisidir?`,
          right,
          wrong: uniq(right, [`$${conj(minus ? -1 : 1)}$`, `$${conjK}$`, `$\\frac{${conj(minus ? 1 : -1)}}{${lv === 1 ? p * p + q : p + q}}$`, `$${lv === 1 ? bin(-t * p, (minus ? -1 : 1) * t, rt(2, q)) : `${cRoot(t, rt(2, q))} - ${cRoot(t, rt(2, p))}`}$`, `$${fr(k, d)}$`]),
          sol: [`Paydanın eşleniği: $${first} ${minus ? '+' : '-'} ${rt(2, q)}$`, `Payda: $${lv === 1 ? `${p}^2` : `${p}`} - ${q} = ${d}$`, `Pay: $${k}(${first} ${minus ? '+' : '-'} ${rt(2, q)})$`, `$${k}$, $${d}$'e bölünür: ${right}`],
        });
      }
      // 1/(√a − c) ± 1/(√a + c)
      let a = 2;
      let c = 1;
      for (let i = 0; i < 100; i++) {
        c = r.int(1, 4);
        a = r.pick(SQF);
        if (a !== c * c) break;
      }
      const d = a - c * c;
      const root = rt(2, a);
      const right = `$${radFr(2, d, root)}$`;
      return mcq({
        text: `$\\frac{1}{${root} - ${c}} + \\frac{1}{${root} + ${c}}$ işleminin sonucu nedir?`,
        right,
        wrong: uniq(right, [`$${fr(2 * c, d)}$`, `$${radFr(2, a + c * c, root)}$`, `$${cRoot(2, root)}$`, `$${radFr(-2, d, root)}$`, `$${radFr(1, d, root)}$`]),
        sol: [`Ortak payda: $(${root} - ${c})(${root} + ${c}) = ${a} - ${c * c} = ${d}$`, `Pay: $(${root} + ${c}) + (${root} - ${c}) = 2${root}$`, `Sonuç: $\\frac{2${root}}{${d}} = ${radFr(2, d, root)}$`],
      });
    },
    // difference of two squares with roots
    (r, lv) => {
      if (lv === 1) {
        const NS = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
        const a = r.pick(NS.slice(1));
        const b = r.pick(NS.filter((x) => x < a));
        const withNum = r.bool() && a <= 6;
        if (withNum) {
          const q = r.pick(SQF.filter((x) => x < a * a));
          return numQ({
            text: `$(${a} - \\sqrt{${q}})(${a} + \\sqrt{${q}})$ işleminin sonucu kaçtır?`,
            ans: a * a - q,
            wrong: [a - q, a * a + q, a * a - q * q, 2 * a],
            positive: false,
            sol: [`İki kare farkı: $${a}^2 - (\\sqrt{${q}})^2$`, `$${a * a} - ${q} = ${a * a - q}$`],
          });
        }
        return numQ({
          text: `$(\\sqrt{${a}} - \\sqrt{${b}})(\\sqrt{${a}} + \\sqrt{${b}})$ işleminin sonucu kaçtır?`,
          ans: a - b,
          wrong: [a + b, a * a - b * b, b - a, a * b],
          positive: false,
          sol: [`İki kare farkı: $(\\sqrt{${a}})^2 - (\\sqrt{${b}})^2$`, `$${a} - ${b} = ${a - b}$`],
        });
      }
      if (lv === 2) {
        const b = r.pick(SQF.slice(0, 5));
        const a = r.pick(SQF.filter((x) => x > b));
        const ask = r.int(0, 2);
        const vals = [a - b, 2 * (a + b), 4 * a];
        const names = ['x \\cdot y', 'x^2 + y^2', '(x + y)^2'];
        return numQ({
          text: `$x = \\sqrt{${a}} + \\sqrt{${b}}$ ve $y = \\sqrt{${a}} - \\sqrt{${b}}$ olduğuna göre $${names[ask]}$ kaçtır?`,
          ans: vals[ask],
          wrong: [...vals.filter((_, i) => i !== ask), a + b, 2 * a, ask === 0 ? b - a : vals[ask] + 2],
          positive: false,
          sol: [
            ask === 0 ? `İki kare farkı: $x \\cdot y = ${a} - ${b} = ${a - b}$` : ask === 1 ? `$x^2 = ${a + b} + 2\\sqrt{${a * b}}$ ve $y^2 = ${a + b} - 2\\sqrt{${a * b}}$` : `$x + y = 2\\sqrt{${a}}$`,
            ask === 1 ? `Toplayınca kökler gider: $x^2 + y^2 = ${2 * (a + b)}$` : ask === 2 ? `$(2\\sqrt{${a}})^2 = 4 \\cdot ${a} = ${4 * a}$` : `Yanıt: $${a - b}$`,
          ],
        });
      }
      // 1/(√a − c) − 1/(√a + c) = 2c / (a − c²)
      let a = 2;
      let c = 1;
      let d = 1;
      for (let i = 0; i < 200; i++) {
        c = r.int(1, 5);
        const ds = [1, 2, -1, -2, c, -c, 2 * c, -2 * c].filter((x) => (2 * c) % x === 0);
        d = r.pick(ds);
        a = c * c + d;
        if (a > 1 && !Number.isInteger(Math.sqrt(a))) break;
      }
      if (a <= 1 || Number.isInteger(Math.sqrt(a))) [a, c, d] = [5, 2, 1];
      const ans = (2 * c) / d;
      return numQ({
        text: `$\\frac{1}{\\sqrt{${a}} - ${c}} - \\frac{1}{\\sqrt{${a}} + ${c}}$ işleminin sonucu kaçtır?`,
        ans,
        wrong: [-ans, 2 * c, ans * 2, Number.isInteger((2 * c) / (a + c * c)) ? (2 * c) / (a + c * c) : ans + 1, 0],
        positive: false,
        sol: [`Ortak payda: $(\\sqrt{${a}} - ${c})(\\sqrt{${a}} + ${c}) = ${a} - ${c * c} = ${tex(d)}$`, `Pay: $(\\sqrt{${a}} + ${c}) - (\\sqrt{${a}} - ${c}) = ${2 * c}$`, `Kökler gitti. Sonuç: $\\frac{${2 * c}}{${par(d)}} = ${tex(ans)}$`],
      });
    },
  ],
};

export default [uslu, usluDenklem, koklu, eslenik] satisfies Lesson[];

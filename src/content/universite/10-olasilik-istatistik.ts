// Üniversite · Olasılık kuramı ve istatistik
import type { Lesson, Plot, PlotArea, Tone } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { comb, fact, fr, simp, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** wrong options that differ from the right one and from each other, up to 4 */
function four(right: string, cands: string[]): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of cands) {
    if (out.length >= 4) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}

const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
const p = (x: number) => (x < 0 ? `(${tex(x)})` : tex(x));
/** a linear expression from [coefficient, name] terms; name '' is the constant: lin([[2,'X'],[-1,'Y'],[3,'']]) = 2X - Y + 3 */
function lin(terms: [number, string][]): string {
  let out = '';
  for (const [c, v] of terms) {
    if (c === 0) continue;
    const m = Math.abs(c);
    const body = v === '' ? String(m) : `${m === 1 ? '' : m}${v}`;
    out += out === '' ? (c < 0 ? `-${body}` : body) : ` ${c < 0 ? '-' : '+'} ${body}`;
  }
  return out || '0';
}

/** standard normal distribution function (Abramowitz–Stegun 7.1.26) */
function Phi(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}
const normPdf = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const phi = (x: number) => normPdf(x, 0, 1);
const r2 = (x: number) => Math.round(x * 100) / 100;
/** a number as plain text with a decimal comma (for labels in drawings) */
const dec = (x: number) => String(r6(x)).replace('.', ',');
const pois = (lam: number, k: number) => (Math.exp(-lam) * lam ** k) / fact(k);
/** bars of a histogram drawn in a plot: [centre, height, tone] → coloured regions of width w */
const bars = (bs: [number, number, Tone?][], w = 0.8): PlotArea[] => bs.map(([x, h, tone]) => ({ f: () => h, from: x - w / 2, to: x + w / 2, tone: tone ?? 'acc' }));
/** ln Γ(z) (Lanczos), for the density of the t distribution */
function lgamma(z: number): number {
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
  z -= 1;
  let x = c[0];
  for (let i = 1; i < 9; i++) x += c[i] / (z + i);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
const tPdf = (x: number, v: number) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - 0.5 * Math.log(v * Math.PI) - ((v + 1) / 2) * Math.log(1 + (x * x) / v));

// ---------------------------------------------------------------- Olasılık aksiyomları
const olasilikAksiyom: Lesson = {
  id: 'uni-olasilik-aksiyom',
  goal: 'Örnek uzay, olay ve olasılık ölçüsünü Kolmogorov aksiyomlarıyla tanımlayabilir, tümleyen ve içerme–dışlama kurallarını aksiyomlardan çıkarabilir ve uygulayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$[0, 1]$ aralığından rastgele bir gerçek sayı seç. Tam olarak $0,5$ gelme olasılığı kaç? Sonsuz çok sonuç var; "istenen / bütün" diye sayamazsın.\n\nYanıt $0$ çıkar, ama $0,5$ gelmesi imkânsız değildir. Sayma yetmeyince olasılığa kurallarla tanım gerekir.',
      viz: {
        t: 'dyn',
        param: { label: 'Daraltma $n$', min: 1, max: 20, step: 1, value: 1 },
        view: (n) => ({ t: 'numline', min: 0, max: 1, step: 0.1, labelEvery: 5, marks: [{ x: 0.5, tone: 'warn' }], ranges: [{ from: 0.5 - 1 / (4 * n), to: 0.5 + 1 / (4 * n), tone: 'acc' }] }),
        caption: (n) => `$0,5$'i içeren, uzunluğu $\\tfrac{1}{${2 * n}}$ olan aralığa düşme olasılığı $\\tfrac{1}{${2 * n}}$. Aralık daraldıkça bu olasılık $0$'a iner.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Örnek uzay** $\\Omega$ ("omega"): bütün olası sonuçların kümesi. **Olay**: $\\Omega$\'nın bir alt kümesi.\n\nOlaylar ailesi $\\mathcal{F}$, $\\Omega$\'yı içerir; tümleyen ve sayılabilir birleşim altında kapalıdır. Böyle bir aileye **$\\sigma$-cebir** ("sigma cebir") denir.\n\nTahtada bir zar: $\\Omega = \\{1, \\dots, 6\\}$, $A$ = çift, $B$ = en az $4$.',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '2', ab: '4, 6', b: '5', out: '1, 3' } },
      rule: 'Olasılık uzayı: $(\\Omega, \\mathcal{F}, P)$. $\\mathcal{F}$, tümleyen ve sayılabilir birleşim altında kapalı olay ailesidir.',
    },
    {
      k: 'explain',
      text: '**Kolmogorov aksiyomları**: $P: \\mathcal{F} \\to \\mathbb{R}$ şunları sağlar.\n\n- Her olay için $P(A) \\ge 0$.\n- $P(\\Omega) = 1$.\n- $A_1, A_2, \\dots$ ikişer ikişer ayrık ise $P(\\bigcup A_i) = \\sum P(A_i)$.\n\nOlasılığın bütün kuralları bu üçünden çıkar.',
      viz: { t: 'chart', kind: 'bar', title: 'Hileli bir zar: her değer ≥ 0, toplam 1', data: [0.1, 0.1, 0.2, 0.2, 0.3, 0.1].map((v, i) => ({ label: String(i + 1), value: v })) },
      rule: 'Kolmogorov: $P(A) \\ge 0$, $P(\\Omega) = 1$, ayrık olaylarda $P(\\bigcup A_i) = \\sum P(A_i)$.',
    },
    {
      k: 'quiz',
      text: '$\\Omega = \\{a, b, c\\}$ üzerinde hangisi bir olasılık ölçüsü verir? (Sırayla $P(\\{a\\}), P(\\{b\\}), P(\\{c\\})$)',
      options: ['$0,5$; $0,3$; $0,3$', '$0,6$; $-0,1$; $0,5$', '$0,2$; $0,3$; $0,5$', '$1$; $1$; $1$', '$0,3$; $0,3$; $0,3$'],
      answer: 2,
      why: 'Değerler negatif değil ve toplam $1$. Birincide ve dördüncüde toplam $1$\'den büyük, beşincide küçük. İkincide toplam $1$ ama bir değer negatif: ilk aksiyom bozulur.',
    },
    {
      k: 'example',
      text: 'Aksiyomlardan üç kural çıkar.',
      lines: [
        '$\\Omega = A \\cup A^c$ ve ikisi ayrık: $1 = P(A) + P(A^c)$. Demek ki $P(A^c) = 1 - P(A)$.',
        '$A = \\Omega$ alırsan: $P(\\varnothing) = 1 - 1 = 0$.',
        '$A \\subseteq B$ ise $B = A \\cup (B \\setminus A)$, ayrık: $P(B) = P(A) + P(B \\setminus A) \\ge P(A)$.',
        '$A \\cup B = A \\cup (B \\setminus A)$ ve $B = (A \\cap B) \\cup (B \\setminus A)$.',
        'İkisini birleştir: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
      ],
    },
    {
      k: 'explain',
      text: '$P(A) = 0,5$ ve $P(B) = 0,4$. Sürgüyle $P(A \\cap B)$\'yi değiştir. Ortak bölge iki kez sayılmasın diye birleşimden bir kez çıkarılır.',
      rule: 'İçerme–dışlama: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$. Tümleyen: $P(A^c) = 1 - P(A)$.',
      viz: {
        t: 'dyn',
        param: { label: 'P(A∩B)', min: 0, max: 0.4, step: 0.05, value: 0.2 },
        view: (x) => ({ t: 'venn', sets: ['A', 'B'], regions: { a: dec(0.5 - x), ab: dec(x), b: dec(0.4 - x), out: dec(0.1 + x) }, shade: ['ab'] }),
        caption: (x) => `$P(A \\cup B) = 0,5 + 0,4 - ${tex(r6(x))} = ${tex(r6(0.9 - x))}$`,
      },
    },
    {
      k: 'input',
      text: '$P(A) = 0,6$, $P(B) = 0,5$ ve $P(A \\cup B) = 0,8$ ise $P(A \\cap B)$ kaçtır?',
      answer: '0,3',
      hints: ['İçerme–dışlama formülünü yaz.', '$0,8 = 0,6 + 0,5 - P(A \\cap B)$'],
      viz: { t: 'venn', sets: ['A: 0,6', 'B: 0,5'], regions: { ab: '?' }, shade: ['ab'] },
      solution: '$P(A \\cap B) = 0,6 + 0,5 - 0,8 = 0,3$.',
    },
    {
      k: 'explain',
      text: '$A$ ve $B$, $P(A \\cap B) = P(A)P(B)$ ise **bağımsız**dır: birinin olması öbürünün olasılığını değiştirmez.\n\nSürekli bir örnek uzayda, ör. $[0, 1]$\'de düzgün seçimde, $P([a, b]) = b - a$. Tek bir noktanın olasılığı $0$\'dır; buna karşın nokta seçilebilir.\n\nTahtada karede düzgün seçim: alan = olasılık.',
      viz: {
        t: 'grid',
        w: 10,
        h: 10,
        rects: [
          { x: 0, y: 5, w: 4, h: 5, tone: 'info', label: 'A' },
          { x: 4, y: 0, w: 6, h: 5, tone: 'ok', label: 'B' },
          { x: 0, y: 0, w: 4, h: 5, tone: 'acc', label: '0,4·0,5' },
        ],
        note: 'A: sol 4 sütun (0,4). B: alt 5 satır (0,5). A∩B = 0,2.',
      },
      rule: 'Bağımsızlık: $P(A \\cap B) = P(A)P(B)$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '**Ayrık** ile **bağımsız** farklıdır. $P(A), P(B) > 0$ ve $A$, $B$ ayrık ise $P(A \\cap B) = 0 \\ne P(A)P(B)$: bağımsız olamazlar. Biri olursa öbürünün olmadığını kesin bilirsin.\n\n"Olasılığı $0$" ile "imkânsız" da farklıdır.',
      viz: {
        t: 'grid',
        w: 10,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 3, h: 10, tone: 'info', label: 'A' },
          { x: 7, y: 0, w: 3, h: 10, tone: 'ok', label: 'B' },
        ],
        note: 'Ayrık: P(A∩B) = 0, ama P(A)·P(B) = 0,3·0,3 = 0,09.',
      },
    },
    {
      k: 'quiz',
      text: '$P(A) = 0,3$ ve $P(B) = 0,4$. $A$ ile $B$ **bağımsız** ise $P(A \\cup B)$ kaçtır?',
      options: ['$0,7$', '$0,12$', '$0,58$', '$1$', '$0,82$'],
      answer: 2,
      why: 'Bağımsız: $P(A \\cap B) = 0,3 \\cdot 0,4 = 0,12$. $P(A \\cup B) = 0,3 + 0,4 - 0,12 = 0,58$. $0,7$, olayları ayrık sanmaktır; $0,12$ kesişimdir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1933',
      who: 'Andrey Kolmogorov',
      text: 'Olasılık, Pascal ve Fermat\'nın 1654\'teki mektuplarından beri hesaplanıyordu ama sağlam bir tanımı yoktu. Hilbert 1900\'de bunu açık problemlerinden biri saydı.\n\nKolmogorov olasılığı ölçü kuramı üzerine kurdu: olasılık, toplamı $1$ olan bir ölçüdür.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sigorta primleri, olayların olasılıkları ve tümleyen kuralıyla hesaplanır: "en az bir hasar" $= 1 - $ "hiç hasar yok".\n- Makine öğrenmesinde bir sınıflandırıcının sınıflara verdiği olasılıklar negatif değildir ve toplamı $1$\'dir.\n- Kuantum mekaniğinde ölçüm sonuçlarının olasılıkları bu aksiyomlara uyar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Olasılık uzayı $(\\Omega, \\mathcal{F}, P)$; üç aksiyom.\n- $P(A^c) = 1 - P(A)$; $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.\n- Bağımsız: $P(A \\cap B) = P(A)P(B)$.\n\nKarıştırma: ayrık (kesişim boş) ile bağımsız (kesişim olasılığı çarpım).',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: 'A∖B', ab: 'A∩B', b: 'B∖A' }, shade: ['a', 'ab', 'b'] },
    },
  ],
  gens: [
    // inclusion–exclusion
    (r, lv) => {
      const t = (x: number) => tex(r6(x));
      if (lv < 3) {
        const ab = r.int(1, 3) / 10;
        const a = ab + r.int(1, 4) / 10;
        const b = ab + r.int(1, 4) / 10;
        const u = r6(a + b - ab);
        if (lv === 1)
          return numQ({
            text: `$P(A) = ${t(a)}$, $P(B) = ${t(b)}$, $P(A \\cap B) = ${t(ab)}$. $P(A \\cup B)$ kaçtır?`,
            ans: u,
            wrong: [r6(a + b), r6(a * b), r6(a + b + ab), r6(1 - u)],
            sol: [`$P(A \\cup B) = ${t(a)} + ${t(b)} - ${t(ab)} = ${t(u)}$`],
          });
        return numQ({
          text: `$P(A) = ${t(a)}$, $P(B) = ${t(b)}$, $P(A \\cup B) = ${t(u)}$. Hiçbirinin olmama olasılığı $P(A^c \\cap B^c)$ kaçtır?`,
          ans: r6(1 - u),
          wrong: [ab, r6((1 - a) * (1 - b)), u, r6(1 - a - b)],
          sol: ['De Morgan: $A^c \\cap B^c = (A \\cup B)^c$', `$P = 1 - ${t(u)} = ${t(r6(1 - u))}$`],
        });
      }
      const abc = r.int(0, 1) / 20;
      const ab = abc + r.int(1, 2) / 20;
      const ac = abc + r.int(1, 2) / 20;
      const bc = abc + r.int(0, 2) / 20;
      const a = r6(ab + ac - abc + r.int(1, 3) / 20);
      const b = r6(ab + bc - abc + r.int(1, 3) / 20);
      const c = r6(ac + bc - abc + r.int(1, 3) / 20);
      const u = r6(a + b + c - ab - ac - bc + abc);
      return numQ({
        text: `$P(A) = ${t(a)}$, $P(B) = ${t(b)}$, $P(C) = ${t(c)}$, $P(A \\cap B) = ${t(ab)}$, $P(A \\cap C) = ${t(ac)}$, $P(B \\cap C) = ${t(bc)}$, $P(A \\cap B \\cap C) = ${t(abc)}$. $P(A \\cup B \\cup C)$ kaçtır?`,
        ans: u,
        wrong: [r6(u - abc), r6(a + b + c), r6(u - 2 * abc || u + 0.05), r6(a + b + c - ab - ac - bc)].filter((x) => x !== u),
        sol: ['$P(A \\cup B \\cup C) = \\sum P(\\text{tek}) - \\sum P(\\text{ikili}) + P(\\text{üçlü})$', `$= ${t(r6(a + b + c))} - ${t(r6(ab + ac + bc))} + ${t(abc)}$`, `$= ${t(u)}$`],
      });
    },
    // independence and "at least one"
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 8) / 10;
        const b = r.int(1, 8) / 10;
        const u = r6(a + b - a * b);
        return numQ({
          text: `$A$ ve $B$ bağımsız; $P(A) = ${tex(a)}$, $P(B) = ${tex(b)}$. $P(A \\cup B)$ kaçtır?`,
          ans: u,
          wrong: [r6(a + b), r6(a * b), r6(1 - a * b), r6((1 - a) * (1 - b))],
          sol: [`Bağımsız: $P(A \\cap B) = ${tex(a)} \\cdot ${tex(b)} = ${tex(r6(a * b))}$`, `$P(A \\cup B) = ${tex(a)} + ${tex(b)} - ${tex(r6(a * b))} = ${tex(u)}$`],
        });
      }
      if (lv === 2) {
        const [q, d] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5]] as const);
        const n = r.int(2, 4);
        const ans: [number, number] = [d ** n - (d - q) ** n, d ** n];
        return fracQ({
          text: `Bir deneyde başarı olasılığı $${fr(q, d)}$. Deney bağımsız olarak $${n}$ kez yapılıyor. En az bir başarı olma olasılığı kaçtır?`,
          ans,
          wrong: [[n * q, d], [q ** n, d ** n], [(d - q) ** n, d ** n], [d ** n - q ** n, d ** n]],
          sol: ['Tümleyen: hiç başarı olmaması.', `$P(\\text{hiç}) = \\left(${fr(d - q, d)}\\right)^{${n}} = ${fr((d - q) ** n, d ** n)}$`, `$P(\\text{en az bir}) = 1 - ${fr((d - q) ** n, d ** n)} = ${fr(ans[0], ans[1])}$`],
        });
      }
      const a = r.int(1, 9) / 10;
      const b = r.int(1, 9) / 10;
      const ans = r6(a * (1 - b));
      return numQ({
        text: `$A$ ve $B$ bağımsız; $P(A) = ${tex(a)}$, $P(B) = ${tex(b)}$. "$A$ olur ama $B$ olmaz" olayının olasılığı $P(A \\cap B^c)$ kaçtır?`,
        ans,
        wrong: [r6(a - b), r6(a * b), r6((1 - a) * b), r6(1 - a * b)].filter((x) => x >= 0),
        sol: ['$A$ ile $B$ bağımsızsa $A$ ile $B^c$ de bağımsızdır.', `$P(A \\cap B^c) = ${tex(a)} \\cdot (1 - ${tex(b)}) = ${tex(ans)}$`],
      });
    },
    // which assignment is a probability measure
    (r, lv) => {
      const d = lv === 1 ? 10 : lv === 2 ? 12 : 20;
      const k = lv === 1 ? 3 : 4;
      const make = (): number[] => {
        const cuts = Array.from({ length: k - 1 }, () => r.int(1, d - 1)).sort((x, y) => x - y);
        const parts = [cuts[0], ...cuts.slice(1).map((c, i) => c - cuts[i]), d - cuts[k - 2]];
        return parts;
      };
      let good = make();
      while (good.some((x) => x === 0)) good = make();
      const show = (v: number[]) => v.map((x) => `$${fr(x, d)}$`).join('; ');
      const right = show(good);
      const bad: number[][] = [];
      const g2 = [...good];
      g2[0] += 1;
      bad.push(g2);
      const g3 = [...good];
      g3[k - 1] = Math.max(1, g3[k - 1] - 1) === g3[k - 1] ? g3[k - 1] + 2 : g3[k - 1] - 1;
      bad.push(g3);
      const g4 = [...good];
      g4[0] = -good[0];
      g4[1] = good[1] + 2 * good[0];
      bad.push(g4);
      bad.push(good.map((x) => x + 1));
      bad.push(good.map(() => Math.round(d / (k - 1))));
      return mcq({
        text: `$\\Omega = \\{1, ${k === 3 ? '2, 3' : '2, 3, 4'}\\}$ üzerinde hangisi bir olasılık ölçüsü verir? (Sırayla tek elemanlı olayların olasılıkları)`,
        right,
        wrong: four(right, bad.filter((v) => v.reduce((s, x) => s + x, 0) !== d || v.some((x) => x < 0)).map(show)),
        sol: ['Koşullar: her değer $\\ge 0$ ve toplam $1$.', `${right}: toplam $${fr(d, d)} = 1$, hiçbiri negatif değil.`, 'Diğerlerinde ya toplam $1$ değil ya da negatif bir değer var.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Rastgele değişken, varyans
const DICE2 = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
/** running average of the two-dice sum in 150 fixed games (a fixed pseudo-random sequence, the same on every visit) */
const GAME_AVG: number[] = (() => {
  let st = 7;
  const roll = () => {
    st = (st * 1103515245 + 12345) % 2147483648;
    return 1 + Math.floor((st / 2147483648) * 6);
  };
  const out = [0];
  let sum = 0;
  for (let i = 1; i <= 150; i++) {
    sum += roll() + roll();
    out.push(sum / i);
  }
  return out;
})();

const rastgeleDegisken: Lesson = {
  id: 'uni-rastgele-degisken',
  goal: 'Kesikli bir rastgele değişkenin beklenen değerini ve varyansını hesaplayabilir, doğrusallık ve varyans kurallarını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İki zar atıyorsun ve gelen sayıların toplamı kadar lira kazanıyorsun. Tek bir oyunun sonucu şansa bağlı. Ama $1000$ oyun oynarsan oyun başına ortalama ne kazanırsın? Sonuçlar ne kadar dağınık olur?\n\nBunlar iki sayıyla ölçülür: beklenen değer ve varyans. Oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Oyun sayısı $n$', min: 2, max: 150, step: 2, value: 2 },
        view: (n) => ({
          t: 'plot',
          x: [0, 150],
          y: [2, 12],
          hlines: [7],
          xLabel: 'n',
          fns: [{ f: (x) => GAME_AVG[Math.min(Math.max(1, Math.round(x)), 150)], from: 1, to: n, tone: 'acc' }],
          pts: [{ x: n, y: GAME_AVG[n], tone: 'acc' }],
        }),
        caption: (n) => `$${n}$ oyunda ortalama $${tex(r2(GAME_AVG[n]))}$ lira; kesikli çizgi $7$.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Rastgele değişken** $X$, her sonuca bir sayı atayan bir fonksiyondur: $X: \\Omega \\to \\mathbb{R}$. Kesikli ise **olasılık kütle fonksiyonu** $p(x) = P(X = x)$.\n\nGrafik: iki zarın toplamının dağılımı ($36$\'da kaç durum).',
      rule: 'Rastgele değişken $X: \\Omega \\to \\mathbb{R}$; kütle fonksiyonu $p(x) = P(X = x)$, $\\sum p(x) = 1$.',
      viz: { t: 'chart', kind: 'bar', data: DICE2.map((v, i) => ({ label: String(i + 2), value: v })), title: 'İki zarın toplamı (36 durumdan)' },
    },
    {
      k: 'explain',
      text: '**Beklenen değer**: değerlerin olasılıklarla ağırlıklı ortalaması.\n\n$$E[X] = \\sum_x x\\,p(x)$$\n\nBüyük sayılar yasası: çok sayıda bağımsız tekrarda gözlenen ortalama $E[X]$\'e yaklaşır. Tanım bu yüzden "uzun vadeli ortalama" diye okunur. Tahtada $E[X] = 2$: çubukların denge noktası.',
      viz: {
        t: 'plot',
        x: [-0.6, 3.6],
        y: [0, 0.5],
        xLabel: 'x',
        areas: bars([[0, 0.1], [1, 0.2], [2, 0.3], [3, 0.4]], 0.6),
        pts: [{ x: 2, y: 0, label: 'E[X] = 2', tone: 'warn' }],
      },
      rule: 'Beklenen değer: $E[X] = \\sum x\\,p(x)$.',
    },
    {
      k: 'quiz',
      text: 'Hilesiz tek bir zarın beklenen değeri kaçtır?',
      options: ['$3$', '$\\tfrac{21}{6} = 3,5$', '$6$', '$4$', '$\\tfrac{1}{6}$'],
      viz: { t: 'plot', x: [0, 7], y: [0, 0.25], xLabel: 'x', yLabel: 'p(x)', areas: bars([1, 2, 3, 4, 5, 6].map((k) => [k, 1 / 6] as [number, number]), 0.6) },
      answer: 1,
      why: '$\\frac{1 + 2 + \\dots + 6}{6} = \\frac{21}{6} = 3,5$. Beklenen değerin zarın bir yüzü olması gerekmez. $\\tfrac{1}{6}$, tek bir yüzün olasılığıdır.',
    },
    {
      k: 'explain',
      text: '**Doğrusallık**: her $X, Y$ ve sabit $a, b$ için\n\n$$E[aX + bY] = aE[X] + bE[Y]$$\n\nBağımsızlık **gerekmez**: toplamdaki her terim ayrı ayrı ağırlıklanır. İki zarın toplamı: $3,5 + 3,5 = 7$.',
      viz: { t: 'numline', min: 0, max: 8, step: 1, jumps: [{ from: 0, to: 3.5, label: '+3,5' }, { from: 3.5, to: 7, label: '+3,5', tone: 'info' }], marks: [{ x: 7, label: 'E[X + Y]', tone: 'acc' }] },
      rule: 'Doğrusallık: $E[aX + bY] = aE[X] + bE[Y]$ (bağımsızlık gerekmez).',
    },
    {
      k: 'example',
      text: '**Varyans**, ortalamadan sapmanın karesinin beklenen değeridir: $\\text{Var}(X) = E[(X - \\mu)^2]$. Tek zar için hesapla.',
      lines: [
        'Açılım: $E[(X - \\mu)^2] = E[X^2] - 2\\mu E[X] + \\mu^2 = E[X^2] - \\mu^2$',
        '$E[X^2] = \\frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \\frac{91}{6}$',
        '$\\mu^2 = 3,5^2 = \\frac{49}{4}$',
        '$\\text{Var}(X) = \\frac{91}{6} - \\frac{49}{4} = \\frac{182 - 147}{12} = \\frac{35}{12} \\approx 2,92$',
        'Standart sapma $\\sigma = \\sqrt{35/12} \\approx 1,71$.',
      ],
    },
    {
      k: 'explain',
      text: '$X$ yalnız $0$ ve $1$ değerini alsın, $P(X = 1) = p$ (Bernoulli). Sürgüyle $p$\'yi değiştir. $E[X] = p$, $\\text{Var}(X) = p(1 - p)$: belirsizlik en çok $p = \\tfrac{1}{2}$\'de.',
      rule: 'Varyans: $\\text{Var}(X) = E[(X - \\mu)^2] = E[X^2] - (E[X])^2$.',
      viz: {
        t: 'dyn',
        param: { label: 'p', min: 0, max: 1, step: 0.1, value: 0.3 },
        view: (q) => ({ t: 'chart', kind: 'bar', data: [{ label: 'X = 0', value: r6(1 - q) }, { label: 'X = 1', value: r6(q) }] }),
        caption: (q) => `$E[X] = ${tex(r6(q))}$, $\\text{Var}(X) = ${tex(r6(q))} \\cdot ${tex(r6(1 - q))} = ${tex(r6(q * (1 - q)))}$`,
      },
    },
    {
      k: 'input',
      text: '$X$; $0$, $1$, $2$ değerlerini $0,2$; $0,5$; $0,3$ olasılıklarıyla alıyor. $\\text{Var}(X)$ kaçtır?',
      answer: '0,49',
      viz: { t: 'chart', kind: 'bar', title: 'P(X = x)', data: [{ label: '0', value: 0.2 }, { label: '1', value: 0.5 }, { label: '2', value: 0.3 }] },
      hints: ['Önce $E[X]$ ve $E[X^2]$\'yi bul.', '$E[X] = 1,1$ ve $E[X^2] = 0,5 + 1,2 = 1,7$.'],
      solution: '$E[X] = 0,5 + 0,6 = 1,1$. $E[X^2] = 0,5 + 4 \\cdot 0,3 = 1,7$. $\\text{Var}(X) = 1,7 - 1,21 = 0,49$.',
    },
    {
      k: 'explain',
      text: 'Varyansın kuralları:\n\n- $\\text{Var}(aX + b) = a^2\\,\\text{Var}(X)$: kaydırma yayılımı değiştirmez, ölçek karesiyle girer.\n- $X$, $Y$ bağımsızsa $\\text{Var}(X + Y) = \\text{Var}(X) + \\text{Var}(Y)$.\n\nİkinciden: $\\text{Var}(X - Y)$ da bir **toplamdır**, fark değil.',
      viz: {
        t: 'dyn',
        param: { label: 'Ölçek $a$', min: -3, max: 3, step: 0.5, value: 2 },
        view: (a) => ({ t: 'plot', x: [-19, 19], y: [0, 0.25], xLabel: 'aX', areas: bars([1, 2, 3, 4, 5, 6].map((k) => [a * k, 1 / 6] as [number, number]), 0.7) }),
        caption: (a) => `Zar $X$: $\\text{Var}(${tex(a)}X) = ${p(a)}^2 \\cdot \\tfrac{35}{12} \\approx ${tex(r2((a * a * 35) / 12))}$`,
      },
      rule: '$\\text{Var}(aX + b) = a^2\\text{Var}(X)$; bağımsızsa $\\text{Var}(X \\pm Y) = \\text{Var}(X) + \\text{Var}(Y)$.',
    },
    {
      k: 'quiz',
      text: '$X$ ve $Y$ bağımsız; $\\text{Var}(X) = 4$, $\\text{Var}(Y) = 9$. $\\text{Var}(2X - Y)$ kaçtır?',
      options: ['$-1$', '$17$', '$25$', '$7$', '$5$'],
      answer: 2,
      why: '$\\text{Var}(2X) = 4 \\cdot 4 = 16$ ve $\\text{Var}(-Y) = (-1)^2 \\cdot 9 = 9$; toplam $25$. $-1$, varyansları çıkarmaktır. $17$, katsayının karesini almamaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1657',
      who: 'Christiaan Huygens',
      text: 'Pascal ve Fermat\'nın yarıda kalan oyun problemini duyan Huygens, şans oyunları üzerine ilk basılı kitabı yazdı. Bir oyunun "değeri" olarak bugün beklenen değer dediğimiz kavramı kullandı.\n\nVaryans ve standart sapma adları çok sonra, 19. yüzyıl sonunda yerleşti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sigortacı primi, beklenen hasar ödemesinin biraz üstüne koyar; varyans ise ne kadar sermaye tutması gerektiğini söyler.\n- Yatırımda bir portföyün getirisi beklenen değerle, riski varyansla ölçülür.\n- Makine öğrenmesinde eğitim, beklenen hatayı (kaybı) küçültmeye çalışır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $E[X] = \\sum x\\,p(x)$; doğrusaldır.\n- $\\text{Var}(X) = E[X^2] - (E[X])^2$; $\\text{Var}(aX + b) = a^2\\text{Var}(X)$.\n- Bağımsızlarda varyanslar toplanır.\n\nKarıştırma: $\\text{Var}(X - Y)$ ile $\\text{Var}(X) - \\text{Var}(Y)$. Bağımsızlarda doğrusu $\\text{Var}(X) + \\text{Var}(Y)$.',
    },
  ],
  gens: [
    // E and Var from a table
    (r, lv) => {
      const vals = r.shuffle([-2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b);
      let ps: number[];
      do {
        const a = r.int(1, 8);
        const b = r.int(1, 9 - a);
        ps = [a, b, 10 - a - b];
      } while (ps.some((x) => x <= 0));
      const pr = ps.map((x) => x / 10);
      const E = r6(vals.reduce((s, v, i) => s + v * pr[i], 0));
      const E2 = r6(vals.reduce((s, v, i) => s + v * v * pr[i], 0));
      const V = r6(E2 - E * E);
      const tbl = { t: 'table' as const, head: ['$x$', ...vals.map((v) => `$${v}$`)], rows: [['$P(X = x)$', ...pr.map((x) => `$${tex(x)}$`)]] };
      if (lv === 1)
        return numQ({
          text: 'Tablodaki dağılım için $E[X]$ kaçtır?',
          viz: tbl,
          ans: E,
          positive: false,
          wrong: [r6(vals.reduce((s, v) => s + v, 0) / 3), E2, r6(-E), r6(E + 0.5)],
          sol: [`$E[X] = ${vals.map((v, i) => `${p(v)} \\cdot ${tex(pr[i])}`).join(' + ')}$`, `$= ${tex(E)}$`],
        });
      if (lv === 2)
        return numQ({
          text: 'Tablodaki dağılım için $\\text{Var}(X)$ kaçtır?',
          viz: tbl,
          ans: V,
          wrong: [E2, r6(E2 - E), r6(E2 + E * E), r6(Math.sqrt(Math.max(V, 0)))],
          sol: [`$E[X] = ${tex(E)}$`, `$E[X^2] = ${vals.map((v, i) => `${v * v} \\cdot ${tex(pr[i])}`).join(' + ')} = ${tex(E2)}$`, `$\\text{Var}(X) = ${tex(E2)} - ${p(E)}^2 = ${tex(V)}$`],
        });
      const a = r.nz(-3, 3);
      const b = r.int(-5, 5);
      return numQ({
        text: `Tablodaki dağılım için $Y = ${lin([[a, 'X'], [b, '']])}$ ise $\\text{Var}(Y)$ kaçtır?`,
        viz: tbl,
        ans: r6(a * a * V),
        wrong: [r6(a * V), r6(a * a * V + b), r6(a * V + b), V],
        sol: [`$E[X] = ${tex(E)}$, $E[X^2] = ${tex(E2)}$, $\\text{Var}(X) = ${tex(V)}$`, `$\\text{Var}(aX + b) = a^2\\text{Var}(X)$: $${a * a} \\cdot ${tex(V)} = ${tex(r6(a * a * V))}$`],
      });
    },
    // linear combinations
    (r, lv) => {
      const mx = r.int(-5, 9);
      const my = r.int(-5, 9);
      const vx = r.int(1, 9);
      const vy = r.int(1, 9);
      const a = r.nz(-4, 4);
      const b = r.nz(-4, 4);
      const c = r.int(-9, 9);
      if (lv === 1)
        return numQ({
          text: `$E[X] = ${mx}$ ve $E[Y] = ${my}$. $E[${lin([[a, 'X'], [b, 'Y'], [c, '']])}]$ kaçtır?`,
          ans: a * mx + b * my + c,
          positive: false,
          wrong: [a * mx + b * my, a * mx - b * my + c, mx + my + c, a * b * mx * my + c],
          sol: ['Doğrusallık (bağımsızlık gerekmez).', `$${a} \\cdot ${p(mx)} + ${p(b)} \\cdot ${p(my)} + ${p(c)} = ${a * mx + b * my + c}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$\\text{Var}(X) = ${vx}$ ise $\\text{Var}(${lin([[a, 'X'], [c, '']])})$ kaçtır?`,
          ans: a * a * vx,
          wrong: [a * vx, a * a * vx + c, Math.abs(a) * vx, a * vx + c],
          sol: ['Sabit eklemek varyansı değiştirmez.', `$${p(a)}^2 \\cdot ${vx} = ${a * a * vx}$`],
        });
      return numQ({
        text: `$X$ ve $Y$ bağımsız; $\\text{Var}(X) = ${vx}$, $\\text{Var}(Y) = ${vy}$. $\\text{Var}(${lin([[a, 'X'], [b, 'Y'], [c, '']])})$ kaçtır?`,
        ans: a * a * vx + b * b * vy,
        wrong: [a * a * vx - b * b * vy, a * vx + b * vy, a * a * vx + b * b * vy + c, Math.abs(a * vx) + Math.abs(b * vy)],
        sol: ['Bağımsız: varyanslar toplanır; katsayılar karesiyle girer; sabit düşer.', `$${a * a} \\cdot ${vx} + ${b * b} \\cdot ${vy} = ${a * a * vx + b * b * vy}$`],
      });
    },
    // dice
    (r, lv) => {
      const n = r.int(2, 9);
      if (lv === 1)
        return numQ({
          text: `$${n}$ hilesiz zar atılıyor. Toplamın beklenen değeri kaçtır?`,
          ans: 3.5 * n,
          wrong: [3 * n, 6 * n, 3.5, 3.5 * n + 1],
          sol: ['Her zar için $E = 3,5$.', `Doğrusallık: $${n} \\cdot 3,5 = ${tex(3.5 * n)}$`],
        });
      if (lv === 2)
        return fracQ({
          text: `$${n}$ hilesiz zar atılıyor. Toplamın varyansı kaçtır?`,
          ans: [35 * n, 12],
          wrong: [[35, 12], [35 * n * n, 12], [35 * n, 6], [7 * n, 2]],
          sol: ['Tek zar: $\\text{Var} = \\frac{35}{12}$.', `Zarlar bağımsız: $${n} \\cdot \\frac{35}{12} = ${fr(35 * n, 12)}$`],
        });
      const kind = r.int(0, 2);
      const outs: number[] = [];
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) outs.push([Math.max(i, j), Math.min(i, j), Math.abs(i - j)][kind]);
      const s = outs.reduce((a, b) => a + b, 0);
      const name = ['büyük olanın', 'küçük olanın', 'farkının mutlak değerinin'][kind];
      return fracQ({
        text: `İki hilesiz zar atılıyor. Gelen sayılardan ${name} beklenen değeri kaçtır?`,
        ans: [s, 36],
        wrong: [[7, 2], [252 - s, 36], [s, 21], [s + 6, 36]],
        sol: ['$36$ eşit olasılıklı sonuç var.', `Her sonuç için değeri yaz ve topla: $${s}$`, `$E = ${fr(s, 36)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Binom, Poisson, üstel dağılımlar
const dagilimlar: Lesson = {
  id: 'uni-dagilimlar',
  goal: 'Binom, Poisson ve üstel dağılımların hangi durumda ortaya çıktığını açıklayabilir, olasılıklarını, beklenen değerlerini ve varyanslarını hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir çağrı merkezine saatte ortalama $4$ arama geliyor. Bir saatte $10$ arama gelmesi ne kadar olası? Bir sonraki aramayı ne kadar beklersin?\n\nHer problemde olasılıkları sıfırdan saymak yerine, aynı yapıdaki durumlar için hazır **dağılımlar** kullanılır.',
      viz: {
        t: 'plot',
        x: [-0.7, 12.7],
        y: [0, 0.22],
        xLabel: 'arama',
        areas: bars(Array.from({ length: 13 }, (_, k) => [k, pois(4, k), k === 10 ? 'warn' : 'acc'] as [number, number, Tone])),
        texts: [{ at: [10, 0.035], s: '?', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$n$ bağımsız deneme, her birinde başarı olasılığı $p$. Başarı sayısı $X$ **binom** dağılımlıdır:\n\n$$P(X = k) = \\binom{n}{k} p^k (1 - p)^{n - k}$$\n\n$\\binom{n}{k}$: başarıların hangi denemelerde olacağı. $E[X] = np$, $\\text{Var}(X) = np(1 - p)$.',
      viz: {
        t: 'tree',
        root: {
          label: 'n = 3',
          kids: ['B', 'F'].map((a, i) => ({
            label: a,
            edge: i ? '1−p' : 'p',
            kids: ['B', 'F'].map((b) => ({
              label: a + b,
              kids: ['B', 'F'].map((c) => ({ label: a + b + c, tone: (a + b + c).split('B').length === 3 ? ('ok' as const) : undefined })),
            })),
          })),
        },
      },
      rule: 'Binom: $P(X = k) = \\binom{n}{k}p^k(1 - p)^{n - k}$; $E = np$, $\\text{Var} = np(1 - p)$.',
    },
    {
      k: 'explain',
      text: '$n = 10$. Sürgüyle $p$\'yi değiştir: dağılımın tepesi $np$ civarına kayar.',
      viz: {
        t: 'dyn',
        param: { label: 'p', min: 0.1, max: 0.9, step: 0.1, value: 0.3 },
        view: (q) => ({ t: 'plot', x: [-0.7, 10.7], y: [0, 0.42], xLabel: 'k', vlines: [10 * q], areas: bars(Array.from({ length: 11 }, (_, k) => [k, comb(10, k) * q ** k * (1 - q) ** (10 - k)] as [number, number])) }),
        caption: (q) => `$E[X] = 10 \\cdot ${tex(r6(q))} = ${tex(r6(10 * q))}$, $\\text{Var}(X) = ${tex(r6(10 * q * (1 - q)))}$`,
      },
    },
    {
      k: 'quiz',
      text: 'Hilesiz bir para $4$ kez atılıyor. Tam $2$ tura gelme olasılığı kaçtır?',
      options: ['$\\tfrac{1}{2}$', '$\\tfrac{1}{4}$', '$\\tfrac{3}{8}$', '$\\tfrac{1}{16}$', '$\\tfrac{2}{4}$'],
      answer: 2,
      why: '$\\binom{4}{2} \\cdot \\left(\\tfrac{1}{2}\\right)^4 = \\frac{6}{16} = \\frac{3}{8}$. $\\tfrac{1}{16}$, sıralamaların sayısını ($\\binom{4}{2} = 6$) unutmaktır. "Yarısı tura" diye $\\tfrac{1}{2}$ demek de yanlıştır.',
    },
    {
      k: 'explain',
      text: 'Çok sayıda deneme, her biri çok küçük olasılıklı: $n \\to \\infty$, $p \\to 0$, $np = \\lambda$ sabit. Binom olasılıkları şuna yaklaşır:\n\n$$P(X = k) = e^{-\\lambda} \\frac{\\lambda^k}{k!}$$\n\nBu **Poisson** dağılımıdır. $\\lambda$, birim zamandaki ortalama olay sayısı. $E = \\text{Var} = \\lambda$.',
      viz: {
        t: 'plot',
        x: [-0.6, 7.6],
        y: [0, 0.32],
        xLabel: 'k',
        areas: [
          ...bars(Array.from({ length: 8 }, (_, k) => [k - 0.19, comb(20, k) * 0.1 ** k * 0.9 ** (20 - k), 'acc'] as [number, number, Tone]), 0.36),
          ...bars(Array.from({ length: 8 }, (_, k) => [k + 0.19, pois(2, k), 'info'] as [number, number, Tone]), 0.36),
        ],
        texts: [{ at: [5.6, 0.29], s: 'binom n = 20, p = 0,1', tone: 'acc' }, { at: [5.6, 0.25], s: 'Poisson λ = 2', tone: 'info' }],
      },
      rule: 'Poisson: $P(X = k) = e^{-\\lambda}\\lambda^k / k!$; $E[X] = \\text{Var}(X) = \\lambda$.',
    },
    {
      k: 'example',
      text: 'Bir sitede dakikada ortalama $2$ hata kaydı oluşuyor (Poisson). Bir dakikada en çok $2$ kayıt olma olasılığı?',
      lines: [
        '$\\lambda = 2$',
        '$P(0) = e^{-2}$, $P(1) = 2e^{-2}$, $P(2) = \\frac{4}{2}e^{-2} = 2e^{-2}$',
        '$P(X \\le 2) = (1 + 2 + 2)e^{-2} = 5e^{-2}$',
        '$e^{-2} \\approx 0,1353$; sonuç $\\approx 0,677$',
        'Yani dakikaların yaklaşık üçte birinde $3$ ya da daha çok kayıt olur.',
      ],
    },
    {
      k: 'explain',
      text: 'Poisson olaylar arasındaki bekleme süresi $T$ **üstel** dağılımlıdır: $P(T > t) = e^{-\\lambda t}$, yoğunluğu $\\lambda e^{-\\lambda t}$, $E[T] = 1/\\lambda$.\n\n**Belleksizlik**: $P(T > s + t \\mid T > s) = P(T > t)$. Çünkü $e^{-\\lambda(s + t)} / e^{-\\lambda s} = e^{-\\lambda t}$.',
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [0, 1.1],
        xLabel: 't',
        fns: [{ f: (t) => Math.exp(-t), label: 'λ = 1 için yoğunluk', tone: 'acc' }],
        area: { f: (t) => Math.exp(-t), from: 1.5, to: 5, tone: 'warn' },
        texts: [{ at: [3, 0.4], s: 'P(T > 1,5) ≈ 0,22', tone: 'warn' }],
      },
      rule: 'Üstel: $P(T > t) = e^{-\\lambda t}$, $E[T] = 1/\\lambda$; belleksizdir: $P(T > s + t \\mid T > s) = P(T > t)$.',
    },
    {
      k: 'input',
      text: 'Bir durağa otobüsler dakikada ortalama $0,25$ otobüs hızıyla Poisson süreciyle geliyor. Bir sonraki otobüs için beklenen bekleme süresi kaç dakikadır?',
      answer: 4,
      unit: 'dk',
      hints: ['Bekleme süresi üstel dağılımlıdır.', '$E[T] = 1/\\lambda$'],
      solution: '$\\lambda = 0,25$; $E[T] = 1/0,25 = 4$ dakika.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Binom bağımsız denemeler ister. Bir kutudan geri koymadan çekilişte denemeler bağımsız değildir; binom yalnız yaklaşık doğrudur.\n\nBelleksizlik sezgiye ters düşer: "Uzun süredir bekliyorum, otobüs artık gelir" düşüncesi üstel modelde yanlıştır. Kalan bekleme hep aynı dağılımdadır.',
      viz: {
        t: 'plot',
        x: [0, 10],
        y: [0, 1.1],
        xLabel: 't',
        legend: 'tr',
        vlines: [2],
        fns: [
          { f: (t) => Math.exp(-0.5 * t), label: 'P(T > t)', tone: 'dim', dash: true },
          { f: (t) => Math.exp(-0.5 * (t - 2)), from: 2, label: '2 dk sonra kalan', tone: 'acc' },
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Bir ampulün ömrü ortalaması $1000$ saat olan üstel dağılıma uyuyor. Ampul $500$ saattir sorunsuz yanıyor. Kalan ömrünün beklenen değeri kaç saattir?',
      options: ['$500$', '$1500$', '$1000$', '$0$', '$2000$'],
      answer: 2,
      why: 'Belleksizlik: $500$ saat yanmış olması kalan ömrü değiştirmez; kalan süre yine ortalaması $1000$ olan üsteldir. $500$, "toplam ortalama $1000$" diye çıkarmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1837',
      who: 'Siméon Denis Poisson',
      text: 'Poisson, mahkeme kararlarının olasılığı üzerine yazdığı kitapta binomun bu limitini verdi.\n\n1898\'de Bortkiewicz, Prusya ordusunda attan tekme yiyerek ölen asker sayılarının Poisson dağılımına çok iyi uyduğunu gösterdi; dağılım "seyrek olaylar yasası" diye ünlendi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Fabrikada bir partideki kusurlu ürün sayısı binomla modellenir.\n- Sunucuya gelen istek sayısı ve çağrı merkezi kapasitesi Poisson ile planlanır.\n- Radyoaktif bir çekirdeğin bozunma süresi üsteldir; yarı ömür $\\ln 2 / \\lambda$\'dır.',
      viz: { t: 'plot', x: [0, 4], y: [0, 1.1], xLabel: 't', hlines: [0.5], vlines: [Math.LN2], fns: [{ f: (t) => Math.exp(-t), label: 'P(T > t), λ = 1', tone: 'acc' }], texts: [{ at: [1.45, 0.58], s: 'ln 2 ≈ 0,69' }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Binom: $n$ bağımsız deneme, $E = np$, $\\text{Var} = np(1 - p)$.\n- Poisson: seyrek olay sayısı, $E = \\text{Var} = \\lambda$.\n- Üstel: bekleme süresi, $P(T > t) = e^{-\\lambda t}$, belleksiz.\n\nKarıştırma: Poisson bir **sayı** (kaç olay), üstel bir **süre** (ne kadar bekleme).',
      viz: { t: 'numline', min: 0, max: 10, step: 1, marks: [0.8, 1.9, 2.3, 4.6, 5.1, 7.4, 9.2].map((x) => ({ x, tone: 'acc' as const })), jumps: [{ from: 2.3, to: 4.6, label: 'bekleme', tone: 'info' }] },
    },
  ],
  gens: [
    // binomial probabilities
    (r, lv) => {
      const [q, d] = lv === 1 ? [1, 2] : r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]] as const);
      const n = lv === 1 ? r.int(3, 6) : r.int(3, 6);
      if (lv < 3) {
        const k = r.int(1, n - 1);
        const num = comb(n, k) * q ** k * (d - q) ** (n - k);
        return fracQ({
          text: `Başarı olasılığı $${fr(q, d)}$ olan bir deneme bağımsız olarak $${n}$ kez yapılıyor. Tam $${k}$ başarı olma olasılığı kaçtır?`,
          ans: [num, d ** n],
          wrong: [[q ** k * (d - q) ** (n - k), d ** n], [comb(n, k) * q ** k, d ** k], [k, n], [comb(n, k), 2 ** n]],
          sol: [`$\\binom{${n}}{${k}} = ${comb(n, k)}$`, `$P = ${comb(n, k)} \\cdot \\left(${fr(q, d)}\\right)^{${k}} \\left(${fr(d - q, d)}\\right)^{${n - k}}$`, `$= ${fr(num, d ** n)}$`],
        });
      }
      const num = (d - q) ** n + n * q * (d - q) ** (n - 1);
      return fracQ({
        text: `Başarı olasılığı $${fr(q, d)}$ olan bir deneme bağımsız olarak $${n}$ kez yapılıyor. En çok $1$ başarı olma olasılığı kaçtır?`,
        ans: [num, d ** n],
        wrong: [[(d - q) ** n, d ** n], [n * q * (d - q) ** (n - 1), d ** n], [d ** n - num, d ** n], [(d - q) ** n + q * (d - q) ** (n - 1), d ** n]],
        sol: [`$P(0) = \\left(${fr(d - q, d)}\\right)^{${n}}$`, `$P(1) = ${n} \\cdot ${fr(q, d)} \\cdot \\left(${fr(d - q, d)}\\right)^{${n - 1}}$`, `Toplam: $${fr(num, d ** n)}$`],
      });
    },
    // Poisson probabilities as c · e^{-λ}
    (r, lv) => {
      let lam: number;
      let text: string;
      let c: [number, number];
      let sol: string[];
      if (lv === 1) {
        lam = r.int(1, 5);
        const k = r.int(0, 4);
        c = [lam ** k, fact(k)];
        text = `$X$, $\\lambda = ${lam}$ olan Poisson dağılımına uyuyor. $P(X = ${k}) = c \\cdot e^{-${lam}}$ ise $c$ kaçtır?`;
        sol = [`$P(X = ${k}) = e^{-${lam}} \\frac{${lam}^{${k}}}{${k}!}$`, `$c = \\frac{${lam ** k}}{${fact(k)}} = ${fr(c[0], c[1])}$`];
      } else if (lv === 2) {
        lam = r.int(1, 4);
        c = [2 + 2 * lam + lam * lam, 2];
        text = `$X$, $\\lambda = ${lam}$ olan Poisson dağılımına uyuyor. $P(X \\le 2) = c \\cdot e^{-${lam}}$ ise $c$ kaçtır?`;
        sol = [`$P(0) + P(1) + P(2) = e^{-${lam}}\\left(1 + ${lam} + \\frac{${lam * lam}}{2}\\right)$`, `$c = ${fr(c[0], c[1])}$`];
      } else {
        const n = r.pick([100, 200, 500, 1000]);
        lam = r.int(1, 4);
        const k = r.int(0, 3);
        c = [lam ** k, fact(k)];
        text = `Bir üretim hattında her ürün $${fr(lam, n)}$ olasılıkla, bağımsız olarak kusurlu. $${n}$ ürünlük partide tam $${k}$ kusurlu olma olasılığını Poisson yaklaşımıyla $c \\cdot e^{-${lam}}$ yazarsan $c$ kaçtır?`;
        sol = [`$\\lambda = np = ${n} \\cdot ${fr(lam, n)} = ${lam}$`, `$P(X = ${k}) \\approx e^{-${lam}} \\frac{${lam}^{${k}}}{${k}!}$`, `$c = ${fr(c[0], c[1])}$`];
      }
      return fracQ({ text, ans: c, wrong: [[lam ** 2, 1], [c[0], c[1] * 2], [c[0] + 1, c[1]], [lam, 1], [1, lam]], sol });
    },
    // exponential waiting times
    (r, lv) => {
      const [q, d] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3], [1, 5], [3, 2], [2, 1], [3, 1]] as const);
      if (lv === 1)
        return fracQ({
          text: `Olaylar saatte ortalama $${fr(q, d)}$ hızla Poisson süreciyle oluyor. İki olay arasındaki beklenen süre kaç saattir?`,
          ans: [d, q],
          wrong: [[q, d], [q * q, d * d], [2 * d, q], [d, 2 * q]],
          sol: ['Bekleme süresi üstel: $E[T] = 1/\\lambda$', `$1 / ${fr(q, d)} = ${fr(d, q)}$`],
        });
      const t = r.int(2, 6);
      const s = r.int(1, 5);
      const k = simp(q * t, d);
      return fracQ({
        text:
          lv === 2
            ? `$T$, $\\lambda = ${fr(q, d)}$ olan üstel dağılıma uyuyor. $P(T > ${t}) = e^{-k}$ ise $k$ kaçtır?`
            : `$T$, $\\lambda = ${fr(q, d)}$ olan üstel dağılıma uyuyor. $P(T > ${s + t} \\mid T > ${s}) = e^{-k}$ ise $k$ kaçtır?`,
        ans: [k.n, k.d],
        wrong: [[q * (s + t), d], [t * d, q], [q * s, d], [q, d * t]],
        sol: lv === 2 ? [`$P(T > t) = e^{-\\lambda t}$`, `$k = ${fr(q, d)} \\cdot ${t} = ${fr(k.n, k.d)}$`] : ['Belleksizlik: $P(T > s + t \\mid T > s) = P(T > t)$', `$k = \\lambda t = ${fr(q, d)} \\cdot ${t} = ${fr(k.n, k.d)}$`, `$${s}$ saat beklemiş olmak hesaba girmez.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Merkezî limit teoremi
/** distribution of the sum of n fair dice: index s gives P(sum = s) */
function diceSum(n: number): number[] {
  let d = [1];
  for (let i = 0; i < n; i++) {
    const next = Array(d.length + 6).fill(0);
    d.forEach((v, s) => {
      for (let f = 1; f <= 6; f++) next[s + f] += v / 6;
    });
    d = next;
  }
  return d;
}

/** sample means of 15 batches on a control chart: μ = 50, σ of the mean = 1; only the 10th is outside μ ± 3σ */
const CTRL = [50.4, 49.1, 51.2, 50.8, 48.7, 49.9, 52.1, 50.3, 49.4, 53.8, 50.6, 48.9, 51.5, 49.7, 50.2];

const merkeziLimit: Lesson = {
  id: 'uni-merkezi-limit',
  goal: 'Örnek ortalamasının beklenen değerini ve standart hatasını hesaplayabilir, merkezî limit teoremini doğru ifade edip normal yaklaşımla olasılık kestirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Tek bir zarın her yüzü eşit olasılıklıdır: grafik düzdür. Ama $10$ zarın ortalamasına bakarsan değerler $3,5$ çevresinde toplanır ve çan biçimli bir eğri çıkar.\n\nBaşlangıç dağılımı ne olursa olsun bu çan neden hep ortaya çıkıyor?',
      viz: {
        t: 'plot',
        x: [0.5, 6.5],
        y: [0, 0.9],
        xLabel: 'ortalama',
        areas: bars([1, 2, 3, 4, 5, 6].map((k) => [k, 1 / 6, 'dim'] as [number, number, Tone]), 0.7),
        segs: diceSum(10)
          .map((v, k) => ({ a: [k / 10, 0] as [number, number], b: [k / 10, v * 10] as [number, number], tone: 'acc' as const }))
          .filter((_, k) => k >= 10),
        texts: [{ at: [1.6, 0.26], s: '1 zar', tone: 'dim' }, { at: [5.2, 0.7], s: '10 zarın ortalaması', tone: 'acc' }],
      },
    },
    {
      k: 'explain',
      text: '$X_1, \\dots, X_n$ bağımsız ve aynı dağılımlı, $E = \\mu$, $\\text{Var} = \\sigma^2$ olsun. **Örnek ortalaması** $\\bar{X} = \\frac{1}{n}\\sum X_i$.\n\nDoğrusallık: $E[\\bar{X}] = \\mu$. Bağımsızlık: $\\text{Var}(\\bar{X}) = \\frac{n\\sigma^2}{n^2} = \\frac{\\sigma^2}{n}$. $\\sigma/\\sqrt{n}$\'ye **standart hata** denir.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [0, 1.7],
        legend: 'tr',
        fns: [1, 4, 16].map((n, i) => ({ f: (x: number) => normPdf(x, 0, 1 / Math.sqrt(n)), label: `σ = 1, n = ${n}`, tone: (['dim', 'info', 'acc'] as const)[i] })),
      },
      rule: '$E[\\bar{X}] = \\mu$, $\\text{Var}(\\bar{X}) = \\sigma^2/n$; standart hata $\\sigma/\\sqrt{n}$.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle zar sayısı $n$\'yi artır. Çubuklar $n$ zarın ortalamasının tam dağılımı, kesikli çizgi aynı ortalama ve varyanslı normal eğri.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 10, step: 1, value: 2 },
        view: (n) => {
          const d = diceSum(n);
          const s = Math.sqrt(35 / 12 / n);
          const segs: { a: [number, number]; b: [number, number]; tone: 'acc' }[] = [];
          for (let k = n; k <= 6 * n; k++) segs.push({ a: [k / n, 0], b: [k / n, d[k] * n], tone: 'acc' });
          return { t: 'plot', x: [0.5, 6.5], y: [0, 1.4], segs, fns: [{ f: (x) => normPdf(x, 3.5, s), tone: 'info', dash: true }] };
        },
        caption: (n) => `$n = ${n}$: standart hata $\\sqrt{35/12} / \\sqrt{${n}} \\approx ${tex(Math.round(Math.sqrt(35 / 12 / n) * 100) / 100)}$.`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Tek zarın varyansı $\\tfrac{35}{12}$. $25$ zarın ortalamasının varyansı kaçtır?',
      options: ['$\\tfrac{35}{12}$', '$\\tfrac{7}{60}$', '$\\tfrac{875}{12}$', '$\\tfrac{7}{12}$', '$\\tfrac{35}{60}$'],
      answer: 1,
      why: '$\\frac{35/12}{25} = \\frac{35}{300} = \\frac{7}{60}$. $\\tfrac{875}{12}$, toplamın varyansıdır ($25$ ile çarpmak). $\\tfrac{7}{12}$, $\\sqrt{25} = 5$\'e bölmektir.',
    },
    {
      k: 'explain',
      text: '**Merkezî limit teoremi**: $\\sigma^2$ sonlu ise standartlaştırılmış ortalama\n\n$$Z_n = \\frac{\\bar{X} - \\mu}{\\sigma / \\sqrt{n}}$$\n\nbüyük $n$ için **standart normal** $N(0, 1)$ dağılıma yaklaşır: her $z$ için $P(Z_n \\le z) \\to \\Phi(z)$. ($\\Phi$: standart normalin dağılım fonksiyonu.)',
      viz: { t: 'plot', x: [-3.5, 3.5], y: [0, 0.45], xLabel: 'z', vlines: [1], fns: [{ f: phi, tone: 'acc' }], area: { f: phi, from: -3.5, to: 1, tone: 'acc' }, texts: [{ at: [-2.1, 0.3], s: 'Φ(1) ≈ 0,84', tone: 'acc' }] },
      rule: 'MLT: $\\frac{\\bar{X} - \\mu}{\\sigma/\\sqrt{n}}$ dağılımı $n \\to \\infty$ iken $N(0, 1)$\'e yaklaşır (sonlu varyans yeter).',
    },
    {
      k: 'example',
      text: 'İspat fikri: karakteristik fonksiyonlar.',
      lines: [
        '$\\varphi_X(t) = E[e^{itX}]$. Bağımsız toplamda bu fonksiyonlar çarpılır.',
        '$\\mu = 0$, $\\sigma = 1$ al. Taylor: $\\varphi(t) = 1 - \\frac{t^2}{2} + o(t^2)$.',
        '$Z_n = \\frac{1}{\\sqrt{n}}\\sum X_i$ için $\\varphi_{Z_n}(t) = \\varphi(t/\\sqrt{n})^n$',
        '$= \\left(1 - \\frac{t^2}{2n} + o(1/n)\\right)^n \\to e^{-t^2/2}$',
        '$e^{-t^2/2}$, standart normalin karakteristik fonksiyonudur.',
        'Lévy süreklilik teoremi: karakteristik fonksiyonlar yakınsarsa dağılımlar da yakınsar.',
      ],
    },
    {
      k: 'explain',
      text: 'Standart normalde sık kullanılan değerler:\n\n- $P(|Z| \\le 1) \\approx 0,68$\n- $P(|Z| \\le 1,96) \\approx 0,95$\n- $P(|Z| \\le 3) \\approx 0,997$\n\nÖrnek: $100$ hilesiz para atışında tura sayısı $\\mu = 50$, $\\sigma = 5$. $60$ ya da daha çok tura, $2\\sigma$ üstü: olasılığı yaklaşık $0,023$.',
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [0, 0.45],
        xLabel: 'z',
        fns: [{ f: phi, tone: 'acc' }],
        areas: [
          { f: phi, from: -1, to: 1, tone: 'acc' },
          { f: phi, from: -1.96, to: -1, tone: 'info' },
          { f: phi, from: 1, to: 1.96, tone: 'info' },
        ],
        texts: [{ at: [0, 0.15], s: '0,68' }, { at: [2.4, 0.2], s: '±1,96: 0,95', tone: 'info' }],
      },
      rule: 'Standart normal: $P(|Z| \\le 1) \\approx 0,68$, $P(|Z| \\le 1,96) \\approx 0,95$, $P(|Z| \\le 3) \\approx 0,997$.',
    },
    {
      k: 'input',
      text: 'Hilesiz bir para $400$ kez atılıyor. Tura sayısının standart sapması kaçtır?',
      answer: 10,
      hints: ['Tura sayısı binom: $n = 400$, $p = \\tfrac{1}{2}$.', '$\\text{Var} = np(1 - p)$'],
      solution: '$\\text{Var} = 400 \\cdot \\tfrac{1}{2} \\cdot \\tfrac{1}{2} = 100$; standart sapma $\\sqrt{100} = 10$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'MLT, **ortalamanın** (ya da toplamın) dağılımından söz eder. Tek tek gözlemler normalleşmez: $1000$ zar atsan da her zar düzgün dağılır.\n\nSonlu varyans şarttır. Cauchy dağılımında varyans yoktur; ortalama hiç daralmaz. "$n \\ge 30$ yeter" de yalnız kaba bir kuraldır.',
      viz: { t: 'plot', x: [0, 7], y: [0, 0.25], xLabel: 'tek zar', areas: bars([1, 2, 3, 4, 5, 6].map((k) => [k, 1 / 6] as [number, number]), 0.7), texts: [{ at: [3.5, 0.215], s: 'her zar düzgün: 1/6' }] },
    },
    {
      k: 'quiz',
      text: 'Merkezî limit teoremi ne söyler?',
      options: ['Büyük $n$ için verinin kendisi normal dağılır.', 'Büyük $n$ için örnek ortalaması tam olarak $\\mu$\'ye eşit olur.', 'Büyük $n$ için standartlaştırılmış örnek ortalamasının dağılımı $N(0, 1)$\'e yaklaşır.', 'Her dağılımın varyansı $n$ ile küçülür.', 'Yalnız normal dağılımdan gelen veriler için geçerlidir.'],
      answer: 2,
      why: 'Teorem dağılımın biçimi hakkındadır ve ortalamaya uygulanır. İkinci şık büyük sayılar yasasının yanlış bir okumasıdır: ortalama $\\mu$\'ye yaklaşır, eşit olmaz. Başlangıç dağılımının normal olması gerekmez.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1733 – 1810',
      who: 'Abraham de Moivre ve Pierre-Simon Laplace',
      text: 'De Moivre, çok sayıda para atışında tura sayısının dağılımının bir çan eğrisine yaklaştığını gösterdi. Laplace bu sonucu bağımsız değişkenlerin toplamlarına genelleştirdi.\n\nTeorem bugünkü genel ve kesin biçimine 20. yüzyılın başında Lyapunov ve Lindeberg ile kavuştu.',
      viz: {
        t: 'plot',
        x: [30, 70],
        y: [0, 0.09],
        xLabel: 'tura',
        hideNums: ['y'],
        areas: bars(Array.from({ length: 41 }, (_, i) => [30 + i, comb(100, 30 + i) / 2 ** 100] as [number, number]), 0.8),
        fns: [{ f: (x) => normPdf(x, 50, 5), tone: 'info', label: 'çan eğrisi' }],
        legend: 'tr',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ölçüm hataları birçok küçük etkinin toplamıdır; bu yüzden çoğu zaman normal dağılır.\n- Kalite kontrolde "$3\\sigma$" sınırının dışına düşen ürün ortalamaları alarm verir.\n- Seçim anketlerinin hata payı MLT ile hesaplanır.',
      viz: {
        t: 'plot',
        x: [0, 16],
        y: [45, 56],
        xLabel: 'parti',
        hlines: [47, 53],
        segs: CTRL.slice(1).map((v, i) => ({ a: [i + 1, CTRL[i]] as [number, number], b: [i + 2, v] as [number, number], tone: 'dim' as const })),
        pts: CTRL.map((v, i) => ({ x: i + 1, y: v, tone: Math.abs(v - 50) > 3 ? ('err' as const) : ('acc' as const) })),
        texts: [{ at: [13.5, 53.6], s: 'μ + 3σ' }, { at: [13.5, 46.4], s: 'μ − 3σ' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $E[\\bar{X}] = \\mu$, standart hata $\\sigma/\\sqrt{n}$.\n- MLT: $(\\bar{X} - \\mu)/(\\sigma/\\sqrt{n})$ yaklaşık $N(0, 1)$.\n- $68$, $95$, $99,7$ kuralı.\n\nKarıştırma: büyük sayılar yasası (ortalama $\\mu$\'ye yaklaşır) ile MLT (ortalamanın çevresindeki dağılım normale yaklaşır).',
    },
  ],
  gens: [
    // standard error
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 10);
        const se = r.int(1, 6);
        const sigma = se * k;
        return numQ({
          text: `Popülasyon standart sapması $\\sigma = ${sigma}$. $n = ${k * k}$ gözlemlik örnek ortalamasının standart hatası kaçtır?`,
          ans: se,
          wrong: [r6(sigma / (k * k)), sigma, r6((sigma * sigma) / (k * k)), se * 2],
          sol: [`$\\sigma / \\sqrt{n} = ${sigma} / \\sqrt{${k * k}} = ${sigma} / ${k} = ${se}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(2, 20);
        return fracQ({
          text: `$${n}$ hilesiz zarın ortalamasının varyansı kaçtır? (Tek zarın varyansı $\\tfrac{35}{12}$.)`,
          ans: [35, 12 * n],
          wrong: [[35 * n, 12], [35, 12], [35, 12 * n * n], [35, 6 * n]],
          sol: ['$\\text{Var}(\\bar{X}) = \\sigma^2 / n$', `$\\frac{35}{12 \\cdot ${n}} = ${fr(35, 12 * n)}$`],
        });
      }
      const sigma = r.pick([6, 8, 10, 12, 15, 20]);
      const e = r.pick([1, 2, 0.5]);
      const n = Math.ceil((sigma / e) ** 2);
      return numQ({
        text: `$\\sigma = ${sigma}$. Örnek ortalamasının standart hatasının en çok $${tex(e)}$ olması için en az kaç gözlem gerekir?`,
        ans: n,
        wrong: [Math.ceil(sigma / e), Math.ceil((sigma / e) ** 2 / 2), 2 * n, n + Math.ceil(sigma / e)],
        sol: [`$\\frac{${sigma}}{\\sqrt{n}} \\le ${tex(e)}$`, `$\\sqrt{n} \\ge ${tex(sigma / e)}$, yani $n \\ge ${tex((sigma / e) ** 2)}$`, `$n = ${n}$`],
      });
    },
    // z scores with the normal approximation
    (r, lv) => {
      if (lv === 3) {
        const z = r.nz(-3, 3);
        const s = 1470 + 35 * z;
        return numQ({
          text: `$420$ hilesiz zar atılıyor. Toplam $${s}$ çıktı. Bu toplamın standartlaştırılmış değeri $z = \\frac{S - E[S]}{\\sigma_S}$ kaçtır?`,
          ans: z,
          positive: false,
          wrong: [-z, z * 35, r6((s - 1470) / 1225), r6((s - 1470) / Math.sqrt(420))],
          sol: ['$E[S] = 420 \\cdot 3,5 = 1470$', '$\\text{Var}(S) = 420 \\cdot \\frac{35}{12} = 1225$, $\\sigma_S = 35$', `$z = \\frac{${s} - 1470}{35} = ${z}$`],
        });
      }
      const [n, sd] = r.pick([[100, 5], [400, 10], [64, 4], [900, 15], [36, 3], [256, 8]] as const);
      const z = lv === 1 ? r.nz(-3, 3) : r.pick([-2.4, -1.6, -1.2, 1.2, 1.6, 2.2, 2.6, -0.8]);
      const k = n / 2 + z * sd;
      return numQ({
        text: `Hilesiz bir para $${n}$ kez atılıyor ve $${tex(k)}$ tura geliyor. Tura sayısının standartlaştırılmış değeri $z$ kaçtır?`,
        ans: z,
        positive: false,
        wrong: [-z, r6((k - n / 2) / (sd * sd)), r6((k - n / 2) / n), r6(z * sd)],
        sol: [`$\\mu = np = ${n / 2}$, $\\sigma = \\sqrt{${n} \\cdot \\tfrac{1}{4}} = ${sd}$`, `$z = \\frac{${tex(k)} - ${n / 2}}{${sd}} = ${tex(z)}$`],
      });
    },
    // the 68–95–99.7 rule
    (r, lv) => {
      const mu = r.int(20, 80);
      const se = r.int(1, 5);
      const OPTS = ['$0,68$', '$0,95$', '$0,997$', '$0,16$', '$0,025$', '$0,5$', '$0,34$', '$0,0015$'];
      let text: string;
      let right: string;
      if (lv < 3) {
        const k = r.pick(lv === 1 ? [1, 2] : [1, 2, 3]);
        const kk = k === 2 ? 1.96 : k;
        right = ['$0,68$', '$0,95$', '$0,997$'][k - 1];
        text = `Bir örnek ortalaması yaklaşık normal; $\\mu = ${mu}$, standart hata $${se}$. $${tex(r6(mu - kk * se))} \\le \\bar{X} \\le ${tex(r6(mu + kk * se))}$ olasılığı yaklaşık kaçtır?`;
      } else {
        const k = r.pick([1, 2]);
        const up = r.bool();
        const kk = k === 2 ? 1.96 : 1;
        right = k === 1 ? '$0,16$' : '$0,025$';
        text = `Bir örnek ortalaması yaklaşık normal; $\\mu = ${mu}$, standart hata $${se}$. $\\bar{X} ${up ? '>' : '<'} ${tex(r6(up ? mu + kk * se : mu - kk * se))}$ olasılığı yaklaşık kaçtır?`;
      }
      return mcq({
        text,
        right,
        wrong: four(right, r.shuffle(OPTS)),
        sol: ['Sınırları standart hata cinsinden yaz: $z = (x - \\mu) / \\text{SH}$.', 'Kullan: $P(|Z| \\le 1) \\approx 0,68$, $P(|Z| \\le 1,96) \\approx 0,95$, $P(|Z| \\le 3) \\approx 0,997$.', lv === 3 ? `Tek kuyruk, iki kuyruğun yarısıdır: yanıt ${right}.` : `Yanıt: ${right}.`],
      });
    },
  ],
};


// ---------------------------------------------------------------- Güven aralığı
/** 20 fixed standard normal draws for the interval picture; only the 4th falls outside ±1,96 */
const ZS = [0.3, -1.1, 0.8, 2.2, -0.4, 1.5, -0.9, 0.1, -1.7, 0.6, -0.2, 1.2, -0.6, 0.9, -1.3, 0.4, 1.8, -0.7, 0.0, -1.5];
const ZL: [string, number][] = [['%90', 1.645], ['%95', 1.96], ['%99', 2.576]];
/** the 20 intervals x̄ ± 1,96·σ/√n around μ = 50 with σ = 10 */
const ciPlot = (n: number): Plot => {
  const se = 10 / Math.sqrt(n);
  return {
    t: 'plot',
    x: [35, 65],
    y: [0, 21],
    hideNums: ['y'],
    vlines: [50],
    segs: ZS.map((z, i) => ({ a: [50 + z * se - 1.96 * se, i + 1] as [number, number], b: [50 + z * se + 1.96 * se, i + 1] as [number, number], tone: Math.abs(z) > 1.96 ? ('err' as const) : ('ok' as const) })),
  };
};
/** t values for a 95 % interval, by degrees of freedom 1–30 */
const T975 = [0, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042];

const guvenAraligi: Lesson = {
  id: 'uni-guven-araligi',
  goal: 'Bilinen varyansla ortalama ve oran için güven aralığı kurabilir, gerekli örneklem büyüklüğünü hesaplayabilir ve güven düzeyini doğru yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir fabrikada $36$ çikolata tartıyorsun; ortalama $49,2$ gram. Bütün üretimin ortalaması tam $49,2$ mi? Neredeyse kesinlikle değil.\n\nTek bir sayı yerine "gerçek ortalama büyük olasılıkla şu aralıkta" demek daha dürüst olur. Peki aralık ne kadar geniş olmalı?',
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [0, 0.48],
        xLabel: 'x̄',
        hideNums: ['x', 'y'],
        vlines: [0],
        fns: [{ f: phi, tone: 'dim', label: 'olası x̄ değerleri' }],
        legend: 'tr',
        texts: [{ at: [-0.75, 0.2], s: 'μ = ?', tone: 'warn' }],
        pts: [{ x: 0.8, y: 0, label: '49,2', tone: 'acc' }],
      },
    },
    {
      k: 'explain',
      text: 'MLT\'ye göre $\\frac{\\bar{X} - \\mu}{\\sigma/\\sqrt{n}}$ yaklaşık $N(0, 1)$ ve $P(|Z| \\le 1,96) = 0,95$. Eşitsizliği $\\mu$ için çözersen\n\n$$\\bar{X} \\pm 1,96 \\frac{\\sigma}{\\sqrt{n}}$$\n\nçıkar. Bu, $\\mu$ için **%95 güven aralığı**dır. $1,96 \\sigma/\\sqrt{n}$\'ye **hata payı** denir.',
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [0, 0.45],
        xLabel: 'z',
        vlines: [-1.96, 1.96],
        fns: [{ f: phi, tone: 'acc' }],
        areas: [
          { f: phi, from: -1.96, to: 1.96, tone: 'acc' },
          { f: phi, from: -3.5, to: -1.96, tone: 'warn' },
          { f: phi, from: 1.96, to: 3.5, tone: 'warn' },
        ],
        texts: [{ at: [0, 0.15], s: '0,95' }, { at: [-2.7, 0.07], s: '0,025', tone: 'warn' }, { at: [2.7, 0.07], s: '0,025', tone: 'warn' }],
      },
      rule: '$\\mu$ için güven aralığı ($\\sigma$ biliniyor): $\\bar{x} \\pm z \\frac{\\sigma}{\\sqrt{n}}$; $z = 1,645$ (%90), $1,96$ (%95), $2,576$ (%99).',
    },
    {
      k: 'explain',
      text: 'Gerçek ortalama $\\mu = 50$ (dikey çizgi), $\\sigma = 10$. Aynı yöntemle $20$ ayrı örnekten $20$ aralık kuruldu. Sürgüyle $n$\'yi değiştir: aralıklar daralır ama $\\mu$\'yü kaçıran aralık sayısı değişmez.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 9, max: 100, step: 1, value: 16 },
        view: ciPlot,
        caption: (n) => `$n = ${n}$: hata payı $1,96 \\cdot 10 / \\sqrt{${n}} \\approx ${tex(Math.round((19.6 / Math.sqrt(n)) * 100) / 100)}$. $20$ aralıktan $19$ tanesi $\\mu$\'yü içeriyor.`,
      },
    },
    {
      k: 'quiz',
      text: '$\\sigma = 12$, $n = 36$, $\\bar{x} = 49,2$. $\\mu$ için %95 güven aralığı hangisidir?',
      options: ['$[47,24;\\ 51,16]$', '$[25,68;\\ 72,72]$', '$[48,87;\\ 49,53]$', '$[47,2;\\ 51,2]$', '$[45,28;\\ 53,12]$'],
      answer: 4,
      why: 'Standart hata $12/\\sqrt{36} = 2$, hata payı $1,96 \\cdot 2 = 3,92$: $49,2 \\pm 3,92 = [45,28;\\ 53,12]$. $[25,68;\\ 72,72]$, $\\sqrt{n}$\'ye bölmeyi unutmaktır; $[47,24;\\ 51,16]$, standart hatayı $1$ almaktır.',
    },
    {
      k: 'example',
      text: 'Oran için güven aralığı: $400$ kişilik bir ankette $160$ kişi "evet" diyor.',
      lines: [
        'Örnek oranı $\\hat{p} = 160/400 = 0,4$',
        'Her yanıt bir Bernoulli değişkeni: $\\sigma^2 = p(1 - p)$, $p$ yerine $\\hat{p}$ konur.',
        'Standart hata $\\sqrt{\\frac{0,4 \\cdot 0,6}{400}} = \\sqrt{0,0006} \\approx 0,0245$',
        'Hata payı $1,96 \\cdot 0,0245 \\approx 0,048$',
        '%95 güven aralığı: $0,4 \\pm 0,048$, yani $[0,352;\\ 0,448]$',
      ],
    },
    {
      k: 'explain',
      text: '$\\sigma$ bilinmiyorsa onun yerine örnek standart sapması $s$ konur. Küçük $n$\'de bu ek belirsizlik yüzünden $z$ yerine daha büyük bir **$t$ değeri** ($n - 1$ serbestlik dereceli) kullanılır. $n$ büyüdükçe $t$ değeri $z$\'ye yaklaşır.',
      viz: {
        t: 'dyn',
        param: { label: 'Serbestlik derecesi', min: 1, max: 30, step: 1, value: 1 },
        view: (v) => ({ t: 'plot', x: [-4, 4], y: [0, 0.42], legend: 'tr', fns: [{ f: phi, label: 'N(0, 1)', tone: 'info', dash: true }, { f: (x) => tPdf(x, v), label: 't', tone: 'acc' }] }),
        caption: (v) => `$${v}$ serbestlik: %95 için $t \\approx ${tex(T975[v])}$, $z = 1,96$.`,
        play: true,
      },
      rule: 'Oran için: $\\hat{p} \\pm z\\sqrt{\\hat{p}(1 - \\hat{p})/n}$. $\\sigma$ bilinmiyorsa $s$ ve $t_{n-1}$ değeri kullanılır.',
    },
    {
      k: 'input',
      text: '$\\sigma = 10$. %95 güvenle hata payının en çok $2$ olması için en az kaç gözlem gerekir?',
      answer: 97,
      hints: ['$1,96 \\cdot 10 / \\sqrt{n} \\le 2$ olmalı.', '$\\sqrt{n} \\ge 9,8$, yani $n \\ge 96,04$.'],
      solution: '$\\sqrt{n} \\ge 1,96 \\cdot 10 / 2 = 9,8$, $n \\ge 96,04$. Tam sayı olmalı: $n = 97$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Kurulan **bir** aralık için "$\\mu$ bu aralıkta %95 olasılıkla" demek yanlıştır: $\\mu$ sabit bir sayıdır, aralık ya onu içerir ya içermez.\n\n%95, **yöntemin** başarı oranıdır: aynı yolla kurulan aralıkların uzun vadede %95\'i $\\mu$\'yü içerir. Tahtada $20$ aralıktan $19$\'u gibi.',
      viz: ciPlot(25),
    },
    {
      k: 'quiz',
      text: 'Bir çalışmada $\\mu$ için %95 güven aralığı $[12;\\ 18]$ bulundu. Hangi yorum doğrudur?',
      options: ['$\\mu$, %95 olasılıkla $12$ ile $18$ arasındadır.', 'Verilerin %95\'i $12$ ile $18$ arasındadır.', 'Bu yöntemle kurulan aralıkların uzun vadede %95\'i $\\mu$\'yü içerir.', 'Örnek ortalaması %95 olasılıkla $15$\'tir.', 'Çalışma tekrarlanırsa örnek ortalaması %95 olasılıkla bu aralığa düşer.'],
      answer: 2,
      why: 'Güven düzeyi yöntemin özelliğidir. İlk şık en yaygın yanlış okumadır. Aralık verilerin dağılımı hakkında değil, ortalama hakkındadır. Son şık da yanlıştır: yeni ortalama başka bir aralığın merkezidir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1908 – 1937',
      who: 'William Gosset ve Jerzy Neyman',
      text: 'Dublin\'deki Guinness bira fabrikasında çalışan Gosset, küçük örneklerle çalışırken $t$ dağılımını buldu ve 1908\'de "Student" takma adıyla yayımladı.\n\nNeyman 1937\'de güven aralığı kavramını bugünkü kesin biçimiyle tanımladı ve %95\'in yöntemin özelliği olduğunu vurguladı.',
      viz: { t: 'plot', x: [-4, 4], y: [0, 0.42], legend: 'tr', fns: [{ f: phi, label: 'normal', tone: 'info', dash: true }, { f: (x) => tPdf(x, 3), label: 'Student t (3)', tone: 'acc' }] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Seçim anketlerinde verilen "hata payı ± 3 puan", %95 güven aralığının yarı genişliğidir.\n- İlaç denemelerinde etkinin güven aralığı, etkinin ne kadar büyük olabileceğini gösterir.\n- Üretimde parçaların ortalama ölçüsü güven aralığıyla izlenir.',
      viz: { t: 'numline', min: 38, max: 52, step: 1, labelEvery: 2, ranges: [{ from: 42, to: 48, tone: 'acc' }], marks: [{ x: 45, label: '%45 ± 3', tone: 'acc' }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Aralık: $\\bar{x} \\pm z\\,\\sigma/\\sqrt{n}$; oran: $\\hat{p} \\pm z\\sqrt{\\hat{p}(1 - \\hat{p})/n}$.\n- Genişlik $1/\\sqrt{n}$ ile küçülür: yarıya indirmek için $4$ kat veri gerekir.\n- Güven düzeyi yükselirse aralık genişler.\n\nKarıştırma: %95 yöntemin başarı oranıdır; tek bir aralık için olasılık değildir.',
      viz: {
        t: 'plot',
        x: [42, 58],
        y: [0, 4],
        hideNums: ['y'],
        xLabel: 'x̄ = 50',
        vlines: [50],
        segs: ZL.map(([, z], i) => ({ a: [50 - 2 * z, 3 - i] as [number, number], b: [50 + 2 * z, 3 - i] as [number, number], tone: (['info', 'acc', 'vio'] as const)[i] })),
        texts: ZL.map(([lab], i) => ({ at: [43.4, 3 - i] as [number, number], s: lab })),
      },
    },
  ],
  gens: [
    // interval for a mean
    (r, lv) => {
      if (lv < 3) {
        const k = r.int(3, 10);
        const se = r.int(1, 5);
        const sigma = se * k;
        const xb = r.int(20, 120) + r.pick([0, 0.5]);
        const [lab, z] = lv === 1 ? ZL[1] : r.pick(ZL);
        const e = r6(z * se);
        const up = lv === 1;
        const ans = r6(up ? xb + e : xb - e);
        return numQ({
          text: `$\\sigma = ${sigma}$, $n = ${k * k}$, $\\bar{x} = ${tex(xb)}$. $\\mu$ için ${lab} güven aralığının ${up ? 'üst' : 'alt'} sınırı kaçtır?`,
          ans,
          wrong: [r6(up ? xb + se : xb - se), r6(up ? xb + z * sigma : xb - z * sigma), r6(up ? xb - e : xb + e), ...ZL.filter((t) => t[1] !== z).map((t) => r6(up ? xb + t[1] * se : xb - t[1] * se))],
          sol: [`Standart hata $${sigma} / \\sqrt{${k * k}} = ${se}$`, `Hata payı $${tex(z)} \\cdot ${se} = ${tex(e)}$`, `$${tex(xb)} ${up ? '+' : '-'} ${tex(e)} = ${tex(ans)}$`],
        });
      }
      const sigma = r.int(4, 25);
      const e = r.pick([1, 2, 2.5, 0.5]);
      const [lab, z] = r.pick(ZL);
      const x = (z * sigma) / e;
      const n = Math.ceil(r6(x * x));
      return numQ({
        text: `$\\sigma = ${sigma}$. ${lab} güvenle hata payının en çok $${tex(e)}$ olması için en az kaç gözlem gerekir?`,
        ans: n,
        wrong: [Math.ceil(x), Math.ceil((sigma / e) ** 2), Math.floor(r6(x * x)) === n ? n - 1 : Math.floor(r6(x * x)), 2 * n],
        sol: [`$${tex(z)} \\cdot \\frac{${sigma}}{\\sqrt{n}} \\le ${tex(e)}$ ise $\\sqrt{n} \\ge ${tex(r6(x))}$`, `$n \\ge ${tex(r4(x * x))}$`, `En küçük tam sayı: $n = ${n}$`],
      });
    },
    // interval for a proportion
    (r, lv) => {
      if (lv < 3) {
        const [ph, n, se] = r.pick([[0.5, 100, 0.05], [0.2, 100, 0.04], [0.1, 100, 0.03], [0.5, 400, 0.025], [0.2, 400, 0.02], [0.1, 900, 0.01], [0.5, 2500, 0.01], [0.2, 1600, 0.01], [0.1, 400, 0.015], [0.8, 100, 0.04], [0.9, 100, 0.03], [0.8, 400, 0.02], [0.9, 900, 0.01]] as const);
        const yes = Math.round(ph * n);
        if (lv === 1)
          return numQ({
            text: `$${n}$ kişilik bir ankette $${yes}$ kişi "evet" diyor. Örnek oranının standart hatası $\\sqrt{\\hat{p}(1 - \\hat{p})/n}$ kaçtır?`,
            ans: se,
            wrong: [r6((ph * (1 - ph)) / n), r6(Math.sqrt(ph / n)), r6(se * 1.96), r6(Math.sqrt(ph * (1 - ph)) / n)],
            sol: [`$\\hat{p} = ${yes} / ${n} = ${tex(ph)}$`, `$\\sqrt{\\frac{${tex(ph)} \\cdot ${tex(r6(1 - ph))}}{${n}}} = ${tex(se)}$`],
          });
        const ans = r6(ph + 1.96 * se);
        return numQ({
          text: `$${n}$ kişilik bir ankette $${yes}$ kişi "evet" diyor. Gerçek oran için %95 güven aralığının üst sınırı kaçtır?`,
          ans,
          wrong: [r6(ph + se), r6(ph - 1.96 * se), r6(ph + 1.96 * r6((ph * (1 - ph)) / n)), r6(ph + 2.576 * se)],
          sol: [`$\\hat{p} = ${tex(ph)}$, standart hata $\\sqrt{${tex(ph)} \\cdot ${tex(r6(1 - ph))} / ${n}} = ${tex(se)}$`, `Hata payı $1,96 \\cdot ${tex(se)} = ${tex(r6(1.96 * se))}$`, `Üst sınır $${tex(ph)} + ${tex(r6(1.96 * se))} = ${tex(ans)}$`],
        });
      }
      const ph = r.pick([0.5, 0.2, 0.1, 0.3]);
      const e = r.pick([0.01, 0.02, 0.03, 0.04, 0.05]);
      const x = (1.96 * 1.96 * ph * (1 - ph)) / (e * e);
      const n = Math.ceil(r6(x));
      return numQ({
        text: `Bir oranın yaklaşık $${tex(ph)}$ olduğu tahmin ediliyor. %95 güvenle hata payının en çok $${tex(e)}$ olması için en az kaç kişiye sorulmalı?`,
        ans: n,
        wrong: [Math.ceil(r6((ph * (1 - ph)) / (e * e))), Math.ceil(r6((1.96 * ph * (1 - ph)) / (e * e))), Math.ceil(r6((1.96 * 1.96 * 0.25) / (e * e))), Math.ceil(r6(1.96 / e))],
        sol: [`$1,96\\sqrt{\\frac{${tex(ph)} \\cdot ${tex(r6(1 - ph))}}{n}} \\le ${tex(e)}$`, `$n \\ge \\frac{1,96^2 \\cdot ${tex(r6(ph * (1 - ph)))}}{${tex(r6(e * e))}} \\approx ${tex(r4(x))}$`, `$n = ${n}$`],
      });
    },
    // how the width changes
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 4);
        const w = r.int(2, 12) * k;
        return numQ({
          text: `Bir güven aralığının genişliği $${w}$. Diğer her şey aynı kalıp örneklem büyüklüğü $${k * k}$ katına çıkarılırsa yeni genişlik ne olur?`,
          ans: w / k,
          wrong: [r6(w / (k * k)), w * k, w, r6(w / 2)],
          sol: ['Genişlik $1/\\sqrt{n}$ ile orantılıdır.', `$${w} / \\sqrt{${k * k}} = ${w} / ${k} = ${tex(w / k)}$`],
        });
      }
      if (lv === 2) {
        const [a, b] = r.pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [4, 5], [5, 4], [3, 5], [5, 3]] as const);
        const w = r.int(1, 6) * a;
        const n1 = r.pick([1, 4, 9]) * a * a;
        const n2 = (n1 / (a * a)) * b * b;
        const ans = r6((w * a) / b);
        return numQ({
          text: `$n = ${n1}$ gözlemle kurulan bir %95 güven aralığının genişliği $${w}$. Aynı $\\sigma$ ile $n = ${n2}$ gözlem kullanılsaydı genişlik ne olurdu?`,
          ans,
          wrong: [r6((w * n1) / n2), r6((w * b) / a), r6((w * a * a) / (b * b)), w],
          sol: [`Genişlik $\\propto 1/\\sqrt{n}$: $${w} \\cdot \\sqrt{${n1} / ${n2}}$`, `$= ${w} \\cdot ${fr(a, b)} = ${tex(ans)}$`],
        });
      }
      const c = r.int(1, 9);
      const w = r6(1.96 * c * 2);
      const [lab, z] = r.pick([ZL[0], ZL[2]]);
      const ans = r6(z * c * 2);
      return numQ({
        text: `Bir %95 güven aralığının genişliği $${tex(w)}$. Aynı veriyle ${lab} güven aralığı kurulursa genişliği ne olur? ($z_{\\%95} = 1,96$, $z_{\\%90} = 1,645$, $z_{\\%99} = 2,576$)`,
        ans,
        wrong: [w, r6((w * 1.96) / z), r6(w + (z - 1.96)), r6(z * c)],
        sol: [`Genişlik $= 2z\\sigma/\\sqrt{n}$, yani $z$ ile orantılı.`, `$2\\sigma/\\sqrt{n} = ${tex(w)} / 1,96 = ${2 * c}$`, `Yeni genişlik $${tex(z)} \\cdot ${2 * c} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Hipotez testi
const PZ = [1, 1.28, 1.5, 1.645, 1.8, 1.96, 2, 2.2, 2.33, 2.5, 2.576, 3];
const phi4 = (z: number) => r4(Phi(z));

const hipotezTesti: Lesson = {
  id: 'uni-hipotez-testi',
  goal: 'Sıfır ve alternatif hipotezi kurabilir, $z$ test istatistiğini ve $p$ değerini hesaplayabilir, $p$ değerini doğru yorumlayıp karar verebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir para $100$ kez atılıyor ve $61$ tura geliyor. Para hileli mi, yoksa bu sadece şans mı?\n\nKesin yanıt yok: hilesiz para da $61$ tura verebilir. Ama "hilesiz olsaydı bu sonuç ne kadar şaşırtıcı olurdu?" sorusu hesaplanabilir.\n\nTahtada hilesiz paranın $100$ atışta tura sayısı dağılımı.',
      viz: {
        t: 'plot',
        x: [30, 70],
        y: [0, 0.09],
        xLabel: 'tura',
        hideNums: ['y'],
        vlines: [61],
        areas: bars(Array.from({ length: 41 }, (_, i) => [30 + i, comb(100, 30 + i) / 2 ** 100, 30 + i >= 61 ? 'warn' : 'acc'] as [number, number, Tone])),
        texts: [{ at: [64.5, 0.03], s: '≥ 61', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '**Sıfır hipotezi** $H_0$: "etki yok" iddiası, ör. $p = 0,5$. **Alternatif** $H_1$: ör. $p \\ne 0,5$.\n\n$H_0$ doğru varsayılıp bir **test istatistiği** hesaplanır:\n\n$$z = \\frac{\\bar{x} - \\mu_0}{\\sigma/\\sqrt{n}}$$\n\n$H_0$ altında $z$ yaklaşık $N(0, 1)$ dağılır.',
      viz: { t: 'plot', x: [-4, 4], y: [0, 0.45], xLabel: 'z', fns: [{ f: phi, label: 'H₀ altında N(0, 1)', tone: 'acc' }], legend: 'tr', pts: [{ x: 2.2, y: 0, label: 'para: z = 2,2', tone: 'warn' }] },
      rule: 'Test istatistiği: $z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}$; $H_0$ altında yaklaşık $N(0, 1)$.',
    },
    {
      k: 'explain',
      text: '**$p$ değeri**: $H_0$ doğruysa, gözlenen kadar ya da daha uç bir sonuç görme olasılığı. Sürgüyle $z$\'yi değiştir: boyalı alan tek yönlü $p$ değeridir.',
      rule: '$p$ değeri $= P_{H_0}(\\text{en az gözlenen kadar uç sonuç})$. Çift yönlü: $2(1 - \\Phi(|z|))$. $p < \\alpha$ ise $H_0$ reddedilir.',
      viz: {
        t: 'dyn',
        param: { label: 'z', min: 0, max: 3.5, step: 0.1, value: 2.2 },
        view: (z) => ({ t: 'plot', x: [-4, 4], y: [0, 0.45], fns: [{ f: (x) => normPdf(x, 0, 1), tone: 'acc' }], area: { f: (x) => normPdf(x, 0, 1), from: z, to: 4, tone: 'warn' }, vlines: [z] }),
        caption: (z) => `Tek yönlü $p = 1 - \\Phi(${tex(z)}) \\approx ${tex(r4(1 - Phi(z)))}$; çift yönlü $p \\approx ${tex(r4(2 * (1 - Phi(z))))}$.`,
      },
    },
    {
      k: 'example',
      text: 'Para örneği: $100$ atışta $61$ tura. $H_0$: $p = 0,5$; $H_1$: $p \\ne 0,5$; $\\alpha = 0,05$.',
      lines: [
        '$H_0$ altında tura sayısı: ortalama $50$, standart sapma $\\sqrt{100 \\cdot 0,25} = 5$',
        '$z = \\frac{61 - 50}{5} = 2,2$',
        '$\\Phi(2,2) \\approx 0,9861$; çift yönlü $p = 2(1 - 0,9861) = 0,0278$',
        '$0,0278 < 0,05$: $H_0$ reddedilir.',
        'Yorum: para hilesiz olsaydı bu kadar uç bir sonuç yaklaşık $36$ denemede bir görülürdü.',
      ],
    },
    {
      k: 'quiz',
      text: 'Bir testte $p$ değeri $0,03$ çıktı. Hangi yorum doğrudur?',
      options: ['$H_0$\'ın doğru olma olasılığı $0,03$\'tür.', '$H_1$\'in doğru olma olasılığı $0,97$\'dir.', '$H_0$ doğru olsaydı, en az bu kadar uç bir sonuç $0,03$ olasılıkla görülürdü.', 'Sonucun şans eseri olma olasılığı $0,03$\'tür.', 'Etki büyüktür ve önemlidir.'],
      answer: 2,
      why: '$p$ değeri $H_0$ varsayılarak hesaplanan bir olasılıktır; $H_0$\'ın kendisinin olasılığı değildir. "Şans eseri olma olasılığı" da aynı yanlıştır. Küçük $p$, etkinin büyük olduğunu da söylemez.',
    },
    {
      k: 'explain',
      text: 'İki tür hata vardır:\n\n- **I. tür hata**: $H_0$ doğruyken reddetmek. Olasılığı $\\alpha$, önceden seçilir (ör. $0,05$).\n- **II. tür hata**: $H_0$ yanlışken reddetmemek. Olasılığı $\\beta$; $1 - \\beta$ testin **gücü**dür.\n\n$n$ büyürse, aynı $\\alpha$ ile güç artar.',
      viz: {
        t: 'dyn',
        param: { label: 'Örnek büyüklüğü $n$', min: 4, max: 36, step: 1, value: 9 },
        view: (n) => {
          const se = 1 / Math.sqrt(n);
          const c = 1.645 * se;
          const h0 = (x: number) => normPdf(x, 0, se);
          const h1 = (x: number) => normPdf(x, 0.5, se);
          return {
            t: 'plot',
            x: [-1.2, 1.7],
            y: [0, 2.5],
            xLabel: 'x̄ − μ₀ (σ birimi)',
            hideNums: ['y'],
            vlines: [c],
            legend: 'tl',
            fns: [{ f: h0, label: 'H₀: μ₀', tone: 'acc' }, { f: h1, label: 'gerçek: μ₀ + 0,5σ', tone: 'info' }],
            areas: [
              { f: h1, from: c, to: 1.7, tone: 'ok' },
              { f: h0, from: c, to: 1.7, tone: 'err' },
            ],
          };
        },
        caption: (n) => `$n = ${n}$: kırmızı $\\alpha = 0,05$, yeşil güç $\\approx ${tex(r2(1 - Phi(1.645 - 0.5 * Math.sqrt(n))))}$`,
      },
      rule: 'I. tür hata: $H_0$ doğruyken reddetme ($\\alpha$). II. tür hata: $H_0$ yanlışken reddetmeme ($\\beta$). Güç $= 1 - \\beta$.',
    },
    {
      k: 'input',
      text: '$H_0$: $\\mu = 100$, $\\sigma = 15$, $n = 25$. Örnek ortalaması $\\bar{x} = 106$. Test istatistiği $z$ kaçtır?',
      answer: 2,
      hints: ['Standart hata $\\sigma / \\sqrt{n}$.', '$15 / 5 = 3$'],
      solution: '$z = \\frac{106 - 100}{15/\\sqrt{25}} = \\frac{6}{3} = 2$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"$H_0$ reddedilmedi", "$H_0$ doğru" demek değildir; yalnız yeterli kanıt olmadığını söyler.\n\nÇok sayıda test yaparsan bazıları şans eseri anlamlı çıkar: $20$ bağımsız testte, hepsinde $H_0$ doğru olsa bile, en az bir yanlış red olasılığı $1 - 0,95^{20} \\approx 0,64$.',
      viz: {
        t: 'dyn',
        param: { label: 'Test sayısı $k$', min: 1, max: 40, step: 1, value: 1 },
        view: (k) => ({ t: 'plot', x: [0, 40], y: [0, 1], xLabel: 'k', fns: [{ f: (x) => 1 - 0.95 ** x, tone: 'dim', dash: true }], pts: [{ x: k, y: 1 - 0.95 ** k, tone: 'err' }] }),
        caption: (k) => `$${k}$ test: en az bir yanlış red $1 - 0,95^{${k}} \\approx ${tex(r2(1 - 0.95 ** k))}$.`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: '$\\alpha = 0,05$ ile çift yönlü test yapılıyor ve $z = 1,8$ bulunuyor. Karar nedir?',
      options: ['$H_0$ reddedilir, çünkü $1,8 > 0,05$.', '$H_0$ reddedilmez, çünkü $|z| < 1,96$.', '$H_0$ doğrudur.', '$H_1$ reddedilir ve $H_0$ kanıtlanır.', '$H_0$ reddedilir, çünkü $z > 1,645$.'],
      answer: 1,
      why: 'Çift yönlü testte sınır $1,96$\'dır; $p = 2(1 - \\Phi(1,8)) \\approx 0,072 > 0,05$. $1,645$ tek yönlü sınırdır. Reddedilmemek $H_0$\'ı kanıtlamaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1925 – 1933',
      who: 'Ronald Fisher, Jerzy Neyman ve Egon Pearson',
      text: 'Fisher 1925\'te yazdığı kitapla $p$ değerini ve $0,05$ eşiğini yaygınlaştırdı. Neyman ile Egon Pearson 1933\'te testi iki hipotez arasında bir karar olarak kurdular; I. ve II. tür hata kavramları buradan gelir.\n\nİki yaklaşım arasındaki tartışma yıllarca sürdü.',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [0, 0.45],
        xLabel: 'z',
        vlines: [-1.96, 1.96],
        fns: [{ f: phi, tone: 'acc' }],
        areas: [
          { f: phi, from: -4, to: -1.96, tone: 'err' },
          { f: phi, from: 1.96, to: 4, tone: 'err' },
        ],
        texts: [{ at: [0, 0.06], s: 'α = 0,05: iki kuyruk', tone: 'err' }],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İlaç onayında yeni ilacın plasebodan daha etkili olduğu hipotez testiyle gösterilir.\n- Web sitelerinde iki tasarımın tıklanma oranları A/B testleriyle karşılaştırılır.\n- Parçacık fiziğinde bir keşif için çok küçük bir $p$ değeri ("$5\\sigma$") istenir.',
      viz: { t: 'plot', x: [-6, 6], y: [0, 0.45], xLabel: 'z', vlines: [5], fns: [{ f: phi, tone: 'acc' }], texts: [{ at: [3.4, 0.2], s: '5σ: p ≈ 0,0000003', tone: 'warn' }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $H_0$ altında test istatistiği: $z = (\\bar{x} - \\mu_0)/(\\sigma/\\sqrt{n})$.\n- $p$ değeri: $H_0$ doğruysa bu kadar uç sonuç olasılığı; $p < \\alpha$ ise red.\n- I. tür hata $\\alpha$, II. tür hata $\\beta$.\n\nKarıştırma: $p$ değeri $H_0$\'ın doğru olma olasılığı değildir.',
      viz: {
        t: 'table',
        head: ['', '$H_0$ reddedilir', '$H_0$ reddedilmez'],
        rows: [
          ['$H_0$ doğru', { s: 'I. tür ($\\alpha$)', tone: 'err' }, { s: 'doğru karar', tone: 'ok' }],
          ['$H_0$ yanlış', { s: 'doğru karar', tone: 'ok' }, { s: 'II. tür ($\\beta$)', tone: 'err' }],
        ],
      },
    },
  ],
  gens: [
    // the test statistic
    (r, lv) => {
      if (lv < 3) {
        const k = r.int(2, 10);
        const se = r.int(1, 5);
        const mu0 = r.int(20, 200);
        const z = lv === 1 ? r.nz(-3, 3) : r.pick([-2.4, -1.6, -1.2, -0.8, 0.6, 1.4, 1.8, 2.2, 2.6]);
        const xb = r6(mu0 + z * se);
        return numQ({
          text: `$H_0$: $\\mu = ${mu0}$. $\\sigma = ${se * k}$, $n = ${k * k}$, $\\bar{x} = ${tex(xb)}$. Test istatistiği $z$ kaçtır?`,
          ans: z,
          positive: false,
          wrong: [-z, r6((xb - mu0) / (se * k)), r6((xb - mu0) / (k * k)), r6(z * k)],
          sol: [`Standart hata $${se * k} / ${k} = ${se}$`, `$z = \\frac{${tex(xb)} - ${mu0}}{${se}} = ${tex(z)}$`],
        });
      }
      const [p0, n, se] = r.pick([[0.5, 100, 0.05], [0.5, 400, 0.025], [0.2, 100, 0.04], [0.2, 400, 0.02], [0.1, 100, 0.03], [0.1, 900, 0.01], [0.5, 2500, 0.01]] as const);
      const z = r.pick([-2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3]);
      const yes = Math.round((p0 + z * se) * n);
      return numQ({
        text: `$H_0$: $p = ${tex(p0)}$. $${n}$ kişilik örnekte $${yes}$ kişi "evet" diyor. Test istatistiği $z = \\frac{\\hat{p} - p_0}{\\sqrt{p_0(1 - p_0)/n}}$ kaçtır?`,
        ans: z,
        positive: false,
        wrong: [-z, r6((yes / n - p0) / ((p0 * (1 - p0)) / n)), r6(z * 2), r6((yes - p0) / se / n)],
        sol: [`$\\hat{p} = ${yes} / ${n} = ${tex(r6(yes / n))}$`, `$\\sqrt{${tex(p0)} \\cdot ${tex(r6(1 - p0))} / ${n}} = ${tex(se)}$`, `$z = \\frac{${tex(r6(yes / n))} - ${tex(p0)}}{${tex(se)}} = ${tex(z)}$`],
      });
    },
    // p values from Φ
    (r, lv) => {
      const z0 = r.pick(PZ);
      const ph = phi4(z0);
      if (lv === 1) {
        const ans = r4(1 - ph);
        return numQ({
          text: `$H_1$: $\\mu > \\mu_0$ (tek yönlü). Test istatistiği $z = ${tex(z0)}$ ve $\\Phi(${tex(z0)}) = ${tex(ph)}$. $p$ değeri kaçtır?`,
          ans,
          wrong: [ph, r4(2 * (1 - ph)), r4(ans / 2), r4(1 - ph / 2)],
          sol: ['Tek yönlü (sağ kuyruk): $p = P(Z \\ge z) = 1 - \\Phi(z)$', `$p = 1 - ${tex(ph)} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const z = r.bool() ? z0 : -z0;
        const ans = r4(2 * (1 - ph));
        return numQ({
          text: `$H_1$: $\\mu \\ne \\mu_0$ (çift yönlü). Test istatistiği $z = ${tex(z)}$ ve $\\Phi(${tex(z0)}) = ${tex(ph)}$. $p$ değeri kaçtır?`,
          ans,
          wrong: [r4(1 - ph), r4(2 * ph), ph, r4(1 - 2 * (1 - ph))],
          sol: ['Çift yönlü: $p = P(|Z| \\ge |z|) = 2(1 - \\Phi(|z|))$', `$p = 2(1 - ${tex(ph)}) = ${tex(ans)}$`],
        });
      }
      const k = r.int(3, 10);
      const se = r.int(1, 4);
      const mu0 = r.int(30, 150);
      const z = r.bool() ? z0 : -z0;
      const xb = r6(mu0 + z * se);
      const ans = r4(2 * (1 - ph));
      return numQ({
        text: `$H_0$: $\\mu = ${mu0}$, $H_1$: $\\mu \\ne ${mu0}$. $\\sigma = ${se * k}$, $n = ${k * k}$, $\\bar{x} = ${tex(xb)}$. $\\Phi(${tex(z0)}) = ${tex(ph)}$ veriliyor. $p$ değeri kaçtır?`,
        ans,
        wrong: [r4(1 - ph), ph, r4(2 * ph), r4(1 - 2 * (1 - ph))],
        sol: [`$z = \\frac{${tex(xb)} - ${mu0}}{${se * k} / ${k}} = ${tex(z)}$`, `$p = 2(1 - \\Phi(${tex(z0)})) = 2(1 - ${tex(ph)}) = ${tex(ans)}$`],
      });
    },
    // decisions and errors
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([0.01, 0.05, 0.1]);
        const pv = r.pick([0.003, 0.008, 0.02, 0.04, 0.06, 0.08, 0.12, 0.3]);
        const rej = pv < a;
        const right = rej ? '$H_0$ reddedilir.' : '$H_0$ reddedilmez.';
        return mcq({
          text: `Anlamlılık düzeyi $\\alpha = ${tex(a)}$, $p$ değeri $${tex(pv)}$. Karar ve yorum hangisidir?`,
          right,
          wrong: four(right, [rej ? '$H_0$ reddedilmez.' : '$H_0$ reddedilir.', '$H_0$ doğrudur; bu kanıtlandı.', '$H_1$ kesin olarak doğrudur.', `$H_0$\'ın doğru olma olasılığı $${tex(pv)}$\'dir.`, 'Karar için $\\sigma$ bilinmelidir.']),
          sol: ['Kural: $p < \\alpha$ ise $H_0$ reddedilir.', `$${tex(pv)} ${rej ? '<' : '\\ge'} ${tex(a)}$: ${right}`, 'Hiçbir durumda bir hipotez kanıtlanmış olmaz.'],
        });
      }
      if (lv === 2) {
        const a = r.pick([0.05, 0.01]);
        const [c1, c2] = a === 0.05 ? [1.645, 1.96] : [2.326, 2.576];
        const z = a === 0.05 ? r.pick([1.2, 1.5, 1.7, 1.8, 1.9, 2.1, 2.4]) : r.pick([2, 2.2, 2.4, 2.5, 2.7, 3.1]);
        const one = z > c1;
        const two = z > c2;
        const opts = ['İki test de $H_0$\'ı reddeder.', 'Yalnız tek yönlü test $H_0$\'ı reddeder.', 'Yalnız çift yönlü test $H_0$\'ı reddeder.', 'İki test de $H_0$\'ı reddetmez.', 'İki test de $H_0$\'ın doğru olduğunu gösterir.'];
        const right = two ? opts[0] : one ? opts[1] : opts[3];
        return mcq({
          text: `$\\alpha = ${tex(a)}$, test istatistiği $z = ${tex(z)}$. Tek yönlü ($H_1$: $\\mu > \\mu_0$, sınır $${tex(c1)}$) ve çift yönlü ($H_1$: $\\mu \\ne \\mu_0$, sınır $${tex(c2)}$) testlerin kararı nedir?`,
          right,
          wrong: opts.filter((o) => o !== right),
          sol: [`Tek yönlü: $${tex(z)} ${one ? '>' : '\\le'} ${tex(c1)}$`, `Çift yönlü: $|z| = ${tex(z)} ${two ? '>' : '\\le'} ${tex(c2)}$`, `Sonuç: ${right}`],
        });
      }
      const a = r.pick([0.05, 0.01, 0.1]);
      const k = r.int(2, 20);
      const ans = r4(1 - (1 - a) ** k);
      return numQ({
        text: `Her birinde $H_0$ doğru olan $${k}$ bağımsız test, $\\alpha = ${tex(a)}$ ile yapılıyor. En az bir testte yanlışlıkla $H_0$ reddedilme olasılığı kaçtır? ($4$ basamağa yuvarla.)`,
        ans,
        wrong: [r4(Math.min(k * a, 0.9999)), r4(1 - (1 - a) ** (k + 1)), r4((1 - a) ** k), a],
        sol: ['Tümleyen: hiçbir testte yanlış red olmaması.', `$P(\\text{hiç}) = (1 - ${tex(a)})^{${k}} \\approx ${tex(r4((1 - a) ** k))}$`, `$P(\\text{en az bir}) \\approx ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- En küçük kareler regresyonu
const RX = [1, 2, 3, 4, 5];
const RY = [2, 3, 5, 4, 6];
const rPts = (hot = -1) => RX.map((x, i) => ({ x, y: RY[i], tone: i === hot ? ('warn' as const) : ('info' as const) }));
/** a scatter whose sample correlation is exactly r: y = r·x + √(1 − r²)·e, with e centred, orthogonal to x and as long as x */
const CX = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
const CE: number[] = (() => {
  let e = [0.8, -1.2, 0.3, 1.1, -0.9, -0.4, 1.3, -0.6, 0.2];
  const m = e.reduce((a, b) => a + b, 0) / e.length;
  e = e.map((v) => v - m);
  const dot = (a: number[], b: number[]) => a.reduce((t, v, i) => t + v * b[i], 0);
  const k = dot(e, CX) / dot(CX, CX);
  e = e.map((v, i) => v - k * CX[i]);
  const sc = Math.sqrt(dot(CX, CX) / dot(e, e));
  return e.map((v) => v * sc);
})();

const regresyon: Lesson = {
  id: 'uni-regresyon',
  goal: 'En küçük kareler doğrusunun eğimini ve sabitini hesaplayabilir, tahmin ve artık bulabilir, korelasyon katsayısını ve $R^2$\'yi yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Çalışma saati ile sınav puanı arasındaki ilişkiyi gösteren noktalar bir doğru çevresinde dağılıyor ama tam bir doğru üzerinde değil.\n\nNoktalara "en iyi" uyan doğru hangisi? Önce "en iyi"nin ne demek olduğuna karar vermek gerekir.',
      viz: {
        t: 'plot',
        x: [0, 9],
        y: [30, 95],
        xLabel: 'saat',
        yLabel: 'puan',
        pts: [[1, 45], [2, 50], [2, 58], [3, 55], [4, 62], [4, 70], [5, 68], [6, 75], [7, 73], [8, 85]].map(([x, y]) => ({ x, y, tone: 'info' as const })),
      },
    },
    {
      k: 'explain',
      text: 'Doğru $\\hat{y} = a + bx$ olsun. Her noktanın **artığı** $e_i = y_i - \\hat{y}_i$: noktanın doğrudan dikey uzaklığı (işaretli).\n\n**En küçük kareler**: artıkların kareleri toplamını en küçük yapan $a$ ve $b$\'yi seç:\n\n$$S(a, b) = \\sum (y_i - a - bx_i)^2$$\n\nTahtada $\\hat{y} = 4$ doğrusu: kareler $4 + 1 + 1 + 0 + 4 = 10$.',
      viz: {
        t: 'plot',
        x: [-1.5, 7.5],
        y: [0, 7],
        equal: true,
        fns: [{ f: () => 4, tone: 'acc' }],
        areas: [
          { f: () => 4, g: () => 2, from: -1, to: 1, tone: 'warn' },
          { f: () => 4, g: () => 3, from: 2, to: 3, tone: 'warn' },
          { f: () => 5, g: () => 4, from: 3, to: 4, tone: 'warn' },
          { f: () => 6, g: () => 4, from: 5, to: 7, tone: 'warn' },
        ],
        segs: RX.map((x, i) => ({ a: [x, RY[i]] as [number, number], b: [x, 4] as [number, number], tone: 'warn' as const })),
        pts: rPts(),
      },
      rule: 'Artık: $e_i = y_i - \\hat{y}_i$. En küçük kareler, $\\sum e_i^2$\'yi en küçük yapar.',
    },
    {
      k: 'explain',
      text: 'Beş nokta ve $(\\bar{x}, \\bar{y}) = (3, 4)$\'ten geçen bir doğru. Sürgüyle eğimi değiştir; kesikli çizgiler artıklardır. Kareler toplamı en küçük değerini $b = 0,9$\'da alır.',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 0, max: 1.8, step: 0.1, value: 0.4 },
        view: (b) => ({
          t: 'plot',
          x: [0, 6],
          y: [0, 8],
          fns: [{ f: (x) => 4 + b * (x - 3), tone: 'acc' }],
          pts: RX.map((x, i) => ({ x, y: RY[i], tone: 'info' as const })),
          segs: RX.map((x, i) => ({ a: [x, RY[i]] as [number, number], b: [x, 4 + b * (x - 3)] as [number, number], tone: 'warn' as const, dash: true })),
        }),
        caption: (b) => `$\\sum e_i^2 = ${tex(r6(10 - 18 * b + 10 * b * b))}$`,
      },
    },
    {
      k: 'example',
      text: 'İspat fikri: $S(a, b)$\'nin kısmi türevlerini sıfır yap.',
      lines: [
        '$\\partial S / \\partial a = -2\\sum (y_i - a - bx_i) = 0$ ise $\\bar{y} = a + b\\bar{x}$',
        'Yani doğru her zaman $(\\bar{x}, \\bar{y})$\'den geçer; artıkların toplamı $0$.',
        '$\\partial S / \\partial b = -2\\sum x_i(y_i - a - bx_i) = 0$',
        '$a = \\bar{y} - b\\bar{x}$ yerine konunca: $b = \\frac{S_{xy}}{S_{xx}}$',
        '$S_{xy} = \\sum (x_i - \\bar{x})(y_i - \\bar{y})$, $S_{xx} = \\sum (x_i - \\bar{x})^2$',
        '$S$, $a$ ve $b$\'nin dışbükey ikinci derece fonksiyonu: bu kritik nokta en küçüktür.',
      ],
    },
    {
      k: 'explain',
      text: 'Yukarıdaki veride $S_{xy} = 9$ ve $S_{xx} = 10$. Doğru:\n\n$$b = 0,9, \\quad a = 4 - 0,9 \\cdot 3 = 1,3$$\n\n$$\\hat{y} = 1,3 + 0,9x$$',
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [0, 8],
        fns: [{ f: (x) => 1.3 + 0.9 * x, tone: 'acc' }],
        segs: [
          { a: [3.5, 4.45], b: [4.5, 4.45], tone: 'dim', dash: true },
          { a: [4.5, 4.45], b: [4.5, 5.35], tone: 'ok', label: '0,9' },
        ],
        pts: [...rPts(), { x: 0, y: 1.3, label: 'a = 1,3', tone: 'ok' }],
      },
      rule: '$b = \\frac{S_{xy}}{S_{xx}}$, $a = \\bar{y} - b\\bar{x}$; doğru $(\\bar{x}, \\bar{y})$\'den geçer.',
    },
    {
      k: 'quiz',
      text: '$\\hat{y} = 1,3 + 0,9x$ doğrusunda $(4, 4)$ noktasının artığı kaçtır?',
      options: ['$0,9$', '$-0,9$', '$4,9$', '$0$', '$-4,9$'],
      answer: 1,
      why: '$\\hat{y}(4) = 1,3 + 3,6 = 4,9$. Artık $y - \\hat{y} = 4 - 4,9 = -0,9$: nokta doğrunun altında. $0,9$, farkı ters sırayla almaktır.',
      viz: { t: 'plot', x: [0, 6], y: [0, 8], fns: [{ f: (x) => 1.3 + 0.9 * x, tone: 'acc' }], pts: rPts(3) },
    },
    {
      k: 'explain',
      text: '**Korelasyon katsayısı**\n\n$$r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}, \\quad -1 \\le r \\le 1$$\n\ndoğrusal ilişkinin gücünü ölçer. $r^2 = R^2$, $y$\'deki değişkenliğin doğruyla açıklanan payıdır. Örnekte $S_{yy} = 10$, $r = 0,9$, $R^2 = 0,81$.',
      viz: {
        t: 'dyn',
        param: { label: '$r$', min: -1, max: 1, step: 0.1, value: 0.9 },
        view: (r) => ({
          t: 'plot',
          x: [-2.5, 2.5],
          y: [-2.8, 2.8],
          fns: [{ f: (x) => r * x, tone: 'acc' }],
          pts: CX.map((x, i) => ({ x, y: r * x + Math.sqrt(Math.max(0, 1 - r * r)) * CE[i], tone: 'info' as const })),
        }),
        caption: (r) => `$r = ${tex(r6(r))}$: ${Math.abs(r) > 0.999 ? 'tam bir doğru' : Math.abs(r) < 0.05 ? 'doğrusal eğilim yok' : `${r > 0 ? 'artan' : 'azalan'} eğilim`}`,
      },
      rule: '$r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}$; $R^2 = r^2$ açıklanan değişkenlik payı; $b = r\\,\\frac{s_y}{s_x}$.',
    },
    {
      k: 'input',
      text: '$\\bar{x} = 10$, $\\bar{y} = 50$ ve eğim $b = 3$. $x = 12$ için tahmin $\\hat{y}$ kaçtır?',
      answer: 56,
      hints: ['Doğru $(\\bar{x}, \\bar{y})$\'den geçer.', '$\\hat{y} = \\bar{y} + b(x - \\bar{x})$'],
      viz: {
        t: 'plot',
        x: [6, 16],
        y: [35, 70],
        hideNums: ['x', 'y'],
        vlines: [12],
        fns: [{ f: (x) => 50 + 3 * (x - 10), tone: 'acc' }],
        pts: [{ x: 10, y: 50, label: '(10, 50)', tone: 'ok' }, { x: 12, y: 56, label: '?', tone: 'warn' }],
        texts: [{ at: [13.2, 38], s: 'x = 12' }],
      },
      solution: '$\\hat{y} = 50 + 3(12 - 10) = 56$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Korelasyon nedensellik değildir: dondurma satışı ile boğulma vakaları birlikte artar, çünkü ikisi de yaz sıcağına bağlıdır.\n\n$r = 0$ ilişki olmadığını değil, yalnız **doğrusal** ilişki olmadığını söyler: $y = x^2$ verisi $[-1, 1]$\'de simetrikse $r = 0$ çıkar.',
      viz: {
        t: 'plot',
        x: [-1.5, 1.5],
        y: [-0.3, 1.4],
        legend: 'bl',
        fns: [{ f: (x) => x * x, tone: 'dim', dash: true }, { f: () => 0.5, label: 'en iyi doğru: eğim 0', tone: 'acc' }],
        pts: [-1, -0.5, 0, 0.5, 1].map((x) => ({ x, y: x * x, tone: 'info' as const })),
      },
    },
    {
      k: 'quiz',
      text: 'Bir regresyonda $r = -0,7$. Hangisi doğrudur?',
      options: ['$y$\'deki değişkenliğin %70\'i açıklanır.', 'İlişki zayıftır, çünkü $r < 0$.', '$y$\'deki değişkenliğin %49\'u açıklanır ve eğim negatiftir.', '$x$ arttıkça $y$\'nin arttığı söylenir.', '$x$, $y$\'nin azalmasına neden olur.'],
      answer: 2,
      why: '$R^2 = 0,49$. $r$\'nin işareti eğimin işaretidir; gücü $|r|$ belirler. Korelasyon tek başına nedensellik göstermez.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1805 – 1886',
      who: 'Adrien-Marie Legendre, Carl Friedrich Gauss ve Francis Galton',
      text: 'Legendre en küçük kareler yöntemini 1805\'te kuyruklu yıldız yörüngeleri için yayımladı. Gauss 1809\'da yöntemi daha önce kullandığını söyledi ve onu normal dağılımlı hatalarla gerekçelendirdi.\n\n"Regresyon" adı Galton\'dan gelir: 1886 dolayında uzun boylu anne babaların çocuklarının ortalamaya doğru "gerilediğini" gözledi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ekonomide talep, fiyat ve gelirin doğrusal fonksiyonu olarak kestirilir.\n- Laboratuvarda ölçüm cihazları, bilinen örneklere bir doğru uydurularak kalibre edilir.\n- Makine öğrenmesinin en temel modeli doğrusal regresyondur; sinir ağları da çoğu zaman kare hatayı küçültür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- En küçük kareler: $\\sum e_i^2$ en küçük.\n- $b = S_{xy}/S_{xx}$, $a = \\bar{y} - b\\bar{x}$.\n- $r = S_{xy}/\\sqrt{S_{xx}S_{yy}}$, $R^2 = r^2$.\n\nKarıştırma: artık $y - \\hat{y}$ (gözlenen eksi tahmin), tersi değil. Korelasyon nedensellik değildir.',
    },
  ],
  gens: [
    // slope from data
    (r, lv) => {
      const n = lv + 2;
      let xs: number[];
      let ys: number[];
      let sxy: number;
      let sxx: number;
      do {
        xs = lv === 3 ? r.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, n).sort((a, b) => a - b) : Array.from({ length: n }, (_, i) => i);
        ys = xs.map(() => r.int(0, 9));
        const mx = xs.reduce((s, v) => s + v, 0) / n;
        const my = ys.reduce((s, v) => s + v, 0) / n;
        sxy = r6(xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0));
        sxx = r6(xs.reduce((s, x) => s + (x - mx) ** 2, 0));
      } while (sxy === 0 || !Number.isInteger(sxy * n) || !Number.isInteger(sxx * n));
      const tbl = { t: 'table' as const, head: ['$x$', ...xs.map((v) => `$${v}$`)], rows: [['$y$', ...ys.map((v) => `$${v}$`)]] };
      const A = Math.round(sxy * n);
      const B = Math.round(sxx * n);
      const sxys = tex(sxy);
      const sxxs = tex(sxx);
      return fracQ({
        text: 'Tablodaki veriye uyan en küçük kareler doğrusunun eğimi $b$ kaçtır?',
        viz: tbl,
        ans: [A, B],
        wrong: [[B, A], [A, B * 2], [-A, B], [A + n, B]],
        sol: [`$\\bar{x} = ${tex(r6(xs.reduce((s, v) => s + v, 0) / n))}$, $\\bar{y} = ${tex(r6(ys.reduce((s, v) => s + v, 0) / n))}$`, `$S_{xy} = ${sxys}$, $S_{xx} = ${sxxs}$`, `$b = S_{xy} / S_{xx} = ${fr(simp(A, B).n, simp(A, B).d)}$`],
      });
    },
    // intercept, prediction, residual
    (r, lv) => {
      const xb = r.int(2, 20);
      const yb = r.int(10, 90);
      const b = r.nz(-6, 6) / 2;
      const a = r6(yb - b * xb);
      const bs = b < 0 ? `(${tex(b)})` : tex(b);
      if (lv === 1)
        return numQ({
          text: `$\\bar{x} = ${xb}$, $\\bar{y} = ${yb}$, eğim $b = ${tex(b)}$. En küçük kareler doğrusunun sabiti $a$ kaçtır?`,
          ans: a,
          positive: false,
          wrong: [r6(yb + b * xb), r6(yb - b), r6(xb - b * yb), r6(yb / xb)],
          sol: ['Doğru $(\\bar{x}, \\bar{y})$\'den geçer: $a = \\bar{y} - b\\bar{x}$', `$a = ${yb} - ${bs} \\cdot ${xb} = ${tex(a)}$`],
        });
      const x0 = xb + r.nz(-5, 5);
      const yh = r6(a + b * x0);
      if (lv === 2)
        return numQ({
          text: `$\\bar{x} = ${xb}$, $\\bar{y} = ${yb}$, eğim $b = ${tex(b)}$. $x = ${x0}$ için tahmin $\\hat{y}$ kaçtır?`,
          ans: yh,
          positive: false,
          wrong: [r6(yb + b * x0), r6(yb - b * (x0 - xb)), r6(b * x0), r6(yh + b)],
          sol: [`$\\hat{y} = \\bar{y} + b(x - \\bar{x}) = ${yb} + ${bs} \\cdot ${p(x0 - xb)}$`, `$= ${tex(yh)}$`],
        });
      const e = r.nz(-8, 8) / 2;
      const y0 = r6(yh + e);
      return numQ({
        text: `En küçük kareler doğrusu $\\hat{y} = ${tex(a)} ${b < 0 ? '-' : '+'} ${tex(Math.abs(b))}x$. Gözlenen $(${x0};\\ ${tex(y0)})$ noktasının artığı kaçtır?`,
        ans: e,
        positive: false,
        wrong: [-e, yh, r6(y0 - a), r6(e * 2)],
        sol: [`$\\hat{y}(${x0}) = ${tex(a)} + ${bs} \\cdot ${x0} = ${tex(yh)}$`, `Artık $e = y - \\hat{y} = ${tex(y0)} - ${tex(yh)} = ${tex(e)}$`],
      });
    },
    // correlation
    (r, lv) => {
      if (lv === 1) {
        const rr = r.nz(-9, 9) / 10;
        return numQ({
          text: `Bir doğrusal regresyonda korelasyon katsayısı $r = ${tex(rr)}$. $y$\'deki değişkenliğin doğruyla açıklanan payı $R^2$ kaçtır?`,
          ans: r6(rr * rr),
          wrong: [Math.abs(rr), r6(1 - rr * rr), r6(2 * Math.abs(rr)), r6(Math.sqrt(Math.abs(rr)))],
          sol: [`$R^2 = r^2 = ${p(rr)}^2 = ${tex(r6(rr * rr))}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        const c = r.int(2, 9);
        const s = r.nz(-(a * c - 1), a * c - 1);
        const f = simp(s, a * c);
        return fracQ({
          text: `$S_{xx} = ${a * a}$, $S_{yy} = ${c * c}$, $S_{xy} = ${s}$. Korelasyon katsayısı $r$ kaçtır?`,
          ans: [s, a * c],
          wrong: [[s, a * a * c * c], [s, a * a], [s, c * c], [-s, a * c]],
          sol: [`$r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}} = \\frac{${s}}{${a} \\cdot ${c}}$`, `$= ${fr(f.n, f.d)}$`],
        });
      }
      const rr = r.nz(-9, 9) / 10;
      const sx = r.int(1, 6);
      const sy = r.int(1, 12);
      const b = r6((rr * sy) / sx);
      return numQ({
        text: `Korelasyon $r = ${tex(rr)}$, standart sapmalar $s_x = ${sx}$, $s_y = ${sy}$. Regresyon doğrusunun eğimi $b$ kaçtır?`,
        ans: b,
        positive: false,
        wrong: [r6((rr * sx) / sy), r6((rr * rr * sy) / sx), r6(sy / sx), -b],
        sol: ['$b = r\\,\\frac{s_y}{s_x}$', `$b = ${tex(rr)} \\cdot \\frac{${sy}}{${sx}} = ${tex(b)}$`],
      });
    },
  ],
};

export default [olasilikAksiyom, rastgeleDegisken, dagilimlar, merkeziLimit, guvenAraligi, hipotezTesti, regresyon] satisfies Lesson[];

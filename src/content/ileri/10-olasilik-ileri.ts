// İleri · Olasılık ve istatistik
import type { Lesson, Question, Visual } from '../types';
import { mcq, numQ } from '../../core/q';
import { fr, frText, simp, tex, tr } from '../../core/num';
import { rng } from '../../core/rng';

// ---------------------------------------------------------------- helpers
/** a probability question: every option stays between 0 and 1 and no wrong option equals the answer */
function probQ(o: { text: string; ans: [number, number]; wrong: [number, number][]; sol: string[]; viz?: Visual }): Question {
  const a = simp(o.ans[0], o.ans[1]);
  const key = (n: number, d: number) => {
    const f = simp(n, d);
    return `${f.n}/${f.d}`;
  };
  const seen = new Set<string>([key(a.n, a.d)]);
  const wrong: string[] = [];
  const add = (n: number, d: number) => {
    if (d <= 0 || n < 0 || n > d) return;
    const k = key(n, d);
    if (seen.has(k)) return;
    seen.add(k);
    wrong.push(`$${fr(n, d)}$`);
  };
  o.wrong.forEach(([n, d]) => add(n, d));
  // near values inside [0, 1]
  const pad: [number, number][] = [
    [a.n + 1, a.d],
    [a.n - 1, a.d],
    [a.n, a.d + 1],
    [a.n + 1, a.d + 1],
    [a.d - a.n, a.d],
    [1, 2],
    [1, 3],
    [2, 3],
    [1, 4],
    [3, 4],
    [0, 1],
    [1, 1],
  ];
  for (const [n, d] of pad) {
    if (wrong.length >= 4) break;
    add(n, d);
  }
  return mcq({ text: o.text, viz: o.viz, right: `$${fr(a.n, a.d)}$`, wrong: wrong.slice(0, 4), num: frText(a.n, a.d), sol: o.sol });
}

const pct = (x: number) => `$\\%${tex(x)}$`;

// a fixed sequence of coin tosses (computed once, the same for every learner)
const TOSS_N = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
const TOSS_RATE: number[] = (() => {
  const r = rng(3);
  const out: number[] = [];
  let heads = 0;
  let k = 0;
  for (let i = 1; i <= 10000; i++) {
    if (r.bool(0.5)) heads++;
    if (i === TOSS_N[k]) {
      out.push(heads / i);
      k++;
    }
  }
  return out;
})();
// the running share of heads in the first 1000 tosses of the same experiment
const TOSS_RUN: number[] = (() => {
  const r = rng(3);
  const out: number[] = [0];
  let heads = 0;
  for (let i = 1; i <= 1000; i++) {
    if (r.bool(0.5)) heads++;
    out.push(heads / i);
  }
  return out;
})();

// total tosses when the first 10 were all tails and then exactly half are heads
const DILUTE_N = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];

// a fixed sequence of 600 die rolls
const DIE: number[] = (() => {
  const r = rng(72);
  return Array.from({ length: 600 }, () => r.int(1, 6));
})();
const dieCounts = (n: number) => {
  const c = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) c[DIE[i] - 1]++;
  return c;
};
const dieMean = (n: number) => DIE.slice(0, n).reduce((s, v) => s + v, 0) / n;

// ---------------------------------------------------------------- Beklenen değer
const beklenen: Lesson = {
  id: 'ileri-beklenen-deger',
  goal: 'Bir rastgele değişkenin beklenen değerini hesaplayabilir, bir oyunun adil olup olmadığına karar verebilir ve doğrusallığı kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir oyun: zar atıyorsun, üstteki sayı kadar lira kazanıyorsun.\n\nBu oyunu bir kez oynamak için en çok kaç lira ödemeye razı olursun? 1 lira az, 6 lira çok gibi. Doğru fiyat nerede?',
      viz: {
        t: 'table',
        head: ['Zar', '1', '2', '3', '4', '5', '6'],
        rows: [['Kazanç (TL)', '1', '2', '3', '4', '5', '6']],
      },
    },
    {
      k: 'explain',
      text: 'Oyunu 600 kez oyna. Her yüz yaklaşık 100 kez gelir. Toplam kazanç yaklaşık $100 \\cdot (1 + 2 + \\dots + 6) = 2100$ lira, oyun başına $3,5$ lira.\n\nSonucu şansa bağlı sayıya **rastgele değişken** denir. Uzun vadedeki ortalamasına **beklenen değer** denir: $E[X]$ ("X\'in beklenen değeri").',
      rule: 'Beklenen değer: her değeri olasılığıyla çarp, topla. $E[X] = x_1 p_1 + x_2 p_2 + \\dots + x_n p_n$',
      viz: {
        t: 'dyn',
        param: { label: 'Atış sayısı', min: 30, max: 600, step: 30, value: 30 },
        view: (n) => ({
          t: 'chart',
          kind: 'bar',
          title: `${n} atışta her yüzün sayısı`,
          data: dieCounts(n).map((c, i) => ({ label: String(i + 1), value: c })),
        }),
        caption: (n) => `İlk $${n}$ atışta oyun başına ortalama kazanç: $${tex(Math.round(dieMean(n) * 100) / 100)}$ lira`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Para atıyorsun. Yazı gelirse $10$ lira kazanıyorsun, tura gelirse hiçbir şey. Kazancın beklenen değeri kaç liradır?',
      viz: {
        t: 'tree',
        root: { label: 'Para', kids: [{ label: '10 TL', edge: 'Yazı ½', tone: 'ok' }, { label: '0 TL', edge: 'Tura ½', tone: 'ok' }] },
      },
      options: ['$10$', '$0$', '$5$', '$20$', '$2,5$'],
      answer: 2,
      why: '$E = 10 \\cdot \\frac{1}{2} + 0 \\cdot \\frac{1}{2} = 5$. Tek oyunda 5 lira hiç gelmez; ama çok oyunun ortalaması 5\'e yaklaşır.',
    },
    {
      k: 'example',
      text: 'Zar oyununda kazancın beklenen değerini formülle hesapla.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Her yüzün olasılığı',
        data: [1, 2, 3, 4, 5, 6].map((x) => ({ label: String(x), value: 1 / 6 })),
      },
      lines: [
        'Her yüzün olasılığı eşit: $\\frac{1}{6}$',
        'Her değeri olasılığıyla çarp: $1 \\cdot \\frac{1}{6} + 2 \\cdot \\frac{1}{6} + \\dots + 6 \\cdot \\frac{1}{6}$',
        '$\\frac{1}{6}$ ortak çarpanını dışarı al: $\\frac{1 + 2 + 3 + 4 + 5 + 6}{6}$',
        'Topla ve böl: $\\frac{21}{6} = 3,5$',
        'Zar hiçbir zaman $3,5$ göstermez. Beklenen değer, olası bir sonuç olmak zorunda değildir.',
      ],
    },
    {
      k: 'explain',
      text: 'Oyunun fiyatı beklenen kazanca eşitse oyun **adil**dir: uzun vadede ne kazanırsın ne kaybedersin.\n\nZar oyununa 4 lira ödersen oyun başına beklenen kazancın $3,5 - 4 = -0,5$ liradır. 1000 oyunda yaklaşık 500 lira kaybedersin.',
      rule: 'Bir oyun, net kazancın beklenen değeri 0 ise adildir.',
      viz: {
        t: 'dyn',
        param: { label: 'Giriş ücreti', min: 1, max: 6, step: 0.5, value: 4, unit: 'TL' },
        view: (fee) => ({
          t: 'numline',
          min: 0,
          max: 7,
          step: 0.5,
          labelEvery: 2,
          marks: [
            { x: 3.5, tone: 'ok' },
            { x: fee, tone: 'warn' },
          ],
          jumps: fee === 3.5 ? [] : [{ from: fee, to: 3.5, label: (fee < 3.5 ? '+' : '') + tr(3.5 - fee), tone: fee < 3.5 ? 'ok' : 'err' }],
        }),
        caption: (fee) =>
          fee === 3.5
            ? 'Ücret (sarı) beklenen kazanca (yeşil) eşit: net $0$, oyun **adil**.'
            : `Sarı: ücret $${tex(fee)}$, yeşil: $E = 3,5$. Beklenen net kazanç $3,5 - ${tex(fee)} = ${tex(3.5 - fee)}$ lira, oyun ${fee < 3.5 ? 'oyuncunun lehine' : 'oyuncunun aleyhine'}.`,
      },
    },
    {
      k: 'input',
      text: 'Bir piyango biletine $2$ lira ödüyorsun. $\\frac{1}{40}$ olasılıkla $50$ lira kazanıyorsun, yoksa hiçbir şey. Bilet başına **net** kazancın beklenen değeri kaç liradır?',
      answer: '-0,75',
      unit: 'TL',
      viz: {
        t: 'tree',
        root: { label: 'Bilet: 2 TL', kids: [{ label: 'Ödül 50 TL', edge: '1/40', tone: 'ok' }, { label: 'Ödül 0 TL', edge: '39/40', tone: 'ok' }] },
      },
      hints: ['Önce ödülün beklenen değerini bul: $50 \\cdot \\frac{1}{40}$', 'Ödülün beklenen değeri $1,25$ lira. Bilet fiyatını çıkar.'],
      solution: 'Ödül: $50 \\cdot \\frac{1}{40} = 1,25$ lira. Net: $1,25 - 2 = -0,75$ lira. Her bilette ortalama 75 kuruş kaybedersin.',
    },
    {
      k: 'explain',
      text: 'Güçlü bir özellik: **doğrusallık**. İki rastgele değişkenin toplamının beklenen değeri, beklenen değerlerin toplamıdır:\n\n$$E[X + Y] = E[X] + E[Y]$$\n\nBu, $X$ ile $Y$ birbirine bağlı olsa bile doğrudur. Sürgüyle zar sayısını değiştir.',
      rule: 'Doğrusallık: $E[X + Y] = E[X] + E[Y]$ ve $E[cX] = c \\cdot E[X]$. Değişkenler bağımlı olsa bile geçerlidir.',
      viz: {
        t: 'dyn',
        param: { label: 'Zar sayısı', min: 1, max: 10, value: 2 },
        view: (n) => ({
          t: 'plot',
          x: [0, 10.5],
          y: [0, 37],
          fns: [{ f: (x) => 3.5 * x, tone: 'dim', dash: true }],
          pts: [{ x: n, y: 3.5 * n, label: tr(3.5 * n), tone: 'acc' }],
          xLabel: 'zar sayısı',
          yLabel: 'beklenen toplam',
        }),
        caption: (n) => `$${n}$ zarın toplamının beklenen değeri: $${n} \\cdot 3,5 = ${tex(3.5 * n)}$`,
      },
    },
    {
      k: 'example',
      text: 'İspat: $E[X + Y] = E[X] + E[Y]$. Olası her durumu $w$ ile, olasılığını $P(w)$ ile göster.',
      lines: [
        'Tanım: $E[X + Y] = \\sum_w (X(w) + Y(w)) \\cdot P(w)$. $\\sum$ "toplam" diye okunur.',
        'Her terimi ikiye ayır: $(X(w) + Y(w)) P(w) = X(w) P(w) + Y(w) P(w)$',
        'Toplamın sırası değişebilir: $\\sum_w X(w) P(w) + \\sum_w Y(w) P(w)$',
        'İlk toplam tanım gereği $E[X]$, ikincisi $E[Y]$.',
        'Hiçbir adımda bağımsızlık kullanmadık. Bu yüzden bağımlı değişkenlerde de geçerlidir.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Beklenen değer "en olası sonuç" değildir. Zarda $3,5$ hiç gelmez.\n\nBeklenen değer tek oyunu da garanti etmez. Yalnız çok sayıda tekrarın ortalamasını söyler.',
      viz: {
        t: 'plot',
        x: [0.3, 6.7],
        y: [0, 0.25],
        areas: [1, 2, 3, 4, 5, 6].map((k) => ({ f: () => 1 / 6, from: k - 0.3, to: k + 0.3, tone: 'acc' as const })),
        vlines: [3.5],
        texts: [{ at: [3.5, 0.21], s: 'E = 3,5: denge noktası', tone: 'warn' }],
        hideNums: ['y'],
        xLabel: 'zarın yüzü',
      },
    },
    {
      k: 'quiz',
      text: '$10$ kişi şapkalarını bir torbaya atıyor. Herkes rastgele bir şapka çekiyor. Kendi şapkasını alan kişi sayısının beklenen değeri kaçtır?',
      options: ['$0$', '$\\frac{1}{10}$', '$5$', '$10$', '$1$'],
      answer: 4,
      why: 'Her kişinin kendi şapkasını alma olasılığı $\\frac{1}{10}$. Doğrusallıkla: $10 \\cdot \\frac{1}{10} = 1$. Olaylar bağımlı ama doğrusallık yine geçerli.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1654',
      who: 'Blaise Pascal ve Pierre de Fermat',
      text: 'Yarıda kesilen bir zar oyununda ortadaki para nasıl paylaşılmalı? Pascal ve Fermat mektuplaşarak her oyuncunun "beklediği" payı hesapladı.\n\nBirkaç yıl sonra Christiaan Huygens bu fikri ilk olasılık kitabında düzenli olarak yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sigorta şirketi primi, ödeyeceği tazminatın beklenen değerinden biraz yüksek tutar.\n- Piyango ve kumarhane oyunlarında oyuncunun beklenen net kazancı negatiftir.\n- Makine öğrenmesinde model, beklenen hatayı küçültecek biçimde eğitilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $E[X] = \\sum x \\cdot P(x)$: uzun vadedeki ortalama.\n- Net kazancın beklenen değeri 0 ise oyun adildir.\n- $E[X + Y] = E[X] + E[Y]$, bağımlılık olsa bile.\n\nKarıştırma: **beklenen değer** ile **en olası değer** farklıdır.',
    },
  ],
  gens: [
    // expected value of a small distribution
    (r, lv) => {
      const k = lv === 1 ? 2 : 3;
      const vals: number[] = [];
      while (vals.length < k) {
        const v = lv === 3 ? r.int(-10, 20) : r.int(1, 12);
        if (!vals.includes(v)) vals.push(v);
      }
      // probabilities as counts out of 10
      let counts: number[];
      if (k === 2) {
        const c = r.int(1, 9);
        counts = [c, 10 - c];
      } else {
        const a = r.int(1, 7);
        const b = r.int(1, 8 - a);
        counts = [a, b, 10 - a - b];
      }
      const ans = vals.reduce((s, v, i) => s + v * counts[i], 0) / 10;
      const plainAvg = vals.reduce((s, v) => s + v, 0) / k;
      const sumXP = vals.reduce((s, v, i) => s + v * counts[i], 0);
      const lastMissing = ans - (vals[k - 1] * counts[k - 1]) / 10;
      return numQ({
        text: `$X$ rastgele değişkeninin değerleri ve olasılıkları tabloda. $E[X]$ kaçtır?`,
        viz: { t: 'table', head: ['$x$', ...vals.map((v) => `$${v}$`)], rows: [['$P(x)$', ...counts.map((c) => `$${tex(c / 10)}$`)]] },
        ans,
        wrong: [...(Number.isInteger(plainAvg * 1000) ? [plainAvg] : []), sumXP, lastMissing, Math.max(...vals), ans * 10 === sumXP ? ans + 1 : ans * 10],
        sol: [
          'Her değeri olasılığıyla çarp ve topla.',
          `$E[X] = ${vals.map((v, i) => `${v < 0 ? `(${v})` : v} \\cdot ${tex(counts[i] / 10)}`).join(' + ')}$`,
          `$E[X] = ${tex(ans)}$`,
        ],
      });
    },
    // fair price of a game / expected net gain
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 9);
        const ans = 3.5 * m;
        return numQ({
          text: `Bir zar atılıyor. Üstteki sayının $${m}$ katı kadar lira kazanılıyor. Oyunun adil olması için giriş ücreti kaç lira olmalı?`,
          ans,
          wrong: [3 * m, 6 * m, m, 21 * m],
          unit: 'TL',
          sol: [`Zarın beklenen değeri $3,5$.`, `Doğrusallık: $E[${m}X] = ${m} \\cdot 3,5 = ${tex(ans)}$`, `Adil ücret beklenen kazanca eşittir: $${tex(ans)}$ lira.`],
        });
      }
      if (lv === 2) {
        const s = r.int(2, 8) * 6;
        const a = r.int(s / 2 + 1, s - 1);
        const b = s - a;
        const ans = s / 6;
        return numQ({
          text: `Bir zar atılıyor. $6$ gelirse $${a}$ lira, $5$ gelirse $${b}$ lira kazanılıyor; diğer yüzlerde hiçbir şey yok. Oyunun adil olması için giriş ücreti kaç lira olmalı?`,
          ans,
          wrong: [s / 2, s, s / 3, ...(a % 6 === 0 ? [a / 6] : [])],
          unit: 'TL',
          sol: [`$E = ${a} \\cdot \\frac{1}{6} + ${b} \\cdot \\frac{1}{6} + 0$`, `$E = \\frac{${s}}{6} = ${ans}$`, `Adil ücret: $${ans}$ lira.`],
        });
      }
      const prize = r.pick([60, 120, 180, 240, 300]);
      let fee = r.int(2, 9) * 5;
      if (fee === prize / 6) fee += 5;
      const games = r.pick([20, 40, 50, 100]);
      const e = prize / 6 + 0; // only a six wins
      const net = e - fee;
      const ans = net * games;
      return numQ({
        text: `Bir oyunda giriş ücreti $${fee}$ lira. Zar atılıyor; yalnız $6$ gelirse $${prize}$ lira ödül var. Bu oyunu $${games}$ kez oynayan birinin toplam net kazancının beklenen değeri kaç liradır?`,
        ans,
        wrong: [e * games, -ans, net, -fee * games],
        positive: false,
        unit: 'TL',
        sol: [`Bir oyunda ödülün beklenen değeri: $${prize} \\cdot \\frac{1}{6} = ${tex(e)}$`, `Bir oyunda net: $${tex(e)} - ${fee} = ${tex(net)}$`, `Doğrusallık: $${games} \\cdot (${tex(net)}) = ${tex(ans)}$ lira.`],
      });
    },
    // linearity
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 14);
        return numQ({
          text: `$${n}$ zar birlikte atılıyor. Üstteki sayıların toplamının beklenen değeri kaçtır?`,
          ans: 3.5 * n,
          wrong: [3 * n, 6 * n, 21 * n, 3.5],
          sol: ['Bir zarın beklenen değeri $3,5$.', `Doğrusallık: toplamın beklenen değeri $${n} \\cdot 3,5 = ${tex(3.5 * n)}$`],
        });
      }
      if (lv === 2) {
        const face = r.int(1, 5);
        const n = r.int(2, 30) * 6;
        const p = (7 - face) / 6; // P(result >= face)
        const ans = n * p;
        return numQ({
          text: `Bir zar $${n}$ kez atılıyor. Sonucun $${face}$ veya daha büyük olduğu atışların sayısının beklenen değeri kaçtır?`,
          ans,
          wrong: [(n * (6 - face)) / 6, n / 6, n / 2, n - ans],
          sol: [`Bir atışta olasılık: $${7 - face}$ uygun yüz, $P = ${fr(7 - face, 6)}$`, `Her atış için 1 veya 0 sayan değişkenleri topla. Her birinin beklenen değeri $${fr(7 - face, 6)}$.`, `Doğrusallık: $${n} \\cdot ${fr(7 - face, 6)} = ${tex(ans)}$`],
        });
      }
      const n = r.int(2, 8);
      const m = r.int(2, 9) * 2;
      const c = r.int(2, 5);
      const ans = c * 3.5 * n + m / 2;
      return numQ({
        text: `$X$: $${n}$ zarın toplamı. $Y$: $${m}$ paradaki yazı sayısı. $E[${c}X + Y]$ kaçtır?`,
        ans,
        wrong: [3.5 * n + m / 2, c * (3.5 * n + m / 2), c * 3 * n + m / 2, c * 3.5 * n + m],
        sol: [`$E[X] = ${n} \\cdot 3,5 = ${tex(3.5 * n)}$`, `$E[Y] = ${m} \\cdot \\frac{1}{2} = ${m / 2}$`, `$E[${c}X + Y] = ${c} \\cdot ${tex(3.5 * n)} + ${m / 2} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Büyük sayılar yasası
const buyuk: Lesson = {
  id: 'ileri-buyuk-sayilar',
  goal: 'Göreli sıklığın deneme sayısı arttıkça olasılığa yaklaştığını açıklayabilir ve kumarbaz yanılgısını tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir parayı 10 kez attın: 7 yazı, 3 tura. Para hileli mi?\n\nBelki. Belki de değil. 10 atış az. Peki kaç atış "yeterli"dir ve neden?',
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Yazı', value: 7 }, { label: 'Tura', value: 3 }], title: '10 atış' },
    },
    {
      k: 'explain',
      text: 'Bir olayın kaç kez olduğunun deneme sayısına oranına **göreli sıklık** denir.\n\nAşağıda bilgisayarla yapılmış 10 000 atışlık tek bir deneyin sonuçları var. Sürgüyle atış sayısını artır.',
      rule: 'Göreli sıklık = olayın olduğu deneme sayısı / toplam deneme sayısı.',
      viz: {
        t: 'dyn',
        param: { label: 'Aşama', min: 1, max: 10, value: 1 },
        view: (v) => ({
          t: 'plot',
          x: [0, 10.5],
          y: [0.3, 0.8],
          hlines: [0.5],
          pts: TOSS_RATE.slice(0, v).map((p, i) => ({ x: i + 1, y: p, tone: i === v - 1 ? 'acc' : 'dim' })),
          xLabel: 'aşama',
          yLabel: 'yazı oranı',
        }),
        caption: (v) => `$${tex(TOSS_N[v - 1])}$ atışta yazı oranı: $${tex(Math.round(TOSS_RATE[v - 1] * 10000) / 10000)}$`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Büyük sayılar yasası**: aynı deney bağımsız olarak çok kez tekrarlanırsa, bir olayın göreli sıklığı o olayın olasılığına yaklaşır.\n\n"Bağımsız": bir atışın sonucu diğerini etkilemez.',
      rule: 'Büyük sayılar yasası: deneme sayısı arttıkça göreli sıklık olasılığa yaklaşır.',
      viz: {
        t: 'plot',
        x: [0, 1000],
        y: [0, 1],
        fns: [{ f: (x) => TOSS_RUN[Math.min(1000, Math.max(1, Math.round(x)))], from: 1, to: 1000, label: 'ilk n atışta yazı oranı', tone: 'acc' }],
        hlines: [0.5],
        legend: 'tr',
        xLabel: 'atış sayısı n',
      },
    },
    {
      k: 'quiz',
      text: 'Hilesiz bir zar $6000$ kez atılıyor. $6$ sayısı yaklaşık kaç kez gelir?',
      options: ['$600$', '$1000$', '$3000$', '$6$', '$5000$'],
      answer: 1,
      why: 'Göreli sıklık $\\frac{1}{6}$\'ya yaklaşır: $6000 \\cdot \\frac{1}{6} = 1000$. $600$, olasılığı $\\frac{1}{10}$ sanmaktan; $5000$, "6 gelmeme" sayısından gelir.',
    },
    {
      k: 'example',
      text: 'İspat fikri: neden oran yaklaşır? Hilesiz parada $n$ atışta yazı sayısının beklenen değerden tipik sapması yaklaşık $\\frac{\\sqrt{n}}{2}$\'dir.',
      viz: {
        t: 'table',
        head: ['$n$', 'tipik sapma', 'orandaki sapma'],
        rows: [
          ['$100$', '$5$', '$\\%5$'],
          ['$10\\,000$', '$50$', '$\\%0{,}5$'],
          ['$1\\,000\\,000$', '$500$', '$\\%0{,}05$'],
        ],
      },
      lines: [
        'Sapmayı $n$\'e böl: oran sapması $\\frac{\\sqrt{n}/2}{n} = \\frac{1}{2\\sqrt{n}}$',
        '$n$ büyüdükçe $\\sqrt{n}$ de büyür; $\\frac{1}{2\\sqrt{n}}$ sıfıra yaklaşır.',
        'Sayıdaki sapma büyür ama $n$\'den yavaş büyür.',
        'Bu yüzden oran $\\frac{1}{2}$\'ye yaklaşır. Bernoulli\'nin ispatı bu fikre dayanır.',
      ],
    },
    {
      k: 'input',
      text: 'Bir raptiye $400$ kez atıldı. $160$ kez sivri ucu yukarı düştü. Bu olayın göreli sıklığı kaçtır?',
      answer: '0,4',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: '400 atış',
        data: [
          { label: 'Sivri uç yukarı', value: 160, tone: 'warn' },
          { label: 'Başka biçimde', value: 240, tone: 'dim' },
        ],
      },
      hints: ['Göreli sıklık = olay sayısı / deneme sayısı.'],
      solution: '$\\frac{160}{400} = 0,4$. Raptiye simetrik değildir; olasılığı ancak böyle deneyerek tahmin edebiliriz.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '**Kumarbaz yanılgısı**: "5 kez üst üste tura geldi, şimdi yazı gelme olasılığı daha yüksek."\n\nYanlış. Paranın belleği yoktur. Her atışta yazı olasılığı yine $\\frac{1}{2}$\'dir.',
      rule: 'Bağımsız denemelerde geçmiş sonuçlar, sonraki denemenin olasılığını değiştirmez.',
      viz: {
        t: 'tree',
        root: { label: '5 tura geldi', kids: [{ label: 'Yazı', edge: '½', tone: 'ok' }, { label: 'Tura', edge: '½', tone: 'ok' }] },
      },
    },
    {
      k: 'example',
      text: 'Peki yasa nasıl işliyor? Para önceki fazlalığı "telafi" etmiyorsa oran nasıl $\\frac{1}{2}$\'ye dönüyor? İlk 10 atışın 10\'u da tura gelsin.',
      viz: {
        t: 'dyn',
        param: { label: 'Aşama', min: 1, max: 9, value: 1 },
        view: (v) => {
          const N = DILUTE_N[v - 1];
          return {
            t: 'chart',
            kind: 'bar',
            title: `${tr(N)} atış`,
            data: [
              { label: 'Yazı', value: (N - 10) / 2, tone: 'info' },
              { label: 'Tura', value: (N + 10) / 2, tone: 'acc' },
            ],
          };
        },
        caption: (v) => {
          const N = DILUTE_N[v - 1];
          return `$${tex(N)}$ atış: turanın fazlası yine $10$, yazı oranı $${tex((N - 10) / (2 * N))}$`;
        },
      },
      lines: [
        'Sonraki $990$ atışta yaklaşık yarısı, $495$ tanesi yazı gelir.',
        'Toplam: $1000$ atışta $495$ yazı. Oran $0,495$',
        '$10\\,000$ atışta: $9990$ atışın yarısı $4995$. Oran $0,4995$',
        'Turanın fazlası 10 olarak kaldı. Telafi edilmedi.',
        'Fazlalık **seyreldi**: 10, büyüyen $n$ içinde önemsizleşti.',
      ],
    },
    {
      k: 'quiz',
      text: 'Rulette 37 bölme var: 18 kırmızı, 18 siyah, 1 yeşil. Top 8 kez üst üste kırmızıya düştü. Bir sonraki turda siyah gelme olasılığı kaçtır?',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Çarkın 37 bölmesi',
        data: [
          { label: 'Kırmızı', value: 18, tone: 'err' },
          { label: 'Siyah', value: 18, tone: 'fg' },
          { label: 'Yeşil', value: 1, tone: 'ok' },
        ],
      },
      options: ['$\\frac{1}{2}$', '$\\frac{18}{37}$', '$\\frac{19}{37}$', '$\\frac{8}{9}$', '$\\frac{1}{37}$'],
      answer: 1,
      why: 'Çark önceki turları hatırlamaz. Siyah olasılığı her turda $\\frac{18}{37}$\'dir. $\\frac{1}{2}$ yeşili unutmaktan, $\\frac{8}{9}$ kumarbaz yanılgısından gelir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1713',
      who: 'Jacob Bernoulli',
      text: 'Bernoulli\'nin ölümünden sonra basılan *Ars Conjectandi* ("Tahmin Sanatı") kitabı, bu yasanın ilk ispatını içerir.\n\nBernoulli şunu sordu: olasılığı bilinmeyen bir olayı, deneyerek ne kadar güvenle tahmin edebiliriz?',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kumarhane tek oyunu kaybedebilir; milyonlarca oyunda kâr oranı garantidir.\n- Sigorta şirketi binlerce poliçeyle tazminat ortalamasını önceden bilir.\n- Seçim anketi ve ilaç denemesi, büyük örneklemin oranına güvenir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Göreli sıklık, çok denemede olasılığa yaklaşır.\n- Yaklaşma telafiyle değil, seyrelmeyle olur.\n- Bağımsız denemelerde geçmiş, geleceği değiştirmez.\n\nKarıştırma: **oran** yaklaşır; **sayıdaki fark** sıfıra gitmek zorunda değildir.',
      viz: {
        t: 'plot',
        x: [0, 1000],
        y: [0, 40],
        fns: [{ f: (x) => { const n = Math.min(1000, Math.max(1, Math.round(x))); return Math.abs(2 * Math.round(TOSS_RUN[n] * n) - n); }, from: 1, to: 1000, label: 'yazı ile tura sayısının farkı', tone: 'vio' }],
        legend: 'tr',
        xLabel: 'atış sayısı n',
      },
    },
  ],
  gens: [
    // expected count after many trials
    (r, lv) => {
      const events: { setup: string; event: string; n: number; d: number }[] =
        lv === 1
          ? [
              { setup: 'Hilesiz bir para atılıyor', event: 'Yazı gelmesi', n: 1, d: 2 },
              { setup: 'Hilesiz bir para atılıyor', event: 'Tura gelmesi', n: 1, d: 2 },
            ]
          : lv === 2
            ? [
                { setup: 'Hilesiz bir zar atılıyor', event: 'Sonucun 3\'ün katı olması', n: 2, d: 6 },
                { setup: 'Hilesiz bir zar atılıyor', event: 'Sonucun asal sayı olması', n: 3, d: 6 },
                { setup: 'Hilesiz bir zar atılıyor', event: 'Sonucun 5 olması', n: 1, d: 6 },
              ]
            : [
                { setup: 'İki hilesiz zar atılıyor', event: 'Toplamın 7 olması', n: 6, d: 36 },
                { setup: 'İki hilesiz zar atılıyor', event: 'Toplamın 10 olması', n: 3, d: 36 },
                { setup: 'İki hilesiz zar atılıyor', event: 'Toplamın 11 olması', n: 2, d: 36 },
              ];
      const e = r.pick(events);
      const total = r.int(2, 30) * (lv === 3 ? 36 : 6) * 10;
      const ans = (total * e.n) / e.d;
      return numQ({
        text: `${e.setup} ve bu deney $${tex(total)}$ kez tekrarlanıyor. ${e.event} yaklaşık kaç kez beklenir?`,
        ans,
        wrong: [total / 2, total - ans, ans / 2, total / e.d, (total * (e.n + 1)) / e.d],
        sol: [`Bir denemede olasılık: $${fr(e.n, e.d)}$`, 'Büyük sayılar yasası: göreli sıklık olasılığa yaklaşır.', `$${tex(total)} \\cdot ${fr(e.n, e.d)} = ${tex(ans)}$`],
      });
    },
    // gambler's fallacy
    (r, lv) => {
      const c = lv === 1
        ? r.pick([
            { what: 'Hilesiz bir para', past: 'tura', next: 'yazı', n: 1, d: 2 },
            { what: 'Hilesiz bir para', past: 'yazı', next: 'tura', n: 1, d: 2 },
          ])
        : lv === 2
          ? r.pick([
              { what: 'Hilesiz bir zar', past: '6\'dan farklı bir sayı', next: '6', n: 1, d: 6 },
              { what: 'Hilesiz bir zar', past: 'tek sayı', next: 'çift sayı', n: 1, d: 2 },
              { what: 'Hilesiz bir zar', past: '5 veya 6\'dan farklı bir sayı', next: '5 veya 6', n: 1, d: 3 },
            ])
          : r.pick([
              { what: 'Rulette (18 kırmızı, 18 siyah, 1 yeşil bölme) top', past: 'kırmızı', next: 'siyah', n: 18, d: 37 },
              { what: 'Rulette (18 kırmızı, 18 siyah, 1 yeşil bölme) top', past: 'siyah', next: 'yeşil', n: 1, d: 37 },
              { what: 'İçinde 3 kırmızı ve 1 mavi bilye olan torbadan (çekilen geri konarak)', past: 'kırmızı', next: 'mavi', n: 1, d: 4 },
            ]);
      const k = r.int(3, 9);
      const p = simp(c.n, c.d);
      return probQ({
        text: `${c.what} art arda $${k}$ kez ${c.past} geldi. Bir sonraki denemede ${c.next} gelme olasılığı kaçtır?`,
        ans: [p.n, p.d],
        wrong: [
          [1, 2],
          [p.d - p.n, p.d],
          [k, k + 1],
          [1, k + 1],
          [p.n, p.d * 2],
          [Math.min(p.n * 2, p.d), p.d],
        ],
        sol: ['Denemeler bağımsızdır: önceki sonuçlar sonrakini etkilemez.', `Olasılık her denemede aynıdır: $${fr(p.n, p.d)}$`],
      });
    },
    // dilution: an early excess does not need to be paid back
    (r, lv) => {
      const n = lv === 1 ? 10 : lv === 2 ? 20 : r.pick([40, 50]);
      const y = r.int(Math.ceil(n * 0.6), n);
      const N = lv === 1 ? r.pick([100, 200, 1000]) : lv === 2 ? r.pick([100, 200, 500, 1000]) : r.pick([200, 1000, 2000, 10000]);
      const M = N - n;
      const ans = (y + M / 2) / N;
      return numQ({
        text: `Hilesiz bir para $${n}$ kez atıldı ve $${y}$ yazı geldi. Sonraki $${tex(M)}$ atışın tam yarısı yazı gelirse, toplam $${tex(N)}$ atışta yazı oranı kaç olur?`,
        ans,
        wrong: [y / n, 0.5, y / N, (y + M) / N],
        sol: [`Sonraki atışlarda yazı: $${tex(M)} / 2 = ${tex(M / 2)}$`, `Toplam yazı: $${y} + ${tex(M / 2)} = ${tex(y + M / 2)}$`, `Oran: $${tex(y + M / 2)} / ${tex(N)} = ${tex(ans)}$`, 'İlk fazlalık telafi edilmedi; yalnız seyreldi.'],
      });
    },
  ],
};


// ---------------------------------------------------------------- Normal dağılım
const bell = (mu: number, s: number) => (x: number) => Math.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
// share of the population within k standard deviations (the 68–95–99,7 rule)
const WITHIN: Record<number, number> = { 1: 68, 2: 95, 3: 99.7 };

// number of ways to get each sum with n dice
function diceWays(n: number): number[] {
  let w = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(w.length + 6).fill(0);
    w.forEach((c, s) => {
      for (let f = 1; f <= 6; f++) next[s + f] += c;
    });
    w = next;
  }
  return w;
}

const normal: Lesson = {
  id: 'ileri-normal',
  goal: 'Normal dağılımı ortalama ve standart sapmayla tanıyabilir, 68–95–99,7 kuralıyla oran ve kişi sayısı hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '1000 yetişkinin boyunu ölç ve 5 cm\'lik gruplara ayır. Çoğu kişi ortadadır; çok kısa ve çok uzun kişi azdır.\n\nSütunların tepesi bir çana benzer. Bu biçim neden bu kadar sık çıkar?',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Örnek: 1000 kişinin boyu (cm)',
        data: [152.5, 157.5, 162.5, 167.5, 172.5, 177.5, 182.5, 187.5].map((m) => ({ label: String(m - 2.5), value: Math.round(1000 * 5 * bell(170, 7)(m)) })),
      },
    },
    {
      k: 'explain',
      text: 'Bu çan biçimli eğriye **normal dağılım** denir. Eğri, **ortalama** denilen $\\mu$ (mü) noktasında en yüksektir ve iki yanı birbirinin aynasıdır.\n\nEğrinin altındaki toplam alan 1\'dir. Bir aralığın üstündeki alan, o aralığa düşenlerin oranıdır.',
      rule: 'Normal dağılımın eğrisi ortalama $\\mu$ etrafında simetriktir; bir aralığın altındaki alan, o aralığa düşenlerin oranıdır.',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [0, 0.45],
        fns: [{ f: bell(0, 1), label: 'çan eğrisi', tone: 'acc' }],
        vlines: [0],
        pts: [{ x: 0, y: 0, label: 'μ' }],
      },
    },
    {
      k: 'explain',
      text: '**Standart sapma** $\\sigma$ (sigma), verilerin ortalamadan tipik uzaklığıdır. Eğrinin genişliğini o belirler.\n\nSürgüyle $\\sigma$\'yı değiştir. Alan hep 1 kaldığı için eğri genişleyince basıklaşır.',
      rule: '$\\sigma$ büyükse veriler yayılır ve eğri basık olur; $\\sigma$ küçükse veriler ortalamaya toplanır.',
      viz: {
        t: 'dyn',
        param: { label: 'σ', min: 0.5, max: 2, step: 0.125, value: 1 },
        view: (s) => ({
          t: 'plot',
          x: [-5, 5],
          y: [0, 0.85],
          fns: [
            { f: bell(0, 1), tone: 'dim', dash: true, label: 'σ = 1' },
            { f: bell(0, s), tone: 'acc' },
          ],
        }),
        caption: (s) => `$\\sigma = ${tex(s)}$: tepe yüksekliği yaklaşık $${tex(Math.round(bell(0, s)(0) * 100) / 100)}$`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'İki sınıfta sınav ortalaması $60$. A sınıfında $\\sigma = 5$, B sınıfında $\\sigma = 15$. Hangisi doğrudur?',
      options: ['A\'nın eğrisi daha basık ve geniştir', 'B\'nin eğrisi daha basık ve geniştir', 'İki eğri aynıdır', 'B\'nin tepesi daha sağdadır', 'A\'da 60\'tan uzak not daha çoktur'],
      answer: 1,
      why: 'Ortalamalar aynı, tepeler aynı yerde. $\\sigma$ büyük olan B\'de notlar daha çok yayılır; alan 1 kaldığı için eğri basıklaşır.',
    },
    {
      k: 'explain',
      text: 'Her normal dağılımda şu oranlar aynıdır:\n\n- $\\mu \\pm \\sigma$ arasında yaklaşık yüzde 68,\n- $\\mu \\pm 2\\sigma$ arasında yaklaşık yüzde 95,\n- $\\mu \\pm 3\\sigma$ arasında yaklaşık yüzde 99,7.\n\n$\\pm$ "artı eksi" diye okunur.',
      rule: '68–95–99,7 kuralı: normal dağılımda verilerin yaklaşık yüzde 68\'i $\\mu \\pm \\sigma$, yüzde 95\'i $\\mu \\pm 2\\sigma$, yüzde 99,7\'si $\\mu \\pm 3\\sigma$ arasındadır.',
      viz: {
        t: 'dyn',
        param: { label: 'Kaç $\\sigma$', min: 1, max: 3, value: 1 },
        view: (k) => ({
          t: 'plot',
          x: [-4, 4],
          y: [0, 0.45],
          fns: [{ f: bell(0, 1), tone: 'acc' }],
          area: { f: bell(0, 1), from: -k, to: k, tone: 'info' },
          vlines: [-k, k],
          xLabel: 'σ',
        }),
        caption: (k) => `$\\mu \\pm ${k === 1 ? '' : k}\\sigma$ arasında verilerin yaklaşık yüzde ${tr(WITHIN[k])}'${k === 1 ? 'i' : k === 2 ? 'i' : 'si'} bulunur.`,
      },
    },
    {
      k: 'example',
      text: 'Yetişkin boyları için $\\mu = 170$ cm, $\\sigma = 7$ cm olsun. Boyu $184$ cm\'den uzun olanlar yüzde kaçtır?',
      viz: {
        t: 'plot',
        x: [142, 198],
        y: [0, 0.065],
        fns: [{ f: bell(170, 7), tone: 'acc' }],
        areas: [
          { f: bell(170, 7), from: 156, to: 184, tone: 'info' },
          { f: bell(170, 7), from: 184, to: 198, tone: 'warn' },
        ],
        vlines: [156, 170, 184],
        hideNums: ['y'],
        xLabel: 'boy (cm)',
      },
      lines: [
        '$184 - 170 = 14 = 2 \\cdot 7$: $184$, ortalamanın $2\\sigma$ üstündedir.',
        '$156$ ile $184$ arasında yaklaşık yüzde 95 var.',
        'Dışarıda kalan: yüzde $100 - 95 = 5$',
        'Eğri simetrik: bu 5\'in yarısı solda, yarısı sağda.',
        '$184$\'ten uzun olanlar: yüzde $2,5$',
      ],
    },
    {
      k: 'input',
      text: 'Bir sınavda puanlar normal dağılıyor: $\\mu = 60$, $\\sigma = 10$. Öğrencilerin yüzde kaçı $70$\'ten yüksek puan almıştır?',
      answer: 16,
      unit: '%',
      viz: {
        t: 'plot',
        x: [25, 95],
        y: [0, 0.045],
        fns: [{ f: bell(60, 10), tone: 'acc' }],
        area: { f: bell(60, 10), from: 70, to: 95, tone: 'warn' },
        vlines: [60, 70],
        hideNums: ['y'],
        xLabel: 'puan',
      },
      hints: ['$70$, ortalamanın kaç $\\sigma$ üstünde?', '$50$ ile $70$ arasında yüzde 68 var. Dışarıda kalanı ikiye böl.'],
      solution: '$70 = \\mu + \\sigma$. Dışarıda yüzde $100 - 68 = 32$ kalır. Simetriden sağ taraf: yüzde $16$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her veri normal dağılmaz. Gelir dağılımında birkaç kişi çok zengindir; eğri sağa uzanır, simetrik değildir.\n\n68–95–99,7 kuralını yalnız verinin çan biçimli olduğunu bildiğinde kullan.',
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [0, 0.9],
        fns: [{ f: (x) => (x <= 0 ? 0 : Math.exp(-(Math.log(x) ** 2) / (2 * 0.36)) / (x * 0.6 * Math.sqrt(2 * Math.PI))), from: 0.02, to: 5, label: 'gelir dağılımı', tone: 'acc' }],
        texts: [{ at: [3.4, 0.2], s: 'uzun sağ kuyruk', tone: 'warn' }],
        legend: 'tr',
        hideNums: ['x', 'y'],
        xLabel: 'gelir',
      },
    },
    {
      k: 'example',
      text: 'Çan neden sık çıkar? Boy gibi bir ölçü, birçok küçük bağımsız etkinin toplamıdır. Zarla dene: sürgüyle zar sayısını artır.',
      viz: {
        t: 'dyn',
        param: { label: 'Zar sayısı', min: 1, max: 4, value: 2 },
        view: (n) => ({
          t: 'chart',
          kind: 'bar',
          data: diceWays(n)
            .map((c, s) => ({ label: String(s), value: c }))
            .filter((d) => Number(d.label) >= n),
        }),
        caption: (n) => `$${n}$ zarın toplamı: her toplamın kaç yolla elde edildiği`,
      },
      lines: [
        'İki zarda toplam $2$ tek yolla gelir: $1 + 1$',
        'Toplam $7$ altı yolla gelir: $1 + 6$, $2 + 5$, $3 + 4$, $4 + 3$, $5 + 2$, $6 + 1$',
        'Ortadaki toplamlara giden yol çok, uçlara giden az.',
        'Zar ekledikçe fark büyür, sütunlar çana döner.',
        'Bu olgunun kesin hâline **merkezi limit teoremi** denir.',
      ],
    },
    {
      k: 'quiz',
      text: 'Boylar için $\\mu = 170$ cm, $\\sigma = 7$ cm. Boyu $156$ ile $170$ cm arasında olanlar yüzde kaçtır?',
      viz: {
        t: 'plot',
        x: [142, 198],
        y: [0, 0.065],
        fns: [{ f: bell(170, 7), tone: 'acc' }],
        area: { f: bell(170, 7), from: 156, to: 170, tone: 'warn' },
        vlines: [156, 170],
        hideNums: ['y'],
        xLabel: 'boy (cm)',
      },
      options: ['Yüzde 95', 'Yüzde 34', 'Yüzde 68', 'Yüzde 47,5', 'Yüzde 2,5'],
      answer: 3,
      why: '$156 = 170 - 2 \\cdot 7$. $156$ ile $184$ arası yüzde 95. Simetriden yarısı solda: yüzde $47,5$. Yüzde 95, yarıya bölmeyi unutmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1733 – 1809',
      who: 'Abraham de Moivre ve Carl Friedrich Gauss',
      text: 'De Moivre, çok sayıda para atışının sonuçlarının çan eğrisine yaklaştığını gösterdi. Gauss, gökbilimde ölçüm hatalarını incelerken aynı eğriyi kullandı.\n\nBu yüzden eğriye **Gauss eğrisi** de denir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Fabrika, üretilen vidaların çapını izler; $\\mu \\pm 3\\sigma$ dışına çıkan vida bir arızayı haber verir.\n- Bebek boy ve kilo çizelgeleri normal dağılıma dayanır.\n- Fizikte ölçüm sonucu "değer $\\pm$ hata" biçiminde yazılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Normal dağılım: $\\mu$ etrafında simetrik çan.\n- $\\sigma$ genişliği belirler.\n- Yüzde 68, 95, 99,7: $1$, $2$, $3$ standart sapma.\n\nKarıştırma: **"arasında yüzde 95"** ile **"üstünde yüzde 2,5"** aynı kuraldan çıkar; ikincisinde yarıya bölersin.',
    },
  ],
  gens: [
    // percentages from the 68–95–99,7 rule
    (r, lv) => {
      const mu = r.int(10, 30) * 5;
      const s = r.int(2, 8);
      const k = r.int(1, 3) as 1 | 2 | 3;
      const P = WITHIN[k];
      let text: string;
      let ans: number;
      let sol: string[];
      let wrong: number[];
      if (lv === 1) {
        text = `Bir ölçüm normal dağılıyor: $\\mu = ${mu}$, $\\sigma = ${s}$. Ölçümlerin yüzde kaçı $${mu - k * s}$ ile $${mu + k * s}$ arasındadır?`;
        ans = P;
        wrong = [P / 2, 100 - P, WITHIN[k === 1 ? 2 : 1], 50];
        sol = [`$${mu + k * s} - ${mu} = ${k * s} = ${k} \\sigma$`, `Aralık $\\mu \\pm ${k}\\sigma$: yüzde ${tr(P)}`];
      } else if (lv === 2) {
        const above = r.bool();
        ans = (100 - P) / 2;
        text = above
          ? `Bir ölçüm normal dağılıyor: $\\mu = ${mu}$, $\\sigma = ${s}$. Ölçümlerin yüzde kaçı $${mu + k * s}$ değerinden büyüktür?`
          : `Bir ölçüm normal dağılıyor: $\\mu = ${mu}$, $\\sigma = ${s}$. Ölçümlerin yüzde kaçı $${mu - k * s}$ değerinden küçüktür?`;
        wrong = [100 - P, P, P / 2, 50 + P / 2];
        sol = [`Sınır, ortalamadan $${k}\\sigma$ uzakta.`, `$\\mu \\pm ${k}\\sigma$ dışında yüzde $100 - ${tex(P)} = ${tex(100 - P)}$`, `Simetriden yarısı bir yanda: yüzde ${tr(ans)}`];
      } else {
        const a = r.int(1, 3);
        let b = r.int(1, 3);
        if (b === a) b = a === 3 ? 1 : a + 1;
        ans = (WITHIN[a] + WITHIN[b]) / 2;
        text = `Bir ölçüm normal dağılıyor: $\\mu = ${mu}$, $\\sigma = ${s}$. Ölçümlerin yüzde kaçı $${mu - a * s}$ ile $${mu + b * s}$ arasındadır?`;
        wrong = [50 + WITHIN[b] / 2, WITHIN[Math.max(a, b)], WITHIN[Math.min(a, b)], (WITHIN[a] + WITHIN[b]) / 4];
        sol = [
          `Sol sınır $\\mu - ${a}\\sigma$, sağ sınır $\\mu + ${b}\\sigma$.`,
          `Ortalamanın solunda: yüzde ${tr(WITHIN[a])} / 2 = ${tr(WITHIN[a] / 2)}`,
          `Ortalamanın sağında: yüzde ${tr(WITHIN[b])} / 2 = ${tr(WITHIN[b] / 2)}`,
          `Toplam: yüzde ${tr(ans)}`,
        ];
      }
      return numQ({ text, ans, wrong, sol, fmt: pct });
    },
    // z-score: how many standard deviations from the mean
    (r, lv) => {
      const mu = r.int(8, 16) * 5;
      const s = r.int(2, 6) * 2;
      if (lv === 3) {
        const z = r.pick([-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]);
        const x = mu + z * s;
        const [who, whose] = r.pick([
          ['Ece', 'Ece\'nin'],
          ['Can', 'Can\'ın'],
          ['Elif', 'Elif\'in'],
          ['Deniz', 'Deniz\'in'],
        ]);
        return numQ({
          text: `Bir sınavda $\\mu = ${mu}$, $\\sigma = ${s}$. ${whose} puanı ortalamanın $${tex(Math.abs(z))}$ standart sapma ${z < 0 ? 'altında' : 'üstünde'}. ${who} kaç puan almıştır?`,
          ans: x,
          wrong: [mu - z * s, mu + z, z * s, mu + 2 * z * s],
          sol: [`Puan $= \\mu + z \\cdot \\sigma$, burada $z = ${tex(z)}$`, `$${mu} + (${tex(z)}) \\cdot ${s} = ${tex(x)}$`],
        });
      }
      const z = lv === 1 ? r.int(1, 3) : r.pick([-3, -2.5, -2, -1.5, -1, -0.5, 0.5, 1.5, 2.5]);
      const x = mu + z * s;
      return numQ({
        text: `Bir sınavda $\\mu = ${mu}$, $\\sigma = ${s}$. $${tex(x)}$ puan, ortalamanın kaç standart sapma uzağındadır? (Altındaysa sonucu negatif yaz. Bu sayıya **z değeri** denir.)`,
        ans: z,
        wrong: [x - mu, -z, s / (x - mu), z * 2, z / 2],
        positive: false,
        sol: [`$z = \\frac{x - \\mu}{\\sigma}$`, `$z = \\frac{${tex(x)} - ${mu}}{${s}} = \\frac{${tex(x - mu)}}{${s}} = ${tex(z)}$`],
      });
    },
    // how many people in an interval
    (r, lv) => {
      const N = r.int(1, 15) * 200;
      const mu = r.int(160, 175);
      const s = r.int(5, 8);
      let text: string;
      let p: number;
      let sol: string[];
      if (lv === 1) {
        const k = r.int(1, 2);
        p = WITHIN[k];
        text = `Bir okulda $${tex(N)}$ öğrencinin boyu normal dağılıyor: $\\mu = ${mu}$ cm, $\\sigma = ${s}$ cm. Yaklaşık kaç öğrencinin boyu $${mu - k * s}$ ile $${mu + k * s}$ cm arasındadır?`;
        sol = [`Aralık $\\mu \\pm ${k}\\sigma$: yüzde ${p}`, `$${tex(N)} \\cdot ${tex(p / 100)} = ${tex((N * p) / 100)}$`];
      } else if (lv === 2) {
        const k = r.int(1, 2);
        p = (100 - WITHIN[k]) / 2;
        text = `Bir okulda $${tex(N)}$ öğrencinin boyu normal dağılıyor: $\\mu = ${mu}$ cm, $\\sigma = ${s}$ cm. Yaklaşık kaç öğrencinin boyu $${mu + k * s}$ cm\'den uzundur?`;
        sol = [`Sınır $\\mu + ${k}\\sigma$. Dışarıda yüzde ${100 - WITHIN[k]}, sağ yanda yarısı: yüzde ${tr(p)}`, `$${tex(N)} \\cdot ${tex(p / 100)} = ${tex((N * p) / 100)}$`];
      } else {
        const [a, b] = r.pick([
          [2, 1],
          [1, 2],
        ]);
        p = (WITHIN[a] + WITHIN[b]) / 2;
        text = `Bir okulda $${tex(N)}$ öğrencinin boyu normal dağılıyor: $\\mu = ${mu}$ cm, $\\sigma = ${s}$ cm. Yaklaşık kaç öğrencinin boyu $${mu - a * s}$ ile $${mu + b * s}$ cm arasındadır?`;
        sol = [`Solda: yüzde ${tr(WITHIN[a])} / 2 = ${tr(WITHIN[a] / 2)}`, `Sağda: yüzde ${tr(WITHIN[b])} / 2 = ${tr(WITHIN[b] / 2)}`, `Toplam yüzde ${tr(p)}`, `$${tex(N)} \\cdot ${tex(p / 100)} = ${tex((N * p) / 100)}$`];
      }
      const ans = (N * p) / 100;
      return numQ({
        text,
        ans,
        wrong: [(N * 68) / 100 === ans ? (N * 95) / 100 : (N * 68) / 100, N - ans, ans * 2, ans / 2, (N * 34) / 100],
        sol,
      });
    },
  ],
};

// ---------------------------------------------------------------- Monte Carlo
// fixed "random" points (the same for every learner)
const MC_N = [10, 50, 100, 500, 1000, 5000, 10000, 50000, 100000];
const MC: { pts: [number, number][]; est: number[] } = (() => {
  const r = rng(1);
  const u = () => r.int(0, 1_000_000) / 500_000 - 1;
  const pts: [number, number][] = [];
  const est: number[] = [];
  let inside = 0;
  let k = 0;
  for (let i = 1; i <= 100000; i++) {
    const x = u();
    const y = u();
    if (i <= 40) pts.push([x, y]);
    if (x * x + y * y <= 1) inside++;
    if (i === MC_N[k]) {
      est.push((4 * inside) / i);
      k++;
    }
  }
  return { pts, est };
})();

// a lake on a 2 × 2 map: its shore in polar form, and fixed grains of sand
const lakeR = (t: number) => 0.65 + 0.15 * Math.cos(3 * t) + 0.08 * Math.sin(2 * t);
const SAND: { x: number; y: number; wet: boolean }[] = (() => {
  const r = rng(5);
  const u = () => r.int(0, 1_000_000) / 500_000 - 1;
  return Array.from({ length: 300 }, () => {
    const x = u();
    const y = u();
    return { x, y, wet: Math.hypot(x, y) <= lakeR(Math.atan2(y, x)) };
  });
})();
const SQUARE: { a: [number, number]; b: [number, number] }[] = [
  { a: [-1, -1], b: [1, -1] },
  { a: [1, -1], b: [1, 1] },
  { a: [1, 1], b: [-1, 1] },
  { a: [-1, 1], b: [-1, -1] },
];

const monte: Lesson = {
  id: 'ileri-monte-carlo',
  goal: 'Rastgele noktalarla π\'yi ve bir alanı tahmin edebilir, tahminin hatasının nokta sayısıyla nasıl küçüldüğünü açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Haritada eğri kıyılı bir gölün alanını bulmak istiyorsun. Formül yok.\n\nHaritayı yere koy ve üstüne gözü kapalı çok sayıda kum tanesi serp. Göle düşen tanelerin oranı sana ne söyler?',
      viz: {
        t: 'dyn',
        param: { label: 'Kum tanesi', min: 15, max: 300, step: 15, value: 15 },
        view: (n) => ({
          t: 'plot',
          x: [-1.1, 1.1],
          y: [-1.1, 1.1],
          equal: true,
          bare: true,
          curves: [{ p: (t) => [lakeR(t) * Math.cos(t), lakeR(t) * Math.sin(t)], t: [0, 2 * Math.PI], tone: 'info' }],
          segs: SQUARE,
          pts: SAND.slice(0, n).map((g) => ({ x: g.x, y: g.y, tone: g.wet ? 'ok' : 'err' })),
        }),
        caption: (n) => {
          const k = SAND.slice(0, n).filter((g) => g.wet).length;
          return `$${n}$ tanenin $${k}$ tanesi göle düştü: oran $${tex(Math.round((k / n) * 1000) / 1000)}$`;
        },
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Kenarı $2$ olan karenin içine yarıçapı $1$ olan bir daire çiz. Kareye rastgele nokta at.\n\nDaireye düşen noktaların oranı, daire alanının kare alanına oranına yaklaşır. Rastgelelikle hesap yapan bu yönteme **Monte Carlo yöntemi** denir.',
      rule: 'Kareye rastgele atılan noktalar için: $\\pi \\approx 4 \\cdot \\frac{\\text{daireye düşen}}{\\text{toplam}}$',
      viz: {
        t: 'plot',
        x: [-1.3, 1.3],
        y: [-1.3, 1.3],
        equal: true,
        fns: [
          { f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), from: -1, to: 1, tone: 'info' },
          { f: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), from: -1, to: 1, tone: 'info' },
        ],
        segs: SQUARE,
        pts: MC.pts.map(([x, y]) => ({ x, y, tone: x * x + y * y <= 1 ? 'ok' : 'err' })),
      },
    },
    {
      k: 'example',
      text: 'İspat fikri: neden $4 \\cdot \\frac{\\text{içeride}}{\\text{toplam}}$ sayısı $\\pi$\'ye yaklaşır?',
      viz: {
        t: 'plot',
        x: [-1.3, 1.3],
        y: [-1.3, 1.3],
        equal: true,
        bare: true,
        area: { f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), g: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), from: -1, to: 1, tone: 'info' },
        segs: SQUARE,
        texts: [
          { at: [0, 0.2], s: 'daire: π · 1² = π', tone: 'info' },
          { at: [0, 1.17], s: 'kare: 2 · 2 = 4' },
        ],
      },
      lines: [
        'Nokta karenin her yerine eşit şansla düşer. Bir bölgeye düşme olasılığı = bölge alanı / kare alanı.',
        'Daire alanı: $\\pi \\cdot 1^2 = \\pi$. Kare alanı: $2 \\cdot 2 = 4$',
        'Daireye düşme olasılığı: $p = \\frac{\\pi}{4}$',
        'Büyük sayılar yasası: içeride / toplam oranı $\\frac{\\pi}{4}$\'e yaklaşır.',
        'Oranı 4 ile çarp: sonuç $\\pi$\'ye yaklaşır.',
      ],
    },
    {
      k: 'quiz',
      text: 'Kareye $1000$ nokta atıldı. $785$ tanesi daireye düştü. $\\pi$ için tahmin kaçtır?',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: '1000 nokta',
        data: [
          { label: 'Daireye düşen', value: 785, tone: 'ok' },
          { label: 'Dışarıda kalan', value: 215, tone: 'err' },
        ],
      },
      options: ['$0,785$', '$3,14$', '$7,85$', '$1,57$', '$3,0$'],
      answer: 1,
      why: '$4 \\cdot \\frac{785}{1000} = 4 \\cdot 0,785 = 3,14$. $0,785$, 4 ile çarpmayı unutmaktır; $1,57$, 2 ile çarpmaktır.',
    },
    {
      k: 'explain',
      text: 'Aşağıdaki değerler bilgisayarın tek bir deneyinden. Sürgüyle nokta sayısını artır ve tahminin $\\pi \\approx 3,1416$ çizgisine nasıl yaklaştığını izle.',
      viz: {
        t: 'dyn',
        param: { label: 'Aşama', min: 1, max: 9, value: 1 },
        view: (v) => ({
          t: 'plot',
          x: [0, 9.5],
          y: [2.4, 3.8],
          hlines: [Math.PI],
          pts: MC.est.slice(0, v).map((e, i) => ({ x: i + 1, y: e, tone: i === v - 1 ? 'acc' : 'dim' })),
          xLabel: 'aşama',
          yLabel: 'π tahmini',
        }),
        caption: (v) => `$${tex(MC_N[v - 1])}$ noktayla tahmin: $${tex(Math.round(MC.est[v - 1] * 10000) / 10000)}$`,
        play: true,
      },
    },
    {
      k: 'input',
      text: 'Kareye $500$ nokta atıldı. $390$ tanesi daireye düştü. $\\pi$ için tahmin kaçtır?',
      answer: '3,12',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: '500 nokta',
        data: [
          { label: 'Daireye düşen', value: 390, tone: 'ok' },
          { label: 'Dışarıda kalan', value: 110, tone: 'err' },
        ],
      },
      hints: ['Önce oranı bul: $\\frac{390}{500}$', 'Oran $0,78$. Şimdi 4 ile çarp.'],
      solution: '$4 \\cdot \\frac{390}{500} = 4 \\cdot 0,78 = 3,12$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Monte Carlo yavaş yaklaşır. Hata yaklaşık $\\frac{1}{\\sqrt{n}}$ ile orantılıdır ($n$: nokta sayısı).\n\nHatayı 10 kat küçültmek için 100 kat fazla nokta gerekir. $\\pi$\'nin basamaklarını bulmak için iyi bir yol değildir.',
      rule: 'Monte Carlo hatası yaklaşık $\\frac{1}{\\sqrt{n}}$ ile orantılıdır: hatayı $k$ kat küçültmek için $k^2$ kat fazla nokta gerekir.',
      viz: {
        t: 'table',
        head: ['nokta sayısı $n$', 'hata $\\approx \\frac{1}{\\sqrt{n}}$'],
        rows: [
          ['$100$', '$0{,}1$'],
          [{ s: '$10\\,000$', tone: 'info' }, { s: '$0{,}01$', tone: 'ok' }],
          [{ s: '$1\\,000\\,000$', tone: 'info' }, { s: '$0{,}001$', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'example',
      text: 'Birim karede ($0 \\le x \\le 1$, $0 \\le y \\le 1$) $y = x^2$ eğrisinin altındaki alanı tahmin et. $1000$ noktadan $334$\'ü eğrinin altına düştü.',
      viz: {
        t: 'plot',
        x: [0, 1.1],
        y: [0, 1.1],
        fns: [{ f: (x) => x * x, label: 'y = x²', from: 0, to: 1, tone: 'acc' }],
        area: { f: (x) => x * x, from: 0, to: 1, tone: 'info' },
        vlines: [1],
        hlines: [1],
      },
      lines: [
        'Kare alanı: $1 \\cdot 1 = 1$',
        'Altta kalma oranı: $\\frac{334}{1000} = 0,334$',
        'Tahmin: alan $\\approx 1 \\cdot 0,334 = 0,334$',
        'Gerçek değer integralle: $\\int_0^1 x^2 \\, dx = \\frac{1}{3} \\approx 0,333$',
        'Yöntem, integralini bilmediğimiz eğrilerde de çalışır.',
      ],
    },
    {
      k: 'quiz',
      text: 'Bir Monte Carlo hesabının hatasını **yarıya** indirmek için nokta sayısı kaç katına çıkmalıdır?',
      options: ['$2$ katına', '$1,5$ katına', '$8$ katına', '$4$ katına', '$16$ katına'],
      answer: 3,
      why: 'Hata $\\frac{1}{\\sqrt{n}}$ ile orantılı. $\\frac{1}{\\sqrt{4n}} = \\frac{1}{2} \\cdot \\frac{1}{\\sqrt{n}}$. Yani $4$ kat nokta gerekir. "2 kat" hatayı doğru orantılı sanmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1946 dolayı',
      who: 'Stanislaw Ulam ve John von Neumann',
      text: 'Ulam hastayken bir iskambil falının başarı şansını düşündü. Hesap çok zordu; "çok kez oynayıp saymak daha kolay" dedi.\n\nVon Neumann ile bu fikri Los Alamos\'ta ilk bilgisayarlarda nötron hesaplarına uyguladılar. Ad, Monako\'daki ünlü kumarhaneden gelir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Hava tahmini: model, biraz farklı başlangıçlarla onlarca kez çalıştırılır; "yüzde 70 yağmur" bu sayımdan çıkar.\n- Finans: bir yatırımın binlerce olası geleceği denenir, kayıp riski ölçülür.\n- Animasyon filmlerinde ışık, rastgele seçilen ışınlarla hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Rastgele nokta at, bölgeye düşenleri say: oran, alan oranına yaklaşır.\n- $\\pi \\approx 4 \\cdot \\frac{\\text{içeride}}{\\text{toplam}}$\n- Hata $\\frac{1}{\\sqrt{n}}$ gibi küçülür.\n\nKarıştırma: **oran** $\\frac{\\pi}{4}$\'e yaklaşır; $\\pi$\'yi bulmak için 4 ile çarparsın.',
    },
  ],
  gens: [
    // estimate π
    (r, lv) => {
      const n = lv === 1 ? r.pick([100, 200, 500]) : lv === 2 ? r.pick([400, 800, 1000, 2000]) : r.pick([2500, 4000, 5000, 8000]);
      const k = Math.round(n * (0.785 + r.int(-8, 8) / 400));
      const ans = (4 * k) / n;
      return numQ({
        text: `Kenarı $2$ olan bir karenin içine yarıçapı $1$ olan daire çizildi. Kareye $${tex(n)}$ rastgele nokta atıldı; $${tex(k)}$ tanesi daireye düştü. $\\pi$ için tahmin kaçtır?`,
        ans,
        wrong: [k / n, (2 * k) / n, (8 * k) / n, (4 * (n - k)) / n],
        sol: [`Oran: $\\frac{${tex(k)}}{${tex(n)}} = ${tex(k / n)}$`, `Bu oran $\\frac{\\pi}{4}$\'e yaklaşır.`, `$\\pi \\approx 4 \\cdot ${tex(k / n)} = ${tex(ans)}$`],
      });
    },
    // estimate an area inside a rectangle
    (r, lv) => {
      const w = lv === 1 ? r.int(2, 10) : r.int(3, 12);
      const h = lv === 1 ? w : r.int(2, 10);
      const n = r.pick([100, 200, 400, 500, 1000]);
      const k = Math.round((n * r.int(10, 90)) / 100);
      const box = w * h;
      if (lv === 3) {
        // reverse: the area is known, how many points are expected inside?
        const area = r.int(1, box - 1);
        const N = box * r.int(5, 50);
        const ans = (N * area) / box;
        return numQ({
          text: `$${w} \\times ${h}$ boyutlu bir dikdörtgenin içinde alanı $${area}$ birimkare olan bir bölge var. Dikdörtgene $${tex(N)}$ rastgele nokta atılırsa, bölgeye yaklaşık kaç nokta düşmesi beklenir?`,
          ans,
          wrong: [N / area, (N * area) / (2 * box), N - ans, area],
          sol: [`Düşme olasılığı: $\\frac{${area}}{${box}}$`, `Beklenen sayı: $${tex(N)} \\cdot \\frac{${area}}{${box}} = ${tex(ans)}$`],
        });
      }
      const ans = (box * k) / n;
      return numQ({
        text: `$${w} \\times ${h}$ boyutlu bir dikdörtgen haritanın içinde bir göl var. Dikdörtgene $${n}$ rastgele nokta atıldı; $${k}$ tanesi göle düştü. Gölün alanı yaklaşık kaç birimkaredir?`,
        ans,
        wrong: [k / n, box - ans, (w + h) * 2 * (k / n), k],
        sol: [`Dikdörtgen alanı: $${w} \\cdot ${h} = ${box}$`, `Göle düşme oranı: $\\frac{${k}}{${n}} = ${tex(k / n)}$`, `Alan $\\approx ${box} \\cdot ${tex(k / n)} = ${tex(ans)}$`],
      });
    },
    // the error falls like 1/√n
    (r, lv) => {
      if (lv === 3) {
        const c = r.int(1, 9);
        const e = r.pick([0.1, 0.05, 0.02, 0.01]);
        const ans = Math.round((c / e) ** 2);
        return numQ({
          text: `Bir Monte Carlo hesabında $n$ noktayla hata yaklaşık $\\frac{${c}}{\\sqrt{n}}$. Hatanın $${tex(e)}$ olması için yaklaşık kaç nokta gerekir?`,
          ans,
          wrong: [Math.round(c / e), Math.round((1 / e) ** 2), Math.round(c / (e * e)), Math.round(Math.sqrt(c / e))],
          sol: [`$\\frac{${c}}{\\sqrt{n}} = ${tex(e)}$ ise $\\sqrt{n} = \\frac{${c}}{${tex(e)}} = ${tex(c / e)}$`, `$n = ${tex(c / e)}^2 = ${tex(ans)}$`],
        });
      }
      const n = r.pick([100, 200, 500, 1000, 2000, 5000]);
      const k = lv === 1 ? r.int(2, 3) : r.int(4, 10);
      const ans = n * k * k;
      return numQ({
        text: `Bir Monte Carlo tahmini $${tex(n)}$ noktayla yapıldı. Hatayı $${k}$ kat küçültmek için yaklaşık kaç nokta gerekir?`,
        ans,
        wrong: [n * k, n * k * k * k, n * 2 * k, n * k + n],
        sol: [`Hata $\\frac{1}{\\sqrt{n}}$ ile orantılı.`, `Hatayı $${k}$ kat küçültmek için $\\sqrt{n}$ $${k}$ kat, $n$ ise $${k}^2 = ${k * k}$ kat artmalı.`, `$${tex(n)} \\cdot ${k * k} = ${tex(ans)}$`],
      });
    },
  ],
};

export default [beklenen, buyuk, normal, monte] satisfies Lesson[];

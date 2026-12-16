// AYT · Fonksiyonlarda uygulamalar
import type { Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { poly, sgn, sqrtTex, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
/** a point as an option: $(2, -3)$ */
const pt = (x: number, y: number): string => `$(${tex(x)}, ${tex(y)})$`;
/** ' + 2', ' − 2' or '' for a plain-text label */
const plus = (k: number): string => (k === 0 ? '' : k > 0 ? ` + ${tr(k)}` : ` − ${tr(-k)}`);
/** 'x − 2', 'x + 3' or 'x' for a plain-text label */
const xm = (h: number): string => (h === 0 ? 'x' : h > 0 ? `x − ${tr(h)}` : `x + ${tr(-h)}`);
/** a shift in words: 3 birim sağa, 2 birim aşağı */
const hor = (h: number): string => `${Math.abs(h)} birim ${h > 0 ? 'sağa' : 'sola'}`;
const ver = (v: number): string => `${Math.abs(v)} birim ${v > 0 ? 'yukarı' : 'aşağı'}`;

// ---------------------------------------------------------------- Grafik dönüşümleri
const donusum: Lesson = {
  id: 'ayt-fonk-donusum',
  goal: 'f(x) + k, f(x − h), −f(x), f(−x) ve k · f(x) grafiklerini f(x) grafiğinden çizebilir, bir noktanın nereye taşındığını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$y = x^2$ grafiğini biliyorsun. Peki $y = (x - 3)^2 + 1$ nasıl görünür? Yeni bir tablo yapman gerekmez.\n\nİkinci grafik birincinin aynısıdır; yalnız yeri değişmiştir. Formüldeki her küçük değişiklik grafiğe bir hareket yaptırır. Bu derste o hareketleri okuyacaksın.',
      viz: {
        t: 'plot',
        x: [-3, 6],
        y: [-1, 8],
        fns: [
          { f: (x) => x * x, label: 'y = x²', tone: 'dim', dash: true },
          { f: (x) => (x - 3) ** 2 + 1, label: 'y = (x − 3)² + 1', tone: 'acc' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$y = f(x) + k$ grafiğinde her $x$ için $y$ değeri $k$ kadar değişir. Her nokta dikey olarak $k$ birim kayar. Biçim değişmeden yapılan bu kaydırmaya **öteleme** denir.\n\n$k > 0$ ise yukarı, $k < 0$ ise aşağı. Sürgüyle $k$ değerini değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -3, max: 3, value: 2 },
        view: (k) => ({
          t: 'plot',
          x: [-4, 4],
          y: [-4, 8],
          fns: [
            { f: (x) => x * x, label: 'y = x²', tone: 'dim', dash: true },
            { f: (x) => x * x + k, label: `y = x²${plus(k)}`, tone: 'acc' },
          ],
          pts: [{ x: 0, y: k, tone: 'warn' }],
        }),
        caption: (k) => (k === 0 ? 'Değişiklik yok: $k = 0$.' : `Her nokta $${Math.abs(k)}$ birim ${k > 0 ? 'yukarı' : 'aşağı'} kaydı. $(0, 0)$ noktası $(0, ${k})$ oldu.`),
      },
      rule: '$y = f(x) + k$: grafik $k$ birim yukarı ($k < 0$ ise aşağı) ötelenir. $(a, b)$ noktası $(a, b + k)$ olur.',
    },
    {
      k: 'explain',
      text: '$y = f(x - h)$ grafiğinde parantezin içi $x - h$ olur. Eski grafikte $x = 0$ noktasındaki değer, şimdi $x - h = 0$, yani $x = h$ noktasında çıkar.\n\nBu yüzden $h > 0$ iken grafik **sağa** kayar. Parantezdeki eksi işareti seni yanıltmasın.',
      viz: {
        t: 'dyn',
        param: { label: 'h', min: -3, max: 3, value: 2 },
        view: (h) => ({
          t: 'plot',
          x: [-5, 5],
          y: [-1, 8],
          fns: [
            { f: (x) => x * x, label: 'y = x²', tone: 'dim', dash: true },
            { f: (x) => (x - h) ** 2, label: h === 0 ? 'y = x²' : `y = (${xm(h)})²`, tone: 'acc' },
          ],
          pts: [{ x: h, y: 0, tone: 'warn' }],
        }),
        caption: (h) => (h === 0 ? 'Değişiklik yok: $h = 0$.' : `$x = ${h}$ yazınca parantezin içi $0$ olur. Grafik $${Math.abs(h)}$ birim ${h > 0 ? 'sağa' : 'sola'} kaydı.`),
      },
      rule: '$y = f(x - h)$: grafik $h$ birim sağa ($h < 0$ ise sola) ötelenir. $(a, b)$ noktası $(a + h, b)$ olur.',
    },
    {
      k: 'quiz',
      text: '$y = f(x + 2) - 3$ grafiği, $y = f(x)$ grafiğinden nasıl elde edilir?',
      options: ['2 birim sağa, 3 birim aşağı', '2 birim sola, 3 birim aşağı', '2 birim sola, 3 birim yukarı', '3 birim sola, 2 birim aşağı', '2 birim sağa, 3 birim yukarı'],
      answer: 1,
      why: '$x + 2 = x - (-2)$, yani $h = -2$: grafik sola kayar. Dışarıdaki $-3$ grafiği aşağı indirir. "Sağa" diyen, parantezdeki artıyı yanlış okumuştur.',
    },
    {
      k: 'explain',
      text: '$y = -f(x)$: her $y$ değeri işaret değiştirir. $(a, b)$ noktası $(a, -b)$ olur; grafik $x$ eksenine göre yansır.\n\n$y = f(-x)$: yeni fonksiyon $-a$ noktasında $f(a)$ değerini alır. $(a, b)$ noktası $(-a, b)$ olur; grafik $y$ eksenine göre yansır.',
      viz: {
        t: 'plot',
        x: [-5, 5],
        y: [-5, 6],
        fns: [
          { f: (x) => (x - 2) ** 2 - 1, label: 'y = f(x)', tone: 'acc' },
          { f: (x) => (x + 2) ** 2 - 1, label: 'y = f(−x)', tone: 'info', dash: true },
          { f: (x) => -((x - 2) ** 2) + 1, label: 'y = −f(x)', tone: 'warn', dash: true },
        ],
      },
      rule: '$y = -f(x)$: $x$ eksenine göre simetri, $(a, b) \\to (a, -b)$. $y = f(-x)$: $y$ eksenine göre simetri, $(a, b) \\to (-a, b)$.',
    },
    {
      k: 'explain',
      text: '$y = k \\cdot f(x)$: her $y$ değeri $k$ ile çarpılır. $k > 1$ ise grafik dikey olarak uzar, $0 < k < 1$ ise basılır. $k < 0$ ise ayrıca ters döner.\n\n$f(x) = 0$ olan noktalar yerinde kalır, çünkü $k \\cdot 0 = 0$.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -2, max: 3, step: 0.5, value: 2 },
        view: (k) => ({
          t: 'plot',
          x: [-3, 3],
          y: [-6, 8],
          fns: [
            { f: (x) => x * x - 1, label: 'y = x² − 1', tone: 'dim', dash: true },
            { f: (x) => k * (x * x - 1), label: `y = ${tr(k)}(x² − 1)`, tone: 'acc' },
          ],
          pts: [
            { x: -1, y: 0, tone: 'ok' },
            { x: 1, y: 0, tone: 'ok' },
          ],
        }),
        caption: (k) =>
          k === 0
            ? '$k = 0$: her değer $0$ oldu; grafik $x$ eksenine yapıştı.'
            : `Her $y$ değeri $${tex(k)}$ ile çarpıldı${k < 0 ? ' ve grafik ters döndü' : ''}. Kökler ($x = \\pm 1$) yerinde kaldı.`,
      },
      rule: '$y = k \\cdot f(x)$: $(a, b)$ noktası $(a, kb)$ olur. Grafik dikey olarak uzar veya basılır; $k < 0$ ise ayrıca $x$ eksenine göre yansır.',
    },
    {
      k: 'quiz',
      text: '$(2, 5)$ noktası $y = f(x)$ grafiğinin üzerindedir. Aşağıdakilerden hangisi $y = -f(x - 1)$ grafiğinin üzerindedir?',
      options: ['$(1, -5)$', '$(3, 5)$', '$(3, -5)$', '$(1, 5)$', '$(-2, 5)$'],
      answer: 2,
      why: '$x - 1 = 2$ için $x = 3$: nokta 1 birim sağa kayar. Eksi işareti $y$ değerini $-5$ yapar. Denetim: $-f(3 - 1) = -f(2) = -5$.',
    },
    {
      k: 'example',
      text: '$y = -(x + 1)^2 + 4$ grafiğini $y = x^2$ grafiğinden adım adım elde et.',
      viz: {
        t: 'plot',
        x: [-5, 3],
        y: [-5, 6],
        fns: [
          { f: (x) => x * x, label: 'y = x²', tone: 'dim', dash: true },
          { f: (x) => -((x + 1) ** 2) + 4, label: 'y = −(x + 1)² + 4', tone: 'acc' },
        ],
        pts: [{ x: -1, y: 4, label: '(−1, 4)', tone: 'warn' }],
      },
      lines: [
        'Başla: $y = x^2$. Grafiğin döndüğü nokta $(0, 0)$.',
        '$x$ yerine $x + 1$ yaz: $y = (x + 1)^2$. Grafik $1$ birim **sola** kayar; dönüş noktası $(-1, 0)$.',
        'Başına eksi koy: $y = -(x + 1)^2$. Grafik $x$ eksenine göre yansır; kollar aşağı döner.',
        '$4$ ekle: $y = -(x + 1)^2 + 4$. Grafik $4$ birim yukarı kayar; dönüş noktası $(-1, 4)$.',
        'Denetim: $x = -1$ için $y = -0 + 4 = 4$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$f(x - 3)$ grafiği **sağa** kayar, sola değil. Eski grafikte $x = 0$ olan yer, yenisinde $x = 3$ olur.\n\nSıra da önemlidir. $-f(x) + 2$: önce yansıt, sonra 2 birim yukarı. $-(f(x) + 2)$ ise $-f(x) - 2$ demektir: yansıyan grafik 2 birim aşağı iner.',
    },
    {
      k: 'input',
      text: '$(1, 3)$ noktası $y = f(x)$ grafiğinin üzerindedir. $g(x) = 2f(x - 3) + 1$ olduğuna göre $g(4)$ kaçtır?',
      answer: 7,
      hints: ['Parantezin içine bak: $x = 4$ için $x - 3$ kaç olur?', '$g(4) = 2 \\cdot f(1) + 1$ ve $f(1) = 3$.'],
      solution: '$g(4) = 2f(4 - 3) + 1 = 2f(1) + 1 = 2 \\cdot 3 + 1 = 7$. Yani $(1, 3)$ noktası 3 birim sağa kaydı, $y$ değeri 2 ile çarpılıp 1 arttı: $(4, 7)$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Felix Klein',
      text: 'Felix Klein 1872\'de Erlangen\'de geometriyi dönüşümlerle tanımladı. Ona göre bir geometri, belli dönüşümler altında **değişmeyen** özellikleri inceler.\n\nÖteleme ve yansıma uzunluğu ve biçimi korur. Bu derste yaptığın da budur: grafiği taşıdın, biçimi aynı kaldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Ses programında sesi açmak, dalganın grafiğini dikey uzatır: $k \\cdot f(x)$. Bir kaydı 2 saniye geciktirmek grafiği sağa kaydırır: $f(x - 2)$.\n\nOyunlarda sola dönen karakter, sağa bakan resminin $y$ eksenine göre yansımasıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $f(x) + k$: $k$ birim yukarı. $f(x - h)$: $h$ birim sağa.\n- $-f(x)$: $x$ eksenine göre; $f(-x)$: $y$ eksenine göre simetri.\n- $k \\cdot f(x)$: dikey uzama; kökler yerinde kalır.\n\nKarıştırma: $f(x - 2)$ grafiği sağa, $f(x) - 2$ grafiği aşağı kayar.',
    },
  ],
  gens: [
    // where does a point go?
    (r, lv) => {
      const a = r.nz(-5, 5);
      const b = r.nz(-6, 6);
      let g: string;
      let X: number;
      let Y: number;
      let cands: [number, number][];
      let sol: string[];
      if (lv === 1) {
        const h = r.nz(-4, 4);
        const v = r.nz(-5, 5);
        g = `f(x ${sgn(-h)}) ${sgn(v)}`;
        X = a + h;
        Y = b + v;
        cands = [[a - h, b + v], [a + h, b - v], [a - h, b - v], [a + v, b + h], [a + h, b], [a, b + v], [a + h, -b + v]];
        sol = [`$x ${sgn(-h)} = ${a}$ olmalı: $x = ${X}$`, `$y = f(${a}) ${sgn(v)} = ${b} ${sgn(v)} = ${Y}$`, `Nokta: $(${X}, ${Y})$`];
      } else if (lv === 2) {
        const h = r.nz(-4, 4);
        const v = r.nz(-5, 5);
        g = `-f(x ${sgn(-h)}) ${sgn(v)}`;
        X = a + h;
        Y = -b + v;
        cands = [[a + h, -b - v], [a - h, -b + v], [a + h, b + v], [-a - h, b + v], [a - h, b - v], [a + h, b - v], [a + h, -b], [a, -b + v], [-a + h, -b + v]];
        sol = [`$x ${sgn(-h)} = ${a}$ olmalı: $x = ${X}$`, `$y = -f(${a}) ${sgn(v)} = ${-b} ${sgn(v)} = ${Y}$`, `Nokta: $(${X}, ${Y})$`];
      } else {
        const m = r.nz(-4, 4);
        const k = r.pick([2, 3, -2, -3]);
        const v = r.nz(-5, 5);
        g = `${k}f(${m} - x) ${sgn(v)}`;
        X = m - a;
        Y = k * b + v;
        cands = [[a - m, k * b + v], [m + a, k * b + v], [m - a, k * (b + v)], [m - a, k * b - v], [-a - m, k * b + v], [m - a, b + v], [m - a, -k * b + v], [a + m, k * b - v]];
        sol = [`Parantezin içi $${a}$ olmalı: $${m} - x = ${a}$`, `$x = ${m} - ${par(a)} = ${X}$`, `$y = ${k} \\cdot f(${a}) ${sgn(v)} = ${k} \\cdot ${par(b)} ${sgn(v)} = ${Y}$`, `Nokta: $(${X}, ${Y})$`];
      }
      const right = pt(X, Y);
      return mcq({
        text: `$(${a}, ${b})$ noktası $y = f(x)$ grafiğinin üzerindedir. Buna göre aşağıdaki noktalardan hangisi $y = ${g}$ grafiğinin üzerindedir?`,
        right,
        wrong: others(right, cands.map(([x, y]) => pt(x, y))),
        sol,
      });
    },
    // a transformation in words → a value
    (r, lv) => {
      const p = r.int(-4, 4);
      const q = r.int(-5, 5);
      const F = (x: number) => x * x + p * x + q;
      const t = r.int(-3, 3);
      const h = r.nz(-3, 3);
      const v = r.nz(-4, 4);
      const fx = poly([1, p, q]);
      if (lv === 1) {
        const ans = F(t - h) + v;
        return numQ({
          text: `$f(x) = ${fx}$ fonksiyonunun grafiği ${hor(h)} ve ${ver(v)} ötelenerek $g$ fonksiyonunun grafiği elde ediliyor. Buna göre $g(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [F(t + h) + v, F(t - h) - v, F(t) + v, F(t + h) - v, F(t - h)],
          sol: [`${h > 0 ? 'Sağa' : 'Sola'} öteleme: $x$ yerine $x ${sgn(-h)}$. Dikey öteleme: $${sgn(v)}$.`, `$g(x) = f(x ${sgn(-h)}) ${sgn(v)}$`, `$g(${t}) = f(${t - h}) ${sgn(v)}$`, `$f(${t - h}) = ${F(t - h)}$`, `$g(${t}) = ${F(t - h)} ${sgn(v)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const ans = -F(t - h) + v;
        return numQ({
          text: `$f(x) = ${fx}$ fonksiyonunun grafiğinin önce $x$ eksenine göre simetriği alınıyor. Sonra bu grafik ${hor(h)} ve ${ver(v)} ötelenerek $g$ elde ediliyor. Buna göre $g(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [-F(t + h) + v, F(t - h) + v, -F(t - h) - v, F(t - h) - v, -F(t) + v],
          sol: [`$x$ eksenine göre simetri: $-f(x)$`, `Ötelemeler: $g(x) = -f(x ${sgn(-h)}) ${sgn(v)}$`, `$f(${t - h}) = ${F(t - h)}$`, `$g(${t}) = -${par(F(t - h))} ${sgn(v)} = ${ans}$`],
        });
      }
      const k = r.pick([2, 3, -2]);
      const ans = k * F(h - t);
      return numQ({
        text: `$f(x) = ${fx}$ fonksiyonunun grafiğinin önce $y$ eksenine göre simetriği alınıyor. Sonra bu grafik ${hor(h)} ötelenip her $y$ değeri $${k}$ ile çarpılarak $g$ elde ediliyor. Buna göre $g(${t})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [k * F(-t - h), k * F(t - h), F(h - t), k * F(t + h), k * F(h - t) + k],
        sol: [
          '$y$ eksenine göre simetri: $f(-x)$',
          `Öteleme: $x$ yerine $x ${sgn(-h)}$ yazılır: $f(-(x ${sgn(-h)})) = f(${h} - x)$`,
          `Çarpma: $g(x) = ${k}f(${h} - x)$`,
          `$g(${t}) = ${k}f(${h - t})$ ve $f(${h - t}) = ${F(h - t)}$`,
          `$g(${t}) = ${k} \\cdot ${par(F(h - t))} = ${ans}$`,
        ],
        hint: '$f(-x)$ grafiğini sağa ötelerken $x$ yerine $x - h$ yaz; $-x - h$ değil.',
      });
    },
    // roots move with the graph
    (r, lv) => {
      let r1 = r.int(-6, 6);
      let r2 = r.int(-6, 6);
      while (r2 === r1) r2 = r.int(-6, 6);
      [r1, r2] = [Math.min(r1, r2), Math.max(r1, r2)];
      const S = r1 + r2;
      const h = r.nz(-4, 4);
      const intro = `$f(x) = 0$ denkleminin kökleri $${r1}$ ve $${r2}$ sayılarıdır.`;
      if (lv === 1) {
        return numQ({
          text: `${intro} Buna göre $f(x ${sgn(-h)}) = 0$ denkleminin köklerinin toplamı kaçtır?`,
          ans: S + 2 * h,
          positive: false,
          wrong: [S + h, S - 2 * h, S - h, S, 2 * h],
          sol: [`Grafik ${hor(h)} kayar; kökler de kayar.`, `Yeni kökler: $${r1 + h}$ ve $${r2 + h}$`, `Toplam: $${r1 + h} + ${par(r2 + h)} = ${S + 2 * h}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `${intro} Buna göre $f(${h} - x) = 0$ denkleminin köklerinin toplamı kaçtır?`,
          ans: 2 * h - S,
          positive: false,
          wrong: [S - 2 * h, -S - 2 * h, 2 * h + S, h - S, S],
          sol: [`$f(${h} - x) = 0$ ise $${h} - x$ bir kök olmalı.`, `$${h} - x = ${r1}$ için $x = ${h - r1}$`, `$${h} - x = ${r2}$ için $x = ${h - r2}$`, `Toplam: $${2 * h - S}$`],
        });
      }
      // product of two transformed copies; every root is different
      let a = r1;
      let b = r2;
      let k = h;
      for (let i = 0; i < 50; i++) {
        const roots = [a + k, b + k, -a, -b];
        if (new Set(roots).size === 4) break;
        a = r.int(-6, 6);
        b = r.int(-6, 6);
        while (b === a) b = r.int(-6, 6);
        [a, b] = [Math.min(a, b), Math.max(a, b)];
        k = r.nz(-4, 4);
      }
      const c = r.pick([2, 3, 5]);
      const ans = a + b + 2 * k - (a + b);
      return numQ({
        text: `$f(x) = 0$ denkleminin kökleri $${a}$ ve $${b}$ sayılarıdır. Buna göre $${c} \\cdot f(x ${sgn(-k)}) \\cdot f(-x) = 0$ denkleminin köklerinin toplamı kaçtır?`,
        ans,
        positive: false,
        wrong: [2 * (a + b) + 2 * k, c * 2 * k, a + b + k, 2 * k + 2 * (a + b) * -1, 2 * (a + b)],
        sol: [
          'Çarpım sıfırsa çarpanlardan biri sıfırdır. Sabit çarpan kökleri değiştirmez.',
          `$f(x ${sgn(-k)}) = 0$: kökler $${a + k}$ ve $${b + k}$`,
          `$f(-x) = 0$: kökler $${-a}$ ve $${-b}$`,
          `Toplam: $${a + k} + ${par(b + k)} + ${par(-a)} + ${par(-b)} = ${ans}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tek ve çift fonksiyon
type Par = 'T' | 'C' | 'N';
interface FItem {
  s: string;
  k: Par;
  why: string;
}
const PAR_NAME: Record<Par, string> = { T: 'tek', C: 'çift', N: 'ne tek ne çift' };

/** a random polynomial of the given kind */
function randPoly(r: { nz(a: number, b: number): number; int(a: number, b: number): number; bool(p?: number): boolean }, k: Par): FItem {
  if (k === 'C') {
    const c = [r.bool() ? r.nz(-3, 3) : 0, 0, r.nz(-5, 5), 0, r.int(-6, 6)];
    return { s: poly(c), k, why: 'yalnız çift kuvvetler var' };
  }
  if (k === 'T') {
    const c = r.bool() ? [r.nz(-3, 3), 0, r.nz(-5, 5), 0] : [r.nz(-2, 2), 0, 0, 0, r.nz(-5, 5), 0];
    return { s: poly(c), k, why: 'yalnız tek kuvvetler var' };
  }
  const c = r.bool() ? [r.nz(-3, 3), r.nz(-5, 5), r.int(-5, 5)] : [r.nz(-3, 3), 0, r.nz(-5, 5), r.nz(-6, 6)];
  return { s: poly(c), k, why: 'tek ve çift kuvvetler karışık' };
}

const EXTRA2: FItem[] = [
  { s: 'x \\cdot |x|', k: 'T', why: '$(-x) \\cdot |-x| = -x|x|$' },
  { s: 'x^2 + |x|', k: 'C', why: '$|-x| = |x|$ ve $(-x)^2 = x^2$' },
  { s: '\\frac{x}{x^2 + 1}', k: 'T', why: 'pay işaret değiştirir, payda değiştirmez' },
  { s: '\\frac{3}{x^2 + 1}', k: 'C', why: '$x$ yalnız karesiyle var' },
  { s: '|x - 1|', k: 'N', why: '$f(1) = 0$ ama $f(-1) = 2$' },
  { s: '\\frac{x + 1}{x^2 + 4}', k: 'N', why: '$f(1) = \\frac{2}{5}$, $f(-1) = 0$' },
  { s: 'x^3 \\cdot |x|', k: 'T', why: '$(-x)^3 |-x| = -x^3|x|$' },
  { s: '2^x', k: 'N', why: '$f(1) = 2$ ama $f(-1) = \\frac{1}{2}$' },
];
const EXTRA3: FItem[] = [
  { s: '(x - 1)^2 + (x + 1)^2', k: 'C', why: 'açılınca $2x^2 + 2$' },
  { s: '(x + 2)^2 - (x - 2)^2', k: 'T', why: 'açılınca $8x$' },
  { s: '(x + 1)^3 + (x - 1)^3', k: 'T', why: 'açılınca $2x^3 + 6x$' },
  { s: '(x + 1)^2 (x - 1)^2', k: 'C', why: '$(x^2 - 1)^2$ olur' },
  { s: '|x + 2| + |x - 2|', k: 'C', why: '$x$ yerine $-x$ yazınca iki terim yer değiştirir' },
  { s: '|x + 2| - |x - 2|', k: 'T', why: '$x$ yerine $-x$ yazınca ifade $-1$ ile çarpılır' },
  { s: '|x + 1| + |x - 3|', k: 'N', why: '$f(3) = 4$ ama $f(-3) = 8$' },
  { s: '(x + 1)^2', k: 'N', why: 'açılınca $x^2 + 2x + 1$: kuvvetler karışık' },
];

const tekCift: Lesson = {
  id: 'ayt-tek-cift',
  goal: 'Bir fonksiyonun tek mi, çift mi, ikisi de değil mi olduğunu f(−x) hesabıyla ve grafiğin simetrisiyle anlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kelebeğin yalnız sol kanadını görsen sağ kanadı çizebilirsin, çünkü kanatlar simetriktir.\n\nBazı fonksiyon grafikleri de böyledir: yarısını bilen öbür yarısını çizer. Hangi fonksiyonlar? Yanıt $f(-x)$ hesabındadır.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-5, 5],
        fns: [
          { f: (x) => x * x - 2, label: 'y = x² − 2', tone: 'acc' },
          { f: (x) => x * x * x / 2, label: 'y = x³ / 2', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$f(x) = x^2$ için $f(-3) = 9 = f(3)$. Her $a$ için $f(-a) = f(a)$ olur.\n\nYani $(a, b)$ grafikteyse $(-a, b)$ de grafiktedir. Grafik $y$ eksenine göre simetriktir. Böyle fonksiyona **çift fonksiyon** denir.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-1, 7],
        fns: [{ f: (x) => x * x, label: 'y = x²', tone: 'acc' }],
        pts: [
          { x: -2, y: 4, label: '(−2, 4)', tone: 'warn' },
          { x: 2, y: 4, label: '(2, 4)', tone: 'warn' },
        ],
        segs: [{ a: [-2, 4], b: [2, 4], dash: true, tone: 'dim' }],
      },
      rule: '**Çift fonksiyon**: her $x$ için $f(-x) = f(x)$. Grafiği $y$ eksenine göre simetriktir.',
    },
    {
      k: 'quiz',
      text: 'Aşağıdakilerden hangisi çift fonksiyondur?',
      options: ['$f(x) = x^3 + x$', '$f(x) = x^2 + x$', '$f(x) = x^4 - 3x^2 + 1$', '$f(x) = 2x - 1$', '$f(x) = x^3 + 1$'],
      answer: 2,
      why: '$(-x)^4 = x^4$ ve $(-x)^2 = x^2$; sabit terim değişmez. Öyleyse $f(-x) = f(x)$. $x^2 + x$ için $f(1) = 2$ ama $f(-1) = 0$.',
    },
    {
      k: 'explain',
      text: '$f(x) = x^3$ için $f(-2) = -8 = -f(2)$. Her $a$ için $f(-a) = -f(a)$ olur.\n\n$(a, b)$ grafikteyse $(-a, -b)$ de grafiktedir. Grafik **orijine**, yani $(0, 0)$ noktasına göre simetriktir: $180^\\circ$ döndürünce kendisiyle çakışır. Bu bir **tek fonksiyon**dur.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-5, 5],
        fns: [{ f: (x) => x * x * x / 2, label: 'y = x³ / 2', tone: 'acc' }],
        pts: [
          { x: 2, y: 4, label: '(2, 4)', tone: 'warn' },
          { x: -2, y: -4, label: '(−2, −4)', tone: 'warn' },
        ],
        segs: [{ a: [-2, -4], b: [2, 4], dash: true, tone: 'dim' }],
      },
      rule: '**Tek fonksiyon**: her $x$ için $f(-x) = -f(x)$. Grafiği orijine göre simetriktir.',
    },
    {
      k: 'explain',
      text: 'Neden "tek" ve "çift"? $(-x)^n$ ifadesi $n$ çiftse $x^n$, $n$ tekse $-x^n$ olur.\n\nPolinomda yalnız çift kuvvetler varsa (sabit terim $x^0$ sayılır) polinom çifttir. Yalnız tek kuvvetler varsa tektir. Karışıksa ikisi de değildir: $x^2 + x$ gibi.',
      rule: 'Polinomda yalnız çift kuvvetler (sabit terim dahil) varsa fonksiyon çift, yalnız tek kuvvetler varsa tektir.',
    },
    {
      k: 'quiz',
      text: '$f(x) = x^5 - 3x^3 + 2$ için hangisi doğrudur?',
      options: ['$f$ tek fonksiyondur.', '$f$ çift fonksiyondur.', '$f$ ne tek ne çift fonksiyondur.', '$f$ hem tek hem çift fonksiyondur.'],
      answer: 2,
      why: 'Sabit terim $2 = 2x^0$ çift kuvvettir; tek kuvvetlerle karışmıştır. Denetim: $f(1) = 0$ ve $f(-1) = 4$. Ne eşitler ne de birbirinin ters işaretlisi.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle $f(x) = x^2 + mx$ fonksiyonundaki $m$ değerini değiştir. Tek kuvvetli $mx$ terimi eklenince grafik $y$ eksenine göre simetrisini kaybeder.\n\nÇift olması için tek kuvvetli terimin katsayısı $0$ olmalıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'm', min: -3, max: 3, value: 2 },
        view: (m) => ({
          t: 'plot',
          x: [-5, 5],
          y: [-4, 10],
          fns: [{ f: (x) => x * x + m * x, label: `y = x²${m === 0 ? '' : m > 0 ? ` + ${m === 1 ? '' : m}x` : ` − ${m === -1 ? '' : -m}x`}`, tone: m === 0 ? 'ok' : 'acc' }],
          pts: [
            { x: -1, y: 1 - m, tone: 'warn' },
            { x: 1, y: 1 + m, tone: 'warn' },
          ],
          vlines: [0],
        }),
        caption: (m) => (m === 0 ? '$f(x) = x^2$: $f(-1) = f(1) = 1$. Grafik $y$ eksenine göre simetrik; $f$ çifttir.' : `$f(x) = ${poly([1, m, 0])}$ için $f(1) = ${1 + m}$ ama $f(-1) = ${1 - m}$. Simetri bozuldu.`),
      },
    },
    {
      k: 'example',
      text: '$f(x) = (a - 2)x^3 + 5x^2 + (b + 1)x - 3$ çift fonksiyondur. Buna göre $f(2)$ kaçtır?',
      lines: [
        'Çift fonksiyonda tek kuvvetli terim kalamaz.',
        '$x^3$ teriminin katsayısı sıfır: $a - 2 = 0$, $a = 2$',
        '$x$ teriminin katsayısı sıfır: $b + 1 = 0$, $b = -1$',
        'Fonksiyon: $f(x) = 5x^2 - 3$',
        '$f(2) = 5 \\cdot 4 - 3 = 17$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Tanım kümesi $0$\'a göre simetrik olmalıdır. $x \\in [-1, 3]$ için $f(x) = x^2$ çift değildir: $f(3)$ var ama $f(-3)$ yok. ($\\in$: "elemanıdır" diye okunur.)\n\nTek fonksiyon $0$\'da tanımlıysa $f(0) = -f(0)$ olur. Buradan $f(0) = 0$ çıkar: grafik orijinden geçer.',
    },
    {
      k: 'input',
      text: '$f$ tek, $g$ çift fonksiyondur. $f(2) = 3$ ve $g(2) = 5$ veriliyor. $h(x) = f(x) + g(x)$ olduğuna göre $h(-2)$ kaçtır?',
      answer: 2,
      hints: ['$f$ tek olduğu için $f(-2) = -f(2)$.', '$g$ çift olduğu için $g(-2) = g(2) = 5$.'],
      solution: '$h(-2) = f(-2) + g(-2) = -3 + 5 = 2$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '18. yüzyıl',
      who: 'Leonhard Euler',
      text: 'Fonksiyonları tek ve çift diye ayırma fikri kuvvetlerden doğdu: $x^2$ ve $x^4$ çift, $x$ ve $x^3$ tek kuvvetlerdir.\n\nEuler, 1748\'de yayımlanan analiz kitabında fonksiyonları bu simetrilere göre inceledi. O kitap fonksiyonu matematiğin merkezine koydu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Simetrik bir kemer köprüyü tasarlayan mühendis yalnız bir yarıyı hesaplar. Öbür yarı onun $y$ eksenine göre yansımasıdır: çift fonksiyon fikri.\n\nSes ve görüntü işlemede bir sinyal, bir tek ve bir çift parçaya ayrılarak incelenir. Bu ayrım bazı hesapları kısaltır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çift: $f(-x) = f(x)$; $y$ eksenine göre simetri.\n- Tek: $f(-x) = -f(x)$; orijine göre simetri.\n- Polinomda kuvvetlere bak; sabit terim çift kuvvettir.\n\nKarıştırma: tek fonksiyon "tek sayı veren" fonksiyon değildir. Ad, $x$\'in kuvvetinden gelir.',
    },
  ],
  gens: [
    // which one is even / odd?
    (r, lv) => {
      const pool: FItem[] = [];
      for (const k of ['C', 'T', 'N', 'C', 'T', 'N', 'N'] as Par[]) pool.push(randPoly(r, k));
      if (lv >= 2) pool.push(...EXTRA2);
      if (lv === 3) pool.push(...EXTRA3);
      const want: Par = r.bool() ? 'C' : 'T';
      const hits = r.shuffle(pool.filter((x) => x.k === want));
      const right = lv === 1 ? hits[0] : hits.find((x) => !x.why.startsWith('yalnız')) ?? hits[0];
      const misses: FItem[] = [];
      for (const x of r.shuffle(pool.filter((y) => y.k !== want))) if (misses.length < 4 && !misses.some((m) => m.s === x.s) && x.s !== right.s) misses.push(x);
      return mcq({
        text: `Aşağıdaki fonksiyonlardan hangisi **${PAR_NAME[want]}** fonksiyondur?`,
        right: `$f(x) = ${right.s}$`,
        wrong: misses.map((x) => `$f(x) = ${x.s}$`),
        sol: [`Her seçenekte $x$ yerine $-x$ yaz.`, ...[right, ...misses].map((x) => `$${x.s}$: ${PAR_NAME[x.k]}; ${x.why}.`)],
      });
    },
    // values from symmetry
    (r, lv) => {
      if (lv === 1) {
        const kind: Par = r.bool() ? 'C' : 'T';
        const a = r.int(1, 6);
        const b = r.nz(-9, 9);
        const m = r.int(2, 4);
        const ans = kind === 'C' ? (m + 1) * b : (1 - m) * b;
        return numQ({
          text: `$f$ ${PAR_NAME[kind]} fonksiyondur ve $f(${a}) = ${b}$ veriliyor. Buna göre $${m}f(-${a}) + f(${a})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [kind === 'C' ? (1 - m) * b : (m + 1) * b, m * b, -(m + 1) * b, (m - 1) * b, b],
          sol: [kind === 'C' ? `Çift: $f(-${a}) = f(${a}) = ${b}$` : `Tek: $f(-${a}) = -f(${a}) = ${-b}$`, `$${m} \\cdot ${par(kind === 'C' ? b : -b)} + ${par(b)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const kind: Par = r.bool() ? 'C' : 'T';
        const p = r.nz(-6, 6);
        const t = r.int(1, 5);
        const pos = t * t + p * t;
        const ans = kind === 'C' ? pos : -pos;
        return numQ({
          text: `$f$ ${PAR_NAME[kind]} fonksiyondur. $x > 0$ için $f(x) = ${poly([1, p, 0])}$ olduğuna göre $f(-${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [t * t - p * t, -(t * t - p * t), -ans, -t * t - p * t, t * t],
          sol: [`$-${t} < 0$ olduğu için formül doğrudan kullanılamaz.`, `Önce $f(${t}) = ${t * t} ${sgn(p * t)} = ${pos}$`, kind === 'C' ? `Çift: $f(-${t}) = f(${t}) = ${ans}$` : `Tek: $f(-${t}) = -f(${t}) = ${ans}$`],
          hint: 'Formül yalnız pozitif $x$ için geçerli. Önce pozitif karşılığı hesapla.',
        });
      }
      const a = r.int(1, 5);
      const m = r.nz(-6, 6);
      const n = r.nz(-6, 6);
      const ans = -m * n + m + n;
      return numQ({
        text: `$f$ çift, $g$ tek fonksiyondur. $f(${a}) = ${m}$ ve $g(${a}) = ${n}$ veriliyor. $h(x) = f(x) \\cdot g(x) + f(x) - g(x)$ olduğuna göre $h(-${a})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [m * n + m - n, -m * n + m - n, m * n - m + n, -m * n - m - n, m * n + m + n],
        sol: [`$f(-${a}) = f(${a}) = ${m}$`, `$g(-${a}) = -g(${a}) = ${-n}$`, `$h(-${a}) = ${par(m)} \\cdot ${par(-n)} + ${par(m)} - ${par(-n)}$`, `$h(-${a}) = ${-m * n} ${sgn(m)} ${sgn(n)} = ${ans}$`],
      });
    },
    // parameters from the definition
    (r, lv) => {
      if (lv === 1) {
        const p = r.nz(-7, 7);
        const q = r.nz(-5, 5);
        const s = r.nz(-6, 6);
        if (r.bool())
          return numQ({
            text: `$f(x) = (a ${sgn(-p)})x^3 ${sgn(q, 'x^2')} ${sgn(s)}$ fonksiyonu çift fonksiyondur. Buna göre $a$ kaçtır?`,
            ans: p,
            positive: false,
            wrong: [-p, q, s, 0, p + 1],
            sol: ['Çift fonksiyonda tek kuvvetli terim olmaz.', `$x^3$ katsayısı sıfır: $a ${sgn(-p)} = 0$`, `$a = ${p}$`],
          });
        return numQ({
          text: `$f(x) = ${q}x^3 + (a ${sgn(p)})x^2 ${sgn(s, 'x')}$ fonksiyonu tek fonksiyondur. Buna göre $a$ kaçtır?`,
          ans: -p,
          positive: false,
          wrong: [p, q, s, 0, -p + 1],
          sol: ['Tek fonksiyonda çift kuvvetli terim olmaz.', `$x^2$ katsayısı sıfır: $a ${sgn(p)} = 0$`, `$a = ${-p}$`],
        });
      }
      if (lv === 2) {
        const p = r.nz(-6, 6);
        const s = r.nz(-6, 6);
        const q = r.nz(-4, 4);
        const u = r.nz(-6, 6);
        if (r.bool())
          return numQ({
            text: `$f(x) = (a ${sgn(-p)})x^3 ${sgn(q, 'x^2')} + (b ${sgn(s)})x ${sgn(u)}$ çift fonksiyondur. Buna göre $a + b$ kaçtır?`,
            ans: p - s,
            positive: false,
            wrong: [p + s, -p - s, s - p, p - s + u, p],
            sol: ['Çift fonksiyonda tek kuvvetli terimlerin katsayıları sıfırdır.', `$a ${sgn(-p)} = 0$ ise $a = ${p}$`, `$b ${sgn(s)} = 0$ ise $b = ${-s}$`, `$a + b = ${p - s}$`],
          });
        return numQ({
          text: `$f(x) = ${q}x^3 + (a ${sgn(-p)})x^2 ${sgn(s, 'x')} + b ${sgn(-u)}$ tek fonksiyondur. Buna göre $a + b$ kaçtır?`,
          ans: p + u,
          positive: false,
          wrong: [p - u, -p - u, u - p, p, p + u + s],
          sol: ['Tek fonksiyonda çift kuvvetli terim ve sabit terim olmaz.', `$x^2$ katsayısı: $a ${sgn(-p)} = 0$ ise $a = ${p}$`, `Sabit terim: $b ${sgn(-u)} = 0$ ise $b = ${u}$`, `$a + b = ${p + u}$`],
        });
      }
      const p = r.nz(-5, 5);
      let q = r.nz(-5, 5);
      if (p + q === 0) q = q + (q > 0 ? 1 : -1);
      const t = r.pick([2, 3, -2, -3]);
      const ans = (p + q) * t;
      return numQ({
        text: `$f(x) = (m ${sgn(-p)})x^2 + (m + n)x + n ${sgn(-q)}$ tek fonksiyondur. Buna göre $f(${t})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [(p - q) * t, -ans, p + q, (p + q) * t + 2 * q, p * t],
        sol: ['Tek fonksiyonda $x^2$ terimi ve sabit terim olmaz.', `$m ${sgn(-p)} = 0$ ise $m = ${p}$`, `$n ${sgn(-q)} = 0$ ise $n = ${q}$`, `$f(x) = (m + n)x = ${p + q}x$`, `$f(${t}) = ${p + q} \\cdot ${par(t)} = ${ans}$`],
        hint: 'Tek fonksiyonda yalnız tek kuvvetli terimler kalabilir; sabit terim de sıfır olmalıdır.',
      });
    },
  ],
};

// ---------------------------------------------------------------- Parçalı ve mutlak değer fonksiyonu
const casesTex = (top: string, bottom: string, c: number): string => `$$f(x) = \\begin{cases} ${top} & x < ${c} \\\\ ${bottom} & x \\ge ${c} \\end{cases}$$`;

const parcali: Lesson = {
  id: 'ayt-parcali',
  goal: 'Parçalı fonksiyonda değer bulabilir, mutlak değerli fonksiyonu kritik noktalarda parçalara ayırabilir, |f(x)| ve f(|x|) grafiklerini çizebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir internet paketi: ilk 10 GB için aylık 200 TL. Sonra her GB için 15 TL daha. 6 GB kullanan 200 TL öder; 14 GB kullanan $200 + 4 \\cdot 15 = 260$ TL öder.\n\nÜcret tek bir formülle yazılamaz: 10 GB\'ta kural değişir.',
      viz: {
        t: 'plot',
        x: [0, 16],
        y: [0, 320],
        fns: [
          { f: () => 200, from: 0, to: 10, tone: 'acc' },
          { f: (x) => 200 + 15 * (x - 10), from: 10, to: 16, tone: 'info' },
        ],
        pts: [{ x: 10, y: 200, tone: 'warn' }],
        xLabel: 'GB',
        yLabel: 'TL',
      },
    },
    {
      k: 'explain',
      text: '**Parçalı fonksiyon**, tanım kümesinin farklı parçalarında farklı kurallar kullanır:\n\n$$f(x) = \\begin{cases} x + 1 & x < 2 \\\\ 7 - x & x \\ge 2 \\end{cases}$$\n\nDeğer bulmak için önce $x$\'in hangi satıra uyduğuna bak: $f(0) = 1$, $f(2) = 5$, $f(4) = 3$. Boş daire, o noktanın grafiğe ait olmadığını gösterir.',
      viz: {
        t: 'plot',
        x: [-2, 7],
        y: [-1, 6],
        fns: [
          { f: (x) => x + 1, from: -2, to: 2, tone: 'acc' },
          { f: (x) => 7 - x, from: 2, to: 7, tone: 'info' },
        ],
        pts: [
          { x: 2, y: 3, open: true, tone: 'acc' },
          { x: 2, y: 5, tone: 'info', label: '(2, 5)' },
        ],
      },
      rule: 'Parçalı fonksiyonda önce $x$\'in hangi aralıkta olduğuna bak, sonra yalnız o satırdaki kuralı uygula.',
    },
    {
      k: 'quiz',
      text: 'Fonksiyon şöyle tanımlanıyor:\n\n$$f(x) = \\begin{cases} x^2 & x < 1 \\\\ 3x - 1 & x \\ge 1 \\end{cases}$$\n\nBuna göre $f(1) + f(-2)$ kaçtır?',
      options: ['$5$', '$6$', '$-5$', '$-6$', '$4$'],
      answer: 1,
      why: '$1 \\ge 1$ olduğu için $f(1) = 3 - 1 = 2$. $-2 < 1$ olduğu için $f(-2) = 4$. Toplam $6$. $5$ diyen, $f(1)$ için üst satırı kullanmıştır.',
    },
    {
      k: 'explain',
      text: 'Mutlak değer de parçalı bir fonksiyondur:\n\n$$|x| = \\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}$$\n\nGrafiği V harfine benzer. Kuralın değiştiği yer, mutlak değerin içini $0$ yapan $x$ değeridir. Buna **kritik nokta** denir.',
      viz: {
        t: 'plot',
        x: [-4, 5],
        y: [-1, 5],
        fns: [
          { f: (x) => Math.abs(x), label: 'y = |x|', tone: 'acc' },
          { f: (x) => Math.abs(x - 2), label: 'y = |x − 2|', tone: 'info', dash: true },
        ],
        pts: [
          { x: 0, y: 0, tone: 'warn' },
          { x: 2, y: 0, tone: 'warn' },
        ],
      },
      rule: '$|g(x)|$ ifadesinde kritik nokta, $g(x) = 0$ yapan $x$ değeridir. Kural o noktada değişir.',
    },
    {
      k: 'explain',
      text: '$y = |f(x)|$ grafiği için önce $y = f(x)$ grafiğini çiz. $x$ ekseninin üstündeki parçalar aynen kalır.\n\nAltta kalan parçalar $x$ eksenine göre yukarı katlanır, çünkü negatif $y$ değerleri pozitif olur. Sürgüyle $c$ değerini değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 1, max: 6, value: 4 },
        view: (c) => ({
          t: 'plot',
          x: [-4, 4],
          y: [-6, 10],
          fns: [
            { f: (x) => x * x - c, label: `y = x² − ${c}`, tone: 'dim', dash: true },
            { f: (x) => Math.abs(x * x - c), label: `y = |x² − ${c}|`, tone: 'acc' },
          ],
          pts: [{ x: 0, y: c, tone: 'warn' }],
        }),
        caption: (c) => `$-${sqrtTex(c)} < x < ${sqrtTex(c)}$ aralığında $x^2 - ${c}$ negatifti. Bu parça yukarı katlandı; $(0, -${c})$ noktası $(0, ${c})$ oldu.`,
      },
      rule: '$y = |f(x)|$: $f$\'in $x$ ekseni altındaki parçaları $x$ eksenine göre yukarı yansır. Grafik eksenin altına inmez.',
    },
    {
      k: 'explain',
      text: '$y = f(|x|)$ grafiğinde $x \\ge 0$ için $|x| = x$ olur; grafik $f$ ile aynıdır.\n\n$x < 0$ için $f(|x|) = f(-x)$ olur. Sağ yarı $y$ eksenine göre sola yansır; $f$\'in sol yarısı atılır. Sonuç her zaman bir çift fonksiyondur.',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-2, 6],
        fns: [
          { f: (x) => x * x - 2 * x, label: 'y = f(x)', tone: 'dim', dash: true, from: -1.6, to: 4 },
          { f: (x) => x * x - 2 * Math.abs(x), label: 'y = f(|x|)', tone: 'acc' },
        ],
        vlines: [0],
      },
      rule: '$y = f(|x|)$: grafiğin $x \\ge 0$ kısmı korunur ve $y$ eksenine göre sola yansıtılır. $f$\'in sol kısmı atılır.',
    },
    {
      k: 'quiz',
      text: '$f$ herhangi bir fonksiyondur. Aşağıdakilerden hangisinin grafiği **hiçbir zaman** $x$ ekseninin altına inmez?',
      options: ['$y = f(|x|)$', '$y = -f(x)$', '$y = |f(x)|$', '$y = f(-x)$', '$y = f(x) + 1$'],
      answer: 2,
      why: 'Mutlak değer dışarıdayken her $y$ değeri $0$ veya pozitiftir. $f(|x|)$ ise $f$\'in değerlerini aynen kullanır; $f$ negatif değer alıyorsa o da alır.',
    },
    {
      k: 'example',
      text: '$f(x) = |x - 2| + |x + 1|$ fonksiyonunu parçalı yaz ve en küçük değerini bul.',
      viz: { t: 'plot', x: [-4, 5], y: [0, 10], fns: [{ f: (x) => Math.abs(x - 2) + Math.abs(x + 1), label: 'y = |x − 2| + |x + 1|', tone: 'acc' }], hlines: [3] },
      lines: [
        'Kritik noktalar: $x - 2 = 0$ için $x = 2$; $x + 1 = 0$ için $x = -1$.',
        '$x < -1$: iki iç de negatif. $f(x) = -(x - 2) - (x + 1) = -2x + 1$',
        '$-1 \\le x < 2$: $f(x) = -(x - 2) + (x + 1) = 3$',
        '$x \\ge 2$: $f(x) = (x - 2) + (x + 1) = 2x - 1$',
        'Ortadaki parça sabit $3$; dış parçalarda değer büyür.',
        'En küçük değer: $3$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$|x + 3|$ ifadesinin kritik noktası $x = 3$ değil, $x = -3$\'tür: iç orada sıfır olur.\n\n$|f(x)|$ ile $f(|x|)$ farklıdır. Birincide $y$ değerleri, ikincide $x$ değerleri mutlak değer içindedir. Hangisinin içeride olduğuna bak.',
    },
    {
      k: 'input',
      text: '$f(x) = |x - 1| + |x - 5|$ fonksiyonunun en küçük değeri kaçtır?',
      answer: 4,
      hints: ['Kritik noktalar $1$ ve $5$.', '$1 \\le x \\le 5$ için $f(x) = (x - 1) + (5 - x)$ olur. Sadeleştir.'],
      solution: '$1 \\le x \\le 5$ için $f(x) = x - 1 + 5 - x = 4$. Bu aralığın dışında iki terimden biri hızla büyür. En küçük değer $4$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1837',
      who: 'Peter Gustav Lejeune Dirichlet',
      text: 'Uzun süre fonksiyon, tek bir formül olarak düşünüldü. Dirichlet 1837\'de Berlin\'de tanımı genişletti: her $x$ değerine **tek bir** $y$ değeri karşılık gelsin, yeter.\n\nKural parça parça da olabilir. Parçalı fonksiyonları fonksiyon saymamızın nedeni bu tanımdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Gelir vergisi dilimlidir: gelirin her dilimine farklı oran uygulanır. Ödenen vergi parçalı bir fonksiyondur.\n\nOda termostatı da parçalı çalışır: sıcaklık 20 derecenin altındaysa ısıtıcı açılır, üstündeyse kapanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Parçalı fonksiyonda önce aralığı seç, sonra o satırın kuralını uygula.\n- $|x - a|$ için kritik nokta $x = a$.\n- $|f(x)|$: alttaki parçalar yukarı katlanır. $f(|x|)$: sağ yarı sola yansır.\n\nKarıştırma: $|f(x)| \\ge 0$ her zaman doğrudur; $f(|x|) \\ge 0$ doğru olmayabilir.',
    },
  ],
  gens: [
    // evaluate a piecewise function
    (r, lv) => {
      for (let tries = 0; ; tries++) {
        const c = r.int(-2, 3);
        const a = r.nz(-4, 4);
        const b = r.int(-5, 5);
        const d = r.int(-6, 4);
        const g1 = (x: number) => a * x + b;
        const g2 = (x: number) => x * x + d;
        const F = (x: number) => (x < c ? g1(x) : g2(x));
        const def = casesTex(poly([a, b]), poly([1, 0, d]), c);
        if (lv === 1) {
          const u = c + r.pick([-3, -2, -1, 0, 1, 2]);
          const other = u < c ? g2(u) : g1(u);
          return numQ({
            text: `Fonksiyon şöyle tanımlanıyor:\n\n${def}\n\nBuna göre $f(${u})$ kaçtır?`,
            ans: F(u),
            positive: false,
            wrong: [other, -F(u), F(u) + a, other + 1],
            sol: [`$${u} ${u < c ? '<' : '\\ge'} ${c}$: ${u < c ? 'üst' : 'alt'} satır geçerli.`, u < c ? `$f(${u}) = ${a} \\cdot ${par(u)} ${sgn(b)} = ${F(u)}$` : `$f(${u}) = ${par(u)}^2 ${sgn(d)} = ${F(u)}$`],
          });
        }
        if (lv === 2) {
          const u = c - r.int(1, 4);
          const ans = g1(u) + g2(c);
          return numQ({
            text: `Fonksiyon şöyle tanımlanıyor:\n\n${def}\n\nBuna göre $f(${u}) + f(${c})$ kaçtır?`,
            ans,
            positive: false,
            wrong: [g1(u) + g1(c), g2(u) + g2(c), g2(u) + g1(c), ans + 1, ans - 1],
            sol: [`$${u} < ${c}$: üst satır. $f(${u}) = ${a} \\cdot ${par(u)} ${sgn(b)} = ${g1(u)}$`, `$x = ${c}$ alt satıra aittir ($x \\ge ${c}$).`, `$f(${c}) = ${par(c)}^2 ${sgn(d)} = ${g2(c)}$`, `Toplam: $${g1(u)} + ${par(g2(c))} = ${ans}$`],
            hint: 'Sınır noktası olan $x$ değeri hangi satırda $\\ge$ işaretiyle yazılmış?',
          });
        }
        const u = c + r.pick([-3, -2, -1, 1, 2]);
        const v = F(u);
        const ans = F(v);
        if (Math.abs(ans) > 60 && tries < 40) continue;
        const wrongInner = u < c ? g2(u) : g1(u);
        return numQ({
          text: `Fonksiyon şöyle tanımlanıyor:\n\n${def}\n\nBuna göre $f(f(${u}))$ kaçtır?`,
          ans,
          positive: false,
          wrong: [v < c ? g2(v) : g1(v), F(wrongInner), v, g1(g1(u)), g2(g2(u))],
          sol: [`İçten başla: $${u} ${u < c ? '<' : '\\ge'} ${c}$, öyleyse $f(${u}) = ${v}$`, `Şimdi $f(${v})$: $${v} ${v < c ? '<' : '\\ge'} ${c}$, ${v < c ? 'üst' : 'alt'} satır.`, `$f(${v}) = ${ans}$`, `$f(f(${u})) = ${ans}$`],
        });
      }
    },
    // the least value of a sum of absolute values
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-6, 6);
        let b = r.int(-6, 6);
        while (b === a) b = r.int(-6, 6);
        const ans = Math.abs(a - b);
        return numQ({
          text: `$f(x) = |x ${sgn(-a)}| + |x ${sgn(-b)}|$ fonksiyonunun en küçük değeri kaçtır?`.replace('|x |', '|x|'),
          ans,
          wrong: [Math.abs(a + b), 2 * ans, 0, ans + 1, a + b],
          sol: [`Kritik noktalar: $${Math.min(a, b)}$ ve $${Math.max(a, b)}$`, `Bu iki sayı arasında $f(x)$ sabittir ve iki nokta arasındaki uzaklığa eşittir.`, `En küçük değer: $${Math.max(a, b)} - ${par(Math.min(a, b))} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const xs = r.shuffle([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]).slice(0, 3).sort((p, q) => p - q);
        const [a, b, c] = xs;
        const f = (x: number) => Math.abs(x - a) + Math.abs(x - b) + Math.abs(x - c);
        const terms = r.shuffle(xs).map((p) => (p === 0 ? '|x|' : `|x ${sgn(-p)}|`));
        return numQ({
          text: `$f(x) = ${terms.join(' + ')}$ fonksiyonunun en küçük değeri kaçtır?`,
          ans: f(b),
          wrong: [f(a), f(c), c - a + b, Math.abs(a + b + c), f(b) + 1],
          sol: ['Parçaların hepsi doğrusaldır; en küçük değer bir kritik noktadadır.', `$f(${a}) = ${f(a)}$`, `$f(${b}) = ${f(b)}$`, `$f(${c}) = ${f(c)}$`, `En küçük değer ortadaki noktada: $${f(b)}$`],
        });
      }
      const a = r.int(-5, 5);
      let b = r.int(-5, 5);
      while (b === a) b = r.int(-5, 5);
      const k = r.pick([2, 3]);
      const d = Math.abs(a - b);
      const ta = a === 0 ? '|x|' : `|x ${sgn(-a)}|`;
      const tb = b === 0 ? '|x|' : `|x ${sgn(-b)}|`;
      return numQ({
        text: `$f(x) = ${ta} + ${k}${tb}$ fonksiyonunun en küçük değeri kaçtır?`,
        ans: d,
        wrong: [k * d, (k + 1) * d, (k - 1) * d + 1, 0, d + k],
        sol: ['En küçük değer bir kritik noktadadır.', `$f(${a}) = 0 + ${k} \\cdot ${d} = ${k * d}$`, `$f(${b}) = ${d} + 0 = ${d}$`, `Ağırlığı büyük olan terimin kritik noktası kazanır. En küçük değer: $${d}$`],
        hint: 'İki kritik noktada da değeri hesapla ve karşılaştır.',
      });
    },
    // |f(x)| = k and f(|x|) = k
    (r, lv) => {
      if (lv === 1) {
        const c = r.int(1, 9);
        const kind = c >= 2 ? r.pick([4, 3, 2]) : r.pick([3, 2]);
        const k = kind === 4 ? r.int(1, c - 1) : kind === 3 ? c : r.int(c + 1, c + 5);
        return numQ({
          text: `$|x^2 - ${c}| = ${k}$ denkleminin kaç farklı gerçek kökü vardır?`,
          viz: { t: 'plot', x: [-4, 4], y: [-1, Math.max(c, k) + 4], fns: [{ f: (x) => Math.abs(x * x - c), label: `y = |x² − ${c}|`, tone: 'acc' }], hlines: [k] },
          ans: kind,
          wrong: [2, 3, 4, 1, 0],
          sol: [`$y = |x^2 - ${c}|$ grafiğinde orta parça yukarı katlanmıştır; tepesi $(0, ${c})$ noktasıdır.`, kind === 4 ? `$0 < ${k} < ${c}$: doğru, grafiği 4 noktada keser.` : kind === 3 ? `$${k} = ${c}$: doğru tepeye değer ve 2 noktada daha keser.` : `$${k} > ${c}$: doğru yalnız dış kolları keser.`, `Kök sayısı: $${kind}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 3);
        const m = -a * a;
        const kind = r.pick(a === 1 ? ['pos', 'zero', 'min', 'below'] : ['pos', 'zero', 'mid', 'min', 'below']);
        const k = kind === 'pos' ? r.int(1, 5) : kind === 'zero' ? 0 : kind === 'mid' ? r.int(m + 1, -1) : kind === 'min' ? m : r.int(m - 4, m - 1);
        const ans = { pos: 2, zero: 3, mid: 4, min: 2, below: 0 }[kind as 'pos'] ?? 0;
        return numQ({
          text: `$f(x) = ${poly([1, -2 * a, 0])}$ olmak üzere $f(|x|) = ${k}$ denkleminin kaç farklı gerçek kökü vardır?`,
          ans,
          wrong: [2, 3, 4, 1, 0],
          sol: [
            `$y = f(|x|) = x^2 - ${2 * a}|x|$ grafiği $y$ eksenine göre simetriktir.`,
            `$x \\ge 0$ için $f$ grafiği $x = ${a}$ noktasında en alçak değeri $${m}$ alır ve $0$ ile $${2 * a}$ noktalarında $x$ eksenini keser.`,
            `Sol yarı bunun yansımasıdır: en alçak noktalar $(\\pm ${a}, ${m})$; $y$ eksenini $(0, 0)$ noktasında keser.`,
            kind === 'pos' ? `$y = ${k}$ yalnız iki dış kolu keser.` : kind === 'zero' ? '$y = 0$ doğrusu $-' + 2 * a + '$, $0$ ve $' + 2 * a + '$ noktalarından geçer.' : kind === 'mid' ? `$${m} < ${k} < 0$: doğru dört noktada keser.` : kind === 'min' ? `$y = ${m}$ yalnız iki en alçak noktaya değer.` : `$${k} < ${m}$: doğru grafiğin altında kalır.`,
            `Kök sayısı: $${ans}$`,
          ],
        });
      }
      const a = r.int(2, 4);
      const kind = r.pick([4, 3, 2]);
      const k = kind === 4 ? r.int(1, a * a - 1) : kind === 3 ? a * a : r.int(a * a + 1, a * a + 8);
      const ans = kind * a;
      return numQ({
        text: `$|${poly([1, -2 * a, 0])}| = ${k}$ denkleminin farklı gerçek köklerinin toplamı kaçtır?`,
        ans,
        wrong: [2 * a, 3 * a, 4 * a, a, 0],
        sol: [
          `$y = ${poly([1, -2 * a, 0])}$ grafiği $x = ${a}$ doğrusuna göre simetriktir; kökleri $0$ ve $${2 * a}$.`,
          `$x = ${a}$ için değer $${-a * a}$. Mutlak değer bu parçayı yukarı katlar: tepe $(${a}, ${a * a})$.`,
          kind === 4 ? `$0 < ${k} < ${a * a}$: 4 kök var.` : kind === 3 ? `$${k} = ${a * a}$: 3 kök var; biri $x = ${a}$.` : `$${k} > ${a * a}$: 2 kök var.`,
          `Kökler $x = ${a}$ doğrusuna göre simetrik çiftlerdir; her çiftin toplamı $${2 * a}$.`,
          `Toplam: $${ans}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Artan, azalan ve ortalama değişim hızı
/** a hiking profile: up to x = 2, down to x = 4, up again */
const hike = (x: number): number => (x * x * x - 9 * x * x + 24 * x) / 10 + 2;
const MOVE: Record<number, string> = { 1: 'artan', 0: 'sabit', [-1]: 'azalan' };
const MOVE_DIR: Record<number, string> = { 1: 'artandır', 0: 'sabittir', [-1]: 'azalandır' };

const artanAzalan: Lesson = {
  id: 'ayt-artan-azalan',
  goal: 'Bir fonksiyonun artan, azalan ve sabit olduğu aralıkları grafikten okuyabilir, ortalama değişim hızını ve kapalı aralıkta en büyük, en küçük değeri bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir yürüyüş rotasının yükseklik grafiğine bak. Bazı kısımlarda tırmanırsın, bazılarında inersin.\n\nNerede yokuş yukarı gidiyorsun? Yol ortalama ne kadar dik? Bu soruların matematikteki adları: artan, azalan ve ortalama değişim hızı.',
      viz: { t: 'plot', x: [0, 6], y: [0, 6], fns: [{ f: hike, tone: 'acc' }], xLabel: 'km', yLabel: 'yükseklik' },
    },
    {
      k: 'explain',
      text: 'Bir aralıkta $x$ büyüdükçe $f(x)$ de büyüyorsa $f$ o aralıkta **artan**dır: $x_1 < x_2$ ise $f(x_1) < f(x_2)$.\n\n$x$ büyürken $f(x)$ küçülüyorsa **azalan**dır. Değişmiyorsa **sabit**tir. Grafiği soldan sağa oku: çıkıyor mu, iniyor mu?',
      viz: {
        t: 'plot',
        x: [0, 7],
        y: [0, 5],
        segs: [
          { a: [0, 1], b: [2, 4], tone: 'ok', label: 'artan' },
          { a: [2, 4], b: [4, 4], tone: 'info', label: 'sabit' },
          { a: [4, 4], b: [6.5, 0.5], tone: 'err', label: 'azalan' },
        ],
      },
      rule: '$f$, bir aralıkta $x_1 < x_2$ iken $f(x_1) < f(x_2)$ ise artan, $f(x_1) > f(x_2)$ ise azalandır.',
    },
    {
      k: 'quiz',
      text: 'Grafiği verilen $f(x) = x^2 - 4x + 1$ fonksiyonu hangi aralıkta azalandır?',
      viz: { t: 'plot', x: [-1, 5], y: [-4, 7], fns: [{ f: (x) => x * x - 4 * x + 1, label: 'y = f(x)', tone: 'acc' }], pts: [{ x: 2, y: -3, label: '(2, −3)', tone: 'warn' }] },
      options: ['$(2, \\infty)$', '$(0, 4)$', '$(-\\infty, 2)$', '$(-3, \\infty)$', '$(1, 5)$'],
      answer: 2,
      why: 'Grafik $x = 2$ noktasına kadar iner, sonra çıkar. $(0, 4)$ ve $(1, 5)$ aralıkları $2$\'nin iki yanını da içerir; orada hem iniş hem çıkış vardır.',
    },
    {
      k: 'explain',
      text: '$f$\'in $[a, b]$ aralığındaki **ortalama değişim hızı**, $y$\'deki değişimin $x$\'teki değişime oranıdır:\n\n$$\\frac{f(b) - f(a)}{b - a}$$\n\nBu sayı, $(a, f(a))$ ve $(b, f(b))$ noktalarından geçen doğrunun eğimidir. Eğriyi iki noktada kesen bu doğruya **kesen** denir.',
      viz: {
        t: 'plot',
        x: [-1, 4],
        y: [-1, 10],
        fns: [{ f: (x) => x * x, label: 'y = x²', tone: 'acc' }],
        segs: [{ a: [1, 1], b: [3, 9], tone: 'warn', label: 'eğim 4' }],
        pts: [
          { x: 1, y: 1, label: '(1, 1)' },
          { x: 3, y: 9, label: '(3, 9)' },
        ],
      },
      rule: 'Ortalama değişim hızı $\\frac{f(b) - f(a)}{b - a}$: grafikte $a$ ve $b$ noktalarını birleştiren kesenin eğimidir.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle $b$ değerini $1$\'e yaklaştır. Kesen, eğriye $x = 1$ noktasında yalnız değen bir doğruya dönüşür; eğim $2$\'ye yaklaşır.\n\nBu "anlık" eğim, ileride türev ünitesinin konusu olacak.',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 1.25, max: 4, step: 0.25, value: 3 },
        view: (b) => ({
          t: 'plot',
          x: [-1, 4.5],
          y: [-1, 17],
          fns: [{ f: (x) => x * x, label: 'y = x²', tone: 'acc' }],
          segs: [{ a: [1, 1], b: [b, b * b], tone: 'warn' }],
          pts: [
            { x: 1, y: 1, tone: 'ok' },
            { x: b, y: b * b, tone: 'warn' },
          ],
        }),
        caption: (b) => `$[1, ${tex(b)}]$ aralığında eğim $\\frac{${tex(b * b)} - 1}{${tex(b)} - 1} = ${tex(b + 1)}$`,
      },
    },
    {
      k: 'quiz',
      text: '$f(x) = x^2 + 1$ fonksiyonunun $[1, 3]$ aralığındaki ortalama değişim hızı kaçtır?',
      options: ['$8$', '$4$', '$5$', '$2$', '$6$'],
      answer: 1,
      why: '$f(3) = 10$, $f(1) = 2$. $\\frac{10 - 2}{3 - 1} = 4$. $8$ yanıtı $x$\'teki değişime bölmeyi unutur. $5 = \\frac{10}{2}$ ise $f(1)$\'i çıkarmayı unutur.',
    },
    {
      k: 'example',
      text: '$f(x) = x^3 - x$ fonksiyonunun $[-1, 2]$ aralığındaki ortalama değişim hızını bul.',
      lines: [
        'Sağ uç: $f(2) = 8 - 2 = 6$',
        'Sol uç: $f(-1) = -1 + 1 = 0$',
        '$y$\'deki değişim: $6 - 0 = 6$',
        '$x$\'teki değişim: $2 - (-1) = 3$',
        'Ortalama değişim hızı: $\\frac{6}{3} = 2$',
      ],
    },
    {
      k: 'explain',
      text: 'Kapalı bir aralıkta $f$\'in **en büyük değeri**, grafiğin en yüksek noktasının $y$ değeridir. **En küçük değeri** ise en alçak noktanınkidir.\n\nAday noktalar iki türlüdür: artıştan azalışa (veya tersine) dönülen noktalar ve aralığın uç noktaları. Grafikte en yüksek nokta uçtadır.',
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [0, 6],
        fns: [{ f: hike, tone: 'acc' }],
        pts: [
          { x: 0, y: 2, label: 'en küçük: 2', tone: 'info' },
          { x: 2, y: 4, label: '4', tone: 'dim' },
          { x: 4, y: 3.6, label: '3,6', tone: 'dim' },
          { x: 6, y: 5.6, label: 'en büyük: 5,6', tone: 'warn' },
        ],
      },
      rule: 'Kapalı aralıkta en büyük ve en küçük değer, artış ile azalışın yer değiştirdiği noktalarda veya uç noktalardadır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ortalama değişim hızı $0$ ise fonksiyon sabit olmayabilir. $f(x) = x^2$ için $[-2, 2]$ aralığında $\\frac{4 - 4}{4} = 0$ çıkar; ama grafik önce iner, sonra çıkar.\n\nOrtalama, yalnız iki ucu karşılaştırır. Aradaki inişleri ve çıkışları göstermez.',
      viz: { t: 'plot', x: [-3, 3], y: [-1, 6], fns: [{ f: (x) => x * x, label: 'y = x²', tone: 'acc' }], segs: [{ a: [-2, 4], b: [2, 4], tone: 'warn', label: 'eğim 0' }] },
    },
    {
      k: 'input',
      text: '$f(x) = 2x^2 - 3x$ fonksiyonunun $[1, 4]$ aralığındaki ortalama değişim hızı kaçtır?',
      answer: 7,
      hints: ['Önce iki uçtaki değerleri bul: $f(4)$ ve $f(1)$.', '$f(4) = 20$ ve $f(1) = -1$. Farkı $4 - 1$ ile böl.'],
      solution: '$f(4) = 32 - 12 = 20$, $f(1) = 2 - 3 = -1$. Ortalama değişim hızı $\\frac{20 - (-1)}{4 - 1} = \\frac{21}{3} = 7$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1350 dolayı',
      who: 'Nicole Oresme',
      text: 'Oresme, Paris\'te değişen bir büyüklüğü çizerek gösterdi: yatayda zaman, dikeyde hız. Böylece bir şeyin ne zaman arttığı, ne zaman azaldığı bir bakışta görüldü.\n\nAnlık değişimin hesabını üç yüzyıl sonra Newton ve Leibniz kurdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Ortalama hız, konumun ortalama değişim hızıdır: 2 saatte 150 km giden aracın ortalama hızı saatte 75 km\'dir. Araç bu arada durmuş da olabilir.\n\nYıllık enflasyon, fiyatların bir yıllık ortalama değişimidir. Borsa grafiklerindeki artan ve azalan dönemler de aynı dille okunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Artan: $x$ büyüdükçe $f(x)$ büyür. Azalan: küçülür.\n- Ortalama değişim hızı: $\\frac{f(b) - f(a)}{b - a}$, kesenin eğimi.\n- En büyük ve en küçük değer: dönüş noktalarında veya uçlarda.\n\nKarıştırma: ortalama değişim hızı $0$ olsa da fonksiyon sabit olmayabilir.',
    },
  ],
  gens: [
    // average rate of change
    (r, lv) => {
      const a = r.int(-3, 2);
      const b = a + r.int(1, 4);
      if (lv === 3) {
        const m = r.nz(-6, 6);
        const R = a + b + m;
        return numQ({
          text: `$f(x) = ${poly([1, 0, 0])} + mx$ fonksiyonunun $[${a}, ${b}]$ aralığındaki ortalama değişim hızı $${R}$ olduğuna göre $m$ kaçtır?`,
          ans: m,
          positive: false,
          wrong: [R + a + b, R - b, a + b - R, R, m + 1],
          sol: [`$f(${b}) = ${b * b} ${sgn(b, 'm')}$ ve $f(${a}) = ${a * a} ${sgn(a, 'm')}$`, `$f(${b}) - f(${a}) = ${b * b - a * a} ${sgn(b - a, 'm')}$`, `$\\frac{${b * b - a * a} ${sgn(b - a, 'm')}}{${b - a}} = ${a + b} + m$`, `$${a + b} + m = ${R}$ ise $m = ${m}$`],
        });
      }
      const c = lv === 1 ? 1 : r.pick([2, 3, -1, -2]);
      const p = r.int(-5, 5);
      const q = r.int(-5, 5);
      const F = (x: number) => c * x * x + p * x + q;
      const diff = F(b) - F(a);
      const ans = diff / (b - a);
      return numQ({
        text: `$f(x) = ${poly([c, p, q])}$ fonksiyonunun $[${a}, ${b}]$ aralığındaki ortalama değişim hızı kaçtır?`,
        ans,
        positive: false,
        wrong: [diff, -ans, c * (a + b), ans + c, 2 * ans],
        sol: [`$f(${b}) = ${F(b)}$`, `$f(${a}) = ${F(a)}$`, `$\\frac{f(${b}) - f(${a})}{${b} - ${par(a)}} = \\frac{${diff}}{${b - a}} = ${tex(ans)}$`],
      });
    },
    // read increasing / decreasing / constant intervals from a graph
    (r, lv) => {
      const n = lv === 1 ? 4 : lv === 2 ? 5 : 6;
      const kinds = lv === 1 ? [-1, 1] : [-1, 0, 1];
      let s: number[] = [];
      let t = -1;
      for (let i = 0; i < 200; i++) {
        s = Array.from({ length: n }, () => r.pick(kinds));
        t = r.pick(kinds);
        const L = s.filter((x) => x === t).length;
        if (L >= 1 && L <= n - 2) break;
      }
      const xs = [r.int(-6, -3)];
      for (let i = 0; i < n; i++) xs.push(xs[i] + r.int(1, 2));
      const ys = [r.int(-2, 3)];
      for (let i = 0; i < n; i++) ys.push(ys[i] + s[i] * r.int(1, 3));
      const runs: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        if (s[i] !== t || (i > 0 && s[i - 1] === t)) continue;
        let j = i;
        while (j < n && s[j] === t) j++;
        runs.push([i, j]);
      }
      const [i0, j0] = r.pick(runs);
      const bad: [number, number][] = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j <= n; j++) if (s.slice(i, j).some((x) => x !== t)) bad.push([i, j]);
      const iv = ([i, j]: [number, number]) => `$(${xs[i]}, ${xs[j]})$`;
      const right = iv([i0, j0]);
      return mcq({
        text: `Grafiği verilen $f$ fonksiyonu aşağıdaki aralıkların hangisinde **${MOVE_DIR[t]}**?`,
        viz: {
          t: 'plot',
          x: [xs[0] - 1, xs[n] + 1],
          y: [Math.min(...ys) - 1, Math.max(...ys) + 1],
          tick: 1,
          segs: s.map((_, i) => ({ a: [xs[i], ys[i]] as [number, number], b: [xs[i + 1], ys[i + 1]] as [number, number], tone: 'acc' as const })),
          pts: xs.map((x, i) => ({ x, y: ys[i] })),
        },
        right,
        wrong: r.shuffle(bad).slice(0, 4).map(iv),
        sol: [...s.map((x, i) => `$(${xs[i]}, ${xs[i + 1]})$: ${MOVE[x]}`), `Yalnız ${MOVE[t]} parçalardan oluşan aralık: ${right}`],
        hint: 'Bir aralığın içinde tek bir ters parça varsa o aralık uymaz.',
      });
    },
    // the greatest / least value on a closed interval
    (r, lv) => {
      if (lv === 1) {
        const m = r.nz(-4, 4);
        const c = r.int(-5, 5);
        const p = r.int(-4, 0);
        const q = p + r.int(2, 6);
        const f = (x: number) => m * x + c;
        const askMax = r.bool();
        const ans = askMax ? Math.max(f(p), f(q)) : Math.min(f(p), f(q));
        const other = askMax ? Math.min(f(p), f(q)) : Math.max(f(p), f(q));
        return numQ({
          text: `$f(x) = ${poly([m, c])}$ fonksiyonunun $[${p}, ${q}]$ aralığındaki en ${askMax ? 'büyük' : 'küçük'} değeri kaçtır?`,
          ans,
          positive: false,
          wrong: [other, f(0), ans + m, -ans],
          sol: [`Eğim $${m}$ ${m > 0 ? 'pozitif: fonksiyon artan' : 'negatif: fonksiyon azalan'}.`, `$f(${p}) = ${f(p)}$ ve $f(${q}) = ${f(q)}$`, `En ${askMax ? 'büyük' : 'küçük'} değer: $${ans}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(-3, 3);
        const b = r.int(-4, 4);
        const p = a - r.int(1, 5);
        const q = a + r.int(1, 5);
        const f = (x: number) => Math.abs(x - a) + b;
        const ans = Math.max(f(p), f(q));
        return numQ({
          text: `$f(x) = ${a === 0 ? '|x|' : `|x ${sgn(-a)}|`} ${sgn(b)}$ fonksiyonunun $[${p}, ${q}]$ aralığındaki en büyük değeri kaçtır?`.replace('| $', '|$'),
          ans,
          positive: false,
          wrong: [b, Math.min(f(p), f(q)), f(p) + f(q), q - p + b, ans + 1],
          sol: [`$f$, $x = ${a}$ noktasına kadar azalan, sonra artandır. Bu nokta aralığın içinde.`, `En büyük değer uçlardadır: $f(${p}) = ${f(p)}$, $f(${q}) = ${f(q)}$`, `En büyük değer: $${ans}$`],
        });
      }
      const a = r.int(-4, 2);
      const b = a + r.int(1, 4);
      const p = a - r.int(1, 4);
      const q = b + r.int(1, 4);
      const f = (x: number) => Math.abs(x - a) + Math.abs(x - b);
      const mx = Math.max(f(p), f(q));
      const mn = b - a;
      const ta = a === 0 ? '|x|' : `|x ${sgn(-a)}|`;
      const tb = b === 0 ? '|x|' : `|x ${sgn(-b)}|`;
      return numQ({
        text: `$f(x) = ${ta} + ${tb}$ fonksiyonunun $[${p}, ${q}]$ aralığındaki en büyük değeri ile en küçük değerinin toplamı kaçtır?`,
        ans: mx + mn,
        wrong: [f(p) + f(q), mx, mn + Math.min(f(p), f(q)), 2 * mx, mx + mn + 1],
        sol: [`$${a} \\le x \\le ${b}$ için $f(x) = ${mn}$ sabit; bu en küçük değerdir.`, `Dışarıda $f$ büyür; en büyük değer uçlardan birindedir.`, `$f(${p}) = ${f(p)}$, $f(${q}) = ${f(q)}$; en büyük $${mx}$`, `Toplam: $${mx} + ${mn} = ${mx + mn}$`],
      });
    },
  ],
};

export default [donusum, tekCift, parcali, artanAzalan] satisfies Lesson[];

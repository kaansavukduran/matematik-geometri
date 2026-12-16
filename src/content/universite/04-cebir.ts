// Üniversite · Cebir: gruptan cisme
import type { Geo, Lesson, Tone } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { divisors, fr, gcd, isPrime, lcm, poly, primeFactors } from '../../core/num';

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

/** x mod n in 0..n-1 */
const md = (x: number, n: number) => ((x % n) + n) % n;

/** the inverse of a modulo n (a and n coprime) */
function inv(a: number, n: number): number {
  for (let x = 1; x < n; x++) if (md(a * x, n) === 1) return x;
  return 0;
}

/** a^e mod n */
function powMod(a: number, e: number, n: number): number {
  let res = 1;
  let b = md(a, n);
  let k = e;
  while (k > 0) {
    if (k & 1) res = (res * b) % n;
    b = (b * b) % n;
    k >>= 1;
  }
  return res;
}

/** Euler phi */
function phi(n: number): number {
  let out = n;
  for (const p of new Set(primeFactors(n))) out = (out / p) * (p - 1);
  return out;
}

/** multiplicative order of a modulo p */
function ord(a: number, p: number): number {
  let x = md(a, p);
  for (let k = 1; k < p; k++) {
    if (x === 1) return k;
    x = (x * a) % p;
  }
  return p - 1;
}

/** the Turkish case ending of a number, with the apostrophe: ek(3, 'in') = "'ün", ek(6, 'e') = "'ya" */
function ek(n: number, kind: 'in' | 'e' | 'i' | 'de' | 'den'): string {
  const a = Math.abs(Math.round(n));
  const ones = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const w = a === 0 ? 'sıfır' : a % 10 ? ones[a % 10] : a % 100 ? tens[(a / 10) % 10] : a % 1000 ? 'yüz' : 'bin';
  const vs = w.match(/[aeıioöuü]/g) ?? ['e'];
  const v = vs[vs.length - 1];
  const back = 'aıou'.includes(v);
  const v4 = v === 'a' || v === 'ı' ? 'ı' : v === 'e' || v === 'i' ? 'i' : v === 'o' || v === 'u' ? 'u' : 'ü';
  const endV = /[aeıioöuü]$/.test(w);
  const hard = /[fstkçşhp]$/.test(w);
  if (kind === 'in') return `'${endV ? 'n' : ''}${v4}n`;
  if (kind === 'e') return `'${endV ? 'y' : ''}${back ? 'a' : 'e'}`;
  if (kind === 'i') return `'${endV ? 'y' : ''}${v4}`;
  return `'${hard ? 't' : 'd'}${back ? 'a' : 'e'}${kind === 'den' ? 'n' : ''}`;
}

const Z = (n: number | string) => `\\mathbb{Z}_{${n}}`;

type Txt = { at: [number, number]; s: string; tone?: Tone };

/** Two set balloons and the arrows of a map from the left list to the right list.
 *  An arrow is [from, to, tone]; the numbers are places in the two lists. */
function arrows(left: string[], right: string[], map: [number, number, Tone?][], o: { names?: [string, string]; toneL?: (Tone | undefined)[]; toneR?: (Tone | undefined)[]; note?: string } = {}): Geo {
  const G = 4.6;
  const half = (xs: string[]) => 0.2 + 0.1 * Math.max(...xs.map((x) => x.length));
  const hl = half(left);
  const hr = half(right);
  const yL = (i: number) => (left.length - 1) / 2 - i;
  const yR = (i: number) => (right.length - 1) / 2 - i;
  const pts: Record<string, [number, number]> = { L: [0, 0], R: [G, 0] };
  const texts: Txt[] = [
    { at: [0, left.length / 2 + 0.75], s: o.names?.[0] ?? 'A', tone: 'dim' },
    { at: [G, right.length / 2 + 0.75], s: o.names?.[1] ?? 'B', tone: 'dim' },
  ];
  left.forEach((s, i) => {
    pts[`P${i + 1}`] = [hl, yL(i)];
    texts.push({ at: [0, yL(i)], s, tone: o.toneL?.[i] });
  });
  right.forEach((s, i) => {
    pts[`Q${i + 1}`] = [G - hr, yR(i)];
    texts.push({ at: [G, yR(i)], s, tone: o.toneR?.[i] });
  });
  return {
    t: 'geo',
    pts,
    ellipses: [
      { c: 'L', rx: hl + 0.3, ry: left.length / 2 + 0.3, tone: 'dim' },
      { c: 'R', rx: hr + 0.3, ry: right.length / 2 + 0.3, tone: 'dim' },
    ],
    segs: map.map(([a, b, tone]) => ({ s: `P${a + 1}Q${b + 1}`, arrow: true, tone: tone ?? 'acc' })),
    texts,
    hide: Object.keys(pts),
    note: o.note,
  };
}

/** The elements of Z_n on a circle, like the numbers of a clock (0 at the top, clockwise).
 *  `tone(i)` colours the disc of i; `edges` are arrows i -> j between two discs. */
function ring(n: number, tone: (i: number) => Tone | undefined, o: { labels?: string[]; edges?: [number, number, Tone?][]; note?: string } = {}): Geo {
  const R = 2;
  const at = (i: number, r = R): [number, number] => [r * Math.cos(Math.PI / 2 - (2 * Math.PI * i) / n), r * Math.sin(Math.PI / 2 - (2 * Math.PI * i) / n)];
  const pts: Record<string, [number, number]> = { O: [0, 0] };
  const circles: Geo['circles'] = [{ c: 'O', r: R, tone: 'dim', dash: true }];
  const texts: Txt[] = [];
  for (let i = 0; i < n; i++) {
    pts[`P${i}`] = at(i);
    const t = tone(i);
    circles.push({ c: `P${i}`, r: 0.3, tone: t ?? 'dim', fill: t });
    texts.push({ at: at(i), s: o.labels?.[i] ?? String(i), tone: t ?? 'dim' });
  }
  const segs: Geo['segs'] = [];
  (o.edges ?? []).forEach(([a, b, t], k) => {
    const [ax, ay] = at(a);
    const [bx, by] = at(b);
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const c = 0.36 / d;
    pts[`A${k}`] = [ax + (bx - ax) * c, ay + (by - ay) * c];
    pts[`B${k}`] = [bx - (bx - ax) * c, by - (by - ay) * c];
    segs.push({ s: `A${k}B${k}`, arrow: true, tone: t ?? 'acc' });
  });
  return { t: 'geo', pts, circles, segs, texts, hide: Object.keys(pts), note: o.note };
}

/** A tower of fields: F at the bottom, K1 and K2 in the middle, L on top; the labels are the degrees on the lower edges. */
function diamond(names: [string, string, string, string], deg: [string, string, string?, string?], note?: string): Geo {
  const pts: Record<string, [number, number]> = { F: [0, 0], K: [-1.6, 1.3], M: [1.6, 1.3], L: [0, 2.6] };
  return {
    t: 'geo',
    pts,
    segs: [
      { s: 'FK', label: deg[0], tone: 'ok' },
      { s: 'FM', label: deg[1], tone: 'ok' },
      { s: 'KL', label: deg[2], tone: 'dim' },
      { s: 'ML', label: deg[3], tone: 'dim' },
    ],
    texts: [
      { at: pts.F, s: names[0], tone: 'info' },
      { at: pts.K, s: names[1], tone: 'acc' },
      { at: pts.M, s: names[2], tone: 'acc' },
      { at: pts.L, s: names[3], tone: 'warn' },
    ],
    hide: Object.keys(pts),
    note,
  };
}

// ---------------------------------------------------------------- Homomorfizma ve izomorfizma
const homomorfizma: Lesson = {
  id: 'uni-homomorfizma',
  goal: 'Bir eşlemenin homomorfizma olup olmadığını denetleyebilir, çekirdeğini bulabilir ve izomorfik grupları ayırt edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Saat 9\'da başlayan 7 saatlik bir iş saat kaçta biter? $9 + 7 = 16$, saatte $4$.\n\nİki yol var: önce topla sonra 12\'ye göre kalanı al, ya da önce kalanları al sonra saatte topla. Sonuç hep aynı. Bu "yapıyı koruyan eşleme" fikridir.',
      viz: {
        t: 'table',
        head: ['$a$', '$b$', '$a + b$', 'saatte'],
        rows: [
          ['$9$', '$7$', '$16$', '$4$'],
          ['$21$', '$19$', '$40$', '$4$'],
          ['$11$', '$5$', '$16$', '$4$'],
        ],
      },
    },
    {
      k: 'explain',
      text: '$(G, \\ast)$ ve $(H, \\circ)$ iki grup olsun. $\\varphi: G \\to H$ ("fi" diye okunur) eşlemesi her $a, b \\in G$ için\n\n$$\\varphi(a \\ast b) = \\varphi(a) \\circ \\varphi(b)$$\n\nkoşulunu sağlıyorsa $\\varphi$\'ye **homomorfizma** denir: önce işlem sonra eşleme, önce eşleme sonra işlem aynıdır.\n\nTahtada: $\\mathbb{Z}_6 \\to \\mathbb{Z}_3$, $x \\mapsto x \\bmod 3$.',
      rule: 'Homomorfizma: $\\varphi(ab) = \\varphi(a)\\varphi(b)$. İşlemi yapıp eşlemek ile eşleyip işlemi yapmak aynı sonucu verir.',
      viz: arrows(['0', '1', '2', '3', '4', '5'], ['0', '1', '2'], [0, 1, 2, 3, 4, 5].map((i): [number, number, Tone] => [i, i % 3, i >= 3 ? 'acc' : 'dim']), {
        names: ['ℤ₆', 'ℤ₃'],
        toneL: [undefined, undefined, undefined, 'acc', 'acc', 'acc'],
        note: 'φ(4 + 5) = φ(3) = 0 = 1 + 2 = φ(4) + φ(5)',
      }),
    },
    {
      k: 'explain',
      text: 'Örnekler:\n- $\\mathbb{Z} \\to \\mathbb{Z}_n$, $x \\mapsto x \\bmod n$: kalanlar toplanır.\n- $(\\mathbb{R}, +) \\to (\\mathbb{R}^{+}, \\cdot)$, $x \\mapsto e^x$: $e^{a + b} = e^a e^b$.\n- $\\det$: tersinir $2 \\times 2$ matrisler $\\to (\\mathbb{R}^{*}, \\cdot)$: $\\det(AB) = \\det A \\det B$.\n\nİkinci örnekte toplama, çarpmaya dönüşür.',
      viz: {
        t: 'plot',
        x: [-1, 3.4],
        y: [0, 22],
        fns: [{ f: (x) => Math.exp(x), label: 'y = eˣ', tone: 'acc' }],
        pts: [
          { x: 1, y: Math.E, label: 'e¹ ≈ 2,7', tone: 'info' },
          { x: 2, y: Math.exp(2), label: 'e² ≈ 7,4', tone: 'info' },
          { x: 3, y: Math.exp(3), label: 'e³ = e¹ · e² ≈ 20,1', tone: 'warn' },
        ],
        vlines: [1, 2, 3],
      },
    },
    {
      k: 'quiz',
      text: '$(\\mathbb{Z}, +) \\to (\\mathbb{Z}, +)$ eşlemelerinden hangisi homomorfizmadır?',
      options: ['$x \\mapsto x + 1$', '$x \\mapsto x^2$', '$x \\mapsto |x|$', '$x \\mapsto 3x$', '$x \\mapsto 2x + 1$'],
      answer: 3,
      why: '$3(a + b) = 3a + 3b$. $x + 1$ için $\\varphi(0) = 1$ olur, oysa homomorfizma $0$\'ı $0$\'a götürür. $x^2$ ve $|x|$, $a = 1$, $b = -1$ alınınca bozulur.',
    },
    {
      k: 'example',
      text: 'Her homomorfizma birim elemanı birime, tersi terse götürür. Neden?',
      lines: [
        '$e$, $G$\'nin birimi: $e = e \\ast e$',
        'İki yana $\\varphi$ uygula: $\\varphi(e) = \\varphi(e) \\circ \\varphi(e)$',
        'Soldan $\\varphi(e)^{-1}$ ile işlem yap: $e_H = \\varphi(e)$',
        'Şimdi $a \\ast a^{-1} = e$ eşitliğine $\\varphi$ uygula: $\\varphi(a) \\circ \\varphi(a^{-1}) = e_H$',
        'Demek ki $\\varphi(a^{-1}) = \\varphi(a)^{-1}$',
      ],
      viz: arrows(['0', '2', '4'], ['0', '1', '2'], [[0, 0, 'ok'], [1, 2, 'acc'], [2, 1, 'info']], {
        names: ['ℤ₆', 'ℤ₃'],
        toneL: ['ok', 'acc', 'info'],
        toneR: ['ok', 'info', 'acc'],
        note: 'Birim 0 → 0. 4 = −2 ve φ(4) = 1 = −φ(2).',
      }),
    },
    {
      k: 'explain',
      text: '$\\varphi$\'nin **çekirdeği**, birime giden elemanlardır: $\\ker \\varphi = \\{g \\in G : \\varphi(g) = e_H\\}$. **Görüntüsü** $\\operatorname{Im} \\varphi = \\{\\varphi(g)\\}$.\n\nSürgüyle $n$\'yi seç: $\\mathbb{Z} \\to \\mathbb{Z}_n$ eşlemesinde $0$\'a giden sayılar işaretli.',
      rule: 'Çekirdek: $\\ker \\varphi = \\{g : \\varphi(g) = e\\}$. Çekirdek ve görüntü birer alt gruptur.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 6, step: 1, value: 3 },
        view: (n) => {
          const marks: { x: number; label: string; tone: 'acc' }[] = [];
          for (let x = -12; x <= 12; x++) if (x % n === 0) marks.push({ x, label: String(x), tone: 'acc' });
          return { t: 'numline', min: -12, max: 12, step: 1, labelEvery: 12, marks };
        },
        caption: (n) => `$\\ker \\varphi = ${n}\\mathbb{Z} = \\{\\dots, ${-n}, 0, ${n}, ${2 * n}, \\dots\\}$: $${n}$${ek(n, 'in')} katları.`,
      },
    },
    {
      k: 'example',
      text: 'Teorem: $\\varphi$ birebirdir $\\iff$ $\\ker \\varphi = \\{e\\}$. ($\\iff$: "ancak ve ancak")',
      lines: [
        '($\\Rightarrow$) $\\varphi(e) = e_H$. Birebirse başka hiçbir eleman $e_H$\'ye gidemez.',
        '($\\Leftarrow$) $\\varphi(a) = \\varphi(b)$ olsun.',
        'O zaman $\\varphi(a b^{-1}) = \\varphi(a)\\varphi(b)^{-1} = e_H$',
        'Yani $a b^{-1} \\in \\ker \\varphi = \\{e\\}$, buradan $a b^{-1} = e$',
        'Sonuç: $a = b$. Birebirliği denetlemek için yalnız çekirdeğe bakmak yeter.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 1, max: 5, step: 1, value: 2 },
        view: (k) => {
          const L = ['0', '1', '2', '3', '4', '5'];
          return arrows(L, L, [0, 1, 2, 3, 4, 5].map((i): [number, number, Tone] => [i, (k * i) % 6, (k * i) % 6 === 0 ? 'warn' : 'dim']), {
            names: ['ℤ₆', 'ℤ₆'],
            toneL: [0, 1, 2, 3, 4, 5].map((i) => ((k * i) % 6 === 0 ? 'warn' : undefined)),
            toneR: ['warn'],
            note: `φ(x) = ${k}x`,
          });
        },
        caption: (k) => {
          const ker = [0, 1, 2, 3, 4, 5].filter((i) => (k * i) % 6 === 0);
          return `$\\varphi(x) = ${k}x$: $\\ker \\varphi = \\{${ker.join(', ')}\\}$. ${ker.length === 1 ? 'Çekirdek yalnız $0$: her eleman ayrı yere gider, birebir.' : `$0$'a ${ker.length} ok gelir: birebir değil.`}`;
        },
      },
    },
    {
      k: 'input',
      text: '$\\varphi: \\mathbb{Z}_{12} \\to \\mathbb{Z}_{12}$, $\\varphi(x) = 4x$ bir homomorfizmadır. $\\ker \\varphi$ kaç elemanlıdır?',
      answer: 4,
      hints: ['$4x \\equiv 0 \\pmod{12}$ koşulunu sağlayan $x$\'leri ara.', '$4x$, $12$\'nin katı olmalı: $x$, $3$\'ün katı olmalı.'],
      solution: '$4x \\equiv 0 \\pmod{12}$ $\\iff$ $x \\in \\{0, 3, 6, 9\\}$. Çekirdek $4$ elemanlıdır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Birebir ve örten homomorfizmaya **izomorfizma** denir; $G \\cong H$ yazılır. İki grup aynı yapıdadır, yalnız adlar farklıdır.\n\nEleman sayısı aynı olmak yetmez. $\\mathbb{Z}_4$\'te $1$\'in mertebesi $4$; $\\mathbb{Z}_2 \\times \\mathbb{Z}_2$\'de her elemanın mertebesi en çok $2$. İzomorfizma mertebeyi korur: bu iki grup izomorfik değildir.',
      rule: 'İzomorfizma: birebir ve örten homomorfizma. İzomorfik gruplarda elemanların mertebeleri aynıdır.',
      viz: {
        t: 'grid',
        w: 9,
        h: 4,
        rects: [0, 1, 2, 3].flatMap((i) =>
          [0, 1, 2, 3].flatMap((j) => {
            const T: Tone[] = ['acc', 'info', 'ok', 'vio'];
            const a = (i + j) % 4;
            const b = i ^ j;
            return [
              { x: j, y: 3 - i, w: 1, h: 1, tone: T[a], label: String(a) },
              { x: 5 + j, y: 3 - i, w: 1, h: 1, tone: T[b], label: 'eabc'[b] },
            ];
          }),
        ),
        note: 'Sol ℤ₄, sağ ℤ₂ × ℤ₂. Sağda köşegen hep e.',
      },
    },
    {
      k: 'quiz',
      text: 'Hangi grup $\\mathbb{Z}_6$\'ya izomorftur?',
      options: ['$\\mathbb{Z}_2 \\times \\mathbb{Z}_2$', '$S_3$ (üçgenin simetrileri)', '$\\mathbb{Z}_2 \\times \\mathbb{Z}_3$', '$\\mathbb{Z}_3 \\times \\mathbb{Z}_3$', '$(\\mathbb{Z}, +)$'],
      answer: 2,
      why: '$(1, 1)$ elemanının mertebesi $\\operatorname{okek}(2, 3) = 6$: grup döngüseldir. $S_3$ de 6 elemanlı ama değişmeli değil. Diğerlerinin eleman sayısı 6 değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1870',
      who: 'Camille Jordan',
      text: 'Jordan, Galois\'nın fikirlerini düzenleyen büyük kitabını yazdı. Aynı yapıda olan iki grubu tanımlamak için "izomorfizma" sözcüğünü kullandı.\n\nAmaç, denklemlerin köklerini karıştıran permütasyon gruplarını karşılaştırmaktı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'plot',
        x: [0, 8],
        y: [-0.6, 2.2],
        fns: [{ f: (x) => Math.log(x), tone: 'acc', from: 0.55 }],
        segs: [
          { a: [2, 0], b: [2, Math.log(2)], tone: 'info' },
          { a: [3, 0], b: [3, Math.log(3)], tone: 'ok' },
          { a: [6, 0], b: [6, Math.log(2)], tone: 'info', label: 'log 2' },
          { a: [6, Math.log(2)], b: [6, Math.log(6)], tone: 'ok', label: 'log 3' },
        ],
        pts: [{ x: 6, y: Math.log(6), label: 'log 6', tone: 'warn' }],
      },
      text: '- Logaritma cetveli bir izomorfizmadır: $\\log(ab) = \\log a + \\log b$ çarpmayı toplamaya çevirir. Tahtada: $\\log 6 = \\log 2 + \\log 3$.\n- Kimyada bir molekülün simetri grubu, izomorfik olduğu soyut grupla sınıflanır; tayf çizgileri buradan okunur.\n- Rubik küpü çözen algoritmalar küpün grubunu daha küçük gruplara eşleyerek çalışır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Homomorfizma: $\\varphi(ab) = \\varphi(a)\\varphi(b)$.\n- Çekirdek: birime giden elemanlar. Birebir $\\iff$ çekirdek $\\{e\\}$.\n- İzomorfizma: birebir ve örten homomorfizma.\n\nKarıştırma: aynı **eleman sayısı** izomorfizma için yetmez; **yapı** aynı olmalı.',
    },
  ],
  gens: [
    // kernel or image of x -> kx on Z_n
    (r, lv) => {
      const n = lv === 1 ? r.pick([6, 8, 10, 12]) : r.pick([12, 15, 18, 20, 24, 30, 36]);
      let k = r.int(2, n - 1);
      for (let g = 0; gcd(k, n) === 1 && g < 30; g++) k = r.int(2, n - 1);
      const g = gcd(k, n);
      const head = `$\\varphi: ${Z(n)} \\to ${Z(n)}$, $\\varphi(x) = ${k}x$ bir homomorfizmadır.`;
      if (lv < 3)
        return numQ({
          text: `${head} $\\ker \\varphi$ kaç elemanlıdır?`,
          ans: g,
          wrong: [n / g, k, n - k, 1, n],
          sol: [`$${k}x \\equiv 0 \\pmod{${n}}$ olmalı.`, `Bu, $x$\'in $\\frac{${n}}{\\gcd(${k}, ${n})} = ${n / g}$${ek(n / g, 'in')} katı olması demektir.`, `$${n}$${ek(n, 'den')} küçük katlar: $0, ${n / g}, \\dots$`, `Sayıları $\\gcd(${k}, ${n}) = ${g}$. Çekirdek $${g}$ elemanlı.`],
        });
      return numQ({
        text: `${head} $\\operatorname{Im} \\varphi$ (görüntü) kaç elemanlıdır?`,
        ans: n / g,
        wrong: [g, k, n, n - g],
        sol: [`Çekirdek: $${k}x \\equiv 0$ çözümleri, $\\gcd(${k}, ${n}) = ${g}$ eleman.`, `Her görüntü elemanına çekirdek kadar eleman gider.`, `$|\\operatorname{Im} \\varphi| = \\frac{${n}}{${g}} = ${n / g}$`],
      });
    },
    // value of a homomorphism given by phi(1), or the number of homomorphisms Z_n -> Z_m
    (r, lv) => {
      if (lv < 3) {
        const m = r.int(5, 12);
        const k = r.int(2, m - 1);
        const a = lv === 1 ? r.int(10, 60) : -r.int(10, 60);
        const ans = md(a * k, m);
        return numQ({
          text: `$\\varphi: (\\mathbb{Z}, +) \\to ${Z(m)}$ bir homomorfizma ve $\\varphi(1) = ${k}$ olsun. $\\varphi(${a})$ hangi elemandır? ($0$ ile $${m - 1}$ arasında yaz.)`,
          ans,
          wrong: [md(a, m), md(a + k, m), md(-ans, m), md(Math.abs(a) * k, m)],
          sol: [`$${a}$, $1$\'in ${a < 0 ? `tersinin $${-a}$ katı` : `$${a}$ katı`}dır.`, `Homomorfizma katları korur: $\\varphi(${a}) = ${a} \\cdot \\varphi(1) = ${a} \\cdot ${k} = ${a * k}$`, `$${m}$${ek(m, 'e')} göre kalan: $${ans}$`],
        });
      }
      const n = r.int(4, 30);
      const m = r.int(4, 30);
      const g = gcd(n, m);
      return numQ({
        text: `$${Z(n)} \\to ${Z(m)}$ kaç farklı grup homomorfizması vardır?`,
        ans: g,
        wrong: [lcm(n, m), n, m, 1, n * m],
        sol: [`$\\varphi$, $\\varphi(1) = k$ ile belirlenir: $\\varphi(x) = kx$.`, `$${Z(n)}$${ek(n, 'de')} $${n} \\cdot 1 = 0$. Bu yüzden $${n}k \\equiv 0 \\pmod{${m}}$ olmalı.`, `Bu koşulu sağlayan $k$\'ler $\\frac{${m}}{${g}} = ${m / g}$${ek(m / g, 'in')} katları.`, `Sayıları $\\gcd(${n}, ${m}) = ${g}$.`],
      });
    },
    // which map is a homomorphism
    (r) => {
      const k = r.int(2, 9);
      const homs: [string, string][] = [
        [`$(\\mathbb{Z}, +) \\to (\\mathbb{Z}, +)$, $x \\mapsto ${k}x$`, `$${k}(a + b) = ${k}a + ${k}b$.`],
        [`$(\\mathbb{R}, +) \\to (\\mathbb{R}^{+}, \\cdot)$, $x \\mapsto ${k}^{x}$`, `$${k}^{a + b} = ${k}^{a} \\cdot ${k}^{b}$.`],
        [`$(\\mathbb{Z}, +) \\to ${Z(k)}$, $x \\mapsto x \\bmod ${k}$`, `Toplamın kalanı, kalanların toplamının kalanıdır.`],
        [`$(\\mathbb{R}^{+}, \\cdot) \\to (\\mathbb{R}, +)$, $x \\mapsto \\log_{${k}} x$`, `$\\log_{${k}}(ab) = \\log_{${k}} a + \\log_{${k}} b$.`],
        [`$(\\mathbb{C}^{*}, \\cdot) \\to (\\mathbb{R}^{+}, \\cdot)$, $z \\mapsto |z|^{${k}}$`, `$|zw|^{${k}} = |z|^{${k}} |w|^{${k}}$.`],
      ];
      const non = [
        `$(\\mathbb{Z}, +) \\to (\\mathbb{Z}, +)$, $x \\mapsto x + ${k}$`,
        `$(\\mathbb{R}, +) \\to (\\mathbb{R}, +)$, $x \\mapsto x^{2}$`,
        `$(\\mathbb{R}, +) \\to (\\mathbb{R}, +)$, $x \\mapsto ${k}x + 1$`,
        `$(\\mathbb{R}, +) \\to (\\mathbb{R}^{+}, \\cdot)$, $x \\mapsto x^{2} + 1$`,
        `$(\\mathbb{Z}, +) \\to (\\mathbb{Z}, +)$, $x \\mapsto |x|$`,
        `$(\\mathbb{R}^{+}, \\cdot) \\to (\\mathbb{R}^{+}, \\cdot)$, $x \\mapsto x + ${k}$`,
      ];
      const [right, why] = r.pick(homs);
      return mcq({
        text: 'Aşağıdaki eşlemelerden hangisi bir grup homomorfizmasıdır?',
        right,
        wrong: r.shuffle(non).slice(0, 4),
        sol: ['Koşul: $\\varphi(a \\ast b) = \\varphi(a) \\circ \\varphi(b)$. İlk denetim: birim birime gitmeli.', why, 'Diğerlerinde ya birim birime gitmez ya da $a = 1$, $b = 1$ (veya $-1$) gibi bir seçim eşitliği bozar.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Normal alt grup ve bölüm grubu
const TONES = ['acc', 'info', 'ok', 'warn', 'vio', 'err'] as const;

const bolumGrubu: Lesson = {
  id: 'uni-bolum-grubu',
  goal: 'Yan kümelerle bölüm grubunu kurabilir, normal alt grubun neden gerektiğini açıklayabilir ve birinci izomorfizma teoremini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Çift + tek = tek. Hangi çifti, hangi teki seçersen seç sonuç tek çıkar.\n\nYani "çiftler" ve "tekler" sınıflarını birer eleman gibi toplayabilirsin. İki elemanlı yeni bir grup doğar. Bu, bir grubu bir alt grubuna **bölmek**tir.',
      viz: {
        t: 'table',
        head: ['$+$', 'çift', 'tek'],
        rows: [
          ['çift', 'çift', 'tek'],
          ['tek', 'tek', 'çift'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Hatırla: $H \\le G$ ise $a$\'nın **sol yan kümesi** $aH = \\{ah : h \\in H\\}$. Yan kümeler $G$\'yi eşit büyüklükte, ayrık parçalara böler.\n\nSürgüyle $n$\'yi seç: $n\\mathbb{Z}$\'nin yan kümeleri ayrı renklerde.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 6, step: 1, value: 3 },
        view: (n) => {
          const marks = [];
          for (let x = -6; x <= 11; x++) marks.push({ x, tone: TONES[md(x, n)] });
          return { t: 'numline', min: -6, max: 11, step: 1, labelEvery: 2, marks };
        },
        caption: (n) => `$${n}\\mathbb{Z}$\'nin $${n}$ yan kümesi var: $0 + ${n}\\mathbb{Z}, \\dots, ${n - 1} + ${n}\\mathbb{Z}$. Aynı renk, aynı yan küme.`,
      },
    },
    {
      k: 'explain',
      text: '$H$ alt grubu her $g \\in G$ için $gH = Hg$ sağlıyorsa $H$\'ye **normal alt grup** denir; $H \\trianglelefteq G$ yazılır. Denk koşul: $gHg^{-1} = H$.\n\nDeğişmeli grupta her alt grup normaldir. Ama $S_3$\'te $H = \\{e, (1\\,2)\\}$ normal değildir: $(1\\,3)H \\ne H(1\\,3)$.',
      rule: 'Normal alt grup: her $g$ için $gH = Hg$, yani $gHg^{-1} = H$. Değişmeli gruplarda her alt grup normaldir.',
      viz: {
        t: 'table',
        head: ['$S_3$, $H = \\{e, (1\\,2)\\}$', 'elemanlar'],
        rows: [
          ['$(1\\,3)H$', '$(1\\,3),\\ (1\\,3)(1\\,2) = (1\\,2\\,3)$'],
          ['$H(1\\,3)$', '$(1\\,3),\\ (1\\,2)(1\\,3) = (1\\,3\\,2)$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Aşağıdakilerden hangisi **her zaman** normal alt gruptur?',
      options: ['Bir homomorfizmanın çekirdeği', 'Bir homomorfizmanın görüntüsü', 'İki elemanlı her alt grup', 'Bir elemanın ürettiği alt grup', 'Her alt grup'],
      answer: 0,
      why: '$k \\in \\ker \\varphi$ ise $\\varphi(gkg^{-1}) = \\varphi(g) e \\varphi(g)^{-1} = e$. Yani $g(\\ker \\varphi)g^{-1} \\subseteq \\ker \\varphi$. $S_3$\'teki $\\{e, (1\\,2)\\}$ diğer şıkları çürütür.',
    },
    {
      k: 'example',
      text: 'Yan kümeleri $(aH)(bH) = abH$ diye çarpmak istiyoruz. Bu tanım temsilciden bağımsız mı?\n\nTahtada değişmeli $\\mathbb{Z}_{12}$, $H = \\{0, 3, 6, 9\\}$: temsilci değişir, yan küme değişmez.',
      viz: {
        t: 'table',
        head: ['$a\' \\in 1 + H$', '$b\' \\in 2 + H$', '$a\' + b\'$', 'yan küme'],
        rows: [
          ['$1$', '$2$', '$3$', '$H$'],
          ['$4$', '$5$', '$9$', '$H$'],
          ['$7$', '$11$', '$6$', '$H$'],
          ['$10$', '$2$', '$0$', '$H$'],
        ],
      },
      lines: [
        'Başka temsilciler seç: $a\' = ah_1$, $b\' = bh_2$ ($h_1, h_2 \\in H$)',
        '$a\'b\' = a h_1 b h_2 = ab \\, (b^{-1} h_1 b) \\, h_2$',
        '$a\'b\'H = abH$ olması için $b^{-1} h_1 b \\in H$ gerekir.',
        'Bu, her $b$ için $b^{-1}Hb \\subseteq H$ demektir: $H$ normal.',
        'Sonuç: çarpım ancak $H$ normal olduğunda iyi tanımlıdır.',
      ],
    },
    {
      k: 'explain',
      text: '$H \\trianglelefteq G$ ise yan kümeler $(aH)(bH) = abH$ işlemiyle bir grup olur: **bölüm grubu** $G/H$. Birimi $H$\'nin kendisidir.\n\n$G$ sonluysa Lagrange\'dan $|G/H| = \\frac{|G|}{|H|}$. Örnek: $\\mathbb{Z}/n\\mathbb{Z}$, kalanların grubu $\\mathbb{Z}_n$\'dir.',
      rule: 'Bölüm grubu: $G/H = \\{aH\\}$, işlem $(aH)(bH) = abH$. Sonlu grupta $|G/H| = |G| / |H|$.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 0, max: 11, step: 1, value: 1 },
        play: true,
        view: (a) => {
          const c = a % 3;
          return ring(12, (i) => (i % 3 === c ? TONES[c] : undefined), {
            edges: [0, 1, 2].map((j): [number, number, Tone] => [(a + 3 * j) % 12, (a + 3 * j + 3) % 12, TONES[c]]),
            note: 'ℤ₁₂, H = {0, 3, 6, 9}',
          });
        },
        caption: (a) => {
          const c = a % 3;
          return `$${a} + H = \\{${[0, 1, 2, 3].map((j) => (c + 3 * j) % 12).join(', ')}\\} = ${c} + H$. Yalnız $3$ farklı yan küme var: $|G/H| = \\frac{12}{4} = 3$.`;
        },
      },
    },
    {
      k: 'input',
      text: '$\\mathbb{Z}_{12}$\'de $H = \\{0, 4, 8\\}$ alt grubu veriliyor. $\\mathbb{Z}_{12} / H$ bölüm grubu kaç elemanlıdır?',
      answer: 4,
      hints: ['Lagrange: $|G/H| = |G| / |H|$', '$|G| = 12$, $|H| = 3$'],
      solution: '$\\frac{12}{3} = 4$. Yan kümeler: $H$, $1 + H$, $2 + H$, $3 + H$.',
      viz: ring(12, (i) => (i % 4 === 0 ? 'ok' : undefined), { note: 'ℤ₁₂ ve H = {0, 4, 8}' }),
    },
    {
      k: 'explain',
      text: '**Birinci izomorfizma teoremi**: $\\varphi: G \\to K$ bir homomorfizma olsun. O zaman $\\ker \\varphi$ normaldir ve\n\n$$G / \\ker \\varphi \\cong \\operatorname{Im} \\varphi$$\n\nYani $\\varphi$, çekirdeği "bir noktaya ezer"; geriye görüntü kalır. Tahtada $x \\mapsto x \\bmod 3$.',
      rule: 'Birinci izomorfizma teoremi: $G / \\ker \\varphi \\cong \\operatorname{Im} \\varphi$. Sonlu grupta $|G| = |\\ker \\varphi| \\cdot |\\operatorname{Im} \\varphi|$.',
      viz: arrows(['0', '3', '1', '4', '2', '5'], ['0', '1', '2'], [[0, 0, 'acc'], [1, 0, 'acc'], [2, 1, 'info'], [3, 1, 'info'], [4, 2, 'vio'], [5, 2, 'vio']], {
        names: ['ℤ₆', 'ℤ₃'],
        toneL: ['acc', 'acc', 'info', 'info', 'vio', 'vio'],
        toneR: ['acc', 'info', 'vio'],
        note: 'ker φ = {0, 3}. Her renk bir yan küme.',
      }),
    },
    {
      k: 'example',
      text: 'Teoremin ispat fikri ve iki örnek.',
      lines: [
        '$K = \\ker \\varphi$. $\\psi(gK) = \\varphi(g)$ tanımla.',
        'İyi tanımlı: $k \\in K$ için $\\varphi(gk) = \\varphi(g)e = \\varphi(g)$.',
        'Birebir: $\\psi(gK) = e$ ise $g \\in K$, yani $gK = K$. Örtenlik $\\operatorname{Im} \\varphi$\'ye zaten var.',
        'Örnek 1: $\\mathbb{Z} \\to \\mathbb{Z}_n$, çekirdek $n\\mathbb{Z}$: $\\mathbb{Z}/n\\mathbb{Z} \\cong \\mathbb{Z}_n$',
        'Örnek 2: $\\det$, çekirdek $SL_2$ (determinantı 1 olanlar): $GL_2(\\mathbb{R}) / SL_2(\\mathbb{R}) \\cong \\mathbb{R}^{*}$',
      ],
    },
    {
      k: 'quiz',
      text: '$\\varphi: (\\mathbb{R}, +) \\to (\\mathbb{C}^{*}, \\cdot)$, $\\varphi(x) = e^{2\\pi i x}$ olsun. Çekirdek $\\mathbb{Z}$\'dir. $\\mathbb{R}/\\mathbb{Z}$ neye izomorftur?',
      options: ['$(\\mathbb{Z}, +)$', '$(\\mathbb{R}, +)$', '$\\mathbb{Z}_2$', 'Birim çember: $\\{z : |z| = 1\\}$', 'Tek elemanlı grup'],
      answer: 3,
      why: '$e^{2\\pi i x}$ birim çemberi dolaşır, yani görüntü birim çemberdir. Teoreme göre $\\mathbb{R}/\\mathbb{Z} \\cong \\operatorname{Im} \\varphi$. Bölmek çekirdeği atar, görüntüyü bırakır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1832',
      who: 'Évariste Galois',
      text: 'Galois, düellodan önceki gece yazdığı mektupta bir alt grubun "özel" bir ayrışımından söz etti: sol ve sağ yan kümelerin aynı olması. Bugünkü adıyla normal alt grup.\n\nBir denklemin köklerle çözülebilmesini bu ayrışımlara bağladı. İzomorfizma teoremlerini genel biçimiyle Emmy Noether 1920\'lerde yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'plot',
        x: [-1.4, 1.4],
        y: [-1.3, 1.3],
        equal: true,
        tick: 1,
        curves: [
          { p: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], tone: 'dim', dash: true },
          { p: (t) => [(0.3 + 0.1 * t) * Math.cos(t), (0.3 + 0.1 * t) * Math.sin(t)], t: [0, (370 * Math.PI) / 180], tone: 'info', arrow: true, label: '370°' },
        ],
        segs: [{ a: [0, 0], b: [Math.cos(Math.PI / 18), Math.sin(Math.PI / 18)], tone: 'acc', arrow: true, label: '10°' }],
      },
      text: '- Açılar $\\mathbb{R}/2\\pi\\mathbb{Z}$\'nin elemanlarıdır: $370^\\circ$ ile $10^\\circ$ aynı yönü gösterir.\n- Hata düzelten kodlarda alınan mesajın yan kümesi bulunur; hata, o yan kümenin en hafif elemanı sayılır (sendrom çözümü).\n- Kristallerde ötelemeler alt grubuna bölmek, simetrinin "nokta grubunu" verir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Normal alt grup: $gH = Hg$. Çekirdekler hep normaldir.\n- Bölüm grubu: $G/H$, işlem $(aH)(bH) = abH$.\n- $G / \\ker \\varphi \\cong \\operatorname{Im} \\varphi$.\n\nKarıştırma: $G/H$ her alt grup için kurulamaz; işlem ancak $H$ **normal** ise iyi tanımlıdır.',
    },
  ],
  gens: [
    // size of a quotient or of a kernel
    (r, lv) => {
      if (lv === 1) {
        const n = r.pick([8, 10, 12, 15, 18, 20, 24]);
        const ds = divisors(n).filter((d) => d > 1 && d < n);
        const a = r.pick(ds);
        const h = n / a;
        return numQ({
          text: `$${Z(n)}$${ek(n, 'de')} $H = \\langle ${a} \\rangle$ ($${a}$${ek(a, 'in')} ürettiği alt grup) veriliyor. $${Z(n)} / H$ kaç elemanlıdır?`,
          ans: a,
          wrong: [h, n, n - a, a + 1],
          sol: [`$\\langle ${a} \\rangle = \\{0, ${a}, ${2 * a}, \\dots\\}$: $${h}$ eleman.`, `Lagrange: $|G/H| = \\frac{${n}}{${h}} = ${a}$`],
        });
      }
      if (lv === 2) {
        const order = r.pick([12, 24, 30, 36, 48, 60]);
        const ds = divisors(order).filter((d) => d > 1 && d < order);
        const k = r.pick(ds);
        return numQ({
          text: `$\\varphi: G \\to K$ bir homomorfizma, $|G| = ${order}$ ve $|\\ker \\varphi| = ${k}$. $\\operatorname{Im} \\varphi$ kaç elemanlıdır?`,
          ans: order / k,
          wrong: [k, order - k, order, order * k],
          sol: [`Birinci izomorfizma teoremi: $G/\\ker \\varphi \\cong \\operatorname{Im} \\varphi$`, `$|\\operatorname{Im} \\varphi| = \\frac{|G|}{|\\ker \\varphi|} = \\frac{${order}}{${k}} = ${order / k}$`],
        });
      }
      const m = r.pick([6, 8, 9, 10, 12, 15]);
      const k = r.int(2, m - 1);
      const o = m / gcd(k, m);
      const n = o * r.int(2, 5);
      return numQ({
        text: `$\\varphi: ${Z(n)} \\to ${Z(m)}$, $\\varphi(x) = ${k}x$ bir homomorfizmadır. $\\ker \\varphi$ kaç elemanlıdır?`,
        ans: n / o,
        wrong: [o, gcd(k, m), n - o, m / o, n / gcd(k, n)],
        sol: [`Görüntü, $${k}$${ek(k, 'in')} $${Z(m)}$${ek(m, 'de')} ürettiği alt grup: $${k}$${ek(k, 'in')} mertebesi $\\frac{${m}}{\\gcd(${k}, ${m})} = ${o}$`, `$|\\operatorname{Im} \\varphi| = ${o}$`, `$|\\ker \\varphi| = \\frac{${n}}{${o}} = ${n / o}$`],
      });
    },
    // computing in Z_n / <d>
    (r, lv) => {
      const d = r.int(3, lv === 1 ? 6 : 12);
      const n = d * r.int(2, 5);
      if (lv < 3) {
        const a = r.int(1, n - 1);
        const b = r.int(1, n - 1);
        const ans = md(a + b, d);
        return numQ({
          text: `$G = ${Z(n)}$, $H = \\langle ${d} \\rangle$. $G/H$\'de $(${a} + H) + (${b} + H) = c + H$ ve $0 \\le c < ${d}$ ise $c$ kaçtır?`,
          ans,
          wrong: [md(a + b, n), md(a * b, d), md(a - b, d), md(a + b + 1, d)],
          sol: [`İşlem temsilcilerle yapılır: $(${a} + ${b}) + H = ${a + b} + H$`, `$H$, $${d}$${ek(d, 'in')} katlarıdır: temsilciyi $${d}$${ek(d, 'e')} göre kalana indir.`, `$${a + b} = ${d} \\cdot ${Math.floor((a + b) / d)} + ${ans}$, yani $c = ${ans}$`],
        });
      }
      let a = r.int(1, d - 1);
      if (gcd(a, d) === 1) a = (a * 2) % d || 2;
      const o = d / gcd(a, d);
      return numQ({
        text: `$G = ${Z(n)}$, $H = \\langle ${d} \\rangle$. $G/H$\'de $${a} + H$ elemanının mertebesi kaçtır?`,
        ans: o,
        wrong: [n / gcd(a, n), d, gcd(a, d), n / d],
        sol: [`$G/H \\cong ${Z(d)}$: temsilcileri $${d}$${ek(d, 'e')} göre al.`, `$k \\cdot ${a} \\equiv 0 \\pmod{${d}}$ sağlayan en küçük $k > 0$ aranıyor.`, `$k = \\frac{${d}}{\\gcd(${a}, ${d})} = ${o}$`],
      });
    },
    // which group is the quotient
    (r, lv) => {
      const d = r.int(2, lv === 1 ? 6 : 12);
      const n = d * r.int(2, 6);
      const right = `$${Z(d)}$`;
      const wrong = four(right, [`$${Z(n / d)}$`, `$${Z(n)}$`, `$${Z(n - d)}$`, `$${Z(d + 1)}$`, n % 2 ? `$${Z(n + d)}$` : `$${Z(2)} \\times ${Z(n / 2)}$`], [`$${Z(d + 2)}$`, `$(\\mathbb{Z}, +)$`]);
      return mcq({
        text: `$\\varphi: \\mathbb{Z}_{${n}} \\to \\mathbb{Z}_{${n}}$, $\\varphi(x) = ${n / d}x$ homomorfizmasının çekirdeği $K$ olsun. $\\mathbb{Z}_{${n}} / K$ hangi gruba izomorftur?`,
        right,
        wrong,
        sol: [`Görüntü: $${n / d}$${ek(n / d, 'in')} katları, $\\{0, ${n / d}, ${(2 * n) / d}, \\dots\\}$: $${d}$ elemanlı döngüsel grup.`, `Birinci izomorfizma teoremi: $\\mathbb{Z}_{${n}} / K \\cong \\operatorname{Im} \\varphi \\cong ${Z(d)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Halka ve ideal
const ideal: Lesson = {
  id: 'uni-ideal',
  goal: 'Bir alt kümenin ideal olup olmadığını denetleyebilir, bölüm halkasını kurabilir ve $\\mathbb{Z}/n\\mathbb{Z}$\'nin ne zaman cisim olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Çift sayılar kümesi iki özelliğe sahip: iki çiftin toplamı çifttir. Bir çifti **herhangi bir** tam sayıyla çarparsan yine çift çıkar.\n\nİkinci özellik bir "yutma" özelliğidir. Halkayı bölüp kalanlarla çarpma yapabilmek için tam da bu gerekir.',
      viz: {
        t: 'numline',
        min: -6,
        max: 14,
        step: 1,
        labelEvery: 2,
        marks: [
          ...[-6, -4, -2, 0, 2, 6, 8, 10, 14].map((x) => ({ x, tone: 'acc' as const })),
          { x: 4, label: '4', tone: 'ok' },
          { x: 12, label: '3 · 4', tone: 'warn' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$R$ değişmeli bir halka olsun. $I \\subseteq R$ şu iki koşulu sağlıyorsa **ideal**dir:\n- $I$, toplamaya göre alt gruptur.\n- $r \\in R$ ve $a \\in I$ ise $ra \\in I$ (yutma).\n\n$a$\'nın katlarından oluşan $(a) = aR$ idealine **temel ideal** denir. Tahtada $I = 3\\mathbb{Z}$, $a = 6$.',
      rule: 'İdeal: toplamaya göre alt grup ve yutma özelliği: $r \\in R$, $a \\in I$ ise $ra \\in I$.',
      viz: {
        t: 'dyn',
        param: { label: 'r', min: -4, max: 4, step: 1, value: 2 },
        play: true,
        view: (r) => {
          const marks: { x: number; label?: string; tone: Tone }[] = [];
          for (let x = -24; x <= 24; x += 3) if (x !== 6 && x !== 6 * r) marks.push({ x, tone: 'acc' });
          if (r !== 1) marks.push({ x: 6, label: 'a', tone: 'ok' });
          marks.push({ x: 6 * r, label: r === 1 ? 'a = r·a' : 'r·a', tone: 'warn' });
          return { t: 'numline', min: -24, max: 24, step: 3, labelEvery: 2, marks };
        },
        caption: (r) => `$r = ${r}$: $r \\cdot 6 = ${6 * r}$, yine $3\\mathbb{Z}$\'de. Hangi $r$\'yi seçersen seç, $3\\mathbb{Z}$ yutar.`,
      },
    },
    {
      k: 'explain',
      text: 'Örnekler:\n- $n\\mathbb{Z}$, $\\mathbb{Z}$\'nin idealidir.\n- $\\mathbb{R}[x]$\'te $x^2 + 1$\'in katları bir idealdir.\n\nKarşı örnek: $\\mathbb{Z} \\subseteq \\mathbb{Q}$ bir alt halkadır ama ideal değildir: $\\frac{1}{2} \\cdot 1 \\notin \\mathbb{Z}$. Alt halka olmak yutmayı sağlamaz.',
      viz: {
        t: 'numline',
        min: -2,
        max: 2,
        step: 0.5,
        labelEvery: 2,
        marks: [
          ...[-2, -1, 0, 1, 2].map((x) => ({ x, tone: 'info' as const })),
          { x: 0.5, label: '½ · 1', tone: 'err' },
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi $\\mathbb{Z}$\'nin bir idealidir?',
      options: ['Tek sayılar', '$6$\'nın katları', 'Doğal sayılar $\\mathbb{N}$', '$\\{0, 1\\}$', 'Negatif olmayan tam sayılar'],
      answer: 1,
      why: '$6a + 6b = 6(a + b)$ ve $r \\cdot 6a = 6(ra)$. Tek sayılar toplamaya kapalı değil. $\\mathbb{N}$\'de ters eleman yok ($-1 \\cdot 2 \\notin \\mathbb{N}$). $\\{0, 1\\}$\'de $1 + 1 = 2$ dışarıda.',
    },
    {
      k: 'example',
      text: '$I$ ideal ise $R/I$ yan kümeleri $(a + I)(b + I) = ab + I$ çarpımıyla bir **bölüm halkası** olur. Çarpım neden temsilciden bağımsız? Tahtada $I = 3\\mathbb{Z}$.',
      viz: {
        t: 'table',
        head: ['$a\' \\in 1 + I$', '$b\' \\in 2 + I$', '$a\'b\'$', '$3$\'e göre kalan'],
        rows: [
          ['$1$', '$2$', '$2$', '$2$'],
          ['$4$', '$2$', '$8$', '$2$'],
          ['$4$', '$8$', '$32$', '$2$'],
          ['$7$', '$5$', '$35$', '$2$'],
        ],
      },
      lines: [
        'Başka temsilciler: $a\' = a + i$, $b\' = b + j$ ($i, j \\in I$)',
        '$a\'b\' = ab + aj + ib + ij$',
        'Yutma: $aj$, $ib$, $ij$ hepsi $I$\'da.',
        'Yani $a\'b\' - ab \\in I$, buradan $a\'b\' + I = ab + I$',
        'Yalnız alt halka olsaydı $aj \\in I$ garanti olmazdı.',
      ],
    },
    {
      k: 'example',
      text: 'Teorem: $\\mathbb{Z}$\'nin her ideali $n\\mathbb{Z}$ biçimindedir.',
      lines: [
        '$I \\ne \\{0\\}$ olsun. $I$\'daki en küçük pozitif sayı $n$ olsun.',
        '$a \\in I$ al. Böl: $a = qn + r$, $0 \\le r < n$',
        '$r = a - qn$. $a \\in I$ ve $qn \\in I$ olduğundan $r \\in I$',
        '$r < n$ ve $n$ en küçük pozitif: $r = 0$ olmalı.',
        'Demek ki her $a$, $n$\'nin katı: $I = n\\mathbb{Z}$',
        'Sonuç: $(a) + (b) = (\\gcd(a, b))$. Bezout eşitliğinin halka dilindeki hâli.',
      ],
      viz: {
        t: 'numline',
        min: 0,
        max: 20,
        step: 1,
        labelEvery: 5,
        jumps: [
          { from: 0, to: 5, label: '+n' },
          { from: 5, to: 10, label: '+n' },
          { from: 10, to: 15, label: '+n' },
        ],
        ranges: [{ from: 15, to: 17, tone: 'warn' }],
        marks: [
          { x: 15, label: 'qn', tone: 'acc' },
          { x: 17, label: 'a', tone: 'ok' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$\\mathbb{Z}/n\\mathbb{Z}$\'de hangi elemanların çarpmaya göre tersi var? Sürgüyle $n$\'yi değiştir.\n\n$a$\'nın tersi varsa $ab \\equiv 1$ olan bir $b$ vardır. Tersi olmayan $a \\ne 0$ ise bir **sıfır bölen**dir: $ab \\equiv 0$ olan $b \\ne 0$ vardır.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 4, max: 13, step: 1, value: 6 },
        view: (n) => ring(n, (a) => (a === 0 ? undefined : gcd(a, n) === 1 ? 'ok' : 'err'), { note: `ℤ/${n}ℤ: yeşil tersi olan, kırmızı sıfır bölen` }),
        caption: (n) => {
          if (isPrime(n)) return `$${n}$ asal: sıfırdan farklı her elemanın tersi var (örnek: $2 \\cdot ${inv(2, n)} \\equiv 1$). $\\mathbb{Z}/${n}\\mathbb{Z}$ bir cisimdir.`;
          const p = primeFactors(n)[0];
          return `$${n}$ asal değil: $${p} \\cdot ${n / p} \\equiv 0$, sıfır bölen var. $\\mathbb{Z}/${n}\\mathbb{Z}$ cisim değildir.`;
        },
      },
    },
    {
      k: 'explain',
      text: '$M \\ne R$ idealini içeren tek idealler $M$ ve $R$ ise $M$ bir **maksimal ideal**dir.\n\n**Teorem**: $R/M$ bir cisimdir $\\iff$ $M$ maksimaldir. $\\mathbb{Z}$\'de $n\\mathbb{Z}$ maksimaldir $\\iff$ $n$ asaldır. Bu yüzden $\\mathbb{Z}/p\\mathbb{Z}$ bir cisimdir.',
      rule: '$R/M$ cisimdir $\\iff$ $M$ maksimal idealdir. $\\mathbb{Z}/n\\mathbb{Z}$ cisimdir $\\iff$ $n$ asaldır.',
      viz: (() => {
        const pts: Record<string, [number, number]> = { A: [0, 3], B: [-1.2, 2], C: [1.2, 2], D: [-1.9, 1], E: [0.5, 1], F: [-0.7, 0] };
        const lab: [string, string, Tone][] = [['A', 'ℤ', 'dim'], ['B', '2ℤ', 'ok'], ['C', '3ℤ', 'ok'], ['D', '4ℤ', 'acc'], ['E', '6ℤ', 'acc'], ['F', '12ℤ', 'acc']];
        const g: Geo = {
          t: 'geo',
          pts,
          segs: ['AB', 'AC', 'BD', 'BE', 'CE', 'DF', 'EF'].map((s) => ({ s, tone: 'dim' as const })),
          texts: lab.map(([p, s, tone]) => ({ at: pts[p], s, tone })),
          hide: Object.keys(pts),
          note: '12ℤ\'yi içeren idealler; yukarı çıktıkça büyür. Maksimal: 2ℤ, 3ℤ.',
        };
        return g;
      })(),
    },
    {
      k: 'input',
      text: '$12\\mathbb{Z} + 18\\mathbb{Z} = \\{12a + 18b : a, b \\in \\mathbb{Z}\\}$ bir idealdir, yani bir $d$ için $d\\mathbb{Z}$\'dir ($d > 0$). $d$ kaçtır?',
      answer: 6,
      hints: ['Bu idealdeki en küçük pozitif sayıyı ara.', '$12a + 18b$ her zaman $\\gcd(12, 18)$\'in katıdır; Bezout\'ya göre o sayının kendisi de elde edilir.'],
      solution: '$d = \\gcd(12, 18) = 6$. Örneğin $12 \\cdot (-1) + 18 \\cdot 1 = 6$.',
    },
    {
      k: 'quiz',
      text: 'Hangi $n$ için $\\mathbb{Z}/n\\mathbb{Z}$ bir cisimdir?',
      options: ['$15$', '$21$', '$9$', '$1$', '$13$'],
      answer: 4,
      why: '$13$ asal. $15 = 3 \\cdot 5$: $3 \\cdot 5 \\equiv 0$, sıfır bölen var. $9$\'da $3 \\cdot 3 \\equiv 0$. $n = 1$ tek elemanlı halkadır; cisimde $1 \\ne 0$ olmalı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1921',
      who: 'Emmy Noether',
      text: 'Kummer 1840\'larda bazı sayı sistemlerinde asal çarpanlara ayırmanın tek türlü olmadığını gördü. Kurtarmak için "ideal sayılar" uydurdu. Dedekind bunları sayı kümeleri olarak tanımladı.\n\nNoether, 1921 makalesinde idealleri soyut halkalarda inceledi ve modern cebirin dilini kurdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: ring(8, (i) => (i === 7 ? 'info' : i === 0 ? 'warn' : undefined), { edges: [[7, 0, 'acc']], note: '3 bitlik sayaç: 7 + 1 = 8 ≡ 0 (mod 8)' }),
      text: '- Bilgisayarın tam sayı aritmetiği $\\mathbb{Z}/2^{64}\\mathbb{Z}$ halkasında yapılır: taşma kalan almaktır. Tahtada küçük örnek: $\\mathbb{Z}/2^3\\mathbb{Z}$.\n- RSA şifrelemesi $\\mathbb{Z}/n\\mathbb{Z}$\'deki tersinir elemanlarla çalışır.\n- Robot kolunun konum denklemleri polinom idealleriyle çözülür (Gröbner tabanı).',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İdeal: toplamaya kapalı alt grup + yutma.\n- $R/I$ bölüm halkasıdır; $\\mathbb{Z}$\'nin idealleri $n\\mathbb{Z}$\'dir.\n- $R/M$ cisim $\\iff$ $M$ maksimal.\n\nKarıştırma: **alt halka** ile **ideal** farklıdır; ideal, dışarıdan gelen çarpanı da yutar.',
    },
  ],
  gens: [
    // sum and intersection of ideals
    (r, lv) => {
      const g = r.int(2, lv === 1 ? 6 : 12);
      const p = r.int(2, 9);
      let q = r.int(2, 9);
      while (gcd(p, q) !== 1 || p === q) q = r.int(2, 9);
      const a = g * p;
      const b = g * q;
      if (lv < 3)
        return numQ({
          text: `$${a}\\mathbb{Z} + ${b}\\mathbb{Z} = d\\mathbb{Z}$ ($d > 0$) ise $d$ kaçtır?`,
          ans: g,
          wrong: [lcm(a, b), a + b, b - a > 0 ? b - a : a - b, a * b],
          sol: [`$${a}x + ${b}y$ biçimindeki sayıların en küçük pozitifi aranıyor.`, `Bu sayı $\\gcd(${a}, ${b})$\'dir (Bezout).`, `$d = ${g}$`],
        });
      return numQ({
        text: `$${a}\\mathbb{Z} \\cap ${b}\\mathbb{Z} = m\\mathbb{Z}$ ($m > 0$) ise $m$ kaçtır?`,
        ans: lcm(a, b),
        wrong: [g, a * b, a + b, lcm(a, b) * 2],
        sol: [`Kesişim, hem $${a}$${ek(a, 'in')} hem $${b}$${ek(b, 'in')} katı olan sayılardır.`, `Ortak katların en küçük pozitifi $\\operatorname{okek}(${a}, ${b}) = ${lcm(a, b)}$`, `$m = ${lcm(a, b)}$`],
      });
    },
    // units and zero divisors of Z/nZ
    (r, lv) => {
      const n = lv === 1 ? r.int(6, 20) : r.int(21, 60);
      const f = phi(n);
      if (lv < 3)
        return numQ({
          text: `$\\mathbb{Z}/${n}\\mathbb{Z}$ halkasında çarpmaya göre tersi olan kaç eleman vardır?`,
          ans: f,
          wrong: [n - 1, n - 1 - f, Math.floor(n / 2), f + 1],
          sol: [`$a$\'nın tersi var $\\iff$ $\\gcd(a, ${n}) = 1$`, `Bu sayıların sayısı $\\varphi(${n})$ (Euler phi).`, `$${n} = ${primeFactors(n).join(' \\cdot ')}$`, `$\\varphi(${n}) = ${f}$`],
        });
      let m = n;
      while (isPrime(m)) m++;
      const fm = phi(m);
      return numQ({
        text: `$\\mathbb{Z}/${m}\\mathbb{Z}$ halkasında sıfırdan farklı kaç sıfır bölen vardır?`,
        ans: m - 1 - fm,
        wrong: [fm, m - fm, m - 1, new Set(primeFactors(m)).size],
        sol: [`Sıfırdan farklı her eleman ya tersinirdir ya sıfır bölendir.`, `Tersinirler: $\\varphi(${m}) = ${fm}$`, `Sıfır bölenler: $${m} - 1 - ${fm} = ${m - 1 - fm}$`],
      });
    },
    // counting ideals
    (r, lv) => {
      if (lv < 3) {
        const n = lv === 1 ? r.pick([12, 18, 20, 24, 28, 30]) : r.pick([36, 48, 60, 72, 84, 90, 100]);
        const ds = divisors(n);
        return numQ({
          text: lv === 1 ? `$\\mathbb{Z}$\'nin $${n}\\mathbb{Z}$\'yi içeren kaç ideali vardır?` : `$\\mathbb{Z}/${n}\\mathbb{Z}$ halkasının kaç ideali vardır?`,
          ans: ds.length,
          wrong: [new Set(primeFactors(n)).size, n, ds.length - 2, ds.length + 1],
          sol: [`$${n}\\mathbb{Z} \\subseteq d\\mathbb{Z}$ $\\iff$ $d$, $${n}$${ek(n, 'i')} böler.`, lv === 1 ? 'Her pozitif bölen bir ideal verir.' : 'Bölüm halkasının idealleri, $n\\mathbb{Z}$\'yi içeren ideallerle birebir eşlenir.', `Bölenler: $${ds.join(', ')}$`, `Toplam $${ds.length}$ ideal.`],
        });
      }
      const m = r.pick([2, 3, 4, 5, 6]);
      const k = r.pick([12, 18, 20, 24, 30, 36]);
      const n = m * k;
      const ds = divisors(k);
      return numQ({
        text: `$${n}\\mathbb{Z} \\subseteq I \\subseteq ${m}\\mathbb{Z}$ koşulunu sağlayan kaç $I$ ideali vardır?`,
        ans: ds.length,
        wrong: [divisors(n).length, divisors(m).length, k, ds.length - 1],
        sol: [`$I = d\\mathbb{Z}$ yaz. $${n}\\mathbb{Z} \\subseteq d\\mathbb{Z}$: $d \\mid ${n}$. $d\\mathbb{Z} \\subseteq ${m}\\mathbb{Z}$: $${m} \\mid d$.`, `$d = ${m}e$ ve $e \\mid ${k}$`, `$${k}$${ek(k, 'in')} bölen sayısı: $${ds.length}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Polinom halkaları ve indirgenemezlik
const polinomHalkasi: Lesson = {
  id: 'uni-polinom-halkasi',
  goal: 'Bir polinomun bir cisim üzerinde indirgenemez olup olmadığını kök testi ve Eisenstein ölçütüyle denetleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$x^2 - 2$ polinomunun rasyonel kökü yok; rasyonel katsayılı çarpanlara ayrılmaz. Ama gerçel sayılarda $x^2 - 2 = (x - \\sqrt{2})(x + \\sqrt{2})$.\n\nDemek ki bir polinomun "asal" olup olmadığı, katsayıları hangi kümeden aldığına bağlıdır.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-3, 5],
        fns: [{ f: (x) => x * x - 2, label: 'y = x² − 2', tone: 'acc' }],
        pts: [
          { x: -Math.SQRT2, y: 0, label: '−√2', tone: 'info' },
          { x: Math.SQRT2, y: 0, label: '√2', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$F$ bir cisim olsun. Katsayıları $F$\'de olan polinomların kümesi $F[x]$, toplama ve çarpmayla bir halkadır: **polinom halkası**.\n\nCisimde sıfır bölen olmadığından baş katsayılar çarpılınca sıfır olmaz: $\\deg(fg) = \\deg f + \\deg g$. $F[x]$\'te kalanlı bölme de yapılır. Tahtada $x^3 - 2x^2 + 3x - 5$, $x - 2$ ile bölünüyor.',
      viz: {
        t: 'table',
        head: ['kalan', 'çıkarılan'],
        rows: [
          ['$x^3 - 2x^2 + 3x - 5$', '$x^2 (x - 2) = x^3 - 2x^2$'],
          ['$3x - 5$', '$3 (x - 2) = 3x - 6$'],
          ['$1$', '$\\deg 1 = 0 < 1$: dur.'],
          ['sonuç', '$q = x^2 + 3$, $r = 1$'],
        ],
      },
      rule: '$F$ cisim ise $F[x]$\'te $\\deg(fg) = \\deg f + \\deg g$ ve kalanlı bölme vardır: $f = qg + r$, $\\deg r < \\deg g$.',
    },
    {
      k: 'explain',
      text: 'Derecesi en az $1$ olan $f \\in F[x]$, $f = gh$ yazılınca $g$ ya da $h$ hep sabit çıkıyorsa $F$ üzerinde **indirgenemez**dir.\n\nİndirgenemez polinomlar, tam sayılardaki asalların karşılığıdır: her polinom bunların çarpımına tek türlü ayrılır.\n\nTahtada $\\mathbb{R}$ üzerinde: $x^2 + 1$\'in kökü yok, ekseni kesmez; indirgenemez. $x^2 - 1 = (x - 1)(x + 1)$.',
      rule: 'İndirgenemez: $f = gh$ ise $g$ veya $h$ sabittir. İndirgenemezlik, katsayı cismine bağlıdır.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-2, 6],
        fns: [
          { f: (x) => x * x + 1, label: 'y = x² + 1', tone: 'acc' },
          { f: (x) => x * x - 1, label: 'y = x² − 1', tone: 'info' },
        ],
        pts: [
          { x: -1, y: 0, tone: 'info' },
          { x: 1, y: 0, tone: 'info' },
        ],
      },
    },
    {
      k: 'example',
      text: 'Derece $2$ veya $3$ ise: $f$ indirgenemez $\\iff$ $F$\'de kökü yok. $x^3 - 2$\'yi $\\mathbb{Q}$ üzerinde dene.',
      lines: [
        'Bir ayrışımda $1.$ dereceden bir çarpan $ax + b$ olur ($3 = 1 + 2$, $2 = 1 + 1$); $-\\frac{b}{a}$ köktür.',
        'Olası rasyonel kökler: $\\pm 1, \\pm 2$',
        '$f(\\pm 1) = -1, -3$ ve $f(\\pm 2) = 6, -10$: hiçbiri $0$ değil.',
        'Sonuç: $x^3 - 2$, $\\mathbb{Q}$ üzerinde indirgenemez.',
        'Derece $4$ ve üstünde kök olmaması yetmez: $x^4 + 4 = (x^2 + 2x + 2)(x^2 - 2x + 2)$',
      ],
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-11, 7],
        fns: [{ f: (x) => x ** 3 - 2, label: 'y = x³ − 2', tone: 'acc' }],
        pts: [
          { x: 1, y: -1, tone: 'err' },
          { x: -1, y: -3, tone: 'err' },
          { x: 2, y: 6, tone: 'err' },
          { x: -2, y: -10, tone: 'err' },
          { x: Math.cbrt(2), y: 0, label: '∛2', tone: 'ok' },
        ],
        vlines: [-2, -1, 1, 2],
      },
    },
    {
      k: 'quiz',
      text: '$x^2 + 1$ polinomu hangi cisim üzerinde **indirgenebilir** (çarpanlara ayrılır)?',
      options: ['$\\mathbb{Q}$', '$\\mathbb{R}$', '$\\mathbb{Z}_3$', '$\\mathbb{Z}_5$', '$\\mathbb{Z}_7$'],
      answer: 3,
      why: '$\\mathbb{Z}_5$\'te $2^2 + 1 = 5 \\equiv 0$: $x^2 + 1 = (x - 2)(x + 2)$. $\\mathbb{Z}_3$\'te değerler $1, 2, 2$; $\\mathbb{Z}_7$\'de de kök yok. $\\mathbb{Q}$ ve $\\mathbb{R}$\'de $x^2 = -1$ çözümsüz.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle $c$\'yi değiştir: $x^2 - c$ polinomu. Gerçel kökler her $c > 0$ için var. Rasyonel kök ise yalnız $c$ bir tam kareyken var.',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 'c', min: 0, max: 12, step: 1, value: 2 },
        view: (c) => ({
          t: 'plot',
          x: [-4, 4],
          y: [-13, 5],
          fns: [{ f: (x) => x * x - c, label: `y = x² − ${c}`, tone: 'acc' }],
          pts: c > 0 ? [{ x: Math.sqrt(c), y: 0, tone: 'info' }, { x: -Math.sqrt(c), y: 0, tone: 'info' }] : [{ x: 0, y: 0, tone: 'info' }],
        }),
        caption: (c) => (Number.isInteger(Math.sqrt(c)) ? `$c = ${c}$ tam kare: $\\mathbb{Q}$ üzerinde $x^2 - ${c} = (x - ${Math.sqrt(c)})(x + ${Math.sqrt(c)})$.` : `$c = ${c}$ tam kare değil: $\\mathbb{Q}$ üzerinde indirgenemez, $\\mathbb{R}$ üzerinde $(x - \\sqrt{${c}})(x + \\sqrt{${c}})$.`),
      },
    },
    {
      k: 'explain',
      text: '**Eisenstein ölçütü**: $f = a_nx^n + \\dots + a_1x + a_0$ tam sayı katsayılı olsun. Bir $p$ asalı için\n- $p \\mid a_0, a_1, \\dots, a_{n-1}$ ($\\mid$: "böler"),\n- $p \\nmid a_n$,\n- $p^2 \\nmid a_0$\n\nise $f$, $\\mathbb{Q}$ üzerinde indirgenemez.',
      rule: 'Eisenstein: $p$ baş katsayı dışındaki her katsayıyı böler, baş katsayıyı bölmez, $p^2 \\nmid a_0$ ise $f$, $\\mathbb{Q}$ üzerinde indirgenemez.',
    },
    {
      k: 'example',
      text: '$f = x^5 + 6x^3 - 9x + 3$ için $p = 3$ al. İspat fikriyle birlikte.',
      lines: [
        'Tahtaya bak: $3$, baş katsayı $1$ dışında hepsini böler; $9 \\nmid 3$.',
        'İspat: $f = gh$ olsun. $3$\'e göre kalana indir: $\\bar f = x^5$',
        '$\\mathbb{Z}_3[x]$\'te $x^5 = \\bar g \\bar h$ ise $\\bar g = x^k$, $\\bar h = x^m$ olmalı.',
        '$k, m \\ge 1$ ise $g$ ve $h$\'nin sabit terimleri $3$\'e bölünür.',
        'O zaman $9 \\mid g(0)h(0) = a_0 = 3$: çelişki. Sonuç: $f$, $\\mathbb{Q}$ üzerinde indirgenemez.',
      ],
      viz: {
        t: 'table',
        head: ['$x^5$', '$x^4$', '$x^3$', '$x^2$', '$x$', '$1$'],
        rows: [['$1$ ✗', '$0$ ✓', '$6$ ✓', '$0$ ✓', '$-9$ ✓', '$3$ ✓']],
      },
    },
    {
      k: 'input',
      text: '$f(x) = x^4 + 10x^2 + 15x + 5$ polinomuna Eisenstein ölçütü hangi $p$ asalıyla uygulanır?',
      answer: 5,
      viz: {
        t: 'table',
        head: ['$x^4$', '$x^3$', '$x^2$', '$x$', '$1$'],
        rows: [['$1$', '$0$', '$10$', '$15$', '$5$']],
      },
      hints: ['Baş katsayı dışındaki katsayılar: $0, 10, 15, 5$. Hepsini bölen asal hangisi?', 'Sonra $p^2 \\nmid 5$ koşulunu denetle.'],
      solution: '$5$ hepsini böler, $1$\'i bölmez ve $25 \\nmid 5$. $p = 5$: $f$, $\\mathbb{Q}$ üzerinde indirgenemez.',
    },
    {
      k: 'quiz',
      text: 'Hangisi $\\mathbb{Q}$ üzerinde indirgenemezdir?',
      options: ['$x^4 - 4$', '$x^4 + 4$', '$x^3 - 1$', '$x^4 + 2x + 2$', '$x^2 - 9$'],
      answer: 3,
      why: '$p = 2$ ile Eisenstein. $x^4 + 4$\'ün kökü yok ama $(x^2 + 2x + 2)(x^2 - 2x + 2)$\'ye ayrılır. $x^4 - 4 = (x^2 - 2)(x^2 + 2)$; $x^3 - 1$\'in kökü $1$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1846 ve 1850',
      who: 'Theodor Schönemann ve Gotthold Eisenstein',
      text: 'Ölçütü önce Schönemann yayımladı, dört yıl sonra Eisenstein. Bugün daha çok Eisenstein\'ın adıyla anılır.\n\nİkisi de Gauss\'un sayılar kuramı çalışmalarından yola çıktı: birimin köklerini veren polinomların indirgenemezliği gerekiyordu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ethernet ve ZIP dosyalarındaki CRC hata denetimi, $\\mathbb{Z}_2[x]$\'te bir polinoma bölümden kalanı kullanır.\n- AES şifrelemesi $x^8 + x^4 + x^3 + x + 1$ indirgenemez polinomuyla 256 elemanlı bir cisim kurar.\n- Bilgisayar cebir sistemleri integral alırken polinomları indirgenemez çarpanlara ayırır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İndirgenemez polinom, polinomların "asal"ıdır.\n- Derece $2$–$3$: indirgenemez $\\iff$ kök yok.\n- Eisenstein: bir $p$ baş katsayı dışındakileri böler, $p^2 \\nmid a_0$.\n\nKarıştırma: **kökü yok** ile **indirgenemez** derece $4$ ve üstünde aynı şey değildir. Tahtada $x^4 + 4$ ve iki çarpanı: hiçbiri ekseni kesmez.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-1, 12],
        fns: [
          { f: (x) => x ** 4 + 4, label: 'x⁴ + 4', tone: 'acc' },
          { f: (x) => x * x + 2 * x + 2, label: 'x² + 2x + 2', tone: 'info' },
          { f: (x) => x * x - 2 * x + 2, label: 'x² − 2x + 2', tone: 'vio' },
        ],
      },
    },
  ],
  gens: [
    // number of roots in Z_p
    (r, lv) => {
      const p = lv === 1 ? r.pick([5, 7]) : lv === 2 ? r.pick([7, 11, 13]) : r.pick([5, 7, 11]);
      const deg = lv === 3 ? 3 : 2;
      const coefs = [1, ...Array.from({ length: deg }, () => r.int(0, p - 1))];
      const ev = (x: number) => md(coefs.reduce((s, c) => s * x + c, 0), p);
      const vals = Array.from({ length: p }, (_, x) => ev(x));
      const roots = vals.map((v, x) => (v === 0 ? x : -1)).filter((x) => x >= 0);
      return numQ({
        text: `$f(x) = ${poly(coefs)}$ polinomunun $${Z(p)}$ cisminde kaç kökü vardır?`,
        ans: roots.length,
        wrong: [deg, deg - 1, roots.length + 1, p],
        sol: [`$f(0), f(1), \\dots, f(${p - 1})$ değerlerini $${p}$${ek(p, 'e')} göre hesapla.`, `Değerler sırayla: $${vals.join(', ')}$`, roots.length ? `Sıfır olanlar: $x = ${roots.join(', ')}$` : 'Hiçbiri sıfır değil.', `Kök sayısı: $${roots.length}$${roots.length === 0 ? ` (derece $${deg}$ olduğundan $f$ indirgenemez)` : ''}`],
      });
    },
    // which prime makes Eisenstein work
    (r, lv) => {
      const p = r.pick([2, 3, 5, 7]);
      const n = r.int(3, 5);
      let coefs: number[];
      let q = 0;
      if (lv < 3) {
        const lead = lv === 1 ? 1 : r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((c) => c % p !== 0));
        const mid = Array.from({ length: n - 1 }, () => p * r.int(-4, 4));
        coefs = [lead, ...mid, p * r.pick([1, -1])];
      } else {
        q = r.pick([2, 3, 5, 7].filter((x) => x !== p));
        const mid = Array.from({ length: n - 1 }, () => p * q * r.int(-2, 2));
        coefs = [1, ...mid, p * q * q * r.pick([1, -1])];
      }
      const a0 = coefs[coefs.length - 1];
      return numQ({
        text: `$f(x) = ${poly(coefs)}$ polinomunun $\\mathbb{Q}$ üzerinde indirgenemez olduğu Eisenstein ölçütüyle hangi $p$ asalı kullanılarak gösterilir?`,
        ans: p,
        wrong: [q || r.pick([2, 3, 5, 7].filter((x) => x !== p)), p * p, Math.abs(a0), coefs[0] === 1 ? p + 2 : coefs[0], 11],
        sol: [`Baş katsayı dışındaki katsayılar: $${coefs.slice(1).join(', ')}$. Hepsi $${p}$${ek(p, 'e')} bölünür.`, `Baş katsayı $${coefs[0]}$, $${p}$${ek(p, 'e')} bölünmez.`, `$a_0 = ${a0}$ ve $${p * p} \\nmid ${a0}$`, ...(q ? [`$${q}$ de katsayıları böler ama $${q * q} \\mid ${a0}$: $${q}$ ile ölçüt işlemez.`] : []), `Yanıt: $p = ${p}$`],
      });
    },
    // remainder of division by x - a in Z_p
    (r, lv) => {
      const p = r.pick([5, 7, 11, 13]);
      const a = r.int(2, p - 1);
      const b = r.int(1, p - 1);
      const c = r.int(0, p - 1);
      const N = lv === 1 ? 3 : lv === 2 ? r.int(5, 12) : r.int(50, 400);
      const ans = md(powMod(a, N, p) + b * a + c, p);
      const fx = `x^{${N}} + ${b === 1 ? '' : b}x${c ? ` + ${c}` : ''}`;
      const red = N % (p - 1);
      return numQ({
        text: `$${Z(p)}[x]$\'te $f(x) = ${fx}$ polinomunun $x - ${a}$ ile bölümünden kalan kaçtır? ($0$ ile $${p - 1}$ arasında yaz.)`,
        ans,
        wrong: [md(powMod(p - a, N, p) - b * a + c, p), md(powMod(a, red, p) + b * a + c, p) === ans ? md(ans + 1, p) : md(powMod(a, red, p) + b * a + c, p), md(a * N + b * a + c, p), md(ans - c, p)],
        sol: [`Kalan teoremi: kalan, $f(${a})$ değeridir.`, lv === 3 ? `Fermat: $${a}^{${p - 1}} \\equiv 1$, yani $${a}^{${N}} = ${a}^{${red}} \\cdot (${a}^{${p - 1}})^{${Math.floor(N / (p - 1))}} \\equiv ${a}^{${red}} \\equiv ${powMod(a, N, p)}$` : `$${a}^{${N}} \\equiv ${powMod(a, N, p)} \\pmod{${p}}$`, `$f(${a}) \\equiv ${powMod(a, N, p)} + ${b * a} + ${c} \\equiv ${ans} \\pmod{${p}}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cisim genişlemeleri
const cisimGenislemesi: Lesson = {
  id: 'uni-cisim-genislemesi',
  goal: 'Basit bir cisim genişlemesinde hesap yapabilir, minimal polinomu bulabilir ve kule teoremiyle genişlemenin derecesini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\mathbb{Q}$\'da $x^2 = 2$ çözümsüz. Gerçel sayılardan $\\mathbb{C}$\'ye $i$\'yi katarak geçmiştik. Aynısını yap: $\\mathbb{Q}$\'ya $\\sqrt{2}$\'yi kat.\n\n$$\\mathbb{Q}(\\sqrt{2}) = \\{a + b\\sqrt{2} : a, b \\in \\mathbb{Q}\\}$$\n\nToplama ve çarpma bu kümede kalır: $\\sqrt{2} \\cdot \\sqrt{2} = 2$.',
      viz: { t: 'formula', tex: '(1 + \\sqrt{2})(3 - \\sqrt{2}) = 1 + 2\\sqrt{2}', note: '$3 - \\sqrt{2} + 3\\sqrt{2} - 2$: çarpım yine $a + b\\sqrt{2}$ biçiminde, $a = 1$, $b = 2$.' },
    },
    {
      k: 'example',
      text: '$\\mathbb{Q}(\\sqrt{2})$ bir cisimdir: sıfırdan farklı her elemanın tersi yine bu kümededir. Neden? (Tahtada $a + b\\sqrt{2}$, $(a, b)$ noktasıdır.)',
      lines: [
        'Eşlenikle genişlet: $\\frac{1}{a + b\\sqrt{2}} = \\frac{a - b\\sqrt{2}}{(a + b\\sqrt{2})(a - b\\sqrt{2})}$',
        'Payda: $a^2 - 2b^2$, bir rasyonel sayı.',
        'Payda sıfır olamaz: $a^2 = 2b^2$ ve $b \\ne 0$ ise $\\frac{a}{b} = \\pm\\sqrt{2}$ rasyonel olurdu.',
        'Sonuç: $\\frac{a}{a^2 - 2b^2} - \\frac{b}{a^2 - 2b^2}\\sqrt{2}$, yine $\\mathbb{Q}(\\sqrt{2})$\'de.',
        'Örnek: $\\frac{1}{3 + 2\\sqrt{2}} = \\frac{3 - 2\\sqrt{2}}{9 - 8} = 3 - 2\\sqrt{2}$',
      ],
      viz: {
        t: 'plot',
        x: [-0.5, 4],
        y: [-2.6, 2.6],
        equal: true,
        tick: 1,
        xLabel: 'a',
        yLabel: 'b',
        curves: [{ p: (t) => [Math.cosh(t), Math.sinh(t) / Math.SQRT2], t: [-1.9, 1.9], tone: 'dim', label: 'a² − 2b² = 1' }],
        segs: [{ a: [3, 2], b: [3, -2], tone: 'dim', dash: true }],
        pts: [
          { x: 3, y: 2, label: '3 + 2√2', tone: 'acc' },
          { x: 3, y: -2, label: '3 − 2√2', tone: 'warn' },
          { x: 1, y: 0, label: '1', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$K \\supseteq F$ iki cisim ise $K$\'ye $F$\'nin **genişlemesi** denir. $K$, $F$ üzerinde bir vektör uzayıdır: skalerler $F$\'den gelir.\n\nBu uzayın boyutuna genişlemenin **derecesi** denir: $[K : F]$. $\\mathbb{Q}(\\sqrt{2})$\'nin tabanı $\\{1, \\sqrt{2}\\}$, yani $[\\mathbb{Q}(\\sqrt{2}) : \\mathbb{Q}] = 2$. Aynı biçimde $[\\mathbb{C} : \\mathbb{R}] = 2$.',
      rule: 'Genişlemenin derecesi: $[K : F] = \\dim_F K$, $K$\'nin $F$ üzerinde vektör uzayı olarak boyutu.',
      viz: {
        t: 'plot',
        x: [-0.6, 4],
        y: [-0.6, 3],
        equal: true,
        tick: 1,
        xLabel: '1 katsayısı',
        yLabel: '√2 katsayısı',
        segs: [
          { a: [0, 0], b: [1, 0], tone: 'info', arrow: true, label: '1' },
          { a: [0, 0], b: [0, 1], tone: 'vio', arrow: true, label: '√2' },
          { a: [3, 0], b: [3, 2], tone: 'dim', dash: true },
          { a: [0, 2], b: [3, 2], tone: 'dim', dash: true },
        ],
        pts: [{ x: 3, y: 2, label: '3 + 2√2', tone: 'acc' }],
      },
    },
    {
      k: 'explain',
      text: 'Katsayıları tam sayı olan $a + b\\sqrt{2}$ sayılarını sayı doğrusunda işaretle. Sürgüyle $|a|, |b|$ sınırını büyüt.\n\nNoktalar sıklaşır: iki boyutlu bir uzay tek bir doğruya sıkışmıştır.',
      viz: {
        t: 'dyn',
        param: { label: 'sınır', min: 1, max: 5, step: 1, value: 2 },
        view: (n) => {
          const marks: { x: number; tone: 'acc' | 'info' }[] = [];
          for (let a = -n; a <= n; a++)
            for (let b = -n; b <= n; b++) {
              const x = a + b * Math.SQRT2;
              if (x >= -3 && x <= 3) marks.push({ x, tone: b === 0 ? 'info' : 'acc' });
            }
          return { t: 'numline', min: -3, max: 3, step: 1, marks };
        },
        caption: (n) => `$|a|, |b| \\le ${n}$: $[-3, 3]$ aralığında $${(() => {
          let k = 0;
          for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (Math.abs(a + b * Math.SQRT2) <= 3) k++;
          return k;
        })()}$ nokta. Mavi noktalar tam sayılar ($b = 0$).`,
      },
    },
    {
      k: 'quiz',
      text: '$(2 + \\sqrt{2})^{-1}$ hangisidir?',
      options: ['$2 - \\sqrt{2}$', '$1 + \\frac{\\sqrt{2}}{2}$', '$1 - \\frac{\\sqrt{2}}{2}$', '$\\frac{2 - \\sqrt{2}}{6}$', '$\\frac{1}{2} + \\frac{1}{\\sqrt{2}}$'],
      answer: 2,
      why: 'Payda $4 - 2 = 2$: $\\frac{2 - \\sqrt{2}}{2} = 1 - \\frac{\\sqrt{2}}{2}$. $2 - \\sqrt{2}$, paydayı unutmaktır. $\\frac{2 - \\sqrt{2}}{6}$, paydada $a^2 + 2b^2$ kullanmaktır.',
    },
    {
      k: 'explain',
      text: '$\\alpha$ bir polinomun kökü ise $\\alpha$, $F$ üzerinde **cebirsel**dir. $\\alpha$\'yı kök kabul eden en küçük dereceli, baş katsayısı $1$ olan polinom $\\alpha$\'nın **minimal polinomu**dur; indirgenemezdir.\n\n**Teorem**: $[F(\\alpha) : F] = \\deg m_\\alpha$. Taban: $1, \\alpha, \\dots, \\alpha^{n-1}$. Örnek: $\\sqrt[3]{2}$\'nin minimal polinomu $x^3 - 2$, derece $3$.',
      rule: '$[F(\\alpha) : F]$, $\\alpha$\'nın minimal polinomunun derecesidir. Taban: $1, \\alpha, \\dots, \\alpha^{n - 1}$.',
      viz: {
        t: 'plot',
        x: [-2, 2.4],
        y: [-6, 6],
        fns: [{ f: (x) => x ** 3 - 2, label: 'y = x³ − 2', tone: 'acc' }],
        pts: [{ x: Math.cbrt(2), y: 0, label: '∛2 ≈ 1,26', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '**Kule teoremi**: $F \\subseteq K \\subseteq L$ ise\n\n$$[L : F] = [L : K] \\cdot [K : F]$$\n\nİspat fikri: $K$\'nin $F$ üzerindeki tabanı $\\{u_i\\}$, $L$\'nin $K$ üzerindeki tabanı $\\{v_j\\}$ ise $\\{u_i v_j\\}$ çarpımları $L$\'nin $F$ üzerindeki tabanıdır. Tahtada $u_i \\in \\{1, \\sqrt{2}\\}$, $v_j \\in \\{1, \\sqrt{3}\\}$.',
      rule: 'Kule teoremi: $[L : F] = [L : K] \\cdot [K : F]$. Ara cismin derecesi, büyük derecenin bölenidir.',
      viz: {
        t: 'table',
        head: ['$u_i \\cdot v_j$', '$v = 1$', '$v = \\sqrt{3}$'],
        rows: [
          ['$u = 1$', '$1$', '$\\sqrt{3}$'],
          ['$u = \\sqrt{2}$', '$\\sqrt{2}$', '$\\sqrt{6}$'],
        ],
      },
    },
    {
      k: 'example',
      text: '$[\\mathbb{Q}(\\sqrt{2}, \\sqrt{3}) : \\mathbb{Q}]$ kaçtır? Sonra küpü iki katlama problemine bak.',
      lines: [
        '$[\\mathbb{Q}(\\sqrt{2}) : \\mathbb{Q}] = 2$',
        '$\\sqrt{3} \\notin \\mathbb{Q}(\\sqrt{2})$: $\\sqrt{3} = a + b\\sqrt{2}$ olsa kare alınca $ab = 0$ çıkar; iki durum da çelişir.',
        'O hâlde $x^2 - 3$, $\\mathbb{Q}(\\sqrt{2})$ üzerinde indirgenemez: üst kat da $2$.',
        'Kule: $2 \\cdot 2 = 4$. Taban: $1, \\sqrt{2}, \\sqrt{3}, \\sqrt{6}$',
        'Cetvel ve pergel her adımda en çok $2$. dereceden genişleme verir: toplam derece $2^k$.',
        '$[\\mathbb{Q}(\\sqrt[3]{2}) : \\mathbb{Q}] = 3$ ve $3 \\nmid 2^k$. Küpü iki katlamak bu yüzden imkânsızdır.',
      ],
    },
    {
      k: 'input',
      text: '$[\\mathbb{Q}(\\sqrt[3]{2}, \\sqrt{3}) : \\mathbb{Q}]$ kaçtır?',
      answer: 6,
      viz: diamond(['ℚ', 'ℚ(∛2)', 'ℚ(√3)', 'ℚ(∛2, √3)'], ['3', '2'], '[ℚ(∛2, √3) : ℚ] = ?'),
      hints: ['İki ara cisim var: $\\mathbb{Q}(\\sqrt[3]{2})$ derece $3$, $\\mathbb{Q}(\\sqrt{3})$ derece $2$.', 'Kule teoremine göre büyük derece hem $2$\'ye hem $3$\'e bölünür. En çok kaç olabilir?'],
      solution: 'Derece $2$ ve $3$\'ün katı, yani $6$\'nın katı. Öte yandan $\\mathbb{Q}(\\sqrt[3]{2})$ üzerinde $x^2 - 3$ en çok $2$ katar: en çok $3 \\cdot 2 = 6$. Yanıt $6$.',
    },
    {
      k: 'quiz',
      text: '$\\sqrt{2} + \\sqrt{3}$ sayısının $\\mathbb{Q}$ üzerindeki minimal polinomunun derecesi kaçtır?',
      options: ['$2$', '$4$', '$1$', '$3$', '$6$'],
      answer: 1,
      why: '$\\alpha = \\sqrt{2} + \\sqrt{3}$ ise $\\alpha^2 = 5 + 2\\sqrt{6}$ ve $(\\alpha^2 - 5)^2 = 24$: $x^4 - 10x^2 + 1$. Ayrıca $\\mathbb{Q}(\\alpha) = \\mathbb{Q}(\\sqrt{2}, \\sqrt{3})$, derecesi $4$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1832 ve 1837',
      who: 'Évariste Galois ve Pierre Wantzel',
      text: 'Galois, bir denklemin köklerini katarak elde edilen cisimleri ve onların simetrilerini inceledi. Beşinci derecenin formülsüzlüğü buradan açıklandı.\n\nWantzel, derece fikriyle küpü iki katlamanın ve açıyı üçe bölmenin cetvel-pergelle imkânsız olduğunu ispatladı. 2000 yıllık sorular kapandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgisayar cebir sistemleri $\\sqrt{2}$ ile yuvarlamadan hesap yaparken $\\mathbb{Q}(\\sqrt{2})$ aritmetiği kullanır.\n- QR kod ve CD\'deki hata düzeltme, $\\mathbb{Z}_2$\'nin $8.$ dereceden genişlemesi olan 256 elemanlı cisimde çalışır.\n- Kriptografide eşleşme tabanlı imzalar sonlu cisimlerin genişlemelerinde hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $F(\\alpha)$: $F$\'ye $\\alpha$ katılarak elde edilen en küçük cisim.\n- $[F(\\alpha) : F] = $ minimal polinomun derecesi.\n- Kule: $[L : F] = [L : K][K : F]$.\n\nKarıştırma: **derece**, polinomun derecesi değil, genişlemenin vektör uzayı olarak **boyutudur**; ikisi minimal polinomda buluşur.',
      viz: diamond(['ℚ', 'ℚ(√2)', 'ℚ(√3)', 'ℚ(√2, √3)'], ['2', '2', '2', '2'], 'Kule: [ℚ(√2, √3) : ℚ] = 2 · 2 = 4'),
    },
  ],
  gens: [
    // inverse in Q(sqrt d)
    (r, lv) => {
      const d = r.pick([2, 3, 5, 6, 7]);
      if (lv < 3) {
        let a: number;
        let b: number;
        if (lv === 1) [a, b] = r.pick(d === 2 ? [[3, 2], [7, 5], [17, 12]] : d === 3 ? [[2, 1], [7, 4]] : d === 5 ? [[2, 1], [9, 4]] : d === 6 ? [[5, 2]] : [[8, 3]]);
        else {
          a = r.int(1, 6);
          b = r.nz(-4, 4);
          if (b === a) b = -b;
        }
        const N = a * a - d * b * b;
        return fracQ({
          text: `$\\frac{1}{${a} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\sqrt{${d}}} = p + q\\sqrt{${d}}$ ve $p, q \\in \\mathbb{Q}$ ise $p + q$ kaçtır?`,
          ans: [a - b, N],
          wrong: [[a + b, N], [a - b, a * a + d * b * b], [b - a, N], [a - b, a * a - b * b]],
          sol: [`Eşlenikle genişlet: payda $${a}^2 - ${d} \\cdot ${b * b} = ${N}$`, `$p = ${fr(a, N)}$, $q = ${fr(-b, N)}$`, `$p + q = ${fr(a - b, N)}$`],
        });
      }
      const a = r.int(1, 5);
      const b = r.nz(-3, 3);
      const c = r.nz(-4, 4);
      const N = a * a - d * b * b;
      const P = c * a - b * d;
      const Q = a - c * b;
      return fracQ({
        text: `$\\frac{${c} + \\sqrt{${d}}}{${a} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\sqrt{${d}}} = p + q\\sqrt{${d}}$ ve $p, q \\in \\mathbb{Q}$ ise $p + q$ kaçtır?`,
        ans: [P + Q, N],
        wrong: [[P - Q, N], [c * a + b * d + a + c * b, N], [P + Q, a * a + d * b * b], [-(P + Q), N]],
        sol: [`Pay ve paydayı $${a} ${b < 0 ? '+' : '-'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\sqrt{${d}}$ ile çarp.`, `Payda: $${a * a} - ${d * b * b} = ${N}$`, `Pay: $(${c} + \\sqrt{${d}})(${a} ${b < 0 ? '+' : '-'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\sqrt{${d}}) = ${P} ${Q < 0 ? '-' : '+'} ${Math.abs(Q)}\\sqrt{${d}}$`, `$p + q = \\frac{${P} + (${Q})}{${N}} = ${fr(P + Q, N)}$`],
      });
    },
    // degree of an extension
    (r, lv) => {
      const P = [2, 3, 5, 7, 11];
      type C = { f: string; ans: number; why: string[]; wrong: number[] };
      const cases: (() => C)[] = [];
      if (lv === 1) {
        cases.push(() => {
          const p = r.pick(P);
          return { f: `\\mathbb{Q}(\\sqrt{${p}})`, ans: 2, why: [`$x^2 - ${p}$, Eisenstein ($p = ${p}$) ile indirgenemez.`], wrong: [1, 4, p] };
        });
        cases.push(() => {
          const p = r.pick(P);
          return { f: `\\mathbb{Q}(\\sqrt[3]{${p}})`, ans: 3, why: [`$x^3 - ${p}$, Eisenstein ile indirgenemez.`], wrong: [2, 6, 1] };
        });
        cases.push(() => {
          const k = r.int(2, 9);
          return { f: `\\mathbb{Q}(\\sqrt{${k * k}})`, ans: 1, why: [`$\\sqrt{${k * k}} = ${k}$ zaten rasyonel.`], wrong: [2, k, 4] };
        });
      } else if (lv === 2) {
        cases.push(() => {
          const [p, q] = r.shuffle(P).slice(0, 2);
          return { f: `\\mathbb{Q}(\\sqrt{${p}}, \\sqrt{${q}})`, ans: 4, why: [`$[\\mathbb{Q}(\\sqrt{${p}}) : \\mathbb{Q}] = 2$`, `$\\sqrt{${q}} \\notin \\mathbb{Q}(\\sqrt{${p}})$: üst kat da $2$.`, 'Kule: $2 \\cdot 2 = 4$'], wrong: [2, 3, 8] };
        });
        cases.push(() => {
          const p = r.pick(P);
          const n = r.int(4, 7);
          return { f: `\\mathbb{Q}(\\sqrt[${n}]{${p}})`, ans: n, why: [`$x^{${n}} - ${p}$, Eisenstein ($p = ${p}$) ile indirgenemez.`, `Derece $${n}$.`], wrong: [2, n - 1, 2 * n] };
        });
        cases.push(() => {
          const [p, q] = r.shuffle(P).slice(0, 2);
          return { f: `\\mathbb{Q}(\\sqrt[3]{${p}}, \\sqrt{${q}})`, ans: 6, why: ['Ara cisimlerin dereceleri $3$ ve $2$; büyük derece ikisine de bölünür.', 'En çok $3 \\cdot 2 = 6$: yanıt $6$.'], wrong: [5, 3, 2] };
        });
      } else {
        cases.push(() => {
          const p = r.pick(P);
          const k = r.int(2, 5);
          return { f: `\\mathbb{Q}(\\sqrt{${p}}, \\sqrt{${p * k * k}})`, ans: 2, why: [`$\\sqrt{${p * k * k}} = ${k}\\sqrt{${p}}$, zaten $\\mathbb{Q}(\\sqrt{${p}})$\'de.`, 'İkinci kök bir şey katmaz: derece $2$.'], wrong: [4, 1, 3] };
        });
        cases.push(() => {
          const p = r.pick(P);
          return { f: `\\mathbb{Q}(\\sqrt[4]{${p}}, \\sqrt{${p}})`, ans: 4, why: [`$\\sqrt{${p}} = (\\sqrt[4]{${p}})^2$, zaten $\\mathbb{Q}(\\sqrt[4]{${p}})$\'de.`, `$x^4 - ${p}$ indirgenemez: derece $4$.`], wrong: [8, 2, 6] };
        });
        cases.push(() => {
          const [p, q] = r.shuffle(P).slice(0, 2);
          return { f: `\\mathbb{Q}(\\sqrt{${p}} + \\sqrt{${q}})`, ans: 4, why: [`$\\mathbb{Q}(\\sqrt{${p}} + \\sqrt{${q}}) = \\mathbb{Q}(\\sqrt{${p}}, \\sqrt{${q}})$`, 'Bu cismin derecesi $2 \\cdot 2 = 4$.'], wrong: [2, 1, 8] };
        });
      }
      const c = r.pick(cases)();
      return numQ({ text: `$[${c.f} : \\mathbb{Q}]$ kaçtır?`, ans: c.ans, wrong: c.wrong, sol: [...c.why, `Yanıt: $${c.ans}$`] });
    },
    // minimal polynomial
    (r, lv) => {
      const d = r.pick([2, 3, 5, 6, 7, 10, 11]);
      if (lv < 3) {
        const a = lv === 1 ? r.int(1, 5) : r.nz(-5, 5);
        const b = lv === 1 ? 1 : r.int(2, 3);
        const c0 = a * a - b * b * d;
        const al = `${a} + ${b === 1 ? '' : b}\\sqrt{${d}}`;
        const right = `$${poly([1, -2 * a, c0])}$`;
        return mcq({
          text: `$\\alpha = ${al}$ sayısının $\\mathbb{Q}$ üzerindeki minimal polinomu hangisidir?`,
          right,
          wrong: four(right, [`$${poly([1, 2 * a, c0])}$`, `$${poly([1, -2 * a, a * a + b * b * d])}$`, `$${poly([1, -a, c0])}$`, `$${poly([1, 0, -b * b * d])}$`, `$${poly([1, -2 * a, a * a - d])}$`], [`$${poly([1, -2 * a, -c0])}$`]),
          sol: [`$\\alpha - ${a} = ${b === 1 ? '' : b}\\sqrt{${d}}$`, `Kare al: $\\alpha^2 - ${2 * a}\\alpha + ${a * a} = ${b * b * d}$`, `$\\alpha^2 ${2 * a > 0 ? '-' : '+'} ${Math.abs(2 * a)}\\alpha ${c0 < 0 ? '-' : '+'} ${Math.abs(c0)} = 0$`, `$\\sqrt{${d}}$ irrasyonel; $1.$ dereceden rasyonel polinom $\\alpha$\'yı yok edemez.`, `Minimal polinom: ${right}`],
        });
      }
      const [p, q] = r.shuffle([2, 3, 5, 7, 11]).slice(0, 2);
      const right = `$${poly([1, 0, -2 * (p + q), 0, (p - q) ** 2])}$`;
      return mcq({
        text: `$\\alpha = \\sqrt{${p}} + \\sqrt{${q}}$ sayısının $\\mathbb{Q}$ üzerindeki minimal polinomu hangisidir?`,
        right,
        wrong: four(right, [`$${poly([1, 0, -(p + q), 0, (p - q) ** 2])}$`, `$${poly([1, 0, -2 * (p + q), 0, (p + q) ** 2])}$`, `$${poly([1, 0, -(p + q)])}$`, `$${poly([1, 0, 2 * (p + q), 0, (p - q) ** 2])}$`, `$${poly([1, 0, -2 * (p + q), 0, p * q])}$`]),
        sol: [`$\\alpha^2 = ${p + q} + 2\\sqrt{${p * q}}$`, `$\\alpha^2 - ${p + q} = 2\\sqrt{${p * q}}$`, `Kare al: $\\alpha^4 - ${2 * (p + q)}\\alpha^2 + ${(p + q) ** 2} = ${4 * p * q}$`, `Düzenle: ${right}`, 'Derece $[\\mathbb{Q}(\\sqrt{p}, \\sqrt{q}) : \\mathbb{Q}] = 4$ olduğundan bu polinom minimaldir.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sonlu cisimler
const sonluCisim: Lesson = {
  id: 'uni-sonlu-cisim',
  goal: 'Küçük sonlu cisimlerde hesap yapabilir, sonlu cismin eleman sayısının neden $p^n$ olduğunu açıklayabilir ve hata düzelten kodlardaki rolünü anlatabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir QR kodun bir köşesi yırtılsa da telefon onu okur. Silinen baytlar, kalan baytlardan geri hesaplanır.\n\nBu hesabın bölme dahil hatasız yapılması gerekir. Bilgisayar sonsuz sayılarla değil, sonlu bir kümeyle çalışır: gereken yapı **sonlu cisim**dir. Tahtada $\\mathbb{Z}_7$: sıfırdan farklı her elemanın tersi var, yani bölme yapılır.',
      viz: {
        t: 'table',
        head: ['$a$', ...[1, 2, 3, 4, 5, 6].map((a) => `$${a}$`)],
        rows: [['$a^{-1}$', ...[1, 2, 3, 4, 5, 6].map((a) => `$${inv(a, 7)}$`)]],
      },
    },
    {
      k: 'explain',
      text: '$p$ asalsa $\\mathbb{Z}_p$ bir cisimdir. $\\mathbb{Z}_4$ değildir: $2 \\cdot 2 = 0$.\n\n4 elemanlı cismi başka yoldan kur: $x^2 + x + 1$, $\\mathbb{Z}_2$ üzerinde indirgenemez (kökü yok). $\\alpha$ onun kökü olsun: $\\alpha^2 = \\alpha + 1$ ($\\mathbb{Z}_2$\'de $-1 = 1$). Elemanlar $0, 1, \\alpha, \\alpha + 1$.',
      rule: '$f$, $\\mathbb{Z}_p$ üzerinde $n.$ dereceden indirgenemez ise $\\mathbb{Z}_p[x]/(f)$, $p^n$ elemanlı bir cisimdir: $GF(p^n)$.',
      viz: {
        t: 'table',
        head: ['$\\mathbb{Z}_4$: $\\cdot$', '$1$', '$2$', '$3$'],
        rows: [
          ['$1$', '$1$', '$2$', '$3$'],
          ['$2$', '$2$', '$\\mathbf{0}$', '$2$'],
          ['$3$', '$3$', '$2$', '$1$'],
        ],
      },
    },
    {
      k: 'example',
      text: '$GF(4)$\'te çarpma tablosunu kur.',
      viz: {
        t: 'table',
        head: ['$\\cdot$', '$1$', '$\\alpha$', '$\\alpha + 1$'],
        rows: [
          ['$1$', '$1$', '$\\alpha$', '$\\alpha + 1$'],
          ['$\\alpha$', '$\\alpha$', '$\\alpha + 1$', '$1$'],
          ['$\\alpha + 1$', '$\\alpha + 1$', '$1$', '$\\alpha$'],
        ],
      },
      lines: [
        '$\\alpha \\cdot \\alpha = \\alpha^2 = \\alpha + 1$',
        '$\\alpha(\\alpha + 1) = \\alpha^2 + \\alpha = (\\alpha + 1) + \\alpha = 2\\alpha + 1 = 1$',
        '$(\\alpha + 1)^2 = \\alpha^2 + 2\\alpha + 1 = \\alpha^2 + 1 = \\alpha$',
        'Her satırda $1$ var: sıfırdan farklı her elemanın tersi var. Bu bir cisimdir.',
      ],
    },
    {
      k: 'quiz',
      text: '$GF(4) = \\{0, 1, \\alpha, \\alpha + 1\\}$, $\\alpha^2 = \\alpha + 1$. $\\alpha^3$ hangisidir?',
      options: ['$\\alpha$', '$\\alpha + 1$', '$0$', '$1$'],
      answer: 3,
      why: '$\\alpha^3 = \\alpha \\cdot \\alpha^2 = \\alpha(\\alpha + 1) = 1$. Sıfırdan farklı 3 eleman, 3 elemanlı bir çarpma grubudur: her elemanın küpü $1$.',
    },
    {
      k: 'explain',
      text: '**Teorem**: Sonlu bir cismin eleman sayısı bir asalın kuvvetidir, $p^n$. Her $p^n$ için böyle bir cisim vardır ve izomorfizma dışında tektir.\n\nNeden $p^n$? $1 + 1 + \\dots$ bir yerde $0$ olur; bu ilk sayı bir asal $p$\'dir. Cisim $\\mathbb{Z}_p$ üzerinde $n$ boyutlu vektör uzayıdır: $p^n$ eleman. Tahtada $GF(9)$: $a + b\\alpha$, $a, b \\in \\mathbb{Z}_3$.',
      rule: 'Sonlu cismin eleman sayısı $p^n$\'dir; her $p^n$ için tek bir cisim vardır: $GF(p^n)$.',
      viz: {
        t: 'plot',
        x: [-0.5, 2.8],
        y: [-0.5, 2.8],
        equal: true,
        tick: 1,
        xLabel: '1 katsayısı',
        yLabel: 'α katsayısı',
        pts: [0, 1, 2].flatMap((a) =>
          [0, 1, 2].map((b) => ({
            x: a,
            y: b,
            tone: 'acc' as const,
            label: a === 0 && b === 0 ? '0' : a === 1 && b === 0 ? '1' : a === 0 && b === 1 ? 'α' : a === 2 && b === 2 ? '2 + 2α' : undefined,
          })),
        ),
      },
    },
    {
      k: 'explain',
      text: '$GF(q)$\'nun sıfırdan farklı elemanları çarpmaya göre **döngüsel** bir gruptur. Hepsini kuvvetleriyle üreten elemana **ilkel eleman** denir.\n\nSürgüyle $g$\'yi seç: $\\mathbb{Z}_7$\'de $g$\'nin kuvvetleri.',
      viz: {
        t: 'dyn',
        param: { label: 'g', min: 2, max: 6, step: 1, value: 3 },
        view: (g) => ({
          t: 'table',
          head: ['$k$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$'],
          rows: [[`$${g}^k$`, ...[1, 2, 3, 4, 5, 6].map((k) => `$${powMod(g, k, 7)}$`)]],
        }),
        caption: (g) => (ord(g, 7) === 6 ? `$${g}$ ilkel eleman: kuvvetleri $1, \\dots, 6$\'nın hepsini verir.` : `$${g}$${ek(g, 'in')} mertebesi $${ord(g, 7)}$: kuvvetleri yalnız $${ord(g, 7)}$ eleman verir.`),
      },
    },
    {
      k: 'example',
      text: '$\\mathbb{Z}_7$\'de $3$ ilkel eleman. Bu, çarpmayı toplamaya çevirir.',
      lines: [
        'Kuvvetler: $3^1 = 3$, $3^2 = 2$, $3^3 = 6$, $3^4 = 4$, $3^5 = 5$, $3^6 = 1$',
        '$4 \\cdot 5$ hesapla: $4 = 3^4$, $5 = 3^5$',
        '$4 \\cdot 5 = 3^{4 + 5} = 3^9 = 3^{9 - 6} = 3^3 = 6$',
        'Denetim: $20 = 2 \\cdot 7 + 6$',
        'Ters: $4^{-1} = 3^{-4} = 3^{2} = 2$. Denetim: $4 \\cdot 2 = 8 \\equiv 1$',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 1, max: 12, step: 1, value: 1 },
        play: true,
        view: (k) => {
          const cur = powMod(3, k, 7);
          const seen = new Set<number>();
          for (let j = 1; j <= Math.min(k, 6); j++) seen.add(powMod(3, j, 7));
          const edges: [number, number, Tone][] = [];
          for (let j = 1; j <= Math.min(k - 1, 6); j++) edges.push([powMod(3, j, 7) - 1, powMod(3, j + 1, 7) - 1, 'acc']);
          return ring(6, (i) => (i + 1 === cur ? 'warn' : seen.has(i + 1) ? 'acc' : undefined), { labels: ['1', '2', '3', '4', '5', '6'], edges, note: 'ℤ₇\'nin sıfırdan farklı elemanları' });
        },
        caption: (k) => (k <= 6 ? `$3^{${k}} = ${powMod(3, k, 7)}$${k === 6 ? ': altı kuvvet, altı farklı eleman.' : ''}` : `$3^{${k}} = 3^{${k - 6}} = ${powMod(3, k, 7)}$: $3^6 = 1$ olduğu için döngü başa döndü.`),
      },
    },
    {
      k: 'input',
      text: '$\\mathbb{Z}_{13}$ cisminde $5$\'in çarpmaya göre tersi kaçtır?',
      answer: 8,
      hints: ['$5x \\equiv 1 \\pmod{13}$ olan $x$ aranıyor.', '$5x$ değerlerinden biri $14$, $27$ veya $40$ olmalı.'],
      solution: '$5 \\cdot 8 = 40 = 3 \\cdot 13 + 1$. Ters $8$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$GF(p^n)$ ile $\\mathbb{Z}_{p^n}$ farklıdır. $\\mathbb{Z}_{8}$ cisim değildir ($2 \\cdot 4 = 0$); $GF(8)$ ise cisimdir.\n\n$GF(8)$\'de toplama "elde yok" toplamadır: $\\alpha + \\alpha = 0$. Kalanlarla değil, polinomlarla hesap yapılır.',
      viz: {
        t: 'table',
        head: ['', '$\\mathbb{Z}_8$', '$GF(8)$'],
        rows: [
          ['cisim mi?', 'hayır: $2 \\cdot 4 = 0$', 'evet'],
          ['$1 + 1$', '$2$', '$0$'],
          ['elemanlar', '$0, 1, \\dots, 7$', '$a + b\\alpha + c\\alpha^2$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangi eleman sayısına sahip bir cisim **yoktur**?',
      options: ['$8$', '$9$', '$7$', '$6$', '$25$'],
      answer: 3,
      why: '$6 = 2 \\cdot 3$ bir asal kuvveti değil. $8 = 2^3$, $9 = 3^2$, $7$, $25 = 5^2$ asal kuvvetleridir; her biri için tek bir cisim vardır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1830',
      who: 'Évariste Galois',
      text: 'Galois, kalanlarla çözülemeyen denklemlerin "sanal" köklerini katarak $p^n$ elemanlı sistemler kurdu. Bu yüzden sonlu cisimlere bugün **Galois cisimleri** denir, $GF$ kısaltması buradan gelir.\n\nYüz yıldan uzun süre saf matematik sayıldılar; dijital iletişimle başrole geçtiler.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Reed–Solomon kodları $GF(256)$\'da çalışır: QR kod, CD, DVD ve uzay sondalarının yayını bunu kullanır.\n- AES şifrelemesinin S-kutusu, $GF(256)$\'da ters eleman alır.\n- Hamming kodu, $GF(2)$ üzerinde tek bitlik hatayı bulup düzeltir; bilgisayar belleklerinde (ECC) kullanılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sonlu cismin eleman sayısı $p^n$; her $p^n$ için tek cisim.\n- $GF(p^n) = \\mathbb{Z}_p[x]/(f)$, $f$ indirgenemez ve derecesi $n$.\n- Sıfırdan farklı elemanlar döngüsel bir grup.\n\nKarıştırma: $GF(p^n)$ ile $\\mathbb{Z}_{p^n}$ $n \\ge 2$ için **aynı değildir**.',
      viz: ring(6, () => 'acc', {
        labels: ['1', '2', '3', '4', '5', '6'],
        edges: [1, 2, 3, 4, 5, 6].map((j): [number, number, Tone] => [powMod(3, j, 7) - 1, powMod(3, j + 1, 7) - 1, 'acc']),
        note: 'ℤ₇: 3 → 2 → 6 → 4 → 5 → 1 → 3',
      }),
    },
  ],
  gens: [
    // inverse in Z_p
    (r, lv) => {
      const p = lv === 1 ? r.pick([7, 11, 13]) : lv === 2 ? r.pick([17, 19, 23, 29, 31]) : r.pick([41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
      const a = r.int(2, p - 2);
      const x = inv(a, p);
      return numQ({
        text: `$${Z(p)}$ cisminde $${a}$${ek(a, 'in')} çarpmaya göre tersi kaçtır?`,
        ans: x,
        wrong: [p - a, p - x, a, x + 1],
        sol: [`$${a}x \\equiv 1 \\pmod{${p}}$ çözülüyor.`, `Öklid algoritmasıyla (ya da deneyerek) $x = ${x}$`, `Denetim: $${a} \\cdot ${x} = ${a * x} = ${p} \\cdot ${Math.floor((a * x) / p)} + 1$`],
      });
    },
    // multiplicative order in Z_p
    (r, lv) => {
      const p = lv === 1 ? r.pick([7, 11, 13]) : lv === 2 ? r.pick([17, 19, 23]) : r.pick([29, 31, 37, 41]);
      const a = r.int(2, p - 2);
      const o = ord(a, p);
      const ds = divisors(p - 1);
      return numQ({
        text: `$${Z(p)}$${ek(p, 'de')} $${a}$ elemanının çarpmaya göre mertebesi (en küçük $k > 0$ ile $${a}^k = 1$) kaçtır?`,
        ans: o,
        wrong: [p - 1, (p - 1) / 2, o === p - 1 ? ds[ds.length - 2] : 2 * o, p],
        sol: [`Lagrange: mertebe $${p - 1}$${ek(p - 1, 'i')} böler. Adaylar: $${ds.join(', ')}$`, ...ds.filter((k) => k <= o).slice(-3).map((k) => `$${a}^{${k}} \\equiv ${powMod(a, k, p)}$`), `İlk kez $1$ veren üs: $${o}$`],
      });
    },
    // counting in GF(q)
    (r, lv) => {
      if (lv === 1) {
        const p = r.pick([2, 3, 5, 7, 11, 13]);
        return numQ({
          text: `$${Z(p)}$ üzerinde baş katsayısı $1$ olan kaç tane $2.$ dereceden indirgenemez polinom vardır?`,
          ans: (p * p - p) / 2,
          wrong: [p * p - p, p * p, (p * p + p) / 2, p],
          sol: [`Baş katsayısı $1$ olan $x^2 + bx + c$ sayısı: $${p}^2 = ${p * p}$`, `İndirgenebilenler $(x - a)(x - b)$: $a = b$ için $${p}$, $a \\ne b$ için $\\binom{${p}}{2} = ${(p * (p - 1)) / 2}$`, `İndirgenebilen: $${(p * p + p) / 2}$`, `İndirgenemez: $${p * p} - ${(p * p + p) / 2} = ${(p * p - p) / 2}$`],
        });
      }
      if (lv === 2) {
        const p = r.pick([2, 3, 5, 7]);
        const N = (p ** 3 - p) / 3;
        return numQ({
          text: `$${Z(p)}$ üzerinde baş katsayısı $1$ olan kaç tane $3.$ dereceden indirgenemez polinom vardır?`,
          ans: N,
          wrong: [p ** 3 - p, p ** 3, (p * p - p) / 2, N + p],
          sol: [`$GF(${p}^3)$\'ün $${p ** 3}$ elemanı ya $${Z(p)}$ içindedir ya da $3.$ dereceden bir indirgenemez polinomun köküdür.`, `Her böyle polinomun $3$ kökü var: $${p} + 3N = ${p ** 3}$`, `$N = \\frac{${p ** 3} - ${p}}{3} = ${N}$`],
        });
      }
      const q = r.pick([4, 8, 9, 16, 25, 27, 32, 49]);
      const f = phi(q - 1);
      return numQ({
        text: `$GF(${q})$ cisminde kaç ilkel eleman (sıfırdan farklı bütün elemanları kuvvetleriyle üreten) vardır?`,
        ans: f,
        wrong: [q - 1, phi(q), (q - 1) / 2 === f ? q - 2 : Math.floor((q - 1) / 2), f + 1],
        sol: [`Sıfırdan farklı elemanlar $${q - 1}$ elemanlı döngüsel bir grup: $\\cong ${Z(q - 1)}$`, `Döngüsel grupta üreteç sayısı $\\varphi(${q - 1})$`, `$\\varphi(${q - 1}) = ${f}$`],
      });
    },
  ],
};

export default [homomorfizma, bolumGrubu, ideal, polinomHalkasi, cisimGenislemesi, sonluCisim] satisfies Lesson[];

// AYT · Türev: uygulamalar
import type { Lesson, Plot, Rng } from '../types';
import { mcq, numQ } from '../../core/q';
import { poly, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
/** x - m as a factor: '(x - 3)', '(x + 2)', 'x' */
const fac = (m: number): string => (m === 0 ? 'x' : `(${poly([1, -m])})`);
/** a factor with a power: (x - 3)^{2} */
const facPow = (m: number, k: number): string => (k === 1 ? fac(m) : `${fac(m)}^{${k}}`);
/** an open interval in LaTeX; null = infinity */
const iv = (a: number | null, b: number | null): string => `$(${a === null ? '-\\infty' : tex(a)}, ${b === null ? '\\infty' : tex(b)})$`;
/** the coefficient before a bracket: 1 → '', -1 → '-', 6 → '6' */
const co = (k: number): string => (k === 1 ? '' : k === -1 ? '-' : tex(k));
/** two different whole numbers from [lo, hi], in order */
function twoInts(r: Rng, lo: number, hi: number, avoid: number[] = []): [number, number] {
  for (;;) {
    const a = r.int(lo, hi);
    const b = r.int(lo, hi);
    if (a !== b && !avoid.includes(a) && !avoid.includes(b)) return [Math.min(a, b), Math.max(a, b)];
  }
}
/** value of a polynomial (highest power first) */
const ev = (c: number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
/** derivative of a polynomial (highest power first) */
const der = (c: number[]): number[] => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));

// ---------------------------------------------------------------- Türev ile artan ve azalan
const cubic = (x: number) => x ** 3 - 3 * x;
const artanAzalan: Lesson = {
  id: 'ayt-artan-azalan-turev',
  goal: 'Türevin işaretinden bir fonksiyonun artan ve azalan olduğu aralıkları bulabilir, türevin işaret tablosunu yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bisikletle bir tepeyi aşıyorsun. Yol yukarı çıkarken pedal zorlaşır, inerken kolaylaşır. Yolun o noktadaki dikliği sana ne olduğunu söyler.\n\nBir grafiğin bir noktadaki dikliği, yani teğetin eğimi, türevdir. Öyleyse türev, grafiğin nerede çıkıp nerede indiğini söyleyebilir mi?',
      viz: { t: 'plot', x: [0, 6], y: [0, 5], fns: [{ f: (x) => 4 - 0.3 * (x - 3) ** 2, label: 'yol', tone: 'acc' }] },
    },
    {
      k: 'explain',
      text: "Sürgüyle noktayı eğri üzerinde gezdir. Teğetin eğimi $f'(a)$ sayısıdır.\n\nTeğet sağa doğru yükseliyorsa eğim pozitif; grafik de orada çıkıyor. Teğet sağa doğru iniyorsa eğim negatif; grafik de iniyor.",
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -2, max: 2, step: 0.25, value: -1.5 },
        view: (a) => {
          const m = 3 * a * a - 3;
          const d = 0.8 / Math.sqrt(1 + (m * m) / 9);
          return {
            t: 'plot',
            x: [-2.5, 2.5],
            y: [-4, 4],
            fns: [{ f: cubic, label: 'y = x³ − 3x', tone: 'acc' }],
            segs: [{ a: [a - d, cubic(a) - m * d], b: [a + d, cubic(a) + m * d], tone: m > 0 ? 'ok' : m < 0 ? 'err' : 'warn' }],
            pts: [{ x: a, y: cubic(a), tone: 'warn' }],
          };
        },
        caption: (a) => {
          const m = 3 * a * a - 3;
          return `$f'(${tex(a)}) = ${tex(m)}$: ${m > 0 ? 'eğim pozitif, grafik çıkıyor.' : m < 0 ? 'eğim negatif, grafik iniyor.' : 'teğet yatay; grafik ne çıkıyor ne iniyor.'}`;
        },
      },
      rule: "Bir aralıkta $f'(x) > 0$ ise $f$ o aralıkta artandır; $f'(x) < 0$ ise azalandır.",
    },
    {
      k: 'explain',
      tag: 'neden',
      text: "Neden doğru? $f'(a)$, $\\frac{f(x) - f(a)}{x - a}$ oranının limitidir. $f'(a) > 0$ ise $a$ noktasına çok yakın $x$ değerlerinde bu oran da pozitiftir.\n\n$x > a$ iken payda pozitif; öyleyse pay da pozitif: $f(x) > f(a)$. Sağa gidince $f$ büyür.",
    },
    {
      k: 'quiz',
      text: '$f(x) = x^2 - 6x + 1$ fonksiyonu hangi aralıkta artandır?',
      options: ['$(-\\infty, 3)$', '$(3, \\infty)$', '$(-3, \\infty)$', '$(0, 6)$', '$(-\\infty, 6)$'],
      answer: 1,
      why: "$f'(x) = 2x - 6$. $x > 3$ iken $f'(x) > 0$: artan. $(-\\infty, 3)$ aralığında $f' < 0$: azalan. $(-3, \\infty)$ yanıtı $2x - 6 > 0$ eşitsizliğinde işaret hatasından çıkar.",
    },
    {
      k: 'explain',
      text: "Türevin hangi aralıkta pozitif, hangi aralıkta negatif olduğunu bir tabloya yaz. Buna **türevin işaret tablosu** denir.\n\n$f(x) = x^3 - 3x^2 - 9x + 1$ için $f'(x) = 3x^2 - 6x - 9 = 3(x + 1)(x - 3)$. Kökler $-1$ ve $3$.",
      viz: {
        t: 'table',
        head: ['$x$', '$(-\\infty, -1)$', '$(-1, 3)$', '$(3, \\infty)$'],
        rows: [
          ["$f'(x)$", '$+$', '$-$', '$+$'],
          ['$f(x)$', 'artan ↗', 'azalan ↘', 'artan ↗'],
        ],
      },
      rule: "İşaret tablosu: $f'(x) = 0$ denkleminin köklerini bul, her aralıkta $f'$ işaretine bak. $+$ ise artan, $-$ ise azalan.",
    },
    {
      k: 'example',
      text: '$f(x) = x^3 - 12x + 5$ fonksiyonunun artan ve azalan olduğu aralıkları bul.',
      viz: { t: 'plot', x: [-4, 4], y: [-14, 24], fns: [{ f: (x) => x ** 3 - 12 * x + 5, label: 'y = x³ − 12x + 5', tone: 'acc' }], vlines: [-2, 2] },
      lines: [
        "Türev al: $f'(x) = 3x^2 - 12$",
        "Çarpanlara ayır: $f'(x) = 3(x - 2)(x + 2)$. Kökler $-2$ ve $2$.",
        "Baş katsayı pozitif: kökler dışında $f' > 0$, kökler arasında $f' < 0$.",
        '$(-\\infty, -2)$ ve $(2, \\infty)$ aralıklarında $f$ artandır.',
        '$(-2, 2)$ aralığında $f$ azalandır.',
        "Denetim: $f'(0) = -12 < 0$. Doğru.",
      ],
    },
    {
      k: 'input',
      text: '$f(x) = 2x^3 - 3x^2 - 36x + 4$ fonksiyonunun azalan olduğu aralıkta kaç tam sayı vardır?',
      answer: 4,
      hints: ["Önce $f'(x)$ türevini bul ve çarpanlarına ayır.", "$f'(x) = 6(x - 3)(x + 2)$. Kökler arasında $f'$ negatiftir."],
      solution: "$f'(x) = 6x^2 - 6x - 36 = 6(x - 3)(x + 2)$. $f$, $(-2, 3)$ aralığında azalandır. Bu açık aralıktaki tam sayılar $-1, 0, 1, 2$: toplam $4$ tane.",
    },
    {
      k: 'explain',
      text: "ÖSYM şunu da sorar: $f$ her yerde artan olsun. Bunun için $f'(x)$ hiçbir yerde negatif olmamalı.\n\n$f'$ ikinci dereceden ise parabolü hep eksenin üstünde kalmalı ya da eksene yalnız teğet olmalı: baş katsayı pozitif ve $\\Delta \\le 0$.",
      viz: {
        t: 'plot',
        x: [-1.5, 3.5],
        y: [-2, 8],
        fns: [
          { f: (x) => 3 * (x - 1) ** 2, label: "Δ = 0: f' ≥ 0", tone: 'ok' },
          { f: (x) => 3 * x * x - 6 * x + 1, label: "Δ > 0: f' bazen < 0", tone: 'err', dash: true },
        ],
      },
      rule: "İkinci dereceden $f'(x)$ için: $f$ her yerde artan ise baş katsayı pozitif ve $\\Delta \\le 0$ olur.",
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: "$f(x) = x^3$ her yerde artandır ama $f'(0) = 0$. Türev tek bir noktada sıfır olabilir; işaret değişmedikçe artanlık bozulmaz.\n\nŞunu da karıştırma: $f(x)$ negatif olduğu hâlde $f$ artan olabilir. Artanlığı $f$ değerinin işareti değil, $f'$ işareti söyler.",
      viz: { t: 'plot', x: [-2, 2], y: [-4, 4], fns: [{ f: (x) => x ** 3, label: 'y = x³', tone: 'acc' }], pts: [{ x: 0, y: 0, label: "f'(0) = 0", tone: 'warn' }] },
    },
    {
      k: 'quiz',
      text: '$f(x) = x^3 + mx^2 + 12x - 1$ fonksiyonu her yerde artan olduğuna göre $m$ kaç farklı tam sayı değeri alabilir?',
      options: ['$6$', '$7$', '$12$', '$13$', '$11$'],
      answer: 3,
      why: "$f'(x) = 3x^2 + 2mx + 12$ hiç negatif olmamalı: $\\Delta = 4m^2 - 144 \\le 0$, yani $-6 \\le m \\le 6$. Bu aralıkta $13$ tam sayı var. $11$ yanıtı, $\\Delta = 0$ durumunu dışarıda bırakmaktan çıkar.",
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1665 – 1666',
      who: 'Isaac Newton',
      text: 'Newton, veba yüzünden kapanan üniversiteden köyüne döndü. Orada sürekli değişen büyüklükleri inceledi. Bir büyüklüğün o andaki değişim hızına *fluxion* (akış) adını verdi.\n\nHız pozitifse büyüklük artar, negatifse azalır. Bu dersin kuralı, onun hareket hesaplarının temelindeydi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir ilacın kandaki miktarı önce artar, sonra azalır. Türevin işaretinin değiştiği an, ilacın en etkili olduğu andır.\n- Bir aracın konumunun türevi hızıdır. Hız negatifse araç geri gidiyordur.\n- Bir şirket satış grafiğinde türevin işaretine bakar: satış büyüyor mu, düşüyor mu?',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: "- $f' > 0$ olan aralıkta $f$ artan, $f' < 0$ olan aralıkta azalandır.\n- Türevin köklerini bul, işaret tablosunu yap, aralıkları oku.\n- İkinci dereceden $f'$ için her yerde artan: baş katsayı pozitif ve $\\Delta \\le 0$.\n\nKarıştırma: Artanlığı $f$ değerinin işareti değil, $f'$ işareti belirler.",
    },
  ],
  gens: [
    // increasing / decreasing interval from f
    (r, lv) => {
      if (lv === 1) {
        const h = r.nz(-6, 6);
        const a = r.pick([1, -1]);
        const c = r.int(-9, 9);
        const coefs = [a, -2 * a * h, c];
        const askUp = r.bool();
        const upRight = a > 0;
        const right = askUp === upRight ? iv(h, null) : iv(null, h);
        return mcq({
          text: `$f(x) = ${poly(coefs)}$ fonksiyonu hangi aralıkta ${askUp ? 'artandır' : 'azalandır'}?`,
          right,
          wrong: others(right, [iv(h, null), iv(null, h), iv(-h, null), iv(null, -h), iv(0, 2 * h > 0 ? 2 * h : null), iv(null, 2 * h)]),
          sol: [`$f'(x) = ${poly(der(coefs))}$`, `$f'(x) = 0$ için $x = ${h}$.`, `$x > ${h}$ iken $f'(x)$ ${upRight ? 'pozitif' : 'negatif'}, $x < ${h}$ iken ${upRight ? 'negatif' : 'pozitif'}.`, `$f$, ${right} aralığında ${askUp ? 'artandır' : 'azalandır'}.`],
        });
      }
      const [p, q] = twoInts(r, -5, 5);
      const s = lv === 2 ? 1 : -1;
      const c = r.int(-6, 6);
      const coefs = [2 * s, -3 * s * (p + q), 6 * s * p * q, c];
      const word = lv === 2 ? 'azalan' : 'artan';
      const right = iv(p, q);
      const outside = `${iv(null, p)} ve ${iv(q, null)}`;
      return mcq({
        text: `$f(x) = ${poly(coefs)}$ fonksiyonunun ${word} olduğu aralık hangisidir?`,
        right,
        wrong: others(right, [outside, iv(-q, -p), iv(p, null), iv(null, q), `${iv(null, -q)} ve ${iv(-p, null)}`, iv(null, p), iv(q, null)]),
        sol: [`$f'(x) = ${poly(der(coefs))} = ${co(6 * s)}${fac(p)}${fac(q)}$`, `Kökler: $${p}$ ve $${q}$.`, `Baş katsayı ${s > 0 ? 'pozitif' : 'negatif'}: kökler arasında $f'$ ${s > 0 ? 'negatif' : 'pozitif'}.`, `$f$, ${right} aralığında ${word}dır.`],
        hint: lv === 3 ? "Baş katsayı negatifse $f'$ kökler arasında pozitif olur." : undefined,
      });
    },
    // increasing everywhere: a condition on m
    (r, lv) => {
      if (lv === 1) {
        const p = r.nz(-3, 3);
        const c = r.int(-5, 5);
        const ans = 3 * p * p;
        return numQ({
          text: `$f(x) = x^3 ${p > 0 ? '+' : '-'} ${tex(3 * Math.abs(p))}x^2 + mx ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${-c}`}$ fonksiyonu her yerde artan olduğuna göre $m$ en az kaçtır?`,
          ans,
          wrong: [p * p, 9 * p * p, 6 * p * p, 12 * p * p],
          sol: [`$f'(x) = 3x^2 ${p > 0 ? '+' : '-'} ${tex(6 * Math.abs(p))}x + m$ hiç negatif olmamalı.`, `$\\Delta = ${36 * p * p} - 12m \\le 0$`, `$m \\ge ${ans}$. En küçük değer $${ans}$.`],
        });
      }
      if (lv === 2) {
        const t = r.int(1, 4);
        const c = r.int(-6, 6);
        const ans = 6 * t + 1;
        return numQ({
          text: `$f(x) = x^3 + mx^2 + ${3 * t * t}x ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${-c}`}$ fonksiyonu her yerde artan olduğuna göre $m$ kaç farklı tam sayı değeri alabilir?`,
          ans,
          wrong: [6 * t - 1, 6 * t, 3 * t + 1, 3 * t],
          sol: [`$f'(x) = 3x^2 + 2mx + ${3 * t * t} \\ge 0$ olmalı.`, `$\\Delta = 4m^2 - ${36 * t * t} \\le 0$, yani $m^2 \\le ${9 * t * t}$.`, `$${-3 * t} \\le m \\le ${3 * t}$: $${ans}$ tam sayı.`],
        });
      }
      let s = r.int(1, 3);
      const w = r.int(1, 3);
      if (s === w) s = s === 3 ? 1 : s + 1;
      const u = -3 * s;
      const v = 3 * w;
      const c1 = w - s;
      const c0 = 3 * s * w;
      const ans = v - u + 1;
      return numQ({
        text: `$f(x) = x^3 + mx^2 + (${poly([c1, c0], 'm')})x$ fonksiyonu her yerde artan olduğuna göre $m$ kaç farklı tam sayı değeri alabilir?`,
        ans,
        wrong: [ans - 2, ans - 1, v - u, v + u === 0 ? ans + 1 : Math.abs(v + u) + 1],
        sol: [`$f'(x) = 3x^2 + 2mx + (${poly([c1, c0], 'm')})$ hiç negatif olmamalı.`, `$\\frac{\\Delta}{4} = m^2 - 3(${poly([c1, c0], 'm')}) = ${poly([1, -3 * c1, -3 * c0], 'm')} \\le 0$`, `Çarpanlara ayır: $(m ${u < 0 ? '+' : '-'} ${Math.abs(u)})(m - ${v}) \\le 0$`, `$${u} \\le m \\le ${v}$: $${ans}$ tam sayı.`],
        hint: '$\\Delta \\le 0$ koşulu $m$ için ikinci dereceden bir eşitsizlik verir.',
      });
    },
    // intervals from a given derivative
    (r, lv) => {
      if (lv === 1) {
        const q = r.nz(-6, 6);
        const k = r.pick([1, 2, 3, -1, -2, -3]);
        const right = k > 0 ? iv(q, null) : iv(null, q);
        return mcq({
          text: `Bir $f$ fonksiyonunun türevi $f'(x) = ${co(k)}${fac(q)}$ olarak veriliyor. $f$ hangi aralıkta artandır?`,
          right,
          wrong: others(right, [iv(q, null), iv(null, q), iv(-q, null), iv(null, -q), iv(0, Math.abs(q))]),
          sol: [`$f$ artan $\\iff f'(x) > 0$`, `$${co(k)}${fac(q)} > 0$`, k > 0 ? `$x > ${q}$` : `Negatif katsayıya bölünce yön döner: $x < ${q}$`, `Yanıt: ${right}`],
        });
      }
      if (lv === 2) {
        const [q, s] = twoInts(r, -6, 6);
        const right = `${iv(null, q)} ve ${iv(s, null)}`;
        return mcq({
          text: `Bir $f$ fonksiyonunun türevi $f'(x) = (${tex(q)} - x)${fac(s)}$ olarak veriliyor. $f$ hangi aralıklarda azalandır?`,
          right,
          wrong: others(right, [iv(q, s), iv(null, s), iv(q, null), `${iv(null, -s)} ve ${iv(-q, null)}`, iv(-s, -q), iv(null, q), iv(s, null)]),
          sol: [`$f'$ köklerini bul: $x = ${q}$ ve $x = ${s}$.`, `Baş terim: $(-x) \\cdot x = -x^2$; en sağda $f'$ negatif.`, `İşaret: dışarıda $-$, kökler arasında $+$.`, `$f$, ${right} aralıklarında azalandır.`],
          hint: "$(" + tex(q) + ' - x)$ çarpanında $x$ önündeki eksiye dikkat et.',
        });
      }
      const pts = [r.int(-6, -3), r.int(-2, 2), r.int(3, 6)];
      const pIdx = r.pick([0, 2]);
      const p = pts[pIdx];
      const [q, s] = pIdx === 0 ? [pts[1], pts[2]] : [pts[0], pts[1]];
      const [A, B, C] = pts;
      const right = iv(q, s);
      return mcq({
        text: `Bir $f$ fonksiyonunun türevi $f'(x) = ${facPow(p, 2)}${fac(q)}${fac(s)}$ olarak veriliyor. $f$ hangi aralıkta azalandır?`,
        right,
        wrong: others(right, [iv(A, B), iv(B, C), iv(A, C), `${iv(null, A)} ve ${iv(B, C)}`, `${iv(null, q)} ve ${iv(s, null)}`, `${iv(A, B)} ve ${iv(C, null)}`]),
        sol: [`$${facPow(p, 2)} \\ge 0$: bu çarpan işareti değiştirmez.`, `İşareti $${fac(q)}${fac(s)}$ belirler: kökler arasında negatif.`, `$x = ${p}$ noktasında $f'$ sıfır olur ama işaret değişmez.`, `$f$, ${right} aralığında azalandır.`],
        hint: 'Çift kuvvetli çarpan hiç negatif olmaz.',
      });
    },
  ],
};

// ---------------------------------------------------------------- Yerel maksimum ve minimum
const hill = (x: number) => 4 - (x - 2) ** 2;
const ekstremum: Lesson = {
  id: 'ayt-ekstremum',
  goal: 'Kritik noktaları bulabilir, birinci türev testiyle yerel maksimum ve minimumu ayırabilir, kapalı aralıkta en büyük ve en küçük değeri hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Havaya attığın top yükselir, bir an durur gibi olur, sonra düşer. En yüksek noktada top ne yukarı ne aşağı gidiyordur.\n\nGrafikte o anın teğeti yataydır. Bir fonksiyonun tepe ve dip noktalarını türevle bulabilir miyiz?',
      viz: { t: 'plot', x: [0, 4], y: [0, 5], fns: [{ f: hill, label: 'topun yüksekliği', tone: 'acc' }], segs: [{ a: [1, 4], b: [3, 4], tone: 'warn' }], pts: [{ x: 2, y: 4, label: 'tepe', tone: 'warn' }], xLabel: 'zaman' },
    },
    {
      k: 'explain',
      text: '$f(a)$ değeri, $a$ noktasının yakınındaki bütün değerlerden büyük ya da onlara eşitse $f$, $a$ noktasında **yerel maksimum** alır. Küçük ya da eşitse **yerel minimum** alır.\n\nİkisinin ortak adı **ekstremum**dur. "Yerel" sözü, yalnız yakın çevreye bakıldığını söyler.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-4, 4],
        fns: [{ f: cubic, label: 'y = x³ − 3x', tone: 'acc' }],
        pts: [
          { x: -1, y: 2, label: 'yerel maks', tone: 'ok' },
          { x: 1, y: -2, label: 'yerel min', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: "Sürgüyle noktayı tepeden geçir. Tepenin solunda teğet yükselir ($f' > 0$), sağında iner ($f' < 0$). Tam tepede eğim $0$ olur.\n\n$f'(a) = 0$ olan noktaya **kritik nokta** denir. Ekstremumlar kritik noktalarda aranır.",
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 0.5, max: 3.5, step: 0.25, value: 1 },
        view: (a) => {
          const m = -2 * (a - 2);
          const d = 0.7 / Math.sqrt(1 + (m * m) / 4);
          return {
            t: 'plot',
            x: [0, 4],
            y: [0, 5],
            fns: [{ f: hill, label: 'y = 4 − (x − 2)²', tone: 'acc' }],
            segs: [{ a: [a - d, hill(a) - m * d], b: [a + d, hill(a) + m * d], tone: m > 0 ? 'ok' : m < 0 ? 'err' : 'warn' }],
            pts: [{ x: a, y: hill(a), tone: 'warn' }],
          };
        },
        caption: (a) => {
          const m = -2 * (a - 2);
          return `$f'(${tex(a)}) = ${tex(m)}$: ${m > 0 ? 'çıkış.' : m < 0 ? 'iniş.' : 'teğet yatay. Burası tepe.'}`;
        },
      },
      rule: "Türevli bir $f$ fonksiyonu $a$ noktasında yerel ekstremum alıyorsa $f'(a) = 0$ olur. Böyle noktalara kritik nokta denir.",
    },
    {
      k: 'quiz',
      text: '$f(x) = x^3 - 3x^2 + 5$ fonksiyonunun kritik noktaları hangileridir?',
      options: ['$x = 1$', '$x = 0$ ve $x = 3$', '$x = 0$ ve $x = 2$', '$x = 0$ ve $x = -2$', '$x = 2$ ve $x = 5$'],
      answer: 2,
      why: "$f'(x) = 3x^2 - 6x = 3x(x - 2) = 0$: $x = 0$ veya $x = 2$. $x = 0$ ve $x = 3$ yanıtı, türev yerine $x^3 - 3x^2$ ifadesini sıfırlamaktan çıkar.",
    },
    {
      k: 'explain',
      text: "Kritik noktada ne olduğunu türevin işareti söyler. Buna **birinci türev testi** denir:\n\n- $+$ işaretten $-$ işarete: çıkış biter, iniş başlar. Yerel maksimum.\n- $-$ işaretten $+$ işarete: yerel minimum.\n- İşaret değişmiyorsa ekstremum yoktur.",
      viz: {
        t: 'table',
        head: ['$x$', '$a$ öncesi', '$a$', '$a$ sonrası'],
        rows: [
          ["$f'(x)$", '$+$', '$0$', '$-$'],
          ['$f(x)$', 'artan ↗', 'yerel maks', 'azalan ↘'],
        ],
      },
      rule: "Birinci türev testi: $f'$ işareti $+$ iken $-$ oluyorsa yerel maksimum, $-$ iken $+$ oluyorsa yerel minimum vardır.",
    },
    {
      k: 'example',
      text: '$f(x) = x^3 - 6x^2 + 9x + 1$ fonksiyonunun yerel ekstremum noktalarını bul.',
      viz: {
        t: 'plot',
        x: [-0.5, 4.5],
        y: [-3, 7],
        fns: [{ f: (x) => x ** 3 - 6 * x * x + 9 * x + 1, label: 'y = f(x)', tone: 'acc' }],
        pts: [
          { x: 1, y: 5, label: '(1, 5)', tone: 'ok' },
          { x: 3, y: 1, label: '(3, 1)', tone: 'info' },
        ],
      },
      lines: [
        "$f'(x) = 3x^2 - 12x + 9 = 3(x - 1)(x - 3)$",
        'Kritik noktalar: $x = 1$ ve $x = 3$.',
        "İşaret: $(-\\infty, 1)$ aralığında $+$, $(1, 3)$ aralığında $-$, $(3, \\infty)$ aralığında $+$.",
        '$x = 1$: $+$ işaretten $-$ işarete. Yerel maksimum: $f(1) = 1 - 6 + 9 + 1 = 5$',
        '$x = 3$: $-$ işaretten $+$ işarete. Yerel minimum: $f(3) = 27 - 54 + 27 + 1 = 1$',
      ],
    },
    {
      k: 'quiz',
      text: '$f(x) = x^4 - 4x^3$ fonksiyonunun kaç tane yerel ekstremum noktası vardır?',
      options: ['$0$', '$1$', '$2$', '$3$', '$4$'],
      answer: 1,
      why: "$f'(x) = 4x^3 - 12x^2 = 4x^2(x - 3)$. Kritik noktalar $0$ ve $3$. $4x^2 \\ge 0$ olduğu için $x = 0$ noktasının iki yanında $f'$ negatiftir: işaret değişmez. Yalnız $x = 3$ noktasında yerel minimum vardır.",
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: "$f'(a) = 0$ olması ekstremum için yetmez. $f(x) = x^3$ için $f'(0) = 0$ ama $f$ hep artar; $0$ noktasında tepe de dip de yoktur.\n\nBir de: bir yerel maksimum değeri, başka bir yerdeki yerel minimum değerinden küçük olabilir. \"Yerel\" yalnız yakın çevreye bakar.",
      viz: { t: 'plot', x: [-2, 2], y: [-4, 4], fns: [{ f: (x) => x ** 3, label: 'y = x³', tone: 'acc' }], pts: [{ x: 0, y: 0, label: "f'(0) = 0", tone: 'warn' }] },
    },
    {
      k: 'explain',
      text: 'Kapalı bir $[a, b]$ aralığında sürekli bir fonksiyon en büyük ve en küçük değerini mutlaka alır. Bunlara **mutlak maksimum** ve **mutlak minimum** denir.\n\nBu değerler ya bir kritik noktada ya da uçlarda olur. Uçta teğetin yatay olması gerekmez.',
      viz: {
        t: 'plot',
        x: [-0.5, 3],
        y: [-3, 9],
        fns: [{ f: cubic, label: 'y = x³ − 3x', tone: 'acc', from: 0, to: 2.5 }],
        vlines: [0, 2.5],
        pts: [
          { x: 1, y: -2, label: 'en küçük', tone: 'info' },
          { x: 2.5, y: 8.125, label: 'en büyük (uç)', tone: 'ok' },
        ],
      },
      rule: '$[a, b]$ aralığında en büyük ve en küçük değer için $f$ değerini kritik noktalarda ve iki uçta hesapla, karşılaştır.',
    },
    {
      k: 'input',
      text: '$f(x) = x^3 - 12x$ fonksiyonunun $[-3, 1]$ aralığındaki en büyük değeri ile en küçük değerinin toplamı kaçtır?',
      answer: 5,
      hints: ["$f'(x) = 3x^2 - 12 = 0$ denkleminin köklerinden hangisi aralıktadır?", 'Adayları yaz: $f(-3)$, $f(-2)$ ve $f(1)$.'],
      solution: "$f'(x) = 3(x - 2)(x + 2)$. Aralıktaki kritik nokta yalnız $-2$. $f(-3) = 9$, $f(-2) = 16$, $f(1) = -11$. En büyük $16$, en küçük $-11$: toplam $5$.",
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1636 dolayı',
      who: 'Pierre de Fermat',
      text: "Fermat, türev henüz adını almadan en büyük ve en küçük değerleri buldu. Fikri şuydu: tepe noktasının çok yakınında fonksiyon neredeyse hiç değişmez.\n\nBu, bugünkü $f'(a) = 0$ koşulunun ilk biçimidir. Newton ve Leibniz kalkülüsü bu tür yöntemlerin üzerine kurdu.",
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Rüzgâr türbininin ürettiği güç, kanat açısına bağlıdır. Mühendisler gücün en büyük olduğu açıyı arar.\n- Hava durumundaki günün en yüksek ve en düşük sıcaklığı, sıcaklık grafiğinin mutlak maksimum ve minimumudur.\n- Bir topun çıktığı en yüksek nokta, yükseklik fonksiyonunun maksimumudur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: "- Kritik nokta: $f'(a) = 0$.\n- $f'$ işareti $+$ iken $-$ oluyorsa yerel maksimum, $-$ iken $+$ oluyorsa yerel minimum.\n- Kapalı aralıkta en büyük ve en küçük değer: kritik noktalar ve uçlar karşılaştırılır.\n\nKarıştırma: $f'(a) = 0$ olan her nokta ekstremum değildir; işaret değişmelidir.",
    },
  ],
  gens: [
    // extrema of a cubic
    (r, lv) => {
      if (lv === 3) {
        let [p, q] = twoInts(r, -4, 4);
        if ((p + q) % 2 !== 0) q = q === 4 ? q - 1 : q + 1;
        if (p === q) q += 2;
        const a = (-3 * (p + q)) / 2;
        const b = 3 * p * q;
        const c = r.int(-5, 5);
        return numQ({
          text: `$f(x) = x^3 + ax^2 + bx ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${-c}`}$ fonksiyonunun $x = ${p}$ ve $x = ${q}$ noktalarında yerel ekstremumu vardır. Buna göre $a + b$ kaçtır?`,
          ans: a + b,
          positive: false,
          wrong: [-(p + q) / 2 + p * q, -a + b, a - b, b, a],
          sol: [`$f'(x) = 3x^2 + 2ax + b$. Kökleri $${p}$ ve $${q}$ olmalı.`, `$f'(x) = 3${fac(p)}${fac(q)} = ${poly([3, -3 * (p + q), 3 * p * q])}$`, `$2a = ${-3 * (p + q)}$, öyleyse $a = ${tex(a)}$; $b = ${b}$`, `$a + b = ${tex(a + b)}$`],
          hint: "Ekstremum noktaları $f'(x) = 0$ denkleminin kökleridir.",
        });
      }
      const [p, q] = twoInts(r, -4, 4);
      const c = r.int(-5, 5);
      const coefs = [2, -3 * (p + q), 6 * p * q, c];
      const f = (x: number) => ev(coefs, x);
      const sol = [`$f'(x) = ${poly(der(coefs))} = 6${fac(p)}${fac(q)}$`, `İşaret: $${p}$ öncesi $+$, $${p}$ ile $${q}$ arası $-$, $${q}$ sonrası $+$.`];
      if (lv === 1)
        return numQ({
          text: `$f(x) = ${poly(coefs)}$ fonksiyonunun yerel minimum noktasının apsisi kaçtır?`,
          ans: q,
          positive: false,
          wrong: [p, -q, -p, p + q],
          sol: [...sol, `$x = ${q}$ noktasında $-$ işaretten $+$ işarete geçiyor: yerel minimum.`],
        });
      return numQ({
        text: `$f(x) = ${poly(coefs)}$ fonksiyonunun yerel maksimum değeri kaçtır?`,
        ans: f(p),
        positive: false,
        wrong: [f(q), p, -f(p), f(-p), f(p) - c],
        sol: [...sol, `$x = ${p}$ noktasında $+$ işaretten $-$ işarete geçiyor: yerel maksimum.`, `$f(${p}) = ${f(p)}$`],
        hint: 'Değer sorulunca apsisi bulup $f$ içine yaz.',
      });
    },
    // the largest and the smallest value on a closed interval
    (r, lv) => {
      if (lv === 1) {
        const h = r.nz(-4, 4);
        const lo = h - r.int(1, 3);
        const hi = h + r.int(1, 3);
        const c = r.int(-6, 9);
        const coefs = [1, -2 * h, c];
        const f = (x: number) => ev(coefs, x);
        return numQ({
          text: `$f(x) = ${poly(coefs)}$ fonksiyonunun $[${lo}, ${hi}]$ aralığındaki en küçük değeri kaçtır?`,
          ans: f(h),
          positive: false,
          wrong: [f(lo), f(hi), c, h, -f(h)],
          sol: [`$f'(x) = ${poly(der(coefs))} = 0$, öyleyse $x = ${h}$. Bu nokta aralıkta.`, `Adaylar: $f(${lo}) = ${f(lo)}$, $f(${h}) = ${f(h)}$, $f(${hi}) = ${f(hi)}$`, `En küçük değer: $${f(h)}$`],
        });
      }
      const k = r.int(1, 3);
      const coefs = [1, 0, -3 * k * k, 0];
      const f = (x: number) => ev(coefs, x);
      if (lv === 2) {
        const lo = -k - r.int(0, k);
        const hi = k + r.int(1, k + 1);
        const cand = [...new Set([lo, -k, k, hi])];
        const vals = cand.map(f);
        const mx = Math.max(...vals);
        return numQ({
          text: `$f(x) = ${poly(coefs)}$ fonksiyonunun $[${lo}, ${hi}]$ aralığındaki en büyük değeri kaçtır?`,
          ans: mx,
          positive: false,
          wrong: [f(-k), f(hi), f(lo), Math.min(...vals), -mx],
          sol: [`$f'(x) = 3x^2 - ${3 * k * k} = 3${fac(k)}${fac(-k)}$. Kritik noktalar $${-k}$ ve $${k}$; ikisi de aralıkta.`, `Adaylar: ${cand.map((x) => `$f(${x}) = ${f(x)}$`).join(', ')}`, `En büyük değer: $${mx}$`],
        });
      }
      const lo = -k - r.int(1, 2);
      const hi = r.int(-k + 1, k - 1);
      const cand = [...new Set([lo, -k, hi])];
      const vals = cand.map(f);
      const mx = Math.max(...vals);
      const mn = Math.min(...vals);
      return numQ({
        text: `$f(x) = ${poly(coefs)}$ fonksiyonunun $[${lo}, ${hi}]$ aralığındaki en büyük değeri ile en küçük değerinin toplamı kaçtır?`,
        ans: mx + mn,
        positive: false,
        wrong: [mx + Math.min(mn, f(k)), mx - mn, mx, mn, f(-k) + f(k)],
        sol: [`$f'(x) = 3${fac(k)}${fac(-k)}$. Kritik noktalar $${-k}$ ve $${k}$.`, `$${k}$ aralığın dışında; onu sayma.`, `Adaylar: ${cand.map((x) => `$f(${x}) = ${f(x)}$`).join(', ')}`, `En büyük $${mx}$, en küçük $${mn}$: toplam $${mx + mn}$`],
        hint: 'Aralığın dışındaki kritik noktayı adaylara katma.',
      });
    },
    // extrema from a factored derivative
    (r, lv) => {
      if (lv < 3) {
        const [a, b] = twoInts(r, -6, 6);
        const ans = lv === 1 ? a : b;
        return numQ({
          text: `Bir $f$ fonksiyonunun türevi $f'(x) = ${lv === 1 ? `${fac(a)}${fac(b)}` : `(${tex(a)} - x)${fac(b)}`}$ olarak veriliyor. $f$ fonksiyonunun yerel maksimum noktasının apsisi kaçtır?`,
          ans,
          positive: false,
          wrong: [lv === 1 ? b : a, -ans, a + b, -(lv === 1 ? b : a)],
          sol:
            lv === 1
              ? [`Kökler: $${a}$ ve $${b}$.`, `İşaret: $${a}$ öncesi $+$, arada $-$, $${b}$ sonrası $+$.`, `$x = ${a}$ noktasında $+$ işaretten $-$ işarete: yerel maksimum.`]
              : [`Kökler: $${a}$ ve $${b}$.`, `Baş terim $-x^2$: dışarıda $-$, arada $+$.`, `$x = ${b}$ noktasında $+$ işaretten $-$ işarete: yerel maksimum.`],
          hint: lv === 2 ? `$(${tex(a)} - x)$ çarpanı $x$ büyüyünce küçülür; işaret tablosunu dikkatle yap.` : undefined,
        });
      }
      const [a, b] = twoInts(r, -5, 5);
      let c = r.int(-5, 5);
      while (c === a || c === b) c++;
      const roots = [a, b, c];
      const ks = roots.map(() => r.int(1, 3));
      const ans = ks.filter((k) => k % 2 === 1).length;
      return numQ({
        text: `Bir $f$ fonksiyonunun türevi $f'(x) = ${roots.map((m, i) => facPow(m, ks[i])).join('')}$ olarak veriliyor. $f$ fonksiyonunun kaç tane yerel ekstremum noktası vardır?`,
        ans,
        wrong: [3, 3 - ans, ans + 1, ans - 1, 2],
        sol: [`$f'(x) = 0$ köklerinin her biri bir aday: $${a}$, $${b}$, $${c}$.`, 'Tek kuvvetli çarpanda işaret değişir; çift kuvvetlide değişmez.', `Tek kuvvetli kök sayısı: $${ans}$`, `Yerel ekstremum sayısı: $${ans}$`],
        hint: 'İşaret değişmeyen kökte ekstremum yoktur.',
      });
    },
  ],
};

// ---------------------------------------------------------------- İkinci türev ve büküm noktası
const ikinciTurev: Lesson = {
  id: 'ayt-ikinci-turev',
  goal: 'İkinci türevi hesaplayabilir, eğrinin çukur ve tümsek olduğu aralıkları ve büküm noktasını bulabilir, ikinci türev testini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: "İki yol da yukarı çıkıyor. Birinde her adım bir öncekinden daha dik; öbüründe yol giderek düzleşiyor.\n\nİkisinde de $f' > 0$. Farkı görmek için eğimin kendisinin nasıl değiştiğine bakmak gerekir.",
      viz: {
        t: 'plot',
        x: [0, 2.6],
        y: [0, 3.5],
        fns: [
          { f: (x) => (x * x) / 2, label: 'giderek dikleşen', tone: 'err' },
          { f: (x) => 2.5 * x - (x * x) / 2, label: 'giderek düzleşen', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: "Türevin türevine **ikinci türev** denir. $f''(x)$ diye yazılır, \"$f$ fonksiyonunun ikinci türevi\" diye okunur.\n\n$f(x) = x^3 - 2x^2$ ise $f'(x) = 3x^2 - 4x$ ve $f''(x) = 6x - 4$.\n\n$f'$ eğimi verir; $f''$ eğimin ne hızla değiştiğini verir.",
      rule: "$f''(x) = (f'(x))'$: ikinci türev, eğimin değişim hızıdır.",
    },
    {
      k: 'explain',
      text: "Sürgüyle teğeti gezdir. $x > 0$ iken eğim büyüyor: $f'' > 0$. Eğri yukarı doğru bükülür; buna **çukur** (konkavlığı yukarı) denir.\n\n$x < 0$ iken eğim küçülüyor: $f'' < 0$. Eğri aşağı doğru bükülür; buna **tümsek** denir.",
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -2, max: 2, step: 0.25, value: 1.5 },
        view: (a) => {
          const m = 3 * a * a - 3;
          const d = 0.8 / Math.sqrt(1 + (m * m) / 9);
          return {
            t: 'plot',
            x: [-2.5, 2.5],
            y: [-4, 4],
            fns: [{ f: cubic, label: 'y = x³ − 3x', tone: 'acc' }],
            segs: [{ a: [a - d, cubic(a) - m * d], b: [a + d, cubic(a) + m * d], tone: a > 0 ? 'ok' : a < 0 ? 'err' : 'warn' }],
            pts: [{ x: a, y: cubic(a), tone: 'warn' }],
          };
        },
        caption: (a) => `$f'(${tex(a)}) = ${tex(3 * a * a - 3)}$, $f''(${tex(a)}) = ${tex(6 * a)}$: ${a > 0 ? 'eğim büyüyor, eğri çukur.' : a < 0 ? 'eğim küçülüyor, eğri tümsek.' : 'bükülme yönü burada değişiyor.'}`,
      },
      rule: "$f''(x) > 0$ olan aralıkta eğri çukur (konkavlığı yukarı), $f''(x) < 0$ olan aralıkta tümsektir.",
    },
    {
      k: 'quiz',
      text: '$f(x) = x^3 - 6x^2 + 1$ eğrisi hangi aralıkta çukurdur (konkavlığı yukarı)?',
      options: ['$(-\\infty, 2)$', '$(0, 4)$', '$(2, \\infty)$', '$(4, \\infty)$', '$(-2, \\infty)$'],
      answer: 2,
      why: "$f'(x) = 3x^2 - 12x$, $f''(x) = 6x - 12$. $6x - 12 > 0$ ise $x > 2$. $(0, 4)$ aralığında $f'$ negatiftir; bu azalanlığı söyler, bükülmeyi değil.",
    },
    {
      k: 'explain',
      text: "Eğrinin tümsekten çukura ya da çukurdan tümseğe geçtiği noktaya **büküm noktası** denir. Orada $f''$ işaret değiştirir; bu yüzden $f''(a) = 0$ olur.\n\nBüküm noktası eğri üzerinde bir noktadır: $(a, f(a))$.",
      viz: {
        t: 'plot',
        x: [-1.5, 3.5],
        y: [-2, 6],
        fns: [{ f: (x) => x ** 3 - 3 * x * x + 4, label: 'y = x³ − 3x² + 4', tone: 'acc' }],
        pts: [{ x: 1, y: 2, label: 'büküm', tone: 'warn' }],
        vlines: [1],
      },
      rule: "Büküm noktasında $f''$ işaret değiştirir. Adaylar, $f''(x) = 0$ denkleminin kökleridir.",
    },
    {
      k: 'example',
      text: '$f(x) = x^3 - 3x^2 + 4$ eğrisinin büküm noktasını bul.',
      lines: [
        "$f'(x) = 3x^2 - 6x$",
        "$f''(x) = 6x - 6$",
        "$f''(x) = 0$ için $x = 1$.",
        "$x < 1$ iken $f'' < 0$ (tümsek), $x > 1$ iken $f'' > 0$ (çukur). İşaret değişiyor.",
        '$f(1) = 1 - 3 + 4 = 2$. Büküm noktası $(1, 2)$.',
      ],
    },
    {
      k: 'input',
      text: '$f(x) = x^3 + ax^2 + 5x - 1$ eğrisinin büküm noktasının apsisi $2$ olduğuna göre $a$ kaçtır?',
      answer: -6,
      hints: ["$f''(x)$ ifadesini bul.", "Büküm noktasında $f''(2) = 0$ olur."],
      solution: "$f'(x) = 3x^2 + 2ax + 5$, $f''(x) = 6x + 2a$. $f''(2) = 12 + 2a = 0$, öyleyse $a = -6$.",
    },
    {
      k: 'explain',
      text: "Kritik noktada $f'(a) = 0$: teğet yatay. Eğri orada çukursa ($f''(a) > 0$) yatay teğet bir çanağın dibindedir: **yerel minimum**. Tümsekse ($f''(a) < 0$) tepededir: **yerel maksimum**.\n\nBuna **ikinci türev testi** denir. $f''(a) = 0$ ise test karar veremez.",
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-4, 4],
        fns: [{ f: cubic, label: 'y = x³ − 3x', tone: 'acc' }],
        pts: [
          { x: -1, y: 2, label: "f'' < 0: maks", tone: 'ok' },
          { x: 1, y: -2, label: "f'' > 0: min", tone: 'info' },
        ],
      },
      rule: "$f'(a) = 0$ ve $f''(a) > 0$ ise yerel minimum; $f'(a) = 0$ ve $f''(a) < 0$ ise yerel maksimum vardır.",
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: "$f''(a) = 0$ olması büküm için yetmez. $f(x) = x^4$ için $f''(x) = 12x^2$ ve $f''(0) = 0$; ama $f''$ hiç negatif olmaz. Eğri hep çukurdur, büküm yoktur.\n\nBüküm noktası sorulunca yalnız $a$ değil, $(a, f(a))$ noktası da istenebilir.",
      viz: { t: 'plot', x: [-1.6, 1.6], y: [-1, 5], fns: [{ f: (x) => x ** 4, label: 'y = x⁴', tone: 'acc' }], pts: [{ x: 0, y: 0, label: "f''(0) = 0", tone: 'warn' }] },
    },
    {
      k: 'quiz',
      text: '$f(x) = x^3 - 12x + 3$ fonksiyonu için $x = 2$ noktası hangisidir?',
      options: ['Yerel maksimum noktası', 'Büküm noktası', 'Yerel minimum noktası', 'Kritik nokta değildir', 'Türevin işaret değiştirmediği bir nokta'],
      answer: 2,
      why: "$f'(x) = 3x^2 - 12$ ve $f'(2) = 0$: kritik nokta. $f''(x) = 6x$ ve $f''(2) = 12 > 0$: eğri orada çukur. Çukurdaki yatay teğet dipte olur: yerel minimum. Büküm noktası $x = 0$ noktasındadır.",
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1797',
      who: 'Joseph-Louis Lagrange',
      text: "Lagrange, bir fonksiyondan türetilen yeni fonksiyona \"türev\" dedi. Yazımı da ondan kalır: bir kesme işaretiyle $f'(x)$, iki kesme işaretiyle $f''(x)$.\n\nBöylece türevin türevini almak, aynı işlemi bir kez daha yapmak oldu.",
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Konumun türevi hız, hızın türevi ivmedir. İvme, konumun ikinci türevidir. Araçtaki hava yastığı ani ivmeyi algılayınca açılır.\n- "Fiyatlar artıyor ama artış yavaşlıyor" cümlesi, fiyatın türevi pozitif, ikinci türevi negatif demektir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: "- $f''$, eğimin değişim hızıdır. $f'' > 0$ çukur, $f'' < 0$ tümsek.\n- Büküm noktasında $f''$ işaret değiştirir; $f''(a) = 0$ olur.\n- İkinci türev testi: $f'(a) = 0$ iken $f''(a) > 0$ ise yerel minimum, $f''(a) < 0$ ise yerel maksimum.\n\nKarıştırma: $f' < 0$ azalanlığı söyler; $f'' < 0$ tümsekliği söyler.",
    },
  ],
  gens: [
    // the inflection point of a cubic
    (r, lv) => {
      if (lv === 3) {
        const h = r.nz(-3, 3);
        const m = -3 * h;
        const n = r.nz(-9, 9);
        const k = h ** 3 + m * h * h + n * h + 1;
        return numQ({
          text: `$f(x) = x^3 + mx^2 + nx + 1$ eğrisinin büküm noktası $(${h}, ${k})$ olduğuna göre $m + n$ kaçtır?`,
          ans: m + n,
          positive: false,
          wrong: [m - n, n, m, -m + n, 3 * h + n],
          sol: [`$f''(x) = 6x + 2m$. Büküm noktasında $f''(${h}) = 0$: $${6 * h} + 2m = 0$, $m = ${m}$`, `$f(${h}) = ${k}$: $${h ** 3} ${m * h * h < 0 ? '-' : '+'} ${Math.abs(m * h * h)} ${h < 0 ? '-' : '+'} ${co(Math.abs(h))}n + 1 = ${k}$`, `$${co(h)}n = ${n * h}$, öyleyse $n = ${n}$`, `$m + n = ${m + n}$`],
          hint: 'İki bilgi var: $f\'\'(' + h + ') = 0$ ve nokta eğrinin üzerinde.',
        });
      }
      const a = lv === 1 ? r.pick([1, -1, 2, -2]) : r.pick([1, -1]);
      const h = r.nz(-3, 3);
      const c = r.int(-6, 6);
      const d = r.int(-5, 5);
      const coefs = [a, -3 * a * h, c, d];
      const f = (x: number) => ev(coefs, x);
      const sol = [`$f'(x) = ${poly(der(coefs))}$`, `$f''(x) = ${poly(der(der(coefs)))}$`, `$f''(x) = 0$ için $x = ${h}$; işaret burada değişir.`];
      if (lv === 1)
        return numQ({
          text: `$f(x) = ${poly(coefs)}$ eğrisinin büküm noktasının apsisi kaçtır?`,
          ans: h,
          positive: false,
          wrong: [-h, 3 * h, 1.5 * h, 2 * h],
          sol: [...sol, `Büküm noktasının apsisi: $${h}$`],
        });
      return numQ({
        text: `$f(x) = ${poly(coefs)}$ eğrisinin büküm noktasının ordinatı kaçtır?`,
        ans: f(h),
        positive: false,
        wrong: [h, f(-h), f(h) - d, -f(h), d],
        sol: [...sol, `$f(${h}) = ${f(h)}$`, `Büküm noktası $(${h}, ${f(h)})$; ordinat $${f(h)}$.`],
      });
    },
    // where the curve is concave up or down
    (r, lv) => {
      if (lv === 1) {
        const s = r.pick([1, -1]);
        const h = r.nz(-4, 4);
        const c = r.int(-6, 6);
        const coefs = [s, -3 * s * h, c, 0];
        const right = s > 0 ? iv(h, null) : iv(null, h);
        return mcq({
          text: `$f(x) = ${poly(coefs)}$ eğrisi hangi aralıkta çukurdur (konkavlığı yukarı)?`,
          right,
          wrong: others(right, [iv(h, null), iv(null, h), iv(-h, null), iv(null, -h), iv(0, h > 0 ? 2 * h : null), iv(null, 3 * h)]),
          sol: [`$f'(x) = ${poly(der(coefs))}$`, `$f''(x) = ${poly(der(der(coefs)))}$`, `$f''(x) > 0$ ${s > 0 ? `için $x > ${h}$` : `için $x < ${h}$`}`, `Çukur olduğu aralık: ${right}`],
        });
      }
      const [p, q] = twoInts(r, -3, 4);
      const s = lv === 2 ? 1 : -1;
      const coefs = [s, -2 * s * (p + q), 6 * s * p * q, 0, 0];
      const word = lv === 2 ? 'tümsektir' : 'çukurdur (konkavlığı yukarı)';
      const right = iv(p, q);
      return mcq({
        text: `$f(x) = ${poly(coefs)}$ eğrisi hangi aralıkta ${word}?`,
        right,
        wrong: others(right, [`${iv(null, p)} ve ${iv(q, null)}`, iv(-q, -p), iv(p, null), iv(null, q), iv(2 * p, 2 * q)]),
        sol: [`$f'(x) = ${poly(der(coefs))}$`, `$f''(x) = ${poly(der(der(coefs)))} = ${co(12 * s)}${fac(p)}${fac(q)}$`, `Kökler arasında $f''$ ${s > 0 ? 'negatif' : 'pozitif'}.`, `Eğri ${right} aralığında ${word}.`],
        hint: lv === 3 ? "Baş katsayı negatif: $f''$ kökler arasında pozitiftir." : undefined,
      });
    },
    // the second derivative test
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-3, 3);
        const b = r.int(-5, 5);
        const c = r.int(-6, 6);
        const t = r.nz(-3, 3);
        const coefs = [a, b, c, r.int(-5, 5)];
        const ans = 6 * a * t + 2 * b;
        return numQ({
          text: `$f(x) = ${poly(coefs)}$ ise $f''(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [ev(der(coefs), t), 3 * a * t + b, 6 * a * t + b, ev(coefs, t)],
          sol: [`$f'(x) = ${poly(der(coefs))}$`, `$f''(x) = ${poly(der(der(coefs)))}$`, `$f''(${t}) = ${6 * a} \\cdot ${par(t)} ${2 * b < 0 ? '-' : '+'} ${Math.abs(2 * b)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(1, 3);
        const c = r.int(-6, 6);
        const coefs = [1, 0, -3 * k * k, c];
        const f = (x: number) => ev(coefs, x);
        return numQ({
          text: `$f(x) = ${poly(coefs)}$ fonksiyonunun yerel minimum değeri kaçtır?`,
          ans: f(k),
          positive: false,
          wrong: [f(-k), k, -k, c],
          sol: [`$f'(x) = 3x^2 - ${3 * k * k} = 0$: $x = ${-k}$ veya $x = ${k}$`, "$f''(x) = 6x$", `$f''(${k}) = ${6 * k} > 0$: $x = ${k}$ noktasında yerel minimum.`, `$f(${k}) = ${f(k)}$`],
          hint: "Hangi kritik noktada $f'' > 0$?",
        });
      }
      const h = r.nz(-3, 3);
      let p = r.int(-5, 5);
      if (p === h) p += 2;
      const ans = 2 * h - p;
      return numQ({
        text: `$f(x) = x^3 + ax^2 + bx + c$ fonksiyonunun büküm noktasının apsisi $${h}$, yerel ekstremum noktalarından birinin apsisi $${p}$ olarak veriliyor. Öbür yerel ekstremum noktasının apsisi kaçtır?`,
        ans,
        positive: false,
        wrong: [p - h, h - p, 2 * p - h, h + p, -p],
        sol: [`$f''(x) = 6x + 2a = 0$ için $x = -\\frac{a}{3} = ${h}$`, `$f'(x) = 3x^2 + 2ax + b$; köklerinin toplamı $-\\frac{2a}{3} = ${2 * h}$`, 'Ekstremum noktaları büküm noktasına göre simetriktir.', `Öbür kök: $${2 * h} - ${par(p)} = ${ans}$`],
        hint: "$f'$ köklerinin toplamını $a$ ile yaz.",
      });
    },
  ],
};

// ---------------------------------------------------------------- Maksimum ve minimum problemleri
const NAMES = ['Ali', 'Ece', 'Can', 'Elif', 'Mert', 'Zeynep', 'Deniz', 'Ayşe'];
const BOXES: [number, number, number, number][] = [
  [5, 8, 1, 18],
  [10, 16, 2, 144],
  [15, 24, 3, 486],
  [9, 24, 2, 200],
  [16, 21, 3, 450],
  [14, 30, 3, 576],
];
const boxV = (a: number, b: number, x: number) => x * (a - 2 * x) * (b - 2 * x);
const corners = (s: number, x: number) => ({
  t: 'geo' as const,
  pts: { A: [0, 0], E: [x, 0], F: [x, x], G: [0, x], B: [s, 0], H: [s - x, 0], I: [s - x, x], J: [s, x], C: [s, s], K: [s, s - x], L: [s - x, s - x], M: [s - x, s], D: [0, s], N: [0, s - x], O: [x, s - x], P: [x, s] } as Record<string, [number, number]>,
  polys: ['ABCD', { p: 'AEFG', fill: 'warn' as const }, { p: 'HBJI', fill: 'warn' as const }, { p: 'LKCM', fill: 'warn' as const }, { p: 'NOPD', fill: 'warn' as const }],
  segs: [{ s: 'AE', label: 'x' }],
  texts: [{ at: [s / 2, s / 2] as [number, number], s: `${s} − 2x` }],
  hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'],
});
const optimizasyon: Lesson = {
  id: 'ayt-optimizasyon',
  goal: 'Bir problemi tek değişkenli bir fonksiyonla yazıp türevle en büyük veya en küçük değeri bulabilirsin: çit, kutu, sayı ve uzaklık problemleri.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Elinde $40$ m çit var; dikdörtgen bir bahçeyi çevireceksin. Hangi ölçüler en büyük alanı verir?\n\nBirkaç deneme yap. Alan değişiyor ve bir yerde en büyük oluyor gibi. Peki en iyisini tek tek denemeden nasıl bulursun?',
      viz: {
        t: 'table',
        head: ['En (m)', 'Boy (m)', 'Alan (m²)'],
        rows: [
          ['$5$', '$15$', '$75$'],
          ['$8$', '$12$', '$96$'],
          ['$10$', '$10$', '$100$'],
          ['$15$', '$5$', '$75$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Eni $x$ olsun. Çevre $40$ ise boy $20 - x$ olur. Alan artık bir fonksiyondur: $A(x) = x(20 - x)$.\n\nSürgüyle $x$ değerini değiştir; alan grafiğindeki noktayı izle.',
      viz: {
        t: 'dyn',
        param: { label: 'en (x)', min: 1, max: 19, step: 1, value: 4, unit: 'm' },
        view: (x) => ({ t: 'plot', x: [0, 20], y: [0, 110], fns: [{ f: (t) => t * (20 - t), label: 'A(x) = x(20 − x)', tone: 'acc' }], pts: [{ x, y: x * (20 - x), tone: 'warn' }], xLabel: 'x', yLabel: 'A' }),
        caption: (x) => `En $${x}$ m, boy $${20 - x}$ m: alan $${x * (20 - x)}$ m².${x === 10 ? ' En büyük alan: bahçe bir kare.' : ''}`,
      },
      rule: 'Çevresi sabit dikdörtgenler arasında alanı en büyük olan karedir.',
    },
    {
      k: 'explain',
      text: 'En büyük ya da en küçük değeri arayan probleme **optimizasyon** (en iyileme) problemi denir. Şu sırayı izle:\n\n- Değişkeni seç.\n- Verilen bağıntıyla fonksiyonu tek değişkenle yaz.\n- Tanım aralığını yaz.\n- Türevi sıfırla.\n- Maksimum mu minimum mu, denetle.',
      rule: 'Optimizasyon: değişkeni seç, fonksiyonu tek değişkenle yaz, tanım aralığını belirle, türevi sıfırla, sonucu denetle.',
    },
    {
      k: 'example',
      text: '$40$ m çitle çevrilen dikdörtgen bahçenin alanı en çok kaç m² olur?',
      lines: [
        'Eni $x$, boyu $y$ olsun: $2x + 2y = 40$, öyleyse $y = 20 - x$.',
        'Alan: $A(x) = x(20 - x) = 20x - x^2$. Tanım aralığı: $0 < x < 20$.',
        "$A'(x) = 20 - 2x = 0$, öyleyse $x = 10$.",
        "$A''(x) = -2 < 0$: burada maksimum var.",
        '$y = 10$. En büyük alan $10 \\cdot 10 = 100$ m².',
      ],
    },
    {
      k: 'quiz',
      text: 'Bir duvarın önüne dikdörtgen bir bahçe yapılacak. Duvar tarafına çit gerekmiyor; öbür üç kenar için $60$ m çit var. Bahçenin alanı en çok kaç m² olur?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [6, 0], C: [6, 3], D: [0, 3] },
        segs: [{ s: 'AB', label: 'duvar', tone: 'dim' }, { s: 'AD', label: 'x' }, { s: 'BC', label: 'x' }, { s: 'DC', label: '60 − 2x' }],
        hide: ['A', 'B', 'C', 'D'],
      },
      options: ['$225$', '$400$', '$450$', '$900$', '$300$'],
      answer: 2,
      why: "Duvara dik kenarlar $x$, paralel kenar $60 - 2x$. $A = 60x - 2x^2$, $A' = 60 - 4x = 0$: $x = 15$. Alan $15 \\cdot 30 = 450$. $225$ yanıtı, duvarı unutup kare almaktan çıkar.",
    },
    {
      k: 'explain',
      text: 'Kenarı $12$ cm olan kare bir kartonun köşelerinden kenarı $x$ olan kareler kesiliyor. Kenarlar katlanıp üstü açık bir kutu yapılıyor.\n\nTaban kenarı $12 - 2x$, yükseklik $x$: $V(x) = x(12 - 2x)^2$. Uzunluklar pozitif olmalı: $0 < x < 6$.',
      viz: corners(12, 2),
      rule: 'Tanım aralığını yaz: uzunluklar pozitif olmalıdır. Bu aralığın dışındaki kritik nokta yanıt olamaz.',
    },
    {
      k: 'input',
      text: 'Bu kutunun hacmi en büyük olsun. Kesilen karelerin kenarı $x$ kaç cm olmalıdır?',
      answer: 2,
      unit: 'cm',
      hints: ["Çarpım kuralı: $V'(x) = (12 - 2x)^2 + x \\cdot 2(12 - 2x)(-2)$", '$(12 - 2x)$ ortak çarpanını paranteze al.'],
      solution: "$V'(x) = (12 - 2x)(12 - 2x - 4x) = (12 - 2x)(12 - 6x)$. Kökler $x = 6$ ve $x = 2$. $x = 6$ aralıkta değil: kutu yok olur. $x = 2$ için $V = 2 \\cdot 8^2 = 128$ cm³.",
    },
    {
      k: 'example',
      text: '$y = 2\\sqrt{x}$ eğrisinin $P(5, 0)$ noktasına en yakın noktası hangisidir? Uzaklık kaç birimdir?',
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [-1, 5],
        fns: [{ f: (x) => 2 * Math.sqrt(Math.max(x, 0)), label: 'y = 2√x', tone: 'acc', from: 0 }],
        segs: [{ a: [5, 0], b: [3, 2 * Math.sqrt(3)], tone: 'warn', dash: true, label: '4' }],
        pts: [
          { x: 5, y: 0, label: 'P', tone: 'info' },
          { x: 3, y: 2 * Math.sqrt(3), label: '(3, 2√3)', tone: 'warn' },
        ],
      },
      lines: [
        'Eğri üzerindeki nokta: $(x, 2\\sqrt{x})$.',
        'Uzaklığın karesi: $d^2 = (x - 5)^2 + 4x = x^2 - 6x + 25$',
        'Kök artan bir işlemdir: $d$ en küçükken $d^2$ de en küçüktür. Kökle uğraşma, $d^2$ ile çalış.',
        "$(d^2)' = 2x - 6 = 0$, öyleyse $x = 3$.",
        'Nokta $(3, 2\\sqrt{3})$. $d^2 = 9 - 18 + 25 = 16$, öyleyse $d = 4$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Türevi sıfır yapan nokta en küçük değeri de verebilir. İşaretle ya da ikinci türevle denetle.\n\nSorunun ne istediğine bak: $x$ mi, alan mı, hacim mi? Kritik noktayı bulup durma. Tanım aralığının dışındaki kökü at.',
      rule: 'Kritik noktanın maksimum mu minimum mu olduğunu denetle; sonra sorulan büyüklüğü (değişken mi, değer mi) hesapla.',
    },
    {
      k: 'quiz',
      text: '$x$ ve $y$ pozitif sayılar ve $x + y = 12$ ise $x \\cdot y^2$ çarpımı en çok kaçtır?',
      options: ['$216$', '$256$', '$288$', '$144$', '$432$'],
      answer: 1,
      why: "$x = 12 - y$ yaz: $P(y) = 12y^2 - y^3$. $P'(y) = 24y - 3y^2 = 3y(8 - y) = 0$: $y = 8$, $x = 4$. $P = 4 \\cdot 64 = 256$. $216$ yanıtı, sayıları eşit almaktan çıkar: $6 \\cdot 36$.",
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1615',
      who: 'Johannes Kepler',
      text: 'Kepler düğünü için şarap fıçısı aldı. Satıcı fıçıyı, deliğinden sokulan tek bir çubukla ölçüp fiyat biçiyordu. Kepler bu yöntemin adil olup olmadığını merak etti.\n\nAynı çubuk ölçüsünü veren fıçılar arasında hacmi en büyük olanı aradı. En iyi biçimin yakınında hacmin çok az değiştiğini fark etti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İçecek kutusu üreticisi, aynı hacmi en az alüminyumla veren yarıçap ve yüksekliği arar.\n- Kargo şirketleri, ölçü sınırına uyan en büyük hacimli kutuyu hesaplar.\n- Bir çiftçi, sınırlı telle en geniş otlağı çevirmek ister.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Değişkeni seç, bağıntıyla fonksiyonu tek değişkenle yaz.\n- Tanım aralığını belirle, türevi sıfırla.\n- Maksimum mu minimum mu, denetle; sorulanı hesapla.\n\nKarıştırma: Uzaklıkta $d^2$ en küçük yapılır; ama yanıt olarak $d$ istenir.',
    },
  ],
  gens: [
    // fence problems
    (r, lv) => {
      const name = r.pick(NAMES);
      if (lv === 1) {
        const k = r.int(3, 15);
        return numQ({
          text: `${name}, $${4 * k}$ m çitle dikdörtgen biçiminde bir bahçeyi çevirecek. Bahçenin alanı en çok kaç m² olabilir?`,
          ans: k * k,
          wrong: [2 * k * k, 4 * k * k, k * k - 1, 4 * k],
          sol: [`Eni $x$ olsun; boy $${2 * k} - x$.`, `$A(x) = x(${2 * k} - x) = ${2 * k}x - x^2$`, `$A'(x) = ${2 * k} - 2x = 0$: $x = ${k}$`, `Bahçe kare: $${k} \\cdot ${k} = ${k * k}$ m²`],
        });
      }
      if (lv === 2) {
        const k = r.int(3, 15);
        return numQ({
          text: `${name}, bir duvarın önüne dikdörtgen bir bahçe yapacak. Duvar tarafına çit gerekmiyor; öbür üç kenar için $${4 * k}$ m çiti var. Bahçenin alanı en çok kaç m² olabilir?`,
          ans: 2 * k * k,
          wrong: [k * k, 4 * k * k, 3 * k * k, (k + 1) * (2 * k - 2)],
          sol: [`Duvara dik kenarlar $x$, paralel kenar $${4 * k} - 2x$.`, `$A(x) = x(${4 * k} - 2x) = ${4 * k}x - 2x^2$`, `$A'(x) = ${4 * k} - 4x = 0$: $x = ${k}$`, `Paralel kenar $${2 * k}$; alan $${k} \\cdot ${2 * k} = ${2 * k * k}$ m²`],
          hint: 'Duvar tarafına çit gitmez: üç kenarın toplamı çit uzunluğudur.',
        });
      }
      const k = r.int(2, 12);
      return numQ({
        text: `${name}, bir duvarın önüne dikdörtgen bir bahçe yapacak. Duvar tarafına çit gerekmiyor. Bahçe, duvara dik bir çitle iki parçaya bölünecek. Toplam $${6 * k}$ m çit var. Bahçenin toplam alanı en çok kaç m² olabilir?`,
        ans: 3 * k * k,
        wrong: [4.5 * k * k, 2 * k * k, 9 * k * k, 2.25 * k * k],
        sol: [`Duvara dik üç çit var: her biri $x$. Duvara paralel kenar $${6 * k} - 3x$.`, `$A(x) = x(${6 * k} - 3x) = ${6 * k}x - 3x^2$`, `$A'(x) = ${6 * k} - 6x = 0$: $x = ${k}$`, `Paralel kenar $${3 * k}$; alan $${k} \\cdot ${3 * k} = ${3 * k * k}$ m²`],
        hint: 'Bölme çiti de duvara diktir: dik kenarlardan üç tane var.',
      });
    },
    // number problems
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(3, 20);
        return numQ({
          text: `Toplamları $${2 * k}$ olan iki pozitif sayının çarpımı en çok kaçtır?`,
          ans: k * k,
          wrong: [2 * k * k, 4 * k * k, k * k - 1, 2 * k],
          sol: [`Sayılar $x$ ve $${2 * k} - x$.`, `$P(x) = ${2 * k}x - x^2$`, `$P'(x) = ${2 * k} - 2x = 0$: $x = ${k}$`, `İki sayı da $${k}$: çarpım $${k * k}$`],
        });
      }
      if (lv === 2) {
        const t = r.int(2, 6);
        const S = 3 * t;
        return numQ({
          text: `$x$ ve $y$ pozitif sayılar ve $x + y = ${S}$ ise $x \\cdot y^2$ çarpımı en çok kaçtır?`,
          ans: 4 * t ** 3,
          wrong: [(27 * t ** 3) / 8, 2 * t ** 3, 3 * t ** 3, S * S],
          sol: [`$x = ${S} - y$ yaz: $P(y) = (${S} - y)y^2 = ${S}y^2 - y^3$`, `$P'(y) = ${2 * S}y - 3y^2 = 3y(${2 * t} - y) = 0$`, `$y = ${2 * t}$, $x = ${t}$`, `$P = ${t} \\cdot ${2 * t}^2 = ${4 * t ** 3}$`],
          hint: 'Sayıları eşit almak burada en büyük çarpımı vermez.',
        });
      }
      const k = r.int(2, 12);
      return numQ({
        text: `Farkları $${2 * k}$ olan iki gerçek sayının çarpımı en az kaçtır?`,
        ans: -k * k,
        positive: false,
        wrong: [k * k, -2 * k * k, 0, -4 * k * k],
        sol: [`Sayılar $x$ ve $x - ${2 * k}$.`, `$P(x) = x(x - ${2 * k}) = x^2 - ${2 * k}x$`, `$P'(x) = 2x - ${2 * k} = 0$: $x = ${k}$; $P'' = 2 > 0$: minimum.`, `Sayılar $${k}$ ve $${-k}$; çarpım $${-k * k}$`],
        hint: 'Sayılar pozitif olmak zorunda değil.',
      });
    },
    // the open box
    (r, lv) => {
      if (lv < 3) {
        const k = r.int(1, 5);
        const s = 6 * k;
        const v = 16 * k ** 3;
        return numQ({
          text: `Kenarı $${s}$ cm olan kare bir kartonun dört köşesinden eş kareler kesilip kenarlar katlanıyor; üstü açık bir kutu yapılıyor. Kutunun hacmi en büyük olduğunda ${lv === 1 ? 'kesilen karenin kenarı kaç cm olur?' : 'hacim kaç cm³ olur?'}`,
          viz: corners(s, k),
          ans: lv === 1 ? k : v,
          wrong: lv === 1 ? [2 * k, 3 * k, 1.5 * k, 4 * k] : [8 * k ** 3, 36 * k ** 3, 18 * k ** 3, 24 * k ** 3],
          unit: lv === 1 ? 'cm' : 'cm³',
          sol: [`$V(x) = x(${s} - 2x)^2$, $0 < x < ${3 * k}$`, `$V'(x) = (${s} - 2x)(${s} - 6x)$`, `Kökler $${3 * k}$ ve $${k}$; $${3 * k}$ aralıkta değil.`, `$x = ${k}$ cm`, ...(lv === 2 ? [`$V = ${k} \\cdot ${4 * k}^2 = ${v}$ cm³`] : [])],
        });
      }
      const [a, b, x, v] = r.pick(BOXES);
      return numQ({
        text: `Kenarları $${a}$ cm ve $${b}$ cm olan dikdörtgen bir kartonun dört köşesinden eş kareler kesilip kenarlar katlanıyor; üstü açık bir kutu yapılıyor. Kutunun hacmi en çok kaç cm³ olur?`,
        ans: v,
        wrong: [boxV(a, b, x + 1), (a - 2 * x) * (b - 2 * x), a * b * x, boxV(a, b, x / 2)],
        unit: 'cm³',
        sol: [`$V(x) = x(${a} - 2x)(${b} - 2x)$, $0 < x < ${tr(a / 2)}$`, `$V'(x) = 12x^2 - ${4 * (a + b)}x + ${a * b}$`, `$V'(x) = 0$ köklerinden aralıkta olan: $x = ${x}$`, `$V = ${x} \\cdot ${a - 2 * x} \\cdot ${b - 2 * x} = ${v}$ cm³`],
        hint: "$V(x)$ ifadesini açıp türevini al; aralığın dışındaki kökü at.",
      });
    },
  ],
};

// ---------------------------------------------------------------- Türev grafiğini yorumlama
/** a polynomial with the given roots, scaled so that it fits a window of height about ±4 */
function rootsFn(s: number, roots: number[], x0: number, x1: number): (x: number) => number {
  const raw = (x: number) => s * roots.reduce((p, r) => p * (x - r), 1);
  let m = 0;
  for (let i = 0; i <= 80; i++) m = Math.max(m, Math.abs(raw(x0 + ((x1 - x0) * i) / 80)));
  return (x: number) => (raw(x) / m) * 4;
}
const dPlot = (f: (x: number) => number, x0: number, x1: number, marks: number[], label = "y = f'(x)"): Plot => ({
  t: 'plot',
  x: [x0, x1],
  y: [-4.5, 4.5],
  fns: [{ f, label, tone: 'acc' }],
  pts: marks.map((m) => ({ x: m, y: 0, label: tr(m), tone: 'warn' as const })),
});
const turevGrafik: Lesson = {
  id: 'ayt-turev-grafik',
  goal: "f' grafiğinden f fonksiyonunun artan ve azalan olduğu aralıkları, ekstremumlarını ve büküm noktalarını okuyabilir, f grafiğinden f' işaretini bulabilirsin.",
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: "ÖSYM sık sık bir grafik verir ve şöyle yazar: \"Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir.\"\n\nBu grafik $f$ fonksiyonunun değil, türevinin grafiğidir. Ondan $f$ hakkında neler okunabilir?",
      viz: { t: 'plot', x: [-2.5, 3.5], y: [-3, 5], fns: [{ f: (x) => (x + 1) * (x - 2), label: "y = f'(x)", tone: 'acc' }] },
    },
    {
      k: 'explain',
      text: "$f'$ grafiğinin bir noktadaki yüksekliği, $f$ grafiğinin o noktadaki eğimidir.\n\n$f'$ grafiği $x$ ekseninin üstündeyse $f' > 0$: $f$ artan. Eksenin altındaysa $f' < 0$: $f$ azalan.",
      viz: { t: 'plot', x: [-2.5, 2.5], y: [-2, 4], fns: [{ f: (x) => x * x - 1, label: "y = f'(x)", tone: 'acc' }], area: { f: (x) => x * x - 1, from: -1, to: 1, tone: 'err' } },
      rule: "$f'$ grafiği $x$ ekseninin üstündeyse $f$ artan, altındaysa $f$ azalandır.",
    },
    {
      k: 'explain',
      text: "$f'$ grafiği $x$ eksenini **kesiyorsa** işaret değişir: orada $f$ ekstremum alır. Üstten alta geçiyorsa yerel maksimum, alttan üste geçiyorsa yerel minimum.\n\nGrafik eksene yalnız **değip** geri dönüyorsa işaret değişmez; orada ekstremum yoktur.",
      viz: {
        t: 'plot',
        x: [-3, 2.3],
        y: [-5, 5],
        fns: [{ f: (x) => ((x + 2) * (x - 1) ** 2) / 2, label: "y = f'(x)", tone: 'acc' }],
        pts: [
          { x: -2, y: 0, label: 'kesiyor: min', tone: 'info' },
          { x: 1, y: 0, label: 'değiyor: ekstremum yok', tone: 'warn' },
        ],
      },
      rule: "$f'$ grafiği ekseni alttan üste keserse yerel minimum, üstten alta keserse yerel maksimum vardır. Eksene değip dönerse ekstremum yoktur.",
    },
    {
      k: 'quiz',
      text: "Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun yerel maksimum noktasının apsisi kaçtır?",
      viz: dPlot((x) => ((x + 2) * (x - 1) * (x - 3)) / 2, -3, 4, [-2, 1, 3]),
      options: ['$-2$', '$1$', '$3$', '$0$', '$2$'],
      answer: 1,
      why: "$x = 1$ noktasında $f'$ grafiği ekseni üstten alta keser: işaret $+$ iken $-$ olur. Bu yerel maksimumdur. $-2$ ve $3$ noktalarında alttan üste keser: yerel minimum.",
    },
    {
      k: 'explain',
      text: "$f'$ grafiğinin kendisi de artar ve azalır. $f'$ artıyorsa $f'' > 0$: $f$ çukurdur. $f'$ azalıyorsa $f'' < 0$: $f$ tümsektir.\n\nÖyleyse $f'$ grafiğinin tepe ve dip noktaları, $f$ fonksiyonunun **büküm noktalarıdır**.",
      viz: { t: 'plot', x: [-3, 3], y: [-3, 5], fns: [{ f: (x) => 4 - x * x, label: "y = f'(x)", tone: 'acc' }], pts: [{ x: 0, y: 4, label: 'f için büküm: x = 0', tone: 'vio' }] },
      rule: "$f'$ grafiğinin tepe ve dip noktalarının apsisleri, $f$ fonksiyonunun büküm noktalarının apsisleridir.",
    },
    {
      k: 'example',
      text: "Şekilde $f'(x) = x^2 - 2x - 3$ türev fonksiyonunun grafiği verilmiştir. $f$ hakkında ne söylenebilir?",
      viz: { t: 'plot', x: [-2.5, 4.5], y: [-5, 6], fns: [{ f: (x) => x * x - 2 * x - 3, label: "y = f'(x)", tone: 'acc' }], pts: [{ x: -1, y: 0, label: '−1', tone: 'warn' }, { x: 3, y: 0, label: '3', tone: 'warn' }, { x: 1, y: -4, label: 'dip', tone: 'vio' }] },
      lines: [
        "Grafik ekseni $-1$ ve $3$ noktalarında kesiyor.",
        '$(-1, 3)$ aralığında grafik eksenin altında: $f$ azalan. Dışarıda üstünde: $f$ artan.',
        '$x = -1$: üstten alta. $f$ yerel maksimum alır.',
        '$x = 3$: alttan üste. $f$ yerel minimum alır.',
        "$f'$ grafiğinin dip noktası $x = 1$: $f$ fonksiyonunun büküm noktası.",
      ],
    },
    {
      k: 'input',
      text: "Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. Grafik $x$ eksenini $-3$, $0$, $2$ ve $5$ noktalarında kesiyor. $f$ fonksiyonunun yerel minimum noktalarının apsisleri toplamı kaçtır?",
      viz: dPlot((x) => ((x + 3) * x * (x - 2) * (x - 5)) / 10, -4, 6, [-3, 0, 2, 5]),
      answer: 5,
      hints: ['Yerel minimumda grafik ekseni alttan üste keser.', 'Her kesişim noktasının solunda ve sağında grafik eksenin altında mı, üstünde mi?'],
      solution: '$-3$: üstten alta (maksimum). $0$: alttan üste (minimum). $2$: üstten alta (maksimum). $5$: alttan üste (minimum). Toplam $0 + 5 = 5$.',
    },
    {
      k: 'explain',
      text: "Tersini de yap: $f$ grafiği verilince $f'$ işaretini oku. Grafik çıkıyorsa $f' > 0$, iniyorsa $f' < 0$; tepe ve dip noktalarında $f' = 0$.\n\n$f$ değerinin işaretine bakma; yalnız grafiğin yönüne bak.",
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-4, 4],
        fns: [{ f: cubic, label: 'y = f(x)', tone: 'acc' }],
        pts: [
          { x: -1, y: 2, label: "f' = 0", tone: 'warn' },
          { x: 1, y: -2, label: "f' = 0", tone: 'warn' },
          { x: 0, y: 0, label: "f' < 0", tone: 'err' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: "$f'$ grafiğinin yükselmesi, $f$ fonksiyonunun artması demek değildir. $f'$ grafiği eksenin altında ama yükseliyorsa $f$ hâlâ azalandır; yalnız inişi yavaşlıyordur.\n\nArtan ve azalanı $f'$ grafiğinin **işareti**, çukur ve tümseği $f'$ grafiğinin **yönü** söyler.",
    },
    {
      k: 'quiz',
      text: 'Şekilde $f$ fonksiyonunun grafiği verilmiştir. Tepe noktası $x = -1$, dip noktası $x = 1$ noktasındadır. Hangisi doğrudur?',
      viz: { t: 'plot', x: [-2.5, 2.5], y: [-4, 4], fns: [{ f: cubic, label: 'y = f(x)', tone: 'acc' }], pts: [{ x: -1, y: 2, tone: 'warn' }, { x: 1, y: -2, tone: 'warn' }] },
      options: ["$f'(0) > 0$", "$f'(-2) < 0$", "$f'(2) > 0$", "$f'(-1) > 0$", "$f(0) = 0$ olduğu için $f'(0) = 0$"],
      answer: 2,
      why: "$x = 2$ noktasında grafik çıkıyor: $f'(2) > 0$. $x = 0$ noktasında iniyor: $f'(0) < 0$. $x = -2$ noktasında çıkıyor: $f'(-2) > 0$. $x = -1$ tepe: $f'(-1) = 0$. $f(0) = 0$ olması eğim hakkında bilgi vermez.",
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1696',
      who: "Guillaume de l'Hôpital",
      text: "L'Hôpital, türev üzerine ilk ders kitabını yazdı. Kitabın adı \"eğri çizgileri anlamak için sonsuz küçüklerin analizi\" anlamına gelir.\n\nKitap, türevle bir eğrinin teğetini, tepe noktalarını ve büküm noktalarını bulmayı öğretiyordu. Bu dersin konusu, ilk kalkülüs kitabının da konusuydu.",
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir aracın hız-zaman grafiği, konum fonksiyonunun türevinin grafiğidir. Hız eksenin altına inerse araç geri gidiyordur.\n- Hız grafiğinin tepe noktasında ivme sıfırdır: araç hızlanmayı bırakır.\n- Ekonomide büyüme oranı negatifse millî gelir azalıyordur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: "- $f'$ grafiği eksenin üstünde: $f$ artan; altında: $f$ azalan.\n- $f'$ grafiği ekseni kesiyorsa ekstremum var; yalnız değiyorsa yok.\n- $f'$ grafiğinin tepe ve dip noktaları: $f$ fonksiyonunun büküm noktaları.\n\nKarıştırma: $f'$ grafiğinin işareti artanlığı, yönü bükülmeyi söyler.",
    },
  ],
  gens: [
    // extrema from the graph of f'
    (r, lv) => {
      if (lv === 1) {
        const [a, b] = twoInts(r, -4, 4);
        const s = r.pick([1, -1]);
        const x0 = a - 1.5;
        const x1 = b + 1.5;
        const ans = s > 0 ? a : b;
        return numQ({
          text: "Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun yerel maksimum noktasının apsisi kaçtır?",
          viz: dPlot(rootsFn(s, [a, b], x0, x1), x0, x1, [a, b]),
          ans,
          positive: false,
          wrong: [s > 0 ? b : a, -ans, a + b, (a + b) / 2],
          sol: [`Grafik ekseni $${a}$ ve $${b}$ noktalarında kesiyor.`, `$x = ${ans}$ noktasında grafik üstten alta geçiyor: $f'$ işareti $+$ iken $-$ oluyor.`, `Yerel maksimum: $x = ${ans}$`],
        });
      }
      if (lv === 2) {
        const roots = [r.int(-5, -3), r.int(-2, 1), r.int(2, 5)];
        const s = r.pick([1, -1]);
        const x0 = roots[0] - 1.2;
        const x1 = roots[2] + 1.2;
        const f = rootsFn(s, roots, x0, x1);
        const askMin = r.bool();
        const picked = roots.filter((m) => (f(m - 0.1) < 0 && f(m + 0.1) > 0) === askMin);
        const ans = picked.reduce((t, m) => t + m, 0);
        const all = roots.reduce((t, m) => t + m, 0);
        return numQ({
          text: `Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun yerel ${askMin ? 'minimum' : 'maksimum'} noktalarının apsisleri toplamı kaçtır?`,
          viz: dPlot(f, x0, x1, roots),
          ans,
          positive: false,
          wrong: [all - ans, all, -ans, ans + 1],
          sol: [`Grafik ekseni $${roots.join('$, $')}$ noktalarında kesiyor.`, `Yerel ${askMin ? 'minimumda grafik alttan üste' : 'maksimumda grafik üstten alta'} geçer.`, `Bu noktalar: $${picked.join('$ ve $')}$`, `Toplam: $${ans}$`],
        });
      }
      const [a, b] = twoInts(r, -4, 4);
      const s = r.pick([1, -1]);
      const x0 = Math.min(a, b) - 1.5;
      const x1 = Math.max(a, b) + 1.5;
      const isMin = s > 0;
      return numQ({
        text: `Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. Grafik eksene $x = ${a}$ noktasında değiyor, $x = ${b}$ noktasında kesiyor. $f$ fonksiyonunun yerel ekstremum noktasının apsisi kaçtır?`,
        viz: dPlot(rootsFn(s, [a, a, b], x0, x1), x0, x1, [a, b]),
        ans: b,
        positive: false,
        wrong: [a, a + b, -b, -a],
        sol: [`$x = ${a}$: grafik eksene değip dönüyor; $f'$ işareti değişmiyor. Ekstremum yok.`, `$x = ${b}$: grafik ${isMin ? 'alttan üste' : 'üstten alta'} geçiyor.`, `Yerel ${isMin ? 'minimum' : 'maksimum'} noktası: $x = ${b}$`],
        hint: 'Yalnız işaretin değiştiği noktada ekstremum vardır.',
      });
    },
    // inflection points from the graph of f'
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-5, 1);
        const b = a + 2 * r.int(1, 3);
        const s = r.pick([1, -1]);
        const x0 = a - 1.5;
        const x1 = b + 1.5;
        const m = (a + b) / 2;
        return numQ({
          text: `Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. Grafik bir paraboldür ve ekseni $${a}$ ve $${b}$ noktalarında kesiyor. $f$ fonksiyonunun büküm noktasının apsisi kaçtır?`,
          viz: dPlot(rootsFn(s, [a, b], x0, x1), x0, x1, [a, b]),
          ans: m,
          positive: false,
          wrong: [a, b, a + b, (b - a) / 2],
          sol: ["Büküm noktası, $f'$ grafiğinin tepe ya da dip noktasındadır.", `Parabolün tepe noktası köklerin ortasındadır: $\\frac{${a} + ${par(b)}}{2} = ${m}$`, `Büküm noktasının apsisi: $${m}$`],
          hint: "Eksenin kesildiği yerler $f$ için ekstremumdur; büküm değil.",
        });
      }
      if (lv === 2) {
        const m = r.int(-2, 2);
        const p = r.int(1, 2);
        const c = r.pick([-1, 0, 1]) * p * p;
        const raw = (x: number) => (x - m) ** 3 - 3 * p * p * (x - m) + c;
        const x0 = m - p - 1.3;
        const x1 = m + p + 1.3;
        const sc = 4 / Math.max(Math.abs(raw(x0)), Math.abs(raw(x1)), 2 * p ** 3 + Math.abs(c));
        const f = (x: number) => raw(x) * sc;
        return numQ({
          text: `Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. Grafiğin tepe noktası $x = ${m - p}$, dip noktası $x = ${m + p}$ noktasındadır. $f$ fonksiyonunun büküm noktalarının apsisleri toplamı kaçtır?`,
          viz: { t: 'plot', x: [x0, x1], y: [-4.5, 4.5], fns: [{ f, label: "y = f'(x)", tone: 'acc' }], pts: [{ x: m - p, y: f(m - p), label: `x = ${tr(m - p)}`, tone: 'vio' }, { x: m + p, y: f(m + p), label: `x = ${tr(m + p)}`, tone: 'vio' }] },
          ans: 2 * m,
          positive: false,
          wrong: [m, 2 * m + 1, -2 * m, 2 * p, m + p],
          sol: ["$f'$ artarken azalmaya, azalırken artmaya geçtiği yerde $f''$ işaret değiştirir.", `Bu yerler $f'$ grafiğinin tepe ve dip noktalarıdır: $${m - p}$ ve $${m + p}$`, `Toplam: $${2 * m}$`],
        });
      }
      const a = r.int(-5, 1);
      const b = a + 2 * r.int(1, 3);
      const s = r.pick([1, -1]);
      const mid = (a + b) / 2;
      const x0 = a - 1.5;
      const x1 = b + 1.5;
      const right = s > 0 ? iv(mid, b) : iv(null, a);
      return mcq({
        text: `Şekilde $f'$ türev fonksiyonunun grafiği verilmiştir. Grafik bir paraboldür ve ekseni $${a}$ ve $${b}$ noktalarında kesiyor. $f$ hangi aralıkta hem azalan hem çukurdur (konkavlığı yukarı)?`,
        viz: dPlot(rootsFn(s, [a, b], x0, x1), x0, x1, [a, b]),
        right,
        wrong: others(right, [iv(a, mid), iv(mid, b), iv(a, b), iv(null, a), iv(b, null), iv(mid, null), iv(null, mid)]),
        sol: [`$f$ azalan: $f'$ grafiği eksenin altında ${s > 0 ? `$(${a}, ${b})$ aralığında` : `$${a}$ öncesinde ve $${b}$ sonrasında`}.`, `$f$ çukur: $f'$ artan. Parabolün ${s > 0 ? 'dibinden sonra' : 'tepesinden önce'}, yani $x ${s > 0 ? '>' : '<'} ${mid}$.`, `İkisi birlikte: ${right}`],
        hint: "Azalanlık için $f'$ işaretine, çukurluk için $f'$ grafiğinin yönüne bak.",
      });
    },
    // the sign of f' from the graph of f
    (r, lv) => {
      const p = r.int(-4, 0);
      const q = p + (lv === 3 ? 2 * r.int(1, 3) : r.int(2, 5));
      const s = lv === 2 ? r.pick([1, -1]) : 1;
      const raw = (x: number) => s * (2 * x ** 3 - 3 * (p + q) * x * x + 6 * p * q * x);
      const mid = (p + q) / 2;
      const x0 = p - 1.3;
      const x1 = q + 1.3;
      const base = raw(mid);
      let M = 0;
      for (let i = 0; i <= 80; i++) M = Math.max(M, Math.abs(raw(x0 + ((x1 - x0) * i) / 80) - base));
      const f = (x: number) => ((raw(x) - base) / M) * 4;
      const viz: Plot = { t: 'plot', x: [x0, x1], y: [-4.5, 4.5], fns: [{ f, label: 'y = f(x)', tone: 'acc' }], pts: [{ x: p, y: f(p), label: `x = ${tr(p)}`, tone: 'warn' }, { x: q, y: f(q), label: `x = ${tr(q)}`, tone: 'warn' }] };
      const intro = `Şekilde $f$ fonksiyonunun grafiği verilmiştir. Yerel ekstremum noktalarının apsisleri $${p}$ ve $${q}$.`;
      if (lv === 1) {
        const ans = q - p - 1;
        return numQ({
          text: `${intro} $f'(x) < 0$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
          viz,
          ans,
          wrong: [q - p + 1, q - p, ans - 1, 2],
          sol: [`Grafik $${p}$ ile $${q}$ arasında iniyor: orada $f' < 0$.`, `Uçlarda $f' = 0$; uçlar sayılmaz.`, `Tam sayılar: $${p + 1}$ ile $${q - 1}$ arası, $${ans}$ tane.`],
          hint: "Tepe ve dip noktalarında $f' = 0$ olur; $0 < 0$ yanlıştır.",
        });
      }
      if (lv === 2) {
        const t1 = p - 1;
        const t2 = p + 1;
        const t3 = q + 1;
        const sg = (x: number) => (f(x + 0.001) - f(x) > 0 ? 1 : -1);
        const st = (x: number, pos: boolean) => `$f'(${x}) ${pos ? '>' : '<'} 0$`;
        const trues = [st(t1, sg(t1) > 0), st(t2, sg(t2) > 0), st(t3, sg(t3) > 0)];
        const falses = [st(t1, sg(t1) < 0), st(t2, sg(t2) < 0), st(t3, sg(t3) < 0), st(p, r.bool()), st(q, r.bool())];
        const right = r.pick(trues);
        return mcq({
          text: `${intro} Hangisi doğrudur?`,
          viz,
          right,
          wrong: others(right, falses),
          sol: ["Grafik çıkıyorsa $f' > 0$, iniyorsa $f' < 0$.", `Tepe ve dip noktalarında ($${p}$ ve $${q}$) $f' = 0$.`, `$x = ${t1}$: ${sg(t1) > 0 ? 'çıkıyor' : 'iniyor'}; $x = ${t2}$: ${sg(t2) > 0 ? 'çıkıyor' : 'iniyor'}; $x = ${t3}$: ${sg(t3) > 0 ? 'çıkıyor' : 'iniyor'}.`, `Doğru olan: ${right}`],
        });
      }
      const right = iv(null, mid);
      return mcq({
        text: `${intro} Grafik bir üçüncü derece polinomun grafiğidir. $f''(x) < 0$ eşitsizliğinin çözüm kümesi hangisidir?`,
        viz,
        right,
        wrong: others(right, [iv(mid, null), iv(p, q), iv(null, p), iv(q, null), `${iv(null, p)} ve ${iv(q, null)}`]),
        sol: ["$f'' < 0$ ise $f$ tümsektir.", `Üçüncü derece polinomun büküm noktası iki ekstremumun tam ortasındadır: $\\frac{${p} + ${par(q)}}{2} = ${mid}$`, `Grafik $${mid}$ noktasının solunda tümsek, sağında çukur.`, `Çözüm kümesi: ${right}`],
        hint: 'Tümseklik, tepe noktasının bulunduğu taraftadır.',
      });
    },
  ],
};

export default [artanAzalan, ekstremum, ikinciTurev, optimizasyon, turevGrafik] satisfies Lesson[];

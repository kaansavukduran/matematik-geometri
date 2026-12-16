// Ortaokul · Kesirler
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, lcm, primeFactors, simp } from '../../core/num';

/** a fraction as a mixed number in lowest terms: 7/4 -> 1\frac{3}{4} */
const mixTex = (n: number, d: number): string => {
  const f = simp(n, d);
  const w = Math.floor(f.n / f.d);
  const rem = f.n - w * f.d;
  if (rem === 0) return String(w);
  return w === 0 ? `\\frac{${rem}}{${f.d}}` : `${w}\\frac{${rem}}{${f.d}}`;
};
/** a fraction as written, without simplifying */
const raw = (n: number, d: number): string => `\\frac{${n}}{${d}}`;

// ---------------------------------------------------------------- Denk kesirler ve sadeleştirme
const denk: Lesson = {
  id: 'ort-denk-kesir',
  goal: 'Bir kesri genişletip sadeleştirebilir, iki kesrin denk olup olmadığını söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir pizzanın yarısını yedin. Bir arkadaşın pizzayı 4 dilime bölüp 2 dilim yedi. Başkası 8 dilime bölüp 4 dilim yedi.\n\nÜçünüz de aynı miktarı yedi. Üç farklı kesir aynı miktarı gösteriyor.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: '1/2' }, { n: 2, d: 4, label: '2/4' }, { n: 4, d: 8, label: '4/8' }] },
    },
    {
      k: 'explain',
      text: 'Aynı miktarı gösteren kesirlere **denk kesirler** denir.\n\nHer parçayı eşit iki parçaya bölersen pay da payda da iki katına çıkar. Buna **genişletme** denir: pay ve payda aynı sayıyla çarpılır.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: '1/2' }, { n: 2, d: 4, label: '2/4' }] },
      rule: 'Genişletme: pay ve payda aynı sayıyla çarpılır. Kesrin değeri değişmez.',
    },
    {
      k: 'explain',
      text: '$\\frac{2}{3}$ kesrini $k$ ile genişlet. Sürgüyü oynat: şerit daha çok parçaya bölünür, boyalı miktar aynı kalır.',
      viz: {
        t: 'dyn',
        param: { label: 'Genişletme sayısı $k$', min: 1, max: 8, value: 3 },
        view: (v) => ({ t: 'frac', items: [{ n: 2, d: 3, label: '2/3' }, { n: 2 * v, d: 3 * v, label: `${2 * v}/${3 * v}`, tone: 'info' }] }),
        caption: (v) => `$\\frac{2}{3} = \\frac{2 \\cdot ${v}}{3 \\cdot ${v}} = \\frac{${2 * v}}{${3 * v}}$`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: '$\\frac{3}{5} = \\frac{\\square}{20}$ ise kutuya hangi sayı gelir?',
      viz: { t: 'frac', items: [{ n: 3, d: 5, label: '3/5' }, { n: 0, d: 20, label: '?/20', tone: 'warn' }] },
      options: ['$18$', '$12$', '$15$', '$8$'],
      answer: 1,
      why: 'Payda $5$\'ten $20$\'ye $4$ ile çarpıldı. Pay da $4$ ile çarpılır: $3 \\cdot 4 = 12$. $18$, paydaya eklenen $15$\'in paya da eklenmesinden çıkar; toplama ile genişletilmez.',
    },
    {
      k: 'explain',
      text: 'Genişletmenin tersi **sadeleştirmedir**: pay ve payda ortak bir bölenle bölünür.\n\n$\\frac{12}{18}$: pay ve paydayı $6$\'ya böl, $\\frac{2}{3}$ olur. Miktar değişmez.',
      viz: { t: 'frac', items: [{ n: 12, d: 18, label: '12/18' }, { n: 2, d: 3, label: '2/3', tone: 'info' }] },
      rule: 'Sadeleştirme: pay ve payda ortak bir sayıya (ortak bölene) bölünür.',
    },
    {
      k: 'example',
      text: '$\\frac{24}{36}$ kesrini en sade hâle getir.',
      viz: {
        t: 'dyn',
        param: { label: 'Bölme adımı', min: 0, max: 3, value: 1 },
        view: (v) => {
          const f = [[24, 36], [12, 18], [6, 9], [2, 3]][v];
          return { t: 'frac', items: [{ n: 24, d: 36, label: '24/36' }, { n: f[0], d: f[1], label: `${f[0]}/${f[1]}`, tone: 'info' }] };
        },
        caption: (v) =>
          [
            'Başlangıç: $\\frac{24}{36}$. Şerit $36$ parçadır.',
            '$2$\'ye böl: $\\frac{12}{18}$. Parçalar iki kat büyüdü; boyalı miktar aynı.',
            'Yine $2$\'ye böl: $\\frac{6}{9}$.',
            '$3$\'e böl: $\\frac{2}{3}$. Daha büyük ortak parça yok: en sade hâl.',
          ][v],
      },
      lines: [
        '$24$ ve $36$ ikisi de $2$\'ye bölünür: $\\frac{12}{18}$',
        '$12$ ve $18$ yine $2$\'ye bölünür: $\\frac{6}{9}$',
        '$6$ ve $9$ ortak $3$\'e bölünür: $\\frac{2}{3}$',
        '$2$ ve $3$\'ün ortak böleni yok. Dur: $\\frac{2}{3}$',
        'Kısa yol: EBOB$(24, 36) = 12$. Tek seferde $12$\'ye böl: $\\frac{2}{3}$',
      ],
    },
    {
      k: 'input',
      text: '$\\frac{45}{60}$ kesrini en sade hâle getir.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Bölenleri'],
        rows: [
          ['$45$', '$1, 3, 5, 9, 15, 45$'],
          ['$60$', '$1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60$'],
        ],
      },
      answer: '3/4',
      lowest: true,
      hints: ['Pay ve paydanın ortak bölenlerinden birini bul.', 'EBOB$(45, 60) = 15$'],
      solution: 'EBOB$(45, 60) = 15$. $45 \\div 15 = 3$, $60 \\div 15 = 4$. Sonuç $\\frac{3}{4}$. Pay ve payda aralarında asal: bu en sade hâldir.',
    },
    {
      k: 'explain',
      text: 'Pay ile payda aralarında asalsa kesir **en sade hâldedir**.\n\nİki kesrin denk olup olmadığını sınamak için **çapraz çarp**: $\\frac{a}{b} = \\frac{c}{d}$ ise $a \\cdot d = b \\cdot c$. Çünkü ortak paydada payları $ad$ ve $bc$ olur.',
      viz: {
        t: 'table',
        head: ['Kesirler', '$a \\cdot d$', '$b \\cdot c$', 'Denk mi?'],
        rows: [
          ['$\\frac{2}{3}$ ve $\\frac{6}{9}$', '$18$', '$18$', { s: 'Evet', tone: 'ok' }],
          ['$\\frac{3}{4}$ ve $\\frac{9}{12}$', '$36$', '$36$', { s: 'Evet', tone: 'ok' }],
          ['$\\frac{1}{2}$ ve $\\frac{2}{3}$', '$3$', '$4$', { s: 'Hayır', tone: 'err' }],
        ],
      },
      rule: '$\\frac{a}{b} = \\frac{c}{d}$ ise $a \\cdot d = b \\cdot c$ (çapraz çarpım eşit).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Pay ve paydaya aynı sayıyı **eklemek** kesri değiştirir.\n\n$\\frac{1}{2}$ kesrine $1$ eklersen $\\frac{2}{3}$ olur. $\\frac{1}{2} \\neq \\frac{2}{3}$. Yalnız **çarpma** veya **bölme** değeri korur.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: '1/2' }, { n: 2, d: 3, label: '2/3', tone: 'warn' }] },
    },
    {
      k: 'quiz',
      text: 'Hangisi $\\frac{2}{5}$ kesrine denktir?',
      viz: { t: 'frac', items: [{ n: 2, d: 5, label: '2/5' }] },
      options: ['$\\frac{4}{12}$', '$\\frac{6}{15}$', '$\\frac{5}{8}$', '$\\frac{4}{7}$'],
      answer: 1,
      why: '$\\frac{2}{5} = \\frac{2 \\cdot 3}{5 \\cdot 3} = \\frac{6}{15}$. $\\frac{4}{7}$, pay ve paydaya $2$ eklenerek çıkar; denk değildir. $\\frac{4}{12} = \\frac{1}{3}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 2000 dolayı',
      who: 'Babilliler',
      text: 'Babilliler $60$ tabanını kullandı. $60$\'ın çok böleni vardır: $2, 3, 4, 5, 6, 10, 12, 15, 20, 30$.\n\nBu yüzden $\\frac{1}{2}$, $\\frac{1}{3}$, $\\frac{1}{4}$, $\\frac{1}{5}$, $\\frac{1}{6}$ gibi kesirler $60$\'lı paydalarla kolay yazılır. Saatin $60$ dakikası bu mirastır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'dyn',
        param: { label: 'Dakika', min: 0, max: 60, step: 5, value: 30 },
        view: (v) => ({ t: 'frac', shape: 'pie', items: [{ n: v / 5, d: 12, label: `${v}/60 saat` }] }),
        caption: (v) => {
          const g = gcd(v, 60);
          if (v === 60) return '$60$ dakika $= \\frac{60}{60} = 1$ saat: bütün daire doldu.';
          return v === 0 ? '$0$ dakika: hiç dilim boyanmadı.' : `$${v}$ dakika $= \\frac{${v}}{60} = \\frac{${v / g}}{${60 / g}}$ saat. Her dilim $5$ dakikadır.`;
        },
        play: true,
      },
      text: '- Saat: $30$ dakika $= \\frac{30}{60} = \\frac{1}{2}$ saat.\n- Yemek tarifi: $\\frac{2}{4}$ bardak ile $\\frac{1}{2}$ bardak aynıdır.\n- Yüzde: $\\frac{1}{4} = \\frac{25}{100}$. Yüzdeler paydası $100$ olan denk kesirlerdir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Genişletme: pay ve payda aynı sayıyla **çarpılır**.\n- Sadeleştirme: pay ve payda aynı sayıya **bölünür**.\n- Denk kesirlerin değeri aynıdır; çapraz çarpımları eşittir.\n\nKarıştırma: toplama ile genişletme olmaz.',
    },
  ],
  gens: [
    // expand to a given denominator or numerator
    (r, lv) => {
      const b = r.int(2, lv === 1 ? 6 : 9);
      const a = r.int(1, b - 1);
      const k = r.int(2, lv === 1 ? 5 : lv === 2 ? 9 : 12);
      if (lv === 3) {
        const c = a * k;
        return numQ({
          text: `$\\frac{${a}}{${b}} = \\frac{${c}}{\\square}$ ise kutuya hangi sayı gelir?`,
          ans: b * k,
          wrong: [b + (c - a), c, b * (k - 1), b + k],
          sol: [`Pay $${a}$'den $${c}$'ye $${k}$ ile çarpıldı: $${c} \\div ${a} = ${k}$`, `Payda da $${k}$ ile çarpılır: $${b} \\cdot ${k} = ${b * k}$`],
        });
      }
      const D = b * k;
      return numQ({
        text: `$\\frac{${a}}{${b}} = \\frac{\\square}{${D}}$ ise kutuya hangi sayı gelir?`,
        ans: a * k,
        wrong: [a + (D - b), D, a * (k + 1), a + k],
        sol: [`Payda $${b}$'den $${D}$'ye $${k}$ ile çarpıldı: $${D} \\div ${b} = ${k}$`, `Pay da $${k}$ ile çarpılır: $${a} \\cdot ${k} = ${a * k}$`],
      });
    },
    // simplify
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        const n = lv === 1 ? r.int(8, 9) : lv === 2 ? r.int(10, 13) : r.int(11, 17);
        const m = r.int(1, n - 1);
        if (gcd(m, n) !== 1 || m === 1 && lv > 1) continue;
        const g = lv === 1 ? r.pick([2, 3, 4, 5]) : lv === 2 ? r.pick([4, 6, 8, 9, 10]) : r.pick([6, 12, 15, 18, 24]);
        const p = primeFactors(g)[0];
        const wrong: [number, number][] = [
          [n, m],
          [m * g, n],
          [m, n * g],
        ];
        if (p !== g) wrong.unshift([(m * g) / p, (n * g) / p]);
        return fracQ({
          text: `$\\frac{${m * g}}{${n * g}}$ kesrini en sade hâle getir.`,
          ans: [m, n],
          wrong,
          sol: [`EBOB$(${m * g}, ${n * g}) = ${g}$`, `Pay: $${m * g} \\div ${g} = ${m}$`, `Payda: $${n * g} \\div ${g} = ${n}$`, `En sade hâl: $${fr(m, n)}$`],
        });
      }
      throw new Error('no question found');
    },
    // which fraction is not equivalent
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        const q = r.int(lv === 1 ? 3 : 4, lv === 1 ? 7 : 11);
        const p = r.int(1, q - 1);
        if (gcd(p, q) !== 1) continue;
        const ks = r.shuffle(lv === 1 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const k0 = r.pick(lv === 1 ? [2, 3, 4] : [3, 4, 5, 6]);
        const t = r.int(1, 3);
        const trap: [number, number] = [p * k0 + t, q * k0 + t];
        const show = (x: [number, number]) => `$${raw(x[0], x[1])}$`;
        return mcq({
          text: `Aşağıdaki kesirlerden hangisi $\\frac{${p}}{${q}}$ kesrine **denk değildir**?`,
          right: show(trap),
          wrong: ks.map((k) => show([p * k, q * k])),
          sol: [`Denk kesirler, pay ve paydayı aynı sayıyla çarparak bulunur.`, `Diğer dört şık $\\frac{${p}}{${q}}$ kesrinin genişletilmişidir.`, `$\\frac{${trap[0]}}{${trap[1]}}$ ise pay ve paydaya $${t}$ eklenerek yazılmış; denk değildir.`, `Çapraz çarpım: $${p} \\cdot ${trap[1]} = ${p * trap[1]}$, $${q} \\cdot ${trap[0]} = ${q * trap[0]}$. Eşit değil.`],
        });
      }
      throw new Error('no question found');
    },
  ],
};

// ---------------------------------------------------------------- Basit, bileşik, tam sayılı
const turler: Lesson = {
  id: 'ort-kesir-turleri',
  goal: 'Basit, bileşik ve tam sayılı kesri ayırt edebilir, birbirine çevirebilir ve sayı doğrusunda gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir bütün pizza ve üstüne $\\frac{3}{4}$ pizza daha var. Kaç pizza eder?\n\n"Bir bütün ve dörtte üç" diyebilirsin. Çeyrek dilimlerle sayarsan "dörtte yedi" de dersin. İki söz aynı miktardır.',
      viz: { t: 'frac', items: [{ n: 4, d: 4, label: '1' }, { n: 3, d: 4, label: '3/4' }] },
    },
    {
      k: 'explain',
      text: 'Payı paydadan küçük kesir **basit kesirdir**: $\\frac{3}{4}$.\n\nPayı paydadan büyük veya ona eşit kesir **bileşik kesirdir**: $\\frac{7}{4}$, $\\frac{4}{4}$.\n\nBir tam sayı ile basit kesrin birlikte yazılışı **tam sayılı kesirdir**: $1\\frac{3}{4}$.',
      viz: {
        t: 'table',
        head: ['Tür', 'Örnek', 'Değeri'],
        rows: [
          ['Basit', '$\\frac{3}{4}$', '$1$\'den küçük'],
          ['Bileşik', '$\\frac{7}{4}$', '$1$\'e eşit veya büyük'],
          ['Tam sayılı', '$1\\frac{3}{4}$', '$1$ ile $\\frac{3}{4}$\'ün toplamı'],
        ],
      },
      rule: 'Basit kesirde pay < payda; bileşik kesirde pay ≥ payda. Tam sayılı kesir = tam sayı + basit kesir.',
    },
    {
      k: 'explain',
      text: 'Bileşik kesri tam sayılıya çevir: payı paydaya böl.\n\n$\\frac{7}{4}$: $7 = 4 \\cdot 1 + 3$. Bölüm $1$ tam sayı, kalan $3$ yeni pay, payda aynı: $1\\frac{3}{4}$.\n\n$4$ çeyrek bir bütün eder; geriye $3$ çeyrek kalır.',
      viz: { t: 'frac', items: [{ n: 4, d: 4 }, { n: 3, d: 4, tone: 'info' }] },
      rule: 'Bileşik → tam sayılı: pay ÷ payda. Bölüm tam kısım, kalan yeni pay olur; payda aynı kalır.',
    },
    {
      k: 'quiz',
      text: '$\\frac{11}{3}$ bileşik kesri hangi tam sayılı kesre eşittir?',
      viz: { t: 'dots', groups: [11], perRow: 11, labels: ['11 tane üçte bir'], tones: ['acc'] },
      options: ['$3\\frac{1}{3}$', '$3\\frac{2}{3}$', '$2\\frac{2}{3}$', '$4\\frac{2}{3}$'],
      answer: 1,
      why: '$11 \\div 3$: bölüm $3$, kalan $2$. Sonuç $3\\frac{2}{3}$. Kontrol: $3 \\cdot 3 + 2 = 11$.',
    },
    {
      k: 'explain',
      text: 'Tam sayılıyı bileşiğe çevir: tam kısmı paydayla çarp, payı ekle.\n\n$2\\frac{3}{5}$: her bütün $5$ beşte eder. $2 \\cdot 5 + 3 = 13$. Sonuç $\\frac{13}{5}$.',
      viz: {
        t: 'dyn',
        param: { label: 'Sayılan beşte', min: 1, max: 13, value: 13 },
        view: (v) => ({
          t: 'frac',
          items: [0, 1, 2].map((i) => {
            const n = Math.min(5, Math.max(0, v - 5 * i));
            return { n, d: 5, label: `${n}/5`, tone: (i < 2 ? 'acc' : 'info') as 'acc' | 'info' };
          }),
        }),
        caption: (v) => (v === 13 ? '$13$ tane beşte bir $= 2\\frac{3}{5}$. Bileşik hâli $\\frac{13}{5}$.' : `$${v}$ tane beşte bir boyandı: $\\frac{${v}}{5}$.`),
        play: true,
      },
      rule: 'Tam sayılı → bileşik: yeni pay = tam kısım · payda + pay. Payda aynı kalır.',
    },
    {
      k: 'example',
      text: '$3\\frac{2}{7}$ kesrini bileşik kesre çevir, sonra geri çevirerek kontrol et.',
      viz: { t: 'frac', items: [{ n: 23, d: 7, label: '3 2/7' }] },
      lines: [
        'Tam kısım $3$, pay $2$, payda $7$.',
        'Yeni pay: $3 \\cdot 7 + 2 = 21 + 2 = 23$',
        'Bileşik kesir: $\\frac{23}{7}$',
        'Kontrol: $23 \\div 7$ işleminde bölüm $3$, kalan $2$.',
        'Geri dönüş: $3\\frac{2}{7}$. Doğru.',
      ],
    },
    {
      k: 'input',
      text: '$4\\frac{3}{5}$ kesrini bileşik kesre çevir. Sonucu "pay/payda" biçiminde yaz.',
      viz: { t: 'frac', items: [{ n: 23, d: 5, label: '4 3/5' }] },
      answer: '23/5',
      hints: ['Tam kısmı paydayla çarp.', '$4 \\cdot 5 = 20$. Sonra payı ekle.'],
      solution: '$4 \\cdot 5 + 3 = 23$. Bileşik kesir $\\frac{23}{5}$.',
    },
    {
      k: 'explain',
      text: 'Sayı doğrusunda iki bütün arası paydadaki sayı kadar eşit parçaya bölünür. Sürgüyle payı değiştir: pay $4$\'ü geçince kesir $1$\'in sağına geçer.',
      viz: {
        t: 'dyn',
        param: { label: 'Pay', min: 1, max: 12, value: 7 },
        play: true,
        view: (v) => ({ t: 'numline', min: 0, max: 3, step: 0.25, labelEvery: 4, marks: [{ x: v / 4, label: `${v}/4`, tone: 'warn' }] }),
        caption: (v) => {
          const w = Math.floor(v / 4);
          const rem = v % 4;
          if (rem === 0) return `$\\frac{${v}}{4} = ${w}$: tam sayıdır (bileşik kesir).`;
          if (w === 0) return `$\\frac{${v}}{4}$ basit kesirdir; $0$ ile $1$ arasındadır.`;
          return `$\\frac{${v}}{4} = ${w}\\frac{${rem}}{4}$: $${w}$ ile $${w + 1}$ arasındadır.`;
        },
      },
      rule: 'Bileşik kesir $1$\'e eşit veya $1$\'den büyüktür; sayı doğrusunda $1$\'in sağındadır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$2\\frac{3}{5}$ yazılışında tam sayı ile kesir **toplanır**: $2 + \\frac{3}{5}$. Çarpma değildir.\n\nYanlış çevirmeler: $2 + 3 = 5$ pay yapmak veya $2 \\cdot 3 + 5$ yazmak. Doğrusu $2 \\cdot 5 + 3 = 13$.',
      viz: {
        t: 'table',
        head: ['Çevirme', 'Sonuç', ''],
        rows: [
          ['$2 + 3$', '$\\frac{5}{5} = 1$', { s: 'Yanlış', tone: 'err' }],
          ['$2 \\cdot 3 + 5$', '$\\frac{11}{5}$', { s: 'Yanlış', tone: 'err' }],
          ['$2 \\cdot 5 + 3$', '$\\frac{13}{5}$', { s: 'Doğru', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi $2$\'den büyüktür?',
      viz: { t: 'numline', min: 0, max: 3, marks: [{ x: 2, label: '2', tone: 'warn' }], ranges: [{ from: 2, openFrom: true, tone: 'warn' }] },
      options: ['$\\frac{7}{4}$', '$\\frac{5}{3}$', '$\\frac{9}{4}$', '$\\frac{11}{6}$'],
      answer: 2,
      why: '$\\frac{9}{4} = 2\\frac{1}{4}$. Diğerleri: $\\frac{7}{4} = 1\\frac{3}{4}$, $\\frac{5}{3} = 1\\frac{2}{3}$, $\\frac{11}{6} = 1\\frac{5}{6}$. Hepsi $2$\'den küçük.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1202',
      who: 'Fibonacci (Pisalı Leonardo)',
      text: 'Hint matematikçileri pay ile paydayı alt alta yazardı. Arap matematikçiler araya kesir çizgisini koydu.\n\nPisalı Leonardo (Fibonacci), 1202\'de yazdığı Liber Abaci kitabıyla bu yazılışı ve Hint-Arap rakamlarını Avrupa\'ya taşıdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'frac', shape: 'pie', items: [{ n: 7, d: 4, label: '1 3/4 saat' }] },
      text: '- Tarif: $1\\frac{1}{2}$ bardak un.\n- Kumaş ve boru ölçüsü: $2\\frac{3}{4}$ metre, $\\frac{3}{4}$ inç.\n- Süre: bir film $1\\frac{3}{4}$ saat sürer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Basit: pay < payda. Bileşik: pay ≥ payda. Tam sayılı: tam sayı + basit kesir.\n- Bileşik → tam sayılı: böl.\n- Tam sayılı → bileşik: çarp ve ekle.\n\nKarıştırma: $2\\frac{3}{5}$ içinde çarpma işareti yoktur, toplama vardır.',
    },
  ],
  gens: [
    // improper -> mixed
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        const d = r.int(3, lv === 1 ? 8 : lv === 2 ? 12 : 25);
        const w = r.int(1, lv === 1 ? 4 : lv === 2 ? 9 : 14);
        const rem = r.int(1, d - 1);
        if (gcd(rem, d) !== 1) continue;
        const n = w * d + rem;
        const mx = (a: number, b: number, c: number) => `$${a}\\frac{${b}}{${c}}$`;
        const right = mx(w, rem, d);
        const wrong = [...new Set([mx(w + 1, rem, d), mx(w, d - rem, d), mx(w > 1 ? w - 1 : w + 2, rem, d), mx(w, rem, d + 1), mx(w + 2, rem, d)])].filter((x) => x !== right);
        return mcq({
          text: `$\\frac{${n}}{${d}}$ bileşik kesrini tam sayılı kesre çevir.`,
          right,
          wrong,
          sol: [`Payı paydaya böl: $${n} \\div ${d}$`, `Bölüm $${w}$, kalan $${rem}$.`, `Tam kısım $${w}$, yeni pay $${rem}$, payda $${d}$.`, `Sonuç: $${w}\\frac{${rem}}{${d}}$`],
        });
      }
      throw new Error('no question found');
    },
    // mixed -> improper
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        const d = r.int(3, lv === 1 ? 6 : lv === 2 ? 12 : 25);
        const w = r.int(1, lv === 1 ? 3 : lv === 2 ? 9 : 14);
        const rem = r.int(1, d - 1);
        if (gcd(rem, d) !== 1) continue;
        return fracQ({
          text: `$${w}\\frac{${rem}}{${d}}$ kesrini bileşik kesre çevir.`,
          ans: [w * d + rem, d],
          wrong: [
            [w + rem, d],
            [w * rem + d, d],
            [w * d, d],
            [rem * d + w, d],
          ],
          sol: [`Tam kısmı paydayla çarp: $${w} \\cdot ${d} = ${w * d}$`, `Payı ekle: $${w * d} + ${rem} = ${w * d + rem}$`, `Payda aynı kalır: $\\frac{${w * d + rem}}{${d}}$`],
        });
      }
      throw new Error('no question found');
    },
    // the largest number
    (r, lv) => {
      for (let tries = 0; tries < 500; tries++) {
        const items: { n: number; d: number; t: string; v: number }[] = [];
        for (let i = 0; i < 5; i++) {
          const d = r.int(2, lv === 1 ? 5 : lv === 2 ? 8 : 12);
          if (r.bool()) {
            const n = r.int(d + 1, d * (lv === 1 ? 2 : 3));
            items.push({ n, d, t: `$\\frac{${n}}{${d}}$`, v: n / d });
          } else {
            const w = r.int(1, lv === 1 ? 2 : 3);
            const rem = r.int(1, d - 1);
            items.push({ n: w * d + rem, d, t: `$${w}\\frac{${rem}}{${d}}$`, v: w + rem / d });
          }
        }
        const vs = items.map((x) => x.v).sort((a, b) => b - a);
        if (vs.some((v, i) => i > 0 && vs[i - 1] - v < 1e-9)) continue;
        const best = items.reduce((a, b) => (b.v > a.v ? b : a));
        return mcq({
          text: 'Aşağıdaki sayılardan hangisi **en büyüktür**?',
          right: best.t,
          wrong: items.filter((x) => x !== best).map((x) => x.t),
          sol: ['Hepsini tam sayılı kesre çevir ve tam kısımlara bak.', ...items.map((x) => `$${raw(x.n, x.d)} = ${mixTex(x.n, x.d)}$`).slice(0, 5), `En büyük: ${best.t}`],
        });
      }
      throw new Error('no question found');
    },
  ],
};

// ---------------------------------------------------------------- Toplama ve çıkarma
const toplama: Lesson = {
  id: 'ort-kesir-toplama',
  goal: 'Paydaları farklı kesirleri toplayıp çıkarabilir, tam sayılı kesirlerle işlem yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir pizzanın yarısını ve başka bir pizzanın üçte birini yedin. Toplam ne kadar?\n\nİki dilim farklı büyüklükte. Elmayı armutla toplayamazsın; önce parçaları aynı boyuta getirmelisin.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: '1/2' }, { n: 1, d: 3, label: '1/3', tone: 'info' }] },
    },
    {
      k: 'explain',
      text: 'Paydaları eşitle: $2$ ve $3$ için ortak payda $6$ (EKOK). $\\frac{1}{2} = \\frac{3}{6}$ ve $\\frac{1}{3} = \\frac{2}{6}$.\n\nParçalar aynı boyutta olunca payları topla, paydayı aynen yaz: $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$.',
      viz: { t: 'frac', items: [{ n: 3, d: 6, label: '3/6' }, { n: 2, d: 6, label: '2/6', tone: 'info' }, { n: 5, d: 6, label: '5/6', tone: 'ok' }] },
      rule: 'Önce paydaları EKOK\'ta eşitle, sonra payları topla; paydayı aynen yaz.',
    },
    {
      k: 'example',
      text: '$\\frac{3}{4} + \\frac{5}{6}$ işlemini yap.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 1, max: 3, value: 1 },
        view: (v) =>
          v === 1
            ? { t: 'frac', items: [{ n: 3, d: 4, label: '3/4' }, { n: 5, d: 6, label: '5/6', tone: 'info' }] }
            : v === 2
              ? { t: 'frac', items: [{ n: 9, d: 12, label: '9/12' }, { n: 10, d: 12, label: '10/12', tone: 'info' }] }
              : { t: 'numline', min: 0, max: 2, step: 1 / 12, labelEvery: 12, jumps: [{ from: 0, to: 9 / 12, label: '9/12' }, { from: 9 / 12, to: 19 / 12, label: '10/12', tone: 'info' }], marks: [{ x: 19 / 12, label: '19/12', tone: 'ok' }] },
        caption: (v) =>
          [
            'Parçalar farklı boyda: çeyrekler ve altıda birler.',
            'İkisini de $12$ parçaya böl: $\\frac{9}{12}$ ve $\\frac{10}{12}$.',
            'Art arda koy: $\\frac{19}{12} = 1\\frac{7}{12}$. $1$\'i geçti.',
          ][v - 1],
      },
      lines: [
        'EKOK$(4, 6) = 12$. Ortak payda $12$.',
        '$\\frac{3}{4} = \\frac{3 \\cdot 3}{4 \\cdot 3} = \\frac{9}{12}$',
        '$\\frac{5}{6} = \\frac{5 \\cdot 2}{6 \\cdot 2} = \\frac{10}{12}$',
        'Payları topla: $\\frac{9 + 10}{12} = \\frac{19}{12}$',
        'Sade mi? $19$ asal; sadeleşmez. Tam sayılı: $1\\frac{7}{12}$',
      ],
    },
    {
      k: 'quiz',
      text: '$\\frac{2}{3} + \\frac{1}{6}$ işleminin sonucu kaçtır?',
      viz: { t: 'frac', items: [{ n: 2, d: 3, label: '2/3' }, { n: 1, d: 6, label: '1/6', tone: 'info' }] },
      options: ['$\\frac{3}{9}$', '$\\frac{3}{6}$', '$\\frac{5}{6}$', '$\\frac{1}{2}$'],
      answer: 2,
      why: 'Ortak payda $6$: $\\frac{2}{3} = \\frac{4}{6}$. $\\frac{4}{6} + \\frac{1}{6} = \\frac{5}{6}$. $\\frac{3}{9}$, payları ve paydaları ayrı ayrı toplamaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Çıkarma da aynıdır: önce paydaları eşitle, sonra payları çıkar.\n\n$\\frac{5}{6} - \\frac{1}{4}$: EKOK$(6, 4) = 12$. $\\frac{10}{12} - \\frac{3}{12} = \\frac{7}{12}$.',
      viz: {
        t: 'dyn',
        param: { label: 'Payda (parça sayısı)', min: 1, max: 12, value: 12 },
        view: (v) => ({ t: 'numline', min: 0, max: 1, step: 1 / v, labelEvery: v, marks: [{ x: 1 / 4, label: '1/4', tone: 'warn' }, { x: 5 / 6, label: '5/6' }] }),
        caption: (v) => {
          const a = v % 6 === 0;
          const b = v % 4 === 0;
          if (a && b) return `Payda $${v}$: iki nokta da çentikte. $\\frac{5}{6} = \\frac{${(5 * v) / 6}}{${v}}$, $\\frac{1}{4} = \\frac{${v / 4}}{${v}}$. Fark $\\frac{${(5 * v) / 6 - v / 4}}{${v}}$.`;
          if (a) return `Payda $${v}$: $\\frac{5}{6}$ çentikte, $\\frac{1}{4}$ değil.`;
          if (b) return `Payda $${v}$: $\\frac{1}{4}$ çentikte, $\\frac{5}{6}$ değil.`;
          return `Payda $${v}$: iki nokta da çentiğe denk gelmiyor.`;
        },
        play: true,
      },
      rule: 'Çıkarma: paydaları eşitle, payları çıkar, paydayı aynen yaz.',
    },
    {
      k: 'explain',
      text: 'Tam sayılı kesirleri toplarken tam kısımları ve kesir kısımlarını ayrı topla.\n\n$1\\frac{3}{4} + 2\\frac{1}{2}$: tam kısımlar $1 + 2 = 3$. Kesirler $\\frac{3}{4} + \\frac{2}{4} = \\frac{5}{4} = 1\\frac{1}{4}$. Toplam $3 + 1\\frac{1}{4} = 4\\frac{1}{4}$.',
      viz: { t: 'numline', min: 0, max: 5, step: 0.25, labelEvery: 4, jumps: [{ from: 0, to: 1.75, label: '1 3/4' }, { from: 1.75, to: 4.25, label: '+2 1/2', tone: 'info' }], marks: [{ x: 4.25, label: '4 1/4', tone: 'ok' }] },
      rule: 'Tam sayılı toplama: tam kısımları ve kesir kısımlarını ayrı topla; kesir $1$\'i geçerse tam kısma ekle.',
    },
    {
      k: 'example',
      text: '$4\\frac{1}{6} - 1\\frac{2}{3}$ işlemini yap. ($\\frac{1}{6}$, $\\frac{2}{3}$\'ten küçük olduğu için bileşiğe çevir.)',
      viz: { t: 'numline', min: 0, max: 5, step: 1 / 6, labelEvery: 6, jumps: [{ from: 25 / 6, to: 15 / 6, label: '−1 2/3', tone: 'warn' }], marks: [{ x: 25 / 6, label: '4 1/6' }, { x: 15 / 6, label: '2 1/2', tone: 'ok' }] },
      lines: [
        'Bileşik kesre çevir: $4\\frac{1}{6} = \\frac{25}{6}$ ve $1\\frac{2}{3} = \\frac{5}{3}$',
        'Ortak payda $6$: $\\frac{5}{3} = \\frac{10}{6}$',
        'Çıkar: $\\frac{25}{6} - \\frac{10}{6} = \\frac{15}{6}$',
        'Sadeleştir: $\\frac{15}{6} = \\frac{5}{2}$',
        'Tam sayılı: $2\\frac{1}{2}$',
      ],
    },
    {
      k: 'input',
      text: '$3\\frac{1}{2} + 2\\frac{3}{4}$ işleminin sonucunu bileşik kesir olarak yaz.',
      viz: { t: 'numline', min: 0, max: 4, step: 0.25, labelEvery: 4, marks: [{ x: 2.75, label: '2 3/4', tone: 'info' }, { x: 3.5, label: '3 1/2' }] },
      answer: '25/4',
      hints: ['İkisini de bileşik kesre çevir.', '$\\frac{7}{2} + \\frac{11}{4}$. Ortak payda $4$.'],
      solution: '$\\frac{7}{2} = \\frac{14}{4}$. $\\frac{14}{4} + \\frac{11}{4} = \\frac{25}{4}$. Tam sayılı hâli $6\\frac{1}{4}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: '1/2' }, { n: 1, d: 3, label: '1/3', tone: 'info' }, { n: 2, d: 5, label: '2/5 ✗', tone: 'err' }, { n: 5, d: 6, label: '5/6 ✓', tone: 'ok' }] },
      text: '$\\frac{1}{2} + \\frac{1}{3} = \\frac{2}{5}$ **yanlıştır**. Pay ile payı, payda ile paydayı toplayamazsın.\n\nKontrol: $\\frac{2}{5}$, $\\frac{1}{2}$\'den küçüktür. İki sayıyı toplayınca sonuç onlardan küçük olamaz. Doğrusu $\\frac{5}{6}$.',
    },
    {
      k: 'quiz',
      text: '$\\frac{5}{6} - \\frac{1}{3}$ işleminin sonucu kaçtır?',
      viz: { t: 'frac', items: [{ n: 5, d: 6, label: '5/6' }, { n: 1, d: 3, label: '1/3', tone: 'warn' }] },
      options: ['$\\frac{4}{3}$', '$\\frac{1}{2}$', '$\\frac{1}{3}$', '$\\frac{2}{3}$'],
      answer: 1,
      why: '$\\frac{1}{3} = \\frac{2}{6}$. $\\frac{5}{6} - \\frac{2}{6} = \\frac{3}{6} = \\frac{1}{2}$. $\\frac{4}{3}$, payları ve paydaları ayrı çıkarmaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes',
      viz: { t: 'frac', items: [{ n: 3, d: 4, label: '3/4' }, { n: 1, d: 2, label: '1/2', tone: 'info' }, { n: 1, d: 4, label: '1/4', tone: 'vio' }] },
      text: 'Ahmes adlı kâtip, 84 problem içeren bir papirüs yazdı: ekmek paylaştırma, tarla alanı, ambar hacmi.\n\nMısırlılar kesirleri payı 1 olan kesirlerin toplamı olarak yazardı: $\\frac{3}{4} = \\frac{1}{2} + \\frac{1}{4}$.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Tarif: $\\frac{1}{2}$ bardak şeker ile $\\frac{3}{4}$ bardak un toplam kaç bardak eder?\n- Müzik: bir $4/4$\'lük ölçüde $\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{4}$ nota süresi bir ölçüyü doldurur.\n- Zaman: $\\frac{1}{3}$ saat ile $\\frac{1}{4}$ saati toplamak.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Paydaları EKOK\'ta eşitle.\n- Payları topla veya çıkar; paydayı aynen yaz.\n- Sonucu sadeleştir; gerekirse tam sayılıya çevir.\n\nKarıştırma: paydalar toplanmaz. Eşitlenir.',
    },
  ],
  gens: [
    // add and subtract fractions
    (r, lv) => {
      for (let tries = 0; tries < 500; tries++) {
        const count = lv === 3 ? 3 : 2;
        const ds: number[] = [];
        if (lv === 1) {
          const d1 = r.int(2, 6);
          ds.push(d1, d1 * r.int(2, 3));
        } else {
          for (let i = 0; i < count; i++) ds.push(r.int(2, lv === 2 ? 9 : 12));
          if (lv === 2 && (ds[1] % ds[0] === 0 || ds[0] === ds[1])) continue;
          if (lv === 3 && new Set(ds).size < 3) continue;
        }
        const ns = ds.map((d) => r.int(1, d - 1));
        const signs = ds.map((_, i) => (i === 0 ? 1 : r.bool() ? 1 : -1));
        const L = ds.reduce((a, b) => lcm(a, b));
        const parts = ds.map((d, i) => (signs[i] * ns[i] * L) / d);
        const N = parts.reduce((a, b) => a + b, 0);
        if (N <= 0 || L > 72) continue;
        const expr = ds.map((d, i) => (i === 0 ? '' : signs[i] > 0 ? ' + ' : ' - ') + raw(ns[i], d)).join('');
        const naiveN = ns.reduce((a, n, i) => a + signs[i] * n, 0);
        const naiveD = ds.reduce((a, b) => a + b, 0);
        if (naiveN <= 0) continue;
        return fracQ({
          text: `$${expr}$ işleminin sonucu kaçtır?`,
          ans: [N, L],
          wrong: [
            [naiveN, naiveD],
            [naiveN, L],
            [N, L * 2],
          ],
          sol: [`Ortak payda: EKOK$(${ds.join(', ')}) = ${L}$`, ...ds.map((d, i) => `$${raw(ns[i], d)} = ${raw((ns[i] * L) / d, L)}$`), `Payları işle: $${parts.map((p, i) => (i === 0 ? String(p) : p < 0 ? ` - ${-p}` : ` + ${p}`)).join('')} = ${N}$`, `Sonuç: $${raw(N, L)}$ (sade hâli $${fr(N, L)}$)`],
        });
      }
      throw new Error('no question found');
    },
    // mixed numbers
    (r, lv) => {
      for (let tries = 0; tries < 500; tries++) {
        const b = r.int(2, lv === 1 ? 4 : 6);
        const d = lv === 1 ? b : r.int(2, 6);
        const a = r.int(1, b - 1);
        const c = r.int(1, d - 1);
        const w1 = r.int(2, 6);
        const w2 = r.int(1, w1 - 1);
        const sub = lv === 3;
        const f1 = a / b;
        const f2 = c / d;
        if (lv === 1 && f1 + f2 >= 1) continue;
        if (lv === 2 && (f1 + f2 < 1 || b === d)) continue;
        if (sub && (f1 >= f2 || b === d)) continue;
        const n1 = w1 * b + a;
        const n2 = w2 * d + c;
        const L = lcm(b, d);
        const N = sub ? (n1 * L) / b - (n2 * L) / d : (n1 * L) / b + (n2 * L) / d;
        if (N <= 0) continue;
        const right = `$${mixTex(N, L)}$`;
        const cand: [number, number][] = sub
          ? [
              [(w1 - w2) * (b + d) + (c + a), b + d],
              [(w1 - w2) * L + Math.abs((c * L) / d - (a * L) / b), L],
              [N + L, L],
              [N - L, L],
              [N + 1, L],
            ]
          : [
              [(w1 + w2) * (b + d) + a + c, b + d],
              [N - L, L],
              [N + L, L],
              [N + 1, L],
              [N + 2, L],
            ];
        const wrong = [...new Set(cand.filter(([n]) => n > 0).map(([n, dd]) => `$${mixTex(n, dd)}$`))].filter((x) => x !== right);
        return mcq({
          text: `$${w1}\\frac{${a}}{${b}} ${sub ? '-' : '+'} ${w2}\\frac{${c}}{${d}}$ işleminin sonucu kaçtır?`,
          right,
          wrong,
          sol: [`Bileşik kesre çevir: $\\frac{${n1}}{${b}}$ ve $\\frac{${n2}}{${d}}$`, `Ortak payda $${L}$: $\\frac{${(n1 * L) / b}}{${L}}$ ve $\\frac{${(n2 * L) / d}}{${L}}$`, `${sub ? 'Çıkar' : 'Topla'}: $\\frac{${N}}{${L}}$`, `Sade ve tam sayılı: $${mixTex(N, L)}$`],
        });
      }
      throw new Error('no question found');
    },
    // what is left
    (r, lv) => {
      const names = ['Ali', 'Ece', 'Can', 'Elif'];
      for (let tries = 0; tries < 800; tries++) {
        const count = lv === 3 ? 3 : 2;
        const ds = Array.from({ length: count }, () => r.int(lv === 1 ? 3 : 3, lv === 1 ? 6 : lv === 2 ? 9 : 12));
        if (new Set(ds).size < count) continue;
        const ns = ds.map((d) => r.int(1, d - 1));
        const L = ds.reduce((a, b) => lcm(a, b));
        const used = ds.reduce((s, d, i) => s + (ns[i] * L) / d, 0);
        if (used >= L || L > 72 || gcd(L - used, L) === L) continue;
        const left = L - used;
        const list = ds.map((d, i) => `$${raw(ns[i], d)}$`);
        const days = ['ilk gün', 'ikinci gün', 'üçüncü gün'];
        const parts = list.map((t, i) => `${t} kadarını ${days[i]}`);
        const who = r.pick(names);
        return fracQ({
          text: `${who} bir kitabın ${parts.length === 2 ? parts.join(', ') : `${parts[0]}, ${parts[1]}, ${parts[2]}`} okuyor. Kitabın okunmayan kısmı kitabın kaçıdır?`,
          ans: [left, L],
          wrong: [[used, L], [left, L * 2], [L - used + 1, L]],
          sol: [`Ortak payda $${L}$: ${ds.map((d, i) => `$${raw((ns[i] * L) / d, L)}$`).join(', ')}`, `Okunan: $${raw(used, L)}$`, `Kalan: $1 - ${raw(used, L)} = ${raw(left, L)}$`, `Sade hâli: $${fr(left, L)}$`],
        });
      }
      throw new Error('no question found');
    },
  ],
};

// ---------------------------------------------------------------- Çarpma
const carpma: Lesson = {
  id: 'ort-kesir-carpma',
  goal: 'İki kesri çarpabilir, çarpmadan önce sadeleştirebilir ve tam sayılı kesirleri çarpabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Elinde yarım pizza var. Bunun yarısını arkadaşına veriyorsun. Arkadaşın pizzanın ne kadarını alır?\n\n"Yarının yarısı" bir çeyrektir. "...\'nin ...\'si" ifadesi **çarpma** demektir: $\\frac{1}{2} \\cdot \\frac{1}{2} = \\frac{1}{4}$.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: '1/2' }, { n: 1, d: 4, label: '1/4', tone: 'info' }] },
    },
    {
      k: 'explain',
      text: 'Bir kesri tam sayıyla çarpmak, o kesri tekrar tekrar toplamaktır.\n\n$3 \\cdot \\frac{1}{4}$: üç tane çeyrek, yani $\\frac{3}{4}$. $12$\'nin $\\frac{3}{4}$\'ü: $12 \\cdot \\frac{3}{4} = \\frac{36}{4} = 9$.',
      viz: {
        t: 'dyn',
        param: { label: 'Çeyrek sayısı $c$', min: 1, max: 8, value: 3 },
        view: (v) => ({ t: 'frac', items: [0, 1].map((i) => ({ n: Math.min(4, Math.max(0, v - 4 * i)), d: 4, label: '' })) }),
        caption: (v) => `$${v}$ tane çeyrek: $${v} \\cdot \\frac{1}{4} = \\frac{${v}}{4}${v % 4 === 0 ? ` = ${v / 4}` : ''}$.`,
        play: true,
      },
      rule: 'Tam sayı ile kesir çarpılırken sayı paya çarpılır: $c \\cdot \\frac{a}{b} = \\frac{c \\cdot a}{b}$.',
    },
    {
      k: 'explain',
      text: '$\\frac{2}{3}$\'ün $\\frac{3}{4}$\'ü: $4 \\times 3$ kareli bütün. $\\frac{3}{4}$ için $3$ sütun, $\\frac{2}{3}$ için $2$ satır al. Kesişim $3 \\cdot 2 = 6$ kare; bütün $12$ kare.\n\nSürgüyle sütun sayısını değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Sütun sayısı', min: 1, max: 4, value: 3 },
        view: (v) => ({
          t: 'grid',
          w: 4,
          h: 3,
          rects: [
            { x: 0, y: 0, w: v, h: 3, tone: 'info' },
            { x: 0, y: 0, w: 4, h: 2, tone: 'warn' },
            { x: 0, y: 0, w: v, h: 2, tone: 'ok', label: String(2 * v) },
          ],
        }),
        caption: (v) => `$\\frac{2}{3} \\cdot \\frac{${v}}{4} = \\frac{2 \\cdot ${v}}{3 \\cdot 4} = \\frac{${2 * v}}{12}$`,
      },
      rule: '$\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{a \\cdot c}{b \\cdot d}$: pay çarpı pay, payda çarpı payda.',
    },
    {
      k: 'quiz',
      text: '$\\frac{2}{5} \\cdot \\frac{3}{7}$ işleminin sonucu kaçtır?',
      viz: { t: 'frac', items: [{ n: 2, d: 5, label: '2/5' }, { n: 3, d: 7, label: '3/7', tone: 'info' }] },
      options: ['$\\frac{5}{12}$', '$\\frac{6}{35}$', '$\\frac{6}{12}$', '$\\frac{5}{35}$'],
      answer: 1,
      why: 'Pay çarpı pay: $2 \\cdot 3 = 6$. Payda çarpı payda: $5 \\cdot 7 = 35$. Sonuç $\\frac{6}{35}$. $\\frac{5}{12}$, payları ve paydaları toplamaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Çarpmadan **önce** sadeleştirmek işi kısaltır: paydaki bir sayı ile paydadaki bir sayıyı ortak bölenlerine böl.\n\n$\\frac{4}{9} \\cdot \\frac{3}{8}$: $4$ ve $8$ ($4$\'e böl), $3$ ve $9$ ($3$\'e böl). $\\frac{1 \\cdot 1}{3 \\cdot 2} = \\frac{1}{6}$.',
      viz: {
        t: 'table',
        head: ['', 'Pay', 'Payda'],
        rows: [
          ['Başta', '$4 \\cdot 3$', '$9 \\cdot 8$'],
          ['$4$ ve $8$, $4$\'e', '$1 \\cdot 3$', '$9 \\cdot 2$'],
          ['$3$ ve $9$, $3$\'e', '$1 \\cdot 1$', '$3 \\cdot 2$'],
          [{ s: 'Sonuç', tone: 'ok' }, { s: '$1$', tone: 'ok' }, { s: '$6$', tone: 'ok' }],
        ],
      },
      rule: 'Çarpmadan önce, paydaki bir sayı ile paydadaki bir sayıyı ortak bölenine bölerek sadeleştir.',
    },
    {
      k: 'example',
      text: '$\\frac{6}{35} \\cdot \\frac{14}{9}$ işlemini yap. Tahta, sadeleşmiş $\\frac{2}{5} \\cdot \\frac{2}{3}$ çarpımını alan olarak gösterir.',
      viz: {
        t: 'grid',
        w: 5,
        h: 3,
        rects: [
          { x: 0, y: 0, w: 2, h: 3, tone: 'info' },
          { x: 0, y: 0, w: 5, h: 2, tone: 'warn' },
          { x: 0, y: 0, w: 2, h: 2, tone: 'ok', label: '4' },
        ],
      },
      lines: [
        '$6$ (pay) ve $9$ (payda): ikisini $3$\'e böl. $\\frac{2}{35} \\cdot \\frac{14}{3}$',
        '$14$ (pay) ve $35$ (payda): ikisini $7$\'ye böl. $\\frac{2}{5} \\cdot \\frac{2}{3}$',
        'Pay çarpı pay: $2 \\cdot 2 = 4$',
        'Payda çarpı payda: $5 \\cdot 3 = 15$',
        'Sonuç: $\\frac{4}{15}$ (en sade hâl)',
      ],
    },
    {
      k: 'input',
      text: '$\\frac{3}{10} \\cdot \\frac{5}{6}$ işleminin sonucu kaçtır? (En sade hâl)',
      viz: { t: 'frac', items: [{ n: 3, d: 10, label: '3/10' }, { n: 5, d: 6, label: '5/6', tone: 'info' }] },
      answer: '1/4',
      lowest: true,
      hints: ['Önce sadeleştir: $3$ ile $6$, $5$ ile $10$.', '$\\frac{1}{2} \\cdot \\frac{1}{2}$ kaldı.'],
      solution: '$3$ ve $6$\'yı $3$\'e, $5$ ve $10$\'u $5$\'e böl: $\\frac{1}{2} \\cdot \\frac{1}{2} = \\frac{1}{4}$.',
    },
    {
      k: 'explain',
      viz: {
        t: 'grid',
        w: 4,
        h: 9,
        rects: [
          { x: 0, y: 0, w: 3, h: 7, tone: 'acc', label: '21 kare' },
          { x: 0, y: 0, w: 2, h: 3, tone: 'ok', label: '1' },
        ],
        note: '1 bütün = 6 kare. 21/6 = 7/2',
      },
      text: 'Tam sayılı kesirleri çarparken önce bileşik kesre çevir.\n\n$1\\frac{1}{2} \\cdot 2\\frac{1}{3} = \\frac{3}{2} \\cdot \\frac{7}{3} = \\frac{7}{2} = 3\\frac{1}{2}$ ($3$ ile $3$ sadeleşti).\n\nTam kısımları ve kesirleri ayrı çarpma.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Çarpma her zaman büyütmez. $1$\'den küçük bir kesirle çarpınca sonuç **küçülür**.\n\n$\\frac{1}{2} \\cdot \\frac{1}{3} = \\frac{1}{6}$. $\\frac{1}{6}$, ikisinden de küçüktür: yarısının üçte biri, hem yarıdan hem üçte birden azdır. Tahtada $12$\'yi farklı kesirlerle çarp.',
      viz: {
        t: 'dyn',
        param: { label: 'Çarpan $\\frac{k}{4}$, $k$', min: 1, max: 8, value: 2 },
        view: (v) => ({ t: 'numline', min: 0, max: 24, labelEvery: 4, marks: v === 4 ? [{ x: 12, label: '12', tone: 'info' }] : [{ x: 12, label: '12', tone: 'info' }, { x: 3 * v, label: String(3 * v) }], jumps: [{ from: 0, to: 3 * v, label: `12 · ${v}/4` }] }),
        caption: (v) => `$12 \\cdot \\frac{${v}}{4} = ${3 * v}$. ` + (v < 4 ? 'Çarpan $1$\'den küçük: sonuç $12$\'den **küçük**.' : v === 4 ? 'Çarpan $1$: sonuç $12$ ile aynı.' : 'Çarpan $1$\'den büyük: sonuç $12$\'den büyük.'),
        play: true,
      },
    },
    {
      k: 'quiz',
      text: '$3\\frac{1}{3} \\cdot \\frac{3}{5}$ işleminin sonucu kaçtır?',
      viz: { t: 'frac', items: [{ n: 10, d: 3, label: '3 1/3' }] },
      options: ['$\\frac{1}{5}$', '$\\frac{9}{5}$', '$2$', '$3\\frac{1}{5}$'],
      answer: 2,
      why: '$3\\frac{1}{3} = \\frac{10}{3}$. $\\frac{10}{3} \\cdot \\frac{3}{5}$: $3$ sadeleşir, $10$ ile $5$ sadeleşir: $\\frac{2}{1} = 2$. Tam kısmı unutmak $\\frac{1}{5}$ verir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '628',
      who: 'Brahmagupta',
      text: 'Hintli matematikçi Brahmagupta, 628 yılında yazdığı kitapta kesirlerle işlem kurallarını verdi: toplama, çarpma, bölme.\n\nAlan fikri çok daha eskidir: tarla paylaşımı ve miras bölüşümü kesir çarpmasını doğurdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'grid',
        w: 3,
        h: 2,
        rects: [
          { x: 0, y: 0, w: 2, h: 2, tone: 'info' },
          { x: 0, y: 0, w: 2, h: 1, tone: 'ok' },
        ],
        note: '2/6 = 1/3',
      },
      text: '- Tarifi yarıya indirmek: $\\frac{2}{3}$ bardak un, yarısı $\\frac{1}{2} \\cdot \\frac{2}{3} = \\frac{1}{3}$ bardak.\n- Hisse: arsanın $\\frac{1}{4}$ hissesinin yarısı $\\frac{1}{8}$ eder.\n- İndirim: $\\frac{1}{2}$\'nin $\\frac{1}{2}$\'si, yani "yarısının yarısı".',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- "...\'nin ...\'si" = çarpma.\n- Pay çarpı pay, payda çarpı payda.\n- Önce çapraz sadeleştir.\n- Tam sayılıları önce bileşiğe çevir.\n\nKarıştırma: çarpmada ortak payda aramazsın; toplamada ararsın.',
    },
  ],
  gens: [
    // the fraction of a number
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        const b = r.int(3, lv === 1 ? 6 : 9);
        const a = r.int(1, b - 1);
        const k = r.int(2, lv === 1 ? 9 : 12);
        if (lv === 1) {
          return numQ({
            text: `$${b * k}$ sayısının $\\frac{${a}}{${b}}$ kadarı kaçtır?`,
            ans: a * k,
            wrong: [b * k * a, k, b * k - a * k, a + b * k],
            sol: [`Önce $\\frac{1}{${b}}$'ini bul: $${b * k} \\div ${b} = ${k}$`, `$${a}$ tanesi: $${a} \\cdot ${k} = ${a * k}$`],
          });
        }
        const d = r.int(3, 8);
        const c = r.int(1, d - 1);
        if (a === b - 1 && c === d - 1) continue;
        const n = b * d * k;
        if (lv === 2) {
          return numQ({
            text: `$${n}$ sayısının $\\frac{${a}}{${b}}$ kadarının $\\frac{${c}}{${d}}$ kadarı kaçtır?`,
            ans: (n * a * c) / (b * d),
            wrong: [(n * a) / b, (n * c) / d, (n * a * c) / (b * d) + a, n - (n * a * c) / (b * d)],
            sol: [`$\\frac{${a}}{${b}}$ kadarı: $${n} \\cdot \\frac{${a}}{${b}} = ${(n * a) / b}$`, `Onun $\\frac{${c}}{${d}}$ kadarı: $${(n * a) / b} \\cdot \\frac{${c}}{${d}} = ${(n * a * c) / (b * d)}$`],
          });
        }
        const rest = (n * (b - a)) / b;
        return numQ({
          text: `Bir çiftçi $${n}$ TL'nin $\\frac{${a}}{${b}}$ kadarını tohuma harcıyor. Kalan paranın $\\frac{${c}}{${d}}$ kadarını gübreye veriyor. Gübreye kaç TL verir?`,
          ans: (rest * c) / d,
          unit: 'TL',
          wrong: [(n * a * c) / (b * d), (n * c) / d, rest, (n * a) / b],
          sol: [`Tohuma: $${n} \\cdot \\frac{${a}}{${b}} = ${(n * a) / b}$ TL`, `Kalan: $${n} - ${(n * a) / b} = ${rest}$ TL`, `Gübreye: $${rest} \\cdot \\frac{${c}}{${d}} = ${(rest * c) / d}$ TL`],
        });
      }
      throw new Error('no question found');
    },
    // fraction times fraction
    (r, lv) => {
      for (let tries = 0; tries < 500; tries++) {
        if (lv === 3) {
          const ws = [r.int(1, 3), r.int(1, 3)];
          const bs = [r.int(2, 6), r.int(2, 6)];
          const as = bs.map((b) => r.int(1, b - 1));
          if (gcd(as[0], bs[0]) !== 1 || gcd(as[1], bs[1]) !== 1) continue;
          const n1 = ws[0] * bs[0] + as[0];
          const n2 = ws[1] * bs[1] + as[1];
          const N = n1 * n2;
          const D = bs[0] * bs[1];
          return fracQ({
            text: `$${ws[0]}\\frac{${as[0]}}{${bs[0]}} \\cdot ${ws[1]}\\frac{${as[1]}}{${bs[1]}}$ işleminin sonucu kaçtır?`,
            ans: [N, D],
            wrong: [
              [ws[0] * ws[1] * D + as[0] * as[1], D],
              [(ws[0] * ws[1]) * D + as[0] * bs[1] + as[1] * bs[0], D],
              [as[0] * as[1], D],
            ],
            sol: [`Bileşik kesre çevir: $\\frac{${n1}}{${bs[0]}} \\cdot \\frac{${n2}}{${bs[1]}}$`, `Pay çarpı pay: $${n1} \\cdot ${n2} = ${N}$`, `Payda çarpı payda: $${bs[0]} \\cdot ${bs[1]} = ${D}$`, `Sonuç: $${raw(N, D)} = ${mixTex(N, D)}$`],
          });
        }
        const b = r.int(2, lv === 1 ? 6 : 12);
        const d = r.int(2, lv === 1 ? 6 : 12);
        const a = r.int(1, b - 1);
        const c = r.int(1, d - 1);
        const cancels = gcd(a, d) > 1 || gcd(c, b) > 1;
        if (lv === 1 && cancels) continue;
        if (lv === 2 && !cancels) continue;
        return fracQ({
          text: `$\\frac{${a}}{${b}} \\cdot \\frac{${c}}{${d}}$ işleminin sonucu kaçtır?`,
          ans: [a * c, b * d],
          wrong: [
            [a + c, b + d],
            [a * d, b * c],
            [a * c, b + d],
          ],
          sol: [`Pay çarpı pay: $${a} \\cdot ${c} = ${a * c}$`, `Payda çarpı payda: $${b} \\cdot ${d} = ${b * d}$`, `Sade hâl: $${fr(a * c, b * d)}$`],
        });
      }
      throw new Error('no question found');
    },
    // area of a rectangle
    (r, lv) => {
      for (let tries = 0; tries < 500; tries++) {
        const b = r.int(2, 8);
        const d = r.int(2, 8);
        const a = r.int(1, b - 1);
        const c = r.int(1, d - 1);
        if (lv === 3) {
          const w = r.int(1, 2);
          const n1 = w * b + a;
          return fracQ({
            text: `Kenarları $${w}\\frac{${a}}{${b}}$ m ve $\\frac{${c}}{${d}}$ m olan dikdörtgenin alanı kaç m$^2$ eder?`,
            ans: [n1 * c, b * d],
            wrong: [
              [n1 * d + c * b, b * d],
              [a * c, b * d],
              [2 * (n1 * d + c * b), b * d],
            ],
            sol: [`Bileşik kesre çevir: $${w}\\frac{${a}}{${b}} = \\frac{${n1}}{${b}}$`, `Alan = kenar $\\cdot$ kenar: $\\frac{${n1}}{${b}} \\cdot \\frac{${c}}{${d}}$`, `$\\frac{${n1 * c}}{${b * d}} = ${fr(n1 * c, b * d)}$ m$^2$`],
          });
        }
        const cancels = gcd(a, d) > 1 || gcd(c, b) > 1;
        if (lv === 1 && cancels) continue;
        if (lv === 2 && !cancels) continue;
        return fracQ({
          text: `Kenarları $\\frac{${a}}{${b}}$ m ve $\\frac{${c}}{${d}}$ m olan dikdörtgenin alanı kaç m$^2$ eder?`,
          ans: [a * c, b * d],
          wrong: [
            [a * d + b * c, b * d],
            [2 * (a * d + b * c), b * d],
            [a + c, b + d],
          ],
          sol: ['Alan = kısa kenar $\\cdot$ uzun kenar', `$\\frac{${a}}{${b}} \\cdot \\frac{${c}}{${d}} = \\frac{${a * c}}{${b * d}}$`, `Sade hâl: $${fr(a * c, b * d)}$ m$^2$`],
        });
      }
      throw new Error('no question found');
    },
  ],
};

// ---------------------------------------------------------------- Bölme
const bolme: Lesson = {
  id: 'ort-kesir-bolme',
  goal: 'Kesirleri ters çevirip çarparak bölebilir, bir kesrin çarpmaya göre tersini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '3 pizzayı yarımşar dilimlere keseceksin. Kaç dilim çıkar?\n\nHer pizzada 2 yarım var; 3 pizzada 6 yarım. Bu, $3 \\div \\frac{1}{2} = 6$ demektir.',
      viz: { t: 'frac', items: [{ n: 2, d: 2 }, { n: 2, d: 2 }, { n: 2, d: 2 }] },
    },
    {
      k: 'explain',
      text: 'Bölme "içinde kaç tane var?" sorusudur. $6 \\div 2 = 3$: $6$\'nın içinde üç tane $2$ var.\n\n$3 \\div \\frac{1}{n}$: $3$ bütünün içinde kaç tane $\\frac{1}{n}$ var? Sürgüyle $n$\'i değiştir.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 8, value: 2 },
        play: true,
        view: (v) => ({ t: 'frac', items: [{ n: v, d: v }, { n: v, d: v }, { n: v, d: v }] }),
        caption: (v) => `$3 \\div \\frac{1}{${v}} = 3 \\cdot ${v} = ${3 * v}$`,
      },
      rule: '$a \\div \\frac{1}{n} = a \\cdot n$: her bütünde $n$ tane $\\frac{1}{n}$ vardır.',
    },
    {
      k: 'explain',
      text: 'Çarpımları $1$ olan iki sayıdan biri diğerinin **çarpmaya göre tersidir**.\n\n$\\frac{2}{3} \\cdot \\frac{3}{2} = 1$. Tersi bulmak için pay ile paydanın yerini değiştir. $5$\'in tersi $\\frac{1}{5}$. $0$\'ın tersi yoktur.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Tersi', 'Çarpımı'],
        rows: [
          ['$\\frac{2}{3}$', '$\\frac{3}{2}$', { s: '$1$', tone: 'ok' }],
          ['$5$', '$\\frac{1}{5}$', { s: '$1$', tone: 'ok' }],
          ['$\\frac{1}{4}$', '$4$', { s: '$1$', tone: 'ok' }],
          ['$0$', { s: 'yok', tone: 'err' }, '$0 \\cdot x = 0$'],
        ],
      },
      rule: 'Bir kesrin çarpmaya göre tersi, pay ile paydanın yer değiştirmesiyle bulunur: $\\frac{a}{b}$ → $\\frac{b}{a}$.',
    },
    {
      k: 'quiz',
      text: '$\\frac{3}{5}$ kesrinin çarpmaya göre tersi hangisidir?',
      viz: { t: 'frac', items: [{ n: 3, d: 5, label: '3/5' }] },
      options: ['$\\frac{3}{5}$', '$1$', '$\\frac{2}{5}$', '$\\frac{5}{3}$'],
      answer: 3,
      why: '$\\frac{3}{5} \\cdot \\frac{5}{3} = 1$. $\\frac{2}{5}$, toplamaya göre tamamlayandır ($\\frac{3}{5} + \\frac{2}{5} = 1$); çarpmaya göre ters değildir.',
    },
    {
      k: 'explain',
      text: '$6 \\div \\frac{2}{3}$: önce $\\frac{1}{3}$\'lük parçaları say. $6$ bütünde $18$ tane var. $\\frac{2}{3}$ iki tane $\\frac{1}{3}$ eder; $18 \\div 2 = 9$.\n\nAynı sonuç: $6 \\cdot \\frac{3}{2} = 9$. Bölme, bölenin tersiyle çarpmaktır.',
      viz: {
        t: 'dyn',
        param: { label: 'Sığan parça', min: 1, max: 9, value: 9 },
        view: (v) => ({
          t: 'numline',
          min: 0,
          max: 6,
          step: 1 / 3,
          labelEvery: 3,
          jumps: Array.from({ length: v }, (_, i) => ({ from: (2 * i) / 3, to: (2 * i + 2) / 3, label: String(i + 1), tone: (i % 2 ? 'info' : 'acc') as 'acc' | 'info' })),
        }),
        caption: (v) => (v === 9 ? '$6$ bütünün içine tam $9$ tane $\\frac{2}{3}$ sığdı: $6 \\div \\frac{2}{3} = 9$.' : `$${v}$ tane $\\frac{2}{3}$ $= \\frac{${2 * v}}{3}$ yol aldı.`),
        play: true,
      },
      rule: '$\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$: bölüneni aynen yaz, böleni ters çevirip çarp.',
    },
    {
      k: 'example',
      text: '$\\frac{5}{6} \\div \\frac{10}{9}$ işlemini yap.',
      viz: {
        t: 'grid',
        w: 20,
        h: 2,
        rects: [
          { x: 0, y: 1, w: 15, h: 1, tone: 'acc', label: '15' },
          { x: 0, y: 0, w: 20, h: 1, tone: 'info', label: '20' },
        ],
        note: '1 kare = 1/18. Üstte 5/6, altta 10/9. 15/20 = 3/4',
      },
      lines: [
        'Böleni ters çevir, bölmeyi çarpmaya çevir: $\\frac{5}{6} \\cdot \\frac{9}{10}$',
        '$5$ ve $10$\'u $5$\'e böl: $\\frac{1}{6} \\cdot \\frac{9}{2}$',
        '$9$ ve $6$\'yı $3$\'e böl: $\\frac{1}{2} \\cdot \\frac{3}{2}$',
        'Pay çarpı pay: $3$. Payda çarpı payda: $4$.',
        'Sonuç: $\\frac{3}{4}$',
      ],
    },
    {
      k: 'input',
      text: '$\\frac{3}{8} \\div \\frac{9}{16}$ işleminin sonucu kaçtır? (En sade hâl)',
      viz: { t: 'frac', items: [{ n: 3, d: 8, label: '3/8' }, { n: 9, d: 16, label: '9/16', tone: 'info' }] },
      answer: '2/3',
      lowest: true,
      hints: ['Böleni ters çevir: $\\frac{9}{16}$ yerine $\\frac{16}{9}$.', '$\\frac{3}{8} \\cdot \\frac{16}{9}$. Önce sadeleştir.'],
      solution: '$\\frac{3}{8} \\cdot \\frac{16}{9} = \\frac{1 \\cdot 2}{1 \\cdot 3} = \\frac{2}{3}$ ($3$ ile $9$, $16$ ile $8$ sadeleşti).',
    },
    {
      k: 'explain',
      viz: {
        t: 'numline',
        min: 0,
        max: 4,
        step: 0.2,
        labelEvery: 5,
        jumps: Array.from({ length: 10 }, (_, i) => ({ from: 0.4 * i, to: 0.4 * i + 0.4, label: String(i + 1), tone: (i % 2 ? 'info' : 'acc') as 'acc' | 'info' })),
      },
      text: 'Tam sayıyı kesir yaparak yaz: $4 = \\frac{4}{1}$. $4 \\div \\frac{2}{5} = 4 \\cdot \\frac{5}{2} = 10$.\n\nTam sayılıyı önce bileşiğe çevir: $1\\frac{1}{2} \\div \\frac{3}{4} = \\frac{3}{2} \\cdot \\frac{4}{3} = 2$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'dyn',
        param: { label: 'Bölen sırası', min: 1, max: 8, value: 3 },
        view: (v) => ({
          t: 'chart',
          kind: 'bar',
          yMax: 24,
          title: '6 ÷ bölen',
          data: (
            [
              ['1/4', 24],
              ['1/3', 18],
              ['1/2', 12],
              ['2/3', 9],
              ['1', 6],
              ['3/2', 4],
              ['2', 3],
              ['3', 2],
            ] as [string, number][]
          )
            .slice(0, v)
            .map(([label, value], i) => ({ label, value, tone: (i === v - 1 ? 'acc' : i < 4 ? 'ok' : i === 4 ? 'dim' : 'warn') as 'acc' | 'ok' | 'dim' | 'warn' })),
        }),
        caption: (v) => {
          const t = ['\\frac{1}{4}', '\\frac{1}{3}', '\\frac{1}{2}', '\\frac{2}{3}', '1', '\\frac{3}{2}', '2', '3'][v - 1];
          const q = [24, 18, 12, 9, 6, 4, 3, 2][v - 1];
          return `$6 \\div ${t} = ${q}$. ` + (v < 5 ? 'Bölen $1$\'den küçük: sonuç $6$\'dan **büyük**.' : v === 5 ? 'Bölen $1$: sonuç $6$.' : 'Bölen $1$\'den büyük: sonuç $6$\'dan küçük.');
        },
        play: true,
      },
      text: 'Yalnız **böleni** ters çevir; bölünen aynen kalır. Ters çevirdikten sonra işlem çarpmadır.\n\n$1$\'den küçük bir kesre bölünce sonuç **büyür**: $6 \\div \\frac{1}{2} = 12$. Yarımın içinde daha çok tane var.',
    },
    {
      k: 'quiz',
      text: '$\\frac{2}{3} \\div \\frac{4}{9}$ işleminin sonucu kaçtır?',
      viz: { t: 'frac', items: [{ n: 2, d: 3, label: '2/3' }, { n: 4, d: 9, label: '4/9', tone: 'info' }] },
      options: ['$\\frac{8}{27}$', '$\\frac{2}{3}$', '$\\frac{3}{2}$', '$\\frac{9}{4}$'],
      answer: 2,
      why: '$\\frac{2}{3} \\cdot \\frac{9}{4} = \\frac{18}{12} = \\frac{3}{2}$. $\\frac{8}{27}$, ters çevirmeden çarpmaktan; $\\frac{2}{3}$, yanlış kesri ters çevirmekten çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '9. yüzyıl',
      who: 'Mahavira',
      text: 'Hintli matematikçi Mahavira, 9. yüzyılda yazdığı kitapta kesirlerle bölmeyi açık bir kuralla verdi: böleni ters çevir ve çarp.\n\nKural, "içinde kaç tane var?" sorusunun kısa yoludur.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'numline',
        min: 0,
        max: 3,
        step: 0.25,
        labelEvery: 4,
        jumps: Array.from({ length: 4 }, (_, i) => ({ from: 0.75 * i, to: 0.75 * i + 0.75, label: `${i + 1}. kap`, tone: (i % 2 ? 'info' : 'acc') as 'acc' | 'info' })),
      },
      text: '- Mutfak: $3$ bardak unla $\\frac{3}{4}$ bardaklık kapla $3 \\div \\frac{3}{4} = 4$ kap dolar.\n- Terzilik: $6$ m kumaştan $\\frac{3}{4}$ m\'lik $8$ şerit çıkar.\n- Şişeleme: $2$ litre süt $\\frac{1}{4}$ litrelik $8$ şişeyi doldurur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Bölme: "içinde kaç tane var?"\n- Böleni ters çevir, çarp: $\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$.\n- Tersi: pay ile paydanın yer değiştirmesi.\n\nKarıştırma: ters (çarpmaya göre) ile tamamlayan (toplamaya göre) ayrı kavramlardır.',
    },
  ],
  gens: [
    // fraction divided by fraction
    (r, lv) => {
      for (let tries = 0; tries < 500; tries++) {
        if (lv === 1) {
          const b = r.int(3, 9);
          const a = r.int(1, b - 1);
          const c = r.int(1, b - 1);
          if (a === c) continue;
          return fracQ({
            text: `$\\frac{${a}}{${b}} \\div \\frac{${c}}{${b}}$ işleminin sonucu kaçtır?`,
            ans: [a, c],
            wrong: [
              [a * c, b * b],
              [c, a],
              [a, b * c],
            ],
            sol: [`Böleni ters çevir: $\\frac{${a}}{${b}} \\cdot \\frac{${b}}{${c}}$`, `$${b}$ sadeleşir: $\\frac{${a}}{${c}}$`, `Sade hâl: $${fr(a, c)}$`],
          });
        }
        const hi = lv === 2 ? 9 : 15;
        const b = r.int(2, hi);
        const d = r.int(2, hi);
        const a = r.int(1, hi);
        const c = r.int(1, hi);
        if (a >= b + 3 || c >= d + 3) continue;
        const cancels = gcd(a, c) > 1 || gcd(b, d) > 1;
        if (lv === 3 && !cancels) continue;
        if (a * d === b * c) continue;
        return fracQ({
          text: `$\\frac{${a}}{${b}} \\div \\frac{${c}}{${d}}$ işleminin sonucu kaçtır?`,
          ans: [a * d, b * c],
          wrong: [
            [a * c, b * d],
            [b * c, a * d],
            [b * d, a * c],
          ],
          sol: [`Böleni ters çevir: $\\frac{${a}}{${b}} \\cdot \\frac{${d}}{${c}}$`, `Pay çarpı pay: $${a} \\cdot ${d} = ${a * d}$`, `Payda çarpı payda: $${b} \\cdot ${c} = ${b * c}$`, `Sade hâl: $${fr(a * d, b * c)}$`],
        });
      }
      throw new Error('no question found');
    },
    // the inverse
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        if (lv === 1) {
          const b = r.int(3, 12);
          const a = r.int(2, b - 1);
          if (gcd(a, b) !== 1) continue;
          return fracQ({
            text: `$\\frac{${a}}{${b}}$ kesrinin çarpmaya göre tersi kaçtır?`,
            ans: [b, a],
            wrong: [
              [a, b],
              [b - a, b],
              [b - a, a],
            ],
            sol: [`Pay ile paydanın yerini değiştir: $\\frac{${b}}{${a}}$`, `Kontrol: $\\frac{${a}}{${b}} \\cdot \\frac{${b}}{${a}} = 1$`],
          });
        }
        const d = r.int(2, lv === 2 ? 7 : 9);
        const w = r.int(1, lv === 2 ? 4 : 5);
        const rem = r.int(1, d - 1);
        if (gcd(rem, d) !== 1) continue;
        const n = w * d + rem;
        if (lv === 2) {
          return fracQ({
            text: `$${w}\\frac{${rem}}{${d}}$ sayısının çarpmaya göre tersi kaçtır?`,
            ans: [d, n],
            wrong: [
              [d, rem],
              [rem, d],
              [d, w * d],
            ],
            sol: [`Önce bileşiğe çevir: $${w}\\frac{${rem}}{${d}} = \\frac{${n}}{${d}}$`, `Pay ile paydanın yerini değiştir: $\\frac{${d}}{${n}}$`],
          });
        }
        return fracQ({
          text: `İki sayı birbirinin çarpmaya göre tersidir. Sayılardan biri $${w}\\frac{${rem}}{${d}}$ ise ikisinin toplamı kaçtır?`,
          ans: [n * n + d * d, n * d],
          wrong: [
            [n + d, n * d],
            [n, d],
            [n * n + d * d, n + d],
          ],
          sol: [`Bileşiğe çevir: $\\frac{${n}}{${d}}$. Tersi: $\\frac{${d}}{${n}}$`, `Ortak payda $${n * d}$: $\\frac{${n * n}}{${n * d}} + \\frac{${d * d}}{${n * d}}$`, `Toplam: $\\frac{${n * n + d * d}}{${n * d}}$`],
        });
      }
      throw new Error('no question found');
    },
    // how many fit in
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        const b = r.pick([2, 3, 4, 5, 8]);
        const a = lv === 1 ? 1 : r.int(1, b - 1);
        if (gcd(a, b) !== 1) continue;
        const [thing, u, item] = r.pick([
          ['litre süt', 'litre', 'şişe'],
          ['metre kumaş', 'metre', 'parça'],
          ['kilo un', 'kilo', 'paket'],
        ]);
        if (lv === 3) {
          const k = r.int(5, 12);
          const total = k * a;
          if (total % b === 0) continue;
          return numQ({
            text: `Elinde $${mixTex(total, b)}$ ${thing} var. Her ${item} için $\\frac{${a}}{${b}}$ ${u} ayrılıyor. Kaç ${item} yapılır?`,
            ans: k,
            unit: item,
            wrong: [k + 1, k - 1, (total * a) / b, total * b - a],
            sol: [`Bileşik kesre çevir: $${mixTex(total, b)} = \\frac{${total}}{${b}}$`, `Böl: $\\frac{${total}}{${b}} \\div \\frac{${a}}{${b}}$`, `Ters çevirip çarp: $\\frac{${total}}{${b}} \\cdot \\frac{${b}}{${a}} = ${total / a}$`],
          });
        }
        const k = r.int(2, lv === 1 ? 9 : 12);
        const n = a * k;
        return numQ({
          text: `Elinde $${n}$ ${thing} var. Her ${item} için $\\frac{${a}}{${b}}$ ${u} ayrılıyor. Kaç ${item} yapılır?`,
          ans: k * b,
          unit: item,
          wrong: [(n * a) / b, k, n * a * b, n + b],
          sol: [`$${n} \\div \\frac{${a}}{${b}}$ işlemini yap.`, `Ters çevirip çarp: $${n} \\cdot \\frac{${b}}{${a}} = ${k * b}$`, `Cevap: $${k * b}$ ${item}.`],
        });
      }
      throw new Error('no question found');
    },
  ],
};

export default [denk, turler, toplama, carpma, bolme] satisfies Lesson[];

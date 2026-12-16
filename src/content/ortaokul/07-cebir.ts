// Ortaokul · Cebire giriş
import type { Geo, Lesson, Visual } from '../types';
import { mcq, numQ } from '../../core/q';
import { poly, sgn, tex } from '../../core/num';

/** wrong options without the right one and without repeats */
function opts(right: string, pool: string[]): string[] {
  const out: string[] = [];
  for (const w of pool) if (w !== right && !out.includes(w)) out.push(w);
  return out;
}

/** an equation solved on the balance step by step: the slider (and the play button) walks through the steps */
function balanceSteps(list: { l: string; r: string; say: string }[]): Visual {
  const at = (v: number) => list[Math.min(list.length, Math.max(1, Math.round(v))) - 1];
  return {
    t: 'dyn',
    param: { label: 'Adım', min: 1, max: list.length, value: 1 },
    view: (v) => ({ t: 'balance', left: at(v).l, right: at(v).r, tilt: 0 }),
    caption: (v) => at(v).say,
    play: true,
  };
}

/** matchstick squares in a row: the first square in one colour, the 3 new sticks of every next square in another */
function sticks(n: number): Geo {
  const pts: Record<string, [number, number]> = {};
  for (let i = 0; i <= 6; i++) {
    pts[`A${i}`] = [i, 0];
    pts[`B${i}`] = [i, 1];
  }
  const segs: { s: string; tone: 'info' | 'acc' }[] = [
    { s: 'A0B0', tone: 'info' },
    { s: 'A0A1', tone: 'info' },
    { s: 'B0B1', tone: 'info' },
    { s: 'A1B1', tone: 'info' },
  ];
  for (let i = 1; i < n; i++) segs.push({ s: `A${i}A${i + 1}`, tone: 'acc' }, { s: `B${i}B${i + 1}`, tone: 'acc' }, { s: `A${i + 1}B${i + 1}`, tone: 'acc' });
  return { t: 'geo', pts, segs, hide: Object.keys(pts) };
}

// ---------------------------------------------------------------- Değişken
const degisken: Lesson = {
  id: 'ort-degisken',
  goal: 'Harfi bir sayının yerini tutan değişken olarak kullanabilir, sözle verilen işlemi cebirsel ifadeye çevirebilir ve ifadenin değerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Çay ocağında bir çay 5 TL. 2 çay $2 \\cdot 5 = 10$ TL, 3 çay $15$ TL eder. Her sayı için ayrı yazmak uzun sürer.\n\nÇay sayısının yerine bir harf koy: $n$ çay için $5n$ TL. Harf, bir sayının yerini tutar.',
      viz: { t: 'table', head: ['Çay', 'TL'], rows: [['1', '5'], ['2', '10'], ['3', '15'], ['$n$', '$5n$']] },
    },
    {
      k: 'explain',
      text: '**Değişken**, değeri değişebilen bir sayının yerini tutan harftir. Harfle yazılmış işleme **cebirsel ifade** denir.\n\n$n + 3$ ifadesinde $n$ yerine bir sayı koyarsan ifadenin **değerini** bulursun. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'n sayısı', min: 0, max: 10, value: 2 },
        view: (v) => ({ t: 'numline', min: 0, max: 14, marks: [{ x: v, label: 'n' }], jumps: [{ from: v, to: v + 3, label: '+3' }] }),
        caption: (v) => `$n = ${v}$ için $n + 3 = ${v + 3}$`,
      },
      rule: 'Değişken (harf) bir sayının yerini tutar. Harfin yerine sayı koyunca ifadenin değeri çıkar.',
    },
    {
      k: 'quiz',
      text: '$n = 4$ iken $n + 3$ ifadesinin değeri kaçtır?',
      options: ['$12$', '$43$', '$7$', '$1$'],
      viz: { t: 'table', head: ['Giriş $n$', 'Kural', 'Çıkış'], rows: [['$4$', '$n + 3$', { s: '?', tone: 'warn' }]] },
      answer: 2,
      why: '$n$ yerine $4$ yaz: $4 + 3 = 7$. $12$ çarpmadan, $43$ iki sayıyı yan yana yazmaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Sözle verilen işlemi harfle yaz. Bilinmeyen sayıya $n$ de.',
      viz: {
        t: 'table',
        head: ['Söz', 'İfade'],
        rows: [['Bir sayının 3 fazlası', '$n + 3$'], ['Bir sayının 3 eksiği', '$n - 3$'], ['Bir sayının 3 katı', '$3n$'], ['Bir sayının yarısı', '$\\dfrac{n}{2}$'], ['3 katının 1 fazlası', '$3n + 1$']],
      },
      rule: 'Fazlası: topla. Eksiği: çıkar. Katı: çarp. Yarısı: ikiye böl.',
    },
    {
      k: 'quiz',
      text: 'Bir sayının 2 katının 5 eksiği hangi ifadedir?',
      viz: { t: 'table', head: ['Söz', 'İfade'], rows: [['Bir sayı', '$n$'], ['2 katı', { s: '?', tone: 'warn' }], ['5 eksiği', { s: '?', tone: 'warn' }]] },
      options: ['$n - 10$', '$2(n - 5)$', '$2n + 5$', '$2n - 5$'],
      answer: 3,
      why: 'Önce 2 katı: $2n$. Sonra 5 eksiği: $2n - 5$. $2(n - 5)$ ise "5 eksiğinin 2 katı" demektir.',
    },
    {
      k: 'explain',
      text: 'Kibrit çöpleriyle yan yana kareler yap. 1 kare 4 çöp. Her yeni kare 3 çöp ekler.\n\n$n$ kare için çöp sayısı $3n + 1$. Buna örüntünün **kuralı** denir. Kuralı bilince her terimi bulursun.',
      viz: {
        t: 'dyn',
        param: { label: 'Kare sayısı', min: 1, max: 6, value: 3 },
        view: (v) => sticks(v),
        caption: (v) => `$n = ${v}$ için $3 \\cdot ${v} + 1 = ${3 * v + 1}$ çöp`,
        play: true,
      },
      rule: 'Örüntünün kuralı $n$ cinsinden yazılır: $n$ yerine sıra sayısı konur.',
    },
    {
      k: 'example',
      text: '$5, 8, 11, 14, \\dots$ örüntüsünün kuralını bul. 20. terim kaçtır?',
      viz: {
        t: 'dyn',
        param: { label: 'Terim sırası $n$', min: 1, max: 20, value: 4 },
        view: (v) => ({
          t: 'plot',
          x: [0, 21],
          y: [0, 66],
          pts: Array.from({ length: v }, (_, i) => ({ x: i + 1, y: 3 * (i + 1) + 2, label: i + 1 === v ? `${3 * v + 2}` : undefined, tone: (i + 1 === v ? 'acc' : 'info') as 'acc' | 'info' })),
          xLabel: 'n',
          yLabel: 'terim',
        }),
        caption: (v) => `${v}. terim: $3 \\cdot ${v} + 2 = ${3 * v + 2}$`,
        play: true,
      },
      lines: [
        'Terimler her adımda $3$ artıyor. Kural $3n + ?$ biçiminde.',
        '$n = 1$ için $3 \\cdot 1 = 3$. Terim $5$ olmalı: $2$ eksik.',
        'Kural: $3n + 2$',
        'Denetle: $n = 4$ için $3 \\cdot 4 + 2 = 14$. Doğru.',
        '20. terim: $3 \\cdot 20 + 2 = 62$',
      ],
    },
    {
      k: 'input',
      text: '$n = 6$ iken $4n - 5$ ifadesinin değeri kaçtır?',
      viz: { t: 'table', head: ['$n$', '$4n$', '$4n - 5$'], rows: [['$6$', '?', { s: '?', tone: 'warn' }]] },
      answer: 19,
      hints: ['$n$ yerine $6$ yaz: $4 \\cdot 6 - 5$.', 'Önce çarpmayı yap.'],
      solution: '$4 \\cdot 6 - 5 = 24 - 5 = 19$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sayı ile harf yan yana yazılırsa **çarpma** demektir: $3n = 3 \\cdot n$. $n = 4$ iken $3n = 12$; "34" değil.\n\n$3 + n$ ile $3n$ farklıdır.',
      viz: { t: 'table', head: ['$n = 4$ iken', 'Değer'], rows: [['$3 + n$', '7'], ['$3n$', '12']] },
      rule: 'Sayı ile harf yan yana ise çarpma vardır: $3n = 3 \\cdot n$.',
    },
    {
      k: 'quiz',
      text: '$n = 5$ iken $2n$ ifadesinin değeri kaçtır?',
      options: ['$25$', '$7$', '$10$', '$2$'],
      answer: 2,
      why: '$2n = 2 \\cdot n = 2 \\cdot 5 = 10$. $25$ yan yana yazmaktan, $7$ toplamaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 250 dolayı',
      who: 'Diophantos, İskenderiye',
      text: 'Diophantos, Arithmetica adlı eserinde bilinmeyen sayı için kısa bir işaret kullandı. Problemleri denklem gibi yazdı ve çözdü.\n\nBu, sözle anlatılan cebirden sembollü cebire atılan ilk adımdır.',
      viz: { t: 'table', head: ['Sözle', 'Sembolle'], rows: [['Bir sayının 3 katının 4 fazlası', '$3n + 4$'], ['Bir sayının yarısı', '$\\dfrac{n}{2}$']] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'plot', x: [0, 12], y: [0, 120], fns: [{ f: (x) => 8 * x + 20, label: 'ücret = 8n + 20', tone: 'acc' }], pts: [{ x: 0, y: 20, label: '20 TL', tone: 'ok' }, { x: 5, y: 60, label: '5 km: 60 TL', tone: 'acc' }], xLabel: 'km', yLabel: 'TL', legend: 'br' },
      text: 'Taksi ücreti: açılış 20 TL, her km için 8 TL ise $n$ km için $8n + 20$ TL. Hesap tablosunda bir hücreye başka bir hücrenin adını yazarsan o hücre bir değişkendir.\n\nAlan ve hız formülleri de harflerle yazılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Harf bir sayının yerini tutar: değişken.\n- Sözü ifadeye çevir: fazlası $+$, eksiği $-$, katı $\\cdot$.\n- Harfin yerine sayı koy, ifadenin değerini bul.\n\nKarıştırma: $3n$ (çarpma) ile $3 + n$ (toplama).',
    },
  ],
  gens: [
    // value of an expression
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 9);
        const a = r.int(2, 9);
        const b = r.int(1, 9);
        return numQ({
          text: `$n = ${n}$ iken $${a}n + ${b}$ ifadesinin değeri kaçtır?`,
          ans: a * n + b,
          wrong: [a + n + b, a * (n + b), a * n - b, Number(`${a}${n}`) + b],
          sol: [`$n$ yerine $${n}$ yaz: $${a} \\cdot ${n} + ${b}$`, `$${a * n} + ${b} = ${a * n + b}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 7);
        const b = r.int(2, 6);
        const x = r.int(2, 6);
        const y = -r.int(1, 5);
        return numQ({
          text: `$x = ${x}$ ve $y = ${y}$ iken $${a}x - ${b}y$ ifadesinin değeri kaçtır?`,
          ans: a * x - b * y,
          wrong: [a * x + b * y, -(a * x) - b * y, a * x - b * Math.abs(y), a + x - b - y],
          sol: [`Harflerin yerine sayıları yaz: $${a} \\cdot ${x} - ${b} \\cdot (${y})$`, `$${a * x} - (${b * y}) = ${a * x} + ${-b * y}$`, `Sonuç: $${a * x - b * y}$`],
        });
      }
      const n = -r.int(2, 5);
      const a = r.int(2, 6);
      const b = r.int(1, 9);
      return numQ({
        text: `$n = ${n}$ iken $n^2 - ${a}n + ${b}$ ifadesinin değeri kaçtır?`,
        ans: n * n - a * n + b,
        wrong: [-(n * n) - a * n + b, n * n + a * n + b, 2 * n - a * n + b, n * n - a * n - b],
        sol: [`$n$ yerine $(${n})$ yaz: $(${n})^2 - ${a} \\cdot (${n}) + ${b}$`, `$(${n})^2 = ${n * n}$ ve $-${a} \\cdot (${n}) = ${-a * n}$`, `$${n * n} + ${-a * n} + ${b} = ${n * n - a * n + b}$`],
      });
    },
    // words to expression
    (r, lv) => {
      const a = r.int(2, 9);
      const b = r.int(2, 9);
      const c = r.int(2, 9);
      if (lv === 1) {
        const kinds: [string, string][] = [
          [`${a} fazlası`, `n + ${a}`],
          [`${a} eksiği`, `n - ${a}`],
          [`${a} katı`, `${a}n`],
          [`${a} fazlasının yarısı`, `\\dfrac{n + ${a}}{2}`],
        ];
        const [say, right] = r.pick(kinds);
        const pool = [...kinds.map((k) => k[1]), `${a} - n`, `n \\cdot ${a} + ${a}`, `n + ${a}n`].map((e) => `$${e}$`);
        return mcq({
          text: `"Bir sayının ${say}" hangi ifadedir?`,
          right: `$${right}$`,
          wrong: opts(`$${right}$`, pool).slice(0, 4),
          sol: [`Bilinmeyen sayıya $n$ de.`, `"${say}" ifadesi: $${right}$`],
        });
      }
      if (lv === 2) {
        const kinds: [string, string][] = [
          [`${a} katının ${b} fazlası`, `${a}n + ${b}`],
          [`${a} katının ${b} eksiği`, `${a}n - ${b}`],
          [`${b} fazlasının ${a} katı`, `${a}(n + ${b})`],
          [`${b} eksiğinin ${a} katı`, `${a}(n - ${b})`],
        ];
        const [say, right] = r.pick(kinds);
        const pool = [...kinds.map((k) => k[1]), `${a} + n + ${b}`, `n + ${a * b}`].map((e) => `$${e}$`);
        return mcq({
          text: `"Bir sayının ${say}" hangi ifadedir?`,
          right: `$${right}$`,
          wrong: opts(`$${right}$`, pool).slice(0, 4),
          sol: [`Bilinmeyen sayıya $n$ de.`, `Önce ilk işlemi yaz, sonra ikincisini ona uygula.`, `Sonuç: $${right}$`],
        });
      }
      const kinds: [string, string, string[]][] = [
        [`${a} katının ${b} fazlasının yarısı`, `\\dfrac{${a}n + ${b}}{2}`, [`\\dfrac{${a}n}{2} + ${b}`, `\\dfrac{n + ${b}}{2} \\cdot ${a}`, `\\dfrac{${a}(n + ${b})}{2}`, `\\dfrac{${a} + n + ${b}}{2}`]],
        [`${a} eksiğinin ${b} katının ${c} fazlası`, `${b}(n - ${a}) + ${c}`, [`${b}n - ${a} + ${c}`, `${b}(n - ${a} + ${c})`, `n - ${a * b} + ${c}`, `${b}(n + ${c}) - ${a}`]],
        [`yarısının ${a} fazlasının ${b} katı`, `${b}\\left(\\dfrac{n}{2} + ${a}\\right)`, [`\\dfrac{${b}n}{2} + ${a}`, `\\dfrac{n}{2} + ${a * b}`, `\\dfrac{${b}(n + ${a})}{2}`, `${b}\\left(\\dfrac{n + ${a}}{2}\\right)`]],
      ];
      const [say, right, wr] = r.pick(kinds);
      return mcq({
        text: `"Bir sayının ${say}" hangi ifadedir?`,
        right: `$${right}$`,
        wrong: opts(`$${right}$`, wr.map((e) => `$${e}$`)),
        sol: [`Bilinmeyen sayıya $n$ de.`, `İşlemleri söylenen sırayla yaz; önce yapılacak işlem parantez içine girer.`, `Sonuç: $${right}$`],
      });
    },
    // rule of a pattern
    (r, lv) => {
      const p = r.int(2, 9);
      const q = r.int(1, 9);
      const at = (n: number) => p * n + q;
      const first = [1, 2, 3, 4].map(at).join(', \\; ');
      if (lv === 1) {
        const k = r.int(6, 10);
        return numQ({
          text: `Bir örüntünün ilk terimleri: $${first}, \\dots$ Örüntünün $${k}$. terimi kaçtır?`,
          ans: at(k),
          wrong: [at(k - 1), at(k) + p, p * k, p + q + k],
          sol: [`Terimler her adımda $${p}$ artıyor. Kural: $${p}n + ${q}$`, `$n = ${k}$ için: $${p} \\cdot ${k} + ${q} = ${at(k)}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(20, 50);
        return numQ({
          text: `Bir örüntünün ilk terimleri: $${first}, \\dots$ Örüntünün $${k}$. terimi kaçtır?`,
          ans: at(k),
          wrong: [at(k - 1), at(k) + p, p * k, p + q + k],
          sol: [`Terimler her adımda $${p}$ artıyor. Kural: $${p}n + ${q}$`, `$n = ${k}$ için: $${p} \\cdot ${k} + ${q} = ${at(k)}$`],
        });
      }
      const m = r.int(15, 60);
      return numQ({
        text: `Bir örüntünün kuralı $${p}n + ${q}$. Terim $${tex(at(m))}$ olduğuna göre bu terim kaçıncı terimdir?`,
        ans: m,
        wrong: [at(m), m + 1, m - 1, at(m) - q],
        sol: [`Denklem kur: $${p}n + ${q} = ${tex(at(m))}$`, `İki yandan $${q}$ çıkar: $${p}n = ${tex(at(m) - q)}$`, `$${p}$ ile böl: $n = ${m}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cebirsel ifade
const two = (a: number, b: number) => `${a === 1 ? '' : a === -1 ? '-' : tex(a)}x ${sgn(b, 'y')}`.trim();

const cebirselIfade: Lesson = {
  id: 'ort-cebirsel-ifade',
  goal: 'Terim, katsayı ve sabit terimi tanıyabilir, benzer terimleri toplayarak ve parantezi açarak ifadeleri sadeleştirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Manavda 3 elma ile 4 elma alırsan 7 elma olur. 3 elma ile 4 armut alırsan "7 elma" diyemezsin; ayrı kalırlar.\n\nCebirde de böyle: $3x + 4x = 7x$ olur ama $3x + 4y$ daha kısa yazılamaz.',
      viz: { t: 'dots', groups: [3, 4], perRow: 4, labels: ['3 elma (3x)', '4 armut (4y)'], tones: ['acc', 'info'] },
    },
    {
      k: 'explain',
      text: '$3x + 5$ ifadesinde toplamla ayrılan her parçaya **terim** denir. İki terim var: $3x$ ve $5$.\n\n- $3$: **katsayı** (harfle çarpılan sayı)\n- $5$: **sabit terim** (harfi olmayan terim)',
      viz: { t: 'table', head: ['Terim', 'Adı'], rows: [['$3x$', '$x$ terimi, katsayı 3'], ['$5$', 'sabit terim']] },
      rule: 'Terim: toplamla ayrılan parça. Katsayı: harfin çarpanı. Sabit terim: harfsiz terim.',
    },
    {
      k: 'quiz',
      text: '$7y - 4$ ifadesinde $y$ teriminin katsayısı kaçtır?',
      viz: { t: 'table', head: ['1. terim', '2. terim'], rows: [['$7y$', '$-4$']] },
      options: ['$-4$', '$7$', '$y$', '$3$'],
      answer: 1,
      why: 'Katsayı, $y$ ile çarpılan sayıdır: $7$. $-4$ sabit terimdir.',
    },
    {
      k: 'explain',
      text: 'Harfi ve kuvveti aynı olan terimlere **benzer terim** denir: $3x$ ve $5x$ benzerdir; $3x$ ve $3y$ değildir.\n\nNeden toplanır? $3x$ üç tane $x$, $5x$ beş tane $x$ demek: toplam sekiz tane $x$. Sürgüyle dene: iki yan hep eşit.',
      viz: {
        t: 'dyn',
        param: { label: 'x değeri', min: 1, max: 9, value: 2 },
        view: (v) => ({ t: 'table', head: ['İfade', `$x = ${v}$ için`], rows: [['$3x + 5x$', `${3 * v + 5 * v}`], ['$8x$', `${8 * v}`]] }),
        caption: (v) => `İki ifade de $${8 * v}$ eder.`,
        play: true,
      },
      rule: 'Yalnız benzer terimler toplanır: $3x + 5x = 8x$. Katsayılar toplanır, harf aynı kalır.',
    },
    {
      k: 'example',
      text: '$4x + 3 + 2x - 1$ ifadesini sadeleştir. Tahtada her terim bir karo.',
      viz: {
        t: 'grid',
        w: 10,
        h: 3,
        rects: [
          ...[0, 1, 2, 3, 7, 8].map((x) => ({ x, y: 0, w: 1, h: 3, label: 'x', tone: 'info' as const })),
          ...[4, 5, 6].map((x) => ({ x, y: 0, w: 1, h: 1, label: '1', tone: 'ok' as const })),
          { x: 9, y: 0, w: 1, h: 1, label: '−1', tone: 'err' },
        ],
        note: 'Uzun karo: x. Küçük karo: 1. Kırmızı: eksi.',
      },
      lines: ['Benzer terimleri bul: $4x$ ile $2x$; $3$ ile $-1$.', '$x$ terimleri: $4x + 2x = 6x$', 'Sabit terimler: $3 - 1 = 2$', 'Sonuç: $6x + 2$'],
    },
    {
      k: 'input',
      text: '$7x + 5 - 3x - 2$ sadeleşince $ax + b$ olur. $a + b$ kaçtır?',
      viz: {
        t: 'grid',
        w: 10,
        h: 4,
        rects: [
          ...[0, 1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 1, w: 1, h: 3, label: 'x', tone: 'info' as const })),
          ...[7, 8, 9].map((x) => ({ x, y: 1, w: 1, h: 3, label: '−x', tone: 'err' as const })),
          ...[0, 1, 2, 3, 4].map((x) => ({ x, y: 0, w: 1, h: 1, label: '1', tone: 'ok' as const })),
          ...[5, 6].map((x) => ({ x, y: 0, w: 1, h: 1, label: '−1', tone: 'err' as const })),
        ],
        note: 'Kırmızı karolar eksi terimlerdir.',
      },
      answer: 7,
      hints: ['$x$ terimleri: $7x - 3x$.', 'Sabit terimler: $5 - 2$.'],
      solution: '$7x - 3x = 4x$ ve $5 - 2 = 3$. İfade $4x + 3$. $a + b = 4 + 3 = 7$.',
    },
    {
      k: 'explain',
      text: 'Bir sayıyla çarpma: sayı parantezin içindeki **her** terimle çarpılır. Çünkü $3(x + 2)$, üç tane $(x + 2)$ demektir: $3x + 6$.\n\nAlan modeli: genişliği $x + 2$, yüksekliği $3$ olan dikdörtgen iki parçadır.',
      viz: {
        t: 'dyn',
        param: { label: 'x değeri', min: 1, max: 6, value: 4 },
        view: (v) => ({ t: 'grid', w: 8, h: 3, rects: [{ x: 0, y: 0, w: v, h: 3, label: '3x', tone: 'info' }, { x: v, y: 0, w: 2, h: 3, label: '6', tone: 'ok' }] }),
        caption: (v) => `$x = ${v}$: alan $3 \\cdot ${v + 2} = ${3 * (v + 2)}$, parçalar $3 \\cdot ${v} + 6 = ${3 * v + 6}$`,
        play: true,
      },
      rule: 'Parantezle çarpma: $a(x + b) = ax + ab$.',
    },
    {
      k: 'quiz',
      text: '$4(2x - 3)$ ifadesi hangisine eşittir?',
      viz: { t: 'table', head: ['$\\cdot$', '$2x$', '$-3$'], rows: [['$4$', { s: '?', tone: 'warn' }, { s: '?', tone: 'warn' }]] },
      options: ['$8x - 3$', '$6x - 7$', '$8x + 12$', '$8x - 12$'],
      answer: 3,
      why: '$4$, hem $2x$ ile hem $-3$ ile çarpılır: $8x - 12$. $8x - 3$, ikinci terimi çarpmayı unutmaktır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Parantezin önünde eksi varsa içteki her terimin işareti değişir. Çünkü eksi, $-1$ ile çarpmaktır: $-(x - 3) = -x + 3$.\n\n$5x - (2x - 1) = 5x - 2x + 1 = 3x + 1$',
      viz: { t: 'table', head: ['Parantezin içi', '$-1$ ile çarpınca'], rows: [['$x$', '$-x$'], ['$-3$', '$+3$']] },
      rule: 'Parantez önündeki eksi, içteki her terimin işaretini değiştirir.',
    },
    {
      k: 'input',
      text: '$3(x + 4) - 2x$ ifadesinin $x = 5$ iken değeri kaçtır?',
      viz: { t: 'grid', w: 9, h: 3, rects: [{ x: 0, y: 0, w: 5, h: 3, label: '3x', tone: 'info' }, { x: 5, y: 0, w: 4, h: 3, label: '12', tone: 'ok' }], note: 'Alan modeli: 3(x + 4), x = 5 iken.' },
      answer: 17,
      hints: ['Önce parantezi aç: $3x + 12$.', 'Sonra benzer terimleri topla ve $x = 5$ yaz.'],
      solution: '$3x + 12 - 2x = x + 12$. $x = 5$ için $17$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1000 dolayı',
      who: 'el-Kerecî, Bağdat',
      text: 'Kerecî, $x$, $x^2$, $x^3$ gibi kuvvetlerle sayılarla işlem yapar gibi işlem yaptı. Şekil çizmeye gerek duymadı.\n\nCebir böylece geometriden ayrılıp kendi dili olan bir alan oldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'dyn',
        param: { label: 'GB', min: 0, max: 10, value: 4 },
        view: (v) => ({
          t: 'plot',
          x: [0, 10],
          y: [0, 110],
          fns: [{ f: (x) => 2 * x + 30, label: '2x + 30', tone: 'dim', dash: true }, { f: (x) => 7 * x + 30, label: '7x + 30', tone: 'acc' }],
          pts: [{ x: v, y: 7 * v + 30, label: `${7 * v + 30} TL`, tone: 'acc' }],
          xLabel: 'GB',
          yLabel: 'TL',
          legend: 'br',
        }),
        caption: (v) => `$x = ${v}$: $2 \\cdot ${v} + 30 + 5 \\cdot ${v} = ${7 * v + 30}$ TL`,
        play: true,
      },
      text: 'Fatura: sabit ücret 30 TL, her GB için 2 TL ise $2x + 30$. Ek paket alırsan $2x + 30 + 5x$ olur, sadeleşince $7x + 30$.\n\nHesap tablosu ve programlar da ifadeleri böyle sadeleştirir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Terim, katsayı, sabit terim.\n- Yalnız benzer terimler toplanır.\n- $a(x + b) = ax + ab$; önündeki eksi işareti değiştirir.\n\nKarıştırma: $3x + 5x = 8x$ (katsayı toplanır) ile $3x \\cdot 5x = 15x^2$.',
    },
  ],
  gens: [
    // simplify
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        const c = r.int(1, 9);
        const right = `$${poly([a + b, c])}$`;
        return mcq({
          text: `$${a}x + ${c} + ${b}x$ ifadesinin sadeleşmiş hâli hangisidir?`,
          right,
          wrong: opts(right, [`$${poly([a + b + c])}x$`, `$${poly([a + b, 0, c])}$`, `$${poly([a * b, c])}$`, `$${poly([a + b, -c])}$`, `$${poly([a + b + c, 0])}$`].map((e) => e)),
          sol: [`Benzer terimler: $${a}x$ ve $${b}x$.`, `$${a}x + ${b}x = ${a + b}x$`, `Sabit terim $${c}$ kalır: $${poly([a + b, c])}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(5, 12);
        const c = r.int(2, a - 1);
        const b = r.int(1, 12);
        const d = r.int(1, 12);
        const right = `$${poly([a - c, b - d])}$`;
        return mcq({
          text: `$${poly([a, b])} - ${c}x - ${d}$ ifadesinin sadeleşmiş hâli hangisidir?`,
          right,
          wrong: opts(right, [`$${poly([a + c, b + d])}$`, `$${poly([a - c, b + d])}$`, `$${poly([a + c, b - d])}$`, `$${poly([c - a, b - d])}$`, `$${poly([a - c, d - b])}$`].map((e) => e)),
          sol: [`$x$ terimleri: $${a}x - ${c}x = ${a - c}x$`, `Sabit terimler: $${b} - ${d} = ${b - d}$`, `Sonuç: $${poly([a - c, b - d])}$`],
        });
      }
      let a = r.int(2, 9);
      let c = r.int(2, 9);
      let b = r.int(2, 9);
      let d = r.int(2, 9);
      while (a === c || b === d) {
        a = r.int(2, 9);
        c = r.int(2, 9);
        b = r.int(2, 9);
        d = r.int(2, 9);
      }
      const right = `$${two(a - c, b + d)}$`;
      return mcq({
        text: `$${a}x + ${b}y - ${c}x + ${d}y$ ifadesinin sadeleşmiş hâli hangisidir?`,
        right,
        wrong: opts(right, [`$${two(a + c, b + d)}$`, `$${two(a - c, b - d)}$`, `$${two(a + c, b - d)}$`, `$${two(c - a, b + d)}$`, `$${a - c + b + d}xy$`]),
        sol: [`$x$ terimleri: $${a}x - ${c}x = ${a - c}x$`, `$y$ terimleri: $${b}y + ${d}y = ${b + d}y$`, `$x$ ile $y$ benzer değil, toplanmaz: $${two(a - c, b + d)}$`],
      });
    },
    // value after simplifying
    (r, lv) => {
      const x = r.int(2, 7);
      if (lv === 1) {
        const a = r.int(2, 8);
        const c = r.int(2, 8);
        const b = r.int(1, 9);
        return numQ({
          text: `$x = ${x}$ iken $${a}x + ${b} + ${c}x$ ifadesinin değeri kaçtır?`,
          ans: (a + c) * x + b,
          wrong: [a * x + b + c, (a + c) * (x + b), (a + c + b) * x, (a + c) * x - b],
          sol: [`Sadeleştir: $${a}x + ${c}x + ${b} = ${a + c}x + ${b}$`, `$x = ${x}$: $${a + c} \\cdot ${x} + ${b} = ${(a + c) * x + b}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 6);
        const b = r.int(1, 6);
        const c = r.int(1, a + 3);
        return numQ({
          text: `$x = ${x}$ iken $${a}(x + ${b}) - ${c}x$ ifadesinin değeri kaçtır?`,
          ans: (a - c) * x + a * b,
          wrong: [a * x + b - c * x, a * (x + b) + c * x, (a - c) * x + b, a * x + a * b + c * x],
          sol: [`Parantezi aç: $${a}x + ${a * b} - ${c}x$`, `Sadeleştir: $${poly([a - c, a * b])}$`, `$x = ${x}$: $${(a - c) * x + a * b}$`],
        });
      }
      const a = r.int(2, 5);
      const b = r.int(1, 5);
      const c = r.int(2, 5);
      const d = r.int(1, 5);
      return numQ({
        text: `$x = ${x}$ iken $${a}(x + ${b}) - ${c}(x - ${d})$ ifadesinin değeri kaçtır?`,
        ans: (a - c) * x + a * b + c * d,
        wrong: [(a - c) * x + a * b - c * d, (a - c) * x + a * b, a * x + a * b - c * x - d, (a + c) * x + a * b + c * d],
        sol: [`Parantezleri aç: $${a}x + ${a * b} - ${c}x + ${c * d}$`, `Eksi işareti $-${c}$ ile $-${d}$'yi $+${c * d}$ yapar.`, `Sadeleştir: $${poly([a - c, a * b + c * d])}$`, `$x = ${x}$ için $${(a - c) * x + a * b + c * d}$`],
      });
    },
    // expand
    (r, lv) => {
      if (lv === 3) {
        let a = r.int(2, 6);
        let b = r.int(2, 5);
        let d = r.int(2, 6);
        let e = r.int(2, 5);
        while (a * b === d * e) {
          a = r.int(2, 6);
          b = r.int(2, 5);
          d = r.int(2, 6);
          e = r.int(2, 5);
        }
        const c = r.int(1, 6);
        const f = r.int(1, 6);
        const right = `$${poly([a * b - d * e, a * c + d * f])}$`;
        return mcq({
          text: `$${a}(${b}x + ${c}) - ${d}(${e}x - ${f})$ ifadesi hangisine eşittir?`,
          right,
          wrong: opts(right, [`$${poly([a * b - d * e, a * c - d * f])}$`, `$${poly([a * b - d * e, a * c])}$`, `$${poly([a * b + d * e, a * c + d * f])}$`, `$${poly([a * b - d * e, c + d * f])}$`, `$${poly([a * b - d * e, -(a * c + d * f)])}$`]),
          sol: [`Birinci parantez: $${poly([a * b, a * c])}$`, `İkinci parantez: $-${d}(${e}x - ${f}) = ${poly([-d * e, d * f])}$`, `Topla: $${poly([a * b - d * e, a * c + d * f])}$`],
        });
      }
      const a = r.int(2, 9);
      const b = r.int(2, 6);
      const c = r.int(1, 9);
      const sign = lv === 1 ? 1 : -1;
      const right = `$${poly([a * b, sign * a * c])}$`;
      return mcq({
        text: `$${a}(${b}x ${sign > 0 ? '+' : '-'} ${c})$ ifadesi hangisine eşittir?`,
        right,
        wrong: opts(right, [`$${poly([a * b, sign * c])}$`, `$${poly([a * b, -sign * a * c])}$`, `$${poly([a + b, sign * a * c])}$`, `$${poly([b, sign * a * c])}$`, `$${poly([a * b, sign * (a + c)])}$`]),
        sol: [`$${a}$, parantezdeki her terimle çarpılır.`, `$${a} \\cdot ${b}x = ${a * b}x$ ve $${a} \\cdot ${sign > 0 ? '' : '(-'}${c}${sign > 0 ? '' : ')'} = ${sign * a * c}$`, `Sonuç: $${poly([a * b, sign * a * c])}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Denklem: terazi
const tilt = (l: number, rr: number): -1 | 0 | 1 => (l > rr ? -1 : l < rr ? 1 : 0);

const denklemTerazi: Lesson = {
  id: 'ort-denklem-terazi',
  goal: 'Denklemi bir terazi gibi görebilir, iki yana aynı işlemi yaparak bilinmeyeni yalnız bırakabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İki kefeli bir terazide bir kefede kapalı bir kutu ile 3 kg ağırlık, öbür kefede 7 kg ağırlık var. Terazi dengede. Kutu kaç kg?\n\nKutuya $x$ de. Denge bir denklemdir: $x + 3 = 7$.',
      viz: { t: 'balance', left: 'x + 3', right: '7', tilt: 0 },
    },
    {
      k: 'explain',
      text: '**Denklem**, bilinmeyen içeren bir eşitliktir. Eşittir işareti terazinin dengesi gibidir: iki taraf aynı değerdedir.\n\nDenklemi çözmek, bilinmeyenin değerini bulmaktır. Bu değere **çözüm** denir.',
      viz: { t: 'table', head: ['Eşitlik', 'Ne zaman doğru?'], rows: [['$3 + 4 = 7$', 'her zaman'], ['$x + 3 = 7$', 'yalnız bir $x$ değerinde']] },
      rule: 'Denklem, bilinmeyen içeren eşitliktir. Eşitlik, iki tarafın aynı değerde olduğu bir dengedir.',
    },
    {
      k: 'explain',
      text: 'Kutunun ağırlığını sürgüyle dene. Sol kefede kutu ile 3 kg var, sağda 7 kg.\n\nHangi değerde terazi dengelenir?',
      viz: {
        t: 'dyn',
        param: { label: 'Kutu (kg)', min: 1, max: 8, value: 2 },
        view: (v) => ({ t: 'balance', left: `${v} + 3`, right: '7', tilt: tilt(v + 3, 7) }),
        caption: (v) => `Sol: $${v} + 3 = ${v + 3}$. Sağ: $7$.`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Terazi dengede: $x + 2 = 9$. Kutu kaç kg?',
      viz: { t: 'balance', left: 'x + 2', right: '9', tilt: 0 },
      options: ['$11$', '$7$', '$9$', '$2$'],
      answer: 1,
      why: 'Kutu ile 2 kg, 9 kg\'a eşit. Kutu $9 - 2 = 7$ kg. $11$ yanlışlıkla toplamaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Terazi dengedeyken iki kefeden **aynı** ağırlığı alırsan denge bozulmaz. $x + 3 = 7$ için iki yandan $3$ çıkar: $x = 4$.\n\nEklemek için de aynı şey geçerlidir.',
      viz: balanceSteps([
        { l: 'x + 3', r: '7', say: 'Başlangıç: $x + 3 = 7$, terazi dengede.' },
        { l: 'x + 3 − 3', r: '7 − 3', say: 'İki kefeden de $3$ kg al. Denge sürer.' },
        { l: 'x', r: '4', say: 'Kutu yalnız kaldı: $x = 4$.' },
      ]),
      rule: 'Denklemin iki yanına aynı sayıyı ekleyebilir ya da iki yanından aynı sayıyı çıkarabilirsin.',
    },
    {
      k: 'example',
      text: '$x + 5 = 12$ denklemini çöz.',
      viz: { t: 'balance', left: 'x + 5', right: '12', tilt: 0 },
      lines: ['Amaç: $x$\'i yalnız bırakmak.', 'Sol yanda $+5$ var. İki yandan $5$ çıkar.', '$x + 5 - 5 = 12 - 5$', '$x = 7$', 'Denetle: $7 + 5 = 12$. Doğru.'],
    },
    {
      k: 'explain',
      text: 'Bir kefede 3 aynı kutu, öbüründe 12 kg var: $3x = 12$. Her kefeyi 3 eşit parçaya bölersen bir kutu 4 kg çıkar.\n\nİki yanı $0$ olmayan aynı sayıyla bölebilir ya da çarpabilirsin.',
      viz: balanceSteps([
        { l: '3x', r: '12', say: 'Bir kefede 3 kutu, öbüründe $12$ kg.' },
        { l: 'x + x + x', r: '4 + 4 + 4', say: 'İki kefeyi de 3 eşit parçaya böl.' },
        { l: 'x', r: '4', say: 'Bir parça bir parçaya eşit: $x = 4$.' },
      ]),
      rule: 'Denklemin iki yanını 0 olmayan aynı sayıyla çarpabilir veya bölebilirsin.',
    },
    {
      k: 'input',
      text: '$4x = 28$ denkleminde $x$ kaçtır?',
      viz: { t: 'balance', left: '4x', right: '28', tilt: 0 },
      answer: 7,
      hints: ['İki yanı $4$\'e böl.'],
      solution: '$4x : 4 = 28 : 4$, yani $x = 7$.',
    },
    {
      k: 'quiz',
      text: '$x - 4 = 9$ denkleminde $x$\'i yalnız bırakmak için hangi işlem dengeyi bozmaz?',
      viz: { t: 'balance', left: 'x − 4', right: '9', tilt: 0 },
      options: ['Yalnız sol yana 4 eklemek', 'Sol yana 4 eklemek, sağdan 4 çıkarmak', 'İki yana da 4 eklemek', 'Yalnız sağ yandan 4 çıkarmak'],
      answer: 2,
      why: 'Denge, iki yana aynı işlem yapılınca korunur. Sol yandaki $-4$ yok olsun diye iki yana $4$ eklenir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yalnız bir kefeye işlem yaparsan terazi eğilir; eşitlik bozulur. Her işlemi **iki yana** yap.\n\n$x + 3 = 7$ iken yalnız soldan $3$ çıkarırsan $x = 7$ çıkar. Bu yanlıştır.',
      viz: { t: 'balance', left: 'x', right: '7', tilt: 1 },
    },
    {
      k: 'input',
      text: '$x - 4 = 9$ denkleminde $x$ kaçtır?',
      viz: { t: 'balance', left: 'x − 4', right: '9', tilt: 0 },
      answer: 13,
      hints: ['Sol yandaki $-4$\'ü yok etmek için iki yana aynı sayıyı ekle.'],
      solution: 'İki yana $4$ ekle: $x - 4 + 4 = 9 + 4$, yani $x = 13$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1557',
      who: 'Robert Recorde, Galler ve Londra',
      text: 'Recorde, "eşittir" sözünü tekrar tekrar yazmaktan yoruldu. Yerine iki paralel çizgi koydu: $=$\n\nGerekçesi şuydu: "Hiçbir iki şey, iki paralel çizgiden daha eşit olamaz."',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kasada ödenen para, fiyat ile para üstünün toplamıdır: bu bir denklemdir. Bütçe, tarif ve hız hesapları da aynı dengeyle çözülür.\n\nProgramlarda `=` işareti de iki tarafı aynı değere getirir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Denklem bir terazidir: iki taraf eşittir.\n- İki yana aynı işlemi yaparsan denge bozulmaz.\n- Amaç $x$\'i yalnız bırakmak.\n\nKarıştırma: iki yana işlem (doğru) ile yalnız bir yana işlem (denge bozulur).',
    },
  ],
  gens: [
    // x + a = b, x - a = b, a + x = b
    (r, lv) => {
      const a = r.int(2, lv === 1 ? 9 : 15);
      if (lv === 1) {
        const x = r.int(1, 12);
        return numQ({
          text: `$x + ${a} = ${x + a}$ denklemini çöz. $x$ kaçtır?`,
          viz: { t: 'balance', left: `x + ${a}`, right: `${x + a}`, tilt: 0 },
          ans: x,
          wrong: [x + a + a, x + a, a, x + 1],
          sol: [`İki yandan $${a}$ çıkar.`, `$x = ${x + a} - ${a} = ${x}$`],
        });
      }
      if (lv === 2) {
        const x = r.int(5, 25);
        return numQ({
          text: `$x - ${a} = ${x - a}$ denklemini çöz. $x$ kaçtır?`,
          viz: { t: 'balance', left: `x - ${a}`, right: `${x - a}`, tilt: 0 },
          ans: x,
          wrong: [x - a - a, x - a, a, x + 1],
          sol: [`İki yana $${a}$ ekle.`, `$x = ${x - a} + ${a} = ${x}$`],
        });
      }
      const x = r.int(-12, -1);
      const b = x + a;
      return numQ({
        text: `$${a} + x = ${b}$ denklemini çöz. $x$ kaçtır?`,
        ans: x,
        wrong: [b + a, -x, a - b - 2 * a, b],
        sol: [`İki yandan $${a}$ çıkar.`, `$x = ${b} - ${a} = ${x}$`],
      });
    },
    // ax = b, x/a = b, -ax = b
    (r, lv) => {
      const a = r.int(2, 9);
      if (lv === 1) {
        const x = r.int(2, 12);
        return numQ({
          text: `$${a}x = ${a * x}$ denklemini çöz. $x$ kaçtır?`,
          viz: { t: 'balance', left: `${a}x`, right: `${a * x}`, tilt: 0 },
          ans: x,
          wrong: [a * x - a, a * x + a, a, x + 1],
          sol: [`İki yanı $${a}$ ile böl.`, `$x = ${a * x} : ${a} = ${x}$`],
        });
      }
      if (lv === 2) {
        const b = r.int(2, 9);
        return numQ({
          text: `$\\dfrac{x}{${a}} = ${b}$ denklemini çöz. $x$ kaçtır?`,
          ans: a * b,
          wrong: [a + b, b - a, a * b + a, b],
          sol: [`İki yanı $${a}$ ile çarp.`, `$x = ${b} \\cdot ${a} = ${a * b}$`],
        });
      }
      const x = r.int(2, 12);
      return numQ({
        text: `$-${a}x = ${-a * x}$ denklemini çöz. $x$ kaçtır?`,
        ans: x,
        wrong: [-x, a * x, -a * x, x + a],
        sol: [`İki yanı $-${a}$ ile böl.`, `$x = ${-a * x} : (-${a}) = ${x}$`],
      });
    },
    // which operation / which equation
    (r, lv) => {
      const a = r.int(2, 9);
      if (lv === 3) {
        const x = r.int(2, 9);
        const b = r.int(1, 9);
        const c = a * x + b;
        const right = `$${a}x = ${c - b}$`;
        return mcq({
          text: `$${a}x + ${b} = ${c}$ denkleminin iki yanından $${b}$ çıkarılırsa hangi denklem elde edilir?`,
          right,
          wrong: opts(right, [`$${a}x = ${c + b}$`, `$x = ${c - b}$`, `$${a + b}x = ${c}$`, `$${a}x + ${2 * b} = ${c}$`, `$${a}x = ${c - 2 * b}$`]),
          sol: [`Sol yandan $${b}$ çıkar: $${a}x$`, `Sağ yandan da çıkar: $${c} - ${b} = ${c - b}$`, `Denklem: $${a}x = ${c - b}$`],
        });
      }
      const kinds: [string, string][] = [
        [`x + ${a} = ${a + 5}`, `İki yandan $${a}$ çıkar.`],
        [`x - ${a} = 5`, `İki yana $${a}$ ekle.`],
        [`${a}x = ${a * 4}`, `İki yanı $${a}$ ile böl.`],
        [`\\dfrac{x}{${a}} = 4`, `İki yanı $${a}$ ile çarp.`],
      ];
      const [eq, right] = lv === 1 ? kinds[r.int(0, 1)] : kinds[r.int(0, 3)];
      const pool = [
        `İki yandan $${a}$ çıkar.`,
        `İki yana $${a}$ ekle.`,
        `İki yanı $${a}$ ile böl.`,
        `İki yanı $${a}$ ile çarp.`,
        `Yalnız sol yandan $${a}$ çıkar.`,
        `Yalnız sağ yana $${a}$ ekle.`,
      ];
      return mcq({
        text: `$${eq}$ denkleminde $x$'i yalnız bırakmak için iki yana hangi işlemi yaparsın?`,
        right,
        wrong: opts(right, pool).slice(0, 4),
        sol: ['$x$ ile işlem yapılmış sayı ters işlemle yok edilir.', `Doğru işlem: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Denklem çözme
const denklemCozme: Lesson = {
  id: 'ort-denklem-cozme',
  goal: 'ax + b = c türündeki denklemleri, iki yanında bilinmeyen olanları ve parantezlileri çözebilir, çözümü yerine koyarak denetleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir telefon tarifesinde aylık sabit ücret 20 TL, her GB için 5 TL. Faturan 45 TL. Kaç GB kullandın?\n\nGB sayısına $x$ de: $5x + 20 = 45$. Terazi fikriyle bu denklemi iki adımda çözersin.',
      viz: { t: 'balance', left: '5x + 20', right: '45', tilt: 0 },
    },
    {
      k: 'explain',
      text: '$2x + 3 = 11$ için önce **sabit terimi** yok et: iki yandan $3$ çıkar, $2x = 8$ olur. Sonra **katsayıyı** yok et: iki yanı $2$\'ye böl, $x = 4$.\n\nSürgüyle dene: yalnız $x = 4$ dengeyi kurar.',
      viz: {
        t: 'dyn',
        param: { label: 'x değeri', min: 0, max: 8, value: 2 },
        view: (v) => ({ t: 'balance', left: `2·${v} + 3`, right: '11', tilt: tilt(2 * v + 3, 11) }),
        caption: (v) => `Sol: $2 \\cdot ${v} + 3 = ${2 * v + 3}$. Sağ: $11$.`,
        play: true,
      },
      rule: '$ax + b = c$: önce iki yandan $b$ çıkar, sonra iki yanı $a$\'ya böl.',
    },
    {
      k: 'example',
      text: '$3x - 5 = 16$ denklemini çöz.',
      viz: balanceSteps([
        { l: '3x − 5', r: '16', say: 'Başlangıç: $3x - 5 = 16$.' },
        { l: '3x − 5 + 5', r: '16 + 5', say: 'İki yana $5$ ekle.' },
        { l: '3x', r: '21', say: 'Sabit terim gitti: $3x = 21$.' },
        { l: 'x', r: '7', say: 'İki yanı $3$\'e böl: $x = 7$.' },
      ]),
      lines: ['Sabit terim $-5$. İki yana $5$ ekle: $3x = 21$', 'Katsayı $3$. İki yanı $3$\'e böl: $x = 7$', 'Denetle: $3 \\cdot 7 - 5 = 16$. Doğru.'],
    },
    {
      k: 'quiz',
      text: '$2x + 7 = 15$ denkleminin çözümü kaçtır?',
      viz: { t: 'balance', left: '2x + 7', right: '15', tilt: 0 },
      options: ['$11$', '$4$', '$8$', '$22$'],
      answer: 1,
      why: 'İki yandan $7$ çıkar: $2x = 8$. İki yanı $2$\'ye böl: $x = 4$. $11$, $7$\'yi unutmaktan çıkar.',
    },
    {
      k: 'input',
      text: '$5x - 3 = 22$ denkleminde $x$ kaçtır?',
      viz: { t: 'balance', left: '5x − 3', right: '22', tilt: 0 },
      answer: 5,
      hints: ['Önce iki yana $3$ ekle.', '$5x = 25$ olur. Katsayıyı yok et.'],
      solution: '$5x = 25$, buradan $x = 5$.',
    },
    {
      k: 'explain',
      text: 'Bilinmeyen iki yanda da olabilir: $5x + 2 = 2x + 14$. Önce $x$\'li terimleri tek yana topla: iki yandan $2x$ çıkar.\n\n$3x + 2 = 14$. Sonra $2$ çıkar: $3x = 12$. Böl: $x = 4$.',
      viz: balanceSteps([
        { l: '5x + 2', r: '2x + 14', say: 'Başlangıç: iki kefede de kutu var.' },
        { l: '3x + 2', r: '14', say: 'İki kefeden $2x$ çıkar.' },
        { l: '3x', r: '12', say: 'İki kefeden $2$ çıkar.' },
        { l: 'x', r: '4', say: 'İki yanı $3$\'e böl: $x = 4$.' },
      ]),
      rule: 'Bilinmeyen iki yandaysa önce $x$\'li terimleri tek yana topla, sonra sabitleri öbür yana.',
    },
    {
      k: 'example',
      text: '$7x - 4 = 3x + 12$ denklemini çöz.',
      lines: ['İki yandan $3x$ çıkar: $4x - 4 = 12$', 'İki yana $4$ ekle: $4x = 16$', 'İki yanı $4$\'e böl: $x = 4$', 'Denetle: sol $7 \\cdot 4 - 4 = 24$, sağ $3 \\cdot 4 + 12 = 24$.'],
    },
    {
      k: 'explain',
      text: 'Parantezli denklemde iki yol var. $3(x - 2) = 12$ için:\n\n- İki yanı $3$\'e böl: $x - 2 = 4$, $x = 6$.\n- Parantezi aç: $3x - 6 = 12$, $3x = 18$, $x = 6$.\n\nİki yol aynı sonucu verir.',
      viz: { t: 'balance', left: '3(x − 2)', right: '12', tilt: 0 },
      rule: 'Parantezli denklemde ya iki yanı çarpana böl ya da parantezi aç.',
    },
    {
      k: 'input',
      text: '$2(x + 3) = 18$ denkleminde $x$ kaçtır?',
      viz: { t: 'balance', left: '2(x + 3)', right: '18', tilt: 0 },
      answer: 6,
      hints: ['İki yanı $2$\'ye bölebilirsin.', '$x + 3 = 9$ olur.'],
      solution: '$x + 3 = 9$, buradan $x = 6$. Denetle: $2 \\cdot 9 = 18$.',
    },
    {
      k: 'explain',
      text: 'Çözümü bulunca denklemde **yerine koy**. Sol ve sağ aynı değer çıkmalı.\n\n$2x + 3 = 11$ için $x = 4$: sol $2 \\cdot 4 + 3 = 11$, sağ $11$. Eşit, çözüm doğru. Eşit çıkmazsa hesapta hata vardır.',
      viz: { t: 'balance', left: '2·4 + 3', right: '11', tilt: 0 },
      rule: 'Çözümü denklemde yerine koy: iki yan eşit çıkıyorsa çözüm doğrudur.',
    },
    {
      k: 'quiz',
      text: 'Hangi sayı $3x - 4 = 11$ denkleminin çözümüdür?',
      viz: { t: 'balance', left: '3x − 4', right: '11', tilt: 0 },
      options: ['$x = 3$', '$x = 4$', '$x = 5$', '$x = 7$'],
      answer: 2,
      why: '$x = 5$ için $3 \\cdot 5 - 4 = 11$. Diğerlerinde sol yan $5$, $8$ ve $17$ çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '820 dolayı',
      who: 'el-Hârizmî, Bağdat',
      text: 'Hârizmî, denklem çözmeyi adım adım anlatan bir kitap yazdı. Adındaki *el-cebr* sözü "tamamlama" demektir: eksilen terimi karşıya geçirmek.\n\n**Cebir** sözü bu kitaptan, **algoritma** sözü ise yazarın adından gelir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'plot',
        x: [0, 8],
        y: [0, 70],
        fns: [{ f: (x) => 5 * x + 20, label: 'fatura = 5x + 20', tone: 'acc' }],
        hlines: [45],
        pts: [{ x: 5, y: 45, label: '45 TL', tone: 'ok' }],
        xLabel: 'GB',
        yLabel: 'TL',
        legend: 'br',
      },
      text: 'Fatura, kargo ücreti, taksimetre ve yakıt hesabı hep $ax + b = c$ biçimindedir. Bilinen toplamdan, kullandığın miktarı bulursun.\n\nBir algoritma da böyledir: adımları sırayla uygularsın.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $ax + b = c$: önce $b$\'yi, sonra $a$\'yı yok et.\n- Bilinmeyen iki yandaysa $x$\'leri tek yana topla.\n- Parantezi aç ya da çarpana böl.\n- Çözümü yerine koyarak denetle.\n\nKarıştırma: önce toplama/çıkarma, sonra çarpma/bölme.',
    },
  ],
  gens: [
    // ax + b = c, with fractions at level 3
    (r, lv) => {
      if (lv === 3) {
        const x = r.int(-6, 9);
        const a = r.int(2, 5);
        const d = r.int(2, 5);
        const c = r.int(2, 6);
        const b = c * d - a * x;
        return numQ({
          text: `$\\dfrac{${a}x ${sgn(b)}}{${d}} = ${c}$ denkleminde $x$ kaçtır?`,
          ans: x,
          wrong: [c * d - b, (c - b) / a > 0 ? c - b : c + b, x + 1, (c + b) / a > 0 ? c + b : c * d + b],
          sol: [`İki yanı $${d}$ ile çarp: $${a}x ${sgn(b)} = ${c * d}$`, `$${a}x = ${c * d - b}$`, `$x = ${x}$`],
        });
      }
      const x = lv === 1 ? r.int(1, 9) : r.int(-8, 8);
      const a = r.int(2, 9);
      const b = lv === 1 ? r.int(1, 12) : r.nz(-12, 12);
      const c = a * x + b;
      return numQ({
        text: `$${poly([a, b])} = ${tex(c)}$ denkleminde $x$ kaçtır?`,
        ans: x,
        wrong: [c - b, c + b, c - a * b === c ? x + 1 : (c - a) / 1, x + 1, -x],
        sol: [`İki yandan $${b}$ çıkar: $${a}x = ${tex(c - b)}$`, `İki yanı $${a}$ ile böl: $x = ${x}$`],
      });
    },
    // unknown on both sides
    (r, lv) => {
      const a = r.int(4, 9);
      const c = r.int(1, a - 2);
      const x = lv === 1 ? r.int(1, 8) : r.int(-8, 8);
      const b = lv === 3 ? r.nz(-9, 9) : r.int(1, 9);
      const d = (a - c) * x + b;
      return numQ({
        text: `$${poly([a, b])} = ${poly([c, d])}$ denkleminde $x$ kaçtır?`,
        ans: x,
        wrong: [-x, x + 1, (d + b) / (a + c) === Math.round((d + b) / (a + c)) ? (d + b) / (a + c) : x - 1, d - b],
        sol: [`İki yandan $${c}x$ çıkar: $${poly([a - c, b])} = ${d}$`, `İki yandan $${b}$ çıkar: $${a - c}x = ${d - b}$`, `İki yanı $${a - c}$ ile böl: $x = ${x}$`],
      });
    },
    // with brackets
    (r, lv) => {
      const x = lv === 1 ? r.int(1, 9) : r.int(-7, 9);
      const a = r.int(2, 6);
      if (lv <= 2) {
        const b = lv === 1 ? r.int(1, 8) : r.nz(-8, 8);
        const c = a * (x + b);
        return numQ({
          text: `$${a}(x ${sgn(b)}) = ${tex(c)}$ denkleminde $x$ kaçtır?`,
          ans: x,
          wrong: [c / a + b, c - b, x + 1, -x],
          sol: [`İki yanı $${a}$ ile böl: $x ${sgn(b)} = ${tex(x + b)}$`, `İki yandan $${b}$ çıkar: $x = ${x}$`],
        });
      }
      let c = r.int(1, 5);
      while (c === a) c = r.int(1, 5);
      const b = r.int(1, 6);
      const d = r.int(1, 6);
      const e = (a - c) * x + a * b + c * d;
      return numQ({
        text: `$${a}(x + ${b}) - ${c}(x - ${d}) = ${tex(e)}$ denkleminde $x$ kaçtır?`,
        ans: x,
        wrong: [-x, x + 1, x - 1, (e - a * b + c * d) / (a - c) === Math.round((e - a * b + c * d) / (a - c)) ? (e - a * b + c * d) / (a - c) : x + 2],
        sol: [`Parantezleri aç: $${a}x + ${a * b} - ${c}x + ${c * d} = ${tex(e)}$`, `Sadeleştir: $${poly([a - c, a * b + c * d])} = ${tex(e)}$`, `$${poly([a - c, 0])} = ${tex(e - a * b - c * d)}$, $x = ${x}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Denklem kurma

/** a bar model: Ali is one box x, the father three boxes x; together 48 */
const tape: Geo = {
  t: 'geo',
  pts: { A1: [0, 2], A2: [1, 2], A3: [1, 3], A4: [0, 3], B0: [0, 0], B1: [1, 0], B2: [2, 0], B3: [3, 0], C0: [0, 1], C1: [1, 1], C2: [2, 1], C3: [3, 1] },
  polys: [{ p: 'A1A2A3A4', fill: 'acc' }, { p: 'B0B1C1C0', fill: 'info' }, { p: 'B1B2C2C1', fill: 'info' }, { p: 'B2B3C3C2', fill: 'info' }],
  texts: [{ at: [-0.8, 2.5], s: 'Ali' }, { at: [-0.9, 0.5], s: 'Baba' }, { at: [0.5, 2.5], s: 'x' }, { at: [0.5, 0.5], s: 'x' }, { at: [1.5, 0.5], s: 'x' }, { at: [2.5, 0.5], s: 'x' }, { at: [1.5, -0.6], s: 'İkisi birlikte: 48' }],
  hide: ['A1', 'A2', 'A3', 'A4', 'B0', 'B1', 'B2', 'B3', 'C0', 'C1', 'C2', 'C3'],
};
const denklemProblem: Lesson = {
  id: 'ort-denklem-problem',
  goal: 'Sözel bir problemde bilinmeyeni seçebilir, problemi denkleme çevirip çözebilir ve yanıtı problemde denetleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sayının 3 katının 4 fazlası 19. Bu sayı kaç?\n\nDeneme yanılma uzun sürer. Cümleyi denkleme çevir: $3x + 4 = 19$. Sonra çöz: $x = 5$.\n\nBu derste cümleden denklem kurmayı öğreneceksin.',
      viz: { t: 'balance', left: '3x + 4', right: '19', tilt: 0 },
    },
    {
      k: 'explain',
      text: 'Problem çözerken beş adım izle:\n\n1. Sorulanı bul.\n2. Bilinmeyene $x$ de.\n3. Cümleyi denkleme çevir.\n4. Denklemi çöz.\n5. Yanıtı problemde dene.',
      viz: { t: 'table', head: ['Adım', 'İlk sorudaki hâli'], rows: [['1. Sorulan', 'bir sayı'], ['2. Bilinmeyen', '$x$'], ['3. Denklem', '$3x + 4 = 19$'], ['4. Çözüm', '$x = 5$'], ['5. Deneme', '$3 \\cdot 5 + 4 = 19$']] },
      rule: 'Önce sorulanı bul, bilinmeyene x de, denklemi kur, çöz, sonra problemde dene.',
    },
    {
      k: 'example',
      text: 'Bir sayının 2 katının 5 eksiği 17. Sayı kaçtır?',
      viz: balanceSteps([
        { l: '2x − 5', r: '17', say: 'Cümlenin denklemi: $2x - 5 = 17$.' },
        { l: '2x', r: '22', say: 'İki yana $5$ ekle.' },
        { l: 'x', r: '11', say: 'İki yanı $2$\'ye böl: $x = 11$.' },
      ]),
      lines: ['Sayıya $x$ de. 2 katı: $2x$. 5 eksiği: $2x - 5$.', 'Denklem: $2x - 5 = 17$', 'İki yana $5$ ekle: $2x = 22$', 'İki yanı $2$\'ye böl: $x = 11$', 'Denetle: $2 \\cdot 11 - 5 = 17$. Doğru.'],
    },
    {
      k: 'quiz',
      text: 'Bir sayının 3 fazlasının 4 katı 32. Bu problemin denklemi hangisidir?',
      options: ['$4x + 3 = 32$', '$4(x + 3) = 32$', '$x + 12 = 32$', '$4x - 3 = 32$'],
      answer: 1,
      why: 'Önce "3 fazlası": $x + 3$. Sonra onun 4 katı: $4(x + 3)$. Parantez, toplamanın önce yapıldığını gösterir.',
    },
    {
      k: 'explain',
      text: 'Yaş problemlerinde herkes aynı sürede aynı kadar yaşlanır. Bu yüzden yaş **farkı hiç değişmez**.\n\nSürgüyle kaç yıl sonrasına bak: Ali 10, babası 40 yaşında.',
      viz: {
        t: 'dyn',
        param: { label: 'Kaç yıl sonra', min: 0, max: 10, value: 0 },
        view: (v) => ({ t: 'chart', kind: 'bar', data: [{ label: 'Ali', value: 10 + v, tone: 'acc' }, { label: 'Baba', value: 40 + v, tone: 'info' }], unit: 'yaş', yMax: 50 }),
        caption: (v) => `${v} yıl sonra yaşlar $${10 + v}$ ve $${40 + v}$. Fark hep $30$.`,
        play: true,
      },
      rule: 'Yaş farkı değişmez. Herkes aynı yıl sayısı kadar yaşlanır.',
    },
    {
      k: 'input',
      text: 'Ece\'nin yaşı $x$. Annesi Ece\'nin 3 katı yaşında. 4 yıl sonra annesi Ece\'nin 2 katı olacak. Ece şimdi kaç yaşında?',
      viz: { t: 'table', head: ['Kişi', 'Şimdi', '4 yıl sonra'], rows: [['Ece', '$x$', { s: '?', tone: 'warn' }], ['Anne', '$3x$', { s: '?', tone: 'warn' }]] },
      answer: 4,
      unit: 'yaş',
      hints: ['Şimdi: Ece $x$, anne $3x$. 4 yıl sonra: $x + 4$ ve $3x + 4$.', 'Denklem: $3x + 4 = 2(x + 4)$.'],
      solution: '$3x + 4 = 2x + 8$. İki yandan $2x$ ve $4$ çıkar: $x = 4$.',
    },
    {
      k: 'explain',
      text: 'Para problemlerinde: verilen para $=$ ödenen $+$ para üstü. Adedi $x$ al.\n\nDefter 15 TL ise $x$ defter $15x$ TL eder. 45 TL para üstü kalırsa verilen para $15x + 45$ olur.',
      viz: { t: 'table', head: ['Parça', 'İfade'], rows: [['$x$ defter', '$15x$ TL'], ['Para üstü', '$45$ TL'], ['Verilen para', '$15x + 45$ TL']] },
    },
    {
      k: 'example',
      text: 'Ece 120 TL verdi. Tanesi 15 TL olan defterlerden aldı ve 45 TL para üstü aldı. Kaç defter aldı?',
      viz: balanceSteps([
        { l: '15x + 45', r: '120', say: 'Ödenen ve para üstü, verilen paraya eşit.' },
        { l: '15x', r: '75', say: 'İki yandan $45$ çıkar.' },
        { l: 'x', r: '5', say: 'İki yanı $15$\'e böl: $x = 5$ defter.' },
      ]),
      lines: ['Defter sayısı $x$. Ödenen: $15x$.', 'Verilen $=$ ödenen $+$ para üstü', '$15x + 45 = 120$', 'İki yandan $45$ çıkar: $15x = 75$', '$x = 5$ defter. Denetle: $75 + 45 = 120$.'],
    },
    {
      k: 'input',
      text: 'Bir taksi açılışta 20 TL alıyor ve her km için 8 TL ekliyor. Ücret 100 TL oldu. Kaç km gidildi?',
      viz: { t: 'balance', left: '8x + 20', right: '100', tilt: 0 },
      answer: 10,
      unit: 'km',
      hints: ['Km sayısına $x$ de. Ücret: $8x + 20$.', 'Denklem: $8x + 20 = 100$.'],
      solution: '$8x = 80$, buradan $x = 10$ km.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Bulduğun $x$ her zaman sorulan değildir. Ali $x$ yaşında, babası $3x$, yaşları toplamı 48: $4x = 48$, $x = 12$.\n\nSoru babayı soruyorsa $x$ yetmez: $3x$\'i hesapla. Son satıra sorulanı yaz.',
      viz: tape,
    },
    {
      k: 'quiz',
      text: 'Ali\'nin yaşı $x$, babası 3 katı yaşında ve yaşları toplamı 48. Baba kaç yaşındadır?',
      viz: tape,
      options: ['$12$', '$16$', '$36$', '$24$'],
      answer: 2,
      why: '$x + 3x = 48$, $x = 12$ (Ali). Baba $3 \\cdot 12 = 36$. $12$ Ali\'nin yaşıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 250 dolayı',
      who: 'Diophantos, İskenderiye',
      text: 'Diophantos, Arithmetica adlı eserinde bilinmeyen sayı için kısa bir işaret kullandı. Problemleri denklem gibi yazdı ve çözdü.\n\nBu, sözle anlatılan cebirden sembollü cebire atılan ilk adımdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'table', head: ['Cümle', 'Denklem'], rows: [['Sabit 20 TL, GB başı 5 TL, fatura 45 TL', '$5x + 20 = 45$'], ['2 saatte 120 km yol gidildi', '$2x = 120$']] },
      text: 'Mağaza indirimi, telefon tarifesi, harçlık hesabı, yol ve süre problemleri: hepsi önce cümleyle gelir, sonra denkleme dönüşür.\n\nYazılımcılar da bir isteği önce bir denklem ya da formüle çevirir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sorulanı bul, bilinmeyene $x$ de.\n- Cümleyi denkleme çevir, çöz, problemde dene.\n- Yaş farkı değişmez; verilen $=$ ödenen $+$ para üstü.\n\nKarıştırma: $x$ ile sorulan aynı olmayabilir.',
    },
  ],
  gens: [
    // number problems
    (r, lv) => {
      if (lv === 3) {
        const n = r.int(2, 30);
        const S = 3 * n + 3;
        return numQ({
          text: `Ardışık üç doğal sayının toplamı ${S}. Bu sayıların en büyüğü kaçtır?`,
          ans: n + 2,
          wrong: [n, n + 1, S / 3, S - 2 * n],
          sol: [`Sayılar $x$, $x + 1$, $x + 2$ olsun.`, `$3x + 3 = ${S}$, $3x = ${S - 3}$, $x = ${n}$`, `En büyük sayı: $${n} + 2 = ${n + 2}$`],
        });
      }
      const x = r.int(2, 15);
      const a = r.int(2, 6);
      const b = r.int(2, 9);
      if (lv === 1)
        return numQ({
          text: `Bir sayının ${a} katının ${b} fazlası ${a * x + b}'dir. Bu sayı kaçtır?`,
          ans: x,
          wrong: [a * x + b - a, a * x, a * x + b + b, x + 1],
          sol: [`Sayı $x$: $${a}x + ${b} = ${a * x + b}$`, `$${a}x = ${a * x}$`, `$x = ${x}$`],
        });
      return numQ({
        text: `Bir sayının ${b} fazlasının ${a} katı ${a * (x + b)}'dir. Bu sayı kaçtır?`,
        ans: x,
        wrong: [x + b, a * x, (a * (x + b) - b) / a === Math.round((a * (x + b) - b) / a) ? (a * (x + b) - b) / a : x + 2, a * (x + b) - b],
        sol: [`Sayı $x$: $${a}(x + ${b}) = ${a * (x + b)}$`, `İki yanı $${a}$ ile böl: $x + ${b} = ${x + b}$`, `$x = ${x}$`],
      });
    },
    // age problems
    (r, lv) => {
      const name = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      const abl = { Ali: 'Ali\'den', Ece: 'Ece\'den', Can: 'Can\'dan', Elif: 'Elif\'ten' }[name] as string;
      const gen = { Ali: 'Ali\'nin', Ece: 'Ece\'nin', Can: 'Can\'ın', Elif: 'Elif\'in' }[name] as string;
      const k = r.int(2, 5);
      if (lv === 1) {
        const x = r.int(4, 14);
        return numQ({
          text: `${gen} babası, ${gen} ${k} katı yaşındadır. İkisinin yaşları toplamı ${(k + 1) * x}. Baba kaç yaşındadır?`,
          ans: k * x,
          wrong: [x, (k + 1) * x - k, (k + 1) * x / 2 > 0 ? k * x + k : x, k + x],
          sol: [`${name} $x$, baba $${k}x$ yaşında.`, `$x + ${k}x = ${(k + 1) * x}$, $x = ${x}$`, `Baba: $${k} \\cdot ${x} = ${k * x}$`],
        });
      }
      if (lv === 2) {
        const x = r.int(4, 12);
        const n = r.int(2, 8);
        return numQ({
          text: `${gen} babası, ${gen} ${k} katı yaşındadır. ${n} yıl sonra ikisinin yaşları toplamı ${(k + 1) * x + 2 * n} olacak. ${name} şimdi kaç yaşındadır?`,
          ans: x,
          wrong: [k * x, (k + 1) * x, x + n, x - n],
          sol: [`Şimdi: $x$ ve $${k}x$. ${n} yıl sonra: $x + ${n}$ ve $${k}x + ${n}$.`, `$${k + 1}x + ${2 * n} = ${(k + 1) * x + 2 * n}$`, `$${k + 1}x = ${(k + 1) * x}$, $x = ${x}$`],
        });
      }
      const m = r.int(3, 9);
      const n = r.int(1, m - 1);
      const x = m + n;
      const d = (k - 1) * m;
      return numQ({
        text: `Baba, ${abl} ${d} yaş büyüktür. ${n} yıl önce baba ${gen} ${k} katı yaşındaydı. ${name} şimdi kaç yaşındadır?`,
        ans: x,
        wrong: [m, x + d, m * k, x - n],
        sol: [`${name} şimdi $x$, baba $x + ${d}$. ${n} yıl önce: $x - ${n}$ ve $x + ${d - n}$.`, `$x + ${d - n} = ${k}(x - ${n})$`, `$x + ${d - n} = ${k}x - ${k * n}$, $${k - 1}x = ${d - n + k * n}$`, `$x = ${x}$`],
      });
    },
    // money problems
    (r, lv) => {
      const a = r.int(3, 9);
      if (lv === 1) {
        const x = r.int(3, 12);
        const left = r.int(2, 9) * 5;
        return numQ({
          text: `Can'ın ${a * x + left} TL'si var. Tanesi ${a} TL olan kalemlerden alınca ${left} TL'si kalıyor. Kaç kalem almıştır?`,
          ans: x,
          wrong: [a * x, x + 1, (a * x + left) / a > 0 ? a + left : x, x - 1],
          sol: [`Kalem sayısı $x$: $${a}x + ${left} = ${a * x + left}$`, `$${a}x = ${a * x}$`, `$x = ${x}$`],
        });
      }
      if (lv === 2) {
        const open = r.pick([10, 15, 20, 25]);
        const x = r.int(4, 20);
        return numQ({
          text: `Bir taksi açılışta ${open} TL alıyor ve her km için ${a} TL ekliyor. Ücret ${open + a * x} TL oldu. Kaç km gidilmiştir?`,
          ans: x,
          wrong: [open + a * x, x + 1, (a * x + open) - a, a * x],
          sol: [`Km sayısı $x$: $${a}x + ${open} = ${open + a * x}$`, `$${a}x = ${a * x}$`, `$x = ${x}$`],
        });
      }
      const x = r.int(5, 30);
      const d = r.int(1, 8) * 2;
      return numQ({
        text: `İki kardeşin parası toplam ${2 * x + d} TL. Büyüğünün parası küçüğünden ${d} TL fazla. Küçüğün parası kaç TL'dir?`,
        ans: x,
        wrong: [x + d, 2 * x + d - d, (2 * x + d) / 2 > 0 ? (2 * x + d) / 2 : x, x - d],
        sol: [`Küçük $x$, büyük $x + ${d}$.`, `$x + x + ${d} = ${2 * x + d}$`, `$2x = ${2 * x}$, $x = ${x}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eşitsizlikler
type Op = '<' | '>' | '\\le' | '\\ge';
const SY: Record<Op, string> = { '<': '<', '>': '>', '\\le': '≤', '\\ge': '≥' };
const FLIP: Record<Op, Op> = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' };
const SWAP: Record<Op, Op> = { '<': '\\le', '>': '\\ge', '\\le': '<', '\\ge': '>' };

const esitsizlik: Lesson = {
  id: 'ort-esitsizlik',
  goal: 'Eşitsizlikleri okuyabilir, sayı doğrusunda gösterebilir ve çözebilirsin; negatif sayıyla çarpınca yönün neden değiştiğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Asansörde "en çok 8 kişi" yazıyor. 5 kişi binebilir, 8 kişi de. 9 kişi binemez.\n\nBurada tek bir sayı yok; birçok sayı uygun. Bunu **eşitsizlik** anlatır: kişi sayısı $x \\le 8$.',
      viz: { t: 'numline', min: 0, max: 10, ranges: [{ from: 0, to: 8 }], marks: [{ x: 8, label: '8' }] },
    },
    {
      k: 'explain',
      text: 'İki ifadeyi $<$, $>$, $\\le$ ya da $\\ge$ ile karşılaştırırız. Sivri uç hep küçük sayıya bakar: $3 < 5$ ve $5 > 3$ aynı şeyi söyler.',
      viz: { t: 'table', head: ['İşaret', 'Okunuş'], rows: [['$<$', 'küçüktür'], ['$>$', 'büyüktür'], ['$\\le$', 'küçük veya eşittir'], ['$\\ge$', 'büyük veya eşittir']] },
      rule: 'Sivri uç küçük sayıya bakar. $\\le$ ve $\\ge$ eşitliği de içerir.',
    },
    {
      k: 'quiz',
      text: '$x \\ge 3$ eşitsizliğini hangi sayı **sağlamaz**?',
      options: ['$3$', '$4$', '$2$', '$10$'],
      answer: 2,
      why: '$x \\ge 3$: $x$, $3$\'e eşit ya da ondan büyük olmalı. $3$, $4$ ve $10$ olur; $2$, $3$\'ten küçüktür.',
    },
    {
      k: 'explain',
      text: 'Çözümleri sayı doğrusunda göster. $x > 2$ için $2$ çözüm değil: **boş daire**. $x \\ge 2$ için $2$ çözüm: **dolu daire**. Renkli kısım tüm çözümleri gösterir.',
      viz: {
        t: 'dyn',
        param: { label: 'Eşitlik (0: yok, 1: var)', min: 0, max: 1, value: 0 },
        view: (v) => ({ t: 'numline', min: -2, max: 8, ranges: [{ from: 2, openFrom: v === 0 }], marks: [{ x: 2, label: '2' }] }),
        caption: (v) => (v === 0 ? '$x > 2$: $2$ çözüm değil, boş daire.' : '$x \\ge 2$: $2$ de çözüm, dolu daire.'),
      },
      rule: 'Boş daire: sayı çözüme dahil değil ($<$, $>$). Dolu daire: dahil ($\\le$, $\\ge$).',
    },
    {
      k: 'quiz',
      text: 'Sayı doğrusundaki gösterim hangi eşitsizliktir?',
      viz: { t: 'numline', min: -2, max: 8, ranges: [{ to: 3 }], marks: [{ x: 3, label: '3' }] },
      options: ['$x$ < $3$', '$x$ ≤ $3$', '$x$ > $3$', '$x$ ≥ $3$'],
      answer: 1,
      why: 'Renk $3$\'ten sola gidiyor: $3$\'ten küçükler. Daire dolu: $3$ de çözüm. Yani $x \\le 3$.',
    },
    {
      k: 'example',
      text: '$x + 3 < 8$ eşitsizliğini çöz.',
      viz: { t: 'numline', min: 0, max: 8, ranges: [{ to: 5, openTo: true }], marks: [{ x: 5, label: '5' }] },
      lines: ['Eşitsizlik de terazi gibi: iki yandan $3$ çıkar.', '$x + 3 - 3 < 8 - 3$', '$x < 5$', 'Çözüm: $5$\'ten küçük bütün sayılar.'],
    },
    {
      k: 'explain',
      text: 'İki yana aynı sayıyı eklersen ya da çıkarırsan sıralama bozulmaz: $2 < 5$ ise $2 + 3 < 5 + 3$. Pozitif sayıyla çarparsan da bozulmaz: $2 \\cdot 4 < 5 \\cdot 4$.\n\nYön değişmez.',
      viz: {
        t: 'dyn',
        param: { label: 'Eklenen sayı', min: -3, max: 5, value: 3 },
        view: (v) => ({ t: 'numline', min: -2, max: 11, marks: [{ x: 2 + v, label: `${2 + v}`, tone: 'acc' }, { x: 5 + v, label: `${5 + v}`, tone: 'info' }] }),
        caption: (v) => `$2 ${v < 0 ? '-' : '+'} ${Math.abs(v)} = ${2 + v}$ ve $5 ${v < 0 ? '-' : '+'} ${Math.abs(v)} = ${5 + v}$: hâlâ $${2 + v} < ${5 + v}$`,
        play: true,
      },
      rule: 'Toplama, çıkarma, pozitif sayıyla çarpma veya bölme eşitsizliğin yönünü değiştirmez.',
    },
    {
      k: 'input',
      text: '$x + 4 \\le 9$ eşitsizliğini sağlayan kaç doğal sayı vardır?',
      answer: 6,
      hints: ['Önce eşitsizliği çöz: iki yandan $4$ çıkar.', 'Doğal sayılar $0$\'dan başlar.'],
      solution: '$x \\le 5$. Doğal sayılar: $0, 1, 2, 3, 4, 5$. Toplam $6$ tane.',
    },
    {
      k: 'explain',
      text: '**Negatif** sayıyla çarparsan ya da bölersen yön **değişir**. Çünkü negatifle çarpmak sayı doğrusunda sayıyı sıfırın öbür yanına aynalar; sıra tersine döner.\n\n$2 < 5$ iken $-2 > -5$. Çarpanı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Çarpan', min: -4, max: -1, value: -1 },
        view: (v) => ({
          t: 'numline',
          min: -22,
          max: 6,
          labelEvery: 4,
          marks: [{ x: 2, label: '2', tone: 'dim' }, { x: 5, label: '5', tone: 'dim' }, { x: 2 * v, label: `${2 * v}`, tone: 'warn' }, { x: 5 * v, label: `${5 * v}`, tone: 'warn' }],
        }),
        caption: (v) => `$2 < 5$ iken $${2 * v} > ${5 * v}$`,
        play: true,
      },
      rule: 'Negatif sayıyla çarpınca veya bölünce eşitsizliğin yönü değişir.',
    },
    {
      k: 'example',
      text: '$-2x < 6$ eşitsizliğini çöz.',
      viz: { t: 'numline', min: -6, max: 4, ranges: [{ from: -3, openFrom: true }], marks: [{ x: -3, label: '-3' }] },
      lines: ['İki yanı $-2$\'ye böl.', '$-2$ negatif: yön değişir, $<$ yerine $>$ yazılır.', '$x > -3$', 'Denetle: $x = 0$ için $-2 \\cdot 0 = 0 < 6$. Doğru.'],
    },
    {
      k: 'input',
      text: '$-3x \\ge 12$ eşitsizliğini sağlayan en büyük tam sayı kaçtır?',
      answer: -4,
      hints: ['İki yanı $-3$\'e böl; yönü çevirmeyi unutma.', '$12 : (-3)$ kaçtır?'],
      solution: '$x \\le -4$. Bu aralıktaki en büyük tam sayı $-4$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1631',
      who: 'Thomas Harriot, İngiltere',
      text: 'Aynı yıl iki kitap basıldı. Oughtred\'in kitabında çarpma için $\\times$ işareti vardı. Harriot\'ın ölümünden sonra basılan kitabında ise $<$ ve $>$ işaretleri.\n\nBu işaretler bugün de aynı.',
      viz: { t: 'table', head: ['İşaret', 'Anlamı', 'Kitap'], rows: [['$<$, $>$', 'küçüktür, büyüktür', 'Harriot, 1631'], ['$\\times$', 'çarpma', 'Oughtred, 1631']] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'numline', min: 0, max: 120, step: 10, ranges: [{ from: 0, to: 90 }], marks: [{ x: 90, label: '90 km/sa' }] },
      text: 'Yaş sınırı (en az 18), asansör kapasitesi (en çok 8 kişi), hız sınırı ($x \\le 90$ km/sa), bütçe (en çok 200 TL): hepsi eşitsizliktir.\n\nTelefonda pil yüzde 20\'nin altına inince çıkan uyarı da bir eşitsizliktir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'table', head: ['Eşitsizlik', 'Sayı doğrusunda'], rows: [['$x > 2$', '$2$\'de boş daire'], ['$x \\ge 2$', '$2$\'de dolu daire'], ['$-x < 3$', 'yön döner: $x > -3$']] },
      text: '- $<$, $>$, $\\le$, $\\ge$: sivri uç küçüğe bakar.\n- Boş daire: dahil değil. Dolu daire: dahil.\n- Negatifle çarpınca ya da bölünce yön değişir.\n\nKarıştırma: $x > 2$ (2 yok) ile $x \\ge 2$ (2 var).',
    },
  ],
  gens: [
    // solve
    (r, lv) => {
      const ops: Op[] = ['<', '>', '\\le', '\\ge'];
      const op = r.pick(ops);
      const f = (o: Op, v: number) => `$x$ ${SY[o]} $${tex(v)}$`;
      if (lv === 1) {
        const a = r.int(2, 9);
        const v = r.int(1, 12);
        const b = v + a;
        return mcq({
          text: `$x + ${a} ${op} ${b}$ eşitsizliğinin çözümü hangisidir?`,
          right: f(op, v),
          wrong: opts(f(op, v), [f(FLIP[op], v), f(op, a + b), f(SWAP[op], v), f(FLIP[op], a + b), f(op, v + 1)]),
          sol: [`İki yandan $${a}$ çıkar: $x ${op} ${b} - ${a}$`, `Sonuç: $x ${op} ${v}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 6);
        const v = r.int(1, 9);
        return mcq({
          text: `$${a}x ${op} ${a * v}$ eşitsizliğinin çözümü hangisidir?`,
          right: f(op, v),
          wrong: opts(f(op, v), [f(FLIP[op], v), f(op, a * v), f(SWAP[op], v), f(op, v + a), f(FLIP[op], a * v)]),
          sol: [`İki yanı $${a}$ ile böl (pozitif, yön değişmez).`, `Sonuç: $x ${op} ${v}$`],
        });
      }
      const a = r.int(2, 5);
      const w = r.int(1, 6);
      const b = r.int(1, 9);
      const c = b + a * w;
      const right = f(FLIP[op], -w);
      return mcq({
        text: `$-${a}x + ${b} ${op} ${c}$ eşitsizliğinin çözümü hangisidir?`,
        right,
        wrong: opts(right, [f(op, -w), f(FLIP[op], w), f(op, w), f(FLIP[op], -w - 1), f(SWAP[FLIP[op]], -w)]),
        sol: [`İki yandan $${b}$ çıkar: $-${a}x ${op} ${a * w}$`, `$-${a}$ ile bölünce yön değişir: $x ${FLIP[op]} ${-w}$`],
      });
    },
    // how many integers
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-6, 3);
        const b = a + r.int(3, 9);
        return numQ({
          text: `$${a} < x \\le ${b}$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
          ans: b - a,
          wrong: [b - a + 1, b - a - 1, b + a, b],
          sol: [`$x$, $${a}$ sayısından büyük ve $${b}$ sayısına eşit ya da küçük.`, `Sayılar: $${a + 1}$ ile $${b}$ arasında, uçlar dahil.`, `Sayısı: $${b} - (${a}) = ${b - a}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 6);
        const v = r.int(3, 10);
        const b = r.int(1, 9);
        const le = r.bool();
        return numQ({
          text: `$x$ bir doğal sayıdır. $${a}x + ${b} ${le ? '\\le' : '<'} ${a * v + b}$ eşitsizliğini sağlayan kaç $x$ vardır?`,
          ans: le ? v + 1 : v,
          wrong: [le ? v : v + 1, v - 1, v + 2, a * v],
          sol: [`İki yandan $${b}$ çıkar: $${a}x ${le ? '\\le' : '<'} ${a * v}$`, `$${a}$ ile böl: $x ${le ? '\\le' : '<'} ${v}$`, `Doğal sayılar $0$'dan başlar: ${le ? `$0, 1, \\dots, ${v}$` : `$0, 1, \\dots, ${v - 1}$`}`, `Sayısı: $${le ? v + 1 : v}$`],
        });
      }
      const a = r.int(2, 4);
      const ub = r.int(2, 7);
      const lb = r.int(-6, -1);
      const b = r.int(1, 9);
      const c = b - a * ub;
      return numQ({
        text: `$x$ bir tam sayıdır. $${poly([-a, b])} \\ge ${tex(c)}$ ve $x > ${lb}$ koşullarını sağlayan kaç $x$ vardır?`,
        ans: ub - lb,
        wrong: [ub - lb + 1, ub - lb - 1, ub + lb, ub],
        sol: [`İlk eşitsizlikte iki yandan $${b}$ çıkar: $-${a}x \\ge ${tex(c - b)}$`, `$-${a}$ ile bölünce yön değişir: $x \\le ${ub}$`, `$${lb} < x \\le ${ub}$ aralığı: $${lb + 1}$'den $${ub}$ ile kadar`, `Sayısı: $${ub} - (${lb}) = ${ub - lb}$`],
      });
    },
    // number line to inequality
    (r, lv) => {
      const a = r.int(-4, 4);
      if (lv === 3) {
        const b = a + r.int(2, 6);
        const right = `$${a}$ ≤ $x$ < $${b}$`;
        return mcq({
          text: 'Sayı doğrusundaki gösterim hangi eşitsizliktir?',
          viz: { t: 'numline', min: a - 3, max: b + 3, ranges: [{ from: a, to: b, openTo: true }], marks: [{ x: a, label: `${a}` }, { x: b, label: `${b}` }] },
          right,
          wrong: opts(right, [`$${a}$ < $x$ ≤ $${b}$`, `$${a}$ ≤ $x$ ≤ $${b}$`, `$${a}$ < $x$ < $${b}$`, `$${b}$ ≤ $x$ < $${a + 8}$`]),
          sol: [`$${a}$ dolu daire: $${a}$ dahil.`, `$${b}$ boş daire: $${b}$ dahil değil.`, `Gösterim: $${a} \\le x < ${b}$`],
        });
      }
      const op = lv === 1 ? r.pick<Op>(['<', '>']) : r.pick<Op>(['\\le', '\\ge']);
      const right = `$x$ ${SY[op]} $${a}$`;
      const range = op === '<' || op === '\\le' ? { to: a, openTo: op === '<' } : { from: a, openFrom: op === '>' };
      return mcq({
        text: 'Sayı doğrusundaki gösterim hangi eşitsizliktir?',
        viz: { t: 'numline', min: a - 5, max: a + 5, ranges: [range], marks: [{ x: a, label: `${a}` }] },
        right,
        wrong: opts(right, [`$x$ ${SY[FLIP[op]]} $${a}$`, `$x$ ${SY[SWAP[op]]} $${a}$`, `$x$ ${SY[SWAP[FLIP[op]]]} $${a}$`, `$x$ ${SY[op]} $${-a === a ? a + 1 : -a}$`]),
        sol: [`Daire ${op === '<' || op === '>' ? 'boş: sayı dahil değil' : 'dolu: sayı dahil'}.`, `Renk ${op === '<' || op === '\\le' ? 'sola' : 'sağa'} gidiyor.`, `Gösterim: $x ${op} ${a}$`],
      });
    },
  ],
};

export default [degisken, cebirselIfade, denklemTerazi, denklemCozme, denklemProblem, esitsizlik] satisfies Lesson[];

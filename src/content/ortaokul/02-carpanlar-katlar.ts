// Ortaokul · Çarpanlar ve katlar
import type { Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { divisors, gcd, isPrime, lcm, primeFactors } from '../../core/num';

// prime factorisation helpers (exponent maps) for the solution lines
const facMap = (n: number): Map<number, number> => {
  const m = new Map<number, number>();
  for (const p of primeFactors(n)) m.set(p, (m.get(p) ?? 0) + 1);
  return m;
};
const mapTex = (m: Map<number, number>): string => [...m].map(([p, e]) => (e > 1 ? `${p}^{${e}}` : String(p))).join(' \\cdot ');
const mapVal = (m: Map<number, number>): number => [...m].reduce((a, [p, e]) => a * p ** e, 1);
const facTex = (n: number): string => mapTex(facMap(n));
/** common prime factors with the smallest exponents (EBOB) or all prime factors with the largest exponents (EKOK) */
function combine(nums: number[], kind: 'min' | 'max'): Map<number, number> {
  const maps = nums.map(facMap);
  const primes = new Set(maps.flatMap((m) => [...m.keys()]));
  const out = new Map<number, number>();
  for (const p of [...primes].sort((a, b) => a - b)) {
    const es = maps.map((m) => m.get(p) ?? 0);
    const e = kind === 'min' ? Math.min(...es) : Math.max(...es);
    if (e > 0) out.set(p, e);
  }
  return out;
}

// ---------------------------------------------------------------- Çarpan ve kat
const carpanKat: Lesson = {
  id: 'ort-carpan-kat',
  goal: 'Bir sayının çarpanlarını ve katlarını yazabilir, çarpan çiftlerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '12 öğrenciyi eşit sayıda sıralara oturtacaksın. 3 sıra olabilir: her sırada 4 kişi. 5 sıra olmaz: 12 öğrenci 5 sıraya eşit dağılmaz.\n\nHangi sıra sayılarının uyduğunu bulmak için **çarpan** fikri gerekir.',
      viz: { t: 'array', rows: 3, cols: 4 },
    },
    {
      k: 'explain',
      text: '$12 = 3 \\cdot 4$ yazabilirsin. Bu çarpımdaki $3$ ve $4$, $12$\'nin **çarpanlarıdır**.\n\nÇarpanlara **bölen** de denir: $12$, $3$\'e ve $4$\'e kalansız (artık kalmadan) bölünür.',
      viz: { t: 'array', rows: 3, cols: 4, markRows: 1 },
      rule: 'Bir sayıyı kalansız bölen her sayı, o sayının çarpanıdır (bölenidir).',
    },
    {
      k: 'explain',
      text: 'Çarpımı $12$ olan bütün çiftleri 1\'den başlayarak yaz. Çiftlerdeki sayılar çarpanlardır:\n\n$12$\'nin çarpanları: $1, 2, 3, 4, 6, 12$.\n\n$1$ ve sayının kendisi her sayının çarpanıdır.',
      viz: {
        t: 'table',
        head: ['Küçük', 'Büyük', 'Çarpım'],
        rows: [
          ['$1$', '$12$', '$12$'],
          ['$2$', '$6$', '$12$'],
          ['$3$', '$4$', '$12$'],
        ],
      },
      rule: 'Çarpanları bulmak için çarpımı o sayı olan çiftleri 1\'den başlayarak yaz. 1 ve sayının kendisi hep çarpandır.',
    },
    {
      k: 'quiz',
      text: 'Hangisi $10$ sayısının çarpanı **değildir**?',
      options: ['$1$', '$2$', '$4$', '$5$'],
      answer: 2,
      why: '$10 = 1 \\cdot 10 = 2 \\cdot 5$. Çarpanlar $1, 2, 5, 10$. $10 \\div 4$ işleminde kalan $2$ olur; $4$ çarpan değildir.',
    },
    {
      k: 'example',
      text: '$36$ sayısının bütün çarpanlarını bul.',
      lines: [
        '$1 \\cdot 36$: çarpanlar $1$ ve $36$',
        '$2 \\cdot 18$: çarpanlar $2$ ve $18$',
        '$3 \\cdot 12$ ve $4 \\cdot 9$: çarpanlar $3, 12, 4, 9$',
        '$5$ bölmez (kalan $1$). $6 \\cdot 6$: çarpan $6$. Aynı sayıyı bir kez yaz.',
        '$7$ ve $8$ bölmez. Sonraki çarpan $9$; onu zaten yazdık. Dur.',
        'Çarpanlar: $1, 2, 3, 4, 6, 9, 12, 18, 36$ (9 tane)',
      ],
    },
    {
      k: 'input',
      text: '$20$ sayısının kaç çarpanı vardır?',
      answer: 6,
      hints: ['Çarpımı $20$ olan çiftleri yaz: $1 \\cdot 20$, $2 \\cdot 10$, ...', '$3$, $20$\'yi bölmez. Sonraki bölen $4$.'],
      solution: 'Çiftler: $1 \\cdot 20$, $2 \\cdot 10$, $4 \\cdot 5$. Çarpanlar: $1, 2, 4, 5, 10, 20$. Toplam $6$ çarpan.',
    },
    {
      k: 'explain',
      text: 'Bir sayıyı $1, 2, 3, \\dots$ ile çarparsan **katlarını** bulursun.\n\n$4$\'ün katları: $4, 8, 12, 16, \\dots$ Katlar sonsuza kadar sürer.',
      viz: {
        t: 'numline',
        min: 0,
        max: 24,
        step: 4,
        labelEvery: 1,
        jumps: [4, 8, 12, 16, 20, 24].map((x) => ({ from: x - 4, to: x, label: '+4' })),
      },
      rule: 'Bir sayının katları, sayıyı 1, 2, 3, ... ile çarparak bulunur. Katlar sonsuz çoktur.',
    },
    {
      k: 'explain',
      text: 'Çarpan ve kat aynı çarpımın iki yüzüdür: $3 \\cdot 4 = 12$.\n\n$3$, $12$\'nin çarpanıdır. $12$ ise $3$\'ün katıdır. Sürgüyle $4$\'ün katlarını say.',
      viz: {
        t: 'dyn',
        param: { label: 'Kaçıncı kat', min: 1, max: 8, value: 3 },
        view: (v) => ({
          t: 'numline',
          min: 0,
          max: 32,
          step: 4,
          labelEvery: 2,
          marks: Array.from({ length: v }, (_, i) => ({ x: 4 * (i + 1), label: String(4 * (i + 1)), tone: i + 1 === v ? 'ok' : 'info' })),
        }),
        caption: (v) => `$4 \\cdot ${v} = ${4 * v}$ sayısı $4$ sayısının ${v}. katıdır.`,
      },
      rule: '$a$, $b$ sayısının çarpanı ise $b$, $a$ sayısının katıdır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Çarpanlar sayıdan büyük olamaz; sayısı **sonludur**. Katlar sayıdan küçük olamaz; sayısı **sonsuzdur**.\n\n$24$, $12$\'nin katıdır ama çarpanı değildir. Bir sayının en küçük katı kendisidir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi $7$ sayısının katıdır?',
      options: ['$27$', '$36$', '$45$', '$35$'],
      answer: 3,
      why: '$35 = 7 \\cdot 5$. Diğerlerini $7$\'ye bölünce kalan çıkar: $27 = 7 \\cdot 3 + 6$, $36 = 7 \\cdot 5 + 1$, $45 = 7 \\cdot 6 + 3$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1977',
      who: 'Rivest, Shamir ve Adleman',
      text: 'İki büyük asal sayıyı çarpmak kolaydır. Çarpımı yeniden çarpanlarına ayırmak ise çok zordur.\n\nRSA şifrelemesi bu farka dayanır. Çarpan bulmak bugün internet güvenliğinin temelidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sıra düzeni: 24 sandalye 1, 2, 3, 4, 6, 8, 12 veya 24 eşit sıraya dizilir. Bunlar $24$\'ün çarpanlarıdır.\n- Otobüs her 15 dakikada bir kalkarsa kalkış dakikaları $15$\'in katlarıdır.\n- Takvimde her 7 gün sonra aynı gün gelir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çarpan (bölen): sayıyı kalansız bölen sayı. Sonlu sayıdadır.\n- Kat: sayıyı $1, 2, 3, \\dots$ ile çarpınca çıkan sayı. Sonsuz çoktur.\n\nKarıştırma: **çarpan** küçük (en çok sayının kendisi), **kat** büyük (en az sayının kendisi) olur.',
    },
  ],
  gens: [
    // count the divisors
    (r, lv) => {
      const n = lv === 1 ? r.pick([12, 16, 18, 20, 24, 28, 30]) : lv === 2 ? r.int(31, 60) : r.int(61, 120);
      const d = divisors(n);
      const half = d.slice(0, Math.ceil(d.length / 2));
      return numQ({
        text: `$${n}$ sayısının kaç çarpanı vardır?`,
        ans: d.length,
        wrong: [d.length - 2, d.length - 1, d.length + 1, Math.floor(d.length / 2)],
        sol: [`Çarpımı $${n}$ olan çiftleri 1'den başlayarak yaz.`, `Çiftler: ${half.map((x) => `$${x} \\cdot ${n / x}$`).join(', ')}`, `Çarpanlar: $${d.join(', ')}$`, `Toplam $${d.length}$ çarpan var.`],
      });
    },
    // which number is a multiple
    (r, lv) => {
      const a = lv === 1 ? r.int(3, 9) : lv === 2 ? r.int(6, 15) : r.int(11, 19);
      const k = lv === 1 ? r.int(3, 9) : r.int(6, 14);
      const right = a * k;
      const cand = [right + 1, right - 1, right + 2, right - 2, a + k, right + a - 1, right - a + 1, right + 3, right - 3].filter((c) => c > 0 && c % a !== 0);
      const wrong = [...new Set(cand)].slice(0, 4);
      return mcq({
        text: `Aşağıdakilerden hangisi $${a}$ sayısının katıdır?`,
        right: `$${right}$`,
        wrong: wrong.map((c) => `$${c}$`),
        sol: ['Bir sayının katı, o sayıyı doğal sayılarla çarparak bulunur.', `$${right} = ${a} \\cdot ${k}$ olduğundan $${right}$, $${a}$ ile kalansız bölünür.`, 'Diğer şıkları $' + a + '$ ile bölünce kalan çıkar.'],
      });
    },
    // how many multiples in a range
    (r, lv) => {
      const a = lv === 1 ? r.int(3, 9) : lv === 2 ? r.int(6, 15) : r.int(11, 19);
      const lo = lv === 3 ? 100 : 1;
      const hi = lv === 1 ? 50 : lv === 2 ? 100 : 200;
      const k1 = Math.ceil(lo / a);
      const k2 = Math.floor(hi / a);
      const ans = k2 - k1 + 1;
      return numQ({
        text: `${lo} ile ${hi} arasında (ikisi dahil) $${a}$ sayısının katı olan kaç sayı vardır?`,
        ans,
        wrong: [ans - 1, ans + 1, Math.floor((hi - lo) / a), Math.ceil(hi / a)],
        sol: [`Katlar $${a} \\cdot 1$, $${a} \\cdot 2$, ... biçimindedir.`, `En küçük kat: $${a} \\cdot ${k1} = ${a * k1}$`, `En büyük kat: $${a} \\cdot ${k2} = ${a * k2}$`, `Çarpanlar $${k1}$'den $${k2}$'ye kadar: $${k2} - ${k1} + 1 = ${ans}$ kat var.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bölünebilme kuralları
const bolunebilme: Lesson = {
  id: 'ort-bolunebilme',
  goal: '2, 3, 4, 5, 6, 9 ve 10 ile bölünebilme kurallarını nedenleriyle birlikte uygulayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '1248 çikolatayı 3 arkadaşa eşit paylaştıracaksın. Uzun bölme yapmadan paylaşılıp paylaşılmayacağını anlamak ister misin?\n\n**Bölünebilme kuralları** bunu birkaç saniyede söyler. Bir sayı kalansız bölünüyorsa o sayıya **bölünür** denir.',
    },
    {
      k: 'explain',
      text: 'Her sayı, onlukların toplamı artı son rakamdır: $47 = 40 + 7$.\n\n$40$, $10$\'un katıdır; $2$\'ye, $5$\'e ve $10$\'a bölünür. Bölünüp bölünmediğini yalnız son rakam belirler.',
      viz: {
        t: 'table',
        head: ['Bölen', 'Son rakam'],
        rows: [
          ['$2$', '$0, 2, 4, 6, 8$'],
          ['$5$', '$0, 5$'],
          ['$10$', '$0$'],
        ],
      },
      rule: 'Son rakam çift ise sayı 2 ile, 0 veya 5 ise 5 ile, 0 ise 10 ile bölünür.',
    },
    {
      k: 'quiz',
      text: 'Hangi sayı $5$ ile kalansız bölünür?',
      options: ['$1342$', '$2705$', '$3418$', '$906$'],
      answer: 1,
      why: 'Son rakamı $0$ veya $5$ olan sayı $5$\'e bölünür. $2705$ bu kurala uyar. Diğerlerinin son rakamı $2, 8, 6$.',
    },
    {
      k: 'explain',
      text: '$100 = 4 \\cdot 25$ olduğu için yüzlüklerin hepsi $4$\'e bölünür. $2316 = 2300 + 16$ sayısında yalnız son iki basamak ($16$) önemlidir.\n\n$16$, $4$\'e bölünür; öyleyse $2316$ da bölünür.',
      rule: 'Son iki basamaktan oluşan sayı 4 ile bölünüyorsa sayı 4 ile bölünür.',
    },
    {
      k: 'explain',
      text: '$10 = 9 + 1$ ve $100 = 99 + 1$. Her basamak değeri, 9\'un katı artı 1\'dir.\n\n$$234 = (2 \\cdot 99 + 3 \\cdot 9) + (2 + 3 + 4)$$\n\nİlk parantez $9$\'un katıdır. Geriye rakamlar toplamı kalır. Sayı ile rakamlar toplamı, $3$ ve $9$ ile bölününce aynı kalanı verir.',
      rule: 'Rakamlar toplamı 3\'ün katıysa sayı 3 ile, 9\'un katıysa 9 ile bölünür.',
    },
    {
      k: 'example',
      text: '$7524$ sayısı hangi sayılara bölünür? ($2, 3, 4, 5, 9$ için bak.)',
      lines: [
        'Rakamlar toplamı: $7 + 5 + 2 + 4 = 18$',
        '$18$, $3$\'ün katı: sayı $3$ ile bölünür.',
        '$18$, $9$\'un katı: sayı $9$ ile bölünür.',
        'Son rakam $4$ çift: sayı $2$ ile bölünür.',
        'Son iki basamak $24$, $4$\'ün katı: sayı $4$ ile bölünür.',
        'Son rakam $0$ veya $5$ değil: sayı $5$ ile bölünmez.',
      ],
    },
    {
      k: 'explain',
      text: '$6 = 2 \\cdot 3$. Hem $2$\'ye hem $3$\'e bölünen sayı $6$\'ya bölünür.\n\nNeden: $2$ ve $3$\'ün ortak böleni yoktur. Sayıda hem $2$ hem $3$ vardır; ikisi çarpılarak $6$ oluşur.',
      rule: 'Hem 2 hem 3 ile bölünen sayı 6 ile bölünür.',
    },
    {
      k: 'input',
      text: '$52\\square$ üç basamaklı sayısı $9$ ile kalansız bölünüyor. Kutuya hangi rakam gelir?',
      answer: 2,
      hints: ['$9$ ile bölünme kuralını hatırla: rakamlar toplamı.', 'Bilinen rakamlar: $5 + 2 = 7$. Toplamın $9$\'un katı olması için kaç eklemelisin?'],
      solution: '$5 + 2 + \\square$ toplamı $9$\'un katı olmalı. $7 + 2 = 9$. Kutuya $2$ gelir: $522 = 9 \\cdot 58$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$12$ hem $2$ hem $4$ ile bölünür ama $8$ ile bölünmez. $2$ ve $4$\'ün ortak böleni olduğu için "$2 \\cdot 4$" kuralı çalışmaz.\n\nOrtak böleni olmayan çiftte çalışır: hem $3$ hem $4$ ile bölünen sayı $12$ ile bölünür.',
    },
    {
      k: 'quiz',
      text: 'Hangi sayı $6$ ile kalansız bölünür?',
      options: ['$124$', '$135$', '$246$', '$382$'],
      answer: 2,
      why: '$246$ çifttir ($2$ ile bölünür) ve rakamlar toplamı $12$ ($3$ ile bölünür). $124$ ve $382$ çift ama $3$\'e bölünmez; $135$ tek.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'Orta Çağ',
      who: 'Hint ve İslam dünyası hesapçıları',
      text: 'Hesapçılar toplama ve çarpma sonuçlarını dokuzla sınardı: rakamları toplayıp $9$\'a bölünce kalanı bulurlardı. İşlemin kalanı ile sonucun kalanı uyuşmuyorsa hata vardı.\n\nBu sınama $9$ kuralına dayanır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Takvim: 4 ile bölünen yıllar çoğunlukla artık yıldır. $2024$: son iki basamak $24$, $4$\'e bölünür.\n- Barkodun son rakamı kontrol rakamıdır; hesap, $10$ ile bölünme kuralına dayanır.\n- Kesir sadeleştirirken önce hangi sayıya bölebileceğini bu kurallarla görürsün.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $2, 5, 10$: son rakama bak.\n- $4$: son iki basamağa bak.\n- $3, 9$: rakamlar toplamına bak.\n- $6$: hem $2$ hem $3$ ile bölünmeli.\n\nKarıştırma: $3$ ve $9$ rakamlar toplamına, $2$ ve $5$ son rakama bakar.',
    },
  ],
  gens: [
    // the smallest digit that makes the number divisible
    (r, lv) => {
      const ms = lv === 1 ? [3, 9] : lv === 2 ? [3, 6, 9] : [4, 6, 9, 12, 18];
      const len = lv === 1 ? 3 : lv === 2 ? 4 : 5;
      const rules: Record<number, string> = {
        3: 'Rakamlar toplamı $3$\'ün katı olmalı.',
        9: 'Rakamlar toplamı $9$\'un katı olmalı.',
        4: 'Son iki basamaktan oluşan sayı $4$\'ün katı olmalı.',
        6: 'Sayı çift olmalı ve rakamlar toplamı $3$\'ün katı olmalı.',
        12: 'Sayı hem $3$ hem $4$ ile bölünmeli.',
        18: 'Sayı çift olmalı ve rakamlar toplamı $9$\'un katı olmalı.',
      };
      for (let tries = 0; tries < 300; tries++) {
        const m = r.pick(ms);
        const digits = Array.from({ length: len }, () => r.int(0, 9));
        digits[0] = r.int(1, 9);
        const hole = r.int(1, len - 1);
        const valid: number[] = [];
        for (let d = 0; d <= 9; d++) {
          const t = digits.map((x, i) => (i === hole ? d : x));
          if (Number(t.join('')) % m === 0) valid.push(d);
        }
        if (!valid.length) continue;
        const ans = valid[0];
        const invalid = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !valid.includes(d)));
        const last = valid[valid.length - 1];
        const wrong = last !== ans ? [last, ...invalid] : invalid;
        const shown = digits.map((x, i) => (i === hole ? '\\square' : String(x))).join('');
        const rest = digits.reduce((s, x, i) => (i === hole ? s : s + x), 0);
        const sol = [`Kural: ${rules[m]}`];
        if (m !== 4 && m !== 12) sol.push(`Kutu dışındaki rakamların toplamı: $${rest}$`);
        sol.push(`Kutuya gelebilecek rakamlar: $${valid.join(', ')}$`, `En küçüğü: $${ans}$`);
        return numQ({
          text: `Aşağıdaki sayı $${m}$ ile kalansız bölünüyor. Kutuya gelebilecek **en küçük** rakam kaçtır?\n\n$$${shown}$$`,
          ans,
          wrong,
          sol,
        });
      }
      throw new Error('no question found');
    },
    // which number is divisible by m
    (r, lv) => {
      const m = r.pick(lv === 1 ? [4, 6, 9] : lv === 2 ? [4, 6, 9, 12] : [4, 6, 9, 12, 18]);
      const lo = lv === 3 ? 1000 : 100;
      const hi = lv === 3 ? 9999 : 999;
      const rules: Record<number, string> = {
        4: 'Son iki basamak $4$ ile bölünmeli.',
        6: 'Sayı hem $2$ hem $3$ ile bölünmeli.',
        9: 'Rakamlar toplamı $9$\'un katı olmalı.',
        12: 'Sayı hem $3$ hem $4$ ile bölünmeli.',
        18: 'Sayı hem $2$ hem $9$ ile bölünmeli.',
      };
      const weak = (n: number): boolean => {
        if (m === 4) return n % 2 === 0;
        if (m === 6) return n % 2 === 0 || n % 3 === 0;
        if (m === 9) return n % 3 === 0;
        if (m === 12) return n % 6 === 0 || n % 4 === 0;
        return n % 9 === 0 || n % 6 === 0;
      };
      const right = m * r.int(Math.ceil(lo / m), Math.floor(hi / m));
      const wrong = new Set<number>();
      for (let i = 0; i < 4000 && wrong.size < 4; i++) {
        const n = r.int(lo, hi);
        if (n % m !== 0 && weak(n)) wrong.add(n);
      }
      return mcq({
        text: `Aşağıdaki sayılardan hangisi $${m}$ ile kalansız bölünür?`,
        right: `$${right}$`,
        wrong: [...wrong].map((n) => `$${n}$`),
        sol: [`Kural: ${rules[m]}`, `$${right}$ bu kurala uyar.`, 'Diğer şıklar kuralın yalnız bir kısmını sağlar; kalan çıkar.'],
      });
    },
    // the remainder from the rule
    (r, lv) => {
      const m = lv === 1 ? 3 : lv === 2 ? 9 : r.pick([4, 9]);
      const len = lv === 1 ? 3 : lv === 2 ? 4 : 5;
      for (let tries = 0; tries < 300; tries++) {
        const n = r.int(10 ** (len - 1), 10 ** len - 1);
        const ans = n % m;
        if (ans === 0) continue;
        const ds = String(n).split('').map(Number);
        const s = ds.reduce((a, b) => a + b, 0);
        const last2 = n % 100;
        const sol =
          m === 4
            ? [`$4$ ile bölünmede yalnız son iki basamak önemlidir: $${last2}$`, `$${last2} \\div 4$ işleminde kalan $${last2 % 4}$`, `Sayının kalanı: $${ans}$`]
            : [`Rakamlar toplamı: $${ds.join(' + ')} = ${s}$`, `Sayı ile rakamlar toplamı, $${m}$ ile bölününce aynı kalanı verir.`, `$${s} \\div ${m}$ işleminde kalan $${s % m}$`, `Sayının kalanı: $${ans}$`];
        return numQ({
          text: `$${n}$ sayısı $${m}$ ile bölününce kalan kaçtır?`,
          ans,
          wrong: m === 4 ? [last2 % 10, n % 10, last2 % 3, 4 - ans] : [s, n % 10, s % m === ans ? m - ans : s % m, m - ans],
          sol,
        });
      }
      throw new Error('no question found');
    },
  ],
};

// ---------------------------------------------------------------- Asal sayılar ve asal çarpanlar
const asal: Lesson = {
  id: 'ort-asal',
  goal: 'Bir sayının asal mı bileşik mi olduğunu söyleyebilir, asal çarpanlarına ayırıp üslü yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '7 pulu dikdörtgen biçiminde dizmeyi dene. Yalnız tek bir sıra çıkar: $1 \\cdot 7$.\n\n8 pulu ise 2 sıra ve 4 sütun dizebilirsin. Bazı sayılar bölünmeye hiç izin vermez. Onlara özel bir ad verilir.',
      viz: { t: 'array', rows: 1, cols: 7 },
    },
    {
      k: 'explain',
      text: 'Tam **iki** çarpanı olan sayıya **asal sayı** denir: $1$ ve kendisi.\n\nİkiden çok çarpanı olana **bileşik sayı** denir. Sürgüyle pul sayısını değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Pul sayısı', min: 2, max: 18, value: 7 },
        view: (v) => {
          const p = divisors(v)[1];
          return p === v ? { t: 'array', rows: 1, cols: v } : { t: 'array', rows: p, cols: v / p };
        },
        caption: (v) => {
          const p = divisors(v)[1];
          return p === v ? `$${v}$ yalnız tek sıraya dizilir: **asal**` : `$${v} = ${p} \\cdot ${v / p}$: birden çok sıra olur: **bileşik**`;
        },
      },
      rule: 'Asal sayının tam iki çarpanı vardır: 1 ve kendisi. İkiden çok çarpanı olan sayı bileşiktir.',
    },
    {
      k: 'explain',
      text: '$1$ asal değildir: yalnız bir çarpanı var ($1$). Bileşik de değildir.\n\n$2$ asaldır ve **tek çift asal** sayıdır. Diğer çift sayılar $2$\'ye bölünür; çarpanları ikiden fazladır.',
      rule: '1 asal değildir. 2, tek çift asal sayıdır.',
    },
    {
      k: 'quiz',
      text: 'Hangisi asal sayıdır?',
      options: ['$9$', '$15$', '$17$', '$21$'],
      answer: 2,
      why: '$17$ yalnız $1$ ve $17$ ile bölünür. $9 = 3 \\cdot 3$, $15 = 3 \\cdot 5$, $21 = 3 \\cdot 7$ bileşiktir.',
    },
    {
      k: 'explain',
      text: '**Eratosthenes eleği**: $1$\'i çiz. $2$\'yi bırak, katlarını çiz. $3$\'ü bırak, katlarını çiz. Sıradaki çizilmemiş sayıya aynısını yap.\n\n$30$\'a kadar $5$\'in katlarına bakmak yeter. Çizilmeden kalanlar asaldır.',
      viz: {
        t: 'table',
        rows: Array.from({ length: 3 }, (_, i) => Array.from({ length: 10 }, (_, j) => (isPrime(i * 10 + j + 1) ? `**${i * 10 + j + 1}**` : '–'))),
      },
      rule: 'Elek: bir asalı bırak, katlarını çiz. Çizilmeden kalan sayılar asaldır.',
    },
    {
      k: 'explain',
      text: 'Her bileşik sayı asal sayıların çarpımıdır. Ağaçta sayıyı iki çarpana ayır; asal gelince dur.\n\n$60 = 2 \\cdot 2 \\cdot 3 \\cdot 5$. Tekrarı **üs** ile yaz: $2 \\cdot 2 = 2^2$, yani $60 = 2^2 \\cdot 3 \\cdot 5$.',
      viz: {
        t: 'tree',
        root: {
          label: '60',
          kids: [
            { label: '2', tone: 'ok' },
            {
              label: '30',
              kids: [
                { label: '2', tone: 'ok' },
                { label: '15', kids: [{ label: '3', tone: 'ok' }, { label: '5', tone: 'ok' }] },
              ],
            },
          ],
        },
      },
      rule: 'Her bileşik sayı asal çarpanlarının çarpımı olarak tek biçimde yazılır: $60 = 2^2 \\cdot 3 \\cdot 5$.',
    },
    {
      k: 'example',
      text: '$84$ sayısını asal çarpanlarına ayır.',
      viz: {
        t: 'tree',
        root: {
          label: '84',
          kids: [
            { label: '2', tone: 'ok' },
            {
              label: '42',
              kids: [
                { label: '2', tone: 'ok' },
                { label: '21', kids: [{ label: '3', tone: 'ok' }, { label: '7', tone: 'ok' }] },
              ],
            },
          ],
        },
      },
      lines: ['$84 = 2 \\cdot 42$ ($2$ asal, $42$ bileşik)', '$42 = 2 \\cdot 21$', '$21 = 3 \\cdot 7$ (ikisi de asal)', 'Asal çarpanlar: $2, 2, 3, 7$', 'Tekrarı üsle yaz: $84 = 2^2 \\cdot 3 \\cdot 7$'],
    },
    {
      k: 'input',
      text: '$72 = 2^a \\cdot 3^b$ ise $a + b$ kaçtır?',
      answer: 5,
      hints: ['$72 = 8 \\cdot 9$ yaz.', '$8 = 2 \\cdot 2 \\cdot 2$ ve $9 = 3 \\cdot 3$. Kaç tane $2$, kaç tane $3$ var?'],
      solution: '$72 = 8 \\cdot 9 = 2^3 \\cdot 3^2$. Yani $a = 3$, $b = 2$ ve $a + b = 5$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her tek sayı asal değildir: $9, 15, 21, 25, 27$ bileşiktir.\n\nAğaçta farklı yoldan başlarsan aynı asal çarpanları bulursun: $60 = 6 \\cdot 10 = 2 \\cdot 3 \\cdot 2 \\cdot 5$.',
    },
    {
      k: 'quiz',
      text: 'Hangisi $90$ sayısının asal çarpanlarına ayrılmış hâlidir?',
      options: ['$9 \\cdot 10$', '$2^2 \\cdot 3 \\cdot 5$', '$2 \\cdot 3^2 \\cdot 5$', '$3 \\cdot 30$'],
      answer: 2,
      why: '$90 = 2 \\cdot 45 = 2 \\cdot 3 \\cdot 15 = 2 \\cdot 3^2 \\cdot 5$. $9 \\cdot 10$ ve $3 \\cdot 30$ asal çarpan değil; $2^2 \\cdot 3 \\cdot 5 = 60$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 240 dolayı',
      who: 'Eratosthenes',
      text: 'Eratosthenes asalları bulmak için elek önerdi: sayıları yaz, her asalın katlarını sil. Kalanlar asaldır.\n\nÖklid de bundan önce asalların sonsuz olduğunu göstermişti. Elek bugün de programlarda küçük asalları bulmak için kullanılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İnternet güvenliği: RSA şifrelemesi büyük asal sayıların çarpımını gizli anahtar olarak kullanır.\n- Doğa: bazı ağustos böcekleri 13 veya 17 yılda bir ortaya çıkar. İkisi de asaldır.\n- EBOB ve EKOK: sonraki iki ders asal çarpanlara dayanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Asal: tam iki çarpanı var. En küçüğü $2$. $1$ asal değil.\n- Bileşik: ikiden çok çarpanı var.\n- Her bileşik sayı asal çarpanlarına tek biçimde ayrılır: $60 = 2^2 \\cdot 3 \\cdot 5$.\n\nKarıştırma: tek sayı ile asal sayı aynı şey değildir.',
    },
  ],
  gens: [
    // which number is prime
    (r, lv) => {
      const lo = lv === 1 ? 10 : lv === 2 ? 30 : 100;
      const hi = lv === 1 ? 30 : lv === 2 ? 100 : 200;
      const range = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
      const right = r.pick(range.filter(isPrime));
      const odd = range.filter((n) => n % 2 === 1 && !isPrime(n));
      const hard = odd.filter((n) => primeFactors(n)[0] > 5);
      const rest = odd.filter((n) => primeFactors(n)[0] <= 5);
      const wrong = [...r.shuffle(hard), ...r.shuffle(rest)].slice(0, 4);
      return mcq({
        text: 'Aşağıdakilerden hangisi asal sayıdır?',
        right: `$${right}$`,
        wrong: wrong.map((n) => `$${n}$`),
        sol: [`$${right}$ yalnız $1$ ve $${right}$ ile bölünür: asaldır.`, ...wrong.map((n) => `$${n} = ${primeFactors(n)[0]} \\cdot ${n / primeFactors(n)[0]}$: bileşiktir.`)],
      });
    },
    // number of different prime factors
    (r, lv) => {
      const pool = [2, 3, 5, 7, 11];
      const k = lv === 1 ? 2 : lv === 2 ? r.int(2, 3) : r.int(3, 4);
      const limit = lv === 1 ? 100 : lv === 2 ? 400 : 2000;
      for (let tries = 0; tries < 300; tries++) {
        const ps = r.shuffle(pool).slice(0, k).sort((a, b) => a - b);
        const es = ps.map(() => r.int(1, 3));
        const n = ps.reduce((a, p, i) => a * p ** es[i], 1);
        if (n > limit || (lv > 1 && es.every((e) => e === 1))) continue;
        const total = es.reduce((a, b) => a + b, 0);
        return numQ({
          text: `$${n}$ sayısının kaç **farklı** asal çarpanı vardır?`,
          ans: k,
          wrong: [total, k + 1, k - 1, k + 2],
          sol: [`Ağaçla böl: $${n} = ${facTex(n)}$`, `Farklı asal çarpanlar: $${ps.join(', ')}$`, `Üslerle birlikte toplam çarpan sayısı $${total}$ olur ama farklı olanlar $${k}$ tanedir.`],
        });
      }
      throw new Error('no question found');
    },
    // count the primes
    (r, lv) => {
      const lo = lv === 3 ? r.pick([40, 50, 60, 70]) : 1;
      const hi = lv === 1 ? r.pick([10, 15, 20]) : lv === 2 ? r.pick([30, 40, 50]) : lo + r.pick([30, 40]);
      const ps = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(isPrime);
      const ans = ps.length;
      return numQ({
        text: `${lo} ile ${hi} arasında (ikisi dahil) kaç tane asal sayı vardır?`,
        ans,
        wrong: [ans + 1, ans - 1, ans + 2, ans - 2],
        sol: [`Sayıları sırayla ele: asal olanlar $${ps.join(', ')}$`, `Toplam $${ans}$ asal sayı var.`, lo === 1 ? '$1$ asal sayılmaz.' : 'Çift sayılar ($2$ hariç) asal olamaz.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- EBOB
const ebob: Lesson = {
  id: 'ort-ebob',
  goal: 'İki veya üç sayının EBOB\'unu bulabilir, aralarında asal sayıları tanıyabilir ve eşit parçalama problemlerini çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '24 elma ve 36 armutu kasalara koyacaksın. Her kasada aynı sayıda elma ve aynı sayıda armut olacak. Hiçbir meyve artmayacak.\n\nEn çok kaç kasa hazırlayabilirsin? Cevap iki sayıyı birden bölen en büyük sayıdır.',
    },
    {
      k: 'explain',
      text: 'İki sayıyı da kalansız bölen sayıya **ortak bölen** denir. $12$ ve $18$ için:\n\n$12$: $1, 2, 3, 4, 6, 12$\n$18$: $1, 2, 3, 6, 9, 18$\n\nOrtak bölenlerin en büyüğüne **EBOB** (en büyük ortak bölen) denir: $6$.',
      viz: { t: 'venn', sets: ['12', '18'], regions: { a: '4, 12', ab: '1, 2, 3, 6', b: '9, 18' }, shade: ['ab'] },
      rule: 'EBOB: iki sayıyı da kalansız bölen sayıların en büyüğü.',
    },
    {
      k: 'example',
      text: '$24$ elma ve $36$ armut en çok kaç kasaya eşit paylaştırılır?',
      lines: [
        '$24$\'ün çarpanları: $1, 2, 3, 4, 6, 8, 12, 24$',
        '$36$\'nın çarpanları: $1, 2, 3, 4, 6, 9, 12, 18, 36$',
        'Ortak çarpanlar: $1, 2, 3, 4, 6, 12$',
        'En büyüğü: $12$. EBOB$(24, 36) = 12$',
        '$12$ kasa. Her kasada $24 \\div 12 = 2$ elma ve $36 \\div 12 = 3$ armut olur.',
      ],
    },
    {
      k: 'quiz',
      text: '$8$ ve $20$ sayılarının EBOB\'u kaçtır?',
      options: ['$2$', '$8$', '$4$', '$40$'],
      answer: 2,
      why: '$8$: $1, 2, 4, 8$. $20$: $1, 2, 4, 5, 10, 20$. Ortak bölenlerin en büyüğü $4$. $8$, $20$\'yi bölmez; $40$ ise ortak kattır.',
    },
    {
      k: 'explain',
      text: 'Büyük sayılarda listelemek uzun sürer. Asal çarpanlara ayır, **ortak** olanları **küçük üsle** al:\n\n$36 = 2^2 \\cdot 3^2$, $60 = 2^2 \\cdot 3 \\cdot 5$\n\nOrtak: $2^2$ ve $3$. EBOB $= 2^2 \\cdot 3 = 12$.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Asal çarpanlar'],
        rows: [
          ['$36$', '$2^2 \\cdot 3^2$'],
          ['$60$', '$2^2 \\cdot 3 \\cdot 5$'],
          ['EBOB', '$2^2 \\cdot 3 = 12$'],
        ],
      },
      rule: 'EBOB: sayıları asal çarpanlarına ayır; ortak çarpanları en küçük üsleriyle çarp.',
    },
    {
      k: 'input',
      text: '$48$ ve $72$ sayılarının EBOB\'u kaçtır?',
      answer: 24,
      hints: ['$48 = 2^4 \\cdot 3$ ve $72 = 2^3 \\cdot 3^2$ yaz.', 'Ortak $2$ ve $3$. $2$\'nin küçük üssü $3$, $3$\'ün küçük üssü $1$.'],
      solution: '$48 = 2^4 \\cdot 3$, $72 = 2^3 \\cdot 3^2$. Küçük üsler: $2^3 \\cdot 3 = 8 \\cdot 3 = 24$.',
    },
    {
      k: 'explain',
      text: 'EBOB\'u $1$ olan iki sayıya **aralarında asal** denir. Sayıların kendisi asal olmak zorunda değildir.\n\n$8$ ve $15$: $8 = 2^3$, $15 = 3 \\cdot 5$. Ortak asal çarpan yok; EBOB $= 1$.',
      rule: 'EBOB\'u 1 olan iki sayı aralarında asaldır. Sayılar asal olmak zorunda değildir.',
    },
    {
      k: 'quiz',
      text: 'Hangi sayı çifti aralarında asaldır?',
      options: ['$6$ ve $9$', '$14$ ve $21$', '$8$ ve $15$', '$10$ ve $25$'],
      answer: 2,
      why: '$6$ ve $9$ için EBOB $3$; $14$ ve $21$ için $7$; $10$ ve $25$ için $5$. $8$ ve $15$\'in ortak çarpanı yalnız $1$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'EBOB sayılardan **küçük veya eşit** olur; büyük olamaz. Biri diğerini bölüyorsa EBOB küçük sayıdır: EBOB$(6, 18) = 6$.\n\n"Eşit parçalama" gördüğünde EBOB düşün. "Birlikte yeniden" gördüğünde EKOK (sonraki ders).',
    },
    {
      k: 'input',
      text: '$30$ kalem ve $42$ silgi, hiçbiri artmayacak ve her torbada aynı sayıda kalem ile silgi olacak biçimde en çok kaç torbaya konabilir?',
      answer: 6,
      hints: ['Torba sayısı hem $30$\'u hem $42$\'yi bölmeli.', '$30 = 2 \\cdot 3 \\cdot 5$ ve $42 = 2 \\cdot 3 \\cdot 7$. Ortak çarpanları çarp.'],
      solution: 'EBOB$(30, 42) = 2 \\cdot 3 = 6$. En çok $6$ torba olur; her torbada $5$ kalem ve $7$ silgi bulunur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'de EBOB bulmanın kısa yolunu gösterdi: iki sayıdan büyükten küçüğü çıkar, sayılar eşit olana kadar sürdür.\n\n$(48, 18) \\to (30, 18) \\to (12, 18) \\to (12, 6) \\to (6, 6)$. EBOB $= 6$.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Döşeme: $240$ cm $\\times$ $180$ cm zemine en büyük kare fayans $60$ cm\'lik olur: EBOB$(240, 180) = 60$.\n- Eşit paketleme: iki ürünü aynı paketlere bölmek.\n- Kesir sadeleştirme: pay ve payda EBOB\'a bölünür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Ortak bölenlerin en büyüğü EBOB\'dur.\n- Asal çarpanlarla: ortak çarpanlar, küçük üslerle.\n- EBOB $= 1$ ise sayılar aralarında asaldır.\n\nKarıştırma: EBOB bölerek parçalar (sayıdan küçük), EKOK katlayarak buluşturur (sayıdan büyük).',
    },
  ],
  gens: [
    // EBOB of two or three numbers
    (r, lv) => {
      const count = lv === 3 ? 3 : 2;
      for (let tries = 0; tries < 300; tries++) {
        const g = lv === 1 ? r.int(2, 6) : lv === 2 ? r.int(3, 12) : r.int(4, 15);
        const ms = Array.from({ length: count }, () => r.int(2, lv === 1 ? 6 : 9));
        if (new Set(ms).size !== count) continue;
        if (ms.reduce((a, b) => gcd(a, b)) !== 1) continue;
        const nums = ms.map((m) => m * g);
        const common = combine(nums, 'min');
        const ans = mapVal(common);
        return numQ({
          text: `${count === 3 ? 'Üç sayının' : 'İki sayının'} EBOB'unu bul: $${nums.join(', ')}$`,
          ans,
          wrong: [nums.reduce((a, b) => lcm(a, b)), Math.min(...nums), 2 * ans, ans + 1],
          sol: [...nums.map((n) => `$${n} = ${facTex(n)}$`), `Ortak çarpanlar, küçük üslerle: $${mapTex(common)}$`, `EBOB $= ${ans}$`],
        });
      }
      throw new Error('no question found');
    },
    // equal sharing problems
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        const g = lv === 3 ? r.pick([10, 15, 20, 25, 30, 40]) : r.int(2, lv === 1 ? 8 : 12);
        const m = r.int(2, 9);
        const n = r.int(2, 9);
        if (m === n || gcd(m, n) !== 1) continue;
        const A = g * m;
        const B = g * n;
        if (lv === 3) {
          return numQ({
            text: `Kenarları $${A}$ cm ve $${B}$ cm olan dikdörtgen bir zemin, kenarı en büyük olan kare fayanslarla boşluk kalmadan döşenecek. Kaç fayans gerekir?`,
            ans: m * n,
            wrong: [m + n, g, m * n * 2, A * B],
            sol: [`Fayansın kenarı $${A}$ ve $${B}$\'yi bölmeli. En büyüğü EBOB$(${A}, ${B}) = ${g}$ cm.`, `Uzun kenara $${A} \\div ${g} = ${m}$ fayans sığar.`, `Kısa kenara $${B} \\div ${g} = ${n}$ fayans sığar.`, `Toplam $${m} \\cdot ${n} = ${m * n}$ fayans gerekir.`],
          });
        }
        const [x, y] = r.pick([
          ['kalem', 'silgi'],
          ['kırmızı balon', 'mavi balon'],
          ['elma', 'armut'],
          ['sarı kart', 'mavi kart'],
        ]);
        const common = `Bir kutuda $${A}$ ${x} ve $${B}$ ${y} var. Hiçbiri artmayacak ve her torbada aynı sayıda ${x} ile aynı sayıda ${y} olacak.`;
        return numQ({
          text: lv === 1 ? `${common} En çok kaç torba hazırlanabilir?` : `${common} En çok torba hazırlanırsa her torbada toplam kaç ürün olur?`,
          ans: lv === 1 ? g : m + n,
          wrong: lv === 1 ? [m + n, lcm(A, B), Math.min(A, B), 2 * g] : [g, m * n, A + B, 2 * (m + n)],
          sol: [`Torba sayısı hem $${A}$ hem $${B}$ sayısını bölmeli.`, `En çok torba EBOB$(${A}, ${B}) = ${g}$.`, `Her torbada $${A} \\div ${g} = ${m}$ ${x} ve $${B} \\div ${g} = ${n}$ ${y} olur.`, lv === 1 ? `Cevap: $${g}$ torba.` : `Her torbada $${m} + ${n} = ${m + n}$ ürün olur.`],
        });
      }
      throw new Error('no question found');
    },
    // which pair is coprime
    (r, lv) => {
      const lo = lv === 1 ? 4 : lv === 2 ? 8 : 20;
      const hi = lv === 1 ? 20 : lv === 2 ? 50 : 100;
      const pair = (): [number, number] => {
        const a = r.int(lo, hi);
        let b = r.int(lo, hi);
        if (a === b) b = a + 1 <= hi ? a + 1 : a - 1;
        return a < b ? [a, b] : [b, a];
      };
      let right: [number, number] | null = null;
      for (let i = 0; i < 2000 && !right; i++) {
        const p = pair();
        if (gcd(p[0], p[1]) === 1 && (lv === 1 || (!isPrime(p[0]) && !isPrime(p[1])))) right = p;
      }
      const wrong: [number, number][] = [];
      const seen = new Set<string>();
      for (let i = 0; i < 4000 && wrong.length < 4; i++) {
        const p = pair();
        const key = p.join(',');
        if (gcd(p[0], p[1]) > 1 && !seen.has(key)) {
          seen.add(key);
          wrong.push(p);
        }
      }
      if (!right) throw new Error('no question found');
      const show = (p: [number, number]) => `$${p[0]}$ ve $${p[1]}$`;
      return mcq({
        text: 'Aşağıdaki sayı çiftlerinden hangisi aralarında asaldır?',
        right: show(right),
        wrong: wrong.map(show),
        sol: [`EBOB$(${right[0]}, ${right[1]}) = 1$: ortak asal çarpan yok.`, ...wrong.slice(0, 3).map((p) => `EBOB$(${p[0]}, ${p[1]}) = ${gcd(p[0], p[1])}$: aralarında asal değil.`)],
      });
    },
  ],
};

// ---------------------------------------------------------------- EKOK
const ekok: Lesson = {
  id: 'ort-ekok',
  goal: 'İki veya üç sayının EKOK\'unu bulabilir, EBOB ile EKOK arasındaki bağıntıyı ve "birlikte ne zaman?" problemlerini çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ali havuza 4 günde bir, Ece 6 günde bir gidiyor. Bugün havuzda karşılaştılar.\n\nKaç gün sonra yeniden karşılaşırlar? Cevap, ikisinin de gün sayısının katı olan en küçük sayıdır.',
    },
    {
      k: 'explain',
      text: 'İki sayının da katı olan sayıya **ortak kat** denir. Ortak katların en küçüğüne **EKOK** (en küçük ortak kat) denir.\n\n$4$\'ün katları: $4, 8, 12, 16, 20, 24$\n$6$\'nın katları: $6, 12, 18, 24$\n\nEKOK$(4, 6) = 12$: $12$ gün sonra karşılaşırlar.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Katları'],
        rows: [
          ['$4$', '$4, 8, \\mathbf{12}, 16, 20, \\mathbf{24}$'],
          ['$6$', '$6, \\mathbf{12}, 18, \\mathbf{24}$'],
        ],
      },
      rule: 'EKOK: iki sayının ortak katlarının en küçüğü.',
    },
    {
      k: 'quiz',
      text: '$3$ ve $5$ sayılarının EKOK\'u kaçtır?',
      options: ['$1$', '$8$', '$30$', '$15$'],
      answer: 3,
      why: '$3$\'ün katları: $3, 6, 9, 12, 15$. $5$\'in katları: $5, 10, 15$. İlk ortak kat $15$. $30$ da ortak kattır ama en küçüğü değildir.',
    },
    {
      k: 'explain',
      text: '**Birlikte bölme**: sayıları yan yana yaz. Asal sayılara sırayla böl. Bölünmeyeni aynen yaz. İkisi de $1$ olunca bölenleri çarp.\n\nEKOK$(12, 18) = 2 \\cdot 2 \\cdot 3 \\cdot 3 = 36$',
      viz: {
        t: 'table',
        head: ['Sayı', 'Sayı', 'Bölen'],
        rows: [
          ['$12$', '$18$', '$2$'],
          ['$6$', '$9$', '$2$'],
          ['$3$', '$9$', '$3$'],
          ['$1$', '$3$', '$3$'],
          ['$1$', '$1$', ''],
        ],
      },
      rule: 'Birlikte bölme: sayıları ortak asal sayılarla böl; bölünmeyeni aynen yaz; bölenleri çarp.',
    },
    {
      k: 'example',
      text: '$20$ ve $30$ sayılarının EKOK\'unu birlikte bölme ile bul.',
      lines: [
        '$20, 30$ sayılarını $2$\'ye böl: $10, 15$',
        '$10, 15$: $2$ yalnız $10$\'u böler. $5, 15$',
        '$5, 15$ sayılarını $3$\'e böl: $5$ bölünmez, aynen kalır. $5, 5$',
        '$5, 5$ sayılarını $5$\'e böl: $1, 1$',
        'Bölenleri çarp: $2 \\cdot 2 \\cdot 3 \\cdot 5 = 60$',
        'EKOK$(20, 30) = 60$',
      ],
    },
    {
      k: 'explain',
      text: 'Asal çarpanlarla: hem ortak hem ortak olmayan **bütün** asal çarpanları, **büyük üsle** al.\n\n$12 = 2^2 \\cdot 3$, $18 = 2 \\cdot 3^2$\n\nEKOK $= 2^2 \\cdot 3^2 = 36$. EBOB küçük üsle ortakları, EKOK büyük üsle hepsini alır.',
      rule: 'EKOK: bütün asal çarpanları en büyük üsleriyle çarp.',
    },
    {
      k: 'explain',
      text: '$12 = 6 \\cdot 2$ ve $18 = 6 \\cdot 3$; EBOB $= 6$. EKOK $= 6 \\cdot 2 \\cdot 3 = 36$.\n\nİki sayının çarpımı EBOB ile EKOK\'un çarpımına eşittir: $12 \\cdot 18 = 216 = 6 \\cdot 36$.',
      rule: 'İki sayının çarpımı = EBOB $\\cdot$ EKOK.',
    },
    {
      k: 'quiz',
      text: 'İki sayının çarpımı $180$, EBOB\'u $3$ ise EKOK\'u kaçtır?',
      options: ['$3$', '$540$', '$60$', '$177$'],
      answer: 2,
      why: 'Çarpım = EBOB $\\cdot$ EKOK olduğundan EKOK $= 180 \\div 3 = 60$. $540$, çarpımı EBOB ile çarpınca çıkar; yanlış.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'EKOK, sayıların **en büyüğünden küçük olamaz**. Biri diğerinin katıysa EKOK büyük sayıdır: EKOK$(4, 12) = 12$.\n\n"Tekrar buluşma, birlikte başlama" gördüğünde EKOK düşün. "Eşit parçalama" gördüğünde EBOB düşün.',
    },
    {
      k: 'input',
      text: 'Bir otobüs durağından A hattı her $18$ dakikada, B hattı her $24$ dakikada bir kalkıyor. İkisi birlikte kalktı. Kaç dakika sonra yeniden birlikte kalkarlar?',
      answer: 72,
      unit: 'dakika',
      hints: ['Cevap $18$ ve $24$\'ün ortak katlarından en küçüğü.', '$18 = 2 \\cdot 3^2$, $24 = 2^3 \\cdot 3$. Büyük üsleri al.'],
      solution: 'EKOK$(18, 24) = 2^3 \\cdot 3^2 = 8 \\cdot 9 = 72$. İki hat $72$ dakika sonra birlikte kalkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 432 dolayı',
      who: 'Meton',
      text: 'Güneş yılı ile Ay ayları aynı sayıda gün tutmaz. Atinalı Meton, $19$ güneş yılının yaklaşık $235$ Ay ayına eşit olduğunu fark etti.\n\nYaklaşık $19$ yıl sonra iki döngü yeniden başa döner. Takvimciler bu fikri yüzyıllarca kullandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Dişli çarklar: $12$ ve $18$ dişli iki çark, $36$ diş geçince ilk konuma döner.\n- Nöbet ve vardiya çizelgeleri: farklı aralıkların yeniden çakışması.\n- Kesirlerde toplama: paydalar EKOK\'ta eşitlenir (sonraki bölüm).',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- EKOK: ortak katların en küçüğü.\n- Birlikte bölme veya asal çarpanlarla bul: en büyük üsler.\n- EBOB $\\cdot$ EKOK = iki sayının çarpımı.\n\nKarıştırma: EBOB sayıdan küçük, EKOK sayıdan büyük (veya eşit) olur.',
    },
  ],
  gens: [
    // EKOK of two or three numbers
    (r, lv) => {
      for (let tries = 0; tries < 300; tries++) {
        let nums: number[];
        if (lv === 3) {
          nums = [r.int(4, 30), r.int(4, 30), r.int(4, 30)];
          if (new Set(nums).size !== 3 || nums.reduce((a, b) => lcm(a, b)) > 600) continue;
        } else {
          const g = lv === 1 ? r.int(1, 4) : r.int(2, 9);
          const m = r.int(2, lv === 1 ? 6 : 9);
          const n = r.int(2, lv === 1 ? 6 : 9);
          if (m === n || gcd(m, n) !== 1) continue;
          nums = [g * m, g * n];
        }
        const all = combine(nums, 'max');
        const ans = mapVal(all);
        const wrongBase = nums.length === 2 ? [nums[0] * nums[1], Math.max(...nums), gcd(nums[0], nums[1])] : [lcm(nums[0], nums[1]), lcm(nums[1], nums[2]), Math.max(...nums)];
        return numQ({
          text: `${nums.length === 3 ? 'Üç sayının' : 'İki sayının'} EKOK'unu bul: $${nums.join(', ')}$`,
          ans,
          wrong: [...wrongBase, ans * 2],
          sol: [...nums.map((n) => `$${n} = ${facTex(n)}$`), `Bütün asal çarpanlar, büyük üslerle: $${mapTex(all)}$`, `EKOK $= ${ans}$`],
        });
      }
      throw new Error('no question found');
    },
    // when do they meet again
    (r, lv) => {
      const names = r.shuffle(['Ali', 'Ece', 'Can', 'Elif']);
      for (let tries = 0; tries < 500; tries++) {
        const count = lv === 2 ? 3 : 2;
        const ps = Array.from({ length: count }, () => r.int(lv === 3 ? 4 : 3, 12));
        if (new Set(ps).size !== count) continue;
        const L = ps.reduce((a, b) => lcm(a, b));
        if (L > (lv === 1 ? 72 : 120) || (lv === 1 && L === ps[0] * ps[1])) continue;
        if (lv === 3) {
          const times = r.int(2, 5);
          const N = L * times + r.int(1, L - 1);
          return numQ({
            text: `${names[0]} her $${ps[0]}$ günde, ${names[1]} her $${ps[1]}$ günde bir nöbet tutuyor. İkisi bugün birlikte nöbetteyse bugünden sonraki $${N}$ gün içinde ($${N}$. gün dahil) kaç kez daha birlikte nöbette olurlar?`,
            ans: times,
            wrong: [times + 1, times - 1, Math.floor(N / ps[0]), L],
            sol: [`Birlikte olma aralığı EKOK$(${ps[0]}, ${ps[1]}) = ${L}$ gündür.`, `Birlikte nöbet günleri: $${L}, ${2 * L}, \\dots$`, `$${N} \\div ${L}$ işleminde bölüm $${times}$.`, `Cevap: $${times}$ kez.`],
          });
        }
        const text =
          lv === 1
            ? `Bir durakta A hattı her $${ps[0]}$ dakikada, B hattı her $${ps[1]}$ dakikada bir kalkıyor. İkisi şimdi birlikte kalktı. Kaç dakika sonra yeniden birlikte kalkarlar?`
            : `${names[0]} her $${ps[0]}$ günde, ${names[1]} her $${ps[1]}$ günde, ${names[2]} her $${ps[2]}$ günde bir nöbet tutuyor. Üçü bugün birlikte nöbetteyse kaç gün sonra yeniden birlikte nöbette olurlar?`;
        return numQ({
          text,
          ans: L,
          unit: lv === 1 ? 'dakika' : 'gün',
          wrong: [ps.reduce((a, b) => a * b), Math.max(...ps), ps.reduce((a, b) => gcd(a, b)), L * 2],
          sol: [`Yeniden birlikte olma zamanı, süreler için EKOK'tur.`, `EKOK$(${ps.join(', ')}) = ${L}$`, `Cevap: $${L}$ ${lv === 1 ? 'dakika' : 'gün'}.`],
        });
      }
      throw new Error('no question found');
    },
    // product = EBOB * EKOK
    (r, lv) => {
      for (let tries = 0; tries < 500; tries++) {
        const g = lv === 1 ? r.int(2, 6) : r.int(2, 12);
        const m = r.int(1, lv === 3 ? 9 : 7);
        const n = r.int(2, lv === 3 ? 9 : 7);
        if (m >= n || gcd(m, n) !== 1) continue;
        const a = g * m;
        const b = g * n;
        const k = g * m * n;
        if (lv === 1) {
          return numQ({
            text: `İki sayının EBOB'u $${g}$, EKOK'u $${k}$. Sayılardan biri $${a}$ ise diğeri kaçtır?`,
            ans: b,
            wrong: [n, k - a, a + g, k],
            sol: ['Çarpım = EBOB $\\cdot$ EKOK', `$${a} \\cdot \\square = ${g} \\cdot ${k} = ${g * k}$`, `$\\square = ${g * k} \\div ${a} = ${b}$`],
          });
        }
        if (lv === 2) {
          return numQ({
            text: `İki doğal sayının çarpımı $${a * b}$ ve EBOB'u $${g}$ ise EKOK'u kaçtır?`,
            ans: k,
            wrong: [a * b * g, a * b - g, g * m, a + b],
            sol: ['Çarpım = EBOB $\\cdot$ EKOK', `$${a * b} = ${g} \\cdot \\text{EKOK}$`.replace('\\text{EKOK}', '\\square'), `$\\square = ${a * b} \\div ${g} = ${k}$`],
          });
        }
        return numQ({
          text: `İki doğal sayının EBOB'u $${g}$, EKOK'u $${k}$ ve toplamları $${a + b}$. Sayıların farkı kaçtır?`,
          ans: b - a,
          wrong: [a + b - g, k - g, a + b, b],
          sol: [`Çarpım $= ${g} \\cdot ${k} = ${g * k}$`, `Toplamı $${a + b}$, çarpımı $${g * k}$ olan sayılar: $${a}$ ve $${b}$`, `Fark: $${b} - ${a} = ${b - a}$`],
        });
      }
      throw new Error('no question found');
    },
  ],
};

export default [carpanKat, bolunebilme, asal, ebob, ekok] satisfies Lesson[];

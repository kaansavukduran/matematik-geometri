// TYT · Sayma ve olasılık
import type { Dyn, Lesson, Question, Visual } from '../types';
import { fracQ, numQ } from '../../core/q';
import { comb, fact, fr, gcd, perm, tex } from '../../core/num';

/** a product of factors written out: prod([5, 4, 3]) = '5 \cdot 4 \cdot 3' */
const prod = (xs: number[]): string => xs.map((x) => tex(x)).join(' \\cdot ');

/** factorial as text with its value: '4! = 24' */
const fa = (n: number): string => `${n}! = ${fact(n)}`;

/** both dice: every ordered pair (1..6, 1..6) */
const DICE: [number, number][] = [];
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) DICE.push([a, b]);

/** events of one die: the name and the outcomes */
const DIE_EVENTS: [string, number[]][] = [
  ['çift sayı', [2, 4, 6]],
  ['tek sayı', [1, 3, 5]],
  ['asal sayı', [2, 3, 5]],
  ["3'ten büyük bir sayı", [4, 5, 6]],
  ["5'ten küçük bir sayı", [1, 2, 3, 4]],
  ["6'nın böleni olan bir sayı", [1, 2, 3, 6]],
  ["4'ün böleni olan bir sayı", [1, 2, 4]],
  ["2'den büyük bir sayı", [3, 4, 5, 6]],
];

/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));

/** ax + b in LaTeX: poly2(2, -1) = '2x - 1' */
const poly2 = (a: number, b: number): string => `${a === 1 ? '' : tex(a)}x ${b < 0 ? '-' : '+'} ${tex(Math.abs(b))}`;

/** a probability question: wrong options stay strictly between 0 and 1, typical mistakes first */
const probQ = (o: Parameters<typeof fracQ>[0]): Question => {
  const [n, d] = o.ans;
  const near: [number, number][] = [
    [n + 1, d],
    [n - 1, d],
    [d - n, d],
    [n, d + 1],
    [n + 2, d],
    [n - 2, d],
    [n + 1, d + 1],
    [1, 2],
    [1, 3],
    [2, 3],
    [1, 4],
    [3, 4],
    [1, 6],
    [5, 6],
  ];
  const ok = ([a, b]: [number, number]) => b > 0 && a > 0 && a < b && a * d !== n * b;
  return fracQ({ ...o, wrong: [...(o.wrong ?? []), ...near].filter(ok) });
};

const NAMES = ['Ali', 'Ece', 'Emre', 'Elif', 'Deniz', 'Mert', 'Zeynep', 'Kerem'];
const GEN: Record<string, string> = { Ali: "Ali'nin", Ece: "Ece'nin", Emre: "Emre'nin", Elif: "Elif'in", Deniz: "Deniz'in", Mert: "Mert'in", Zeynep: "Zeynep'in", Kerem: "Kerem'in" };
const ACC: Record<string, string> = { Ali: "Ali'yi", Ece: "Ece'yi", Emre: "Emre'yi", Elif: "Elif'i", Deniz: "Deniz'i", Mert: "Mert'i", Zeynep: "Zeynep'i", Kerem: "Kerem'i" };
/** a name with the Turkish genitive (Can'ın) and accusative (Can'ı) suffix */
const gen = (n: string): string => GEN[n] ?? n;
const acc = (n: string): string => ACC[n] ?? n;

/** a fraction and, when it can be reduced, its lowest terms: '\frac{10}{66} = \frac{5}{33}' */
const frEq = (n: number, d: number): string => {
  const raw = `\\frac{${n}}{${d}}`;
  const low = fr(n, d);
  return low === raw ? raw : `${raw} = ${low}`;
};

// ---------------------------------------------------------------- Toplama ve çarpma yoluyla sayma
const sayma: Lesson = {
  id: 'tyt-sayma',
  goal: 'Seçenekleri tek tek yazmadan, toplama ve çarpma yoluyla sayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir lokantada 3 çeşit çorba ve 4 çeşit ana yemek var. Bir çorba ve bir ana yemekten oluşan kaç farklı menü kurulur?\n\nMenüleri tek tek yazarak sayabilirsin. Ama 10 çorba ve 20 ana yemek olsaydı? Saymanın kısa bir yolu gerekir.',
    },
    {
      k: 'explain',
      text: 'Ankara\'dan İstanbul\'a bugün 3 otobüs ve 2 tren seferi var. Yalnız **bir** araç seçeceksin. Kaç seçeneğin var?\n\nOtobüs **veya** tren: $3 + 2 = 5$. Seçenekler ortak değil; biri seçilince öteki seçilmez. Bu, **toplama yoluyla sayma**dır.',
      viz: { t: 'dots', groups: [3, 2], labels: ['otobüs', 'tren'] },
      rule: 'Ortak öğesi olmayan seçeneklerden yalnız biri seçilecekse ("veya") seçenek sayıları toplanır.',
    },
    {
      k: 'explain',
      text: 'Önce gömlek, **sonra** pantolon seçiyorsun. 3 pantolon var. Sürgüyle gömlek sayısını değiştir.\n\nHer gömlek için 3 dal açılır. Seçim aşama aşama yapılıyorsa ("ve") seçenek sayıları çarpılır. Bu, **çarpma yoluyla sayma**dır. Çizime **ağaç şeması** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Gömlek', min: 1, max: 3, value: 2 },
        view: (v) => ({
          t: 'tree',
          root: {
            label: 'Başla',
            kids: ['Mavi', 'Beyaz', 'Siyah'].slice(0, v).map((g) => ({ label: g, tone: 'info', kids: ['P1', 'P2', 'P3'].map((p) => ({ label: p, tone: 'ok' })) })),
          },
        }),
        caption: (v) => `$${v}$ gömlek ve $3$ pantolon: $${v} \\cdot 3 = ${3 * v}$ farklı giyim`,
      },
      rule: 'Seçim aşama aşama yapılıyorsa ("ve") her aşamanın seçenek sayıları çarpılır.',
    },
    {
      k: 'quiz',
      text: 'Bir lokantada 3 çorba, 4 ana yemek ve 2 tatlı var. Birer çorba, ana yemek ve tatlıdan oluşan kaç farklı menü kurulur?',
      options: ['$9$', '$12$', '$24$', '$18$', '$6$'],
      answer: 2,
      why: 'Üç aşama var: çorba **ve** ana yemek **ve** tatlı. Çarp: $3 \\cdot 4 \\cdot 2 = 24$. Toplayan $9$ bulur; tatlıyı unutan $12$ bulur.',
    },
    {
      k: 'example',
      text: 'A\'dan B\'ye 3 yol, B\'den C\'ye 4 yol var. A\'dan C\'ye doğrudan giden 2 yol daha var. A\'dan C\'ye kaç farklı yoldan gidilir?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 2], C: [6, 0] },
        segs: [
          { s: 'AB', label: '3 yol' },
          { s: 'BC', label: '4 yol' },
          { s: 'AC', label: '2 yol', dash: true },
        ],
      },
      lines: ['İki ayrı durum var: B üzerinden **veya** doğrudan.', 'B üzerinden: A\'dan B\'ye **ve** B\'den C\'ye. Çarp: $3 \\cdot 4 = 12$', 'Doğrudan: $2$ yol', 'Durumları topla: $12 + 2 = 14$'],
    },
    {
      k: 'example',
      text: '$0, 1, 2, \\dots, 9$ rakamlarıyla rakamları farklı kaç tane üç basamaklı sayı yazılır?',
      lines: [
        'Üç kutu çiz: yüzler, onlar, birler.',
        'Kısıtlı kutudan başla. Yüzler basamağı $0$ olamaz: $9$ seçenek.',
        'Onlar: $0$ artık kullanılabilir ama yüzlerdeki rakam kullanılamaz: $9$ seçenek.',
        'Birler: iki rakam kullanıldı: $8$ seçenek.',
        'Çarp: $9 \\cdot 9 \\cdot 8 = 648$',
      ],
    },
    {
      k: 'input',
      text: '$\\{1, 2, 3, 4, 5\\}$ kümesinin elemanlarıyla rakamları farklı kaç tane üç basamaklı **çift** sayı yazılır?',
      answer: 24,
      hints: ['Kısıtlı basamak birler basamağıdır: sayı çift olmalı.', 'Birler için $2$ seçenek var ($2$ veya $4$). Kalan iki basamak için kaç rakam kalır?'],
      solution: 'Birler: $2$ seçenek. Yüzler: kalan $4$ rakam. Onlar: $3$ rakam. Toplam $2 \\cdot 4 \\cdot 3 = 24$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Önce koşulu olan basamağı doldur. İki koşul birbirini etkiliyorsa durumlara ayır.\n\n$\\{0, 1, 2, 3, 4\\}$ ile rakamları farklı üç basamaklı çift sayılar:\n\n- Birler $0$: $4 \\cdot 3 = 12$\n- Birler $2$ veya $4$: yüzlere $0$ gelemez: $2 \\cdot 3 \\cdot 3 = 18$\n\nToplam $30$.',
      rule: 'Önce koşullu basamağı doldur. $0$ hem başa gelemiyor hem başka koşul varsa durumlara ayır ve topla.',
    },
    {
      k: 'quiz',
      text: '4 haneli bir şifrede $0$ ile $9$ arasındaki rakamlar kullanılıyor. Rakamları farklı kaç şifre vardır? ($0$ başa gelebilir.)',
      options: ['$10\\,000$', '$5040$', '$4536$', '$40$', '$3024$'],
      answer: 1,
      why: 'Şifre bir sayı değildir; $0$ başa gelebilir. $10 \\cdot 9 \\cdot 8 \\cdot 7 = 5040$. Rakamlar tekrar edebilseydi $10^4 = 10\\,000$ olurdu. $4536$, $0$ başa gelemez sanınca çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1654',
      who: 'Blaise Pascal ve Pierre de Fermat',
      text: 'Fransa\'da bir kumarbaz şunu sordu: zar oyunu yarıda kesilirse ortadaki para nasıl paylaşılmalı? Pascal ve Fermat bu soruyu mektuplaşarak çözdü.\n\nÇözüm için oyunun bütün olası sonuçlarını düzenli biçimde saydılar. Sayma yöntemleri olasılıkla birlikte gelişti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Banka kartı şifresi 4 rakamdır: $10^4 = 10\\,000$ olası şifre vardır. Bu yüzden 3 yanlış denemede kart kilitlenir; tahminle bulmak zorlaşır.\n\nPlaka sistemleri, telefon numaraları ve ürün barkodları da kaç farklı kod üretileceği hesaplanarak tasarlanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- "Veya" (yalnız biri seçilir): topla.\n- "Ve" (aşama aşama seçilir): çarp.\n- Önce koşullu basamağı doldur; gerekirse durumlara ayır.\n\nKarıştırma: şifrede $0$ başa gelebilir, sayıda gelemez.',
    },
  ],
  gens: [
    // "ve" or "veya": menus and roads
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 7);
        const b = r.int(2, 7);
        const c = r.int(2, 5);
        const all = r.bool();
        return numQ({
          text: all
            ? `Bir lokantada $${a}$ çeşit çorba, $${b}$ çeşit ana yemek ve $${c}$ çeşit tatlı var. Birer çorba, ana yemek ve tatlıdan oluşan kaç farklı menü kurulur?`
            : `Bir lokantada $${a}$ çeşit çorba, $${b}$ çeşit ana yemek ve $${c}$ çeşit tatlı var. ${r.pick(NAMES)} yalnız bir yemek seçecek. Kaç farklı seçim yapabilir?`,
          ans: all ? a * b * c : a + b + c,
          wrong: all ? [a + b + c, a * b + c, a * b, a * c + b] : [a * b * c, a * b + c, a + b, a * b],
          sol: all ? ['Çorba **ve** ana yemek **ve** tatlı: çarp.', `$${prod([a, b, c])} = ${a * b * c}$`] : ['Yalnız biri seçilecek: çorba **veya** ana yemek **veya** tatlı. Topla.', `$${a} + ${b} + ${c} = ${a + b + c}$`],
        });
      }
      const a = r.int(2, 5);
      const b = r.int(2, 5);
      const c = r.int(1, 4);
      const one = a * b + c;
      if (lv === 2)
        return numQ({
          text: `A kentinden B kentine $${a}$, B'den C'ye $${b}$ farklı yol var. A'dan C'ye B'ye uğramadan giden $${c}$ yol daha var. A'dan C'ye kaç farklı yoldan gidilir?`,
          ans: one,
          wrong: [a + b + c, a * b * c, a * b, (a + c) * b],
          sol: [`B üzerinden: $${a} \\cdot ${b} = ${a * b}$`, `Doğrudan: $${c}$`, `B üzerinden **veya** doğrudan: $${a * b} + ${c} = ${one}$`],
        });
      return numQ({
        text: `A kentinden B kentine $${a}$, B'den C'ye $${b}$ farklı yol var. A'dan C'ye B'ye uğramadan giden $${c}$ yol daha var. A'dan C'ye gidip dönecek olan biri, gidişte kullandığı yolu dönüşte kullanmak istemiyor. Kaç farklı biçimde gidip dönebilir?`,
        ans: one * (one - 1),
        wrong: [one * one, 2 * one - 1, a * b * (a * b - 1) + c * (c - 1), (a * (a - 1)) * (b * (b - 1)) + c * (c - 1)],
        sol: [`A'dan C'ye yol sayısı: $${a} \\cdot ${b} + ${c} = ${one}$`, `Gidiş: $${one}$ seçenek`, `Dönüş: gidiş yolu hariç $${one - 1}$ seçenek`, `Gidiş **ve** dönüş: $${one} \\cdot ${one - 1} = ${one * (one - 1)}$`],
      });
    },
    // numbers from digits
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(4, 7);
        const digits = Array.from({ length: k }, (_, i) => i + 1).join(', ');
        const diff = r.bool();
        return numQ({
          text: `$\\{${digits}\\}$ kümesinin elemanlarıyla ${diff ? 'rakamları farklı' : ''} kaç tane üç basamaklı sayı yazılır?`.replace('  ', ' '),
          ans: diff ? perm(k, 3) : k ** 3,
          wrong: diff ? [k ** 3, 3 * k, comb(k, 3), k * (k - 1)] : [perm(k, 3), 3 * k, k * k, comb(k + 2, 3)],
          sol: diff ? [`Yüzler: $${k}$, onlar: $${k - 1}$, birler: $${k - 2}$ seçenek`, `$${prod([k, k - 1, k - 2])} = ${perm(k, 3)}$`] : ['Rakamlar tekrar edebilir: her basamakta bütün rakamlar kullanılabilir.', `$${prod([k, k, k])} = ${k ** 3}$`],
        });
      }
      const k = r.int(5, 9);
      const digits = Array.from({ length: k }, (_, i) => i).join(', ');
      if (lv === 2)
        return numQ({
          text: `$\\{${digits}\\}$ kümesinin elemanlarıyla rakamları farklı kaç tane üç basamaklı sayı yazılır?`,
          ans: (k - 1) * (k - 1) * (k - 2),
          wrong: [perm(k, 3), (k - 1) * (k - 2) * (k - 3), (k - 1) ** 3, k ** 3],
          sol: [`Yüzler basamağına $0$ gelemez: $${k - 1}$ seçenek`, `Onlar: $0$ gelebilir, yüzlerdeki gelemez: $${k - 1}$ seçenek`, `Birler: $${k - 2}$ seçenek`, `$${prod([k - 1, k - 1, k - 2])} = ${(k - 1) * (k - 1) * (k - 2)}$`],
        });
      const e = Math.ceil(k / 2);
      const z = (k - 1) * (k - 2);
      const nz = (e - 1) * (k - 2) * (k - 2);
      return numQ({
        text: `$\\{${digits}\\}$ kümesinin elemanlarıyla rakamları farklı kaç tane üç basamaklı **çift** sayı yazılır?`,
        ans: z + nz,
        wrong: [e * (k - 1) * (k - 2), nz, z, e * (k - 2) * (k - 2)],
        sol: [
          'Birler basamağı $0$ mı değil mi? İki duruma ayır.',
          `Birler $0$: yüzler $${k - 1}$, onlar $${k - 2}$ seçenek: $${z}$`,
          `Birler $0$ dışında bir çift rakam: $${e - 1}$ seçenek`,
          `Bu durumda yüzlere $0$ gelemez: $${k - 2}$, onlar: $${k - 2}$ seçenek: $${prod([e - 1, k - 2, k - 2])} = ${nz}$`,
          `Topla: $${z} + ${nz} = ${z + nz}$`,
        ],
      });
    },
    // codes, "en az bir"
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 5);
        const diff = r.bool();
        return numQ({
          text: `Bir kilidin $${n}$ tekerleği var; her tekerlekte $0$ ile $9$ arasındaki rakamlar yazılı. ${diff ? 'Rakamları farklı' : 'Rakamları tekrar edebilen'} kaç farklı şifre vardır?`,
          ans: diff ? perm(10, n) : 10 ** n,
          wrong: diff ? [10 ** n, 9 * perm(9, n - 1), 10 * n, comb(10, n)] : [perm(10, n), 9 * 10 ** (n - 1), 10 * n, 10 ** (n - 1)],
          sol: diff ? [`Her tekerlekte bir öncekinden bir az seçenek kalır.`, `$${prod(Array.from({ length: n }, (_, i) => 10 - i))} = ${perm(10, n)}$`] : ['Her tekerlek için $10$ seçenek var.', `$10^{${n}} = ${tex(10 ** n)}$`],
        });
      }
      if (lv === 2) {
        const d = r.int(4, 7);
        const n = r.int(2, 4);
        const digits = Array.from({ length: d }, (_, i) => i + 1).join(', ');
        return numQ({
          text: `$\\{${digits}\\}$ kümesinin elemanlarıyla yazılan $${n}$ basamaklı sayıların kaçında en az bir rakam tekrar eder?`,
          ans: d ** n - perm(d, n),
          wrong: [d ** n, perm(d, n), d ** n - d, n * d],
          sol: ['"En az bir" sorusunda tümünden istenmeyenleri çıkar.', `Bütün sayılar: $${d}^{${n}} = ${d ** n}$`, `Hiç tekrar olmayanlar: $${prod(Array.from({ length: n }, (_, i) => d - i))} = ${perm(d, n)}$`, `$${d ** n} - ${perm(d, n)} = ${d ** n - perm(d, n)}$`],
        });
      }
      const k = r.int(6, 9);
      const n = r.int(3, 4);
      const ev = Math.floor(k / 2);
      const od = k - ev;
      const wantEven = r.bool();
      const bad = wantEven ? od : ev;
      const digits = Array.from({ length: k }, (_, i) => i + 1).join(', ');
      return numQ({
        text: `$\\{${digits}\\}$ kümesinin elemanlarıyla yazılan $${n}$ basamaklı sayıların kaçında en az bir **${wantEven ? 'çift' : 'tek'}** rakam vardır? (Rakamlar tekrar edebilir.)`,
        ans: k ** n - bad ** n,
        wrong: [(k - bad) ** n, k ** n, (k - bad) * k ** (n - 1), k ** n - (k - bad) ** n],
        sol: ['Tümünden istenmeyenleri çıkar.', `Bütün sayılar: $${k}^{${n}} = ${k ** n}$`, `Hiç ${wantEven ? 'çift' : 'tek'} rakam olmayanlar: her basamak ${wantEven ? 'tek' : 'çift'} ($${bad}$ rakam): $${bad}^{${n}} = ${bad ** n}$`, `$${k ** n} - ${bad ** n} = ${k ** n - bad ** n}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Permütasyon
const permutasyon: Lesson = {
  id: 'tyt-permutasyon',
  goal: 'Nesnelerin kaç farklı biçimde sıralanacağını, koşullu sıralamalar dahil hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '5 arkadaş sinemada yan yana 5 koltuğa oturacak. Kaç farklı biçimde oturabilirler?\n\nBirinci koltuğa 5 kişiden biri, ikinciye kalan 4 kişiden biri oturur. Çarpma yoluyla sayma burada da işe yarar:\n\n$$5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1 = 120$$',
    },
    {
      k: 'explain',
      text: 'Nesneleri bir sıraya dizmeye **permütasyon** (sıralama) denir. $n$ farklı nesne $n!$ farklı biçimde sıralanır.\n\nSürgüyle $n$ değerini büyüt: sıralama sayısı çok hızlı artar.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 7, value: 4 },
        view: (v) => ({ t: 'formula', tex: `${v}! = ${prod(Array.from({ length: v }, (_, i) => v - i))} = ${tex(fact(v))}` }),
        caption: (v) => `$${v}$ farklı nesne $${tex(fact(v))}$ farklı biçimde sıralanır.`,
      },
      rule: '$n$ farklı nesne $n!$ farklı biçimde sıralanır.',
    },
    {
      k: 'explain',
      text: 'Bazen hepsi değil, bir kısmı sıralanır. 8 koşucudan altın, gümüş ve bronz madalyayı alacaklar kaç biçimde belirlenir?\n\n$$8 \\cdot 7 \\cdot 6 = 336$$\n\n$n$ nesneden $r$ tanesini sıralamanın sayısı $P(n, r)$ ile gösterilir. $n$\'den başlayıp $r$ tane azalan sayı çarpılır.',
      viz: { t: 'formula', tex: 'P(n, r) = \\frac{n!}{(n - r)!}', note: '$P(8, 3) = 8 \\cdot 7 \\cdot 6$' },
      rule: '$P(n, r) = \\frac{n!}{(n - r)!} = n \\cdot (n - 1) \\cdots (n - r + 1)$: $n$ nesneden $r$ tanesinin sıralanışı.',
    },
    {
      k: 'quiz',
      text: '$P(6, 2)$ kaçtır?',
      options: ['$12$', '$15$', '$36$', '$30$', '$720$'],
      answer: 3,
      why: '$P(6, 2) = 6 \\cdot 5 = 30$. $6 \\cdot 2 = 12$ yanlış bir çarpımdır. $15$, seçme sayısıdır (sıra önemsiz). $720 = 6!$, hepsinin sıralanışıdır.',
    },
    {
      k: 'example',
      text: 'A, B, C, D, E kişileri bir sıraya dizilecek. A ile B **yan yana** olmak şartıyla kaç farklı sıralama vardır?',
      lines: [
        'A ile B\'yi bir paket gibi düşün: $[AB]$, C, D, E.',
        'Artık $4$ nesne var: $4! = 24$ sıralama.',
        'Paketin içi de sıralanır: $AB$ veya $BA$: $2! = 2$',
        'Çarp: $24 \\cdot 2 = 48$',
      ],
    },
    {
      k: 'explain',
      text: '"Yan yana **olmasın**" sorusunda tümünden yan yana olanları çıkar.\n\nA, B, C, D, E sıralamalarının tümü $5! = 120$. A ile B\'nin yan yana olduğu $48$ sıralama var. Yan yana olmadığı sıralamalar:\n\n$$120 - 48 = 72$$',
      rule: 'Yan yana olanlar: onları tek paket say, sonra paketin içini sırala. Yan yana olmayanlar: tümü − yan yana olanlar.',
    },
    {
      k: 'input',
      text: 'Birbirinden farklı 6 kitap rafa dizilecek. Belirli 2 kitap yan yana olmak şartıyla kaç farklı dizilim vardır?',
      answer: 240,
      hints: ['Bu 2 kitabı tek paket say. Kaç nesne kalır?', '$5$ nesne $5!$ biçimde sıralanır. Paketin içi kaç biçimde sıralanır?'],
      solution: 'Paket ve 4 kitap: $5! = 120$. Paketin içi: $2! = 2$. Toplam $120 \\cdot 2 = 240$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Paket yöntemiyle sayarken paketin **içindeki** sıralamayı unutma. 3 kişi yan yana olacaksa paket içi $3! = 6$ biçimde sıralanır, $2$ değil.\n\nSınavda $24$ ile $48$ şıkkı birlikte verilir: biri bu hatanın sonucudur.',
    },
    {
      k: 'explain',
      text: '4 kişi yuvarlak bir masaya oturuyor. Herkes bir sandalye sağa kayarsa kimin kimin yanında oturduğu değişmez. Bu iki oturuş aynı sayılır.\n\nBir kişiyi yerine sabitle; kalan $n - 1$ kişiyi sırala. **Dairesel sıralama** sayısı $(n - 1)!$ olur.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [0, 2], B: [2, 0], C: [0, -2], D: [-2, 0] },
        circles: [{ c: 'O', r: 2, dash: true }],
        hide: ['O'],
      },
      rule: '$n$ kişi yuvarlak masaya $(n - 1)!$ farklı biçimde oturur.',
    },
    {
      k: 'quiz',
      text: '5 kişi yuvarlak bir masaya kaç farklı biçimde oturabilir?',
      options: ['$120$', '$60$', '$24$', '$5$', '$12$'],
      answer: 2,
      why: 'Bir kişiyi sabitle, kalan $4$ kişiyi sırala: $(5 - 1)! = 4! = 24$. $120 = 5!$ düz sıra için doğrudur; dairede dönmeler aynı sayılır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1808',
      who: 'Christian Kramp',
      text: 'Sıralama sayıları yüzyıllardır hesaplanıyordu ama yazımı uzundu. Kramp, $1$\'den $n$\'ye kadar sayıların çarpımını kısaca $n!$ diye yazdı.\n\nFaktöriyel çok hızlı büyür: $20!$ on dokuz basamaklı bir sayıdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir yarışmada ilk üç dereceyi alanların listesi bir permütasyondur. Bir koşu yarışında 8 kulvar 8 sporcuya $8! = 40\\,320$ biçimde dağıtılabilir.\n\nBir kargo aracının 6 adrese uğrama sırası $6! = 720$ farklıdır. Rota programları en kısa sırayı bu seçenekler arasından arar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $n$ farklı nesne: $n!$ sıralama.\n- $n$ nesneden $r$ tanesi: $P(n, r) = \\frac{n!}{(n - r)!}$\n- Yan yana: paket yap, paketin içini de sırala.\n- Yuvarlak masa: $(n - 1)!$\n\nKarıştırma: "yan yana olmasın" = tümü − yan yana olanlar.',
    },
  ],
  gens: [
    // P(n, r)
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(5, 10);
        const k = r.int(2, 3);
        return numQ({
          text: `$${n}$ kişilik bir yarışmada ${k === 2 ? 'birinci ve ikinci' : 'birinci, ikinci ve üçüncü'} kaç farklı biçimde belirlenebilir?`,
          ans: perm(n, k),
          wrong: [comb(n, k), n ** k, n * k, perm(n, k - 1)],
          sol: [`Birinci için $${n}$ seçenek, sonra her derece için bir az.`, `$P(${n}, ${k}) = ${prod(Array.from({ length: k }, (_, i) => n - i))} = ${perm(n, k)}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(4, 15);
        const k = n * (n - 1);
        return numQ({
          text: `$P(n, 2) = ${k}$ olduğuna göre $n$ kaçtır?`,
          ans: n,
          wrong: [n - 1, n + 1, k / 2, n + 2],
          sol: ['$P(n, 2) = n \\cdot (n - 1)$', `$n(n - 1) = ${k}$`, `Ardışık iki sayının çarpımı $${k}$: $${n} \\cdot ${n - 1} = ${k}$`, `$n = ${n}$`],
        });
      }
      const n = r.int(5, 9);
      const who = r.pick(NAMES);
      const ans = 3 * (n - 1) * (n - 2);
      return numQ({
        text: `$${n}$ kişilik bir kulüpten başkan, başkan yardımcısı ve sekreter seçilecek. ${who} mutlaka bir görev alacaktır. Görev dağılımı kaç farklı biçimde yapılabilir?`,
        ans,
        wrong: [perm(n, 3), perm(n - 1, 3), (n - 1) * (n - 2), 2 * (n - 1) * (n - 2)],
        sol: [`${who} için $3$ görevden biri seçilir: $3$ seçenek`, `Kalan iki görev, kalan $${n - 1}$ kişiye sırayla verilir: $${n - 1} \\cdot ${n - 2} = ${(n - 1) * (n - 2)}$`, `Çarp: $3 \\cdot ${(n - 1) * (n - 2)} = ${ans}$`],
      });
    },
    // side by side
    (r, lv) => {
      const [p, q] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 1) {
        const n = r.int(4, 7);
        const ans = 2 * fact(n - 1);
        return numQ({
          text: `${p} ve ${gen(q)} de bulunduğu $${n}$ kişi bir sıraya dizilecek. ${p} ile ${q} yan yana olmak şartıyla kaç farklı sıralama vardır?`,
          ans,
          wrong: [fact(n - 1), fact(n), fact(n) - ans, 2 * fact(n)],
          sol: [`${p} ile ${acc(q)} paket yap: $${n - 1}$ nesne, $${fa(n - 1)}$`, 'Paketin içi: $2! = 2$', `$${fact(n - 1)} \\cdot 2 = ${ans}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(4, 7);
        const side = 2 * fact(n - 1);
        return numQ({
          text: `${p} ve ${gen(q)} de bulunduğu $${n}$ kişi bir sıraya dizilecek. ${p} ile ${q} yan yana **olmamak** şartıyla kaç farklı sıralama vardır?`,
          ans: fact(n) - side,
          wrong: [side, fact(n) - fact(n - 1), fact(n), 2 * fact(n - 2)],
          sol: [`Tümü: $${fa(n)}$`, `Yan yana olanlar: $${fact(n - 1)} \\cdot 2 = ${side}$`, `Yan yana olmayanlar: $${fact(n)} - ${side} = ${fact(n) - side}$`],
        });
      }
      const g = r.int(2, 4);
      const b = r.int(2, 4);
      if (r.bool()) {
        const ans = 2 * fact(g) * fact(b);
        return numQ({
          text: `$${g}$ kız ve $${b}$ erkek öğrenci bir sıraya dizilecek. Kızlar kendi aralarında, erkekler kendi aralarında yan yana olmak şartıyla kaç farklı sıralama vardır?`,
          ans,
          wrong: [fact(g) * fact(b), fact(g + b), 2 * fact(g + b - 1), fact(g) + fact(b)],
          sol: ['Kızlar bir paket, erkekler bir paket: $2$ paket $2! = 2$ biçimde sıralanır.', `Kız paketinin içi: $${fa(g)}$`, `Erkek paketinin içi: $${fa(b)}$`, `$2 \\cdot ${fact(g)} \\cdot ${fact(b)} = ${ans}$`],
        });
      }
      const ans = fact(b + 1) * fact(g);
      return numQ({
        text: `$${g}$ kız ve $${b}$ erkek öğrenci bir sıraya dizilecek. Kızların hepsi yan yana olmak şartıyla kaç farklı sıralama vardır?`,
        ans,
        wrong: [fact(b + 1), fact(b + 1) * 2, fact(g) * fact(b), fact(g + b) - ans],
        sol: [`Kızlar bir paket: paket ve $${b}$ erkek, toplam $${b + 1}$ nesne: $${fa(b + 1)}$`, `Paketin içi: $${fa(g)}$`, `$${fact(b + 1)} \\cdot ${fact(g)} = ${ans}$`],
      });
    },
    // round table and fixed places
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(4, 8);
        return numQ({
          text: `$${n}$ kişi yuvarlak bir masaya kaç farklı biçimde oturabilir?`,
          ans: fact(n - 1),
          wrong: [fact(n), fact(n - 2), n, fact(n) / 2],
          sol: ['Bir kişiyi sabitle; dönmeler aynı sayılır.', `Kalan $${n - 1}$ kişiyi sırala: $(${n} - 1)! = ${fact(n - 1)}$`],
        });
      }
      const who = r.pick(NAMES);
      if (lv === 2) {
        const n = r.int(4, 7);
        const ans = 2 * fact(n - 1);
        return numQ({
          text: `${gen(who)} de bulunduğu $${n}$ kişi bir sıraya dizilecek. ${who} en başta veya en sonda olmak şartıyla kaç farklı sıralama vardır?`,
          ans,
          wrong: [fact(n - 1), fact(n) - ans, fact(n), 2 * fact(n - 2)],
          sol: [`${who} için $2$ yer var: baş veya son.`, `Kalan $${n - 1}$ kişi: $${fa(n - 1)}$`, `$2 \\cdot ${fact(n - 1)} = ${ans}$`],
        });
      }
      const n = r.int(5, 8);
      const other = r.pick(NAMES.filter((x) => x !== who));
      const ans = 2 * fact(n - 2);
      return numQ({
        text: `${who} ve ${gen(other)} de bulunduğu $${n}$ kişi yuvarlak bir masaya oturacak. ${who} ile ${other} yan yana olmak şartıyla kaç farklı biçimde oturabilirler?`,
        ans,
        wrong: [fact(n - 2), 2 * fact(n - 1), fact(n - 1) - ans, fact(n - 1)],
        sol: [`İkisini paket yap: dairede $${n - 1}$ nesne var.`, `Dairesel sıralama: $(${n - 1} - 1)! = ${fact(n - 2)}$`, 'Paketin içi: $2! = 2$', `$${fact(n - 2)} \\cdot 2 = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tekrarlı permütasyon
/** n! / (a! · b! · ...) for the letters (or digits) of a list */
const multi = (xs: readonly (string | number)[]): number => {
  const cnt = new Map<string | number, number>();
  for (const x of xs) cnt.set(x, (cnt.get(x) ?? 0) + 1);
  let d = 1;
  for (const c of cnt.values()) d *= fact(c);
  return fact(xs.length) / d;
};

/** the repeated items of a list: 'A: 2, N: 2' style text and the formula n! / (a! · b!) */
const multiTex = (xs: readonly (string | number)[]): string => {
  const cnt = new Map<string | number, number>();
  for (const x of xs) cnt.set(x, (cnt.get(x) ?? 0) + 1);
  const rep = [...cnt.values()].filter((c) => c > 1);
  return rep.length ? `\\frac{${xs.length}!}{${rep.map((c) => `${c}!`).join(' \\cdot ')}}` : `${xs.length}!`;
};

/** shortest grid paths from (0, 0) to (w, h) */
const paths = (w: number, h: number): number => comb(w + h, w);

/** a w × h street grid with A at the corner, B opposite, and an optional point C */
const gridViz = (w: number, h: number, c?: [number, number]): Exclude<Visual, Dyn> => ({
  t: 'plot',
  x: [-0.5, w + 0.5],
  y: [-0.5, h + 0.5],
  vlines: Array.from({ length: w + 1 }, (_, i) => i),
  hlines: Array.from({ length: h + 1 }, (_, i) => i),
  pts: [{ x: 0, y: 0, label: 'A' }, { x: w, y: h, label: 'B' }, ...(c ? [{ x: c[0], y: c[1], label: 'C', tone: 'warn' as const }] : [])],
  tick: 1,
});

const WORDS = ['ANNE', 'KAYAK', 'BABA', 'DEDE', 'KARAR', 'ADANA', 'ELELE', 'KELEBEK', 'ANKARA', 'TEKERLEK', 'SAYISAL', 'KABAK', 'MATEMATİK', 'BAKKAL'];

const tekrarli: Lesson = {
  id: 'tyt-tekrarli-perm',
  goal: 'Aynı nesneler içeren dizilişleri ve ızgaradaki en kısa yolları sayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'ANNE kelimesinin harfleriyle kaç farklı dizilim yazılır? $4! = 24$ mü?\n\nİki N\'ye bir an $N_1$ ve $N_2$ de. $AN_1N_2E$ ile $AN_2N_1E$ iki ayrı sıralama gibi sayılır. Ama ikisi de aynı kelimedir: ANNE.',
    },
    {
      k: 'explain',
      text: '$24$ sıralamada her kelime iki kez sayıldı: N\'lerin kendi arasındaki $2!$ sıralaması kadar. Bu yüzden $24$\'ü $2!$\'e böl: $12$ farklı kelime.\n\n$n$ nesnenin $a$ tanesi aynı, $b$ tanesi aynıysa böl: **tekrarlı permütasyon**.',
      viz: {
        t: 'table',
        head: ['N\'lere ad verince', 'Gerçek kelime'],
        rows: [
          ['$AN_1N_2E$, $AN_2N_1E$', 'ANNE'],
          ['$N_1AEN_2$, $N_2AEN_1$', 'NAEN'],
          ['$EN_1AN_2$, $EN_2AN_1$', 'ENAN'],
        ],
      },
      rule: '$n$ nesnenin $a$ tanesi aynı, $b$ tanesi aynı ise dizilim sayısı $\\frac{n!}{a! \\cdot b!}$',
    },
    {
      k: 'quiz',
      text: 'KAYAK kelimesinin harfleri yer değiştirilerek kaç farklı dizilim yazılır?',
      options: ['$120$', '$60$', '$30$', '$20$', '$15$'],
      answer: 2,
      why: '5 harf var: K iki kez, A iki kez. $\\frac{5!}{2! \\cdot 2!} = \\frac{120}{4} = 30$. Yalnız bir tekrarı hesaba katan $60$ bulur.',
    },
    {
      k: 'example',
      text: 'MATEMATİK kelimesinin harfleriyle kaç farklı dizilim yazılır?',
      lines: ['Harfleri say: $9$ harf.', 'Tekrarlar: M iki, A iki, T iki kez. E, İ, K birer kez.', 'Formül: $\\frac{9!}{2! \\cdot 2! \\cdot 2!}$', '$9! = 362\\,880$ ve $2! \\cdot 2! \\cdot 2! = 8$', '$\\frac{362\\,880}{8} = 45\\,360$'],
    },
    {
      k: 'input',
      text: '$1, 1, 2, 2, 2, 3$ rakamlarının hepsi kullanılarak kaç farklı altı basamaklı sayı yazılır?',
      answer: 60,
      hints: ['$6$ rakam var. Hangileri kaç kez tekrar ediyor?', '$1$ iki kez, $2$ üç kez: $\\frac{6!}{2! \\cdot 3!}$'],
      solution: '$\\frac{6!}{2! \\cdot 3!} = \\frac{720}{2 \\cdot 6} = 60$',
    },
    {
      k: 'explain',
      text: 'Izgara biçimli sokaklarda A\'dan B\'ye yalnız sağa (S) ve yukarı (Y) giderek en kısa yoldan gidilir. Her yol bir harf dizisidir: 4 sağ ve 3 yukarı için $SSYSYSY$ gibi.\n\nYol sayısı, bu harflerin dizilim sayısıdır. Sürgüyle ızgarayı genişlet.',
      viz: {
        t: 'dyn',
        param: { label: 'Sağ adım', min: 1, max: 6, value: 4 },
        view: (v) => gridViz(v, 3),
        caption: (v) => `$${v}$ S ve $3$ Y: $\\frac{${v + 3}!}{${v}! \\cdot 3!} = ${paths(v, 3)}$ en kısa yol`,
      },
      rule: 'Izgarada $m$ sağ ve $n$ yukarı adımlı en kısa yol sayısı $\\frac{(m + n)!}{m! \\cdot n!}$',
    },
    {
      k: 'example',
      text: 'Izgarada A $(0, 0)$, C $(2, 1)$ ve B $(4, 3)$ noktasındadır. A\'dan B\'ye C\'ye uğrayarak en kısa yoldan kaç farklı biçimde gidilir?',
      viz: gridViz(4, 3, [2, 1]),
      lines: ['Yolu ikiye böl: A\'dan C\'ye **ve** C\'den B\'ye.', 'A\'dan C\'ye: $2$ S, $1$ Y: $\\frac{3!}{2! \\cdot 1!} = 3$', 'C\'den B\'ye: $2$ S, $2$ Y: $\\frac{4!}{2! \\cdot 2!} = 6$', 'Çarp: $3 \\cdot 6 = 18$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Rakam dizerken $0$ başa gelemez. $0, 0, 1, 2$ rakamlarıyla dört basamaklı sayılar:\n\n- Bütün dizilimler: $\\frac{4!}{2!} = 12$\n- $0$ ile başlayanlar: kalan $0, 1, 2$ dizilir: $3! = 6$\n\nSayı olanlar: $12 - 6 = 6$. Yalnız **aynı** nesneler için bölünür; farklı renkte toplar aynı değildir.',
    },
    {
      k: 'quiz',
      text: '$1, 0, 0, 3, 3$ rakamlarının hepsi kullanılarak kaç farklı beş basamaklı sayı yazılır?',
      options: ['$30$', '$18$', '$12$', '$24$', '$6$'],
      answer: 1,
      why: 'Bütün dizilimler: $\\frac{5!}{2! \\cdot 2!} = 30$. $0$ ile başlayanlar: kalan $1, 0, 3, 3$ için $\\frac{4!}{2!} = 12$. Sayılar: $30 - 12 = 18$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1713',
      who: 'Jacob Bernoulli',
      text: 'Bernoulli\'nin ölümünden sonra basılan "Tahmin Sanatı" kitabı, permütasyon ve kombinasyonu düzenli biçimde anlattı. Tekrarlı nesnelerin dizilişi de bu kitapta işlenir.\n\nKitap şunu da ispatlar: bir deney çok kez tekrarlanırsa gözlenen oran gerçek olasılığa yaklaşır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kare ızgara biçimli bir mahallede kurye, en kısa rotaların sayısını bu yöntemle bulur. Kelime oyunlarında bir kelimenin harfleriyle kaç dizilim kurulacağı da tekrarlı permütasyondur.\n\nBir test 10 sorudan oluşsun: 4 tane A, 6 tane B cevap. Cevap anahtarı $\\frac{10!}{4! \\cdot 6!} = 210$ farklı olabilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a$ tanesi aynı, $b$ tanesi aynı $n$ nesne: $\\frac{n!}{a! \\cdot b!}$\n- Izgarada $m$ sağ, $n$ yukarı: $\\frac{(m + n)!}{m! \\cdot n!}$ yol.\n- Bir noktaya uğrama: iki parçanın yol sayılarını çarp.\n\nKarıştırma: $0$ başa gelemez; önce hepsini say, sonra $0$ ile başlayanları çıkar.',
    },
  ],
  gens: [
    // letters of a word
    (r, lv) => {
      const pool = lv === 1 ? WORDS.filter((w) => [...w].length <= 5) : WORDS.filter((w) => [...w].length > 5);
      const w = r.pick(pool);
      const xs = [...w];
      const ans = multi(xs);
      if (lv < 3)
        return numQ({
          text: `${w} kelimesinin harfleri yer değiştirilerek anlamlı veya anlamsız kaç farklı kelime yazılır?`,
          ans,
          wrong: [fact(xs.length), ans * 2, ans / 2, fact(xs.length - 1)],
          sol: [`$${xs.length}$ harf var. Tekrar eden harfleri say.`, `$${multiTex(xs)} = ${ans}$`],
        });
      const first = r.pick([...new Set(xs)]);
      const rest = [...xs];
      rest.splice(rest.indexOf(first), 1);
      const a2 = multi(rest);
      return numQ({
        text: `${w} kelimesinin harfleri yer değiştirilerek yazılan kelimelerin kaçı ${first} harfiyle başlar?`,
        ans: a2,
        wrong: [ans, fact(rest.length), Math.round(ans / xs.length), a2 * 2],
        sol: [`İlk harfi ${first} olarak sabitle.`, `Kalan $${rest.length}$ harfi diz: ${rest.join(', ')}`, `$${multiTex(rest)} = ${a2}$`],
      });
    },
    // digits with repetitions
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 3);
        const b = r.int(1, 3);
        const [x, y, z] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        const xs = [...Array<number>(a).fill(x), ...Array<number>(b).fill(y), z];
        const ans = multi(xs);
        return numQ({
          text: `$${xs.join(', ')}$ rakamlarının hepsi kullanılarak kaç farklı $${xs.length}$ basamaklı sayı yazılır?`,
          ans,
          wrong: [fact(xs.length), fact(xs.length) / fact(a), ans * 2, fact(xs.length - 1)],
          sol: [`$${xs.length}$ rakam var: $${x}$ ${a} kez, $${y}$ ${b} kez tekrar ediyor.`, `$${multiTex(xs)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const zeros = r.int(1, 2);
        const [x, y] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
        const xs = [...Array<number>(zeros).fill(0), x, x, y, ...(r.bool() ? [y] : [])];
        const all = multi(xs);
        const rest = [...xs];
        rest.splice(rest.indexOf(0), 1);
        const bad = multi(rest);
        return numQ({
          text: `$${xs.join(', ')}$ rakamlarının hepsi kullanılarak kaç farklı $${xs.length}$ basamaklı sayı yazılır?`,
          ans: all - bad,
          wrong: [all, bad, fact(xs.length) - fact(xs.length - 1), all - fact(xs.length - 1)],
          sol: [`Bütün dizilimler: $${multiTex(xs)} = ${all}$`, `$0$ ile başlayanlar: kalan ${rest.join(', ')} dizilir: $${multiTex(rest)} = ${bad}$`, `Sayılar: $${all} - ${bad} = ${all - bad}$`],
        });
      }
      // even numbers, no zero
      const ev = r.pick([2, 4, 6, 8]);
      const [o1, o2] = r.shuffle([1, 3, 5, 7, 9]).slice(0, 2);
      const xs = r.shuffle([...Array<number>(r.int(1, 2)).fill(ev), ...Array<number>(r.int(1, 3)).fill(o1), ...Array<number>(r.int(1, 2)).fill(o2)]);
      const rest = [...xs];
      rest.splice(rest.indexOf(ev), 1);
      const ans = multi(rest);
      return numQ({
        text: `$${xs.join(', ')}$ rakamlarının hepsi kullanılarak yazılan $${xs.length}$ basamaklı sayıların kaçı çifttir?`,
        ans,
        wrong: [multi(xs), fact(rest.length), ans * 2, multi(xs) - ans],
        sol: [`Çift olması için birler basamağına $${ev}$ gelmeli; başka çift rakam yok.`, `Kalan rakamlar dizilir: ${rest.join(', ')}`, `$${multiTex(rest)} = ${ans}$`],
      });
    },
    // shortest paths on a grid
    (r, lv) => {
      const w = r.int(3, 6);
      const h = r.int(2, 4);
      const all = paths(w, h);
      if (lv === 1)
        return numQ({
          text: `Şekildeki ızgarada yalnız sağa ve yukarı gidilerek A'dan B'ye en kısa yoldan kaç farklı biçimde gidilir?`,
          viz: gridViz(w, h),
          ans: all,
          wrong: [w * h, fact(w + h), 2 ** (w + h), all + w],
          sol: [`Her yolda $${w}$ sağ (S) ve $${h}$ yukarı (Y) adım var.`, `Yol sayısı bu harflerin dizilimidir: $\\frac{${w + h}!}{${w}! \\cdot ${h}!} = ${all}$`],
        });
      const cx = r.int(1, w - 1);
      const cy = r.int(1, h - 1);
      const p1 = paths(cx, cy);
      const p2 = paths(w - cx, h - cy);
      if (lv === 2)
        return numQ({
          text: `Şekildeki ızgarada yalnız sağa ve yukarı gidilerek A'dan B'ye, C noktasına **uğramak** şartıyla en kısa yoldan kaç farklı biçimde gidilir?`,
          viz: gridViz(w, h, [cx, cy]),
          ans: p1 * p2,
          wrong: [p1 + p2, all, all - p1 * p2, p1 * p2 * 2],
          sol: [`A'dan C'ye: $${cx}$ S, $${cy}$ Y: $${p1}$ yol`, `C'den B'ye: $${w - cx}$ S, $${h - cy}$ Y: $${p2}$ yol`, `Çarp: $${p1} \\cdot ${p2} = ${p1 * p2}$`],
        });
      return numQ({
        text: `Şekildeki ızgarada yalnız sağa ve yukarı gidilerek A'dan B'ye, C noktasına **uğramamak** şartıyla en kısa yoldan kaç farklı biçimde gidilir?`,
        viz: gridViz(w, h, [cx, cy]),
        ans: all - p1 * p2,
        wrong: [p1 * p2, all, all - p1 - p2, all - p1],
        sol: [`Bütün yollar: $\\frac{${w + h}!}{${w}! \\cdot ${h}!} = ${all}$`, `C'ye uğrayanlar: $${p1} \\cdot ${p2} = ${p1 * p2}$`, `Uğramayanlar: $${all} - ${p1 * p2} = ${all - p1 * p2}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kombinasyon
const kombinasyon: Lesson = {
  id: 'tyt-kombinasyon',
  goal: 'Sıranın önemsiz olduğu seçimleri kombinasyonla sayabilir, permütasyondan ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'A, B, C, D adlı 4 öğrenciden 2 kişilik bir temsilci grubu seçilecek. Permütasyonla $4 \\cdot 3 = 12$ bulursun.\n\nAma "A ve B" grubu ile "B ve A" grubu aynı gruptur. Burada sıra önemli değil. Gerçek sayı kaç?',
    },
    {
      k: 'explain',
      text: 'Tablodaki 12 sıralama ikişer ikişer aynı grubu verir: $\\frac{12}{2!} = 6$ grup.\n\nSıranın önemli olmadığı seçime **kombinasyon** denir. $n$ nesneden $r$ tanesini seçmenin sayısı $C(n, r)$ ile gösterilir. Her grup $r!$ kez sayıldığı için $P(n, r)$ değerini $r!$ ile böl.',
      viz: {
        t: 'table',
        head: ['Sıralamalar', 'Grup'],
        rows: [
          ['AB, BA', '{A, B}'],
          ['AC, CA', '{A, C}'],
          ['AD, DA', '{A, D}'],
          ['BC, CB', '{B, C}'],
          ['BD, DB', '{B, D}'],
          ['CD, DC', '{C, D}'],
        ],
      },
      rule: '$C(n, r) = \\frac{P(n, r)}{r!} = \\frac{n!}{r! \\cdot (n - r)!}$: $n$ nesneden sırasız $r$ tanesini seçme sayısı.',
    },
    {
      k: 'quiz',
      text: '$C(5, 2)$ kaçtır?',
      options: ['$20$', '$10$', '$25$', '$5$', '$60$'],
      answer: 1,
      why: '$C(5, 2) = \\frac{5 \\cdot 4}{2!} = \\frac{20}{2} = 10$. $20 = P(5, 2)$: sıralamadır, $2!$ ile bölünmemiştir.',
    },
    {
      k: 'explain',
      text: '6 kişiden 2 kişiyi gezmeye seçmek, kalacak 4 kişiyi seçmekle aynı iştir. Bu yüzden $C(6, 2) = C(6, 4)$.\n\nSürgüyle $r$ değerini değiştir; çubuklar ortaya göre simetriktir. Ayrıca $C(n, 0) = C(n, n) = 1$ ve $C(n, 1) = n$.',
      viz: {
        t: 'dyn',
        param: { label: 'r', min: 0, max: 6, value: 2 },
        view: () => ({ t: 'chart', kind: 'bar', data: Array.from({ length: 7 }, (_, k) => ({ label: `C(6, ${k})`, value: comb(6, k) })) }),
        caption: (v) => `$C(6, ${v}) = C(6, ${6 - v}) = ${comb(6, v)}$`,
      },
      rule: '$C(n, r) = C(n, n - r)$. Ayrıca $C(n, 0) = C(n, n) = 1$ ve $C(n, 1) = n$.',
    },
    {
      k: 'example',
      text: '5 kız ve 4 erkek arasından 2 kız ve 1 erkekten oluşan 3 kişilik bir komite kaç farklı biçimde seçilir?',
      lines: ['Kızlardan 2 kişi seç: $C(5, 2) = 10$', 'Erkeklerden 1 kişi seç: $C(4, 1) = 4$', 'Kızlar **ve** erkekler: çarp.', '$10 \\cdot 4 = 40$'],
    },
    {
      k: 'input',
      text: '7 kişilik bir gruptan 3 kişilik bir ekip kaç farklı biçimde seçilir?',
      answer: 35,
      hints: ['Ekipte görev yok; sıra önemli değil. Kombinasyon kullan.', '$C(7, 3) = \\frac{7 \\cdot 6 \\cdot 5}{3!}$'],
      solution: '$C(7, 3) = \\frac{7 \\cdot 6 \\cdot 5}{3 \\cdot 2 \\cdot 1} = \\frac{210}{6} = 35$',
    },
    {
      k: 'explain',
      text: 'Hiçbir üçü aynı doğru üzerinde olmayan $n$ nokta düşün.\n\n- İki nokta bir doğru belirtir: $C(n, 2)$ doğru.\n- Üç nokta bir üçgen belirtir: $C(n, 3)$ üçgen.\n\nNoktaların sırası önemli değildir: ACD üçgeni ile DCA üçgeni aynıdır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 2], B: [-1.9, 0.62], C: [-1.18, -1.62], D: [1.18, -1.62], E: [1.9, 0.62] },
        polys: [{ p: 'ACD', fill: 'acc' }],
        segs: [{ s: 'BE', dash: true }],
      },
      rule: 'Hiçbir üçü doğrusal olmayan $n$ nokta: $C(n, 2)$ doğru ve $C(n, 3)$ üçgen belirtir.',
    },
    {
      k: 'example',
      text: 'Düzlemde 8 nokta var. Bunlardan yalnız 3 tanesi aynı doğru üzerindedir. Bu noktalar kaç üçgen ve kaç doğru belirtir?',
      lines: [
        'Üçgen: $C(8, 3) = 56$ üçlü var.',
        'Doğrusal 3 nokta üçgen kurmaz: $C(3, 3) = 1$ üçlüyü çıkar: $56 - 1 = 55$',
        'Doğru: $C(8, 2) = 28$ ikili var.',
        'Doğrusal 3 noktanın $C(3, 2) = 3$ ikilisi aynı doğruyu verir.',
        '$28 - 3 + 1 = 26$ doğru.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Önce sor: **sıra önemli mi?**\n\n- Başkan ve yardımcı seçmek: görevler farklı, sıra önemli. Permütasyon.\n- İki temsilci seçmek: görev aynı, sıra önemsiz. Kombinasyon.\n\n"En az bir" sorusunda tümünden hiç olmayanları çıkar. $C(4, 1) \\cdot C(6, 2)$ gibi bir çarpım aynı grubu birkaç kez sayar.',
    },
    {
      k: 'quiz',
      text: '4 kız ve 3 erkek arasından 3 kişilik bir grup seçilecek. Grupta en az 1 kız olan kaç seçim vardır?',
      options: ['$60$', '$35$', '$34$', '$31$', '$4$'],
      answer: 2,
      why: 'Tümü: $C(7, 3) = 35$. Hiç kız olmayan: $C(3, 3) = 1$. $35 - 1 = 34$. "Önce bir kız seç, sonra kalan 6 kişiden 2" diyen $4 \\cdot 15 = 60$ bulur; aynı grubu birkaç kez sayar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1261',
      who: 'Yang Hui',
      text: 'Çinli matematikçi Yang Hui, her sayının üstündeki iki sayının toplamı olduğu bir sayı üçgeni yayımladı. Bu üçgendeki sayılar kombinasyon sayılarıdır.\n\nAynı üçgeni 1000 dolayında el-Kerecî de biliyordu. Pascal 1654\'te onu ayrıntılı inceledi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '18 takımlı bir ligde her takım öteki her takımla bir kez oynasa $C(18, 2) = 153$ maç yapılır. Ligler çift devre oynandığı için sayı ikiye katlanır.\n\n49 sayıdan 6\'sını seçtiğin bir loto kuponu, $C(49, 6) = 13\\,983\\,816$ olası kupondan biridir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Seçme (sıra önemsiz): $C(n, r) = \\frac{n!}{r! \\cdot (n - r)!}$\n- $C(n, r) = C(n, n - r)$\n- $n$ nokta: $C(n, 2)$ doğru, $C(n, 3)$ üçgen (üçü doğrusal değilse).\n\nKarıştırma: görev varsa permütasyon, görev yoksa kombinasyon.',
    },
  ],
  gens: [
    // computing C(n, r)
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(5, 10);
        const k = r.int(2, 4);
        return numQ({
          text: `$${n}$ kişilik bir sınıftan $${k}$ kişilik bir ekip kaç farklı biçimde seçilir?`,
          ans: comb(n, k),
          wrong: [perm(n, k), n * k, comb(n, k - 1), comb(n, k) * 2],
          sol: ['Ekipte görev yok: kombinasyon.', `$C(${n}, ${k}) = \\frac{${prod(Array.from({ length: k }, (_, i) => n - i))}}{${k}!} = ${comb(n, k)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 5);
        const b = a + r.int(1, 5);
        const n = a + b;
        return numQ({
          text: `$C(n, ${a}) = C(n, ${b})$ olduğuna göre $C(n, 2)$ kaçtır?`,
          ans: comb(n, 2),
          wrong: [perm(n, 2), n, comb(b - a, 2), comb(n - 1, 2)],
          sol: [`$C(n, r) = C(n, n - r)$ ve $${a} \\ne ${b}$ olduğu için $${a} + ${b} = n$`, `$n = ${n}$`, `$C(${n}, 2) = \\frac{${n} \\cdot ${n - 1}}{2} = ${comb(n, 2)}$`],
        });
      }
      const k = r.int(3, 4);
      const g = r.int(2, 5);
      const b = r.int(k, 6);
      const ans = comb(g + b, k) - comb(b, k);
      return numQ({
        text: `$${g}$ kız ve $${b}$ erkek arasından $${k}$ kişilik bir grup seçilecek. Grupta en az bir kız bulunan kaç farklı seçim vardır?`,
        ans,
        wrong: [g * comb(g + b - 1, k - 1), comb(g + b, k), comb(g + b, k) - comb(g, k), g * comb(b, k - 1)],
        sol: ['"En az bir": tümünden hiç kız olmayanları çıkar.', `Tümü: $C(${g + b}, ${k}) = ${comb(g + b, k)}$`, `Hiç kız yok (hepsi erkek): $C(${b}, ${k}) = ${comb(b, k)}$`, `$${comb(g + b, k)} - ${comb(b, k)} = ${ans}$`],
      });
    },
    // committees
    (r, lv) => {
      if (lv === 1) {
        const g = r.int(3, 7);
        const b = r.int(3, 7);
        const x = r.int(1, 3);
        const y = r.int(1, 3);
        const ans = comb(g, x) * comb(b, y);
        return numQ({
          text: `$${g}$ kız ve $${b}$ erkek arasından $${x}$ kız ve $${y}$ erkekten oluşan bir komite kaç farklı biçimde seçilir?`,
          ans,
          wrong: [comb(g, x) + comb(b, y), comb(g + b, x + y), perm(g, x) * perm(b, y), comb(g, y) * comb(b, x)],
          sol: [`Kızlar: $C(${g}, ${x}) = ${comb(g, x)}$`, `Erkekler: $C(${b}, ${y}) = ${comb(b, y)}$`, `Kızlar **ve** erkekler: $${comb(g, x)} \\cdot ${comb(b, y)} = ${ans}$`],
        });
      }
      const n = r.int(6, 10);
      const k = r.int(3, 4);
      const [p, q] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 2) {
        if (r.bool())
          return numQ({
            text: `${gen(p)} de bulunduğu $${n}$ kişiden $${k}$ kişilik bir ekip seçilecek. ${gen(p)} bulunduğu kaç farklı ekip seçilebilir?`,
            ans: comb(n - 1, k - 1),
            wrong: [comb(n, k), comb(n - 1, k), comb(n, k - 1), k * comb(n - 1, k - 1)],
            sol: [`${p} ekibe önceden alınır.`, `Kalan $${k - 1}$ kişi, kalan $${n - 1}$ kişiden seçilir: $C(${n - 1}, ${k - 1}) = ${comb(n - 1, k - 1)}$`],
          });
        const both = comb(n - 2, k - 2);
        return numQ({
          text: `${p} ve ${gen(q)} de bulunduğu $${n}$ kişiden $${k}$ kişilik bir ekip seçilecek. ${p} ile ${q} aynı ekipte **olmamak** şartıyla kaç farklı ekip seçilebilir?`,
          ans: comb(n, k) - both,
          wrong: [both, comb(n, k), comb(n - 2, k), comb(n, k) - comb(n - 2, k - 1)],
          sol: [`Tümü: $C(${n}, ${k}) = ${comb(n, k)}$`, `İkisi birlikte: kalan $${k - 2}$ kişi $${n - 2}$ kişiden: $C(${n - 2}, ${k - 2}) = ${both}$`, `$${comb(n, k)} - ${both} = ${comb(n, k) - both}$`],
        });
      }
      const g = r.int(3, 6);
      const b = r.int(2, 6);
      const ans = comb(g, 2) * b + comb(g, 3);
      return numQ({
        text: `$${g}$ kız ve $${b}$ erkek arasından $3$ kişilik bir grup seçilecek. Grupta en az $2$ kız bulunan kaç farklı seçim vardır?`,
        ans,
        wrong: [comb(g, 2) * (g + b - 2), comb(g + b, 3) - comb(b, 3), comb(g, 2) * b, comb(g + b, 3)],
        sol: ['Durumlara ayır: tam $2$ kız veya tam $3$ kız.', `Tam $2$ kız, $1$ erkek: $C(${g}, 2) \\cdot C(${b}, 1) = ${comb(g, 2) * b}$`, `Tam $3$ kız: $C(${g}, 3) = ${comb(g, 3)}$`, `Topla: $${comb(g, 2) * b} + ${comb(g, 3)} = ${ans}$`],
      });
    },
    // points, lines and triangles
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(5, 10);
        const tri = r.bool();
        return numQ({
          text: `Düzlemde hiçbir üçü aynı doğru üzerinde olmayan $${n}$ nokta var. Bu noktalar kaç farklı ${tri ? 'üçgen' : 'doğru'} belirtir?`,
          ans: tri ? comb(n, 3) : comb(n, 2),
          wrong: tri ? [perm(n, 3), comb(n, 2), comb(n, 3) * 2, n * 3] : [perm(n, 2), comb(n, 3), n, 2 * n],
          sol: tri ? ['Her üç nokta bir üçgen belirtir; sıra önemsiz.', `$C(${n}, 3) = ${comb(n, 3)}$`] : ['Her iki nokta bir doğru belirtir; sıra önemsiz.', `$C(${n}, 2) = ${comb(n, 2)}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(7, 10);
        const k = r.int(3, 5);
        const tri = r.bool();
        const ans = tri ? comb(n, 3) - comb(k, 3) : comb(n, 2) - comb(k, 2) + 1;
        return numQ({
          text: `Düzlemde $${n}$ nokta var. Bunlardan yalnız $${k}$ tanesi aynı doğru üzerindedir. Bu noktalar kaç farklı ${tri ? 'üçgen' : 'doğru'} belirtir?`,
          ans,
          wrong: tri ? [comb(n, 3), comb(n, 3) - k, comb(n - k, 3), comb(n, 3) - comb(k, 2)] : [comb(n, 2), comb(n, 2) - comb(k, 2), comb(n, 2) - k, comb(n - k, 2) + 1],
          sol: tri
            ? [`Bütün üçlüler: $C(${n}, 3) = ${comb(n, 3)}$`, `Doğrusal $${k}$ noktanın üçlüleri üçgen değil: $C(${k}, 3) = ${comb(k, 3)}$`, `$${comb(n, 3)} - ${comb(k, 3)} = ${ans}$`]
            : [`Bütün ikililer: $C(${n}, 2) = ${comb(n, 2)}$`, `Doğrusal $${k}$ noktanın $C(${k}, 2) = ${comb(k, 2)}$ ikilisi tek doğru verir.`, `$${comb(n, 2)} - ${comb(k, 2)} + 1 = ${ans}$`],
        });
      }
      const a = r.int(3, 6);
      const b = r.int(3, 6);
      const ans = a * comb(b, 2) + b * comb(a, 2);
      return numQ({
        text: `Birbirine paralel iki doğrudan birinin üzerinde $${a}$, ötekinin üzerinde $${b}$ nokta var. Köşeleri bu noktalar olan kaç farklı üçgen çizilebilir?`,
        ans,
        wrong: [comb(a + b, 3), comb(a, 2) * comb(b, 2), comb(a + b, 3) - comb(a, 3), a * comb(b, 2)],
        sol: ['Üç köşe aynı doğrudan seçilemez. İki durum var.', `Birinci doğrudan $1$, ikinciden $2$ nokta: $${a} \\cdot C(${b}, 2) = ${a * comb(b, 2)}$`, `Birinci doğrudan $2$, ikinciden $1$ nokta: $C(${a}, 2) \\cdot ${b} = ${b * comb(a, 2)}$`, `Topla: $${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Binom açılımı
/** x to a power for LaTeX: xp(1) = 'x', xp(3) = 'x^{3}' */
const xp = (k: number): string => (k === 1 ? 'x' : `x^{${k}}`);

const binom: Lesson = {
  id: 'tyt-binom',
  goal: 'Pascal üçgenini kurar; binom açılımında terim sayısı, katsayılar toplamı ve istenen terimi bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$(a + b)^2 = a^2 + 2ab + b^2$ özdeşliğini biliyorsun. $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ olur.\n\n$(a + b)^{10}$ açılımını çarparak bulmak çok uzun sürer. Katsayılarda bir düzen var mı?',
      viz: {
        t: 'table',
        head: ['Kuvvet', 'Katsayılar'],
        rows: [
          ['$(a + b)^1$', '$1 \\quad 1$'],
          ['$(a + b)^2$', '$1 \\quad 2 \\quad 1$'],
          ['$(a + b)^3$', '$1 \\quad 3 \\quad 3 \\quad 1$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Katsayıları alt alta diz. Kenarlara $1$ yaz. Her iç sayı, hemen üstündeki iki sayının toplamıdır: $3 + 3 = 6$, $4 + 6 = 10$.\n\nBu sayı üçgenine **Pascal üçgeni** denir. Satırlar $0$\'dan başlayarak numaralanır.',
      viz: { t: 'formula', tex: '\\begin{array}{c} 1 \\\\ 1 \\quad 1 \\\\ 1 \\quad 2 \\quad 1 \\\\ 1 \\quad 3 \\quad 3 \\quad 1 \\\\ 1 \\quad 4 \\quad 6 \\quad 4 \\quad 1 \\\\ 1 \\quad 5 \\quad 10 \\quad 10 \\quad 5 \\quad 1 \\end{array}' },
      rule: 'Pascal üçgeninde kenarlar $1$\'dir; her iç sayı üstündeki iki sayının toplamıdır.',
    },
    {
      k: 'explain',
      text: '$(a + b)^3 = (a + b)(a + b)(a + b)$. Çarparken her parantezden ya $a$ ya $b$ alırsın. $ab^2$ terimi, $b$ alınan $2$ parantezi seçince çıkar: $C(3, 2) = 3$ yol.\n\nBu yüzden $n$. satır $C(n, 0), C(n, 1), \\dots, C(n, n)$ sayılarıdır. Bu açılıma **binom açılımı** denir.',
      rule: '$(a + b)^n$ açılımında $a^{n - r}b^r$ teriminin katsayısı $C(n, r)$\'dir.',
    },
    {
      k: 'quiz',
      text: '$(x + 2)^3$ açılımında $x$ teriminin katsayısı kaçtır?',
      options: ['$6$', '$3$', '$12$', '$8$', '$4$'],
      answer: 2,
      why: '$x^1 \\cdot 2^2$ terimi: $C(3, 2) \\cdot x \\cdot 2^2 = 3 \\cdot 4x = 12x$. Açılım: $x^3 + 6x^2 + 12x + 8$. $3$, $2^2$ çarpanını unutunca çıkar.',
    },
    {
      k: 'explain',
      text: '$(a + b)^n$ açılımında $n + 1$ terim vardır. Değişkenlere $1$ yazarsan her terim yalnız katsayısına döner. Bu yüzden **katsayılar toplamı** için değişkenlere $1$ yaz. **Sabit terim** ($x$ içermeyen terim) için $x$ yerine $0$ yaz.\n\nSürgüyle $n$ değerini değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 7, value: 4 },
        view: (v) => ({ t: 'formula', tex: `${Array.from({ length: v + 1 }, (_, k) => comb(v, k)).join(' + ')} = ${2 ** v}` }),
        caption: (v) => `$(a + b)^{${v}}$: $${v + 1}$ terim, katsayılar toplamı $(1 + 1)^{${v}} = ${2 ** v}$`,
      },
      rule: '$(a + b)^n$ açılımında $n + 1$ terim vardır. Katsayılar toplamı için değişkenlere $1$, sabit terim için $x$ yerine $0$ yaz.',
    },
    {
      k: 'example',
      text: '$(2x - 1)^5$ açılımını incele.',
      lines: [
        'Terim sayısı: $5 + 1 = 6$',
        'Katsayılar toplamı: $x = 1$ yaz: $(2 - 1)^5 = 1$',
        'Sabit terim: $x = 0$ yaz: $(-1)^5 = -1$',
        '$x^4$ terimi: $(2x)^4$ ve $(-1)^1$ birlikte: $C(5, 1) \\cdot (2x)^4 \\cdot (-1)$',
        '$5 \\cdot 16x^4 \\cdot (-1) = -80x^4$. Katsayı $-80$.',
      ],
    },
    {
      k: 'input',
      text: '$(x + 3)^4$ açılımındaki katsayılar toplamı kaçtır?',
      answer: 256,
      hints: ['Katsayılar toplamı için $x$ yerine $1$ yaz.', '$(1 + 3)^4 = 4^4$'],
      solution: '$x = 1$ için $(1 + 3)^4 = 4^4 = 256$.',
    },
    {
      k: 'explain',
      text: 'Açılım $a$\'nın kuvveti azalarak yazılır. Baştan $(r + 1)$. terim:\n\n$$T_{r + 1} = C(n, r) \\cdot a^{n - r} \\cdot b^r$$\n\nÖrnek: $(x - 2)^6$ açılımında baştan 3. terim $r = 2$ ile bulunur: $C(6, 2) \\cdot x^4 \\cdot (-2)^2 = 60x^4$.',
      rule: '$(a + b)^n$ açılımında baştan $(r + 1)$. terim $C(n, r) \\cdot a^{n - r} \\cdot b^r$\'dir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Baştan 3. terim için $r = 3$ değil, $r = 2$ alınır; çünkü ilk terim $r = 0$ ile başlar.\n\n$b$ negatifse işaretini de kuvvete al: $(x - 2)$ için $b = -2$. Katsayılar toplamını terim sayısıyla karıştırma: $(x + 3)^4$ için biri $256$, öteki $5$.',
    },
    {
      k: 'quiz',
      text: '$\\left(x^2 + \\frac{1}{x}\\right)^6$ açılımında sabit terim kaçtır?',
      options: ['$20$', '$6$', '$15$', '$1$', '$30$'],
      answer: 2,
      why: 'Genel terim: $C(6, r) \\cdot (x^2)^{6 - r} \\cdot x^{-r} = C(6, r) \\cdot x^{12 - 3r}$. Sabit terim için $12 - 3r = 0$, yani $r = 4$. $C(6, 4) = 15$. $r = 3$ alan $20$ bulur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1000 dolayı',
      who: 'el-Kerecî',
      text: 'Bağdat\'ta el-Kerecî, $x$, $x^2$, $x^3$ gibi kuvvetlerle sayılarla işlem yapar gibi işlem yaptı. $(a + b)^n$ açılımının katsayılarını veren üçgeni de kullandı.\n\nÜçgen 1261\'de Çin\'de Yang Hui\'nin kitabında yer aldı. Pascal 1654\'te onu ayrıntılı inceledi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bankada yıllık yüzde 1 faiz alan para 10 yılda $1{,}01^{10}$ katına çıkar. Açılımın ilk üç terimi: $1 + 10 \\cdot 0{,}01 + 45 \\cdot 0{,}0001 = 1{,}1045$. Gerçek değer $1{,}1046$ dolayıdır.\n\nBilim müzelerindeki Galton tahtasında düşen bilyeler, Pascal üçgenindeki sayılarla orantılı yığılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Pascal üçgeni: her sayı üstündeki iki sayının toplamı.\n- $(a + b)^n$: $n + 1$ terim; $a^{n - r}b^r$ katsayısı $C(n, r)$.\n- Katsayılar toplamı: değişkenlere $1$ yaz. Sabit terim: $x$ yerine $0$ yaz.\n\nKarıştırma: baştan $(r + 1)$. terimde $C(n, r)$ kullanılır, $C(n, r + 1)$ değil.',
    },
  ],
  gens: [
    // number of terms and the sum of the coefficients
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 3);
        let b = r.nz(-3, 3);
        while (a + b === 0) b = r.nz(-3, 3);
        const n = r.int(2, 6);
        const ans = (a + b) ** n;
        return numQ({
          text: `$(${poly2(a, b)})^{${n}}$ açılımındaki katsayılar toplamı kaçtır?`,
          ans,
          positive: false,
          wrong: [n + 1, (a + b) * n, a ** n + b ** n, (a - b) ** n],
          sol: ['Katsayılar toplamı için $x$ yerine $1$ yaz.', `$(${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)})^{${n}} = ${par(a + b)}^{${n}} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 3);
        const b = r.nz(-3, 3);
        const n = r.int(3, 5);
        const S = (a + b) ** n;
        const C = b ** n;
        return numQ({
          text: `$(${poly2(a, b)})^{${n}}$ açılımında katsayılar toplamı ile sabit terimin farkı (katsayılar toplamı − sabit terim) kaçtır?`,
          ans: S - C,
          positive: false,
          wrong: [S + C, S, a ** n, S - b],
          sol: [`Katsayılar toplamı ($x = 1$): $${par(a + b)}^{${n}} = ${S}$`, `Sabit terim ($x = 0$): $${par(b)}^{${n}} = ${C}$`, `Fark: $${S} - ${par(C)} = ${S - C}$`],
        });
      }
      const base = r.int(2, 5);
      const n = r.int(3, base === 2 ? 10 : base === 3 ? 6 : 5);
      const a = base - 1;
      return numQ({
        text: `$(x + ${a})^n$ açılımındaki katsayılar toplamı $${base ** n}$ olduğuna göre açılımda kaç terim vardır?`,
        ans: n + 1,
        wrong: [n, 2 * n, base, n + 2],
        sol: [`Katsayılar toplamı: $x = 1$ için $(1 + ${a})^n = ${base}^n$`, `$${base}^n = ${base ** n}$ ise $n = ${n}$`, `Terim sayısı: $n + 1 = ${n + 1}$`],
      });
    },
    // the coefficient of a term
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(3, 6);
        const b = r.nz(-3, 3);
        const k = r.int(1, n - 1);
        const ans = comb(n, n - k) * b ** (n - k);
        return numQ({
          text: `$(${poly2(1, b)})^{${n}}$ açılımında $${xp(k)}$ teriminin katsayısı kaçtır?`,
          ans,
          positive: false,
          wrong: [comb(n, k - 1) * b ** (n - k + 1), b ** (n - k), comb(n, k) * b ** k, n * b ** (n - k)],
          sol: [`$${xp(k)}$ terimi: $x$ kuvveti $${k}$, $${par(b)}$ kuvveti $${n - k}$`, `$C(${n}, ${n - k}) \\cdot ${par(b)}^{${n - k}} = ${comb(n, n - k)} \\cdot ${par(b ** (n - k))}$`, `$= ${ans}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(4, 7);
        const b = r.nz(-3, 3);
        const t = r.int(2, 4);
        const k = t - 1;
        const ans = comb(n, k) * b ** k;
        return numQ({
          text: `$(${poly2(1, b)})^{${n}}$ açılımı $x$'in azalan kuvvetlerine göre yazılıyor. Baştan $${t}$. terimin katsayısı kaçtır?`,
          ans,
          positive: false,
          wrong: [comb(n, t) * b ** t, comb(n, k) * Math.abs(b) ** k * (b < 0 && k % 2 === 1 ? 1 : -1), comb(n, k), comb(n, k) * b ** t],
          sol: [`Baştan $${t}$. terim: $r = ${k}$`, `$T_{${t}} = C(${n}, ${k}) \\cdot x^{${n - k}} \\cdot ${par(b)}^{${k}}$`, `Katsayı: $${comb(n, k)} \\cdot ${par(b ** k)} = ${ans}$`],
        });
      }
      const [p, q] = r.pick([
        [1, 1],
        [2, 1],
        [1, 2],
      ]);
      const n = (p + q) * r.int(p + q === 2 ? 2 : 1, p + q === 2 ? 4 : 3);
      const c = r.pick([1, 2, 3, -1, -2]);
      const k = (p * n) / (p + q);
      const ans = comb(n, k) * c ** k;
      const frac = `\\frac{${Math.abs(c)}}{${xp(q)}}`;
      return numQ({
        text: `$\\left(${xp(p)} ${c < 0 ? '-' : '+'} ${frac}\\right)^{${n}}$ açılımında sabit terim kaçtır?`,
        ans,
        positive: false,
        wrong: [comb(n, k), comb(n, k + 1) * c ** (k + 1), comb(n, k - 1) * c ** (k - 1), c ** k],
        sol: [
          `Genel terim: $C(${n}, r) \\cdot (${xp(p)})^{${n} - r} \\cdot ${par(c)}^r \\cdot x^{-${q === 1 ? '' : q}r}$`,
          `$x$'in kuvveti: $${p === 1 ? '' : p}(${n} - r) - ${q === 1 ? '' : q}r = 0$`,
          `$r = ${k}$`,
          `Sabit terim: $C(${n}, ${k}) \\cdot ${par(c)}^{${k}} = ${comb(n, k)} \\cdot ${par(c ** k)} = ${ans}$`,
        ],
      });
    },
    // Pascal's triangle and sums
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(4, 10);
        return numQ({
          text: `$C(${n}, 0) + C(${n}, 1) + C(${n}, 2) + \\dots + C(${n}, ${n})$ toplamı kaçtır?`,
          ans: 2 ** n,
          wrong: [n * n, 2 * n, 2 ** (n - 1), 2 ** n - 1],
          sol: [`Bu toplam, $(a + b)^{${n}}$ açılımının katsayılar toplamıdır.`, `$a = b = 1$ yaz: $(1 + 1)^{${n}} = 2^{${n}} = ${2 ** n}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(5, 10);
        const k = r.int(1, n - 2);
        return numQ({
          text: `$C(${n}, ${k}) + C(${n}, ${k + 1})$ toplamı kaçtır?`,
          ans: comb(n + 1, k + 1),
          wrong: [2 * comb(n, k + 1), comb(n + 1, k), comb(n, k + 2), comb(n + 1, k + 2)],
          sol: ['Pascal üçgeninde yan yana iki sayının toplamı, altlarındaki sayıdır.', `$C(${n}, ${k}) + C(${n}, ${k + 1}) = C(${n + 1}, ${k + 1})$`, `$= ${comb(n, k)} + ${comb(n, k + 1)} = ${comb(n + 1, k + 1)}$`],
        });
      }
      const n = r.int(4, 10);
      if (r.bool())
        return numQ({
          text: `$C(${n}, 1) + C(${n}, 2) + \\dots + C(${n}, ${n - 1})$ toplamı kaçtır?`,
          ans: 2 ** n - 2,
          wrong: [2 ** n, 2 ** n - 1, 2 ** (n - 1), 2 ** n - n],
          sol: [`Bütün satır: $C(${n}, 0) + \\dots + C(${n}, ${n}) = 2^{${n}} = ${2 ** n}$`, `Eksik iki terim: $C(${n}, 0) = 1$ ve $C(${n}, ${n}) = 1$`, `$${2 ** n} - 2 = ${2 ** n - 2}$`],
        });
      return numQ({
        text: `$C(${n}, 0) + C(${n}, 2) + C(${n}, 4) + \\dots$ toplamı (alt sayısı çift olan terimler) kaçtır?`,
        ans: 2 ** (n - 1),
        wrong: [2 ** n, 2 ** n - 2, 2 ** (n - 2), n * 2],
        sol: [
          `$a = 1$, $b = 1$: bütün terimlerin toplamı $2^{${n}}$`,
          `$a = 1$, $b = -1$: $(1 - 1)^{${n}} = 0$; çift terimler toplamı tek terimler toplamına eşit.`,
          `İkisi eşit ve toplamları $2^{${n}}$: her biri $2^{${n - 1}} = ${2 ** (n - 1)}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Olasılık
/** events of two dice: the name and the test */
const TWO_DICE: [string, (a: number, b: number) => boolean][] = [
  ['en az bir zarın 6 gelme', (a, b) => a === 6 || b === 6],
  ['zarların farklı gelme', (a, b) => a !== b],
  ['üst yüzlerdeki sayıların çarpımının çift olma', (a, b) => (a * b) % 2 === 0],
  ['üst yüzlerdeki sayıların toplamının asal olma', (a, b) => [2, 3, 5, 7, 11].includes(a + b)],
  ['üst yüzlerdeki sayıların farkının 2 olma', (a, b) => Math.abs(a - b) === 2],
];

const count2 = (f: (a: number, b: number) => boolean): number => DICE.filter(([a, b]) => f(a, b)).length;

const olasilik: Lesson = {
  id: 'tyt-olasilik',
  goal: 'Eş olasılıklı bir deneyde bir olayın olasılığını, tümleyenini ve birleşimini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir zar atıyorsun. 6 gelme şansın mı yüksek, çift sayı gelme şansın mı? Sezgin çift sayı der.\n\nAma "ne kadar yüksek?" sorusu bir sayı ister. Şansı sayıyla ölçmenin yolu, olası sonuçları saymaktır.',
    },
    {
      k: 'explain',
      text: 'Zar atmak bir **deney**dir. Bütün olası sonuçların kümesine **örnek uzay** denir: $S = \\{1, 2, 3, 4, 5, 6\\}$.\n\nÖrnek uzayın bir alt kümesine **olay** denir. "Çift sayı gelmesi" olayı: $A = \\{2, 4, 6\\}$.',
      viz: { t: 'dots', groups: [3, 3], perRow: 3, labels: ['A: 2, 4, 6', '1, 3, 5'] },
    },
    {
      k: 'explain',
      text: 'Bütün sonuçların gelme şansı eşitse deney **eş olasılıklı**dır. O zaman $A$ olayının **olasılığı**:\n\n$$P(A) = \\frac{s(A)}{s(S)}$$\n\n$s(A)$: $A$\'daki sonuç sayısı. Zarda çift gelme: $\\frac{3}{6} = \\frac{1}{2}$. Olasılık $0$ ile $1$ arasındadır.',
      viz: {
        t: 'numline',
        min: 0,
        max: 1,
        step: 0.25,
        marks: [
          { x: 0, label: 'imkânsız', tone: 'err' },
          { x: 0.5, label: 'çift gelme', tone: 'info' },
          { x: 1, label: 'kesin', tone: 'ok' },
        ],
      },
      rule: 'Eş olasılıklı deneyde $P(A) = \\frac{s(A)}{s(S)}$ ve $0 \\le P(A) \\le 1$. İmkânsız olayın olasılığı $0$, kesin olayınki $1$\'dir.',
    },
    {
      k: 'quiz',
      text: 'Bir zar atılıyor. Üst yüze asal sayı gelme olasılığı kaçtır?',
      options: ['$\\frac{1}{3}$', '$\\frac{2}{3}$', '$\\frac{1}{6}$', '$\\frac{1}{2}$', '$\\frac{5}{6}$'],
      answer: 3,
      why: 'Asal sayılar: $2$, $3$, $5$. $\\frac{3}{6} = \\frac{1}{2}$. $1$ asal değildir; onu sayan $\\frac{2}{3}$ bulur.',
    },
    {
      k: 'example',
      text: 'İki zar birlikte atılıyor. Üst yüzlerdeki sayıların toplamının $7$ olma olasılığı kaçtır?',
      viz: {
        t: 'table',
        head: ['+', '1', '2', '3', '4', '5', '6'],
        rows: [1, 2, 3, 4, 5, 6].map((a) => [`**${a}**`, ...[1, 2, 3, 4, 5, 6].map((b) => (a + b === 7 ? '**7**' : String(a + b)))]),
      },
      lines: ['Her zarda $6$ sonuç var: örnek uzayda $6 \\cdot 6 = 36$ sıralı ikili.', 'Toplamı $7$ olanlar: $(1, 6)$, $(2, 5)$, $(3, 4)$, $(4, 3)$, $(5, 2)$, $(6, 1)$', '$s(A) = 6$', '$P(A) = \\frac{6}{36} = \\frac{1}{6}$'],
    },
    {
      k: 'input',
      text: 'İki zar birlikte atılıyor. Üst yüzlerdeki sayıların toplamının $10$ olma olasılığı kaçtır? (Kesir olarak yaz.)',
      answer: '1/12',
      hints: ['Örnek uzayda $36$ sonuç var.', 'Toplamı $10$ olanlar: $(4, 6)$, $(5, 5)$, $(6, 4)$.'],
      solution: '$3$ sonuç uygun: $\\frac{3}{36} = \\frac{1}{12}$.',
    },
    {
      k: 'explain',
      text: '$A$ olayının **olmaması**, $A$\'nın **tümleyen**idir: $A\'$. İkisinin olasılıkları toplamı $1$\'dir.\n\n"En az bir" sorularında tümleyen işi kısaltır. İki para atılıyor: en az bir yazı gelme olasılığı, $1$\'den hiç yazı gelmeme olasılığı çıkarılarak bulunur. Ağaçta tek kötü dal TT: $1 - \\frac{1}{4} = \\frac{3}{4}$.',
      viz: {
        t: 'tree',
        root: {
          label: 'Başla',
          kids: [
            { label: 'Y', kids: [{ label: 'YY', tone: 'ok' }, { label: 'YT', tone: 'ok' }] },
            { label: 'T', kids: [{ label: 'TY', tone: 'ok' }, { label: 'TT', tone: 'err' }] },
          ],
        },
      },
      rule: '$P(A\') = 1 - P(A)$. "En az bir" sorusunda $1$\'den "hiç olmama" olasılığını çıkar.',
    },
    {
      k: 'explain',
      text: '1\'den 20\'ye kadar numaralı kartlardan biri çekiliyor. $A$: 2\'ye bölünür (10 kart), $B$: 3\'e bölünür (6 kart). Hem 2\'ye hem 3\'e bölünen 3 kart iki kez sayılır; bir kez çıkar:\n\n$$P(A \\cup B) = \\frac{10}{20} + \\frac{6}{20} - \\frac{3}{20} = \\frac{13}{20}$$',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '7', ab: '3', b: '3', out: '7' }, shade: ['a', 'ab', 'b'] },
      rule: '$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$. Ortak sonuç yoksa (ayrık olaylar) $P(A \\cup B) = P(A) + P(B)$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\frac{s(A)}{s(S)}$ formülü yalnız sonuçlar eş olasılıklıysa çalışır.\n\nİki zarın toplamı $2$ ile $12$ arasında $11$ değer alır. Ama "toplamın $7$ olma olasılığı $\\frac{1}{11}$" yanlıştır: toplam $7$ altı biçimde, toplam $2$ yalnız $(1, 1)$ ile gelir. Sıralı ikilileri say.',
    },
    {
      k: 'quiz',
      text: 'Bir torbada 4 kırmızı ve 6 mavi top var. Torbadan aynı anda 2 top çekiliyor. İkisinin de kırmızı olma olasılığı kaçtır?',
      options: ['$\\frac{4}{25}$', '$\\frac{2}{5}$', '$\\frac{2}{15}$', '$\\frac{1}{3}$', '$\\frac{4}{45}$'],
      answer: 2,
      why: 'Bütün ikililer: $C(10, 2) = 45$. İki kırmızı: $C(4, 2) = 6$. $\\frac{6}{45} = \\frac{2}{15}$. $\\frac{4}{25}$, ilk topu geri atınca çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1654',
      who: 'Blaise Pascal ve Pierre de Fermat',
      text: 'Bir zar oyunu yarıda kesilirse ortadaki para nasıl paylaşılmalı? Pascal ve Fermat bu soruyu mektuplaşarak çözdü. Olası bütün sonuçları saydılar.\n\nOlasılık kuramı böyle doğdu. 1933\'te Kolmogorov, olasılığı üç basit kabule dayandırdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hava durumunda "yağış olasılığı yüzde 70" der: geçmişteki benzer günlerin yüzde 70\'inde yağmur yağmıştır.\n\nSigorta şirketleri kaza olasılığına göre poliçe fiyatı belirler. Oyunlarda sandıktan nadir eşya çıkma olasılığı da önceden belirlenen bir kesirdir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Eş olasılıklı deney: $P(A) = \\frac{s(A)}{s(S)}$\n- Tümleyen: $P(A\') = 1 - P(A)$\n- Birleşim: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$\n\nKarıştırma: iki zarın toplamları eş olasılıklı değildir; sıralı ikilileri say.',
    },
  ],
  gens: [
    // dice
    (r, lv) => {
      if (lv === 1) {
        const [name, xs] = r.pick(DIE_EVENTS);
        const k = xs.length;
        return probQ({
          text: `Bir zar atılıyor. Üst yüze ${name} gelme olasılığı kaçtır?`,
          ans: [k, 6],
          wrong: [
            [6 - k, 6],
            [1, k],
            [k, 5],
            [1, 6],
          ],
          sol: ['Örnek uzay: $\\{1, 2, 3, 4, 5, 6\\}$, $6$ sonuç.', `İstenen sonuçlar: $\\{${xs.join(', ')}\\}$, $${k}$ sonuç.`, `$P = ${frEq(k, 6)}$`],
        });
      }
      if (lv === 2) {
        const s = r.int(3, 11);
        const pairs = DICE.filter(([a, b]) => a + b === s);
        const k = pairs.length;
        return probQ({
          text: `İki zar birlikte atılıyor. Üst yüzlerdeki sayıların toplamının $${s}$ olma olasılığı kaçtır?`,
          ans: [k, 36],
          wrong: [
            [1, 11],
            [k, 18],
            [k + 1, 36],
            [36 - k, 36],
          ],
          sol: ['Örnek uzay: $6 \\cdot 6 = 36$ sıralı ikili.', `Toplamı $${s}$ olanlar: ${pairs.map(([a, b]) => `$(${a}, ${b})$`).join(', ')}`, `$P = ${frEq(k, 36)}$`],
        });
      }
      const [name, f] = r.pick(TWO_DICE);
      const k = count2(f);
      const comp = 36 - k;
      return probQ({
        text: `İki zar birlikte atılıyor. ${name.charAt(0).toUpperCase() + name.slice(1)} olasılığı kaçtır?`,
        ans: [k, 36],
        wrong: [
          [comp, 36],
          [k - 1, 36],
          [k + 1, 36],
          [k, 35],
        ],
        sol: ['Örnek uzay: $36$ sıralı ikili.', `İstenmeyen durumları say: $${comp}$. Uygun durumlar: $36 - ${comp} = ${k}$`, `$P = ${frEq(k, 36)}$`],
      });
    },
    // drawing balls
    (r, lv) => {
      const x = r.int(2, 7);
      const y = r.int(2, 7);
      const t = x + y;
      if (lv === 1) {
        const z = r.int(1, 6);
        const all = x + y + z;
        const [cn, cv] = r.pick([
          ['kırmızı', x],
          ['mavi', y],
          ['yeşil', z],
        ] as [string, number][]);
        return probQ({
          text: `Bir torbada $${x}$ kırmızı, $${y}$ mavi ve $${z}$ yeşil top var. Rastgele çekilen bir topun ${cn} olma olasılığı kaçtır?`,
          ans: [cv, all],
          wrong: [
            [cv, all - cv],
            [all - cv, all],
            [1, 3],
            [cv, all + 1],
          ],
          sol: [`Toplam top: $${x} + ${y} + ${z} = ${all}$`, `${cn.charAt(0).toUpperCase() + cn.slice(1)} top: $${cv}$`, `$P = ${frEq(cv, all)}$`],
        });
      }
      const all2 = comb(t, 2);
      if (lv === 2)
        return probQ({
          text: `Bir torbada $${x}$ kırmızı ve $${y}$ mavi top var. Torbadan aynı anda $2$ top çekiliyor. İkisinin de kırmızı olma olasılığı kaçtır?`,
          ans: [comb(x, 2), all2],
          wrong: [
            [x * x, t * t],
            [x, t],
            [comb(x, 2), t],
            [x - 1, t - 1],
          ],
          sol: [`Bütün ikililer: $C(${t}, 2) = ${all2}$`, `İki kırmızı: $C(${x}, 2) = ${comb(x, 2)}$`, `$P = ${frEq(comb(x, 2), all2)}$`],
        });
      if (r.bool())
        return probQ({
          text: `Bir torbada $${x}$ kırmızı ve $${y}$ mavi top var. Torbadan aynı anda $2$ top çekiliyor. Topların farklı renkte olma olasılığı kaçtır?`,
          ans: [x * y, all2],
          wrong: [
            [2 * x * y, t * t],
            [x * y, t * t],
            [comb(x, 2) + comb(y, 2), all2],
            [x + y, all2],
          ],
          sol: [`Bütün ikililer: $C(${t}, 2) = ${all2}$`, `Bir kırmızı **ve** bir mavi: $${x} \\cdot ${y} = ${x * y}$`, `$P = ${frEq(x * y, all2)}$`],
        });
      return probQ({
        text: `Bir torbada $${x}$ kırmızı ve $${y}$ mavi top var. Torbadan aynı anda $2$ top çekiliyor. En az birinin kırmızı olma olasılığı kaçtır?`,
        ans: [all2 - comb(y, 2), all2],
        wrong: [
          [comb(y, 2), all2],
          [x * y, all2],
          [x, t],
          [comb(x, 2), all2],
        ],
        sol: ['Tümleyen: hiç kırmızı olmaması, yani ikisinin de mavi olması.', `İki mavi: $\\frac{C(${y}, 2)}{C(${t}, 2)} = \\frac{${comb(y, 2)}}{${all2}}$`, `$P = 1 - \\frac{${comb(y, 2)}}{${all2}} = ${fr(all2 - comb(y, 2), all2)}$`],
      });
    },
    // complement and union
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 5);
        const N = 2 ** n;
        const same = r.bool();
        return probQ({
          text: same ? `$${n}$ madenî para birlikte atılıyor. Hepsinin aynı yüzü (hepsi yazı veya hepsi tura) gelme olasılığı kaçtır?` : `$${n}$ madenî para birlikte atılıyor. En az birinin yazı gelme olasılığı kaçtır?`,
          ans: same ? [2, N] : [N - 1, N],
          wrong: same
            ? [
                [1, N],
                [1, 2],
                [N - 2, N],
                [2, n],
              ]
            : [
                [1, N],
                [1, 2],
                [n, N],
                [N - 2, N],
              ],
          sol: [`Her para $2$ sonuç verir: $2^{${n}} = ${N}$ sonuç.`, same ? 'Uygun sonuçlar: hepsi yazı veya hepsi tura: $2$' : `Tümleyen: hiç yazı yok, hepsi tura: $1$ sonuç.`, same ? `$P = \\frac{2}{${N}} = ${fr(2, N)}$` : `$P = 1 - \\frac{1}{${N}} = ${fr(N - 1, N)}$`],
        });
      }
      if (lv === 2) {
        const [a, b] = r.pick([
          [2, 3],
          [2, 5],
          [3, 4],
          [3, 5],
          [4, 6],
          [2, 7],
          [4, 5],
        ]);
        const l = (a * b) / gcd(a, b);
        const N = l * r.int(Math.max(1, Math.ceil(20 / l)), Math.floor(60 / l));
        const k = N / a + N / b - N / l;
        return probQ({
          text: `$1$'den $${N}$'e kadar numaralanmış kartlardan biri rastgele çekiliyor. Kartın numarasının $${a}$'e veya $${b}$'e bölünebilme olasılığı kaçtır?`.replace(`$${a}$'e`, `$${a}$ ile`).replace(`$${b}$'e bölünebilme`, `$${b}$ ile bölünebilme`).replace(`$${N}$'e`, `$${N}$ sayısına`),
          ans: [k, N],
          wrong: [
            [N / a + N / b, N],
            [N / l, N],
            [N - k, N],
            [N / a + N / b - 2 * (N / l), N],
          ],
          sol: [`$${a}$ ile bölünenler: $${N / a}$. $${b}$ ile bölünenler: $${N / b}$`, `İkisiyle de bölünenler ($${l}$ ile): $${N / l}$`, `$${N / a} + ${N / b} - ${N / l} = ${k}$`, `$P = ${frEq(k, N)}$`],
        });
      }
      const n = r.pick([10, 12, 15, 20]);
      const c = r.int(1, 3);
      const a = r.int(c + 1, Math.floor(n / 2));
      const b = r.int(c + 1, Math.floor(n / 2));
      const u = a + b - c;
      return probQ({
        text: `$A$ ve $B$ aynı deneyin iki olayıdır. $P(A) = ${fr(a, n)}$, $P(B) = ${fr(b, n)}$ ve $P(A \\cap B) = ${fr(c, n)}$ olduğuna göre $A$ ve $B$ olaylarından hiçbirinin olmama olasılığı kaçtır?`,
        ans: [n - u, n],
        wrong: [
          [n - a - b, n],
          [u, n],
          [n - c, n],
          [n - a - b + 2 * c, n],
        ],
        sol: [`$P(A \\cup B) = ${fr(a, n)} + ${fr(b, n)} - ${fr(c, n)} = ${fr(u, n)}$`, 'Hiçbirinin olmaması, $A \\cup B$ olayının tümleyenidir.', `$1 - ${fr(u, n)} = ${fr(n - u, n)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Koşullu olasılık
/** a two-way table: girls and boys, with and without glasses */
const classTable = (gg: number, gn: number, bg: number, bn: number): Exclude<Visual, Dyn> => ({
  t: 'table',
  head: ['', 'Gözlüklü', 'Gözlüksüz', 'Toplam'],
  rows: [
    ['Kız', String(gg), String(gn), String(gg + gn)],
    ['Erkek', String(bg), String(bn), String(bg + bn)],
    ['Toplam', String(gg + bg), String(gn + bn), String(gg + gn + bg + bn)],
  ],
});

const kosullu: Lesson = {
  id: 'tyt-kosullu',
  goal: 'Bir bilgi verildiğinde olasılığı güncelleyebilir, bağımsız ve bağımlı olayların olasılığını hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir zar atıldı ama sonucu görmedin. 6 gelme olasılığı $\\frac{1}{6}$.\n\nArkadaşın "çift geldi" diyor. Artık olası sonuçlar yalnız $2$, $4$, $6$. 6 gelme olasılığı hâlâ $\\frac{1}{6}$ mı?',
    },
    {
      k: 'explain',
      text: '"$B$ olduğu bilindiğine göre $A$\'nın olasılığı" $P(A \\mid B)$ diye yazılır. Buna **koşullu olasılık** denir.\n\nBilgi örnek uzayı $B$\'ye daraltır. Zarda: $B = \\{2, 4, 6\\}$, $A = \\{6\\}$. $P(A \\mid B) = \\frac{1}{3}$.\n\n$$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$$',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { ab: '6', b: '2, 4', out: '1, 3, 5' }, shade: ['ab', 'b'] },
      rule: '$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{s(A \\cap B)}{s(B)}$: bilgi, örnek uzayı $B$\'ye daraltır.',
    },
    {
      k: 'quiz',
      text: 'İki madenî para atıldı. En az birinin yazı geldiği biliniyor. İkisinin de yazı gelmiş olma olasılığı kaçtır?',
      options: ['$\\frac{1}{2}$', '$\\frac{1}{4}$', '$\\frac{1}{3}$', '$\\frac{2}{3}$', '$\\frac{3}{4}$'],
      answer: 2,
      why: 'Bilgi örnek uzayı daraltır: $B = \\{YY, YT, TY\\}$. Bunlardan yalnız $YY$ uygun: $\\frac{1}{3}$. Bilgiyi kullanmayan $\\frac{1}{4}$ bulur.',
    },
    {
      k: 'example',
      text: '30 kişilik bir sınıfın tablosu verilmiştir. Rastgele seçilen bir öğrencinin gözlüklü olduğu biliniyor. Bu öğrencinin kız olma olasılığı kaçtır?',
      viz: classTable(6, 12, 4, 8),
      lines: ['Bilgi: öğrenci gözlüklü. Örnek uzay gözlüklülere daralır: $6 + 4 = 10$ kişi.', 'Bunlardan kız olanlar: $6$', 'Olasılık: $\\frac{6}{10} = \\frac{3}{5}$'],
    },
    {
      k: 'explain',
      text: 'Bir para ve bir zar atılıyor. Paranın yazı gelmesi zarı hiç etkilemez. Böyle olaylara **bağımsız olaylar** denir: $P(A \\mid B) = P(A)$.\n\nKoşullu olasılık formülünden şu çıkar:\n\n$$P(A \\cap B) = P(A) \\cdot P(B)$$',
      rule: '$A$ ile $B$ bağımsızsa $P(A \\cap B) = P(A) \\cdot P(B)$.',
    },
    {
      k: 'input',
      text: 'Bir madenî para ve bir zar birlikte atılıyor. Paranın yazı, zarın $6$ gelme olasılığı kaçtır? (Kesir olarak yaz.)',
      answer: '1/12',
      hints: ['Para ile zar birbirini etkilemez: olaylar bağımsızdır.', 'Yazı gelme olasılığı $\\frac{1}{2}$, $6$ gelme olasılığı $\\frac{1}{6}$. Çarp.'],
      solution: '$\\frac{1}{2} \\cdot \\frac{1}{6} = \\frac{1}{12}$',
    },
    {
      k: 'explain',
      text: 'Torbada 3 kırmızı (K), 2 mavi (M) top var. Çekilen top **geri atılmıyor**. İlk top ikinci çekilişi etkiler: olaylar **bağımlı**dır.\n\nAğaçta her dalın üstüne o anki olasılığı yaz. Bir yolun olasılığı, dallardaki sayıların çarpımıdır: $P(KK) = \\frac{3}{5} \\cdot \\frac{2}{4} = \\frac{3}{10}$.',
      viz: {
        t: 'tree',
        root: {
          label: 'Başla',
          kids: [
            { label: 'K', edge: '3/5', tone: 'err', kids: [{ label: 'K', edge: '2/4', tone: 'err' }, { label: 'M', edge: '2/4', tone: 'info' }] },
            { label: 'M', edge: '2/5', tone: 'info', kids: [{ label: 'K', edge: '3/4', tone: 'err' }, { label: 'M', edge: '1/4', tone: 'info' }] },
          ],
        },
      },
      rule: '$P(A \\cap B) = P(A) \\cdot P(B \\mid A)$. Ağaçta bir yolun olasılığı, dallardaki olasılıkların çarpımıdır.',
    },
    {
      k: 'example',
      text: 'Aynı torbadan (3 K, 2 M) geri atmadan iki top çekiliyor. Topların farklı renkte olma olasılığı kaçtır?',
      lines: ['Farklı renk iki yoldan olur: $KM$ veya $MK$.', '$P(KM) = \\frac{3}{5} \\cdot \\frac{2}{4} = \\frac{6}{20}$', '$P(MK) = \\frac{2}{5} \\cdot \\frac{3}{4} = \\frac{6}{20}$', 'Yollar ayrık: topla. $\\frac{12}{20} = \\frac{3}{5}$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '**Ayrık** ile **bağımsız** aynı şey değildir. Ayrık olaylar birlikte olamaz: $P(A \\cap B) = 0$. Biri olunca öteki kesinlikle olmaz; yani birbirini etkiler.\n\nSoruda "geri atılarak" mı "geri atılmadan" mı yazıyor, dikkatle oku. Geri atılınca çekilişler bağımsızdır.',
    },
    {
      k: 'quiz',
      text: 'Torbada 3 kırmızı ve 2 mavi top var. Bir top çekilip rengine bakılıyor ve **geri atılıyor**. Sonra bir top daha çekiliyor. İki topun da kırmızı olma olasılığı kaçtır?',
      options: ['$\\frac{3}{10}$', '$\\frac{6}{25}$', '$\\frac{3}{5}$', '$\\frac{2}{5}$', '$\\frac{9}{25}$'],
      answer: 4,
      why: 'Top geri atıldığı için çekilişler bağımsız: $\\frac{3}{5} \\cdot \\frac{3}{5} = \\frac{9}{25}$. $\\frac{3}{10}$, geri atılmadan çekilişin sonucudur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1763',
      who: 'Thomas Bayes',
      text: 'İngiltere\'de Bayes\'in ölümünden sonra yayımlanan yazısı şunu sorar: yeni bir bilgi geldiğinde bir olayın olasılığı nasıl değişir?\n\nBu, koşullu olasılıktır: "$B$ olduğu bilindiğine göre $A$\'nın olasılığı". Bugün bu fikir onun adıyla anılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'E-posta programı bir iletinin istenmeyen ileti olma olasılığını, içindeki kelimeler bilindiğine göre hesaplar ve süzer.\n\nBir hastalık testi pozitif çıktığında doktor "test pozitif olduğuna göre hasta olma olasılığı" ile karar verir. Bu, testin doğruluk oranından farklı bir sayıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$: örnek uzay $B$\'ye daralır.\n- Bağımsız: $P(A \\cap B) = P(A) \\cdot P(B)$\n- Bağımlı (geri atmadan): $P(A \\cap B) = P(A) \\cdot P(B \\mid A)$; ağaçta dalları çarp.\n\nKarıştırma: ayrık olaylar bağımsız değildir.',
    },
  ],
  gens: [
    // conditional probability by counting
    (r, lv) => {
      if (lv === 1) {
        let A = DIE_EVENTS[0];
        let B = DIE_EVENTS[1];
        let both: number[] = [];
        for (let t = 0; t < 50; t++) {
          [A, B] = r.shuffle(DIE_EVENTS).slice(0, 2);
          both = A[1].filter((x) => B[1].includes(x));
          if (both.length && both.length < B[1].length) break;
        }
        return probQ({
          text: `Bir zar atılıyor. Üst yüze ${B[0]} geldiği biliniyor. Bu sayının ${A[0]} olma olasılığı kaçtır?`,
          ans: [both.length, B[1].length],
          wrong: [
            [both.length, 6],
            [A[1].length, 6],
            [both.length, A[1].length],
            [B[1].length - both.length, B[1].length],
            [B[1].length, 6],
            [both.length + 1, B[1].length + 1],
          ],
          sol: [`Bilgi: sonuç $\\{${B[1].join(', ')}\\}$ kümesinde. $${B[1].length}$ sonuç.`, `Bunlardan ${A[0]} olanlar: $\\{${both.join(', ')}\\}$`, `$P = ${frEq(both.length, B[1].length)}$`],
        });
      }
      if (lv === 2) {
        const gg = r.int(2, 9);
        const gn = r.int(3, 12);
        const bg = r.int(2, 9);
        const bn = r.int(3, 12);
        const glasses = r.bool();
        const viz = classTable(gg, gn, bg, bn);
        const all = gg + gn + bg + bn;
        if (glasses)
          return probQ({
            text: 'Tabloda bir sınıftaki öğrenciler verilmiştir. Rastgele seçilen bir öğrencinin gözlüklü olduğu biliniyor. Bu öğrencinin kız olma olasılığı kaçtır?',
            viz,
            ans: [gg, gg + bg],
            wrong: [
              [gg, all],
              [gg, gg + gn],
              [bg, gg + bg],
              [gg + gn, all],
            ],
            sol: [`Örnek uzay gözlüklülere daralır: $${gg} + ${bg} = ${gg + bg}$`, `Bunlardan kız: $${gg}$`, `$P = ${frEq(gg, gg + bg)}$`],
          });
        return probQ({
          text: 'Tabloda bir sınıftaki öğrenciler verilmiştir. Rastgele seçilen bir öğrencinin erkek olduğu biliniyor. Bu öğrencinin gözlüklü olma olasılığı kaçtır?',
          viz,
          ans: [bg, bg + bn],
          wrong: [
            [bg, all],
            [bg, gg + bg],
            [bn, bg + bn],
            [gg + bg, all],
          ],
          sol: [`Örnek uzay erkeklere daralır: $${bg} + ${bn} = ${bg + bn}$`, `Bunlardan gözlüklü: $${bg}$`, `$P = ${frEq(bg, bg + bn)}$`],
        });
      }
      const m = r.int(7, 10);
      const pick = r.int(0, 2);
      const B: [string, (a: number, b: number) => boolean] =
        pick === 0 ? [`toplamın en az $${m}$ olduğu`, (a, b) => a + b >= m] : pick === 1 ? ['zarların farklı geldiği', (a, b) => a !== b] : ['toplamın çift olduğu', (a, b) => (a + b) % 2 === 0];
      const s = r.int(5, 9);
      const A: [string, (a: number, b: number) => boolean] =
        pick === 0 ? ['en az bir zarın $6$ gelme', (a, b) => a === 6 || b === 6] : pick === 1 ? [`toplamın $${s}$ olma`, (a, b) => a + b === s] : ['iki zarın da tek gelme', (a, b) => a % 2 === 1 && b % 2 === 1];
      const nb = count2(B[1]);
      const nab = count2((a, b) => A[1](a, b) && B[1](a, b));
      const na = count2(A[1]);
      return probQ({
        text: `İki zar birlikte atılıyor. ${B[0].charAt(0).toUpperCase() + B[0].slice(1)} biliniyor. Buna göre ${A[0]} olasılığı kaçtır?`,
        ans: [nab, nb],
        wrong: [
          [nab, 36],
          [na, 36],
          [nab, na === nab ? na + 1 : na],
          [nb - nab, nb],
        ],
        sol: [`Bilgiye uyan sıralı ikililer: $${nb}$`, `Bunlardan istenen olaya da uyanlar: $${nab}$`, `$P = ${frEq(nab, nb)}$`],
      });
    },
    // independent events
    (r, lv) => {
      if (lv === 1) {
        const [name, xs] = r.pick(DIE_EVENTS);
        const k = xs.length;
        const head = r.bool();
        return probQ({
          text: `Bir madenî para ve bir zar birlikte atılıyor. Paranın ${head ? 'yazı' : 'tura'}, zarın ${name} gelme olasılığı kaçtır?`,
          ans: [k, 12],
          wrong: [
            [k, 6],
            [1, 12],
            [k, 8],
            [6 - k, 12],
            [k, 24],
          ],
          sol: ['Para ile zar bağımsızdır: olasılıkları çarp.', `Para için $\\frac{1}{2}$, zar için $\\frac{${k}}{6}$`, `$\\frac{1}{2} \\cdot \\frac{${k}}{6} = ${fr(k, 12)}$`],
        });
      }
      const [p1, p2] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 2) {
        const m = r.pick([2, 3, 4, 5]);
        const n = r.pick([3, 4, 5, 6]);
        const a = r.int(1, m - 1);
        const b = r.int(1, n - 1);
        const none = (m - a) * (n - b);
        return probQ({
          text: `${gen(p1)} bir atışta hedefi vurma olasılığı $${fr(a, m)}$, ${gen(p2)} $${fr(b, n)}$. İkisi birbirinden bağımsız birer atış yapıyor. Hedefin vurulma (en az birinin vurma) olasılığı kaçtır?`,
          ans: [m * n - none, m * n],
          wrong: [
            [a * b, m * n],
            [none, m * n],
            [a * (n - b) + b * (m - a), m * n],
            [a + b, m + n],
          ],
          sol: ['Tümleyen: ikisi de ıskalar.', `Iskalama olasılıkları: $${fr(m - a, m)}$ ve $${fr(n - b, n)}$`, `İkisi de ıskalar: $${fr(m - a, m)} \\cdot ${fr(n - b, n)} = ${fr(none, m * n)}$`, `$P = 1 - ${fr(none, m * n)} = ${fr(m * n - none, m * n)}$`],
        });
      }
      const ds = [r.pick([2, 3, 4]), r.pick([2, 3, 5]), r.pick([3, 4, 5])];
      const as = ds.map((d) => r.int(1, d - 1));
      const D = ds[0] * ds[1] * ds[2];
      const q = ds.map((d, i) => d - as[i]);
      const one = as[0] * q[1] * q[2] + q[0] * as[1] * q[2] + q[0] * q[1] * as[2];
      const p3 = r.pick(NAMES.filter((x) => x !== p1 && x !== p2));
      return probQ({
        text: `${p1}, ${p2} ve ${p3} birbirinden bağımsız olarak bir soruyu çözmeye çalışıyor. Çözme olasılıkları sırasıyla $${fr(as[0], ds[0])}$, $${fr(as[1], ds[1])}$ ve $${fr(as[2], ds[2])}$. Soruyu yalnız birinin çözme olasılığı kaçtır?`,
        ans: [one, D],
        wrong: [
          [D - q[0] * q[1] * q[2], D],
          [q[0] * q[1] * q[2], D],
          [as[0] * as[1] * as[2], D],
          [as[0] * as[1] * q[2] + as[0] * q[1] * as[2] + q[0] * as[1] * as[2], D],
          [as[0] * q[1] * q[2], D],
          [q[0] * as[1] * q[2], D],
        ],
        sol: [
          'Üç ayrık durum var: yalnız birinci, yalnız ikinci veya yalnız üçüncü çözer.',
          `Yalnız ${p1}: $${fr(as[0], ds[0])} \\cdot ${fr(q[1], ds[1])} \\cdot ${fr(q[2], ds[2])} = ${fr(as[0] * q[1] * q[2], D)}$`,
          `Yalnız ${p2}: $${fr(q[0], ds[0])} \\cdot ${fr(as[1], ds[1])} \\cdot ${fr(q[2], ds[2])} = ${fr(q[0] * as[1] * q[2], D)}$`,
          `Yalnız ${p3}: $${fr(q[0], ds[0])} \\cdot ${fr(q[1], ds[1])} \\cdot ${fr(as[2], ds[2])} = ${fr(q[0] * q[1] * as[2], D)}$`,
          `Topla: $${fr(one, D)}$`,
        ],
      });
    },
    // without replacement
    (r, lv) => {
      const x = r.int(2, 7);
      const y = r.int(2, 7);
      const t = x + y;
      const bag = `Bir torbada $${x}$ kırmızı ve $${y}$ mavi top var. Torbadan geri atılmadan art arda iki top çekiliyor.`;
      if (lv === 1)
        return probQ({
          text: `${bag} İki topun da kırmızı olma olasılığı kaçtır?`,
          ans: [x * (x - 1), t * (t - 1)],
          wrong: [
            [x * x, t * t],
            [x * (x - 1), t * t],
            [x, t],
            [x - 1, t - 1],
          ],
          sol: [`Birinci kırmızı: $${fr(x, t)}$`, `Bir kırmızı eksildi. İkinci kırmızı: $\\frac{${x - 1}}{${t - 1}}$`, `Çarp: $\\frac{${x}}{${t}} \\cdot \\frac{${x - 1}}{${t - 1}} = ${fr(x * (x - 1), t * (t - 1))}$`],
        });
      if (lv === 2)
        return probQ({
          text: `${bag} Topların farklı renkte olma olasılığı kaçtır?`,
          ans: [2 * x * y, t * (t - 1)],
          wrong: [
            [x * y, t * (t - 1)],
            [2 * x * y, t * t],
            [x * y, t * t],
            [x * (x - 1) + y * (y - 1), t * (t - 1)],
          ],
          sol: ['İki yol var: $KM$ veya $MK$.', `$P(KM) = \\frac{${x}}{${t}} \\cdot \\frac{${y}}{${t - 1}}$`, `$P(MK) = \\frac{${y}}{${t}} \\cdot \\frac{${x}}{${t - 1}}$`, `Topla: $${frEq(2 * x * y, t * (t - 1))}$`],
        });
      return probQ({
        text: `${bag} İkinci topun kırmızı olduğu biliniyor. Birinci topun da kırmızı olma olasılığı kaçtır?`,
        ans: [x - 1, t - 1],
        wrong: [
          [x, t],
          [x * (x - 1), t * (t - 1)],
          [x - 1, t],
          [x, t - 1],
        ],
        sol: [
          `$P(KK) = \\frac{${x}}{${t}} \\cdot \\frac{${x - 1}}{${t - 1}} = \\frac{${x * (x - 1)}}{${t * (t - 1)}}$`,
          `İkincinin K olması: $P(KK) + P(MK) = \\frac{${x * (x - 1)} + ${y * x}}{${t * (t - 1)}} = \\frac{${x * (t - 1)}}{${t * (t - 1)}}$`,
          `$P = \\frac{${x * (x - 1)}}{${x * (t - 1)}} = ${fr(x - 1, t - 1)}$`,
        ],
      });
    },
  ],
};

export default [sayma, permutasyon, tekrarli, kombinasyon, binom, olasilik, kosullu] satisfies Lesson[];

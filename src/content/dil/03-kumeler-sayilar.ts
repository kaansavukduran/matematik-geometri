// Matematiğin dili · Kümeler ve sayı dünyaları
import type { Lesson, Rng } from '../types';
import { mcq, numQ } from '../../core/q';

const kumeAitlik: Lesson = {
  id: 'dil-kume-aitlik',
  goal: 'Bu dersten sonra ∈, ∉, ⊂, ⊆, ∅ ve |A| küme sembollerini karıştırmadan okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Matematikte nesneleri gruplara (kümelere) ayırırız. Bir nesnenin bir gruba ait olması ile bir grubun başka bir grubun içinde olması farklı sembollerle yazılır.',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '1, 2', ab: '3', b: '4, 5' }, shade: ['ab'] },
    },
    {
      k: 'explain',
      text: '$\\in$ (**elemanıdır**) tekil bir nesne ile küme arasında kullanılır.\n\n$\\subseteq$ (**alt kümesidir**) ise iki küme arasında kullanılır; $\\subset$ eşitliği dışlayan **öz alt küme** anlamındadır.',
      rule: 'Eleman ile küme arasında $\\in$ / $\\notin$; iki küme arasında $\\subseteq$ / $\\subset$ kullanılır.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Örnek'],
        rows: [
          ['$\\in$', 'elemanıdır', '$3 \\in \\{1, 3, 5\\}$'],
          ['$\\notin$', 'elemanı değildir', '$4 \\notin \\{1, 3, 5\\}$'],
          ['$\\subseteq$', 'alt kümesidir', '$\\{1, 3\\} \\subseteq \\{1, 3, 5\\}$'],
          ['$\\varnothing$', 'boş küme', '$A \\cap B = \\varnothing$'],
          ['$|A|$', 'eleman sayısı', '$|\\{1, 3, 5\\}| = 3$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$A = \\{2, 4, 6\\}$ kümesi için aşağıdakilerden hangisi **doğrudur**?',
      options: ['$2 \\subseteq A$', '$\\{2\\} \\in A$', '$2 \\in A$', '$4 \\notin A$'],
      answer: 2,
      why: '$2$ bir elemandır, bu yüzden $2 \\in A$ yazılır. $\\{2\\}$ ise bir kümedir; onun için $\\{2\\} \\subseteq A$ yazılır.',
    },
    {
      k: 'explain',
      text: 'Hiç elemanı olmayan tek küme **boş küme** ($\\varnothing$ veya $\\{\\}$) olarak yazılır.\n\nSonlu bir $A$ kümesinin eleman sayısı $|A|$ (veya $s(A)$) ile gösterilir; $|\\varnothing| = 0$ olur.',
      rule: '$\\varnothing$ sıfır elemanlı kümedir; $|A|$ kümenin eleman sayısını verir.',
    },
    {
      k: 'example',
      text: '$A = \\{a, b, c\\}$ ve $B = \\{a, b, c, d\\}$ kümeleri için üç yargıyı kontrol edelim.',
      lines: [
        '$b \\in A$: Doğru, çünkü $b$ tekil eleman olarak $A$\'da var.',
        '$A \\subset B$: Doğru, $A$\'nın tüm elemanları $B$\'de var ve $A \\neq B$.',
        '$|B| = 4$: Doğru, $B$ kümesinde dört farklı eleman bulunuyor.',
      ],
    },
    {
      k: 'quiz',
      text: 'Eleman sayısı $0$ olan küme aşağıdakilerden hangisidir?',
      options: ['$\\{0\\}$', '$\\{\\varnothing\\}$', '$\\varnothing$', '$\\{1\\}$'],
      answer: 2,
      why: '$\\varnothing$ hiç eleman içermez. $\\{0\\}$ ve $\\{\\varnothing\\}$ kümelerinin her birinin $1$ elemanı vardır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$|x|$ ifadesini bağlamından tanı: içindeki bir sayıysa **mutlak değer** ($|-5| = 5$), bir kümeyse **eleman sayısı** ($|A| = 3$) demektir.',
    },
    {
      k: 'input',
      text: '$K = \\{2, 5, 7, 11\\}$ kümesi için $|K|$ kaçtır?',
      answer: 4,
      hints: ['$|K|$, $K$ kümesinin eleman sayısıdır.', 'Küme parantezi içindeki farklı elemanları say.'],
      solution: '$K$ kümesinde $2, 5, 7, 11$ olmak üzere **4** eleman vardır; $|K| = 4$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1888 – 1889',
      who: 'Giuseppe Peano',
      text: 'Giuseppe Peano, "elemanıdır" ($\\in$) işaretini Yunanca "dir" anlamına gelen *esti* sözcüğünün ilk harfi epsilon ($\\varepsilon$)\'dan türetti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Veri tabanlarında üyelik denetimi (`x in list`), yetki grupları (alt rol kümeleri) ve olasılıkta olay uzayları bu işaretlerle yazılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\in$ / $\\notin$ eleman–küme, $\\subseteq$ / $\\subset$ küme–küme ilişkisidir.\n- $\\varnothing$ boş kümedir; $|A|$ eleman sayısıdır.\n- Karıştırma: $\\{\\varnothing\\}$ boş küme değil, $1$ elemanlı bir kümedir.',
    },
  ],
  gens: [
    (r: Rng) => {
      const a = r.int(1, 5);
      const b = a + r.int(1, 3);
      const c = b + r.int(1, 3);
      const out = c + r.int(1, 4);
      const right = r.bool() ? `$${b} \\in A$` : `$\\{${a}, ${b}\\} \\subseteq A$`;
      const wrong =
        right === `$${b} \\in A$`
          ? [`$${b} \\subseteq A$`, `$\\{${b}\\} \\in A$`, `$${out} \\in A$`]
          : [`$\\{${a}, ${b}\\} \\in A$`, `$${a} \\subseteq A$`, `$${out} \\in A$`];
      return mcq({
        text: `$A = \\{${a}, ${b}, ${c}\\}$ kümesi için hangisi **doğrudur**?`,
        right,
        wrong,
        sol: ['Eleman ile küme arasında $\\in$, iki küme arasında $\\subseteq$ kullanılır.', `Doğru yargı: ${right}.`],
      });
    },
    (r: Rng) => {
      const n = r.int(2, 7);
      const start = r.int(1, 6);
      const elems = Array.from({ length: n }, (_, i) => start + i * 2);
      return numQ({
        text: `$A = \\{${elems.join(', ')}\\}$ kümesi için $|A|$ değeri kaçtır?`,
        ans: n,
        wrong: [n - 1, n + 1, elems[elems.length - 1]],
        sol: [`$|A|$, $A$ kümesinin eleman sayısıdır.`, `Kümede $${n}$ eleman olduğundan $|A| = ${n}$.`],
      });
    },
    (r: Rng) => {
      const items: [string, string][] = [
        ['\\in', 'elemanıdır'],
        ['\\notin', 'elemanı değildir'],
        ['\\subseteq', 'alt kümesidir'],
        ['\\subset', 'öz alt kümesidir'],
        ['\\varnothing', 'boş küme'],
        ['|A|', 'A kümesinin eleman sayısı'],
      ];
      const [sym, right] = r.pick(items);
      const wrong = r.shuffle(items.filter((x) => x[0] !== sym)).slice(0, 3).map((x) => x[1]);
      return mcq({
        text: `Kümeler dilinde $${sym}$ sembolü ne anlama gelir?`,
        right,
        wrong,
        sol: [`$${sym}$: "${right}".`],
      });
    },
  ],
};

const kumeIslemler: Lesson = {
  id: 'dil-kume-islemler',
  goal: 'Bu dersten sonra ∪, ∩, \\ ve {x | P(x)} ortak özellik gösterimini rahatça okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kümeleri tek tek sayarak yazmak uzun sürer. Matematik, iki kümeyi birleştirmek, ortaklarını bulmak ve kuralla küme kurmak için dört kısa sembol kullanır.',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '1', ab: '2', b: '3' }, shade: ['a', 'ab', 'b'] },
    },
    {
      k: 'explain',
      text: '$A \\cup B$ (**birleşim**) ikisinden en az birindekileri toplar.\n\n$A \\cap B$ (**kesişim**) yalnız ortakları alır. $A \\setminus B$ (**fark**) $A$\'da olup $B$\'de olmayanları bırakır.',
      rule: '$\\cup$ birleşim (veya), $\\cap$ kesişim (ve), $\\setminus$ küme farkı (hariç) demektir.',
      viz: {
        t: 'table',
        head: ['İşlem', 'Okunuşu', 'Mantık bağı'],
        rows: [
          ['$A \\cup B$', 'A birleşim B', '$x \\in A \\lor x \\in B$'],
          ['$A \\cap B$', 'A kesişim B', '$x \\in A \\land x \\in B$'],
          ['$A \\setminus B$', 'A fark B', '$x \\in A \\land x \\notin B$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$A = \\{1, 2, 3\\}$ ve $B = \\{2, 3, 4\\}$ ise $A \\cap B$ hangisidir?',
      options: ['$\\{1, 2, 3, 4\\}$', '$\\{2, 3\\}$', '$\\{1\\}$', '$\\{4\\}$'],
      answer: 1,
      why: '$\\cap$ (kesişim) her iki kümede ortak olan elemanları seçer: $2$ ve $3$.',
    },
    {
      k: 'explain',
      text: 'Çok büyük veya sonsuz kümeler **ortak özellik** ile yazılır: $\\{x \\in \\mathbb{Z} \\mid x > 0\\}$.\n\nOrtadaki dikey çizgi ($\\mid$) **"öyle ki"** diye okunur: önce aday havuzu, sonra şart gelir.',
      rule: '$\\{x \\mid P(x)\\}$ yazımında $|$ işareti "öyle ki" diye okunur; solda aday, sağda kural bulunur.',
      viz: { t: 'formula', tex: '\\{x \\in \\mathbb{Z} \\mid |x| \\le 2\\}', note: 'Sıfıra uzaklığı en çok $2$ olan tam sayılar: $\\{-2, -1, 0, 1, 2\\}$.' },
    },
    {
      k: 'example',
      text: '$\\mathbb{R} \\setminus \\{0\\}$ ve $\\{x \\in \\mathbb{N} \\mid x < 4\\}$ ifadelerini okuyalım.',
      lines: [
        '$\\mathbb{R} \\setminus \\{0\\}$: "Sıfır hariç bütün gerçek sayılar."',
        '$\\{x \\in \\mathbb{N} \\mid x < 4\\}$: "$4$\'ten küçük olan doğal $x$ sayıları."',
        'Liste hâli: $\\{0, 1, 2, 3\\}$ ($4$ hariç, $0$ doğal sayı).',
      ],
    },
    {
      k: 'quiz',
      text: '$\\{x \\in \\mathbb{Z} \\mid 1 < x \\le 4\\}$ kümesinin liste biçimi hangisidir?',
      options: ['$\\{1, 2, 3, 4\\}$', '$\\{2, 3\\}$', '$\\{2, 3, 4\\}$', '$\\{1, 2, 3\\}$'],
      answer: 2,
      why: '$1 < x$ olduğu için $1$ hariç, $x \\le 4$ olduğu için $4$ dahildir: $\\{2, 3, 4\\}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\cup$ ve $\\cap$ yönünü aklında tutmanın kısa yolu: $\\cup$ kabı açık bir bardak gibi her şeyi toplar (birleşim), $\\cap$ köprü gibi yalnız ortağı tutar (kesişim).',
    },
    {
      k: 'input',
      text: '$A = \\{1, 2, 3, 4\\}$ ve $B = \\{3, 4, 5\\}$ ise $|A \\setminus B|$ kaçtır?',
      answer: 2,
      hints: ['$A \\setminus B$, $A$\'da olup $B$\'de olmayan elemanlardır.', '$A \\setminus B = \\{1, 2\\}$ bulunur.'],
      solution: '$3$ ve $4$ iki kümede de var; $A \\setminus B = \\{1, 2\\}$ olduğundan eleman sayısı **2** olur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1888 – 1889',
      who: 'Giuseppe Peano',
      text: 'Birleşim ($\\cup$) ve kesişim ($\\cap$) işaretleri de Giuseppe Peano tarafından önerildi. Aynı dönemde John Venn bu işlemleri kesişen dairelerle görselleştirdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'SQL veritabanlarında `UNION` ($\\cup$), `INTERSECT` ($\\cap$) ve `EXCEPT` ($\\setminus$) sorguları birebir bu üç küme işlemidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\cup$ birleşim, $\\cap$ kesişim, $\\setminus$ fark (hariç).\n- $\\{x \\mid P(x)\\}$ yazısında $|$ "öyle ki" diye okunur.\n- Karıştırma: $A \\setminus B$ ile $B \\setminus A$ genelde farklı kümelerdir.',
    },
  ],
  gens: [
    (r: Rng) => {
      const a = r.int(1, 4);
      const b = a + 1;
      const c = b + 1;
      const d = c + 1;
      const kind = r.pick(['cup', 'cap', 'diff'] as const);
      const sym = kind === 'cup' ? '\\cup' : kind === 'cap' ? '\\cap' : '\\setminus';
      const right = kind === 'cup' ? `$\\{${a}, ${b}, ${c}, ${d}\\}$` : kind === 'cap' ? `$\\{${b}, ${c}\\}$` : `$\\{${a}\\}$`;
      const pool = [`$\\{${a}, ${b}, ${c}, ${d}\\}$`, `$\\{${b}, ${c}\\}$`, `$\\{${a}\\}$`, `$\\{${d}\\}$`, '$\\varnothing$'];
      return mcq({
        text: `$A = \\{${a}, ${b}, ${c}\\}$ ve $B = \\{${b}, ${c}, ${d}\\}$ ise $A ${sym} B$ hangisidir?`,
        right,
        wrong: pool.filter((x) => x !== right).slice(0, 3),
        sol: [`$A ${sym} B = ${right.slice(1, -1)}$.`],
      });
    },
    (r: Rng) => {
      const a = r.int(1, 5);
      const b = a + r.int(2, 4);
      const elems = Array.from({ length: b - a }, (_, i) => a + 1 + i);
      const right = `$\\{${elems.join(', ')}\\}$`;
      return mcq({
        text: `$\\{x \\in \\mathbb{Z} \\mid ${a} < x \\le ${b}\\}$ kümesinin liste gösterimi hangisidir?`,
        right,
        wrong: [
          `$\\{${a}, ${elems.join(', ')}\\}$`,
          `$\\{${elems.slice(0, -1).join(', ')}\\}$`,
          `$\\{${a}, ${elems.slice(0, -1).join(', ')}\\}$`,
        ],
        sol: [`$${a}$ hariç, $${b}$ dahildir.`, `Liste: ${right}.`],
      });
    },
    (r: Rng) => {
      const n = r.int(2, 9);
      const cases: [string, string, string[]][] = [
        [`$\\mathbb{R} \\setminus \\{${n}\\}$`, `$${n}$ hariç bütün gerçek sayılar`, [`yalnız $${n}$ sayısı`, `$${n}$ ile gerçek sayıların birleşimi`, `$${n}$ sayısından küçük tam sayılar`]],
        [`$A \\cap B = \\varnothing$`, '$A$ ile $B$\'nin ortak elemanı yoktur', ['$A$ ile $B$ aynı kümedir', '$A$ ile $B$\'nin birleşimi boştur', '$A$, $B$\'nin alt kümesidir']],
      ];
      const [expr, right, wrong] = r.pick(cases);
      return mcq({
        text: `${expr} ifadesi Türkçe ne anlatır?`,
        right,
        wrong,
        sol: [`${expr}: ${right}.`],
      });
    },
  ],
};

const sayiKumeleri: Lesson = {
  id: 'dil-sayi-kumeleri',
  goal: 'Bu dersten sonra ℕ, ℤ, ℚ, ℝ ve ℂ harflerinin hangi sayı dünyasını gösterdiğini anında tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir denklemde "$x \\in \\mathbb{N}$" ile "$x \\in \\mathbb{Z}$" bambaşka sonuçlar verir. Çift çizgili beş büyük harf, çalıştığın sayı dünyasını tek işaretle bildirir.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Adı', 'Örnekler'],
        rows: [
          ['$\\mathbb{N}$', 'Doğal sayılar', '$0, 1, 2, 3, \\ldots$'],
          ['$\\mathbb{Z}$', 'Tam sayılar', '$\\ldots, -2, -1, 0, 1, \\ldots$'],
          ['$\\mathbb{Q}$', 'Rasyonel sayılar', '$-\\frac{3}{4}, 0, 2,5$'],
          ['$\\mathbb{R}$', 'Gerçek sayılar', '$\\sqrt{2}, \\pi, -1, 3$'],
          ['$\\mathbb{C}$', 'Karmaşık sayılar', '$3 + 2i, i, 5$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Harflerin kökeni onları ezberlemeden hatırlatır:\n- $\\mathbb{N}$: *Natural* (doğal)\n- $\\mathbb{Z}$: *Zahlen* (Almanca sayılar)\n- $\\mathbb{Q}$: *Quotient* (bölüm/kesir)\n- $\\mathbb{R}$: *Real* · $\\mathbb{C}$: *Complex*',
      rule: '$\\mathbb{N}$ doğal, $\\mathbb{Z}$ tam, $\\mathbb{Q}$ rasyonel, $\\mathbb{R}$ gerçek, $\\mathbb{C}$ karmaşık sayılardır.',
    },
    {
      k: 'quiz',
      text: 'Tam sayılar kümesini gösteren $\\mathbb{Z}$ harfi nereden gelir?',
      options: ['Sıfır (Zero)', 'Almanca "Zahlen" (sayılar)', 'Zeta fonksiyonu', 'Zaman ekseni'],
      answer: 1,
      why: '$\\mathbb{Z}$, Almancada "sayılar" anlamına gelen *Zahlen* sözcüğünün baş harfidir.',
    },
    {
      k: 'explain',
      text: 'Bu beş küme iç içe geçmiş halkalar gibidir: her halka bir öncekini tamamen kapsar.\n\n$$\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R} \\subset \\mathbb{C}$$',
      rule: 'Sayı kümeleri iç içedir: $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R} \\subset \\mathbb{C}$.',
    },
    {
      k: 'example',
      text: 'Aynı denklemi ($x + 5 = 2$) farklı sayı kümelerinde okuyalım.',
      lines: [
        'Cebirsel çözüm: $x = -3$.',
        '$x \\in \\mathbb{N}$ isteniyorsa çözüm yoktur, çünkü $-3 \\notin \\mathbb{N}$.',
        '$x \\in \\mathbb{Z}$ isteniyorsa çözüm vardır, çünkü $-3 \\in \\mathbb{Z}$.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\sqrt{2}$ sayısı aşağıdakilerden hangisinin elemanı **değildir**?',
      options: ['$\\mathbb{R}$', '$\\mathbb{C}$', '$\\mathbb{Q}$', '$\\mathbb{R} \\setminus \\{0\\}$'],
      answer: 2,
      why: '$\\sqrt{2}$ iki tam sayının oranı olarak yazılamaz (irrasyoneldir); bu yüzden $\\sqrt{2} \\notin \\mathbb{Q}$, ama $\\sqrt{2} \\in \\mathbb{R}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Üstteki artı veya eksi işareti işareti daraltır: $\\mathbb{Z}^+$ yalnız **pozitif tam sayılar** ($1, 2, 3, \\ldots$), $\\mathbb{R}^-$ yalnız **negatif gerçek sayılar** demektir.',
    },
    {
      k: 'quiz',
      text: 'Hangi kapsam zinciri **doğru** sıralanmıştır?',
      options: [
        '$\\mathbb{Z} \\subset \\mathbb{N} \\subset \\mathbb{Q} \\subset \\mathbb{R}$',
        '$\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}$',
        '$\\mathbb{N} \\subset \\mathbb{Q} \\subset \\mathbb{Z} \\subset \\mathbb{R}$',
        '$\\mathbb{R} \\subset \\mathbb{Q} \\subset \\mathbb{Z} \\subset \\mathbb{N}$',
      ],
      answer: 1,
      why: 'Doğal sayılar tam sayıların, tam sayılar rasyonellerin, rasyoneller gerçek sayıların alt kümesidir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1930\'lar – 1960\'lar',
      who: 'Nicolas Bourbaki grubu',
      text: 'Çift çizgili $\\mathbb{N}, \\mathbb{Z}, \\mathbb{Q}, \\mathbb{R}, \\mathbb{C}$ yazımı, ders tahtasında koyu harfleri tebeşirle ayırt edebilmek için doğdu ve 20. yüzyılda uluslararası standart oldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Programlamada `int` ($\\mathbb{Z}$), kesirli oran hesapları ($\\mathbb{Q}$), fiziksel ölçümler ($\\mathbb{R}$) ve elektrik/sinyal analizi ($\\mathbb{C}$) doğrudan bu ayrımı kullanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\mathbb{N}$ doğal, $\\mathbb{Z}$ tam, $\\mathbb{Q}$ rasyonel, $\\mathbb{R}$ gerçek, $\\mathbb{C}$ karmaşık.\n- Zincir: $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R} \\subset \\mathbb{C}$.\n- Karıştırma: $-5 \\in \\mathbb{Z}$ doğrudur, ama $-5 \\in \\mathbb{N}$ yanlıştır.',
    },
  ],
  gens: [
    (r: Rng) => {
      const sets: [string, string][] = [
        ['\\mathbb{N}', 'Doğal sayılar'],
        ['\\mathbb{Z}', 'Tam sayılar'],
        ['\\mathbb{Z}^+', 'Pozitif tam sayılar'],
        ['\\mathbb{Q}', 'Rasyonel sayılar'],
        ['\\mathbb{R}', 'Gerçek sayılar'],
        ['\\mathbb{R}^-', 'Negatif gerçek sayılar'],
        ['\\mathbb{C}', 'Karmaşık sayılar'],
      ];
      const [sym, right] = r.pick(sets);
      const wrong = r.shuffle(sets.filter((s) => s[0] !== sym)).slice(0, 3).map((s) => s[1]);
      return mcq({
        text: `$${sym}$ sembolü hangi sayı kümesini gösterir?`,
        right,
        wrong,
        sol: [`$${sym}$: ${right} kümesi.`],
      });
    },
    (r: Rng) => {
      const n = r.int(2, 9);
      const cases: [string, string, string, string[]][] = [
        [`-${n}`, '$\\mathbb{Z}$', 'Negatif tam sayılar $\\mathbb{Z}$ kümesindedir ($\\mathbb{N}$ içinde değil).', ['$\\mathbb{N}$', '$\\mathbb{Z}^+$', '$\\mathbb{R}^+$']],
        [`\\frac{${n}}{${n + 1}}`, '$\\mathbb{Q}$', 'İki tam sayının oranı rasyoneldir ($\\mathbb{Q}$).', ['$\\mathbb{N}$', '$\\mathbb{Z}$', '$\\mathbb{Z}^-$']],
        [`${n} + i`, '$\\mathbb{C}$', '$i$ içeren sayılar karmaşık sayılar kümesindedir ($\\mathbb{C}$).', ['$\\mathbb{N}$', '$\\mathbb{Z}$', '$\\mathbb{R}$']],
      ];
      const [num, right, why, wrong] = r.pick(cases);
      return mcq({
        text: `$${num}$ sayısı aşağıdakilerden hangisinin elemanıdır?`,
        right,
        wrong,
        sol: [why, `Doğru cevap: ${right}.`],
      });
    },
    (r: Rng) => {
      const a = r.int(2, 8);
      const cases: [string, string, string[]][] = [
        [`-${a} \\in \\mathbb{N}`, 'Negatif sayılar doğal sayı değildir.', [`-${a} \\in \\mathbb{Z}`, `-${a} \\in \\mathbb{Q}`, `-${a} \\in \\mathbb{R}`]],
        [`\\frac{1}{${a}} \\in \\mathbb{Z}`, 'Tam sayı olmayan kesirler $\\mathbb{Z}$ içinde yer almaz.', [`\\frac{1}{${a}} \\in \\mathbb{Q}`, `\\frac{1}{${a}} \\in \\mathbb{R}`, `${a} \\in \\mathbb{N}`]],
      ];
      const [rightTex, why, wrongTex] = r.pick(cases);
      return mcq({
        text: 'Aşağıdaki aitlik yargılarından hangisi **yanlıştır**?',
        right: `$${rightTex}$`,
        wrong: wrongTex.map((x) => `$${x}$`),
        sol: [why, `Bu yüzden $${rightTex}$ yanlıştır.`],
      });
    },
  ],
};

export default [kumeAitlik, kumeIslemler, sayiKumeleri] satisfies Lesson[];

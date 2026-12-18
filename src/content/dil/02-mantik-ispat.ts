// Matematiğin dili · Mantık ve ispat dili
import type { Lesson, Rng } from '../types';
import { mcq } from '../../core/q';

const baglaclar: Lesson = {
  id: 'dil-baglaclar',
  goal: 'Bu dersten sonra ∧, ∨, ¬, ⇒ ve ⇔ bağlaçlarını günlük Türkçeye doğru çevirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Matematikte iki kısa cümleyi tek bir kesin yargıda birleştirmek gerekir. Bunu beş temel mantık bağlacı yapar.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Anlamı'],
        rows: [
          ['$\\land$', 've', 'İkisi de doğru'],
          ['$\\lor$', 'veya', 'En az biri doğru'],
          ['$\\neg$', 'değil', 'Tersini alır'],
          ['$\\Rightarrow$', 'ise', 'Soldan sağa gerektirir'],
          ['$\\Leftrightarrow$', 'ancak ve ancak', 'İki yönlü denk'],
        ],
      },
    },
    {
      k: 'explain',
      text: '$\\land$ (**ve**) her iki koşulun birden sağlanmasını ister.\n\n$\\lor$ (**veya**) ise kapsayıcıdır: koşullardan en az biri doğruysa (ikisi birden doğru olsa bile) sonuç doğrudur.',
      rule: 'Matematikte $\\land$ iki şartı birden ister; $\\lor$ için en az bir şartın doğruluğu yeterlidir.',
    },
    {
      k: 'quiz',
      text: '$x > 2 \\land x < 6$ cümlesini hangi sayı sağlar?',
      options: ['$1$', '$4$', '$6$', '$8$'],
      answer: 1,
      why: '$\\land$ "ve" demektir; sayı hem $2$\'den büyük hem $6$\'dan küçük olmalıdır. Yalnız $4$ ikisini de sağlar.',
    },
    {
      k: 'explain',
      text: 'Tek ok ($\\Rightarrow$) **"ise / gerektirir"** diye okunur ve yalnız soldan sağa gider.\n\nÇift ok ($\\Leftrightarrow$) **"ancak ve ancak"** demektir: iki taraf birbirini karşılıklı gerektirir.',
      rule: '$P \\Rightarrow Q$ tek yönlüdür; $P \\Leftrightarrow Q$ iki tarafın aynı anda doğru veya yanlış olduğunu söyler.',
      viz: { t: 'formula', tex: 'x = 2 \\Rightarrow x^2 = 4', note: 'Tersi ($x^2 = 4 \\Rightarrow x = 2$) yanlıştır çünkü $x = -2$ olabilir.' },
    },
    {
      k: 'example',
      text: '$\\neg(x > 5) \\equiv x \\le 5$ cümlesini okuyalım.',
      lines: [
        '$\\neg$ işareti önündeki parantezin tamamını olumsuzlar.',
        '"$x$, $5$\'ten büyüktür" yargısının tersi "$x$, $5$\'ten küçük **veya eşittir**" olur.',
        'Eşitlik durumu unutulmaz: $5$ sayısı $x > 5$\'i sağlamaz, bu yüzden değilde yer alır.',
      ],
    },
    {
      k: 'quiz',
      text: '"$n$ çifttir, **ancak ve ancak** $2$ sayısı $n$\'yi böler" cümlesinde hangi bağlaç kullanılır?',
      options: ['$\\land$', '$\\lor$', '$\\Rightarrow$', '$\\Leftrightarrow$'],
      answer: 3,
      why: '"Ancak ve ancak" iki yönlü gerek ve yeter koşuldur; $\\Leftrightarrow$ ile gösterilir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Günlük dildeki "çay veya kahve" bazen yalnız birini seçtirir. Matematikteki $\\lor$ ("veya") ise ikisinin birden doğru olmasını da kabul eder.',
    },
    {
      k: 'quiz',
      text: '$\\neg(a = b)$ ifadesi aşağıdakilerden hangisine denktir?',
      options: ['$a \\neq b$', '$a < b$', '$a > b$', '$a \\le b$'],
      answer: 0,
      why: '"Eşittir" yargısının değili "eşit değildir" ($a \\neq b$) olur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1847 ve 1854',
      who: 'George Boole',
      text: 'George Boole, "ve", "veya", "değil" bağlaçlarını cebir kurallarına dönüştürdü. Bugünkü tüm bilgisayar işlemcileri bu mantık kapılarıyla çalışır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yazılımdaki `if` koşulları ($\\Rightarrow$), arama filtrelerindeki "ve / veya" seçimleri ve elektronik devre kapıları bu bağlaçların doğrudan uygulamasıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\land$ (ve), $\\lor$ (veya), $\\neg$ (değil) temel bağlaçlardır.\n- $\\Rightarrow$ tek yönlü "ise", $\\Leftrightarrow$ çift yönlü "ancak ve ancak" demektir.\n- Karıştırma: $P \\Rightarrow Q$ doğruyken $Q \\Rightarrow P$ doğru olmak zorunda değildir.',
    },
  ],
  gens: [
    (r: Rng) => {
      const items: [string, string, string][] = [
        ['\\land', 've', 'Her iki koşulun birlikte doğru olmasını ister.'],
        ['\\lor', 'veya', 'En az bir koşulun doğru olması yeterlidir.'],
        ['\\neg', 'değil', 'Önündeki yargının doğruluk değerini tersine çevirir.'],
        ['\\Rightarrow', 'ise (gerektirir)', 'Soldan sağa tek yönlü çıkarım kurar.'],
        ['\\Leftrightarrow', 'ancak ve ancak', 'İki önermeyi çift yönlü bağlar.'],
      ];
      const [sym, right, why] = r.pick(items);
      const wrong = r.shuffle(items.filter((x) => x[0] !== sym)).slice(0, 3).map((x) => x[1]);
      const [p, q] = r.shuffle(['p', 'q', 'r']);
      const ctx = sym === '\\neg' ? `$\\neg ${p}$` : `$${p} ${sym} ${q}$`;
      return mcq({
        text: `${ctx} ifadesindeki $${sym}$ bağlacı Türkçe nasıl okunur?`,
        right,
        wrong,
        sol: [`$${sym}$: "${right}".`, why],
      });
    },
    (r: Rng) => {
      const n = r.int(2, 12);
      const cases: [string, string, string[]][] = [
        [`\\neg(x > ${n})`, `$x \\le ${n}$`, [`$x < ${n}$`, `$x \\ge ${n}$`, `$x = ${n}$`]],
        [`\\neg(x < ${n})`, `$x \\ge ${n}$`, [`$x > ${n}$`, `$x \\le ${n}$`, `$x = ${n}$`]],
        [`\\neg(x \\le ${n})`, `$x > ${n}$`, [`$x \\ge ${n}$`, `$x < ${n}$`, `$x \\neq ${n}$`]],
        [`\\neg(x \\ge ${n})`, `$x < ${n}$`, [`$x \\le ${n}$`, `$x > ${n}$`, `$x \\neq ${n}$`]],
        [`\\neg(x = ${n})`, `$x \\neq ${n}$`, [`$x < ${n}$`, `$x > ${n}$`, `$x \\le ${n}$`]],
      ];
      const [expr, right, wrong] = r.pick(cases);
      return mcq({
        text: `$${expr}$ ifadesinin eşdeğeri hangisidir?`,
        right,
        wrong,
        sol: ['Değil ($\\neg$) eşitsizliğin yönünü çevirir ve eşitlik durumunu tersler.', `Sonuç: ${right}.`],
      });
    },
    (r: Rng) => {
      const a = r.int(2, 6);
      const b = a + r.int(4, 8);
      const mid = a + Math.floor((b - a) / 2);
      const wrong = [a - 1, a, b, b + 2].slice(0, 3).map((v) => `$${v}$`);
      return mcq({
        text: `$x > ${a} \\land x < ${b}$ koşulunu sağlayan $x$ sayısı hangisidir?`,
        right: `$${mid}$`,
        wrong,
        sol: [`$\\land$ "ve" demektir: sayı $${a}$ ile $${b}$ arasında olmalıdır.`, `$${mid}$ iki koşulu da sağlar.`],
      });
    },
  ],
};

const niceleyiciler: Lesson = {
  id: 'dil-niceleyiciler',
  goal: 'Bu dersten sonra ∀, ∃ ve ∃! niceleyicilerini okuyabilir, kapsam ve yargı sırasını ayırt edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '"$x^2 \\ge 0$" yazdığında hangi $x$\'lerden söz ettiğin belli değildir. Niceleyiciler cümlenin **kimler için** geçerli olduğunu söyler.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Anlamı'],
        rows: [
          ['$\\forall$', 'Her ... için', 'İstisnasız tüm elemanlar'],
          ['$\\exists$', 'En az bir ... vardır', 'Bir veya daha fazla'],
          ['$\\exists!$', 'Tek bir ... vardır', 'Var ve yalnız bir tane'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Ters A ($\\forall$) **"her"** demektir. Tek bir karşı örnek bile $\\forall$ ile başlayan bir cümleyi yanlış yapar.\n\nTers E ($\\exists$) **"en az bir tane vardır"** demektir. Tek bir doğru örnek onu kanıtlamaya yeter.',
      rule: '$\\forall$ için tek karşı örnek çürütmeye, $\\exists$ için tek doğru örnek kanıtlamaya yeter.',
    },
    {
      k: 'quiz',
      text: '$\\exists x \\in \\mathbb{Z},\\; x^2 = 9$ cümlesi Türkçe nasıl okunur?',
      options: [
        'Her tam sayının karesi $9$\'dur.',
        'Karesi $9$ olan en az bir tam sayı vardır.',
        'Karesi $9$ olan tek bir tam sayı vardır.',
        'Hiçbir tam sayının karesi $9$ değildir.',
      ],
      answer: 1,
      why: '$\\exists$ "en az bir tane vardır" demektir. Gerçekten hem $3$ hem $-3$ bunu sağlar.',
    },
    {
      k: 'explain',
      text: '$\\exists!$ işaretindeki ünlem faktöriyel değil, **biriciklik (teklik)** bildirir.\n\nHem çözümün var olduğunu hem de ondan başka çözüm olmadığını söyler.',
      rule: '$\\exists!$ sembolü "tek ve yalnız bir tane vardır" şeklinde okunur.',
      viz: { t: 'formula', tex: '\\exists! x \\in \\mathbb{N},\\; x + 3 = 7', note: 'Tek çözüm: $x = 4$.' },
    },
    {
      k: 'example',
      text: '$\\forall x \\in \\mathbb{R},\\; x^2 \\ge 0$ cümlesini kapsam ve yargı diye iki parçada okuyalım.',
      lines: [
        'Kapsam ($\\forall x \\in \\mathbb{R}$): "Her gerçek $x$ sayısı için,"',
        'Yargı ($x^2 \\ge 0$): "$x$\'in karesi sıfırdan büyük veya eşittir."',
        'Birleştir: "Her gerçek $x$ sayısı için, $x$\'in karesi sıfırdan büyük veya eşittir."',
      ],
    },
    {
      k: 'quiz',
      text: 'Aşağıdaki cümlelerden hangisi **yanlıştır**?',
      options: [
        '$\\forall x \\in \\mathbb{R},\\; x^2 \\ge 0$',
        '$\\exists x \\in \\mathbb{Z},\\; x^2 = 16$',
        '$\\exists! x \\in \\mathbb{Z},\\; x^2 = 16$',
        '$\\exists! x \\in \\mathbb{N},\\; x + 2 = 5$',
      ],
      answer: 2,
      why: '$x^2 = 16$ denkleminin tam sayılarda iki çözümü vardır: $4$ ve $-4$. Bu yüzden "tek bir" ($\\exists!$) iddiası yanlıştır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Niceleyicilerin **sırası** anlamı tamamen değiştirir!\n\n"$\\forall x\\; \\exists y,\\; y > x$" (her sayıdan daha büyük bir sayı vardır) doğrudur; ama "$\\exists y\\; \\forall x,\\; y > x$" (her sayıdan büyük tek bir en büyük sayı vardır) yanlıştır.',
    },
    {
      k: 'quiz',
      text: '"Her sayı için $P(x)$ doğrudur" cümlesinin değili aşağıdakilerden hangisidir?',
      options: [
        '$\\forall x,\\; \\neg P(x)$',
        '$\\exists x,\\; \\neg P(x)$',
        '$\\exists x,\\; P(x)$',
        '$\\exists! x,\\; P(x)$',
      ],
      answer: 1,
      why: '"Hepsi doğru" iddiası yanlışsa, en az bir tane doğru olmayan ($\\exists x,\\; \\neg P(x)$) bulunmalıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1897 ve 1935',
      who: 'Giuseppe Peano ve Gerhard Gentzen',
      text: 'Giuseppe Peano 1897\'de ters E ($\\exists$) işaretini, Gerhard Gentzen ise 1935\'te ters A ($\\forall$) işaretini mantık yazımına kazandırdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Veritabanı sorgularında (`ALL` / `EXISTS`), yazılım doğrulamada ve kalkülüsün kesin limit tanımında niceleyiciler temel araçtır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\forall$: her ... için · $\\exists$: en az bir ... vardır · $\\exists!$: tek bir ... vardır.\n- Önce kapsam, sonra yargı okunur.\n- Karıştırma: $\\exists$ "yalnız bir tane" değil "en az bir tane" demektir.',
    },
  ],
  gens: [
    (r: Rng) => {
      const k = r.int(2, 9);
      const cases: [string, string, string[]][] = [
        [
          `\\forall x \\in \\mathbb{N},\\; x + ${k} > x`,
          `Her doğal $x$ sayısı için $x + ${k}$, $x$'ten büyüktür.`,
          [
            `En az bir doğal sayı için $x + ${k} > x$ olur.`,
            `Tek bir doğal sayı için $x + ${k} > x$ olur.`,
            `Hiçbir doğal sayı için $x + ${k} > x$ olmaz.`,
          ],
        ],
        [
          `\\exists x \\in \\mathbb{Z},\\; x + ${k} = 0`,
          `$x + ${k} = 0$ sağlayan en az bir tam sayı vardır.`,
          [
            `Her tam sayı $x + ${k} = 0$ eşitliğini sağlar.`,
            `$x + ${k} = 0$ sağlayan hiçbir tam sayı yoktur.`,
            `Her doğal sayı $x + ${k} = 0$ eşitliğini sağlar.`,
          ],
        ],
        [
          `\\exists! x \\in \\mathbb{N},\\; x + 1 = ${k + 1}`,
          `$x + 1 = ${k + 1}$ sağlayan tek bir doğal sayı vardır.`,
          [
            `Her doğal sayı $x + 1 = ${k + 1}$ eşitliğini sağlar.`,
            `$x + 1 = ${k + 1}$ sağlayan hiçbir doğal sayı yoktur.`,
            `$x + 1 = ${k + 1}$ sağlayan sonsuz doğal sayı vardır.`,
          ],
        ],
      ];
      const [tex, right, wrong] = r.pick(cases);
      return mcq({
        text: `$${tex}$ cümlesinin doğru Türkçe okunuşu hangisidir?`,
        right,
        wrong,
        sol: ['Niceleyici kapsamı belirler: $\\forall$ = her, $\\exists$ = en az bir, $\\exists!$ = tek bir.', `Doğru okunuş: ${right}`],
      });
    },
    (r: Rng) => {
      const a = r.int(2, 8);
      const q2 = a * a;
      const right = `$\\exists! x \\in \\mathbb{Z},\\; x^2 = ${q2}$`;
      return mcq({
        text: 'Aşağıdaki matematik cümlelerinden hangisi **yanlıştır**?',
        right,
        wrong: [
          `$\\exists x \\in \\mathbb{Z},\\; x^2 = ${q2}$`,
          `$\\exists! x \\in \\mathbb{N},\\; x^2 = ${q2}$`,
          `$\\forall x \\in \\mathbb{R},\\; x^2 + ${a} > 0$`,
        ],
        sol: [`Tam sayılarda $x^2 = ${q2}$ denkleminin iki kökü vardır: $${a}$ ve $-${a}$.`, 'Bu yüzden tek çözüm ($\\exists!$) iddiası yanlıştır.'],
      });
    },
    (r: Rng) => {
      const n = r.int(2, 11);
      const forms: [string, string, string[]][] = [
        [`\\neg(\\forall x \\in A,\\; x > ${n})`, `$\\exists x \\in A,\\; x \\le ${n}$`, [`$\\forall x \\in A,\\; x \\le ${n}$`, `$\\exists x \\in A,\\; x < ${n}$`, `$\\exists x \\in A,\\; x > ${n}$`]],
        [`\\neg(\\exists x \\in A,\\; x = ${n})`, `$\\forall x \\in A,\\; x \\neq ${n}$`, [`$\\exists x \\in A,\\; x \\neq ${n}$`, `$\\forall x \\in A,\\; x = ${n}$`, `$\\forall x \\in A,\\; x < ${n}$`]],
      ];
      const [expr, right, wrong] = r.pick(forms);
      return mcq({
        text: `$${expr}$ ifadesine denk olan cümle hangisidir?`,
        right,
        wrong,
        sol: ['Değil içeri girince $\\forall$ ile $\\exists$ yer değiştirir ve iç yargı olumsuzlanır.', `Sonuç: ${right}.`],
      });
    },
  ],
};

const sonucIspat: Lesson = {
  id: 'dil-sonuc-ispat',
  goal: 'Bu dersten sonra ∴ (o hâlde), ∵ (çünkü) işaretlerini ve ispat adımlarının akışını okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir matematik kitabında uzun "dolayısıyla", "çünkü", "ispat bitti" cümleleri yerine üç kısa işaret kullanılır. Bunlar akıl yürütmenin yol levhalarıdır.',
      viz: {
        t: 'table',
        head: ['Sembol', 'Okunuşu', 'Görevi'],
        rows: [
          ['$\\therefore$', 'O hâlde', 'Çıkan sonucu başlatır'],
          ['$\\because$', 'Çünkü', 'Gerekçeyi başlatır'],
          ['$\\blacksquare$', 'İspat bitti', 'Kanıtın kapandığını bildirir'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Üç nokta tepesi yukarı bakıyorsa ($\\therefore$) **sonuç** gelir: "o hâlde".\n\nTepesi aşağı bakıyorsa ($\\because$) **neden** gelir: "çünkü".',
      rule: '$\\therefore$ "o hâlde" (sonuç), $\\because$ "çünkü" (gerekçe) anlamına gelir.',
    },
    {
      k: 'quiz',
      text: '$a = b \\land b = c \\therefore a = c$ yazısındaki $\\therefore$ sembolü nasıl okunur?',
      options: ['çünkü', 'o hâlde', 'veya', 'ancak ve ancak'],
      answer: 1,
      why: 'Tepesi yukarı bakan üç nokta ($\\therefore$) önceki iki bilgiden çıkan sonucu başlatır: "o hâlde".',
    },
    {
      k: 'explain',
      text: 'Matematik metinleri dört temel yapı bloğuyla yazılır: **Tanım** (ad koyar), **Aksiyom** (ispatlanmadan kabul edilir), **Teorem** (ispatlanır) ve **Karşı örnek** (genel bir iddiayı tek adımla çürütür).',
      rule: 'Tanım ad koyar, teorem ispatlanır; tek bir karşı örnek "her" ile kurulan yanlış iddiayı çürütür.',
    },
    {
      k: 'example',
      text: 'Kısa bir ispat zincirini sembolleriyle okuyalım.',
      lines: [
        '$A \\cap B = \\varnothing$ (A ile B\'nin kesişimi boş kümedir).',
        '$\\therefore \\forall x \\in A,\\; x \\notin B$ (O hâlde A\'daki her $x$, B\'nin elemanı değildir).',
        'Kısa kanıtın sonunda $\\blacksquare$ (veya Q.E.D.) işareti ispatın bittiğini gösterir.',
      ],
    },
    {
      k: 'quiz',
      text: '"$12$ çifttir, **çünkü** $12 = 2 \\cdot 6$" cümlesinde "çünkü" yerine hangi sembol gelir?',
      options: ['$\\therefore$', '$\\because$', '$\\forall$', '$\\equiv$'],
      answer: 1,
      why: 'Gerekçe bildirirken tepesi aşağı bakan üç nokta ($\\because$) kullanılır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İki veya üç örnekte doğru çıkması bir teoremi **ispatlamaz**.\n\nÖrneğin $n^2 + n + 41$ ilk kırk sayıda asal verir ama $n = 41$ için asal değildir.',
    },
    {
      k: 'quiz',
      text: '"Her asal sayı tektir" iddiasını çürütmek için hangisi yeterlidir?',
      options: [
        'Bütün asal sayıları tek tek denemek',
        '$2$ sayısının çift ve asal olduğunu göstermek',
        '$3$ ve $5$\'in tek olduğunu göstermek',
        'Yeni bir aksiyom eklemek',
      ],
      answer: 1,
      why: '"Her" ($\\forall$) iddiasını tek bir karşı örnek çürütür: $2$ asaldır ama tek değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1659',
      who: 'Johann Rahn',
      text: 'Üç noktalı "o hâlde" ($\\therefore$) işareti ilk kez Johann Rahn\'ın 1659 tarihli cebir kitabında basıldı. İspat sonundaki dolu kare ($\\blacksquare$) ise 20. yüzyılda Paul Halmos ile yaygınlaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Geometri çözümlerinde, üniversite ders notlarında ve bilim makalelerinde gerekçe ile sonucu hızla ayırmak için $\\therefore$ ve $\\because$ sıkça görülür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\therefore$ sonuç ("o hâlde"), $\\because$ gerekçe ("çünkü"), $\\blacksquare$ ispat sonudur.\n- Örnekler teorem ispatlamaz; ama tek karşı örnek evrensel iddiayı çürütür.\n- Karıştırma: $\\therefore$ (yukarı tepe = sonuç) ile $\\because$ (aşağı tepe = neden) zıttır.',
    },
  ],
  gens: [
    (r: Rng) => {
      const a = r.int(2, 9);
      const b = a * 2;
      const cases: [string, string, string, string[]][] = [
        [`$x = ${a} \\therefore 2x = ${b}$`, 'o hâlde', 'Önceki eşitlikten çıkan sonucu başlatır.', ['çünkü', 'ancak ve ancak', 'veya']],
        [`$${b}$ çifttir $\\because ${b} = 2 \\cdot ${a}$`, 'çünkü', 'Önceki yargının gerekçesini verir.', ['o hâlde', 'her biri için', 'elemanıdır']],
        [`$a > ${b} \\land ${b} > ${a} \\therefore a > ${a}$`, 'o hâlde', 'Geçişlilikten çıkan sonucu başlatır.', ['çünkü', 'elemanı değildir', 'yaklaşık eşittir']],
      ];
      const [expr, right, why, wrong] = r.pick(cases);
      return mcq({
        text: `${expr} ifadesindeki üç noktalı sembol nasıl okunur?`,
        right,
        wrong,
        sol: [`Doğru okunuş: "${right}".`, why],
      });
    },
    (r: Rng) => {
      const claims: [string, string, string[]][] = [
        ['Her asal sayı tektir.', '$2$ sayısı asal ve çifttir.', ['$3$ sayısı asal ve tektir.', '$9$ sayısı tektir.', '$4$ sayısı çifttir.']],
        ['Her tam sayının karesi pozitiftir.', '$0$ tam sayıdır ama $0^2 = 0$ pozitif değildir.', ['$2^2 = 4 > 0$.', '$(-3)^2 = 9 > 0$.', '$1^2 = 1 > 0$.']],
        ['İki asal sayının toplamı hep çifttir.', '$2 + 3 = 5$ asaldır ama tektir.', ['$3 + 5 = 8$ çifttir.', '$5 + 7 = 12$ çifttir.', '$7 + 11 = 18$ çifttir.']],
        ['Her dikdörtgen bir karedir.', 'Kenarları $2$ ve $4$ olan dikdörtgen kare değildir.', ['Kenarları $3$ ve $3$ olan şekil karedir.', 'Her karenin $4$ açısı diktir.', 'Dikdörtgenin karşı kenarları eşittir.']],
        ['$x > 0$ olan her sayı $x^2 > x$ sağlar.', '$x = 1$ için $1^2 = 1$, yani $1^2 > 1$ değildir.', ['$x = 2$ için $4 > 2$.', '$x = 3$ için $9 > 3$.', '$x = 5$ için $25 > 5$.']],
        ['Her çift sayı $4$ ile tam bölünür.', '$6$ çifttir ama $4$ ile tam bölünmez.', ['$8$ sayısı $4$ ile bölünür.', '$12$ sayısı $4$ ile bölünür.', '$16$ sayısı $4$ ile bölünür.']],
      ];
      const [claim, right, wrong] = r.pick(claims);
      return mcq({
        text: `"${claim}" iddiasını çürüten **karşı örnek** hangisidir?`,
        right,
        wrong,
        sol: ['Karşı örnek, iddianın koşulunu sağlayıp sonucunu bozan tek bir örnektir.', right],
      });
    },
    (r: Rng) => {
      const items: [string, string, string][] = [
        ['Tanım', 'Yeni bir kavrama kesin ad ve anlam verir.', 'İspat gerektirmez; ortak dil kurar.'],
        ['Aksiyom', 'İspatlanmadan doğru kabul edilen temel başlangıç ilkesidir.', 'Üzerine teoremler inşa edilir.'],
        ['Teorem', 'Aksiyom ve tanımlardan mantıkla ispatlanan yargıdır.', 'Kanıtlanmadan doğru sayılmaz.'],
        ['Karşı örnek', 'Genel bir iddianın yanlış olduğunu gösteren tek bir örnektir.', 'Tek bir karşı örnek $\\forall$ cümlesini çürütür.'],
      ];
      const [right, desc, note] = r.pick(items);
      const wrong = items.filter((x) => x[0] !== right).map((x) => x[0]);
      const extra = r.pick(['Bir matematik metninde', 'İspat dilinde', 'Akıl yürütmede']);
      return mcq({
        text: `${extra} "${desc}" cümlesi hangi kavramı anlatır?`,
        right,
        wrong,
        sol: [`**${right}**: ${desc}`, note],
      });
    },
  ],
};

export default [baglaclar, niceleyiciler, sonucIspat] satisfies Lesson[];

// İleri · Çözülen ve çözülemeyen problemler
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, isPrime, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
const primesUpTo = (n: number): number[] => {
  const out: number[] = [];
  for (let i = 2; i <= n; i++) if (isPrime(i)) out.push(i);
  return out;
};
/** unordered pairs p ≤ q of primes with p + q = n */
const goldbachPairs = (n: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let p = 2; p <= n / 2; p++) if (isPrime(p) && isPrime(n - p)) out.push([p, n - p]);
  return out;
};
/** the Collatz walk from n down to 1 */
const collatz = (n: number): number[] => {
  const out = [n];
  while (n !== 1) {
    n = n % 2 ? 3 * n + 1 : n / 2;
    out.push(n);
  }
  return out;
};
const PRIME_FIRST = [2, 3, 5, 7, 11, 13];

// ---------------------------------------------------------------- Fermat'nın son teoremi
const fermatSon: Lesson = {
  id: 'ileri-fermat-son',
  goal: 'Fermat\'nın son teoreminin ne söylediğini, Pisagor üçlülerinden farkını ve ispatın neden yalnız $n = 4$ ile tek asal üslere indirgendiğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$3^2 + 4^2 = 5^2$: iki karenin toplamı bir kare olabiliyor. Peki iki küpün toplamı bir küp olabilir mi?\n\nDeneyelim: $6^3 + 8^3 = 216 + 512 = 728$. Ve $9^3 = 729$. Yalnız $1$ eksik! Biraz daha arasak bulur muyuz?',
    },
    {
      k: 'explain',
      text: '$a^2 + b^2 = c^2$ denklemini sağlayan pozitif tam sayılara **Pisagor üçlüsü** denir. Sonsuz çok vardır: $m > n$ pozitif tam sayılarsa\n\n$$a = m^2 - n^2, \\quad b = 2mn, \\quad c = m^2 + n^2$$\n\nher zaman bir üçlü verir.',
      rule: 'Pisagor üçlüsü üreteci: $m > n > 0$ için $(m^2 - n^2, \\; 2mn, \\; m^2 + n^2)$ bir Pisagor üçlüsüdür.',
      viz: {
        t: 'table',
        head: ['$m$', '$n$', '$a$', '$b$', '$c$'],
        rows: [
          ['$2$', '$1$', '$3$', '$4$', '$5$'],
          ['$3$', '$2$', '$5$', '$12$', '$13$'],
          ['$4$', '$1$', '$15$', '$8$', '$17$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Fermat şunu iddia etti: $n > 2$ ise\n\n$$x^n + y^n = z^n$$\n\ndenkleminin **pozitif tam sayı** çözümü yoktur. Küpler, dördüncü kuvvetler ve sonrası için hiçbir çözüm yok.\n\nBu iddia 1995\'ten beri bir **teorem**dir: ispatlanmıştır.',
      rule: 'Fermat\'nın son teoremi: $n > 2$ için $x^n + y^n = z^n$ denkleminin pozitif tam sayı çözümü yoktur (Wiles, 1995).',
    },
    {
      k: 'quiz',
      text: 'Hangisi bir Pisagor üçlüsüdür?',
      options: ['$(4, 5, 6)$', '$(5, 12, 13)$', '$(6, 8, 9)$', '$(2, 3, 4)$', '$(7, 8, 9)$'],
      answer: 1,
      why: '$25 + 144 = 169 = 13^2$. Ötekilerde iki küçük sayının karelerinin toplamı büyük sayının karesine eşit değil: örneğin $36 + 64 = 100 \\neq 81$.',
    },
    {
      k: 'example',
      text: 'İspat: $(m^2 - n^2, \\; 2mn, \\; m^2 + n^2)$ her zaman bir Pisagor üçlüsüdür.',
      lines: [
        'Sol taraf: $(m^2 - n^2)^2 + (2mn)^2$',
        'Aç: $m^4 - 2m^2n^2 + n^4 + 4m^2n^2$',
        'Topla: $m^4 + 2m^2n^2 + n^4$',
        'Bu bir tam kare: $(m^2 + n^2)^2$',
        'Sağ taraf $c^2 = (m^2 + n^2)^2$ ile aynı. İspat bitti.',
        '$m > n$ olduğu için $a > 0$; üç sayı da pozitif tam sayıdır.',
      ],
    },
    {
      k: 'input',
      text: '$m = 5$, $n = 2$ için Pisagor üçlüsü üretecini kullan. $c$ (en büyük sayı) kaçtır?',
      answer: 29,
      hints: ['$c = m^2 + n^2$'],
      solution: '$c = 25 + 4 = 29$. Üçlü: $a = 21$, $b = 20$, $c = 29$. Denetim: $441 + 400 = 841 = 29^2$.',
    },
    {
      k: 'explain',
      text: 'Fermat, $n = 4$ durumunu kendisi ispatladı. Yöntemi **sonsuz iniş**ti: bir çözüm varsa ondan daha küçük pozitif bir çözüm bulunur; ondan da daha küçüğü...\n\nAma pozitif tam sayılar sonsuza kadar küçülemez. Çelişki: hiç çözüm yoktur.',
      rule: 'Sonsuz iniş: her çözümden daha küçük bir pozitif tam sayı çözümü çıkıyorsa, hiç çözüm yoktur.',
    },
    {
      k: 'example',
      text: 'İspat: Teoremi $n = 4$ ve tek asal üsler için bilmek yeter. $n = 12$ için bir çözüm $x^{12} + y^{12} = z^{12}$ olsun.',
      lines: [
        '$12 = 3 \\cdot 4$. Kuvveti böl: $x^{12} = (x^4)^3$',
        'Denklem: $(x^4)^3 + (y^4)^3 = (z^4)^3$',
        '$X = x^4$, $Y = y^4$, $Z = z^4$ de pozitif tam sayıdır.',
        'Böylece $X^3 + Y^3 = Z^3$ için bir çözüm çıkar. Ama $n = 3$ için çözüm yok.',
        'Genel olarak: $n > 2$ ise ya $4$ ya da bir tek asal $n$\'yi böler.',
        'O üs için ispat, $n$ için de ispattır.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Fermat, kitabının kenarına "Bunun harika bir ispatını buldum ama kenar boşluğu sığmaz" diye yazdı. Matematikçilerin çoğu, onun doğru bir genel ispatı olmadığını düşünür.\n\n$6^3 + 8^3 = 9^3 - 1$ gibi "kıl payı" örnekler çözüm değildir.',
    },
    {
      k: 'quiz',
      text: 'Fermat\'nın son teoremini $n = 20$ için ispatlamaya hangi durumun ispatı tek başına yeter?',
      options: ['$n = 2$ durumu', '$n = 3$ durumu', '$n = 4$ durumu', '$n = 7$ durumu', 'Hiçbiri yetmez'],
      answer: 2,
      why: '$20 = 4 \\cdot 5$. $x^{20} = (x^5)^4$, yani $n = 20$ çözümü bir $n = 4$ çözümü verir. $3$ ve $7$, $20$\'yi bölmez. $n = 2$\'de çözüm vardır, bir şey kanıtlamaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1637 dolayı – 1995',
      who: 'Pierre de Fermat ve Andrew Wiles',
      text: 'Fermat iddiayı 1637 dolayında yazdı. 350 yılı aşkın süre kimse ispatlayamadı.\n\nWiles 1994\'te ispatı tamamladı; ispat 1995\'te yayımlandı. Wiles, sorunu eliptik eğriler denen nesnelerle ilgili çok daha genel bir sanıya bağlayarak çözdü.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Wiles\'ın kullandığı **eliptik eğriler** bugün şifrelemenin temelindedir.\n\n- Telefonundaki mesajlaşma uygulamaları anahtar değişiminde eliptik eğri şifrelemesi kullanır.\n- Bitcoin imzaları da bir eliptik eğri üzerinde hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $n = 2$: sonsuz çok çözüm (Pisagor üçlüleri).\n- $n > 2$: pozitif tam sayı çözümü yok (Wiles, 1995).\n- İspat, $n = 4$ ve tek asal üslere indirgenir; $n = 4$\'ü Fermat sonsuz inişle çözdü.\n\nKarıştırma: **sanı** ispatsız iddiadır; Fermat\'nınki artık **teorem**dir.',
    },
  ],
  gens: [
    // Pythagorean triples
    (r, lv) => {
      const n = r.int(1, 5);
      const m = n + r.int(1, 5);
      const a = m * m - n * n;
      const b = 2 * m * n;
      const c = m * m + n * n;
      if (lv === 1) {
        return numQ({
          text: `Pisagor üçlüsü üretecinde $m = ${m}$, $n = ${n}$ alınıyor. En büyük sayı $c$ kaçtır?`,
          ans: c,
          wrong: [a, b, m + n, (m + n) ** 2],
          sol: [`$c = m^2 + n^2 = ${m * m} + ${n * n} = ${c}$`],
        });
      }
      const k = r.int(1, 4);
      if (lv === 2) {
        return numQ({
          text: `Dik kenarları $${k * a}$ ve $${k * b}$ olan dik üçgenin hipotenüsü kaçtır? (Yanıt tam sayıdır.)`,
          ans: k * c,
          wrong: [k * a + k * b, k * c + 1, k * c - 1, k * (a + b - c)],
          sol: [`$${k * a}^2 + ${k * b}^2 = ${k * k * a * a + k * k * b * b}$`, `Karekök: $${k * c}$`],
        });
      }
      return numQ({
        text: `Bir dik üçgenin hipotenüsü $${k * c}$, bir dik kenarı $${k * b}$. Öteki dik kenar kaçtır?`,
        ans: k * a,
        wrong: [k * c - k * b, k * c + k * b, k * a + 1, k * b],
        sol: [`$${k * c}^2 - ${k * b}^2 = ${k * k * c * c} - ${k * k * b * b} = ${k * k * a * a}$`, `Karekök: $${k * a}$`],
      });
    },
    // reduction to 4 and odd primes
    (r, lv) => {
      const pool = lv === 1 ? [6, 8, 9, 10, 12, 15, 16, 21, 25] : lv === 2 ? [14, 18, 20, 24, 27, 28, 32, 33, 35, 36, 40, 44, 45, 49] : [50, 52, 55, 56, 63, 64, 68, 76, 77, 80, 85, 91, 92, 99, 100, 121];
      const n = r.pick(pool);
      const cands: number[] = [];
      if (n % 4 === 0) cands.push(4);
      for (let p = 3; p <= n; p += 2) if (isPrime(p) && n % p === 0) cands.push(p);
      const ans = Math.min(...cands);
      const largest = Math.max(...cands);
      return numQ({
        text: `$x^{${n}} + y^{${n}} = z^{${n}}$ denkleminin çözümü olmadığını göstermek için, $${n}$ sayısını bölen ve $4$ ya da tek asal olan bir $p$ üssü için ispatı bilmek yeter. Böyle **en küçük** $p$ kaçtır?`,
        ans,
        wrong: [2, largest === ans ? n : largest, n / 2, ans + 1],
        sol: [`$${n}$ sayısının bölenleri arasında $4$ veya tek asal olanlar: $${cands.join(', ')}$`, `En küçüğü: $${ans}$`, `$x^{${n}} = (x^{${n / ans}})^{${ans}}$ olduğu için bir çözüm, $${ans}$ üssü için çözüm verirdi.`],
      });
    },
    // near misses: x^n + y^n − z^n never 0 for n > 2
    (r, lv) => {
      const n = lv + 1;
      const x = r.int(2, lv === 1 ? 12 : 9);
      const y = r.int(x, lv === 1 ? 15 : 12);
      const z = Math.max(y + 1, Math.round((x ** n + y ** n) ** (1 / n)));
      const d = x ** n + y ** n - z ** n;
      return numQ({
        text: `$${x}^{${n}} + ${y}^{${n}} - ${z}^{${n}}$ kaçtır?${n > 2 ? ' (Fermat\'ya göre bu fark $0$ olamaz.)' : ''}`,
        ans: d,
        wrong: [-d, d + 1, d - 1, (x + y - z) ** n],
        positive: false,
        sol: [`$${x}^{${n}} = ${x ** n}$, $${y}^{${n}} = ${y ** n}$, $${z}^{${n}} = ${z ** n}$`, `$${x ** n} + ${y ** n} - ${z ** n} = ${d}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Poincaré sanısı
const cap = (t: string) => (t[0] === 'i' ? 'İ' : t[0].toUpperCase()) + t.slice(1);
const poincare: Lesson = {
  id: 'ileri-poincare',
  goal: 'Basit bağlantılılık kavramını, Poincaré sanısının ne söylediğini ve Perelman\'ın ispatının önemini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir topun yüzeyine bir ip ilmeği koy. İlmeği yüzeyden ayırmadan çekerek bir noktaya kadar büzebilirsin.\n\nAynısını simidin deliğinin çevresine dolanan ilmekle dene: büzemezsin, delik engel olur. Bir şekli yalnız ilmeklerle tanıyabilir miyiz?',
    },
    {
      k: 'explain',
      text: 'Sınırı olmayan, sonlu bir yüzeye **kapalı yüzey** denir: küre ve simit kapalıdır; disk kapalı değildir, kenarı var.\n\nÜzerindeki her ilmek bir noktaya büzülebiliyorsa yüzey **basit bağlantılı**dır. Küre basit bağlantılıdır; simit değildir.',
      rule: 'Basit bağlantılı: yüzeydeki her kapalı ilmek, yüzeyden ayrılmadan bir noktaya büzülebilir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [1.2, 0.8] },
        circles: [{ c: 'O', r: 3, fill: 'info' }, { c: 'P', r: 0.7, tone: 'acc' }],
        hide: ['O', 'P'],
        note: 'Küre üzerinde bir ilmek: büzülüp bir noktaya iner.',
      },
    },
    {
      k: 'explain',
      text: 'İki boyutta bu soru çözülmüştür: kapalı ve basit bağlantılı her yüzey topolojik olarak küredir.\n\nYani yüzeyin üstünde yaşayan bir karınca, yalnız ilmekleri büzerek kendi dünyasının küre olduğunu anlayabilir.',
      rule: 'Kapalı ve basit bağlantılı her yüzey topolojik olarak küreye denktir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi basit bağlantılıdır?',
      options: ['Simit yüzeyi', 'İki delikli simit yüzeyi', 'Küre yüzeyi', 'Bilezik (silindir)', 'Möbius şeridi'],
      answer: 2,
      why: 'Kürede her ilmek büzülür. Simitte ve bilezikte deliğin çevresindeki ilmek, Möbius şeridinde ortadan dolanan ilmek büzülemez.',
    },
    {
      k: 'explain',
      text: 'Çember düzlemde, küre yüzeyi 3 boyutlu uzayda durur. Bir adım ileri: 4 boyutlu uzayda duran **3 boyutlu küre**.\n\n1904\'te Poincaré sordu: kapalı ve basit bağlantılı her 3 boyutlu uzay, 3 boyutlu küreye denk midir? Bu soru **Poincaré sanısı** oldu.',
      rule: 'Poincaré sanısı (bugün teorem): kapalı ve basit bağlantılı her 3 boyutlu uzay, 3 boyutlu küreye topolojik olarak denktir.',
    },
    {
      k: 'example',
      text: '3 boyutlu küre nasıl hayal edilir? Önce bir boyut aşağıda dene: iki diskten bir küre yap.',
      lines: [
        'İki yuvarlak disk al. Birinin kenarı bir çember, ötekininki de.',
        'Birinci diski esnetip kubbe yap: kuzey yarıküre.',
        'İkinciyi de esnet: güney yarıküre.',
        'İki kenarı (ekvator) birbirine yapıştır: küre yüzeyi çıkar.',
        'Bir boyut yukarı: iki dolu topu sınır yüzeyleri boyunca yapıştır.',
        'Sonuç 3 boyutlu küredir. İçinde yaşayan biri hiçbir yerde kenara çarpmaz.',
      ],
    },
    {
      k: 'input',
      text: 'Çember ($1$ boyutlu küre) düzlemde, yani $2$ boyutlu uzayda durur. Küre yüzeyi ($2$ boyutlu küre) $3$ boyutlu uzayda durur. $3$ boyutlu küre kaç boyutlu uzayda durur?',
      answer: 4,
      hints: ['Örüntüye bak: $n$ boyutlu küre kaç boyutlu uzayda?'],
      solution: '$n$ boyutlu küre $n + 1$ boyutlu uzayda durur. $3 + 1 = 4$.',
    },
    {
      k: 'explain',
      text: 'Grigori Perelman 2002–2003\'te internette yayımladığı makalelerle sanıyı ispatladı. Richard Hamilton\'ın **Ricci akışı** fikrini kullandı: şekil, ısının yayılması gibi kendi kendine düzleşir; sorunlu yerler kesilip onarılır.\n\nUzmanlar ispatı yıllarca denetledi ve doğru buldu.',
      rule: 'Yedi Milenyum probleminden şimdiye kadar yalnız Poincaré sanısı çözüldü.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Adı hâlâ "sanı" ama artık ispatlı bir **teorem**dir. Adını gelenek korur.\n\nŞaşırtıcı olan şu: aynı sorunun 5 ve daha yüksek boyutlu sürümü 1961\'de, 4 boyutlu sürümü 1982\'de çözüldü. En zoru 3 boyuttu.',
    },
    {
      k: 'quiz',
      text: 'Poincaré sanısı için hangisi doğrudur?',
      options: ['Hâlâ açık bir sanıdır', 'Yanlış olduğu bir karşı örnekle gösterildi', 'Perelman ispatladı; yedi Milenyum probleminden çözülen tek problem', 'Bilgisayarla tüm durumlar denendi', 'Yalnız 2 boyutta doğrudur'],
      answer: 2,
      why: 'Perelman 2002–2003\'te ispatladı. Bilgisayar denemesi sonsuz çok şekli kapsayamaz. 2 boyutlu sürüm zaten 19. yüzyılda biliniyordu; sanı 3 boyutla ilgilidir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1904 – 2003',
      who: 'Henri Poincaré ve Grigori Perelman',
      text: 'Poincaré soruyu 1904\'te sordu. Clay Enstitüsü 2000\'de onu yedi Milenyum probleminden biri seçti ve 1 milyon dolar ödül koydu.\n\nPerelman, 2006\'da Fields Madalyası\'nı ve 2010\'da Milenyum ödülünü reddetti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kozmologlar evrenin biçimini araştırır: evren sonlu ama kenarsız olabilir mi? Bu, 3 boyutlu uzayların sınıflandırılması sorusudur.\n- Ricci akışına benzeyen yöntemler, bilgisayar grafiğinde eğri yüzeyleri düz haritalara açmak için kullanılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Basit bağlantılı: her ilmek büzülür.\n- Poincaré (1904): kapalı, basit bağlantılı 3 boyutlu uzay 3 boyutlu küredir.\n- Perelman (2002–2003) ispatladı; tek çözülmüş Milenyum problemi.\n\nKarıştırma: **3 boyutlu küre**, içi dolu top değildir; 4 boyutlu bir topun sınırıdır.',
    },
  ],
  gens: [
    // Euler characteristic V − E + F = 2 − 2g
    (r, lv) => {
      if (lv === 1) {
        const g = r.int(0, 8);
        return numQ({
          text: `$${g}$ delikli kapalı bir yüzey için Euler karakteristiği $\\chi = K - A + Y = 2 - 2g$ kaçtır? ($g$: delik sayısı. $\\chi$ "ki" diye okunur.)`,
          ans: 2 - 2 * g,
          wrong: [2 + 2 * g, 2 - g, 2 * g, -2 * g],
          positive: false,
          sol: [`$\\chi = 2 - 2 \\cdot ${g} = ${2 - 2 * g}$`],
        });
      }
      const g = r.int(0, 6);
      const V = r.int(6, 30);
      const F = r.int(6, 30);
      const E = V + F - (2 - 2 * g);
      if (lv === 2) {
        return numQ({
          text: `Kapalı bir yüzey çokgenlerle örülmüş: $K = ${V}$ köşe, $A = ${E}$ ayrıt, $Y = ${F}$ yüz. Yüzeyin kaç deliği vardır?`,
          ans: g,
          wrong: [g + 1, 2 - 2 * g < 0 ? 2 * g - 2 : g + 2, 2 * g, g === 0 ? 3 : g - 1],
          sol: [`$\\chi = ${V} - ${E} + ${F} = ${2 - 2 * g}$`, `$2 - 2g = ${2 - 2 * g}$ ise $g = ${g}$`],
        });
      }
      return numQ({
        text: `$${g}$ delikli kapalı bir yüzey $${V}$ köşe ve $${F}$ yüzle örülmüş. Kaç ayrıt vardır? ($K - A + Y = 2 - 2g$)`,
        ans: E,
        wrong: [V + F - 2, V + F + 2 - 2 * g, V + F, E + 2],
        sol: [`$A = K + Y - (2 - 2g)$`, `$A = ${V} + ${F} - (${2 - 2 * g}) = ${E}$`],
      });
    },
    // simply connected or not
    (r, lv) => {
      const yes = ['küre yüzeyi', 'içi dolu bir top', 'sonsuz düzlem', 'içi dolu bir küp', 'bir disk', 'bir kase yüzeyi'];
      const no = ['simit yüzeyi', 'bir çember', 'bilezik (silindir) yüzeyi', 'Möbius şeridi', 'iki delikli simit yüzeyi', 'bir noktası çıkarılmış düzlem'];
      const ask = lv === 3 ? 'değildir' : 'dır';
      const right = lv === 3 ? r.pick(no) : r.pick(yes);
      const wrong = r.shuffle(lv === 3 ? yes : no).slice(0, 4);
      return mcq({
        text: lv === 3 ? 'Hangisi basit bağlantılı **değildir**?' : `Hangisi basit bağlantılı${ask}? (Her ilmek bir noktaya büzülebilmeli.)`,
        right: cap(right),
        wrong: wrong.map(cap),
        sol: lv === 3 ? [`${cap(right)} üzerinde bir "delik" vardır; onun çevresine dolanan ilmek büzülemez.`, 'Ötekilerde her ilmek bir noktaya büzülür.'] : [`${cap(right)} üzerinde her ilmek büzülebilir.`, 'Ötekilerin her birinde çevresine ilmek dolanan bir delik vardır.'],
      });
    },
    // counting on gridded surfaces
    (r, lv) => {
      const m = r.int(3, 9);
      const n = r.int(3, 9);
      if (lv === 1) {
        return numQ({
          text: `Bir simit yüzeyi $${m} \\times ${n}$ kareli bir ağla örülüyor (kare bir kâğıdın karşı kenarları yapıştırılmış). Kaç köşe vardır?`,
          ans: m * n,
          wrong: [(m + 1) * (n + 1), m * n + 2, 2 * m * n, m + n],
          sol: ['Karşı kenarlar yapıştırıldığı için son satır ve son sütun ilk satır ve sütunla aynıdır.', `Köşe sayısı: $${m} \\cdot ${n} = ${m * n}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Bir simit yüzeyi $${m} \\times ${n}$ kareli bir ağla örülüyor. Köşe sayısı $${m * n}$, yüz sayısı $${m * n}$. Ayrıt sayısı kaçtır? (Simit için $K - A + Y = 0$)`,
          ans: 2 * m * n,
          wrong: [m * n, 2 * m * n + 2, 4 * m * n, 2 * m * n - 2],
          sol: [`$A = K + Y - 0 = ${m * n} + ${m * n} = ${2 * m * n}$`, 'Denetim: her köşeden 4 ayrıt çıkar, her ayrıt 2 köşeye değer: $\\frac{4K}{2} = 2K$.'],
        });
      }
      return numQ({
        text: `Bir küpün her yüzü $${n} \\times ${n}$ küçük kareye bölünüyor. Küp yüzeyi bir küre gibi kapalıdır ($K - A + Y = 2$). Toplam kaç köşe vardır?`,
        ans: 6 * n * n + 2,
        wrong: [6 * (n + 1) ** 2, 6 * n * n, 12 * n * n, 6 * n * n - 2],
        sol: [`Yüz sayısı: $Y = 6 \\cdot ${n}^2 = ${6 * n * n}$`, `Her kare 4 ayrıt, her ayrıt 2 kare: $A = \\frac{4 \\cdot ${6 * n * n}}{2} = ${12 * n * n}$`, `$K = 2 + A - Y = 2 + ${12 * n * n} - ${6 * n * n} = ${6 * n * n + 2}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Goldbach ve ikiz asallar
const goldbach: Lesson = {
  id: 'ileri-goldbach-ikiz',
  goal: 'Goldbach ve ikiz asal sanılarını ifade edebilir, bir çift sayıyı iki asalın toplamı olarak yazabilir ve "denendi" ile "ispatlandı" farkını açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir oyun: çift sayıları iki asalın toplamı olarak yaz.\n\n$4 = 2 + 2$, $6 = 3 + 3$, $8 = 3 + 5$, $10 = 5 + 5 = 3 + 7$, $12 = 5 + 7$.\n\nHep olacak mı? Bir gün yazamadığımız bir çift sayı çıkar mı?',
    },
    {
      k: 'explain',
      text: '**Sanı**: doğru olduğu düşünülen ama ispatlanmamış önerme.\n\n**Goldbach sanısı**: $2$\'den büyük her çift sayı iki asal sayının toplamıdır. Tablodaki sayıların hepsi yazılabiliyor.',
      rule: 'Goldbach sanısı (ispatlanmadı): $2$\'den büyük her çift sayı iki asalın toplamıdır.',
      viz: {
        t: 'table',
        head: ['Çift sayı', 'İki asalın toplamı'],
        rows: [14, 16, 18, 20, 22].map((n) => [`$${n}$`, goldbachPairs(n).map(([p, q]) => `$${p} + ${q}$`).join(', ')]),
      },
    },
    {
      k: 'explain',
      text: 'Bilgisayarlar sanıyı yaklaşık $4 \\cdot 10^{18}$\'e kadar her çift sayı için denedi: hiçbir karşı örnek çıkmadı. Ama bu bir ispat değildir.\n\nDaha zayıf bir sürüm ispatlandı: $5$\'ten büyük her tek sayı **üç** asalın toplamıdır (Helfgott, 2013).',
    },
    {
      k: 'quiz',
      text: 'Hangisi $28$\'i iki asalın toplamı olarak yazar?',
      options: ['$13 + 15$', '$9 + 19$', '$1 + 27$', '$11 + 17$', '$7 + 21$'],
      answer: 3,
      why: '$11$ ve $17$ asaldır. $15$, $9$, $21$, $27$ asal değildir; $1$ de asal sayılmaz.',
    },
    {
      k: 'example',
      text: '$30$ kaç farklı biçimde iki asalın toplamıdır? ($p \\le q$ al: $7 + 23$ ile $23 + 7$ aynı sayılır.)',
      lines: [
        '$p \\le 15$ olan asalları dene: $2, 3, 5, 7, 11, 13$',
        '$30 - 2 = 28$ (asal değil), $30 - 3 = 27$ (asal değil)',
        '$30 - 5 = 25$ (asal değil), $30 - 7 = 23$ (asal)',
        '$30 - 11 = 19$ (asal), $30 - 13 = 17$ (asal)',
        'Yanıt: $7 + 23$, $11 + 19$, $13 + 17$. Üç biçim.',
      ],
    },
    {
      k: 'input',
      text: '$40$ sayısı kaç farklı biçimde iki asalın toplamı olarak yazılır? ($p \\le q$)',
      answer: 3,
      hints: ['$p \\le 20$ olan asalları dene ve $40 - p$\'nin asal olup olmadığına bak.', 'Asallar: $3, 5, 7, 11, 13, 17, 19$. Hangilerinde $40 - p$ de asal?'],
      solution: '$3 + 37$, $11 + 29$, $17 + 23$. Ötekiler: $35$, $33$, $27$, $21$ asal değil. Yanıt: $3$.',
    },
    {
      k: 'explain',
      text: 'Farkı $2$ olan iki asala **ikiz asallar** denir: $(3, 5)$, $(5, 7)$, $(11, 13)$, $(17, 19)$, $(29, 31)$, $(41, 43)$.\n\n**İkiz asal sanısı**: sonsuz çok ikiz asal çifti vardır. Bu da ispatlanmadı.',
      rule: 'İkiz asal sanısı (ispatlanmadı): farkı 2 olan sonsuz çok asal çifti vardır.',
    },
    {
      k: 'example',
      text: 'İspat: $(3, 5)$ dışındaki her ikiz asal çifti $(6k - 1, \\; 6k + 1)$ biçimindedir.',
      lines: [
        'İkiz asallar $p$ ve $p + 2$ olsun, $p > 3$.',
        'Art arda üç sayı $p$, $p + 1$, $p + 2$\'den biri $3$\'e bölünür.',
        '$p$ ve $p + 2$ asal ve $3$\'ten büyük: $3$\'e bölünemezler. Demek ki $3 \\mid p + 1$.',
        '$p$ tek olduğu için $p + 1$ çifttir: $2 \\mid p + 1$. ($\\mid$: "böler")',
        '$2$ ve $3$ böldüğü için $6 \\mid p + 1$. $p + 1 = 6k$ yaz.',
        'Çift: $(6k - 1, \\; 6k + 1)$. İspat bitti.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Milyarlarca örnek bile ispat değildir. Pólya\'nın sayılarla ilgili bir sanısı yüz milyonlarca sayıda doğru çıktı; sonra yaklaşık 900 milyonda bir karşı örnek bulundu.\n\nSonsuz çok sayı için yalnız ispat kesinlik verir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi bir ikiz asal çiftidir?',
      options: ['$(51, 53)$', '$(57, 59)$', '$(87, 89)$', '$(91, 93)$', '$(59, 61)$'],
      answer: 4,
      why: '$59$ ve $61$ asaldır. $51 = 3 \\cdot 17$, $57 = 3 \\cdot 19$, $87 = 3 \\cdot 29$, $91 = 7 \\cdot 13$. Dikkat: $59 + 1 = 60 = 6 \\cdot 10$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1742 – 2013',
      who: 'Christian Goldbach ve Yitang Zhang',
      text: 'Goldbach sanısını 1742\'de Euler\'e yazdığı bir mektupta sordu.\n\n2013\'te Zhang şunu ispatladı: farkı $70$ milyondan küçük sonsuz çok asal çifti vardır. Ardından gelen çalışmalar bu sınırı $246$\'ya indirdi. İkiz asal sanısı için sınırın $2$ olması gerekir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Şifreleme anahtarı için yüzlerce basamaklı asallar gerekir; asalların nasıl dağıldığını bilmek aramayı hızlandırır.\n- 1994\'te ikiz asallarla ilgili bir hesap yapan Thomas Nicely, bir işlemci modelinin bölme hatasını buldu. Üretici milyonlarca işlemciyi değiştirmek zorunda kaldı.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Goldbach: $2$\'den büyük her çift sayı iki asalın toplamı mı? Sanı.\n- İkiz asallar sonsuz mu? Sanı. Zhang: farkı $246$\'dan küçük sonsuz çift var (ispat).\n- $(3, 5)$ dışındaki ikizler $6k \\pm 1$ biçimindedir.\n\nKarıştırma: **çok denendi** ile **ispatlandı** aynı şey değildir.',
    },
  ],
  gens: [
    // write an even number as a sum of two primes
    (r, lv) => {
      const N = 2 * (lv === 1 ? r.int(6, 25) : lv === 2 ? r.int(26, 80) : r.int(81, 250));
      const pairs = goldbachPairs(N);
      const [p, q] = r.pick(pairs);
      const bad: string[] = [];
      for (let a = 1; a <= N / 2 && bad.length < 12; a++) {
        if (!(isPrime(a) && isPrime(N - a))) bad.push(`$${a} + ${N - a}$`);
      }
      return mcq({
        text: `Hangisi $${N}$ sayısını iki asalın toplamı olarak yazar?`,
        right: `$${p} + ${q}$`,
        wrong: r.shuffle(bad).slice(0, 4),
        sol: [`$${p}$ ve $${q}$ asaldır; toplamları $${N}$.`, 'Öteki şıklarda en az bir sayı asal değildir (ya da $1$\'dir; $1$ asal sayılmaz).'],
      });
    },
    // count the Goldbach pairs
    (r, lv) => {
      const N = 2 * (lv === 1 ? r.int(5, 15) : lv === 2 ? r.int(16, 35) : r.int(36, 60));
      const pairs = goldbachPairs(N);
      const k = pairs.length;
      const ordered = pairs.reduce((s, [p, q]) => s + (p === q ? 1 : 2), 0);
      return numQ({
        text: `$${N}$ sayısı kaç farklı biçimde iki asalın toplamı olarak yazılır? ($p \\le q$; $3 + 7$ ile $7 + 3$ aynı sayılır.)`,
        ans: k,
        wrong: [ordered === k ? k + 2 : ordered, k + 1, k - 1, primesUpTo(N / 2).length],
        sol: [`$p \\le ${N / 2}$ olan asalları dene.`, `Uyanlar: ${pairs.map(([p, q]) => `$${p} + ${q}$`).join(', ')}`, `Toplam: $${k}$`],
      });
    },
    // twin primes below a bound
    (r, lv) => {
      const X = lv === 1 ? r.int(4, 10) * 5 : lv === 2 ? r.int(11, 24) * 5 : r.int(25, 40) * 5;
      const twins: [number, number][] = [];
      for (let p = 3; p + 2 <= X; p += 2) if (isPrime(p) && isPrime(p + 2)) twins.push([p, p + 2]);
      const k = twins.length;
      return numQ({
        text: `İki sayısı da en çok $${X}$ olan kaç ikiz asal çifti vardır? ($(3, 5)$ ve $(5, 7)$ iki ayrı çift sayılır.)`,
        ans: k,
        wrong: [k + 1, k - 1, primesUpTo(X).length, 2 * k],
        sol: [
          ...[0, 8].filter((i) => i < k).map((i) => `${i ? 'Devamı' : 'Çiftler'}: ${twins.slice(i, i + 8).map(([a, b]) => `$(${a}, ${b})$`).join(', ')}`),
          `Toplam: $${k}$`,
        ],
      });
    },
  ],
};


// ---------------------------------------------------------------- Collatz sanısı
const WALK27 = collatz(27);

const collatzL: Lesson = {
  id: 'ileri-collatz',
  goal: 'Collatz kuralını uygulayıp adım sayısı ve en büyük değeri hesaplayabilir, sanının neden zor olduğunu ve bilinen kısmi sonuçları açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sayı seç. Çiftse yarıya böl; tekse $3$ ile çarp, $1$ ekle. Sonuçla aynı şeyi yap.\n\n$6 \\to 3 \\to 10 \\to 5 \\to 16 \\to 8 \\to 4 \\to 2 \\to 1$\n\n$1$\'e vardın. Her sayı $1$\'e varır mı?',
    },
    {
      k: 'explain',
      text: 'Kural:\n\n$$n \\to \\begin{cases} n / 2 & n \\text{ çift} \\\\ 3n + 1 & n \\text{ tek} \\end{cases}$$\n\n$27$\'den başla: sayılar $9232$\'ye kadar çıkar, $111$ adım sonra $1$\'e iner. Grafik bu yolculuktur.',
      rule: 'Collatz kuralı: $n$ çiftse $n / 2$, tekse $3n + 1$. Adım sayısı, $1$\'e varana kadar yapılan işlem sayısıdır.',
      viz: {
        t: 'plot',
        x: [0, 112],
        y: [0, 9500],
        segs: WALK27.slice(1).map((v, i) => ({ a: [i, WALK27[i]] as [number, number], b: [i + 1, v] as [number, number], tone: 'acc' as const })),
        pts: [{ x: WALK27.indexOf(9232), y: 9232, label: '9232' }],
        xLabel: 'adım',
        yLabel: 'değer',
      },
    },
    {
      k: 'explain',
      text: '**Collatz sanısı**: hangi pozitif tam sayıdan başlarsan başla, sonunda $1$\'e varırsın.\n\nBilgisayarlar $10^{20}$\'yi aşan bütün başlangıç sayılarını denedi; hepsi $1$\'e vardı. İspat yok.',
      rule: 'Collatz sanısı (ispatlanmadı): her pozitif tam sayı, kural tekrarlanınca sonunda $1$\'e varır.',
    },
    {
      k: 'quiz',
      text: '$6$\'dan başlayınca kaç adımda $1$\'e varılır?',
      options: ['$6$', '$7$', '$9$', '$8$', '$16$'],
      answer: 3,
      why: '$6 \\to 3 \\to 10 \\to 5 \\to 16 \\to 8 \\to 4 \\to 2 \\to 1$: 8 ok, yani 8 adım. $9$, sayıları (adımları değil) saymaktır; $16$ ulaşılan en büyük değerdir.',
    },
    {
      k: 'example',
      text: '$7$\'den başla. Adım sayısını ve ulaşılan en büyük değeri bul.',
      lines: [
        '$7 \\to 22 \\to 11 \\to 34 \\to 17$ (4 adım)',
        '$17 \\to 52 \\to 26 \\to 13 \\to 40$ (8 adım)',
        '$40 \\to 20 \\to 10 \\to 5 \\to 16$ (12 adım)',
        '$16 \\to 8 \\to 4 \\to 2 \\to 1$ (16 adım)',
        'Adım sayısı $16$, en büyük değer $52$.',
      ],
    },
    {
      k: 'input',
      text: '$9$\'dan başlayınca kaç adımda $1$\'e varılır? (İpucu: yol bir yerde $7$\'ye uğrar.)',
      answer: 19,
      hints: ['$9 \\to 28 \\to 14 \\to 7$: 3 adım.', '$7$\'den $1$\'e $16$ adım sürdüğünü örnekte bulduk.'],
      solution: '$9 \\to 28 \\to 14 \\to 7$ (3 adım), sonra $7$\'den $16$ adım. Toplam $3 + 16 = 19$.',
    },
    {
      k: 'example',
      text: 'Kısmi ispat: $4k + 1$ biçimindeki her sayı ($k \\ge 1$), üç adımda kendinden küçük bir sayıya iner.',
      lines: [
        '$n = 4k + 1$ tektir: $3n + 1 = 12k + 4$',
        '$12k + 4$ çift: yarısı $6k + 2$',
        '$6k + 2$ çift: yarısı $3k + 1$',
        '$k \\ge 1$ için $3k + 1 < 4k + 1$: sayı küçüldü.',
        'Çift sayılar da bir adımda küçülür. Zor durum $4k + 3$ biçimindeki sayılardır.',
        'Her sayının kendinden küçüğe indiği ispatlansa, tümevarımla sanı ispatlanırdı.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yol tahmin edilemez: $27$ önce $9232$\'ye çıkar, $28$ ise $18$ adımda biter. Komşu sayıların yolları bambaşka olabilir.\n\n2019\'da Terence Tao "neredeyse bütün" sayıların çok küçük değerlere indiğini ispatladı. "Neredeyse bütün" ile "bütün" arasındaki fark hâlâ açıktır.',
    },
    {
      k: 'quiz',
      text: '$64$\'ten başlayınca kaç adımda $1$\'e varılır?',
      options: ['$64$', '$32$', '$6$', '$7$', '$8$'],
      answer: 2,
      why: '$64 = 2^6$. Her adımda yarıya bölünür: $64 \\to 32 \\to 16 \\to 8 \\to 4 \\to 2 \\to 1$, $6$ adım. $2^k$ her zaman $k$ adımda $1$\'e varır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1937',
      who: 'Lothar Collatz',
      text: 'Alman matematikçi Collatz problemi 1937\'de ortaya attı. Kuralı bir çocuk bile anlar ama yaklaşık 90 yıldır ispat yok.\n\nPaul Erdős\'in bu problem için "matematik böyle sorulara henüz hazır değil" dediği anlatılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Collatz problemi doğrudan bir teknolojide kullanılmaz. Değeri başka yerde:\n\n- Basit kuralların öngörülemez davranış üretebildiğini gösterir; kaos ve dinamik sistemler araştırmasının oyuncağıdır.\n- Programlama derslerinde döngü ve özyineleme alıştırması olarak kullanılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Kural: çiftse $n / 2$, tekse $3n + 1$.\n- Sanı: her sayı $1$\'e varır. Çok büyük sınıra kadar denendi, ispat yok.\n- $4k + 1$ biçimindeki sayılar üç adımda küçülür; zorluk $4k + 3$\'tedir.\n\nKarıştırma: **adım sayısı** (ok sayısı) ile **yoldaki sayı adedi** bir farklıdır.',
    },
  ],
  gens: [
    // number of steps
    (r, lv) => {
      const n = lv === 1 ? r.int(3, 20) : lv === 2 ? r.int(21, 60) : r.int(61, 150);
      const w = collatz(n);
      const s = w.length - 1;
      const odd = w.slice(0, -1).filter((v) => v % 2).length;
      const show = w.slice(0, 6).join(' \\to ');
      return numQ({
        text: `Collatz kuralıyla $${n}$ sayısından başlayınca kaç adımda $1$\'e varılır?`,
        ans: s,
        wrong: [s + 1, s - 1, odd, Math.max(...w) === s ? s + 2 : Math.max(...w)],
        sol: [`Yolun başı: $${show} \\to \\dots$`, `Yolda $${w.length}$ sayı var; aralarındaki ok sayısı $${s}$.`, `Adım sayısı: $${s}$`],
      });
    },
    // the largest value on the way
    (r, lv) => {
      const n = lv === 1 ? r.int(3, 20) : lv === 2 ? r.int(21, 60) : r.int(61, 150);
      const w = collatz(n);
      const mx = Math.max(...w);
      const sorted = [...new Set(w)].sort((a, b) => b - a);
      const firstOdd = w.find((v) => v % 2 === 1 && v !== 1) ?? n;
      return numQ({
        text: `Collatz kuralıyla $${n}$ sayısından başlanıyor. Yolda ulaşılan **en büyük** sayı kaçtır?`,
        ans: mx,
        wrong: [3 * firstOdd + 1, sorted[1] ?? mx + 2, n === mx ? mx + 1 : n, w.length - 1],
        sol: [w.length <= 14 ? `Yol: $${w.join(' \\to ')}$` : `Yolun başı: $${w.slice(0, 10).join(' \\to ')} \\to \\dots$`, `En büyük değer: $${mx}$`],
      });
    },
    // the k-th number on the way
    (r, lv) => {
      let n = 0;
      let w: number[] = [];
      const k = lv === 1 ? 3 : lv === 2 ? r.int(5, 6) : r.int(8, 10);
      do {
        n = lv === 1 ? r.int(3, 30) : lv === 2 ? r.int(10, 60) : r.int(20, 100);
        w = collatz(n);
      } while (w.length <= k + 1);
      const ans = w[k];
      return numQ({
        text: `$${n}$ sayısından başlayıp Collatz kuralını $${k}$ kez uygularsan hangi sayıyı elde edersin?`,
        ans,
        wrong: [w[k - 1], w[k + 1], ans % 2 ? 3 * ans + 1 : ans / 2 === w[k + 1] ? ans * 2 : ans / 2, w[k - 2] ?? ans + 1],
        sol: [`$${w.slice(0, k + 1).join(' \\to ')}$`, `$${k}$. adımın sonucu: $${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Asal sayılar teoremi
const piCount = (x: number) => primesUpTo(Math.floor(x)).length;

const asalSayma: Lesson = {
  id: 'ileri-asal-sayma',
  goal: 'Asal sayma fonksiyonu $\\pi(x)$\'i hesaplayabilir, $\\frac{x}{\\ln x}$ yaklaşımını kullanabilir ve asal sayılar teoreminin ne söylediğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Asallar sonsuzdur. Ama sayılar büyüdükçe seyrekleşir mi?\n\n$1$–$100$ arasında $25$ asal var. $901$–$1000$ arasında yalnız $14$. Ne kadar seyrekleşiyorlar? Bir kural var mı?',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Her yüzlük dilimde asal sayısı',
        data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((h) => ({ label: `${(h - 1) * 100 + 1}–${h * 100}`, value: piCount(h * 100) - piCount((h - 1) * 100) })),
      },
    },
    {
      k: 'explain',
      text: '$x$\'e kadar (dahil) olan asalların sayısına $\\pi(x)$ denir; "pi x" diye okunur. Buradaki $\\pi$, $3,14$ sayısı değildir; bir fonksiyonun adıdır.\n\n$\\pi(10) = 4$: $2, 3, 5, 7$.',
      rule: '$\\pi(x)$: $x$\'ten küçük veya $x$\'e eşit asal sayıların sayısı.',
      viz: {
        t: 'table',
        head: ['$x$', '$10$', '$100$', '$1000$', '$10^6$'],
        rows: [['$\\pi(x)$', '$4$', '$25$', '$168$', '$78\\,498$']],
      },
    },
    {
      k: 'explain',
      text: '**Asal sayılar teoremi**: $x$ büyüdükçe $\\pi(x)$, $\\frac{x}{\\ln x}$\'e oranca yaklaşır ($\\ln$: $e$ tabanlı logaritma):\n\n$$\\frac{\\pi(x)}{x / \\ln x} \\to 1$$\n\nYani $x$ yakınında yaklaşık her $\\ln x$ sayıdan biri asaldır.',
      rule: 'Asal sayılar teoremi: $\\pi(x) \\approx \\frac{x}{\\ln x}$; oranları $x$ büyüdükçe $1$\'e yaklaşır.',
    },
    {
      k: 'quiz',
      text: '$\\pi(20)$ kaçtır?',
      options: ['$7$', '$9$', '$8$', '$10$', '$6$'],
      answer: 2,
      why: '$20$\'ye kadar asallar: $2, 3, 5, 7, 11, 13, 17, 19$. Sekiz tane. $9$, $1$\'i asal saymaktır; $7$, $2$\'yi unutmaktır.',
    },
    {
      k: 'example',
      text: 'İspat: asallar arasında istediğin kadar uzun boşluk vardır. $n = 5$ için art arda 4 asal olmayan sayı bul.',
      lines: [
        '$5! = 120$. Şu sayılara bak: $122, 123, 124, 125$',
        '$122 = 5! + 2$: $2$ hem $5!$\'i hem $2$\'yi böler, demek ki $122$\'yi böler.',
        '$123 = 5! + 3$: $3$ böler. $124 = 5! + 4$: $4$ böler. $125 = 5! + 5$: $5$ böler.',
        'Genel olarak: $n! + 2, \\; n! + 3, \\dots, n! + n$ sayılarının hiçbiri asal değildir.',
        'Bu, art arda $n - 1$ asal olmayan sayıdır. $n$ istediğin kadar büyük olabilir.',
      ],
    },
    {
      k: 'input',
      text: '$\\pi(30)$ kaçtır?',
      answer: 10,
      hints: ['$\\pi(20) = 8$ olduğunu biliyorsun.', '$21$ ile $30$ arasındaki asallar hangileri?'],
      solution: '$20$\'ye kadar $8$ asal var. $21$–$30$ arasında $23$ ve $29$ asaldır. $\\pi(30) = 10$.',
    },
    {
      k: 'explain',
      text: 'Grafikte basamaklı çizgi $\\pi(x)$, düzgün eğri $\\frac{x}{\\ln x}$. Eğri biraz altta kalır ama yönü aynıdır.\n\n$x = 10^6$\'da $\\pi(x) = 78\\,498$, $\\frac{x}{\\ln x} \\approx 72\\,382$. Oran $\\approx 1,08$; $x$ büyüdükçe $1$\'e iner.',
      viz: {
        t: 'plot',
        x: [0, 100],
        y: [0, 28],
        fns: [
          { f: (x) => piCount(x), label: 'π(x)', tone: 'acc' },
          { f: (x) => x / Math.log(x), label: 'x / ln x', tone: 'info', dash: true, from: 3, to: 100 },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Teorem oranın $1$\'e gittiğini söyler, farkın $0$\'a gittiğini değil. $\\pi(x) - \\frac{x}{\\ln x}$ farkı büyüyebilir; yalnız $\\pi(x)$\'e göre küçük kalır.\n\nFarkın ne kadar büyüyebileceği sorusu, Riemann hipoteziyle bağlantılıdır.',
    },
    {
      k: 'quiz',
      text: '$\\ln(10^6) \\approx 13,8$. $\\frac{x}{\\ln x}$ yaklaşımıyla $10^6$\'ya kadar yaklaşık kaç asal vardır?',
      options: ['Yaklaşık $13\\,800$', 'Yaklaşık $72\\,000$', 'Yaklaşık $500\\,000$', 'Yaklaşık $138\\,000$', 'Yaklaşık $7\\,200$'],
      answer: 1,
      why: '$\\frac{1\\,000\\,000}{13,8} \\approx 72\\,464$. Gerçek değer $78\\,498$. $500\\,000$, tek sayıların sayısıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1896',
      who: 'Jacques Hadamard ve Charles de la Vallée Poussin',
      text: 'Gauss gençliğinde asal tabloları inceleyip $x$ yakınında asal yoğunluğunun yaklaşık $\\frac{1}{\\ln x}$ olduğunu tahmin etti. Legendre de benzer bir formül önerdi.\n\nİspatı 1896\'da Hadamard ve de la Vallée Poussin birbirinden habersiz yaptı. İkisi de Riemann\'ın zeta fonksiyonunu kullandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Şifreleme için 300 basamaklı bir asal lazım. Rastgele sayı seçip asal mı diye bakarsın. Kaç deneme gerekir?\n\n$\\ln(10^{300}) \\approx 690$: her $690$ sayıdan biri asal. Yalnız tek sayılara bakarsan yaklaşık $345$ denemede bir asal bulursun. Bilgisayar bunu saniyeler içinde yapar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\pi(x)$: $x$\'e kadar asal sayısı.\n- $\\pi(x) \\approx \\frac{x}{\\ln x}$; oran $1$\'e gider (1896).\n- $x$ yakınında yaklaşık her $\\ln x$ sayıdan biri asaldır.\n\nKarıştırma: $\\pi(x)$ bir **fonksiyon**; $\\pi \\approx 3,14$ bir **sayı**.',
    },
  ],
  gens: [
    // π(x)
    (r, lv) => {
      const x = lv === 1 ? r.int(10, 30) : lv === 2 ? r.int(31, 100) : r.int(101, 200);
      const ps = primesUpTo(x);
      const k = ps.length;
      return numQ({
        text: `$\\pi(${x})$ kaçtır? ($${x}$ ve daha küçük asalların sayısı)`,
        ans: k,
        wrong: [k + 1, k - 1, Math.round(x / Math.log(x)) === k ? k + 2 : Math.round(x / Math.log(x)), Math.floor(x / 2)],
        sol: [ps.length <= 15 ? `Asallar: $${ps.join(', ')}$` : `Asallar: $${ps.slice(0, 12).join(', ')}, \\dots, ${ps.slice(-2).join(', ')}$`, `$\\pi(${x}) = ${k}$`],
      });
    },
    // primes in an interval
    (r, lv) => {
      const a = lv === 1 ? r.int(1, 40) : lv === 2 ? r.int(50, 180) : r.int(200, 380);
      const b = a + (lv === 1 ? r.int(10, 20) : lv === 2 ? 20 : 30);
      const ps = primesUpTo(b).filter((p) => p >= a);
      const k = ps.length;
      let odd = 0;
      for (let i = a; i <= b; i++) if (i % 2) odd++;
      return numQ({
        text: `$${a}$ ile $${b}$ arasında (ikisi dahil) kaç asal sayı vardır?`,
        ans: k,
        wrong: [k + 1, k - 1, odd, piCount(b)],
        sol: [k ? `Asallar: $${ps.join(', ')}$` : 'Aralıkta asal yok.', `Sayı: $${k}$`, `Denetim: $\\pi(${b}) - \\pi(${a - 1}) = ${piCount(b)} - ${piCount(a - 1)} = ${k}$`],
      });
    },
    // density 1 / ln x with ln 10 ≈ 2,3
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 30);
        const ans = 2.3 * k;
        return numQ({
          text: `$\\ln 10 \\approx 2,3$ al. $10^{${k}}$ yakınındaki sayılardan yaklaşık kaçta biri asaldır?`,
          ans,
          wrong: [k, 2.3, 4.6 * k, 1.15 * k],
          sol: [`Asal yoğunluğu yaklaşık $\\frac{1}{\\ln x}$`, `$\\ln 10^{${k}} = ${k} \\cdot \\ln 10 \\approx ${k} \\cdot 2,3 = ${tex(ans)}$`, `Yaklaşık her $${tex(ans)}$ sayıdan biri asaldır.`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 20);
        const m = r.int(2, 30);
        const L = 23 * k * m;
        const ans = 10 * m;
        return numQ({
          text: `$\\ln 10 \\approx 2,3$ al. $10^{${k}}$ yakınında, uzunluğu $${tex(L)}$ olan bir aralıkta yaklaşık kaç asal beklenir?`,
          ans,
          wrong: [m, 100 * m, (L / k) === ans ? ans + 10 : L / k, 20 * m],
          sol: [`$\\ln 10^{${k}} \\approx ${tex(2.3 * k)}$`, `Beklenen asal sayısı: $\\frac{${tex(L)}}{${tex(2.3 * k)}} = ${ans}$`],
        });
      }
      const a = r.int(2, 9);
      const t = r.int(2, 8);
      const b = a * t;
      return numQ({
        text: `Asal sayılar $10^{${a}}$ yakınında, $10^{${b}}$ yakınındakine göre yaklaşık kaç kat daha sıktır?`,
        ans: t,
        wrong: [b - a, t * t, t + 1, b],
        sol: ['Yoğunluk yaklaşık $\\frac{1}{\\ln x}$.', `$\\ln 10^{${b}} \\div \\ln 10^{${a}} = \\frac{${b}}{${a}} = ${t}$`, `$10^{${a}}$ yakınında $${t}$ kat daha sık.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Riemann hipotezi
// imaginary parts of the first nontrivial zeros (rounded)
const ZEROS = [14.13, 21.02, 25.01, 30.42, 32.94];

const riemann: Lesson = {
  id: 'ileri-riemann',
  goal: 'Zeta fonksiyonunun asallarla bağını gösterebilir, aşikâr ve aşikâr olmayan sıfırları ayırabilir ve Riemann hipotezinin ne iddia ettiğini doğru ifade edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Asal sayılar teoremi $\\pi(x) \\approx \\frac{x}{\\ln x}$ der. Ama bu yaklaşım ne kadar hatalı? Hata hangi hızla büyüyor?\n\n1859\'da Riemann bu sorunun anahtarının bir fonksiyonun **sıfırlarında** (değerini $0$ yapan girdilerde) saklı olduğunu gösterdi.',
    },
    {
      k: 'explain',
      text: '**Zeta fonksiyonu**: $s > 1$ için\n\n$$\\zeta(s) = 1 + \\frac{1}{2^s} + \\frac{1}{3^s} + \\frac{1}{4^s} + \\dots$$\n\n$\\zeta$ "zeta" diye okunur. Basel problemini hatırla: $\\zeta(2) = \\frac{\\pi^2}{6}$. $s \\le 1$ için bu toplam sonsuza gider.',
      rule: 'Zeta fonksiyonu: $\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s}$ ($s > 1$).',
    },
    {
      k: 'quiz',
      text: '$\\zeta(2) = 1 + \\frac{1}{4} + \\frac{1}{9} + \\dots$ toplamı kaçtır?',
      options: ['$\\frac{\\pi^2}{6} \\approx 1,645$', '$2$', 'Sonsuz', '$\\frac{\\pi}{4}$', '$e$'],
      answer: 0,
      why: 'Euler 1734\'te $\\zeta(2) = \\frac{\\pi^2}{6} \\approx 1,645$ olduğunu buldu. Toplam sonludur; $\\frac{1}{n}$ toplamı ($s = 1$) ise sonsuza gider.',
    },
    {
      k: 'example',
      text: 'İspat fikri (Euler çarpımı): $\\zeta(s) = \\frac{1}{1 - 2^{-s}} \\cdot \\frac{1}{1 - 3^{-s}} \\cdot \\frac{1}{1 - 5^{-s}} \\cdots$ (her asal için bir çarpan).',
      lines: [
        'Geometrik seri: $\\frac{1}{1 - 2^{-s}} = 1 + \\frac{1}{2^s} + \\frac{1}{4^s} + \\frac{1}{8^s} + \\dots$',
        'Aynısı $3$ için: $1 + \\frac{1}{3^s} + \\frac{1}{9^s} + \\dots$',
        'Bütün asalların çarpanlarını çarp. Her terim $\\frac{1}{(2^a 3^b 5^c \\cdots)^s}$ biçimindedir.',
        'Her $n$ asal çarpanlarına **tek** biçimde ayrılır: $\\frac{1}{n^s}$ terimi tam bir kez çıkar.',
        'Çarpım $= \\sum \\frac{1}{n^s} = \\zeta(s)$. Zeta, asalları içinde taşır.',
      ],
    },
    {
      k: 'explain',
      text: 'Toplam formülü yalnız $s > 1$\'de çalışır. Ama zeta, karmaşık sayılara (gerçel kısım ve $i$\'li kısım) tek bir biçimde uzatılabilir.\n\nBenzeri: $1 + x + x^2 + \\dots = \\frac{1}{1 - x}$ yalnız $|x| < 1$\'de doğrudur. Sağ taraf ise $x = 2$\'de de anlamlıdır: $-1$.',
      rule: 'Zeta fonksiyonu, toplamın anlamsız olduğu yerlerde de tek bir biçimde tanımlanabilir (analitik devam).',
    },
    {
      k: 'input',
      text: 'Uzatılmış zeta, $s = -2, -4, -6, \\dots$ noktalarında $0$ olur. Bunlara **aşikâr sıfırlar** denir. Beşinci aşikâr sıfır kaçtır?',
      answer: -10,
      hints: ['Aşikâr sıfırlar negatif çift sayılardır.'],
      solution: '$-2, -4, -6, -8, -10$. Beşincisi $-10$.',
    },
    {
      k: 'explain',
      text: 'Öteki sıfırların hepsi gerçel kısmı $0$ ile $1$ arasındaki şeritte durur. İlki yaklaşık $\\frac{1}{2} + 14,13i$.\n\n**Riemann hipotezi**: aşikâr olmayan bütün sıfırların gerçel kısmı tam $\\frac{1}{2}$\'dir; hepsi kesikli dikey doğru üzerindedir.',
      rule: 'Riemann hipotezi (ispatlanmadı): zetanın aşikâr olmayan bütün sıfırlarının gerçel kısmı $\\frac{1}{2}$\'dir.',
      viz: {
        t: 'plot',
        x: [-11, 3],
        y: [-35, 35],
        vlines: [0.5],
        pts: [
          ...[-2, -4, -6, -8, -10].map((x) => ({ x, y: 0, tone: 'info' as const })),
          ...ZEROS.flatMap((t, i) => [
            { x: 0.5, y: t, tone: 'acc' as const, label: i === 0 ? '½ + 14,13i' : undefined },
            { x: 0.5, y: -t, tone: 'acc' as const },
          ]),
        ],
        xLabel: 'gerçel kısım',
        yLabel: 'sanal kısım',
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Hipotez aşikâr sıfırlarla ilgili değildir; onlar zaten bilinir.\n\nİlk on trilyonlarca aşikâr olmayan sıfırın doğru üzerinde olduğu bilgisayarla denetlendi. Sonsuz çok sıfır var; bu yüzden deneme ispat değildir.',
    },
    {
      k: 'quiz',
      text: 'Riemann hipotezi bugün hangi durumdadır?',
      options: ['1859\'da Riemann ispatladı', 'Bir karşı örnekle çürütüldü', 'Bütün sıfırlar bilgisayarla denetlendi', 'İspatlanmadı; sınanan bütün sıfırlar doğru üzerinde', 'Yalnız aşikâr sıfırlar için doğru'],
      answer: 3,
      why: 'Hipotez açık bir Milenyum problemidir. Sıfırlar sonsuz çok olduğu için bilgisayar hepsini denetleyemez; denetlenen trilyonlarca sıfırın hepsi doğru üzerinde çıktı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1859',
      who: 'Bernhard Riemann',
      text: 'Riemann sayılar kuramı üzerine tek makalesini 1859\'da yayımladı. Hipotezi bu makalede, ispatlayamadığını belirterek yazdı.\n\nHilbert onu 1900\'de ünlü problem listesine koydu. Clay Enstitüsü 2000\'de Milenyum problemleri arasına aldı: ödülü 1 milyon dolar.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Hipotez doğruysa $\\pi(x)$\'in hatası yaklaşık $\\sqrt{x}$ kadar küçük kalır. Asal arayan algoritmaların hız hesapları buna dayanır.\n- Fizikçiler sıfırlar arasındaki boşlukların, ağır atom çekirdeklerinin enerji düzeyleri arasındaki boşluklara benzediğini fark etti.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\zeta(s) = \\sum \\frac{1}{n^s}$; Euler çarpımı onu asallara bağlar.\n- Aşikâr sıfırlar: $-2, -4, -6, \\dots$\n- Hipotez: öteki bütün sıfırların gerçel kısmı $\\frac{1}{2}$. İspatlanmadı.\n\nKarıştırma: **kritik şerit** (gerçel kısım $0$–$1$ arası) bilinir; **kritik doğru** (tam $\\frac{1}{2}$) iddiadır.',
    },
  ],
  gens: [
    // partial sums of ζ(s)
    (r, lv) => {
      const s = lv === 1 ? 2 : r.int(2, 3);
      const n = lv === 1 ? r.int(2, 3) : lv === 2 ? r.int(2, 4) : r.int(4, 5);
      const add = (a: [number, number], b: [number, number]): [number, number] => [a[0] * b[1] + b[0] * a[1], a[1] * b[1]];
      let sum: [number, number] = [0, 1];
      for (let k = 1; k <= n; k++) sum = add(sum, [1, k ** s]);
      const next = add(sum, [1, (n + 1) ** s]);
      const noOne = add(sum, [-1, 1]);
      let harm: [number, number] = [0, 1];
      for (let k = 1; k <= n; k++) harm = add(harm, [1, k * s]);
      return fracQ({
        text: `$\\zeta(${s})$ toplamının ilk $${n}$ terimini topla: $${Array.from({ length: n }, (_, i) => (i === 0 ? '1' : `\\frac{1}{${i + 1}^${s}}`)).join(' + ')}$`,
        ans: sum,
        wrong: [next, noOne, harm, [sum[1], sum[0]]],
        sol: [`Terimler: $${Array.from({ length: n }, (_, i) => fr(1, (i + 1) ** s)).join(', ')}$`, `Ortak paydayla topla: $${fr(sum[0], sum[1])}$`],
      });
    },
    // one factor of the Euler product
    (r, lv) => {
      if (lv === 3) {
        const [p, q] = r.pick([
          [2, 3],
          [2, 5],
          [3, 5],
          [2, 7],
        ]);
        const s = r.int(1, 2);
        const A = p ** s;
        const B = q ** s;
        const num = A * B;
        const den = (A - 1) * (B - 1);
        return fracQ({
          text: `Euler çarpımının ilk iki çarpanı: $\\frac{1}{1 - ${p}^{-${s}}} \\cdot \\frac{1}{1 - ${q}^{-${s}}}$ kaçtır?`,
          ans: [num, den],
          wrong: [
            [den, num],
            [A + B, A + B - 2],
            [(A + 1) * (B + 1), A * B],
            [num, den + 1],
          ],
          sol: [`$\\frac{1}{1 - ${p}^{-${s}}} = \\frac{${A}}{${A - 1}}$`, `$\\frac{1}{1 - ${q}^{-${s}}} = \\frac{${B}}{${B - 1}}$`, `Çarpım: $\\frac{${num}}{${den}} = ${fr(num, den)}$`],
        });
      }
      const p = r.pick([2, 3, 5, 7, 11]);
      const s = lv === 1 ? 1 : r.int(2, 3);
      const P = p ** s;
      return fracQ({
        text: `Euler çarpımında $${p}$ asalının çarpanı $\\frac{1}{1 - ${p}^{-${s}}}$ kaçtır?`,
        ans: [P, P - 1],
        wrong: [
          [P - 1, P],
          [P + 1, P],
          [P, P + 1],
          [1, P - 1],
        ],
        sol: [`$${p}^{-${s}} = \\frac{1}{${P}}$`, `$1 - \\frac{1}{${P}} = \\frac{${P - 1}}{${P}}$`, `Tersi: $${fr(P, P - 1)}$`],
      });
    },
    // zeros
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(1, 15);
        return numQ({
          text: `Zeta fonksiyonunun aşikâr sıfırları $-2, -4, -6, \\dots$ Sıfıra en yakından başlayarak $${k}$. aşikâr sıfır kaçtır?`,
          ans: -2 * k,
          wrong: [-k, 2 * k, -2 * k - 2, -2 * k + 2 === 0 ? -1 : -2 * k + 2],
          positive: false,
          sol: [`$k$. aşikâr sıfır $-2k$\'dir.`, `$-2 \\cdot ${k} = ${-2 * k}$`],
        });
      }
      if (lv === 2) {
        const sigma = r.pick([0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9]);
        const t = r.int(20, 99);
        return numQ({
          text: `Sıfırlar simetriktir: $\\sigma + ti$ bir sıfırsa $(1 - \\sigma) + ti$ de sıfırdır. Hipotez yanlış olsaydı ve $${tex(sigma)} + ${t}i$ bir sıfır olsaydı, eşinin gerçel kısmı kaç olurdu?`,
          ans: Math.round((1 - sigma) * 10) / 10,
          wrong: [sigma, 0.5, Math.round(Math.abs(sigma - 0.5) * 10) / 10, 1 + sigma],
          sol: [`Eşin gerçel kısmı $1 - \\sigma$`, `$1 - ${tex(sigma)} = ${tex(Math.round((1 - sigma) * 10) / 10)}$`, 'İki sıfır da doğru dışında kalırdı; hipotez ancak $\\sigma = \\frac{1}{2}$ ise iki eşi aynı doğruya koyar.'],
        });
      }
      const a = r.int(5, 60);
      const ans = Math.floor(a / 2);
      return numQ({
        text: `$-${a}$ ile $0$ arasında (ikisi dahil) zetanın kaç aşikâr sıfırı vardır?`,
        ans,
        wrong: [a, ans + 1, ans - 1, a % 2 ? Math.ceil(a / 2) + 1 : a - 1],
        sol: ['Aşikâr sıfırlar: $-2, -4, -6, \\dots$ ($0$ sıfır değildir).', `$-${a}$ ile $0$ arasındaki negatif çift sayıların adedi: $\\lfloor ${a} / 2 \\rfloor = ${ans}$`],
      });
    },
  ],
};


// ---------------------------------------------------------------- P ve NP
const runTime = (n: number) => {
  const secs = 2 ** n / 1e9;
  if (secs < 1) return '1 saniyeden az';
  if (secs < 31557600) return `yaklaşık ${tr(Math.round(secs))} saniye`;
  return `yaklaşık ${tr(Math.round(secs / 31557600))} yıl`;
};

const pnp: Lesson = {
  id: 'ileri-p-np',
  goal: 'P ve NP sınıflarını ayırt edebilir, bir çözümü denetlemenin bulmaktan neden kolay olabileceğini gösterebilir ve P = NP sorusunun şifrelemeye etkisini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Arkadaşın dolu bir sudoku getiriyor: "Çözdüm." Doğru mu? Satırlara, sütunlara, kutulara bakarsın; birkaç dakikada denetlersin.\n\nAma boş sudokuyu çözmek saatler sürebilir. Denetlemesi kolay olan her problemi çözmek de kolay mıdır?',
    },
    {
      k: 'explain',
      text: 'Girdinin büyüklüğü $n$ olsun. Adım sayısı $n^2$, $n^3$ gibi bir **polinomla** sınırlı olan algoritmalara hızlı deriz.\n\nHızlı bir algoritmayla **çözülebilen** problemlerin sınıfına **P** denir. Sıralama ve en kısa yol P\'dedir.',
      rule: 'P: polinom zamanda (adım sayısı $n^k$ ile sınırlı) çözülebilen problemler.',
    },
    {
      k: 'explain',
      text: 'Önerilen bir çözümü hızlıca **denetleyebildiğimiz** problemlerin sınıfına **NP** denir. Sudoku ve çarpanlara ayırma NP\'dedir.\n\nÇözebiliyorsan denetleyebilirsin: P, NP\'nin içindedir. Soru: **P = NP mi?**',
      rule: 'NP: önerilen bir çözümün polinom zamanda denetlenebildiği problemler. $P \\subseteq NP$; $P = NP$ olup olmadığı bilinmiyor.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], Q: [-0.9, -0.4] },
        circles: [{ c: 'O', r: 3, fill: 'info' }, { c: 'Q', r: 1.5, fill: 'ok' }],
        texts: [
          { at: [-0.9, -0.4], s: 'P' },
          { at: [1.4, 1.4], s: 'NP' },
        ],
        hide: ['O', 'Q'],
        note: 'Bugün bilinen: P, NP\'nin içinde. İkisi aynı mı, bilinmiyor.',
      },
    },
    {
      k: 'quiz',
      text: '$391$ sayısının çarpanları istenince biri "$17 \\cdot 23$" diyor. Hangisi doğrudur?',
      options: ['Denetlemek de bulmak kadar zordur', 'Denetlemek bir çarpma işlemidir; bulmak için bölenleri denemek gerekir', 'Bu problem NP\'de değildir', 'Denetlemek imkânsızdır', '$391$ asal olduğu için soru yanlış'],
      answer: 1,
      why: '$17 \\cdot 23 = 391$: tek bir çarpmayla denetlenir. Bulmak için $2, 3, 4, \\dots$ diye denemek gerekir. Bu fark, NP\'nin tanımındaki farktır.',
    },
    {
      k: 'example',
      text: 'İspat: çarpanlara ayırma (karar sürümü) NP\'dedir. $d$ basamaklı bir $N$ ve önerilen $p$, $q$ verilsin.',
      lines: [
        'Denetim: $p \\cdot q$ çarpımını hesapla. Okul yöntemiyle yaklaşık $d^2$ basamak işlemi.',
        'Sonucu $N$ ile karşılaştır: $d$ işlem.',
        'Toplam $d^2 + d$: bir polinom. Denetim hızlıdır, yani problem NP\'dedir.',
        'Bulma (deneme bölmesi): $\\sqrt{N}$\'e kadar bölen dene. $\\sqrt{N} \\approx 10^{d/2}$',
        '$10^{d/2}$, $d$\'nin hiçbir polinomuyla sınırlı değildir. Bu yöntem P\'de değildir.',
        'Daha hızlı bir yöntem var mı? Bilinmiyor.',
      ],
    },
    {
      k: 'input',
      text: 'Deneme bölmesiyle $391$\'in bir çarpanını arıyorsun: $2, 3, 4, 5, \\dots$ sırayla bölüyorsun. $17$\'yi bulana kadar (o dahil) kaç bölme yaparsın?',
      answer: 16,
      hints: ['$2$\'den $17$\'ye kadar kaç sayı var?'],
      solution: '$2, 3, \\dots, 17$: $17 - 2 + 1 = 16$ bölme. Denetim ise tek çarpma: $17 \\cdot 23 = 391$.',
    },
    {
      k: 'explain',
      text: '1971\'de Cook şunu gösterdi: bazı NP problemleri "en zor"dur. Biri hızlı çözülürse **bütün** NP problemleri hızlı çözülür. Bunlara **NP-tam** denir.\n\nÖrnekler: büyük sudokular, harita boyama (3 renk), gezgin satıcı problemi (karar sürümü).',
      rule: 'NP-tam bir problem için hızlı algoritma bulunursa $P = NP$ olur.',
    },
    {
      k: 'explain',
      text: 'Neden polinom ile üstel arasındaki fark bu kadar önemli? Bilgisayarın saniyede $10^9$ işlem yaptığını düşün. Sürgüyle $n$\'yi büyüt.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 10, max: 80, step: 10, value: 30 },
        view: (n) => ({
          t: 'table',
          head: ['$n$', '$n^3$', '$2^n$'],
          rows: [[`$${n}$`, `$${tex(n ** 3)}$`, n <= 40 ? `$${tex(2 ** n)}$` : `$\\approx ${tex(Math.round((2 ** n / 10 ** Math.floor(Math.log10(2 ** n))) * 100) / 100)} \\cdot 10^{${Math.floor(Math.log10(2 ** n))}}$`]],
        }),
        caption: (n) => `$2^{${n}}$ işlem: ${runTime(n)}. $${n}^3$ işlem: 1 saniyeden az.`,
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'NP, "polinom olmayan" demek değildir. Ad, İngilizce *nondeterministic polynomial* sözünden gelir.\n\nÇarpanlara ayırmanın NP-tam olduğu da bilinmiyor. Zor görünür ama "en zorlardan" olduğu gösterilmedi.',
    },
    {
      k: 'quiz',
      text: 'Biri $P = NP$ olduğunu, pratikte hızlı çalışan bir algoritmayla ispatlasaydı ne olurdu?',
      options: ['Hiçbir şey değişmezdi', 'Yalnız sudoku kolaylaşırdı', 'Bilgisayarlar yavaşlardı', 'Asal sayıların sonsuz olmadığı anlaşılırdı', 'Çarpanlara ayırmaya dayanan şifreler kırılabilirdi'],
      answer: 4,
      why: 'Çarpanlara ayırma NP\'de. $P = NP$ ise hızlı bir yöntem vardır ve RSA gibi şifreler çözülebilir. Etki tüm NP problemlerine yayılırdı, yalnız sudokuya değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1971',
      who: 'Stephen Cook ve Leonid Levin',
      text: 'Cook 1971\'de NP-tamlığı tanımladı ve ilk NP-tam problemi gösterdi. Levin aynı fikre Sovyetler Birliği\'nde bağımsız olarak vardı.\n\nClay Enstitüsü 2000\'de "P = NP mi?" sorusunu Milenyum problemleri arasına aldı. Henüz çözülmedi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İnternet bankacılığı, bazı problemlerin çözmesinin zor, denetlemesinin kolay olmasına güvenir.\n- Kargo şirketlerinin rota planı ve okulların ders programı NP-tam problemlere dayanır; bu yüzden "yeterince iyi" yaklaşık çözümler kullanılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- P: hızlı çözülebilen; NP: çözümü hızlı denetlenebilen problemler.\n- $P \\subseteq NP$. $P = NP$ mi? Bilinmiyor (Milenyum problemi).\n- NP-tam: biri hızlı çözülürse hepsi çözülür.\n\nKarıştırma: **denetlemek** ile **çözmek** farklı işlerdir.',
    },
  ],
  gens: [
    // trial division counts
    (r, lv) => {
      const ps = primesUpTo(lv === 1 ? 13 : lv === 2 ? 31 : 97).filter((p) => p >= (lv === 1 ? 3 : lv === 2 ? 11 : 31));
      const p = r.pick(ps);
      const q = r.pick(primesUpTo(p * (lv === 1 ? 4 : 3)).filter((x) => x > p));
      const N = p * q;
      return numQ({
        text: `$${tex(N)}$ iki asalın çarpımı. Deneme bölmesiyle $2, 3, 4, 5, \\dots$ sırayla bölüyorsun. İlk çarpanı bulana kadar (o dahil) kaç bölme yaparsın?`,
        ans: p - 1,
        wrong: [p, q - 1, Math.floor(Math.sqrt(N)) - 1 === p - 1 ? q : Math.floor(Math.sqrt(N)) - 1, primesUpTo(p).length],
        sol: [`En küçük çarpan $${p}$: $${tex(N)} = ${p} \\cdot ${q}$`, `Denenen sayılar $2, 3, \\dots, ${p}$: $${p} - 2 + 1 = ${p - 1}$ bölme.`, `Denetim ise tek çarpma: $${p} \\cdot ${q} = ${tex(N)}$`],
      });
    },
    // where 2^n overtakes n^k
    (r, lv) => {
      const k = lv === 1 ? r.int(2, 3) : lv === 2 ? r.int(4, 5) : r.int(6, 8);
      let last = 0;
      for (let m = 2; m < 300; m++) if (2 ** m <= m ** k) last = m;
      const ans = last + 1;
      return numQ({
        text: `$2^n$ (üstel) ile $n^{${k}}$ (polinom) yarışıyor. $n \\ge 2$ için hangi en küçük $n$\'den başlayarak **her zaman** $2^n > n^{${k}}$ olur?`,
        ans,
        wrong: [ans - 1, ans + 1, k, 2 * k, k * k],
        sol: [`$n = ${last}$: $2^{${last}} = ${tex(2 ** last)}$ ve $${last}^{${k}} = ${tex(last ** k)}$; üstel henüz geride.`, `$n = ${ans}$: $2^{${ans}} = ${tex(2 ** ans)} > ${tex(ans ** k)} = ${ans}^{${k}}$`, 'Bundan sonra $2^n$ her adımda 2 katına çıkar; $n^k$ daha yavaş büyür.'],
      });
    },
    // subset sum: checking is easy
    (r, lv) => {
      const size = lv + 3;
      const nums: number[] = [];
      while (nums.length < size) {
        const v = r.int(2, lv === 3 ? 60 : 30);
        if (!nums.includes(v)) nums.push(v);
      }
      const subsets: number[][] = [];
      for (let mask = 1; mask < 1 << size; mask++) subsets.push(nums.filter((_, i) => mask & (1 << i)));
      const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
      const pick = r.pick(subsets.filter((a) => a.length >= 2 && a.length <= size - 1));
      const T = sum(pick);
      const others = r.shuffle(subsets.filter((a) => a.length >= 2 && sum(a) !== T)).sort((a, b) => Math.abs(sum(a) - T) - Math.abs(sum(b) - T));
      const fmt = (a: number[]) => `$\\{${a.join(', ')}\\}$`;
      const wrong: string[] = [];
      for (const a of others) {
        const f = fmt(a);
        if (!wrong.includes(f)) wrong.push(f);
        if (wrong.length === 4) break;
      }
      return mcq({
        text: `Liste: $${nums.join(', ')}$. Toplamı $${T}$ olan bir alt küme aranıyor. Hangisi doğru bir çözümdür? (Her şıkkı denetlemek bir toplama işlemidir.)`,
        right: fmt(pick),
        wrong,
        sol: [`$${pick.join(' + ')} = ${T}$`, `Öteki şıklar toplanınca $${T}$ etmez. Denetim hızlı; ama $${size}$ sayının $2^{${size}} - 1 = ${(1 << size) - 1}$ boş olmayan alt kümesi var.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Gödel
const godelNum = (seq: number[]) => seq.reduce((s, e, i) => s * PRIME_FIRST[i] ** e, 1);
const powTex = (seq: number[]) => seq.map((e, i) => `${PRIME_FIRST[i]}^{${e}}`).join(' \\cdot ');

const godel: Lesson = {
  id: 'ileri-godel',
  goal: 'Hilbert\'in programını, Gödel\'in eksiklik teoremini ve Turing\'in durma problemini doğru ifade edebilir, Gödel numaralamasını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Şu cümleye bak: "Bu cümle yanlıştır."\n\nDoğruysa, söylediği gibi yanlıştır. Yanlışsa, söylediği yanlıştır, yani doğrudur. İkisi de olmuyor. Matematik böyle bir tuzağa düşebilir mi?',
    },
    {
      k: 'explain',
      text: 'Hilbert 1920\'lerde şunu istedi: bütün matematik sonlu sayıda aksiyomdan türetilsin. Sistem\n\n- **çelişkisiz** olsun: hem bir önerme hem değili ispatlanamasın,\n- **tam** olsun: her doğru önerme ispatlanabilsin.\n\nBu plana **Hilbert\'in programı** denir.',
      rule: 'Çelişkisiz sistem: bir önerme ve değili birlikte ispatlanamaz. Tam sistem: her doğru önerme ispatlanabilir.',
    },
    {
      k: 'explain',
      text: '**Gödel\'in eksiklik teoremi** (1931): doğal sayılarla aritmetik yapabilecek kadar güçlü ve çelişkisiz her sistemde, doğru olduğu hâlde o sistemde **ispatlanamayan** önermeler vardır.\n\nYani böyle bir sistem hem çelişkisiz hem tam olamaz.',
      rule: 'Gödel (1931): aritmetiği içeren çelişkisiz her aksiyom sisteminde, sistemin içinde ispatlanamayan doğru önermeler vardır.',
    },
    {
      k: 'quiz',
      text: 'Gödel\'in eksiklik teoremi ne söyler?',
      options: ['Matematik çelişkilidir', 'Her doğru önerme bir gün ispatlanır', 'Aritmetiği içeren çelişkisiz bir sistemde ispatlanamayan doğrular vardır', 'Hiçbir şey ispatlanamaz', 'Yalnız geometri eksiktir'],
      answer: 2,
      why: 'Teorem bir sınır koyar: sistem çelişkisizse bazı doğrular onun içinde ispatlanamaz. Matematiğin çelişkili olduğunu ya da hiçbir şeyin ispatlanamayacağını söylemez.',
    },
    {
      k: 'example',
      text: 'Gödel\'in ilk fikri: her formüle bir sayı ver. Sembollere kod koy, sonra kodları asal kuvvetlerine yaz. $(1, 2, 3)$ kod dizisi:',
      lines: [
        'Sırayla ilk asallar: $2, 3, 5$',
        'Kodları üs yap: $2^1 \\cdot 3^2 \\cdot 5^3$',
        'Hesapla: $2 \\cdot 9 \\cdot 125 = 2250$',
        'Geri çözmek için $2250$\'yi asal çarpanlarına ayır. Ayrılış tek olduğu için dizi geri gelir.',
        'Böylece "formül", "ispat" gibi kavramlar sayılar hakkında önermelere dönüşür.',
      ],
    },
    {
      k: 'input',
      text: '$(3, 1, 2)$ kod dizisinin Gödel sayısı $2^3 \\cdot 3^1 \\cdot 5^2$ kaçtır?',
      answer: 600,
      hints: ['$2^3 = 8$, $5^2 = 25$'],
      solution: '$8 \\cdot 3 \\cdot 25 = 600$',
    },
    {
      k: 'example',
      text: 'İspat taslağı: Gödel numaralamasıyla şu cümle kurulabilir: $G$ = "$G$ bu sistemde ispatlanamaz." Sistem çelişkisiz olsun.',
      lines: [
        '$G$ ispatlanabilseydi: sistem, "$G$ ispatlanamaz" önermesini ispatlamış olurdu.',
        'Ama $G$ ispatlandığı için bu önerme yanlış olurdu. Sistem yanlış bir şey ispatlamış olurdu.',
        'Gödel bunun bir çelişki doğurduğunu gösterdi. Demek ki $G$ ispatlanamaz.',
        '$G$ ispatlanamıyorsa, $G$\'nin söylediği doğrudur.',
        'Sonuç: $G$ doğru ama sistemde ispatlanamaz.',
        'Fark: "Bu cümle yanlıştır" paradoks üretir; $G$ ise "doğru" değil "ispatlanabilir" sözcüğünü kullanır.',
      ],
    },
    {
      k: 'explain',
      text: '1936\'da Turing benzer bir sınırı bilgisayarlar için buldu: **durma problemi**. Her program ve girdi için "bu program bir gün durur mu, sonsuza kadar mı çalışır?" sorusunu doğru yanıtlayan bir program **yoktur**.\n\nİspatı da kendi hakkında konuşan bir program kurmaya dayanır.',
      rule: 'Durma problemi (Turing, 1936): her program için durup durmayacağını bilen genel bir algoritma yoktur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Gödel "matematik güvenilmez" demedi. İspatlanan teoremler yine kesindir.\n\nİspatlanamazlık sisteme göredir: $G$\'yi yeni aksiyom olarak eklersen yeni sistemde yeni bir $G\'$ çıkar. Aritmetiği içermeyen bazı sistemler (örneğin Tarski\'nin temel geometri sistemi) ise tamdır.',
    },
    {
      k: 'quiz',
      text: 'Bir şirket "her programın sonsuz döngüye girip girmediğini her zaman doğru bulan" bir yazılım sattığını söylüyor. Ne dersin?',
      options: ['Böyle bir genel program olamaz; Turing ispatladı', 'Yeterince hızlı bilgisayarla mümkündür', 'Yalnız kısa programlar için olamaz', 'Gödel bunun mümkün olduğunu gösterdi', 'Yapay zekâ ile mümkündür'],
      answer: 0,
      why: 'Durma problemi hız sorunu değil, imkânsızlık sonucudur. Belirli programlar için yanıt bulunabilir; ama her programa doğru yanıt veren genel bir algoritma yoktur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1931',
      who: 'Kurt Gödel',
      text: 'Hilbert 1900\'de Paris\'te 23 problemlik listesini sundu; ikincisi aritmetiğin çelişkisizliğinin ispatıydı. 1930\'da "Bilmeliyiz, bileceğiz" dedi.\n\nViyana\'da 25 yaşındaki Gödel, 1931\'de bu umudun tam gerçekleşemeyeceğini ispatladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Hiçbir virüs tarayıcı her zararlı programı kesin olarak tanıyamaz; durma problemi bunu imkânsız kılar. Tarayıcılar bu yüzden tahmin kullanır.\n- Lean ve Coq gibi ispat denetleyicileri, ispatları bilgisayarla satır satır denetler; Gödel numaralamasının fikri onların temelindedir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Hilbert: çelişkisiz ve tam bir sistem istedi.\n- Gödel (1931): aritmetiği içeren çelişkisiz sistemde ispatlanamayan doğrular vardır.\n- Turing (1936): durma problemini çözen genel algoritma yoktur.\n\nKarıştırma: **doğru** ile **ispatlanabilir** aynı şey değildir.',
    },
  ],
  gens: [
    // encode a sequence
    (r, lv) => {
      const len = lv + 1;
      const hi = lv === 1 ? 5 : lv === 2 ? 3 : 2;
      const seq = Array.from({ length: len }, () => r.int(1, hi));
      const g = godelNum(seq);
      const rev = godelNum([...seq].reverse());
      const mult = seq.reduce((s, e, i) => s * PRIME_FIRST[i] * e, 1);
      const plus = godelNum(seq.map((e) => e + 1));
      return numQ({
        text: `$(${seq.join(', ')})$ kod dizisinin Gödel sayısı kaçtır? (İlk asalları sırayla dizideki sayılar kadar kuvvete yükselt ve çarp.)`,
        ans: g,
        wrong: [rev === g ? g * 2 : rev, mult, plus, seq.reduce((s, e, i) => s + PRIME_FIRST[i] ** e, 0)],
        sol: [`$${powTex(seq)}$`, `$= ${seq.map((e, i) => PRIME_FIRST[i] ** e).join(' \\cdot ')} = ${tex(g)}$`],
      });
    },
    // decode
    (r, lv) => {
      const len = lv + 1;
      const hi = lv === 1 ? 5 : lv === 2 ? 4 : 2;
      const seq = Array.from({ length: len }, () => r.int(1, hi));
      const g = godelNum(seq);
      const j = r.int(0, len - 1);
      const other = seq.find((e, i) => i !== j && e !== seq[j]);
      return numQ({
        text: `Bir kod dizisinin Gödel sayısı $${tex(g)}$. Dizide $${len}$ terim var. Dizinin $${j + 1}$. terimi kaçtır?`,
        ans: seq[j],
        wrong: [other ?? seq[j] + 2, PRIME_FIRST[j], seq[j] + 1, PRIME_FIRST[j] ** seq[j]],
        sol: [`Asal çarpanlarına ayır: $${tex(g)} = ${powTex(seq)}$`, `$${j + 1}$. asal $${PRIME_FIRST[j]}$; üssü $${seq[j]}$.`],
      });
    },
    // the diagonal argument
    (r, lv) => {
      const n = lv + 2;
      const rows = Array.from({ length: n }, () => Array.from({ length: n }, () => (r.bool() ? 1 : 0)));
      const diag = rows.map((row, i) => row[i]);
      const flip = diag.map((b) => 1 - b);
      const s = (a: number[]) => `$${a.join('')}$`;
      const right = s(flip);
      const cands = [
        s(diag),
        s(rows.map((row, i) => 1 - row[n - 1 - i])),
        s(rows[0].map((b) => 1 - b)),
        s(rows[n - 1]),
        s(flip.map((b, i) => (i === n - 1 ? 1 - b : b))),
        s(flip.map((b, i) => (i === 0 ? 1 - b : b))),
        s(flip.map((b, i) => (i === 1 ? 1 - b : b))),
        s(flip.map((b, i) => (i === 0 || i === n - 1 ? 1 - b : b))),
        s(rows[1]),
      ];
      const wrong = cands.filter((c, i) => c !== right && cands.indexOf(c) === i).slice(0, 4);
      return mcq({
        text: `Tabloda $${n}$ ikili dizi listelenmiş. Köşegen yöntemiyle listede **olmayan** bir dizi kur: $i$. dizinin $i$. basamağını tersine çevir ($0 \\leftrightarrow 1$). Hangi dizi çıkar?`,
        viz: { t: 'table', head: ['Sıra', 'Dizi'], rows: rows.map((row, i) => [`$${i + 1}$`, `$${row.join('')}$`]) },
        right,
        wrong,
        sol: [`Köşegen: $${diag.join('')}$`, `Her basamağı tersine çevir: $${flip.join('')}$`, 'Bu dizi $i$. diziden $i$. basamakta ayrılır; listede olamaz. Turing\'in ispatı da bu fikre dayanır.'],
      });
    },
  ],
};

export default [fermatSon, poincare, goldbach, collatzL, asalSayma, riemann, pnp, godel] satisfies Lesson[];

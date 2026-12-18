// Matematiğin dili stüdyosu: bilgi kartları (SRS), sözlük, cümle okuma, taşlarla formül kurma ve 60 sn hız oyunu.
import { EVENTS } from '../content/history';
import { FAMILIES, ROLES, SENTENCES, SYMBOLS, familyOf, symbolOf, type FamilyId, type GrammarRole, type MathSymbol } from '../content/lang';
import { math } from '../core/md';
import { dueIds, enroll, grade } from '../core/review';
import type { App, View } from './app';
import { clear, h } from './dom';
import { sfx } from './sfx';
import { S, save, today, touchDay } from './store';

type Mode = 'kartlar' | 'sozluk' | 'cumle' | 'yaz' | 'hiz';

const SYM_HISTORY: Record<string, string> = {
  eq: 'recorde',
  lt: 'oughtred-harriot',
  gt: 'oughtred-harriot',
  le: 'oughtred-harriot',
  ge: 'oughtred-harriot',
  equiv: 'gauss-mod',
  therefore: 'rahn',
  land: 'boole',
  lor: 'boole',
  neg: 'boole',
  in: 'peano',
  notin: 'peano',
  cup: 'peano',
  cap: 'peano',
  subset: 'peano',
  subseteq: 'peano',
  emptyset: 'cantor',
  card: 'cantor',
  nat: 'cantor',
  complex: 'euler-i',
  sum: 'euler-sigma',
  prod: 'euler-sigma',
  func: 'euler-fx',
  mapsto: 'euler-fx',
  abs: 'weierstrass',
  fact: 'kramp',
  infty: 'wallis',
  lim: 'cauchy',
  dydx: 'leibniz',
  intop: 'leibniz',
  fprime: 'lagrange',
  pi: 'jones-pi',
  triangle: 'oklid',
  angle: 'oklid',
  perp: 'oklid',
  parallel: 'oklid',
};

const FAM_LESSON: Record<FamilyId, string> = {
  karsilastirma: 'dil-esitlik-denklik',
  mantik: 'dil-niceleyiciler',
  kumeler: 'dil-kume-aitlik',
  sayilar: 'dil-sayi-kumeleri',
  cebir: 'dil-indis-toplam',
  kalkulus: 'dil-kalkulus-sembol',
  geometri: 'dil-geometri-sembol',
};

/** Turkish-friendly search normalisation (İ/i/ı, ş/s, ç/c, ğ/g, ö/o, ü/u). */
const norm = (s: string): string =>
  s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');

const texEl = (src: string, cls = '', display = false): HTMLSpanElement => h('span', { class: `lang-tex ${cls}`.trim(), html: math(src, display) });

const isKnown = (id: string): boolean => id in S.knownSym;
const knownCount = (): number => SYMBOLS.filter((s) => isKnown(s.id)).length;
const isDueSym = (id: string): boolean => {
  const c = S.symCards[id];
  return !!c && c.due <= today();
};

function setKnown(id: string, val: boolean) {
  if (val) S.knownSym[id] = 1;
  else delete S.knownSym[id];
  const cur = enroll(S.symCards[id], today());
  S.symCards[id] = grade(cur, val, today());
  if (val) sfx.ok();
  else sfx.wrong();
  touchDay();
  save();
}

const roleBadge = (role: GrammarRole) => h('span', { class: `l-role lr-${role}` }, ROLES[role].title);

export function langView(app: App, arg: string): View {
  const [rawMode = 'kartlar', rawItem = ''] = arg.split('/').filter(Boolean);
  let mode: Mode = rawMode === 'sozluk' || rawMode === 'cumle' || rawMode === 'yaz' || rawMode === 'hiz' ? rawMode : 'kartlar';

  // shared filter state across mode switches
  let fam: FamilyId | 'all' = 'all';
  let onlyUnknown = false;
  let onlyDue = false;
  let query = '';
  let order: MathSymbol[] = [...SYMBOLS];
  let cardIdx = 0;
  let flipped = false;

  // if opened with a specific symbol id, jump straight to it
  if (mode === 'kartlar' && rawItem) {
    const idx = order.findIndex((s) => s.id === rawItem);
    if (idx >= 0) cardIdx = idx;
  }

  let sentIdx = (mode === 'cumle' || mode === 'yaz') && rawItem ? Math.max(0, SENTENCES.findIndex((s) => s.id === rawItem)) : 0;
  let partIdx = 0;
  let hideTranslation = false;

  // cleanup timer for speed game
  let speedTimer = 0;
  const stopSpeed = () => {
    if (speedTimer) {
      clearInterval(speedTimer);
      speedTimer = 0;
    }
  };

  let keys: (e: KeyboardEvent) => boolean = () => false;

  const root = h('div', { class: 'lang t-dil sc-dil' });
  const head = h('header', { class: 'lang-head' });
  const main = h('div', { class: 'lang-main' });
  root.append(head, main);

  const goStage = () => {
    S.stage = 'dil';
    save();
    app.go('#/ogren');
  };

  const syncUrl = (nextMode: Mode, sub = '') => {
    mode = nextMode;
    const hash = sub ? `#/dil/${nextMode}/${sub}` : `#/dil/${nextMode}`;
    history.replaceState(null, '', hash);
  };

  const filteredSymbols = (src: MathSymbol[]): MathSymbol[] => {
    const q = norm(query.trim());
    return src.filter((s) => {
      if (fam !== 'all' && s.family !== fam) return false;
      if (onlyUnknown && isKnown(s.id)) return false;
      if (onlyDue && !isDueSym(s.id)) return false;
      if (q) {
        const hay = norm(`${s.name} ${s.read} ${s.meaning} ${s.exTr} ${s.tip ?? ''} ${s.keywords} ${familyOf(s.family).title}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  function drawHead() {
    const k = knownCount();
    const total = SYMBOLS.length;
    const pct = Math.round((100 * k) / total);
    const tabs: [Mode, string][] = [
      ['kartlar', 'Bilgi kartları'],
      ['sozluk', 'Sözlük'],
      ['cumle', 'Cümle okuma'],
      ['yaz', 'Formül kur'],
      ['hiz', '60 sn Av'],
    ];
    clear(
      head,
      h(
        'div',
        { class: 'lang-top' },
        h(
          'button',
          { class: 'crumb', type: 'button', onclick: goStage, 'aria-label': 'Matematiğin dili ders listesine dön' },
          h('span', { class: 'crumb-arrow', 'aria-hidden': 'true' }, '‹'),
          h('span', { class: 'crumb-t' }, 'Matematiğin dili'),
        ),
        h(
          'div',
          { class: 'lang-tabs', role: 'tablist', 'aria-label': 'Çalışma aracı' },
          ...tabs.map(([id, label]) =>
            h(
              'button',
              {
                class: `ltab ${mode === id ? 'on' : ''}`.trim(),
                type: 'button',
                role: 'tab',
                'aria-selected': String(mode === id),
                onclick: () => {
                  stopSpeed();
                  syncUrl(id);
                  render();
                },
              },
              label,
            ),
          ),
        ),
        h(
          'div',
          { class: 'lang-stat', title: 'Biliyorum olarak işaretlediğin semboller' },
          h('span', { class: 'pbar', 'aria-hidden': 'true' }, h('i', { style: `width:${pct}%` })),
          h('span', { class: 'ls-n' }, `${k}/${total} biliniyor`),
        ),
      ),
    );
  }

  function familyPills(onPick: (f: FamilyId | 'all') => void): HTMLElement {
    return h(
      'div',
      { class: 'lang-fams', role: 'group', 'aria-label': 'Sembol ailesi' },
      h('button', { class: `fchip ${fam === 'all' ? 'on' : ''}`.trim(), type: 'button', 'aria-pressed': String(fam === 'all'), onclick: () => onPick('all') }, `Tümü (${SYMBOLS.length})`),
      ...FAMILIES.map((f) => {
        const n = SYMBOLS.filter((s) => s.family === f.id).length;
        return h('button', { class: `fchip ${fam === f.id ? 'on' : ''}`.trim(), type: 'button', 'aria-pressed': String(fam === f.id), onclick: () => onPick(f.id) }, `${f.short} (${n})`);
      }),
    );
  }

  // ---------------------------------------------------------------- Mode 1: Flashcards
  function renderCards(focusCard = false) {
    const deck = filteredSymbols(order);
    if (cardIdx >= deck.length) cardIdx = Math.max(0, deck.length - 1);
    const unknownInFam = order.filter((s) => (fam === 'all' || s.family === fam) && !isKnown(s.id)).length;
    const dueInFam = order.filter((s) => (fam === 'all' || s.family === fam) && isDueSym(s.id)).length;
    const totalDue = dueIds(S.symCards, today()).length;

    const filterRow = h(
      'div',
      { class: 'lang-bar' },
      familyPills((f) => {
        fam = f;
        cardIdx = 0;
        flipped = false;
        renderCards();
      }),
      h(
        'div',
        { class: 'lang-opts' },
        h(
          'button',
          {
            class: `btn small ${onlyUnknown ? 'primary' : 'ghost'}`.trim(),
            type: 'button',
            'aria-pressed': String(onlyUnknown),
            onclick: () => {
              onlyUnknown = !onlyUnknown;
              if (onlyUnknown) onlyDue = false;
              cardIdx = 0;
              flipped = false;
              renderCards();
            },
          },
          `Sadece bilmediklerim (${unknownInFam})`,
        ),
        totalDue > 0 || onlyDue
          ? h(
              'button',
              {
                class: `btn small ${onlyDue ? 'primary' : 'ghost'}`.trim(),
                type: 'button',
                'aria-pressed': String(onlyDue),
                onclick: () => {
                  onlyDue = !onlyDue;
                  if (onlyDue) onlyUnknown = false;
                  cardIdx = 0;
                  flipped = false;
                  renderCards();
                },
              },
              `Bugün tekrar (${dueInFam})`,
            )
          : null,
        h(
          'button',
          {
            class: 'btn small ghost',
            type: 'button',
            onclick: () => {
              const a = [...order];
              for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [a[i], a[j]] = [a[j], a[i]];
              }
              order = a;
              cardIdx = 0;
              flipped = false;
              app.toast('Kartlar karıştırıldı.');
              renderCards(true);
            },
          },
          'Karıştır',
        ),
      ),
    );

    if (!deck.length) {
      keys = () => false;
      clear(
        main,
        filterRow,
        h(
          'div',
          { class: 'fc-empty' },
          h('div', { class: 'big-ok', 'aria-hidden': 'true' }, '✓'),
          h('h2', {}, onlyDue ? 'Bugün tekrar edilecek kart kalmadı' : 'Bu gruptaki tüm sembolleri biliyorsun'),
          h('p', { class: 'p-note' }, 'Tüm kartları gözden geçirebilir veya başka bir aile seçebilirsin.'),
          h(
            'div',
            { class: 'fc-empty-acts' },
            h(
              'button',
              {
                class: 'btn primary',
                type: 'button',
                onclick: () => {
                  onlyUnknown = false;
                  onlyDue = false;
                  cardIdx = 0;
                  flipped = false;
                  renderCards();
                },
              },
              'Tüm kartları göster',
            ),
            !onlyDue
              ? h(
                  'button',
                  {
                    class: 'btn ghost',
                    type: 'button',
                    onclick: () => {
                      for (const s of SYMBOLS)
                        if (fam === 'all' || s.family === fam) {
                          delete S.knownSym[s.id];
                          delete S.symCards[s.id];
                        }
                      save();
                      drawHead();
                      cardIdx = 0;
                      flipped = false;
                      renderCards();
                    },
                  },
                  'Bu grubu sıfırla',
                )
              : null,
          ),
        ),
      );
      return;
    }

    const sym = deck[cardIdx];
    const known = isKnown(sym.id);
    const srsCard = S.symCards[sym.id];
    const fMeta = familyOf(sym.family);

    const flip = () => {
      flipped = !flipped;
      sfx.flip();
      cardBtn.classList.toggle('flipped', flipped);
      cardBtn.setAttribute('aria-pressed', String(flipped));
      cardFront.setAttribute('aria-hidden', String(flipped));
      cardBack.setAttribute('aria-hidden', String(!flipped));
      flipBtn.textContent = flipped ? 'Ön yüz' : 'Kartı çevir';
    };
    const move = (d: number) => {
      cardIdx = (cardIdx + d + deck.length) % deck.length;
      flipped = false;
      renderCards(true);
    };
    const mark = (val: boolean) => {
      setKnown(sym.id, val);
      drawHead();
      flipped = false;
      const nextDeck = filteredSymbols(order);
      if ((onlyUnknown || onlyDue) && val) {
        if (cardIdx >= nextDeck.length) cardIdx = 0;
      } else if (nextDeck.length) {
        cardIdx = (cardIdx + 1) % nextDeck.length;
      }
      renderCards(true);
    };

    const boxBadge = srsCard ? h('span', { class: 'fc-box', title: `Aralıklı tekrar kutusu · sonraki: ${srsCard.due}` }, `Kutu ${srsCard.box}/5`) : null;

    const cardFront = h(
      'div',
      { class: 'fc-face fc-front', 'aria-hidden': String(flipped) },
      h(
        'div',
        { class: 'fc-meta' },
        h('span', { class: 'fc-fam' }, fMeta.title),
        roleBadge(sym.role),
        boxBadge,
        h('span', { class: `fc-state ${known ? 'ok' : ''}`.trim() }, known ? '✓ Biliniyor' : 'Çalışılıyor'),
      ),
      h('div', { class: 'fc-center' }, texEl(sym.tex, 'fc-sym', true)),
      h('p', { class: 'fc-hint' }, 'Anlamını görmek için tıkla veya Boşluk tuşuna bas'),
    );

    const cardBack = h(
      'div',
      { class: 'fc-face fc-back', 'aria-hidden': String(!flipped) },
      h(
        'div',
        { class: 'fc-meta' },
        texEl(sym.tex, 'fc-mini'),
        h('span', { class: 'fc-fam' }, fMeta.title),
        roleBadge(sym.role),
        h('span', { class: `fc-state ${known ? 'ok' : ''}`.trim() }, known ? '✓ Biliniyor' : 'Çalışılıyor'),
      ),
      h('h2', { class: 'fc-name' }, sym.name),
      h('p', { class: 'fc-read' }, h('span', { class: 'fc-rl' }, 'Okunuşu: '), h('strong', {}, `“${sym.read}”`)),
      h('p', { class: 'fc-mean' }, sym.meaning),
      h(
        'div',
        { class: 'fc-ex' },
        h('span', { class: 'fc-rl' }, 'Örnek'),
        texEl(sym.exTex, 'fc-ex-tex'),
        h('p', { class: 'fc-ex-tr' }, sym.exTr),
      ),
      sym.tip ? h('p', { class: 'fc-tip' }, h('strong', {}, 'Not: '), sym.tip) : null,
    );

    const cardBtn = h(
      'button',
      {
        class: `fc-card fc-3d ${flipped ? 'flipped' : ''}`.trim(),
        type: 'button',
        'aria-pressed': String(flipped),
        onclick: flip,
      },
      h('span', { class: 'fc-inner' }, cardFront, cardBack),
    );

    const flipBtn = h('button', { class: 'btn', type: 'button', onclick: flip }, flipped ? 'Ön yüz' : 'Kartı çevir');
    const counter = h('p', { class: 'fc-count' }, `Kart ${cardIdx + 1} / ${deck.length}`);

    const controls = h(
      'div',
      { class: 'fc-controls' },
      h('button', { class: 'btn ghost', type: 'button', onclick: () => move(-1), 'aria-label': 'Önceki kart' }, '‹ Önceki'),
      flipBtn,
      h('button', { class: `btn ${!known ? 'fc-no-on' : ''}`.trim(), type: 'button', onclick: () => mark(false) }, 'Bilmiyorum'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => mark(true) }, 'Biliyorum ✓'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => move(1), 'aria-label': 'Sonraki kart' }, 'Sonraki ›'),
    );

    // Bridge links: related lesson & history event
    const histId = SYM_HISTORY[sym.id];
    const histEv = histId ? EVENTS.find((e) => e.id === histId) : null;
    const lessonId = FAM_LESSON[sym.family];
    const bridges = h(
      'div',
      { class: 'fc-bridges' },
      h('a', { class: 'btn small ghost', href: `#/ogren/${lessonId}` }, 'İlgili ders ›'),
      histEv ? h('a', { class: 'btn small ghost', href: `#/tarih/${histEv.id}` }, `Tarihte: ${histEv.title} ›`) : null,
    );

    const kbdHelp = h('p', { class: 'fc-kbd' }, 'Kısayollar: Boşluk kartı çevirir · ← / → geçiş yapar · 1 bilmiyorum · 2 biliyorum');

    clear(main, filterRow, h('div', { class: 'fc-wrap' }, counter, cardBtn, controls, bridges, kbdHelp));

    keys = (e) => {
      if (e.key === ' ' || e.key === 'Enter') return flip(), true;
      if (e.key === 'ArrowRight') return move(1), true;
      if (e.key === 'ArrowLeft') return move(-1), true;
      if (e.key === '1') return mark(false), true;
      if (e.key === '2') return mark(true), true;
      return false;
    };

    if (focusCard) cardBtn.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- Mode 2: Searchable Glossary
  function renderGlossary() {
    keys = () => false;
    const listWrap = h('div', { class: 'dict-list-wrap' });
    const countEl = h('p', { class: 'p-note dict-count' });
    const searchInput = h('input', {
      class: 'dict-in',
      type: 'search',
      value: query,
      placeholder: 'Sembol, ad veya okunuş ara (ör. her, boş küme, türev, pi)…',
      'aria-label': 'Sembol sözlüğünde ara',
    });
    const unknownBtn = h('button', { class: `btn small ${onlyUnknown ? 'primary' : 'ghost'}`.trim(), type: 'button', 'aria-pressed': String(onlyUnknown) }, 'Sadece bilmediklerim');

    const drawList = () => {
      const items = filteredSymbols(SYMBOLS);
      const unkTotal = SYMBOLS.filter((s) => (fam === 'all' || s.family === fam) && !isKnown(s.id)).length;
      unknownBtn.textContent = `Sadece bilmediklerim (${unkTotal})`;
      unknownBtn.className = `btn small ${onlyUnknown ? 'primary' : 'ghost'}`.trim();
      unknownBtn.setAttribute('aria-pressed', String(onlyUnknown));
      countEl.textContent = `${items.length} / ${SYMBOLS.length} sembol gösteriliyor`;

      if (!items.length) {
        clear(listWrap, h('p', { class: 'p-note dict-empty' }, 'Aramana uyan sembol bulunamadı. Farklı bir sözcük dene veya filtreleri temizle.'));
        return;
      }
      clear(
        listWrap,
        h(
          'div',
          { class: 'dict-grid' },
          ...items.map((s) => {
            const k = isKnown(s.id);
            const fMeta = familyOf(s.family);
            return h(
              'article',
              { class: `dict-card ${k ? 'known' : ''}`.trim() },
              h(
                'div',
                { class: 'dc-head' },
                h('div', { class: 'dc-sym' }, texEl(s.tex)),
                h(
                  'div',
                  { class: 'dc-titles' },
                  h('h3', { class: 'dc-name' }, s.name),
                  h('p', { class: 'dc-read' }, `“${s.read}”`),
                ),
              ),
              h('div', { class: 'dc-tags' }, h('span', { class: 'fc-fam' }, fMeta.short), roleBadge(s.role)),
              h('p', { class: 'dc-mean' }, s.meaning),
              h('div', { class: 'dc-ex' }, texEl(s.exTex, 'dc-ex-tex'), h('span', { class: 'dc-ex-tr' }, s.exTr)),
              s.tip ? h('p', { class: 'dc-tip' }, s.tip) : null,
              h(
                'div',
                { class: 'dc-foot' },
                h(
                  'button',
                  {
                    class: `btn small ${k ? 'primary' : 'ghost'}`.trim(),
                    type: 'button',
                    'aria-pressed': String(k),
                    onclick: () => {
                      setKnown(s.id, !k);
                      drawHead();
                      drawList();
                    },
                  },
                  k ? '✓ Biliyorum' : 'Biliyorum işaretle',
                ),
                h(
                  'button',
                  {
                    class: 'btn small ghost',
                    type: 'button',
                    onclick: () => {
                      onlyUnknown = false;
                      fam = 'all';
                      query = '';
                      order = [...SYMBOLS];
                      cardIdx = Math.max(0, order.findIndex((x) => x.id === s.id));
                      flipped = false;
                      syncUrl('kartlar', s.id);
                      render();
                    },
                  },
                  'Kartta çalış',
                ),
              ),
            );
          }),
        ),
      );
    };

    searchInput.addEventListener('input', () => {
      query = searchInput.value;
      drawList();
    });
    unknownBtn.addEventListener('click', () => {
      onlyUnknown = !onlyUnknown;
      drawList();
    });

    const grammarBar = h(
      'div',
      { class: 'lang-grammar' },
      h('p', { class: 'lg-lead' }, 'Her matematik formülü üç temel yapı taşından ve nesne üreten işlemlerden kurulur:'),
      h(
        'div',
        { class: 'lg-roles' },
        ...(['isim', 'fiil', 'baglac', 'islem'] as GrammarRole[]).map((r) =>
          h('div', { class: 'lg-r' }, roleBadge(r), h('span', { class: 'lg-rd' }, ROLES[r].desc)),
        ),
      ),
    );

    const famBar = h('div', { class: 'dict-fams' });
    const drawFams = () =>
      clear(
        famBar,
        familyPills((f) => {
          fam = f;
          drawFams();
          drawList();
        }),
      );
    drawFams();

    clear(
      main,
      grammarBar,
      h('div', { class: 'dict-bar' }, searchInput, unknownBtn),
      famBar,
      countEl,
      listWrap,
    );
    drawList();
  }

  // ---------------------------------------------------------------- Mode 3: Interactive Sentence Reader
  function renderReader() {
    const sent = SENTENCES[sentIdx];
    if (partIdx >= sent.parts.length) partIdx = 0;
    const part = sent.parts[partIdx];
    const linked = part.symId ? symbolOf(part.symId) : undefined;

    const selectSentence = (i: number) => {
      sentIdx = (i + SENTENCES.length) % SENTENCES.length;
      partIdx = 0;
      syncUrl('cumle', SENTENCES[sentIdx].id);
      renderReader();
    };
    const selectPart = (j: number) => {
      partIdx = (j + sent.parts.length) % sent.parts.length;
      renderReader();
    };

    const selMobile = h(
      'select',
      { class: 'sel sent-sel', 'aria-label': 'Matematik cümlesi seç' },
      ...SENTENCES.map((s, i) => h('option', { value: String(i), selected: i === sentIdx }, `${i + 1}. [${s.level}] ${s.title}`)),
    );
    selMobile.addEventListener('change', () => selectSentence(Number(selMobile.value)));

    const sidebar = h(
      'aside',
      { class: 'sent-list', 'aria-label': 'Örnek cümleler' },
      h('h2', { class: 'pick-h' }, `Cümleler (${SENTENCES.length})`),
      h(
        'ol',
        { class: 'sl-ol' },
        ...SENTENCES.map((s, i) =>
          h(
            'li',
            {},
            h(
              'button',
              {
                class: `sl-btn ${i === sentIdx ? 'on' : ''}`.trim(),
                type: 'button',
                'aria-current': i === sentIdx ? 'true' : undefined,
                onclick: () => selectSentence(i),
              },
              h('span', { class: `sl-lv lv-${norm(s.level)}` }, s.level),
              h('span', { class: 'sl-t' }, s.title),
            ),
          ),
        ),
      ),
    );

    const tokenButtons = sent.parts.map((p, j) =>
      h(
        'button',
        {
          class: `st-tok lr-${p.role} ${j === partIdx ? 'on' : ''}`.trim(),
          type: 'button',
          'aria-pressed': String(j === partIdx),
          title: p.read,
          onclick: () => selectPart(j),
        },
        texEl(p.tex, 'st-tok-tex'),
        h('span', { class: 'sr-only' }, ` — ${p.read}`),
      ),
    );

    const detail = h(
      'div',
      { class: `sent-detail lr-${part.role}`, 'aria-live': 'polite' },
      h(
        'div',
        { class: 'sd-top' },
        texEl(part.tex, 'sd-tex'),
        roleBadge(part.role),
        h('span', { class: 'sd-step' }, `Parça ${partIdx + 1} / ${sent.parts.length}`),
      ),
      h('p', { class: 'sd-read' }, h('span', { class: 'fc-rl' }, 'Türkçe karşılığı: '), h('strong', {}, `“${part.read}”`)),
      h('p', { class: 'sd-note' }, part.note),
      h(
        'div',
        { class: 'sd-foot' },
        h('button', { class: 'btn small ghost', type: 'button', onclick: () => selectPart(partIdx - 1) }, '‹ Önceki parça'),
        h('button', { class: 'btn small ghost', type: 'button', onclick: () => selectPart(partIdx + 1) }, 'Sonraki parça ›'),
        linked
          ? h(
              'button',
              {
                class: 'btn small',
                type: 'button',
                onclick: () => {
                  onlyUnknown = false;
                  fam = 'all';
                  query = '';
                  order = [...SYMBOLS];
                  cardIdx = Math.max(0, order.findIndex((x) => x.id === linked.id));
                  flipped = true;
                  syncUrl('kartlar', linked.id);
                  render();
                },
              },
              `Kartı aç: ${linked.name}`,
            )
          : null,
      ),
    );

    const fullBox = h(
      'div',
      { class: 'sent-full' },
      h(
        'div',
        { class: 'sf-head' },
        h('span', { class: 'fc-rl' }, 'Türkçe tam okunuş'),
        h(
          'button',
          {
            class: 'btn small ghost',
            type: 'button',
            onclick: () => {
              hideTranslation = !hideTranslation;
              renderReader();
            },
          },
          hideTranslation ? 'Okunuşu göster' : 'Gizle ve kendin dene',
        ),
      ),
      hideTranslation ? h('p', { class: 'p-note sf-hidden' }, 'Yukarıdaki parçalara bakarak cümleyi önce kendin oku, sonra "Okunuşu göster" düğmesine bas.') : h('p', { class: 'sf-tr' }, `“${sent.fullTr}”`),
    );

    const legend = h(
      'div',
      { class: 'sent-legend' },
      ...(['baglac', 'isim', 'fiil', 'islem'] as GrammarRole[]).map((r) => h('span', { class: `l-role lr-${r}` }, ROLES[r].title)),
    );

    const readerStage = h(
      'section',
      { class: 'sent-stage', 'aria-label': 'Cümle çözümleyici' },
      selMobile,
      h(
        'div',
        { class: 'sent-head' },
        h('span', { class: `sl-lv lv-${norm(sent.level)}` }, sent.level),
        h('h2', { class: 'sent-title' }, sent.title),
        h('span', { class: 'sent-idx' }, `${sentIdx + 1}/${SENTENCES.length}`),
      ),
      h('p', { class: 'sent-scope' }, sent.scopeNote),
      h('p', { class: 'p-note sent-tip' }, 'Bir parçaya tıkla veya ← / → oklarıyla soldan sağa incele:'),
      h('div', { class: 'sent-tokens', role: 'group', 'aria-label': 'Formül parçaları' }, ...tokenButtons),
      legend,
      detail,
      fullBox,
      h(
        'div',
        { class: 'sent-nav' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => selectSentence(sentIdx - 1) }, '‹ Önceki cümle'),
        h('a', { class: 'btn small', href: '#/ogren/dil-cumle-okuma' }, 'Dersi aç'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => selectSentence(sentIdx + 1) }, 'Sonraki cümle ›'),
      ),
    );

    clear(main, h('div', { class: 'sent-layout' }, sidebar, readerStage));

    keys = (e) => {
      if (e.key === 'ArrowRight') return selectPart(partIdx + 1), true;
      if (e.key === 'ArrowLeft') return selectPart(partIdx - 1), true;
      if (e.key === ' ') return (hideTranslation = !hideTranslation), renderReader(), true;
      return false;
    };
  }

  // ---------------------------------------------------------------- Mode 4: Formula Builder (Taşlarla formül kurma)
  function renderBuilder() {
    const sent = SENTENCES[sentIdx];
    const target = sent.parts.map((p) => p.tex);

    // Build tile bank: all required parts + 2 distractor symbols not already in target
    const usedTex = new Set(target);
    const distractors = SYMBOLS.filter((s) => !usedTex.has(s.tex))
      .sort(() => Math.random() - 0.5)
      .slice(0, 2)
      .map((s) => ({ tex: s.tex, read: s.read }));

    const bank = [...sent.parts.map((p) => ({ tex: p.tex, read: p.read })), ...distractors].map((t, id) => ({ ...t, id }));
    // Deterministic-ish shuffle that ensures it isn't already in exact order
    for (let i = bank.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bank[i], bank[j]] = [bank[j], bank[i]];
    }

    let picked: number[] = [];
    let status: 'idle' | 'ok' | 'err' = 'idle';

    const tray = h('div', { class: 'fb-tray', role: 'region', 'aria-label': 'Kurulan formül' });
    const pool = h('div', { class: 'fb-pool', role: 'group', 'aria-label': 'Sembol taşları' });
    const msg = h('div', { class: 'fb-msg', role: 'status', 'aria-live': 'polite' });

    const drawTiles = () => {
      clear(
        tray,
        ...(picked.length
          ? picked.map((id, pos) => {
              const t = bank.find((x) => x.id === id)!;
              const wrongPos = status === 'err' && target[pos] !== t.tex;
              const rightPos = status === 'ok' || (status === 'err' && target[pos] === t.tex);
              return h(
                'button',
                {
                  class: `fb-tile picked ${wrongPos ? 'err' : rightPos ? 'ok' : ''}`.trim(),
                  type: 'button',
                  title: 'Çıkarmak için tıkla',
                  onclick: () => {
                    picked.splice(pos, 1);
                    status = 'idle';
                    drawTiles();
                  },
                },
                texEl(t.tex),
                h('span', { class: 'sr-only' }, t.read),
              );
            })
          : [h('span', { class: 'fb-placeholder' }, 'Aşağıdaki taşlara sırayla tıklayarak formülü kur…')]),
      );

      clear(
        pool,
        ...bank.map((t) => {
          const used = picked.includes(t.id);
          return h(
            'button',
            {
              class: `fb-tile ${used ? 'used' : ''}`.trim(),
              type: 'button',
              disabled: used,
              onclick: () => {
                picked.push(t.id);
                status = 'idle';
                sfx.flip();
                drawTiles();
              },
            },
            texEl(t.tex),
            h('span', { class: 'sr-only' }, t.read),
          );
        }),
      );

      if (status === 'ok') {
        clear(msg, h('div', { class: 'fb-ok' }, '✓ Doğru! Formülü eksiksiz kurdun.'));
      } else if (status === 'err') {
        clear(msg, h('div', { class: 'fb-err' }, 'Henüz tam uymadı. Kırmızı taşları çıkarıp sırayı düzenleyebilirsin.'));
      } else {
        clear(msg);
      }
    };

    const check = () => {
      const built = picked.map((id) => bank.find((x) => x.id === id)!.tex);
      const ok = built.length === target.length && built.every((t, i) => t === target[i]);
      status = ok ? 'ok' : 'err';
      if (ok) {
        sfx.ok();
        touchDay();
        save();
      } else {
        sfx.wrong();
      }
      drawTiles();
    };

    const goSent = (idx: number) => {
      sentIdx = (idx + SENTENCES.length) % SENTENCES.length;
      syncUrl('yaz', SENTENCES[sentIdx].id);
      renderBuilder();
    };

    const stage = h(
      'section',
      { class: 'fb-wrap' },
      h(
        'div',
        { class: 'sent-head' },
        h('span', { class: `sl-lv lv-${norm(sent.level)}` }, sent.level),
        h('h2', { class: 'sent-title' }, sent.title),
        h('span', { class: 'sent-idx' }, `${sentIdx + 1}/${SENTENCES.length}`),
      ),
      h('div', { class: 'fb-prompt' }, h('span', { class: 'fc-rl' }, 'Türkçe cümle'), h('p', { class: 'sf-tr' }, `“${sent.fullTr}”`)),
      tray,
      msg,
      pool,
      h(
        'div',
        { class: 'fb-actions' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => goSent(sentIdx - 1) }, '‹ Önceki'),
        h(
          'button',
          {
            class: 'btn ghost',
            type: 'button',
            onclick: () => {
              picked = [];
              status = 'idle';
              drawTiles();
            },
          },
          'Temizle',
        ),
        h(
          'button',
          {
            class: 'btn ghost',
            type: 'button',
            onclick: () => {
              const nextIdx = picked.length;
              if (nextIdx < target.length) {
                const match = bank.find((b) => b.tex === target[nextIdx] && !picked.includes(b.id));
                if (match) {
                  picked.push(match.id);
                  status = 'idle';
                  drawTiles();
                }
              }
            },
          },
          'İpucu (+1 taş)',
        ),
        h('button', { class: 'btn primary', type: 'button', onclick: check }, 'Kontrol et'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => goSent(sentIdx + 1) }, 'Sonraki ›'),
      ),
    );

    drawTiles();
    clear(main, stage);
    keys = (e) => {
      if (e.key === 'Enter') return check(), true;
      if (e.key === 'Backspace' && picked.length) return picked.pop(), (status = 'idle'), drawTiles(), true;
      return false;
    };
  }

  // ---------------------------------------------------------------- Mode 5: 60s Speed Game (Sembol Avı + Zihinden İşlem)
  type GameKind = 'sembol-avi' | 'zihin';
  let gameKind: GameKind = 'sembol-avi';

  interface SpeedQ {
    promptHtml: string;
    promptText: string;
    choices: string[];
    correct: number;
  }

  function makeSpeedQ(kind: GameKind): SpeedQ {
    if (kind === 'sembol-avi') {
      const sym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      const others = SYMBOLS.filter((s) => s.id !== sym.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const all = [sym, ...others].sort(() => Math.random() - 0.5);
      return {
        promptHtml: math(sym.tex, true),
        promptText: sym.name,
        choices: all.map((s) => `${s.name} (“${s.read}”)`),
        correct: all.indexOf(sym),
      };
    }
    // Zihinden işlem: fast arithmetic, squares, roots, percentages
    const r = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
    const kindIdx = r(0, 3);
    let qTex = '';
    let ans = 0;
    if (kindIdx === 0) {
      const a = r(12, 65);
      const b = r(9, 48);
      const add = Math.random() > 0.4;
      qTex = add ? `${a} + ${b}` : `${a + b} - ${b}`;
      ans = add ? a + b : a;
    } else if (kindIdx === 1) {
      const a = r(4, 15);
      const b = r(3, 12);
      qTex = `${a} \\times ${b}`;
      ans = a * b;
    } else if (kindIdx === 2) {
      const a = r(4, 16);
      if (Math.random() > 0.5) {
        qTex = `${a}^2`;
        ans = a * a;
      } else {
        qTex = `\\sqrt{${a * a}}`;
        ans = a;
      }
    } else {
      const pct = [10, 20, 25, 50][r(0, 3)];
      const base = r(2, 16) * (pct === 25 ? 4 : 10);
      qTex = `\\%${pct}\\text{ of }${base}`;
      qTex = `${base}\\text{'in }\\%${pct}\\text{'i}`;
      ans = (base * pct) / 100;
    }
    const opts = new Set<number>([ans]);
    const offsets = [-10, -5, -3, -2, -1, 1, 2, 3, 5, 10];
    while (opts.size < 4) {
      const cand = Math.max(0, ans + offsets[r(0, offsets.length - 1)]);
      if (cand !== ans) opts.add(cand);
    }
    const arr = [...opts].sort(() => Math.random() - 0.5);
    return {
      promptHtml: math(qTex, true),
      promptText: String(ans),
      choices: arr.map(String),
      correct: arr.indexOf(ans),
    };
  }

  function renderSpeed() {
    stopSpeed();
    let state: 'ready' | 'play' | 'done' = 'ready';
    let left = 60;
    let score = 0;
    let run = 0;
    let bestRun = 0;
    let answered = 0;
    let curQ = makeSpeedQ(gameKind);
    let flash = '';

    const wrap = h('section', { class: 'sp-wrap' });

    const draw = () => {
      const best = S.best[gameKind] ?? 0;
      const modeSwitch = h(
        'div',
        { class: 'sp-modes', role: 'group', 'aria-label': 'Oyun türü' },
        h(
          'button',
          {
            class: `fchip ${gameKind === 'sembol-avi' ? 'on' : ''}`.trim(),
            type: 'button',
            onclick: () => {
              stopSpeed();
              gameKind = 'sembol-avi';
              state = 'ready';
              draw();
            },
          },
          'Sembol Avı',
        ),
        h(
          'button',
          {
            class: `fchip ${gameKind === 'zihin' ? 'on' : ''}`.trim(),
            type: 'button',
            onclick: () => {
              stopSpeed();
              gameKind = 'zihin';
              state = 'ready';
              draw();
            },
          },
          'Zihinden İşlem',
        ),
      );

      if (state === 'ready') {
        keys = (e) => (e.key === 'Enter' || e.key === ' ' ? (startGame(), true) : false);
        clear(
          wrap,
          modeSwitch,
          h(
            'div',
            { class: 'sp-card sp-intro' },
            h('h2', {}, gameKind === 'sembol-avi' ? '60 Saniye Sembol Avı' : '60 Saniye Zihinden İşlem'),
            h('p', { class: 'p-note' }, gameKind === 'sembol-avi' ? 'Ekrana gelen matematik sembolünün doğru adını seç. Üst üste doğru bildikçe seri puanı kazanırsın.' : 'Toplama, çarpma, kare, karekök ve yüzde sorularını 60 saniyede en hızlı şekilde çöz.'),
            best > 0 ? h('p', { class: 'sp-best' }, `Kişisel rekorun: ${best} puan`) : null,
            h('button', { class: 'btn primary', type: 'button', onclick: startGame }, 'Başlat (60 sn)'),
            h('p', { class: 'fc-kbd' }, 'Kısayol: 1–4 tuşlarıyla hızlı seçim yapabilirsin.'),
          ),
        );
        return;
      }

      if (state === 'done') {
        keys = (e) => (e.key === 'Enter' ? (startGame(), true) : false);
        const isRecord = score > 0 && score >= best;
        clear(
          wrap,
          modeSwitch,
          h(
            'div',
            { class: 'sp-card sp-done' },
            h('div', { class: 'big-ok', 'aria-hidden': 'true' }, isRecord ? '★' : '✓'),
            h('h2', {}, isRecord ? 'Yeni rekor!' : 'Süre doldu!'),
            h(
              'div',
              { class: 'dash-stats sp-stats' },
              h('div', { class: 'stat-box' }, h('strong', {}, String(score)), h('span', {}, 'Puan')),
              h('div', { class: 'stat-box' }, h('strong', {}, String(answered)), h('span', {}, 'Cevaplanan')),
              h('div', { class: 'stat-box' }, h('strong', {}, `${bestRun}×`), h('span', {}, 'En uzun seri')),
              h('div', { class: 'stat-box' }, h('strong', {}, String(best)), h('span', {}, 'Rekor')),
            ),
            h('button', { class: 'btn primary', type: 'button', onclick: startGame }, 'Tekrar oyna'),
          ),
        );
        return;
      }

      const pick = (idx: number) => {
        answered++;
        if (idx === curQ.correct) {
          run++;
          bestRun = Math.max(bestRun, run);
          score += 10 + Math.min(run - 1, 5) * 2;
          flash = 'ok';
          sfx.ok();
        } else {
          run = 0;
          flash = 'err';
          sfx.wrong();
        }
        curQ = makeSpeedQ(gameKind);
        draw();
      };

      keys = (e) => {
        const n = Number(e.key);
        if (n >= 1 && n <= 4) return pick(n - 1), true;
        return false;
      };

      clear(
        wrap,
        h(
          'div',
          { class: 'sp-hud' },
          h('span', { class: `timer ${left <= 10 ? 'low' : ''}`.trim() }, `${left} sn`),
          h('span', { class: 'sp-score' }, `Puan: ${score}`),
          run >= 2 ? h('span', { class: 'streak-pill' }, `${run}× seri!`) : null,
          h('button', { class: 'btn small ghost', type: 'button', onclick: finishGame }, 'Bitir'),
        ),
        h(
          'div',
          { class: `sp-card ${flash ? `sp-f-${flash}` : ''}`.trim() },
          h('div', { class: 'sp-prompt', html: curQ.promptHtml }),
          h(
            'div',
            { class: 'sp-opts' },
            ...curQ.choices.map((label, i) =>
              h(
                'button',
                { class: 'opt sp-opt', type: 'button', onclick: () => pick(i) },
                h('span', { class: 'opt-k' }, String(i + 1)),
                h('span', {}, label),
              ),
            ),
          ),
        ),
      );
      flash = '';
    };

    const finishGame = () => {
      stopSpeed();
      state = 'done';
      if (score > (S.best[gameKind] ?? 0)) {
        S.best[gameKind] = score;
        sfx.win();
      }
      touchDay();
      save();
      draw();
    };

    const startGame = () => {
      stopSpeed();
      state = 'play';
      left = 60;
      score = 0;
      run = 0;
      bestRun = 0;
      answered = 0;
      curQ = makeSpeedQ(gameKind);
      draw();
      speedTimer = window.setInterval(() => {
        left--;
        if (left <= 0) finishGame();
        else draw();
      }, 1000);
    };

    draw();
    clear(main, wrap);
  }

  function render() {
    drawHead();
    if (mode === 'kartlar') renderCards();
    else if (mode === 'sozluk') renderGlossary();
    else if (mode === 'cumle') renderReader();
    else if (mode === 'yaz') renderBuilder();
    else renderSpeed();
    main.scrollTop = 0;
  }

  render();
  return { el: root, title: 'Matematiğin dili', destroy: stopSpeed, key: (e) => keys(e) };
}

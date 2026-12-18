// Matematiğin dili stüdyosu: etkileşimli bilgi kartları (flashcards), aranabilir sözlük ve parça parça cümle okuma.
import { FAMILIES, ROLES, SENTENCES, SYMBOLS, familyOf, symbolOf, type FamilyId, type GrammarRole, type MathSymbol } from '../content/lang';
import { math } from '../core/md';
import type { App, View } from './app';
import { clear, h } from './dom';
import { S, save, touchDay } from './store';

type Mode = 'kartlar' | 'sozluk' | 'cumle';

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

function setKnown(id: string, val: boolean) {
  if (val) S.knownSym[id] = 1;
  else delete S.knownSym[id];
  touchDay();
  save();
}

const roleBadge = (role: GrammarRole) => h('span', { class: `l-role lr-${role}` }, ROLES[role].title);

export function langView(app: App, arg: string): View {
  const [rawMode = 'kartlar', rawItem = ''] = arg.split('/').filter(Boolean);
  let mode: Mode = rawMode === 'sozluk' || rawMode === 'cumle' ? rawMode : 'kartlar';

  // shared filter state across mode switches
  let fam: FamilyId | 'all' = 'all';
  let onlyUnknown = false;
  let query = '';
  let order: MathSymbol[] = [...SYMBOLS];
  let cardIdx = 0;
  let flipped = false;

  // if opened with a specific symbol id, jump straight to it
  if (mode === 'kartlar' && rawItem) {
    const idx = order.findIndex((s) => s.id === rawItem);
    if (idx >= 0) cardIdx = idx;
  }

  let sentIdx = mode === 'cumle' && rawItem ? Math.max(0, SENTENCES.findIndex((s) => s.id === rawItem)) : 0;
  let partIdx = 0;
  let hideTranslation = false;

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
      ['sozluk', 'Sembol sözlüğü'],
      ['cumle', 'Cümle okuma'],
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
              cardIdx = 0;
              flipped = false;
              renderCards();
            },
          },
          `Sadece bilmediklerim (${unknownInFam})`,
        ),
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
          h('h2', {}, 'Bu gruptaki tüm sembolleri biliyorsun'),
          h('p', { class: 'p-note' }, 'Bilmediklerin listesi boş. Tüm kartları gözden geçirebilir veya başka bir aile seçebilirsin.'),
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
                  cardIdx = 0;
                  flipped = false;
                  renderCards();
                },
              },
              'Tüm kartları göster',
            ),
            h(
              'button',
              {
                class: 'btn ghost',
                type: 'button',
                onclick: () => {
                  for (const s of SYMBOLS) if (fam === 'all' || s.family === fam) delete S.knownSym[s.id];
                  save();
                  drawHead();
                  cardIdx = 0;
                  flipped = false;
                  renderCards();
                },
              },
              'Bu grubu sıfırla',
            ),
          ),
        ),
      );
      return;
    }

    const sym = deck[cardIdx];
    const known = isKnown(sym.id);
    const fMeta = familyOf(sym.family);

    const flip = () => {
      flipped = !flipped;
      renderCards(true);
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
      if (onlyUnknown && val) {
        if (cardIdx >= nextDeck.length) cardIdx = 0;
      } else if (nextDeck.length) {
        cardIdx = (cardIdx + 1) % nextDeck.length;
      }
      renderCards(true);
    };

    const cardFront = h(
      'div',
      { class: 'fc-face fc-front' },
      h(
        'div',
        { class: 'fc-meta' },
        h('span', { class: 'fc-fam' }, fMeta.title),
        roleBadge(sym.role),
        h('span', { class: `fc-state ${known ? 'ok' : ''}`.trim() }, known ? '✓ Biliniyor' : 'Çalışılıyor'),
      ),
      h('div', { class: 'fc-center' }, texEl(sym.tex, 'fc-sym', true)),
      h('p', { class: 'fc-hint' }, 'Anlamını görmek için tıkla veya Boşluk tuşuna bas'),
    );

    const cardBack = h(
      'div',
      { class: 'fc-face fc-back' },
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
        class: `fc-card ${flipped ? 'flipped' : ''}`.trim(),
        type: 'button',
        'aria-pressed': String(flipped),
        onclick: flip,
      },
      flipped ? cardBack : cardFront,
    );

    const counter = h('p', { class: 'fc-count' }, `Kart ${cardIdx + 1} / ${deck.length}`);

    const controls = h(
      'div',
      { class: 'fc-controls' },
      h('button', { class: 'btn ghost', type: 'button', onclick: () => move(-1), 'aria-label': 'Önceki kart' }, '‹ Önceki'),
      h('button', { class: 'btn', type: 'button', onclick: flip }, flipped ? 'Ön yüz' : 'Kartı çevir'),
      h('button', { class: `btn ${!known ? 'fc-no-on' : ''}`.trim(), type: 'button', onclick: () => mark(false) }, 'Bilmiyorum'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => mark(true) }, 'Biliyorum ✓'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => move(1), 'aria-label': 'Sonraki kart' }, 'Sonraki ›'),
    );

    const kbdHelp = h('p', { class: 'fc-kbd' }, 'Kısayollar: Boşluk kartı çevirir · ← / → geçiş yapar · 1 bilmiyorum · 2 biliyorum');

    clear(main, filterRow, h('div', { class: 'fc-wrap' }, counter, cardBtn, controls, kbdHelp));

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

  function render() {
    drawHead();
    if (mode === 'kartlar') renderCards();
    else if (mode === 'sozluk') renderGlossary();
    else renderReader();
    main.scrollTop = 0;
  }

  render();
  return { el: root, title: 'Matematiğin dili', key: (e) => keys(e) };
}

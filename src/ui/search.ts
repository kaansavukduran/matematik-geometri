// Global search (Ctrl+K, '/', or top-bar button): lessons, symbols, sentences, history events, and lab tools.
import { EVENTS } from '../content/history';
import { SENTENCES, SYMBOLS, familyOf } from '../content/lang';
import { PLAN } from '../content/plan';
import { dialog, type App } from './app';
import { clear, h } from './dom';

export interface SearchItem {
  kind: 'ders' | 'sembol' | 'cümle' | 'tarih' | 'araç';
  title: string;
  sub: string;
  href: string;
  hay: string;
}

const FOLD_MAP: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };

export function trFold(s: string): string {
  return s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[çğıöşü]/g, (c) => FOLD_MAP[c] ?? c);
}

let index: SearchItem[] | null = null;

function buildIndex(): SearchItem[] {
  if (index) return index;
  const out: SearchItem[] = [];

  const tools: [string, string, string, string][] = [
    ['Fonksiyon grafik çizici', 'Keşfet · f(x) çiz, türev teğeti ve integral alanı gör', '#/lab/grafik', 'grafik plot fonksiyon turev integral teget'],
    ['Sürüklenebilir geometri', 'Keşfet · üçgen açıları ve birim çember', '#/lab/geometri', 'ucgen aci birim cember sin cos geometri'],
    ['Olasılık ve Monte Carlo π', 'Keşfet · zar deneyi ve nokta atışıyla π tahmini', '#/lab/olasilik', 'olasilik zar monte carlo pi deney'],
    ['Sayı laboratuvarı', 'Keşfet · Eratosthenes kalburu, asal çarpan ve taban çevirici', '#/lab/sayilar', 'asal carpan kalbur eratosthenes ikilik onaltilik taban'],
    ['Bilgi kartları', 'Matematiğin dili · 60 sembol kartı (aralıklı tekrar)', '#/dil/kartlar', 'flashcard kart sembol tekrar'],
    ['Sembol sözlüğü', 'Matematiğin dili · 60 sembolün aranabilir özeti', '#/dil/sozluk', 'sozluk sembol anlami'],
    ['Cümle okuma', 'Matematiğin dili · formülleri parça parça Türkçe oku', '#/dil/cumle', 'cumle okuma formul'],
    ['Formül kurma', 'Matematiğin dili · Türkçe cümleden taşlarla formül kur', '#/dil/yaz', 'formul kurma tas oyun'],
    ['60 sn Sembol Avı', 'Matematiğin dili · zamana karşı sembol hız oyunu', '#/dil/hiz', 'hiz oyunu sembol avi sure'],
    ['İlerleme panosu', '12 haftalık ısı haritası ve zayıf konular', '#/ilerleme', 'ilerleme isi haritasi zayif konu'],
    ['Defterim', 'Bitirdiğin derslerden biriken kural ve formül notları', '#/defter', 'defter not kural ozet'],
  ];
  for (const [title, sub, href, extra] of tools) {
    out.push({ kind: 'araç', title, sub, href, hay: trFold(`${title} ${sub} ${extra}`) });
  }

  for (const st of PLAN) {
    for (const m of st.modules) {
      for (const l of m.lessons) {
        out.push({
          kind: 'ders',
          title: l.title,
          sub: `${st.short} · ${m.title}`,
          href: `#/ogren/${l.id}`,
          hay: trFold(`${l.title} ${m.title} ${st.title} ${st.short}`),
        });
      }
    }
  }

  for (const sym of SYMBOLS) {
    const fam = familyOf(sym.family);
    out.push({
      kind: 'sembol',
      title: `${sym.name} (${sym.read})`,
      sub: `${fam.title} · ${sym.meaning}`,
      href: `#/dil/kartlar/${sym.id}`,
      hay: trFold(`${sym.name} ${sym.read} ${sym.meaning} ${sym.tex} ${sym.keywords ?? ''} ${fam.title}`),
    });
  }

  for (const sen of SENTENCES) {
    out.push({
      kind: 'cümle',
      title: sen.title,
      sub: sen.fullTr,
      href: `#/dil/cumle/${sen.id}`,
      hay: trFold(`${sen.title} ${sen.fullTr}`),
    });
  }

  for (const ev of EVENTS) {
    out.push({
      kind: 'tarih',
      title: ev.title,
      sub: `${ev.when}${ev.who ? ` · ${ev.who}` : ''}`,
      href: `#/tarih/${ev.id}`,
      hay: trFold(`${ev.title} ${ev.who ?? ''} ${ev.where ?? ''} ${ev.when}`),
    });
  }

  index = out;
  return out;
}

export function searchItems(query: string, limit = 24): SearchItem[] {
  const all = buildIndex();
  const q = trFold(query.trim());
  if (!q) return all.filter((x) => x.kind === 'araç').slice(0, limit);
  const terms = q.split(/\s+/).filter(Boolean);
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of all) {
    if (!terms.every((t) => item.hay.includes(t))) continue;
    const tFold = trFold(item.title);
    let score = 0;
    if (tFold === q) score += 100;
    else if (tFold.startsWith(q)) score += 60;
    else if (tFold.includes(q)) score += 35;
    if (item.kind === 'araç') score += 12;
    else if (item.kind === 'sembol') score += 8;
    else if (item.kind === 'ders') score += 6;
    scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

export function openSearch(app: App) {
  let active = 0;
  let items = searchItems('');

  const input = h('input', {
    class: 'search-in',
    type: 'search',
    placeholder: 'Ders, sembol, tarih veya araç ara... (ör. türev, ∀, Pisagor, grafik)',
    'aria-label': 'Uygulama içinde ara',
    autocomplete: 'off',
  });
  const list = h('div', { class: 'search-list', role: 'listbox', 'aria-label': 'Arama sonuçları' });
  const count = h('p', { class: 'p-note search-meta' });

  const goItem = (it: SearchItem) => {
    dlg.close();
    app.go(it.href);
  };

  const draw = () => {
    items = searchItems(input.value, 24);
    active = Math.min(active, Math.max(0, items.length - 1));
    count.textContent = input.value.trim() ? `${items.length} sonuç` : 'Hızlı erişim araçları — aramak için yaz';
    clear(
      list,
      ...(items.length
        ? items.map((it, idx) =>
            h(
              'button',
              {
                class: `search-row ${idx === active ? 'on' : ''}`.trim(),
                type: 'button',
                role: 'option',
                'aria-selected': String(idx === active),
                onclick: () => goItem(it),
              },
              h('span', { class: `search-k sk-${it.kind}` }, it.kind),
              h('span', { class: 'search-tx' }, h('strong', {}, it.title), h('span', { class: 'search-sub' }, it.sub)),
            ),
          )
        : [h('p', { class: 'p-note search-empty' }, 'Eşleşen sonuç bulunamadı.')]),
    );
  };

  input.addEventListener('input', () => {
    active = 0;
    draw();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      active = (active + 1) % items.length;
      draw();
      list.children[active]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      active = (active - 1 + items.length) % items.length;
      draw();
      list.children[active]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items[active]) {
      e.preventDefault();
      goItem(items[active]);
    }
  });

  const body = h(
    'div',
    { class: 'search-box' },
    input,
    count,
    list,
    h('p', { class: 'p-note search-hint' }, 'Kısayol: ', h('kbd', {}, 'Ctrl+K'), ' veya ', h('kbd', {}, '/'), ' · ', h('kbd', {}, '↑↓'), ' seç · ', h('kbd', {}, 'Enter'), ' aç'),
  );
  const dlg = dialog('Hızlı arama', body, { cls: 'search-dlg' });
  draw();
  input.focus();
}

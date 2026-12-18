// The shell: top bar, routes (#/ogren, #/pratik, #/tekrar, #/test, #/lab, #/tarih, #/defter, #/ilerleme), dialogs and the toast.
import { isAvailable } from '../content';
import { dueIds } from '../core/review';
import { clear, h } from './dom';
import { historyView } from './history';
import { labView } from './lab';
import { langView } from './lang';
import { learnView } from './learn';
import { mapView } from './map';
import { notebookView, progressView } from './notebook';
import { onboarding } from './onboarding';
import { practiceHome, practiceView, reviewView } from './practice';
import { openSearch } from './search';
import { openSettings, resetProgress } from './settings';
import { S, applyPrefs, save, streak, today } from './store';
import { testView } from './test';

export interface View {
  el: HTMLElement;
  /** shown in the browser tab */
  title: string;
  destroy?: () => void;
  /** a key that no input field took; true = the view used it */
  key?: (e: KeyboardEvent) => boolean | void;
}

export interface App {
  go(hash: string): void;
  toast(msg: string): void;
  /** draws the top bar again (the review counter, the streak) */
  refresh(): void;
  /** draws the current view again */
  reload(): void;
}

const NAME = 'Matematik Kadıköy';
const TABS: [string, string][] = [
  ['ogren', 'Öğren'],
  ['pratik', 'Pratik'],
  ['test', 'Test'],
  ['lab', 'Keşfet'],
  ['tarih', 'Tarih'],
];

/** A modal window on the native <dialog>: focus, Esc and the backdrop come from the browser. */
export function dialog(title: string, body: HTMLElement, o: { cls?: string; onClose?: () => void } = {}): HTMLDialogElement {
  const close = h('button', { class: 'btn ghost small', type: 'button', 'aria-label': 'Kapat', onclick: () => dlg.close() }, 'Kapat');
  const dlg = h('dialog', { class: `modal ${o.cls ?? ''}`.trim(), closedby: 'any' }, h('div', { class: 'modal-head' }, h('h2', {}, title), close), body);
  // browsers without `closedby`: a press on the backdrop closes the dialog
  dlg.addEventListener('pointerdown', (e) => {
    if (e.target !== dlg || 'closedBy' in HTMLDialogElement.prototype) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });
  dlg.addEventListener('close', () => {
    dlg.remove();
    o.onClose?.();
  });
  document.body.append(dlg);
  dlg.showModal();
  return dlg;
}

/** asks before an action that cannot be undone */
export function confirmBox(o: { title: string; text: string; yes: string; no?: string; danger?: boolean }): Promise<boolean> {
  return new Promise((resolve) => {
    let answer = false;
    const yes = h('button', { class: `btn ${o.danger ? 'danger' : 'primary'}`, type: 'button', onclick: () => ((answer = true), dlg.close()) }, o.yes);
    const no = h('button', { class: 'btn ghost', type: 'button', autofocus: true, onclick: () => dlg.close() }, o.no ?? 'Vazgeç');
    const dlg = dialog(o.title, h('div', {}, h('p', { class: 'modal-text' }, o.text), h('div', { class: 'modal-actions' }, no, yes)), { cls: 'small', onClose: () => resolve(answer) });
  });
}

export function start(root: HTMLElement) {
  applyPrefs();
  let view: View | null = null;
  let toastEl: HTMLElement | null = null;
  let toastTimer = 0;

  const top = h('header', { class: 'top' });
  const slot = h('main', { class: 'view', id: 'view' });

  const app: App = {
    go(hash) {
      if (location.hash === hash) route();
      else location.hash = hash;
    },
    toast(msg) {
      toastEl?.remove();
      clearTimeout(toastTimer);
      toastEl = h('div', { class: 'toast', role: 'status' }, msg);
      document.body.append(toastEl);
      toastTimer = window.setTimeout(() => toastEl?.remove(), 3200);
    },
    refresh: drawTop,
    reload: route,
  };

  const searchBtn = h(
    'button',
    { class: 'btn ghost small search-btn', type: 'button', 'aria-label': 'Ara (Ctrl+K)', title: 'Hızlı arama (Ctrl+K veya /)', onclick: () => openSearch(app) },
    h('span', { class: 'ico ico-search', 'aria-hidden': 'true' }),
    h('span', { class: 'search-lbl' }, 'Ara'),
    h('kbd', { class: 'search-kbd' }, 'Ctrl+K'),
  );

  function drawTop() {
    const tab = location.hash.split('/')[1] || 'ogren';
    const due = dueIds(S.review, today()).filter(isAvailable).length;
    const days = streak();
    clear(
      top,
      h('a', { class: 'brand', href: '#/ogren', 'aria-label': `${NAME}: dersler` }, h('span', { class: 'logo-mark', 'aria-hidden': 'true' }, 'π'), h('span', { class: 'brand-name' }, NAME)),
      h(
        'nav',
        { class: 'tabs', 'aria-label': 'Bölümler' },
        ...TABS.map(([id, label]) =>
          h(
            'a',
            { class: `tab ${tab === id || (id === 'pratik' && tab === 'tekrar') || (id === 'ogren' && tab === 'dil') ? 'on' : ''}`.trim(), href: `#/${id}`, 'aria-current': tab === id ? 'page' : undefined },
            label,
            id === 'pratik' && due > 0 ? h('span', { class: 'badge', 'aria-label': `${due} ders tekrar bekliyor` }, String(due)) : null,
          ),
        ),
      ),
      h('span', { class: 'spacer' }),
      days > 1 ? h('a', { class: 'streak', href: '#/ilerleme', title: 'Çalışma panosunu aç' }, `${days} gün üst üste`) : null,
      searchBtn,
      menuBtn,
    );
  }

  // the three-line menu at the top right: dashboard, notebook, settings and progress reset
  const menu = h('div', { class: 'menu-pop', id: 'main-menu', popover: 'auto', role: 'menu', 'aria-label': 'Menü' });
  const item = (ico: string, label: string, fn: () => void, cls = '') =>
    h('button', { class: `menu-i ${cls}`.trim(), type: 'button', role: 'menuitem', onclick: () => (menu.hidePopover(), fn()) }, h('span', { class: `ico ico-${ico}`, 'aria-hidden': 'true' }), h('span', {}, label));
  menu.append(
    item('chart', 'İlerleme panosu', () => app.go('#/ilerleme')),
    item('book', 'Defterim', () => app.go('#/defter')),
    item('gear', 'Ayarlar', () => openSettings(app)),
    h('hr', { class: 'menu-sep' }),
    item('reset', 'İlerlemeyi sıfırla', () => void resetProgress(app), 'danger'),
  );
  document.body.append(menu);
  const menuBtn = h('button', { class: 'btn ghost small menu-btn', type: 'button', 'aria-label': 'Menü', 'aria-haspopup': 'menu', 'aria-controls': 'main-menu', popovertarget: 'main-menu' }, h('span', { class: 'ico ico-menu', 'aria-hidden': 'true' }));
  menu.addEventListener('toggle', (e) => {
    const open = (e as ToggleEvent).newState === 'open';
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      const r = menuBtn.getBoundingClientRect();
      menu.style.top = `${r.bottom + 6}px`;
      menu.style.right = `${Math.max(8, innerWidth - r.right)}px`;
      (menu.querySelector('.menu-i') as HTMLElement | null)?.focus();
    }
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = [...menu.querySelectorAll<HTMLElement>('.menu-i')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
    e.preventDefault();
  });

  function pick(): View {
    const [, sec = '', ...rest] = location.hash.split('/');
    const arg = rest.map(decodeURIComponent).join('/');
    switch (sec) {
      case 'ogren':
        return arg && isAvailable(arg) ? learnView(app, arg) : mapView(app);
      case 'dil':
        return langView(app, arg);
      case 'pratik':
        return arg ? practiceView(app, arg) : practiceHome(app);
      case 'tekrar':
        return reviewView(app);
      case 'test':
        return testView(app, arg);
      case 'lab':
        return labView(app, arg);
      case 'tarih':
        return historyView(app, arg);
      case 'defter':
        return notebookView(app);
      case 'ilerleme':
        return progressView(app);
      default:
        return S.cur && isAvailable(S.cur) ? learnView(app, S.cur) : mapView(app);
    }
  }

  function route() {
    view?.destroy?.();
    view = null;
    document.querySelectorAll('dialog[open]').forEach((d) => (d as HTMLDialogElement).close());
    if (!S.onboarded) {
      document.title = NAME;
      clear(
        root,
        onboarding((first) => {
          S.onboarded = true;
          save();
          clear(root, top, slot);
          app.go(first ? `#/ogren/${first}` : '#/ogren');
        }),
      );
      return;
    }
    if (!top.isConnected) clear(root, top, slot);
    view = pick();
    document.title = `${view.title} · ${NAME}`;
    drawTop();
    clear(slot, view.el);
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    // Ctrl+K / Cmd+K opens global search anywhere once onboarded
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      if (S.onboarded && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        openSearch(app);
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    const t = e.target as HTMLElement | null;
    const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    if (typing) return;
    if (e.key === '/' && S.onboarded) {
      e.preventDefault();
      openSearch(app);
      return;
    }
    // Enter and Space on a button or a link do their own work
    if ((e.key === 'Enter' || e.key === ' ') && t && (t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SUMMARY')) return;
    if (view?.key?.(e)) e.preventDefault();
  });
  route();
}

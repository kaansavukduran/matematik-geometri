// Ayarlar: progress, the keypad choice, the learner's own data (export, import, reset).
import { SYMBOLS } from '../content/lang';
import { PLAN } from '../content/plan';
import { confirmBox, dialog, type App } from './app';
import { h } from './dom';
import { sfx } from './sfx';
import { S, applyPrefs, exportText, importText, isDone, resetAll, save, streak, today } from './store';

/** asks first; then deletes finished lessons, the review plan and test results */
export async function resetProgress(app: App): Promise<boolean> {
  const ok = await confirmBox({ title: 'İlerlemeyi sıfırla', text: 'Bitirdiğin dersler, tekrar takvimi ve test sonuçları silinir. Bu işlem geri alınamaz.', yes: 'Sıfırla', danger: true });
  if (!ok) return false;
  resetAll();
  document.querySelectorAll('dialog[open]').forEach((d) => (d as HTMLDialogElement).close());
  history.replaceState(null, '', '#/');
  app.reload();
  app.toast('İlerleme sıfırlandı.');
  return true;
}

function seg<T extends string>(name: string, label: string, cur: T, opts: readonly (readonly [T, string])[], onChange: (v: T) => void): HTMLElement {
  return h(
    'div',
    { class: 'seg', role: 'radiogroup', 'aria-label': label },
    ...opts.map(([v, text]) => {
      const input = h('input', { type: 'radio', name, value: v, checked: cur === v });
      input.addEventListener('change', () => onChange(v));
      return h('label', { class: 'seg-o' }, input, h('span', {}, text));
    }),
  );
}

export function openSettings(app: App) {
  const rows = PLAN.map((s) => {
    const total = s.modules.reduce((n, m) => n + m.lessons.length, 0);
    const done = s.modules.reduce((n, m) => n + m.lessons.filter((l) => isDone(l.id)).length, 0);
    return h('li', {}, h('span', { class: 'st-t' }, s.title), h('span', { class: 'prog-bar' }, h('i', { style: `width:${Math.round((100 * done) / total)}%` })), h('span', { class: 'st-n' }, `${done}/${total}`));
  });

  const themeSeg = seg(
    'theme',
    'Tema',
    S.theme,
    [
      ['dark', 'Koyu'],
      ['light', 'Kâğıt (açık)'],
    ] as const,
    (v) => {
      S.theme = v;
      applyPrefs();
      save();
    },
  );

  const fontSeg = seg(
    'fontSize',
    'Yazı boyutu',
    S.fontSize,
    [
      ['normal', 'Rahat'],
      ['large', 'Büyük'],
    ] as const,
    (v) => {
      S.fontSize = v;
      applyPrefs();
      save();
    },
  );

  const soundSeg = seg(
    'sound',
    'Ses efektleri',
    S.sound ? 'on' : 'off',
    [
      ['off', 'Kapalı'],
      ['on', 'Açık'],
    ] as const,
    (v) => {
      S.sound = v === 'on';
      save();
      if (S.sound) sfx.ok();
    },
  );

  const pad = seg(
    'keypad',
    'Sayı tuşları',
    S.keypad,
    [
      ['auto', 'Otomatik'],
      ['on', 'Açık'],
      ['off', 'Kapalı'],
    ] as const,
    (v) => {
      S.keypad = v;
      save();
      app.reload();
    },
  );

  const file = h('input', { type: 'file', accept: 'application/json,.json', class: 'hidden', 'aria-hidden': 'true', tabindex: '-1' });
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (!f) return;
    const ok = importText(await f.text());
    app.toast(ok ? 'Kayıt yüklendi.' : 'Bu dosya bir Matematik Kadıköy kaydı değil.');
    if (ok) {
      dlg.close();
      app.reload();
    }
  });

  const exportIt = () => {
    const url = URL.createObjectURL(new Blob([exportText()], { type: 'application/json' }));
    const a = h('a', { href: url, download: `matematik-kadikoy-${today()}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    app.toast('Kayıt dosyası indirildi.');
  };

  const reset = async () => {
    if (await resetProgress(app)) dlg.close();
  };

  const days = streak();
  const knownSyms = SYMBOLS.filter((s) => s.id in S.knownSym).length;
  const dlg = dialog(
    'Ayarlar',
    h(
      'div',
      { class: 'settings' },
      h('h3', { class: 'set-h' }, 'Görünüm ve ses'),
      h('div', { class: 'set-grid' }, h('div', {}, h('p', { class: 'p-note' }, 'Tema'), themeSeg), h('div', {}, h('p', { class: 'p-note' }, 'Yazı boyutu'), fontSeg), h('div', {}, h('p', { class: 'p-note' }, 'Ses efektleri'), soundSeg)),
      h('h3', { class: 'set-h' }, 'Sayı tuşları'),
      h('p', { class: 'p-note' }, 'Cevap yazarken ekranda çıkan tuş takımı. Otomatik: yalnız dokunmatik ekranda.'),
      pad,
      h('h3', { class: 'set-h' }, 'İlerleme'),
      h('ul', { class: 'st-list' }, ...rows),
      h('p', { class: 'p-note' }, `${days > 0 ? `${days} gündür üst üste çalışıyorsun. ` : ''}${Object.keys(S.review).length} ders tekrar takviminde · ${knownSyms}/${SYMBOLS.length} sembol kartı biliniyor.`),
      h('h3', { class: 'set-h' }, 'Kaydım'),
      h('p', { class: 'p-note' }, 'Kayıt yalnız bu tarayıcıda durur. Başka cihaza taşımak için dosya olarak indir, orada yükle.'),
      h('div', { class: 'set-row' }, h('button', { class: 'btn', type: 'button', onclick: exportIt }, 'Dosyaya indir'), h('button', { class: 'btn', type: 'button', onclick: () => file.click() }, 'Dosyadan yükle'), h('button', { class: 'btn danger', type: 'button', onclick: () => void reset() }, 'İlerlemeyi sıfırla'), file),
      h('p', { class: 'p-note about' }, `Matematik Kadıköy ${__VERSION__} · açık kaynak · formüller KaTeX ile çizilir.`),
    ),
  );
}

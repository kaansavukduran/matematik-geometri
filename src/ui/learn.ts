// Öğren: one lesson, one small step on the screen at a time.
import { isAvailable, loadLesson } from '../content';
import { eventsOfLesson } from '../content/history';
import { nextLesson, where } from '../content/plan';
import type { Example, Explain, Input, Lesson, Quiz, Step, Tag } from '../content/types';
import { judge, showAnswer } from '../core/judge';
import { enroll } from '../core/review';
import { keypad, numBox, options, useKeypad, type Options } from './answer';
import { dialog, type App, type View } from './app';
import { clear, h, line, text } from './dom';
import { sfx } from './sfx';
import { S, save, today, touchDay } from './store';
import { headRow, work } from './work';

const TAGS: Record<Tag, string> = { neden: 'Neden?', dikkat: 'Dikkat', tarih: 'Tarih', kullanim: 'Nerede kullanılır?', ozet: 'Özet' };

/** the rules that the lesson taught up to step `upto`, as a list */
export function notebook(lesson: Lesson, upto: number): HTMLElement | null {
  const rules = lesson.steps.slice(0, upto + 1).flatMap((s) => (s.k === 'explain' && s.rule ? [s.rule] : []));
  if (!rules.length) return null;
  return h('ol', { class: 'nb' }, ...rules.map((r) => h('li', {}, text(r))));
}

export function learnView(app: App, id: string): View {
  const w = where(id)!;
  const W = work(w.stage.id);
  let lesson: Lesson | null = null;
  let i = 0;
  let max = 0;
  let hard = 0;
  let finished = false;
  /** the keys of the step on the screen */
  let keys: (e: KeyboardEvent) => boolean = () => false;

  const toMap = () => app.go('#/ogren');
  const primary = (label: string, fn: () => void, disabled = false) => h('button', { class: 'btn primary', type: 'button', disabled, onclick: fn }, label);
  const back = () => h('button', { class: 'btn ghost', type: 'button', disabled: i === 0 && !finished, onclick: prev }, 'Geri');

  function persist() {
    S.prog[id] = { i, max };
    save();
  }

  function prev() {
    if (finished) finished = false;
    else if (i > 0) i--;
    persist();
    render();
  }

  function next() {
    if (!lesson) return;
    touchDay();
    if (i >= lesson.steps.length - 1) return finish();
    i++;
    max = Math.max(max, i);
    persist();
    render();
  }

  function finish() {
    if (!lesson) return;
    finished = true;
    max = lesson.steps.length - 1;
    if (!S.done[id]) S.done[id] = { at: Date.now(), hard };
    S.review[id] = enroll(S.review[id], today());
    const nx = following();
    S.cur = nx ?? id;
    persist();
    app.refresh();
    render();
  }

  /** the next lesson that has a file */
  function following(): string | null {
    for (let n = nextLesson(id); n; n = nextLesson(n)) if (isAvailable(n)) return n;
    return null;
  }

  function openNotebook() {
    if (!lesson) return;
    const nb = notebook(lesson, finished ? lesson.steps.length : max);
    dialog('Defter', h('div', { class: 'nb-wrap' }, h('p', { class: 'p-note' }, w.lesson.title), nb ?? h('p', { class: 'modal-text' }, 'Bu derste henüz bir kural yazılmadı. Kurallar, adımları geçtikçe buraya eklenir.')));
  }

  function head(step: number, total: number) {
    clear(
      W.head,
      ...headRow({
        crumb: `${w.stage.short} · ${w.module.title}`,
        crumbLabel: 'Ders listesine dön',
        onCrumb: toMap,
        title: w.lesson.title,
        done: step,
        total,
        counter: finished ? 'Bitti' : `Adım ${step + 1}/${total}`,
        tools: [
          w.stage.id === 'dil' ? h('a', { class: 'btn ghost small', href: '#/dil/kartlar' }, 'Kartlar') : null,
          h('button', { class: 'btn ghost small nb-btn', type: 'button', onclick: openNotebook }, 'Defter'),
        ],
      }),
    );
  }

  function board(step: Step | null) {
    if (!lesson) return;
    const nb = notebook(lesson, finished ? lesson.steps.length : max);
    const fallback = nb ? h('div', { class: 'note' }, h('h2', { class: 'note-t' }, 'Defter'), nb) : h('div', { class: 'note' }, h('h2', { class: 'note-t' }, 'Bu derste'), h('p', { class: 'note-goal' }, lesson.goal));
    W.barTitle.textContent = step?.viz ? 'Tahta' : nb ? 'Defter' : 'Hedef';
    W.board(step?.viz, fallback);
  }

  function render() {
    if (!lesson) return;
    const total = lesson.steps.length;
    keys = () => false;
    if (finished) {
      head(total, total);
      board(null);
      doneScreen();
    } else {
      const step = lesson.steps[i];
      head(i, total);
      board(step);
      if (step.k === 'explain') explain(step);
      else if (step.k === 'example') example(step);
      else if (step.k === 'quiz') quiz(step);
      else input(step);
    }
    W.body.scrollTop = 0;
    W.fit();
  }

  // ---------------------------------------------------------------- step kinds
  function tagRow(tag: Tag | 'ornek', when?: string, who?: string) {
    const label = tag === 'ornek' ? 'Örnek' : TAGS[tag];
    const extra = [when, who].filter(Boolean).join(' · ');
    return h('p', { class: `tag tag-${tag}` }, h('span', { class: 'tag-l' }, label), extra ? h('span', { class: 'tag-x' }, extra) : null);
  }

  function explain(step: Explain) {
    clear(W.body, step.tag ? tagRow(step.tag, step.when, step.who) : null, text(step.text, 'lead'));
    const go = primary(i === lesson!.steps.length - 1 ? 'Dersi bitir' : 'Devam', next);
    clear(W.actions, back(), go);
    keys = (e) => (e.key === 'Enter' ? (go.click(), true) : false);
    W.body.focus({ preventScroll: true });
  }

  function example(step: Example) {
    const seen = i < max;
    let shown = seen ? step.lines.length : 0;
    const list = h('ol', { class: 'sol' });
    const go = primary('', () => {
      if (shown < step.lines.length) {
        shown++;
        draw();
        W.reveal();
      } else next();
    });
    const draw = () => {
      clear(list, ...step.lines.slice(0, shown).map((l) => h('li', {}, line(l))));
      list.hidden = shown === 0;
      go.textContent = shown === 0 ? 'Çözümü göster' : shown < step.lines.length ? `Sonraki satır (${shown}/${step.lines.length})` : i === lesson!.steps.length - 1 ? 'Dersi bitir' : 'Devam';
    };
    draw();
    clear(W.body, tagRow('ornek'), text(step.text, 'lead'), list);
    clear(W.actions, back(), go);
    keys = (e) => (e.key === 'Enter' ? (go.click(), true) : false);
    W.body.focus({ preventScroll: true });
  }

  function quiz(step: Quiz) {
    const fb = h('div', { class: 'fb-slot', 'aria-live': 'polite' });
    const go = primary(i === lesson!.steps.length - 1 ? 'Dersi bitir' : 'Devam', next, true);
    let tries = 0;
    let solved = false;
    const opts: Options = options(step.options, (k) => {
      if (solved) return;
      if (k === step.answer) return sfx.ok(), settle(true, [k]);
      sfx.wrong();
      tries++;
      const b = opts.buttons[k];
      b.classList.add('wrongpick', 'shake');
      b.disabled = true;
      const left = opts.buttons.filter((x) => !x.disabled).length;
      if (tries >= 2 || left <= 1) settle(false, [k, step.answer]);
      else clear(fb, h('p', { class: 'fb err' }, 'Bu değil. Bir daha dene.'));
      W.fit();
    });
    const settle = (first: boolean, keep: number[]) => {
      solved = true;
      if (!first) hard++;
      opts.buttons[step.answer].classList.add('right');
      opts.lock();
      opts.keep(keep);
      clear(fb, h('p', { class: `fb ${first ? 'ok' : 'info'}` }, first ? (tries ? 'Doğru. Şimdi oldu.' : 'Doğru!') : 'Doğru cevap işaretli.'), text(step.why, 'explain'));
      go.disabled = false;
      max = Math.max(max, Math.min(i + 1, lesson!.steps.length - 1));
      go.focus({ preventScroll: true });
      W.reveal();
    };
    clear(W.body, text(step.text, 'lead'), opts.el, fb);
    clear(W.actions, back(), go);
    if (i < max) settle(true, [step.answer]);
    keys = (e) => {
      if (e.key === 'Enter' && !go.disabled) return go.click(), true;
      const k = opts.ofKey(e.key);
      if (!solved && k >= 0 && !opts.buttons[k].disabled) return opts.buttons[k].click(), true;
      return false;
    };
    if (i >= max) W.body.focus({ preventScroll: true });
  }

  function input(step: Input) {
    const fb = h('div', { class: 'fb-slot', 'aria-live': 'polite' });
    const last = i === lesson!.steps.length - 1;
    const pad = useKeypad();
    let wrong = 0;
    let hints = 0;
    const box = numBox({ unit: step.unit, onEnter: () => check() });

    const solvedView = (how: 'ok' | 'shown' | 'seen') => {
      max = Math.max(max, Math.min(i + 1, lesson!.steps.length - 1));
      const answer = h('p', { class: 'answer' }, 'Cevap: ', h('strong', {}, showAnswer(step.answer)), step.unit ? ` ${step.unit}` : '');
      clear(fb, how === 'seen' ? null : h('p', { class: `fb ${how === 'ok' ? 'ok' : 'info'}` }, how === 'ok' ? 'Doğru!' : 'Çözüm aşağıda. Bir sonraki sefer sen yaparsın.'), text(step.solution, 'explain'));
      box.el.replaceWith(answer);
      const go = primary(last ? 'Dersi bitir' : 'Devam', next);
      clear(W.actions, back(), go);
      W.root.classList.remove('typing');
      keys = (e) => (e.key === 'Enter' ? (go.click(), true) : false);
      if (how !== 'seen') go.focus({ preventScroll: true });
      W.reveal();
    };

    const hint = () => {
      if (hints < step.hints.length) {
        hints++;
        clear(fb, h('div', { class: 'hint' }, h('span', { class: 'hint-l' }, `İpucu ${hints}/${step.hints.length}`), text(step.hints[hints - 1])));
        drawActions();
        W.reveal();
      } else {
        hard++;
        solvedView('shown');
      }
    };

    function check() {
      const typed = box.value();
      if (!typed) return box.shake();
      const v = judge(typed, step.answer, step.lowest);
      if (v === 'ok') return sfx.ok(), solvedView('ok');
      sfx.wrong();
      box.shake();
      if (v === 'bad') clear(fb, h('p', { class: 'fb info' }, 'Bir sayı yaz. Örnek: 12, 2,5 veya 3/4.'));
      else if (v === 'reduce') clear(fb, h('p', { class: 'fb info' }, 'Değer doğru. Şimdi kesri sadeleştir.'));
      else {
        wrong++;
        if (wrong === 1) hard++;
        if (hints < step.hints.length) return hint();
        clear(fb, h('p', { class: 'fb err' }, 'Olmadı. Bir daha dene ya da çözüme bak.'));
        drawActions();
      }
      W.reveal();
    }

    const helpLabel = () => (hints < step.hints.length ? 'İpucu' : 'Çözüm');
    function drawActions() {
      if (pad) {
        clear(
          W.actions,
          keypad(box, [
            { label: 'Geri', fn: prev, aria: 'Önceki adım' },
            { label: helpLabel(), fn: hint },
            { label: 'Kontrol et', fn: check, span: 2, primary: true },
          ]),
        );
      } else {
        clear(W.actions, back(), h('button', { class: 'btn ghost', type: 'button', onclick: hint }, helpLabel()), primary('Kontrol et', check));
      }
    }

    clear(W.body, text(step.text, 'lead'), box.el, fb);
    if (i < max) return solvedView('seen');
    W.root.classList.toggle('typing', pad);
    drawActions();
    keys = (e) => {
      if (e.key === 'Enter') return check(), true;
      // a number key starts the answer even when the box is not in focus
      if (/^[0-9,./-]$/.test(e.key)) return box.set(box.input.value + e.key), box.input.focus({ preventScroll: true }), true;
      if (e.key === 'Backspace') return box.set(box.input.value.slice(0, -1)), true;
      return false;
    };
    box.focus();
  }

  function doneScreen() {
    sfx.win();
    const nx = following();
    const ev = eventsOfLesson(id)[0];
    const nw = nx ? where(nx)! : null;
    clear(
      W.body,
      h(
        'div',
        { class: 'done-box done-pop' },
        h('div', { class: 'big-ok', 'aria-hidden': 'true' }, '✓'),
        h('h2', {}, 'Ders tamam'),
        h('p', { class: 'done-goal' }, lesson!.goal),
        h('p', { class: 'p-note' }, 'Bu ders yarın Tekrar bölümüne gelir. Kuralların da Defterim sayfasına eklendi.'),
        h('div', { class: 'done-links' }, h('a', { class: 'link', href: '#/defter' }, 'Defterimi aç'), ev ? h('a', { class: 'link', href: `#/tarih/${ev.id}` }, `Bu konunun tarihi: ${ev.title}`) : null),
      ),
    );
    const go = nw ? primary(nw.module === w.module ? 'Sonraki ders' : 'Sonraki ünite', () => app.go(`#/ogren/${nx}`)) : primary('Ders listesi', toMap);
    clear(W.actions, back(), h('a', { class: 'btn', href: `#/pratik/${id}` }, 'Pratik yap'), go);
    W.root.classList.remove('typing');
    keys = (e) => (e.key === 'Enter' ? (go.click(), true) : false);
    go.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- start
  clear(W.head, ...headRow({ crumb: `${w.stage.short} · ${w.module.title}`, onCrumb: toMap, title: w.lesson.title, done: 0, total: 1, counter: '' }));
  clear(W.body, h('p', { class: 'p-note' }, 'Ders yükleniyor…'));
  W.board(null, null);
  void loadLesson(id).then((l) => {
    if (!l) {
      clear(W.body, h('p', { class: 'fb err' }, 'Bu ders açılamadı.'), h('a', { class: 'btn', href: '#/ogren' }, 'Ders listesi'));
      return;
    }
    lesson = l;
    const last = l.steps.length - 1;
    const p = S.prog[id];
    max = S.done[id] ? last : Math.min(p?.max ?? 0, last);
    i = Math.min(p?.i ?? 0, max);
    // a finished lesson opens from the start, with every step open
    if (S.done[id] && i >= last) i = 0;
    S.cur = id;
    S.stage = w.stage.id;
    persist();
    render();
  });

  return { el: W.root, title: w.lesson.title, destroy: W.destroy, key: (e) => keys(e) };
}

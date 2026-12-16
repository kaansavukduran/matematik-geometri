// The first run: what the app is, then where to start. A short level check is optional.
import { availableIds, hasModule, loadLessons } from '../content';
import { PLAN, stagePlan, where } from '../content/plan';
import type { StageId } from '../content/types';
import { makeItem, type Item } from '../core/exam';
import { rng } from '../core/rng';
import { renderViz } from '../viz';
import { options } from './answer';
import { clear, h, text } from './dom';
import { S, save } from './store';

const PER_STAGE = 3;
const PASS = 2;

const firstOf = (stage: StageId): string | null => availableIds().find((id) => where(id)!.stage.id === stage) ?? null;
const stageReady = (stage: StageId) => stagePlan(stage).modules.some((m) => hasModule(stage, m.file));

export function onboarding(done: (firstLesson: string | null) => void): HTMLElement {
  const card = h('div', { class: 'ob' });
  const wrap = h('div', { class: 'ob-wrap' }, card);
  let picked: StageId = S.stage;

  const dots = (n: number) => h('div', { class: 'ob-dots', 'aria-hidden': 'true' }, ...[0, 1].map((i) => h('span', { class: i === n ? 'on' : i < n ? 'past' : '' })));

  function welcome() {
    const go = h('button', { class: 'btn primary', type: 'button', onclick: () => choose() }, 'Başla');
    clear(
      card,
      dots(0),
      h('h1', {}, h('span', { class: 'logo-mark', 'aria-hidden': 'true' }, 'π'), ' Matematik Kadıköy'),
      h('p', { class: 'ob-tag' }, 'Saymaktan türeve: matematik ve geometri, küçük adımlarla.'),
      h(
        'ul',
        { class: 'ob-list' },
        h('li', {}, 'Her ekranda tek bir küçük adım var. Okursun, denersin, geçersin.'),
        h('li', {}, 'Her konuda iki soru cevaplanır: bu fikir ne zaman bulundu, bugün nerede kullanılıyor?'),
        h('li', {}, 'Öğren, Pratik ve Test ayrı bölümlerdir. Kaydın yalnız bu cihazda durur.'),
      ),
      h('div', { class: 'ob-nav' }, h('span', {}), go),
    );
    go.focus({ preventScroll: true });
  }

  function choose(suggest?: StageId) {
    if (suggest) picked = suggest;
    const cards = PLAN.map((s) =>
      h(
        'button',
        { class: `ob-card ${s.id === picked ? 'picked' : ''}`.trim(), type: 'button', 'aria-pressed': String(s.id === picked), onclick: () => ((picked = s.id), choose()) },
        h('span', { class: 'ob-card-t' }, s.title, s.id === suggest ? h('span', { class: 'chip ready' }, 'önerilen') : null, stageReady(s.id) ? null : h('span', { class: 'chip soon' }, 'hazırlanıyor')),
        h('span', { class: 'ob-card-d' }, s.blurb),
      ),
    );
    clear(
      card,
      dots(1),
      h('h2', {}, 'Nereden başlayalım?'),
      h('p', { class: 'ob-note' }, suggest ? 'Öneri cevaplarına göre seçildi. İstersen başka bir kademe seç.' : 'Emin değilsen İlkokul ile başla. Bütün dersler açıktır; yerini sonra değiştirebilirsin.'),
      h('div', { class: 'ob-grid' }, ...cards),
      h(
        'div',
        { class: 'ob-nav' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => void levelCheck() }, 'Seviyemi ölç'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => ((S.stage = picked), save(), done(firstOf(picked))) }, `${stagePlan(picked).short} ile başla`),
      ),
    );
  }

  /** Three questions for each stage, from the easiest stage up. The first stage with fewer than two right answers is the suggestion. */
  async function levelCheck() {
    const stages = (['ilkokul', 'ortaokul', 'tyt', 'ayt'] as StageId[]).filter(stageReady);
    if (!stages.length) return choose();
    const r = rng(Date.now() >>> 0);
    let si = 0;
    let qi = 0;
    let right = 0;
    let items: Item[] = [];

    const load = async () => {
      const ids = availableIds().filter((id) => where(id)!.stage.id === stages[si]);
      // three lessons spread over the stage: early, middle, late
      const pickIds = [0.15, 0.5, 0.85].map((f) => ids[Math.min(ids.length - 1, Math.floor(f * ids.length))]);
      const lessons = await loadLessons([...new Set(pickIds)]);
      items = [];
      for (let n = 0; items.length < PER_STAGE && n < 12; n++) {
        const l = lessons[n % lessons.length];
        if (!l?.gens.length) continue;
        const it = makeItem(l.id, r.pick(l.gens), r, 2, stagePlan(stages[si]).options);
        if (it) items.push(it);
      }
    };

    const finish = () => choose(stages[Math.min(si, stages.length - 1)]);

    const ask = () => {
      const it = items[qi];
      if (!it) return finish();
      const total = stages.length * PER_STAGE;
      const opts = options(it.options, (p) => {
        if (p === it.right) right++;
        void step();
      });
      clear(
        card,
        h('p', { class: 'ob-note' }, `Seviye ölçümü · ${stagePlan(stages[si]).short} · soru ${si * PER_STAGE + qi + 1}/${total}`),
        text(it.q.text, 'lead'),
        it.q.viz ? h('div', { class: 'ob-viz' }, renderViz(it.q.viz)) : null,
        opts.el,
        h('div', { class: 'ob-nav' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => choose() }, 'Ölçümü bırak'), h('button', { class: 'btn', type: 'button', onclick: () => void step() }, 'Bilmiyorum')),
      );
    };

    const step = async () => {
      qi++;
      if (qi < items.length) return ask();
      if (right < PASS || si === stages.length - 1) return finish();
      si++;
      qi = 0;
      right = 0;
      await load();
      ask();
    };

    clear(card, h('p', { class: 'ob-note' }, 'Sorular hazırlanıyor…'));
    await load();
    ask();
  }

  welcome();
  return wrap;
}

// Content rules as code. The test (tests/content.test.ts) runs them for every lesson file.
// A rule protects the learner: short steps, working formulas, drawings that render, questions with one right answer.
import { mathErrors, md, mdInline, plain } from '../core/md';
import { parseNum } from '../core/num';
import { rng } from '../core/rng';
import { vizErrors, vizHtml } from '../viz';
import type { Lesson, Md, Question, Step, Visual } from './types';

export const LIMITS = {
  /** characters of plain text in one step (formulas count as their letters) */
  stepText: 330,
  optionText: 90,
  whyText: 260,
  hintText: 200,
  solutionText: 340,
  lineText: 150,
  exampleLines: 7,
  minSteps: 8,
  maxSteps: 14,
  ruleText: 160,
};

export interface Problem {
  lesson: string;
  where: string;
  msg: string;
}

function checkMd(src: Md, out: string[], block = true) {
  mathErrors.length = 0;
  if (block) md(src);
  else mdInline(src);
  for (const e of mathErrors) out.push(`formül hatası: ${e}`);
  // a centred formula stands alone on its line: $$ … $$
  const rest = src
    .split('\n')
    .filter((l) => !/^\s*\$\$.+\$\$\s*$/.test(l))
    .join('\n');
  if (/\$\$/.test(rest)) out.push('$$ … $$ formülü kendi satırında tek başına durmalı');
  if (rest.split('$').some((part, i) => i % 2 === 1 && !part.trim())) out.push('boş formül');
  const dollars = (src.match(/\$/g) ?? []).length;
  if (dollars % 2) out.push('tek sayıda $ var: bir formül kapanmamış');
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{2712}\u{2714}-\u{2716}\u{2718}-\u{27BF}]/u.test(src)) out.push('emoji kullanma'); // ✓ and ✗ are plain marks
}

function checkViz(v: Visual | undefined, out: string[]) {
  if (!v) return;
  vizErrors.length = 0;
  mathErrors.length = 0;
  try {
    if (v.t === 'dyn') {
      const { min, max, value } = v.param;
      if (!(min < max) || value < min || value > max) out.push('dyn: min < max ve min ≤ value ≤ max olmalı');
      for (const x of [min, value, max]) {
        const inner = v.view(x);
        if ((inner as Visual).t === 'dyn') out.push('dyn içinde dyn olmaz');
        const html = vizHtml(inner);
        if (/NaN|Infinity|undefined/.test(html)) out.push(`dyn çizimi ${x} değerinde bozuk (NaN / undefined)`);
        if (v.caption) checkMd(v.caption(x), out);
      }
    } else {
      const html = vizHtml(v);
      if (/NaN|Infinity|undefined/.test(html)) out.push(`${v.t} çizimi bozuk (NaN / undefined)`);
    }
  } catch (e) {
    out.push(`çizim hatası: ${(e as Error).message}`);
  }
  for (const e of vizErrors) out.push(`çizim hatası: ${e}`);
  for (const e of mathErrors) out.push(`çizimde formül hatası: ${e}`);
}

const tooLong = (src: Md, max: number, name: string, out: string[]) => {
  const n = plain(src, false).length;
  if (n > max) out.push(`${name} çok uzun: ${n} karakter (en çok ${max}). Böl veya kısalt.`);
};

function checkStep(s: Step, out: string[]) {
  if (!s.text?.trim()) out.push('metin boş');
  checkMd(s.text, out);
  tooLong(s.text, LIMITS.stepText, 'adım metni', out);
  checkViz(s.viz, out);
  if (s.k === 'explain') {
    if (s.rule) {
      checkMd(s.rule, out);
      tooLong(s.rule, LIMITS.ruleText, 'kural', out);
    }
    if (s.tag === 'tarih' && !s.when) out.push('tarih adımında "when" (zaman) yok');
  } else if (s.k === 'example') {
    if (s.lines.length < 2) out.push('örnekte en az 2 satır olmalı');
    if (s.lines.length > LIMITS.exampleLines) out.push(`örnekte en çok ${LIMITS.exampleLines} satır olmalı`);
    for (const l of s.lines) {
      checkMd(l, out);
      tooLong(l, LIMITS.lineText, 'örnek satırı', out);
    }
  } else if (s.k === 'quiz') {
    if (s.options.length < 2 || s.options.length > 5) out.push('2 ile 5 arası seçenek olmalı');
    if (!Number.isInteger(s.answer) || s.answer < 0 || s.answer >= s.options.length) out.push('answer, seçenek sırası değil');
    const seen = new Set<string>();
    for (const o of s.options) {
      checkMd(o, out, false);
      tooLong(o, LIMITS.optionText, 'seçenek', out);
      const k = plain(o);
      if (seen.has(k)) out.push(`aynı seçenek iki kez: ${k}`);
      seen.add(k);
    }
    if (!s.why?.trim()) out.push('"why" (neden doğru) boş');
    else {
      checkMd(s.why, out);
      tooLong(s.why, LIMITS.whyText, 'açıklama (why)', out);
    }
  } else if (s.k === 'input') {
    if (parseNum(s.answer) === null) out.push(`answer sayı değil: ${s.answer}`);
    if (!s.hints.length) out.push('en az 1 ipucu olmalı');
    for (const h of s.hints) {
      checkMd(h, out);
      tooLong(h, LIMITS.hintText, 'ipucu', out);
    }
    checkMd(s.solution, out);
    tooLong(s.solution, LIMITS.solutionText, 'çözüm', out);
  }
}

export function checkQuestion(q: Question, minWrong: number, out: string[]) {
  if (!q.text?.trim()) out.push('soru metni boş');
  checkMd(q.text, out);
  tooLong(q.text, 420, 'soru metni', out);
  checkViz(q.viz, out);
  checkMd(q.right, out, false);
  const seen = new Set<string>([plain(q.right)]);
  if (q.wrong.length < minWrong) out.push(`en az ${minWrong} yanlış seçenek olmalı (şimdi ${q.wrong.length})`);
  for (const w of q.wrong) {
    checkMd(w, out, false);
    tooLong(w, LIMITS.optionText, 'seçenek', out);
    const k = plain(w);
    if (seen.has(k)) out.push(`aynı seçenek iki kez (veya doğru cevapla aynı): ${k}`);
    seen.add(k);
  }
  if (q.num !== undefined && parseNum(q.num) === null) out.push(`num sayı değil: ${q.num}`);
  if (!q.sol.length) out.push('çözüm (sol) boş');
  if (q.sol.length > 8) out.push('çözüm en çok 8 satır olmalı');
  for (const l of q.sol) {
    checkMd(l, out);
    tooLong(l, 170, 'çözüm satırı', out);
  }
  if (q.hint) checkMd(q.hint, out);
}

/** all problems of one lesson. `minWrong`: 3 in the stages with 4 options, 4 in the stages with 5 options. */
export function checkLesson(l: Lesson, minWrong: number, runs = 40): Problem[] {
  const probs: Problem[] = [];
  const add = (where: string, msgs: string[]) => msgs.forEach((msg) => probs.push({ lesson: l.id, where, msg }));
  const top: string[] = [];
  if (!l.goal?.trim()) top.push('goal (dersin hedefi) boş');
  if (l.steps.length < LIMITS.minSteps) top.push(`en az ${LIMITS.minSteps} adım olmalı (şimdi ${l.steps.length})`);
  if (l.steps.length > LIMITS.maxSteps) top.push(`en çok ${LIMITS.maxSteps} adım olmalı (şimdi ${l.steps.length}): dersi sadeleştir`);
  const kinds = l.steps.map((s) => s.k);
  const tags = l.steps.map((s) => (s.k === 'explain' ? s.tag : undefined));
  if (kinds.filter((k) => k === 'quiz' || k === 'input').length < 3) top.push('en az 3 soru adımı (quiz veya input) olmalı');
  if (!kinds.includes('example')) top.push('en az 1 çözümlü örnek (example) olmalı');
  if (!tags.includes('tarih')) top.push('"tarih" adımı yok');
  if (!tags.includes('kullanim')) top.push('"kullanim" (nerede kullanılır) adımı yok');
  if (!tags.includes('ozet')) top.push('"ozet" adımı yok');
  if (l.steps[0]?.k !== 'explain') top.push('ilk adım bir açıklama (explain) olmalı');
  // three explanations in a row with no question between them: too much reading
  let run = 0;
  l.steps.forEach((s, i) => {
    run = s.k === 'explain' ? run + 1 : 0;
    if (run === 4) top.push(`adım ${i + 1}: art arda 4 açıklama var; araya bir soru koy`);
  });
  if (!l.gens.length) top.push('en az 1 soru üreteci (gens) olmalı');
  add('ders', top);
  l.steps.forEach((s, i) => {
    const out: string[] = [];
    checkStep(s, out);
    add(`adım ${i + 1} (${s.k})`, out);
  });
  l.gens.forEach((g, gi) => {
    const seenTexts = new Set<string>();
    for (let n = 0; n < runs; n++) {
      const lv = ((n % 3) + 1) as 1 | 2 | 3;
      const out: string[] = [];
      try {
        const q = g(rng(1000 + n * 7919 + gi), lv);
        checkQuestion(q, minWrong, out);
        seenTexts.add(q.text + '|' + q.right);
      } catch (e) {
        out.push(`üreteç hata verdi: ${(e as Error).message}`);
      }
      if (out.length) {
        add(`üreteç ${gi + 1} (tohum ${n}, seviye ${lv})`, [...new Set(out)]);
        break;
      }
    }
    if (seenTexts.size < 6) add(`üreteç ${gi + 1}`, [`yalnız ${seenTexts.size} farklı soru üretiyor: sayıları daha geniş aralıktan seç`]);
  });
  return probs;
}

// The two ways to answer: pick an option, or write a number (with the keypad on a phone).
import type { Md } from '../content/types';
import { plain } from '../core/md';
import { coarse, h, line } from './dom';
import { S } from './store';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export interface Options {
  el: HTMLElement;
  buttons: HTMLButtonElement[];
  /** no option can be pressed any more */
  lock(): void;
  /** only these options stay on the screen (after the answer, to save room) */
  keep(list: number[]): void;
  /** the option of a key: '2' or 'b' → 1; -1 when the key is not an option */
  ofKey(key: string): number;
}

export function options(list: Md[], onPick: (i: number) => void): Options {
  const longest = Math.max(...list.map((o) => plain(o).length));
  const buttons = list.map((o, i) =>
    h('button', { class: 'opt', type: 'button', onclick: () => onPick(i) }, h('span', { class: 'opt-l', 'aria-hidden': 'true' }, LETTERS[i]), line(o)),
  );
  const el = h('div', { class: `quiz ${longest <= 14 ? 'cols' : ''}`.trim(), role: 'group', 'aria-label': 'Seçenekler' }, ...buttons);
  return {
    el,
    buttons,
    lock() {
      for (const b of buttons) b.disabled = true;
    },
    keep(keepList) {
      buttons.forEach((b, i) => (b.hidden = !keepList.includes(i)));
      el.classList.remove('cols');
    },
    ofKey(key) {
      const k = key.toLowerCase();
      const i = /^[1-6]$/.test(k) ? Number(k) - 1 : 'abcdef'.indexOf(k);
      return k.length === 1 && i >= 0 && i < buttons.length ? i : -1;
    },
  };
}

/** does this device get the keypad on the screen? */
export const useKeypad = (): boolean => S.keypad === 'on' || (S.keypad === 'auto' && coarse());

export interface NumBox {
  el: HTMLElement;
  input: HTMLInputElement;
  value(): string;
  set(v: string): void;
  focus(): void;
  shake(): void;
}

export function numBox(o: { unit?: string; onEnter: () => void; label?: string }): NumBox {
  const pad = useKeypad();
  const input = h('input', {
    class: 'num-in',
    type: 'text',
    inputmode: pad ? 'none' : 'decimal',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    maxlength: '14',
    enterkeyhint: 'done',
    'aria-label': o.label ?? 'Cevabın',
    placeholder: '?',
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      o.onEnter();
    }
  });
  const el = h('div', { class: 'num-row' }, h('span', { class: 'num-eq', 'aria-hidden': 'true' }, 'Cevap'), input, o.unit ? h('span', { class: 'num-unit' }, o.unit) : null);
  return {
    el,
    input,
    value: () => input.value.trim(),
    set(v) {
      input.value = v;
    },
    focus() {
      if (!pad) input.focus({ preventScroll: true });
    },
    shake() {
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
    },
  };
}

export interface PadKey {
  label: string;
  fn: () => void;
  /** grid columns the key covers */
  span?: number;
  primary?: boolean;
  aria?: string;
}

/** The keypad: 3 rows of 6 keys. The last row holds `−`, `/` and the action keys of the step. */
export function keypad(box: NumBox, extra: PadKey[]): HTMLElement {
  const type = (ch: string) => {
    if (box.input.value.length < 14) box.set(box.input.value + ch);
  };
  const key = (label: string, fn: () => void, cls = '', aria?: string, span = 1) =>
    h('button', { class: `kp ${cls}`.trim(), type: 'button', 'aria-label': aria, style: span > 1 ? `grid-column: span ${span}` : undefined, onclick: fn }, label);
  const digit = (d: string) => key(d, () => type(d));
  return h(
    'div',
    { class: 'keypad', role: 'group', 'aria-label': 'Sayı tuşları' },
    ...['1', '2', '3', '4', '5'].map(digit),
    key('⌫', () => box.set(box.input.value.slice(0, -1)), 'kp-fn', 'Son karakteri sil'),
    ...['6', '7', '8', '9', '0'].map(digit),
    key(',', () => type(','), 'kp-fn', 'Virgül'),
    key('−', () => type('-'), 'kp-fn', 'Eksi'),
    key('/', () => type('/'), 'kp-fn', 'Kesir çizgisi'),
    ...extra.map((k) => key(k.label, k.fn, k.primary ? 'kp-go' : 'kp-fn kp-word', k.aria, k.span ?? 1)),
  );
}

// Text with light markup → HTML. Math goes through KaTeX. Every other character is escaped.
import katex from 'katex';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** problems of the last render calls (the content check reads this) */
export const mathErrors: string[] = [];

/** In Turkish the decimal sign is a comma: `3,5` must not get the space that LaTeX puts after a comma.
 *  A comma between two digits with no space becomes `{,}`. Write a point as `(2, 3)` with a space. */
const decimalComma = (texSrc: string) => texSrc.replace(/(\d),(?=\d)/g, '$1{,}');

/** KaTeX breaks Turkish letters in math mode (Ç → "C\c"). A word with a Turkish letter goes into \text{},
 *  which also sets it upright, as a word should be: $Ç = 2\pi r$, $\text{Alan} = ş \cdot k$. */
const turkishWords = (texSrc: string) =>
  texSrc.replace(/(?<![\\A-Za-z])[A-Za-zÇçĞğİıÖöŞşÜü]*[ÇçĞğİıÖöŞşÜü][A-Za-zÇçĞğİıÖöŞşÜü]*/g, (w) => `\\text{${w}}`);

export function math(texSrc: string, display = false): string {
  try {
    return katex.renderToString(turkishWords(decimalComma(texSrc)), { displayMode: display, throwOnError: true, strict: 'ignore', output: 'html' });
  } catch (e) {
    mathErrors.push(`${texSrc} → ${(e as Error).message}`);
    return `<code class="tex-err">${esc(texSrc)}</code>`;
  }
}

function inline(s: string): string {
  // the formulas are taken out first, so that * and _ inside a formula stay as they are,
  // and bold or italic text may hold a formula: "**eğer $P$ ise $Q$**"
  const tex: string[] = [];
  const text = s.replace(/\$[^$]+\$/g, (m) => `\u0000${tex.push(m.slice(1, -1)) - 1}\u0000`);
  return esc(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>')
    // a Turkish suffix after a formula ($Q$'ya) stays on the same line as the formula
    .replace(/\u0000(\d+)\u0000((?:'|&#39;|’)[a-zçğıöşüâîû]+)?/g, (_, i: string, suf?: string) => (suf ? `<span class="nw">${math(tex[+i])}${suf}</span>` : math(tex[+i])));
}

/** block level: paragraphs, lists, centred formulas */
export function md(src: string): string {
  const out: string[] = [];
  const blocks = src.trim().split(/\n\s*\n/);
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim());
    let para: string[] = [];
    let list: string[] = [];
    const flushPara = () => {
      if (para.length) out.push(`<p>${para.join('<br>')}</p>`);
      para = [];
    };
    const flushList = () => {
      if (list.length) out.push(`<ul>${list.map((l) => `<li>${l}</li>`).join('')}</ul>`);
      list = [];
    };
    for (const line of lines) {
      if (!line) continue;
      const disp = /^\$\$(.+)\$\$$/.exec(line);
      if (disp) {
        flushPara();
        flushList();
        out.push(`<div class="tex-block">${math(disp[1], true)}</div>`);
      } else if (line.startsWith('- ')) {
        flushPara();
        list.push(inline(line.slice(2)));
      } else {
        flushList();
        para.push(inline(line));
      }
    }
    flushPara();
    flushList();
  }
  return out.join('');
}

/** one line without a paragraph around it (options, labels) */
export const mdInline = (src: string): string => inline(src.trim());

/** LaTeX commands that change the meaning: they stay as a symbol in the plain text */
const SYM: Record<string, string> = { le: '≤', leq: '≤', ge: '≥', geq: '≥', lt: '<', gt: '>', ne: '≠', neq: '≠', wedge: '∧', land: '∧', vee: '∨', lor: '∨', neg: '¬', lnot: '¬', cap: '∩', cup: '∪', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇', in: '∈', notin: '∉', emptyset: '∅', varnothing: '∅', setminus: '∖', cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓', pi: 'π', infty: '∞', sqrt: '√', Rightarrow: '⇒', Leftrightarrow: '⇔', to: '→', mapsto: '↦', alpha: 'α', beta: 'β', theta: 'θ', lambda: 'λ', sigma: 'σ', varepsilon: 'ε', epsilon: 'ε', delta: 'δ', phi: 'φ', varphi: 'φ', omega: 'ω', mu: 'μ', Delta: 'Δ', sum: 'Σ', prod: '∏', int: '∫', partial: '∂', nabla: '∇', prime: '′', circ: '°', parallel: '∥', perp: '⊥', angle: '∠', triangle: '△', cong: '≅', sim: '∼', approx: '≈', equiv: '≡', propto: '∝', therefore: '∴', because: '∵', blacksquare: '■', mid: '|', nmid: '∤', ldots: '…', cdots: '⋯', forall: '∀', exists: '∃', mathbb: '' };

/** layout commands that carry no meaning in plain text */
const SKIP = new Set(['left', 'right', 'big', 'Big', 'bigg', 'Bigg', 'quad', 'qquad', 'displaystyle', 'textstyle', 'text', 'mathrm', 'mathbf', 'mathit', 'mathbb', 'mathcal', 'operatorname', 'boldsymbol', 'overline', 'underline', 'widehat', 'overrightarrow', 'overleftrightarrow', 'hat', 'bar', 'vec', 'tilde', 'dot', 'ddot', 'begin', 'end', 'limits', 'nolimits', 'phantom', 'hline']);

/** \frac{a}{b} to (a)/(b), innermost first, so nested fractions stay distinct */
function fracs(t: string): string {
  const re = /\\(?:d?frac|tfrac)\{([^{}]*)\}\{([^{}]*)\}/g;
  for (let i = 0; i < 6 && re.test(t); i++) t = t.replace(re, '($1)/($2)');
  return t;
}

/** the text without markup: for aria labels and duplicate checks; names = false drops function names (length checks) */
export function plain(src: string, names = true): string {
  return src
    .replace(/\$\$?([^$]+)\$\$?/g, (_m, t: string) => fracs(t).replace(/\\([a-zA-Z]+)/g, (_c, n: string) => SYM[n] ?? (names && !SKIP.has(n) ? n + ' ' : ' ')).replace(/[{}^_]/g, ''))
    .replace(/\*\*?/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

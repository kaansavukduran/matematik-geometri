// The content model: stages (kademe) → modules (ünite) → lessons (ders) → steps (adım).
// Lesson files are TypeScript, so a visual can hold a function (a graph) and a practice question is a generator.

/** Text with light markup:
 *  **kalın**, *eğik*, `$...$` satır içi matematik (LaTeX), `$$...$$` ortalanmış formül,
 *  boş satır = yeni paragraf, satır başında "- " = liste maddesi. */
export type Md = string;

/** colour roles of the drawings: the same idea keeps the same colour in every lesson */
export type Tone = 'fg' | 'dim' | 'acc' | 'ok' | 'info' | 'warn' | 'err' | 'vio';

// ---------------------------------------------------------------- visuals
export interface NumLine {
  t: 'numline';
  min: number;
  max: number;
  /** distance between two ticks (default 1) */
  step?: number;
  /** a number is written under every n-th tick (default: chosen so that the labels fit) */
  labelEvery?: number;
  /** text written under a tick in place of its number (a time "3:25", a month name) */
  tickText?: { x: number; s: string }[];
  /** points on the line */
  marks?: { x: number; label?: string; tone?: Tone }[];
  /** arrows that jump from one number to another (toplama, çıkarma, ritmik sayma) */
  jumps?: { from: number; to: number; label?: string; tone?: Tone }[];
  /** a coloured part of the line (aralık, eşitsizlik). No `from` = from −∞, no `to` = to +∞. `open` = the end point is not in the set. */
  ranges?: { from?: number; to?: number; openFrom?: boolean; openTo?: boolean; tone?: Tone }[];
}

export interface FracViz {
  t: 'frac';
  /** each fraction is drawn as a strip (or a circle) cut into `d` equal parts with `n` parts coloured */
  items: { n: number; d: number; label?: string; tone?: Tone }[];
  shape?: 'bar' | 'pie';
}

/** onluk taban blokları: yüzlük kare, onluk çubuk, birlik küp */
export interface Blocks {
  t: 'blocks';
  n: number;
  /** no text under the blocks ("2 onluk + 4 birlik"): use it when the learner must count them */
  hideCount?: boolean;
}

/** groups of counters: [3, 4] draws 3 counters and then 4 counters */
export interface Dots {
  t: 'dots';
  groups: number[];
  /** counters in one row of a group (default 5) */
  perRow?: number;
  /** the last n counters are crossed out (çıkarma) */
  strike?: number;
  /** a label under each group */
  labels?: string[];
  /** a colour per group (default: each group its own colour); e.g. the taken group 'acc', the rest 'dim' */
  tones?: Tone[];
}

/** rows × cols counters (çarpma, bölme, alan) */
export interface ArrayViz {
  t: 'array';
  rows: number;
  cols: number;
  /** colour the first n rows differently */
  markRows?: number;
  /** leave out the "r satır × c sütun" caption (when it gives the answer away) */
  hideCount?: boolean;
}

/** squared paper with coloured rectangles (alan, çevre, kesir, yüzde) */
export interface GridViz {
  t: 'grid';
  w: number;
  h: number;
  rects?: { x: number; y: number; w: number; h: number; tone?: Tone; label?: string }[];
  /** single coloured cells [x, y] or [x, y, tone] (x from the left, y from the bottom, the first cell is 0; default tone acc) */
  cells?: ([number, number] | [number, number, Tone])[];
  note?: string;
}

export interface SegSpec {
  /** 'AB' */
  s: string;
  /** a length next to the segment: '5 cm', 'x', '?' */
  label?: string;
  tone?: Tone;
  dash?: boolean;
  /** 1, 2 or 3 small marks: segments with the same number of marks have the same length */
  tick?: 1 | 2 | 3;
  /** an arrow head at the second point */
  arrow?: boolean;
}

export interface AngSpec {
  /** 'ABC': the angle at B between BA and BC */
  a: string;
  /** '60°', 'α', 'x', '?' */
  label?: string;
  tone?: Tone;
  /** draw the angle that is larger than 180° */
  reflex?: boolean;
}

/** A geometry drawing. Coordinates are mathematical: x to the right, y up. The drawing is scaled to fit.
 *  A point name is one letter, optionally with a digit or a prime: A, B, P1, A'. */
export interface Geo {
  t: 'geo';
  pts: Record<string, [number, number]>;
  /** closed shapes: 'ABC', or with a fill colour */
  polys?: (string | { p: string; fill?: Tone; tone?: Tone; dash?: boolean })[];
  /** line segments: 'AB', or with a label and a style */
  segs?: (string | SegSpec)[];
  /** endless lines through two points ('AB'); `ray` starts at the first point */
  lines?: (string | { l: string; tone?: Tone; dash?: boolean; ray?: boolean })[];
  /** circles: the centre and a radius, or the centre and a point on the circle */
  circles?: { c: string; r?: number; through?: string; fill?: Tone; tone?: Tone; dash?: boolean }[];
  /** a part of a circle around `c`, counter-clockwise from point `from` to point `to` */
  arcs?: { c: string; from: string; to: string; tone?: Tone; label?: string; /** fill the slice between the two radii (daire dilimi) */ sector?: boolean }[];
  /** axis-aligned ellipses: the centre and the two half-axes (for cylinders, cones, sets) */
  ellipses?: { c: string; rx: number; ry: number; fill?: Tone; tone?: Tone; dash?: boolean }[];
  /** angle marks */
  angles?: (string | AngSpec)[];
  /** right-angle marks: 'ABC' draws the small square at B */
  rights?: string[];
  /** free text at a coordinate */
  texts?: { at: [number, number]; s: string; tone?: Tone }[];
  /** points whose name is not written (helper points) */
  hide?: string[];
  /** points drawn as a big coloured dot (a vertex colouring: { A: 'acc', B: 'info' }) */
  ptTone?: Record<string, Tone>;
  /** points that are drawn but whose name is not written */
  noName?: string[];
  /** coordinate axes and a grid behind the drawing */
  axes?: boolean;
  /** a line under the drawing, for example 'Şekil ölçekli değildir.' */
  note?: string;
}

export interface Plot {
  t: 'plot';
  /** a lower picture (170 instead of 250): for a board with a long text on a phone */
  short?: boolean;
  x: [number, number];
  y: [number, number];
  fns?: { f: (x: number) => number; label?: string; tone?: Tone; dash?: boolean; from?: number; to?: number }[];
  pts?: { x: number; y: number; label?: string; tone?: Tone; open?: boolean }[];
  /** `arrow`: an arrow head at b (a vector) */
  segs?: { a: [number, number]; b: [number, number]; tone?: Tone; dash?: boolean; label?: string; arrow?: boolean }[];
  /** the coloured region between the graph of f and the x axis; with `g`: between the graphs of f and g */
  area?: PlotArea;
  /** more coloured regions (Riemann toplamı, iki eğri arası, olasılık) */
  areas?: PlotArea[];
  /** parametric curves: the point p(t) for t from t[0] to t[1] (çember, sarmal, karmaşık düzlemde yol) */
  curves?: { p: (t: number) => [number, number]; t: [number, number]; tone?: Tone; dash?: boolean; label?: string; arrow?: boolean }[];
  /** a field of small arrows: f(x, y) gives the direction (gradyan, yön alanı, akış). `n` = arrows in one row (default 11). */
  field?: { f: (x: number, y: number) => [number, number]; n?: number; tone?: Tone };
  /** free text at a point of the plane (plain text and Unicode, no LaTeX) */
  texts?: { at: [number, number]; s: string; tone?: Tone }[];
  /** the x axis is labelled in multiples of π (π/2, π, 3π/2, ...) */
  piTicks?: boolean;
  /** one unit has the same length on both axes (circles stay round) */
  equal?: boolean;
  /** vertical / horizontal dashed helper lines */
  vlines?: number[];
  hlines?: number[];
  /** distance between the numbers on the axes (default: chosen so that they fit) */
  tick?: number;
  /** the distance between the numbers on the y axis only (default: `tick`, or a nice step) */
  yTick?: number;
  xLabel?: string;
  yLabel?: string;
  /** no grid, no axes, no numbers: a picture that is not a graph (a disk, a tiled floor) */
  bare?: boolean;
  /** the numbers of this axis are not written (category bars, rows drawn one above the other) */
  hideNums?: ('x' | 'y')[];
  /** the corner of the legend (default 'tl': top left) */
  legend?: 'tl' | 'tr' | 'bl' | 'br';
}

export interface PlotArea {
  f: (x: number) => number;
  /** the other border of the region (default: the x axis) */
  g?: (x: number) => number;
  from: number;
  to: number;
  tone?: Tone;
}

export interface Chart {
  t: 'chart';
  /** a lower picture (bars and lines): for a board with a long text on a phone */
  short?: boolean;
  /** `hist`: bars without gaps (histogram) */
  kind: 'bar' | 'line' | 'pie' | 'hist';
  /** `tone`: colour of one bar or point (to mark the pair being compared, for example) */
  data: { label: string; value: number; tone?: Tone }[];
  unit?: string;
  title?: string;
  /** the top of the value axis (default: from the largest value); fix it when a slider grows the bars */
  yMax?: number;
  /** no number over each bar or point (many bars, or a question that asks for a value) */
  hideValues?: boolean;
}

/** a table cell: text, or text with a background colour (a Cayley table's identity, a zero divisor) */
export type Cell = Md | { s: Md; tone: Tone };

export interface TableViz {
  t: 'table';
  head?: Md[];
  rows: Cell[][];
}

/** a two-pan balance: a picture of an equation */
export interface Balance {
  t: 'balance';
  left: string;
  right: string;
  /** -1: the left pan is heavier, 0: balanced, 1: the right pan is heavier */
  tilt?: -1 | 0 | 1;
}

export interface Clock {
  t: 'clock';
  h: number;
  m: number;
}

export interface Venn {
  t: 'venn';
  /** names of the 2 or 3 sets */
  sets: string[];
  /** the text in each region: keys 'a', 'b', 'c', 'ab', 'ac', 'bc', 'abc', 'out' */
  regions?: Record<string, string>;
  /** regions that are coloured */
  shade?: string[];
}

/** one large formula on the board */
export interface Formula {
  t: 'formula';
  tex: string;
  note?: Md;
}

/** birim çember: the angle, and the lengths of sin, cos, tan */
export interface UnitCircle {
  t: 'ucircle';
  deg: number;
  show?: ('sin' | 'cos' | 'tan')[];
}

/** a solid with its measures */
export interface Solid {
  t: 'solid';
  kind: 'cube' | 'prism' | 'cylinder' | 'cone' | 'sphere' | 'pyramid';
  /** texts on the drawing: w (en), d (derinlik), h (yükseklik), r (yarıçap), s (yan ayrıt / ana doğru) */
  labels?: Partial<Record<'w' | 'd' | 'h' | 'r' | 's', string>>;
}

/** a tree: asal çarpan ağacı, olasılık ağacı */
export interface Tree {
  t: 'tree';
  root: TreeNode;
}
export interface TreeNode {
  label: string;
  /** a text on the branch that goes to this node */
  edge?: string;
  tone?: Tone;
  kids?: TreeNode[];
}

export interface Ruler {
  t: 'ruler';
  /** length of the ruler in units */
  max: number;
  /** an object from `from` to `to` on the ruler */
  from?: number;
  to: number;
  unit?: string;
}

/** a visual with a slider: the learner changes a number and sees the result */
export interface Dyn {
  t: 'dyn';
  param: { label: string; min: number; max: number; step?: number; value: number; unit?: string };
  view: (v: number) => Exclude<Visual, Dyn>;
  /** a sentence under the drawing that changes with the slider */
  caption?: (v: number) => Md;
  /** a play button next to the slider: the value runs from min to max (an animation) */
  play?: boolean;
}

export type Visual = NumLine | FracViz | Blocks | Dots | ArrayViz | GridViz | Geo | Plot | Chart | TableViz | Balance | Clock | Venn | Formula | UnitCircle | Solid | Tree | Ruler | Dyn;

// ---------------------------------------------------------------- steps
/** what the small label above an explain step says */
export type Tag = 'neden' | 'dikkat' | 'tarih' | 'kullanim' | 'ozet';

export interface Explain {
  k: 'explain';
  text: Md;
  viz?: Visual;
  tag?: Tag;
  /** tarih: the time ('MÖ 300 dolayı', '1614') and the person or the place ('Öklid', 'Babil') */
  when?: string;
  who?: string;
  /** a rule or a formula that this step teaches: it goes to the notebook (defter) of the lesson */
  rule?: Md;
}

/** a worked example: the lines appear one by one */
export interface Example {
  k: 'example';
  /** the problem */
  text: Md;
  viz?: Visual;
  /** the solution, one small action per line */
  lines: Md[];
}

export interface Quiz {
  k: 'quiz';
  text: Md;
  viz?: Visual;
  options: Md[];
  /** index of the right option */
  answer: number;
  /** why the right option is right (shown after the answer) */
  why: Md;
}

/** the learner writes a number: a whole number, a decimal ('2,5') or a fraction ('3/4') */
export interface Input {
  k: 'input';
  text: Md;
  viz?: Visual;
  /** 12, -3, '2,5', '3/4' */
  answer: number | string;
  /** written after the answer box: 'cm', '°', 'TL' */
  unit?: string;
  /** the fraction must be in lowest terms (6/8 is not accepted for 3/4) */
  lowest?: boolean;
  /** from a small push to a strong push */
  hints: Md[];
  solution: Md;
}

export type Step = Explain | Example | Quiz | Input;

// ---------------------------------------------------------------- practice and test questions
export interface Rng {
  /** a whole number from a to b (both included) */
  int(a: number, b: number): number;
  /** like int, but never 0 */
  nz(a: number, b: number): number;
  pick<T>(list: readonly T[]): T;
  shuffle<T>(list: readonly T[]): T[];
  bool(p?: number): boolean;
}

export interface Question {
  text: Md;
  viz?: Visual;
  /** the right answer as it is shown in an option */
  right: Md;
  /** wrong options: results of typical mistakes. 4 or more (the test shows 5 options in TYT/AYT, 4 in the lower stages) */
  wrong: Md[];
  /** when the answer is a number, its value: practice can then ask the learner to write it (12, '3/4', '2,5') */
  num?: number | string;
  unit?: string;
  /** the solution, one small action per line */
  sol: Md[];
  hint?: Md;
}

/** makes one question. `lv` is the difficulty: 1 kolay, 2 orta, 3 zor */
export type Gen = (r: Rng, lv: 1 | 2 | 3) => Question;

export interface Lesson {
  id: string;
  /** one sentence: what the learner can do after the lesson */
  goal: string;
  steps: Step[];
  /** question makers for Pratik and Test */
  gens: Gen[];
}

export type StageId = 'ilkokul' | 'ortaokul' | 'dil' | 'tyt' | 'ayt' | 'geometri' | 'ileri' | 'universite';

// Keşfet Laboratuvarı (#/lab): live function plotter, draggable geometry, probability lab, number lab.
import { compileExpr, derivative, integrate } from '../core/expr';
import { math } from '../core/md';
import type { App, View } from './app';
import { clear, h } from './dom';

type ToolId = 'grafik' | 'geometri' | 'olasilik' | 'sayilar';

const TOOLS: [ToolId, string][] = [
  ['grafik', 'Fonksiyon grafiği'],
  ['geometri', 'Geometri'],
  ['olasilik', 'Olasılık & π'],
  ['sayilar', 'Sayılar'],
];

const fmt = (n: number, d = 2): string => (Number.isFinite(n) ? n.toFixed(d).replace('.', ',') : 'tanımsız');

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, ...kids: (Node | string)[]): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const c of kids) el.append(c);
  return el;
}

export function labView(_app: App, arg: string): View {
  const raw = arg.split('/')[0];
  let tool: ToolId = raw === 'geometri' || raw === 'olasilik' || raw === 'sayilar' ? raw : 'grafik';
  let cleanup: (() => void) | null = null;

  const root = h('div', { class: 'lab' });
  const head = h('header', { class: 'lang-head lab-head' });
  const main = h('div', { class: 'lab-main' });
  root.append(head, main);

  const stop = () => {
    cleanup?.();
    cleanup = null;
  };

  function drawHead() {
    clear(
      head,
      h(
        'div',
        { class: 'lang-top' },
        h('span', { class: 'lab-title' }, 'Keşfet Laboratuvarı'),
        h(
          'div',
          { class: 'lang-tabs lab-tabs', role: 'tablist', 'aria-label': 'Laboratuvar araçları' },
          ...TOOLS.map(([id, label]) =>
            h(
              'button',
              {
                class: `ltab ${tool === id ? 'on' : ''}`.trim(),
                type: 'button',
                role: 'tab',
                'aria-selected': String(tool === id),
                onclick: () => {
                  stop();
                  tool = id;
                  history.replaceState(null, '', `#/lab/${id}`);
                  render();
                },
              },
              label,
            ),
          ),
        ),
      ),
    );
  }

  // ---------------------------------------------------------------- Tool 1: Live Function Plotter
  function renderPlotter() {
    let exprA = 'x^2 - 2';
    let exprB = '';
    let range = 6;
    let showTangent = true;
    let x0 = 1;
    let showArea = false;
    let intA = 0;
    let intB = 2;

    const inA = h('input', { class: 'lab-in', type: 'text', value: exprA, 'aria-label': 'Birinci fonksiyon f(x)', placeholder: 'ör. x^2 - 2, sin(x), 2x+1' });
    const inB = h('input', { class: 'lab-in', type: 'text', value: exprB, 'aria-label': 'İkinci fonksiyon g(x)', placeholder: 'İkinci fonksiyon g(x) (isteğe bağlı)' });
    const errBox = h('p', { class: 'lab-err', role: 'alert' });
    const readout = h('div', { class: 'lab-readout' });
    const stage = h('div', { class: 'lab-svg-box' });

    const presets = ['x^2 - 2', 'sin(x)', 'x^3 - 3x', 'sqrt(x + 4)', '1/x', 'abs(x) - 2'];
    const presetBar = h(
      'div',
      { class: 'lab-presets' },
      ...presets.map((p) =>
        h(
          'button',
          {
            class: 'fchip',
            type: 'button',
            onclick: () => {
              exprA = p;
              inA.value = p;
              draw();
            },
          },
          p,
        ),
      ),
    );

    const tanChk = h('input', { type: 'checkbox', checked: showTangent });
    const x0Sl = h('input', { type: 'range', min: String(-range), max: String(range), step: '0.1', value: String(x0), 'aria-label': 'Teğet noktası x0' });
    const areaChk = h('input', { type: 'checkbox', checked: showArea });
    const aSl = h('input', { type: 'range', min: '-5', max: '5', step: '0.2', value: String(intA), 'aria-label': 'İntegral alt sınırı a' });
    const bSl = h('input', { type: 'range', min: '-5', max: '5', step: '0.2', value: String(intB), 'aria-label': 'İntegral üst sınırı b' });
    const zoomSl = h('input', { type: 'range', min: '3', max: '15', step: '1', value: String(range), 'aria-label': 'Eksen aralığı' });

    const draw = () => {
      const resA = compileExpr(exprA);
      const resB = exprB.trim() ? compileExpr(exprB) : null;
      if (!resA.ok) {
        errBox.textContent = `f(x): ${resA.error}`;
        errBox.hidden = false;
        return;
      }
      if (resB && !resB.ok) {
        errBox.textContent = `g(x): ${resB.error}`;
        errBox.hidden = false;
        return;
      }
      errBox.hidden = true;
      const f = resA.fn;
      const g = resB && resB.ok ? resB.fn : null;

      const W = 520;
      const H = 360;
      const pad = 26;
      const toX = (x: number) => pad + ((x + range) / (2 * range)) * (W - 2 * pad);
      const toY = (y: number) => H - pad - ((y + range) / (2 * range)) * (H - 2 * pad);

      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lab-svg', role: 'img', 'aria-label': `f(x) = ${exprA} grafiği` });

      // Grid
      const step = range <= 6 ? 1 : range <= 10 ? 2 : 3;
      for (let v = -range; v <= range; v += step) {
        const gx = toX(v);
        const gy = toY(v);
        svg.append(svgEl('line', { x1: gx, y1: pad, x2: gx, y2: H - pad, stroke: 'var(--line)', 'stroke-width': v === 0 ? 1.5 : 0.6, opacity: v === 0 ? 0.9 : 0.45 }));
        svg.append(svgEl('line', { x1: pad, y1: gy, x2: W - pad, y2: gy, stroke: 'var(--line)', 'stroke-width': v === 0 ? 1.5 : 0.6, opacity: v === 0 ? 0.9 : 0.45 }));
        if (v !== 0) {
          svg.append(svgEl('text', { x: gx, y: toY(0) + 14, fill: 'var(--tone-dim)', 'font-size': 10, 'text-anchor': 'middle' }, String(v)));
          svg.append(svgEl('text', { x: toX(0) - 8, y: gy + 3, fill: 'var(--tone-dim)', 'font-size': 10, 'text-anchor': 'end' }, String(v)));
        }
      }

      // Shaded integral area
      let areaVal = Number.NaN;
      if (showArea) {
        const lo = Math.min(intA, intB);
        const hi = Math.max(intA, intB);
        areaVal = integrate(f, lo, hi, 200);
        const pts: string[] = [`${toX(lo).toFixed(1)},${toY(0).toFixed(1)}`];
        const steps = 80;
        for (let i = 0; i <= steps; i++) {
          const x = lo + ((hi - lo) * i) / steps;
          const y = f(x);
          if (Number.isFinite(y)) pts.push(`${toX(x).toFixed(1)},${toY(Math.max(-range * 2, Math.min(range * 2, y))).toFixed(1)}`);
        }
        pts.push(`${toX(hi).toFixed(1)},${toY(0).toFixed(1)}`);
        svg.append(svgEl('polygon', { points: pts.join(' '), fill: 'var(--tone-info)', opacity: 0.25 }));
      }

      // Curve builder
      const curvePath = (fn: (x: number) => number, color: string) => {
        let d = '';
        let open = false;
        const N = 260;
        for (let i = 0; i <= N; i++) {
          const x = -range + ((2 * range) * i) / N;
          const y = fn(x);
          if (!Number.isFinite(y) || Math.abs(y) > range * 2.5) {
            open = false;
            continue;
          }
          const cmd = open ? 'L' : 'M';
          d += `${cmd}${toX(x).toFixed(1)} ${toY(y).toFixed(1)} `;
          open = true;
        }
        if (d) svg.append(svgEl('path', { d, fill: 'none', stroke: color, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
      };

      curvePath(f, 'var(--tone-acc)');
      if (g) curvePath(g, 'var(--tone-ok)');

      // Tangent line at x0
      const y0 = f(x0);
      const slope = derivative(f, x0);
      if (showTangent && Number.isFinite(y0) && Number.isFinite(slope)) {
        const dx = range * 0.45;
        const x1 = x0 - dx;
        const y1 = y0 - slope * dx;
        const x2 = x0 + dx;
        const y2 = y0 + slope * dx;
        svg.append(svgEl('line', { x1: toX(x1), y1: toY(y1), x2: toX(x2), y2: toY(y2), stroke: 'var(--tone-warn)', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }));
        svg.append(svgEl('circle', { cx: toX(x0), cy: toY(y0), r: 5, fill: 'var(--tone-warn)', stroke: 'var(--bg)', 'stroke-width': 1.5 }));
      }

      clear(stage, svg);
      clear(
        readout,
        showTangent
          ? h('span', { class: 'ro-chip' }, `x₀ = ${fmt(x0, 1)} · f(x₀) = ${fmt(y0)} · f'(x₀) = ${fmt(slope)}`)
          : null,
        showArea
          ? h('span', { class: 'ro-chip ro-info' }, `∫[${fmt(Math.min(intA, intB), 1)}, ${fmt(Math.max(intA, intB), 1)}] f(x)dx ≈ ${fmt(areaVal, 3)}`)
          : null,
      );
    };

    inA.addEventListener('input', () => ((exprA = inA.value), draw()));
    inB.addEventListener('input', () => ((exprB = inB.value), draw()));
    tanChk.addEventListener('change', () => ((showTangent = tanChk.checked), draw()));
    x0Sl.addEventListener('input', () => ((x0 = Number(x0Sl.value)), draw()));
    areaChk.addEventListener('change', () => ((showArea = areaChk.checked), draw()));
    aSl.addEventListener('input', () => ((intA = Number(aSl.value)), draw()));
    bSl.addEventListener('input', () => ((intB = Number(bSl.value)), draw()));
    zoomSl.addEventListener('input', () => {
      range = Number(zoomSl.value);
      x0Sl.min = String(-range);
      x0Sl.max = String(range);
      draw();
    });

    clear(
      main,
      h(
        'div',
        { class: 'lab-grid' },
        h(
          'div',
          { class: 'lab-panel' },
          h('h2', {}, 'Fonksiyon grafik çizici'),
          h('label', { class: 'lab-lbl' }, 'f(x) =', inA),
          h('label', { class: 'lab-lbl' }, 'g(x) =', inB),
          errBox,
          presetBar,
          h('label', { class: 'lab-chk' }, tanChk, ' Türev teğetini göster'),
          h('label', { class: 'lab-sl' }, h('span', {}, 'Teğet noktası x₀'), x0Sl),
          h('label', { class: 'lab-chk' }, areaChk, ' İntegral alanını boya'),
          h('label', { class: 'lab-sl' }, h('span', {}, 'Alt sınır a'), aSl),
          h('label', { class: 'lab-sl' }, h('span', {}, 'Üst sınır b'), bSl),
          h('label', { class: 'lab-sl' }, h('span', {}, 'Yakınlaştır / uzaklaştır'), zoomSl),
        ),
        h('div', { class: 'lab-stage' }, stage, readout),
      ),
    );
    draw();
  }

  // ---------------------------------------------------------------- Tool 2: Draggable Geometry (Triangle + Unit Circle)
  function renderGeometry() {
    let sub: 'ucgen' | 'cember' = 'ucgen';
    const subWrap = h('div', { class: 'lab-sub' });

    const drawSub = () => {
      const switcher = h(
        'div',
        { class: 'sp-modes', role: 'group', 'aria-label': 'Geometri aracı' },
        h('button', { class: `fchip ${sub === 'ucgen' ? 'on' : ''}`.trim(), type: 'button', onclick: () => ((sub = 'ucgen'), drawSub()) }, 'Sürüklenebilir Üçgen'),
        h('button', { class: `fchip ${sub === 'cember' ? 'on' : ''}`.trim(), type: 'button', onclick: () => ((sub = 'cember'), drawSub()) }, 'Birim Çember (sin / cos)'),
      );

      if (sub === 'ucgen') {
        const pts: [number, number][] = [
          [110, 270],
          [400, 270],
          [240, 75],
        ];
        const names = ['A', 'B', 'C'];
        let drag = -1;
        const svgBox = h('div', { class: 'lab-svg-box' });
        const info = h('div', { class: 'lab-readout' });

        const dist = (p: [number, number], q: [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
        const angle = (a: [number, number], b: [number, number], c: [number, number]) => {
          const u1 = a[0] - b[0];
          const u2 = a[1] - b[1];
          const v1 = c[0] - b[0];
          const v2 = c[1] - b[1];
          const cos = Math.max(-1, Math.min(1, (u1 * v1 + u2 * v2) / (Math.hypot(u1, u2) * Math.hypot(v1, v2) || 1)));
          return (Math.acos(cos) * 180) / Math.PI;
        };

        const svg = svgEl('svg', { viewBox: '0 0 520 340', class: 'lab-svg lab-drag', role: 'img', 'aria-label': 'Sürüklenebilir üçgen' });

        const drawTri = () => {
          svg.innerHTML = '';
          const [A, B, C] = pts;
          const a = dist(B, C);
          const b = dist(A, C);
          const c = dist(A, B);
          const angA = angle(B, A, C);
          const angB = angle(A, B, C);
          const angC = angle(A, C, B);
          const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;

          svg.append(svgEl('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: 'var(--tone-info)', 'fill-opacity': 0.16, stroke: 'var(--tone-info)', 'stroke-width': 2.4 }));

          // Edge length labels
          const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
          for (const [m, len] of [
            [mid(B, C), a],
            [mid(A, C), b],
            [mid(A, B), c],
          ] as [[number, number], number][]) {
            svg.append(svgEl('text', { x: m[0], y: m[1] - 6, fill: 'var(--tone-dim)', 'font-size': 12, 'text-anchor': 'middle' }, (len / 25).toFixed(1)));
          }

          // Vertices
          const angs = [angA, angB, angC];
          pts.forEach((p, idx) => {
            svg.append(svgEl('circle', { cx: p[0], cy: p[1], r: 10, fill: 'var(--tone-acc)', stroke: 'var(--bg)', 'stroke-width': 2, 'data-v': idx, style: 'cursor:grab' }));
            svg.append(svgEl('text', { x: p[0], y: p[1] - 15, fill: 'var(--tone-fg)', 'font-size': 13, 'font-weight': 700, 'text-anchor': 'middle' }, `${names[idx]} (${Math.round(angs[idx])}°)`));
          });

          const maxA = Math.max(angA, angB, angC);
          const kind = Math.abs(maxA - 90) < 2 ? 'Dik üçgen' : maxA > 90 ? 'Geniş açılı' : 'Dar açılı';
          clear(
            info,
            h('span', { class: 'ro-chip' }, `∠A + ∠B + ∠C = ${Math.round(angA)}° + ${Math.round(angB)}° + ${Math.round(angC)}° = 180°`),
            h('span', { class: 'ro-chip ro-info' }, `${kind} · Alan ≈ ${(area / 625).toFixed(1)} br²`),
          );
        };

        const toSvgPt = (e: PointerEvent): [number, number] => {
          const r = svg.getBoundingClientRect();
          const x = Math.max(24, Math.min(496, ((e.clientX - r.left) / r.width) * 520));
          const y = Math.max(28, Math.min(316, ((e.clientY - r.top) / r.height) * 340));
          return [x, y];
        };

        svg.addEventListener('pointerdown', (e) => {
          const p = toSvgPt(e);
          drag = pts.findIndex((v) => dist(v, p) < 26);
          if (drag >= 0) {
            svg.setPointerCapture?.(e.pointerId);
            e.preventDefault();
          }
        });
        svg.addEventListener('pointermove', (e) => {
          if (drag < 0) return;
          pts[drag] = toSvgPt(e);
          drawTri();
        });
        svg.addEventListener('pointerup', () => (drag = -1));
        svg.addEventListener('pointercancel', () => (drag = -1));

        svgBox.append(svg);
        drawTri();
        clear(
          subWrap,
          switcher,
          h('p', { class: 'p-note' }, 'Köşeleri (A, B, C) sürükleyerek üçgeni değiştir; iç açıların toplamı her zaman 180° kalır.'),
          svgBox,
          info,
        );
      } else {
        let deg = 45;
        const sl = h('input', { type: 'range', min: '0', max: '360', step: '1', value: String(deg), 'aria-label': 'Açı (derece)' });
        const svgBox = h('div', { class: 'lab-svg-box' });
        const info = h('div', { class: 'lab-readout' });

        const drawCircle = () => {
          const rad = (deg * Math.PI) / 180;
          const cx = 200;
          const cy = 170;
          const R = 120;
          const px = cx + R * Math.cos(rad);
          const py = cy - R * Math.sin(rad);
          const cosV = Math.cos(rad);
          const sinV = Math.sin(rad);
          const tanV = Math.abs(cosV) < 1e-4 ? Number.NaN : sinV / cosV;

          const svg = svgEl('svg', { viewBox: '0 0 400 340', class: 'lab-svg', role: 'img', 'aria-label': `Birim çember, açı ${deg} derece` });
          svg.append(svgEl('line', { x1: 30, y1: cy, x2: 370, y2: cy, stroke: 'var(--line)', 'stroke-width': 1.2 }));
          svg.append(svgEl('line', { x1: cx, y1: 20, x2: cx, y2: 320, stroke: 'var(--line)', 'stroke-width': 1.2 }));
          svg.append(svgEl('circle', { cx, cy, r: R, fill: 'none', stroke: 'var(--tone-dim)', 'stroke-width': 1.8 }));
          // cos (horizontal) & sin (vertical) legs
          svg.append(svgEl('line', { x1: cx, y1: cy, x2: px, y2: cy, stroke: 'var(--tone-info)', 'stroke-width': 3 }));
          svg.append(svgEl('line', { x1: px, y1: cy, x2: px, y2: py, stroke: 'var(--tone-ok)', 'stroke-width': 3 }));
          svg.append(svgEl('line', { x1: cx, y1: cy, x2: px, y2: py, stroke: 'var(--tone-acc)', 'stroke-width': 2.2 }));
          svg.append(svgEl('circle', { cx: px, cy: py, r: 7, fill: 'var(--tone-acc)', stroke: 'var(--bg)', 'stroke-width': 2 }));
          svg.append(svgEl('text', { x: cx + 10, y: 34, fill: 'var(--tone-ok)', 'font-size': 12 }, 'sin θ'));
          svg.append(svgEl('text', { x: 356, y: cy - 8, fill: 'var(--tone-info)', 'font-size': 12, 'text-anchor': 'end' }, 'cos θ'));

          clear(svgBox, svg);
          clear(
            info,
            h('span', { class: 'ro-chip' }, `θ = ${deg}° (${fmt(rad, 2)} rad)`),
            h('span', { class: 'ro-chip ro-info' }, `cos θ = ${fmt(cosV, 3)}`),
            h('span', { class: 'ro-chip ro-ok' }, `sin θ = ${fmt(sinV, 3)}`),
            h('span', { class: 'ro-chip' }, `tan θ = ${fmt(tanV, 3)}`),
          );
        };

        sl.addEventListener('input', () => ((deg = Number(sl.value)), drawCircle()));
        const quick = [0, 30, 45, 60, 90, 120, 180, 270].map((d) =>
          h(
            'button',
            {
              class: 'fchip',
              type: 'button',
              onclick: () => {
                deg = d;
                sl.value = String(d);
                drawCircle();
              },
            },
            `${d}°`,
          ),
        );

        drawCircle();
        clear(
          subWrap,
          switcher,
          h('div', { class: 'lab-presets' }, ...quick),
          h('label', { class: 'lab-sl' }, h('span', {}, 'Açıyı kaydır'), sl),
          svgBox,
          info,
        );
      }
    };

    drawSub();
    clear(main, subWrap);
  }

  // ---------------------------------------------------------------- Tool 3: Probability & Monte Carlo π
  function renderProbability() {
    // Monte Carlo π
    let total = 0;
    let inside = 0;
    const cv = h('canvas', { class: 'mc-cv', width: '260', height: '260', 'aria-label': 'Monte Carlo pi alanı' });
    const ctx = cv.getContext('2d');
    const mcStat = h('div', { class: 'lab-readout' });

    const resetMc = () => {
      total = 0;
      inside = 0;
      if (ctx) {
        ctx.clearRect(0, 0, 260, 260);
        ctx.strokeStyle = '#6fb1f5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 260, 260, -Math.PI / 2, 0);
        ctx.stroke();
      }
      updateMc();
    };

    const updateMc = () => {
      const est = total > 0 ? (4 * inside) / total : 0;
      clear(
        mcStat,
        h('span', { class: 'ro-chip' }, `Atış: ${total} · İçeride: ${inside}`),
        h('span', { class: 'ro-chip ro-ok' }, total > 0 ? `π ≈ ${est.toFixed(4)} (gerçek: 3.1416)` : 'Nokta atarak π sayısını tahmin et'),
      );
    };

    const drop = (n: number) => {
      for (let i = 0; i < n; i++) {
        const x = Math.random();
        const y = Math.random();
        const hit = x * x + y * y <= 1;
        total++;
        if (hit) inside++;
        if (ctx) {
          ctx.fillStyle = hit ? '#5fd39a' : '#ff5a7a';
          ctx.fillRect(x * 260, (1 - y) * 260, 2, 2);
        }
      }
      updateMc();
    };

    // Dice experiment (sum of 2 dice: 2..12)
    const counts = Array<number>(13).fill(0);
    let rolls = 0;
    const diceBars = h('div', { class: 'dice-bars' });
    const diceMeta = h('p', { class: 'p-note' });

    const drawDice = () => {
      const maxC = Math.max(1, ...counts);
      diceMeta.textContent = rolls ? `${rolls} atış (2 zar toplamı). En sık gelen toplam teorik olarak 7'dir.` : 'İki zar atarak toplamların dağılımını gözlemle.';
      clear(
        diceBars,
        ...Array.from({ length: 11 }, (_, idx) => {
          const sum = idx + 2;
          const pct = Math.round((100 * counts[sum]) / maxC);
          return h(
            'div',
            { class: 'dbar-col' },
            h('span', { class: 'dbar-n' }, String(counts[sum])),
            h('div', { class: 'dbar-track' }, h('i', { style: `height:${pct}%` })),
            h('span', { class: 'dbar-l' }, String(sum)),
          );
        }),
      );
    };

    const rollDice = (n: number) => {
      for (let i = 0; i < n; i++) {
        const s = 1 + Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6);
        counts[s]++;
        rolls++;
      }
      drawDice();
    };

    resetMc();
    drawDice();

    clear(
      main,
      h(
        'div',
        { class: 'lab-two' },
        h(
          'section',
          { class: 'dash-card' },
          h('h2', {}, 'Monte Carlo ile π tahmini'),
          h('p', { class: 'p-note' }, 'Birim kareye rastgele noktalar atılır. Çeyrek çemberin içine düşen oran π/4 değerine yaklaşır.'),
          h('div', { class: 'mc-wrap' }, cv),
          mcStat,
          h(
            'div',
            { class: 'lab-presets' },
            h('button', { class: 'btn small', type: 'button', onclick: () => drop(20) }, '+20 nokta'),
            h('button', { class: 'btn small', type: 'button', onclick: () => drop(200) }, '+200 nokta'),
            h('button', { class: 'btn small primary', type: 'button', onclick: () => drop(1000) }, '+1000 nokta'),
            h('button', { class: 'btn small ghost', type: 'button', onclick: resetMc }, 'Sıfırla'),
          ),
        ),
        h(
          'section',
          { class: 'dash-card' },
          h('h2', {}, 'İki Zar Dağılımı'),
          diceMeta,
          diceBars,
          h(
            'div',
            { class: 'lab-presets' },
            h('button', { class: 'btn small', type: 'button', onclick: () => rollDice(1) }, '1 kez at'),
            h('button', { class: 'btn small', type: 'button', onclick: () => rollDice(25) }, '+25 atış'),
            h('button', { class: 'btn small primary', type: 'button', onclick: () => rollDice(200) }, '+200 atış'),
            h(
              'button',
              {
                class: 'btn small ghost',
                type: 'button',
                onclick: () => {
                  counts.fill(0);
                  rolls = 0;
                  drawDice();
                },
              },
              'Sıfırla',
            ),
          ),
        ),
      ),
    );
  }

  // ---------------------------------------------------------------- Tool 4: Number Lab (Sieve + Prime Factors + Base Converter)
  function renderNumbers() {
    // 1) Eratosthenes sieve 1..100
    const N = 100;
    const state = Array<'idle' | 'prime' | 'comp'>(N + 1).fill('idle');
    state[1] = 'comp';
    let curP = 2;
    let sieveTimer = 0;
    const stopSieve = () => {
      if (sieveTimer) {
        clearInterval(sieveTimer);
        sieveTimer = 0;
      }
    };
    cleanup = stopSieve;

    const sieveGrid = h('div', { class: 'sieve-grid' });
    const sieveNote = h('p', { class: 'p-note' });

    const drawSieve = () => {
      const primes = state.filter((s) => s === 'prime').length;
      sieveNote.textContent = curP > 10 ? `Tamamlandı! 1–100 arasında ${primes} asal sayı bulundu.` : `Sıradaki asal aday: ${curP}`;
      clear(
        sieveGrid,
        ...Array.from({ length: N }, (_, idx) => {
          const n = idx + 1;
          return h('span', { class: `sv-cell sv-${state[n]}` }, String(n));
        }),
      );
    };

    const stepSieve = () => {
      while (curP <= 10 && state[curP] === 'comp') curP++;
      if (curP > 10) {
        for (let k = 2; k <= N; k++) if (state[k] === 'idle') state[k] = 'prime';
        stopSieve();
        drawSieve();
        return;
      }
      state[curP] = 'prime';
      for (let m = curP * curP; m <= N; m += curP) state[m] = 'comp';
      curP++;
      drawSieve();
    };

    const resetSieve = () => {
      stopSieve();
      state.fill('idle');
      state[1] = 'comp';
      curP = 2;
      drawSieve();
    };

    // 2) Prime factorization + Base converter
    const numIn = h('input', { class: 'lab-in', type: 'number', min: '2', max: '10000000', value: '360', 'aria-label': 'Çarpanlarına ayrılacak sayı' });
    const facOut = h('div', { class: 'fac-out' });

    const drawFac = () => {
      const n = Math.floor(Number(numIn.value));
      if (!Number.isFinite(n) || n < 2 || n > 10_000_000) {
        clear(facOut, h('p', { class: 'p-note' }, '2 ile 10 000 000 arasında bir tam sayı gir.'));
        return;
      }
      let rem = n;
      const factors: [number, number][] = [];
      for (let d = 2; d * d <= rem; d++) {
        if (rem % d === 0) {
          let exp = 0;
          while (rem % d === 0) {
            rem /= d;
            exp++;
          }
          factors.push([d, exp]);
        }
      }
      if (rem > 1) factors.push([rem, 1]);
      const tex = `${n} = ` + factors.map(([p, e]) => (e === 1 ? String(p) : `${p}^{${e}}`)).join(' \\cdot ');
      const divCount = factors.reduce((acc, [, e]) => acc * (e + 1), 1);
      const isPrime = factors.length === 1 && factors[0][1] === 1;
      clear(
        facOut,
        h('div', { class: 'fac-tex', html: math(tex, true) }),
        h('p', { class: 'p-note' }, isPrime ? `${n} bir asal sayıdır.` : `Pozitif bölen sayısı: ${divCount}`),
        h(
          'div',
          { class: 'base-grid' },
          h('div', { class: 'stat-box' }, h('strong', {}, n.toString(2)), h('span', {}, 'İkilik (taban 2)')),
          h('div', { class: 'stat-box' }, h('strong', {}, n.toString(8)), h('span', {}, 'Sekizlik (taban 8)')),
          h('div', { class: 'stat-box' }, h('strong', {}, n.toString(16).toUpperCase()), h('span', {}, 'Onaltılık (taban 16)')),
        ),
      );
    };

    numIn.addEventListener('input', drawFac);
    drawSieve();
    drawFac();

    clear(
      main,
      h(
        'div',
        { class: 'lab-two' },
        h(
          'section',
          { class: 'dash-card' },
          h('h2', {}, 'Eratosthenes Kalburu (1–100)'),
          sieveNote,
          sieveGrid,
          h(
            'div',
            { class: 'lab-presets' },
            h('button', { class: 'btn small primary', type: 'button', onclick: stepSieve }, 'Adım ilerle'),
            h(
              'button',
              {
                class: 'btn small',
                type: 'button',
                onclick: () => {
                  if (sieveTimer) return;
                  stepSieve();
                  sieveTimer = window.setInterval(stepSieve, 550);
                },
              },
              'Otomatik oynat',
            ),
            h('button', { class: 'btn small ghost', type: 'button', onclick: resetSieve }, 'Sıfırla'),
          ),
        ),
        h(
          'section',
          { class: 'dash-card' },
          h('h2', {}, 'Asal Çarpanlar & Taban Çevirici'),
          h('label', { class: 'lab-lbl' }, 'Tam sayı', numIn),
          facOut,
        ),
      ),
    );
  }

  function render() {
    drawHead();
    if (tool === 'grafik') renderPlotter();
    else if (tool === 'geometri') renderGeometry();
    else if (tool === 'olasilik') renderProbability();
    else renderNumbers();
    main.scrollTop = 0;
  }

  render();
  return { el: root, title: 'Keşfet Laboratuvarı', destroy: stop };
}

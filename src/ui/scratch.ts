// Scratchpad overlay for the work board (pen colors, eraser, undo, clear; touch + mouse).
import { h } from './dom';

interface Stroke {
  erase: boolean;
  color: string;
  width: number;
  pts: [number, number][];
}

export interface Scratch {
  open(): void;
  close(): void;
  toggle(): void;
  clear(): void;
  isOpen(): boolean;
  destroy(): void;
}

const COLORS: [string, string][] = [
  ['#ff8a5c', 'Turuncu kalem'],
  ['#6fb1f5', 'Mavi kalem'],
  ['#5fd39a', 'Yeşil kalem'],
];

export function attachScratch(stage: HTMLElement): Scratch {
  let active = false;
  let erase = false;
  let color = COLORS[0][0];
  let strokes: Stroke[] = [];
  let drawing: Stroke | null = null;

  const canvas = h('canvas', { class: 'scratch-cv', 'aria-label': 'Karalama tahtası' });
  const ctx = canvas.getContext('2d');

  const colorBtns = COLORS.map(([hex, label]) =>
    h('button', {
      class: `sc-dot ${hex === color ? 'on' : ''}`.trim(),
      type: 'button',
      style: `--dot:${hex}`,
      'aria-label': label,
      'aria-pressed': String(hex === color),
      onclick: () => {
        erase = false;
        color = hex;
        syncTools();
      },
    }),
  );

  const eraseBtn = h(
    'button',
    {
      class: 'btn ghost small',
      type: 'button',
      'aria-pressed': 'false',
      onclick: () => {
        erase = !erase;
        syncTools();
      },
    },
    'Silgi',
  );

  const undoBtn = h(
    'button',
    {
      class: 'btn ghost small',
      type: 'button',
      onclick: () => {
        strokes.pop();
        redraw();
      },
    },
    'Geri al',
  );

  const clearBtn = h(
    'button',
    {
      class: 'btn ghost small',
      type: 'button',
      onclick: () => {
        strokes = [];
        redraw();
      },
    },
    'Temizle',
  );

  const closeBtn = h(
    'button',
    {
      class: 'btn small',
      type: 'button',
      onclick: () => close(),
    },
    'Kapat',
  );

  const bar = h('div', { class: 'scratch-bar', role: 'toolbar', 'aria-label': 'Karalama araçları' }, ...colorBtns, eraseBtn, undoBtn, clearBtn, closeBtn);
  const layer = h('div', { class: 'scratch-layer hidden' }, bar, canvas);
  stage.append(layer);

  function syncTools() {
    colorBtns.forEach((b, i) => {
      const on = !erase && color === COLORS[i][0];
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    eraseBtn.classList.toggle('on', erase);
    eraseBtn.setAttribute('aria-pressed', String(erase));
  }

  function resize() {
    if (!active) return;
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr));
    const hPx = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== hPx) {
      canvas.width = w;
      canvas.height = hPx;
    }
    redraw();
  }

  function redraw() {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of strokes) {
      if (s.pts.length === 0) continue;
      ctx.save();
      ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] + 0.1, s.pts[0][1] + 0.1);
      ctx.stroke();
      ctx.restore();
    }
  }

  function point(e: PointerEvent): [number, number] {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  const onDown = (e: PointerEvent) => {
    if (!active || e.button === 2) return;
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
    drawing = { erase, color, width: erase ? 22 : 3.2, pts: [point(e)] };
    strokes.push(drawing);
    redraw();
  };
  const onMove = (e: PointerEvent) => {
    if (!drawing) return;
    e.preventDefault();
    drawing.pts.push(point(e));
    redraw();
  };
  const onUp = () => {
    drawing = null;
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  ro?.observe(layer);

  function open() {
    active = true;
    layer.classList.remove('hidden');
    stage.classList.add('scratch-on');
    requestAnimationFrame(resize);
  }
  function close() {
    active = false;
    drawing = null;
    layer.classList.add('hidden');
    stage.classList.remove('scratch-on');
  }

  return {
    open,
    close,
    toggle() {
      if (active) close();
      else open();
    },
    clear() {
      strokes = [];
      redraw();
    },
    isOpen: () => active,
    destroy() {
      ro?.disconnect();
      layer.remove();
    },
  };
}

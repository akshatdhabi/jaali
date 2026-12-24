// Chart: a line or columns, kept plain. One series in the accent colour, an optional second one in grey
// to compare with, a hairline grid, a readout where you point, and a table behind every chart.
import { clamp, reduced } from './util.js';

const SVG = 'http://www.w3.org/2000/svg';
const LEFT = 48;
const BOTTOM = 28;
const TOP = 14;
const STEPS = [1, 1.5, 2, 3, 5, 7.5, 10];

/** The next round number at or above max, for the top of the axis. */
export function niceMax(max) {
  if (!(max > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  return STEPS.find((step) => step >= max / power - 1e-9) * power;
}

const make = (tag, attributes = {}, text) => {
  const el = document.createElement(tag);
  Object.assign(el, attributes);
  if (text !== undefined) el.textContent = text;
  return el;
};

/**
 * chart(el, {
 *   kind: 'line' | 'columns',
 *   title, description,             // description is read out in place of the picture
 *   labels: ['Jul', 'Aug'],         // under the axis. names: longer ones for the readout and the table
 *   series: [{ name, values }, { name, values }],   // the second one is the comparison, lines only
 *   format: (v) => string,
 *   limit: { value, label },        // a dashed line, columns only
 *   mark: (i) => 'pop' | 'quiet' | '',   // colour one column by what it means, columns only
 *   note: (i) => string,            // an extra line in the readout
 *   height, ticks
 * })
 * Returns { set(changes), stop() }.
 */
export function chart(el, options) {
  let o = { kind: 'line', format: String, height: 280, ticks: 8, ...options };
  let width = 0;
  let shown = o.series[0].values.map(() => 0);
  let top = 1;
  let hovered = -1;
  let frame = 0;
  let started = false;

  const title = make('h3');
  const key = make('div', { className: 'j-chart__key' });
  const toggle = make('button', { type: 'button', className: 'j-chart__toggle' }, 'table');
  const plot = make('div', { className: 'j-chart__plot' });
  const svg = document.createElementNS(SVG, 'svg');
  const tip = make('div', { className: 'j-chart__tip' });
  const table = make('div', { className: 'j-chart__table', hidden: true, tabIndex: 0 });
  const head = make('div', { className: 'j-chart__head' });
  const side = make('div', { className: 'j-chart__side' });
  svg.setAttribute('role', 'img');
  side.append(key, toggle);
  head.append(title, side);
  plot.append(svg, tip, table);
  el.classList.add('j-chart');
  el.replaceChildren(head, plot);

  const count = () => o.labels.length;
  const name = (i) => (o.names || o.labels)[i];
  const x = (i) => (o.kind === 'line'
    ? LEFT + ((width - LEFT - 8) * i) / (count() - 1)
    : LEFT + ((width - LEFT) * (i + 0.5)) / count());
  const y = (v) => o.height - BOTTOM - ((o.height - BOTTOM - TOP) * v) / top;

  function shape(tag, attributes, text) {
    const node = document.createElementNS(SVG, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    svg.append(node);
  }

  function drawAxis() {
    for (const part of [0, 0.5, 1]) {
      const at = y(top * part);
      shape('line', { x1: LEFT, x2: width, y1: at, y2: at, class: part ? 'grid' : 'axis' });
      shape('text', { x: 0, y: at + 5 }, o.format(top * part));
    }
    const every = Math.ceil(count() / (width < 520 ? 4 : o.ticks));
    o.labels.forEach((label, i) => {
      if (i % every) return;
      shape('text', { x: x(i), y: o.height - 6, 'text-anchor': o.kind === 'line' && !i ? 'start' : 'middle' }, label);
    });
  }
  function drawLine() {
    const d = (values) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const compare = o.series[1];
    if (compare) shape('path', { d: d(compare.values), class: 'line line--compare' });
    shape('path', { d: d(shown), class: 'line' });
    if (hovered < 0) {
      shape('circle', { cx: x(count() - 1), cy: y(shown[count() - 1]), r: 5, class: 'point' });
      return;
    }
    shape('line', { x1: x(hovered), x2: x(hovered), y1: TOP, y2: o.height - BOTTOM, class: 'cursor' });
    if (compare) shape('circle', { cx: x(hovered), cy: y(compare.values[hovered]), r: 5, class: 'point point--compare' });
    shape('circle', { cx: x(hovered), cy: y(shown[hovered]), r: 5, class: 'point' });
  }
  function drawColumns() {
    const slot = (width - LEFT) / count();
    const w = Math.min(44, slot * 0.78);
    shown.forEach((v, i) => {
      const from = y(v);
      const h = o.height - BOTTOM - from;
      if (h <= 0) return;
      const r = Math.min(4, h);
      const mark = o.mark?.(i);
      shape('path', {
        d: `M${x(i) - w / 2} ${from + h}V${from + r}q0-${r} ${r}-${r}h${w - 2 * r}q${r} 0 ${r} ${r}V${from + h}Z`,
        class: ['column', mark && `column--${mark}`, hovered >= 0 && hovered !== i && 'is-dim'].filter(Boolean).join(' ')
      });
    });
    if (o.limit) {
      const at = y(o.limit.value);
      shape('line', { x1: LEFT, x2: width, y1: at, y2: at, class: 'limit' });
      shape('text', { x: LEFT, y: at - 8 }, o.limit.label);
    }
  }
  function draw() {
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${width} ${o.height}`);
    svg.style.height = `${o.height}px`;
    drawAxis();
    if (o.kind === 'line') drawLine(); else drawColumns();
  }

  // grow from what is on screen to the new values
  function grow() {
    const from = shown;
    const to = o.series[0].values;
    const t0 = performance.now();
    started = true;
    cancelAnimationFrame(frame);
    const step = (now) => {
      const t = reduced() ? 1 : clamp((now - t0) / 700);
      shown = to.map((v, i) => {
        const late = o.kind === 'line' ? t : clamp(t * 1.5 - (i / to.length) * 0.5);
        return (from[i] ?? 0) + (v - (from[i] ?? 0)) * (1 - (1 - late) ** 4);
      });
      draw();
      if (t < 1) frame = requestAnimationFrame(step);
    };
    step(t0);
  }

  function read(i) {
    if (i === hovered) return;
    hovered = i;
    draw();
    tip.classList.toggle('is-on', i >= 0);
    if (i < 0) return;
    const lines = o.series.map((s) => (o.series.length > 1 ? `${s.name} ${o.format(s.values[i])}` : o.format(s.values[i])));
    const note = o.note?.(i);
    if (note) lines.push(note);
    tip.replaceChildren(make('b', {}, name(i)), ...lines.map((line) => make('span', {}, line)));
    const highest = Math.max(...o.series.map((s) => s.values[i]));
    const left = clamp(x(i) - tip.offsetWidth / 2, 0, width - tip.offsetWidth);
    tip.style.transform = `translate(${left}px, ${Math.max(-10, y(highest) - tip.offsetHeight - 14)}px)`;
  }
  const point = (e) => {
    const at = e.clientX - svg.getBoundingClientRect().left - LEFT;
    const i = o.kind === 'line' ? (at / (width - LEFT - 8)) * (count() - 1) : (at / (width - LEFT)) * count() - 0.5;
    read(Math.round(clamp(i, 0, count() - 1)));
  };

  function write() {
    title.textContent = o.title;
    svg.setAttribute('aria-label', o.description || o.title);
    key.replaceChildren(...(o.series.length > 1 ? o.series.map((s) => make('span', {}, s.name)) : []));
    top = niceMax(Math.max(...o.series.flatMap((s) => s.values), o.limit?.value ?? 0));
    const row = (cells, tag) => { const tr = make('tr'); tr.append(...cells.map((cell) => make(tag, {}, cell))); return tr; };
    const rows = make('table', { className: 'j-table' });
    rows.append(row(['', ...o.series.map((s) => s.name)], 'th'), ...o.labels.map((_, i) => row([name(i), ...o.series.map((s) => o.format(s.values[i]))], 'td')));
    table.replaceChildren(rows);
    table.style.height = `${o.height}px`;
  }

  svg.addEventListener('pointermove', point);
  svg.addEventListener('pointerdown', point);
  svg.addEventListener('pointerleave', () => read(-1));
  toggle.addEventListener('click', () => {
    table.hidden = !table.hidden;
    svg.toggleAttribute('hidden', !table.hidden);
    toggle.textContent = table.hidden ? 'table' : 'chart';
  });

  // draw at the real width, and wait to be seen before growing
  const onScreen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || !width) return;
    onScreen.disconnect();
    grow();
  });
  const fit = () => {
    if (!plot.clientWidth || plot.clientWidth === width) return;
    width = plot.clientWidth;
    draw();
    if (!started) { onScreen.disconnect(); onScreen.observe(plot); }
  };
  const resize = new ResizeObserver(() => requestAnimationFrame(fit)); // drawing changes the height, so wait a frame
  write();
  resize.observe(plot);

  return {
    set(changes) { o = { ...o, ...changes }; read(-1); write(); grow(); },
    stop() { cancelAnimationFrame(frame); onScreen.disconnect(); resize.disconnect(); }
  };
}

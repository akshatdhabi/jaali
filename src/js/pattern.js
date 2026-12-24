// The pattern: motifs from Rajasthan, drawn once to a small tile and repeated by the browser.
//   patternTile()   one repeat as an image
//   jaaliPattern()  the backdrop: faint in two corners, coloured in where the light falls
//   print()         the same pattern as a CSS mask, for buttons, tiles and switches
// Nothing is redrawn per frame. The drift and the idle light are compositor animations, and script runs
// only while the light follows something.
import { mix } from '../tokens/derive.mjs';
import { look, onLook } from './look.js';
import { reduced } from './util.js';

const TAU = Math.PI * 2;
const DRIFT = 5;        // px per second
const IDLE = 3500;      // ms after the last pointer move before the light wanders off
const WANDER = 60000;   // ms for one round of the idle light
const STRENGTH = { quiet: 0.6, medium: 1, strong: 1.5 };
// how far each colour stands off the ground at medium strength
const TINT = {
  dark: { line: 0.52, a: 0.3, b: 0.36, c: 0.22 },
  light: { line: 0.4, a: 0.2, b: 0.55, c: 0.4 }
};

const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ring = (g, count, radius, size) => {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU;
    g.beginPath();
    g.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, size, 0, TAU);
    g.stroke();
  }
};

// Path2D does not exist on a server, so the paths are made on first use
let paths;
const shapes = () => (paths ||= {
  trellis: new Path2D('M0-30C0-18 14-12 30 0C14 12 0 18 0 30C0 18-14 12-30 0C-14-12 0-18 0-30Z'),
  arch: new Path2D('M-19 36V-2C-19-15-7-22 0-35C7-22 19-15 19-2V36Z'),
  innerArch: new Path2D('M-10 36V2C-10-7-4-11 0-18C4-11 10-7 10 2V36Z')
});

// Each motif draws around 0,0. `at` places copies inside one w x h cell, and `cells` is how many cells
// wide a repeat is, for motifs that vary from one copy to the next.
// Colours: line (outlines), a, b, c (fills), ground, on (a line on top of a fill).
const MOTIFS = {
  // the pointed net cut into stone screens
  trellis: {
    w: 60, h: 60, at: [[0, 0]],
    draw(g, colour) {
      const { trellis } = shapes();
      g.lineWidth = 1.1;
      g.strokeStyle = colour.line;
      g.stroke(trellis);
      g.save();
      g.scale(0.5, 0.5);
      g.fillStyle = colour.a;
      g.fill(trellis);
      g.restore();
      g.fillStyle = colour.b;
      for (const [x, y] of [[30, 30], [-30, 30], [30, -30], [-30, -30]]) dot(g, x, y, 2.4);
    }
  },
  // the windows of Hawa Mahal, some of them lit
  windows: {
    w: 54, h: 176, scale: 0.8, cells: 7, at: [[0, 0], [27, 88]],
    draw(g, colour, cell, copy) {
      const { arch, innerArch } = shapes();
      const lit = [colour.b, null, colour.b, colour.a, null, colour.b, null][(cell * 3 + copy * 2) % 7];
      if (lit) { g.fillStyle = lit; g.fill(arch); }
      g.lineWidth = 1.3;
      g.strokeStyle = colour.line;
      g.stroke(arch);
      g.lineWidth = 1;
      g.strokeStyle = lit ? colour.on : colour.line;
      g.stroke(innerArch);
      g.beginPath();
      g.moveTo(0, -18);
      g.lineTo(0, 36);
      g.stroke();
      g.fillStyle = colour.line;
      g.fillRect(-23, 37, 46, 2);
    }
  },
  // the running stripes of a leheriya turban
  lehariya: {
    w: 156, h: 78, scale: 0.9, at: [[0, 0]], once: true,
    draw(g, colour) {
      const stripes = [[colour.a, 4.5], [colour.line, 1.1], [colour.c, 4.5], [colour.line, 1.1], [colour.b, 4.5], [colour.line, 1.1]];
      for (let i = -12; i < 12; i++) {
        [g.strokeStyle, g.lineWidth] = stripes[(i + 12) % 6];
        g.beginPath();
        for (let x = -4; x <= 160; x += 3) g.lineTo(x, i * 13 + x * 0.5 + Math.sin((x / 156) * TAU * 2) * 4.5);
        g.stroke();
      }
    }
  },
  // tie-dye dots in rings
  bandhani: {
    w: 92, h: 92, scale: 0.8, at: [[0, 0], [46, 46]],
    draw(g, colour) {
      g.lineWidth = 1.45;
      g.strokeStyle = colour.c;
      ring(g, 16, 29, 1.7);
      g.lineWidth = 2.3;
      g.strokeStyle = colour.a;
      ring(g, 8, 17, 2.7);
      g.lineWidth = 4;
      g.strokeStyle = colour.b;
      ring(g, 1, 0, 4);
    }
  },
  // the falling and rising steps of a stepwell
  stepwell: {
    w: 120, h: 80, scale: 0.86, at: [[0, 0], [60, 0]],
    draw(g, colour, cell, copy) {
      for (let step = 0; step < 5; step++) {
        const width = (5 - step) * 24 - 10;
        const y = (copy ? -1 : 1) * (32 - step * 15);
        g.globalAlpha = copy ? 1 : 0.28 + 0.18 * step;
        g.fillStyle = copy ? colour.b : colour.a;
        if (!copy || step === 4) g.fillRect(-width / 2, y - 6.5, width, 13);
        g.globalAlpha = 1;
        g.lineWidth = 1.2;
        g.strokeStyle = colour.line;
        if (copy) g.strokeRect(-width / 2, y - 6.5, width, 13);
      }
    }
  }
};

/**
 * One repeat of a pattern as { image, width, height }, where image is a CSS url().
 * colours: { line, a, b, c, on }. Any CSS colour works.
 */
export function patternTile(name, colours, scale = 1) {
  const { w, h, at, cells = 1, once = false, scale: own = 1, draw } = MOTIFS[name];
  const width = w * cells * own * scale;
  const height = h * own * scale;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * 2);
  canvas.height = Math.round(height * 2);
  const g = canvas.getContext('2d');
  g.scale(canvas.width / (w * cells), canvas.height / h);
  // copies spill over the edge, so draw the neighbours too
  const spill = once ? 0 : 1;
  for (let y = -spill; y <= spill; y++) {
    for (let x = -spill; x < cells + spill; x++) {
      at.forEach(([dx, dy], copy) => {
        g.save();
        g.translate(x * w + dx, y * h + dy);
        draw(g, colours, (x + cells) % cells, copy);
        g.restore();
      });
    }
  }
  return { image: `url(${canvas.toDataURL()})`, width, height };
}

/** The theme's colours as #rrggbb, read from the CSS so overrides count too. */
export function colours() {
  const css = getComputedStyle(document.documentElement);
  const g = document.createElement('canvas').getContext('2d');
  const read = (name) => { g.fillStyle = css.getPropertyValue(`--j-${name}`).trim(); return g.fillStyle; };
  return { ground: read('ground'), ink: read('ink'), a: read('accent'), b: read('pop'), c: read('run'), on: read('accent-ink') };
}

const box = (className) => Object.assign(document.createElement('div'), { className });

// a sheet of repeats that drifts by exactly one repeat, so the loop has no seam
function cloth({ image, width, height }, offsetX = 0, offsetY = 0) {
  const el = box('j-pattern__cloth');
  el.style.background = `${image} 0 0 / ${width}px ${height}px`;
  el.style.inset = `${-height * 2 - (offsetY % height)}px ${-width * 2}px ${-height * 2}px ${-width * 2 - (offsetX % width)}px`;
  if (!reduced()) {
    const drift = el.animate({ transform: ['none', `translate3d(${width}px, ${height}px, 0)`] }, { duration: (width / DRIFT) * 1000, iterations: Infinity });
    drift.startTime = 0; // every sheet shares one clock, so they line up
  }
  return el;
}

/**
 * Draw the pattern behind the page: <div class="j-pattern" aria-hidden="true"></div>.
 * It follows the look, so change it with setLook({ pattern, strength }).
 * Returns { follow(fn), stop() }. follow() hands the light to fn, called every frame. It returns
 * { x, y, opacity } in viewport pixels, or null to give the light back to the pointer.
 */
export function jaaliPattern(host) {
  const still = reduced();
  let radius = 0;
  let lens = null;      // a round window onto the bright copy of the pattern
  let through = null;   // that copy, moved the opposite way so it stays put on the page
  let wandering = [];
  let leader = null;
  let at = { x: innerWidth * 0.8, y: innerHeight * 0.25 };
  let target = at;
  let movedAt = -Infinity;
  let frame = 0;
  let resizing = 0;

  const move = ({ x, y }, sign = 1) => `translate3d(${sign * (x - radius)}px, ${sign * (y - radius)}px, 0)`;
  const place = () => {
    lens.style.transform = move(at);
    through.style.transform = move(at, -1);
  };

  function build() {
    settle();
    host.replaceChildren();
    lens = null;
    const { mode, pattern, strength } = look();
    if (pattern === 'none') return;
    radius = innerWidth < 760 ? 210 : 330;

    const full = colours();
    const tint = (key, colour) => mix(full.ground, colour, Math.min(1, TINT[mode][key] * STRENGTH[strength]));
    const faint = { line: tint('line', full.a), a: tint('a', full.a), b: tint('b', full.b), c: tint('c', full.c), on: tint('line', full.a) };
    const bright = { ...full, line: mix(full.ground, full.a, 0.8) };

    const tile = patternTile(pattern, faint);
    for (const side of ['end', 'start']) {
      const corner = box(`j-pattern__corner j-pattern__corner--${side}`);
      host.append(corner);
      corner.append(cloth(tile, corner.offsetLeft, corner.offsetTop), box('j-pattern__fade'));
    }

    lens = box('j-pattern__light');
    lens.style.width = lens.style.height = `${radius * 2}px`;
    through = box('j-pattern__through');
    through.append(cloth(patternTile(pattern, bright)));
    lens.append(through);
    host.append(lens);
    place();
    wake();
  }

  // Left alone, the light wanders. Both layers run the same path in opposite directions, so the browser
  // can do it without script.
  function wander() {
    if (wandering.length) return;
    const path = Array.from({ length: 33 }, (_, i) => ({
      x: innerWidth * (0.74 + Math.sin((i / 32) * TAU) * 0.2),
      y: innerHeight * (0.46 + Math.sin((i / 16) * TAU) * 0.3)
    }));
    for (const [el, sign] of [[lens, 1], [through, -1]]) {
      wandering.push(
        el.animate({ transform: [move(at, sign), move(path[0], sign)] }, { duration: 5000, easing: 'ease-in-out', fill: 'forwards' }),
        el.animate({ transform: path.map((p) => move(p, sign)) }, { duration: WANDER, delay: 5000, iterations: Infinity })
      );
    }
  }

  // stop wandering where the light is now
  function settle() {
    if (!wandering.length) return;
    const { m41, m42 } = new DOMMatrix(getComputedStyle(lens).transform);
    at = { x: m41 + radius, y: m42 + radius };
    wandering.forEach((animation) => animation.cancel());
    wandering = [];
  }

  function tick(now) {
    frame = 0;
    if (!lens) return;
    const led = leader && leader();
    if (led) target = led;
    lens.style.opacity = led ? led.opacity : 1;
    const idle = !led && now - movedAt > IDLE;
    if (idle) {
      wander();
    } else {
      settle();
      const pull = led ? 0.2 : 0.09;
      at = { x: at.x + (target.x - at.x) * pull, y: at.y + (target.y - at.y) * pull };
      place();
    }
    if (leader || !idle) wake();
  }
  function wake() { if (!still && !frame) frame = requestAnimationFrame(tick); }

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    target = { x: e.clientX, y: e.clientY };
    movedAt = performance.now();
    wake();
  };
  // a tap sends one ring of light across the cloth
  const onDown = (e) => {
    if (!lens || e.target.closest('input, select, textarea')) return;
    const wave = box('j-pattern__wave');
    wave.style.left = `${e.clientX}px`;
    wave.style.top = `${e.clientY}px`;
    wave.addEventListener('animationend', () => wave.remove());
    host.append(wave);
  };
  const onResize = () => { clearTimeout(resizing); resizing = setTimeout(build, 200); };

  build();
  const unlook = onLook(build);
  addEventListener('resize', onResize);
  if (!still) {
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onDown, { passive: true });
  }

  return {
    follow(fn) { leader = fn; wake(); },
    stop() {
      unlook();
      clearTimeout(resizing);
      cancelAnimationFrame(frame);
      removeEventListener('resize', onResize);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown);
      lens = null;
      host.replaceChildren();
    }
  };
}

/** Keep --j-print, the pattern as a CSS mask, in step with the look. Returns stop(). */
export function print() {
  const style = document.documentElement.style;
  const clear = () => ['--j-print', '--j-print-size'].forEach((name) => style.removeProperty(name));
  const draw = () => {
    const { pattern } = look();
    if (pattern === 'none') { clear(); return; }
    const soft = 'rgba(255, 255, 255, .42)';
    const { image, width, height } = patternTile(pattern, { line: '#fff', a: soft, b: '#fff', c: soft, on: '#fff' }, 0.52);
    style.setProperty('--j-print', image);
    style.setProperty('--j-print-size', `${width}px ${height}px`);
  };
  draw();
  const unlook = onLook(draw);
  return () => { unlook(); clear(); };
}

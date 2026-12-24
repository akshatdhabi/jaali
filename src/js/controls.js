// The switches for the look: one button for light and dark, and a panel for the rest.
// <button class="j-ring" data-j-mode></button>
// <button class="j-ring" popovertarget="look" aria-label="Look"></button> <div id="look" class="j-menu" popover data-j-look></div>
import { PATTERNS, STRENGTHS, THEMES, look, onLook, setLook, toggleMode } from './look.js';
import { colours, patternTile } from './pattern.js';
import { mix } from '../tokens/derive.mjs';

/** Make a button switch between light and dark. Returns stop(). */
export function modeButton(button) {
  button.innerHTML = '<svg class="j-mode" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z"/></svg>';
  const label = () => {
    const other = look().mode === 'light' ? 'dark' : 'light';
    button.setAttribute('aria-label', `Switch to ${other} mode`);
    button.title = `${other} mode`;
  };
  label();
  button.addEventListener('click', toggleMode);
  const unlook = onLook(label);
  return () => { unlook(); button.removeEventListener('click', toggleMode); };
}

const THEME_SWATCH = (name) => {
  const { accent, pop, run } = THEMES[name][look().mode];
  return `linear-gradient(90deg, ${accent} 50%, ${pop} 50% 75%, ${run} 75%)`;
};
const PATTERN_SWATCH = (name) => {
  if (name === 'none') return 'none';
  const c = colours();
  const { image, width, height } = patternTile(name, { ...c, line: mix(c.ground, c.a, 0.6), a: mix(c.ground, c.a, 0.7), on: c.ground }, 0.55);
  return `${image} 0 0 / ${width}px ${height}px`;
};
const GROUPS = [
  { key: 'theme', title: 'colour', values: Object.keys(THEMES), swatch: THEME_SWATCH },
  { key: 'pattern', title: 'pattern', values: PATTERNS, swatch: PATTERN_SWATCH },
  { key: 'strength', title: 'strength', values: STRENGTHS }
];

/** Fill a panel with the choices for colour, pattern and strength. Returns stop(). */
export function lookPanel(panel) {
  const groups = GROUPS.map(({ key, title, values, swatch }) => {
    const group = document.createElement('div');
    group.className = swatch ? 'j-choices' : 'j-choices j-choices--row';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title);
    const buttons = values.map((value) => {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: value });
      if (swatch) button.prepend(Object.assign(document.createElement('i'), { className: 'j-swatch' }));
      button.addEventListener('click', () => setLook({ [key]: value }));
      return button;
    });
    group.append(...buttons);
    const paint = () => buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', look()[key] === values[i]);
      if (swatch) button.firstChild.style.background = swatch(values[i]);
    });
    return { group, paint };
  });
  const paint = () => groups.forEach((g) => g.paint());
  panel.replaceChildren(...groups.map((g) => g.group));
  paint();
  return onLook(paint);
}

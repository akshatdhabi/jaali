// The look: theme, mode, pattern and strength. Each lives as a data attribute on <html>, so CSS can
// read it, and each is saved in localStorage. Everything that draws listens through onLook().
import { THEMES, DEFAULTS } from './_themes.gen.js';
import { reduced } from './util.js';

export const PATTERNS = ['trellis', 'windows', 'lehariya', 'bandhani', 'stepwell', 'none'];
export const STRENGTHS = ['quiet', 'medium', 'strong'];
export { THEMES };

const SETTINGS = {
  theme: { values: Object.keys(THEMES), initial: DEFAULTS.theme },
  mode: { values: ['dark', 'light', 'auto'], initial: DEFAULTS.mode },
  pattern: { values: PATTERNS, initial: 'trellis' },
  strength: { values: STRENGTHS, initial: 'medium' }
};
const SCHEME = { dark: 'dark', light: 'light', auto: 'light dark' };

const root = () => document.documentElement;
const systemLight = () => matchMedia('(prefers-color-scheme: light)');
const saved = (key) => { try { return localStorage.getItem(`jaali:${key}`); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(`jaali:${key}`, value); } catch { /* storage is blocked */ } };
const valid = (key, value) => SETTINGS[key].values.includes(value);
const current = (key) => (valid(key, root().dataset[key]) ? root().dataset[key] : SETTINGS[key].initial);

/** What is on screen now. mode is always 'dark' or 'light', also when it follows the system. */
export function look() {
  const mode = current('mode');
  return {
    theme: current('theme'),
    mode: mode === 'auto' ? (systemLight().matches ? 'light' : 'dark') : mode,
    pattern: current('pattern'),
    strength: current('strength')
  };
}

/** Change any part of the look: setLook({ mode: 'light', theme: 'amer' }). */
export function setLook(changes, { persist = true } = {}) {
  for (const [key, value] of Object.entries(changes)) {
    if (!SETTINGS[key]) throw new RangeError(`unknown setting "${key}". Use ${Object.keys(SETTINGS).join(', ')}`);
    if (!valid(key, value)) throw new RangeError(`unknown ${key} "${value}". Use ${SETTINGS[key].values.join(', ')}`);
  }
  easeColours();
  for (const [key, value] of Object.entries(changes)) {
    root().dataset[key] = value;
    if (key === 'mode') root().style.colorScheme = SCHEME[value];
    if (persist) save(key, value);
  }
}

export const toggleMode = () => setLook({ mode: look().mode === 'light' ? 'dark' : 'light' });

/** Restore the saved look. mount() calls this. */
export function initLook() {
  for (const key of Object.keys(SETTINGS)) {
    const value = saved(key);
    root().dataset[key] = valid(key, value) ? value : current(key);
  }
  root().style.colorScheme = SCHEME[current('mode')];
}

/** Run fn after every change of look, whoever made it. Returns a function that stops it. */
export function onLook(fn) {
  const observer = new MutationObserver(() => fn(look()));
  observer.observe(root(), { attributes: true, attributeFilter: Object.keys(SETTINGS).map((key) => `data-${key}`) });
  const system = systemLight();
  const onSystem = () => { if (current('mode') === 'auto') fn(look()); };
  system.addEventListener('change', onSystem);
  return () => { observer.disconnect(); system.removeEventListener('change', onSystem); };
}

// colours ease only when the look is changed by hand, never on page load
let easing = 0;
function easeColours() {
  if (reduced()) return;
  root().classList.add('j-reskin');
  clearTimeout(easing);
  easing = setTimeout(() => root().classList.remove('j-reskin'), 700);
}

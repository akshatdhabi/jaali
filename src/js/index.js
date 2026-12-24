// jaali: small, framework-free helpers for the CSS system.
import { initLook } from './look.js';
import { jaaliPattern, print } from './pattern.js';
import { lookPanel, modeButton } from './controls.js';
import { touch } from './touch.js';
import { tapTiles } from './tiles.js';
import { flipWords } from './flip.js';
import { reveal } from './reveal.js';
import { $, $$ } from './util.js';

export { $, $$, EASE, clamp, reduced, slide } from './util.js';
export { mix } from '../tokens/derive.mjs';
export { PATTERNS, STRENGTHS, THEMES, look, setLook, toggleMode, initLook, onLook } from './look.js';
export { jaaliPattern, patternTile, print, colours } from './pattern.js';
export { lookPanel, modeButton } from './controls.js';
export { touch } from './touch.js';
export { liveTile, tapTiles } from './tiles.js';
export { roll } from './roll.js';
export { pivot } from './pivot.js';
export { chart } from './chart.js';
export { sheet } from './sheet.js';
export { toast } from './toast.js';
export { flipWords } from './flip.js';
export { reveal } from './reveal.js';

/**
 * One call for the common setup: the saved look, the pattern, the light and dark button, the look panel,
 * touch, tap tiles, flip words and slide-ins.
 * Returns { pattern, stop() }, where pattern is what jaaliPattern() returned, or null.
 */
export function mount(root = document) {
  initLook();
  const host = $('.j-pattern', root);
  const pattern = host && jaaliPattern(host);
  const stops = [
    print(), touch(), flipWords(root), reveal(root),
    ...$$('[data-j-mode]', root).map(modeButton),
    ...$$('[data-j-look]', root).map(lookPanel)
  ];
  tapTiles(root);
  if (pattern) stops.push(pattern.stop);
  return { pattern, stop: () => stops.forEach((stop) => stop()) };
}

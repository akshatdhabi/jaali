// Contrast audit for the resolved tokens. Pure functions.
// Each check names a pair as it is used in the CSS, so a failure points at a real surface.
import { contrast, mix } from './derive.mjs';

// text needs 4.5:1, graphics need 3:1
export const CHECKS = [
  { fg: 'ink', bg: 'ground', min: 7 },
  { fg: 'ink', bg: 'tile', min: 7 },
  { fg: 'ink', bg: 'raised', min: 7 },
  { fg: 'muted', bg: 'ground', min: 4.5 },
  { fg: 'muted', bg: 'tile', min: 4.5 },
  { fg: 'muted', bg: 'raised', min: 4.5 },
  { fg: 'accentInk', bg: 'accent', min: 4.5 },
  { fg: 'popInk', bg: 'pop', min: 4.5 },
  { fg: 'runInk', bg: 'run', min: 4.5 },
  { fg: 'accent', bg: 'ground', min: 3 },
  { fg: 'accent', bg: 'tile', min: 3 },
  { fg: 'quiet', bg: 'tile', min: 3 }
];

/** Every failing pair across all themes and modes. */
export function audit(resolved) {
  const fails = [];
  for (const [theme, modes] of Object.entries(resolved)) {
    for (const [mode, tokens] of Object.entries(modes)) {
      for (const { fg, bg, min } of CHECKS) {
        const ratio = contrast(tokens[fg], tokens[bg]);
        if (ratio < min) fails.push({ key: `${theme}.${mode}.${fg}-on-${bg}`, ratio, min, fg: tokens[fg], bg: tokens[bg] });
      }
    }
  }
  return fails;
}

/** The smallest nudge of `fg` towards black or white that reaches the minimum, or null. */
export function suggest(fg, bg, min) {
  const toward = contrast('#FFFFFF', bg) > contrast('#000000', bg) ? '#FFFFFF' : '#000000';
  for (let t = 0.02; t <= 1; t += 0.02) {
    const c = mix(fg, toward, t);
    if (contrast(c, bg) >= min) return c.toUpperCase();
  }
  return null;
}

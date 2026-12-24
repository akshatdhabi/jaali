// Colour helpers, and the rule that turns themes.json into the final tokens.
// No DOM and no I/O. Used by the build, the browser code and the tests.

export const ROLES = [
  'ground', 'tile', 'raised', 'line', 'ink', 'muted', 'quiet',
  'accent', 'accentInk', 'pop', 'popInk', 'run', 'runInk'
];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Linear mix of two #RRGGBB colours. t=0 returns a, t=1 returns b. Output is lowercase. */
export function mix(a, b, t) {
  const A = rgb(a);
  const B = rgb(b);
  return '#' + A.map((c, i) => Math.round(c + (B[i] - c) * t).toString(16).padStart(2, '0')).join('');
}

/** WCAG relative luminance. */
export function luminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** One theme in one mode: the shared neutrals plus the theme's three colours. */
export const resolveTheme = (src, name, mode) => ({ ...src.base[mode], ...src.themes[name][mode] });

/** { name: { dark: {...}, light: {...} } } for every theme in the source file. */
export const resolveAll = (src) => Object.fromEntries(Object.keys(src.themes).map((name) => [
  name, { dark: resolveTheme(src, name, 'dark'), light: resolveTheme(src, name, 'light') }
]));

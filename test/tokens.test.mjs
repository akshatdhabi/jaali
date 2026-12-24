// Colour: the maths, and the promises every theme makes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROLES, contrast, luminance, mix, resolveAll } from '../src/tokens/derive.mjs';
import { audit, suggest } from '../src/tokens/audit.mjs';

const src = JSON.parse(readFileSync(new URL('../src/tokens/themes.json', import.meta.url), 'utf8'));
const css = readFileSync(new URL('../dist/tokens.css', import.meta.url), 'utf8');
const resolved = resolveAll(src);
const each = (fn) => Object.entries(resolved).forEach(([name, modes]) => ['dark', 'light'].forEach((mode) => fn(modes[mode], `${name} ${mode}`, mode)));

const hue = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (!d) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
};

test('mix: endpoints and midpoint', () => {
  assert.equal(mix('#000000', '#FFFFFF', 0), '#000000');
  assert.equal(mix('#000000', '#FFFFFF', 1), '#ffffff');
  assert.equal(mix('#000000', '#FFFFFF', 0.5), '#808080');
});

test('contrast: black on white is 21, and a colour on itself is 1', () => {
  assert.ok(Math.abs(contrast('#000000', '#FFFFFF') - 21) < 1e-9);
  assert.ok(Math.abs(contrast('#336699', '#336699') - 1) < 1e-9);
});

test('suggest returns a value that passes', () => {
  assert.ok(contrast(suggest('#444444', '#000000', 4.5), '#000000') >= 4.5);
  assert.ok(contrast(suggest('#CCCCCC', '#FFFFFF', 4.5), '#FFFFFF') >= 4.5);
});

test('twelve themes, and every one has a full token set in dark and in light', () => {
  assert.equal(Object.keys(resolved).length, 12);
  each((tokens, where) => {
    assert.deepEqual(Object.keys(tokens).sort(), [...ROLES].sort(), where);
    for (const role of ROLES) assert.match(tokens[role], /^#[0-9A-F]{6}$/, `${where} ${role}`);
  });
});

test('dark is black', () => assert.equal(src.base.dark.ground, '#000000'));

test('no contrast gaps', () => assert.deepEqual(audit(resolved).map((f) => f.key), []));

test('tiles lift off the page: 1.15:1 or more against the ground', () => {
  each((t, where) => assert.ok(contrast(t.tile, t.ground) >= 1.15, where));
});

test('in dark, what floats is lighter than a tile', () => {
  assert.ok(luminance(src.base.dark.raised) > luminance(src.base.dark.tile));
});

test('the two states read the same in every theme: pop is warm and run is cool', () => {
  each((t, where) => {
    assert.ok(hue(t.pop) < 60 || hue(t.pop) > 340, `${where}: pop has hue ${Math.round(hue(t.pop))}`);
    assert.ok(hue(t.run) > 140 && hue(t.run) < 260, `${where}: run has hue ${Math.round(hue(t.run))}`);
  });
});

test('the CSS has a dark, a light and an auto block for every theme', () => {
  for (const name of Object.keys(src.themes)) {
    const root = name === src.default.theme ? ':root' : `:root[data-theme="${name}"]`;
    for (const mode of ['', '[data-mode="light"]', '[data-mode="auto"]']) assert.ok(css.includes(`${root}${mode} {`), `${name} ${mode || 'dark'}`);
  }
});

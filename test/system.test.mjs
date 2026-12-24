// The rules the system holds itself to, as tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PATTERNS, STRENGTHS } from '../src/js/look.js';
import { niceMax } from '../src/js/chart.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const list = (path) => readdirSync(new URL(`../${path}`, import.meta.url));
const plain = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const css = plain(list('src/css').map((f) => read(`src/css/${f}`)).join('\n'));
const pages = list('docs').filter((f) => f.endsWith('.html'));

test('type uses the four weights from the tokens and nothing else', () => {
  const weights = [...css.matchAll(/font-weight:\s*([^;}]+)/g)].map((m) => m[1].trim());
  for (const weight of weights) assert.match(weight, /^(inherit|var\(--j-(thin|light|text|strong)\))$/);
});

test('charts carry no pattern', () => {
  assert.ok(!/--j-print/.test(plain(read('src/css/60-chart.css'))));
  assert.ok(!/pattern/i.test(read('src/js/chart.js').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')));
});

test('components take their colours from the tokens', () => {
  const colours = css.match(/#[0-9a-f]{3,8}\b|\brgb\(|\bhsl\(/gi) || [];
  assert.deepEqual(colours, []);
});

test('at rest, only the running status animates', () => {
  for (const [, selector] of css.matchAll(/([^{}]+)\{[^{}]*animation:[^;}]*infinite/g)) {
    assert.equal(selector.trim(), '.j-status--run::after');
  }
});

test('the pattern never takes the pointer', () => {
  assert.match(css, /\.j-pattern\s*\{[^}]*pointer-events:\s*none/);
});

test('every class is prefixed, apart from states and the insides of a component', () => {
  const allowed = /^(j-|is-)|^(end|grid|axis|cursor|limit|line|line--compare|point|point--compare|column|column--quiet|column--pop|jaali)$/;
  const classes = new Set([...css.replace(/"[^"]*"/g, '').matchAll(/\.([a-z][\w-]*)/gi)].map((m) => m[1]));
  assert.deepEqual([...classes].filter((name) => !allowed.test(name)), []);
});

test('the modules import where there is no DOM, for server rendering', async () => {
  const m = await import('../src/js/index.js');
  assert.equal(typeof m.mount, 'function');
  assert.deepEqual(PATTERNS, ['trellis', 'windows', 'lehariya', 'bandhani', 'stepwell', 'none']);
  assert.deepEqual(STRENGTHS, ['quiet', 'medium', 'strong']);
});

test('the types cover every export', async () => {
  const types = read('src/js/index.d.ts');
  for (const name of Object.keys(await import('../src/js/index.js'))) {
    assert.ok(new RegExp(`export (const|function) ${name.replaceAll('$', '\\$')}[:(]`).test(types), `${name} has no type`);
  }
});

test('niceMax rounds up to a readable number', () => {
  for (const [max, expected] of [[0, 1], [0.8, 1], [42, 50], [137, 150], [92, 100], [100, 100], [3285, 5000]]) assert.equal(niceMax(max), expected);
});

test('every docs page can switch between light and dark, and sets the look before the styles load', () => {
  for (const page of pages) {
    const html = read(`docs/${page}`);
    assert.match(html, /data-j-mode/, `${page}: no light and dark button`);
    assert.ok(html.indexOf("localStorage.getItem('jaali:'") > -1, `${page}: does not restore the look`);
    assert.ok(html.indexOf("localStorage.getItem('jaali:'") < html.indexOf('rel="stylesheet"'), `${page}: restores the look too late`);
  }
});

test('links between docs pages and to their files resolve', () => {
  const generated = /^assets\/(jaali\.|fonts\/)/;
  for (const page of pages) {
    for (const [, target] of read(`docs/${page}`).matchAll(/<(?:a|link|script)\b[^>]*(?:href|src)="([^"#:]+)"/g)) {
      if (!generated.test(target)) assert.doesNotThrow(() => read(`docs/${target}`), `${page}: ${target} is missing`);
    }
  }
});

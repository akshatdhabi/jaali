<p align="center">
  <img src="docs/readme/hero.webp" width="760" alt="The jaali home page. A sun crosses the giant word jaali letter by letter while live tiles change below, and then the page switches from black to light">
</p>

<h1 align="center">jaali</h1>

<p align="center">
  A small design system for tools and dashboards.<br>
  Thin lowercase type, hairlines, live tiles, plain charts and a pattern behind the page.
</p>

<p align="center">
  <a href="https://akshatdhabi.github.io/jaali/">Home</a> ·
  <a href="https://akshatdhabi.github.io/jaali/kit.html">Kit</a> ·
  <a href="https://akshatdhabi.github.io/jaali/dashboards.html">Dashboards</a> ·
  <a href="https://akshatdhabi.github.io/jaali/story.html">Story</a>
</p>

CSS tokens and components, plus about 9 KB (gzipped) of vanilla JS. Twelve colour themes, each in black and in light. No framework and no runtime dependencies. MIT.

## Why I built it

I'm from Jaipur, and I like the Zune interface. I wanted my own pages and tools to have its large thin type, sliding pivots and motion, with Jaipur worked in.

Zune is gone. The ideas still work: type as the interface, content over chrome, motion that shows where things come from. Jaipur is the pattern: the stone trellis, the windows of Hawa Mahal, leheriya stripes, bandhani dots and the steps of a stepwell.

The [story page](https://akshatdhabi.github.io/jaali/story.html) has the rounds it went through and what I dropped.

## Five layers, in this order

If two conflict, the earlier one wins.

1. **Type.** Big, thin and lowercase. It has to work with nothing else.
2. **Lines.** Hairlines give it structure.
3. **Tiles.** Flat, and they turn over to show something new.
4. **Colour.** Three, with one job each.
5. **Pattern.** Behind the page, and inside what you touch. Never in a chart, and never as a block of its own.

`test/system.test.mjs` holds most of these as tests.

## Colour

<p align="center">
  <img src="docs/readme/themes.webp" width="830" alt="The home page in all twelve themes, in black and in light">
</p>

`cobalt` (the default), `sky`, `teal`, `emerald`, `lime`, `saffron`, `tangerine`, `signal`, `rani`, `violet`, `sand` and `mono`.

| colour | its one job |
|---|---|
| `accent` | the main action, and the main series in a chart |
| `pop` | needs a person. Always warm |
| `run` | in progress. Always cool |

Words stay in ink. States also have a shape, so nothing rests on colour alone. `npm run audit` checks text (4.5:1) and graphics (3:1) in every theme and both modes. There are no gaps today, and the tests fail if one appears.

### Black and light

Dark is the default and it is black. Light is one attribute away:

```html
<button class="j-ring" data-j-mode></button>
```

`mount()` turns that into a switch and saves the choice. The panel for colour, pattern and strength works the same way:

```html
<button class="j-ring" popovertarget="look" aria-label="Colour and pattern"></button>
<div class="j-menu" id="look" popover data-j-look></div>
```

To follow the system instead, use `setLook({ mode: 'auto' })` or `<html data-mode="auto">`.

## Dashboards

<p align="center">
  <img src="docs/readme/dashboards.webp" width="830" alt="An orders dashboard in black and a money dashboard in light, with plain charts, one yellow tile that needs attention, and lists">
</p>

`chart()` draws a line or columns: one colour, one grey to compare with, a readout where you point, and a table behind every chart.

```js
import { chart } from './jaali/jaali.js';

chart(document.querySelector('#orders'), {
  title: 'orders shipped a day',
  labels: ['Mon', 'Tue', 'Wed'],
  series: [
    { name: 'this week', values: [92, 101, 98] },
    { name: 'last week', values: [86, 90, 95] }
  ]
});
```

## Install

jaali is not on npm. Clone it, build it, and copy `dist/` into your project, for example as `jaali/`.

```sh
git clone https://github.com/akshatdhabi/jaali
cd jaali
npm install
npm run build
```

```html
<link rel="stylesheet" href="jaali/fonts.css">
<link rel="stylesheet" href="jaali/jaali.css">

<body class="jaali">
  <div class="j-pattern" aria-hidden="true"></div>
  <button class="j-ring" data-j-mode></button>
  <h1 class="j-title">hello</h1>

  <script type="module">
    import { mount } from './jaali/jaali.js';
    mount();
  </script>
</body>
```

There is also `dist/jaali.iife.js` for a plain script tag (a global called `Jaali`), and `dist/tokens.css` and `dist/tokens.json` with the tokens on their own. Every class starts with `j-` and the base styles only apply under `class="jaali"`, so it will not fight an existing stylesheet.

To avoid a flash of the wrong colours, restore the look before your stylesheets load:

```html
<script>
  try {
    const root = document.documentElement;
    for (const key of ['theme', 'mode', 'pattern', 'strength']) {
      const value = localStorage.getItem('jaali:' + key);
      if (value) root.dataset[key] = value;
    }
    root.style.colorScheme = { light: 'light', auto: 'light dark' }[root.dataset.mode] || 'dark';
  } catch { /* storage is blocked */ }
</script>
```

## CSS

The [kit](https://akshatdhabi.github.io/jaali/kit.html) shows all of these live.

| part | classes |
|---|---|
| type | `j-title`, `j-heading`, `j-subheading`, `j-lead`, `j-caption`, `j-num` |
| tiles | `j-hub`, `j-live` (`is-wide`, `is-big`), `j-face` (`is-pop`, `is-run`), `j-tile` |
| actions | `j-btn`, `j-btn--quiet`, `j-link`, `j-ring`, `j-act` |
| input | `j-check` (checkbox, radio, switch), `j-field`, `j-range`, `j-pivot` |
| status | `j-status--need`, `--run`, `--done`, `--wait` |
| lists | `j-rows`, `j-row`, `j-bar`, `j-cols`, `j-table` |
| page | `j-top`, `j-nav`, `j-menu`, `j-toast`, `j-sheet`, `j-pattern` |

Every token is a `--j-*` custom property, generated from [`src/tokens/themes.json`](src/tokens/themes.json).

## JS

| function | does |
|---|---|
| `mount(root?)` | The common setup in one call: the saved look, the pattern, `[data-j-mode]`, `[data-j-look]`, touch, flip words and slide-ins. Returns `{ pattern, stop() }` |
| `look()`, `setLook({ theme, mode, pattern, strength })`, `onLook(fn)` | Read, change and follow the look. Saved in `localStorage` |
| `toggleMode()` | Switch between dark and light |
| `modeButton(el)`, `lookPanel(el)` | The two switches, if you do not use `mount()` |
| `chart(el, options)` | A line or columns. Returns `{ set, stop }` |
| `liveTile(el)` | Returns `{ set, turn }`: write a tile, or turn it over to something new |
| `roll(el, number)` | Digits that roll to the next value |
| `pivot(el, onPick)`, `slide(elements, direction)` | Big words that switch a view, and the slide that goes with them |
| `sheet(dialog)` | A detail view that the tapped title flies into |
| `toast(message)` | One line that rises from the bottom edge |
| `flipWords(root?)`, `reveal(root?)`, `touch()`, `tapTiles(root?)` | The smaller parts of `mount()` |
| `jaaliPattern(el)`, `patternTile(name, colours)`, `print()` | The backdrop, one repeat as an image, and the pattern as a CSS mask |

Types ship in `dist/jaali.d.ts`. The JS never touches the network, and it works when `localStorage` is blocked.

### The pattern

`trellis`, `windows`, `lehariya`, `bandhani`, `stepwell` or `none`, at a `quiet`, `medium` or `strong` strength:

```js
setLook({ pattern: 'windows', strength: 'quiet' });
```

It is drawn once to a small tile. The drift and the idle light are compositor animations, so an idle page runs no script. Script runs only while the light follows your pointer. Under reduced motion it stays still.

## Browsers

Current Chrome, Edge, Safari and Firefox. The look panel uses the Popover API (Chrome 114, Safari 17, Firefox 125). Where `@property` is missing (Firefox before 128), the light inside buttons switches instead of growing.

## Develop

```sh
npm test         # build, then the token, contrast and system tests
npm run audit    # contrast report with suggested fixes
npm run docs     # build and serve the docs on http://localhost:8765
```

Tokens live in `src/tokens/themes.json`, components in `src/css/` and behaviour in `src/js/`. See [CONTRIBUTING.md](CONTRIBUTING.md). The `pages` workflow deploys `docs/` on every push to `main`. The `publish` workflow runs only when you push a `v*` tag, and needs an `NPM_TOKEN` secret.

## Licence and trademarks

MIT, see [LICENSE](LICENSE). Geist ships under the SIL Open Font License 1.1, with its text in `dist/fonts/OFL.txt`.

Zune is a trademark of Microsoft. jaali is an independent project. It is not affiliated with, endorsed by, or sponsored by Microsoft, and it uses no Microsoft code, fonts or assets.

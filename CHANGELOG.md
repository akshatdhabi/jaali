# Changelog

All notable changes to jaali. Follows [Semantic Versioning](https://semver.org/).

## 2.0.0

A redesign, and a breaking release. Not published to npm.

**Look**

- Dark is black, and it is the default. Light is a full mode of its own in every theme, with a switch you add with one attribute (`data-j-mode`). `mode: 'auto'` follows the system.
- Twelve themes: `cobalt` (default), `sky`, `teal`, `emerald`, `lime`, `saffron`, `tangerine`, `signal`, `rani`, `violet`, `sand` and `mono`. They replace the seven from 1.0. A saved 1.0 theme that no longer exists falls back to `cobalt`.
- Three colours, one job each: `accent`, `pop` (needs a person, always warm) and `run` (in progress, always cool). A `pop` or `run` tile is a solid fill, and only while it is true.
- No contrast gaps. 1.0 had three on record.
- The pattern also lives inside buttons and tiles: faint at rest, brighter where you point, and it floods a press. It has a strength, and a new motif, `stepwell`.
- Four font weights instead of fourteen.

**Added**

- `chart()`: a line or columns, with a readout, a table and nothing decorative.
- Buttons (`j-btn`), checkboxes, radios and switches (`j-check`), selects and text areas in `j-field`, tables, bars, and a menu on the Popover API.
- `look()`, `setLook()` and `onLook()`, one place for theme, mode, pattern and strength. `lookPanel()` and `modeButton()` are the switches for it.
- `liveTile()`, `roll()`, `slide()` and `patternTile()`.

**Changed**

- `setTheme`, `setMode`, `getTheme`, `getMode`, `initTheme` and `themePicker` became `setLook`, `look`, `initLook` and `lookPanel`. The `jaali:theme` event became `onLook()`.
- `liveTiles` became `liveTile` and `tapTiles`. `glow` and `tilt` became `touch`. `countUp` became `roll`.
- `mount()` returns `{ pattern, stop() }`.
- `toast(message)` takes one line. `sheet()` takes a `<dialog>`. `pivot()` passes the value and the direction, and no longer wraps around.
- Patterns are named `trellis` (was `ogee`) and `windows` (was `win`).
- `j-status` is `--need`, `--run`, `--done` and `--wait`.
- An idle page runs no script. `lehariya` used to redraw every frame, and now moves like the others.
- The stylesheet is 26 KB minified, down from 58 KB. The script is 9 KB gzipped, down from 11 KB.
- The docs are four pages: home, kit, dashboards and story.

**Removed**

- Glass and liquid (`stretch`, `grow`, `pour`, `worm`, `melt`, `sheen`, `materialize`), `velocity`, `focusGroup`, `scrollSpy`, the range with a gate, and the arch, rosette and card figures.

## 1.0.0

Calm becomes the whole system. A breaking release. Not published to npm.

The ops screens had grown busy: five fill treatments on one screen, two equally loud colours, tiles over moving shapes, 33 animations at rest. This release removes the loud parts instead of hiding them behind a switch.

**Changed**

- Seven themes. `rani`, `neel`, `amer`, `makrana`, `sanjh` and `calm` take the plain names with the calm palettes. `gulabi` stays pinned. `rani` is still the default, and now it is dusty rose and warm amber. All themes are pinned. The contrast audit has 3 known gaps left, all gulabi `faded`.
- `.is-pop` is a tint (a coloured number, a thin edge, a 15% fill). `.is-slab` brings back the solid fill.
- `.is-accent` colours a number and never fills a tile.
- A failed status (`.j-status--fail`) takes the pop dot.
- `liveTiles()` flips on tap only. Pass `{ interval }` for automatic flips.
- Card line figures (`.j-motif`) move only while you point at the card.
- `glow()`: the card light trails the pointer.
- `mount()` starts the pattern for `.j-pattern` and no longer starts scroll velocity. Call `velocity()` yourself if you use it.

**Performance**

A profile showed the pattern was the main cost: with it visible the main thread was about 99% busy at a 4x CPU slowdown, mostly the browser compositing a full-screen canvas redrawn every frame. The pattern is now drawn once and the browser moves it:

- the drift is a compositor animation (a transform), so it is as smooth as scrolling and costs no script
- the corner fade is a static layer, and the pointer light is a brighter copy of the pattern seen through a round mask that follows the pointer by transform
- no canvas covers the screen. Lehariya flows as a wave, so it still draws frame by frame
- `jaaliPattern()` now takes a `div.j-pattern` and fills it. The module no longer creates paths at import, so it can be imported on a server

At 4x CPU slowdown, main-thread milliseconds per second (1000 is fully busy): trellis idle 989 to 203 with no script per frame, pointer over trellis 987 to 634, windows 967 to 727, bandhani 991 to 603, scrolling the kit 946 to 466.

**Fixed**

- Changing page felt slow: a click, a pause, then the whole page at once. The docs now link one minified stylesheet with the fonts folded in (one render-blocking request instead of two, 72 KB down to 58 KB before compression), pre-render the next page as you point at its link, prefetch it in browsers without speculation rules, and crossfade between pages with the bar and the pattern held still.
- Going to another page in light mode flashed dark first, then faded to light. The page and the bar eased their background on load, and the browser painted its default dark canvas before the styles arrived. Nothing eases on load now. A mode change by hand still eases, through `j-reskin`. `setMode()` sets `color-scheme` on the root, and the docs set it in a script ahead of the stylesheets.

**Added**

- `jaaliPattern(canvas, { pattern })` and `PATTERNS`: `ogee` (stone trellis), `win` (Hawa Mahal windows), `bandhani` (tie-dye dots), `lehariya` (turban waves). Switch by setting `data-pattern` on the element.
- `.j-chips`: a wrapping row of pill choices.
- `test/style.test.mjs`: the calm rules as tests, including the motion rule (at rest only state indicators move; decoration moves on hover).

**Removed**

- Glass tiles (`.is-glass`), the stage (`.j-stage`, `.j-staged`, `stage()`), the lattice field (`jaaliField()`, `.j-field-canvas`), the lattice band (`.j-band`) and `.j-lattice-fill`.
- Six themes: `gulal`, `nilam`, `mehendi`, `magenta`, `ember` and `cobalt`. `rani`, `neel`, `amer`, `makrana` and `sanjh` keep their names with new, calmer values.

**Migrating from 0.x**

| if you used | now |
|---|---|
| `jaaliField(canvas)` and `.j-field-canvas` | `<div class="j-pattern" data-pattern="ogee">`, started by `mount()` |
| `.is-glass` tiles and `stage()` | flat `.j-live` tiles. Glass stays on bars, pills, menus, sheets and toasts |
| a solid `.is-pop` or `.is-accent` tile | `.is-pop` is a tint. Add `.is-slab` for the solid fill. `.is-accent` colours a number |
| `data-tier="tool"` (0.5.0) | nothing to set. It is the default |
| a removed theme name | `setTheme()` throws for an unknown name. Pick one of the seven |
| `mount()` starting `velocity()` | call `velocity()` yourself |

## 0.5.0

Calm: a quieter tier for tools. Not published to npm.

- `data-tier="tool"`: flat tiles, a tint for the one thing that needs a person, accent as a mark, no stage, no ambient motion. New `57-calm.css`. Without the attribute nothing changes.
- `.is-tint` (and `.is-pop` in the tool tier): the pop colour as a 15% tint with a coloured number and a thin edge. `.is-slab` keeps the solid fill.
- Six soft themes: `soft-rani`, `soft-neel`, `soft-amer`, `soft-makrana`, `soft-sanjh`, `soft-calm`. Eighteen themes in all. All pinned, all pass the contrast audit, no new known gaps.
- `jaaliPattern(canvas, { pattern })` and `PATTERNS`: a thin Rajasthani pattern behind the page, as a screen and not a row of icons. `ogee` (stone trellis), `win` (Hawa Mahal windows), `bandhani` (tie-dye dots), `lehariya` (turban waves). It drifts, leans away from the pointer and lights up near it. Still under reduced motion.
- `glow()`: the card light now trails the pointer. It goes straight to the pointer under reduced motion.
- `.j-chips`: a wrapping row of pill choices.
- New test (`test/calm.test.mjs`): the soft themes pass every audit check, the four shipped patterns, and that the tier rules only apply under `data-tier="tool"`.
- Docs: new calm page with the ops dashboard in the tool tier, a pattern picker and the per-view budgets. Calm link in the nav.

## 0.4.0

Flow: motion that answers the reader. Not published to npm.

- `velocity()`: scroll speed as a shared 0 to 1 input, with `getVelocity()`, `onVelocity(fn)` and `--j-velocity` on `<html>`. `mount()` starts it. Stays at 0 under reduced motion.
- The lattice field reads velocity: it drifts up to 7x faster and glows brighter on a fast scroll, then settles.
- `focusGroup(el, { tip })`: point at one `[data-focus]` item and the others dim. Works with hover, keyboard and tap. The raised glass tip (`.j-tip`, `focusTip()`) is opt-in.
- New `65-flow.css`, with types for the new helpers.
- New test (`test/flow.test.mjs`): velocity clamps to 0..1 and never goes negative when a frame timestamp runs backwards; focus dims the rest; the tip is glass and opt-in.
- Docs: new flow page with a live velocity meter, a focus demo and an example release page. Flow link in the nav.
- JS is now about 11 KB gzipped.

## 0.3.0

Glass becomes the default for the raised layer, and every docs page uses glass and liquid. Not published to npm.

- The top bar, theme panel, `.j-raised` popovers, `.j-sheet` and `.j-toast` are glass by default. The bar's blur sits on `::before` so the theme panel below it can blur the page too.
- Toasts rise out of blur with the spring and carry a pop dot instead of an accent bar.
- Sheets keep the page faintly visible behind an 80% ground and a 28px blur.
- Glass falls back to the solid raised colour when `backdrop-filter` is missing.
- New test (`test/glass.test.mjs`): function-layer parts blur, content tiles stay flat.
- Docs: home links become a staged hub with a fourth principle for glass; kit token table follows the current theme and mode, adds pop, a liquid section and glass tiles; sample filters stretch, the ops hub sits on a stage with glass and pop tiles and a tile that pours; examples filter with a stretch pill, rows pour into sheets, habits and the release gate confirm with glass toasts; story gets a glass and liquid chapter.

## 0.2.0

Glass and liquid, and three-colour themes. Not published to npm.

- New `pop` and `popInk` tokens (`--j-pop`, `--j-pop-ink`) on every theme. Themes without one reuse the accent.
- Four three-colour themes: rani (black, rani pink, orange), gulal, nilam and mehendi. Rani is the new default; set `data-theme="gulabi"` to keep the old look. The eight original themes are unchanged. Twelve in all.
- Glass material tokens: `--j-glass-blur`, `--j-glass-fill`, `--j-glass-saturate`, plus `--j-spring`.
- `35-glass.css`: `.j-glass`, materialize (`.j-mat`), glass and pop live tiles (`.is-glass`, `.is-pop`), and a stage of drifting jaali shapes (`.j-stage`).
- `55-liquid.css` and new JS helpers: `stretch`, `grow`, `pour`, `worm`, `melt`, `materialize`, `stage`, `sheen`, with types.
- Contrast audit checks pop on ground and popInk on pop. The new themes pass with no gaps.
- Docs: new glass page, glass link in the nav, counts updated.
- JS is now about 10 KB gzipped.

## 0.1.0

First public release. Not published to npm: clone the repo and run `npm run build`.

- Tokens: eight themes (gulabi, neel, amer, makrana, magenta, ember, cobalt, sanjh), each in dark and light, generated from one JSON file.
- Three surface layers: ground, tile, raised.
- CSS components: titles, flip word, hero, tiles and live tiles, cards, rows, pivots, status, toggle, field, range, toast, sheet, top bar, theme picker.
- Jaipur cues: jaali lattice field and glow, Amer arch, rosette, line motifs.
- Vanilla JS helpers, with TypeScript types. About 7 KB gzipped.
- Self-hosted Geist (SIL OFL 1.1).
- Docs site: home, kit, examples, story, sample.
- Contrast audit with a recorded list of known gaps.

Zune is a trademark of Microsoft. jaali is not affiliated with Microsoft.

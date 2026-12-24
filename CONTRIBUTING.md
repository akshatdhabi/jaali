# Contributing

Small, sharp changes are welcome. Open an issue first for anything that changes how the system looks.

## Setup

```sh
npm install
npm test
npm run docs
```

## Rules that keep it coherent

- **Type, lines, tiles, colour, pattern, in that order.** A change that adds a filled box where a hairline would do will be asked to change.
- **The pattern stays behind the page and inside what you touch.** Never in a chart, and never as a block of its own.
- **Three colours, one job each.** Words stay in ink, and a state always has a shape as well as a colour.
- **Every theme has a dark and a light mode**, and both pass `npm run audit` with no gaps.
- **Tokens live in `src/tokens/themes.json`.** Components use the tokens and never a colour of their own. Do not edit generated files (`dist/`, `src/js/_themes.gen.js`, `docs/assets/jaali.*`).
- **Four weights, one easing.** Use `var(--j-thin)` to `var(--j-strong)` and `var(--j-ease)`.
- **Lowercase titles, sentence case for the rest.** No all-caps labels.
- **Reduced motion must still work**, and nothing may throw when `localStorage` is blocked.
- **Prefix every class with `j-`**, and use `:where()` for resets so base styles never outrank a component.
- **Example content is invented.** Docs use fictional names and numbers only.

## Pull requests

Keep them focused. Include a screenshot in dark and in light for visual changes. `npm test` must pass.

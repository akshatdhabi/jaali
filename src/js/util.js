// Shared helpers. No state.
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const EASE = 'cubic-bezier(.1, .9, .2, 1)';
export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** True when the visitor asked for less motion. */
export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Slide elements in one after another. direction 1 comes from the right, -1 from the left. */
export function slide(elements, direction = 1) {
  if (reduced()) return;
  elements.forEach((el, i) => el.animate(
    [{ opacity: 0, translate: `${direction * 64}px 0` }, { opacity: 1, translate: '0 0' }],
    { duration: 620, delay: i * 38, easing: EASE, fill: 'backwards' }
  ));
}

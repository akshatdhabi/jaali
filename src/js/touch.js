// Touch: what surfaces do under a pointer. Buttons and tiles light the pattern where you point, lean
// towards a press, and buttons flood with it.
import { reduced } from './util.js';

const LIT = '.j-btn, .j-face, .j-lit';
const PRESSED = '.j-btn:not(:disabled), .j-live[data-j-tap], .j-ring';

/** Wire the whole page once. Works for elements added later. Returns stop(). */
export function touch() {
  let held = null;

  const onMove = (e) => {
    const el = e.target.closest?.(LIT);
    if (!el) return;
    const { left, top } = el.getBoundingClientRect();
    el.style.setProperty('--j-x', `${e.clientX - left}px`);
    el.style.setProperty('--j-y', `${e.clientY - top}px`);
  };
  const onDown = (e) => {
    const el = e.target.closest?.(PRESSED);
    if (!el || reduced()) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;
    const lean = Math.min(14, 900 / width);
    el.style.transform = `perspective(700px) rotateX(${-y * lean}deg) rotateY(${x * lean}deg) scale(.98)`;
    held = el;
    el.classList.remove('is-pressed');
    void el.offsetWidth; // restart the flood
    el.classList.add('is-pressed');
  };
  const onUp = () => { if (held) held.style.transform = ''; held = null; };

  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerdown', onDown, { passive: true });
  ['pointerup', 'pointercancel'].forEach((type) => document.addEventListener(type, onUp));
  return () => {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerdown', onDown);
    ['pointerup', 'pointercancel'].forEach((type) => document.removeEventListener(type, onUp));
  };
}

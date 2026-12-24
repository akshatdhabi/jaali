// Flip word: one word in a headline that turns over like a live tile.
// <span class="j-flip" data-words="pages|tools|trackers">pages</span>
import { $$, reduced } from './util.js';

const HOLD = 3600;

function start(el) {
  const words = el.dataset.words.split('|');
  const spoken = Object.assign(document.createElement('span'), { className: 'j-sr', textContent: words[0] });
  const word = (text, className = '') => {
    const span = Object.assign(document.createElement('span'), { className, textContent: text });
    span.setAttribute('aria-hidden', 'true');
    return span;
  };
  let i = 0;
  let shown = word(words[0]);
  let visible = false;
  el.replaceChildren(spoken, shown); // screen readers hear the first word only

  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  observer.observe(el);
  const timer = setInterval(() => {
    if (!visible || document.hidden) return;
    i = (i + 1) % words.length;
    const old = shown;
    el.style.width = `${el.offsetWidth}px`;
    old.className = 'is-out';
    shown = word(words[i], 'is-in');
    el.append(shown);
    el.style.width = `${shown.offsetWidth}px`;
    old.addEventListener('animationend', () => old.remove());
  }, HOLD);
  return () => { observer.disconnect(); clearInterval(timer); };
}

/** Start every .j-flip[data-words]. Under reduced motion the first word stays. Returns stop(). */
export function flipWords(root = document) {
  if (reduced()) return () => {};
  const stops = $$('.j-flip[data-words]', root).map(start);
  return () => stops.forEach((stop) => stop());
}

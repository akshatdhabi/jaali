// Pivot: big lowercase words that switch a view. The content slides in from the side you moved towards.
import { $$, reduced } from './util.js';

/**
 * <div class="j-pivot"><button data-value="day" aria-pressed="true">day</button>...</div>
 * onPick(value, direction) runs on every change. Pass the direction on to slide().
 * Returns { select(value) }, which moves the pivot without calling onPick.
 */
export function pivot(el, onPick = () => {}) {
  const buttons = $$('button', el);
  let at = Math.max(0, buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));

  const go = (i) => {
    at = i;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    if (el.scrollWidth > el.clientWidth) {
      el.scrollTo({ left: buttons[i].offsetLeft - el.offsetLeft, behavior: reduced() ? 'auto' : 'smooth' });
    }
  };
  el.setAttribute('role', 'group');
  go(at);
  el.addEventListener('click', (e) => {
    const i = buttons.indexOf(e.target.closest('button'));
    if (i < 0 || i === at) return;
    const direction = i > at ? 1 : -1;
    go(i);
    onPick(buttons[i].dataset.value, direction);
  });
  return {
    select(value) {
      const i = buttons.findIndex((b) => b.dataset.value === value);
      if (i >= 0) go(i);
    }
  };
}

// Sheet: tap a title and it flies into a full-screen detail view. Closing flies it home.
import { $, EASE, reduced } from './util.js';

// animate `title` between its own place and the place of `source`
function fly(title, source, direction, duration) {
  const from = source.getBoundingClientRect();
  const to = title.getBoundingClientRect();
  const away = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.height / to.height})`;
  return title.animate({ transform: [away, 'none'] }, { duration, easing: EASE, direction, fill: direction === 'reverse' ? 'forwards' : 'none' });
}

/**
 * <dialog class="j-sheet"><button class="j-ring j-sheet__back" aria-label="Back"></button>
 *   <h2 class="j-sheet__title"></h2><div class="j-sheet__body"></div></dialog>
 * Returns { open(source, { title, html }), close() }. source is the element that was tapped, and html is
 * trusted markup: escape anything a person typed. The dialog holds focus, and Esc closes it.
 */
export function sheet(dialog) {
  const title = $('.j-sheet__title', dialog);
  const body = $('.j-sheet__body', dialog);
  const back = $('.j-sheet__back', dialog);
  let source = null;
  let closing = false;

  const finish = () => {
    closing = false;
    source.style.visibility = '';
    dialog.close();
    dialog.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
  };
  const open = (from, { title: text, html = '' }) => {
    source = from;
    title.textContent = text;
    body.innerHTML = html;
    dialog.showModal();
    dialog.scrollTop = 0;
    if (reduced()) return;
    fly(title, source, 'normal', 620);
    source.style.visibility = 'hidden';
    dialog.animate({ backgroundColor: ['transparent', getComputedStyle(dialog).backgroundColor] }, { duration: 300 });
  };
  const close = () => {
    if (!dialog.open || closing) return;
    if (reduced()) { finish(); return; }
    closing = true;
    for (const part of [body, back]) part.animate({ opacity: [1, 0] }, { duration: 150, fill: 'forwards' });
    dialog.animate({ backgroundColor: [getComputedStyle(dialog).backgroundColor, 'transparent'] }, { duration: 420, fill: 'forwards' });
    fly(title, source, 'reverse', 420).onfinish = finish;
  };

  back.addEventListener('click', close);
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  return { open, close };
}

// Live tiles: flat, and they turn over to show something new.

/**
 * Wire a .j-live element. Existing .j-face children are kept, and missing ones are added.
 * Returns { set, turn }. Both take (html, state), where state is '', 'pop' or 'run'. set() changes the
 * face you see. turn() writes the back and turns the tile over; without arguments it only turns.
 * html is trusted markup: escape anything a person typed.
 */
export function liveTile(el) {
  let inner = el.querySelector('.j-live__in');
  if (!inner) {
    inner = document.createElement('div');
    inner.className = 'j-live__in';
    el.append(inner);
  }
  while (inner.children.length < 2) inner.append(Object.assign(document.createElement('div'), { className: 'j-face' }));
  const [front, back] = inner.children;
  let turns = 0;
  back.inert = true;

  const paint = (face, html, state = '') => {
    face.className = state ? `j-face is-${state}` : 'j-face';
    face.innerHTML = html;
  };
  return {
    set(html, state) { paint(turns % 2 ? back : front, html, state); },
    turn(html, state) {
      turns += 1;
      const [next, last] = turns % 2 ? [back, front] : [front, back];
      if (html !== undefined) paint(next, html, state);
      next.inert = false;
      last.inert = true;
      inner.style.transform = `rotateX(${turns * 180}deg)`;
      next.classList.add('is-new');
      next.addEventListener('animationend', () => next.classList.remove('is-new'), { once: true });
    }
  };
}

/** Tap to turn, for tiles written in HTML with two faces: <div class="j-live" data-j-tap>. */
export function tapTiles(root = document) {
  root.querySelectorAll('.j-live[data-j-tap]').forEach((el) => {
    const tile = liveTile(el);
    el.addEventListener('click', () => tile.turn());
  });
}

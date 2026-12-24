// Rolling digits: a number whose digits spin to the next value.

/** Show a whole number in el. Call it again to roll to a new one. */
export function roll(el, value) {
  const digits = [...String(value)];
  if (el.childElementCount !== digits.length) {
    el.classList.add('j-roll');
    el.setAttribute('role', 'img');
    el.replaceChildren(...digits.map(() => {
      const column = document.createElement('span');
      column.innerHTML = `<i>${[...'0123456789'].map((n) => `<b>${n}</b>`).join('')}</i>`;
      return column;
    }));
  }
  el.setAttribute('aria-label', value);
  digits.forEach((digit, i) => { el.children[i].firstChild.style.transform = `translateY(${-digit * 10}%)`; });
}

// Toast: one line that rises from the bottom edge, then leaves.
let el = null;
let timer = 0;

export function toast(message, { ms = 2800 } = {}) {
  if (!el?.isConnected) {
    el = document.createElement('div');
    el.className = 'j-toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
    void el.offsetWidth; // so the first toast animates in too
  }
  el.textContent = message;
  el.classList.add('is-on');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('is-on'), ms);
}

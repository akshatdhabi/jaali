// Slide-ins: the children of [data-j-in] arrive one after another when you scroll to them.
// Anything already on screen at load is left alone, so the first screen never flashes.
import { $$, reduced, slide } from './util.js';

export function reveal(root = document) {
  if (reduced()) return () => {};
  const observer = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    observer.unobserve(target);
    slide([...target.children]);
  }), { rootMargin: '0px 0px -6% 0px' });
  $$('[data-j-in]', root).forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) observer.observe(el); });
  return () => observer.disconnect();
}

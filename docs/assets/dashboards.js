// Three dashboards on one page. The one in the address is the one you see.
{
  const { $, pivot, slide } = Jaali;
  const view = $('#view');
  const named = () => (VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'orders');
  const show = (name, direction) => {
    const page = document.createElement('div'); // a new element, so listeners go with the old view
    view.replaceChildren(page);
    VIEWS[name](page);
    if (direction) slide([...page.children], direction);
  };
  const views = pivot($('#views'), (name, direction) => { history.replaceState(null, '', `#${name}`); show(name, direction); });
  addEventListener('hashchange', () => { views.select(named()); show(named()); });
  views.select(named());
  show(named());
}

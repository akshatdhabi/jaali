// Support: columns by hour, four numbers, and the people waiting.
window.VIEWS.support = (view) => {
  const { $, $$, chart, liveTile, pivot, toast } = Jaali;
  const DAYS = {
    today: { values: [1, 0, 0, 1, 2, 4, 9, 18, 31, 42, 38, 29, 22, 26, 34, 30, 21, 14, 0, 0, 0, 0, 0, 0], now: 17, wait: 4, solved: 71, label: 'questions so far today' },
    yesterday: { values: [2, 1, 0, 0, 1, 3, 8, 16, 24, 28, 30, 26, 19, 21, 25, 24, 18, 12, 9, 7, 6, 4, 3, 2], now: 23, wait: 6, solved: 68, label: 'questions yesterday' }
  };
  const HOURS = Array.from({ length: 24 }, (_, i) => `${i % 12 || 12} ${i < 12 ? 'am' : 'pm'}`);
  const waiting = [
    { name: 'Priya', text: 'cannot sign in after the update', minutes: 14, state: 'need' },
    { name: 'Rahul', text: 'invoice shows last month', minutes: 9, state: 'need' },
    { name: 'Meera', text: 'how to add a teammate', minutes: 4, state: 'wait' },
    { name: 'Dev', text: 'export is slow', minutes: 2, state: 'wait' }
  ];
  let day = DAYS.today;
  const busiest = () => day.values.indexOf(Math.max(...day.values));

  view.innerHTML = `
    <h1 class="j-title page-title"></h1>
    <div class="grid">
      <div class="j-live w3"></div><div class="j-live w3"></div><div class="j-live w3"></div><div class="j-live w3"></div>
      <section class="j-tile w12" id="hours"></section>
    </div>
    <div class="j-pivot section__body" id="day"><button type="button" data-value="today" aria-pressed="true">today</button><button type="button" data-value="yesterday">yesterday</button></div>
    <div class="j-rows" id="waiting"></div>`;

  const number = (value, unit, label) => `<div class="j-num">${value}<small>${unit}</small></div><p class="j-muted">${label}</p>`;
  const numbers = () => [
    number(day.values.reduce((a, b) => a + b), '', day.label),
    number(day.wait, 'min', 'typical wait for a first reply'),
    number(day.solved, '%', 'answered without a person'),
    number(waiting.filter((w) => w.state !== 'done').length, '', 'waiting right now')
  ];
  const tiles = $$('.j-live', view).map(liveTile);
  tiles.forEach((tile, i) => tile.set(numbers()[i]));

  const headline = () => { $('h1', view).textContent = `the rush is at ${HOURS[busiest()]}`; };
  const data = () => ({
    series: [{ name: 'questions', values: day.values }],
    mark: (i) => (i === busiest() ? '' : 'quiet'),
    note: (i) => (i > day.now ? 'still to come' : i === busiest() ? 'the busiest hour' : '')
  });
  headline();
  const hours = chart($('#hours'), { kind: 'columns', title: 'questions by hour', description: 'Questions by hour. Mornings are busiest.', labels: HOURS, ...data() });

  const list = () => {
    $('#waiting').innerHTML = waiting.map((w, i) => `
      <div class="j-row waiting"><b>${w.name}</b><span class="wide-only">${w.text}</span><span class="j-status j-status--${w.state} wide-only">${w.state === 'done' ? 'replied' : `waiting ${w.minutes} min`}</span>
      <button type="button" class="j-btn j-btn--quiet" data-i="${i}"${w.state === 'done' ? ' disabled' : ''}>${w.state === 'done' ? 'Done' : 'Reply'}</button></div>`).join('');
  };
  list();
  $('#waiting').addEventListener('click', (e) => {
    const button = e.target.closest('.j-btn');
    if (!button) return;
    const person = waiting[button.dataset.i];
    person.state = 'done';
    list();
    tiles[3].turn(numbers()[3]);
    toast(`Reply sent to ${person.name}`);
  });
  pivot($('#day'), (value) => {
    day = DAYS[value];
    headline();
    hours.set(data());
    tiles.slice(0, 3).forEach((tile, i) => setTimeout(() => tile.turn(numbers()[i]), i * 90));
  });
};

// The kit page: just enough script to bring each part to life.
{
  const { $, $$, chart, liveTile, look, onLook, pivot, roll, sheet, slide, THEMES, toast } = Jaali;

  // colour, with the values that are on screen now
  const JOBS = {
    accent: 'the main action, the main series', pop: 'needs a person', run: 'in progress',
    ink: 'words', muted: 'quieter words', quiet: 'grey in charts', line: 'hairlines',
    ground: 'the page', tile: 'content', raised: 'what floats'
  };
  const paint = () => {
    const tokens = THEMES[look().theme][look().mode];
    $('#swatches').innerHTML = Object.entries(JOBS).map(([name, job]) =>
      `<div><i style="background:${tokens[name]}"></i><b>${name}</b><span class="j-caption">${job}<br>${tokens[name]}</span></div>`).join('');
  };
  paint();
  onLook(paint);

  // tiles
  const stopped = '<div class="note"><h3>payments stopped</h3><p>14 are waiting.</p></div><button type="button" class="j-btn">Restart it</button>';
  const back = '<div class="note"><h3>payments is back</h3><p>The 14 went through.</p></div><button type="button" class="j-link">stop it again</button>';
  const pop = liveTile($('#tilePop'));
  let broken = true;
  pop.set(stopped, 'pop');
  $('#tilePop').addEventListener('click', (e) => {
    if (!e.target.closest('button')) return;
    broken = !broken;
    pop.turn(broken ? stopped : back, broken ? 'pop' : 'run');
  });
  let count = 128;
  liveTile($('#tileRoll')).set('<div class="j-num"><span id="count"></span></div><button type="button" class="j-muted">tap to add 7</button>');
  roll($('#count'), count);
  $('#tileRoll').addEventListener('click', (e) => { e.stopImmediatePropagation(); count += 7; roll($('#count'), count); });

  $$('[data-toast]').forEach((button) => button.addEventListener('click', () => toast(button.dataset.toast)));

  // pivot, rows and the sheet
  const LISTS = {
    today: [['nightly export', 'done', 'Finished at 5 am'], ['payments', 'need', '14 are waiting'], ['release 2.4', 'run', 'About 20 minutes left']],
    week: [['customer digest', 'wait', 'Goes out on Friday'], ['old logs', 'done', 'Cleared on Monday']],
    later: [['move the archive', 'wait', 'Planned for March'], ['renew the certificate', 'wait', 'Due in April']]
  };
  const WORDS = { need: 'needs you', run: 'running', done: 'done', wait: 'waiting' };
  const detail = sheet($('#sheet'));
  const list = (name, direction) => {
    $('#rows').innerHTML = LISTS[name].map(([title, state], i) =>
      `<button type="button" class="j-row" data-i="${i}"><b>${title}</b><span class="j-status j-status--${state}">${WORDS[state]}</span></button>`).join('');
    $$('#rows .j-row').forEach((row) => row.addEventListener('click', () => {
      const [title, , text] = LISTS[name][row.dataset.i];
      detail.open($('b', row), { title, html: `<p class="j-lead">${text}.</p>` });
    }));
    if (direction) slide($$('#rows .j-row'), direction);
  };
  list('today');
  pivot($('#pivot'), list);

  chart($('#chart'), {
    title: 'orders shipped a day',
    description: 'Orders shipped a day this week against last week. This week ends higher.',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [{ name: 'this week', values: [92, 101, 98, 117, 124, 88, 96] }, { name: 'last week', values: [86, 90, 95, 97, 102, 80, 74] }],
    height: 240
  });
}

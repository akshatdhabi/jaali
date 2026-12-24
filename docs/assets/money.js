// Money: months against a plan, then where one month went.
window.VIEWS.money = (view) => {
  const { $, $$, chart, liveTile, pivot } = Jaali;
  const MONTHS = ['July', 'August', 'September', 'October', 'November', 'December'];
  const PLAN = 80;
  // in thousands of rupees
  const SPENT = {
    rent: [36, 36, 36, 36, 36, 36],
    food: [14.2, 15.1, 16.4, 18.2, 20.9, 22.6],
    travel: [9.1, 4.2, 6.8, 18.4, 5.2, 7.9],
    home: [8.4, 9.6, 7.1, 11.2, 9.8, 8.9],
    fun: [6.2, 5.9, 7.7, 8.1, 7.2, 9.6]
  };
  const NAMES = Object.keys(SPENT);
  const rupees = (v) => `₹${Math.round(v * 1000).toLocaleString('en-IN')}`;
  const short = (v) => (v ? `₹${+v.toFixed(1)}k` : '₹0');
  const total = (i) => NAMES.reduce((sum, name) => sum + SPENT[name][i], 0);
  const biggest = (score) => NAMES.map((name) => [name, score(name)]).sort((a, b) => b[1] - a[1])[0];
  let month = 5;
  let picked = null;

  const [grown, growth] = biggest((name) => SPENT[name][5] / SPENT[name][0] - 1);
  view.innerHTML = `
    <h1 class="j-title page-title">${grown} is up ${Math.round(growth * 100)}% since July</h1>
    <div class="grid">
      <section class="j-tile w7 tall" id="months"></section>
      <div class="j-live w5" id="spent"></div>
      <div class="j-live w5" id="rose"></div>
    </div>
    <div class="section__body between"><h2 class="j-subheading" id="where"></h2>
      <div class="j-pivot" id="month">${MONTHS.map((name, i) => `<button type="button" data-value="${i}" aria-pressed="${i === month}">${name.slice(0, 3).toLowerCase()}</button>`).join('')}</div></div>
    <div class="j-rows" id="split">${NAMES.map((name) => `<button type="button" class="j-row split" data-name="${name}"><b>${name}</b><span class="j-bar"></span><span class="end"></span></button>`).join('')}</div>
    <p class="j-caption hint">Tap a row to see it month by month.</p>`;

  const data = () => (picked
    ? { title: `${picked}, month by month`, series: [{ name: picked, values: SPENT[picked] }], limit: null, mark: (i) => (i === month ? '' : 'quiet'), note: undefined }
    : {
      title: 'spent each month',
      series: [{ name: 'spent', values: MONTHS.map((_, i) => total(i)) }],
      limit: { value: PLAN, label: 'plan, ₹80k' },
      mark: (i) => (total(i) > PLAN ? 'pop' : i === month ? '' : 'quiet'),
      note: (i) => (total(i) > PLAN ? `${short(total(i) - PLAN)} over plan` : '')
    });
  const months = chart($('#months'), { kind: 'columns', description: 'Spending each month against a plan of ₹80,000. October and December are over.', labels: MONTHS.map((name) => name.slice(0, 3)), names: MONTHS, format: short, ...data() });

  const spent = () => {
    const over = total(month) - PLAN;
    return [`<div class="j-num">${rupees(total(month))}</div><p>in ${MONTHS[month]}, ${rupees(Math.abs(over))} ${over > 0 ? 'over' : 'under'} plan</p>`, over > 0 ? 'pop' : ''];
  };
  const rose = () => {
    if (!month) return ['<h3>this is the first month</h3><p class="j-muted">There is nothing earlier to compare it with.</p>'];
    const [name, by] = biggest((n) => SPENT[n][month] - SPENT[n][month - 1]);
    return [`<h3>${name} rose the most</h3><p class="j-muted">${rupees(by)} more than ${MONTHS[month - 1]}</p>`];
  };
  const spentTile = liveTile($('#spent'));
  const roseTile = liveTile($('#rose'));
  spentTile.set(...spent());
  roseTile.set(...rose());

  const split = () => {
    $('#where').textContent = `where ${MONTHS[month]} went`;
    const most = Math.max(...NAMES.map((name) => SPENT[name][month]));
    $$('#split .j-row').forEach((row) => {
      const value = SPENT[row.dataset.name][month];
      $('.j-bar', row).style.setProperty('--v', (value / most) * 100);
      $('.end', row).textContent = rupees(value);
      row.setAttribute('aria-pressed', row.dataset.name === picked);
    });
  };
  split();
  $('#split').addEventListener('click', (e) => {
    const row = e.target.closest('.j-row');
    if (!row) return;
    picked = picked === row.dataset.name ? null : row.dataset.name;
    months.set(data());
    split();
  });
  pivot($('#month'), (value) => {
    month = +value;
    months.set(data());
    split();
    spentTile.turn(...spent());
    setTimeout(() => roseTile.turn(...rose()), 90);
  });
};

// Orders: a line, a tile that needs you, and a list.
window.VIEWS = {
  orders(view) {
    const { $, chart, liveTile, pivot, slide } = Jaali;
    const NOW = [98, 104, 71, 80, 110, 101, 114, 103, 115, 82, 90, 108, 107, 118, 121, 112, 96, 97, 118, 127, 125, 128, 120, 90, 94, 131, 130, 137, 128, 130];
    const BEFORE = [84, 91, 83, 95, 68, 70, 94, 85, 86, 89, 83, 72, 62, 92, 90, 94, 99, 93, 66, 74, 97, 91, 90, 101, 92, 68, 71, 94, 95, 97];
    const day = (i) => new Date(2026, 10, 25 + i).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const sum = (values) => values.reduce((a, b) => a + b);
    const WHY = [['courier delay', 38], ['wrong address', 21], ['out of stock', 17], ['damaged', 9], ['other', 6]];
    const LATE = { name: 'Harbour Foods', text: 'Courier has not collected', state: 'need', due: '2 days late' };
    const BOOKED = { ...LATE, text: 'Pickup today at 5 pm', state: 'run' };
    const orders = [
      LATE,
      { name: 'Tin & Thread', text: 'Packed this morning', state: 'run', due: 'on time' },
      { name: 'Northlight', text: 'Address needs a pin code', state: 'need', due: '1 day late' },
      { name: 'Oak & Ink', text: 'Out for delivery', state: 'run', due: 'on time' },
      { name: 'Marigold Stays', text: 'Delivered', state: 'done', due: 'on time' }
    ];
    const WORDS = { need: 'needs you', run: 'moving', done: 'done' };

    view.innerHTML = `
      <h1 class="j-title page-title">orders are up ${Math.round((sum(NOW) / sum(BEFORE) - 1) * 100)}% this month</h1>
      <div class="grid">
        <section class="j-tile w8 tall" id="shipped"></section>
        <div class="j-live w4" id="courier"></div>
        <div class="j-live w4" id="total" data-j-tap></div>
        <section class="j-tile w5"><h2 class="tile-title">why orders run late</h2>${WHY.map(([name, value], i) => `
          <div class="j-row why"><span>${name}</span><span class="j-bar${i ? '' : ' is-on'}" style="--v:${(value / 38) * 100}"></span><span class="end">${value}</span></div>`).join('')}
        </section>
        <section class="w7 list">
          <div class="j-pivot" id="filter"><button type="button" data-value="all" aria-pressed="true">orders</button><button type="button" data-value="need">needs you</button><button type="button" data-value="run">moving</button><button type="button" data-value="done">done</button></div>
          <div class="j-rows" id="orderList"></div>
        </section>
      </div>`;

    chart($('#shipped'), {
      title: 'orders shipped a day', description: 'Orders shipped a day, this month against last month. This month is higher almost every day.',
      labels: NOW.map((_, i) => day(i)), ticks: 7, series: [{ name: 'this month', values: NOW }, { name: 'last month', values: BEFORE }]
    });

    let filter = 'all';
    const list = (direction) => {
      $('#orderList').innerHTML = orders.filter((o) => filter === 'all' || o.state === filter).map((o) => `
        <div class="j-row order"><b>${o.name.replace('&', '&amp;')}</b><span class="j-muted wide-only">${o.text}</span><span class="j-status j-status--${o.state}">${WORDS[o.state]}</span><span class="end wide-only">${o.due}</span></div>`).join('');
      if (direction) slide([...$('#orderList').children], direction);
    };
    list();
    pivot($('#filter'), (value, direction) => { filter = value; list(direction); });

    const courier = liveTile($('#courier'));
    const late = ['<div class="note"><h3>6 orders are late</h3><p>The courier missed yesterday\'s pickup.</p></div><button type="button" class="j-btn">Book another courier</button>', 'pop'];
    const booked = ['<div class="note"><h3>courier booked</h3><p>Pickup is today at 5 pm. All 6 go out then.</p></div><button type="button" class="j-link">undo</button>', 'run'];
    let isBooked = false;
    courier.set(...late);
    $('#courier').addEventListener('click', (e) => {
      if (!e.target.closest('button')) return;
      isBooked = !isBooked;
      courier.turn(...(isBooked ? booked : late));
      orders[0] = isBooked ? BOOKED : LATE;
      list();
    });

    const total = liveTile($('#total'));
    const faces = [
      `<div class="j-num">${sum(NOW).toLocaleString('en-IN')}</div><button type="button" class="j-muted">shipped this month, ${sum(BEFORE).toLocaleString('en-IN')} last month</button>`,
      `<div class="j-num">${Math.round(sum(NOW) / NOW.length)}</div><button type="button" class="j-muted">orders on an average day</button>`
    ];
    let face = 0;
    total.set(faces[0]);
    $('#total').addEventListener('click', () => { face = 1 - face; total.turn(faces[face]); });
  }
};

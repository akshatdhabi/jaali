// The home page: one working day you can drag through, with a sun that crosses the word above it.
{
  const { $, $$, clamp, colours, liveTile, look, mix, onLook, patternTile, reduced, roll, setLook, slide, THEMES, toast } = Jaali;
  const still = reduced();
  const START = 360;
  const END = 1440;

  // ---- the day: what is true at each minute ----
  const EVENTS = [
    { from: 360, title: 'quiet so far', text: 'Backups finished at 5 am.' },
    { from: 530, title: 'everyone is in', text: 'The morning run is on time.' },
    { from: 585, title: 'payments stopped', text: '14 are waiting.', state: 'pop' },
    { from: 660, title: 'payments is back', text: 'The 14 went through.', state: 'run' },
    { from: 780, title: 'lunch', text: 'The queue is catching up on its own.' },
    { from: 915, title: 'release 2.4 is going out', text: 'About 20 minutes.', state: 'run' },
    { from: 960, title: 'release 2.4 is live', text: 'No errors since it shipped.' },
    { from: 1110, title: 'all done', text: 'Nothing is waiting on you.' },
    { from: 1320, title: 'backups are running', text: 'They finish at 5 am.', state: 'run' }
  ];
  const STOPPED = 2;
  const PLANS = [
    [570, '9:30', 'standup'], [690, '11:30', 'design review'], [840, '2:00', 'release check'], [960, '4:00', 'customer call'],
    [1140, '7:00', 'weekly digest goes out'], [1320, '10:00', 'backups start'], [1500, '9:30', 'standup, tomorrow'], [1620, '11:30', 'budget, tomorrow']
  ];
  const LOAD = [2, 5, 14, 28, 33, 31, 24, 17, 27, 34, 38, 30, 14, 7, 4, 2, 1, 1];
  const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const jobsAt = (m) => Math.round(312 * (ease((m - 420) / 760) * 0.96 + clamp((m - START) / 1080) * 0.04));
  const onlineAt = (m) => Math.max(2, Math.round(48 * ease((m - 480) / 90) * (1 - ease((m - 1020) / 150)) * (1 - 0.3 * Math.exp(-(((m - 800) / 45) ** 2)))));

  let minute = 510;
  let playing = !still;
  let heldUntil = 0;
  let eventAt = -1;
  let planAt = -1;
  let restarted = false;
  let quietByHand = null;

  const event = liveTile($('#event'));
  liveTile($('#jobs')).set(`<span class="j-muted">jobs finished</span><div class="j-num"><span id="jobsNum"></span></div><div class="hours">${LOAD.map((v) => `<i style="height:${(v / 38) * 100}%"></i>`).join('')}</div>`);
  liveTile($('#online')).set('<span class="j-muted">online</span><div class="j-num"><span id="onlineNum"></span></div>');
  liveTile($('#needed')).set('<span class="j-muted">need you</span><div class="j-num"><span id="neededNum"></span></div>');
  liveTile($('#next')).set('<span class="j-muted">next up</span><div class="plans" id="plans"></div>');
  liveTile($('#quiet')).set('<span class="j-muted">quiet hours</span><div class="between"><h3 id="quietText"></h3><label class="j-check"><input type="checkbox" role="switch" id="quietSwitch" aria-label="Quiet hours"></label></div>');
  const hours = $$('.hours i');
  const time = $('#time');
  const quietSwitch = $('#quietSwitch');

  const showNumber = (el, value) => { if (el.dataset.value !== String(value)) { el.dataset.value = value; roll(el, value); } };

  function showEvent(first) {
    if (minute < 585 || minute > 900) restarted = false;
    let i = EVENTS.findLastIndex((e) => minute >= e.from);
    if (i === STOPPED && restarted) i += 1;
    if (i === eventAt) return;
    eventAt = i;
    const { title, text, state } = EVENTS[i];
    const html = `<div class="note"><h3>${title}</h3><p>${text}</p></div>${i === STOPPED ? '<button type="button" class="j-btn">Restart it</button>' : ''}`;
    if (first) event.set(html, state); else event.turn(html, state);
  }
  function showPlans(first) {
    const i = PLANS.findIndex(([from]) => from > minute);
    if (i === planAt) return;
    planAt = i;
    $('#plans').innerHTML = PLANS.slice(i, i + 3).map(([, at, what]) => `<div>${what}<span class="j-muted">${at}</span></div>`).join('');
    if (!first) slide($$('#plans div'));
  }
  function show(first = false) {
    const m = Math.round(minute);
    const hour = Math.floor(m / 60) % 24;
    const half = hour < 12 ? 'am' : 'pm';
    $('#clock').innerHTML = `${hour % 12 || 12}:${String(Math.floor((m % 60) / 5) * 5).padStart(2, '0')}<small>${half}</small>`;
    time.value = m;
    time.setAttribute('aria-valuetext', `${hour % 12 || 12} ${half}`);
    hours.forEach((bar, i) => bar.classList.toggle('is-on', i === Math.floor((m - START) / 60)));
    showEvent(first);
    showPlans(first);
    showNumber($('#jobsNum'), jobsAt(m));
    showNumber($('#onlineNum'), onlineAt(m));
    showNumber($('#neededNum'), eventAt === STOPPED ? 1 : 0);
    const quiet = quietByHand ?? (m >= 1110 || m < 480);
    quietSwitch.checked = quiet;
    $('#quietText').textContent = quiet ? 'on until 8 am' : 'off';
  }

  const play = $('#play');
  const showPlay = () => {
    play.innerHTML = `<svg viewBox="0 0 24 24"><path d="${playing ? 'M9 6v12M15 6v12' : 'M9 6l9 6-9 6z'}"/></svg>`;
    play.setAttribute('aria-label', playing ? 'Pause the day' : 'Play the day');
  };
  play.addEventListener('click', () => { playing = !playing; heldUntil = 0; showPlay(); });
  time.addEventListener('input', () => { minute = +time.value; quietByHand = null; heldUntil = performance.now() + 2600; show(); });
  quietSwitch.addEventListener('change', () => { quietByHand = quietSwitch.checked; show(); });
  $('#event').addEventListener('click', (e) => { if (e.target.closest('.j-btn')) { restarted = true; show(); } });

  // ---- the sun: it crosses the word letter by letter, then sets on the right ----
  const word = $('#word');
  function sun() {
    const day = (minute - START) / (END - START);
    const box = word.getBoundingClientRect();
    if (box.bottom < 0) return null;
    const height = Math.sin(Math.min(1, day / 0.88) * Math.PI);
    return {
      x: day < 0.8 ? box.left + box.width * (day / 0.8) : box.right + (innerWidth - box.right) * ((day - 0.8) / 0.2),
      y: box.top + box.height * (0.62 - height * 0.5),
      opacity: 0.35 + Math.max(0, height) * 0.65
    };
  }

  // ---- the word: thin, until the sun or your pointer comes near ----
  const letters = $$('span', word).map((el) => ({ el, weight: 100, speed: 0 }));
  let pointer = null;
  const paintWord = () => {
    const { pattern } = look();
    word.style.backgroundImage = 'none';
    if (pattern === 'none') return;
    const c = colours();
    const deep = (t) => mix(c.a, c.on, t);
    const { image, width, height } = patternTile(pattern, { line: deep(0.72), a: deep(0.42), b: c.b, c: c.c, on: deep(0.72) }, 1.1);
    word.style.backgroundImage = image;
    word.style.backgroundSize = `${width}px ${height}px`;
  };
  paintWord();
  onLook(paintWord);

  function swell(dt) {
    const light = sun();
    if (!light) return;
    const reach = word.clientWidth * 0.2;
    const near = (x, middle) => Math.exp(-(((middle - x) / reach) ** 2));
    for (const letter of letters) {
      const { left, width } = letter.el.getBoundingClientRect();
      const middle = left + width / 2;
      const pull = Math.max(near(light.x, middle) * light.opacity, pointer === null ? 0 : near(pointer, middle));
      letter.speed += ((100 + 680 * pull - letter.weight) * 60 - letter.speed * 13) * dt;
      letter.weight = clamp(letter.weight + letter.speed * dt, 100, 800);
      letter.el.style.fontWeight = Math.round(letter.weight / 4) * 4;
    }
  }
  word.addEventListener('pointermove', (e) => { pointer = e.pointerType === 'mouse' ? e.clientX : null; });
  word.addEventListener('pointerleave', () => { pointer = null; });
  word.addEventListener('click', (e) => letters.forEach((letter) => {
    const { left, width } = letter.el.getBoundingClientRect();
    setTimeout(() => { letter.speed += 2800; }, Math.abs(left + width / 2 - e.clientX) * 0.6);
  }));

  // ---- five layers, added one at a time ----
  const steps = $$('#steps button');
  const demo = $('#demo');
  let layer = 0;
  let adding = 0;
  const showLayers = (n) => {
    layer = n;
    demo.className = `layers__demo ${steps.slice(0, n).map((_, i) => `has-${i + 1}`).join(' ')}`;
    steps.forEach((step, i) => step.setAttribute('aria-pressed', i + 1 === n));
  };
  steps.forEach((step, i) => step.addEventListener('click', () => { clearInterval(adding); showLayers(i + 1); }));
  showLayers(still ? 5 : 1);
  if (!still) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      adding = setInterval(() => { showLayers(layer + 1); if (layer === 5) clearInterval(adding); }, 1500);
    }, { threshold: 0.35 });
    observer.observe(demo);
  }
  $('#restart').addEventListener('click', () => toast('Restarted'));

  // ---- twelve themes ----
  const themes = Object.entries(THEMES).map(([name, theme]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<span class="themes__colours"><i></i><i></i><i></i></span><b>${name}</b><span class="j-caption">${theme.label}</span>`;
    button.addEventListener('click', () => setLook({ theme: name }));
    return { name, button };
  });
  $('#themes').append(...themes.map((t) => t.button));
  const paintThemes = () => themes.forEach(({ name, button }) => {
    const { accent, pop, run } = THEMES[name][look().mode];
    $$('i', button).forEach((el, i) => { el.style.background = [accent, pop, run][i]; });
    button.setAttribute('aria-pressed', name === look().theme);
  });
  paintThemes();
  onLook(paintThemes);

  // ---- run ----
  showPlay();
  show(true);
  if (still) {
    letters.forEach(({ el }, i) => { el.style.fontWeight = [200, 700, 400, 100, 100][i]; });
  } else {
    backdrop.follow(sun);
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (scrollY < innerHeight) {
        if (playing && now > heldUntil) {
          minute += dt * 21;
          if (minute >= END) { minute = START; quietByHand = null; }
          show();
        }
        swell(dt);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

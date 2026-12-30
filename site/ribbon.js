// The heatmap ribbon under the hero: 26 weeks of an every-day habit, shaped like the demo
// account's morning walk (a long run up to yesterday, a missed stretch, a good rate otherwise).
// Today is left open so the visitor can check in, like the circle on the Today screen.
(() => {
  const WEEKS = 26;
  const DAY = 86400000;
  const heat = document.getElementById('heat');
  const button = document.getElementById('check-today');
  if (!heat || !button) return;

  // Deterministic, so the pattern is the same on every visit.
  function noise(n) {
    let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
    x ^= x >>> 13;
    x = Math.imul(x, 0xc2b2ae35);
    x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  }

  function wasDone(daysAgo) {
    if (daysAgo >= 1 && daysAgo <= 17) return true;
    if (daysAgo === 18 || (daysAgo >= 41 && daysAgo <= 44)) return false;
    return noise(daysAgo) < 0.78;
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const mondayOffset = (today.getDay() + 6) % 7;
  const firstMonday = new Date(today.getTime() - (mondayOffset + 7 * (WEEKS - 1)) * DAY);
  const monthName = new Intl.DateTimeFormat('en', { month: 'short' });

  // days[0] is the oldest scheduled day, the last entry is today.
  const days = [];
  let todayCell = null;
  let lastMonth = -1;

  for (let w = 0; w < WEEKS; w++) {
    const week = document.createElement('div');
    week.className = 'week';
    const start = new Date(firstMonday.getTime() + w * 7 * DAY);
    const label = document.createElement('span');
    label.className = 'month';
    if (start.getMonth() !== lastMonth) label.textContent = monthName.format(start);
    lastMonth = start.getMonth();
    week.append(label);

    for (let d = 0; d < 7; d++) {
      const date = new Date(start.getTime() + d * DAY);
      const daysAgo = Math.round((today - date) / DAY);
      const cell = document.createElement('span');
      cell.className = 'cell';
      cell.style.setProperty('--i', String(w));
      if (daysAgo < 0) {
        cell.classList.add('cell--future');
      } else if (daysAgo === 0) {
        cell.classList.add('cell--open');
        todayCell = cell;
        days.push(false);
      } else {
        const done = wasDone(daysAgo);
        cell.classList.add(done ? 'cell--done' : 'cell--missed');
        days.push(done);
      }
      week.append(cell);
    }
    heat.append(week);
  }

  function streaks() {
    let best = 0;
    let run = 0;
    for (const done of days) {
      run = done ? run + 1 : 0;
      best = Math.max(best, run);
    }
    // Like the app, an unchecked today does not end the streak yet.
    let current = 0;
    for (let i = days.length - (days[days.length - 1] ? 1 : 2); i >= 0 && days[i]; i--) current++;
    return { current, best };
  }

  const nowEl = document.getElementById('streak-now');
  const bestEl = document.getElementById('streak-best');
  const xp = document.getElementById('xp-gain');
  const label = button.querySelector('.check-label');
  const status = document.getElementById('ribbon-status');

  function render(announce) {
    const done = days[days.length - 1];
    const { current, best } = streaks();
    nowEl.textContent = String(current);
    bestEl.textContent = String(best);
    button.setAttribute('aria-pressed', String(done));
    label.textContent = done ? 'Checked in today' : 'Check in for today';
    todayCell.classList.toggle('cell--done', done);
    xp.dataset.on = String(done);
    if (announce) {
      status.textContent = done
        ? `Checked in. ${current} day streak, plus 10 XP.`
        : `Check-in removed. ${current} day streak.`;
    }
  }

  function toggle() {
    days[days.length - 1] = !days[days.length - 1];
    render(true);
  }

  // Fill the squares in once, when the ribbon scrolls into view.
  if ('IntersectionObserver' in window) {
    heat.dataset.play = 'wait';
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        heat.dataset.play = 'go';
        watcher.disconnect();
      },
      { threshold: 0.35 }
    );
    watcher.observe(heat);
  }

  button.addEventListener('click', toggle);
  todayCell.addEventListener('click', toggle);
  button.hidden = false;
  render(false);
})();

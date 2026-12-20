(() => {
const SPRITES = {   // light = light mode link, dark = dark mode link (empty dark = uses the light one)
  work:      { light: 'SPRITES/WORK.png',        dark: 'SPRITES-DARK/WORK-transparent.gif' },
  event:     { light: 'SPRITES/confetti.jpg',    dark: 'SPRITES-DARK/confetti-transparent.gif' },
  addBtn:    { light: '', dark: '' },
  removeBtn: { light: '', dark: '' },
  calBtn:    { light: '', dark: '' },
  gearBtn:   { light: '', dark: '' }   // empty = the built-in pixel gear below
};

// 9x9 pixel gear, drawn as rects so it stays crisp and follows the theme colour
const GEAR = ['....#....', '.#.###.#.', '..#####..', '.###.###.', '###...###', '.###.###.', '..#####..', '.#.###.#.', '....#....'];
const GEAR_SVG = `<svg viewBox="0 0 9 9" width="100%" height="100%" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${
  GEAR.map((row, y) => [...row].map((c, x) => c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '').join('')).join('')}</svg>`;

// ===== CHARACTERS: add a sprite or a whole new character by adding an entry =====
// Clicking the player plays one random entry from `reactions` for `ms` milliseconds, then goes back to idle.
const CHARACTERS = {
  agumon: {
    idle: { light: 'SPRITES/IDLE-AGUMON.gif', dark: 'SPRITES-DARK/IDLE-AGUMON-transparent.gif' },
    sleep: { light: 'SPRITES/SLEEP-TYRANOMON.gif', dark: 'SPRITES/SLEEP-TYRANOMON-transparent.gif' },   // middle of today's date box
    reactions: [
      { id: 'happy', light: 'SPRITES/HAPPY-AGUMON.gif', dark: 'SPRITES-DARK/HAPPY-AGUMON-transparent.gif', ms: 1500 },
      { id: 'angry', light: 'SPRITES/ANGRY-AGUMON.gif', dark: 'SPRITES-DARK/ANGRY-AGUMON-transparent.gif', ms: 1500 }
    ]
  },
  // File names below are guesses from the README, so rename them if yours differ.
  // A character with no reactions just hops when clicked.
  koromon: {
    idle: { light: 'SPRITES/IDLE-KOROMON.gif', dark: 'SPRITES-DARK/IDLE-KOROMON-transparent.gif' },
    sleep: { light: 'SPRITES/SLEEP-KOROMON.gif', dark: 'SPRITES-DARK/SLEEP-KOROMON-transparent.gif' },
    reactions: []
  },
  betamon: {
    idle: { light: 'SPRITES/IDLE-BETAMON.gif', dark: 'SPRITES-DARK/IDLE-BETAMON-transparent.gif' },
    reactions: []
  },
  egg: {
    idle: { light: 'SPRITES/IDLE-EGG.gif', dark: 'SPRITES-DARK/IDLE-EGG-transparent.gif' },
    reactions: []
  }
};
// The 4x4 picker: 16 slots in order. Slots with an id that is not in CHARACTERS show as locked "?".
// To fill one, add the character above and put its id here.
const SLOTS = ['agumon', 'koromon', 'betamon', 'egg', null, null, null, null, null, null, null, null, null, null, null, null];
const CHAR_KEY = 'deadlineCharacter';
const settings = { character: 'agumon' };   // an options menu only has to change this, then call setCharacter()
try { const c = localStorage.getItem(CHAR_KEY); if (CHARACTERS[c]) settings.character = c; } catch {}
const character = () => CHARACTERS[settings.character];
const setCharacter = id => {
  if (!CHARACTERS[id]) return;
  settings.character = id;
  try { localStorage.setItem(CHAR_KEY, id); } catch {}
  intro = true; render();
};
let playing = null;   // the reaction that is playing right now (or null)
let intro = true;      // true = the next timeline draw plays its entrance animation (not on resize or theme change)
let calIntro = true;   // same for the calendar grid

const STORE = 'deadlineTasks';
let tasks = [];   // { name, date: 'YYYY-MM-DD', type: 'work' | 'event' }
try { tasks = JSON.parse(localStorage.getItem(STORE)) || []; } catch {}
let start;   // the day Agu started walking
try { start = localStorage.getItem('deadlineStart'); } catch {}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(tasks)); } catch {} };

const $ = id => document.getElementById('dg-' + id);
if (!$('timeline')) return;   // this page has no deadline graph, so do nothing
const today = new Date().setHours(0, 0, 0, 0);
const parse = s => new Date(s + 'T00:00');
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s));
const key = d => d.toLocaleDateString('en-CA');
const days = s => Math.round((parse(s) - today) / 864e5);
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const theme = () => $('timeline').closest('[data-bs-theme]')?.dataset.bsTheme === 'dark' ? 'dark' : 'light';
const sprite = k => k === 'player' ? (playing || character().idle) : SPRITES[k];
const spr = (k, text) => {
  const s = sprite(k), src = s[theme()] || s.light;
  // if a dark file is missing, quietly fall back to the light one
  return src ? `<img src="${src}" alt="${k}" onerror="this.onerror=null;this.src='${s.light}'">` : `<b class="ph">${text}</b>`;
};
const LETTER = { work: 'W', event: 'E' };
let month = new Date(); month.setDate(1);

function drawTimeline() {
  const el = $('timeline'), W = el.clientWidth, pad = 48, Y = 190;
  if (!W) return;
  const dates = [...new Set(tasks.map(t => t.date))].sort();
  if (!isDate(start) || !tasks.length) {   // missing or badly typed: restart from today
    start = key(new Date(today));
    try { localStorage.setItem('deadlineStart', start); } catch {}
  }
  const begin = [start, ...dates].sort()[0];                 // the road starts at the earliest date
  const passed = Math.max(0, -days(begin));
  const total = Math.max(1, passed + Math.max(0, ...dates.map(days)));
  const gap = dates.some(d => days(d) < 0) ? 70 : 0;         // room between past work and Agu
  const at = day => pad + day / total * (W - 2 * pad - 70 - gap);
  const px = at(passed) + gap;
  const xs = dates.map(d => at(passed + days(d)) + (days(d) < 0 ? 0 : gap + 70));

  let n = 0;   // marker order, used to stagger the entrance animation
  const marker = (x, h, row, icon, label, title, cls = '') => {
    const base = Y - h, stem = 22 + row * 56, d = (n++) * 90 + 'ms';
    return `<div class="icon${cls === 'you' ? ' player' + (playing ? ' hop' : '') : ''}" style="left:${x}px;top:${base - stem - 48}px;--d:${d}" title="${title}">${icon}</div>
      <i style="left:${x - 1.5}px;top:${base - stem}px;height:${stem}px;--d:${d}"></i>
      <span class="${cls}" style="left:${x}px;top:${Y + 12 + row * 30}px;--d:${d}">${label}</span>`;
  };

  let path = `M0 ${Y}`, lastX = -999, row = 0;
  let html = marker(px, 0, 0, spr('player', 'ME'), 'You', 'You', 'you');

  dates.forEach((date, i) => {
    const x = xs[i], list = tasks.filter(t => t.date === date);
    const works = list.filter(t => t.type === 'work').length;
    const h = works ? Math.min(12 + works * 12, 48) : 0;   // bump height
    const w = Math.min(28, (x - (xs[i - 1] ?? 0)) / 2, ((xs[i + 1] ?? W) - x) / 2);
    if (h) path += ` H${x - w} V${Y - h / 2} H${x - w / 2} V${Y - h} H${x + w / 2} V${Y - h / 2} H${x + w} V${Y}`;
    row = x - lastX < 64 ? 1 - row : 0;   // stagger crowded dates
    lastX = x;
    const type = works ? 'work' : 'event';
    const label = parse(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    html += marker(x, h, row, spr(type, LETTER[type]),
      label + (list.length > 1 ? ` x${list.length}` : ''),
      list.map(t => esc(t.name)).join(', '));
  });

  el.classList.toggle('intro', intro);
  intro = false;
  el.innerHTML = `<svg shape-rendering="crispEdges"><path pathLength="1" d="${path} H${W}" fill="none" stroke="currentColor" stroke-width="4"/></svg>${html}`;
}

function drawCalendar() {
  const y = month.getFullYear(), m = month.getMonth();
  const offset = (month.getDay() + 6) % 7;   // week starts Monday
  $('month').textContent = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const zz = character().sleep, zzSrc = zz && (zz[theme()] || zz.light);   // sleeping sprite on today's box
  const zzHtml = zzSrc ? `<img class="zz" src="${zzSrc}" alt="sleeping" onerror="this.remove()">` : '';
  let html = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<small>${d}</small>`).join('') + '<div></div>'.repeat(offset);
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const date = new Date(y, m, d);
    const list = tasks.filter(t => t.date === key(date));
    const types = [...new Set(list.map(t => t.type))];
    html += `<div class="day ${+date === today ? 'today' : ''}" style="--i:${d}" title="${list.map(t => esc(t.name)).join(', ')}">
      ${+date === today ? zzHtml : ''}<span class="num">${d}</span>
      <div class="ics">${types.map(t => `<div>${spr(t, LETTER[t])}</div>`).join('')}</div></div>`;
  }
  $('grid').classList.toggle('intro', calIntro);
  calIntro = false;
  $('grid').innerHTML = html;
}

function drawButtons() {
  $('add').innerHTML = spr('addBtn', '+');
  $('remove').innerHTML = spr('removeBtn', '-');
  $('toggle').innerHTML = spr('calBtn', '▦');
  $('gear').innerHTML = spr('gearBtn', GEAR_SVG);
}
const render = () => { drawTimeline(); drawCalendar(); drawButtons(); };

$('add').onclick = () => {
  $('name').value = '';
  $('date').value = key(new Date());
  $('dlg').showModal();
};
$('cancel').onclick = () => $('dlg').close();
$('ok').onclick = () => {
  const name = $('name').value.trim(), date = $('date').value;
  if (!name) return $('name').focus();
  if (!date) return $('date').focus();
  tasks.push({ name, date, type: $('type').value });
  save();
  $('dlg').close();
  intro = calIntro = true;
  render();
};
$('toggle').onclick = () => {
  const showCal = $('calendar').hidden;
  $('calendar').hidden = !showCal;
  $('timeline').hidden = showCal;
  intro = calIntro = true;
  render();
};
$('prev').onclick = () => { month.setMonth(month.getMonth() - 1); calIntro = true; drawCalendar(); };
$('next').onclick = () => { month.setMonth(month.getMonth() + 1); calIntro = true; drawCalendar(); };

// ===== gear: 4x4 player picker =====
function drawChars() {
  $('chars').innerHTML = SLOTS.map((id, i) => {
    const c = id && CHARACTERS[id];
    if (!c) return `<button class="slot locked" disabled style="--i:${i}" aria-label="Locked slot ${i + 1}">?</button>`;
    const src = c.idle[theme()] || c.idle.light;
    return `<button class="slot${id === settings.character ? ' picked' : ''}" data-id="${id}" title="${id}" aria-label="${id}" style="--i:${i}">
      <img src="${src}" alt="${id}" onerror="this.onerror=null;this.src='${c.idle.light}'"></button>`;
  }).join('');
}
$('gear').onclick = () => { drawChars(); $('cfgDlg').showModal(); };
$('cfgClose').onclick = () => $('cfgDlg').close();
$('chars').onclick = e => {
  const id = e.target.closest('.slot')?.dataset.id;
  if (!id || id === settings.character) return;
  const c = CHARACTERS[id], probe = new Image();   // only switch once the idle sprite really loads
  probe.onload = () => { setCharacter(id); drawChars(); };
  probe.onerror = () => console.warn('Sprite not found:', probe.src);
  probe.src = c.idle[theme()] || c.idle.light;
};
function drawList() {
  $('list').innerHTML = [...tasks].sort((a, b) => a.date.localeCompare(b.date)).map(t =>
    `<li><span>${esc(t.name)}<br><small>${t.date} (${t.type})</small></span>
     <button data-i="${tasks.indexOf(t)}" aria-label="Remove ${esc(t.name)}">X</button></li>`
  ).join('') || '<li>Nothing to remove yet.</li>';
}
$('remove').onclick = () => { drawList(); $('delDlg').showModal(); };
$('close').onclick = () => $('delDlg').close();
$('list').onclick = e => {
  const i = e.target.dataset.i;
  if (i === undefined) return;
  tasks.splice(+i, 1);
  save(); drawList(); render();
};
function react() {
  const list = character().reactions;
  if (playing) return;
  // no reactions defined: reuse the idle sprite and just hop
  const r = list.length ? list[Math.floor(Math.random() * list.length)] : { ...character().idle, ms: 700 };
  const src = r[theme()] || r.light;
  const probe = new Image();   // only switch once the file really loads (no broken image)
  probe.onload = () => { playing = r; render(); setTimeout(() => { playing = null; render(); }, r.ms); };
  probe.onerror = () => console.warn('Sprite not found:', src);
  probe.src = src;
}
$('timeline').onclick = e => { if (e.target.closest('.player')) react(); };
addEventListener('resize', drawTimeline);
// redraw whenever the theme switch changes data-bs-theme
new MutationObserver(render).observe(document.documentElement,
  { attributes: true, attributeFilter: ['data-bs-theme'], subtree: true });
render();
})();

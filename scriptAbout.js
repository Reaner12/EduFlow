(() => {
const root = document.getElementById('repo-grid');
if (!root) return;   // not the about page

// ===== PIXEL ICONS: 12x12 grids, '#' = filled pixel. Add a new icon by adding a grid here. =====
const ICONS = {
  code: [
    '............', '............',
    '...#....#...', '..##....##..', '.##......##.', '##........##', '.##......##.', '..##....##..', '...#....#...',
    '............', '............', '............'],
  terminal: [
    '############', '#..........#', '############', '#..........#',
    '#.#........#', '#..#.......#', '#...#......#', '#..#..####.#', '#.#........#',
    '#..........#', '#..........#', '############'],
  folder: [
    '............', '............',
    '####........', '############', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#',
    '############', '............', '............'],
  db: [
    '............',
    '..########..', '.#........#.', '.##########.', '.#........#.', '.##########.', '.#........#.', '.##########.', '.#........#.', '..########..',
    '............', '............'],
  globe: [
    '............',
    '...######...', '.##..##..##.', '.#...##...#.', '############', '#....##....#', '#....##....#', '############', '.#...##...#.', '.##..##..##.', '...######...',
    '............'],
  bulb: [
    '............',
    '...######...', '..#......#..', '.#........#.', '.#........#.', '.#........#.', '..#......#..', '...#.##.#...', '...#....#...', '...######...', '....####....',
    '............'],
  cap: [
    '............', '............',
    '.....##.....', '...######...', '.##########.', '############', '.##########.', '...######...', '...#.##.#...', '...#....#...',
    '............', '............'],
  chip: [
    '............',
    '...#.##.#...', '.##########.', '.#........#.', '##.######.##', '.#.#....#.#.', '##.#.##.#.##', '.#.#....#.#.', '##.######.##', '.#........#.', '.##########.', '...#.##.#...'],
  shield: [
    '............',
    '.##########.', '.#........#.', '.#........#.', '.#...##...#.', '.#...##...#.', '.#........#.', '..#......#..', '...#....#...', '....#..#....', '.....##.....',
    '............'],
  book: [
    '............',
    '.####..####.', '#....##....#', '#.##.##.##.#', '#....##....#', '#.##.##.##.#', '#....##....#', '#.##.##.##.#', '#....##....#', '#....##....#', '.####..####.',
    '............']
};
const icon = name => `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${
  ICONS[name].map((row, y) => [...row].map((c, x) => c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '').join('')).join('')}</svg>`;

// ===== RESOURCES: add an entry to add a card. cat = Tools | Learning | Docs =====
const RESOURCES = [
  { icon: 'code',     cat: 'Tools',    name: 'Visual Studio Code', url: 'https://code.visualstudio.com',
    text: 'Free, lightweight code editor with extensions for almost every language. A good default for assignments and projects.' },
  { icon: 'folder',   cat: 'Tools',    name: 'Git & GitHub',       url: 'https://github.com',
    text: 'Version control and hosting for your code. Keep history, work in a team, and build a portfolio that employers can see.' },
  { icon: 'chip',     cat: 'Tools',    name: 'Wokwi',              url: 'https://wokwi.com',
    text: 'Online simulator for Arduino, ESP32 and more. Try electronics and embedded projects without buying hardware.' },
  { icon: 'terminal', cat: 'Learning', name: 'Linux Journey',      url: 'https://linuxjourney.com',
    text: 'Gentle, step-by-step lessons on the Linux command line, from your first commands to networking and servers.' },
  { icon: 'db',       cat: 'Learning', name: 'SQLBolt',            url: 'https://sqlbolt.com',
    text: 'Short interactive SQL exercises you run in the browser. Great for database courses and quick revision.' },
  { icon: 'bulb',     cat: 'Learning', name: 'roadmap.sh',         url: 'https://roadmap.sh',
    text: 'Visual roadmaps for frontend, backend, DevOps, AI and more. Shows what to learn next and in what order.' },
  { icon: 'cap',      cat: 'Learning', name: 'CS50',               url: 'https://cs50.harvard.edu',
    text: "Harvard's free introduction to computer science, with video lectures and problem sets. Covers C, Python, SQL and the web." },
  { icon: 'book',     cat: 'Learning', name: 'freeCodeCamp',       url: 'https://www.freecodecamp.org',
    text: 'Free hands-on curriculum with certifications in web development, data analysis, and machine learning.' },
  { icon: 'globe',    cat: 'Docs',     name: 'MDN Web Docs',       url: 'https://developer.mozilla.org',
    text: 'The reference for HTML, CSS and JavaScript. Check it first whenever you are unsure how a web feature works.' },
  { icon: 'shield',   cat: 'Docs',     name: 'OWASP Top 10',       url: 'https://owasp.org/www-project-top-ten/',
    text: 'The most common web security risks, explained. Worth reading before you ship any project that has a login.' }
];

const cats = ['All', ...new Set(RESOURCES.map(r => r.cat))];
const bar = document.getElementById('repo-filters');
let current = 'All';

const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

function draw() {
  bar.innerHTML = cats.map(c =>
    `<button type="button" class="${c === current ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('');
  root.innerHTML = RESOURCES.filter(r => current === 'All' || r.cat === current).map((r, i) =>
    `<article class="repo-card" style="--i:${i}">
      <div class="repo-icon">${icon(r.icon)}</div>
      <span class="repo-tag">${esc(r.cat)}</span>
      <h3>${esc(r.name)}</h3>
      <p>${esc(r.text)}</p>
      <a class="repo-open" href="${r.url}" target="_blank" rel="noopener">Open &gt;</a>
    </article>`).join('');
}
bar.onclick = e => {
  const c = e.target.dataset.cat;
  if (!c || c === current) return;
  current = c;
  draw();
};
draw();
})();

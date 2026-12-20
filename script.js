console.log("script terpasang")

const themeSwitch = document.getElementById('theme-switch');
const themeLabel = document.getElementById('theme-label');
const htmlEl = document.documentElement;

// Tetap jalan di semua halaman meskipun tombol switch tidak ada
const savedTheme = localStorage.getItem('theme') || 'light';
htmlEl.setAttribute('data-bs-theme', savedTheme);

// Logo: one file per theme (swaps the <img id="EduFlow-logo"> in the navbar)
const LOGO = {
  light: 'RESOURCES/Artboard_1-1.webp',
  dark: 'RESOURCES/EduFlow LOGOMARK.png'
};
const logo = document.getElementById('EduFlow-logo');
function updateLogo() {
  if (!logo) return;
  const dark = htmlEl.getAttribute('data-bs-theme') === 'dark';
  const want = (dark && LOGO.dark) || LOGO.light;
  if (logo.getAttribute('src') !== want) logo.src = want;
  logo.style.filter = dark && !LOGO.dark ? 'invert(1)' : '';
}
updateLogo();

if (themeSwitch && themeLabel) {
  themeSwitch.checked = savedTheme === 'dark';
  themeLabel.textContent = savedTheme === 'dark' ? 'Dark' : 'Light';

  themeSwitch.addEventListener('change', () => {
    const nextTheme = themeSwitch.checked ? 'dark' : 'light';
    htmlEl.setAttribute('data-bs-theme', nextTheme);
    updateLogo();
    localStorage.setItem('theme', nextTheme);
    themeLabel.textContent = themeSwitch.checked ? 'Dark' : 'Light';
  });
}

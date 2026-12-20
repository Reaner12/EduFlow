console.log("script terpasang")

const themeSwitch = document.getElementById('theme-switch');
const themeLabel = document.getElementById('theme-label');
const htmlEl = document.documentElement;

// Tetap jalan di semua halaman meskipun tombol switch tidak ada
const savedTheme = localStorage.getItem('theme') || 'light';
htmlEl.setAttribute('data-bs-theme', savedTheme);

if (themeSwitch && themeLabel) {
  themeSwitch.checked = savedTheme === 'dark';
  themeLabel.textContent = savedTheme === 'dark' ? 'Dark' : 'Light';

  themeSwitch.addEventListener('change', () => {
    const nextTheme = themeSwitch.checked ? 'dark' : 'light';
    htmlEl.setAttribute('data-bs-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    themeLabel.textContent = themeSwitch.checked ? 'Dark' : 'Light';
  });
}

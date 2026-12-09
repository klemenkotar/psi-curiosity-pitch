/* Theme links keep the current slide and story order in the URL. */
(() => {
  const themeLink = document.getElementById('theme-link');
  const isDark = document.documentElement.dataset.theme === 'dark';
  const label = isDark ? 'Light mode' : 'Dark mode';

  themeLink.querySelector('.theme-label').textContent = label;
  themeLink.title = 'Switch to ' + label.toLowerCase();
  themeLink.setAttribute('aria-label', themeLink.title);

  if (isDark) document.querySelector('.hero-photo img').src = 'assets/drawer-dark.webp';

  function updateThemeLink() {
    const url = new URL(window.location.href);
    if (isDark) url.searchParams.delete('theme');
    else url.searchParams.set('theme', 'dark');
    themeLink.href = url.href;
  }

  window.addEventListener('hashchange', updateThemeLink);
  updateThemeLink();
})();

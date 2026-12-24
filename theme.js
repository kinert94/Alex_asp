// Apply the saved palette before the first paint, even on secondary pages.
(() => {
  const root = document.documentElement;
  const key = 'dunaeva-theme';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch { /* Private browsing may disable storage. */ }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    function sync() {
      const dark = root.dataset.theme === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
    }
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      sync();
      try { localStorage.setItem(key, root.dataset.theme); } catch { /* Current page only. */ }
    });
    sync();
    button.hidden = false;
  });
})();

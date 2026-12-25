// Light or dark, decided before the first paint: the saved choice, else the device's own setting.
(() => {
  const KEY = 'lqc-mode', root = document.documentElement, device = matchMedia('(prefers-color-scheme: dark)');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private window: the device's setting is used */ }
  if (saved !== 'dark' && saved !== 'light') saved = null;
  const apply = () => {
    const mode = saved ?? (device.matches ? 'dark' : 'light');
    if (root.dataset.mode === mode) return;
    root.dataset.mode = root.style.colorScheme = mode;
    document.querySelector('meta[name=theme-color]').content = mode === 'dark' ? '#0a0a0a' : '#f4f3f0';
    dispatchEvent(new Event('mode'));
  };
  device.addEventListener('change', apply);
  window.switchMode = () => {
    saved = root.dataset.mode === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, saved); } catch { /* kept for this visit only */ }
    apply();
  };
  apply();
})();

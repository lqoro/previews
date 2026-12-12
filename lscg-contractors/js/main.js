// Scroll state for the pinned 3D stage, the day strip, one-ticket-at-a-time docking on phones, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const closer = d.querySelector('.close'), hero = d.querySelector('.hero'), build = d.querySelector('.build');
const state = { h: 0, b: 0, px: 0 };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const cards = [...d.querySelectorAll('.build .card')], pips = [...d.querySelectorAll('.day li')];
const narrow = matchMedia('(max-width: 860px)');

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H && closer.getBoundingClientRect().top > H * 0.92);
  // One docked ticket at a time (n equal segments of the build runway); none before the build or after it. The day strip follows the same index.
  const live = state.b > 0 && br.bottom > H * 0.88, cur = live ? Math.min(cards.length - 1, Math.floor(state.b * cards.length)) : -1;
  cards.forEach((c, i) => c.classList.toggle('active', i === cur));
  pips.forEach((p, i) => { p.classList.toggle('on', i < cur); p.classList.toggle('cur', i === cur); });
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

root.style.setProperty('--n', cards.length);

// Section entrances
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el) => io.observe(el));

if (!reduce && hasWebGL()) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => root.classList.add('gl-ready')); })
    .catch((err) => console.error('3D stage failed; the still stays up.', err));
}

const faq = document.querySelector('.faq');
new IntersectionObserver(([entry]) => {
  root.classList.toggle('reading-faq', entry.isIntersecting);
}).observe(faq);

const buildEl = document.querySelector('.build');
if (buildEl) {
  const tick = () => {
    const r = buildEl.getBoundingClientRect();
    root.classList.toggle('in-build', r.top <= 0 && r.bottom >= innerHeight);
  };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  tick();
}

// Scroll state for the pinned 3D stage, the docked step cards (one at a time, opacity tied to build progress), the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build'), steps = d.querySelector('.steps');
const cards = [...d.querySelectorAll('.steps .card')];
const state = { h: 0, b: 0, px: 0 };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const FADE = 0.012; // fade only this far (in build progress) either side of a swap

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H);
  const sr = steps.getBoundingClientRect();
  const live = sr.top <= 2 && sr.bottom >= H - 2;
  cards.forEach((c) => {
    const f = +c.dataset.from, t = +c.dataset.to;
    const o = live ? Math.min(1, clamp01((state.b - f) / FADE), clamp01((t - state.b) / FADE)) : 0;
    c.style.opacity = o.toFixed(3); c.style.visibility = o > 0.001 ? 'visible' : 'hidden';
    c.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
  });
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el) => io.observe(el));

if (!reduce && hasWebGL()) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => root.classList.add('gl-ready')); })
    .catch((err) => console.error('3D stage failed; the still stays up.', err));
}

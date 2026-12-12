// Scroll state for RMC Plumbing stage, left-docked step cards, pipe-run bar, floating call button, and WebGL boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build');
const steps = [...d.querySelectorAll('.step')];
const state = { h: 0, b: 0, px: 0 };
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H);
  let k = 0;
  steps.forEach((el, i) => {
    const on = state.b >= +el.dataset.from && state.b < +el.dataset.to;
    el.classList.toggle('is-on', on || (i === 0 && state.b <= 0));
    if (on) k = i;
  });
  root.style.setProperty('--b', state.b.toFixed(3));
}

function hasWebGL() {
  try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el) => io.observe(el));

if (!reduce && hasWebGL()) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => root.classList.add('gl-ready')); })
    .catch((err) => console.error('3D stage failed; the still stays up.', err));
}

// The floating Call steps aside while the FAQ is on screen, so no answer is ever covered.
const faqEl = d.querySelector('.faq');
if (faqEl) new IntersectionObserver(([e]) => root.classList.toggle('at-faq', e.isIntersecting), { threshold: 0 }).observe(faqEl);

// The banner can wrap to more lines on a phone; keep every offset that depends on its height in step.
const bn = d.querySelector('.banner');
const setBH = () => { bn.style.minHeight = '0'; root.style.setProperty('--banner-h', bn.offsetHeight + 'px'); bn.style.minHeight = ''; };
setBH(); addEventListener('resize', setBH); if (d.fonts && d.fonts.ready) d.fonts.ready.then(setBH);

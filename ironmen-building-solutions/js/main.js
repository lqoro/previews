// Scroll state for the pinned 3D stage, the caption plate, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build');
const cards = [...d.querySelectorAll('.card')];
const state = { h: 0, b: 0, px: 0 };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// Step edges in b (the model's build order): footings and brick, caps and posts, rails, pickets, gate, extras.
const EDGES = [0, 0.2, 0.34, 0.5, 0.72, 0.86, 1.01];
let shown = -1;

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H);
  const i = Math.max(0, EDGES.findIndex((e) => state.b < e) - 1);
  const on = state.b <= 0 ? -1 : i;
  // The step cards slide in with the page; the floating Call waits until the docked card has settled.
  root.classList.toggle('float-pause', cards.some((c) => { const t = c.getBoundingClientRect().top; return t < H && t > H - c.offsetHeight + 2; }));
  if (on !== shown) { shown = on; cards.forEach((c, k) => c.classList.toggle('on', k === on)); root.dataset.step = on + 1; }
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });

const stageOn = !reduce && hasWebGL();
if (!stageOn) root.classList.add('static'); // all six step cards show in a plain column
onScroll();

const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el) => io.observe(el));

if (stageOn) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => root.classList.add('gl-ready')); })
    .catch((err) => { console.error('3D stage failed; the still stays up.', err); root.classList.add('static'); });
}

// The floating Call steps aside while the FAQ is on screen, so no answer is ever covered.
// It also steps aside over every reading section after the 3D steps, so it never sits on any text.
const quietEls = [...d.querySelectorAll('.jobs, .reviews, .faq')], quietOn = new Set();
if (quietEls.length) {
  const qio = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? quietOn.add(e.target) : quietOn.delete(e.target))); root.classList.toggle('at-faq', quietOn.size > 0); }, { threshold: 0 });
  quietEls.forEach((el) => qio.observe(el));
}

// The banner can wrap to more lines on a phone; keep every offset that depends on its height in step.
const bn = d.querySelector('.banner');
const setBH = () => { bn.style.minHeight = '0'; root.style.setProperty('--banner-h', bn.offsetHeight + 'px'); bn.style.minHeight = ''; };
setBH(); addEventListener('resize', setBH); if (d.fonts && d.fonts.ready) d.fonts.ready.then(setBH);

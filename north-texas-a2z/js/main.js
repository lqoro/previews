// Scroll state for the pinned 3D stage, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build');
const sheets = d.querySelectorAll('.sheet');
const state = { h: 0, b: 0, px: 0 };
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H);
  // Phone: one lettered sheet at a time, docked above the Call button, swapped by build progress.
  if (innerWidth <= 860) {
    const at = [0, 0.14, 0.28, 0.44, 0.74, 0.88];
    const on = br.top < 0.4 * H && br.bottom > H;
    let idx = -1; if (on) at.forEach((v, k) => { if (state.b >= v) idx = k; });
    sheets.forEach((s, k) => s.classList.toggle('on', k === idx));
  }
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

// Section entrances
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el, i) => { if (el.classList.contains('ph')) el.style.setProperty('--i', i % 4); io.observe(el); });

if (!reduce && hasWebGL()) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => root.classList.add('gl-ready')); })
    .catch((err) => console.error('3D stage failed; the still stays up.', err));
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

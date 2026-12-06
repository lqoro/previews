// Scroll state for the pinned 3D stage, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build');
const state = { h: 0, b: 0, px: 0 };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const cards = [...d.querySelectorAll('.build .card')];

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H);
  // A strip is hidden once the next one has slid over it, so no text ever sits underneath another.
  cards.forEach((c, i) => { const n = cards[i + 1]; c.classList.toggle('done', !!n && n.getBoundingClientRect().top <= c.getBoundingClientRect().top + 0.4 * c.offsetHeight); });
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

// Equal-height step strips that rest at the bottom of the screen and stack as the build scrolls.
function sizeCards() {
  cards.forEach((c) => { c.style.minHeight = '0'; });
  const h = Math.ceil(Math.max(...cards.map((c) => c.offsetHeight)));
  root.style.setProperty('--card-h', h + 'px'); cards.forEach((c) => { c.style.minHeight = ''; });
}
sizeCards(); addEventListener('resize', sizeCards); document.fonts && document.fonts.ready.then(sizeCards);

// Section entrances
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el, i) => { if (el.classList.contains('ph')) el.style.setProperty('--i', i % 4); io.observe(el); });

if (!reduce && hasWebGL()) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => root.classList.add('gl-ready')); })
    .catch((err) => console.error('3D stage failed; the still stays up.', err));
}

// Scroll state for the pinned 3D stage, the flow line down the build, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const closer = d.querySelector('.close'), hero = d.querySelector('.hero'), build = d.querySelector('.build');
const state = { h: 0, b: 0, px: 0 };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const cards = [...d.querySelectorAll('.build .card')];
const narrow = matchMedia('(max-width: 860px)');

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H && closer.getBoundingClientRect().top > H * 0.5);
  // The flow line fills to the card that is currently crossing the middle of the screen; each reached node lights up.
  let reached = 0;
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), on = r.top < H * 0.62;
    c.classList.toggle('on', on); if (on) reached = i + 1;
  });
  // Phone: exactly one docked step, chosen by how far the build has scrolled (70% of a screen per step).
  const cur = narrow.matches ? Math.floor(-br.top / (0.7 * H)) : -1;
  cards.forEach((c, i) => c.classList.toggle('cur', i === cur));
  build.style.setProperty('--reached', reached);
  const last = cards[cards.length - 1].getBoundingClientRect().top - br.top + 28, y = H * 0.62 - br.top;
  build.style.setProperty('--fill', Math.round(Math.max(0, Math.min(y, last))) + 'px');
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

// Equal-height step strips that rest at the bottom of the screen (phone) and stack as the build scrolls.
function sizeCards() {
  cards.forEach((c) => { c.style.minHeight = '0'; });
  const h = Math.ceil(Math.max(...cards.map((c) => c.offsetHeight)));
  root.style.setProperty('--card-h', h + 'px'); cards.forEach((c) => { c.style.minHeight = ''; });
}
sizeCards(); addEventListener('resize', sizeCards); d.fonts && d.fonts.ready.then(sizeCards);

// Section entrances
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el, i) => { if (el.classList.contains('ph')) el.style.setProperty('--i', i % 4); io.observe(el); });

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

// Scroll state for the pinned 3D stage, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build');
const state = { h: 0, b: 0, px: 0 };
const banner = d.querySelector('.banner');
const setBanner = () => root.style.setProperty('--banner-h', banner.offsetHeight + 'px');
setBanner(); addEventListener('resize', setBanner);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  root.classList.toggle('show-float', ht < -0.6 * H);
  dockCards(H, br);
}

// Phone: one step card at a time, docked above the call bar (CSS .dock). Desktop keeps the scrolling cards.
const cards = [...d.querySelectorAll('.build .card')], mqDock = matchMedia('(max-width: 860px)');
function dockCards(H, br) {
  const on = mqDock.matches; root.classList.toggle('dock', on);
  if (!on) { cards.forEach((c) => c.classList.remove('on')); return; }
  const s = -br.top, P = 0.97 * H;
  let idx = s < -0.05 * H || br.height - s < 1.05 * H ? -1 : Math.min(cards.length - 1, Math.max(0, Math.floor((s + 0.43 * P) / P)));
  cards.forEach((c, i) => c.classList.toggle('on', i === idx));
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

// The floating call steps aside where the big number is
const closing = d.querySelector('.close');
if (closing) new IntersectionObserver((es) => es.forEach((e) => root.classList.toggle('hide-float', e.isIntersecting)), { threshold: 0.2 }).observe(closing);

// Section entrances
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el, i) => { if (el.classList.contains('ph')) el.style.setProperty('--i', i % 4); io.observe(el); });

if (!reduce && hasWebGL()) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => root.classList.add('gl-ready')); })
    .catch((err) => console.error('3D stage failed; the still stays up.', err));
}

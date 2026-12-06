// Scroll state for the pinned 3D stage, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build'), track = d.querySelector('.stage-track');
const state = { h: 0, b: 0, px: 0, live: true };
const clamp01 = (x) => Math.min(1, Math.max(0, x));

const trk = [...d.querySelectorAll('.tracker li')], trkAt = [0, 0.18, 0.54, 0.73, 0.88];
function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  trk.forEach((li, i) => { const on = state.b >= trkAt[i] && (i === trk.length - 1 || state.b < trkAt[i + 1]) && state.b > 0; li.classList.toggle('on', on); li.classList.toggle('done', state.b >= (trkAt[i + 1] ?? 2)); });
  state.live = track.getBoundingClientRect().bottom > 0;
  root.classList.toggle('show-float', ht < -0.6 * H);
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

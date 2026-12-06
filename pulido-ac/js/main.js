// Scroll state for the pinned 3D stage, the step cards, the thermometer rail, the floating call button, and the 3D boot.
const d = document, root = d.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const hero = d.querySelector('.hero'), build = d.querySelector('.build'), track = d.querySelector('.stage-track');
const therm = d.querySelector('.therm');
const state = { h: 0, b: 0, px: 0, live: true };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const HOT = [228, 123, 42], COOL = [91, 161, 213];

// Each card owns a range of the build (matches the order parts go on in stage-config.js). Opacity is 1 for the whole range except a short fade at each swap.
const cards = [...d.querySelectorAll('.card')], at = [0, 0.26, 0.46, 0.64, 0.82, 1.01], FADE = 0.02;
function onScroll() {
  const H = innerHeight, ht = hero.getBoundingClientRect().top, br = build.getBoundingClientRect();
  state.h = clamp01(-ht / (0.6 * H));
  state.b = clamp01((0.4 * H - br.top) / Math.max(1, br.height - 0.9 * H));
  const b = state.b, docked = br.top <= 0, bStick = clamp01(0.4 * H / Math.max(1, br.height - 0.9 * H));
  cards.forEach((c, i) => {
    const s = i === 0 ? bStick : at[i], e = at[i + 1];
    const o = docked ? clamp01(Math.min((b - s) / FADE, i === cards.length - 1 ? (br.bottom - H) / (0.12 * H) : (e - b) / FADE)) : 0;
    c.style.opacity = o.toFixed(3); c.classList.toggle('vis', o > 0.001);
    c.style.setProperty('--p', clamp01((b - s) / (e - s)).toFixed(3));
  });
  state.live = track.getBoundingClientRect().bottom > 0;
  root.classList.toggle('show-float', ht < -0.6 * H);
  root.classList.toggle('in-build', br.bottom > H && b > 0.01);
  if (therm) { therm.style.setProperty('--b', b.toFixed(3)); const rgb = mix(HOT, COOL, clamp01((b - 0.8) / 0.16)).join(','); therm.style.setProperty('--hot', `rgb(${rgb})`); therm.querySelectorAll('.merc, .bulb').forEach((el) => { el.style.background = `rgb(${rgb})`; }); }
}

function hasWebGL() { try { const c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('pointermove', (e) => { state.px = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
onScroll();

// The floating Call steps aside once the closing call block is on screen
const endEls = [...d.querySelectorAll('.close, .foot')], endSeen = new Set();
const endIo = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? endSeen.add(e.target) : endSeen.delete(e.target))); root.classList.toggle('at-end', endSeen.size > 0); });
endEls.forEach((el) => endIo.observe(el));

// Section entrances
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
d.querySelectorAll('.rv').forEach((el) => io.observe(el));

if (!reduce && hasWebGL()) {
  Promise.all([import('./stage-kit.js'), import('./stage-config.js')])
    .then(([{ createStage }, { config }]) => createStage(d.getElementById('scene'), config, { phone, getState: () => state }))
    .then((s) => { window.__stage = s; requestAnimationFrame(() => { root.classList.add('gl-ready'); onScroll(); }); })
    .catch((err) => console.error('3D stage failed; the still stays up.', err));
}

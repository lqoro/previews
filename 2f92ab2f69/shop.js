// LQC launch shop, design preview: a grid of garments, one page a piece, a bag that lives only in this tab. Checkout is off.
import { PIECES } from './pieces.js';
import { PRICES, DELIVERY } from './prices.js';
import { SIZES } from './sizes.js';
import { hoodie } from './spin.js';
import { Flat } from './flat.js';
import { Path } from './path.js';
import { Look } from './look.js';

const TURN = 24, TITLE = document.title; // seconds for a full turn of the hoodie
const CALM = [{ name: 'Front', turn: 0 }, { name: 'Left sleeve', turn: 50 }, { name: 'Back', turn: 180 }, { name: 'Right sleeve', turn: 325 }]; // the hoodie's plain views when the device asks for less motion
const $ = (q, from = document) => from.querySelector(q), main = $('main'), pause = $('.pause'), modeButton = $('.mode'), count = $('.bag span');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const money = (n) => `$${n}`;
/** One element: el('p.price', { ... }, children). Text is always set as text, never as HTML. */
const el = (what, set = {}, ...kids) => {
  const [tag, ...names] = what.split('.'), e = document.createElement(tag); if (names.length) e.className = names.join(' ');
  for (const [k, v] of Object.entries(set)) if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v);
  e.append(...kids.filter((k) => k !== null)); return e;
};
let bag = [], paused = false;

/* ---------- the hoodie: one canvas that moves between the grid and its own page ---------- */
const canvas = el('canvas', { 'aria-hidden': 'true' });
let gl = null, angle = 0, last = 0, look = null, close = () => {}; // look: the opened piece, if there is one
hoodie(canvas).then((g) => { gl = g; }).catch((e) => console.warn('Still picture only:', e.message));
requestAnimationFrame(function tick(now) {
  const dt = Math.min(now - last, 50) / 1000; last = now; requestAnimationFrame(tick);
  if (look) { look.tick(dt, now, paused); return; }
  if (!gl || !canvas.isConnected) return;
  if (!paused && !calm.matches) angle += dt * 360 / TURN;
  canvas.parentNode.classList.toggle('live', gl.draw(angle));
});

/* ---------- pictures ---------- */
const still = (id, side, set = {}) => el('img', { src: `img/${id}-${side}.webp`, width: 1000, height: 1250, alt: '', ...set });
function picture(id) {
  const p = PIECES[id];
  if (p.spin) { const pic = el('div.pic.spin', { 'data-id': id }, el('img', { src: 'img/hoodie.webp', width: 1200, height: 1200, alt: '' })); return pic; }
  const other = p.first === 'front' ? 'back' : 'front', on = still(id, p.first), off = still(id, other, { loading: 'lazy' }); on.className = 'on'; off.className = 'off';
  return el('div.pic.turnable', { 'data-id': id }, on, off);
}

/** A line that opens on a tap. */
const fold = (name, title, ...inside) => el(`details${name && `.${name}`}`, {}, el('summary', {}, title), el('div', {}, ...inside));

/* ---------- pages ---------- */
function home() {
  const tiles = Object.entries(PIECES).map(([id, p]) => el('a.g', { href: `#${id}` }, picture(id), el('h2', {}, p.name), el('p', {}, money(PRICES[id])), el('p.quiet', {}, `${p.gsm} gsm ${p.lines[0].startsWith('100%') ? 'cotton' : 'cloth'}`)));
  canvas.className = ''; tiles[0].querySelector('.spin').append(canvas);
  return [el('h1.unseen', {}, 'LQC shop, design preview'), el('div.room', {}, ...tiles)];
}
function piece(id) {
  const p = PIECES[id], pic = picture(id), near = p.spin ? canvas : el('canvas', { 'aria-hidden': 'true' }), alt = p.spin ? p.alt : `${p.alt.front}. ${p.alt.back}.`; near.className = 'near';
  const hold = el('div.hold', { tabindex: '0', role: 'slider', 'aria-label': `Look closer at the ${p.name}`, 'aria-describedby': 'about', 'aria-valuemin': '0' }, pic, near), told = el('p.told.quiet', { 'aria-hidden': 'true' });
  const plain = calm.matches, stops = plain ? (p.spin ? CALM : p.stops.filter((s) => !s.w)) : p.stops; hold.setAttribute('aria-valuemax', stops.length - 1);
  const flat = p.spin ? null : new Flat(near, id, [p.first, p.first === 'front' ? 'back' : 'front'], plain ? {} : p.near, p.white);
  const painter = flat ?? { fresh: false, near() { if (!plain) gl?.near().then((is) => { painter.fresh ||= is; }); }, paint: (cam, turned, view) => { const ok = !!gl?.draw(turned, { ...cam, ...view }); if (gl && !ok) hold.classList.remove('live'); return ok; } };
  let hinted = false; const used = () => { hinted = true; told.textContent = stops[mine.stop].name; };
  const marks = el('div.marks', { role: 'group', 'aria-label': 'Views' }, ...stops.map(({ name }, i) => el('button', { 'aria-label': name, onclick: () => { used(); mine.goTo(i); } })));
  const tell = (i) => { hold.setAttribute('aria-valuenow', i); hold.setAttribute('aria-valuetext', `${stops[i].name}, ${i + 1} of ${stops.length}`); [...marks.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); if (hinted) told.textContent = stops[i].name; };
  const mine = new Look({ hold, painter, path: new Path(stops), whole: () => pic.clientWidth, seconds: p.spin ? TURN : 0, still: plain, tell, onfirst: () => { hold.classList.add('live'); setTimeout(() => { if (look === mine) painter.near(); }, 400); } });
  mine.stop = 0; tell(0); told.textContent = `${matchMedia('(pointer: coarse)').matches ? 'Swipe' : 'Drag'} to look closer`;
  flat?.start().catch((e) => console.warn('Still picture only:', e.message));
  look = mine; close = () => { flat?.stop(); };
  hold.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button) return; hold.setPointerCapture(e.pointerId); mine.grab(e); });
  hold.addEventListener('pointermove', (e) => { if (!mine.grip) return; if (!e.buttons) { mine.drop(e); return; } mine.drag(e); if (mine.grip.far > 6 && !hinted) used(); });
  for (const n of ['pointerup', 'pointercancel']) hold.addEventListener(n, (e) => { if (mine.drop(e)) used(); });
  hold.addEventListener('keydown', (e) => { const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!way || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault(); if (!e.repeat) { used(); mine.step(way); } });
  let rolled = -1e3, went = 0;
  hold.addEventListener('wheel', (e) => { // a sideways trackpad swipe: one swipe, one stop, and the browser does not go back a page
    if (mine.grip || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); if (e.timeStamp - rolled > 150) went = 0; rolled = e.timeStamp;
    const was = went; went += e.deltaX; if (Math.abs(was) < 20 && Math.abs(went) >= 20) { used(); mine.step(Math.sign(went)); }
  }, { passive: false });

  const said = el('p.said', { role: 'status' }), sizes = el('div.sizes', { role: 'radiogroup', 'aria-label': 'Size' }, ...Object.keys(SIZES).map((n) => el('label', {}, el('input', { type: 'radio', name: 'size', value: n, 'aria-label': `Size ${n}` }), el('span', {}, n))));
  sizes.onchange = () => { said.textContent = ''; };
  const add = el('button.add', { onclick: () => {
    const size = $(':checked', sizes)?.value;
    if (!size) { said.textContent = 'Choose a size first'; $('input', sizes).focus(); return; }
    bag = [...bag, { id, size }]; tally(); said.replaceChildren(`Size ${size} added. `, el('a', { href: '#bag' }, 'See bag'));
  } }, 'Add to bag');
  const chart = el('table', {}, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Inches'), ...Object.keys(SIZES).map((n) => el('th', { scope: 'col' }, n)))), el('tbody', {}, ...Object.entries(p.chart).map(([name, list]) => el('tr', {}, el('th', { scope: 'row' }, name), ...Object.values(SIZES).map((letter) => list[letter]).map((n) => el('td', {}, (n + 1e-6).toFixed(1)))))));
  return [el('article.one', {},
    el('div.look', {}, hold, marks, told, el('p.unseen', { id: 'about' }, alt)),
    el('div.words', {},
      el('div.buy', {}, el('h1', {}, p.name), el('p.price', {}, `${money(PRICES[id])} `, el('span.quiet', {}, 'Shipping included')), el('p.pick', {}, 'Select size', p.small ? el('span.quiet', {}, 'Runs small') : ''), sizes, add, said),
      el('section.cloth', { 'aria-label': 'The cloth' },
        el('p.weight', {}, el('span', {}, String(p.gsm), el('small', {}, 'gsm')), el('small.oz', {}, `${p.oz} oz`)),
        el('ul.lines', {}, ...p.lines.map((l) => el('li', {}, l))), p.verse ? fold('verse', ...p.verse) : '',
        fold('', 'Size chart', chart, el('p.note', {}, `${Object.entries(SIZES).map(([n, letter]) => `${n} = ${letter}`).join(', ')}. Garment laid flat, chest armpit to armpit. Can vary 0.4 to 1.2 inches.`)),
        fold('', 'Details and care', el('p', {}, p.more)), fold('', 'Shipping', el('p', {}, `${DELIVERY[id]}.`)))))];
}
function basket() {
  const total = bag.reduce((n, b) => n + PRICES[b.id], 0);
  return [el('section.basket', {}, el('h1', {}, 'Bag'), ...(bag.length ? [
    el('ul', {}, ...bag.map((b, i) => el('li', {}, el('img', { src: b.id === 'hoodie' ? 'img/hoodie.webp' : `img/${b.id}-${PIECES[b.id].first}.webp`, alt: '' }),
      el('div', {}, el('a', { href: `#${b.id}` }, PIECES[b.id].name), el('p.quiet', {}, `Size ${b.size}`), el('button', { 'aria-label': `Remove ${PIECES[b.id].name}, size ${b.size}`, onclick: () => { bag = bag.filter((_, n) => n !== i); tally(); page(); main.focus(); } }, 'Remove')), el('p', {}, money(PRICES[b.id]))))),
    el('p.total', {}, el('span', {}, 'Total, shipping included'), el('span', {}, money(total))), el('button.add', { 'aria-disabled': 'true' }, 'Checkout'), el('p.note', {}, 'Design preview: checkout is off and nothing can be bought.')] : [el('p.said', {}, 'Your bag is empty. ', el('a', { href: '#' }, 'See the pieces'))]))];
}
const tally = () => { count.textContent = bag.length; };

/* ---------- moving between them ---------- */
let first = true, place = 0, was = '';
function page() {
  const id = location.hash.slice(1), known = Object.hasOwn(PIECES, id);
  if (!was) place = first ? 0 : scrollY;
  close(); close = () => {}; look = null; angle = 0;
  main.replaceChildren(...(known ? piece(id) : id === 'bag' ? basket() : home()));
  was = known || id === 'bag' ? id : ''; $('.back').hidden = !was; document.title = known ? `${PIECES[id].name}. ${TITLE}` : id === 'bag' ? `Bag. ${TITLE}` : TITLE;
  scrollTo(0, was ? 0 : place); if (!first) main.focus({ preventScroll: true }); first = false;
}
addEventListener('hashchange', page); calm.addEventListener('change', page);
addEventListener('mode', () => { if (look) look.last = ''; }); // the edge of a white garment follows the page
history.scrollRestoration = 'manual';

pause.onclick = () => { paused = !paused; document.body.classList.toggle('paused', paused); pause.textContent = paused ? 'Play' : 'Pause'; };
const dark = () => document.documentElement.dataset.mode === 'dark', nameMode = () => { modeButton.textContent = dark() ? 'Light' : 'Dark'; modeButton.setAttribute('aria-label', `Switch to ${dark() ? 'light' : 'dark'} mode`); };
modeButton.onclick = () => switchMode(); addEventListener('mode', nameMode); nameMode();
page();

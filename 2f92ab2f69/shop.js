// LQC launch shop, design preview: a grid of garments, one page a piece, a bag that lives only in this tab. Checkout is off.
import { PIECES } from './pieces.js';
import { PRICES, DELIVERY } from './prices.js';
import { hoodie } from './spin.js';

const TURN = 24, REST = 4000, NEXT = { jacket: 'Black canvas jacket with a brown crescent panel', cardi: 'Pink button cardigan with a curved front', peplum: 'Cream ribbed top with a slanted ruffle hem' }, TITLE = document.title; // seconds for a full turn; how long the hoodie holds still after a touch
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
let draw = null, angle = 0, aim = null, held = 0, last = 0;
hoodie(canvas).then((d) => { draw = d; }).catch((e) => console.warn('Still picture only:', e.message));
const near = (to) => angle + ((to - angle + 540) % 360) - 180; // the short way round
requestAnimationFrame(function tick(now) {
  const dt = Math.min(now - last, 50) / 1000; last = now; requestAnimationFrame(tick);
  if (!draw || !canvas.isConnected) return;
  if (aim !== null) { angle += (aim - angle) * (calm.matches ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(aim - angle) < .1) { angle = aim; aim = null; held = now + REST; } } else if (!paused && !calm.matches && now > held) angle += dt * 360 / TURN;
  canvas.parentNode.classList.toggle('live', draw(angle));
});

/* ---------- pictures ---------- */
const still = (id, side, set = {}) => el('img', { src: `img/${id}-${side}.webp`, width: 1000, height: 1250, alt: '', ...set });
function picture(id, big) {
  const p = PIECES[id];
  if (p.spin) { const pic = el('div.pic.spin', { 'data-id': id }, el('img', { src: 'img/hoodie.webp', width: 1200, height: 1200, alt: '' }), canvas); return pic; }
  const other = p.first === 'front' ? 'back' : 'front', on = still(id, p.first), off = still(id, other, big ? {} : { loading: 'lazy' }); on.className = 'on'; off.className = 'off';
  return el('div.pic.turnable', { 'data-id': id }, on, off);
}

/* ---------- pages ---------- */
function home() {
  const tiles = Object.entries(PIECES).map(([id, p]) => el('a.g', { href: `#${id}` }, picture(id), el('h2', {}, p.name), el('p', {}, money(PRICES[id])), el('p.quiet', {}, `${p.gsm} gsm ${p.fabric.startsWith('100%') ? 'cotton' : 'cloth'}`)));
  const later = Object.entries(NEXT).map(([n, alt]) => el('img', { src: `img/next/${n}.webp`, width: 720, height: 900, loading: 'lazy', alt }));
  return [el('h1.unseen', {}, 'LQC shop, design preview'), el('p.ship.quiet', {}, 'All prices include shipping'), el('div.room', {}, ...tiles), el('section.next', { 'aria-label': 'Next drop' }, el('h2', {}, 'Next drop'), el('p.quiet', {}, 'Not for sale yet'), el('div', {}, ...later))];
}
function piece(id) {
  const p = PIECES[id], pic = picture(id, true), hold = el('div.hold', { role: 'img' }, pic), told = el('p.told.quiet', { 'aria-hidden': 'true' }), views = p.spin ? p.views : [['Front', 'front'], ['Back', 'back']];
  let at = p.spin ? 0 : views.findIndex((v) => v[1] === p.first);
  const marks = el('div.marks', { role: 'group', 'aria-label': 'Views' }, ...views.map(([name], i) => el('button', { 'aria-label': name, onclick: () => show(i) })));
  const mark = (i) => { [...marks.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); };
  function show(i) {
    at = (i + views.length) % views.length; mark(at); told.textContent = views[at][0];
    if (p.spin) { aim = near(views[at][1]); return; }
    for (const img of pic.children) { const seen = img.src.includes(`-${views[at][1]}.`); img.classList.toggle('on', seen); img.classList.toggle('off', !seen); }
    hold.setAttribute('aria-label', p.alt[views[at][1]]);
  }
  if (p.spin) { hold.setAttribute('aria-label', p.alt); mark(-1); told.textContent = `${matchMedia('(pointer: coarse)').matches ? 'Swipe' : 'Drag'} to turn`; angle = 0; aim = null; held = last + 1500; } else show(at);
  let x = null, from = 0;
  hold.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button) return; x = e.clientX; from = angle; hold.setPointerCapture(e.pointerId); if (p.spin) { aim = null; held = Infinity; } });
  hold.addEventListener('pointermove', (e) => { if (x === null || !p.spin) return; angle = from + (e.clientX - x) / hold.clientWidth * 270; if (Math.abs(e.clientX - x) > 6) mark(-1); });
  const drop = (e) => { if (x === null) return; const far = e.clientX - x; x = null; if (p.spin) held = last + REST; else if (e.type === 'pointerup' && Math.abs(far) > 30) show(at + 1); };
  hold.addEventListener('pointerup', drop); hold.addEventListener('pointercancel', drop);

  const said = el('p.said', { role: 'status' }), sizes = el('div.sizes', { role: 'radiogroup', 'aria-label': 'Size' }, ...p.sizes.map((s) => el('label', {}, el('input', { type: 'radio', name: 'size', value: s }), s)));
  sizes.onchange = () => { said.textContent = ''; };
  const add = el('button.add', { onclick: () => {
    const size = $(':checked', sizes)?.value;
    if (!size) { said.textContent = 'Choose a size first'; $('input', sizes).focus(); return; }
    bag = [...bag, { id, size }]; tally(); said.replaceChildren(`Size ${size} added. `, el('a', { href: '#bag' }, 'See bag'));
  } }, 'Add to bag');
  const rows = [['Fabric', p.fabric], ['Weight', `${p.gsm} gsm (${p.oz} oz)`], ['Wash', p.wash], ['Fit', p.fit], ['Cut', p.cut], ['Color', p.color], ['Print', p.print], ['Verse', p.verse], ['Care', p.care], ['Delivery', DELIVERY[id]]].filter(([, v]) => v);
  const chart = el('table', {}, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Inches'), ...p.sizes.map((s) => el('th', { scope: 'col' }, s)))), el('tbody', {}, ...Object.entries(p.chart).map(([name, list]) => el('tr', {}, el('th', { scope: 'row' }, name), ...list.map((n) => el('td', {}, (n + 1e-6).toFixed(1)))))));
  return [el('article.one', {},
    el('div.look', {}, hold, marks, told),
    el('div.words', {},
      el('div.buy', {}, el('h1', {}, p.name), el('p.price', {}, `${money(PRICES[id])} `, el('span.quiet', {}, 'Shipping included')), sizes, add, said),
      el('section.cloth', { 'aria-label': 'The cloth' },
        el('p.weight', {}, el('span', {}, String(p.gsm), el('small', {}, 'gsm')), el('small.oz', {}, `${p.oz} oz`)),
        el('p.feel', {}, `${p.fabric}. ${p.feel}`), el('p.what', {}, 'Gsm is grams per square meter. A higher number means heavier cloth. Oz is per square yard.'),
        el('h2', {}, 'Details'), el('dl', {}, ...rows.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))),
        el('h2', {}, 'Size chart'), chart, el('p.note', {}, 'The garment laid flat, chest from armpit to armpit. Can vary by about 0.4 to 1.2 inches.'))))];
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
  main.replaceChildren(...(known ? piece(id) : id === 'bag' ? basket() : home()));
  was = known || id === 'bag' ? id : ''; $('.back').hidden = !was; document.title = known ? `${PIECES[id].name}. ${TITLE}` : id === 'bag' ? `Bag. ${TITLE}` : TITLE;
  scrollTo(0, was ? 0 : place); if (!first) main.focus({ preventScroll: true }); first = false;
}
addEventListener('hashchange', page);
history.scrollRestoration = 'manual';

pause.onclick = () => { paused = !paused; document.body.classList.toggle('paused', paused); pause.textContent = paused ? 'Play' : 'Pause'; };
const dark = () => document.documentElement.dataset.mode === 'dark', nameMode = () => { modeButton.textContent = dark() ? 'Light' : 'Dark'; modeButton.setAttribute('aria-label', `Switch to ${dark() ? 'light' : 'dark'} mode`); };
modeButton.onclick = () => switchMode(); addEventListener('mode', nameMode); nameMode();
page();

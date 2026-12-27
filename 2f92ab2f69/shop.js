// LQC launch shop, design preview: a grid of garments, one page a piece, a bag that lives only in this tab. Checkout is off.
import { PIECES } from './pieces.js';
import { PRICES, DAYS, DELIVERY, ORIGIN, FREE_LINE, bill, money } from './prices.js';
import { LINKS, CHECKOUT, WAITLIST } from './links.js';
import { SIZES } from './sizes.js';
import { Spin } from './spin.js';
import { GARMENTS } from './garments.js';
import { PACE } from './turn.js';
import { Flat } from './flat.js';
import { Path } from './path.js';
import { Look, short } from './look.js';
import * as Bag from './bag.js';
import { fit } from './fit.js';
import { notes } from './notes.js';
import { boxOf, fly, swap, appear, toBag, unfold } from './flow.js';

const TITLE = document.title;
const $ = (q, from = document) => from.querySelector(q), main = $('main'), pause = $('.pause'), modeButton = $('.mode'), count = $('.bag span');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** One element: el('p.price', { ... }, children). Text is always set as text, never as HTML. */
const el = (what, set = {}, ...kids) => {
  const [tag, ...names] = what.split('.'), e = document.createElement(tag); if (names.length) e.className = names.join(' ');
  for (const [k, v] of Object.entries(set)) if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v);
  e.append(...kids.filter((k) => k !== null)); return e;
};
let paused = false;
const SAME_PLACE = 24; // css pixels between two taps of a double tap
const DOUBLE_TAP = 300; // ms: a second tap this soon belongs to the one that opened the piece
const FULL = 'The bag holds 5 of a size and 10 pieces in all';

/* ---------- the models: one drawing engine; the still pictures stay wherever it cannot draw ---------- */
let ease = 1, late = 0, judge = 0, good = 0, again = 0; // a device that cannot keep up draws fewer dots while the garments turn; standing still they are always sharp
let spin = null, look = null, angles = {}, tiles = [], last = 0, close = () => {}; // look: the opened piece, if there is one
const without = (e) => { spin = null; console.warn('Still pictures only:', e.message); };
try { spin = new Spin(() => { without(Error('the picture was taken away')); page(); }); } catch (e) { without(e); }
const main3d = (id) => PIECES[id].first === 'back' ? 180 : 0; // the side with the main print
requestAnimationFrame(function tick(now) {
  const dt = Math.min(now - last, 50); last = now; requestAnimationFrame(tick);
  if (tiles.some((t) => t.seen && !t.ready && !t.failed)) judge = now + 1500; // slow while something loads says nothing about the device
  if (now > judge) { late = dt > 24 ? late + 1 : Math.max(0, late - .25); good = dt > 24 ? 0 : good + 1; }
  if (late > 5 && ease > .5) { ease *= .75; late = 0; good = 0; } else if (good > 180 && ease < 1 && again < 3) { ease = Math.min(1, ease / .75); good = 0; again += 1; } // back up when it was only a busy moment, but no endless up and down
  if (look) look.tick(dt / 1000, now, paused); else if (tiles.length && spin) turnAll(dt / 1000);
});

/** A garment on the front page: turns slowly for as long as it is on the screen. */
class Tile {
  seen = false; ready = false; sharp = 0;
  constructor(id, pic) { Object.assign(this, { id, pic, canvas: el('canvas', { 'aria-hidden': 'true' }) }); this.ctx = this.canvas.getContext('2d'); pic.append(this.canvas); }
  async load() { try { await spin?.load(this.id); this.pic.classList.add('melt'); this.ready = !!spin; } catch (e) { this.failed = true; console.warn('Still picture only:', e.message); } }
}
/** All the garments on the screen, drawn on one sheet and then each put in its place. */
function turnAll(dt) {
  const on = tiles.filter((t) => t.ready && t.seen && spin?.has(t.id)), wide = Math.max(0, ...on.map((t) => t.canvas.clientWidth)); if (!wide || (paused && on.every((t) => t.sharp === wide))) return;
  if (!paused) for (const t of on) angles[t.id] = ((angles[t.id] ?? 0) + dt * PACE) % 360;
  const dots = Math.min(3, devicePixelRatio || 1), k = paused ? dots + 1 : Math.max(1, (dots + 1) * ease); // drawn larger than shown, for smooth edges
  const side = Math.min(1365, Math.round(wide * k)), show = paused ? Math.round(wide * dots) : side, at = spin.sheet(on.map((t) => [t.id, (angles[t.id] ?? 0) + main3d(t.id)]), side); // 1365: three beside each other fit every phone; while they turn the page itself shrinks them, which costs less
  on.forEach((t, i) => {
    if (t.canvas.width !== show) { t.canvas.width = show; t.canvas.height = show; } else t.ctx.clearRect(0, 0, show, show);
    t.ctx.imageSmoothingQuality = 'high'; t.ctx.drawImage(spin.canvas, ...at[i], side, side, 0, 0, show, show); t.sharp = paused ? wide : 0; t.pic.classList.add('live');
  });
}
/** Models load a little before their piece comes on the screen, and turn only while it is on it. */
function watch(list) {
  if (!spin || calm.matches) return () => {};
  let line = Promise.resolve(); // one after the other, and no more once the page is left: a piece that is opened gets the connection
  const find = (e) => list.find((t) => t.pic === e.target);
  const soon = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { soon.unobserve(e.target); const t = find(e); line = line.then(() => tiles.includes(t) && t.load()); } }, { rootMargin: '300px 0px' });
  const now = new IntersectionObserver((es) => { for (const e of es) find(e).seen = e.isIntersecting; });
  for (const t of list) { soon.observe(t.pic); now.observe(t.pic); } return () => { soon.disconnect(); now.disconnect(); };
}

/* ---------- pictures ---------- */
const stills = {}, still = (id, side, set = {}) => stills[id + side] ??= el('img', { src: `img/${id}-${side}.webp`, width: 1000, height: 1250, alt: '', ...set }); // the same picture goes along from page to page, so it is never blank in between
function picture(id) {
  const p = PIECES[id];
  const other = p.first === 'front' ? 'back' : 'front', on = still(id, p.first), off = still(id, other, { loading: 'lazy' }); on.className = 'on'; off.className = 'off';
  return el(`div.pic.turnable${p.white ? '.white' : ''}`, { 'data-id': id }, on, off);
}

/** A line that opens on a tap. */
const fold = (name, title, ...inside) => {
  const d = el(`details${name && `.${name}`}`, {}, el('summary', { onclick: (e) => { if (calm.matches) return; e.preventDefault(); unfold(d, [...d.parentElement.children], [$('header'), $('.look'), $('.words'), $('footer')]); } }, title), el('div', {}, ...inside)); return d;
};

/* ---------- pages ---------- */
function home() {
  const links = Object.entries(PIECES).map(([id, p]) => el('a.g', { href: `#${id}` }, picture(id), el('h2', {}, p.name), el('p', {}, money(PRICES[id] * 100)), el('p.quiet', {}, p.cloth)));
  if (spin && !calm.matches) tiles = links.map((a) => new Tile($('.pic', a).dataset.id, $('.pic', a))); close = watch(tiles);
  return [el('h1.unseen', {}, 'LQC shop, design preview'), FREE_LINE ? el('p.free', {}, FREE_LINE) : '', el('div.room', {}, ...links)];
}
function piece(id, arrived, back) { // back: the piece and size of a "Buy now" that was canceled at Stripe
  const p = PIECES[id], pic = picture(id), alt = `${p.alt.front}. ${p.alt.back}.`, plain = calm.matches, model = !!spin && (!plain || !!p.calm); // with less motion the tees keep their still pictures
  const hold = el('div.hold', { tabindex: '0', role: 'slider', 'aria-label': `Look closer: ${p.name}`, 'aria-describedby': 'about', 'aria-valuemin': '0' }, pic), told = el('p.told.quiet', { 'aria-hidden': 'true' });
  if (GARMENTS[id].tall) hold.style.setProperty('--tall', GARMENTS[id].tall); // room for its whole turn
  const deep = (s) => { const a = (s.turn > 90 && s.turn < 270 ? s.turn - 180 : s.turn) * Math.PI / 180; return s.w ? { ...s, x: s.x - Math.sin(a) * GARMENTS[id].deep } : s; }; // on the model a print moves aside a little as it turns
  const stops = plain ? (p.calm ?? p.stops.filter((s) => !s.w)) : p.stops; hold.setAttribute('aria-valuemax', stops.length - 1);
  const painter = { fresh: false, near() { if (!plain) spin?.near(id, () => { painter.fresh = true; }); }, paint: (cam, at, view) => !!spin?.draw(id, at + main3d(id), { ...view, k: Math.max(1, (view.k + 1) * (view.loose ? ease : 1)) }, cam) };
  /** The photos under the same camera: until the 3D is here, when there is none, and with less motion. */
  const photos = () => { const near = el('canvas.near', { 'aria-hidden': 'true' }), flat = new Flat(near, id, [[p.first, 0], ...Object.entries(p.sides ?? {}), [p.first === 'front' ? 'back' : 'front', 180]], plain ? {} : p.near ?? {}, p.white); hold.append(near); mine.painter = flat; mine.path = new Path(stops.map((s) => ({ ...s, ...s.photo }))); close = () => { flat.stop(); }; flat.start().catch((e) => console.warn('Still picture only:', e.message)); return { near, flat }; };
  let hinted = false; const hint = `${matchMedia('(pointer: coarse)').matches ? 'Swipe' : 'Drag'} to look closer`, say = () => { told.textContent = hinted && !mine.loose ? stops[mine.stop].name : hint; }, used = () => { hinted = true; say(); };
  const marks = el('div.marks', { role: 'group', 'aria-label': 'Views' }, ...stops.map(({ name }, i) => el('button', { 'aria-label': name, onclick: () => { used(); mine.goTo(i); } })));
  const arrow = (way, name) => el('button.arrow', { 'aria-label': name, onclick: () => { used(); mine.step(way); } }, way > 0 ? '\u203a' : '\u2039'), row = el('div.row', {}, arrow(-1, 'Previous view'), marks, arrow(1, 'Next view'));
  const tell = (i) => { hold.setAttribute('aria-valuenow', i); hold.setAttribute('aria-valuetext', `${stops[i].name}, ${i + 1} of ${stops.length}`); [...marks.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); say(); };
  const mine = new Look({ id, hold, painter, path: new Path(stops), whole: () => pic.clientWidth, still: plain, tell, onfirst: () => { hold.classList.add('live'); setTimeout(() => { if (look === mine) mine.painter.near(); }, 900); } });
  mine.stop = 0; tell(0);
  /** The 3D takes over in the same view; the photo, if there was one, melts away over it. */
  const solid = (photo) => { spin.canvas.className = 'near'; hold.prepend(spin.canvas); mine.painter = painter; mine.path = new Path(stops.map(deep)); painter.fresh = true; mine.enter(arrived); if (photo) { mine.draw(); mine.painter.near(); photo.near.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished.catch(() => {}).then(() => { photo.near.remove(); photo.flat.stop(); }); } };
  if (model && spin.has(id)) solid(); else { const photo = photos(); if (model) spin.load(id).then(() => { mine.incoming = () => { if (look === mine && spin?.has(id)) solid(photo); }; }).catch((e) => console.warn('No model:', e.message)); }
  look = mine; const eye = new IntersectionObserver(([e]) => { mine.away = !e.isIntersecting; }); eye.observe(hold); const shut = close; close = () => { eye.disconnect(); shut(); };
  hold.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button || hold.classList.contains('flying') || e.timeStamp - born < DOUBLE_TAP) return; hold.setPointerCapture(e.pointerId); mine.grab(e); });
  let early = null; // a swipe or a tap while the piece still flies in: remembered, and carried out when it lands. The flying piece itself lets every touch through, so they arrive at the page under it
  const born = performance.now(), here = (e) => (e.target.matches('.one, .look')) && e.clientX < $('.look').getBoundingClientRect().right && e.clientY < row.getBoundingClientRect().top;
  const soon = { onpointerdown: (e) => { early = e.isPrimary && !e.button && hold.classList.contains('flying') && here(e) ? e : null; }, onpointercancel: () => { early = null; }, onpointerup: (e) => {
    const from = early, x = e.clientX - from?.clientX, y = e.clientY - from?.clientY; early = null; if (from?.pointerId !== e.pointerId) return;
    const tap = Math.hypot(x, y) < 6 && e.timeStamp - from.timeStamp < 400 && from.timeStamp - born > DOUBLE_TAP; if (!tap && (Math.abs(x) < 20 || Math.abs(x) < Math.abs(y))) return;
    const glide = hold.getAnimations().find((a) => a.id === 'glide'); Promise.resolve(glide?.finished).then(() => { if (look === mine && !mine.grip) { used(); mine.step(tap || x < 0 ? 1 : -1); } }).catch(() => {});
  } };
  hold.addEventListener('pointermove', (e) => { if (!mine.grip) return; if (!e.buttons) { mine.drop(e); return; } mine.drag(e); if (mine.grip.far > 6 && !hinted) used(); });
  for (const n of ['pointerup', 'pointercancel']) hold.addEventListener(n, (e) => { if (mine.drop(e)) used(); });
  hold.addEventListener('keydown', (e) => { const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!way || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault(); if (!e.repeat) { used(); mine.step(way); } });
  let rolled = -1e3, went = 0;
  soon.onwheel = (e) => { // a sideways trackpad swipe: one swipe, one stop, and the browser does not go back a page
    if (!hold.contains(e.target) && !(hold.classList.contains('flying') && here(e))) return;
    if (mine.grip || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); if (e.timeStamp - rolled > 150) went = 0; rolled = e.timeStamp;
    const was = went; went += e.deltaX; if (Math.abs(was) < 20 && Math.abs(went) >= 20) { used(); mine.step(Math.sign(went)); }
  };

  const said = el('p.said', { role: 'status' }), sizes = el('div.sizes', { role: 'radiogroup', 'aria-label': 'Size' }, ...Object.keys(SIZES).map((n) => el('label', {}, el('input', { type: 'radio', name: 'size', value: n, 'aria-label': `Size ${n}` }), el('span', {}, n))));
  sizes.onchange = () => { said.textContent = ''; };
  const noSize = () => { said.textContent = 'Choose a size first'; $('input', sizes).focus(); }, kept = back?.size ?? Bag.tried(id); // back from Stripe: the size is still chosen
  if (kept) $(`[value="${kept}"]`, sizes).checked = true; if (back) said.textContent = 'Checkout canceled. Nothing was charged.';
  const add = el('button.add', { onclick: () => {
    const size = $(':checked', sizes)?.value;
    if (!size) { noSize(); return; }
    if (!Bag.add(id, size)) { said.textContent = FULL; return; }
    if (!plain) give(); tally(); said.replaceChildren(`Size ${size} added. `, el('a', { href: '#bag' }, 'See bag'));
  } }, 'Add to bag');
  /** This one piece straight to Stripe's page. The bag is neither sent nor changed. */
  const buy = el('button.now', { onclick: async () => {
    if (buy.hasAttribute('aria-disabled')) return;
    const size = $(':checked', sizes)?.value;
    if (!size) { noSize(); return; }
    if (!CHECKOUT) { said.replaceChildren(...offSale()); return; }
    const lock = (on) => { sizes.inert = add.inert = on; if (on) buy.setAttribute('aria-disabled', 'true'); else buy.removeAttribute('aria-disabled'); };
    lock(true); said.textContent = Bag.count() ? 'Opening checkout for this piece only' : 'Opening checkout';
    const problem = await Bag.checkout({ id, size, qty: 1 }, () => look !== mine); if (problem) { lock(false); said.textContent = problem; }
  } }, 'Buy now');
  /** The piece goes softly to the bag: as it stands there now, or, close to a print, as its whole picture. */
  const give = () => {
    const r = hold.getBoundingClientRect(), side = pic.clientWidth; if (r.bottom < 0 || !hold.classList.contains('live')) return;
    if (mine.box().frame) { const high = Math.min(side * 1.25, r.height) * .8; toBag(still(id, p.first).cloneNode(), { x: r.x + (r.width - high * .8) / 2, y: r.y + (r.height - high) / 2, width: high * .8, height: high }, $('.bag')); return; }
    mine.last = ''; mine.draw(); const now = $('.near', hold), copy = el('canvas', { width: now.width, height: now.height }); copy.getContext('2d').drawImage(now, 0, 0); toBag(copy, r, $('.bag')); // copied in the same moment it is drawn
  };
  const help = fit(p, el);
  return [el('article.one', soon,
    el('div.look', {}, hold, row, told, el('p.unseen', { id: 'about' }, alt)),
    el('div.words', {},
      el('div.buy', {}, el('h1', {}, p.name), el('p.price', {}, money(PRICES[id] * 100)), el('div.pick', {}, el('span', {}, 'Select size'), p.small ? el('span.quiet', {}, 'Runs small') : null, help.button), sizes, said, add, buy, el('p.when', {}, `Usually arrives in ${DAYS[id]} days`), ...notes(el), help.sheet),
      el('section.cloth', { 'aria-label': 'The cloth' },
        el('p.weight', {}, el('span', {}, String(p.gsm), el('small', {}, 'gsm')), el('small.oz', {}, `${p.oz} oz`)),
        el('ul.lines', {}, ...[...p.lines, ORIGIN[id]].filter(Boolean).map((l) => el('li', {}, l))), p.verse ? fold('verse', ...p.verse) : '',
        fold('', 'Details and care', el('p', {}, p.more)), fold('', 'Shipping', el('p', {}, DELIVERY[id]), LINKS.Shipping ? el('p', {}, el('a.link', { href: LINKS.Shipping }, 'Shipping page')) : ''))))];
}
const offSale = () => [`${CHECKOUT ? '' : 'Design preview. '}Not on sale yet. `, el('a', { href: WAITLIST }, 'Join the waitlist')];
function basket(canceled) {
  const sum = (list) => bill(list.reduce((n, b) => n + PRICES[b.id] * b.qty, 0) * 100), bag = Bag.read(), { shipping, total, missing } = sum(bag), said = el('p.said', { role: 'status' }, canceled && bag.length ? 'Checkout canceled. Nothing was charged and your bag is still here.' : '');
  const pay = el('button.add', { onclick: async () => {
    if (pay.hasAttribute('aria-disabled')) return;
    pay.setAttribute('aria-disabled', 'true'); said.textContent = 'Opening checkout';
    const problem = await Bag.checkout(); if (problem) { pay.removeAttribute('aria-disabled'); said.textContent = problem; }
  } }, 'Checkout');
  const wait = () => [el('p.said', {}, ...offSale())], end = el('div', {}, ...(CHECKOUT ? [] : wait()));
  if (CHECKOUT) Bag.open().then((on) => end.replaceChildren(...(on ? [...notes(el), pay, el('p.note', {}, 'Test checkout: no real money is taken.')] : wait())));
  /** Changes a line and draws the bag again in the same place; the same button keeps the focus. */
  const change = (how, key) => { how(); tally(); const at = [...main.querySelectorAll('.basket li')].findIndex((e) => e.contains(document.activeElement)), find = (k) => $(`[data-key="${k}"]:not(:disabled)`, main);
    main.replaceChildren(...basket()); const now = Bag.read(), left = [...main.querySelectorAll('[data-key$="-remove"]')], b = now.find((l) => key.startsWith(`${l.id}-${l.size}-`));
    (find(key) ?? find(key.replace(/-more$/, '-less')) ?? left[Math.min(Math.max(at, 0), left.length - 1)] ?? $('.basket a', main)).focus({ preventScroll: true }); // the line is gone: on to the next one
    news.textContent = `${b ? `${PIECES[b.id].name}, size ${b.size}, quantity ${b.qty}` : 'Removed'}. ${now.length ? `Total ${money(sum(now).total)}, ${sum(now).missing ? `${money(sum(now).missing)} more for free shipping` : 'free shipping'}` : 'Your bag is empty'}`; };
  const row = (b) => {
    const of = `${PIECES[b.id].name}, size ${b.size}`, key = `${b.id}-${b.size}`, button = (name, does, how, sign, off) => el('button', { 'data-key': `${key}-${does}`, 'aria-label': `${name} ${of}`, disabled: off, onclick: () => change(() => how(b.id, b.size), `${key}-${does}`) }, sign);
    const size = el('select', { 'data-key': `${key}-size`, 'aria-label': `Size of ${PIECES[b.id].name}, now ${b.size}`, onchange: () => { const to = size.value; if (Bag.resize(b.id, b.size, to)) change(() => {}, `${b.id}-${to}-${matchMedia('(pointer: coarse)').matches ? 'line' : 'size'}`); /* on a phone the focus on a size list opens it */ else { size.value = b.size; said.textContent = FULL; } } }, ...Object.keys(SIZES).map((n) => el('option', { value: n }, n))); size.value = b.size;
    return el('li', { tabindex: '-1', 'data-key': `${key}-line` }, el('img', { 'data-id': b.id, src: `img/${b.id}-${PIECES[b.id].first}.webp`, width: 72, height: 90, decoding: 'sync', alt: '' }),
      el('div', {}, el('a', { href: `#${b.id}` }, PIECES[b.id].name), el('label.quiet.resize', {}, 'Size ', size), el('p.quiet.when', {}, `Usually ${DAYS[b.id]} days`),
        el('div.steps', { role: 'group', 'aria-label': `Quantity of ${of}` }, button('One less', 'less', Bag.less, '\u2212', false), el('span', {}, String(b.qty)), button('One more', 'more', Bag.add, '+', !Bag.fits(b.id, b.size))), button('Remove', 'remove', Bag.remove, 'Remove', false)),
      el('p', {}, money(PRICES[b.id] * b.qty * 100)));
  };
  return [el('section.basket', {}, el('h1', {}, 'Bag'), ...(bag.length ? [el('ul', {}, ...bag.map(row)), el('p.sum', {}, el('span', {}, shipping ? 'Shipping' : 'Free shipping'), el('span', {}, money(shipping))), missing ? el('p.quiet', {}, `${money(missing)} more for free shipping`) : null, el('p.total', {}, el('span', {}, 'Total'), el('span', {}, money(total))),
    new Set(bag.map((b) => DAYS[b.id])).size > 1 ? el('p.note', {}, 'Your order may arrive in two parcels.') : '', said, end] : [el('p.said', {}, 'Your bag is empty. ', el('a', { href: '#' }, 'See the pieces'))]))];
}
function thanks() {
  Bag.paid(); tally();
  return [el('section.basket.done', {}, el('h1', {}, 'Thank you'), el('p.said', {}, 'If your payment went through, your order is in. ', el('a', { href: '#' }, 'See the pieces')), el('p.note', {}, 'Test checkout: no real money was taken.'))];
}
/** The second half of a double tap on a link must not press what the new page shows at the same place. */
let opened = null;
addEventListener('click', (e) => {
  if (!e.detail) return; // from the keyboard
  if (opened && e.timeStamp - opened.timeStamp < DOUBLE_TAP && Math.hypot(e.clientX - opened.clientX, e.clientY - opened.clientY) < SAME_PLACE) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  opened = e.target.closest('a[href^="#"]') ? e : null;
}, true);
const tally = () => { count.textContent = Bag.count(); };
const news = el('p.unseen', { role: 'status' }); document.body.append(news); // read aloud after a change in the bag
const VIEWS = { bag: () => basket(false), ...(CHECKOUT ? { canceled: () => basket(true), thanks } : {}) };

/* ---------- moving between them ---------- */
let first = true, place = 0, was = '', slid = false; // slid: the browser itself already moved the page, as with a swipe from the edge
/** Where the garment `id` is right now, on whichever page is showing, also in the middle of a flight. */
const whereabouts = (id) => { if (look?.id === id) return look.box(); const pic = tiles.find((t) => t.id === id)?.pic ?? $(`main [data-id="${id}"]`); return pic ? boxOf(pic) : null; };
function page() {
  const back = CHECKOUT && location.hash === '#canceled' ? Bag.backedOut() : null; if (back) history.replaceState(history.state, '', `#${back.id}`); // a canceled "Buy now" goes back to its piece, not to the bag
  const id = location.hash.slice(1), known = Object.hasOwn(PIECES, id), view = Object.hasOwn(VIEWS, id), plain = first || slid || calm.matches, flier = known ? id : Object.hasOwn(PIECES, was) ? was : null, from = !plain && flier ? whereabouts(flier) : null;
  news.textContent = ''; const tall = scrollY; if (!was) place = first ? 0 : scrollY;
  if (spin?.canvas.isConnected && !view) spin.canvas.remove(); // the next page draws on it
  if (look?.turning) angles[look.id] = (look.turned % 360 + 360) % 360;
  if (known && was === 'bag') angles[id] = 0; // it comes out of its small picture there
  const old = plain ? null : swap(main); close(); close = () => {}; look = null; const gone = tiles; tiles = [];
  main.replaceChildren(...(known ? piece(id, !!from && !!spin?.has(id), back) : view ? VIEWS[id]() : home()));
  was = known || view ? id : ''; $('.back').hidden = !was; document.title = known ? `${PIECES[id].name}. ${TITLE}` : view ? `${id === 'thanks' ? 'Thank you' : 'Bag'}. ${TITLE}` : TITLE;
  scrollTo(0, was ? 0 : place); if (!first) ((!was && flier && $(`main a.g[href="#${flier}"]`)) || main).focus({ preventScroll: true }); // back on the front page: on the piece you came from
  for (const t of tiles) { const r = t.pic.getBoundingClientRect(); t.seen = r.bottom > 0 && r.top < innerHeight; t.ready = !!spin?.has(t.id); } if (tiles.length && spin) turnAll(0); // drawn before anyone sees the page
  if (look && spin?.has(id)) { if (look.idle) look.extra = short(angles[id] ?? 0); look.tick(0, performance.now(), paused); }
  const target = !from ? null : look ? $('.hold') : $(`main [data-id="${flier}"]`); if (target) { fly(target, from, look ? look.box() : boxOf(target)); if (!view) old.hide(flier); }
  if (old && was && from && tall > 0) appear($('header')); // it was scrolled away, so it comes in with the words
  if (old) old.leave(main, () => { for (const t of gone) t.canvas.width = 0; }); else for (const t of gone) t.canvas.width = 0; // gives the pictures' memory back
  first = false; slid = false;
}
addEventListener('popstate', (e) => { slid = !!e.hasUAVisualTransition; });
addEventListener('hashchange', page); calm.addEventListener('change', page);
addEventListener('mode', () => { if (look) look.last = ''; }); // the edge of a white garment follows the page
history.scrollRestoration = 'manual';

pause.onclick = () => { paused = !paused; document.body.classList.toggle('paused', paused); pause.textContent = paused ? 'Play' : 'Pause'; };
const dark = () => document.documentElement.dataset.mode === 'dark', nameMode = () => { modeButton.textContent = dark() ? 'Light' : 'Dark'; modeButton.setAttribute('aria-label', `Switch to ${dark() ? 'light' : 'dark'} mode`); };
modeButton.onclick = () => switchMode(); addEventListener('mode', nameMode); nameMode();
$('footer').append(...Object.entries(LINKS).filter(([, href]) => href).map(([name, href]) => el('a', { href }, name)));
tally(); page();
addEventListener('pageshow', (e) => { if (e.persisted) { tally(); page(); } });

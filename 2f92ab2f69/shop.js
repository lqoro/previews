// LQC launch shop, design preview: a grid of garments, one page a piece, a bag that lives only in this tab. The server says whether checkout is on.
import { PIECES } from './pieces.js';
import { PRICES, DAYS, DELIVERY, ORIGIN, FREE_LINE, bill, money } from './prices.js';
import { LINKS, CHECKOUT, WAITLIST } from './links.js';
import { SIZES, LARGEST } from './sizes.js';
import { Revolver } from './revolver.js';
import { Spin } from './spin.js';
import { GARMENTS } from './garments.js';
import { PACE } from './turn.js';
import { Flat } from './flat.js';
import { Path } from './path.js';
import { Look, short } from './look.js';
import * as Bag from './bag.js';
import { joinSize, joinOffer, sizeHelp } from './join.js';
import { notes } from './notes.js';
import { altOf, artOf, colorsOf, inkOn, nameOf } from './colorway.js';
import { SETTINGS } from './settings.js';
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
const FULL = 'The bag holds 5 of one kind and 10 pieces in all.', MORE = 2; // pieces suggested in the bag
const LATE = 8000; // ms a new color's photos may take
const SOON = 400; // ms a new color may take in 3D before its photos stand in
const SLUGS = { pink: '', 'dark-green': 'green', black: 'black', 'jujube-red': 'wine' };
const FROM_SLUG = { green: 'dark-green', black: 'black', wine: 'jujube-red', pink: 'pink', 'dark-green': 'dark-green', 'jujube-red': 'jujube-red' };
const REPLACED = { joggers: 'green', washed: 'black' };
const parseHash = (h = location.hash) => { const [id, slug] = h.slice(1).split('/'); return { id, color: FROM_SLUG[slug] }; };
const hashOf = (id, color) => { const s = SLUGS[color]; return s ? `#${id}/${s}` : `#${id}`; };
let fromBag = null; // one-shot { id, size, color } when opening a piece from a bag row
const COLOR_KEY = 'lqc-hoodie';
const validHoodie = (c) => colorsOf('hoodie').some((x) => x.id === c);
const loadHoodie = () => { try { const c = localStorage.getItem(COLOR_KEY); return validHoodie(c) ? c : colorsOf('hoodie')[0]?.id; } catch { return colorsOf('hoodie')[0]?.id; } };
let keptHoodie = loadHoodie();
const keepHoodie = (c) => { if (!validHoodie(c)) return; keptHoodie = c; try { localStorage.setItem(COLOR_KEY, c); } catch { /* storage blocked: kept for this visit */ } };

/* ---------- the models: one drawing engine; the still pictures stay wherever it cannot draw ---------- */
const sizesOf = (id) => Object.keys(SIZES).filter((n) => Number(n) <= (LARGEST[id] ?? Infinity));
let ease = 1, late = 0, judge = 0, good = 0, again = 0; // a device that cannot keep up draws fewer dots while the garments turn; standing still they are always sharp
let spin = null, look = null, revolver = null, angles = {}, tiles = [], last = 0, close = () => {}; // look: the opened piece, if there is one
const without = (e) => { spin = null; console.warn('Still pictures only:', e.message); };
try { spin = new Spin(() => { without(Error('the picture was taken away')); page(); }); } catch (e) { without(e); }
const main3d = (id) => PIECES[id].first === 'back' ? 180 : 0; // the side with the main print
requestAnimationFrame(function tick(now) {
  const dt = Math.min(now - last, 50); last = now; requestAnimationFrame(tick);
  if (tiles.some((t) => t.seen && !t.ready && !t.failed)) judge = now + 1500; // slow while something loads says nothing about the device
  if (now > judge) { late = dt > 24 ? late + 1 : Math.max(0, late - .25); good = dt > 24 ? 0 : good + 1; }
  if (late > 5 && ease > .5) { ease *= .75; late = 0; good = 0; } else if (good > 180 && ease < 1 && again < 3) { ease = Math.min(1, ease / .75); good = 0; again += 1; } // back up when it was only a busy moment, but no endless up and down
  if (look) {
    if (revolver) {
      const st = look.path.stops[look.mode === 'rest' ? look.stop : look.path.index(look.s)], whole = !paused && !look.away && !st?.w;
      if (revolver.tick(dt / 1000, now, whole ? look.box() : null, look.turned + main3d(look.id))) look.last = '';
    }
    look.tick(dt / 1000, now, paused);
  } else if (tiles.length && spin) turnAll(dt / 1000);
});

/** A garment on the front page: turns slowly for as long as it is on the screen. */
class Tile {
  seen = false; ready = false; sharp = 0;
  constructor(id, art, pic) { Object.assign(this, { id, art, pic, canvas: el('canvas', { 'aria-hidden': 'true' }) }); this.ctx = this.canvas.getContext('2d'); pic.append(this.canvas); }
  async load() { try { await spin?.load(this.art); this.pic.classList.add('melt'); this.ready = !!spin; } catch (e) { this.failed = true; console.warn('Still picture only:', e.message); } }
}
/** All the garments on the screen, drawn on one sheet and then each put in its place. */
function turnAll(dt) {
  const on = tiles.filter((t) => t.ready && t.seen && spin?.has(t.art)), wide = Math.max(0, ...on.map((t) => t.canvas.clientWidth)); if (!wide || (paused && on.every((t) => t.sharp === wide))) return;
  if (!paused) for (const t of on) angles[t.id] = ((angles[t.id] ?? 0) + dt * PACE) % 360;
  const dots = Math.min(3, devicePixelRatio || 1), k = paused ? dots + 1 : Math.max(1, (dots + 1) * ease); // drawn larger than shown, for smooth edges
  const side = Math.min(1365, Math.round(wide * k)), show = paused ? Math.round(wide * dots) : side, at = spin.sheet(on.map((t) => [t.art, (angles[t.id] ?? 0) + main3d(t.id)]), side); // 1365: three beside each other fit every phone; while they turn the page itself shrinks them, which costs less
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
const pair = (id, art, first = true) => {
  const p = PIECES[id], other = p.first === 'front' ? 'back' : 'front', on = still(art, p.first), off = still(art, other, { loading: 'lazy' });
  on.loading = first ? 'eager' : 'lazy'; on.fetchPriority = first ? 'high' : 'low';
  on.className = 'on'; off.className = 'off'; return [on, off];
};
const picture = (id, art = id, first = true) => el(`div.pic.turnable${PIECES[id].white ? '.white' : ''}`, { 'data-id': id }, ...pair(id, art, first)); // art: the piece in one color, as its files are called

/** A line that opens on a tap. */
const fold = (name, title, ...inside) => {
  const d = el(`details${name && `.${name}`}`, {}, el('summary', { onclick: (e) => { if (calm.matches) return; e.preventDefault(); unfold(d, [...d.parentElement.children], [$('header'), $('.look'), $('.words'), $('footer')]); } }, title), el('div', {}, ...inside)); return d;
};

/* ---------- pages ---------- */
function home() {
  const order = Object.keys(PIECES), pants = order.filter((id) => PIECES[id].goes?.id === 'hoodie');
  const pink = pants.find((id) => PIECES[id].goes.color === colorsOf('hoodie')[0]?.id);
  const match = pants.find((id) => PIECES[id].goes.color === keptHoodie) ?? pink;
  const rowed = [pink, ...pants.filter((id) => id !== pink)].map((id) => (id === pink ? match : id === match ? pink : id));
  const list = ['hoodie', ...rowed, ...order.filter((id) => id !== 'hoodie' && !pants.includes(id))];
  const links = list.map((id, i) => {
    const p = PIECES[id], n = colorsOf(id).length, color = id === 'hoodie' ? keptHoodie : undefined, art = color ? artOf(id, color) : id;
    return el('a.g', { href: color ? hashOf(id, color) : `#${id}` }, picture(id, art, i < 2), el('h2', {}, n > 1 ? `${p.home ?? p.name} · ${n} colors` : p.name), el('p', {}, money(PRICES[id] * 100)), el('p.quiet', {}, p.cloth));
  });
  if (spin && !calm.matches) tiles = list.map((id, i) => new Tile(id, id === 'hoodie' ? artOf(id, keptHoodie) : id, $('.pic', links[i]))); close = watch(tiles);
  return [el('h1.unseen', {}, 'LQC shop, design preview'), FREE_LINE ? el('p.free', {}, FREE_LINE) : '', el('div.room', {}, ...links)];
}
function piece(id, arrived, back, routeColor) { // back: the piece, size and color of a "Buy now" that was canceled at Stripe
  const rawBag = fromBag?.id === id ? fromBag : history.state?.bagRow; fromBag = null;
  const p = PIECES[id], colors = colorsOf(id), kept = back ?? Bag.tried(id); let color = (colors.find((c) => c.id === (back?.color ?? routeColor)) ?? colors[0])?.id, art = artOf(id, color), want = art; // art: the color that shows; want: the one it is changing to
  if (id === 'hoodie') keepHoodie(color);
  const bagRow = !back && rawBag?.id === id && rawBag.color === color && Bag.read().some((l) => l.id === id && l.size === rawBag.size && l.color === color) ? rawBag : null;
  if (bagRow) history.replaceState({ ...history.state, bagRow }, '', location.href);
  else if (history.state?.bagRow) { const { bagRow: _, ...rest } = history.state; history.replaceState(rest, '', location.href); }
  const pic = picture(id, art), plain = calm.matches, model = !!spin && (!plain || !!p.calm); // with less motion the tees keep their still pictures
  const hold = el('div.hold', { tabindex: '0', role: 'slider', 'aria-describedby': 'about', 'aria-valuemin': '0' }, pic), told = el('p.told.quiet', { 'aria-hidden': 'true' }), about = el('p.unseen', { id: 'about' });
  if (GARMENTS[id].tall) hold.style.setProperty('--tall', GARMENTS[id].tall); // room for its whole turn
  const deep = (s) => { const a = (s.turn > 90 && s.turn < 270 ? s.turn - 180 : s.turn) * Math.PI / 180; return s.w ? { ...s, x: s.x - Math.sin(a) * GARMENTS[id].deep } : s; }; // on the model a print moves aside a little as it turns
  const stops = plain ? (p.calm ?? p.stops.filter((s) => !s.w)) : p.stops; hold.setAttribute('aria-valuemax', stops.length - 1);
  const small = (of) => `lite/${of}`, put = (next) => { art = next; painter.fresh = true; painter.near(); pic.replaceChildren(...pair(id, art)); };
  const painter = { fresh: false, near() { if (!plain) spin?.near(art, () => { painter.fresh = true; }); }, paint: (cam, at, view) => !!revolver?.shown || !!spin?.draw(spin.has(art) ? art : small(art), at + main3d(id), { ...view, k: Math.max(1, (view.k + 1) * (view.loose ? ease : 1)) }, cam) };
  /** The photos under the same camera: until the 3D is here, when there is none, and with less motion. */
  const photos = (of) => { const near = el('canvas.near', { 'aria-hidden': 'true' }), flat = new Flat(near, of, [[p.first, 0], ...Object.entries(p.sides ?? {}), [p.first === 'front' ? 'back' : 'front', 180]], plain ? {} : p.near ?? {}, p.white); hold.append(near); return { near, flat }; };
  let photo = null; const flatten = (next) => { photo = next; mine.painter = next.flat; mine.path = new Path(stops.map((s) => ({ ...s, ...s.photo }))); };
  let hinted = false; const hint = `${matchMedia('(pointer: coarse)').matches ? 'Swipe' : 'Drag'} to look closer`, say = () => { told.textContent = hinted && !mine.loose ? stops[mine.stop].name : hint; }, used = () => { hinted = true; say(); revolver?.hide(); };
  const marks = el('div.marks', { role: 'group', 'aria-label': 'Views' }, ...stops.map(({ name }, i) => el('button', { 'aria-label': name, onclick: () => { used(); mine.goTo(i); } })));
  const arrow = (way, name) => el('button.arrow', { 'aria-label': name, onclick: () => { used(); mine.step(way); } }, way > 0 ? '\u203a' : '\u2039'), row = el('div.row', {}, arrow(-1, 'Previous view'), marks, arrow(1, 'Next view'));
  const sideOf = (s) => { const flipped = s.turn > 90 && s.turn < 270; return (p.first === 'back') !== flipped ? 'back' : 'front'; };
  const tell = (i) => { hold.setAttribute('aria-valuenow', i); hold.setAttribute('aria-valuetext', `${stops[i].name}, ${i + 1} of ${stops.length}`); [...marks.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); about.textContent = altOf(id, color, sideOf(stops[i])); say(); };
  const mine = new Look({ id, hold, painter, path: new Path(stops), whole: () => pic.clientWidth, still: plain, tell, onfirst: () => { hold.classList.add('live'); setTimeout(() => { if (look === mine) { mine.painter.near(); revolver?.loadAll(); } }, 600); } });
  mine.stop = 0; tell(0);
  /** The 3D takes over in the same view; the photo, if there was one, melts away over it. */
  const solid = () => { const was = photo; photo = null; spin.canvas.className = 'near'; hold.prepend(spin.canvas); mine.painter = painter; mine.path = new Path(stops.map(deep)); painter.fresh = true; mine.enter(arrived); if (was) { mine.draw(); mine.painter.near(); was.near.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished.catch(() => {}).then(() => { was.near.remove(); was.flat.stop(); }); } };
  const rise = () => { const of = art; if (model) spin?.load(of).then(() => { mine.incoming = () => { if (look === mine && want === of && art === of && mine.painter !== painter && spin?.has(of)) solid(); }; }).catch((e) => console.warn('No model:', e.message)); };
  if (model && spin.has(art)) solid(); else { flatten(photos(art)); photo.flat.start().catch((e) => console.warn('Still picture only:', e.message)); rise(); }
  const crossfade = (fromCanvas) => {
    if (!plain || !fromCanvas?.width || !fromCanvas?.height) return;
    const veil = el('canvas.near', { width: fromCanvas.width, height: fromCanvas.height, 'aria-hidden': 'true' });
    if (fromCanvas === spin?.canvas) { mine.last = ''; mine.draw(); } // copied in the same moment it is drawn: later it is empty
    veil.getContext('2d').drawImage(fromCanvas, 0, 0);
    hold.append(veil);
    veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.catch(() => {}).then(() => veil.remove());
  };
  /** Another color in the same view: it takes over once it is here, until then the old one stays. False when it did not come. */
  const wear = async (next) => {
    want = next; const late = () => look !== mine || want !== next;
    if (next === art) { if (mine.painter !== painter) rise(); return true; }
    if (mine.painter === painter && spin.has(small(next)) && !spin.has(next)) { // the ring's smaller model wears the color until the large one is here
      const before = art; put(next); spin.load(next).then(() => { if (look === mine && art === next) { painter.fresh = true; painter.near(); } }).catch(async () => { if (late() || art !== next || (await byPhoto(next)) || look !== mine || art !== next) return; want = before; put(before); lost(before); }); return true;
    }
    if (mine.painter === painter) try { await Promise.race([spin.load(next), new Promise((_, no) => { setTimeout(no, SOON, Error('not here yet')); })]); if (late()) return true; crossfade(spin.canvas); put(next); return true; } catch (e) { console.warn('Photos first:', e.message); if (late()) return true; }
    return byPhoto(next);
  };
  const byPhoto = async (next) => {
    const late = () => look !== mine || want !== next;
    const old = photo, now = photos(next), drop = (it) => { it?.near.remove(); it?.flat.stop(); };
    try { await Promise.race([now.flat.start(), new Promise((_, no) => { setTimeout(no, LATE, Error('no answer')); })]); } catch { drop(now); if (late()) return true; want = art; if (mine.painter !== painter) rise(); return false; }
    if (late()) { drop(now); return true; }
    crossfade(mine.painter === painter ? spin.canvas : old?.near);
    art = next; if (mine.painter === painter) { spin?.canvas.remove(); Object.assign(mine, { idle: null, extra: 0, unwind: null }); mine.free(false); }
    flatten(now); drop(old); mine.draw(); pic.replaceChildren(...pair(id, art)); rise(); return true;
  };
  look = mine; const eye = new IntersectionObserver(([e]) => { mine.away = !e.isIntersecting; }); eye.observe(hold); close = () => { eye.disconnect(); photo?.flat.stop(); };
  hold.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button || hold.classList.contains('flying') || e.timeStamp - born < DOUBLE_TAP) return; hold.setPointerCapture(e.pointerId); mine.grab(e); });
  let early = null; // a swipe or a tap while the piece still flies in: remembered, and carried out when it lands. The flying piece itself lets every touch through, so they arrive at the page under it
  const born = performance.now(), here = (e) => (e.target.matches('.one, .look')) && e.clientX < $('.look').getBoundingClientRect().right && e.clientY < row.getBoundingClientRect().top;
  const soon = { onpointerdown: (e) => { early = e.isPrimary && !e.button && hold.classList.contains('flying') && here(e) ? e : null; }, onpointercancel: () => { early = null; }, onpointerup: (e) => {
    const from = early, x = e.clientX - from?.clientX, y = e.clientY - from?.clientY; early = null; if (from?.pointerId !== e.pointerId) return;
    const tap = Math.hypot(x, y) < 6 && e.timeStamp - from.timeStamp < 400 && from.timeStamp - born > DOUBLE_TAP; if (!tap && (Math.abs(x) < 20 || Math.abs(x) < Math.abs(y))) return;
    const glide = hold.getAnimations().find((a) => a.id === 'glide'); Promise.resolve(glide?.finished).then(() => { if (look === mine && !mine.grip) { used(); mine.step(tap || x < 0 ? 1 : -1); } }).catch(() => {});
  } };
  hold.addEventListener('pointermove', (e) => { if (!mine.grip) return; if (Math.abs(e.clientX - mine.grip.x) > 6) revolver?.hide(); if (!e.buttons) { mine.drop(e); return; } mine.drag(e); if (mine.grip.far > 6 && !hinted) used(); });
  for (const n of ['pointerup', 'pointercancel']) hold.addEventListener(n, (e) => { if (mine.drop(e)) used(); });
  hold.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    const edge = e.key === 'Home' ? 0 : e.key === 'End' ? stops.length - 1 : -1;
    if (!way && edge < 0) return;
    e.preventDefault();
    if (!e.repeat) { used(); if (edge >= 0) mine.goTo(edge); else mine.step(way); }
  });
  let rolled = -1e3, went = 0;
  soon.onwheel = (e) => { // a sideways trackpad swipe: one swipe, one stop, and the browser does not go back a page
    if (!hold.contains(e.target) && !(hold.classList.contains('flying') && here(e))) return;
    if (mine.grip || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); if (e.timeStamp - rolled > 150) went = 0; rolled = e.timeStamp;
    const was = went; went += e.deltaX; if (Math.abs(was) < 20 && Math.abs(went) >= 20) { used(); mine.step(Math.sign(went)); }
  };

  const pieceSizes = sizesOf(id), said = el('p.said', { role: 'status' }), sizes = el('div.sizes', { role: 'radiogroup', 'aria-label': 'Size' }, ...pieceSizes.map((n) => el('label', {}, el('input', { type: 'radio', name: 'size', value: n, 'aria-label': `Size ${n} (${SIZES[n]})` }), el('span', {}, n))));
  sizes.style.setProperty('--n', pieceSizes.length);
  sizes.onchange = () => { said.textContent = ''; };
  const fitting = joinSize({ el, id, piece: p, sizes: pieceSizes, radios: sizes, kept: kept?.size, bagSize: bagRow?.size, onChange: () => { said.textContent = ''; } });
  const noSize = (button) => { said.textContent = ''; button.focus({ preventScroll: true }); if (!fitting.open()) said.textContent = 'Choose a size first'; };
  if (back) said.textContent = 'Checkout canceled. Nothing was charged.';
  else if (bagRow) said.replaceChildren(`In your bag: size ${bagRow.size} `, el('a', { href: '#bag' }, 'View bag'));
  const add = el('button.add', { onclick: () => {
    const size = fitting.chosen();
    if (!size) { noSize(add); return; }
    if (!Bag.add({ id, size, color })) { said.textContent = FULL; return; }
    if (!plain) give(); tally(); said.replaceChildren(`Size ${size} added. `, el('a', { href: '#bag' }, 'View bag'));
  } }, 'Add to bag');
  /** This one piece straight to Stripe's page. The bag is neither sent nor changed. */
  const buy = el('button.now', { onclick: async () => {
    if (buy.hasAttribute('aria-disabled')) return;
    const size = fitting.chosen();
    if (!size) { noSize(buy); return; }
    if (!CHECKOUT) { said.replaceChildren(...offSale()); return; }
    const lock = (on) => { dots.inert = fitting.slot.inert = fitting.edit.inert = add.inert = on; if (on) buy.setAttribute('aria-disabled', 'true'); else buy.removeAttribute('aria-disabled'); };
    lock(true); said.textContent = Bag.count() ? 'Opening checkout for this piece only' : 'Opening checkout';
    if (!(await Bag.open())) { lock(false); said.replaceChildren(...offSale()); return; }
    if (look !== mine) return; // the buyer has gone on to something else
    const problem = await Bag.checkout({ id, size, qty: 1, color }, () => look !== mine); if (problem) { lock(false); said.textContent = problem; }
  } }, 'Buy now');
  /** The piece goes softly to the bag: as it stands there now, or, close to a print, as its whole picture. */
  const give = () => {
    revolver?.hide(); // the piece itself flies, not the ring
    const r = hold.getBoundingClientRect(), side = pic.clientWidth; if (r.bottom < 0 || !hold.classList.contains('live')) return;
    if (mine.box().frame) { const high = Math.min(side * 1.25, r.height) * .8; toBag(still(art, p.first).cloneNode(), { x: r.x + (r.width - high * .8) / 2, y: r.y + (r.height - high) / 2, width: high * .8, height: high }, $('.bag')); return; }
    mine.last = ''; mine.draw(); const now = $('.near', hold), copy = el('canvas', { width: now.width, height: now.height }); copy.getContext('2d').drawImage(now, 0, 0); toBag(copy, r, $('.bag')); // copied in the same moment it is drawn
  };
  /* The colors: only where there is a choice. The name, the button and the garment follow the dot. */
  const title = el('h1'), colorNews = el('p.unseen', { role: 'status' }), dots = el('div.dots', { role: 'radiogroup', 'aria-label': 'Color', hidden: colors.length < 2 }, ...(colors.length < 2 ? [] : colors.map((c) => { const spot = el('span'); spot.style.setProperty('--dye', c.dot); return el('label', {}, el('input', { type: 'radio', name: 'color', value: c.id, 'aria-label': c.name }), spot); })));
  /* What it goes with: the pants under the jacket in their color, the jacket under the pants. Below the buttons, so no color tap moves them. */
  const goes = el('p.goes'), partner = () => { const mate = p.goes ?? Object.entries(PIECES).filter(([, o]) => o.goes?.id === id && o.goes.color === color).map(([other]) => ({ id: other }))[0]; goes.hidden = !mate; if (!mate) { goes.replaceChildren(); return; }
    goes.replaceChildren(el('a', { href: hashOf(mate.id, mate.color) }, el('img', { 'data-id': mate.id, src: `img/${artOf(mate.id, mate.color)}-${PIECES[mate.id].first}.webp`, width: 72, height: 90, alt: '' }), el('span', {}, el('span.quiet', {}, 'Goes with '), nameOf(mate.id, mate.color), ' ', el('span.cost', {}, money(PRICES[mate.id] * 100))))); };
  const name = () => { partner(); title.textContent = nameOf(id, color); about.textContent = altOf(id, color, sideOf(stops[mine.stop])); hold.setAttribute('aria-label', `Look closer: ${title.textContent}`); if (colors.length < 2) { fitting.dye(null, null, title.textContent); return; }
    const { dot } = colors.find((c) => c.id === color); $(`[value="${color}"]`, dots).checked = true; add.classList.add('dyed'); add.style.setProperty('--dye', dot); add.style.setProperty('--on', inkOn(dot)); fitting.dye(dot, inkOn(dot), title.textContent); };
  const choose = (c) => { color = c; if (id === 'hoodie') keepHoodie(c); name(); if (look === mine) { const state = history.state?.bagRow && history.state.bagRow.color !== c ? (({ bagRow: _, ...rest }) => rest)(history.state) : history.state; history.replaceState(state, '', hashOf(id, c)); } document.title = `${title.textContent}. ${TITLE}`; };
  let asks = 0;
  const pickColor = async (to) => { if (to === color) return; const ask = ++asks, before = colors.find((c) => artOf(id, c.id) === art).id; said.textContent = ''; choose(to); add.inert = buy.inert = true; if (ring && !ring.ready) await Promise.race([ring.loadAll(), new Promise((r) => { setTimeout(r, SOON); })]); if (ask !== asks || look !== mine) return; ring?.to(colors.findIndex((c) => c.id === to)); const came = await wear(artOf(id, to)); if (ask !== asks) return; add.inert = buy.inert = false; if (!came) { lost(artOf(id, before)); return; } colorNews.textContent = `${id === 'hoodie' ? 'Zip hoodie' : p.name} preview updated to ${colors.find((c) => c.id === to).name}`; };
  /** The color did not come: back to the one before. */
  const lost = (of) => { const c = colors.findIndex((x) => artOf(id, x.id) === of); choose(colors[c].id); ring?.to(c); said.textContent = 'That color did not load. Please try again.'; };
  dots.onchange = (e) => pickColor(e.target.value);
  const ring = colors.length > 1 && spin && !plain ? (revolver = new Revolver({ id, front: art, colors, spin, hold, el, landed: () => art === artOf(id, color) })) : null;
  ring?.place(colors.findIndex((c) => c.id === color));
  name();
  const help = sizeHelp(el, id, p, pieceSizes);
  return [el('article.one', soon,
    el('div.look', {}, ring?.stage ?? null, hold, row, told, about, colorNews),
    el('div.words', {},
      el('div.buy', {}, title, el('p.price', {}, money(PRICES[id] * 100)), el('div.pick', {}, el('span', {}, 'Select size'), p.small ? el('span.quiet', {}, 'Runs small') : null, help.button, fitting.edit), fitting.slot, dots, add, SETTINGS.tax.on ? '' : buy /* there is nowhere here to answer the Texas question */, said, el('p.when', {}, `Usually arrives in ${DAYS[id]} days`), ...notes(el), goes, help.sheet, fitting.sheet),
      el('section.cloth', { 'aria-label': 'The cloth' },
        el('p.weight', {}, el('span', {}, String(p.gsm), el('small', {}, 'gsm')), el('small.oz', {}, `${p.oz} oz`)),
        el('ul.lines', {}, ...[p.lines[0], ORIGIN[id], ...p.lines.slice(1)].filter(Boolean).map((l) => el('li', {}, l))), p.verse ? fold('verse', ...p.verse) : '',
        fold('', 'Details and care', el('p', {}, p.more)), fold('', 'Shipping', el('p', {}, DELIVERY[id]), LINKS.Shipping ? el('p', {}, el('a.link', { href: LINKS.Shipping }, 'Shipping page')) : ''))))];
}
const offSale = () => [`${CHECKOUT ? '' : 'Design preview. '}Not on sale yet. `, el('a', { href: WAITLIST }, 'Join the waitlist')];
let texas = null; // the answer to "Shipping to Texas?", while tax is on
const taxOn = (total) => (SETTINGS.tax.on && texas ? Math.round(total * Math.round(SETTINGS.tax.percent * 100) / 10000) : 0); // cents
const keyOf = (l) => `${artOf(l.id, l.color)}-${l.size}`; // names a bag line
function basket(canceled) {
  const sheets = []; // the finder and Size help of the pieces offered below the bag
  const dropMsg = Bag.notice();
  const sum = (list) => bill(list.reduce((n, b) => n + PRICES[b.id] * b.qty, 0) * 100), bag = Bag.read(), { shipping, total, missing } = sum(bag), said = el('p.said', { role: 'status' }, dropMsg || (canceled && bag.length ? 'Checkout canceled. Nothing was charged and your bag is still here.' : ''));
  const pay = el('button.add', { onclick: async () => {
    if (pay.hasAttribute('aria-disabled')) return;
    pay.setAttribute('aria-disabled', 'true'); said.textContent = 'Opening checkout';
    if (SETTINGS.tax.on && texas === null) { pay.removeAttribute('aria-disabled'); said.textContent = 'Please say if it ships to Texas.'; return; }
    const problem = await Bag.checkout(null, () => !main.contains(pay) /* the bag was changed or left meanwhile */, texas); if (problem) { pay.removeAttribute('aria-disabled'); said.textContent = problem; }
  } }, 'Checkout');
  /* Tax is asked for before Stripe's page, where the address is typed. It is worked out on the pieces and shipping, as the server does. */
  const ask = (yes, label) => el('label', {}, el('input', { type: 'radio', name: 'texas', 'data-key': `texas-${label}`, checked: texas === yes, onchange: () => change(() => { texas = yes; }, `texas-${label}`) }), ` ${label}`);
  const tax = taxOn(total);
  const wait = () => [...notes(el), el('p.said', {}, ...offSale())], end = el('div', {}, ...(CHECKOUT ? [] : wait()));
  if (CHECKOUT) Bag.open().then((on) => end.replaceChildren(...(on ? [...notes(el), pay, ...(on === 'test' ? [el('p.note', {}, 'Test checkout: no real money is taken.')] : [])] : wait())));
  /** Changes a line and draws the bag again in the same place; the same button keeps the focus. */
  const change = (how, key) => { how(); tally(); const at = [...main.querySelectorAll('.basket li')].findIndex((e) => e.contains(document.activeElement)), find = (k) => $(`[data-key="${k}"]:not(:disabled)`, main);
    main.replaceChildren(...basket()); const now = Bag.read(), left = [...main.querySelectorAll('[data-key$="-remove"]')], b = now.find((l) => key.startsWith(`${keyOf(l)}-`));
    (find(key) ?? find(key.replace(/-more$/, '-less')) ?? left[Math.min(Math.max(at, 0), left.length - 1)] ?? $('.basket a', main)).focus({ preventScroll: true }); // the line is gone: on to the next one
    news.textContent = `${b ? `${nameOf(b.id, b.color)}, size ${b.size}, quantity ${b.qty}` : 'Removed'}. ${now.length ? `Total ${money(sum(now).total + taxOn(sum(now).total))}, ${sum(now).missing ? `${money(sum(now).missing)} more for free shipping` : 'free shipping'}` : 'Your bag is empty'}`; };
  const row = (b) => {
    const name = nameOf(b.id, b.color), of = `${name}, size ${b.size}`, key = keyOf(b), button = (says, does, how, sign, off) => el('button', { 'data-key': `${key}-${does}`, 'aria-label': `${says} ${of}`, disabled: off, onclick: () => change(() => how(b), `${key}-${does}`) }, sign);
    const size = el('select', { 'data-key': `${key}-size`, 'aria-label': `Size of ${name}, now ${b.size} (${SIZES[b.size]})`, onchange: () => { const to = size.value; if (Bag.resize(b, to)) change(() => {}, `${keyOf({ ...b, size: to })}-${matchMedia('(pointer: coarse)').matches ? 'line' : 'size'}`); /* on a phone the focus on a size list opens it */ else { size.value = b.size; said.textContent = FULL; } } }, ...sizesOf(b.id).map((n) => el('option', { value: n, 'aria-label': `Size ${n} (${SIZES[n]})` }, n))); size.value = b.size;
    return el('li', { tabindex: '-1', 'data-key': `${key}-line` }, el('img', { 'data-id': b.id, src: `img/${artOf(b.id, b.color)}-${PIECES[b.id].first}.webp`, width: 72, height: 90, decoding: 'sync', alt: '' }),
      el('div', {}, el('a', { href: hashOf(b.id, b.color), onclick: (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) fromBag = { id: b.id, size: b.size, color: b.color }; } }, name), el('label.quiet.resize', {}, 'Size ', size), el('p.quiet.when', {}, `Usually ${DAYS[b.id]} days`),
        el('div.steps', { role: 'group', 'aria-label': `Quantity of ${of}` }, button('One less', 'less', Bag.less, '\u2212', false), el('span', {}, String(b.qty)), button('One more', 'more', Bag.add, '+', !Bag.fits(b))), button('Remove', 'remove', Bag.remove, 'Remove', false)),
      el('p', {}, money(PRICES[b.id] * b.qty * 100)));
  };
  /* Up to two pieces that are not in the bag. First those that make shipping free, the cheapest of them before the others. */
  const cents = (id) => PRICES[id] * 100, rest = Object.keys(PIECES).filter((id) => !bag.some((b) => b.id === id) && Bag.fits({ id })), frees = (id) => cents(id) >= missing;
  const offer = [...rest.filter(frees).sort((a, b) => cents(a) - cents(b)), ...rest.filter((id) => !frees(id))].slice(0, MORE).map((id) => ({ id, color: colorsOf(id)[0]?.id }));
  const more = (o) => { const name = nameOf(o.id, o.color), key = artOf(o.id, o.color), dye = colorsOf(o.id).find((c) => c.id === o.color)?.dot;
    const onReady = (size) => { const target = size ? `${key}-fit-size-${size}` : `${key}-fit`; main.replaceChildren(...basket()); ($(`[data-key="${target}"]`, main) ?? main).focus({ preventScroll: true }); };
    return el('li', {}, el('img', { 'data-id': o.id, src: `img/${key}-${PIECES[o.id].first}.webp`, width: 72, height: 90, alt: '' }),
    el('div', {}, el('a', { href: hashOf(o.id, o.color) }, name), PIECES[o.id].small ? el('p.quiet', {}, 'Runs small') : null), el('p', {}, money(cents(o.id))),
    joinOffer({ el, ...o, piece: PIECES[o.id], sizes: sizesOf(o.id), name, key, dye, ink: dye ? inkOn(dye) : null, onReady, sheets, onAdd: (size) => change(() => Bag.add({ ...o, size }), `${keyOf({ ...o, size })}-more`) })); };
  return [el('section.basket', {}, el('h1', {}, 'Bag'), ...(bag.length ? [el('ul', {}, ...bag.map(row)), el('p.sum', {}, el('span', {}, shipping ? 'Shipping' : 'Free shipping'), el('span', {}, money(shipping))), missing ? el('p.quiet', {}, `${money(missing)} more for free shipping`) : null, ...(SETTINGS.tax.on ? [el('fieldset.texas', {}, el('legend', {}, 'Shipping to Texas?'), ask(true, 'Yes'), ask(false, 'No')), ...(tax ? [el('p.sum', {}, el('span', {}, `${SETTINGS.tax.name} ${SETTINGS.tax.percent}%`), el('span', {}, money(tax)))] : [])] : []), el('p.total', {}, el('span', {}, 'Total'), el('span', {}, money(total + tax))),
    new Set(bag.map((b) => DAYS[b.id])).size > 1 ? el('p.note', {}, 'Your order may arrive in two parcels.') : '', said, end, ...(offer.length ? [el('h2.also.quiet', {}, 'Also in the shop'), el('ul.more', {}, ...offer.map(more))] : [])] : [el('p.said', { role: 'status' }, ...(dropMsg ? [dropMsg + ' '] : []), 'Your bag is empty. ', el('a', { href: '#' }, 'See the pieces'))])), ...sheets];
}
function thanks() {
  Bag.paid(); tally();
  const back = el('a', { href: '#' }, 'See the pieces'), said = el('p.said', {}, 'If your payment went through, your order is in. ', back);
  Bag.order((o) => said.replaceChildren(`Your order number is ${o.order}. ${o.mailed ? 'We sent a confirmation to your email. ' : ''}`, ...(o.id ? [el('a', { href: `order.html#${o.id}` }, 'Follow your order'), '. '] : []), back));
  return [el('section.basket.done', {}, el('h1', {}, 'Thank you'), said)];
}
/** The second half of a double tap on a link, or on a size in the bag's suggestions, must not press what then stands at the same place. */
let opened = null;
addEventListener('click', (e) => {
  if (!e.detail) return; // from the keyboard
  if (opened && e.timeStamp - opened.timeStamp < (opened.target.closest('.adds') ? 2 : 1) * DOUBLE_TAP && Math.hypot(e.clientX - opened.clientX, e.clientY - opened.clientY) < SAME_PLACE) { e.preventDefault(); e.stopImmediatePropagation(); opened = e; return; }
  const buying = e.target.closest('.buy .add, .buy .now');
  const finding = buying && !buying.closest('.buy').querySelector('.sizes:not([hidden]) :checked');
  opened = !e.target.closest('dialog') /* in a sheet, quick taps on minus, plus and Next all count */ && (finding || e.target.closest('a[href^="#"], .adds button, .fit-choose, .fit-edit')) ? e : null;
}, true);
const tally = () => { count.textContent = Bag.count(); };
const news = el('p.unseen', { role: 'status' }); document.body.append(news); // read aloud after a change in the bag
const VIEWS = { bag: () => basket(false), ...(CHECKOUT ? { canceled: () => basket(true), thanks } : {}) };

/* ---------- moving between them ---------- */
let first = true, place = 0, was = '', slid = false; // slid: the browser itself already moved the page, as with a swipe from the edge
/** Where the garment `id` is right now, on whichever page is showing, also in the middle of a flight. */
const whereabouts = (id) => { if (look?.id === id) return look.box(); const pic = tiles.find((t) => t.id === id)?.pic ?? $(`main [data-id="${id}"]`); return pic ? boxOf(pic) : null; };
function page() {
  const back = CHECKOUT && location.hash === '#canceled' ? Bag.backedOut() : null; if (back) history.replaceState(history.state, '', hashOf(back.id, back.color)); // a canceled "Buy now" goes back to its piece, not to the bag
  const sheets = [...main.querySelectorAll('dialog[open]')]; for (const sheet of sheets) sheet.close();
  const parsed = parseHash();
  const id = Object.hasOwn(REPLACED, parsed.id) ? REPLACED[parsed.id] : parsed.id, routeColor = parsed.color;
  if (Object.hasOwn(REPLACED, parsed.id)) history.replaceState(history.state, '', `#${id}`);
  const known = Object.hasOwn(PIECES, id), view = Object.hasOwn(VIEWS, id), plain = first || slid || calm.matches || sheets.length > 0, flier = known ? id : Object.hasOwn(PIECES, was) ? was : null, from = !plain && flier ? whereabouts(flier) : null;
  news.textContent = ''; const tall = scrollY; if (!was) place = first ? 0 : scrollY;
  if (spin?.canvas.isConnected && !view) spin.canvas.remove(); // the next page draws on it
  if (look?.turning) angles[look.id] = (look.turned % 360 + 360) % 360;
  if (known && was) angles[id] = 0; // it comes out of its small picture there: in the bag, or under what it goes with
  const old = plain ? null : swap(main); close(); close = () => {}; look = null; revolver = null; const gone = tiles; tiles = [];
  main.replaceChildren(...(known ? piece(id, !!from && !!spin?.has(artOf(id, back?.color ?? routeColor)), back, routeColor) : view ? VIEWS[id]() : home()));
  was = known || view ? id : ''; $('.back').hidden = !was; document.title = known ? `${$('main h1').textContent}. ${TITLE}` : view ? `${id === 'thanks' ? 'Thank you' : 'Bag'}. ${TITLE}` : TITLE;
  scrollTo(0, was ? 0 : place); if (!first) ((!was && flier && $(`main a.g[href="#${flier}"], main a.g[href^="#${flier}/"]`)) || main).focus({ preventScroll: true }); // back on the front page: on the piece you came from
  for (const t of tiles) { const r = t.pic.getBoundingClientRect(); t.seen = r.bottom > 0 && r.top < innerHeight; t.ready = !!spin?.has(t.art); } if (tiles.length && spin) turnAll(0); // drawn before anyone sees the page
  if (look && spin?.has(artOf(id, back?.color ?? routeColor))) { if (look.idle) look.extra = short(angles[id] ?? 0); look.tick(0, performance.now(), paused); }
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
addEventListener('pageshow', (e) => { if (e.persisted) { keptHoodie = loadHoodie(); tally(); page(); } });
addEventListener('storage', (e) => {
  if (e.key === COLOR_KEY || e.key === null) { keptHoodie = loadHoodie(); if (!was) page(); }
  if (e.key !== null && e.key !== 'lqc-bag') return; tally(); if (was === 'bag') main.replaceChildren(...basket());
});

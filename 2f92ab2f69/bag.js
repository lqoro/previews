// The bag and the trip to Stripe. The server alone decides prices and what may be ordered.
import { PIECES } from './pieces.js';
import { SIZES, LARGEST } from './sizes.js';
import { colored, sold } from './colorway.js';

const KEY = 'lqc-bag', MAX_LINE = 5, MAX_ALL = 10; // the server enforces the same limits
const hasSize = (id, s) => Object.hasOwn(SIZES, s) && Number(s) <= (LARGEST[id] ?? Infinity);
const valid = (l) => Object.hasOwn(PIECES, l?.id) && hasSize(l.id, l?.size) && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= MAX_LINE && sold(l);
const same = (a) => (b) => a.id === b.id && a.size === b.size && a.color === b.color; // a line is a piece in one size and one color
const whole = (l) => (Object.hasOwn(PIECES, l?.id) ? colored({ ...l, size: l?.size !== undefined ? String(l.size) : l?.size }) : null); // a line saved before there were colors gets the default one
const NOTICE = 'Some items in your saved bag are no longer available and were removed.';
let dropped = false;
function load() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { return { list: [], changed: false }; }
  if (!Array.isArray(saved)) return { list: [], changed: false };
  const list = [];
  let total = 0, changed = false;
  for (const raw of saved) {
    const l = whole(raw);
    if (!valid(l) || list.some(same(l)) || total + l.qty > MAX_ALL) { changed = true; continue; }
    list.push({ id: l.id, size: l.size, qty: l.qty, color: l.color });
    total += l.qty;
  }
  return { list, changed };
}
let { list: lines, changed: initChanged } = load();
dropped = initChanged;
function keep(next) {
  lines = next;
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage blocked: the bag lasts until the page is left */ }
}
if (initChanged) keep(lines);

export const notice = () => { const msg = dropped ? NOTICE : ''; dropped = false; return msg; };

export const read = () => lines;
export const count = () => lines.reduce((n, l) => n + l.qty, 0);
export const fits = (line) => count() < MAX_ALL && (lines.find(same(line))?.qty ?? 0) < MAX_LINE;
/** line: { id, size, color }, here and below; color only for a piece that has some. */
export function add(line) {
  if (!hasSize(line?.id, line?.size) || !fits(line)) return false;
  const { id, size, color } = line, old = lines.find(same(line));
  keep(old ? lines.map((l) => (l === old ? { ...l, qty: l.qty + 1 } : l)) : [...lines, { id, size, qty: 1, color }]);
  return true;
}
export function less(line) { keep(lines.map((l) => (same(line)(l) ? { ...l, qty: l.qty - 1 } : l)).filter((l) => l.qty > 0)); }
export function remove(line) { keep(lines.filter((l) => !same(line)(l))); }
/** Moves a line to another size; an existing line of that size absorbs it.
 * Returns false, changing nothing, when the two together would pass the limit. */
export function resize(from, to) {
  const line = lines.find(same(from)), other = lines.find(same({ ...from, size: to }));
  if (!line || line === other || !hasSize(from.id, to)) return true;
  if (other && other.qty + line.qty > MAX_LINE) return false;
  keep(other ? lines.filter((l) => l !== line).map((l) => (l === other ? { ...l, qty: l.qty + line.qty } : l))
    : lines.map((l) => (l === line ? { ...l, size: to } : l)));
  return true;
}
export const empty = () => { dropped = false; keep([]); };

/** Whether the server can sell at all: 'test', 'live' or false. Anything unclear counts as no. */
let asked = null; // once a page load: each ask counts toward the daily request limit
export function open() {
  asked ??= fetch('api/open', { signal: AbortSignal.timeout(8000) }).then((r) => r.json()).then((a) => a.open === true && (a.test === true ? 'test' : 'live')).catch(() => { asked = null; return false; });
  return asked;
}

// Marks a tab that really left for Stripe, so a bare link to #thanks empties nothing.
// Each trip has its own id. A paid one is also noted in localStorage: the Back button can bring back the bag page
// from before paying with its old bag and old sessionStorage, and the buyer must not pay twice.
const WENT = 'lqc-went', PAID = 'lqc-paid';
// A trip with "Buy now": its one piece, size and color. It is never marked as WENT, so the bag stays as it is.
const ONE = 'lqc-one';
const one = () => { try { const l = whole(JSON.parse(sessionStorage.getItem(ONE))); return valid(l) ? l : null; } catch { return null; } };
/** The size and color this piece was last taken to Stripe in, for a buyer who comes back with the Back button. */
export const tried = (id) => { const l = one(); return l?.id === id ? l : null; };
export function paid() {
  try {
    sessionStorage.removeItem(ONE);
    const trip = sessionStorage.getItem(WENT);
    if (!trip) return;
    empty(); sessionStorage.removeItem(WENT); localStorage.setItem(PAID, trip);
  } catch { /* storage blocked: the bag was never saved */ }
}
function settle() {
  try {
    const trip = sessionStorage.getItem(WENT);
    if (trip && trip === localStorage.getItem(PAID)) { empty(); sessionStorage.removeItem(WENT); }
  } catch { /* storage blocked */ }
}
settle();
// Registered before the shop's own listener, so the bag is right when the page is drawn again.
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  // A kept page holds its old lines in memory; storage may have been emptied since.
  try {
    if (localStorage.getItem(KEY) !== null) {
      const res = load();
      lines = res.list; dropped = res.changed;
      if (res.changed) keep(lines);
    }
  } catch { /* storage blocked: keep the bag in memory */ }
  settle();
});
addEventListener('storage', (e) => {
  if (e.key !== null && e.key !== KEY) return;
  const res = load();
  lines = res.list; dropped = res.changed;
  if (res.changed) keep(lines);
});
/** Back from Stripe without paying. Returns the piece of a "Buy now" trip, or null when it was the bag. */
export function backedOut() {
  const was = one();
  try { sessionStorage.removeItem(WENT); sessionStorage.removeItem(ONE); } catch { /* storage blocked */ }
  return was;
}

// Stripe puts the session id in the address. It is read once and taken out again.
const TRIP = new URLSearchParams(location.search).get('s');
if (TRIP) history.replaceState(history.state, '', location.pathname + location.hash);
const ask = () => fetch(`api/order?s=${encodeURIComponent(TRIP)}`, { signal: AbortSignal.timeout(20000) }).then((r) => r.json());
let asking = false, known = null, told = () => {};
/** Calls `show({ order, mailed })` once the server confirms the payment, and again when the email has gone out.
 *  It asks a few times, because the buyer often gets here a moment before the email does. */
export async function order(show) {
  told = show;
  if (known) show(known);
  if (asking) return;
  asking = true;
  if (!TRIP) {
    try { known = JSON.parse(sessionStorage.getItem('lqc-order')); if (known) told(known); } catch { /* nothing kept */ }
    return;
  }
  for (let tries = 0; tries < 4 && !known?.mailed; tries += 1) {
    if (tries) await new Promise((done) => setTimeout(done, 2500));
    try {
      const a = await ask();
      if (a.paid !== true || typeof a.order !== 'string') continue;
      told(known = { ...a, id: TRIP });
      sessionStorage.setItem('lqc-order', JSON.stringify(known));
    } catch { /* offline or storage blocked: try again, or a reload forgets it */ }
  }
}

/** Leaves for Stripe's page, or returns the sentence to show the buyer. single: one piece bought by itself, { id, size, qty: 1, color }.
 * stay: asked when the answer is there; true when the buyer has gone on to something else. texas: the tax answer, while tax is on. */
export async function checkout(single = null, stay = () => false, texas = null) {
  const sorry = 'Checkout did not open. Please try again.';
  try {
    const answer = await fetch('api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(25000),
      body: JSON.stringify({ items: (single ? [single] : lines).map((l) => ({ piece: l.id, size: Number(l.size), qty: l.qty, color: l.color })), ...(typeof texas === 'boolean' ? { texas } : {}) }) });
    const { url, error } = await answer.json();
    if (answer.ok && typeof url === 'string' && url.startsWith('https://checkout.stripe.com/')) {
      if (stay()) return null;
      try { if (single) { sessionStorage.setItem(ONE, JSON.stringify(single)); sessionStorage.removeItem(WENT); } else { sessionStorage.setItem(WENT, String(Math.random())); sessionStorage.removeItem(ONE); } } catch { /* storage blocked */ }
      location.assign(url); return null;
    }
    return typeof error === 'string' ? error : sorry;
  } catch { return sorry; }
}

// The bag and the trip to Stripe (test mode). The server alone decides prices and what may be ordered.
import { PIECES } from './pieces.js';
import { SIZES } from './sizes.js';

const KEY = 'lqc-bag', MAX_LINE = 5, MAX_ALL = 10; // the server enforces the same limits
const valid = (l) => Object.hasOwn(PIECES, l?.id) && Object.hasOwn(SIZES, l?.size) && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= MAX_LINE;
const same = (id, size) => (l) => l.id === id && l.size === size;
function load() {
  try { const saved = JSON.parse(sessionStorage.getItem(KEY)); return Array.isArray(saved) ? saved.filter(valid) : []; } catch { return []; }
}
let lines = load();
function keep(next) {
  lines = next;
  try { sessionStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage blocked: the bag lasts until the page is left */ }
}

export const read = () => lines;
export const count = () => lines.reduce((n, l) => n + l.qty, 0);
export const fits = (id, size) => count() < MAX_ALL && (lines.find(same(id, size))?.qty ?? 0) < MAX_LINE;
export function add(id, size) {
  if (!fits(id, size)) return false;
  const old = lines.find(same(id, size));
  keep(old ? lines.map((l) => (l === old ? { ...l, qty: l.qty + 1 } : l)) : [...lines, { id, size, qty: 1 }]);
  return true;
}
export function less(id, size) { keep(lines.map((l) => (same(id, size)(l) ? { ...l, qty: l.qty - 1 } : l)).filter((l) => l.qty > 0)); }
export function remove(id, size) { keep(lines.filter((l) => !same(id, size)(l))); }
/** Moves a line to another size; an existing line of that size absorbs it.
 * Returns false, changing nothing, when the two together would pass the limit. */
export function resize(id, size, to) {
  const line = lines.find(same(id, size)), other = lines.find(same(id, to));
  if (!line || line === other || !Object.hasOwn(SIZES, to)) return true;
  if (other && other.qty + line.qty > MAX_LINE) return false;
  keep(other ? lines.filter((l) => l !== line).map((l) => (l === other ? { ...l, qty: l.qty + line.qty } : l))
    : lines.map((l) => (l === line ? { ...l, size: to } : l)));
  return true;
}
export const empty = () => keep([]);

/** Whether the server can sell at all. Anything unclear counts as no. */
let asked = null; // once a page load: each ask counts toward the daily request limit
export function open() {
  asked ??= fetch('api/open', { signal: AbortSignal.timeout(8000) }).then((r) => r.json()).then((a) => a.open === true).catch(() => { asked = null; return false; });
  return asked;
}

// Marks a tab that really left for Stripe, so a bare link to #thanks empties nothing.
const WENT = 'lqc-went';
// A trip with "Buy now": its one piece and size. It is never marked as WENT, so the bag stays as it is.
const ONE = 'lqc-one';
const one = () => { try { const l = JSON.parse(sessionStorage.getItem(ONE)); return valid(l) ? l : null; } catch { return null; } };
/** The size this piece was last taken to Stripe in, for a buyer who comes back with the Back button. */
export const tried = (id) => { const l = one(); return l?.id === id ? l.size : null; };
export function paid() {
  try { sessionStorage.removeItem(ONE); if (sessionStorage.getItem(WENT)) { empty(); sessionStorage.removeItem(WENT); } } catch { /* storage blocked: the bag was never saved */ }
}
/** Back from Stripe without paying. Returns the piece of a "Buy now" trip, or null when it was the bag. */
export function backedOut() {
  const was = one();
  try { sessionStorage.removeItem(WENT); sessionStorage.removeItem(ONE); } catch { /* storage blocked */ }
  return was;
}

/** Leaves for Stripe's page, or returns the sentence to show the buyer. single: one piece bought by itself, { id, size, qty: 1 }.
 * stay: asked when the answer is there; true when the buyer has gone on to something else. */
export async function checkout(single = null, stay = () => false) {
  const sorry = 'Checkout did not open. Please try again.';
  try {
    const answer = await fetch('api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(25000),
      body: JSON.stringify({ items: (single ? [single] : lines).map((l) => ({ piece: l.id, size: Number(l.size), qty: l.qty })) }) });
    const { url, error } = await answer.json();
    if (answer.ok && typeof url === 'string' && url.startsWith('https://checkout.stripe.com/')) {
      if (stay()) return null;
      try { if (single) { sessionStorage.setItem(ONE, JSON.stringify(single)); sessionStorage.removeItem(WENT); } else { sessionStorage.setItem(WENT, '1'); sessionStorage.removeItem(ONE); } } catch { /* storage blocked */ }
      location.assign(url); return null;
    }
    return typeof error === 'string' ? error : sorry;
  } catch { return sorry; }
}

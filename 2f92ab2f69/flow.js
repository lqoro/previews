// The one movement of the shop: the garment you tap glides from its place on one page to its place on the next, and everything else fades around it.
// Only place, size and opacity change. Every page and every piece uses this; there is nothing to set for a piece.
const GLIDE = { duration: 560, easing: 'cubic-bezier(.3, .1, .15, 1)' }, FADE = { duration: 200, easing: 'ease-out' }; // the old words are gone before the new ones come

/** A garment's picture on the front page: its middle, and css pixels for each of its 1000 units. */
export function boxOf(pic) { const r = pic.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, z: r.width / 1000 }; }

/** Moves `target`, already in its new place `to`, as if it came from `from`. */
export function fly(target, from, to) {
  const s = from.z / to.z; if (!Number.isFinite(s) || s <= 0) return;
  const r = target.getBoundingClientRect(), ox = to.x - (r.x + r.width / 2), oy = to.y - (r.y + r.height / 2); // the garment's middle is not always the middle of its box
  target.classList.add('flying'); target.getAnimations().filter((a) => a.id === 'glide').forEach((a) => a.cancel());
  const a = target.animate([{ transform: `translate(${from.x - to.x + ox * (1 - s)}px, ${from.y - to.y + oy * (1 - s)}px) scale(${s})` }, { transform: 'none' }], { ...GLIDE, id: 'glide', composite: 'add' });
  if (from.frame) { // it leaves from close to a print: the box that cut it off opens while it goes
    const f = from.frame, x = (v) => (v - from.x) / s + to.x - r.x, y = (v) => (v - from.y) / s + to.y - r.y, wide = target.clientWidth / 5, px = (...v) => `inset(${v.map((n) => `${n.toFixed(1)}px`).join(' ')})`;
    target.animate([{ clipPath: px(y(f.top), r.width - x(f.right), r.height - y(f.bottom), x(f.left)) }, { clipPath: px(-wide, -wide, -wide, -wide) }], { ...GLIDE, id: 'glide' });
  }
  if (target.matches('.basket img')) target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, id: 'glide' }); // the model melts into its small picture
  a.finished.catch(() => {}).then(() => target.classList.remove('flying'));
}

/** Comes in softly, once the old words are gone. */
export const appear = (e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, delay: 160, easing: 'ease-out', fill: 'backwards' });

let last = null;
/** Lifts the old page off, exactly where it stands, so that it can fade over the new one. */
export function swap(main) {
  last?.remove(); const r = main.getBoundingClientRect(), old = document.createElement('div'), inner = document.createElement('div'); old.className = 'old'; old.inert = true; old.setAttribute('aria-hidden', 'true'); inner.className = 'main'; last = old;
  Object.assign(inner.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, minHeight: `${r.height}px` });
  inner.append(...main.childNodes); old.append(inner); document.body.append(old);
  return { hide(id) { const e = inner.querySelector('.hold') ?? inner.querySelector(`[data-id="${id}"]`); if (e) e.style.visibility = 'hidden'; }, // the garment that glides is not left behind
    leave(page, done) {
    old.animate([{ opacity: 1 }, { opacity: 0 }], { ...FADE, fill: 'forwards' }).finished.catch(() => {}).then(() => { old.remove(); if (last === old) last = null; done(); });
    page.querySelectorAll(FADES).forEach(appear);
  } };
}
const FADES = '.words, .look > :not(.hold), .g > :not(.pic), .g > .pic:not(.flying), .basket > :not(ul), .basket li > :not(.flying)';

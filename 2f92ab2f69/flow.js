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

// Comes in softly, once the old words are gone.
const SOFT = { duration: 340, delay: 160, easing: 'ease-out', fill: 'backwards' };
export const appear = (e) => e.animate([{ opacity: 0 }, { opacity: 1 }], SOFT);

/** A small copy of the garment glides to the bag; the garment itself stays. pic: its picture, already standing at `box` (left, top, width, height); goal: the word Bag. */
export function toBag(pic, box, goal) {
  const g = goal.getBoundingClientRect(), x = g.x + g.width / 2 - box.x - box.width / 2, y = g.y + g.height / 2 - box.y - box.height / 2, end = 30 / box.width;
  pic.className = 'gift'; pic.setAttribute('aria-hidden', 'true'); Object.assign(pic.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.width}px`, height: `${box.height}px` }); document.body.append(pic);
  pic.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }], GLIDE.duration);
  pic.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${end})` }], { ...GLIDE, easing: 'cubic-bezier(.45, 0, .25, 1)', fill: 'forwards' }).finished.catch(() => {}).then(() => pic.remove());
}

/** Opens or closes a fold: what stands under it glides to its new place and the words inside fade in. inner: the parts beside the fold, which also move along with `outer`, the parts of the page. */
export function unfold(fold, inner, outer) {
  const all = [...outer, ...inner], tops = () => all.map((e) => e.getBoundingClientRect().top), was = tops();
  for (const e of all) e.getAnimations().filter((a) => a.id === 'fold').forEach((a) => a.cancel());
  fold.open = !fold.open; const now = tops(), by = was.map((t, i) => t - now[i]), words = by[outer.findIndex((e) => e.contains(fold))];
  all.forEach((e, i) => { const d = by[i] - (i < outer.length ? 0 : words); if (Math.abs(d) > .5) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { ...GLIDE, duration: 420, id: 'fold' }); });
  if (fold.open) appear(fold.lastElementChild);
}
const folds = (does) => document.getAnimations().filter((a) => a.id === 'fold' && a.playState !== 'finished').forEach(does);
addEventListener('pointerdown', () => folds((a) => { const t = a.currentTime; a.pause(); a.currentTime = t; }), true); // nothing slips away from under a finger; setting the time stops it now, not a frame later
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => folds((a) => a.play()), true);

let last = null;
/** Lifts the old page off, exactly where it stands, so that it can fade over the new one. */
export function swap(main) {
  last?.remove(); const r = main.getBoundingClientRect(), old = document.createElement('div'), inner = document.createElement('div'); old.className = 'old'; old.inert = true; old.setAttribute('aria-hidden', 'true'); inner.className = 'main'; last = old;
  Object.assign(inner.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, minHeight: `${r.height}px` });
  inner.append(...main.childNodes); old.append(inner); document.body.append(old);
  return { hide(id) { const own = inner.querySelector(`[data-id="${id}"]`), e = own?.closest('.hold') ?? own; if (e) e.style.visibility = 'hidden'; }, // the garment that glides is not left behind
    leave(page, done) {
    old.animate([{ opacity: 1 }, { opacity: 0 }], { ...FADE, fill: 'forwards' }).finished.catch(() => {}).then(() => { old.remove(); if (last === old) last = null; done(); });
    page.querySelectorAll(FADES).forEach(appear);
    page.querySelectorAll('.basket ul, .basket li').forEach((e) => e.animate([{ borderColor: 'transparent' }, {}], SOFT)); // the thin lines come with the words; the lists themselves cannot fade, a garment glides inside them
  } };
}
const FADES = '.words, .look > :not(.hold), .g > :not(.pic), .g > .pic:not(.flying), .basket > :not(ul), .basket li > :not(.flying)';

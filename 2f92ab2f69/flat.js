// The photos of a piece: a front and a back picture, and any side in between that a view needs, under one camera. Close up, the print comes from a second, sharper picture. No fake turn: one side melts into the other.
import { W, H, smooth } from './path.js';
const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return typeof createImageBitmap === 'function' ? createImageBitmap(i) : i; };
const OVER = 40; // degrees over which one side melts into the next, halfway between the two; by then the camera is back out

const most = (sides, degrees) => mixOf(sides, degrees).sort((a, b) => b[1] - a[1])[0][0]; // the photo that shows most there
/** Which photos show at a place on the way round, and how much of each: [[side, part]], one or two that add up to 1. sides: [[name, its angle]], growing from 0. */
export const mixOf = (sides, degrees) => {
  const d = ((degrees % 360) + 360) % 360, i = sides.findLastIndex(([, at]) => at <= d), [a, from] = sides[i], [b, to] = sides[i + 1] ?? [sides[0][0], 360];
  const part = smooth((d - (from + to - OVER) / 2) / OVER); return [[a, 1 - part], [b, part]].filter(([, much]) => much > 0);
};

export class Flat {
  fresh = false; #pics = {}; #come = {}; #sharp = {}; #asked = false; #gone = false;
  /** sides: [['back', 0], ['front', 180]], each photo and its angle, the first one opens; any more between them are extras: the piece also works without. near: { back: [left, top, right, bottom] } in picture units. shade: a white garment gets a soft edge on the light page. */
  constructor(canvas, id, sides, near, shade) { Object.assign(this, { canvas, id, sides, all: sides, boxes: near, shade }); this.ctx = canvas.getContext('2d'); }
  async start() { if (!this.ctx) throw Error('no canvas'); await Promise.all(this.sides.map(async (side) => { const [s, at] = side; let p; try { p = await load(`img/${this.id}-${s}.webp`); } catch (e) { if (at % 180 === 0) throw e; this.sides = this.sides.filter((o) => o !== side); this.fresh = true; return; } if (this.#gone) { p.close?.(); return; } if (this.shade) this.#pics[`${s}-edge`] = this.#edge(p); this.#pics[s] = p; this.fresh = true; })); } // each side works as soon as it is here
  /** The sharp prints: fetched once, after the piece is on the screen. Without them the first pictures stay, only softer. */
  near() {
    if (this.#asked || !this.#pics[this.sides[0][0]]) return; this.#asked = true;
    for (const s of Object.keys(this.boxes)) load(`img/near/${this.id}-${s}.webp`).then((p) => { this.#come[s] = p; this.fresh = true; }).catch(() => { this.#asked = false; });
  }
  #edge(pic) { // only the shadow of the garment, drawn once
    const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), far = 2 * W;
    for (const [color, blur, down] of [['#0000002e', 3, 0], ['#00000014', 14, 8]]) { Object.assign(x, { shadowColor: color, shadowBlur: blur, shadowOffsetX: far, shadowOffsetY: down }); x.drawImage(pic, -far, 0, W, H); }
    return c;
  }
  #side(s, part, close, light) {
    const { ctx } = this; ctx.globalAlpha = part;
    if (light && this.#pics[`${s}-edge`]) ctx.drawImage(this.#pics[`${s}-edge`], 0, 0, W, H);
    ctx.drawImage(this.#pics[s], 0, 0, W, H);
    const on = part === 1 && this.#sharp[s] ? smooth((close - 1.15) / .4) : 0; if (!on) return;
    const [l, t, r, b] = this.boxes[s]; ctx.globalAlpha = on; ctx.drawImage(this.#sharp[s], l, t, r - l, b - t);
  }
  /** Is the photo for the view at this angle here? */
  has(degrees) { return !!this.#pics[most(this.sides, degrees)]; }
  /** Did that photo fail to come? Then another side stands in for it. */
  lacks(degrees) { return !this.sides.some(([s]) => s === most(this.all, degrees)); }
  paint(cam, turned, { wide, high, k, close, resting }) {
    const { ctx, canvas } = this, w = Math.round(wide * k), h = Math.round(high * k), light = document.documentElement.dataset.mode !== 'dark', show = mixOf(this.sides, turned); if (show.some(([s]) => !this.#pics[s])) return false;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h); ctx.imageSmoothingQuality = 'high';
    ctx.setTransform(cam.z * k, 0, 0, cam.z * k, w / 2 - cam.x * cam.z * k, h / 2 - cam.y * cam.z * k);
    if (resting) for (const [s, p] of Object.entries(this.#come)) { const [l, t, r, b] = this.boxes[s]; ctx.globalAlpha = .01; ctx.drawImage(p, l, t, r - l, b - t); this.#sharp[s] = p; delete this.#come[s]; } // made ready under the garment, never in the middle of a swipe
    show.forEach(([s, part], i) => { if (i) ctx.globalCompositeOperation = 'lighter'; this.#side(s, part, close, light); }); // the parts add up to one whole garment
    ctx.globalAlpha = 1; this.fresh = Object.keys(this.#come).length > 0; return true;
  }
  stop() { this.#gone = true; for (const p of [...Object.values(this.#pics), ...Object.values(this.#sharp), ...Object.values(this.#come)]) p.close?.(); this.#pics = {}; this.#sharp = {}; this.#come = {}; }
}

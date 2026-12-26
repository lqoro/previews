// The tees and the crewneck: a front and a back picture under one camera. Close up, the print comes from a second, sharper picture. No fake turn: one side melts into the other.
import { W, H, smooth } from './path.js';
const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return typeof createImageBitmap === 'function' ? createImageBitmap(i) : i; };
const FROM = 70, OVER = 40; // degrees of the way round at which one side starts to melt into the other, and for how long; by then the camera is back out

/** How much of the second side shows at a place on the way round, 0 to 1. */
export const otherSide = (degrees) => { const d = ((degrees % 360) + 360) % 360; return d < 180 ? smooth((d - FROM) / OVER) : 1 - smooth((d - 180 - FROM) / OVER); };

export class Flat {
  fresh = false; #pics = {}; #come = {}; #sharp = {}; #asked = false; #gone = false;
  /** sides: ['back', 'front'], the first one opens. near: { back: [left, top, right, bottom] } in picture units. shade: a white garment gets a soft edge on the light page. */
  constructor(canvas, id, sides, near, shade) { Object.assign(this, { canvas, id, sides, boxes: near, shade }); this.ctx = canvas.getContext('2d'); }
  async start() { if (!this.ctx) throw Error('no canvas'); await Promise.all(this.sides.map(async (s) => { const p = await load(`img/${this.id}-${s}.webp`); if (this.#gone) { p.close?.(); return; } if (this.shade) this.#pics[`${s}-edge`] = this.#edge(p); this.#pics[s] = p; this.fresh = true; })); } // each side works as soon as it is here
  /** The sharp prints: fetched once, after the piece is on the screen. Without them the first pictures stay, only softer. */
  near() {
    if (this.#asked || !this.#pics[this.sides[0]]) return; this.#asked = true;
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
  has(degrees) { return !!this.#pics[this.sides[otherSide(degrees) > .5 ? 1 : 0]]; }
  paint(cam, turned, { wide, high, k, close, resting }) {
    const { ctx, canvas, sides } = this, w = Math.round(wide * k), h = Math.round(high * k), light = document.documentElement.dataset.mode !== 'dark', other = otherSide(turned); if ((other < 1 && !this.#pics[sides[0]]) || (other > 0 && !this.#pics[sides[1]])) return false;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h); ctx.imageSmoothingQuality = 'high';
    ctx.setTransform(cam.z * k, 0, 0, cam.z * k, w / 2 - cam.x * cam.z * k, h / 2 - cam.y * cam.z * k);
    if (resting) for (const [s, p] of Object.entries(this.#come)) { const [l, t, r, b] = this.boxes[s]; ctx.globalAlpha = .01; ctx.drawImage(p, l, t, r - l, b - t); this.#sharp[s] = p; delete this.#come[s]; } // made ready under the garment, never in the middle of a swipe
    if (other < 1) this.#side(sides[0], 1 - other, close, light);
    if (other > 0) { if (other < 1) ctx.globalCompositeOperation = 'lighter'; this.#side(sides[1], other, close, light); } // the two parts add up to one whole garment
    ctx.globalAlpha = 1; this.fresh = Object.keys(this.#come).length > 0; return true;
  }
  stop() { this.#gone = true; for (const p of [...Object.values(this.#pics), ...Object.values(this.#sharp), ...Object.values(this.#come)]) p.close?.(); this.#pics = {}; this.#sharp = {}; this.#come = {}; }
}

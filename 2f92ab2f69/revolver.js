// The revolver ring of a piece's colors. Hidden at rest. A color tap fades the other jackets in, the ring turns the short way until the chosen one is in front, and a moment after the last turn they fade out.
// While it shows, this one canvas draws every jacket, also the front one, at the very place and size of the opened piece (look.box()), so nothing jumps when it takes over or hands back. Decoration only: the dots are the controls.
import { artOf } from './colorway.js';
import { short } from './look.js';

const TURN_MS = 700, FADE_IN_MS = 180, HOLD_MS = 1200, FADE_OUT_MS = 280;
const FILL = .81, SQUARE = 1160; // as in spin.js: how much of its square a garment fills; that square, in units of the 1000 x 1250 picture
const SMOOTH = 1.3, MOST = 1365; // front jacket drawn this much larger than shown, for smooth edges; most dots a side
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

export class Revolver {
  angle = 0; from = 0; goal = 0; turnAt = 0; hideAt = 0; fade = 0; active = false; ready = false; coming = null;
  /** landed(): the opened piece already wears the chosen color, so it can take over from the ring. */
  constructor({ id, front, colors, spin, hold, el, landed }) {
    Object.assign(this, { id, front, colors, spin, hold, landed });
    this.canvas = el('canvas.ring-gl'); this.ctx = this.canvas.getContext('2d');
    this.stage = el('div.ring-stage', { 'aria-hidden': 'true' }, this.canvas); this.stage.style.opacity = '0';
  }
  /** True while the ring draws the front jacket too. */
  get shown() { return this.fade > 0; }
  /** The small models. One promise, so a tap while they load waits for the same ones; after a failure the next tap tries again. Then, quietly, the large ones, one after the other. */
  loadAll() {
    if (!this.spin) return Promise.resolve();
    return this.coming ??= (async () => {
      await this.spin.load(this.front).catch(() => {});
      await Promise.all(this.colors.map((c) => this.spin.load(`lite/${artOf(this.id, c.id)}`)));
      this.ready = true; this.sharpen();
    })().catch((e) => { this.coming = null; console.warn('Ring models skipped:', e.message); });
  }
  async sharpen() { for (const c of this.colors) { if (!this.stage.isConnected) return; await this.spin.load(artOf(this.id, c.id)).catch(() => {}); } }
  place(index) { this.angle = this.goal = -index * (360 / this.colors.length); }
  /** Turns until color `index` is in front, from wherever the ring is now. Without its models the color changes without a ring. */
  to(index) {
    if (!this.ready) { this.place(index); return; }
    const now = performance.now(), idle = !this.fade;
    this.active = true; this.hideAt = 0; this.from = this.angle;
    this.goal = this.angle + short(-index * (360 / this.colors.length) - this.angle); this.turnAt = now + (idle ? FADE_IN_MS : 0);
  }
  /** Gone at once: a swipe, Pause, a close-up. */
  hide() { this.active = false; this.hideAt = this.turnAt = 0; this.angle = this.goal; this.fade = 0; this.show(false); }
  show(on) { this.stage.style.opacity = on ? '1' : '0'; this.hold.classList.toggle('revolving', on); }
  /** One frame. box: where the opened piece stands now; turned: its angle. True when the opened piece has to draw itself again. */
  tick(dt, now, box, turned) {
    if (!this.active && !this.fade) return false;
    if (!box) { this.hide(); return true; }
    if (this.turnAt && now >= this.turnAt) {
      const t = (now - this.turnAt) / TURN_MS;
      if (t >= 1) { this.angle = this.goal; this.turnAt = 0; this.hideAt = now + HOLD_MS; } else this.angle = mix(this.from, this.goal, smooth(t));
    } else if (this.hideAt && now >= this.hideAt && this.landed()) { this.active = false; this.hideAt = 0; }
    this.fade = Math.max(0, Math.min(1, this.fade + dt * 1000 / (this.active ? FADE_IN_MS : -FADE_OUT_MS)));
    if (!this.fade) { this.show(false); return true; }
    this.draw(box, turned); this.show(true); return false;
  }
  draw(box, turned) {
    const { stage, canvas, ctx } = this, w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    const dots = Math.min(3, devicePixelRatio || 1), cw = Math.round(w * dots), ch = Math.round(h * dots);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } else ctx.clearRect(0, 0, cw, ch);
    const s = stage.getBoundingClientRect(), hold = this.hold.getBoundingClientRect(), full = SQUARE * box.z, frontX = box.x - s.x, frontY = box.y - s.y, wide = full * FILL;
    const side = Math.min(wide * .54, w * .33, 215), back = side * .77, reach = Math.min(w * .46 - side * .4, wide * .65); // the ring behind: sizes and places from the owner's drawing
    const top = hold.y - s.y, low = Math.max(8 + side * .5, top + hold.height * .12), rise = Math.min(Math.max(0, low - 8 - back * .5), side * .62);
    const dark = document.documentElement.dataset.mode === 'dark', dim = dark ? .9 : .66, near = dark ? .96 : .78;
    const list = this.colors.map((c, i) => {
      const a = (i * 360 / this.colors.length + this.angle) * Math.PI / 180, depth = Math.cos(a), f = Math.max(0, depth) ** 2; // depth: 1 in front, 0 aside, -1 behind; f: how far it has come to the front
      const small = mix(back, side, Math.min(1, depth + 1)), y = low - (1 - Math.max(-1, Math.min(1, depth))) * .5 * rise;
      return { art: artOf(this.id, c.id), depth, size: mix(small, full, f), x: mix(w / 2 + Math.sin(a) * reach, frontX, f), y: mix(y, frontY, f), alpha: mix(mix(dim, near, Math.max(0, depth + 1) / 2) * this.fade, 1, smooth(f * 3)) };
    }).sort((a, b) => b.depth - a.depth);
    const big = Math.min(MOST, Math.round(full * dots * SMOOTH)), at = this.spin.ring(list.map((j, i) => [i < 1 && this.spin.has(j.art) ? j.art : `lite/${j.art}`, turned]), big);
    ctx.imageSmoothingQuality = 'high';
    for (let i = list.length - 1; i >= 0; i -= 1) { const j = list[i], d = j.size * dots; ctx.globalAlpha = j.alpha; ctx.drawImage(this.spin.canvas, ...at[i], j.x * dots - d / 2, j.y * dots - d / 2, d, d); }
    ctx.globalAlpha = 1;
  }
}

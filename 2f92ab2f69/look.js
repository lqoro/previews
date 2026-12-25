// The opened piece: one camera on one path. A finger, a tap, the keys, the dashes and the slow spin all move the same place on it.
import { W, H, mix, smooth } from './path.js';
const REST_MS = 2000, EASE_IN_MS = 900, STEP_MS = 700, MORE_MS = 260, TURN_MS = 1500, UNWIND = 0.55, LEVEL_MS = 700, FLICK = 0.35, ON = 0.3, ON_STILL = 0.1, TRAIL_MS = 90, SOFT = 13, SOFT_TURN = 8, BOB = 0.018, BOB_S = 6, LINGER = 0.45;
/** Degrees each second: slower where the print shows, faster past the plain side. One turn takes `seconds`. */
export const pace = (seconds, at) => 360 / seconds / (1 + LINGER * Math.cos((at * Math.PI) / 180));

const short = (degrees) => ((((degrees + 180) % 360) + 360) % 360) - 180; // the short way round
const give = (over) => 0.05 * (1 - Math.exp(-over / 0.25));

export class Look {
  s = 0; v = 0; mode = 'rest'; since = 0; extra = 0; unwind = null; clock = 0; last = ''; turned = 0; 
  /** painter draws one camera at one angle; whole() is the width of the whole piece in css pixels; tell(stop number) is called when the nearest stop changes. */
  constructor({ hold, painter, path, whole, seconds, still, tell, onfirst }) {
    Object.assign(this, { hold, painter, path, whole, seconds, still, tell, onfirst }); this.since = performance.now();
  }
  /* ---------- moving ---------- */
  rest(now = performance.now()) { this.mode = 'rest'; this.v = 0; this.since = now; if (this.unwind && !this.unwind.start && Math.abs(this.extra) < 0.5) { this.extra = 0; this.unwind = null; } }
  /** Opened at another angle: eases back to the print by the short way. */
  level(degrees) { const e = short(degrees); if (Math.abs(e) > 0.5) { this.extra = e; this.unwind = { from: e, start: performance.now(), ms: LEVEL_MS + Math.abs(e) * 5 }; } }
  /** A finger or a key takes over: the angle of the slow spin is kept and given back along the way. */
  take() {
    this.painter.near(); // the sharp close-ups, if they are not here yet
    if (this.unwind && !this.unwind.start) return; // caught in mid-glide: the way back goes on
    this.extra = short(this.extra); this.unwind = { from: this.extra, at: this.s };
  }
  grab(e) { const to = this.mode === 'go' ? this.ride.to : this.mode === 'settle' ? this.goal : null, at = to !== null && Math.abs(to - this.s) < 0.2 ? to : this.s; this.take(); this.mode = 'grip'; this.v = 0; this.grip = { id: e.pointerId, x: e.clientX, y: e.clientY, since: e.timeStamp, s: this.s, to, low: this.path.next(at, -1), high: this.path.next(at, 1), wide: Math.min(this.hold.clientWidth, this.hold.clientHeight * 0.78) || 1, far: 0 }; this.trail = [[e.timeStamp, e.clientX]]; }
  drag(e) {
    const g = this.grip; if (g?.id !== e.pointerId) return;
    g.far = Math.max(g.far, Math.abs(e.clientX - g.x)); this.trail = [...this.trail.filter(([t]) => e.timeStamp - t < TRAIL_MS), [e.timeStamp, e.clientX]];
    let s = g.s - (e.clientX - g.x) / g.wide; // one to one with the finger, up to the next stop; past it only a little gives
    if (s > g.high) s = g.high + give(s - g.high); else if (s < g.low) s = g.low - give(g.low - s);
    g.now = s; if (!this.still) this.s = s; // with less motion the view changes once, when the finger lifts
  }
  /** Lets go: a tap goes to the next stop, a flick one stop further, anything else softly to the nearest. */
  drop(e) {
    const g = this.grip; if (g?.id !== e.pointerId) return false;
    this.grip = null;
    if (e.type === 'pointerup' && g.far < 6 && e.timeStamp - g.since < 400) { this.go(this.path.next(g.to ?? this.s, 1)); return true; }
    const [t, x] = this.trail.find(([at]) => e.timeStamp - at < TRAIL_MS) ?? [0, e.clientX], time = (e.timeStamp - t) / 1000;
    this.v = e.type !== 'pointerup' || time < 0.008 ? 0 : Math.max(-4, Math.min(4, -(e.clientX - x) / g.wide / time));
    const on = this.still ? ON_STILL : ON, went = (g.now ?? this.s) - g.s, to = Math.abs(this.v) > FLICK ? this.path.next(this.s, this.v) : went > on ? g.high : went < -on ? g.low : this.path.nearest(this.s); // the same short swipe moves on, on every leg
    this.goal = Math.max(g.low, Math.min(g.high, to)); // one drag, one stop
    if (this.still) { this.s = this.goal; this.rest(); return false; }
    this.mode = 'settle'; return false;
  }
  /** Goes to a place by itself, along the path, in one soft move. */
  go(to) {
    this.take();
    if (this.still) { this.s = to; this.extra = 0; this.unwind = null; return this.rest(); }
    if (Math.abs(to - this.s) < 0.001) { this.s = to; this.rest(); return this.level(this.extra); } // already at this stop: only the slow spin is given back
    const legs = Math.abs(to - this.s) / 0.6, turns = legs > 1.5 || Math.abs(this.path.turn(to) - this.path.turn(this.s)) > 90;
    this.mode = 'go'; this.ride = { from: this.s, to, start: performance.now(), ms: Math.max(STEP_MS + Math.max(0, legs - 1) * MORE_MS, turns ? TURN_MS : 0) };
  }
  step(way) { this.go(this.path.next(this.mode === 'go' ? this.ride.to : this.path.nearest(this.s), way)); }
  goTo(i) { this.go(this.path.to(i, this.s)); }
  tick(dt, now, paused) {
    const { path } = this;
    if (this.mode === 'go') { const t = (now - this.ride.start) / this.ride.ms; this.s = mix(this.ride.from, this.ride.to, smooth(t)); if (t >= 1) { this.s = this.ride.to; this.rest(now); } }
    else if (this.mode === 'settle') { // a spring without bounce
      const k = Math.abs(this.goal - this.s) > 0.45 ? SOFT_TURN : SOFT, d = this.s - this.goal, c = this.v + k * d, x = Math.exp(-k * dt);
      this.s = this.goal + (d + c * dt) * x; this.v = (this.v - k * c * dt) * x;
      if ((this.s - this.goal) * d <= 0 || (Math.abs(this.s - this.goal) < 0.0006 && Math.abs(this.v) < 0.01)) { this.s = this.goal; this.rest(now); }
    } else if (this.mode === 'rest' && !paused && !this.still && this.seconds && now - this.since > REST_MS && !this.unwind?.start && !path.stops[path.index(this.s)].w) {
      this.unwind = null; this.extra = (this.extra + pace(this.seconds, this.turned) * Math.min(1, (now - this.since - REST_MS) / EASE_IN_MS) * dt) % 360;
    }
    if (this.unwind?.start) { const t = (now - this.unwind.start) / this.unwind.ms; this.extra = this.unwind.from * (1 - smooth(t)); if (t >= 1) { this.extra = 0; this.unwind = null; } }
    else if (this.unwind) { this.extra = this.unwind.from * (1 - smooth(Math.abs(this.s - this.unwind.at) / UNWIND)); }
    if (!paused && !this.still) this.clock += dt;
    this.turned = path.turn(this.s) + this.extra;
    const i = path.index(this.s); if (i !== this.stop) { this.stop = i; this.tell(i); }
    this.draw();
  }
  /* ---------- drawing ---------- */
  draw() {
    const { hold, painter, path } = this, wide = hold.clientWidth, high = hold.clientHeight, whole = this.whole() / W, k = Math.min(3, devicePixelRatio || 1);
    if (!wide || !high || !whole) return;
    const cam = path.camera(this.s, wide, high, whole), calm = Math.max(0, 1 - Math.log(cam.z / whole) * 2.5);
    cam.y += Math.sin((this.clock * Math.PI) / BOB_S) * BOB * H * calm; // hovers only while the whole piece shows
    const key = [cam.x, cam.y, cam.z, this.turned, wide, high, k].map((v) => v.toFixed(3)).join();
    if (key === this.last && !painter.fresh) return;
    painter.fresh = false; if (painter.paint(cam, this.turned, { wide, high, k, close: cam.z / whole, resting: this.mode === 'rest' })) { this.last = key; this.onfirst?.(); this.onfirst = null; }
  }
}

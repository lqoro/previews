// The opened piece: one camera on one path. A finger, a tap, the keys and the dashes move the same place on it, round and round without an end; left alone, the piece turns by itself.
import { W, H, mix, smooth } from './path.js';
import { Idle } from './turn.js';
const STEP_MS = 700, MORE_MS = 260, TURN_MS = 1500, LEVEL_MS = 700, FLICK = 0.35, ON = 0.3, ON_STILL = 0.1, TRAIL_MS = 90, SOFT = 13, SOFT_TURN = 8, BOB = 0.018, BOB_S = 6;
export const short = (degrees) => ((((degrees + 180) % 360) + 360) % 360) - 180; // the short way round
const give = (over) => 0.05 * (1 - Math.exp(-over / 0.25));

export class Look {
  s = 0; v = 0; mode = 'rest'; away = false; idle = null; incoming = null; loose = false; touched = false; extra = 0; unwind = null; clock = 0; lift = 0; last = ''; turned = 0; held = false; before = 0;
  /** painter draws one camera at one angle; whole() is the width of the whole piece in css pixels; tell(stop number) is called when the nearest stop changes. */
  constructor({ id, hold, painter, path, whole, still, tell, onfirst }) {
    Object.assign(this, { id, hold, painter, path, whole, still, tell, onfirst });
  }
  /* ---------- moving ---------- */
  rest() { this.mode = 'rest'; this.v = 0; if (this.unwind && !this.unwind.start && Math.abs(this.extra) < 0.5) { this.extra = 0; this.unwind = null; } }
  /** The model is here: from now on it turns by itself whenever it is left alone. */
  enter(turning) { if (!this.still) this.idle = new Idle(this.touched, turning && !this.touched); }
  get turning() { return !!this.idle; }
  /** Where the whole garment would be on the screen now: its middle, and css pixels for each picture unit. frame: close to a print, the box that cuts it off. */
  box() { const r = this.hold.getBoundingClientRect(), wide = this.hold.clientWidth, high = this.hold.clientHeight, q = r.width / wide, c = this.path.camera(this.s, wide, high, this.whole() / W); return { x: r.x + r.width / 2 + (W / 2 - c.x) * c.z * q, y: r.y + r.height / 2 + (H / 2 - c.y - this.lift) * c.z * q, z: c.z * q, frame: c.z * W > this.whole() * 1.05 ? r : null }; }
  /** loose: it has turned away from its stop by itself, so the stop's name does not fit. */
  free(on) { if (this.loose !== on) { this.loose = on; this.tell(this.stop); } }
  /** Eases back to the print by the short way. */
  level(degrees) { const e = short(degrees); if (Math.abs(e) > 0.5) { this.extra = e; this.unwind = { from: e, start: performance.now(), ms: LEVEL_MS + Math.abs(e) * 5 }; } }
  /** A finger or a key takes over: the angle it has turned to is kept and melts into the way to the next stop, always round the short way and never back and forth. */
  take() {
    this.touched = true; this.free(false); this.painter.near(); // the sharp close-ups, if they are not here yet
    if (this.unwind && !this.unwind.start) return; // caught in mid-glide: the way back goes on
    const at = this.s, way = (to) => { const far = this.path.total(to) - this.path.total(at); return { far, from: far - short(far - this.extra), long: Math.abs(to - at) }; };
    this.unwind = { at, on: way(this.path.next(at, 1)), back: way(this.path.next(at, -1)) };
  }
  /** Where it is on its way to; null when it stands still. */
  get aim() { return this.mode === 'go' ? this.ride.to : this.mode === 'settle' ? this.goal : null; }
  grab(e) { const to = this.aim, at = to !== null && Math.abs(to - this.s) < 0.2 ? to : this.s; this.take(); this.mode = 'grip'; this.v = 0; this.grip = { id: e.pointerId, x: e.clientX, y: e.clientY, since: e.timeStamp, s: this.s, to, low: this.path.next(at, -1), high: this.path.next(at, 1), wide: Math.min(this.hold.clientWidth, this.hold.clientHeight * 0.78) || 1, far: 0 }; this.trail = [[e.timeStamp, e.clientX]]; }
  drag(e) {
    const g = this.grip; if (g?.id !== e.pointerId) return;
    g.far = Math.max(g.far, Math.abs(e.clientX - g.x)); this.trail = [...this.trail.filter(([t]) => e.timeStamp - t < TRAIL_MS), [e.timeStamp, e.clientX]];
    let s = g.s - (e.clientX - g.x) / g.wide; // one to one with the finger, up to the next stop; past it only a little gives
    if (s > g.high) s = g.high + give(s - g.high); else if (s < g.low) s = g.low - give(g.low - s);
    g.now = s; if (this.onfirst) { g.early = true; return; } if (g.early) { g.early = false; g.x = e.clientX; return; } // nothing to move yet; once there is, it moves on from here
    if (!this.still) this.s = s; // with less motion the view changes once, when the finger lifts
  }
  /** Lets go: a tap goes to the next stop, a flick one stop further, anything else softly to the nearest. */
  drop(e) {
    const g = this.grip; if (g?.id !== e.pointerId) return false;
    this.grip = null;
    if (e.type === 'pointerup' && g.far < 6 && e.timeStamp - g.since < 400) { this.go(this.path.next(g.to ?? this.s, 1)); return true; }
    const [t, x] = this.trail.find(([at]) => e.timeStamp - at < TRAIL_MS) ?? [0, e.clientX], time = (e.timeStamp - t) / 1000;
    this.v = e.type !== 'pointerup' || time < 0.008 ? 0 : Math.max(-4, Math.min(4, -(e.clientX - x) / g.wide / time));
    const on = this.still ? ON_STILL : ON, went = (g.now ?? this.s) - g.s, to = Math.abs(this.v) > FLICK ? this.path.next(this.s, this.v) : went > on ? g.high : went < -on ? g.low : this.path.nearest(this.s); // the same short swipe moves on, on every leg
    this.goal = this.still && e.type !== 'pointerup' ? this.path.nearest(g.s) : Math.max(g.low, Math.min(g.high, to)); // one drag, one stop; none when the page took the finger to scroll
    if (g.to !== null && Math.abs(this.v) > FLICK && Math.sign(g.to - g.s) === Math.sign(this.v)) this.goal = this.path.next(g.to, this.v); // quick swipes one after the other: each is one more view
    if (this.still) { this.s = this.goal; this.rest(); return false; }
    this.mode = 'settle'; return false;
  }
  /** Goes to a place by itself, along the path, in one soft move. */
  go(to) {
    this.take();
    if (this.still) { this.s = to; this.extra = 0; this.unwind = null; return this.rest(); }
    if (Math.abs(to - this.s) < 0.001) { this.s = to; this.rest(); return this.level(this.extra); } // already at this stop: only the first turn is given back
    const legs = Math.abs(to - this.s) / 0.6, turns = legs > 1.5 || Math.abs(this.extra) > 90 || Math.abs(this.path.turn(to) - this.path.turn(this.s)) > 90;
    this.mode = 'go'; this.ride = { from: this.s, to, start: performance.now(), ms: Math.max(STEP_MS + Math.max(0, legs - 1) * MORE_MS, turns ? TURN_MS : 0) };
  }
  step(way) { this.go(this.path.next(this.aim ?? this.path.nearest(this.s), way)); } // counted from where it is going, so every quick tap is one view
  goTo(i) { this.go(this.path.to(i, this.s)); }
  tick(dt, now, paused) {
    if (this.away) return; // scrolled off the screen
    const { path } = this, was = { mode: this.mode, s: this.s, v: this.v, extra: this.extra, unwind: this.unwind }, gone = Math.min(100, now - this.before); this.before = now;
    if (this.mode === 'go') { const t = (now - this.ride.start) / this.ride.ms; this.s = mix(this.ride.from, this.ride.to, smooth(t)); if (t >= 1) { this.s = this.ride.to; this.rest(); } }
    else if (this.mode === 'settle') { // a spring without bounce
      const k = Math.abs(this.goal - this.s) > 0.45 || Math.abs(this.extra) > 60 ? SOFT_TURN : SOFT, d = this.s - this.goal, c = this.v + k * d, x = Math.exp(-k * dt);
      this.s = this.goal + (d + c * dt) * x; this.v = (this.v - k * c * dt) * x;
      if ((this.s - this.goal) * d <= 0 || (Math.abs(this.s - this.goal) < 0.0006 && Math.abs(this.v) < 0.01)) { this.s = this.goal; this.rest(); }
    }
    if (this.unwind?.start) { const t = (now - this.unwind.start) / this.unwind.ms; this.extra = this.unwind.from * (1 - smooth(t)); if (t >= 1) { this.extra = 0; this.unwind = null; } }
    else if (this.unwind) { const { at, on, back } = this.unwind, w = this.s >= at ? on : back; this.extra = w.from * (1 - (Math.abs(w.far) > 45 ? Math.min(1, Math.max(0, (path.total(this.s) - path.total(at)) / w.far)) : Math.min(1, Math.abs(this.s - at) / w.long))); }
    const whole = this.mode === 'rest' && !path.stops[path.index(this.s)].w, free = whole && !this.unwind?.start; // close to a print it holds still, so the print stays in view
    if (this.incoming && (whole || this.held || (this.mode === 'rest' && this.painter.lacks?.(path.turn(this.s))))) { const take = this.incoming; this.incoming = null; take(); } // the 3D is here: it takes over where the photo and the model look the same
    if (this.idle && (!paused || !free)) { const by = this.idle.step(dt, free); if (by) { this.unwind = null; this.extra = short(this.extra + by); this.free(true); } }
    if (!paused && !this.still && !this.onfirst) this.clock += dt; // hovers from the moment it is drawn, so it starts where the still picture was
    this.turned = path.turn(this.s) + this.extra;
    this.held = this.draw() === false;
    if (this.held) { Object.assign(this, was); if (this.mode === 'go') this.ride.start += gone; if (this.unwind?.start) this.unwind.start += gone; return; } // its photo is not here yet: the movement waits, and so does the name
    const i = path.index(this.s); if (i !== this.stop && this.painter.has?.(path.stops[i].turn) !== false) { // no name before its photo is here
      this.stop = i; this.tell(i); }
  }
  /* ---------- drawing ---------- */
  /** False when the picture for this view is not here yet. */
  draw() {
    const { hold, painter, path } = this, wide = hold.clientWidth, high = hold.clientHeight, whole = this.whole() / W, k = Math.min(3, devicePixelRatio || 1);
    if (!wide || !high || !whole) return;
    const cam = path.camera(this.s, wide, high, whole), calm = Math.max(0, 1 - Math.log(cam.z / whole) * 2.5);
    cam.y += this.lift = Math.sin((this.clock * Math.PI) / BOB_S) * BOB * H * calm; // hovers only while the whole piece shows
    const key = [cam.x, cam.y, cam.z, this.turned, wide, high, k].map((v) => v.toFixed(3)).join();
    if (key === this.last && !painter.fresh) return;
    painter.fresh = false; if (painter.paint(cam, this.turned, { wide, high, k, close: cam.z / whole, resting: this.mode === 'rest', loose: this.loose })) { this.last = key; this.onfirst?.(); this.onfirst = null; return true; }
    return false;
  }
}

// One continuous path around a piece: the full design, its sections one after the other, the plain side, and on around to the full design again.
// Places on it are measured in picture widths of finger travel. Angles in degrees; a finger to the left moves forward.
export const W = 1000, H = 1250, mix = (a, b, t) => a + (b - a) * t; // the size of every shop picture; stops are measured in it
const SECTION = 0.6, HALF_TURN = 1.2, PULL_BACK = 0.55, HOLD = 0.25; // leaving the last section, the whole piece is in view before it has turned far
export const smooth = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

/** The camera for a stop in a box: its middle, and css pixels for each picture unit. `whole` is that number when the whole piece shows. */
export function frame({ x = W / 2, y = H / 2, w }, wide, high, whole) {
  return { x, y, z: w ? Math.min(wide / w, high / (w * 1.25)) : whole };
}
/** Between two cameras: zooms towards the next section, or pulls back a little while it travels along the print. */
function between(a, b, t, wide) {
  const e = smooth(t), z = Math.exp(mix(Math.log(a.z), Math.log(b.z), e));
  const near = Math.abs(1 / a.z - 1 / b.z) * Math.min(a.z, b.z);
  const along = near < 0.02 ? e : (1 / a.z - 1 / z) / (1 / a.z - 1 / b.z), part = Math.min(1, near / 0.5); // a straight zoom keeps one point still
  const away = (Math.hypot(a.x - b.x, a.y - b.y) * Math.min(a.z, b.z)) / wide; // in screens
  const far = Math.max(Math.min(1, away) * (1 - part), Math.min(1, Math.max(0, away - 1) * 2.2)), go = mix(e, along, part * (1 - far)); // two sections far apart: one of them stays in view
  return { x: mix(a.x, b.x, go), y: mix(a.y, b.y, go), z: z * (1 - 0.32 * far * Math.sin(Math.PI * e)) };
}

export class Path {
  /** stops: [{ name, turn, x, y, w }]. `turn` grows from 0; after the last stop the piece turns on to 360. */
  constructor(stops) {
    this.stops = stops; this.marks = [0];
    stops.forEach((s, i) => this.marks.push(this.marks[i] + ((stops[i + 1]?.turn ?? 360) - s.turn > 45 ? HALF_TURN : SECTION)));
    this.length = this.marks[stops.length];
  }
  wrap(s) { return ((s % this.length) + this.length + 1e-9) % this.length; }
  leg(s) { const p = this.wrap(s); let i = this.stops.length - 1; while (p < this.marks[i]) i--; return [i, (p - this.marks[i]) / (this.marks[i + 1] - this.marks[i])]; }
  /** Leaving the last section for the long turn, the camera pulls back first and the turn follows. */
  turn(s) { const [i, t] = this.leg(s), a = this.stops[i], b = this.stops[i + 1]; return mix(a.turn, b?.turn ?? 360, a.w && this.long(i) ? Math.min(1, Math.max(0, t - HOLD) / (1 - (b?.w ? 2 : 1) * HOLD)) : t); }
  /** The same, counted on over every round. */
  total(s) { return this.turn(s) + 360 * Math.floor((s + 1e-9) / this.length); }
  long(i) { return this.marks[i + 1] - this.marks[i] > SECTION + 0.01; }
  camera(s, wide, high, whole) {
    const [i, t] = this.leg(s), a = frame(this.stops[i], wide, high, whole), b = frame(this.stops[(i + 1) % this.stops.length], wide, high, whole), least = Math.min(wide, high);
    if (this.stops[i].w && this.stops[i + 1]?.w && this.long(i)) { const all = frame({}, wide, high, whole); return t < 0.5 ? between(a, all, t / 0.45, least) : between(all, b, (t - 0.55) / 0.45, least); } // from a front section to a back one: out, around, in
    return between(a, b, this.stops[i].w && !this.stops[i + 1]?.w ? t / PULL_BACK : t, least);
  }
  /** The stop number nearest to a place, and the same place counted on without wrapping (stop n + rounds). */
  nearest(s) { const round = Math.floor(s / this.length) * this.length, p = s - round; let best = 0; this.marks.forEach((m, i) => { if (Math.abs(m - p) < Math.abs(this.marks[best] - p)) best = i; }); return round + this.marks[best]; }
  next(s, way) { const e = 0.001, round = Math.floor(s / this.length) * this.length; const all = [-1, 0, 1].flatMap((r) => this.marks.slice(0, -1).map((m) => round + r * this.length + m)); return way > 0 ? all.find((m) => m > s + e) : all.filter((m) => m < s - e).pop(); }
  index(s) { const p = this.wrap(this.nearest(s)); return Math.max(0, this.marks.findIndex((m) => Math.abs(m - p) < 0.001)) % this.stops.length; }
  /** The shortest way from here to a stop. */
  to(i, s) { const d = this.wrap(this.marks[i] - s); return s + (d > this.length / 2 ? d - this.length : d); }
}

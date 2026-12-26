// The slow spin every garment has, by itself and without end: the pink hoodie's own pace (owner, Dec 25, 2026). One place for all pieces.
const TURN_S = 24, START_S = 1.5, REST_S = 4, SOFT_S = .6; // a full turn; the wait when a piece opens; the wait after a touch; how softly it picks up speed
export const PACE = 360 / TURN_S; // degrees a second
export class Idle {
  /** turning: it came from the front page already turning, so it just goes on. */
  constructor(touched, turning) { this.wait = turning ? 0 : touched ? REST_S : START_S; this.pace = turning ? 1 : 0; }
  /** Degrees to turn on in this frame. free: nobody touches it, nothing moves, and the whole piece shows. */
  step(dt, free) {
    if (!free) { this.wait = REST_S; this.pace = 0; return 0; }
    this.wait -= dt; if (this.wait > 0) return 0;
    this.pace += (1 - this.pace) * (1 - Math.exp(-dt / SOFT_S)); return dt * PACE * this.pace;
  }
}

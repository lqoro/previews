// Ironmen Building Solutions: a rod iron fence on brick columns with a driveway gate, built piece by piece on open prairie.
// Tunables read from the query string while framing (?rot=&fit=&a0=...); the defaults are the shipped look.
const Q = new URLSearchParams(location.search), q = (k, d) => (Q.has(k) ? parseFloat(Q.get(k)) : d);
const P = innerWidth <= 860; // phone: a higher camera shows more of the long, low fence
export const config = {
  model: new URL('../models/fence-iron-gate.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: q('rot', 1.35), skyBlur: 0,
  textures: {
    brick: { src: 'img/tex-brick.webp', scale: 1.4, nstr: 5, rough: 0.9, nscale: 1.2, color: 0xe6d2c6 },
    stone: { src: 'img/tex-limestone.webp', scale: 1.0, nstr: 6, rough: 0.9, nscale: 1.3 },
    concrete: { src: 'img/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd9d4ca },
    grass: { src: 'img/tex-grass.webp', scale: 3.2, nstr: 3, rough: 0.95, filter: 'brightness(1.12) saturate(0.78) sepia(0.2)' },
    leaves: { src: 'img/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x6f8c4a, nscale: 2.5 },
  },
  materials: [
    [/mortar/, { color: 0xb3a899, roughness: 0.95 }], [/brick/, 'brick'], [/cast_stone/, 'stone'],
    [/gate_leaf/, { color: 0xc9983c, roughness: 0.34, metalness: 0.8 }],
    [/^(post_|rail_|picket_|keypad_post)/, { color: 0x172733, roughness: 0.4, metalness: 0.75 }],
    [/galvanised/, { color: 0xaab4bb, roughness: 0.35, metalness: 0.85 }],
    [/concrete|apron|motor_pad/, 'concrete'], [/mulch/, { color: 0x3b2a1c, roughness: 1 }], [/shrub|leaves/, 'leaves'],
  ],
  steps: [
    [/^footing_/, 0.01, 0.10, -1],
    [/^column_\d/, 0.08, 0.22, 1],
    [/^column_cap_/, 0.20, 0.27, 1],
    [/^post_/, 0.27, 0.35, 1],
    [/^rail_/, 0.34, 0.50, 1],
    [/^picket_/, 0.50, 0.72, 1],
    [/^(gate_track|driveway_apron)/, 0.71, 0.75, 1],
    [/^(gate_leaf)/, 0.74, 0.83, 1],
    [/^(gate_wheel|gate_rollers)/, 0.82, 0.85, 1],
    [/^(motor_pad|gate_motor|safety_photo_eye)/, 0.85, 0.92, 1],
    [/^(keypad)/, 0.91, 0.96, 1],
    [/^(mulch_bed|shrub_)/, 0.93, 0.99, 1],
  ],
  dusk: null,
  focus: [0, 0.95, 0], fitW: q('fit', 15.5),
  lawn: { key: 'grass', radius: 78, tint: 0xffffff },
  sun: { color: 0xffdcae, intensity: 3.0, pos: [-16, 8, 11] },
  exposure: q('ex', 1.25), envIntensity: 1.1,
  cam: { a0: q('a0', -0.5), a1: q('a1', 0.42), heroA: q('ha', 0.12), elevHero: P ? q('eh', 0.2) : 0.05, elevBuild: P ? q('eb', 0.24) : q('eb', 0.11), elevEnd: 0.08, stack: true, fovStack: q('fs', 28), shareStack: q('ss', 0.9), offsetStack: q('os', 0.15), fovDesk: 34, fovPhone: q('fp', 46), sharePhone: q('sp', 0.95), offsetPhone: q('op', 0.31) },
};

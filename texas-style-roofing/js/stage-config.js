// Texas Style Roofing and Remodeling: ChatGPT-made 1.5-story gable-front cottage with four dormers, in the golden-hour street panorama.
// Brand colours on the model: navy shingle rows, flag-red ridge cap and front door, royal-blue siding, white trim, navy gutters.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/cottage.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 0.6), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 6, rough: 0.86, color: 0x7094ec, filter: 'grayscale(1) brightness(1.7) contrast(1.05)' },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd8d0c0 },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xf2eab0, filter: 'brightness(1.8) saturate(0.7)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5a7a44, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^shrub/, 'leaves'],
    [/glass/, 'winglow'],
    [/^(ridge_cap)/, { color: 0xc42a3f, roughness: 0.55 }],
    [/front_door door/, { color: 0xc42a3f, roughness: 0.38 }],
    [/walls_siding|dormer.* siding/, { color: 0x3b7bcc, roughness: 0.78 }],
    [/^(gutter|downspout)/, { color: 0x1d273e, roughness: 0.38, metalness: 0.4 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x1c2230, roughness: 0.42, metalness: 0.6 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/trim|fascia|soffit|porch_column|porch_rail|window_\d+ /, { color: 0xffffff, roughness: 0.5 }],
    [/concrete|foundation|front_walk/, 'concrete'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.14, 1], [/^roof_deck_/, 0.14, 0.30, 1], [/^underlayment_/, 0.30, 0.40, 1],
    [/^(drip_edge|starter_course)/, 0.40, 0.45, 1], [/^roof_course_/, 0.44, 0.72, 1], [/^ridge_cap/, 0.72, 0.77, 1],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.76, 0.82, 1], [/^(fascia|soffit|gutter_|downspout_)/, 0.80, 0.88, 1],
  ],
  dusk: [0.88, 0.99], lamps: [[0, 2.6, 7.5], [-3, 2.8, 7], [3, 2.8, 7]], lampColor: 0xffb45e, lampIntensity: 12, lampDist: 10, winGlow: 2.8,
  duskTo: { bg: 0.7, env: 0.5, sun: 0.7, exposure: 0.95, lawn: 0.8 }, duskSun: 0xff9a52,
  focus: [q('fx', 0), q('fy', 3.2), q('fz', 0)], focusPhone: [q('fxp', 0), q('fyp', 3.2), 0], fitW: q('fit', 20), fitWPhone: q('fitp', 25.5),
  lawn: { key: 'grass', radius: q('lr', 75), tint: 0xf2eab0 },
  sun: { color: 0xffc27a, intensity: q('si', 3.0), pos: [q('sx', -17), q('sy', 8), q('sz', 10)] }, exposure: q('ex', 1.35), domeGain: q('dome', 1.3), envIntensity: q('env', 1.2),
  cam: { a0: q('a0', -0.6), a1: q('a1', 0.5), heroA: 0.2, elevHero: q('eh', 0.06), elevBuild: q('eb', 0.22), elevEnd: q('ee', 0.07), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3), xDesk: q('xd', 0.07) },
};

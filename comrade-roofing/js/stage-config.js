// Comrade Roofing and Construction: ChatGPT-made house_split_traditional (painted-brick 1.5-story, black shutters, three dormers) in the ChatGPT town-square panorama (late-afternoon sun, dry lawn).
// Brand: charcoal shingle rows, brand-red ridge cap and front door, white painted brick and trim, black shutters and gutters.
// Everything model-specific lives in MODELS below; swap MODEL_KEY (and the packed .glb.js) to change the house.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
const RED = 0xe4070c, BLACK = 0x121214, WHITE = 0xf4f3f0;

const ROOF_STEPS = [
  [/^roof_truss_/, 0.02, 0.14, 1], [/^roof_deck_/, 0.14, 0.30, 1], [/^underlayment_/, 0.30, 0.40, 1],
  [/^(drip_edge|starter_course)/, 0.40, 0.45, 1], [/^roof_course_/, 0.44, 0.72, 1], [/^ridge_cap/, 0.72, 0.77, 1],
  [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.76, 0.82, 1], [/^(fascia|soffit|gutter_|downspout_)/, 0.80, 0.88, 1],
];
const MODELS = {
  split: {
    url: new URL('../models/split.glb.js', import.meta.url).href,
    materials: [
      [/^tree_/, 'hide'], [/^(shrub|boxwood)/, 'leaves'], [/glass/, 'winglow'],
      [/^ridge_cap/, { color: RED, roughness: 0.5 }],
      [/front_door/, { color: RED, roughness: 0.38 }],
      [/shutters/, { color: BLACK, roughness: 0.5 }],
      [/walls_brick_painted|painted_brick/, { color: WHITE, roughness: 0.82 }],
      [/^(gutter|downspout)/, { color: BLACK, roughness: 0.38, metalness: 0.4 }],
      [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x1c1c20, roughness: 0.42, metalness: 0.6 }],
      [/^(roof_course|starter_course)/, 'shingles'],
      [/trim|fascia|soffit|stoop_hood|brackets/, { color: 0xffffff, roughness: 0.5 }],
      [/concrete|foundation|stoop|front_walk|driveway/, 'concrete'],
    ],
    steps: ROOF_STEPS,
    lamps: [[0, 2.6, 7.5], [-4, 2.8, 7], [4, 2.8, 7]],
    focus: [q('fx', 0), q('fy', 3.6), q('fz', 0)], focusPhone: [q('fxp', 0), q('fyp', 3.6), 0],
    fitW: q('fit', 27), fitWPhone: q('fitp', 29),
  },
};
const MODEL_KEY = 'split';
const M = MODELS[MODEL_KEY];

export const config = {
  model: M.url,
  sky: 'img/sky.webp', skyRot: q('rot', 0), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 6, rough: 0.86, color: 0x2e2e33, filter: 'grayscale(1) brightness(1.5) contrast(1.05)' },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd8d0c0 },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xc8c196, filter: 'sepia(0.55) saturate(0.55) brightness(1.5)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5a7a44, nscale: 2.5 },
  },
  materials: M.materials, steps: M.steps,
  dusk: [0.88, 0.99], lamps: M.lamps, lampColor: 0xffb45e, lampIntensity: 12, lampDist: 10, winGlow: 2.8,
  duskTo: { bg: 0.7, env: 0.5, sun: 0.7, exposure: 0.95, lawn: 0.8 }, duskSun: 0xff9a52,
  focus: M.focus, focusPhone: M.focusPhone, fitW: M.fitW, fitWPhone: M.fitWPhone,
  lawn: { key: 'grass', radius: q('lr', 75), tint: 0xc8c196 },
  sun: { color: 0xffc98a, intensity: q('si', 3.0), pos: [q('sx', -17), q('sy', 8), q('sz', 10)] }, exposure: q('ex', 1.3), domeGain: q('dome', 1.3), envIntensity: q('env', 1.2),
  cam: { a0: q('a0', -0.6), a1: q('a1', 0.5), heroA: 0.2, elevHero: q('eh', 0.1), elevBuild: q('eb', 0.26), elevEnd: q('ee', 0.1), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3), xDesk: q('xd', 0.03) },
};

// No Limit Roofing: a ranch house under a storm sky. Blue tarp sheets go on the bare deck, lift off, then brown shingle rows and a vermilion ridge.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/house.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 5.4), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex-shingles.webp', scale: 1.2, nstr: 6, rough: 0.86, color: 0xd9b89e, filter: 'sepia(0.85) saturate(1.1) brightness(1.15) contrast(1.05)' },
    limestone: { src: 'img/tex-limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4 },
    concrete: { src: 'img/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd8d4cc },
    grass: { src: 'img/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xcfd6a6, filter: 'brightness(1.55) saturate(0.85)' },
    leaves: { src: 'img/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5a7a44, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^underlayment/, { color: 0x1f86d6, roughness: 0.34, metalness: 0 }],
    [/^(ridge_cap|drip_edge)/, { color: 0xff5b3a, roughness: 0.38, metalness: 0.5 }],
    [/^front_door/, { color: 0xff5b3a, roughness: 0.45 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/^(gutter|downspout)/, { color: 0x1f86d6, roughness: 0.38, metalness: 0.4 }],
    [/mortar/, { color: 0xb7b2a8, roughness: 0.95 }], [/limestone/, 'limestone'],
    [/glass/, { color: 0x1f2c38, roughness: 0.06, metalness: 0.7 }],
    [/concrete|foundation|porch_floor|front_walk/, 'concrete'], [/leaves|shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.16, 1], [/^roof_deck_/, 0.15, 0.28, 1],
    [/^(drip_edge|starter_course)/, 0.52, 0.57, 1], [/^roof_course_/, 0.56, 0.80, 1],
    [/^(roof_vent|pipe_boot)/, 0.79, 0.84, 1], [/^ridge_cap/, 0.80, 0.86, 1],
    [/^(gutter_|downspout_|fascia|soffit)/, 0.85, 0.91, 1],
  ],
  tarp: { re: /^underlayment_/, in: [0.28, 0.37], out: [0.46, 0.54], drop: 4 },
  clear: { at: [0.78, 0.98], sun: 0.5, env: 0.7, dome: 0.8, exposure: 0.92 },
  dusk: null, lamps: [],
  focus: [q('fx', 1.6), q('fy', 5.0), 0], focusPhone: [q('fxp', 0), q('fyp', 2.0), 0], fitW: q('fit', 24.5), fitWPhone: q('fitp', 33), lawn: { key: 'grass', radius: q('lr', 75), tint: 0xcfd6a6 },
  sun: { color: 0xffe0b0, intensity: 2.8, pos: [14, 9, 10] }, exposure: q('ex', 1.7), domeGain: q('dome', 1.6), envIntensity: 1.3,
  camPhone: { a0: q('pa0', -0.45), a1: q('pa1', 0.2), elevHero: q('peh', 0.05), elevBuild: q('peb', 0.22), elevEnd: q('pee', 0.16), offsetPhone: q('off', 0.3), offsetBuild: q('offb', 0.25) },
  cam: { a0: q('a0', -0.7), a1: q('a1', 0.12), heroA: 0.2, elevHero: q('eh', 0.05), elevBuild: q('eb', 0.12), elevEnd: q('ee', 0.05), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.46), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3) },
};

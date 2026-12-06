// OTNT Roofing: ChatGPT-made 2-story Craftsman in a ChatGPT golden-hour street panorama.
// Hickory shingle rows (Carlos T. mentions hickory shingles), brand-red ridge cap, doors and trim accents, black gutters.
export const config = {
  model: new URL('../models/craftsman.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: 0.1,
  textures: {
    hickory: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 6, rough: 0.88, filter: 'sepia(1) saturate(1.35) hue-rotate(-14deg) brightness(1.2) contrast(0.95)' },
    limestone: { src: 'img/tex/limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4 },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd8d2c6 },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xb2a46a },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5a6e34, nscale: 2.5 },
  },
  materials: [
    [/tree_1/, 'hide'],
    [/shrub/, 'leaves'],
    [/mortar/, { color: 0x9a8f7e, roughness: 0.95 }],
    [/walls_stone|porch_base|limestone/, 'limestone'],
    [/walls_siding|siding/, { color: 0x232427, roughness: 0.62 }],
    [/front_door|garage_door__glass|garage_door|door/, { color: 0xc8111a, roughness: 0.38 }],
    [/_glass|glass/, { color: 0x1a232b, roughness: 0.06, metalness: 0.35 }],
    [/ridge_cap/, { color: 0xd0121b, roughness: 0.6 }],
    [/roof_course|starter_course|shingle/, 'hickory'],
    [/gutter|downspout|metal_dark|drip_edge|valley|pipe_boot|ridge_vent/, { color: 0x0f0f11, roughness: 0.42, metalness: 0.6 }],
    [/trim|fascia|soffit|window_\d+|porch_column/, { color: 0xf4f1ea, roughness: 0.5 }],
    [/driveway|front_walk|foundation|concrete/, 'concrete'],
    [/lawn|grass/, 'hide'],
  ],
  steps: [
    [/^roof_deck_/, 0.05, 0.17, 1], [/^underlayment_/, 0.16, 0.27, 1], [/^(drip_edge|starter_course)/, 0.27, 0.31, 1],
    [/^roof_course_/, 0.30, 0.60, 1], [/^(ridge_cap|ridge_vent)/, 0.60, 0.65, 1], [/^(valley_flashing|pipe_boot_)/, 0.62, 0.68, 1],
    [/^(gutter_|downspout_)/, 0.68, 0.80, 1],
  ],
  dusk: [0.86, 0.98], duskDome: 0.7, duskEnv: 0.5, duskLawn: 0.75, lamps: [[2.1, 3.0, 7.2], [-3.4, 3.3, 6.9], [5.0, 2.6, 6.8]],
  focus: [0, 4.6, 2], fitW: 27,
  lawn: { key: 'grass', radius: 70, tint: 0xe0c888 },
  sun: { color: 0xffc98a, intensity: 3.1, pos: [-15, 10, 17] },
  exposure: 1.75, envIntensity: 1.3,
  cam: { a0: -0.5, a1: 0.5, heroA: 0.2, elevHero: 0.06, elevBuild: 0.15, elevEnd: 0.07, fovDesk: 32, fovPhone: 50, shareDesk: 0.56, sharePhone: 1.15, offsetPhone: 0.3, offsetPhoneBuild: 0.27, offsetDesk: 0.17, offsetDeskBuild: 0, xDesk: 0.12 },
};

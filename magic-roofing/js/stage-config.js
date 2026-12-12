// Magic Roofing & Construction: ChatGPT 2-story hip-roof home (house_2story_hip.glb), slate shingle rows, brand-blue ridge and door, late-autumn low sun.
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
export const config = {
  model: new URL('../models/house.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: 1.67,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.2, nstr: 5, rough: 0.9, filter: 'grayscale(1) brightness(2.6) contrast(0.95)', color: 0x7b8798 },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xe4dccd, filter: 'grayscale(1) brightness(1.05)' },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xdfc98c, filter: 'brightness(1.7) saturate(0.35)' },
  },
  materials: [
    [/^tree_/, 'hide'],
    ...(phone ? [[/^roof_truss/, 'hide']] : []),
    [/ridge_cap/, { color: 0x0078bd, roughness: 0.55, metalness: 0.1 }],
    [/drip_edge/, { color: 0x0078bd, roughness: 0.45, metalness: 0.35 }],
    [/shingle|roof_course|starter_course/, 'shingles'],
    [/^underlayment/, { color: 0x3a3c42, roughness: 0.85, metalness: 0 }],
    [/gutter|downspout|valley_flashing/, { color: 0x414045, roughness: 0.4, metalness: 0.5 }],
    [/^shutters/, { color: 0x2b2a2f, roughness: 0.6 }],
    [/^(driveway|front_walk)/, 'concrete'],
  ],
  recolor: [[/^front_door$/, [0.84, 0.96], 0x0078bd]],
  steps: [
    [/^roof_truss_/, 0.02, 0.12, 1, 3.0],
    [/^roof_deck_/, 0.12, 0.28, 1, 3.0],
    [/^underlayment_/, 0.28, 0.42, 1, 3.0],
    [/^(drip_edge|starter_course)/, 0.40, 0.46, 1, 2.0],
    [/^roof_course_/, 0.44, 0.76, 1, 3.0],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.72, 0.80, 1, 2.0],
    [/^ridge_cap/, 0.78, 0.86, 1, 2.0],
    [/^(gutter_|downspout_)/, 0.86, 0.97, 1, 1.0],
  ],
  dusk: null, lamps: [],
  focus: [0.3, 4.2, 2.7], fitW: 28.5, fitWPhone: 33, lawn: { y: -0.06, key: 'grass', radius: 80, tint: 0xe8d9a4 },
  cam: { a0: 0.5, a1: -0.4, heroA: -0.1, elevHero: 0.1, elevBuild: 0.26, elevEnd: 0.12, fovDesk: 32, fovPhone: 46, shareDesk: 0.5, sharePhone: 1.1, offsetPhone: 0.34 },
  sun: { color: 0xffc78a, intensity: 3.4, pos: [-16, 9, 15] },
  exposure: 1.2, envIntensity: 1.1, domeGain: 1.4, domeGainPhone: 1.1,
};

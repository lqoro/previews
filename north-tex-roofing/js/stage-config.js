// North Tex Roofing: ChatGPT 2-story hip-roof home (house_2story_hip.glb), sage-green shingle rows, navy ridge, shutters and gutters, bright noon.
const phone = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
export const config = {
  model: new URL('../models/house.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: 0.35,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.2, nstr: 5, rough: 0.9, filter: 'grayscale(1) brightness(2.2) contrast(0.95)', color: 0x8fb3a4 },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xece8de, filter: 'grayscale(1) brightness(1.1)' },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xd8dcb6, filter: 'brightness(1.15) saturate(0.5)' },
  },
  materials: [
    [/^tree_/, 'hide'],
    ...(phone ? [[/^roof_truss/, 'hide']] : []),
    [/ridge_cap/, { color: 0x142f4e, roughness: 0.65, metalness: 0.1 }],
    [/shingle|roof_course|starter_course/, 'shingles'],
    [/^underlayment/, { color: 0x4a4d52, roughness: 0.85, metalness: 0 }],
    [/gutter|downspout|drip_edge|valley_flashing/, { color: 0x1b3556, roughness: 0.4, metalness: 0.5 }],
    [/^shutters/, { color: 0x142f4e, roughness: 0.6 }],
    [/^(driveway|front_walk)/, 'concrete'],
  ],
  recolor: [[/^front_door$/, [0.86, 0.96], 0x75978d]],
  steps: [
    [/^roof_truss_/, 0.02, 0.10, 1, 3.0],
    [/^roof_deck_/, 0.08, 0.22, 1, 3.0],
    [/^underlayment_/, 0.20, 0.32, 1, 3.0],
    [/^(drip_edge|starter_course)/, 0.30, 0.36, 1, 2.0],
    [/^roof_course_/, 0.34, 0.70, 1, 3.0],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.62, 0.72, 1, 2.0],
    [/^ridge_cap/, 0.72, 0.78, 1, 2.0],
    [/^(gutter_|downspout_)/, 0.78, 0.88, 1, 1.0],
  ],
  dusk: null, lamps: [],
  focus: [0.3, 4.2, 2.7], fitW: 30, fitWPhone: 34, lawn: { y: -0.06, key: 'grass', radius: 80, tint: 0xe2e4c4 },
  cam: { a0: -0.5, a1: 0.38, heroA: 0.1, elevHero: 0.1, elevBuild: 0.28, elevEnd: 0.14, fovDesk: 32, fovPhone: 46, shareDesk: 0.5, sharePhone: 1.1, offsetPhone: 0.34 },
  sun: { color: 0xfff4e2, intensity: 3.3, pos: [-6, 22, 10] },
  exposure: 1.25, envIntensity: 1.2, domeGain: 1.5, domeGainPhone: 1.1,
};

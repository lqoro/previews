// RH Roofing: ChatGPT 2-story hip-roof home (house_2story_hip.glb), evergreen shingle rows with a mint ridge cap, in the
// ChatGPT blue-hour cul-de-sac panorama. Warm sunset glow behind the camera; windows and porch lamps come on as the roof closes.
export const config = {
  model: new URL('../models/house.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: 1.571,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.2, nstr: 5, rough: 0.9, filter: 'grayscale(1) brightness(2.2) contrast(0.9)', color: 0x72b39b },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xffdcae, filter: 'grayscale(1) brightness(1.1)' },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0x8fae80, filter: 'brightness(1.25) saturate(0.9)' },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/ridge_cap/, { color: 0xd9eee3, roughness: 0.6, metalness: 0.1 }],
    [/shingle|roof_course|starter_course/, 'shingles'],
    [/^underlayment/, { color: 0x474a4f, roughness: 0.85, metalness: 0 }],
    [/gutter|downspout|drip_edge|valley_flashing/, { color: 0xe8f1ed, roughness: 0.4, metalness: 0.4 }],
    [/^shutters/, { color: 0x12302a, roughness: 0.6 }],
    [/^(driveway|front_walk)/, 'concrete'],
  ],
  recolor: [[/^front_door$/, [0.80, 0.90], 0x2f5d50]],
  steps: [
    [/^roof_truss_/, 0.02, 0.12, 1, 3.0],
    [/^roof_deck_/, 0.10, 0.24, 1, 3.0],
    [/^underlayment_/, 0.22, 0.34, 1, 3.0],
    [/^(drip_edge|starter_course)/, 0.32, 0.38, 1, 2.0],
    [/^roof_course_/, 0.36, 0.70, 1, 3.0],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.64, 0.74, 1, 2.0],
    [/^ridge_cap/, 0.72, 0.78, 1, 2.0],
    [/^(gutter_|downspout_)/, 0.78, 0.88, 1, 1.0],
  ],
  hidePhone: [/^roof_truss_/],
  lights: {
    at: [0.86, 0.98],
    emit: [[/^(window_\d+_glass|entry_window)$/, 0xffb35c, 1.6], [/^garage_door/, 0xffc98a, 0.35]],
    lamps: [[1.3, 2.4, 9.0, 14, 11], [-5.5, 2.4, 9.0, 10, 11], [4.5, 1.6, 10.5, 6, 9]],
  },
  dusk: null, lamps: [],
  focus: [0, 4.2, 0], fitW: 24, fitWPhone: 30, lawn: { y: -0.06, key: 'grass', radius: 80, tint: 0xa9c49a },
  cam: { modelLeft: true, a0: 0.1, a1: -0.9, heroA: 0.05, deskSpan: 1.36, elevHero: 0.07, elevBuild: 0.26, elevEnd: 0.1, fovDesk: 32, fovPhone: 46, shareDesk: 0.5, sharePhone: 1.1, offsetPhone: 0.34 },
  sun: { color: 0xffcf9c, intensity: 2.3, pos: [10, 5, 13] },
  exposure: 1.4, envIntensity: 1.3, domeGain: 2.0, domeGainPhone: 1.7,
};

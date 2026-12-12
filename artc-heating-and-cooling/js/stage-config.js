export const config = {
  model: new URL('../models/furnace-closet.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: 0.6, // enclosed room: the near dome puts the oak floor under the closet
  textures: {},
  materials: [
    [/^screen|thermostat_screen/, 'glow'],
    [/coil_box/, { color: 0x1d66b3, roughness: 0.42, metalness: 0.35 }],
    [/plenum/, { color: 0xcf2a30, roughness: 0.45, metalness: 0.35 }],
    [/furnace_white/, { color: 0x6c6fd6, roughness: 0.55, metalness: 0.08 }],
    [/paint_wall/, { color: 0xe4e9f4, roughness: 0.85 }],
    [/baseboard/, { color: 0xffffff, roughness: 0.6 }],
  ],
  steps: [
    [/^(platform|return_filter_grille|filter)/, 0.02, 0.14, 1],
    [/^furnace/, 0.15, 0.29, 1],
    [/^coil_box/, 0.33, 0.43, 1],
    [/^plenum/, 0.43, 0.51, 1],
    [/^(flue_pipe|gas_line)/, 0.52, 0.60, 1],
    [/^(condensate_line|float_switch)/, 0.58, 0.65, 1],
    [/^takeoff_/, 0.64, 0.69, 1],
    [/^flex_duct_/, 0.68, 0.84, 1],
    [/^(duct_strap_|register_)/, 0.82, 0.88, 1],
    [/^thermostat/, 0.88, 0.94, 1],
  ],
  dusk: null, glow: [0.93, 1.0], glowColor: 0x38c6e6,
  focus: [-0.1, 1.6, 0], focusEnd: [0.1, 2.0, 0], fitW: 5.9, lawn: null,
  sun: { color: 0xffe6c4, intensity: 2.6, pos: [-8, 10, 11] }, exposure: 1.2, envIntensity: 1.1,
  cam: { a0: 0.5, a1: -0.3, heroA: 0, elevHero: 0.1, elevBuild: 0.2, elevEnd: 0.34, fovDesk: 32, fovPhone: 46, shareDesk: 0.55, sharePhone: 0.96, offsetPhone: 0.36 },
};

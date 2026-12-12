// PK Electrical: an electrical service panel on a siding wall, built in service order, in the blue-hour cul-de-sac.
export const config = {
  model: new URL('../models/electrical_panel.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: 0.35,
  textures: {
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0x9bbd8c },
    gravel: { src: 'img/tex/concrete.webp', scale: 0.7, nstr: 6, rough: 0.95, color: 0xb9b4aa, nscale: 1.4 },
  },
  materials: [
    [/meter_glass/, 'glow'], [/gravel_bed/, 'gravel'],
  ],
  matColors: {
    siding: { color: 0x4aa596, roughness: 0.7 },
    trim: { color: 0xe3efee, roughness: 0.6 },
    handle_white: { color: 0xffb81f, roughness: 0.45 },
    pvc_gray: { color: 0xffb81f, roughness: 0.5 },
    leaves: { color: 0x3c5a3a, roughness: 0.9 },
  },
  steps: [
    [/^riser_mast$|^mast_strap_/, 0.00, 0.06, 1], [/^service_drop$/, 0.05, 0.12, 1], [/^meter_base$/, 0.10, 0.16, 1], [/^meter$/, 0.14, 0.20, 1],
    [/^panel_can$/, 0.20, 0.27, 1], [/^(bus|neutral|ground)_bar$/, 0.27, 0.32, 1], [/^main_breaker$/, 0.32, 0.36, 1],
    [/^breaker_\d+$/, 0.38, 0.56, 1], [/^wire_\d+$/, 0.44, 0.62, 1],
    [/^conduit_/, 0.56, 0.64, -1], [/^(ground_rod|ground_wire|ground_clamp)$/, 0.62, 0.70, -1],
    [/^dead_front$/, 0.68, 0.74, 1], [/^panel_door$/, 0.72, 0.77, 1],
  ],
  door: { name: 'panel_door', close: [0.78, 0.88] },
  dusk: [0.88, 0.99], duskTo: { bg: 1.35, env: 0.85, sun: 0.9, exposure: 1.0, lawn: 0.8 }, glowIntensity: 1.6,
  lamps: [[-1.1, 2.45, 0.95], [0.3, 2.5, 0.95], [1.2, 2.45, 0.95]], lampColor: 0xffb45e, lampIntensity: 1.0, lampDist: 4,
  focus: [-0.1, 2.0, 0.2], fitW: 4.7, fitWPhone: 6.5,
  lawn: { key: 'grass', radius: 75, tint: 0xa8c698 },
  sun: { color: 0xaec3ff, intensity: 1.7, pos: [-8, 9, 12] },
  exposure: 1.2, envIntensity: 1.35,
  cam: { offsetPhone: 0.42, a0: -0.5, a1: 0.45, heroA: 0.2, elevHero: 0.05, elevBuild: 0.12, elevEnd: 0.05 },
};

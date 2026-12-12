// Sorensen Electric: an electrical service panel built ground-first on a lilac siding wall, in a clear cool Plano-style morning.
export const config = {
  model: new URL('../models/electrical_panel.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: 3.5,
  textures: {
    grass: { src: 'img/tex/grass.webp', scale: 2.2, nstr: 3, rough: 0.95, color: 0xffffff, filter: 'saturate(0.55) brightness(1.7) hue-rotate(-10deg)' },
    gravel: { src: 'img/tex/concrete.webp', scale: 0.7, nstr: 6, rough: 0.95, color: 0xc9c2c9, nscale: 1.4 },
  },
  materials: [
    [/meter_glass/, 'glow'], [/gravel_bed/, 'gravel'],
  ],
  matColors: {
    siding: { color: 0x9b86e0, roughness: 0.72 },
    trim: { color: 0xdcd2ee, roughness: 0.6 },
    steel_gray: { color: 0x4a3590, roughness: 0.42, metalness: 0.35 },
    handle_white: { color: 0xff5fa8, roughness: 0.45 },
    pvc_gray: { color: 0xff5fa8, roughness: 0.5 },
    leaves: { color: 0x4d6b3f, roughness: 0.9 },
  },
  // Ground first, then the can, then the service in, then the breakers and wires, then cover and door.
  steps: [
    [/^(ground_rod|ground_wire|ground_clamp)$/, 0.00, 0.08, -1], [/^conduit_/, 0.06, 0.16, -1],
    [/^panel_can$/, 0.14, 0.22, 1], [/^(bus|neutral|ground)_bar$/, 0.21, 0.27, 1],
    [/^meter_base$/, 0.27, 0.33, 1], [/^meter$/, 0.31, 0.37, 1], [/^riser_mast$|^mast_strap_/, 0.34, 0.42, 1], [/^service_drop$/, 0.40, 0.47, 1],
    [/^main_breaker$/, 0.46, 0.50, 1], [/^breaker_\d+$/, 0.50, 0.64, 1], [/^wire_\d+$/, 0.60, 0.78, 1],
    [/^dead_front$/, 0.76, 0.82, 1], [/^panel_door$/, 0.24, 0.30, 1],
  ],
  door: { name: 'panel_door', close: [0.82, 0.90] },
  dusk: [0.90, 0.99], duskSun: 0xffe2c0, duskTo: { bg: 1.35, env: 1.2, sun: 2.1, exposure: 1.0, lawn: 1 }, glowIntensity: 2.6,
  lamps: [[-0.5, 2.1, 1.1], [0.9, 1.6, 1.1]], lampColor: 0xffb0d8, lampIntensity: 1.6, lampDist: 4,
  focus: [-0.1, 2.0, 0.2], fitW: 4.7, fitWPhone: 6.5,
  lawn: { key: 'grass', radius: 78, tint: 0xf2eed2 },
  sun: { color: 0xffe2c0, intensity: 2.1, pos: [10, 5, 6.5] },
  exposure: 1.02, envIntensity: 1.2,
  cam: { offsetPhone: 0.42, offsetDeskX: 0.47, a0: 0.5, a1: -0.5, heroA: -0.12, elevHero: 0.14, elevBuild: 0.3, elevEnd: 0.08 },
};

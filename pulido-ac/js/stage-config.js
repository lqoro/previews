// Pulido Air Conditioning & Heating: a Fort Worth limestone back corner. The rusty old condenser lifts out, the new orange one goes on a new pad,
// the line set climbs into the attic cut-away (coil, furnace), the thermostat wakes and the hot summer light turns cool at power on.
export const config = {
  model: new URL('../models/hvac_condenser_swap.glb.js', import.meta.url).href,
  sky: 'img/sky.webp',
  skyMode: 'far', skyRot: 0.1,
  textures: {
    limestone: { src: 'img/tex/tex-limestone.webp', scale: 1.1, nstr: 6, rough: 0.9, nscale: 1.3, color: 0xf2e8d4 },
    cedar: { src: 'img/tex/tex-cedar.webp', scale: 0.9, nstr: 3, rough: 0.7, filter: 'saturate(0.8) brightness(1.1)' },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.6, nstr: 4, rough: 0.95, color: 0xffffff, filter: 'saturate(0.75) brightness(1.1) hue-rotate(-14deg)' },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5d8a3a, nscale: 2.5 },
  },
  materials: [
    [/thermostat_screen/, 'led'],
    [/mortar/, { color: 0xbfb6a4, roughness: 0.95 }],
    [/wall_stone/, 'limestone'],
    [/window_1_glass|glass/, { color: 0x9cc2e6, roughness: 0.06, metalness: 0.85 }],
    [/^eave |fascia/, { color: 0x0d2e49, roughness: 0.55 }],
    [/back_door/, { color: 0xce3128, roughness: 0.5 }],
    [/fence_section/, 'cedar'],
    [/mulch/, { color: 0x4a3322, roughness: 1 }],
    [/shrub|leaves/, { color: 0x4f8636, roughness: 0.9 }],
    [/condenser_louver/, { color: 0xc96a22, roughness: 0.42, metalness: 0.3 }],
    [/condenser_body|condenser_top/, { color: 0xe47b2a, roughness: 0.38, metalness: 0.25 }],
    [/service_valve_cover/, { color: 0xce3128, roughness: 0.4, metalness: 0.25 }],
  ],
  steps: [
    // old stage lifts out first (old parts are there at the start of the build)
    [/^old_disconnect/, 0.02, 0.08, 1, 1.6, true], [/^old_lineset/, 0.06, 0.12, 1, 2.2, true], [/^old_condenser/, 0.10, 0.19, 1, 3.4, true], [/^old_pad/, 0.17, 0.23, 1, 1.4, true],
    // new condenser
    [/^gravel_bed/, 0.25, 0.29, 1, 1.4], [/^new_pad/, 0.27, 0.33, 1, 2.0], [/^condenser_feet/, 0.32, 0.35, 1, 2.0], [/^condenser_body/, 0.33, 0.39, 1, 3.0],
    [/^condenser_louver_/, 0.36, 0.41, 1, 3.0], [/^condenser_top/, 0.39, 0.42, 1, 2.4], [/^fan_blade/, 0.40, 0.43, 1, 2.2], [/^service_valve_cover/, 0.41, 0.44, 1, 1.6],
    // line set up the wall into the attic, disconnect, whip
    [/^lineset_/, 0.46, 0.58, 1, 1.4], [/^wall_penetration/, 0.52, 0.56, 1, 0.8], [/^line_strap_/, 0.52, 0.60, 1, 0.8],
    [/^disconnect_box/, 0.56, 0.60, 1, 1.2], [/^breaker_switch/, 0.58, 0.61, 1, 1.0], [/^whip/, 0.59, 0.63, 1, 1.2],
    // attic: furnace, coil, plenum, ducts, condensate
    [/^furnace/, 0.64, 0.69, 1, 3.0], [/^evap_coil/, 0.68, 0.73, 1, 3.0], [/^plenum/, 0.72, 0.76, 1, 3.0], [/^flex_duct_/, 0.74, 0.79, 1, 2.4], [/^condensate_line/, 0.77, 0.80, 1, 1.2],
    [/^thermostat/, 0.79, 0.83, 1, 0.8],
  ],
  power: { from: 0.86 },
  spin: { name: /^fan_blade/, axis: 'y', rps: 1.8 },
  ledColor: 0x5fd0ff,
  coolSun: { color: 0xd6e6ff, from: 0.86, to: 0.96 }, coolExp: 0.05,
  dusk: null, lamps: [],
  focus: [-0.1, 1.9, -0.3], fitW: 8.0, fitWPhone: 8.7, lawn: { key: 'grass', radius: 75, tint: 0xd9d0a0 },
  camLift: 0.0,
  sun: { color: 0xffeccc, intensity: 3.3, pos: [9, 12, 10] },
  exposure: 1.5, envIntensity: 1.2, domeLevel: 1.3,
  cam: { a0: 0.3, a1: 0.3, heroA: 0, elevHero: 0.13, elevBuild: 0.13, elevEnd: 0.13, fovDesk: 30, fovPhone: 44, shareDesk: 0.5, sharePhone: 1.0, offsetPhone: 0.3 },
  camPhone: { offsetPhone: 0.34 },
  camKeys: [
    { b: 0.0, a: 0.3, e: 0.13, r: 1.0, f: [-0.1, 1.9, -0.3] },
    { b: 0.12, a: 0.32, e: 0.14, r: 0.8, f: [-0.8, 1.0, 0.0] },
    { b: 0.34, a: 0.3, e: 0.14, r: 0.8, f: [-0.8, 1.0, 0.0] },
    { b: 0.52, a: 0.28, e: 0.15, r: 0.88, f: [-0.7, 1.7, -0.5] },
    { b: 0.72, a: 0.2, e: 0.17, r: 0.82, f: [-0.9, 3.1, -0.9] },
    { b: 0.86, a: 0.24, e: 0.13, r: 0.95, f: [-0.2, 2.0, -0.4] },
    { b: 1.0, a: 0.3, e: 0.13, r: 1.0, f: [-0.1, 1.9, -0.3] },
  ],

};

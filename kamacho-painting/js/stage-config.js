// Kamacho Painting: a living-room shell goes from slab to finished marigold walls in a bright white studio room.
// Espresso / marigold / plaster. Paint coats are roller wipes (kit extension: clipping plane sweeping across the wall skins).
const MARIGOLD = 0xf0a312, MARIGOLD_LIGHT = 0xf6c761, ESPRESSO = 0x2a1b16;
export const config = {
  model: new URL('../models/room.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: 0.0, skyBlur: 0.012,
  textures: {
    oak: { src: 'img/tex-cedar.webp', scale: 1.0, nstr: 3, rough: 0.55, filter: 'saturate(0.5) brightness(1.55) sepia(0.2)' },
    pine: { src: 'img/tex-cedar.webp', scale: 0.7, nstr: 3, rough: 0.8, filter: 'saturate(1.1) brightness(1.25) sepia(0.15)' },
    concrete: { src: 'img/tex-concrete.webp', scale: 1.6, nstr: 2.5, rough: 0.88, color: 0xd6d0c6 },
    floor: { src: 'img/tex-cedar.webp', scale: 1.1, nstr: 2.5, rough: 0.5, color: 0xd9b283, filter: 'saturate(0.5) brightness(1.25) sepia(0.2)' },
  },
  materials: [
    [/window_1_glass/, { color: 0xbfdcea, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18 }],
    [/^slab|concrete/, 'concrete'],
    [/floor_plank|oak_floor/, 'oak'],
    [/stud|plate|stud_wood|header/, 'pine'],
    [/tape/, { color: 0xfaf5e6, roughness: 0.95 }],
    [/mud_coat|joint_compound/, { color: 0xf3eedf, roughness: 0.96 }],
    [/^drywall|drywall/, { color: 0xbdb6a9, roughness: 0.95 }],
    [/corner_bead/, { color: 0xb9bcc0, roughness: 0.4, metalness: 0.8 }],
    [/^primer|primer/, { color: 0xf1ece3, roughness: 0.93 }],
    [/paint_wall/, { color: MARIGOLD, roughness: 0.88 }],
    [/ceiling/, { color: 0xf6f3ec, roughness: 0.95 }],
    [/roller_nap/, { color: MARIGOLD, roughness: 0.95 }],
    [/fiberglass_yellow/, { color: ESPRESSO, roughness: 0.4 }],
    [/drop_cloth/, { color: 0xded8ca, roughness: 0.98 }],
    [/trim_white|plastic_white/, { color: 0xfaf8f3, roughness: 0.4 }],
    [/metal/, { color: 0xa9adb1, roughness: 0.4, metalness: 0.85 }],
  ],
  wipes: [
    // primer, left wall first then the long wall, rolled with the same sweep as the paint
    { name: 'primer_wall_2', s: 0.58, e: 0.63, axis: 'z', from: 2.0, to: -2.0, color: 0xf3efe7, off: 1 },
    { name: 'primer_wall_1', s: 0.62, e: 0.68, axis: 'x', from: 2.5, to: -2.5, color: 0xf3efe7, off: 1 },
    // coat 1 (lighter, the base paint skin) then coat 2 (full colour, same skin cloned over it)
    { name: 'paint_wall_2', s: 0.70, e: 0.75, axis: 'z', from: 2.0, to: -2.0, color: MARIGOLD_LIGHT, off: 2 },
    { name: 'paint_wall_1', s: 0.74, e: 0.80, axis: 'x', from: 2.5, to: -2.5, color: MARIGOLD_LIGHT, off: 2 },
    { name: 'paint_wall_2', copy: true, s: 0.82, e: 0.87, axis: 'z', from: 2.0, to: -2.0, color: MARIGOLD, off: 3 },
    { name: 'paint_wall_1', copy: true, s: 0.86, e: 0.92, axis: 'x', from: 2.5, to: -2.5, color: MARIGOLD, off: 3 },
  ],
  steps: [
    [/^slab/, 0.01, 0.06, -1], [/^floor_plank_/, 0.05, 0.15, 1],
    [/^(bottom_plate|top_plate)/, 0.15, 0.19, 1], [/^(stud_|window_header|door_header)/, 0.17, 0.30, 1],
    [/^window_1/, 0.30, 0.34, 1],
    [/^drywall_/, 0.34, 0.47, 1], [/^corner_bead/, 0.46, 0.49, 1],
    [/^tape_/, 0.49, 0.53, 1], [/^mud_coat_1_/, 0.52, 0.56, 1], [/^mud_coat_2_/, 0.55, 0.59, 1],
    [/^(drop_cloth|ladder_step|paint_tray|roller|mud_pan|drywall_knife)/, 0.56, 0.66, 1],
    [/^(baseboard|crown_molding|window_casing|door_casing)/, 0.92, 0.96, 1],
    [/^(outlet_cover|switch_plate)/, 0.95, 0.98, 1],
    [/^ceiling_paint/, 0.90, 0.94, 1],
  ],
  dusk: null,
  focus: [0, 1.25, 0], fitW: 8.0, fitWPhone: 7.2, lawn: { key: 'floor', radius: 13, tint: 0xffffff },
  cam: { a0: 0.55, a1: 0.95, heroA: -0.12, heroRad: 0.9, heroRadPhone: 1.1, elevHero: 0.2, elevBuild: 0.36, elevEnd: 0.18, fovDesk: 30, fovPhone: 44, shareDesk: 0.5, sharePhone: 0.95, offsetPhone: 0.31, offsetShort: 0.0007 },
  sun: { color: 0xfff0dc, intensity: 2.6, pos: [9, 9, 10] }, exposure: 1.1, envIntensity: 1.0,
};

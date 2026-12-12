// RMC Plumbing (Arlington): ChatGPT plumbing_sewer_line.glb (raised earth-block trench cut-away) in sky-street-noon.
// Trench fill lifts out, old line + roots hoisted out, sand, new PVC house to street, backfill, sod strips.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search);
const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);

export const config = {
  model: new URL('../models/plumbing_sewer_line.glb.js', import.meta.url).href,
  sky: 'img/sky.webp',
  skyRot: q('rot', 0.3),
  skyMode: 'far',
  skyBlur: 0.01,
  textures: {
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.4, nstr: 4, rough: 0.9, color: 0xd9c4b8 },
    sod: { src: 'img/tex/tex-grass.webp', scale: 1.0, nstr: 4, rough: 0.95, color: 0xa9cf6a },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.2, nstr: 3, rough: 0.95, color: 0x798f5c },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.55, nstr: 8.5, rough: 0.86, color: 0x456b38, nscale: 2.2 },
  },
  materials: [
    [/primer_purple/, { color: 0x1b6fb5, roughness: 0.32 }],
    [/cap_green/, { color: 0xb5e24a, roughness: 0.4 }],
    [/wheelbarrow_green/, { color: 0x1b6fb5, roughness: 0.45, metalness: 0.2 }],
    [/soil_top/, { color: 0x72513a, roughness: 0.95 }],
    [/soil_clay/, { color: 0xb88a5c, roughness: 0.95 }],
    [/\bsod\b/, 'sod'],
    [/^shrub|leaves/, 'leaves'],
    [/^house_wall|\bbrick\b/, 'brick'],
  ],
  steps: [
    [/^bedding_sand/, 0.30, 0.38, 1],
    [/^new_pipe_/, 0.37, 0.68, 1],
    [/^pipe_glue_band_/, 0.37, 0.68, 1],
    [/^(fitting_wye|cleanout_two_way|cleanout_house)/, 0.60, 0.70, 1],
    [/^backfill_/, 0.70, 0.82, 1],
    [/^sod_strip_/, 0.82, 0.95, 1],
  ],
  exits: [
    [/^trench_cut/, 0.02, 0.13, [0, 3.4, 0]],
    [/^(root_mass_|sag_water)/, 0.14, 0.21, [0, 3.4, 0]],
    [/^old_pipe_/, 0.19, 0.30, [0, 3.4, 0]],
  ],
  dusk: null,
  focus: [q('fx', 0), q('fy', 0.9), q('fz', 0.4)],
  fitW: q('fit', 12.6),
  fitWPhone: q('fitp', 14.5),
  lawn: { key: 'grass', radius: 60, tint: 0x95a874 },
  sun: { color: 0xffe9c8, intensity: 2.5, pos: [-8, 14, 9] },
  exposure: 1.3,
  envIntensity: 1.2,
  domeLevel: 1.3,
  cam: {
    flip: false,
    a0: -0.62,
    a1: -0.1,
    heroA: 0.12,
    elevHero: 0.18,
    elevBuild: 0.5,
    elevEnd: 0.3,
    fovDesk: 32,
    fovPhone: 44,
    shareDesk: 0.56,
    sharePhone: 1.05,
    offsetPhone: 0.2,
  },
};

// SGC Roofing: a two-story Craftsman, re-roofed row by row in navy under a storm sky that clears to sun.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/craftsman.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 4.7),
  textures: {
    limestone: { src: 'img/tex/tex-limestone.png', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, filter: 'saturate(0.8) brightness(1.05)' },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xcfd2d4 },
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.4, nstr: 6, rough: 0.86, color: 0x6f9ac8, filter: 'brightness(1.5) saturate(0.7)' },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xcbd8ae },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5a7a44, nscale: 2.5 },
  },
  materials: [
    [/^tree_1/, 'hide'],
    [/mortar/, { color: 0xb7b2a8, roughness: 0.95 }], [/limestone/, 'limestone'],
    [/^ridge_cap/, { color: 0x8dc63f, roughness: 0.6 }],
    [/shingles|roof_course|starter_course/, 'shingles'],
    [/^front_door_\d/, { color: 0x8dc63f, roughness: 0.45 }], [/^garage_door_\d/, { color: 0x1d3b57, roughness: 0.5 }],
    [/siding/, { color: 0xdfe5ea, roughness: 0.7 }],
    [/^(fascia|soffit|trim|porch_column|window_\d+ )/, { color: 0xf4f6f7, roughness: 0.55 }],
    [/gutter|downspout/, { color: 0x10293d, roughness: 0.4, metalness: 0.5 }],
    [/concrete/, 'concrete'], [/leaves|shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.17, 1], [/^roof_deck_/, 0.17, 0.31, 1], [/^underlayment_/, 0.31, 0.45, 1],
    [/^(valley_flashing|drip_edge|starter_course)/, 0.45, 0.50, 1], [/^roof_course_/, 0.50, 0.76, 1],
    [/^(ridge_cap|ridge_vent|pipe_boot_)/, 0.76, 0.81, 1], [/^(gutter_|downspout_)/, 0.80, 0.87, 1],
  ],
  dusk: null, clear: [0.84, 0.99], clearColor: 0xbfcde0, clearFrom: { sun: 0.45, env: 0.65, dome: 0.78, exp: 0.9 },
  lamps: [], focus: [0, q('fy', PH ? 4.6 : 9.5), 0], fitW: q('fit', 27), fitWPhone: q('fitp', 27), lawn: { key: 'grass', radius: q('lr', 75), tint: 0xcbd8ae },
  sun: { color: 0xffe4bd, intensity: 2.6, pos: [-14, 10, 9] }, exposure: q('ex', 1.9), dome: q('dome', 2.2), envIntensity: 1.2,
  cam: { a0: -0.85, a1: 0.6, heroA: 0.2, elevHero: 0.11, elevBuild: 0.3, elevEnd: 0.1, fovDesk: q('fov', 34), offsetPhone: q('off', 0.32), sharePhone: q('shp', 1.0), fovPhone: q('fovp', 48) },
};

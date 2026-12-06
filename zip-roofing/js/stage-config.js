// Zip Roofing of McKinney: a two-story Craftsman, re-roofed in charcoal under a bright noon sky. The shingle rows zip in sideways.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/craftsman.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 3.4), skyMode: 'far',
  textures: {
    limestone: { src: 'img/tex/tex-limestone.png', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, filter: 'saturate(0.9) brightness(1.02)' },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd9d6cf },
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.4, nstr: 6, rough: 0.86, color: 0x8c8a86, filter: 'brightness(0.8) saturate(0)' },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xd8d6a0 },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x4f8a3a, nscale: 2.5 },
  },
  materials: [
    [/^tree_1/, 'hide'],
    [/mortar/, { color: 0xb7b2a8, roughness: 0.95 }], [/limestone/, 'limestone'],
    [/^ridge_cap/, { color: 0x74d25d, roughness: 0.55 }], [/^ridge_vent/, { color: 0x1c262d, roughness: 0.5 }],
    [/shingles|roof_course|starter_course/, 'shingles'],
    [/^drip_edge/, { color: 0x74d25d, roughness: 0.4, metalness: 0.4 }],
    [/^front_door /, { color: 0x74d25d, roughness: 0.45 }], [/^garage_door /, { color: 0x273641, roughness: 0.5 }],
    [/siding/, { color: 0x3d5566, roughness: 0.7 }],
    [/^(fascia|soffit|trim|porch_column|porch_base_\d+__trim|window_\d+ )/, { color: 0xf1f4f2, roughness: 0.55 }],
    [/gutter|downspout/, { color: 0x1a232a, roughness: 0.4, metalness: 0.5 }],
    [/concrete/, 'concrete'], [/leaves|shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.15, 1], [/^roof_deck_/, 0.15, 0.28, 1], [/^underlayment_/, 0.28, 0.40, 1],
    [/^(valley_flashing|drip_edge|starter_course|pipe_boot_)/, 0.40, 0.46, 1], [/^roof_course_/, 0.46, 0.80, 2],
    [/^(ridge_cap|ridge_vent)/, 0.80, 0.86, 1], [/^(gutter_|downspout_)/, 0.86, 0.95, 1],
  ],
  dusk: null, lamps: [],
  focus: [0, q('fy', PH ? 4.6 : 4.8), 0], fitW: q('fit', 27), fitWPhone: q('fitp', 25), lawn: { key: 'grass', radius: q('lr', 75), tint: 0xd8d6a0 },
  sun: { color: 0xfff6e8, intensity: 3.0, pos: [-5, 26, 9] }, exposure: q('ex', 1.25), envIntensity: 1.1,
  cam: { a0: q('a0', 0.8), a1: q('a1', -0.4), heroA: q('ha', -0.22), elevHero: 0.05, elevBuild: 0.4, elevEnd: 0.14, fovDesk: q('fov', 34), offsetPhone: q('off', 0.41), sharePhone: q('shp', 1.0), fovPhone: q('fovp', 48) },
};

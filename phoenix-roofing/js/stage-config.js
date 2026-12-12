// Phoenix Roofing & Construction, Inc.: ChatGPT 2-story brick-and-stone house (house_2story_gable_stone.glb) in the Plano cul-de-sac overcast panorama.
// Shingle rows tinted midnight navy, electric-cobalt ridge cap/starter/door, slate-grey gutters. Query params (?rot=, ?a0=...) are for tuning only.
const q = (k, d) => { const v = new URLSearchParams(location.search).get(k); return v === null ? d : +v; };
export const config = {
  model: new URL('../models/gablestone.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: q('rot', 0.15), skyBlur: 0.006,
  textures: {
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.4, nstr: 6, rough: 0.84, filter: 'brightness(1.5) saturate(0.2)', color: 0x24338f },
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.7, nstr: 4, rough: 0.9, filter: 'saturate(0.8) brightness(1.0)' },
    limestone: { src: 'img/tex/tex-limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, color: 0xe4ddd0 },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd6d2ca },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xa4ab88, filter: 'saturate(0.45) brightness(0.95)' },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5f7a3c, nscale: 2.5 },
  },
  materials: [
    [/^tree/, 'hide'], [/lawn|ground/, 'hide'],
    [/^window_\d+_glass/, { color: 0x2b3f66, roughness: 0.06, metalness: 0.2 }],
    [/^window_\d+_stone/, 'limestone'],
    [/^front_door/, { color: 0x1a2cf0, roughness: 0.4 }],
    [/^garage_door/, { color: 0xc9ccd2, roughness: 0.6 }],
    [/^(ridge_cap|starter_course)/, { color: 0x1a2cf0, roughness: 0.45, metalness: 0.3 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x1c2250, roughness: 0.4, metalness: 0.5 }],
    [/^roof_course/, 'shingles'],
    [/^(gutter|downspout)/, { color: 0x949494, roughness: 0.4, metalness: 0.55 }],
    [/^(fascia|soffit|window|trim|porch_)/, { color: 0xeaeff3, roughness: 0.65 }],
    [/^walls_siding/, { color: 0xdde2e8, roughness: 0.8 }],
    [/^walls_stone_stone/, 'limestone'], [/^walls_brick_brick/, 'brick'],
    [/^(foundation|driveway|front_walk)/, 'concrete'], [/^shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.15, 1], [/^roof_deck_/, 0.15, 0.30, 1], [/^(valley_flashing|pipe_boot)/, 0.29, 0.33, 1],
    [/^underlayment_/, 0.32, 0.43, 1], [/^(drip_edge|starter_course)/, 0.42, 0.46, 1], [/^roof_course_/, 0.45, 0.70, 1],
    [/^roof_vent/, 0.68, 0.72, 1], [/^ridge_cap/, 0.71, 0.78, 1], [/^(fascia|soffit)/, 0.78, 0.82, 1], [/^(gutter_|downspout_)/, 0.80, 0.92, 1],
  ],
  dusk: null, lamps: [],
  focus: [q('fx', 0), q('fy', 3.6), q('fz', 0)], fitW: q('fw', 27), fitWPhone: q('fwp', 35), lawn: { key: 'grass', radius: 78, tint: 0xffffff },
  cam: { flip: true, a0: q('a0', 0.62), a1: q('a1', -0.4), heroA: q('ha', -0.18), elevHero: 0.06, elevBuild: 0.3, elevEnd: 0.09, fovDesk: 32, fovPhone: 46, shareDesk: q('sd', 0.46), sharePhone: 1.25, offsetPhone: q('op', 0.31) },
  sun: { color: 0xfff4e6, intensity: q('si', 2.0), pos: [q('sx', 10), q('sy', 12), q('sz', 12)] }, exposure: q('ex', 1.4), envIntensity: q('ei', 1.5),
};

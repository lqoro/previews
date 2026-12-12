// JMAC Construction: ChatGPT 1-story L-shaped brick house (house_brick_lshape.glb) in the late-autumn street panorama.
// Shingle rows charcoal, brand-red ridge cap, door and starter. Query params (?rot=, ?a0=...) are for tuning only.
const q = (k, d) => { const v = new URLSearchParams(location.search).get(k); return v === null ? d : +v; };
export const config = {
  model: new URL('../models/lshape.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: q('rot', 1.85), skyBlur: 0.006,
  textures: {
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.4, nstr: 6, rough: 0.86, filter: 'brightness(1.25) saturate(0)', color: 0x5d5858 },
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.5, nstr: 4, rough: 0.9, filter: 'saturate(1.1) brightness(1.02)', color: 0xf6b894 },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd6d0c6 },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xd2bd78, filter: 'saturate(0.5) brightness(1.15)' },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x6c7a3c, nscale: 2.5 },
  },
  materials: [
    [/^tree/, 'hide'], [/lawn|ground/, 'hide'],
    [/^window_\d+_glass/, { color: 0x2d3b4b, roughness: 0.06, metalness: 0.2 }],
    [/^front_door/, { color: 0xd01f1f, roughness: 0.4 }],
    [/^garage_door_\d__trim/, { color: 0xf1ebdf, roughness: 0.65 }],
    [/^garage_door/, { color: 0xd8d2c6, roughness: 0.6 }],
    [/^(ridge_cap|starter_course)/, { color: 0xd91f1f, roughness: 0.45, metalness: 0.2 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent|chimney_flashing|mailbox)/, { color: 0x2a2626, roughness: 0.4, metalness: 0.5 }],
    [/^roof_course/, 'shingles'],
    [/^(gutter|downspout)/, { color: 0x3a3535, roughness: 0.45, metalness: 0.4 }],
    [/^(fascia|soffit|window|trim)/, { color: 0xf1ebdf, roughness: 0.65 }],
    [/^walls_brick__mortar/, { color: 0xb9afa2, roughness: 0.95 }],
    [/^(walls_brick__brick|gable_wall|entry_arch|chimney__brick)/, 'brick'],
    [/^(foundation|driveway|front_walk|chimney__concrete)/, 'concrete'], [/^shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.15, 1], [/^roof_deck_/, 0.15, 0.30, 1],
    [/^underlayment_/, 0.30, 0.40, 1], [/^(valley_flashing|pipe_boot|chimney_flashing)/, 0.38, 0.42, 1], [/^(drip_edge|starter_course)/, 0.40, 0.46, 1],
    [/^roof_course_/, 0.45, 0.74, 1],
    [/^roof_vent/, 0.72, 0.77, 1], [/^ridge_cap/, 0.75, 0.83, 1], [/^(fascia|soffit)/, 0.82, 0.87, 1], [/^(gutter_|downspout_)/, 0.86, 0.94, 1],
  ],
  dusk: null, lamps: [],
  focus: [q('fx', 0), q('fy', 3.0), q('fz', 0.8)], fitW: q('fw', 30), fitWPhone: q('fwp', 38), lawn: { key: 'grass', radius: 80, tint: 0xffffff },
  cam: { a0: q('a0', -0.55), a1: q('a1', 0.5), heroA: q('ha', 0.15), elevHero: 0.08, elevBuild: q('eb', 0.26), elevEnd: 0.1, fovDesk: 32, fovPhone: 46, center: true, shareCenter: q('sc', 0.76), offsetCenter: q('oc', 0.36), shareDesk: 0.5, sharePhone: 1.25, offsetPhone: q('op', 0.3) },
  camPhone: { a0: q('pa0', -0.3), a1: q('pa1', 0.35), heroA: 0.1, elevHero: 0.1 },
  sun: { color: 0xffc78f, intensity: q('si', 2.7), pos: [q('sx', -12), q('sy', 9), q('sz', 14)] }, exposure: q('ex', 1.4), envIntensity: q('ei', 1.4),
};

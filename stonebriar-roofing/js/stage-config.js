// Stonebriar Roofing: French-country brick house (ChatGPT model) in the golden-hour street panorama, brand-blue shingles.
const q = (k, d) => { const v = new URLSearchParams(location.search).get(k); return v === null ? d : +v; };
export const config = {
  model: new URL('../models/tudor.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: q('rot', 4.2), skyBlur: 0.006,
  textures: {
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.4, nstr: 6, rough: 0.86, filter: 'brightness(2.4) saturate(0.25)', color: 0x5f8fd6 },
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.2, nstr: 5, rough: 0.9, filter: 'saturate(0.8) brightness(1.0)' },
    limestone: { src: 'img/tex/tex-limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, color: 0xe6dfd0 },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd9d2c6 },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xcfd39e },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x4c6a3a, nscale: 2.5 },
  },
  materials: [
    [/^tree/, 'hide'], [/lawn|ground/, 'hide'],
    [/glass/, { color: 0x56707f, roughness: 0.06, metalness: 0.2 }],
    [/^front_door/, { color: 0x2868b8, roughness: 0.42 }],
    [/^garage_door/, { color: 0xe9e9e6, roughness: 0.6 }],
    [/^(ridge_cap|starter_course)/, { color: 0x6a6e74, roughness: 0.8 }],
    [/^roof_course/, 'shingles'],
    [/^copper_roof/, { color: 0x5a6068, roughness: 0.36, metalness: 0.7 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x606060, roughness: 0.4, metalness: 0.65 }],
    [/gutter|downspout/, { color: 0x555759, roughness: 0.4, metalness: 0.6 }],
    [/^(fascia|soffit|window|bay_window)/, { color: 0xeeeeea, roughness: 0.65 }],
    [/^(walls_stone|trim|chimney_cap)/, 'limestone'], [/^(walls_brick|chimney)/, 'brick'],
    [/^(foundation|driveway|front_walk)/, 'concrete'], [/shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.14, 1], [/^roof_deck_/, 0.14, 0.27, 1], [/^underlayment_/, 0.26, 0.34, 1],
    [/^(drip_edge|starter_course)/, 0.33, 0.37, 1], [/^roof_course_/, 0.36, 0.56, 1], [/^ridge_cap/, 0.55, 0.60, 1],
    [/^(fascia|soffit)/, 0.57, 0.62, 1], [/^(gutter_|downspout_)/, 0.60, 0.72, 1],
    [/^(valley_flashing|pipe_boot|roof_vent)/, 0.78, 0.92, 1],
  ],
  dusk: null, lamps: [],
  focus: [0, q('fy', 3.4), 0], fitW: q('fw', 25), fitWPhone: q('fwp', 34), lawn: { key: 'grass', radius: 78, tint: 0xffffff },
  cam: { deskMul: q('dm', 1.3), flipDesk: true, a0: q('a0', -0.95), a1: q('a1', 0.3), heroA: q('ha', 0.2), elevHero: 0.05, elevBuild: 0.34, elevEnd: 0.08, fovDesk: 32, fovPhone: 46, shareDesk: q('sd', 0.46), sharePhone: 1.25, offsetPhone: q('op', 0.31) },
  sun: { color: 0xffd9aa, intensity: q('si', 3.0), pos: [q('sx', -16), q('sy', 7), q('sz', 12)] }, exposure: q('ex', 1.7), envIntensity: q('ei', 1.5),
};

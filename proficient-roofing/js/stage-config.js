// Proficient Roofing, LLC: ChatGPT French-country brick house (house_tudor.glb) on an autumn street panorama; navy shingle rows, brand-green ridge cap and door.
const q = (k, d) => { const v = new URLSearchParams(location.search).get(k); return v === null ? d : +v; };
export const config = {
  model: new URL('../models/tudor.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: q('rot', 3.2), skyBlur: 0.006,
  textures: {
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.4, nstr: 6, rough: 0.84, filter: 'brightness(2.0) saturate(0.2)', color: 0x2a5aa6 },
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.2, nstr: 5, rough: 0.9, filter: 'saturate(0.9) brightness(1.02)' },
    limestone: { src: 'img/tex/tex-limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, color: 0xe9e0cf },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd6cfc2 },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xcfc27a, filter: 'hue-rotate(-22deg) saturate(0.75) brightness(1.0)' },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x7a5a2a, nscale: 2.5 },
  },
  materials: [
    [/^tree/, 'hide'], [/lawn|ground/, 'hide'],
    [/glass/, { color: 0x34495e, roughness: 0.06, metalness: 0.2 }],
    [/^front_door/, { color: 0x429539, roughness: 0.4 }],
    [/^garage_door/, { color: 0xd8dde3, roughness: 0.6 }],
    [/^(ridge_cap|starter_course)/, { color: 0x429539, roughness: 0.45, metalness: 0.3 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent|chimney_cap)/, { color: 0x1c3358, roughness: 0.4, metalness: 0.5 }],
    [/^roof_course/, 'shingles'],
    [/gutter|downspout/, { color: 0xe9edf2, roughness: 0.45, metalness: 0.4 }],
    [/^(fascia|soffit|window|bay_window)/, { color: 0xf1ede2, roughness: 0.65 }],
    [/^(walls_stone|trim)/, 'limestone'], [/^(walls_brick|chimney)/, 'brick'],
    [/^(foundation|driveway|front_walk)/, 'concrete'], [/shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.16, 1], [/^roof_deck_/, 0.16, 0.30, 1], [/^(valley_flashing|pipe_boot)/, 0.29, 0.34, 1],
    [/^underlayment_/, 0.33, 0.43, 1], [/^(drip_edge|starter_course)/, 0.42, 0.46, 1], [/^roof_course_/, 0.45, 0.68, 1],
    [/^roof_vent/, 0.66, 0.70, 1], [/^ridge_cap/, 0.69, 0.76, 1], [/^(fascia|soffit)/, 0.76, 0.80, 1], [/^(gutter_|downspout_)/, 0.78, 0.93, 1],
  ],
  dusk: null, lamps: [],
  focus: [0, q('fy', 3.4), 0], fitW: q('fw', 25), fitWPhone: q('fwp', 34), lawn: { key: 'grass', radius: 78, tint: 0xffffff },
  cam: { deskMul: q('dm', 1.4), flipDesk: true, a0: q('a0', -0.7), a1: q('a1', 0.4), heroA: q('ha', 0.2), elevHero: 0.06, elevBuild: 0.3, elevEnd: 0.09, fovDesk: 32, fovPhone: 46, shareDesk: q('sd', 0.46), sharePhone: 1.25, offsetPhone: q('op', 0.31) },
  sun: { color: 0xffbf85, intensity: q('si', 2.8), pos: [q('sx', -14), q('sy', 7), q('sz', 12)] }, exposure: q('ex', 1.45), envIntensity: q('ei', 1.4),
};

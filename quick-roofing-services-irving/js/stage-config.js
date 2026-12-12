// Quick Roofing Services Irving: French-country brick house (ChatGPT model) in the post-hailstorm street panorama, wine shingles, brass-gold trim.
const q = (k, d) => { const v = new URLSearchParams(location.search).get(k); return v === null ? d : +v; };
export const config = {
  model: new URL('../models/tudor.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: q('rot', 0.5), skyBlur: 0.006,
  textures: {
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.4, nstr: 6, rough: 0.86, filter: 'brightness(2.2) saturate(0.25)', color: 0x8a2f55 },
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.2, nstr: 5, rough: 0.9, filter: 'saturate(0.85) brightness(1.02)' },
    limestone: { src: 'img/tex/tex-limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, color: 0xeee6d6 },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd9d2c6 },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xc4d29c },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x4c6a3a, nscale: 2.5 },
  },
  materials: [
    [/^tree/, 'hide'], [/lawn|ground/, 'hide'],
    [/glass/, { color: 0x4d6575, roughness: 0.06, metalness: 0.2 }],
    [/^front_door/, { color: 0x5b1637, roughness: 0.4 }],
    [/^garage_door/, { color: 0xb8a995, roughness: 0.6 }],
    [/^(ridge_cap|starter_course)/, { color: 0xe3a82b, roughness: 0.38, metalness: 0.55 }],
    [/^roof_course/, 'shingles'],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0xd9a31f, roughness: 0.38, metalness: 0.65 }],
    [/gutter|downspout/, { color: 0xf3e6cf, roughness: 0.45, metalness: 0.4 }],
    [/^(fascia|soffit|window|bay_window)/, { color: 0xf3ead9, roughness: 0.65 }],
    [/^(walls_stone|trim|chimney_cap)/, 'limestone'], [/^(walls_brick|chimney)/, 'brick'],
    [/^(foundation|driveway|front_walk)/, 'concrete'], [/shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.14, 1], [/^roof_deck_/, 0.14, 0.27, 1], [/^(valley_flashing|pipe_boot)/, 0.26, 0.31, 1],
    [/^underlayment_/, 0.30, 0.39, 1], [/^(drip_edge|starter_course)/, 0.38, 0.42, 1], [/^roof_course_/, 0.41, 0.66, 1],
    [/^roof_vent/, 0.64, 0.68, 1], [/^ridge_cap/, 0.67, 0.73, 1], [/^(fascia|soffit)/, 0.72, 0.76, 1], [/^(gutter_|downspout_)/, 0.75, 0.90, 1],
  ],
  dusk: null, lamps: [],
  focus: [0, q('fy', 3.4), 0], fitW: q('fw', 26), fitWPhone: q('fwp', 34), lawn: { key: 'grass', radius: 78, tint: 0xffffff },
  cam: { deskMul: q('dm', 1.5), flipDesk: false, a0: q('a0', 0.85), a1: q('a1', -0.4), heroA: q('ha', -0.15), elevHero: 0.06, elevBuild: 0.3, elevEnd: 0.08, fovDesk: 32, fovPhone: 46, shareDesk: q('sd', 0.46), sharePhone: 1.25, offsetPhone: q('op', 0.31) },
  sun: { color: 0xffe6c4, intensity: q('si', 2.5), pos: [q('sx', 9), q('sy', 5), q('sz', 12)] }, exposure: q('ex', 1.6), envIntensity: q('ei', 1.5),
};

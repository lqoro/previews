// Hass Roofing: a 1-story board-and-batten ranch on a bluebonnet street. Terracotta-orange shingle rows go on, black ridge and gutters, orange door.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/house.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 1.3), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex-shingles.webp', scale: 1.2, nstr: 6, rough: 0.86, color: q('sc', 0xff9050), filter: 'sepia(1) saturate(2.4) brightness(1.5) contrast(1.05)' },
    limestone: { src: 'img/tex-limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, color: 0xf0e6d2 },
    cedar: { src: 'img/tex-cedar.webp', scale: 1.0, nstr: 3, rough: 0.72, filter: 'saturate(0.8) brightness(1.0)' },
    concrete: { src: 'img/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd8d0c4 },
    grass: { src: 'img/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xa8be74, filter: 'brightness(1.4) saturate(0.6)' },
    leaves: { src: 'img/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5a7a44, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^ridge_cap/, { color: 0x14100e, roughness: 0.42, metalness: 0.4 }],
    [/^drip_edge/, { color: 0xff6b12, roughness: 0.4, metalness: 0.5 }],
    [/^front_door/, { color: 0xff6b12, roughness: 0.4 }],
    [/^walls_siding/, { color: 0xf0ebe0, roughness: 0.82 }],
    [/^trim/, { color: 0xffffff, roughness: 0.6 }],
    [/^(fascia|soffit)/, { color: 0x15110f, roughness: 0.6 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/^(gutter|downspout)/, { color: 0x15110f, roughness: 0.38, metalness: 0.4 }],
    [/mortar/, { color: 0xb7b2a8, roughness: 0.95 }], [/limestone|wainscot/, 'limestone'],
    [/glass/, { color: 0x1f2c38, roughness: 0.06, metalness: 0.7 }],
    [/porch_post|carport_post|carport_beam/, 'cedar'],
    [/concrete|foundation|porch_floor|front_walk|gravel/, 'concrete'], [/leaves|shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.17, 1], [/^roof_deck_/, 0.14, 0.30, 1], [/^underlayment_/, 0.28, 0.43, 1],
    [/^(drip_edge|starter_course)/, 0.43, 0.48, 1], [/^roof_course_/, 0.46, 0.72, 1],
    [/^(roof_vent|pipe_boot)/, 0.70, 0.75, 1], [/^ridge_cap/, 0.73, 0.79, 1],
    [/^(gutter_|downspout_|fascia|soffit)/, 0.78, 0.88, 1],
  ],
  dusk: [0.90, 0.99], lamps: [[-3.5, 2.6, 6.0], [3.5, 2.6, 6.0]], lampColor: 0xffb45e, lampIntensity: 14, lampDist: 11,
  duskTo: { bg: 0.75, env: 0.6, sun: 0.9, exposure: 0.97, lawn: 0.85 }, duskSun: 0xffa24a,
  focus: [q('fx', 1.3), q('fy', 1.5), 0], focusPhone: [q('fxp', 0), q('fyp', 1.5), 0], fitW: q('fit', 25.5), fitWPhone: q('fitp', 31), lawn: { key: 'grass', radius: q('lr', 75), tint: 0xa8be74 },
  sun: { color: 0xfff0d6, intensity: 2.8, pos: [q('sx', 14), q('sy', 12), q('sz', 10)] }, exposure: q('ex', 1.3), domeGain: q('dome', 1.35), envIntensity: 1.2,
  cam: { a0: q('a0', 0.5), a1: q('a1', -0.3), heroA: 0.2, elevHero: q('eh', 0.06), elevBuild: q('eb', 0.2), elevEnd: q('ee', 0.07), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.15) },
};

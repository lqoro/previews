// Rolling Plains Home Services: a 1-story ranch on open prairie. Barn-terracotta shingle rows, cobalt ridge and trim, gold door,
// low side sun that sinks into a lamp-lit dusk. Tunables come from the query string while framing (?rot=&fit=&a0=...).
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/house.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 0.95), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex-shingles.webp', scale: 1.2, nstr: 6, rough: 0.86, color: 0xff9a74, filter: 'brightness(1.85) contrast(0.95)' },
    limestone: { src: 'img/tex-limestone.webp', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, color: 0xf3e3c2 },
    cedar: { src: 'img/tex-cedar.webp', scale: 1.0, nstr: 3, rough: 0.72, filter: 'saturate(0.8) brightness(1.0)' },
    concrete: { src: 'img/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd8d0c0 },
    grass: { src: 'img/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xd9c985, filter: 'brightness(1.3) saturate(0.7) sepia(0.2)' },
    leaves: { src: 'img/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5a7a44, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^ridge_cap/, { color: 0x1b2a6b, roughness: 0.5, metalness: 0.2 }],
    [/^(drip_edge|starter_course)/, { color: 0xffc233, roughness: 0.4, metalness: 0.5 }],
    [/^front_door/, { color: 0xffc233, roughness: 0.42 }],
    [/^walls_siding/, { color: 0xf1e2bb, roughness: 0.82 }],
    [/^(trim|window_\d+$)/, { color: 0xfbf3df, roughness: 0.6 }],
    [/^fascia/, { color: 0x1b2a6b, roughness: 0.55 }],
    [/^soffit/, { color: 0xf1e2bb, roughness: 0.7 }],
    [/^(roof_course)/, 'shingles'],
    [/^(gutter|downspout)/, { color: 0x1b2a6b, roughness: 0.38, metalness: 0.4 }],
    [/mortar/, { color: 0xb7b2a8, roughness: 0.95 }], [/limestone|wainscot/, 'limestone'],
    [/glass/, 'winglow'],
    [/porch_post|carport_post|carport_beam/, 'cedar'],
    [/concrete|foundation|porch_floor|front_walk|gravel/, 'concrete'], [/leaves|shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.15, 1], [/^roof_deck_/, 0.14, 0.27, 1], [/^underlayment_/, 0.28, 0.39, 1],
    [/^(drip_edge|starter_course)/, 0.40, 0.45, 1], [/^roof_course_/, 0.44, 0.74, 1],
    [/^(roof_vent|pipe_boot)/, 0.73, 0.78, 1], [/^ridge_cap/, 0.77, 0.83, 1],
    [/^(gutter_|downspout_|fascia|soffit)/, 0.82, 0.88, 1],
  ],
  dusk: [0.88, 0.99], lamps: [[-3.5, 2.6, 6.0], [3.5, 2.6, 6.0]], lampColor: 0xffb45e, lampIntensity: 14, lampDist: 11, winGlow: 2.2,
  duskTo: { bg: 0.6, env: 0.5, sun: 0.7, exposure: 0.95, lawn: 0.85 }, duskSun: 0xff7a3d,
  focus: [q('fx', 1.1), q('fy', 1.5), 0], focusPhone: [q('fxp', 0.5), q('fyp', 1.5), 0], fitW: q('fit', 28.5), fitWPhone: q('fitp', 32), lawn: { key: 'grass', radius: q('lr', 75), tint: 0xd9c985 },
  sun: { color: 0xffc98c, intensity: q('si', 3.0), pos: [q('sx', -16), q('sy', 7), q('sz', 8)] }, exposure: q('ex', 1.45), domeGain: q('dome', 1.35), envIntensity: 1.2,
  cam: { a0: q('a0', 0.6), a1: q('a1', -0.55), heroA: 0.2, elevHero: q('eh', 0.06), elevBuild: q('eb', 0.2), elevEnd: q('ee', 0.07), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3) },
};

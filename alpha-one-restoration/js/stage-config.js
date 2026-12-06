// Alpha One Restoration: ChatGPT-made 1.5-story gable-front cottage in the street-twilight panorama.
// Brand colours on the model: navy shingle rows, brand-blue siding, white trim, light-blue ridge cap, lamp-amber door.
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/cottage.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 1.2), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 6, rough: 0.86, color: 0x8aa4d8, filter: 'grayscale(1) brightness(1.5) contrast(1.05)' },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xb8b2a8 },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0x8a9664, filter: 'brightness(1.4) saturate(0.6)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x3f5a38, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^shrub/, 'leaves'],
    [/glass/, 'winglow'],
    [/^ridge_cap/, { color: 0x8cc8ee, roughness: 0.5 }],
    [/front_door door/, { color: 0xd98a2b, roughness: 0.38 }],
    [/walls_siding|dormer.* siding/, { color: 0x3a98d0, roughness: 0.78 }],
    [/^(gutter|downspout)/, { color: 0xe9eef2, roughness: 0.36, metalness: 0.35 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x151c2e, roughness: 0.42, metalness: 0.6 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/trim|fascia|soffit|porch_column|porch_rail|window_\d+ /, { color: 0xf4f6f8, roughness: 0.5 }],
    [/concrete|foundation|front_walk/, 'concrete'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.13, 1], [/^roof_deck_/, 0.13, 0.27, 1], [/^underlayment_/, 0.27, 0.38, 1],
    [/^(drip_edge|starter_course)/, 0.38, 0.46, 1], [/^roof_course_/, 0.45, 0.70, 1], [/^ridge_cap/, 0.70, 0.74, 1],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.73, 0.78, 1], [/^(fascia|soffit|gutter_|downspout_)/, 0.78, 0.86, 1],
  ],
  dusk: [0.9, 0.99], lamps: [[0, 2.6, 7.5], [-3, 2.8, 7], [3, 2.8, 7]], lampColor: 0xffb454, lampIntensity: 12, lampDist: 10, winGlow: 2.6,
  duskTo: { bg: 0.8, env: 0.55, sun: 0.6, exposure: 0.95, lawn: 0.8 }, duskSun: 0xff8a50,
  focus: [q('fx', 0), q('fy', 3.2), q('fz', 0)], focusPhone: [q('fxp', 0), q('fyp', 3.2), 0], fitW: q('fit', 22.5), fitWPhone: q('fitp', 25),
  lawn: { key: 'grass', radius: q('lr', 75), tint: 0x8a9664 },
  sun: { color: 0xffcc9a, intensity: q('si', 2.2), pos: [q('sx', -18), q('sy', 7), q('sz', 9)] }, exposure: q('ex', 1.2), domeGain: q('dome', 1.3), envIntensity: q('env', 1.3),
  cam: { a0: q('a0', -0.6), a1: q('a1', 0.5), heroA: 0.2, elevHero: q('eh', 0.06), elevBuild: q('eb', 0.22), elevEnd: q('ee', 0.07), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3), modelLeft: true },
};

// North Texas A2Z Roofing: ChatGPT 1.5-story gable-front cottage (house_cottage.glb) re-roofed in slate shingles with an
// OSB-amber ridge cap and door, lilac siding and white trim, in the ChatGPT spring-street panorama (bluebonnet median, redbuds).
// Camera sweeps from front-right to front-left (the other way round from the other cottage builds).
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/cottage.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 0.4), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 6, rough: 0.86, color: 0xa7b2b8, filter: 'grayscale(1) brightness(1.55) contrast(1.05)' },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xddd8cf },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xe6e4a4, filter: 'brightness(1.3) saturate(0.42)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x4f8f3c, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^shrub/, 'leaves'],
    [/glass/, { color: 0x24323f, roughness: 0.08, metalness: 0.6 }],
    [/^(ridge_cap)/, { color: 0xe3a23c, roughness: 0.5 }],
    [/front_door door/, { color: 0xe3a23c, roughness: 0.4 }],
    [/walls_siding|dormer.* siding/, { color: 0x7f73ae, roughness: 0.78 }],
    [/^(gutter|downspout)/, { color: 0x2c3033, roughness: 0.4, metalness: 0.45 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x24282a, roughness: 0.42, metalness: 0.6 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/trim|fascia|soffit|porch_column|porch_rail|window_\d+ /, { color: 0xfaf7f2, roughness: 0.5 }],
    [/concrete|foundation|front_walk/, 'concrete'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.13, 1], [/^roof_deck_/, 0.12, 0.28, 1], [/^underlayment_/, 0.27, 0.42, 1],
    [/^(drip_edge|starter_course)/, 0.41, 0.46, 1], [/^roof_course_/, 0.45, 0.76, 1], [/^ridge_cap/, 0.76, 0.82, 1],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.80, 0.86, 1], [/^(fascia|soffit|gutter_|downspout_)/, 0.84, 0.94, 1],
  ],
  hidePhone: [/^roof_truss_/],
  dusk: null, lamps: [],
  focus: [q('fx', 0), q('fy', 3.2), q('fz', 0)], focusPhone: [q('fxp', 0), q('fyp', 3.2), 0], fitW: q('fit', 20), fitWPhone: q('fitp', 25.5),
  lawn: { key: 'grass', radius: q('lr', 75), tint: 0xf0eab4 },
  sun: { color: 0xfff3dc, intensity: q('si', 3.1), pos: [q('sx', 15), q('sy', 16), q('sz', 11)] }, exposure: q('ex', 1.3), domeGain: q('dome', 1.25), envIntensity: q('env', 1.25),
  cam: { modelLeft: false, a0: q('a0', 0.62), a1: q('a1', -0.55), heroA: q('ha', -0.2), elevHero: q('eh', 0.06), elevBuild: q('eb', 0.27), elevEnd: q('ee', 0.08), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3), xDesk: q('xd', 0.07) },
};

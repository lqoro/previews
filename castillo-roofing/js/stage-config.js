// Castillo Roofing: ChatGPT-made house_split_traditional (painted-brick 1.5-story, three dormers) in the ChatGPT sky-street-summer panorama.
// Page palette: olive shingles, ochre ridge cap, terracotta door and gutters, cream paint and trim. Summer afternoon sun that warms at the end.
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
const OCHRE = 0xe8b01c, TERRA = 0xb5441f, CREAM = 0xf3ead0, OLIVE = 0x2b3014;

export const config = {
  model: new URL('../models/split.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 1.57), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 3.5, rough: 0.9, color: 0x8d9552, filter: 'grayscale(1) brightness(1.5) contrast(.95)' },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xdcd2b8 },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xdcd3a2, filter: 'sepia(0.5) saturate(0.5) brightness(1.5)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5f8040, nscale: 2.5 },
  },
  materials: [
    [/^tree/, 'hide'], [/^(shrub|boxwood)/, 'leaves'], [/glass/, { color: 0x9fbfd0, roughness: 0.05, metalness: 0.1 }],
    [/^ridge_cap/, { color: OCHRE, roughness: 0.5 }],
    [/front_door/, { color: TERRA, roughness: 0.38 }],
    [/garage_door/, { color: 0xe6dcc0, roughness: 0.55 }],
    [/shutters/, { color: OLIVE, roughness: 0.5 }],
    [/walls_brick_painted|painted_brick/, { color: CREAM, roughness: 0.82 }],
    [/^(gutter|downspout)/, { color: TERRA, roughness: 0.38, metalness: 0.4 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x2a2c18, roughness: 0.42, metalness: 0.6 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/trim|fascia|soffit|stoop_hood|brackets/, { color: 0xfff6dc, roughness: 0.5 }],
    [/concrete|foundation|stoop|front_walk|driveway/, 'concrete'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.14, 1], [/^roof_deck_/, 0.14, 0.30, 1], [/^underlayment_/, 0.30, 0.40, 1],
    [/^(drip_edge|starter_course)/, 0.40, 0.45, 1], [/^roof_course_/, 0.44, 0.72, 1], [/^ridge_cap/, 0.72, 0.77, 1],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.76, 0.82, 1], [/^(fascia|soffit|gutter_|downspout_)/, 0.80, 0.88, 1],
  ],
  dusk: null,
  coolSun: { color: 0xffdca8, from: 0.86, to: 0.99 },
  focus: [q('fx', 0), q('fy', 3.4), q('fz', 0)], fitW: q('fit', 25.5), fitWPhone: q('fitp', 28.5),
  lawn: { key: 'grass', radius: q('lr', 75), tint: 0xdcd3a2 },
  sun: { color: 0xfff0cf, intensity: q('si', 3.1), pos: [q('sx', -16), q('sy', 12), q('sz', 11)] }, exposure: q('ex', 1.2), envIntensity: q('env', 1.2),
  cam: { a0: q('a0', -0.55), a1: q('a1', 0.55), heroA: 0.2, elevHero: q('eh', 0.1), elevBuild: q('eb', 0.26), elevEnd: q('ee', 0.1), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3) },
};

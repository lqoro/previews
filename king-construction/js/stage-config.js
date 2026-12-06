// King Construction Roofing & Remodeling: ChatGPT-made 1.5-story gable-front cottage in the street-bungalow panorama.
// Brand colours on the model: brand-red shingle rows, charcoal ridge cap / gutters / door, warm bone siding, white trim.
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/cottage.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 1.5), skyMode: 'far', skyBlur: 0.004,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 6, rough: 0.86, color: 0xff4a50, filter: 'grayscale(1) brightness(1.55) contrast(1.05)' },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xc4bdb2 },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xc2c98f, filter: 'brightness(1.55) saturate(0.6)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x44603a, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^shrub/, 'leaves'],
    [/glass/, 'glow'],
    [/^ridge_cap/, { color: 0x2a2224, roughness: 0.55 }],
    [/front_door door/, { color: 0x251f21, roughness: 0.38 }],
    [/walls_siding|dormer.* siding/, { color: 0xf3ece0, roughness: 0.78 }],
    [/^(gutter|downspout)/, { color: 0x2a2224, roughness: 0.4, metalness: 0.4 }],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x1c1517, roughness: 0.42, metalness: 0.6 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/trim|fascia|soffit|porch_column|porch_rail|window_\d+ /, { color: 0xfaf6ef, roughness: 0.5 }],
    [/concrete|foundation|front_walk/, 'concrete'],
  ],
  steps: [
    [/^roof_truss_/, 0.12, 0.20, 1], [/^roof_deck_/, 0.20, 0.32, 1], [/^underlayment_/, 0.32, 0.41, 1],
    [/^(drip_edge|starter_course)/, 0.41, 0.48, 1], [/^roof_course_/, 0.47, 0.70, 1], [/^ridge_cap/, 0.70, 0.74, 1],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.73, 0.77, 1], [/^(fascia|soffit|gutter_|downspout_)/, 0.77, 0.84, 1],
  ],
  dusk: [0.86, 0.98], duskK: 0.5, glowBase: 0x4a5a66, lamps: [[0, 2.6, 7.5], [-3, 2.8, 7], [3, 2.8, 7]],
  focus: [q('fx', 0), q('fy', 4.4), q('fz', 0)], focusPhone: [0, 3.2, 0], fitW: q('fit', 22.5), fitWPhone: q('fitp', 25),
  lawn: { key: 'grass', radius: q('lr', 75), tint: 0xc2c98f },
  sun: { color: 0xfff0d4, intensity: q('si', 2.4), pos: [q('sx', -8), q('sy', 15), q('sz', 14)] }, exposure: q('ex', 1.2), envIntensity: q('env', 1.3),
  cam: { a0: q('a0', -0.55), a1: q('a1', 0.5), heroA: 0.2, elevHero: q('eh', 0.06), elevBuild: q('eb', 0.22), elevEnd: q('ee', 0.07), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.47), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3) },
};

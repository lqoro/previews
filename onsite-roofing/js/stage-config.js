// Onsite Roofing and Construction: ChatGPT 1.5-story gable-front cottage (house_cottage.glb), re-roofed in burnished-copper
// shingles with a spruce ridge cap and door, under the ChatGPT prairie panorama (backdrop only), clear afternoon sun and towering clouds.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
const copperMetal = { color: 0xb8672b, roughness: 0.38, metalness: 0.6 };
export const config = {
  model: new URL('../models/cottage.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 0.9), skyMode: 'far',
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.3, nstr: 6, rough: 0.86, filter: 'grayscale(1) brightness(2.1) contrast(0.95)', color: 0xb4602a },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xdad6cc, filter: 'grayscale(1) brightness(1.1)' },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xc9c58a, filter: 'brightness(1.0) saturate(0.7)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x4d8a3c, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/^ridge_cap/, { color: 0x14564c, roughness: 0.5, metalness: 0.1 }],
    [/shingle|roof_course|starter_course/, 'shingles'],
    [/^(drip_edge|valley_flashing|pipe_boot|roof_vent)/, { color: 0x2b2420, roughness: 0.5, metalness: 0.4 }],
    [/^(gutter|downspout)/, copperMetal],
    [/^front_door/, { color: 0x14564c, roughness: 0.45 }],
    [/^walls_siding|siding/, { color: 0x9bb3a6, roughness: 0.75 }],
    [/^(trim|fascia|soffit|porch_column|porch_rail|window_\d+ )/, { color: 0xf5eee0, roughness: 0.55 }],
    [/^(front_walk|foundation)|concrete/, 'concrete'],
    [/shrub|leaves/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.13, 1, 3.5],
    [/^roof_deck_/, 0.11, 0.27, 1, 3.5],
    [/^underlayment_/, 0.25, 0.36, 1, 3.5],
    [/^(drip_edge|starter_course)/, 0.34, 0.40, 1, 2.5],
    [/^roof_course_/, 0.38, 0.74, 1, 3.5],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.70, 0.78, 1, 2.0],
    [/^ridge_cap/, 0.76, 0.82, 1, 2.5],
    [/^(gutter_|downspout_)/, 0.82, 0.92, 1, 1.5],
  ],
  hidePhone: [/^roof_truss_/],
  dusk: null, lamps: [],
  focus: [0, q('fy', 3.9), 0], focusPhone: [0, q('fyp', 4.1), 0], fitW: q('fit', 27), fitWPhone: q('fitp', 27), lawn: { y: -0.06, key: 'grass', radius: q('lr', 78), tint: 0xcdc890 },
  cam: { modelLeft: true, a0: q('a0', -0.6), a1: q('a1', 0.85), heroA: q('ha', 0.5), elevHero: 0.07, elevBuild: q('eb', 0.36), elevEnd: 0.12, fovDesk: q('fov', 34), fovPhone: q('fovp', 46), shareDesk: 0.5, sharePhone: q('shp', 1.1),
    offsetPhone: (W, H) => q('off', 0.65 - ((H - 216) / 2 - 36) / H) },
  sun: { color: 0xffe6c4, intensity: q('sun', 3.0), pos: [q('sx', -12), q('sy', 15), q('sz', 12)] },
  exposure: q('ex', 1.25), envIntensity: 1.15, domeGain: 1.4, domeGainPhone: 1.2,
};

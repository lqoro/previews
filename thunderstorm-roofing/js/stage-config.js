// Thunderstorm Roofing & Construction: ChatGPT 2-story Craftsman, re-roofed in barn-red shingle rows with a black ridge cap and bronze gutters
// (a reviewer names bronze aluminum gutters) in the ChatGPT blue-hour cul-de-sac. Lightning flashes at the build start, the shingle strike and the finish; windows and porch lamps glow at the end.
const PH = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
export const config = {
  model: new URL('../models/craftsman.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 3.1), skyMode: 'far', skyBlur: 0,
  textures: {
    shingles: { src: 'img/tex/tex-shingles.webp', scale: 1.3, nstr: 6, rough: 0.86, color: 0xe3393d, filter: 'grayscale(1) brightness(2.1) contrast(0.95)' },
    limestone: { src: 'img/tex/tex-limestone.png', scale: 1.1, nstr: 7, rough: 0.92, nscale: 1.4, filter: 'saturate(0.8) brightness(0.95)' },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xb9b6b2 },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0x7f9b72 },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x3f6a3a, nscale: 2.5 },
  },
  materials: [
    [/^tree_/, 'hide'],
    [/mortar/, { color: 0x9d968c, roughness: 0.95 }], [/limestone/, 'limestone'],
    [/^ridge_cap/, { color: 0x0e0e10, roughness: 0.55 }], [/^ridge_vent/, { color: 0x0e0e10, roughness: 0.5 }],
    [/shingles|roof_course|starter_course/, 'shingles'],
    [/^(drip_edge|valley_flashing|pipe_boot)/, { color: 0x121214, roughness: 0.4, metalness: 0.5 }],
    [/^front_door_1/, { color: 0x0f0f11, roughness: 0.35 }], [/^garage_door_1/, { color: 0x1a1a1d, roughness: 0.5 }],
    [/siding/, { color: 0xaab2bb, roughness: 0.7 }],
    [/^(fascia|soffit|trim|porch_column|porch_base_\d+__trim|window_\d+ )/, { color: 0xf3f0ea, roughness: 0.55 }],
    [/gutter|downspout/, { color: 0x9a6a3a, roughness: 0.3, metalness: 0.85 }],
    [/concrete|driveway|front_walk/, 'concrete'], [/leaves|shrub/, 'leaves'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.14, 1], [/^roof_deck_/, 0.13, 0.26, 1], [/^underlayment_/, 0.25, 0.37, 1],
    [/^(valley_flashing|drip_edge|starter_course|pipe_boot_)/, 0.36, 0.42, 1], [/^roof_course_/, 0.40, 0.78, 3, 4.5],
    [/^(ridge_cap|ridge_vent)/, 0.78, 0.85, 1], [/^(gutter_|downspout_)/, 0.85, 0.93, 1],
  ],
  flash: [[0.03, 0.025, 1], [0.4, 0.02, 0.9], [0.915, 0.03, 1]],
  lights: {
    at: [0.93, 0.995],
    emit: [[/^(window_\d+_glass|front_door__glass)$/, 0xffb35c, 0.9], [/^garage_door__glass/, 0xffc98a, 0.5]],
    lamps: [[2.1, 3.0, 7.2, 14, 11], [-3.4, 3.3, 6.9, 10, 11], [5.0, 2.6, 6.8, 8, 9]],
  },
  hidePhone: [/^roof_truss_/],
  dusk: null, lamps: [],
  focus: [0, q('fy', PH ? 4.6 : 4.8), 0], fitW: q('fit', 23), fitWPhone: q('fitp', 24), lawn: { key: 'grass', radius: q('lr', 75), tint: 0x8fa684 },
  sun: { color: 0xffbf93, intensity: q('sun', 2.6), pos: [q('sx', -12), q('sy', 13), q('sz', 17)] }, exposure: q('ex', 1.55), envIntensity: q('env', 1.5), domeGain: q('dg', 1.9), domeGainPhone: q('dgp', 1.7),
  cam: { modelLeft: true, deskSpan: q('span', 1.36), a0: q('a0', -0.75), a1: q('a1', 0.12), heroA: q('ha', 0.12), elevHero: 0.06, elevBuild: q('eb', 0.3), elevEnd: 0.08, radHero: q('rh', 0.95), radHeroPhone: q('rhp', 1.12), rad0: q('r0', 1.04), rad1: q('r1', 0.84), fovDesk: q('fov', 32), fovPhone: q('fovp', 48), shareDesk: 0.5, offsetPhone: q('off', 0.31), sharePhone: q('shp', 1.0) },
};

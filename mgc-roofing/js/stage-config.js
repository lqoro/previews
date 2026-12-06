// MGC Roofing & Solar: ChatGPT-made house_solar_2story (brick ground floor, grey siding upstairs, 7/12 hip roof, 30 black modules)
// in the ChatGPT sky-street-fog panorama (skyMode far): a foggy Mesquite morning; the sun breaks through once the panels are on.
// Page palette: copper shingle rows, dark-copper hip and ridge caps, copper gutters, solar-gold door, cream trim.
const Q = new URLSearchParams(location.search); const q = (k, d) => (Q.has(k) ? +Q.get(k) : d);
const PHONE = innerWidth <= 860 || matchMedia('(pointer: coarse)').matches; // heavy model: roof_truss is hidden on phones
const COPPER = 0xc16417, DEEP = 0x6e3510, GOLD = 0xf29627, CREAM = 0xf4eee2;

export const config = {
  model: new URL('../models/house_solar_2story.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyRot: q('rot', 2.2), skyMode: 'far', skyBlur: 0.01,
  textures: {
    shingles: { src: 'img/tex/shingles.webp', scale: 1.1, nstr: 3.5, rough: 0.9, color: 0xc08050, filter: 'grayscale(1) brightness(1.5) contrast(.95)' },
    brick: { src: 'img/tex/brick.webp', scale: 2.4, nstr: 3, rough: 0.9, color: 0xe6c0aa },
    concrete: { src: 'img/tex/concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xcfcac2 },
    grass: { src: 'img/tex/grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xb4baa6, filter: 'saturate(0.3) brightness(1.45)' },
    leaves: { src: 'img/tex/grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x5f7a4a, nscale: 2.5 },
  },
  materials: [
    [/^tree/, 'hide'], ...(PHONE ? [[/^roof_truss/, 'hide']] : []), [/^shrub/, 'leaves'], [/battery_led/, { color: 0x35e07a, emissive: 0x35e07a, emissiveIntensity: 2.2, roughness: 0.3 }],
    [/glass/, { color: 0x9fb4c0, roughness: 0.05, metalness: 0.1 }],
    [/^(ridge_cap|hip_cap)/, { color: DEEP, roughness: 0.55 }],
    [/^front_door$/, { color: GOLD, roughness: 0.38 }],
    [/^garage_door$/, { color: 0xe4ddcf, roughness: 0.55 }],
    [/^walls_siding/, { color: 0xaaa59b, roughness: 0.75 }],
    [/^walls_brick_brick_red/, 'brick'],
    [/^(gutter|downspout)/, { color: COPPER, roughness: 0.36, metalness: 0.55 }],
    [/^(roof_course|starter_course)/, 'shingles'],
    [/trim|fascia|soffit/, { color: CREAM, roughness: 0.5 }],
    [/concrete|foundation|front_walk|driveway/, 'concrete'],
  ],
  steps: [
    [/^roof_truss_/, 0.02, 0.12, 1], [/^roof_deck_/, PHONE ? 0.06 : 0.12, 0.24, 1], [/^underlayment_/, 0.24, 0.32, 1],
    [/^(drip_edge|starter_course)/, 0.32, 0.36, 1], [/^roof_course_/, 0.35, 0.60, 1], [/^(hip_cap|ridge_cap)/, 0.60, 0.65, 1],
    [/^(valley_flashing|pipe_boot_|roof_vent_)/, 0.64, 0.69, 1], [/^(fascia|soffit|gutter_|downspout_)/, 0.68, 0.755, 1],
    [/^mount_/, 0.765, 0.81, 1], [/^rail_/, 0.80, 0.85, 1], [/^panel_\d+/, 0.84, 0.935, 1],
    [/^(inverter|battery|disconnect_solar|meter|conduit_solar)/, 0.925, 0.955, 1],
  ],
  dusk: null,
  coolSun: { color: 0xffc27a, from: 0.84, to: 0.98 },
  focus: [q('fx', 1.0), q('fy', 4.2), q('fz', 0)], fitW: q('fit', 30), fitWPhone: q('fitp', 33),
  lawn: { key: 'grass', radius: q('lr', 75), tint: 0xb4baa6 },
  sun: { color: 0xfff0dc, intensity: q('si', 2.1), pos: [q('sx', -14), q('sy', 12), q('sz', 12)] }, exposure: q('ex', 1.3), envIntensity: q('env', 1.5),
  cam: { flip: true, a0: -0.6, a1: 2.4, heroA: 0.2, elevHero: q('eh', 0.1), elevBuild: q('eb', 0.3), elevEnd: q('ee', 0.16), fovDesk: 34, fovPhone: 48, shareDesk: q('sd', 0.5), sharePhone: q('shp', 1.1), offsetPhone: q('off', 0.3) },
  camPath: [[0, -0.4, 0.30, 1.0], [0.12, -0.2, 0.34, 0.98], [0.34, 0.2, 0.34, 0.98], [0.6, 1.0, 0.28, 0.95], [0.76, 1.55, 0.24, 0.93], [0.84, 2.3, 0.3, 0.92], [0.95, 2.5, 0.2, 0.92], [1, 2.45, 0.16, 0.94]],
};

// NTX Handyman & Contractors: raised cedar deck on a brick house wall, rebuilt board by board in a Dallas-style backyard at midday.
// Boards arrive weathered and turn fresh cedar as they land; rails, posts, caps and fascia are painted turf green at the end; balusters stay tile black.
export const config = {
  model: new URL('../models/deck.glb.js', import.meta.url).href,
  sky: 'img/sky.webp',
  skyMode: 'far', skyRot: 3.4,
  textures: {
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.5, nstr: 5, rough: 0.9, filter: 'saturate(0.8) brightness(1.3) sepia(0.15)' },
    boards: { src: 'img/tex/tex-cedar.webp', scale: 1.0, nstr: 3, rough: 0.72, filter: 'saturate(0.8) brightness(1.0) sepia(0.25)' },
    frame: { src: 'img/tex/tex-cedar.webp', scale: 1.0, nstr: 3, rough: 0.8, filter: 'saturate(0.45) brightness(0.72)' },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 1.6, nstr: 2.5, rough: 0.88, color: 0xd8d2c6 },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xc4c490, filter: 'saturate(0.5) brightness(1.2) sepia(0.25)' },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x4d7a3c, nscale: 2.5 },
  },
  materials: [
    [/mortar/, { color: 0xb9b0a2, roughness: 0.95 }],
    [/brick/, 'brick'],
    [/^(board|joist|post)_\d+__aluminium/, { color: 0x121311, roughness: 0.4, metalness: 0.8 }],
    [/^baluster/, { color: 0x121311, roughness: 0.38, metalness: 0.15 }],
    [/^(fascia|rail_post|post_cap|rail_top)/, { color: 0xcaa070, roughness: 0.55 }],
    [/cedar_rail/, { color: 0xcaa070, roughness: 0.55 }],
    [/^(planter_\d__cedar )|planter_\d__cedar$/, 'boards'],
    [/treated_wood/, 'frame'],
    [/__cedar|cedar$|cedar /, 'boards'],
    [/concrete|footing/, 'concrete'],
    [/paver/, { color: 0xcfc8ba, roughness: 0.9 }],
    [/leaves|shrub/, 'leaves'],
  ],
  // [mesh regex, colour while building, final colour, start b | 'own' (the part's own landing), end b]
  paint: [
    [/^(board|stair_tread)_\d+(__cedar)?$|^(board|stair_tread)_\d+__cedar/, 0x9c968c, 0xffffff, 'own'],
    [/^(fascia_board|rail_post|post_cap|rail_top)/, 0xcaa070, 0x6aa04b, 0.86, 0.96],
    [/^planter_\d__cedar_rail/, 0xcaa070, 0x6aa04b, 0.88, 0.97],
  ],
  steps: ([
    [/^footing_/, 0.02, 0.10, -1], [/^ledger_board/, 0.08, 0.12, 1], [/^post_\d/, 0.10, 0.19, 1],
    [/^beam_/, 0.19, 0.25, 1], [/^joist_/, 0.24, 0.38, 1], [/^blocking/, 0.37, 0.40, 1],
    [/^board_/, 0.40, 0.62, 1], [/^fascia_board/, 0.62, 0.67, 1],
    [/^stair_stringer/, 0.64, 0.69, 1], [/^stair_tread/, 0.68, 0.74, 1], [/^paver_landing/, 0.70, 0.76, -1],
    [/^(rail_post|post_cap)_/, 0.74, 0.82, 1], [/^rail_top/, 0.80, 0.84, 1], [/^baluster_/, 0.82, 0.90, 1],
    [/^(planter|shrub)_/, 0.88, 0.94, 1],
  ]),
  dusk: null,
  focus: [innerWidth <= 860 ? -0.1 : -1.2, 1.2, 0.8], fitW: innerWidth <= 860 ? 10.0 : 9.2, fitWPhone: 12.8, lawn: { key: 'grass', radius: 75, tint: 0xd6d09c },
  sun: { color: 0xfff3dc, intensity: 2.7, pos: [-7, 15, 9] },
  exposure: 1.3, envIntensity: 1.2,
  cam: { buildShift: 0.17, a0: -0.5, a1: 0.45, heroA: 0.18, elevHero: 0.16, elevBuild: 0.32, elevEnd: 0.15, fovDesk: 32, fovPhone: 44, shareDesk: 0.52, sharePhone: 0.92, offsetPhone: 0.37, ...(innerWidth <= 860 ? { a0: -0.22, a1: 0.2, heroA: 0.1 } : {}) },
  camPhone: { a0: -0.45, a1: 0.45, offsetPhone: 0.3 },
};

// New Age Fencing & Construction: raised cedar deck on a brick house wall, backyard at midday.
// Pool aqua #0aa5b5 lands on balusters and fascia; honey cedar boards; ink-blue steel hardware.
export const config = {
  model: new URL('../models/deck.glb.js', import.meta.url).href,
  sky: 'img/sky.webp',
  skyMode: 'far', skyRot: 0.0,
  textures: {
    brick: { src: 'img/tex/tex-brick.webp', scale: 1.5, nstr: 5, rough: 0.9, filter: 'saturate(0.75) brightness(1.12) sepia(0.15)' },
    boards: { src: 'img/tex/tex-cedar.webp', scale: 1.0, nstr: 3, rough: 0.72, filter: 'saturate(0.95) brightness(1.1)' },
    frame: { src: 'img/tex/tex-cedar.webp', scale: 1.0, nstr: 3, rough: 0.8, filter: 'saturate(0.55) brightness(0.78)' },
    concrete: { src: 'img/tex/tex-concrete.webp', scale: 1.6, nstr: 2.5, rough: 0.88, color: 0xd8d2c6 },
    grass: { src: 'img/tex/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xc4c490, filter: 'saturate(0.8) brightness(1.05)' },
    leaves: { src: 'img/tex/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x4d7a3c, nscale: 2.5 },
  },
  materials: [
    [/mortar/, { color: 0xc4b9a8, roughness: 0.95 }],
    [/brick/, 'brick'],
    [/^(board|joist|post)_\d+__aluminium/, { color: 0x2d3a44, roughness: 0.4, metalness: 0.8 }],
    [/^baluster/, { color: 0x1cbccc, roughness: 0.38, metalness: 0.15 }],
    [/^fascia/, { color: 0x1cbccc, roughness: 0.5 }],
    [/^(rail_post|post_cap|rail_top)/, { color: 0xf3e6cc, roughness: 0.55 }],
    [/cedar_rail/, { color: 0xf3e6cc, roughness: 0.55 }],
    [/^(planter_\d__cedar )|planter_\d__cedar$/, 'boards'],
    [/treated_wood/, 'frame'],
    [/__cedar|cedar$|cedar /, 'boards'],
    [/concrete|footing/, 'concrete'],
    [/paver/, { color: 0xded6c6, roughness: 0.9 }],
    [/leaves|shrub/, 'leaves'],
  ],
  steps: ([
    [/^footing_/, 0.02, 0.10, -1], [/^ledger_board/, 0.08, 0.12, 1], [/^post_\d/, 0.10, 0.19, 1],
    [/^beam_/, 0.19, 0.25, 1], [/^joist_/, 0.24, 0.38, 1], [/^blocking/, 0.37, 0.40, 1],
    [/^board_/, 0.40, 0.62, 1], [/^fascia_board/, 0.62, 0.67, 1],
    [/^stair_stringer/, 0.66, 0.71, 1], [/^stair_tread/, 0.70, 0.76, 1], [/^paver_landing/, 0.72, 0.78, -1],
    [/^(rail_post|post_cap)_/, 0.78, 0.86, 1], [/^rail_top/, 0.84, 0.88, 1], [/^baluster_/, 0.86, 0.95, 1],
    [/^(planter|shrub)_/, 0.94, 0.99, 1],
  ]).map(([re, a, b, d]) => [re, +(a * 0.92).toFixed(3), +(b * 0.92).toFixed(3), d]), // the finished deck holds for the last stretch
  dusk: null,
  focus: [-1.2, 1.2, 0.8], fitW: 10.8, fitWPhone: 12.8, lawn: { key: 'grass', radius: 75, tint: 0xc4c490 },
  sun: { color: 0xfff1de, intensity: 2.6, pos: [8, 14, 9] },
  exposure: 1.35, envIntensity: 1.2,
  cam: { flip: true, a0: -0.5, a1: 0.5, heroA: 0.2, elevHero: 0.14, elevBuild: 0.3, elevEnd: 0.14, fovDesk: 32, fovPhone: 44, shareDesk: 0.52, sharePhone: 1.2, offsetPhone: 0.3 },
  camPhone: { a0: -0.45, a1: 0.45, offsetPhone: 0.3 },
};

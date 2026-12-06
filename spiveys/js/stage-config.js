// Spivey's: a one-story front wall repainted board by board (wash, trim, mask, prime, paint, door).
export const config = {
  model: new URL('../models/siding.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: 0.2,
  textures: {
    grass: { src: 'img/tex-grass.webp', scale: 2.0, nstr: 3, rough: 0.95, color: 0xd6d09a, filter: 'saturate(.55) brightness(1.08)' },
    leaves: { src: 'img/tex-grass.webp', scale: 0.5, nstr: 9, rough: 0.85, color: 0x57813f, nscale: 2.5 },
    concrete: { src: 'img/tex-concrete.webp', scale: 2.0, nstr: 2.5, rough: 0.85, color: 0xd8d2c6 },
  },
  materials: [
    [/lamp_glass/, 'glow'], [/concrete/, 'concrete'], [/leaves/, 'leaves'],
    [/siding_new/, { color: 0x3f9a82, roughness: 0.5 }],
  ],
  // Paint: each board starts dingy, is washed, primed, then painted jade, one board after another from the bottom up.
  paint: [
    { re: /^siding_board_\d+ siding_old$/, from: 0x877b66, fromRough: 0.95, spread: 0.7,
      stages: [[0.02, 0.17, 0xcfc2a3, 0.82], [0.46, 0.60, 0xeeebe4, 0.9], [0.62, 0.84, 0x3f9a82, 0.5]] },
    { re: /^(front_door|sidelight_\d)\S* door$/, from: 0x2f4448, fromRough: 0.6, spread: 0,
      stages: [[0.84, 0.92, 0x5a1a45, 0.42]] },
  ],
  steps: [
    [/^ladder_ext/, 0.0, 0.07, 1], [/^drop_cloth/, 0.02, 0.09, 1],
    [/^(corner_board|trim_window|trim_door|frieze_board)/, 0.20, 0.33, 1],
    [/^masking_paper/, 0.35, 0.43, 1], [/^(paint_bucket|sprayer)/, 0.40, 0.50, 1],
  ],
  exits: [[/^masking_paper/, 0.93, 0.99, 2.4]],
  focus: [0, 1.55, 0.5], fitW: 11.8,
  lawn: { key: 'grass', radius: 30, tint: 0xece3b6 },
  sun: { color: 0xfff1d8, intensity: 2.7, pos: [-8, 14, 12] },
  exposure: 1.2, envIntensity: 1.15,
  cam: { a0: -0.5, a1: 0.45, heroA: 0.2, elevHero: 0.06, elevBuild: 0.18, elevEnd: 0.07, fovDesk: 32, fovPhone: 46, deskCenter: true, shareDesk: 0.66, offsetDesk: 0.45, offsetDeskX: -0.07, sharePhone: 0.96, offsetPhone: 0.3 },
};

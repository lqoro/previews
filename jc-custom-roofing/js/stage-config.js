// JC Custom Commercial Roofing: a 1-story retail strip in a business-park lot at midday.
export const config = {
  model: new URL('../models/strip.glb.js', import.meta.url).href,
  sky: 'img/sky.webp', skyMode: 'far', skyRot: 0, skyBlur: 0.02,
  textures: {
    asphalt: { src: 'img/concrete.webp', scale: 12, nstr: 5, rough: 0.93, color: 0x6a645d, filter: 'brightness(0.85) saturate(0.2)' },
    conc: { src: 'img/concrete.webp', scale: 2.4, nstr: 3, rough: 0.9, color: 0xcfcac2 },
    stucco: { src: 'img/concrete.webp', scale: 1.8, nstr: 6, rough: 0.95, color: 0xdcd3c0, nscale: 1.2 },
  },
  materials: [
    [/membrane_flashing/, { color: 0xf5f6f3, roughness: 0.55 }],
    [/^membrane_\d/, { color: 0xf3f3ef, roughness: 0.5 }],
    [/parapet_cap/, { color: 0x1f5fb8, roughness: 0.38, metalness: 0.35 }],
    [/sign_band/, { color: 0x1f5fb8, roughness: 0.5, metalness: 0.2 }],
    [/canopy/, { color: 0x181818, roughness: 0.45, metalness: 0.5 }],
    [/storefront_0\d aluminium|^storefront_0\d$/, { color: 0x1a1b1d, roughness: 0.4, metalness: 0.6 }],
    [/walkway_pad/, { color: 0x2b2d31, roughness: 0.85 }],
    [/parking_strip/, 'asphalt'],
    [/^(slab|sidewalk|curb|wheel_stop)/, 'conc'],
    [/^(walls|parapet_(front|back|left|right))/, 'stucco'],
  ],
  steps: [
    [/^roof_joist/, 0.02, 0.17, 1], [/^roof_deck/, 0.15, 0.31, 1], [/^insulation/, 0.29, 0.47, 1],
    [/^membrane_\d/, 0.45, 0.63, 1], [/^membrane_flashing/, 0.61, 0.67, 1], [/^parapet_cap/, 0.65, 0.71, 1],
    [/^(roof_drain|scupper)/, 0.69, 0.75, 1], [/^walkway_pad/, 0.73, 0.82, 1], [/^(rtu|roof_hatch)/, 0.80, 0.90, 1],
  ],
  dusk: null, lamps: [],
  focus: [0, 5.2, 0], fitW: 52, fitWPhone: 58,
  lawn: { key: 'asphalt', radius: 320, tint: 0xffffff, env: 0.25 },
  sun: { color: 0xfff0dc, intensity: 2.9, pos: [-10, 12, 17] },
  exposure: 1.15, envIntensity: 1.1,
  cam: { a0: -0.3, a1: 0.45, heroA: 0.25, elevHero: 0.04, elevBuild: 0.42, elevEnd: 0.3, fovDesk: 32, fovPhone: 46, shareDesk: 0.5, fullWDesk: 1.38, sharePhone: 1.0, offsetPhone: 0.3 },
};

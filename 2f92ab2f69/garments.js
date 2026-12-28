// The six models: what each one needs besides its shape (img/3d/<piece>.bin) and its two cloth pictures (img/3d/<piece>-front.webp, -back.webp).
// near: the sharp prints, where each sits in the 1000 x 1250 picture (0 to 1) and on its sheet. To swap a print: new cloth picture, new sheet in img/near, new box here.
import { COLORS } from './colors.js';
import { artOf } from './colorway.js';
const box = (l, t, r, b) => ({ at: [l / 1000, t / 1250, r / 1000, b / 1250], on: [0, 0, 1, 1] });
const TEE = { lens: [14, .02], size: 1.1, hue: [1, 1, 1], plain: [.3, .56, .3, .12], deep: 125 }; // lens: camera distance and tilt; hue: how shade is tinted; plain: a patch of bare cloth in the front picture; deep: chest in front of the middle; wrap: a print around a sleeve (img/3d/<piece>-wrap.webp, its place is in the model); the number is where that sleeve begins, sideways in the model; tall: only for a piece whose turn needs more height than its own width: how many widths (work/tall.mjs measures it)
export const GARMENTS = {
  hoodie: { lens: [6, .06], size: 1, tall: 1.19, wrap: .54, hue: [.72, 1.12, 1.02], plain: null, deep: 0, near: { front: { src: 'hoodie', boxes: [
    { at: [0.57529, 0.36162, 0.68045, 0.45013], on: [0, 0, 0.60059, 0.63184] }, // logo
    { at: [0.07748, 0.46451, 0.22855, 0.73198], on: [0.61035, 0, 1, 0.8623] }] } } }, // verse
  ring: { ...TEE, near: { back: { src: 'ring-back', boxes: [box(335, 442, 665, 773)] } } },
  page: { ...TEE, rim: .55, plain: [1.35, .5, .3, .15], near: { front: { src: 'page-front', boxes: [box(337, 458, 662, 782)] } } }, // 1 more: from the back picture
  longq: { ...TEE, plain: [.36, .55, .28, .12], near: { front: { src: 'longq-front', boxes: [box(539, 436, 680, 581)] }, back: { src: 'longq-back', boxes: [box(362, 411, 653, 738)] } } },
  corner: { ...TEE, hue: [.75, 1.1, 1.02], near: { front: { src: 'corner-front', boxes: [box(404, 433, 596, 573)] }, back: { src: 'corner-back', boxes: [box(324, 434, 676, 915)] } } },
  baby: { ...TEE, hue: [.75, 1.1, 1.02], plain: [.36, .55, .28, .12], deep: 115, near: { front: { src: 'baby-front', boxes: [box(398, 454, 601, 593)] }, back: { src: 'baby-back', boxes: [box(367, 462, 632, 823)] } } },
};
// Another color is the same garment with its own files, also for the sharp prints.
for (const [id, colors] of Object.entries(COLORS)) for (const art of colors.map((c) => artOf(id, c.id))) {
  if (art !== id) GARMENTS[art] = { ...GARMENTS[id], ...(id === 'hoodie' ? { hue: [1, 1, 1] } : {}), near: Object.fromEntries(Object.entries(GARMENTS[id].near).map(([side, n]) => [side, { ...n, src: n.src.replace(id, art) }])) };
  GARMENTS[`lite/${art}`] = { ...GARMENTS[art], near: {} };
}

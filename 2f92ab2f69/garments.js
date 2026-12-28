// The models: what each one needs besides its shape (img/3d/<piece>.bin) and its two cloth pictures (img/3d/<piece>-front.webp, -back.webp).
// near: the sharp prints, where each sits in the 1000 x 1250 picture (0 to 1) and on its sheet. To swap a print: new cloth picture, new sheet in img/near, new box here.
import { COLORS } from './colors.js';
import { artOf } from './colorway.js';
const box = (l, t, r, b) => ({ at: [l / 1000, t / 1250, r / 1000, b / 1250], on: [0, 0, 1, 1] });
const TEE = { lens: [14, .02], size: 1.1, hue: [1, 1, 1], plain: [.3, .56, .3, .12], deep: 125 }; // lens: camera distance and tilt; hue: how shade is tinted; plain: a patch of bare cloth in the front picture; deep: chest in front of the middle; wrap: a print around a sleeve (img/3d/<piece>-wrap.webp, its place is in the model); the number is where that sleeve begins, sideways in the model; tall: only for a piece whose turn needs more height than its own width: how many widths (work/tall.mjs measures it)
export const GARMENTS = {
  hoodie: { lens: [6, .06], size: 1, tall: 1.19, wrap: .54, hue: [.72, 1.12, 1.02], plain: null, deep: 0, near: { front: { src: 'hoodie', boxes: [
    { at: [0.57529, 0.36162, 0.68045, 0.45013], on: [0, 0, 0.60059, 0.63184] }, // logo
    { at: [0.07748, 0.46451, 0.22855, 0.73198], on: [0.61035, 0, 1, 0.8623] }] } } }, // verse
  green: { ...TEE, tall: 1.3, plain: [.28, .4, .1, .1], deep: 95, near: { front: { src: 'green', boxes: [{"at": [0.58963, 0.36878, 0.6439, 0.4161], "on": [0.0, 0.0, 0.44681, 0.38591]}, {"at": [0.66707, 0.72488, 0.73232, 0.84732], "on": [0.46228, 0.0, 1.0, 1.0]}] } } },
  straight: { ...TEE, plain: [.285, .4, .05, .1], deep: 85, near: { front: { src: 'straight', boxes: [{"at": [0.59756, 0.45122, 0.6561, 0.50146], "on": [0.0, 0.0, 0.40717, 0.3994]}, {"at": [0.60122, 0.69659, 0.68476, 0.82244], "on": [0.4202, 0.0, 1.0, 1.0]}] } } },
  black: { ...TEE, tall: 1.3, plain: [.3, .4, .06, .1], deep: 85, near: { front: { src: 'black', boxes: [{"at": [0.60244, 0.37756, 0.65915, 0.42732], "on": [0.0, 0.0, 0.40468, 0.39671]}, {"at": [0.62439, 0.69561, 0.7061, 0.82098], "on": [0.41806, 0.0, 1.0, 1.0]}] } } },
  wide: { ...TEE, plain: [.27, .45, .08, .1], deep: 85, near: { front: { src: 'wide', boxes: [{"at": [0.6372, 0.36488, 0.6939, 0.41366], "on": [0.0, 0.0, 0.39414, 0.40816]}, {"at": [0.64817, 0.68488, 0.73354, 0.80439], "on": [0.40717, 0.0, 1.0, 1.0]}] } } },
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

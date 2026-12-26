// The six models: what each one needs besides its shape (img/3d/<piece>.bin) and its two cloth pictures (img/3d/<piece>-front.webp, -back.webp).
// near: the sharp prints, where each sits in the 1000 x 1250 picture (0 to 1) and on its sheet. To swap a print: new cloth picture, new sheet in img/near, new box here.
const box = (l, t, r, b) => ({ at: [l / 1000, t / 1250, r / 1000, b / 1250], on: [0, 0, 1, 1] });
const TEE = { lens: [14, .02], size: 1.1, hue: [1, 1, 1], plain: [.3, .56, .3, .12], deep: 125 }; // lens: camera distance and tilt; hue: how shade is tinted; plain: a patch of bare cloth in the front picture; deep: chest in front of the middle; tall: only for a piece whose turn needs more height than its own width: how many widths (work/tall.mjs measures it)
export const GARMENTS = {
  hoodie: { lens: [6, .06], size: 1, tall: 1.19, hue: [.72, 1.12, 1.02], plain: null, deep: 0, near: { front: { src: 'hoodie', boxes: [
    { at: [0.56169, 0.38429, 0.68276, 0.46902], on: [0, 0, 0.60059, 0.52539] }, // logo
    { at: [0.7374, 0.50912, 0.88088, 0.6934], on: [0, 0.53223, 0.28955, 0.99707] }, // crescent
    { at: [0.12698, 0.56233, 0.24956, 0.85032], on: [0.61035, 0, 0.94971, 0.99658] }] } } }, // verse
  ring: { ...TEE, near: { back: { src: 'ring-back', boxes: [box(335, 428, 665, 758)] } } },
  page: { ...TEE, rim: .55, plain: [1.35, .5, .3, .15], near: { front: { src: 'page-front', boxes: [box(337, 458, 662, 782)] } } }, // 1 more: from the back picture
  longq: { ...TEE, plain: [.36, .55, .28, .12], near: { front: { src: 'longq-front', boxes: [box(539, 436, 680, 581)] }, back: { src: 'longq-back', boxes: [box(362, 411, 653, 738)] } } },
  corner: { ...TEE, hue: [.75, 1.1, 1.02], near: { front: { src: 'corner-front', boxes: [box(404, 433, 596, 573)] }, back: { src: 'corner-back', boxes: [box(308, 373, 685, 889)] } } },
  baby: { ...TEE, hue: [.75, 1.1, 1.02], plain: [.36, .55, .28, .12], deep: 115, near: { front: { src: 'baby-front', boxes: [box(398, 454, 601, 593)] }, back: { src: 'baby-back', boxes: [box(323, 391, 669, 865)] } } },
};

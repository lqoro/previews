// Launch pieces in shop order. Facts only; anything not known is left out. The words are kept short: `lines` are always seen, the rest opens on a tap.
const CARE = 'Machine wash 30°C (86°F), gentle. No bleach. Tumble dry low. Iron low, not on the print. No dry cleaning.';
const TEE = { chart: { Length: { S: 24.41, M: 25.2, L: 25.98, XL: 26.77 }, Chest: { S: 24.02, M: 24.8, L: 25.59, XL: 26.38 }, Shoulder: { S: 22.44, M: 23.23, L: 24.02, XL: 24.8 }, Sleeve: { S: 9.84, M: 10.24, L: 10.63, XL: 11.02 } } }; // two tees share one cut
export const PIECES = {
  hoodie: { name: 'Pink zip hoodie', spin: true, alt: 'Pink zip hoodie with a small LQC logo on the chest, a crescent on the left sleeve and a verse down the right sleeve',
    stops: [{ name: 'Front', turn: 0 }, { name: 'Logo', turn: 8, x: 615, y: 413, w: 150 }, { name: 'Crescent', turn: 22, x: 812, y: 668, w: 235 }, { name: 'Back', turn: 180 }, { name: 'Verse', turn: 342, x: 185, y: 818, w: 335 }],
    gsm: 350, oz: 10.3, lines: ['85% cotton, 15% polyester', 'Loose, boxy fit', 'Crescent on the left sleeve'], verse: ['Proverbs 20:5 on the right', '“Counsel in the heart of man is like deep water.”'],
    more: `Drop shoulders, full zip, patch pockets, ribbed cuffs and hem. Mineral wash. ${CARE}`, chart: { Length: { S: 24.41, M: 25.2, L: 25.98, XL: 26.77 }, Chest: { S: 23.62, M: 24.41, L: 25.2, XL: 25.98 }, Shoulder: { S: 22.05, M: 22.83, L: 23.62, XL: 24.41 }, Sleeve: { S: 24.8, M: 25.2, L: 25.59, XL: 25.98 } } },
  ring: { name: 'Verse Ring tee', first: 'back', alt: { front: 'Front of a washed black tee, plain', back: 'Back of a washed black tee: the LQC logo inside a ring of words' },
    stops: [{ name: 'Back', turn: 0 }, { name: 'Verse', turn: 5, x: 500, y: 594, w: 325 }, { name: 'Logo', turn: 10, x: 500, y: 598, w: 175 }, { name: 'Front', turn: 180 }], near: { back: [335, 428, 665, 758] },
    gsm: 275, oz: 8.1, lines: ['100% cotton', 'Oversized, boxy fit', 'Logo in a ring of words on the back'], verse: ['Proverbs 11:14', '“In the multitude of counsellors there is safety.”'],
    more: `Drop shoulders, crew neck, short sleeves. Mineral wash. ${CARE}`, ...TEE },
  page: { name: 'Hidden Page tee', first: 'front', alt: { front: 'Front of a white tee: a page of Proverbs verses with the LQC logo hidden in the words', back: 'Back of a white tee, plain' },
    stops: [{ name: 'Front', turn: 0 }, { name: 'Hidden logo', turn: 5, x: 500, y: 620, w: 250 }, { name: 'Words', turn: 10, x: 520, y: 655, w: 125 }, { name: 'Back', turn: 180 }], near: { front: [337, 458, 662, 782] }, white: true,
    gsm: 300, oz: 8.8, lines: ['100% cotton', 'Oversized, boxy fit', 'Logo hidden in words on the front'], verse: ['Proverbs on counsel', '1:5, 8:14, 11:14, 12:15, 12:20, 13:10, 15:22, 19:20, 19:21, 20:5, 20:18, 21:30 and 24:6. King James.'],
    more: `One-piece body, drop shoulders, crew neck, half sleeves. ${CARE}`, chart: { Length: { S: 25.98, M: 26.77, L: 27.56, XL: 28.35 }, Chest: { S: 28.74, M: 29.92, L: 31.5, XL: 33.46 }, Sleeve: { S: 18.11, M: 18.5, L: 18.9, XL: 19.29 } } },
  longq: { name: 'The Long Q crewneck', first: 'back', alt: { front: 'Front of a washed black crewneck with a small LQC logo on the chest', back: 'Back of a washed black crewneck: large letters LQC, the tail of the Q running down the back' },
    stops: [{ name: 'Back', turn: 0 }, { name: 'Letters', turn: 5, x: 507, y: 482, w: 280 }, { name: 'Tail of the Q', turn: 10, x: 565, y: 610, w: 190 }, { name: 'Front', turn: 180 }, { name: 'Chest logo', turn: 185, x: 609, y: 508, w: 130 }], near: { back: [362, 411, 653, 738], front: [539, 436, 680, 581] },
    gsm: 360, oz: 10.6, lines: ['100% cotton', 'Loose, oversized fit', 'Small logo on the chest', 'Letters on the back, with a long Q'],
    more: `Drop shoulders, crew neck, long sleeves. Snow wash. ${CARE}`, chart: { Length: { S: 27.56, M: 28.35, L: 29.13, XL: 29.92 }, Chest: { S: 24.41, M: 25.2, L: 25.98, XL: 26.77 }, Shoulder: { S: 22.44, M: 23.23, L: 24.02, XL: 24.8 }, Sleeve: { S: 22.44, M: 22.83, L: 23.23, XL: 23.62 } } },
  corner: { name: 'Corner Logo tee', first: 'back', alt: { front: 'Front of a rose pink tee with small letters LQC on the chest', back: 'Back of a rose pink tee with a large LQC logo in the lower corner' },
    stops: [{ name: 'Back', turn: 0 }, { name: 'Corner logo', turn: 5, x: 336, y: 750, w: 240 }, { name: 'Front', turn: 180 }, { name: 'Letters', turn: 185, x: 500, y: 503, w: 150 }], near: { back: [204, 608, 469, 892], front: [404, 433, 596, 573] },
    gsm: 275, oz: 8.1, lines: ['100% cotton', 'Oversized, boxy fit', 'Letters on the chest', 'Logo in the lower back corner'],
    more: `Drop shoulders, crew neck, short sleeves. Mineral wash. ${CARE}`, ...TEE },
  baby: { name: 'Corner Logo baby tee', first: 'front', alt: { front: 'Front of a cropped pink women’s tee with small letters LQC on the chest', back: 'Back of a cropped pink women’s tee with an LQC logo in the lower corner' },
    stops: [{ name: 'Front', turn: 0 }, { name: 'Letters', turn: 5, x: 500, y: 523, w: 165 }, { name: 'Back', turn: 180 }, { name: 'Corner logo', turn: 185, x: 370, y: 758, w: 240 }], near: { back: [246, 626, 493, 890], front: [398, 454, 601, 593] },
    gsm: 235, oz: 6.9, small: true, lines: ['93.2% cotton, 6.8% spandex', 'Cropped women’s fit', 'Letters on the chest', 'Logo in the lower back corner'],
    more: `Drop shoulders, crew neck, short sleeves. Washed. ${CARE}`, chart: { Length: { S: 14.96, M: 15.35, L: 15.75, XL: 16.14 }, Chest: { S: 13.78, M: 14.57, L: 15.35, XL: 16.14 }, Shoulder: { S: 13.39, M: 13.78, L: 14.17, XL: 14.57 }, Sleeve: { S: 3.35, M: 3.54, L: 3.74, XL: 3.94 } } },
};

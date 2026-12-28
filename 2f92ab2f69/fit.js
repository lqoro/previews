// Size help, one tap from the size buttons: the garment laid flat in inches and centimetres, and how to measure one you own. The numbers are the maker's (`chart` in pieces.js, in cm).
import { SIZES, LARGEST } from './sizes.js';

const INCH = 2.54, inches = (cm) => (cm / INCH + 1e-6).toFixed(1);
const tall = (cm) => { const all = Math.round(cm / INCH); return `${Math.floor(all / 12)}'${all % 12}" (${cm} cm)`; };
const HOW = { // the maker's own way of measuring
  Length: 'from where the shoulder seam meets the collar, straight down to the hem',
  Chest: 'straight across, from seam to seam just below the armpits',
  Shoulder: 'from one sleeve seam to the other',
  Sleeve: 'from the shoulder seam to the cuff',
  Waist: 'straight across the waistband, not stretched',
  Hip: 'straight across the widest part',
};
const LEGS = 'from the top of the waistband to the hem'; // Length, for pants
const ORDER = ['Waist', 'Hip', 'Chest', 'Length', 'Sleeve', 'Shoulder'];

/** The button and the sheet it opens. p: the piece; el: the maker of elements in shop.js. */
export function fit(p, el, id) {
  const rows = (p.legs ? ['Length', 'Waist', 'Hip'] : ORDER).filter((n) => p.chart[n]), nums = Object.keys(SIZES).filter((n) => Number(n) <= (LARGEST[id] ?? Infinity)), letters = nums.map((n) => SIZES[n]), seams = p.legs || !!p.chart.Shoulder;
  const cell = (n) => el('td', {}, inches(n), el('small', {}, `${n} cm`));
  const chart = el('div.fit-scroll', { tabindex: '0', role: 'region', 'aria-label': 'Size chart' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Inches'), ...nums.map((n) => el('th', { scope: 'col' }, n)))),
    el('tbody', {}, ...rows.map((name) => el('tr', {}, el('th', { scope: 'row' }, name), ...letters.map((l) => cell(p.chart[name][l])))))));
  const worn = (p.worn ?? []).map(({ who, cm, size }) => el('p', {}, `${who}, ${tall(cm)}, wears size ${size}.`));
  const shut = el('button.link', { onclick: () => sheet.close() }, 'Close');
  const sheet = el('dialog.fit', { 'aria-labelledby': 'fit', onclick: (e) => { if (e.target === sheet) sheet.close(); } }, el('div', {},
    el('div.fit-top', {}, el('h2', { id: 'fit' }, 'Size help'), shut),
    p.small ? el('p', {}, 'Runs small. Compare the numbers before you pick.') : null,
    p.legs ? el('p', {}, 'Check Length first. Wide and straight legs run long.') : null,
    chart, el('p.quiet', {}, `${nums.map((n) => `${n} = ${SIZES[n]}`).join(', ')}. Garment laid flat. Can vary 0.4 to 1.2 inches (1 to 3 cm).`),
    ...worn,
    el('h3', {}, 'Measure one you own'), el('p', {}, 'Lay a piece that fits you flat, measure it, and pick the closest size.'),
    el('dl', {}, ...rows.filter((n) => seams || n !== 'Sleeve').flatMap((n) => [el('dt', {}, n), el('dd', {}, p.legs && n === 'Length' ? LEGS : HOW[n])])),
    seams ? null : el('p', {}, 'This tee has no shoulder seam, so compare chest and length first.')));
  return { button: el('button.help', { 'aria-haspopup': 'dialog', onclick: () => sheet.showModal() }, 'Size help'), sheet };
}

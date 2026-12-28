// One piece in several colors. colors.js says which there are; with only one switched on, the shop shows no choice.
// The default color has the plain file names (img/hoodie-front.webp, img/3d/hoodie.bin); every other one has its id in them (img/hoodie-<id>-front.webp, img/3d/hoodie-<id>.bin, img/near/hoodie-<id>.webp).
import { COLORS } from './colors.js';
import { PIECES } from './pieces.js';

const all = (id) => COLORS[id] ?? [], find = (id, color) => all(id).find((c) => c.id === color);
/** The colors that may be shown and sold. */
export const colorsOf = (id) => all(id).filter((c) => c.on);
/** A bag line with its color made right: none at all where the piece has none, the default where an old line has none. */
export const colored = (l) => ({ ...l, color: all(l.id).length ? l.color ?? all(l.id)[0].id : undefined });
export const sold = ({ id, color }) => !all(id).length || colorsOf(id).some((c) => c.id === color);
/** What the files of a piece in this color are called. */
export const artOf = (id, color) => (!find(id, color) || color === all(id)[0].id ? id : `${id}-${color}`);
/** Words about the default color, said of another one. The name of a piece in several colors must have its default color in it. */
const swap = (words, id, color) => { const to = find(id, color), from = all(id)[0]; return to ? words.replaceAll(from.name, to.name).replaceAll(from.name.toLowerCase(), to.name.toLowerCase()) : words; };
export const nameOf = (id, color) => swap(PIECES[id].name, id, color);
export const altOf = (id, color, side) => swap(side ? PIECES[id].alt[side] : `${PIECES[id].alt.front}. ${PIECES[id].alt.back}.`, id, color);
/** Black or white, whichever reads better on a color; that is always at least 4.5 to 1. */
export function inkOn(dot) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(dot.slice(i, i + 2), 16) / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b > .179 ? '#000' : '#fff';
}

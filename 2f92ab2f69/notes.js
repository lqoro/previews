// Buyer notes under "Add to bag" and above "Checkout", such as the returns line with its link. None until the owner has picked the wording:
// this file is public, so unapproved text must not be in it.
import { LINKS } from './links.js';
export function notes(el) {
  return LINKS['Returns & exchanges'] ? [el('p.note', {}, el('a.link', { href: LINKS['Returns & exchanges'] }, 'Returns & exchanges'))] : [];
}

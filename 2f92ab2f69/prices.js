// The one place for prices. Delivery days, print place and origin are in delivery.js; every page follows both.
import { DELIVERY as FACTS, SHIPPING } from './delivery.js';
export const PRICES = { hoodie: 55, joggers: 45, straight: 50, washed: 45, wide: 70, ring: 28, page: 36, longq: 42, corner: 32, baby: 30 }; // US dollars, before shipping
const each = (of) => Object.fromEntries(Object.entries(FACTS).map(([id, fact]) => [id, of(fact)]));
const STANDARD = SHIPPING[0], FREE_FROM = STANDARD.free_from_cents ?? Infinity;
export const money = (cents) => `$${cents % 100 ? (cents / 100).toFixed(2) : cents / 100}`;
/** What an order comes to, all in cents. goods: its pieces. missing: how much more makes shipping free, 0 when it is. The server works it out again and decides. */
export const bill = (goods) => { const free = goods >= FREE_FROM, shipping = free ? 0 : STANDARD.cents; return { goods, shipping, total: goods + shipping, missing: shipping && FREE_FROM < Infinity ? FREE_FROM - goods : 0 }; };
export const FREE_LINE = STANDARD.cents ? (FREE_FROM < Infinity ? `Free shipping on orders ${money(FREE_FROM)}+` : '') : 'Free shipping'; // on the front page; the price of shipping stands in the bag, at Stripe and on the shipping page
const FROM = { us: 'Printed in the US.', abroad: 'Printed and shipped from abroad.' };
export const DAYS = each((f) => f.days); // printing and delivery together
export const DELIVERY = each((f) => `${FROM[f.from]} The days count printing and delivery.`);
export const ORIGIN = each((f) => f.origin);

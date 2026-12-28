// The quiet links at the bottom of every page. An empty one shows nothing.
import { SETTINGS } from './settings.js';
const page = (name) => (SETTINGS.policies ? `policies/${name}.html` : '');
export const LINKS = { 'Returns & exchanges': page('returns'), Shipping: page('shipping'), Privacy: page('privacy'), Terms: page('terms'), Contact: SETTINGS.contact ? `mailto:${SETTINGS.contact}` : '' };
// Buying. While this is off, the bag offers the waitlist.
export const CHECKOUT = false, WAITLIST = 'https://lqc.lqoro.com';

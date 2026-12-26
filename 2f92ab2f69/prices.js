// The one place for prices and delivery times. Change a line here and every page follows.
export const PRICES = { hoodie: 75, ring: 40, page: 50, longq: 50, corner: 45, baby: 45 }; // US dollars, shipping included
export const DAYS = { hoodie: '10 to 18', ring: '6 to 14', page: '10 to 18', longq: '6 to 14', corner: '10 to 18', baby: '10 to 18' }; // printing and delivery together
const ALL = 'The days count printing and delivery. Shipping is included in the price.', US = `Printed in the US. ${ALL}`;
export const DELIVERY = { hoodie: ALL, ring: US, page: ALL, longq: US, corner: ALL, baby: ALL };

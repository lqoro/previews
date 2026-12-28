// The one place for delivery: days from order to door, where a piece is printed and sent from, and the country of origin (an empty one shows nothing).
export const DELIVERY = {
  "hoodie": { "days": "13 to 23", "from": "abroad", "origin": "" },
  "joggers": { "days": "13 to 23", "from": "abroad", "origin": "" },
  "straight": { "days": "13 to 23", "from": "abroad", "origin": "" },
  "washed": { "days": "13 to 23", "from": "abroad", "origin": "" },
  "wide": { "days": "13 to 23", "from": "abroad", "origin": "" },
  "ring": { "days": "6 to 14", "from": "us", "origin": "" },
  "page": { "days": "13 to 23", "from": "abroad", "origin": "" },
  "longq": { "days": "6 to 14", "from": "us", "origin": "" },
  "corner": { "days": "13 to 23", "from": "abroad", "origin": "" },
  "baby": { "days": "13 to 23", "from": "abroad", "origin": "" }
};

// Shipping for one order, the standard one first; every shipping word in the shop follows it. free_from_cents: free when the pieces come to this much. A faster one:
// {"name": "Faster", "cents": 1000, "days": "8 to 12", "abroad_only": true}
export const SHIPPING = [
  { "name": "Standard", "cents": 599, "free_from_cents": 7500, "days": null, "abroad_only": false }
];

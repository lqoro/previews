// The one place that says which colors can be bought. The server reads it too, so it is plain JSON after "=".
// The first color of a piece is its default: a bag line or an old order without a color means that one. A piece not listed has no color.
// "on": only these may be shown or sold; the owner switches them. "dot": the cloth, for the dots and the button.
export const COLORS = {
  "hoodie": [
    { "id": "pink", "name": "Pink", "on": true, "dot": "#f6c9d1" },
    { "id": "dark-green", "name": "Green", "on": true, "dot": "#376753" },
    { "id": "black", "name": "Washed black", "on": true, "dot": "#3c3c3f" },
    { "id": "jujube-red", "name": "Dusty wine", "on": true, "dot": "#82535b" }
  ]
};

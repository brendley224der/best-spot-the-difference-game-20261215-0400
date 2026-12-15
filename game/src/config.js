// Twinlight Atelier — level catalogue: three hand-drawn twin scenes.
// Every difference is declared once here (position, forgiving radius, name
// revealed on find); scenes.js draws the left panel plain and the right
// panel with exactly these changes applied, so art and answers never drift.

export const VIEW = { w: 1280, h: 800 };
export const PANEL = { y: 118, w: 596, h: 520, leftX: 28, rightX: 656 };
export const TIME_LIMIT = 240; // seconds per scene, generous but felt
export const MISS_PENALTY = 8; // seconds shaved off on a wrong click
export const HINTS_PER_SCENE = 3;

export const LEVELS = [
  {
    id: "harbor",
    name: "Harbor at First Light",
    sub: "Scene 1 · warm-up tide",
    accent: "#ffb454",
    diffs: [
      { id: "flag", x: 330, y: 173, r: 34, label: "Sail pennant vanished" },
      { id: "stripe", x: 92, y: 238, r: 36, label: "Lighthouse stripe turned teal" },
      { id: "window", x: 92, y: 173, r: 30, label: "Lamp-room window went dark" },
      { id: "gull", x: 452, y: 96, r: 34, label: "One gull flew away" },
      { id: "buoy", x: 486, y: 402, r: 34, label: "Buoy swapped red for green" },
      { id: "crates", x: 182, y: 414, r: 38, label: "A fish crate is missing" },
      { id: "sign", x: 402, y: 446, r: 36, label: "Harbour sign lost its fish" },
      { id: "star", x: 540, y: 478, r: 32, label: "Starfish changed colour" },
    ],
  },
  {
    id: "bakery",
    name: "The Midnight Bakery",
    sub: "Scene 2 · warmer, trickier",
    accent: "#ff8fab",
    diffs: [
      { id: "clock", x: 298, y: 96, r: 38, label: "Clock hands moved an hour" },
      { id: "bow", x: 118, y: 356, r: 34, label: "Cat lost her blue bow" },
      { id: "croissant", x: 308, y: 330, r: 36, label: "A croissant was eaten" },
      { id: "jar", x: 468, y: 208, r: 34, label: "Jam jar turned plum-purple" },
      { id: "lamp", x: 512, y: 92, r: 36, label: "Lamp shade lost its stripes" },
      { id: "menu", x: 98, y: 186, r: 38, label: "Menu chalk line erased" },
      { id: "plant", x: 516, y: 368, r: 36, label: "Plant grew a new leaf" },
      { id: "curtain", x: 464, y: 128, r: 36, label: "Curtain check changed" },
    ],
  },
  {
    id: "garden",
    name: "Observatory Garden",
    sub: "Scene 3 · the night hunt",
    accent: "#8be9c8",
    diffs: [
      { id: "moon", x: 492, y: 88, r: 40, label: "Moon thinned to a crescent" },
      { id: "scope", x: 330, y: 250, r: 42, label: "Telescope tilted skyward" },
      { id: "owl", x: 104, y: 196, r: 36, label: "Owl closed one eye" },
      { id: "mushroom", x: 168, y: 440, r: 36, label: "Mushroom lost two spots" },
      { id: "lantern", x: 470, y: 387, r: 36, label: "Lantern flame went out" },
      { id: "starline", x: 214, y: 92, r: 38, label: "A constellation star faded" },
      { id: "picket", x: 395, y: 448, r: 34, label: "Fence picket snapped short" },
      { id: "firefly", x: 262, y: 368, r: 34, label: "Fireflies gathered elsewhere" },
    ],
  },
];

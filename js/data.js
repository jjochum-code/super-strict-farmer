'use strict';
/* Spieldaten – direkt aus Cs.hx / Protocol.hx des Originals (LD23, 2012) übernommen. */

SSF.CFG = {
  XMAX: 12, YMAX: 12,
  BW: 16, BH: 8,               // halbe Kachelbreite / -höhe (Iso)
  ROUNDS: 12,
  VIEW: { x: 116, y: 30, w: 408, h: 348 },   // sichtbarer Ausschnitt der 640×480-Originalbühne
  START_FOOD: 4,
  START_HOUSES: 2,
  FLAG_BONUS_FOOD: 2,          // Startspieler-Ausgleich für den Zweiten
};

SSF.RES = ['wood', 'stone', 'grain', 'food', 'vp'];
SSF.ANIMALS = ['sheep', 'cattle'];

/* Kachel-Index = x * YMAX + y (wie im Original) */
SSF.sq = (id) => ({ x: Math.floor(id / SSF.CFG.YMAX), y: id % SSF.CFG.YMAX });

SSF.ACTIONS = [
  { type: 'forest',    squares: [4, 5, 6, 7, 17, 18, 19, 29, 30],                     px: 1.5,  py: 6.5, anim: 'wood' },
  { type: 'quarry',    squares: [36, 25, 24, 14, 13, 12, 3, 2, 1, 0],                px: 1.0,  py: 1.6, anim: 'wood' },
  { type: 'granary',   squares: [48, 60],                                             px: 4.5,  py: 0.5, anim: 'activate' },
  { type: 'plough',    squares: [55, 67],                                             px: 4.2,  py: 7.2, anim: 'activate' },
  { type: 'workshop',  squares: [15, 16, 27, 28, 39, 40],                             px: 3.0,  py: 4.0, anim: 'activate' },
  { type: 'market',    squares: [41, 42, 53, 54],                                     px: 3.5,  py: 5.5, anim: 'activate' },
  { type: 'school',    squares: [126, 127, 138, 139],                                 px: 11.0, py: 7.0, anim: 'activate' },
  { type: 'watermill', squares: [38, 50],                                             px: 4.5,  py: 2.4, anim: 'activate' },
  { type: 'flag',      squares: [],                                                   px: 8.4,  py: 7.4, anim: 'flag' },
  { type: 'bridge',    squares: [],                                                   px: 6.0,  py: 6.0, anim: 'activate' },
  { type: 'fishing',   squares: [117, 118, 119, 128, 129, 130, 131, 141, 142, 143],   px: 10.0, py: 8.8, anim: 'fishing' },
];

SSF.BUILDINGS = {
  house:          { cost: ['wood', 'wood', 'wood', 'grain'],   vp: 0 },
  fireplace:      { cost: ['stone'],                           vp: 0 },
  boat:           { cost: ['wood'],                            vp: 0 },
  grove:          { cost: ['wood', 'wood'],                    vp: 0 },
  bakery:         { cost: ['wood', 'wood', 'wood', 'stone'],   vp: 1 },
  hen_house:      { cost: ['wood', 'grain'],                   vp: 1 },
  church:         { cost: ['stone', 'stone', 'stone', 'wood'], vp: 2 },
  statue:         { cost: ['stone', 'stone', 'stone', 'stone'],vp: 4 },
  slaughterhouse: { cost: ['stone', 'stone', 'wood', 'grain'], vp: 2 },
  weaver:         { cost: ['wood', 'wood', 'grain'],           vp: 1 },
  restaurant:     { cost: ['wood', 'wood', 'wood', 'grain'],   vp: 1 },
  crane:          { cost: ['wood', 'wood', 'wood'],            vp: 1 },
};

SSF.START_CARDS = ['house', 'house', 'fireplace', 'bakery', 'church'];
SSF.EXTRA_CARDS = ['house', 'fireplace', 'boat', 'grove', 'hen_house', 'statue', 'slaughterhouse', 'weaver', 'restaurant', 'crane'];

/* Bauplätze je Spieler (Blau links, Rot rechts) */
SSF.LOC_BUILDINGS = [
  [11, 10, 9, 8, 20, 21, 22, 23, 32, 33, 34, 35],
  [132, 120, 108, 96, 84, 72, 133, 121, 109, 97, 85, 73],
];
/* Felder (2×2 Kacheln, Anker = untere Ecke). Im Original überschnitten sich die
   Felder 5/6 von Blau mit Rots Bauplätzen („BUG = si plante 7eme champs“) – hier korrigiert. */
SSF.LOC_LANDS = [
  [59, 57, 83, 81, 107, 105],
  [87, 89, 113, 111, 137, 135],
];
SSF.MAX_LANDS = 6;
SSF.ANIMALS_PER_FIELD = 4;

/* Gebäude, die eine neue Aktion öffnen */
SSF.PUBLIC_ACTION_BUILDINGS = ['bakery', 'church', 'slaughterhouse', 'restaurant'];
SSF.PRIVATE_ACTION_BUILDINGS = ['fireplace', 'crane'];

/* Spielerfarben */
SSF.COLORS = [
  { main: '#3b74e6', dark: '#2449a3', light: '#8fb4ff', css: 'blue' },
  { main: '#e0473a', dark: '#9e2a22', light: '#ff9a8f', css: 'red' },
];

// Palette and recipes are data so the art and the rules stay consistent.
// One place for the numbers and names that shape the whole game.
// Shared tuning, palette, items and crafting rules for DUSKBORNE.
export const CANVAS = Object.freeze({ width: 1280, height: 720 });
export const WORLD = Object.freeze({ width: 1920, height: 1200 });
export const DAY_SECONDS = 200;
export const NIGHTS = 3;
export const VIEW = Object.freeze({ sky: 96, grid: 80 });

export const PAL = Object.freeze({
  paper: '#e8dfc6',
  ink: '#1d2b28',
  inkSoft: 'rgba(38,54,50,0.68)',
  grass: '#294139',
  grass2: '#355144',
  grass3: '#22352f',
  grid: 'rgba(232,223,198,0.075)',
  shadow: 'rgba(9,18,16,0.36)',
  water: '#3a7482',
  waterDeep: '#204a59',
  foam: 'rgba(190,224,213,0.55)',
  wood: '#9a6b3e',
  woodDark: '#5b3f27',
  leaf: '#3d7855',
  leaf2: '#659967',
  rock: '#8f9287',
  rockDark: '#5d645e',
  ore: '#e0aa48',
  berry: '#cd4d56',
  fibre: '#c5b76e',
  fire: '#f39a3d',
  fireCore: '#ffe6a6',
  gloom: '#161b2d',
  gloomEye: '#d47bff',
  wasp: '#dcc768',
  night: 'rgba(17,22,52,0.58)',
  moon: '#e4ebff',
  parch: '#efe6cd',
  parchEdge: '#b4a37c',
  hp: '#c95550',
  hunger: '#d29a3c',
});

export const ITEMS = Object.freeze({
  timber: { label: 'TIMBER', color: '#b37b45' },
  ore: { label: 'ORE', color: '#d7a844' },
  fibre: { label: 'FIBRE', color: '#bfb06b' },
  berries: { label: 'BERRIES', color: '#cf4f57' },
});

export const RECIPES = Object.freeze([
  { id: 'campfire', label: 'CAMPFIRE', cost: { timber: 3, ore: 2 }, note: 'light holds the dark back' },
  { id: 'spear', label: 'SPEAR', cost: { timber: 2, fibre: 3 }, note: 'longer reach, heavier blow' },
  { id: 'lantern', label: 'LANTERN', cost: { ore: 2, fibre: 2 }, note: 'a light that walks with you' },
  { id: 'shelter1', label: 'SHELTER I', cost: { timber: 4, fibre: 3 }, note: 'slower hunger, safer rest' },
  { id: 'shelter2', label: 'SHELTER II', cost: { timber: 6, fibre: 4 }, note: 'health mends at dawn' },
  { id: 'shelter3', label: 'SHELTER III', cost: { timber: 8, fibre: 5, ore: 2 }, note: 'stone hearth, full recovery' },
]);

export const SHELTER_HUNGER_SAVE = Object.freeze([0, 0.75, 1.1, 1.45]);
export const SHELTER_REST_HEAL = Object.freeze([0, 0, 14, 28]);

export const SHOTS = Object.freeze(['cover', 'gather', 'night', 'dawn']);

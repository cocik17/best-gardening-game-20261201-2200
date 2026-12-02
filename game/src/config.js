// Kebun Embun — config.js
// One job: every number and name that tunes the game. No logic lives here, so
// balancing the garden means editing this file and nothing else.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 900;

export const COLS = 4;
export const ROWS = 3;
export const BED_WIDTH = 182;
export const BED_HEIGHT = 168;
export const BED_GAP_X = 14;
export const BED_GAP_Y = 16;
export const GARDEN_X = 258;
export const GARDEN_Y = 108;

// A crop pays off on its own schedule: cheap and fast, or slow and valuable.
export const CROPS = [
  { id: 'wortel', name: 'Wortel', days: 1, seedPrice: 5, sellPrice: 12, leaf: '#3f9e4d', fruit: '#e8822e', key: '1' },
  { id: 'tomat', name: 'Tomat', days: 2, seedPrice: 8, sellPrice: 22, leaf: '#2f8f3e', fruit: '#d9382b', key: '2' },
  { id: 'labu', name: 'Labu', days: 3, seedPrice: 12, sellPrice: 35, leaf: '#2e7d32', fruit: '#ef7d1a', key: '3' },
  { id: 'bunga', name: 'Bunga Matahari', days: 4, seedPrice: 15, sellPrice: 55, leaf: '#357a38', fruit: '#f7c948', key: '4' },
];

// Four seasons, ten days each. Each season rewards one crop double at the stall,
// so the player must choose: plant now, or plant what the season rewards.
export const SEASONS = [
  { id: 'semi', name: 'Musim Semi', bonusCrop: 'wortel', sky: '#bfe3c0', ground: '#8fce7e' },
  { id: 'panas', name: 'Musim Panas', bonusCrop: 'tomat', sky: '#ffe9a8', ground: '#a8cf6a' },
  { id: 'gugur', name: 'Musim Gugur', bonusCrop: 'labu', sky: '#ffd9a0', ground: '#c9a25e' },
  { id: 'dingin', name: 'Musim Dingin', bonusCrop: 'bunga', sky: '#cfe0ee', ground: '#9db8a4' },
];
export const SEASON_LENGTH = 10;
export const SEASON_BONUS = 2;

export const START_COINS = 40;
export const START_WATER = 80;
export const WATER_MAX = 100;
export const WATER_PER_SPRAY = 15;
export const WATER_REFILL_COST = 5;
export const WATER_PER_DAWN = 40;
export const MOISTURE_MAX = 2;

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

export function seasonForDay(day) {
  const index = Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
  return SEASONS[index];
}

export function dayOfSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

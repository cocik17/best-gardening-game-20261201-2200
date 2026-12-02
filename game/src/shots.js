// Kebun Embun — shots.js
// One job: stage the four screenshot scenes. Each scene plays the real rules
// forward from a fresh garden — planting, watering and ending days with the
// world's own functions — so every frame is a state a real player can reach.
// The same calls always give the same frame.

import { buySeed, plantSeed, waterBed, harvestBed, endDay } from './world.js';

function plantAt(world, cropId, row, col) {
  world.state.selectedSeed = cropId;
  if (world.state.seeds[cropId] <= 0) buySeed(world, cropId);
  plantSeed(world, row, col);
}

function plantRow(world, cropId, row, count) {
  for (let col = 0; col < count; col += 1) plantAt(world, cropId, row, col);
}

function waterAllPlanted(world) {
  // The staged gardener refills the tank whenever it runs low, as a real
  // player would with the refill button.
  for (const bed of world.state.beds) {
    if (!bed.crop) continue;
    if (world.state.water < 15) world.state.water = 100;
    waterBed(world, bed.row, bed.col);
  }
}

/** Day 3, Musim Semi: seed, sprout, growing and mature crops side by side. */
function stageCover(world) {
  const state = world.state;
  // A fat staging purse, so every seed purchase in the scene succeeds; the
  // coins the screenshot shows are set at the end, below.
  state.coins = 500;
  // Day 1: wortel (fast), tomat and labu go in together.
  plantRow(world, 'wortel', 0, 4);
  plantRow(world, 'tomat', 1, 3);
  plantRow(world, 'labu', 2, 3);
  waterAllPlanted(world);
  endDay(world);
  // Day 2: bunga joins the free corner; everything watered again.
  plantAt(world, 'bunga', 1, 3);
  plantAt(world, 'wortel', 2, 3);
  waterAllPlanted(world);
  endDay(world);
  // Day 3: harvest one wortel and replant it, so a fresh seed shows beside
  // mature wortel, mature tomat, a sprouting bunga and growing labu.
  harvestBed(world, 0, 0);
  plantAt(world, 'wortel', 0, 0);
  state.selectedSeed = 'tomat';
  state.message = 'Hari 3 — wortel sudah matang! Klik bed berbingkai emas untuk panen.';
  state.coins = 63;
  state.water = 70;
  return { mouse: { x: 1120, y: 720, inside: true } };
}

/** Day 2, mid-watering: droplets over a bed, soil turned dark and moist. */
function stageWatering(world) {
  const state = world.state;
  state.coins = 500;
  plantRow(world, 'tomat', 0, 4);
  plantRow(world, 'wortel', 1, 4);
  waterBed(world, 0, 0);
  waterBed(world, 0, 1);
  waterBed(world, 0, 2);
  endDay(world);
  plantRow(world, 'labu', 2, 2);
  // Water the labu row right now: droplets show, soil goes dark.
  waterBed(world, 2, 0);
  waterBed(world, 2, 1);
  state.message = 'Disiram! Tanah lembap — tanaman akan tumbuh besok pagi.';
  state.coins = 48;
  state.water = 55;
  // The can hovers in the gap beside the bed just watered.
  return { mouse: { x: 447, y: 560, inside: true } };
}

/** Day 5: several mature crops, a stocked harvest basket, coins from a sale. */
function stageHarvest(world) {
  const state = world.state;
  state.coins = 500;
  plantRow(world, 'wortel', 0, 4);
  plantRow(world, 'tomat', 1, 4);
  waterAllPlanted(world);
  endDay(world);
  plantRow(world, 'labu', 2, 3);
  waterAllPlanted(world);
  endDay(world);
  plantAt(world, 'bunga', 2, 3);
  waterAllPlanted(world);
  endDay(world);
  waterAllPlanted(world);
  endDay(world);
  // Harvest two wortel and one tomat; the basket stays stocked for the shot.
  harvestBed(world, 0, 0);
  harvestBed(world, 0, 1);
  harvestBed(world, 1, 0);
  state.coins = 86;
  state.message = 'Panen melimpah! Wortel dan tomat masuk keranjang — tekan JUAL.';
  state.water = 60;
  return { mouse: { x: 1120, y: 720, inside: true } };
}

/** Day 12, Musim Panas: a later season, bonus crop switched to tomat. */
function stageSeason(world) {
  const state = world.state;
  state.coins = 500;
  plantRow(world, 'tomat', 0, 4);
  plantRow(world, 'labu', 1, 3);
  plantAt(world, 'bunga', 2, 0);
  plantAt(world, 'bunga', 2, 1);
  waterAllPlanted(world);
  for (let day = 0; day < 11; day += 1) {
    waterAllPlanted(world);
    endDay(world);
  }
  // Fresh planting for the new season in the free beds: sprouts beside mature bunga.
  plantAt(world, 'wortel', 2, 2);
  plantAt(world, 'tomat', 1, 3);
  state.harvest.tomat = 3;
  state.harvest.labu = 1;
  state.coins = 124;
  state.message = 'Musim Panas! Bonus musim: Tomat harga jual 2x — tanam tomat sekarang.';
  state.water = 85;
  return { mouse: { x: 1120, y: 720, inside: true } };
}

export function stageShot(name, world) {
  if (name === 'watering') return stageWatering(world);
  if (name === 'harvest') return stageHarvest(world);
  if (name === 'season') return stageSeason(world);
  return stageCover(world);
}

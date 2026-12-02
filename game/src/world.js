// Kebun Embun — world.js
// One job: the garden's state and rules. Planting, watering, harvesting, selling
// and ending the day all happen here; rendering and input only call these.

import {
  COLS, ROWS, CROPS, START_COINS, START_WATER, WATER_MAX, WATER_PER_SPRAY,
  WATER_REFILL_COST, WATER_PER_DAWN, MOISTURE_MAX, SEASON_LENGTH,
  cropById, seasonForDay, dayOfSeason,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1;
export const EVENT_WATERED = 2;
export const EVENT_HARVESTED = 4;
export const EVENT_SOLD = 8;
export const EVENT_DAY = 16;
export const EVENT_DENIED = 32;

export function createWorld() {
  const state = {
    day: 1,
    coins: START_COINS,
    water: START_WATER,
    selectedSeed: 'wortel',
    seeds: { wortel: 2, tomat: 1, labu: 0, bunga: 0 },
    harvest: { wortel: 0, tomat: 0, labu: 0, bunga: 0 },
    beds: [],
    message: 'Selamat datang di Kebun Embun! Beli benih, tanam, siram, panen.',
    messageAge: 0,
    totalHarvested: 0,
    totalEarned: 0,
  };
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      state.beds.push({ row, col, crop: null, progress: 0, moisture: 0, justWatered: 0 });
    }
  }
  return { state };
}

export function bedAt(state, row, col) {
  return state.beds[row * COLS + col];
}

export function isMature(bed) {
  if (!bed.crop) return false;
  return bed.progress >= cropById(bed.crop).days;
}

/** Growth stage 0 empty, 1 seed, 2 sprout, 3 growing, 4 mature. */
export function growthStage(bed) {
  if (!bed.crop) return 0;
  const crop = cropById(bed.crop);
  if (bed.progress >= crop.days) return 4;
  if (bed.progress === 0) return 1;
  const ratio = bed.progress / crop.days;
  return ratio < 0.5 ? 2 : 3;
}

export function seasonOf(state) {
  return seasonForDay(state.day);
}

export function sellPriceOf(state, cropId) {
  const crop = cropById(cropId);
  return seasonOf(state).bonusCrop === cropId ? crop.sellPrice * 2 : crop.sellPrice;
}

function say(state, text) {
  state.message = text;
  state.messageAge = 0;
}

export function buySeed(world, cropId) {
  const state = world.state;
  const crop = cropById(cropId);
  if (!crop) return EVENT_DENIED;
  if (state.coins < crop.seedPrice) {
    say(state, `Koin kurang! Benih ${crop.name} butuh ${crop.seedPrice} koin.`);
    return EVENT_DENIED;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  state.selectedSeed = cropId;
  say(state, `Beli 1 benih ${crop.name} (${crop.seedPrice} koin). Klik bed kosong untuk menanam.`);
  return EVENT_PLANTED;
}

export function selectSeed(world, cropId) {
  if (!cropById(cropId)) return EVENT_DENIED;
  world.state.selectedSeed = cropId;
  return EVENT_NONE;
}

export function plantSeed(world, row, col) {
  const state = world.state;
  const bed = bedAt(state, row, col);
  if (bed.crop) return EVENT_DENIED;
  const cropId = state.selectedSeed;
  if (state.seeds[cropId] <= 0) {
    say(state, `Benih ${cropById(cropId).name} habis — beli dulu di panel Benih.`);
    return EVENT_DENIED;
  }
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.progress = 0;
  bed.moisture = 0;
  say(state, `${cropById(cropId).name} ditanam! Siram supaya tumbuh besok.`);
  return EVENT_PLANTED;
}

/** One click on a planted bed waters it: tank drops, soil stays moist into tomorrow. */
export function waterBed(world, row, col) {
  const state = world.state;
  const bed = bedAt(state, row, col);
  if (!bed.crop || isMature(bed)) return EVENT_DENIED;
  if (bed.moisture >= MOISTURE_MAX) {
    say(state, 'Tanah ini sudah cukup lembap.');
    return EVENT_DENIED;
  }
  if (state.water < WATER_PER_SPRAY) {
    say(state, 'Air habis! Tekan "Isi Air" (5 koin) atau tunggu pagi.');
    return EVENT_DENIED;
  }
  state.water -= WATER_PER_SPRAY;
  bed.moisture += 1;
  bed.justWatered = 1;
  say(state, `Disiram! Tanah lembap — ${cropById(bed.crop).name} akan tumbuh besok.`);
  return EVENT_WATERED;
}

export function harvestBed(world, row, col) {
  const state = world.state;
  const bed = bedAt(state, row, col);
  if (!bed.crop || !isMature(bed)) return EVENT_DENIED;
  const crop = cropById(bed.crop);
  state.harvest[bed.crop] += 1;
  state.totalHarvested += 1;
  bed.crop = null;
  bed.progress = 0;
  bed.moisture = 0;
  say(state, `Panen ${crop.name}! Masuk keranjang panen — jual untuk koin.`);
  return EVENT_HARVESTED;
}

export function sellHarvest(world) {
  const state = world.state;
  let earned = 0;
  let count = 0;
  for (const crop of CROPS) {
    const amount = state.harvest[crop.id];
    if (amount > 0) {
      earned += amount * sellPriceOf(state, crop.id);
      count += amount;
      state.harvest[crop.id] = 0;
    }
  }
  if (count === 0) {
    say(state, 'Keranjang panen kosong — panen dulu tanaman yang matang.');
    return EVENT_DENIED;
  }
  state.coins += earned;
  state.totalEarned += earned;
  say(state, `Terjual ${count} panen, +${earned} koin!`);
  return EVENT_SOLD;
}

export function refillWater(world) {
  const state = world.state;
  if (state.water >= WATER_MAX) {
    say(state, 'Tangki air sudah penuh.');
    return EVENT_DENIED;
  }
  if (state.coins < WATER_REFILL_COST) {
    say(state, 'Koin kurang untuk isi air (5 koin).');
    return EVENT_DENIED;
  }
  state.coins -= WATER_REFILL_COST;
  state.water = WATER_MAX;
  say(state, 'Tangki air penuh lagi. Siram yang banyak!');
  return EVENT_WATERED;
}

/**
 * The day ends cleanly: every watered bed grows one step, moisture dries by one,
 * dry beds stall, and dawn brings fresh water. The season turns every 10 days.
 */
export function endDay(world) {
  const state = world.state;
  let grew = 0;
  let stalled = 0;
  for (const bed of state.beds) {
    bed.justWatered = 0;
    if (!bed.crop) continue;
    if (isMature(bed)) continue;
    if (bed.moisture > 0) {
      bed.progress += 1;
      bed.moisture -= 1;
      grew += 1;
    } else {
      stalled += 1;
    }
  }
  state.day += 1;
  state.water = Math.min(WATER_MAX, state.water + WATER_PER_DAWN);
  const season = seasonOf(state);
  const dayInSeason = dayOfSeason(state.day);
  let note = `Hari ${state.day} — ${season.name}, hari ke-${dayInSeason}. ${grew} tanaman tumbuh.`;
  if (stalled > 0) note += ` ${stalled} tanaman kering, tidak tumbuh — siram dulu!`;
  if (dayInSeason === 1) note += ` Musim baru! Bonus musim: ${cropById(season.bonusCrop).name} harga jual 2x.`;
  say(state, note);
  return EVENT_DAY;
}

export function seasonProgress(state) {
  return dayOfSeason(state.day) / SEASON_LENGTH;
}

// Kebun Embun — render.js
// One job: paint everything the player sees — sky, HUD, seed shop, harvest
// basket, season calendar, beds and crops, and the watering can in hand.
// It reads state and never changes it.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, COLS, ROWS, BED_WIDTH, BED_HEIGHT,
  BED_GAP_X, BED_GAP_Y, GARDEN_X, GARDEN_Y, CROPS, SEASONS, SEASON_LENGTH,
  WATER_MAX, cropById, dayOfSeason,
} from './config.js';
import { bedAt, growthStage, isMature, seasonOf, sellPriceOf, seasonProgress } from './world.js';

export const SCREEN_PLAY = 'play';

const INK = '#2c2417';
const PANEL = '#fff8e7';
const PANEL_EDGE = '#d9c39a';
const GREEN_DARK = '#2e5d33';
const GREEN = '#4a8f3c';
const BROWN = '#6b4a2f';
const BROWN_DARK = '#4e3423';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, size, color, flip) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.45, flip ? -0.6 : 0.6, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw one crop at its growth stage, centred at (cx, cy). Each crop keeps its own silhouette. */
function drawCrop(ctx, cropId, stage, cx, cy) {
  const crop = cropById(cropId);
  if (stage === 1) {
    // Three seed dots on the soil; the progress line below names the stage.
    ctx.fillStyle = '#f5e6c8';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + 18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 22);
    ctx.lineTo(cx, cy - 2);
    ctx.stroke();
    leaf(ctx, cx - 10, cy - 4, 11, crop.leaf, false);
    leaf(ctx, cx + 10, cy - 4, 11, crop.leaf, true);
    return;
  }
  if (cropId === 'wortel') {
    if (stage === 3) {
      for (const dx of [-12, 0, 12]) {
        ctx.strokeStyle = crop.leaf;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy + 22);
        ctx.quadraticCurveTo(cx + dx - 4, cy - 6, cx + dx + 2, cy - 18);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy + 6);
      ctx.lineTo(cx + 13, cy + 6);
      ctx.lineTo(cx, cy + 34);
      ctx.closePath();
      ctx.fill();
      for (const dx of [-10, 0, 10]) {
        ctx.strokeStyle = '#2f7a2e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy + 8);
        ctx.lineTo(cx + dx, cy - 16);
        ctx.stroke();
      }
    }
    return;
  }
  if (cropId === 'tomat') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, stage === 4 ? 30 : 24, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 4) {
      for (const [dx, dy] of [[-14, 2], [12, -6], [2, 14], [16, 10]]) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (const [dx, dy] of [[-10, 0], [10, -4]]) {
        ctx.fillStyle = '#7cb342';
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  if (cropId === 'labu') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy + 20);
    ctx.quadraticCurveTo(cx, cy - 14, cx + 26, cy + 20);
    ctx.stroke();
    leaf(ctx, cx - 18, cy - 2, 12, crop.leaf, false);
    leaf(ctx, cx + 18, cy - 2, 12, crop.leaf, true);
    if (stage === 4) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 14, 26, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c25e10';
      ctx.lineWidth = 2;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy - 2);
        ctx.quadraticCurveTo(cx + dx, cy + 14, cx + dx, cy + 30);
        ctx.stroke();
      }
    }
    return;
  }
  // Bunga Matahari: tall stem, big yellow head when mature.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 24);
  ctx.lineTo(cx, cy - (stage === 4 ? 34 : 16));
  ctx.stroke();
  leaf(ctx, cx - 11, cy + 2, 11, crop.leaf, false);
  leaf(ctx, cx + 11, cy + 2, 11, crop.leaf, true);
  if (stage === 4) {
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(angle) * 20, cy - 34 + Math.sin(angle) * 20, 9, 5, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6d4c1f';
    ctx.beginPath();
    ctx.arc(cx, cy - 34, 14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8bc34a';
    ctx.beginPath();
    ctx.arc(cx, cy - 16, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The watering can that follows the mouse, tilted as if pouring. */
function drawCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#3e7cb1';
  roundRect(ctx, -26, -16, 52, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6390';
  roundRect(ctx, -26, -16, 52, 9, 8);
  ctx.fill();
  ctx.strokeStyle = '#2f6390';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-26, -8);
  ctx.quadraticCurveTo(-44, -10, -46, 6);
  ctx.stroke();
  ctx.fillStyle = '#2f6390';
  ctx.beginPath();
  ctx.arc(-46, 8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6390';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(30, -2, 12, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = '#eaf4fb';
  ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AIR', 0, 5);
  ctx.restore();
}

function drawBed(ctx, state, bed) {
  const x = GARDEN_X + bed.col * (BED_WIDTH + BED_GAP_X);
  const y = GARDEN_Y + bed.row * (BED_HEIGHT + BED_GAP_Y);
  const cx = x + BED_WIDTH / 2;
  const moist = bed.moisture > 0;
  ctx.fillStyle = '#7a5a38';
  roundRect(ctx, x - 3, y - 3, BED_WIDTH + 6, BED_HEIGHT + 6, 14);
  ctx.fill();
  ctx.fillStyle = moist ? '#4e3423' : BROWN;
  roundRect(ctx, x, y, BED_WIDTH, BED_HEIGHT, 12);
  ctx.fill();
  ctx.strokeStyle = moist ? '#3a2718' : '#5d3f24';
  ctx.lineWidth = 3;
  for (const fy of [y + 52, y + 96, y + 138]) {
    ctx.beginPath();
    ctx.moveTo(x + 12, fy);
    ctx.lineTo(x + BED_WIDTH - 12, fy);
    ctx.stroke();
  }
  if (moist) {
    // Moist soil reads darker; one droplet in the corner below the title
    // says why, without covering the crop's name.
    text(ctx, '💧', x + BED_WIDTH - 12, y + 52, 18, '#7ec8f7', 'bold', 'right');
  }
  if (!bed.crop) {
    text(ctx, '+ tanam', cx, y + 92, 17, '#d8c49a', 'bold', 'center');
  }
  if (bed.crop) {
    const crop = cropById(bed.crop);
    const stage = growthStage(bed);
    text(ctx, crop.name.toUpperCase(), cx, y + 24, 15, '#f3e5c3', 'bold', 'center');
    drawCrop(ctx, bed.crop, stage, cx, y + 92);
    if (isMature(bed)) {
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 4;
      roundRect(ctx, x + 2, y + 2, BED_WIDTH - 4, BED_HEIGHT - 4, 12);
      ctx.stroke();
      ctx.fillStyle = '#ffd54f';
      roundRect(ctx, cx - 52, y + BED_HEIGHT - 30, 104, 24, 12);
      ctx.fill();
      text(ctx, 'SIAP PANEN!', cx, y + BED_HEIGHT - 13, 13, '#4a2c00', 'bold', 'center');
    } else {
      const ratio = bed.progress / crop.days;
      ctx.fillStyle = '#3a2718';
      roundRect(ctx, x + 14, y + BED_HEIGHT - 18, BED_WIDTH - 28, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#8bc34a';
      roundRect(ctx, x + 14, y + BED_HEIGHT - 18, (BED_WIDTH - 28) * ratio, 9, 4);
      ctx.fill();
      text(ctx, `tumbuh ${bed.progress}/${crop.days} hari`, cx, y + BED_HEIGHT - 26, 12, '#e8d9b0', 'bold', 'center');
    }
    if (bed.justWatered) {
      // Droplets fall between the plant and the progress line, clear of both.
      ctx.fillStyle = '#7ec8f7';
      for (const [dx, dy] of [[-30, 130], [0, 122], [30, 130]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, y + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return { x, y, width: BED_WIDTH, height: BED_HEIGHT };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const bedRects = [];

  function draw(state, mouse, droplets) {
    const season = seasonOf(state);
    bedRects.length = 0;
    // Sky and ground: the season tints the whole garden.
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = season.ground;
    ctx.fillRect(0, 64, CANVAS_WIDTH, CANVAS_HEIGHT - 64);
    // Fence along the back of the garden.
    ctx.fillStyle = '#a97c50';
    ctx.fillRect(250, 84, 786, 8);
    for (let fx = 262; fx < 1030; fx += 52) ctx.fillRect(fx, 70, 8, 26);

    // ---- Top HUD bar ----
    ctx.fillStyle = GREEN_DARK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, 64);
    text(ctx, 'KEBUN EMBUN', 20, 42, 30, '#fff8e7', 'bold');
    text(ctx, 'berkebun santai', 268, 42, 15, '#c8e6a0', 'bold');
    // Coins.
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(480, 32, 15, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'K', 480, 37, 15, '#7a5a00', 'bold', 'center');
    text(ctx, `${state.coins} koin`, 502, 41, 22, '#ffffff', 'bold');
    // Water tank.
    text(ctx, 'AIR', 640, 41, 18, '#bcd8ff', 'bold');
    ctx.fillStyle = '#12324a';
    roundRect(ctx, 690, 18, 180, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#4db2ff';
    roundRect(ctx, 690, 18, 180 * (state.water / WATER_MAX), 26, 8);
    ctx.fill();
    text(ctx, `${state.water}`, 880, 40, 18, '#ffffff', 'bold');
    text(ctx, `Hari ${state.day}`, 950, 41, 22, '#ffffff', 'bold');

    // ---- Left panel: seed shop ----
    ctx.fillStyle = PANEL;
    roundRect(ctx, 16, 80, 224, 420, 14);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'BENIH  (klik = beli)', 28, 106, 16, INK, 'bold');
    let cardY = 116;
    for (const crop of CROPS) {
      const selected = state.selectedSeed === crop.id;
      const isBonus = season.bonusCrop === crop.id;
      ctx.fillStyle = selected ? '#ffe082' : '#f3e9cf';
      roundRect(ctx, 26, cardY, 204, 68, 10);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#e65100';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      text(ctx, `[${crop.key}] ${crop.name}`, 36, cardY + 24, 16, INK, 'bold');
      text(ctx, `${crop.days} hari · ${crop.seedPrice} koin`, 36, cardY + 46, 13, '#6d5b3f', 'bold');
      text(ctx, `punya: ${state.seeds[crop.id]}`, 36, cardY + 63, 13, '#6d5b3f', 'bold');
      text(ctx, `jual ${sellPriceOf(state, crop.id)}`, 168, cardY + 46, 13, GREEN, 'bold');
      if (isBonus) {
        ctx.fillStyle = '#e65100';
        roundRect(ctx, 168, cardY + 52, 54, 16, 8);
        ctx.fill();
        text(ctx, 'BONUS 2x', 195, cardY + 64, 10, '#ffffff', 'bold', 'center');
      }
      cardY += 76;
    }
    // Harvest basket.
    ctx.fillStyle = PANEL;
    roundRect(ctx, 16, 516, 224, 210, 14);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'KERANJANG PANEN', 28, 542, 16, INK, 'bold');
    let harvestY = 564;
    let harvestValue = 0;
    for (const crop of CROPS) {
      const count = state.harvest[crop.id];
      harvestValue += count * sellPriceOf(state, crop.id);
      text(ctx, `${crop.name}`, 28, harvestY, 15, INK, 'bold');
      text(ctx, `x ${count}`, 180, harvestY, 15, count > 0 ? GREEN : '#9a8a6a', 'bold');
      harvestY += 24;
    }
    text(ctx, `Nilai jual: ${harvestValue} koin`, 28, 664, 14, GREEN, 'bold');
    // Buttons: sell + refill.
    ctx.fillStyle = '#e65100';
    roundRect(ctx, 26, 678, 96, 38, 10);
    ctx.fill();
    text(ctx, 'JUAL (J)', 74, 703, 15, '#ffffff', 'bold', 'center');
    ctx.fillStyle = '#1976d2';
    roundRect(ctx, 132, 678, 98, 38, 10);
    ctx.fill();
    text(ctx, 'ISI AIR (R)', 181, 703, 14, '#ffffff', 'bold', 'center');

    // ---- Right panel: season calendar ----
    ctx.fillStyle = PANEL;
    roundRect(ctx, 1044, 80, 220, 330, 14);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'KALENDER MUSIM', 1056, 106, 16, INK, 'bold');
    text(ctx, season.name, 1056, 140, 26, GREEN_DARK, 'bold');
    text(ctx, `Hari ke-${dayOfSeason(state.day)} dari ${SEASON_LENGTH}`, 1056, 166, 15, INK, 'bold');
    text(ctx, `Sisa ${SEASON_LENGTH - dayOfSeason(state.day)} hari musim ini`, 1056, 188, 15, INK, 'bold');
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, 1056, 200, 196, 12, 6);
    ctx.fill();
    ctx.fillStyle = GREEN;
    roundRect(ctx, 1056, 200, 196 * seasonProgress(state), 12, 6);
    ctx.fill();
    const bonus = cropById(season.bonusCrop);
    ctx.fillStyle = '#fff3e0';
    roundRect(ctx, 1056, 228, 196, 66, 10);
    ctx.fill();
    text(ctx, 'BONUS MUSIM 2x', 1066, 252, 13, '#e65100', 'bold');
    text(ctx, bonus.name, 1066, 272, 19, INK, 'bold');
    text(ctx, `jual ${bonus.sellPrice * 2} koin`, 1066, 292, 13, GREEN, 'bold');
    text(ctx, 'Semua musim:', 1056, 322, 14, INK, 'bold');
    let seasonY = 342;
    const shortNames = { semi: 'Semi', panas: 'Panas', gugur: 'Gugur', dingin: 'Dingin' };
    const shortCrops = { wortel: 'Wortel', tomat: 'Tomat', labu: 'Labu', bunga: 'Bunga' };
    for (const item of SEASONS) {
      const active = item.id === season.id;
      text(ctx, `${active ? '► ' : '   '}${shortNames[item.id]} — ${shortCrops[item.bonusCrop]}`, 1056, seasonY, 13, active ? '#e65100' : '#6d5b3f', 'bold');
      seasonY += 18;
    }
    // Season tip.
    ctx.fillStyle = '#eef6e0';
    roundRect(ctx, 1044, 426, 220, 96, 14);
    ctx.fill();
    text(ctx, 'TIPS', 1056, 450, 14, GREEN_DARK, 'bold');
    text(ctx, 'Tanam bonus musim', 1056, 472, 13, INK, 'bold');
    text(ctx, 'sekarang, panen', 1056, 490, 13, INK, 'bold');
    text(ctx, 'sebelum musim ganti!', 1056, 508, 13, INK, 'bold');

    // ---- Beds ----
    for (const bed of state.beds) bedRects.push(drawBed(ctx, state, bed));

    // ---- Message + end-day bar ----
    ctx.fillStyle = 'rgba(44, 36, 23, 0.85)';
    roundRect(ctx, 258, 668, 770, 44, 10);
    ctx.fill();
    text(ctx, state.message, 274, 696, 16, '#fff8e7', 'bold');
    ctx.fillStyle = '#e65100';
    roundRect(ctx, 258, 728, 770, 64, 12);
    ctx.fill();
    text(ctx, '☀  AKHIRI HARI  (Spasi)', 643, 768, 26, '#ffffff', 'bold', 'center');
    text(ctx, 'Klik bed kosong = tanam · bed tumbuh = siram · bed matang = panen · tombol 1–4 pilih benih', 258, 824, 15, '#3d3222', 'bold');
    text(ctx, `Total panen: ${state.totalHarvested}   ·   Total koin dari jualan: ${state.totalEarned}`, 258, 850, 14, '#5a4a30', 'bold');

    // Water droplets in flight (from a just-fired watering action).
    if (droplets) {
      ctx.fillStyle = '#7ec8f7';
      for (const drop of droplets) {
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Watering can in hand, following the mouse.
    if (mouse && mouse.inside) drawCan(ctx, mouse.x, mouse.y - 10);
  }

  function seedCardRect(index) {
    return { x: 26, y: 116 + index * 76, width: 204, height: 68 };
  }

  return {
    draw,
    bedRects,
    seedCardRect,
    sellButtonRect: { x: 26, y: 678, width: 96, height: 38 },
    refillButtonRect: { x: 132, y: 678, width: 98, height: 38 },
    endDayButtonRect: { x: 258, y: 728, width: 770, height: 64 },
  };
}

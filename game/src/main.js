// Kebun Embun — main.js
// Boot and the one loop: input is read every frame, the garden is drawn every
// frame, and clicks are routed to the bed, seed card or button they landed on.
//
// ?shot=cover|watering|harvest|season stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
// ?playtest=1 runs a scripted play-through (plant, water, end day, harvest,
// sell) and writes the result to window.__playtest for the test harness.

import { CROPS } from './config.js';
import {
  createWorld, buySeed, selectSeed, plantSeed, waterBed, harvestBed,
  sellHarvest, refillWater, endDay, isMature,
  EVENT_PLANTED, EVENT_WATERED, EVENT_HARVESTED, EVENT_SOLD, EVENT_DAY, EVENT_DENIED,
} from './world.js';
import { createInput, takeClick, takeKeys, takeActions, ACTION_END_DAY, ACTION_REFILL, ACTION_SELL } from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const playtest = params.get('playtest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const sound = createSound();

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.width
    && point.y >= rect.y && point.y <= rect.y + rect.height;
}

function playSoundFor(event) {
  if (event & EVENT_PLANTED) sound.plant();
  else if (event & EVENT_WATERED) sound.water();
  else if (event & EVENT_HARVESTED) sound.harvest();
  else if (event & EVENT_SOLD) sound.coins();
  else if (event & EVENT_DAY) sound.dawn();
  else if (event & EVENT_DENIED) sound.denied();
}

/** One click: a bed, a seed card, or one of the three buttons. Returns the event. */
export function handleClick(point) {
  const state = world.state;
  if (inside(point, renderer.endDayButtonRect)) return endDay(world);
  if (inside(point, renderer.sellButtonRect)) return sellHarvest(world);
  if (inside(point, renderer.refillButtonRect)) return refillWater(world);
  for (let index = 0; index < CROPS.length; index += 1) {
    if (inside(point, renderer.seedCardRect(index))) return buySeed(world, CROPS[index].id);
  }
  for (const bed of state.beds) {
    // bedRects is filled in bed order (row-major) by the last draw.
    const rect = renderer.bedRects[bed.row * 4 + bed.col];
    if (rect && inside(point, rect)) {
      if (bed.crop && isMature(bed)) return harvestBed(world, bed.row, bed.col);
      if (bed.crop) return waterBed(world, bed.row, bed.col);
      return plantSeed(world, bed.row, bed.col);
    }
  }
  return 0;
}

function runShot(name) {
  const staged = stageShot(name, world);
  const mouse = staged.mouse ?? { x: 640, y: 300, inside: true };
  let painted = 0;
  function paint() {
    renderer.draw(world.state, mouse, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** Scripted proof that the loop works: plant, water, end day, grow, harvest, sell. */
function runPlaytest() {
  const state = world.state;
  const log = [];
  const coinsBefore = state.coins;
  selectSeed(world, 'wortel');
  buySeed(world, 'wortel');
  const planted = plantSeed(world, 0, 0);
  log.push(`plant wortel: ${planted === EVENT_PLANTED}`);
  const watered = waterBed(world, 0, 0);
  log.push(`water: ${watered === EVENT_WATERED}`);
  endDay(world);
  const bed = state.beds[0];
  log.push(`day now ${state.day}, mature: ${isMature(bed)}`);
  const harvested = harvestBed(world, 0, 0);
  log.push(`harvest: ${harvested === EVENT_HARVESTED}, basket wortel: ${state.harvest.wortel}`);
  const sold = sellHarvest(world);
  log.push(`sell: ${sold === EVENT_SOLD}, coins ${coinsBefore} -> ${state.coins}`);
  // A dry bed must stall: plant tomat, do not water, end the day.
  selectSeed(world, 'tomat');
  buySeed(world, 'tomat');
  plantSeed(world, 1, 1);
  endDay(world);
  log.push(`dry tomat progress (must be 0): ${state.beds[1 * 4 + 1].progress}`);
  const passed = planted === EVENT_PLANTED && watered === EVENT_WATERED
    && isMature({ crop: 'wortel', progress: 1 }) && harvested === EVENT_HARVESTED
    && sold === EVENT_SOLD && state.coins > coinsBefore
    && state.beds[5].progress === 0;
  window.__playtest = { passed, log, coinsBefore, coinsAfter: state.coins, day: state.day };
  renderer.draw(state, { x: 640, y: 300, inside: true }, null);
  window.__shotReady = true;
}

function runGame() {
  const input = createInput(canvas);
  let droplets = [];

  function announce(message) {
    status.textContent = message;
  }

  function frame() {
    requestAnimationFrame(frame);
    const click = takeClick(input);
    if (click) {
      sound.unlock();
      const event = handleClick(click);
      if (event) {
        playSoundFor(event);
        if (event & EVENT_WATERED) {
          droplets.push({ x: click.x, y: click.y - 30 });
          setTimeout(() => { droplets = droplets.slice(1); }, 450);
        }
        announce(world.state.message);
      }
    }
    for (const key of takeKeys(input)) {
      const crop = CROPS.find((item) => item.key === key);
      if (crop) {
        selectSeed(world, crop.id);
        announce(`${crop.name} dipilih. Klik bed kosong untuk menanam.`);
      }
    }
    const actions = takeActions(input);
    if (actions & ACTION_END_DAY) {
      playSoundFor(endDay(world));
      announce(world.state.message);
    }
    if (actions & ACTION_REFILL) playSoundFor(refillWater(world));
    if (actions & ACTION_SELL) playSoundFor(sellHarvest(world));
    world.state.messageAge += 1;
    renderer.draw(world.state, { x: input.mouseX, y: input.mouseY, inside: input.mouseInside }, droplets);
  }

  announce('Kebun Embun. Beli benih, klik bed kosong untuk menanam, siram, panen, jual.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else if (playtest) runPlaytest();
else runGame();

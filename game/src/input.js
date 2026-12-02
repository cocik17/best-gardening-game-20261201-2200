// Kebun Embun — input.js
// One job: turn mouse and keyboard into game intents. It never changes the
// garden itself; main.js decides what each intent does.

export const ACTION_END_DAY = 1;
export const ACTION_REFILL = 2;
export const ACTION_SELL = 4;

export function createInput(canvas) {
  const input = {
    mouseX: 640,
    mouseY: 300,
    mouseInside: false,
    clickX: -1,
    clickY: -1,
    keys: [],
    actions: 0,
  };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toGameCoords(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.mouseInside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouseInside = false;
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = toGameCoords(event);
    input.clickX = point.x;
    input.clickY = point.y;
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keys.push(event.key);
    if (event.key === ' ' || event.key === 'e' || event.key === 'E') input.actions |= ACTION_END_DAY;
    if (event.key === 'r' || event.key === 'R') input.actions |= ACTION_REFILL;
    if (event.key === 'j' || event.key === 'J') input.actions |= ACTION_SELL;
    if (event.key === ' ') event.preventDefault();
  });
  return input;
}

export function takeClick(input) {
  const click = { x: input.clickX, y: input.clickY };
  input.clickX = -1;
  input.clickY = -1;
  return click.x >= 0 ? click : null;
}

export function takeKeys(input) {
  const keys = input.keys;
  input.keys = [];
  return keys;
}

export function takeActions(input) {
  const actions = input.actions;
  input.actions = 0;
  return actions;
}

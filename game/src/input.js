/* input.js — keyboard state for both players, plus click-to-start.
   P1: A/D move, W jump, S block, F jab, G heavy kick, H special.
   P2: arrows move/jump/block, comma jab, period heavy kick, slash special.
   Enter starts, R rematches after a match ends, mouse click starts too. */

const KEY_BINDINGS = {
  p1: {
    left: ['KeyA'],
    right: ['KeyD'],
    jump: ['KeyW'],
    block: ['KeyS'],
    jab: ['KeyF'],
    kick: ['KeyG'],
    special: ['KeyH']
  },
  p2: {
    left: ['ArrowLeft'],
    right: ['ArrowRight'],
    jump: ['ArrowUp'],
    block: ['ArrowDown'],
    jab: ['Comma'],
    kick: ['Period'],
    special: ['Slash']
  }
};

/* Held keys, by e.code. */
const keysHeld = {};

/* Edge-triggered presses consumed once per frame (attacks, start, rematch). */
const keysPressed = {};

function isActionHeld(player, action) {
  const codes = KEY_BINDINGS[player][action];
  for (let i = 0; i < codes.length; i++) {
    if (keysHeld[codes[i]]) return true;
  }
  return false;
}

function wasActionPressed(player, action) {
  const codes = KEY_BINDINGS[player][action];
  for (let i = 0; i < codes.length; i++) {
    if (keysPressed[codes[i]]) return true;
  }
  return false;
}

/* Snapshot of the held movement keys for one player this frame. */
function readMovementInput(player) {
  return {
    left: isActionHeld(player, 'left'),
    right: isActionHeld(player, 'right'),
    jump: isActionHeld(player, 'jump'),
    block: isActionHeld(player, 'block')
  };
}

/* Consumes an attack press for one player; returns 'jab' | 'kick' | 'special' | null. */
function readAttackInput(player) {
  if (wasActionPressed(player, 'jab')) return 'jab';
  if (wasActionPressed(player, 'kick')) return 'kick';
  if (wasActionPressed(player, 'special')) return 'special';
  return null;
}

/* Clears the edge-triggered press buffer at the end of each frame. */
function clearPressedKeys() {
  for (const code in keysPressed) delete keysPressed[code];
}

function installKeyboardListeners() {
  window.addEventListener('keydown', function (event) {
    // Keep arrows and space from scrolling the page.
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' ||
        event.code === 'ArrowUp' || event.code === 'ArrowDown' ||
        event.code === 'Space') {
      event.preventDefault();
    }
    if (!event.repeat) {
      keysPressed[event.code] = true;
    }
    keysHeld[event.code] = true;
    if (event.code === 'Enter' || event.code === 'KeyR') {
      window.dispatchEvent(new CustomEvent('ember-ui-key', { detail: { code: event.code } }));
    }
  });
  window.addEventListener('keyup', function (event) {
    keysHeld[event.code] = false;
  });
  window.addEventListener('blur', function () {
    for (const code in keysHeld) keysHeld[code] = false;
  });
}

function installClickToStart(canvas) {
  canvas.addEventListener('click', function () {
    window.dispatchEvent(new CustomEvent('ember-ui-key', { detail: { code: 'Click' } }));
  });
}

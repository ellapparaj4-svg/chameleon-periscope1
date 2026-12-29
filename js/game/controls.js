/**
 * Phase 2: Control Schemes (Keyboard, Pointer, Touch).
 */

export const CONTROL_BINDINGS = {
  moveUp: ['KeyW', 'ArrowUp'],
  moveDown: ['KeyS', 'ArrowDown'],
  moveLeft: ['KeyA', 'ArrowLeft'],
  moveRight: ['KeyD', 'ArrowRight'],
  togglePeriscope: ['Space', 'KeyE'],
  cycleColorNext: ['KeyQ', 'Tab'],
  selectEmerald: ['Digit1'],
  selectAmber: ['Digit2'],
  selectCobalt: ['Digit3'],
  pause: ['Escape', 'KeyP'],
};

/**
 * Resolve a KeyboardEvent.code into a game action name, or null if unbound.
 * @param {string} code
 * @returns {string|null}
 */
export function resolveKeyAction(code) {
  for (const [action, codes] of Object.entries(CONTROL_BINDINGS)) {
    if (codes.includes(code)) {
      return action;
    }
  }
  return null;
}

/**
 * Normalize directional input from a set of currently pressed key codes.
 * @param {Set<string>} pressedCodes
 * @returns {{ x: number, y: number }}
 */
export function getMovementVector(pressedCodes) {
  let x = 0;
  let y = 0;

  if (CONTROL_BINDINGS.moveLeft.some((c) => pressedCodes.has(c))) x -= 1;
  if (CONTROL_BINDINGS.moveRight.some((c) => pressedCodes.has(c))) x += 1;
  if (CONTROL_BINDINGS.moveUp.some((c) => pressedCodes.has(c))) y -= 1;
  if (CONTROL_BINDINGS.moveDown.some((c) => pressedCodes.has(c))) y += 1;

  if (x !== 0 && y !== 0) {
    const inv = 1 / Math.SQRT2;
    x *= inv;
    y *= inv;
  }

  return { x, y };
}

/**
 * Resolve periscope rotation direction (-1 = counter-clockwise, +1 = clockwise, 0 = none)
 * from ArrowLeft/ArrowRight, A/D keys, or on-screen touch buttons.
 * @param {Set<string>} pressedCodes
 * @returns {number}
 */
export function getRotationInput(pressedCodes) {
  let dir = 0;
  if (pressedCodes.has('ArrowLeft') || pressedCodes.has('KeyA') || pressedCodes.has('TouchRotateLeft')) {
    dir -= 1;
  }
  if (pressedCodes.has('ArrowRight') || pressedCodes.has('KeyD') || pressedCodes.has('TouchRotateRight')) {
    dir += 1;
  }
  return dir;
}

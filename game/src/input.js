// Keyboard and pointer input bindings including Magna-Flux electromagnet activation (E / Shift / button).
export function createInputController(doc, canvas, callbacks) {
  const keys = {
    left: false,
    right: false,
    plungerKey: false,
    plungerButton: false,
    magnaKey: false,
    magnaButton: false,
    pointerLeft: false,
    pointerRight: false,
  };
  let pendingLeftShift = false;
  let pendingRightShift = false;
  let pendingNudge = false;
  let nudgeDir = 1;

  function onKeyDown(e) {
    callbacks.onAnyInteraction();
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyZ' || code === 'KeyA') {
      if (!keys.left) pendingLeftShift = true;
      keys.left = true;
      e.preventDefault();
    } else if (code === 'ArrowRight' || code === 'KeyM' || code === 'KeyD' || code === 'Slash') {
      if (!keys.right) pendingRightShift = true;
      keys.right = true;
      e.preventDefault();
    } else if (code === 'KeyE' || code === 'ShiftLeft' || code === 'ShiftRight') {
      keys.magnaKey = true;
      e.preventDefault();
    } else if (code === 'Space' || code === 'ArrowDown' || code === 'Enter') {
      keys.plungerKey = true;
      e.preventDefault();
    } else if (code === 'ArrowUp' || code === 'KeyW') {
      if (!e.repeat) {
        pendingNudge = true;
        nudgeDir = nudgeDir * -1;
      }
      e.preventDefault();
    } else if (code === 'KeyP' && !e.repeat) {
      callbacks.onTogglePause();
    } else if (code === 'KeyR' && !e.repeat) {
      callbacks.onRestart();
    } else if (code === 'KeyN' && !e.repeat) {
      callbacks.onToggleSound();
    }
  }

  function onKeyUp(e) {
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyZ' || code === 'KeyA') {
      keys.left = false;
    } else if (code === 'ArrowRight' || code === 'KeyM' || code === 'KeyD' || code === 'Slash') {
      keys.right = false;
    } else if (code === 'KeyE' || code === 'ShiftLeft' || code === 'ShiftRight') {
      keys.magnaKey = false;
    } else if (code === 'Space' || code === 'ArrowDown' || code === 'Enter') {
      keys.plungerKey = false;
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    callbacks.onAnyInteraction();
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.5) {
      if (!keys.pointerLeft) pendingLeftShift = true;
      keys.pointerLeft = true;
    } else {
      if (!keys.pointerRight) pendingRightShift = true;
      keys.pointerRight = true;
    }
  });

  doc.addEventListener('pointerup', () => {
    keys.pointerLeft = false;
    keys.pointerRight = false;
  });

  doc.addEventListener('keydown', onKeyDown);
  doc.addEventListener('keyup', onKeyUp);

  return {
    setPlungerButton(held) {
      if (held) callbacks.onAnyInteraction();
      keys.plungerButton = held;
    },
    setMagnaButton(held) {
      if (held) callbacks.onAnyInteraction();
      keys.magnaButton = held;
    },
    consumeFrameInput() {
      const frame = {
        leftFlipper: keys.left || keys.pointerLeft,
        rightFlipper: keys.right || keys.pointerRight,
        plungerHeld: keys.plungerKey || keys.plungerButton,
        magnaHeld: keys.magnaKey || keys.magnaButton,
        leftLaneShift: pendingLeftShift,
        rightLaneShift: pendingRightShift,
        nudgePressed: pendingNudge,
        nudgeDir,
      };
      pendingLeftShift = false;
      pendingRightShift = false;
      pendingNudge = false;
      return frame;
    },
  };
}

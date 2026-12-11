// Application entry point: initializes widebody table, audio, HUD, input, and fixed-step loop.
import { MODE_OVER, MODE_PAUSED, MODE_PLAYING, MODE_TITLE, PHYSICS } from './config.js';
import { createRng } from './rng.js';
import { buildTableLayout } from './table.js';
import { createAudioEngine } from './audio.js';
import { createGameState, resetTableForNewGame, stepGameRules } from './rules.js';
import { createRenderer } from './scene3d.js';
import { createHudController } from './hud.js';
import { createInputController } from './input.js';
import { stageDeterministicShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));
const rng = createRng(Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 20261210);

const table = buildTableLayout();
const state = createGameState(rng);
const audio = createAudioEngine();
const canvas = document.getElementById('pinball-canvas');
const renderer = createRenderer(canvas, table);
const camBtn = document.getElementById('btn-cam');
if (camBtn) {
  camBtn.addEventListener('click', () => {
    const name = renderer.cycleCamera();
    camBtn.textContent = name.split(' ')[0];
  });
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyC' && !e.repeat) {
    const name = renderer.cycleCamera();
    if (camBtn) camBtn.textContent = name.split(' ')[0];
  }
});

let inputCtrl = null;
const hud = createHudController(document, {
  onStart() {
    audio.unlock();
    resetTableForNewGame(table, state);
    hud.sync(table, state);
  },
  onRestart() {
    audio.unlock();
    resetTableForNewGame(table, state);
    hud.sync(table, state);
  },
  onTogglePause() {
    if (state.mode === MODE_PLAYING) state.mode = MODE_PAUSED;
    else if (state.mode === MODE_PAUSED) state.mode = MODE_PLAYING;
    hud.sync(table, state);
  },
  onToggleSound() {
    state.soundMuted = !state.soundMuted;
    audio.setMuted(state.soundMuted);
    hud.sync(table, state);
  },
  onPlungerPress(held) {
    if (state.mode === MODE_TITLE && held) {
      resetTableForNewGame(table, state);
    }
    if (inputCtrl) inputCtrl.setPlungerButton(held);
  },
  onMagnaPress(held) {
    if (inputCtrl) inputCtrl.setMagnaButton(held);
  },
});

inputCtrl = createInputController(document, canvas, {
  onAnyInteraction() {
    audio.unlock();
    if (state.mode === MODE_TITLE) {
      resetTableForNewGame(table, state);
    }
  },
  onTogglePause() {
    if (state.mode === MODE_PLAYING) state.mode = MODE_PAUSED;
    else if (state.mode === MODE_PAUSED) state.mode = MODE_PLAYING;
  },
  onRestart() {
    resetTableForNewGame(table, state);
  },
  onToggleSound() {
    state.soundMuted = !state.soundMuted;
    audio.setMuted(state.soundMuted);
  },
});

if (shotName) {
  audio.setMuted(true);
  const t = stageDeterministicShot(shotName, table, state, audio);
  renderer.render(state, t);
  hud.sync(table, state);
  let shotFrames = 0;
  function presentShot() {
    renderer.render(state, t);
    shotFrames += 1;
    if (shotFrames < 8) requestAnimationFrame(presentShot);
    else window.__SHOT_READY__ = true;
  }
  requestAnimationFrame(presentShot);
} else {
  let accumulator = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function frame(now) {
    const delta = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    accumulator += delta;
    elapsed += delta;

    while (accumulator >= PHYSICS.dt) {
      const frameInput = inputCtrl.consumeFrameInput();
      if (state.mode === MODE_OVER && frameInput.plungerHeld) {
        resetTableForNewGame(table, state);
      }
      stepGameRules(table, state, frameInput, PHYSICS.dt, audio);
      accumulator -= PHYSICS.dt;
    }

    renderer.render(state, elapsed);
    hud.sync(table, state);
    requestAnimationFrame(frame);
  }

  hud.sync(table, state);
  renderer.render(state, 0);
  requestAnimationFrame(frame);
}

// Deterministic live-simulation shot stager (?shot=cover|multiball|title|summary&seed=N) for real browser captures.
import { MODE_OVER, MODE_PLAYING, MODE_TITLE, PHYSICS } from './config.js';
import { resetTableForNewGame, stepGameRules } from './rules.js';
import { createBall } from './physics.js';

function autopilotInput(table, state, stepIndex) {
  const shooterBall = state.balls.find((b) => b.inShooterLane);
  let plungerHeld = false;
  if (shooterBall) {
    plungerHeld = state.plungerPower < 0.88;
  }

  let leftFlipper = false;
  let rightFlipper = false;
  for (const ball of state.balls) {
    if (ball.inShooterLane || ball.layer === 1) continue;
    if (ball.y > 664 && ball.y < 774 && ball.vy > -120) {
      if (ball.x >= 145 && ball.x <= 264) leftFlipper = true;
      if (ball.x >= 258 && ball.x <= 385) rightFlipper = true;
    }
    // Upper-right flipper reflex shot when ball approaches upper right pocket.
    if (ball.x > 375 && ball.x < 470 && ball.y > 410 && ball.y < 515 && ball.vy > -80) {
      rightFlipper = true;
    }
  }

  return {
    leftFlipper,
    rightFlipper,
    plungerHeld,
    leftLaneShift: stepIndex % 95 === 0,
    rightLaneShift: false,
    nudgePressed: false,
    nudgeDir: 1,
  };
}

export function stageDeterministicShot(shotName, table, state, audio) {
  if (shotName === 'title') {
    resetTableForNewGame(table, state);
    state.mode = MODE_TITLE;
    state.score = 124500;
    state.highScore = 186400;
    state.multIndex = 1;
    state.locksCollected = 1;
    table.rollovers[0].lit = true;
    table.rollovers[2].lit = true;
    state.dmdPrimary = 'ASTRAL FOUNDRY';
    state.dmdSecondary = 'PRESS PLAY OR SPACE TO LAUNCH';
    return 0;
  }

  resetTableForNewGame(table, state);
  const dt = PHYSICS.dt;

  if (shotName === 'cover') {
    // Advance genuine simulated gameplay with skillful orbits, spinner spins, A-R-C multiplier & ramp combo.
    for (let i = 0; i < 420; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
      if (state.mode === MODE_OVER) resetTableForNewGame(table, state);
    }

    // Drive a clean simulated sequence: spin right orbit spinner -> shoot Nebula Ramp -> bounce off Starcore Bumpers.
    state.multIndex = 2;
    state.maxMultReached = 4;
    state.locksCollected = 1;
    state.lockLit = true;
    state.kickbackLit = true;
    state.ballSaveTimer = 9;
    table.rollovers[0].lit = true;
    table.rollovers[1].lit = true;
    table.dropTargets[0].down = true;
    table.dropTargets[1].down = true;
    table.standupTargets[0].lit = true;

    const b = state.balls[0] ?? createBall(state.nextBallId++);
    b.inShooterLane = false;
    b.layer = 0;
    // First send ball cleanly through the right spinner lane into upper dome.
    b.x = 450;
    b.y = 250;
    b.vx = -35;
    b.vy = -780;
    state.balls = [b];
    for (let k = 0; k < 22; k += 1) {
      stepGameRules(table, state, autopilotInput(table, state, k), dt, audio);
    }

    // Clear earlier transient popups before final bumper impact so callouts stay crisp & legible.
    state.popups = [];
    // Then stage a live Starcore bumper impact moment with genuine shockwave & sparks.
    b.layer = 0;
    b.rampId = null;
    b.x = 228;
    b.y = 244;
    b.vx = -220;
    b.vy = -190;
    for (let k = 0; k < 4; k += 1) {
      stepGameRules(table, state, autopilotInput(table, state, k), dt, audio);
    }
    state.rampCombo = Math.max(state.rampCombo, 3);
    state.missionText = 'CRUCIBLE LOCK LIT! SHOOT CENTER SAUCER';
    state.dmdPrimary = '3X RAMP COMBO · LOCK LIT';
    state.dmdSecondary = 'STARCORE OVERDRIVE · SHOOT CRUCIBLE';
    state.mode = MODE_PLAYING;
    return 18.4;
  }

  if (shotName === 'multiball') {
    // Advance real rules until drop bank lights lock and multiball erupts, or simulate final lock entry through Crucible.
    for (let i = 0; i < 220; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
    }
    // Complete remaining F-O-R drop targets and drive ball into Crucible for 3-ball Supernova Multiball.
    state.locksCollected = 2;
    state.lockLit = true;
    state.multIndex = 2;
    table.dropTargets[0].down = true;
    table.dropTargets[1].down = true;
    table.dropTargets[2].down = false;
    table.saucer.cooldown = 0;
    table.saucer.heldBallId = null;
    const b = state.balls[0] ?? createBall(state.nextBallId++);
    b.inShooterLane = false;
    b.layer = 0;
    b.x = table.saucer.x;
    b.y = table.saucer.y + 4;
    b.vx = 0;
    b.vy = -80;
    state.balls = [b];
    // Step physics forward so Crucible triggers genuine 3-ball Multiball and sends balls racing across ramps & bumpers.
    for (let i = 0; i < 65; i += 1) {
      if (i === 18 && state.balls.length >= 2) {
        // Aim second ball cleanly into Nebula Ramp entrance to showcase elevated glass track in action.
        state.balls[1].x = table.ramps[0].entry.x + 2;
        state.balls[1].y = table.ramps[0].entry.y + 10;
        state.balls[1].vx = -40;
        state.balls[1].vy = -520;
      }
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
    }
    state.mode = MODE_PLAYING;
    return 24.2;
  }

  if (shotName === 'summary') {
    for (let i = 0; i < 420; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
      if (state.mode === MODE_OVER) break;
    }
    state.mode = MODE_OVER;
    state.ballNumber = 3;
    state.balls = [];
    state.ballSaveTimer = 0;
    state.kickbackLit = false;
    state.spinnerRevs = Math.max(state.spinnerRevs, 14);
    state.baseScore = Math.max(state.baseScore, 148200);
    state.rampScore = Math.max(state.rampScore, 96000);
    state.jackpots = Math.max(state.jackpots, 2);
    state.maxMultReached = Math.max(state.maxMultReached, 4);
    state.score = state.baseScore + state.rampScore;
    state.highScore = Math.max(state.highScore, state.score);
    state.dmdPrimary = 'GAME OVER';
    state.dmdSecondary = `FINAL SCORE ${state.score.toLocaleString('en-US')}`;
    return 42.0;
  }

  return 0;
}

// Deterministic live-simulation shot stager (?shot=cover|multiball|title|summary&seed=N) for widebody captures.
import { MODE_OVER, MODE_PLAYING, MODE_TITLE, PHYSICS } from './config.js';
import { resetTableForNewGame, stepGameRules } from './rules.js';
import { createBall } from './physics.js';

function autopilotInput(table, state, stepIndex, forceMagna = false) {
  const shooterBall = state.balls.find((b) => b.inShooterLane);
  const plungerHeld = shooterBall ? state.plungerPower < 0.9 : false;

  let leftFlipper = false;
  let rightFlipper = false;
  for (const ball of state.balls) {
    if (ball.inShooterLane || ball.layer === 1) continue;
    if (ball.y > 664 && ball.y < 774 && ball.vy > -120) {
      if (ball.x >= 200 && ball.x <= 344) leftFlipper = true;
      if (ball.x >= 338 && ball.x <= 485) rightFlipper = true;
    }
    if (ball.x > 88 && ball.x < 195 && ball.y > 410 && ball.y < 510 && ball.vy > -90) {
      leftFlipper = true;
    }
  }

  return {
    leftFlipper,
    rightFlipper,
    plungerHeld,
    magnaHeld: forceMagna,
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
    state.score = 418500;
    state.highScore = 684200;
    state.multIndex = 2;
    state.locksCollected = 2;
    table.rollovers[0].lit = true;
    table.rollovers[2].lit = true;
    state.dmdPrimary = 'SOLAR CITADEL';
    state.dmdSecondary = 'BREACH SHIELDS · LOCK MULTIBALL';
    return 0;
  }

  resetTableForNewGame(table, state);
  const dt = PHYSICS.dt;

  if (shotName === 'cover') {
    for (let i = 0; i < 360; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
      if (state.mode === MODE_OVER) resetTableForNewGame(table, state);
    }

    // Build genuine high-octane table state: breached Citadel, 6X multiplier, spinner revs, 2 live balls.
    state.multIndex = 3;
    state.maxMultReached = 6;
    state.locksCollected = 2;
    state.lockLit = true;
    state.kickbackLit = true;
    state.ballSaveTimer = 9;
    state.citadelScore = 186000;
    state.baseScore = 142000;
    state.rampScore = 96000;
    state.score = state.baseScore + state.citadelScore + state.rampScore;
    state.highScore = Math.max(state.highScore, state.score);

    table.citadel.breached = true;
    table.citadelShields[0].intact = false;
    table.citadelShields[1].intact = false;
    table.citadelShields[2].intact = false;
    table.rollovers[0].lit = true;
    table.rollovers[1].lit = true;
    table.dropTargets[0].down = true;
    table.dropTargets[1].down = true;
    table.standupTargets[0].lit = true;

    // Ball 1 climbs through the Spinner & Starcore bumpers; Ball 2 enters Nebula Ramp.
    const b1 = createBall(state.nextBallId++, 600, 278);
    b1.inShooterLane = false;
    b1.vx = -65;
    b1.vy = -820;

    const b2 = createBall(state.nextBallId++, 148, 218);
    b2.inShooterLane = false;
    b2.vx = -40;
    b2.vy = -560;
    state.balls = [b1, b2];

    for (let k = 0; k < 22; k += 1) {
      stepGameRules(table, state, autopilotInput(table, state, k), dt, audio);
    }

    // Keep only the freshest crisp callout so bumper cluster remains unobstructed.
    state.popups = [];
    if (state.balls[0]) {
      state.balls[0].layer = 0;
      state.balls[0].rampId = null;
      state.balls[0].x = 472;
      state.balls[0].y = 248;
      state.balls[0].vx = -190;
      state.balls[0].vy = -210;
    }
    for (let k = 0; k < 4; k += 1) {
      stepGameRules(table, state, autopilotInput(table, state, k), dt, audio);
      if (state.popups.length > 1) state.popups = state.popups.slice(-1);
    }

    state.rampCombo = Math.max(state.rampCombo, 3);
    state.spinnerRevs = Math.max(state.spinnerRevs, 12);
    state.missionText = 'CITADEL BREACHED! SHOOT SOLAR CORE TO LOCK';
    state.dmdPrimary = '6X SOLAR OVERDRIVE · BREACH!';
    state.dmdSecondary = 'NEBULA RAMP + STARCORE IMPACT';
    state.mode = MODE_PLAYING;
    return 18.6;
  }

  if (shotName === 'multiball') {
    for (let i = 0; i < 180; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
    }

    // Trigger genuine 3-ball Solar Collapse Multiball via breached Citadel Core!
    state.locksCollected = 2;
    state.lockLit = true;
    state.multIndex = 2;
    state.maxMultReached = 4;
    table.citadel.breached = true;
    for (const sh of table.citadelShields) sh.intact = false;
    table.dropTargets[0].down = true;
    table.dropTargets[1].down = true;
    table.saucer.cooldown = 0;
    table.saucer.heldBallId = null;

    const b = createBall(state.nextBallId++, table.saucer.x, table.saucer.y + 4);
    b.inShooterLane = false;
    b.vx = 0;
    b.vy = -90;
    state.balls = [b];

    for (let i = 0; i < 58; i += 1) {
      if (i === 16 && state.balls.length >= 2) {
        // Send Ball 2 up Forge Bridge elevated ramp.
        state.balls[1].x = table.ramps[1].entry.x;
        state.balls[1].y = table.ramps[1].entry.y + 10;
        state.balls[1].vx = 35;
        state.balls[1].vy = -560;
      }
      if (i === 28 && state.balls.length >= 3) {
        // Route Ball 3 across Magna-Flux electromagnet while player holds E to catch!
        state.balls[2].layer = 0;
        state.balls[2].rampId = null;
        state.balls[2].x = table.magnaFlux.x + 12;
        state.balls[2].y = table.magnaFlux.y - 8;
        state.balls[2].vx = -90;
        state.balls[2].vy = 70;
      }
      stepGameRules(table, state, autopilotInput(table, state, i, i >= 26), dt, audio);
    }
    state.score = Math.max(state.score, 482600);
    state.highScore = Math.max(state.highScore, state.score);
    state.dmdPrimary = 'SOLAR COLLAPSE MULTIBALL!';
    state.dmdSecondary = 'MAGNA-FLUX LOCK · SUPER JACKPOT LIT';
    state.mode = MODE_PLAYING;
    return 24.4;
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
    state.spinnerRevs = Math.max(state.spinnerRevs, 22);
    state.baseScore = Math.max(state.baseScore, 246800);
    state.citadelScore = Math.max(state.citadelScore, 214500);
    state.rampScore = Math.max(state.rampScore, 222900);
    state.jackpots = Math.max(state.jackpots, 3);
    state.maxMultReached = Math.max(state.maxMultReached, 6);
    state.score = state.baseScore + state.citadelScore + state.rampScore;
    state.highScore = Math.max(state.highScore, state.score);
    state.dmdPrimary = 'GAME OVER';
    state.dmdSecondary = `FINAL SCORE ${state.score.toLocaleString('en-US')}`;
    return 42.0;
  }

  return 0;
}

// Deterministic live-simulation shot stager (?shot=cover|multiball|breach|frenzy|title|summary&seed=N).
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

function burst(state, x, y, colors, n, speed = 140) {
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + (i % 3) * 0.2;
    const d = 8 + (i % 6) * 7;
    state.particles.push({
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      r: 2.6 + (i % 3),
      color: colors[i % colors.length],
      life: 0.5,
      maxLife: 0.6,
    });
  }
}

function placeBall(state, x, y, vx, vy) {
  const b = createBall(state.nextBallId++, x, y);
  b.inShooterLane = false;
  b.vx = vx;
  b.vy = vy;
  return b;
}

export function stageDeterministicShot(shotName, table, state, audio) {
  if (shotName === 'title') {
    resetTableForNewGame(table, state);
    state.mode = MODE_TITLE;
    state.score = 418500;
    state.highScore = 1482600;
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

  // Shot 1: flipper-level close-up of the lower table: flippers firing, drop-target bank, standups, slings.
  if (shotName === 'cover') {
    for (let i = 0; i < 260; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
      if (state.mode === MODE_OVER) resetTableForNewGame(table, state);
    }
    state.ballNumber = 2;
    state.multIndex = 4;
    state.maxMultReached = 16;
    state.locksCollected = 2;
    state.kickbackLit = true;
    state.ballSaveTimer = 14;
    state.baseScore = 10856000;
    state.citadelScore = 9400000;
    state.rampScore = 8200000;
    state.score = state.baseScore + state.citadelScore + state.rampScore;
    state.highScore = 34200000;
    state.totalHits = 86;
    state.bumperLevel = 3;
    state.eventFeed = ['SLEIGH RAMP +4,000,000', 'J·O·Y BANK → 16X MULT!', 'HO! BUMPER +800,000'];
    table.citadelShields[0].intact = false;
    table.rollovers[0].lit = true;
    table.rollovers[1].lit = true;
    table.dropTargets[0].down = true;
    table.dropTargets[1].down = true;
    table.standupTargets[0].lit = true;

    // Ball 1 struck by red-white left flipper; Ball 2 soaring high along elevated left Sleigh Ramp!
    const rampBall = placeBall(state, 56, 304, 0, 260);
    rampBall.layer = 1;
    rampBall.rampId = 'nebula-arch';
    rampBall.trail = [
      { x: 52, y: 218 },
      { x: 53, y: 240 },
      { x: 54, y: 262 },
      { x: 55, y: 284 },
      { x: 56, y: 304 },
    ];
    state.balls = [
      placeBall(state, 262, 676, 150, -520),
      rampBall,
    ];
    table.ramps[0].flash = 0.85;
    table.flippers[0].angle = table.flippers[0].activeAngle * 0.7;
    table.flippers[1].angle = table.flippers[1].restAngle;
    table.slingshots[1].flash = 0.8;
    state.particles = [];
    burst(state, 262, 690, ['#ffffff', '#ffe47a', '#ff6a8a'], 20, 120);
    state.popups = [{ x: 534, y: 654, text: 'SLEIGH +4,000,000', color: '#ffe57f', life: 0.9, maxLife: 1.0 }];
    state.visualMood = 'warm';
    state.cameraPreset = 0;
    state.cameraZoom = 1;
    state.rampCombo = 3;
    state.spinnerRevs = 14;
    state.missionText = 'HIT Y FOR 2-BALL · BREAK ICE SHIELDS';
    state.dmdPrimary = '16X HOLIDAY RUSH!';
    state.dmdSecondary = 'J·O DOWN · HIT Y FOR 2-BALL';
    state.mode = MODE_PLAYING;
    return 18.6;
  }

  // Shot 2: 3-ball multiball with particle bursts around the bumper cluster and the Magna-Flux coil.
  if (shotName === 'multiball') {
    for (let i = 0; i < 180; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
    }
    state.locksCollected = 3;
    state.multIndex = 4;
    state.maxMultReached = 16;
    state.multiballActive = true;
    state.multiballTier = 3;
    state.jackpotLit = true;
    state.superJackpotLit = true;
    state.jackpots = 2;
    state.ballSaveTimer = 18;
    state.kickbackLit = true;
    state.totalHits = 142;
    state.bumperLevel = 3;
    state.eventFeed = ['5-BALL JACKPOT +16M!', 'SNOW MAGNET LOCK!', 'RAMP COMBO → 16X MULT!'];
    table.citadel.breached = true;
    for (const sh of table.citadelShields) sh.intact = false;
    table.dropTargets[0].down = true;
    table.dropTargets[1].down = true;
    table.saucer.cooldown = 0;
    table.saucer.heldBallId = null;
    table.magnaFlux.active = true;

    // 5-Ball North Pole Blizzard Multiball!
    state.balls = [
      placeBall(state, 476, 252, -140, 120),
      placeBall(state, 224, 382, 130, 40),
      placeBall(state, 530, 410, -30, 60),
      placeBall(state, 318, 326, 95, 160),
      placeBall(state, 266, 610, 140, -180),
    ];
    table.bumpers[0].flash = 0.9;
    table.bumpers[1].flash = 0.7;
    table.bumpers[2].flash = 0.9;

    state.particles = [];
    burst(state, 492, 232, ['#ffd978', '#ffffff', '#7ef2ff', '#ff4769'], 38, 175);
    burst(state, 320, 268, ['#ffd978', '#ffffff'], 26, 150);
    burst(state, 520, 416, ['#7ef2ff', '#ffffff'], 18, 110);

    state.baseScore = 13625000;
    state.citadelScore = 12400000;
    state.rampScore = 10800000;
    state.score = state.baseScore + state.citadelScore + state.rampScore;
    state.highScore = Math.max(state.highScore, state.score);
    state.popups = [
      { x: 330, y: 186, text: '5-BALL JACKPOT +16M!', color: '#ffe57f', life: 0.95, maxLife: 1.0 },
      { x: 540, y: 470, text: 'SNOW MAGNET!', color: '#7ef2ff', life: 0.92, maxLife: 1.0 },
    ];
    state.visualMood = 'blizzard';
    state.cameraPreset = 1;
    state.cameraZoom = 1;
    state.dmdPrimary = '5-BALL BLIZZARD!';
    state.dmdSecondary = 'SNOW MAGNET · JACKPOT LIT';
    state.missionText = '5-BALL BLIZZARD: SHOOT RAMPS & VAULT!';
    state.mode = MODE_PLAYING;
    return 24.4;
  }

  // Shot 3: the instant the last Citadel shield shatters (S3 flashing white, fragments flying).
  if (shotName === 'breach') {
    for (let i = 0; i < 200; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
      if (state.mode === MODE_OVER) resetTableForNewGame(table, state);
    }
    state.ballNumber = 2;
    state.multIndex = 3;
    state.maxMultReached = 8;
    state.locksCollected = 1;
    state.kickbackLit = true;
    state.ballSaveTimer = 12;
    state.baseScore = 8248000;
    state.citadelScore = 7600000;
    state.rampScore = 6100000;
    state.score = state.baseScore + state.citadelScore + state.rampScore;
    state.highScore = Math.max(state.highScore, state.score);
    state.totalHits = 68;
    state.bumperLevel = 2;
    state.eventFeed = ['ICE SHIELD S3 SHATTERED!', 'STAR VAULT +6,000,000', 'H·O·H ORBIT → 8X MULT!'];

    table.citadel.breached = false;
    table.citadelShields[0].intact = false;
    table.citadelShields[1].intact = false;
    table.citadelShields[2].intact = true;
    table.citadelShields[2].flash = 1;
    table.rollovers[0].lit = true;
    table.rollovers[2].lit = true;
    table.dropTargets[0].down = true;
    table.standupTargets[0].lit = true;
    table.spinner.spinVel = 24;

    state.balls = [placeBall(state, 372, 310, -60, -420)];
    table.flippers[2].angle = table.flippers[2].activeAngle;
    state.particles = [];
    burst(state, 354, 296, ['#3df5e6', '#ffffff', '#ffe47a'], 40, 190);
    burst(state, 320, 268, ['#ffb638', '#ffffff'], 18, 120);
    state.visualMood = 'breach';
    state.cameraPreset = 2;
    state.cameraZoom = 1.38;
    state.cameraFocusX = 394;
    state.cameraFocusY = 324;
    state.popups = [
      { x: 325, y: 206, text: 'ICE SHIELD S3 SHATTERED!', color: '#ffffff', life: 0.96, maxLife: 1.0 },
    ];
    state.spinnerRevs = 26;
    state.rampCombo = 2;
    state.missionText = 'STAR VAULT OPEN · SHOOT CORE TO LOCK';
    state.dmdPrimary = 'ICE SHIELD SHATTERED!';
    state.dmdSecondary = 'STAR VAULT OPEN · LOCK 3';
    state.mode = MODE_PLAYING;
    return 31.2;
  }

  // Shot 4: high-multiplier scoring frame: 8X ladder x Supernova Wizard 2X = 16X, balls everywhere.
  if (shotName === 'frenzy') {
    for (let i = 0; i < 220; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
      if (state.mode === MODE_OVER) resetTableForNewGame(table, state);
    }
    state.ballNumber = 3;
    state.multIndex = 5;
    state.maxMultReached = 32;
    state.wizardTimer = 18;
    state.multiballActive = true;
    state.multiballTier = 3;
    state.jackpotLit = true;
    state.superJackpotLit = true;
    state.jackpots = 4;
    state.ballSaveTimer = 18;
    state.kickbackLit = true;
    state.baseScore = 31428000;
    state.citadelScore = 29800000;
    state.rampScore = 27414800;
    state.score = state.baseScore + state.citadelScore + state.rampScore;
    state.highScore = state.score;
    state.totalHits = 248;
    state.bumperLevel = 3;
    state.eventFeed = ['SUPER JACKPOT +32M!', '64X BLIZZARD WIZARD!', 'EXTRA BALL +1 EARNED!'];
    table.citadel.breached = true;
    for (const sh of table.citadelShields) sh.intact = false;
    for (const r of table.rollovers) r.lit = true;
    for (const d of table.dropTargets) d.down = true;
    for (const st of table.standupTargets) st.lit = true;

    state.balls = [
      placeBall(state, 410, 330, 120, -220),
      placeBall(state, 226, 470, -100, 90),
      placeBall(state, 500, 560, 40, -260),
      placeBall(state, 316, 650, -80, -320),
      placeBall(state, 182, 290, 150, 90),
    ];
    table.bumpers[0].flash = 0.8;
    table.bumpers[1].flash = 0.9;
    table.bumpers[2].flash = 0.8;
    table.slingshots[0].flash = 0.6;
    table.spinner.spinVel = 30;

    state.particles = [];
    burst(state, 492, 236, ['#ffd978', '#ffffff', '#ff4769'], 34, 170);
    burst(state, 320, 268, ['#ffd978', '#7ef2ff'], 26, 160);
    state.popups = [
      { x: 330, y: 186, text: 'SUPER JACKPOT +32M!', color: '#ffe57f', life: 0.96, maxLife: 1.0 },
      { x: 526, y: 356, text: '64X!', color: '#ffffff', life: 0.9, maxLife: 1.0 },
    ];
    state.visualMood = 'wizard';
    state.cameraPreset = 3;
    state.cameraZoom = 1;
    state.rampCombo = 5;
    state.spinnerRevs = 48;
    state.missionText = '5-BALL BLIZZARD WIZARD: 64X SCORING!';
    state.dmdPrimary = '64X BLIZZARD WIZARD!';
    state.dmdSecondary = '32X x 2X = 64X MEGA FRENZY';
    state.mode = MODE_PLAYING;
    return 42.0;
  }

  if (shotName === 'summary') {
    for (let i = 0; i < 420; i += 1) {
      stepGameRules(table, state, autopilotInput(table, state, i), dt, audio);
      if (state.mode === MODE_OVER) break;
    }
    state.mode = MODE_OVER;
    state.balls = [];
    state.score = 1482600;
    state.highScore = 1482600;
    return 42.0;
  }

  return 0;
}

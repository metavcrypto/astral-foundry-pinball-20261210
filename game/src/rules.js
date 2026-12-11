// Rules state machine: destructible Citadel armor, Magna-Flux catch, A-R-C multiplier, Multiball, Combo, Tilt.
import { MODE_OVER, MODE_PAUSED, MODE_PLAYING, MODE_TITLE, MULTIPLIER_STEPS, PALETTE, PHYSICS, SCORES } from './config.js';
import { createBall, stepPhysics } from './physics.js';

export function createGameState(rng) {
  return {
    mode: MODE_TITLE,
    score: 0,
    highScore: 15000000,
    baseScore: 0,
    citadelScore: 0,
    rampScore: 0,
    jackpots: 0,
    totalHits: 0,
    playSeconds: 0,
    eventFeed: ['READY · LAUNCH BALL', 'HIT J·O·Y FOR 2-BALL', 'BREAK ICE FOR 5-BALL'],
    ballNumber: 1,
    maxBalls: 4,
    extraBallAwarded: false,
    wizardTimer: 0,
    multIndex: 0,
    maxMultReached: 1,
    balls: [createBall(1)],
    nextBallId: 2,
    plungerPower: 0,
    magnaCharge: 1,
    skillShotActive: true,
    skillShotIndex: 1,
    ballSaveTimer: PHYSICS.ballSaveSeconds,
    kickbackLit: true,
    lockLit: false,
    locksCollected: 0,
    multiballActive: false,
    multiballTier: 0,
    jackpotLit: false,
    superJackpotLit: false,
    rampCombo: 0,
    rampComboTimer: 0,
    spinnerRevs: 0,
    bumperLevel: 1,
    tiltCharge: 0,
    tilted: false,
    dmdPrimary: 'SOLAR CITADEL ARMED',
    dmdSecondary: 'BREACH SHIELDS · LOCK MULTIBALL',
    dmdTimer: 0,
    missionText: 'SHATTER 3 CITADEL SHIELDS TO BREACH',
    shakeTimer: 0,
    shakeStrength: 0,
    particles: [],
    popups: [],
    shockwaves: [],
    soundMuted: false,
    rng,
  };
}

function addPopup(state, x, y, text, color = PALETTE.brassBright) {
  state.popups.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
  if (state.popups.length > 16) state.popups.shift();
}

function spawnParticles(state, x, y, color, count = 12) {
  for (let i = 0; i < count; i += 1) {
    const angle = state.rng.range(0, Math.PI * 2);
    const speed = state.rng.range(70, 280);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      size: state.rng.range(2.2, 4.8),
      life: state.rng.range(0.28, 0.64),
      maxLife: 0.64,
    });
  }
  if (state.particles.length > 200) state.particles.splice(0, state.particles.length - 200);
}

function pushFeed(state, line) {
  if (!state.eventFeed) state.eventFeed = [];
  state.eventFeed.unshift(line);
  if (state.eventFeed.length > 4) state.eventFeed.length = 4;
}

function spawnExtraLiveBall(state, reason) {
  if (state.balls.length >= 6) return false;
  const nb = createBall(state.nextBallId++, 320 + (state.balls.length % 2 === 0 ? -48 : 48), 184);
  nb.inShooterLane = false;
  nb.vx = (state.balls.length % 2 === 0 ? -170 : 170);
  nb.vy = 150;
  state.balls.push(nb);
  state.multiballActive = true;
  state.jackpotLit = true;
  state.ballSaveTimer = Math.max(state.ballSaveTimer, 10);
  addPopup(state, 320, 224, '+1 BALL ADDED!', PALETTE.emerald);
  pushFeed(state, `${reason} → +1 LIVE BALL!`);
  return true;
}

function advanceMultiplier(state, reason = '') {
  if (state.multIndex < MULTIPLIER_STEPS.length - 1) {
    state.multIndex += 1;
    const mult = MULTIPLIER_STEPS[state.multIndex];
    if (mult > state.maxMultReached) state.maxMultReached = mult;
    if (reason) pushFeed(state, `${reason} → ${mult}X MULT!`);
    return mult;
  }
  return MULTIPLIER_STEPS[state.multIndex];
}

function awardPoints(state, rawPoints, category = 'base') {
  const mult = MULTIPLIER_STEPS[state.multIndex] * (state.wizardTimer > 0 ? 2 : 1);
  const pts = rawPoints * mult;
  state.score += pts;
  state.totalHits = (state.totalHits || 0) + 1;
  if (category === 'ramp') state.rampScore += pts;
  else if (category === 'citadel') state.citadelScore += pts;
  else state.baseScore += pts;
  if (state.score > state.highScore) state.highScore = state.score;
  if (!state.extraBallAwarded && state.score >= SCORES.extraBallThreshold) {
    state.extraBallAwarded = true;
    state.maxBalls += 1;
    addPopup(state, 342, 460, 'EXTRA BALL +1!', PALETTE.emerald);
    setDmd(state, 'EXTRA BALL EARNED!', '8,000,000 PT MILESTONE', 3.0);
    pushFeed(state, 'EXTRA BALL +1 EARNED!');
  }
  return pts;
}

function setDmd(state, primary, secondary, duration = 2.6) {
  state.dmdPrimary = primary;
  state.dmdSecondary = secondary;
  state.dmdTimer = duration;
}

export function resetTableForNewGame(table, state) {
  state.mode = MODE_PLAYING;
  state.score = 0;
  state.baseScore = 0;
  state.citadelScore = 0;
  state.rampScore = 0;
  state.jackpots = 0;
  state.totalHits = 0;
  state.playSeconds = 0;
  state.eventFeed = ['BALL 1 READY · LAUNCH!', 'J·O·Y = 2-BALL + MULT UP', 'RAMPS = COMBO + MULT UP'];
  state.ballNumber = 1;
  state.maxBalls = 4;
  state.extraBallAwarded = false;
  state.wizardTimer = 0;
  state.multIndex = 0;
  state.maxMultReached = 1;
  state.balls = [createBall(1)];
  state.nextBallId = 2;
  state.plungerPower = 0;
  state.magnaCharge = 1;
  state.skillShotActive = true;
  state.skillShotIndex = Math.floor(state.rng.next() * 3);
  state.ballSaveTimer = PHYSICS.ballSaveSeconds;
  state.kickbackLit = true;
  state.lockLit = false;
  state.locksCollected = 0;
  state.multiballActive = false;
  state.multiballTier = 0;
  state.jackpotLit = false;
  state.superJackpotLit = false;
  state.rampCombo = 0;
  state.rampComboTimer = 0;
  state.spinnerRevs = 0;
  state.bumperLevel = 1;
  state.tiltCharge = 0;
  state.tilted = false;
  state.particles = [];
  state.popups = [];
  state.shockwaves = [];
  table.saucer.heldBallId = null;
  table.saucer.cooldown = 0;
  table.magnaFlux.heldBallId = null;
  table.magnaFlux.active = false;
  table.citadel.breached = false;
  for (const sh of table.citadelShields) sh.intact = true;
  for (const r of table.rollovers) r.lit = false;
  for (const d of table.dropTargets) d.down = false;
  for (const st of table.standupTargets) st.lit = false;
  setDmd(state, 'BALL 1 · LAUNCH READY', 'AIM FLASHING A·R·C SKILL SHOT', 3.0);
  state.missionText = 'SHATTER 3 CITADEL SHIELDS TO BREACH';
}

export function shiftRolloverLanes(table, direction) {
  const lit = table.rollovers.map((r) => r.lit);
  if (direction < 0) {
    table.rollovers[0].lit = lit[1];
    table.rollovers[1].lit = lit[2];
    table.rollovers[2].lit = lit[0];
  } else {
    table.rollovers[0].lit = lit[2];
    table.rollovers[1].lit = lit[0];
    table.rollovers[2].lit = lit[1];
  }
}

export function stepGameRules(table, state, input, dt, audio) {
  if (state.mode === MODE_PAUSED || state.mode === MODE_OVER) return;

  if (state.mode === MODE_TITLE) {
    table.saucer.pulse += dt * 4;
    return;
  }

  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  if (state.dmdTimer > 0) state.dmdTimer = Math.max(0, state.dmdTimer - dt);
  if (state.rampComboTimer > 0) {
    state.rampComboTimer = Math.max(0, state.rampComboTimer - dt);
    if (state.rampComboTimer === 0) state.rampCombo = 0;
  }

  const anyInPlayfield = state.balls.some((b) => !b.inShooterLane);
  if (anyInPlayfield && state.ballSaveTimer > 0 && !state.tilted) {
    state.ballSaveTimer = Math.max(0, state.ballSaveTimer - dt);
  }
  if (anyInPlayfield) state.playSeconds = (state.playSeconds || 0) + dt;
  if (state.wizardTimer > 0) {
    state.wizardTimer = Math.max(0, state.wizardTimer - dt);
  }

  if (input.leftLaneShift) shiftRolloverLanes(table, -1);
  if (input.rightLaneShift) shiftRolloverLanes(table, 1);

  const events = [];
  stepPhysics(table, state, input, dt, events, state.rng);

  for (const ev of events) {
    switch (ev.type) {
      case 'launch':
        audio.play('launch');
        spawnParticles(state, ev.x, ev.y, PALETTE.cyan, 10);
        setDmd(state, 'BALL IN PLAY', 'BREACH CITADEL OR SHOOT RAMPS', 2.4);
        break;

      case 'flipper_hit':
        audio.play('flipper');
        break;

      case 'magna_catch':
        audio.play('magna');
        spawnParticles(state, ev.x, ev.y, PALETTE.cyan, 14);
        state.shockwaves.push({ x: ev.x, y: ev.y, r: 16, maxR: 58, life: 0.32, color: PALETTE.cyan });
        {
          const pts = awardPoints(state, SCORES.magnaCatch);
          addPopup(state, ev.x, ev.y - 26, `MAGNA CATCH +${pts.toLocaleString('en-US')}`, PALETTE.cyan);
          setDmd(state, 'MAGNA-FLUX LOCK!', 'RELEASE TO FIRE CROSS-SHOT', 2.0);
        }
        break;

      case 'magna_release':
        audio.play('ramp');
        spawnParticles(state, ev.x, ev.y, PALETTE.brassBright, 12);
        break;

      case 'citadel_shield': {
        audio.play('shield');
        const pts = awardPoints(state, SCORES.citadelShield, 'citadel');
        spawnParticles(state, ev.x, ev.y, PALETTE.cyan, 16);
        state.shockwaves.push({ x: ev.x, y: ev.y, r: 10, maxR: 48, life: 0.28, color: PALETTE.cyan });
        addPopup(state, ev.x, ev.y + 22, `${ev.shield.label} SHATTERED +${pts.toLocaleString('en-US')}`, PALETTE.cyan);
        if (table.citadelShields.every((s) => !s.intact)) {
          table.citadel.breached = true;
          state.lockLit = true;
          const breachPts = awardPoints(state, SCORES.citadelBreach, 'citadel');
          state.shockwaves.push({ x: table.citadel.x, y: table.citadel.y, r: 22, maxR: 92, life: 0.35, color: PALETTE.amber });
          state.missionText = 'CITADEL BREACHED! SHOOT SOLAR CORE TO LOCK';
          setDmd(state, 'CITADEL BREACHED!!', `CORE EXPOSED · +${breachPts.toLocaleString('en-US')}`, 3.2);
          addPopup(state, table.citadel.x, table.citadel.y - 38, `BREACH +${breachPts.toLocaleString('en-US')}`, PALETTE.amber);
          audio.play('breach');
        }
        break;
      }

      case 'nudge':
        audio.play('nudge');
        if (ev.charge >= PHYSICS.tiltTripThreshold) {
          state.tilted = true;
          setDmd(state, 'TILT !!', 'FLIPPERS LOCKED · BONUS LOST', 4.0);
          addPopup(state, 342, 420, 'TILT!', '#ff3b5c');
          audio.play('tilt');
        } else if (ev.charge >= PHYSICS.tiltWarnThreshold) {
          setDmd(state, 'DANGER · WARNING', 'STEADY THE CABINET', 1.8);
          addPopup(state, 342, 460, 'DANGER!', PALETTE.amber);
        }
        break;

      case 'bumper': {
        audio.play('bumper');
        const pts = awardPoints(state, state.bumperLevel > 1 ? SCORES.bumperUpgraded : SCORES.bumperBase);
        spawnParticles(state, ev.x, ev.y, PALETTE.amber, 13);
        state.shockwaves.push({ x: ev.bumper.x, y: ev.bumper.y, r: ev.bumper.r, maxR: 58, life: 0.3, color: PALETTE.amber });
        addPopup(state, ev.x, ev.y - 16, `+${pts.toLocaleString('en-US')}`, PALETTE.amber);
        break;
      }

      case 'slingshot': {
        audio.play('slingshot');
        const pts = awardPoints(state, SCORES.slingshot);
        spawnParticles(state, ev.x, ev.y, PALETTE.magenta, 9);
        addPopup(state, ev.x, ev.y - 10, `+${pts.toLocaleString('en-US')}`, PALETTE.magenta);
        break;
      }

      case 'rollover': {
        audio.play('rollover');
        if (state.skillShotActive && ev.index === state.skillShotIndex) {
          state.skillShotActive = false;
          const pts = awardPoints(state, SCORES.skillShot);
          addPopup(state, ev.x, ev.y + 34, `SKILL SHOT +${pts.toLocaleString('en-US')}`, PALETTE.cyan);
          setDmd(state, 'SKILL SHOT!', `+${pts.toLocaleString('en-US')} POINTS`, 2.8);
          spawnParticles(state, ev.x, ev.y, PALETTE.cyan, 18);
          audio.play('jackpot');
        } else {
          state.skillShotActive = false;
          const pts = awardPoints(state, SCORES.rollover);
          addPopup(state, ev.x, ev.y + 34, `+${pts.toLocaleString('en-US')}`, PALETTE.cyan);
        }
        ev.rollover.lit = true;
        if (table.rollovers.every((r) => r.lit)) {
          for (const r of table.rollovers) r.lit = false;
          if (state.multIndex < MULTIPLIER_STEPS.length - 1) state.multIndex += 1;
          const mult = MULTIPLIER_STEPS[state.multIndex];
          if (mult > state.maxMultReached) state.maxMultReached = mult;
          const bonusPts = awardPoints(state, SCORES.arcComplete);
          spawnExtraLiveBall(state, 'H·O·H LANES');
          setDmd(state, `${mult}X + ADD-A-BALL!`, `H·O·H COMPLETE +${bonusPts.toLocaleString('en-US')}`, 2.8);
          addPopup(state, 325, 168, `${mult}X +1 BALL!`, PALETTE.brassBright);
          audio.play('multiball');
        }
        break;
      }

      case 'drop_target': {
        audio.play('drop');
        const pts = awardPoints(state, SCORES.dropTarget);
        spawnParticles(state, ev.x, ev.y, PALETTE.magenta, 12);
        addPopup(state, ev.x + 24, ev.y, `${ev.target.letter} +${pts.toLocaleString('en-US')}`, PALETTE.magenta);
        if (table.dropTargets.every((d) => d.down)) {
          for (const d of table.dropTargets) d.down = false;
          state.lockLit = true;
          state.kickbackLit = true;
          state.bumperLevel = Math.min(3, state.bumperLevel + 1);
          advanceMultiplier(state, 'J·O·Y BANK');
          const bankPts = awardPoints(state, SCORES.dropBankComplete);
          if (state.balls.length < 2) {
            state.multiballActive = true;
            state.multiballTier = Math.max(state.multiballTier, 1);
            state.jackpotLit = true;
            state.ballSaveTimer = Math.max(state.ballSaveTimer, 12);
            const bonusBall = createBall(state.nextBallId++, 244, 178);
            bonusBall.inShooterLane = false;
            bonusBall.vx = 180;
            bonusBall.vy = 140;
            state.balls.push(bonusBall);
            setDmd(state, '2-BALL SLEIGH RUSH!', `J·O·Y COMPLETE +${bankPts.toLocaleString('en-US')}`, 3.2);
            state.missionText = '2-BALL SLEIGH RUSH · SHOOT RAMPS!';
            addPopup(state, 168, 360, '2-BALL MULTIBALL!', PALETTE.brassBright);
            audio.play('multiball');
          } else {
            state.missionText = 'VAULT LOCK LIT! SHOOT STAR VAULT';
            setDmd(state, 'VAULT LOCK LIT!', `J·O·Y COMPLETE +${bankPts.toLocaleString('en-US')}`, 3.0);
            addPopup(state, 126, 360, 'LOCK LIT!', PALETTE.brassBright);
            audio.play('powerup');
          }
        }
        break;
      }

      case 'standup_target': {
        audio.play('standup');
        const pts = awardPoints(state, SCORES.standupTarget);
        spawnParticles(state, ev.x, ev.y, PALETTE.emerald, 10);
        addPopup(state, ev.x - 26, ev.y, `${ev.target.letter} +${pts.toLocaleString('en-US')}`, PALETTE.emerald);
        if (table.standupTargets.every((st) => st.lit)) {
          for (const st of table.standupTargets) st.lit = false;
          state.kickbackLit = true;
          advanceMultiplier(state, 'N·O BANK');
          const compPts = awardPoints(state, SCORES.standupComplete);
          if (state.multiballActive) spawnExtraLiveBall(state, 'N·O STANDUPS');
          setDmd(state, 'LEFT KICKBACK ARMED!', `N·O COMPLETE +${compPts.toLocaleString('en-US')}`, 2.5);
          addPopup(state, 560, 340, 'KICKBACK + MULT!', PALETTE.emerald);
          audio.play('powerup');
        }
        break;
      }

      case 'spinner': {
        state.spinnerRevs += ev.revs;
        const pts = awardPoints(state, SCORES.spinnerPerRev * ev.revs);
        audio.play('spinner');
        if (state.spinnerRevs > 0 && state.spinnerRevs % 12 === 0) {
          spawnExtraLiveBall(state, '12X SPINNER');
        } else if (state.spinnerRevs % 5 === 0) {
          addPopup(state, ev.x, ev.y + 38, `SPIN +${pts.toLocaleString('en-US')}`, PALETTE.cyan);
        }
        break;
      }

      case 'ramp_enter': {
        state.skillShotActive = false;
        state.rampCombo += 1;
        state.rampComboTimer = 8.5;
        if (state.rampCombo >= 2) advanceMultiplier(state, `${state.rampCombo}X RAMP`);
        audio.play('ramp');
        spawnParticles(state, ev.x, ev.y, ev.ramp.color, 18);
        if (state.multiballActive && state.jackpotLit) {
          state.jackpots += 1;
          const jPts = awardPoints(state, SCORES.jackpot, 'ramp');
          state.superJackpotLit = true;
          if (state.jackpots >= 2 && state.wizardTimer <= 0) {
            state.wizardTimer = 25;
            state.multiballTier = 3;
            state.ballSaveTimer = Math.max(state.ballSaveTimer, 25);
            awardPoints(state, SCORES.wizardBonus, 'citadel');
            while (state.balls.length < 5) {
              const bx = 220 + state.balls.length * 64;
              const nb = createBall(state.nextBallId++, bx, 178);
              nb.inShooterLane = false;
              nb.vx = (state.balls.length % 2 === 0 ? 1 : -1) * 190;
              nb.vy = 140;
              state.balls.push(nb);
            }
            setDmd(state, '5-BALL BLIZZARD 2X!', '25S INFINITE BALL SAVE', 4.0);
            state.missionText = '5-BALL BLIZZARD WIZARD: ALL SCORES 2X!';
            audio.play('multiball');
          } else {
            setDmd(state, 'HOLIDAY JACKPOT!', `+${jPts.toLocaleString('en-US')} · SUPER LIT`, 3.2);
            state.missionText = 'SHOOT STAR VAULT FOR SUPER JACKPOT!';
          }
          addPopup(state, ev.x, ev.y - 16, `JACKPOT +${jPts.toLocaleString('en-US')}`, PALETTE.brassBright);
          audio.play('jackpot');
        } else {
          const pts = awardPoints(state, SCORES.rampBase * state.rampCombo, 'ramp');
          const comboText = state.rampCombo > 1 ? `${state.rampCombo}X RAMP COMBO!` : ev.ramp.name;
          setDmd(state, comboText, `+${pts.toLocaleString('en-US')} POINTS`, 2.5);
          addPopup(state, ev.x, ev.y - 14, `${comboText} +${pts.toLocaleString('en-US')}`, ev.ramp.color);
        }
        break;
      }

      case 'saucer_hit': {
        state.skillShotActive = false;
        audio.play('saucer');
        spawnParticles(state, ev.x, ev.y, PALETTE.brassBright, 18);
        state.shockwaves.push({ x: ev.x, y: ev.y, r: 16, maxR: 70, life: 0.35, color: PALETTE.brassBright });
        if (state.multiballActive && state.superJackpotLit) {
          state.jackpots += 1;
          state.superJackpotLit = false;
          const sjPts = awardPoints(state, SCORES.superJackpot, 'citadel');
          setDmd(state, 'SUPER JACKPOT!!', `+${sjPts.toLocaleString('en-US')} SOLAR COLLAPSE`, 3.6);
          addPopup(state, ev.x, ev.y - 26, `SUPER JACKPOT +${sjPts.toLocaleString('en-US')}`, PALETTE.brassBright);
          audio.play('jackpot');
        } else if ((state.lockLit || table.citadel.breached) && !state.multiballActive) {
          state.locksCollected += 1;
          state.lockLit = false;
          if (state.locksCollected >= 3) {
            state.locksCollected = 0;
            state.multiballActive = true;
            state.multiballTier = Math.max(state.multiballTier, 2);
            state.jackpotLit = true;
            state.ballSaveTimer = Math.max(state.ballSaveTimer, 15);
            const mbPts = awardPoints(state, SCORES.multiballStart, 'citadel');
            while (state.balls.length < 3) {
              const idx = state.balls.length;
              const nb = createBall(state.nextBallId++, idx === 1 ? 256 : 416, 174);
              nb.inShooterLane = false;
              nb.vx = idx === 1 ? -210 : 225;
              nb.vy = 135;
              state.balls.push(nb);
            }
            setDmd(state, '3-BALL GIFT VAULT!', `JACKPOT LIT · +${mbPts.toLocaleString('en-US')}`, 4.0);
            state.missionText = '3-BALL MULTIBALL: SHOOT RAMPS FOR 5-BALL!';
            addPopup(state, 320, 210, '3-BALL GIFT VAULT!', PALETTE.brassBright);
            audio.play('multiball');
          } else {
            const lPts = awardPoints(state, SCORES.lockAward, 'citadel');
            for (const sh of table.citadelShields) sh.intact = true;
            table.citadel.breached = false;
            setDmd(state, `SOLAR LOCK ${state.locksCollected}/3!`, `BREACH AGAIN OR HIT F·O·R · +${lPts.toLocaleString('en-US')}`, 3.0);
            state.missionText = `LOCK ${state.locksCollected}/3 · SHATTER SHIELDS FOR NEXT`;
            addPopup(state, ev.x, ev.y - 24, `LOCK ${state.locksCollected}/3!`, PALETTE.brassBright);
            audio.play('powerup');
          }
        } else {
          const pts = awardPoints(state, SCORES.saucerBase, 'citadel');
          addPopup(state, ev.x, ev.y - 20, `CITADEL +${pts.toLocaleString('en-US')}`, PALETTE.amber);
        }
        break;
      }

      case 'kickback': {
        audio.play('powerup');
        const pts = awardPoints(state, SCORES.kickbackSave);
        spawnParticles(state, ev.x, ev.y, PALETTE.emerald, 14);
        addPopup(state, ev.x + 48, ev.y - 24, `KICKBACK SAVE! +${pts.toLocaleString('en-US')}`, PALETTE.emerald);
        setDmd(state, 'KICKBACK SAVE!', 'HIT G·E TARGETS TO RE-ARM', 2.4);
        break;
      }

      case 'drain': {
        if (state.balls.length > 0) {
          if (state.balls.length === 1 && state.multiballActive) {
            state.multiballActive = false;
            state.jackpotLit = false;
            state.superJackpotLit = false;
            state.missionText = 'SHATTER 3 CITADEL SHIELDS TO BREACH';
            setDmd(state, 'MULTIBALL ENDED', 'SINGLE BALL PLAY CONTINUES', 2.4);
          }
          break;
        }
        if (state.ballSaveTimer > 0 && !state.tilted) {
          state.ballSaveTimer = 0;
          const saved = createBall(state.nextBallId++, 686, 782);
          saved.vy = -1090;
          saved.vx = state.rng.range(-10, 10);
          state.balls.push(saved);
          setDmd(state, 'BALL SAVED!', 'AUTO-LAUNCHING BACK INTO ORBIT', 2.8);
          addPopup(state, 342, 720, 'BALL SAVED!', PALETTE.cyan);
          audio.play('powerup');
          break;
        }
        audio.play('drain');
        if (state.ballNumber < state.maxBalls) {
          state.ballNumber += 1;
          state.tilted = false;
          state.tiltCharge = 0;
          state.magnaCharge = 1;
          state.multiballActive = false;
          state.jackpotLit = false;
          state.superJackpotLit = false;
          state.rampCombo = 0;
          state.rampComboTimer = 0;
          state.skillShotActive = true;
          state.skillShotIndex = Math.floor(state.rng.next() * 3);
          state.ballSaveTimer = PHYSICS.ballSaveSeconds;
          state.kickbackLit = true;
          for (const r of table.rollovers) r.lit = false;
          state.balls.push(createBall(state.nextBallId++));
          setDmd(state, `BALL ${state.ballNumber} · READY`, 'AIM FLASHING A·R·C SKILL SHOT', 3.0);
        } else {
          state.mode = MODE_OVER;
          setDmd(state, 'GAME OVER', `FINAL SCORE ${state.score.toLocaleString('en-US')}`, 10);
        }
        break;
      }

      default:
        break;
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.shockwaves.length - 1; i >= 0; i -= 1) {
    const sw = state.shockwaves[i];
    sw.life -= dt;
    if (sw.life <= 0) state.shockwaves.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i -= 1) {
    const pop = state.popups[i];
    pop.y -= 28 * dt;
    pop.life -= dt;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }
}

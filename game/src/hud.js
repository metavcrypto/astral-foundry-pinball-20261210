// Cabinet DOM HUD controller: syncs score, Citadel shield lamps, Magna-Flux charge, DMD, and overlays.
import { MODE_OVER, MODE_PAUSED, MODE_TITLE, MULTIPLIER_STEPS, PHYSICS } from './config.js';

function fmt(num) {
  return Math.floor(num).toLocaleString('en-US');
}

export function createHudController(doc, handlers) {
  const el = {
    score: doc.getElementById('score-value'),
    highScore: doc.getElementById('high-score-value'),
    dmdPrimary: doc.getElementById('dmd-primary'),
    dmdSecondary: doc.getElementById('dmd-secondary'),
    mission: doc.getElementById('mission-banner'),
    ballNum: doc.getElementById('ball-number'),
    ballPips: [
      doc.getElementById('ball-pip-1'),
      doc.getElementById('ball-pip-2'),
      doc.getElementById('ball-pip-3'),
    ],
    shields: [
      doc.getElementById('lamp-shield-0'),
      doc.getElementById('lamp-shield-1'),
      doc.getElementById('lamp-shield-2'),
    ],
    lanes: [
      doc.getElementById('lamp-lane-0'),
      doc.getElementById('lamp-lane-1'),
      doc.getElementById('lamp-lane-2'),
    ],
    mults: MULTIPLIER_STEPS.map((m) => doc.getElementById(`mult-${m}`)),
    drops: [
      doc.getElementById('lamp-drop-0'),
      doc.getElementById('lamp-drop-1'),
      doc.getElementById('lamp-drop-2'),
    ],
    stands: [
      doc.getElementById('lamp-stand-0'),
      doc.getElementById('lamp-stand-1'),
    ],
    locks: [
      doc.getElementById('lock-orb-0'),
      doc.getElementById('lock-orb-1'),
      doc.getElementById('lock-orb-2'),
    ],
    statCombo: doc.getElementById('stat-combo'),
    statSpinner: doc.getElementById('stat-spinner'),
    statJackpots: doc.getElementById('stat-jackpots'),
    statBallsLive: doc.getElementById('stat-balls-live'),
    badgeBallSave: doc.getElementById('badge-ball-save'),
    badgeKickback: doc.getElementById('badge-kickback'),
    tiltFill: doc.getElementById('tilt-bar-fill'),
    tiltLabel: doc.getElementById('tilt-label'),
    magnaFill: doc.getElementById('magna-fill'),
    magnaPct: doc.getElementById('magna-pct'),
    plungerFill: doc.getElementById('plunger-fill'),
    plungerPct: doc.getElementById('plunger-pct'),
    titleOverlay: doc.getElementById('title-overlay'),
    pauseOverlay: doc.getElementById('pause-overlay'),
    summaryOverlay: doc.getElementById('summary-overlay'),
    sumFinal: doc.getElementById('summary-final-score'),
    sumBase: doc.getElementById('sum-base'),
    sumCitadel: doc.getElementById('sum-citadel'),
    sumRamps: doc.getElementById('sum-ramps'),
    sumJackpots: doc.getElementById('sum-jackpots'),
    sumMult: doc.getElementById('sum-mult'),
    sumHigh: doc.getElementById('sum-high'),
    btnSound: doc.getElementById('btn-sound'),
    btnLaunch: doc.getElementById('btn-launch'),
    btnMagna: doc.getElementById('btn-magna'),
  };

  doc.getElementById('btn-play-start').addEventListener('click', handlers.onStart);
  doc.getElementById('btn-resume').addEventListener('click', handlers.onTogglePause);
  doc.getElementById('btn-restart-pause').addEventListener('click', handlers.onRestart);
  doc.getElementById('btn-play-again').addEventListener('click', handlers.onRestart);
  doc.getElementById('btn-new-game').addEventListener('click', handlers.onRestart);
  doc.getElementById('btn-pause').addEventListener('click', handlers.onTogglePause);
  el.btnSound.addEventListener('click', handlers.onToggleSound);

  el.btnLaunch.addEventListener('pointerdown', () => handlers.onPlungerPress(true));
  el.btnMagna.addEventListener('pointerdown', () => handlers.onMagnaPress(true));
  doc.addEventListener('pointerup', () => {
    handlers.onPlungerPress(false);
    handlers.onMagnaPress(false);
  });

  return {
    sync(table, state) {
      el.score.textContent = fmt(state.score).padStart(7, '0');
      el.highScore.textContent = fmt(state.highScore);
      el.dmdPrimary.textContent = state.dmdPrimary;
      el.dmdSecondary.textContent = state.dmdSecondary;
      el.mission.textContent = state.missionText;
      el.ballNum.textContent = `${state.ballNumber} / ${state.maxBalls}`;

      for (let i = 0; i < 3; i += 1) {
        el.ballPips[i].classList.toggle('active', i >= state.ballNumber - 1);
        el.lanes[i].classList.toggle('lit', table.rollovers[i].lit);
        el.drops[i].classList.toggle('lit', table.dropTargets[i].down);
        el.locks[i].classList.toggle('lit', i < state.locksCollected || state.multiballActive);
        el.shields[i].className = `lamp-dot ${table.citadelShields[i].intact ? 'lit-shield' : 'broken'}`;
      }
      for (let i = 0; i < 2; i += 1) {
        el.stands[i].classList.toggle('lit', table.standupTargets[i].lit);
      }
      for (let i = 0; i < el.mults.length; i += 1) {
        el.mults[i].classList.toggle('active', i === state.multIndex);
      }

      el.statCombo.textContent = `${state.rampCombo}X`;
      el.statSpinner.textContent = String(state.spinnerRevs);
      el.statJackpots.textContent = String(state.jackpots);
      el.statBallsLive.textContent = String(state.balls.length);

      const saveOn = state.ballSaveTimer > 0 && !state.tilted && state.mode !== MODE_OVER;
      el.badgeBallSave.className = `status-badge ${saveOn ? 'lit-cyan' : ''}`;
      el.badgeBallSave.textContent = saveOn ? `BALL SAVE ${Math.ceil(state.ballSaveTimer)}S` : 'BALL SAVE OFF';

      el.badgeKickback.className = `status-badge ${state.kickbackLit ? 'lit-gold' : ''}`;
      el.badgeKickback.textContent = state.kickbackLit ? 'KICKBACK ON' : 'KICKBACK OFF';

      const tiltPct = Math.min(100, Math.round((state.tiltCharge / PHYSICS.tiltTripThreshold) * 100));
      el.tiltFill.style.width = `${tiltPct}%`;
      el.tiltLabel.textContent = state.tilted ? 'TILTED' : tiltPct >= 45 ? 'DANGER' : 'STEADY';

      const mPct = Math.round(state.magnaCharge * 100);
      el.magnaFill.style.width = `${mPct}%`;
      el.magnaPct.textContent = `${mPct}%`;

      const pPct = Math.round(state.plungerPower * 100);
      el.plungerFill.style.width = `${pPct}%`;
      el.plungerPct.textContent = `${pPct}%`;

      el.btnSound.textContent = state.soundMuted ? 'SND: OFF' : 'SND: ON';

      el.titleOverlay.classList.toggle('hidden', state.mode !== MODE_TITLE);
      el.pauseOverlay.classList.toggle('hidden', state.mode !== MODE_PAUSED);
      el.summaryOverlay.classList.toggle('hidden', state.mode !== MODE_OVER);

      if (state.mode === MODE_OVER) {
        el.sumFinal.textContent = fmt(state.score);
        el.sumBase.textContent = fmt(state.baseScore);
        el.sumCitadel.textContent = fmt(state.citadelScore);
        el.sumRamps.textContent = fmt(state.rampScore);
        el.sumJackpots.textContent = String(state.jackpots);
        el.sumMult.textContent = `${state.maxMultReached}X`;
        el.sumHigh.textContent = fmt(state.highScore);
      }
    },
  };
}

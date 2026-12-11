// High-density cabinet DOM HUD controller synced to targets, locks, Wizard mode, Extra Ball, and Tilt.
import { MODE_OVER, MODE_PAUSED, MODE_TITLE, MULTIPLIER_STEPS, PHYSICS, SCORES } from './config.js';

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
      doc.getElementById('ball-pip-4'),
    ],
    shields: [
      doc.getElementById('lamp-shield-0'),
      doc.getElementById('lamp-shield-1'),
      doc.getElementById('lamp-shield-2'),
    ],
    drops: [
      doc.getElementById('lamp-drop-0'),
      doc.getElementById('lamp-drop-1'),
      doc.getElementById('lamp-drop-2'),
    ],
    stands: [
      doc.getElementById('lamp-stand-0'),
      doc.getElementById('lamp-stand-1'),
    ],
    lanes: [
      doc.getElementById('lamp-lane-0'),
      doc.getElementById('lamp-lane-1'),
      doc.getElementById('lamp-lane-2'),
    ],
    mults: MULTIPLIER_STEPS.map((m) => doc.getElementById(`mult-${m}`)),
    locks: [
      doc.getElementById('lock-orb-0'),
      doc.getElementById('lock-orb-1'),
      doc.getElementById('lock-orb-2'),
    ],
    mbTier2: doc.getElementById('mb-tier-2'),
    mbTier3: doc.getElementById('mb-tier-3'),
    mbTier5: doc.getElementById('mb-tier-5'),
    statCombo: doc.getElementById('stat-combo'),
    statSpinner: doc.getElementById('stat-spinner'),
    statJackpots: doc.getElementById('stat-jackpots'),
    statBallsLive: doc.getElementById('stat-balls-live'),
    statHits: doc.getElementById('stat-hits'),
    statBumpLv: doc.getElementById('stat-bumplv'),
    eventFeed: doc.getElementById('event-feed'),
    ebFill: doc.getElementById('eb-fill'),
    ebLabel: doc.getElementById('eb-label'),
    liveBase: doc.getElementById('live-base'),
    liveCitadel: doc.getElementById('live-citadel'),
    liveRamps: doc.getElementById('live-ramps'),
    liveJpVal: doc.getElementById('live-jp-val'),
    liveSjpVal: doc.getElementById('live-sjp-val'),
    liveWizard: doc.getElementById('live-wizard'),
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
      el.ballNum.textContent = `BALL ${state.ballNumber} / ${state.maxBalls}`;

      for (let i = 0; i < el.ballPips.length; i += 1) {
        if (el.ballPips[i]) {
          el.ballPips[i].classList.toggle('active', i >= state.ballNumber - 1 && i < state.maxBalls);
        }
      }
      for (let i = 0; i < 3; i += 1) {
        el.locks[i].classList.toggle('lit', i < state.locksCollected || state.multiballActive);
        el.shields[i].className = `lamp-dot ${table.citadelShields[i].intact ? 'lit-shield' : 'broken'}`;
        el.drops[i].classList.toggle('lit', table.dropTargets[i].down);
        el.lanes[i].classList.toggle('lit-cyan', table.rollovers[i].lit);
      }
      for (let i = 0; i < 2; i += 1) {
        el.stands[i].classList.toggle('lit-emerald', table.standupTargets[i].lit);
      }
      for (let i = 0; i < el.mults.length; i += 1) {
        if (el.mults[i]) el.mults[i].classList.toggle('active', i === state.multIndex);
      }

      if (el.mbTier2) el.mbTier2.classList.toggle('active', state.balls.length >= 2 || state.multiballTier >= 1);
      if (el.mbTier3) el.mbTier3.classList.toggle('active', state.balls.length >= 3 || state.multiballTier >= 2);
      if (el.mbTier5) el.mbTier5.classList.toggle('active-gold', state.balls.length >= 5 || state.wizardTimer > 0);

      el.statCombo.textContent = `${state.rampCombo}X`;
      el.statSpinner.textContent = String(state.spinnerRevs);
      el.statJackpots.textContent = String(state.jackpots);
      el.statBallsLive.textContent = String(state.balls.length);
      if (el.statHits) el.statHits.textContent = String(state.totalHits || 0);
      if (el.statBumpLv) el.statBumpLv.textContent = `LV.${state.bumperLevel || 1}`;

      if (el.eventFeed && state.eventFeed) {
        el.eventFeed.innerHTML = state.eventFeed.slice(0, 3).map((l) => `<div class="feed-line">${l}</div>`).join('');
      }

      const ebPct = Math.min(100, Math.round((state.score / SCORES.extraBallThreshold) * 100));
      el.ebFill.style.width = `${ebPct}%`;
      el.ebLabel.textContent = state.extraBallAwarded || ebPct >= 100 ? 'EARNED +1!' : `${ebPct}%`;

      const multNow = MULTIPLIER_STEPS[state.multIndex] * (state.wizardTimer > 0 ? 2 : 1);
      el.liveBase.textContent = fmt(state.baseScore);
      el.liveCitadel.textContent = fmt(state.citadelScore);
      el.liveRamps.textContent = fmt(state.rampScore);
      if (el.liveJpVal) el.liveJpVal.textContent = fmt(SCORES.jackpot * multNow);
      if (el.liveSjpVal) el.liveSjpVal.textContent = fmt(SCORES.superJackpot * multNow);
      if (state.wizardTimer > 0) {
        el.liveWizard.textContent = `2X ACTIVE (${Math.ceil(state.wizardTimer)}S)`;
        el.liveWizard.className = 'wiz-on';
      } else {
        el.liveWizard.textContent = `${Math.min(2, state.jackpots)}/2 JACKPOTS`;
        el.liveWizard.className = 'wiz-off';
      }

      const saveOn = state.ballSaveTimer > 0 && !state.tilted && state.mode !== MODE_OVER;
      el.badgeBallSave.className = `status-badge ${saveOn ? 'lit-cyan' : ''}`;
      el.badgeBallSave.textContent = saveOn ? `SAVE ${Math.ceil(state.ballSaveTimer)}S` : 'SAVE OFF';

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
        el.sumHigh.textContent = fmt(state.highScore);
      }
    },
  };
}

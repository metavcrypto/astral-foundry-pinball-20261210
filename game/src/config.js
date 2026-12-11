// Widebody table dimensions (720x840), Elwin-style physics tuning, Magna-Flux coil, and Citadel scoring.
export const TABLE = {
  width: 720,
  height: 840,
  playfieldRight: 660,
  plungerX: 686,
  ballRadius: 12.5,
  drainY: 826,
};

export const PHYSICS = {
  dt: 1 / 60,
  substeps: 10,
  gravity: 460,
  maxSpeed: 1420,
  airDrag: 0.026,
  wallRestitution: 0.56,
  ballRestitution: 0.86,
  bumperImpulse: 530,
  slingImpulse: 600,
  saucerEjectSpeed: 580,
  plungerMaxSpeed: 1320,
  plungerMinSpeed: 780,
  flipperSpeedUp: 31,
  flipperSpeedDown: 18,
  flipperRestitution: 0.48,
  nudgeImpulseX: 185,
  nudgeImpulseY: -105,
  tiltDecayPerSec: 0.36,
  tiltWarnThreshold: 1.15,
  tiltTripThreshold: 2.6,
  rampEntryMinSpeed: 260,
  ballSaveSeconds: 18,
  magnaDrainPerSec: 0.30,
  magnaRechargePerSec: 0.26,
  magnaPullStrength: 1850,
  magnaReleaseSpeed: 680,
};

export const SCORES = {
  bumperBase: 25000,
  bumperUpgraded: 50000,
  slingshot: 15000,
  rollover: 35000,
  arcComplete: 250000,
  skillShot: 500000,
  dropTarget: 50000,
  dropBankComplete: 350000,
  standupTarget: 40000,
  standupComplete: 250000,
  spinnerPerRev: 12000,
  citadelShield: 150000,
  citadelBreach: 750000,
  saucerBase: 120000,
  lockAward: 500000,
  multiballStart: 1200000,
  rampBase: 250000,
  jackpot: 1000000,
  superJackpot: 5000000,
  wizardBonus: 10000000,
  extraBallThreshold: 8000000,
  kickbackSave: 100000,
  magnaCatch: 120000,
};

export const MULTIPLIER_STEPS = [1, 2, 4, 8, 16, 32];

export const PALETTE = {
  bgDeep: '#0a261c',
  bgMid: '#134633',
  brassBright: '#ffd978',
  brassMid: '#d49b38',
  brassDark: '#6e4712',
  cyan: '#7ef2ff',
  magenta: '#ff4769',
  amber: '#ffb838',
  emerald: '#4ef59a',
  ivory: '#fff8ec',
  rubberRed: '#e0243f',
  hollyRed: '#c41e3a',
  pineGreen: '#134a35',
};

export const MODE_TITLE = 'title';
export const MODE_PLAYING = 'playing';
export const MODE_PAUSED = 'paused';
export const MODE_OVER = 'over';

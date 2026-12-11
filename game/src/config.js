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
  gravity: 470,
  maxSpeed: 1180,
  airDrag: 0.032,
  wallRestitution: 0.52,
  ballRestitution: 0.84,
  bumperImpulse: 445,
  slingImpulse: 515,
  saucerEjectSpeed: 520,
  plungerMaxSpeed: 1180,
  plungerMinSpeed: 740,
  flipperSpeedUp: 26,
  flipperSpeedDown: 17,
  flipperRestitution: 0.40,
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
  bumperBase: 1500,
  bumperUpgraded: 3000,
  slingshot: 750,
  rollover: 2000,
  arcComplete: 12000,
  skillShot: 20000,
  dropTarget: 3000,
  dropBankComplete: 15000,
  standupTarget: 2200,
  standupComplete: 10000,
  spinnerPerRev: 550,
  citadelShield: 6500,
  citadelBreach: 30000,
  saucerBase: 5000,
  lockAward: 20000,
  multiballStart: 40000,
  rampBase: 10000,
  jackpot: 35000,
  superJackpot: 100000,
  wizardBonus: 150000,
  extraBallThreshold: 500000,
  kickbackSave: 4500,
  magnaCatch: 4000,
};

export const MULTIPLIER_STEPS = [1, 2, 4, 6, 8];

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

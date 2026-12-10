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
  gravity: 590,
  maxSpeed: 1380,
  airDrag: 0.036,
  wallRestitution: 0.54,
  ballRestitution: 0.86,
  bumperImpulse: 495,
  slingImpulse: 585,
  saucerEjectSpeed: 560,
  plungerMaxSpeed: 1290,
  plungerMinSpeed: 790,
  flipperSpeedUp: 25,
  flipperSpeedDown: 17,
  flipperRestitution: 0.42,
  nudgeImpulseX: 175,
  nudgeImpulseY: -98,
  tiltDecayPerSec: 0.32,
  tiltWarnThreshold: 1.0,
  tiltTripThreshold: 2.35,
  rampEntryMinSpeed: 300,
  ballSaveSeconds: 12,
  magnaDrainPerSec: 0.42,
  magnaRechargePerSec: 0.19,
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
  kickbackSave: 4500,
  magnaCatch: 4000,
};

export const MULTIPLIER_STEPS = [1, 2, 4, 6, 8];

export const PALETTE = {
  bgDeep: '#060a18',
  bgMid: '#0f1938',
  brassBright: '#f6cf6c',
  brassMid: '#c49234',
  brassDark: '#6b4914',
  cyan: '#3df5e6',
  magenta: '#ff4fa3',
  amber: '#ffb638',
  emerald: '#47f59c',
  ivory: '#faf3e3',
  rubberRed: '#e63b52',
};

export const MODE_TITLE = 'title';
export const MODE_PLAYING = 'playing';
export const MODE_PAUSED = 'paused';
export const MODE_OVER = 'over';

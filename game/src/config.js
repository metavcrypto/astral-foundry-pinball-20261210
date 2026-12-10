// Global table dimensions, physics constants, scoring rules, and palette tokens.
export const TABLE = {
  width: 560,
  height: 840,
  playfieldRight: 504,
  plungerX: 527,
  ballRadius: 11.5,
  drainY: 826,
};

export const PHYSICS = {
  dt: 1 / 60,
  substeps: 10,
  gravity: 590,
  maxSpeed: 1320,
  airDrag: 0.04,
  wallRestitution: 0.52,
  ballRestitution: 0.84,
  bumperImpulse: 470,
  slingImpulse: 560,
  saucerEjectSpeed: 540,
  plungerMaxSpeed: 1240,
  plungerMinSpeed: 760,
  flipperSpeedUp: 24,
  flipperSpeedDown: 16,
  flipperRestitution: 0.42,
  nudgeImpulseX: 165,
  nudgeImpulseY: -95,
  tiltDecayPerSec: 0.32,
  tiltWarnThreshold: 1.0,
  tiltTripThreshold: 2.35,
  rampEntryMinSpeed: 310,
  ballSaveSeconds: 12,
};

export const SCORES = {
  bumperBase: 1200,
  bumperUpgraded: 2500,
  slingshot: 650,
  rollover: 1500,
  arcComplete: 10000,
  skillShot: 15000,
  dropTarget: 2500,
  dropBankComplete: 12000,
  standupTarget: 1800,
  standupComplete: 8000,
  spinnerPerRev: 450,
  saucerBase: 4000,
  lockAward: 15000,
  multiballStart: 25000,
  rampBase: 8000,
  jackpot: 25000,
  superJackpot: 75000,
  kickbackSave: 3500,
};

export const MULTIPLIER_STEPS = [1, 2, 4, 6, 8];

export const PALETTE = {
  bgDeep: '#070b1a',
  bgMid: '#0e1735',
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

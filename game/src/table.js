// Widebody Elwin-inspired fan playfield: destructible Solar Citadel bash toy, upper-left whip flipper, Magna-Flux coil, twin ramps.
import { TABLE } from './config.js';

function sampleArc(cx, cy, rx, ry, startAngle, endAngle, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = startAngle + (endAngle - startAngle) * t;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

function polylineToSegments(pts, kind = 'wall', restitution = 0.54) {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    segs.push({
      ax: pts[i].x,
      ay: pts[i].y,
      bx: pts[i + 1].x,
      by: pts[i + 1].y,
      kind,
      restitution,
    });
  }
  return segs;
}

export function buildTableLayout() {
  const walls = [];

  // Widebody dome arch spanning x=24..706 around the top orbit.
  const domePts = sampleArc(365, 250, 341, 224, Math.PI, Math.PI * 2, 42);
  walls.push(...polylineToSegments(domePts, 'wall', 0.56));

  // Left outer cabinet wall and lower funnel apron into the central drain.
  walls.push(...polylineToSegments([
    { x: 24, y: 250 },
    { x: 24, y: 690 },
    { x: 230, y: 794 },
    { x: 230, y: 842 },
  ], 'wall', 0.52));

  // Right plunger outer wall and bottom spring stopper.
  walls.push(...polylineToSegments([
    { x: 706, y: 250 },
    { x: 706, y: 808 },
    { x: 660, y: 808 },
  ], 'wall', 0.45));

  // Divider wall separating widebody playfield (x<=660) from right shooter lane (x=660..706).
  walls.push(...polylineToSegments([
    { x: 660, y: 212 },
    { x: 660, y: 690 },
    { x: 454, y: 794 },
    { x: 454, y: 842 },
  ], 'wall', 0.52));

  // Top one-way gate at shooter exit prevents balls bouncing back into plunger lane.
  const oneWayGate = {
    ax: 660,
    ay: 212,
    bx: 684,
    by: 132,
  };

  // Top A-R-C orbit lane dividers (centered over upper arch).
  walls.push(...polylineToSegments([{ x: 286, y: 92 }, { x: 286, y: 146 }], 'post', 0.65));
  walls.push(...polylineToSegments([{ x: 364, y: 92 }, { x: 364, y: 146 }], 'post', 0.65));
  walls.push(...polylineToSegments([{ x: 214, y: 104 }, { x: 222, y: 150 }], 'post', 0.62));
  walls.push(...polylineToSegments([{ x: 438, y: 104 }, { x: 430, y: 150 }], 'post', 0.62));

  // Upper-left orbit deflector: routes fast plunges off the left wall into the upper-left flipper & midfield.
  walls.push(...polylineToSegments([
    { x: 24, y: 248 },
    { x: 76, y: 294 },
    { x: 54, y: 318 },
  ], 'rail', 0.72));

  // Left & Right outlane shoulder deflectors: steer wall-hugging balls into inlanes instead of unfair drains.
  walls.push(...polylineToSegments([
    { x: 24, y: 492 },
    { x: 62, y: 538 },
  ], 'rail', 0.68));
  walls.push(...polylineToSegments([
    { x: 660, y: 492 },
    { x: 622, y: 538 },
  ], 'rail', 0.68));

  // Left & Right Inlane rails feeding smoothly to main flippers.
  walls.push(...polylineToSegments([
    { x: 78, y: 554 },
    { x: 78, y: 662 },
    { x: 224, y: 734 },
  ], 'rail', 0.42));

  walls.push(...polylineToSegments([
    { x: 606, y: 554 },
    { x: 606, y: 662 },
    { x: 460, y: 734 },
  ], 'rail', 0.42));

  // Left & Right Slingshots.
  const slingshots = [
    {
      id: 'sling-left',
      pts: [{ x: 130, y: 548 }, { x: 130, y: 642 }, { x: 218, y: 692 }],
      activeEdge: { ax: 130, ay: 548, bx: 218, by: 692 },
      flash: 0,
    },
    {
      id: 'sling-right',
      pts: [{ x: 554, y: 548 }, { x: 554, y: 642 }, { x: 466, y: 692 }],
      activeEdge: { ax: 554, ay: 548, bx: 466, by: 692 },
      flash: 0,
    },
  ];
  for (const s of slingshots) {
    walls.push({ ax: s.pts[0].x, ay: s.pts[0].y, bx: s.pts[1].x, by: s.pts[1].y, kind: 'wall', restitution: 0.55 });
    walls.push({ ax: s.pts[1].x, ay: s.pts[1].y, bx: s.pts[2].x, by: s.pts[2].y, kind: 'wall', restitution: 0.55 });
  }

  // Guide posts protecting slingshots, orbits, upper-left pocket, top plunge drop-in, plus Center Drain Post.
  const posts = [
    { x: 224, y: 734, r: 7 },
    { x: 460, y: 734, r: 7 },
    { x: 78, y: 550, r: 6.5 },
    { x: 606, y: 550, r: 6.5 },
    { x: 130, y: 546, r: 6.5 },
    { x: 554, y: 546, r: 6.5 },
    { x: 174, y: 294, r: 8 },
    { x: 528, y: 318, r: 8 },
    { x: 190, y: 92, r: 7.5 },
    { x: 342, y: 810, r: 7.5, centerPost: true },
  ];

  // Centerpiece Destructible Landmark: Solar Citadel (x=320, y=268) with 3 Shield Plates.
  const citadel = {
    x: 320,
    y: 268,
    r: 36,
    breached: false,
    pulse: 0,
  };

  const citadelShields = [
    { id: 0, label: 'S1', ax: 274, ay: 282, bx: 298, by: 308, intact: true, flash: 0 },
    { id: 1, label: 'S2', ax: 304, ay: 310, bx: 336, by: 310, intact: true, flash: 0 },
    { id: 2, label: 'S3', ax: 342, ay: 308, bx: 366, by: 282, intact: true, flash: 0 },
  ];

  // Solar Core Magnetic Saucer inside the breached Citadel.
  const saucer = {
    x: 320,
    y: 268,
    r: 19,
    holdTimer: 0,
    cooldown: 0,
    heldBallId: null,
    pulse: 0,
  };

  // Three Holiday Ornament Pop Bumpers arranged in the upper-right cluster.
  const bumpers = [
    { id: 0, x: 454, y: 212, r: 24, label: 'HO!', flash: 0, scale: 1 },
    { id: 1, x: 534, y: 226, r: 24, label: 'STAR', flash: 0, scale: 1 },
    { id: 2, x: 492, y: 284, r: 25, label: 'BELL', flash: 0, scale: 1 },
  ];

  // Player-activated Magna-Flux Electromagnet (right-midfield tactical catch).
  const magnaFlux = {
    x: 520,
    y: 416,
    r: 36,
    captureR: 15,
    heldBallId: null,
    active: false,
    flash: 0,
  };

  // Top H-O-H Holiday Rollover Lanes.
  const rollovers = [
    { id: 0, letter: 'H', x: 252, y: 122, r: 15, lit: false, flash: 0 },
    { id: 1, letter: 'O', x: 325, y: 122, r: 15, lit: false, flash: 0 },
    { id: 2, letter: 'H', x: 398, y: 122, r: 15, lit: false, flash: 0 },
  ];

  // Left 3-Bank Drop Targets (J-O-Y).
  const dropTargets = [
    { id: 0, letter: 'J', ax: 56, ay: 326, bx: 68, by: 352, down: false, flash: 0 },
    { id: 1, letter: 'O', ax: 71, ay: 360, bx: 83, by: 386, down: false, flash: 0 },
    { id: 2, letter: 'Y', ax: 86, ay: 394, bx: 98, by: 420, down: false, flash: 0 },
  ];

  // Right 2-Bank Standup Targets (N-O).
  const standupTargets = [
    { id: 0, letter: 'N', ax: 610, ay: 344, bx: 602, by: 374, lit: false, flash: 0 },
    { id: 1, letter: 'O', ax: 596, ay: 384, bx: 588, by: 414, lit: false, flash: 0 },
  ];

  // Right Orbit Spinner (ideal target for Upper-Left Flipper cross-shot!).
  const spinner = {
    ax: 576,
    ay: 244,
    bx: 626,
    by: 244,
    spinVel: 0,
    angle: 0,
  };

  // Two Clean Non-Crossing Outer Wireform Ramps (Sleigh Ramp left, Chimney Express right).
  const ramps = [
    {
      id: 'nebula-arch',
      name: 'SLEIGH RAMP',
      color: '#7ef2ff',
      entry: { x: 152, y: 204, r: 26 },
      exitInlane: { x: 102, y: 582, vx: 0, vy: 200 },
      path: [
        { x: 152, y: 204 },
        { x: 112, y: 128 },
        { x: 176, y: 72 },
        { x: 256, y: 60 },
        { x: 120, y: 92 },
        { x: 52, y: 210 },
        { x: 56, y: 400 },
        { x: 102, y: 526 },
        { x: 102, y: 582 },
      ],
      flash: 0,
    },
    {
      id: 'forge-bridge',
      name: 'CHIMNEY RAMP',
      color: '#ff4769',
      entry: { x: 410, y: 208, r: 26 },
      exitInlane: { x: 582, y: 582, vx: 0, vy: 200 },
      path: [
        { x: 410, y: 208 },
        { x: 448, y: 126 },
        { x: 522, y: 84 },
        { x: 608, y: 146 },
        { x: 636, y: 274 },
        { x: 626, y: 424 },
        { x: 582, y: 526 },
        { x: 582, y: 582 },
      ],
      flash: 0,
    },
  ];

  // Three Forgiving Flippers: Properly gapped from center post (zero pinch!) + Upper-Left Whip Flipper.
  const flippers = [
    {
      id: 'left',
      side: 'left',
      pivotX: 226,
      pivotY: 736,
      length: 98,
      baseR: 10,
      tipR: 6,
      restAngle: 0.44,
      activeAngle: -0.56,
      angle: 0.44,
      prevAngle: 0.44,
      angularVel: 0,
    },
    {
      id: 'right',
      side: 'right',
      pivotX: 458,
      pivotY: 736,
      length: 98,
      baseR: 10,
      tipR: 6,
      restAngle: Math.PI - 0.44,
      activeAngle: Math.PI + 0.56,
      angle: Math.PI - 0.44,
      prevAngle: Math.PI - 0.44,
      angularVel: 0,
    },
    {
      id: 'upper-left',
      side: 'left',
      pivotX: 102,
      pivotY: 454,
      length: 68,
      baseR: 8.5,
      tipR: 5.5,
      restAngle: 0.54,
      activeAngle: -0.46,
      angle: 0.54,
      prevAngle: 0.54,
      angularVel: 0,
    },
  ];

  // Dual Outlane Kickback defenses (Left & Right — no unavoidable side drains!).
  const kickback = {
    x: 50,
    y: 666,
    r: 20,
    flash: 0,
  };
  const rightKickback = {
    x: 634,
    y: 666,
    r: 20,
    flash: 0,
  };

  return {
    width: TABLE.width,
    height: TABLE.height,
    walls,
    oneWayGate,
    posts,
    slingshots,
    citadel,
    citadelShields,
    saucer,
    bumpers,
    magnaFlux,
    rollovers,
    dropTargets,
    standupTargets,
    spinner,
    ramps,
    flippers,
    kickback,
    rightKickback,
  };
}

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

  // Guide posts protecting slingshots, orbits, and upper-left flipper pocket.
  const posts = [
    { x: 224, y: 734, r: 7 },
    { x: 460, y: 734, r: 7 },
    { x: 78, y: 550, r: 6.5 },
    { x: 606, y: 550, r: 6.5 },
    { x: 130, y: 546, r: 6.5 },
    { x: 554, y: 546, r: 6.5 },
    { x: 174, y: 294, r: 8 },
    { x: 528, y: 318, r: 8 },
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

  // Three Starcore Pop Bumpers arranged in the upper-right Elwin cluster.
  const bumpers = [
    { id: 0, x: 454, y: 212, r: 24, label: 'SOL', flash: 0, scale: 1 },
    { id: 1, x: 534, y: 226, r: 24, label: 'NOVA', flash: 0, scale: 1 },
    { id: 2, x: 492, y: 284, r: 25, label: 'CORE', flash: 0, scale: 1 },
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

  // Top A-R-C Rollover Lanes.
  const rollovers = [
    { id: 0, letter: 'A', x: 252, y: 122, r: 15, lit: false, flash: 0 },
    { id: 1, letter: 'R', x: 325, y: 122, r: 15, lit: false, flash: 0 },
    { id: 2, letter: 'C', x: 398, y: 122, r: 15, lit: false, flash: 0 },
  ];

  // Left 3-Bank Drop Targets (F-O-R).
  const dropTargets = [
    { id: 0, letter: 'F', ax: 56, ay: 326, bx: 68, by: 352, down: false, flash: 0 },
    { id: 1, letter: 'O', ax: 71, ay: 360, bx: 83, by: 386, down: false, flash: 0 },
    { id: 2, letter: 'R', ax: 86, ay: 394, bx: 98, by: 420, down: false, flash: 0 },
  ];

  // Right 2-Bank Standup Targets (G-E).
  const standupTargets = [
    { id: 0, letter: 'G', ax: 610, ay: 344, bx: 602, by: 374, lit: false, flash: 0 },
    { id: 1, letter: 'E', ax: 596, ay: 384, bx: 588, by: 414, lit: false, flash: 0 },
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

  // Two Elevated 2.5D Transparent & Wireform Ramps returning cleanly to Left/Right Inlanes.
  const ramps = [
    {
      id: 'nebula-arch',
      name: 'NEBULA RAMP',
      color: '#3df5e6',
      entry: { x: 148, y: 204, r: 24 },
      exitInlane: { x: 102, y: 582, vx: 0, vy: 215 },
      path: [
        { x: 148, y: 204 },
        { x: 112, y: 130 },
        { x: 186, y: 66 },
        { x: 348, y: 58 },
        { x: 492, y: 98 },
        { x: 486, y: 168 },
        { x: 248, y: 392 },
        { x: 102, y: 526 },
        { x: 102, y: 582 },
      ],
      flash: 0,
    },
    {
      id: 'forge-bridge',
      name: 'FORGE BRIDGE',
      color: '#ff4fa3',
      entry: { x: 404, y: 212, r: 24 },
      exitInlane: { x: 582, y: 582, vx: 0, vy: 215 },
      path: [
        { x: 404, y: 212 },
        { x: 432, y: 126 },
        { x: 364, y: 68 },
        { x: 216, y: 74 },
        { x: 140, y: 154 },
        { x: 174, y: 274 },
        { x: 422, y: 406 },
        { x: 582, y: 526 },
        { x: 582, y: 582 },
      ],
      flash: 0,
    },
  ];

  // Three Flippers: Left main, Right main, and Upper-Left Whip Flipper (aims across to Forge Bridge & Spinner!).
  const flippers = [
    {
      id: 'left',
      side: 'left',
      pivotX: 226,
      pivotY: 736,
      length: 92,
      baseR: 10,
      tipR: 6,
      restAngle: 0.48,
      activeAngle: -0.56,
      angle: 0.48,
      prevAngle: 0.48,
      angularVel: 0,
    },
    {
      id: 'right',
      side: 'right',
      pivotX: 458,
      pivotY: 736,
      length: 92,
      baseR: 10,
      tipR: 6,
      restAngle: Math.PI - 0.48,
      activeAngle: Math.PI + 0.56,
      angle: Math.PI - 0.48,
      prevAngle: Math.PI - 0.48,
      angularVel: 0,
    },
    {
      id: 'upper-left',
      side: 'left',
      pivotX: 102,
      pivotY: 454,
      length: 64,
      baseR: 8,
      tipR: 5,
      restAngle: 0.56,
      activeAngle: -0.46,
      angle: 0.56,
      prevAngle: 0.56,
      angularVel: 0,
    },
  ];

  // Left Outlane Kickback defense.
  const kickback = {
    x: 50,
    y: 666,
    r: 17,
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
  };
}

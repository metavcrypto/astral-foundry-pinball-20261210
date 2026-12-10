// Astral Foundry playfield geometry: walls, arch, flippers, bumpers, ramps, targets, and lanes.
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

function polylineToSegments(pts, kind = 'wall', restitution = 0.52) {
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

  // Outer dome arch connecting left wall (x=22, y=248) around top to outer plunger wall (x=548, y=248).
  const domePts = sampleArc(285, 248, 263, 224, Math.PI, Math.PI * 2, 36);
  walls.push(...polylineToSegments(domePts, 'wall', 0.56));

  // Left outer cabinet wall and lower funnel apron into the drain.
  walls.push(...polylineToSegments([
    { x: 22, y: 248 },
    { x: 22, y: 694 },
    { x: 170, y: 794 },
    { x: 170, y: 842 },
  ], 'wall', 0.5));

  // Right plunger outer wall and bottom stopper.
  walls.push(...polylineToSegments([
    { x: 548, y: 248 },
    { x: 548, y: 808 },
    { x: 504, y: 808 },
  ], 'wall', 0.45));

  // Divider wall separating main playfield (x<=504) and plunger shooter lane (x=504..548).
  // Leaves an open top exit window above y=182 where the dome curves left.
  walls.push(...polylineToSegments([
    { x: 504, y: 214 },
    { x: 504, y: 694 },
    { x: 356, y: 794 },
    { x: 356, y: 842 },
  ], 'wall', 0.52));

  // Top one-way gate at the shooter lane exit so balls cannot fall back into the shooter lane.
  const oneWayGate = {
    ax: 504,
    ay: 214,
    bx: 526,
    by: 132,
    normalX: 0.96,
    normalY: 0.27,
  };

  // Upper A-R-C lane dividers (between x=165 and x=345).
  const laneDividers = [
    [{ x: 214, y: 92 }, { x: 214, y: 146 }],
    [{ x: 274, y: 92 }, { x: 274, y: 146 }],
  ];
  for (const div of laneDividers) {
    walls.push(...polylineToSegments(div, 'post', 0.65));
  }
  // Left & right guide cheeks around A-R-C lanes.
  walls.push(...polylineToSegments([{ x: 148, y: 102 }, { x: 154, y: 150 }], 'post', 0.62));
  walls.push(...polylineToSegments([{ x: 340, y: 102 }, { x: 334, y: 150 }], 'post', 0.62));

  // Left & Right Inlane / Outlane guide rails.
  // Left inlane rail directs ball straight onto left main flipper.
  walls.push(...polylineToSegments([
    { x: 64, y: 562 },
    { x: 64, y: 668 },
    { x: 162, y: 734 },
  ], 'rail', 0.4));

  // Right inlane rail directs ball straight onto right main flipper.
  walls.push(...polylineToSegments([
    { x: 462, y: 562 },
    { x: 462, y: 668 },
    { x: 364, y: 734 },
  ], 'rail', 0.4));

  // Left & Right Slingshots (triangular elastic kickers above the inlanes).
  const slingshots = [
    {
      id: 'sling-left',
      pts: [{ x: 102, y: 556 }, { x: 102, y: 646 }, { x: 162, y: 688 }],
      activeEdge: { ax: 102, ay: 556, bx: 162, by: 688 },
      flash: 0,
    },
    {
      id: 'sling-right',
      pts: [{ x: 424, y: 556 }, { x: 424, y: 646 }, { x: 364, y: 688 }],
      activeEdge: { ax: 424, ay: 556, bx: 364, by: 688 },
      flash: 0,
    },
  ];
  for (const s of slingshots) {
    // Back/bottom passive edges of each slingshot triangle.
    walls.push({ ax: s.pts[0].x, ay: s.pts[0].y, bx: s.pts[1].x, by: s.pts[1].y, kind: 'wall', restitution: 0.55 });
    walls.push({ ax: s.pts[1].x, ay: s.pts[1].y, bx: s.pts[2].x, by: s.pts[2].y, kind: 'wall', restitution: 0.55 });
  }

  // Guide posts protecting slingshots and upper flipper pocket.
  const posts = [
    { x: 162, y: 734, r: 7 },
    { x: 364, y: 734, r: 7 },
    { x: 64, y: 558, r: 6 },
    { x: 462, y: 558, r: 6 },
    { x: 102, y: 554, r: 6 },
    { x: 424, y: 554, r: 6 },
    { x: 126, y: 312, r: 8 },
    { x: 398, y: 294, r: 8 },
  ];

  // Three Starcore Pop Bumpers in classic triangle.
  const bumpers = [
    { id: 0, x: 204, y: 222, r: 23, label: 'SOL', flash: 0, scale: 1 },
    { id: 1, x: 294, y: 214, r: 23, label: 'NOVA', flash: 0, scale: 1 },
    { id: 2, x: 250, y: 288, r: 24, label: 'CORE', flash: 0, scale: 1 },
  ];

  // Crucible Magnetic Saucer (center-upper lock pocket).
  const saucer = {
    x: 158,
    y: 258,
    r: 17,
    holdTimer: 0,
    cooldown: 0,
    heldBallId: null,
    pulse: 0,
  };

  // Top A-R-C Rollover Sensors.
  const rollovers = [
    { id: 0, letter: 'A', x: 184, y: 122, r: 14, lit: false, flash: 0 },
    { id: 1, letter: 'R', x: 244, y: 122, r: 14, lit: false, flash: 0 },
    { id: 2, letter: 'C', x: 304, y: 122, r: 14, lit: false, flash: 0 },
  ];

  // Left 3-Bank Drop Targets (F-O-R).
  const dropTargets = [
    { id: 0, letter: 'F', ax: 56, ay: 342, bx: 68, by: 368, down: false, flash: 0 },
    { id: 1, letter: 'O', ax: 71, ay: 376, bx: 83, by: 402, down: false, flash: 0 },
    { id: 2, letter: 'R', ax: 86, ay: 410, bx: 98, by: 436, down: false, flash: 0 },
  ];

  // Right 2-Bank Standup Targets (G-E).
  const standupTargets = [
    { id: 0, letter: 'G', ax: 452, ay: 326, bx: 444, by: 356, lit: false, flash: 0 },
    { id: 1, letter: 'E', ax: 440, ay: 366, bx: 432, by: 396, lit: false, flash: 0 },
  ];

  // Right Orbit Spinner.
  const spinner = {
    ax: 430,
    ay: 214,
    bx: 472,
    by: 214,
    spinVel: 0,
    angle: 0,
  };

  // Elevated Ramps: spline paths on layer 1 returning cleanly to left/right inlanes.
  const ramps = [
    {
      id: 'left-nebula',
      name: 'NEBULA RAMP',
      color: '#3df5e6',
      entry: { x: 108, y: 204, r: 22, minVy: -220 },
      exitInlane: { x: 82, y: 586, vx: 0, vy: 210 },
      path: [
        { x: 108, y: 204 },
        { x: 82, y: 134 },
        { x: 130, y: 68 },
        { x: 256, y: 56 },
        { x: 374, y: 98 },
        { x: 370, y: 186 },
        { x: 196, y: 392 },
        { x: 82, y: 530 },
        { x: 82, y: 586 },
      ],
      flash: 0,
    },
    {
      id: 'right-foundry',
      name: 'FOUNDRY SPIRAL',
      color: '#ff4fa3',
      entry: { x: 366, y: 218, r: 22, minVy: -220 },
      exitInlane: { x: 444, y: 586, vx: 0, vy: 210 },
      path: [
        { x: 366, y: 218 },
        { x: 396, y: 132 },
        { x: 324, y: 66 },
        { x: 188, y: 66 },
        { x: 96, y: 132 },
        { x: 120, y: 244 },
        { x: 316, y: 406 },
        { x: 444, y: 530 },
        { x: 444, y: 586 },
      ],
      flash: 0,
    },
  ];

  // Three Flippers: Left main, Right main, and Upper-Right cross-shot flipper.
  const flippers = [
    {
      id: 'left',
      side: 'left',
      pivotX: 166,
      pivotY: 736,
      length: 76,
      baseR: 9,
      tipR: 5.5,
      restAngle: 0.49,
      activeAngle: -0.56,
      angle: 0.49,
      prevAngle: 0.49,
      angularVel: 0,
    },
    {
      id: 'right',
      side: 'right',
      pivotX: 360,
      pivotY: 736,
      length: 76,
      baseR: 9,
      tipR: 5.5,
      restAngle: Math.PI - 0.49,
      activeAngle: Math.PI + 0.56,
      angle: Math.PI - 0.49,
      prevAngle: Math.PI - 0.49,
      angularVel: 0,
    },
    {
      id: 'upper-right',
      side: 'right',
      pivotX: 454,
      pivotY: 468,
      length: 56,
      baseR: 7.5,
      tipR: 4.5,
      restAngle: Math.PI - 0.58,
      activeAngle: Math.PI + 0.44,
      angle: Math.PI - 0.58,
      prevAngle: Math.PI - 0.58,
      angularVel: 0,
    },
  ];

  // Left Outlane Kickback zone.
  const kickback = {
    x: 42,
    y: 670,
    r: 16,
    flash: 0,
  };

  return {
    width: TABLE.width,
    height: TABLE.height,
    walls,
    oneWayGate,
    posts,
    slingshots,
    bumpers,
    saucer,
    rollovers,
    dropTargets,
    standupTargets,
    spinner,
    ramps,
    flippers,
    kickback,
  };
}

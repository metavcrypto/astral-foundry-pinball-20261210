// Substepped 2D pinball physics: widebody 720x840, destructible Citadel shields, Magna-Flux catch, upper-left whip flipper.
import { PHYSICS, TABLE } from './config.js';

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-8) return { x: ax, y: ay, t: 0 };
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
  return { x: ax + abx * t, y: ay + aby * t, t };
}

function samplePolylinePoint(pts, distAlong) {
  let remaining = distAlong;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const dx = pts[i + 1].x - pts[i].x;
    const dy = pts[i + 1].y - pts[i].y;
    const segLen = Math.hypot(dx, dy);
    if (remaining <= segLen || i === pts.length - 2) {
      const t = segLen > 1e-6 ? clamp(remaining / segLen, 0, 1) : 1;
      return {
        x: pts[i].x + dx * t,
        y: pts[i].y + dy * t,
        tx: segLen > 1e-6 ? dx / segLen : 0,
        ty: segLen > 1e-6 ? dy / segLen : 1,
        done: i === pts.length - 2 && remaining >= segLen,
      };
    }
    remaining -= segLen;
  }
  const last = pts[pts.length - 1];
  return { x: last.x, y: last.y, tx: 0, ty: 1, done: true };
}

function polylineLength(pts) {
  let len = 0;
  for (let i = 0; i < pts.length - 1; i += 1) {
    len += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  }
  return len;
}

export function createBall(id, x = TABLE.plungerX, y = 782) {
  return {
    id,
    x,
    y,
    vx: 0,
    vy: 0,
    r: TABLE.ballRadius,
    layer: 0,
    inShooterLane: x > TABLE.playfieldRight,
    rampId: null,
    rampDist: 0,
    rampTotal: 0,
    rampSpeed: 0,
    saucerHold: false,
    magnaHold: false,
    rolloverCooldown: [0, 0, 0],
    spinnerInside: false,
    stuckTimer: 0,
    trail: [],
  };
}

export function stepPhysics(table, state, input, dt, events, rng) {
  const subDt = dt / PHYSICS.substeps;

  // Decay flashes and tilt charge.
  state.tiltCharge = Math.max(0, state.tiltCharge - PHYSICS.tiltDecayPerSec * dt);
  if (table.saucer.cooldown > 0) table.saucer.cooldown = Math.max(0, table.saucer.cooldown - dt);
  if (table.kickback.flash > 0) table.kickback.flash = Math.max(0, table.kickback.flash - dt);
  if (table.rightKickback && table.rightKickback.flash > 0) table.rightKickback.flash = Math.max(0, table.rightKickback.flash - dt);
  for (const b of table.bumpers) {
    b.flash = Math.max(0, b.flash - dt * 4.5);
    b.scale += (1 - b.scale) * Math.min(1, dt * 16);
  }
  for (const s of table.slingshots) s.flash = Math.max(0, s.flash - dt * 5);
  for (const r of table.rollovers) r.flash = Math.max(0, r.flash - dt * 3);
  for (const d of table.dropTargets) d.flash = Math.max(0, d.flash - dt * 4);
  for (const st of table.standupTargets) st.flash = Math.max(0, st.flash - dt * 4);
  for (const sh of table.citadelShields) sh.flash = Math.max(0, sh.flash - dt * 4);
  for (const rm of table.ramps) rm.flash = Math.max(0, rm.flash - dt * 2.4);

  // Magna-Flux electromagnet activation & charge budget.
  const canMagna = !state.tilted && input.magnaHeld && state.magnaCharge > 0.03;
  table.magnaFlux.active = canMagna;
  if (canMagna) {
    state.magnaCharge = Math.max(0, state.magnaCharge - PHYSICS.magnaDrainPerSec * dt);
  } else {
    state.magnaCharge = Math.min(1, state.magnaCharge + PHYSICS.magnaRechargePerSec * dt);
    if (table.magnaFlux.heldBallId !== null) {
      const held = state.balls.find((b) => b.id === table.magnaFlux.heldBallId);
      if (held) {
        held.magnaHold = false;
        held.vx = -PHYSICS.magnaReleaseSpeed * 0.86;
        held.vy = -PHYSICS.magnaReleaseSpeed * 0.52;
        events.push({ type: 'magna_release', x: held.x, y: held.y });
      }
      table.magnaFlux.heldBallId = null;
    }
  }

  // Spinner rotation & revolution detection.
  if (Math.abs(table.spinner.spinVel) > 0.2) {
    const prevRevs = Math.floor(Math.abs(table.spinner.angle) / Math.PI);
    table.spinner.angle += table.spinner.spinVel * dt;
    const newRevs = Math.floor(Math.abs(table.spinner.angle) / Math.PI);
    if (newRevs > prevRevs) {
      events.push({ type: 'spinner', revs: newRevs - prevRevs, x: 600, y: 244 });
    }
    table.spinner.spinVel *= Math.pow(0.24, dt);
  } else {
    table.spinner.spinVel = 0;
  }

  // Plunger charging and launch.
  const shooterBall = state.balls.find((b) => b.inShooterLane && b.y > 720 && Math.abs(b.vy) < 40);
  if (input.plungerHeld && !state.tilted) {
    state.plungerPower = Math.min(1, state.plungerPower + dt * 1.15);
  } else if (state.plungerPower > 0.02) {
    if (shooterBall) {
      const launchSpeed = PHYSICS.plungerMinSpeed + (PHYSICS.plungerMaxSpeed - PHYSICS.plungerMinSpeed) * state.plungerPower;
      shooterBall.vy = -launchSpeed;
      shooterBall.vx = rng.range(-12, 12);
      events.push({ type: 'launch', power: state.plungerPower, x: shooterBall.x, y: shooterBall.y });
    }
    state.plungerPower = 0;
  }

  // Nudge impulse.
  if (input.nudgePressed && !state.tilted) {
    state.tiltCharge += 0.92;
    state.shakeTimer = 0.16;
    state.shakeStrength = 5;
    for (const ball of state.balls) {
      if (ball.layer === 0 && !ball.saucerHold && !ball.magnaHold) {
        ball.vx += (input.nudgeDir || (rng.next() < 0.5 ? -1 : 1)) * PHYSICS.nudgeImpulseX;
        ball.vy += PHYSICS.nudgeImpulseY;
      }
    }
    events.push({ type: 'nudge', charge: state.tiltCharge });
  }

  // Solar Core saucer hold timer and clean angled eject.
  if (table.saucer.heldBallId !== null) {
    table.saucer.holdTimer -= dt;
    table.saucer.pulse += dt * 10;
    if (table.saucer.holdTimer <= 0) {
      const held = state.balls.find((b) => b.id === table.saucer.heldBallId);
      if (held) {
        held.saucerHold = false;
        held.vx = rng.range(-120, 140);
        held.vy = rng.range(430, 500);
        events.push({ type: 'saucer_eject', x: table.saucer.x, y: table.saucer.y });
      }
      table.saucer.heldBallId = null;
      table.saucer.cooldown = 0.95;
    }
  }

  // Run physics substeps.
  for (let step = 0; step < PHYSICS.substeps; step += 1) {
    for (const f of table.flippers) {
      f.prevAngle = f.angle;
      const pressed = !state.tilted && (f.side === 'left' ? input.leftFlipper : input.rightFlipper);
      const target = pressed ? f.activeAngle : f.restAngle;
      const rate = pressed ? PHYSICS.flipperSpeedUp : PHYSICS.flipperSpeedDown;
      const diff = target - f.angle;
      const maxDelta = rate * subDt;
      if (Math.abs(diff) <= maxDelta) f.angle = target;
      else f.angle += Math.sign(diff) * maxDelta;
      f.angularVel = (f.angle - f.prevAngle) / subDt;
    }

    for (const ball of state.balls) {
      for (let i = 0; i < 3; i += 1) {
        if (ball.rolloverCooldown[i] > 0) ball.rolloverCooldown[i] -= subDt;
      }

      if (ball.saucerHold) {
        ball.x = table.saucer.x;
        ball.y = table.saucer.y;
        ball.vx = 0;
        ball.vy = 0;
        continue;
      }

      if (ball.magnaHold) {
        ball.x += (table.magnaFlux.x - ball.x) * Math.min(1, 18 * subDt);
        ball.y += (table.magnaFlux.y - ball.y) * Math.min(1, 18 * subDt);
        ball.vx = 0;
        ball.vy = 0;
        continue;
      }

      // Layer 1: Elevated transparent wireform ramp traversal.
      if (ball.layer === 1) {
        const ramp = table.ramps.find((r) => r.id === ball.rampId);
        if (!ramp) {
          ball.layer = 0;
          continue;
        }
        ball.rampSpeed = Math.max(480, Math.min(780, ball.rampSpeed + 110 * subDt));
        ball.rampDist += ball.rampSpeed * subDt;
        const sample = samplePolylinePoint(ramp.path, ball.rampDist);
        ball.x = sample.x;
        ball.y = sample.y;
        ball.vx = sample.tx * ball.rampSpeed;
        ball.vy = sample.ty * ball.rampSpeed;
        if (sample.done) {
          ball.layer = 0;
          ball.rampId = null;
          ball.x = ramp.exitInlane.x;
          ball.y = ramp.exitInlane.y;
          ball.vx = ramp.exitInlane.vx;
          ball.vy = ramp.exitInlane.vy;
          events.push({ type: 'ramp_exit', ramp, x: ball.x, y: ball.y });
        }
        continue;
      }

      // Layer 0: Gravity, air drag, and active Magna-Flux magnetic pull.
      ball.vy += PHYSICS.gravity * subDt;
      const dragFactor = 1 - PHYSICS.airDrag * subDt;
      ball.vx *= dragFactor;
      ball.vy *= dragFactor;

      if (table.magnaFlux.active && !ball.inShooterLane) {
        const dxM = table.magnaFlux.x - ball.x;
        const dyM = table.magnaFlux.y - ball.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < table.magnaFlux.captureR && table.magnaFlux.heldBallId === null) {
          ball.magnaHold = true;
          ball.vx = 0;
          ball.vy = 0;
          table.magnaFlux.heldBallId = ball.id;
          events.push({ type: 'magna_catch', x: table.magnaFlux.x, y: table.magnaFlux.y });
          continue;
        }
        if (distM < table.magnaFlux.r * 2.2 && distM > 1) {
          const pull = (PHYSICS.magnaPullStrength * (1 - distM / (table.magnaFlux.r * 2.3))) / distM;
          ball.vx += dxM * pull * subDt;
          ball.vy += dyM * pull * subDt;
        }
      }

      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd > PHYSICS.maxSpeed) {
        const k = PHYSICS.maxSpeed / spd;
        ball.vx *= k;
        ball.vy *= k;
      }

      // Anti-stuck watchdog: if a live playfield ball ever wedges/pins for >1.2s, kick it cleanly free!
      if (!ball.inShooterLane && ball.layer === 0 && !ball.saucerHold && !ball.magnaHold) {
        if (spd < 34) {
          ball.stuckTimer = (ball.stuckTimer || 0) + subDt;
          if (ball.stuckTimer > 1.2) {
            ball.stuckTimer = 0;
            ball.vy = -440;
            ball.vx = (ball.x < TABLE.width * 0.5 ? 1 : -1) * 190;
          }
        } else {
          ball.stuckTimer = 0;
        }
      }

      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;

      if (ball.inShooterLane && ball.x < TABLE.playfieldRight - ball.r - 4) {
        ball.inShooterLane = false;
      }

      if (ball.inShooterLane) {
        const restY = 782 + state.plungerPower * 16;
        if (ball.y > restY) {
          ball.y = restY;
          if (ball.vy > 0) ball.vy = -ball.vy * 0.25;
        }
      }

      // Collide against static wall segments.
      for (const w of table.walls) {
        const cp = closestPointOnSegment(ball.x, ball.y, w.ax, w.ay, w.bx, w.by);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ball.r && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (ball.r - dist);
          ball.y += ny * (ball.r - dist);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= (1 + w.restitution) * vn * nx;
            ball.vy -= (1 + w.restitution) * vn * ny;
          }
        }
      }

      // One-way gate at shooter lane exit.
      if (!ball.inShooterLane) {
        const g = table.oneWayGate;
        const cp = closestPointOnSegment(ball.x, ball.y, g.ax, g.ay, g.bx, g.by);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ball.r && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (ball.r - dist);
          ball.y += ny * (ball.r - dist);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.45 * vn * nx;
            ball.vy -= 1.45 * vn * ny;
          }
        }
      }

      // Guide posts.
      for (const p of table.posts) {
        const dx = ball.x - p.x;
        const dy = ball.y - p.y;
        const minDist = ball.r + p.r;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (minDist - dist);
          ball.y += ny * (minDist - dist);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.62 * vn * nx;
            ball.vy -= 1.62 * vn * ny;
          }
        }
      }

      // Destructible Solar Citadel Shield Plates (3 curved front armor plates).
      for (const sh of table.citadelShields) {
        if (!sh.intact) continue;
        const cp = closestPointOnSegment(ball.x, ball.y, sh.ax, sh.ay, sh.bx, sh.by);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ball.r + 4 && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (ball.r + 4 - dist);
          ball.y += ny * (ball.r + 4 - dist);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.72 * vn * nx;
            ball.vy -= 1.72 * vn * ny;
          }
          if (!state.tilted) {
            sh.intact = false;
            sh.flash = 1;
            events.push({ type: 'citadel_shield', shield: sh, x: cp.x, y: cp.y });
          }
        }
      }

      // Slingshots.
      for (const s of table.slingshots) {
        const e = s.activeEdge;
        const cp = closestPointOnSegment(ball.x, ball.y, e.ax, e.ay, e.bx, e.by);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ball.r && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (ball.r - dist);
          ball.y += ny * (ball.r - dist);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            if (!state.tilted && cp.t > 0.12 && cp.t < 0.88) {
              ball.vx = nx * PHYSICS.slingImpulse + rng.range(-25, 25);
              ball.vy = ny * PHYSICS.slingImpulse - 60;
              s.flash = 1;
              events.push({ type: 'slingshot', sling: s, x: cp.x, y: cp.y });
            } else {
              ball.vx -= 1.55 * vn * nx;
              ball.vy -= 1.55 * vn * ny;
            }
          }
        }
      }

      // Pop Bumpers.
      for (const b of table.bumpers) {
        const dx = ball.x - b.x;
        const dy = ball.y - b.y;
        const minDist = ball.r + b.r;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x = b.x + nx * minDist;
          ball.y = b.y + ny * minDist;
          if (!state.tilted) {
            ball.vx = nx * PHYSICS.bumperImpulse + rng.range(-22, 22);
            ball.vy = ny * PHYSICS.bumperImpulse + rng.range(-18, 18);
            b.flash = 1;
            b.scale = 1.24;
            events.push({ type: 'bumper', bumper: b, x: b.x + nx * b.r, y: b.y + ny * b.r });
          } else {
            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              ball.vx -= 1.45 * vn * nx;
              ball.vy -= 1.45 * vn * ny;
            }
          }
        }
      }

      // Drop Targets (F-O-R).
      for (const dtTarget of table.dropTargets) {
        if (dtTarget.down) continue;
        const cp = closestPointOnSegment(ball.x, ball.y, dtTarget.ax, dtTarget.ay, dtTarget.bx, dtTarget.by);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ball.r + 3.5 && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (ball.r + 3.5 - dist);
          ball.y += ny * (ball.r + 3.5 - dist);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.65 * vn * nx;
            ball.vy -= 1.65 * vn * ny;
          }
          if (!state.tilted) {
            dtTarget.down = true;
            dtTarget.flash = 1;
            events.push({ type: 'drop_target', target: dtTarget, x: cp.x, y: cp.y });
          }
        }
      }

      // Standup Targets (G-E).
      for (const st of table.standupTargets) {
        const cp = closestPointOnSegment(ball.x, ball.y, st.ax, st.ay, st.bx, st.by);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ball.r + 3.5 && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (ball.r + 3.5 - dist);
          ball.y += ny * (ball.r + 3.5 - dist);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.72 * vn * nx;
            ball.vy -= 1.72 * vn * ny;
            if (!state.tilted) {
              st.lit = true;
              st.flash = 1;
              events.push({ type: 'standup_target', target: st, x: cp.x, y: cp.y });
            }
          }
        }
      }

      // Rotating Flippers (Left main, Right main, Upper-Left whip).
      for (const f of table.flippers) {
        const tipX = f.pivotX + Math.cos(f.angle) * f.length;
        const tipY = f.pivotY + Math.sin(f.angle) * f.length;
        const cp = closestPointOnSegment(ball.x, ball.y, f.pivotX, f.pivotY, tipX, tipY);
        const fRadius = f.baseR + (f.tipR - f.baseR) * cp.t;
        const minDist = ball.r + fRadius;
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x += nx * (minDist - dist);
          ball.y += ny * (minDist - dist);

          const rx = cp.x - f.pivotX;
          const ry = cp.y - f.pivotY;
          const surfVx = -f.angularVel * ry;
          const surfVy = f.angularVel * rx;
          const relVx = ball.vx - surfVx;
          const relVy = ball.vy - surfVy;
          const relVn = relVx * nx + relVy * ny;
          if (relVn < 0) {
            const bounce = Math.abs(f.angularVel) > 1 ? 0.66 : PHYSICS.flipperRestitution;
            ball.vx -= (1 + bounce) * relVn * nx;
            ball.vy -= (1 + bounce) * relVn * ny;
            if (Math.abs(f.angularVel) > 2) {
              ball.vx += surfVx * 0.28;
              ball.vy += surfVy * 0.28;
              events.push({ type: 'flipper_hit', x: cp.x, y: cp.y });
            }
          }
        }
      }

      // Top A-R-C Rollovers.
      for (let i = 0; i < table.rollovers.length; i += 1) {
        const r = table.rollovers[i];
        if (ball.rolloverCooldown[i] <= 0 && Math.hypot(ball.x - r.x, ball.y - r.y) < r.r + ball.r * 0.5) {
          ball.rolloverCooldown[i] = 0.65;
          r.flash = 1;
          events.push({ type: 'rollover', index: i, rollover: r, x: r.x, y: r.y });
        }
      }

      // Right Orbit Spinner.
      const sp = table.spinner;
      const inSpinner = ball.x >= sp.ax && ball.x <= sp.bx && Math.abs(ball.y - sp.ay) < 12;
      if (inSpinner && !ball.spinnerInside) {
        ball.spinnerInside = true;
        const speedMag = Math.hypot(ball.vx, ball.vy);
        table.spinner.spinVel = Math.max(20, Math.min(86, speedMag * 0.088)) * (ball.vy < 0 ? -1 : 1);
      } else if (!inSpinner) {
        ball.spinnerInside = false;
      }

      // Solar Core Saucer capture (when shields are breached or ball enters from above).
      if (table.saucer.heldBallId === null && table.saucer.cooldown <= 0 && !state.tilted) {
        const dSaucer = Math.hypot(ball.x - table.saucer.x, ball.y - table.saucer.y);
        if (dSaucer < table.saucer.r) {
          ball.saucerHold = true;
          ball.x = table.saucer.x;
          ball.y = table.saucer.y;
          ball.vx = 0;
          ball.vy = 0;
          table.saucer.heldBallId = ball.id;
          table.saucer.holdTimer = 0.85;
          events.push({ type: 'saucer_hit', ballId: ball.id, x: table.saucer.x, y: table.saucer.y });
          continue;
        }
      }

      // Elevated Ramp entrances.
      if (!state.tilted && ball.vy < -160 && Math.hypot(ball.vx, ball.vy) >= PHYSICS.rampEntryMinSpeed) {
        for (const ramp of table.ramps) {
          const dRamp = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
          if (dRamp < ramp.entry.r) {
            ball.layer = 1;
            ball.rampId = ramp.id;
            ball.rampDist = 0;
            ball.rampTotal = polylineLength(ramp.path);
            ball.rampSpeed = Math.max(480, Math.hypot(ball.vx, ball.vy) * 0.94);
            ramp.flash = 1;
            events.push({ type: 'ramp_enter', ramp, x: ramp.entry.x, y: ramp.entry.y });
            break;
          }
        }
      }

      // Classic Left Outlane Kickback: 1-shot earned defense (re-armed only by completing N·O standups).
      if (state.kickbackLit && !state.tilted && ball.vy > 0) {
        const dKbL = Math.hypot(ball.x - table.kickback.x, ball.y - table.kickback.y);
        if (dKbL < table.kickback.r + ball.r * 0.45) {
          ball.vy = -880;
          ball.vx = 155;
          state.kickbackLit = false;
          table.kickback.flash = 1;
          events.push({ type: 'kickback', x: table.kickback.x, y: table.kickback.y });
        }
      }
    }

    // Ball-to-ball elastic collisions.
    for (let i = 0; i < state.balls.length; i += 1) {
      for (let j = i + 1; j < state.balls.length; j += 1) {
        const a = state.balls[i];
        const b = state.balls[j];
        if (a.layer !== b.layer || a.saucerHold || b.saucerHold || a.magnaHold || b.magnaHold) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 1e-6) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const relVn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (relVn < 0) {
            const impulse = -(1 + PHYSICS.ballRestitution) * relVn * 0.5;
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            b.vx += impulse * nx;
            b.vy += impulse * ny;
          }
        }
      }
    }
  }

  const remaining = [];
  for (const ball of state.balls) {
    ball.trail.unshift({ x: ball.x, y: ball.y, layer: ball.layer });
    if (ball.trail.length > 9) ball.trail.pop();
    if (ball.y > TABLE.drainY && !ball.inShooterLane) {
      events.push({ type: 'drain', ball });
    } else {
      remaining.push(ball);
    }
  }
  state.balls = remaining;
}

// 2.5D layered renderer: procedural artwork cache, destructible Solar Citadel, Magna-Flux arcs, wireform ramps, additive bloom.
import { MODE_OVER, MODE_PAUSED, MODE_TITLE, MULTIPLIER_STEPS, PALETTE } from './config.js';
import { createStaticPlayfieldArtwork } from './artwork.js';

function drawPolygon(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

function drawChevronArrow(ctx, x, y, angle, size, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.78, size * 0.55);
  ctx.lineTo(0, size * 0.14);
  ctx.lineTo(-size * 0.78, size * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGlow(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas, table) {
  const ctx = canvas.getContext('2d');
  const staticArtwork = createStaticPlayfieldArtwork(table);

  function drawBall(ball, elevated = false) {
    for (let i = ball.trail.length - 1; i >= 1; i -= 1) {
      const pt = ball.trail[i];
      const frac = 1 - i / ball.trail.length;
      ctx.fillStyle = elevated
        ? `rgba(61, 245, 230, ${frac * 0.32})`
        : `rgba(246, 207, 108, ${frac * 0.25})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ball.r * (0.45 + frac * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }

    const r = elevated ? ball.r * 1.16 : ball.r;
    // Height-aware cast shadow.
    ctx.fillStyle = elevated ? 'rgba(0, 0, 0, 0.52)' : 'rgba(0, 0, 0, 0.40)';
    ctx.beginPath();
    ctx.arc(ball.x + (elevated ? 8 : 3), ball.y + (elevated ? 12 : 4), r, 0, Math.PI * 2);
    ctx.fill();

    // High-polish chrome sphere.
    const grad = ctx.createRadialGradient(ball.x - r * 0.34, ball.y - r * 0.36, r * 0.08, ball.x, ball.y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, '#e3eeff');
    grad.addColorStop(0.72, '#697ba3');
    grad.addColorStop(1, '#1b2438');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  function drawFlipper(f) {
    const cos = Math.cos(f.angle);
    const sin = Math.sin(f.angle);
    const tipX = f.pivotX + cos * f.length;
    const tipY = f.pivotY + sin * f.length;
    const nx = -sin;
    const ny = cos;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
    ctx.beginPath();
    ctx.moveTo(f.pivotX + 3 + nx * f.baseR, f.pivotY + 5 + ny * f.baseR);
    ctx.lineTo(tipX + 3 + nx * f.tipR, tipY + 5 + ny * f.tipR);
    ctx.lineTo(tipX + 3 - nx * f.tipR, tipY + 5 - ny * f.tipR);
    ctx.lineTo(f.pivotX + 3 - nx * f.baseR, f.pivotY + 5 - ny * f.baseR);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.rubberRed;
    ctx.beginPath();
    ctx.moveTo(f.pivotX + nx * f.baseR, f.pivotY + ny * f.baseR);
    ctx.lineTo(tipX + nx * f.tipR, tipY + ny * f.tipR);
    ctx.arc(tipX, tipY, f.tipR, f.angle + Math.PI / 2, f.angle - Math.PI / 2, true);
    ctx.lineTo(f.pivotX - nx * f.baseR, f.pivotY - ny * f.baseR);
    ctx.arc(f.pivotX, f.pivotY, f.baseR, f.angle - Math.PI / 2, f.angle + Math.PI / 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(f.pivotX + nx * (f.baseR * 0.56), f.pivotY + ny * (f.baseR * 0.56));
    ctx.lineTo(tipX + nx * (f.tipR * 0.52), tipY + ny * (f.tipR * 0.52));
    ctx.lineTo(tipX - nx * (f.tipR * 0.52), tipY - ny * (f.tipR * 0.52));
    ctx.lineTo(f.pivotX - nx * (f.baseR * 0.56), f.pivotY - ny * (f.baseR * 0.56));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.arc(f.pivotX, f.pivotY, f.baseR * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCitadel(state, timeSec) {
    const c = table.citadel;
    const breached = table.citadelShields.every((s) => !s.intact);
    const activeGlow = breached || state.superJackpotLit || state.lockLit;

    // Soft cast shadow under towering Citadel bash toy.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.arc(c.x + 5, c.y + 8, c.r + 6, 0, Math.PI * 2);
    ctx.fill();

    if (activeGlow) {
      drawGlow(ctx, c.x, c.y, 78, breached ? PALETTE.amber : PALETTE.cyan, 0.42);
    }

    // Octagonal brass turret base.
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(timeSec * (breached ? 1.8 : 0.45));
    ctx.fillStyle = '#1b233d';
    ctx.strokeStyle = activeGlow ? PALETTE.brassBright : PALETTE.brassMid;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const rx = Math.cos(a) * c.r;
      const ry = Math.sin(a) * c.r;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner turbine fins.
    ctx.strokeStyle = breached ? '#ff7c3a' : 'rgba(61, 245, 230, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (c.r - 6), Math.sin(a) * (c.r - 6));
      ctx.lineTo(-Math.cos(a) * (c.r - 6), -Math.sin(a) * (c.r - 6));
      ctx.stroke();
    }
    ctx.restore();

    // Solar Core saucer aperture at center.
    const scGrad = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, table.saucer.r + 2);
    scGrad.addColorStop(0, breached ? '#fff7d4' : '#ffb638');
    scGrad.addColorStop(0.6, breached ? '#ff6a1f' : '#743b06');
    scGrad.addColorStop(1, '#09060a');
    ctx.fillStyle = scGrad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, table.saucer.r + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = breached ? '#ffffff' : PALETTE.brassBright;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3 Destructible Shield Plates guarding the front arc.
    for (const sh of table.citadelShields) {
      ctx.save();
      if (sh.intact) {
        ctx.strokeStyle = sh.flash > 0.1 ? '#ffffff' : PALETTE.cyan;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sh.ax, sh.ay);
        ctx.lineTo(sh.bx, sh.by);
        ctx.stroke();

        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255, 110, 64, 0.32)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(sh.ax, sh.ay);
        ctx.lineTo(sh.bx, sh.by);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawMagnaFlux(state, timeSec) {
    const mf = table.magnaFlux;
    const engaged = mf.active || mf.heldBallId !== null;
    if (engaged) {
      drawGlow(ctx, mf.x, mf.y, 68, PALETTE.cyan, 0.5);
    }

    ctx.save();
    // Copper coil rings.
    ctx.strokeStyle = engaged ? PALETTE.cyan : '#a86b32';
    ctx.lineWidth = engaged ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(mf.x, mf.y, mf.r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = engaged ? '#ffffff' : PALETTE.brassMid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mf.x, mf.y, mf.r * 0.58, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = engaged ? 'rgba(61, 245, 230, 0.28)' : 'rgba(14, 22, 46, 0.85)';
    ctx.beginPath();
    ctx.arc(mf.x, mf.y, mf.r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Dynamic electric arcs when capturing or holding a ball!
    if (engaged) {
      ctx.strokeStyle = '#c8fffb';
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k += 1) {
        const a0 = timeSec * 11 + (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(mf.x, mf.y);
        const mx = mf.x + Math.cos(a0 + 0.3) * (mf.r * 0.55);
        const my = mf.y + Math.sin(a0 + 0.3) * (mf.r * 0.55);
        ctx.lineTo(mx, my);
        ctx.lineTo(mf.x + Math.cos(a0) * mf.r, mf.y + Math.sin(a0) * mf.r);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawElevatedRamps(state, timeSec) {
    for (const ramp of table.ramps) {
      const isJackpot = state.multiballActive && state.jackpotLit;
      const railColor = ramp.color;
      const arrowColor = isJackpot ? PALETTE.brassBright : ramp.color;
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 6);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 2.5D cast shadow onto the playfield beneath the elevated ramp.
      ctx.beginPath();
      ctx.moveTo(ramp.path[0].x + 7, ramp.path[0].y + 11);
      for (let i = 1; i < ramp.path.length; i += 1) {
        ctx.lineTo(ramp.path[i].x + 7, ramp.path[i].y + 11);
      }
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.lineWidth = 26;
      ctx.stroke();

      // Semi-transparent glass ramp track bed.
      ctx.beginPath();
      ctx.moveTo(ramp.path[0].x, ramp.path[0].y);
      for (let i = 1; i < ramp.path.length; i += 1) {
        ctx.lineTo(ramp.path[i].x, ramp.path[i].y);
      }
      ctx.strokeStyle = isJackpot ? 'rgba(246, 207, 108, 0.16)' : 'rgba(130, 210, 255, 0.12)';
      ctx.lineWidth = 24;
      ctx.stroke();

      // Twin chrome wireform guardrails.
      ctx.strokeStyle = railColor;
      ctx.globalAlpha = 0.62 + ramp.flash * 0.38;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Animated pulse chevrons along the ramp.
      for (let i = 0; i < ramp.path.length - 1; i += 1) {
        const p0 = ramp.path[i];
        const p1 = ramp.path[i + 1];
        const mx = (p0.x + p1.x) * 0.5;
        const my = (p0.y + p1.y) * 0.5;
        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
        const phase = ((timeSec * 4 - i * 0.35) % 1 + 1) % 1;
        drawChevronArrow(ctx, mx, my, ang, 7, arrowColor, 0.42 + 0.58 * (1 - phase) * pulse);
      }

      // Ramp entry illuminated bezel hoop.
      ctx.globalAlpha = 1;
      ctx.strokeStyle = railColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ramp.entry.x, ramp.entry.y, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  return {
    render(state, timeSec = 0) {
      ctx.save();
      if (state.shakeTimer > 0) {
        const mag = state.shakeStrength * (state.shakeTimer / 0.16);
        ctx.translate(Math.sin(timeSec * 85) * mag, Math.cos(timeSec * 67) * mag);
      }

      // 1. Pre-rendered 2.5D playfield artwork & static metal frame.
      ctx.drawImage(staticArtwork, 0, 0);

      // 2. Plunger compressed coil spring inside right shooter lane.
      const springTop = 794 + state.plungerPower * 15;
      const springBot = 824;
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 6; i += 1) {
        const sy = springTop + ((springBot - springTop) * i) / 6;
        const sx = i % 2 === 0 ? 677 : 695;
        if (i === 0) ctx.moveTo(686, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.fillStyle = PALETTE.rubberRed;
      ctx.fillRect(673, springTop - 5, 26, 6);

      // One-way gate wire.
      ctx.strokeStyle = PALETTE.cyan;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(table.oneWayGate.ax, table.oneWayGate.ay);
      ctx.lineTo(table.oneWayGate.bx, table.oneWayGate.by);
      ctx.stroke();
      ctx.setLineDash([]);

      // 3. Playfield animated shot guide arrows.
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 5.2);
      drawChevronArrow(ctx, 174, 378, -0.25, 11, PALETTE.cyan, pulse);
      drawChevronArrow(ctx, 162, 338, -0.25, 9, PALETTE.cyan, 0.72);
      drawChevronArrow(ctx, 394, 376, 0.18, 11, PALETTE.magenta, pulse);
      drawChevronArrow(ctx, 400, 336, 0.18, 9, PALETTE.magenta, 0.72);
      drawChevronArrow(ctx, 320, 384, 0, 11, PALETTE.amber, pulse);

      // 4. Top A-R-C Rollover lanes.
      for (let i = 0; i < table.rollovers.length; i += 1) {
        const r = table.rollovers[i];
        const skillLit = state.skillShotActive && i === state.skillShotIndex && Math.sin(timeSec * 12) > 0;
        const lit = r.lit || skillLit || r.flash > 0.1;
        if (lit) drawGlow(ctx, r.x, r.y, 34, PALETTE.cyan, 0.35);
        ctx.fillStyle = lit ? 'rgba(61, 245, 230, 0.38)' : 'rgba(13, 21, 44, 0.9)';
        ctx.strokeStyle = lit ? PALETTE.cyan : '#43537d';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = lit ? '#ffffff' : '#8091ba';
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(r.letter, r.x, r.y + 1);
      }

      // 5. Solar Citadel & Magna-Flux coil.
      drawCitadel(state, timeSec);
      drawMagnaFlux(state, timeSec);

      // 6. Upper-Right Starcore Pop Bumpers.
      for (const b of table.bumpers) {
        if (b.flash > 0.08) drawGlow(ctx, b.x, b.y, 58, PALETTE.amber, b.flash * 0.6);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(b.scale, b.scale);

        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.arc(3, 5, b.r, 0, Math.PI * 2);
        ctx.fill();

        const outerGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, b.r + 4);
        outerGrad.addColorStop(0, b.flash > 0.1 ? '#ffffff' : PALETTE.brassBright);
        outerGrad.addColorStop(0.55, b.flash > 0.1 ? PALETTE.amber : '#d47c18');
        outerGrad.addColorStop(1, '#3b1c04');
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = b.flash > 0.1 ? '#ffffff' : '#ffe394';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = b.flash > 0.1 ? '#ff4fa3' : '#101a38';
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.56, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff6dc';
        ctx.font = 'bold 9.5px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, 0, 0.5);
        ctx.restore();
      }

      // 7. Drop Targets (F-O-R) & Standup Targets (G-E).
      for (const d of table.dropTargets) {
        ctx.save();
        ctx.strokeStyle = d.down ? 'rgba(255,79,163,0.28)' : PALETTE.magenta;
        ctx.lineWidth = d.down ? 2 : 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.ax, d.ay);
        ctx.lineTo(d.bx, d.by);
        ctx.stroke();
        const mx = (d.ax + d.bx) * 0.5 + 16;
        const my = (d.ay + d.by) * 0.5;
        ctx.fillStyle = d.down ? '#654059' : '#ffdff0';
        ctx.font = 'bold 11.5px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.letter, mx, my + 4);
        ctx.restore();
      }

      for (const st of table.standupTargets) {
        ctx.save();
        ctx.strokeStyle = st.lit ? PALETTE.emerald : '#73f7b9';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.ax, st.ay);
        ctx.lineTo(st.bx, st.by);
        ctx.stroke();
        const mx = (st.ax + st.bx) * 0.5 - 16;
        const my = (st.ay + st.by) * 0.5;
        ctx.fillStyle = st.lit ? '#eafff3' : PALETTE.emerald;
        ctx.font = 'bold 11.5px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(st.letter, mx, my + 4);
        ctx.restore();
      }

      // 8. Spinner blade indicator.
      const sp = table.spinner;
      const bladeW = Math.abs(Math.cos(sp.angle)) * 10 + 2;
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillRect((sp.ax + sp.bx) * 0.5 - 16, sp.ay - bladeW * 0.5, 32, bladeW);

      // 9. Slingshots.
      for (const s of table.slingshots) {
        ctx.save();
        drawPolygon(ctx, s.pts);
        ctx.fillStyle = s.flash > 0.1 ? 'rgba(255, 79, 163, 0.5)' : 'rgba(26, 36, 70, 0.92)';
        ctx.fill();
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.strokeStyle = s.flash > 0.1 ? '#ffffff' : PALETTE.magenta;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(s.activeEdge.ax, s.activeEdge.ay);
        ctx.lineTo(s.activeEdge.bx, s.activeEdge.by);
        ctx.stroke();
        ctx.restore();
      }

      // 10. Kickback lane & Ball Save center shield.
      ctx.save();
      ctx.fillStyle = state.kickbackLit ? 'rgba(71, 245, 156, 0.28)' : 'rgba(25, 34, 58, 0.5)';
      ctx.strokeStyle = state.kickbackLit ? PALETTE.emerald : '#3f4f73';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(table.kickback.x, table.kickback.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = state.kickbackLit ? '#e4fff0' : '#6b7aa1';
      ctx.font = 'bold 8.5px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('KICK', table.kickback.x, table.kickback.y + 3);

      const saveActive = state.ballSaveTimer > 0 && !state.tilted;
      const saveFlash = saveActive && (state.ballSaveTimer > 3 || Math.sin(timeSec * 16) > 0);
      if (saveFlash) drawGlow(ctx, 342, 772, 42, PALETTE.cyan, 0.35);
      ctx.fillStyle = saveFlash ? 'rgba(61, 245, 230, 0.28)' : 'rgba(12, 18, 36, 0.85)';
      ctx.strokeStyle = saveFlash ? PALETTE.cyan : '#3a4a70';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(342, 772, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = saveFlash ? '#eafffd' : '#6878a0';
      ctx.font = 'bold 8.5px "Courier New", monospace';
      ctx.fillText('BALL', 342, 769);
      ctx.fillText('SAVE', 342, 780);
      ctx.restore();

      // 11. Center multiplier insert lamp.
      const mult = MULTIPLIER_STEPS[state.multIndex];
      ctx.save();
      ctx.fillStyle = 'rgba(13, 19, 40, 0.92)';
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(342, 578, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassBright;
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${mult}X`, 342, 579);
      ctx.restore();

      // 12. Shockwaves, Flippers & Layer-0 Balls.
      for (const sw of state.shockwaves) {
        const progress = 1 - sw.life / 0.35;
        const rad = sw.r + (sw.maxR - sw.r) * progress;
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const f of table.flippers) drawFlipper(f);

      for (const ball of state.balls) {
        if (ball.layer === 0) drawBall(ball, false);
      }

      // 13. Elevated 2.5D Wireform Ramps & Layer-1 Balls.
      drawElevatedRamps(state, timeSec);
      for (const ball of state.balls) {
        if (ball.layer === 1) drawBall(ball, true);
      }

      // 14. Sparks & De-overlapped Floating Score Callouts.
      for (const p of state.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = 'bold 14.5px "Courier New", monospace';
      ctx.textAlign = 'center';
      const placedYs = [];
      for (const pop of state.popups) {
        let drawY = pop.y;
        for (const prevY of placedYs) {
          if (Math.abs(drawY - prevY) < 18) drawY = prevY - 19;
        }
        placedYs.push(drawY);
        ctx.globalAlpha = Math.min(1, pop.life / 0.35);
        ctx.fillStyle = '#040710';
        ctx.fillText(pop.text, pop.x + 1.5, drawY + 1.5);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, drawY);
      }
      ctx.globalAlpha = 1;

      if (state.tilted && state.mode !== MODE_OVER && state.mode !== MODE_TITLE && state.mode !== MODE_PAUSED) {
        ctx.fillStyle = 'rgba(255, 59, 92, 0.88)';
        ctx.font = 'bold 38px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('TILT', 342, 430);
      }

      ctx.restore();
    },
  };
}

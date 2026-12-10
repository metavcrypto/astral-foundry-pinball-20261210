// Layered Art Deco Canvas 2D renderer with static offscreen playfield cache, animated lamps, and elevated ramps.
import { MODE_OVER, MODE_PAUSED, MODE_TITLE, MULTIPLIER_STEPS, PALETTE, TABLE } from './config.js';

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
  ctx.lineTo(0, size * 0.12);
  ctx.lineTo(-size * 0.78, size * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function createStaticBoardLayer(table) {
  const off = document.createElement('canvas');
  off.width = table.width;
  off.height = table.height;
  const ctx = off.getContext('2d');

  // Deep midnight-indigo lacquered wood playfield.
  const bg = ctx.createLinearGradient(0, 0, 0, table.height);
  bg.addColorStop(0, '#091026');
  bg.addColorStop(0.48, '#0c1634');
  bg.addColorStop(1, '#060a18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, table.width, table.height);

  // Subtle celestial radial nebula glow behind bumpers and center medallion.
  const neb = ctx.createRadialGradient(255, 290, 20, 255, 320, 280);
  neb.addColorStop(0, 'rgba(61, 245, 230, 0.16)');
  neb.addColorStop(0.5, 'rgba(255, 79, 163, 0.08)');
  neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, table.width, table.height);

  // Art Deco astrolabe rings and radiating golden sunbeams on the playfield floor.
  ctx.save();
  ctx.strokeStyle = 'rgba(244, 203, 104, 0.18)';
  ctx.lineWidth = 1.3;
  for (const r of [72, 118, 174, 224]) {
    ctx.beginPath();
    ctx.arc(262, 468, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(262 + Math.cos(a) * 62, 468 + Math.sin(a) * 62);
    ctx.lineTo(262 + Math.cos(a) * 230, 468 + Math.sin(a) * 230);
    ctx.stroke();
  }
  ctx.restore();

  // Center Art Deco Foundry emblem printed onto the playfield.
  ctx.save();
  ctx.fillStyle = 'rgba(244, 203, 104, 0.22)';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ASTRAL FOUNDRY', 262, 464);
  ctx.fillStyle = 'rgba(61, 245, 230, 0.3)';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.fillText('CELESTIAL FORGE · LOCK FOR SUPERNOVA', 262, 482);
  ctx.restore();

  // Shooter lane groove floor & wall markings.
  ctx.fillStyle = 'rgba(5, 9, 20, 0.85)';
  ctx.fillRect(505, 214, 42, 594);
  ctx.strokeStyle = 'rgba(244, 203, 104, 0.35)';
  ctx.lineWidth = 1;
  for (let y = 260; y < 740; y += 26) {
    ctx.beginPath();
    ctx.moveTo(514, y);
    ctx.lineTo(538, y);
    ctx.stroke();
  }

  // Lower apron panels flanking the central drain.
  ctx.save();
  ctx.fillStyle = '#090e1d';
  ctx.strokeStyle = PALETTE.brassMid;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(22, 694);
  ctx.lineTo(170, 794);
  ctx.lineTo(170, 840);
  ctx.lineTo(22, 840);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(504, 694);
  ctx.lineTo(356, 794);
  ctx.lineTo(356, 840);
  ctx.lineTo(504, 840);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(246, 207, 108, 0.52)';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('OUTLANE', 88, 798);
  ctx.fillText('LOCK & DRAIN', 436, 798);
  ctx.restore();

  // Static metal walls & rails.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const w of table.walls) {
    ctx.strokeStyle = w.kind === 'rail' ? '#95b2e0' : PALETTE.brassBright;
    ctx.lineWidth = w.kind === 'rail' ? 4 : 5.5;
    ctx.beginPath();
    ctx.moveTo(w.ax, w.ay);
    ctx.lineTo(w.bx, w.by);
    ctx.stroke();

    ctx.strokeStyle = '#3a290b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w.ax, w.ay);
    ctx.lineTo(w.bx, w.by);
    ctx.stroke();
  }

  // Metallic guide posts.
  for (const p of table.posts) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.rubberRed;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 0.56, 0, Math.PI * 2);
    ctx.fill();
  }

  return off;
}

export function createRenderer(canvas, table) {
  const ctx = canvas.getContext('2d');
  const staticBoard = createStaticBoardLayer(table);

  function drawBall(ball, elevated = false) {
    // Motion trail.
    for (let i = ball.trail.length - 1; i >= 1; i -= 1) {
      const pt = ball.trail[i];
      const frac = 1 - i / ball.trail.length;
      ctx.fillStyle = elevated
        ? `rgba(61, 245, 230, ${frac * 0.25})`
        : `rgba(244, 203, 104, ${frac * 0.22})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ball.r * (0.45 + frac * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }

    const r = elevated ? ball.r * 1.12 : ball.r;
    // Drop shadow.
    ctx.fillStyle = elevated ? 'rgba(0, 0, 0, 0.48)' : 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.arc(ball.x + (elevated ? 6 : 2.5), ball.y + (elevated ? 10 : 3.5), r, 0, Math.PI * 2);
    ctx.fill();

    // Chrome steel sphere gradient.
    const grad = ctx.createRadialGradient(ball.x - r * 0.34, ball.y - r * 0.36, r * 0.1, ball.x, ball.y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.32, '#dce7ff');
    grad.addColorStop(0.75, '#6c7c9e');
    grad.addColorStop(1, '#20293d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1;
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
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.arc(f.pivotX + 2, f.pivotY + 4, f.baseR + 1, 0, Math.PI * 2);
    ctx.arc(tipX + 2, tipY + 4, f.tipR + 1, 0, Math.PI * 2);
    ctx.fill();

    // Outer rubber sleeve.
    ctx.fillStyle = PALETTE.rubberRed;
    ctx.beginPath();
    ctx.moveTo(f.pivotX + nx * f.baseR, f.pivotY + ny * f.baseR);
    ctx.lineTo(tipX + nx * f.tipR, tipY + ny * f.tipR);
    ctx.arc(tipX, tipY, f.tipR, f.angle + Math.PI / 2, f.angle - Math.PI / 2, true);
    ctx.lineTo(f.pivotX - nx * f.baseR, f.pivotY - ny * f.baseR);
    ctx.arc(f.pivotX, f.pivotY, f.baseR, f.angle - Math.PI / 2, f.angle + Math.PI / 2, true);
    ctx.closePath();
    ctx.fill();

    // Inner brass spine.
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(f.pivotX + nx * (f.baseR * 0.58), f.pivotY + ny * (f.baseR * 0.58));
    ctx.lineTo(tipX + nx * (f.tipR * 0.52), tipY + ny * (f.tipR * 0.52));
    ctx.lineTo(tipX - nx * (f.tipR * 0.52), tipY - ny * (f.tipR * 0.52));
    ctx.lineTo(f.pivotX - nx * (f.baseR * 0.58), f.pivotY - ny * (f.baseR * 0.58));
    ctx.closePath();
    ctx.fill();

    // Pivot cap.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(f.pivotX, f.pivotY, f.baseR * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawElevatedRamps(state, timeSec) {
    for (const ramp of table.ramps) {
      const isJackpot = state.multiballActive && state.jackpotLit;
      const baseColor = ramp.color;
      const arrowColor = isJackpot ? PALETTE.brassBright : ramp.color;
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 6);

      // Semi-transparent glass ramp deck & double wireform rails.
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ramp.path[0].x, ramp.path[0].y);
      for (let i = 1; i < ramp.path.length; i += 1) {
        ctx.lineTo(ramp.path[i].x, ramp.path[i].y);
      }
      ctx.strokeStyle = isJackpot ? 'rgba(246, 207, 108, 0.16)' : 'rgba(61, 245, 230, 0.13)';
      ctx.lineWidth = 24;
      ctx.stroke();

      // Glowing outer neon rails.
      ctx.strokeStyle = baseColor;
      ctx.globalAlpha = 0.55 + ramp.flash * 0.45;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Animated chase chevrons along ramp path.
      for (let i = 0; i < ramp.path.length - 1; i += 1) {
        const p0 = ramp.path[i];
        const p1 = ramp.path[i + 1];
        const mx = (p0.x + p1.x) * 0.5;
        const my = (p0.y + p1.y) * 0.5;
        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
        const phase = ((timeSec * 4 - i * 0.35) % 1 + 1) % 1;
        drawChevronArrow(ctx, mx, my, ang, 6.5, arrowColor, 0.4 + 0.6 * (1 - phase) * pulse);
      }

      // Ramp entry gate arch sign.
      ctx.globalAlpha = 1;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.arc(ramp.entry.x, ramp.entry.y, 17, 0, Math.PI * 2);
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawChevronArrow(ctx, ramp.entry.x, ramp.entry.y + 34, -0.15, 9, baseColor, 0.65 + 0.35 * pulse);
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

      // 1. Pre-rendered playfield floor & static walls.
      ctx.drawImage(staticBoard, 0, 0);

      // 2. Plunger compressed spring inside shooter lane.
      const springTop = 794 + state.plungerPower * 15;
      const springBot = 824;
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const coils = 6;
      for (let i = 0; i <= coils; i += 1) {
        const sy = springTop + ((springBot - springTop) * i) / coils;
        const sx = i % 2 === 0 ? 518 : 536;
        if (i === 0) ctx.moveTo(527, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.fillStyle = PALETTE.rubberRed;
      ctx.fillRect(514, springTop - 5, 26, 6);

      // One-way gate wire at shooter exit.
      ctx.strokeStyle = PALETTE.cyan;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(table.oneWayGate.ax, table.oneWayGate.ay);
      ctx.lineTo(table.oneWayGate.bx, table.oneWayGate.by);
      ctx.stroke();
      ctx.setLineDash([]);

      // 3. Playfield guide arrows (left ramp, right ramp, central crucible lock).
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 5.2);
      drawChevronArrow(ctx, 134, 384, -0.25, 11, PALETTE.cyan, pulse);
      drawChevronArrow(ctx, 122, 344, -0.25, 9, PALETTE.cyan, 0.7);
      drawChevronArrow(ctx, 354, 376, 0.2, 11, PALETTE.magenta, pulse);
      drawChevronArrow(ctx, 362, 336, 0.2, 9, PALETTE.magenta, 0.7);
      drawChevronArrow(
        ctx,
        190,
        336,
        -0.55,
        11,
        state.lockLit || state.superJackpotLit ? PALETTE.brassBright : '#55658e',
        state.lockLit || state.superJackpotLit ? 0.95 : 0.45,
      );

      // 4. Top A-R-C Rollover lanes.
      for (let i = 0; i < table.rollovers.length; i += 1) {
        const r = table.rollovers[i];
        const skillLit = state.skillShotActive && i === state.skillShotIndex && Math.sin(timeSec * 12) > 0;
        const lit = r.lit || skillLit || r.flash > 0.1;
        ctx.fillStyle = lit ? 'rgba(61, 245, 230, 0.35)' : 'rgba(13, 21, 44, 0.9)';
        ctx.strokeStyle = lit ? PALETTE.cyan : '#43537d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = lit ? '#ffffff' : '#8091ba';
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(r.letter, r.x, r.y + 1);
      }

      // 5. Crucible Magnetic Saucer.
      const sc = table.saucer;
      const saucerGlow = state.lockLit || state.superJackpotLit || sc.heldBallId !== null;
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.rotate(timeSec * (saucerGlow ? 2.4 : 0.7));
      ctx.strokeStyle = saucerGlow ? PALETTE.brassBright : PALETTE.amber;
      ctx.lineWidth = saucerGlow ? 3 : 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * (sc.r + 6);
        const py = Math.sin(a) * (sc.r + 6);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      const scGrad = ctx.createRadialGradient(sc.x, sc.y, 2, sc.x, sc.y, sc.r);
      scGrad.addColorStop(0, saucerGlow ? '#fff4bd' : '#ffb638');
      scGrad.addColorStop(0.65, '#7c3f06');
      scGrad.addColorStop(1, '#120804');
      ctx.fillStyle = scGrad;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d1';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state.superJackpotLit ? 'SUPER' : state.lockLit ? 'LOCK' : 'CRUCIBLE', sc.x, sc.y + sc.r + 16);

      // 6. Three Starcore Pop Bumpers.
      for (const b of table.bumpers) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(b.scale, b.scale);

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

        // Inner star core.
        ctx.fillStyle = b.flash > 0.1 ? '#ff4fa3' : '#101a38';
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.56, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff6dc';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, 0, 0.5);
        ctx.restore();
      }

      // 7. Drop Targets (F-O-R) & Standup Targets (G-E).
      for (const d of table.dropTargets) {
        ctx.save();
        ctx.strokeStyle = d.down ? 'rgba(255,79,163,0.28)' : PALETTE.magenta;
        ctx.lineWidth = d.down ? 2 : 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.ax, d.ay);
        ctx.lineTo(d.bx, d.by);
        ctx.stroke();
        const mx = (d.ax + d.bx) * 0.5 + 15;
        const my = (d.ay + d.by) * 0.5;
        ctx.fillStyle = d.down ? '#654059' : '#ffdff0';
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.letter, mx, my + 4);
        ctx.restore();
      }

      for (const st of table.standupTargets) {
        ctx.save();
        ctx.strokeStyle = st.lit ? PALETTE.emerald : '#73f7b9';
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.ax, st.ay);
        ctx.lineTo(st.bx, st.by);
        ctx.stroke();
        const mx = (st.ax + st.bx) * 0.5 - 15;
        const my = (st.ay + st.by) * 0.5;
        ctx.fillStyle = st.lit ? '#eafff3' : PALETTE.emerald;
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(st.letter, mx, my + 4);
        ctx.restore();
      }

      // 8. Spinner blade indicator.
      const sp = table.spinner;
      const bladeW = Math.abs(Math.cos(sp.angle)) * 10 + 2;
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillRect((sp.ax + sp.bx) * 0.5 - 14, sp.ay - bladeW * 0.5, 28, bladeW);

      // 9. Slingshots.
      for (const s of table.slingshots) {
        ctx.save();
        drawPolygon(ctx, s.pts);
        ctx.fillStyle = s.flash > 0.1 ? 'rgba(255, 79, 163, 0.48)' : 'rgba(26, 36, 70, 0.92)';
        ctx.fill();
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Elastic kicker face highlight.
        ctx.strokeStyle = s.flash > 0.1 ? '#ffffff' : PALETTE.magenta;
        ctx.lineWidth = 4;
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
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(table.kickback.x, table.kickback.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = state.kickbackLit ? '#e4fff0' : '#6b7aa1';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('KICK', table.kickback.x, table.kickback.y + 3);

      const saveActive = state.ballSaveTimer > 0 && !state.tilted;
      const saveFlash = saveActive && (state.ballSaveTimer > 3 || Math.sin(timeSec * 16) > 0);
      ctx.fillStyle = saveFlash ? 'rgba(61, 245, 230, 0.25)' : 'rgba(12, 18, 36, 0.85)';
      ctx.strokeStyle = saveFlash ? PALETTE.cyan : '#3a4a70';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(263, 772, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = saveFlash ? '#eafffd' : '#6878a0';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('BALL', 263, 769);
      ctx.fillText('SAVE', 263, 780);
      ctx.restore();

      // 11. Center multiplier ring lamp on playfield.
      const mult = MULTIPLIER_STEPS[state.multIndex];
      ctx.save();
      ctx.fillStyle = 'rgba(13, 19, 40, 0.9)';
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(263, 558, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassBright;
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${mult}X`, 263, 559);
      ctx.restore();

      // 12. Shockwaves & Layer-0 Balls.
      for (const sw of state.shockwaves) {
        const progress = 1 - sw.life / 0.35;
        const rad = sw.r + (sw.maxR - sw.r) * progress;
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const f of table.flippers) drawFlipper(f);

      for (const ball of state.balls) {
        if (ball.layer === 0) drawBall(ball, false);
      }

      // 13. Elevated Ramps & Layer-1 Balls rendered cleanly OVER playfield elements.
      drawElevatedRamps(state, timeSec);
      for (const ball of state.balls) {
        if (ball.layer === 1) drawBall(ball, true);
      }

      // 14. Sparks & Floating Score Callouts.
      for (const p of state.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'center';
      for (const pop of state.popups) {
        ctx.globalAlpha = Math.min(1, pop.life / 0.35);
        ctx.fillStyle = '#050814';
        ctx.fillText(pop.text, pop.x + 1.5, pop.y + 1.5);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      // Subtle tilt banner directly across playfield if tilted.
      if (state.tilted && state.mode !== MODE_OVER && state.mode !== MODE_TITLE && state.mode !== MODE_PAUSED) {
        ctx.fillStyle = 'rgba(255, 59, 92, 0.85)';
        ctx.font = 'bold 34px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('TILT', 262, 428);
      }

      ctx.restore();
    },
  };
}

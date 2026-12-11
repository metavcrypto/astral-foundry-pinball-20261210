// Clean minimalist 3D perspective pinball renderer: open sightlines, crisp 3D toys, subtle lighting.
import { MODE_OVER, MODE_PAUSED, MODE_TITLE, MULTIPLIER_STEPS, PALETTE } from './config.js';
import { CANVAS_H, CANVAS_W, createCamera3D } from './camera3d.js';
import { createBaked3DCabinet } from './artwork.js';

function rampElevation(index, total) {
  if (total <= 1) return 20;
  const t = index / (total - 1);
  if (t < 0.14) return 4 + (t / 0.14) * 26;
  if (t > 0.84) return 30 - ((t - 0.84) / 0.16) * 24;
  return 30 + Math.sin(t * Math.PI) * 10;
}

function drawGlow(ctx, sx, sy, r, color, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas, table) {
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  const cam = createCamera3D();
  const bakedCabinet = createBaked3DCabinet(table, cam);

  function drawStar5(x, y, rOuter, rInner, rot, fillStyle, strokeStyle) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHolidayFairyLights(timeSec, blizzard) {
    // Festive twinkling fairy-light string garland along the top arch & side cabinet rails!
    const bulbs = [];
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const a = Math.PI + t * Math.PI;
      bulbs.push({ x: 365 + Math.cos(a) * 336, y: 248 + Math.sin(a) * 218, z: 22 });
    }
    for (let y = 285; y <= 670; y += 55) {
      bulbs.push({ x: 26, y, z: 24 });
      bulbs.push({ x: 658, y, z: 24 });
    }
    const colors = blizzard
      ? ['#9cf6ff', '#ffffff', '#5cc8ff', '#d6f8ff']
      : ['#ff3b5c', '#ffd966', '#3ef298', '#7ef2ff'];

    for (let i = 0; i < bulbs.length; i += 1) {
      const b = bulbs[i];
      const p = cam.project(b.x, b.y, b.z);
      const col = colors[i % colors.length];
      const twinkle = 0.65 + 0.35 * Math.sin(timeSec * 5 + i * 1.1);
      drawGlow(ctx, p.x, p.y, 18 * p.scale, col, 0.42 * twinkle);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.8 * p.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x - 1, p.y - 1, 1.5 * p.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSnowfall(timeSec, heavy) {
    const count = heavy ? 64 : 22;
    ctx.save();
    for (let i = 0; i < count; i += 1) {
      const sx = ((i * 137 + timeSec * (heavy ? 55 : 18) * (i % 2 === 0 ? 1 : -0.6)) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const sy = ((i * 91 + timeSec * (heavy ? 110 : 32) + (i % 7) * 40) % (CANVAS_H - 90)) + 52;
      const r = heavy ? 1.8 + (i % 4) * 0.9 : 1.2 + (i % 3) * 0.6;
      ctx.fillStyle = `rgba(255, 255, 255, ${heavy ? 0.45 + (i % 4) * 0.12 : 0.25 + (i % 3) * 0.1})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawChevron3D(x, y, z, angle, size, color, alpha = 1) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const local = [
      { x: 0, y: -size },
      { x: size * 0.85, y: size * 0.56 },
      { x: 0, y: size * 0.16 },
      { x: -size * 0.85, y: size * 0.56 },
    ];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let i = 0; i < local.length; i += 1) {
      const wx = x + local[i].x * cos - local[i].y * sin;
      const wy = y + local[i].x * sin + local[i].y * cos;
      const p = cam.project(wx, wy, z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawInsertPill3D(x, y, w, h, label, lit, color) {
    const p = cam.project(x, y, 0.8);
    const sw = w * p.scale;
    const sh = h * p.scale * cam.cosT;
    if (lit) drawGlow(ctx, p.x, p.y, sw * 0.85, color, 0.42);
    ctx.save();
    ctx.fillStyle = lit ? color : 'rgba(10, 16, 34, 0.84)';
    ctx.globalAlpha = lit ? 0.28 : 0.9;
    ctx.beginPath();
    ctx.roundRect(p.x - sw * 0.5, p.y - sh * 0.5, sw, sh, 5 * p.scale);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = lit ? color : 'rgba(130, 150, 195, 0.45)';
    ctx.lineWidth = lit ? 2 : 1.2;
    ctx.stroke();

    ctx.fillStyle = lit ? '#ffffff' : '#7d8eb5';
    ctx.font = `800 ${Math.round(9.5 * p.scale)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, p.x, p.y + 0.5);
    ctx.restore();
  }

  function drawPost3D(x, y, r, isCenter = false) {
    cam.drawEllipseAt(ctx, x + 2.5, y + 3.5, r * 1.12, 0, 'rgba(0, 0, 0, 0.42)');
    if (isCenter) {
      const pc = cam.project(x, y, 8);
      drawGlow(ctx, pc.x, pc.y, 26 * pc.scale, PALETTE.emerald, 0.36);
    }
    cam.drawCylinder3D(
      ctx,
      x,
      y,
      r * 1.08,
      r * 0.92,
      0,
      isCenter ? 16 : 14,
      isCenter ? '#22b878' : '#b88b34',
      isCenter ? '#d6ffeb' : '#fff2cb',
      isCenter ? '#0e5c3a' : '#6b4914',
    );
  }

  function drawFlipper3D(f) {
    const cos = Math.cos(f.angle);
    const sin = Math.sin(f.angle);
    const tipX = f.pivotX + cos * f.length;
    const tipY = f.pivotY + sin * f.length;
    const nx = -sin;
    const ny = cos;

    const poly = (rScale, zVal, dx = 0, dy = 0) => {
      const br = f.baseR * 1.3 * rScale;
      const tr = f.tipR * 0.95 * rScale;
      const pts = [
        { x: f.pivotX + dx + nx * br, y: f.pivotY + dy + ny * br },
        { x: tipX + dx + nx * tr, y: tipY + dy + ny * tr },
        { x: tipX + dx + cos * tr * 0.9, y: tipY + dy + sin * tr * 0.9 },
        { x: tipX + dx - nx * tr, y: tipY + dy - ny * tr },
        { x: f.pivotX + dx - nx * br, y: f.pivotY + dy - ny * br },
        { x: f.pivotX + dx - cos * br * 0.9, y: f.pivotY + dy - sin * br * 0.9 },
      ];
      cam.tracePoly(ctx, pts, zVal);
    };

    ctx.save();
    poly(1.06, 0, 3.5, 5);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fill();

    for (let z = 2; z <= 12; z += 3) {
      poly(1.04, z);
      ctx.fillStyle = z < 6 ? '#8e1b2f' : '#d42a45';
      ctx.fill();
    }

    // Classic tapered flipper: red rubber ring, white plastic bat on top.
    poly(1.0, 14);
    ctx.fillStyle = '#e8334f';
    ctx.fill();
    poly(0.64, 15.5);
    const pPivot = cam.project(f.pivotX, f.pivotY, 15.5);
    const pTip = cam.project(tipX, tipY, 15.5);
    const topGrad = ctx.createLinearGradient(pPivot.x, pPivot.y, pTip.x, pTip.y);
    topGrad.addColorStop(0, '#ffffff');
    topGrad.addColorStop(0.7, '#f1f4fa');
    topGrad.addColorStop(1, '#c9d2e4');
    ctx.fillStyle = topGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 20, 40, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();

    cam.drawEllipseAt(ctx, f.pivotX, f.pivotY, f.baseR * 0.55, 16.5, '#e8334f', '#ffffff', 1.4);
    cam.drawEllipseAt(ctx, f.pivotX, f.pivotY, f.baseR * 0.22, 17, '#ffffff', null);
    ctx.restore();
  }

  function drawSlingshot3D(s) {
    const pts = s.pts;
    const hit = s.flash > 0.1;
    ctx.save();
    cam.tracePoly(
      ctx,
      pts.map((p) => ({ x: p.x + 4, y: p.y + 6 })),
      0,
    );
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.fill();

    cam.tracePoly(ctx, pts, 8);
    ctx.strokeStyle = hit ? '#ffffff' : PALETTE.rubberRed;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    cam.tracePoly(ctx, pts, 14);
    ctx.fillStyle = hit ? '#ff94a8' : '#7a1528';
    ctx.fill();
    ctx.strokeStyle = hit ? '#ffffff' : PALETTE.brassBright;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    for (const pt of pts) drawPost3D(pt.x, pt.y, 4.6);
    ctx.restore();
  }

  function drawBumper3D(b) {
    const flash = b.flash;
    const pulseR = b.r * (1 + flash * 0.12);
    const pBase = cam.project(b.x, b.y, 0);

    drawGlow(ctx, pBase.x, pBase.y, pulseR * 3.2 * pBase.scale, flash > 0.15 ? '#ffffff' : PALETTE.amber, 0.38 + flash * 0.4);
    drawGlow(ctx, pBase.x, pBase.y - 8 * pBase.scale, pulseR * 1.6 * pBase.scale, flash > 0.15 ? '#ffffff' : '#ffe6a0', 0.30 + flash * 0.4);
    cam.drawEllipseAt(ctx, b.x + 4, b.y + 6, pulseR * 1.1, 0, 'rgba(0, 0, 0, 0.45)');

    // Classic holiday ornament colors: Ruby Red (HO!), Warm Gold (STAR), Emerald-Mint (BELL).
    const bodyColors = [
      { lo: '#7c0c1e', mid: '#e82948', hi: '#ffc6d0' },
      { lo: '#8c5a08', mid: '#f8be3a', hi: '#fff4c2' },
      { lo: '#0b5e46', mid: '#26d99a', hi: '#c8ffeb' },
    ];
    const pal = bodyColors[b.id % bodyColors.length];

    cam.drawCylinder3D(
      ctx,
      b.x,
      b.y,
      pulseR * 1.06,
      pulseR * 1.0,
      2,
      20,
      (c, pb, _pt, rxb) => {
        const g = c.createLinearGradient(pb.x - rxb, 0, pb.x + rxb, 0);
        g.addColorStop(0, pal.lo);
        g.addColorStop(0.4, flash > 0.15 ? '#ffffff' : pal.hi);
        g.addColorStop(1, pal.lo);
        return g;
      },
      pal.mid,
      '#fff4d2',
    );

    const capTop = cam.project(b.x, b.y, 24);
    const capR = pulseR * 0.92 * capTop.scale;
    const capGrad = ctx.createRadialGradient(capTop.x - capR * 0.3, capTop.y - capR * 0.3, 2, capTop.x, capTop.y, capR);
    capGrad.addColorStop(0, '#ffffff');
    capGrad.addColorStop(0.35, pal.hi);
    capGrad.addColorStop(0.85, pal.mid);
    capGrad.addColorStop(1, pal.lo);

    cam.drawEllipseAt(ctx, b.x, b.y, pulseR * 0.94, 24, capGrad, '#ffefc0', 2);

    ctx.save();
    ctx.fillStyle = '#140c18';
    ctx.font = `900 ${Math.round(10.5 * capTop.scale)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, capTop.x, capTop.y + 0.5);
    ctx.restore();
  }

  function drawCitadel3D(state, timeSec) {
    const c = table.citadel;
    const breached = table.citadelShields.every((s) => !s.intact);
    const activeGlow = breached || state.superJackpotLit || state.lockLit;
    const pBase = cam.project(c.x, c.y, 0);

    drawGlow(ctx, pBase.x, pBase.y, 92 * pBase.scale, breached ? '#ff8c38' : PALETTE.amber, activeGlow ? 0.44 : 0.20);
    cam.drawEllipseAt(ctx, c.x + 6, c.y + 9, c.r * 1.18, 0, 'rgba(0, 0, 0, 0.50)');

    // Clean octagonal brass pedestal.
    const octPts = (radius, angleOffset) => {
      const arr = [];
      for (let i = 0; i < 8; i += 1) {
        const a = angleOffset + (i / 8) * Math.PI * 2;
        arr.push({ x: c.x + Math.cos(a) * radius, y: c.y + Math.sin(a) * radius });
      }
      return arr;
    };

    const rot = timeSec * (breached ? 1.2 : 0.35);
    const baseOct = octPts(c.r * 1.04, rot);
    const midOct = octPts(c.r * 0.94, rot);
    for (let i = 0; i < 8; i += 1) {
      const j = (i + 1) % 8;
      if (baseOct[i].y + baseOct[j].y >= c.y * 2 - 16) {
        const b0 = cam.project(baseOct[i].x, baseOct[i].y, 0);
        const b1 = cam.project(baseOct[j].x, baseOct[j].y, 0);
        const t1 = cam.project(midOct[j].x, midOct[j].y, 18);
        const t0 = cam.project(midOct[i].x, midOct[i].y, 18);
        cam.fillQuad3D(ctx, b0, b1, t1, t0, i % 2 === 0 ? '#382a18' : '#584122', PALETTE.brassBright, 1.2);
      }
    }

    cam.tracePoly(ctx, midOct, 18);
    ctx.fillStyle = '#18213e';
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing Golden Christmas Star sitting proudly inside the Star Vault!
    const pCore = cam.project(c.x, c.y, 22);
    const coreGrad = ctx.createRadialGradient(pCore.x, pCore.y, 2, pCore.x, pCore.y, (table.saucer.r + 3) * pCore.scale);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.36, breached ? '#ffe070' : '#ffb638');
    coreGrad.addColorStop(0.8, breached ? '#ff5822' : '#8a4308');
    coreGrad.addColorStop(1, '#1a0c06');
    cam.drawEllipseAt(ctx, c.x, c.y, table.saucer.r + 2, 22, coreGrad, '#fff3c4', 2);
    drawStar5(pCore.x, pCore.y - 2 * pCore.scale, 15 * pCore.scale, 6.5 * pCore.scale, timeSec * (breached ? 1.4 : 0.3), '#fff5c0', '#c47b14');

    // 3 Clean 3D Destructible Shield Plates.
    for (const sh of table.citadelShields) {
      ctx.save();
      if (sh.intact) {
        const hit = sh.flash > 0.1;
        cam.drawExtrudedWall(
          ctx,
          sh.ax,
          sh.ay,
          sh.bx,
          sh.by,
          0,
          20,
          hit ? '#ffffff' : 'rgba(61, 245, 230, 0.78)',
          hit ? '#ffffff' : '#e0fffd',
          3.2,
        );
      } else {
        const p0 = cam.project(sh.ax, sh.ay, 1);
        const p1 = cam.project(sh.bx, sh.by, 1);
        ctx.strokeStyle = 'rgba(255, 130, 76, 0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawMagnaFlux3D(timeSec) {
    const mf = table.magnaFlux;
    const engaged = mf.active || mf.heldBallId !== null;
    const pc = cam.project(mf.x, mf.y, 4);

    if (engaged) drawGlow(ctx, pc.x, pc.y, 68 * pc.scale, PALETTE.cyan, 0.52);

    cam.drawEllipseAt(
      ctx,
      mf.x,
      mf.y,
      mf.r * 0.92,
      2,
      engaged ? 'rgba(61, 245, 230, 0.24)' : 'rgba(14, 24, 52, 0.85)',
      engaged ? '#d6fffd' : '#a87232',
      2.4,
    );
    cam.drawEllipseAt(ctx, mf.x, mf.y, mf.r * 0.45, 3, engaged ? PALETTE.cyan : '#223664', '#ffffff', 1.1);

    if (engaged) {
      ctx.save();
      ctx.strokeStyle = '#d6fffd';
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k += 1) {
        const a0 = timeSec * 11 + (k * Math.PI) / 2;
        const pOut = cam.project(mf.x + Math.cos(a0) * mf.r * 0.9, mf.y + Math.sin(a0) * mf.r * 0.9, 5);
        ctx.beginPath();
        ctx.moveTo(pc.x, pc.y - 3);
        ctx.lineTo(pOut.x, pOut.y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawElevatedRamps3D(state) {
    for (const ramp of table.ramps) {
      const isJackpot = state.multiballActive && state.jackpotLit;
      const railColor = isJackpot ? PALETTE.brassBright : ramp.color;
      const pts = ramp.path;
      const n = pts.length;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Soft cast shadow on playfield.
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const z = rampElevation(i, n);
        const ps = cam.project(pts[i].x + z * 0.18, pts[i].y + z * 0.26, 0);
        if (i === 0) ctx.moveTo(ps.x, ps.y);
        else ctx.lineTo(ps.x, ps.y);
      }
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.30)';
      ctx.lineWidth = 18;
      ctx.stroke();

      // Subtle tinted track deck.
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const z = rampElevation(i, n);
        const p = cam.project(pts[i].x, pts[i].y, z);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = isJackpot ? 'rgba(246, 207, 108, 0.18)' : (ramp.id === 'nebula-arch' ? 'rgba(61, 245, 230, 0.13)' : 'rgba(255, 79, 163, 0.13)');
      ctx.lineWidth = 20;
      ctx.stroke();

      // Clean twin stainless-steel wireform rails.
      for (const side of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i < n; i += 1) {
          const prev = pts[Math.max(0, i - 1)];
          const next = pts[Math.min(n - 1, i + 1)];
          const dx = next.x - prev.x;
          const dy = next.y - prev.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 9.5 * side;
          const ny = (dx / len) * 9.5 * side;
          const z = rampElevation(i, n) + 5;
          const p = cam.project(pts[i].x + nx, pts[i].y + ny, z);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = railColor;
        ctx.globalAlpha = 0.72 + ramp.flash * 0.28;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Clean illuminated ramp entry hoop.
      cam.drawEllipseAt(ctx, ramp.entry.x, ramp.entry.y, 19, 14, null, railColor, 2.8);
      ctx.restore();
    }
  }

  function drawBall3D(ball, elevated = false) {
    const zBall = elevated ? 36 : ball.r;

    for (let i = ball.trail.length - 1; i >= 1; i -= 1) {
      const pt = ball.trail[i];
      const frac = 1 - i / ball.trail.length;
      const pTrail = cam.project(pt.x, pt.y, zBall);
      ctx.fillStyle = elevated
        ? `rgba(61, 245, 230, ${frac * 0.34})`
        : `rgba(255, 224, 130, ${frac * 0.28})`;
      ctx.beginPath();
      ctx.arc(pTrail.x, pTrail.y, ball.r * pTrail.scale * (0.42 + frac * 0.48), 0, Math.PI * 2);
      ctx.fill();
    }

    cam.drawEllipseAt(
      ctx,
      ball.x + (elevated ? 10 : 3.5),
      ball.y + (elevated ? 14 : 5),
      ball.r * (elevated ? 1.12 : 1.0),
      0,
      'rgba(0, 0, 0, 0.45)',
    );

    const pb = cam.project(ball.x, ball.y, zBall);
    const r = ball.r * pb.scale * (elevated ? 1.06 : 1.02);

    const grad = ctx.createRadialGradient(pb.x - r * 0.34, pb.y - r * 0.36, r * 0.06, pb.x, pb.y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, '#f0f6ff');
    grad.addColorStop(0.65, '#8ca2ca');
    grad.addColorStop(1, '#1d2842');

    ctx.beginPath();
    ctx.arc(pb.x, pb.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  return {
    render(state, timeSec) {
      ctx.save();
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      if (state.shakeTimer > 0) {
        const mag = state.shakeMagnitude * Math.min(1, state.shakeTimer * 8);
        ctx.translate(Math.sin(timeSec * 92) * mag, Math.cos(timeSec * 116) * mag * 0.7);
      }

      // Dynamic cinematic camera zoom (e.g. during dramatic Ice Shield Shatter close-up!).
      if (state.cameraZoom && state.cameraZoom > 1.01) {
        const zf = state.cameraZoom;
        const fx = state.cameraFocusX ?? CANVAS_W * 0.5;
        const fy = state.cameraFocusY ?? 290;
        ctx.translate(CANVAS_W * 0.5, CANVAS_H * 0.5);
        ctx.scale(zf, zf);
        ctx.translate(-fx, -fy);
      }

      // 1. Clean 3D perspective cabinet & festive Christmas playfield.
      ctx.drawImage(bakedCabinet, 0, 0);

      // 2. Differentiated Holiday Lighting Moods:
      //    - Blizzard Mode (5-ball frost): Arctic Ice-Blue aurora wash
      //    - Wizard 16X Mode: Radiant Golden spotlight beams & crimson festive aura
      //    - Breach Moment: Fiery molten gold burst
      const isBlizzardMood = state.visualMood === 'blizzard' || (state.multiballActive && state.balls.length >= 5 && state.wizardTimer <= 0);
      const isWizardMood = state.visualMood === 'wizard' || state.wizardTimer > 0;
      const isBreachMood = state.visualMood === 'breach';

      if (isBlizzardMood) {
        const frost = ctx.createRadialGradient(CANVAS_W * 0.5, 360, 40, CANVAS_W * 0.5, 420, 460);
        frost.addColorStop(0, 'rgba(130, 238, 255, 0.34)');
        frost.addColorStop(0.55, 'rgba(30, 128, 215, 0.28)');
        frost.addColorStop(1, 'rgba(8, 24, 56, 0.35)');
        ctx.fillStyle = frost;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      } else if (isWizardMood) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let k = -2; k <= 2; k += 1) {
          const beam = ctx.createLinearGradient(CANVAS_W * 0.5, 132, CANVAS_W * 0.5 + k * 170, 780);
          beam.addColorStop(0, 'rgba(255, 224, 112, 0.22)');
          beam.addColorStop(0.65, 'rgba(255, 130, 66, 0.08)');
          beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(CANVAS_W * 0.5 - 24, 132);
          ctx.lineTo(CANVAS_W * 0.5 + 24, 132);
          ctx.lineTo(CANVAS_W * 0.5 + k * 170 + 85, 780);
          ctx.lineTo(CANVAS_W * 0.5 + k * 170 - 85, 780);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (isBreachMood) {
        const fire = ctx.createRadialGradient(CANVAS_W * 0.46, 260, 18, CANVAS_W * 0.46, 280, 320);
        fire.addColorStop(0, 'rgba(255, 210, 96, 0.38)');
        fire.addColorStop(0.5, 'rgba(225, 42, 72, 0.22)');
        fire.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = fire;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Twinkling Christmas Fairy-Light String Garland around the cabinet arch!
      drawHolidayFairyLights(timeSec, isBlizzardMood);

      // 3. High-Density Illuminated Playfield Insert Constellation (Shot Arrows + Mode Matrix + Locks + Multiplier Arc).
      const pulse = 0.62 + 0.38 * Math.sin(timeSec * 6.5);
      const breached = table.citadelShields.every((s) => !s.intact);

      // 5 Directional Shot Guide Arrows pointing straight at major scoring lanes.
      drawChevron3D(178, 308, 1, -0.34, 14, PALETTE.cyan, state.jackpotLit ? 0.98 : 0.78 * pulse);
      drawChevron3D(320, 368, 1, 0, 14, breached ? PALETTE.amber : PALETTE.brassBright, 0.95);
      drawChevron3D(416, 306, 1, 0.32, 14, PALETTE.magenta, state.jackpotLit ? 0.98 : 0.78 * pulse);
      drawChevron3D(556, 304, 1, 0.48, 12, PALETTE.brassBright, 0.82 * pulse);
      drawChevron3D(130, 386, 1, -1.15, 11, PALETTE.magenta, 0.75);
      drawChevron3D(554, 388, 1, 1.15, 11, PALETTE.emerald, 0.75);

      // 3-Tier Multiball Progression Bar right on the playfield (2-BALL · 3-BALL · 5-BALL) + Lock Bells L1-L3.
      drawInsertPill3D(244, 434, 68, 20, '2-BALL', state.balls.length >= 2 || state.multiballTier >= 1, PALETTE.cyan);
      drawInsertPill3D(342, 434, 72, 20, '3-BALL', state.balls.length >= 3 || state.multiballTier >= 2, PALETTE.amber);
      drawInsertPill3D(442, 434, 78, 20, '5-BALL ❄', state.balls.length >= 5 || state.wizardTimer > 0, PALETTE.magenta);

      for (let i = 0; i < 3; i += 1) {
        const lx = 286 + i * 56;
        const ly = 468;
        const lit = i < state.locksCollected || state.multiballActive;
        const pl = cam.project(lx, ly, 1);
        if (lit) drawGlow(ctx, pl.x, pl.y, 24 * pl.scale, PALETTE.brassBright, 0.48);
        cam.drawEllipseAt(
          ctx,
          lx,
          ly,
          13,
          1,
          lit ? 'rgba(255, 208, 76, 0.40)' : 'rgba(10, 30, 22, 0.86)',
          lit ? '#fff2be' : '#4a705d',
          2,
        );
        ctx.fillStyle = lit ? '#ffffff' : '#8cb3a0';
        ctx.font = `800 ${Math.round(9.5 * pl.scale)}px "Trebuchet MS", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`L${i + 1}`, pl.x, pl.y + 0.5);
      }

      // 4 Festive Mode Jewels (ICE BREAK · VAULT LOCK · JACKPOT · BLIZZARD).
      drawInsertPill3D(232, 504, 64, 21, 'ICE BREAK', breached, PALETTE.cyan);
      drawInsertPill3D(305, 504, 64, 21, 'LOCK LIT', state.lockLit || state.locksCollected > 0, PALETTE.amber);
      drawInsertPill3D(379, 504, 64, 21, 'JACKPOT', state.jackpotLit, PALETTE.magenta);
      drawInsertPill3D(452, 504, 68, 21, 'BLIZZARD', state.wizardTimer > 0, PALETTE.brassBright);

      // Center Multiplier Circle + Flanking 2X / 4X / 6X / 8X Ladder Arc + Extra Ball.
      const mult = MULTIPLIER_STEPS[state.multIndex] * (state.wizardTimer > 0 ? 2 : 1);
      const pMult = cam.project(342, 558, 1);
      if (mult > 1) drawGlow(ctx, pMult.x, pMult.y, 46 * pMult.scale, PALETTE.brassBright, 0.42);
      cam.drawEllipseAt(
        ctx,
        342,
        558,
        28,
        1,
        mult > 1 ? 'rgba(246, 207, 108, 0.28)' : 'rgba(10, 16, 36, 0.82)',
        mult > 1 ? '#ffe9a8' : '#586892',
        2.4,
      );
      ctx.fillStyle = mult > 1 ? '#fff6d4' : '#8a98bc';
      ctx.font = `900 ${Math.round(17 * pMult.scale)}px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${mult}X`, pMult.x, pMult.y + 1);

      const ladderCoords = [
        { x: 256, y: 556, label: '2X', idx: 1 },
        { x: 288, y: 604, label: '4X', idx: 2 },
        { x: 396, y: 604, label: '6X', idx: 3 },
        { x: 428, y: 556, label: '8X', idx: 4 },
      ];
      for (const step of ladderCoords) {
        const lit = state.multIndex >= step.idx;
        const ps = cam.project(step.x, step.y, 1);
        cam.drawEllipseAt(
          ctx,
          step.x,
          step.y,
          14,
          1,
          lit ? 'rgba(246, 207, 108, 0.30)' : 'rgba(10, 16, 34, 0.82)',
          lit ? PALETTE.brassBright : '#46567e',
          1.8,
        );
        ctx.fillStyle = lit ? '#fff5cc' : '#7383a8';
        ctx.font = `800 ${Math.round(10 * ps.scale)}px "Courier New", monospace`;
        ctx.fillText(step.label, ps.x, ps.y + 0.5);
      }

      // Extra Ball & Ball Save Playfield Inserts.
      drawInsertPill3D(342, 626, 86, 20, 'EXTRA BALL', state.extraBallAwarded || state.score >= 400000, PALETTE.emerald);
      const saveLit = state.ballSaveTimer > 0 && !state.tilted && state.mode !== MODE_OVER;
      if (saveLit) {
        const pSave = cam.project(342, 742, 1);
        drawGlow(ctx, pSave.x, pSave.y, 32 * pSave.scale, PALETTE.cyan, 0.45);
      }
      drawInsertPill3D(342, 740, 74, 18, saveLit ? `SAVE ${Math.ceil(state.ballSaveTimer)}S` : 'BALL SAVE', saveLit, PALETTE.cyan);

      // Kickback outlane insert.
      const kb = table.kickback;
      const pKb = cam.project(kb.x, kb.y, 1);
      if (state.kickbackLit) drawGlow(ctx, pKb.x, pKb.y, 26 * pKb.scale, PALETTE.emerald, 0.42);
      cam.drawEllipseAt(
        ctx,
        kb.x,
        kb.y,
        15,
        1,
        state.kickbackLit ? 'rgba(71, 245, 156, 0.28)' : 'rgba(10, 15, 30, 0.78)',
        state.kickbackLit ? PALETTE.emerald : '#3d4c73',
        2,
      );
      ctx.fillStyle = state.kickbackLit ? '#e4ffef' : '#65749a';
      ctx.font = `bold ${Math.round(8 * pKb.scale)}px "Trebuchet MS", sans-serif`;
      ctx.fillText('KICK', pKb.x, pKb.y + 0.5);

      // Top A-R-C Orbit Rollovers (highlight Skill Shot lane clearly!).
      for (const ro of table.rollovers) {
        const pRo = cam.project(ro.x, ro.y, 1);
        const isSkill = state.skillShotActive && ro.id === state.skillShotIndex;
        if (ro.lit || isSkill) drawGlow(ctx, pRo.x, pRo.y, 26 * pRo.scale, isSkill ? PALETTE.amber : PALETTE.cyan, 0.42);
        cam.drawEllipseAt(
          ctx,
          ro.x,
          ro.y,
          15,
          1,
          ro.lit ? 'rgba(61, 245, 230, 0.34)' : isSkill ? 'rgba(255, 182, 56, 0.30)' : 'rgba(12, 18, 38, 0.84)',
          ro.lit ? '#e2fffc' : isSkill ? PALETTE.amber : '#4f608a',
          2,
        );
        ctx.fillStyle = ro.lit || isSkill ? '#ffffff' : '#8a98bc';
        ctx.font = `bold ${Math.round(12.5 * pRo.scale)}px "Trebuchet MS", sans-serif`;
        ctx.fillText(ro.letter, pRo.x, pRo.y + 0.5);
      }

      // 4. Magna-Flux Electromagnet.
      drawMagnaFlux3D(timeSec);

      // 5. Clean 3D Walls & Mechanical Plunger.
      ctx.save();
      for (const w of table.walls) {
        const h = w.kind === 'rail' ? 11 : 17;
        const sideFill = w.kind === 'rail' ? 'rgba(170, 182, 205, 0.55)' : '#6a4224';
        const topStroke = w.kind === 'rail' ? '#eef3fb' : '#d9dfeb';
        cam.drawExtrudedWall(ctx, w.ax, w.ay, w.bx, w.by, 0, h, sideFill, topStroke, w.kind === 'rail' ? 2.2 : 2.6);
      }
      const g0 = cam.project(table.oneWayGate.ax, table.oneWayGate.ay, 14);
      const g1 = cam.project(table.oneWayGate.bx, table.oneWayGate.by, 14);
      ctx.strokeStyle = PALETTE.cyan;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(g0.x, g0.y);
      ctx.lineTo(g1.x, g1.y);
      ctx.stroke();
      ctx.restore();

      const pPull = state.plungerPower * 44;
      cam.drawExtrudedWall(ctx, 683, 772 + pPull, 683, 824, 4, 13, '#8b99b8', '#eef4ff', 2.8);
      cam.drawCylinder3D(ctx, 684, 772 + pPull, 12, 11, 2, 14, '#b6852c', '#ffe9a8', '#5c3c0e');

      // 6. 3D Drop Targets (F-O-R) with lit letter markers, Standups (G-E), and Spinner.
      for (const dt of table.dropTargets) {
        const mx = (dt.ax + dt.bx) * 0.5;
        const my = (dt.ay + dt.by) * 0.5;
        if (!dt.down) {
          cam.drawExtrudedWall(ctx, dt.ax, dt.ay, dt.bx, dt.by, 0, 18, dt.flash > 0.1 ? '#ffffff' : '#c82c7a', '#ff9cd0', 3.5);
        }
        const pl = cam.project(mx + 18, my - 4, 1);
        cam.drawEllipseAt(ctx, mx + 18, my - 4, 10, 1, dt.down ? 'rgba(255, 79, 163, 0.36)' : 'rgba(12, 18, 38, 0.85)', PALETTE.magenta, 1.4);
        ctx.fillStyle = dt.down ? '#ffffff' : '#f5a6d0';
        ctx.font = `800 ${Math.round(10 * pl.scale)}px "Trebuchet MS", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dt.letter, pl.x, pl.y + 0.5);
      }
      for (const st of table.standupTargets) {
        const mx = (st.ax + st.bx) * 0.5;
        const my = (st.ay + st.by) * 0.5;
        cam.drawExtrudedWall(ctx, st.ax, st.ay, st.bx, st.by, 0, 18, st.lit ? '#36db8c' : '#1b5e46', PALETTE.emerald, 3.5);
        const pl = cam.project(mx - 18, my + 2, 1);
        cam.drawEllipseAt(ctx, mx - 18, my + 2, 10, 1, st.lit ? 'rgba(71, 245, 156, 0.36)' : 'rgba(12, 18, 38, 0.85)', PALETTE.emerald, 1.4);
        ctx.fillStyle = st.lit ? '#ffffff' : '#8ef0bf';
        ctx.font = `800 ${Math.round(10 * pl.scale)}px "Trebuchet MS", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.letter, pl.x, pl.y + 0.5);
      }

      const sp = table.spinner;
      const spLift = 10 + Math.abs(Math.cos(sp.angle)) * 10;
      cam.drawExtrudedWall(
        ctx,
        sp.ax + 4,
        sp.ay,
        sp.bx - 4,
        sp.by,
        24 - spLift * 0.5,
        24 + spLift * 0.5,
        Math.abs(sp.spinVel) > 4 ? '#72fff5' : '#35b4c4',
        '#ffffff',
        2,
      );

      // 7. Guide Posts (including Forgiving Center Drain Post!).
      for (const post of table.posts) {
        drawPost3D(post.x, post.y, post.r, Boolean(post.centerPost));
      }

      // 8. 3D Solar Citadel & 3D Pop Bumpers (back-to-front).
      const upperToys = [
        ...table.bumpers.map((b) => ({ y: b.y, draw: () => drawBumper3D(b) })),
        { y: table.citadel.y, draw: () => drawCitadel3D(state, timeSec) },
      ].sort((a, b) => a.y - b.y);
      for (const toy of upperToys) toy.draw();

      // 9. Slingshots & Flippers.
      for (const s of table.slingshots) drawSlingshot3D(s);
      for (const f of table.flippers) drawFlipper3D(f);

      // 10. Layer-0 Chrome Pinballs.
      for (const ball of state.balls) {
        if (ball.layer === 0) drawBall3D(ball, false);
      }

      // 11. Clean Non-Crossing Outer Wireform Ramps & Layer-1 Pinballs.
      drawElevatedRamps3D(state);
      for (const ball of state.balls) {
        if (ball.layer === 1) drawBall3D(ball, true);
      }

      // 12. Crisp Impact Sparks.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const pt of state.particles) {
        const frac = Math.max(0, pt.life / pt.maxLife);
        const pp = cam.project(pt.x, pt.y, 16 + (1 - frac) * 12);
        ctx.globalAlpha = frac;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, Math.max(1.5, (pt.r || pt.size || 2.8) * pp.scale * frac), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 13. Minimal De-Overlapped Popups.
      ctx.save();
      const placedY = [];
      for (const pop of state.popups) {
        const frac = Math.max(0, pop.life / pop.maxLife);
        const pp = cam.project(pop.x, pop.y, 32);
        let drawY = pp.y;
        for (const py of placedY) {
          if (Math.abs(drawY - py) < 22) drawY = py - 22;
        }
        placedY.push(drawY);
        const clampedX = Math.max(150, Math.min(CANVAS_W - 150, pp.x));

        ctx.globalAlpha = Math.min(1, frac * 1.45);
        ctx.font = '900 14.5px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(6, 9, 20, 0.9)';
        ctx.strokeText(pop.text, clampedX, drawY);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, clampedX, drawY);
      }
      ctx.restore();

      // 14. Clean Top Status Pill during Multiball or 5-Ball Blizzard Wizard Mode.
      if ((state.multiballActive || state.wizardTimer > 0) && state.mode !== MODE_OVER) {
        ctx.save();
        const label = state.wizardTimer > 0
          ? `❄ 5-BALL BLIZZARD WIZARD 2X · ${Math.ceil(state.wizardTimer)}S ❄`
          : `★ ${Math.max(2, state.balls.length)}-BALL HOLIDAY MULTIBALL ★`;
        const bw = 340;
        const bx = (CANVAS_W - bw) * 0.5;
        const by = 104;
        ctx.fillStyle = 'rgba(72, 12, 24, 0.88)';
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, 24, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fff5cc';
        ctx.font = '900 11.5px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, CANVAS_W * 0.5, by + 12.5);
        ctx.restore();
      }

      // Drifting Holiday Snowfall (heavy blizzard in 5-ball mode, gentle flurries otherwise).
      drawSnowfall(timeSec, isBlizzardMood);

      if (state.mode === MODE_PAUSED) {
        ctx.fillStyle = 'rgba(4, 7, 16, 0.34)';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      ctx.restore();
    },
  };
}

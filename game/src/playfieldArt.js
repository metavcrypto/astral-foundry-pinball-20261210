// High-resolution procedural PBR playfield Albedo texture and live-lit Emissive LED insert texture.
import { MULTIPLIER_STEPS, PALETTE } from './config.js';

const TEX_W = 1024;
const TEX_H = 1195;
const SX = TEX_W / 720;
const SY = TEX_H / 840;

function drawPine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i += 1) {
    const ty = y - i * 16 * s;
    const tw = (24 - i * 5) * s;
    ctx.beginPath();
    ctx.moveTo(x, ty - 24 * s);
    ctx.lineTo(x + tw, ty);
    ctx.lineTo(x - tw, ty);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLabelPlate(ctx, x, y, text, color, w = 96) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 26, 18, 0.88)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - w * 0.5, y - 11, w, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

export function createPlayfieldAlbedoCanvas(table) {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d');
  ctx.scale(SX, SY);

  // 1. Deep high-contrast velvet pine-emerald hardwood base so bright luminous pinballs pop instantly!
  const bg = ctx.createLinearGradient(0, 0, 0, table.height);
  bg.addColorStop(0, '#071f17');
  bg.addColorStop(0.38, '#0d3527');
  bg.addColorStop(0.75, '#09271d');
  bg.addColorStop(1, '#051510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, table.width, table.height);

  ctx.save();
  ctx.globalAlpha = 0.07;
  for (let x = 24; x < 660; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? '#ffe7b3' : '#061c14';
    ctx.fillRect(x, 0, 2.5, table.height);
  }
  ctx.restore();

  // 2. Illustrated Golden Christmas Starburst radiating from Star Vault (320, 268).
  const sun = ctx.createRadialGradient(320, 268, 12, 320, 268, 240);
  sun.addColorStop(0, 'rgba(255, 224, 128, 0.62)');
  sun.addColorStop(0.42, 'rgba(255, 162, 54, 0.26)');
  sun.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, table.width, table.height);

  ctx.save();
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 226, 138, 0.28)' : 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(320 + Math.cos(a) * 48, 268 + Math.sin(a) * 48);
    ctx.lineTo(320 + Math.cos(a) * 206, 268 + Math.sin(a) * 206);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Illustrated Snow-Capped Winter Ridge, Pines & Cozy Lit North Pole Cabins.
  ctx.save();
  ctx.fillStyle = 'rgba(6, 24, 17, 0.72)';
  ctx.beginPath();
  ctx.moveTo(24, 650);
  ctx.lineTo(24, 594);
  ctx.quadraticCurveTo(155, 536, 285, 566);
  ctx.quadraticCurveTo(365, 582, 462, 548);
  ctx.quadraticCurveTo(582, 522, 660, 588);
  ctx.lineTo(660, 692);
  ctx.lineTo(24, 692);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 250, 255, 0.36)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  drawPine(ctx, 84, 566, 0.95, '#092c1f');
  drawPine(ctx, 132, 554, 1.15, '#0c3827');
  drawPine(ctx, 548, 552, 1.12, '#0c3827');
  drawPine(ctx, 598, 566, 0.92, '#092c1f');

  const drawCabin = (cx, cy) => {
    ctx.fillStyle = '#42141e';
    ctx.fillRect(cx - 19, cy - 17, 38, 19);
    ctx.fillStyle = '#f5fcff';
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy - 16);
    ctx.lineTo(cx, cy - 32);
    ctx.lineTo(cx + 24, cy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffdf7a';
    ctx.fillRect(cx - 11, cy - 12, 8, 8);
    ctx.fillRect(cx + 3, cy - 12, 8, 8);
  };
  drawCabin(184, 566);
  drawCabin(498, 560);
  ctx.restore();

  // 4. Golden Holiday Wreath Frame around Center Insert Constellation (342, 540).
  ctx.save();
  const cx = 342;
  const cy = 540;
  ctx.strokeStyle = 'rgba(255, 217, 120, 0.48)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 71, 105, 0.36)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? '#ffd978' : '#ff4769';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 152, cy + Math.sin(a) * 152, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ NORTH POLE WORKSHOP ★', cx, 404);
  ctx.restore();

  // 5. Crisp Silkscreen Shot Labels.
  drawLabelPlate(ctx, 160, 248, 'SLEIGH RAMP', '#7ef2ff', 92);
  drawLabelPlate(ctx, 320, 344, 'STAR VAULT', '#ffd978', 88);
  drawLabelPlate(ctx, 414, 248, 'CHIMNEY RAMP', '#ff6e88', 96);
  drawLabelPlate(ctx, 598, 272, 'BELL SPIN', '#ffd978', 72);
  drawLabelPlate(ctx, 520, 468, 'SNOW MAGNET', '#7ef2ff', 92);

  // 6. Candy-Cane Shooter Lane.
  ctx.save();
  ctx.fillStyle = '#071d15';
  ctx.fillRect(660, 212, 46, 598);
  for (let y = 256; y <= 760; y += 24) {
    ctx.strokeStyle = y % 48 === 0 ? 'rgba(255, 71, 105, 0.62)' : 'rgba(255, 248, 236, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(668, y);
    ctx.lineTo(698, y);
    ctx.stroke();
  }
  ctx.restore();

  // 7. Crimson Velvet Apron Wings with Ivory Holiday Rule Cards.
  ctx.save();
  const apronGrad = ctx.createLinearGradient(0, 690, 0, 840);
  apronGrad.addColorStop(0, '#781428');
  apronGrad.addColorStop(0.55, '#470b18');
  apronGrad.addColorStop(1, '#24050c');

  for (const poly of [
    [{ x: 24, y: 690 }, { x: 230, y: 794 }, { x: 230, y: 840 }, { x: 24, y: 840 }],
    [{ x: 660, y: 690 }, { x: 454, y: 794 }, { x: 454, y: 840 }, { x: 660, y: 840 }],
  ]) {
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i += 1) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.closePath();
    ctx.fillStyle = apronGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.fillStyle = '#fff8ea';
  ctx.strokeStyle = PALETTE.brassMid;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(40, 774, 142, 46, 5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(502, 774, 142, 46, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5c0e1e';
  ctx.font = 'bold 9.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NORTH POLE EXPRESS', 111, 790);
  ctx.font = 'bold 8px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#0e4a34';
  ctx.fillText('J·O·Y = 2-BALL · LOCK 3 = 3-BALL', 111, 806);

  ctx.fillStyle = '#5c0e1e';
  ctx.font = 'bold 9.5px Georgia, serif';
  ctx.fillText('5-BALL BLIZZARD 2X', 573, 790);
  ctx.font = 'bold 8px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#0e4a34';
  ctx.fillText('2 JACKPOTS = 5 BALLS + 16X', 573, 806);
  ctx.restore();

  return canvas;
}

export function createLiveInsertOverlayCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d');

  function drawChevron(x, y, angle, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.84, size * 0.56);
    ctx.lineTo(0, size * 0.16);
    ctx.lineTo(-size * 0.84, size * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  function drawPill(x, y, w, h, label, lit, color) {
    ctx.save();
    ctx.fillStyle = lit ? color : 'rgba(6, 18, 13, 0.90)';
    ctx.globalAlpha = lit ? 0.96 : 0.86;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = lit ? '#ffffff' : 'rgba(180, 224, 202, 0.65)';
    ctx.lineWidth = lit ? 2.4 : 1.5;
    ctx.stroke();
    ctx.fillStyle = lit ? '#071410' : '#d2efe0';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
  }

  function drawCircleInsert(x, y, r, label, lit, color) {
    ctx.save();
    ctx.fillStyle = lit ? color : 'rgba(6, 18, 13, 0.90)';
    ctx.globalAlpha = lit ? 0.96 : 0.86;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = lit ? '#ffffff' : 'rgba(180, 224, 202, 0.65)';
    ctx.lineWidth = lit ? 2.6 : 1.6;
    ctx.stroke();
    ctx.fillStyle = lit ? '#071410' : '#d8f2e4';
    ctx.font = `900 ${r > 20 ? 18 : 12}px "Courier New", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
  }

  function update(table, state, timeSec) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, TEX_W, TEX_H);
    ctx.scale(SX, SY);

    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 6.5);
    const breached = table.citadelShields.every((s) => !s.intact);

    // 6 Glowing Directional Shot Arrows.
    drawChevron(178, 308, -0.34, 15, PALETTE.cyan, state.jackpotLit ? 1 : 0.82 * pulse);
    drawChevron(320, 368, 0, 15, breached ? PALETTE.amber : PALETTE.brassBright, 0.96);
    drawChevron(416, 306, 0.32, 15, PALETTE.magenta, state.jackpotLit ? 1 : 0.82 * pulse);
    drawChevron(556, 304, 0.48, 13, PALETTE.brassBright, 0.85 * pulse);
    drawChevron(130, 386, -1.15, 12, PALETTE.magenta, 0.82);
    drawChevron(554, 388, 1.15, 12, PALETTE.emerald, 0.82);

    // Live Jackpot, Super, Skill, Bumper Level, Inlane & Combo Readouts right on the playfield!
    const mult = MULTIPLIER_STEPS[state.multIndex] * (state.wizardTimer > 0 ? 2 : 1);
    const jackpotVal = `${Math.round((1000000 * mult) / 1000000)}M`;
    const superVal = `${Math.round((5000000 * mult) / 1000000)}M`;
    drawPill(238, 392, 134, 18, `JACKPOT ${jackpotVal}`, state.jackpotLit || state.multiballActive, PALETTE.amber);
    drawPill(446, 392, 134, 18, `SUPER ${superVal}`, state.superJackpotLit || state.wizardTimer > 0, PALETTE.magenta);

    // Upper Skill Shot, Bumper Level, Ramp Combo & Spinner Live Inserts.
    drawPill(325, 166, 98, 16, 'SKILL +500K', state.skillShotActive, PALETTE.amber);
    drawPill(494, 326, 96, 16, `BUMP LV.${state.bumperLevel || 1}`, true, PALETTE.brassBright);
    drawPill(160, 272, 82, 16, `COMBO ${state.rampCombo}X`, state.rampCombo > 0, PALETTE.cyan);
    drawPill(598, 294, 76, 16, `SPIN ${state.spinnerRevs}`, state.spinnerRevs > 0, PALETTE.brassBright);

    // Left & Right Inlane Bonus Feed Inserts + Lower Defense Readout.
    drawPill(104, 622, 46, 15, '2X', state.multIndex >= 1, PALETTE.cyan);
    drawPill(580, 622, 46, 15, '2X', state.multIndex >= 1, PALETTE.magenta);
    drawPill(342, 658, 126, 16, `HITS ${state.totalHits || 0} · ${state.balls.length} LIVE`, true, PALETTE.cyan);

    // 3-Tier Multiball Bar.
    drawPill(244, 434, 68, 22, '2-BALL', state.balls.length >= 2 || state.multiballTier >= 1, PALETTE.cyan);
    drawPill(342, 434, 72, 22, '3-BALL', state.balls.length >= 3 || state.multiballTier >= 2, PALETTE.amber);
    drawPill(442, 434, 78, 22, '5-BALL ❄', state.balls.length >= 5 || state.wizardTimer > 0, PALETTE.magenta);

    // Lock Orbs L1-L3.
    for (let i = 0; i < 3; i += 1) {
      drawCircleInsert(286 + i * 56, 468, 13, `L${i + 1}`, i < state.locksCollected || state.multiballActive, PALETTE.brassBright);
    }

    // Mode Status Row.
    drawPill(232, 504, 64, 21, 'ICE BREAK', breached, PALETTE.cyan);
    drawPill(305, 504, 64, 21, 'LOCK LIT', state.lockLit || state.locksCollected > 0, PALETTE.amber);
    drawPill(379, 504, 64, 21, 'JACKPOT', state.jackpotLit, PALETTE.magenta);
    drawPill(452, 504, 68, 21, 'BLIZZARD', state.wizardTimer > 0, PALETTE.brassBright);

    // Center Multiplier Jewel (up to 64X!) + 2X/4X/8X/16X/32X Arc.
    drawCircleInsert(342, 558, 28, `${mult}X`, mult > 1, PALETTE.brassBright);
    for (const st of [
      { x: 248, y: 544, label: '2X', idx: 1 },
      { x: 266, y: 594, label: '4X', idx: 2 },
      { x: 342, y: 604, label: '8X', idx: 3 },
      { x: 418, y: 594, label: '16X', idx: 4 },
      { x: 436, y: 544, label: '32X', idx: 5 },
    ]) {
      drawCircleInsert(st.x, st.y, 13.5, st.label, state.multIndex >= st.idx, PALETTE.brassBright);
    }

    // Extra Ball, Ball Save, Kickback, H-O-H, J-O-Y, N-O.
    drawPill(342, 632, 92, 18, 'EXTRA BALL', state.extraBallAwarded || state.score >= 6000000, PALETTE.emerald);
    const saveOn = state.ballSaveTimer > 0 && !state.tilted;
    drawPill(342, 740, 74, 18, saveOn ? `SAVE ${Math.ceil(state.ballSaveTimer)}S` : 'BALL SAVE', saveOn, PALETTE.cyan);
    drawCircleInsert(table.kickback.x, table.kickback.y, 16, 'KICK', state.kickbackLit, PALETTE.emerald);

    for (const ro of table.rollovers) {
      const isSkill = state.skillShotActive && ro.id === state.skillShotIndex;
      drawCircleInsert(ro.x, ro.y, 15, ro.letter, ro.lit || isSkill, ro.lit ? PALETTE.cyan : PALETTE.amber);
    }
    for (const dt of table.dropTargets) {
      drawCircleInsert((dt.ax + dt.bx) * 0.5 + 18, (dt.ay + dt.by) * 0.5 - 4, 10, dt.letter, dt.down, PALETTE.magenta);
    }
    for (const st of table.standupTargets) {
      drawCircleInsert((st.ax + st.bx) * 0.5 - 18, (st.ay + st.by) * 0.5 + 2, 10, st.letter, st.lit, PALETTE.emerald);
    }
  }

  return { canvas, update };
}

export function createBackglassCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  function update(state) {
    const bg = ctx.createLinearGradient(0, 0, 0, 384);
    bg.addColorStop(0, '#781326');
    bg.addColorStop(0.55, '#3b0914');
    bg.addColorStop(1, '#0b2a1e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 384);

    // Golden sunburst behind title.
    const g = ctx.createRadialGradient(512, 120, 20, 512, 120, 360);
    g.addColorStop(0, 'rgba(255, 224, 120, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 384);

    ctx.strokeStyle = '#ffd978';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 1004, 364);

    ctx.fillStyle = '#fff5cf';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❄ NORTH POLE EXPRESS ❄', 512, 86);

    ctx.fillStyle = '#ffd978';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText("SANTA'S GRAND 3D PINBALL WORKSHOP", 512, 140);

    // Integrated Physical Pixel DMD Display inside the 3D Backbox with Multiplier & Multiball Badges!
    ctx.fillStyle = '#140802';
    ctx.strokeStyle = '#ffd978';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(72, 174, 880, 178, 14);
    ctx.fill();
    ctx.stroke();

    // Decorative corner holiday bulbs on Backbox frame.
    const bulbCols = ['#ff3b5c', '#ffd966', '#3ef298', '#7ef2ff'];
    for (let i = 0; i < 16; i += 1) {
      ctx.fillStyle = bulbCols[i % 4];
      ctx.beginPath();
      ctx.arc(44 + i * 62, 24, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffcb52';
    ctx.font = 'bold 68px "Courier New", monospace';
    ctx.fillText(Math.floor(state.score).toLocaleString('en-US'), 512, 236);

    const multVal = MULTIPLIER_STEPS[state.multIndex] * (state.wizardTimer > 0 ? 2 : 1);
    ctx.fillStyle = '#7ef2ff';
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillText(`${state.dmdPrimary}  ·  ${multVal}X  ·  BALL ${state.ballNumber}/${state.maxBalls}  ·  LIVE: ${state.balls.length}`, 512, 302);

    ctx.fillStyle = '#4ef59a';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(`JACKPOTS: ${state.jackpots}  ·  COMBO: ${state.rampCombo}X  ·  SPIN: ${state.spinnerRevs}  ·  HITS: ${state.totalHits || 0}`, 512, 336);
  }

  return { canvas, update };
}

// Christmas North Pole 3D pinball playfield artwork and pre-baked crimson/walnut/gold cabinet.
import { PALETTE } from './config.js';
import { CANVAS_H, CANVAS_W } from './camera3d.js';

function drawRailDetail(ctx, a0, a1, b1, b0) {
  ctx.save();
  for (let k = 1; k <= 5; k += 1) {
    const t = k / 6;
    ctx.strokeStyle = k % 2 === 0 ? 'rgba(42, 12, 14, 0.45)' : 'rgba(255, 210, 120, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(a0.x + (a1.x - a0.x) * t, a0.y + (a1.y - a0.y) * t);
    ctx.lineTo(b0.x + (b1.x - b0.x) * t, b0.y + (b1.y - b0.y) * t);
    ctx.stroke();
  }
  const t0 = 0.5;
  ctx.strokeStyle = '#ffd978';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(a0.x + (a1.x - a0.x) * t0, a0.y + (a1.y - a0.y) * t0);
  ctx.lineTo(b0.x + (b1.x - b0.x) * t0, b0.y + (b1.y - b0.y) * t0);
  ctx.stroke();
  ctx.restore();
}

function drawSilkscreenLabel(ctx, x, y, text, color = '#ffd978', width = 88) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 34, 24, 0.84)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - width * 0.5, y - 9, width, 18, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function drawPineTree(ctx, x, y, scale, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let tier = 0; tier < 3; tier += 1) {
    const ty = y - tier * 14 * scale;
    const tw = (22 - tier * 5) * scale;
    const th = 22 * scale;
    ctx.beginPath();
    ctx.moveTo(x, ty - th);
    ctx.lineTo(x + tw, ty);
    ctx.lineTo(x - tw, ty);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function createStaticPlayfieldArtwork(table) {
  const off = document.createElement('canvas');
  off.width = table.width;
  off.height = table.height;
  const ctx = off.getContext('2d');

  // 1. Rich Christmas Pine-Emerald & Holly-Green lacquered playfield base.
  const bg = ctx.createLinearGradient(0, 0, 0, table.height);
  bg.addColorStop(0, '#0b2d21');
  bg.addColorStop(0.38, '#144d38');
  bg.addColorStop(0.75, '#0f3c2b');
  bg.addColorStop(1, '#082218');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, table.width, table.height);

  // 2. Warm festive lighting pools: golden Christmas starlight + frosted ice + holly crimson glow.
  const starGlow = ctx.createRadialGradient(320, 268, 10, 320, 268, 225);
  starGlow.addColorStop(0, 'rgba(255, 226, 130, 0.56)');
  starGlow.addColorStop(0.4, 'rgba(255, 168, 58, 0.24)');
  starGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = starGlow;
  ctx.fillRect(0, 0, table.width, table.height);

  const iceGlow = ctx.createRadialGradient(148, 300, 10, 148, 300, 210);
  iceGlow.addColorStop(0, 'rgba(126, 242, 255, 0.24)');
  iceGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = iceGlow;
  ctx.fillRect(0, 0, table.width, table.height);

  const hollyGlow = ctx.createRadialGradient(535, 360, 12, 535, 360, 210);
  hollyGlow.addColorStop(0, 'rgba(255, 71, 105, 0.20)');
  hollyGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = hollyGlow;
  ctx.fillRect(0, 0, table.width, table.height);

  // Golden Christmas star rays behind the Star Vault.
  ctx.save();
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 224, 132, 0.22)' : 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = i % 2 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(320 + Math.cos(a) * 52, 268 + Math.sin(a) * 52);
    ctx.lineTo(320 + Math.cos(a) * 192, 268 + Math.sin(a) * 192);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Illustrated Snow-Dusted Pine Village & Winter Ridge Silhouette across lower midfield.
  ctx.save();
  ctx.fillStyle = 'rgba(7, 26, 19, 0.62)';
  ctx.beginPath();
  ctx.moveTo(24, 650);
  ctx.lineTo(24, 595);
  ctx.quadraticCurveTo(150, 540, 280, 565);
  ctx.quadraticCurveTo(360, 580, 460, 550);
  ctx.quadraticCurveTo(580, 525, 660, 590);
  ctx.lineTo(660, 690);
  ctx.lineTo(24, 690);
  ctx.closePath();
  ctx.fill();

  // Soft snow-cap rim along the winter hill.
  ctx.strokeStyle = 'rgba(230, 248, 255, 0.28)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Flanking pine trees & cozy warm-lit North Pole workshop cabins in silhouette.
  drawPineTree(ctx, 84, 566, 0.9, 'rgba(10, 42, 30, 0.9)');
  drawPineTree(ctx, 132, 556, 1.15, 'rgba(12, 48, 34, 0.9)');
  drawPineTree(ctx, 548, 554, 1.1, 'rgba(12, 48, 34, 0.9)');
  drawPineTree(ctx, 598, 568, 0.9, 'rgba(10, 42, 30, 0.9)');

  // Cozy snowy cabins with glowing amber windows.
  const drawCabin = (cx, cy) => {
    ctx.fillStyle = '#2d1218';
    ctx.fillRect(cx - 18, cy - 16, 36, 18);
    ctx.fillStyle = '#f2fbff';
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 15);
    ctx.lineTo(cx, cy - 30);
    ctx.lineTo(cx + 22, cy - 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd978';
    ctx.fillRect(cx - 10, cy - 11, 7, 7);
    ctx.fillRect(cx + 3, cy - 11, 7, 7);
  };
  drawCabin(182, 566);
  drawCabin(500, 562);
  ctx.restore();

  // Gentle falling snow dots across upper sky.
  for (let i = 0; i < 96; i += 1) {
    const sx = 38 + ((i * 97) % 608);
    const sy = 48 + ((i * 193) % 520);
    ctx.fillStyle = `rgba(255, 252, 244, ${0.22 + ((i * 17) % 60) / 100})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.9 + (i % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Festive Golden Holiday Wreath Frame around Center Insert Constellation (342, 540).
  ctx.save();
  const cx = 342;
  const cy = 540;
  ctx.strokeStyle = 'rgba(255, 217, 120, 0.36)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 71, 105, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.stroke();

  // Little holly-berry gold & crimson dots around the wreath ring.
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 217, 120, 0.52)' : 'rgba(255, 71, 105, 0.55)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 152, cy + Math.sin(a) * 152, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 232, 168, 0.78)';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ NORTH POLE WORKSHOP ★', cx, 404);
  ctx.restore();

  // 5. Crisp Silkscreen Holiday Shot Labels.
  drawSilkscreenLabel(ctx, 160, 248, 'SLEIGH RAMP', '#7ef2ff', 88);
  drawSilkscreenLabel(ctx, 320, 344, 'STAR VAULT', '#ffd978', 84);
  drawSilkscreenLabel(ctx, 414, 248, 'CHIMNEY RAMP', '#ff6e88', 92);
  drawSilkscreenLabel(ctx, 598, 272, 'BELL SPIN', '#ffd978', 68);
  drawSilkscreenLabel(ctx, 520, 468, 'SNOW MAGNET', '#7ef2ff', 88);

  // 6. Candy-Cane Striped Shooter Lane.
  ctx.save();
  ctx.fillStyle = '#082017';
  ctx.fillRect(660, 212, 46, 598);
  for (let y = 260; y <= 760; y += 26) {
    ctx.strokeStyle = y % 52 === 0 ? 'rgba(255, 71, 105, 0.45)' : 'rgba(255, 248, 236, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(668, y);
    ctx.lineTo(698, y);
    ctx.stroke();
  }
  ctx.restore();

  // 7. Festive Holly-Crimson Velvet Apron Wings with Ivory-Gold Holiday Rule Plaques.
  ctx.save();
  const apronGrad = ctx.createLinearGradient(0, 690, 0, 840);
  apronGrad.addColorStop(0, '#6e1426');
  apronGrad.addColorStop(0.55, '#420b17');
  apronGrad.addColorStop(1, '#21050c');

  ctx.beginPath();
  ctx.moveTo(24, 690);
  ctx.lineTo(230, 794);
  ctx.lineTo(230, 840);
  ctx.lineTo(24, 840);
  ctx.closePath();
  ctx.fillStyle = apronGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(660, 690);
  ctx.lineTo(454, 794);
  ctx.lineTo(454, 840);
  ctx.lineTo(660, 840);
  ctx.closePath();
  ctx.fillStyle = apronGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Ivory-and-gold instruction plaques on apron.
  ctx.fillStyle = 'rgba(255, 248, 232, 0.94)';
  ctx.strokeStyle = PALETTE.brassMid;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(42, 778, 138, 42, 5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(504, 778, 138, 42, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5c0e1e';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NORTH POLE PINBALL', 111, 793);
  ctx.font = 'bold 7.8px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#0e4a34';
  ctx.fillText('J·O·Y = 2-BALL · LOCK 3 = 3-BALL', 111, 807);

  ctx.fillStyle = '#5c0e1e';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillText('5-BALL BLIZZARD 2X', 573, 793);
  ctx.font = 'bold 7.8px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#0e4a34';
  ctx.fillText('2 JACKPOTS = 5 BALLS + 25S SAVE', 573, 807);
  ctx.restore();

  return off;
}

export function createBaked3DCabinet(table, camera) {
  const flatArt = createStaticPlayfieldArtwork(table);
  const off = document.createElement('canvas');
  off.width = CANVAS_W;
  off.height = CANVAS_H;
  const ctx = off.getContext('2d');

  // 1. Warm cozy pine-crimson dark backdrop behind cabinet.
  const roomBg = ctx.createRadialGradient(CANVAS_W * 0.5, 360, 120, CANVAS_W * 0.5, 430, 560);
  roomBg.addColorStop(0, '#1d382d');
  roomBg.addColorStop(0.6, '#140c12');
  roomBg.addColorStop(1, '#090609');
  ctx.fillStyle = roomBg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // 2. Crimson & Gold Illuminated Backbox Marquee.
  const tlTopL = camera.project(0, 0, 52);
  const tlTopR = camera.project(720, 0, 52);
  const tlBotL = camera.project(0, 0, 0);
  const tlBotR = camera.project(720, 0, 0);

  const backGrad = ctx.createLinearGradient(0, tlTopL.y - 30, 0, tlBotL.y);
  backGrad.addColorStop(0, '#781529');
  backGrad.addColorStop(0.55, '#420c18');
  backGrad.addColorStop(1, '#0d2e22');
  camera.fillQuad3D(
    ctx,
    { x: tlTopL.x - 12, y: Math.max(10, tlTopL.y - 30) },
    { x: tlTopR.x + 12, y: Math.max(10, tlTopR.y - 30) },
    { x: tlBotR.x + 8, y: tlBotR.y },
    { x: tlBotL.x - 8, y: tlBotL.y },
    backGrad,
    PALETTE.brassBright,
    2.2,
  );

  ctx.save();
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❄  NORTH POLE PINBALL · SANTA\'S WORKSHOP  ❄', CANVAS_W * 0.5, Math.max(28, tlTopL.y - 6));
  ctx.restore();

  // 3. Perspective-warped Christmas playfield floor.
  camera.warpPlanarCanvas(ctx, flatArt, 3);

  // 4. Inner cabinet side walls (deep holly green).
  camera.drawExtrudedWall(ctx, 0, 0, 0, 840, 0, 34, '#0c2c20');
  camera.drawExtrudedWall(ctx, 720, 0, 720, 840, 0, 34, '#0c2c20');

  // 5. Mahogany-Crimson Wood & Gold Trim Side Rails.
  const railW = 14;
  const lt0 = camera.project(0, 0, 34);
  const lt1 = camera.project(0, 840, 34);
  const lo0 = { x: lt0.x - railW * lt0.scale, y: lt0.y };
  const lo1 = { x: lt1.x - railW * lt1.scale, y: lt1.y };
  const lRailGrad = ctx.createLinearGradient(lo1.x, 0, lt1.x, 0);
  lRailGrad.addColorStop(0, '#4f121e');
  lRailGrad.addColorStop(0.55, '#9e2a3c');
  lRailGrad.addColorStop(1, '#3e0d16');
  camera.fillQuad3D(ctx, lo0, lt0, lt1, lo1, lRailGrad);
  drawRailDetail(ctx, lo0, lt0, lt1, lo1);

  const rt0 = camera.project(720, 0, 34);
  const rt1 = camera.project(720, 840, 34);
  const ro0 = { x: rt0.x + railW * rt0.scale, y: rt0.y };
  const ro1 = { x: rt1.x + railW * rt1.scale, y: rt1.y };
  const rRailGrad = ctx.createLinearGradient(rt1.x, 0, ro1.x, 0);
  rRailGrad.addColorStop(0, '#3e0d16');
  rRailGrad.addColorStop(0.45, '#9e2a3c');
  rRailGrad.addColorStop(1, '#4f121e');
  camera.fillQuad3D(ctx, rt0, ro0, ro1, rt1, rRailGrad);
  drawRailDetail(ctx, rt0, ro0, ro1, rt1);

  // 6. Champagne-Gold Front Lockdown Bar.
  const lbL = camera.project(-12, 840, 24);
  const lbR = camera.project(732, 840, 24);
  const lbTopY = lbL.y;
  const lbBotY = Math.min(CANVAS_H - 8, lbTopY + 42);
  const lockGrad = ctx.createLinearGradient(0, lbTopY, 0, lbBotY);
  lockGrad.addColorStop(0, '#ffe8a8');
  lockGrad.addColorStop(0.28, '#c8922f');
  lockGrad.addColorStop(0.75, '#4c2c12');
  lockGrad.addColorStop(1, '#1a0e09');
  ctx.fillStyle = lockGrad;
  ctx.beginPath();
  ctx.roundRect(Math.max(6, lbL.x), lbTopY, Math.min(CANVAS_W - 12, lbR.x - lbL.x), lbBotY - lbTopY, [5, 5, 10, 10]);
  ctx.fill();

  return off;
}

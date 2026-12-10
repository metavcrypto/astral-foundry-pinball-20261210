// Procedural Art Deco celestial playfield artwork, printed acrylic plastics, and metal aprons.
import { PALETTE } from './config.js';
import { createRng } from './rng.js';

function drawPlasticPlate(ctx, pts, fillGrad, strokeColor) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 5;

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fillStyle = fillGrad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Corner mounting screws.
  for (const pt of pts) {
    ctx.fillStyle = '#d7b25c';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInsertLabel(ctx, x, y, text, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 12, 28, 0.85)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x - 42, y - 9, 84, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 9px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

export function createStaticPlayfieldArtwork(table) {
  const off = document.createElement('canvas');
  off.width = table.width;
  off.height = table.height;
  const ctx = off.getContext('2d');
  const rng = createRng(777);

  // 1. Deep lacquered midnight cosmos floor.
  const bg = ctx.createLinearGradient(0, 0, 0, table.height);
  bg.addColorStop(0, '#070c20');
  bg.addColorStop(0.45, '#0c1738');
  bg.addColorStop(0.82, '#081028');
  bg.addColorStop(1, '#040712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, table.width, table.height);

  // 2. Cosmic nebula clouds behind Citadel & Bumpers.
  const neb1 = ctx.createRadialGradient(320, 270, 18, 320, 270, 260);
  neb1.addColorStop(0, 'rgba(255, 182, 56, 0.22)');
  neb1.addColorStop(0.45, 'rgba(255, 79, 163, 0.11)');
  neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, table.width, table.height);

  const neb2 = ctx.createRadialGradient(500, 250, 15, 500, 250, 210);
  neb2.addColorStop(0, 'rgba(61, 245, 230, 0.18)');
  neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, table.width, table.height);

  // 3. Crisp starfield dots.
  for (let i = 0; i < 140; i += 1) {
    const sx = rng.range(30, 650);
    const sy = rng.range(35, 760);
    const sr = rng.range(0.6, 1.8);
    ctx.fillStyle = `rgba(255, 248, 224, ${rng.range(0.18, 0.72)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Grand Art Deco Solar Astrolabe Sunburst centered at (342, 496).
  ctx.save();
  const cx = 342;
  const cy = 496;
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(246, 207, 108, 0.22)' : 'rgba(61, 245, 230, 0.12)';
    ctx.lineWidth = i % 2 === 0 ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
    ctx.lineTo(cx + Math.cos(a) * 245, cy + Math.sin(a) * 245);
    ctx.stroke();
  }
  for (const r of [68, 118, 174, 232]) {
    ctx.strokeStyle = 'rgba(246, 207, 108, 0.24)';
    ctx.lineWidth = r === 174 ? 2 : 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Printed Acrylic Plastics flanking upper-left pocket and right orbit.
  const leftPlasticGrad = ctx.createLinearGradient(34, 240, 128, 390);
  leftPlasticGrad.addColorStop(0, 'rgba(22, 42, 78, 0.92)');
  leftPlasticGrad.addColorStop(1, 'rgba(38, 18, 56, 0.92)');
  drawPlasticPlate(
    ctx,
    [{ x: 34, y: 244 }, { x: 102, y: 244 }, { x: 84, y: 318 }, { x: 34, y: 318 }],
    leftPlasticGrad,
    'rgba(61, 245, 230, 0.65)',
  );

  const rightPlasticGrad = ctx.createLinearGradient(565, 450, 646, 540);
  rightPlasticGrad.addColorStop(0, 'rgba(44, 22, 54, 0.92)');
  rightPlasticGrad.addColorStop(1, 'rgba(18, 34, 68, 0.92)');
  drawPlasticPlate(
    ctx,
    [{ x: 584, y: 446 }, { x: 646, y: 446 }, { x: 646, y: 534 }, { x: 598, y: 534 }],
    rightPlasticGrad,
    'rgba(255, 79, 163, 0.65)',
  );

  // 6. Center engraved foundry badge.
  ctx.save();
  ctx.fillStyle = 'rgba(246, 207, 108, 0.28)';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOLAR CITADEL', 342, 492);
  ctx.fillStyle = 'rgba(61, 245, 230, 0.34)';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.fillText('BREACH ARMOR · LOCK MULTIBALL · MAGNA-FLUX', 342, 511);
  ctx.restore();

  // 7. Playfield shot insert labels.
  drawInsertLabel(ctx, 148, 250, 'NEBULA RAMP', PALETTE.cyan);
  drawInsertLabel(ctx, 404, 246, 'FORGE BRIDGE', PALETTE.magenta);
  drawInsertLabel(ctx, 320, 364, 'CITADEL CORE', PALETTE.amber);
  drawInsertLabel(ctx, 520, 468, 'MAGNA-FLUX', PALETTE.cyan);
  drawInsertLabel(ctx, 600, 272, 'SPINNER', PALETTE.brassBright);

  // 8. Shooter lane floor channel.
  ctx.fillStyle = 'rgba(4, 8, 18, 0.9)';
  ctx.fillRect(661, 212, 44, 596);
  ctx.strokeStyle = 'rgba(246, 207, 108, 0.32)';
  ctx.lineWidth = 1;
  for (let y = 260; y < 746; y += 26) {
    ctx.beginPath();
    ctx.moveTo(670, y);
    ctx.lineTo(696, y);
    ctx.stroke();
  }

  // 9. Brushed-brass bottom Apron shrouds flanking the central drain.
  ctx.save();
  const apronGradL = ctx.createLinearGradient(24, 690, 230, 840);
  apronGradL.addColorStop(0, '#131d3b');
  apronGradL.addColorStop(1, '#070b18');
  ctx.fillStyle = apronGradL;
  ctx.strokeStyle = PALETTE.brassMid;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, 690);
  ctx.lineTo(230, 794);
  ctx.lineTo(230, 840);
  ctx.lineTo(24, 840);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const apronGradR = ctx.createLinearGradient(660, 690, 454, 840);
  apronGradR.addColorStop(0, '#131d3b');
  apronGradR.addColorStop(1, '#070b18');
  ctx.fillStyle = apronGradR;
  ctx.beginPath();
  ctx.moveTo(660, 690);
  ctx.lineTo(454, 794);
  ctx.lineTo(454, 840);
  ctx.lineTo(660, 840);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(246, 207, 108, 0.62)';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('OUTLANE / KICKBACK', 114, 804);
  ctx.fillText('DRAIN / LOCK STATUS', 566, 804);
  ctx.restore();

  // 10. Static brass walls & chrome rails.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const w of table.walls) {
    ctx.strokeStyle = w.kind === 'rail' ? '#a4c4f4' : PALETTE.brassBright;
    ctx.lineWidth = w.kind === 'rail' ? 4.5 : 6;
    ctx.beginPath();
    ctx.moveTo(w.ax, w.ay);
    ctx.lineTo(w.bx, w.by);
    ctx.stroke();

    ctx.strokeStyle = '#362308';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(w.ax, w.ay);
    ctx.lineTo(w.bx, w.by);
    ctx.stroke();
  }

  // 11. Metallic & ruby guide posts.
  for (const p of table.posts) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.arc(p.x + 2, p.y + 3, p.r, 0, Math.PI * 2);
    ctx.fill();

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

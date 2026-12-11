// 3D perspective camera projection and extruded cabinet/toy drawing primitives for 720x840 table space.
import { TABLE } from './config.js';

export const CANVAS_W = 780;
export const CANVAS_H = 860;

export function createCamera3D() {
  const fov = 1050;
  const camDist = 1170;
  const sinT = 0.43;
  const cosT = Math.sqrt(1 - sinT * sinT);
  const centerX = CANVAS_W * 0.5;
  const centerY = 414;
  const pivotY = 458;

  function project(x, y, z = 0) {
    const dx = x - TABLE.width * 0.5;
    const dy = y - pivotY;
    const depth = camDist - dy * sinT - z * cosT;
    const scale = fov / Math.max(240, depth);
    return {
      x: centerX + dx * scale,
      y: centerY + (dy * cosT - z * sinT) * scale,
      scale,
      depth,
    };
  }

  function tracePoly(ctx, pts, z = 0) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 1) {
      const p = project(pts[i].x, pts[i].y, z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
  }

  function fillQuad3D(ctx, p0, p1, p2, p3, fillStyle, strokeStyle = null, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function drawExtrudedWall(ctx, ax, ay, bx, by, z0, z1, sideFill, topStroke = null, topWidth = 2) {
    const b0 = project(ax, ay, z0);
    const b1 = project(bx, by, z0);
    const t1 = project(bx, by, z1);
    const t0 = project(ax, ay, z1);
    fillQuad3D(ctx, b0, b1, t1, t0, sideFill);
    if (topStroke) {
      ctx.strokeStyle = topStroke;
      ctx.lineWidth = topWidth * ((t0.scale + t1.scale) * 0.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(t0.x, t0.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.stroke();
    }
  }

  function drawEllipseAt(ctx, x, y, r, z, fillStyle, strokeStyle = null, lineWidth = 1.5) {
    const p = project(x, y, z);
    const rx = r * p.scale;
    const ry = r * p.scale * cosT;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth * p.scale;
      ctx.stroke();
    }
    return { x: p.x, y: p.y, rx, ry, scale: p.scale };
  }

  function drawCylinder3D(ctx, x, y, rBottom, rTop, z0, z1, sideGradFn, topFill, rimStroke = null) {
    const pb = project(x, y, z0);
    const pt = project(x, y, z1);
    const rxb = rBottom * pb.scale;
    const ryb = rBottom * pb.scale * cosT;
    const rxt = rTop * pt.scale;
    const ryt = rTop * pt.scale * cosT;

    // Extruded barrel body (front half connects left-most and right-most tangent points).
    ctx.beginPath();
    ctx.moveTo(pt.x - rxt, pt.y);
    ctx.lineTo(pb.x - rxb, pb.y);
    ctx.ellipse(pb.x, pb.y, rxb, ryb, 0, Math.PI, 0, true);
    ctx.lineTo(pt.x + rxt, pt.y);
    ctx.ellipse(pt.x, pt.y, rxt, ryt, 0, 0, Math.PI, false);
    ctx.closePath();
    ctx.fillStyle = typeof sideGradFn === 'function' ? sideGradFn(ctx, pb, pt, rxb) : sideGradFn;
    ctx.fill();

    // Top cap ellipse.
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, rxt, ryt, 0, 0, Math.PI * 2);
    ctx.fillStyle = topFill;
    ctx.fill();
    if (rimStroke) {
      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = Math.max(1.2, 2.2 * pt.scale);
      ctx.stroke();
    }
    return { x: pt.x, y: pt.y, rx: rxt, ry: ryt, scale: pt.scale };
  }

  function warpPlanarCanvas(ctx, srcCanvas, stripStep = 4) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    for (let y = 0; y < h; y += stripStep) {
      const sh = Math.min(stripStep, h - y);
      const tl = project(0, y, 0);
      const tr = project(w, y, 0);
      const bl = project(0, y + sh, 0);
      const dstW = tr.x - tl.x;
      const dstH = Math.max(1.2, bl.y - tl.y + 0.85);
      ctx.drawImage(srcCanvas, 0, y, w, sh, tl.x, tl.y, dstW, dstH);
    }
  }

  return {
    fov,
    camDist,
    sinT,
    cosT,
    project,
    tracePoly,
    fillQuad3D,
    drawExtrudedWall,
    drawEllipseAt,
    drawCylinder3D,
    warpPlanarCanvas,
  };
}

// True real-time PBR Three.js 3D pinball engine: clearcoat playfield, chrome reflections, TubeGeometry ramps, 4 cameras.
import * as THREE from '../vendor/three.module.min.js';
import { TABLE } from './config.js';
import {
  createBackglassCanvas,
  createLiveInsertOverlayCanvas,
  createPlayfieldAlbedoCanvas,
} from './playfieldArt.js';

const S = 0.024;
const SZ = 0.0305;
const toX = (tx) => (tx - TABLE.width * 0.5) * S;
const toZ = (ty) => (ty - TABLE.height * 0.5) * SZ;
const toY = (tz) => tz * 0.028;

const CAMERA_PRESETS = [
  // 0: Heroic Full-Cabinet Arcade View (tall, sleek authentic pinball proportions).
  { name: 'ARCADE 3D', pos: [0, 25.8, 23.6], look: [0, 0.3, -0.4], fov: 39 },
  // 1: Dynamic Side-Angled 3D Action View (showcases tall ramp elevation & depth).
  { name: 'ACTION ANGLE', pos: [-9.8, 19.2, 19.6], look: [0.3, 0.6, -0.8], fov: 40 },
  // 2: Low-Angle Flipper-Upward Hero View (swoops behind red-white flippers looking up the long playfield).
  { name: 'LOW HEROIC', pos: [1.4, 9.2, 19.2], look: [0.2, 1.5, -4.2], fov: 42 },
  // 3: High-Angle Pro Overview (crystal-clear full-table mastery).
  { name: 'PRO TOP', pos: [0, 30.8, 12.6], look: [0, 0, -0.4], fov: 40 },
];

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0d1b16);

  const panels = [
    { pos: [0, 14, 0], scale: [18, 1, 20], color: 0xfff2d6 },
    { pos: [-14, 8, -4], scale: [1, 10, 16], color: 0x8ef4ff },
    { pos: [14, 8, -4], scale: [1, 10, 16], color: 0xff6e88 },
    { pos: [0, 6, -15], scale: [18, 10, 1], color: 0xffd978 },
    { pos: [0, 6, 15], scale: [18, 8, 1], color: 0xfff8eb },
  ];
  for (const p of panels) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: p.color }),
    );
    m.position.set(...p.pos);
    m.scale.set(...p.scale);
    envScene.add(m);
  }
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

function createBumperCapTexture(label, bgHex, rimHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(104, 96, 12, 128, 128, 126);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, bgHex);
  g.addColorStop(0.82, rimHex);
  g.addColorStop(1, '#1a0a0d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#fff5cf';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#180a0c';
  ctx.font = '900 72px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 132);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTaperedFlipperShape(length, baseR, tipR) {
  const shape = new THREE.Shape();
  const r1 = baseR * S;
  const r2 = tipR * S;
  const L = length * S;
  shape.absarc(0, 0, r1, Math.PI * 0.5, Math.PI * 1.5, false);
  shape.lineTo(L, -r2);
  shape.absarc(L, 0, r2, -Math.PI * 0.5, Math.PI * 0.5, false);
  shape.lineTo(0, r1);
  return shape;
}

function createStar5Shape(rOuter, rInner) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createPopupSpriteTexture(text, color) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.font = '900 36px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(10, 8, 16, 0.94)';
  ctx.strokeText(text, 384, 48);
  ctx.fillStyle = color || '#ffe57f';
  ctx.fillText(text, 384, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addMiniChristmasTree3D(scene, tx, ty, scale = 1) {
  const g = new THREE.Group();
  g.position.set(toX(tx), 0, toZ(ty));
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x0f6e44, roughness: 0.45, metalness: 0.08 });
  const tiers = [
    { r: 0.62, h: 0.85, y: 0.55 },
    { r: 0.48, h: 0.72, y: 1.05 },
    { r: 0.34, h: 0.60, y: 1.48 },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r * scale, t.h * scale, 10), pineMat);
    cone.position.y = t.y * scale;
    cone.castShadow = true;
    g.add(cone);
  }
  const topStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18 * scale),
    new THREE.MeshBasicMaterial({ color: 0xffe57f }),
  );
  topStar.position.y = 1.92 * scale;
  g.add(topStar);
  // Tiny ornaments on the tree.
  const cols = [0xff3b5c, 0xffd966, 0x7ef2ff];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 8, 8), new THREE.MeshBasicMaterial({ color: cols[i % 3] }));
    orb.position.set(Math.cos(a) * 0.42 * scale, (0.65 + (i % 2) * 0.45) * scale, Math.sin(a) * 0.42 * scale);
    g.add(orb);
  }
  scene.add(g);
}

function rampY(i, n) {
  if (n <= 1) return toY(32);
  const t = i / (n - 1);
  if (t < 0.14) return toY(8 + (t / 0.14) * 44);
  if (t > 0.84) return toY(52 - ((t - 0.84) / 0.16) * 42);
  return toY(52 + Math.sin(t * Math.PI) * 18);
}

export function createRenderer(canvas, table) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1612);
  scene.fog = new THREE.FogExp2(0x0b1612, 0.014);
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(40, 1280 / 800, 0.2, 120);
  let camIndex = 0;
  let camPosCurrent = new THREE.Vector3(...CAMERA_PRESETS[0].pos);
  let camLookCurrent = new THREE.Vector3(...CAMERA_PRESETS[0].look);

  function resize() {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 800;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // --- LIGHTING RIG ---
  const hemiLight = new THREE.HemisphereLight(0xfff3d8, 0x0d261c, 0.92);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4dd, 1.85);
  keyLight.position.set(7, 26, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 6;
  keyLight.shadow.camera.far = 52;
  keyLight.shadow.camera.left = -13;
  keyLight.shadow.camera.right = 13;
  keyLight.shadow.camera.top = 15;
  keyLight.shadow.camera.bottom = -15;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const vaultLight = new THREE.PointLight(0xffcf60, 4.2, 14, 1.5);
  vaultLight.position.set(toX(table.citadel.x), 2.4, toZ(table.citadel.y));
  scene.add(vaultLight);

  const bumperLight = new THREE.PointLight(0xff5b7a, 3.4, 11, 1.5);
  bumperLight.position.set(toX(494), 2.1, toZ(242));
  scene.add(bumperLight);

  const moodLight = new THREE.PointLight(0x7ef2ff, 0, 26, 1.2);
  moodLight.position.set(0, 8.5, -1);
  scene.add(moodLight);

  // Dynamic warm spotlight following primary ball so your eyes never lose it!
  const ballFollowLight = new THREE.PointLight(0xfff0b0, 3.2, 6.5, 1.4);
  ballFollowLight.position.set(0, 1.2, 4);
  scene.add(ballFollowLight);

  // --- MATERIALS ---
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf4c864,
    metalness: 0.88,
    roughness: 0.22,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xeef5ff,
    metalness: 0.96,
    roughness: 0.08,
  });
  const mahoganyMat = new THREE.MeshStandardMaterial({
    color: 0x5c1420,
    metalness: 0.12,
    roughness: 0.36,
  });
  const rubberRedMat = new THREE.MeshStandardMaterial({
    color: 0xe4223f,
    metalness: 0.05,
    roughness: 0.42,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    metalness: 0.06,
    roughness: 0.18,
  });

  // --- 1. GLOSSY CLEARCOAT PLAYFIELD & LIVE LED INSERT OVERLAY ---
  const albedoCanvas = createPlayfieldAlbedoCanvas(table);
  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 16;

  const playfieldMesh = new THREE.Mesh(
    new THREE.BoxGeometry(TABLE.width * S, 0.6, TABLE.height * SZ),
    new THREE.MeshPhysicalMaterial({
      map: albedoTex,
      roughness: 0.16,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
  );
  playfieldMesh.position.set(0, -0.3, 0);
  playfieldMesh.receiveShadow = true;
  scene.add(playfieldMesh);

  const insertOverlay = createLiveInsertOverlayCanvas();
  const insertTex = new THREE.CanvasTexture(insertOverlay.canvas);
  insertTex.colorSpace = THREE.SRGBColorSpace;
  insertTex.anisotropy = 16;
  const insertPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(TABLE.width * S, TABLE.height * SZ),
    new THREE.MeshBasicMaterial({
      map: insertTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  insertPlane.rotation.x = -Math.PI / 2;
  insertPlane.position.y = 0.025;
  scene.add(insertPlane);

  // --- 2. PHYSICAL 3D MAHOGANY CABINET, BRASS RAILS, LOCKDOWN BAR & ILLUMINATED BACKBOX ---
  const sideWallGeo = new THREE.BoxGeometry(0.75, 2.3, TABLE.height * SZ + 1.4);
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(sideWallGeo, mahoganyMat);
    wall.position.set(side * (TABLE.width * S * 0.5 + 0.375), 0.6, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, TABLE.height * SZ + 1.5), brassMat);
    rail.position.set(side * (TABLE.width * S * 0.5 + 0.375), 1.82, 0);
    scene.add(rail);
  }

  // Front Brushed-Gold Lockdown Bar.
  const lockdownBar = new THREE.Mesh(
    new THREE.BoxGeometry(TABLE.width * S + 1.6, 1.35, 1.25),
    brassMat,
  );
  lockdownBar.position.set(0, 0.52, TABLE.height * SZ * 0.5 + 0.58);
  lockdownBar.castShadow = true;
  scene.add(lockdownBar);

  // Towering 3D Backbox with Live Translite & Pixel DMD!
  const backglass = createBackglassCanvas();
  const backglassTex = new THREE.CanvasTexture(backglass.canvas);
  backglassTex.colorSpace = THREE.SRGBColorSpace;
  backglassTex.anisotropy = 16;
  const backboxBody = new THREE.Mesh(new THREE.BoxGeometry(19.0, 7.8, 1.4), mahoganyMat);
  backboxBody.position.set(0, 4.3, -TABLE.height * SZ * 0.5 - 0.9);
  scene.add(backboxBody);

  const backboxFrame = new THREE.Mesh(new THREE.BoxGeometry(19.3, 8.1, 0.25), brassMat);
  backboxFrame.position.set(0, 4.3, -TABLE.height * SZ * 0.5 - 0.24);
  scene.add(backboxFrame);

  const backboxFace = new THREE.Mesh(
    new THREE.PlaneGeometry(18.4, 7.3),
    new THREE.MeshBasicMaterial({ map: backglassTex }),
  );
  backboxFace.position.set(0, 4.3, -TABLE.height * SZ * 0.5 - 0.08);
  scene.add(backboxFace);

  // --- 3. 3D TWINKLING CHRISTMAS FAIRY-LIGHT GARLAND ---
  const fairyBulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.16, 10, 10);
  const bulbCoords = [];
  for (let i = 0; i <= 14; i += 1) {
    const a = Math.PI + (i / 14) * Math.PI;
    bulbCoords.push([365 + Math.cos(a) * 336, 248 + Math.sin(a) * 218, 28]);
  }
  for (let y = 285; y <= 670; y += 64) {
    bulbCoords.push([22, y, 30], [662, y, 30]);
  }
  for (let i = 0; i < bulbCoords.length; i += 1) {
    const [bx, by, bz] = bulbCoords[i];
    const mat = new THREE.MeshBasicMaterial({ color: 0xffd966 });
    const mesh = new THREE.Mesh(bulbGeo, mat);
    mesh.position.set(toX(bx), toY(bz), toZ(by));
    scene.add(mesh);
    fairyBulbs.push({ mesh, mat, idx: i });
  }

  // --- 4. 3D WALLS, GUIDES, SLINGSHOTS, POSTS & MECHANICAL PLUNGER ---
  for (const w of table.walls) {
    const dx = (w.bx - w.ax) * S;
    const dz = (w.by - w.ay) * SZ;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const h = w.kind === 'rail' ? 0.42 : 0.72;
    const thick = w.kind === 'rail' ? 0.14 : 0.22;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(len, h, thick),
      w.kind === 'rail' ? chromeMat : brassMat,
    );
    seg.position.set(toX((w.ax + w.bx) * 0.5), h * 0.5, toZ((w.ay + w.by) * 0.5));
    seg.rotation.y = -Math.atan2(dz, dx);
    seg.castShadow = true;
    seg.receiveShadow = true;
    scene.add(seg);
  }

  // Guide posts (including glowing Emerald Center Drain Save Post).
  for (const p of table.posts) {
    const isCenter = Boolean(p.centerPost);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(p.r * S * 0.9, p.r * S * 1.05, isCenter ? 0.68 : 0.55, 16),
      isCenter
        ? new THREE.MeshStandardMaterial({ color: 0x3ef298, emissive: 0x168a50, emissiveIntensity: 0.7, roughness: 0.25 })
        : brassMat,
    );
    post.position.set(toX(p.x), isCenter ? 0.34 : 0.28, toZ(p.y));
    post.castShadow = true;
    scene.add(post);
  }

  // 3D Slingshots (Crimson & Gold printed acrylic caps on posts).
  const slingMeshes = [];
  for (const s of table.slingshots) {
    const sh = new THREE.Shape();
    sh.moveTo(toX(s.pts[0].x), -toZ(s.pts[0].y));
    sh.lineTo(toX(s.pts[1].x), -toZ(s.pts[1].y));
    sh.lineTo(toX(s.pts[2].x), -toZ(s.pts[2].y));
    sh.closePath();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x9e1830,
      emissive: 0x4a0814,
      emissiveIntensity: 0.4,
      metalness: 0.2,
      roughness: 0.28,
    });
    const mesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sh, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 }),
      mat,
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.06;
    mesh.castShadow = true;
    scene.add(mesh);
    slingMeshes.push({ mesh, mat, data: s });
  }

  // Mechanical Plunger Assembly (cleanly behind resting ball y=782 -> tip at y=796, zero clipping!).
  const plungerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.96, 16), chromeMat);
  plungerMesh.rotation.x = Math.PI / 2;
  plungerMesh.position.set(toX(686), 0.30, toZ(816));
  scene.add(plungerMesh);

  // --- 5. 3D ELEVATED TWIN TUBEGEOMETRY WIREFORM RAMPS ---
  const rampMeshes = [];
  for (const ramp of table.ramps) {
    const pts = ramp.path;
    const n = pts.length;
    const baseCurvePts = pts.map((p, i) => new THREE.Vector3(toX(p.x), rampY(i, n), toZ(p.y)));
    const centerCurve = new THREE.CatmullRomCurve3(baseCurvePts);

    const railColor = ramp.id === 'nebula-arch' ? 0x8ef6ff : 0xff5a7a;
    const deckMat = new THREE.MeshPhysicalMaterial({
      color: railColor,
      emissive: railColor,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
      metalness: 0.1,
    });
    const deckTube = new THREE.Mesh(new THREE.TubeGeometry(centerCurve, 56, 0.34, 8, false), deckMat);
    deckTube.scale.y = 0.25;
    scene.add(deckTube);

    // Twin parallel stainless-steel wireform rails!
    for (const side of [-1, 1]) {
      const railPts = pts.map((p, i) => {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(n - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const ox = (-dy / len) * 11 * side;
        const oy = (dx / len) * 11 * side;
        return new THREE.Vector3(toX(p.x + ox), rampY(i, n) + 0.22, toZ(p.y + oy));
      });
      const rCurve = new THREE.CatmullRomCurve3(railPts);
      const rMesh = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 56, 0.075, 8, false), chromeMat);
      rMesh.castShadow = true;
      scene.add(rMesh);
    }

    // Vertical chrome support stanchions.
    for (let i = 1; i < n - 1; i += 2) {
      const h = rampY(i, n);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 8), chromeMat);
      post.position.set(toX(pts[i].x), h * 0.5, toZ(pts[i].y));
      scene.add(post);
    }

    // Glowing Entry Arch Hoop.
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.08, 10, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: railColor, emissive: railColor, emissiveIntensity: 0.85 }),
    );
    hoop.position.set(toX(ramp.entry.x), 0.3, toZ(ramp.entry.y));
    scene.add(hoop);

    // Animated Chasing LED Nodes along the elevated ramp!
    const ledNodes = [];
    for (let k = 0; k < 10; k += 1) {
      const pt = centerCurve.getPoint(k / 9);
      const lMat = new THREE.MeshBasicMaterial({ color: railColor });
      const lMesh = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), lMat);
      lMesh.position.set(pt.x, pt.y + 0.14, pt.z);
      scene.add(lMesh);
      ledNodes.push({ mesh: lMesh, mat: lMat, idx: k });
    }
    rampMeshes.push({ deckMat, ledNodes, data: ramp });
  }

  // Decorative 3D Mini Christmas Trees flanking the upper cabinet corners (fills upper corners richly!).
  addMiniChristmasTree3D(scene, 58, 92, 1.15);
  addMiniChristmasTree3D(scene, 636, 92, 1.15);
  addMiniChristmasTree3D(scene, 64, 246, 0.85);

  // --- 6. TOWERING 3D GOLDEN CHRISTMAS STAR VAULT & 3 FROSTED ICE SHIELDS ---
  const vaultGroup = new THREE.Group();
  vaultGroup.position.set(toX(table.citadel.x), 0, toZ(table.citadel.y));
  scene.add(vaultGroup);

  const vaultBase = new THREE.Mesh(
    new THREE.CylinderGeometry(table.citadel.r * S * 0.96, table.citadel.r * S * 1.12, 0.85, 8),
    brassMat,
  );
  vaultBase.position.y = 0.42;
  vaultBase.castShadow = true;
  vaultGroup.add(vaultBase);

  const vaultCoreMat = new THREE.MeshStandardMaterial({
    color: 0xffd25a,
    emissive: 0xff9d1c,
    emissiveIntensity: 1.25,
    metalness: 0.4,
    roughness: 0.2,
  });
  const vaultCore = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.95, 20), vaultCoreMat);
  vaultCore.position.y = 0.52;
  vaultGroup.add(vaultCore);

  // Towering 3D Extruded Golden Christmas Star rotating proudly atop the Vault!
  const starGeo = new THREE.ExtrudeGeometry(createStar5Shape(0.68, 0.3), {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  starGeo.center();
  const vaultStar = new THREE.Mesh(
    starGeo,
    new THREE.MeshStandardMaterial({
      color: 0xfff0a6,
      emissive: 0xffb830,
      emissiveIntensity: 0.95,
      metalness: 0.78,
      roughness: 0.16,
    }),
  );
  vaultStar.position.y = 1.65;
  vaultStar.castShadow = true;
  vaultGroup.add(vaultStar);

  const vaultRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 10, 32), brassMat);
  vaultRing.rotation.x = Math.PI / 2;
  vaultRing.position.y = 1.25;
  vaultGroup.add(vaultRing);

  // 3 Physical Frosted-Ice 3D Shield Barriers.
  const shieldMeshes = [];
  for (const sh of table.citadelShields) {
    const dx = (sh.bx - sh.ax) * S;
    const dz = (sh.by - sh.ay) * SZ;
    const len = Math.hypot(dx, dz);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x8ef6ff,
      emissive: 0x38d8f0,
      emissiveIntensity: 0.65,
      roughness: 0.12,
      transparent: true,
      opacity: 0.88,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, 0.16), mat);
    mesh.position.set(toX((sh.ax + sh.bx) * 0.5), 0.52, toZ((sh.ay + sh.by) * 0.5));
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.castShadow = true;
    scene.add(mesh);
    shieldMeshes.push({ mesh, mat, data: sh });
  }

  // --- 7. 3 SCULPTED 3D HOLIDAY ORNAMENT POP BUMPERS (HO!, STAR, BELL) ---
  const bumperSpecs = [
    { bg: '#ff4b6b', rim: '#8f0e24', glow: 0xff3b5c },
    { bg: '#ffd966', rim: '#9c6608', glow: 0xffc438 },
    { bg: '#45f5b0', rim: '#0d6e4c', glow: 0x2ce89e },
  ];
  const bumperMeshes = [];
  for (let i = 0; i < table.bumpers.length; i += 1) {
    const b = table.bumpers[i];
    const spec = bumperSpecs[i % bumperSpecs.length];
    const grp = new THREE.Group();
    grp.position.set(toX(b.x), 0, toZ(b.y));

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(b.r * S * 1.05, b.r * S * 1.2, 0.2, 24), ivoryMat);
    skirt.position.y = 0.1;
    grp.add(skirt);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: spec.glow,
      emissive: spec.glow,
      emissiveIntensity: 0.68,
      roughness: 0.22,
      metalness: 0.15,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(b.r * S * 0.98, b.r * S * 0.92, 0.68, 24), bodyMat);
    body.position.y = 0.54;
    body.castShadow = true;
    grp.add(body);

    const capTex = createBumperCapTexture(b.label, spec.bg, spec.rim);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(b.r * S * 1.04, b.r * S * 1.04, 0.16, 24),
      new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.15, metalness: 0.25 }),
    );
    cap.position.y = 0.94;
    cap.castShadow = true;
    grp.add(cap);

    scene.add(grp);
    bumperMeshes.push({ grp, bodyMat, data: b, baseEmissive: 0.68 });
  }

  // --- 8. 3D DROP TARGETS (J-O-Y), STANDUPS (N-O), SPINNER & SNOW MAGNET ---
  const dropMeshes = [];
  for (const dt of table.dropTargets) {
    const dx = (dt.bx - dt.ax) * S;
    const dz = (dt.by - dt.ay) * SZ;
    const len = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.78, 0.15),
      new THREE.MeshStandardMaterial({ color: 0xff4769, emissive: 0x801228, emissiveIntensity: 0.5, roughness: 0.25 }),
    );
    mesh.position.set(toX((dt.ax + dt.bx) * 0.5), 0.39, toZ((dt.ay + dt.by) * 0.5));
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.castShadow = true;
    scene.add(mesh);
    dropMeshes.push({ mesh, data: dt });
  }

  const standMeshes = [];
  for (const st of table.standupTargets) {
    const dx = (st.bx - st.ax) * S;
    const dz = (st.by - st.ay) * SZ;
    const len = Math.hypot(dx, dz);
    const mat = new THREE.MeshStandardMaterial({ color: 0x3ef298, emissive: 0x105c38, emissiveIntensity: 0.5, roughness: 0.25 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 0.78, 0.15), mat);
    mesh.position.set(toX((st.ax + st.bx) * 0.5), 0.39, toZ((st.ay + st.by) * 0.5));
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.castShadow = true;
    scene.add(mesh);
    standMeshes.push({ mesh, mat, data: st });
  }

  // Mechanical Chrome Spinner.
  const spCx = (table.spinner.ax + table.spinner.bx) * 0.5;
  const spCy = (table.spinner.ay + table.spinner.by) * 0.5;
  const spinnerPlate = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.64, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x8ef6ff, emissive: 0x2692b0, emissiveIntensity: 0.5, metalness: 0.85, roughness: 0.12 }),
  );
  spinnerPlate.position.set(toX(spCx), 0.78, toZ(spCy));
  scene.add(spinnerPlate);

  // Snow Magnet Coil Ring.
  const magnetMat = new THREE.MeshStandardMaterial({
    color: 0x7ef2ff,
    emissive: 0x2088a8,
    emissiveIntensity: 0.45,
    metalness: 0.6,
    roughness: 0.2,
  });
  const magnetRing = new THREE.Mesh(new THREE.TorusGeometry(table.magnaFlux.r * S * 0.9, 0.09, 10, 28), magnetMat);
  magnetRing.rotation.x = Math.PI / 2;
  magnetRing.position.set(toX(table.magnaFlux.x), 0.12, toZ(table.magnaFlux.y));
  scene.add(magnetRing);

  // 3D Crackling Electric Lightning Arcs for Snow Magnet!
  const magnetArcs = [];
  for (let k = 0; k < 4; k += 1) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.5, 0),
      new THREE.Vector3(0.5, 0.2, 0),
    ]);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xc8ffff }));
    line.visible = false;
    scene.add(line);
    magnetArcs.push(line);
  }

  // --- 9. 3D TAPERED RED-AND-WHITE RUBBER FLIPPERS ---
  const flipperMeshes = [];
  for (const f of table.flippers) {
    const pivot = new THREE.Group();
    pivot.position.set(toX(f.pivotX), 0.06, toZ(f.pivotY));

    const outerGeo = new THREE.ExtrudeGeometry(createTaperedFlipperShape(f.length, f.baseR * 1.25, f.tipR * 1.05), {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    const outerMesh = new THREE.Mesh(outerGeo, rubberRedMat);
    outerMesh.rotation.x = Math.PI / 2;
    outerMesh.position.y = 0.48;
    outerMesh.castShadow = true;
    pivot.add(outerMesh);

    const innerGeo = new THREE.ExtrudeGeometry(createTaperedFlipperShape(f.length * 0.94, f.baseR * 0.76, f.tipR * 0.62), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    const innerMesh = new THREE.Mesh(innerGeo, ivoryMat);
    innerMesh.rotation.x = Math.PI / 2;
    innerMesh.position.y = 0.56;
    pivot.add(innerMesh);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.64, 14), chromeMat);
    pin.position.y = 0.32;
    pivot.add(pin);

    scene.add(pivot);
    flipperMeshes.push({ pivot, data: f });
  }

  // --- 10. HIGH-VISIBILITY LUMINOUS SILVER-GOLD 3D PINBALL POOL + TRACKING HALO RINGS ---
  const ballGeo = new THREE.SphereGeometry(TABLE.ballRadius * S * 1.06, 24, 24);
  const ballMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe494,
    emissiveIntensity: 0.62,
    metalness: 0.55,
    roughness: 0.08,
    envMapIntensity: 1.9,
  });
  const haloGeo = new THREE.RingGeometry(TABLE.ballRadius * S * 1.18, TABLE.ballRadius * S * 1.62, 24);
  const ballPool = [];
  const haloPool = [];
  const trailPool = [];
  const trailBeadGeo = new THREE.SphereGeometry(TABLE.ballRadius * S * 0.72, 10, 10);
  for (let i = 0; i < 6; i += 1) {
    const m = new THREE.Mesh(ballGeo, ballMat);
    m.castShadow = true;
    m.visible = false;
    scene.add(m);
    ballPool.push(m);

    const hm = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({ color: 0xffe878, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false }),
    );
    hm.rotation.x = -Math.PI / 2;
    hm.visible = false;
    scene.add(hm);
    haloPool.push(hm);

    const beads = [];
    for (let t = 0; t < 4; t += 1) {
      const bm = new THREE.Mesh(
        trailBeadGeo,
        new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.55 - t * 0.11 }),
      );
      bm.visible = false;
      scene.add(bm);
      beads.push(bm);
    }
    trailPool.push(beads);
  }

  // 3D Floating Score Callout Sprites (bringing back the punchy arcade feedback from v2!).
  const popupSprites = [];
  const popupTexCache = new Map();
  for (let i = 0; i < 4; i += 1) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
    sp.visible = false;
    sp.renderOrder = 20;
    scene.add(sp);
    popupSprites.push(sp);
  }

  const sparkGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const sparkPool = [];
  for (let i = 0; i < 110; i += 1) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffe57f, transparent: true, opacity: 0.9 });
    const m = new THREE.Mesh(sparkGeo, mat);
    m.visible = false;
    scene.add(m);
    sparkPool.push({ mesh: m, mat });
  }

  // 3D Swirling Snowflakes.
  const snowCount = 220;
  const snowPositions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i += 1) {
    snowPositions[i * 3] = ((i * 73) % 24) - 12;
    snowPositions[i * 3 + 1] = ((i * 37) % 14) + 1;
    snowPositions[i * 3 + 2] = ((i * 97) % 24) - 12;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.24, transparent: true, opacity: 0.65 });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  scene.add(snowPoints);

  let lastBackglassScore = -1;
  let lastBackglassDmd = '';

  return {
    cycleCamera() {
      camIndex = (camIndex + 1) % CAMERA_PRESETS.length;
      return CAMERA_PRESETS[camIndex].name;
    },
    setCameraPreset(idx) {
      camIndex = Math.max(0, Math.min(CAMERA_PRESETS.length - 1, idx));
      const p = CAMERA_PRESETS[camIndex];
      camPosCurrent.set(...p.pos);
      camLookCurrent.set(...p.look);
      camera.fov = p.fov;
      camera.updateProjectionMatrix();
    },
    render(state, timeSec) {
      // Allow deterministic shots to pick a specific 3D camera preset immediately.
      if (typeof state.cameraPreset === 'number' && state.cameraPreset !== camIndex) {
        this.setCameraPreset(state.cameraPreset);
      }

      // Smoothly interpolate camera toward active preset (instant when shot preset set).
      const preset = CAMERA_PRESETS[camIndex];
      const targetPos = new THREE.Vector3(...preset.pos);
      const targetLook = new THREE.Vector3(...preset.look);
      camPosCurrent.lerp(targetPos, 0.14);
      camLookCurrent.lerp(targetLook, 0.14);

      let shakeX = 0;
      let shakeZ = 0;
      if (state.shakeTimer > 0) {
        const mag = (state.shakeStrength || 4) * 0.04 * Math.min(1, state.shakeTimer * 8);
        shakeX = Math.sin(timeSec * 90) * mag;
        shakeZ = Math.cos(timeSec * 112) * mag;
      }
      camera.position.set(camPosCurrent.x + shakeX, camPosCurrent.y, camPosCurrent.z + shakeZ);
      camera.lookAt(camLookCurrent);

      // Update live LED playfield inserts & Backbox DMD texture.
      insertOverlay.update(table, state, timeSec);
      insertTex.needsUpdate = true;
      if (state.score !== lastBackglassScore || state.dmdPrimary !== lastBackglassDmd) {
        backglass.update(state);
        backglassTex.needsUpdate = true;
        lastBackglassScore = state.score;
        lastBackglassDmd = state.dmdPrimary;
      }

      // Holiday Mood Lighting (Warm Festive / Arctic Blizzard / Fiery Breach / Golden 16X Wizard).
      const isBlizzard = state.visualMood === 'blizzard' || (state.multiballActive && state.balls.length >= 5 && state.wizardTimer <= 0);
      const isWizard = state.visualMood === 'wizard' || state.wizardTimer > 0;
      const isBreach = state.visualMood === 'breach';

      if (isBlizzard) {
        scene.background.setHex(0x091a2c);
        scene.fog.color.setHex(0x091a2c);
        moodLight.color.setHex(0x7ef2ff);
        moodLight.intensity = 6.2;
        snowMat.opacity = 0.92;
        snowMat.size = 0.34;
      } else if (isWizard) {
        scene.background.setHex(0x211209);
        scene.fog.color.setHex(0x211209);
        moodLight.color.setHex(0xffd25a);
        moodLight.intensity = 7.4;
        snowMat.opacity = 0.72;
        snowMat.size = 0.28;
      } else if (isBreach) {
        scene.background.setHex(0x1f0a10);
        scene.fog.color.setHex(0x1f0a10);
        moodLight.color.setHex(0xff7838);
        moodLight.intensity = 6.5;
        snowMat.opacity = 0.55;
        snowMat.size = 0.24;
      } else {
        scene.background.setHex(0x0b1712);
        scene.fog.color.setHex(0x0b1712);
        moodLight.intensity = 0.8;
        moodLight.color.setHex(0xffd978);
        snowMat.opacity = 0.45;
        snowMat.size = 0.20;
      }

      // Twinkling Fairy-Light Bulbs.
      const palette = isBlizzard
        ? [0x9cf6ff, 0xffffff, 0x5cc8ff, 0xd6f8ff]
        : [0xff3b5c, 0xffd966, 0x3ef298, 0x7ef2ff];
      for (const b of fairyBulbs) {
        b.mat.color.setHex(palette[b.idx % palette.length]);
        const s = 0.85 + 0.3 * Math.sin(timeSec * 5 + b.idx * 0.9);
        b.mesh.scale.setScalar(s);
      }

      // Animate Star Vault & Ice Shields.
      const breached = table.citadelShields.every((s) => !s.intact);
      vaultStar.rotation.y = timeSec * (breached ? 2.4 : 0.7);
      vaultRing.rotation.z = timeSec * 1.1;
      vaultCoreMat.emissiveIntensity = breached ? 1.85 : 1.0;
      vaultLight.intensity = breached ? 6.4 : 3.8;

      for (const sh of shieldMeshes) {
        sh.mesh.visible = sh.data.intact;
        if (sh.data.intact) {
          sh.mat.emissiveIntensity = sh.data.flash > 0.1 ? 2.5 : 0.65;
        }
      }

      // Pop Bumpers, Slingshots, Targets, Spinner, Plunger, Magnet, Flippers.
      for (const bm of bumperMeshes) {
        const sc = 1 + bm.data.flash * 0.18;
        bm.grp.scale.set(sc, 1 + bm.data.flash * 0.12, sc);
        bm.bodyMat.emissiveIntensity = bm.baseEmissive + bm.data.flash * 2.2;
      }
      for (const sm of slingMeshes) {
        sm.mat.emissiveIntensity = 0.4 + sm.data.flash * 2.4;
      }
      for (const dm of dropMeshes) {
        dm.mesh.position.y = dm.data.down ? -0.35 : 0.36;
      }
      for (const stm of standMeshes) {
        stm.mat.emissiveIntensity = stm.data.lit ? 1.6 : 0.4;
      }
      spinnerPlate.rotation.x = table.spinner.angle;
      plungerMesh.position.z = toZ(816 + state.plungerPower * 24);

      const magOn = table.magnaFlux.active || table.magnaFlux.heldBallId !== null;
      magnetMat.emissiveIntensity = magOn ? 2.6 : 0.4;
      magnetRing.scale.setScalar(magOn ? 1.08 + 0.06 * Math.sin(timeSec * 18) : 1);

      // Animate 3D Snow Magnet lightning arcs & chasing ramp LEDs.
      const mx0 = toX(table.magnaFlux.x);
      const mz0 = toZ(table.magnaFlux.y);
      const mr = table.magnaFlux.r * S * 0.9;
      for (let k = 0; k < magnetArcs.length; k += 1) {
        const line = magnetArcs[k];
        line.visible = magOn;
        if (magOn) {
          const a = timeSec * 12 + (k * Math.PI) / 2;
          const pos = line.geometry.attributes.position;
          pos.setXYZ(0, mx0, 0.35, mz0);
          pos.setXYZ(1, mx0 + Math.cos(a + 0.35) * mr * 0.55, 0.65, mz0 + Math.sin(a + 0.35) * mr * 0.55);
          pos.setXYZ(2, mx0 + Math.cos(a) * mr, 0.22, mz0 + Math.sin(a) * mr);
          pos.needsUpdate = true;
        }
      }
      for (const rm of rampMeshes) {
        for (const ln of rm.ledNodes) {
          const pulse = 0.6 + 0.6 * Math.sin(timeSec * 8 - ln.idx * 0.7);
          ln.mesh.scale.setScalar(pulse);
        }
      }

      for (const fm of flipperMeshes) {
        fm.pivot.rotation.y = -fm.data.angle;
      }

      // High-Visibility Luminous 3D Pinballs + Ground Tracking Halo Rings + Glowing Trails!
      for (let i = 0; i < ballPool.length; i += 1) {
        const m = ballPool[i];
        const hm = haloPool[i];
        const beads = trailPool[i];
        const b = state.balls[i];
        if (!b) {
          m.visible = false;
          hm.visible = false;
          for (const bm of beads) bm.visible = false;
          continue;
        }
        m.visible = true;
        hm.visible = true;
        const bx = toX(b.x);
        const bz = toZ(b.y);
        const spd = Math.hypot(b.vx, b.vy);
        const airHop = b.layer === 1 ? 0 : Math.min(0.45, Math.max(0, (spd - 720) / 1400));
        const yPos = b.layer === 1 ? toY(58) : TABLE.ballRadius * S + airHop;
        m.position.set(bx, yPos, bz);

        // Glowing tracking halo ring right beneath the ball (cyan on ramps, radiant gold on table).
        hm.position.set(bx, b.layer === 1 ? yPos - 0.18 : 0.05, bz);
        hm.material.color.setHex(b.layer === 1 ? 0x7ef2ff : 0xffe878);
        const haloPulse = 1 + 0.14 * Math.sin(timeSec * 12 + i);
        hm.scale.setScalar(haloPulse);

        if (i === 0) {
          ballFollowLight.position.set(bx, yPos + 1.1, bz);
        }

        for (let t = 0; t < beads.length; t += 1) {
          const pt = b.trail[t + 1];
          if (!pt) {
            beads[t].visible = false;
            continue;
          }
          beads[t].visible = true;
          beads[t].position.set(toX(pt.x), yPos, toZ(pt.y));
          beads[t].scale.setScalar(1 - t * 0.18);
          beads[t].material.color.setHex(b.layer === 1 ? 0x7ef2ff : 0xffe484);
        }
      }

      // 3D Floating Score Callout Sprites!
      for (let i = 0; i < popupSprites.length; i += 1) {
        const sp = popupSprites[i];
        const pop = state.popups[i];
        if (!pop) {
          sp.visible = false;
          continue;
        }
        const key = `${pop.text}|${pop.color}`;
        let tex = popupTexCache.get(key);
        if (!tex) {
          tex = createPopupSpriteTexture(pop.text, pop.color);
          popupTexCache.set(key, tex);
        }
        sp.material.map = tex;
        sp.material.opacity = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        sp.material.needsUpdate = true;
        sp.scale.set(6.8, 0.88, 1);
        sp.position.set(toX(pop.x), 2.15 + i * 0.45, toZ(pop.y));
        sp.visible = true;
      }

      // 3D Spark Particles.
      for (let i = 0; i < sparkPool.length; i += 1) {
        const sp = sparkPool[i];
        const pt = state.particles[i];
        if (!pt) {
          sp.mesh.visible = false;
          continue;
        }
        const frac = Math.max(0, pt.life / pt.maxLife);
        sp.mesh.visible = true;
        sp.mesh.position.set(toX(pt.x), 0.55 + (1 - frac) * 1.4, toZ(pt.y));
        sp.mesh.scale.setScalar(0.55 + frac * 1.15);
        sp.mat.color.set(pt.color);
        sp.mat.opacity = frac;
      }

      // Animate Swirling 3D Snowflakes.
      const posAttr = snowGeo.getAttribute('position');
      for (let i = 0; i < snowCount; i += 1) {
        const sy = ((i * 37 - timeSec * (isBlizzard ? 4.2 : 1.3)) % 14 + 14) % 14 + 0.5;
        const sx = ((i * 73 + Math.sin(timeSec + i) * (isBlizzard ? 1.6 : 0.4)) % 24) - 12;
        posAttr.setXYZ(i, sx, sy, ((i * 97) % 24) - 12);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    },
  };
}

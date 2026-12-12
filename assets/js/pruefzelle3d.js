/* SterilVision · Prüfzelle 3D
   Prozedurales Modell der Prüfzelle: sechsachsiger Roboter (Proportionen
   wie Stäubli TX2-40, ohne Fremdlogo), Parallelgreifer, Siebkorb mit
   Instrumenten, Industriekamera (C-Mount, 16 mm, Filterrad) mit
   multispektralem LED-Ringlicht (W, 365, 405, 415, 540, 577, 630, 850 nm)
   und ein Bedienpanel (HMI) mit echtem Kamerabild aus der Szene.
   HMI-Texte bewusst englisch (Industriestandard, in allen Sprachen gleich).
   Nur three.js core, keine Addons, keine externen Anfragen.
   Gemeinsam genutzt von Sprachauswahl, Startseite und Vorschau. */

/* three.js erst laden, wenn das Gerät die Zelle schafft: sonst kein Download */
let THREE = null;

/* Kinematik (Meter) */
const H0 = 0.32;          // Tisch bis Schulterachse J2
const BASE_TOP = 0.124;   // Drehteller J1
const L1 = 0.225;         // Oberarm J2 bis J3
const L2 = 0.225;         // J3 bis J5
const J4_AT = 0.162;      // J4-Trennfuge auf dem Unterarm
const J6_OFF = 0.04;      // J5 bis Flansch J6
const TCP_OFF = 0.0925;   // Flansch bis Greifpunkt
const DT = J6_OFF + TCP_OFF;

/* Zelle */
const TRAY = { x: 0.305, z: 0.06, rot: Math.PI / 2, w: 0.30, d: 0.19, h: 0.046, floor: 0.008 };
const INSPECT_AT = [0.25, 0.265, -0.17];
const RING_Y = 0.5;       // Unterkante Ringlicht
const LENS_Y = RING_Y + 0.008;
const HOVER = 0.11;

/* Kanäle des Ringlichts. led: Farbe für das Auge, vis: sichtbare Stärke,
   sensor: Farbe, mit der die Monochromkamera den Kanal sieht.
   Filterrad vor dem Objektiv: offen für 405 bis 850 nm, Langpass 435 nm
   nur für das Fluoreszenzbild unter 365 nm (sonst blendet das UV-Licht) */
const CH = [
  { nm: 'W', led: '#f4f6f8', vis: 1.0, sensor: [1, 1, 1], feed: 1.0, gain: 1.0, exp: '2.0', db: 0 },
  { nm: 365, led: '#3a1f5c', vis: 0.15, sensor: [0.55, 0.35, 1], feed: 0.02, gain: 2.6, exp: '12.0', db: 12, lp: true },
  { nm: 405, led: '#6a3fd0', vis: 0.6, sensor: [0.42, 0.25, 1], feed: 0.22, gain: 1.9, exp: '4.0', db: 6 },
  { nm: 415, led: '#4b3bff', vis: 0.8, sensor: [0.29, 0.23, 1], feed: 1.0, gain: 1.0, exp: '3.0', db: 0 },
  { nm: 540, led: '#7cff3a', vis: 1.0, sensor: [0.49, 1, 0.23], feed: 1.0, gain: 1.0, exp: '3.0', db: 0 },
  { nm: 577, led: '#e5f23a', vis: 1.0, sensor: [0.9, 0.95, 0.23], feed: 1.0, gain: 1.0, exp: '3.0', db: 0 },
  { nm: 630, led: '#ff3a1e', vis: 0.9, sensor: [1, 0.23, 0.12], feed: 1.0, gain: 1.0, exp: '3.0', db: 0 },
  { nm: 850, led: '#3a0a0a', vis: 0.1, sensor: [1, 0.62, 0.55], feed: 1.0, gain: 1.15, exp: '5.0', db: 6 },
];
/* Blitzfolge je Prüfung (Sekunden), für das Auge verlangsamt */
const SEQ = [[0, 0.35], [1, 0.5], [2, 0.35], [3, 0.45], [4, 0.35], [5, 0.35], [6, 0.35], [7, 0.45]];
const SEQ_OFF = 0.15;
const FEED_GAIN = 0.3;
const SEQ_LEN = SEQ.reduce((s, x) => s + x[1], 0);
const PICK_SEQ = [2, 3, 4, 6, 7];

const THEME = {
  light: {
    bg: 0xf4f6f7, plate: '#e3e6e9', hole: '#9ea6ae', room: 0xb9c0c8, envBright: 1.0,
    hemi: [0xffffff, 0xc9ced4, 0.75], key: 2.6, rim: [0xffffff, 0.6], fill: 0.55, env: 0.9, exposure: 1.0,
  },
  dark: {
    bg: 0x08101a, plate: '#3a4048', hole: '#0b0e12', room: 0x0c1522, envBright: 1.0,
    hemi: [0xc8d6ee, 0x0a0f18, 0.35], key: 2.4, rim: [0x8fb4f0, 1.6], fill: 0.35, env: 0.85, exposure: 1.0,
  },
};

/* Protein in µg/cm² (Grenze nach ISO 15883-5: 6,4 µg/cm²), Hb ebenso */
const INSTR_INFO = [
  { id: 'SV-0417-2231', type: 'SCISSORS', name: 'Metzenbaum 145 mm', tray: 'TRAY 12 · 03/14', res: 'CHECK', note: 'Hb 2.1 µg/cm² · 415/630 nm' },
  { id: 'SV-0417-2232', type: 'FORCEPS', name: 'Adson 140 mm', tray: 'TRAY 12 · 04/14', res: 'OK', note: 'No finding · 8/8 channels' },
  { id: 'SV-0417-2233', type: 'CLAMP', name: 'Pean 125 mm', tray: 'TRAY 12 · 05/14', res: 'CHECK', note: 'Protein 7.2 µg/cm² · 365 nm' },
];
const STEPS = ['PICK', 'POSE', 'RGB', 'MSI', 'ANALYZE', 'PLACE', 'RELEASE'];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoother = t => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function capable() {
  const n = navigator;
  if (n.connection && n.connection.saveData) return false;
  if (typeof n.deviceMemory === 'number' && n.deviceMemory <= 2) return false;
  if (typeof n.hardwareConcurrency === 'number' && n.hardwareConcurrency <= 2) return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return false;
    let name = String(gl.getParameter(gl.RENDERER) || '');
    if (/^webkit/i.test(name)) {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    if (/swiftshader|llvmpipe|softpipe|software/i.test(name)) return false;
  } catch { return false; }
  return true;
}

/* Bildmarke laden (relativ zum Modul), null wenn nicht möglich */
function loadMark() {
  return new Promise(res => {
    try {
      const img = new Image();
      const to = setTimeout(() => res(null), 2500);
      img.onload = () => { clearTimeout(to); res(img); };
      img.onerror = () => { clearTimeout(to); res(null); };
      img.src = new URL('../brand/sv-mark.svg', import.meta.url).href;
    } catch { res(null); }
  });
}
/* Bildmarke eingefärbt in ein Canvas zeichnen */
const markCache = new Map();
function drawMark(ctx, img, x, y, h, color) {
  if (!img) return 0;
  const w = h * 450 / 314;
  const id = h + color;
  let c = markCache.get(id);
  if (!c || c.img !== img) {
    c = document.createElement('canvas');
    c.width = Math.ceil(w * 2); c.height = Math.ceil(h * 2);
    /* Software-Canvas: wird in das ebenfalls softwaregerenderte HMI gezeichnet */
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    c.img = img;
    markCache.set(id, c);
  }
  ctx.drawImage(c, x, y, w, h);
  return w;
}
const FONT = (px, w = 500) => `${w} ${px}px Archivo, "Helvetica Neue", Arial, sans-serif`;

/* ───────────── Geometrie-Helfer ───────────── */

function mergeGeos(list) {
  const geos = list.map(g => (g.index ? g.toNonIndexed() : g));
  const useUv = geos.every(g => g.attributes.uv);
  let n = 0;
  geos.forEach(g => { n += g.attributes.position.count; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = useUv ? new Float32Array(n * 2) : null;
  let o = 0;
  geos.forEach(g => {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (uv) out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  list.forEach(g => g.dispose());
  geos.forEach(g => g.dispose());
  return out;
}

function roundRectShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/* abgerundeter Quader: Breite x, Höhe y, Tiefe z */
function roundBox(w, h, d, r, bevel = Math.min(r, d / 2) * 0.8, seg = 5) {
  const g = new THREE.ExtrudeGeometry(roundRectShape(w - 2 * bevel, h - 2 * bevel, Math.max(0.0005, r - bevel)), {
    depth: Math.max(0.0001, d - 2 * bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: seg, curveSegments: 8,
  });
  g.translate(0, 0, -(d - 2 * bevel) / 2);
  return g;
}

/* Rotationskörper aus (r, y) mit runden Kanten (fillet) an jedem Eckpunkt */
function lathe(points, segs = 64, fillet = 0) {
  let pts = points.map(p => new THREE.Vector2(p[0], p[1]));
  if (fillet > 0) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const f = Math.min(fillet, a.distanceTo(b) / 2, b.distanceTo(c) / 2);
      const p0 = b.clone().add(a.clone().sub(b).setLength(f));
      const p1 = b.clone().add(c.clone().sub(b).setLength(f));
      for (let k = 0; k <= 5; k++) {
        const t = k / 5, u = 1 - t;
        out.push(new THREE.Vector2(u * u * p0.x + 2 * u * t * b.x + t * t * p1.x, u * u * p0.y + 2 * u * t * b.y + t * t * p1.y));
      }
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return new THREE.LatheGeometry(pts, segs);
}

function roundCyl(r, len, f, segs = 64) {
  return lathe([[0, -len / 2], [r, -len / 2], [r, len / 2], [0, len / 2]], segs, f);
}

/* Rändelring: gezahnter Ring, Achse Y */
function knurl(rIn, rOut, h, teeth, y0) {
  const s = new THREE.Shape();
  const n = teeth * 2;
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2, r = i % 2 ? rOut - 0.0007 : rOut;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  return g;
}

/* Zylinder zwischen zwei Punkten */
function cylBetween(a, b, r, segs = 16) {
  const d = new THREE.Vector3().subVectors(b, a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), segs);
  g.translate(0, d.length() / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

function linkShape(r1, r2, len, waist) {
  const th = Math.asin((r1 - r2) / len);
  const c = Math.cos(th), s = Math.sin(th);
  const sh = new THREE.Shape();
  sh.absarc(0, 0, r1, Math.PI - th, 2 * Math.PI + th, false);
  const pr2 = new THREE.Vector2(r2 * c, len + r2 * s);
  sh.quadraticCurveTo((r1 * c + pr2.x) / 2 - waist, (r1 * s + pr2.y) / 2, pr2.x, pr2.y);
  sh.absarc(0, len, r2, th, Math.PI - th, false);
  sh.quadraticCurveTo(-(r1 * c + pr2.x) / 2 + waist, (r1 * s + pr2.y) / 2, -r1 * c, r1 * s);
  return sh;
}

function strip(p0, c, p1, w0, w1, n = 18, roundEnd = false) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0];
    const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
    const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
    const dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
    const l = Math.hypot(dx, dy) || 1;
    let w = lerp(w0, w1, t) / 2;
    if (roundEnd && t > 0.85) w *= Math.sqrt(Math.max(0.05, 1 - ((t - 0.85) / 0.15) ** 2 * 0.85));
    L.push([x - dy / l * w, y + dx / l * w]);
    R.push([x + dy / l * w, y - dx / l * w]);
  }
  const s = new THREE.Shape();
  s.moveTo(L[0][0], L[0][1]);
  L.slice(1).forEach(p => s.lineTo(p[0], p[1]));
  R.reverse().forEach(p => s.lineTo(p[0], p[1]));
  s.closePath();
  return s;
}

function ringShape(cx, cy, ro, ri, ry = 1) {
  const s = new THREE.Shape();
  s.absellipse(cx, cy, ro, ro * ry, 0, Math.PI * 2, false);
  const h = new THREE.Path();
  h.absellipse(cx, cy, ri, ri * ry, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
}

function part(shape, t, z0 = 0) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: t - 0.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.35, bevelSegments: 2, curveSegments: 28,
  });
  g.translate(0, 0, z0 + 0.3);
  return g;
}

function finishInstrument(parts, thick) {
  const g = mergeGeos(parts);
  g.translate(0, 0, -thick / 2);
  g.scale(0.001, 0.001, 0.001);
  g.rotateX(-Math.PI / 2);
  g.computeBoundingSphere();
  return g;
}

function scissorsGeo() {
  const t = 1.7, P = [];
  [1, -1].forEach((sgn, i) => {
    const z = i * t;
    P.push(part(ringShape(-58, 11 * sgn, 9.5, 6.6, 0.82), t, z));
    P.push(part(strip([-50, 8.5 * sgn], [-28, 6 * sgn], [6, 0.6 * sgn], 4.2, 4.6), t, z));
    P.push(part(strip([2, 0.4 * sgn], [40, -0.4 * sgn], [78, -3.4], 5.2, 1.6, 22, true), t, z));
  });
  const screw = new THREE.CylinderGeometry(2.6, 2.6, 2 * t + 0.6, 24);
  screw.rotateX(Math.PI / 2); screw.translate(6, 0.2, t);
  P.push(screw);
  return finishInstrument(P, 2 * t);
}

function forcepsGeo() {
  const t = 2.0, P = [];
  const s = new THREE.Shape();
  s.moveTo(-68, -3.2);
  s.quadraticCurveTo(-74, 0, -68, 3.2);
  s.lineTo(-30, 5.8); s.lineTo(30, 5.2);
  s.quadraticCurveTo(58, 3.4, 70, 1.6);
  s.lineTo(70.6, 0.55); s.lineTo(52, 1.0); s.lineTo(-10, 2.0);
  s.quadraticCurveTo(-46, 1.2, -56, 0);
  s.quadraticCurveTo(-46, -1.2, -10, -2.0);
  s.lineTo(52, -1.0); s.lineTo(70.6, -0.55); s.lineTo(70, -1.6);
  s.quadraticCurveTo(58, -3.4, 30, -5.2);
  s.lineTo(-30, -5.8);
  s.closePath();
  P.push(part(s, t));
  for (let i = 0; i < 9; i++) {
    const x = -22 + i * 3.6;
    [1, -1].forEach(sg => {
      const r = new THREE.BoxGeometry(1.0, 2.6, 0.5);
      r.translate(x, 3.9 * sg, t + 0.15);
      P.push(r);
    });
  }
  return finishInstrument(P, t);
}

function clampGeo() {
  const t = 1.8, P = [];
  [1, -1].forEach((sgn, i) => {
    const z = i * t;
    P.push(part(ringShape(-56, 10.5 * sgn, 8.8, 6.0, 0.85), t, z));
    P.push(part(strip([-49, 8 * sgn], [-26, 5.2 * sgn], [10, 0.8 * sgn], 3.8, 4.4), t, z));
    P.push(part(strip([8, 0.3 * sgn], [36, 0.6], [62, 2.6], 4.6, 1.8, 18, true), t, z));
    const ratchet = new THREE.Shape();
    const y0 = 5.6 * sgn, y1 = 2.2 * sgn;
    ratchet.moveTo(-44, y0);
    for (let k = 0; k < 4; k++) { ratchet.lineTo(-44 + k * 3, y1); ratchet.lineTo(-42.5 + k * 3, y1 + 0.9 * sgn); }
    ratchet.lineTo(-32, y0 * 0.85);
    ratchet.closePath();
    P.push(part(ratchet, t, z));
  });
  const box = new THREE.CylinderGeometry(3.2, 3.2, 2 * t + 0.5, 24);
  box.rotateX(Math.PI / 2); box.translate(9, 0.4, t);
  P.push(box);
  return finishInstrument(P, 2 * t);
}

/* Rückstand auf dem Instrument: unregelmäßiger Fleck, Maße in mm */
function stainGeo(cx, cy, rx, ry, seed, top) {
  const s = new THREE.Shape();
  const n = 22;
  let r = seed;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  const k = [];
  for (let i = 0; i < n; i++) k.push(0.72 + rnd() * 0.36);
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2, f = k[i % n];
    const x = cx + Math.cos(a) * rx * f, y = cy + Math.sin(a) * ry * f;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  const g = new THREE.ShapeGeometry(s, 4);
  g.scale(0.001, 0.001, 0.001);
  g.rotateX(-Math.PI / 2);
  g.translate(0, top + 0.00004, 0);
  return g;
}

/* Profil 30 x 30 mm mit Nuten, Länge entlang Z */
function profileGeo(len) {
  const a = 0.015, slot = 0.004, dep = 0.003;
  const s = new THREE.Shape();
  const side = (sx, sy, ex, ey, nx, ny) => {
    const mx = (sx + ex) / 2, my = (sy + ey) / 2;
    const tx = (ex - sx), ty = (ey - sy), tl = Math.hypot(tx, ty);
    const ux = tx / tl, uy = ty / tl;
    s.lineTo(mx - ux * slot, my - uy * slot);
    s.lineTo(mx - ux * slot - nx * dep, my - uy * slot - ny * dep);
    s.lineTo(mx + ux * slot - nx * dep, my + uy * slot - ny * dep);
    s.lineTo(mx + ux * slot, my + uy * slot);
    s.lineTo(ex, ey);
  };
  s.moveTo(-a, -a);
  side(-a, -a, a, -a, 0, -1);
  side(a, -a, a, a, 1, 0);
  side(a, a, -a, a, 0, 1);
  side(-a, a, -a, -a, -1, 0);
  return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1 });
}
/* senkrechtes Profil auf dem Tisch */
function postGeo(len, x, z, rotY = 0) {
  const g = profileGeo(len);
  g.rotateX(-Math.PI / 2);
  g.rotateY(rotY);
  g.translate(x, 0, z);
  return g;
}

/* ───────────── Umgebung (Studio-Softboxen) ───────────── */

function studioEnvironment(renderer, theme) {
  const env = new THREE.Scene();
  const light = theme === 'light';
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: THEME[theme].room, side: THREE.BackSide }));
  room.position.y = 2;
  env.add(room);
  const panel = (w, h, pos, rot, lum, tint = 0xffffff) => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(lum), side: THREE.DoubleSide });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(...pos); p.rotation.set(...rot);
    env.add(p);
  };
  panel(3.2, 2.2, [0, 4.6, 0.4], [Math.PI / 2, 0, 0], light ? 3.2 : 4.5);
  panel(0.5, 3.6, [-4.4, 2.0, 1.2], [0, Math.PI / 2, 0], light ? 4.0 : 6.0);
  panel(0.5, 3.6, [4.4, 2.0, -0.8], [0, -Math.PI / 2, 0], light ? 3.0 : 4.0);
  panel(4.0, 1.2, [0.6, 1.6, 4.8], [0, Math.PI, 0], light ? 1.4 : 1.6);
  panel(2.4, 1.6, [-1.5, 2.2, -4.8], [0, 0, 0], 0.8, light ? 0xdfe6f0 : 0x9ab8ee);
  /* dunkler Boden: Stahl braucht Kontrast in der Spiegelung */
  panel(10, 10, [0, -0.9, 0], [-Math.PI / 2, 0, 0], light ? 0.32 : 0.06);
  panel(9, 0.2, [0, 0.05, -4.8], [0, 0, 0], 0.5);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.02);
  pm.dispose();
  env.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return rt;
}

/* ───────────── Schlauch (Rohr entlang Kurve, je Bild neu) ───────────── */

class Hose {
  constructor(material, seg = 44, rad = 10, r = 0.0037) {
    this.seg = seg; this.rad = rad; this.r = r;
    const n = (seg + 1) * (rad + 1);
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
    const idx = [];
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
      const a = i * (rad + 1) + j, b = (i + 1) * (rad + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.pts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    this.curve = new THREE.CatmullRomCurve3(this.pts, false, 'centripetal');
    this._p = new THREE.Vector3(); this._t = new THREE.Vector3(); this._n = new THREE.Vector3(0, 1, 0); this._b = new THREE.Vector3();
  }
  update() {
    const { seg, rad, r, pos, nor, curve } = this;
    const p = this._p, t = this._t, n = this._n, b = this._b;
    curve.getTangentAt(0, t);
    n.set(0, 1, 0);
    if (Math.abs(t.dot(n)) > 0.9) n.set(1, 0, 0);
    n.addScaledVector(t, -t.dot(n)).normalize();
    for (let i = 0; i <= seg; i++) {
      const u = i / seg;
      curve.getPointAt(u, p);
      curve.getTangentAt(u, t);
      n.addScaledVector(t, -t.dot(n)).normalize();
      b.crossVectors(t, n);
      for (let j = 0; j <= rad; j++) {
        const a = j / rad * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const nx = n.x * ca + b.x * sa, ny = n.y * ca + b.y * sa, nz = n.z * ca + b.z * sa;
        const k = (i * (rad + 1) + j) * 3;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
        pos[k] = p.x + nx * r; pos[k + 1] = p.y + ny * r; pos[k + 2] = p.z + nz * r;
      }
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
}

/* ───────────── Kamerabild auf dem HMI: Monochromsensor ───────────── */

const MONO_VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FEED_FRAG = /* glsl */`
uniform sampler2D tFeed;
uniform vec3 uChan;
uniform float uGain;
uniform vec4 uRoi;      // Mitte uv, halbe Größe uv
uniform float uRoiOn;
uniform float uFill;
uniform float uSeed;
uniform vec2 uRes;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
void main() {
  vec3 c = texture2D(tFeed, vUv).rgb;
  float m = dot(c, uChan) / max(dot(uChan, uChan), 1e-3) * uGain;
  m = m / (1.0 + m * 0.35);
  vec2 px = floor(vUv * uRes);
  /* Sensorrauschen wächst mit dem Signal (Schrotrauschen), dunkle Flächen bleiben ruhig */
  m += (hash(px) - 0.5) * 0.03 * sqrt(max(m, 0.0) + 0.02);
  m = clamp(m, 0.0, 1.0);
  vec3 col = vec3(m);
  vec2 d = abs(vUv - uRoi.xy) - uRoi.zw;
  float inside = step(max(d.x, d.y), 0.0);
  if (uFill > 0.5 && inside > 0.5 && m < 0.42) col = mix(col, vec3(0.816, 0.192, 0.176), 0.4);
  float edge = step(max(d.x, d.y), 0.0) * (1.0 - step(max(d.x, d.y), -1.4 / uRes.y));
  if (uRoiOn > 0.5 && edge > 0.5) col = vec3(0.816, 0.192, 0.176);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/* Kanalkacheln: 8 Bilder nebeneinander aus einem Atlas */
const TILE_FRAG = /* glsl */`
uniform sampler2D tAtlas;
uniform vec3 uChan[8];
uniform float uGain[8];
uniform float uHave[8];
uniform float uFrac;    // Anteil der Kachel an der Zelle
varying vec2 vUv;
void main() {
  float f = vUv.x * 8.0;
  float i = floor(f);
  float lx = fract(f) / uFrac;
  if (lx > 1.0) discard;
  int k = int(i);
  float have = 0.0; vec3 ch = vec3(1.0); float g = 1.0;
  for (int j = 0; j < 8; j++) { if (j == k) { have = uHave[j]; ch = uChan[j]; g = uGain[j]; } }
  if (have < 0.5) discard;
  vec3 c = texture2D(tAtlas, vec2((i + lx) / 8.0, vUv.y)).rgb;
  float m = dot(c, ch) / max(dot(ch, ch), 1e-3) * g;
  m = clamp(m / (1.0 + m * 0.35), 0.0, 1.0);
  gl_FragColor = vec4(vec3(m), 1.0);
  #include <colorspace_fragment>
}`;

/* ───────────── Bühne ───────────── */

const yieldToPage = () => new Promise(r => setTimeout(r, 0));

export async function createStage(host, opts = {}) {
  if (!host || !capable()) return null;
  try { THREE = await import('../../vendor/three.module.min.js'); } catch { return null; }
  const reduce = !!opts.reduce;
  const themeName = opts.theme === 'dark' ? 'dark' : 'light';
  const TH = THEME[themeName];
  const layout = opts.layout === 'hero' ? 'hero' : 'launcher';
  const callouts = opts.callouts || {};
  const hmiText = Object.assign({ release: 'RELEASE', reject: 'BLOCK', caption: 'Release by trained staff only' }, opts.hmi || {});
  const INSPECT = new THREE.Vector3(...INSPECT_AT);
  const cancelled = () => typeof opts.cancelled === 'function' && !!opts.cancelled();
  let building = true;
  const markP = loadMark();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
  } catch { return null; }
  if (!renderer.getContext()) { renderer.dispose(); return null; }
  const extra = [];   // Texturen und Ziele für dispose
  const bail = () => {
    try { extra.forEach(x => x.dispose()); renderer.dispose(); renderer.forceContextLoss(); } catch { /* egal */ }
    return null;
  };

  const dprFor = (w, h) => {
    let d = Math.min(window.devicePixelRatio || 1, 1.75);
    if (w * h * d * d > 3.6e6) d = Math.max(1, Math.sqrt(3.6e6 / (w * h)));
    return d;
  };
  renderer.setPixelRatio(dprFor(window.innerWidth, window.innerHeight));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = TH.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(TH.bg, 1);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:1;';
  let lostHandled = false;
  const onCtxLost = e => {
    e.preventDefault();
    if (lostHandled) return;
    lostHandled = true;
    if (typeof opts.onLost === 'function') setTimeout(() => { try { opts.onLost(); } catch { /* Seite */ } }, 0);
  };
  canvas.addEventListener('webglcontextlost', onCtxLost);

  await yieldToPage();
  if (cancelled()) return bail();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(TH.bg);
  scene.fog = new THREE.Fog(TH.bg, 1.5, 3.4);
  const envRT = studioEnvironment(renderer, themeName);
  extra.push(envRT);
  scene.environment = envRT.texture;
  scene.environmentIntensity = TH.env;
  await yieldToPage();
  if (cancelled()) return bail();

  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 20);
  camera.layers.enable(1);

  /* Licht */
  const hemi = new THREE.HemisphereLight(TH.hemi[0], TH.hemi[1], TH.hemi[2]);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff6ea, TH.key);
  key.position.set(-0.9, 1.9, 1.3);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(layout === 'hero' ? 1024 : 2048);
  const sc = key.shadow.camera;
  sc.left = -0.85; sc.right = 0.85; sc.top = 0.85; sc.bottom = -0.85; sc.near = 0.5; sc.far = 4.5;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; key.shadow.radius = 5;
  key.target.position.set(-0.05, 0.1, 0.05);
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(TH.rim[0], TH.rim[1]);
  rim.position.set(1.2, 1.0, -1.6);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xdfe8f6, TH.fill);
  fill.position.set(1.6, 0.6, 1.4);
  scene.add(fill);

  /* Materialien */
  const M = {
    yellow: new THREE.MeshPhysicalMaterial({ color: '#f2b200', roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1 }),
    white: new THREE.MeshPhysicalMaterial({ color: '#e4e5e2', roughness: 0.4, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.15 }),
    seam: new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.6 }),
    black: new THREE.MeshPhysicalMaterial({ color: '#16181b', roughness: 0.42, metalness: 0.1, clearcoat: 0.3, clearcoatRoughness: 0.3 }),
    anod: new THREE.MeshStandardMaterial({ color: '#1c1e21', roughness: 0.45, metalness: 0.6 }),
    camBody: new THREE.MeshStandardMaterial({ color: '#2a3036', roughness: 0.5, metalness: 0.55 }),
    lens: new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.55, metalness: 0.3 }),
    knurl: new THREE.MeshStandardMaterial({ color: '#0f1012', roughness: 0.7, metalness: 0.2 }),
    engr: new THREE.MeshBasicMaterial({ color: '#d8dadc' }),
    steel: new THREE.MeshPhysicalMaterial({ color: '#e2e6ea', roughness: 0.26, metalness: 0.8, envMapIntensity: 2.8, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
    screw: new THREE.MeshStandardMaterial({ color: '#b9bec4', roughness: 0.35, metalness: 1 }),
    wire: themeName === 'light'
      ? new THREE.MeshStandardMaterial({ color: '#9aa1a8', roughness: 0.4, metalness: 0.9, envMapIntensity: 0.6 })
      : new THREE.MeshStandardMaterial({ color: '#6c737a', roughness: 0.55, metalness: 0.9, envMapIntensity: 0.3 }),
    cover: new THREE.MeshPhysicalMaterial({ color: '#d99f00', roughness: 0.5, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
    hole: new THREE.MeshStandardMaterial({ color: TH.hole, roughness: 1, metalness: 0 }),
    alu: new THREE.MeshStandardMaterial({ color: '#b4bac0', roughness: 0.38, metalness: 1 }),
    profile: new THREE.MeshStandardMaterial({ color: themeName === 'light' ? '#9ba2aa' : '#59606a', roughness: 0.45, metalness: 0.9 }),
    hose: new THREE.MeshPhysicalMaterial({ color: '#2f6db8', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    cable: new THREE.MeshStandardMaterial({ color: '#1a1b1d', roughness: 0.6, metalness: 0 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#0a0d12', roughness: 0.05, metalness: 0.2, clearcoat: 1 }),
    filter: new THREE.MeshPhysicalMaterial({ color: '#f2e27a', roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }),
    ringFront: new THREE.MeshStandardMaterial({ color: '#c9cdd1', roughness: 0.6, metalness: 0.2 }),
    diffuser: new THREE.MeshStandardMaterial({ color: '#edeff0', emissive: new THREE.Color('#000000'), emissiveIntensity: 1, roughness: 0.85 }),
    led: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    housing: new THREE.MeshStandardMaterial({ color: '#2b2e31', roughness: 0.8, metalness: 0 }),
    grey: new THREE.MeshStandardMaterial({ color: '#c3c7cb', roughness: 0.7, metalness: 0 }),
    yellowPlate: new THREE.MeshStandardMaterial({ color: '#f2c200', roughness: 0.5 }),
    red: new THREE.MeshPhysicalMaterial({ color: '#c41a14', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    /* Signalsäule: Farbe nur im leuchtenden Segment, aus = milchig grau */
    stackG: new THREE.MeshStandardMaterial({ color: '#5c5f62', emissive: new THREE.Color('#2fbf5a'), emissiveIntensity: 0, roughness: 0.35, transparent: true, opacity: 0.6 }),
    stackY: new THREE.MeshStandardMaterial({ color: '#5c5f62', emissive: new THREE.Color('#f2b200'), emissiveIntensity: 0, roughness: 0.35, transparent: true, opacity: 0.6 }),
    stackR: new THREE.MeshStandardMaterial({ color: '#5c5f62', emissive: new THREE.Color('#d8281e'), emissiveIntensity: 0, roughness: 0.35, transparent: true, opacity: 0.6 }),
    ringEdge: new THREE.MeshBasicMaterial({ color: '#3a3d40', toneMapped: false }),
    tube: new THREE.MeshStandardMaterial({ color: '#c7ccd1', roughness: 0.35, metalness: 1 }),
    statusLed: new THREE.MeshBasicMaterial({ color: '#39c463' }),
    blood: new THREE.MeshStandardMaterial({ color: '#d9351f', roughness: 0.38, metalness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    protein: new THREE.MeshStandardMaterial({ color: '#b9b5a6', roughness: 0.55, metalness: 0.7, emissive: new THREE.Color('#8fe0ff'), emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };
  const tablePlateMat = new THREE.MeshStandardMaterial({ color: TH.plate, roughness: 0.62, metalness: themeName === 'light' ? 0.25 : 0.4 });

  const mesh = (geo, mat, cast = true, recv = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast; m.receiveShadow = recv;
    return m;
  };

  /* Tisch: Lochrasterplatte, Raster 25 mm. Die Bohrungen laufen außerhalb
     der Zelle aus, damit kein Punktraster unter dem Text liegt */
  {
    const plate = mesh(new THREE.BoxGeometry(9, 0.03, 9), tablePlateMat, false, true);
    plate.position.set(0, -0.015, 0);
    scene.add(plate);
    const hole = new THREE.CircleGeometry(0.003, 10);
    hole.rotateX(-Math.PI / 2);
    const P = 0.025, xs = [], m4 = new THREE.Matrix4();
    for (let x = -0.75; x <= 0.75001; x += P) for (let z = -0.8; z <= 0.7001; z += P) {
      if (Math.hypot(x, z) < 0.13) continue;
      const r = Math.hypot((x - 0.02) / 1.15, z + 0.05);
      const k = 1 - smooth((r - 0.42) / 0.2);
      if (k < 0.08) continue;
      xs.push([x, z, k]);
    }
    const holes = new THREE.InstancedMesh(hole, M.hole, xs.length);
    xs.forEach(([x, z, k], i) => holes.setMatrixAt(i, m4.makeScale(k, 1, k).setPosition(x, 0.0004, z)));
    holes.receiveShadow = false; holes.castShadow = false;
    scene.add(holes);
  }

  /* Siebkorb */
  const WIRE_R = 0.0007;
  const tray = new THREE.Group();
  tray.position.set(TRAY.x, 0, TRAY.z);
  tray.rotation.y = TRAY.rot;
  tray.updateMatrixWorld(true);
  scene.add(tray);
  {
    const { w, d, h, floor } = TRAY;
    const pitch = 0.0075, wr = WIRE_R;
    const unit = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
    const mats = [];
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    const qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
    const qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
    const qy = new THREE.Quaternion();
    const bar = (x, y, z, len, axis) => {
      q.copy(axis === 'x' ? qx : axis === 'z' ? qz : qy);
      s.set(wr, len, wr); p.set(x, y, z);
      mats.push(m4.compose(p, q, s).clone());
    };
    const nx = Math.round(w / pitch), nz = Math.round(d / pitch);
    for (let i = 0; i <= nz; i++) bar(0, floor, -d / 2 + i * d / nz, w, 'x');
    for (let i = 0; i <= nx; i++) bar(-w / 2 + i * w / nx, floor + 2 * wr, 0, d, 'z');
    for (let i = 0; i <= nx; i++) { const x = -w / 2 + i * w / nx; bar(x, floor + h / 2, d / 2, h, 'y'); bar(x, floor + h / 2, -d / 2, h, 'y'); }
    for (let i = 1; i < nz; i++) { const z = -d / 2 + i * d / nz; bar(w / 2, floor + h / 2, z, h, 'y'); bar(-w / 2, floor + h / 2, z, h, 'y'); }
    const rows = Math.round(h / pitch);
    for (let r = 1; r < rows; r++) {
      const y = floor + r * h / rows;
      bar(0, y, d / 2 + 2 * wr, w, 'x'); bar(0, y, -d / 2 - 2 * wr, w, 'x');
      bar(w / 2 + 2 * wr, y, 0, d, 'z'); bar(-w / 2 - 2 * wr, y, 0, d, 'z');
    }
    const inst = new THREE.InstancedMesh(unit, M.wire, mats.length);
    mats.forEach((mm, i) => inst.setMatrixAt(i, mm));
    inst.castShadow = true; inst.receiveShadow = true;
    tray.add(inst);
    const fr = [];
    const rod = (x, y, z, len, axis, r = 0.0019) => {
      const g = new THREE.CylinderGeometry(r, r, len, 12);
      if (axis === 'x') g.rotateZ(Math.PI / 2);
      if (axis === 'z') g.rotateX(Math.PI / 2);
      g.translate(x, y, z);
      fr.push(g);
    };
    [floor, floor + h].forEach(y => {
      rod(0, y, d / 2, w + 0.003, 'x'); rod(0, y, -d / 2, w + 0.003, 'x');
      rod(w / 2, y, 0, d + 0.003, 'z'); rod(-w / 2, y, 0, d + 0.003, 'z');
    });
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => {
      rod(a * w / 2, floor + h / 2, b * d / 2, h, 'y');
      const foot = new THREE.CylinderGeometry(0.004, 0.0045, floor, 16);
      foot.translate(a * (w / 2 - 0.012), floor / 2, b * (d / 2 - 0.012));
      fr.push(foot);
    });
    [1, -1].forEach(a => {
      const g = new THREE.TorusGeometry(0.03, 0.0018, 8, 32, Math.PI);
      g.rotateY(Math.PI / 2);
      g.translate(a * (w / 2 + 0.0005), floor + h, 0);
      fr.push(g);
    });
    tray.add(mesh(mergeGeos(fr), M.wire, true, true));
  }

  /* Instrumente im Korb: Längsachse X, Greifpunkt im Ursprung.
     Schere mit Blutrest (415 nm dunkel), Klemme mit Proteinrest (Fluoreszenz) */
  const INSTR = [
    { name: 'scissors', geo: scissorsGeo(), half: 0.0017, width: 0.0098, slot: [0.006, -0.058], yaw: 0.0, stain: { mat: M.blood, at: [21, 0.2, 5.5, 2.0, 7] } },
    { name: 'forceps', geo: forcepsGeo(), half: 0.001, width: 0.0108, slot: [-0.002, 0.0], yaw: Math.PI },
    { name: 'clamp', geo: clampGeo(), half: 0.0018, width: 0.0094, slot: [0.004, 0.058], yaw: 0.04, stain: { mat: M.protein, at: [30, -0.4, 4.5, 1.7, 3] } },
  ];
  const floorTop = TRAY.floor + 3 * WIRE_R;
  INSTR.forEach(it => {
    it.mesh = mesh(it.geo, M.steel, true, true);
    it.mesh.matrixAutoUpdate = false;
    if (it.stain) {
      const [cx, cy, rx, ry, seed] = it.stain.at;
      const sm = mesh(stainGeo(cx, cy, rx, ry, seed, it.half), it.stain.mat, false, true);
      it.mesh.add(sm);
      it.stainLocal = new THREE.Vector3(cx * 0.001, it.half, -cy * 0.001);
      it.stainSize = Math.max(rx, ry) * 0.001;
    }
    it.slotPos = new THREE.Vector3(it.slot[0], floorTop + it.half + 0.0003, it.slot[1]).applyMatrix4(tray.matrixWorld);
    it.yaw += TRAY.rot;
    it.slotQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), it.yaw);
    it.slotMatrix = new THREE.Matrix4().compose(it.slotPos, it.slotQuat, new THREE.Vector3(1, 1, 1));
    it.mesh.matrix.copy(it.slotMatrix);
    it.mesh.matrixWorldNeedsUpdate = true;
    scene.add(it.mesh);
  });

  const trayLight = new THREE.PointLight(0xf2f5fb, 0.06, 0.7, 2);
  trayLight.position.set(TRAY.x - 0.04, 0.2, TRAY.z + 0.06);
  scene.add(trayLight);
  await yieldToPage();
  if (cancelled()) return bail();

  /* ───────────── Kamerastation: Industriekamera, C-Mount-Objektiv, Ringlicht ───────────── */
  const station = new THREE.Group();
  station.position.set(INSPECT.x, 0, INSPECT.z);
  scene.add(station);
  let ledMesh = null;
  const ARM_Y = RING_Y + 0.135;           // Mitte des waagrechten Profils
  const ARM_A = Math.PI - 0.2, ARM_REACH = 0.27;
  const pillarX = Math.sin(ARM_A) * ARM_REACH, pillarZ = Math.cos(ARM_A) * ARM_REACH;
  {
    /* Ringlicht: Ø 110 mm, Bohrung 38 mm, 18 mm hoch, schwarz eloxiert */
    const RO = 0.055, RI = 0.019, RH = 0.018;
    const housing = lathe([[RI, RH], [RO - 0.002, RH], [RO, RH - 0.002], [RO, 0.003], [RO - 0.003, 0], [RO - 0.006, 0], [RO - 0.006, 0.002], [RI + 0.004, 0.002], [RI + 0.004, 0], [RI, 0], [RI, RH]], 96, 0.0008);
    housing.translate(0, RING_Y, 0);
    station.add(mesh(housing, M.anod, true, false));
    const front = new THREE.RingGeometry(RO - 0.0058, RO - 0.0031, 96, 1);
    front.rotateX(Math.PI / 2); front.translate(0, RING_Y + 0.0004, 0);
    station.add(mesh(front, M.ringFront, false, false));
    /* Lichtkante: schmaler Streifen am Unterrand, zeigt den aktiven Kanal
       auch von schräg oben (der Diffusor selbst ist von dort verdeckt) */
    const edge = new THREE.CylinderGeometry(RO + 0.0004, RO + 0.0004, 0.0026, 96, 1, true);
    edge.translate(0, RING_Y + 0.0028, 0);
    const edgeMesh = new THREE.Mesh(edge, M.ringEdge);
    station.add(edgeMesh);
    /* opaler Diffusor */
    const dif = new THREE.RingGeometry(RI + 0.004, RO - 0.006, 96, 1);
    dif.rotateX(Math.PI / 2); dif.translate(0, RING_Y + 0.0016, 0);
    station.add(mesh(dif, M.diffuser, false, false));
    /* 48 LEDs in zwei Reihen, 8 Kanäle je sechsmal: als weiche Flecken unter dem Diffusor */
    const dotTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    extra.push(dotTex);
    M.led.map = dotTex; M.led.transparent = true; M.led.depthWrite = false;
    const dot = new THREE.CircleGeometry(0.0042, 16);
    dot.rotateX(Math.PI / 2);
    ledMesh = new THREE.InstancedMesh(dot, M.led, 48);
    ledMesh.userData.ch = [];
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 48; i++) {
      const row = i % 2, k = i >> 1;
      const a = (k + row * 0.5) / 24 * Math.PI * 2;
      const r = row ? 0.0415 : 0.0305;
      ledMesh.setMatrixAt(i, m4.makeTranslation(Math.cos(a) * r, RING_Y + 0.0012, Math.sin(a) * r));
      ledMesh.setColorAt(i, new THREE.Color(0, 0, 0));
      ledMesh.userData.ch.push((k + row * 4) % 8);
    }
    ledMesh.renderOrder = 2;
    ledMesh.castShadow = false; ledMesh.receiveShadow = false;
    station.add(ledMesh);
    /* M8-Stecker am Ringlicht mit Kabel */
    const m8 = new THREE.CylinderGeometry(0.0045, 0.0045, 0.016, 16); m8.rotateZ(Math.PI / 2); m8.translate(-RO - 0.006, RING_Y + 0.009, 0);
    const m8n = new THREE.CylinderGeometry(0.0052, 0.0052, 0.006, 6); m8n.rotateZ(Math.PI / 2); m8n.translate(-RO - 0.002, RING_Y + 0.009, 0);
    station.add(mesh(mergeGeos([m8, m8n]), M.screw, false, false));

    /* Objektiv 16 mm: Ø 32 mm, 38 mm lang, Rändelringe für Fokus und Blende */
    const LB = LENS_Y, LT = RING_Y + 0.046;
    const lensBody = lathe([[0.0125, LB], [0.0148, LB], [0.0152, LB + 0.002], [0.0152, LT - 0.004], [0.0118, LT - 0.002], [0.0118, LT]], 64, 0.0006);
    station.add(mesh(lensBody, M.lens, true, false));
    station.add(mesh(mergeGeos([knurl(0.0148, 0.0163, 0.0075, 60, LB + 0.004), knurl(0.0148, 0.0161, 0.0055, 60, LB + 0.019)]), M.knurl, false, false));
    /* weiße Gravur: Blenden- und Entfernungsskala als feine Striche */
    const marks = [];
    for (let i = 0; i < 9; i++) {
      const a = -0.6 + i * 0.15;
      const g = new THREE.BoxGeometry(0.0004, i % 2 ? 0.0012 : 0.002, 0.0004);
      g.translate(0, LB + 0.0145, 0.0153); g.rotateY(a); marks.push(g);
    }
    for (let i = 0; i < 7; i++) {
      const a = -0.5 + i * 0.17;
      const g = new THREE.BoxGeometry(0.0004, 0.0016, 0.0004);
      g.translate(0, LB + 0.0275, 0.0153); g.rotateY(a); marks.push(g);
    }
    const idx = new THREE.BoxGeometry(0.0005, 0.0026, 0.0004); idx.translate(0, LB + 0.0145, 0.01535); marks.push(idx);
    station.add(mesh(mergeGeos(marks), M.engr, false, false));
    /* Klemmschrauben M2 an beiden Ringen */
    const thumbs = [LB + 0.0078, LB + 0.0218].map((y, i) => {
      const g = new THREE.CylinderGeometry(0.0016, 0.0016, 0.004, 12); g.rotateZ(Math.PI / 2);
      g.translate(0.0178, y, 0); g.rotateY(0.9 + i * 0.5); return g;
    });
    station.add(mesh(mergeGeos(thumbs), M.screw, false, false));
    /* Frontglas und Filterrad: offen, Langpass 435 nm nur für 365 nm */
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.0122, 40), M.glass);
    glass.rotation.x = Math.PI / 2; glass.position.y = LB + 0.0004;
    station.add(glass);
    const filt = new THREE.Mesh(new THREE.CircleGeometry(0.0145, 40), M.filter);
    filt.rotation.x = Math.PI / 2; filt.position.y = LB - 0.0012;
    filt.renderOrder = 3;
    station.add(filt);

    /* Kamera 29 x 29 x 36 mm, C-Mount-Flansch, Kühlrippen an den Seiten */
    const CB = LT, CS = 0.029, CHt = 0.0363;
    const flange = lathe([[0.0118, CB - 0.0005], [0.0135, CB - 0.0005], [0.0135, CB + 0.003], [0.0118, CB + 0.003]], 48, 0.0004);
    station.add(mesh(flange, M.screw, false, false));
    const body = roundBox(CS, CHt, CS, 0.0018, 0.0012, 3);
    body.translate(0, CB + 0.003 + CHt / 2, 0);
    const fins = [];
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 5; i++) {
      const fy = CB + 0.009 + i * 0.0055;
      const f = new THREE.BoxGeometry(0.0016, 0.0028, CS - 0.006); f.translate(s * (CS / 2 + 0.0007), fy, 0); fins.push(f);
    }
    station.add(mesh(mergeGeos([body, ...fins]), M.camBody, true, false));
    /* Gewindebohrungen M3 vorne und M2 auf der Front */
    const holesC = [];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
      const h = new THREE.CircleGeometry(0.0013, 12); h.translate(a * 0.008, CB + 0.003 + CHt / 2 + b * 0.011, CS / 2 + 0.00005); holesC.push(h);
    });
    station.add(mesh(mergeGeos(holesC), M.hole, false, false));
    /* Rückseite oben: USB 3.0 Micro-B mit zwei Schrauben, 6-poliger GPIO, zwei Status-LEDs */
    const topY = CB + 0.003 + CHt;
    const usb = roundBox(0.013, 0.012, 0.007, 0.0012, 0.0008, 2); usb.translate(0, topY + 0.006, -0.004);
    const relief = new THREE.CylinderGeometry(0.0034, 0.0042, 0.012, 16); relief.translate(0, topY + 0.018, -0.004);
    const gpio = new THREE.CylinderGeometry(0.0042, 0.0042, 0.006, 16); gpio.translate(0.0, topY + 0.003, 0.0085);
    station.add(mesh(mergeGeos([usb, relief, gpio]), M.cable, false, false));
    const scr = [-1, 1].map(s => { const g = new THREE.CylinderGeometry(0.0011, 0.0011, 0.004, 10); g.translate(s * 0.0085, topY + 0.008, -0.004); return g; });
    station.add(mesh(mergeGeos(scr), M.screw, false, false));
    const sl = [-1, 1].map(s => { const g = new THREE.CircleGeometry(0.0006, 8); g.rotateX(-Math.PI / 2); g.translate(s * 0.006 + 0.006, topY + 0.0001, 0.009); return g; });
    station.add(new THREE.Mesh(mergeGeos(sl), M.statusLed));

    /* Winkel aus 4 mm Aluminium: trägt Kamera und Ringlicht, oben am Profil verschraubt */
    const bz = -CS / 2 - 0.002;
    const vert = new THREE.BoxGeometry(0.042, ARM_Y - 0.015 - (RING_Y + RH), 0.004);
    vert.translate(0, (ARM_Y - 0.015 + RING_Y + RH) / 2, bz);
    const topTab = new THREE.BoxGeometry(0.042, 0.004, 0.05); topTab.translate(0, ARM_Y - 0.017, bz - 0.023);
    const footTab = new THREE.BoxGeometry(0.042, 0.004, 0.02); footTab.translate(0, RING_Y + RH + 0.002, bz + 0.003);
    station.add(mesh(mergeGeos([vert, topTab, footTab]), M.alu, true, false));
    /* Schraubenköpfe M3 */
    const heads = [];
    [[-0.012, CB + 0.012], [0.012, CB + 0.012], [-0.012, CB + 0.03], [0.012, CB + 0.03], [-0.014, ARM_Y - 0.03], [0.014, ARM_Y - 0.03]].forEach(([x, y]) => {
      const g = new THREE.CylinderGeometry(0.0026, 0.0026, 0.002, 12); g.rotateX(Math.PI / 2); g.translate(x, y, bz - 0.003); heads.push(g);
    });
    [[-0.014, -0.012], [0.014, -0.012], [-0.014, -0.036], [0.014, -0.036]].forEach(([x, z]) => {
      const g = new THREE.CylinderGeometry(0.0026, 0.0026, 0.002, 12); g.translate(x, ARM_Y - 0.0145, bz + z); heads.push(g);
    });
    station.add(mesh(mergeGeos(heads), M.screw, false, false));

    /* Ausleger und Säule aus Profil 30 x 30 */
    const arm = profileGeo(ARM_REACH + 0.04); arm.translate(0, 0, -0.03); arm.rotateY(ARM_A); arm.translate(0, ARM_Y, 0);
    const pillar = postGeo(ARM_Y + 0.03, pillarX, pillarZ);
    station.add(mesh(mergeGeos([arm, pillar]), M.profile, true, true));
    const corner = roundBox(0.034, 0.034, 0.034, 0.003); corner.translate(pillarX, ARM_Y, pillarZ);
    const foot = roundBox(0.09, 0.012, 0.09, 0.006, 0.002); foot.translate(pillarX, 0.006, pillarZ);
    station.add(mesh(mergeGeos([corner, foot]), M.anod, true, true));

    /* USB-Kabel: aus der Zugentlastung nach oben, am Profil entlang zur Säule, dann hinunter */
    const dir = new THREE.Vector3(Math.sin(ARM_A), 0, Math.cos(ARM_A));
    const side = new THREE.Vector3(dir.z, 0, -dir.x).multiplyScalar(0.02);
    const at = (d, y) => new THREE.Vector3(dir.x * d, y, dir.z * d).add(side);
    const cabPts = [
      new THREE.Vector3(0, topY + 0.024, -0.004), new THREE.Vector3(0, topY + 0.04, -0.01), at(0.04, ARM_Y + 0.004),
      at(0.12, ARM_Y + 0.002), at(0.2, ARM_Y + 0.003), at(ARM_REACH - 0.01, ARM_Y - 0.01),
      at(ARM_REACH - 0.005, ARM_Y - 0.1), at(ARM_REACH - 0.006, 0.2), at(ARM_REACH - 0.006, 0.02),
    ];
    const cab = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cabPts, false, 'centripetal'), 90, 0.0028, 8, false);
    station.add(mesh(cab, M.cable, true, false));
    /* Ringlicht-Kabel am Winkel hoch */
    const rPts = [new THREE.Vector3(-RO - 0.014, RING_Y + 0.009, 0), new THREE.Vector3(-RO - 0.02, RING_Y + 0.04, -0.005), new THREE.Vector3(-0.03, RING_Y + 0.08, bz - 0.006), new THREE.Vector3(-0.02, ARM_Y - 0.02, bz - 0.012), at(0.05, ARM_Y + 0.006).add(new THREE.Vector3(0, 0, 0))];
    station.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts, false, 'centripetal'), 40, 0.0019, 8, false), M.cable, true, false));
    /* Kabelbinder */
    const ties = [0.1, 0.17, 0.23].map(d => { const p = at(d, ARM_Y); const g = new THREE.TorusGeometry(0.004, 0.0009, 6, 14); g.rotateY(ARM_A); g.translate(p.x, p.y + 0.002, p.z); return g; });
    station.add(mesh(mergeGeos(ties), M.black, false, false));
  }
  /* Spot unter dem Ring: nimmt die Kanalfarbe an */
  const spot = new THREE.SpotLight(0xffffff, 0, 0, 0.46, 0.75, 2);
  spot.position.set(INSPECT.x, RING_Y - 0.005, INSPECT.z);
  spot.target.position.set(INSPECT.x, 0, INSPECT.z);
  scene.add(spot, spot.target);
  const ringWorld = new THREE.Vector3(INSPECT.x, RING_Y, INSPECT.z);
  const camWorld = new THREE.Vector3(INSPECT.x, RING_Y + 0.07, INSPECT.z);
  const ringLook = ringWorld.clone().add(new THREE.Vector3(0, -0.012, 0));
  const dollyEnd = ringWorld.clone().add(new THREE.Vector3(0.22, -0.26, -0.04));

  /* Prüfkamera: sitzt im Objektiv und blickt nach unten. 2/3"-Sensor 2448 x 2048
     (6:5) hinter 16 mm: rund 27° vertikal. Greifer und Flansch bleiben im Bild,
     nur das Handgelenk direkt vor der Linse schneidet die Nahebene weg */
  const FEED_W = 300, FEED_H = 250, TILE_W = 90, TILE_H = 75;
  const feedCam = new THREE.PerspectiveCamera(27, FEED_W / FEED_H, 0.155, 1.2);
  feedCam.position.set(INSPECT.x, LENS_Y, INSPECT.z);
  feedCam.up.set(Math.sin(0.5), 0, Math.cos(0.5)).negate();
  feedCam.lookAt(INSPECT.x, 0, INSPECT.z);
  feedCam.updateMatrixWorld(true);
  feedCam.layers.set(0);
  const feedRT = new THREE.WebGLRenderTarget(FEED_W, FEED_H, { samples: 4, type: THREE.HalfFloatType });
  const atlasRT = new THREE.WebGLRenderTarget(TILE_W * 8, TILE_H, { type: THREE.HalfFloatType });
  extra.push(feedRT, atlasRT);

  await yieldToPage();
  if (cancelled()) return bail();

  /* ───────────── Roboter ───────────── */
  const robot = new THREE.Group();
  scene.add(robot);
  const J = {};
  const decalTex = new THREE.CanvasTexture(document.createElement('canvas'));
  decalTex.colorSpace = THREE.SRGBColorSpace;
  extra.push(decalTex);
  {
    const adapterMesh = mesh(roundBox(0.2, 0.2, 0.012, 0.014, 0.002), M.black, false, true);
    adapterMesh.rotation.x = -Math.PI / 2; adapterMesh.position.y = 0.006;
    robot.add(adapterMesh);
    const base = lathe([[0, 0.012], [0.09, 0.012], [0.09, 0.03], [0.079, 0.06], [0.074, 0.116], [0.06, 0.12], [0, 0.12]], 72, 0.008);
    robot.add(mesh(base, M.yellow));
    const seam = new THREE.CylinderGeometry(0.0715, 0.0715, 0.004, 72);
    seam.translate(0, 0.122, 0);
    robot.add(mesh(seam, M.seam, false, false));
    const plug = roundBox(0.05, 0.045, 0.06, 0.008);
    plug.translate(-0.085, 0.038, 0);
    robot.add(mesh(plug, M.black));
    const bolts = [];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.2;
      const b = new THREE.CylinderGeometry(0.004, 0.004, 0.004, 12);
      b.translate(Math.cos(a) * 0.081, 0.032, Math.sin(a) * 0.081);
      bolts.push(b);
    }
    robot.add(mesh(mergeGeos(bolts), M.anod, false, false));
    J.robotAnchor = new THREE.Object3D(); J.robotAnchor.position.set(-0.06, 0.09, 0.05); robot.add(J.robotAnchor);

    const j1 = new THREE.Group(); j1.position.y = BASE_TOP; robot.add(j1); J.j1 = j1;
    const sh = H0 - BASE_TOP;
    j1.add(mesh(lathe([[0, 0], [0.071, 0], [0.069, 0.08], [0.066, sh], [0, sh]], 72, 0.004), M.yellow));
    const shoulder = roundCyl(0.073, 0.112, 0.018, 72);
    shoulder.rotateX(Math.PI / 2); shoulder.translate(0, sh, -0.025);
    j1.add(mesh(shoulder, M.yellow));

    const j2 = new THREE.Group(); j2.position.y = sh; j1.add(j2); J.j2 = j2;
    const ua = new THREE.ExtrudeGeometry(linkShape(0.066, 0.05, L1, 0.01), {
      depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.011, bevelSegments: 8, curveSegments: 64,
    });
    ua.translate(0, 0, 0.031 + 0.012);
    j2.add(mesh(ua, M.yellow));
    const cover = (r, y) => {
      const c = new THREE.CylinderGeometry(r, r, 0.003, 64); c.rotateX(Math.PI / 2); c.translate(0, y, 0.0846);
      const f = new THREE.CylinderGeometry(r + 0.0018, r + 0.0018, 0.0016, 64); f.rotateX(Math.PI / 2); f.translate(0, y, 0.0846);
      return [c, f];
    };
    const [cA, fA] = cover(0.04, 0), [cB, fB] = cover(0.028, L1);
    j2.add(mesh(mergeGeos([cA, cB]), M.cover, false, false));
    j2.add(mesh(mergeGeos([fA, fB]), M.seam, false, false));
    /* SterilVision-Marke auf dem Oberarm, dunkel auf Gelb */
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.078 * 0.62), new THREE.MeshStandardMaterial({
      map: decalTex, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    decal.position.set(0.001, L1 * 0.53, 0.0852);
    decal.rotation.z = Math.PI / 2;
    j2.add(decal);

    const j3 = new THREE.Group(); j3.position.y = L1; j2.add(j3); J.j3 = j3;
    const elbow = roundCyl(0.052, 0.09, 0.014, 64);
    elbow.rotateX(Math.PI / 2); elbow.translate(0, 0, -0.008);
    j3.add(mesh(elbow, M.yellow));
    j3.add(mesh(lathe([[0, -0.07], [0.028, -0.068], [0.044, -0.045], [0.047, -0.005], [0.043, 0.08], [0.0375, J4_AT], [0, J4_AT]], 64, 0.012), M.yellow));
    const s2 = new THREE.CylinderGeometry(0.0385, 0.0385, 0.003, 64); s2.translate(0, J4_AT + 0.0012, 0);
    j3.add(mesh(s2, M.seam, false, false));
    J.hoseA = new THREE.Object3D(); J.hoseA.position.set(-0.012, 0.11, 0.04); j3.add(J.hoseA);
    const clip = roundBox(0.016, 0.012, 0.012, 0.003); clip.translate(-0.012, 0.11, 0.038);
    j3.add(mesh(clip, M.black, false, false));

    const j4 = new THREE.Group(); j4.position.y = J4_AT + 0.003; j3.add(j4); J.j4 = j4;
    const w5 = L2 - J4_AT - 0.003;
    j4.add(mesh(lathe([[0, 0], [0.036, 0], [0.034, 0.024], [0, 0.024]], 64, 0.002), M.yellow));
    j4.add(mesh(lathe([[0, 0.022], [0.034, 0.022], [0.031, w5], [0, w5]], 64, 0.004), M.white));
    const wc = roundCyl(0.035, 0.08, 0.012, 64); wc.rotateX(Math.PI / 2); wc.translate(0, w5, 0);
    j4.add(mesh(wc, M.white));

    const j5 = new THREE.Group(); j5.position.y = w5; j4.add(j5); J.j5 = j5;
    j5.add(mesh(lathe([[0, 0], [0.026, 0], [0.025, 0.03], [0, 0.03]], 48, 0.003), M.white));
    j5.add(mesh(lathe([[0, 0.029], [0.025, 0.029], [0.025, 0.037], [0, 0.037]], 48, 0.001), M.steel));

    const j6 = new THREE.Group(); j6.position.y = J6_OFF; j5.add(j6); J.j6 = j6;
    j6.add(mesh(lathe([[0, 0], [0.022, 0], [0.022, 0.009], [0, 0.009]], 48, 0.0015), M.anod));
    const gb = roundBox(0.066, 0.04, 0.034, 0.005); gb.translate(0, 0.029, 0);
    j6.add(mesh(gb, M.black));
    const rail = roundBox(0.074, 0.006, 0.014, 0.002); rail.translate(0, 0.0505, 0);
    j6.add(mesh(rail, M.anod));
    const valve = roundBox(0.018, 0.016, 0.01, 0.003); valve.translate(0.014, 0.026, 0.021);
    j6.add(mesh(valve, M.anod, false, false));
    J.hoseB = new THREE.Object3D(); J.hoseB.position.set(0.014, 0.026, 0.026); j6.add(J.hoseB);
    const fShape = new THREE.Shape();
    fShape.moveTo(-0.0045, 0); fShape.lineTo(0.0045, 0); fShape.lineTo(0.0045, 0.03); fShape.lineTo(0.0, 0.045); fShape.lineTo(-0.0045, 0.045); fShape.closePath();
    const fGeo = new THREE.ExtrudeGeometry(fShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.0008, bevelSegments: 2 });
    fGeo.translate(0, 0, -0.006);
    J.fingers = [1, -1].map(sg => {
      const f = mesh(fGeo, M.black);
      f.scale.x = -sg;
      f.position.set(0, 0.048, 0);
      j6.add(f);
      return { m: f, sg };
    });
    J.tcp = new THREE.Object3D(); J.tcp.position.y = TCP_OFF; j6.add(J.tcp);
  }
  const hose = new Hose(M.hose);
  scene.add(hose.mesh);

  await yieldToPage();
  if (cancelled()) return bail();

  /* ───────────── Bedienpanel, Not-Halt, Signalsäule ───────────── */
  const HMI_W = 1366, HMI_H = 768, HMI_S = 1.5;
  const hmiCanvas = document.createElement('canvas');
  hmiCanvas.width = Math.round(HMI_W * HMI_S); hmiCanvas.height = Math.round(HMI_H * HMI_S);
  const hctx = hmiCanvas.getContext('2d', { willReadFrequently: true });
  /* Bildschirminhalt als Pixelpuffer: der Upload direkt aus einem Canvas ist
     auf manchen Treibern sehr langsam (Rücklesen). Nach dem ersten Bild
     werden nur geänderte Bänder gelesen und per texSubImage2D ersetzt. */
  const hmiPix = new Uint8Array(hmiCanvas.width * hmiCanvas.height * 4);
  const hmiTex = new THREE.DataTexture(hmiPix, hmiCanvas.width, hmiCanvas.height, THREE.RGBAFormat, THREE.UnsignedByteType);
  /* RGBA8 ohne sRGB-Format: Mipmaps entstehen auf der GPU, der Shader gibt die
     sRGB-Werte unverändert aus */
  hmiTex.colorSpace = THREE.NoColorSpace;
  hmiTex.flipY = false;
  hmiTex.generateMipmaps = true;
  hmiTex.minFilter = THREE.LinearMipmapLinearFilter;
  hmiTex.magFilter = THREE.LinearFilter;
  let hmiUploaded = false, hmiForceFull = true;
  const bandKeys = [];
  const v2 = new THREE.Vector2();
  function flushHmi(bands) {
    const S = HMI_S, cw = hmiCanvas.width, chh = hmiCanvas.height;
    if (hmiForceFull || !hmiUploaded) {
      hmiPix.set(hctx.getImageData(0, 0, cw, chh).data);
      hmiTex.needsUpdate = true;
      hmiUploaded = true; hmiForceFull = false;
      bands.forEach((b, i) => { bandKeys[i] = b.key; });
      return;
    }
    bands.forEach((b, i) => {
      if (bandKeys[i] === b.key) return;
      bandKeys[i] = b.key;
      const x0 = Math.floor(b.x * S), y0 = Math.floor(b.y * S);
      const w = Math.min(cw - x0, Math.ceil(b.w * S) + 1), h = Math.min(chh - y0, Math.ceil(b.h * S) + 1);
      const d = hctx.getImageData(x0, y0, w, h);
      const src = new THREE.DataTexture(d.data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
      renderer.copyTextureToTexture(src, hmiTex, null, v2.set(x0, y0));
    });
  }
  hmiTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  extra.push(hmiTex);
  const plateTex = new THREE.CanvasTexture(document.createElement('canvas'));
  plateTex.colorSpace = THREE.SRGBColorSpace;
  extra.push(plateTex);
  const bezelTex = new THREE.CanvasTexture(document.createElement('canvas'));
  bezelTex.colorSpace = THREE.SRGBColorSpace;
  extra.push(bezelTex);

  const SW = 0.345, SH = 0.194;               // aktive Fläche 15,6"
  /* Bereiche im Panel (Pixel auf 1366 x 768) */
  const FEED = { x: 24, y: 124, w: 600, h: 500 };          // 6:5 wie der Sensor
  const STRIP = { x: 24, y: 642, w: 600, h: 55, tw: 66 };   // Kacheln 66 x 55
  const COL = { x: 664, w: 678 };
  const hmi = new THREE.Group();
  const HMI_POS = new THREE.Vector3(-0.31, 0.43, -0.13);
  hmi.position.copy(HMI_POS);
  hmi.rotation.set(-0.21, 0.5, 0, 'YXZ');
  scene.add(hmi);
  const toPanel = (px, py, w, h) => ({ x: (px + w / 2) / HMI_W * SW - SW / 2, y: SH / 2 - (py + h / 2) / HMI_H * SH, w: w / HMI_W * SW, h: h / HMI_H * SH });
  let feedMat = null, tileMat = null, progMesh = null, feedPlane = null;
  const PROG = { x: 0, y: 0, w: 1 };
  {
    const housing = roundBox(0.415, 0.275, 0.05, 0.01, 0.004, 3);
    hmi.add(mesh(housing, M.housing, true, true));
    const SCREEN_Y = 0.006;
    const border = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.006, SH + 0.006), new THREE.MeshBasicMaterial({ color: '#0b0c0d' }));
    border.position.set(0, SCREEN_Y, 0.02505);
    hmi.add(border);
    const screenGeo = new THREE.PlaneGeometry(SW, SH);
    { const uv = screenGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); }
    const screen = new THREE.Mesh(screenGeo, new THREE.ShaderMaterial({
      uniforms: { map: { value: hmiTex }, uLevel: { value: themeName === 'light' ? 0.95 : 0.88 } },
      vertexShader: MONO_VERT,
      fragmentShader: 'uniform sampler2D map; uniform float uLevel; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(map, vUv).rgb * uLevel, 1.0); }',
      toneMapped: false,
    }));
    screen.position.set(0, SCREEN_Y, 0.0251);
    hmi.add(screen);
    /* Live-Bild als eigene Fläche im Kamerabereich */
    feedMat = new THREE.ShaderMaterial({
      uniforms: {
        tFeed: { value: feedRT.texture }, uChan: { value: new THREE.Vector3(1, 1, 1) }, uGain: { value: 1 },
        uRoi: { value: new THREE.Vector4(0.5, 0.5, 0.05, 0.05) }, uRoiOn: { value: 0 }, uFill: { value: 0 }, uSeed: { value: 0 },
        uRes: { value: new THREE.Vector2(FEED_W, FEED_H) },
      },
      vertexShader: MONO_VERT, fragmentShader: FEED_FRAG, toneMapped: false,
    });
    const fr = toPanel(FEED.x, FEED.y, FEED.w, FEED.h);
    feedPlane = new THREE.Mesh(new THREE.PlaneGeometry(fr.w, fr.h), feedMat);
    feedPlane.position.set(fr.x, fr.y + SCREEN_Y, 0.0253);
    hmi.add(feedPlane);
    tileMat = new THREE.ShaderMaterial({
      uniforms: {
        tAtlas: { value: atlasRT.texture },
        uChan: { value: CH.map(c => new THREE.Vector3(...c.sensor)) },
        uGain: { value: CH.map(c => c.gain * FEED_GAIN) },
        uHave: { value: CH.map(() => 0) },
        uFrac: { value: STRIP.tw / (STRIP.w / 8) },
      },
      vertexShader: MONO_VERT, fragmentShader: TILE_FRAG, toneMapped: false,
    });
    const tr = toPanel(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
    const tilePlane = new THREE.Mesh(new THREE.PlaneGeometry(tr.w, tr.h), tileMat);
    tilePlane.position.set(tr.x, tr.y + SCREEN_Y, 0.0253);
    hmi.add(tilePlane);
    /* Fortschritt der Prüfung: Balken unter dem Statusfeld, ohne Canvas-Upload */
    progMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#2c3034', toneMapped: false }));
    progMesh.userData.screenY = SCREEN_Y;
    hmi.add(progMesh);
    /* Glas: schwache Spiegelung, kein Leuchten */
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.012, SH + 0.012), new THREE.MeshStandardMaterial({
      color: '#000000', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.08, envMapIntensity: 1.2, depthWrite: false,
    }));
    glass.position.set(0, SCREEN_Y, 0.0262);
    glass.renderOrder = 3;
    hmi.add(glass);
    /* eingravierte Marke links unten auf der Blende */
    const bez = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.012), new THREE.MeshBasicMaterial({ map: bezelTex, transparent: true, depthWrite: false }));
    bez.position.set(-0.125, -0.1255, 0.0252);
    hmi.add(bez);
    /* Rückseite: VESA-100-Platte, Neigegelenk */
    const vesa = roundBox(0.12, 0.12, 0.008, 0.004); vesa.translate(0, 0, -0.029);
    const joint = new THREE.CylinderGeometry(0.018, 0.018, 0.07, 24); joint.rotateZ(Math.PI / 2); joint.translate(0, 0, -0.05);
    const knuckle = roundBox(0.04, 0.04, 0.03, 0.006); knuckle.translate(0, 0, -0.045);
    hmi.add(mesh(mergeGeos([vesa, knuckle]), M.anod, true, false));
    hmi.add(mesh(joint, M.tube, true, false));
  }
  hmi.updateMatrixWorld(true);
  hmi.traverse(o => o.layers.set(1));
  /* Säule mit Schwenkarm, Not-Halt, Typschild, Signalsäule */
  const POST = new THREE.Vector3(-0.42, 0, -0.30);
  const postTop = 0.6;
  const furn = new THREE.Group();
  scene.add(furn);
  const plateAnchor = new THREE.Vector3();
  {
    const faceYaw = 0.5;
    furn.add(mesh(postGeo(postTop, POST.x, POST.z, faceYaw), M.profile, true, true));
    const pf = roundBox(0.09, 0.012, 0.09, 0.006, 0.002); pf.translate(POST.x, 0.006, POST.z);
    furn.add(mesh(pf, M.anod, true, true));
    /* Rohrarm Ø 48 mm: Klemme an der Säule, waagrecht zum Gelenk hinter dem Panel */
    const jointW = new THREE.Vector3(0, 0, -0.05).applyMatrix4(hmi.matrixWorld);
    const clampY = jointW.y - 0.075;
    const c0 = new THREE.Vector3(POST.x, clampY, POST.z);
    const c1 = new THREE.Vector3(jointW.x, clampY, jointW.z);
    const tube = mergeGeos([
      cylBetween(c0, c1, 0.017, 24),
      cylBetween(c1, new THREE.Vector3(jointW.x, jointW.y - 0.012, jointW.z), 0.017, 24),
    ]);
    furn.add(mesh(tube, M.tube, true, false));
    const clampBox = roundBox(0.05, 0.06, 0.05, 0.006); clampBox.translate(POST.x, clampY, POST.z);
    const elbowB = new THREE.SphereGeometry(0.02, 20, 12); elbowB.translate(c1.x, clampY, c1.z);
    furn.add(mesh(mergeGeos([clampBox, elbowB]), M.anod, true, false));
    /* Not-Halt-Gehäuse an der Säule: grau, gelbes Schild, roter Pilz */
    const fwd = new THREE.Vector3(Math.sin(faceYaw), 0, Math.cos(faceYaw));
    const eBase = new THREE.Vector3(POST.x, 0.215, POST.z).addScaledVector(fwd, 0.05);
    const eGroup = new THREE.Group();
    eGroup.position.copy(eBase); eGroup.rotation.y = faceYaw;
    furn.add(eGroup);
    eGroup.add(mesh(roundBox(0.075, 0.075, 0.07, 0.006), M.grey, true, true));
    const plateY = new THREE.CylinderGeometry(0.031, 0.031, 0.002, 40); plateY.rotateX(Math.PI / 2); plateY.translate(0, 0, 0.036);
    eGroup.add(mesh(plateY, M.yellowPlate, false, false));
    const collar = new THREE.CylinderGeometry(0.014, 0.015, 0.008, 32); collar.rotateX(Math.PI / 2); collar.translate(0, 0, 0.041);
    eGroup.add(mesh(collar, M.black, true, false));
    const mush = lathe([[0, 0], [0.011, 0], [0.011, 0.005], [0.02, 0.007], [0.0205, 0.014], [0.016, 0.019], [0, 0.0205]], 40, 0.0025);
    mush.rotateX(Math.PI / 2); mush.translate(0, 0, 0.044);
    eGroup.add(mesh(mush, M.red, true, false));
    /* Schlüsselschalter daneben am selben Gehäuse: weiße Taste */
    const btn = new THREE.CylinderGeometry(0.008, 0.008, 0.006, 24); btn.rotateX(Math.PI / 2); btn.translate(0, -0.06, 0.0);
    /* Typschild: gebürstetes Aluminium, geätzte Schrift */
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.046), new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45, metalness: 0.6 }));
    tp.position.copy(new THREE.Vector3(POST.x, 0.1, POST.z).addScaledVector(fwd, 0.0175));
    tp.rotation.y = faceYaw;
    furn.add(tp);
    const rv = [-1, 1].flatMap(sx => [-1, 1].map(sy => {
      const g = new THREE.CylinderGeometry(0.0016, 0.0016, 0.001, 10); g.rotateX(Math.PI / 2);
      g.translate(sx * 0.033, sy * 0.019, 0.0006); return g;
    }));
    const rivets = mesh(mergeGeos(rv), M.screw, false, false);
    rivets.position.copy(tp.position); rivets.rotation.y = faceYaw;
    furn.add(rivets);
    plateAnchor.copy(tp.position);
    /* Signalsäule: rot, gelb, grün (grün an) */
    const sl = new THREE.Group();
    sl.position.set(POST.x, postTop, POST.z);
    furn.add(sl);
    const sBase = new THREE.CylinderGeometry(0.02, 0.022, 0.02, 32); sBase.translate(0, 0.01, 0);
    const rod = new THREE.CylinderGeometry(0.006, 0.006, 0.05, 12); rod.translate(0, 0.045, 0);
    sl.add(mesh(mergeGeos([sBase, rod]), M.black, true, false));
    const seg = (mat, y) => { const g = new THREE.CylinderGeometry(0.02, 0.02, 0.032, 32); g.translate(0, y, 0); sl.add(mesh(g, mat, true, false)); };
    seg(M.stackG, 0.087); seg(M.stackY, 0.121); seg(M.stackR, 0.155);
    const rings = [0.0705, 0.104, 0.138, 0.172].map(y => { const g = new THREE.CylinderGeometry(0.0205, 0.0205, 0.002, 32); g.translate(0, y, 0); return g; });
    const cap = new THREE.CylinderGeometry(0.02, 0.02, 0.008, 32); cap.translate(0, 0.176, 0);
    sl.add(mesh(mergeGeos([...rings, cap]), M.black, false, false));
    void btn;
  }

  /* ───────────── Texturen: Marke auf dem Arm, Typschild, Blende ───────────── */
  let markImg = null;
  function paintDecals() {
    {
      const c = decalTex.image; c.width = 512; c.height = 320;
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      const mw = drawMark(g, markImg, 0, 30, 170, '#0c1b2e');
      g.fillStyle = '#0c1b2e';
      g.font = FONT(64, 600);
      g.textBaseline = 'alphabetic';
      g.fillText('SterilVision', markImg ? 8 : 8, 286);
      void mw;
      decalTex.needsUpdate = true;
    }
    {
      const c = plateTex.image; c.width = 600; c.height = 368;
      const g = c.getContext('2d');
      g.fillStyle = '#c3c8cd'; g.fillRect(0, 0, c.width, c.height);
      /* gebürstet: feine waagrechte Linien */
      let r = 7;
      for (let y = 0; y < c.height; y++) {
        r = (r * 9301 + 49297) % 233280;
        g.fillStyle = `rgba(${r % 2 ? 255 : 90},${r % 2 ? 255 : 96},${r % 2 ? 255 : 104},${0.05 + (r / 233280) * 0.08})`;
        g.fillRect(0, y, c.width, 1);
      }
      g.strokeStyle = 'rgba(30,33,36,0.55)'; g.lineWidth = 3; g.strokeRect(18, 18, c.width - 36, c.height - 36);
      const ink = '#22262a';
      const mw = drawMark(g, markImg, 44, 46, 62, ink);
      g.fillStyle = ink;
      g.font = FONT(46, 600); g.fillText('SterilVision', 44 + (mw ? mw + 16 : 0), 96);
      g.font = FONT(28, 500);
      const rows = [['Type', 'SV-01'], ['S/N', '2026-0001'], ['Status', 'Research prototype']];
      rows.forEach(([a, b], i) => {
        g.fillStyle = 'rgba(34,38,42,0.65)'; g.fillText(a, 44, 170 + i * 44);
        g.fillStyle = ink; g.fillText(b, 170, 170 + i * 44);
      });
      g.fillRect(44, 290, c.width - 88, 2);
      g.font = FONT(28, 500); g.fillText('made by hackbert', 44, 330);
      g.textAlign = 'right'; g.fillText('Not a medical device', c.width - 44, 330); g.textAlign = 'left';
      plateTex.needsUpdate = true;
    }
    {
      const c = bezelTex.image; c.width = 1250; c.height = 100;
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      const col = 'rgba(160,166,172,0.8)';
      const mw = drawMark(g, markImg, 0, 18, 64, col);
      g.fillStyle = col; g.font = FONT(44, 600);
      const x1 = mw ? mw + 14 : 0;
      g.fillText('SterilVision', x1, 68);
      g.font = FONT(38, 500);
      g.fillText('made by hackbert', x1 + 290, 68);
      bezelTex.needsUpdate = true;
    }
  }
  paintDecals();

  /* ───────────── HMI-Bildschirm zeichnen (nur bei Zustandswechsel) ───────────── */
  const hmiState = { step: 0, ch: -1, k: 0, res: null, frame: 412, clock: '', have: 0, live: false, off: false };
  let hmiKey = '';
  const pad2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return { hm: pad2(d.getHours()) + ':' + pad2(d.getMinutes()) }; };
  function dataMatrix(g, x, y, s, seed) {
    const n = 14, m = s / n;
    let r = seed;
    g.fillStyle = '#1e2124';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      let on;
      if (i === 0 || j === n - 1) on = true;
      else if (j === 0) on = i % 2 === 0;
      else if (i === n - 1) on = j % 2 === 1;
      else { r = (r * 9301 + 49297) % 233280; on = r / 233280 > 0.5; }
      if (on) g.fillRect(x + i * m, y + j * m, m + 0.3, m + 0.3);
    }
  }
  /* Vier Elemente, groß genug für die Bühne: Kamerabild mit Kanalstreifen,
     Instrument, Statusfeld, Entscheidung. Englisch wie an der Maschine */
  function drawHMI() {
    const g = hctx, s = hmiState, info = INSTR_INFO[s.k];
    const bands = [
      { x: 0, y: 0, w: HMI_W, h: 72, key: s.clock },
      { x: 0, y: 72, w: 640, h: 50, key: [s.ch, s.live, s.frame].join() },
      { x: 0, y: 122, w: 640, h: 506, key: String(s.off) },
      { x: 0, y: 628, w: 640, h: 140, key: String(s.ch) },
      { x: 640, y: 72, w: HMI_W - 640, h: HMI_H - 72, key: [s.k, s.res, s.have, s.step, s.ch >= 0].join() },
    ];
    const full = hmiForceFull || !hmiUploaded;
    const dirty = full ? bands : bands.filter((b, i) => bandKeys[i] !== b.key);
    if (!dirty.length) return;
    g.save();
    g.setTransform(HMI_S, 0, 0, HMI_S, 0, 0);
    if (!full) {
      /* nur geänderte Bänder rastern: Software-Canvas, jedes Pixel kostet */
      g.beginPath();
      dirty.forEach(b => g.rect(b.x, b.y, b.w, b.h));
      g.clip();
    }
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    const TXT = '#1e2124', LBL = '#4f5459', LINE = '#c4c7ca';
    g.fillStyle = '#e8e9ea'; g.fillRect(0, 0, HMI_W, HMI_H);
    /* Kopf: Marke, Zelle, Uhr */
    g.fillStyle = '#d3d6d9'; g.fillRect(0, 0, HMI_W, 72);
    g.fillStyle = LINE; g.fillRect(0, 72, HMI_W, 1);
    const mw = drawMark(g, markImg, 24, 18, 36, TXT);
    const bx = 24 + (mw ? mw + 14 : 0);
    g.fillStyle = TXT; g.font = FONT(30, 600); g.fillText('SterilVision', bx, 47);
    const bw = g.measureText('SterilVision').width;
    g.fillStyle = LBL; g.font = FONT(26, 500); g.fillText('SV-01', bx + bw + 20, 47);
    g.textAlign = 'right'; g.fillStyle = TXT; g.font = FONT(30, 600);
    g.fillText(s.clock, HMI_W - 24, 47);
    g.textAlign = 'left';
    /* Kamerabild: Kanal, Belichtung, Filter */
    const chn = s.ch >= 0 ? CH[s.ch] : null;
    g.fillStyle = LBL; g.font = FONT(22, 500);
    g.fillText('CAM 1 · f 16 mm', FEED.x, FEED.y - 16);
    g.textAlign = 'right'; g.fillStyle = TXT; g.font = FONT(22, 600);
    let head = 'Ring off';
    if (chn) head = `${chn.nm === 'W' ? 'White' : chn.nm + ' nm'} · ${chn.exp} ms · ${chn.lp ? 'LP 435' : 'Filter open'}`;
    else if (s.live) head = 'White · live';
    g.fillText(head, FEED.x + FEED.w, FEED.y - 16);
    g.textAlign = 'left';
    g.fillStyle = '#26292c'; g.fillRect(FEED.x - 2, FEED.y - 2, FEED.w + 4, FEED.h + 4);
    if (s.off) {
      g.fillStyle = '#8a8f94'; g.font = FONT(26, 500); g.textAlign = 'center';
      g.fillText('No image · ring off', FEED.x + FEED.w / 2, FEED.y + FEED.h / 2 + 9);
      g.textAlign = 'left';
    }
    /* Kanalstreifen: acht Monochrombilder einer Prüfung */
    const cw = FEED.w / 8;
    for (let i = 0; i < 8; i++) {
      const x = STRIP.x + i * cw;
      g.fillStyle = '#cfd2d5'; g.fillRect(x, STRIP.y, STRIP.tw, STRIP.h);
      if (i === s.ch) {
        g.strokeStyle = TXT; g.lineWidth = 3; g.strokeRect(x - 2.5, STRIP.y - 2.5, STRIP.tw + 5, STRIP.h + 5);
        g.fillStyle = CH[i].nm === 850 ? '#8a8f98' : CH[i].nm === 365 ? '#6a4cc2' : CH[i].led; g.fillRect(x, STRIP.y + STRIP.h + 6, STRIP.tw, 6);
      }
      g.fillStyle = i === s.ch ? TXT : LBL; g.font = FONT(22, i === s.ch ? 700 : 500);
      g.fillText(CH[i].nm === 'W' ? 'W' : String(CH[i].nm), x, STRIP.y + STRIP.h + 38);
    }
    /* Instrument */
    const X = COL.x, W2 = COL.w;
    g.fillStyle = LBL; g.font = FONT(22, 500); g.fillText('ID', X, 116);
    g.fillStyle = TXT; g.font = FONT(50, 700); g.fillText(info.id, X, 168);
    dataMatrix(g, X + W2 - 84, 96, 84, 1000 + s.k * 37);
    g.fillStyle = TXT; g.font = FONT(30, 600); g.fillText(info.type, X, 222);
    const tw2 = g.measureText(info.type).width;
    g.fillStyle = LBL; g.font = FONT(30, 500); g.fillText(' · ' + info.name, X + tw2, 222);
    g.font = FONT(24, 500); g.fillText(info.tray, X, 262);
    g.fillStyle = LINE; g.fillRect(X, 288, W2, 2);
    /* Statusfeld */
    const RB = { x: X, y: 312, w: W2, h: 176 };
    const res = s.res;
    const col = res === 'OK' ? '#2e7d32' : res === 'CHECK' ? '#e3a400' : res === 'NOK' ? '#c62828' : '#d7dadc';
    g.fillStyle = col; g.fillRect(RB.x, RB.y, RB.w, RB.h);
    const fg = res === 'CHECK' ? '#1e2124' : res ? '#ffffff' : '#2c3034';
    const ic = { x: RB.x + 66, y: RB.y + 70 };
    g.strokeStyle = fg; g.fillStyle = fg; g.lineWidth = 6;
    if (res === 'OK') {
      g.beginPath(); g.arc(ic.x, ic.y, 34, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(ic.x - 16, ic.y + 1); g.lineTo(ic.x - 4, ic.y + 13); g.lineTo(ic.x + 17, ic.y - 12); g.stroke();
    } else if (res === 'CHECK') {
      g.beginPath(); g.moveTo(ic.x, ic.y - 36); g.lineTo(ic.x + 38, ic.y + 30); g.lineTo(ic.x - 38, ic.y + 30); g.closePath(); g.stroke();
      g.fillRect(ic.x - 3, ic.y - 14, 6, 24); g.fillRect(ic.x - 3, ic.y + 15, 6, 6);
    } else {
      g.lineWidth = 4; g.strokeRect(ic.x - 30, ic.y - 30, 60, 60);
      g.fillRect(ic.x - 30, ic.y + 30 - 60 * (s.step / 6), 60, 60 * (s.step / 6));
    }
    g.fillStyle = fg; g.font = FONT(res ? 66 : 52, 700);
    g.fillText(res || 'IN PROGRESS', RB.x + 132, RB.y + 92);
    g.font = FONT(26, 500);
    const sub = res ? info.note : s.step >= 2 && s.step <= 3 ? `MSI ${s.have}/8 channels` : STEPS[s.step];
    g.fillText(sub, RB.x + 26, RB.y + 150);
    PROG.x = RB.x; PROG.y = RB.y + RB.h; PROG.w = RB.w;
    /* Entscheidung: nur Fachpersonal */
    const BY = 528, BW = (W2 - 20) / 2, BH = 104;
    const active = !!res;
    g.fillStyle = active ? '#33383d' : '#b4b8bc'; g.fillRect(X, BY, BW, BH);
    g.fillStyle = '#ffffff'; g.font = FONT(36, 700); g.textAlign = 'center';
    g.fillText(hmiText.release, X + BW / 2, BY + 65);
    g.strokeStyle = active ? '#33383d' : '#b4b8bc'; g.lineWidth = 3; g.strokeRect(X + BW + 20 + 1.5, BY + 1.5, BW - 3, BH - 3);
    g.fillStyle = active ? '#1e2124' : '#8e9296'; g.fillText(hmiText.reject, X + BW + 20 + BW / 2, BY + 65);
    g.textAlign = 'left'; g.fillStyle = LBL; g.font = FONT(24, 500);
    g.fillText(hmiText.caption, X, BY + BH + 44);
    g.restore();
    flushHmi(bands);
    /* Fortschrittsbalken unter dem Statusfeld */
    progMesh.userData.base = toPanel(PROG.x, PROG.y, PROG.w, 8);
  }

  markP.then(img => {
    if (disposedFlag.v) return;
    markImg = img;
    paintDecals();
    hmiKey = ''; hmiForceFull = true;
    if (!building && (reduce || !running)) renderStill();
  });
  const disposedFlag = { v: false };
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load(FONT(20, 600)), document.fonts.load(FONT(20, 500))]).then(() => {
      if (disposedFlag.v) return;
      paintDecals(); hmiKey = ''; hmiForceFull = true;
      if (!building && (reduce || !running)) renderStill();
    }).catch(() => {});
  }

  /* ───────────── Kinematik ───────────── */
  const applyQ = qq => {
    J.j1.rotation.y = qq[0]; J.j2.rotation.z = -qq[1]; J.j3.rotation.z = -qq[2];
    J.j4.rotation.y = qq[3]; J.j5.rotation.z = -qq[4]; J.j6.rotation.y = qq[5];
  };
  const setGap = gap => {
    J.fingers.forEach(({ m, sg }) => { m.position.x = sg * (gap / 2 + 0.0045); });
  };
  const wrapHalfPi = a => { while (a > Math.PI / 2) a -= Math.PI; while (a <= -Math.PI / 2) a += Math.PI; return a; };

  function ik(P, dir, out = new Array(6)) {
    const q1 = Math.atan2(-P.z, P.x);
    const r = Math.hypot(P.x, P.z);
    const wy = P.y + DT - H0;
    const D = clamp((r * r + wy * wy - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
    const e = Math.acos(D);
    const phi = Math.atan2(wy, r) + Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
    const a2 = Math.PI / 2 - phi;
    const exx = -Math.cos(q1), exz = Math.sin(q1), ezx = Math.sin(q1), ezz = Math.cos(q1);
    const q6 = Math.atan2(-(dir.x * ezx + dir.z * ezz), dir.x * exx + dir.z * exz);
    out[0] = q1; out[1] = a2; out[2] = e; out[3] = 0; out[4] = Math.PI - a2 - e; out[5] = wrapHalfPi(q6);
    return out;
  }

  INSTR.forEach(it => {
    it.dir = new THREE.Vector3(Math.sin(it.yaw), 0, Math.cos(it.yaw));
    it.down = it.slotPos.clone();
    it.up = it.slotPos.clone().add(new THREE.Vector3(0, HOVER, 0));
    it.qDown = ik(it.down, it.dir);
    it.qUp = ik(it.up, it.dir);
  });
  const inspectDir = new THREE.Vector3(Math.sin(0.5), 0, Math.cos(0.5));
  const trayHover = new THREE.Vector3(-0.01, 0.17, -0.03).applyMatrix4(tray.matrixWorld);
  const qReadyTray = ik(trayHover, INSTR[1].dir);
  const qReadyFree = ik(new THREE.Vector3(0.13, 0.3, 0.2), new THREE.Vector3(1, 0, 0));

  const tmpM = new THREE.Matrix4();
  INSTR.forEach(it => {
    applyQ(it.qDown); robot.updateMatrixWorld(true);
    it.grasp = tmpM.copy(J.tcp.matrixWorld).invert().multiply(it.slotMatrix).clone();
  });
  /* Prüfpose je Instrument: Maulteil mit Befundbereich in der optischen Achse,
     der Greifer sitzt am Bildrand (er ist der Linse näher und wirkt groß) */
  {
    const see = new THREE.Vector3(), qq = new Array(6);
    INSTR.forEach(it => {
      const loc = new THREE.Vector3(0.056, 0, it.stainLocal ? it.stainLocal.z : 0);
      const P = INSPECT.clone();
      for (let n = 0; n < 4; n++) {
        applyQ(ik(P, inspectDir, qq)); robot.updateMatrixWorld(true);
        see.copy(loc).applyMatrix4(tmpM.multiplyMatrices(J.tcp.matrixWorld, it.grasp));
        P.x -= see.x - INSPECT.x; P.z -= see.z - INSPECT.z;
      }
      it.inspectP = P;
      it.qInspect = ik(P, inspectDir);
    });
  }

  /* ───────────── Ablauf ───────────── */
  const OPEN = 0.03;
  const INSPECT_D = SEQ_OFF + SEQ_LEN + 0.55;
  const SEGS = [
    { d: 1.35, kind: 'j', a: 'prevUp', b: 'up' },
    { d: 0.95, kind: 'c', a: 'up', b: 'down' },
    { d: 0.45, kind: 'grip', at: 'down', close: true },
    { d: 0.85, kind: 'c', a: 'down', b: 'up', held: true },
    { d: 1.5, kind: 'arc', a: 'up', b: 'inspect', held: true },
    { d: INSPECT_D, kind: 'inspect', held: true },
    { d: 1.5, kind: 'arc', a: 'inspect', b: 'up', held: true },
    { d: 0.95, kind: 'c', a: 'up', b: 'down', held: true },
    { d: 0.45, kind: 'grip', at: 'down', close: false },
    { d: 0.75, kind: 'c', a: 'down', b: 'up' },
  ];
  const CYCLE = SEGS.reduce((s, g) => s + g.d, 0);
  const SEG_START = []; SEGS.reduce((s, g, i) => { SEG_START[i] = s; return s + g.d; }, 0);
  const INSPECT_SEG = 5;

  const tmpP = new THREE.Vector3();
  /* Während der Blitzfolge steht das Teil still: der Hb-Index 415/630 braucht
     deckungsgleiche Kanalbilder. Nur beim Zeigen (focusT) dreht es langsam */
  function inspectPose(it, out, focusT = null) {
    for (let i = 0; i < 6; i++) out[i] = it.qInspect[i];
    if (focusT != null) {
      out[5] += 0.6 * Math.sin(focusT * Math.PI * 2 * 0.08);
      out[4] += 0.12 * Math.sin(focusT * Math.PI * 2 * 0.05);
    }
    return out;
  }
  function arcPose(Pa, qa, Pb, qb, e, out) {
    const ta = Math.atan2(-Pa.z, Pa.x), tb = Math.atan2(-Pb.z, Pb.x);
    let dt = tb - ta;
    while (dt > Math.PI) dt -= Math.PI * 2;
    while (dt < -Math.PI) dt += Math.PI * 2;
    const th = ta + dt * e;
    const r = lerp(Math.hypot(Pa.x, Pa.z), Math.hypot(Pb.x, Pb.z), e);
    tmpP.set(r * Math.cos(th), lerp(Pa.y, Pb.y, e) + 0.06 * Math.sin(Math.PI * e), -r * Math.sin(th));
    ik(tmpP, inspectDir, out);
    out[5] = lerp(qa[5], qb[5], e);
    return out;
  }
  const poseOf = (name, it, prev) => (name === 'up' ? it.qUp : name === 'down' ? it.qDown : name === 'prevUp' ? prev.qUp : it.qInspect);
  const pointOf = (name, it) => (name === 'up' ? it.up : it.down);

  const evalOut = { q: new Array(6), gap: OPEN, k: 0, seg: 0, held: false, cycle: 0, s: 0 };
  function evaluate(T, out = evalOut) {
    const cycle = Math.floor(T / CYCLE);
    const t = T - cycle * CYCLE;
    let si = 0;
    while (si < SEGS.length - 1 && t >= SEG_START[si + 1]) si++;
    const g = SEGS[si];
    const s = clamp((t - SEG_START[si]) / g.d, 0, 1);
    const k = ((cycle % 3) + 3) % 3, it = INSTR[k], prev = INSTR[(k + 2) % 3];
    const e = smoother(s);
    if (g.kind === 'j') {
      const a = poseOf(g.a, it, prev), b = poseOf(g.b, it, prev);
      for (let i = 0; i < 6; i++) out.q[i] = lerp(a[i], b[i], e);
    } else if (g.kind === 'arc') {
      arcPose(g.a === 'inspect' ? it.inspectP : it.up, poseOf(g.a, it, prev), g.b === 'inspect' ? it.inspectP : it.up, poseOf(g.b, it, prev), e, out.q);
    } else if (g.kind === 'c') {
      tmpP.lerpVectors(pointOf(g.a, it), pointOf(g.b, it), e);
      ik(tmpP, it.dir, out.q);
    } else if (g.kind === 'grip') {
      for (let i = 0; i < 6; i++) out.q[i] = it.qDown[i];
    } else {
      inspectPose(it, out.q);
    }
    let gap = OPEN;
    if (g.kind === 'grip') gap = g.close ? lerp(OPEN, it.width, smooth(s)) : lerp(it.width, OPEN, smooth(s));
    else if (g.held) gap = it.width;
    out.gap = gap; out.k = k; out.seg = si; out.held = !!g.held; out.cycle = cycle; out.s = s;
    return out;
  }

  /* Kanal und Schritt zur Zeit: ch -1 = Ring aus. live = Weißlicht zum Einrichten */
  const chOut = { ch: -1, live: false, seqIdx: -1, frac: 0, step: 0, prog: 0, analysed: false };
  function channelAt(ev, out = chOut) {
    out.ch = -1; out.live = false; out.seqIdx = -1; out.frac = 0; out.analysed = false;
    const si = ev.seg;
    if (si <= 3) { out.step = 0; out.prog = (SEG_START[si] + ev.s * SEGS[si].d) / SEG_START[4]; }
    else if (si === 4) { out.step = 1; out.prog = ev.s; if (ev.s > 0.55) { out.ch = 0; out.live = true; } }
    else if (si === INSPECT_SEG) {
      const ti = ev.s * INSPECT_D;
      if (ti < SEQ_OFF) { out.ch = 0; out.live = true; out.step = 2; out.prog = 0; }
      else if (ti < SEQ_OFF + SEQ_LEN) {
        let acc = SEQ_OFF;
        for (let i = 0; i < SEQ.length; i++) {
          if (ti < acc + SEQ[i][1]) { out.ch = SEQ[i][0]; out.seqIdx = i; out.frac = (ti - acc) / SEQ[i][1]; break; }
          acc += SEQ[i][1];
        }
        if (out.seqIdx === 0) { out.step = 2; out.prog = out.frac; }
        else { out.step = 3; out.prog = (ti - SEQ_OFF - SEQ[0][1]) / (SEQ_LEN - SEQ[0][1]); }
      } else {
        out.ch = 0; out.live = true; out.step = 4; out.prog = (ti - SEQ_OFF - SEQ_LEN) / 0.55; out.analysed = out.prog > 0.6;
      }
    } else if (si === 6) { out.step = 5; out.prog = ev.s * 0.45; out.analysed = true; if (ev.s < 0.3) { out.ch = 0; out.live = true; } }
    else if (si <= 8) { out.step = 5; out.prog = 0.45 + 0.55 * (SEG_START[si] - SEG_START[7] + ev.s * SEGS[si].d) / (SEGS[7].d + SEGS[8].d); out.analysed = true; }
    else { out.step = 6; out.prog = ev.s; out.analysed = true; }
    out.prog = clamp(out.prog, 0, 1);
    return out;
  }

  /* ───────────── Kamera, Bildausschnitt ───────────── */
  let W = 1, H = 1, wide = true;
  const camTarget = new THREE.Vector3(), camPos = new THREE.Vector3(), baseCamPos = new THREE.Vector3(), baseTarget = new THREE.Vector3();
  let viewShift = 0, viewShiftY = 0;
  const VIEW_DIR = new THREE.Vector3(0.85, 0.7, 1.5);
  function frame() {
    wide = W > 900;
    camera.aspect = W / H;
    if (layout === 'hero') {
      if (W > 860) {
        baseTarget.set(-0.05, 0.3, -0.02);
        const dist = 3.0 * Math.max(1, Math.pow(1.6 / camera.aspect, 0.9));
        baseCamPos.copy(VIEW_DIR).setLength(dist).add(baseTarget);
        viewShift = 0.2; viewShiftY = -0.01;
      } else {
        /* schmal: Zelle unter dem Kopf, über der Headline (Text ab 53 % Höhe) */
        baseTarget.set(-0.05, 0.3, -0.02);
        const dist = 2.9 * Math.max(1, Math.pow(1.0 / camera.aspect, 0.8));
        baseCamPos.copy(VIEW_DIR).setLength(dist).add(baseTarget);
        viewShift = 0.0; viewShiftY = 0.17;
      }
    } else if (wide) {
      /* näher an Ringlicht, gehaltenem Instrument und Panel: medizinischer Kern */
      baseTarget.set(0.0, 0.34, -0.08);
      const dist = 2.5 * Math.max(1, Math.pow(1.6 / camera.aspect, 0.9));
      baseCamPos.copy(VIEW_DIR).setLength(dist).add(baseTarget);
      viewShift = 0.22;
      viewShiftY = 0.0;
    } else {
      baseTarget.set(-0.02, 0.27, -0.08);
      const dist = 2.6 * Math.max(1, Math.pow(1.25 / camera.aspect, 0.75));
      baseCamPos.copy(VIEW_DIR).setLength(dist).add(baseTarget);
      viewShift = 0.0; viewShiftY = -0.02;
    }
  }
  function fitFog() {
    const d = baseCamPos.distanceTo(baseTarget);
    scene.fog.near = d - 0.1; scene.fog.far = d + 1.9;
  }
  function applyView(shift, shiftY = 0) {
    if (Math.abs(shift) > 1e-4 || Math.abs(shiftY) > 1e-4) camera.setViewOffset(W, H, -W * shift, H * shiftY, W, H);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  /* ───────────── Zustand ───────────── */
  /* reduziert: Standbild unter dem Ringlicht im 415-nm-Kanal */
  const STILL_T = SEG_START[INSPECT_SEG] + SEQ_OFF + SEQ[0][1] + SEQ[1][1] + SEQ[2][1] + SEQ[3][1] * 0.5;
  let T = reduce ? STILL_T : CYCLE * 3 - 0.35;
  let lastCycleKey = '';
  let focusCode = null, focusW = 0, focusClock = 0;
  let blendFrom = null, blendW = 0;
  let pickState = null;
  let drift = 0;
  let userPaused = false, hidden = document.hidden, offscreen = false, disposed = false, ready = false;
  let scrolling = false, scrollTimer = 0;
  const onScroll = () => { scrolling = true; clearTimeout(scrollTimer); scrollTimer = setTimeout(() => { scrolling = false; }, 150); };
  const qOut = new Array(6), qReady = new Array(6);
  let gapOut = OPEN;
  let frameNo = 0, feedFrame = 412;
  let curCh = -2, curVisK = 0;
  let capturedCycle = -1;
  const have = CH.map(() => 0);

  const v3 = new THREE.Vector3(), wa = new THREE.Vector3(), wb = new THREE.Vector3(), ax = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion(), tmpC = new THREE.Color(), tmpW = new THREE.Color(1, 1, 1);
  const ledOff = new THREE.Color(themeName === 'light' ? '#a7adb3' : '#6b7279');
  const ledDim = ledOff.clone().multiplyScalar(0.55);

  const ringEdgeOff = new THREE.Color('#3a3d40');
  let stackMode = -1;
  function setStack(m) {
    if (m === stackMode) return;
    stackMode = m;
    [M.stackG, M.stackY].forEach((mat, i) => {
      const lit = i === m;
      mat.emissiveIntensity = lit ? 1.25 : 0;
      mat.opacity = lit ? 0.95 : 0.6;
      if (lit) mat.color.copy(mat.emissive).multiplyScalar(0.6); else mat.color.set('#5c5f62');
    });
  }
  setStack(0);

  function setRing(ch, k) {
    /* LED-Flecken und Diffusor nur bei Wechsel umfärben */
    if (ch !== curCh || Math.abs(k - curVisK) > 0.02) {
      curCh = ch; curVisK = k;
      for (let i = 0; i < 48; i++) {
        const c = ledMesh.userData.ch[i];
        if (ch >= 0 && c === ch) tmpC.set(CH[ch].led).lerp(tmpW, 0.22 * CH[ch].vis).lerp(ledOff, 1 - k);
        else if (ch >= 0) tmpC.set(CH[ch].led).multiplyScalar(0.3 * CH[ch].vis * k).add(ledDim);
        else tmpC.copy(ledOff);
        ledMesh.setColorAt(i, tmpC);
      }
      ledMesh.instanceColor.needsUpdate = true;
      if (ch >= 0) M.ringEdge.color.set(CH[ch].led).lerp(tmpW, 0.15 * CH[ch].vis).lerp(ringEdgeOff, 1 - k * Math.max(0.15, CH[ch].vis));
      else M.ringEdge.color.copy(ringEdgeOff);
      if (ch >= 0) {
        M.diffuser.emissive.set(CH[ch].led);
        M.diffuser.emissiveIntensity = (0.12 + 0.5 * CH[ch].vis) * k * (ch === 0 ? 0.9 : 1);
        /* Licht auf dem Tisch etwas entsättigt: so sieht es die Kamera des Betrachters */
        spot.color.set(CH[ch].led).lerp(tmpW, 0.32);
        spot.intensity = (themeName === 'light' ? 2.1 : 1.9) * Math.max(0.12, CH[ch].vis) * k;
      } else {
        M.diffuser.emissiveIntensity = 0;
        spot.intensity = 0;
      }
      /* Fluoreszenz des Proteinrests nur unter UV und Violett */
      M.protein.emissiveIntensity = ch === 1 ? 0.55 * k : ch === 2 ? 0.25 * k : 0;
    }
  }

  /* Kamerabild rendern: Szene fast dunkel, Ringlicht in Sensorfarbe */
  function renderFeed(ch, target, tile = -1) {
    const c = ch >= 0 ? CH[ch] : CH[0];
    const saved = [key.intensity, hemi.intensity, scene.environmentIntensity, rim.intensity, fill.intensity, spot.intensity, trayLight.intensity];
    const sc0 = spot.color.clone();
    key.intensity *= 0.03; hemi.intensity = 0; scene.environmentIntensity = 0.025; rim.intensity = 0; fill.intensity = 0; trayLight.intensity = 0;
    spot.color.setRGB(c.sensor[0], c.sensor[1], c.sensor[2]);
    spot.intensity = ch >= 0 ? 0.22 * c.feed : 0;
    if (ch === 1) M.protein.emissiveIntensity = 2.2; else if (ch === 2) M.protein.emissiveIntensity = 0.8;
    const sm = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    if (tile >= 0) {
      target.viewport.set(tile * TILE_W, 0, TILE_W, TILE_H);
      target.scissor.set(tile * TILE_W, 0, TILE_W, TILE_H);
      target.scissorTest = true;
    }
    renderer.setRenderTarget(target);
    renderer.render(scene, feedCam);
    renderer.setRenderTarget(null);
    if (tile >= 0) { target.viewport.set(0, 0, TILE_W * 8, TILE_H); target.scissor.set(0, 0, TILE_W * 8, TILE_H); target.scissorTest = false; }
    renderer.shadowMap.autoUpdate = sm;
    [key.intensity, hemi.intensity, scene.environmentIntensity, rim.intensity, fill.intensity, spot.intensity, trayLight.intensity] = saved;
    spot.color.copy(sc0);
    M.protein.emissiveIntensity = ch === 1 ? 0.55 : ch === 2 ? 0.25 : 0;
    if (tile < 0) {
      feedMat.uniforms.uChan.value.set(c.sensor[0], c.sensor[1], c.sensor[2]);
      feedMat.uniforms.uGain.value = c.gain * FEED_GAIN;
    }
  }
  function clearAtlas() {
    for (let i = 0; i < 8; i++) { have[i] = 0; tileMat.uniforms.uHave.value[i] = 0; }
  }
  /* Rückstand im Kamerabild markieren */
  function updateRoi(k, show, fillOn) {
    const it = INSTR[k];
    const u = feedMat.uniforms;
    if (!it.stainLocal || !show) { u.uRoiOn.value = 0; u.uFill.value = 0; return; }
    v3.copy(it.stainLocal).applyMatrix4(it.mesh.matrix).project(feedCam);
    const half = it.stainSize * 1.9 / (2 * Math.tan(THREE.MathUtils.degToRad(feedCam.fov / 2)) * (LENS_Y - INSPECT.y));
    u.uRoi.value.set(v3.x * 0.5 + 0.5, v3.y * 0.5 + 0.5, half / feedCam.aspect * 2 * 0.5 + 0.012, half + 0.016);
    u.uRoiOn.value = 1; u.uFill.value = fillOn ? 1 : 0;
  }

  function updateHose() {
    J.hoseA.getWorldPosition(wa);
    J.hoseB.getWorldPosition(wb);
    const P = hose.pts;
    P[0].copy(wa);
    ax.set(0, 1, 0).applyQuaternion(J.j3.getWorldQuaternion(tmpQ));
    P[1].copy(wa).addScaledVector(ax, 0.06);
    v3.set(0, 0, 1).applyQuaternion(tmpQ);
    P[1].addScaledVector(v3, 0.018);
    J.j6.getWorldQuaternion(tmpQ);
    const gy = new THREE.Vector3(0, 1, 0).applyQuaternion(tmpQ);
    const gz = new THREE.Vector3(0, 0, 1).applyQuaternion(tmpQ);
    P[3].copy(wb).addScaledVector(gz, 0.03).addScaledVector(gy, -0.03);
    P[2].lerpVectors(P[1], P[3], 0.5).add(v3.set(0, 0.012, 0)).addScaledVector(gz, 0.02);
    P[4].copy(wb);
    hose.update();
  }

  function setCallout(el, world, ok) {
    if (!el) return;
    v3.copy(world).project(camera);
    const x = (v3.x * 0.5 + 0.5) * W, y = (-v3.y * 0.5 + 0.5) * H;
    const vis = ok && ready && v3.z < 1 && v3.z > -1 && x >= 0 && x <= W && y >= 0 && y <= H;
    el.style.setProperty('--x', x.toFixed(1) + 'px');
    el.style.setProperty('--y', y.toFixed(1) + 'px');
    el.dataset.visible = vis ? 'true' : 'false';
  }
  const trayAnchor = new THREE.Vector3(-TRAY.w / 2, TRAY.floor + TRAY.h, -TRAY.d / 2).applyMatrix4(tray.matrixWorld);
  const robotAnchorW = new THREE.Vector3();
  const hmiAnchor = new THREE.Vector3(0.2, 0.13, 0.03).applyMatrix4(hmi.matrixWorld);
  let lastChannelEmit = null;
  const emitChannel = ch => {
    const nm = ch >= 0 ? CH[ch].nm : null;
    if (nm === lastChannelEmit) return;
    lastChannelEmit = nm;
    if (typeof opts.onChannel === 'function') { try { opts.onChannel(nm); } catch { /* Seite */ } }
  };

  function step(dt) {
    const ev = evaluate(T);
    for (let i = 0; i < 6; i++) qOut[i] = ev.q[i];
    gapOut = ev.gap;
    let held = ev.held ? ev.k : -1;

    if (!pickState) {
      const target = focusCode ? 1 : 0;
      focusW += (target - focusW) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(focusW - target) < 1e-3) focusW = target;
      if (focusW > 0) {
        focusClock += dt;
        if (held >= 0) inspectPose(INSTR[held], qReady, focusClock);
        else for (let i = 0; i < 6; i++) qReady[i] = qReadyFree[i];
        const w = smooth(focusW);
        for (let i = 0; i < 6; i++) qOut[i] = lerp(qOut[i], qReady[i], w);
      }
      if (blendFrom) {
        blendW = Math.max(0, blendW - dt / 0.8);
        const w = smoother(blendW);
        for (let i = 0; i < 6; i++) qOut[i] = lerp(qOut[i], blendFrom[i], w);
        if (blendW <= 0) blendFrom = null;
      }
      if (focusW === 0 && !reduce) {
        T += dt;
        const key2 = ev.cycle + ':' + ev.seg;
        if (key2 !== lastCycleKey) {
          if (ev.seg === INSPECT_SEG && lastCycleKey && typeof opts.onCycle === 'function') {
            try { opts.onCycle({ n: ev.cycle - 2, instrument: INSTR[ev.k].name }); } catch { /* Seite */ }
          }
          lastCycleKey = key2;
        }
      }
    }

    /* Kanal, Schritt */
    const cs = channelAt(ev);
    let ch = cs.ch, k = cs.live ? 0.55 : 1;
    const focused = focusW > 0.5 && held >= 0;
    if (focused) { ch = 0; k = 0.6; }
    else if (focusW > 0.02) { if (held < 0) ch = -1; }

    /* Auswahl */
    let opacity = 1, dolly = 0;
    if (pickState) {
      const p = pickState;
      p.t += dt;
      const t = p.t;
      const a = smoother(t / p.dur);
      for (let i = 0; i < 6; i++) qOut[i] = lerp(p.q0[i], p.target[i], a);
      if (p.held >= 0) {
        if (t < p.dur) { held = p.held; gapOut = INSTR[p.held].width; }
        else { held = -1; gapOut = lerp(INSTR[p.held].width, OPEN, smooth((t - p.dur) / 0.2)); }
      } else gapOut = lerp(p.gap0, OPEN, smooth(t / 0.3));
      /* Ring läuft die Kanäle 405 bis 850 nm durch, je 120 ms */
      const si = Math.floor((t - 0.3) / 0.12);
      ch = si >= 0 && si < PICK_SEQ.length ? PICK_SEQ[si] : (t > 0.3 ? 7 : -1);
      k = 1;
      dolly = smoother((t - 0.12) / 0.9);
      opacity = 1 - smooth((t - 0.75) / 0.3);
      if (t >= 1.05 && !p.done) { p.done = true; opacity = 0; p.resolve(); }
    }

    applyQ(qOut);
    setGap(gapOut);
    robot.updateMatrixWorld(true);

    INSTR.forEach((it, i) => {
      if (i === held) it.mesh.matrix.multiplyMatrices(J.tcp.matrixWorld, it.grasp);
      else it.mesh.matrix.copy(it.slotMatrix);
      it.mesh.matrixWorldNeedsUpdate = true;
    });

    updateHose();
    setRing(ch, k);
    emitChannel(ch);

    /* Kamerabild und Kanalbilder */
    frameNo++;
    if (!pickState) {
      if (ev.cycle !== capturedCycle) { capturedCycle = ev.cycle; clearAtlas(); }
      /* beim Scrollen kein zweiter Durchgang fürs Kamerabild */
      if (ch >= 0 && (dt === 0 || (frameNo % (scrolling ? 6 : 2) === 0))) {
        renderFeed(ch, feedRT);
        feedMat.uniforms.uSeed.value = (frameNo % 97) * 0.13;
      }
      if (cs.seqIdx >= 0 && !focused && cs.frac > 0.35 && !have[ch]) {
        renderFeed(ch, atlasRT, ch);
        have[ch] = 1; tileMat.uniforms.uHave.value[ch] = 1;
        feedFrame++;
      }
      const k2 = ev.k;
      const showRoi = cs.analysed && !!INSTR[k2].stainLocal && held === k2 && ev.seg <= 6;
      const blood415 = k2 === 0 && (ch === 3) && held === k2;
      const fluo = k2 === 2 && (ch === 1 || ch === 2) && held === k2;
      updateRoi(k2, showRoi || blood415 || fluo, showRoi && k2 === 0);
      /* HMI-Zustand */
      const hs = hmiState;
      hs.k = k2;
      hs.step = cs.step;
      hs.ch = cs.seqIdx >= 0 && !focused ? ch : -1;
      hs.live = ch === 0 && hs.ch < 0;
      hs.res = cs.analysed ? INSTR_INFO[k2].res : null;
      hs.have = have.reduce((a, b) => a + b, 0);
      hs.frame = feedFrame;
      const tm = now();
      hs.clock = tm.hm;
      hs.off = ch < 0;
      feedPlane.visible = !hs.off;
      const keyS = [hs.k, hs.step, hs.ch, hs.res, hs.have, hs.clock, hs.frame, hs.live, hs.off].join('|');
      if (keyS !== hmiKey) {
        hmiKey = keyS;
        drawHMI();
      }
      /* Signalsäule folgt dem Panel: gelb wartet auf Prüfung, grün läuft */
      setStack(hs.res === 'CHECK' ? 1 : 0);
    }
    /* Fortschritt im aktiven Schritt */
    const b = progMesh.userData.base;
    if (b) {
      const p = clamp(hmiState.res ? 1 : (cs.step + cs.prog) / 5, 0.001, 1);
      progMesh.scale.set(b.w * p, b.h, 1);
      progMesh.position.set(b.x - b.w / 2 + b.w * p / 2, b.y + progMesh.userData.screenY, 0.0254);
    }

    /* Kamera: leichte Drift, bei Auswahl Fahrt zum Ringlicht */
    drift += reduce ? 0 : dt;
    camPos.copy(baseCamPos);
    camPos.x += Math.sin(drift * 0.29) * 0.03;
    camPos.y += Math.sin(drift * 0.21 + 1.3) * 0.015;
    camPos.z += Math.cos(drift * 0.17) * 0.02;
    camTarget.copy(baseTarget);
    let shift = viewShift, shiftY = viewShiftY;
    if (dolly > 0) {
      camTarget.lerp(ringLook, smooth(Math.min(1, dolly * 1.8)));
      camPos.lerp(dollyEnd, Math.pow(dolly, 1.6));
      shift = lerp(viewShift, 0, smooth((dolly - 0.5) * 2));
      shiftY = lerp(viewShiftY, 0, smooth((dolly - 0.5) * 2));
    }
    camera.position.copy(camPos);
    camera.lookAt(camTarget);
    applyView(shift, shiftY);
    canvas.style.opacity = opacity < 1 ? opacity.toFixed(3) : '1';

    renderer.render(scene, camera);

    const cvis = !(pickState && pickState.t > 0.15);
    J.robotAnchor.getWorldPosition(robotAnchorW);
    setCallout(callouts.robot, robotAnchorW, cvis);
    setCallout(callouts.camera, camWorld, cvis);
    setCallout(callouts.ring, ringWorld, cvis);
    setCallout(callouts.tray, trayAnchor, cvis);
    setCallout(callouts.hmi, hmiAnchor, cvis);
  }

  /* ───────────── Schleife ───────────── */
  let last = 0, running = false;
  function loop(now2) {
    const dt = last ? Math.min(0.05, (now2 - last) / 1000) : 1 / 60;
    last = now2;
    step(dt);
    if (!ready) { ready = true; step(0); if (typeof opts.onReady === 'function') opts.onReady(); }
    if (pickState && pickState.done) stopLoop();
  }
  function startLoop() {
    if (running || disposed || reduce) return;
    running = true; last = 0;
    renderer.setAnimationLoop(loop);
  }
  function stopLoop() {
    if (!running) return;
    running = false;
    renderer.setAnimationLoop(null);
  }
  function sync() {
    if (disposed || building) return;
    const blocked = userPaused || hidden || offscreen || (pickState && pickState.done);
    if (reduce) return;
    if (blocked) stopLoop(); else startLoop();
  }
  function renderStill() {
    if (disposed) return;
    step(0);
    if (!ready) { ready = true; step(0); if (typeof opts.onReady === 'function') opts.onReady(); }
  }

  function resize() {
    const r = host.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === W && h === H) return;
    W = w; H = h;
    renderer.setPixelRatio(dprFor(W, H));
    renderer.setSize(W, H, false);
    frame();
    fitFog();
    if (!building && (reduce || !running)) renderStill();
  }

  host.appendChild(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(entries => {
    offscreen = !entries[entries.length - 1].isIntersecting;
    sync();
  });
  io.observe(host);
  const onVis = () => { hidden = document.hidden; sync(); };
  document.addEventListener('visibilitychange', onVis);
  addEventListener('scroll', onScroll, { passive: true });
  W = 0; H = 0;
  resize();
  const unhook = () => {
    ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis);
    removeEventListener('scroll', onScroll); clearTimeout(scrollTimer); canvas.remove();
  };

  await yieldToPage();
  if (cancelled()) { unhook(); return bail(); }
  /* Shader vorab übersetzen, auch die Varianten fürs Kamerabild (Renderziel:
     linear, ohne Tonemapping). Schatten und erstes Kamerabild je in eigenem
     Abschnitt, damit kein langer Block den Seitenaufbau stört */
  try {
    if (renderer.compileAsync) {
      await renderer.compileAsync(scene, camera);
      if (cancelled()) { unhook(); return bail(); }
      renderer.setRenderTarget(feedRT);
      await renderer.compileAsync(scene, feedCam);
    }
  } catch { /* egal */ }
  renderer.setRenderTarget(null);
  if (cancelled()) { unhook(); return bail(); }
  await yieldToPage();
  if (cancelled()) { unhook(); return bail(); }
  try { renderer.render(scene, camera); } catch { /* egal */ }
  await yieldToPage();
  if (cancelled()) { unhook(); return bail(); }
  try { renderFeed(0, feedRT); } catch { /* egal */ }
  await yieldToPage();
  if (cancelled()) { unhook(); return bail(); }
  building = false;
  if (reduce) {
    /* Standbild: alle Kanalbilder einmal aufnehmen */
    step(0);
    for (let i = 0; i < 8; i++) { setRing(i, 1); renderFeed(i, atlasRT, i); have[i] = 1; tileMat.uniforms.uHave.value[i] = 1; }
    curCh = -2;
    renderStill();
  } else { sync(); if (!running) renderStill(); }

  const stage = {
    setPaused(p) { userPaused = !!p; sync(); },
    focus(code) {
      if (reduce || pickState) return;
      focusCode = code || null;
    },
    pick(code) {
      void code;
      if (reduce) return Promise.resolve();
      if (pickState) return pickState.promise;
      const q0 = qOut.slice();
      const ev = evaluate(T);
      const heldK = ev.held ? ev.k : -1;
      const near = heldK >= 0 && focusW < 0.02 && (ev.seg === 3 || ev.seg === 7);
      const target = (heldK >= 0 ? INSTR[heldK].qDown : qReadyTray).slice();
      let d = target[0] - q0[0];
      while (d > Math.PI) d -= Math.PI * 2;
      while (d <= -Math.PI) d += Math.PI * 2;
      if (Math.sin(q0[0] + d / 2) < 0 && Math.abs(d) > 0.6) d -= Math.sign(d) * Math.PI * 2;
      target[0] = q0[0] + d;
      const dur = near ? 0.6 : 0.85;
      pickState = { t: 0, q0, held: heldK, dur, target, gap0: gapOut, done: false };
      pickState.promise = new Promise(res => { pickState.resolve = res; });
      focusCode = null;
      if (!running) {
        if (userPaused || hidden || offscreen) {
          pickState.t = 1.2; step(0); pickState.done = true; pickState.resolve();
        }
      }
      return pickState.promise;
    },
    reset() {
      const wasPicking = !!pickState;
      pickState = null;
      focusCode = null; focusW = 0;
      canvas.style.opacity = '1';
      if (reduce) { T = STILL_T; renderStill(); return; }
      blendFrom = qOut.slice(); blendW = wasPicking ? 1 : 0.6;
      T = (Math.floor(T / CYCLE) + 1) * CYCLE;
      lastCycleKey = '';
      sync();
    },
    setHmiText(t) {
      Object.assign(hmiText, t || {});
      hmiKey = ''; hmiForceFull = true;
      if (reduce || !running) renderStill();
    },
    dispose() {
      if (disposed) return;
      disposed = true; disposedFlag.v = true;
      stopLoop();
      unhook();
      canvas.removeEventListener('webglcontextlost', onCtxLost);
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
      });
      extra.forEach(x => x.dispose());
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch { /* egal */ }
    },
  };
  return stage;
}

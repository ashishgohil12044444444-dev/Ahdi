// Immediate-mode stage: every frame a shot DECLARES what is visible (set, people, props, camera). Unused things hide themselves.
import * as THREE from 'three';
import { M, paint, merge, tex, ASPECT } from '../../src/toon.js';
export { THREE, tex }; export const V = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------- maths
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = x => (x = cl(x)) * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k, mv = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), add = (a, b) => a.map((v, i) => v + b[i]);
export const back = x => { x = cl(x) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; }, st = (u, a, b) => io((u - a) / (b - a)), lin = (u, a, b) => cl((u - a) / (b - a)), sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
/** thrown object: position between a and b with height h, null before t0 (stays at b after t1 unless gone) */
export const arc = (u, t0, t1, a, b, h = 1) => { const k = lin(u, t0, t1); if (u < t0) return null; const p = mv(a, b, k); p[1] += h * 4 * k * (1 - k); return p; };
// ---------- geometry kit: pt(kind, colour, pos, scale, rot)
const lump = (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + .15 * sin(p.getX(i) * 4.1 + 1) * cos(p.getY(i) * 3.3) * sin(p.getZ(i) * 3.7 + 2); p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); } g.computeVertexNormals(); return g; })();
const roof = (() => { const s = new THREE.Shape([[-.5, 0], [.5, 0], [0, 1]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })();
const L = (a, n = 22) => new THREE.LatheGeometry(a.map(p => new THREE.Vector2(...p)), n);
export const G = { b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.CylinderGeometry(1, 1, 1, 20), s: new THREE.SphereGeometry(1, 20, 14), z: new THREE.SphereGeometry(1, 9, 6), k: new THREE.ConeGeometry(1, 1, 14), t: new THREE.TorusGeometry(1, .13, 8, 24), i: lump, w: roof, h: new THREE.SphereGeometry(1, 24, 10, 0, PI * 2, 0, PI / 2),
  r: L([[.8, -.5], [1, -.5], [1, .5], [.8, .5], [.8, -.5]]), u: L([[0, -.5], [.72, -.5], [1, .5], [.88, .5], [.62, -.36], [0, -.36]]), d: new THREE.CapsuleGeometry(1, 1, 6, 14), q: new THREE.CylinderGeometry(.45, .62, 1, 20) };
const mat = (p = [0, 0, 0], s = 1, r = [0, 0, 0]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? V(s, s, s) : V(...s));
export const pt = (k, c, p, s, r) => [G[k] || k, c, mat(p, s, r)];
export const grp = (parts, p, yaw = 0, s = 1) => { const m = mat(p, s, [0, yaw, 0]); return parts.map(([g, c, q]) => [g, c, m.clone().multiply(q)]); };
const VC = paint(0xffffff, { vertexColors: true, rough: .15, scale: 2.6 }), VCS = paint(0xffffff, { vertexColors: true, rough: .13, scale: .55 });
export const bake = (parts, w = .0065, big = false) => M(merge(parts), big ? VCS : VC, w);
// ---------- scene
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 16 / 9, .06, 500), F = { t: 0, n: 0, ov: [], shadow: true };
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 2), sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0012; sun.shadow.normalBias = .05; scene.add(hemi, sun, sun.target); scene.fog = new THREE.Fog(0, 45, 190);
export const MOODS = {
  day: { sky: ['#5fa4e0', '#cfe0ea', '#fff0cf'], cloud: '#ffffff', sun: 0xfff0d2, hs: 0xcfd8f6, hg: 0xb79a86, fog: 0xdfe6e6, d: [10, 16, 9] },
  dawn: { sky: ['#7a9bd8', '#f4c9c0', '#ffdf9c'], cloud: '#fff0e6', sun: 0xffdcae, hs: 0xcac6ee, hg: 0xb48a80, fog: 0xf0d6c6, d: [-13, 9, 8] },
  autumn: { sky: ['#8bb0cf', '#f1dcc0', '#ffcf8a'], cloud: '#fff3df', sun: 0xffe0b0, hs: 0xd6cfe0, hg: 0xb98a68, fog: 0xeed9bd, d: [12, 11, 8] },
  dusk: { sky: ['#5b3a92', '#e58a72', '#ffc84e'], cloud: '#7a4a9c', sun: 0xffb876, hs: 0xb6a0e2, hg: 0x9a6a68, fog: 0xe89a72, d: [-12, 8, 9] },
  storm: { sky: ['#2f3650', '#5a6480', '#8a90a0'], cloud: '#3b4260', sun: 0xaebadf, hs: 0x8f9ac8, hg: 0x5d5a70, fog: 0x6a7288, d: [6, 16, 9] },
  night: { sky: ['#141a3c', '#2c3468', '#4a4a86'], cloud: '#232b58', sun: 0x9fb2ff, hs: 0x6d78b8, hg: 0x4a4468, fog: 0x2c3468, d: [-8, 14, 9] },
  room: { sky: ['#9fcbe8', '#d9ebf2', '#fff'], cloud: '#fff', sun: 0xfff0d8, hs: 0xe4dcf2, hg: 0xc6a898, fog: 0xffffff, d: [5, 11, 9] },
  cellar: { sky: ['#222', '#222', '#222'], cloud: '#222', sun: 0xffc884, hs: 0x8d80b0, hg: 0x7a5a50, fog: 0x3a3048, d: [3, 9, 6] } };
const skies = {}; function sky(k) { const m = MOODS[k]; return skies[k] ||= (() => { const t = tex(2048, 1024, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h * .54); m.sky.forEach((c, i) => l.addColorStop([0, .62, 1][i], c)); g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalAlpha = .62; g.fillStyle = m.cloud;
  for (let i = 0; i < 44; i++) { const x = rnd(i) * w, y = h * (.14 + rnd(i + 50) * .3); for (let j = 0; j < 7; j++) { g.beginPath(); g.ellipse(x + j * 24 - 70, y + sin(j * 2 + i) * 7, 32 + rnd(i * j) * 26, 7 + rnd(i + j) * 10, 0, 0, 7); g.fill(); } } });
  const s = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })); scene.add(s); return s; })(); }
export const SETS = {}, built = {}; let curSet;
/** set(name, mood, focus [x,z], shadow box size) */
export function set(name, mood = 'day', f = [0, 0], size = 9) {
  const g = built[name] ||= (() => { const o = SETS[name](); const q = new THREE.Group(); for (const [parts, w, sh] of o) { const m = bake(parts, w ?? .0055, true); m.castShadow = sh !== false; q.add(m); } scene.add(q); return q; })();
  for (const k in built) built[k].visible = k === name; curSet = name; const m = MOODS[mood], s = sky(mood); for (const k in skies) skies[k].visible = k === mood;
  hemi.color.set(m.hs); hemi.groundColor.set(m.hg); hemi.intensity = mood === 'night' ? 1.9 : mood === 'cellar' ? 2 : 2.05; sun.color.set(m.sun); sun.intensity = mood === 'storm' ? 1.4 : 2.25; scene.fog.color.set(m.fog); scene.fog.near = 45;
  sun.target.position.set(f[0], 0, f[1]); sun.position.set(f[0] + m.d[0] * 1.8, m.d[1] * 1.8, f[1] + m.d[2] * 1.8); const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 70; c.updateProjectionMatrix(); }
// ---------- props (pooled)
export const PROPS = {}; const pool = new Map();
export function use(name, o = {}) {
  const key = name + (o.a === undefined ? '' : JSON.stringify(o.a)); let P = pool.get(key); if (!P) pool.set(key, P = { n: 0, it: [], f: -1 }); if (P.f !== F.n) { P.f = F.n; P.n = 0; }
  let m = P.it[P.n]; if (!m) { if (!PROPS[name]) throw Error('no prop ' + name); m = P.it.length ? P.it[0].clone() : (() => { const x = PROPS[name](o.a); return Array.isArray(x) ? bake(x) : x; })(); const w = new THREE.Group(); w.add(m); w.clone = () => { const q = new THREE.Group(); q.add(m.clone()); return q; }; scene.add(w); P.it.push(m = w); }
  P.n++; m.visible = true; m.position.set(...(o.p || [0, 0, 0])); m.rotation.order = o.ord || 'YXZ'; m.rotation.set(...(o.r || [0, 0, 0])); const s = o.s ?? 1; typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s); return m; }
export function rope(a, b, r = .025, c = 0xd8b078, sag = 0) { const n = sag ? 8 : 1; let q = a; for (let i = 1; i <= n; i++) { const k = i / n, p = mv(a, b, k); p[1] -= sag * 4 * k * (1 - k); const d = V(p[0] - q[0], p[1] - q[1], p[2] - q[2]), len = d.length(); if (len > 1e-3) { const m = use('stick', { a: c, p: mv(q, p, .5), s: [r, len * 1.01, r] }); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } q = p; } }
/** flat text board, front faces +z */
export function sign(text, o) { const a = [text, o.w || 1, o.h || .5, o.bg || '#fffaf0', o.fg || '#17131c', o.size || 0]; return use('sign', { ...o, a }); }
PROPS.sign = ([text, w, h, bg, fg, size]) => { const H = 256, W = Math.round(H * w / h), t = tex(W, H, g => { if (bg !== 'none') { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = '#17131c'; g.lineWidth = 9; g.strokeRect(4, 4, W - 8, H - 8); } const ls = text.split('\n'); let s = size || 200 / ls.length; g.font = `${s}px Anton`; const mw = Math.max(...ls.map(l => g.measureText(l).width)); if (mw > W * .88) { s *= W * .88 / mw; g.font = `${s}px Anton`; } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; ls.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * s * 1.18 + s * .04)); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: bg === 'none', fog: false })); return m; };
PROPS.stick = c => { const m = bake([pt('c', c)], .004); return m; };
PROPS.box = ([c, w, h, d]) => bake([pt('b', c, [0, 0, 0], [w, h, d])]); PROPS.cap = ([c, a, b]) => bake([pt('d', c, [0, 0, 0], [a, b, a])]);
PROPS.dot = c => bake([pt('z', c)], .004); PROPS.puff = () => bake([pt('i', 0xfff8ea)], .005); PROPS.rock = c => bake([pt('i', c || 0x8d8794)], .006);
/** dust / splash / debris */
export function burst(p, u, c, n = 10, pw = 2.4, s = .06, seed = 0) { if (u < 0 || u > 1.1) return; for (let i = 0; i < n; i++) { const a = rnd(i + seed) * 6.28, v = pw * (.4 + rnd(i * 3 + seed) * .7); use('dot', { a: c, p: [p[0] + cos(a) * v * u, Math.max(.03, p[1] + v * 1.5 * u - 5 * u * u), p[2] + sin(a) * v * u], s: s * (1 - u * .75) * (.6 + rnd(i) * .8) }); } }
export function dust(p, u, n = 6, s = .3) { if (u < 0 || u > .7) return; const k = u / .7; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(i); use('puff', { p: [p[0] + cos(a) * k * s * 3.4, p[1] + s * .5 + k * s * rnd(i), p[2] + sin(a) * k * s * 3.4], s: s * (.5 + rnd(i) * .6) * (1 - k) + .001, r: [i, u * 3, 0] }); } }
// ---------- people
const hairParts = ([k, c], R) => { if (k === 'bald') return []; const P = [pt('s', c, [0, .035, -.075], [R * 1.07, R * .99, R]), pt('h', c, [0, .05, -.01], [R * 1.1, R * 1.06, R * 1.04], [-.42, 0, 0])];
  if (k === 'mop') { for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.1; P.push(pt('k', c, [sin(a) * .37, .235 + cos(a) * .02, cos(a) * .335], [.085, .2, .06], [PI - .25 * cos(a), 0, a * .35])); } for (let i = 0; i < 8; i++) { const a = i * .8; P.push(pt('k', c, [cos(a) * .2, .44 + rnd(i) * .03, sin(a) * .2 - .05], [.12, .26, .12], [sin(a) * .7, 0, -cos(a) * .7])); } P.push(pt('k', c, [.03, .53, -.05], [.09, .26, .09], [0, 0, -.35])); }
  if (k === 'bun') P.push(pt('s', c, [.33, .12, .1], [.12, .2, .17]), pt('s', c, [-.33, .12, .1], [.12, .2, .17]), pt('s', c, [.13, .34, .26], [.2, .1, .13], [0, 0, -.25]), pt('s', c, [-.15, .33, .26], [.18, .1, .13], [0, 0, .3]), pt('s', c, [0, .5, -.16], [.19, .17, .19]), pt('t', 0xd9668a, [0, .41, -.13], [.12, .12, .3], [PI / 2 - .3, 0, 0]));
  if (k === 'pony') P.push(pt('d', c, [0, -.02, -.52], [.11, .2, .11], [.35, 0, 0]), pt('s', c, [0, .16, -.42], .12));
  if (k === 'long') P.push(pt('d', c, [0, -.25, -.22], [.34, .22, .17]), pt('d', c, [.33, -.16, 0], [.09, .2, .12]), pt('d', c, [-.33, -.16, 0], [.09, .2, .12]));
  if (k === 'curly') for (let i = 0; i < 22; i++) { const a = i * 2.4, y = .1 + .4 * (i / 22), r = Math.sqrt(Math.max(.02, .2 - (y - .08) * (y - .08) * .9)); P.push(pt('z', c, [cos(a) * r, y, sin(a) * r * .85 - .09], .135)); }
  return P; };
const hatParts = ([k, c, c2]) => k === 'cap' ? [pt('h', c, [0, .1, -.02], [.46, .4, .46], [-.1, 0, 0]), pt('c', c, [0, .17, .4], [.27, .035, .23], [.12, 0, 0])] : k === 'straw' ? [pt('h', c, [0, .22, 0], [.36, .32, .36]), pt('c', c, [0, .23, 0], [.7, .03, .7]), pt('c', c2 || 0xc0392b, [0, .27, 0], [.375, .07, .375])] : k === 'helmet' ? [pt('h', c, [0, .1, -.02], [.47, .44, .48]), pt('t', c2 || 0x2b2b33, [0, .12, -.02], [.44, .46, .5], [PI / 2, 0, 0]), pt('b', 0xfff1b0, [0, .32, .4], [.16, .12, .1], [-.4, 0, 0])] : k === 'band' ? [pt('c', c, [0, .2, -.01], [.42, .09, .4])] : [];
function drawFace(g, f, L) {
  const S = 512; g.clearRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round'; const ink = '#17131c', R = L.eye || 80, ey = 236;
  if (L.beard) { g.fillStyle = L.beard; g.beginPath(); g.moveTo(0, 250); g.quadraticCurveTo(60, 360, 150, 352); g.quadraticCurveTo(256, 316, 362, 352); g.quadraticCurveTo(452, 360, 512, 250); g.lineTo(512, 512); g.lineTo(0, 512); g.fill(); }
  for (const s of [-1, 1]) { const x = 256 + s * 98; g.save(); g.beginPath(); g.arc(x, ey, R, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); g.clip(); const px = x + f.look[0] * 34, py = ey + f.look[1] * 30 + f.lid * 14, pr = 28 * (f.pupil ?? 1) * R / 80; if (L.iris) { g.fillStyle = L.iris; g.beginPath(); g.arc(px, py, pr * 1.35, 0, 7); g.fill(); } g.fillStyle = ink; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + pr * .32, py - pr * .36, pr * .32, 0, 7); g.fill();
    if (f.lid > .02) { const ly = ey - R + f.lid * R * 2; g.fillStyle = L.lid; g.fillRect(x - R, ey - R - 4, R * 2, ly - ey + R + 4); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x - R, ly); g.lineTo(x + R, ly); g.stroke(); }
    if (f.low > .02) { const ly = ey + R - f.low * R * 1.2; g.fillStyle = L.lid; g.beginPath(); g.moveTo(x - R, ey + R + 5); g.lineTo(x - R, ly + 16); g.quadraticCurveTo(x, ly - 14, x + R, ly + 16); g.lineTo(x + R, ey + R + 5); g.fill(); g.strokeStyle = ink; g.lineWidth = 7; g.stroke(); }
    g.restore(); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.arc(x, ey, R, 0, 7); g.stroke();
    if (L.lash) for (const q of [-.5, -.85]) { g.beginPath(); g.moveTo(x + s * cos(q) * R, ey + sin(q) * R); g.lineTo(x + s * cos(q) * (R + 22), ey + sin(q) * (R + 22)); g.stroke(); }
    if (L.glasses && !f.noGlasses) { g.strokeStyle = L.glasses; g.lineWidth = 13; g.beginPath(); g.arc(x, ey + 2, R + 15, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x + s * (R + 14), ey - 14); g.lineTo(x + s * (R + 90), ey - 26); g.stroke(); }
    g.strokeStyle = L.browC || ink; g.lineWidth = 18; const by = 124 - f.brow * 26 - (s > 0 ? f.cock * 22 : 0) + (80 - R) * .8 - (L.glasses ? 14 : 0); g.beginPath(); g.moveTo(x - s * 46, by + f.angry * 28); g.quadraticCurveTo(x, by - 14 + f.angry * 6, x + s * 44, by - f.angry * 6 + f.sad * 22); g.stroke(); g.strokeStyle = ink;
    g.fillStyle = 'rgba(236,84,72,.30)'; g.beginPath(); g.ellipse(x + s * 36, 348, 36, 18, 0, 0, 7); g.fill(); if (L.old) { g.lineWidth = 5; g.strokeStyle = 'rgba(80,40,40,.5)'; for (const q of [0, 14]) { g.beginPath(); g.moveTo(x - 30, 338 + q); g.quadraticCurveTo(x, 350 + q, x + 28, 338 + q); g.stroke(); } g.strokeStyle = ink; } }
  g.strokeStyle = ink; g.lineWidth = 8; g.fillStyle = L.nose; g.beginPath(); g.ellipse(256, 318, L.bignose ? 34 : 24, L.bignose ? 26 : 18, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 9;
  if (f.open > .05) { const o = f.open; g.save(); g.fillStyle = '#5d1b22'; g.beginPath(); if (f.smile > .3) { g.moveTo(196, 392); g.quadraticCurveTo(256, 404, 316, 392); g.quadraticCurveTo(306, 400 + 78 * o, 256, 400 + 80 * o); g.quadraticCurveTo(206, 400 + 78 * o, 196, 392); } else g.ellipse(256, 418, 28 + 16 * o, 40 * o, 0, 0, 7); g.fill(); g.clip(); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(256, 418 + 58 * o, 40, 26, 0, 0, 7); g.fill(); g.restore(); g.stroke(); }
  else if (f.teeth) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(206, 388, 100, 34, 12); g.fill(); g.stroke(); g.lineWidth = 5; for (const x of [231, 256, 281]) { g.beginPath(); g.moveTo(x, 390); g.lineTo(x, 420); g.stroke(); } }
  else { g.beginPath(); g.moveTo(206, 402 - f.smile * 6); g.quadraticCurveTo(256, 402 + f.smile * 36, 310, 398 - f.smile * 10); g.stroke(); }
  if (L.tache) { g.fillStyle = L.tache; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 342); g.quadraticCurveTo(256 + s * 60, 328, 256 + s * 100, 384); g.quadraticCurveTo(256 + s * 46, 392, 256, 368); g.fill(); } }
  if (f.sweat) { g.fillStyle = '#8fd4f5'; g.strokeStyle = ink; g.lineWidth = 6; for (const [x, y] of [[70, 150], [446, 190]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 24, y + 42, x, y + 46); g.quadraticCurveTo(x - 24, y + 42, x, y); g.fill(); g.stroke(); } } }
const F0 = { lid: .14, low: 0, look: [0, 0], brow: 0, smile: .7, open: 0, cock: 0, angry: 0, sad: 0 };
export const MOOD = { calm: { lid: .38, smile: .7 }, happy: { lid: .06, smile: 1, brow: .4 }, joy: { lid: .1, low: .3, smile: 1, open: .8, brow: .9 }, laugh: { lid: 1, smile: 1, open: 1, brow: .8 }, shock: { lid: 0, pupil: .6, open: .7, brow: 1.1, smile: -.5 }, sly: { lid: .5, cock: 1, smile: 1 }, strain: { lid: .3, low: .3, angry: 1, teeth: 1, smile: 0 }, sad: { lid: .3, sad: 1, smile: -.8, brow: .2 }, worry: { lid: 0, sad: .8, smile: -.5, brow: .7, pupil: .8 }, think: { lid: .2, look: [.5, -.8], smile: -.1, cock: 1 }, sleepy: { lid: .72, smile: .1 }, shut: { lid: 1, smile: .9 }, flat: { lid: .45, smile: 0 }, proud: { lid: .55, smile: 1, brow: .5 }, focus: { lid: .3, angry: .5, smile: .1 } };
export const CAST = {}; const people = {}, tone = { a: [0xf2b88f, '#d99468', '#e6a077'], b: [0xf5c6a2, '#dea27c', '#ecae88'], c: [0xa86a45, '#8a5233', '#9a5d3b'], d: [0xdd9f73, '#bd7f56', '#cc8c62'] };
class Person {
  constructor(id) {
    const o = this.o = { skin: 'a', wide: 1, s: 1, head: 1, shoes: 0x4a3a38, hair: ['short', 0x4a2f22], ...CAST[id] }, [sk, lid, nose] = tone[o.skin]; this.L = { lid, nose, ...o }; const w = o.wide, R = .4, r = this.root = new THREE.Group(), h = this.hip = new THREE.Group(); r.rotation.order = 'YXZ'; r.add(h); scene.add(r); const css = c => '#' + c.toString(16).padStart(6, '0');
    const lathe = p => L(p, 20), B = [pt(lathe([[0, 0], [.2, 0], [.25, .08], [.245, .24], [.2, .42], [.11, .52], [0, .54]]), o.top, [0, -.06, 0], [w, 1, w * .95])];
    if (o.dress) B.push(pt(lathe([[0, -.41], [.3, -.41], [.37, -.4], [.3, -.16], [.24, .06], [0, .06]]), o.dress, [0, 0, 0], [w, 1, w])); else B.push(pt('c', o.pants, [0, -.02, 0], [.245 * w, .1, .235 * w]));
    if (o.apron) B.push(pt(L([[.385, -.34], [.32, -.16], [.265, .06], [.25, .26]], 20), o.apron, [0, 0, .012], [w * .8, 1, w * 1.03])); if (o.badge) B.push(pt('i', 0xe23b3b, [0, .235, .235 * w], [.075, .085, .03]), pt('k', 0x3f9a46, [0, .31, .235 * w], [.06, .04, .03])); if (o.vest) B.push(pt(lathe([[.262, 0], [.262, .24], [.215, .4]]), o.vest, [0, 0, 0], [w, 1, w])); if (o.neck) B.push(pt('c', sk, [0, .46, 0], [.13 * w, .14, .13 * w]));
    h.add(bake(B)); this.arm = {}; this.leg = {}; this.sx = .195 * w; const aw = Math.sqrt(w);
    for (const k of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(k * this.sx, .37, 0); h.add(sh); sh.add(bake([pt('d', o.top, [0, -.115, 0], [.082 * aw, .15, .082 * aw])])); const el = new THREE.Group(); el.position.y = -.25; sh.add(el);
      el.add(bake([pt('d', o.sleeve ?? sk, [0, -.09, 0], [.072 * aw, .13, .072 * aw]), pt('s', sk, [0, -.24, 0], .088 * aw), pt('s', sk, [-k * .065, -.215, .055], .036)])); this.arm[k] = { sh, el };
      const l = new THREE.Group(); l.position.set(k * .115 * w, 0, 0); h.add(l); const pc = o.bare ? sk : o.pants; l.add(bake([pt('d', o.pants, [0, -.13, 0], [.108 * aw, .14, .108 * aw])])); const kn = new THREE.Group(); kn.position.y = -.28; l.add(kn); kn.add(bake([pt('d', pc, [0, -.1, 0], [.09 * aw, .13, .09 * aw]), pt('s', o.shoes, [0, -.27, .05], [.11, .075, .165])])); this.leg[k] = { l, kn }; }
    const hd = this.head = new THREE.Group(); hd.position.y = .47; h.add(hd); const c = new THREE.Group(); c.position.y = .33 * o.head; c.scale.setScalar(o.head); hd.add(c); const sm = bake([pt('s', sk, [0, 0, 0], [R, R * .96, R * .94]), pt('s', sk, [.395, -.02, -.02], [.05, .085, .068]), pt('s', sk, [-.395, -.02, -.02], [.05, .085, .068])]); sm.receiveShadow = false; c.add(sm);
    const hp = [...hairParts(o.hair, R), ...(o.hat ? hatParts(o.hat) : [])]; if (o.buds) hp.push(pt('d', 0xffffff, [.44, -.05, .03], [.03, .05, .03]), pt('d', 0xffffff, [-.44, -.05, .03], [.03, .05, .03])); if (hp.length) c.add(bake(hp)); if (o.beard) { c.add(bake([pt('i', o.beard, [0, -.27, .13], [.3, .2, .24])])); this.L.beard = css(o.beard); } this.L.browC = o.hair[0] === 'bald' ? this.L.beard : o.hair[0] === 'bun' ? '#8d8796' : undefined;
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; this.g = cv.getContext('2d'); this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; const fc = new THREE.Mesh(new THREE.SphereGeometry(R * 1.007, 32, 32, PI / 2 - .98, 1.96, .72, 1.75), paint(0xffffff, { map: this.tex, transparent: true, rough: .03, fill: .16 })); fc.scale.set(1, .96, .94); c.add(fc); this.headC = c; }
  face(f) { const k = JSON.stringify(f); if (k === this.fk) return; this.fk = k; drawFace(this.g, f, this.L); this.tex.needsUpdate = true; }
  reach(k, w) { const a = this.arm[k], v = this.hip.worldToLocal(V(...w)).sub(a.sh.position), L1 = .25, L2 = .24; let D = v.length(), mx = .486; a.sh.scale.y = D > mx ? Math.min(D / mx, 2.6) : 1; D = Math.min(D, mx); D = Math.max(D, .06); const e = PI - Math.acos(cl((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1)); a.el.rotation.set(-e, 0, 0); a.sh.quaternion.setFromUnitVectors(V(0, -L1 - L2 * cos(e), L2 * sin(e)).normalize(), v.normalize()); }
  /** world position of a hand: 'L' = their left (+x), 'R' = their right */
  hand(k) { this.root.updateMatrixWorld(true); return this.arm[k === 'L' ? 1 : -1].el.localToWorld(V(0, -.26, 0)).toArray(); }
  top(y = .5) { this.root.updateMatrixWorld(true); return this.headC.localToWorld(V(0, y, 0)).toArray(); }
}
/** who(id, {p,yaw,rx,rz,s, gait:'walk'|'run', ph, sit, seat, crouch, lean, hx,hy,hz, L,R: world hand targets, Ll,Rl: local ones, m: mood name, f: face overrides, talk}) */
export function who(id, o = {}) {
  const g = people[id] ||= new Person(id), S = g.o.s * (o.s || 1), t = F.t, r = g.root; r.visible = true; g.fr = F.n; r.scale.setScalar(S); const p = [...(o.p || [0, 0, 0])]; if (o.seat !== undefined) p[1] = o.seat - .42 * S; r.position.set(...p); r.rotation.set(o.rx || 0, o.yaw || 0, o.rz || 0);
  const run = o.gait === 'run', a = run ? .95 : o.gait === 'walk' ? .5 : 0, ph = o.ph ?? t * (run ? 15 : 7.5), sn = sin(ph), sit = o.sit || o.seat !== undefined, id0 = id.length * 1.7 + id.charCodeAt(0);
  g.hip.position.y = sit ? .5 : o.crouch ? mix(.62, .34, o.crouch) : .62 + Math.abs(cos(ph)) * (run ? .1 : .035) * (a ? 1 : 0); g.hip.rotation.set(o.lean || 0, sn * a * .14 + (o.tw || 0), o.roll || 0); const br = 1 + sin(t * 2.2 + id0) * .012; g.hip.scale.set(1, br, 1);
  for (const k of [-1, 1]) { const q = sin(ph + (k > 0 ? 0 : PI)), c = cos(ph + (k > 0 ? 0 : PI)), G1 = g.leg[k], A = g.arm[k]; A.sh.scale.y = 1;
    if (sit) { G1.l.rotation.set(-1.5, k * .1, 0); G1.kn.rotation.x = o.dangle ? 1.2 + sin(t * 4 + k) * .3 : 1.45; } else if (o.crouch) { G1.l.rotation.set(-1.75 * o.crouch, k * .25, 0); G1.kn.rotation.x = 2.2 * o.crouch; } else { const sp = o.stance || 0; G1.l.rotation.set(-q * a - (o.lean || 0) * (a ? 0 : .3) + sp * k * .5, 0, k * Math.abs(sp) * .25); G1.kn.rotation.x = Math.max(0, -c) * a * 1.5 + .04 + (sp ? .12 : 0); }
    if (o.legs) { G1.l.rotation.x = o.legs[0]; G1.kn.rotation.x = o.legs[1]; }
    A.sh.rotation.set(q * a * (run ? 1.1 : .8) + sin(t * 1.7 + id0) * .03, 0, k * (.13 + .05 * (g.o.wide - 1))); A.el.rotation.set(-.2 - a * (run ? 1.3 : .3), 0, 0); if (sit && !o.free) { A.sh.rotation.set(-.55, 0, k * .1); A.el.rotation.set(-.7, 0, -k * .2); } }
  g.head.rotation.set((o.hx || 0) - (o.lean || 0) * .6, o.hy || 0, (o.hz || 0) + sn * a * .05 + sin(t * 1.3 + id0) * .015); r.updateMatrixWorld(true);
  for (const [k, n] of [[1, 'L'], [-1, 'R']]) { let w = o[n]; if (o[n + 'l']) w = r.localToWorld(V(...o[n + 'l'])).toArray(); if (w) g.reach(k, w); }
  const m = typeof o.m === 'string' ? MOOD[o.m] : {}; if (typeof o.m === 'string' && !m) throw Error('mood ' + o.m); const f = { ...F0, ...m, ...o.f }; if (o.talk) f.open = Math.max(f.open, .12 + .5 * Math.abs(sin(t * 13) * sin(t * 7.3))); if ((t + id0 * .37) % 2.7 < .11 && f.lid < .9) { f.lid = 1; f.low = 0; } for (const k in f) if (typeof f[k] === 'number') f[k] = Math.round(f[k] * 25) / 25; f.look = f.look.map(v => Math.round(v * 20) / 20); g.face(f); return g; }
// ---------- camera + 2D notes
export const FX = { shake: 0, blur: 0 };
export function camAt(p, l, f = 42, sh = .012) { const t = F.t, n = (s, q) => (sin(t * q + s) + sin(t * q * 1.7 + s * 3)) * sh * .5; cam.position.set(p[0] + n(1, 2.3), p[1] + n(2, 2.9), p[2]); cam.up.set(0, 1, 0); cam.lookAt(l[0] + n(4, 1.9), l[1] + n(7, 2.1), l[2]); if (FX.shake) { cam.position.x += sin(t * 71) * FX.shake; cam.position.y += sin(t * 83) * FX.shake; } cam.fov = f; cam.updateProjectionMatrix(); }
/** cams(k, [pos,look,fov], [pos,look,fov], ...) k 0..1 across all keys */
export function cams(k, ...K) { const n = K.length - 1, q = cl(k) * n, i = Math.min(n - 1, Math.floor(q)), e = n > 1 ? io(q - i) : q - i, a = K[i], b = K[i + 1]; camAt(mv(a[0], b[0], e), mv(a[1], b[1], e), mix(a[2] || 42, b[2] || a[2] || 42, e)); }
export function begin(t) { F.t = t; F.n++; F.ov = []; FX.shake = 0; FX.blur = 0; }
export function end() { for (const P of pool.values()) P.it.forEach((m, i) => { if (P.f !== F.n || i >= P.n) m.visible = false; }); for (const k in people) if (people[k].fr !== F.n) people[k].root.visible = false; }

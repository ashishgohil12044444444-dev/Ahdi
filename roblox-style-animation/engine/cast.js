// Blocky people: cylinder head with a drawn face, block body, joints at neck, shoulders and hips.
import {T, S, V, M, box, ball, canvas, rng, glow, ss, li, mx, PI, U, ACTORS} from '/engine/core.js';

// ================= faces (512x512, wrapped round the front of the head)
const F = {}, K = '#16161c';
const ART = (x, shut) => { const line = (w, ...p) => { x.strokeStyle = K; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); if (p.length == 6) x.quadraticCurveTo(...p.slice(2)); else for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke() };
  const lid = a => line(14, a - 30, 220, a, 238, a + 30, 220);
  const eye = (a, b, w, h) => { if (shut) return lid(a); x.fillStyle = K; x.beginPath(); x.ellipse(a, b, w, h, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(a + w * .25, b - h * .38, w * .36, h * .28, 0, 0, 7); x.fill() };
  const wide = (a, w, h, p) => { if (shut) return lid(a); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(a, 216, w, h, 0, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = K; x.stroke(); x.fillStyle = K; x.beginPath(); x.arc(a, 219, p, 0, 7); x.fill() };
  const both = f => (f(190), f(322)), brow = (d, y = 130) => { line(14, 142, y + d, 214, y - d * .6); line(14, 298, y - d * .6, 370, y + d) };
  const hole = (y, w, h) => { x.fillStyle = '#7c1d2a'; x.beginPath(); x.ellipse(256, y, w, h, 0, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = K; x.stroke() };
  const tear = (a, y, s = 1) => { x.fillStyle = '#7fd2ff'; x.beginPath(); x.moveTo(a, y - 26 * s); x.quadraticCurveTo(a + 22 * s, y + 22 * s, a, y + 30 * s); x.quadraticCurveTo(a - 22 * s, y + 22 * s, a, y - 26 * s); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(a - 5, y + 10 * s, 5 * s, 0, 7); x.fill() };
  const grin = (y, w, h, teeth) => { x.fillStyle = teeth ? '#fdfaf0' : '#7c1d2a'; x.beginPath(); x.moveTo(256 - w, y); x.quadraticCurveTo(256, y + h * .45, 256 + w, y); x.quadraticCurveTo(256, y + h * 1.9, 256 - w, y); x.fill(); x.lineWidth = 11; x.strokeStyle = K; x.stroke(); if (teeth) { x.lineWidth = 5; for (let i = 1; i < 9; i++) { const u = i / 9, a = 256 - w + 2 * w * u, c = u * (1 - u) * h; x.beginPath(); x.moveTo(a, y + c * .9); x.lineTo(a, y + c * 3.8); x.stroke() } } };
  const mouth = (y, w, h) => { const p = () => { x.beginPath(); x.moveTo(256 - w, y); x.lineTo(256 + w, y); x.bezierCurveTo(256 + w, y + h * 1.25, 256 - w, y + h * 1.25, 256 - w, y) }; p(); x.save(); x.clip(); x.fillStyle = '#7c1d2a'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#f2828c'; x.beginPath(); x.ellipse(256, y + h * 1.0, w * .62, h * .5, 0, 0, 7); x.fill(); x.restore(); p(); x.lineWidth = 11; x.strokeStyle = K; x.stroke() };
  return {
    smile() { both(a => eye(a, 215, 21, 40)); brow(3, 132); line(14, 190, 322, 256, 384, 322, 322) },
    happy() { both(a => eye(a, 212, 22, 42)); brow(5, 122); grin(312, 78, 62) },
    laugh() { both(a => line(15, a - 32, 226, a, 186, a + 32, 226)); brow(5, 126); grin(306, 88, 74) },
    soft() { both(a => line(14, a - 30, 214, a, 238, a + 32, 214)); brow(6, 146); line(14, 196, 322, 256, 374, 316, 322) },
    neutral() { both(a => eye(a, 218, 21, 40)); brow(0, 138); line(14, 214, 346, 298, 346) },
    sad() { both(a => eye(a, 228, 22, 38)); brow(16, 152); line(15, 204, 366, 256, 326, 308, 366) },
    cry() { both(a => eye(a, 228, 24, 40)); brow(18, 150); line(15, 204, 372, 256, 328, 308, 372); tear(168, 300); tear(344, 322, .8) },
    happytears() { both(a => line(15, a - 32, 216, a, 244, a + 32, 216)); brow(10, 150); line(15, 196, 332, 256, 390, 316, 332); tear(170, 296); tear(342, 306, .9) },
    worry() { both(a => eye(a, 220, 23, 42)); brow(14, 146); line(14, 214, 354, 256, 336, 298, 354) },
    gasp() { both(a => eye(a, 215, 25, 48)); brow(6, 118); hole(350, 30, 38) },
    talk() { both(a => eye(a, 220, 23, 42)); brow(4, 136); hole(346, 36, 24) },
    talk2() { both(a => eye(a, 220, 23, 42)); brow(4, 136); hole(342, 30, 11) },
    shout() { both(a => eye(a, 224, 22, 36)); brow(-20, 160); hole(350, 48, 40) },
    mad() { both(a => eye(a, 228, 22, 36)); brow(-20, 164); line(15, 210, 362, 256, 336, 302, 362) },
    grit() { both(a => eye(a, 228, 22, 34)); brow(-22, 164); x.fillStyle = '#fdfaf0'; x.beginPath(); x.roundRect(186, 322, 140, 46, 16); x.fill(); x.lineWidth = 10; x.strokeStyle = K; x.stroke(); x.lineWidth = 5; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(186 + 28 * i, 324); x.lineTo(186 + 28 * i, 366); x.stroke() } },
    smug() { both(a => { eye(a, 224, 21, 32); line(14, a - 32, 202, a + 32, 202) }); brow(-6, 150); line(14, 206, 340, 270, 372, 326, 322) },
    fear() { both(a => wide(a, 36, 50, 15)); brow(18, 122); line(14, 204, 368, 230, 344, 256, 366); line(14, 256, 366, 282, 344, 308, 368) },
    calm() { both(a => { if (shut) return lid(a); x.fillStyle = K; x.beginPath(); x.ellipse(a, 218, 21, 40, 0, 0, 7); x.fill() }); line(15, 176, 320, 256, 404, 336, 320) },
    // open-mouth faces with a tongue, squints and villains
    beam() { both(a => line(17, a - 36, 222, a, 176, a + 36, 222)); brow(5, 118); x.strokeStyle = '#f2828c'; x.lineWidth = 9; for (const a of [112, 368]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(a + i * 16 - 6, 268); x.lineTo(a + i * 16 + 6, 298); x.stroke() } mouth(308, 78, 84) },
    epic() { for (const a of [184, 318]) { x.beginPath(); x.moveTo(a - 46, 250); x.lineTo(a - 46, 206); x.quadraticCurveTo(a, 130, a + 46, 206); x.lineTo(a + 46, 250); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 11; x.strokeStyle = K; x.stroke(); x.fillStyle = K; x.beginPath(); x.arc(a + 16, 200, 19, 0, 7); x.fill() } mouth(302, 98, 104) },
    xd() { line(16, 150, 196, 212, 222, 150, 248); line(16, 362, 196, 300, 222, 362, 248); brow(-8, 136); mouth(312, 84, 84) },
    doubt() { both(a => eye(a, 224, 22, 40)); line(14, 138, 152, 180, 132, 226, 164); line(14, 374, 152, 332, 132, 286, 164); line(8, 246, 124, 248, 150); line(8, 262, 118, 262, 150); line(16, 196, 372, 250, 326, 326, 346); line(12, 316, 330, 340, 332, 340, 356) },
    wicked2() { this.wicked(1) },
    wicked(open) { for (const s of [-1, 1]) { x.fillStyle = K; x.beginPath(); x.moveTo(256 + s * 118, 172); x.lineTo(256 + s * 28, 236); x.quadraticCurveTo(256 + s * 60, 276, 256 + s * 104, 242); x.closePath(); x.fill(); x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(256 + s * 78, 228, 12, 0, 7); x.fill() } if (open) return grin(308, 98, 62, 1); x.lineWidth = 15; x.strokeStyle = K; x.beginPath(); x.moveTo(160, 318); x.quadraticCurveTo(256, 384, 352, 318); x.stroke(); for (let i = 0; i < 6; i++) { const u = (i + .5) / 6, a = 160 + 192 * u, y = 318 + 2 * u * (1 - u) * 66; line(9, a, y - 17, a + (u - .5) * 8, y + 17) } },
    awe() { for (const a of [190, 322]) { x.fillStyle = K; x.beginPath(); x.ellipse(a, 214, 36, 52, 0, 0, 7); x.fill(); x.fillStyle = '#ffe27a'; x.beginPath(); for (let i = 0; i < 8; i++) { const n = i * PI / 4 - PI / 2, q = i % 2 ? 9 : 30; x.lineTo(a + Math.cos(n) * q, 212 + Math.sin(n) * q) } x.fill() } brow(5, 116); mouth(318, 60, 74) },
    creep() { both(a => wide(a, 40, 46, 9)); grin(306, 136, 77, 1) },
    sleep() { both(a => line(14, a - 30, 226, a, 250, a + 32, 226)); line(12, 228, 346, 256, 362, 284, 346) }}};
export const FACES = Object.keys(ART(document.createElement('canvas').getContext('2d')));
const faceT = (k, o, shut) => F[k + o + shut] ??= canvas(512, 512, x => { x.lineCap = x.lineJoin = 'round'; const A = ART(x, shut); if (!A[k]) throw Error(`no face "${k}". Faces: ${FACES.join(' ')}`); A[k]();
  if (o.includes('g')) { x.strokeStyle = '#3a3340'; x.lineWidth = 11; for (const a of [186, 326]) { x.beginPath(); x.arc(a, 222, 58, 0, 7); x.stroke() } x.beginPath(); x.moveTo(244, 214); x.lineTo(268, 214); x.stroke() }
  if (o.includes('f')) { x.fillStyle = 'rgba(150,80,50,.5)'; for (const [a, b] of [[128, 290], [150, 306], [172, 288], [340, 288], [362, 306], [384, 290]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill() } }
  if (o.includes('m')) { x.fillStyle = K; x.beginPath(); x.ellipse(256, 286, 30, 20, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#f0d9b5'; x.beginPath(); x.ellipse(256, 334, 118, 84, 0, 0, 7); x.fill() }
  if (o.includes('b')) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgba(70,45,32,.5)'; x.beginPath(); x.moveTo(60, 300); x.quadraticCurveTo(120, 316, 170, 300); x.quadraticCurveTo(256, 250, 342, 300); x.quadraticCurveTo(392, 316, 452, 300); x.lineTo(452, 512); x.lineTo(60, 512); x.fill() } });

// ================= cloth: use as top/arm/leg, e.g. top: cloth.knit('#2f9c8f','#fff')
const tx = (f, o = {}) => M(0xffffff, {map: canvas(256, 256, f), roughness: .85, ...o});
export const cloth = {
  plain: c => tx((x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); const r = rng(3); for (let i = 0; i < 1800; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(r() * w, r() * w, 3, 3) } }),
  plaid: (a, b, c) => tx((x, w) => { x.fillStyle = a; x.fillRect(0, 0, w, w); x.fillStyle = b; x.globalAlpha = .55; for (let i = 0; i < 4; i++) { x.fillRect(i * 64 + 8, 0, 30, w); x.fillRect(0, i * 64 + 8, w, 30) } x.globalAlpha = .8; x.fillStyle = c; for (let i = 0; i < 4; i++) { x.fillRect(i * 64 + 50, 0, 4, w); x.fillRect(0, i * 64 + 50, w, 4) } }),
  denim: c => tx((x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); const r = rng(4); for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; x.fillRect(r() * w, r() * w, 2, 7) } }),
  knit: (c, zig) => tx((x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(0,0,0,.13)'; x.lineWidth = 3; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 16, j * 16); x.lineTo(i * 16 + 8, j * 16 + 10); x.lineTo(i * 16 + 16, j * 16); x.stroke() } if (zig) { x.strokeStyle = zig; x.lineWidth = 9; for (const y of [70, 96]) { x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(i * 16, y + (i % 2 ? 14 : 0)); x.stroke() } } }),
  puffer: (c, hi) => tx((x, w) => { for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(0, i * 64, 0, i * 64 + 64); g.addColorStop(0, hi); g.addColorStop(.35, c); g.addColorStop(.9, c); g.addColorStop(1, 'rgba(20,14,20,1)'); x.fillStyle = g; x.fillRect(0, i * 64, w, 64) } }),
  stripes: (a, b, across) => tx((x, w) => { x.fillStyle = a; x.fillRect(0, 0, w, w); x.fillStyle = b; for (let i = 0; i < 8; i++) across ? x.fillRect(0, i * 32 + 8, w, 14) : x.fillRect(i * 32 + 10, 0, 9, w) }),
  hoodie: (c, sign, ink = '#fff') => { const m = tx((x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(52, 168, 152, 62); if (sign) { x.fillStyle = ink; x.font = 'bold 84px Anton,sans-serif'; x.textAlign = 'center'; x.fillText(sign, 128, 128) } }); m.userData.arm = cloth.plain(c); return m }};

// ================= hair, modelled here. Head: radius .6, height 1.2, face towards +z
const strands = (c, dark, light) => canvas(256, 256, (x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); const r = rng(11); for (let i = 0; i < 260; i++) { x.globalAlpha = .16 + .3 * r(); x.strokeStyle = r() < .55 ? dark : light; x.lineWidth = 1 + 3 * r(); const a = r() * w; x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo(a + 10 * (r() - .5), 128, a + 14 * (r() - .5), 256); x.stroke() } });
const hairM = c => { const k = new T.Color(c), f = q => '#' + k.clone().multiplyScalar(q).getHexString(); return M(0xffffff, {map: strands('#' + k.getHexString(), f(.42), f(1.7)), roughness: .62, side: 2}) };
// a lock: a tapered, bent blade from the root to the tip
const lock = (m, len, w, d, bend = .25, curl = 0) => { const g = new T.CylinderGeometry(1, 1, 1, 12, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = .5 - p.getY(i), k = Math.pow(Math.max(0, 1 - Math.pow(u, 2.1)), .75) * (.72 + .28 * Math.min(1, u * 5)); p.setXYZ(i, p.getX(i) * w * k + curl * u * u, -u * len, p.getZ(i) * d * k + bend * u * u) } g.computeVertexNormals(); const o = new T.Mesh(g, m); o.castShadow = true; return o };
const cap = (g, m, low, open = .98, r = .655) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI / 2; pts.push(new T.Vector2(Math.max(.001, r * Math.pow(Math.cos(a), .62)), .94 + .345 * Math.sin(a))) } const top = new T.Mesh(new T.LatheGeometry(pts, 44), m), back = new T.Mesh(new T.CylinderGeometry(r, r * .97, .96 - low, 40, 1, true, open, 2 * PI - 2 * open), m); back.position.y = (.96 + low) / 2; for (const o of [top, back]) { o.castShadow = true; g.add(o) } };
const ring = (g, m, n, a0, a1, y, r, f) => { for (let i = 0; i < n; i++) { const a = mx(a0, a1, n > 1 ? i / (n - 1) : .5), o = f(i, a); o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.order = 'YXZ'; o.rotation.y = a; g.add(o) } };
export const HAIR = {
  spiky(g, m) { cap(g, m, .34); const r = rng(5); ring(g, m, 9, 1.32, 2 * PI - 1.32, .56, .62, i => lock(m, .36 + .06 * (i % 2), .22, .07, -.02)); ring(g, m, 7, -1.0, 1.0, 1.13, .5, i => { const o = lock(m, .4 + .08 * (i % 2), .16, .1, .12, i % 2 ? .05 : -.05); o.rotation.x = -.18; return o });
    for (const [n, y, rad, tilt, len] of [[9, 1.12, .5, 2.05, .46], [7, 1.2, .3, 2.45, .5], [4, 1.24, .1, 2.85, .5]]) ring(g, m, n, -PI + .2, PI - .2 - 2 * PI / n + .3, y, rad, () => { const o = lock(m, len * (.85 + .35 * r()), .19, .16, .1); o.rotation.x = -tilt; return o }) },
  short(g, m) { cap(g, m, .42); ring(g, m, 6, -.95, .95, 1.17, .5, i => { const o = lock(m, .4, .2, .1, .1, .12); o.rotation.x = -.2; return o }); ring(g, m, 11, 1.34, 2 * PI - 1.34, .62, .62, () => lock(m, .36, .2, .06, -.02)) },
  long(g, m) { cap(g, m, .1, .86); ring(g, m, 4, .1, .95, 1.2, .5, i => { const o = lock(m, .5 + i * .1, .2, .1, .1, .2); o.rotation.x = -.14; return o }); ring(g, m, 4, -.95, -.1, 1.2, .5, i => { const o = lock(m, .8 - i * .1, .2, .1, .1, -.2); o.rotation.x = -.14; return o }); ring(g, m, 15, .92, 2 * PI - .92, .72, .62, i => lock(m, 1.28 + .12 * (i % 3), .2, .11, i > 2 && i < 12 ? -.12 : .02)) },
  bob(g, m) { cap(g, m, .1, .84); ring(g, m, 7, -.86, .86, 1.16, .52, i => { const o = lock(m, .36, .17, .1, .09); o.rotation.x = -.16; return o }); ring(g, m, 13, .9, 2 * PI - .9, .6, .63, () => lock(m, .72, .2, .1, .06)) },
  bun(g, m) { cap(g, m, .3); ring(g, m, 4, .08, .95, 1.2, .5, () => { const o = lock(m, .46, .2, .09, .1, .2); o.rotation.x = -.18; return o }); ring(g, m, 4, -.95, -.08, 1.2, .5, () => { const o = lock(m, .46, .2, .09, .1, -.2); o.rotation.x = -.18; return o }); const b = ball(.32, m, .86); b.position.set(0, 1.45, -.18); g.add(b); const t = new T.Mesh(new T.TorusGeometry(.2, .05, 10, 24), M(0xd8434f)); t.position.set(0, 1.27, -.14); t.rotation.x = PI / 2 - .25; g.add(t) },
  pigtails(g, m) { cap(g, m, .3); ring(g, m, 6, -.9, .9, 1.16, .52, () => { const o = lock(m, .36, .18, .1, .09); o.rotation.x = -.16; return o }); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const o = lock(m, 1.0 + .1 * i, .17, .16, .1 * (i - 1.5), s * .22); o.position.set(s * .76, .86, -.08 + .09 * (i - 1.5)); g.add(o) } const b = ball(.12, 0xf2566b); b.position.set(s * .72, .86, -.05); g.add(b) } },
  ponytail(g, m) { cap(g, m, .3); ring(g, m, 6, -.92, .92, 1.17, .52, i => { const o = lock(m, .4, .18, .1, .1, i < 3 ? -.12 : .12); o.rotation.x = -.18; return o }); for (let i = 0; i < 6; i++) { const o = lock(m, 1.25, .17, .16, -.3 - .05 * i, .06 * (i - 2.5)); o.position.set(.06 * (i - 2.5), 1.12, -.66); o.rotation.x = .1; g.add(o) } const b = ball(.13, 0x4aa0e8); b.position.set(0, 1.08, -.68); g.add(b) },
  curly(g, m) { cap(g, m, .4); const r = rng(9); for (let i = 0; i < 120; i++) { const a = mx(.92, 2 * PI - .92, r()), y = .45 + .6 * r(), b = ball(.15 + .05 * r(), m); b.position.set(Math.sin(a) * .64, y, Math.cos(a) * .64); g.add(b) } for (let i = 0; i < 70; i++) { const a = r() * 2 * PI, q = Math.sqrt(r()) * .56, b = ball(.16 + .05 * r(), m); b.position.set(Math.sin(a) * q, 1.3 - q * q * .5, Math.cos(a) * q); g.add(b) } }};

// ================= the person
const headG = (() => { const r = .6, h = 1.2, b = .17, p = [[0, 0]]; for (let i = 0; i <= 6; i++) { const a = -PI / 2 + i / 6 * PI / 2; p.push([r - b + b * Math.cos(a), b + b * Math.sin(a)]) } for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; p.push([r - b + b * Math.cos(a), h - b + b * Math.sin(a)]) } p.push([0, h]); return new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 40) })();
export const SKIN = {light: 0xf6d2b4, warm: 0xf0c29a, tan: 0xd29a6a, brown: 0x9a6644, dark: 0x6b4530};
const PV0 = {head: [0, 4, 0], torso: [0, 3, 0], aL: [1.5, 3.6, 0], aR: [-1.5, 3.6, 0], lL: [.5, 2, 0], lR: [-.5, 2, 0]};
/* new Person({size:.84 kid | .96 | 1.05 adult, skin, top, arm, leg, boots, glove, cuff, hair:['spiky',0x6b3f22], cap, beard, scarf, skirt, apron, buttons, zip, glasses, freckles, stubble}) */
export class Person {
  constructor(o) {
    this.o = o; this.k = o.size || 1; this.g = new T.Group(); this.b = new T.Group(); this.b.scale.setScalar(U * this.k); this.g.add(this.b); S.add(this.g); this.p = {}; ACTORS.push({o: this.g, reset: () => this.reset()});
    const sk = SKIN[o.skin] || o.skin || SKIN.warm, top = o.top || cloth.plain('#3f7fd0'), leg = o.leg || cloth.denim('#34528c');
    for (const k in PV0) { const j = new T.Group(); j.position.set(...PV0[k]); j.rotation.order = 'YXZ'; this.b.add(j); this.p[k] = j }
    const add = this.add = (k, w, h, d, m, x, y, z, r = .07) => { const q = box(w, h, d, m, r); q.position.set(x, y, z); this.p[k].add(q); return q };
    const hd = new T.Mesh(headG, M(sk, {roughness: .6})); hd.castShadow = true; this.p.head.add(hd);
    this.f = new T.Mesh(new T.CylinderGeometry(.606, .606, 1.02, 28, 1, true, -.95, 1.9), new T.MeshStandardMaterial({map: glowTemp(), transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2})); this.f.position.y = .54; this.p.head.add(this.f);
    add('torso', 2, 2, 1, top, 0, 0, 0, .1);
    for (const s of ['L', 'R']) { add('a' + s, .98, 1.5, .98, o.arm || top.userData?.arm || top, 0, -.2, 0, .12); add('a' + s, o.cuff ? 1.06 : .9, .2, o.cuff ? 1.06 : .9, o.cuff || sk, 0, -.98, 0, .06); add('a' + s, .92, .46, .92, o.glove || sk, 0, -1.26, 0, .14); add('l' + s, .98, 1.5, .98, leg, 0, -.76, 0, .06); add('l' + s, 1.04, .62, 1.14, o.boots || 0x5b3524, 0, -1.7, .06, .12); add('l' + s, 1.08, .12, 1.18, 0x2b211c, 0, -1.96, .06, .04) }
    if (o.zip) { add('torso', .1, 1.9, .06, 0xd8dde8, 0, 0, .5, .02); for (const s of [-1, 1]) add('torso', .52, .5, .08, o.zip, s * .55, -.52, .49, .04) }
    if (o.scarf) { add('torso', 1.45, .36, 1.18, o.scarf, 0, 1.02, 0, .15); add('torso', .4, 1.05, .16, o.scarf, .42, .52, .58, .07) }
    if (o.buttons) for (let i = 0; i < 4; i++) add('torso', .14, .14, .06, o.buttons, 0, .7 - i * .45, .5, .03);
    if (o.tie) { add('torso', .26, .2, .1, o.tie, 0, .86, .5, .04); add('torso', .3, 1.1, .07, o.tie, 0, .24, .51, .04) }
    if (o.skirt) add('torso', 2.08, 1.15, 1.14, o.skirt, 0, -1.5, 0, .12);
    if (o.apron) add('torso', 1.35, 1.5, .08, o.apron, 0, -.35, .52, .05);
    if (o.backpack) { add('torso', 1.4, 1.5, .55, o.backpack, 0, .05, -.72, .16); add('torso', 1.0, .6, .2, o.backpack, 0, -.3, -1.02, .1) }
    if (o.hair) { const h = new T.Group(), [k, c] = o.hair; if (!HAIR[k]) throw Error(`no hair "${k}". Hair: ${Object.keys(HAIR).join(' ')}`); HAIR[k](h, hairM(c)); this.p.head.add(h); this.hair = h }
    if (o.cap) { const c = box(1.36, .42, 1.36, o.cap, .18); c.position.set(0, 1.12, 0); this.p.head.add(c); const v = box(1.0, .1, .6, o.cap, .04); v.position.set(0, .98, .72); this.p.head.add(v) }
    if (o.beard) { const b = box(1.12, .5, .5, o.beard, .2); b.position.set(0, .12, .38); this.p.head.add(b) }
    this.fo = (o.glasses ? 'g' : '') + (o.freckles ? 'f' : '') + (o.stubble ? 'b' : '') + (o.bear ? 'm' : '');
    if (o.bear) { for (const s of [-1, 1]) { const e = ball(.24, sk), i = ball(.15, 0xf0d9b5); e.position.set(s * .46, 1.2, 0); e.scale.z = .55; i.position.set(s * .46, 1.19, .08); i.scale.z = .5; this.p.head.add(e, i) } add('torso', 1.3, 1.45, .12, 0xf0d9b5, 0, -.12, .49, .3) }
    this.seed = Person.n = (Person.n || 0) + 1; this.face('smile') }
  // use your own body model: {head:[obj…], torso, aL, aR, lL, lR}, each with its origin at the joint; o: {pivots:{aL:[x,y,z]…}, off:{torso:[0,-1,0]…}, hand:[x,y,z], face:{y,s}}
  body(parts, o = {}) { this.pv = {...PV0, ...o.pivots}; this.hand = o.hand; for (const k in parts) { this.p[k].children.forEach(c => { if (c !== this.f) c.visible = false }); for (const m of [parts[k]].flat()) { const g = new T.Group(); g.position.set(...(o.off?.[k] ?? [0, 0, 0])); g.add(m); this.p[k].add(g) } } if (o.face) { this.f.position.y = o.face.y; this.f.scale.setScalar(o.face.s ?? 1) } return this }
  reset() { const PV = this.pv ?? PV0; for (const k in PV) { this.p[k].position.set(...PV[k]); this.p[k].rotation.set(0, 0, 0) } this.b.position.set(0, 0, 0); this.b.rotation.set(0, 0, 0); this.b.scale.setScalar(U * this.k); this.g.rotation.set(0, 0, 0); this.g.scale.setScalar(1); this.face('smile') }
  // stand at (x, z) on height y, turned r: r=0 looks towards +z (the usual camera side), PI away from it, PI/2 towards +x
  at(x, z, r = 0, y = 0) { this.g.visible = true; this.g.position.set(x, y, z); this.g.rotation.y = r; const t = Person.t; this.b.scale.y = U * this.k * (1 + .006 * Math.sin(t * 2.1 + this.seed)); return this }
  // expression; blinks by itself
  face(k) { const t = Person.t || 0, q = (t + this.seed * 1.37) % 3.1; this.f.material.map = faceT(k, this.fo, q < .11 && !['laugh', 'soft', 'happytears', 'sleep', 'creep', 'beam', 'epic', 'xd', 'wicked', 'wicked2', 'awe'].includes(k)); return this }
  // mouth moves while this voice is speaking (letters as in script.txt), else shows the resting face
  says(v, rest = 'smile') { const t = Person.t, w = (Person.words || []).some(q => q.v == v && t > q.s - .03 && t < q.e + .03); return this.face(w ? (Math.sin(t * 29) > -.1 ? 'talk' : 'talk2') : rest) }
  walk(w, k = .6) { const p = this.p, s = Math.sin(w); p.lL.rotation.x = -s * k; p.lR.rotation.x = s * k; p.aL.rotation.x = s * k * .9; p.aR.rotation.x = -s * k * .9; this.b.position.y = Math.abs(Math.cos(w)) * .07 * k * this.k; this.b.rotation.x = .1 * k; return this }
  // walk or run from [x,z] to [x,z], q = 0..1 of the way; steps match the distance, so feet do not slide. k: .45 stroll, .65 walk, .95 run
  go(a, b, q, k = .65) { const L = 2 * U * this.k, d = Math.hypot(b[0] - a[0], b[1] - a[1]); this.at(mx(a[0], b[0], q), mx(a[1], b[1], q), Math.atan2(b[0] - a[0], b[1] - a[1])); return q > 0 && q < 1 ? this.walk(d * q / (4 * L * Math.sin(k)) * 2 * PI, k) : this }
  // arms: lift forward l, r (0 down, 1.57 straight ahead, 2.9 up) and out to the side
  arms(l, r, outL = 0, outR = outL) { this.p.aL.rotation.set(-l, 0, outL); this.p.aR.rotation.set(-r, 0, -outR); return this }
  look(yaw = 0, pitch = 0, tilt = 0) { this.p.head.rotation.set(-pitch, yaw, tilt); return this }
  lookAt(x, y, z) { const h = 4.6 * U * this.k, d = V(x, y, z).sub(this.g.position); d.y -= h; const c = (v, m) => Math.max(-m, Math.min(m, v)); let a = Math.atan2(d.x, d.z) - this.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); return this.look(c(a, 1.15), c(Math.atan2(d.y, Math.hypot(d.x, d.z)), .55)) }
  // sit on something `seat` metres high (0 = on the ground); k 0..1 to get up or down
  sit(seat = .42, k = 1) { this.p.lL.rotation.x = this.p.lR.rotation.x = -1.5 * k; this.b.position.y = k * (seat - 1.51 * U * this.k); return this }
  // lie on the back, head away from where the person faces; k 0..1 to fall over
  lie(k = 1) { this.b.rotation.x = -PI / 2 * k; this.b.position.y = .16 * this.k * k; return this }
  shiver(k = .02) { this.b.position.x += k * Math.sin(Person.t * 70); return this }
  // put your own model (glb) on the head instead of hair: await model('/hair.glb') whose origin is the neck joint
  wear(o, scale = 1) { o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); Object.assign(m.material, {metalness: 0, side: 2, transparent: false, alphaTest: .4}); m.castShadow = true } }); o.scale.multiplyScalar(scale); this.p.head.add(o); return this }
  // put an object in a hand: grip point sits just in front of the fist. rot is in the arm's own axes
  hold(side, o, rot = [0, 0, 0], off = [0, 0, 0], size = 1) { const a = this.p['a' + side]; if (o.parent !== a) a.add(o); o.visible = true; const h = this.hand ?? [0, -1.38, .52]; o.position.set((side == 'L' ? h[0] : -h[0]) + off[0], h[1] + off[1], h[2] + off[2]); o.rotation.set(...rot); o.scale.setScalar(size / (U * this.k)); return this }
}
let blank; function glowTemp() { return blank ??= canvas(8, 8, () => {}) }
Person.t = 0;

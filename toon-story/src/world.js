// A modular street running along -z. Everything repeats, so a wide shot costs the same as a close one.
import * as THREE from 'three';
import { M, paint, tex, merge } from './toon.js';
let seed = 7; export const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const pick = a => a[Math.floor(R() * a.length)];
const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const MOOD = {
  day: { top: '#6fa9dc', mid: '#e9d9de', low: '#ffd9a6', cloud: '#a596b8', sun: 0xfff0d2, sky: 0xc6cdf2, gnd: 0xb79a86, fog: 0xeed9cc, pos: [14, 17, 9] },
  dusk: { top: '#5b3a92', mid: '#e58a72', low: '#ffc84e', cloud: '#7a4a9c', sun: 0xffb876, sky: 0xa58fd8, gnd: 0x9a5f63, fog: 0xe89a72, pos: [9, 8, -16] } };
export function sky(m) {
  const t = tex(2048, 1024, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h * .54); l.addColorStop(0, m.top); l.addColorStop(.62, m.mid); l.addColorStop(1, m.low); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.globalAlpha = .6; for (let i = 0; i < 46; i++) { const x = R() * w, y = h * (.12 + R() * .34); g.fillStyle = i % 3 ? m.cloud : '#fff3dc'; for (let j = 0; j < 7; j++) { g.beginPath(); g.ellipse(x + j * 24 - 70, y + Math.sin(j * 2 + i) * 6, 34 + R() * 26, 5 + R() * 9, 0, 0, 7); g.fill(); } } });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })); return s;
}
const roofG = (() => { const s = new THREE.Shape([[-3.3, 0], [3.3, 0], [0, 1.9]].map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: 7.4, bevelEnabled: false }); g.translate(0, 0, -3.7); g.rotateY(Math.PI / 2); return g; })();
function house(col, roof, door) {  // front faces +x
  const g = new THREE.Group(); g.add(at(M(B(6, 5.4, 7), col), 0, 2.7, 0), at(M(roofG, roof), 0, 5.4, 0));
  for (const y of [1.75, 4]) for (const z of [-2.2, 0, 2.2]) { if (y < 2 && z === 0) continue; g.add(at(M(B(.12, 1.25, 1.35), 0xfff8ea, .005), 3.02, y, z), at(M(B(.08, .95, 1.05), paint(0x5d83ab, { rough: .3, scale: 1 }), 0), 3.06, y, z), at(M(B(.1, .95, .07), 0xfff8ea, 0), 3.08, y, z)); }
  g.add(at(M(B(.14, 2.3, 1.25), door, .006), 3.03, 1.15, 0)); return g;
}
const hedgeG = (() => { const g = B(.95, 1.05, 6, 4, 5, 20), g2 = new THREE.BoxGeometry(.95, 1.05, 6, 4, 5, 20), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const n = Math.sin(p.getX(i) * 9 + p.getZ(i) * 4) * Math.cos(p.getY(i) * 7 + p.getZ(i) * 2.3); p.setXYZ(i, p.getX(i) * (1 + n * .1), p.getY(i) + n * .05, p.getZ(i)); } g2.computeVertexNormals(); return g2; })();
const lump = (r, d = 2, k = .14) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + k * Math.sin(p.getX(i) * 4.1 / r + 1) * Math.cos(p.getY(i) * 3.3 / r) * Math.sin(p.getZ(i) * 3.7 / r + 2); p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); } g.computeVertexNormals(); return g; };
const blob = lump(1.5), puffG = lump(1, 1, .2);
export function tree() { const g = new THREE.Group(); g.add(at(M(new THREE.CylinderGeometry(.16, .24, 2.2, 10), 0x7a4b32), 0, 1.1, 0)); for (const [x, y, z, s] of [[0, 3.1, 0, 1], [.8, 2.7, .5, .7], [-.6, 2.8, -.7, .75]]) { const m = M(blob, paint(0x3f9a46, { rough: .3, scale: 1.1 })); m.scale.setScalar(s); g.add(at(m, x, y, z)); } return g; }
export function car(col) { const g = new THREE.Group(); g.add(at(M(B(1.8, .62, 4), col), 0, .68, 0), at(M(B(1.55, .55, 2.1), col), 0, 1.24, -.2), at(M(B(1.6, .38, 1.85), 0x9fc3dc, .004), 0, 1.24, -.2), at(M(B(1.3, .42, 2.16), 0x9fc3dc, 0), 0, 1.23, -.2));
  for (const x of [-.62, .62]) g.add(at(M(B(.34, .2, .06), 0xfff1b0, .004), x, .78, 2)); g.add(at(M(B(1.84, .16, .1), 0x3a3743, .004), 0, .46, 2.02));
  for (const x of [-.86, .86]) for (const z of [-1.25, 1.25]) { const w = M(new THREE.CylinderGeometry(.38, .38, .28, 18), 0x25222c); w.rotation.z = Math.PI / 2; const h = M(new THREE.CylinderGeometry(.18, .18, .3, 14), 0xd8d6d8, 0); w.add(h); g.add(at(w, x, .38, z)); } return g; }
export function ufo() { const g = new THREE.Group(), d = M(new THREE.SphereGeometry(3, 36, 16), 0x8e86c4); d.scale.y = .24; const c = M(new THREE.SphereGeometry(1.35, 24, 16), paint(0x8ff0dc, { glow: 0x2a7a70 })); c.position.y = .55; g.add(d, c);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, l = M(new THREE.SphereGeometry(.2, 12, 8), paint(0xffd23e, { glow: 0xffa800 }), .004); g.add(at(l, Math.cos(a) * 2.55, -.2, Math.sin(a) * 2.55)); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.7, 2.9, 14, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x9dffd9, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })); b.position.y = -7.3; g.add(b); g.beam = b; return g; }
/** solid cartoon smoke: ink-lined lumps rising. fire=true adds orange lumps at the base */
export function smoke(fire) { const g = new THREE.Group(), L = []; for (let i = 0; i < 9; i++) { const m = M(puffG, 0x37323f); g.add(m); L.push([m, i / 9, 0]); } if (fire) for (let i = 0; i < 6; i++) { const m = M(puffG, paint(i % 2 ? 0xffb52e : 0xff7424, { glow: i % 2 ? 0xc97800 : 0xa83000 }), .005); g.add(m); L.push([m, i / 6, 1]); }
  g.tick = t => { for (const [m, o, f] of L) { const k = (t * (f ? .9 : .16) + o) % 1; m.position.set(Math.sin(o * 40) * .5 + k * k * (f ? 0 : 2), k * (f ? 1.8 : 11) + (f ? .2 : 1.2), Math.cos(o * 31) * .5); m.scale.setScalar((f ? .75 * (1 - k) : .55 + k * 1.1) * Math.min(1, k * 8 + .05)); m.rotation.set(o * 9, t * .4 + o * 5, 0); } }; return g; }
export function buildWorld(mood) {
  const m = MOOD[mood], S = new THREE.Scene(); S.fog = new THREE.Fog(m.fog, 45, 190); S.add(sky(m)); S.add(new THREE.HemisphereLight(m.sky, m.gnd, 2.3));
  const sun = S.sun = new THREE.DirectionalLight(m.sun, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .06; S.add(sun, sun.target);
  S.aim = z => { sun.target.position.set(0, 0, z); sun.position.set(m.pos[0], m.pos[1], z + m.pos[2]).multiplyScalar(1); sun.position.x *= 1.6; sun.position.y *= 1.6; };
  const flat = (w, x, c, y = 0, o) => { const q = M(B(w, .1, 260), paint(c, { rough: .07, scale: .5, ...o }), 0, false); S.add(at(q, x, y - .05, -70)); return q; };
  flat(60, -34, 0x96c76a); flat(60, 34, 0x96c76a); flat(3.4, -5.6, 0xf2eadb, .16); flat(3.4, 11.4, 0xf2eadb, .16); flat(2, -2.9, 0xf08a5d, .04); flat(11.7, 3.85, 0x8c8796, .02); // walk, walk, coral bike lane, road
  const lines = [], tiles = []; for (let z = 50; z > -190; z -= 5) { lines.push([B(.16, .02, 2.2), 0xfff6e4, new THREE.Matrix4().makeTranslation(1, .035, z)], [B(.16, .02, 2.2), 0xfff6e4, new THREE.Matrix4().makeTranslation(6.8, .035, z)]); for (const q of [0, 2.5]) tiles.push([B(3.4, .01, .035), 0xb9aea6, new THREE.Matrix4().makeTranslation(-5.6, .166, z + q)]); }
  for (const x of [3.8, 4.05]) lines.push([B(.09, .02, 250), 0xffc845, new THREE.Matrix4().makeTranslation(x, .035, -70)]); tiles.push([B(.035, .01, 250), 0xb9aea6, new THREE.Matrix4().makeTranslation(-5.6, .166, -70)], [B(.05, .16, 250), 0x2a2530, new THREE.Matrix4().makeTranslation(-3.9, .085, -70)], [B(.05, .16, 250), 0x2a2530, new THREE.Matrix4().makeTranslation(9.7, .085, -70)]);
  S.add(new THREE.Mesh(merge([...lines, ...tiles]), paint(0xffffff, { vertexColors: true })));
  const W = [0xf4dfa0, 0xe9b7c8, 0xbcd8e6, 0xf3c29b, 0xcfe0b0, 0xf6ecd8], RF = [0xb4472f, 0x7b4660, 0x45597c, 0xc75f35], D = [0x2f8f83, 0xf0b52e, 0x3b5fa8, 0xd64550];
  for (let i = 0; i < 17; i++) { const z = 8 - i * 9.2; const a = house(i ? pick(W) : 0xf4dfa0, i ? pick(RF) : 0xb4472f, i ? pick(D) : 0x2f8f83); S.add(at(a, -13.2, 0, z)); const b = house(pick(W), pick(RF), pick(D)); b.rotation.y = Math.PI; S.add(at(b, 19.4, 0, z));
    for (const [x, zz] of [[-7.9, z - 4.6], [13.8, z - 3], [13.8, z + 3]]) { const h = M(hedgeG, paint(0x35893f, { rough: .32, scale: 1.3 })); S.add(at(h, x, .52, zz)); }
    if (i % 2) { const t = tree(); t.rotation.y = i; S.add(at(t, -9.2, 0, z - 4)); } const t = tree(); t.rotation.y = i * 2; S.add(at(t, 15.4, 0, z + 4.4));
    if (i % 2 === 0) for (const [x, s] of [[-4.25, 1], [10.1, -1]]) { const p = M(new THREE.CylinderGeometry(.06, .09, 5.6, 8), 0x2f2c38); S.add(at(p, x, 2.8, z - 5.4), at(M(B(1.5, .1, .12), 0x2f2c38), x + s * .7, 5.6, z - 5.4), at(M(B(.6, .12, .24), 0xffe7a0, .004), x + s * 1.3, 5.52, z - 5.4)); } }
  // far skyline
  for (let i = 0; i < 26; i++) { const h = 14 + R() * 34; S.add(at(M(B(9, h, 9), pick([0xd9b9a8, 0xb9a9c4, 0xc9c2cc])), (i - 13) * 11, h / 2, -176 - R() * 25)); }
  S.cars = [0xd8432f, 0x3f78c4, 0xf2f0ea, 0xf0b52e, 0x7a4fa3, 0x3b3946].map((c, i) => { const k = car(c); S.add(at(k, i % 2 ? 7.9 : 2.2, .02, 2 - i * 9)); k.rotation.y = i % 2 ? Math.PI : (i === 2 ? .6 : 0); return k; });
  S.smoke = [[2.2, -16, 1], [16, -48, 0], [-13, -70, 0], [7.9, -43, 1]].map(([x, z, f]) => { const s = smoke(f); S.add(at(s, x, 1, z)); return s; });
  S.ufos = [[5, 13, -38, 1], [-18, 24, -85, 1.3], [26, 30, -110, 1.6]].map(([x, y, z, s]) => { const u = ufo(); u.scale.setScalar(s); S.add(at(u, x, y, z)); return u; });
  return S;
}

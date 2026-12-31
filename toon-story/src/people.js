// Chibi people: head = 1/3 of the height, tube limbs, a painted FACE that does all the acting.
import * as THREE from 'three';
import { M, paint, merge, tex } from './toon.js';
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14), sph = (r, a = 24, b = 18) => new THREE.SphereGeometry(r, a, b);
const mx = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(sx, sy, sz));

/** f: {lid 0 open..1 shut, look:[x,y], brow (raise), angry, smile -1..1, open (mouth), pupil} */
function drawFace(g, f, L) {
  const S = 512; g.clearRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round'; const ink = '#17131c';
  for (const s of [-1, 1]) {
    const x = 256 + s * 98, y = 232, r = 80;
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); g.clip();
    const px = x + f.look[0] * 34, py = y + f.look[1] * 30 + f.lid * 14, pr = 27 * (f.pupil ?? 1);
    g.fillStyle = ink; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + pr * .3, py - pr * .35, pr * .3, 0, 7); g.fill();
    if (f.lid > .02) { const ly = y - r + f.lid * r * 2; g.fillStyle = L.lid; g.fillRect(x - r, y - r - 4, r * 2, ly - y + r + 4); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x - r, ly); g.lineTo(x + r, ly); g.stroke(); }
    g.restore(); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    g.lineWidth = 19; const by = 122 - f.brow * 26 - (s > 0 ? (f.cock || 0) * 20 : 0); g.beginPath(); g.moveTo(x - s * 48, by + (f.angry || 0) * 26); g.quadraticCurveTo(x, by - 14, x + s * 46, by); g.stroke();
    g.fillStyle = 'rgba(232,90,70,.28)'; g.beginPath(); g.ellipse(x + s * 34, 346, 34, 17, 0, 0, 7); g.fill();
  }
  g.strokeStyle = ink; g.lineWidth = 9; g.fillStyle = L.nose; g.beginPath(); g.ellipse(256, 316, 28, 21, 0, 0, 7); g.fill(); g.stroke();
  if (f.open > .05) { g.fillStyle = '#5d1b22'; g.beginPath(); g.ellipse(256, 420, 30 + 12 * f.open, 34 * f.open, 0, 0, 7); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(206, 408 - f.smile * 6); g.quadraticCurveTo(256, 408 + f.smile * 34, 312, 400 - f.smile * 12); g.stroke(); }
  if (L.tache) { g.fillStyle = L.tache; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 344); g.quadraticCurveTo(256 + s * 60, 332, 256 + s * 96, 382); g.quadraticCurveTo(256 + s * 46, 388, 256, 368); g.fill(); } }
}

export class Guy {
  constructor(L) {
    this.L = L; const g = this.root = new THREE.Group(), hip = this.hip = new THREE.Group(); g.add(hip); hip.position.y = .62;
    const torso = M(new THREE.LatheGeometry([[0, 0], [.2, 0], [.255, .08], [.25, .24], [.2, .42], [.12, .52], [0, .54]].map(p => new THREE.Vector2(...p)), 24), L.top); torso.position.y = -.06; hip.add(torso);
    const belt = M(new THREE.TorusGeometry(.235, .03, 8, 24), L.pants); belt.rotation.x = Math.PI / 2; hip.add(belt);
    const badge = M(new THREE.CircleGeometry(.065, 20), L.accent, 0); badge.position.set(-.1, .24, .247); badge.rotation.x = -.12; hip.add(badge);
    const bag = M(new THREE.BoxGeometry(.4, .4, .2), L.accent); bag.position.set(0, .2, -.32); hip.add(bag);
    this.arm = {}; this.leg = {};
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * .2, .37, 0); hip.add(sh);
      const up = M(cap(.082, .16), L.top); up.position.y = -.12; sh.add(up); const el = new THREE.Group(); el.position.y = -.25; sh.add(el);
      const lo = M(cap(.072, .14), L.skin); lo.position.y = -.09; el.add(lo); const hand = M(sph(.088), L.skin); hand.position.y = -.24; el.add(hand);
      const th = M(sph(.036), L.skin); th.position.set(-s * .06, -.22, .055); el.add(th); this.arm[s] = { sh, el };
      const h = new THREE.Group(); h.position.set(s * .115, 0, 0); hip.add(h); const t = M(cap(.108, .16), L.pants); t.position.y = -.13; h.add(t);
      const kn = new THREE.Group(); kn.position.y = -.28; h.add(kn); const c = M(cap(.095, .13), L.pants); c.position.y = -.1; kn.add(c);
      const shoe = M(sph(.12), L.shoes); shoe.scale.set(.9, .62, 1.35); shoe.position.set(0, -.27, .05); kn.add(shoe); this.leg[s] = { h, kn };
    }
    const head = this.head = new THREE.Group(); head.position.y = .47; hip.add(head); const R = .4, c = new THREE.Group(); c.position.y = .33; head.add(c);
    const sk = M(sph(R, 40, 30), L.skin); sk.scale.set(1, .96, .94); c.add(sk);
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; this.fg = cv.getContext('2d'); this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 32, 32, Math.PI / 2 - .98, 1.96, .72, 1.75), paint(0xffffff, { map: this.tex, transparent: true, rough: .03, fill: .16 })); face.scale.copy(sk.scale); face.receiveShadow = sk.receiveShadow = false; c.add(face);
    for (const s of [-1, 1]) { const e = M(sph(.085), L.skin); e.scale.set(.6, 1, .8); e.position.set(s * .395, -.02, -.02); c.add(e); }
    // hair at the back + the cap
    const hair = M(sph(R * 1.07, 26, 18), L.hair); hair.scale.set(1, .9, .93); hair.position.set(0, .03, -.075); c.add(hair);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (i / 6), q = M(new THREE.ConeGeometry(.1, .2, 8), L.hair); q.position.set(Math.cos(a) * .35, -.2, -Math.sin(a) * .29 - .07); q.rotation.set(Math.PI, 0, 0); c.add(q); }
    const dome = M(new THREE.SphereGeometry(R * 1.13, 32, 14, 0, Math.PI * 2, 0, 1.18), L.cap); dome.position.y = .03; dome.rotation.x = -.12; c.add(dome);
    const brim = M(new THREE.CylinderGeometry(.27, .29, .035, 28), L.cap); brim.scale.z = .85; brim.position.set(0, .235, .37); brim.rotation.x = .1; c.add(brim);
    const btn = M(sph(.04), L.accent); btn.position.set(0, .485, -.05); c.add(btn);
    // the pizza
    const box = this.box = new THREE.Group(), bx = M(new THREE.BoxGeometry(.62, .1, .62), 0xf1dfb8); box.add(bx);
    const lab = M(new THREE.PlaneGeometry(.5, .5), paint(0xffffff, { transparent: true, map: tex(256, 256, q => { q.fillStyle = '#d8402f'; q.beginPath(); q.arc(128, 128, 112, 0, 7); q.fill(); q.fillStyle = '#ffcf4a'; q.beginPath(); q.arc(128, 128, 94, 0, 7); q.fill(); q.fillStyle = '#17131c'; q.font = '74px Anton'; q.textAlign = 'center'; q.fillText('PIZZA', 128, 156); }) }), 0, false); lab.rotation.x = -Math.PI / 2; lab.position.y = .052; box.add(lab); this.lab = lab; hip.add(box); box.position.set(0, .16, .52);
    this.face({}); this.pose({});
  }
  face(f) { drawFace(this.fg, { lid: .52, look: [0, .1], brow: 0, smile: .7, open: 0, cock: 0, ...f }, this.L); this.tex.needsUpdate = true; }
  /** gait: 'walk'|'run'|'stand'; ph = phase in radians */
  pose({ gait = 'stand', ph = 0, carry = true, headY = 0, headX = 0, headZ = 0, lean = 0 }) {
    const a = gait === 'run' ? .95 : gait === 'walk' ? .5 : 0, s = Math.sin(ph);
    this.hip.position.y = .62 + Math.abs(Math.cos(ph)) * (gait === 'run' ? .1 : .035) * (a ? 1 : 0); this.hip.rotation.set(lean, s * a * .14, 0);
    for (const k of [-1, 1]) { const q = Math.sin(ph + (k > 0 ? 0 : Math.PI)), c = Math.cos(ph + (k > 0 ? 0 : Math.PI));
      this.leg[k].h.rotation.x = -q * a; this.leg[k].kn.rotation.x = Math.max(0, -c) * a * 1.5 + .04;
      if (carry) { this.arm[k].sh.rotation.set(-.55, 0, k * .22); this.arm[k].el.rotation.set(-1.0, 0, -k * .25); } else { this.arm[k].sh.rotation.set(q * a * 1.1, 0, k * .16); this.arm[k].el.rotation.set(-.25 - a, 0, 0); } }
    this.head.rotation.set(headX - lean * .7, headY, headZ + s * a * .06);
  }
}

/** one-eyed alien, two running poses so a crowd of thousands flickers between steps */
export function alienGeo(skin, suit, step, far) {
  const S = far ? sph(1, 7, 5) : sph(1, 14, 10), k = step ? 1 : -1, CY = new THREE.CapsuleGeometry(1, 2, far ? 1 : 3, far ? 4 : 8), P = [
    [S, skin, mx(0, 1.2, 0, .42, .36, .38)], [S, 0xfffdf0, mx(0, 1.22, .24, .21, .21, .17)], [S, 0x17131c, mx(0, 1.21, .39, .075, .085, .04)], [S, 0x5d1b22, mx(0, .97, .3, .11, .05, .06)],
    [S, suit, mx(0, .66, 0, .25, .32, .2)], [CY, skin, mx(-.13, 1.62, 0, .022, .07, .022, 0, .3)], [CY, skin, mx(.13, 1.62, 0, .022, .07, .022, 0, -.3)], [S, 0xffd23e, mx(-.18, 1.77, 0, .065)], [S, 0xffd23e, mx(.18, 1.77, 0, .065)]];
  for (const s of [-1, 1]) { P.push([CY, suit, mx(s * .12, .24, s * k * .13, .075, .09, .075, s * k * -.6)], [S, 0x2b2436, mx(s * .12, .07, s * k * .26, .1, .07, .15)]);
    P.push([CY, skin, mx(s * .27, .85 + s * k * .04, .22, .055, .1, .055, 1.45)], [S, skin, mx(s * .27, .87 + s * k * .04, .48, .085)]); }
  return merge(P);
}

// the two humans of "Monster School"
import {T, V, M, S, box, ball, cyl, put, actor, rest, canvas, glow, rng, PI, mx, ss, li, burst} from '/engine/core.js';
import {Person} from '/engine/cast.js'; import * as K from '/kit/kit.js'; import {hero} from '/kit/hero.js';
const N = await K.nodes('cast.glb', {side: 2}), six = ['head', 'torso', 'aL', 'aR', 'lL', 'lR'], LIMB = {aL: [1.5, 3.5, 0], aR: [-1.5, 3.5, 0]};
const paint = (g, c) => { const m = c.isMaterial ? c : M(c); g.traverse(q => { if (q.isMesh) q.material = m }); return g };
const extra = (p, o) => { const {shirt = 0x3f7fd0, shoe = 0x26262e, sleeve = 'short'} = o;
  for (const s of ['aL', 'aR']) if (sleeve) p.add(s, 1.05, sleeve == 'long' ? 1.55 : .95, 1.05, shirt, 0, sleeve == 'long' ? -.24 : .06, 0, .09);
  if (!o.noshoe) for (const s of ['lL', 'lR']) { p.add(s, 1.05, .42, 1.16, shoe, 0, -1.8, .05, .1); p.add(s, 1.09, .12, 1.22, 0xf0f0f0, 0, -1.985, .05, .03) }
  if (o.stripe) for (const y of [.62, .1, -.42]) p.add('torso', 2.03, .22, 1.03, o.stripe, 0, y, 0, .02);
  if (o.belt) p.add('torso', 2.04, .2, 1.04, o.belt, 0, -.9, 0, .03);
  if (o.tie) { p.add('torso', .26, .2, .1, o.tie, 0, .82, .5, .04); p.add('torso', .3, 1.1, .07, o.tie, 0, .2, .51, .04) }
  if (o.vest) for (const s of [-1, 1]) p.add('torso', .72, 1.9, 1.05, o.vest, s * .66, 0, 0, .05);
  if (o.straps) for (const s of [-1, 1]) p.add('torso', .22, 2.0, 1.05, o.straps, s * .58, .02, 0, .03);
  if (o.logo) p.add('torso', .7, .7, .06, o.logo, 0, .15, .5, .2);
  if (o.beard) { const b = box(1.16, .5, .5, o.beard, .2); b.position.set(0, .1, .38); p.p.head.add(b); const m = box(.62, .16, .2, o.beard, .08); m.position.set(0, .34, .62); p.p.head.add(m) }
  if (o.cap) { const c = box(1.36, .42, 1.36, o.cap, .18); c.position.set(0, 1.12, 0); const v = box(1.0, .1, .6, o.cap, .04); v.position.set(0, .98, .72); p.p.head.add(c, v) }
  if (o.straw) { const m = M(0xe6c574), a = cyl(1.15, 1.2, .08, m, 32), b = cyl(.58, .68, .5, m, 28), r = cyl(.69, .7, .14, 0xb8433a, 28); a.position.y = 1.02; b.position.y = 1.28; r.position.y = 1.12; p.p.head.add(a, b, r) }
  return p };
export const guy = async o => { const p = new Person({size: o.size ?? .95, skin: o.skin ?? 0xf3cba6, hair: o.hair, glasses: o.glasses, freckles: o.freckles}), q = Object.fromEntries(six.map(k => [k, N('noob_' + k)])), sk = o.skin ?? 0xf3cba6;
  paint(q.head, sk); paint(q.torso, o.shirt ?? 0x3f7fd0); for (const k of ['aL', 'aR']) paint(q[k], sk).scale.set(.99, 1, .99); for (const k of ['lL', 'lR']) paint(q[k], o.pants ?? 0x34436e); p.body(q, {pivots: LIMB, off: {torso: [0, -1, 0]}, face: {y: .5}}); if (p.hair) p.hair.visible = true; return extra(p, o) };
export const girl = async o => { const p = await K.woman({size: .92, ...o}); if (o.apron) p.add('torso', 1.02, 1.55, .08, o.apron, 0, -.3, .5, .05); for (const s of ['lL', 'lR']) p.add(s, 1.03, .4, 1.14, o.shoe ?? 0xffffff, 0, -1.8, .05, .1); return p };
export const me = await hero({size: 1});
export const mom = await girl({size: 1.06, skin: 0xf3cba6, top: 0xf0708a, leg: 0x3a4a7c, hair: ['long', 0x9a4a24], apron: 0x8ad0c0});
export const puffs = (n, c, op = .8, sd = 5) => { const g = new T.Group(), r = rng(sd), m = M(c, {transparent: true, opacity: op, depthWrite: false, roughness: 1}), L = []; for (let i = 0; i < n; i++) { const b = new T.Mesh(new T.SphereGeometry(1, 12, 9), m.clone()); g.add(b); L.push({b, a: r() * 6.28, r: r(), h: r(), s: .6 + r() * .8}) } g.traverse(o => { o.castShadow = false }); const o = actor(g);
  o.pop = (x, y, z, k, R = 1, up = .5) => { o.visible = k > 0 && k < 1; o.position.set(x, y, z); for (const q of L) { const e = 1 - (1 - k) ** 3; q.b.position.set(Math.cos(q.a) * R * e * (.4 + q.r * .7), (q.h * up + .1) * e, Math.sin(q.a) * R * e * (.4 + q.r * .7)); q.b.scale.setScalar(.001 + q.s * R * .22 * Math.sin(Math.min(1, k * 1.15) * PI * .95 + .05)); q.b.material.opacity = op * (1 - k) } return o }; return o };

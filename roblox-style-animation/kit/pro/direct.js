// The director's box: one import for a whole film.  import {add, A, E, W, film, ...} from '/kit/pro/direct.js'
import {T, V, S, actor, show, light as L0, lerp, mx, ss, li, PI} from '/engine/core.js'; import {at, end, word, use, shot, fx, cam, duration} from '/engine/stage.js'; import {post, grade} from '/kit/pro/post.js'; import {glowAt, motes, comet, pour, wave} from '/kit/pro/fx3.js'; import {bolt} from '/kit/power.js'; import * as LENS from '/kit/pro/lens.js'; import {fly} from '/kit/pro/moves.js';
const {sin, cos, abs, min, max, floor, exp} = Math, H = LENS.H;
// ---- time comes from the voice: A('b1', -.2) start of a line, E('b1') end, W('b1', 3) its 4th word
export const A = at, E = end, W = word, D = duration, Z = ss, cl = v => min(1, max(0, v)), shots = [];
// a shot: from this second on. t film time, u seconds in the shot, d its length, q = 0 .. 1 through the shot
export const add = (t0, f) => shots.push([t0, (t, u, d) => { LENS.begin(); f(t, u, d, min(1, u / d)) }]);
export const film = (o = {}) => ({size: [1920, 1080], post, exposure: 1.02, captionSize: 60, captionLine: 10, captionY: .90, captionColors: {N: '#ffe9c4'}, shots, ...o});
// ---- cameras. from a to b, looking at p (or from p to p2)
export const push = (a, b, p, q, fov = 42, p2 = p) => shot(lerp(a, b, q), lerp(p, p2, q), fov);
const inf = p => { const g = p.g ?? p, v = g.position; return [v.x, v.y, v.z, g.rotation.y, p.H ?? 1.6] };
// round a person: angle a (0 = in front of the face, 1.57 = at its left), r metres, h height of the lens, all of them may be [from, to]
export const around = (p, q, {a = [.5, .2], r = [3.4, 3.0], h = .72, look = .60, fov = 40, dx = 0} = {}) => { const [x, y, z, ry, s] = inf(p), g = v => Array.isArray(v) ? mx(v[0], v[1], q) : v, an = ry + g(a), R = g(r) * s / 1.8; shot([x + sin(an) * R, y + s * g(h), z + cos(an) * R], [x + dx * cos(ry), y + s * g(look), z - dx * sin(ry)], g(fov)) };
export const close = (p, q, o = {}) => around(p, q, {a: [.42, .28], r: [1.75, 1.40], h: .86, look: .84, fov: 34, ...o});       // the face
export const hero = (p, q, o = {}) => around(p, q, {a: [.55, .35], r: [2.7, 2.2], h: .14, look: .62, fov: 46, ...o});          // from below: strong, dangerous
export const small = (p, q, o = {}) => around(p, q, {a: [.3, .3], r: [3.6, 4.4], h: 1.75, look: .45, fov: 42, ...o});           // from above, moving off: alone
export const behind = (p, q, o = {}) => around(p, q, {a: [PI + .35, PI + .25], r: [3.0, 2.7], h: 1.0, look: .85, fov: 46, ...o});
export const beside = (p, q, o = {}) => around(p, q, {a: [1.25, .95], r: [3.6, 3.4], h: .42, look: .55, fov: 44, ...o});        // runs along
// ---- points of a body in the world
const pt = (p, b, v) => { p.g.updateMatrixWorld(true); return p.b[b].localToWorld(V(...v)) };
export const handAt = (p, s = 'R') => pt(p, 'ha' + s, [0, -.32, .10]), footAt = (p, s = 'R') => pt(p, 'fo' + s, [0, -.10, .55]), headAt = p => pt(p, 'head', [0, .62, 0]), eyeAt = (p, s = 1) => pt(p, 'head', [s * .235, .52, .60]);
export const hold = (o, p, s = 'R', {y = 0, ry = 0, rx = 0, rz = 0, k} = {}) => { const v = handAt(p, s); show(o, v.x, v.y + y, v.z, p.g.rotation.y + ry, k); o.rotation.x = rx; o.rotation.z = rz; return v };
// ---- feelings and powers you can see
export const tears = (p, t, k = 1) => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const w = (t * .8 + i * .5 + (s > 0 ? .25 : 0)) % 1; glowAt(pt(p, 'head', [s * .26, .40 - .40 * w, .60]), .05, .9 * k * (1 - w * .5), 0xbfe4ff) } };
export const eyes = (p, k = 1, c = 0x4a9aff) => { if (k > .01) for (const s of [-1, 1]) glowAt(eyeAt(p, s), .12 + .05 * k, .75 * k, c) };
export const aura = (p, t, k = 1, c1 = 0x4a9aff, c2 = c1) => { if (k <= .01) return; const g = p.g.position, h = p.H ?? 1.8; for (let i = 0; i < 22; i++) { const s = (t * (.9 + .5 * H(i)) + H(i * 3)) % 1, a = H(i * 7) * 6.283, r = (.42 - .22 * s) * (1 + .3 * H(i * 9)); glowAt(V(g.x + sin(a) * r, g.y + .1 + s * h * 1.25, g.z + cos(a) * r), (.55 - .38 * s) * (1 + .4 * H(i * 5)), .34 * k * sin(PI * min(1, s * 1.15 + .05)), i % 3 ? c1 : c2) } glowAt(V(g.x, g.y + .9, g.z), 2.6, .22 * k, c1); L0(3, g.x, g.y + 1, g.z + .1, 2.4 * k, c1) };
export const trail = (f, q, c = 0x9ad0ff, n = 14, dq = .02, s = .30) => { for (let i = 1; i <= n; i++) { const w = q - i * dq; if (w <= 0) break; glowAt(V(...f(w)), s * (1 - i / (n + 2)), .55 * (1 - i / n), c) } };
// a blow: ring over the ground, flying earth, lightning. w = seconds since it, p = [x, y, z], kind ice red green
const COL = {ice: [0x4a9aff, 0x8ac8ff, 0x4a9aff], red: [0xff4030, 0xffb030, 0xff4030], green: [0x40e080, 0xa0ffc0]}, BL = {}, N = 60; let clods = null; const O = new T.Object3D(), C0 = new T.Color();
const tame = (b, k) => { const n = b.children.length; b.children[n - 2].scale.setScalar(1.6 * k); b.children[n - 1].scale.setScalar(.8 * k) };
export const earth = (w, x, z, dir = 0, a = 1, cols = ['#3f7a26', '#4a3420', '#58962e', '#5c4228']) => { if (!clods) { clods = actor(new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({roughness: 1, flatShading: true}), N)); clods.frustumCulled = false; clods.castShadow = true; for (let i = 0; i < N; i++) clods.setColorAt(i, C0.set(cols[i % cols.length]).multiplyScalar(.8 + .5 * H(i))) } if (w < 0 || w > 1.1) return; clods.visible = true; for (let i = 0; i < N; i++) { const an = dir + (H(i * 3.1) - .5) * 3.6, sp = (1 + 3.6 * H(i * 5.3)) * a, vy = (1.6 + 3.4 * H(i * 7.7)) * a, y = max(.012, .03 + vy * w - 4.9 * w * w), k = (.012 + .03 * H(i * 9.1) ** 2) * (1 - ss(w, .7, 1.1)); O.position.set(x + cos(an) * sp * w, y, z + sin(an) * sp * w); O.rotation.set(i + w * 9, i * 2 + w * 7, i); O.scale.set(k * 1.5, k * .8, k); O.updateMatrix(); clods.setMatrixAt(i, O.matrix) } clods.instanceMatrix.needsUpdate = true };
export const blast = (t, w, [x, y, z], kind = 'ice', {dir = 0, ground = 1, sparks = 1} = {}) => { const B = BL[kind] ??= COL[kind].map(c => bolt(c, 14, .012)); if (w < 0 || w > 1.1) return; const c = {ice: 0xbfe0ff, red: 0xffc890, green: 0xb0ffd0}[kind]; if (ground) { wave(x, .035, z, .3 + 4.2 * (1 - exp(-w * 6)), 1.1 * (1 - ss(w, .15, .6)), c); earth(w, x, z, dir) } if (sparks && w < .34) B.forEach((b, i) => { const a = i * 2.2 + floor(w * 24) * 1.9, r = 1.1 + .9 * H(i + floor(w * 24)); b.zap(t + i, V(x, y + .05, z), V(x + cos(a) * r, y + .25 + 1.3 * H(i * 3 + floor(w * 24)), z + sin(a) * r), .20, 1); tame(b, w < .13 ? .1 : .5) }); if (w > .13) glowAt(V(x, y + .1, z), 2.4 * (1 - w), .8 * (1 - ss(w, .1, .5)), c) };
export const warm = {}; for (const k of Object.keys(COL)) warm[k] = () => { BL[k] ??= COL[k].map(c => bolt(c, 14, .012)) };        // call warm.ice() at the top if blast is used
export const lamp = (i, x, y, z, k, c = 0xffe4c4) => L0(i, x, y, z, k * 1.7, c);
export const {zoomBlur, slideBlur, speed, rush, impact, tint, vign, score, slam, roll, shakeAt, path} = LENS;
export {T, V, S, show, actor, lerp, mx, ss, li, PI, use, shot, fx, cam, grade, glowAt, motes, comet, pour, wave, fly, H};

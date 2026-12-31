// Ready camera moves; each follows the person, pushes slowly and frames for 16:9 and 9:16. p = a Person, an actor, or [x, z, height, r]
import {shot, cam} from '/engine/stage.js';
import {mx, V} from '/engine/core.js';
const info = p => { if (Array.isArray(p)) return {x: p[0], z: p[1], y: 0, h: p[2] ?? 1.45, r: p[3] ?? 0}; const g = p.g ?? p, q = g.position; return {x: q.x, y: q.y, z: q.z, r: g.rotation.y, h: p.H ?? (p.k ? 1.44 * p.k : p.userData?.h ?? 1.6)} };
const go = (i, a, dist, h, th, fov) => shot([i.x + dist * Math.sin(i.r + a), i.y + h, i.z + dist * Math.cos(i.r + a)], [i.x, i.y + th, i.z], fov);
const k01 = (u, d) => Math.min(1, u / d);
export const face = (p, u, d, side = .35) => { const i = info(p); go(i, side, mx(1.75, 1.45, k01(u, d)) * i.h / 1.4, i.h * .9, i.h * .82, 38) };          // head and shoulders
export const body = (p, u, d, side = .3) => { const i = info(p); go(i, side, mx(3.5, 3.1, k01(u, d)) * i.h / 1.4, i.h * .85, i.h * .56, 42) };          // whole person
export const wide = (p, u, d, side = .25, dist = 8) => { const i = info(p); go(i, side, mx(dist, dist * .85, k01(u, d)), 2.6, 1.3, 50) };                      // person in the place
export const low = (p, u, d, side = .4) => { const i = info(p); go(i, side, mx(2.8, 2.4, k01(u, d)) * i.h / 1.4, .25, i.h * .75, 46) };                    // hero or monster from below
export const back = (p, u, d) => { const i = info(p); go(i, Math.PI + .25, mx(3.6, 3.0, k01(u, d)) * i.h / 1.4, i.h * 1.15, i.h * .85, 50) };               // from behind, sees what they see
export const two = (a, b, u, d, dist = 0) => { const i = info(a), j = info(b), k = k01(u, d); dist ||= cam.aspect > 1 ? Math.max(3.0, (Math.abs(i.x - j.x) + 2.2) / 1.35) : Math.max(3.4, (Math.abs(i.x - j.x) + 1.75) / .432); shot([(i.x + j.x) / 2 + mx(-.5, .3, k), 1.3, Math.max(i.z, j.z) + mx(dist, dist * .88, k)], [(i.x + j.x) / 2, Math.max(i.h, j.h) * .62, (i.z + j.z) / 2], 42) };
export const over = (a, b, u, d) => { const i = info(a), j = info(b), n = V(i.x - j.x, 0, i.z - j.z), l = n.length() || 1; n.divideScalar(l); const w = cam.aspect > 1 ? 1.15 : .75, s = n.z * .2 + n.x > 0 ? 1 : -1; shot([i.x + n.x * 1.35 - s * n.z * w, i.h * 1.12, i.z + n.z * 1.35 + s * n.x * w], [mx(j.x, i.x, .12), j.h * .78, mx(j.z, i.z, .12)], mx(42, 38, k01(u, d))) };   // over a's shoulder at b
export const side = (p, u, d, dist = 4) => { const i = info(p); go(i, 1.0, dist, 1.2, i.h * .55, 44) };                                                  // runs along with a walker
export const orbit = (p, u, d, from = -.6, to = .6, dist = 3.4) => { const i = info(p), k = k01(u, d); go(i, mx(from, to, k), dist * i.h / 1.4, i.h * .9, i.h * .6, 42) };

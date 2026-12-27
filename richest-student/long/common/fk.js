// what every scene of the long film shares
import {T, V, M, S, DAY, LAMPS, box, ball, cyl, put, show, actor, burst, glow, canvas, light, time, lerp, mx, ss, li, PI, rng, rest} from '/engine/core.js';
import {at as A, end as E, word as W, use, shot, fx, kick, duration as D, cam} from '/engine/stage.js';
import * as C from '/people.js'; import {sign, prop} from '/base.js';
export {T, V, M, S, DAY, LAMPS, box, ball, cyl, put, show, actor, burst, glow, canvas, light, time, lerp, mx, ss, li, PI, rng, rest, A, E, W, use, shot, fx, kick, D, cam, C, sign, prop};
export const {sin, cos, abs, min, max, floor, exp} = Math, sh = [], add = (t, f) => sh.push([t, (t0, u, d) => f(t0, u, d, u / d)]), Q = (u, a, b) => ss(u, a, b);
export const boss = () => C.me.wear('boss', {hat: 0, scarf: 0}), poor = () => C.me.wear('poor'), home = () => C.me.wear('poor', {hat: 0, scarf: 0});
export const me = C.me;
// camera helpers: push(a, b, target, q, fov)
export const push = (a, b, t0, q, fov = 38, t1 = t0) => shot(lerp(a, b, q), lerp(t0, t1, q), fov);
export const film = o => ({size: [1920, 1080], captionSize: 60, captionY: .89, captionColors: {N: '#ffd23a', H: '#ffd23a', R: '#ff7a5a', G: '#7fe0ff', O: '#9fc8ff', D: '#8ae86a', E: '#ff9ad2', K: '#c8a0ff', P: '#ffb060', F: '#ff8a8a', V: '#c8d4e0', C: '#fff0c0'}, shots: sh, ...o});
export const day = (time_ = 'morning', sh_ = 13, sun = [8, 14, 12]) => { time(time_); fx.shadow = sh_; fx.sun = sun; fx.vignette = .15; fx.handheld = .6 };
export const room = (h = 1, a = [0, 3.0, 1.5, 6], b = [-2, 2.6, 3, 4]) => { time('room'); fx.vignette = .2; fx.handheld = .6; light(0, a[0], a[1], a[2], a[3] * h, 0xfff0dc); light(1, b[0], b[1], b[2], b[3] * h, 0xffe6cc) };
export const evening = (h = 1, a = [0, 3.0, 1.5, 9], b = [-2, 2.6, 3, 5]) => { time('eve'); fx.vignette = .32; fx.handheld = .6; light(0, a[0], a[1], a[2], a[3] * h, 0xffd8a0); light(1, b[0], b[1], b[2], b[3] * h, 0xffc890) };
// sitting on a chair seat s metres high
export const sit = (p, x, z, r, s = .45, y = 0) => p.at(x, z, r, y).sit(s);

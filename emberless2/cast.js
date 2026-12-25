import {T, V, put, show, actor, rest, burst, time, lerp, mx, ss, li, PI, rng} from '/engine/core.js';
import {at as B, end as E, word as W, place, use, shot, cam, fx, kick, duration} from '/engine/stage.js';
import * as A from '/anime.js';
import * as L from '/sets.js';
const P = A.POSE, G = () => new T.Group();
// ---- people
const YH = {hair: 0x4a2a4e, hi: 0xc98ac0, style: 'long', bare: 1, face: {fem: 1, iris: '#d0567a', iris2: '#ffd0c0', hb: '#3a2040'}}, YC = {fem: 1, coat: 0xd9cfe2, trim: 0xe0913a, leg: 0x3a3350, boot: 0x6a3a40, collar: 0xe0913a};
const ren = new A.Anime({scarf: 0xe03a3f, seed: 11, face: {scar: 1}}), yui = new A.Anime({...YH, ...YC, size: .95, seed: 5}), kidO = {size: .74, headK: 1.24, coat: 0x34508c, trim: 0xf1ecf6, leg: 0x2a3050, boot: 0x40322e, tails: 0, bare: 1, seed: 11, face: {}}, kid = new A.Anime(kidO), kidS = new A.Anime({...kidO, scarf: 0xe03a3f}), yuiK = new A.Anime({...YH, fem: 1, size: .86, headK: 1.12, coat: 0xe6e0f0, trim: 0x34508c, leg: 0x2a3050, boot: 0x40322e, collar: 0x34508c, tails: .34, seed: 6});
const bul = [new A.Anime({...kidO, size: .82, hair: 0x6a3a24, hi: 0xc08050, seed: 21, face: {iris: '#7a5a30', hb: '#4a2a1a'}}), new A.Anime({...kidO, size: .78, hair: 0xe0b04a, hi: 0xfff0b0, seed: 33, face: {iris: '#4a8a5a', hb: '#8a6a2a'}})], folk = [new A.Anime({hair: 0x2a3a5a, hi: 0x6a8ac0, coat: 0x5a4a6a, seed: 41, face: {iris: '#6a5a40'}}), new A.Anime({...YH, hair: 0xb0502a, hi: 0xffb070, fem: 1, size: .93, coat: 0x6a3a50, seed: 45}), new A.Anime({hair: 0x3a2a2a, hi: 0x8a6a50, coat: 0x3a5a58, seed: 52, size: 1.03, face: {iris: '#5a7a4a'}})];
const beast = new A.Beast(), b2 = new A.Beast(), b3 = new A.Beast(), sw = A.sword(), sf = A.sword(); ren.j.hR.add(sw); sw.position.set(0, -.06, .02); sw.rotation.set(PI / 2, 0, 0); rest(() => { sw.visible = false; sw.fire(0) }); actor(sf);
const arm = (k = 0) => { sw.visible = true; return sw.fire(k) };
// ---- places and effects
const N = place(), wd = A.world(), rfN = A.roof(); N.add(wd, rfN); const Dy = place(), dd = A.world('day'); Dy.add(dd, A.roof(1)); const K = place();
rest(() => { wd.visible = rfN.visible = true; wd.crackM.scale.setScalar(1); wd.crack(.9) });
const gold = burst(150, 0xffb040, .16, true), goldS = burst(60, 0xffd070, .09, true), blue = burst(260, 0x5fd0ff, .20, true), blueS = burst(90, 0xc8f4ff, .10, true), dust = burst(70, 0x9a8fc0, .5), dark = burst(90, 0x140a24, .6);
const rg = [0xffffff, 0x7fe0ff].map(c => actor(A.ring(c))), ringAt = (o, u, x, z, R = 5, y = .03) => { if (u <= 0 || u > .7) return; const k = 1 - (1 - u / .7) ** 3; show(o, x, y, z); o.rotation.x = -PI / 2; o.scale.setScalar(.2 + R * k); o.material.opacity = 1 - u / .7 };
const aura = [0, 1, 2].map(i => actor(A.flame([2.0, 1.7, 1.5][i], [3.4, 2.5, 2.7][i], 'blue', {aura: 1, seed: i * 3.1}))), auraG = [0, 1].map(i => actor(A.flame([2.0, 1.5][i], [3.0, 2.4][i], 'gold', {aura: 1, seed: 7 + i * 3}))), palm = actor(A.flame(.34, .55, 'gold', {seed: 2})), big = actor(A.flame(1.5, 2.2, 'gold', {seed: 4}));
const motes = [...Array(16)].map((_, i) => actor(A.flame(.24, .36, 'gold', {seed: i}))), burn = [...Array(12)].map((_, i) => actor(A.flame(1.5, 2.6, 'blue', {seed: i * 1.7}))), slash = actor(A.slash()), slash2 = actor(A.slash(0xffffff, 0xff3048));
const fall = [...Array(14)].map((_, i) => { const o = actor(A.mesh(A.strand(V(0, 0, 0), V(.2, 5, 0), V(.6, 14, 0), .9, {sway: .4, th: 1}), A.cel(0x0d0818, {shade: 0x05030c}))); return o }), fr = rng(77), fq = fall.map(() => [fr(), fr(), fr()]);
const eye = actor(new T.Mesh(new T.PlaneGeometry(90, 45), new T.MeshBasicMaterial({map: A.eyeT, transparent: true, depthWrite: false, fog: false, toneMapped: false})));
const flame = (o, x, y, z, k = 1, s = 1) => { show(o, x, y, z, 0, 1); o.scale.setScalar(s); o.k(k); return o }, glowUp = (p, k = 1) => { p.ember.visible = k > .02; p.ember.k(k); return p.ember };
const env = (pl, t, m, o) => { use(pl); time('night'); A.tick(t, m, o); fx.bloom = pl === Dy ? .06 : .16; fx.vignette = pl === Dy ? .15 : .42; fx.handheld = .4 }, night = (t, m = 'night', o) => env(N, t, m, o), day = (t, o) => env(Dy, t, 'day', o), void_ = (t, m = 'dark', a = 0x1a1238, b = 0x05030e, o) => { env(K, t, m, o); A.bg({fill: 1, a, b}) };
const tw = t => Math.floor(t * 15) / 15, breath = (p, t) => p.add('chest', .02 * Math.sin(t * 2.2)).add('sL', 0, 0, .02 * Math.sin(t * 2.2)), wind = (x, y = 0, z = 0) => A.U.W.value.set(x, y, z), cut = (o, f = 4) => { fx.white = Math.max(fx.white, o < f / 30 ? .9 * (1 - o * 30 / f) : 0) };
const BT = 1.12, F = E('d7'), foe = (t, x = 0, z = -3.4, r = 0, y = 0) => { beast.at(x, z, r, y); beast.g.scale.setScalar(BT); beast.h.rotation.set(.05 * Math.sin(t * 1.7), .08 * Math.sin(t * .9), 0); return beast }, talk = t => .25 + .45 * Math.abs(Math.sin(t * 9)) * (Math.sin(t * 3.1) > -.6);


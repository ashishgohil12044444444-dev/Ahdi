// The demo: 4 lines, 6 shots, 2 places. Replace everything with your own story.
import {T, M, S, box, ground, light, put, show, burst, lerp, mx, ss, li, time, PI} from '/engine/core.js';
import {Person, cloth} from '/engine/cast.js';
import {house, pine, tree, lampPost, fence, road, room, table, chair, pendant, bowl, shadowMan} from '/engine/props.js';
import {at, end, place, use, shot, fx, kick} from '/engine/stage.js';

// ---- people
const kid = new Person({size: .84, top: cloth.puffer('#f0a21c', '#ffd169'), zip: 0xe08f10, cuff: 0xfff2dc, leg: cloth.denim('#34528c'), hair: ['spiky', 0x6b3f22]});
const mom = new Person({size: .97, top: cloth.knit('#2f9c8f', '#f4f1e2'), leg: cloth.denim('#3c4f7c'), boots: 0x8a5a44, hair: ['long', 0xa8431e]});
const it = shadowMan();

// ---- places: one group each, only the one a shot use()s is drawn
const street = place(); street.add(ground('grass'), road(12, 5));
const home = put(street, house({wall: 0xe8c06a}), 0, 0, 0);
put(street, house({wall: 0x86a9c9, roof: 0x3e4a6e}), -11, 0, -.5); put(street, house({wall: 0xe79a8c}), 11, 0, .5); put(street, lampPost(), 3.4, 0, 8.8); put(street, lampPost(), -7, 0, 8.8);
street.add(fence([-5, 7.6], [-1, 7.6]), fence([1, 7.6], [5, 7.6])); for (const [x, z, s] of [[-6.2, -5, 1.2], [6, -6, 1.4], [0, -8, 1.3], [-15, -7, 1.5], [15, -6, 1.3]]) put(street, pine(s), x, 0, z); put(street, tree(1), 6.2, 0, 4.5);
const kitchen = place(), K = room({wall: '#a8915a', wall2: '#b49d66', opening: 'door'}); kitchen.add(K); put(kitchen, table(), 2.0, 0, -.6); put(kitchen, bowl(), 1.7, .78, -.4); put(kitchen, chair(), 2.0, 0, -1.4); put(kitchen, pendant(), 2.0, 0, -.6);

export default {
  time: 'night', weather: '',                                   // defaults for every shot
  captionColors: {N: '#ffd23a', M: '#ff5a4a'},
  shots: [
    // [start, (t = time in the video, u = seconds since the shot began, d = its length) => {...}]
    [0, (t, u, d) => { use(street); shot(lerp([-7, 2.6, 15], [-4.6, 2.1, 13.4], u / d), [.6, 1.5, 0], 48) }],
    [at('a1', 1.5), (t, u, d) => { use(kitchen); time('inside'); light(0, 2, 2.0, -.6, 6, 0xffb060); light(1, -1.5, 1.8, 1.8, 2, 0xffc890); kid.at(-.35, -.9, PI - .5).face('worry').look(.3 - .5 * ss(u, .6, 1.2)); shot(lerp([-1.9, 1.5, 1.9], [-1.5, 1.4, 1.4], u / d), [-.15, 1.0, -2.2], 50) }],
    [at('a2', -.1), (t, u, d) => { use(kitchen); time('inside'); light(0, 0, 2, -3.8, 7, 0x7fb0ff); light(1, 1, 1.6, .2, 2.4, 0xffb060); it.at(0, -4.0, 0, .62); it.eyes(ss(u, 1.2, 1.9)); const k = t - end('a2', .15); fx.shake = kick(k % .22, .012) * (k > 0 && k < .66); shot(lerp([.1, 1.35, .2], [0, 1.3, -.9], ss(u, 0, d)), [0, 1.25, -3.2], 42) }],
    [at('b1', -.2), (t, u, d) => { use(kitchen); time('inside'); light(0, -.2, 1.5, -2.4, 3.4, 0x9fc4ff); light(1, .8, 1.4, .4, 2.2, 0xffb060); kid.at(.1, -1.9, .15).face(u < 1.1 ? 'smile' : 'worry').arms(.1, .1, .05).look(-.5 + .3 * Math.sin(u * 1.5)); shot(lerp([.35, 1.15, .1], [.3, 1.1, -.3], u / d), [.1, 1.02, -1.9], 40) }],
    [at('b2', -.15), (t, u, d) => { use(kitchen); time('inside'); const k = ss(u, .5, 1.6); light(0, 1.6, 1.9, -.4, 3 + 3 * k, 0xffb060); light(1, -.8, 1.3, .6, 2, 0x9fc4ff); mom.at(.62, -1.75, -.25).face('calm').look(0, 0, .28 * ss(u, 1.6, 2.6)); kid.at(-.1, -.7, .1).face(u < 1.5 ? 'worry' : 'fear').look(.75 * ss(u, 1.7, 2.1)); shot(lerp([-.3, 1.2, 1.6], [-.1, 1.2, 1.25], u / d), [.22, 1.0, -1.2], 44) }],
    [end('b2', .75), (t, u, d) => { use(kitchen); time('inside'); light(0, .5, .9, -.7, 4, 0xff6a4a); mom.at(.3, -1.5, 0).face('creep').look(0, 0, .35).arms(1.2, 1.2, .1); fx.red = .16; fx.shake = kick(u, .04); shot(lerp([.35, 1.2, .3], [.3, 1.2, -.2], u / d), [.3, 1.14, -1.5], 38); fx.dark = u > d - 1.5 ? 1 : 0; if (u > d - 1.4) fx.text = [{s: 'WOULD YOU', y: .47}, {s: 'OPEN IT?', y: .54, color: '#ff4a3d'}] }],
  ]};

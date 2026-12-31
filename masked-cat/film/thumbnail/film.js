import * as K from '/ck.js'; const {T, V, Q, S, put, show, HX, R, use, fx, shot, light, time, PI, sin, cos, cars, drive, at, flame, sparks, trail, maskOff, mopping, me, cat, cleaner, mia, A} = K; import {place} from '/engine/stage.js';
const TR = await Q.speedway(), CO = await R.corridor(), G = place(); { const p = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshBasicMaterial({color: 0x00ff00, fog: false, toneMapped: false})); p.position.set(0, 0, -30); G.add(p) }
const cut = (h = 1.35) => { use(G); time('room'); fx.bloom = 0; fx.vignette = 0; fx.handheld = 0; fx.sun = [5, 8, 12]; fx.shadow = 6; light(0, -2, 2.6, 4, 9 * h, 0xffffff); light(1, 2.4, 2.2, 3.5, 7 * h, 0xfff0d8) };
const sh = [], add = f => sh.push(f);
add(t => { use(TR); Q.trackNight(1.3); fx.vignette = 0; TR.run('stands', 40); shot([0, 1.3, 7], [0, 1.9, 0], 52) });                                     // 0 track
add(t => { use(CO); time('room'); R.lampOn(1.1); fx.vignette = 0; fx.handheld = 0; shot([0, 1.4, 4.6], [0, 1.25, 0], 50) });                             // 1 corridor
add(t => { cut(); cleaner().at(0, 0, .1).face('cry').look(.06, .05, -.08).arms(.55, .12, .06, .08); me.g.updateMatrixWorld(true); show(Q.mop, .50, 0, .60, 0); Q.mop.rotation.set(-.04, 0, -.05); shot([-.05, 1.2, 3.3], [.05, 1.0, 0], 34) });                       // 2 cleaner
add(t => { cut(1.5); cat(1); me.at(0, 0, -.08).arms(.32, .2, .14, .12).look(0, .02, .05); shot([0, 1.1, 2.9], [0, 1.22, 0], 34) });                     // 3 masked cat
add(t => { cut(1.4); me.at(0, 0, .02); maskOff(.36); me.face('smug'); shot([0, 1.25, 3.5], [0, 1.42, 0], 36) });                                        // 4 mask lifted
add(t => { cut(1.3); mia.at(0, 0, .25).face('shock', 3).arm('L', 2.1, -.35, 1.7).arm('R', 2.1, -.35, 1.7).look(.08, -.05); shot([0, 1.1, 2.4], [0, .92, 0], 34) });   // 5 Mia shocked
add(t => { cut(2.0); drive('cat', 0, 0, .55, {d: 1, who: 1}); shot([0, 1.35, 7.2], [0, .62, 0], 36) });                                                  // 6 car
add(t => { use(TR); Q.trackNight(1.2); fx.vignette = 0; TR.run('stands', 80); drive('king', 1.35, -.8, 0, {d: 80, face: 'angry'}); drive('cat', -1.35, .1, 0, {d: 80}); sparks(t, () => [0, .5, .6], {n: 140, spread: 6}); trail('white', t, () => [-1.2, .5, -2.4], {drift: [0, .5, -9]}); flame(cars.cat, t, 1); shot([-2.6, 1.0, 5.6], [.1, .8, 0], 46) });
add(t => { cut(1.3); mia.at(0, 0, .2, 0).face('joy').arm('L', 2.7, .25, .3).arm('R', 1.1, .2, 1.6).look(.05, -.04); shot([0, 1.1, 2.6], [0, .95, 0], 36) });   // 8 Mia happy
export default {size: [1920, 1080], shots: sh.map((f, i) => [i, f]), captions: false};

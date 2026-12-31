import {T, V, M, box, put, show, light, time, PI} from '/engine/core.js'; import {place, use, shot, fx} from '/engine/stage.js'; import {who, paint} from '/kit/cast.js'; import {av} from '/kit/avatar.js'; import {go, lit} from '/kit/places.js';
const {sin} = Math, G = place(); put(G, box(80, .1, 80, 0xdfe6ee, .02), 0, -.05, 0); { const m = new T.Mesh(new T.PlaneGeometry(120, 60), new T.MeshBasicMaterial({color: 0x86b8dc, fog: false})); m.position.set(0, 20, -14); G.add(m) }
const HAIR = {hair: ['boy', [0], '#eceef6'], hairLo: .42};
const jacket = (x, Z, R) => { R('#ffffff', 45, 72, 44, 128); R('#f4c430', 131, 72, 10, 128); R('#f4c430', 377, 72, 10, 128); R('#8c1a22', 3, 188, 384, 12); paint.txt(x, '7', 106, 112, 38, '#ffffff', '#8c1a22'); paint.txt(x, '7', 261, 128, 84, '#fff', '#8c1a22'); for (const a of [498, 762]) R('#ffffff', a, 118, 256, 10) };
const D = async o => { const p = await who('dad', {size: 1.76, paint: jacket, ...HAIR, ...o}); for (const w of p.worn) w.traverse(m => { if (m.isMesh) { m.material.emissive = new T.Color(0xffffff); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = .42 } }); return p }, A = []; A.push(await D());
G.children.forEach(c => c.visible = false); { const m = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshBasicMaterial({color: 0x00ff00, fog: false, toneMapped: false})); m.position.set(0, 0, -20); G.add(m) }
const a = A[0], L = () => { use(G); time('day'); fx.vignette = 0; fx.handheld = 0; fx.bloom = 0; fx.sun = [-3, 7, 9]; fx.shadow = 5; light(0, -1.6, 2.2, 4, 9, 0xffffff); light(1, 2.4, 1.6, 3.4, 7, 0xf2f6ff) };
const cam = () => shot([0, 1.25, 3.1], [0, 1.18, 0], 32), S = [
 () => { L(); a.at(0, 0, .06).face('laugh').arm('R', 2.75, .42, .3).arm('L', .06, .10, .2).look(-.03, .02, .07); cam() },
 () => { L(); a.at(0, 0, .06).face('laugh').arm('R', 2.55, .62, .5).arm('L', .06, .10, .2).look(-.03, .02, .07); cam() },
 () => { L(); a.at(0, 0, .06).face('joy').arm('R', 2.9, .30, .15).arm('L', .06, .10, .2).look(-.03, .02, .07); cam() }];
export default {size: [2048, 2048], shots: S.map((f, i) => [i, f]), captions: false};

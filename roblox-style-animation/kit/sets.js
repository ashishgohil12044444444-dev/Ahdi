// Ready places. `far` = how much further than usual one can see. Each keeps a free stage round 0,0 (people within 2.5 m), the usual camera comes from +z. const s = await sets.city(); in a shot: use(s)
import {T, V, ground, put, box, rng, PI, M, light, glow} from '/engine/core.js';
import {place} from '/engine/stage.js';
import {pine, tree, bush, rock, log, fence, road, lampPost, bench, house, campfire, tent, forest as woods} from '/engine/props.js';
import * as K from '/kit/kit.js';
const stand = (g, o, x, z, r = 0, s = 1, y = 0) => { const h = new T.Group(); h.add(o); o.scale.multiplyScalar(s); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), c = b.getCenter(V()); o.position.x -= c.x; o.position.z -= c.z; o.position.y -= b.min.y; return put(g, h, x, y, z, r) };
// take out the triangles for which f(x, y, z) is true, only in meshes whose node name matches
const cut = (g, re, f) => { g.updateMatrixWorld(true); const v = V(); g.traverse(o => { if (!re.test(o.name)) return; o.traverse(m => { if (!m.isMesh) return; const e = m.geometry = m.geometry.clone(), P = e.attributes.position, I = e.index, n = []; for (let i = 0; i < I.count; i += 3) { v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.add(V().fromBufferAttribute(P, I.getX(i + k))); v.divideScalar(3).applyMatrix4(m.matrixWorld); if (!f(v.x, v.y, v.z)) n.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)) } e.setIndex(n) }) }) };
// cartoon city street in front of the church
export const city = async () => { const s = place(), c = await K.city(); c.position.set(34.8, 0, -43.6); s.add(c); s.far = 4; return s };
// suburb: houses, road, trees, lamps
export const street = async () => { const s = place(); s.add(ground('grass'), road(4.5, 5)); for (const [x, w, r] of [[-8.5, 0xe8c06a, 0x8c2a2a], [0, 0x86a9c9, 0x3e4a6e], [8.5, 0xe79a8c, 0x5a3a34]]) put(s, house({wall: w, roof: r}), x, 0, -7); for (const x of [-13, -4.3, 4.3, 13]) put(s, tree(1.1), x, 0, -5.5); put(s, lampPost(), -3, 0, 1.6); put(s, lampPost(), 6, 0, 1.6); s.add(fence([-13, -3], [-1.4, -3]), fence([1.4, -3], [13, -3])); s.add(woods(40, 18, 40)); return s };
// big old brick houses with shops, wide road
export const downtown = async () => { const s = place(), b = await K.whole('buildings'); s.add(ground('asphalt')); b.position.set(-10, 0, -40); s.add(b); s.far = 4; return s };
// school room; people stand between board and desks; s.open('S')
export const school = async () => { const s = place(), c = await K.classroom(); cut(c, /desks|chairs|props/, (x, y, z) => x > -2.2 && x < 1.6); put(s, c, .3, 0, 2.6); s.open = c.open; c.open('S'); return s };
// snow village with fir trees, lamps; Christmas things when xmas = 1
export const winter = async (xmas = 1) => { const s = place(), v = await K.village(), h = await K.holiday(); s.add(ground('snow')); for (const [n, x, z, r] of [['House3', -7.5, -8, .2], ['House1', 0, -10, 0], ['House2', 7, -8, -.25], ['House4', -15, -3, .8], ['House5', 14, -2, -.9]]) put(s, v(n), x, 0, z, r); const r = rng(4); for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = 15 + 20 * r(); put(s, v(['Tree', 'Tree001', 'Tree036'][i % 3]), d * Math.cos(a), 0, d * Math.sin(a) - 6, r() * 6) } put(s, v('Lighting_pole'), -3, 0, -3); put(s, v('Lighting_pole'), 3.4, 0, -3.4); if (xmas) { const o = put(s, h('tree-decorated-snow'), 2.4, 0, -5); o.scale.setScalar(2.4); put(s, h('snowman-hat'), -2.6, 0, -4.4).scale.setScalar(1.3); ['present-a-cube', 'present-b-round', 'present-b-cube'].forEach((n, i) => put(s, h(n), 1.5 + i * .8, 0, -3.6 - (i % 2) * .4, i)) } return s };
// medieval lane inside the castle wall
export const medieval = async () => { const s = place(), c = await K.things('castle'); s.add(ground('dirt')); for (const [n, x, z, r] of [['house5', -7, -8, .25], ['house1', 0, -11, 0], ['house6', 7, -8, -.25], ['house9', -10, 0, 1.2], ['house8', 12, 0, -1.2], ['tower', -13, -15, 0], ['tower', 13, -15, 0], ['stall', 3.2, -3.4, -.4]]) stand(s, c(n), x, z, r); for (let i = -3; i < 4; i++) stand(s, c('wall'), i * 6, -17); s.far = 2; return s };
// green stud arena with a red carpet and 8 bases
export const arena = async () => { const s = place(), a = await K.arena(); s.add(a); s.far = 2; return s };
// clearing with a camp fire at x 1.15: in the shot s.fire.burn(t, 1) and light(0, 1.1, .9, .5, 4, 0xffa050); people stand at x -1.2 .. 0.3
export const camp = async () => { const s = place(); s.add(ground('grass'), woods(110, 5.5, 30)); s.fire = put(s, campfire(), 1.15, 0, .1); put(s, tent(0xd9743b), -2.9, 0, -1.8, .7); put(s, log(1.6), 1.6, 0, -1.3, .3); put(s, log(1.6), -2.2, 0, .3, 1.2); for (const [x, z] of [[-4, 1], [3.8, -2.4], [4.6, 1.4], [-3.6, -4]]) put(s, bush(1), x, 0, z); return s };
// floating islands: people stand on the big one at y 0
export const sky = async () => { const s = place(), n = await K.nature(); const main = n('island1'), b = new T.Box3().setFromObject(main), z = b.getSize(V()), k = 9 / z.x; main.scale.multiplyScalar(k); put(s, main, 0, -z.y * k, 0); [[-9, 2, -12], [10, 4, -16], [-16, 6, -26], [4, 8, -30], [15, -3, -8]].forEach(([x, y, zz], i) => put(s, n('island' + (i % 5 + 2)), x, y, zz, i)); put(s, tree(.9), -2.8, 0, -2); put(s, rock(.35), 2.6, 0, -1.6); return s };
// town map: suburbMap('mall' | 'cafe' | 'corner' | 'houses' | 'trees' | 'road'), each another spot of the same map
const SPOT = {mall: [48.78, 32.19, -.47], cafe: [-33.72, -47.81, -.47], corner: [26.28, 34.69, -.47], houses: [-151.22, -15.31, -.34], trees: [103.78, 37.19, -.47], road: [-86.22, -52.81, -.47]};
export const suburbMap = async (spot = 'corner') => { const s = place(), b = await K.brook(), [x, z, y] = SPOT[spot]; b.position.set(-x, -y, -z); s.add(b); s.far = 4; return s };

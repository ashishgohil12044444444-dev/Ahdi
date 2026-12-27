// the 50 monsters of Quaternius' "Ultimate Monsters Pack" (CC BY 4.0) as actors that can be posed
import {T, V, S, actor, show, PI, mx} from '/engine/core.js'; import {GLTFLoader} from '/lib/GLTFLoader.js'; import {Person} from '/engine/cast.js'; const mouth = v => { const t = Person.t; return (Person.words || []).some(q => q.v == v && t > q.s - .03 && t < q.e + .03) ? Math.abs(Math.sin(t * 13)) : 0 };
const G = await new GLTFLoader().loadAsync('/m/scene.gltf'), root = G.scene.getObjectByName('Root'), clip = G.animations[0], q0 = new T.Quaternion(), qa = new T.Quaternion(), qb = new T.Quaternion(), v1 = V(), v2 = V(), v3 = V();
export const MON = {};
for (const a of [...root.children]) {
  const mesh = []; a.traverse(m => { if (m.isMesh) mesh.push(m) }); const name = mesh[0].name.replace(/_\d+$/, '').replace(/\d{3}$/, '').replace(/\.$/, '');
  a.removeFromParent(); const nod = new Set(); a.traverse(o => nod.add(o.name)); const c = new T.AnimationClip(name, clip.duration, clip.tracks.filter(k => nod.has(k.name.replace(/\.(quaternion|position|scale)$/, ''))));
  const inn = new T.Group(), sq = new T.Group(), g = new T.Group(); a.position.set(0, 0, 0); inn.add(a); sq.add(inn); g.add(sq); inn.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()));
  for (const m of mesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.material = m.material.clone(); m.material.metalness = 0; m.material.roughness = .62; if (/Ghost$/.test(name)) { m.material.transparent = false } }
  const B = {}; a.traverse(o => { if (!o.isMesh) { const k = o.name.replace(/_?CharacterArmature\d*$/, ''); if (k && !B[k]) B[k] = o } });
  // bones without a track of their own keep the last turn, so all go back to rest first
  const home = []; a.traverse(o => { if (!o.isMesh) home.push([o, o.quaternion.clone(), o.position.clone(), o.scale.clone()]) });
  // the tracks are read directly: the mixer skips values that did not change, and then the pose depends on the frame before
  const trk = c.tracks.map(k => { const i = k.name.lastIndexOf('.'); return [a.getObjectByName(k.name.slice(0, i)), k.name.slice(i + 1), k.createInterpolant()] }).filter(q => q[0]);
  const pose = t => { for (const [o, q, p, k] of home) { o.quaternion.copy(q); o.position.copy(p); o.scale.copy(k) } for (const [o, k, f] of trk) o[k].fromArray(f.evaluate(((t % c.duration) + c.duration) % c.duration)) };
  pose(0); g.updateMatrixWorld(true); const b = new T.Box3(); for (const m of mesh) { m.computeBoundingBox(); b.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld)) } const h = b.max.y - b.min.y;
  g.h0 = h; g.ph = (Object.keys(MON).length * .37) % 1; g.name = name; g.b = B; g.sq = sq; g.mesh = mesh; g.blob = !B.UpperArmL && !B.Neck; g.fly = !B.Hips && !!B.Neck;
  const c0 = b.getCenter(V()); inn.position.set(-c0.x, -b.min.y, -c0.z);
  // height in metres: every monster is measured once and scaled here
  g.H = 1; g.size = s => { g.H = s; g.k0 = s / h; return g };
  g.at = (x, z, r = 0, y = 0) => { show(g, x, y, z, r); sq.scale.setScalar(g.k0); sq.position.y = 0; sq.rotation.set(0, 0, 0); sq.position.set(0, 0, 0); return g };
  // stand and breathe / hop on the spot (h = how high) / hop from a to b
  g.st = (x, z, r = 0, t = 0, y = 0, h = 0, f = 2.2) => { const q = ((t * f + g.ph) % 1 + 1) % 1, j = h * 4 * q * (1 - q); g.at(x, z, r, y + (g.fly ? .07 * Math.sin(t * 2.6 + g.ph * 7) : j)).idle(t * (g.fly ? 1.4 : 1) + g.ph); return g.squash(g.fly ? 1 : h ? 1 + (q < .12 || q > .88 ? -.16 : .07) : 1 + (g.blob ? .035 : .012) * Math.sin(t * 3 + g.ph * 9)) };
  g.go = (a, b, q, t, h = .3, f = 2.4, y = 0) => g.st(mx(a[0], b[0], q), mx(a[1], b[1], q), Math.atan2(b[0] - a[0], b[1] - a[1]), t, y, q > 0 && q < 1 ? h : 0, f);
  g.wear = (o, bone, x, y, z, ry = 0) => { g.at(0, 0).idle(0); g.updateMatrixWorld(true); S.add(o); o.position.set(x, y, z); o.rotation.y = ry; o.updateMatrixWorld(true); (B[bone] ?? sq).attach(o); g.visible = false; return g };
  g.idle = (t, sp = 1) => { pose(t * sp); return g };
  // turn a bone so that it points to a direction given in the monster's own space
  const aim = (o, kid, d) => { if (!o || !kid) return; g.updateMatrixWorld(true); o.getWorldPosition(v1); kid.getWorldPosition(v2); v2.sub(v1).normalize(); v3.set(...d).normalize().transformDirection(g.matrixWorld); qa.setFromUnitVectors(v2, v3); o.getWorldQuaternion(qb); qa.multiply(qb); o.parent.getWorldQuaternion(q0).invert(); o.quaternion.copy(q0.multiply(qa)) };
  const spin = (o, yaw, pitch, roll) => { if (!o) return; g.updateMatrixWorld(true); g.getWorldQuaternion(q0); qa.setFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ')); qa.premultiply(q0).multiply(q0.clone().invert()); o.getWorldQuaternion(qb); qa.multiply(qb); o.parent.getWorldQuaternion(q0).invert(); o.quaternion.copy(q0.multiply(qa)) };
  g.arms = (l, r, ol = .3, or = ol, bend = .35) => { for (const [s, a, o, k] of [['L', l, ol, 1], ['R', r, or, -1]]) { const U = B['UpperArm' + s], L = B['LowerArm' + s], F = B['Middle1' + s] ?? B['Index1' + s]; const d = (a, o) => [k * Math.sin(o), -Math.cos(a) * Math.cos(o), Math.sin(a) * Math.cos(o)]; aim(U, L, d(a, o)); aim(L, F, d(a + bend, o * .8)) } return g };
  g.wings = f => { for (const [s, k] of [['L', 1], ['R', -1]]) { const w = B['Wing1' + s], n = B['Wing2' + s]; spin(w, 0, 0, k * f) } return g };
  g.look = (yaw = 0, pitch = 0, roll = 0) => { spin(B.Head ?? B.Head2, yaw, pitch, roll); return g };
  g.lookAt = (x, y, z, k = 1) => { const p = g.position, a = Math.atan2(x - p.x, z - p.z) - g.rotation.y, d = Math.hypot(x - p.x, z - p.z), w = Math.atan2(Math.sin(a), Math.cos(a)); return g.look(Math.max(-1.1, Math.min(1.1, w)) * k, -Math.atan2(y - p.y - g.H * .8, d) * k) };
  g.squash = k => { sq.scale.set(g.k0 / Math.sqrt(k), g.k0 * k, g.k0 / Math.sqrt(k)); return g };          // 1 = normal, .7 flat, 1.3 tall
  g.lean = (x = 0, z = 0) => { sq.rotation.set(x, 0, z); return g }; g.shake = (t, k = .03) => { sq.position.x = k * Math.sin(t * 61); sq.position.z = k * Math.sin(t * 47 + 1); return g };
  g.says = (v, t) => { const k = mouth(v); g.squash(1 + .10 * k); g.look(.06 * Math.sin(t * 5), .06 - .16 * k); return g };
  actor(g, () => { sq.position.set(0, 0, 0); if (g.kb) g.k0 = g.kb }); g.size(1.2); MON[g.uid = name in MON ? name + 'B' : name] = g }

// The model library: everything the user sent, ready to act. Copy or link this folder into a project as "kit".
import {T, M, V, S, model, actor, ACTORS, box, ball, cyl, PI, mx} from '/engine/core.js';
import {GLTFLoader} from '/lib/GLTFLoader.js';
import {Person} from '/engine/cast.js';
const K = '/kit/', L = new GLTFLoader(), cache = {};
const file = f => cache[f] ??= L.loadAsync(K + f);
const matte = (g, o = {}) => { g.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const c = q => { q = q.clone(); if (q.metalness != null) { q.metalness = 0; q.roughness = Math.max(.6, q.roughness ?? .8) } Object.assign(q, o); return q }; m.material = Array.isArray(m.material) ? m.material.map(c) : c(m.material) }); return g };
const paint = (g, c) => { g.traverse(m => { if (m.isMesh) m.material = c.isMaterial ? c : M(c) }); return g };

// ---- animated things: x = await rig('dragon.glb', height); show(x, ...); x.play('Roar', seconds[, 'Flight', seconds, blend])
export const rig = async (f, height) => {
  const g = await L.loadAsync(K + f), in_ = matte(g.scene), out = new T.Group(), clips = {}; out.add(in_);
  for (const a of g.animations) clips[a.name.split('|').filter(q => !/BaseLayer|Layer0|:Bones|^Armature$/.test(q))[0] ?? a.name] = a;
  const mix = new T.AnimationMixer(in_), act = {}; const from = {}; for (const k in clips) { act[k] = mix.clipAction(clips[k]); from[k] = Math.min(...clips[k].tracks.map(q => q.times[0])) }
  const pose = (k, t, w) => { const a = act[k]; if (!a) throw Error(`${f} has no "${k}". It has: ${Object.keys(act).join(', ')}`); const s = from[k], d = clips[k].duration - s; a.reset(); a.play(); a.setEffectiveWeight(w); a.time = s + ((t % d) + d) % d; a.paused = true };
  out.play = (k, t, k2, t2, w = 0) => { mix.stopAllAction(); pose(k, t, 1 - w); if (k2 && w > 0 && k2 != k) pose(k2, t2, w); mix.update(0); return out };
  out.bone = n => { let r; in_.traverse(o => { if (!r && o.name.endsWith(n)) r = o }); return r }; out.len = Object.fromEntries(Object.entries(clips).map(([k, a]) => [k, a.duration - from[k]])); out.names = Object.keys(clips);
  if (f == 'dog.glb') { const C = {mc: 0xc98a4a, Nose: 0x0c0c10, Dark: 0x2a2224, Pads: 0x5a3440, Light: 0xe8c79a}; in_.traverse(m => { if (m.isMesh) m.material.color.set(C[m.material.name] ?? C.mc) }) }
  if (f == 'dog.glb') out.userData.eyes = true;
  if (height) { out.play(out.names.find(n => /idle|static/i.test(n)) ?? out.names[0], 0); out.updateMatrixWorld(true); const b = new T.Box3(); in_.traverse(m => { if (m.isMesh) { if (m.isSkinnedMesh) { m.computeBoundingBox(); b.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld)) } else b.expandByObject(m) } }); const k = height / (b.max.y - b.min.y); in_.scale.multiplyScalar(k); in_.position.y -= b.min.y * k }
  return actor(out) };

// ---- Roblox bodies as a Person (all of Person's calls work: at, go, arms, hold, sit ...)
const PV = {aL: [1.5, 3.5, 0], aR: [-1.5, 3.5, 0]}, six = ['head', 'torso', 'aL', 'aR', 'lL', 'lR'];
export const nodes = async (f, o) => { const g = matte((await file(f)).scene.clone(true), o); return n => { const q = g.getObjectByName(n); if (!q) throw Error(`${f} has no "${n}"`); const c = q.clone(true); c.position.set(0, 0, 0); c.traverse(m => { if (m.isMesh) m.material = m.material.clone?.() ?? m.material }); return c } };
// those two files face backwards: turn every part round and swap left and right
const turn = o => { const W = {aL: 'aR', aR: 'aL', lL: 'lR', lR: 'lL'}, r = {}; for (const k in o) { const g = new T.Group(); g.add(...[o[k]].flat()); g.rotation.y = PI; r[W[k] ?? k] = g } return r };
export const cop = async (size = 1) => { const P = await nodes('cop.glb', {side: 2}), p = new Person({size}), o = Object.fromEntries(six.map(k => [k, P('cop_' + k)])); o.head = [o.head, P('cop_hat')]; p.body(turn(o), {pivots: PV, face: {y: .54}}); p.f.visible = false; p.baton = P('cop_baton'); return p };
export const agent = async (size = 1) => { const P = await nodes('agent.glb', {side: 2}), p = new Person({size}), o = Object.fromEntries(six.map(k => [k, P('agent_' + k)])); p.body(turn(o), {pivots: PV, face: {y: .54}}); p.f.visible = false; p.jet = P('agent_jetpack'); p.sword = P('agent_sword'); return p };
export const woman = async ({skin = 0xf0c29a, top = 0x3f7fd0, leg = 0x34528c, ...o} = {}) => { const P = await nodes('woman.glb'), p = new Person({skin, ...o}); p.body({torso: paint(P('woman_torso'), top), aL: paint(P('woman_aL'), skin), aR: paint(P('woman_aR'), skin), lL: paint(P('woman_lL'), leg), lR: paint(P('woman_lR'), leg)}, {pivots: {aL: [1.037, 3.5, 0], aR: [-1.037, 3.5, 0]}}); return p };
// the round-cornered boy: his own clothes colours, a face that moves
export const boy = async ({skin = 0xf0c29a, shirt = 0xd8432f, pants = 0x34436e, shoe = 0x26262e, ...o} = {}) => { const P = await nodes('boy.glb'), p = new Person({skin, ...o}), C = {boy_skin: skin, boy_shirt: shirt, boy_pants: pants, boy_shoe: shoe}, q = k => { const g = P('boy_' + k); g.traverse(m => { if (m.isMesh) m.material.color.set(C[m.material.name]) }); return g }; p.body({torso: q('torso'), aL: q('aL'), aR: q('aR'), lL: q('lL'), lR: q('lR')}, {pivots: {aL: [1.1, 3.5, 0], aR: [-1.1, 3.5, 0]}}); return p };

// ---- nature: const N = await nature(); N('island1'..6) floating islands, N('tower1'..3), N('wall1'..4), N('cliff1'..12), N('rock1'..12); all stand on y = 0
export const nature = () => nodes('nature.glb');
// ---- things: (await things('clutter.glb'))('barrel'), (await things('props.glb'))('crate')
export const things = f => nodes(f);
// town kit, 1 tile = 1 unit: const t = await town(['wall','roof-high-gable']); t('wall')
export const town = async names => { const g = {}; await Promise.all(names.map(async n => { g[n] = matte((await L.loadAsync(`${K}town/${n}.glb`)).scene) })); const mats = {}; for (const n in g) g[n].traverse(m => { if (m.isMesh) m.material = mats[m.material.name] ??= m.material }); return n => { if (!g[n]) throw Error(`town: load "${n}" first`); return g[n].clone(true) } };
// a whole file as scenery
export const whole = async (f, height) => { const g = matte((await L.loadAsync(K + f)).scene); if (height) { const b = new T.Box3().setFromObject(g), k = height / (b.max.y - b.min.y), c = b.getCenter(V()), h = new T.Group(); g.scale.multiplyScalar(k); g.position.set(-c.x * k, -b.min.y * k, -c.z * k); h.add(g); return h } return g };
// ---- cars with wheels that turn: const c = await car('sedan'); show(c, x, 0, z, r).roll(metres)
// compact coupe hatchback minivan offroad pickup sedan sport suv wagon, racer, and police (Dodge Charger, CC-BY-NC: not for videos that earn money)
export const car = async (n, colour) => { const src = (await file(n == 'racer' || n == 'police' ? n + '.glb' : 'cars.glb')).scene, find = src.getObjectByName(n); if (!find) throw Error(`no car "${n}"`); const g = new T.Group(), c = matte(find.clone(true)); c.position.set(0, 0, 0); g.add(c); const w = []; c.traverse(o => { if (o.name.startsWith(n + '_w')) w.push(o) }); if (colour) c.traverse(m => { if (m.isMesh && /^(Body|car body)/.test(m.material.name)) m.material.color.set(colour) }); const r = .34; g.roll = d => { w.forEach(o => o.rotation.x = d / r); return g }; return actor(g) };
// ---- dragon with eyes: const d = await dragon({height, head, col:[body, belly, wings], eye}); d.play('Roar', s).mood('sad'|'calm'|'mad'|'glad'|'shut', lookX, lookY)
export const dragon = async ({height = 2.6, head = 1.25, col = [0x7a1626, 0xe8b070, 0xb83a20], eye = 0xffc62e, eyeSize = 1} = {}) => { const d = await rig('dragon.glb', height), h = d.bone('Head'), jaw = d.bone('Jaw'); d.traverse(m => { if (m.isMesh) { const i = /#?25$/.test(m.material.name) ? 0 : /#?26$/.test(m.material.name) ? 1 : 2; m.material.color.set(col[i]); m.material.flatShading = true; m.material.side = 2 } });
  const E = [-1, 1].map(s => { const g = new T.Group(), w = new T.Mesh(new T.SphereGeometry(3.5, 24, 18), M(0xfffdf4, {roughness: .25})), ir = new T.Mesh(new T.SphereGeometry(2.55, 20, 14), M(eye, {roughness: .2, emissive: eye, emissiveIntensity: .25})), p = new T.Mesh(new T.SphereGeometry(1.7, 18, 12), M(0x0a0a10, {roughness: .1})), hi = new T.Mesh(new T.SphereGeometry(.6, 10, 8), new T.MeshBasicMaterial({color: 0xffffff})), lid = new T.Mesh(new T.SphereGeometry(3.85, 24, 12, 0, PI * 2, 0, PI / 2), M(col[0], {side: 2, flatShading: false})); g.add(w, ir, p, hi, lid); g.position.set(2.7, s * (.6 + 2.0 * eyeSize), -3.6); g.scale.setScalar(eyeSize); h.add(g); return {g, w, ir, p, hi, lid, s} });
  { const hm = M(0xf2e2c0, {roughness: .5}); for (const s of [-1, 1]) { const c = new T.Mesh(new T.ConeGeometry(1.7, 11, 10), hm); c.castShadow = true; c.position.set(-4.6, s * 2.7, -7.2); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(-.8, s * .28, -.62).normalize()); h.add(c) } }
  { d.play('Roar', 5.1); d.updateMatrixWorld(true); let y = 9; const v = V(); d.traverse(m => { if (m.isSkinnedMesh) for (let i = 0, n = m.geometry.attributes.position.count; i < n; i++) { m.getVertexPosition(i, v); y = Math.min(y, v.applyMatrix4(m.matrixWorld).y) } }); d.children[0].position.y -= y }
  const play = d.play; d.play = (...a) => { play(...a); h.scale.multiplyScalar(head); return d };
  // in the head's own axes: x forward, y to the side, -z up
  d.mood = (m = 'calm', lx = 0, ly = 0) => { for (const e of E) { e.ir.visible = e.p.visible = e.hi.visible = m != 'shut'; e.lid.scale.setScalar(m == 'shut' ? 1.06 : 1); const n = V(.8, e.s * .5 + lx * .5, -.1 - ly * .5).normalize(); e.ir.position.copy(n).multiplyScalar(1.35); e.p.position.copy(n).multiplyScalar(2.45); e.hi.position.copy(n).add(V(.02, -.1, -.24)).normalize().multiplyScalar(3.98); e.hi.scale.setScalar(.8); const [open, tilt] = {calm: [.45, 0], sad: [.52, .5], mad: [.22, -.5], glad: [.7, 0], shut: [-1.35, 0], wide: [1.1, 0]}[m]; e.lid.rotation.set(0, 0, 0); e.lid.quaternion.setFromEuler(new T.Euler(-PI / 2, 0, 0)); const q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), open), q2 = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), e.s * tilt); e.lid.quaternion.premultiply(q).premultiply(q2) } return d };
  d.eyes = () => E.map(e => e.g.getWorldPosition(V())); d.jaw = k => { jaw.rotation.z += k; return d }; d.headPos = () => h.getWorldPosition(V()); d.H = h; return d };
// ---- German shepherd with dog eyes: const d = await puppy(.62); show(d, x, 0, z, r).play('RunCycle', s)
export const puppy = async (height = .62) => { const d = await rig('dog.glb', height), h = d.bone('spine011'), rc = new T.Raycaster(), mesh = []; d.position.set(0, 0, 0); d.play('IdleSit', 1); d.updateMatrixWorld(true); d.traverse(m => m.isMesh && mesh.push(m)); const k = height / .62;
  for (const s of [-1, 1]) { rc.set(V(s * .057 * k, .375 * k, 3), V(0, 0, -1)); const p = rc.intersectObjects(mesh, false)[0]; if (!p) continue; const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.021 * k, 18, 14), M(0x120c0a, {roughness: .1})), w = new T.Mesh(new T.SphereGeometry(.007 * k, 8, 8), new T.MeshBasicMaterial({color: 0xffffff})); w.position.set(-.006 * k, .009 * k, .017 * k); g.add(b, w); g.position.copy(p.point); S.add(g); g.updateMatrixWorld(true); h.attach(g) } return d };

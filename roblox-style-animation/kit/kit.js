// The model library: everything the user sent, ready to act. Served at /kit/ in every project; nothing to copy.
import {T, M, V, S, model, actor, show, ACTORS, box, ball, cyl, PI, mx} from '/engine/core.js';
import {GLTFLoader} from '/lib/GLTFLoader.js';
import {Person} from '/engine/cast.js';
import {glow, out as matt} from '/engine/core.js';
import {MeshoptDecoder} from '/kit/meshopt_decoder.module.js';
const K = '/kit/', L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = {}, X = f => /\.\w+$/.test(f) ? f : f + '.glb';
const file = f => cache[X(f)] ??= L.loadAsync(K + X(f));
const matte = (g, o = {}) => { g.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const c = q => { q = q.clone(); if (q.metalness != null) { q.metalness = 0; q.roughness = Math.max(.6, q.roughness ?? .8); q.transparent = q.opacity < 1; q.depthWrite = !q.transparent; if (q.map) q.alphaTest = .4 } Object.assign(q, o); return q }; m.material = Array.isArray(m.material) ? m.material.map(c) : c(m.material) }); return g };
const paint = (g, c) => { g.traverse(m => { if (m.isMesh) m.material = c.isMaterial ? c : M(c) }); return g };

// ---- animated things: x = await rig('dragon.glb', height); show(x, ...); x.play('Roar', seconds[, 'Flight', seconds, blend])
export const rig = async (f, height, moves) => {
  f = X(f); const g = await L.loadAsync(K + f); if (moves) g.animations = (await file(moves)).animations; const in_ = matte(g.scene), out = new T.Group(), clips = {}; out.add(in_);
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
export const nodes = async (f, o) => { const g = matte((await file(f)).scene.clone(true), o); return n => { const q = g.children.find(o => o.name == n.replace(/[.:\/\[\]]/g, '')) ?? g.getObjectByName(n.replace(/[.:\/\[\]]/g, '')); if (!q) throw Error(`${f} has no "${n}". It has: ${g.children.map(o => o.name).join(' ')}`); const c = q.clone(true); c.position.set(0, 0, 0); c.traverse(m => { if (m.isMesh) m.material = m.material.clone?.() ?? m.material }); return c } };
// those two files face backwards: turn every part round and swap left and right
const turn = o => { const W = {aL: 'aR', aR: 'aL', lL: 'lR', lR: 'lL'}, r = {}; for (const k in o) { const g = new T.Group(); g.add(...[o[k]].flat()); g.rotation.y = PI; r[W[k] ?? k] = g } return r };
export const cop = async (size = 1) => { const P = await nodes('cop.glb', {side: 2}), p = new Person({size}), o = Object.fromEntries(six.map(k => [k, P('cop_' + k)])); o.head = [o.head, P('cop_hat')]; p.body(turn(o), {pivots: PV, face: {y: .54}}); p.f.visible = false; p.baton = P('cop_baton'); return p };
export const agent = async (size = 1) => { const P = await nodes('agent.glb', {side: 2}), p = new Person({size}), o = Object.fromEntries(six.map(k => [k, P('agent_' + k)])); p.body(turn(o), {pivots: PV, face: {y: .54}}); p.f.visible = false; p.jet = P('agent_jetpack'); p.sword = P('agent_sword'); return p };
export const woman = async ({skin = 0xf0c29a, top = 0x3f7fd0, leg = 0x34528c, ...o} = {}) => { const P = await nodes('woman.glb'), p = new Person({skin, ...o}); p.body({torso: paint(P('woman_torso'), top), aL: paint(P('woman_aL'), skin), aR: paint(P('woman_aR'), skin), lL: paint(P('woman_lL'), leg), lR: paint(P('woman_lR'), leg)}, {pivots: {aL: [1.037, 3.5, 0], aR: [-1.037, 3.5, 0]}}); return p };
// the round-cornered boy: his own clothes colours, a face that moves
export const boy = async ({skin = 0xf0c29a, shirt = 0xd8432f, pants = 0x34436e, shoe = 0x26262e, ...o} = {}) => { const P = await nodes('boy.glb'), p = new Person({skin, ...o}), C = {boy_skin: skin, boy_shirt: shirt, boy_pants: pants, boy_shoe: shoe}, q = k => { const g = P('boy_' + k); g.traverse(m => { if (m.isMesh) m.material.color.set(C[m.material.name]) }); return g }; p.body({torso: q('torso'), aL: q('aL'), aR: q('aR'), lL: q('lL'), lR: q('lR')}, {pivots: {aL: [1.1, 3.5, 0], aR: [-1.1, 3.5, 0]}}); return p };

// the body-builder noob, boxing: const b = await buff(2.1); b.play('Take 001', s) is a 2 s punch loop
export const buff = (height = 2.1) => rig('buffnoob.glb', height);

// ---- nature: const N = await nature(); N('island1'..6) floating islands, N('tower1'..3), N('wall1'..4), N('cliff1'..12), N('rock1'..12); all stand on y = 0
export const nature = () => nodes('nature.glb');
// ---- things: (await things('clutter.glb'))('barrel'), (await things('props.glb'))('crate')
export const things = f => nodes(f);
// medieval town kit, 1 tile = 1 unit (scale 2 for people): const t = await town(); t('wall-door'); Christmas kit: const h = await holiday(); h('tree-decorated-snow')
export const town = async () => nodes('town.glb');
export const holiday = async () => nodes('holiday.glb');
// a whole file as scenery
export const whole = async (f, height) => { const g = matte((await L.loadAsync(K + X(f))).scene); if (height) { const b = new T.Box3().setFromObject(g), k = height / (b.max.y - b.min.y), c = b.getCenter(V()), h = new T.Group(); g.scale.multiplyScalar(k); g.position.set(-c.x * k, -b.min.y * k, -c.z * k); h.add(g); return h } return g };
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

// ================= Noob, Bacon and friends: all are a Person (at go arms face look hold sit says ...)
const LIMB = {aL: [1.5, 3.5, 0], aR: [-1.5, 3.5, 0]}, SIX = (P, n) => Object.fromEntries(six.map(k => [k, P(n + '_' + k)]));
// noob({size, skin, shirt, pants, hair}): classic yellow/blue/green, or any colours. hair: BaconHair2 BaconHairBoy BlondHair1 BlondHair2 BlueHair BrownHair1 RedHair greenCap RobloxCap SpikyHelm
export const noob = async ({size = .92, skin = 0xf7d02c, shirt, pants, hair, hairColour} = {}) => { const P = await nodes('cast.glb', {side: 2}), p = new Person({size, skin}), o = SIX(P, 'noob'); paint(o.head, skin); paint(o.aL, skin).scale.set(.99, 1, .99); paint(o.aR, skin).scale.set(.99, 1, .99); o.torso.scale.x = 1.06; if (shirt != null) paint(o.torso, shirt); if (pants != null) { paint(o.lL, pants); paint(o.lR, pants) }
  p.body(o, {pivots: LIMB, off: {torso: [0, -1, 0]}, face: {y: .5}}); if (hair) p.wear(await hairOf(hair, hairColour)); return p };
export const hairOf = async (n, c) => { const spiky = n == 'SpikyHelm', o = (await nodes(spiky ? 'lance.glb' : 'cast.glb', {side: 2}))('item_' + n); if (c != null) paint(o, c); return o };
export const bacon = async ({size = .88, skin = 0xf3cba6} = {}) => { const P = await nodes('cast.glb', {side: 2}), p = new Person({size}), o = SIX(P, 'bacon'); for (const a of [o.aL, o.aR]) a.traverse(m => { if (m.isMesh && m.material.map) m.material.map = peach(m.material.map, skin) }); o.torso.traverse(m => { if (m.isMesh) m.material.roughness = 1 }); o.head.traverse(m => { if (m.isMesh) m.material.color.setRGB(.62, .56, .55) }); o.head = [o.head, paint(P('bacon_head2'), skin)];
  p.body(o, {pivots: {aL: [1.15, 3.65, 0], aR: [-1.15, 3.65, 0]}, off: {torso: [0, -1, 0]}, hand: [.32, -1.62, .5], face: {y: .42, s: .955}}); return p };
const peach = (map, skin) => { const i = map.image, c = document.createElement('canvas'), k = new T.Color(skin).convertLinearToSRGB(); c.width = i.width; c.height = i.height; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), q = d.data; for (let j = 0; j < q.length; j += 4) { const lo = Math.min(q[j], q[j + 1], q[j + 2]), hi = Math.max(q[j], q[j + 1], q[j + 2]); if (lo > 95 && hi - lo < 40) { const v = Math.min(1, hi / 232); q[j] = 255 * k.r * v; q[j + 1] = 255 * k.g * v; q[j + 2] = 255 * k.b * v } } x.putImageData(d, 0, 0); const t = map.clone(); t.image = c; t.source = new T.Source(c); t.needsUpdate = true; return t };
// their faces are painted on: face() changes nothing
const fixed = (p, o, x) => { p.body(o, {pivots: LIMB, ...x}); p.f.visible = false; const r = p.face.bind(p); p.face = k => { r(k); return p }; return p };
export const baller = async ({size = 1} = {}) => { const P = await nodes('cast.glb', {side: 2}), p = fixed(new Person({size}), SIX(P, 'baller'), {off: {torso: [0, -1, 0]}}); const q = new T.Group(); q.add(P('baller_ball')); q.scale.setScalar(.275 * size); p.ball = actor(q); return p };
export const spider = async ({size = 1} = {}) => { const P = await nodes('spider.glb', {side: 2}), o = SIX(P, 'spider'); o.head = [o.head, P('spider_head2')]; return fixed(new Person({size}), o) };          // Marvel character: never in a video that earns money
// ---- people with ready moves: const g = await soldier('officer'); show(g, x, 0, z, r).play('walk', s)
// guy (camouflage) officer commando tactical | dance clap creepWalk bigIdle run sitCold sitTalk strut walk idle guyMove commandoMove
const face180 = (g, a = PI) => { const k = new T.Group(); k.add(...g.children); k.rotation.y = a; g.add(k); return g };
export const soldier = async (n = 'guy', height = 1.7) => face180(await rig(`p_${n}`, height, 'p_moves'));
export const r6noob = (height = 1.6) => rig('noobr6', height);                             // Climb Fall Idle Idle2 Jump Run Sit Tool Walk
export const dr = async (height = 1.8) => { const g = new T.Group(); g.add(await whole('dr', height)); return actor(face180(g)) };    // one piece, does not bend
// ---- one-piece characters with joints: d.r({uL: [x, y, z], hd: [...]}), d.walk(steps, k). Joints: hip ch hd | uL fL uR fR arms | tL sL tR sR legs | ta tail
const REST = {furry: {uL: [0, 0, -1.1], uR: [0, 0, 1.1], fL: [0, 0, -.12], fR: [0, 0, .12]}, frankie: {uL: [0, 0, -1.15], uR: [0, 0, 1.15]}, sahur: {}};
export const doll = async (n, height = {sahur: 1.5, furry: 1.42, frankie: 2.2}[n]) => { const g = matte((await L.loadAsync(K + n + '.glb')).scene, {side: 2}), o = new T.Group(), B = {}; o.add(g); g.scale.setScalar(height); g.traverse(b => { if (b.name.startsWith('b_')) { B[b.name.slice(2)] = b; b.userData.p = b.position.clone() } }); o.B = B; const base = REST[n];
  o.r = q => { for (const k in q) { const b = base[k] ?? [0, 0, 0]; B[k].rotation.set(...q[k].map((v, i) => v + b[i])) } return o }; o.at = (x, z, r = 0, y = 0) => { show(o, x, y, z, r); return o };
  o.walk = (w, k = .6) => o.r({tL: [-Math.sin(w) * k, 0, 0], tR: [Math.sin(w) * k, 0, 0], sL: [Math.max(0, Math.sin(w + 1.2)) * 1.2 * k, 0, 0], sR: [Math.max(0, -Math.sin(w + 1.2)) * 1.2 * k, 0, 0], uL: [Math.sin(w) * .8 * k, 0, 0], uR: [-Math.sin(w) * .8 * k, 0, 0]}); const rs = () => { for (const k in B) { B[k].position.copy(B[k].userData.p); B[k].rotation.set(0, 0, 0) } o.r(Object.fromEntries(Object.keys(base).map(k => [k, [0, 0, 0]]))) }; rs(); return actor(o, rs) };
// ---- giant camera robot: t.at(x, z, r, y); t.p.aL / aR / body .rotation; t.fire(time, 0..1) jets
export const titan = async (height = 4.6) => { const P = await nodes('cast.glb', {side: 2}), o = new T.Group(), b = new T.Group(); o.add(b); b.scale.setScalar(height); o.p = {}; for (const [k, v] of Object.entries({body: [0, 0, 0], aL: [.27, .66, 0], aR: [-.27, .66, 0]})) { const j = new T.Group(), m = P('titan_' + k); j.position.set(...v); m.position.set(...v.map(q => -q)); m.traverse(q => { if (!q.isMesh || q.material.map) return; const n = q.material.name; q.material = /core|camera01/.test(n) ? new T.MeshBasicMaterial({color: 0x59f2ff}) : M(/Part1/.test(n) ? 0x343944 : /wing/.test(n) ? 0x4a5262 : /Default/.test(n) ? 0x20232b : 0x8d95a5, {roughness: .45, side: 2}) }); j.add(m); b.add(j); o.p[k] = j }
  const sp = (c, s, x, y, z) => { const m = glow(c, s, 1); m.position.set(x, y, z); b.add(m); return m }; o.eye = sp(0x49f0ff, .2, 0, .775, .13); sp(0x49f0ff, .3, 0, .62, .14); const J = [[.09, .3], [-.09, .3], [.09, .33], [-.09, .33]].map(([x, y], i) => sp(i < 2 ? 0xffa030 : 0xffe9b0, .4, x, y, -.17)); o.fire = (t, k = 1) => { J.forEach((s, i) => { s.visible = k > .02; const f = .8 + .2 * Math.sin(t * 60 + i * 2); s.scale.set((i < 2 ? .34 : .16) * k * f, (i < 2 ? .95 : .5) * k * f, 1); s.position.y = .38 - (i < 2 ? .3 : .16) * k }); return o };
  o.at = (x, z, r = 0, y = 0) => { show(o, x, y, z, r); return o }; return actor(o, () => { for (const k in o.p) o.p[k].rotation.set(0, 0, 0); J.forEach(s => s.visible = false) }) };

// ================= places
// school room 11 x 11 m, floor at y 0; wallN (board, clock) at z -5.5, wallE (board) x 5.5, wallS (windows) z 5.5, wallW x -5.5. const c = await classroom(); put(place, c, 0, 0, 0); c.open('S') hides the wall behind the camera (ceiling stays off)
export const classroom = async () => { const P = await nodes('classroom.glb', {side: 2}), g = new T.Group(), w = {}; for (const k of ['floor', 'base', 'chairs', 'desks', 'teacherDesk', 'props', 'wallN', 'wallE', 'wallS', 'wallW', 'ceiling']) { const o = P('room_' + k); if (k == 'ceiling') { o.visible = false; g.ceiling = o } if (k.startsWith('wall')) w[k[4]] = o; g.add(o) } g.open = (s = '') => { for (const k in w) w[k].visible = !s.includes(k); return g }; return g };
// winter village pieces: const v = await village(); v('House1'..'House5') v('Tree') v('Tree001') v('Tree036') v('Lighting_pole') v('Ground'); snow-white roofs, metres
export const village = () => nodes('village.glb', {side: 2});
// Brookhaven town as a backdrop, 850 x 700 m, streets near y 0. Good from above, from a car or behind people; close up it is rough
export const brook = async () => { const g = matte((await file('brook')).scene.clone(true)); g.traverse(m => { if (m.isMesh) m.material = matt(0xffffff, {vertexColors: true, flatShading: true, side: 2}) }); return g };
// "Steal a Brainrot" arena, green studs, 8 bases: long side is z. size = its length in metres
export const arena = async (size = 70) => { const g = new T.Group(), a = await whole('brainrot', size * .13); a.position.y -= 1.54 * size / 70; g.add(a); return g };
// big places sit in fog after 60 m: call farView(4) inside the shot, after time(), to see four times as far
export const farView = (k = 4) => { S.fog.near *= k; S.fog.far *= k };
// cartoon city 120 x 147 m with streets, park, church; the street is y 0
export const city = async () => { const g = new T.Group(), c = await whole('city'); c.position.y = CITY; g.add(c); return g };
const CITY = 18.45;

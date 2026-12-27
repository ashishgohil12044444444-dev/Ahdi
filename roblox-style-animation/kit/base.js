import {T, V, M, S, box, ball, cyl, put, actor, rest, canvas, ground, glow, pool, rng, PI, mx} from '/engine/core.js';
import {place} from '/engine/stage.js';
import {room, table, chair, bench, lampPost, road, tree, bush, fence} from '/engine/props.js';
import {GLTFLoader} from '/lib/GLTFLoader.js'; import {MeshoptDecoder} from '/kit/meshopt_decoder.module.js';
import * as sets from '/kit/sets.js'; import * as K from '/kit/kit.js';
const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), TL = new T.TextureLoader(), C = {};
export const tex = async (f, rep) => { const t = await TL.loadAsync(f); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep) } return t };
const file = u => C[u] ??= L.loadAsync(u);
const matte = g => { g.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; for (const q of [m.material].flat()) { q.metalness = 0; q.roughness = Math.max(.65, q.roughness ?? .8) } }); return g };
const fit = (g, {height, width}) => { const o = new T.Group(), f = new T.Group(); f.add(g); o.add(f); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), s = b.getSize(V()), c = b.getCenter(V()), k = width ? width / Math.max(s.x, s.z) : height ? height / (s.y || 1) : 1; f.scale.setScalar(k); f.position.set(-c.x * k, -b.min.y * k, -c.z * k); return o };
const TINT = [0xffe0a8, 0xffb8b0, 0xbfe0ff, 0xfff4c0, 0xd8ffc8, 0xe8c8ff, 0xffd0e0, 0xffffff]; let tn = 0;
// one of the 1500 pack models
export const prop = async (id, o = {}) => { const g = matte((await file(`/kit/packs/${id}.glb`)).scene.clone(true)); if (o.color != null) g.traverse(m => { if (m.isMesh) m.material = M(o.color) }); const ti = o.tint ?? (id.startsWith('k_houses/building') ? TINT[tn++ % 8] : null); if (ti) g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(ti) } }); return fit(g, o) };

const all = async (set, list) => { const P = await Promise.all(list.map(([id, o]) => id.startsWith('@') ? play(id.slice(1), o) : prop(id, o))); P.forEach((p, i) => { const [, , x, z, r = 0, y = 0] = list[i]; put(set, p, x, y, z, r) }); return P };
export const sign = (w, h, draw, px = 512) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({map: canvas(px, Math.round(px * h / w), draw), roughness: .8})); return m };
export const blades = (s, n, R, sd = 7, cx = 0, cz = 0) => { const r = rng(sd), im = new T.InstancedMesh(new T.ConeGeometry(.02, .15, 4), M(0x58a844), n), o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R; o.position.set(cx + Math.cos(a) * d, .06, cz + Math.sin(a) * d); o.rotation.set((r() - .5) * .6, r() * 3, (r() - .5) * .6); o.updateMatrix(); im.setMatrixAt(i, o.matrix) } im.receiveShadow = true; s.add(im) };

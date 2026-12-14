// Detail for the Peg Wall, after the reference video's look: hundreds of carved stone pegs (instanced, so the software
// renderer stays fast), rock lumps, moss and vines on the cliff, snowy mountains behind, arched slot gateways with big
// sign boards, a plank walkway with a rope rail, and a stone-lined Hole with cold mist at the bottom.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../core/rng";
import { stoneHeadTexture, stoneSkin } from "../avatar/outfits";
import { groundRelief, rubbleMaterial } from "../tex/relief";
import { noiseCanvas } from "../tex/textures";
/** rough natural rock (the same family as the cliff face) */
export const roughRock = (seed: number, light = "#a8977f", dark = "#5e5044", rep = 1) =>
  groundRelief(noiseCanvas({ size: 512, seed, dark, light, baseCells: 6, octaves: 5, contrast: 1.6, grain: 0.5 }), seed + 3, { repeat: [rep, rep], strength: 4, roughness: 0.95, cells: 18, cavity: 0.6 });

const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const d2r = Math.PI / 180;
const baked = (geo: THREE.BufferGeometry, pos: [number, number, number], scale: [number, number, number] = [1, 1, 1], rot: [number, number, number] = [0, 0, 0], parent?: THREE.Matrix4) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot, "ZXY")), new THREE.Vector3(...scale));
  if (parent) m.premultiply(parent);
  const g = geo.clone(); g.applyMatrix4(m); return g;
};
const strip = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k); return n; };

/** one carved peg at rest (arms folded over the chest), feet at y = 0 like an Avatar; split into body and head */
let PEG_GEO: { body: THREE.BufferGeometry; head: THREE.BufferGeometry; moss: THREE.BufferGeometry } | null = null;
const pegGeometry = () => {
  if (PEG_GEO) return PEG_GEO;
  const sp = (r: number) => new THREE.SphereGeometry(r, 16, 11);
  const parts: THREE.BufferGeometry[] = [
    baked(sp(1.05), [0, 3.15, 0], [1.08, 0.95, 0.8]),
    baked(sp(1.15), [0, 2.25, 0.02], [1.12, 0.72, 0.88]),
    baked(sp(0.42), [0, 4.0, 0], [1.3, 0.5, 1.1]),
  ];
  for (const sx of [1, -1]) {
    const sh = new THREE.Matrix4().compose(new THREE.Vector3(sx * 0.95, 3.85, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(-38 * d2r, 0, sx * -34 * d2r, "ZXY")), new THREE.Vector3(1, 1, 1));
    parts.push(baked(new THREE.CapsuleGeometry(0.4, 1.35, 4, 10), [sx * 0.3, -0.95, 0], [1, 1, 1], [0, 0, 0], sh));
    parts.push(baked(sp(0.42), [sx * 0.3, -1.75, 0.05], [1, 0.85, 1], [0, 0, 0], sh));
  }
  const R = 0.78, hg = new THREE.SphereGeometry(R, 22, 16);
  const pos = hg.getAttribute("position"), uv = hg.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); uv.setXY(i, z > -0.05 ? 0.5 + x / (2 * R) : (x > 0 ? 0.999 : 0.001), 0.5 + y / (2 * R)); }
  const head = baked(hg, [0, 4.72, 0], [1, 0.96, 0.94]);
  const moss = mergeGeometries([baked(sp(0.36), [0, 5.42, -0.15], [1.4, 0.4, 1.2]), baked(sp(0.3), [-0.95, 3.95, 0.1], [1.3, 0.45, 1.1]), baked(sp(0.4), [0.6, 1.75, 0.6], [1.3, 0.45, 1.1])].map(strip))!;
  PEG_GEO = { body: mergeGeometries(parts.map(strip))!, head: strip(head), moss };
  return PEG_GEO;
};

export type CrowdPeg = { x: number; y: number; z: number; tilt?: number; yaw?: number; scale?: number; empty?: boolean };
/** many stone pegs on the wall: one draw call for the bodies, one per face, one for moss; each stands in a rock socket */
export const crowdPegs = (scene: THREE.Object3D, list: CrowdPeg[], seed: number, color = "#ab9f8b") => {
  const r = rng(seed), g = pegGeometry();
  const faces = ["blank", "dotSmile", "deadpan", "worried", "neutralTalk", "happyArcs", "smug", "eyesClosedTalk"];
  const bodyMat = new THREE.MeshStandardMaterial({ map: stoneSkin(color, seed), roughness: 0.93 });
  const mossMat = M("#5f7d34", { roughness: 1 });
  const socketMat = roughRock(seed + 9);
  // a rough rock ledge the peg grows out of, sunk into the cliff behind it
  const socket = mergeGeometries([baked(new THREE.DodecahedronGeometry(1.7, 1), [0, 0.95, -0.4], [1.35, 0.8, 1.1]), baked(new THREE.DodecahedronGeometry(1.4, 0), [0.6, 0.4, -1.2], [1.2, 0.8, 1.2], [0.4, 0.7, 0.2])].map(strip))!;
  const body = new THREE.InstancedMesh(g.body, bodyMat, list.length);
  const moss = new THREE.InstancedMesh(g.moss, mossMat, list.length);
  const sockets = new THREE.InstancedMesh(socket, socketMat, list.length);
  const heads = faces.map((f, k) => new THREE.InstancedMesh(g.head, new THREE.MeshStandardMaterial({ map: stoneHeadTexture(color, f, undefined, "#3a3029", seed + k), roughness: 0.92 }), list.length));
  const counts = faces.map(() => 0); let mc = 0, nb = 0;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  list.forEach((p, i) => {
    const sc = p.scale ?? 1;
    e.set(0, p.yaw ?? (r() - 0.5) * 0.35, p.tilt ?? (r() - 0.5) * 0.2); q.setFromEuler(e);
    m.compose(v.set(p.x, p.y - 2 * sc, p.z), q, s.set(sc, sc, sc));
    const k = Math.floor(r() * faces.length), mo = r() < 0.55;
    if (!p.empty) { body.setMatrixAt(nb++, m); heads[k].setMatrixAt(counts[k]++, m); if (mo) moss.setMatrixAt(mc++, m); }
    m.compose(v.set(p.x, p.y - 2.4, p.z - 0.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), s.set(1, 1, 1));
    sockets.setMatrixAt(i, m);
  });
  heads.forEach((h, k) => { h.count = counts[k]; });
  moss.count = mc; body.count = nb;
  for (const o of [body, moss, sockets, ...heads]) { o.castShadow = true; o.receiveShadow = true; o.instanceMatrix.needsUpdate = true; o.frustumCulled = false; scene.add(o); }
};

/** rock lumps, moss cushions, hanging vines and grass tufts over a cliff face (front face at z = 0) */
export const cliffDressing = (scene: THREE.Object3D, w: number, h: number, seed: number, avoid: (x: number, y: number) => boolean) => {
  const r = rng(seed);
  const lumpMat = roughRock(seed + 1, "#ad9c84", "#64564a");
  const lumps = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 1), lumpMat, 260);
  const moss = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), M("#4c6a2a", { roughness: 1 }), 320);
  const moss2 = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), M("#7d9a40", { roughness: 1 }), 160);
  const vine = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 1, 0.22), M("#3f6a26"), 70);
  const leaf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.4, 0.25), M("#4f8a30"), 700);
  const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.35, 1.2, 4), M("#6a9a3a"), 300);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const put = (o: THREE.InstancedMesh, i: number, p: [number, number, number], sc: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => { e.set(...rot); q.setFromEuler(e); m.compose(v.set(...p), q, s.set(...sc)); o.setMatrixAt(i, m); };
  let n = 0;
  for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * w, y = 18 + r() * (h - 20); if (avoid(x, y)) continue; /* none low down: by the slots they loomed like moons */ const k = 0.6 + r() * 1.8; put(lumps, n++, [x, y, 0.1], [k * (1 + r()), k, k * 0.7], [r() * 3, r() * 3, r() * 3]); }
  lumps.count = n; n = 0;
  for (let i = 0; i < 80; i++) { const cx = (r() - 0.5) * w, cy = 2 + r() * (h - 3); for (let j = 0; j < 4; j++) { const k = 0.25 + r() * 0.5; put(moss, n++, [cx + (r() - 0.5) * 2.5, cy + (r() - 0.5) * 1.6, 0.3], [k * 1.5, k * 0.8, k * 0.8]); } }
  moss.count = n; n = 0;
  for (let i = 0; i < 160; i++) { const x = (r() - 0.5) * w, y = 2 + r() * (h - 3); const k = 0.3 + r() * 0.6; put(moss2, n++, [x, y, 0.25], [k * 1.4, k * 0.6, k * 0.5]); }
  let nl = 0; n = 0;
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * w, len = 6 + r() * 26, top = h - r() * 8;
    put(vine, n++, [x, top - len / 2, 0.35], [1, len, 1], [0, 0, (r() - 0.5) * 0.06]);
    for (let y = top; y > top - len && nl < 700; y -= 0.9 + r() * 0.8) put(leaf, nl++, [x + (r() - 0.5) * 0.7, y, 0.45], [0.8 + r() * 0.6, 0.8 + r() * 0.5, 1], [0, 0, r() * 1.5]);
  }
  vine.count = n; leaf.count = nl; n = 0;
  for (let i = 0; i < 300; i++) put(tuft, n++, [(r() - 0.5) * w, h + 1.2 + r() * 0.3, -1 - r() * 30], [1, 0.8 + r() * 0.8, 1], [(r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4]);
  tuft.count = n;
  for (const o of [lumps, moss, moss2, vine, leaf, tuft]) { o.castShadow = true; o.receiveShadow = true; o.instanceMatrix.needsUpdate = true; o.frustumCulled = false; scene.add(o); }
};

/** jagged mountains with snow caps behind and beside the cliff */
export const mountains = (scene: THREE.Object3D, seed: number) => {
  const r = rng(seed);
  const rock = M("#7d7266", { flatShading: true }), rock2 = M("#6a6058", { flatShading: true }), snow = M("#f4f6fa", { flatShading: true, roughness: 0.7 });
  const peaks: [number, number, number, number][] = [[-210, -260, 120, 230], [-90, -330, 150, 300], [60, -300, 140, 270], [200, -250, 120, 240], [-300, -180, 90, 170], [320, -200, 100, 190], [0, -420, 180, 340]];
  for (const [x, z, rad, ht] of peaks) {
    const geo = new THREE.ConeGeometry(rad, ht, 7, 4);
    const pa = geo.getAttribute("position");
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < ht / 2 - 1) { pa.setX(i, pa.getX(i) * (0.85 + r() * 0.3)); pa.setZ(i, pa.getZ(i) * (0.85 + r() * 0.3)); pa.setY(i, y + (r() - 0.5) * ht * 0.06); } }
    geo.computeVertexNormals();
    const mtn = new THREE.Mesh(geo, r() < 0.5 ? rock : rock2); mtn.position.set(x, ht / 2 - 4, z); mtn.rotation.y = r() * 6; scene.add(mtn);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.36, ht * 0.34, 7, 1), snow); cap.position.set(x, ht - 4 - ht * 0.17 + 0.5, z); cap.rotation.y = mtn.rotation.y; scene.add(cap);
  }
};

/** a big painted sign board with gold trim: words plus an icon, used over each slot's arch */
export const bigSign = (scene: THREE.Object3D, text: string, icon: string, pos: [number, number, number], w: number, h: number, bg: string, fg = "#f6e7b8", trim = "#e1b33c") => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / w);
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0.25)"); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = trim; g.lineWidth = 26; g.strokeRect(14, 14, c.width - 28, c.height - 28);
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 6; g.strokeRect(34, 34, c.width - 68, c.height - 68);
  g.font = `900 ${Math.round(c.height * 0.52)}px Poppins, Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = "rgba(0,0,0,0.6)"; g.strokeText(text, c.width * 0.56, c.height * 0.56);
  g.fillStyle = fg; g.fillText(text, c.width * 0.56, c.height * 0.54);
  g.font = `${Math.round(c.height * 0.55)}px sans-serif`; g.fillText(icon, c.width * 0.1, c.height * 0.56);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const edge = M(trim, { metalness: 0.4, roughness: 0.5 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), edge]);
  board.position.set(...pos); board.castShadow = true; scene.add(board);
  return board;
};

/** the stone front of the four slots: an arch over each slot, a plank walkway on top with a rope rail, big signs */
export const slotFacade = (scene: THREE.Object3D, slots: { x: number; text: string; icon: string; bg: string; fg?: string }[], z: number, seed: number) => {
  const stone = rubbleMaterial({ seed, light: "#d8ccb8", dark: "#a8987f", mortar: "#5e5244", repeat: [2, 2], strength: 2.4,
    courses: { rows: 9, width: [1.2, 2.4], rowVar: 0.1, joint: 0.08, round: 0.15, wobble: 0.05 } }).material;
  const H = 13, W = 16, open = 11.5, spring = 7;
  for (const s of slots) {
    const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H); sh.lineTo(-W / 2, H); sh.lineTo(-W / 2, 0);
    const hole = new THREE.Path(); hole.moveTo(-open / 2, 0); hole.lineTo(open / 2, 0); hole.lineTo(open / 2, spring); hole.absarc(0, spring, open / 2, 0, Math.PI, false); hole.lineTo(-open / 2, 0);
    sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 1, curveSegments: 20 });
    // the extrude UVs are in world units: scale them down for the stone texture
    const uv = geo.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 8, uv.getY(i) / 8);
    const a = new THREE.Mesh(geo, stone); a.position.set(s.x, 0, z - 1.1); a.castShadow = a.receiveShadow = true; scene.add(a);
    // keystone and a darker band of trim along the top
    const key = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.8, 2.6), M("#c9b89c")); key.position.set(s.x, spring + open / 2 + 0.3, z + 0.05); scene.add(key);
    bigSign(scene, s.text, s.icon, [s.x, H + 2.1, z + 1.0], W - 1.2, 3.6, s.bg, s.fg);
  }
  const x0 = Math.min(...slots.map((s) => s.x)) - W / 2, x1 = Math.max(...slots.map((s) => s.x)) + W / 2;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 1, 0.8, 3), M("#b9a888")); trim.position.set((x0 + x1) / 2, H + 0.1, z); trim.castShadow = trim.receiveShadow = true; scene.add(trim);
  // walkway planks on top with posts and a sagging rope rail
  const wood = M("#8a5f38"), woodDark = M("#5e3f22"), rope = M("#c8a870", { roughness: 1 });
  const r = rng(seed + 4);
  for (let x = x0; x < x1; x += 1.05) { const p = new THREE.Mesh(new THREE.BoxGeometry(1, 0.22, 3.4), r() < 0.5 ? wood : woodDark); p.position.set(x + 0.5, H + 0.6, z - 0.2); p.rotation.y = (r() - 0.5) * 0.03; p.receiveShadow = p.castShadow = true; scene.add(p); }
  for (let x = x0 + 0.5; x <= x1; x += 4) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.6, 6), woodDark); post.position.set(x, H + 1.9, z - 1.6); post.castShadow = true; scene.add(post);
    if (x + 4 <= x1 + 0.01) {
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, H + 3.0, z - 1.6), new THREE.Vector3(x + 2, H + 2.5, z - 1.6), new THREE.Vector3(x + 4, H + 3.0, z - 1.6));
      const rp = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.07, 5), rope); rp.castShadow = true; scene.add(rp);
    }
  }
};

/** the Hole as a shaft lined with dark blocks, cold blue mist far down (call with the pit's centre and size) */
export const holeShaft = (scene: THREE.Object3D, x: number, z: number, w: number, d: number, seed: number) => {
  const wall = rubbleMaterial({ seed, light: "#6a6460", dark: "#34302e", mortar: "#161414", repeat: [w / 6, 4], strength: 3,
    courses: { rows: 10, width: [1.2, 2.2], rowVar: 0.15, joint: 0.1, round: 0.2, wobble: 0.08 } }).material;
  const depth = 30;
  for (const [px, pz, sw, sd] of [[x - w / 2 - 0.3, z, 0.6, d], [x + w / 2 + 0.3, z, 0.6, d], [x, z - d / 2 - 0.3, w, 0.6], [x, z + d / 2 + 0.3, w, 0.6]] as const) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sw, depth, sd), wall); m.position.set(px, -depth / 2 + 0.05, pz); m.receiveShadow = true; scene.add(m);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: "#05070c" })); floor.rotation.x = -Math.PI / 2; floor.position.set(x, -depth + 0.2, z); scene.add(floor);
  // a bed of grey pebbles a stud below the rim: whoever lands in the Hole stands in it while the stone creeps up
  const bedY = -1.05, r = rng(seed + 9);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), roughRock(seed + 5, "#8a8478", "#3e3a36", 2)); bed.position.set(x, bedY - 0.3, z); bed.receiveShadow = true; scene.add(bed);
  const N = 420, peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true }), N);
  const q = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const s0 = 0.14 + r() * 0.3;
    q.compose(new THREE.Vector3(x + (r() - 0.5) * w * 0.98, bedY - s0 * 0.45, z + (r() - 0.5) * d * 0.98), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), new THREE.Vector3(s0, s0 * 0.7, s0));
    peb.setMatrixAt(i, q); peb.setColorAt(i, col.set(["#9a948a", "#7e786e", "#b0aa9e", "#6a645c"][Math.floor(r() * 4)]));
  }
  peb.castShadow = peb.receiveShadow = true; scene.add(peb);
  // half-buried stone lumps of kids who never got out (only bumps, no faces)
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5 + r() * 0.3, 10, 8), roughRock(seed + 40 + i, "#9a9284", "#4a4640", 1)); m.position.set(x + (r() - 0.5) * (w - 2), bedY, z + (r() - 0.5) * (d - 2)); m.scale.y = 0.6; m.castShadow = true; scene.add(m); }
  // cold blue mist drifting low over the pebbles
  for (let k = 0; k < 3; k++) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: "#8aa0c4", transparent: true, opacity: 0.05, depthWrite: false }));
    pl.rotation.x = -Math.PI / 2; pl.position.set(x, bedY + 0.15 + k * 0.35, z); scene.add(pl);
  }
};

// ---------------------------------------------------------------------------------------------------- backyard pieces
let BARK: THREE.CanvasTexture | null = null;
const barkTex = () => {
  if (BARK) return BARK;
  const c = document.createElement("canvas"); c.width = 128; c.height = 512; const g = c.getContext("2d")!, r = rng(11);
  g.fillStyle = "#7a5634"; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,24,12,0.35)" : "rgba(200,160,110,0.14)"; g.fillRect(r() * 128, r() * 512, 1 + r() * 3, 10 + r() * 60); }
  BARK = new THREE.CanvasTexture(c); BARK.colorSpace = THREE.SRGBColorSpace; BARK.wrapS = BARK.wrapT = THREE.RepeatWrapping; return BARK;
};
const logMat = () => new THREE.MeshStandardMaterial({ map: barkTex(), roughness: 0.9 });
/** a round log between two points, with pale cut ends */
export const log = (parent: THREE.Object3D, a: [number, number, number], b: [number, number, number], rad = 0.32) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
  const end = M("#d8b07a");
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 10, 1), [logMat(), end, end]);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
/** a log climbing frame with braces, rungs, a plank platform on top and a ladder (the backyard practice rig) */
export const logFrame = (parent: THREE.Object3D, x: number, z: number, w = 6, d = 5, h = 8) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const X = w / 2, Z = d / 2;
  for (const [cx, cz] of [[-X, -Z], [X, -Z], [-X, Z], [X, Z]]) log(g, [cx, 0, cz], [cx, h + 1, cz], 0.38);
  for (const y of [h * 0.35, h * 0.7, h]) { log(g, [-X - 0.4, y, -Z], [X + 0.4, y, -Z]); log(g, [-X - 0.4, y, Z], [X + 0.4, y, Z]); log(g, [-X, y, -Z - 0.4], [-X, y, Z + 0.4]); log(g, [X, y, -Z - 0.4], [X, y, Z + 0.4]); }
  log(g, [-X, 0.4, Z], [X, h * 0.7, Z], 0.26); log(g, [X, 0.4, Z], [-X, h * 0.7, Z], 0.26); // X brace at the front
  log(g, [-X, 0.4, -Z], [-X, h * 0.7, Z], 0.24);
  const plank = M("#9a6e44"), plank2 = M("#7e5634");
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.22, d / 7 - 0.05), i % 2 ? plank : plank2); p.position.set(0, h + 0.4, -Z + (i + 0.5) * (d / 7)); p.castShadow = p.receiveShadow = true; g.add(p); }
  for (let y = 1; y < h; y += 1.3) log(g, [X + 0.9, y, -0.8], [X + 0.9, y, 0.8], 0.12); // ladder rungs
  for (const sz of [-1, 1]) log(g, [X + 0.9, 0, sz * 0.9], [X + 0.9, h + 0.6, sz * 0.9], 0.15);
  return g;
};
let STRAW: THREE.CanvasTexture | null = null;
const strawTex = () => {
  if (STRAW) return STRAW;
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!, r = rng(21);
  g.fillStyle = "#c9a24a"; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round";
  for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, a = r() * Math.PI, l = 10 + r() * 34; g.strokeStyle = ["#e6c46a", "#b08634", "#f2d88a", "#9a7428"][Math.floor(r() * 4)]; g.lineWidth = 1 + r() * 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  STRAW = new THREE.CanvasTexture(c); STRAW.colorSpace = THREE.SRGBColorSpace; STRAW.wrapS = STRAW.wrapT = THREE.RepeatWrapping; return STRAW;
};
/** a soft heap of hay with loose straws scattered around it (a landing pad) */
export const hayPile = (parent: THREE.Object3D, x: number, z: number, rad = 3.5, seed = 3) => {
  const r = rng(seed), mat = new THREE.MeshStandardMaterial({ map: strawTex(), roughness: 1 });
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28, d = i ? r() * rad * 0.6 : 0, s = rad * (i ? 0.45 + r() * 0.3 : 0.85);
    const m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 10), mat); m.position.set(x + Math.cos(a) * d, 0, z + Math.sin(a) * d); m.scale.set(1, 0.42, 1); m.castShadow = m.receiveShadow = true; parent.add(m);
  }
  const sticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 1), M("#d8b45a"), 160), q = new THREE.Matrix4();
  for (let i = 0; i < 160; i++) { const a = r() * 6.28, d = rad * (0.6 + r() * 0.9); q.makeRotationFromEuler(new THREE.Euler(0, r() * 6.28, 0)); q.setPosition(x + Math.cos(a) * d, 0.05, z + Math.sin(a) * d); sticks.setMatrixAt(i, q); }
  sticks.receiveShadow = true; parent.add(sticks);
};
/** a layered pine */
export const pine = (parent: THREE.Object3D, x: number, z: number, h = 12, seed = 1) => {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * h / 12, 0.4 * h / 12, h * 0.4, 7), logMat()); trunk.position.y = h * 0.2; trunk.castShadow = true; g.add(trunk);
  const greens = [M("#2c5a2c"), M("#356a32"), M("#244a26")];
  for (let k = 0; k < 5; k++) { const t = k / 5, c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.32 - t * 0.05), h * 0.32, 8), greens[k % 3]); c.position.y = h * (0.3 + t * 0.15) + h * 0.1; c.rotation.y = r() * 3; c.castShadow = true; g.add(c); }
  return g;
};
/** the Peg Wall seen from town: a towering rock face full of pegs (so the wall looms over every yard) */
export const distantPegWall = (parent: THREE.Object3D, z: number, seed: number, w = 620, h = 330) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 40), groundRelief(noiseCanvas({ size: 1024, seed, dark: "#5e5246", light: "#a8987f", baseCells: 14, octaves: 6, contrast: 1.6, grain: 0.5 }), seed + 3, { repeat: [w / 70, h / 70], strength: 4, roughness: 0.95, cells: 36, cavity: 0.5 }));
  m.position.set(0, h / 2 - 2, z); parent.add(m);
  const list: CrowdPeg[] = [], r = rng(seed);
  for (let row = 0; row < 18; row++) for (let col = 0; col < 34; col++) list.push({ x: -w * 0.46 + col * (w * 0.92 / 33) + (row % 2) * 8 + (r() - 0.5) * 3, y: 30 + row * 16, z: z + 20 + 2, scale: 2.4 });
  crowdPegs(parent, list, seed + 1);
};

// ---------------------------------------------------------------------------------------------------- the family kitchen
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
/** a lived-in kitchen along the back wall (z = backZ): base and wall cabinets, a counter, a stove and a fridge, open shelves with
 *  jars and plates, a framed photo of Mom, a wall clock, a pot plant and a rug */
export const kitchenDressing = (scene: THREE.Object3D, backZ: number, leftX: number) => {
  const box = (size: [number, number, number], pos: [number, number, number], mat: THREE.Material | THREE.Material[]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat); m.position.set(...pos); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
  };
  const door = canvasTex(256, 256, (g) => {
    g.fillStyle = "#5f8a7a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#3f6458"; g.lineWidth = 10; g.strokeRect(22, 22, 212, 212);
    g.strokeStyle = "#7fae9c"; g.lineWidth = 4; g.strokeRect(40, 40, 176, 176); g.fillStyle = "#d8c49a"; g.fillRect(118, 30, 20, 40);
  });
  door.wrapS = THREE.RepeatWrapping;
  const cab = M("#5f8a7a"), top = M("#e9e2d4", { roughness: 0.45 }), wood = M("#9a6a40");
  const z = backZ + 1.3;
  // base cabinets with doors and a worktop, from the left wall to x = 4 (a gap for the stove)
  const x0 = leftX + 1.2, x1 = 5;
  const doors = door.clone(); doors.repeat.set((x1 - x0) / 2.4, 1); doors.needsUpdate = true;
  box([x1 - x0, 3.0, 2.4], [(x0 + x1) / 2, 1.5, z], [cab, cab, cab, cab, new THREE.MeshStandardMaterial({ map: doors, roughness: 0.7 }), cab]);
  box([x1 - x0 + 0.3, 0.25, 2.7], [(x0 + x1) / 2, 3.12, z + 0.1], top);
  // wall cabinets
  const up = door.clone(); up.repeat.set((x1 - x0 - 4) / 2.4, 1); up.needsUpdate = true;
  box([x1 - x0 - 4, 2.6, 1.3], [(x0 + x1) / 2 - 2, 8.2, backZ + 0.75], [cab, cab, cab, cab, new THREE.MeshStandardMaterial({ map: up, roughness: 0.7 }), cab]);
  // stove with four burners and an oven window
  const sx = x1 + 1.6;
  box([3, 3.0, 2.4], [sx, 1.5, z], [M("#d8d8d4"), M("#d8d8d4"), M("#2a2a2c"), M("#d8d8d4"),
    new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = "#e4e4e0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#222"; g.fillRect(36, 90, 184, 120); g.fillStyle = "#555"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(50 + i * 52, 40, 12, 0, 7); g.fill(); } }), roughness: 0.4 }), M("#d8d8d4")]);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.8, 16), M("#c0392b", { metalness: 0.3, roughness: 0.4 })); pot.position.set(sx - 0.5, 3.45, z); pot.castShadow = true; scene.add(pot);
  // fridge
  const fx = sx + 3.0;
  box([2.6, 7.4, 2.6], [fx, 3.7, z], [M("#eceae4", { roughness: 0.35 })]);
  box([0.15, 1.6, 0.2], [fx - 0.9, 5.4, z + 1.35], M("#9a9a9a", { metalness: 0.7, roughness: 0.3 }));
  box([0.15, 1.2, 0.2], [fx - 0.9, 2.3, z + 1.35], M("#9a9a9a", { metalness: 0.7, roughness: 0.3 }));
  // a child's drawing on the fridge
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshStandardMaterial({ map: canvasTex(128, 104, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 104); g.fillStyle = "#e33"; g.fillRect(40, 30, 30, 40); g.fillStyle = "#f5c518"; g.fillRect(44, 10, 22, 20); g.fillStyle = "#38c"; g.fillRect(0, 86, 128, 18); g.strokeStyle = "#555"; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 15); g.lineTo(110, 15); g.stroke(); }) }));
  art.position.set(fx + 0.3, 4.8, z + 1.31); art.rotation.z = 0.06; scene.add(art);
  // open shelf with jars and plates over the worktop's right end
  box([4.2, 0.2, 1.0], [x1 - 2.2, 6.4, backZ + 0.55], wood);
  const jarCols = ["#e8a33a", "#c25a3a", "#7aa04a", "#d8d0b0"];
  for (let i = 0; i < 4; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.7 + (i % 2) * 0.2, 12), M(jarCols[i], { roughness: 0.3 })); j.position.set(x1 - 3.8 + i * 0.85, 6.85, backZ + 0.6); j.castShadow = true; scene.add(j); }
  // a framed photo of Mom on the back wall, by the window side
  const photo = canvasTex(256, 320, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "#9cc8ee"); gr.addColorStop(1, "#e8d8b8"); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#3a6ab0"; g.fillRect(58, 200, 140, 120);                         // shirt
    g.fillStyle = "#f2c84b"; g.fillRect(84, 96, 88, 92);                            // head
    g.fillStyle = "#6a3e22"; g.fillRect(76, 80, 104, 30); g.fillRect(76, 80, 18, 90); g.fillRect(162, 80, 18, 90); // hair
    g.fillStyle = "#1a1a1a"; g.fillRect(104, 128, 10, 14); g.fillRect(142, 128, 10, 14);
    g.strokeStyle = "#1a1a1a"; g.lineWidth = 5; g.beginPath(); g.arc(128, 152, 16, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = "#ff6f91"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("♥", 210, 48);
  });
  const fr = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.2), [wood, wood, wood, wood, new THREE.MeshStandardMaterial({ map: photo, roughness: 0.6 }), wood]);
  fr.position.set(-1.4, 6.0, backZ + 0.15); scene.add(fr);
  const frame2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 0.2), [wood, wood, wood, wood, new THREE.MeshStandardMaterial({ map: canvasTex(180, 140, (g) => { g.fillStyle = "#7ab0d8"; g.fillRect(0, 0, 180, 140); g.fillStyle = "#8a7a68"; g.beginPath(); g.moveTo(0, 140); g.lineTo(60, 30); g.lineTo(120, 140); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(48, 52); g.lineTo(60, 30); g.lineTo(72, 52); g.fill(); g.fillStyle = "#5a9a3a"; g.fillRect(0, 120, 180, 20); }), roughness: 0.6 }), wood]);
  frame2.position.set(1.6, 6.6, backZ + 0.15); scene.add(frame2);
  // wall clock
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.15, 28), [M("#3a2a20"), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = "#fbf6ea"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 74); g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillStyle = "#222"; g.fillRect(64 + Math.cos(a) * 52 - 2, 64 + Math.sin(a) * 52 - 2, 4, 4); } }) }), M("#3a2a20")]);
  clock.rotation.x = Math.PI / 2; clock.position.set(4.2, 9.6, backZ + 0.2); scene.add(clock);
  // a pot plant on the worktop and a striped rug on the floor
  const potp = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.8, 12), M("#b8643a")); potp.position.set(leftX + 2.4, 3.65, z); scene.add(potp);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), M(i % 2 ? "#4f8a3a" : "#3f7a2e")); l.scale.set(0.6, 1.6, 0.6); l.position.set(leftX + 2.4 + Math.cos(i) * 0.35, 4.5 + (i % 3) * 0.2, z + Math.sin(i) * 0.35); l.rotation.z = Math.cos(i) * 0.5; scene.add(l); }
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshStandardMaterial({ map: canvasTex(256, 160, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ["#b84a3a", "#e8c070", "#3a6a8a", "#e8e0d0"][i % 4]; g.fillRect(0, i * 20, 256, 20); } }), roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(-2, 0.03, 0); rug.receiveShadow = true; scene.add(rug);
};

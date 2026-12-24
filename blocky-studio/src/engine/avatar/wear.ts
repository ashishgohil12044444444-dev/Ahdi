// 3D clothes: real geometry layered over the blocky body, so a hoodie has a hood, a pocket and strings that stand off the
// cloth, jeans roll up over chunky sneakers, a headset sits on the head. The body keeps its proportions; every piece is
// parented to the part it is sewn to (torso, an arm, a leg, the head), so it follows every pose.
// Avatar frame: feet at y 0, facing +Z, "L" = +X. Torso y 2..4, x ±1, z ±0.5. Arms hang from the shoulder pivots at
// (±1, 4, 0) and span y -2..0 below them; legs hang from the hips at (±0.5, 2, 0) and span y -2..0; the head group sits
// on the torso with its origin at the base of the head (head radius 0.6, 1.2 tall).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { CharacterDef } from "../../schema/cast";
import { fieldFromCanvas, normalCanvas } from "../tex/relief";
import { rng } from "../core/rng";

export type WearParts = { lean: THREE.Group; head: THREE.Group; shoulder: Record<"L" | "R", THREE.Group>; hip: Record<"L" | "R", THREE.Group> };
type Wear = NonNullable<CharacterDef["wear"]>;

const geo = new Map<string, THREE.BufferGeometry>();
/** a rounded box (cached): fabric edges are soft, never knife-sharp */
export const rbox = (w: number, h: number, d: number, r = 0.06, seg = 2) => {
  const k = `r${w},${h},${d},${r},${seg}`;
  if (!geo.has(k)) geo.set(k, new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) / 2 - 1e-3)));
  return geo.get(k)!;
};
const box = (w: number, h: number, d: number) => { const k = `b${w},${h},${d}`; if (!geo.has(k)) geo.set(k, new THREE.BoxGeometry(w, h, d)); return geo.get(k)!; };
const cyl = (r0: number, r1: number, h: number, n = 12) => { const k = `c${r0},${r1},${h},${n}`; if (!geo.has(k)) geo.set(k, new THREE.CylinderGeometry(r0, r1, h, n)); return geo.get(k)!; };

// ---- fabric relief (normal maps), made once
let KNIT: THREE.Texture | null = null, RIB: THREE.Texture | null = null, TWILL: THREE.Texture | null = null;
const normalTex = (draw: (g: CanvasRenderingContext2D, s: number) => void, strength: number, s = 128) => {
  const c = document.createElement("canvas"); c.width = c.height = s;
  const g = c.getContext("2d")!; g.fillStyle = "#808080"; g.fillRect(0, 0, s, s); draw(g, s);
  const t = new THREE.CanvasTexture(normalCanvas(fieldFromCanvas(c), strength));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
};
const speckle = (g: CanvasRenderingContext2D, s: number, seed: number, n: number, a: number) => {
  const r = rng(seed); for (let k = 0; k < n; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${a})`; g.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 2); }
};
/** fine jersey knit: tight vertical wales */
export const knitNormal = () => KNIT ??= normalTex((g, s) => {
  for (let x = 0; x < s; x += 4) { g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(x, 0, 2, s); }
  for (let y = 0; y < s; y += 3) { g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(0, y, s, 1); }
  speckle(g, s, 11, 900, 0.12);
}, 1.2);
/** ribbed cuffs and waistbands: deep vertical ribs */
export const ribNormal = () => RIB ??= normalTex((g, s) => {
  for (let x = 0; x < s; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, "#202020"); gr.addColorStop(0.5, "#f0f0f0"); gr.addColorStop(1, "#202020"); g.fillStyle = gr; g.fillRect(x, 0, 8, s); }
}, 2.2);
/** denim twill: fine diagonal lines */
export const twillNormal = () => TWILL ??= normalTex((g, s) => {
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 1.5;
  for (let k = -s; k < s * 2; k += 5) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + s, s); g.stroke(); }
  speckle(g, s, 23, 700, 0.14);
}, 1.1);

const shade = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const cloth = (color: string, o: { rib?: boolean; twill?: boolean; repeat?: number; rough?: number } = {}) => {
  const n = o.rib ? ribNormal() : o.twill ? twillNormal() : knitNormal();
  const t = n.clone(); t.needsUpdate = true; t.repeat.set(o.repeat ?? 2, o.repeat ?? 2);
  return new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.9, metalness: 0, normalMap: t, normalScale: new THREE.Vector2(0.7, 0.7) });
};
const plain = (color: string, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const glowM = (color: string, k = 2.2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.4 });

export function buildWear(w: Wear, P: WearParts, def?: CharacterDef) {
  const put = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, shadow = true) => {
    const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = shadow; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const sides = [["L", 1], ["R", -1]] as const;

  if (w.puffer) { // quilted bands round the body and down each arm, glossy nylon
    const pm = cloth(w.puffer, { rough: 0.5, repeat: 1 });
    for (let k = 0; k < 4; k++) put(P.lean, rbox(2.18, 0.58, 1.18, 0.25, 3), pm, 0, 2.28 + k * 0.49, 0);
    for (const [s, sx] of sides) for (let k = 0; k < 3; k++) put(P.shoulder[s], rbox(1.16, 0.68, 1.16, 0.27, 3), pm, sx * 0.5, -0.37 - k * 0.6, 0);
  }
  if (w.hood) { // the hood lies on the upper back; a thick roll of it circles the neck, open at the front
    const hm = cloth(w.hood), lining = plain(shade(w.hood, 0.45), 0.95);
    const roll = put(P.lean, new THREE.TorusGeometry(0.7, 0.17, 10, 30, Math.PI * 1.36), hm, 0, 4.07, -0.04);
    roll.rotation.set(-Math.PI / 2, 0, -0.18 * Math.PI);
    put(P.lean, rbox(1.5, 1.12, 0.26, 0.11), hm, 0, 3.48, w.puffer ? -0.74 : -0.64, 0.1);
    put(P.lean, rbox(1.18, 0.2, 0.14, 0.06), lining, 0, 3.98, w.puffer ? -0.8 : -0.69, 0.1);
    put(P.lean, rbox(0.52, 0.52, 0.22, 0.09), hm, 0, 2.98, w.puffer ? -0.72 : -0.62, 0, 0, Math.PI / 4); // the hood's point
  }
  if (w.collar) { // a stand-up collar: an open cylinder of cloth, gap at the front
    const g = new THREE.CylinderGeometry(0.74, 0.8, 0.42, 30, 1, true, 0.42, Math.PI * 2 - 0.84);
    const m = cloth(w.collar); m.side = THREE.DoubleSide;
    put(P.lean, g, m, 0, 4.16, -0.02);
  }
  if (w.strings) { // drawstrings with metal aglets
    const cord = plain(w.strings, 0.8), tip = plain("#c8ccd4", 0.3, 0.8);
    for (const [, sx] of sides) {
      put(P.lean, cyl(0.035, 0.035, 0.74), cord, sx * 0.2, 3.64, w.puffer ? 0.64 : 0.545, 0.05, 0, sx * 0.05, false);
      put(P.lean, cyl(0.05, 0.05, 0.13), tip, sx * 0.218, 3.24, w.puffer ? 0.66 : 0.565, 0.05, 0, sx * 0.05, false);
    }
  }
  if (w.pocket) { // kangaroo pocket: a padded trapezoid with slanted side openings
    const s = new THREE.Shape(); s.moveTo(-0.72, 0); s.lineTo(0.72, 0); s.lineTo(0.5, 0.62); s.lineTo(-0.5, 0.62); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 2 });
    const pm = cloth(w.pocket); (pm.normalMap as THREE.Texture).repeat.set(1.4, 1.4);
    put(P.lean, g, pm, 0, 2.27, 0.475);
    const slit = plain(shade(w.pocket, 0.35), 0.95);
    for (const [, sx] of sides) put(P.lean, box(0.05, 0.6, 0.03), slit, sx * 0.6, 2.58, 0.585, 0, 0, sx * 0.34, false);
    const st = plain(shade(w.pocket, 1.5), 0.9); // stitched top edge
    put(P.lean, box(0.98, 0.025, 0.02), st, 0, 2.84, 0.585, 0, 0, 0, false);
  }
  if (w.zip) { // a raised zip tape with teeth and a pull
    const zm = plain(w.zip, 0.35, 0.7), tape = plain("#1a1a1e", 0.8);
    put(P.lean, box(0.13, 1.8, 0.03), tape, 0, 3.02, 0.512, 0, 0, 0, false);
    for (let k = 0; k < 18; k++) put(P.lean, box(0.08, 0.04, 0.03), zm, (k % 2 ? 0.012 : -0.012), 2.2 + k * 0.095, 0.528, 0, 0, 0, false);
    put(P.lean, box(0.12, 0.24, 0.04), zm, 0, 3.66, 0.55, 0.1, 0, 0, false);
  }
  if (w.hem) put(P.lean, rbox(2.09, 0.26, 1.09, 0.06), cloth(w.hem, { rib: true, repeat: 3 }), 0, 2.13, 0);
  if (w.cuffs) for (const [s, sx] of sides) put(P.shoulder[s], rbox(1.08, 0.26, 1.08, 0.06), cloth(w.cuffs, { rib: true, repeat: 2 }), sx * 0.5, -1.84, 0);
  if (w.watch) { // strap round the left wrist, a glowing face on the outside
    put(P.shoulder.L, rbox(1.05, 0.15, 1.05, 0.04), plain("#141418", 0.6), 0.5, -1.62, 0, 0, 0, 0, false);
    put(P.shoulder.L, rbox(0.06, 0.3, 0.34, 0.02), plain(w.watch, 0.3, 0.7), 1.04, -1.62, 0, 0, 0, 0, false);
    put(P.shoulder.L, box(0.02, 0.22, 0.26), glowM("#7ad8ff", 1.2), 1.075, -1.62, 0, 0, 0, 0, false);
  }
  if (w.backpack) {
    const bm = cloth(w.backpack, { rough: 0.7 }), dark = plain(shade(w.backpack, 0.5), 0.8);
    const back = w.puffer ? -0.62 : -0.5;
    put(P.lean, rbox(1.4, 1.5, 0.5, 0.16, 3), bm, 0, 3.05, back - 0.25);
    put(P.lean, rbox(1.0, 0.6, 0.2, 0.08), bm, 0, 2.62, back - 0.56);
    put(P.lean, box(0.9, 0.03, 0.03), dark, 0, 2.95, back - 0.67, 0, 0, 0, false);
    for (const [, sx] of sides) { // straps over the shoulders and down the chest
      put(P.lean, box(0.18, 0.1, 1.1), dark, sx * 0.52, 4.03, 0, 0, 0, 0, false);
      put(P.lean, box(0.18, 1.3, 0.06), dark, sx * 0.52, 3.38, w.puffer ? 0.62 : 0.53, 0, 0, 0, false);
    }
  }
  if (w.belt) {
    const lm = plain(w.belt.color, 0.55), metal = plain(w.belt.buckle ?? "#c8c8d0", 0.3, 0.8);
    put(P.lean, rbox(2.05, 0.17, 1.05, 0.04), lm, 0, 2.04, 0, 0, 0, 0, false);
    put(P.lean, box(0.34, 0.24, 0.05), metal, 0, 2.04, 0.54, 0, 0, 0, false);
    put(P.lean, box(0.2, 0.1, 0.06), lm, 0, 2.04, 0.55, 0, 0, 0, false);
    for (const x of [-0.75, 0.75]) put(P.lean, box(0.08, 0.24, 0.05), lm, x, 2.04, 0.53, 0, 0, 0, false); // belt loops
  }
  if (w.cargo) for (const [s, sx] of sides) { // a bellows pocket on the outside of each thigh, with a flap and a snap
    const cm = cloth(w.cargo, { twill: true, repeat: 1 });
    put(P.hip[s], rbox(0.1, 0.52, 0.58, 0.03), cm, sx * 0.51, -0.98, 0);
    put(P.hip[s], rbox(0.12, 0.15, 0.62, 0.03), cloth(shade(w.cargo, 0.85), { twill: true, repeat: 1 }), sx * 0.53, -0.7, 0);
    put(P.hip[s], cyl(0.04, 0.04, 0.03, 8), plain("#b8b8c0", 0.3, 0.8), sx * 0.6, -0.72, 0, 0, 0, Math.PI / 2, false);
  }
  if (w.rolled) for (const [s] of sides) put(P.hip[s], rbox(1.04, 0.22, 1.06, 0.07), cloth(w.rolled, { twill: true, repeat: 1 }), 0, -1.4, 0);
  if (w.shoes) { // chunky sneakers: a padded upper, a rounded toe box, a thick sole, laces, a tongue and a heel tab
    const up = cloth(w.shoes.color, { rough: 0.6, repeat: 1 }), sole = plain(w.shoes.sole ?? "#f2f0ea", 0.75);
    const lace = plain(w.shoes.laces ?? "#f8f8f8", 0.8), stripe = plain(w.shoes.stripe ?? shade(w.shoes.color, 0.6), 0.6);
    for (const [s, sx] of sides) {
      const H = P.hip[s];
      put(H, rbox(1.06, 0.5, 1.14, 0.12, 3), up, 0, -1.76, 0.04);
      put(H, rbox(1.0, 0.32, 0.5, 0.14, 3), up, 0, -1.86, 0.5);
      put(H, rbox(1.12, 0.15, 1.44, 0.05), sole, 0, -1.955, 0.13);
      put(H, rbox(0.44, 0.24, 0.08, 0.03), up, 0, -1.46, 0.56, -0.25, 0, 0, false);
      for (let k = 0; k < 2; k++) put(H, box(0.48, 0.045, 0.05), lace, 0, -1.57 - k * 0.075, 0.625, 0, 0, 0, false);
      put(H, box(0.04, 0.1, 0.62), stripe, sx * 0.535, -1.78, 0.06, 0.35, 0, 0, false);
      put(H, rbox(0.34, 0.22, 0.08, 0.03), stripe, 0, -1.56, -0.55, 0, 0, 0, false);
    }
  }
  if (w.headset) { // over-ear gaming headset: band over the top, padded cups, glowing rings, a mic boom on the left
    const hm = plain(w.headset.color, 0.45, 0.15), pad = plain("#16161a", 0.95), gm = glowM(w.headset.glow ?? "#3ad8ff", 1.1);
    put(P.head, new THREE.TorusGeometry(0.76, 0.075, 8, 36, Math.PI), hm, 0, 0.6, -0.02);
    put(P.head, new THREE.TorusGeometry(0.69, 0.06, 6, 30, Math.PI * 0.7), pad, 0, 0.6, -0.02, 0, 0, Math.PI * 0.15, false);
    for (const [, sx] of sides) {
      put(P.head, cyl(0.31, 0.33, 0.22, 24), hm, sx * 0.73, 0.56, 0, 0, 0, Math.PI / 2);
      put(P.head, new THREE.TorusGeometry(0.25, 0.075, 8, 20), pad, sx * 0.62, 0.56, 0, 0, Math.PI / 2, 0, false);
      put(P.head, new THREE.TorusGeometry(0.23, 0.032, 6, 28), gm, sx * 0.85, 0.56, 0, 0, Math.PI / 2, 0, false);
      put(P.head, box(0.09, 0.34, 0.12), hm, sx * 0.76, 0.86, 0, 0, 0, 0, false);
    }
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.8, 0.48, 0.12), new THREE.Vector3(0.74, 0.34, 0.44), new THREE.Vector3(0.44, 0.28, 0.66)]);
    put(P.head, new THREE.TubeGeometry(curve, 16, 0.035, 6), hm, 0, 0, 0, 0, 0, 0, false);
    put(P.head, new THREE.SphereGeometry(0.08, 12, 8), pad, 0.4, 0.28, 0.69, 0, 0, 0, false);
  }

  // ---- "Unseen": heavier everyday clothes for a night commute ------------------------------------------------------
  const zf = w.coat ? 0.6 : 0.5; // the front surface (a coat stands off the body)
  /** a thin stitched line (a tube) through points in a part's frame */
  const seam = (parent: THREE.Object3D, pts: [number, number, number][], m: THREE.Material, r = 0.014) =>
    put(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 18, r, 5), m, 0, 0, 0, 0, 0, 0, false);
  /** a strap or band: a box laid from a to b */
  const strap = (parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, wdt: number, th: number, m: THREE.Material) => {
    const mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
    const mesh = put(parent, box(wdt, len, th), m, mid.x, mid.y, mid.z, 0, 0, 0, false);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return mesh;
  };
  if (w.stitch) { // jeans: curved front pockets, side seams, a coin pocket, back pocket patches with a stitched V
    const th = plain(w.stitch, 0.8), legC = def?.outfit.legs.color ?? "#3d5f92";
    const patch = cloth(shade(legC, 0.92), { twill: true, repeat: 1 });
    for (const [s, sx] of sides) {
      const H = P.hip[s];
      seam(H, [[sx * 0.06, -0.03, 0.505], [sx * 0.2, -0.3, 0.505], [sx * 0.47, -0.44, 0.505]], th);
      put(H, box(0.012, 1.7, 0.03), th, sx * 0.49, -1.0, 0.0, 0, 0, 0, false);
      put(H, rbox(0.42, 0.48, 0.03, 0.02), patch, sx * 0.04, -0.36, -0.505);
      seam(H, [[sx * -0.15, -0.16, -0.525], [sx * 0.04, -0.3, -0.525], [sx * 0.23, -0.16, -0.525]], th, 0.011);
    }
    put(P.hip.R, box(0.22, 0.012, 0.02), th, -0.28, -0.16, 0.51, 0, 0, 0, false); // coin pocket
    put(P.hip.R, box(0.012, 0.18, 0.02), th, -0.39, -0.25, 0.51, 0, 0, 0, false);
  }
  if (w.cardigan) { // V neck over a collared shirt, the placket's edge trim, buttons, two patch pockets
    const shirt = plain(w.cardigan.shirt, 0.85), torsoC = def?.outfit.torso.color ?? "#6a5a44";
    const trim = cloth(shade(torsoC, 0.85), { rib: true, repeat: 1 }), btn = plain(w.cardigan.buttons ?? "#3a2a1e", 0.4, 0.1);
    const v = new THREE.Shape(); v.moveTo(-0.34, 0); v.lineTo(0.34, 0); v.lineTo(0, -0.78); v.closePath();
    put(P.lean, new THREE.ShapeGeometry(v), shirt, 0, 4.0, 0.506, 0, 0, 0, false);
    for (const [, sx] of sides) {
      const c = new THREE.Shape(); c.moveTo(0, 0); c.lineTo(sx * 0.36, 0.02); c.lineTo(sx * 0.2, -0.3); c.closePath();
      put(P.lean, new THREE.ExtrudeGeometry(c, { depth: 0.03, bevelEnabled: false }), shirt, sx * 0.02, 3.99, 0.51, 0.18, 0, 0, false);
      strap(P.lean, new THREE.Vector3(sx * 0.36, 4.0, 0.515), new THREE.Vector3(0, 3.2, 0.515), 0.12, 0.03, trim);
      put(P.lean, rbox(0.5, 0.46, 0.04, 0.02), cloth(torsoC, { repeat: 1 }), sx * 0.58, 2.55, 0.51);
      put(P.lean, box(0.5, 0.08, 0.05), trim, sx * 0.58, 2.76, 0.515, 0, 0, 0, false);
    }
    put(P.lean, box(0.13, 1.16, 0.03), trim, 0, 2.62, 0.515, 0, 0, 0, false);
    for (const y of [2.3, 2.6, 2.9, 3.18]) put(P.lean, cyl(0.055, 0.055, 0.04, 10), btn, 0, y, 0.535, Math.PI / 2, 0, 0, false);
  }
  if (w.coat) { // an open overcoat: the inner top shows between the front panels
    const C = w.coat, cm = cloth(C.color, { repeat: 3, rough: 0.95 }), lin = plain(C.lining ?? shade(C.color, 0.55), 0.9);
    const dark = cloth(shade(C.color, 0.82), { repeat: 2, rough: 0.95 }), btn = plain(C.buttons ?? "#1a1614", 0.35, 0.2);
    put(P.lean, rbox(2.18, 2.1, 0.2, 0.08), cm, 0, 3.0, -0.5);                       // back
    for (const [s, sx] of sides) {
      put(P.lean, rbox(0.2, 2.1, 1.2, 0.08), cm, sx * 1.0, 3.0, 0);                      // side
      put(P.lean, rbox(0.86, 2.1, 0.2, 0.08), cm, sx * 0.67, 3.0, 0.5);                  // front panel
      put(P.lean, rbox(0.82, 0.16, 1.2, 0.06), cm, sx * 0.68, 4.0, 0);                   // shoulder yoke
      put(P.lean, box(0.06, 2.02, 0.22), lin, sx * 0.25, 3.0, 0.5, 0, 0, 0, false);      // lining at the opening
      // notch lapel, then the collar above it
      put(P.lean, rbox(0.34, 1.04, 0.07, 0.03), dark, sx * 0.43, 3.5, 0.62, -0.06, 0, -sx * 0.32);
      put(P.lean, rbox(0.3, 0.3, 0.07, 0.03), dark, sx * 0.55, 3.98, 0.6, -0.1, 0, -sx * 0.95);
      put(P.lean, rbox(0.5, 0.13, 0.07, 0.03), dark, sx * 0.66, 2.42, 0.61);             // pocket flap
      put(P.lean, box(0.46, 0.02, 0.02), lin, sx * 0.66, 2.35, 0.6, 0, 0, 0, false);
      // sleeves over the arms with a turned-back cuff (the hand and a little wrist show below)
      put(P.shoulder[s], rbox(1.12, 1.72, 1.12, 0.1), cm, sx * 0.5, -0.86, 0);
      put(P.shoulder[s], rbox(1.16, 0.22, 1.16, 0.06), dark, sx * 0.5, -1.62, 0);
      for (let k = 0; k < 2; k++) put(P.shoulder[s], cyl(0.045, 0.045, 0.03, 8), btn, sx * 0.5 + sx * 0.585, -1.62, 0.25 - k * 0.16, 0, 0, Math.PI / 2, false);
      // the skirt hangs from the hips and swings with each leg (one side a hair deeper: no flicker where they meet)
      const Ls = 1.05 * (C.length ?? 1);
      put(P.hip[s], rbox(1.04, Ls, s === "L" ? 1.16 : 1.13, 0.09), cm, 0, -Ls / 2 + 0.04, 0);
      put(P.hip[s], box(1.0, 0.05, s === "L" ? 1.17 : 1.14), dark, 0, -Ls + 0.08, 0, 0, 0, 0, false); // hem
    }
    put(P.lean, rbox(1.3, 0.36, 0.16, 0.05), dark, 0, 4.12, -0.5, -0.3, 0, 0);          // collar behind the neck
    for (const y of [2.35, 2.8, 3.25]) {
      put(P.lean, cyl(0.075, 0.075, 0.05, 12), btn, -0.42, y, 0.61, Math.PI / 2, 0, 0, false);
      put(P.lean, box(0.16, 0.025, 0.02), lin, 0.42, y, 0.605, 0, 0, 0, false);         // buttonholes
    }
    put(P.lean, box(0.34, 0.05, 0.03), dark, 0.7, 3.42, 0.605, 0, 0, 0, false);         // breast welt
    if (C.belt) {
      const bm = cloth(shade(C.color, 0.9), { repeat: 1 });
      put(P.lean, box(2.24, 0.18, 0.08), bm, 0, 2.32, -0.62, 0, 0, 0, false);
      for (const [, sx] of sides) { put(P.lean, box(0.08, 0.18, 1.22), bm, sx * 1.12, 2.32, 0, 0, 0, 0, false); put(P.lean, box(0.62, 0.17, 0.06), bm, sx * 0.72, 2.32, 0.63, 0, 0, 0, false); }
      put(P.lean, box(0.15, 0.7, 0.05), bm, 0.5, 1.98, 0.64, 0, 0, 0.12, false);
      put(P.lean, box(0.15, 0.55, 0.05), bm, 0.33, 2.04, 0.66, 0, 0, -0.1, false);
    }
  }
  if (w.scarf) { // wrapped twice, two ends down the chest
    const sm = cloth(w.scarf.color, { rib: true, repeat: 1.5 }), st = cloth(w.scarf.stripe ?? shade(w.scarf.color, 0.6), { rib: true, repeat: 1 });
    // both turns sit low on the collar and dip at the front, so the mouth stays clear in a close shot
    put(P.lean, new THREE.TorusGeometry(0.7, 0.15, 10, 32), sm, 0, 3.92, 0.03, Math.PI / 2 + 0.08, 0, 0);
    put(P.lean, new THREE.TorusGeometry(0.64, 0.1, 10, 32), sm, 0, 4.02, 0.01, Math.PI / 2 + 0.1, 0, 0.06);
    const ends: [number, number, number, number, number][] = [[0.36, 3.3, zf + 0.14, 1.3, 0.06], [0.02, 3.5, zf + 0.18, 0.95, -0.16]];
    for (const [x, y, z, h, rz] of ends) {
      const e = new THREE.Group(); e.position.set(x, y, z); e.rotation.set(-0.06, 0, rz); P.lean.add(e);
      put(e, rbox(0.42, h, 0.13, 0.05), sm, 0, 0, 0);
      for (const k of [0, 1]) put(e, box(0.43, 0.07, 0.14), st, 0, -h / 2 + 0.16 + k * 0.13, 0, 0, 0, 0, false);
      for (let k = 0; k < 6; k++) put(e, box(0.035, 0.17, 0.035), sm, -0.18 + k * 0.072, -h / 2 - 0.07, 0, 0, 0, 0, false);
    }
  }
  if (w.satchel) { // a messenger bag riding on the lower back, the strap over the left shoulder and across the chest
    const lm = plain(w.satchel, 0.55), dark = plain(shade(w.satchel, 0.6), 0.6), metal = plain("#b8a888", 0.3, 0.8);
    const zb = zf + 0.04;
    strap(P.lean, new THREE.Vector3(0.74, 4.06, zb), new THREE.Vector3(-0.86, 2.25, zb), 0.17, 0.05, dark);
    strap(P.lean, new THREE.Vector3(0.74, 4.06, -zb), new THREE.Vector3(-0.3, 2.75, -zb - 0.12), 0.17, 0.05, dark);
    put(P.lean, box(0.17, 0.06, zb * 2), dark, 0.74, 4.08, 0, 0, 0, 0, false);
    put(P.lean, box(0.22, 0.16, 0.06), metal, 0.42, 3.7, zb + 0.02, 0, 0, 0.84, false); // strap buckle
    const bag = new THREE.Group(); bag.position.set(-0.32, 2.42, -zb - 0.24); bag.rotation.z = 0.08; P.lean.add(bag);
    put(bag, rbox(1.05, 0.78, 0.34, 0.08), lm, 0, 0, 0);
    put(bag, rbox(1.08, 0.5, 0.06, 0.03), dark, 0, 0.16, -0.19, 0.05);
    for (const x of [-0.25, 0.25]) put(bag, box(0.1, 0.22, 0.04), metal, x, -0.08, -0.22, 0, 0, 0, false);
  }
  if (w.bandage) { // first aid: gauze round the head with a tied tail at the back, a crossed plaster on the cheek, a wrapped forearm
    const gz = plain(w.bandage.color ?? "#f4f2ec", 0.95), pl = plain("#e8b890", 0.8);
    if (w.bandage.head !== false) {
      put(P.head, cyl(0.665, 0.665, 0.26, 28), gz, 0, 1.0, 0, 0.06, 0, 0.06);
      put(P.head, rbox(0.22, 0.34, 0.08, 0.03), gz, 0.12, 0.86, -0.68, 0.3, 0, 0.5); put(P.head, rbox(0.22, 0.3, 0.08, 0.03), gz, -0.1, 0.84, -0.68, 0.3, 0, -0.6);
    }
    if (w.bandage.cheek) for (const a of [0.5, -0.5]) put(P.head, box(0.36, 0.13, 0.03), pl, -0.3, 0.4, 0.615, 0, 0, a, false);
    if (w.bandage.arm) { put(P.shoulder.L, rbox(1.08, 0.7, 1.08, 0.08), gz, 0.5, -1.35, 0); for (const y of [-1.15, -1.55]) put(P.shoulder.L, box(1.1, 0.04, 1.1), plain("#d8d4c8", 0.95), 0.5, y, 0, 0, 0, 0, false); }
  }
  if (w.foam) { // a heap of shampoo foam on the head and a few bubbles on the shoulders
    const fm = new THREE.MeshStandardMaterial({ color: w.foam, roughness: 0.55 }), r = rng(77);
    for (let k = 0; k < 16; k++) { const a = r() * Math.PI * 2, d = r() * 0.5, s = 0.18 + r() * 0.2; put(P.head, new THREE.SphereGeometry(s, 10, 8), fm, Math.cos(a) * d, 1.12 + r() * 0.35 - d * 0.3, Math.sin(a) * d); }
    for (let k = 0; k < 6; k++) { const s = 0.1 + r() * 0.12; put(P.lean, new THREE.SphereGeometry(s, 8, 6), fm, (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.35), 4.02 + r() * 0.1, -0.2 + r() * 0.5); }
  }
  if (w.swimCap) { const cm = plain(w.swimCap, 0.35); const cap = put(P.head, new THREE.SphereGeometry(0.68, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cm, 0, 0.62, 0); cap.scale.set(1, 0.95, 1.02); put(P.head, cyl(0.685, 0.685, 0.12, 28), cm, 0, 0.64, 0); }
  if (w.headphones) { // plain headphones: on the ears, or resting round the neck
    const hm = plain(w.headphones.color, 0.45, 0.15), pad = plain("#18181c", 0.95);
    if (w.headphones.neck) {
      put(P.lean, new THREE.TorusGeometry(0.68, 0.07, 8, 32, Math.PI), hm, 0, 4.12, -0.05, -Math.PI / 2, 0, 0);
      for (const [, sx] of sides) { put(P.lean, cyl(0.3, 0.3, 0.2, 22), hm, sx * 0.62, 4.16, 0.22, 0.25, 0, sx * 0.5); put(P.lean, cyl(0.24, 0.24, 0.06, 18), pad, sx * 0.58, 4.26, 0.24, 0.25, 0, sx * 0.5, false); }
    } else {
      put(P.head, new THREE.TorusGeometry(0.76, 0.07, 8, 36, Math.PI), hm, 0, 0.6, -0.02);
      for (const [, sx] of sides) { put(P.head, cyl(0.31, 0.33, 0.22, 24), hm, sx * 0.73, 0.56, 0, 0, 0, Math.PI / 2); put(P.head, new THREE.TorusGeometry(0.25, 0.075, 8, 20), pad, sx * 0.62, 0.56, 0, 0, Math.PI / 2, 0, false); }
    }
  }
}

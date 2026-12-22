// The grandma story: everyday things that get thrown, hauled, lifted and swung. Each builder makes the object with Y up and its
// origin where noted (most at the bottom centre). They are added to the "thing" effect (keyed position and rotation) and, wrapped
// for a fist, to the hand props (see GRANDMA_HAND). Also: a rope between keyed points, a lightning bolt, falling rocks.
import * as THREE from "three";
import { hash01, rng } from "../core/rng";
import { vfx } from "./index";
import { THINGS } from "./rocky";

const d2r = Math.PI / 180;
const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const GLASS = () => new THREE.MeshStandardMaterial({ color: "#dcecf4", transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.1, depthWrite: false });
type V3 = [number, number, number];
const add = <T extends THREE.Object3D>(g: THREE.Object3D, o: T, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) => {
  o.position.set(...pos); o.rotation.set(rot[0], rot[1], rot[2]); o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
const B = (g: THREE.Object3D, s: V3, pos: V3, m: THREE.Material, rot: V3 = [0, 0, 0]) => add(g, new THREE.Mesh(new THREE.BoxGeometry(...s), m), pos, rot);
const C = (g: THREE.Object3D, r: number, h: number, pos: V3, m: THREE.Material, o: { rTop?: number; seg?: number; rot?: V3; open?: boolean } = {}) =>
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(o.rTop ?? r, r, h, o.seg ?? 18, 1, o.open ?? false), m), pos, o.rot ?? [0, 0, 0]);
const S = (g: THREE.Object3D, r: number, pos: V3, m: THREE.Material, sc: V3 = [1, 1, 1], seg = 16) => { const k = add(g, new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m), pos); k.scale.set(...sc); return k; };
const T = (g: THREE.Object3D, R: number, r: number, pos: V3, m: THREE.Material, rot: V3 = [0, 0, 0], arc = Math.PI * 2) => add(g, new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, 28, arc), m), pos, rot);
const cv = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const cache = new Map<string, THREE.Texture>();
const tx = (k: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => { let t = cache.get(k); if (!t) { t = cv(w, h, draw); cache.set(k, t); } return t; };
const face = (g: THREE.Object3D, map: THREE.Texture, w: number, h: number, pos: V3, rotY = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.8, transparent: true })); m.position.set(...pos); m.rotation.y = rotY; g.add(m); return m;
};

// ---------------------------------------------------------------- the things
export const G: Record<string, (color?: string) => THREE.Object3D> = {
  /** a stuffed bunny (sitting, 0.9 tall), origin at the bottom */
  bunny: (color) => {
    const g = new THREE.Group(), fur = M(color ?? "#f2c8d8", { roughness: 0.95 }), inner = M("#f8e8ee", { roughness: 0.95 }), ink = M("#2a1a20");
    S(g, 0.32, [0, 0.3, 0], fur, [1, 0.95, 0.9]); S(g, 0.26, [0, 0.72, 0.02], fur);
    for (const sx of [-1, 1]) {
      S(g, 0.08, [sx * 0.11, 1.08, 0], fur, [1, 3.2, 0.6]).rotation.z = -sx * 0.18; S(g, 0.05, [sx * 0.11, 1.08, 0.04], inner, [1, 2.8, 0.5]).rotation.z = -sx * 0.18;
      S(g, 0.04, [sx * 0.09, 0.78, 0.23], ink); S(g, 0.1, [sx * 0.2, 0.08, 0.16], fur, [1, 0.7, 1.4]); S(g, 0.08, [sx * 0.3, 0.38, 0.08], fur, [0.8, 1.4, 0.8]);
    }
    S(g, 0.05, [0, 0.69, 0.26], M("#e86a8a")); S(g, 0.15, [0, 0.28, 0.24], inner, [1, 1.1, 0.4]); S(g, 0.1, [0, 0.22, -0.3], M("#ffffff", { roughness: 1 }));
    return g;
  },
  /** a thin golden crepe, origin at the centre */
  crepe: () => { const g = new THREE.Group(); const m = C(g, 0.75, 0.04, [0, 0, 0], M("#e8b860", { roughness: 0.9 }), { seg: 24 }); m.scale.z = 0.96; C(g, 0.5, 0.045, [0.1, 0, 0.05], M("#d89a48", { roughness: 0.9 }), { seg: 16 }); return g; },
  pancake: () => { const g = new THREE.Group(); C(g, 0.5, 0.14, [0, 0, 0], M("#d8a050", { roughness: 0.9 }), { seg: 20 }); C(g, 0.45, 0.02, [0, 0.075, 0], M("#b87830"), { seg: 20 }); return g; },
  plate: () => { const g = new THREE.Group(); C(g, 0.72, 0.06, [0, 0.03, 0], M("#f6f4ee", { roughness: 0.35 }), { rTop: 0.8, seg: 24 }); T(g, 0.7, 0.03, [0, 0.07, 0], M("#4a7ab8"), [Math.PI / 2, 0, 0]); return g; },
  glass: () => { const g = new THREE.Group(); C(g, 0.2, 0.55, [0, 0.28, 0], GLASS(), { rTop: 0.23 }); C(g, 0.19, 0.3, [0, 0.16, 0], M("#f4f4f8", { roughness: 0.3 }), { rTop: 0.2 }); return g; },
  /** a milk carton, origin at the bottom */
  milk: () => {
    const g = new THREE.Group(), lab = tx("milk", 128, 256, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a6ad8"; c.fillRect(0, h * 0.55, w, h * 0.45); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(w * 0.3, h * 0.6, 26, 0, 7); c.arc(w * 0.75, h * 0.62, 30, 0, 7); c.fill(); c.fillStyle = "#2a6ad8"; c.font = "900 44px Arial"; c.textAlign = "center"; c.fillText("MILK", w / 2, h * 0.35); });
    const m = new THREE.MeshStandardMaterial({ map: lab, roughness: 0.6 });
    B(g, [0.42, 0.75, 0.42], [0, 0.375, 0], m); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.3, 0.22, 4), M("#f4f4f4")), [0, 0.86, 0], [0, Math.PI / 4, 0]); C(g, 0.06, 0.06, [0.08, 0.96, 0.08], M("#2a6ad8"));
    return g;
  },
  egg: () => { const g = new THREE.Group(); S(g, 0.17, [0, 0.17, 0], M("#f4ead8", { roughness: 0.4 }), [1, 1.3, 1]); return g; },
  /** a cracked egg on top of a head: white and a yolk running down, origin at the scalp */
  eggSplat: () => {
    const g = new THREE.Group(), white = M("#fbf8f0", { roughness: 0.15 }), yolk = M("#f4b21a", { roughness: 0.2 });
    S(g, 0.6, [0, 0.02, 0.05], white, [1.1, 0.18, 0.9]); S(g, 0.25, [0.1, 0.12, 0.15], yolk, [1, 0.6, 1]);
    for (const [x, z, l] of [[0.5, 0.4, 0.5], [-0.45, 0.5, 0.7], [0.62, -0.2, 0.4]] as const) S(g, 0.1, [x, -l / 2, z], white, [1, l * 4, 0.6]);
    for (const [x, z] of [[-0.35, -0.2], [0.3, 0.42], [0.1, -0.45]] as const) add(g, new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 5), M("#f0e4d0")), [x, 0.12, z], [0.4, x, 0.6]);
    return g;
  },
  /** a big glass jar of strawberry jam, origin at the bottom */
  jamJar: () => {
    const g = new THREE.Group(), lab = tx("jam", 256, 128, (c, w, h) => { c.fillStyle = "#fff4e0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c8302a"; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#c8302a"; c.font = "italic 900 48px Georgia"; c.textAlign = "center"; c.fillText("Fraise", w / 2, h * 0.64); });
    C(g, 0.55, 1.1, [0, 0.55, 0], M("#b81a2a", { roughness: 0.25 }), { seg: 20 }); C(g, 0.58, 1.18, [0, 0.6, 0], GLASS(), { seg: 20 });
    C(g, 0.5, 0.2, [0, 1.25, 0], M("#e8e0d0", { roughness: 0.9 }), { seg: 20 }); C(g, 0.62, 0.12, [0, 1.3, 0], M("#c8302a"), { seg: 20 });
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.585, 0.45, 20, 1, true, -0.7, 1.4), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.8 })); l.position.y = 0.6; g.add(l);
    return g;
  },
  /** a stovetop coffee pot, origin at the bottom */
  coffeePot: () => {
    const g = new THREE.Group(), al = M("#b8bcc4", { metalness: 0.6, roughness: 0.3 }), blk = M("#1e1e22");
    add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.5, 8), al), [0, 0.25, 0]); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.55, 8), al), [0, 0.78, 0]);
    add(g, new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 8), blk), [0, 1.13, 0]); B(g, [0.12, 0.5, 0.12], [-0.48, 0.75, 0], blk, [0, 0, 0.3]); B(g, [0.2, 0.12, 0.14], [0.4, 0.98, 0], al, [0, 0, -0.5]);
    return g;
  },
  /** a mug of coffee, origin at the bottom */
  mug: (color) => { const g = new THREE.Group(); C(g, 0.26, 0.5, [0, 0.25, 0], M(color ?? "#e8e0d0", { roughness: 0.4 })); C(g, 0.23, 0.02, [0, 0.47, 0], M("#4a2a14")); T(g, 0.14, 0.04, [0.3, 0.26, 0], M(color ?? "#e8e0d0"), [0, 0, 0]); return g; },
  /** a dry leaf, origin at the centre */
  leaf: (color) => {
    const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, -0.3); sh.quadraticCurveTo(0.26, -0.05, 0, 0.3); sh.quadraticCurveTo(-0.26, -0.05, 0, -0.3);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), M(color ?? "#d8742a", { side: THREE.DoubleSide, roughness: 0.9 })); m.rotation.x = -Math.PI / 2; g.add(m); m.castShadow = true;
    B(g, [0.02, 0.01, 0.5], [0, 0.01, 0.05], M("#8a4a1a")); return g;
  },
  /** a gas cylinder (1.7 tall): orange body, a collar and a valve, origin at the bottom */
  gasCyl: (color) => {
    const g = new THREE.Group(), body = M(color ?? "#e8742a", { roughness: 0.45, metalness: 0.2 }), st = M("#8a8e94", { metalness: 0.6, roughness: 0.35 });
    C(g, 0.55, 1.2, [0, 0.75, 0], body, { seg: 22 }); S(g, 0.55, [0, 1.35, 0], body, [1, 0.45, 1], 22); C(g, 0.5, 0.15, [0, 0.08, 0], st, { seg: 22 });
    C(g, 0.18, 0.2, [0, 1.65, 0], st); T(g, 0.28, 0.05, [0, 1.75, 0], st, [Math.PI / 2, 0, 0]); B(g, [0.1, 0.15, 0.25], [0, 1.72, 0.18], M("#2a2a2e"));
    C(g, 0.56, 0.12, [0, 0.95, 0], M("#ffffff"), { seg: 22 }); return g;
  },
  /** a two-wheel hand cart (dolly), origin at the wheel axle on the ground, handles up toward -Z */
  handCart: () => {
    const g = new THREE.Group(), st = M("#3a5a8a", { metalness: 0.4, roughness: 0.4 }), tyre = M("#1e1e22");
    for (const sx of [-0.45, 0.45]) { B(g, [0.08, 2.6, 0.08], [sx, 1.4, -0.25], st, [-0.18, 0, 0]); C(g, 0.3, 0.16, [sx * 1.25, 0.3, 0], tyre, { rot: [0, 0, Math.PI / 2] }); }
    B(g, [1.0, 0.06, 0.7], [0, 0.08, 0.3], st); B(g, [1.0, 0.08, 0.08], [0, 2.6, -0.48], st); C(g, 0.04, 1.4, [0, 0.3, 0], st, { rot: [0, 0, Math.PI / 2] });
    return g;
  },
  /** a crusty baguette (2 long, along Z), origin at the centre */
  baguette: () => { const g = new THREE.Group(), m = M("#d8984a", { roughness: 0.9 }); const b = S(g, 0.2, [0, 0, 0], m, [1, 0.9, 5.2]); void b; for (let k = -2; k <= 2; k++) B(g, [0.18, 0.04, 0.12], [0, 0.17, k * 0.3], M("#f0d29a"), [0, 0.5, 0]); return g; },
  /** a brown paper bag with bread sticking out, origin at the bottom */
  breadBag: () => { const g = new THREE.Group(); B(g, [0.9, 1.0, 0.5], [0, 0.5, 0], M("#c8a070", { roughness: 0.95 })); for (const [x, a] of [[-0.2, 0.1], [0.15, -0.15]] as const) { const b = G.baguette(); b.rotation.set(Math.PI / 2 - 0.1, 0, a); b.position.set(x, 1.1, 0); g.add(b); } return g; },
  /** a cardboard parcel with tape, origin at the bottom */
  parcel: () => { const g = new THREE.Group(); B(g, [1.1, 0.7, 0.8], [0, 0.35, 0], M("#c89a62", { roughness: 0.95 })); B(g, [1.12, 0.72, 0.16], [0, 0.35, 0], M("#e8d8a8")); B(g, [0.4, 0.02, 0.3], [0.25, 0.71, 0.15], M("#ffffff")); return g; },
  /** a yellow moped/scooter facing +Z, seat top at y 2.0, origin on the ground under the middle */
  scooter: (color) => {
    const g = new THREE.Group(), body = M(color ?? "#f2c230", { roughness: 0.35 }), blk = M("#1e1e22"), chrome = M("#c8ccd2", { metalness: 0.7, roughness: 0.25 });
    for (const z of [-1.3, 1.3]) { C(g, 0.55, 0.32, [0, 0.55, z], blk, { rot: [0, 0, Math.PI / 2], seg: 20 }); C(g, 0.25, 0.34, [0, 0.55, z], chrome, { rot: [0, 0, Math.PI / 2] }); }
    B(g, [0.9, 0.5, 2.0], [0, 1.1, -0.4], body); B(g, [0.8, 0.3, 1.3], [0, 1.75, -0.5], blk); B(g, [0.9, 0.25, 1.0], [0, 0.85, 0.6], body);
    B(g, [0.8, 1.6, 0.35], [0, 1.4, 1.1], body, [-0.25, 0, 0]); C(g, 0.06, 1.7, [0, 2.4, 1.35], chrome, { rot: [0, 0, Math.PI / 2] }); C(g, 0.07, 1.0, [0, 1.8, 1.3], chrome, { rot: [-0.25, 0, 0] });
    S(g, 0.22, [0, 2.15, 1.45], M("#fff8d0", { emissive: "#fff0a0", emissiveIntensity: 0.4 }), [1, 1, 0.5]); B(g, [1.2, 0.9, 0.9], [0, 2.3, -1.4], M("#c8302a"));
    B(g, [1.22, 0.3, 0.92], [0, 2.75, -1.4], M("#2a4a9a")); return g;
  },
  /** a galvanised bucket (1.1 tall) with water and a handle, origin at the bottom */
  bucket: (color) => {
    const g = new THREE.Group(), zinc = M(color ?? "#9aa2aa", { metalness: 0.55, roughness: 0.35 }), dark = M("#6a7078", { metalness: 0.5, roughness: 0.4 });
    C(g, 0.5, 1.1, [0, 0.55, 0], zinc, { rTop: 0.68, seg: 22, open: true }); C(g, 0.5, 0.04, [0, 0.02, 0], dark, { seg: 22 });
    (g.children[0] as THREE.Mesh).material = M(color ?? "#9aa2aa", { metalness: 0.55, roughness: 0.35, side: THREE.DoubleSide });
    T(g, 0.68, 0.035, [0, 1.1, 0], dark, [Math.PI / 2, 0, 0]); T(g, 0.58, 0.04, [0, 0.6, 0], dark, [Math.PI / 2, 0, 0]);
    C(g, 0.63, 0.02, [0, 0.98, 0], M("#4a8ac8", { roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 }), { seg: 22 });
    T(g, 0.66, 0.03, [0, 1.1, 0], dark, [0, 0, 0], Math.PI); return g;
  },
  /** a white hen, origin at the feet, facing +Z */
  chicken: (color) => {
    const g = new THREE.Group(), w = M(color ?? "#f4f0e8", { roughness: 0.9 }), red = M("#d8302a"), yel = M("#f2b21a");
    B(g, [0.7, 0.6, 0.9], [0, 0.65, 0], w); B(g, [0.45, 0.5, 0.4], [0, 1.15, 0.35], w); B(g, [0.6, 0.45, 0.3], [0, 0.85, -0.5], w, [0.5, 0, 0]);
    B(g, [0.12, 0.25, 0.3], [0, 1.5, 0.35], red); B(g, [0.1, 0.18, 0.1], [0, 0.95, 0.58], red); B(g, [0.16, 0.1, 0.22], [0, 1.15, 0.65], yel);
    for (const sx of [-0.15, 0.15]) { B(g, [0.06, 0.35, 0.06], [sx, 0.18, 0], yel); B(g, [0.14, 0.12, 0.12], [sx * 1.6, 1.22, 0.42], M("#141414")); }
    return g;
  },
  /** a three-seat couch facing +Z, seat top at y 1.6, origin at the floor under the middle */
  couch: (color) => {
    const g = new THREE.Group(), f = M(color ?? "#8a5a9a", { roughness: 0.95 }), d = M("#5a3a2a");
    B(g, [6.4, 0.9, 2.6], [0, 0.85, 0], f); B(g, [6.4, 2.2, 0.7], [0, 2.0, -1.0], f); for (const sx of [-1, 1]) B(g, [0.7, 1.7, 2.6], [sx * 3.2, 1.25, 0], f);
    for (const x of [-2, 0, 2]) { B(g, [1.95, 0.4, 2.0], [x, 1.45, 0.2], f); B(g, [1.95, 1.4, 0.45], [x, 2.1, -0.5], f, [-0.12, 0, 0]); }
    for (const sx of [-3, 3]) for (const sz of [-1.1, 1.1]) B(g, [0.25, 0.4, 0.25], [sx, 0.2, sz], d);
    B(g, [1.1, 1.0, 0.4], [-2.2, 2.2, -0.15], M("#f2c230", { roughness: 0.95 }), [-0.2, 0, 0.12]); return g;
  },
  /** one shopping cart facing +Z (nose at +Z), origin on the floor */
  cart: (color) => cart(color ?? "#c8302a"),
  /** twelve carts nested in a line along +Z (handles at -Z), origin under the first */
  cartStack: (color) => { const g = new THREE.Group(); for (let k = 0; k < 12; k++) { const c = cart(color ?? "#c8302a", k > 0); c.position.z = k * 0.7; g.add(c); } return g; },
  /** a rack of dumbbells (5 wide), origin on the floor */
  dumbbellRack: () => {
    const g = new THREE.Group(), fr = M("#2a2a2e", { metalness: 0.4, roughness: 0.4 }), iron = M("#3a3a40", { metalness: 0.5, roughness: 0.35 }), ch = M("#c8ccd2", { metalness: 0.7, roughness: 0.2 });
    for (const sx of [-2.4, 2.4]) for (const sz of [-0.5, 0.5]) B(g, [0.15, 2.2, 0.15], [sx, 1.1, sz], fr);
    for (const [y, z] of [[1.0, 0.2], [1.9, -0.2]] as const) { B(g, [5.0, 0.12, 0.7], [0, y, z], fr, [0.3, 0, 0]);
      for (let k = 0; k < 6; k++) { const x = -2.0 + k * 0.8, r = 0.18 + k * 0.025; C(g, 0.05, 0.6, [x, y + 0.25, z], ch, { rot: [0, 0, Math.PI / 2] }); for (const s of [-0.28, 0.28]) C(g, r, 0.14, [x + s, y + 0.25, z], iron, { rot: [0, 0, Math.PI / 2], seg: 6 }); } }
    return g;
  },
  /** a yellow school bus facing -X: the origin is on the ground under the FRONT axle (rot z lifts the back); the body runs to x 24 */
  schoolBus: () => {
    const g = new THREE.Group(), yel = M("#f2b81a", { roughness: 0.45 }), blk = M("#1e1e22"), gl = M("#2a3a4a", { roughness: 0.15, metalness: 0.3 }), ch = M("#c8ccd2", { metalness: 0.6, roughness: 0.3 });
    B(g, [23.6, 7.0, 8.2], [10.4, 4.6, 0], yel); B(g, [3.6, 3.4, 8.0], [-2.6, 2.8, 0], yel); B(g, [24.0, 0.6, 8.4], [10.6, 1.25, 0], blk);
    for (const sz of [-1, 1]) { for (let k = 0; k < 7; k++) B(g, [2.6, 2.3, 0.1], [1.6 + k * 3.1, 6.1, sz * 4.12], gl); B(g, [23.6, 0.25, 0.12], [10.4, 4.4, sz * 4.13], blk); B(g, [23.6, 0.25, 0.12], [10.4, 3.4, sz * 4.13], blk); }
    B(g, [0.1, 2.6, 7.0], [-1.31, 6.2, 0], gl); B(g, [0.15, 1.2, 8.4], [-4.45, 1.6, 0], ch); B(g, [0.12, 1.2, 6.0], [-4.42, 3.4, 0], M("#3a3a40"));
    const sign = tx("bus", 512, 96, (c, w, h) => { c.fillStyle = "#f2b81a"; c.fillRect(0, 0, w, h); c.fillStyle = "#141414"; c.font = "900 70px Arial"; c.textAlign = "center"; c.fillText("SCHOOL BUS", w / 2, h * 0.78); });
    for (const sz of [-1, 1]) face(g, sign, 9, 1.6, [12, 2.6, sz * 4.13], sz > 0 ? 0 : Math.PI);
    for (const x of [0, 18]) for (const sz of [-1, 1]) { C(g, 1.3, 0.9, [x, 1.3, sz * 3.7], blk, { rot: [Math.PI / 2, 0, 0], seg: 20 }); C(g, 0.6, 0.95, [x, 1.3, sz * 3.7], ch, { rot: [Math.PI / 2, 0, 0], seg: 12 }); }
    for (const sz of [-1, 1]) { S(g, 0.4, [-4.45, 3.0, sz * 3.0], M("#fff8d0", { emissive: "#fff0a0", emissiveIntensity: 0.4 }), [0.4, 1, 1]); B(g, [0.25, 0.7, 0.9], [22.3, 2.6, sz * 3.4], M("#d82a2a", { emissive: "#c81a1a", emissiveIntensity: 0.3 })); }
    B(g, [0.4, 1.6, 2.0], [22.4, 4.6, 0], M("#1e1e22")); B(g, [0.2, 3.6, 2.4], [1.2, 3.6, -4.12], gl); return g;
  },
  /** a small hatchback, front at +X: the origin is on the ground under the REAR axle (rot z lifts the front) */
  car: (color) => {
    const g = new THREE.Group(), p = M(color ?? "#2a6ad8", { roughness: 0.3, metalness: 0.2 }), blk = M("#1e1e22"), gl = M("#3a4a5a", { roughness: 0.1, metalness: 0.3 }), ch = M("#c8ccd2", { metalness: 0.6, roughness: 0.3 });
    B(g, [8.6, 2.0, 4.4], [3.2, 1.9, 0], p); B(g, [5.2, 1.8, 4.0], [2.4, 3.7, 0], p); B(g, [5.0, 1.4, 4.1], [2.4, 3.7, 0], gl); B(g, [0.2, 1.4, 3.6], [5.1, 3.6, 0], gl, [0, 0, 0.5]);
    for (const x of [0, 6.2]) for (const sz of [-1, 1]) { C(g, 0.9, 0.6, [x, 0.9, sz * 2.0], blk, { rot: [Math.PI / 2, 0, 0], seg: 18 }); C(g, 0.45, 0.65, [x, 0.9, sz * 2.0], ch, { rot: [Math.PI / 2, 0, 0], seg: 10 }); }
    for (const sz of [-1, 1]) { B(g, [0.15, 0.5, 0.9], [7.52, 2.1, sz * 1.5], M("#fff8d0", { emissive: "#fff0a0", emissiveIntensity: 0.3 })); B(g, [0.15, 0.5, 0.8], [-1.12, 2.1, sz * 1.6], M("#d82a2a")); }
    B(g, [0.3, 0.5, 4.5], [7.6, 1.2, 0], blk); B(g, [0.3, 0.5, 4.5], [-1.2, 1.2, 0], blk); return g;
  },
  /** a small flatbed truck, front at +X, origin under the rear axle */
  truck: (color) => {
    const g = new THREE.Group(), p = M(color ?? "#d83a2a", { roughness: 0.35 }), blk = M("#1e1e22"), gl = M("#3a4a5a", { roughness: 0.1, metalness: 0.3 }), wd = M("#8a6a42");
    B(g, [4.2, 4.0, 5.0], [8.4, 3.4, 0], p); B(g, [0.15, 1.8, 4.2], [10.52, 4.3, 0], gl); for (const sz of [-1, 1]) B(g, [2.4, 1.6, 0.1], [8.6, 4.4, sz * 2.52], gl);
    B(g, [10.0, 0.6, 5.0], [1.4, 1.9, 0], blk); B(g, [8.8, 0.4, 5.2], [1.0, 2.4, 0], wd); for (const sz of [-1, 1]) B(g, [8.8, 0.9, 0.2], [1.0, 3.0, sz * 2.5], wd);
    for (const x of [0, 8.6]) for (const sz of [-1, 1]) C(g, 1.1, 0.7, [x, 1.1, sz * 2.3], blk, { rot: [Math.PI / 2, 0, 0], seg: 18 });
    B(g, [0.3, 0.8, 5.2], [10.6, 1.8, 0], M("#c8ccd2", { metalness: 0.6, roughness: 0.3 })); return g;
  },
  /** a 2-ton pallet scale: a low steel deck with a display post at the back, origin on the floor */
  palletScale: () => {
    const g = new THREE.Group(), deck = M("#5a6a7a", { metalness: 0.5, roughness: 0.4 }), yel = M("#f2c230");
    B(g, [5.0, 0.35, 4.0], [0, 0.18, 0], deck); for (const sx of [-1, 1]) B(g, [0.2, 0.36, 4.0], [sx * 2.5, 0.18, 0], yel);
    for (let k = -3; k <= 3; k++) B(g, [4.8, 0.02, 0.06], [0, 0.36, k * 0.55], M("#4a5a6a"));
    B(g, [0.25, 4.2, 0.25], [2.2, 2.1, -1.8], deck); B(g, [2.6, 1.4, 0.4], [2.2, 4.6, -1.8], M("#2a2a30"));
    B(g, [2.3, 1.0, 0.05], [2.2, 4.6, -1.57], M("#0e1a10", { emissive: "#0e2a12", emissiveIntensity: 0.6 })); return g;
  },
  /** a glass aquarium full of water, with two orange fish, origin at the bottom */
  aquarium: () => {
    const g = new THREE.Group(), fr = M("#1e1e22");
    B(g, [2.0, 1.4, 1.2], [0, 0.7, 0], GLASS()); B(g, [1.92, 1.1, 1.12], [0, 0.6, 0], M("#6ab8e8", { transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false }));
    B(g, [2.04, 0.1, 1.24], [0, 0.05, 0], fr); B(g, [2.04, 0.08, 1.24], [0, 1.4, 0], fr); B(g, [1.9, 0.12, 1.1], [0, 0.16, 0], M("#e8d8a8"));
    for (const [x, y] of [[-0.4, 0.7], [0.45, 0.45]] as const) { S(g, 0.14, [x, y, 0], M("#f28a1a"), [1.5, 1, 0.5]); add(g, new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 4), M("#f28a1a")), [x - 0.27, y, 0], [0, 0, Math.PI / 2]); }
    const mark = B(g, [0.04, 0.04, 1.14], [0.99, 0.85, 0], M("#e83a2a")); void mark; return g;
  },
  /** a big round throwing stone, origin at the bottom */
  stone: (color) => { const g = new THREE.Group(); const m = add(g, new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), M(color ?? "#8a8a86", { flatShading: true, roughness: 0.95 })), [0, 0.7, 0]); m.scale.set(1, 0.9, 1); return g; },
  /** a thick tug-of-war rope along X (length 34) with a red ribbon at the middle, origin at the middle, at y 0 */
  tugRope: () => { const g = new THREE.Group(), r = M("#c8a870", { roughness: 0.95 }); C(g, 0.13, 34, [0, 0, 0], r, { rot: [0, 0, Math.PI / 2], seg: 8 }); B(g, [0.2, 0.9, 0.3], [0, -0.35, 0], M("#d8302a")); return g; },
  /** a small square arm-wrestling table, top at y 2.9 */
  armTable: () => { const g = new THREE.Group(), w = M("#8a5a32"); B(g, [2.6, 0.2, 2.0], [0, 2.8, 0], w); B(g, [0.4, 2.7, 0.4], [0, 1.35, 0], w); B(g, [1.8, 0.2, 1.4], [0, 0.1, 0], w); for (const sx of [-1, 1]) C(g, 0.1, 0.3, [sx * 0.9, 3.05, 0], M("#d8302a")); return g; },
  /** a foam pendulum: origin at the pivot on top, the soft red-and-white drum hangs 7 below */
  pendulum: (color) => {
    const g = new THREE.Group(), st = M("#8a8e94", { metalness: 0.5, roughness: 0.4 });
    for (const sx of [-0.4, 0.4]) B(g, [0.12, 6.0, 0.12], [sx, -3.0, 0], st);
    C(g, 1.5, 3.2, [0, -7.2, 0], M(color ?? "#e8402e", { roughness: 0.95 }), { rot: [0, 0, Math.PI / 2], seg: 20 }); for (const x of [-0.9, 0, 0.9]) C(g, 1.52, 0.35, [x, -7.2, 0], M("#f4f4f4", { roughness: 0.95 }), { rot: [0, 0, Math.PI / 2], seg: 20 });
    return g;
  },
  /** a log hung on two chains: origin at the chain tops (rot swings it); the log is 6 long along X, 4 below */
  hungLog: () => {
    const g = new THREE.Group(), ch = M("#6a6e74", { metalness: 0.6, roughness: 0.4 });
    for (const sx of [-2.2, 2.2]) B(g, [0.08, 3.6, 0.08], [sx, -1.8, 0], ch);
    C(g, 0.55, 6.0, [0, -4.0, 0], M("#8a6040", { roughness: 0.95 }), { rot: [0, 0, Math.PI / 2], seg: 12 }); for (const sx of [-3, 3]) C(g, 0.5, 0.05, [sx, -4.0, 0], M("#d8b088"), { rot: [0, 0, Math.PI / 2], seg: 12 });
    return g;
  },
  /** a cable-car cabin: origin at the grip on the cable (rot swings it); the cabin hangs 6 below, windows full of passengers */
  cabin: (color) => {
    const g = new THREE.Group(), body = M(color ?? "#d8302a", { roughness: 0.35 }), st = M("#8a8e94", { metalness: 0.6, roughness: 0.35 }), gl = M("#a8c8dc", { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.6 });
    B(g, [0.5, 0.8, 1.6], [0, -0.2, 0], st); for (const z of [-0.6, 0.6]) C(g, 0.32, 0.3, [0, 0.15, z], M("#2a2a2e"), { rot: [0, 0, Math.PI / 2] });
    B(g, [0.4, 4.2, 0.4], [0, -2.4, 0], st); B(g, [3.0, 0.3, 0.4], [0, -4.4, 0], st);
    B(g, [9.0, 1.4, 5.0], [0, -10.6, 0], body); B(g, [9.0, 0.8, 5.0], [0, -5.0, 0], body); B(g, [9.4, 0.4, 5.4], [0, -4.6, 0], M("#f4f4f4"));
    for (const sx of [-1, 1]) B(g, [0.4, 4.6, 5.0], [sx * 4.3, -7.6, 0], body);
    B(g, [8.2, 3.8, 4.8], [0, -7.6, 0], gl);
    const ppl = tx("ppl", 512, 192, (c, w, h) => { for (let k = 0; k < 9; k++) { const x = 30 + k * 54, y = 70 + (k % 3) * 8; c.fillStyle = ["#e2b896", "#c98f66", "#8a5a3a", "#f0d2b4"][k % 4]; c.fillRect(x, y, 40, 40); c.fillStyle = ["#d8302a", "#2a6ad8", "#3ab86a", "#f2c230", "#7a4ac8"][k % 5]; c.fillRect(x - 8, y + 44, 56, 80); c.fillStyle = "#1a1a1a"; c.fillRect(x + 8, y + 12, 6, 8); c.fillRect(x + 26, y + 12, 6, 8); c.fillRect(x + 12, y + 28, 16, 6); } });
    for (const sz of [-1, 1]) face(g, ppl, 8.0, 3.0, [0, -7.9, sz * 2.3], sz > 0 ? 0 : Math.PI);
    return g;
  },
  /** a big winch wheel on a stand: origin at the hub (rot z spins it), radius 3.2, rope wound round */
  winchWheel: () => {
    const g = new THREE.Group(), st = M("#5a6270", { metalness: 0.5, roughness: 0.35 }), rim = M("#d8302a", { roughness: 0.4 });
    T(g, 3.2, 0.28, [0, 0, 0], rim); C(g, 0.6, 1.2, [0, 0, 0], st, { rot: [Math.PI / 2, 0, 0] });
    for (let k = 0; k < 8; k++) B(g, [0.25, 6.2, 0.25], [0, 0, 0], st, [0, 0, (k * Math.PI) / 8]);
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; C(g, 0.12, 1.0, [Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0.7], M("#2a2a2e"), { rot: [Math.PI / 2, 0, 0] }); }
    C(g, 1.4, 1.0, [0, 0, -0.9], M("#c8a870", { roughness: 0.95 }), { rot: [Math.PI / 2, 0, 0], seg: 20 }); return g;
  },
  /** a sepia photo (portrait, 1.2 x 1.5) standing up facing +Z, origin at the centre: young Jeanne roping climbers out of a ravine */
  oldPhoto: () => {
    const g = new THREE.Group(), map = tx("photo", 384, 480, (c, w, h) => {
      c.fillStyle = "#f2e8d0"; c.fillRect(0, 0, w, h); c.fillStyle = "#b89a6a"; c.fillRect(22, 22, w - 44, h - 90);
      c.fillStyle = "#8a6a42"; c.beginPath(); c.moveTo(22, h - 68); c.lineTo(150, 200); c.lineTo(200, 300); c.lineTo(260, 160); c.lineTo(w - 22, h - 68); c.fill();
      c.fillStyle = "#5a4024"; for (let k = 0; k < 7; k++) { c.fillRect(40 + k * 46, 60 + (k % 2) * 20, 18, 70); c.beginPath(); c.moveTo(30 + k * 46, 80); c.lineTo(49 + k * 46, 30); c.lineTo(68 + k * 46, 80); c.fill(); }
      c.fillStyle = "#3a2a18"; c.fillRect(120, 230, 40, 40); c.fillRect(112, 272, 56, 70); c.fillRect(118, 342, 18, 40); c.fillRect(144, 342, 18, 40); c.fillRect(160, 280, 60, 14);
      c.strokeStyle = "#2a1a0a"; c.lineWidth = 4; c.beginPath(); c.moveTo(214, 287); c.quadraticCurveTo(260, 300, 290, 380); c.stroke();
      c.fillRect(280, 380, 24, 24); c.fillRect(276, 404, 32, 30);
      c.fillStyle = "#5a4024"; c.font = "italic 30px Georgia"; c.textAlign = "center"; c.fillText("Jeanne, 17", w / 2, h - 30);
      const gr = c.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 300); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(60,40,10,0.45)"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshStandardMaterial({ map, roughness: 0.8, side: THREE.DoubleSide })); g.add(m); return g;
  },
  /** a spiral notebook, closed, lying flat, origin at the centre */
  notebook: (color) => { const g = new THREE.Group(); B(g, [0.9, 0.12, 1.2], [0, 0, 0], M(color ?? "#3a6a9a")); B(g, [0.86, 0.1, 1.16], [0.03, 0.005, 0], M("#f4f0e4")); for (let k = 0; k < 6; k++) T(g, 0.06, 0.015, [-0.45, 0, -0.5 + k * 0.2], M("#c8ccd2", { metalness: 0.7 }), [0, Math.PI / 2, 0]); return g; },
  /** spectacles lying open, origin at the bridge */
  specs: (color) => { const g = new THREE.Group(), f = M(color ?? "#5a3a2a"); for (const sx of [-0.3, 0.3]) { T(g, 0.2, 0.03, [sx, 0, 0], f); add(g, new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), GLASS()), [sx, 0, 0]); B(g, [0.04, 0.04, 0.7], [sx * 1.7, 0, -0.35], f); } B(g, [0.2, 0.04, 0.04], [0, 0.05, 0], f); return g; },
  /** a tray of eight bowls of soup (2.6 x 1.8), origin at the centre of the tray */
  tray8: () => {
    const g = new THREE.Group(); B(g, [2.6, 0.08, 1.8], [0, 0, 0], M("#8a5a32", { roughness: 0.5 })); for (const sx of [-1, 1]) B(g, [0.08, 0.2, 1.8], [sx * 1.3, 0.08, 0], M("#6a4024")); for (const sz of [-1, 1]) B(g, [2.6, 0.2, 0.08], [0, 0.08, sz * 0.9], M("#6a4024"));
    for (let k = 0; k < 8; k++) { const x = -0.95 + (k % 4) * 0.63, z = k < 4 ? -0.42 : 0.42; C(g, 0.18, 0.28, [x, 0.18, z], M("#f4f0e8", { roughness: 0.35 }), { rTop: 0.28 }); C(g, 0.25, 0.02, [x, 0.3, z], M("#e8902a", { roughness: 0.2 })); for (const c of [0, 1]) B(g, [0.06, 0.04, 0.06], [x + (c ? 0.08 : -0.06), 0.32, z + (c ? -0.05 : 0.06)], M("#d8b060")); }
    return g;
  },
  /** a wicker laundry basket heaped with clothes, origin at the bottom */
  laundry: () => {
    const g = new THREE.Group(); C(g, 0.9, 0.9, [0, 0.45, 0], M("#c8a060", { roughness: 0.95 }), { rTop: 1.05, seg: 16 });
    for (let k = 0; k < 9; k++) { const a = k * 1.9; B(g, [0.8, 0.25, 0.6], [Math.cos(a) * 0.45, 0.9 + (k % 3) * 0.15, Math.sin(a) * 0.45], M(["#f4f4f4", "#3a6ad8", "#e84a6a", "#f2c230", "#3ab86a"][k % 5], { roughness: 0.95 }), [0.2 * k, a, 0.1]); }
    return g;
  },
  /** a stopwatch, origin at the centre, face toward +Z */
  stopwatch: () => { const g = new THREE.Group(); C(g, 0.3, 0.14, [0, 0, 0], M("#c8ccd2", { metalness: 0.7, roughness: 0.25 }), { rot: [Math.PI / 2, 0, 0], seg: 20 }); C(g, 0.26, 0.15, [0, 0, 0.005], M("#f8f8f4"), { rot: [Math.PI / 2, 0, 0], seg: 20 }); C(g, 0.06, 0.12, [0, 0.36, 0], M("#c8ccd2", { metalness: 0.7 })); B(g, [0.02, 0.18, 0.02], [0, 0.07, 0.09], M("#d8302a")); return g; },
  /** a walkie-talkie, origin at the bottom, front toward +Z */
  walkie: () => { const g = new THREE.Group(); B(g, [0.36, 0.8, 0.2], [0, 0.4, 0], M("#1e1e22")); C(g, 0.04, 0.6, [0.12, 1.1, 0], M("#2a2a2e")); B(g, [0.26, 0.2, 0.02], [0, 0.6, 0.11], M("#9ac8a0", { emissive: "#6a9a70", emissiveIntensity: 0.3 })); return g; },
  /** a clipboard with a sign-up sheet, origin at the centre, sheet toward +Z */
  clipboard: () => {
    const g = new THREE.Group(), map = tx("signup", 256, 340, (c, w, h) => { c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8302a"; c.font = "900 30px Arial"; c.textAlign = "center"; c.fillText("STRENGTH", w / 2, 44); c.fillText("CONTEST", w / 2, 80); c.strokeStyle = "#8a96a8"; c.lineWidth = 3; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(24, 120 + k * 30); c.lineTo(w - 24, 120 + k * 30); c.stroke(); } c.fillStyle = "#2a4a9a"; c.font = "italic 26px Arial"; c.textAlign = "left"; c.fillText("1. Matis", 30, 114); });
    B(g, [1.0, 1.3, 0.06], [0, 0, 0], M("#a87a4a")); face(g, map, 0.9, 1.2, [0, -0.03, 0.04]); B(g, [0.4, 0.14, 0.1], [0, 0.62, 0.05], M("#c8ccd2", { metalness: 0.7 })); return g;
  },
  /** a soda can, origin at the bottom */
  can: (color) => { const g = new THREE.Group(); C(g, 0.2, 0.62, [0, 0.31, 0], M(color ?? "#d82a2a", { metalness: 0.5, roughness: 0.3 })); C(g, 0.18, 0.04, [0, 0.64, 0], M("#c8ccd2", { metalness: 0.7 })); return g; },
  /** a cardboard box of iron weight discs, origin at the bottom */
  discBox: () => { const g = new THREE.Group(); B(g, [1.4, 0.8, 1.0], [0, 0.4, 0], M("#b88a5a", { roughness: 0.95 })); for (let k = 0; k < 4; k++) C(g, 0.4, 0.1, [-0.35 + (k % 2) * 0.7, 0.85 + Math.floor(k / 2) * 0.1, 0], M("#3a3a40", { metalness: 0.5, roughness: 0.4 }), { seg: 16 }); return g; },
  /** a glass display case on a little cabinet (top 4.2), origin on the floor */
  vitrine: () => { const g = new THREE.Group(), w = M("#6a4024"); B(g, [2.0, 2.4, 1.4], [0, 1.2, 0], w); B(g, [1.9, 1.7, 1.3], [0, 3.3, 0], GLASS()); B(g, [2.1, 0.12, 1.5], [0, 4.2, 0], w); B(g, [2.1, 0.12, 1.5], [0, 2.43, 0], w); return g; },
  /** a garden broom (3 long), origin at the top of the handle, the brush at -Y */
  broom: () => { const g = new THREE.Group(); C(g, 0.06, 3.0, [0, -1.5, 0], M("#c8a060")); B(g, [1.3, 0.3, 0.3], [0, -3.05, 0], M("#3a6a9a")); for (let k = 0; k < 9; k++) B(g, [0.08, 0.6, 0.12], [-0.55 + k * 0.14, -3.45, (k % 2) * 0.08], M("#d8b870", { roughness: 1 }), [0, 0, (k - 4) * 0.05]); return g; },
  /** a red earbud, tiny, origin at the centre */
  earbud: () => { const g = new THREE.Group(); S(g, 0.12, [0, 0, 0], M("#f4f4f4", { roughness: 0.3 })); B(g, [0.06, 0.2, 0.06], [0, -0.14, 0], M("#f4f4f4")); return g; },
  /** a big boulder for the rockslide, origin at the centre */
  boulder: (color) => { const g = new THREE.Group(); add(g, new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), M(color ?? "#7a7670", { flatShading: true, roughness: 0.95 }))); return g; },
};

/** one shopping cart (nose at +Z); `nested` drops the handle so a stack reads as one line */
function cart(color: string, nested = false) {
  const g = new THREE.Group(), st = M("#c8ccd2", { metalness: 0.6, roughness: 0.3 }), red = M(color, { roughness: 0.4 }), blk = M("#1e1e22");
  const basket = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 2.6), new THREE.MeshStandardMaterial({ color: "#c8ccd2", wireframe: true })); basket.position.set(0, 2.2, 0.2); g.add(basket);
  B(g, [1.8, 0.06, 2.6], [0, 1.55, 0.2], st); for (const sx of [-0.9, 0.9]) for (const sz of [-1.1, 1.5]) B(g, [0.06, 1.55, 0.06], [sx, 0.78, sz], st);
  if (!nested) { B(g, [2.0, 0.18, 0.18], [0, 3.2, -1.3], red); for (const sx of [-0.9, 0.9]) B(g, [0.06, 0.9, 0.06], [sx, 2.8, -1.2], st); }
  for (const sx of [-0.8, 0.8]) for (const sz of [-1.0, 1.4]) C(g, 0.18, 0.12, [sx, 0.18, sz], blk, { rot: [0, 0, Math.PI / 2], seg: 10 });
  B(g, [1.8, 0.1, 0.1], [0, 2.85, 1.5], red); return g;
}

Object.assign(THINGS, G);

// ---------------------------------------------------------------- the same things held in a fist
// The hand anchor is the end of the arm: with the arm hanging, -Y is down and +Z is forward; with the arm held forward (pitch 90),
// -Y points forward and +Z up. "Up" wrappers stand the object up in a forward-held hand; "hang" ones dangle it from a lowered fist.
const up = (o: THREE.Object3D, lift = 0, fwd = 0.3) => { const g = new THREE.Group(), w = new THREE.Group(); w.rotation.x = Math.PI / 2; w.add(o); w.position.set(0, -fwd, lift); g.add(w); return g; };
const hang = (o: THREE.Object3D, drop: number) => { const g = new THREE.Group(); o.position.y = -drop; g.add(o); return g; };
export const GRANDMA_HAND: Record<string, (color?: string) => THREE.Object3D> = {
  bunny: (c) => up(G.bunny(c), -0.35, 0.3),
  crepe: () => up(G.crepe(), 0.05, 0.5),
  plateStack: () => { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const p = G.plate(); p.position.y = k * 0.1; g.add(p); } const pc = G.pancake(); pc.position.y = 0.32; g.add(pc); const cr = G.crepe(); cr.position.y = 0.42; g.add(cr); return up(g, -0.1, 0.6); },
  egg: () => up(G.egg(), -0.15, 0.15),
  jamJar: () => up(G.jamJar(), -0.6, 0.45),
  coffeePot: () => up(G.coffeePot(), -0.5, 0.45),
  mug: (c) => up(G.mug(c), -0.3, 0.3),
  broom: () => { const g = new THREE.Group(), b = G.broom(); b.position.y = 0.8; b.rotation.x = 0.5; g.add(b); return g; },
  gasCyl: (c) => hang(G.gasCyl(c), 1.95),
  gasCylUp: (c) => up(G.gasCyl(c), -1.0, 0.7),
  bucket: (c) => { const g = hang(G.bucket(c), 1.25); return g; },
  bucketUp: (c) => up(G.bucket(c), -0.6, 0.7),
  baguette: () => up(G.baguette(), 0, 0.2),
  breadBag: () => hang(G.breadBag(), 1.15),
  parcel: () => up(G.parcel(), -0.4, 0.6),
  tray8: () => up(G.tray8(), 0.05, 0.9),
  laundry: () => up(G.laundry(), -0.8, 0.9),
  stopwatch: () => up(G.stopwatch(), 0.1, 0.15),
  walkie: () => up(G.walkie(), -0.4, 0.15),
  clipboard: () => up(G.clipboard(), 0.55, 0.15),
  oldPhoto: () => up(G.oldPhoto(), 0.7, 0.1),
  notebook: (c) => { const n = G.notebook(c); n.rotation.x = Math.PI / 2; return up(n, 0.5, 0.15); },
  specs: (c) => up(G.specs(c), 0.05, 0.25),
  can: (c) => up(G.can(c), -0.3, 0.2),
  earbud: () => up(G.earbud(), 0, 0.15),
  /** held overhead with the right arm straight up: the line of carts runs sideways (along the body's X) above the head */
  cartStack: (c) => { const g = new THREE.Group(), w = new THREE.Group(), s = G.cartStack(c); s.rotation.y = -Math.PI / 2; s.position.set(-4.0, 0, 0); w.add(s); w.rotation.x = Math.PI; w.position.set(1.4, -0.2, 0); g.add(w); return g; },
  aquarium: () => up(G.aquarium(), -0.7, 0.9),
};

// ---------------------------------------------------------------- a rope through points, some keyed
// { pts: [[x,y,z] | { keys: [{ f, pos }] }...], sag (studs at mid-span, a number or keys), width, color, show, taps: [frames] (a quick
//   twitch of the rope at those frames) }
type Key = { f: number; v: number };
const kv = (k: number | Key[] | undefined, f: number, d: number) => {
  if (k === undefined) return d; if (typeof k === "number") return k; if (!k.length) return d; if (f <= k[0].f) return k[0].v;
  for (let i = 1; i < k.length; i++) if (f <= k[i].f) { const a = k[i - 1], b = k[i], u = (f - a.f) / Math.max(1e-6, b.f - a.f), s = u * u * (3 - 2 * u); return a.v + (b.v - a.v) * s; }
  return k[k.length - 1].v;
};
const kp = (p: V3 | { keys: { f: number; pos: V3; ease?: string }[] }, f: number): V3 => {
  if (Array.isArray(p)) return p; const k = p.keys; if (f <= k[0].f) return k[0].pos;
  for (let i = 1; i < k.length; i++) if (f <= k[i].f) { const a = k[i - 1], b = k[i], u = (f - a.f) / Math.max(1e-6, b.f - a.f), s = b.ease === "linear" ? u : u * u * (3 - 2 * u); return [0, 1, 2].map((j) => a.pos[j] + (b.pos[j] - a.pos[j]) * s) as V3; }
  return k[k.length - 1].pos;
};
vfx.add("rope", (p) => {
  const g = new THREE.Group(), mat = M(p.color ?? "#c8a870", { roughness: 0.95 }), w = p.width ?? 0.07, N = 10;
  const pts = p.pts as (V3 | { keys: { f: number; pos: V3 }[] })[], spans = pts.length - 1;
  const segs = Array.from({ length: spans * N }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 6), mat); m.castShadow = true; g.add(m); return m; });
  const A = new THREE.Vector3(), Bv = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  return { object: g, update: (f) => {
    g.visible = !p.show || (f >= p.show[0] && f < p.show[1]); if (!g.visible) return;
    const sag = kv(p.sag, f, 0.15); let tw = 0;
    for (const t of (p.taps ?? []) as number[]) { const u = f - t; if (u >= 0 && u < 8) tw += Math.sin(u * 1.6) * (1 - u / 8) * 0.25; }
    for (let s = 0; s < spans; s++) {
      const a = kp(pts[s], f), b = kp(pts[s + 1], f), at = (u: number) => [a[0] + (b[0] - a[0]) * u + tw * Math.sin(u * Math.PI) * 0.6, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u) + tw * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u] as V3;
      for (let k = 0; k < N; k++) {
        A.set(...at(k / N)); Bv.set(...at((k + 1) / N)); D.subVectors(Bv, A); const len = D.length(), m = segs[s * N + k];
        m.position.copy(A).addScaledVector(D, 0.5); m.scale.set(1, Math.max(0.001, len), 1); if (len > 1e-6) m.quaternion.setFromUnitVectors(UP, D.normalize());
      }
    }
  } };
});

// ---------------------------------------------------------------- a lightning bolt in the sky, visible a few frames at each strike
// { pos (top of the bolt), length, at: [frames], life (frames, default 5), color }
vfx.add("bolt", (p, seed) => {
  const g = new THREE.Group(), r = rng(seed), L = p.length ?? 40, mat = new THREE.MeshBasicMaterial({ color: p.color ?? "#f4f6ff", toneMapped: false, fog: false });
  let x = 0, y = 0; for (let k = 0; k < 9; k++) { const nx = x + (r() - 0.5) * L * 0.25, ny = y - L / 9, len = Math.hypot(nx - x, ny - y); const m = new THREE.Mesh(new THREE.BoxGeometry(L * 0.012, len, L * 0.012), mat); m.position.set((x + nx) / 2, (y + ny) / 2, 0); m.rotation.z = Math.atan2(nx - x, -(ny - y)) * -1; g.add(m); x = nx; y = ny; }
  g.position.set(...((p.pos ?? [0, 60, -120]) as V3));
  return { object: g, update: (f) => { g.visible = ((p.at ?? []) as number[]).some((t) => f >= t && f < t + (p.life ?? 5) && (f - t) % 3 !== 1); } };
});

// ---------------------------------------------------------------- rocks tumbling down a slope (a rockslide)
// { from: [x,y,z], to: [x,y,z], start, dur (frames), count, size, spread, color }
vfx.add("rockslide", (p, seed) => {
  const g = new THREE.Group(), n = p.count ?? 18, from = p.from as V3, to = p.to as V3, start = p.start ?? 0, dur = p.dur ?? 40, sz = p.size ?? 1.2, spread = p.spread ?? 6;
  const mat = M(p.color ?? "#7a7670", { flatShading: true, roughness: 0.95 });
  const rocks = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz * (0.4 + hash01(i, seed) * 0.9), 0), mat); m.castShadow = true; g.add(m);
    return { m, d: hash01(i, seed + 3) * 0.35, o: [(hash01(i, seed + 5) - 0.5) * spread, 0, (hash01(i, seed + 7) - 0.5) * spread], sp: 3 + hash01(i, seed + 9) * 5 }; });
  return { object: g, update: (f) => {
    for (const k of rocks) { const u = Math.min(1, Math.max(0, (f - start) / dur - k.d)) / (1 - k.d) || 0; k.m.visible = f >= start + k.d * dur;
      k.m.position.set(from[0] + (to[0] - from[0]) * u + k.o[0], from[1] + (to[1] - from[1]) * u + Math.abs(Math.sin(u * k.sp * Math.PI)) * 1.5 * (1 - u) + sz * 0.5, from[2] + (to[2] - from[2]) * u + k.o[2]);
      k.m.rotation.set(u * k.sp * 4, u * k.sp * 2, 0); }
  } };
});
void d2r;

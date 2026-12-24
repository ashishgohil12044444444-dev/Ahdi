// "I Chose the Poorest One": Choosing Day in the town square, the old toymaker's cottage at dusk, its one room, and the toy room
// behind its back door. Floors at y = 0; units are studs (a grown-up is 5.2 tall, a ten-year-old about 4.1 at scale 0.8).
//
// choosingDay (look PA_DAY), the camera mostly looking -Z:
//   STAGE under the CHOOSING DAY arch: platform x -10..10, z -31..-23, top y 1.2, steps at z -22.6; arch pillars at x +-11.5, z -24.
//   CHILDREN'S HOME behind it, front z -40, x -24..24, three floors, its door at x 0.
//   AISLE x -6..6 from z 22 to the stage, a red carpet x -1.6..1.6; lamp posts at x +-7.2, z -10, 1, 12, bunting across.
//   BOOTHS face the aisle: left ones centred x -13 (counter front x -12), right ones x 13; centres z -15, -4, 7.
//     L-15 GOLDWATCH, R-15 THE GRAND MANSION, L-4 SKY TOWER, R-4 PONY RANCH, L7 CANDY FACTORY, R7 YACHT CLUB.
//     A parent stands in front of the counter at x = +-10.8.
//   THE CORNER, front right, outside the fair: the man stands at (24, 18.5) by a bare tree (27.5, 16.5); a broken bench
//     (26.8, 21), a crate with a carved horse (21.6, 16.6), an old unlit lamp post (19.2, 15.6), a low stone wall at z 14.5 (x 18..31).
//   The kids gather round (0, 17) and run up the aisle.
// toyCottage (looks PA_DUSK): the cottage's front at z 0, x -6..6 (door x 1.6, lit window x -3); the fence at z 7 (gate x 0.6..2.8);
//   the lane runs from the gate toward +Z.
// toyHome (looks PA_LAMP in the room, PA_TOYS in the toy room):
//   THE ROOM x -7..7, z -6..6, ceiling 8. Bed on the left (x -4.8, z -5.6..0), table (2.4, 2.6) with the one lamp and one chair
//     (0.6, 2.6), stove (5.4, -4.2), workbench along the right wall (x 6, z -1.4..2.2), the back door x 0.4..3.0 at z -6.2 (param door
//     0..1, keyed; it swings into the toy room).
//   THE TOY ROOM x -10..10, z -6.4..-24, ceiling 12. Shelves floor to ceiling on three walls, two double-sided shelf islands
//     (x +-5.4, z -9.5..-18.5), an aisle x -4.2..4.2; at the back the shoe cabinet x -6.2..6.2 (front z -22.2), its top y 6.1 holding
//     ten pairs of little shoes, age 1 at the left to age 10 at the right (see SHOE_X).
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, cyl, grime, halo, keyed, M, sign } from "./trainKit";
import { disc, group, ico, paversTex, woodPlanks, grassTex } from "./fallsSets";
import { MT, plane, tex, brickTex, stuccoTex, slabTex, awningTex, shopHouse, lampPost, type Shop } from "./heartbeatSets";
import { tree } from "./school";
import { mountains, stoneTex, roofTex } from "./grandmaSets";
import { buildShoes, type ShoeSpec } from "../avatar/shoes";

type Key = { f: number; v: number; ease?: string };
type Num = number | Key[];
const val = (v: Num | undefined, f: number, def: number) => (v === undefined ? def : typeof v === "number" ? v : keyed(v, f, def));
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
const FONT = (px: number, w = 800) => `${w} ${Math.round(px)}px "Poppins", "Montserrat", "Arial Black", Arial, sans-serif`;
const PI = Math.PI;

// ================================================================ wooden toys (instanced by the thousand)
type Tint = 0 | 1 | 2 | 3 | string;                     // 0 the toy's wood (or paint), 1 its paint, 2 dark (wheels, eyes), 3 cream
type Part = { g: () => THREE.BufferGeometry; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]; t: Tint };
const GEO = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, make: () => THREE.BufferGeometry) => () => { let g = GEO.get(k); if (!g) { g = make(); GEO.set(k, g); } return g; };
const BX = geo("bx", () => new THREE.BoxGeometry(1, 1, 1)), CY = geo("cy", () => new THREE.CylinderGeometry(0.5, 0.5, 1, 14));
const SP = geo("sp", () => new THREE.IcosahedronGeometry(0.5, 2)), CO = geo("co", () => new THREE.ConeGeometry(0.5, 1, 14)), PY = geo("py", () => new THREE.ConeGeometry(0.5, 1, 4));
const P = (g: () => THREE.BufferGeometry, p: [number, number, number], s: [number, number, number], t: Tint, r?: [number, number, number]): Part => ({ g, p, s, t, r });
const wheel = (x: number, z: number, r = 0.13, w = 0.07) => P(CY, [x, r, z], [2 * r, w, 2 * r], 2, [PI / 2, 0, 0]);
const pair = (f: (s: number) => Part) => [f(1), f(-1)];
/** each toy stands on y = 0, about 1 long (along X) and under 1.15 tall; the profile toys look along +X, the others face +Z */
export const TOY_DEFS: Record<string, Part[]> = {
  horse: [
    P(BX, [0, 0.05, 0], [1.12, 0.08, 0.44], 0), ...[-0.33, 0.33].flatMap((x) => pair((s) => P(BX, [x, 0.32, s * 0.12], [0.1, 0.46, 0.1], 0))),
    P(BX, [0, 0.62, 0], [0.86, 0.34, 0.34], 0), P(BX, [0.42, 0.86, 0], [0.2, 0.42, 0.24], 0, [0, 0, -0.5]), P(BX, [0.6, 1.04, 0], [0.36, 0.2, 0.24], 0, [0, 0, -0.2]),
    P(BX, [0.33, 0.98, 0], [0.08, 0.36, 0.12], 1, [0, 0, -0.5]), P(BX, [-0.48, 0.68, 0], [0.08, 0.34, 0.1], 1, [0, 0, 0.6]), P(BX, [0, 0.81, 0], [0.32, 0.06, 0.37], 1),
    ...pair((s) => P(SP, [0.62, 1.1, s * 0.125], [0.05, 0.05, 0.03], 2)),
  ],
  car: [
    P(BX, [0, 0.3, 0], [0.9, 0.26, 0.46], 1), P(BX, [-0.06, 0.53, 0], [0.46, 0.22, 0.42], 0), P(BX, [-0.06, 0.66, 0], [0.5, 0.04, 0.46], 1),
    wheel(-0.28, 0.24), wheel(0.28, 0.24), wheel(-0.28, -0.24), wheel(0.28, -0.24), ...pair((s) => P(SP, [0.45, 0.33, s * 0.14], [0.06, 0.07, 0.07], 3)),
  ],
  boat: [
    P(BX, [0, 0.15, 0], [0.92, 0.22, 0.38], 1), P(PY, [0.52, 0.15, 0], [0.24, 0.22, 0.38], 1, [0, 0, -PI / 2]), P(BX, [0.04, 0.28, 0], [1.0, 0.04, 0.4], 0),
    P(BX, [-0.14, 0.41, 0], [0.34, 0.22, 0.3], 3), P(CY, [0.14, 0.7, 0], [0.04, 0.7, 0.04], 0), P(BX, [0.3, 0.7, 0], [0.28, 0.46, 0.02], 3), P(BX, [0.2, 1.07, 0], [0.13, 0.07, 0.01], 1),
  ],
  train: [
    P(BX, [0, 0.17, 0], [0.96, 0.1, 0.38], 2), P(CY, [0.16, 0.4, 0], [0.34, 0.56, 0.34], 1, [0, 0, PI / 2]), P(BX, [-0.28, 0.48, 0], [0.34, 0.48, 0.4], 0),
    P(BX, [-0.28, 0.74, 0], [0.42, 0.06, 0.46], 1), P(CY, [0.33, 0.66, 0], [0.1, 0.24, 0.1], 2), P(BX, [-0.28, 0.52, 0], [0.18, 0.14, 0.41], 3),
    ...[-0.3, 0, 0.3].flatMap((x) => [wheel(x, 0.2, 0.11), wheel(x, -0.2, 0.11)]),
  ],
  robot: [
    ...pair((s) => P(BX, [s * 0.1, 0.15, 0], [0.13, 0.3, 0.15], 2)), P(BX, [0, 0.5, 0], [0.42, 0.4, 0.28], 1), P(BX, [0, 0.52, 0.142], [0.2, 0.14, 0.01], 3),
    P(BX, [0, 0.84, 0], [0.3, 0.26, 0.26], 0), ...pair((s) => P(SP, [s * 0.07, 0.86, 0.13], [0.06, 0.06, 0.03], 2)), ...pair((s) => P(BX, [s * 0.27, 0.5, 0], [0.08, 0.32, 0.1], 0)),
    P(CY, [0, 1.02, 0], [0.03, 0.14, 0.03], 2), P(SP, [0, 1.1, 0], [0.07, 0.07, 0.07], 1),
  ],
  duck: [
    P(BX, [0, 0.11, 0], [0.5, 0.05, 0.26], 0), ...[-0.17, 0.17].flatMap((x) => [wheel(x, 0.15, 0.09, 0.05), wheel(x, -0.15, 0.09, 0.05)]),
    P(SP, [0, 0.38, 0], [0.62, 0.4, 0.4], 1), P(SP, [0.24, 0.7, 0], [0.3, 0.3, 0.3], 1), P(BX, [0.42, 0.68, 0], [0.15, 0.06, 0.1], "#d8782e"),
    ...pair((s) => P(SP, [0.31, 0.76, s * 0.12], [0.05, 0.05, 0.03], 2)), ...pair((s) => P(SP, [-0.02, 0.42, s * 0.18], [0.3, 0.16, 0.06], 0)),
  ],
  top: [P(CO, [0, 0.26, 0], [0.56, 0.42, 0.56], 1, [PI, 0, 0]), P(CY, [0, 0.43, 0], [0.6, 0.07, 0.6], 3), P(CY, [0, 0.5, 0], [0.42, 0.08, 0.42], 0), P(CY, [0, 0.66, 0], [0.08, 0.26, 0.08], 0)],
  doll: [P(CY, [0, 0.26, 0], [0.34, 0.52, 0.34], 1), P(CY, [0, 0.07, 0], [0.38, 0.12, 0.38], 3), P(SP, [0, 0.66, 0], [0.3, 0.3, 0.3], "#f0d0a8"), P(SP, [0, 0.72, -0.02], [0.32, 0.22, 0.32], "#6a3a20"),
    ...pair((s) => P(SP, [s * 0.06, 0.67, 0.14], [0.04, 0.04, 0.02], 2))],
  plane: [
    P(CY, [0, 0.02, 0], [0.32, 0.04, 0.32], 0), P(CY, [0, 0.2, 0], [0.05, 0.36, 0.05], 2), P(BX, [0, 0.42, 0], [0.86, 0.18, 0.18], 1), P(BX, [0.08, 0.46, 0], [0.22, 0.04, 0.92], 0),
    P(BX, [-0.38, 0.56, 0], [0.12, 0.22, 0.04], 1), P(BX, [-0.38, 0.46, 0], [0.12, 0.03, 0.34], 0), P(BX, [0.45, 0.42, 0], [0.02, 0.34, 0.05], 2),
  ],
  house: [P(BX, [0, 0.22, 0], [0.56, 0.44, 0.46], 3), P(PY, [0, 0.6, 0], [0.8, 0.32, 0.68], 1, [0, PI / 4, 0]), P(BX, [0, 0.12, 0.235], [0.12, 0.22, 0.01], 2),
    P(BX, [0.16, 0.3, 0.235], [0.1, 0.1, 0.01], "#e8c060"), P(BX, [-0.16, 0.3, 0.235], [0.1, 0.1, 0.01], "#e8c060"), P(BX, [0.15, 0.7, -0.06], [0.08, 0.2, 0.08], 0)],
  blocks: [P(BX, [-0.16, 0.15, 0], [0.3, 0.3, 0.3], 1), P(BX, [0.16, 0.15, 0], [0.3, 0.3, 0.3], 0), P(BX, [0, 0.45, 0], [0.3, 0.3, 0.3], 3), P(PY, [0, 0.72, 0], [0.4, 0.24, 0.4], 1, [0, PI / 4, 0])],
  bear: [
    P(SP, [0, 0.32, 0], [0.46, 0.5, 0.4], 0), P(SP, [0, 0.72, 0], [0.36, 0.34, 0.32], 0), ...pair((s) => P(SP, [s * 0.13, 0.88, 0], [0.11, 0.11, 0.06], 0)),
    P(SP, [0, 0.69, 0.15], [0.15, 0.1, 0.08], 3), P(SP, [0, 0.72, 0.2], [0.05, 0.04, 0.03], 2), ...pair((s) => P(SP, [s * 0.07, 0.78, 0.15], [0.04, 0.04, 0.02], 2)),
    ...pair((s) => P(SP, [s * 0.24, 0.38, 0.04], [0.14, 0.26, 0.14], 0)), ...pair((s) => P(SP, [s * 0.13, 0.08, 0.1], [0.16, 0.14, 0.2], 0)), P(BX, [0, 0.56, 0.17], [0.17, 0.06, 0.02], 1),
  ],
};
const PROFILE = new Set(["horse", "car", "boat", "train", "duck", "plane"]);
const TOY_KINDS = Object.keys(TOY_DEFS);
const WOODS = ["#d8ac72", "#c8965a", "#b88048", "#e2c08a", "#a8703e", "#c89a64"];
const PAINTS = ["#b84a3a", "#3a64a0", "#d8a830", "#4a7a44", "#c87a8a", "#6a4a98", "#d8782e", "#2a7a7a"];
const COL = new Map<string, THREE.Color>(); const col = (h: string) => { let c = COL.get(h); if (!c) { c = new THREE.Color(h); COL.set(h, c); } return c; };
export type ToyAt = { t: string; m: THREE.Matrix4; wood: number; paint: number; painted: boolean };
const tintOf = (t: Tint, a: ToyAt) => col(typeof t === "string" ? t : t === 0 ? (a.painted ? PAINTS[a.paint] : WOODS[a.wood]) : t === 1 ? PAINTS[a.paint] : t === 2 ? "#3a2a20" : "#f2e8d4");
const toyGrain = () => tex("pa_toygrain", 256, 256, (g, w, h) => {      // pale wood grain: multiplied by each toy's tint
  const r = rng(5); g.fillStyle = "#f4eee6"; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(120,84,50,${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 2; const y0 = r() * h; g.beginPath(); g.moveTo(0, y0); g.bezierCurveTo(w * 0.3, y0 + (r() - 0.5) * 30, w * 0.6, y0 + (r() - 0.5) * 30, w, y0 + (r() - 0.5) * 20); g.stroke(); }
});
let TOYMAT: THREE.MeshStandardMaterial | null = null;
const toyMat = () => (TOYMAT ??= new THREE.MeshStandardMaterial({ color: "#ffffff", map: toyGrain(), roughness: 0.7 }));
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
const partMatrix = (pt: Part) => new THREE.Matrix4().compose(_v.set(...pt.p), _q.setFromEuler(_e.set(...(pt.r ?? [0, 0, 0]))), _s.set(...pt.s));
/** a toy's place: at (x, y, z) in `frame`'s space, turned yaw, scaled s */
export const toyAt = (frame: THREE.Matrix4, t: string, x: number, y: number, z: number, yaw: number, s: number, r: () => number): ToyAt => ({
  t, m: new THREE.Matrix4().multiplyMatrices(frame, new THREE.Matrix4().compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, yaw, 0)), _s.set(s, s, s))),
  wood: Math.floor(r() * WOODS.length), paint: Math.floor(r() * PAINTS.length), painted: r() < 0.35,
});
/** every toy in the list, one InstancedMesh per part of each kind */
export const instanceToys = (parent: THREE.Object3D, list: ToyAt[]) => {
  const by = new Map<string, ToyAt[]>(); for (const a of list) { if (!by.has(a.t)) by.set(a.t, []); by.get(a.t)!.push(a); }
  for (const [t, arr] of by) for (const pt of TOY_DEFS[t]) {
    const im = new THREE.InstancedMesh(pt.g(), toyMat(), arr.length), local = partMatrix(pt);
    arr.forEach((a, i) => { im.setMatrixAt(i, _m.multiplyMatrices(a.m, local)); im.setColorAt(i, tintOf(pt.t, a)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; parent.add(im);
  }
};
/** one toy as ordinary meshes (for a hand, a crate, the floor) */
export const toyMesh = (t: string, seed = 1, o: { wood?: number; paint?: number; painted?: boolean } = {}) => {
  const r = rng(seed), a: ToyAt = { t, m: new THREE.Matrix4(), wood: o.wood ?? Math.floor(r() * WOODS.length), paint: o.paint ?? Math.floor(r() * PAINTS.length), painted: o.painted ?? false };
  const g = new THREE.Group();
  for (const pt of TOY_DEFS[t]) {
    const m = new THREE.Mesh(pt.g(), new THREE.MeshStandardMaterial({ color: tintOf(pt.t, a).clone(), map: toyGrain(), roughness: 0.65 }));
    m.applyMatrix4(partMatrix(pt)); m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  return g;
};

// ================================================================ the ten pairs of shoes
/** the pairs on the cabinet top, age 1..10: style, colour, sole, laces, and how big (shoe scale; a kid at scale 0.8 wears 0.8) */
export const SHOES: { style: ShoeSpec["style"]; c: string; sole?: string; laces?: string; accent?: string }[] = [
  { style: "flat", c: "#f0e2c8", accent: "#c8a070" }, { style: "flat", c: "#d8b48a", accent: "#8a5a32" }, { style: "canvas", c: "#b84a3a", sole: "#f4efe4" },
  { style: "sneaker", c: "#3a64a0", accent: "#f2e8d4" }, { style: "canvas", c: "#4a7a44", sole: "#f4efe4" }, { style: "boot", c: "#8a5a32", sole: "#3a2a1e", laces: "#e8d8b8" },
  { style: "sneaker", c: "#d8a830", accent: "#7a4a2a" }, { style: "canvas", c: "#6a4a98", sole: "#f4efe4" }, { style: "boot", c: "#5a3a24", sole: "#2a1e16", laces: "#d8c8a8" },
  { style: "boot", c: "#b4743c", sole: "#3a2a1e", laces: "#f0e2c0" },
];
export const shoeScale = (k: number) => 0.3 + (0.7 - 0.3) * (k / 9);
const PAIR_W = 2.16, PAIR_GAP = 0.14;
/** x of each pair's centre on the cabinet top (age 1 at k = 0) */
export const SHOE_X = (() => { const w = SHOES.map((_, k) => PAIR_W * shoeScale(k)), tot = w.reduce((a, b) => a + b, 0) + PAIR_GAP * 9; let x = -tot / 2; return w.map((wk) => { const c = x + wk / 2; x += wk + PAIR_GAP; return c; }); })();
/** a pair of shoes standing on y = 0 at the origin of the returned group, toes toward +Z */
export const shoePair = (k: number, scale = 1) => {
  const s = SHOES[k], g = new THREE.Group(), hip = { L: new THREE.Group(), R: new THREE.Group() };
  hip.L.position.set(0.53, 2.0, 0); hip.R.position.set(-0.53, 2.0, 0); g.add(hip.L, hip.R);
  buildShoes(hip, s.c, { style: s.style, sole: s.sole, laces: s.laces, accent: s.accent }, false);
  g.scale.setScalar(scale); g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
};

// ================================================================ shared bits
const balloon = (parent: THREE.Object3D, pos: [number, number, number], color: string, hang = 3.4) => {
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), M(color, { roughness: 0.28, metalness: 0.05 })); b.scale.set(1, 1.18, 1); b.position.set(...pos); b.castShadow = true; parent.add(b);
  const k = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 8), M(color)); k.position.set(pos[0], pos[1] - 0.78, pos[2]); parent.add(k);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, hang, 4), M("#f4f0e8")); s.position.set(pos[0], pos[1] - 0.8 - hang / 2, pos[2]); parent.add(s);
};
/** bunting: small cloth flags on a sagging line between two points */
const bunting = (parent: THREE.Object3D, a: [number, number, number], b: [number, number, number], sag: number, colors: string[]) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), mid = va.clone().add(vb).multiplyScalar(0.5); mid.y -= sag * 2;
  const curve = new THREE.QuadraticBezierCurve3(va, mid, vb), len = curve.getLength();
  const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.03, 4), M("#f4f0e8")); parent.add(line);
  const tri = new THREE.Shape(); tri.moveTo(-0.38, 0); tri.lineTo(0.38, 0); tri.lineTo(0, -0.9); tri.closePath();
  const tg = new THREE.ShapeGeometry(tri), n = Math.floor(len / 1.05), mats = colors.map((c) => M(c, { side: THREE.DoubleSide, roughness: 0.9 }));
  const dir = vb.clone().sub(va).setY(0).normalize(), yaw = Math.atan2(-dir.z, dir.x);
  for (let i = 1; i < n; i++) { const p = curve.getPointAt(i / n), m = new THREE.Mesh(tg, mats[i % mats.length]); m.position.copy(p); m.rotation.y = yaw; m.castShadow = true; parent.add(m); }
};
const giftBox = (parent: THREE.Object3D, pos: [number, number, number], s: number, c: string, ribbon: string) => {
  box(parent, [s, s * 0.8, s], [pos[0], pos[1] + s * 0.4, pos[2]], M(c, { roughness: 0.6 }));
  box(parent, [s * 1.02, s * 0.82, s * 0.16], [pos[0], pos[1] + s * 0.4, pos[2]], M(ribbon, { roughness: 0.4 })); box(parent, [s * 0.16, s * 0.82, s * 1.02], [pos[0], pos[1] + s * 0.4, pos[2]], M(ribbon, { roughness: 0.4 }));
  ico(parent, s * 0.16, [pos[0], pos[1] + s * 0.86, pos[2]], M(ribbon), 0);
};
const flowerPot = (parent: THREE.Object3D, x: number, z: number, flowers: string[], seed: number, sc = 1) => {
  const r = rng(seed); disc(parent, 0.75 * sc, 1.3 * sc, [x, 0.65 * sc, z], M("#b8643a", { roughness: 0.85 }), 14, 0.9 * sc);
  for (let k = 0; k < 7; k++) ico(parent, 0.42 * sc, [x + (r() - 0.5) * 1.1 * sc, (1.5 + r() * 0.5) * sc, z + (r() - 0.5) * 1.1 * sc], M(["#3f7a34", "#4a8a3a"][k % 2]), 0);
  for (let k = 0; k < 9; k++) ico(parent, 0.17 * sc, [x + (r() - 0.5) * 1.3 * sc, (1.8 + r() * 0.6) * sc, z + (r() - 0.5) * 1.3 * sc], M(flowers[k % flowers.length], { roughness: 0.7 }), 0);
};
/** a bare tree: a crooked trunk splitting into thin branches */
const bareTree = (parent: THREE.Object3D, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), bark = M("#4a3a2e", { roughness: 1 });
  const limb = (a: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    const b = a.clone().add(dir.clone().multiplyScalar(len)), m = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.7, rad, len, 7), bark);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); m.castShadow = true; parent.add(m);
    if (depth <= 0) return;
    const n = depth > 2 ? 2 : 3;
    for (let k = 0; k < n; k++) { const d = dir.clone().add(new THREE.Vector3((r() - 0.5) * 1.4, 0.2 + r() * 0.5, (r() - 0.5) * 1.4)).normalize(); limb(b, d, len * (0.6 + r() * 0.15), rad * 0.62, depth - 1); }
  };
  limb(new THREE.Vector3(x, 0, z), new THREE.Vector3(0.08, 1, 0.04).normalize(), h * 0.42, 0.55, 4);
  for (let k = 0; k < 14; k++) box(parent, [0.36, 0.03, 0.26], [x + (r() - 0.5) * 7, 0.03, z + (r() - 0.5) * 7], M(["#8a5a2a", "#a8742e", "#6a4a2a"][k % 3]), { cast: false, rot: [0, r() * 3, 0] });
};

// ================================================================ booth paintings
const sky = (g: CanvasRenderingContext2D, w: number, h: number, a: string, b: string) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, w, h); };
const PAINT: Record<string, (g: CanvasRenderingContext2D, w: number, h: number) => void> = {
  watch: (g, w, h) => {
    sky(g, w, h, "#1e2a5a", "#4a5aa0"); const cx = w / 2, cy = h * 0.42, R = h * 0.3;
    g.fillStyle = "#8a6418"; g.fillRect(cx - R * 0.35, cy - R * 1.45, R * 0.7, R * 2.9);                  // the strap
    const gr = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 10, cx, cy, R * 1.1); gr.addColorStop(0, "#fff0a8"); gr.addColorStop(1, "#b8861e");
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R * 1.08, 0, 7); g.fill(); g.fillStyle = "#fbf6e8"; g.beginPath(); g.arc(cx, cy, R * 0.9, 0, 7); g.fill();
    g.fillStyle = "#2a2a30"; for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; g.fillRect(cx + Math.sin(a) * R * 0.78 - 4, cy - Math.cos(a) * R * 0.78 - 4, 8, 8); }
    g.strokeStyle = "#2a2a30"; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * 0.45, cy - R * 0.25); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - R * 0.1, cy - R * 0.7); g.stroke();
    g.fillStyle = "#c8302a"; g.beginPath(); g.roundRect(w * 0.18, h * 0.8, w * 0.64, h * 0.11, 30); g.fill(); g.beginPath(); g.roundRect(w * 0.32, h * 0.72, w * 0.32, h * 0.1, 26); g.fill();   // a red sports car
    g.fillStyle = "#1a1a1a"; for (const x of [0.3, 0.7]) { g.beginPath(); g.arc(w * x, h * 0.92, h * 0.045, 0, 7); g.fill(); }
    g.fillStyle = "#ffe8a0"; for (let k = 0; k < 30; k++) g.fillRect((k * 97) % w, (k * 53) % (h * 0.6), 3, 3);
  },
  mansion: (g, w, h) => {
    sky(g, w, h, "#7ab8e8", "#e8f2f8"); g.fillStyle = "#6aa84a"; g.fillRect(0, h * 0.7, w, h * 0.3);
    const wing = (x0: number, x1: number, y0: number) => { g.fillStyle = "#f8e8ec"; g.fillRect(x0, y0, x1 - x0, h * 0.7 - y0); g.fillStyle = "#3a5a8a"; for (let x = x0 + 14; x < x1 - 24; x += 38) for (let y = y0 + 20; y < h * 0.66; y += 46) g.fillRect(x, y, 22, 30); };
    wing(w * 0.04, w * 0.3, h * 0.38); wing(w * 0.7, w * 0.96, h * 0.38); wing(w * 0.3, w * 0.7, h * 0.24);
    g.fillStyle = "#d8506a"; for (const [x0, x1, y] of [[0.02, 0.32, 0.38], [0.68, 0.98, 0.38]]) { g.beginPath(); g.moveTo(w * x0, h * y); g.lineTo(w * (x0 + x1) / 2, h * (y - 0.1)); g.lineTo(w * x1, h * y); g.fill(); }
    g.beginPath(); g.moveTo(w * 0.28, h * 0.24); g.lineTo(w * 0.5, h * 0.08); g.lineTo(w * 0.72, h * 0.24); g.fill();
    g.fillStyle = "#ffffff"; for (let k = 0; k < 6; k++) g.fillRect(w * 0.34 + k * w * 0.064, h * 0.4, 12, h * 0.3);   // columns
    g.fillStyle = "#e8c040"; g.beginPath(); g.arc(w * 0.5, h * 0.16, 14, 0, 7); g.fill();
    g.fillStyle = "#7ac8e8"; g.beginPath(); g.ellipse(w * 0.5, h * 0.86, w * 0.18, h * 0.05, 0, 0, 7); g.fill();        // the pool
    for (const x of [0.12, 0.88]) { g.fillStyle = "#6a4a2a"; g.fillRect(w * x - 5, h * 0.5, 10, h * 0.3); g.fillStyle = "#3a8a3a"; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(w * x + Math.cos(k * 1.3) * 26, h * 0.5 + Math.sin(k * 1.3) * 8, 34, 9, k * 1.3, 0, 7); g.fill(); } }
  },
  tower: (g, w, h) => {
    sky(g, w, h, "#3a7ad8", "#d8ecf8"); g.fillStyle = "rgba(255,255,255,0.9)"; for (const [x, y, s] of [[0.2, 0.25, 40], [0.8, 0.4, 50]]) { g.beginPath(); g.arc(w * x, h * y, s, 0, 7); g.arc(w * x + s, h * y + 8, s * 0.8, 0, 7); g.fill(); }
    g.fillStyle = "#8a9aaa"; g.fillRect(w * 0.18, h * 0.55, w * 0.14, h * 0.45); g.fillRect(w * 0.7, h * 0.5, w * 0.16, h * 0.5);
    const tg = g.createLinearGradient(w * 0.38, 0, w * 0.62, 0); tg.addColorStop(0, "#4a7ab0"); tg.addColorStop(0.5, "#a8d0f0"); tg.addColorStop(1, "#3a5a90");
    g.fillStyle = tg; g.beginPath(); g.moveTo(w * 0.38, h); g.lineTo(w * 0.42, h * 0.1); g.lineTo(w * 0.5, h * 0.04); g.lineTo(w * 0.58, h * 0.1); g.lineTo(w * 0.62, h); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 2; for (let y = h * 0.12; y < h; y += 18) { g.beginPath(); g.moveTo(w * 0.4, y); g.lineTo(w * 0.6, y); g.stroke(); }
    g.fillStyle = "#e8c040"; g.fillRect(w * 0.42, h * 0.1, w * 0.16, 10);
  },
  ranch: (g, w, h) => {
    sky(g, w, h, "#8ac8f0", "#f2f0d8"); g.fillStyle = "#7ab04a"; g.beginPath(); g.moveTo(0, h * 0.6); g.quadraticCurveTo(w * 0.3, h * 0.45, w * 0.6, h * 0.58); g.quadraticCurveTo(w * 0.85, h * 0.66, w, h * 0.55); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = "#b8342a"; g.fillRect(w * 0.62, h * 0.36, w * 0.26, h * 0.24); g.beginPath(); g.moveTo(w * 0.6, h * 0.37); g.lineTo(w * 0.75, h * 0.24); g.lineTo(w * 0.9, h * 0.37); g.fill();
    g.fillStyle = "#f4f0e8"; g.fillRect(w * 0.71, h * 0.46, w * 0.08, h * 0.14); for (let x = 0; x < w; x += 42) g.fillRect(x, h * 0.74, 8, h * 0.1); g.fillRect(0, h * 0.76, w, 7); g.fillRect(0, h * 0.81, w, 7);
    for (const [x, y, c] of [[0.2, 0.66, "#8a5a32"], [0.42, 0.7, "#f4f0e8"], [0.32, 0.9, "#5a3a24"]] as [number, number, string][]) {
      g.fillStyle = c; g.beginPath(); g.ellipse(w * x, h * y, 46, 24, 0, 0, 7); g.fill(); g.fillRect(w * x + 30, h * y - 46, 16, 40); g.beginPath(); g.ellipse(w * x + 46, h * y - 46, 20, 12, 0.3, 0, 7); g.fill();
      for (const dx of [-30, -14, 14, 30]) g.fillRect(w * x + dx, h * y + 10, 7, 34);
    }
  },
  candy: (g, w, h) => {
    sky(g, w, h, "#f8c8e0", "#fff0f6"); g.fillStyle = "#f4a0c8"; g.fillRect(w * 0.2, h * 0.4, w * 0.6, h * 0.6);
    for (const x of [0.28, 0.5, 0.72]) { g.fillStyle = "#e870a8"; g.fillRect(w * x - 18, h * 0.16, 36, h * 0.26); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(w * x, h * 0.12, 26, 0, 7); g.arc(w * x + 22, h * 0.08, 20, 0, 7); g.fill(); }
    for (const [x, y, c] of [[0.12, 0.7, "#e84a4a"], [0.88, 0.62, "#4a9ae8"], [0.5, 0.78, "#f2c230"]] as [number, number, string][]) {
      g.fillStyle = "#f4f0e8"; g.fillRect(w * x - 5, h * y, 10, h * 0.3); g.fillStyle = c; g.beginPath(); g.arc(w * x, h * y, 48, 0, 7); g.fill();
      g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.beginPath(); for (let a = 0; a < 14; a += 0.2) { const rr = a * 3.3; g.lineTo(w * x + Math.cos(a) * rr, h * y + Math.sin(a) * rr); } g.stroke();
    }
    g.fillStyle = "#ffffff"; for (let y = h * 0.48; y < h * 0.9; y += 52) for (let x = w * 0.26; x < w * 0.76; x += 56) g.fillRect(x, y, 30, 30);
  },
  yacht: (g, w, h) => {
    sky(g, w, h, "#4aa0e0", "#e8f6fc"); g.fillStyle = "#f8e08a"; g.beginPath(); g.arc(w * 0.8, h * 0.2, 40, 0, 7); g.fill();
    g.fillStyle = "#1e6aa8"; g.fillRect(0, h * 0.62, w, h * 0.38); g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 3; for (let y = h * 0.68; y < h; y += 24) { g.beginPath(); for (let x = 0; x < w; x += 30) g.lineTo(x, y + Math.sin(x * 0.05) * 4); g.stroke(); }
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w * 0.12, h * 0.58); g.lineTo(w * 0.88, h * 0.58); g.lineTo(w * 0.78, h * 0.7); g.lineTo(w * 0.2, h * 0.7); g.fill();
    g.fillRect(w * 0.3, h * 0.48, w * 0.4, h * 0.1); g.fillRect(w * 0.38, h * 0.4, w * 0.24, h * 0.08); g.fillStyle = "#2a3a5a"; for (let x = w * 0.33; x < w * 0.68; x += 32) g.fillRect(x, h * 0.51, 20, 12);
    g.fillStyle = "#c8a030"; g.fillRect(w * 0.12, h * 0.6, w * 0.76, 6);
    g.strokeStyle = "#3a3a3a"; g.lineWidth = 3; for (const [x, y] of [[0.2, 0.25], [0.3, 0.2], [0.5, 0.3]]) { g.beginPath(); g.moveTo(w * x - 14, h * y); g.quadraticCurveTo(w * x - 7, h * y - 8, w * x, h * y); g.quadraticCurveTo(w * x + 7, h * y - 8, w * x + 14, h * y); g.stroke(); }
  },
};
const paintingTex = (k: string) => tex("pa_paint_" + k, 768, 560, (g, w, h) => { PAINT[k](g, w, h); grime(g, w, h, k.length, 0.15, false); });

type Booth = { name: string; sub: string; paint: string; color: string; trim: string; awn: [string, string]; balloons: string[]; gifts: [string, string] };
const BOOTHS: [number, 1 | -1, Booth][] = [
  [-15, -1, { name: "GOLDWATCH", sub: "FAMILY", paint: "watch", color: "#1e2a4a", trim: "#d8a830", awn: ["#1e2a4a", "#e8c050"], balloons: ["#e8c040", "#d8a830", "#f4e0a0"], gifts: ["#1e2a4a", "#e8c040"] }],
  [-15, 1, { name: "THE GRAND MANSION", sub: "40 ROOMS • POOL", paint: "mansion", color: "#a8204a", trim: "#e8c060", awn: ["#c8305a", "#fbeef2"], balloons: ["#e84a7a", "#f4a0c0", "#ffffff"], gifts: ["#f4a0c0", "#c8305a"] }],
  [-4, -1, { name: "SKY TOWER", sub: "PENTHOUSE", paint: "tower", color: "#2a4a7a", trim: "#c8d8e8", awn: ["#3a6ab0", "#f4f8fc"], balloons: ["#4a8ae8", "#a8d0f8", "#ffffff"], gifts: ["#3a6ab0", "#ffffff"] }],
  [-4, 1, { name: "PONY RANCH", sub: "6 PONIES", paint: "ranch", color: "#7a4a2a", trim: "#f2e2b8", awn: ["#3a8a4a", "#f8f4e8"], balloons: ["#4ab05a", "#f2c230", "#ffffff"], gifts: ["#3a8a4a", "#f2c230"] }],
  [7, -1, { name: "CANDY FACTORY", sub: "ALL YOU CAN EAT", paint: "candy", color: "#d8508a", trim: "#ffffff", awn: ["#e870a8", "#ffffff"], balloons: ["#e870a8", "#f2c230", "#8ad0f0"], gifts: ["#e870a8", "#ffffff"] }],
  [7, 1, { name: "YACHT CLUB", sub: "OCEAN VIEW", paint: "yacht", color: "#1e4a7a", trim: "#e8c050", awn: ["#1e4a7a", "#f4f8fc"], balloons: ["#2a6ad8", "#ffffff", "#e84a4a"], gifts: ["#1e4a7a", "#e84a4a"] }],
];
/** a parent's stall; local +Z faces the aisle; counter front at local z 1.0 */
const booth = (scene: THREE.Scene, z: number, side: 1 | -1, b: Booth, seed: number) => {
  const g = group(scene, [side * 13, 0, z], side < 0 ? PI / 2 : -PI / 2), r = rng(seed);
  const deck = MT(rep(woodPlanks("#b08a5a", seed), 2, 1)), body = M(b.color, { roughness: 0.55 }), trim = M(b.trim, { roughness: 0.35, metalness: b.trim === "#d8a830" || b.trim === "#e8c050" || b.trim === "#e8c060" ? 0.5 : 0 });
  box(g, [8.6, 0.3, 5], [0, 0.15, -1], deck);
  box(g, [7.2, 2.6, 1.2], [0, 1.6, 0.4], body); box(g, [7.6, 0.22, 1.6], [0, 3.0, 0.4], trim); box(g, [7.4, 0.2, 1.3], [0, 0.4, 0.42], trim);
  sign(g, [b.name, b.sub], [0, 1.75, 1.03], 6.2, 1.5, { bg: b.color, fg: b.trim, font: 1.25, depth: 0.04 });
  box(g, [8, 7.8, 0.3], [0, 4.2, -3.2], body);
  const pw = 5.4, ph = 3.95; box(g, [pw, ph, 0.08], [0, 5.3, -3.0], MT(paintingTex(b.paint), { roughness: 0.6 }));
  const gold = M("#d8a830", { metalness: 0.6, roughness: 0.3 });
  for (const [w, h, x, y] of [[pw + 0.7, 0.35, 0, 5.3 + ph / 2 + 0.17], [pw + 0.7, 0.35, 0, 5.3 - ph / 2 - 0.17], [0.35, ph, -pw / 2 - 0.17, 5.3], [0.35, ph, pw / 2 + 0.17, 5.3]]) box(g, [w, h, 0.25], [x, y, -2.95], gold);
  for (const sx of [-1, 1]) for (const zz of [1.1, -3.1]) cyl(g, 0.17, 9.2, [sx * 3.95, 4.6, zz], "y", trim, 10);
  const can = box(g, [8.8, 0.22, 5.4], [0, 9.3, -1], MT(rep(awningTex(b.awn[0], b.awn[1]), 4, 1), { roughness: 0.8 })); can.rotation.x = -0.12;
  for (let k = 0; k < 11; k++) { const sc = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12, PI, PI), M(k % 2 ? b.awn[1] : b.awn[0], { side: THREE.DoubleSide })); sc.position.set(-4 + k * 0.8, 9.0, 1.72); g.add(sc); }
  sign(g, [b.name], [0, 10.35, -0.6], 6.4, 1.2, { bg: b.trim, fg: b.color, depth: 0.12 });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) balloon(g, [sx * 4.3 + (r() - 0.5) * 0.9, 9.6 + k * 0.9 + r() * 0.4, 1.4 + (r() - 0.5) * 0.6], b.balloons[(k + (sx > 0 ? 1 : 0)) % 3], 3.2 + k * 0.6);
  // the counter top: gifts, a vase of flowers, a little gold trophy, brochures
  giftBox(g, [-2.6, 3.1, 0.4], 0.8, b.gifts[0], b.gifts[1]); giftBox(g, [-1.7, 3.1, 0.6], 0.55, b.gifts[1], b.gifts[0]);
  disc(g, 0.22, 0.7, [2.6, 3.45, 0.4], M("#e8f0f4", { roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.7 }), 12);
  for (let k = 0; k < 6; k++) ico(g, 0.2, [2.6 + (r() - 0.5) * 0.6, 4.0 + r() * 0.4, 0.4 + (r() - 0.5) * 0.5], M(["#e84a6a", "#f2c230", "#ffffff"][k % 3]), 0);
  disc(g, 0.25, 0.12, [1.3, 3.17, 0.5], gold, 12); disc(g, 0.08, 0.4, [1.3, 3.43, 0.5], gold, 8); disc(g, 0.26, 0.4, [1.3, 3.8, 0.5], gold, 12, 0.34);
  for (let k = 0; k < 3; k++) box(g, [0.8, 0.04, 1.0], [0.1, 3.13 + k * 0.04, 0.4], M(["#ffffff", b.awn[0], b.trim][k]), { rot: [0, k * 0.2, 0] });
  plane(g, 6.4, 3.6, [0, 0.32, 2.9], M("#8a1a24", { roughness: 0.95 }), 0, -PI / 2);
  for (const sx of [-1, 1]) flowerPot(g, sx * 3.6, 2.6, ["#e84a6a", "#f2c230", "#ffffff", b.balloons[0]], seed + sx, 0.9);
  return g;
};

// ================================================================ choosingDay: the square on Choosing Day
export type ChoosingDayParams = { seed: number };
export const CHOOSING_DAY_DEFAULTS: ChoosingDayParams = { seed: 3 };
const homeSignTex = () => tex("pa_homesign", 1024, 160, (g, w, h) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a5a32"; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = "#6a3a1e"; g.font = FONT(64, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SUNFLOWER HOME FOR CHILDREN", w / 2, h / 2 + 4);
  g.fillStyle = "#e8b030"; for (const x of [48, w - 48]) { for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 22, h / 2 + Math.sin(a) * 22, 14, 6, a, 0, 7); g.fill(); } g.fillStyle = "#6a3a1e"; g.beginPath(); g.arc(x, h / 2, 14, 0, 7); g.fill(); g.fillStyle = "#e8b030"; }
});
const drawingTex = (k: number) => tex("pa_drawing" + k, 128, 128, (g, w, h) => {      // a child's drawing taped in a window
  const r = rng(k + 40); g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, w, h);
  g.fillStyle = ["#f2c230", "#e84a4a", "#3a8ad8"][k % 3]; g.beginPath(); g.arc(24 + r() * 20, 26, 14, 0, 7); g.fill();
  g.strokeStyle = "#3a3a3a"; g.lineWidth = 3; for (let p = 0; p < 2 + (k % 2); p++) { const x = 40 + p * 30; g.beginPath(); g.arc(x, 66, 8, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 74); g.lineTo(x, 100); g.moveTo(x - 10, 84); g.lineTo(x + 10, 84); g.moveTo(x, 100); g.lineTo(x - 8, 116); g.moveTo(x, 100); g.lineTo(x + 8, 116); g.stroke(); }
  g.fillStyle = "#e84a6a"; g.beginPath(); g.arc(104, 40, 7, 0, 7); g.arc(112, 40, 7, 0, 7); g.moveTo(97, 43); g.lineTo(108, 56); g.lineTo(119, 43); g.fill();   // a heart
});
const childrensHome = (scene: THREE.Scene, seed: number) => {
  const W = 48, H = 19.5, D = 12, z0 = -40, wall = MT(rep(stuccoTex("#f2e2c4", 3), W / 10, H / 10)), trim = M("#fbf6ec", { roughness: 0.6 }), r = rng(seed);
  box(scene, [W, H, D], [0, H / 2, z0 - D / 2], wall);
  box(scene, [W + 0.6, 0.5, D + 0.6], [0, H, z0 - D / 2], trim);
  const rf = MT(rep(roofTex("#b8583a"), W / 6, 2)), half = D / 2 + 0.8, rise = 5.5, len = Math.hypot(half, rise), a = Math.atan2(rise, half);
  for (const s of [-1, 1]) { const m = box(scene, [W + 1.6, 0.4, len], [0, H + rise / 2, z0 - D / 2 + (s * half) / 2], rf); m.rotation.x = s * a; }
  for (const x of [-15, 15]) { box(scene, [1.8, 3.2, 1.8], [x, H + 4.4, z0 - D / 2 - 1.5], MT(rep(brickTex("#9a5a44", "#c8bca8", 2), 0.4, 0.6))); }
  // three floors of windows, flower boxes, kids' drawings
  const glass = M("#3a5470", { roughness: 0.15, metalness: 0.3 }), frame = M("#3a6a5a", { roughness: 0.5 });
  let d = 0;
  for (let fl = 0; fl < 3; fl++) for (let k = 0; k < 10; k++) {
    const x = -21 + k * 4.67; if (fl === 0 && Math.abs(x) < 5) continue;
    const y = 3.6 + fl * 5.6, zf = z0 + 0.02;
    box(scene, [2.4, 3.2, 0.1], [x, y, zf], glass); box(scene, [2.8, 0.3, 0.3], [x, y + 1.75, zf + 0.12], frame); box(scene, [2.9, 0.28, 0.5], [x, y - 1.75, zf + 0.2], trim);
    box(scene, [0.12, 3.2, 0.14], [x, y, zf + 0.06], frame); box(scene, [2.4, 0.12, 0.14], [x, y + 0.2, zf + 0.06], frame);
    for (const sx of [-1, 1]) box(scene, [0.8, 3.3, 0.14], [x + sx * 1.7, y, zf + 0.1], M("#4a8a6a", { roughness: 0.6 }));
    if (r() < 0.55) box(scene, [0.8, 0.8, 0.02], [x + (r() - 0.5) * 0.8, y + (r() - 0.5) * 0.8, zf + 0.07], MT(drawingTex(d++ % 6), { roughness: 0.9 }));
    if (fl > 0 || r() < 0.5) { box(scene, [2.6, 0.5, 0.6], [x, y - 2.15, zf + 0.35], M("#8a5a32")); for (let q = 0; q < 6; q++) ico(scene, 0.2, [x - 1.1 + q * 0.44, y - 1.8, zf + 0.4], M(["#e84a6a", "#f2c230", "#ffffff", "#c85af0"][q % 4]), 0); }
  }
  // the entrance: steps, four columns, a pediment with a clock, the sign, a double door
  for (let k = 0; k < 4; k++) box(scene, [12 - k * 0.6, 0.35, 3.2 - k * 0.6], [0, 0.175 + k * 0.35, z0 + 1.6 - k * 0.3], M("#d8d0c0", { roughness: 0.85 }));
  box(scene, [3.8, 5.6, 0.2], [0, 4.2, z0 + 0.05], M("#6a3a22", { roughness: 0.6 })); box(scene, [0.1, 5.4, 0.25], [0, 4.2, z0 + 0.12], M("#3a2014"));
  for (const sx of [-1, 1]) { disc(scene, 0.12, 0.12, [sx * 0.5, 4.2, z0 + 0.24], M("#d8a830", { metalness: 0.6 }), 8); }
  for (const x of [-4.6, -2.6, 2.6, 4.6]) cyl(scene, 0.42, 7.6, [x, 5.2, z0 + 2.3], "y", trim, 14);
  box(scene, [11, 1.3, 3.4], [0, 9.3, z0 + 1.4], trim);
  const ped = new THREE.Shape(); ped.moveTo(-5.8, 0); ped.lineTo(5.8, 0); ped.lineTo(0, 2.6); ped.closePath();
  const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 0.8, bevelEnabled: false }), trim); pm.position.set(0, 9.65, z0 + 2.4); pm.castShadow = true; scene.add(pm);
  disc(scene, 0.75, 0.15, [0, 10.6, z0 + 3.25], M("#fbf6ec"), 24).rotation.x = PI / 2;
  box(scene, [0.06, 0.55, 0.04], [0, 10.82, z0 + 3.35], M("#2a2a2a")); box(scene, [0.4, 0.06, 0.04], [0.18, 10.6, z0 + 3.35], M("#2a2a2a"));
  box(scene, [10.6, 1.15, 0.12], [0, 9.3, z0 + 3.16], MT(homeSignTex(), { roughness: 0.6 }));
};
export const buildChoosingDay = (scene: THREE.Scene, p: ChoosingDayParams): Vfx[] => {
  plane(scene, 1200, 1200, [0, -0.05, 0], M("#8a8478", { roughness: 1 }), 0, -PI / 2);
  const st = rep(slabTex(p.seed), 1, 1); box(scene, [120, 0.2, 120], [0, -0.1, -4], MT(st, { roughness: 0.9 }), { cast: false, uv: 4 });
  plane(scene, 34, 34, [0, 0.01, 2], MT(paversTex(), { roughness: 0.9 }), 0, -PI / 2).receiveShadow = true;
  plane(scene, 3.2, 52, [0, 0.03, -3], MT(rep(tex("pa_carpet", 128, 512, (g, w, h) => { g.fillStyle = "#8a1a24"; g.fillRect(0, 0, w, h); g.fillStyle = "#d8a830"; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); grime(g, w, h, 4, 0.2, false); }), 1, 4), { roughness: 0.95 }), 0, -PI / 2);
  childrensHome(scene, p.seed);
  // the stage and the CHOOSING DAY arch
  const red = M("#a8202e", { roughness: 0.8 }), cream = M("#fbf2e0", { roughness: 0.6 }), gold = M("#d8a830", { metalness: 0.55, roughness: 0.32 });
  box(scene, [20, 1.2, 8], [0, 0.6, -27], MT(rep(woodPlanks("#a8784a", 4), 4, 2)));
  box(scene, [20.2, 1.0, 0.1], [0, 0.55, -22.98], MT(rep(awningTex("#a8202e", "#fbf2e0"), 10, 1)));
  for (let k = 0; k < 3; k++) box(scene, [5, 0.4, 0.8], [0, 0.2 + k * 0.4, -21.4 - k * 0.8 + 0.0], M("#b08a5a"));
  box(scene, [1.6, 2.8, 1.0], [-5, 2.6, -28], M("#6a3a22", { roughness: 0.55 })); cyl(scene, 0.04, 1.6, [-5, 4.6, -27.8], "y", M("#2a2a2a"), 6); ico(scene, 0.14, [-5, 5.4, -27.7], M("#2a2a2a"), 1);
  for (const sx of [-1, 1]) {
    box(scene, [1.8, 15, 1.8], [sx * 11.5, 7.5, -24], cream); box(scene, [2.4, 1, 2.4], [sx * 11.5, 0.5, -24], gold); box(scene, [2.4, 0.6, 2.4], [sx * 11.5, 15.2, -24], gold);
    const r = rng(sx + 9); for (let k = 0; k < 40; k++) { const a = k * 0.55, y = 1.2 + k * 0.34; ico(scene, 0.26, [sx * 11.5 + Math.cos(a) * 1.0, y, -24 + Math.sin(a) * 1.0], M(["#e84a6a", "#f2c230", "#ffffff", "#3f8a3a", "#3f8a3a"][Math.floor(r() * 5)]), 0); }
  }
  box(scene, [25.4, 2.8, 1.2], [0, 14.4, -24], red); box(scene, [25.6, 0.3, 1.4], [0, 15.9, -24], gold); box(scene, [25.6, 0.3, 1.4], [0, 12.9, -24], gold);
  sign(scene, ["CHOOSING DAY"], [0, 14.4, -23.36], 17, 2.3, { bg: "#a8202e", fg: "#f8d870", depth: 0.04 });
  for (const sx of [-1, 1]) { const st2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.8, 0), gold); st2.position.set(sx * 10, 16.8, -24); st2.rotation.z = PI / 4; scene.add(st2); }
  for (const c of ["#e84a6a", "#f2c230", "#4a8ae8"]) balloon(scene, [-12.6 + (c.length % 3), 16.6 + (c.charCodeAt(1) % 3) * 0.6, -23], c, 2.6);
  for (const c of ["#4ab05a", "#e870a8", "#f2c230"]) balloon(scene, [12.4 - (c.charCodeAt(2) % 3) * 0.5, 16.4 + (c.charCodeAt(1) % 3) * 0.6, -23], c, 2.6);
  // the booths, the lamp posts down the aisle, bunting over it
  BOOTHS.forEach(([z, side, b], i) => booth(scene, z, side, b, p.seed * 10 + i));
  const flags = ["#e84a4a", "#f2c230", "#3a8ad8", "#4ab05a", "#e870a8", "#ffffff"];
  for (const z of [-10, 1, 12]) for (const sx of [-1, 1]) lampPost(scene, sx * 7.2, z, 0);
  for (const z of [-10, 1, 12]) bunting(scene, [-7.2, 11.6, z], [7.2, 11.6, z], 0.8, flags);
  for (const sx of [-1, 1]) { bunting(scene, [sx * 10.6, 12.2, -23.6], [sx * 7.2, 11.6, -10], 0.6, flags); bunting(scene, [sx * 7.2, 11.6, -10], [sx * 7.2, 11.6, 1], 0.5, flags); bunting(scene, [sx * 7.2, 11.6, 1], [sx * 7.2, 11.6, 12], 0.5, flags); }
  // trees, flower pots and shops round the square
  for (const [x, z, h, s] of [[-21, -24, 15, 1], [21, -24, 15, 2], [-21, -9, 14, 3], [21, -9, 14, 4], [-21, 3, 15, 5], [21, 3, 15, 6], [-20, 18, 13, 7]] as [number, number, number, number][]) {
    disc(scene, 1.8, 0.8, [x, 0.4, z], M("#c8beac", { roughness: 0.9 }), 18); tree(scene, x, z, h, s + 50, 0.8, ["#4a8a3a", "#3f7a34", "#5a9a40"][s % 3], s % 2 ? "#f4b8c8" : undefined);
  }
  for (const [x, z] of [[-6.4, 18], [6.4, 18], [-6.4, -20], [6.4, -20]]) flowerPot(scene, x, z, ["#e84a6a", "#f2c230", "#ffffff"], x * 3 + z, 1);
  const LEFT: [number, number, Shop][] = [
    [-34, -18, { kind: "bakery", name: "DAILY BREAD", color: "#b8742a", awn: ["#e8742a", "#f8f0e0"], wall: { stucco: "#f0dcb8" }, floors: 3 }],
    [-18, -2, { kind: "toys", name: "TOY CASTLE", color: "#e8a02a", awn: ["#f2c230", "#e84a4a"], wall: { brick: "#b86a50" }, floors: 3 }],
    [-2, 14, { kind: "cafe", name: "CORNER CAFE", sub: "COFFEE • TEA", color: "#5a3a2a", awn: ["#5a3a2a", "#e8d8b8"], wall: { stucco: "#d8c8a8" }, floors: 3 }],
    [14, 30, { kind: "flowers", name: "GREEN THUMB", color: "#3a8a4a", awn: ["#3a9a4a", "#f8f4e8"], wall: { brick: "#8a5a48" }, floors: 3 }],
  ];
  const RIGHT: [number, number, Shop][] = [
    [-30, -14, { kind: "icecream", name: "SCOOPS", sub: "ICE CREAM", color: "#e87ab8", awn: ["#ff8ac8", "#ffffff"], wall: { stucco: "#f8e0e8" }, floors: 3 }],
    [-14, 2, { kind: "books", name: "STORY HOUSE", color: "#2a4a6a", awn: ["#2a5a8a", "#f4f0e8"], wall: { brick: "#9a5a44" }, floors: 3 }],
    [2, 18, { kind: "deli", name: "DELI MART", color: "#2a6a3a", awn: ["#2a7a3a", "#f2f2e8"], wall: { stucco: "#e8dcc0" }, floors: 3 }],
    [18, 34, { kind: "shoes", name: "STEP UP SHOES", color: "#3a3a8a", awn: ["#4a4aa8", "#ffffff"], wall: { brick: "#8a4a40" }, floors: 3 }],
  ];
  const gl = group(scene, [-36, 0, 0], PI / 2), gr = group(scene, [38, 0, 0], -PI / 2);
  LEFT.forEach(([a, b, s], i) => shopHouse(gl, a, b, 0, 1, s, 60 + i, false));
  RIGHT.forEach(([a, b, s], i) => shopHouse(gr, a, b, 0, 1, s, 70 + i, false));
  // THE CORNER: a low old wall, a bare tree, a broken bench, a crate with one carved horse, an old lamp that is off
  const wallM = MT(rep(stoneTex("#a89a88", "w"), 3, 0.4));
  box(scene, [13, 2.2, 1.0], [24.5, 1.1, 14.5], wallM); box(scene, [13.2, 0.3, 1.2], [24.5, 2.3, 14.5], M("#8a8070", { roughness: 0.95 }));
  box(scene, [2.4, 3.2, 0.04], [21.2, 1.3, 15.03], MT(tex("pa_poster", 256, 340, (g, w, h) => { g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, w, h); g.fillStyle = "#a8202e"; g.font = FONT(34, 900); g.textAlign = "center"; g.fillText("CHOOSING", w / 2, 60); g.fillText("DAY", w / 2, 100); g.fillStyle = "#6a5a4a"; g.font = FONT(20, 700); g.fillText("ALL KIDS OF TEN", w / 2, 150); g.fillRect(40, 190, w - 80, 4); g.fillRect(40, 220, w - 120, 4); g.fillRect(40, 250, w - 100, 4); grime(g, w, h, 7, 1.2, true); g.fillStyle = "#8a8070"; g.beginPath(); g.moveTo(w, h); g.lineTo(w - 90, h); g.lineTo(w, h - 120); g.fill(); }), { roughness: 0.95 }));
  bareTree(scene, 27.5, 16.8, 18, 5);
  const bg = group(scene, [26.8, 0, 21.2], -0.5), wd = M("#7a6a58", { roughness: 0.95 }), iron = M("#2a2a2e", { metalness: 0.4 });
  box(bg, [4.4, 0.16, 0.4], [0, 1.6, -0.5], wd); box(bg, [3.2, 0.16, 0.4], [-0.6, 1.6, 0], wd); box(bg, [2.0, 0.16, 0.4], [0.9, 1.45, 0.5], wd, { rot: [0, 0, -0.18] });
  box(bg, [4.4, 0.36, 0.12], [0, 2.4, -0.85], wd); for (const sx of [-1.9, 1.9]) { box(bg, [0.18, 1.6, 1.5], [sx, 0.8, -0.1], iron); box(bg, [0.18, 1.9, 0.18], [sx, 2.4, -0.85], iron); }
  box(scene, [1.6, 1.3, 1.3], [21.6, 0.65, 16.6], MT(rep(woodPlanks("#8a6a48", 9), 0.5, 0.5)), { rot: [0, 0.3, 0] });
  const horse = toyMesh("horse", 3, { wood: 1 }); horse.position.set(21.6, 1.3, 16.6); horse.rotation.y = 0.9; horse.scale.setScalar(0.62); scene.add(horse);
  const lp = group(scene, [19.2, 0, 15.6], 0); lp.rotation.z = 0.05; lampPost(lp, 0, 0, 0);
  for (let k = 0; k < 10; k++) { const rr = rng(k + 77); box(scene, [0.3, 0.03, 0.22], [20 + rr() * 9, 0.04, 16 + rr() * 6], M(["#8a5a2a", "#a8742e"][k % 2]), { cast: false, rot: [0, rr() * 3, 0] }); }
  return [];
};

// ================================================================ toyCottage: the cottage at dusk
export type ToyCottageParams = { seed: number; window: number };
export const TOY_COTTAGE_DEFAULTS: ToyCottageParams = { seed: 4, window: 1 };
export const buildToyCottage = (scene: THREE.Scene, p: ToyCottageParams): Vfx[] => {
  const r = rng(p.seed);
  plane(scene, 1200, 1200, [0, -0.02, 0], MT(rep(grassTex("pa", "#5a7a3a"), 120, 120), { roughness: 1 }), 0, -PI / 2);
  const dirt = M("#8a7254", { roughness: 1 });
  plane(scene, 3.4, 60, [1.7, 0.01, 36], dirt, 0, -PI / 2); plane(scene, 2.6, 7.4, [1.7, 0.01, 3.5], dirt, 0, -PI / 2);
  for (let k = 0; k < 40; k++) ico(scene, 0.08 + r() * 0.12, [1.7 + (r() - 0.5) * 3.6, 0.03, 4 + r() * 40], M("#7a6a5a"), 0);
  mountains(scene, p.seed, [0, -40], 260, 360, 14, -60, 0, "#3a4a52");
  // far village lights on a hill
  for (let k = 0; k < 9; k++) { const x = -120 + k * 30 + (r() - 0.5) * 12, z = -150 - r() * 30; box(scene, [7, 5, 6], [x, 2.5, z], M("#3a3a44")); box(scene, [1.2, 1.2, 0.1], [x - 1.5, 2.6, z + 3.05], M("#ffd8a0", { emissive: "#ffb860", emissiveIntensity: 0.9 })); }
  // the cottage: plank walls on a stone footing, a patched roof, one lit window, a door, a lantern, a chimney
  const W = 12, D = 10, H = 6.4, g = group(scene, [0, 0, 0], 0);
  box(g, [W + 0.5, 0.7, D + 0.5], [0, 0.35, -D / 2], MT(rep(stoneTex("#8a8070", "f"), 3, 0.3)));
  box(g, [W, H, D], [0, H / 2 + 0.6, -D / 2], MT(rep(woodPlanks("#7a5a3e", 7), W / 8, H / 8), { roughness: 0.9 }));
  for (const sx of [-1, 1]) for (const zz of [0.05, -D - 0.05]) box(g, [0.45, H, 0.45], [sx * (W / 2), H / 2 + 0.6, zz], M("#4a3424"));
  const half = D / 2 + 0.9, rise = 4.0, len = Math.hypot(half, rise), a = Math.atan2(rise, half), roofM = MT(rep(roofTex("#6a4a3a"), W / 5, 2));
  for (const s of [-1, 1]) {
    const slab = box(g, [W + 1.8, 0.35, len], [0, H + 0.6 + rise / 2, -D / 2 + (s * half) / 2], roofM); slab.rotation.x = s * a;
    if (s > 0) for (const [px, pz, c] of [[-3.2, 0.8, "#8a7a5a"], [2.6, -1.4, "#5a6a72"], [4.4, 1.6, "#7a4a32"]] as [number, number, string][]) box(slab, [2.0 + r(), 0.1, 1.6 + r() * 0.6], [px, 0.22, pz], M(c, { roughness: 0.95 }), { rot: [0, (r() - 0.5) * 0.3, 0] });
  }
  const gable = new THREE.Shape(); gable.moveTo(-D / 2, 0); gable.lineTo(D / 2, 0); gable.lineTo(0, rise); gable.closePath();
  for (const x of [-W / 2, W / 2]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), MT(rep(woodPlanks("#6a4a32", 8), 1, 0.5), { side: THREE.DoubleSide })); gm.rotation.y = PI / 2; gm.position.set(x, H + 0.6, -D / 2); g.add(gm); }
  box(g, [1.6, 4.2, 1.6], [3.4, H + 3.6, -6.5], MT(rep(stoneTex("#8a7a6a", "c"), 0.4, 0.6))); box(g, [2.0, 0.3, 2.0], [3.4, H + 5.8, -6.5], M("#4a4440"));
  // the door (dark, worn), a step, the lit window with a patched curtain, a lantern (off), a bench, a woodpile
  box(g, [2.4, 4.6, 0.2], [1.6, 2.9, 0.08], MT(rep(woodPlanks("#5a3a24", 11), 0.4, 0.8), { roughness: 0.85 })); disc(g, 0.1, 0.12, [2.5, 3.0, 0.24], M("#c8a050", { metalness: 0.6 }), 8).rotation.x = PI / 2;
  box(g, [2.8, 0.25, 0.3], [1.6, 5.3, 0.15], M("#4a3424")); box(g, [3.2, 0.45, 1.3], [1.6, 0.22, 0.65], M("#9a9080", { roughness: 0.95 }));
  const wk = p.window;
  box(g, [2.6, 2.3, 0.1], [-3, 3.6, 0.06], M("#ffd290", { emissive: "#ffb058", emissiveIntensity: 1.1 * wk, roughness: 0.6 }));
  box(g, [1.0, 2.2, 0.06], [-3.75, 3.6, 0.13], M("#c8a070", { emissive: "#a86a30", emissiveIntensity: 0.5 * wk, roughness: 0.9 }));
  box(g, [0.5, 0.5, 0.07], [-3.7, 3.3, 0.17], M("#8a5a7a", { emissive: "#5a3050", emissiveIntensity: 0.3 * wk }));
  for (const [w2, h2, x, y] of [[3.0, 0.25, -3, 4.85], [3.0, 0.3, -3, 2.35], [0.22, 2.4, -4.4, 3.6], [0.22, 2.4, -1.6, 3.6], [0.12, 2.3, -3, 3.6], [2.6, 0.12, -3, 3.6]]) box(g, [w2, h2, 0.22], [x, y, 0.12], M("#3a2a1e"));
  if (wk > 0) { halo(g, [-3, 3.6, 0.8], 4.2, "#ffb060", 0.35 * wk); const wl = new THREE.PointLight("#ffb868", 14 * wk, 14, 1.8); wl.position.set(-3, 3.6, 1.6); g.add(wl); }
  box(g, [0.5, 0.6, 0.5], [3.4, 4.6, 0.35], M("#2a2a2e", { metalness: 0.4 })); box(g, [0.36, 0.42, 0.36], [3.4, 4.55, 0.35], M("#c8c0a8", { roughness: 0.3, transparent: true, opacity: 0.6 }));
  const bench2 = group(g, [-3, 0, 1.2], 0); box(bench2, [3.4, 0.2, 0.9], [0, 1.4, 0], M("#6a5040")); for (const sx of [-1.4, 1.4]) box(bench2, [0.2, 1.4, 0.8], [sx, 0.7, 0], M("#5a4030"));
  for (let row = 0; row < 4; row++) for (let k = 0; k < 6 - row; k++) { const lg = cyl(g, 0.34, 2.2, [7.6 + k * 0.7 + row * 0.35, 0.36 + row * 0.62, -3.5], "z", M(["#8a6a4a", "#9a7a54", "#7a5a3a"][(k + row) % 3]), 9); void lg; }
  box(g, [3.6, 0.2, 2.8], [8.6, 2.9, -3.5], M("#5a4a3e"), { rot: [0, 0, 0.1] });
  // a garden: cabbages, a scarecrow stick, a watering can; a crooked fence with a gate; a mailbox
  for (let x = -10; x <= -5; x += 1.25) for (let z = 1.5; z <= 5.5; z += 1.3) ico(scene, 0.45 + r() * 0.12, [x + (r() - 0.5) * 0.3, 0.4, z], M(["#5a9a4a", "#4a8a3a", "#6aa84a"][Math.floor(r() * 3)], { roughness: 0.9 }), 1);
  disc(scene, 0.35, 0.6, [-4.4, 0.3, 5.8], M("#6a7a82", { metalness: 0.5, roughness: 0.5 }), 12);
  const post = M("#8a7a62", { roughness: 0.95 });
  for (let x = -12; x <= 13; x += 1.0) { if (x > 0.4 && x < 3.0) continue; const m = box(scene, [0.45, 2.6 + (r() - 0.5) * 0.4, 0.16], [x, 1.3, 7], post); m.rotation.z = (r() - 0.5) * 0.12; }
  for (const y of [0.8, 2.0]) { box(scene, [12.4, 0.22, 0.12], [-5.8, y, 6.88], post); box(scene, [10, 0.22, 0.12], [8.0, y, 6.88], post); }
  const gate = group(scene, [0.6, 0, 7.1], -0.9); for (let k = 0; k < 3; k++) box(gate, [0.4, 2.3, 0.12], [0.35 + k * 0.85, 1.2, 0], post); box(gate, [2.3, 0.2, 0.12], [1.15, 0.8, 0.08], post); box(gate, [2.3, 0.2, 0.12], [1.15, 1.9, 0.08], post);
  box(scene, [0.25, 3.4, 0.25], [4.4, 1.7, 7.6], post); box(scene, [1.1, 0.9, 1.6], [4.4, 3.6, 7.6], M("#5a6a5a", { metalness: 0.3, roughness: 0.6 }));
  // trees: a big one behind on the left, a smaller one on the right, bushes
  tree(scene, -12, -11, 17, 21, 0, "#3f6a34"); tree(scene, 13, -14, 14, 22, 0, "#4a7a3a"); tree(scene, -24, 14, 15, 23, 0, "#3a6a30"); tree(scene, 22, 18, 13, 24, 0, "#4a7a3a");
  for (let k = 0; k < 10; k++) ico(scene, 1.0 + r() * 0.6, [-14 + r() * 28, 0.6, -12 - r() * 6], M(["#3a6a30", "#4a7a3a"][k % 2], { roughness: 0.95 }), 1);
  return [];
};

// ================================================================ toyHome: the one room and the toy room behind it
export type ToyHomeParams = { seed: number; door: Num; lamp: number; toyLights: number };
export const TOY_HOME_DEFAULTS: ToyHomeParams = { seed: 6, door: 0, lamp: 1, toyLights: 1 };
const quiltTex = () => tex("pa_quilt", 512, 640, (g, w, h) => {
  const r = rng(12), cols = ["#8a6a44", "#5a7a8a", "#a8503a", "#c8a878", "#6a5a7a", "#7a8a5a", "#b88a5a", "#4a5a6a"], s = 64;
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y, s, s);
    if (r() < 0.35) { g.fillStyle = "rgba(255,255,255,0.18)"; for (let q = 0; q < s; q += 12) g.fillRect(x + q, y, 5, s); }
    if (r() < 0.25) { g.fillStyle = "rgba(0,0,0,0.15)"; for (let q = 0; q < s; q += 16) g.fillRect(x, y + q, s, 6); }
    g.strokeStyle = "rgba(240,230,210,0.75)"; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(x + 3, y + 3, s - 6, s - 6); g.setLineDash([]);
  }
  grime(g, w, h, 3, 0.4, false);
});
const calendarTex = () => tex("pa_calendar", 256, 320, (g, w, h) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a3a2a"; g.fillRect(0, 0, w, 54); g.fillStyle = "#f4ecd8"; g.font = FONT(30, 900); g.textAlign = "center"; g.fillText("CHOOSING DAY", w / 2, 38);
  g.strokeStyle = "#8a7a62"; g.lineWidth = 2; for (let k = 0; k <= 7; k++) { g.beginPath(); g.moveTo(10 + k * 33.7, 70); g.lineTo(10 + k * 33.7, h - 14); g.stroke(); } for (let k = 0; k <= 6; k++) { g.beginPath(); g.moveTo(10, 70 + k * 39); g.lineTo(w - 10, 70 + k * 39); g.stroke(); }
  g.strokeStyle = "#a8302a"; g.lineWidth = 3; for (let k = 0; k < 34; k++) { const cx = 10 + (k % 7) * 33.7, cy = 70 + Math.floor(k / 7) * 39; g.beginPath(); g.moveTo(cx + 6, cy + 6); g.lineTo(cx + 28, cy + 33); g.moveTo(cx + 28, cy + 6); g.lineTo(cx + 6, cy + 33); g.stroke(); }
  g.strokeStyle = "#a8302a"; g.lineWidth = 4; g.beginPath(); g.arc(10 + 6 * 33.7 + 17, 70 + 4 * 39 + 19, 17, 0, 7); g.stroke();       // today, ringed
});
/** a wall of shelves: local +X along the wall from 0 to len, back at z 0, front at z d; toys added to `out` in world space */
const shelfWall = (parent: THREE.Object3D, at: [number, number], yaw: number, len: number, d: number, top: number, levels: number[], out: ToyAt[], seed: number, rows = 2, back = true) => {
  const g = group(parent, [at[0], 0, at[1]], yaw), r = rng(seed), wood = MT(rep(woodPlanks("#8a6040", seed % 5), len / 8, 1), { roughness: 0.8 }), dark = M("#5a3a24", { roughness: 0.8 });
  if (back) box(g, [len, top, 0.15], [len / 2, top / 2, 0.075], MT(rep(woodPlanks("#6a4a30", seed % 7), len / 6, top / 6)), { cast: false });
  const ups: number[] = []; for (let x = 0; x <= len + 0.01; x += len / Math.max(1, Math.round(len / 3.4))) ups.push(x);
  for (const x of ups) box(g, [0.2, top, d], [Math.min(len - 0.1, Math.max(0.1, x)), top / 2, d / 2], dark);
  g.updateMatrixWorld(true); const frame = g.matrixWorld;
  for (const y of levels) {
    box(g, [len, 0.14, d], [len / 2, y - 0.07, d / 2], wood); box(g, [len, 0.1, 0.06], [len / 2, y + 0.01, d - 0.03], dark);
    if (rows > 1) box(g, [len, 0.2, d * 0.42], [len / 2, y + 0.1, d * 0.21 + 0.08], wood);
    for (let row = 0; row < rows; row++) {
      const z = row === 0 ? d * 0.66 : d * 0.25 + 0.06, y0 = row === 0 ? y : y + 0.2;
      for (let x = 0.4 + r() * 0.2; x < len - 0.35; x += 0.6 + r() * 0.12) {
        if (ups.some((u) => Math.abs(u - x) < 0.34) || r() < 0.04) continue;
        const t = TOY_KINDS[Math.floor(r() * TOY_KINDS.length)], s = (row === 0 ? 0.6 : 0.68) + r() * 0.2;
        const yaw2 = PROFILE.has(t) ? (r() < 0.5 ? 0 : PI) + (r() - 0.5) * 0.4 : (r() - 0.5) * 0.5;
        out.push(toyAt(frame, t, x, y0, z, yaw2, s, r));
      }
    }
  }
  box(g, [len, 0.16, d + 0.1], [len / 2, top + 0.08, d / 2], dark);
  return g;
};
export const buildToyHome = (scene: THREE.Scene, p: ToyHomeParams): Vfx[] => {
  const r = rng(p.seed), toys: ToyAt[] = [];
  const floorA = MT(rep(woodPlanks("#8a6a48", 2), 3, 3), { roughness: 0.85 }), wallA = MT(rep(woodPlanks("#7a5a3e", 3), 2, 1.4), { roughness: 0.9 }), beam = M("#4a3424", { roughness: 0.9 });
  // ---- THE ROOM (x -7..7, z -6..6, ceiling 8)
  plane(scene, 14, 12.2, [0, 0, 0], floorA, 0, -PI / 2);
  box(scene, [0.4, 8, 12.4], [-7.2, 4, 0], wallA); box(scene, [0.4, 8, 12.4], [7.2, 4, 0], wallA);
  box(scene, [14.8, 8, 0.4], [0, 4, 6.2], wallA, { cast: false });
  box(scene, [14.8, 0.3, 12.8], [0, 8.15, 0], MT(rep(woodPlanks("#5a4030", 5), 2, 2)), { cast: false });
  for (const z of [-4, 0, 4]) box(scene, [14, 0.5, 0.5], [0, 7.75, z], beam, { cast: false });
  // the back wall (shared with the toy room) with its doorway at x 0.4..3.0, up to 5.8
  const backL = -10.4, backR = 10.4, dx0 = 0.4, dx1 = 3.0, dh = 5.8;
  box(scene, [dx0 - backL, 8, 0.4], [(backL + dx0) / 2, 4, -6.2], wallA); box(scene, [backR - dx1, 8, 0.4], [(dx1 + backR) / 2, 4, -6.2], wallA);
  box(scene, [dx1 - dx0, 8 - dh, 0.4], [(dx0 + dx1) / 2, (dh + 8) / 2, -6.2], wallA);
  for (const x of [dx0 - 0.12, dx1 + 0.12]) box(scene, [0.24, dh + 0.2, 0.5], [x, (dh + 0.2) / 2, -6.2], beam); box(scene, [dx1 - dx0 + 0.5, 0.26, 0.5], [(dx0 + dx1) / 2, dh + 0.1, -6.2], beam);
  const hinge = group(scene, [dx0, 0, -6.25], 0), doorM = MT(rep(woodPlanks("#6a4a30", 13), 0.5, 1), { roughness: 0.8 });
  box(hinge, [dx1 - dx0, dh, 0.18], [(dx1 - dx0) / 2, dh / 2, 0], doorM);
  for (const y of [1.2, 4.4]) box(hinge, [dx1 - dx0 - 0.2, 0.3, 0.06], [(dx1 - dx0) / 2, y, 0.12], M("#4a3020"));
  disc(hinge, 0.11, 0.14, [dx1 - dx0 - 0.35, 2.9, 0.16], M("#c8a050", { metalness: 0.6, roughness: 0.35 }), 10).rotation.x = PI / 2;
  // the bed: frame, mattress, the patchwork quilt, a pillow; an empty picture frame over it
  const bedW = 3.3, bz0 = -5.7, bz1 = 0, bx = -5.2, bm = M("#6a4a30", { roughness: 0.8 });
  for (const zz of [bz0 + 0.15, bz1 - 0.15]) for (const sx of [-1, 1]) box(scene, [0.3, 1.2, 0.3], [bx + sx * (bedW / 2 - 0.15), 0.6, zz], bm);
  box(scene, [bedW, 2.6, 0.25], [bx, 1.3, bz0 + 0.12], bm); box(scene, [bedW, 1.4, 0.2], [bx, 0.7, bz1 - 0.1], bm);
  for (const sx of [-1, 1]) box(scene, [0.18, 0.4, bz1 - bz0], [bx + sx * (bedW / 2 - 0.09), 1.0, (bz0 + bz1) / 2], bm);
  box(scene, [bedW - 0.3, 0.6, bz1 - bz0 - 0.5], [bx, 1.45, (bz0 + bz1) / 2 + 0.05], M("#e8e0cc", { roughness: 0.95 }));
  box(scene, [bedW - 0.1, 0.18, 3.9], [bx, 1.84, bz1 - 2.2], MT(quiltTex(), { roughness: 0.95 })); box(scene, [bedW - 0.1, 0.5, 0.18], [bx, 1.6, bz1 - 0.2], MT(quiltTex(), { roughness: 0.95 }));
  const pil = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 1.1, 2, 2, 2), M("#f0ead8", { roughness: 0.95 })); pil.position.set(bx, 1.95, bz0 + 0.95); pil.castShadow = true; scene.add(pil);
  box(scene, [2.4, 1.8, 0.12], [bx, 5.0, -5.96], M("#8a5a32", { roughness: 0.5 })); box(scene, [2.0, 1.4, 0.06], [bx, 5.0, -5.9], M("#e8dcc0", { roughness: 0.95 }));
  plane(scene, 3.6, 2.4, [-1.8, 0.02, -2.6], MT(quiltTex(), { roughness: 1 }), 0, -PI / 2);
  // the table with the one lamp, one cup, one plate; one chair
  const tx = 2.4, tz = 2.6, tm = M("#7a5434", { roughness: 0.7 });
  box(scene, [3.2, 0.2, 2.2], [tx, 2.8, tz], tm); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(scene, [0.22, 2.7, 0.22], [tx + sx * 1.4, 1.35, tz + sz * 0.9], tm);
  const ch = group(scene, [0.6, 0, tz], PI / 2); box(ch, [1.3, 0.16, 1.3], [0, 1.75, 0], tm); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(ch, [0.16, 1.75, 0.16], [sx * 0.55, 0.87, sz * 0.55], tm);
  for (const sx of [-1, 1]) box(ch, [0.16, 1.9, 0.16], [sx * 0.55, 2.7, -0.55], tm); box(ch, [1.3, 0.3, 0.12], [0, 3.4, -0.55], tm); box(ch, [1.3, 0.2, 0.12], [0, 2.7, -0.55], tm);
  disc(scene, 0.22, 0.42, [tx + 0.6, 3.11, tz + 0.4], M("#e8e0d0", { roughness: 0.4 }), 12); disc(scene, 0.6, 0.06, [tx - 0.4, 2.93, tz + 0.3], M("#f0ece4", { roughness: 0.3 }), 18);
  box(scene, [0.5, 0.2, 0.3], [tx - 0.4, 3.05, tz + 0.3], M("#c89050"));
  const lk = p.lamp, lampX = tx + 0.9, lampZ = tz - 0.4;
  disc(scene, 0.32, 0.2, [lampX, 3.0, lampZ], M("#b8862e", { metalness: 0.6, roughness: 0.35 }), 14); disc(scene, 0.18, 0.5, [lampX, 3.35, lampZ], M("#b8862e", { metalness: 0.6, roughness: 0.35 }), 12, 0.12);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), new THREE.MeshStandardMaterial({ color: "#fff0d0", emissive: new THREE.Color("#ffb860"), emissiveIntensity: 0.75 * lk, transparent: true, opacity: 0.85, roughness: 0.2 }));
  globe.scale.set(1, 1.3, 1); globe.position.set(lampX, 3.95, lampZ); scene.add(globe); disc(scene, 0.12, 0.5, [lampX, 4.6, lampZ], M("#e8e4dc", { roughness: 0.2, transparent: true, opacity: 0.5 }), 10);
  if (lk > 0) { halo(scene, [lampX, 3.95, lampZ], 2.2, "#ffb060", 0.2 * lk); const pl = new THREE.PointLight("#ffb868", 26 * lk, 22, 1.6); pl.position.set(lampX, 4.3, lampZ); scene.add(pl); }
  // a half-carved horse and a knife on the table, shavings
  const half = toyMesh("horse", 8, { wood: 3 }); half.scale.setScalar(0.55); half.position.set(tx - 1.0, 2.9, tz - 0.5); half.rotation.y = 0.5; scene.add(half);
  box(scene, [0.5, 0.04, 0.08], [tx - 0.2, 2.92, tz - 0.6], M("#c8c8cc", { metalness: 0.7, roughness: 0.3 }), { rot: [0, 0.4, 0] }); box(scene, [0.4, 0.08, 0.1], [tx - 0.6, 2.93, tz - 0.75], M("#6a4a2a"), { rot: [0, 0.4, 0] });
  for (let k = 0; k < 16; k++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 4, 8, PI * 1.5), M("#e0c090")); s.position.set(tx + (r() - 0.5) * 3, 0.04, tz + (r() - 0.5) * 2.4); s.rotation.set(PI / 2, 0, r() * 6); scene.add(s); }
  // the stove with its pipe and kettle; a small shelf with two plates; the right window (dusk); a workbench with tools; the calendar
  const iron = M("#2a2826", { metalness: 0.5, roughness: 0.5 });
  disc(scene, 1.0, 2.4, [5.4, 1.6, -4.2], iron, 18); disc(scene, 1.1, 0.2, [5.4, 2.9, -4.2], iron, 18); for (const a of [0.6, 2.2, 3.8, 5.4]) box(scene, [0.2, 0.5, 0.2], [5.4 + Math.cos(a) * 0.7, 0.25, -4.2 + Math.sin(a) * 0.7], iron);
  cyl(scene, 0.24, 5.0, [5.4, 5.5, -4.2], "y", iron, 10); box(scene, [0.9, 0.5, 0.1], [5.4, 1.4, -3.18], M("#ff8a3a", { emissive: "#ff6a20", emissiveIntensity: 0.9 * lk }));
  disc(scene, 0.45, 0.6, [5.2, 3.3, -4.0], M("#5a6a72", { metalness: 0.6, roughness: 0.35 }), 14, 0.34); cyl(scene, 0.06, 0.5, [5.6, 3.5, -3.8], "x", M("#5a6a72", { metalness: 0.6 }), 6);
  box(scene, [0.9, 0.12, 3.4], [6.55, 4.6, -3.4], tm); for (let k = 0; k < 2; k++) disc(scene, 0.5, 0.06, [6.65, 5.0, -4.4 + k * 0.4], M("#f0ece4"), 16).rotation.z = PI / 2; disc(scene, 0.28, 0.6, [6.6, 4.96, -2.6], M("#c88a4a", { roughness: 0.5 }), 12);
  box(scene, [0.12, 2.6, 2.8], [6.98, 4.6, 1.4], M("#2a3a5a", { emissive: "#3a4a7a", emissiveIntensity: 0.45, roughness: 0.2 }));
  for (const [h2, d2, y, z] of [[0.2, 3.2, 5.95, 1.4], [0.2, 3.2, 3.25, 1.4], [2.8, 0.2, 4.6, -0.1], [2.8, 0.2, 4.6, 2.9], [2.6, 0.1, 4.6, 1.4]]) box(scene, [0.22, h2, d2], [6.92, y, z], M("#3a2a1e"));
  box(scene, [0.08, 2.8, 1.0], [6.8, 4.5, -0.45], MT(quiltTex(), { roughness: 0.95 }));
  box(scene, [1.8, 0.2, 3.6], [6.1, 2.9, 0.4], tm, { rot: [0, 0, 0] }); for (const sz of [-1.6, 1.6]) box(scene, [1.6, 2.8, 0.2], [6.1, 1.4, 0.4 + sz], tm);
  for (let k = 0; k < 5; k++) box(scene, [0.5 + r() * 0.4, 0.4, 0.5], [6.0 + (r() - 0.5) * 0.6, 3.2, -0.8 + k * 0.6], M(WOODS[k % WOODS.length], { roughness: 0.7 }));
  for (let k = 0; k < 4; k++) box(scene, [0.06, 0.9, 0.12], [6.9, 6.6, -0.4 + k * 0.4], M("#8a6a4a")); box(scene, [0.06, 0.2, 0.9], [6.88, 7.0, 1.6], M("#b8b8c0", { metalness: 0.6 }));
  box(scene, [1.5, 1.9, 0.04], [-1.8, 4.6, -5.98], MT(calendarTex(), { roughness: 0.9 }));
  const coat = group(scene, [-1.0, 0, 6.0], 0); cyl(coat, 0.05, 0.5, [0, 6.0, -0.1], "z", beam, 6);
  // ---- THE TOY ROOM (x -10..10, z -6.4..-24, ceiling 12)
  const tw = MT(rep(woodPlanks("#6a4a30", 4), 3, 2), { roughness: 0.9 });
  plane(scene, 20.8, 18, [0, 0.005, -15.2], MT(rep(woodPlanks("#9a744a", 6), 3, 3), { roughness: 0.8 }), 0, -PI / 2);
  box(scene, [0.4, 12, 18.4], [-10.2, 6, -15.2], tw); box(scene, [0.4, 12, 18.4], [10.2, 6, -15.2], tw); box(scene, [20.8, 12, 0.4], [0, 6, -24.3], tw);
  box(scene, [20.8, 4, 0.4], [0, 10, -6.2], tw, { cast: false });
  box(scene, [20.8, 0.3, 18.6], [0, 12.15, -15.2], MT(rep(woodPlanks("#5a4030", 5), 3, 3)), { cast: false });
  for (const z of [-9, -13.5, -18, -22.5]) box(scene, [20.4, 0.55, 0.55], [0, 11.7, z], beam, { cast: false });
  const L12 = Array.from({ length: 10 }, (_, k) => 0.5 + k * 1.15);
  shelfWall(scene, [-10, -6.8], PI / 2, 17.0, 1.3, 11.8, L12, toys, 31);          // left wall, front toward +X
  shelfWall(scene, [10, -23.8], -PI / 2, 17.0, 1.3, 11.8, L12, toys, 32);        // right wall, front toward -X
  shelfWall(scene, [-8.7, -24], 0, 2.5, 1.3, 11.8, L12, toys, 33); shelfWall(scene, [6.2, -24], 0, 2.5, 1.3, 11.8, L12, toys, 34);
  // the islands: double-sided units, toys on their tops
  const L7 = [0.45, 1.6, 2.75, 3.9, 5.05, 6.2];
  for (const sx of [-1, 1]) {
    const xc = sx * 5.4;
    shelfWall(scene, [xc, -18.5], -PI / 2, 9, 1.1, 6.9, L7, toys, 40 + sx, 1, true);   // back at xc, faces -X
    shelfWall(scene, [xc, -9.5], PI / 2, 9, 1.1, 6.9, L7, toys, 42 + sx, 1, false);    // back to back with it, faces +X
    for (let k = 0; k < 6; k++) { const rr = rng(50 + k + sx * 10), t = ["horse", "train", "house", "boat", "bear", "robot"][k]; const g2 = group(scene, [xc, 7.05, -10.3 - k * 1.45], 0); g2.updateMatrixWorld(true); toys.push(toyAt(g2.matrixWorld, t, 0, 0, 0, PI / 2 * (sx < 0 ? 1 : -1) + (rr() - 0.5) * 0.4, 0.95, rr)); }
  }
  // the shoe cabinet at the back: three shelves of the best toys, and on top the ten pairs, each with its little number card
  const cab = group(scene, [0, 0, -23.9], 0), cw = 12.4, cd = 1.7, ctop = 6.0, cwood = MT(rep(woodPlanks("#7a5232", 15), 2, 1), { roughness: 0.6 });
  box(cab, [cw, ctop, 0.15], [0, ctop / 2, 0.08], MT(rep(woodPlanks("#5a3a24", 16), 2, 1)), { cast: false });
  for (const sx of [-1, 1]) box(cab, [0.3, ctop, cd], [sx * (cw / 2 - 0.15), ctop / 2, cd / 2], cwood);
  for (const y of [0.3, 2.2, 4.1]) box(cab, [cw, 0.16, cd], [0, y, cd / 2], cwood);
  box(cab, [cw + 0.4, 0.22, cd + 0.3], [0, ctop + 0.11, cd / 2 + 0.05], cwood); box(cab, [cw + 0.5, 0.12, 0.12], [0, ctop + 0.2, cd + 0.2], M("#c8a050", { metalness: 0.5, roughness: 0.35 }));
  cab.updateMatrixWorld(true);
  for (const [y, kinds] of [[0.38, ["train", "horse", "car", "boat", "duck"]], [2.28, ["house", "bear", "robot", "doll", "plane"]], [4.18, ["top", "blocks", "horse", "bear", "car"]]] as [number, string[]][]) {
    kinds.forEach((t, k) => { const rr = rng(Math.round(y * 10) + k); toys.push(toyAt(cab.matrixWorld, t, -4.8 + k * 2.4, y, cd * 0.55, PROFILE.has(t) ? 0.3 : 0, 1.1, rr)); });
  }
  SHOES.forEach((_, k) => {
    const s = shoeScale(k), pr = shoePair(k, s); pr.position.set(SHOE_X[k], ctop + 0.22, cd * 0.42); cab.add(pr);
    const card = sign(cab, [String(k + 1)], [SHOE_X[k], ctop + 0.3, cd + 0.14], 0.3, 0.22, { bg: "#e2d4b4", fg: "#5a3018", depth: 0.02 }); card.rotation.x = -0.6;
  });
  // above it a round window (night), hanging toys, three lamps
  const win = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), M("#2a3a62", { emissive: "#3a4a8a", emissiveIntensity: 0.55, roughness: 0.15 })); win.position.set(0, 9.2, -24.08); scene.add(win);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.18, 8, 32), beam); ring.position.set(0, 9.2, -24.05); scene.add(ring);
  box(scene, [3.6, 0.14, 0.12], [0, 9.2, -24.02], beam); box(scene, [0.14, 3.6, 0.12], [0, 9.2, -24.02], beam);
  for (let k = 0; k < 12; k++) {
    const x = -3.4 + (k % 6) * 1.36 + (r() - 0.5) * 0.4, z = -9 - Math.floor(k / 6) * 6.5 - r() * 3, y = 8.6 + r() * 1.8, t = k % 3 ? "plane" : "duck";
    cyl(scene, 0.012, 11.9 - y - 0.9, [x, (11.9 + y + 0.9) / 2, z], "y", M("#e8e0d0"), 4);
    const hm = toyMesh(t, k + 90); hm.scale.setScalar(0.7); hm.position.set(x, y, z); hm.rotation.y = r() * 6; if (t === "plane") hm.children.slice(0, 2).forEach((c) => (c.visible = false)); scene.add(hm);
  }
  const tl = p.toyLights;
  for (const [x, z] of [[-3.2, -10.5], [3.2, -10.5], [0, -18.5]]) {
    cyl(scene, 0.03, 1.8, [x, 11.1, z], "y", M("#2a2a2a"), 4);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.7, 16, 1, true), M("#2a4a3a", { side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3 })); shade.position.set(x, 10.0, z); scene.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: new THREE.Color("#ffcc80"), emissiveIntensity: 1.0 * tl })); bulb.position.set(x, 9.7, z); scene.add(bulb);
    if (tl > 0) { halo(scene, [x, 9.6, z], 1.8, "#ffc070", 0.14 * tl); const l = new THREE.PointLight("#ffd8a8", 30 * tl, 26, 1.5); l.position.set(x, 9.4, z); scene.add(l); }
  }
  const shoeLight = new THREE.PointLight("#ffe0b8", 6 * tl, 12, 1.6); shoeLight.position.set(0, 9.8, -19.0); scene.add(shoeLight);
  // on the floor: a big rocking horse, a toy train, a basket of blocks, a stool, shavings
  const rh = toyMesh("horse", 41, { wood: 0, paint: 0 }); rh.scale.setScalar(2.3); rh.position.set(3.2, 0, -8.6); rh.rotation.y = -2.4; scene.add(rh);
  const tr = toyMesh("train", 42, { paint: 1 }); tr.scale.setScalar(1.2); tr.position.set(-2.8, 0, -8.4); tr.rotation.y = 0.4; scene.add(tr);
  disc(scene, 0.8, 0.9, [-3.4, 0.45, -20.4], M("#a8844a", { roughness: 0.95 }), 16, 0.95); for (let k = 0; k < 5; k++) { const b = toyMesh("blocks", 60 + k); b.scale.setScalar(0.6); b.position.set(-3.4 + (r() - 0.5) * 0.9, 0.85, -20.4 + (r() - 0.5) * 0.9); b.rotation.y = r() * 3; scene.add(b); }
  disc(scene, 0.6, 0.15, [3.4, 1.9, -20.2], tm, 14); for (const a of [0.5, 2.6, 4.7]) box(scene, [0.14, 1.9, 0.14], [3.4 + Math.cos(a) * 0.4, 0.95, -20.2 + Math.sin(a) * 0.4], tm);
  instanceToys(scene, toys);
  // the door: keyed open (0 shut, 1 open into the toy room)
  const ud = (f: number) => { hinge.rotation.y = val(p.door, f, 0) * 1.75; };
  ud(0);
  return [{ object: new THREE.Group(), update: (f) => ud(f) }];
};

// ================================================================ held in a fist (see GRANDMA_HAND for the hand's axes)
/** stand an object up in a hand whose arm is pitched `pitch` degrees forward; x moves it across toward the other hand */
const upAt = (o: THREE.Object3D, pitch: number, lift: number, fwd: number, x = 0) => {
  const g = new THREE.Group(), w = new THREE.Group(); w.rotation.x = (pitch * PI) / 180; w.add(o); w.position.set(x, -fwd, lift); g.add(w); return g;
};
export const PARENTS_HAND: Record<string, (color?: string) => THREE.Object3D> = {
  /** the carved horse, standing on the palm of an arm held forward (handOver, reachForward) */
  toyHorse: () => { const h = toyMesh("horse", 3, { wood: 1 }); h.scale.setScalar(0.75); h.position.x = -0.1; return upAt(h, 72, -0.3, 0.25); },
  /** the tenth pair, held out in both hands (offerBoth): carried by the right hand, centred between the two */
  shoePair: () => upAt(shoePair(9, 0.8), 58, -0.35, 0.35, 1.0),
};

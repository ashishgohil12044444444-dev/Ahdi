// The grandma story, part 2: the village road and the bakery, the supermarket car park, the school (gym, weight room, yard,
// track, bus stop), the village strength contest and the ski-resort obstacle race with the cable car. Floors at y = 0.
//
// village: the road runs along X (asphalt z -4..4); north pavement z -8..-4 with stone houses facing +Z at z = -8; south pavement
//   z 4..8, then front gardens behind a low wall (z 8.6) and houses facing -Z set back at z = 18 (keep cameras at z 9..14). THE BAKERY is on the north side at x 52..64 (door at x 58), a bench at (46, -6), a stone
//   fountain at (20, -6.5), a sign post "BOULANGERIE 3 km" at (-30, -5.5). The road climbs east to west in the story (Jeanne lives
//   uphill, at -X); the mail carrier waits at the bottom by the bakery.
// parkingLot: the supermarket faces +Z at z = -24 (x -30..30, doors at x -4..4); a cart shelter at (-16, -14); parking rows at z -4
//   and z 10 (bays every 6 along X), cars in some bays. `snow` turns it into the ski resort's car park.
// schoolGym: hall x -24..24, z -16..16, ceiling 16; hoops on the end walls (rim at (±21.5, 10, 0)); bleachers along the back z -16..-12;
//   wall bars on the front wall. THE WEIGHT ROOM is a second room centred at x 72 (x 60..84, z -10..10, ceiling 10): mirrors on the
//   back wall, two benches, a squat rack, an empty spot for the dumbbell rack at (72, -8.6).
// schoolGrounds: the school faces +Z at z = -30 (x -40..40), flat roof top y 14; asphalt yard z -30..-4 with a hoop; the running
//   track's straights along X at z 6 and z 46 (x -24..24), turns of radius 20 round x = ±24, centre (0, 26); the street at z 70..84,
//   the bus stop shelter at (18, 64), kerb at z 68.
// contestField: grass; the banner frame at z -24; spectators along z -16 and z 30; the truck lane along X at z 0 (x -40..40); the
//   throwing line at x 44 with distance boards out to x 140; tug-of-war chalk line at (0, 18) along Z; the arm-wrestling stage at (-32, 18).
// skiCourse: snow. The course runs along X at z 0: START arch x -96; four foam pendulums under a gantry at x -76, -68, -60, -52 (pivots
//   y 13); the climbing wall faces -X at x -42 (top 10, platform x -42..-36); suspended logs over a foam pit x -30..-6 (log tops y 4);
//   the treadmill x 2..18 (belt top y 1.2); FINISH arch at x 30. Barriers along z ±8, crowds behind. THE CABLE CAR STATION is at
//   x 44..64, z -26..-12 on the cliff edge (the ground ends at z -30; the valley floor is at y -80); the bullwheel at (54, 9, -24);
//   the cable runs out along -Z at y 16; the winch platform at (50, 0, -20). Rock slope behind the station (x 66..110).
//   THE WOODS (the old photo come to life) are at x -230..-150: pines and a ravine whose edge is z = -6 (bottom y -30).
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, cyl, M, sign } from "./trainKit";
import { tree, wallClock } from "./school";
import { car, MT, plane, tex } from "./heartbeatSets";
import { disc, grassTex, gravelTex, group, ico, paversTex, woodPlanks } from "./fallsSets";
import { cottage, fence, mountains, roof, roofTex, stoneTex } from "./grandmaSets";

const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
const asphalt = () => tex("gmAsph", 512, 512, (g, w, h) => { g.fillStyle = "#5a5c60"; g.fillRect(0, 0, w, h); const r = rng(8); for (let k = 0; k < 2400; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.04 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); } });
const snowTex = () => tex("gmSnow", 512, 512, (g, w, h) => { g.fillStyle = "#f2f6fa"; g.fillRect(0, 0, w, h); const r = rng(4); for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(150,170,200,${0.05 + r() * 0.07})`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 30, 4 + r() * 10, r() * 3, 0, 7); g.fill(); } });
const pine = (parent: THREE.Object3D, x: number, z: number, h: number, seed: number, y = 0, snow = 0) => {
  const r = rng(seed), g = group(parent, [x, y, z]); cyl(g, 0.5, h * 0.3, [0, h * 0.15, 0], "y", M("#5a3e2a"), 6);
  const lm = M(["#2a5a3a", "#2f6a40", "#24503a"][seed % 3], { flatShading: true, roughness: 0.95 }), sm = M("#f4f6fa", { flatShading: true });
  for (let k = 0; k < 4; k++) { const s = h * (0.34 - k * 0.07), c = new THREE.Mesh(new THREE.ConeGeometry(s, h * 0.36, 7), lm); c.position.y = h * (0.3 + k * 0.17); c.rotation.y = r() * 3; c.castShadow = true; g.add(c);
    if (snow > 0) { const sc = new THREE.Mesh(new THREE.ConeGeometry(s * 0.6, h * 0.14, 7), sm); sc.position.y = h * (0.3 + k * 0.17) + h * 0.12; g.add(sc); } }
  return g;
};
const lamp = (parent: THREE.Object3D, x: number, z: number) => { cyl(parent, 0.15, 9, [x, 4.5, z], "y", M("#2a2a2e", { metalness: 0.4 }), 8); box(parent, [0.9, 1.2, 0.9], [x, 9.4, z], M("#2a2a2e")); box(parent, [0.7, 0.8, 0.7], [x, 9.3, z], M("#fff4d0", { emissive: "#ffe8b0", emissiveIntensity: 0.3 })); };
const flagLine = (parent: THREE.Object3D, a: [number, number, number], b: [number, number, number], n: number, drop = 1.2) => {
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * drop, z = a[2] + (b[2] - a[2]) * t;
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 3), M(["#e84a6a", "#f2c230", "#3ab86a", "#4a8ad8", "#f4f4f4"][k % 5])); fl.rotation.set(Math.PI, Math.atan2(b[0] - a[0], b[2] - a[2]), 0); fl.position.set(x, y - 0.45, z); parent.add(fl); }
};
const crowdStand = (parent: THREE.Object3D, x0: number, x1: number, z: number, yaw: number, seed: number) => { // a low barrier with sponsor boards
  const g = group(parent, [0, 0, z]); void yaw; const r = rng(seed);
  for (let x = x0; x < x1; x += 4) { box(g, [3.9, 1.6, 0.25], [x + 2, 0.8, 0], M(["#d8302a", "#2a6ad8", "#f4f4f4", "#f2c230"][Math.floor(r() * 4)])); box(g, [0.2, 2.2, 0.2], [x, 1.1, 0], M("#c8ccd2", { metalness: 0.6 })); }
};

// ---------------------------------------------------------------- the village road
export type VillageParams = { seed: number };
export const VILLAGE_DEFAULTS: VillageParams = { seed: 17 };
export const buildVillage = (scene: THREE.Scene, p: VillageParams): Vfx[] => {
  const r = rng(p.seed);
  plane(scene, 500, 500, [0, -0.03, 0], MT(rep(grassTex("vil", "#6aa84a"), 70, 70)), 0, -Math.PI / 2);
  plane(scene, 240, 8, [0, 0.0, 0], MT(rep(asphalt(), 40, 1.4)), 0, -Math.PI / 2);
  for (let x = -118; x < 120; x += 8) box(scene, [3.6, 0.03, 0.25], [x, 0.03, 0], M("#f4f4ee"), { cast: false });
  for (const z of [-6, 6]) { plane(scene, 240, 4, [0, 0.12, z], MT(rep(paversTex(), 60, 1)), 0, -Math.PI / 2); box(scene, [240, 0.24, 0.3], [0, 0.12, z > 0 ? 4.1 : -4.1], M("#b8b4aa")); }
  // houses both sides, the bakery on the north side
  const walls = ["#e8d8b8", "#d8c8a8", "#f0e0c8", "#e8c8a8", "#d8d0c0"], roofs = ["#b8583a", "#a8482a", "#8a5a4a", "#c8683a"], shuts = ["#3a7a5a", "#2a4a8a", "#8a3a3a", "#5a5a8a"];
  for (let x = -112; x < 112; x += 15 + r() * 3) { if (x > 46 && x < 68) continue; cottage(scene, x, -8, 12 + r() * 2, 10, 8 + r() * 3, 0, Math.floor(x + 200), walls[Math.floor(r() * 5)], roofs[Math.floor(r() * 4)], shuts[Math.floor(r() * 4)]); }
  // the south side: front gardens behind a low stone wall (z 8.4), the houses set back at z 18 (room for the cameras)
  for (let x = -108; x < 112; x += 15 + r() * 3) { if (x > 22 && x < 76) continue; cottage(scene, x, 18, 12 + r() * 2, 10, 8 + r() * 3, Math.PI, Math.floor(x + 400), walls[Math.floor(r() * 5)], roofs[Math.floor(r() * 4)], shuts[Math.floor(r() * 4)]); }
  box(scene, [240, 1.2, 0.8], [0, 0.6, 8.6], MT(rep(stoneTex("#b8ab98", "gw"), 40, 0.2)));
  for (let x = -110; x < 110; x += 6 + r() * 5) { if (r() < 0.5) ico(scene, 0.8 + r() * 0.6, [x, 1.2, 9.8 + r() * 3], M(["#3f8a3a", "#4a9a40", "#e84a6a", "#f2c230"][Math.floor(r() * 4)]), 1); }
  // opposite the bakery: a little green with a low stone wall, two trees and a bench (room for the cameras)
  box(scene, [52, 1.4, 1.0], [50, 0.7, 8.6], MT(rep(stoneTex("#b8ab98", "lw"), 6, 0.2))); for (const x of [32, 66]) tree(scene, x, 16, 13, x, 0);
  const bn2 = group(scene, [50, 0, 10.5], Math.PI); box(bn2, [4, 0.25, 1.2], [0, 1.4, 0], M("#7a4a2a")); box(bn2, [4, 1.0, 0.2], [0, 2.2, -0.6], M("#7a4a2a"));
  const bk = group(scene, [58, 0, -8]);
  box(bk, [12, 10, 10], [0, 5, -5], MT(rep(stoneTex("#f0e0c8", "bak"), 1.5, 1.2))); roof(bk, -6, 6, -5, 10, 10, 4.4, MT(rep(roofTex("#a8482a"), 2, 2)));
  box(bk, [8, 4, 0.2], [-1, 3, 0.02], M("#2a3a4a", { roughness: 0.15, metalness: 0.2 })); box(bk, [2.4, 5, 0.2], [4, 2.5, 0.03], M("#6a3a22"));
  const shelf = group(bk, [-1, 1.3, 0.3]); for (let k = 0; k < 9; k++) { const b = box(shelf, [0.4, 0.35, 1.6], [-3.2 + k * 0.8, 0.2 + (k % 2) * 0.3, 0], M("#d8984a")); b.rotation.y = 1.2; }
  const awn = tex("bakAwn", 256, 128, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#f4f0e8" : "#c8302a"; g.fillRect(k * 32, 0, 32, h); } });
  box(bk, [12, 0.25, 3], [0, 5.8, 1.4], MT(awn), { rot: [0.35, 0, 0] });
  sign(bk, ["BOULANGERIE"], [0, 7.6, 0.15], 9, 1.4, { bg: "#2a4a3a", fg: "#f2d890" });
  for (const sx of [-5, 5]) { disc(bk, 0.6, 1.0, [sx, 0.6, 1.0], M("#c8643a"), 12); ico(bk, 0.8, [sx, 1.6, 1.0], M("#3f8a3a"), 1); }
  box(bk, [2.2, 3.0, 0.2], [-8, 1.5, 1.2], M("#2a2a2e")); sign(bk, ["PAIN", "CROISSANT", "BAGUETTE"], [-8, 1.7, 1.32], 2.0, 2.4, { bg: "#2a2a2e", fg: "#f4f4f4" });
  // street furniture: lamps, a fountain, a bench, flower pots, the signpost
  for (let x = -100; x < 110; x += 28) lamp(scene, x, -4.6);
  const fn = group(scene, [20, 0.24, -6.6]); disc(fn, 1.6, 1.2, [0, 0.6, 0], MT(rep(stoneTex("#b8ab98", "fn"), 1, 0.3)), 16); disc(fn, 1.3, 0.05, [0, 1.15, 0], M("#4a8ac8", { roughness: 0.1 }), 16); cyl(fn, 0.25, 2.4, [0, 2.2, 0], "y", M("#a89a88"), 8);
  const bn = group(scene, [46, 0.24, -6.4]); box(bn, [4, 0.25, 1.2], [0, 1.4, 0], M("#7a4a2a")); box(bn, [4, 1.0, 0.2], [0, 2.2, -0.6], M("#7a4a2a")); for (const sx of [-1.7, 1.7]) box(bn, [0.25, 1.4, 1.0], [sx, 0.7, 0], M("#2a2a2e"));
  const sp = group(scene, [-30, 0.24, -5.6]); cyl(sp, 0.12, 5, [0, 2.5, 0], "y", M("#5a4a3a"), 6); sign(sp, ["BOULANGERIE  3 km  ->"], [0, 4.4, 0.1], 4.6, 0.8, { bg: "#f4f0e4", fg: "#2a2a2a", border: "#2a2a2a" });
  mountains(scene, p.seed, [0, 0], 230, 330, 16, -30);
  for (let k = 0; k < 24; k++) tree(scene, -120 + k * 10 + r() * 4, -30 - r() * 20, 12 + r() * 8, k, 0);
  return [];
};

// ---------------------------------------------------------------- the supermarket car park
export type LotParams = { seed: number; snow: boolean };
export const LOT_DEFAULTS: LotParams = { seed: 5, snow: false };
export const buildParkingLot = (scene: THREE.Scene, p: LotParams): Vfx[] => {
  const r = rng(p.seed);
  plane(scene, 400, 400, [0, -0.03, 0], p.snow ? MT(rep(snowTex(), 40, 40)) : MT(rep(grassTex("lot", "#6aa84a"), 60, 60)), 0, -Math.PI / 2);
  plane(scene, 90, 50, [0, 0, -1], MT(rep(asphalt(), 10, 6)), 0, -Math.PI / 2);
  for (const z of [-4, 10]) for (let x = -39; x <= 39; x += 6) box(scene, [0.25, 0.03, 7], [x, 0.03, z], M("#f4f4ee"), { cast: false });
  if (p.snow) for (let k = 0; k < 30; k++) { const s = ico(scene, 1 + r() * 1.6, [(r() - 0.5) * 90, 0, r() < 0.5 ? -27 : 24], M("#f4f6fa", { flatShading: true }), 1); s.scale.y = 0.35; }
  // the store: a long box with a glass front, a big sign, the cart shelter
  const st = group(scene, [0, 0, -24]); box(st, [60, 12, 16], [0, 6, -8], M(p.snow ? "#8a6a4a" : "#e8e4dc")); box(st, [62, 1.2, 17], [0, 12.6, -8], M(p.snow ? "#5a4030" : "#d8302a"));
  box(st, [20, 8, 0.2], [0, 4, 0.05], M("#2a3a4a", { roughness: 0.1, metalness: 0.3 })); for (let x = -9; x <= 9; x += 3) box(st, [0.25, 8, 0.3], [x, 4, 0.15], M("#c8ccd2", { metalness: 0.5 }));
  sign(st, [p.snow ? "SKI RESORT" : "SUPERMARKET"], [0, 10, 0.3], 24, 3, { bg: p.snow ? "#2a4a8a" : "#d8302a", fg: "#ffffff" });
  const sh = group(scene, [-16, 0, -14]); for (const sx of [-4, 4]) cyl(sh, 0.12, 5, [sx, 2.5, 0], "y", M("#c8ccd2", { metalness: 0.6 }), 8); box(sh, [9, 0.2, 4], [0, 5, 0], M("#3a6a9a")); sign(sh, ["CARTS"], [0, 5.6, 0], 3, 0.8, { bg: "#3a6a9a", fg: "#ffffff" });
  const cols = ["#c8302a", "#2a6ad8", "#f4f4f4", "#3ab86a", "#2a2a2e", "#f2c230", "#7a4ac8"];
  for (const [x, z] of [[-30, -4], [-18, -4], [12, -4], [24, -4], [-24, 10], [-6, 10], [18, 10], [30, 10]] as const) car(scene, x, z, z < 0 ? Math.PI / 2 : -Math.PI / 2, cols[Math.floor(r() * cols.length)]);
  for (let k = 0; k < 5; k++) lamp(scene, -36 + k * 18, 3);
  mountains(scene, p.seed + 2, [0, 0], 220, 320, 15, -30, p.snow ? 0.6 : 0.32, p.snow ? "#8a9aa8" : "#7a8a7a");
  for (let k = 0; k < 14; k++) { if (p.snow) pine(scene, -70 + k * 10 + r() * 4, 34 + r() * 8, 14 + r() * 6, k, 0, 1); else tree(scene, -70 + k * 10 + r() * 4, 34 + r() * 8, 14 + r() * 6, k, 0); }
  return [];
};

// ---------------------------------------------------------------- the school gym and the weight room
export type GymParams = { seed: number; crack: boolean };
export const GYM_DEFAULTS: GymParams = { seed: 3, crack: false };
export const buildSchoolGym = (scene: THREE.Scene, p: GymParams): Vfx[] => {
  const W = 24, D = 16, H = 16, wood = woodPlanks("#d8a86a", 8);
  plane(scene, 2 * W, 2 * D, [0, 0, 0], MT(rep(wood, 8, 5), { roughness: 0.4 }), 0, -Math.PI / 2);
  // court lines
  const ln = M("#f4f4ee", { roughness: 0.5 }), ln2 = M("#d8302a");
  for (const z of [-12, 12]) box(scene, [42, 0.02, 0.2], [0, 0.02, z], ln, { cast: false }); for (const x of [-21, 0, 21]) box(scene, [0.2, 0.02, 24], [x, 0.02, 0], ln, { cast: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.8, 40), ln); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025; scene.add(ring);
  for (const sx of [-1, 1]) { const k = new THREE.Mesh(new THREE.RingGeometry(5.8, 6.0, 40, 1, sx > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), ln2); k.rotation.x = -Math.PI / 2; k.position.set(sx * 21, 0.025, 0); scene.add(k); }
  const wallM = M("#e8e4d8"), lower = M("#3a6a9a");
  for (const [w, pos, yaw] of [[2 * W, [0, H / 2, -D], 0], [2 * W, [0, H / 2, D], Math.PI], [2 * D, [-W, H / 2, 0], Math.PI / 2], [2 * D, [W, H / 2, 0], -Math.PI / 2]] as const) {
    plane(scene, w, H, pos as unknown as [number, number, number], wallM, yaw); const g = group(scene, [pos[0], 0, pos[2]], yaw); box(g, [w, 4, 0.2], [0, 2, 0.1], lower);
    for (let x = -w / 2 + 3; x < w / 2 - 2; x += 6) box(g, [4.2, 2.6, 0.1], [x, H - 2.6, 0.06], M("#bcd8ee", { emissive: "#d8ecff", emissiveIntensity: 0.5 }), { cast: false });
  }
  plane(scene, 2 * W, 2 * D, [0, H, 0], M("#d8d4c8"), 0, Math.PI / 2); for (let x = -20; x <= 20; x += 8) box(scene, [0.5, 1.2, 2 * D], [x, H - 0.6, 0], M("#8a8e94", { metalness: 0.4 }));
  for (let x = -18; x <= 18; x += 9) for (const z of [-8, 8]) box(scene, [3, 0.2, 1.2], [x, H - 1.4, z], M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 }), { cast: false });
  // hoops on both end walls
  for (const sx of [-1, 1]) { const g = group(scene, [sx * (W - 0.2), 0, 0], -sx * Math.PI / 2);
    box(g, [6, 4, 0.2], [0, 11.2, 1.5], M("#f4f4f4", { roughness: 0.3 })); box(g, [2.2, 1.6, 0.22], [0, 10.6, 1.51], M("#d8302a")); box(g, [2, 1.4, 0.24], [0, 10.6, 1.52], M("#f4f4f4"));
    box(g, [0.4, 0.4, 1.6], [0, 10.4, 0.7], M("#8a8e94")); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 6, 24), M("#e8742a", { metalness: 0.4 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, 10.0, 2.5); g.add(rim);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.55, 1.4, 12, 1, true), new THREE.MeshStandardMaterial({ color: "#ffffff", wireframe: true })); net.position.set(0, 9.3, 2.5); g.add(net); }
  // bleachers along the back wall, wall bars on the front wall, mats, a ball cart, the scoreboard
  for (let k = 0; k < 4; k++) box(scene, [36, 0.9, 1.4], [0, 0.45 + k * 0.9, -D + 0.7 + k * 1.2], M(["#c8a060", "#b89050"][k % 2]), { uv: 0 });
  const wb = group(scene, [0, 0, D - 0.3], Math.PI); for (let x = -10; x <= 10; x += 2.2) box(wb, [0.2, 9, 0.2], [x, 4.5, 0], M("#c8a060")); for (let y = 0.8; y < 9; y += 0.8) box(wb, [22, 0.12, 0.12], [0, y, 0.15], M("#c8a060"));
  for (const x of [-15, 15]) box(scene, [6, 0.5, 4], [x, 0.25, D - 3], M("#3a6ad8", { roughness: 0.9 }));
  const bc = group(scene, [-18, 0, -9]); box(bc, [3, 0.2, 2], [0, 0.6, 0], M("#8a8e94")); for (let k = 0; k < 6; k++) ico(bc, 0.6, [-0.8 + (k % 3) * 0.8, 1.3 + Math.floor(k / 3) * 0.7, (k % 2) * 0.5 - 0.25], M(["#e8402e", "#2a6ad8"][k % 2], { roughness: 0.5 }), 2);
  const sb = group(scene, [0, 12, -D + 0.2]); box(sb, [8, 3, 0.4], [0, 0, 0], M("#1e1e22")); sign(sb, ["HOME 0   AWAY 0"], [0, 0, 0.22], 7.2, 2.2, { bg: "#1e1e22", fg: "#f2c230" });
  sign(scene, ["P.E."], [-16, 12, -D + 0.12], 5, 2, { bg: "#d8302a", fg: "#ffffff" }); wallClock(scene, [16, 12, -D + 0.1], 0, 10, 15);
  if (p.crack) { /* the push-up crack is an effect in the shots */ }
  // THE WEIGHT ROOM (a second room, x 60..84)
  const wr = group(scene, [72, 0, 0]); plane(wr, 24, 20, [0, 0.01, 0], M("#2a2a2e", { roughness: 0.95 }), 0, -Math.PI / 2);
  for (let x = -11; x < 12; x += 2) box(wr, [1.96, 0.02, 20], [x, 0.02, 0], M(x % 4 ? "#2e2e34" : "#26262c"), { cast: false });
  for (const [w, pos, yaw] of [[24, [0, 5, -10], 0], [24, [0, 5, 10], Math.PI], [20, [-12, 5, 0], Math.PI / 2], [20, [12, 5, 0], -Math.PI / 2]] as const) plane(wr, w, 10, pos as unknown as [number, number, number], M("#d8dce0"), yaw);
  plane(wr, 24, 20, [0, 10, 0], M("#e8e8e4"), 0, Math.PI / 2); for (let x = -8; x <= 8; x += 8) box(wr, [3, 0.2, 1.2], [x, 9.9, 0], M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 }), { cast: false });
  box(wr, [20, 6, 0.1], [0, 4.5, -9.9], M("#b8c8d0", { roughness: 0.05, metalness: 0.8 })); box(wr, [24, 1.2, 0.15], [0, 0.6, -9.85], M("#d8302a"));
  for (const x of [-6, 6]) { const b = group(wr, [x, 0, 3]); box(b, [1.2, 0.4, 4], [0, 1.6, 0], M("#1e1e22")); for (const z of [-1.6, 1.6]) box(b, [0.2, 1.6, 0.2], [0, 0.8, z], M("#8a8e94")); for (const sx of [-1.4, 1.4]) box(b, [0.2, 4, 0.2], [sx, 2, -2], M("#8a8e94")); cyl(b, 0.06, 4.4, [0, 3.6, -2], "x", M("#c8ccd2", { metalness: 0.7 }), 8); for (const sx of [-1.9, 1.9]) disc(b, 0.9, 0.3, [sx, 3.6, -2], M("#2a2a2e"), 16).rotation.z = Math.PI / 2; }
  const rk = group(wr, [9, 0, -6]); for (const sx of [-1.5, 1.5]) box(rk, [0.3, 8, 0.3], [sx, 4, 0], M("#3a3a40", { metalness: 0.4 })); for (let k = 0; k < 4; k++) disc(rk, 1.0, 0.3, [-2.2, 1.0 + k * 0.35, 1], M("#2a2a2e"), 16);
  sign(wr, ["WEIGHT ROOM"], [-6, 8.4, -9.8], 6, 1.2, { bg: "#1e1e22", fg: "#f2c230" });
  box(wr, [5.6, 0.04, 1.6], [0, 0.04, -8.6], M("#3a3a40"), { cast: false }); // where the rack stood
  return [];
};

// ---------------------------------------------------------------- the school grounds: building, yard, track, bus stop
export type GroundsParams = { seed: number };
export const GROUNDS_DEFAULTS: GroundsParams = { seed: 4 };
export const buildSchoolGrounds = (scene: THREE.Scene, p: GroundsParams): Vfx[] => {
  const r = rng(p.seed);
  plane(scene, 500, 500, [0, -0.03, 0], MT(rep(grassTex("sg", "#6aa84a"), 70, 70)), 0, -Math.PI / 2);
  plane(scene, 90, 26, [0, 0, -17], MT(rep(asphalt(), 10, 3)), 0, -Math.PI / 2);
  // the building: two floors of windows, a flat roof with a parapet, an entrance with steps and a sign
  const b = group(scene, [0, 0, -30]); box(b, [80, 14, 18], [0, 7, -9], M("#e8d8b8")); box(b, [81, 1, 19], [0, 14.2, -9], M("#c8b898")); box(b, [80, 1.4, 0.5], [0, 15.2, 0.25], M("#c8b898"));
  for (let fl = 0; fl < 2; fl++) for (let x = -36; x <= 36; x += 6) { if (fl === 0 && Math.abs(x) < 4) continue; box(b, [4, 3.4, 0.15], [x, 3.6 + fl * 6, 0.05], M("#2a3a4a", { roughness: 0.15, metalness: 0.2 })); box(b, [4.4, 0.3, 0.5], [x, 1.8 + fl * 6, 0.25], M("#f4f0e8")); }
  box(b, [6, 6, 0.2], [0, 3, 0.06], M("#3a6a9a")); for (let k = 0; k < 3; k++) box(b, [10, 0.3, 1.0 + k], [0, 0.15 + k * 0.3, 0.5 + (2 - k) * 0.5], M("#b8b4aa"));
  sign(b, ["VILLAGE HIGH SCHOOL"], [0, 8.2, 0.2], 18, 1.8, { bg: "#3a6a9a", fg: "#ffffff" }); wallClock(b, [0, 11.5, 0.15], 0, 3, 40, 1.4);
  // the yard: a hoop, benches, a bike rack, a fence
  const hp = group(scene, [24, 0, -14]); cyl(hp, 0.25, 10, [0, 5, 0], "y", M("#8a8e94", { metalness: 0.5 }), 8); box(hp, [4, 3, 0.2], [0, 10.5, 1], M("#f4f4f4")); const rm = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 6, 20), M("#e8742a")); rm.rotation.x = Math.PI / 2; rm.position.set(0, 9.4, 1.9); hp.add(rm);
  for (const x of [-24, -12]) { const bn = group(scene, [x, 0, -8]); box(bn, [5, 0.3, 1.4], [0, 1.4, 0], M("#7a4a2a")); for (const sx of [-2, 2]) box(bn, [0.3, 1.4, 1.2], [sx, 0.7, 0], M("#2a2a2e")); }
  for (let k = 0; k < 6; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 16, Math.PI), M("#8a8e94", { metalness: 0.5 })); t.position.set(-38 + k * 1.2, 0, -6); t.rotation.y = Math.PI / 2; scene.add(t); }
  // the track: a red oval with white lanes, the field inside
  const trackM = M("#b8483a", { roughness: 0.9 }), shp = new THREE.Shape(), hole = new THREE.Path(), R0 = 20, R1 = 14, L = 24;
  const oval = (s: THREE.Shape | THREE.Path, R: number) => { s.moveTo(-L, -R); s.lineTo(L, -R); s.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-L, R); s.absarc(-L, 0, R, Math.PI / 2, (3 * Math.PI) / 2, false); };
  oval(shp, R0); oval(hole, R1); shp.holes.push(hole);
  const tr = new THREE.Mesh(new THREE.ShapeGeometry(shp, 32), trackM); tr.rotation.x = -Math.PI / 2; tr.position.set(0, 0.02, 26); tr.receiveShadow = true; scene.add(tr);
  for (let k = 1; k < 6; k++) { const R = R1 + k; const s = new THREE.Shape(), h = new THREE.Path(); oval(s, R + 0.06); oval(h, R - 0.06); s.holes.push(h); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 32), M("#f4f4ee")); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.03, 26); scene.add(m); }
  plane(scene, 48, 28, [0, 0.015, 26], MT(rep(grassTex("field", "#5a9a3a"), 8, 5)), 0, -Math.PI / 2);
  for (const x of [-30, 30]) { box(scene, [0.3, 6, 0.3], [x, 3, 26], M("#f4f4f4")); }
  box(scene, [0.2, 1.2, 6], [-4, 0.6, 9], M("#f4f4f4")); // the start/finish post
  fence(scene, [-50, 52], [50, 52], "#8a8e94", 4);
  // the street and the bus stop
  plane(scene, 300, 14, [0, 0.0, 77], MT(rep(asphalt(), 40, 2)), 0, -Math.PI / 2); box(scene, [300, 0.3, 0.4], [0, 0.15, 69.8], M("#b8b4aa"));
  plane(scene, 300, 10, [0, 0.12, 64.8], MT(rep(paversTex(), 70, 2)), 0, -Math.PI / 2);
  for (let x = -140; x < 140; x += 8) box(scene, [3.6, 0.03, 0.25], [x, 0.03, 77], M("#f4f4ee"), { cast: false });
  const bs = group(scene, [18, 0.24, 64]); for (const sx of [-3, 3]) box(bs, [0.2, 6, 0.2], [sx, 3, -1.5], M("#5a6270")); box(bs, [7, 0.2, 3.2], [0, 6, 0], M("#3a6a9a")); box(bs, [6.4, 4, 0.1], [0, 3, -1.6], M("#cfe6f2", { transparent: true, opacity: 0.4 })); box(bs, [5, 0.3, 1], [0, 1.4, -1.1], M("#7a4a2a"));
  sign(bs, ["SCHOOL BUS"], [4.6, 5.2, 0], 2.4, 1.0, { bg: "#f2b81a", fg: "#141414" }); cyl(bs, 0.08, 5, [4.6, 2.5, 0], "y", M("#5a6270"), 6);
  for (let x = -60; x < 80; x += 30) lamp(scene, x, 66);
  for (let k = 0; k < 10; k++) tree(scene, -60 + k * 12 + r() * 5, 90 + r() * 10, 12 + r() * 6, k + 50, 0);
  for (const x of [-56, 56]) for (let z = -20; z < 50; z += 14) tree(scene, x, z, 13 + r() * 5, Math.floor(z + x), 0);
  mountains(scene, p.seed, [0, 20], 240, 330, 16, -30);
  return [];
};

// ---------------------------------------------------------------- the village strength contest
export type ContestParams = { seed: number };
export const CONTEST_DEFAULTS: ContestParams = { seed: 21 };
export const buildContestField = (scene: THREE.Scene, p: ContestParams): Vfx[] => {
  const r = rng(p.seed);
  plane(scene, 500, 500, [0, -0.03, 0], MT(rep(grassTex("cf", "#6aa84a"), 70, 70)), 0, -Math.PI / 2);
  plane(scene, 90, 6, [0, 0, 0], MT(rep(gravelTex(), 18, 1.2), { roughness: 0.95 }), 0, -Math.PI / 2);
  // the banner on its frame
  const bf = group(scene, [0, 0, -24]); for (const sx of [-14, 14]) box(bf, [0.6, 12, 0.6], [sx, 6, 0], M("#7a4a2a")); sign(bf, ["VILLAGE STRENGTH CONTEST"], [0, 10, 0.4], 27, 3.4, { bg: "#f4ecd8", fg: "#c8302a", border: "#c8302a" });
  flagLine(scene, [-40, 9, -16], [40, 9, -16], 40, 1.6); flagLine(scene, [-40, 9, 30], [40, 9, 30], 40, 1.6);
  for (let x = -40; x <= 40; x += 20) for (const z of [-16, 30]) box(scene, [0.4, 9.4, 0.4], [x, 4.7, z], M("#7a4a2a"));
  // hay bales, a food stand, distance boards on the throwing field
  for (let k = 0; k < 12; k++) { const x = -44 + k * 8, z = k % 2 ? -14 : 28; const h = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.6, 14), M("#e0c070", { roughness: 1 })); h.rotation.z = Math.PI / 2; h.position.set(x, 1.4, z); h.castShadow = true; scene.add(h); }
  const fs = group(scene, [36, 0, -18]); box(fs, [8, 3.4, 4], [0, 1.7, 0], M("#f4f0e8")); for (const sx of [-3.8, 3.8]) box(fs, [0.3, 7, 0.3], [sx, 3.5, 1.8], M("#7a4a2a"));
  box(fs, [8.6, 0.3, 5], [0, 7, 0.6], M("#c8302a"), { rot: [0.2, 0, 0] }); sign(fs, ["CREPES & CIDER"], [0, 5.4, 2.0], 6, 1.2, { bg: "#c8302a", fg: "#ffffff" });
  box(scene, [0.3, 0.05, 8], [44, 0.04, 0], M("#f4f4ee"), { cast: false });
  for (let x = 60; x <= 140; x += 20) { const g = group(scene, [x, 0, -4]); cyl(g, 0.1, 3, [0, 1.5, 0], "y", M("#f4f4f4"), 6); sign(g, [(x - 44) + " m"], [0, 3.2, 0.1], 2.2, 1.0, { bg: "#f4f4f4", fg: "#c8302a" }); }
  // the tug-of-war chalk line and flags, the arm-wrestling stage
  box(scene, [0.3, 0.03, 10], [0, 0.04, 18], M("#f4f4ee"), { cast: false }); for (const z of [13, 23]) { cyl(scene, 0.08, 3, [0, 1.5, z], "y", M("#f4f4f4"), 6); box(scene, [1.2, 0.8, 0.05], [0.6, 2.6, z], M("#c8302a")); }
  const stg = group(scene, [-32, 0, 18]); box(stg, [12, 1.4, 9], [0, 0.7, 0], MT(rep(woodPlanks("#a87444", 2), 2, 2))); for (let k = 0; k < 3; k++) box(stg, [3, 0.45, 1], [0, 0.22 + k * 0.45, 5 - k * 0.3], M("#8a5a32"));
  sign(stg, ["ARM WRESTLING"], [0, 5.6, -4.3], 8, 1.4, { bg: "#2a4a8a", fg: "#f2c230" }); for (const sx of [-5.6, 5.6]) box(stg, [0.3, 6, 0.3], [sx, 3, -4.3], M("#7a4a2a"));
  // the village beyond, mountains
  for (let k = 0; k < 9; k++) cottage(scene, -80 + k * 20 + r() * 6, -48 - r() * 10, 12, 10, 8 + r() * 3, 0, 60 + k, ["#e8d8b8", "#d8c8a8", "#f0e0c8"][k % 3], ["#b8583a", "#a8482a", "#8a5a4a"][k % 3]);
  for (let k = 0; k < 16; k++) tree(scene, -90 + k * 12 + r() * 5, 50 + r() * 10, 13 + r() * 6, k + 80, 0);
  mountains(scene, p.seed, [0, 0], 230, 330, 16, -30);
  return [];
};

// ---------------------------------------------------------------- the ski-resort obstacle race and the cable car
export type SkiParams = { seed: number; dust: boolean; station: number };
export const SKI_DEFAULTS: SkiParams = { seed: 8, dust: false, station: 0 };
export const buildSkiCourse = (scene: THREE.Scene, p: SkiParams): Vfx[] => {
  const r = rng(p.seed), snow = MT(rep(snowTex(), 50, 50)), snowM = M("#f2f6fa", { roughness: 0.9 });
  // the ground: a plateau that ends at the cliff (z = -30) on the station side; the valley far below
  box(scene, [355, 4, 260], [32.5, -2, 100], snow);
  box(scene, [800, 4, 600], [0, -82, -300], MT(rep(snowTex(), 60, 40), { color: "#e8eef4" }));
  const cliff = MT(rep(stoneTex("#8a8a86", "cliff"), 20, 8)); box(scene, [140, 80, 4], [50, -40, -32], cliff); for (let k = 0; k < 10; k++) ico(scene, 4 + r() * 4, [-16 + k * 14, -6 - r() * 20, -33], M("#7a7670", { flatShading: true }), 0);
  for (let k = 0; k < 30; k++) pine(scene, -180 + r() * 360, -120 - r() * 160, 14 + r() * 10, k, -80, 1);
  // course start and finish arches, barriers, flags
  const arch = (x: number, text: string, color: string) => { const g = group(scene, [x, 0, 0]); for (const sz of [-7, 7]) box(g, [1.2, 11, 1.2], [0, 5.5, sz], M(color)); box(g, [1.2, 2.4, 15.2], [0, 11.2, 0], M(color)); for (const sz of [-1, 1]) sign(g, [text], [sz * 0.62, 11.2, 0], 13, 2.0, { bg: color, fg: "#ffffff", yaw: sz * Math.PI / 2 }); };
  arch(-96, "START", "#2a6ad8"); arch(30, "FINISH", "#d8302a");
  plane(scene, 130, 12, [-33, 0.02, 0], MT(rep(gravelTex(), 26, 2.4), { color: "#c8d0d8" }), 0, -Math.PI / 2);
  for (const z of [-8, 8]) crowdStand(scene, -100, 30, z, 0, z + 9);
  for (let x = -92; x <= 26; x += 12) for (const z of [-11, 11]) { cyl(scene, 0.06, 6, [x, 3, z], "y", M("#c8ccd2"), 6); box(scene, [0.05, 1.6, 2.4], [x, 5.2, z + 1.2], M(["#d8302a", "#2a6ad8", "#f2c230"][Math.abs(x) % 3])); }
  // the pendulum gantry (the pendulums are things)
  const gy = group(scene, [-64, 0, 0]); for (const sx of [-16, 16]) for (const sz of [-5, 5]) box(gy, [0.8, 14, 0.8], [sx, 7, sz], M("#8a8e94", { metalness: 0.5 })); for (const sz of [-5, 5]) box(gy, [33, 0.8, 0.8], [0, 13.6, sz], M("#8a8e94", { metalness: 0.5 })); box(gy, [33, 0.6, 1.2], [0, 13.4, 0], M("#d8302a"));
  for (const sz of [-5, 0, 5]) box(gy, [0.5, 0.5, 10.4], [-16, 13.6, sz * 0], M("#8a8e94"));
  // the climbing wall with holds, a platform and a slide
  const cw = group(scene, [-42, 0, 0]); box(cw, [1.2, 10, 10], [0, 5, 0], M("#3a6ad8")); for (let k = 0; k < 40; k++) ico(cw, 0.25 + r() * 0.2, [-0.7, 0.8 + r() * 8.8, -4.4 + r() * 8.8], M(["#f2c230", "#e8402e", "#3ab86a", "#f4f4f4"][k % 4], { flatShading: true }), 0);
  box(cw, [6, 0.6, 10], [3.6, 10, 0], M("#8a8e94", { metalness: 0.4 })); box(cw, [10, 0.4, 4], [9, 5, 0], M("#f2c230"), { rot: [0, 0, -0.9] }); sign(cw, ["200 kg PACK"], [-0.7, 11.4, 0], 6, 1.2, { bg: "#d8302a", fg: "#ffffff", yaw: -Math.PI / 2 });
  // the foam pit under the hanging logs, and the beam the logs hang from
  const fp = group(scene, [-18, 0, 0]); box(fp, [26, 1.2, 10], [0, 0.0, 0], M("#2a6ad8")); for (let k = 0; k < 120; k++) box(fp, [1, 1, 1], [-12 + r() * 24, 0.8 + r() * 0.4, -4.4 + r() * 8.8], M(["#e8402e", "#f2c230", "#3ab86a", "#f4f4f4", "#7a4ac8"][k % 5]), { rot: [r(), r(), r()] });
  for (const sx of [-13, 13]) for (const sz of [-4.6, 4.6]) box(fp, [0.6, 10, 0.6], [sx, 5, sz], M("#8a8e94", { metalness: 0.5 })); for (const sz of [-4.6, 4.6]) box(fp, [26.4, 0.6, 0.6], [0, 9.8, sz], M("#8a8e94")); box(fp, [26.4, 0.5, 0.5], [0, 9.8, 0], M("#8a8e94"));
  // the treadmill: a long belt with rollers
  const tm = group(scene, [10, 0, 0]); box(tm, [16, 1.0, 6], [0, 0.5, 0], M("#2a2a2e")); box(tm, [15.6, 0.15, 5.4], [0, 1.1, 0], M("#3a3a40", { roughness: 0.95 })); for (const sx of [-8, 8]) cyl(tm, 0.6, 6, [sx, 0.6, 0], "z", M("#8a8e94", { metalness: 0.6 }), 12);
  for (const sz of [-3.2, 3.2]) box(tm, [16, 2.4, 0.3], [0, 1.6, sz], M("#f2c230"));
  // THE CABLE CAR STATION on the cliff edge: a concrete house open to the valley, the bullwheel, the cable, towers far out
  const st = group(scene, [54, 0, -19]); box(st, [20, 1, 14], [0, 0.5, 0], M("#b8b4aa")); for (const sx of [-9.5, 9.5]) for (const sz of [-6.5, 6.5]) box(st, [1.2, 14, 1.2], [sx, 7, sz], M("#d8d4c8")); for (const sx of [-9.5, 9.5]) box(st, [1, 3, 14], [sx, 12.5, 0], M("#d8d4c8")); box(st, [20, 1, 14], [0, 14.5, 0], M("#a8a49a")); box(st, [20, 14, 1], [0, 7, 6.5], M("#d8d4c8"));
  box(st, [6, 6, 0.4], [0, 4, 6.8], M("#3a3a40")); sign(st, ["CABLE CAR"], [0, 12, 7.1], 10, 1.6, { bg: "#d8302a", fg: "#ffffff" }); for (const sx of [-1, 1]) sign(st, ["CABLE CAR"], [sx * 10.05, 12.5, 0], 9, 1.6, { bg: "#d8302a", fg: "#ffffff", yaw: sx * Math.PI / 2 });
  const bw = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.35, 8, 32), M("#8a8e94", { metalness: 0.6 })); bw.rotation.x = Math.PI / 2; bw.position.set(0, 9, -5); st.add(bw); box(st, [1.2, 9, 1.2], [0, 4.5, -5], M("#5a6270"));
  for (const sx of [-4.2, 4.2]) cyl(scene, 0.12, 240, [54 + sx, 16 - 0.0, -19 - 125], "z", M("#2a2a2e", { metalness: 0.6 }), 6);
  for (const z of [-110, -210]) { const tw = group(scene, [54, -80, z]); box(tw, [2, 100, 2], [0, 50, 0], M("#8a8e94", { metalness: 0.5 })); box(tw, [12, 1, 2], [0, 98, 0], M("#8a8e94")); }
  // the winch platform beside the station (the wheel itself is a thing)
  const wp = group(scene, [50, 0, -20]); box(wp, [6, 0.6, 5], [0, 0.3, 0], M("#7a7e84", { metalness: 0.4 })); for (const sx of [-1.6, 1.6]) box(wp, [0.5, 5.6, 0.5], [sx, 3.0, 0], M("#3a3a40")); box(wp, [4, 0.4, 0.6], [0, 5.6, 0], M("#3a3a40"));
  sign(wp, ["EMERGENCY WINCH"], [0, 7.0, 0.4], 5.4, 0.9, { bg: "#f2c230", fg: "#141414" });
  for (let k = 0; k < 6; k++) box(scene, [4, 1.6, 0.3], [40 + k * 4.2, 0.8, -28.8], M(k % 2 ? "#f4f4f4" : "#d8302a")); // the safety barrier at the cliff edge
  // the rock slope behind the station
  for (let k = 0; k < 16; k++) { const m = ico(scene, 8 + r() * 10, [78 + k * 4 + r() * 6, 6 + k * 2.4, -30 + r() * 26], M(["#8a8a86", "#7a7670"][k % 2], { flatShading: true }), 0); m.scale.y = 1.4; }
  if (p.dust) { /* the rockslide is an effect in the shots */ }
  // the mountains and the pines round the plateau
  mountains(scene, p.seed, [0, 0], 260, 360, 16, -60, 0.6, "#8a9aa8");
  for (let k = 0; k < 40; k++) { const a = r() * Math.PI * 2, d = 80 + r() * 60; const x = Math.cos(a) * d, z = 40 + Math.abs(Math.sin(a)) * d; pine(scene, x, z, 14 + r() * 10, k + 7, 0, 1); }
  // THE WOODS of the old photo (sepia flashback): pines and a ravine at x -230..-150
  const wd = group(scene, [-190, 0, 0]); box(wd, [90, 4, 60], [0, -1.98, 24], MT(rep(grassTex("woods", "#5a7a3a"), 12, 8)));
  box(wd, [90, 30, 4], [0, -15, -8], MT(rep(stoneTex("#8a7e6e", "rav"), 12, 4))); box(wd, [90, 4, 40], [0, -32, -30], M("#5a6a4a"));
  for (let k = 0; k < 28; k++) pine(wd, -42 + r() * 84, 0 + r() * 50, 14 + r() * 10, k + 90, 0, 0);
  for (let k = 0; k < 10; k++) pine(wd, -42 + r() * 84, -26 - r() * 20, 14 + r() * 8, k + 140, -30, 0);
  box(wd, [3, 1.4, 2], [-8, 0.7, -4], M("#6a4a2a")); // a log by the edge
  void sign; void snowM; void disc; void roofTex;
  return [];
};

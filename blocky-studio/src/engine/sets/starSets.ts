// "The Star": the game server everyone plays (a floating sky arena with the giant Star on its pedestal) and the player's
// bedroom at night, where the monitor shows a live picture of the game, or of the room itself. Floors at y = 0, studs.
//
// starArena: an octagonal floating island, radius 34, floor top y 0. The giant Star's pedestal at (0, -18) (star at y 16.5);
//   the match ring (radius 9) centred at (0, 2); the spawn arch at z 21 over the spawn pad (0, 15); the leaderboard at (-21, -5)
//   facing the centre; the shop stalls at x 19..27 (z -2..10); jump pads (-7, 6), (7, -2); floating crates over the ring;
//   blocky trees and star lamps round the rim; glass rails on the edge; small islands float far out in the sky.
// gamerRoom: room x -10..10, z -8..8, ceiling 10. The desk along the back wall (top y 3.15, front edge z -5.0) with the main
//   monitor (screen centre (0, 5.6, -7.15), 5.1 x 2.87, facing +Z), a portrait monitor at (4.7, 5.6, -6.9), keyboard (0, -5.8),
//   mouse (2.7, -5.7), desk lamp (-5, -7), PC tower (7.4, -6.6). Bed on the left wall (x -10..-4.5, z -1.5..6.5) under the
//   window (z 0..5); nightstand (-8.6, -2.8) with the clock; door on the right wall (z -1..2.6), wardrobe (z 3.5..7.5);
//   bookshelf on the front wall; round rug at (0, -1). The gaming chair stands where the shot puts it (default (0, -3.2), yaw 180;
//   seat top y 2.25, so a sitting actor has y 0.75).
import * as THREE from "three";
import { rng } from "../core/rng";
import { hash01 } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, canvasTex, cyl, flickerAt, glowTex, grime, halo, keyed, M, sign } from "./trainKit";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Avatar } from "../avatar/build";
import type { CharacterDef } from "../../schema/cast";

type Key = { f: number; v: number; ease?: string };
const val = (v: number | Key[] | undefined, f: number, def: number) => (v === undefined ? def : typeof v === "number" ? v : keyed(v, f, def));
const TEX = new Map<string, THREE.Texture>();
const tex = (k: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep: [number, number] = [1, 1]) => {
  let t = TEX.get(k); if (!t) { t = canvasTex(w, h, draw, rep); TEX.set(k, t); } return t;
};
const glow = (color: string, k = 2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.4 });
const rb = (w: number, h: number, d: number, r = 0.08, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) / 2 - 1e-3));
const put = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, cast = true) => {
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
};
const FONT = (px: number, w = 900) => `${w} ${Math.round(px)}px Poppins, Arial Black, Arial, sans-serif`;

/** a five-pointed star, extruded and bevelled, centred, facing +Z */
export const starGeometry = (outer = 1, inner = 0.45, depth = 0.3, bevel = 0.08) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? inner : outer; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 4 });
  g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
};
/** gold that glows a little */
export const goldMat = (k = 0.35) => new THREE.MeshStandardMaterial({ color: "#ffc93a", emissive: "#ffae1a", emissiveIntensity: k, roughness: 0.28, metalness: 0.75 });

// ---------------------------------------------------------------- textures
const tiles = () => tex("starTiles", 512, 512, (g, w) => {
  const n = 4, s = w / n, r = rng(4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    g.fillStyle = (x + y) % 2 ? "#e9edf4" : "#d4dbe6"; g.fillRect(x * s, y * s, s, s);
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x * s + 4, y * s + 4, s - 8, 6);
    if (r() < 0.18) { g.fillStyle = "rgba(255,190,40,0.35)"; g.font = FONT(s * 0.5); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("\u2605", x * s + s / 2, y * s + s / 2); }
  }
  g.strokeStyle = "#9aa6b8"; g.lineWidth = 4; for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, w); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(w, k * s); g.stroke(); }
  for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.05)"; g.fillRect(r() * w, r() * w, 2, 2); }
}, [9, 9]);
const rockTex = () => tex("starRock", 256, 256, (g, w, h) => {
  const r = rng(9); g.fillStyle = "#7a6a5e"; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 160; k++) { g.fillStyle = ["#6a5c52", "#8a7a6c", "#5e5048", "#948474"][k % 4]; const x = r() * w, y = r() * h, s = 10 + r() * 30; g.fillRect(x, y, s, s * (0.4 + r() * 0.6)); }
  grime(g, w, h, 3, 0.6, false);
}, [6, 3]);
const board = (top: { name: string; stars: number; you?: boolean }[]) => canvasTex(1024, 704, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#14204a"); gr.addColorStop(1, "#0a1030"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#5fd4ff"; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = "#ffd34a"; g.font = FONT(74); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("\u2605 TOP PLAYERS \u2605", w / 2, 80);
  g.fillStyle = "rgba(95,212,255,0.4)"; g.fillRect(60, 132, w - 120, 4);
  top.forEach((p, i) => {
    const y = 196 + i * 100;
    if (p.you) { g.fillStyle = "rgba(255,211,74,0.25)"; g.fillRect(50, y - 44, w - 100, 88); }
    g.fillStyle = i === 0 ? "#ffd34a" : i === 1 ? "#d8e0ea" : i === 2 ? "#e89a5a" : "#9ab0d0"; g.font = FONT(60); g.textAlign = "left"; g.fillText(`#${i + 1}`, 80, y);
    g.fillStyle = p.you ? "#ffe9a0" : "#ffffff"; g.font = FONT(56, 800); g.fillText(p.name, 220, y);
    g.fillStyle = "#ffd34a"; g.textAlign = "right"; g.fillText(`\u2605 ${p.stars}`, w - 80, y);
  });
});
const awning = (a: string, b: string) => tex("awn" + a + b, 256, 64, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? a : b; g.fillRect((k * w) / 8, 0, w / 8, h); } g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, h - 8, w, 8); });
const flagTex = (c: string) => tex("flag" + c, 256, 160, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd34a"; g.font = FONT(120); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("\u2605", w / 2, h / 2 + 6); });

/** a blocky tree in a square planter */
const blockTree = (parent: THREE.Object3D, x: number, z: number, s: number, seed: number, y = 0) => {
  const r = rng(seed), pl = M("#8a6a4a"), soil = M("#4a3426"), trunk = M("#6a4a32");
  box(parent, [2.4 * s, 1.2 * s, 2.4 * s], [x, y + 0.6 * s, z], pl); box(parent, [2.1 * s, 0.1, 2.1 * s], [x, y + 1.21 * s, z], soil, { cast: false });
  box(parent, [0.7 * s, 4 * s, 0.7 * s], [x, y + 3 * s, z], trunk);
  const greens = ["#3e9a3a", "#4cb046", "#2f8a36", "#5ac050"];
  for (let k = 0; k < 6; k++) { const w = (1.6 + r() * 1.4) * s; box(parent, [w, w * 0.8, w], [x + (r() - 0.5) * 1.8 * s, y + (5 + r() * 2.2) * s, z + (r() - 0.5) * 1.8 * s], M(greens[k % 4], { roughness: 0.9 }), { rot: [0, r() * 1.5, 0] }); }
};

export type StarArenaParams = { seed: number; leader: number | Key[]; starRed: number | Key[]; islands: boolean; crates: boolean };
export const STAR_ARENA_DEFAULTS: StarArenaParams = { seed: 3, leader: 0, starRed: 0, islands: true, crates: true };
export const buildStarArena = (scene: THREE.Object3D, p: StarArenaParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed), R = 34;
  // the island: tiled octagon floor, a grass lip, a rock cone hanging under it, a glowing trim round the edge
  const floorTop = new THREE.MeshStandardMaterial({ map: tiles(), roughness: 0.55 });
  put(scene, new THREE.CylinderGeometry(R, R, 1, 8), [M("#c8d0dc"), floorTop, M("#8a8a8a")], 0, -0.5, 0, 0, Math.PI / 8, 0, false);
  put(scene, new THREE.CylinderGeometry(R + 0.2, R - 0.6, 1.6, 8), M("#4cae48", { roughness: 0.95 }), 0, -1.8, 0, 0, Math.PI / 8, 0, false);
  put(scene, new THREE.ConeGeometry(R - 0.6, 30, 8), new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.95 }), 0, -17.6, 0, Math.PI, Math.PI / 8, 0, false);
  for (let k = 0; k < 10; k++) { const a = r() * Math.PI * 2, d = 10 + r() * 18, s = 2 + r() * 3; put(scene, new THREE.ConeGeometry(s, s * 3, 6), M("#6e6054"), Math.cos(a) * d, -6 - r() * 10, Math.sin(a) * d, Math.PI, r(), 0, false); }
  put(scene, new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.3, 8, 1, true), glow("#3ad8ff", 2.2), 0, -0.1, 0, 0, Math.PI / 8, 0, false);
  // glass rails on every edge, posts at the corners
  const glass = new THREE.MeshStandardMaterial({ color: "#9ae8ff", transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
  const rail = glow("#5fd4ff", 1.4), post = M("#e8ecf2", { metalness: 0.3, roughness: 0.4 });
  for (let k = 0; k < 8; k++) {
    const a0 = (k / 8) * Math.PI * 2, a1 = ((k + 1) / 8) * Math.PI * 2, x0 = Math.sin(a0) * (R - 0.5), z0 = Math.cos(a0) * (R - 0.5), x1 = Math.sin(a1) * (R - 0.5), z1 = Math.cos(a1) * (R - 0.5);
    const L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    put(scene, new THREE.BoxGeometry(L, 2.2, 0.12), glass, mx, 1.1, mz, 0, yaw, 0, false);
    put(scene, new THREE.BoxGeometry(L, 0.16, 0.24), rail, mx, 2.25, mz, 0, yaw, 0, false);
    put(scene, new THREE.CylinderGeometry(0.22, 0.22, 2.5, 10), post, x0, 1.25, z0);
  }
  // the match ring: a glowing circle inlaid in the floor, hazard stripes at four gates
  put(scene, new THREE.RingGeometry(8.6, 9.2, 64), glow("#3ad8ff", 1.8), 0, 0.02, 2, -Math.PI / 2, 0, 0, false);
  put(scene, new THREE.RingGeometry(2.6, 2.9, 48), glow("#ffd34a", 1.6), 0, 0.02, 2, -Math.PI / 2, 0, 0, false);
  put(scene, new THREE.CircleGeometry(8.6, 64), new THREE.MeshStandardMaterial({ color: "#c4d4ea", roughness: 0.5, transparent: true, opacity: 0.35 }), 0, 0.012, 2, -Math.PI / 2, 0, 0, false);
  // jump pads, cover walls
  for (const [x, z] of [[-7, 6], [7, -2]] as const) {
    put(scene, new THREE.CylinderGeometry(1.5, 1.6, 0.3, 24), M("#2a2e3a", { metalness: 0.4, roughness: 0.4 }), x, 0.15, z);
    put(scene, new THREE.CylinderGeometry(1.15, 1.15, 0.32, 24), glow("#5aff7a", 1.8), x, 0.17, z, 0, 0, 0, false);
    halo(scene, [x, 0.8, z], 4, "#5aff7a", 0.35);
  }
  const stripe = tex("hazard", 256, 64, (g, w, h) => { g.fillStyle = "#f2c230"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a1a1e"; for (let x = -h; x < w; x += 48) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 24, h); g.lineTo(x + 24 + h, 0); g.lineTo(x + h, 0); g.fill(); } });
  for (const [x, z, yaw] of [[-11, -4, 0.5], [11, 9, 0.5], [-12, 11, -0.6]] as const) {
    const w = box(scene, [4.4, 2.2, 1.1], [x, 1.1, z], [M("#e8ecf2"), M("#e8ecf2"), M("#c8d0dc"), M("#c8d0dc"), new THREE.MeshStandardMaterial({ map: stripe }), new THREE.MeshStandardMaterial({ map: stripe })]);
    w.rotation.y = yaw;
  }
  // the giant Star on its pedestal
  const PZ = -18, tierM = M("#f4f2ee", { roughness: 0.5 }), trim = goldMat(0.6);
  [[7.4, 7, 0.5], [5.3, 5, 1.5], [3.4, 3.2, 2.5]].forEach(([r0, r1, y]) => {
    put(scene, new THREE.CylinderGeometry(r1, r0, 1, 8), tierM, 0, y, PZ, 0, Math.PI / 8, 0);
    put(scene, new THREE.CylinderGeometry(r1 + 0.05, r1 + 0.05, 0.14, 8, 1, true), trim, 0, y + 0.5, PZ, 0, Math.PI / 8, 0, false);
  });
  for (let k = 0; k < 3; k++) box(scene, [4, 1, 1.2], [0, 0.5 + k, PZ + 7.6 - k * 2.1], tierM); // steps up the front
  put(scene, new THREE.CylinderGeometry(0.9, 1.25, 8, 16), M("#ffffff", { roughness: 0.35 }), 0, 7, PZ);
  for (const y of [4.2, 7.4, 10.6]) put(scene, new THREE.TorusGeometry(1.1, 0.14, 8, 24), trim, 0, y, PZ, Math.PI / 2, 0, 0, false);
  put(scene, new THREE.CylinderGeometry(2.3, 1.0, 1.3, 16), trim, 0, 11.6, PZ);
  const star = put(scene, starGeometry(4.4, 1.85, 1.3, 0.25), goldMat(0.45), 0, 16.8, PZ, 0, 0, 0, true);
  const starHalo = halo(scene, [0, 16.8, PZ], 22, "#ffcc55", 0.3);
  const rays = new THREE.Group(); rays.position.set(0, 16.8, PZ - 1.4); scene.add(rays);
  const rayM = new THREE.MeshBasicMaterial({ map: glowTex(), color: "#ffd870", transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let k = 0; k < 12; k++) { const g = new THREE.PlaneGeometry(2.2, 30); g.translate(0, 15, 0); const m = new THREE.Mesh(g, rayM); m.rotation.z = (k / 12) * Math.PI * 2; rays.add(m); }
  const starLight = new THREE.PointLight("#ffcc55", 60, 46, 1.6); starLight.position.set(0, 15, PZ + 3); scene.add(starLight);
  fx.push({ object: new THREE.Group(), update: (f) => {
    star.rotation.y = f * 0.025; star.position.y = 16.8 + Math.sin(f * 0.05) * 0.35; rays.rotation.z = f * 0.004;
    const red = Math.max(0, Math.min(1, val(p.starRed, f, 0)));
    const m = star.material as THREE.MeshStandardMaterial; m.color.set("#ffc93a").lerp(new THREE.Color("#c01020"), red); m.emissive.set("#ffae1a").lerp(new THREE.Color("#ff1020"), red);
    (starHalo.material as THREE.SpriteMaterial).color.set("#ffcc55").lerp(new THREE.Color("#ff2030"), red).multiplyScalar(0.3);
    starLight.color.set("#ffcc55").lerp(new THREE.Color("#ff2020"), red);
  } });
  // the spawn arch with the game's name, the spawn pad under it
  const archM = M("#2a3a6a", { roughness: 0.5 }), cap = goldMat(0.5);
  for (const x of [-11, 11]) {
    box(scene, [2.2, 12, 2.2], [x, 6, 21], archM); box(scene, [2.8, 0.6, 2.8], [x, 0.3, 21], cap); box(scene, [2.8, 0.5, 2.8], [x, 12.1, 21], cap);
    put(scene, starGeometry(1.3, 0.55, 0.4, 0.1), cap, x, 13.8, 21, 0, 0, 0, false);
    for (let y = 2; y < 11; y += 2.2) box(scene, [2.24, 0.12, 2.24], [x, y, 21], glow("#5fd4ff", 1.2), { cast: false });
  }
  box(scene, [24.4, 3.4, 0.8], [0, 12.4, 21], archM);
  sign(scene, ["STAR IN THIS WORLD"], [0, 12.4, 21.5], 21, 2.8, { bg: "#141c46", fg: "#ffd34a", border: "#5fd4ff", glow: 0.9, size: 1.05, depth: 0.16 });
  sign(scene, ["STAR IN THIS WORLD"], [0, 12.4, 20.5], 21, 2.8, { bg: "#141c46", fg: "#ffd34a", border: "#5fd4ff", glow: 0.9, size: 1.05, depth: 0.16, yaw: 180 });
  put(scene, new THREE.CylinderGeometry(4, 4.2, 0.3, 40), M("#2a3050", { metalness: 0.3, roughness: 0.4 }), 0, 0.15, 15);
  put(scene, new THREE.RingGeometry(3.2, 3.7, 48), glow("#5fd4ff", 2), 0, 0.31, 15, -Math.PI / 2, 0, 0, false);
  // the leaderboard on two legs, facing the centre
  const boards = [board([{ name: "xBlaze", stars: 982 }, { name: "VoltRush", stars: 911 }, { name: "PixelPop", stars: 870 }, { name: "Rook_404", stars: 802 }, { name: "NovaKid", stars: 12, you: true }]),
    board([{ name: "NovaKid", stars: 1450, you: true }, { name: "xBlaze", stars: 982 }, { name: "VoltRush", stars: 911 }, { name: "PixelPop", stars: 870 }, { name: "Rook_404", stars: 802 }])];
  const lb = new THREE.Group(); lb.position.set(-21, 0, -5); lb.rotation.y = Math.atan2(21, 9); scene.add(lb);
  const screenM = new THREE.MeshStandardMaterial({ map: boards[0], emissive: "#ffffff", emissiveMap: boards[0], emissiveIntensity: 0.9, roughness: 0.5 });
  box(lb, [12.6, 8.8, 0.6], [0, 9.4, 0], M("#1a1e2a", { metalness: 0.4, roughness: 0.5 }));
  box(lb, [12, 8.25, 0.1], [0, 9.4, 0.32], screenM, { cast: false });
  for (const x of [-4.5, 4.5]) box(lb, [0.8, 5.2, 0.8], [x, 2.6, -0.1], M("#2a2e3a", { metalness: 0.4 }));
  put(lb, starGeometry(1.1, 0.48, 0.3, 0.08), goldMat(0.8), 0, 14.4, 0.1, 0, 0, 0, false);
  fx.push({ object: new THREE.Group(), update: (f) => { const b = boards[val(p.leader, f, 0) > 0.5 ? 1 : 0]; if (screenM.map !== b) { screenM.map = b; screenM.emissiveMap = b; screenM.needsUpdate = true; } } });
  // shop stalls on the right
  [["TRAILS", "#e8402e", "#ffffff", -1.5, "#ff6a5a"], ["PETS", "#3a7ad8", "#ffffff", 7.5, "#ffd34a"]].forEach(([name, a, b, z, item]) => {
    const sx = 23, zz = z as number, g = new THREE.Group(); g.position.set(sx, 0, zz); g.rotation.y = -Math.PI / 2; scene.add(g);
    box(g, [7, 2.6, 2.4], [0, 1.3, 0], M("#f4efe4")); box(g, [7.2, 0.25, 2.6], [0, 2.7, 0], M("#c8a878"));
    for (const x of [-3.4, 3.4]) box(g, [0.3, 6, 0.3], [x, 3, -1.3], M("#c8a878"));
    const aw = box(g, [7.6, 0.2, 3.2], [0, 6.1, 0.2], new THREE.MeshStandardMaterial({ map: awning(a as string, b as string) }), { rot: [0.25, 0, 0] }); void aw;
    sign(g, [name as string], [0, 7.3, -1.2], 5, 1.3, { bg: a as string, fg: "#ffffff", glow: 0.6, depth: 0.25 });
    for (let k = 0; k < 4; k++) { const o = put(g, new THREE.IcosahedronGeometry(0.42, 1), glow(item as string, 1.6), -2.4 + k * 1.6, 3.35, 0.2, 0, 0, 0, false); fx.push({ object: new THREE.Group(), update: (f) => { o.position.y = 3.35 + Math.sin(f * 0.08 + k) * 0.12; o.rotation.y = f * 0.04; } }); }
  });
  // floating crates over the ring, bobbing
  if (p.crates) {
    const crateT = tex("crate", 256, 256, (g, w) => { g.fillStyle = "#3a8ad8"; g.fillRect(0, 0, w, w); g.strokeStyle = "#1a3a6a"; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, w - 16); g.fillStyle = "#ffd34a"; g.font = FONT(150); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("\u2605", w / 2, w / 2 + 8); });
    const cm = new THREE.MeshStandardMaterial({ map: crateT, roughness: 0.6, emissive: "#ffffff", emissiveMap: crateT, emissiveIntensity: 0.15 });
    [[-6, 6.4, -3], [5.5, 7.6, 8], [-2, 9.2, 10], [9, 8.8, 1], [-10, 8, 4]].forEach(([x, y, z], k) => {
      const c = put(scene, rb(1.8, 1.8, 1.8, 0.12), cm, x, y, z);
      fx.push({ object: new THREE.Group(), update: (f) => { c.position.y = y + Math.sin(f * 0.04 + k * 1.7) * 0.4; c.rotation.y = f * 0.012 + k; } });
    });
  }
  // the rim: trees, star lamps, flags
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + 0.2, d = R - 4.5, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (z > 14 && Math.abs(x) < 14) continue; // the spawn side stays clear
    if (Math.hypot(x + 21, z + 5) < 7 || (x > 16 && z > -6 && z < 12)) continue;
    if (k % 2) blockTree(scene, x, z, 0.9 + hash01(k, 5) * 0.3, 40 + k);
    else {
      cyl(scene, 0.18, 7, [x, 3.5, z], "y", M("#e8ecf2", { metalness: 0.3, roughness: 0.4 }));
      put(scene, starGeometry(0.7, 0.3, 0.25, 0.06), glow("#ffd34a", 1.8), x, 7.6, z, 0, a, 0, false);
      halo(scene, [x, 7.6, z], 3, "#ffd34a", 0.4);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshStandardMaterial({ map: flagTex(["#e8402e", "#3a7ad8", "#7a4ad8", "#2aa868"][(k / 2) % 4]), side: THREE.DoubleSide, roughness: 0.8 }));
      fl.position.set(x + Math.cos(a) * 1.3, 6.2, z - Math.sin(a) * 1.3); fl.rotation.y = a + Math.PI / 2; scene.add(fl);
    }
  }
  // the sky: small floating islands far out, a sea of clouds below
  if (p.islands) {
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + r() * 0.4, d = 95 + r() * 70, x = Math.sin(a) * d, z = Math.cos(a) * d, y = -10 + r() * 34, s = 5 + r() * 7;
      put(scene, new THREE.CylinderGeometry(s, s * 0.95, 1.2, 7), M("#58b84e"), x, y, z, 0, r(), 0, false);
      put(scene, new THREE.ConeGeometry(s * 0.95, s * 2.2, 7), M("#7a6a5e"), x, y - s * 1.15, z, Math.PI, r(), 0, false);
      if (k % 2) { box(scene, [s * 0.5, s * 0.45, s * 0.5], [x, y + s * 0.25, z], M(["#f2e8d8", "#e8c8a0", "#d8e0ea"][k % 3]), { cast: false }); put(scene, new THREE.ConeGeometry(s * 0.45, s * 0.35, 4), M("#c84a3a"), x, y + s * 0.65, z, 0, Math.PI / 4, 0, false); }
      else blockTree(scene, x, z, s * 0.28, 90 + k, y + 0.6);
      if (k % 3 === 0) put(scene, new THREE.PlaneGeometry(s * 0.3, s * 4), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.55, fog: true }), x, y - s * 2, z, 0, Math.atan2(-x, -z), 0, false);
    }
    const cloud = new THREE.SpriteMaterial({ map: glowTex(), color: "#ffffff", transparent: true, opacity: 0.9, depthWrite: false, fog: true });
    for (let k = 0; k < 70; k++) { const a = r() * Math.PI * 2, d = 40 + r() * 160, s = 30 + r() * 50; const c = new THREE.Sprite(cloud); c.position.set(Math.sin(a) * d, -38 - r() * 18, Math.cos(a) * d); c.scale.set(s, s * 0.5, 1); scene.add(c); }
  }
  return fx;
};

// ---------------------------------------------------------------- the bedroom at night
const planks = () => tex("planks", 512, 512, (g, w) => {
  const r = rng(7);
  for (let y = 0; y < 8; y++) { const off = r() * w; for (let k = -1; k < 3; k++) { const c = new THREE.Color("#7a5236").offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.08); g.fillStyle = c.getStyle(); g.fillRect(off + k * w * 0.6, y * 64, w * 0.6 - 3, 61); } }
  for (let k = 0; k < 400; k++) { g.strokeStyle = `rgba(40,20,10,${0.05 + r() * 0.08})`; g.lineWidth = 1; const y = r() * w; g.beginPath(); g.moveTo(r() * w, y); g.lineTo(r() * w, y + (r() - 0.5) * 6); g.stroke(); }
}, [4, 4]);
const wallTex = () => tex("roomWall", 256, 256, (g, w) => { g.fillStyle = "#2e3954"; g.fillRect(0, 0, w, w); const r = rng(2); for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.03)"; g.fillRect(r() * w, r() * w, 2, 2); } }, [5, 3]);
const poster = (k: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => tex("poster" + k, 384, 512, draw);
const chatTex = () => tex("chat", 384, 640, (g, w, h) => {
  g.fillStyle = "#1e2130"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a2e42"; g.fillRect(0, 0, w, 56);
  g.fillStyle = "#c8d0e8"; g.font = FONT(26, 800); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("# star-hunters", 18, 28);
  const msgs: [string, string, string][] = [["xBlaze", "#e8402e", "how is NovaKid #1??"], ["PixelPop", "#e86aa8", "he dodged before i threw"], ["VoltRush", "#f2c230", "hacks fr"], ["Rook_404", "#1f8a8a", "its the Star bro"], ["xBlaze", "#e8402e", "where'd he even get it"], ["NovaKid", "#5fd4ff", "gg ez \u2605"], ["PixelPop", "#e86aa8", "rematch tmrw"], ["???", "#ff3040", "it sees you"]];
  msgs.forEach(([n, c, t], i) => {
    const y = 90 + i * 68; g.fillStyle = c; g.beginPath(); g.arc(34, y + 10, 18, 0, Math.PI * 2); g.fill();
    g.fillStyle = c; g.font = FONT(22, 800); g.fillText(n, 64, y); g.fillStyle = "#e8ecf4"; g.font = FONT(21, 600); g.fillText(t, 64, y + 28);
  });
});

/** what the main monitor shows, redrawn every frame on a canvas laid over the live picture */
const hud = (g: CanvasRenderingContext2D, w: number, h: number, f: number, mode: number, timer: number | null, burn: number, glitch: number, tilt: number) => {
  g.clearRect(0, 0, w, h);
  const star = (x: number, y: number, s: number, fill: string, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? s * 0.45 : s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = fill; g.fill(); g.restore(); };
  if (mode === 0) { // the game: title, the Star with its timer, a hotbar, the kill feed
    g.fillStyle = "rgba(10,16,40,0.55)"; g.fillRect(16, 14, 300, 44); g.fillStyle = "#ffd34a"; g.font = FONT(24); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("\u2605 STAR IN THIS WORLD", 28, 37);
    g.shadowColor = "#ffcc44"; g.shadowBlur = 24; star(w - 70, 70, 40, "#ffd34a", tilt); g.shadowBlur = 0;
    if (timer !== null) { g.fillStyle = "#ffffff"; g.font = FONT(30); g.textAlign = "right"; g.fillText(timer.toFixed(2), w - 122, 74); }
    for (let k = 0; k < 5; k++) { g.fillStyle = k === 0 ? "rgba(255,211,74,0.6)" : "rgba(10,16,40,0.55)"; g.fillRect(w / 2 - 150 + k * 62, h - 66, 54, 54); g.strokeStyle = "#ffffff"; g.lineWidth = 2; g.strokeRect(w / 2 - 150 + k * 62, h - 66, 54, 54); }
    g.fillStyle = "#5aff7a"; g.fillRect(w / 2 - 150, h - 84, 300 * 0.86, 10);
    g.font = FONT(18, 700); g.textAlign = "left"; g.fillStyle = "rgba(255,255,255,0.9)"; g.fillText("NovaKid  \u2605  xBlaze", 20, h - 40); g.fillText("NovaKid dodged VoltRush", 20, h - 16);
  } else if (mode === 1) { // the room: a security-camera picture
    g.fillStyle = "rgba(0,0,0,0.25)"; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
    if (Math.floor(f / 15) % 2) { g.fillStyle = "#ff2a2a"; g.beginPath(); g.arc(34, 36, 11, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#ffffff"; g.font = FONT(26, 800); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("LIVE", 54, 37);
    g.font = FONT(20, 700); g.textAlign = "right"; g.fillText("11:59 PM", w - 20, 37);
    g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 3; const c = 28;
    for (const [x, y, sx, sy] of [[16, 70, 1, 1], [w - 16, 70, -1, 1], [16, h - 16, 1, -1], [w - 16, h - 16, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * c); g.lineTo(x, y); g.lineTo(x + sx * c, y); g.stroke(); }
    if (timer !== null) { g.fillStyle = "#ffd34a"; g.font = FONT(30); g.textAlign = "right"; g.fillText(timer.toFixed(2), w - 20, h - 36); }
  } else { // blood red: the Star, the line burning in letter by letter
    const gr = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.42, w * 0.7); gr.addColorStop(0, "rgba(120,0,8,0.55)"); gr.addColorStop(1, "rgba(30,0,2,0.92)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const last = timer !== null && timer < 0.995; // the last second: the countdown takes the Star's place, huge
    g.shadowColor = "#ff1020"; g.shadowBlur = 40;
    if (last) { g.font = FONT(96, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ff3040"; g.fillText(timer!.toFixed(2), w / 2, h * 0.2); }
    else star(w / 2, h * 0.2, 48 + Math.sin(f * 0.3) * 2, "#e0101e");
    g.shadowBlur = 0;
    const L = ["TONIGHT,", "THE SERVER", "DOESN'T", "KICK YOU\u2014", "YOUR LOGIN", "DIES."], total = L.reduce((a, t) => a + t.length, 0);
    const n = Math.floor(burn * total);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = FONT(33, 900);
    const draw = (t: string, y: number, shown: number) => {
      const s = t.slice(0, Math.max(0, shown)); g.shadowColor = "#ff3a10"; g.shadowBlur = 18; g.fillStyle = "#ffd8c8"; g.fillText(s, w / 2, y);
      if (shown > 0 && shown <= t.length) { g.fillStyle = "#ffae40"; const wd = g.measureText(s).width; g.fillRect(w / 2 + wd / 2 + 2, y - 14, 8, 28); } g.shadowBlur = 0;
    };
    let used = 0; L.forEach((t, i) => { draw(t, h * (0.43 + i * 0.093), n - used); used += t.length; });
    if (timer !== null && !last) { g.fillStyle = "#ff4040"; g.font = FONT(40); g.textAlign = "right"; g.fillText(timer.toFixed(2), w - 20, 42); }
  }
  if (glitch > 0.01) { // torn bands and colour fringes
    for (let k = 0; k < 10 * glitch; k++) { const y = hash01(k, Math.floor(f / 2)) * h, hh = 4 + hash01(k + 7, Math.floor(f / 2)) * 26; g.fillStyle = `rgba(${hash01(k, f) < 0.5 ? "255,40,60" : "60,220,255"},${0.25 * glitch})`; g.fillRect(0, y, w, hh); }
    for (let k = 0; k < 400 * glitch; k++) { g.fillStyle = `rgba(255,255,255,${0.3 * hash01(k, f + 3)})`; g.fillRect(hash01(k, f) * w, hash01(k + 1, f) * h, 2, 2); }
  }
};

export type GamerRoomParams = {
  seed: number;
  /** 0 = the game, 1 = the room (live), 2 = blood red; stepped */
  screen: number | Key[];
  glitch: number | Key[];
  burn: number | Key[];
  /** the timer on the screen (seconds); omit to hide */
  timer?: number | Key[];
  tilt: number | Key[];
  lamp: number | Key[];
  /** frames from which the lamp flickers and from which it is out */
  lampFlicker?: [number, number];
  led: number | Key[];
  ledRed: number | Key[];
  screenGlow: number | Key[];
  chair: { pos: [number, number]; yaw: number | Key[]; rock?: number | Key[] };
  /** the camera that films the room for the screen (mode 1) */
  roomCam: { pos: [number, number, number]; target: [number, number, number]; fov?: number };
  /** characters standing in the game the screen shows (mode 0) */
  game?: { cast: CharacterDef[]; pos: [number, number, number][] };
};
export const GAMER_ROOM_DEFAULTS: GamerRoomParams = {
  seed: 6, screen: 0, glitch: 0, burn: 0, tilt: 0, lamp: 1, led: 1, ledRed: 0, screenGlow: 1,
  chair: { pos: [0, -3.2], yaw: 180 }, roomCam: { pos: [7.5, 8.6, 7.2], target: [0, 3.6, -4.5], fov: 48 },
};

export const buildGamerRoom = (scene: THREE.Scene, p: GamerRoomParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed), W = 10, D = 8, Hc = 10;
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex(), roughness: 0.92 });
  box(scene, [2 * W, 0.4, 2 * D], [0, -0.2, 0], new THREE.MeshStandardMaterial({ map: planks(), roughness: 0.7 }), { cast: false });
  box(scene, [2 * W, 0.3, 2 * D], [0, Hc + 0.15, 0], M("#262c40"), { cast: false });
  for (const [sz, pos] of [[[2 * W, Hc, 0.3], [0, Hc / 2, -D - 0.15]], [[2 * W, Hc, 0.3], [0, Hc / 2, D + 0.15]], [[0.3, Hc, 2 * D], [W + 0.15, Hc / 2, 0]]] as const) box(scene, sz as unknown as [number, number, number], pos as unknown as [number, number, number], wallM, { cast: false });
  // the left wall has the window (z 0..5, y 4..8.4): build it round the hole
  box(scene, [0.3, 4, 2 * D], [-W - 0.15, 2, 0], wallM, { cast: false });
  box(scene, [0.3, Hc - 8.4, 2 * D], [-W - 0.15, (Hc + 8.4) / 2, 0], wallM, { cast: false });
  box(scene, [0.3, 4.4, 8], [-W - 0.15, 6.2, -4], wallM, { cast: false });
  box(scene, [0.3, 4.4, 3], [-W - 0.15, 6.2, 6.5], wallM, { cast: false });
  // skirting boards and the LED strip round the ceiling
  const skirt = M("#e8e4dc");
  box(scene, [2 * W, 0.4, 0.1], [0, 0.2, -D + 0.05], skirt); box(scene, [2 * W, 0.4, 0.1], [0, 0.2, D - 0.05], skirt); box(scene, [0.1, 0.4, 2 * D], [W - 0.05, 0.2, 0], skirt); box(scene, [0.1, 0.4, 2 * D], [-W + 0.05, 0.2, 0], skirt);
  const ledM = glow("#9a4aff", 2.4);
  box(scene, [2 * W, 0.12, 0.12], [0, Hc - 0.35, -D + 0.1], ledM, { cast: false }); box(scene, [2 * W, 0.12, 0.12], [0, Hc - 0.35, D - 0.1], ledM, { cast: false });
  box(scene, [0.12, 0.12, 2 * D], [W - 0.1, Hc - 0.35, 0], ledM, { cast: false }); box(scene, [0.12, 0.12, 2 * D], [-W + 0.1, Hc - 0.35, 0], ledM, { cast: false });
  const ledLights = [[-6, -5], [6, -5], [-6, 5], [6, 5]].map(([x, z]) => { const l = new THREE.PointLight("#9a4aff", 7, 16, 1.6); l.position.set(x, Hc - 1, z); scene.add(l); return l; });
  // ceiling lamp (off), a fan of cable
  put(scene, new THREE.CylinderGeometry(1.4, 1.6, 0.3, 24), M("#e8e4dc", { emissive: "#ffffff", emissiveIntensity: 0.02 }), 0, Hc - 0.15, 0, 0, 0, 0, false);

  // ---- the desk and everything on it
  const deskM = M("#1c1d24", { roughness: 0.45 }), metal = M("#3a3e48", { metalness: 0.5, roughness: 0.4 });
  box(scene, [12, 0.3, 3.1], [0, 3.0, -6.5], deskM);
  const edge = box(scene, [12, 0.08, 0.06], [0, 2.95, -4.94], glow("#38d8ff", 2), { cast: false }); void edge;
  for (const x of [-5.7, 5.7]) { box(scene, [0.25, 2.85, 0.25], [x, 1.42, -5.2], metal); box(scene, [0.25, 2.85, 0.25], [x, 1.42, -7.8], metal); box(scene, [0.25, 0.25, 2.8], [x, 0.2, -6.5], metal); }
  box(scene, [2.4, 2.6, 2.6], [-4.3, 1.4, -6.6], M("#2a2c36"));
  for (let k = 0; k < 3; k++) { box(scene, [2.3, 0.75, 0.06], [-4.3, 0.55 + k * 0.85, -5.28], M("#34374a")); box(scene, [0.8, 0.08, 0.1], [-4.3, 0.75 + k * 0.85, -5.22], M("#9aa0b0", { metalness: 0.6 })); }
  // main monitor: bezel, screen (live texture), stand; a soft glow on the wall behind it
  const mon = new THREE.Group(); mon.position.set(0, 5.6, -7.3); scene.add(mon);
  box(mon, [5.5, 3.25, 0.25], [0, 0, 0], M("#121318", { roughness: 0.4 }));
  box(scene, [0.34, 1.6, 0.22], [0, 3.95, -7.5], metal); box(scene, [1.8, 0.08, 1.1], [0, 3.19, -7.2], metal);
  const screenMat = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
  const screenMesh = put(mon, new THREE.PlaneGeometry(5.1, 2.87), screenMat, 0, 0, 0.13, 0, 0, 0, false);
  const hudC = document.createElement("canvas"); hudC.width = 768; hudC.height = 432;
  const hudT = new THREE.CanvasTexture(hudC); hudT.colorSpace = THREE.SRGBColorSpace;
  const hudMesh = put(mon, new THREE.PlaneGeometry(5.1, 2.87), new THREE.MeshBasicMaterial({ map: hudT, transparent: true, toneMapped: false, depthWrite: false }), 0, 0, 0.14, 0, 0, 0, false);
  const wallGlow = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.4), new THREE.MeshBasicMaterial({ map: glowTex(), color: "#38a8ff", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  wallGlow.position.set(0, 5.6, -7.82); scene.add(wallGlow);
  const screenLight = new THREE.PointLight("#7ac0ff", 10, 14, 1.5); screenLight.position.set(0, 5.4, -6.6); scene.add(screenLight);
  // the portrait monitor with the chat
  const mon2 = new THREE.Group(); mon2.position.set(4.7, 5.5, -6.9); mon2.rotation.y = -0.42; scene.add(mon2);
  box(mon2, [2.1, 3.5, 0.2], [0, 0, 0], M("#121318", { roughness: 0.4 }));
  put(mon2, new THREE.PlaneGeometry(1.9, 3.2), new THREE.MeshBasicMaterial({ map: chatTex(), toneMapped: false, color: "#d8d8d8" }), 0, 0, 0.11, 0, 0, 0, false);
  box(scene, [0.3, 1.5, 0.2], [4.85, 3.9, -7.1], metal);
  // speakers, keyboard with lit keys, mouse and pad
  for (const x of [-3.3, 3.0]) { const s = put(scene, rb(0.9, 1.4, 0.9, 0.08), M("#1a1a20"), x, 3.85, -7.0); s.rotation.y = x < 0 ? 0.2 : -0.2; put(scene, new THREE.CircleGeometry(0.28, 20), M("#2a2a32"), x + (x < 0 ? 0.09 : -0.09), 3.65, -6.54, 0, x < 0 ? 0.2 : -0.2, 0, false); }
  box(scene, [3.8, 0.16, 1.3], [0, 3.23, -5.8], M("#1a1a20", { roughness: 0.5 }));
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 0.5 }), 60);
  const kc = new THREE.Color(), km = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) { const row = Math.floor(i / 15), col = i % 15; km.makeTranslation(-1.68 + col * 0.24, 3.35, -6.25 + row * 0.27); keys.setMatrixAt(i, km); kc.setHSL((col / 15) * 0.8 + 0.5, 0.9, 0.55); keys.setColorAt(i, kc); }
  scene.add(keys);
  box(scene, [2.4, 0.03, 1.9], [2.75, 3.165, -5.8], M("#15151a"), { cast: false });
  box(scene, [2.44, 0.035, 0.04], [2.75, 3.17, -4.86], glow("#ff4aa8", 1.6), { cast: false });
  put(scene, rb(0.46, 0.2, 0.72, 0.08), M("#1a1a20", { roughness: 0.4 }), 2.75, 3.28, -5.6);
  put(scene, new THREE.BoxGeometry(0.06, 0.02, 0.2), glow("#38d8ff", 2), 2.75, 3.39, -5.78, 0, 0, 0, false);
  // energy drinks, a phone, a plant, a little star trophy, snacks
  for (const [x, z, c] of [[-2.8, -5.9, "#36d84a"], [-3.25, -6.3, "#1e1e24"], [-2.4, -6.5, "#e8402e"]] as const) {
    cyl(scene, 0.19, 0.62, [x, 3.46, z], "y", M(c, { metalness: 0.5, roughness: 0.35 }), 14);
    cyl(scene, 0.17, 0.02, [x, 3.78, z], "y", M("#c8ccd4", { metalness: 0.8 }), 14, false);
  }
  box(scene, [0.5, 0.04, 0.95], [-1.9, 3.17, -5.55], M("#141418"), { rot: [0, 0.25, 0] });
  cyl(scene, 0.34, 0.5, [5.4, 3.4, -7.4], "y", M("#e8e4dc"), 12);
  for (let k = 0; k < 6; k++) put(scene, new THREE.ConeGeometry(0.16, 0.8, 5), M("#3a9a3a"), 5.4 + Math.cos(k) * 0.18, 3.95, -7.4 + Math.sin(k) * 0.18, Math.cos(k) * 0.4, 0, Math.sin(k) * 0.4);
  box(scene, [0.9, 0.5, 0.25], [-1.0, 3.4, -7.0], M("#f2c230"), { rot: [0.2, 0.3, 0] });
  // the desk lamp: weighted base, two arm segments, a cone shade pointing down at the keyboard
  const lampG = new THREE.Group(); lampG.position.set(-5.0, 3.15, -7.0); scene.add(lampG);
  const lampM = M("#d8dce4", { metalness: 0.5, roughness: 0.35 });
  put(lampG, new THREE.CylinderGeometry(0.45, 0.5, 0.18, 20), lampM, 0, 0.09, 0);
  put(lampG, new THREE.BoxGeometry(0.12, 2.6, 0.12), lampM, 0.35, 1.3, 0.1, 0.25, 0, -0.35);
  put(lampG, new THREE.BoxGeometry(0.12, 2.0, 0.12), lampM, 1.2, 2.75, 0.55, 0, 0, -1.15);
  const shade = put(lampG, new THREE.ConeGeometry(0.55, 0.8, 20, 1, true), M("#d8dce4", { metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide }), 2.05, 2.7, 0.75, 0, 0, 0.5);
  const bulbM = glow("#ffe2a8", 3);
  const bulb = put(lampG, new THREE.SphereGeometry(0.22, 12, 8), bulbM, 2.0, 2.5, 0.75, 0, 0, 0, false); void shade;
  const lampLight = new THREE.SpotLight("#ffd8a0", 40, 14, 0.85, 0.6, 1.4); lampLight.position.set(-3.0, 5.6, -6.2); lampLight.target.position.set(-1.0, 3.1, -5.6); scene.add(lampLight, lampLight.target);
  lampLight.castShadow = true; lampLight.shadow.mapSize.set(1024, 1024); lampLight.shadow.bias = -0.001;
  const lampHalo = halo(scene, [-3.0, 5.5, -6.25], 2.6, "#ffd8a0", 0.6);
  // the PC tower beside the desk: glass side, three lit fans
  const pc = new THREE.Group(); pc.position.set(7.4, 0, -6.6); scene.add(pc);
  box(pc, [1.9, 4.2, 3.6], [0, 2.1, 0], M("#121318", { roughness: 0.4 }));
  box(pc, [0.04, 3.8, 3.2], [-0.97, 2.15, 0], new THREE.MeshStandardMaterial({ color: "#88a0c0", transparent: true, opacity: 0.25, roughness: 0.05 }), { cast: false });
  const fanM = glow("#ff4aa8", 2.2);
  for (let k = 0; k < 3; k++) { put(pc, new THREE.TorusGeometry(0.42, 0.06, 8, 24), fanM, 0, 3.3 - k * 1.05, 1.82, 0, 0, 0, false); put(pc, new THREE.CircleGeometry(0.36, 16), M("#1a1a22"), 0, 3.3 - k * 1.05, 1.81, 0, 0, 0, false); }
  box(pc, [0.04, 0.5, 1.8], [-0.95, 2.6, -0.2], glow("#38d8ff", 1.2), { cast: false });
  const pcLight = new THREE.PointLight("#ff4aa8", 5, 7, 1.6); pcLight.position.set(6.2, 2.4, -4.6); scene.add(pcLight);
  // shelf above the desk: a gold star trophy, figures, books; posters either side
  box(scene, [7, 0.2, 1.1], [0, 8.4, -7.45], M("#5a3e2a"));
  const tg = new THREE.Group(); tg.position.set(-2.4, 8.5, -7.4); scene.add(tg);
  put(tg, new THREE.BoxGeometry(0.7, 0.3, 0.5), M("#3a2a1e"), 0, 0.15, 0); put(tg, new THREE.CylinderGeometry(0.08, 0.12, 0.5, 8), goldMat(0.3), 0, 0.55, 0); put(tg, starGeometry(0.42, 0.18, 0.12, 0.04), goldMat(0.4), 0, 1.05, 0.05);
  for (let k = 0; k < 7; k++) box(scene, [0.22, 0.9 + r() * 0.3, 0.8], [1.2 + k * 0.26, 8.95, -7.45], M(["#c83a3a", "#3a6ac8", "#e8c83a", "#3aa86a", "#8a4ac8", "#e87a3a", "#2a2a2e"][k]), { cast: false });
  for (const [x, c] of [[-0.8, "#e8b48e"], [3.4, "#8a5a3e"]] as const) { box(scene, [0.4, 0.5, 0.3], [x, 8.75, -7.4], M("#3a5aa8")); put(scene, new THREE.CylinderGeometry(0.24, 0.24, 0.45, 12), M(c), x, 9.25, -7.4); }
  const p1 = poster("game", (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1a2a6a"); gr.addColorStop(1, "#6a2a8a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffd34a"; g.font = FONT(220); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("\u2605", w / 2, h * 0.4);
    g.font = FONT(50); g.fillStyle = "#ffffff"; g.fillText("STAR IN", w / 2, h * 0.74); g.fillText("THIS WORLD", w / 2, h * 0.86);
  });
  box(scene, [2.6, 3.4, 0.05], [-6.6, 6.6, -7.95], new THREE.MeshStandardMaterial({ map: p1, roughness: 0.6 }), { cast: false });
  const p2 = poster("lvl", (g, w, h) => { g.fillStyle = "#101418"; g.fillRect(0, 0, w, h); g.strokeStyle = "#38d8ff"; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40); g.fillStyle = "#38d8ff"; g.font = FONT(80); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LEVEL", w / 2, h * 0.38); g.fillText("UP", w / 2, h * 0.56); g.fillStyle = "#ff4aa8"; g.font = FONT(40); g.fillText("\u25b2 \u25cf \u25a0 \u2716", w / 2, h * 0.78); });
  box(scene, [2.2, 2.9, 0.05], [7.2, 6.8, -7.95], new THREE.MeshStandardMaterial({ map: p2, roughness: 0.6 }), { cast: false });
  // ---- the bed under the window, the nightstand with the clock
  const bedM = M("#3a3e4e");
  box(scene, [5.6, 1.0, 8.2], [-7.2, 0.5, 2.5], bedM); box(scene, [5.7, 3.2, 0.4], [-7.2, 1.6, -1.7], bedM);
  put(scene, rb(5.3, 0.9, 7.8, 0.2, 3), M("#eef0f4"), -7.2, 1.45, 2.6);
  const quilt = tex("quilt", 256, 256, (g, w) => { g.fillStyle = "#24305a"; g.fillRect(0, 0, w, w); g.fillStyle = "#ffd34a"; g.font = FONT(28); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 3 === 0) g.fillText("\u2605", x * 32 + 4, y * 32 + 26); g.strokeStyle = "rgba(255,255,255,0.08)"; for (let k = 0; k < w; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, w); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); } }, [2, 2]);
  put(scene, rb(5.5, 0.5, 5.4, 0.18, 3), new THREE.MeshStandardMaterial({ map: quilt, roughness: 0.95 }), -7.15, 2.0, 3.8, 0.04);
  for (const x of [-8.5, -6.0]) put(scene, rb(2.2, 0.6, 1.4, 0.25, 3), M("#f4f2ee"), x, 2.15, -0.6, -0.2);
  put(scene, new THREE.SphereGeometry(0.5, 12, 10), M("#c8865a"), -5.4, 2.5, 0.6);
  box(scene, [2.0, 2.2, 1.8], [-8.6, 1.1, -3.4], M("#5a3e2a")); box(scene, [1.8, 0.06, 0.06], [-8.6, 1.6, -2.48], M("#c8a878"));
  const clock = sign(scene, ["11:59"], [-8.6, 2.6, -3.1], 1.1, 0.55, { bg: "#0a0a0c", fg: "#ff3030", glow: 1.2, depth: 0.5 }); void clock;
  // the window: night city, blinds half open, curtains, moonlight
  const city = tex("nightCity", 512, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#060a1e"); gr.addColorStop(1, "#1a2050"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const rr = rng(5); for (let k = 0; k < 80; k++) { g.fillStyle = `rgba(255,255,255,${rr() * 0.8})`; g.fillRect(rr() * w, rr() * h * 0.5, 2, 2); }
    g.fillStyle = "#f0f0e0"; g.beginPath(); g.arc(w * 0.78, h * 0.2, 26, 0, Math.PI * 2); g.fill();
    for (let x = 0; x < w;) { const bw = 30 + rr() * 50, bh = h * (0.25 + rr() * 0.4); g.fillStyle = "#0c1028"; g.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 8; y < h - 6; y += 14) for (let wx = x + 6; wx < x + bw - 6; wx += 12) if (rr() < 0.35) { g.fillStyle = rr() < 0.8 ? "#ffd890" : "#8ad0ff"; g.fillRect(wx, y, 6, 8); } x += bw + 4; }
  });
  put(scene, new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: city }), -11.4, 6.3, 2.5, 0, Math.PI / 2, 0, false);
  const frameM = M("#e8e4dc");
  box(scene, [0.35, 0.25, 5.3], [-9.9, 4.0, 2.5], frameM); box(scene, [0.35, 0.25, 5.3], [-9.9, 8.4, 2.5], frameM); box(scene, [0.35, 4.6, 0.25], [-9.9, 6.2, 0], frameM); box(scene, [0.35, 4.6, 0.25], [-9.9, 6.2, 5], frameM); box(scene, [0.3, 4.4, 0.12], [-9.9, 6.2, 2.5], frameM);
  for (let k = 0; k < 9; k++) box(scene, [0.06, 0.08, 4.9], [-9.7, 8.2 - k * 0.24, 2.5], M("#d8d4cc"), { rot: [0.9, 0, 0], cast: false });
  for (const z of [-0.8, 5.8]) for (let k = 0; k < 4; k++) box(scene, [0.3, 5.6, 0.42], [-9.7, 5.9, z + (k - 1.5) * 0.38], M(k % 2 ? "#2a3a70" : "#24325e"), { rot: [0, (k % 2 ? 0.25 : -0.25), 0] });
  box(scene, [0.1, 0.1, 8.2], [-9.7, 8.75, 2.5], metal);
  const moon = new THREE.SpotLight("#8ab0ff", 26, 30, 0.55, 0.7, 1.2); moon.position.set(-13, 9, 2.5); moon.target.position.set(-3, 0, 1.5); scene.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  // ---- the right wall: door ajar onto a dark hall, the wardrobe, a basket
  const doorG = new THREE.Group(); doorG.position.set(9.85, 0, -1.0); doorG.rotation.y = -0.38; scene.add(doorG);
  box(doorG, [0.2, 7.6, 3.6], [0, 3.8, 1.8], M("#e8e4dc"));
  put(doorG, new THREE.SphereGeometry(0.14, 10, 8), M("#c8a050", { metalness: 0.7, roughness: 0.3 }), -0.2, 3.6, 3.2, 0, 0, 0, false);
  put(scene, new THREE.PlaneGeometry(3.6, 7.6), new THREE.MeshBasicMaterial({ color: "#020204" }), 10.32, 3.8, 0.8, 0, -Math.PI / 2, 0, false);
  box(scene, [0.3, 0.3, 4.2], [9.9, 7.75, 0.8], frameM); box(scene, [0.3, 7.6, 0.3], [9.9, 3.8, -1.2], frameM); box(scene, [0.3, 7.6, 0.3], [9.9, 3.8, 2.8], frameM);
  box(scene, [2.0, 8.2, 4.2], [8.9, 4.1, 5.6], M("#4a3a2e"));
  box(scene, [0.06, 7.6, 0.06], [7.88, 4.2, 5.6], M("#2a1e16"), { cast: false });
  for (const z of [5.35, 5.85]) box(scene, [0.1, 0.9, 0.1], [7.85, 4.4, z], M("#c8a878", { metalness: 0.6 }), { cast: false });
  cyl(scene, 0.9, 1.5, [8.2, 0.75, 2.4 + 1.0], "y", M("#c8b89a"), 14);
  for (let k = 0; k < 4; k++) put(scene, new THREE.SphereGeometry(0.4, 8, 6), M(["#3a6ac8", "#e8e4dc", "#c83a3a", "#2a2a30"][k]), 8.2 + (r() - 0.5) * 0.8, 1.5 + r() * 0.3, 3.4 + (r() - 0.5) * 0.8);
  // ---- the front wall: a bookshelf and a bean bag
  box(scene, [5, 7, 1.4], [-4.5, 3.5, 7.2], M("#5a3e2a"));
  for (let s = 0; s < 4; s++) { box(scene, [4.8, 0.12, 1.3], [-4.5, 0.8 + s * 1.7, 7.15], M("#4a3222")); for (let k = 0; k < 12; k++) if (r() < 0.8) box(scene, [0.3, 1.1 + r() * 0.35, 1.0], [-6.6 + k * 0.36, 1.45 + s * 1.7, 7.1], M(["#c83a3a", "#3a6ac8", "#e8c83a", "#3aa86a", "#8a4ac8", "#e87a3a", "#e8e4dc"][(k + s) % 7]), { cast: false }); }
  put(scene, new THREE.SphereGeometry(1.8, 16, 12), M("#d84a6a", { roughness: 0.8 }), 5.0, 1.1, 6.0).scale.set(1, 0.62, 1);
  // ---- the rug and the mess on the floor
  const rug = tex("rug", 256, 256, (g, w) => { const c = w / 2; for (let k = 6; k > 0; k--) { g.fillStyle = ["#2a3a7a", "#38d8ff", "#2a3a7a", "#9a4aff", "#1e2a5a", "#ffd34a"][k - 1]; g.beginPath(); g.arc(c, c, (k / 6) * c, 0, Math.PI * 2); g.fill(); } });
  put(scene, new THREE.CylinderGeometry(4.6, 4.6, 0.05, 40), [M("#2a3a7a"), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 }), M("#2a3a7a")], 0, 0.025, -1.0, 0, 0, 0, false);
  put(scene, rb(0.9, 0.22, 0.6, 0.08), M("#2a2a30"), -2.4, 0.16, 1.6, 0, 0.6, 0);
  box(scene, [1.2, 0.18, 0.9], [3.2, 0.09, 2.2], M("#e8402e"), { rot: [0, -0.4, 0] });
  box(scene, [0.5, 0.12, 0.8], [-1.0, 0.06, 4.0], M("#f2f2f2"), { rot: [0, 0.9, 0] });

  // ---- the gaming chair (moves by itself at the end)
  const chair = new THREE.Group(); chair.position.set(p.chair.pos[0], 0, p.chair.pos[1]); scene.add(chair);
  const swivel = new THREE.Group(); chair.add(swivel);
  const black = M("#1a1a20", { roughness: 0.6 }), red = M("#c8202e", { roughness: 0.55 });
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const leg = put(chair, new THREE.BoxGeometry(0.22, 0.16, 1.4), black, Math.sin(a) * 0.65, 0.35, Math.cos(a) * 0.65, 0, a, 0); void leg; put(chair, new THREE.SphereGeometry(0.16, 8, 6), black, Math.sin(a) * 1.3, 0.16, Math.cos(a) * 1.3); }
  put(chair, new THREE.CylinderGeometry(0.16, 0.2, 1.4, 10), M("#8a8e98", { metalness: 0.7, roughness: 0.3 }), 0, 1.05, 0);
  put(swivel, rb(2.5, 0.5, 2.5, 0.2, 3), black, 0, 2.0, 0);
  put(swivel, rb(1.6, 0.12, 2.0, 0.05), red, 0, 2.26, 0, 0, 0, 0, false);
  const back = new THREE.Group(); back.position.set(0, 2.2, -1.1); back.rotation.x = -0.12; swivel.add(back);
  put(back, rb(2.4, 4.0, 0.5, 0.2, 3), black, 0, 2.0, 0);
  put(back, rb(1.3, 3.0, 0.12, 0.05), red, 0, 1.9, 0.26, 0, 0, 0, false);
  put(back, rb(1.4, 0.6, 0.4, 0.18, 3), red, 0, 3.6, 0.35);
  for (const sx of [-1, 1]) { put(swivel, new THREE.BoxGeometry(0.2, 0.9, 0.2), black, sx * 1.15, 2.5, 0.1); put(swivel, rb(0.4, 0.14, 1.4, 0.05), black, sx * 1.15, 2.98, 0.2); put(back, rb(0.3, 3.2, 0.2, 0.08), red, sx * 1.05, 2.0, 0.28, 0, 0, 0, false); }

  // ---- the live pictures on the main monitor
  const rtGame = new THREE.WebGLRenderTarget(960, 540, { samples: 4 }), rtRoom = new THREE.WebGLRenderTarget(960, 540, { samples: 4 });
  const gameScene = new THREE.Scene(); gameScene.background = new THREE.Color("#8ec8f4"); gameScene.fog = new THREE.FogExp2("#bfe0f8", 0.004);
  gameScene.add(new THREE.HemisphereLight("#eaf4ff", "#8a9a7a", 1.6));
  const sun = new THREE.DirectionalLight("#fff4e0", 2.2); sun.position.set(30, 60, 40); gameScene.add(sun);
  const gameFx = buildStarArena(gameScene, { ...STAR_ARENA_DEFAULTS, islands: false });
  const gameActors: Avatar[] = [];
  (p.game?.cast ?? []).forEach((def, i) => { const a = new Avatar(def, "aHappy"); const [x, z, yaw] = p.game!.pos[i]; a.root.position.set(x, 0, z); a.root.rotation.y = (yaw * Math.PI) / 180; gameScene.add(a.root); gameActors.push(a); });
  const gameCam = new THREE.PerspectiveCamera(50, 16 / 9, 0.3, 2000);
  const roomCam = new THREE.PerspectiveCamera(p.roomCam.fov ?? 48, 16 / 9, 0.1, 200);
  roomCam.position.set(...p.roomCam.pos); roomCam.lookAt(new THREE.Vector3(...p.roomCam.target));
  const hctx = hudC.getContext("2d")!;
  let mode = 0;
  scene.userData.preRender = [(renderer: THREE.WebGLRenderer, f: number) => {
    const prev = renderer.getRenderTarget(), tm = renderer.toneMapping;
    if (mode === 0) {
      const a = 0.6 + f * 0.004; gameCam.position.set(Math.sin(a) * 16, 6.5, 2 + Math.cos(a) * 16); gameCam.lookAt(0, 3, 2);
      gameFx.forEach((v) => v.update(f, gameCam)); gameActors.forEach((g, i) => { g.root.position.y = Math.abs(Math.sin(f * 0.12 + i)) * 0.4; });
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setRenderTarget(rtGame); renderer.render(gameScene, gameCam);
    } else if (mode === 1) {
      screenMesh.visible = hudMesh.visible = false;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setRenderTarget(rtRoom); renderer.render(scene, roomCam);
      screenMesh.visible = hudMesh.visible = true;
    }
    renderer.setRenderTarget(prev); renderer.toneMapping = tm;
  }];
  fx.push({ object: new THREE.Group(), update: (f) => {
    mode = Math.max(0, Math.min(2, Math.floor(val(p.screen, f, 0) + 1e-6)));
    const gl = val(p.glitch, f, 0), sg = val(p.screenGlow, f, 1);
    screenMat.map = mode === 0 ? rtGame.texture : mode === 1 ? rtRoom.texture : null;
    screenMat.color.set(mode === 2 ? "#2a0004" : mode === 1 ? "#c8d0e0" : "#ffffff").multiplyScalar((mode === 1 ? 2.4 : mode === 0 ? 0.72 : 1) * sg * (1 - gl * 0.3 * hash01(Math.floor(f), 9)));
    screenMat.needsUpdate = true;
    const t = p.timer === undefined ? null : Math.max(0, val(p.timer, f, 10));
    hud(hctx, hudC.width, hudC.height, f, mode, t, val(p.burn, f, 0), gl, (val(p.tilt, f, 0) * Math.PI) / 180);
    hudT.needsUpdate = true;
    const sc = mode === 2 ? "#ff1a20" : mode === 1 ? "#a8b8d8" : "#7ac0ff";
    screenLight.color.set(sc); screenLight.intensity = 10 * sg * (mode === 2 ? 1.2 : 1);
    (wallGlow.material as THREE.MeshBasicMaterial).color.set(sc); (wallGlow.material as THREE.MeshBasicMaterial).opacity = 0.5 * sg;
    // the desk lamp: steady, then a flicker, then out
    let lv = val(p.lamp, f, 1);
    if (p.lampFlicker) { if (f >= p.lampFlicker[1]) lv = 0; else if (f >= p.lampFlicker[0]) lv *= flickerAt(f, 31); }
    lampLight.intensity = 40 * lv; bulbM.emissiveIntensity = 3 * lv + 0.02; (lampHalo.material as THREE.SpriteMaterial).opacity = lv; bulb.visible = true;
    const led = val(p.led, f, 1), lr = Math.max(0, Math.min(1, val(p.ledRed, f, 0)));
    ledM.emissive.set("#9a4aff").lerp(new THREE.Color("#ff1020"), lr); ledM.color.copy(ledM.emissive); ledM.emissiveIntensity = 2.4 * led;
    ledLights.forEach((l) => { l.color.copy(ledM.emissive); l.intensity = 7 * led; });
    pcLight.intensity = 5 * led;
    swivel.rotation.y = ((val(p.chair.yaw, f, 180) - 180) * Math.PI) / 180;
    swivel.rotation.z = (val(p.chair.rock, f, 0) * Math.PI) / 180;
    chair.rotation.y = Math.PI; // the chair's front faces the desk (-Z) at yaw 180
  } });
  return fx;
};

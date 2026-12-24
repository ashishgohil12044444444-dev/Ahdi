// "Everybody Falls in This World!": a sunny town where everyone stares at a phone. Floors at y = 0, units are studs
// (a person is 5.2 tall). Daylight sets with plain, matte materials: no neon, the only glow is a shop window or a screen.
//
// phoneStreet: the road runs along X (asphalt z 4..20, top y -0.4). North sidewalk z -6..3.6 (top y = 0), shops face +Z at
//   z = -6; south sidewalk z 20.4..30, shops face -Z at z = 30.
//   THE PIT: an open utility pit in the north sidewalk, x 0..4, z -1.2..2.2, murky water at y -3.4 (a walker on z 0.5 drops in at x 2).
//   Knocked-over barrier at (-1.4, 2.6), a cone at (5.0, 2.7), the WORK ZONE tripod at (-2.4, -3.2), the steel lid leaning at (2, -5.5).
//   THE LAMPPOST: pole at (18, 2.9) (a runner on z 2.9 coming from +X hits it). Other lamps at x -36, -18, 36 (z 2.9).
//   Juice-bar tables at (-35, -2.4), (-29, -2.6); trees at (-14, 1.2), (-32, 1.2), (42, 1.2), (58, 1.2); hydrant (-10, 3.0);
//   bench (26, 0.4), bike (33, -4.4); parked cars north kerb z 5.8 at x -30, 36, 52, south kerb z 18.2 at x -22, 4, 26.
// diningRoom: room x -14..14, z -11..11, ceiling 10.5. Table at the origin (top x -4.5..4.5, z -2.6..2.6, y 2.95). Chairs (seat top
//   y 1.55): south side z 4.1 at x -2.4 and 2.4 (facing -Z), north side z -4.1 (facing +Z), ends x ±6.4 (facing in).
//   The south-east chair (2.4, 4.1) tips back on `tip` (degrees, keyed) about its back feet (z 5.2). Window on the back wall
//   (z -11, x -4..4), sideboard on the left wall (x -14), kitchen door on the right wall (x 14, z 3..7).
// bathroom: room x -9..9, z -8..8, ceiling 10. Shower in the back-left: tray x -9..-2, z -8..-2.5 (top y 0.25); frosted glass
//   along z -2.5 (x -9..-5.6) and along x -2 (z -8..-4.4); the way in is x -5.6..-2. Shower head at (-5, 8.4, -7.2).
//   Bath mat (-3.8, -0.6). Vanity and mirror on the back wall x 2..7; towel rail on the right wall (x 9, z 0..4).
// parkObby: grass. A foam pit x -14..14, z -4.5..4.5 (cubes up to y 1). Obby platforms over it: START x -20..-13 (top y 4),
//   P2 x -10..-6 (4.6), BRIDGE x -3..7, z -1.6..1.6 (top 5.0), P4 x 10..14 (4.6), FINISH x 17..24 (4). The bridge is where two
//   players walk into each other. Path along z 9..13; benches at (-12, 14) and (12, 14); playground at (-30, -22); trees round the edge.
// townSquare: paved square, fountain at the origin (basin r 6, rim top y 1.3). Benches facing it at radius 14, trees in planters at
//   radius 21, lamps at radius 17. Shops: north row faces +Z at z -42 (x -50..50) with the clock tower at x -6..6; west row faces
//   +X at x -42; east row faces -X at x 42. Kiosk (-17, -12), ice cream cart (15, 9), notice board (-24, 6).
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, canvasTex, cyl, grime, keyed, M, sign } from "./trainKit";
import { tree, wallClock } from "./school";
import {
  asphaltTex, bench, bike, bins, cafeTable, car, hydrant, lampPost, mailbox, MT, plane, sandwichBoard, shopHouse, slabTex, tex, treePit,
  type Shop,
} from "./heartbeatSets";

type Key = { f: number; v: number; ease?: string };
export const val = (v: number | Key[] | undefined, f: number, def: number) => (v === undefined ? def : typeof v === "number" ? v : keyed(v, f, def));
const d2r = Math.PI / 180;
export const ico = (parent: THREE.Object3D, r: number, pos: [number, number, number], mat: THREE.Material, detail = 1) => {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat); m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
};
export const disc = (parent: THREE.Object3D, r: number, h: number, pos: [number, number, number], mat: THREE.Material, seg = 24, rTop = r) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, h, seg), mat); m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
};
export const group = (parent: THREE.Object3D, pos: [number, number, number], yaw = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = yaw; parent.add(g); return g; };

// ---------------------------------------------------------------- textures
export const woodPlanks = (base: string, seed = 1) => tex("planks" + base + seed, 512, 512, (g, w, h) => {
  const r = rng(seed), c = new THREE.Color(base);
  for (let y = 0; y < h; y += 32) {
    let x = -Math.floor(r() * 200);
    while (x < w) {
      const len = 160 + r() * 200, k = new THREE.Color().copy(c).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.06, (r() - 0.5) * 0.08);
      g.fillStyle = k.getStyle(); g.fillRect(x, y, len, 32);
      g.strokeStyle = "rgba(60,36,18,0.18)"; g.lineWidth = 1; for (let q = 0; q < 5; q++) { g.beginPath(); g.moveTo(x, y + 4 + q * 6 + r() * 3); g.bezierCurveTo(x + len * 0.3, y + r() * 32, x + len * 0.6, y + r() * 32, x + len, y + 4 + q * 6); g.stroke(); }
      g.fillStyle = "rgba(40,24,12,0.45)"; g.fillRect(x, y, 2, 32); x += len;
    }
    g.fillStyle = "rgba(40,24,12,0.4)"; g.fillRect(0, y, w, 2);
  }
});
export const tiles = (a: string, b: string, n: number, grout: string, key: string) => tex("tiles" + key, 512, 512, (g, w, h) => {
  const s = w / n, r = rng(7);
  g.fillStyle = grout; g.fillRect(0, 0, w, h);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4); g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`; g.fillRect(x * s + 4, y * s + 4, s * 0.4, s * 0.15); }
});
const subway = (color: string, key: string) => tex("subway" + key, 512, 512, (g, w, h) => {
  g.fillStyle = "#d8dcdc"; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = row % 2 ? -32 : 0; x < w; x += 64) {
    const k = new THREE.Color(color).offsetHSL(0, 0, (r() - 0.5) * 0.04); g.fillStyle = k.getStyle(); g.fillRect(x + 2, y + 2, 60, 28);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 4, y + 4, 56, 5);
  }
});
export const wallpaper = (base: string, ink: string, key: string) => tex("wp" + key, 512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.fillStyle = ink; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 3, h);
  for (let y = 0; y < h; y += 96) for (let x = 0; x < w; x += 64) {
    const ox = x + 32, oy = y + ((x / 64) % 2 ? 48 : 0) + 30;
    g.beginPath(); g.ellipse(ox - 7, oy, 6, 13, -0.5, 0, 7); g.ellipse(ox + 7, oy, 6, 13, 0.5, 0, 7); g.fill();
    g.fillRect(ox - 1, oy, 2, 18);
  }
  grime(g, w, h, 3, 0.15, false);
});
export const rugTex = () => tex("rug", 1024, 768, (g, w, h) => {
  g.fillStyle = "#8a2e2a"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#e8d2a0"; g.lineWidth = 18; g.strokeRect(30, 30, w - 60, h - 60);
  g.strokeStyle = "#1e3a5a"; g.lineWidth = 30; g.strokeRect(70, 70, w - 140, h - 140);
  g.fillStyle = "#e8d2a0"; for (let x = 120; x < w - 100; x += 60) for (const y of [120, h - 120]) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); }
  g.fillStyle = "#1e3a5a"; g.beginPath(); g.ellipse(w / 2, h / 2, 230, 160, 0, 0, 7); g.fill();
  g.fillStyle = "#c89a4a"; g.beginPath(); g.ellipse(w / 2, h / 2, 170, 110, 0, 0, 7); g.fill();
  g.fillStyle = "#8a2e2a"; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 100, h / 2 + Math.sin(a) * 62, 24, 12, a, 0, 7); g.fill(); }
  grime(g, w, h, 5, 0.25, false);
});
const outsideView = () => tex("diningOut", 1024, 768, (g, w, h) => { // a back garden and the houses beyond, on a sunny day
  const sky = g.createLinearGradient(0, 0, 0, h * 0.6); sky.addColorStop(0, "#6aa8e8"); sky.addColorStop(1, "#cfe4f6"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[200, 110, 60], [640, 80, 80], [880, 160, 50]]) { g.beginPath(); g.arc(x, y, s, 0, 7); g.arc(x + s, y + 10, s * 0.8, 0, 7); g.arc(x - s, y + 14, s * 0.7, 0, 7); g.fill(); }
  const r = rng(4); for (let x = -20; x < w; x += 150 + r() * 60) { const hh = 160 + r() * 90; g.fillStyle = ["#d8a07a", "#e8d2b0", "#b8c8d8", "#e0b8a0"][Math.floor(r() * 4)]; g.fillRect(x, h * 0.62 - hh, 130, hh); g.fillStyle = "#8a4a3a"; g.beginPath(); g.moveTo(x - 10, h * 0.62 - hh); g.lineTo(x + 65, h * 0.62 - hh - 60); g.lineTo(x + 140, h * 0.62 - hh); g.fill(); g.fillStyle = "#4a6a8a"; for (let q = 0; q < 2; q++) g.fillRect(x + 20 + q * 60, h * 0.62 - hh + 40, 34, 40); }
  g.fillStyle = "#6a9a4a"; g.fillRect(0, h * 0.6, w, h * 0.4);
  g.fillStyle = "#8a6a4a"; for (let x = 0; x < w; x += 40) { g.fillRect(x, h * 0.52, 26, h * 0.12); } g.fillRect(0, h * 0.55, w, 10);
  for (let k = 0; k < 6; k++) { const x = r() * w, y = h * 0.5 + r() * 40, s = 60 + r() * 50; g.fillStyle = ["#3f7a34", "#4a8a3a", "#2f6a2c"][k % 3]; g.beginPath(); g.arc(x, y, s, 0, 7); g.arc(x + s * 0.6, y + 10, s * 0.7, 0, 7); g.fill(); }
  g.fillStyle = "#e85a6a"; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(r() * w, h * 0.72 + r() * h * 0.2, 5, 0, 7); g.fill(); }
});
const paintingTex = () => tex("painting", 768, 512, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#f2c890"); sky.addColorStop(0.5, "#e89a6a"); sky.addColorStop(1, "#6a7a9a"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "#f8e8b0"; g.beginPath(); g.arc(w * 0.68, h * 0.45, 60, 0, 7); g.fill();
  g.fillStyle = "#5a6a8a"; g.beginPath(); g.moveTo(0, h * 0.7); g.lineTo(w * 0.25, h * 0.35); g.lineTo(w * 0.45, h * 0.62); g.lineTo(w * 0.65, h * 0.4); g.lineTo(w, h * 0.72); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = "#3a4a6a"; g.fillRect(0, h * 0.78, w, h * 0.22);
  g.strokeStyle = "rgba(255,240,200,0.5)"; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(w * 0.55, h * 0.82 + k * 12); g.lineTo(w * 0.8, h * 0.82 + k * 12); g.stroke(); }
});
const kitchenPeek = () => tex("kitchenPeek", 512, 768, (g, w, h) => {
  g.fillStyle = "#f2ecd8"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#e8e4dc"; for (let y = h * 0.35; y < h * 0.55; y += 24) for (let x = 0; x < w; x += 36) g.fillRect(x + 2, y + 2, 32, 20);
  g.fillStyle = "#5a7a8a"; g.fillRect(0, h * 0.55, w, h * 0.45); g.fillStyle = "#3a5a6a"; for (let x = 10; x < w; x += 120) g.fillRect(x, h * 0.6, 104, h * 0.36);
  g.fillStyle = "#c8ccd0"; g.fillRect(0, h * 0.54, w, 14);
  g.fillStyle = "#5a7a8a"; g.fillRect(20, 30, w - 40, h * 0.24); g.fillStyle = "#3a5a6a"; for (let x = 30; x < w - 40; x += 116) g.fillRect(x, 40, 100, h * 0.22);
  g.fillStyle = "#d8dce0"; g.fillRect(w * 0.62, h * 0.2, w * 0.36, h * 0.8); g.fillStyle = "#b8bcc0"; g.fillRect(w * 0.62, h * 0.48, w * 0.36, 4); g.fillRect(w * 0.66, h * 0.3, 8, 60);
  g.fillStyle = "#c83a3a"; g.beginPath(); g.ellipse(w * 0.3, h * 0.53, 40, 14, 0, 0, 7); g.fill();
  grime(g, w, h, 9, 0.3, false);
});

// ---------------------------------------------------------------- shared street things
/** a striped A-frame barrier; `fallen` lays it on its side */
const barrier = (parent: THREE.Object3D, x: number, z: number, yaw: number, fallen = false) => {
  const g = group(parent, [x, 0, z], yaw);
  const stripe = MT(tex("barrier", 256, 64, (c, w, h) => { for (let k = -2; k < 12; k++) { c.fillStyle = k % 2 ? "#f2f2ee" : "#e8541e"; c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 32 + 32, 0); c.lineTo(k * 32 + 32 - h, h); c.lineTo(k * 32 - h, h); c.fill(); } }), { roughness: 0.6 });
  const legs = M("#2a2c30", { roughness: 0.6 });
  const inner = group(g, [0, 0, 0]); if (fallen) { inner.rotation.z = Math.PI / 2 - 0.08; inner.position.y = 0.55; }
  box(inner, [4.2, 0.9, 0.12], [0, 2.4, 0], stripe); box(inner, [4.2, 0.6, 0.12], [0, 1.2, 0], stripe);
  for (const sx of [-1.8, 1.8]) for (const sz of [-1, 1]) { const l = box(inner, [0.16, 3.2, 0.16], [sx, 1.5, sz * 0.4], legs); l.rotation.x = sz * 0.28; }
};
const cone = (parent: THREE.Object3D, x: number, z: number, tipped = 0) => {
  const g = group(parent, [x, 0, z]); g.rotation.z = tipped;
  const o = M("#ee5a1e", { roughness: 0.5 }), w = M("#f2f2ee", { roughness: 0.5 });
  box(g, [1.3, 0.16, 1.3], [0, 0.08, 0], M("#1e1e20"));
  disc(g, 0.55, 2.2, [0, 1.2, 0], o, 16, 0.1); disc(g, 0.39, 0.32, [0, 1.25, 0], w, 16, 0.31);
};
/** far city blocks on both sides of the road (no landmark) */
const farBlocks = (parent: THREE.Object3D, seed: number, zNear: number, zFar: number) => {
  const r = rng(seed), facade = tex("farFacade", 256, 512, (g, w, h) => { g.fillStyle = "#a8a49c"; g.fillRect(0, 0, w, h); const rr = rng(9); for (let y = 8; y < h; y += 20) for (let x = 8; x < w; x += 18) { g.fillStyle = rr() < 0.5 ? "#5a6a7e" : "#6e7e92"; g.fillRect(x, y, 10, 12); } });
  const tints = ["#d8d2c8", "#c8b8a8", "#b8c0c8", "#e0d0b8", "#c0a898"];
  for (const side of [-1, 1]) for (let k = 0; k < 30; k++) {
    const w = 14 + r() * 24, h = 26 + r() * 50, d = 14 + r() * 18, x = -260 + r() * 520, z = side < 0 ? zNear - r() * 140 : zFar + r() * 140;
    const fm = MT(facade, { color: tints[k % 5] }), roof = M("#5a5e66");
    box(parent, [w, h, d], [x, h / 2, z], [fm, fm, roof, roof, fm, fm], { cast: false, uv: 14 });
  }
};
const powerLines = (parent: THREE.Object3D, x0: number, x1: number, zA: number, zB: number) => {
  const pole = M("#5a4a3a", { roughness: 0.9 });
  for (const x of [x0, x1]) { cyl(parent, 0.25, 20, [x, 10, zA], "y", pole, 8); cyl(parent, 0.25, 20, [x, 10, zB], "y", pole, 8); box(parent, [0.2, 0.2, 3], [x, 19, zA], pole); box(parent, [0.2, 0.2, 3], [x, 19, zB], pole); }
  for (const dy of [0, 0.8]) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, 19.2 - dy, zA), new THREE.Vector3((x0 + x1) / 2, 17.4 - dy, (zA + zB) / 2), new THREE.Vector3(x1, 19.2 - dy, zB)]); parent.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.04, 4), M("#1a1a1a"))); }
  const flagC = ["#c8302a", "#f2c230", "#2a8ad8", "#3aa86a", "#e87ab8"];
  for (let k = 0; k <= 30; k++) { const u = k / 30, x = x0 + 2 + u * (x1 - x0 - 4), y = 15.6 - Math.sin(u * Math.PI) * 1.6; const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 3), M(flagC[k % 5])); f.position.set(x, y - 0.45, (zA + zB) / 2 + (u - 0.5) * 1.5); f.rotation.x = Math.PI; parent.add(f); }
};
export const planter = (parent: THREE.Object3D, x: number, z: number, flowers: string[], seed: number) => {
  const r = rng(seed);
  box(parent, [3.6, 1.4, 1.6], [x, 0.7, z], M("#8a6a4a", { roughness: 0.9 })); box(parent, [3.8, 0.2, 1.8], [x, 1.45, z], M("#6a4a32"));
  box(parent, [3.4, 0.1, 1.4], [x, 1.4, z], M("#4a3424", { roughness: 1 }), { cast: false });
  for (let k = 0; k < 9; k++) { ico(parent, 0.4, [x - 1.4 + r() * 2.8, 1.8 + r() * 0.3, z - 0.5 + r()], M("#3f8a3a"), 0); ico(parent, 0.2, [x - 1.4 + r() * 2.8, 2.2 + r() * 0.3, z - 0.5 + r()], M(flowers[k % flowers.length]), 0); }
};

// ---------------------------------------------------------------- phoneStreet
const ST_NORTH: [number, number, Shop][] = [
  [-56, -40, { kind: "electronics", name: "GADGET HUB", color: "#2a3a5a", awn: ["#2a4a8a", "#e8eef4"], wall: { brick: "#7a4a3a" }, floors: 3, tank: true }],
  [-40, -24, { kind: "cafe", name: "FRESH JUICE BAR", sub: "SMOOTHIES  •  SHAKES", color: "#e8742a", awn: ["#f29a2a", "#fff4e0"], wall: { stucco: "#f4dcb0" }, floors: 3, fire: true }],
  [-24, -8, { kind: "books", name: "PAGE ONE BOOKS", color: "#5a2a3a", awn: ["#7a2a3a", "#f2e8d8"], wall: { brick: "#9a5a44" }, floors: 4, fire: true }],
  [-8, 8, { kind: "electronics", name: "PHONE ZONE", sub: "CASES  •  CHARGERS  •  REPAIRS", color: "#1e6ab8", awn: ["#2a7ad8", "#ffffff"], wall: { stucco: "#d8e4ee" }, floors: 3, tank: true }],
  [8, 22, { kind: "bakery", name: "GOLDEN CRUST", sub: "BAKERY", color: "#b8742a", awn: ["#d8842a", "#fff4e0"], wall: { brick: "#b8644a" }, floors: 3 }],
  [22, 38, { kind: "flowers", name: "BLOOM & CO", sub: "FLOWERS", color: "#3a8a4a", awn: ["#3a9a4a", "#f8f4e8"], wall: { brick: "#8a5a48" }, floors: 4, fire: true }],
  [38, 54, { kind: "pharmacy", name: "CARE PHARMACY", color: "#2ab86a", awn: ["#2a9a5a", "#ffffff"], wall: { stucco: "#e8e4d8" }, floors: 3, tank: true }],
  [54, 70, { kind: "toys", name: "TOY TOWN", color: "#e8a02a", awn: ["#f2c230", "#e84a4a"], wall: { brick: "#a85a40" }, floors: 3 }],
];
const ST_SOUTH: [number, number, Shop][] = [
  [-58, -42, { kind: "shoes", name: "STEP RIGHT SHOES", color: "#3a3a8a", awn: ["#4a4aa8", "#ffffff"], wall: { brick: "#8a4a40" }, floors: 3, fire: true }],
  [-42, -26, { kind: "icecream", name: "SCOOP STOP", sub: "ICE CREAM", color: "#e87ab8", awn: ["#ff8ac8", "#ffffff"], wall: { stucco: "#f8e0e8" }, floors: 3, tank: true }],
  [-26, -12, { kind: "laundry", name: "SUDS LAUNDRY", color: "#2a8ac8", awn: ["#3ab8e8", "#ffffff"], wall: { stucco: "#c8dce8" }, floors: 4 }],
  [-12, 6, { kind: "pizza", name: "SLICE CORNER", color: "#c8302a", awn: ["#2a8a3a", "#c8302a"], wall: { brick: "#a85a40" }, floors: 3, fire: true }],
  [6, 22, { kind: "barber", name: "FRESH CUTS", sub: "BARBER", color: "#1e3a6a", awn: ["#2a5aa8", "#f4f4f4"], wall: { brick: "#9a4a36" }, floors: 3 }],
  [22, 38, { kind: "gym", name: "PUMP GYM", color: "#2a2a2e", awn: ["#2a2a2e", "#e84a2a"], wall: { brick: "#5a4a48" }, floors: 4, tank: true }],
  [38, 54, { kind: "deli", name: "CORNER MART", sub: "OPEN 7 TO 11", color: "#2a6a3a", awn: ["#2a7a3a", "#f2f2e8"], wall: { stucco: "#e8dcc0" }, floors: 3, fire: true }],
  [54, 70, { kind: "comics", name: "COMIC CAVE", color: "#2a2a44", awn: ["#7a3ac8", "#f2c230"], wall: { brick: "#6a4a3a" }, floors: 3 }],
];
export type PhoneStreetParams = { seed: number; cars: boolean; far: boolean; pitWater: boolean };
export const PHONE_STREET_DEFAULTS: PhoneStreetParams = { seed: 11, cars: true, far: true, pitWater: true };
export const buildPhoneStreet = (scene: THREE.Scene, p: PhoneStreetParams): Vfx[] => {
  plane(scene, 1200, 1200, [0, -0.45, 0], M("#6a6a64", { roughness: 1 }), 0, -Math.PI / 2);
  const at = asphaltTex(p.seed); at.repeat.set(30, 1);
  plane(scene, 600, 16, [0, -0.4, 12], MT(at, { roughness: 0.92 }), 0, -Math.PI / 2);
  const yellow = M("#f2c230", { roughness: 0.7 }), white = M("#f2f0e8", { roughness: 0.7 });
  for (let x = -300; x < 300; x += 8) { box(scene, [4.4, 0.03, 0.3], [x, -0.38, 11.8], yellow, { cast: false }); box(scene, [4.4, 0.03, 0.3], [x, -0.38, 12.3], yellow, { cast: false }); }
  for (const z of [5.0, 19.0]) box(scene, [600, 0.03, 0.22], [0, -0.38, z], white, { cast: false });
  for (let k = 0; k < 8; k++) box(scene, [1.4, 0.03, 15], [-64 - k * 2.4, -0.38, 12], white, { cast: false });
  for (let x = -60; x < 70; x += 11) box(scene, [1.4, 0.06, 0.6], [x, -0.38, 4.3], M("#2a2a2c", { metalness: 0.5 }), { cast: false });
  // sidewalks: the north one is built round the pit's hole (x 0..4, z -1.2..2.2)
  const sw = MT(slabTex(p.seed)), kerb = M("#9a968e", { roughness: 0.8 });
  box(scene, [300, 0.4, 9.6], [-150, -0.2, -1.2], sw, { cast: false, uv: 4 });
  box(scene, [296, 0.4, 9.6], [152, -0.2, -1.2], sw, { cast: false, uv: 4 });
  box(scene, [4, 0.4, 4.8], [2, -0.2, -3.6], sw, { cast: false, uv: 4 }); box(scene, [4, 0.4, 1.4], [2, -0.2, 2.9], sw, { cast: false, uv: 4 });
  box(scene, [600, 0.42, 0.4], [0, -0.19, 3.8], kerb, { cast: false });
  box(scene, [600, 0.4, 9.6], [0, -0.2, 25.2], sw, { cast: false, uv: 4 }); box(scene, [600, 0.42, 0.4], [0, -0.19, 20.2], kerb, { cast: false });
  // the pit: concrete liner going down into dark water, a steel frame round the lip
  const liner = MT(tex("pitLiner", 256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8a8680"); gr.addColorStop(0.5, "#5a5650"); gr.addColorStop(1, "#2a2826"); g.fillStyle = gr; g.fillRect(0, 0, w, h); grime(g, w, h, 4, 1.2); g.fillStyle = "rgba(40,60,40,0.4)"; g.fillRect(0, h * 0.62, w, h * 0.1); }), { roughness: 0.95 });
  for (const [sx, sz, px, pz] of [[0.3, 3.4, 0.15, 0.5], [0.3, 3.4, 3.85, 0.5], [4, 0.3, 2, -1.05], [4, 0.3, 2, 2.05]] as const) box(scene, [sx, 6, sz], [px, -3, pz], liner, { cast: false });
  box(scene, [4, 0.2, 3.4], [2, -6, 0.5], M("#1e1c1a"), { cast: false });
  if (p.pitWater) { const wtr = plane(scene, 3.4, 2.8, [2, -2.2, 0.5], new THREE.MeshStandardMaterial({ color: "#4f8290", roughness: 0.08, metalness: 0.25 }), 0, -Math.PI / 2); wtr.receiveShadow = false; }
  const steel = M("#5a5e64", { metalness: 0.6, roughness: 0.45 });
  for (const [sx, sz, px, pz] of [[4.3, 0.18, 2, -1.25], [4.3, 0.18, 2, 2.25], [0.18, 3.6, -0.05, 0.5], [0.18, 3.6, 4.05, 0.5]] as const) box(scene, [sx, 0.06, sz], [px, 0.03, pz], steel, { cast: false });
  cyl(scene, 0.06, 4.5, [3.6, -2.0, -0.85], "y", steel, 6); cyl(scene, 0.06, 4.5, [3.6, -2.0, 1.85], "y", steel, 6); // ladder rails down one side
  for (let y = -0.4; y > -4.4; y -= 0.8) box(scene, [0.12, 0.08, 2.8], [3.6, y, 0.5], steel, { cast: false });
  const lid = box(scene, [3.6, 0.15, 3.0], [2, 1.5, -5.6], M("#4a4e54", { metalness: 0.6, roughness: 0.5 })); lid.rotation.x = -1.3;
  for (let k = 0; k < 5; k++) box(scene, [3.2, 0.04, 0.12], [2, 1.1 + k * 0.18, -5.45 + k * 0.03], M("#3a3e44"), { cast: false, rot: [-1.3, 0, 0] });
  barrier(scene, -1.4, 2.6, 0.3, true); barrier(scene, 2, -1.9, 0); cone(scene, 5.0, 2.7); cone(scene, -0.6, -2.0, 0);
  const tri = group(scene, [-2.4, 0, -3.2], 0.4);
  for (const a of [0, 2.1, 4.2]) { const l = box(tri, [0.1, 3.4, 0.1], [Math.sin(a) * 0.5, 1.6, Math.cos(a) * 0.5], M("#2a2c30")); l.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); }
  sign(tri, ["WORK", "ZONE"], [0, 3.6, 0.2], 1.8, 1.8, { bg: "#f2a01e", fg: "#1a1a1a", border: "#1a1a1a", depth: 0.05 });
  // both rows of shops, and more beyond
  ST_NORTH.forEach(([a, b, s], i) => shopHouse(scene, a, b, -6, 1, s, p.seed * 13 + i * 7, false));
  ST_SOUTH.forEach(([a, b, s], i) => shopHouse(scene, a, b, 30, -1, s, p.seed * 17 + i * 11, false));
  if (p.far) {
    const kinds = ["deli", "books", "cafe", "shoes", "toys", "bakery"] as const;
    for (const [side, z] of [[1, -6], [-1, 30]] as const) for (const [x0, dir] of [[70, 1], [-56, -1]] as const) {
      let x = side < 0 && dir < 0 ? -58 : x0;
      for (let k = 0; k < 6; k++) {
        const w = 14 + (k % 3) * 2, a = dir > 0 ? x : x - w, b = dir > 0 ? x + w : x;
        shopHouse(scene, a, b, z, side, { kind: kinds[k % kinds.length], name: ["MARKET", "BOOKS", "CAFE", "SHOES", "GIFTS", "BAKERY"][k % 6], color: ["#2a5a8a", "#8a2a2a", "#2a7a4a", "#5a3a8a"][k % 4], awn: [["#2a5a8a", "#f4f0e8"], ["#c8302a", "#f8f0e0"], ["#2a8a3a", "#f4f0e8"], ["#7a4ab8", "#f4f0e8"]][k % 4] as [string, string], wall: k % 2 ? { brick: ["#9a4a36", "#7a5a48", "#b86a50"][k % 3] } : { stucco: ["#e8dcc0", "#d8c8a8", "#f0e0c8"][k % 3] }, floors: 3 + (k % 2) }, p.seed * 31 + k * 5 + (side > 0 ? 0 : 100) + (dir > 0 ? 0 : 50), false);
        x += dir * w;
      }
    }
    farBlocks(scene, p.seed + 3, -40, 56);
  }
  // a painted billboard on the roofs: the town's own advice that nobody looks up to read
  const bb = group(scene, [-30, 23.6, 28], Math.PI);
  sign(bb, ["LOOK UP!", "THE WORLD IS RIGHT HERE"], [0, 6, 0], 22, 9, { bg: "#2a8ad8", fg: "#ffffff", border: "#f2f2ee", font: 1.5, depth: 0.5 });
  for (const sx of [-7, 7]) box(bb, [0.5, 6, 0.5], [sx, -0.5, 0.6], M("#3a3a3e")); box(bb, [23, 0.3, 1.6], [0, 1.4, 0.6], M("#3a3a3e"));
  // the street's things
  for (const [x, z, sd] of [[-14, 1.2, 3], [-32, 1.2, 7], [42, 1.2, 9], [58, 1.2, 17], [-22, 24.4, 11], [8, 24.4, 13], [30, 24.4, 15], [-48, 24.4, 19]] as const) treePit(scene, x, z, sd);
  for (const x of [-36, -18, 18, 36]) lampPost(scene, x, 2.9, 0);
  for (const x of [-27, -3, 21, 45]) lampPost(scene, x, 21.4, 0);
  cafeTable(scene, -35, -2.4, "#f29a2a"); cafeTable(scene, -29, -2.6, "#f29a2a");
  sandwichBoard(scene, -25.6, -0.8, ["TODAY", "2 FOR 1", "SMOOTHIES"]);
  sandwichBoard(scene, -6.6, -1.0, ["NEW CASES", "IN STOCK", "CHARGERS", "HALF PRICE"]);
  planter(scene, 10, -4.6, ["#ff5a8a", "#ffd040", "#ffffff"], 3); planter(scene, 28, -4.6, ["#ff8a3a", "#c85af0", "#ffffff"], 5);
  hydrant(scene, -10, 3.0); mailbox(scene, -21, 2.6); bench(scene, 26, 0.4); bins(scene, -16.2, -4.9); bike(scene, 33, -4.4);
  for (let k = 0; k < 3; k++) { const c = ["#c8302a", "#2a6ac8", "#f2c230"][k]; box(scene, [1.2, 2.4, 1.0], [-46 + k * 1.4, 1.2, 2.8], M(c, { roughness: 0.5 })); box(scene, [1.0, 0.6, 0.05], [-46 + k * 1.4, 2.0, 3.31], M("#dfe8ee", { roughness: 0.2 })); }
  for (const [x, z, yaw] of [[-62, 3.4, 0], [66, 20.8, Math.PI]] as const) { // traffic lights
    const g = group(scene, [x, 0, z], yaw);
    cyl(g, 0.18, 12, [0, 6, 0], "y", M("#2a2c30", { metalness: 0.4 }), 8); box(g, [0.18, 0.18, 4], [0, 11.6, 2], M("#2a2c30"));
    const hd = group(g, [0, 10.4, 3.6]); box(hd, [1.0, 2.8, 0.9], [0, 0, 0], M("#1e2024"));
    ["#ff3030", "#ffc020", "#30d860"].forEach((c, i) => { const on = i === 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: on ? c : "#222", emissive: on ? c : "#000", emissiveIntensity: 0.9 })); b.position.set(0, 0.9 - i * 0.9, 0.46); hd.add(b); });
  }
  sign(scene, ["MAPLE ST"], [-62, 13, 3.4], 3.6, 0.8, { bg: "#1e6a3a", fg: "#ffffff", depth: 0.05 });
  if (p.cars) {
    car(scene, -30, 5.8, 0, "#c8302a"); car(scene, 36, 5.8, 0, "#2a5aa8"); car(scene, 52, 5.8, 0, "#f2c230", "taxi");
    car(scene, -22, 18.2, Math.PI, "#f2f2ee", "van"); car(scene, 4, 18.2, Math.PI, "#3a8a5a"); car(scene, 26, 18.2, Math.PI, "#6a6e76");
  }
  powerLines(scene, -40, 40, -5, 29);
  return [];
};

// ---------------------------------------------------------------- diningRoom
/** a wooden dining chair with a seat cushion; built facing +Z with its origin under the seat's centre */
export const diningChair = (parent: THREE.Object3D, cushion: string) => {
  const g = new THREE.Group(); parent.add(g);
  const wd = M("#7a4e2e", { roughness: 0.7 }), cu = M(cushion, { roughness: 0.95 });
  for (const sx of [-0.95, 0.95]) for (const sz of [-0.95, 0.95]) box(g, [0.24, 1.45, 0.24], [sx, 0.72, sz], wd);
  box(g, [2.2, 0.18, 2.2], [0, 1.4, 0], wd); box(g, [2.0, 0.22, 2.0], [0, 1.56, 0.05], cu);
  for (const sx of [-0.95, 0.95]) box(g, [0.22, 3.2, 0.22], [sx, 3.0, -0.98], wd);
  box(g, [2.1, 0.5, 0.16], [0, 4.4, -0.98], wd); box(g, [2.0, 0.16, 0.12], [0, 3.3, -0.98], wd);
  for (const sx of [-0.45, 0, 0.45]) box(g, [0.14, 1.0, 0.1], [sx, 3.8, -0.98], wd);
  return g;
};
const plate = (parent: THREE.Object3D, x: number, z: number, food: string, seed: number, y = 2.95) => {
  const r = rng(seed), china = M("#f6f4ee", { roughness: 0.3 });
  disc(parent, 0.78, 0.08, [x, y + 0.05, z], china, 24); disc(parent, 0.56, 0.06, [x, y + 0.1, z], M("#ecebe4", { roughness: 0.3 }), 24);
  if (food === "rice") { const m = ico(parent, 0.34, [x - 0.15, y + 0.18, z], M("#f4f0e2"), 1); m.scale.y = 0.45; const c = ico(parent, 0.3, [x + 0.22, y + 0.16, z + 0.1], M("#d8842a"), 1); c.scale.y = 0.35; }
  else if (food === "pasta") { const m = ico(parent, 0.42, [x, y + 0.18, z], M("#f2d27a"), 1); m.scale.y = 0.4; for (let k = 0; k < 4; k++) ico(parent, 0.08, [x - 0.2 + r() * 0.4, y + 0.3, z - 0.2 + r() * 0.4], M("#c8302a"), 0); }
  else { for (let k = 0; k < 7; k++) ico(parent, 0.13, [x - 0.3 + r() * 0.6, y + 0.2, z - 0.3 + r() * 0.6], M(["#5aa83a", "#3a8a2a", "#e84a3a", "#f2e070"][k % 4]), 0); }
  box(parent, [0.08, 0.04, 0.9], [x + 1.0, y + 0.04, z], M("#c8ccd0", { metalness: 0.8, roughness: 0.3 }), { cast: false }); // fork and knife
  box(parent, [0.1, 0.04, 0.9], [x - 1.0, y + 0.04, z], M("#c8ccd0", { metalness: 0.8, roughness: 0.3 }), { cast: false });
  const gl = disc(parent, 0.22, 0.7, [x + 0.95, y + 0.35, z - 0.9], new THREE.MeshStandardMaterial({ color: "#e8f2f8", transparent: true, opacity: 0.45, roughness: 0.05 }), 14); gl.castShadow = false;
  disc(parent, 0.19, 0.45, [x + 0.95, y + 0.25, z - 0.9], M(["#f29a2a", "#e8f2f8", "#c83a4a"][seed % 3], { roughness: 0.2 }), 14);
};
export type DiningParams = { seed: number; tip: number | Key[]; tipChair: boolean; lamp: boolean };
export const DINING_DEFAULTS: DiningParams = { seed: 4, tip: 0, tipChair: true, lamp: true };
export const buildDiningRoom = (scene: THREE.Scene, p: DiningParams): Vfx[] => {
  const W = 14, D = 11, H = 10.5;
  const fl = woodPlanks("#b07a4a", 2); fl.repeat.set(4, 4);
  plane(scene, 2 * W, 2 * D, [0, 0, 0], MT(fl, { roughness: 0.6 }), 0, -Math.PI / 2);
  plane(scene, 2 * W, 2 * D, [0, H, 0], M("#f4f0e8"), 0, Math.PI / 2);
  const wp = wallpaper("#c8d8c0", "rgba(90,120,80,0.22)", "dining"); wp.repeat.set(3, 1);
  const wall = MT(wp), panel = M("#f2eee4", { roughness: 0.6 }), rail = M("#e8e2d4", { roughness: 0.5 });
  // walls: wallpaper above a white panelled dado with a chair rail, skirting, a cornice
  for (const [w, pos, yaw] of [[2 * W, [0, H / 2, -D], 0], [2 * W, [0, H / 2, D], Math.PI], [2 * D, [-W, H / 2, 0], Math.PI / 2], [2 * D, [W, H / 2, 0], -Math.PI / 2]] as const) {
    plane(scene, w, H, pos as unknown as [number, number, number], wall, yaw);
    const g = group(scene, [pos[0], 0, pos[2]], yaw);
    box(g, [w, 3.3, 0.12], [0, 1.65, 0.06], panel); box(g, [w, 0.25, 0.3], [0, 3.35, 0.12], rail); box(g, [w, 0.5, 0.2], [0, 0.25, 0.12], rail);
    box(g, [w, 0.4, 0.4], [0, H - 0.2, 0.15], rail, { cast: false });
    for (let x = -w / 2 + 1.6; x < w / 2 - 1; x += 3.2) for (const [sx, sy, px, py] of [[2.4, 0.08, 0, 2.9], [2.4, 0.08, 0, 0.8], [0.08, 2.1, -1.2, 1.85], [0.08, 2.1, 1.2, 1.85]] as const) box(g, [sx, sy, 0.08], [x + px, py, 0.16], rail, { cast: false });
  }
  // the window on the back wall: the garden outside, white frame and bars, curtains on a rod, a sill with a pot plant
  const win = group(scene, [0, 0, -D]);
  plane(win, 8, 5.6, [0, 6.0, 0.05], new THREE.MeshStandardMaterial({ map: outsideView(), emissive: "#ffffff", emissiveMap: outsideView(), emissiveIntensity: 0.55, roughness: 0.4 }));
  const wf = M("#f8f6f0", { roughness: 0.5 });
  for (const [sx, sy, px, py] of [[8.6, 0.3, 0, 3.1], [8.6, 0.3, 0, 8.9], [0.3, 6, -4.15, 6], [0.3, 6, 4.15, 6], [0.16, 5.6, 0, 6], [8, 0.16, 0, 6.6]] as const) box(win, [sx, sy, 0.3], [px, py, 0.18], wf);
  box(win, [9.2, 0.25, 0.9], [0, 2.95, 0.45], wf);
  disc(win, 0.45, 0.7, [2.6, 3.4, 0.5], M("#c8643a"), 12); ico(win, 0.6, [2.6, 4.1, 0.5], M("#3f8a3a"), 1);
  cyl(win, 0.08, 11, [0, 9.4, 0.6], "x", M("#8a6a3a", { metalness: 0.4 }), 8);
  const curtain = M("#c86a6a", { roughness: 0.95 });
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 5; k++) box(win, [0.5, 6.6, 0.28], [sx * (4.4 + k * 0.42), 6.1, 0.55 + (k % 2) * 0.1], curtain);
    box(win, [2.4, 0.25, 0.5], [sx * 5.2, 5.0, 0.75], M("#e8c070"));
  }
  // rug and the table
  plane(scene, 15, 11, [0, 0.02, 0], MT(rugTex()), 0, -Math.PI / 2).receiveShadow = true;
  const tw = MT(woodPlanks("#8a5632", 6), { roughness: 0.5 }), legM = M("#6a4024", { roughness: 0.6 });
  box(scene, [9, 0.25, 5.2], [0, 2.83, 0], tw); box(scene, [8.6, 0.4, 4.8], [0, 2.52, 0], legM);
  for (const sx of [-4, 4]) for (const sz of [-2.2, 2.2]) box(scene, [0.4, 2.5, 0.4], [sx, 1.25, sz], legM);
  box(scene, [9.02, 0.03, 1.4], [0, 2.97, 0], M("#f2e6c8", { roughness: 0.9 }), { cast: false }); // a table runner
  for (const x of [-4.2, 4.2]) box(scene, [0.5, 0.025, 1.4], [x, 2.98, 0], M("#c8643a", { roughness: 0.9 }), { cast: false });
  plate(scene, -2.4, 1.6, "rice", 1); plate(scene, 2.4, 1.6, "pasta", 2); plate(scene, -2.4, -1.6, "salad", 3); plate(scene, 2.4, -1.6, "rice", 4);
  plate(scene, -5.2, 0, "pasta", 5); plate(scene, 5.2, 0, "salad", 6);
  // centre: a fruit bowl, a water jug, salt and pepper, a little vase of flowers
  disc(scene, 0.9, 0.5, [0, 3.2, 0], M("#e8e0d0", { roughness: 0.4 }), 20, 1.2);
  for (const [dx, dz, c] of [[-0.4, 0, "#e84a3a"], [0.35, 0.2, "#f2c230"], [0, -0.4, "#8ac83a"], [0.1, 0.35, "#e8742a"], [-0.2, -0.2, "#c8302a"]] as const) ico(scene, 0.3, [dx, 3.55, dz], M(c, { roughness: 0.5 }), 1);
  disc(scene, 0.35, 1.2, [-1.4, 3.55, 0.3], new THREE.MeshStandardMaterial({ color: "#dcecf4", transparent: true, opacity: 0.5, roughness: 0.05 }), 16);
  disc(scene, 0.3, 0.8, [-1.4, 3.35, 0.3], M("#cfe6f2", { roughness: 0.1 }), 16);
  for (const [dx, c] of [[1.2, "#f4f4f4"], [1.5, "#2a2a2a"]] as const) disc(scene, 0.12, 0.42, [dx, 3.18, 0.3], M(c), 10);
  disc(scene, 0.18, 0.7, [1.3, 3.3, -0.45], M("#4a7ab8", { roughness: 0.3 }), 12);
  for (let k = 0; k < 5; k++) ico(scene, 0.14, [1.3 + Math.cos(k * 1.3) * 0.25, 3.85 + (k % 2) * 0.15, -0.45 + Math.sin(k * 1.3) * 0.25], M(["#ff5a8a", "#ffd040", "#ffffff"][k % 3]), 0);
  // chairs
  const chairs: [number, number, number, string][] = [[-2.4, 4.1, Math.PI, "#c86a6a"], [-2.4, -4.1, 0, "#c86a6a"], [2.4, -4.1, 0, "#c86a6a"], [-6.4, 0, Math.PI / 2, "#6a8ac8"], [6.4, 0, -Math.PI / 2, "#6a8ac8"]];
  for (const [x, z, yaw, c] of chairs) { const ch = diningChair(scene, c); ch.position.set(x, 0, z); ch.rotation.y = yaw; }
  // the chair that tips: a pivot at its back feet (z 5.2), the chair hung from it
  const pivot = group(scene, [2.4, 0, 5.15], Math.PI), tipper = diningChair(pivot, "#c86a6a"); tipper.position.z = 1.05;
  pivot.visible = p.tipChair;
  // the sideboard on the left wall: photos, a lamp, a big painting above
  const sb = group(scene, [-W + 1.1, 0, 0], Math.PI / 2);
  box(sb, [9, 3.2, 2], [0, 1.9, 0], M("#6a4024", { roughness: 0.6 })); box(sb, [9.3, 0.2, 2.2], [0, 3.6, 0], M("#5a3420"));
  for (let k = 0; k < 4; k++) { box(sb, [2.0, 2.4, 0.06], [-3.3 + k * 2.2, 1.9, 1.02], M("#7a4e2e")); box(sb, [0.1, 0.4, 0.1], [-2.6 + k * 2.2, 2.0, 1.08], M("#d8b860", { metalness: 0.7, roughness: 0.3 })); }
  for (const sx of [-4, 4]) box(sb, [0.3, 0.3, 1.8], [sx, 0.15, 0], M("#3a2414"));
  for (const [x, w, h, c] of [[-3.2, 1.0, 1.3, "#d8b860"], [-2.0, 0.8, 1.0, "#2a2a2a"], [2.2, 1.2, 0.9, "#f2f2ee"]] as const) {
    const fr = box(sb, [w, h, 0.12], [x, 3.7 + h / 2, -0.2], M(c, { roughness: 0.5 })); fr.rotation.x = -0.12;
    const ph = box(sb, [w * 0.8, h * 0.8, 0.02], [x, 3.72 + h / 2, -0.13], M(["#e8c0a0", "#a8c8e8", "#c8e0a8"][Math.floor(x + 4) % 3])); ph.rotation.x = -0.12;
  }
  disc(sb, 0.35, 1.6, [3.6, 4.5, 0], M("#e8dcc8", { roughness: 0.5 }), 14); disc(sb, 0.7, 0.9, [3.6, 5.6, 0], M("#f4ecd8", { roughness: 0.9 }), 16, 0.45);
  disc(sb, 0.5, 1.2, [0.3, 4.3, 0], M("#4a7a9a", { roughness: 0.3 }), 14);
  for (let k = 0; k < 7; k++) ico(sb, 0.22, [0.3 + Math.cos(k) * 0.4, 5.2 + (k % 3) * 0.2, Math.sin(k) * 0.4], M(["#ff8a3a", "#ffd040", "#ffffff", "#e85a8a"][k % 4]), 0);
  const pf = group(scene, [-W + 0.15, 6.8, 0], Math.PI / 2);
  box(pf, [7, 4.6, 0.25], [0, 0, 0], M("#b8924a", { metalness: 0.4, roughness: 0.4 })); plane(pf, 6.3, 3.9, [0, 0, 0.14], MT(paintingTex(), { roughness: 0.7 }));
  // the right wall: the kitchen door, a clock, a plate rack shelf, a tall plant
  const rw = group(scene, [W, 0, 0], -Math.PI / 2);
  plane(rw, 4, 7.4, [-5, 3.7, 0.04], MT(kitchenPeek(), { emissive: "#ffffff", emissiveMap: kitchenPeek(), emissiveIntensity: 0.25 }));
  for (const [sx, sy, px, py] of [[0.4, 7.8, -7.2, 3.9], [0.4, 7.8, -2.8, 3.9], [4.8, 0.4, -5, 7.8]] as const) box(rw, [sx, sy, 0.4], [px, py, 0.15], wf);
  wallClock(rw, [3.5, 7.4, 0.15], 0, 7, 40, 1.1);
  box(rw, [5, 0.2, 1.2], [4, 5.2, 0.6], M("#7a4e2e"));
  for (let k = 0; k < 5; k++) { const pl = disc(rw, 0.5, 0.08, [2.2 + k * 0.9, 5.85, 0.4], M(["#f4f4f4", "#4a7ab8", "#f4f4f4", "#c8643a", "#f4f4f4"][k], { roughness: 0.3 }), 20); pl.rotation.x = Math.PI / 2 - 0.2; }
  disc(scene, 0.9, 1.8, [W - 1.6, 0.9, -D + 1.6], M("#c8643a"), 14, 1.1);
  for (let k = 0; k < 8; k++) { const lf = box(scene, [0.35, 2.6, 0.1], [W - 1.6 + Math.cos(k * 0.8) * 0.4, 3.0, -D + 1.6 + Math.sin(k * 0.8) * 0.4], M("#3f8a3a")); lf.rotation.set(Math.sin(k * 0.8) * 0.5, 0, -Math.cos(k * 0.8) * 0.5); }
  // the front wall (behind the camera): a bookcase
  const bc = group(scene, [-6, 0, D - 1], Math.PI);
  box(bc, [6, 8, 1.6], [0, 4, 0], M("#7a4e2e")); const r = rng(p.seed);
  for (let s = 0; s < 4; s++) { box(bc, [5.6, 0.15, 1.4], [0, 1 + s * 1.9, 0.1], M("#5a3420")); for (let x = -2.6; x < 2.5; x += 0.35 + r() * 0.15) box(bc, [0.28, 1.1 + r() * 0.5, 1.0], [x, 1.7 + s * 1.9, 0.2], M(["#c8302a", "#2a5aa8", "#3a8a4a", "#e8c040", "#6a3a8a", "#f2ecd8"][Math.floor(r() * 6)])); }
  // the pendant lamp over the table (barely lit: it is daytime)
  if (p.lamp) {
    cyl(scene, 0.04, 3.4, [0, H - 1.7, 0], "y", M("#2a2a2a"), 6);
    disc(scene, 1.5, 1.0, [0, H - 3.6, 0], M("#2e4a3e", { roughness: 0.5, side: THREE.DoubleSide }), 24, 0.4);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff4dc", emissive: "#ffe2b0", emissiveIntensity: 0.5 })); bulb.position.set(0, H - 4.15, 0); scene.add(bulb);
  }
  return [{ object: new THREE.Group(), update: (f) => { pivot.rotation.x = val(p.tip, f, 0) * d2r; } }];   // + tips the chair back, toward +Z
};

// ---------------------------------------------------------------- bathroom
const frostTex = () => tex("frost", 256, 512, (g, w, h) => {
  g.fillStyle = "rgba(235,244,248,0.9)"; g.fillRect(0, 0, w, h); const r = rng(6);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.35})`; g.fillRect(r() * w, r() * h, 2, 2); }
  g.fillStyle = "rgba(255,255,255,0.0)"; g.clearRect(0, h * 0.06, w, 10); // a clear stripe near the top
  g.strokeStyle = "rgba(160,190,200,0.5)"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
});
const frosted = () => new THREE.MeshStandardMaterial({ map: frostTex(), color: "#f2f8fb", transparent: true, opacity: 0.8, roughness: 0.2, metalness: 0.05, depthWrite: false, side: THREE.DoubleSide });
export type BathroomParams = { seed: number; steam: boolean };
export const BATHROOM_DEFAULTS: BathroomParams = { seed: 2, steam: true };
export const buildBathroom = (scene: THREE.Scene, p: BathroomParams): Vfx[] => {
  const W = 9, D = 8, H = 10;
  const ft = tiles("#e8ecee", "#cfd8dc", 8, "#a8b0b4", "bathFloor"); ft.repeat.set(4, 4);
  plane(scene, 2 * W, 2 * D, [0, 0, 0], MT(ft, { roughness: 0.35 }), 0, -Math.PI / 2);
  plane(scene, 2 * W, 2 * D, [0, H, 0], M("#f4f6f6"), 0, Math.PI / 2);
  const wt = subway("#cfe6ea", "bath"); wt.repeat.set(3, 1.4);
  const wallT = MT(wt, { roughness: 0.3 }), band = M("#2a4a6a", { roughness: 0.4 }), paint = M("#f2ead2", { roughness: 0.8 });
  for (const [w, pos, yaw] of [[2 * W, [0, 0, -D], 0], [2 * W, [0, 0, D], Math.PI], [2 * D, [-W, 0, 0], Math.PI / 2], [2 * D, [W, 0, 0], -Math.PI / 2]] as const) {
    const g = group(scene, pos as unknown as [number, number, number], yaw);
    plane(g, w, 6.4, [0, 3.2, 0], wallT); box(g, [w, 0.35, 0.1], [0, 4.4, 0.05], band, { cast: false }); box(g, [w, 0.25, 0.14], [0, 6.5, 0.07], M("#e8eef0"), { cast: false });
    plane(g, w, H - 6.6, [0, 6.6 + (H - 6.6) / 2, 0], paint); box(g, [w, 0.4, 0.14], [0, 0.2, 0.07], M("#b8c4c8"), { cast: false });
  }
  // the shower: a raised tray, back and side tiled, frosted glass, a chrome head and valve, a niche of bottles and a duck
  const tray = M("#f6f8f8", { roughness: 0.25 });
  box(scene, [7, 0.25, 5.5], [-5.5, 0.125, -5.25], tray);
  disc(scene, 0.35, 0.03, [-5.5, 0.26, -5.2], M("#9aa0a6", { metalness: 0.8, roughness: 0.3 }), 16);
  const chrome = M("#d8dce0", { metalness: 0.9, roughness: 0.2 });
  cyl(scene, 0.08, 1.6, [-5, 8.6, -7.2], "z", chrome, 8); disc(scene, 0.55, 0.18, [-5, 8.35, -6.4], chrome, 20, 0.3);
  disc(scene, 0.5, 0.02, [-5, 8.25, -6.4], M("#8a9096", { metalness: 0.6 }), 20);
  cyl(scene, 0.06, 4, [-5, 6.5, -7.92], "y", chrome, 8); disc(scene, 0.4, 0.15, [-5, 4.5, -7.9], chrome, 16).rotation.x = Math.PI / 2;
  box(scene, [0.5, 0.12, 0.12], [-5, 4.5, -7.75], chrome);
  box(scene, [3, 1.6, 0.6], [-7.2, 5.4, -7.75], M("#b8d4d8"), { cast: false });
  for (const [dx, c, h] of [[-8.2, "#e84a6a", 1.0], [-7.7, "#4a9ae8", 1.2], [-7.2, "#f2c230", 0.8]] as const) disc(scene, 0.2, h, [dx, 4.6 + h / 2 + 0.05, -7.6], M(c, { roughness: 0.3 }), 12);
  const duck = group(scene, [-6.4, 4.65, -7.6], 0.5);
  ico(duck, 0.32, [0, 0.25, 0], M("#ffd02a", { roughness: 0.4 }), 1); ico(duck, 0.22, [0, 0.62, 0.15], M("#ffd02a", { roughness: 0.4 }), 1); box(duck, [0.2, 0.08, 0.2], [0, 0.6, 0.38], M("#ee7a1e"));
  for (const sx of [-0.1, 0.1]) box(duck, [0.05, 0.06, 0.02], [sx, 0.7, 0.35], M("#111"));
  const gl = frosted(), alu = M("#c8ccd0", { metalness: 0.8, roughness: 0.3 });
  const g1 = plane(scene, 3.4, 7.8, [-7.3, 4.15, -2.5], gl); g1.renderOrder = 5;
  const g2 = plane(scene, 3.6, 7.8, [-2, 4.15, -6.2], gl, Math.PI / 2); g2.renderOrder = 5;
  for (const [sx, sy, sz, px, py, pz] of [[3.5, 0.12, 0.12, -7.3, 8.1, -2.5], [0.12, 7.9, 0.12, -5.6, 4.15, -2.5], [0.12, 0.12, 3.7, -2, 8.1, -6.2], [0.12, 7.9, 0.12, -2, 4.15, -4.4]] as const) box(scene, [sx, sy, sz], [px, py, pz], alu);
  box(scene, [0.1, 0.1, 5.6], [-5.6, 8.1, -5.2], alu); // the top rail across
  // the bath mat, the vanity with a mirror, a towel rail, a basket, a little window, a ceiling light
  plane(scene, 3.8, 2.4, [-3.8, 0.03, -0.6], MT(tex("mat", 256, 160, (g, w, h) => { g.fillStyle = "#3a7ab8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f2f2ee"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "rgba(255,255,255,0.15)"; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); }), { roughness: 1 }), 0, -Math.PI / 2);
  const vn = group(scene, [4.5, 0, -D]);
  box(vn, [5, 3.0, 2.2], [0, 1.7, 1.1], M("#f4f2ec", { roughness: 0.5 })); box(vn, [5.3, 0.25, 2.4], [0, 3.3, 1.2], MT(woodPlanks("#a87a4a", 9)));
  for (const sx of [-1.2, 1.2]) { box(vn, [2.3, 2.6, 0.06], [sx, 1.7, 2.22], M("#ecebe4")); box(vn, [0.4, 0.1, 0.1], [sx * 0.35, 2.6, 2.3], chrome); }
  const basin = disc(vn, 1.1, 0.5, [0, 3.6, 1.1], M("#ffffff", { roughness: 0.2 }), 24, 1.3); void basin;
  disc(vn, 0.95, 0.04, [0, 3.86, 1.1], M("#dfe6ea", { roughness: 0.1 }), 24);
  cyl(vn, 0.1, 1.0, [0, 4.0, 0.25], "y", chrome, 8); cyl(vn, 0.08, 0.7, [0, 4.45, 0.55], "z", chrome, 8);
  box(vn, [4.4, 3.6, 0.15], [0, 6.6, 0.1], M("#c8ccd0", { metalness: 0.4, roughness: 0.3 }));
  plane(vn, 4.0, 3.2, [0, 6.6, 0.19], new THREE.MeshStandardMaterial({ color: "#b8c8d0", metalness: 0.9, roughness: 0.08 }));
  disc(vn, 0.25, 0.6, [-1.8, 3.7, 1.0], M("#6ab8c8", { roughness: 0.2 }), 12); for (const [dx, c] of [[-0.06, "#e84a4a"], [0.08, "#2a8ad8"]] as const) { const tb = box(vn, [0.08, 0.9, 0.08], [-1.8 + dx, 4.1, 1.0], M(c)); tb.rotation.z = dx * 3; }
  disc(vn, 0.2, 0.7, [1.8, 3.75, 1.0], M("#f2ecd8", { roughness: 0.3 }), 12); cyl(vn, 0.05, 0.3, [1.8, 4.2, 1.0], "y", chrome, 6);
  disc(vn, 0.3, 0.4, [2.3, 3.6, 1.6], M("#c8643a"), 10); ico(vn, 0.4, [2.3, 4.0, 1.6], M("#3f8a3a"), 1);
  const tr = group(scene, [W, 0, 2], -Math.PI / 2);
  cyl(tr, 0.08, 4.6, [0, 6.0, 0.5], "x", chrome, 8); for (const sx of [-2.3, 2.3]) box(tr, [0.15, 0.15, 0.5], [sx, 6.0, 0.25], chrome);
  box(tr, [2.0, 3.2, 0.2], [-1.1, 4.5, 0.55], M("#ee8a4a", { roughness: 1 })); box(tr, [1.8, 2.6, 0.2], [1.1, 4.8, 0.55], M("#3aa8a0", { roughness: 1 }));
  for (const [x, c] of [[-1.1, "#f2f2ee"], [1.1, "#f2f2ee"]] as const) box(tr, [x < 0 ? 2.02 : 1.82, 0.2, 0.22], [x, x < 0 ? 3.1 : 3.7, 0.56], M(c));
  disc(scene, 1.0, 2.4, [7.4, 1.2, 4.6], M("#c8a878", { roughness: 1 }), 16, 1.15);
  for (let k = 0; k < 3; k++) ico(scene, 0.5, [7.2 + k * 0.3, 2.5, 4.4 + (k % 2) * 0.4], M(["#e84a6a", "#f2f2ee", "#4a7ab8"][k], { roughness: 1 }), 1);
  const hw = plane(scene, 3, 1.6, [W - 0.02, 8.0, -2], frosted(), -Math.PI / 2); hw.renderOrder = 5; box(scene, [0.2, 1.8, 3.2], [W - 0.05, 8.0, -2], M("#f8f8f8"), { cast: false });
  disc(scene, 1.3, 0.2, [0, H - 0.1, 0], M("#f4f4f2"), 24); disc(scene, 1.1, 0.06, [0, H - 0.22, 0], new THREE.MeshStandardMaterial({ color: "#fffaf0", emissive: "#fff4e0", emissiveIntensity: 0.35 }), 24);
  // the door, front-left (behind the camera mostly)
  const dr = group(scene, [-W, 0, 4.5], Math.PI / 2); box(dr, [3.8, 7.6, 0.25], [0, 3.8, 0.15], M("#f2ecd8", { roughness: 0.6 })); cyl(dr, 0.12, 0.4, [1.4, 3.8, 0.4], "z", chrome, 8);
  return [];
};

// ---------------------------------------------------------------- parkObby
export const grassTex = (key: string, base = "#6aa84a") => tex("grass" + key, 512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(12), c = new THREE.Color(base);
  for (let k = 0; k < 4000; k++) { g.fillStyle = new THREE.Color().copy(c).offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.12).getStyle(); g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 5); }
  for (let k = 0; k < 30; k++) { g.fillStyle = "rgba(255,255,255,0.05)"; g.beginPath(); g.arc(r() * w, r() * h, 20 + r() * 40, 0, 7); g.fill(); }
});
export const gravelTex = () => tex("gravel", 256, 256, (g, w, h) => { g.fillStyle = "#d8c8a8"; g.fillRect(0, 0, w, h); const r = rng(5); for (let k = 0; k < 1600; k++) { g.fillStyle = ["#c8b898", "#e8dcc0", "#b8a888", "#f0e6d0"][k % 4]; g.fillRect(r() * w, r() * h, 2 + r() * 2, 2 + r() * 2); } });
const checker = (a: string, b: string, n: number) => tex("chk" + a + b + n, 256, 256, (g, w, h) => { const s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s); } });
/** an obby platform on posts; returns the top's y */
const obbyPad = (parent: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, top: number, mat: THREE.Material, rim: string) => {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  box(parent, [w, 0.8, d], [cx, top - 0.4, cz], mat); box(parent, [w + 0.2, 0.25, d + 0.2], [cx, top - 0.92, cz], M(rim, { roughness: 0.5 }));
  const post = M("#8a9098", { metalness: 0.4, roughness: 0.5 });
  for (const px of [x0 + 0.6, x1 - 0.6]) for (const pz of [z0 + 0.6, z1 - 0.6]) cyl(parent, 0.28, top - 1, [px, (top - 1) / 2, pz], "y", post, 10);
};
export type ParkObbyParams = { seed: number; spin: boolean };
export const PARK_OBBY_DEFAULTS: ParkObbyParams = { seed: 8, spin: true };
export const buildParkObby = (scene: THREE.Scene, p: ParkObbyParams): Vfx[] => {
  const gt = grassTex("park"); gt.repeat.set(40, 40);
  plane(scene, 600, 600, [0, 0, 0], MT(gt, { roughness: 1 }), 0, -Math.PI / 2);
  const gv = gravelTex(); gv.repeat.set(40, 1);
  plane(scene, 200, 4.4, [0, 0.03, 11], MT(gv, { roughness: 1 }), 0, -Math.PI / 2);
  const gv2 = gravelTex().clone(); gv2.needsUpdate = true; gv2.repeat.set(1, 20); plane(scene, 4.4, 60, [-34, 0.03, -18], MT(gv2, { roughness: 1 }), 0, -Math.PI / 2);
  for (const z of [8.7, 13.3]) box(scene, [200, 0.2, 0.25], [0, 0.1, z], M("#9a9488"), { cast: false });
  // the foam pit: padded walls and a heap of soft cubes
  const pad = M("#2a6ad8", { roughness: 0.8 });
  for (const [sx, sz, px, pz] of [[28.6, 1.2, 0, -4.8], [28.6, 1.2, 0, 4.8], [1.2, 10.8, -14.6, 0], [1.2, 10.8, 14.6, 0]] as const) box(scene, [sx, 1.6, sz], [px, 0.8, pz], pad);
  box(scene, [28, 0.3, 9.6], [0, 0.15, 0], M("#1e4a9a"), { cast: false });
  const r = rng(p.seed), cube = new THREE.BoxGeometry(1, 1, 1), cols = ["#f2c230", "#e84a4a", "#3aa8e8", "#3ab86a", "#f28a3a", "#e87ab8"];
  const im = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ roughness: 0.9 }), 300), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (let k = 0; k < 300; k++) { e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); const s = 0.8 + r() * 0.3; mm.compose(new THREE.Vector3(-13.4 + r() * 26.8, 0.4 + r() * 0.7, -3.8 + r() * 7.6), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(k, mm); im.setColorAt(k, c.set(cols[k % cols.length])); }
  im.castShadow = true; im.receiveShadow = true; scene.add(im);
  // the obby: START pad with an arch, a jump pad, the bridge, a pad with a spinning bar, FINISH with a flag arch
  obbyPad(scene, -20, -13, -3, 3, 4, MT(checker("#3ab86a", "#2a8a4a", 6)), "#1e6a3a");
  obbyPad(scene, -10, -6, -2, 2, 4.6, M("#f2c230", { roughness: 0.5 }), "#c89a1e");
  obbyPad(scene, -3, 7, -1.6, 1.6, 5.0, MT(tex("bridge", 512, 128, (g, w, h) => { for (let x = 0, k = 0; x < w; x += 64, k++) { g.fillStyle = k % 2 ? "#e84a4a" : "#f4f2ec"; g.fillRect(x, 0, 64, h); } })), "#a82a2a");
  obbyPad(scene, 10, 14, -2, 2, 4.6, M("#8a5ad8", { roughness: 0.5 }), "#5a3aa8");
  obbyPad(scene, 17, 24, -3, 3, 4, MT(checker("#1e1e22", "#f4f4f4", 8)), "#3a3a3e");
  const spring = M("#e84a4a", { roughness: 0.4 }); disc(scene, 0.9, 0.3, [-8, 4.75, 0], spring, 20); disc(scene, 0.6, 0.2, [-8, 4.95, 0], M("#f4f4f4"), 20);
  const arch = (x: number, text: string, bg: string) => {
    const g = group(scene, [x, 4, 0]); const col = M(bg, { roughness: 0.5 });
    for (const sz of [-3, 3]) box(g, [0.6, 6, 0.6], [0, 3, sz], col);
    sign(g, [text], [0, 6.4, 0], 6.8, 1.4, { bg, fg: "#ffffff", yaw: 90, depth: 0.4 });
  };
  arch(-16.5, "START", "#2a8a4a"); arch(20.5, "FINISH", "#1e1e22");
  for (let k = 0; k < 3; k++) { const coin = cyl(scene, 0.5, 0.15, [-9 + k * 1.0, 6.0, 0], "x", M("#f2c230", { metalness: 0.6, roughness: 0.3 }), 18); coin.rotation.y = k * 0.6; }
  const ladder = M("#8a9098", { metalness: 0.4 }); for (const sz of [-0.8, 0.8]) { const l = box(scene, [0.15, 5.2, 0.15], [-21.2, 2.3, sz], ladder); l.rotation.z = -0.3; }
  for (let k = 0; k < 7; k++) box(scene, [0.12, 0.12, 1.7], [-21.9 + k * 0.22, 0.4 + k * 0.62, 0], ladder);
  const bar = group(scene, [12, 4.6, 0]); cyl(scene, 0.3, 1.4, [12, 5.3, 0], "y", M("#3a3a3e"), 10);
  const arm = box(bar, [0.4, 0.4, 7], [0, 1.6, 0], MT(tex("killbar", 256, 32, (g, w, h) => { for (let x = 0, k = 0; x < w; x += 32, k++) { g.fillStyle = k % 2 ? "#e84a4a" : "#1e1e22"; g.fillRect(x, 0, 32, h); } }))); void arm;
  // round the park: benches by the path, lamps, trees, flower beds, a fence, a playground, a sign
  bench(scene, -12, 14.2, Math.PI); bench(scene, 12, 14.2, Math.PI); bench(scene, -24, 7.6, 0);
  for (const x of [-30, -6, 18, 42]) lampPost(scene, x, 13.8, 0);
  for (const [x, z, h, sd] of [[-30, 2, 16, 1], [30, 4, 15, 2], [-40, -12, 18, 3], [36, -14, 17, 4], [0, -26, 19, 5], [-18, -30, 16, 6], [20, -30, 18, 7], [-44, 22, 15, 8], [44, 24, 16, 9], [-8, 30, 14, 10], [24, 32, 15, 11], [52, -2, 17, 12], [-56, 4, 16, 13]] as const) tree(scene, x, z, h, sd, 0, ["#4a8a3a", "#3f7a34", "#5a9a40"][sd % 3], sd % 4 === 0 ? "#ffc8d8" : undefined);
  for (const [x, z, sd] of [[-22, 17, 1], [6, 17, 2], [26, 17, 3]] as const) {
    const rr = rng(sd); box(scene, [8, 0.5, 2.6], [x, 0.25, z], M("#5a3a24", { roughness: 1 }), { cast: false });
    for (let k = 0; k < 22; k++) { ico(scene, 0.35, [x - 3.6 + rr() * 7.2, 0.7 + rr() * 0.3, z - 1 + rr() * 2], M("#3f8a3a"), 0); ico(scene, 0.22, [x - 3.6 + rr() * 7.2, 1.0 + rr() * 0.3, z - 1 + rr() * 2], M(["#ff5a8a", "#ffd040", "#ffffff", "#c85af0", "#ff8a3a"][k % 5]), 0); }
  }
  const pk = M("#f4f2ec", { roughness: 0.7 });
  for (let x = -60; x <= 60; x += 1.2) { box(scene, [0.4, 2.2, 0.15], [x, 1.1, 20.5], pk); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.4, 4), pk); tip.position.set(x, 2.4, 20.5); scene.add(tip); }
  for (const y of [0.7, 1.7]) box(scene, [120, 0.2, 0.1], [0, y, 20.4], pk);
  const pg = group(scene, [-30, 0, -22], 0.3);
  const red = M("#e84a4a", { roughness: 0.5 }), blue = M("#2a6ad8", { roughness: 0.5 }), yel = M("#f2c230", { roughness: 0.5 });
  box(pg, [4, 0.4, 4], [0, 5, 0], yel); for (const sx of [-1.8, 1.8]) for (const sz of [-1.8, 1.8]) cyl(pg, 0.2, 9, [sx, 4.5, sz], "y", blue, 8);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 4), red); roof.position.set(0, 10, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; pg.add(roof);
  const sl = box(pg, [1.8, 0.2, 7], [0, 2.6, 4.9], M("#3ab86a", { roughness: 0.4 })); sl.rotation.x = 0.68;
  const sw = group(pg, [9, 0, 0]); for (const sx of [-3, 3]) { const a = box(sw, [0.25, 8, 0.25], [sx, 3.8, -0.9], red); a.rotation.x = 0.2; const b = box(sw, [0.25, 8, 0.25], [sx, 3.8, 0.9], red); b.rotation.x = -0.2; }
  cyl(sw, 0.15, 6.4, [0, 7.6, 0], "x", red, 8); for (const sx of [-1.4, 1.4]) { for (const sz of [-0.3, 0.3]) cyl(sw, 0.03, 5, [sx + sz, 5.1, 0], "y", M("#8a8a8a"), 4); box(sw, [1.2, 0.15, 0.6], [sx, 2.5, 0], M("#1e1e22")); }
  const ps = group(scene, [-26, 0, 9.4], 0.2); cyl(ps, 0.15, 3, [0, 1.5, 0], "y", M("#5a3a24"), 6);
  sign(ps, ["SUNNY PARK", "PLAY AREA"], [0, 3.6, 0], 4, 1.8, { bg: "#2a7a3a", fg: "#ffffff", border: "#f4f2ec", depth: 0.12 });
  farBlocks(scene, p.seed + 5, -70, 60);
  return p.spin ? [{ object: new THREE.Group(), update: (f) => { bar.rotation.y = f * 0.045; } }] : [];
};

// ---------------------------------------------------------------- townSquare
export const paversTex = () => tex("pavers", 1024, 1024, (g, w, h) => {
  g.fillStyle = "#b8ab98"; g.fillRect(0, 0, w, h); const r = rng(8), cx = w / 2, cy = h / 2;
  for (let ring = 0; ring < 24; ring++) {
    const r0 = 40 + ring * 20, n = Math.floor((r0 * Math.PI * 2) / 34);
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2 - 0.01;
      g.fillStyle = ring % 6 === 0 ? "#8a7a6a" : ["#cfc2ae", "#c4b7a2", "#d8ccb8", "#bdb09c"][Math.floor(r() * 4)];
      g.beginPath(); g.arc(cx, cy, r0 + 18, a0, a1); g.arc(cx, cy, r0, a1, a0, true); g.fill();
    }
  }
  grime(g, w, h, 6, 0.4, false);
});
export type TownSquareParams = { seed: number; water: boolean };
export const TOWN_SQUARE_DEFAULTS: TownSquareParams = { seed: 21, water: true };
export const buildTownSquare = (scene: THREE.Scene, p: TownSquareParams): Vfx[] => {
  plane(scene, 1200, 1200, [0, -0.05, 0], M("#8a8478", { roughness: 1 }), 0, -Math.PI / 2);
  const st = slabTex(p.seed); st.repeat.set(1, 1);
  box(scene, [104, 0.2, 104], [0, -0.1, -4], MT(st, { roughness: 0.9 }), { cast: false, uv: 4 });
  plane(scene, 58, 58, [0, 0.01, 0], MT(paversTex(), { roughness: 0.9 }), 0, -Math.PI / 2).receiveShadow = true;
  const at = asphaltTex(p.seed); at.repeat.set(20, 1); plane(scene, 400, 14, [0, -0.04, 55], MT(at), 0, -Math.PI / 2);
  // the fountain: a stone basin, water, a column with an upper bowl, water falling in a ring
  const stone = M("#d8d0c0", { roughness: 0.8 }), stoneD = M("#b8ae9c", { roughness: 0.85 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(6, 0.55, 10, 48), stone); rim.rotation.x = Math.PI / 2; rim.position.y = 1.1; rim.castShadow = true; rim.receiveShadow = true; scene.add(rim);
  disc(scene, 6.1, 1.1, [0, 0.55, 0], stoneD, 48);
  const wm = new THREE.MeshStandardMaterial({ color: "#5aa0b8", roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.9 });
  const water = disc(scene, 5.6, 0.05, [0, 1.12, 0], wm, 48); water.castShadow = false;
  disc(scene, 1.0, 4.2, [0, 3.2, 0], stone, 16, 0.7); disc(scene, 2.6, 0.7, [0, 5.4, 0], stone, 28, 1.2);
  disc(scene, 2.3, 0.05, [0, 5.77, 0], wm, 28).castShadow = false; disc(scene, 0.45, 1.6, [0, 6.5, 0], stone, 12, 0.3); ico(scene, 0.55, [0, 7.5, 0], stone, 1);
  const fall = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.4, 4.6, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#dff2f8", transparent: true, opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  fall.position.y = 3.4; scene.add(fall);
  // benches facing it, lamps, trees in round planters, flower rings
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; bench(scene, Math.sin(a) * 14, Math.cos(a) * 14, a + Math.PI); }
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; lampPost(scene, Math.sin(a) * 17.5, Math.cos(a) * 17.5, 0); }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8, x = Math.sin(a) * 22, z = Math.cos(a) * 22;
    disc(scene, 2.4, 1.2, [x, 0.6, z], stone, 20); disc(scene, 2.2, 0.1, [x, 1.2, z], M("#4a3424", { roughness: 1 }), 20);
    const rr = rng(k + 3); for (let q = 0; q < 10; q++) { const a2 = rr() * 7; ico(scene, 0.22, [x + Math.cos(a2) * 1.7, 1.45, z + Math.sin(a2) * 1.7], M(["#ff5a8a", "#ffd040", "#ffffff", "#c85af0"][q % 4]), 0); }
    tree(scene, x, z, 13 + (k % 3), k + 30, 1.2, ["#4a8a3a", "#3f7a34", "#5a9a40"][k % 3]);
  }
  // shops round three sides; the clock tower in the middle of the north row
  const SQ: [number, number, Shop][] = [
    [-50, -34, { kind: "cafe", name: "SQUARE CAFE", sub: "COFFEE  •  CAKES", color: "#5a3a2a", awn: ["#5a3a2a", "#e8d8b8"], wall: { stucco: "#e8d8b8" }, floors: 3 }],
    [-34, -20, { kind: "books", name: "STORY HOUSE", color: "#2a4a6a", awn: ["#2a5a8a", "#f4f0e8"], wall: { brick: "#9a5a44" }, floors: 3, fire: true }],
    [-20, -6, { kind: "bakery", name: "DAILY BREAD", color: "#b8742a", awn: ["#e8742a", "#f8f0e0"], wall: { stucco: "#f0dcb8" }, floors: 3 }],
    [6, 20, { kind: "flowers", name: "GREEN THUMB", color: "#3a8a4a", awn: ["#3a9a4a", "#f8f4e8"], wall: { brick: "#8a5a48" }, floors: 3 }],
    [20, 34, { kind: "icecream", name: "SNOW CONE", color: "#e87ab8", awn: ["#ff8ac8", "#ffffff"], wall: { stucco: "#f8e0e8" }, floors: 3, tank: true }],
    [34, 50, { kind: "toys", name: "PLAY BOX", color: "#e8a02a", awn: ["#f2c230", "#e84a4a"], wall: { brick: "#b86a50" }, floors: 3, fire: true }],
  ];
  SQ.forEach(([a, b, s], i) => shopHouse(scene, a, b, -42, 1, s, p.seed * 7 + i * 13, false));
  const ct = group(scene, [0, 0, -50]), tw = MT(tex("towerBrick", 256, 512, (g, w, h) => { g.fillStyle = "#b8644a"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = "#a85a40"; g.fillRect(x + 1, y + 1, 30, 14); } grime(g, w, h, 2, 0.6); }));
  box(ct, [12, 30, 12], [0, 15, 0], tw, { uv: 10 }); box(ct, [13, 1, 13], [0, 30.5, 0], stone); box(ct, [10, 6, 10], [0, 34, 0], tw, { uv: 10 });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(7.4, 9, 4), M("#4a5a6a", { roughness: 0.6 })); spire.position.y = 41.5; spire.rotation.y = Math.PI / 4; spire.castShadow = true; ct.add(spire);
  wallClock(ct, [0, 24, 6.1], 0, 10, 10, 3.4);
  box(ct, [4, 7, 0.5], [0, 3.5, 6.1], M("#5a3a24")); box(ct, [5, 0.6, 1], [0, 7.4, 6.3], stone);
  for (const sx of [-3.4, 3.4]) box(ct, [1.6, 3.4, 0.3], [sx, 15, 6.05], M("#3a4a5a", { roughness: 0.3, metalness: 0.3 }));
  for (const side of [-1, 1]) {
    const g = group(scene, [side * 42, 0, 0], side < 0 ? Math.PI / 2 : -Math.PI / 2);
    const rowS: Shop[] = side < 0
      ? [{ kind: "pharmacy", name: "TOWN PHARMACY", color: "#2ab86a", awn: ["#2a9a5a", "#ffffff"], wall: { stucco: "#e8e4d8" }, floors: 3 }, { kind: "barber", name: "TRIM & STYLE", color: "#1e3a6a", awn: ["#2a5aa8", "#f4f4f4"], wall: { brick: "#9a4a36" }, floors: 4, fire: true }, { kind: "deli", name: "FRESH MART", color: "#2a6a3a", awn: ["#2a7a3a", "#f2f2e8"], wall: { stucco: "#e8dcc0" }, floors: 3, tank: true }]
      : [{ kind: "shoes", name: "SOLE MATES", color: "#3a3a8a", awn: ["#4a4aa8", "#ffffff"], wall: { brick: "#8a4a40" }, floors: 3, tank: true }, { kind: "pizza", name: "PIZZA PLAZA", color: "#c8302a", awn: ["#2a8a3a", "#c8302a"], wall: { brick: "#a85a40" }, floors: 3 }, { kind: "laundry", name: "CLEAN SPIN", color: "#2a8ac8", awn: ["#3ab8e8", "#ffffff"], wall: { stucco: "#c8dce8" }, floors: 4, fire: true }];
    rowS.forEach((s, i) => shopHouse(g, -24 + i * 16, -8 + i * 16, 0, 1, s, p.seed * 3 + i * 17 + (side > 0 ? 50 : 0), false));
  }
  // things in the square: a kiosk, an ice cream cart, a notice board, bins, pigeons, bunting from the tower
  const ki = group(scene, [-17, 0, -12], 0.4);
  box(ki, [4, 4, 3], [0, 2, 0], M("#2a6a4a", { roughness: 0.6 })); box(ki, [4.6, 0.3, 3.6], [0, 4.2, 0], M("#1e4a34")); const kr = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.6, 4), M("#1e4a34")); kr.position.y = 5.1; kr.rotation.y = Math.PI / 4; ki.add(kr);
  sign(ki, ["NEWS"], [0, 3.5, 1.52], 3, 0.8, { bg: "#f2ecd8", fg: "#1e4a34", depth: 0.05 });
  for (let k = 0; k < 5; k++) box(ki, [0.6, 0.8, 0.05], [-1.4 + k * 0.7, 2.2, 1.54], M(["#f4f0e8", "#e8d8c0", "#f8f4ec"][k % 3]));
  const ic = group(scene, [15, 0, 9], -0.5);
  box(ic, [3.4, 2.4, 1.8], [0, 1.9, 0], M("#f4f2ec", { roughness: 0.4 })); box(ic, [3.6, 0.3, 2.0], [0, 3.2, 0], M("#e87ab8"));
  for (const sx of [-1.2, 1.2]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 16), M("#2a2a2e")); wh.position.set(sx, 0.6, 1.0); ic.add(wh); }
  cyl(ic, 0.06, 4.4, [0, 5.4, 0], "y", M("#ccc"), 6); const um = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1, 8), MT(tex("icUm", 256, 128, (g, w, h) => { for (let x = 0, k = 0; x < w; x += 32, k++) { g.fillStyle = k % 2 ? "#ff8ac8" : "#ffffff"; g.fillRect(x, 0, 32, h); } }), { side: THREE.DoubleSide })); um.position.y = 7.6; um.castShadow = true; ic.add(um);
  sign(ic, ["ICE CREAM"], [0, 2.1, 0.92], 3, 0.8, { bg: "#e87ab8", fg: "#ffffff", depth: 0.04 });
  const nb = group(scene, [-24, 0, 6], 1.2);
  for (const sx of [-1.6, 1.6]) box(nb, [0.25, 6, 0.25], [sx, 3, 0], M("#5a3a24"));
  box(nb, [3.6, 2.6, 0.2], [0, 4.4, 0], M("#c89a6a", { roughness: 1 })); const rn = rng(4);
  for (let k = 0; k < 6; k++) { const pp = box(nb, [0.8, 0.9, 0.02], [-1.2 + (k % 3) * 1.2, 4.9 - Math.floor(k / 3) * 1.1, 0.12], M(["#f4f0e8", "#f2e070", "#a8d8f0", "#f4c8d8"][k % 4])); pp.rotation.z = (rn() - 0.5) * 0.2; }
  for (const [x, z] of [[9, -20], [-9, -20], [26, 14], [-26, -14]] as const) bins(scene, x, z);
  const birdM = M("#8a8a90", { roughness: 0.9 }), birdH = M("#6a6a74"), rb = rng(13);
  for (let k = 0; k < 14; k++) { const a = rb() * 7, rad = 7.6 + rb() * 3, bg = group(scene, [Math.sin(a) * rad, 0, Math.cos(a) * rad], rb() * 7); const b = box(bg, [0.35, 0.3, 0.6], [0, 0.3, 0], birdM); b.rotation.x = 0.2; box(bg, [0.22, 0.22, 0.22], [0, 0.55, 0.3], birdH); box(bg, [0.06, 0.06, 0.12], [0, 0.52, 0.45], M("#e8a03a")); }
  const flagC = ["#c8302a", "#f2c230", "#2a8ad8", "#3aa86a", "#e87ab8"];
  for (const ex of [-40, 40]) { const a = new THREE.Vector3(0, 28, -44), b = new THREE.Vector3(ex, 14, -2); const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -5, 0)), b); scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.04, 4), M("#eeeeee"))); for (let k = 1; k < 26; k++) { const pt = curve.getPoint(k / 26), f = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 3), M(flagC[k % 5])); f.position.copy(pt).add(new THREE.Vector3(0, -0.5, 0)); f.rotation.x = Math.PI; scene.add(f); } }
  for (const ex of [-40, 40]) cyl(scene, 0.25, 14, [ex, 7, -2], "y", M("#5a4a3a"), 8);
  farBlocks(scene, p.seed + 1, -70, 74);
  return [{ object: new THREE.Group(), update: (f) => { fall.rotation.y = f * 0.01; (fall.material as THREE.MeshStandardMaterial).opacity = 0.28 + Math.sin(f * 0.4) * 0.04; } }];
};

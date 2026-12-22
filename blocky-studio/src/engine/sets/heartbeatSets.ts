// "Triple Zero": a busy city street of brick shop-houses (Jax's family runs the Happy Bowl diner, the flat above is their
// home), and the inside of the diner. Floors at y = 0, units are studs (a person is 5.2 tall).
//
// rankStreet: the road runs along X (asphalt z 4..20, top y = -0.4). North sidewalk z -6..3.6 (top y = 0), the north row of
// shop fronts faces +Z at z = -6. South sidewalk z 20.4..30, the south row faces -Z at z = 30.
//   north row (x): pizza 52..70, pharmacy 38..52, flowers 22..38, laundromat 8..22, HAPPY BOWL diner -8..8 (door x 3.4..5.8),
//   barber -24..-8, bakery -40..-24, comics -54..-40
//   street things: trees in dirt pits at (-14, 1.2) (Jax lands in this one), (14, 1.2), (-32, 1.2), (32, 1.2); lamps at x -36, -18, 18, 36
//   (z 2.9); cafe tables (-4.6, -2.4) and (4.2, -2.6); sandwich board (-7.2, -0.6); hydrant (10, 3); mailbox (-21, 2.6); bench (24, 0.6);
//   bins (-15.6, -4.9) against the barber wall; bike rack (27.5, 2.2); parked cars on the north kerb z 5.8 at x -30, 17, 34 and the south kerb z 18.2 at x -20, 2, 24
// diner: room x -14..14, z -11..11, ceiling 11. Counter along X at z -3.5 (x -10..6, top y 3.0) with stools at z -1.6; the stove and soup
//   pot in the counter at (-3.5, -3.9); Dad cooks behind it at about (-3.5, -5.6). Booths on the left wall (x -12) at z 5 and -1. The family
//   table at (9, 4); the high chair in the back-right corner at (11.6, -7.6) (seat top y 4.4). Right wall x = 14 holds the old photo
//   (z -3) and the FOUNDER VANISHES clipping (z 1.4); the crack spreads at (14, 5, 6). Front wall z = 11: three windows and the door (x 8..11).
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { vfx } from "../vfx";
import { box, canvasTex, cyl, grime, halo, keyed, M, sign } from "./trainKit";
import { ceilingFan, tree, wallClock } from "./school";

type Key = { f: number; v: number; ease?: string };
const val = (v: number | Key[] | undefined, f: number, def: number) => (v === undefined ? def : typeof v === "number" ? v : keyed(v, f, def));
const TEX = new Map<string, THREE.Texture>();
export const tex = (k: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  let t = TEX.get(k); if (!t) { t = canvasTex(w, h, draw); TEX.set(k, t); } return t;
};
export const plane = (parent: THREE.Object3D, w: number, h: number, pos: [number, number, number], mat: THREE.Material, rotY = 0, rotX = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.rotation.set(rotX, rotY, 0, "YXZ"); m.receiveShadow = true; parent.add(m); return m;
};
export const MT = (map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, ...o });

// ---------------------------------------------------------------- textures
export const brickTex = (base: string, mortar = "#c8bca8", seed = 1) => tex("brick" + base + mortar + seed, 512, 512, (g, w, h) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, h);
  const r = rng(seed), bh = 32, bw = 64, c = new THREE.Color(base);
  for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) {
    const k = c.clone().offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.1);
    g.fillStyle = k.getStyle(); g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(x + 3, y + 3, bw - 6, 4);
  }
  grime(g, w, h, seed + 3, 0.7);
});
export const stuccoTex = (color: string, seed = 1) => tex("stucco" + color + seed, 512, 512, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); grime(g, w, h, seed, 0.9); });
export const slabTex = (seed = 1) => tex("slab" + seed, 512, 512, (g, w, h) => {
  const r = rng(seed); g.fillStyle = "#b8b4ac"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { const k = 170 + Math.floor(r() * 20); g.fillStyle = `rgb(${k},${k - 3},${k - 9})`; g.fillRect(x + 2, y + 2, 124, 124); }
  g.strokeStyle = "rgba(60,55,50,0.6)"; g.lineWidth = 3; for (let v = 0; v <= w; v += 128) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, h); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(w, v); g.stroke(); }
  g.strokeStyle = "rgba(50,45,40,0.5)"; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = "rgba(40,40,40,0.35)"; for (let k = 0; k < 30; k++) { g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 3, 0, 7); g.fill(); } // old gum
  grime(g, w, h, seed + 1, 0.6, false);
});
export const asphaltTex = (seed = 1) => tex("asph" + seed, 1024, 1024, (g, w, h) => {
  const r = rng(seed); g.fillStyle = "#45474c"; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 40000; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "30,30,34" : "80,80,86"},0.35)`; g.fillRect(r() * w, r() * h, 80 + r() * 200, 60 + r() * 120); } // patches
  g.strokeStyle = "rgba(20,20,22,0.55)"; g.lineWidth = 2; for (let k = 0; k < 10; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 10; j++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
  grime(g, w, h, seed, 0.6, false);
});
export const awningTex = (a: string, b: string) => tex("awn" + a + b, 256, 128, (g, w, h) => {
  for (let x = 0, k = 0; x < w; x += 32, k++) { g.fillStyle = k % 2 ? a : b; g.fillRect(x, 0, 32, h); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, h * 0.8, w, h * 0.2);
  for (let x = 0; x < w; x += 32) { g.fillStyle = a; g.beginPath(); g.arc(x + 16, h * 0.9, 16, 0, Math.PI); g.fill(); }
});
export type ShopKind = "diner" | "barber" | "bakery" | "comics" | "laundry" | "flowers" | "pharmacy" | "pizza" | "books" | "toys" | "icecream" | "electronics" | "cafe" | "gym" | "deli" | "shoes";
/** what you see through a shop window: shelves and goods, lit from inside */
const shopInside = (kind: ShopKind, seed: number) => tex("shop" + kind + seed, 512, 256, (g, w, h) => {
  const r = rng(seed);
  const wall = { diner: "#f4e2b8", barber: "#e8eef2", bakery: "#f8e8d0", comics: "#2a2a44", laundry: "#dfeef4", flowers: "#eef4e0", pharmacy: "#f2f8f6", pizza: "#f4d8b0", books: "#e8d8c0", toys: "#fff0c8", icecream: "#fde4f0", electronics: "#20242c", cafe: "#e8d0b0", gym: "#3a3a40", deli: "#f4ead8", shoes: "#f0ece4" }[kind];
  g.fillStyle = wall; g.fillRect(0, 0, w, h);
  const lit = g.createLinearGradient(0, 0, 0, h); lit.addColorStop(0, "rgba(255,250,220,0.35)"); lit.addColorStop(1, "rgba(0,0,0,0.25)"); g.fillStyle = lit; g.fillRect(0, 0, w, h);
  const shelf = (y: number, items: () => void) => { g.fillStyle = "#6a4a30"; g.fillRect(0, y, w, 8); items(); };
  const goods = (y: number, cols: string[], hgt = 30, wd = 18) => { for (let x = 8; x < w - 10; x += wd + 4) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y - hgt + r() * 8, wd, hgt - r() * 8); } };
  switch (kind) {
    case "diner": case "cafe": case "deli":
      g.fillStyle = "#c83a3a"; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = "#f2f2f2"; g.fillRect(0, h * 0.6, w, 10);
      for (let x = 30; x < w; x += 70) { g.fillStyle = "#d8d8dc"; g.fillRect(x, h * 0.62, 6, h * 0.3); g.fillStyle = "#c83a3a"; g.beginPath(); g.ellipse(x + 3, h * 0.62, 20, 7, 0, 0, 7); g.fill(); }
      for (let x = 40; x < w; x += 120) { g.fillStyle = "#fff4c0"; g.beginPath(); g.arc(x, 18, 14, 0, 7); g.fill(); g.fillStyle = "#333"; g.fillRect(x - 1, 0, 2, 6); }
      shelf(h * 0.35, () => goods(h * 0.35, ["#e8c030", "#d84a3a", "#f4f4f4", "#4a8a4a"], 24, 14)); break;
    case "barber":
      for (let x = 40; x < w; x += 140) { g.fillStyle = "#c8c8d0"; g.fillRect(x, h * 0.3, 90, 70); g.fillStyle = "#8a2a2a"; g.fillRect(x + 20, h * 0.62, 50, 50); g.fillStyle = "#222"; g.fillRect(x + 40, h * 0.82, 10, 40); } break;
    case "bakery":
      for (const y of [h * 0.32, h * 0.6, h * 0.86]) shelf(y, () => { for (let x = 10; x < w - 20; x += 34) { g.fillStyle = ["#d8a060", "#c88040", "#f4d8a0", "#e8b8c8"][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x + 14, y - 10, 14, 10, 0, 0, 7); g.fill(); } }); break;
    case "comics": case "books":
      for (const y of [h * 0.3, h * 0.58, h * 0.86]) shelf(y, () => goods(y, ["#e84a4a", "#4a8ae8", "#f2c230", "#3ab86a", "#a04ae8", "#f2f2f2"], 40, 12)); break;
    case "laundry":
      for (let x = 20; x < w - 50; x += 70) { g.fillStyle = "#f4f4f4"; g.fillRect(x, h * 0.45, 56, 60); g.fillStyle = "#3a5a7a"; g.beginPath(); g.arc(x + 28, h * 0.45 + 34, 18, 0, 7); g.fill(); g.fillStyle = "#9ad0f0"; g.beginPath(); g.arc(x + 28, h * 0.45 + 34, 12, 0, 7); g.fill(); } break;
    case "flowers":
      for (let x = 10; x < w; x += 26) { g.fillStyle = "#6a4a30"; g.fillRect(x, h * 0.75, 20, 30); g.fillStyle = "#3a8a3a"; g.beginPath(); g.arc(x + 10, h * 0.68, 16, 0, 7); g.fill(); g.fillStyle = ["#ff5a8a", "#ffd040", "#ff8a3a", "#c85af0", "#ffffff"][Math.floor(r() * 5)]; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + 4 + r() * 12, h * 0.6 + r() * 16, 5, 0, 7); g.fill(); } } break;
    case "pharmacy":
      for (const y of [h * 0.3, h * 0.58, h * 0.86]) shelf(y, () => goods(y, ["#f4f4f4", "#4ab8e8", "#e84a6a", "#3ac88a"], 26, 14));
      g.fillStyle = "#2ab86a"; g.fillRect(w * 0.45, 10, 40, 14); g.fillRect(w * 0.45 + 13, -3, 14, 40); break;
    case "pizza":
      g.fillStyle = "#8a3a2a"; g.fillRect(w * 0.3, h * 0.25, w * 0.4, h * 0.45); g.fillStyle = "#ff8a2a"; g.beginPath(); g.arc(w * 0.5, h * 0.55, 30, Math.PI, 0); g.fill();
      for (let x = 20; x < w; x += 90) { g.fillStyle = "#f4c060"; g.beginPath(); g.arc(x, h * 0.85, 26, 0, 7); g.fill(); g.fillStyle = "#c8302a"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x - 12 + r() * 24, h * 0.85 - 12 + r() * 24, 4, 0, 7); g.fill(); } } break;
    case "toys": case "icecream":
      for (let x = 15; x < w; x += 40) { g.fillStyle = ["#e84a4a", "#4a8ae8", "#f2c230", "#3ab86a", "#ff8ac8", "#a04ae8"][Math.floor(r() * 6)]; g.beginPath(); g.arc(x, h * (0.4 + r() * 0.4), 14 + r() * 6, 0, 7); g.fill(); } break;
    case "electronics":
      for (let x = 15; x < w - 60; x += 80) for (const y of [h * 0.2, h * 0.55]) { g.fillStyle = "#0a0a10"; g.fillRect(x, y, 66, 44); g.fillStyle = ["#3a8ae8", "#e84a8a", "#3ae8a8"][Math.floor(r() * 3)]; g.fillRect(x + 4, y + 4, 58, 36); } break;
    case "gym": case "shoes":
      for (const y of [h * 0.4, h * 0.75]) shelf(y, () => goods(y, ["#e84a4a", "#f4f4f4", "#2a2a2e", "#4a8ae8"], 20, 26)); break;
  }
  grime(g, w, h, seed, 0.3, false);
});
const winTex = (seed: number, lit: boolean) => tex("win" + seed + lit, 128, 192, (g, w, h) => {
  const r = rng(seed);
  const sky = g.createLinearGradient(0, 0, w, h); sky.addColorStop(0, lit ? "#f8d890" : "#a8c8e8"); sky.addColorStop(0.55, lit ? "#c89050" : "#4a6a8a"); sky.addColorStop(1, lit ? "#6a4a2a" : "#2a3a4a");
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(10, 0); g.lineTo(50, 0); g.lineTo(10, 80); g.closePath(); g.fill();
  const k = r();
  if (k < 0.5) { const c = ["#e8d8b8", "#c8483a", "#4a7aa8", "#e8e0f0", "#7a9a5a"][Math.floor(r() * 5)]; g.fillStyle = c; g.fillRect(0, 0, w * 0.28, h); g.fillRect(w * 0.72, 0, w * 0.28, h); g.fillStyle = "rgba(0,0,0,0.15)"; for (let x = 4; x < w * 0.28; x += 8) g.fillRect(x, 0, 2, h); }
  else if (k < 0.75) { g.fillStyle = "rgba(240,236,228,0.85)"; g.fillRect(0, 0, w, h * (0.3 + r() * 0.4)); }
  if (r() < 0.3) { g.fillStyle = "#3a7a3a"; g.beginPath(); g.arc(w * 0.5, h * 0.82, 20, 0, 7); g.fill(); g.fillStyle = "#a0603a"; g.fillRect(w * 0.38, h * 0.86, w * 0.24, h * 0.14); }
});

// ---------------------------------------------------------------- building blocks
export type Shop = { kind: ShopKind; name: string; sub?: string; color: string; awn: [string, string]; wall: { brick?: string; stucco?: string }; floors: number; fire?: boolean; tank?: boolean };
const NORTH: [number, number, Shop][] = [
  [-54, -40, { kind: "comics", name: "COMICS & GAMES", color: "#2a2a44", awn: ["#7a3ac8", "#f2c230"], wall: { brick: "#6a4a3a" }, floors: 3, tank: true }],
  [-40, -24, { kind: "bakery", name: "SUNRISE BAKERY", sub: "FRESH BREAD DAILY", color: "#f4d8a0", awn: ["#e8742a", "#f8f0e0"], wall: { stucco: "#e8c898" }, floors: 3, fire: true }],
  [-24, -8, { kind: "barber", name: "SHARP CUTS", sub: "BARBER", color: "#1e3a6a", awn: ["#2a5aa8", "#f4f4f4"], wall: { brick: "#9a4a36" }, floors: 4, fire: true }],
  [-8, 8, { kind: "diner", name: "HAPPY BOWL", sub: "SOUP  •  DINER  •  SINCE 2009", color: "#c8302a", awn: ["#c8302a", "#f8f0e0"], wall: { brick: "#b8644a" }, floors: 3, tank: true }],
  [8, 22, { kind: "laundry", name: "BUBBLES LAUNDRY", color: "#2a8ac8", awn: ["#3ab8e8", "#ffffff"], wall: { stucco: "#c8dce8" }, floors: 3 }],
  [22, 38, { kind: "flowers", name: "PETAL & STEM", sub: "FLOWERS", color: "#3a8a4a", awn: ["#3a9a4a", "#f8f4e8"], wall: { brick: "#8a5a48" }, floors: 4, fire: true }],
  [38, 52, { kind: "pharmacy", name: "CITY PHARMACY", color: "#2ab86a", awn: ["#2a9a5a", "#ffffff"], wall: { stucco: "#e8e4d8" }, floors: 3, tank: true }],
  [52, 70, { kind: "pizza", name: "TONY'S PIZZA", color: "#c8302a", awn: ["#2a8a3a", "#c8302a"], wall: { brick: "#a85a40" }, floors: 3 }],
];
const SOUTH: [number, number, Shop][] = [
  [-58, -42, { kind: "electronics", name: "VOLT ELECTRONICS", color: "#1a2a4a", awn: ["#2a3a6a", "#e8e8f0"], wall: { stucco: "#9aa8b8" }, floors: 4 }],
  [-42, -26, { kind: "books", name: "PAGE TURNER BOOKS", color: "#6a3a2a", awn: ["#7a2a2a", "#e8d8b8"], wall: { brick: "#7a4a3a" }, floors: 3, fire: true }],
  [-26, -12, { kind: "icecream", name: "SCOOPS", sub: "ICE CREAM", color: "#e87ab8", awn: ["#ff8ac8", "#ffffff"], wall: { stucco: "#f8e0e8" }, floors: 3, tank: true }],
  [-12, 6, { kind: "toys", name: "TOY CASTLE", color: "#e8a02a", awn: ["#f2c230", "#e84a4a"], wall: { brick: "#b86a50" }, floors: 4, fire: true }],
  [6, 22, { kind: "cafe", name: "CORNER CAFE", sub: "COFFEE • TEA", color: "#5a3a2a", awn: ["#5a3a2a", "#e8d8b8"], wall: { stucco: "#d8c8a8" }, floors: 3 }],
  [22, 38, { kind: "gym", name: "IRON GYM", color: "#2a2a2e", awn: ["#2a2a2e", "#e84a2a"], wall: { brick: "#5a4a48" }, floors: 4, tank: true }],
  [38, 54, { kind: "deli", name: "DELI MART", sub: "OPEN 24 HOURS", color: "#2a6a3a", awn: ["#2a7a3a", "#f2f2e8"], wall: { stucco: "#e8dcc0" }, floors: 3, fire: true }],
  [54, 70, { kind: "shoes", name: "STEP UP SHOES", color: "#3a3a8a", awn: ["#4a4aa8", "#ffffff"], wall: { brick: "#8a4a40" }, floors: 3 }],
];

/** one shop-house: shop front on the ground floor, flats above. Built in a group whose +Z is the street. */
export const shopHouse = (parent: THREE.Object3D, x0: number, x1: number, zFront: number, side: 1 | -1, s: Shop, seed: number, lit: boolean) => {
  const r = rng(seed), w = x1 - x0, G = new THREE.Group(), FH = 6, GH = 7.6, H = GH + (s.floors - 1) * FH, D = 16;
  G.position.set((x0 + x1) / 2, 0, zFront); G.rotation.y = side > 0 ? 0 : Math.PI; parent.add(G);
  const wallMap = s.wall.brick ? brickTex(s.wall.brick, "#c8bca8", seed % 5) : stuccoTex(s.wall.stucco!, seed % 5);
  const wallM = MT(wallMap), trim = M("#efe6d4", { roughness: 0.7 }), dark = M("#2a2622", { roughness: 0.6 }), frameM = M(s.color, { roughness: 0.55 });
  box(G, [w - 0.1, H, D], [0, H / 2, -D / 2], wallM, { uv: 8 });
  // shop front: pilasters, a sign board, the big window with the shop inside, the door, a kick plate
  for (const sx of [-1, 1]) box(G, [0.8, GH, 0.5], [sx * (w / 2 - 0.5), GH / 2, 0.15], trim);
  box(G, [w - 0.4, 1.5, 0.4], [0, GH - 0.9, 0.2], frameM);
  sign(G, s.sub ? [s.name, s.sub] : [s.name], [0, GH - 0.9, 0.42], w - 1.6, 1.3, { bg: s.color, fg: "#fff8e8", font: 1.3, depth: 0.05 });
  const doorW = 2.4, doorX = w / 2 - 2.6, winW = w - 6.2;
  const inside = MT(shopInside(s.kind, seed), { emissive: "#fff4d8", emissiveMap: shopInside(s.kind, seed), emissiveIntensity: lit ? 0.9 : 0.35, roughness: 0.25, metalness: 0.1 });
  plane(G, winW, 4.6, [-(w / 2) + 0.9 + winW / 2, 3.4, 0.06], inside);
  const glass = new THREE.MeshStandardMaterial({ color: "#cfe4f0", transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.8 });
  plane(G, winW, 4.6, [-(w / 2) + 0.9 + winW / 2, 3.4, 0.12], glass);
  for (const [a, b] of [[-(w / 2) + 0.9, 0], [-(w / 2) + 0.9 + winW, 0]]) box(G, [0.22, 4.9, 0.3], [a, 3.4, 0.15 + b], frameM);
  box(G, [winW + 0.2, 0.22, 0.3], [-(w / 2) + 0.9 + winW / 2, 5.75, 0.15], frameM); box(G, [winW + 0.4, 1.0, 0.4], [-(w / 2) + 0.9 + winW / 2, 0.55, 0.2], frameM); // sill and kick plate
  box(G, [doorW, 5.2, 0.2], [doorX, 2.6, 0.05], frameM);
  plane(G, doorW - 0.6, 3.2, [doorX, 3.3, 0.17], inside);
  box(G, [0.12, 0.7, 0.12], [doorX - doorW / 2 + 0.4, 2.8, 0.25], M("#d8c070", { metalness: 0.7, roughness: 0.3 }));
  box(G, [doorW + 0.5, 0.25, 1.2], [doorX, 0.12, 0.6], M("#8a8680"));                                   // step
  sign(G, [lit ? "OPEN" : "OPEN"], [-(w / 2) + 0.9 + winW - 1.4, 4.9, 0.14], 1.6, 0.55, { bg: "#1a1a1a", fg: lit ? "#ff5a8a" : "#e84a6a", depth: 0.02 });
  // the awning: striped canvas sloping out over the pavement, valance hanging at the front
  const aw = MT(awningTex(s.awn[0], s.awn[1]));
  const awn = box(G, [w - 1.2, 0.12, 3.2], [0, GH - 2.1, 1.5], aw); awn.rotation.x = 0.32;
  box(G, [w - 1.2, 0.5, 0.06], [0, GH - 2.85, 3.05], aw);
  for (const sx of [-1, 1]) cyl(G, 0.04, 3.2, [sx * (w / 2 - 0.8), GH - 2.2, 1.5], "z", dark, 4);
  // upper floors: framed windows with sills and lintels, air conditioners, flower boxes, shutters
  const nWin = Math.max(2, Math.floor(w / 4.6)), step = w / nWin;
  const sill = trim, ac = M("#d8dcdc", { roughness: 0.5 }), shutterC = ["#2a5a3a", "#3a4a6a", "#6a2a2a", "#2a3a2a"][seed % 4];
  for (let f = 1; f < s.floors; f++) {
    const y0 = GH + (f - 1) * FH + 1.4;
    box(G, [w - 0.1, 0.35, 0.5], [0, GH + (f - 1) * FH, 0.1], trim);                                      // floor band
    for (let i = 0; i < nWin; i++) {
      const x = -w / 2 + step * (i + 0.5), ww = 2.2, wh = 3.3, glow = lit && r() < 0.6;
      const wm = MT(winTex(seed * 31 + f * 7 + i, glow), { emissive: glow ? "#ffd890" : "#000000", emissiveMap: glow ? winTex(seed * 31 + f * 7 + i, true) : null, emissiveIntensity: glow ? 0.9 : 0, roughness: 0.2, metalness: 0.3 });
      plane(G, ww, wh, [x, y0 + wh / 2, 0.03], wm);
      for (const [sx, sy, px, py] of [[ww + 0.4, 0.22, 0, -0.1], [ww + 0.4, 0.22, 0, wh + 0.1], [0.22, wh, -ww / 2 - 0.1, wh / 2], [0.22, wh, ww / 2 + 0.1, wh / 2]] as const) box(G, [sx, sy, 0.25], [x + px, y0 + py, 0.1], frameM, { cast: false });
      box(G, [0.12, wh, 0.12], [x, y0 + wh / 2, 0.1], frameM, { cast: false }); box(G, [ww, 0.1, 0.12], [x, y0 + wh * 0.55, 0.1], frameM, { cast: false });
      box(G, [ww + 0.8, 0.25, 0.6], [x, y0 - 0.3, 0.3], sill); box(G, [ww + 0.6, 0.45, 0.35], [x, y0 + wh + 0.4, 0.2], sill);
      const k = r();
      if (k < 0.22) { box(G, [1.4, 1.0, 1.1], [x + 0.2, y0 - 0.95, 0.55], ac); box(G, [1.2, 0.8, 0.02], [x + 0.2, y0 - 0.95, 1.11], M("#a8acac")); }
      else if (k < 0.45) {
        box(G, [ww + 0.4, 0.55, 0.6], [x, y0 - 0.65, 0.55], M("#7a4a2a"));
        for (let q = 0; q < 6; q++) { const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), M(["#ff5a8a", "#ffd040", "#ff8a3a", "#ffffff", "#4aa84a"][Math.floor(r() * 5)])); fl.position.set(x - ww / 2 + 0.2 + q * 0.42, y0 - 0.25, 0.55); G.add(fl); }
      } else if (k < 0.6) for (const sx of [-1, 1]) box(G, [1.0, wh, 0.12], [x + sx * (ww / 2 + 0.7), y0 + wh / 2, 0.12], M(shutterC));
    }
  }
  // the top: a cornice with brackets, a parapet, and things on the roof
  box(G, [w + 0.2, 0.7, 1.2], [0, H + 0.1, 0.3], trim); box(G, [w + 0.4, 0.3, 1.5], [0, H + 0.55, 0.4], trim);
  for (let x = -w / 2 + 0.6; x < w / 2; x += 1.4) box(G, [0.3, 0.45, 0.5], [x, H - 0.45, 0.35], trim, { cast: false });
  box(G, [w - 0.1, 1.4, 0.5], [0, H + 1.2, -0.1], wallM, { uv: 8 });
  if (s.tank) { const tk = new THREE.Group(); tk.position.set(w * 0.2, H + 1.5, -D * 0.5); G.add(tk); cyl(tk, 2.0, 4.2, [0, 4.6, 0], "y", M("#8a6a4a", { roughness: 0.9 }), 14); const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.4, 14), M("#5a4a3a")); cone.position.y = 7.4; tk.add(cone); for (const [lx, lz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) box(tk, [0.2, 2.6, 0.2], [lx, 1.3, lz], M("#3a3a3a")); }
  if (r() < 0.7) { box(G, [2.2, 1.6, 2.2], [-w * 0.25, H + 1.3, -D * 0.4], ac); box(G, [0.8, 3.2, 0.8], [w * 0.35, H + 2.1, -D * 0.75], MT(brickTex("#7a3a2a"))); }
  if (r() < 0.4) { cyl(G, 0.05, 4, [-w * 0.1, H + 3.5, -D * 0.6], "y", M("#888"), 4); box(G, [1.6, 0.06, 0.06], [-w * 0.1, H + 4.8, -D * 0.6], M("#888")); }
  // a drainpipe and, on some, a fire escape zig-zagging down the front
  cyl(G, 0.14, H, [w / 2 - 0.25, H / 2, 0.35], "y", M("#5a5a58", { metalness: 0.5 }), 6);
  if (s.fire) {
    const iron = M("#24262a", { metalness: 0.5, roughness: 0.5 }), fx = -w / 2 + Math.min(w * 0.4, 5.5);
    for (let f = 1; f < s.floors; f++) {
      const y = GH + (f - 1) * FH + 1.2;
      box(G, [6.2, 0.14, 2.2], [fx, y, 1.2], iron);
      for (const [sx, sz, px, pz] of [[6.2, 0.06, 0, 2.25], [0.06, 2.2, -3.1, 1.2], [0.06, 2.2, 3.1, 1.2]] as const) box(G, [sx, 0.08, sz], [fx + px, y + 1.3, pz], iron, { cast: false });
      for (let u = -3; u <= 3.01; u += 0.5) box(G, [0.05, 1.3, 0.05], [fx + u, y + 0.65, 2.28], iron, { cast: false });
      if (f < s.floors - 1) { const st = box(G, [0.9, 0.1, 6.6], [fx + (f % 2 ? 1.6 : -1.6), y + FH / 2, 1.2], iron); st.rotation.set(0, Math.PI / 2, (f % 2 ? 1 : -1) * Math.atan2(FH, 6)); }
    }
    box(G, [0.8, 4, 0.08], [fx + 2.4, GH - 1.6, 2.2], iron, { cast: false }); // the drop ladder
  }
  return { G, H };
};

export const car = (parent: THREE.Object3D, x: number, z: number, yaw: number, color: string, kind: "car" | "taxi" | "van" = "car") => {
  const g = new THREE.Group(); g.position.set(x, -0.4, z); g.rotation.y = yaw; parent.add(g);
  const body = M(color, { roughness: 0.35, metalness: 0.4 }), glass = new THREE.MeshStandardMaterial({ color: "#2a3a4a", roughness: 0.1, metalness: 0.6 }), tyre = M("#1a1a1c", { roughness: 0.9 }), chrome = M("#d8dce0", { metalness: 0.8, roughness: 0.25 });
  const L = kind === "van" ? 11 : 9.4, Hb = kind === "van" ? 2.6 : 1.7;
  box(g, [L, Hb, 4.2], [0, 1.2 + Hb / 2, 0], body);
  if (kind === "van") { box(g, [L * 0.75, 2.2, 4.1], [-L * 0.1, 1.2 + Hb + 1.1, 0], body); box(g, [L * 0.2, 1.6, 4.0], [L * 0.32, 1.2 + Hb + 0.8, 0], glass); }
  else { box(g, [L * 0.5, 1.6, 3.9], [-L * 0.05, 1.2 + Hb + 0.8, 0], glass); box(g, [L * 0.46, 0.15, 3.95], [-L * 0.05, 1.2 + Hb + 1.62, 0], body); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(g, 0.95, 0.7, [sx * L * 0.32, 0.95, sz * 2.0], "z", tyre, 16); w.castShadow = true; cyl(g, 0.5, 0.75, [sx * L * 0.32, 0.95, sz * 2.0], "z", chrome, 12); }
  for (const sz of [-1.4, 1.4]) { box(g, [0.1, 0.5, 0.8], [L / 2 + 0.02, 2.1, sz], new THREE.MeshStandardMaterial({ color: "#fff8e0", emissive: "#fff0c0", emissiveIntensity: 0.6 })); box(g, [0.1, 0.45, 0.7], [-L / 2 - 0.02, 2.1, sz], new THREE.MeshStandardMaterial({ color: "#c81e1e", emissive: "#a00000", emissiveIntensity: 0.4 })); }
  box(g, [0.3, 0.4, 4.3], [L / 2, 1.3, 0], chrome); box(g, [0.3, 0.4, 4.3], [-L / 2, 1.3, 0], chrome);
  if (kind === "taxi") { box(g, [1.4, 0.5, 0.8], [-L * 0.05, 1.2 + Hb + 1.95, 0], M("#f8f8f0", { emissive: "#fff8c0", emissiveIntensity: 0.4 })); box(g, [L, 0.3, 4.22], [0, 1.9, 0], M("#1a1a1a")); }
};
export const lampPost = (parent: THREE.Object3D, x: number, z: number, on: number) => {
  const pole = M("#1e2226", { metalness: 0.5, roughness: 0.45 });
  cyl(parent, 0.32, 1.2, [x, 0.6, z], "y", pole, 10); cyl(parent, 0.15, 11, [x, 6, z], "y", pole, 8);
  box(parent, [0.12, 0.12, 2.2], [x, 11.2, z - 1.0], pole);
  const head = new THREE.Group(); head.position.set(x, 10.6, z - 2.0); parent.add(head);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.7, 10), pole); cone.position.y = 0.45; head.add(cone);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffd890", emissiveIntensity: on * 3 })); head.add(bulb);
  if (on > 0) halo(parent, [x, 10.6, z - 2.0], 3.2, "#ffc870", on * 0.8);
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), M(["#c8302a", "#2a5aa8"][Math.abs(Math.round(x)) % 2], { side: THREE.DoubleSide })); ban.position.set(x + 0.7, 8.2, z); parent.add(ban); // a street banner
};
export const bench = (parent: THREE.Object3D, x: number, z: number, yaw = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const wd = M("#8a5a32", { roughness: 0.8 }), iron = M("#1e2226", { metalness: 0.5 });
  for (let k = 0; k < 3; k++) box(g, [5, 0.18, 0.4], [0, 1.6, -0.5 + k * 0.5], wd);
  for (let k = 0; k < 2; k++) box(g, [5, 0.4, 0.14], [0, 2.4 + k * 0.6, -0.85], wd);
  for (const sx of [-2.2, 2.2]) { box(g, [0.2, 1.6, 1.6], [sx, 0.8, -0.1], iron); box(g, [0.2, 2.0, 0.2], [sx, 2.4, -0.9], iron); }
};
export const treePit = (parent: THREE.Object3D, x: number, z: number, seed: number) => {
  box(parent, [3.4, 0.12, 3.4], [x, 0.03, z], M("#4a3424", { roughness: 1 }), { cast: false });        // dirt
  const r = rng(seed); for (let k = 0; k < 14; k++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + r() * 0.12, 0), M("#5a4030")); c.position.set(x + (r() - 0.5) * 3, 0.1, z + (r() - 0.5) * 3); parent.add(c); }
  const iron = M("#1e2226", { metalness: 0.5 });
  for (const [sx, sz, lx, lz] of [[0, -1, 3.6, 0.08], [0, 1, 3.6, 0.08], [-1, 0, 0.08, 3.6], [1, 0, 0.08, 3.6]]) { box(parent, [lx, 0.08, lz], [x + sx * 1.8, 0.9, z + sz * 1.8], iron, { cast: false }); for (let u = -1.6; u <= 1.61; u += 0.8) box(parent, [0.06, 0.9, 0.06], [x + sx * 1.8 + (sz ? u : 0), 0.45, z + sz * 1.8 + (sx ? u : 0)], iron, { cast: false }); }
  tree(parent, x, z, 14 + r() * 3, seed, 0, ["#4a8a3a", "#3f7a34", "#5a9a40"][seed % 3]);
};
export const cafeTable = (parent: THREE.Object3D, x: number, z: number, umbrella: string) => {
  const iron = M("#2a2c30", { metalness: 0.5 }), top = M("#f4f0e8", { roughness: 0.4 });
  cyl(parent, 1.1, 0.12, [x, 2.6, z], "y", top, 18); cyl(parent, 0.1, 2.6, [x, 1.3, z], "y", iron, 6); cyl(parent, 0.6, 0.1, [x, 0.05, z], "y", iron, 12);
  for (const a of [0.4, 2.5, 4.4]) { const cx = x + Math.cos(a) * 1.9, cz = z + Math.sin(a) * 1.9; box(parent, [1.0, 0.1, 1.0], [cx, 1.7, cz], M("#2a6a8a")); box(parent, [0.08, 1.7, 0.08], [cx, 0.85, cz], iron); const back = box(parent, [1.0, 1.1, 0.1], [cx + Math.cos(a) * 0.5, 2.3, cz + Math.sin(a) * 0.5], M("#2a6a8a")); back.rotation.y = -a + Math.PI / 2; }
  cyl(parent, 0.06, 4.6, [x, 4.6, z], "y", iron, 6);
  const um = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.1, 8), MT(awningTex(umbrella, "#f8f4e8"), { side: THREE.DoubleSide })); um.position.set(x, 7.1, z); um.castShadow = true; parent.add(um);
  for (let k = 0; k < 2; k++) { const cup = cyl(parent, 0.14, 0.3, [x - 0.3 + k * 0.6, 2.82, z + 0.2 - k * 0.3], "y", M("#f8f8f8"), 10); cup.castShadow = true; }
};
export const hydrant = (parent: THREE.Object3D, x: number, z: number) => {
  const red = M("#c81e1e", { roughness: 0.45, metalness: 0.2 });
  cyl(parent, 0.45, 2.0, [x, 1.0, z], "y", red, 12); const capm = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), red); capm.position.set(x, 2.0, z); parent.add(capm);
  cyl(parent, 0.2, 1.3, [x, 1.3, z], "x", red, 8); cyl(parent, 0.22, 0.4, [x, 1.3, z + 0.4], "z", M("#d8d0b0", { metalness: 0.5 }), 8); cyl(parent, 0.6, 0.2, [x, 0.1, z], "y", red, 12);
};
export const mailbox = (parent: THREE.Object3D, x: number, z: number) => {
  const blue = M("#1e4a9a", { roughness: 0.5 }); box(parent, [1.8, 2.2, 1.6], [x, 2.2, z], blue); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.6, 16, 1, false, 0, Math.PI), blue); top.rotation.set(Math.PI / 2, 0, Math.PI / 2); top.position.set(x, 3.3, z); parent.add(top);
  for (const sx of [-0.7, 0.7]) for (const sz of [-0.6, 0.6]) box(parent, [0.15, 1.1, 0.15], [x + sx, 0.55, z + sz], M("#1a1a1a"));
  sign(parent, ["MAIL"], [x, 2.6, z + 0.81], 1.2, 0.45, { bg: "#1e4a9a", fg: "#ffffff", depth: 0.02 });
};
export const bins = (parent: THREE.Object3D, x: number, z: number) => {
  cyl(parent, 0.8, 2.6, [x, 1.3, z], "y", M("#3a5a3a", { roughness: 0.6, metalness: 0.3 }), 16); cyl(parent, 0.85, 0.2, [x, 2.7, z], "y", M("#2a3a2a"), 16);
  cyl(parent, 0.75, 2.4, [x + 1.8, 1.2, z], "y", M("#2a4a8a", { roughness: 0.6, metalness: 0.3 }), 16); cyl(parent, 0.8, 0.2, [x + 1.8, 2.5, z], "y", M("#1a3a6a"), 16);
};
export const sandwichBoard = (parent: THREE.Object3D, x: number, z: number, lines: string[]) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (const s of [-1, 1]) { const b = new THREE.Group(); b.rotation.x = s * 0.16; g.add(b); sign(b, lines, [0, 1.9, s * 0.35], 2.2, 3.4, { bg: "#1e2a22", fg: "#f4f0e0", border: "#8a5a32", yaw: s > 0 ? 0 : 180, size: 0.8 }); }
};
export const bike = (parent: THREE.Object3D, x: number, z: number) => {
  const f = M("#c8302a", { metalness: 0.3, roughness: 0.4 }), t = M("#1a1a1a");
  for (const dx of [-1.3, 1.3]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.08, 6, 20), t); w.position.set(x + dx, 0.95, z); parent.add(w); }
  const a = box(parent, [2.4, 0.1, 0.1], [x, 1.7, z], f); a.rotation.z = 0.1; const b = box(parent, [0.1, 1.2, 0.1], [x - 0.3, 1.4, z], f); b.rotation.z = 0.3;
  box(parent, [0.7, 0.12, 0.3], [x - 0.5, 2.1, z], t); box(parent, [0.1, 0.1, 1.2], [x + 1.0, 2.3, z], t);
  for (let k = 0; k < 3; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.06, 6, 16, Math.PI), M("#9aa0a6", { metalness: 0.7 })); ring.position.set(x - 1 + k * 1.6, 0, z + 0.6); parent.add(ring); }
};
const billboard = (parent: THREE.Object3D, pos: [number, number, number], yaw: number) => {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = yaw; parent.add(g);
  const t = tex("rankboard", 1024, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#0a1a3a"); gr.addColorStop(1, "#2a0a4a"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#4fe0ff"; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = "#ff4a7a"; c.beginPath(); const hx = 120, hy = 120; c.moveTo(hx, hy + 30); c.bezierCurveTo(hx - 70, hy - 20, hx - 30, hy - 70, hx, hy - 30); c.bezierCurveTo(hx + 30, hy - 70, hx + 70, hy - 20, hx, hy + 30); c.fill();
    c.strokeStyle = "#ffffff"; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 110); c.lineTo(95, 110); c.lineTo(108, 80); c.lineTo(125, 140); c.lineTo(140, 100); c.lineTo(180, 100); c.stroke();
    c.font = "900 76px Poppins, Arial Black"; c.fillStyle = "#ffffff"; c.textAlign = "left"; c.fillText("HEARTBEAT RANK", 210, 135);
    c.font = "700 40px Poppins, Arial"; c.fillStyle = "#4fe0ff"; c.fillText("CITY TOP 5  •  UPDATED LIVE", 210, 190);
    const rows = [["1", "9,812"], ["2", "9,640"], ["3", "9,377"], ["4", "8,905"], ["5", "8,771"]];
    rows.forEach(([n, v], i) => { c.font = "900 44px Poppins, Arial Black"; c.fillStyle = i ? "#e8e8f0" : "#ffd040"; c.fillText(`#${n}`, 80 + (i % 2 ? 470 : 0), 270 + Math.floor(i / 2) * 70); c.fillText(v, 200 + (i % 2 ? 470 : 0), 270 + Math.floor(i / 2) * 70); });
    c.font = "700 34px Poppins, Arial"; c.fillStyle = "#ff8aa8"; c.fillText("KNOW YOUR NUMBER. BE YOUR NUMBER.", 80, 470);
  });
  box(g, [24, 12, 0.6], [0, 6, 0], [M("#2a2a2e"), M("#2a2a2e"), M("#2a2a2e"), M("#2a2a2e"), MT(t, { emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.55 }), M("#2a2a2e")]);
  for (const sx of [-8, 8]) box(g, [0.5, 6, 0.5], [sx, -3, -0.6], M("#3a3a3e"));
  box(g, [25, 0.3, 1.6], [0, -0.1, 0.6], M("#3a3a3e"));
};
/** far blocks of the city, and the Ranking Tower with its glowing heart ring on the skyline */
const skyline = (parent: THREE.Object3D, seed: number, lit: boolean) => {
  const r = rng(seed), facade = tex("sky" + lit, 256, 512, (g, w, h) => { g.fillStyle = "#8a92a0"; g.fillRect(0, 0, w, h); const rr = rng(9); for (let y = 8; y < h; y += 20) for (let x = 8; x < w; x += 18) { g.fillStyle = lit && rr() < 0.4 ? "#ffd890" : rr() < 0.5 ? "#4a5a6e" : "#5e6e82"; g.fillRect(x, y, 10, 12); } });
  const fm = MT(facade, { emissive: lit ? "#ffffff" : "#000000", emissiveMap: lit ? facade : null, emissiveIntensity: lit ? 0.5 : 0 }), roof = M("#4a4e56");
  for (const side of [-1, 1]) for (let k = 0; k < 34; k++) {
    const w = 14 + r() * 26, h = 30 + r() * 70, d = 14 + r() * 20, x = -260 + r() * 520, z = side < 0 ? -40 - r() * 160 : 56 + r() * 160;
    const t = facade.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 14)), Math.max(1, Math.round(h / 28)));
    box(parent, [w, h, d], [x, h / 2, z], [fm, fm, roof, roof, fm, fm], { cast: false, uv: 14 });
  }
  for (let k = 0; k < 2; k++) { const x = -150 + k * 300; for (let j = 0; j < 8; j++) { const w = 16, h = 20 + r() * 20; box(parent, [w, h, 16], [x + (j - 4) * 18, h / 2, 12], [fm, fm, roof, roof, fm, fm], { cast: false, uv: 14 }); } }
  const tower = new THREE.Group(); tower.position.set(70, 0, -300); parent.add(tower);
  box(tower, [26, 150, 26], [0, 75, 0], [fm, fm, roof, roof, fm, fm], { cast: false, uv: 14 });
  box(tower, [18, 30, 18], [0, 165, 0], M("#c8ccd4", { metalness: 0.5, roughness: 0.3 }), { cast: false });
  cyl(tower, 0.6, 30, [0, 195, 0], "y", M("#c8ccd4"), 8, false);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(16, 1.0, 8, 48), new THREE.MeshStandardMaterial({ color: "#ff5a8a", emissive: "#ff3a7a", emissiveIntensity: 2.4 })); ring.position.y = 170; ring.rotation.x = 0.25; tower.add(ring);
  halo(tower, [0, 170, 12], 40, "#ff5a8a", 0.5);
};

// ---------------------------------------------------------------- the street
export type RankStreetParams = { seed: number; night: number; cars: boolean; tables: boolean; skyline: boolean; far: boolean };
export const RANK_STREET_DEFAULTS: RankStreetParams = { seed: 7, night: 0, cars: true, tables: true, skyline: true, far: true };
export const buildRankStreet = (scene: THREE.Scene, p: RankStreetParams): Vfx[] => {
  const lit = p.night > 0.5;
  // the ground beyond, the road, kerbs, both sidewalks, markings
  plane(scene, 1200, 1200, [0, -0.45, 0], M("#6a6a64", { roughness: 1 }), 0, -Math.PI / 2);
  const at = asphaltTex(p.seed); at.repeat.set(30, 1);
  plane(scene, 600, 16, [0, -0.4, 12], MT(at, { roughness: 0.92 }), 0, -Math.PI / 2);
  const yellow = M("#f2c230", { roughness: 0.7 }), white = M("#f2f0e8", { roughness: 0.7 });
  for (let x = -300; x < 300; x += 8) box(scene, [4.4, 0.03, 0.3], [x, -0.38, 11.8], yellow, { cast: false });
  for (let x = -300; x < 300; x += 8) box(scene, [4.4, 0.03, 0.3], [x, -0.38, 12.3], yellow, { cast: false });
  for (const z of [5.0, 19.0]) box(scene, [600, 0.03, 0.22], [0, -0.38, z], white, { cast: false });
  for (let k = 0; k < 8; k++) box(scene, [1.4, 0.03, 15], [57 + k * 2.4, -0.38, 12], white, { cast: false });   // a zebra crossing
  for (let k = 0; k < 8; k++) box(scene, [1.4, 0.03, 15], [-77 - k * 2.4, -0.38, 12], white, { cast: false });
  const man = cyl(scene, 1.0, 0.05, [-6, -0.37, 9], "y", M("#3a3a3e", { metalness: 0.5, roughness: 0.6 }), 20, false); void man;
  const st = slabTex(p.seed); st.repeat.set(1, 1);
  const kerb = M("#9a968e", { roughness: 0.8 });
  box(scene, [600, 0.4, 9.6], [0, -0.2, -1.2], MT(st), { cast: false, uv: 4 }); box(scene, [600, 0.42, 0.4], [0, -0.19, 3.8], kerb, { cast: false });
  box(scene, [600, 0.4, 9.6], [0, -0.2, 25.2], MT(st), { cast: false, uv: 4 }); box(scene, [600, 0.42, 0.4], [0, -0.19, 20.2], kerb, { cast: false });
  for (let x = -60; x < 70; x += 11) box(scene, [1.4, 0.06, 0.6], [x, -0.38, 4.3], M("#2a2a2c", { metalness: 0.5 }), { cast: false }); // drain grates
  // both rows of shop-houses, and plainer buildings carrying on down the street
  NORTH.forEach(([a, b, s], i) => shopHouse(scene, a, b, -6, 1, s, p.seed * 13 + i * 7, lit));
  SOUTH.forEach(([a, b, s], i) => shopHouse(scene, a, b, 30, -1, s, p.seed * 17 + i * 11, lit));
  if (p.far) {
    const kinds: ShopKind[] = ["deli", "books", "cafe", "shoes", "toys", "electronics"], walls = ["#9a4a36", "#7a5a48", "#b86a50", "#6a4a3a", "#a85a40"];
    for (const [side, z] of [[1, -6], [-1, 30]] as const) for (const [x0, dir] of [[70, 1], [-54, -1]] as const) {
      let x = side < 0 && dir < 0 ? -58 : x0;
      for (let k = 0; k < 7; k++) {
        const w = 14 + (k % 3) * 2, a = dir > 0 ? x : x - w, b = dir > 0 ? x + w : x;
        if (!(side < 0 && dir > 0 && a < 70)) shopHouse(scene, a, b, z, side as 1 | -1, { kind: kinds[k % kinds.length], name: ["MARKET", "BOOKS", "CAFE", "SHOES", "GIFTS", "PHONES", "HOME"][k % 7], color: ["#2a5a8a", "#8a2a2a", "#2a7a4a", "#5a3a8a"][k % 4], awn: [["#2a5a8a", "#f4f0e8"], ["#c8302a", "#f8f0e0"], ["#2a8a3a", "#f4f4e8"], ["#e8742a", "#f8f0e0"]][k % 4] as [string, string], wall: { brick: walls[k % walls.length] }, floors: 3 + (k % 2) }, p.seed * 23 + k * 5 + (side > 0 ? 0 : 100) + (dir > 0 ? 0 : 200), lit);
        x += dir * w;
      }
    }
  }
  if (p.skyline) skyline(scene, p.seed + 3, lit);
  billboard(scene, [-47, 27, -14], 0);
  billboard(scene, [14, 31, 44], Math.PI);
  // the street's things
  for (const [x, z, sd] of [[-14, 1.2, 3], [14, 1.2, 5], [-32, 1.2, 7], [32, 1.2, 9], [-22, 24.4, 11], [8, 24.4, 13], [30, 24.4, 15], [48, 1.2, 17], [-48, 24.4, 19]] as const) treePit(scene, x, z, sd);
  for (const x of [-36, -18, 18, 36, 54, -54]) lampPost(scene, x, 2.9, p.night);
  for (const x of [-27, -3, 21, 45]) { lampPost(scene, x, 21.4, p.night); }
  if (p.tables) { cafeTable(scene, -4.6, -2.4, "#c8302a"); cafeTable(scene, 4.2, -2.6, "#c8302a"); }
  sandwichBoard(scene, -7.2, -0.6, ["SOUP OF", "THE DAY", "TOMATO", "BASIL", "$3.50"]);
  for (const [x, z] of [[-7.6, -5.2], [7.6, -5.2]] as const) { cyl(scene, 0.9, 1.8, [x, 0.9, z], "y", M("#a05a3a", { roughness: 0.9 }), 12); const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), M("#3a8a3a")); bush.position.set(x, 2.4, z); bush.castShadow = true; scene.add(bush); }
  hydrant(scene, 10, 3); mailbox(scene, -21, 2.6); bench(scene, 24, 0.6); bins(scene, -15.6, -4.9); bike(scene, 27.5, 2.2);
  for (let k = 0; k < 3; k++) { const c = ["#c8302a", "#2a6ac8", "#f2c230"][k]; box(scene, [1.2, 2.4, 1.0], [-26 + k * 1.4, 1.2, 2.8], M(c, { roughness: 0.5 })); box(scene, [1.0, 0.6, 0.05], [-26 + k * 1.4, 2.0, 3.31], M("#dfe8ee", { roughness: 0.2 })); }
  // traffic lights and a stop sign at the corners
  for (const [x, z, yaw] of [[56, 3.4, 0], [-76, 20.8, Math.PI]] as const) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
    cyl(g, 0.18, 12, [0, 6, 0], "y", M("#2a2c30", { metalness: 0.4 }), 8); box(g, [0.18, 0.18, 4], [0, 11.6, 2], M("#2a2c30"));
    const hd = new THREE.Group(); hd.position.set(0, 10.4, 3.6); g.add(hd); box(hd, [1.0, 2.8, 0.9], [0, 0, 0], M("#1e2024"));
    ["#ff3030", "#ffc020", "#30ff60"].forEach((c, i) => { const on = i === 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: on ? c : "#222", emissive: on ? c : "#000", emissiveIntensity: 2 })); b.position.set(0, 0.9 - i * 0.9, 0.46); hd.add(b); });
  }
  sign(scene, ["STOP"], [-74, 6.5, 3.7], 1.6, 1.6, { bg: "#c81e1e", fg: "#ffffff", depth: 0.08 }); cyl(scene, 0.07, 6, [-74, 3, 3.6], "y", M("#8a8e94"), 6);
  sign(scene, ["MAIN ST"], [56, 13, 3.4], 3.6, 0.8, { bg: "#1e6a3a", fg: "#ffffff", depth: 0.05 });
  // parked cars
  if (p.cars) {
    car(scene, -30, 5.8, 0, "#c8302a"); car(scene, 17, 5.8, 0, "#2a5aa8"); car(scene, 34, 5.8, 0, "#f2c230", "taxi");
    car(scene, -20, 18.2, Math.PI, "#f2f2ee", "van"); car(scene, 2, 18.2, Math.PI, "#3a8a5a"); car(scene, 24, 18.2, Math.PI, "#1e1e22");
  }
  // power lines high across the street, with a string of bunting
  for (const x of [-40, 40]) { const pole = M("#5a4a3a", { roughness: 0.9 }); cyl(scene, 0.25, 20, [x, 10, -5], "y", pole, 8); cyl(scene, 0.25, 20, [x, 10, 29], "y", pole, 8); }
  for (const dy of [0, 0.8]) { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-40, 19.2 - dy, -5), new THREE.Vector3(0, 17.4 - dy, 12), new THREE.Vector3(40, 19.2 - dy, 29)]); scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.04, 4), M("#1a1a1a"))); }
  const flagC = ["#c8302a", "#f2c230", "#2a8ad8", "#3aa86a", "#e87ab8"];
  for (let k = 0; k <= 30; k++) { const u = k / 30, x = -38 + u * 76, y = 15.6 - Math.sin(u * Math.PI) * 1.6; const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 3), M(flagC[k % 5])); f.position.set(x, y - 0.45, 12 + (u - 0.5) * 1.5); f.rotation.x = Math.PI; scene.add(f); }
  const line = new THREE.CatmullRomCurve3([new THREE.Vector3(-38, 15.7, 11.2), new THREE.Vector3(0, 14.1, 12), new THREE.Vector3(38, 15.7, 12.8)]); scene.add(new THREE.Mesh(new THREE.TubeGeometry(line, 30, 0.03, 4), M("#eeeeee")));
  return [];
};

// ---------------------------------------------------------------- the diner
export type DinerParams = { seed: number; crack: number | Key[]; lamps: number | Key[]; steam: boolean; night: number };
export const DINER_DEFAULTS: DinerParams = { seed: 5, crack: 0, lamps: 1, steam: true, night: 0 };
const checkerTex = () => tex("checker", 512, 512, (g, w, h) => { const s = 64; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = ((x + y) / s) % 2 ? "#1e1e22" : "#f2eee4"; g.fillRect(x, y, s, s); } grime(g, w, h, 3, 0.5, false); });
const wallpaper = () => tex("wallp", 512, 512, (g, w, h) => { g.fillStyle = "#f4e6c4"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(200,120,80,0.18)"; for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 * 32; x < w; x += 64) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } grime(g, w, h, 5, 0.4); });
const tileWall = () => tex("tilew", 512, 512, (g, w, h) => { g.fillStyle = "#cfd8d4"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { g.fillStyle = (x / 64 + y / 32) % 2 ? "#e8eeea" : "#dfe6e2"; g.fillRect(x + 2, y + 2, 60, 28); } grime(g, w, h, 8, 0.4, false); });
const menuBoard = () => tex("menu", 1024, 640, (g, w, h) => {
  g.fillStyle = "#1e2a22"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a5a32"; g.lineWidth = 30; g.strokeRect(0, 0, w, h);
  g.fillStyle = "#f8f0d8"; g.textAlign = "center"; g.font = "900 78px Poppins, Arial Black"; g.fillText("HAPPY BOWL", w / 2, 110);
  g.font = "700 44px Poppins, Arial"; g.fillStyle = "#ffd060"; g.fillText("~ SOUP OF THE DAY ~", w / 2, 180);
  g.textAlign = "left"; g.font = "700 46px Poppins, Arial"; g.fillStyle = "#f8f0d8";
  [["TOMATO BASIL", "3.50"], ["CHICKEN NOODLE", "4.00"], ["GRANDPA'S CHILI", "4.50"], ["MOM'S MINESTRONE", "4.00"], ["GRILLED CHEESE", "2.50"]].forEach(([a, b], i) => { g.fillText(a, 80, 270 + i * 70); g.textAlign = "right"; g.fillText(b, w - 80, 270 + i * 70); g.textAlign = "left"; });
  g.strokeStyle = "rgba(248,240,216,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(80, 220); g.lineTo(w - 80, 220); g.stroke();
});
const oldPhoto = () => tex("oldphoto", 512, 400, (g, w, h) => { // two young inventors and a glowing engine, the left face scratched out
  g.fillStyle = "#e8d8b0"; g.fillRect(0, 0, w, h);
  const sep = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.7); sep.addColorStop(0, "rgba(160,110,60,0.15)"); sep.addColorStop(1, "rgba(90,60,30,0.6)"); g.fillStyle = sep; g.fillRect(0, 0, w, h);
  const person = (cx: number, hair: string) => { g.fillStyle = "#f4ecdc"; g.fillRect(cx - 50, 200, 100, 120); g.fillStyle = "#c8a880"; g.fillRect(cx - 30, 120, 60, 70); g.fillStyle = hair; g.fillRect(cx - 32, 110, 64, 22); g.fillStyle = "#5a4030"; g.fillRect(cx - 40, 320, 34, 70); g.fillRect(cx + 6, 320, 34, 70); g.fillStyle = "#3a2a20"; g.fillRect(cx - 14, 145, 8, 10); g.fillRect(cx + 6, 145, 8, 10); g.fillRect(cx - 10, 168, 20, 4); };
  person(130, "#3a2a20"); person(380, "#6a5040");
  g.fillStyle = "#8a7050"; g.fillRect(205, 250, 100, 90); g.fillStyle = "#fff4c0"; g.beginPath(); g.arc(255, 230, 34, 0, 7); g.fill(); g.strokeStyle = "#5a4030"; g.lineWidth = 6; g.beginPath(); g.arc(255, 230, 44, 0, 7); g.stroke();
  g.strokeStyle = "rgba(25,15,8,0.95)"; g.lineCap = "round"; const sr = rng(5); for (let pass = 0; pass < 3; pass++) { g.lineWidth = 6 - pass; g.beginPath(); g.moveTo(88, 104 + pass * 6); for (let k = 0; k < 16; k++) g.lineTo(k % 2 ? 176 : 86, 108 + k * 5.6 + sr() * 4 + pass * 2); g.stroke(); } // the scratched-out face
  g.strokeStyle = "rgba(240,230,210,0.7)"; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(90 + sr() * 80, 100 + sr() * 20); g.lineTo(90 + sr() * 80, 180 + sr() * 20); g.stroke(); } // and gouged
  g.font = "italic 700 26px Georgia, serif"; g.fillStyle = "#4a3420"; g.textAlign = "center"; g.fillText("Prototype No. 1  —  the two of us", w / 2, 30);
  g.strokeStyle = "#f8f0e0"; g.lineWidth = 16; g.strokeRect(0, 0, w, h);
});
const clipping = () => tex("clip", 400, 512, (g, w, h) => {
  g.fillStyle = "#ece4d0"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a1a1a"; g.textAlign = "center";
  g.font = "900 30px Georgia, serif"; g.fillText("THE CITY HERALD", w / 2, 40); g.fillRect(20, 52, w - 40, 3);
  g.font = "900 46px Georgia, serif"; g.fillText("RANK SYSTEM", w / 2, 110); g.fillText("FOUNDER", w / 2, 160); g.fillText("VANISHES", w / 2, 210);
  g.fillStyle = "#4a4a4a"; g.fillRect(60, 235, w - 120, 150); g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(w / 2, 290, 40, 0, 7); g.fill(); g.fillRect(w / 2 - 55, 330, 110, 55);
  g.fillStyle = "#ffffff"; g.font = "900 40px Georgia"; g.fillText("?", w / 2, 305);
  g.fillStyle = "#6a6a6a"; for (let y = 405; y < h - 20; y += 14) { g.fillRect(30, y, w / 2 - 40, 6); g.fillRect(w / 2 + 10, y, w / 2 - 40, 6); }
  grime(g, w, h, 21, 0.6, false);
});
const streetOutside = () => tex("outside", 2048, 512, (g, w, h) => { // the street seen through the diner's front windows
  const sky = g.createLinearGradient(0, 0, 0, h * 0.4); sky.addColorStop(0, "#8ab8e8"); sky.addColorStop(1, "#d8e8f4"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const r = rng(4), cols = ["#b8644a", "#8a5a48", "#e8c898", "#9a4a36", "#c8dce8", "#a85a40"];
  for (let x = 0, k = 0; x < w; k++) { const bw = 220 + r() * 120, bh = h * (0.55 + r() * 0.3); g.fillStyle = cols[k % cols.length]; g.fillRect(x, h - bh, bw, bh);
    for (let y = h - bh + 30; y < h - 140; y += 70) for (let wx = x + 20; wx < x + bw - 40; wx += 60) { g.fillStyle = "#4a6a8a"; g.fillRect(wx, y, 34, 46); g.fillStyle = "#efe6d4"; g.fillRect(wx - 3, y + 46, 40, 5); }
    g.fillStyle = ["#c8302a", "#2a5aa8", "#3a9a4a", "#e8742a"][k % 4]; g.fillRect(x + 10, h - 150, bw - 20, 26); g.fillStyle = "#3a3026"; g.fillRect(x + 20, h - 124, bw - 40, 90); x += bw + 6; }
  g.fillStyle = "#b8b4ac"; g.fillRect(0, h - 34, w, 34); g.fillStyle = "#45474c"; g.fillRect(0, h - 14, w, 14);
  for (const [x, c] of [[300, "#2a5aa8"], [1200, "#f2c230"]] as const) { g.fillStyle = c; g.fillRect(x, h - 80, 260, 50); g.fillRect(x + 50, h - 115, 150, 40); g.fillStyle = "#111"; g.beginPath(); g.arc(x + 50, h - 28, 20, 0, 7); g.arc(x + 210, h - 28, 20, 0, 7); g.fill(); }
});
export const buildDiner = (scene: THREE.Scene, p: DinerParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed), W = 28, Dd = 22, Hc = 11;
  // floor, walls (wainscot below, wallpaper above), ceiling
  const fl = checkerTex(); fl.repeat.set(7, 5.5); plane(scene, W, Dd, [0, 0, 0], MT(fl, { roughness: 0.35 }), 0, -Math.PI / 2);
  const wp = wallpaper(), wain = M("#2a7a7a", { roughness: 0.6 }), rail = M("#f2eee4", { roughness: 0.5 });
  const wall = (w: number, pos: [number, number, number], rotY: number) => { const t = wp.clone(); t.needsUpdate = true; t.repeat.set(w / 6, 1.2); plane(scene, w, Hc, pos, MT(t), rotY); };
  wall(Dd, [-W / 2, Hc / 2, 0], Math.PI / 2); wall(Dd, [W / 2, Hc / 2, 0], -Math.PI / 2); wall(W, [0, Hc / 2, -Dd / 2], 0);
  box(scene, [0.3, 3.2, Dd], [-W / 2 + 0.15, 1.6, 0], wain, { cast: false }); box(scene, [0.3, 3.2, Dd], [W / 2 - 0.15, 1.6, 0], wain, { cast: false });
  box(scene, [0.45, 0.25, Dd], [-W / 2 + 0.2, 3.25, 0], rail, { cast: false }); box(scene, [0.45, 0.25, Dd], [W / 2 - 0.2, 3.25, 0], rail, { cast: false });
  plane(scene, W, Dd, [0, Hc, 0], M("#efe6d4", { roughness: 0.9 }), 0, Math.PI / 2);
  for (let x = -12; x <= 12; x += 4) box(scene, [0.4, 0.4, Dd], [x, Hc - 0.2, 0], M("#c8b89a"), { cast: false }); // ceiling beams
  // the front wall: three big windows onto the street and the door, the street painted beyond
  const fm = M("#c8302a", { roughness: 0.5 });
  box(scene, [W, 2.2, 0.5], [0, 1.1, Dd / 2], wain); box(scene, [W, 2.4, 0.5], [0, Hc - 1.2, Dd / 2], MT(wp));
  for (const x of [-14, -5.4, 3.2, 8, 11.2, 14]) box(scene, [0.6, Hc, 0.6], [x, Hc / 2, Dd / 2], fm);
  box(scene, [W, 0.35, 0.8], [0, 2.3, Dd / 2], fm); box(scene, [W, 0.35, 0.8], [0, Hc - 2.4, Dd / 2], fm);
  const glassM = new THREE.MeshStandardMaterial({ color: "#d8ecf8", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.5 });
  plane(scene, W, Hc - 4.7, [0, 2.3 + (Hc - 4.7) / 2, Dd / 2 - 0.05], glassM, Math.PI);
  const out = streetOutside(); plane(scene, 120, 34, [0, 10, Dd / 2 + 26], MT(out, { emissive: "#ffffff", emissiveMap: out, emissiveIntensity: p.night ? 0.15 : 0.55, roughness: 1 }), Math.PI);
  plane(scene, 200, 60, [0, -0.3, Dd / 2 + 20], M("#b8b4ac"), 0, -Math.PI / 2);
  sign(scene, ["OPEN"], [-9.6, 6.4, Dd / 2 - 0.3], 2.4, 0.9, { bg: "#141414", fg: "#ff4a8a", yaw: 180, depth: 0.02 });
  halo(scene, [-9.6, 6.4, Dd / 2 - 0.5], 3.2, "#ff4a8a", 0.5);
  const gold = M("#d8b04a", { metalness: 0.6, roughness: 0.3 });
  sign(scene, ["LWOB YPPAH"], [-1, 6.6, Dd / 2 - 0.08], 6, 1.0, { bg: "#00000000", fg: "#d8b04a", yaw: 180, depth: 0.01 }); void gold;
  box(scene, [2.6, 7.6, 0.2], [9.6, 3.8, Dd / 2 - 0.1], M("#7a2a22")); plane(scene, 1.8, 3.6, [9.6, 5.0, Dd / 2 - 0.25], glassM, Math.PI);
  // the counter: a red base with chrome trim, a white top, chrome stools with red seats
  const red = M("#c8302a", { roughness: 0.45 }), chrome = M("#dfe4ea", { metalness: 0.85, roughness: 0.2 }), top = M("#f6f2ea", { roughness: 0.25 });
  box(scene, [16, 2.7, 1.6], [-2, 1.35, -3.5], red); box(scene, [16.4, 0.3, 2.0], [-2, 2.85, -3.5], top);
  box(scene, [16.1, 0.15, 0.06], [-2, 2.25, -2.69], chrome, { cast: false }); box(scene, [16.1, 0.15, 0.06], [-2, 0.4, -2.69], chrome, { cast: false });
  for (let x = -9; x <= 5; x += 2.3) { cyl(scene, 0.12, 2.0, [x, 1.0, -1.6], "y", chrome, 8); cyl(scene, 0.55, 0.1, [x, 0.05, -1.6], "y", chrome, 14); cyl(scene, 0.75, 0.35, [x, 2.05, -1.6], "y", red, 16); }
  // the stove set into the counter, the soup pot, a second pan; Dad cooks behind it
  box(scene, [4.2, 0.12, 1.8], [-3.5, 3.05, -3.6], M("#1a1a1c", { metalness: 0.4, roughness: 0.4 }));
  for (const x of [-4.6, -2.4]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 18), M("#3a3a3e", { metalness: 0.6 })); ring.rotation.x = Math.PI / 2; ring.position.set(x, 3.13, -3.7); scene.add(ring); }
  const pot = new THREE.Group(); pot.position.set(-4.6, 3.1, -3.7); scene.add(pot);
  const steel = M("#b8bec6", { metalness: 0.75, roughness: 0.25 });
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.82, 1.3, 22, 1, true), steel); potBody.material.side = THREE.DoubleSide; potBody.position.y = 0.65; potBody.castShadow = true; pot.add(potBody);
  const potBase = new THREE.Mesh(new THREE.CircleGeometry(0.82, 22), steel); potBase.rotation.x = -Math.PI / 2; potBase.position.y = 0.02; pot.add(potBase);
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.86, 22), M("#d8582a", { roughness: 0.3 })); soup.rotation.x = -Math.PI / 2; soup.position.y = 1.1; pot.add(soup);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.2), steel); h.position.set(sx * 1.08, 1.05, 0); pot.add(h); }
  const pan = cyl(scene, 0.6, 0.25, [-2.4, 3.25, -3.7], "y", M("#2a2a2c", { metalness: 0.5 }), 16); void pan; box(scene, [1.4, 0.1, 0.18], [-1.3, 3.3, -3.7], M("#2a2a2c"));
  if (p.steam) { const s = vfx.get("steam")({ pos: [-4.6, 4.3, -3.7], size: 0.9, rate: 1 }, p.seed); scene.add(s.object); fx.push(s); }
  // on the counter: cash register, pie case, napkins, sauce bottles, a bell
  const reg = new THREE.Group(); reg.position.set(4.6, 3.0, -3.6); scene.add(reg); box(reg, [1.4, 0.9, 1.2], [0, 0.45, 0], M("#3a3a3e", { metalness: 0.4 })); const rs = box(reg, [1.1, 0.5, 0.1], [0, 1.1, -0.3], M("#9ad8a8", { emissive: "#3a8a5a", emissiveIntensity: 0.6 })); rs.rotation.x = -0.4;
  const caseM = new THREE.MeshStandardMaterial({ color: "#e8f4f8", transparent: true, opacity: 0.3, roughness: 0.05 }); box(scene, [2.4, 1.3, 1.2], [1.4, 3.65, -3.6], caseM); for (let k = 0; k < 3; k++) { const pie = cyl(scene, 0.35, 0.25, [0.7 + k * 0.7, 3.15, -3.6], "y", M(["#d89a4a", "#c84a6a", "#f2e8c8"][k]), 14); void pie; }
  for (const x of [-8.4, -6.2, 0.6, 3]) { box(scene, [0.4, 0.4, 0.3], [x, 3.2, -3.1], chrome); cyl(scene, 0.12, 0.6, [x + 0.45, 3.3, -3.1], "y", M("#c81e1e"), 8); cyl(scene, 0.12, 0.6, [x + 0.75, 3.3, -3.1], "y", M("#f2c230"), 8); }
  // behind the counter: back counter, shelves of jars and cans, hanging pans, the menu board, a fridge, the hood
  box(scene, [18, 3.0, 1.6], [0, 1.5, -10.1], M("#e8e4dc", { roughness: 0.6 })); box(scene, [18.2, 0.25, 1.8], [0, 3.1, -10.1], M("#9aa0a8", { metalness: 0.6, roughness: 0.3 }));
  const tl = tileWall(); tl.repeat.set(4, 1); plane(scene, 18, 3.6, [0, 5.0, -10.98], MT(tl));
  for (const y of [7.2, 8.8]) { box(scene, [11, 0.18, 1.0], [-4.3, y, -10.5], M("#8a5a32")); for (let x = -9.5; x < 0.9; x += 0.55) { const k = r(); if (k < 0.45) { const j = cyl(scene, 0.22, 0.55 + r() * 0.3, [x, y + 0.4, -10.5], "y", new THREE.MeshStandardMaterial({ color: ["#e8a040", "#c84030", "#7aa040", "#e8d8a0"][Math.floor(r() * 4)], transparent: true, opacity: 0.85, roughness: 0.2 }), 10); void j; } else if (k < 0.8) cyl(scene, 0.2, 0.5, [x, y + 0.34, -10.5], "y", M(["#c8302a", "#2a6ac8", "#f2c230", "#3a9a4a"][Math.floor(r() * 4)], { metalness: 0.4 }), 10); } }
  box(scene, [6.6, 0.12, 0.12], [-4, 9.8, -9.6], M("#3a3a3e", { metalness: 0.6 }));
  for (let k = 0; k < 5; k++) { const x = -6.8 + k * 1.4; cyl(scene, 0.03, 0.6, [x, 9.5, -9.6], "y", M("#3a3a3e"), 4); const pn = cyl(scene, 0.45 - k * 0.04, 0.12, [x, 8.9, -9.5], "z", M(k % 2 ? "#b87a4a" : "#3a3a3e", { metalness: 0.6, roughness: 0.3 }), 16); void pn; }
  const mb = menuBoard(); box(scene, [8, 5, 0.2], [6.5, 7.4, -10.9], [M("#8a5a32"), M("#8a5a32"), M("#8a5a32"), M("#8a5a32"), MT(mb), M("#8a5a32")]);
  box(scene, [3.6, 8.6, 3.2], [-12.2, 4.3, -9.2], M("#e8ecee", { metalness: 0.3, roughness: 0.35 })); box(scene, [0.12, 2.4, 0.12], [-10.7, 5.6, -7.55], chrome);
  box(scene, [0.12, 1.4, 0.12], [-10.7, 2.2, -7.55], chrome); box(scene, [3.6, 0.06, 0.06], [-12.2, 3.4, -7.58], M("#b8bcc0"), { cast: false });
  for (let k = 0; k < 5; k++) { const mg = box(scene, [0.5 + r() * 0.3, 0.5 + r() * 0.3, 0.05], [-13.0 + r() * 1.6, 5 + r() * 2.5, -7.56], M(["#f2c230", "#e84a6a", "#4a8ae8", "#3ab86a"][k % 4]), { cast: false }); void mg; }
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.6, 1.6, 4), M("#b8bec6", { metalness: 0.7, roughness: 0.3 })); hood.rotation.y = Math.PI / 4; hood.position.set(-3.5, 9.6, -5.6); scene.add(hood);
  box(scene, [1.0, 1.6, 1.0], [-3.5, 10.6, -5.6], M("#b8bec6", { metalness: 0.7 }));
  // booths on the left wall: red seats, a table with a checked cloth, napkins, sauces
  const check = tex("check", 256, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? "#c8302a" : "#f8f4ec"; g.fillRect(x, y, 32, 32); } });
  for (const z of [5, -1]) {
    for (const dz of [-2.6, 2.6]) { box(scene, [4.4, 1.9, 1.4], [-11.2, 0.95, z + dz], red); box(scene, [4.4, 2.8, 0.6], [-11.2, 2.9, z + dz * 1.15], red); box(scene, [4.4, 0.15, 0.6], [-11.2, 4.35, z + dz * 1.15], chrome); }
    box(scene, [4.0, 0.2, 2.8], [-11.4, 3.0, z], MT(check)); cyl(scene, 0.2, 2.9, [-11.4, 1.5, z], "y", chrome, 8);
    box(scene, [0.5, 0.45, 0.3], [-12.6, 3.32, z], chrome); cyl(scene, 0.11, 0.55, [-12.6, 3.38, z + 0.5], "y", M("#c81e1e"), 8);
    const pl = cyl(scene, 0.45, 0.06, [-10.8, 3.13, z + 0.4], "y", M("#f8f8f8"), 16); void pl;
  }
  // the right side: the family's own table, the high chair in the back corner, toys on a rug
  cyl(scene, 1.8, 0.15, [9, 3.0, 4], "y", M("#a8743e", { roughness: 0.6 }), 20); cyl(scene, 0.2, 3, [9, 1.5, 4], "y", M("#6a4a2a"), 8);
  for (const a of [0.6, 1.55, 2.5]) { const cx = 9 + Math.cos(a) * 2.8, cz = 4 + Math.sin(a) * 2.8; box(scene, [1.6, 0.15, 1.6], [cx, 1.9, cz], M("#8a5a32")); for (const [lx, lz] of [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]]) box(scene, [0.12, 1.9, 0.12], [cx + lx, 0.95, cz + lz], M("#6a4a2a")); const b = box(scene, [1.6, 1.8, 0.15], [cx + Math.cos(a) * 0.8, 2.9, cz + Math.sin(a) * 0.8], M("#8a5a32")); b.rotation.y = -a + Math.PI / 2; }
  const hc = new THREE.Group(); hc.position.set(11.6, 0, -7.6); hc.rotation.y = -Math.PI / 4; scene.add(hc);
  const hw = M("#f4f0e6", { roughness: 0.5 }), hp = M("#f4a0c0", { roughness: 0.5 });
  for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) { const l = box(hc, [0.18, 4.4, 0.18], [lx * 0.85, 2.2, lz * 0.85], hw); l.rotation.set(lz * 0.08, 0, -lx * 0.08); }
  box(hc, [1.7, 0.2, 1.7], [0, 4.3, 0], hw); box(hc, [1.7, 1.8, 0.18], [0, 5.3, -0.8], hw); box(hc, [0.18, 0.9, 1.6], [-0.85, 4.8, 0], hw); box(hc, [0.18, 0.9, 1.6], [0.85, 4.8, 0], hw);
  box(hc, [2.2, 0.14, 1.2], [0, 5.2, 1.1], hp); box(hc, [1.5, 0.12, 1.4], [0, 4.45, 0], hp); box(hc, [1.6, 0.1, 0.1], [0, 1.0, 0.85], hw);
  // the baby's corner: a star mobile over the high chair, a toy shelf, her photo, a growth chart
  const yel = new THREE.MeshStandardMaterial({ color: "#ffd84a", emissive: "#ffb820", emissiveIntensity: 0.3 }), blu = M("#7ab8f0");
  cyl(scene, 0.03, 1.6, [11.6, Hc - 0.8, -7.6], "y", M("#ffffff"), 4); box(scene, [2.6, 0.06, 0.06], [11.6, Hc - 1.6, -7.6], M("#ffffff")); box(scene, [0.06, 0.06, 2.6], [11.6, Hc - 1.6, -7.6], M("#ffffff"));
  for (const [dx, dz, k] of [[-1.3, 0, 0], [1.3, 0, 1], [0, -1.3, 2], [0, 1.3, 3]] as const) {
    cyl(scene, 0.015, 0.9, [11.6 + dx, Hc - 2.05, -7.6 + dz], "y", M("#ffffff"), 3);
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, rr = i % 2 ? 0.16 : 0.36; i ? sh.lineTo(Math.sin(a) * rr, Math.cos(a) * rr) : sh.moveTo(0, rr); }
    const st = new THREE.Mesh(k % 2 ? new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }) : new THREE.SphereGeometry(0.26, 10, 8), k % 2 ? yel : blu); st.position.set(11.6 + dx, Hc - 2.6, -7.6 + dz); scene.add(st);
  }
  box(scene, [4.2, 0.18, 0.9], [11.4, 6.6, -10.5], M("#f4f0e6"));
  for (let k = 0; k < 5; k++) box(scene, [0.55, 0.55, 0.55], [9.8 + k * 0.8, 7.0, -10.5], M(["#ff8ac8", "#7ab8f0", "#ffd84a", "#8ad88a", "#c89af0"][k]), { rot: [0, k * 0.4, 0] });
  const duck = new THREE.Group(); duck.position.set(13.0, 6.7, -10.4); scene.add(duck); { const dm = M("#ffd84a"); const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), dm); b1.scale.set(1.2, 0.8, 1); b1.position.y = 0.3; duck.add(b1); const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), dm); b2.position.set(0.25, 0.68, 0); duck.add(b2); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6), M("#ff8a2a")); bk.rotation.z = -Math.PI / 2; bk.position.set(0.5, 0.66, 0); duck.add(bk); }
  const babyPic = tex("babypic", 256, 256, (g, w, h) => { g.fillStyle = "#fde4f0"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2cfb0"; g.fillRect(78, 60, 100, 100); g.fillStyle = "#5a3a24"; g.fillRect(110, 46, 36, 18); g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(108, 105, 7, 0, 7); g.arc(148, 105, 7, 0, 7); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 12, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = "#f8b8d0"; g.fillRect(70, 160, 116, 70); g.strokeStyle = "#ffffff"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.fillStyle = "#e84a8a"; g.font = "900 28px Poppins, Arial Black"; g.textAlign = "center"; g.fillText("1st BIRTHDAY", w / 2, 30); });
  box(scene, [2.0, 2.0, 0.12], [11.6, 8.8, -10.92], M("#f4a0c0")); plane(scene, 1.7, 1.7, [11.6, 8.8, -10.85], MT(babyPic));
  const chart = tex("growth", 128, 640, (g, w, h) => { const cs = ["#ff8a8a", "#ffc84a", "#ffe84a", "#8ad88a", "#7ab8f0", "#c89af0"]; cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / 6, w, h / 6 + 1); }); g.fillStyle = "#ffffff"; for (let y = 20; y < h; y += 40) g.fillRect(0, y, 36, 4); g.fillStyle = "#2a2a2a"; g.font = "700 22px Poppins"; g.fillText("JAX", 52, 170); g.fillText("BABY", 46, 520); g.fillRect(40, 175, 80, 3); g.fillRect(40, 525, 80, 3); });
  plane(scene, 0.9, 5, [W / 2 - 0.08, 3.6, -9.6], MT(chart), -Math.PI / 2);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), M("#7ab8d8", { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(9.4, 0.02, -5.6); scene.add(rug);
  for (let k = 0; k < 6; k++) box(scene, [0.6, 0.6, 0.6], [8 + r() * 3, 0.3 + (k > 4 ? 0.6 : 0), -6.5 + r() * 2.5], M(["#e84a4a", "#4a8ae8", "#f2c230", "#3ab86a", "#ff8ac8", "#a04ae8"][k]), { rot: [0, r() * 3, 0] });
  const ted = new THREE.Group(); ted.position.set(12.6, 0, -4.2); scene.add(ted); const tm = M("#b07a4a", { roughness: 0.95 });
  for (const [x, y, z, s] of [[0, 0.7, 0, 0.7], [0, 1.6, 0, 0.5], [-0.35, 2.0, 0, 0.18], [0.35, 2.0, 0, 0.18], [-0.6, 0.9, 0.2, 0.25], [0.6, 0.9, 0.2, 0.25]] as const) { const b = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 10), tm); b.position.set(x, y, z); b.castShadow = true; ted.add(b); }
  // the right wall: the old photo of the two inventors, the FOUNDER VANISHES clipping, the family photo, the wall that will crack
  const frame = (pos: [number, number, number], w: number, h: number, t: THREE.Texture, color = "#5a3a22") => { box(scene, [0.15, h + 0.4, w + 0.4], [pos[0] - 0.05, pos[1], pos[2]], M(color)); plane(scene, w, h, [pos[0] - 0.14, pos[1], pos[2]], MT(t, { roughness: 0.6 }), -Math.PI / 2); };
  frame([W / 2, 6.6, -3], 3.2, 2.5, oldPhoto());
  frame([W / 2, 6.4, 1.4], 2.2, 2.8, clipping(), "#2a2a2e");
  const fam = tex("fam", 512, 400, (g, w, h) => { g.fillStyle = "#8ac8e8"; g.fillRect(0, 0, w, h); g.fillStyle = "#6aa84a"; g.fillRect(0, h * 0.7, w, h * 0.3); const ppl: [number, string, number][] = [[110, "#8a3a26", 1.3], [210, "#2a7a7a", 1], [300, "#1e1e22", 0.85], [380, "#6a4a32", 1], [250, "#f4b8c8", 0.5]]; for (const [x, c, s] of ppl) { g.fillStyle = c; g.fillRect(x - 30 * s, h * 0.7 - 110 * s, 60 * s, 80 * s); g.fillStyle = "#e8b896"; g.fillRect(x - 22 * s, h * 0.7 - 160 * s, 44 * s, 46 * s); } g.strokeStyle = "#f8f0e0"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); });
  frame([W / 2, 6.6, 7.4], 3.0, 2.3, fam, "#c8a040");
  const crackT = tex("dcrack", 512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const rr = rng(77); g.strokeStyle = "#1a1410"; g.lineCap = "round"; for (let k = 0; k < 9; k++) { let x = w / 2, y = h / 2, a = (k / 9) * Math.PI * 2 + rr() * 0.4; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 12; j++) { a += (rr() - 0.5) * 0.8; x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineTo(x, y); if (rr() < 0.25) { g.stroke(); g.lineWidth *= 0.75; g.beginPath(); g.moveTo(x, y); } } g.stroke(); } g.fillStyle = "rgba(60,50,40,0.5)"; g.beginPath(); g.arc(w / 2, h / 2, 40, 0, 7); g.fill(); });
  const crackM = new THREE.MeshBasicMaterial({ map: crackT, transparent: true, opacity: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const crack = plane(scene, 6, 6, [W / 2 - 0.12, 5, 6], crackM, -Math.PI / 2);
  // ceiling: pendant lamps, a fan, a clock; a plant by the door; a poster
  const lampMats: THREE.MeshStandardMaterial[] = [], lights: THREE.PointLight[] = [];
  for (const [x, z] of [[-7, -2], [0, -2], [7, -2], [-9, 3], [9, 3]] as const) {
    cyl(scene, 0.03, 2.2, [x, Hc - 1.1, z], "y", M("#1a1a1a"), 4);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.8, 16, 1, true), M("#2a6a5a", { side: THREE.DoubleSide })); shade.position.set(x, Hc - 2.4, z); scene.add(shade);
    const bm = new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffd890", emissiveIntensity: 3 }); lampMats.push(bm);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), bm); b.position.set(x, Hc - 2.75, z); scene.add(b);
  }
  for (const [x, z] of [[-4, -1], [6, 1], [-10, 4]] as const) { const l = new THREE.PointLight("#ffd8a0", 22, 22, 1.6); l.position.set(x, Hc - 3.2, z); scene.add(l); lights.push(l); }
  ceilingFan(scene, [0, Hc, 4]);
  wallClock(scene, [-W / 2 + 0.2, 8.2, -5], 90, 6, 40, 1.0);
  const pot2 = cyl(scene, 0.8, 1.6, [12.6, 0.8, 9.4], "y", M("#a05a3a"), 12); void pot2; for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.6, 5), M("#3a8a3a")); lf.position.set(12.6 + Math.cos(k) * 0.4, 2.6, 9.4 + Math.sin(k) * 0.4); lf.rotation.set(Math.sin(k) * 0.5, 0, Math.cos(k) * 0.5); scene.add(lf); }
  const poster = tex("poster", 384, 512, (g, w, h) => { g.fillStyle = "#1a2a4a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4a7a"; g.font = "900 54px Poppins, Arial Black"; g.textAlign = "center"; g.fillText("RANK", w / 2, 90); g.fillText("DAY", w / 2, 150); g.fillStyle = "#4fe0ff"; g.font = "900 120px Poppins, Arial Black"; g.fillText("000", w / 2, 320); g.fillStyle = "#ffffff"; g.font = "700 30px Poppins, Arial"; g.fillText("EVERY NUMBER", w / 2, 400); g.fillText("COUNTS", w / 2, 440); });
  box(scene, [0.1, 3.6, 2.7], [-W / 2 + 0.12, 6.2, 1.6], MT(poster), { cast: false });
  box(scene, [0.1, 2.4, 3.6], [-W / 2 + 0.12, 6.4, 7.6], MT(tex("emp", 512, 340, (g, w, h) => { g.fillStyle = "#f8f0d8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a2a2a"; g.font = "900 40px Poppins, Arial Black"; g.textAlign = "center"; g.fillText("EMPLOYEE OF THE MONTH", w / 2, 60); g.fillStyle = "#e0a878"; g.fillRect(w / 2 - 60, 90, 120, 120); g.fillStyle = "#1a1a1a"; g.fillRect(w / 2 - 30, 130, 14, 14); g.fillRect(w / 2 + 16, 130, 14, 14); g.fillRect(w / 2 - 30, 175, 60, 8); g.font = "900 46px Poppins, Arial Black"; g.fillStyle = "#2a2a2a"; g.fillText("DAD", w / 2, 280); g.font = "700 26px Poppins"; g.fillText("(EVERY MONTH)", w / 2, 315); })), { cast: false });
  fx.push({ object: new THREE.Group(), update: (f: number) => {
    const c = Math.max(0, Math.min(1, val(p.crack, f, 0)));
    crack.visible = c > 0.01; crack.scale.setScalar(0.2 + 0.8 * c); crackM.opacity = Math.min(1, c * 1.5);
    const lv = Math.max(0, val(p.lamps, f, 1));
    for (const m of lampMats) m.emissiveIntensity = 3 * lv; for (const l of lights) l.intensity = 22 * lv;
  } });
  return fx;
};

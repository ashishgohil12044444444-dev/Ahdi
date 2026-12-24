// The grandma story, part 1: the maternity room, Jeanne's house (kitchen and living room), her yard at the top of a mountain
// village, and the cellar under it. Floors at y = 0, units are studs (a person is 5.2 tall). Plain daylight materials.
//
// hospital: room x -12..12, z -10..10, ceiling 10. The bed's head is on the back wall: mattress x -6.5..-1.5, z -9..-1 (top y 2.6),
//   so a mother sitting up in it is at (-4, -6) facing +Z. Visitor chair (seat 1.55) at (1.5, -3) facing -X. Bassinet at (-8.6, -2).
//   Window on the back wall x 2..8; door on the right wall (x 12, z 2..6); wall clock (6, 8, -9.9).
// grannyHouse: one room x -20..20, z -11..11, ceiling 10. KITCHEN on the left: stove with four burners at x -17..-13 on the back
//   wall (hob top y 3.0), counter and sink x -12..-4 (top 3.0), the window over the sink x -10..-6 (y 4..8) showing the yard,
//   fridge at x -19 z -4. Kitchen table at (-9, 1) (top x -12..-6, z -1..3, y 2.95); chairs at (-9, -1.9) facing +Z, (-9, 3.9)
//   facing -Z, (-13.2, 1) facing +X and (-4.8, 1) facing -X. LIVING ROOM on the right: TV on a low cabinet at (10, -10.2) (screen
//   centre y 4.2), couch (param `couch`) at (10, -1) facing -Z, seat top 1.6; armchair (3.5, -4) facing +X; coffee table (10, -5.5);
//   play mat at (4, 5) with stuffed toys; window on the right wall (x 20, z -6..0) whose sun lands on the TV (`glare` 0..1).
// grannyYard: Jeanne's stone house faces +Z on z = -20 (x -24..14), the kitchen window at x -8..-4 (sill y 3.4, top 7.6) with two
//   shutters (`shutterL`, `shutterR`: 0 shut, 1 open; numbers or keys); the door at x 4..7; the cellar's slanted doors at x 9..13
//   (`cellar` 0..1 open). Patio z -20..-14 by the door, a little table with two chairs at (10, -16).
//   THE WELL at (-10, -6): stone ring r 2.2 (rim top y 2.7), two posts and a little roof, pulley wheel at (-10, 7.4, -6); its rope
//   comes down to the bucket (a "thing") and goes out sideways to whoever pulls. Gravel courtyard x -26..0, z -14..12 with
//   `leaves` (count) and the chicken run at (-20, -12). Strawberry patch x 2..22, z -10..12: `patch` 0..1 fills it from x = 2.
//   The shed faces +X at x -22, z 14..20 (door at x -19.5, z 17), gas cylinders inside. Clothesline z 14 from x 4 to 22 with
//   `clothes` items on it (0..30). Family table (`feast`) along X at (-12, 4): x -19..-5, seats at z 1.8 and 6.2 (8 places).
//   Pallet scale (`scale`) at (6, -8). Front fence at z 26 with the gate at x -3..3 (`gate` 0..1 open); neighbour's fence on x = -28.
//   Mountains all round; the village roofs step down the hill beyond the front fence.
// cellar: stone vault x -10..10, z -8..8, ceiling 8. Stairs down from the right (x 6..10, z -8..-2). Shelves on the back wall x -9..7
//   (four levels, each labelled with an age), the vitrine at (-8, 3) with the bunny, a workbench with the notebook at (6, 4), the
//   gift pile at (-7, -5). Ceiling pulleys at (-4, 7.4, 0) and (2, 7.4, 0) with a rope up the shaft at (2, 8, 0).
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, canvasTex, cyl, grime, M, sign } from "./trainKit";
import { tree, wallClock } from "./school";
import { MT, plane, tex } from "./heartbeatSets";
import { diningChair, disc, grassTex, gravelTex, group, ico, rugTex, tiles, val, wallpaper, woodPlanks } from "./fallsSets";

type Key = { f: number; v: number; ease?: string };
type Num = number | Key[];
const d2r = Math.PI / 180;
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
const anim = (fn: (f: number) => void): Vfx => ({ object: new THREE.Group(), update: (f: number) => fn(f) });

// ---------------------------------------------------------------- shared pieces
export const stoneTex = (base = "#b8ab98", key = "a") => tex("stone" + base + key, 512, 512, (g, w, h) => {
  g.fillStyle = "#8a7e6e"; g.fillRect(0, 0, w, h); const r = rng(9), c = new THREE.Color(base);
  for (let y = 0, row = 0; y < h; y += 44, row++) for (let x = row % 2 ? -40 : 0; x < w; x += 70 + r() * 30) {
    g.fillStyle = new THREE.Color().copy(c).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.14).getStyle();
    g.beginPath(); g.roundRect(x + 3, y + 3, 64 + r() * 26, 38, 9); g.fill();
  }
  grime(g, w, h, 4, 0.35, false);
});
export const roofTex = (base = "#b8583a") => tex("roof" + base, 512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(3), c = new THREE.Color(base);
  for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = row % 2 ? -24 : 0; x < w; x += 48) { g.fillStyle = new THREE.Color().copy(c).offsetHSL(0, 0, (r() - 0.5) * 0.1).getStyle(); g.beginPath(); g.roundRect(x + 2, y, 44, 30, [0, 0, 18, 18]); g.fill(); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + 2, y + 26, 44, 4); }
});
const snowCap = M("#f4f6fa", { roughness: 0.9, flatShading: true });
/** a ring of mountains: flat-shaded cones with snow on the tops */
export const mountains = (parent: THREE.Object3D, seed: number, c: [number, number], r0: number, r1: number, n = 14, y = -20, snow = 0.32, rock = "#7a8a7a") => {
  const r = rng(seed), mats = [M(rock, { flatShading: true, roughness: 0.95 }), M(new THREE.Color(rock).offsetHSL(0, -0.05, -0.06).getStyle(), { flatShading: true, roughness: 0.95 })];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + r() * 0.3, d = r0 + r() * (r1 - r0), h = 90 + r() * 120, w = 70 + r() * 70;
    const m = new THREE.Mesh(new THREE.ConeGeometry(w, h, 6 + Math.floor(r() * 3), 1), mats[k % 2]); m.position.set(c[0] + Math.cos(a) * d, y + h / 2, c[1] + Math.sin(a) * d); m.rotation.y = r() * 3; parent.add(m);
    if (snow > 0) { const s = new THREE.Mesh(new THREE.ConeGeometry(w * snow, h * snow, m.geometry.parameters.radialSegments, 1), snowCap); s.position.set(m.position.x, y + h - (h * snow) / 2 + 0.5, m.position.z); s.rotation.y = m.rotation.y; s.scale.setScalar(1.02); parent.add(s); }
  }
};
/** a pitched roof over x0..x1 (ridge along X), eaves at y, depth d centred on z */
export const roof = (parent: THREE.Object3D, x0: number, x1: number, z: number, d: number, y: number, rise: number, mat: THREE.Material) => {
  const half = d / 2 + 0.8, len = Math.hypot(half, rise), a = Math.atan2(rise, half);
  for (const s of [-1, 1]) { const m = box(parent, [x1 - x0 + 1.6, 0.35, len], [(x0 + x1) / 2, y + rise / 2, z + (s * half) / 2], mat); m.rotation.x = s * a; }
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, rise); sh.closePath();
  for (const x of [x0, x1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), M("#c8bca8", { side: THREE.DoubleSide })); gm.rotation.y = Math.PI / 2; gm.position.set(x, y, z); parent.add(gm); }
};
/** a little stone village house facing +Z (front at z), with a tiled roof, two shuttered windows and a door */
export const cottage = (parent: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, yaw: number, seed: number, wall = "#d8c8a8", roofC = "#b8583a", shut = "#3a7a5a") => {
  const g = group(parent, [x, 0, z], yaw), r = rng(seed);
  box(g, [w, h, d], [0, h / 2, -d / 2], MT(rep(stoneTex(wall, "c" + (seed % 3)), w / 8, h / 8)));
  roof(g, -w / 2, w / 2, -d / 2, d, h, d * 0.42, MT(rep(roofTex(roofC), w / 6, 2)));
  const wm = M("#2a3a4a", { roughness: 0.2, metalness: 0.2 }), sm = M(shut), fr = M("#f2eee4");
  for (const sx of [-w * 0.27, w * 0.27]) { box(g, [2.2, 2.6, 0.1], [sx, h * 0.55, 0.02], wm); box(g, [2.6, 0.25, 0.4], [sx, h * 0.55 - 1.4, 0.15], fr); for (const s of [-1, 1]) box(g, [1.1, 2.6, 0.12], [sx + s * 1.7, h * 0.55, 0.08], sm); }
  if (r() < 0.9) { box(g, [1.8, 3.6, 0.12], [0, 1.8, 0.03], M(["#6a3a22", "#2a4a6a", "#5a2a2a"][seed % 3])); box(g, [2.2, 0.3, 0.6], [0, 3.8, 0.2], fr); }
  if (r() < 0.6) { box(g, [1.2, 2.4, 1.2], [w * 0.3, h + d * 0.3, -d * 0.6], MT(rep(stoneTex("#a89a88", "ch"), 0.3, 0.4))); }
  for (let k = 0; k < 3; k++) { const fl = box(g, [0.7, 0.5, 0.5], [-w * 0.27 + k * 0.7 - 0.7, h * 0.55 - 1.0, 0.35], M(["#e84a6a", "#f2c230", "#e87a2a"][k])); void fl; }
  return g;
};
/** wooden picket fence along a line, with an optional gap */
export const fence = (parent: THREE.Object3D, a: [number, number], b: [number, number], color = "#e8e0d0", h = 3.0, gap?: [number, number]) => {
  const m = M(color, { roughness: 0.8 }), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), g = group(parent, [a[0], 0, a[1]], yaw);
  for (let t = 0.4; t < L; t += 0.9) { if (gap && t > gap[0] && t < gap[1]) continue; box(g, [0.5, h, 0.18], [0, h / 2, t], m); }
  for (const y of [h * 0.3, h * 0.75]) {
    if (!gap) box(g, [0.15, 0.3, L], [-0.18, y, L / 2], m);
    else { box(g, [0.15, 0.3, gap[0]], [-0.18, y, gap[0] / 2], m); box(g, [0.15, 0.3, L - gap[1]], [-0.18, y, (L + gap[1]) / 2], m); }
  }
  return g;
};
const pot = (parent: THREE.Object3D, x: number, z: number, y: number, flower: string, s = 1) => { disc(parent, 0.4 * s, 0.7 * s, [x, y + 0.35 * s, z], M("#c8643a"), 12, 0.5 * s); ico(parent, 0.55 * s, [x, y + 1.0 * s, z], M("#3f8a3a"), 1); for (let k = 0; k < 4; k++) ico(parent, 0.16 * s, [x + Math.cos(k * 1.6) * 0.35 * s, y + 1.25 * s, z + Math.sin(k * 1.6) * 0.35 * s], M(flower), 0); };
const frame = (parent: THREE.Object3D, w: number, h: number, pos: [number, number, number], yaw: number, art: string, seed: number) => {
  const g = group(parent, pos, yaw); box(g, [w + 0.3, h + 0.3, 0.12], [0, 0, 0], M("#6a4024"));
  const t = tex("art" + art + seed, 256, 256, (c, W, H) => { const r = rng(seed); c.fillStyle = art; c.fillRect(0, 0, W, H); for (let k = 0; k < 5; k++) { c.fillStyle = ["#f2c230", "#e84a6a", "#3a8a5a", "#4a7ab8", "#f4f0e8"][k]; c.beginPath(); c.arc(r() * W, r() * H, 20 + r() * 50, 0, 7); c.fill(); } });
  plane(g, w, h, [0, 0, 0.07], MT(t)); return g;
};
/** a window opening showing a painted view, with a white frame (on a wall facing +Z, centred at x, y) */
const viewWindow = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, view: THREE.Texture, yaw = 0) => {
  const g = group(parent, [x, y, z], yaw);
  plane(g, w, h, [0, 0, 0.02], new THREE.MeshStandardMaterial({ map: view, emissive: "#ffffff", emissiveMap: view, emissiveIntensity: 0.6, roughness: 0.4 }));
  const wf = M("#f8f6f0", { roughness: 0.5 });
  for (const [sx, sy, px, py] of [[w + 0.6, 0.3, 0, -h / 2], [w + 0.6, 0.3, 0, h / 2], [0.3, h, -w / 2, 0], [0.3, h, w / 2, 0], [0.16, h, 0, 0]] as const) box(g, [sx, sy, 0.3], [px, py, 0.12], wf);
  box(g, [w + 1.0, 0.25, 0.9], [0, -h / 2 - 0.1, 0.4], wf); return g;
};
const yardView = () => tex("yardView", 1024, 640, (g, w, h) => { // the yard seen from the kitchen: the well, strawberries, mountains
  const sky = g.createLinearGradient(0, 0, 0, h * 0.5); sky.addColorStop(0, "#5a9ae0"); sky.addColorStop(1, "#d8e8f4"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "#8a9a8a"; g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(180, h * 0.18); g.lineTo(380, h * 0.46); g.lineTo(560, h * 0.12); g.lineTo(800, h * 0.44); g.lineTo(w, h * 0.22); g.lineTo(w, h * 0.55); g.lineTo(0, h * 0.55); g.fill();
  g.fillStyle = "#f4f6fa"; for (const [x, y] of [[180, 0.18], [560, 0.12], [w, 0.22]] as const) { g.beginPath(); g.moveTo(x - 50, h * (y + 0.09)); g.lineTo(x, h * y); g.lineTo(x + 50, h * (y + 0.09)); g.fill(); }
  g.fillStyle = "#d8c8a8"; g.fillRect(0, h * 0.55, w, h * 0.45); g.fillStyle = "#5a9a3a"; g.fillRect(w * 0.55, h * 0.6, w * 0.45, h * 0.4);
  const r = rng(2); g.fillStyle = "#d82a2a"; for (let k = 0; k < 60; k++) { g.beginPath(); g.arc(w * 0.57 + r() * w * 0.42, h * 0.62 + r() * h * 0.36, 5, 0, 7); g.fill(); }
  g.fillStyle = "#9a8a78"; g.fillRect(w * 0.2, h * 0.62, 150, 90); g.fillStyle = "#6a4a2a"; g.fillRect(w * 0.2 + 10, h * 0.38, 12, 150); g.fillRect(w * 0.2 + 128, h * 0.38, 12, 150); g.fillStyle = "#b8583a"; g.beginPath(); g.moveTo(w * 0.2 - 20, h * 0.4); g.lineTo(w * 0.2 + 75, h * 0.28); g.lineTo(w * 0.2 + 170, h * 0.4); g.fill();
});

// ---------------------------------------------------------------- hospital
export type HospitalParams = { seed: number; mom: boolean };
export const HOSPITAL_DEFAULTS: HospitalParams = { seed: 3, mom: true };
export const buildHospital = (scene: THREE.Scene, p: HospitalParams): Vfx[] => {
  const W = 12, D = 10, H = 10;
  plane(scene, 2 * W, 2 * D, [0, 0, 0], MT(rep(tiles("#dfe6e4", "#d4dcda", 8, "#c4ccca", "hosp"), 3, 3), { roughness: 0.45 }), 0, -Math.PI / 2);
  plane(scene, 2 * W, 2 * D, [0, H, 0], M("#f4f6f4"), 0, Math.PI / 2);
  const wall = M("#cfe6de", { roughness: 0.8 }), rail = M("#f4f4f0");
  for (const [w, pos, yaw] of [[2 * W, [0, H / 2, -D], 0], [2 * W, [0, H / 2, D], Math.PI], [2 * D, [-W, H / 2, 0], Math.PI / 2], [2 * D, [W, H / 2, 0], -Math.PI / 2]] as const) {
    plane(scene, w, H, pos as unknown as [number, number, number], wall, yaw); const g = group(scene, [pos[0], 0, pos[2]], yaw); box(g, [w, 0.5, 0.2], [0, 0.25, 0.1], rail); box(g, [w, 0.3, 0.3], [0, 3.4, 0.15], rail);
  }
  for (let x = -9; x <= 9; x += 6) for (const z of [-5, 4]) box(scene, [3.6, 0.1, 1.2], [x, H - 0.05, z], M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.5 }), { cast: false });
  // the bed: frame, mattress, raised back, white sheets, a pale blue blanket, pillows, rails
  const bed = group(scene, [-4, 0, -5]), frm = M("#c8ccd2", { metalness: 0.4, roughness: 0.35 }), sheet = M("#f6f8f8", { roughness: 0.9 });
  box(bed, [5.2, 1.4, 8.6], [0, 1.2, 0], frm); box(bed, [4.8, 0.8, 8.2], [0, 2.2, 0], sheet); box(bed, [4.8, 3.2, 0.8], [0, 3.6, -3.6], sheet, { rot: [-0.35, 0, 0] });
  box(bed, [5.0, 0.5, 4.6], [0, 2.75, 1.8], M("#a8c8e8", { roughness: 0.95 })); box(bed, [3.4, 1.0, 1.2], [0, 4.6, -4.0], M("#ffffff", { roughness: 0.95 }), { rot: [-0.35, 0, 0] });
  box(bed, [5.4, 3.0, 0.3], [0, 2.4, -4.5], frm); box(bed, [5.4, 1.8, 0.3], [0, 1.8, 4.4], frm);
  for (const sx of [-2.75, 2.75]) box(bed, [0.12, 0.8, 4], [sx, 3.0, 0.5], frm);
  for (const sx of [-2.2, 2.2]) for (const sz of [-3.8, 3.8]) cyl(bed, 0.3, 0.3, [sx, 0.3, sz], "x", M("#2a2a2e"), 10);
  if (!p.mom) box(bed, [3, 1, 3], [0, 2.8, -1], sheet);
  // monitor on a pole, an IV stand, a side table with flowers and a water jug
  const mon = group(scene, [-8.6, 0, -8]); cyl(mon, 0.12, 6.4, [0, 3.2, 0], "y", frm); box(mon, [2.2, 1.6, 0.4], [0, 6.6, 0.2], M("#2a2a2e"));
  const scr = canvasTex(256, 192, (g, w, h) => { g.fillStyle = "#0a1a14"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3aff8a"; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < w; x += 4) { const ph = x % 80; g.lineTo(x, h * 0.45 - (ph > 30 && ph < 38 ? 50 : ph > 38 && ph < 44 ? -20 : 0)); } g.stroke(); g.fillStyle = "#3aff8a"; g.font = "900 40px Arial"; g.fillText("72", 20, h - 20); g.fillStyle = "#3ac8ff"; g.fillText("98", w - 80, h - 20); });
  plane(mon, 1.9, 1.3, [0, 6.6, 0.41], new THREE.MeshStandardMaterial({ map: scr, emissive: "#ffffff", emissiveMap: scr, emissiveIntensity: 0.8 }));
  const iv = group(scene, [0.4, 0, -8.6]); cyl(iv, 0.08, 7.5, [0, 3.75, 0], "y", frm); box(iv, [1.4, 0.1, 0.1], [0, 7.4, 0], frm); box(iv, [0.7, 1.0, 0.25], [0.4, 6.7, 0], M("#e8f4f8", { transparent: true, opacity: 0.7 }));
  for (let k = 0; k < 5; k++) box(iv, [0.12, 0.1, 1.0], [Math.cos(k * 1.26) * 0.6, 0.06, Math.sin(k * 1.26) * 0.6], frm, { rot: [0, k * 1.26, 0] });
  box(scene, [2.4, 2.6, 2.0], [1.2, 1.3, -6.6], M("#e8e4dc")); disc(scene, 0.3, 1.0, [0.6, 3.1, -6.6], M("#9ac8e8", { transparent: true, opacity: 0.7 }), 12);
  pot(scene, 1.6, -6.6, 2.6, "#f4a0c0", 1.1);
  // the bassinet: a clear tub on a trolley
  const bas = group(scene, [-8.6, 0, -1.6]); box(bas, [2.4, 2.4, 3.4], [0, 1.2, 0], frm); box(bas, [2.6, 1.3, 3.6], [0, 3.05, 0], M("#e8f4f8", { transparent: true, opacity: 0.55, roughness: 0.1 })); box(bas, [2.3, 0.3, 3.3], [0, 2.6, 0], M("#f8e8f0"));
  // the visitor chair, a window with blinds, the door, a clock, balloons
  const ch = diningChair(scene, "#7ab8a8"); ch.position.set(1.5, 0, -3); ch.rotation.y = -Math.PI / 2;
  const view = tex("hospView", 512, 384, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#7ab0e8"); s.addColorStop(1, "#e0ecf4"); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = "#8a9a8a"; g.beginPath(); g.moveTo(0, h * 0.7); g.lineTo(120, h * 0.3); g.lineTo(260, h * 0.62); g.lineTo(380, h * 0.25); g.lineTo(w, h * 0.6); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = "#f4f6fa"; g.beginPath(); g.moveTo(90, h * 0.38); g.lineTo(120, h * 0.3); g.lineTo(150, h * 0.38); g.fill(); g.beginPath(); g.moveTo(350, h * 0.33); g.lineTo(380, h * 0.25); g.lineTo(410, h * 0.33); g.fill(); });
  viewWindow(scene, 5, 6, -D + 0.05, 6, 4.4, view);
  for (let k = 0; k < 8; k++) box(scene, [6.2, 0.12, 0.08], [5, 8.0 - k * 0.22, -D + 0.5], M("#f2f2ee"), { cast: false });
  box(scene, [0.2, 7.2, 4.2], [W - 0.1, 3.6, 4], M("#a8c8c0")); box(scene, [0.3, 0.2, 0.8], [W - 0.25, 3.6, 2.6], M("#c8ccd2", { metalness: 0.6 }));
  wallClock(scene, [6, 8, -D + 0.1], 0, 4, 52);
  for (const [x, c] of [[-1.6, "#f4a0c0"], [-0.8, "#a8d8f8"], [-1.2, "#f8e070"]] as const) { const b = ico(scene, 0.7, [x, 7.4 + Math.abs(x) * 0.4, -6.6], M(c, { roughness: 0.3 }), 2); b.scale.set(1, 1.2, 1); cyl(scene, 0.01, 4.5, [x * 0.5 + 0.4, 5.0, -6.6], "y", M("#ffffff")); }
  sign(scene, ["IT'S A BABY!"], [-4, 8.2, -D + 0.1], 6, 1.0, { bg: "#f8e8f0", fg: "#e84a8a" });
  return [];
};

// ---------------------------------------------------------------- Jeanne's house: kitchen + living room
export type HouseParams = { seed: number; couch: boolean; glare: Num; plates: boolean; mat: boolean; jar: boolean };
export const HOUSE_DEFAULTS: HouseParams = { seed: 6, couch: true, glare: 0, plates: false, mat: true, jar: true };
export const buildGrannyHouse = (scene: THREE.Scene, p: HouseParams): Vfx[] => {
  const W = 20, D = 11, H = 10, out: Vfx[] = [];
  plane(scene, 2 * W, 2 * D, [0, 0, 0], MT(rep(woodPlanks("#a87444", 3), 5, 3), { roughness: 0.6 }), 0, -Math.PI / 2);
  plane(scene, 20, 2 * D, [-10, 0.02, 0], MT(rep(tiles("#e8d8b8", "#c86a4a", 10, "#a89a88", "kitch"), 3, 3), { roughness: 0.5 }), 0, -Math.PI / 2);
  plane(scene, 2 * W, 2 * D, [0, H, 0], M("#f4ecdc"), 0, Math.PI / 2);
  for (let x = -18; x <= 18; x += 6) box(scene, [0.8, 0.7, 2 * D], [x, H - 0.35, 0], M("#7a5032"));
  const wp = MT(rep(wallpaper("#f0dcc0", "rgba(160,90,70,0.2)", "granny"), 4, 1)), wpK = MT(rep(tiles("#f4f0e6", "#e8e2d4", 8, "#d8d0c0", "kwall"), 3, 1.5));
  for (const [w, pos, yaw, m] of [[2 * W, [0, H / 2, -D], 0, wp], [2 * W, [0, H / 2, D], Math.PI, wp], [2 * D, [-W, H / 2, 0], Math.PI / 2, wpK], [2 * D, [W, H / 2, 0], -Math.PI / 2, wp]] as const) {
    plane(scene, w, H, pos as unknown as [number, number, number], m, yaw); const g = group(scene, [pos[0], 0, pos[2]], yaw); box(g, [w, 0.5, 0.2], [0, 0.25, 0.1], M("#7a5032"));
  }
  // KITCHEN: stove with burners and a hood, a counter with a sink, cupboards, the window over the sink, a fridge, shelves of jars
  const st = group(scene, [-15, 0, -D + 1.3]); box(st, [4.2, 3.0, 2.4], [0, 1.5, 0], M("#f4f0e8", { roughness: 0.4 })); box(st, [4.2, 0.12, 2.4], [0, 3.05, 0], M("#2a2a2e"));
  for (const [x, z] of [[-1, -0.5], [1, -0.5], [-1, 0.6], [1, 0.6]] as const) { cyl(st, 0.55, 0.1, [x, 3.15, z], "y", M("#3a3a40", { metalness: 0.5 }), 16); }
  for (let k = 0; k < 4; k++) cyl(st, 0.14, 0.2, [-1.5 + k, 2.4, 1.22], "z", M("#c8ccd2", { metalness: 0.6 }), 10);
  box(st, [3.4, 1.6, 0.1], [0, 1.2, 1.22], M("#2a2a2e", { roughness: 0.2 })); box(st, [4.6, 1.2, 2.4], [0, 8.6, -0.1], M("#c8ccd2", { metalness: 0.4 }), { rot: [0.15, 0, 0] });
  const pan = group(st, [1, 3.3, 0.6]); cyl(pan, 0.6, 0.25, [0, 0, 0], "y", M("#2a2a2e", { metalness: 0.5 }), 16); box(pan, [0.2, 0.12, 1.6], [0, 0.05, 1.2], M("#2a2a2e"));
  const ctr = group(scene, [-8, 0, -D + 1.3]); box(ctr, [8.4, 2.8, 2.4], [0, 1.4, 0], M("#8a5a32")); box(ctr, [8.6, 0.25, 2.6], [0, 2.95, 0], M("#e8e0d0", { roughness: 0.3 }));
  for (let k = 0; k < 4; k++) { box(ctr, [1.9, 2.3, 0.08], [-3.1 + k * 2.07, 1.4, 1.22], M("#9a6a3e")); box(ctr, [0.5, 0.12, 0.1], [-3.1 + k * 2.07, 2.2, 1.28], M("#d8b860", { metalness: 0.7 })); }
  box(ctr, [2.6, 0.2, 1.6], [0, 3.0, -0.1], M("#c8ccd2", { metalness: 0.6, roughness: 0.25 })); cyl(ctr, 0.08, 1.2, [0, 3.6, -0.9], "y", M("#c8ccd2", { metalness: 0.7 }), 8);
  viewWindow(scene, -8, 6.0, -D + 0.05, 4.0, 4.2, yardView());
  for (const s of [-1, 1]) box(scene, [2.1, 4.4, 0.15], [-8 + s * 3.2, 6.0, -D + 0.2], M("#3a7a5a"), { rot: [0, s * -0.9, 0] });
  for (const [x, w] of [[-15.5, 3.2], [-2.6, 2.6]] as const) { box(scene, [w, 3, 1.4], [x, 7.8, -D + 0.7], M("#9a6a3e")); }
  const sh = group(scene, [-W + 0.6, 0, -2]); box(sh, [0.8, 0.15, 6], [0, 6.0, 0], M("#7a5032")); box(sh, [0.8, 0.15, 6], [0, 7.6, 0], M("#7a5032"));
  for (let k = 0; k < 6; k++) { disc(sh, 0.32, 0.8, [0.1, 6.5, -2.4 + k * 0.95], M(["#c8302a", "#e8902a", "#7a3a8a", "#c8302a", "#f2c230", "#3a8a5a"][k], { roughness: 0.3 }), 12); disc(sh, 0.34, 0.14, [0.1, 6.95, -2.4 + k * 0.95], M("#f4e8d0"), 12); }
  for (let k = 0; k < 4; k++) disc(sh, 0.4, 0.9, [0.1, 8.1, -2 + k * 1.3], M(["#e8e0d0", "#4a7ab8", "#f4f0e8", "#d8b860"][k], { roughness: 0.4 }), 12);
  const fr = group(scene, [-W + 1.4, 0, -6.5]); box(fr, [2.6, 7.4, 2.6], [0, 3.7, 0], M("#f4f2ec", { roughness: 0.35 })); box(fr, [0.1, 0.2, 1.2], [1.32, 4.8, 0.6], M("#c8ccd2", { metalness: 0.7 }));
  for (let k = 0; k < 4; k++) box(fr, [0.05, 0.4, 0.4], [1.33, 6 - k * 0.5, -0.6 + (k % 2) * 0.5], M(["#f2c230", "#e84a6a", "#3ab86a", "#4a8ad8"][k]));
  // the kitchen table with a checked cloth, and its chairs
  const tb = group(scene, [-9, 0, 1]), tw = M("#8a5632", { roughness: 0.55 });
  box(tb, [6.2, 0.25, 4.2], [0, 2.83, 0], tw); for (const sx of [-2.7, 2.7]) for (const sz of [-1.7, 1.7]) box(tb, [0.35, 2.7, 0.35], [sx, 1.35, sz], tw);
  const cloth = tex("checkcloth", 256, 256, (g, w) => { g.fillStyle = "#f8f4ec"; g.fillRect(0, 0, w, w); g.fillStyle = "rgba(200,48,42,0.55)"; for (let k = 0; k < 8; k++) { g.fillRect(k * 32, 0, 16, w); g.fillRect(0, k * 32, w, 16); } });
  box(tb, [6.4, 0.04, 4.4], [0, 2.97, 0], MT(rep(cloth, 2, 2)), { cast: false });
  for (const [x, z, yaw] of [[-9, -1.9, 0], [-9, 3.9, Math.PI], [-13.2, 1, Math.PI / 2], [-4.8, 1, -Math.PI / 2]] as const) { const c = diningChair(scene, "#c86a6a"); c.position.set(x, 0, z); c.rotation.y = yaw; }
  if (p.plates) for (const [x, z] of [[-9, -0.2], [-9, 2.2], [-11, 1]] as const) disc(scene, 0.7, 0.06, [x, 3.02, z], M("#f6f4ee", { roughness: 0.35 }), 20, 0.78);
  if (p.jar) { const j = group(scene, [-6.8, 2.97, 2.4]); disc(j, 0.38, 0.8, [0, 0.4, 0], M("#b81a2a", { roughness: 0.25 }), 20); disc(j, 0.41, 0.86, [0, 0.43, 0], new THREE.MeshStandardMaterial({ color: "#dcecf4", transparent: true, opacity: 0.35, roughness: 0.05 }), 20); disc(j, 0.42, 0.1, [0, 0.88, 0], M("#c8302a"), 20); }
  disc(scene, 0.25, 0.5, [-10.4, 3.22, 0.3], M("#e8e0d0"), 12); // a sugar pot
  // LIVING ROOM: rug, TV on a cabinet, the couch, armchair, coffee table, lamp, bookshelf, photos, a play mat with toys
  plane(scene, 14, 10, [10, 0.02, -3], MT(rugTex()), 0, -Math.PI / 2).receiveShadow = true;
  const tv = group(scene, [10, 0, -D + 0.9]); box(tv, [6.4, 2.0, 1.6], [0, 1.0, 0], M("#6a4024"));
  box(tv, [5.4, 3.3, 0.4], [0, 4.2, 0], M("#1e1e22", { roughness: 0.3 })); box(tv, [1.0, 0.25, 0.8], [0, 2.15, 0], M("#2a2a2e"));
  const scr = tex("tvshow", 512, 320, (g, w, h) => { g.fillStyle = "#3a8ad8"; g.fillRect(0, 0, w, h); g.fillStyle = "#6ac84a"; g.fillRect(0, h * 0.65, w, h * 0.35); g.fillStyle = "#f2c230"; g.beginPath(); g.arc(w * 0.8, h * 0.25, 40, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.font = "900 34px Arial"; g.fillText("QUIZ TIME", 30, 60); g.fillStyle = "#e84a6a"; g.fillRect(w * 0.3, h * 0.4, 80, 110); g.fillStyle = "#f0d2b4"; g.fillRect(w * 0.3 + 15, h * 0.4 - 60, 50, 50); });
  const scrM = new THREE.MeshStandardMaterial({ map: scr, emissive: "#ffffff", emissiveMap: scr, emissiveIntensity: 0.55, roughness: 0.3 });
  plane(tv, 5.0, 2.9, [0, 4.2, 0.21], scrM);
  const glare = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.MeshBasicMaterial({ color: "#fffbe8", transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  glare.position.set(0.5, 4.3, 0.23); tv.add(glare);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(4, 16), new THREE.MeshBasicMaterial({ color: "#fff4d0", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(15.5, 5.6, -6); beam.rotation.set(0, -0.6, 1.0); scene.add(beam);
  out.push(anim((f) => { const k = Math.max(0, Math.min(1, val(p.glare, f, 0))); (glare.material as THREE.MeshBasicMaterial).opacity = 0.85 * k; (beam.material as THREE.MeshBasicMaterial).opacity = 0.18 * k; }));
  for (const sx of [-3.8, 3.8]) { box(tv, [0.9, 4.0, 0.9], [sx, 4.0, 0], M("#3a3a40")); cyl(tv, 0.35, 0.1, [sx, 4.0, 0.46], "z", M("#2a2a2e"), 12); }
  if (p.couch) { const c = new THREE.Group(); couch(c); c.position.set(10, 0, -1); c.rotation.y = Math.PI; scene.add(c); }
  const ac = group(scene, [3.5, 0, -4], Math.PI / 2), acm = M("#c88a4a", { roughness: 0.95 }); box(ac, [3, 1.5, 2.8], [0, 0.95, 0], acm); box(ac, [3, 2.8, 0.7], [0, 2.4, -1.1], acm); for (const sx of [-1.4, 1.4]) box(ac, [0.6, 2.2, 2.8], [sx, 1.3, 0], acm);
  const ct = group(scene, [10, 0, -5.5]); box(ct, [4, 0.25, 2.2], [0, 1.6, 0], M("#6a4024")); for (const sx of [-1.7, 1.7]) for (const sz of [-0.9, 0.9]) box(ct, [0.25, 1.5, 0.25], [sx, 0.75, sz], M("#5a3420"));
  disc(ct, 0.6, 0.08, [-0.8, 1.77, 0], M("#f4f0e8"), 16); disc(ct, 0.25, 0.4, [0.8, 1.93, 0.2], M("#4a7ab8"), 12);
  const lamp = group(scene, [16.8, 0, -8.6]); cyl(lamp, 0.12, 6.4, [0, 3.2, 0], "y", M("#d8b860", { metalness: 0.6 }), 8); disc(lamp, 1.1, 1.4, [0, 6.8, 0], M("#f4e8c8", { emissive: "#f8e0a0", emissiveIntensity: 0.3 }), 16, 0.7);
  const bk = group(scene, [W - 0.9, 0, 5], -Math.PI / 2); box(bk, [6, 8, 1.6], [0, 4, 0], M("#6a4024"));
  const r = rng(p.seed); for (let s = 0; s < 4; s++) { box(bk, [5.6, 0.15, 1.4], [0, 1.0 + s * 1.9, 0.1], M("#5a3420")); for (let x = -2.6; x < 2.6;) { const w = 0.3 + r() * 0.35, h = 1.0 + r() * 0.6; box(bk, [w, h, 1.1], [x + w / 2, 1.1 + s * 1.9 + h / 2, 0.2], M(["#c8302a", "#3a6a9a", "#e8c070", "#3a8a5a", "#7a4ac8"][Math.floor(r() * 5)])); x += w + 0.05; } }
  frame(scene, 2.6, 2.0, [3, 6.4, -D + 0.1], 0, "#a8c8e8", 1); frame(scene, 1.8, 2.4, [6.2, 6.6, -D + 0.1], 0, "#f4e0c0", 2); frame(scene, 2.2, 1.6, [15, 6.2, -D + 0.1], 0, "#c8e0a8", 3);
  viewWindow(scene, W - 0.05, 5.6, -3, 5.8, 4.6, tex("sideView", 512, 400, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#f8e8b0"); s.addColorStop(1, "#fff8e0"); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = "#fffef0"; g.beginPath(); g.arc(w * 0.3, h * 0.35, 70, 0, 7); g.fill(); g.fillStyle = "#7a9a6a"; g.fillRect(0, h * 0.75, w, h * 0.25); }), -Math.PI / 2);
  if (p.mat) {
    const mat = tex("playmat", 256, 256, (g, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = ["#f4a0c0", "#a8d8f8", "#f8e070", "#a8e8a8"][(x + y) % 4]; g.fillRect(x * 64, y * 64, 64, 64); } });
    box(scene, [6, 0.12, 5], [4.5, 0.06, 5], MT(mat));
    for (const [x, z, c] of [[2.4, 3.2, "#f8e070"], [6.6, 3.0, "#a8d8f8"], [2.2, 7, "#e84a6a"]] as const) box(scene, [0.8, 0.8, 0.8], [x, 0.52, z], M(c, { roughness: 0.5 }));
    const tg = group(scene, [7, 0, 7.2]); for (let k = 0; k < 4; k++) disc(tg, 0.9 - k * 0.15, 0.3, [0, 0.4 + k * 0.32, 0], M(["#e84a3a", "#f2c230", "#3ab86a", "#4a7ab8"][k]), 14); cyl(tg, 0.1, 1.8, [0, 1.0, 0], "y", M("#f4f0e8"), 8);
  }
  wallClock(scene, [-W + 0.1, 7.6, 5], Math.PI / 2, 7, 55);
  box(scene, [0.2, 7.4, 4.6], [-2, 3.7, D - 0.1], M("#7a4a2a")); // a door in the front wall
  return out;
};
/** the couch, seat top 1.6, facing +Z (also used as a sliding "thing") */
export const couch = (g: THREE.Object3D, color = "#8a5a9a") => {
  const f = M(color, { roughness: 0.95 }), d = M("#5a3a2a");
  box(g, [6.4, 0.9, 2.6], [0, 0.85, 0], f); box(g, [6.4, 2.2, 0.7], [0, 2.0, -1.0], f); for (const sx of [-1, 1]) box(g, [0.7, 1.7, 2.6], [sx * 3.2, 1.25, 0], f);
  for (const x of [-2, 0, 2]) { box(g, [1.95, 0.4, 2.0], [x, 1.45, 0.2], f); box(g, [1.95, 1.4, 0.45], [x, 2.1, -0.5], f, { rot: [-0.12, 0, 0] }); }
  for (const sx of [-3, 3]) for (const sz of [-1.1, 1.1]) box(g, [0.25, 0.4, 0.25], [sx, 0.2, sz], d);
  box(g, [1.1, 1.0, 0.4], [-2.2, 2.2, -0.15], M("#f2c230", { roughness: 0.95 }), { rot: [-0.2, 0, 0.12] });
};

// ---------------------------------------------------------------- the yard
export type YardParams = { seed: number; shutterL: Num; shutterR: Num; cellar: Num; gate: Num; leaves: number; patch: number; clothes: number; feast: boolean; scale: boolean; bucketOnRim: boolean; winOpen?: boolean; snow?: number; storm?: boolean; birthday?: boolean };
export const YARD_DEFAULTS: YardParams = { seed: 12, shutterL: 0, shutterR: 0, cellar: 0, gate: 0, leaves: 0, patch: 0.4, clothes: 0, feast: false, scale: false, bucketOnRim: false };
export const buildGrannyYard = (scene: THREE.Scene, p: YardParams): Vfx[] => {
  const out: Vfx[] = [], r = rng(p.seed);
  // ground: grass everywhere, gravel courtyard, a patio of flagstones, the path to the gate
  plane(scene, 400, 400, [0, -0.02, 0], MT(rep(grassTex("yard", "#6aa84a"), 60, 60)), 0, -Math.PI / 2);
  plane(scene, 26, 26, [-13, 0.0, -1], MT(rep(gravelTex(), 6, 6), { roughness: 0.95 }), 0, -Math.PI / 2);
  plane(scene, 16, 6, [6, 0.01, -17], MT(rep(stoneTex("#c8bca8", "pat"), 3, 1.2)), 0, -Math.PI / 2);
  plane(scene, 6, 40, [0, 0.005, 6], MT(rep(gravelTex(), 1.5, 8), { roughness: 0.95 }), 0, -Math.PI / 2);
  // THE HOUSE: stone walls, a tiled roof, the kitchen window with two green shutters, the door, flower boxes, the cellar doors
  const hz = -20, hw = M("#d8c8a8"), house = group(scene, [0, 0, hz]);
  // the body, and a 2-deep front wall built round the kitchen window so that the window is a real opening (Jeanne leans out of it)
  const stone = stoneTex("#d8c8a8", "house"), sw = (w: number, h: number) => MT(rep(stone, w / 7.6, h / 6.9));
  box(house, [38, 11, 10], [-5, 5.5, -7], sw(38, 11)); void hw;
  for (const [w, h, x, y] of [[16, 11, -16, 5.5], [18, 11, 5, 5.5], [4, 3.4, -6, 1.7], [4, 3.4, -6, 9.3]] as const) box(house, [w, h, 2], [x, y, -1], sw(w, h));
  plane(house, 4, 4.2, [-6, 5.5, -1.96], M("#e8d8b0", { roughness: 0.9 })); box(house, [4, 0.2, 2], [-6, 3.5, -1], M("#c8b898"));
  box(house, [1.4, 1.0, 0.5], [-7.3, 6.6, -1.7], M("#c8302a")); box(house, [1.0, 1.3, 0.5], [-4.9, 6.2, -1.7], M("#3a7ab8")); // a shelf with tins inside
  roof(house, -24, 14, -6, 12, 11, 5.4, MT(rep(roofTex("#b8583a"), 7, 2)));
  box(house, [2.4, 4, 2.4], [-14, 17, -7], MT(rep(stoneTex("#a89a88", "chim"), 0.4, 0.6)));
  const winM = M("#22303a", { roughness: 0.2, metalness: 0.2 }), wf = M("#f2eee4"), shM = M("#3a7a5a", { roughness: 0.7 });
  if (!p.winOpen) box(house, [4.2, 4.2, 0.2], [-6, 5.5, 0.02], winM); for (const [sx, sy, px, py] of [[4.6, 0.3, 0, 3.4], [4.6, 0.3, 0, 7.6], [0.3, 4.2, -2.15, 5.5], [0.3, 4.2, 2.15, 5.5], ...(p.winOpen ? [] : [[0.15, 4.2, 0, 5.5]])] as const) box(house, [sx, sy, 0.3], [px - 6, py, 0.15], wf);
  box(house, [5.2, 0.35, 1.0], [-6, 3.25, 0.45], wf);
  const shut: THREE.Object3D[] = [];
  for (const s of [-1, 1]) { const hinge = group(house, [-6 + s * 2.3, 5.5, 0.42]); box(hinge, [2.1, 4.3, 0.18], [s * 1.05, 0, 0], shM); for (let k = 0; k < 6; k++) box(hinge, [1.9, 0.08, 0.06], [s * 1.05, -1.8 + k * 0.72, 0.12], M("#2a5a42")); shut.push(hinge); }
  out.push(anim((f) => { shut[0].rotation.y = -Math.PI * 0.97 * (1 - val(p.shutterL, f, 0)); shut[1].rotation.y = Math.PI * 0.97 * (1 - val(p.shutterR, f, 0)); }));
  for (const x of [-16, 8]) { box(house, [3.0, 3.2, 0.2], [x, 6.2, 0.02], winM); box(house, [3.4, 0.3, 0.8], [x, 4.5, 0.4], wf); for (let k = 0; k < 4; k++) ico(house, 0.35, [x - 1.1 + k * 0.75, 4.9, 0.5], M(["#e84a6a", "#f2c230", "#e87a2a", "#f4f4f4"][k]), 0); for (const s of [-1, 1]) box(house, [1.5, 3.2, 0.14], [x + s * 2.3, 6.2, 0.1], shM); }
  box(house, [3.0, 6.4, 0.2], [5.5, 3.2, 0.03], M("#6a3a22")); box(house, [3.6, 0.4, 0.8], [5.5, 6.6, 0.3], wf); cyl(house, 0.12, 0.2, [6.6, 3.2, 0.2], "z", M("#d8b860", { metalness: 0.7 }), 8);
  pot(house, 3.6, 0.8, 0, "#e84a6a", 1.1); pot(house, 7.4, 0.8, 0, "#f2c230", 1.1);
  // the cellar's slanted wooden doors (they swing open toward the yard)
  const cel = group(house, [11, 0, 0]); box(cel, [4.4, 1.2, 3.4], [0, 0.6, 1.7], MT(rep(stoneTex("#a89a88", "cel"), 0.6, 0.3)));
  const cd: THREE.Object3D[] = []; for (const s of [-1, 1]) { const h = group(cel, [s * 2.1, 1.3, 1.7]); box(h, [2.05, 0.2, 3.6], [-s * 1.02, 0, 0], M("#7a5032"), { rot: [0.32, 0, 0] }); cd.push(h); }
  box(cel, [3.8, 0.1, 3.0], [0, 1.0, 1.7], M("#141210"));
  out.push(anim((f) => { const o = val(p.cellar, f, 0); cd[0].rotation.z = o * 1.9; cd[1].rotation.z = -o * 1.9; }));
  // the patio table and two chairs, a bench by the door, a vine on the wall
  const pt = group(scene, [10, 0, -16]); disc(pt, 1.6, 0.15, [0, 2.9, 0], M("#f4f2ec"), 20); cyl(pt, 0.12, 2.9, [0, 1.45, 0], "y", M("#2a2a2e"), 8); disc(pt, 0.8, 0.1, [0, 0.05, 0], M("#2a2a2e"), 16);
  for (const sx of [-1, 1]) { const c = diningChair(pt, "#d86a8a"); c.position.set(sx * 2.4, 0, 0); c.rotation.y = -sx * Math.PI / 2; }
  for (let k = 0; k < 14; k++) ico(scene, 0.5 + r() * 0.4, [-23 + r() * 2, 2 + k * 0.6, hz + 0.4], M(r() < 0.5 ? "#3f7a34" : "#4a8a3a"), 1);
  // THE WELL: stone ring, two posts, a little tiled roof, the pulley wheel and its axle
  const wl = group(scene, [-10, 0, -6]), stw = MT(rep(stoneTex("#b8ab98", "well"), 2, 0.5));
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, 2.7, 24, 1, true), stw); ring.position.y = 1.35; ring.castShadow = true; ring.receiveShadow = true; (ring.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; wl.add(ring);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.68, 24, 1, true), M("#5a5246", { side: THREE.BackSide })); inner.position.y = 1.35; wl.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.32, 8, 28), M("#a89a88", { roughness: 0.9 })); rim.rotation.x = Math.PI / 2; rim.position.y = 2.7; rim.castShadow = true; wl.add(rim);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), M("#1a2a30", { roughness: 0.1, metalness: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.6; wl.add(water);
  const wood = M("#6a4a2a", { roughness: 0.8 });
  for (const sx of [-2.0, 2.0]) box(wl, [0.4, 7.6, 0.4], [sx, 3.8, 0], wood);
  box(wl, [5.0, 0.3, 0.3], [0, 7.6, 0], wood); roof(wl, -2.6, 2.6, 0, 3.2, 7.8, 1.6, MT(rep(roofTex("#a84a32"), 1, 1)));
  const pul = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 6, 20), M("#4a4a50", { metalness: 0.5 })); pul.position.set(0, 7.25, 0); wl.add(pul);
  cyl(wl, 0.06, 0.4, [0, 7.4, 0], "y", M("#4a4a50", { metalness: 0.5 }), 6);
  cyl(wl, 0.12, 0.5, [0, 7.25, 0], "z", M("#4a4a50", { metalness: 0.5 }), 8);
  if (p.bucketOnRim) { /* the bucket is a "thing" in the shots */ }
  // the courtyard: leaves on the gravel, a broom rack, the chicken run
  const lc = ["#d8742a", "#c8a03a", "#b8482a", "#e8a03a"];
  if (p.leaves > 0) { // instanced dry leaves on the gravel, piled thicker near the middle of the courtyard
    const sh = new THREE.Shape(); sh.moveTo(0, -0.3); sh.quadraticCurveTo(0.26, -0.05, 0, 0.3); sh.quadraticCurveTo(-0.26, -0.05, 0, -0.3);
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2);
    for (let c = 0; c < 4; c++) { const n = Math.ceil(p.leaves / 4), im = new THREE.InstancedMesh(geo, M(lc[c], { side: THREE.DoubleSide, roughness: 0.9 }), n), mt = new THREE.Matrix4(), qq = new THREE.Quaternion(), ss = new THREE.Vector3(1, 1, 1), pp = new THREE.Vector3();
      for (let k = 0; k < n; k++) { const x = -25 + r() * 24, z = -13 + r() * 24, dense = p.leaves > 300 ? Math.floor(r() * 4) * 0.05 : 0; pp.set(x, 0.03 + dense + (k % 5) * 0.012, z); qq.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5)); ss.setScalar(0.8 + r() * 0.5); mt.compose(pp, qq, ss); im.setMatrixAt(k, mt); }
      im.receiveShadow = true; scene.add(im); }
  }
  const run = group(scene, [-21, 0, -12]); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; box(run, [0.15, 2.4, 0.15], [Math.cos(a) * 3.2, 1.2, Math.sin(a) * 2.4], wood); }
  box(run, [2.4, 2.2, 2.0], [-1, 1.1, -0.6], MT(rep(woodPlanks("#a87444", 4), 1, 1))); roof(run, -2.4, 0.4, -0.6, 2.0, 2.2, 0.9, M("#a84a32"));
  // the strawberry patch: rows of mounded earth with leafy plants and red berries, filling `patch` of the area
  const px1 = 2 + 20 * Math.max(0.02, Math.min(1, p.patch)), earth = M("#6a4a2e", { roughness: 1 }), leafM = M("#3f8a34", { roughness: 0.9 }), leafM2 = M("#4a9a3a", { roughness: 0.9 }), berry = M("#d8202a", { roughness: 0.35 });
  const leafGeo = new THREE.IcosahedronGeometry(0.42, 0), berryGeo = new THREE.SphereGeometry(0.13, 8, 6);
  const nPlants = Math.max(1, Math.floor((px1 - 2) / 1.3)) * 8;
  const pl = new THREE.InstancedMesh(leafGeo, leafM, nPlants * 2), be = new THREE.InstancedMesh(berryGeo, berry, nPlants * 3); pl.castShadow = true; be.castShadow = true;
  let pi = 0, bi = 0; const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  for (let row = 0; row < 8; row++) { const z = -9 + row * 2.7; box(scene, [px1 - 2, 0.35, 1.3], [(2 + px1) / 2, 0.17, z], earth);
    for (let x = 2.6; x < px1 - 0.4; x += 1.3) { for (let k = 0; k < 2; k++) { ps.set(x + (r() - 0.5) * 0.4, 0.6 + k * 0.2, z + (r() - 0.5) * 0.4); q.setFromEuler(new THREE.Euler(r(), r() * 6, r())); sc.setScalar(0.9 + r() * 0.5); mtx.compose(ps, q, sc); if (pi < nPlants * 2) pl.setMatrixAt(pi++, mtx); }
      for (let k = 0; k < 3; k++) { ps.set(x + (r() - 0.5) * 0.9, 0.42, z + (r() < 0.5 ? -0.55 : 0.55)); q.identity(); sc.set(1, 1.25, 1); mtx.compose(ps, q, sc); if (bi < nPlants * 3) be.setMatrixAt(bi++, mtx); } } }
  pl.count = pi; be.count = bi; scene.add(pl, be); void leafM2;
  for (const z of [-10.4, 12.2]) box(scene, [px1 - 2 + 0.6, 0.5, 0.2], [(2 + px1) / 2, 0.25, z], wood);
  // a watering can and a little sign by the patch
  sign(scene, ["MY STRAWBERRIES"], [2.6, 1.6, 12.6], 3.2, 0.9, { bg: "#f4ecd8", fg: "#c8302a", border: "#8a5a32" });
  cyl(scene, 0.06, 1.2, [2.6, 0.6, 12.6], "y", wood, 6);
  // the shed: planks, a tin roof, open door, gas cylinders, tools
  const shd = group(scene, [-23.5, 0, 17], Math.PI / 2), plk = MT(rep(woodPlanks("#8a6a42", 5), 1.5, 1.5));
  box(shd, [7, 6, 0.3], [0, 3, -3], plk); for (const sx of [-3.5, 3.5]) box(shd, [0.3, 6, 6], [sx, 3, 0], plk); box(shd, [2.2, 6, 0.3], [-2.4, 3, 3], plk); box(shd, [2.2, 6, 0.3], [2.4, 3, 3], plk); box(shd, [2.6, 1.0, 0.3], [0, 5.5, 3], plk);
  box(shd, [8, 0.25, 7.4], [0, 6.4, 0], M("#8a9098", { metalness: 0.4, roughness: 0.4 }), { rot: [0.12, 0, 0] });
  const door = box(shd, [2.6, 5.0, 0.15], [1.3, 2.5, 3.0], M("#7a5032")); door.geometry.translate(1.3, 0, 0); door.position.set(1.3, 2.5, 3.1); door.rotation.y = -1.6;
  for (const [x, z, c] of [[-1.6, -1.6, "#e8742a"], [-0.4, -2.0, "#2a6ad8"], [1.2, -1.8, "#e8742a"]] as const) { const g = group(shd, [x, 0, z]); disc(g, 0.55, 1.2, [0, 0.75, 0], M(c, { roughness: 0.45 }), 18); ico(g, 0.5, [0, 1.35, 0], M(c), 1).scale.set(1, 0.5, 1); }
  for (let k = 0; k < 3; k++) box(shd, [0.12, 3.6, 0.12], [-3.1 + k * 0.4, 2.6, 2.4], wood, { rot: [0, 0, 0.1] });
  // the clothesline: two T posts and a line, with `clothes` hanging on it
  for (const x of [4, 22]) { box(scene, [0.3, 7, 0.3], [x, 3.5, 14], wood); box(scene, [0.3, 0.3, 2.2], [x, 6.9, 14], wood); }
  for (const dz of [-0.8, 0.8]) cyl(scene, 0.03, 18, [13, 6.85, 14 + dz], "x", M("#f4f4f4"), 4);
  for (let k = 0; k < p.clothes; k++) { const x = 4.8 + (k % 15) * 1.15, dz = k < 15 ? -0.8 : 0.8, c = ["#f4f4f4", "#3a6ad8", "#e84a6a", "#f2c230", "#3ab86a", "#c8302a", "#7a4ac8"][k % 7], kind = k % 3;
    box(scene, kind === 0 ? [1.0, 1.4, 0.06] : kind === 1 ? [0.8, 1.8, 0.06] : [1.0, 0.8, 0.06], [x, 6.85 - (kind === 1 ? 0.95 : kind === 0 ? 0.75 : 0.45), 14 + dz], M(c, { roughness: 0.95 })); box(scene, [0.1, 0.2, 0.12], [x - 0.3, 6.85, 14 + dz], M("#8a6a42")); }
  // the family table (summer lunch): long trestle table, a white cloth, benches, bread and water
  if (p.feast) {
    const ft = group(scene, [-12, 0, 4]); box(ft, [14, 0.25, 3.0], [0, 2.85, 0], M("#8a5632")); box(ft, [14.2, 0.05, 3.2], [0, 2.99, 0], M("#f8f6f0"), { cast: false });
    for (const sx of [-6, 6]) box(ft, [0.4, 2.8, 2.4], [sx, 1.4, 0], M("#6a4024"));
    for (const sz of [-2.2, 2.2]) { box(ft, [14, 0.25, 1.0], [0, 1.45, sz], M("#7a4a2a")); for (const sx of [-6, 6]) box(ft, [0.3, 1.4, 0.8], [sx, 0.7, sz], M("#6a4024")); }
    for (let k = 0; k < 4; k++) disc(ft, 0.28, 1.0, [-4.5 + k * 3, 3.5, 0], M("#cfe6f2", { transparent: true, opacity: 0.6, roughness: 0.05 }), 12);
    for (let k = 0; k < 3; k++) { const b = box(ft, [0.4, 0.3, 2.0], [-3 + k * 3, 3.15, 0.6], M("#d8984a")); b.rotation.y = 0.3; }
    for (let k = 0; k < 8; k++) disc(ft, 0.7, 0.05, [-5.25 + (k % 4) * 3.5, 3.03, k < 4 ? -0.95 : 0.95], M("#f6f4ee", { roughness: 0.35 }), 18, 0.78);
  }
  // the fences, the gate, the neighbour's yard and house, trees
  fence(scene, [-28, 26], [28, 26], "#e8e0d0", 3, [25, 31]);
  const gate = group(scene, [-3, 0, 26]); const gl = group(gate, [0, 0, 0]); for (let k = 0; k < 6; k++) box(gl, [0.5, 3.2, 0.18], [0.45 + k * 0.95, 1.6, 0], M("#e8e0d0")); box(gl, [6, 0.3, 0.15], [3, 1.0, -0.18], M("#e8e0d0")); box(gl, [6, 0.3, 0.15], [3, 2.4, -0.18], M("#e8e0d0"));
  out.push(anim((f) => { gl.rotation.y = -val(p.gate, f, 0) * 1.6; }));
  for (const x of [-3.4, 3.4]) box(scene, [0.6, 4, 0.6], [x, 2, 26], MT(rep(stoneTex("#b8ab98", "gp"), 0.2, 0.5)));
  fence(scene, [-28, -20], [-28, 26], "#c8b898", 3); fence(scene, [28, -20], [28, 26], "#e8e0d0", 3);
  cottage(scene, -44, -4, 16, 12, 9, Math.PI / 2, 4, "#e8d8b8", "#a8482a", "#7a4a8a");
  plane(scene, 18, 40, [-37, 0.01, 4], MT(rep(gravelTex(), 4, 8), { color: "#e8dcc0" }), 0, -Math.PI / 2);
  for (const [x, z, h] of [[-34, 20, 14], [34, -10, 16], [36, 18, 13], [-36, -28, 15], [20, -30, 17]] as const) tree(scene, x, z, h, x + z, 0, "#3f7a34");
  // the village below the front fence: roofs stepping down the hill, a church tower, then mountains all round
  const vill = group(scene, [0, 0, 0]); const hillM = M("#5a8a3a", { roughness: 1 });
  for (let k = 0; k < 4; k++) { const z = 40 + k * 26, y = -6 - k * 9; box(vill, [260, 2, 26], [0, y - 1, z], hillM); for (let h = 0; h < 7; h++) { const x = -80 + h * 26 + r() * 10; const c = cottage(vill, x, z - 4 + r() * 6, 10 + r() * 6, 8, 7 + r() * 3, r() < 0.5 ? 0 : Math.PI, 30 + k * 7 + h, ["#e8d8b8", "#d8c8a8", "#f0e0c8"][h % 3], ["#b8583a", "#a8482a", "#8a5a4a"][h % 3]); c.position.y = y; } }
  const ch = group(scene, [30, -24, 92]); box(ch, [6, 22, 6], [0, 11, 0], MT(rep(stoneTex("#d8c8a8", "ch"), 1, 3))); const sp = new THREE.Mesh(new THREE.ConeGeometry(4.6, 9, 4), M("#5a6a7a")); sp.position.y = 26.5; sp.rotation.y = Math.PI / 4; ch.add(sp);
  mountains(scene, p.seed + 3, [0, 0], 230, 320, 16, -30, p.snow ?? 0.32);
  if (p.birthday) { // bunting over the courtyard and a "5" balloon
    for (let k = 0; k < 14; k++) { const t = k / 13, x = -20 + t * 18, y = 7.6 - Math.sin(t * Math.PI) * 1.4; const fl = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 3), M(["#e84a6a", "#f2c230", "#3ab86a", "#4a8ad8"][k % 4])); fl.rotation.x = Math.PI; fl.position.set(x, y - 0.4, -3); scene.add(fl); }
    cyl(scene, 0.02, 15, [-11, 7.2, -3], "x", M("#f4f4f4"), 4);
  }
  return out;
};

// ---------------------------------------------------------------- the cellar under the house
export type CellarParams = { seed: number; dark: number; rope: boolean };
export const CELLAR_DEFAULTS: CellarParams = { seed: 9, dark: 0, rope: true };
export const buildCellar = (scene: THREE.Scene, p: CellarParams): Vfx[] => {
  const W = 10, D = 8, H = 8, r = rng(p.seed), st = MT(rep(stoneTex("#a89880", "cellar"), 3, 1.2)), wood = M("#6a4a2a", { roughness: 0.8 });
  plane(scene, 2 * W, 2 * D, [0, 0, 0], MT(rep(stoneTex("#8a7e6e", "cfl"), 3, 2.4)), 0, -Math.PI / 2);
  for (const [w, pos, yaw] of [[2 * W, [0, H / 2, -D], 0], [2 * W, [0, H / 2, D], Math.PI], [2 * D, [-W, H / 2, 0], Math.PI / 2], [2 * D, [W, H / 2, 0], -Math.PI / 2]] as const) plane(scene, w, H, pos as unknown as [number, number, number], st, yaw);
  // a vaulted ceiling of stone arches with beams
  plane(scene, 2 * W, 2 * D, [0, H, 0], MT(rep(stoneTex("#9a8a76", "cce"), 3, 2.4)), 0, Math.PI / 2);
  for (let x = -8; x <= 8; x += 4) box(scene, [0.7, 0.8, 2 * D], [x, H - 0.4, 0], wood);
  // a bare bulb with warm light
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff4d0", emissive: "#ffd890", emissiveIntensity: 2 })); bulb.position.set(0, H - 1.2, 1); scene.add(bulb);
  cyl(scene, 0.02, 0.8, [0, H - 0.7, 1], "y", M("#2a2a2e"), 4);
  const pl = new THREE.PointLight("#ffd8a0", 30, 26, 1.6); pl.position.set(0, H - 1.6, 1); scene.add(pl);
  // the stairs down from the bulkhead (right, back)
  for (let k = 0; k < 7; k++) box(scene, [4, 0.3, 0.9], [8, H - 0.6 - k * 1.05, -2.2 - k * 0.9], wood);
  box(scene, [0.2, 0.2, 7], [6, 4.4, -5.2], wood, { rot: [0.86, 0, 0] });
  // THE SHELVES: one level per age, with old buckets, boxes of discs, notebooks, an age label on each
  const sh = group(scene, [-1.5, 0, -D + 1]), ages = [["0", "1", "5"], ["6", "7", "8"], ["9", "10", "13"], ["15", "16", "17"]];
  for (const sx of [-7.5, -2.5, 2.5, 7.5]) box(sh, [0.3, 7.4, 1.6], [sx, 3.7, 0], wood);
  for (let lv = 0; lv < 4; lv++) {
    const y = 0.4 + lv * 1.8; box(sh, [15.4, 0.2, 1.7], [0, y, 0], wood);
    for (let c = 0; c < 3; c++) { const cx = -5 + c * 5; sign(sh, ["AGE " + ages[lv][c]], [cx, y + 1.55, 0.82], 1.6, 0.4, { bg: "#f4ecd8", fg: "#5a3a22" });
      const kind = (lv * 3 + c) % 3;
      if (kind === 0) for (let k = 0; k < 2; k++) { const b = group(sh, [cx - 1 + k * 1.8, y + 0.1, 0]); const s = 0.55 + lv * 0.08; const m = new THREE.Mesh(new THREE.CylinderGeometry(s * 1.2, s, 1.1 * s * 1.5, 16, 1, true), M("#8a929a", { metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide })); m.position.y = 0.8 * s; b.add(m); }
      else if (kind === 1) for (let k = 0; k < 3; k++) { box(sh, [1.2, 0.6, 1.0], [cx - 1.4 + k * 1.3, y + 0.42, 0], M("#b88a5a", { roughness: 0.95 })); disc(sh, 0.35, 0.08, [cx - 1.4 + k * 1.3, y + 0.78, 0], M("#3a3a40", { metalness: 0.5 }), 12); }
      else for (let k = 0; k < 6; k++) box(sh, [0.22, 1.0 + r() * 0.2, 0.9], [cx - 1.6 + k * 0.35, y + 0.6, 0], M(["#3a6a9a", "#c8302a", "#3a8a5a", "#e8c070"][k % 4]));
    }
  }
  // the broom rack with old brooms, iron bars on the floor
  for (let k = 0; k < 4; k++) { const b = group(scene, [W - 0.8, 4.2, 2 + k * 0.7]); cyl(b, 0.07, 3.4, [0, 0, 0], "y", M("#c8a060"), 6); box(b, [0.3, 0.4, 1.0], [0, -1.9, 0], M("#3a6a9a")); }
  for (let k = 0; k < 5; k++) cyl(scene, 0.12, 3, [7 - k * 0.3, 0.15, 6.2], "x", M("#4a4a50", { metalness: 0.6 }), 8);
  // the vitrine with the bunny, a workbench with the notebook and a lamp
  const vt = group(scene, [-8, 0, 3]); box(vt, [2.2, 2.4, 1.6], [0, 1.2, 0], M("#5a3420")); box(vt, [2.0, 1.9, 1.4], [0, 3.4, 0], new THREE.MeshStandardMaterial({ color: "#dcecf4", transparent: true, opacity: 0.3, roughness: 0.05 })); box(vt, [2.3, 0.15, 1.7], [0, 4.4, 0], M("#5a3420"));
  box(vt, [1.6, 0.1, 1.0], [0, 2.45, 0], M("#c82a3a", { roughness: 0.95 }));
  const wb = group(scene, [6, 0, 4]); box(wb, [4.4, 0.3, 2.2], [0, 3.0, 0], wood); for (const sx of [-2, 2]) for (const sz of [-0.9, 0.9]) box(wb, [0.3, 3.0, 0.3], [sx, 1.5, sz], wood);
  for (let k = 0; k < 3; k++) box(wb, [0.9, 0.2, 1.2], [-1.2 + k * 1.1, 3.25, 0], M(["#3a6a9a", "#c8302a", "#e8c070"][k])); box(wb, [1.8, 0.04, 1.2], [1.0, 3.17, 0.1], M("#f4f0e4"));
  // the gift pile (Christmas presents hidden down here)
  for (let k = 0; k < 7; k++) { const s = 0.8 + r() * 0.7, g = group(scene, [-7.5 + (k % 4) * 1.4, 0, -4.8 + Math.floor(k / 4) * 1.5]); g.position.y = k > 4 ? 1.2 : 0; box(g, [s, s, s], [0, s / 2, 0], M(["#c8302a", "#3a8a5a", "#2a6ad8", "#f2c230"][k % 4])); box(g, [s + 0.02, s + 0.02, 0.16], [0, s / 2, 0], M("#f4e8a0")); box(g, [0.16, s + 0.02, s + 0.02], [0, s / 2, 0], M("#f4e8a0")); }
  // the pulleys on the ceiling and the rope up the well shaft (the trick)
  for (const x of [-4, 2]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 6, 18), M("#4a4a50", { metalness: 0.5 })); w.position.set(x, H - 0.9, 0); scene.add(w); box(scene, [0.2, 0.6, 0.2], [x, H - 0.3, 0], M("#3a3a40")); }
  box(scene, [2.2, 0.1, 2.2], [2, H - 0.02, 0], M("#141210"), { cast: false });
  if (p.rope) { cyl(scene, 0.07, 6, [-1, H - 1.4, 0], "x", M("#c8a870"), 6); cyl(scene, 0.07, 4.8, [-4.5, H - 3.8, 0], "y", M("#c8a870"), 6); cyl(scene, 0.07, 2, [2, H + 0.0, 0], "y", M("#c8a870"), 6); }
  box(scene, [1.6, 1.6, 1.6], [-4.5, 0.8, 1.2], wood); // a stool for whoever pulls from down here
  for (let k = 0; k < 6; k++) { const c = disc(scene, 0.55, 0.12, [3 + k * 0.1, 0.06 + k * 0.13, -5], M("#3a3a40", { metalness: 0.5 }), 14); void c; }
  return [];
};
void d2r; void canvasTex;

// "Rocky": the school (classroom, corridor, main gate) and the college. Floors at y = 0, units are studs.
// Classroom: x -21..21, z -17 (blackboard wall) .. 17 (back wall); windows in the left wall (x = -21), the door at the
// front of the right wall (x = 21). Students face -Z. Desk columns at x = -12, 0, 12; rows at z = DESK_ROWS.
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, canvasTex, cyl, grime, halo, M, sign, STEEL } from "./trainKit";

export const DESK_COLS = [-12, 0, 12];
export const DESK_ROWS = [-6, -0.5, 5, 10.5];
/** where a student sits: desk column c, row r, seat 0 (left, -x) or 1 (right) -> [x, z] (feet), facing 180 */
export const seatAt = (c: number, r: number, s: number): [number, number] => [DESK_COLS[c] + (s ? 1.5 : -1.5), DESK_ROWS[r] + 2.1];
export const SEAT_Y = 2.0; // bench top; a seated actor has y = SEAT_Y - 1.5

const d2r = Math.PI / 180;
// ---------------------------------------------------------------- textures
export const terrazzo = (seed: number, base = "#cfc4ae", tile = 96) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let k = 0; k < 2600; k++) { const c = ["#8a7e6a", "#e8e0d0", "#6a6458", "#b0a48c", "#f4eee2"][Math.floor(r() * 5)]; g.fillStyle = c; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4); }
  g.strokeStyle = "rgba(60,50,40,0.35)"; g.lineWidth = 2; for (let x = 0; x <= w; x += tile) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
  grime(g, w, h, seed, 1.2, false);
});
export const paint = (seed: number, color: string, amount = 1) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); grime(g, w, h, seed, amount); });
export const wood = (seed: number, color = "#a8743e") => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let y = 0; y < h; y += 3) { g.strokeStyle = `rgba(${r() < 0.5 ? "60,30,10" : "255,220,170"},${0.06 + r() * 0.08})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + y) * 2); g.stroke(); }
  grime(g, w, h, seed, 0.6, false);
});
export const chalkboard = (lines: string[], seed = 3) => canvasTex(2048, 720, (g, w, h) => {
  g.fillStyle = "#1f3a2e"; g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * w, r() * h, 60 + r() * 200, 20 + r() * 60, r() * 3, 0, 7); g.fill(); } // old wiped chalk
  g.fillStyle = "rgba(245,245,235,0.92)"; g.textAlign = "left"; g.textBaseline = "middle";
  lines.forEach((l, i) => { g.font = `${i === 0 ? 700 : 600} ${i === 0 ? 92 : 76}px 'Comic Sans MS', cursive, Arial`; g.fillText(l, 90, 110 + i * 120); });
  g.fillStyle = "rgba(245,245,235,0.9)"; g.font = "600 56px 'Comic Sans MS', Arial"; g.textAlign = "right"; g.fillText("DATE: 14/12", w - 80, 80);
});
export const poster = (title: string, color: string, seed: number, kind: "map" | "chart" | "solar" | "words") => canvasTex(512, 384, (g, w, h) => {
  g.fillStyle = "#f6f0e0"; g.fillRect(0, 0, w, h); g.fillStyle = color; g.fillRect(0, 0, w, 70);
  g.fillStyle = "#fff"; g.font = "900 44px Poppins, Arial Black, Arial"; g.textAlign = "center"; g.fillText(title, w / 2, 50);
  const r = rng(seed);
  if (kind === "map") { g.fillStyle = "#8fc8e8"; g.fillRect(20, 85, w - 40, h - 105); g.fillStyle = "#7ab05a"; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(60 + r() * (w - 120), 120 + r() * (h - 170), 30 + r() * 60, 20 + r() * 40, r() * 3, 0, 7); g.fill(); } }
  if (kind === "solar") { g.fillStyle = "#101830"; g.fillRect(20, 85, w - 40, h - 105); g.fillStyle = "#ffc83a"; g.beginPath(); g.arc(60, h / 2 + 30, 40, 0, 7); g.fill(); for (let k = 0; k < 7; k++) { g.fillStyle = ["#c8a080", "#e8c070", "#4a8ae8", "#e86a4a", "#d8b080", "#e8d8a0", "#80c8e8"][k]; g.beginPath(); g.arc(130 + k * 50, h / 2 + 30, 6 + (k === 4 ? 14 : k === 5 ? 11 : 5), 0, 7); g.fill(); } }
  if (kind === "chart") { g.strokeStyle = "#333"; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.fillStyle = ["#e84a4a", "#4a8ae8", "#4ab86a", "#e8c03a", "#a04ae8", "#e8884a"][k]; const bh = 40 + r() * 200; g.fillRect(50 + k * 70, h - 30 - bh, 46, bh); } }
  if (kind === "words") { g.fillStyle = "#333"; g.font = "700 30px Arial"; g.textAlign = "left"; for (let k = 0; k < 6; k++) g.fillText(["a² + b² = c²", "E = mc²", "πr²", "x = (-b ± √D)/2a", "H₂O", "NaCl"][k], 30, 120 + k * 42); }
  grime(g, w, h, seed, 0.6, false);
});
const clockTex = (hh: number, mm: number) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#f8f6f0"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = "#2a2a2a"; g.stroke();
  g.fillStyle = "#222"; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 98 - 3, 128 - Math.cos(a) * 98 - 8, 6, 16); }
  const hand = (a: number, len: number, wd: number) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-wd / 2, -len, wd, len + 10); g.restore(); };
  hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, 58, 10); hand((mm / 60) * Math.PI * 2, 88, 6);
  g.fillStyle = "#c82828"; g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill();
});
export const wallClock = (parent: THREE.Object3D, pos: [number, number, number], yaw: number, hh: number, mm: number, r = 1.2) => {
  const h = new THREE.Group(); h.position.set(...pos); h.rotation.y = yaw * d2r; parent.add(h);
  cyl(h, r * 1.06, 0.25, [0, 0, 0], "z", M("#2a2a2a"), 32, false);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ map: clockTex(hh, mm), roughness: 0.4 })); face.position.z = 0.14; h.add(face);
  return h;
};
/** a caged ceiling fan; returns its blade group so the set can spin it */
export const ceilingFan = (parent: THREE.Object3D, pos: [number, number, number], drop = 1.2) => {
  const fan = new THREE.Group(); fan.position.set(...pos); parent.add(fan);
  const dark = M("#3a3a3c"), body = M("#e8e4d8", { roughness: 0.5 });
  cyl(fan, 0.1, drop, [0, -drop / 2, 0], "y", dark, 8, false);
  cyl(fan, 0.5, 0.45, [0, -drop - 0.2, 0], "y", body, 16, false);
  const blades = new THREE.Group(); blades.position.y = -drop - 0.25; fan.add(blades);
  for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3; const b = box(blades, [2.8, 0.06, 0.55], [Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6], body, { cast: false }); b.rotation.y = -a; }
  return blades;
};
export const tubeLight = (parent: THREE.Object3D, pos: [number, number, number], len = 4.4, yaw = 0, k = 2) => {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = yaw * d2r; parent.add(g);
  box(g, [len + 0.4, 0.25, 0.5], [0, 0.12, 0], M("#e8e8e4"), { cast: false });
  const t = cyl(g, 0.12, len, [0, -0.08, 0], "x", new THREE.MeshStandardMaterial({ color: "#fdfdf8", emissive: "#f4f8ff", emissiveIntensity: k }), 8, false); void t;
  return g;
};
/** a window opening's frame with a grill of bars and a sill (the hole itself is left in the wall) */
export const windowFrame = (parent: THREE.Object3D, x0: number, x1: number, y0: number, y1: number, z: number, axis: "x" | "z", frameC = "#3a5a8a") => {
  const fm = M(frameC, { roughness: 0.5 }), bar = M("#2a2c30", { metalness: 0.4, roughness: 0.5 });
  const along = (a: number, b: number, y: number, th = 0.3) => axis === "x" ? box(parent, [b - a, th, 0.5], [(a + b) / 2, y, z], fm, { cast: false }) : box(parent, [0.5, th, b - a], [z, y, (a + b) / 2], fm, { cast: false });
  along(x0, x1, y0); along(x0, x1, y1); along(x0, x1, (y0 + y1) / 2, 0.15);
  for (let u = x0; u <= x1 + 1e-6; u += (x1 - x0) / 2) axis === "x" ? box(parent, [0.3, y1 - y0, 0.5], [u, (y0 + y1) / 2, z], fm, { cast: false }) : box(parent, [0.5, y1 - y0, 0.3], [z, (y0 + y1) / 2, u], fm, { cast: false });
  for (let u = x0 + 0.7; u < x1 - 0.3; u += 0.7) axis === "x" ? cyl(parent, 0.06, y1 - y0, [u, (y0 + y1) / 2, z], "y", bar, 6) : cyl(parent, 0.06, y1 - y0, [z, (y0 + y1) / 2, u], "y", bar, 6);
};
/** a leafy tree (trunk and clumps of foliage) */
export const tree = (parent: THREE.Object3D, x: number, z: number, h = 16, seed = 1, y = 0, leaf = "#3f7a34", flowers?: string) => {
  const r = rng(seed), trunk = M("#5a4232", { roughness: 0.95 });
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.0, h * 0.6, 8), trunk); t.position.set(x, y + h * 0.3, z); t.castShadow = true; parent.add(t);
  const lm = M(leaf, { roughness: 0.9 }), lm2 = M(new THREE.Color(leaf).offsetHSL(0.02, 0, 0.06).getStyle(), { roughness: 0.9 }), fm = flowers ? M(flowers, { roughness: 0.8 }) : null;
  for (let k = 0; k < 9; k++) {
    const s = h * (0.16 + r() * 0.12), m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), r() < 0.5 ? lm : lm2);
    m.position.set(x + (r() - 0.5) * h * 0.55, y + h * (0.62 + r() * 0.3), z + (r() - 0.5) * h * 0.55); m.castShadow = true; m.receiveShadow = true; parent.add(m);
    if (fm && r() < 0.8) for (let q = 0; q < 6; q++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(s * 0.18, 0), fm); f.position.copy(m.position).add(new THREE.Vector3((r() - 0.5) * s * 1.6, (r() - 0.2) * s, (r() - 0.5) * s * 1.6)); parent.add(f); }
  }
};

// ---------------------------------------------------------------- the classroom
export type ClassroomParams = {
  seed: number; college: boolean;
  board: string[];
  /** [col, row] of the desk with mocking notes scribbled on it, or null */
  notes: [number, number] | null;
  /** desks to leave out (["c,r"]) */
  skip: string[];
  wall: string; dado: string;
};
export const CLASSROOM_DEFAULTS: ClassroomParams = { seed: 3, college: false, board: ["ALGEBRA", "x + 5 = 12", "x = 12 - 5 = 7", "HOMEWORK: Ex 4.2"], notes: null, skip: [], wall: "#efe6cc", dado: "#4f8a7c" };

const deskTop = (seed: number, notes: boolean) => canvasTex(512, 192, (g, w, h) => {
  g.drawImage(wood(seed, "#b07a44").image as HTMLCanvasElement, 0, 0, w, h);
  const r = rng(seed); g.strokeStyle = "rgba(60,40,20,0.35)"; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 30); g.stroke(); } // old scratches
  g.fillStyle = "rgba(40,60,160,0.25)"; g.font = "italic 600 26px Arial"; g.fillText(["A+B", "RAJ", "2019", "HI"][seed % 4], 30 + r() * 300, 40 + r() * 100);
  if (notes) {
    const words: [string, string, number, number, number, number][] = [["LOSER", "#c81e1e", 40, 70, -8, 54], ["NERD", "#1e3ac8", 300, 60, 6, 46], ["NOBODY LIKES YOU", "#111", 60, 150, -3, 34], ["ZERO", "#c81e1e", 360, 150, 10, 44]];
    for (const [t, c, x, y, rot, px] of words) { g.save(); g.translate(x, y); g.rotate(rot * d2r); g.fillStyle = c; g.font = `italic 900 ${px}px 'Comic Sans MS', Arial`; g.fillText(t, 0, 0); g.restore(); }
    g.strokeStyle = "#111"; g.lineWidth = 3; g.beginPath(); g.arc(250, 110, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(240, 102); g.lineTo(244, 106); g.moveTo(256, 102); g.lineTo(260, 106); g.moveTo(238, 122); g.quadraticCurveTo(250, 112, 262, 122); g.stroke(); // a sad doodle face
  }
}, [1, 1]);
/** the desk-top texture: a box top maps the canvas top to -Z, so it already reads upright from the bench side (+Z) */
const deskTopTex = (seed: number, notes: boolean) => deskTop(seed, notes);
const twinDesk = (parent: THREE.Object3D, cx: number, z: number, seed: number, notes: boolean, college: boolean) => {
  const g = new THREE.Group(); g.position.set(cx, 0, z); parent.add(g);
  const top = new THREE.MeshStandardMaterial({ map: deskTopTex(seed, notes), roughness: 0.6 }), side = M(college ? "#6a6e76" : "#8a5a30", { roughness: 0.7 }), metal = M(college ? "#3a3c42" : "#2a3a5a", { metalness: 0.4, roughness: 0.5 });
  box(g, [6.2, 0.22, 2.2], [0, 3.5, 0], [side, side, top, side, side, side]);
  box(g, [6.2, 1.9, 0.14], [0, 2.4, -1.05], side);              // front modesty panel
  box(g, [6.0, 0.1, 1.6], [0, 3.15, 0.1], side);                  // book shelf under the top
  for (const sx of [-2.9, 2.9]) { box(g, [0.18, 3.4, 0.18], [sx, 1.7, -0.9], metal); box(g, [0.18, 3.4, 0.18], [sx, 1.7, 0.9], metal); box(g, [0.15, 0.15, 3.8], [sx, 0.3, 1.6], metal); }
  box(g, [6.2, 0.26, 1.6], [0, SEAT_Y - 0.13, 2.1], M(college ? "#4a4e56" : "#9a6436", { roughness: 0.7 })); // bench
  box(g, [6.2, 1.2, 0.15], [0, SEAT_Y + 1.0, 3.0], M(college ? "#4a4e56" : "#9a6436", { roughness: 0.7 }));   // bench back
  for (const sx of [-2.9, 2.9]) { box(g, [0.16, SEAT_Y, 0.16], [sx, SEAT_Y / 2, 2.8], metal); box(g, [0.14, 1.4, 0.14], [sx, SEAT_Y + 0.6, 3.0], metal); }
  // books, a pencil box, a bottle on some desks
  const r = rng(seed);
  if (r() < 0.7 && !notes) { const b = box(g, [1.5, 0.25, 1.1], [-1.4 + r() * 0.4, 3.73, 0.1], M(["#c83a3a", "#2a6ac8", "#e8c03a", "#3aa86a"][Math.floor(r() * 4)])); b.rotation.y = (r() - 0.5) * 0.4; }
  if (r() < 0.5 && !notes) box(g, [1.0, 0.18, 0.35], [1.6, 3.7, -0.4], M("#7a3ac8"));
  if (r() < 0.4 && !notes) cyl(g, 0.22, 0.9, [2.5, 4.05, 0.5], "y", M(r() < 0.5 ? "#3aa8e8" : "#e84a8a", { roughness: 0.3 }), 10);
};
export const buildClassroom = (scene: THREE.Scene, p: ClassroomParams): Vfx[] => {
  const X = 21, Z = 17, H = 13, r = rng(p.seed);
  const wallM = new THREE.MeshStandardMaterial({ map: paint(p.seed, p.college ? "#e8ecef" : p.wall, 0.45), roughness: 0.9 }), dadoM = new THREE.MeshStandardMaterial({ map: paint(p.seed + 1, p.college ? "#5a6878" : p.dado, 0.8), roughness: 0.7 });
  const floor = box(scene, [2 * X, 0.4, 2 * Z], [0, -0.2, 0], new THREE.MeshStandardMaterial({ map: terrazzo(p.seed, p.college ? "#c8ccd0" : "#cfc4ae"), roughness: 0.55 }), { uv: 8, cast: false }); void floor;
  box(scene, [2 * X + 1, 0.4, 2 * Z + 1], [0, H + 0.2, 0], M("#f2f0ea", { roughness: 0.95 }));
  for (const z of [-8, 0, 8]) box(scene, [2 * X, 0.9, 0.8], [0, H - 0.45, z], M("#ecebe4"), { cast: false }); // ceiling beams
  // walls: front, back, right (door), left (windows)
  const wall = (size: [number, number, number], pos: [number, number, number]) => { box(scene, size, pos, wallM, { uv: 10 }); };
  const dado = (size: [number, number, number], pos: [number, number, number]) => { box(scene, size, pos, dadoM, { uv: 10, cast: false }); };
  for (const z of [-Z, Z]) { dado([2 * X, 3.5, 0.4], [0, 1.75, z]); wall([2 * X, H - 3.5, 0.4], [0, 3.5 + (H - 3.5) / 2, z]); }
  // right wall with the door near the front (z -15..-10) and high ventilators
  dado([0.4, 3.5, 2 * Z - 7], [X, 1.75, 3.5]); wall([0.4, H - 3.5, 2 * Z - 7], [X, 3.5 + (H - 3.5) / 2, 3.5]);
  dado([0.4, 3.5, 2], [X, 1.75, -16]); wall([0.4, H - 3.5, 2], [X, 3.5 + (H - 3.5) / 2, -16]);
  wall([0.4, H - 9, 5], [X, 9 + (H - 9) / 2, -12.5]);
  box(scene, [0.5, 9, 0.4], [X, 4.5, -10], M("#6a4a2a"), { cast: false }); box(scene, [0.5, 9, 0.4], [X, 4.5, -15], M("#6a4a2a"), { cast: false }); box(scene, [0.5, 0.4, 5.4], [X, 9, -12.5], M("#6a4a2a"), { cast: false });
  const door = box(scene, [0.25, 8.8, 4.8], [X + 2.3, 4.4, -12.5 + 2.4], M("#7a4e2a", { roughness: 0.6 })); door.rotation.y = -1.2; // open door
  sign(scene, [p.college ? "ROOM 204" : "CLASS 8-B"], [X - 0.25, 10.4, -12.5], 3.4, 1, { bg: "#1e3a7a", fg: "#ffffff", yaw: -90 });
  // left wall: four big windows with grills, sunlight comes through them
  const wins = [-11, -2.5, 6, 14];
  const holes = wins.map((c) => [c - 3, c + 3]);
  let z0 = -Z;
  for (const [a, b] of holes) { wall([0.4, 5.5, a - z0], [-X, 3.5 + 5.5 / 2 + 0.0, (a + z0) / 2]); z0 = b; }
  wall([0.4, 5.5, Z - z0], [-X, 3.5 + 2.75, (Z + z0) / 2]);
  dado([0.4, 3.5, 2 * Z], [-X, 1.75, 0]); wall([0.4, H - 9, 2 * Z], [-X, 9 + (H - 9) / 2, 0]);
  for (const c of wins) windowFrame(scene, c - 3, c + 3, 3.5, 9, -X, "z", p.college ? "#6a7078" : "#3a5a8a");
  for (const c of wins) box(scene, [0.9, 0.2, 6.2], [-X + 0.3, 3.5, c], M("#d8d0c0"), { cast: false });
  // outside the windows: trees, a wall, the sky (from the look)
  for (let k = 0; k < 7; k++) tree(scene, -X - 14 - r() * 18, -26 + k * 9 + r() * 4, 18 + r() * 8, p.seed + k * 5, -3, r() < 0.3 ? "#4a8a3a" : "#3f7a34", !p.college && r() < 0.3 ? "#e84a2a" : undefined);
  box(scene, [1, 6, 80], [-X - 36, 0, 0], M("#c8b890"));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M("#7a8a4a", { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set(-X - 60, -3, 0); scene.add(ground);
  // the front: blackboard (or whiteboard), dais, teacher's table
  const boardM = p.college ? new THREE.MeshStandardMaterial({ map: canvasTex(2048, 720, (g, w, h) => { g.fillStyle = "#f4f6f6"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a3a8a"; g.font = "700 90px Arial"; p.board.forEach((l, i) => g.fillText(l, 90, 130 + i * 120)); grime(g, w, h, 5, 0.3, false); }), roughness: 0.25 }) : new THREE.MeshStandardMaterial({ map: chalkboard(p.board, p.seed), roughness: 0.85 });
  box(scene, [20, 7, 0.2], [0, 7.6, -Z + 0.35], [M("#5a3a22"), M("#5a3a22"), M("#5a3a22"), M("#5a3a22"), boardM, M("#5a3a22")], { cast: false });
  for (const [w, h, x, y] of [[20.6, 0.35, 0, 11.2], [20.6, 0.35, 0, 4.0], [0.35, 7.4, -10.2, 7.6], [0.35, 7.4, 10.2, 7.6]] as const) box(scene, [w, h, 0.4], [x, y, -Z + 0.4], M(p.college ? "#9aa0a8" : "#6a4428"), { cast: false });
  box(scene, [20, 0.2, 0.7], [0, 3.85, -Z + 0.6], M("#6a4428")); // chalk tray
  for (let k = 0; k < 4; k++) cyl(scene, 0.07, 0.5, [-6 + k * 0.9, 4.05, -Z + 0.6], "x", M(["#ffffff", "#ffe8a0", "#ffb0c0", "#ffffff"][k]), 6);
  box(scene, [0.9, 0.35, 0.45], [5, 4.1, -Z + 0.6], M("#3a2a20"));
  box(scene, [30, 0.8, 6], [0, 0.4, -Z + 3], new THREE.MeshStandardMaterial({ map: wood(p.seed + 7, "#9a6a3a"), roughness: 0.7 }), { uv: 6 }); // dais
  const tg = new THREE.Group(); tg.position.set(9, 0.8, -Z + 4); scene.add(tg);
  box(tg, [6, 0.3, 3], [0, 3.6, 0], new THREE.MeshStandardMaterial({ map: wood(p.seed + 8, "#7a4a24"), roughness: 0.6 }));
  box(tg, [5.6, 3.4, 0.2], [0, 1.8, 1.35], M("#6a3e1e")); for (const sx of [-2.8, 2.8]) box(tg, [0.3, 3.5, 2.8], [sx, 1.75, 0], M("#6a3e1e"));
  box(tg, [1.8, 0.4, 1.3], [-1.6, 3.95, 0], M("#2a5ac8")); box(tg, [1.6, 0.3, 1.2], [-1.5, 4.3, 0.05], M("#e8e0c8"));
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), M("#3a8ae0", { roughness: 0.4 })); globe.position.set(1.8, 4.9, -0.3); tg.add(globe);
  cyl(tg, 0.08, 0.6, [1.8, 4.05, -0.3], "y", M("#c8a040", { metalness: 0.6 }));
  cyl(tg, 0.3, 0.9, [0.4, 4.2, 0.4], "y", M("#e8e0d0"), 10); for (let k = 0; k < 4; k++) cyl(tg, 0.05, 0.8, [0.3 + k * 0.07, 4.8, 0.4], "y", M(["#c83a3a", "#2a2a2a", "#2a6ac8", "#3a3a3a"][k]), 4);
  // the teacher's chair
  box(tg, [2, 0.25, 2], [0, 2.0, -2.2], M("#5a3a22")); box(tg, [2, 2.2, 0.2], [0, 3.2, -3.1], M("#5a3a22"));
  // desks
  for (let c = 0; c < 3; c++) for (let rr = 0; rr < DESK_ROWS.length; rr++) if (!p.skip.includes(`${c},${rr}`)) twinDesk(scene, DESK_COLS[c], DESK_ROWS[rr], p.seed * 31 + c * 7 + rr, !!p.notes && p.notes[0] === c && p.notes[1] === rr, p.college);
  // walls: posters, a notice board, a clock, a cupboard, bags on hooks, a dustbin and a broom
  const posters: [string, string, "map" | "chart" | "solar" | "words"][] = p.college ? [["PHYSICS LAB", "#2a4a8a", "words"], ["PLACEMENTS", "#c83a3a", "chart"], ["WORLD", "#2a7a4a", "map"]] : [["OUR SOLAR SYSTEM", "#1e2a6a", "solar"], ["WORLD MAP", "#2a7a4a", "map"], ["FORMULAS", "#c83a3a", "words"], ["CLASS RESULTS", "#8a3ac8", "chart"]];
  posters.forEach(([t, c, k], i) => { const pm = new THREE.MeshStandardMaterial({ map: poster(t, c, p.seed + i, k), roughness: 0.8 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.75), pm); pl.position.set(-14 + i * 9, 8, Z - 0.25); pl.rotation.y = Math.PI; scene.add(pl); });
  for (const [z, t, c, k] of [[-4, "SCIENCE", "#3a8a5a", "chart"], [8, "MATHS", "#c87a2a", "words"]] as const) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), new THREE.MeshStandardMaterial({ map: poster(t, c, p.seed + 9, k), roughness: 0.8 })); pl.position.set(X - 0.25, 7.5, z); pl.rotation.y = -Math.PI / 2; scene.add(pl); }
  wallClock(scene, [-13, 9.8, -Z + 0.3], 0, 9, 15);
  sign(scene, [p.college ? "SILENCE PLEASE" : "THINK BEFORE YOU SPEAK"], [13.5, 11.8, -Z + 0.3], 6, 0.9, { bg: "#f2e8c8", fg: "#8a2a1a" });
  box(scene, [6, 8, 2.2], [16, 4, Z - 1.3], M("#7a8a96", { metalness: 0.3, roughness: 0.5 })); box(scene, [0.1, 7.6, 0.1], [16, 4, Z - 2.42], M("#333"));
  for (let k = 0; k < 6; k++) { const bg = box(scene, [1.5, 1.8, 0.8], [-18 + k * 2.2, 4.6, Z - 0.7], M(["#c83a3a", "#2a5ac8", "#2a8a5a", "#e8a02a", "#6a3ac8", "#1a1a1a"][k], { roughness: 0.8 })); bg.rotation.z = (r() - 0.5) * 0.15; cyl(scene, 0.06, 0.6, [-18 + k * 2.2, 5.7, Z - 0.4], "z", M("#888"), 5); }
  cyl(scene, 0.8, 1.8, [19, 0.9, -8], "y", M("#2a6a3a", { roughness: 0.6 }), 14);
  const broom = cyl(scene, 0.08, 5, [19.8, 2.5, -5], "y", M("#c8a060"), 6); broom.rotation.z = 0.12;
  // lights and fans
  const fans: THREE.Object3D[] = [];
  for (const x of [-9, 9]) for (const z of [-7, 7]) fans.push(ceilingFan(scene, [x, H, z], 1.4));
  for (const x of [-14, 0, 14]) for (const z of [-11, 1, 12]) tubeLight(scene, [x, H - 0.3, z], 4.4, 90, 0.9);
  for (const [x, z] of [[-10, -6], [10, -6], [-10, 8], [10, 8]]) { const l = new THREE.PointLight("#f4f6ff", 28, 30, 1.8); l.position.set(x, H - 1.5, z); scene.add(l); }
  void halo;
  return [{ object: new THREE.Group(), update: (f) => { for (const b of fans) b.rotation.y = f * 0.5; } }];
};

// ---------------------------------------------------------------- the open corridor of the school (first floor)
// Floor y = 0, along X from -90 to 90. Classroom wall at z = -7 (doors every 30 studs), railing at z = 7, open to the
// courtyard below (ground at y = -13).
export type CorridorParams = { seed: number; college: boolean; wall: string; trim: string };
export const CORRIDOR_DEFAULTS: CorridorParams = { seed: 4, college: false, wall: "#efe2bc", trim: "#8a2a2a" };
export const buildCorridor = (scene: THREE.Scene, p: CorridorParams): Vfx[] => {
  const X0 = -90, X1 = 90, H = 11, r = rng(p.seed);
  const wallM = new THREE.MeshStandardMaterial({ map: paint(p.seed, p.college ? "#e4e8ec" : p.wall, 1.4), roughness: 0.9 });
  const trimM = M(p.college ? "#3a4a5a" : p.trim, { roughness: 0.7 });
  box(scene, [X1 - X0, 0.5, 14], [0, -0.25, 0], new THREE.MeshStandardMaterial({ map: terrazzo(p.seed, p.college ? "#c8ccd0" : "#d4c8b0", 64), roughness: 0.5 }), { uv: 6, cast: false });
  box(scene, [X1 - X0, 1.0, 16], [0, H + 0.5, 0.5], M("#e8e4da"), { cast: false });
  box(scene, [X1 - X0, 12.5, 16], [0, -6.75 - 0.5, 0.5], M(p.college ? "#c8ccd0" : p.wall)); // the floor slab's face seen from below
  // classroom wall with doors (every 30) and grilled windows between them
  for (let x = X0; x < X1; x += 30) {
    const dx = x + 6;
    box(scene, [3.5, H, 0.5], [dx - 3.75, H / 2, -7], wallM, { uv: 10, cast: false }); // left of door
    box(scene, [5, H - 8.6, 0.5], [dx + 0.5, 8.6 + (H - 8.6) / 2, -7], wallM, { uv: 10, cast: false });
    box(scene, [5, 8.6, 0.2], [dx + 0.5, 4.3, -7.6], M("#2a2622")); // dark doorway (the class inside)
    const dr = box(scene, [0.25, 8.4, 4.8], [dx - 1.9, 4.2, -5.0], M(p.college ? "#5a6470" : "#7a4e2a", { roughness: 0.6 })); dr.rotation.y = 1.25;
    box(scene, [5.6, 0.4, 0.6], [dx + 0.5, 8.8, -6.9], trimM, { cast: false });
    sign(scene, [p.college ? `LAB ${(x - X0) / 30 + 1}` : ["7-A", "7-B", "8-A", "8-B", "9-A", "9-B"][((x - X0) / 30) % 6]], [dx + 0.5, 9.8, -6.7], 2.6, 0.9, { bg: "#1e3a7a", fg: "#fff" });
    // windows: x from dx+3 to dx+24
    box(scene, [21, 3.4, 0.5], [dx + 13.5, 1.7, -7], M(p.college ? "#5a6878" : "#4f8a7c"), { uv: 10, cast: false });
    box(scene, [21, H - 8.4, 0.5], [dx + 13.5, 8.4 + (H - 8.4) / 2, -7], wallM, { uv: 10, cast: false });
    for (const wx of [dx + 6.5, dx + 13.5, dx + 20.5]) {
      box(scene, [6.6, 5, 0.2], [wx, 5.9, -7.5], new THREE.MeshStandardMaterial({ color: "#5a6a60", emissive: "#3a4a40", emissiveIntensity: 0.3, roughness: 0.5 }));
      for (let u = -3; u <= 3.01; u += 0.75) cyl(scene, 0.06, 5, [wx + u, 5.9, -7.0], "y", M("#2a2c30", { metalness: 0.4 }), 5);
      box(scene, [6.8, 0.3, 0.5], [wx, 3.4, -6.9], trimM, { cast: false });
    }
    box(scene, [0.6, H, 0.6], [dx + 3.0, H / 2, -6.9], trimM, { cast: false });
    // a notice board, a water cooler or a dustbin by some doors
    if (r() < 0.6) { const nb = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), new THREE.MeshStandardMaterial({ map: canvasTex(512, 340, (g, w, h) => { g.fillStyle = "#a87a4a"; g.fillRect(0, 0, w, h); const q = rng(x + 99); for (let k = 0; k < 7; k++) { g.fillStyle = ["#fff", "#ffe8a0", "#c8e8ff", "#ffd0d8"][k % 4]; g.save(); g.translate(30 + q() * (w - 120), 30 + q() * (h - 110)); g.rotate((q() - 0.5) * 0.2); g.fillRect(0, 0, 90 + q() * 40, 70 + q() * 30); g.fillStyle = "#555"; for (let l = 0; l < 4; l++) g.fillRect(8, 14 + l * 12, 60 + q() * 30, 3); g.fillStyle = "#c82828"; g.beginPath(); g.arc(45, 6, 5, 0, 7); g.fill(); g.restore(); } }), roughness: 0.9 })); nb.position.set(dx - 3.6, 6, -6.7); scene.add(nb); }
  }
  // railing side: parapet, pillars, a steel rail, flower pots
  const par = new THREE.MeshStandardMaterial({ map: paint(p.seed + 5, p.college ? "#d4d8dc" : p.wall, 1.6), roughness: 0.9 });
  box(scene, [X1 - X0, 3.2, 0.8], [0, 1.6, 7], par, { uv: 10 });
  box(scene, [X1 - X0, 0.3, 1.2], [0, 3.35, 7], trimM, { cast: false });
  cyl(scene, 0.12, X1 - X0, [0, 4.6, 7.2], "x", STEEL(), 8);
  for (let x = X0; x <= X1; x += 15) { box(scene, [1.2, H, 1.2], [x, H / 2, 7], par, { uv: 10 }); box(scene, [1.4, 0.6, 15.8], [x, H - 0.3, 0], M("#e2ded4"), { cast: false }); }
  for (let x = X0 + 2; x < X1; x += 9) { const pot = cyl(scene, 0.55, 0.9, [x + r() * 2, 3.95, 7.1], "y", M("#b0603a"), 10); void pot; const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), M("#3f8a3a")); pl.position.set(x + 0.5, 4.8, 7.1); pl.castShadow = true; scene.add(pl); }
  for (let x = X0 + 8; x < X1; x += 24) tubeLight(scene, [x, H - 0.1, 0], 4.4, 0, 1.6);
  // below: the courtyard with trees, the other wing of the building across it
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshStandardMaterial({ map: terrazzo(p.seed + 3, "#b8a888", 96), roughness: 1 })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, -13, 60); scene.add(yard);
  for (let k = 0; k < 10; k++) tree(scene, X0 + k * 20 + r() * 8, 22 + r() * 20, 26 + r() * 6, p.seed + k * 13, -13, "#3f7a34", !p.college && r() < 0.4 ? "#e8502a" : undefined);
  const wing = new THREE.MeshStandardMaterial({ map: canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = p.college ? "#c8d0d8" : p.wall; g.fillRect(0, 0, w, h); grime(g, w, h, p.seed, 1.4);
    for (let fl = 0; fl < 3; fl++) { g.fillStyle = p.college ? "#3a4a5a" : p.trim; g.fillRect(0, fl * (h / 3) + h / 3 - 14, w, 14); for (let k = 0; k < 10; k++) { g.fillStyle = "#2a3038"; g.fillRect(30 + k * 100, fl * (h / 3) + 30, 60, 80); } }
  }), roughness: 0.9 });
  box(scene, [260, 42, 14], [0, 8, 92], wing);
  return [];
};

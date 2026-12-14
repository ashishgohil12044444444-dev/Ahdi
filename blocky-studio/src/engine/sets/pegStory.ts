// Sets for "Don't Grab The Pegs": the Peg Wall with its four slots, a backyard, the Orchards, the Quarry and the Castle.
// Layout facts the story generator relies on are exported (PEG); keep projects/peg-wall/make_story.py in step.
import * as THREE from "three";
import { rng } from "../core/rng";
import { Avatar } from "../avatar/build";
import type { CharacterDef } from "../../schema/cast";
import { noiseCanvas } from "../tex/textures";
import { groundRelief, rubbleMaterial } from "../tex/relief";
import { vfx, type Vfx } from "../vfx";
import { cliffDressing, crowdPegs, distantPegWall, hayPile, holeShaft, logFrame, mountains, pine, slotFacade, type CrowdPeg } from "./pegDetail";

// ---------------------------------------------------------------------------------------------------- shared bits
const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const box = (parent: THREE.Object3D, mat: THREE.Material, size: [number, number, number], pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...pos); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
const cyl = (parent: THREE.Object3D, mat: THREE.Material, r0: number, r1: number, h: number, pos: [number, number, number], seg = 16, rot: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
  m.position.set(...pos); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
const ball = (parent: THREE.Object3D, mat: THREE.Material, r: number, pos: [number, number, number]) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat); m.position.set(...pos); m.castShadow = true; parent.add(m); return m;
};
const grass = (seed: number, size = 600, light = "#7fbf4a", dark = "#4f8a2c", cut?: [number, number, number, number]) => {
  const c = noiseCanvas({ size: 1024, seed, dark, light, baseCells: 32, octaves: 5, contrast: 1.4, grain: 0.3 });
  let geo: THREE.BufferGeometry = new THREE.PlaneGeometry(size, size);
  if (cut) {
    // a square with a rectangular hole (world x0,z0 to x1,z1); the plane lies with local y = -world z
    const h = size / 2, sh = new THREE.Shape([new THREE.Vector2(-h, -h), new THREE.Vector2(h, -h), new THREE.Vector2(h, h), new THREE.Vector2(-h, h)]);
    sh.holes.push(new THREE.Path([new THREE.Vector2(cut[0], -cut[1]), new THREE.Vector2(cut[0], -cut[3]), new THREE.Vector2(cut[2], -cut[3]), new THREE.Vector2(cut[2], -cut[1])]));
    geo = new THREE.ShapeGeometry(sh);
    const pos = geo.getAttribute("position"), uv = geo.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / size + 0.5, pos.getY(i) / size + 0.5);
  }
  const g = new THREE.Mesh(geo, groundRelief(c, seed + 3, { repeat: [size / 24, size / 24], strength: 1.6, roughness: 0.95, cells: 64 }));
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; return g;
};
const gravel = (seed: number, size: number, light: string, dark: string) => {
  const c = noiseCanvas({ size: 1024, seed, dark, light, baseCells: 48, octaves: 5, contrast: 1.8, grain: 0.6 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), groundRelief(c, seed + 3, { repeat: [size / 20, size / 20], strength: 2.4, roughness: 0.95, cells: 80 }));
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; return g;
};
const rockMat = (seed: number, w: number, h: number, light = "#d2c2aa", dark = "#9a8a74") =>
  rubbleMaterial({ seed, light, dark, mortar: "#3a322c", repeat: [w / 30, h / 30], strength: 4, variation: 1.2,
    courses: { rows: 14, width: [3, 9], rowVar: 0.5, joint: 0.12, round: 0.3, wobble: 0.35 } }).material;

/** a leafy blocky tree: trunk plus clustered cubes, optional apples */
const tree = (parent: THREE.Object3D, x: number, z: number, seed: number, o: { h?: number; apples?: number; leaf?: string } = {}) => {
  const r = rng(seed), h = o.h ?? 6 + r() * 2, g = new THREE.Group();
  const bark = M("#6a4628"), leaf = M(o.leaf ?? "#3f8f34"), leaf2 = M("#2f7428"), apple = M("#d4202a", { roughness: 0.45 });
  cyl(g, bark, 0.45, 0.6, h, [0, h / 2, 0], 8);
  for (const [a, b] of [[0.6, 1.4], [-0.9, 1.1], [1.3, -0.4]]) cyl(g, bark, 0.18, 0.25, 2.2, [a * 0.6, h - 0.8, b * 0.4], 6, [b * 0.3, 0, -a * 0.5]);
  for (let i = 0; i < 7; i++) {
    const s = 2.2 + r() * 1.6;
    box(g, i % 2 ? leaf : leaf2, [s, s * 0.85, s], [(r() - 0.5) * 3.6, h + 0.6 + r() * 2.2, (r() - 0.5) * 3.6], [0, r() * 1.5, 0]);
  }
  for (let i = 0; i < (o.apples ?? 0); i++) { const a = r() * Math.PI * 2, rad = 1.6 + r() * 1.2; ball(g, apple, 0.28, [Math.cos(a) * rad, h + 0.2 + r() * 2.8, Math.sin(a) * rad + 0.6]); }
  g.position.set(x, 0, z); parent.add(g); return g;
};

/** a painted wooden sign board with a word and a little picture */
const sign = (parent: THREE.Object3D, text: string, icon: string, pos: [number, number, number], w = 12, h = 3.6, color = "#7a5230") => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / w);
  const g = c.getContext("2d")!;
  g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; for (let y = 40; y < c.height; y += 70) { g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
  g.strokeStyle = "#3a2414"; g.lineWidth = 22; g.strokeRect(11, 11, c.width - 22, c.height - 22);
  g.fillStyle = "#f6ecd8"; g.font = `bold ${Math.round(c.height * 0.5)}px Poppins, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, c.width * 0.58, c.height * 0.54);
  g.font = `${Math.round(c.height * 0.55)}px sans-serif`; g.fillText(icon, c.width * 0.14, c.height * 0.55);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), [M(color), M(color), M(color), M(color), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), M(color)]);
  m.position.set(...pos); m.castShadow = true; parent.add(m);
  for (const sx of [-1, 1]) cyl(parent, M("#3a3a3a", { metalness: 0.6, roughness: 0.4 }), 0.12, 0.12, 0.9, [pos[0] + sx * (w / 2 - 1), pos[1] + h / 2 + 0.3, pos[2] - 0.2], 6);
  return m;
};

/** a white picket fence along a line, with posts and two rails */
const picketFence = (parent: THREE.Object3D, a: [number, number], b: [number, number], color = "#f2efe8", h = 3) => {
  const mat = M(color), len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const g = new THREE.Group(); g.position.set(a[0], 0, a[1]); g.rotation.y = yaw; parent.add(g);
  for (let d = 0; d <= len; d += 0.8) { const post = d % 4 < 0.8; box(g, mat, post ? [0.45, h + 0.4, 0.45] : [0.32, h, 0.14], [0, (post ? h + 0.4 : h) / 2, d]); if (!post) box(g, mat, [0.23, 0.23, 0.1], [0, h, d], [0, 0, Math.PI / 4]); }
  for (const y of [h * 0.3, h * 0.75]) box(g, mat, [0.12, 0.28, len], [-0.15, y, len / 2]);
  return g;
};

/** a far, huge Peg Wall seen from town: tall rock with rows of pale specks */
const distantWall = (parent: THREE.Object3D, z: number, seed: number) => distantPegWall(parent, z * 0.62, seed);
const distantWallOld = (parent: THREE.Object3D, z: number, seed: number, w = 520, h = 260) => {
  const m = box(parent, rockMat(seed, w, h, "#9a8f84", "#6a6058"), [w, h, 40], [0, h / 2, z]);
  m.castShadow = false;
  const pale = new THREE.MeshBasicMaterial({ color: "#e8e8f0" }), r = rng(seed);
  for (let row = 0; row < 14; row++) for (let col = 0; col < 26; col++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1.6, 6, 4), pale);
    s.position.set(-w * 0.42 + col * (w * 0.84 / 25) + (row % 2) * 8 + (r() - 0.5) * 2, 40 + row * 15, z + 21); parent.add(s);
  }
};

// ---------------------------------------------------------------------------------------------------- the Peg Wall
export const PEG = { rows: 10, dx: 10, dy: 9, y0: 26, z: 1.6, top: 118, slotW: 16, slotH: 16,
  slots: { castle: -24, orchards: -8, quarry: 8, hole: 24 } };
/** where peg (row 0 = bottom, col) stands: x, y of its hips, z of its body */
export const pegAt = (row: number, col: number) => {
  const odd = row % 2 === 0, n = odd ? 6 : 7; // the bottom row has 6, one right above each slot's middle (x = -25 .. 25)
  const x = (col - (n - 1) / 2) * PEG.dx;
  return { x, y: PEG.y0 + row * PEG.dy, z: PEG.z, n };
};

const STONE_PERSON: CharacterDef = { skin: "#f6f6fa", ink: "#1730e0", outline: "#1730e0", hair: { style: "bald", color: "#f6f6fa" },
  outfit: { torso: { kind: "plain", color: "#f6f6fa" }, legs: { color: "#f6f6fa", shoes: "#f6f6fa" } } };
const STONE_HAIR = ["bald", "sidePart", "ponytail", "bob", "tufts", "bun", "beanie", "curly"] as const;
const STONE_FACES = ["blank", "dotSmile", "deadpan", "worried", "neutralTalk", "happyArcs", "smug"];

export type PegWallParams = { skip: string[]; people: boolean; signs: boolean; seed: number; cake: boolean; holeLight: number };
export const PEG_WALL_DEFAULTS: PegWallParams = { skip: [], people: true, signs: true, seed: 3, cake: true, holeLight: 0 };

export const buildPegWall = (scene: THREE.Scene, p: PegWallParams): Vfx[] => {
  const fx: Vfx[] = [];
  const r = rng(p.seed);
  scene.add(grass(41, 700, "#8cb860", "#5e8a3c", [PEG.slots.hole - 5, -0.05, PEG.slots.hole + 5, 8.05])); // open over the Hole's shaft
  // the plaza in front of the slots, where the town stands to watch
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), rubbleMaterial({ seed: 5, light: "#c8b8a2", dark: "#9a8a76", mortar: "#5a4c40", repeat: [90 / 20, 60 / 20], strength: 2, cavity: 0.25, roughness: 0.8,
    courses: { rows: 10, width: [1, 2], rowVar: 0.15, joint: 0.07, round: 0.1, wobble: 0.05 } }).material);
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, 39.6); /* starts at the slots' front (z 9.6): it used to pave over the Hole */ plaza.receiveShadow = true; scene.add(plaza);

  // the cliff: layered rock, much wider than the board, with a crown of grass
  const W = 230, H = PEG.top;
  // natural rock, not masonry: irregular cells with thin dark cracks (the reference's cliff is rough rock, not courses)
  const cliffRock = (seed: number, w: number, h: number, light: string, dark: string) =>
    groundRelief(noiseCanvas({ size: 1024, seed, dark, light, baseCells: 14, octaves: 6, contrast: 1.7, grain: 0.5 }), seed + 3, { repeat: [w / 46, h / 46], strength: 4.5, roughness: 0.95, cells: 36, cavity: 0.6 });
  box(scene, cliffRock(7, W, H, "#b3a28a", "#6c5d4f"), [W, H, 40], [0, H / 2, -20]);
  box(scene, M("#6aa040"), [W, 1.2, 40], [0, H + 0.6, -20]);
  for (const sx of [-1, 1]) box(scene, cliffRock(8, 40, H, "#a8987f", "#62554a"), [40, H * 0.92, 60], [sx * (W / 2 + 10), H * 0.46, -40]);
  mountains(scene, p.seed + 20); // shoulders of the cliff
  // the drop ledge at the top: a timber deck with rails and a plank sticking out over the board
  const wood = M("#8a5a32"), woodDark = M("#5e3c20");
  box(scene, wood, [16, 1, 12], [0, H - 0.5, 4]);
  for (let x = -7.5; x <= 7.5; x += 1.5) box(scene, woodDark, [1.4, 0.15, 12], [x, H + 0.02, 4]);
  for (const sx of [-1, 1]) { for (let z = -1; z <= 9.5; z += 2.6) box(scene, woodDark, [0.4, 3, 0.4], [sx * 7.8, H + 1.5, z]); box(scene, wood, [0.35, 0.35, 11], [sx * 7.8, H + 3, 4]); }
  box(scene, wood, [3, 0.5, 8], [0, H - 0.2, 13]);
  for (const sx of [-1, 1]) box(scene, woodDark, [0.6, 6, 0.6], [sx * 6, H - 3, 9.6], [0.5, 0, 0]); // struts
  // bunting along the ledge
  const flags = ["#d61f1f", "#f2c230", "#1f9c3a", "#2b6fd6"];
  for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1, 3), M(flags[i % 4])); f.rotation.x = Math.PI; f.position.set(-7 + (i / 11) * 14, H + 2.4, 10.2); scene.add(f); }

  // the four slots
  const S = PEG.slots, sh = PEG.slotH;
  const divider = rockMat(9, 12, sh, "#b8aa96", "#857664");
  for (const x of [-32, -16, 0, 16, 32]) { box(scene, divider, [1.8, sh, 12], [x, sh / 2, 4]); box(scene, M("#7a6e64"), [2.4, 1, 12.4], [x, sh + 0.5, 4]); }
  // castle slot: gold floor, a red carpet, a gold arch, a cake on a stand, flags
  const gold = M("#e6b43a", { metalness: 0.35, roughness: 0.45 });
  box(scene, M("#f0dca0"), [14.2, 0.3, 12], [S.castle, 0.15, 4]);
  box(scene, M("#b01c1c"), [4, 0.34, 11], [S.castle, 0.17, 4.5]);
  for (const sx of [-1, 1]) cyl(scene, gold, 0.6, 0.7, 11, [S.castle + sx * 4.5, 5.5, -1], 12);
  box(scene, gold, [10.4, 1.4, 1.4], [S.castle, 11.3, -1]);
  for (const sx of [-1, 0, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 4), gold); c.position.set(S.castle + sx * 4.5, 12.9, -1); scene.add(c); }
  if (p.cake) {
    cyl(scene, M("#f4f0ea"), 0.4, 0.6, 2.4, [S.castle, 1.2, 2.5], 12);
    cyl(scene, M("#f4f0ea"), 2.2, 2.2, 0.2, [S.castle, 2.5, 2.5], 20);
    const tiers: [number, number, string][] = [[1.8, 1.1, "#f7c6d6"], [1.3, 0.9, "#fff6e8"], [0.8, 0.8, "#f7c6d6"]];
    let y = 2.6;
    for (const [rad, h, col] of tiers) { cyl(scene, M(col, { roughness: 0.6 }), rad, rad, h, [S.castle, y + h / 2, 2.5], 24); cyl(scene, M("#d43a6a"), rad + 0.05, rad + 0.05, 0.14, [S.castle, y + h - 0.05, 2.5], 24); y += h; }
    for (let i = 0; i < 8; i++) ball(scene, M("#d4202a", { roughness: 0.4 }), 0.18, [S.castle + Math.cos(i * 0.8) * 1.6, 3.75, 2.5 + Math.sin(i * 0.8) * 1.6]);
    cyl(scene, M("#f2f2f2"), 0.06, 0.06, 0.6, [S.castle, y + 0.3, 2.5], 6);
    fx.push(vfx.get("flame")({ pos: [S.castle, y + 0.75, 2.5], size: 0.35, light: 0 }, 77));
  }
  // orchard slot: grass, an apple tree, a basket
  box(scene, M("#6aa84a"), [14.2, 0.3, 12], [S.orchards, 0.15, 4]);
  tree(scene, S.orchards - 3, -0.5, 12, { h: 6, apples: 14 });
  cyl(scene, M("#b0803e"), 0.9, 0.7, 0.9, [S.orchards + 4, 0.75, 6], 14);
  for (let i = 0; i < 6; i++) ball(scene, M("#d0202a", { roughness: 0.5 }), 0.28, [S.orchards + 4 + Math.cos(i) * 0.4, 1.3, 6 + Math.sin(i) * 0.4]);
  // quarry slot: dark gravel, a cart on rails, a pickaxe, a lamp
  box(scene, M("#5e5a56"), [14.2, 0.3, 12], [S.quarry, 0.15, 4]);
  for (const sx of [-1, 1]) box(scene, M("#7a7a80", { metalness: 0.6, roughness: 0.4 }), [0.2, 0.2, 11], [S.quarry + sx * 1, 0.4, 4]);
  for (let z = -1; z < 10; z += 1.4) box(scene, woodDark, [3, 0.18, 0.5], [S.quarry, 0.32, z]);
  box(scene, M("#6a5040"), [3.2, 2, 4], [S.quarry, 1.8, 3]);
  for (let i = 0; i < 6; i++) box(scene, M("#9a948c", { flatShading: true }), [0.9, 0.7, 0.8], [S.quarry + (i % 3 - 1) * 0.9, 3.1, 2.4 + Math.floor(i / 3) * 1.2], [i, i * 2, 0]);
  cyl(scene, woodDark, 0.15, 0.15, 6, [S.quarry + 5, 3, 0], 6);
  fx.push(vfx.get("flame")({ pos: [S.quarry + 5, 6.2, 0.2], size: 0.5, light: 0 }, 78));
  // the Hole: a black pit with a timber fence round it
  box(scene, M("#3a3430"), [14.2, 0.3, 2], [S.hole, 0.15, -1]);
  box(scene, M("#3a3430"), [14.2, 0.3, 2], [S.hole, 0.15, 9]);
  for (const sx of [-1, 1]) box(scene, M("#3a3430"), [2.2, 0.3, 12], [S.hole + sx * 6, 0.15, 4]);
  holeShaft(scene, S.hole, 4, 10, 8, p.seed + 31);
  const fenceWood = M("#5a4030");
  for (const [a, b] of [[[S.hole - 5.4, 8.6], [S.hole + 5.4, 8.6]], [[S.hole - 5.4, -0.4], [S.hole - 5.4, 8.6]], [[S.hole + 5.4, -0.4], [S.hole + 5.4, 8.6]]] as [[number, number], [number, number]][]) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
    const g = new THREE.Group(); g.position.set(a[0], 0, a[1]); g.rotation.y = yaw; scene.add(g);
    for (let d = 0; d <= len + 0.01; d += 2.25) box(g, fenceWood, [0.4, 2.6, 0.4], [0, 1.3, d]);
    for (const y of [0.9, 2.1]) box(g, fenceWood, [0.18, 0.35, len], [0, y, len / 2], [0, 0, (y - 1.5) * 0.05]);
  }
  // a skull-and-bones warning painted on a board on the Hole's fence
  sign(scene, "KEEP OUT", "☠", [S.hole - 3.2, 1.5, 8.9], 4.2, 1.15, "#4a3020");
  if (p.holeLight > 0) fx.push(vfx.get("steam")({ pos: [S.hole, -0.6, 4], count: 6, spread: 5, rise: 1.2, size: 2.2, color: "#7c96c4", opacity: 0.14 }, 79)); // a thin cold breath off the pebbles (a big dark plume read as a moon)
  if (p.signs) slotFacade(scene, [
    { x: S.castle, text: "THE CASTLE", icon: "👑", bg: "#9a1620" }, { x: S.orchards, text: "THE ORCHARDS", icon: "🍎", bg: "#2f6a2a" },
    { x: S.quarry, text: "THE QUARRY", icon: "⚒", bg: "#3c3a3a" }, { x: S.hole, text: "THE HOLE", icon: "●", bg: "#141418", fg: "#e8e8f0" }], 11.2, p.seed + 40);

  // the pegs: carved stone people in rock sockets. The story's grid (rows 0-9, 10 apart) plus hundreds more across the
  // whole cliff so wide shots read as a wall covered in pegs. Cells the story stages an actor in are left empty.
  const list: CrowdPeg[] = [];
  for (let row = 0; row < PEG.rows; row++) {
    const n = pegAt(row, 0).n;
    for (let col = 0; col < n; col++) { const { x, y, z } = pegAt(row, col); list.push({ x, y, z, empty: !p.people || p.skip.includes(`${row},${col}`) }); }
    const { y } = pegAt(row, 0), off = row % 2 === 0 ? 5 : 0; // the same stagger as the grid
    for (let x = 35 + off; x <= W / 2 - 6; x += 10) for (const sx of [-1, 1]) list.push({ x: sx * x + (r() - 0.5) * 1.2, y: y + (r() - 0.5) * 1.2, z: PEG.z });
    for (let x = 40 + off; x <= W / 2 - 6; x += 10) for (const sx of [-1, 1]) list.push({ x: sx * x + (r() - 0.5) * 1.5, y: y + 4.5 + (r() - 0.5), z: PEG.z, scale: 0.9 });
  }
  if (p.people) crowdPegs(scene, list, p.seed + 50);
  const near = (x: number, y: number) => y < 16 || list.some((q) => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 4);
  cliffDressing(scene, W, H, p.seed + 60, near);
  // far hills either side
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) tree(scene, sx * (52 + i * 7), 18 + (i % 2) * 9, 300 + i * 13 + (sx > 0 ? 50 : 0), { h: 7 + (i % 3) });
  return fx;
};

// ---------------------------------------------------------------------------------------------------- backyard
export type BackyardParams = { seed: number; wall: string; trim: string; roof: string; cat: [number, number, number] | null; catYaw: number; clothesline: boolean; wallZ: number; neighbours: boolean; rig: boolean };
export const BACKYARD_DEFAULTS: BackyardParams = { seed: 4, wall: "#a8c8e0", trim: "#f4f2ee", roof: "#5a4a6a", cat: null, catYaw: 30, clothesline: true, wallZ: -10, neighbours: true, rig: true };

const siding = (wall: string) => {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = wall; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, y, 512, 6); g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, y + 28, 512, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** the back of a house: sided wall, windows with frames and curtains, a back door, a gable roof, a porch with a railing */
const houseBack = (parent: THREE.Object3D, x: number, z: number, wall: string, trim: string, roof: string, porch = true, w = 30) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const tex = siding(wall); tex.repeat.set(w / 8, 12 / 8);
  box(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), [w, 12, 14], [0, 6, -7]);
  const roofM = M(roof);
  for (const sx of [-1, 1]) box(g, roofM, [w + 2, 0.5, 10.5], [0, 15.3, -7 + sx * 4], [sx * 0.62, 0, 0]);
  const trimM = M(trim), glass = M("#2c3c50", { roughness: 0.2, metalness: 0.3 }), curtain = M("#e8d8b0");
  for (const wx of [-w / 2 + 5, w / 2 - 5, -3.5]) for (const wy of [3.6, 9]) {
    if (wx === -3.5 && wy === 3.6) continue;
    box(g, trimM, [3.8, 3.6, 0.3], [wx, wy, 0.05]); box(g, glass, [3.0, 2.8, 0.3], [wx, wy, 0.15]);
    box(g, trimM, [0.2, 2.8, 0.35], [wx, wy, 0.2]); box(g, trimM, [3.0, 0.2, 0.35], [wx, wy, 0.2]);
    box(g, curtain, [0.7, 2.6, 0.1], [wx - 1.1, wy, 0.1]);
  }
  box(g, trimM, [3.6, 6.6, 0.3], [3.5, 3.3, 0.05]); box(g, M("#7a3a2a"), [3, 6.2, 0.3], [3.5, 3.1, 0.15]); ball(g, M("#d8b040", { metalness: 0.6 }), 0.16, [4.6, 3, 0.4]);
  if (porch) {
    const deck = M("#9a6a3e"), dark = M("#6a4426");
    box(g, deck, [16, 0.8, 5], [1, 0.4, 2.5]);
    for (let xx = -6.6; xx <= 8.6; xx += 1.2) box(g, dark, [1.1, 0.05, 5], [xx, 0.82, 2.5]);
    // the railing Velcro grabs: posts, balusters and a top rail along the porch front, with steps in the middle
    for (const [x0, x1] of [[-7, 1.5], [5.5, 9]]) {
      for (let xx = x0; xx <= x1 + 0.01; xx += 0.6) box(g, trimM, Math.abs((xx - x0) % 2.4) < 0.3 ? [0.4, 3.2, 0.4] : [0.18, 2.4, 0.18], [xx, 0.8 + 1.25, 4.8]);
      box(g, trimM, [x1 - x0 + 0.4, 0.3, 0.5], [(x0 + x1) / 2, 3.45, 4.8]);
    }
    for (let s = 0; s < 3; s++) box(g, deck, [4, 0.27, 1], [3.5, 0.13 + s * 0.27, 5.5 - s * 0.7 + 1.4]);
  }
  return g;
};

export const buildBackyard = (scene: THREE.Scene, p: BackyardParams): Vfx[] => {
  scene.add(grass(p.seed + 50));
  distantWall(scene, -420, 61);
  houseBack(scene, 0, p.wallZ, p.wall, p.trim, p.roof);
  // fences between the yards and a path of stepping stones
  picketFence(scene, [-16, p.wallZ], [-16, 24]); picketFence(scene, [16, p.wallZ], [16, 24]);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.15, 9), M("#b8b0a4")); s.position.set(3.5 + (i % 2) * 0.6, 0.08, p.wallZ + 7.5 + i * 2.2); s.receiveShadow = true; scene.add(s); }
  tree(scene, -10, p.wallZ + 18, p.seed + 1, { h: 7 });
  // the practice rig: a log climbing frame over a hay pile, more hay, pines along the back
  if (p.rig) { logFrame(scene, 9.5, p.wallZ + 15, 6, 5, 7); hayPile(scene, 9.5, p.wallZ + 21.5, 3.6, p.seed + 2); hayPile(scene, -7, p.wallZ + 21, 2.4, p.seed + 5); }
  for (let i = 0; i < 9; i++) pine(scene, -60 + i * 15 + (i % 2) * 4, p.wallZ - 22 - (i % 3) * 6, 14 + (i % 3) * 4, p.seed + i);
  // flower bed along the porch
  for (let i = 0; i < 14; i++) { const x = -14 + i * 0.9; cyl(scene, M("#3f8f34"), 0.05, 0.05, 0.8, [x, 0.4, p.wallZ + 5.8], 4); ball(scene, M(["#e84a6a", "#f2c230", "#f2f2f2", "#9a4ad8"][i % 4]), 0.25, [x, 0.85, p.wallZ + 5.8]); }
  // a clothesline with shirts drying (sleeves!)
  if (p.clothesline) {
    const pole = M("#7a7a80", { metalness: 0.5 });
    for (const x of [-14, -4]) { cyl(scene, pole, 0.12, 0.12, 6.5, [x, 3.25, p.wallZ + 9], 6); box(scene, pole, [0.2, 0.2, 2], [x, 6.4, p.wallZ + 9]); }
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 10, 4), M("#f2f2f2")); line.rotation.z = Math.PI / 2; line.position.set(-9, 6.3, p.wallZ + 9); scene.add(line);
    for (const [x, col] of [[-12, "#d61f1f"], [-9, "#2b6fd6"], [-6, "#f2c230"]] as [number, string][]) {
      const shirt = M(col); box(scene, shirt, [2, 2.2, 0.15], [x, 5.1, p.wallZ + 9]);
      for (const sx of [-1, 1]) box(scene, shirt, [0.8, 1.3, 0.15], [x + sx * 1.35, 5.55, p.wallZ + 9], [0, 0, sx * 0.5]);
      for (const sx of [-1, 1]) box(scene, M("#e8e2d0"), [0.12, 0.4, 0.2], [x + sx * 0.8, 6.25, p.wallZ + 9]);
    }
  }
  // neighbours: other houses and yards seen past the fences
  if (p.neighbours) {
    houseBack(scene, -46, p.wallZ - 4, "#e8c8a0", "#f4f2ee", "#7a3a30", false);
    houseBack(scene, 46, p.wallZ - 4, "#b8d8b0", "#f4f2ee", "#4a5a7a", false);
    picketFence(scene, [-48, p.wallZ], [-48, 30]); picketFence(scene, [48, p.wallZ], [48, 30]);
    tree(scene, 30, p.wallZ + 14, p.seed + 9, { h: 8 }); tree(scene, -30, p.wallZ + 26, p.seed + 7, { h: 6.5 });
  }
  const fx: Vfx[] = [];
  if (p.cat) { const c = vfx.get("cat")({ pos: p.cat, yaw: p.catYaw }, 5); scene.add(c.object); fx.push(c); }
  return fx;
};

// ---------------------------------------------------------------------------------------------------- the Orchards
export type OrchardParams = { seed: number; rows: number; wall: boolean };
export const ORCHARD_DEFAULTS: OrchardParams = { seed: 6, rows: 6, wall: true };
export const buildOrchard = (scene: THREE.Scene, p: OrchardParams): Vfx[] => {
  scene.add(grass(p.seed + 70, 700, "#94c858", "#5f9238"));
  if (p.wall) distantWall(scene, -360, 62);
  const r = rng(p.seed), apple = M("#d4202a", { roughness: 0.45 });
  for (let row = 0; row < p.rows; row++) for (const sx of [-1, 1]) for (const lane of [1, 2, 3]) tree(scene, sx * (5 + lane * 9), 10 - row * 11 + (lane % 2) * 3, p.seed * 100 + row * 7 + lane * 3 + (sx > 0 ? 1 : 0), { h: 5.5 + r() * 1.5, apples: 12 });
  for (let i = 0; i < 40; i++) ball(scene, apple, 0.26, [(r() - 0.5) * 50, 0.26, 12 - r() * 60]);
  // crates, baskets and a ladder against a tree
  const crate = M("#b88a52"), slat = M("#8a6236");
  for (const [x, z] of [[-7, -4], [-7.5, -1.5], [8, -10]]) { box(scene, crate, [2, 1.4, 1.6], [x, 0.7, z]); box(scene, slat, [2.05, 0.2, 1.65], [x, 1.2, z]); for (let k = 0; k < 4; k++) ball(scene, apple, 0.28, [x - 0.6 + k * 0.4, 1.5, z]); }
  const lad = M("#a07040"), lx = 13, lz = -1;
  for (const sx of [-1, 1]) box(scene, lad, [0.25, 8, 0.25], [lx + sx * 0.7, 3.6, lz], [0.25, 0, 0]);
  for (let k = 0; k < 7; k++) box(scene, lad, [1.4, 0.2, 0.2], [lx, 0.6 + k * 1.05, lz - 0.15 - k * 0.27]);
  // a dirt path down the middle
  const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 120), M("#b89a6a")); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.02, -30); path.receiveShadow = true; scene.add(path);
  return [];
};

// ---------------------------------------------------------------------------------------------------- the Quarry
export type QuarryParams = { seed: number; dust: boolean };
export const QUARRY_DEFAULTS: QuarryParams = { seed: 8, dust: true };
export const buildQuarry = (scene: THREE.Scene, p: QuarryParams): Vfx[] => {
  scene.add(gravel(p.seed, 400, "#8a8680", "#4a4642"));
  const rock = rockMat(p.seed + 1, 200, 40, "#8a847c", "#4e4a46");
  // stepped terraces climbing away on three sides
  for (let k = 0; k < 4; k++) {
    const d = 26 + k * 12, h = 6 + k * 6;
    box(scene, rock, [200, h, 12], [0, h / 2, -d]);
    for (const sx of [-1, 1]) box(scene, rock, [12, h, 160], [sx * (d + 4), h / 2, -20]);
  }
  // rails with carts, rock piles, pickaxes, lamps on poles
  const steel = M("#7a7a80", { metalness: 0.6, roughness: 0.4 }), timber = M("#5e3c20");
  for (const sx of [-1, 1]) box(scene, steel, [0.25, 0.25, 120], [6 + sx * 1.1, 0.35, -20]);
  for (let z = 30; z > -80; z -= 1.5) box(scene, timber, [3.4, 0.2, 0.6], [6, 0.2, z]);
  for (const z of [-6, -20]) { box(scene, M("#6a5040"), [3.4, 2.2, 4.2], [6, 1.9, z]); for (let i = 0; i < 6; i++) box(scene, M("#9a948c", { flatShading: true }), [0.9, 0.7, 0.8], [6 + (i % 3 - 1) * 0.9, 3.3, z - 0.6 + Math.floor(i / 3) * 1.2], [i, i * 2, 0]); for (const sx of [-1, 1]) for (const dz of [-1.4, 1.4]) cyl(scene, M("#2a2a2a"), 0.5, 0.5, 0.3, [6 + sx * 1.8, 0.6, z + dz], 12, [0, 0, Math.PI / 2]); }
  const r = rng(p.seed);
  for (let i = 0; i < 14; i++) { const s = 1 + r() * 2.5; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M("#8a847c", { flatShading: true })); m.position.set((r() - 0.5) * 40, s * 0.5, -10 - r() * 30); m.castShadow = m.receiveShadow = true; scene.add(m); }
  const fx: Vfx[] = [];
  for (const [x, z] of [[-8, -4], [14, -14], [-14, -24]]) {
    cyl(scene, timber, 0.18, 0.18, 7, [x, 3.5, z], 6); box(scene, timber, [1.4, 0.2, 0.2], [x + 0.6, 7, z]);
    box(scene, M("#2a2a2a"), [0.6, 0.8, 0.6], [x + 1.2, 6.4, z]);
    const f = vfx.get("flame")({ pos: [x + 1.2, 6.4, z], size: 0.7, light: 6 }, 90 + x); scene.add(f.object); fx.push(f);
  }
  if (p.dust) { const d = vfx.get("steam")({ pos: [0, 0, -22], count: 14, spread: 44, rise: 7, size: 10, color: "#b8b0a4", opacity: 0.14, period: 200 }, 91); scene.add(d.object); fx.push(d); }
  return fx;
};

// ---------------------------------------------------------------------------------------------------- the Castle feast
/** a long table in the castle courtyard, laid with cakes, at z (runs along x) */
export const addFeast = (scene: THREE.Scene, z = -8) => {
  const cloth = M("#f4f0ea"), wood = M("#7a4a2a");
  box(scene, wood, [26, 0.4, 3.4], [0, 2.6, z]);
  box(scene, cloth, [26.4, 0.1, 3.8], [0, 2.85, z]);
  for (const x of [-12, 12]) for (const dz of [-1.3, 1.3]) box(scene, wood, [0.4, 2.6, 0.4], [x, 1.3, z + dz]);
  const r = rng(5), cols = ["#f7c6d6", "#fff6e8", "#8a4a2a", "#f2c230", "#c8e6f8"];
  for (let i = 0; i < 9; i++) {
    const x = -11 + i * 2.75; let y = 2.9;
    const tiers = 1 + Math.floor(r() * 3);
    for (let t = 0; t < tiers; t++) { const rad = 0.9 - t * 0.25, h = 0.55; cyl(scene, M(cols[(i + t) % cols.length], { roughness: 0.6 }), rad, rad, h, [x, y + h / 2, z], 20); cyl(scene, M("#d43a6a"), rad + 0.04, rad + 0.04, 0.08, [x, y + h - 0.03, z], 20); y += h; }
    ball(scene, M("#d4202a", { roughness: 0.4 }), 0.16, [x, y + 0.1, z]);
  }
  for (let i = 0; i < 10; i++) cyl(scene, M("#e6b43a", { metalness: 0.5, roughness: 0.4 }), 0.18, 0.12, 0.5, [-12 + i * 2.6 + 1.3, 3.15, z + 1.2], 8);
};

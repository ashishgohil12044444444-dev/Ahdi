// "Unseen": a city railway station at night. Studs (a person is 5.2 tall). The platform top is y = 0; tracks run along X.
//
// station: the near platform spans z -15..6 (edge at z 6, the yellow tactile strip at z 3.6..4.5, a painted line at z 4.95).
//   Track 1 centre z 16.4, track 2 z 30, rail tops y -4.2; the far platform z 36..52 with its own canopy, a wall and the city
//   beyond. The canopy roof is at y 17 over z -15..5. Columns stand at z -3, x = 8 + 16k. Free-standing benches face the
//   tracks at z -1 (x = 16k), wall benches at z -12.7. The back wall is z -15: tiles, the station boards, a clock at x 0,
//   posters, a vending machine (x -20), the exit passage (x 52..60) and the glass waiting room (x 28..44, glass front at
//   z -7, door at x 40). Tube lights hang at y 15.2 along z -9 and z 0, every 8 studs.
//   params: lights: real light pools at these x (default -24..24), flicker: x of a tube that stutters, train: a train
//   standing at platform 1 (x offset or null), trainMove: keys of its x (a train pulling out), fog: keys of the fog level,
//   empty: hide the litter of people things, kiosk: waiting-room lights 0..1, wet: puddle strength 0..1
// concourse: the ticket hall, x -50..50, z -30..30, ceiling y 24. Ticket windows along the back wall (z -30), the departure
//   board over them, ticket machines on the left wall (x -50), a row of ticket gates across z 18 (x -20..20), round pillars
//   at x +-20, z +-10, a tea stall at (32, -12), benches, a hanging clock at (0, 15, 0).
// footbridge: a covered overpass, deck y 0 along X (x -90..90), walkway z -5..5 between glass railings; the tracks run
//   30 below it (along X too, z 14 and 28... seen through the glass), the city on both sides. Daylight.
import * as THREE from "three";
import { rng, hash01 } from "../core/rng";
import type { Vfx } from "../vfx";
import { noiseCanvas } from "../tex/textures";
import { box, canvasTex, catenary, city, cyl, flickerAt, fogSheets, grime, halo, keyed, M, sign, tracks, trainOf, worldUV } from "./trainKit";

type Key = { f: number; v: number; ease?: string };
const FONT = (px: number, w = 900) => `${w} ${Math.round(px)}px Poppins, Arial Black, Arial, sans-serif`;
const TEX = new Map<string, THREE.Texture>();
const tex = (k: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep: [number, number] = [1, 1]) => {
  let t = TEX.get(k); if (!t) { t = canvasTex(w, h, draw, rep); TEX.set(k, t); }
  const c = t.clone(); c.needsUpdate = true; c.repeat.set(...rep); return c;
};
const put = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, cast = true) => {
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
};
const tube = (color = "#e6eeff", k = 1.5) => { const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 }); m.userData.rig = true; return m; };

// ---------------------------------------------------------------- surfaces
/** square floor tiles with grout, wear and wet patches. Returns the colour map and a roughness map (puddles are glossy) */
const tileFloor = (seed: number, base: string, size: number, rep: [number, number], wet = 1) => {
  const r = rng(seed); let puddle: HTMLCanvasElement | null = null;
  const map = tex(`tile${seed}${base}${size}`, 1024, 1024, (g, w, h) => {
    g.drawImage(noiseCanvas({ size: 1024, seed, dark: new THREE.Color(base).multiplyScalar(0.8).getStyle(), light: new THREE.Color(base).multiplyScalar(1.12).getStyle(), baseCells: 40, octaves: 3, contrast: 1.2, grain: 0.6 }), 0, 0);
    const n = size, cs = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (r() - 0.5) * 0.1; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(i * cs, j * cs, cs, cs); }
    g.fillStyle = "rgba(20,20,22,0.55)";
    for (let i = 0; i <= n; i++) { g.fillRect(i * cs - 2, 0, 4, h); g.fillRect(0, i * cs - 2, w, 4); }
    grime(g, w, h, seed + 3, 1.6, false);
    const p = document.createElement("canvas"); p.width = p.height = 512; const pg = p.getContext("2d")!;
    pg.fillStyle = "#c8c8c8"; pg.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 26; k++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 70; const gr = pg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(30,30,30,${0.9 * wet})`); gr.addColorStop(0.7, `rgba(60,60,60,${0.6 * wet})`); gr.addColorStop(1, "rgba(200,200,200,0)"); pg.fillStyle = gr; pg.beginPath(); pg.ellipse(x, y, rad * (1 + r()), rad, r() * 3, 0, 7); pg.fill(); }
    puddle = p;
  }, rep);
  const rough = new THREE.CanvasTexture(puddle ?? document.createElement("canvas")); rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(rep[0] / 2, rep[1] / 2);
  return { map, rough };
};
/** glazed wall tiles (lower) under painted plaster (upper) with a dark band, stains and drips */
const wallTex = (seed: number, tile: string, paint: string, rep: [number, number]) => tex(`wall${seed}${tile}${paint}`, 1024, 1024, (g, w, h) => {
  const cut = h * 0.58;
  g.fillStyle = paint; g.fillRect(0, 0, w, cut);
  g.drawImage(noiseCanvas({ size: 1024, seed, dark: new THREE.Color(paint).multiplyScalar(0.82).getStyle(), light: paint, baseCells: 6, octaves: 4, contrast: 1.1 }), 0, 0, w, cut);
  g.fillStyle = tile; g.fillRect(0, cut, w, h - cut);
  const tw = w / 16, th = (h - cut) / 6, r = rng(seed);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) { const v = (r() - 0.5) * 0.12; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(i * tw + 2, cut + j * th + 2, tw - 4, th - 4); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(i * tw + 3, cut + j * th + 3, tw - 8, 3); }
  g.fillStyle = "rgba(60,60,56,0.7)";
  for (let i = 0; i <= 16; i++) g.fillRect(i * tw - 1.5, cut, 3, h - cut);
  for (let j = 0; j <= 6; j++) g.fillRect(0, cut + j * th - 1.5, w, 3);
  g.fillStyle = "#2a3a34"; g.fillRect(0, cut - 14, w, 22); // the band between tile and paint
  g.fillStyle = "#1c1e20"; g.fillRect(0, h - 26, w, 26); // skirting
  grime(g, w, h, seed + 9, 2.2);
}, rep);
const concrete = (seed: number, c = "#8a8780", rep: [number, number] = [1, 1]) => tex(`conc${seed}${c}`, 512, 512, (g, w, h) => {
  g.drawImage(noiseCanvas({ size: 512, seed, dark: new THREE.Color(c).multiplyScalar(0.75).getStyle(), light: c, baseCells: 12, octaves: 4, contrast: 1.2, grain: 0.8 }), 0, 0); grime(g, w, h, seed, 1.5);
}, rep);
const corrugated = (seed: number) => tex(`corr${seed}`, 256, 256, (g, w, h) => {
  for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "#3a3e42"); gr.addColorStop(0.5, "#5a5e62"); gr.addColorStop(1, "#3a3e42"); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
  grime(g, w, h, seed, 1.2);
}, [40, 2]);

// ---------------------------------------------------------------- furniture
const STEELM = () => M("#7a8086", { metalness: 0.55, roughness: 0.42 });
/** a three-seat perforated steel bench on two legs, facing +Z (seat top y 1.9) */
export const bench = (parent: THREE.Object3D, x: number, z: number, yaw = 0, color = "#5a6a72") => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = THREE.MathUtils.degToRad(yaw); parent.add(g);
  const perf = tex(`perf${color}`, 128, 128, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(0,0,0,0.6)"; for (let i = 4; i < w; i += 10) for (let j = 4; j < h; j += 10) { c.beginPath(); c.arc(i, j, 2.4, 0, 7); c.fill(); } }, [3, 1]);
  const sm = new THREE.MeshStandardMaterial({ map: perf, metalness: 0.45, roughness: 0.45 }), frame = M("#2e3236", { metalness: 0.5, roughness: 0.4 });
  for (let k = 0; k < 3; k++) {
    box(g, [2.5, 0.16, 1.7], [-2.7 + k * 2.7, 1.82, 0], sm);
    box(g, [2.5, 1.8, 0.16], [-2.7 + k * 2.7, 2.9, -0.9], sm, { rot: [-0.18, 0, 0] });
  }
  for (const sx of [-1, 1]) { box(g, [0.25, 1.75, 1.6], [sx * 3.9, 0.9, -0.1], frame); box(g, [0.2, 0.15, 1.7], [sx * 4.15, 2.5, 0.05], frame); box(g, [0.2, 0.7, 0.2], [sx * 4.15, 2.15, 0.8], frame); }
  for (const x of [-1.35, 1.35]) box(g, [0.14, 0.45, 1.6], [x, 2.15, 0], frame); // armrests between seats
  return g;
};
/** a round litter bin on a post with a domed lid */
const bin = (parent: THREE.Object3D, x: number, z: number) => {
  const m = M("#3e4a44", { metalness: 0.4, roughness: 0.5 });
  cyl(parent, 0.75, 2.4, [x, 1.2, z], "y", m, 16); cyl(parent, 0.8, 0.2, [x, 2.45, z], "y", m, 16);
  put(parent, new THREE.SphereGeometry(0.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, x, 2.55, z, 0, 0, 0, false);
  box(parent, [0.9, 0.35, 0.1], [x, 2.25, z + 0.78], M("#101214"), { cast: false });
};
/** a snack vending machine against a wall facing +Z: rows of packets behind glass, a dim panel, a coin slot */
const vending = (parent: THREE.Object3D, x: number, z: number, seed: number) => {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, [4.2, 8.6, 3], [0, 4.3, 0], M("#a8282a", { roughness: 0.5, metalness: 0.2 }));
  const front = tex(`vend${seed}`, 256, 512, (c, w, h) => {
    c.fillStyle = "#1a1c20"; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 6; row++) for (let k = 0; k < 4; k++) { c.fillStyle = ["#e8c83a", "#3a8ad8", "#d84a3a", "#4ab86a", "#e87a2a", "#f2f2f2"][Math.floor(r() * 6)]; c.fillRect(14 + k * 46, 30 + row * 70, 36, 46); c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(14 + k * 46, 60 + row * 70, 36, 16); c.fillStyle = "#8a8e94"; c.fillRect(10, 78 + row * 70, 190, 4); }
    c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(0, 0, w * 0.3, h);
  });
  const glassM = new THREE.MeshStandardMaterial({ map: front, emissive: "#ffffff", emissiveMap: front, emissiveIntensity: 0.25, roughness: 0.15 });
  box(g, [2.8, 6.2, 0.1], [-0.4, 5.0, 1.52], glassM, { cast: false });
  box(g, [0.8, 2.4, 0.1], [1.55, 5.6, 1.52], M("#202226", { roughness: 0.4 }), { cast: false });
  box(g, [0.5, 0.3, 0.12], [1.55, 4.9, 1.55], tube("#7ad0ff", 0.6), { cast: false });
  box(g, [3.0, 1.0, 0.3], [-0.4, 1.2, 1.45], M("#141518"), { cast: false });
  sign(g, ["SNACKS"], [0, 8.1, 1.53], 3.6, 0.7, { bg: "#e8e4dc", fg: "#a8282a", depth: 0.05 });
};
/** a big round station clock on a bracket (two faces along X when double) */
const clock = (parent: THREE.Object3D, pos: [number, number, number], r = 1.6, yaw = 0, double = false) => {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = THREE.MathUtils.degToRad(yaw); parent.add(g);
  const face = tex(`clock`, 256, 256, (c, w) => {
    c.fillStyle = "#f2efe6"; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.fill();
    c.fillStyle = "#1a1a1a"; for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2; c.save(); c.translate(w / 2, w / 2); c.rotate(a); c.fillRect(-(k % 5 ? 1.5 : 4), -w / 2 + 10, k % 5 ? 3 : 8, k % 5 ? 10 : 22); c.restore(); }
    c.lineCap = "round"; c.strokeStyle = "#111"; c.lineWidth = 9; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + Math.cos(-1.1) * 60, w / 2 + Math.sin(-1.1) * 60); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + Math.cos(1.0) * 95, w / 2 + Math.sin(1.0) * 95); c.stroke();
    c.fillStyle = "#c01818"; c.beginPath(); c.arc(w / 2, w / 2, 7, 0, 7); c.fill();
  });
  const rim = M("#1c1e20", { metalness: 0.5, roughness: 0.4 });
  put(g, new THREE.CylinderGeometry(r * 1.06, r * 1.06, 0.5, 40), rim, 0, 0, 0, Math.PI / 2);
  for (const s of double ? [1, -1] : [1]) put(g, new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 }), 0, 0, s * 0.26, 0, s > 0 ? 0 : Math.PI, 0, false);
  return g;
};
/** a hanging dot-matrix departure board: dark case, amber text rows (slightly lit) */
const departures = (parent: THREE.Object3D, pos: [number, number, number], w: number, rows: string[], yaw = 0, hang = 2) => {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = THREE.MathUtils.degToRad(yaw); parent.add(g);
  const H = rows.length * 0.9 + 0.6;
  const t = tex(`dep${rows.join()}`, 1024, Math.round((1024 * H) / w), (c, W, Hh) => {
    c.fillStyle = "#08090a"; c.fillRect(0, 0, W, Hh);
    const lh = Hh / (rows.length + 0.4); c.font = FONT(lh * 0.52, 700); c.textBaseline = "middle";
    rows.forEach((row, i) => { const cols = row.split("|"); const xs = [0.03, 0.17, 0.62, 0.82]; cols.forEach((t, k) => { c.fillStyle = k === 3 && t.includes("LATE") ? "#ff5a3a" : "#ffae3a"; c.fillText(t, W * xs[k], lh * (i + 0.7)); }); });
    c.fillStyle = "rgba(0,0,0,0.5)"; for (let y = 0; y < Hh; y += 4) c.fillRect(0, y, W, 1.5); for (let x = 0; x < W; x += 4) c.fillRect(x, 0, 1.5, Hh);
  });
  const face = new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.4 }); face.userData.rig = true;
  const case_ = M("#2a2c30", { metalness: 0.4, roughness: 0.5 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, 0.6), [case_, case_, case_, case_, face, face]); g.add(m);
  for (const x of [-w * 0.35, w * 0.35]) box(g, [0.12, hang, 0.12], [x, H / 2 + hang / 2, 0], case_, { cast: false });
  return g;
};
/** a framed advertising poster (flat picture of shapes and words) */
const poster = (parent: THREE.Object3D, pos: [number, number, number], w: number, h: number, seed: number, yaw = 0) => {
  const r = rng(seed), pal = [["#1e3a5a", "#f2c230", "#f4f0e8"], ["#5a1e2a", "#f4f0e8", "#e8a83a"], ["#2a4a3a", "#f4f0e8", "#e86a3a"], ["#e8e4dc", "#1e2a3a", "#c83a3a"], ["#3a2a4a", "#9ad8e8", "#f4f0e8"]][seed % 5];
  const words = [["CITY", "BANK"], ["MONSOON", "SALE"], ["CHAI", "TIME"], ["NEW", "PHONE"], ["MOVIE", "NIGHT"], ["TRAVEL", "SAFE"]][seed % 6];
  const t = tex(`post${seed}`, 256, Math.round((256 * h) / w), (c, W, H) => {
    c.fillStyle = pal[0]; c.fillRect(0, 0, W, H);
    c.fillStyle = pal[1]; c.beginPath(); c.arc(W * (0.3 + r() * 0.4), H * 0.38, W * 0.28, 0, 7); c.fill();
    c.fillStyle = pal[2]; c.fillRect(W * 0.1, H * 0.62, W * 0.8, H * 0.02);
    c.fillStyle = pal[2]; c.textAlign = "center"; c.font = FONT(W * 0.16); c.fillText(words[0], W / 2, H * 0.75); c.font = FONT(W * 0.12, 700); c.fillText(words[1], W / 2, H * 0.86);
    grime(c, W, H, seed, 1.2);
  });
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = THREE.MathUtils.degToRad(yaw); parent.add(g);
  box(g, [w + 0.3, h + 0.3, 0.12], [0, 0, 0], M("#202224", { metalness: 0.4 }), { cast: false });
  box(g, [w, h, 0.05], [0, 0, 0.07], new THREE.MeshStandardMaterial({ map: t, roughness: 0.25 }), { cast: false });
};

// ---------------------------------------------------------------- the station platform
export type StationParams = {
  seed: number; name: string; platform: string;
  lights: number[]; flicker: number[]; lit?: number[]; train: number | null; trainMove: Key[]; fog: Key[]; kiosk: number; wet: number; litter: boolean;
};
export const STATION_DEFAULTS: StationParams = { seed: 11, name: "NAVPUR", platform: "2", lights: [-24, -8, 8, 24, 40], flicker: [], train: null, trainMove: [], fog: [], kiosk: 1, wet: 1, litter: true };

/** the platform: also used outside the window of the train interior (z0 = where its edge is, the platform extends to +z) */
export const platformKit = (parent: THREE.Object3D, o: { seed: number; z0: number; name: string; deserted?: boolean; near?: number }) => {
  // a mirrored copy of the station's platform strip, edge at z0, back wall at z0 + 21 (cheap: no lights of its own)
  const g = new THREE.Group(); g.position.set(0, 3.4, o.z0 + 6); g.rotation.y = Math.PI; parent.add(g);
  buildPlatform(g, { ...STATION_DEFAULTS, seed: o.seed, name: o.name, lights: [] }, true);
};

const buildPlatform = (W: THREE.Object3D, p: StationParams, cheap = false) => {
  const r = rng(p.seed), X0 = -140, X1 = 140, LEN = X1 - X0;
  // slab, edge coping, tactile strip, painted line
  const floor = tileFloor(p.seed, "#8c8a84", 8, [LEN / 16, 21 / 16], p.wet);
  const top = new THREE.MeshStandardMaterial({ map: floor.map, roughness: 1, roughnessMap: floor.rough, metalness: 0.05 });
  const conc = new THREE.MeshStandardMaterial({ map: concrete(p.seed, "#7a776f", [LEN / 20, 1]), roughness: 0.95 });
  box(W, [LEN, 6, 21], [0, -3, -4.5], [conc, conc, top, conc, conc, conc], { cast: false });
  box(W, [LEN, 0.3, 1.25], [0, -0.12, 5.4], new THREE.MeshStandardMaterial({ map: concrete(p.seed + 1, "#a8a59c", [LEN / 12, 1]), roughness: 0.8 }), { cast: false });
  box(W, [LEN, 0.04, 0.28], [0, 0.04, 5.86], M("#e8e6de", { roughness: 0.7 }), { cast: false });
  box(W, [LEN, 0.6, 0.6], [0, -0.55, 6.15], M("#3a3834"), { cast: false }); // the overhang lip
  const yel = M("#d8a818", { roughness: 0.7 });
  box(W, [LEN, 0.05, 0.9], [0, 0.03, 4.05], yel, { cast: false });
  box(W, [LEN, 0.05, 0.22], [0, 0.03, 4.95], yel, { cast: false });
  if (!cheap) { // tactile domes on the strip near the action
    const n = 3 * Math.floor(160 / 0.32), dome = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), M("#e0b020", { roughness: 0.6 }), n), mm = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const k = Math.floor(i / 3); mm.makeTranslation(-80 + k * 0.32 + (i % 3 === 1 ? 0.16 : 0), 0.05, 3.75 + (i % 3) * 0.3); dome.setMatrixAt(i, mm); }
    W.add(dome);
  }
  // back wall with tiles, a band and plaster, a ceiling deck and the roof
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex(p.seed, "#b4c2b0", "#8f948c", [1, 1]), roughness: 0.75 });
  const exitX = [52, 60];
  box(W, [exitX[0] - X0, 17, 1], [(X0 + exitX[0]) / 2, 8.5, -15.5], wallM, { uv: 16 });
  box(W, [X1 - exitX[1], 17, 1], [(exitX[1] + X1) / 2, 8.5, -15.5], wallM, { uv: 16 });
  box(W, [exitX[1] - exitX[0], 7, 1], [(exitX[0] + exitX[1]) / 2, 13.5, -15.5], wallM);
  // the exit passage: a short dark corridor with a stair going down and a green sign
  box(W, [8, 0.3, 14], [56, -0.15, -22], M("#5a5850"), { cast: false });
  for (let k = 0; k < 10; k++) box(W, [8, 0.5, 1.2], [56, -0.25 - k * 0.5, -23 - k * 1.2], M("#6a6860"), { cast: false });
  for (const x of [52, 60]) box(W, [0.5, 10, 14], [x, 5, -22], wallM);
  box(W, [8.5, 0.5, 14], [56, 10, -22], M("#2a2a2a"), { cast: false });
  box(W, [8, 10, 0.5], [56, 0, -29.5], M("#0c0c0e"), { cast: false });
  sign(W, ["EXIT  ↑"], [56, 11.6, -14.9], 6, 1.4, { bg: "#127a3a", fg: "#ffffff", glow: 0.45 });
  // roof: deck, purlins, beams, corrugated underside
  const under = new THREE.MeshStandardMaterial({ map: corrugated(p.seed), roughness: 0.6, metalness: 0.3 });
  box(W, [LEN, 0.8, 22], [0, 17.4, -5], under, { cast: false });
  const steel = M("#43514c", { metalness: 0.45, roughness: 0.55 });
  for (const z of [-13, -3, 4]) box(W, [LEN, 0.8, 0.5], [0, 16.6, z], steel, { cast: false });
  for (let x = X0 + 8; x < X1; x += 16) {
    box(W, [0.6, 1.0, 21], [x, 16.5, -5], steel, { cast: false });
    // a column with a base, its number, brackets up to the beam
    box(W, [0.9, 16.5, 0.9], [x, 8.25, -3], steel); box(W, [1.5, 0.9, 1.5], [x, 0.45, -3], M("#2e3634"));
    box(W, [0.25, 4, 0.25], [x, 14.4, -1.6], steel, { rot: [0.6, 0, 0], cast: false }); box(W, [0.25, 4, 0.25], [x, 14.4, -4.4], steel, { rot: [-0.6, 0, 0], cast: false });
    if (!cheap && Math.abs(x) < 90) sign(W, [String(Math.round((x + 140) / 16) + 1)], [x, 7.5, -2.5], 0.7, 0.7, { bg: "#f2f0e8", fg: "#1a1a1a", depth: 0.04 });
  }
  // hanging tube lights along two rows; a few real lights where the action is
  const housing = M("#2a2c2e", { metalness: 0.4, roughness: 0.5 });
  const flickers: { m: THREE.MeshStandardMaterial; l: THREE.PointLight | null; x: number }[] = [];
  for (let x = X0 + 4; x < X1; x += 8) for (const z of [-9, 0]) {
    const flick = p.flicker.some((q) => Math.abs(q - x) < 4 && z === 0);
    const off = p.lit && !p.lit.some((q) => Math.abs(q - x) < 4);   // a dark platform: only the tubes near `lit` are on
    const m = flick ? tube("#e6eeff", 0.95) : tube("#e6eeff", off || hash01(Math.round(x), p.seed) < 0.06 ? 0.06 : 0.95); // the odd dead tube
    box(W, [3.6, 0.28, 0.55], [x, 15.25, z], housing, { cast: false });
    box(W, [3.3, 0.12, 0.24], [x, 15.06, z], m, { cast: false });
    for (const dx of [-1.4, 1.4]) box(W, [0.05, 1.3, 0.05], [x + dx, 16.0, z], housing, { cast: false });
    let l: THREE.PointLight | null = null;
    if (p.lights.some((q) => Math.abs(q - x) < 4)) { l = new THREE.PointLight("#dfe8ff", 95, 32, 1.7); l.position.set(x, 14.4, z); W.add(l); }
    if (flick) flickers.push({ m, l, x });
  }
  // the wall: station boards, a clock, posters, a vending machine, a bench row, a fire box, CCTV
  if (!cheap) {
    for (const x of [-60, -12, 20, 76]) sign(W, [p.name, `PLATFORM ${p.platform}`], [x, 10.2, -14.9], 9, 2.4, { bg: "#1e3a6a", fg: "#f4f4f0", border: "#f4f4f0", font: 1.25 });
    clock(W, [0, 10.4, -14.6], 1.5);
    for (const [k, x] of [-52, -36, -4, 12, 68, 84].entries()) poster(W, [x, 5.8, -14.92], 3.2, 4.4, p.seed + k * 3);
    vending(W, -20, -13.4, p.seed);
    bin(W, -26, -12.8); bin(W, 6.5, -1.4); bin(W, -22.5, -1.4); bin(W, 38.5, -1.4);
    for (const x of [-44, -30, 4, 18, 70]) bench(W, x, -12.6, 0, "#5a6a72");
    for (const x of [0, -16, 16, -32, 48, -48]) bench(W, x, -0.6, 0, "#4e6a74");
    box(W, [1.4, 2.2, 0.5], [-14, 4.5, -14.75], M("#b82020", { roughness: 0.5 }));
    sign(W, ["FIRE"], [-14, 6.0, -14.48], 1.3, 0.4, { bg: "#ffffff", fg: "#b82020", depth: 0.03 });
    const cam = M("#d8d8d4", { roughness: 0.5 });
    for (const x of [-8, 40]) { box(W, [0.25, 0.25, 1.2], [x, 13.6, -2.2], housing, { cast: false }); box(W, [0.55, 0.5, 1.1], [x, 13.3, -1.4], cam, { rot: [0.35, 0, 0] }); }
    sign(W, ["PLATFORM 2", "◄ OLD PORT       HILLSIDE ►"], [16, 13.2, -3], 8.4, 1.8, { bg: "#1e3a6a", fg: "#e8ecf0", border: "#e8ecf0", font: 1.15 });
    departures(W, [24, 12.6, -3], 9.5, ["21:47|SLOW LOCAL|PF 2|ON TIME", "21:58|FAST|PF 1|5 MIN LATE", "22:10|SLOW LOCAL|PF 2|ON TIME"], 0, 2.6);
    sign(W, ["WAITING ROOM"], [36, 10.4, -6.8], 7.5, 1.1, { bg: "#22303c", fg: "#e8ecf0", glow: 0.2 });
    if (p.litter) { // things people leave on a platform at night
      const r2 = rng(p.seed + 5);
      for (let k = 0; k < 40; k++) { const x = -60 + r2() * 120, z = -13 + r2() * 15; box(W, [0.4 + r2() * 0.5, 0.03, 0.3 + r2() * 0.4], [x, 0.03, z], M(r2() < 0.5 ? "#d8d4c8" : "#a89c80", { roughness: 0.9 }), { rot: [0, r2() * 3, 0], cast: false }); }
      for (let k = 0; k < 8; k++) cyl(W, 0.18, 0.5, [-50 + r2() * 100, 0.25, -12 + r2() * 14], "y", M(r2() < 0.5 ? "#c83a3a" : "#e8e4dc", { roughness: 0.5 }), 10);
    }
  }
  return { flickers, X0, X1, under, r };
};

/** the glass waiting room on the platform: aluminium frames, plastic chairs, a ticket window, a ceiling light */
const waitingRoom = (W: THREE.Object3D, p: StationParams) => {
  const x0 = 28, x1 = 44, zf = -7, zb = -15, h = 9.2;
  const frame = M("#9aa0a6", { metalness: 0.6, roughness: 0.35 });
  const smudge = tex("smudge", 512, 512, (c, w, hh) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, hh);
    const rr = rng(4); for (let k = 0; k < 40; k++) { const x = rr() * w, y = rr() * hh, rad = 10 + rr() * 60; const gr = c.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(140,140,140,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    for (let k = 0; k < 30; k++) { c.fillStyle = "rgba(120,120,120,0.35)"; const x = rr() * w; c.fillRect(x, rr() * hh * 0.4, 1.5, hh * (0.2 + rr() * 0.5)); } // dried drips
  });
  const glass = new THREE.MeshStandardMaterial({ color: "#56646c", map: smudge, transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.3, depthWrite: false });
  // front glass with mullions, a door frame, the side glass at x0, a roof, a back wall (the platform wall)
  box(W, [x1 - x0, h, 0.06], [(x0 + x1) / 2, h / 2, zf], glass, { cast: false }).renderOrder = 2;
  box(W, [0.06, h, zf - zb], [x0, h / 2, (zf + zb) / 2], glass, { cast: false }).renderOrder = 2;
  for (let x = x0; x <= x1 + 0.01; x += 4) box(W, [0.22, h, 0.3], [x, h / 2, zf], frame);
  for (const y of [0.15, 3.0, h - 0.1]) box(W, [x1 - x0, 0.22, 0.3], [(x0 + x1) / 2, y, zf], frame, { cast: false });
  for (let z = zb; z <= zf; z += 4) box(W, [0.3, h, 0.22], [x0, h / 2, z], frame);
  for (const y of [0.15, 3.0, h - 0.1]) box(W, [0.3, 0.22, zf - zb], [x0, y, (zf + zb) / 2], frame, { cast: false });
  box(W, [x1 - x0 + 0.6, 0.6, zf - zb + 0.6], [(x0 + x1) / 2, h + 0.3, (zf + zb) / 2], M("#3a3e42", { metalness: 0.3 }));
  box(W, [0.4, h, zf - zb], [x1, h / 2, (zf + zb) / 2], M("#6a7068"));
  box(W, [0.12, 1.4, 0.12], [40.6, 4.5, zf + 0.25], M("#c8ccd0", { metalness: 0.7, roughness: 0.3 }), { cast: false }); // door handle
  // inside: floor, two rows of chairs, a ticket window, a notice board, a ceiling light
  box(W, [x1 - x0, 0.05, zf - zb], [(x0 + x1) / 2, 0.03, (zf + zb) / 2], M("#6a6a64", { roughness: 0.8 }), { cast: false });
  const seat = M("#3a6a8a", { roughness: 0.5 }), leg = M("#2a2c2e", { metalness: 0.5 });
  for (const z of [-13.8, -10.2]) for (let k = 0; k < 6; k++) {
    const x = x0 + 2 + k * 2.2;
    box(W, [1.8, 0.2, 1.6], [x, 1.8, z], seat); box(W, [1.8, 1.8, 0.2], [x, 2.8, z - 0.8], seat, { rot: [-0.15, 0, 0] });
    box(W, [0.15, 1.8, 0.15], [x, 0.9, z], leg, { cast: false });
  }
  box(W, [5, 3.2, 0.3], [36, 5.2, zb + 0.4], M("#e8e2d0"));
  box(W, [4, 2, 0.1], [36, 5.4, zb + 0.6], new THREE.MeshStandardMaterial({ color: "#2a3a40", transparent: true, opacity: 0.5, roughness: 0.1 }), { cast: false });
  sign(W, ["TICKETS"], [36, 7.3, zb + 0.6], 3, 0.6, { bg: "#1e3a6a", fg: "#fff", depth: 0.04 });
  poster(W, [31, 5.4, zb + 0.55], 2.4, 3.2, 21); poster(W, [42.5, 5.2, -11], 2.2, 3.0, 22, -90);
  const lm = tube("#fff0d8", 1.2 * p.kiosk);
  box(W, [6, 0.2, 0.6], [36, h - 0.25, -11], lm, { cast: false });
  if (p.kiosk > 0.02) { const l = new THREE.PointLight("#ffe8c8", 40 * p.kiosk, 14, 1.8); l.position.set(36, h - 1.2, -11); W.add(l); }
  return glass;
};

export const buildStation = (scene: THREE.Scene, p: StationParams): Vfx[] => {
  const W = new THREE.Group(); scene.add(W);
  const { flickers, X0, X1 } = buildPlatform(W, p);
  waitingRoom(W, p);
  // tracks, the far platform, overhead wires, the far wall and the city
  const dirt = new THREE.MeshStandardMaterial({ map: concrete(p.seed + 7, "#4a4640", [30, 4]), roughness: 1 });
  box(W, [X1 - X0 + 200, 1, 60], [0, -6.1, 22], dirt, { cast: false });
  tracks(W, [16.4, 30], X0 - 100, X1 + 100, p.seed, -4.2);
  catenary(W, 23.2, [16.4, 30], X0, X1, 48, -4.2);
  const far = new THREE.Group(); far.position.set(0, 0, 50.5); far.rotation.y = Math.PI; W.add(far);
  // a lower-detail far platform: slab, yellow line, canopy, a wall with signs, benches
  const tl = tileFloor(p.seed + 2, "#84827c", 8, [20, 2], p.wet);
  box(far, [X1 - X0, 6, 16], [0, -3, -2], [M("#6a675f"), M("#6a675f"), new THREE.MeshStandardMaterial({ map: tl.map, roughness: 1, roughnessMap: tl.rough }), M("#6a675f"), M("#6a675f"), M("#6a675f")], { cast: false });
  box(far, [X1 - X0, 0.05, 0.9], [0, 0.03, 4.05], M("#d8a818", { roughness: 0.7 }), { cast: false });
  const fwall = new THREE.MeshStandardMaterial({ map: wallTex(p.seed + 4, "#c4b8a0", "#8a8478", [(X1 - X0) / 24, 1]), roughness: 0.8 });
  box(far, [X1 - X0, 15, 1], [0, 7.5, -10.5], fwall, { cast: false });
  box(far, [X1 - X0, 0.7, 14], [0, 15.4, -3.5], M("#3a3e42", { metalness: 0.3 }), { cast: false });
  for (let x = X0 + 8; x < X1; x += 16) { box(far, [0.8, 15, 0.8], [x, 7.5, 0], M("#43514c", { metalness: 0.4 })); box(far, [3.4, 0.12, 0.24], [x + 8, 14.2, -3], tube("#e6eeff", 1.2), { cast: false }); }
  for (const x of [-40, -8, 24, 56]) sign(far, [p.name, "PLATFORM 1"], [x, 9.5, -9.9], 8, 2.1, { bg: "#1e3a6a", fg: "#f4f4f0", border: "#f4f4f0", font: 1.2 });
  for (const x of [-56, -24, 8, 40]) bench(far, x, -8.5, 0, "#5a6a72");
  for (const [k, x] of [-30, 0, 32].entries()) poster(far, [x, 5.6, -9.92], 3, 4.2, p.seed + 40 + k);
  const cityG = new THREE.Group(); cityG.position.set(0, -6, 0); W.add(cityG);
  city(cityG, p.seed + 1, X0 - 160, X1 + 160, 90, 260, 0, 0.6);
  cityG.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && "emissiveIntensity" in m) m.emissiveIntensity = Math.min(m.emissiveIntensity, 0.55); });
  // a train at platform 1 (the near track), optionally moving
  let train: THREE.Group | null = null;
  if (p.train !== null) { const t = trainOf(6, p.seed + 3, { lit: true, people: 2 }); train = t.group; train.position.set(p.train, -4.2, 16.4); W.add(train); }
  const fogF = fogSheets(W, [8, 20, 33, -6], { y: -4, height: 26, width: 420, color: "#9aa6b2", opacity: 0.4, drift: 0.05, seed: p.seed });
  return [{ object: new THREE.Group(), update: (f: number) => {
    for (const fl of flickers) { const k = flickerAt(f, Math.round(fl.x)); fl.m.emissiveIntensity = 0.95 * k; if (fl.l) fl.l.intensity = 95 * k; }
    if (train && p.trainMove.length) train.position.x = keyed(p.trainMove, f, p.train ?? 0);
    fogF(f, keyed(p.fog, f, 0));
  } }];
};

// ---------------------------------------------------------------- the ticket hall
export type ConcourseParams = { seed: number; name: string; fog: Key[] };
export const CONCOURSE_DEFAULTS: ConcourseParams = { seed: 21, name: "NAVPUR", fog: [] };
export const buildConcourse = (scene: THREE.Scene, p: ConcourseParams): Vfx[] => {
  const W = new THREE.Group(); scene.add(W);
  const X0 = -50, X1 = 50, Z0 = -30, Z1 = 30, H = 24;
  // polished stone floor in a two-tone grid, glossy
  const fl = tex(`cfloor${p.seed}`, 1024, 1024, (c, w, h) => {
    c.drawImage(noiseCanvas({ size: 1024, seed: p.seed, dark: "#3e4248", light: "#5c6168", baseCells: 30, octaves: 4, contrast: 1.3, grain: 0.7 }), 0, 0);
    const n = 8, cs = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) { c.fillStyle = "rgba(255,255,255,0.06)"; c.fillRect(i * cs, j * cs, cs, cs); }
    c.fillStyle = "rgba(10,10,12,0.5)"; for (let i = 0; i <= n; i++) { c.fillRect(i * cs - 1.5, 0, 3, h); c.fillRect(0, i * cs - 1.5, w, 3); }
    grime(c, w, h, p.seed, 0.8, false);
  }, [(X1 - X0) / 16, (Z1 - Z0) / 16]);
  box(W, [X1 - X0, 0.5, Z1 - Z0], [0, -0.25, 0], new THREE.MeshStandardMaterial({ map: fl, roughness: 0.32, metalness: 0.1 }), { cast: false });
  const stone = new THREE.MeshStandardMaterial({ map: wallTex(p.seed, "#a8a496", "#b8b4a8", [1, 1]), roughness: 0.8 });
  box(W, [X1 - X0, H, 1], [0, H / 2, Z0 - 0.5], stone, { uv: 24 });
  box(W, [1, H, Z1 - Z0], [X0 - 0.5, H / 2, 0], stone, { uv: 24 });
  box(W, [1, H, Z1 - Z0], [X1 + 0.5, H / 2, 0], stone, { uv: 24 });
  box(W, [X1 - X0, H, 1], [0, H / 2, Z1 + 0.5], stone, { uv: 24 });
  // coffered ceiling with soft light panels
  box(W, [X1 - X0, 1, Z1 - Z0], [0, H + 0.5, 0], M("#4a4e54"), { cast: false });
  const beam = M("#5a5e64");
  for (let x = X0; x <= X1; x += 10) box(W, [0.8, 1.6, Z1 - Z0], [x, H - 0.8, 0], beam, { cast: false });
  for (let z = Z0; z <= Z1; z += 10) box(W, [X1 - X0, 1.6, 0.8], [0, H - 0.8, z], beam, { cast: false });
  const panel = tube("#dfe6f0", 0.7);
  for (let x = X0 + 5; x < X1; x += 10) for (let z = Z0 + 5; z < Z1; z += 10) box(W, [5, 0.1, 5], [x, H - 0.05, z], panel, { cast: false });
  for (const [x, z] of [[-20, -15], [20, -15], [-20, 10], [20, 10], [0, -2]]) { const l = new THREE.PointLight("#dce6f4", 190, 44, 1.6); l.position.set(x, H - 3, z); W.add(l); }
  // ticket windows on the back wall, the board above, queue posts
  const glassM = new THREE.MeshStandardMaterial({ color: "#3a4a52", transparent: true, opacity: 0.55, roughness: 0.06, metalness: 0.4 });
  for (let k = 0; k < 5; k++) {
    const x = -24 + k * 12;
    box(W, [8, 4.2, 1.6], [x, 2.1, Z0 + 0.8], M("#6a5a48", { roughness: 0.6 }));
    box(W, [8.4, 0.3, 2.2], [x, 4.35, Z0 + 1.0], M("#3a3030", { roughness: 0.5 }));
    box(W, [7.2, 4.2, 0.1], [x, 6.6, Z0 + 0.9], glassM, { cast: false });
    box(W, [7.6, 4.6, 0.6], [x, 6.6, Z0 + 0.3], M("#f0e0c0", { emissive: "#ffd8a0", emissiveIntensity: 0.35 }), { cast: false });
    sign(W, [`${k + 1}`], [x, 9.4, Z0 + 0.9], 1.2, 1.2, { bg: "#1e3a6a", fg: "#fff", depth: 0.05 });
    for (const dx of [-3.5, 3.5]) box(W, [0.3, 4.6, 0.4], [x + dx, 6.6, Z0 + 1.0], M("#8a8e94", { metalness: 0.5 }));
  }
  sign(W, ["BOOKING OFFICE  •  TICKETS"], [0, 11.4, Z0 + 0.6], 26, 1.6, { bg: "#1e3a6a", fg: "#f4f4f0" });
  departures(W, [0, 15.6, Z0 + 2], 30, ["21:47|SLOW LOCAL  HILLSIDE|PF 2|ON TIME", "21:52|FAST  OLD PORT|PF 1|ON TIME", "21:58|FAST  RIVERGATE|PF 1|5 MIN LATE", "22:04|SLOW  EAST MILLS|PF 3|ON TIME", "22:10|SLOW LOCAL  HILLSIDE|PF 2|ON TIME"], 0, 3);
  const post = M("#9aa0a6", { metalness: 0.7, roughness: 0.3 }), belt = M("#2a3a7a", { roughness: 0.6 });
  for (let k = 0; k < 6; k++) { const x = -26 + k * 5; for (const z of [-22, -17]) { cyl(W, 0.18, 2.8, [x, 1.4, z], "y", post, 10); cyl(W, 0.5, 0.15, [x, 0.08, z], "y", post, 14); } if (k) for (const z of [-22, -17]) box(W, [5, 0.3, 0.06], [x - 2.5, 2.5, z], belt, { cast: false }); }
  // ticket machines on the left wall
  for (let k = 0; k < 4; k++) {
    const z = -18 + k * 7, g = new THREE.Group(); g.position.set(X0 + 1.6, 0, z); g.rotation.y = Math.PI / 2; W.add(g);
    box(g, [3.4, 7.4, 2.4], [0, 3.7, 0], M("#2a5a9a", { roughness: 0.5, metalness: 0.2 }));
    box(g, [2.4, 1.8, 0.1], [0, 5.2, 1.22], tube("#6ab0e8", 0.45), { cast: false });
    box(g, [2.6, 0.9, 0.4], [0, 3.6, 1.2], M("#1a1c20"), { cast: false });
    box(g, [1.2, 0.35, 0.2], [0, 2.2, 1.24], M("#101214"), { cast: false });
    sign(g, ["TICKETS"], [0, 7.0, 1.22], 2.6, 0.5, { bg: "#f2f0e8", fg: "#2a5a9a", depth: 0.04 });
  }
  // ticket gates across z 18
  const gm = M("#b8bcc2", { metalness: 0.6, roughness: 0.3 }), pad = new THREE.MeshStandardMaterial({ color: "#a8c8d8", transparent: true, opacity: 0.45, roughness: 0.05 });
  for (let k = 0; k <= 8; k++) {
    const x = -20 + k * 5;
    box(W, [1.0, 3.6, 5], [x, 1.8, 18], gm);
    box(W, [0.9, 0.08, 1.4], [x, 3.62, 17.2], M("#1a1c20"), { cast: false });
    box(W, [0.4, 0.4, 0.1], [x, 3.0, 15.48], tube(k % 3 ? "#3ad86a" : "#e8402e", 0.8), { cast: false });
    if (k < 8) for (const dx of [0.9, 4.1]) box(W, [1.4, 2.4, 0.12], [x + dx + 0.3, 2.4, 18], pad, { cast: false });
  }
  // round pillars, a hanging clock, benches, bins, a tea stall, signs
  const pil = new THREE.MeshStandardMaterial({ map: concrete(p.seed + 3, "#bcb8ae", [2, 3]), roughness: 0.75 });
  for (const x of [-20, 20]) for (const z of [-10, 10]) { cyl(W, 1.6, H, [x, H / 2, z], "y", pil, 24); cyl(W, 1.8, 3.2, [x, 1.6, z], "y", M("#5a5650", { roughness: 0.5 }), 24); }
  for (const x of [-20, 20]) sign(W, x < 0 ? ["◄ PLATFORMS 1 – 2"] : ["PLATFORMS 3 – 4 ►"], [x, 9, 11.65], 7, 1.3, { bg: "#f2c230", fg: "#1a1a1a" });
  const ck = clock(W, [0, 15, 0], 1.9, 0, true); cyl(W, 0.1, 7, [0, 20.5, 0], "y", M("#2a2c2e"), 8); void ck;
  for (const [x, z, yaw] of [[-38, 0, 90], [-38, 12, 90], [38, 2, -90], [38, 14, -90]] as const) bench(W, x, z, yaw);
  bin(W, -30, -4); bin(W, 28, 6); bin(W, -12, 22);
  const stall = new THREE.Group(); stall.position.set(34, 0, -14); W.add(stall);
  box(stall, [10, 4, 4], [0, 2, 0], M("#7a4a2a", { roughness: 0.7 })); box(stall, [10.6, 0.4, 4.6], [0, 4.2, 0.2], M("#d8d0c0"));
  box(stall, [10, 3.4, 0.3], [0, 7.6, -1.8], M("#3a2a22")); box(stall, [11, 0.6, 5.2], [0, 9.6, 0.6], M("#a82a2a"), { rot: [0.12, 0, 0] });
  sign(stall, ["CHAI & COFFEE"], [0, 7.8, -1.6], 8, 1.4, { bg: "#f2e8d0", fg: "#7a2a1a" });
  for (let k = 0; k < 5; k++) cyl(stall, 0.35, 0.8, [-3.5 + k * 1.6, 4.8, 0.6], "y", M(k % 2 ? "#c8c4b8" : "#e8e4dc", { metalness: 0.4, roughness: 0.3 }), 12);
  const sl = new THREE.PointLight("#ffd8a8", 50, 16, 1.8); sl.position.set(34, 7, -10); W.add(sl);
  sign(W, ["WAY OUT  ►"], [X1 - 0.2, 11, 20], 7, 1.3, { bg: "#127a3a", fg: "#ffffff", yaw: -90, glow: 0.3 });
  sign(W, [p.name], [0, 19.5, Z1 + 0.1], 24, 3.2, { bg: "#1e3a6a", fg: "#f4f4f0", yaw: 180, border: "#f4f4f0" });
  for (const [k, z] of [-8, 4].entries()) poster(W, [X1 - 0.1, 6, z], 3.4, 4.6, p.seed + k, -90);
  for (const [k, z] of [-6, 6, 22].entries()) poster(W, [X0 + 0.1, 6, z + 2], 3.4, 4.6, p.seed + 7 + k, 90);
  const fogF = fogSheets(W, [-24, 0], { y: 0, height: 18, width: 120, color: "#a8b4c0", opacity: 0.25, drift: 0.03, seed: p.seed });
  return [{ object: new THREE.Group(), update: (f: number) => fogF(f, keyed(p.fog, f, 0)) }];
};

// ---------------------------------------------------------------- the footbridge
export type BridgeParams = { seed: number; trainMove: Key[] };
export const BRIDGE_DEFAULTS: BridgeParams = { seed: 31, trainMove: [] };
export const buildFootbridge = (scene: THREE.Scene, p: BridgeParams): Vfx[] => {
  const W = new THREE.Group(); scene.add(W);
  const X0 = -90, X1 = 90, L = X1 - X0;
  // deck with anti-slip plates, kerbs, glass railings with a steel top rail, a curved roof on posts with skylight panels
  const deck = tex(`bdeck${p.seed}`, 512, 512, (c, w, h) => {
    c.drawImage(noiseCanvas({ size: 512, seed: p.seed, dark: "#5a5852", light: "#8a877e", baseCells: 20, octaves: 3, contrast: 1.2, grain: 0.8 }), 0, 0);
    c.fillStyle = "rgba(0,0,0,0.3)"; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 3, h);
    grime(c, w, h, p.seed, 1.2, false);
  }, [L / 8, 1.25]);
  box(W, [L, 1.4, 11], [0, -0.7, 0], [M("#6a675f"), M("#6a675f"), new THREE.MeshStandardMaterial({ map: deck, roughness: 0.9 }), M("#4a4840"), M("#6a675f"), M("#6a675f")]);
  box(W, [L, 2.2, 1.4], [0, -2.6, -4.8], M("#7a776f")); box(W, [L, 2.2, 1.4], [0, -2.6, 4.8], M("#7a776f")); // side girders
  const steel = M("#4a5a5e", { metalness: 0.5, roughness: 0.45 }), glass = new THREE.MeshStandardMaterial({ color: "#a8bcc4", transparent: true, opacity: 0.28, roughness: 0.06, metalness: 0.3, depthWrite: false });
  for (const s of [1, -1]) {
    box(W, [L, 0.4, 0.5], [0, 0.2, s * 5.2], M("#6a675f"));
    box(W, [L, 3.4, 0.08], [0, 2.1, s * 5.2], glass, { cast: false });
    box(W, [L, 0.22, 0.4], [0, 3.85, s * 5.2], steel, { cast: false });
    for (let x = X0; x <= X1; x += 6) box(W, [0.18, 3.6, 0.3], [x, 1.9, s * 5.2], steel);
    for (let x = X0; x <= X1; x += 12) box(W, [0.4, 11, 0.4], [x, 5.5, s * 5.6], steel);
  }
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, L, 24, 1, true, Math.PI / 2 - Math.PI / 2.4, Math.PI / 1.2), new THREE.MeshStandardMaterial({ map: corrugated(p.seed), side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3 }));
  roof.rotation.z = Math.PI / 2; roof.position.y = 7.6; roof.castShadow = true; roof.receiveShadow = true; W.add(roof);
  for (let x = X0; x <= X1; x += 12) { const a = new THREE.Mesh(new THREE.TorusGeometry(6.45, 0.2, 6, 24, Math.PI / 1.2), steel); a.rotation.set(0, Math.PI / 2, Math.PI / 12); a.position.set(x, 7.6, 0); W.add(a); }
  for (let x = X0 + 6; x < X1; x += 12) { box(W, [2.6, 0.2, 0.5], [x, 12.6, 0], M("#c8ccd0", { emissive: "#e8ecf0", emissiveIntensity: 0.15 }), { cast: false }); }
  for (const [k, x] of [-30, 6, 42].entries()) poster(W, [x, 2.2, -5.05], 2.6, 2.6, p.seed + k, 0);
  sign(W, ["◄ PLATFORM 1 – 2", "PLATFORM 3 – 4 ►"], [0, 9.4, 4.9], 10, 1.9, { bg: "#f2c230", fg: "#1a1a1a", yaw: 180 });
  // below: tracks, platforms, wires, a train; the city on both sides
  const low = new THREE.Group(); low.position.y = -34; W.add(low);
  box(low, [L + 300, 1, 140], [0, -6.1, 0], new THREE.MeshStandardMaterial({ map: concrete(p.seed + 7, "#4a4640", [40, 8]), roughness: 1 }), { cast: false });
  tracks(low, [-26, -12, 12, 26], X0 - 150, X1 + 150, p.seed, -4.2);
  for (const z of [-44, 0, 44]) box(low, [L + 300, 6, 16], [0, -3, z], [M("#6a675f"), M("#6a675f"), new THREE.MeshStandardMaterial({ map: tileFloor(p.seed, "#8c8a84", 8, [30, 2], 0.3).map, roughness: 0.95 }), M("#6a675f"), M("#6a675f"), M("#6a675f")], { cast: false });
  for (const z of [-44, 0, 44]) { box(low, [L + 300, 0.6, 14], [0, 15, z], M("#3a3e42"), { cast: false }); for (let x = X0 - 100; x < X1 + 100; x += 16) box(low, [0.8, 15, 0.8], [x, 7.5, z], M("#43514c")); }
  catenary(low, 0, [-26, -12, 12, 26], X0 - 100, X1 + 100, 48, -4.2);
  const t1 = trainOf(6, p.seed + 1, {}); t1.group.position.set(40, -4.2, -12); low.add(t1.group);
  const t2 = trainOf(5, p.seed + 2, {}); t2.group.position.set(160, -4.2, 26); low.add(t2.group);
  city(W, p.seed + 3, X0 - 220, X1 + 220, 70, 300, -40, 0.4);
  W.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && (m as THREE.MeshStandardMaterial).emissiveMap) m.emissiveIntensity = 0.08; });
  return [{ object: new THREE.Group(), update: (f: number) => { if (p.trainMove.length) t2.group.position.x = keyed(p.trainMove, f, 160); } }];
};

void worldUV;

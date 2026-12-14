// Inside the middle compartment of the last local train: transverse vinyl benches in bays of four, big glass windows,
// open doorways, grab rails with hanging handles, luggage racks, caged fans, tube lights, ad stickers. Outside, the
// night slides past (city, the old bridge, a station platform, or a tunnel), and fog can roll in. The lights can
// flicker and go out. Floor at y = 0, the car runs along X (it travels toward +X), windows at z = +-9.5.
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { boundaryWall, box, canvasTex, CAR, catenary, city, cyl, flickerAt, fogSheets, grime, halo, keyed, lightRig, M, sign, STEEL, streetLamps, tracks } from "./trainKit";
import { platformKit } from "./station";

export type Keys = { f: number; v: number; ease?: string }[];
export type TrainInteriorParams = {
  seed: number;
  /** what is outside the windows */
  outside: "city" | "bridge" | "station" | "tunnel" | "none";
  /** studs per frame the train moves (the world outside slides the other way); phase = how far along it starts */
  speed: number; phase: number;
  /** fog outside, 0..1, keyed on local frames */
  fog: Keys;
  /** light level, 0..1, keyed; flicker in these frame ranges; everything dark from `out` on */
  lights: Keys; flicker: [number, number][]; out: number | null;
  stationName: string;
  /** the train rocks a little (camera-independent: the whole car tilts) */
  rock: number;
};
export const TRAIN_INTERIOR_DEFAULTS: TrainInteriorParams = { seed: 5, outside: "city", speed: 1.4, phase: 0, fog: [], lights: [], flicker: [], out: null, stationName: "PURANA PUL", rock: 0.25 };

const vinyl = (seed: number, color = "#2f5f4b") => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0.18)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3;
  for (let x = w / 6; x < w; x += w / 3) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 1; g.setLineDash([4, 4]);
  for (let x = w / 6 + 4; x < w; x += w / 3) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.setLineDash([]); grime(g, w, h, seed, 0.8, false);
  const r = rng(seed); g.strokeStyle = "rgba(255,255,255,0.18)"; for (let k = 0; k < 6; k++) { g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke(); } // cracks in the vinyl
});
const panel = (seed: number, color: string, seams = true, rivets = true) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h);
  if (seams) { g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 3; for (let x = 0; x <= w; x += w / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }
  if (rivets) { g.fillStyle = "rgba(0,0,0,0.25)"; for (let x = 8; x < w; x += 32) for (const y of [6, h / 2 + 6]) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); } }
  grime(g, w, h, seed, 1.1);
});
const floorTex = (seed: number) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#3c3d40"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 2; for (let y = 4; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  grime(g, w, h, seed, 2.2, false);
  const r = rng(seed + 4); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(20,16,12,${0.2 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 10, 2 + r() * 6, r() * 3, 0, 7); g.fill(); }
});
const ADS = [["LEARN ENGLISH", "IN 30 DAYS"], ["DR. KHANNA", "TOOTH CLINIC"], ["LOST SOMETHING?", "CALL 1800-00"], ["TUITION", "CLASS 8-12"], ["DO NOT LEAN", "OUT OF DOOR"], ["GOLD LOAN", "IN 5 MIN"], ["KEEP CALM", "SIT INSIDE"], ["NEW FLATS", "NEAR STATION"]];
const AD_COLS: [string, string][] = [["#f4e04a", "#1a1a1a"], ["#ffffff", "#c81e1e"], ["#2a62c8", "#ffffff"], ["#e8e2d0", "#2a2a2a"], ["#d82a2a", "#ffffff"], ["#1a1a1a", "#f4d04a"]];

export const buildTrainInterior = (scene: THREE.Scene, p: TrainInteriorParams): Vfx[] => {
  const { L, HW } = CAR, r = rng(p.seed), car = new THREE.Group(); scene.add(car);
  const Z = HW + 0.2; // wall centre
  const lower = new THREE.MeshStandardMaterial({ map: panel(p.seed, "#355f56"), roughness: 0.6 });
  const upper = new THREE.MeshStandardMaterial({ map: panel(p.seed + 1, "#dcd4bc", true, false), roughness: 0.7 });
  const ceilingM = new THREE.MeshStandardMaterial({ map: panel(p.seed + 2, "#e6e0cc", true, false), roughness: 0.8 });
  const steel = STEEL(), dark = M("#1c1d20"), alu = M("#9aa0a6", { metalness: 0.4, roughness: 0.35 });
  const seatM = new THREE.MeshStandardMaterial({ map: vinyl(p.seed), roughness: 0.45 }), backM = new THREE.MeshStandardMaterial({ map: vinyl(p.seed + 3), roughness: 0.45 });
  // floor and ceiling
  const fl = box(car, [L, 0.4, 2 * Z], [0, -0.2, 0], new THREE.MeshStandardMaterial({ map: floorTex(p.seed), roughness: 0.9 }), { uv: 6, cast: false });
  void fl;
  box(car, [L, 0.3, 2 * Z + 0.4], [0, CAR.H + 0.15, 0], ceilingM, { cast: false, uv: 12 });
  for (const s of [1, -1]) {
    const cove = box(car, [L, 0.3, 2.4], [0, CAR.H - 0.55, s * (HW - 0.7)], ceilingM, { cast: false, uv: 12 }); cove.rotation.x = s * 0.6;
  }
  // side walls around the window and door holes
  for (const s of [1, -1]) {
    const z = s * Z;
    for (const [a, b] of [[-L / 2, -CAR.door[1]], [-CAR.door[0], CAR.door[0]], [CAR.door[1], L / 2]]) box(car, [b - a, CAR.sill, 0.4], [(a + b) / 2, CAR.sill / 2, z], lower, { cast: false, uv: 8 });
    box(car, [L, CAR.H - CAR.top, 0.4], [0, (CAR.top + CAR.H) / 2, z], upper, { cast: false, uv: 8 });
    let x = -L / 2;
    const holes = [...CAR.bays.map((c) => [c - 3.6, c + 3.6]), [-CAR.door[1], -CAR.door[0]], [CAR.door[0], CAR.door[1]]].sort((u, v) => u[0] - v[0]);
    for (const [a, b] of holes) { if (a > x) box(car, [a - x, CAR.top - CAR.sill, 0.4], [(a + x) / 2, (CAR.sill + CAR.top) / 2, z], upper, { cast: false, uv: 8 }); x = b; }
    box(car, [L / 2 - x, CAR.top - CAR.sill, 0.4], [(L / 2 + x) / 2, (CAR.sill + CAR.top) / 2, z], upper, { cast: false, uv: 8 });
    // a painted line where the green meets the cream
    box(car, [L, 0.12, 0.06], [0, CAR.sill + 0.02, z - s * 0.22], M("#c8a840"), { cast: false });
  }
  // end walls with a gangway door and the compartment sign
  for (const s of [1, -1]) {
    const x = s * L / 2;
    box(car, [0.4, CAR.H, 2 * Z], [x, CAR.H / 2, 0], upper, { cast: false, uv: 8 });
    box(car, [0.3, 7.2, 4.4], [x - s * 0.25, 3.6, 0], M("#5a6a66", { roughness: 0.6 }));
    box(car, [0.32, 1.6, 2.2], [x - s * 0.3, 5.4, 0], new THREE.MeshStandardMaterial({ color: "#0d1418", roughness: 0.1, emissive: "#05080a" }));
    sign(car, ["MIDDLE", "COMPARTMENT"], [x - s * 0.35, 8.6, 0], 7, 1.6, { bg: "#1e4aa0", fg: "#ffffff", border: "#ffffff", yaw: s > 0 ? -90 : 90, font: 1 });
    sign(car, ["MC 3"], [x - s * 0.35, 8.6, 6.2], 2.6, 1.2, { bg: "#f2f0e8", fg: "#1a1a1a", yaw: s > 0 ? -90 : 90 });
    // fire extinguisher and the red alarm handle
    cyl(car, 0.45, 1.8, [x - s * 0.7, 2.2, -6.5], "y", M("#c81e1e", { roughness: 0.4 }), 14);
    box(car, [0.3, 0.5, 1.4], [x - s * 0.35, 6.6, -6.8], M("#d42020"));
  }
  // windows: two panes per bay per side, aluminium frames, a sill ledge
  const streak = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "rgba(255,255,255,0.0)"; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 5; k++) { const x = (k / 5) * w + 10; const gr = g.createLinearGradient(x, 0, x + 60, h); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x + 78, h); g.lineTo(x + 60, h); g.fill(); }
    grime(g, w, h, 4, 0.5, false);
  }, [1, 1], false);
  const glass = new THREE.MeshStandardMaterial({ color: "#9fb6c4", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false, alphaMap: streak });
  glass.alphaMap = null; // the streaks go in a second, additive layer
  const sheen = new THREE.MeshBasicMaterial({ map: streak, color: "#7f8f9a", transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const c of CAR.bays) for (const s of [1, -1]) {
    const z = s * (Z - 0.05);
    for (const dx of [-1.8, 1.8]) {
      for (const m of [glass, sheen]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, CAR.top - CAR.sill), m); pl.position.set(c + dx, (CAR.sill + CAR.top) / 2, z); pl.rotation.y = s > 0 ? Math.PI : 0; pl.renderOrder = 2; car.add(pl); }
      box(car, [3.6, 0.18, 0.3], [c + dx, (CAR.sill + CAR.top) / 2 + 0.2, z], alu, { cast: false }); // the sliding sash's meeting rail
    }
    box(car, [0.35, CAR.top - CAR.sill, 0.45], [c, (CAR.sill + CAR.top) / 2, z], alu, { cast: false });
    box(car, [7.3, 0.2, 0.5], [c, CAR.top - 0.05, z], alu, { cast: false });
    box(car, [7.3, 0.18, 0.9], [c, CAR.sill + 0.05, s * (Z - 0.5)], alu);
  }
  // benches: shared backrests at c +- 4.3, seats facing each other across each bay
  for (const s of [1, -1]) for (const c of CAR.bays) {
    const zc = s * 5.3;
    for (const d of [-1, 1]) {
      box(car, [2.2, 0.5, 7.4], [c + d * 2.9, 2.0, zc], seatM, { uv: 0 });
      box(car, [1.8, 1.75, 6.8], [c + d * 2.9, 0.88, zc], dark);
      box(car, [0.1, 0.12, 7.4], [c + d * 1.8, 2.2, zc], steel, { cast: false });
    }
    for (const bx of [c - 4.3, c + 4.3]) {
      box(car, [0.6, 3.6, 7.4], [bx, 4.0, zc], backM);
      cyl(car, 0.12, 7.4, [bx, 5.95, zc], "z", steel);
      cyl(car, 0.11, CAR.H, [bx, CAR.H / 2, s * 1.55], "y", steel);
    }
  }
  // grab rails along the aisle with hanging handles, luggage racks over the windows
  const handleGeo = new THREE.TorusGeometry(0.32, 0.07, 6, 12), strapGeo = new THREE.BoxGeometry(0.12, 0.9, 0.06);
  const handleM = M("#e8e2d0", { roughness: 0.5 });
  for (const s of [1, -1]) {
    cyl(car, 0.1, 2 * CAR.door[0], [0, 8.4, s * 1.6], "x", steel, 8, false);
    const n = Math.floor((2 * CAR.door[0] - 2) / 1.7);
    const hs = new THREE.InstancedMesh(handleGeo, handleM, n), st = new THREE.InstancedMesh(strapGeo, M("#3a3a3a"), n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const x = -CAR.door[0] + 1 + i * 1.7, sway = Math.sin(i * 1.3) * 0.12;
      m4.compose(new THREE.Vector3(x, 7.55, s * 1.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, sway)), new THREE.Vector3(1, 1, 1)); st.setMatrixAt(i, m4);
      m4.compose(new THREE.Vector3(x, 6.85, s * 1.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, sway)), new THREE.Vector3(1, 1, 1)); hs.setMatrixAt(i, m4);
    }
    hs.castShadow = st.castShadow = true; car.add(hs, st);
    for (const c of CAR.bays) {
      for (let k = 0; k < 5; k++) cyl(car, 0.06, 7.6, [c, 8.7, s * (7.3 + k * 0.45)], "x", alu, 6, false);
      for (const dx of [-3.4, 0, 3.4]) box(car, [0.15, 0.7, 2.3], [c + dx, 8.95, s * 8.2], alu, { cast: false });
    }
  }
  // ads above the windows
  let ad = 0;
  for (const s of [1, -1]) for (const c of CAR.bays) for (const dx of [-1.8, 1.8]) {
    const [bg, fg] = AD_COLS[(ad * 7 + 3) % AD_COLS.length];
    sign(car, ADS[ad++ % ADS.length], [c + dx, 7.95, s * (Z - 0.25)], 3.2, 0.95, { bg, fg, yaw: s > 0 ? 180 : 0, depth: 0.04 });
  }
  // tube lights and caged fans on the ceiling
  const tube = new THREE.MeshStandardMaterial({ color: "#f4fbff", emissive: "#eaf6ff", emissiveIntensity: 2.2 }); tube.userData.rig = true;
  const housing = M("#e8e8e4", { roughness: 0.5 });
  const fans: THREE.Object3D[] = [];
  for (const c of [...CAR.bays, -25, 25]) for (const s of [1, -1]) {
    box(car, [6.6, 0.3, 0.9], [c, CAR.H - 0.2, s * 4.2], housing, { cast: false });
    box(car, [6.2, 0.14, 0.6], [c, CAR.H - 0.4, s * 4.2], tube, { cast: false });
  }
  for (const c of CAR.bays) {
    const fan = new THREE.Group(); fan.position.set(c, CAR.H - 0.7, 0); car.add(fan);
    cyl(fan, 0.12, 0.5, [0, 0.25, 0], "y", dark, 8, false);
    cyl(fan, 0.45, 0.35, [0, -0.1, 0], "y", M("#d8d4c8"), 14, false);
    const blades = new THREE.Group(); fan.add(blades); fans.push(blades);
    for (let k = 0; k < 3; k++) { const b = box(blades, [1.9, 0.05, 0.42], [1.0, -0.2, 0], M("#cfcabc"), { cast: false }); b.position.set(Math.cos((k * 2 * Math.PI) / 3) * 1.0, -0.2, Math.sin((k * 2 * Math.PI) / 3) * 1.0); b.rotation.y = -(k * 2 * Math.PI) / 3; }
    for (const rr of [1.2, 2.2]) { const cage = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.04, 4, 28), dark); cage.rotation.x = Math.PI / 2; cage.position.y = -0.35; fan.add(cage); }
    for (let k = 0; k < 6; k++) { const sp = box(fan, [2.3, 0.04, 0.05], [0, -0.35, 0], dark, { cast: false }); sp.rotation.y = (k * Math.PI) / 6; }
  }
  for (const x of [-17.2, 0, 17.2]) { const l = new THREE.PointLight("#eef6ff", 90, 36, 1.8); l.position.set(x, 9.4, 0); car.add(l); }
  // doorways: open, with a centre pole, a worn step plate and hazard edges
  for (const dxs of [-25, 25]) for (const s of [1, -1]) {
    cyl(car, 0.13, CAR.top, [dxs, CAR.top / 2, s * (Z - 0.3)], "y", steel);
    box(car, [5, 0.08, 1.6], [dxs, 0.04, s * (Z - 0.6)], M("#8a8a86", { metalness: 0.5, roughness: 0.4 }), { cast: false });
    for (const e of [-2.5, 2.5]) box(car, [0.25, CAR.top, 0.5], [dxs + e, CAR.top / 2, s * Z], M("#e8c020"), { cast: false });
    sign(car, ["DO NOT LEAN OUT"], [dxs + (dxs > 0 ? -3.8 : 3.8), 6.2, s * (Z - 0.25)], 2.2, 0.7, { bg: "#c81e1e", fg: "#ffffff", yaw: s > 0 ? 180 : 0, depth: 0.04 });
  }
  // things left behind: a newspaper on a seat, a paper cup, a bottle
  const paper = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#ddd8c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = "900 30px Arial"; g.fillText("CITY TIMES", 12, 36); g.fillStyle = "rgba(0,0,0,0.5)"; for (let y = 52; y < h - 10; y += 9) g.fillRect(12 + ((y * 7) % 20), y, w - 40 - ((y * 13) % 50), 4); g.fillStyle = "#555"; g.fillRect(140, 60, 100, 70); });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: paper, roughness: 0.9, side: THREE.DoubleSide })); np.rotation.set(-Math.PI / 2, 0, 0.4); np.position.set(-8.6 - 2.9, 2.27, -6.8); car.add(np);
  cyl(car, 0.22, 0.5, [7.4, 0.25, 2.2], "y", M("#f0ece0"), 10);
  const bottle = cyl(car, 0.25, 1.2, [-3.0, 0.25, -1.8], "y", new THREE.MeshStandardMaterial({ color: "#7ab0c8", transparent: true, opacity: 0.7, roughness: 0.1 }), 10); bottle.rotation.set(0, 0, Math.PI / 2 - 0.1);
  void r;

  // ---------------------------------------------------------------- outside
  const world = new THREE.Group(); world.position.y = -CAR.floor; scene.add(world);
  const X0 = -1000, X1 = 1000;
  if (p.outside === "city" || p.outside === "bridge") {
    tracks(world, [0, -26], X0, X1, p.seed);
    catenary(world, 15, [0], X0, X1, 36); catenary(world, -40, [-26], X0, X1, 36);
  }
  if (p.outside === "city") {
    boundaryWall(world, 32, X0, X1, p.seed + 7); boundaryWall(world, -52, X0, X1, p.seed + 8);
    streetLamps(world, 40, X0, X1, 44, 0, "#ffb45a", []); streetLamps(world, -60, X0, X1, 52, 0, "#ffb45a", []);
    city(world, p.seed + 9, X0, X1, 64, 240);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, 900), M("#1e1c1a", { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.6; world.add(ground);
  }
  if (p.outside === "bridge") {
    // the old steel truss sliding past just outside, the river far below, the city's lights across the water
    const rust = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#4a3a32"; g.fillRect(0, 0, w, h); grime(g, w, h, 21, 3); const rr = rng(5); for (let k = 0; k < 300; k++) { g.fillStyle = rr() < 0.5 ? "rgba(140,70,30,0.35)" : "rgba(20,15,12,0.3)"; g.fillRect(rr() * w, rr() * h, 2 + rr() * 6, 2 + rr() * 6); } }), roughness: 0.85, metalness: 0.2 });
    for (const s of [1, -1]) {
      const zt = s * 13.5;
      box(world, [X1 - X0, 1.6, 1.4], [0, 1, zt], rust);
      box(world, [X1 - X0, 1.6, 1.4], [0, 24, zt], rust);
      for (let x = X0; x < X1; x += 14) {
        box(world, [1.1, 23, 1.1], [x, 12.5, zt], rust);
        const d = box(world, [0.9, 30, 0.9], [x + 7, 12.5, zt], rust); d.rotation.z = (((x / 14) | 0) % 2 ? 1 : -1) * 0.52;
        for (let k = 0; k < 6; k++) box(world, [0.25, 0.25, 0.3], [x - 0.5, 2 + k * 3.8, zt - s * 0.6], M("#2a2420"), { cast: false });
      }
    }
    for (let x = X0; x < X1; x += 14) box(world, [0.9, 0.9, 27], [x, 24.5, 0], rust);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, 2000), new THREE.MeshStandardMaterial({ color: "#0a1018", roughness: 0.15, metalness: 0.6 }));
    water.rotation.x = -Math.PI / 2; water.position.y = -70; world.add(water);
    city(world, p.seed + 9, X0, X1, 300, 520, -70, 0.6);
    const rr = rng(p.seed + 2);
    for (let k = 0; k < 90; k++) { const x = X0 + rr() * (X1 - X0), z = (rr() < 0.5 ? 1 : -1) * (120 + rr() * 260); const c = rr() < 0.6 ? "#ffc070" : "#9ac8ff"; const h = halo(world, [x, -69, z], 3 + rr() * 4, c, 0.8); h.scale.set(1.2, 12 + rr() * 16, 1); }
  }
  if (p.outside === "station") platformKit(world, { seed: p.seed, z0: CAR.W / 2 + 0.4, name: p.stationName, deserted: true, near: 0 });
  if (p.outside === "tunnel") {
    const wallM = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#2a2826"; g.fillRect(0, 0, w, h); grime(g, w, h, 9, 3); }), roughness: 1 });
    for (const s of [1, -1]) box(world, [X1 - X0, 30, 1], [0, 12, s * 15], wallM, { uv: 20 });
    for (let x = X0; x < X1; x += 30) for (const s of [1, -1]) { box(world, [1.2, 0.5, 0.3], [x, 9, s * 14.4], new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffe0a0", emissiveIntensity: 3 }), { cast: false }); halo(world, [x, 9, s * 14], 4, "#ffe0a0"); }
  }
  // fog streaming past outside the windows
  const fog = fogSheets(scene, [11.5, 13, 16, 21, 30, 48, -11.5, -13, -16, -21, -30, -48], { y: -6, height: 34, width: 600, color: "#a9b3bc", opacity: 0.6, drift: p.speed, seed: p.seed });
  const baseFog = (scene.fog as THREE.FogExp2 | null)?.density ?? 0;
  const rig = lightRig(scene);
  return [{ object: new THREE.Group(), update: (f) => {
    world.position.x = -(p.speed * f + p.phase);
    const fl = keyed(p.fog, f, 0);
    fog(f, fl);
    if (scene.fog) (scene.fog as THREE.FogExp2).density = baseFog + fl * 0.012;
    let k = keyed(p.lights, f, 1);
    if (p.flicker.some(([a, b]) => f >= a && f <= b)) k *= flickerAt(f, p.seed);
    if (p.out !== null && f >= p.out) k = 0.015;
    rig(k);
    for (const b of fans) b.rotation.y = f * 0.55;
  } }];
};

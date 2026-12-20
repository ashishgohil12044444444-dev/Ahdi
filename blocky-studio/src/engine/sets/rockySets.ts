// "Rocky": the school (or college) gate and street, Rocky's bedroom (and his parents' room), the canteen, the washroom and
// the rooftop where he trains. Floors at y = 0, units are studs (a person is 5.2 tall).
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, canvasTex, cyl, grime, halo, M, sign, STEEL } from "./trainKit";
import { ceilingFan, paint, poster, terrazzo, tree, tubeLight, wallClock, windowFrame, wood } from "./school";

const d2r = Math.PI / 180;
const plane = (parent: THREE.Object3D, w: number, h: number, pos: [number, number, number], mat: THREE.Material, rotX = -Math.PI / 2, rotY = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.rotation.set(rotX, rotY, 0, "YXZ"); m.receiveShadow = true; parent.add(m); return m;
};
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep: [number, number] = [1, 1]) => canvasTex(w, h, draw, rep);
const asphalt = (seed: number) => tex(512, 512, (g, w, h) => { g.fillStyle = "#4a4c50"; g.fillRect(0, 0, w, h); const r = rng(seed); for (let k = 0; k < 9000; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } grime(g, w, h, seed, 1, false); });
const pavers = (seed: number, a = "#b8aa94", b = "#a89a84") => tex(512, 512, (g, w, h) => {
  const r = rng(seed); const s = 64;
  for (let y = 0; y < h; y += s / 2) for (let x = -(y / (s / 2)) % 2 * (s / 2); x < w; x += s) { g.fillStyle = r() < 0.5 ? a : b; g.fillRect(x + 1, y + 1, s - 2, s / 2 - 2); }
  grime(g, w, h, seed, 0.8, false);
});
/** a building facade: rows of windows with sills and floor bands */
const facade = (seed: number, wall: string, band: string, floors: number, cols: number, glass = "#2a3a4a", lit = 0) => tex(1024, 512, (g, w, h) => {
  g.fillStyle = wall; g.fillRect(0, 0, w, h); grime(g, w, h, seed, 0.9);
  const r = rng(seed), fh = h / floors;
  for (let f = 0; f < floors; f++) {
    g.fillStyle = band; g.fillRect(0, f * fh + fh - 12, w, 12);
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.18) * (w / cols), ww = (w / cols) * 0.64, y = f * fh + fh * 0.2, hh = fh * 0.55;
      g.fillStyle = r() < lit ? "#f4d89a" : glass; g.fillRect(x, y, ww, hh);
      g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 3, y + 3, ww * 0.4, hh - 6);
      g.strokeStyle = "#e8e4da"; g.lineWidth = 4; g.strokeRect(x, y, ww, hh); g.beginPath(); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh); g.stroke();
      g.fillStyle = "#d8d0c0"; g.fillRect(x - 4, y + hh, ww + 8, 6);
    }
  }
});

// ---------------------------------------------------------------- the school (or college) gate on a street
// Road along X (z 18..42), footpath z 10.5..18, the boundary wall at z = 10 with the gate (x -10..10). Inside (z < 10) the
// courtyard and, at z = -70, the main building.
export type GateParams = { seed: number; college: boolean; name: string; motto: string; gateOpen: number; bus: boolean; morning: boolean };
export const GATE_DEFAULTS: GateParams = { seed: 5, college: false, name: "SUNRISE HIGH SCHOOL", motto: "LEARN  •  GROW  •  SHINE", gateOpen: 1, bus: true, morning: true };
export const buildGate = (scene: THREE.Scene, p: GateParams): Vfx[] => {
  const r = rng(p.seed), C = p.college;
  const ground = plane(scene, 900, 900, [0, -0.45, 0], M("#7a7a5a", { roughness: 1 })); void ground;
  // road, kerb, footpaths both sides
  plane(scene, 600, 24, [0, -0.4, 30], new THREE.MeshStandardMaterial({ map: (() => { const t = asphalt(p.seed); t.repeat.set(30, 1.2); return t; })(), roughness: 0.95 }));
  for (let x = -300; x < 300; x += 10) box(scene, [5, 0.02, 0.5], [x, -0.38, 30], M("#f0f0e8", { roughness: 0.7 }), { cast: false });
  const kerbY = M("#e8c030"), kerbK = M("#222");
  for (const z of [18, 42]) for (let x = -300, k = 0; x < 300; x += 3, k++) box(scene, [3, 0.5, 0.7], [x + 1.5, -0.2, z], k % 2 ? kerbY : kerbK, { cast: false });
  const fp = pavers(p.seed + 1); fp.repeat.set(60, 1);
  box(scene, [600, 0.4, 7.2], [0, -0.2, 14.3], new THREE.MeshStandardMaterial({ map: fp, roughness: 0.9 }), { cast: false });
  const fp2 = pavers(p.seed + 2); fp2.repeat.set(60, 1);
  box(scene, [600, 0.4, 8], [0, -0.2, 46.4], new THREE.MeshStandardMaterial({ map: fp2, roughness: 0.9 }), { cast: false });
  // the boundary wall with murals (school) or grey stone cladding (college)
  const wallM = new THREE.MeshStandardMaterial({ map: paint(p.seed, C ? "#c8ccd0" : "#efe0b8", 1.4), roughness: 0.9 });
  const capM = M(C ? "#3a4048" : "#8a2a2a");
  for (const [x0, x1] of [[-200, -11.5], [11.5, 200]]) {
    box(scene, [x1 - x0, 7, 1.2], [(x0 + x1) / 2, 3.5, 10], wallM, { uv: 12 });
    box(scene, [x1 - x0, 0.5, 1.6], [(x0 + x1) / 2, 7.25, 10], capM);
    for (let x = x0 + 6; x < x1; x += 12) box(scene, [1.8, 8, 1.8], [x, 4, 10], wallM, { uv: 12 });
  }
  if (!C) {
    const murals: [string, string, (g: CanvasRenderingContext2D, w: number, h: number) => void][] = [
      ["EDUCATION IS THE KEY", "#2a6ac8", (g, w, h) => { g.fillStyle = "#f4c030"; g.beginPath(); g.arc(w * 0.18, h * 0.55, 60, 0, 7); g.fill(); g.fillStyle = "#c83a3a"; g.fillRect(w * 0.55, h * 0.35, 180, 120); g.fillStyle = "#fff"; g.fillRect(w * 0.57, h * 0.38, 70, 110); g.fillRect(w * 0.57 + 80, h * 0.38, 70, 110); }],
      ["SAVE TREES", "#2a8a4a", (g, w, h) => { for (let k = 0; k < 4; k++) { g.fillStyle = "#6a4a2a"; g.fillRect(w * (0.15 + k * 0.2), h * 0.55, 16, 80); g.fillStyle = "#3aa84a"; g.beginPath(); g.arc(w * (0.15 + k * 0.2) + 8, h * 0.5, 50, 0, 7); g.fill(); } }],
      ["A B C   1 2 3", "#c83a8a", (g, w, h) => { const cs = ["#e84a4a", "#4a8ae8", "#e8c03a", "#4ab86a", "#a04ae8", "#e8884a"]; for (let k = 0; k < 6; k++) { g.fillStyle = cs[k]; g.fillRect(w * (0.1 + k * 0.14), h * 0.45, 90, 90); } }],
      ["DREAM BIG", "#e8803a", (g, w, h) => { g.fillStyle = "#3a6ad8"; g.beginPath(); g.moveTo(w * 0.3, h * 0.85); g.lineTo(w * 0.5, h * 0.3); g.lineTo(w * 0.7, h * 0.85); g.fill(); g.fillStyle = "#f4c030"; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(w * (0.1 + k * 0.13), h * (0.4 + (k % 2) * 0.12), 12, 0, 7); g.fill(); } }],
    ];
    for (let i = 0; i < 8; i++) {
      const [t, c, draw] = murals[i % murals.length], x = (i < 4 ? -1 : 1) * (22 + (i % 4) * 24);
      const mt = tex(1024, 320, (g, w, h) => { g.fillStyle = "#f6f0e0"; g.fillRect(0, 0, w, h); draw(g, w, h); g.fillStyle = c; g.font = "900 64px Poppins, Arial Black, Arial"; g.textAlign = "center"; g.fillText(t, w / 2, 70); grime(g, w, h, i + 3, 0.5); });
      plane(scene, 18, 5.6, [x, 3.6, 10.62], new THREE.MeshStandardMaterial({ map: mt, roughness: 0.85 }), 0);
    }
  } else {
    for (let x = -190; x < 190; x += 4) box(scene, [0.12, 6.4, 0.1], [x, 3.4, 10.62], M("#9aa0a6"), { cast: false });
  }
  // gate pillars, the arch with the name, the iron gates
  const pillarM = new THREE.MeshStandardMaterial({ map: paint(p.seed + 3, C ? "#5a6068" : "#c8b890", 1), roughness: 0.8 });
  for (const sx of [-1, 1]) { box(scene, [3, 15, 3], [sx * 13, 7.5, 10], pillarM, { uv: 6 }); box(scene, [3.8, 0.8, 3.8], [sx * 13, 15.4, 10], capM); cyl(scene, 0.7, 1.2, [sx * 13, 16.4, 10], "y", M(C ? "#c8ccd0" : "#e8d070", { metalness: 0.3 }), 12); }
  box(scene, [27, 3.4, 2.2], [0, 17.2, 10], pillarM, { uv: 6 });
  sign(scene, [p.name, p.motto], [0, 17.2, 11.15], 24, 3.0, { bg: C ? "#1a2a44" : "#1e3a7a", fg: C ? "#e8d8a0" : "#ffffff", font: 1.25, border: C ? "#e8d8a0" : "#f2c230", depth: 0.1 });
  sign(scene, [p.name], [0, 17.2, 8.85], 24, 2.0, { bg: C ? "#1a2a44" : "#1e3a7a", fg: "#ffffff", yaw: 180 });
  const iron = M("#2a2c30", { metalness: 0.5, roughness: 0.45 }), gold = M("#c8a040", { metalness: 0.6, roughness: 0.35 });
  for (const sd of [-1, 1]) {
    const leaf = new THREE.Group(); leaf.position.set(sd * 11.4, 0, 10); leaf.rotation.y = -sd * p.gateOpen * 100 * d2r; scene.add(leaf);
    const L = 11.2;
    for (const y of [0.6, 3.6, 7.6]) box(leaf, [L, 0.3, 0.3], [-sd * L / 2, y, 0], iron);
    for (let u = 0.4; u < L; u += 0.7) { cyl(leaf, 0.07, 8.2, [-sd * u, 4.2, 0], "y", iron, 6); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 4), gold); tip.position.set(-sd * u, 8.5, 0); leaf.add(tip); }
    box(leaf, [0.4, 8.6, 0.4], [0, 4.3, 0], iron); box(leaf, [0.4, 8.6, 0.4], [-sd * L, 4.3, 0], iron);
  }
  // a security cabin inside the gate
  box(scene, [5, 7, 5], [19, 3.5, 3], M(C ? "#7a8088" : "#d8c8a0"), { uv: 4 }); box(scene, [5.8, 0.4, 5.8], [19, 7.2, 3], M("#3a4a5a"));
  box(scene, [3, 2, 0.1], [19, 4.6, 5.52], new THREE.MeshStandardMaterial({ color: "#4a6a7a", emissive: "#203040", roughness: 0.3 }));
  sign(scene, ["SECURITY"], [19, 6.3, 5.6], 3.4, 0.7, { bg: "#1a1a1a", fg: "#f2c230" });
  // the courtyard: a paved path to the building, lawns, trees, a flagpole, benches
  box(scene, [400, 0.2, 140], [0, -0.1, -60], new THREE.MeshStandardMaterial({ map: (() => { const t = terrazzo(p.seed, C ? "#c8c8c0" : "#c4b494", 128); t.repeat.set(30, 10); return t; })(), roughness: 0.9 }), { cast: false });
  for (const sx of [-1, 1]) {
    box(scene, [40, 0.25, 50], [sx * 36, 0.05, -28], M("#5a9a3a", { roughness: 1 }), { cast: false });
    for (let k = 0; k < 4; k++) tree(scene, sx * (22 + k * 11 + r() * 3), 2 + r() * 3, 16 + r() * 6, p.seed + k * 9 + (sx > 0 ? 50 : 0), 0, "#3f7a34", !C && k % 2 ? "#e8502a" : undefined);
    for (let k = 0; k < 3; k++) { const bz = -14 - k * 14; box(scene, [6, 0.3, 1.6], [sx * 17, 1.8, bz], new THREE.MeshStandardMaterial({ map: wood(p.seed + k, "#8a5a30"), roughness: 0.7 })); for (const bx of [-2.5, 2.5]) box(scene, [0.3, 1.8, 1.4], [sx * 17 + bx, 0.9, bz], M("#3a3a3a")); }
  }
  cyl(scene, 0.22, 26, [-26, 13, -40], "y", STEEL(), 10);
  const flag = plane(scene, 7, 4.4, [-22.4, 23.6, -40], new THREE.MeshStandardMaterial({ map: tex(256, 160, (g, w, h) => { g.fillStyle = C ? "#1a2a44" : "#1e3a7a"; g.fillRect(0, 0, w, h); g.fillStyle = C ? "#e8d8a0" : "#f2c230"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 22 : 50; g.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } g.fill(); }), side: THREE.DoubleSide, roughness: 0.8 }), 0);
  // the main building
  const floors = 3, FH = 12, BW = 160, bz = -78;
  const fac = facade(p.seed, C ? "#dfe4ea" : "#efe0b8", C ? "#3a4a5a" : "#8a2a2a", floors, 16, C ? "#3a6a8a" : "#2a3a4a");
  fac.repeat.set(1, 1);
  box(scene, [BW, floors * FH, 22], [0, (floors * FH) / 2, bz], [M(C ? "#dfe4ea" : "#efe0b8"), M(C ? "#dfe4ea" : "#efe0b8"), M("#7a7a7a"), M("#7a7a7a"), new THREE.MeshStandardMaterial({ map: fac, roughness: 0.85 }), M("#bbb")]);
  for (let f = 1; f <= floors; f++) box(scene, [BW + 1, 0.6, 2.4], [0, f * FH - 0.6, bz + 12], M(C ? "#ffffff" : "#e8dcc0"), { cast: true }); // ledges
  // the central entrance block, taller, with the name and a clock (school) or a glass front (college)
  const eb = new THREE.Group(); eb.position.set(0, 0, bz + 13); scene.add(eb);
  if (C) {
    box(eb, [34, 44, 8], [0, 22, 0], new THREE.MeshStandardMaterial({ color: "#5a8ab0", metalness: 0.5, roughness: 0.15, emissive: "#1a2a3a" }));
    for (let x = -16; x <= 16; x += 4) box(eb, [0.4, 44, 8.4], [x, 22, 0], M("#f0f0f0"));
    for (let y = 4; y <= 44; y += 6) box(eb, [34.4, 0.4, 8.4], [0, y, 0], M("#f0f0f0"));
    sign(eb, [p.name], [0, 47, 3], 30, 4.2, { bg: "#f4f4f4", fg: "#1a2a44", depth: 0.6 });
    for (let k = 0; k < 4; k++) box(eb, [20 + k * 4, 0.6, 2], [0, 0.3 + k * 0.6, 4 + 6 - k * 2], M("#c8c8c0")); // steps
  } else {
    box(eb, [30, 42, 8], [0, 21, 0], new THREE.MeshStandardMaterial({ map: facade(p.seed + 9, "#f4e6c4", "#8a2a2a", 3, 4), roughness: 0.85 }));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(18, 8, 4), M("#8a2a2a")); roof.rotation.y = Math.PI / 4; roof.position.set(0, 46, 0); roof.scale.set(1, 1, 0.45); eb.add(roof);
    wallClock(eb, [0, 38.5, 4.2], 0, 7, 55, 2.6);
    sign(eb, [p.name], [0, 32.4, 4.3], 24, 2.6, { bg: "#8a2a2a", fg: "#fff3d0" });
    box(eb, [12, 9, 2], [0, 4.5, 4.4], M("#3a2a1e")); // the big door
    for (const sx of [-1, 1]) box(eb, [1.4, 10, 1.4], [sx * 7.4, 5, 5.2], M("#f4e6c4"));
    box(eb, [17, 1, 4], [0, 10.4, 5.5], M("#8a2a2a"));
    for (let k = 0; k < 3; k++) box(eb, [18 + k * 3, 0.5, 2], [0, 0.25 + k * 0.5, 9 - k * 1.6], M("#b8a88a"));
  }
  // across the road: shops and houses
  const shopCols = ["#d8a050", "#8ab0c8", "#c87a6a", "#a8c890", "#e8d0a0", "#b0a0c8"];
  for (let x = -180, k = 0; x < 180; k++) {
    const w = 14 + Math.floor(r() * 10), h = 12 + Math.floor(r() * 3) * 6, col = shopCols[k % shopCols.length];
    const sh = new THREE.MeshStandardMaterial({ map: facade(p.seed + k * 3, col, "#6a5a4a", Math.round(h / 8), Math.max(2, Math.round(w / 6))), roughness: 0.9 });
    box(scene, [w - 0.6, h, 12], [x + w / 2, h / 2, 57], [M(col), M(col), M("#777"), M("#777"), M(col), sh]);
    const aw = box(scene, [w - 1.4, 0.3, 3.4], [x + w / 2, 6.4, 50.6], M(["#c83a3a", "#2a6ac8", "#2a8a4a", "#e8a02a"][k % 4])); aw.rotation.x = -0.25;
    sign(scene, [["STATIONERY", "TEA STALL", "BOOKS", "MEDICAL", "SWEETS", "MOBILE", "BAKERY", "GENERAL STORE"][k % 8]], [x + w / 2, 8.6, 50.9], w - 3, 1.6, { bg: ["#fff3d0", "#1e3a7a", "#c83a3a", "#2a8a4a"][k % 4], fg: k % 4 === 0 ? "#8a2a1a" : "#ffffff", yaw: 180 });
    box(scene, [w - 3, 5.2, 0.2], [x + w / 2, 2.6, 50.95], M("#2a2622"));
    x += w;
  }
  // street lamps, a school bus, parked scooters
  for (const x0 of [-110, -80, -50, -20, 20, 50, 80, 110]) { const x = x0 - 7; cyl(scene, 0.22, 14, [x + 7, 7, 17], "y", M("#5a5e64", { metalness: 0.4 }), 8); box(scene, [0.3, 0.3, 3.4], [x + 7, 13.8, 18.5], M("#5a5e64")); box(scene, [1.2, 0.4, 1.6], [x + 7, 13.6, 20], M("#e8e8e0", { emissive: "#f8f0d0", emissiveIntensity: p.morning ? 0 : 2 })); }
  if (p.bus) {
    const bus = new THREE.Group(); bus.position.set(38, -0.4, 24); scene.add(bus);
    const yel = M(C ? "#2a5a9a" : "#f2b51e", { roughness: 0.55 });
    box(bus, [28, 7.6, 8], [0, 5.0, 0], yel); box(bus, [27.4, 0.8, 7.4], [0, 9.2, 0], M("#f4f4f0"));
    box(bus, [26, 2.4, 8.1], [0.6, 6.4, 0], new THREE.MeshStandardMaterial({ color: "#2a3440", metalness: 0.4, roughness: 0.2 }));
    box(bus, [28.1, 0.4, 8.1], [0, 2.2, 0], M("#1a1a1a"));
    box(bus, [0.2, 4.6, 6.4], [14.05, 5.6, 0], new THREE.MeshStandardMaterial({ color: "#2a3440", metalness: 0.4, roughness: 0.2 }));
    sign(bus, [C ? "CITY COLLEGE" : "SCHOOL BUS"], [0, 3.6, -4.06], 12, 1.2, { bg: C ? "#2a5a9a" : "#f2b51e", fg: C ? "#ffffff" : "#1a1a1a", yaw: 180 });
    sign(bus, [C ? "CITY COLLEGE" : "SCHOOL BUS"], [0, 3.6, 4.06], 12, 1.2, { bg: C ? "#2a5a9a" : "#f2b51e", fg: C ? "#ffffff" : "#1a1a1a" });
    for (const x of [-9, 9]) for (const z of [-3.9, 3.9]) cyl(bus, 1.5, 1, [x, 1.5, z], "z", M("#1a1a1a"), 16);
    for (const z of [-2.8, 2.8]) halo(bus, [14.2, 3, z], 1.2, "#fff4c0", 0.6);
  }
  for (let k = 0; k < 5; k++) { const sx = -40 + k * 3.2; const sc = new THREE.Group(); sc.position.set(sx, 0, 15.5); sc.rotation.y = 0.3; scene.add(sc); box(sc, [0.8, 1.6, 4.2], [0, 1.4, 0], M(["#c83a3a", "#2a6ac8", "#f4f4f0", "#1a1a1a", "#3aa86a"][k], { roughness: 0.5 })); for (const z of [-1.6, 1.6]) cyl(sc, 0.7, 0.4, [0, 0.7, z], "x", M("#1a1a1a"), 12); box(sc, [1.6, 0.2, 0.2], [0, 3.2, 1.6], M("#333")); }
  return [{ object: new THREE.Group(), update: (f) => { flag.rotation.y = Math.sin(f * 0.07) * 0.18; } }];
};

// ---------------------------------------------------------------- Rocky's bedroom at night (or his parents' room)
// x -14..14, z -12..12, H 11. Rocky's room: the bed along the left wall (head at the back), the desk under the window in
// the back wall, the door in the right wall near the front. The parents' room: a double bed against the back wall.
export type BedroomParams = { seed: number; parents: boolean; lamp: number; door: number; night: boolean };
export const BEDROOM_DEFAULTS: BedroomParams = { seed: 8, parents: false, lamp: 1, door: 0.6, night: true };
/** a framed family photo: mother, father and the boy (blocky figures, smiling) */
export const familyPhoto = (seed = 1) => tex(512, 400, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#9ac8f0"); sky.addColorStop(1, "#e8f4ff"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "#7ab05a"; g.fillRect(0, h * 0.72, w, h * 0.28);
  const fig = (x: number, s: number, skin: string, shirt: string, hair: string, long: boolean) => {
    const y = h * 0.72; g.fillStyle = "#2a2a3a"; g.fillRect(x - 22 * s, y - 70 * s, 44 * s, 70 * s);
    g.fillStyle = shirt; g.fillRect(x - 44 * s, y - 150 * s, 88 * s, 82 * s); g.fillStyle = skin; g.fillRect(x - 66 * s, y - 150 * s, 22 * s, 70 * s); g.fillRect(x + 44 * s, y - 150 * s, 22 * s, 70 * s);
    g.fillStyle = skin; g.beginPath(); g.roundRect(x - 26 * s, y - 206 * s, 52 * s, 54 * s, 14 * s); g.fill();
    g.fillStyle = hair; g.beginPath(); g.roundRect(x - 29 * s, y - 214 * s, 58 * s, 22 * s, 10 * s); g.fill(); if (long) g.fillRect(x - 30 * s, y - 200 * s, 10 * s, 60 * s), g.fillRect(x + 20 * s, y - 200 * s, 10 * s, 60 * s);
    g.fillStyle = "#111"; g.beginPath(); g.arc(x - 9 * s, y - 182 * s, 3.5 * s, 0, 7); g.arc(x + 9 * s, y - 182 * s, 3.5 * s, 0, 7); g.fill();
    g.strokeStyle = "#111"; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(x, y - 172 * s, 9 * s, 0.2, Math.PI - 0.2); g.stroke();
  };
  fig(w * 0.26, 1.15, "#c68a60", "#b83a6a", "#1a1210", true); fig(w * 0.74, 1.2, "#b98058", "#e8e4da", "#2a2420", false); fig(w * 0.5, 0.85, "#c98d62", "#f3f5f7", "#1b1512", false);
  void seed;
});
export const buildBedroom = (scene: THREE.Scene, p: BedroomParams): Vfx[] => {
  const X = 14, Z = 12, H = 11, r = rng(p.seed), P = p.parents;
  const wallM = new THREE.MeshStandardMaterial({ map: paint(p.seed, P ? "#d8c0a0" : "#8aa8c8", 0.5), roughness: 0.92 });
  box(scene, [2 * X, 0.4, 2 * Z], [0, -0.2, 0], new THREE.MeshStandardMaterial({ map: (() => { const t = wood(p.seed, "#8a6440"); t.repeat.set(6, 6); return t; })(), roughness: 0.7 }), { cast: false });
  box(scene, [2 * X + 1, 0.4, 2 * Z + 1], [0, H + 0.2, 0], M("#e8e4dc"));
  // walls (the back wall has a window x 2..10, y 4.5..9.5 for Rocky; x -4..4 behind... the parents' window is in the left wall)
  const W = (s: [number, number, number], q: [number, number, number]) => box(scene, s, q, wallM, { uv: 8 });
  const wx0 = P ? -X : 2, wx1 = P ? -X : 10;
  if (!P) { W([16, H, 0.4], [-6, H / 2, -Z]); W([4, H, 0.4], [12, H / 2, -Z]); W([8, 4.5, 0.4], [6, 2.25, -Z]); W([8, H - 9.5, 0.4], [6, 9.5 + (H - 9.5) / 2, -Z]); windowFrame(scene, 2, 10, 4.5, 9.5, -Z, "x", "#e8e4dc"); }
  else W([2 * X, H, 0.4], [0, H / 2, -Z]);
  void wx0; void wx1;
  W([2 * X, H, 0.4], [0, H / 2, Z]);
  if (P) { W([0.4, H, 8], [-X, H / 2, -8]); W([0.4, H, 8], [-X, H / 2, 8]); W([0.4, 4.5, 8], [-X, 2.25, 0]); W([0.4, H - 9.5, 8], [-X, 9.5 + (H - 9.5) / 2, 0]); windowFrame(scene, -4, 4, 4.5, 9.5, -X, "z", "#e8e4dc"); }
  else W([0.4, H, 2 * Z], [-X, H / 2, 0]);
  // the right wall with the door (z 4..9), the door ajar, warm light from the hall behind it
  W([0.4, H, 16], [X, H / 2, -4]); W([0.4, H, 3], [X, H / 2, 10.5]); W([0.4, H - 8.6, 5], [X, 8.6 + (H - 8.6) / 2, 6.5]);
  const door = new THREE.Group(); door.position.set(X, 0, 4); door.rotation.y = -p.door * 80 * d2r; scene.add(door);
  box(door, [0.25, 8.5, 4.9], [-0.15, 4.25, 2.45], M("#7a5434", { roughness: 0.6 })); cyl(door, 0.12, 0.3, [-0.45, 4.2, 4.3], "x", M("#c8a040", { metalness: 0.7 }), 8);
  box(scene, [6, 9, 0.2], [X + 3, 4.5, 6.5], M("#e8c890", { emissive: "#ffb060", emissiveIntensity: 0.25 * p.door }));
  box(scene, [0.2, 9, 5], [X + 6, 4.5, 6.5], M("#e8c890", { emissive: "#ffb060", emissiveIntensity: 0.35 * p.door }));
  if (p.door > 0.05) { const hl = new THREE.PointLight("#ffb070", 14 * p.door, 22, 1.8); hl.position.set(X + 2.5, 6, 6.5); scene.add(hl); }
  // outside the window: night sky, moon, the city's lit windows
  const sky = plane(scene, 120, 60, P ? [-X - 40, 20, 0] : [0, 20, -Z - 40], new THREE.MeshBasicMaterial({ map: tex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, p.night ? "#060b1e" : "#8ab8e8"); gr.addColorStop(1, p.night ? "#1c2a52" : "#dceaf6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (p.night) { const q = rng(4); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(255,255,255,${0.3 + q() * 0.6})`; g.fillRect(q() * w, q() * h * 0.6, 1.5, 1.5); } g.fillStyle = "#f4f0dc"; g.beginPath(); g.arc(w * 0.62, h * 0.3, 34, 0, 7); g.fill(); g.fillStyle = "rgba(244,240,220,0.12)"; g.beginPath(); g.arc(w * 0.62, h * 0.3, 70, 0, 7); g.fill(); }
    const q = rng(9); for (let x = 0; x < w;) { const bw = 40 + q() * 80, bh = 60 + q() * 200; g.fillStyle = p.night ? "#0c1226" : "#8a98a8"; g.fillRect(x, h - bh, bw, bh); for (let yy = h - bh + 10; yy < h - 8; yy += 16) for (let xx = x + 6; xx < x + bw - 8; xx += 14) if (q() < (p.night ? 0.22 : 0)) { g.fillStyle = "#f4c870"; g.fillRect(xx, yy, 6, 8); } x += bw + 4; }
  }) }), 0, P ? Math.PI / 2 : 0);
  void sky;
  const moon = new THREE.SpotLight(p.night ? "#9ab8ff" : "#fff4e0", p.night ? 140 : 160, 60, 0.6, 0.6, 1.2);
  const fill = new THREE.PointLight(p.night ? "#5a6ab8" : "#fff4e0", p.night ? 14 : 30, 40, 1.4); fill.position.set(0, H - 1.5, 4); scene.add(fill); moon.position.set(P ? -X - 6 : 6, 13, P ? 0 : -Z - 6); moon.target.position.set(P ? 0 : 2, 0, P ? 0 : -2); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); scene.add(moon, moon.target);
  // furniture
  const sheet = (c1: string, c2: string) => new THREE.MeshStandardMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let k = 0; k < 8; k++) g.fillRect(0, k * 32, w, 12); grime(g, w, h, 3, 0.3, false); }), roughness: 0.95 });
  if (!P) {
    const bed = new THREE.Group(); bed.position.set(-10.5, 0, -6.2); scene.add(bed);
    box(bed, [6, 1.6, 11], [0, 0.8, 0], new THREE.MeshStandardMaterial({ map: wood(3, "#7a5030"), roughness: 0.7 }));
    box(bed, [5.6, 1, 10.6], [0, 2.1, 0], M("#f2f0ea", { roughness: 0.95 }));
    box(bed, [5.8, 0.4, 7], [0, 2.7, 1.8], sheet("#3a5a9a", "#2a4a8a"));
    box(bed, [3.6, 0.7, 1.8], [0, 2.95, -4.2], M("#f4f4f0", { roughness: 0.9 }));
    box(bed, [6.2, 4.6, 0.5], [0, 2.3, -5.6], new THREE.MeshStandardMaterial({ map: wood(4, "#6a4428"), roughness: 0.7 }));
    // the study desk under the window
    const dk = new THREE.Group(); dk.position.set(6, 0, -10.2); scene.add(dk);
    box(dk, [8, 0.3, 3.2], [0, 3.6, 0], new THREE.MeshStandardMaterial({ map: wood(5, "#9a6a3a"), roughness: 0.6 }));
    for (const sx of [-3.8, 3.8]) box(dk, [0.3, 3.6, 3], [sx, 1.8, 0], M("#7a5030"));
    box(dk, [2.6, 2.8, 2.8], [2.4, 1.6, 0], M("#7a5030"));
    for (let k = 0; k < 6; k++) box(dk, [0.35, 1.6 + r() * 0.5, 1.2], [-3.4 + k * 0.38, 4.6, -1.0], M(["#c83a3a", "#2a6ac8", "#e8c03a", "#3aa86a", "#6a3ac8", "#e8884a"][k]));
    box(dk, [2.2, 0.2, 1.6], [-0.5, 3.85, 0.5], M("#f4f0e0")); box(dk, [1.8, 0.12, 1.3], [-0.5, 4.0, 0.55], M("#2a5ac8"));
    // the family photo in a frame, standing on the desk, facing the chair
    const ph = new THREE.Group(); ph.position.set(1.4, 3.75, -0.6); ph.rotation.set(-0.15, -0.25, 0); dk.add(ph);
    box(ph, [1.9, 1.55, 0.14], [0, 0.78, 0], M("#c8a040", { metalness: 0.5, roughness: 0.4 }));
    plane(ph, 1.62, 1.27, [0, 0.78, 0.08], new THREE.MeshStandardMaterial({ map: familyPhoto(), roughness: 0.5 }), 0);
    // the desk lamp
    const lp = new THREE.Group(); lp.position.set(3.0, 3.75, -0.6); dk.add(lp);
    cyl(lp, 0.45, 0.15, [0, 0.08, 0], "y", M("#2a2a2a"), 14); const arm = cyl(lp, 0.07, 1.8, [0, 0.95, 0], "y", M("#2a2a2a"), 6); void arm;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.7, 16, 1, true), M("#2a6ac8", { side: THREE.DoubleSide })); shade.position.set(-0.3, 1.9, 0.2); shade.rotation.z = 0.6; lp.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshStandardMaterial({ color: "#fff4d0", emissive: "#ffd890", emissiveIntensity: 2 * p.lamp })); bulb.position.set(-0.45, 1.75, 0.25); lp.add(bulb);
    if (p.lamp > 0) { const l = new THREE.PointLight("#ffc880", 40 * p.lamp, 22, 1.5); l.position.set(6 + 2.4, 5.2, -10.2 + 0.2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); scene.add(l); halo(scene, [6 + 2.55, 5.35, -10.2 - 0.35], 1.6, "#ffc880", 0.5 * p.lamp); }
    // the chair
    const ch = new THREE.Group(); ch.position.set(4.6, 0, -6.6); ch.rotation.y = 0.2; scene.add(ch);
    box(ch, [2.6, 0.25, 2.6], [0, 2.0, 0], M("#5a3a22")); box(ch, [2.6, 2.6, 0.25], [0, 3.3, 1.2], M("#5a3a22")); for (const sx of [-1.15, 1.15]) for (const sz of [-1.15, 1.15]) box(ch, [0.22, 2.0, 0.22], [sx, 1.0, sz], M("#4a2a18"));
    // wardrobe, posters, a schoolbag on a hook, a football, a rug
    box(scene, [3, 9, 7], [X - 1.7, 4.5, -7], new THREE.MeshStandardMaterial({ map: wood(6, "#6a4428"), roughness: 0.7 }));
    box(scene, [0.1, 8.4, 0.1], [X - 3.25, 4.5, -7], M("#2a1a10"));
    const pst = (t: string, c: string, k: "map" | "chart" | "solar" | "words", pos: [number, number, number], ry: number) => plane(scene, 3.6, 2.7, pos, new THREE.MeshStandardMaterial({ map: poster(t, c, k.length, k), roughness: 0.85 }), 0, ry);
    pst("SPACE", "#1e2a6a", "solar", [-X + 0.25, 7.6, -4], Math.PI / 2); pst("NEVER GIVE UP", "#c83a3a", "words", [-X + 0.25, 7.6, 2], Math.PI / 2);
    pst("ROBOTS", "#2a7a4a", "chart", [-2, 7.4, -Z + 0.25], 0);
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), M("#f4f4f4", { flatShading: true })); ball.position.set(-4, 0.8, 6); scene.add(ball);
    const bag = box(scene, [1.8, 2.2, 0.9], [X - 0.7, 4.6, 1.5], M("#c0392b", { roughness: 0.8 })); bag.rotation.y = Math.PI / 2;
  } else {
    const bed = new THREE.Group(); bed.position.set(2, 0, -6.4); scene.add(bed);
    box(bed, [11, 1.6, 10.5], [0, 0.8, 0], new THREE.MeshStandardMaterial({ map: wood(7, "#6a4428"), roughness: 0.7 }));
    box(bed, [10.6, 1, 10.1], [0, 2.1, 0], M("#f2f0ea", { roughness: 0.95 }));
    const quilt = box(bed, [10.9, 1.5, 7.2], [0, 3.3, 1.9], sheet("#a83a5a", "#8a2a4a")); quilt.scale.set(1, 1, 1);
    for (const sx of [-2.6, 2.6]) { const bump = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 4.6, 6, 12), sheet("#a83a5a", "#8a2a4a")); bump.rotation.x = Math.PI / 2; bump.position.set(sx, 3.85, 1.6); bump.scale.set(1.2, 1, 0.55); bed.add(bump); }
    for (const sx of [-2.6, 2.6]) box(bed, [3.6, 0.7, 1.8], [sx, 2.95, -4.0], M("#f4f4f0", { roughness: 0.9 }));
    box(bed, [11.4, 5.4, 0.6], [0, 2.7, -5.4], new THREE.MeshStandardMaterial({ map: wood(8, "#5a3420"), roughness: 0.7 }));
    for (const sx of [-7.5, 7.5]) { box(scene, [3, 3, 3], [2 + sx, 1.5, -10], M("#6a4428")); }
    const nl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), new THREE.MeshStandardMaterial({ color: "#ffe8c0", emissive: "#ffb060", emissiveIntensity: 1.2 })); nl.position.set(9.5, 3.5, -10); scene.add(nl);
    const nll = new THREE.PointLight("#ffb070", 8, 12, 1.8); nll.position.set(9.5, 4.2, -9.4); scene.add(nll);
    const wp = new THREE.Group(); wp.position.set(2, 8, -Z + 0.3); scene.add(wp);
    box(wp, [4.4, 3.4, 0.15], [0, 0, 0], M("#c8a040", { metalness: 0.5, roughness: 0.4 })); plane(wp, 4, 3, [0, 0, 0.09], new THREE.MeshStandardMaterial({ map: familyPhoto(2), roughness: 0.5 }), 0);
    box(scene, [3.2, 7, 6], [X - 1.8, 3.5, -6], new THREE.MeshStandardMaterial({ map: wood(9, "#5a3420"), roughness: 0.7 }));
  }
  wallClock(scene, [P ? 9 : -2, 9.2, Z - 0.3], 180, 2, 10, 0.9);
  const rug = plane(scene, 8, 5, [P ? 2 : -2, 0.02, P ? 4 : 2], new THREE.MeshStandardMaterial({ map: tex(256, 160, (g, w, h) => { g.fillStyle = "#8a3a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8c070"; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#e8c070"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 30, 0, 0, 7); g.fill(); }), roughness: 1 })); void rug;
  const blades = ceilingFan(scene, [0, H, 0], 1.0);
  return [{ object: new THREE.Group(), update: (f) => { blades.rotation.y = f * 0.32; } }];
};

// ---------------------------------------------------------------- the canteen
// x -24..24, z -16..16, H 12. The serving counter along the back wall (z = -16), 6 tables in 2 rows (z -2 and 9) at
// x -14, 0, 14; each table has 4 plastic chairs (x +-2.2, z +-2.5 from its centre). TABLES lists the centres.
export const CANTEEN_TABLES: [number, number][] = [[-14, -2], [0, -2], [14, -2], [-14, 9], [0, 9], [14, 9]];
export const canteenChair = (t: number, k: number): [number, number, number] => { const [x, z] = CANTEEN_TABLES[t]; return [x + (k % 2 ? 2.2 : -2.2), z + (k < 2 ? -2.6 : 2.6), k < 2 ? 0 : 180]; };
export type CanteenParams = { seed: number; skip: string[] };
export const CANTEEN_DEFAULTS: CanteenParams = { seed: 6, skip: [] };
const plasticChair = (parent: THREE.Object3D, x: number, z: number, yaw: number, color: string) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw * d2r; parent.add(g);
  const m = M(color, { roughness: 0.45 });
  box(g, [2.2, 0.22, 2.1], [0, 2.0, 0], m); box(g, [2.2, 2.2, 0.2], [0, 3.2, -1.05], m, { rot: [-0.1, 0, 0] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(g, 0.1, 2.05, [sx * 0.95, 1.0, sz * 0.9], "y", m, 6); l.rotation.set(sz * 0.08, 0, -sx * 0.08); }
  return g;
};
export const buildCanteen = (scene: THREE.Scene, p: CanteenParams): Vfx[] => {
  const X = 24, Z = 16, H = 12, r = rng(p.seed);
  const wallM = new THREE.MeshStandardMaterial({ map: paint(p.seed, "#f2e4c4", 0.5), roughness: 0.9 }), tileM = new THREE.MeshStandardMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = "#e8eef0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b8c4c8"; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(w, k * 64); g.stroke(); } }, [1, 1]), roughness: 0.4 });
  const fl = tex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#a8483a" : "#e8dcc8"; g.fillRect(x * 64, y * 64, 64, 64); } grime(g, w, h, 4, 0.8, false); }); fl.repeat.set(12, 8);
  box(scene, [2 * X, 0.4, 2 * Z], [0, -0.2, 0], new THREE.MeshStandardMaterial({ map: fl, roughness: 0.5 }), { cast: false });
  box(scene, [2 * X + 1, 0.4, 2 * Z + 1], [0, H + 0.2, 0], M("#efece4"));
  const W = (s: [number, number, number], q: [number, number, number], m: THREE.Material = wallM) => box(scene, s, q, m, { uv: 8 });
  // back wall: tiles to y 6, the serving hatch into the kitchen (x -12..12, y 4..9)
  W([2 * X, H, 0.4], [0, H / 2, Z]); W([12, H, 0.4], [-18, H / 2, -Z]); W([12, H, 0.4], [18, H / 2, -Z]); W([24, 3, 0.4], [0, 10.5, -Z]);
  box(scene, [24, 4, 0.4], [0, 2, -Z], tileM, { uv: 4 });
  box(scene, [24, 6, 0.2], [0, 6.5, -Z - 6], M("#6a5a4a")); // the kitchen behind
  for (const [x, c] of [[-8, "#c8c8c8"], [-2, "#a8a8a8"], [5, "#c8c8c8"]] as const) { cyl(scene, 1.4, 2.2, [x, 5.2, -Z - 4], "y", M(c, { metalness: 0.6, roughness: 0.35 }), 16); }
  const fire = new THREE.PointLight("#ff8a3a", 10, 14, 2); fire.position.set(-2, 5, -Z - 3); scene.add(fire);
  // the counter with steel food trays, a cash box, a menu board above
  box(scene, [26, 4, 3.4], [0, 2, -Z + 2], M("#c8a070", { roughness: 0.6 })); box(scene, [26.4, 0.3, 3.8], [0, 4.15, -Z + 2], STEEL());
  const foods = ["#f4f0e0", "#e8b030", "#c86a2a", "#7a9a3a", "#d8a060", "#f0e8d0"];
  for (let k = 0; k < 6; k++) { const x = -10 + k * 4; box(scene, [3.2, 0.7, 2.4], [x, 4.6, -Z + 2], STEEL()); box(scene, [3.0, 0.1, 2.2], [x, 4.92, -Z + 2], M(foods[k], { roughness: 0.6 })); }
  for (let k = 0; k < 8; k++) box(scene, [2.4, 0.12, 1.8], [11.5, 4.4 + k * 0.13, -Z + 2.2], STEEL()); // a stack of trays
  sign(scene, ["CANTEEN", "RICE 20   DAL 15   ROTI 5", "SAMOSA 10   TEA 10   JUICE 20"], [0, 10.8, -Z + 0.3], 16, 2.2, { bg: "#1f3a2e", fg: "#f4f0e0", font: 1.4, border: "#c8a040" });
  // windows in the left wall, posters, a water cooler, a sink, a dustbin
  for (const z of [-8, 2, 12]) { W([0.4, 4, 6], [-X, 2, z]); W([0.4, 3, 6], [-X, H - 1.5, z]); windowFrame(scene, z - 3, z + 3, 4, 9, -X, "z", "#2a6a5a"); }
  W([0.4, H, 2], [-X, H / 2, -14]); W([0.4, H, 4], [-X, H / 2, -3]); W([0.4, H, 4], [-X, H / 2, 7]); W([0.4, H, 1], [-X, H / 2, 15.5]);
  for (let k = 0; k < 5; k++) tree(scene, -X - 12 - r() * 8, -14 + k * 8, 16 + r() * 4, p.seed + k, -1);
  W([0.4, H, 2 * Z], [X, H / 2, 0]);
  for (const [t, c, k, z] of [["EAT HEALTHY", "#2a8a4a", "chart", -6], ["KEEP IT CLEAN", "#2a6ac8", "words", 6]] as const) plane(scene, 4.4, 3.3, [X - 0.25, 7.5, z], new THREE.MeshStandardMaterial({ map: poster(t, c, 3, k), roughness: 0.85 }), 0, -Math.PI / 2);
  box(scene, [2.4, 5.2, 2.4], [X - 1.6, 2.6, 13.5], M("#e8e8e4", { roughness: 0.4 })); box(scene, [1.6, 1.4, 0.2], [X - 1.6, 4, 12.25], M("#2a6ac8"));
  cyl(scene, 0.9, 2.2, [X - 1.5, 1.1, -12], "y", M("#2a6a3a", { roughness: 0.6 }), 14);
  // tables and chairs
  const chairCols = ["#2a6ac8", "#c83a3a", "#2a8a5a", "#e8a02a"];
  CANTEEN_TABLES.forEach(([x, z], t) => {
    const tg = new THREE.Group(); tg.position.set(x, 0, z); scene.add(tg);
    box(tg, [7.6, 0.25, 3.4], [0, 3.4, 0], M("#e8e4da", { roughness: 0.4 })); box(tg, [7.6, 0.15, 3.4], [0, 3.22, 0], M("#8a8a8a"));
    for (const sx of [-3.4, 3.4]) { box(tg, [0.25, 3.3, 0.25], [sx, 1.65, 0], STEEL()); box(tg, [0.25, 0.2, 2.6], [sx, 0.1, 0], STEEL()); }
    for (let k = 0; k < 4; k++) if (!p.skip.includes(`${t},${k}`)) { const [cx, cz, yaw] = canteenChair(t, k); plasticChair(scene, cx, cz, yaw, chairCols[(t + k) % 4]); }
    if (r() < 0.7) { box(tg, [1.4, 0.06, 1.0], [(r() - 0.5) * 4, 3.56, (r() - 0.5) * 1.6], STEEL()); }
    cyl(tg, 0.3, 0.7, [-2.8, 3.88, 0.9], "y", M("#2a8ac8", { roughness: 0.2, transparent: true, opacity: 0.7 }), 10);
  });
  const fans: THREE.Object3D[] = [];
  for (const x of [-12, 12]) for (const z of [-4, 8]) fans.push(ceilingFan(scene, [x, H, z], 1.4));
  for (const x of [-16, 0, 16]) for (const z of [-8, 4, 12]) tubeLight(scene, [x, H - 0.3, z], 4.4, 90, 0.9);
  for (const [x, z] of [[-12, 0], [12, 0], [0, 10]]) { const l = new THREE.PointLight("#f4f6ff", 30, 32, 1.8); l.position.set(x, H - 1.5, z); scene.add(l); }
  return [{ object: new THREE.Group(), update: (f) => { for (const b of fans) b.rotation.y = f * 0.5; } }];
};
export const plasticChairObject = (color = "#2a6ac8") => { const g = new THREE.Group(); plasticChair(g, 0, 0, 0, color); return g; };

// ---------------------------------------------------------------- the washroom
// x -12..12, z -10..10, H 10. Sinks and mirrors along the left wall (x = -12) at z -6, -1, 4; three stalls along the
// right wall (x 6..12); the door at the front (z = 10, x -3..1); a frosted window high in the back wall. A tube light flickers.
export type WashroomParams = { seed: number; flicker: number };
export const WASHROOM_DEFAULTS: WashroomParams = { seed: 7, flicker: 1 };
let MIRROR_T: THREE.Texture | null = null;
/** a mirror's look without a real reflection: the tiled room in soft blue-grey, a bright streak across the glass */
const MIRROR = () => MIRROR_T ??= tex(256, 272, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#c4d2d8"); gr.addColorStop(1, "#8a9ca4"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * 32, h * 0.45); g.lineTo(k * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, h * 0.45 + k * 20); g.lineTo(w, h * 0.45 + k * 20); g.stroke(); }
  g.fillStyle = "rgba(42,106,154,0.5)"; g.fillRect(0, h * 0.62, w, 10);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(w * 0.15, 0); g.lineTo(w * 0.35, 0); g.lineTo(w * 0.05, h); g.lineTo(0, h); g.lineTo(0, h * 0.7); g.fill();
  g.fillStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.moveTo(w * 0.45, 0); g.lineTo(w * 0.52, 0); g.lineTo(w * 0.3, h); g.lineTo(w * 0.23, h); g.fill();
});
export const buildWashroom = (scene: THREE.Scene, p: WashroomParams): Vfx[] => {
  const X = 12, Z = 10, H = 10;
  const tiles = (base: string, line: string, band?: string) => tex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 3; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 32); g.lineTo(w, k * 32); g.stroke(); } if (band) { g.fillStyle = band; g.fillRect(0, 96, w, 32); } grime(g, w, h, 11, 1.2); });
  const wallT = tiles("#e8eef0", "#a8b4b8"); const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.35 });
  const fl = tiles("#9aa4a8", "#6a7478"); fl.repeat.set(6, 5);
  box(scene, [2 * X, 0.4, 2 * Z], [0, -0.2, 0], new THREE.MeshStandardMaterial({ map: fl, roughness: 0.3, metalness: 0.1 }), { cast: false });
  box(scene, [2 * X + 1, 0.4, 2 * Z + 1], [0, H + 0.2, 0], M("#d8dcd8"));
  const W = (s: [number, number, number], q: [number, number, number]) => box(scene, s, q, wallM, { uv: 6 });
  W([2 * X, H, 0.4], [0, H / 2, -Z]); W([0.4, H, 2 * Z], [-X, H / 2, 0]); W([0.4, H, 2 * Z], [X, H / 2, 0]);
  W([9, H, 0.4], [-7.5, H / 2, Z]); W([11, H, 0.4], [6.5, H / 2, Z]); W([4, H - 8.4, 0.4], [-1, 8.4 + (H - 8.4) / 2, Z]);
  for (const z of [-Z + 0.25, Z - 0.25]) box(scene, [2 * X, 0.6, 0.1], [0, 4.2, z], M("#2a6a9a"), { cast: false });
  box(scene, [0.1, 0.6, 2 * Z], [-X + 0.25, 4.2, 0], M("#2a6a9a"), { cast: false });
  // the frosted window
  box(scene, [5, 1.8, 0.2], [-2, 8.4, -Z + 0.1], new THREE.MeshStandardMaterial({ color: "#d8e8f0", emissive: "#b8d0e0", emissiveIntensity: 0.6, roughness: 0.3 }));
  // sinks and mirrors
  for (const z of [-6, -1, 4]) {
    box(scene, [2.4, 0.6, 3], [-X + 1.4, 3.4, z], M("#f4f4f2", { roughness: 0.25 })); box(scene, [1.6, 0.1, 2.2], [-X + 1.5, 3.72, z], M("#c8d0d4", { roughness: 0.2 }));
    box(scene, [0.5, 3.1, 0.5], [-X + 1.4, 1.55, z], M("#f4f4f2", { roughness: 0.25 }));
    cyl(scene, 0.09, 0.9, [-X + 0.6, 4.2, z], "y", STEEL(), 8); box(scene, [0.7, 0.12, 0.12], [-X + 0.9, 4.6, z], STEEL());
    const mir = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.4), new THREE.MeshStandardMaterial({ map: MIRROR(), roughness: 0.1, metalness: 0, emissive: "#ffffff", emissiveMap: MIRROR(), emissiveIntensity: 0.25 }));
    mir.position.set(-X + 0.26, 6.6, z); mir.rotation.y = Math.PI / 2; scene.add(mir);
    box(scene, [0.1, 3.6, 3.4], [-X + 0.22, 6.6, z], M("#5a6a74"), { cast: false });
  }
  // the stalls
  const stallM = M("#3a7a9a", { roughness: 0.5 }), doorM = M("#4a8aaa", { roughness: 0.5 });
  for (const z of [-10, -3.4, 3.2, 9.8]) box(scene, [6, 8, 0.25], [X - 3, 4.2, z], stallM);
  box(scene, [6, 0.3, 20], [X - 3, 8.3, 0], stallM);
  const graffiti = ["LOL", "8-B RULES", ":(", "YO YO WAS HERE"];
  [-6.7, -0.1, 6.5].forEach((z, k) => {
    const d = new THREE.Group(); d.position.set(X - 6, 0.4, z - 3.1); d.rotation.y = k === 1 ? -1.1 : 0; scene.add(d);
    box(d, [0.2, 7.2, 6.2], [0, 3.8, 3.1], doorM);
    plane(d, 3, 1.4, [-0.12, 5, 3.1], new THREE.MeshStandardMaterial({ map: tex(256, 128, (g, w, h) => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, w, h); g.fillStyle = ["#111", "#c81e1e", "#111", "#1e2ac8"][k]; g.font = "italic 900 44px 'Comic Sans MS', Arial"; g.textAlign = "center"; g.fillText(graffiti[k], w / 2, h / 2 + 14); }), transparent: true, roughness: 0.6 }), 0, -Math.PI / 2);
  });
  // a mop and bucket, a puddle, a "KEEP CLEAN" sign
  cyl(scene, 0.7, 1.4, [3.5, 0.7, -8.4], "y", M("#e8c030"), 14); const mop = cyl(scene, 0.07, 6, [4.1, 3, -8.8], "y", M("#c8a060"), 6); mop.rotation.z = -0.25;
  const pud = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), new THREE.MeshStandardMaterial({ color: "#a8b8c0", metalness: 0.6, roughness: 0.05, transparent: true, opacity: 0.55 })); pud.rotation.x = -Math.PI / 2; pud.position.set(-6, 0.03, -3); pud.scale.set(1.4, 0.8, 1); scene.add(pud);
  sign(scene, ["KEEP CLEAN"], [-2, 7.2, -Z + 0.3], 4.2, 0.9, { bg: "#f4f4f0", fg: "#2a6a9a" });
  // the flickering tube lights
  const tA = tubeLight(scene, [-3, H - 0.3, -2], 4.4, 0, 1.0), tB = tubeLight(scene, [-3, H - 0.3, 5], 4.4, 0, 1.0);
  const lA = new THREE.PointLight("#e8f4ff", 26, 26, 1.8); lA.position.set(-3, H - 1.4, -2); scene.add(lA);
  const lB = new THREE.PointLight("#e8f4ff", 18, 26, 1.8); lB.position.set(-3, H - 1.4, 5); scene.add(lB);
  const tubeMat = (tA.children[1] as THREE.Mesh).material as THREE.MeshStandardMaterial; void tB;
  return [{ object: new THREE.Group(), update: (f) => {
    const k = Math.floor(f / 2), h = (Math.sin(k * 12.9898) * 43758.5453) % 1, off = p.flicker > 0 && Math.abs(h) < 0.12 * p.flicker;
    lA.intensity = off ? 3 : 26; tubeMat.emissiveIntensity = off ? 0.05 : 1.0;
  } }];
};

// ---------------------------------------------------------------- the rooftop where Rocky trains
// Slab x -30..30, z -30..30 at y 0, a parapet round it. The stair room in the back-left corner (its front wall at z = -14
// carries the calendar), a water tank, a punching bag on a frame at (8, -6), a pull-up bar at (-14, 8), dumbbells and a
// tyre near (14, 10). A city skyline all round. time: "dawn" | "day" | "night".
export type RooftopParams = { seed: number; time: "dawn" | "day" | "night"; bagSwing: number };
export const ROOFTOP_DEFAULTS: RooftopParams = { seed: 9, time: "dawn", bagSwing: 0 };
export const ROOF = { bag: [8, -6] as [number, number], bar: [-14, 8] as [number, number], weights: [14, 10] as [number, number], calendar: [-20, 7, -13.7] as [number, number, number] };
export const buildRooftop = (scene: THREE.Scene, p: RooftopParams): Vfx[] => {
  const r = rng(p.seed), S = 30, night = p.time === "night";
  const slab = tex(512, 512, (g, w, h) => { g.fillStyle = "#a8a49c"; g.fillRect(0, 0, w, h); const q = rng(3); for (let k = 0; k < 6000; k++) { g.fillStyle = q() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; g.fillRect(q() * w, q() * h, 2, 2); } g.strokeStyle = "rgba(60,55,50,0.4)"; g.lineWidth = 2; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } grime(g, w, h, 5, 1.4); }); slab.repeat.set(4, 4);
  box(scene, [2 * S, 1, 2 * S], [0, -0.5, 0], new THREE.MeshStandardMaterial({ map: slab, roughness: 0.95 }), { cast: false });
  const par = new THREE.MeshStandardMaterial({ map: paint(p.seed, "#d8ccb8", 1.6), roughness: 0.9 });
  for (const [s, q] of [[[2 * S, 3, 1], [0, 1.5, -S]], [[2 * S, 3, 1], [0, 1.5, S]], [[1, 3, 2 * S], [-S, 1.5, 0]], [[1, 3, 2 * S], [S, 1.5, 0]]] as [[number, number, number], [number, number, number]][]) box(scene, s, q, par, { uv: 8 });
  // the building below (seen past the parapet) and the street far down
  box(scene, [2 * S, 60, 2 * S], [0, -31, 0], new THREE.MeshStandardMaterial({ map: facade(4, "#c8b89a", "#8a7a6a", 6, 8), roughness: 0.9 }));
  // the stair room with a door; the calendar hangs on its front wall
  const sr = new THREE.MeshStandardMaterial({ map: paint(p.seed + 2, "#e0d4bc", 1.4), roughness: 0.9 });
  box(scene, [16, 10, 14], [-20, 5, -21], sr, { uv: 8 }); box(scene, [17, 0.6, 15], [-20, 10.3, -21], M("#8a7a6a"));
  box(scene, [4, 7.6, 0.3], [-14, 3.8, -13.9], M("#5a6a7a", { metalness: 0.4, roughness: 0.5 }));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffd890", emissiveIntensity: night ? 3 : 0.2 })); bulb.position.set(-14, 8.4, -13.6); scene.add(bulb);
  if (night) { const l = new THREE.PointLight("#ffc880", 40, 30, 1.6); l.position.set(-14, 8.2, -12.6); l.castShadow = true; scene.add(l); }
  // the water tank on its stand
  for (const sx of [-1.8, 1.8]) for (const sz of [-1.8, 1.8]) box(scene, [0.4, 4, 0.4], [16 + sx, 2, -20 + sz], M("#4a4a4a"));
  cyl(scene, 3.2, 5, [16, 6.5, -20], "y", M("#2a2a2a", { roughness: 0.6 }), 24); cyl(scene, 1, 0.4, [16, 9.2, -20], "y", M("#2a2a2a"), 12);
  // the punching bag hanging from an iron frame
  const frameM = M("#3a3c40", { metalness: 0.5, roughness: 0.5 }), [bx, bz] = ROOF.bag;
  for (const sx of [-3, 3]) box(scene, [0.4, 11, 0.4], [bx + sx, 5.5, bz], frameM); box(scene, [6.6, 0.4, 0.4], [bx, 11, bz], frameM);
  for (const sx of [-3, 3]) box(scene, [0.3, 0.3, 4], [bx + sx, 0.15, bz], frameM);
  const bag = new THREE.Group(); bag.position.set(bx, 10.8, bz); scene.add(bag);
  cyl(bag, 0.03, 2.2, [0, -1.1, 0], "y", M("#888", { metalness: 0.6 }), 4);
  const bm = M("#8a1e1e", { roughness: 0.55 }); cyl(bag, 1.1, 5, [0, -4.7, 0], "y", bm, 18);
  cyl(bag, 1.12, 0.3, [0, -2.4, 0], "y", M("#1a1a1a"), 18); cyl(bag, 1.12, 0.3, [0, -7.0, 0], "y", M("#1a1a1a"), 18);
  const bt = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bm); bt.position.y = -7.2; bag.add(bt);
  // the pull-up bar, a tyre, dumbbells and a mat, a skipping rope on the floor
  const [px, pz] = ROOF.bar;
  for (const sx of [-3, 3]) cyl(scene, 0.2, 10, [px + sx, 5, pz], "y", frameM, 8); cyl(scene, 0.13, 6.4, [px, 9.6, pz], "x", STEEL(), 8);
  const [wx, wz] = ROOF.weights;
  box(scene, [6, 0.12, 4], [wx, 0.06, wz], M("#2a4a7a", { roughness: 0.9 }), { cast: false });
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.7, 10, 22), M("#1a1a1a", { roughness: 0.9 })); tyre.rotation.x = Math.PI / 2; tyre.position.set(wx + 6, 0.7, wz + 1); scene.add(tyre);
  for (let k = 0; k < 3; k++) { const dz = wz - 1 + k * 1.1; cyl(scene, 0.1, 1.8, [wx - 1.5, 0.45, dz], "x", STEEL(), 8); for (const sx of [-0.8, 0.8]) cyl(scene, 0.45, 0.3, [wx - 1.5 + sx, 0.45, dz], "x", M("#222"), 12); }
  const rope = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.05, 4, 30), M("#e8c030")); rope.rotation.x = Math.PI / 2; rope.position.set(wx + 1.5, 0.08, wz + 1); rope.scale.set(1, 0.6, 1); scene.add(rope);
  // a clothesline, a dish antenna, potted plants by the parapet
  for (const x of [-26, -12]) cyl(scene, 0.12, 7, [x, 3.5, 24], "y", frameM, 6); cyl(scene, 0.03, 14, [-19, 6.8, 24], "x", M("#ddd"), 4);
  for (let k = 0; k < 5; k++) { const c = box(scene, [1.8, 2.4, 0.05], [-24.6 + k * 2.6, 5.5, 24], M(["#e84a4a", "#4a8ae8", "#f4f4f0", "#e8c03a", "#3aa86a"][k], { side: THREE.DoubleSide })); c.rotation.z = (r() - 0.5) * 0.1; }
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, 0, 0.9), M("#e8e8e4", { side: THREE.DoubleSide })); dish.position.set(24, 4.5, -24); dish.rotation.set(-0.8, 0.6, 0); scene.add(dish);
  for (let k = 0; k < 6; k++) { cyl(scene, 0.7, 1.4, [-26 + k * 10, 3.7, S - 1.2], "y", M("#b0603a"), 10); const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), M("#3f8a3a")); pl.position.set(-26 + k * 10, 4.9, S - 1.2); scene.add(pl); }
  // the skyline: towers all round, windows lit at night
  for (let k = 0; k < 70; k++) {
    const a = (k / 70) * Math.PI * 2 + r() * 0.05, d = 90 + r() * 120, w = 12 + r() * 22, h = 20 + r() * 80;
    const tw = new THREE.MeshStandardMaterial({ map: facade(k, ["#a8a49c", "#8a98a8", "#c8b89a", "#9a8a7a", "#b8c0c8"][k % 5], "#6a6a6a", Math.max(3, Math.round(h / 10)), Math.max(2, Math.round(w / 6)), night ? "#1a2030" : "#4a5a6a", night ? 0.35 : 0), roughness: 0.9, emissive: night ? "#ffffff" : "#000000", emissiveIntensity: night ? 0.25 : 0 });
    if (night) tw.emissiveMap = tw.map;
    box(scene, [w, h, w], [Math.cos(a) * d, h / 2 - 40, Math.sin(a) * d], tw, { cast: false });
  }
  return [{ object: new THREE.Group(), update: (f) => { bag.rotation.x = Math.sin(f * 0.21) * 0.05 * p.bagSwing; bag.rotation.z = Math.sin(f * 0.17 + 1) * 0.03 * p.bagSwing; } }];
};

// "Aetheris", second half: a rain-soaked alley in the Under-Silt (wall runes, hanging lanterns, puddles that can turn to
// light-drinking black), the High Arbiter's gold-and-marble hall with a crystal screen that cracks and shatters, and
// the rusted edge of Sector Nine under the glowing rings of High Aetheris. Floors at y = 0, units are studs.
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { cobbles, emblem, glyphs, marbleTex, rustWall, skyline } from "./aetherisSets";
import { box, canvasTex, cyl, glowTex, grime, halo, keyed, M } from "./trainKit";

type Key = { f: number; v: number; ease?: string };
const val = (v: number | Key[], f: number, def: number) => (typeof v === "number" ? v : keyed(v, f, def));
/** a lantern dying: full brightness above 0.98, stuttering on the way down, dark at 0 */
const stutter = (v: number, f: number) => (v >= 0.98 || v <= 0.01 ? v : v * (0.55 + 0.45 * Math.abs(Math.sin(f * 1.7) * Math.sin(f * 0.61 + 1))));

/** a crack pattern (black lines on transparent), for broken runes and the shattering screen */
const crackTex = (seed: number, w = 512, h = 512, color = "#000", width = 3) => canvasTex(w, h, (g) => {
  g.clearRect(0, 0, w, h); const r = rng(seed);
  g.strokeStyle = color; g.lineCap = "round";
  for (let k = 0; k < 7; k++) {
    let x = w * (0.3 + r() * 0.4), y = h * (0.3 + r() * 0.4), a = r() * Math.PI * 2;
    g.lineWidth = width * (1 + r()); g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 14; j++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * w * 0.05; y += Math.sin(a) * h * 0.05; g.lineTo(x, y); if (r() < 0.2) { g.stroke(); g.lineWidth *= 0.7; g.beginPath(); g.moveTo(x, y); } }
    g.stroke();
  }
});

// ---------------------------------------------------------------- the Silt alley
// Along Z, walls at x = +-5, open at z = +26, a dead end at z = -36. Rune panels on both walls (y 2-4, every 8 studs
// from z = 18: centres at x = +-4.85, z = 18, 10, 2, -6, -14, -22); lanterns hang at y 7.6 over x = +-3.9 at z 16, 4, -8, -20.
// Puddles lie between z = -18 and 18. Pump station on the left wall at z = 9, the clinic door on the right at z = 1.
export type AlleyParams = { seed: number; lanterns: number | Key[]; runes: number | Key[]; runesBroken: number | Key[]; voidPuddles: number | Key[]; rain: number; ripples: number | Key[]; doors: boolean };
export const ALLEY_DEFAULTS: AlleyParams = { seed: 31, lanterns: 1, runes: 0.7, runesBroken: 0, voidPuddles: 0, rain: 1, ripples: 1, doors: true };
export const RUNE_Z = [18, 10, 2, -6, -14, -22];
export const LANTERNS: [number, number][] = [[-3.9, 16], [3.9, 4], [-3.9, -8], [3.9, -20]];
export const PUDDLES: [number, number, number, number][] = [[-1.4, 14, 1.6, 0.9], [1.8, 9.5, 1.2, 0.7], [-0.6, 5.2, 2.0, 1.1], [2.2, 0.8, 1.1, 0.8], [-2.0, -1.5, 1.5, 0.9], [0.6, -5.5, 2.2, 1.2], [-1.6, -10, 1.3, 0.8], [1.6, -13.5, 1.7, 1.0], [-0.4, -17, 1.4, 0.8]];
export const buildAlley = (scene: THREE.Scene, p: AlleyParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed);
  const ground = cobbles(p.seed); ground.repeat.set(2, 14);
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(12, 70), new THREE.MeshStandardMaterial({ map: ground, roughness: 0.4, metalness: 0.15, color: "#9aa4b8" }));
  gm.rotation.x = -Math.PI / 2; gm.position.z = -5; gm.receiveShadow = true; scene.add(gm);
  const black = M("#141214", { roughness: 0.7, metalness: 0.4 }), rust = M("#6a4028", { roughness: 0.7, metalness: 0.35 }), stone = M("#3a3638", { roughness: 0.9 });
  // walls: tall blocks both sides, a stone plinth course along the bottom
  for (const sx of [-1, 1]) {
    let z = 27;
    while (z > -37) {
      const len = Math.min(z + 37, 8 + r() * 8), hh = 16 + r() * 12, depth = 5;
      const wt = rustWall(p.seed + Math.round(z) * 5 + sx, 0.25); wt.repeat.set(Math.max(1, Math.round(len / 8)), 1);
      box(scene, [depth, hh, len - 0.3], [sx * (5 + depth / 2), hh / 2, z - len / 2], new THREE.MeshStandardMaterial({ map: wt, roughness: 0.6, metalness: 0.2, color: "#c8c8d8" }));
      z -= len;
    }
    box(scene, [0.5, 1.4, 64], [sx * 4.95, 0.7, -5], stone);
    cyl(scene, 0.35, 64, [sx * 4.6, 10.5, -5], "z", rust, 10);
  }
  // the dead end: a wall of pipes and a shuttered gate
  box(scene, [12, 22, 1.5], [0, 11, -36.5], M("#2a2224", { roughness: 0.8 }));
  for (let k = 0; k < 5; k++) cyl(scene, 0.3 + r() * 0.3, 22, [-4 + k * 2, 11, -35.4], "y", rust, 10);
  // rune panels: dark slate set into the walls, glyphs that glow cyan, a crack overlay that spreads when they break
  const runeTex = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); for (let c = 0; c < 3; c++) glyphs(g, w * (0.22 + c * 0.28), h * 0.1, w * 0.2, 6, p.seed + c * 7, "#ffffff"); });
  const runeM = new THREE.MeshStandardMaterial({ color: "#20262c", roughness: 0.5, emissive: new THREE.Color("#5fd0ff"), emissiveMap: runeTex, emissiveIntensity: 1 });
  const crackM = new THREE.MeshBasicMaterial({ map: crackTex(p.seed + 3, 256, 512, "#000", 5), transparent: true, opacity: 0, depthWrite: false });
  for (const sx of [-1, 1]) for (const z of RUNE_Z) {
    const zz = z + (sx > 0 ? 4 : 0);
    if (zz > 24) continue;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.2), runeM); pl.position.set(sx * 4.68, 3.2, zz); pl.rotation.y = -sx * Math.PI / 2; scene.add(pl);
    const ck = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.2), crackM); ck.position.set(sx * 4.66, 3.2, zz); ck.rotation.y = -sx * Math.PI / 2; scene.add(ck);
    box(scene, [0.2, 2.6, 2.8], [sx * 4.8, 3.2, zz], black, { cast: false });
  }
  const runeCol = new THREE.Color("#5fd0ff"), deadCol = new THREE.Color("#1a0a2a");
  // lanterns hanging from brackets, each with a real light
  const lamps = LANTERNS.map(([x, z]) => {
    const sx = Math.sign(x);
    box(scene, [1.4, 0.14, 0.14], [x + sx * 0.6, 8.9, z], black);
    cyl(scene, 0.03, 0.9, [x, 8.4, z], "y", black, 4);
    const cage = new THREE.Group(); cage.position.set(x, 7.5, z);
    for (const [bx, bz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) box(cage, [0.07, 1.0, 0.07], [bx, 0, bz], black);
    box(cage, [0.8, 0.14, 0.8], [0, 0.55, 0], black); box(cage, [0.7, 0.12, 0.7], [0, -0.52, 0], black);
    const gm2 = new THREE.MeshStandardMaterial({ color: "#ffd8a0", emissive: "#ff9a40", emissiveIntensity: 2.6 });
    cage.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.55), gm2)); scene.add(cage);
    const h = halo(scene, [x, 7.5, z], 3.6, "#ffa050", 0.9);
    const l = new THREE.PointLight("#ff9a48", 30, 20, 1.6); l.position.set(x - sx * 0.6, 7.2, z); scene.add(l);
    return { gm2, h, l };
  });
  // puddles: dark mirrors that catch the lanterns; when the void takes them they go flat black with a violet rim
  const ripTex = canvasTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.stroke(); });
  const puddleM = new THREE.MeshStandardMaterial({ color: "#1c2636", roughness: 0.06, metalness: 0.9, emissive: new THREE.Color("#2a3448"), emissiveIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -2 });
  const rimM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#8a3cff").multiplyScalar(1.5), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const ripples: { m: THREE.Mesh; ph: number; rr: number }[] = [];
  const ripM = new THREE.MeshBasicMaterial({ map: ripTex, color: "#c8d8f0", transparent: true, opacity: 0.5, depthWrite: false });
  for (const [x, z, rx, rz] of PUDDLES) {
    const shape = new THREE.Shape(), n = 20;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, k = 0.82 + r() * 0.3; const px = Math.cos(a) * rx * k, pz = Math.sin(a) * rz * k; if (i === 0) shape.moveTo(px, pz); else shape.lineTo(px, pz); }
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(geo, puddleM); m.position.set(x, 0.025, z); m.receiveShadow = true; scene.add(m);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.08, 32), rimM); rim.rotation.x = -Math.PI / 2; rim.scale.set(rx, rz, 1); rim.position.set(x, 0.03, z); scene.add(rim);
    for (let k = 0; k < 3; k++) {
      const rp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ripM.clone()); rp.rotation.x = -Math.PI / 2;
      rp.position.set(x + (r() - 0.5) * rx, 0.035, z + (r() - 0.5) * rz); scene.add(rp); ripples.push({ m: rp, ph: r() * 24, rr: Math.min(rx, rz) * 0.7 });
    }
  }
  const pudCol = new THREE.Color("#1c2636"), pudEm = new THREE.Color("#2a3448"), blackC = new THREE.Color("#000000");
  // the pump station (left, z 9) and the clinic door (right, z 1)
  if (p.doors) {
    const tank = M("#5a4a3a", { roughness: 0.6, metalness: 0.5 });
    cyl(scene, 1.1, 3.2, [-3.7, 1.6, 9], "y", tank, 16); cyl(scene, 0.12, 1.4, [-2.6, 2.2, 9], "x", black, 8);
    cyl(scene, 0.25, 0.5, [-1.9, 2.0, 9], "y", black, 8);
    const plate = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#1a0c0e"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ff3a4a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#ff5060"; g.font = "bold 54px Arial"; g.textAlign = "center"; g.fillText("RANK E+", w / 2, h * 0.62); });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshStandardMaterial({ map: plate, emissive: "#ffffff", emissiveMap: plate, emissiveIntensity: 1.2 }));
    pm.position.set(-4.62, 4.0, 9); pm.rotation.y = Math.PI / 2; scene.add(pm);
    // the clinic: a recessed door under a teal cross sign, a steel shutter pulled down
    box(scene, [0.4, 5.4, 3.6], [4.7, 2.7, 1], black);
    const shutter = canvasTex(256, 384, (g, w, h) => { g.fillStyle = "#5a6068"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = "#3e434a"; g.fillRect(0, y, w, 4); } grime(g, w, h, 5, 1.2); });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.6), new THREE.MeshStandardMaterial({ map: shutter, roughness: 0.5, metalness: 0.5 })); sh.position.set(4.48, 2.3, 1); sh.rotation.y = -Math.PI / 2; scene.add(sh);
    const sign = canvasTex(128, 128, (g, w) => { g.fillStyle = "#06201e"; g.fillRect(0, 0, w, w); g.fillStyle = "#40f0d0"; g.fillRect(w * 0.4, w * 0.15, w * 0.2, w * 0.7); g.fillRect(w * 0.15, w * 0.4, w * 0.7, w * 0.2); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ map: sign, emissive: "#ffffff", emissiveMap: sign, emissiveIntensity: 0.9 })); sg.position.set(4.45, 5.6, 1); sg.rotation.y = -Math.PI / 2; scene.add(sg);
  }
  // cold spill from the sky slit, so the walls read at night
  for (const z of [14, -4, -22]) { const l = new THREE.PointLight("#8aa0d8", 40, 34, 1.4); l.position.set(0, 15, z); scene.add(l); }
  // overhead: the dark underside of the districts, a sliver of sky
  const c = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: "#14161e", fog: true })); c.rotation.x = Math.PI / 2; c.position.y = 60; scene.add(c);
  // clutter: crates, a barrel, hanging cables
  const crate = M("#5a4430", { roughness: 0.9 });
  for (const [x, z, s] of [[3.6, 12, 1.6], [3.4, 13.8, 1.2], [-3.7, -3.5, 1.5], [3.7, -15, 1.8], [-3.6, -25, 1.4]] as const) box(scene, [s, s, s], [x, s / 2, z], crate, { rot: [0, r() * 0.6, 0] });
  cyl(scene, 0.7, 1.8, [-3.8, 0.9, -12.5], "y", rust, 14);
  for (let k = 0; k < 5; k++) { const zz = 20 - k * 12, y = 12 + r() * 3, pts = [] as THREE.Vector3[]; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector3(-5 + u * 10, y - Math.sin(u * Math.PI) * 1.6, zz)); } scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.05, 4), black)); }
  fx.push({ object: new THREE.Group(), update: (f) => {
    const lv = Math.max(0, Math.min(1, val(p.lanterns, f, 1)));
    for (const q of lamps) { const s = stutter(lv, f); q.gm2.emissiveIntensity = 2.6 * s; q.h.material.opacity = s; q.l.intensity = 30 * s; }
    const rv = Math.max(0, val(p.runes, f, 0.7)), br = Math.max(0, Math.min(1, val(p.runesBroken, f, 0)));
    runeM.emissive.copy(runeCol).lerp(deadCol, br); runeM.emissiveIntensity = rv * 1.6 * (1 - br * 0.7) * (br > 0 && br < 1 ? 0.6 + 0.4 * Math.abs(Math.sin(f * 2.3)) : 1);
    crackM.opacity = br;
    const vv = Math.max(0, Math.min(1, val(p.voidPuddles, f, 0)));
    puddleM.color.copy(pudCol).lerp(blackC, vv); puddleM.emissive.copy(pudEm).lerp(blackC, vv); puddleM.metalness = 0.9 * (1 - vv); puddleM.roughness = 0.06 + vv * 0.9;
    rimM.opacity = vv * (0.45 + 0.15 * Math.sin(f * 0.2));
    const rip = Math.max(0, val(p.ripples, f, 1));
    for (const q of ripples) { const u = ((f + q.ph) % 24) / 24; q.m.scale.setScalar(0.1 + u * q.rr * 2); (q.m.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - u) * p.rain * rip * (1 - vv); }
  } });
  return fx;
};

// ---------------------------------------------------------------- the High Arbiter's hall
// Marble floor 30 x 30, walls at x = +-13 and z = -13, open toward +Z. The crystal screen hangs at z = -11.6, centre
// (0, 5.6), 11 wide and 6.4 tall. Columns at x = +-9.5, z = -9, -1, 7. Windows on the side walls show the night rings.
export type HallParams = { seed: number; alarm: number | Key[]; crack: number | Key[]; shatter: number };
export const HALL_DEFAULTS: HallParams = { seed: 41, alarm: 0, crack: 0, shatter: -1 };
export const buildArbiterHall = (scene: THREE.Scene, p: HallParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed);
  const marble = new THREE.MeshStandardMaterial({ map: marbleTex(p.seed, "#f0ebe0"), roughness: 0.18, metalness: 0.05 });
  const marbleWall = new THREE.MeshStandardMaterial({ map: marbleTex(p.seed + 1, "#e8e2d4"), roughness: 0.4 });
  const gold = M("#d8b04a", { metalness: 0.75, roughness: 0.28, emissive: "#3a2808", emissiveIntensity: 0.3 });
  const floorT = marbleTex(p.seed); floorT.repeat.set(5, 5); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.15, metalness: 0.1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const inlay = canvasTex(512, 512, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = "#c8a040"; g.lineWidth = 7; for (const rr of [0.47, 0.42]) { g.beginPath(); g.arc(w / 2, w / 2, w * rr, 0, Math.PI * 2); g.stroke(); } emblem(g, w / 2, w / 2, w * 0.32, "rgba(200,160,64,0.85)"); });
  const inl = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({ map: inlay, transparent: true, roughness: 0.3, metalness: 0.5 })); inl.rotation.x = -Math.PI / 2; inl.position.set(0, 0.01, -2); scene.add(inl);
  // walls, a gold skirting and cornice, the ceiling
  box(scene, [26, 20, 0.6], [0, 10, -13], marbleWall); for (const sx of [-1, 1]) box(scene, [0.6, 20, 30], [sx * 13, 10, 0], marbleWall);
  box(scene, [26, 0.5, 0.7], [0, 0.25, -12.7], gold); for (const sx of [-1, 1]) box(scene, [0.7, 0.5, 30], [sx * 12.7, 0.25, 0], gold);
  box(scene, [26, 0.8, 1], [0, 15.6, -12.6], gold); for (const sx of [-1, 1]) box(scene, [1, 0.8, 30], [sx * 12.6, 15.6, 0], gold);
  box(scene, [27, 0.6, 31], [0, 20.3, 0], M("#2a2018", { roughness: 0.7 }));
  // columns
  for (const sx of [-1, 1]) for (const z of [-9, -1, 7]) {
    cyl(scene, 0.75, 15, [sx * 9.5, 7.5, z], "y", marble, 20);
    for (const y of [0.3, 14.8]) box(scene, [2, 0.6, 2], [sx * 9.5, y, z], gold);
    for (const y of [4, 10]) cyl(scene, 0.8, 0.25, [sx * 9.5, y, z], "y", gold, 20);
  }
  // tall windows: night sky with the gold rings of the city
  const winT = canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#060818"); gr.addColorStop(1, "#1a2244"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r2 = rng(p.seed + 9); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.3 + r2() * 0.7})`; g.fillRect(r2() * w, r2() * h * 0.7, 2, 2); }
    g.strokeStyle = "#ffd070"; g.lineWidth = 4; g.beginPath(); g.ellipse(w * 0.5, h * 0.62, w * 0.7, h * 0.06, -0.08, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.ellipse(w * 0.4, h * 0.45, w * 0.5, h * 0.04, 0.05, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#000"; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillRect(0, h * 0.5, w, h * 0.02);
  });
  const winM = new THREE.MeshBasicMaterial({ map: winT });
  for (const sx of [-1, 1]) for (const z of [-5, 3, 11]) {
    const wmesh = new THREE.Mesh(new THREE.PlaneGeometry(3, 8), winM); wmesh.position.set(sx * 12.68, 7.5, z); wmesh.rotation.y = -sx * Math.PI / 2; scene.add(wmesh);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.18, 6, 16, Math.PI), gold); arch.position.set(sx * 12.6, 11.5, z); arch.rotation.y = -sx * Math.PI / 2; scene.add(arch);
    for (const dz of [-1.6, 1.6]) box(scene, [0.3, 8, 0.3], [sx * 12.6, 7.5, z + dz], gold);
  }
  // banners either side of the screen
  const banT = canvasTex(256, 768, (g, w, h) => { g.fillStyle = "#f4efe4"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8a040"; g.fillRect(0, 0, w, 24); g.fillRect(0, h - 60, w, 60); emblem(g, w / 2, h * 0.38, w * 0.8, "#c8a040"); });
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3, 9), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.8, side: THREE.DoubleSide })); b.position.set(sx * 8.6, 9.5, -12.6); scene.add(b); }
  // braziers and a warm chandelier light
  for (const [x, z] of [[-6.5, -8], [6.5, -8], [-6.5, 8], [6.5, 8]] as const) {
    cyl(scene, 0.25, 3.2, [x, 1.6, z], "y", gold, 10); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.4, 0.6, 14), gold); bowl.position.set(x, 3.4, z); scene.add(bowl);
    halo(scene, [x, 4.0, z], 2.4, "#ffb040", 0.8); const l = new THREE.PointLight("#ffc070", 14, 16, 1.8); l.position.set(x, 4.4, z); scene.add(l);
  }
  // the crystal screen: glyph rows, a sector map, a red alarm band; cracks spread, then it bursts into shards
  const scrT = canvasTex(1024, 600, (g, w, h) => {
    g.fillStyle = "#04121c"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(120,220,255,0.35)"; g.lineWidth = 1; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let c = 0; c < 6; c++) glyphs(g, 40 + c * 34, 50, 26, 14, p.seed + c, "rgba(140,230,255,0.9)", 0.1);
    g.strokeStyle = "#8ae8ff"; g.lineWidth = 3; for (const [rr, k] of [[150, 1], [110, 0.8], [70, 0.6]] as const) { g.globalAlpha = k; g.beginPath(); g.ellipse(w * 0.62, h * 0.46, rr * 1.4, rr * 0.55, 0, 0, Math.PI * 2); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = "#ff3048"; g.beginPath(); g.arc(w * 0.62 + 60, h * 0.46 + 150 * 0.55 + 40, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,40,60,0.85)"; g.fillRect(w * 0.36, h * 0.82, w * 0.6, 70);
    g.fillStyle = "#ffffff"; g.font = "bold 44px Arial"; g.textAlign = "center"; g.fillText("ANOMALY  ·  SECTOR NINE  ·  000", w * 0.66, h * 0.82 + 50);
  });
  const scrM = new THREE.MeshStandardMaterial({ color: "#0a1a24", map: scrT, emissive: "#ffffff", emissiveMap: scrT, emissiveIntensity: 1.1, transparent: true, opacity: 0.92, roughness: 0.1, metalness: 0.2 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(11, 6.4), scrM); scr.position.set(0, 5.6, -11.6); scene.add(scr);
  const frame = new THREE.Group(); box(frame, [11.6, 0.3, 0.3], [0, 8.95, -11.6], gold); box(frame, [11.6, 0.3, 0.3], [0, 2.25, -11.6], gold); for (const sx of [-1, 1]) box(frame, [0.3, 7, 0.3], [sx * 5.65, 5.6, -11.6], gold); scene.add(frame);
  const scrCrack = new THREE.Mesh(new THREE.PlaneGeometry(11, 6.4), new THREE.MeshBasicMaterial({ map: crackTex(p.seed + 7, 1024, 600, "#e8fbff", 4), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  scrCrack.position.set(0, 5.6, -11.55); scene.add(scrCrack);
  const scrLight = new THREE.PointLight("#7fd8ff", 16, 22, 1.6); scrLight.position.set(0, 5.6, -9); scene.add(scrLight);
  const alarmLight = new THREE.PointLight("#ff2a3a", 0, 34, 1.4); alarmLight.position.set(0, 12, -2); scene.add(alarmLight);
  const shardM = new THREE.MeshStandardMaterial({ color: "#a8e8ff", emissive: "#5fc8ff", emissiveIntensity: 1.4, transparent: true, opacity: 0.85, roughness: 0.1, side: THREE.DoubleSide });
  const shards = Array.from({ length: 70 }, () => {
    const s = 0.25 + r() * 0.55, tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-s, -s * 0.6, 0), new THREE.Vector3(s, -s * 0.4, 0), new THREE.Vector3((r() - 0.5) * s, s, 0)]);
    tri.computeVertexNormals(); const m = new THREE.Mesh(tri, shardM); m.visible = false; scene.add(m);
    return { m, p0: [(r() - 0.5) * 10.4, 2.6 + r() * 6, -11.5], v: [(r() - 0.5) * 0.16, 0.02 + r() * 0.1, 0.12 + r() * 0.22], spin: [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5] };
  });
  fx.push({ object: new THREE.Group(), update: (f) => {
    const a = Math.max(0, Math.min(1, val(p.alarm, f, 0))), ck = Math.max(0, Math.min(1, val(p.crack, f, 0))), pulse = 0.5 + 0.5 * Math.sin(f * 0.5);
    alarmLight.intensity = a * (8 + 22 * pulse); scrM.emissive.setRGB(1, 1 - a * 0.55 * pulse, 1 - a * 0.6 * pulse);
    scrCrack.material.opacity = ck;
    const gone = p.shatter >= 0 ? f >= p.shatter : p.shatter < -1;   // shatter < -1 (e.g. -999): broken long before this shot
    scr.visible = scrCrack.visible = !gone; scrLight.intensity = gone ? Math.max(0, 16 - (f - p.shatter) * 2) : 16 * (1 - ck * 0.3 * Math.abs(Math.sin(f * 1.3)));
    for (const q of shards) {
      if (!gone) { q.m.visible = false; continue; }
      const t = f - p.shatter; q.m.visible = t < 60;
      q.m.position.set(q.p0[0] + q.v[0] * t * 6, Math.max(0.05, q.p0[1] + q.v[1] * t * 6 - 0.012 * t * t), q.p0[2] + q.v[2] * t * 6);
      q.m.rotation.set(q.spin[0] * t, q.spin[1] * t, q.spin[2] * t);
    }
  } });
  return fx;
};

// ---------------------------------------------------------------- the edge of Sector Nine
// A rusted steel deck, x -12..12, from z = 16 to the broken edge at z = -6, a drop of cloud and far lights below.
// High Aetheris glows overhead toward -Z: islands, the Spire, gold rings. A lamp post stands at (6, 2).
export type EdgeParams = { seed: number; lamp: number | Key[] };
export const EDGE_DEFAULTS: EdgeParams = { seed: 51, lamp: 1 };
export const buildEdge = (scene: THREE.Scene, p: EdgeParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed);
  const plateT = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#4a3a30"; g.fillRect(0, 0, w, h); const r2 = rng(p.seed + 2);
    for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { const l = 60 + r2() * 25; g.fillStyle = `rgb(${l + 24},${l + 6},${l - 10})`; g.fillRect(x + 3, y + 3, 122, 122); g.fillStyle = "#2a201a"; for (const [a, b] of [[10, 10], [114, 10], [10, 114], [114, 114]]) { g.beginPath(); g.arc(x + a, y + b, 4, 0, Math.PI * 2); g.fill(); } }
    for (let k = 0; k < 50; k++) { const x = r2() * w, y = r2() * h, rad = 10 + r2() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${140 + r2() * 50},${60 + r2() * 20},20,0.5)`); gr.addColorStop(1, "rgba(120,50,20,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  }, [3, 3]);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(24, 0.6, 22), new THREE.MeshStandardMaterial({ map: plateT, roughness: 0.45, metalness: 0.45 })); deck.position.set(0, -0.3, 5); deck.receiveShadow = true; scene.add(deck);
  const rust = M("#5a3a26", { roughness: 0.7, metalness: 0.4 }), black = M("#1a1616", { roughness: 0.7, metalness: 0.4 });
  // the broken edge: bent railing posts, a torn plate hanging off, girders under it
  for (let k = 0; k < 9; k++) {
    const x = -11 + k * 2.75; if (k === 4 || k === 5) continue;
    const post = box(scene, [0.18, 2.4, 0.18], [x, 1.2, -5.7], rust); post.rotation.x = (r() - 0.5) * 0.4; post.rotation.z = (r() - 0.5) * 0.3;
  }
  box(scene, [9, 0.14, 0.14], [-7.2, 2.2, -5.7], rust, { rot: [0, 0, 0.05] }); box(scene, [7.5, 0.14, 0.14], [7.8, 2.0, -5.7], rust, { rot: [0, 0, -0.12] });
  box(scene, [4, 0.3, 3], [0.6, -1.4, -7.2], rust, { rot: [0.9, 0.1, 0] });
  for (const x of [-9, -3, 3, 9]) box(scene, [0.6, 1.2, 22], [x, -1.2, 5], black);
  // the drop: a cloud floor far below with the Silt's lights in it
  const below = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#0a0c12"; g.fillRect(0, 0, w, h); const r2 = rng(p.seed + 4); for (let k = 0; k < 240; k++) { const x = r2() * w, y = r2() * h, rad = 2 + r2() * 6, gr = g.createRadialGradient(x, y, 0, x, y, rad * 3); gr.addColorStop(0, r2() < 0.7 ? "rgba(255,160,80,0.9)" : "rgba(255,220,160,0.9)"); gr.addColorStop(1, "rgba(255,140,60,0)"); g.fillStyle = gr; g.fillRect(x - rad * 3, y - rad * 3, rad * 6, rad * 6); } }, [4, 4]);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshBasicMaterial({ map: below, fog: true })); bm.rotation.x = -Math.PI / 2; bm.position.y = -160; scene.add(bm);
  // behind: tanks, pipes and a crane arm, black against the sky
  for (const [x, z, rr, hh] of [[-8, 13, 2.4, 7], [-3.5, 14.5, 1.8, 5], [8.5, 13.5, 2.8, 9]] as const) { cyl(scene, rr, hh, [x, hh / 2, z], "y", rust, 18); cyl(scene, rr * 1.05, 0.3, [x, hh, z], "y", black, 18); }
  cyl(scene, 0.5, 24, [0, 3.2, 15.2], "x", rust, 10); cyl(scene, 0.35, 10, [11, 5, 10], "z", rust, 10);
  box(scene, [0.8, 16, 0.8], [11, 8, 15], black); box(scene, [0.6, 0.6, 18], [11, 15.6, 7.5], black, { rot: [-0.25, 0, 0] });
  // the lamp post: a cold white light that flickers in the rain
  box(scene, [0.3, 8, 0.3], [6, 4, 2], black); box(scene, [1.6, 0.25, 0.25], [5.3, 8, 2], black);
  const bulbM = new THREE.MeshStandardMaterial({ color: "#e8f0ff", emissive: "#c8dcff", emissiveIntensity: 2 });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.6), bulbM); bulb.position.set(4.6, 7.75, 2); scene.add(bulb);
  const lh = halo(scene, [4.6, 7.6, 2], 4, "#b8d0ff", 0.8);
  const lamp = new THREE.PointLight("#c8d8ff", 26, 22, 1.6); lamp.position.set(4.6, 7.2, 2); scene.add(lamp);
  // puddles on the deck
  const pm = new THREE.MeshStandardMaterial({ color: "#1a2030", roughness: 0.05, metalness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const [x, z, s] of [[-2, 1, 1.6], [3, 6, 1.2], [-5, 7, 1.4], [1, -3, 1.0]] as const) { const m = new THREE.Mesh(new THREE.CircleGeometry(s, 20), pm); m.rotation.x = -Math.PI / 2; m.scale.set(1.4, 0.8, 1); m.position.set(x, 0.02, z); scene.add(m); }
  // High Aetheris above: the skyline with its rings, and a scatter of warm window lights on the islands
  const before = scene.children.length;
  skyline(scene, p.seed + 3, 560, [0, 80, -620], 1);
  for (const o of scene.children.slice(before)) o.traverse((q) => { if ((q as THREE.Sprite).isSprite) { const m = (q as THREE.Sprite).material; m.color.set("#363c54"); m.opacity *= 0.7; } });   // night clouds
  const lights = new THREE.Group(), lm = new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color("#ffd080").multiplyScalar(1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  for (let k = 0; k < 260; k++) { const a = (r() - 0.5) * 2.4, d = 380 + r() * 520; const s = new THREE.Sprite(lm); s.position.set(Math.sin(a) * d, 40 + r() * 200, -Math.cos(a) * d); s.scale.setScalar(2 + r() * 4); lights.add(s); }
  scene.add(lights);
  fx.push({ object: new THREE.Group(), update: (f) => {
    const v = Math.max(0, Math.min(1, val(p.lamp, f, 1))), fl = v * (Math.sin(f * 0.37) > 0.93 ? 0.35 : 1);
    bulbM.emissiveIntensity = 2 * fl; lh.material.opacity = fl; lamp.intensity = 26 * fl;
  } });
  return fx;
};

// Shared parts for "The Last Train": a local-train carriage (outside and inside), track, overhead wires, a city at night,
// fog banks. Units are studs (a blocky person is 5.2 tall, so 1 m is about 3 studs). The carriage runs along X.
// Everything that moves is a pure function of the frame.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng, hash01 } from "../core/rng";
import { ease } from "../core/ease";
import { noiseCanvas } from "../tex/textures";

// ---------------------------------------------------------------- small helpers
export const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
export const STEEL = () => M("#aeb4ba", { metalness: 0.35, roughness: 0.38 });
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep: [number, number] = [1, 1], srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  return t;
};
/** UVs in world units / `scale` on every face of a geometry (so one texture tiles at the same size on any box) */
export const worldUV = (geo: THREE.BufferGeometry, scale: number) => {
  const p = geo.getAttribute("position"), n = geo.getAttribute("normal"), uv = geo.getAttribute("uv");
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [u, v] = ax > 0.5 ? [p.getZ(i), p.getY(i)] : ay > 0.5 ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv.setXY(i, u / scale, v / scale);
  }
  return geo;
};
export const box = (parent: THREE.Object3D, size: [number, number, number], pos: [number, number, number], mat: THREE.Material | THREE.Material[], o: { cast?: boolean; recv?: boolean; uv?: number; rot?: [number, number, number] } = {}) => {
  const g = new THREE.BoxGeometry(...size);
  if (o.uv) { g.translate(...pos); worldUV(g, o.uv); g.translate(-pos[0], -pos[1], -pos[2]); }
  const m = new THREE.Mesh(g, mat);
  m.position.set(...pos);
  if (o.rot) m.rotation.set(...o.rot);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
  parent.add(m); return m;
};
export const cyl = (parent: THREE.Object3D, r: number, len: number, a: [number, number, number], axis: "x" | "y" | "z", mat: THREE.Material, seg = 10, cast = true) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.set(...a);
  if (axis === "x") m.rotation.z = Math.PI / 2; else if (axis === "z") m.rotation.x = Math.PI / 2;
  m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
};
/** dirt: soft blotches and vertical streaks over a canvas */
export const grime = (g: CanvasRenderingContext2D, w: number, h: number, seed: number, amount = 1, streaks = true) => {
  const r = rng(seed);
  for (let k = 0; k < 40 * amount; k++) {
    const x = r() * w, y = r() * h, rad = (0.03 + r() * 0.12) * Math.max(w, h);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(40,30,20,${0.05 + r() * 0.08 * amount})`); gr.addColorStop(1, "rgba(40,30,20,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  if (streaks) for (let k = 0; k < 30 * amount; k++) {
    const x = r() * w, y = r() * h * 0.6, len = h * (0.1 + r() * 0.4);
    const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, `rgba(30,24,18,${0.1 * amount})`); gr.addColorStop(1, "rgba(30,24,18,0)");
    g.fillStyle = gr; g.fillRect(x, y, 1 + r() * 3, len);
  }
  for (let k = 0; k < (w * h) / 300; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
};
const FONT = (px: number, weight = 900) => `${weight} ${Math.round(px)}px Poppins, Arial Black, Arial, sans-serif`;
/** a flat sign: text on a coloured board (canvas), as a thin box */
export const sign = (parent: THREE.Object3D, lines: string[], pos: [number, number, number], w: number, h: number, o: { bg?: string; fg?: string; border?: string; yaw?: number; glow?: number; size?: number; font?: number; align?: CanvasTextAlign; depth?: number } = {}) => {
  const W = 1024, H = Math.max(64, Math.round((W * h) / w));
  const t = canvasTex(W, H, (g) => {
    g.fillStyle = o.bg ?? "#f2c230"; g.fillRect(0, 0, W, H);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = H * 0.06; g.strokeRect(H * 0.04, H * 0.04, W - H * 0.08, H - H * 0.08); }
    g.fillStyle = o.fg ?? "#111"; g.textBaseline = "middle"; g.textAlign = o.align ?? "center";
    const lh = H / (lines.length + 0.6), fs = Math.min(lh * 0.78 * (o.size ?? 1), (W * 0.92) / Math.max(...lines.map((l) => l.length)) * 1.7);
    lines.forEach((l, i) => { g.font = FONT(i === 0 && lines.length > 1 && o.font ? fs * o.font : fs, i === 0 ? 900 : 700); g.fillText(l, o.align === "left" ? W * 0.05 : W / 2, lh * (i + 0.8)); });
    grime(g, W, H, (pos[0] * 13 + pos[2] * 7) | 0, 0.35, false);
  });
  const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: o.glow ? new THREE.Color("#ffffff") : new THREE.Color(0), emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow ?? 0 });
  const edge = M("#2a2a2e", { metalness: 0.4, roughness: 0.5 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, o.depth ?? 0.12), [edge, edge, edge, edge, face, face]);
  m.position.set(...pos); m.rotation.y = THREE.MathUtils.degToRad(o.yaw ?? 0); m.castShadow = true;
  parent.add(m); return m;
};
/** soft round glow sprite (lamp halos) */
let GLOW: THREE.Texture | null = null;
export const glowTex = () => GLOW ??= canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,255,255,0.55)"); gr.addColorStop(0.5, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
export const halo = (parent: THREE.Object3D, pos: [number, number, number], size: number, color: string, k = 1) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(color).multiplyScalar(k), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true }));
  s.position.set(...pos); s.scale.set(size, size, 1); parent.add(s); return s;
};
/** piecewise-linear key track with an optional ease per segment */
export const keyed = (keys: { f: number; v: number; ease?: string }[] | undefined, f: number, def = 0) => {
  if (!keys || !keys.length) return def;
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) { const a = keys[i - 1], b = keys[i]; return a.v + (b.v - a.v) * ease(b.ease ?? "linear", (f - a.f) / Math.max(1e-6, b.f - a.f)); }
  return keys[keys.length - 1].v;
};

// ---------------------------------------------------------------- the carriage
export const CAR = { L: 60, HW: 9.3, W: 19.4, H: 10.6, floor: 3.4, pitch: 8.6, bays: [-17.2, -8.6, 0, 8.6, 17.2], door: [22.5, 27.5], sill: 3.6, top: 7.4 };
export type Livery = { body: string; stripe: string; stripe2: string; roof: string; number: string };
export const LIVERY: Livery = { body: "#2c4a8a", stripe: "#f0c02a", stripe2: "#e8e4d8", roof: "#7c8086", number: "MC 3" };
export const OLD_LIVERY: Livery = { body: "#7a2a24", stripe: "#e8d8a0", stripe2: "#d8c890", roof: "#5a5a5c", number: "1998" };

/** the inside of a lit, empty carriage as seen through its windows from outside (cheap: one emissive picture) */
const interiorPicture = (seed: number, lit: boolean, people = 0) => canvasTex(512, 256, (g, w, h) => {
  const r = rng(seed);
  g.fillStyle = lit ? "#c9d6c8" : "#1a1e22"; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, lit ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.35)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (lit) { g.fillStyle = "rgba(255,255,255,0.95)"; g.fillRect(0, h * 0.04, w, h * 0.05); } // the tube lights
  g.fillStyle = lit ? "#2e5e4a" : "#101412";
  for (let x = 0; x < w; x += w / 4) { g.fillRect(x + w * 0.02, h * 0.52, w * 0.07, h * 0.46); g.fillRect(x + w * 0.17, h * 0.52, w * 0.07, h * 0.46); } // seat backs
  g.strokeStyle = lit ? "rgba(90,90,90,0.8)" : "rgba(40,40,40,0.8)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h * 0.2); g.lineTo(w, h * 0.2); g.stroke(); // grab rail
  for (let x = 10; x < w; x += 28) { g.beginPath(); g.arc(x, h * 0.28, 6, 0, Math.PI * 2); g.stroke(); }
  for (let k = 0; k < people; k++) { const x = r() * w; g.fillStyle = "#1a1612"; g.fillRect(x, h * 0.42, w * 0.05, h * 0.5); g.beginPath(); g.arc(x + w * 0.025, h * 0.38, w * 0.022, 0, Math.PI * 2); g.fill(); }
});
/** car-side livery: body colour, stripes, seams and rivets, grime, the car number */
const liveryTex = (lv: Livery, seed: number) => canvasTex(2048, 512, (g, w, h) => {
  g.fillStyle = lv.body; g.fillRect(0, 0, w, h);
  g.fillStyle = lv.stripe2; g.fillRect(0, h * 0.62, w, h * 0.05);
  g.fillStyle = lv.stripe; g.fillRect(0, h * 0.69, w, h * 0.09);
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3;
  for (let x = 0; x < w; x += w / 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.fillStyle = "rgba(0,0,0,0.3)";
  for (let x = 6; x < w; x += 22) { g.beginPath(); g.arc(x, h * 0.06, 2.5, 0, 7); g.fill(); g.beginPath(); g.arc(x, h * 0.93, 2.5, 0, 7); g.fill(); }
  grime(g, w, h, seed, 1.3);
  g.font = FONT(h * 0.1); g.fillStyle = lv.stripe2; g.textAlign = "center"; g.fillText(lv.number, w * 0.5, h * 0.88);
});

export type CarOpts = { seed: number; livery?: Livery; lit?: boolean; cab?: boolean; tail?: boolean; pantograph?: boolean; people?: number; interior?: boolean };
/** a whole carriage from outside, floor at y = CAR.floor, centred on x = 0. With `interior` the side walls have real
 *  window holes (to sit around an interior), otherwise the windows are painted panels with a lit picture behind. */
export const carriage = (o: CarOpts) => {
  const g = new THREE.Group(), lv = o.livery ?? LIVERY, { L, W, floor } = CAR, top = floor + CAR.H + 0.4;
  const body = new THREE.MeshStandardMaterial({ map: liveryTex(lv, o.seed), roughness: 0.55, metalness: 0.15 });
  const roofM = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (c, w, h) => { c.fillStyle = lv.roof; c.fillRect(0, 0, w, h); grime(c, w, h, o.seed + 5, 2); }), roughness: 0.8 });
  const dark = M("#141518", { roughness: 0.7 });
  const lit = o.lit !== false;
  const pane = new THREE.MeshStandardMaterial({ map: interiorPicture(o.seed, lit, o.people ?? 0), emissive: "#ffffff", emissiveMap: interiorPicture(o.seed, lit, o.people ?? 0), emissiveIntensity: lit ? 0.85 : 0.05, roughness: 0.15 });
  const glass = new THREE.MeshStandardMaterial({ color: "#88a2b8", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false });
  // sides: lower band, upper band, posts between windows (the holes show the picture panel set back inside)
  for (const s of [1, -1]) {
    const z = s * (W / 2);
    box(g, [L, floor - 1.6, 0.4], [0, (1.6 + floor) / 2, z], body);
    for (const [a, b] of [[-L / 2, -CAR.door[1]], [-CAR.door[0], CAR.door[0]], [CAR.door[1], L / 2]]) box(g, [b - a, CAR.sill, 0.4], [(a + b) / 2, floor + CAR.sill / 2, z], body);
    box(g, [L, top - (floor + CAR.top), 0.4], [0, (floor + CAR.top + top) / 2, z], body);
    const posts: [number, number][] = [];
    let x = -L / 2;
    const holes: [number, number][] = [...CAR.bays.map((c) => [c - 3.6, c + 3.6] as [number, number]), [-CAR.door[1], -CAR.door[0]], [CAR.door[0], CAR.door[1]]].sort((a, b) => a[0] - b[0]);
    for (const [a, b] of holes) { if (a > x) posts.push([x, a]); x = b; }
    posts.push([x, L / 2]);
    for (const [a, b] of posts) box(g, [b - a, CAR.top - CAR.sill, 0.4], [(a + b) / 2, floor + (CAR.sill + CAR.top) / 2, z], body);
    if (!o.interior) {
      for (const c of CAR.bays) for (const dx of [-1.8, 1.8]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(3.4, CAR.top - CAR.sill), pane);
        p.position.set(c + dx, floor + (CAR.sill + CAR.top) / 2, z - s * 1.2); p.rotation.y = s > 0 ? 0 : Math.PI; g.add(p);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, CAR.top - CAR.sill), glass); gl.position.set(c + dx, floor + (CAR.sill + CAR.top) / 2, z + s * 0.05); gl.rotation.y = s > 0 ? 0 : Math.PI; g.add(gl);
      }
      for (const c of CAR.bays) box(g, [0.3, CAR.top - CAR.sill, 0.3], [c, floor + (CAR.sill + CAR.top) / 2, z], dark);
      // doorways: a lit picture deeper inside, and the floor plate
      for (const dx of [-25, 25]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(5, CAR.top), pane); p.position.set(dx, floor + CAR.top / 2, z - s * 4); p.rotation.y = s > 0 ? 0 : Math.PI; g.add(p);
        box(g, [5, 0.25, 2], [dx, floor + 0.1, z - s * 1], STEEL());
        cyl(g, 0.12, CAR.top, [dx, floor + CAR.top / 2, z - s * 0.6], "y", STEEL());
      }
    }
    // window frames (rubber)
    for (const c of CAR.bays) {
      box(g, [7.4, 0.25, 0.5], [c, floor + CAR.sill, z], dark, { cast: false });
      box(g, [7.4, 0.25, 0.5], [c, floor + CAR.top, z], dark, { cast: false });
    }
  }
  // ends, floor slab, underframe
  for (const s of [1, -1]) box(g, [0.4, top - 1.6, W], [s * L / 2, (top + 1.6) / 2, 0], body);
  box(g, [L, 0.6, W - 0.4], [0, floor - 0.3, 0], dark);
  box(g, [L - 6, 1.6, W - 4], [0, floor - 1.4, 0], M("#1d1e22"));
  const r = rng(o.seed);
  for (let k = 0; k < 6; k++) box(g, [3 + r() * 5, 1.4 + r(), 3 + r() * 4], [-20 + k * 8 + r() * 2, floor - 2.2, (r() - 0.5) * 6], M(r() < 0.5 ? "#26282c" : "#33302a"));
  // bogies: frame, springs, four wheels each side
  const wheelM = M("#2c2a28", { metalness: 0.6, roughness: 0.4 }), rim = M("#9a9690", { metalness: 0.7, roughness: 0.3 });
  for (const bx of [-L / 2 + 9, L / 2 - 9]) {
    box(g, [9, 1.2, W - 6], [bx, 2.6, 0], M("#232428"));
    for (const wx of [-2.6, 2.6]) for (const wz of [-1, 1]) {
      const wh = cyl(g, 1.4, 0.5, [bx + wx, 1.4, wz * 2.6], "z", wheelM, 18);
      const rm = cyl(g, 1.45, 0.12, [bx + wx, 1.4, wz * 2.9], "z", rim, 18); void wh; void rm;
      const spring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 6, 10), M("#6a6a68", { metalness: 0.5 }));
      spring.position.set(bx + wx, 2.9, wz * 3.4); spring.scale.set(1, 1, 2.2); spring.rotation.x = Math.PI / 2; g.add(spring);
    }
  }
  // roof: a shallow curved shell with vents
  // a shallow arc: axis along X, edges on the side walls (theta 3pi/2 is the top after the axis is turned onto X)
  const half = 0.55, R = (W / 2 + 0.2) / Math.sin(half);
  const rg = new THREE.CylinderGeometry(R, R, L + 0.6, 24, 1, true, 1.5 * Math.PI - half, 2 * half); rg.rotateZ(-Math.PI / 2);
  const roof = new THREE.Mesh(rg, [roofM, roofM, roofM]); (roof.material as THREE.Material[]).forEach((m) => (m.side = THREE.DoubleSide));
  roof.position.y = top - R * Math.cos(half); roof.castShadow = true; g.add(roof);
  const rise = R - R * Math.cos(half);
  for (let k = -2; k <= 2; k++) box(g, [3, 0.8, 4], [k * 10, top + rise + 0.2, 0], M("#5c6066", { metalness: 0.3 }));
  if (o.pantograph) {
    const pm = M("#3a3c40", { metalness: 0.5 });
    const b0 = top + rise;
    box(g, [4, 0.5, 6], [8, b0 + 0.3, 0], pm);
    for (const a of [0.7, -0.7]) { const arm = box(g, [0.25, 6, 0.25], [8 + a * 1.8, b0 + 2.6, 0], pm); arm.rotation.z = a * 0.9; }
    box(g, [0.4, 0.3, 7], [8, b0 + 5.2, 0], pm);
  }
  // couplers / gangway bellows
  for (const s of [1, -1]) box(g, [0.8, 9, 8], [s * (L / 2 + 0.4), floor + 5, 0], M("#1a1a1c"));
  if (o.cab) cabFront(g, lv, o.seed, top, true);
  if (o.tail) cabFront(g, lv, o.seed + 9, top, false);
  return g;
};
/** the driving cab end at +X (or -X for a tail): windscreen, destination board, headlight or red tail lamps */
const cabFront = (g: THREE.Group, lv: Livery, seed: number, top: number, head: boolean) => {
  const s = head ? 1 : -1, { L, W, floor } = CAR, x = s * (L / 2 + 0.25);
  const nose = new THREE.Group(); nose.position.x = x; nose.rotation.y = head ? 0 : Math.PI; g.add(nose);
  const face = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (c, w, h) => { c.fillStyle = lv.body; c.fillRect(0, 0, w, h); c.fillStyle = lv.stripe; c.fillRect(0, h * 0.62, w, h * 0.12); c.fillStyle = "#e8e4d8"; c.fillRect(0, h * 0.58, w, h * 0.03); grime(c, w, h, seed, 1.5); }), roughness: 0.55 });
  box(nose, [0.6, top - 1.6, W], [0, (top + 1.6) / 2, 0], face);
  const ws = new THREE.MeshStandardMaterial({ color: "#1a2632", roughness: 0.08, metalness: 0.4, emissive: "#0a1420", emissiveIntensity: 1 });
  box(nose, [0.2, 4.2, W - 3], [0.35, floor + 6.4, 0], ws, { cast: false });
  box(nose, [0.3, 0.3, W - 2.6], [0.4, floor + 8.6, 0], M("#111"));
  // destination board in orange LEDs
  sign(nose, [head ? "LAST LOCAL" : "SLOW"], [0.55, floor + 9.6, 0], 9, 1.3, { bg: "#0b0907", fg: "#ff8a1a", glow: 1.6, yaw: 90 });
  const lampC = head ? "#fff6dc" : "#ff2a1a";
  for (const z of [-6.2, 6.2]) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.4, 16), new THREE.MeshStandardMaterial({ color: lampC, emissive: lampC, emissiveIntensity: head ? 3 : 2 }));
    lamp.rotation.z = Math.PI / 2; lamp.position.set(0.5, floor + 2.6, z); nose.add(lamp);
    halo(nose, [1.2, floor + 2.6, z], head ? 9 : 4, lampC, head ? 1.4 : 1);
  }
  if (head) {
    const top1 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.4, 16), new THREE.MeshStandardMaterial({ color: "#fffbe8", emissive: "#fffbe8", emissiveIntensity: 4 }));
    top1.rotation.z = Math.PI / 2; top1.position.set(0.5, top - 1, 0); nose.add(top1);
    halo(nose, [1.4, top - 1, 0], 16, "#fff4d0", 1.6);
    const beam = new THREE.SpotLight("#fff0d0", 400, 140, 0.45, 0.6, 1.6);
    beam.position.set(1, top - 1, 0); beam.target.position.set(60, 0, 0); nose.add(beam, beam.target);
  }
  // buffers and the coupler
  for (const z of [-6, 6]) cyl(nose, 0.6, 1.6, [1.2, floor - 0.6, z], "x", M("#222", { metalness: 0.4 }));
  box(nose, [2, 0.8, 1.2], [1.4, floor - 1.2, 0], M("#2a2a2a"));
};

/** several carriages coupled, cab at the front (+X). Returns the group and where each car centre sits (local x). */
export const trainOf = (n: number, seed: number, o: { livery?: Livery; lit?: boolean; emptyLast?: boolean; people?: number } = {}) => {
  const g = new THREE.Group(), gap = 1.6, centres: number[] = [];
  for (let i = 0; i < n; i++) {
    const c = carriage({ seed: seed + i * 31, livery: o.livery, lit: o.lit, cab: i === 0, tail: i === n - 1, pantograph: i === 1 || i === 4, people: i === n - 1 && o.emptyLast ? 0 : o.people ?? 0 });
    c.position.x = -i * (CAR.L + gap); centres.push(c.position.x); g.add(c);
  }
  return { group: g, centres };
};

// ---------------------------------------------------------------- track and overhead wires
/** one or more straight tracks along X at the given z (rail tops at y = 0): ballast, sleepers, rails */
export const tracks = (parent: THREE.Object3D, zs: number[], x0: number, x1: number, seed: number, y = 0) => {
  const len = x1 - x0, cx = (x0 + x1) / 2;
  const ballast = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (c, w, h) => {
    c.drawImage(noiseCanvas({ size: 512, seed, dark: "#3a3632", light: "#77706a", baseCells: 48, octaves: 3, contrast: 1.8, grain: 0.9 }), 0, 0); grime(c, w, h, seed, 0.8, false);
  }, [len / 10, 1]), roughness: 1 });
  const sleeperGeo = new THREE.BoxGeometry(1.1, 0.5, 8.2), rail = M("#8e8a86", { metalness: 0.75, roughness: 0.3 }), railSide = M("#5a3e2c", { roughness: 0.9 });
  const sleeperM = M("#8a8580", { roughness: 0.95 });
  for (const z of zs) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(len, 1.2, 11), ballast); bed.position.set(cx, y - 1.05, z); bed.receiveShadow = true; parent.add(bed);
    const n = Math.floor(len / 2.2), inst = new THREE.InstancedMesh(sleeperGeo, sleeperM, n), mm = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { mm.makeTranslation(x0 + i * 2.2 + 1, y - 0.55, z); inst.setMatrixAt(i, mm); }
    inst.receiveShadow = true; parent.add(inst);
    for (const dz of [-2.5, 2.5]) {
      box(parent, [len, 0.45, 0.35], [cx, y - 0.1, z + dz], [railSide, railSide, rail, railSide, railSide, railSide], { cast: false });
    }
  }
};
/** overhead line masts every `step` along X at z = mz, with arms reaching over the tracks and the contact wires */
export const catenary = (parent: THREE.Object3D, mz: number, wires: number[], x0: number, x1: number, step = 36, y = 0) => {
  const steel = M("#5a5e64", { metalness: 0.45, roughness: 0.5 }), wire = M("#202224", { metalness: 0.4 });
  const geos: THREE.BufferGeometry[] = [];
  const add = (geo: THREE.BufferGeometry, p: [number, number, number]) => { geo.translate(...p); geos.push(geo); };
  const reach = wires.map((w) => w - mz), far = reach.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
  for (let x = x0; x <= x1; x += step) {
    add(new THREE.BoxGeometry(0.9, 21, 0.9), [x, y + 10.5, mz]);
    add(new THREE.BoxGeometry(0.4, 0.4, Math.abs(far) + 1), [x, y + 19.5, mz + far / 2]);
    add(new THREE.BoxGeometry(0.3, 0.3, Math.abs(far) + 1), [x, y + 17.6, mz + far / 2]);
    for (const w of wires) add(new THREE.BoxGeometry(0.2, 2, 0.2), [x, y + 18.4, w]);
    const ins = new THREE.CylinderGeometry(0.35, 0.35, 0.9, 8); ins.rotateX(Math.PI / 2); add(ins, [x, y + 19.5, mz + Math.sign(far) * 0.8]);
  }
  const m = new THREE.Mesh(mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g))), steel); m.castShadow = true; parent.add(m);
  for (const w of wires) for (const h of [17.4, 19.2]) box(parent, [x1 - x0, 0.1, 0.1], [(x0 + x1) / 2, y + h, w], wire, { cast: false });
};

// ---------------------------------------------------------------- a city at night
type FacadeKind = { base: string; lit: string[]; cols: number; rows: number; balcony?: boolean };
const FACADES: FacadeKind[] = [
  { base: "#5a5048", lit: ["#ffd88a", "#ffe9b8", "#9ac8ff"], cols: 6, rows: 8, balcony: true },
  { base: "#3e4650", lit: ["#fff2c8", "#d8ecff"], cols: 8, rows: 10 },
  { base: "#6a5a4a", lit: ["#ffcf7a", "#ffe0a0"], cols: 5, rows: 6, balcony: true },
  { base: "#4a4038", lit: ["#ffd88a", "#b8d8ff", "#ff9a6a"], cols: 7, rows: 9 },
];
const facadeTex = (k: number, seed: number) => {
  const f = FACADES[k % FACADES.length], W = 512, H = 512, r = rng(seed);
  let lit: HTMLCanvasElement | null = null;
  const map = canvasTex(W, H, (g, w, h) => {
    g.fillStyle = f.base; g.fillRect(0, 0, w, h); grime(g, w, h, seed, 1.4);
    const e = document.createElement("canvas"); e.width = w; e.height = h; const eg = e.getContext("2d")!; eg.fillStyle = "#000"; eg.fillRect(0, 0, w, h);
    const cw = w / f.cols, ch = h / f.rows;
    for (let i = 0; i < f.cols; i++) for (let j = 0; j < f.rows; j++) {
      const x = i * cw + cw * 0.2, y = j * ch + ch * 0.25, ww = cw * 0.6, hh = ch * 0.5, on = r() < 0.28;
      const col = f.lit[Math.floor(r() * f.lit.length)];
      g.fillStyle = on ? col : r() < 0.5 ? "#16181c" : "#22262c"; g.fillRect(x, y, ww, hh);
      if (on) { eg.fillStyle = col; eg.fillRect(x, y, ww, hh); if (r() < 0.4) { eg.fillStyle = "rgba(0,0,0,0.55)"; eg.fillRect(x + ww * (0.3 + r() * 0.3), y + hh * 0.3, ww * 0.18, hh * 0.7); } }
      g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(x - 2, y + hh, ww + 4, 3);
      if (f.balcony && j % 2 === 0) { g.fillStyle = "rgba(20,20,20,0.6)"; for (let b = 0; b < 6; b++) g.fillRect(x + (b * ww) / 5, y + hh * 0.55, 2, hh * 0.45); g.fillRect(x - 3, y + hh * 0.55, ww + 6, 3); }
      if (r() < 0.12) { g.fillStyle = "#c8c8c0"; g.fillRect(x + ww * 0.6, y + hh + 4, ww * 0.35, ch * 0.16); } // an AC box
    }
    lit = e;
  });
  const em = new THREE.CanvasTexture(lit!); em.colorSpace = THREE.SRGBColorSpace; em.wrapS = em.wrapT = THREE.RepeatWrapping;
  return { map, em };
};
/** rows of apartment blocks on both sides of a corridor (|z| > near), along X from x0 to x1, base at y */
export const city = (parent: THREE.Object3D, seed: number, x0: number, x1: number, near = 46, far = 220, y = 0, density = 1) => {
  const r = rng(seed), texs = [0, 1, 2, 3].map((k) => facadeTex(k, seed + k * 11));
  const mats = texs.map((t) => new THREE.MeshStandardMaterial({ map: t.map, emissive: "#ffffff", emissiveMap: t.em, emissiveIntensity: 1.0, roughness: 0.9 }));
  const roofM = M("#24262a"), tank = M("#3a3e44"), neonC = ["#ff3a6a", "#3ae0ff", "#ffcf3a", "#7aff6a"];
  const NAMES = ["SHANTI LODGE", "CHAI", "OM MEDICAL", "HOTEL MOON", "24 HRS", "RAJ TAILORS", "CINEMA", "BAKERY"];
  for (const side of [1, -1]) {
    let x = x0;
    while (x < x1) {
      const w = 18 + r() * 26, d = 18 + r() * 20, h = 24 + r() * 90 * (0.6 + 0.4 * r()), z = side * (near + r() * (far - near) * (r() < 0.5 ? 0.25 : 1)) + side * d / 2;
      const mat = mats[Math.floor(r() * mats.length)];
      const b = new THREE.Mesh(worldUV(new THREE.BoxGeometry(w, h, d).translate(r() * 300, r() * 300, r() * 300), 33).translate(0, 0, 0), [mat, mat, roofM, roofM, mat, mat]);
      b.geometry.computeBoundingBox(); const c0 = b.geometry.boundingBox!.getCenter(new THREE.Vector3()); b.geometry.translate(-c0.x, -c0.y, -c0.z);
      b.position.set(x + w / 2, y + h / 2, z); parent.add(b);
      if (r() < 0.6) cyl(parent, 2 + r() * 1.5, 3, [x + w * 0.3, y + h + 1.5, z], "y", tank, 10, false);
      if (r() < 0.4) box(parent, [0.3, 8, 0.3], [x + w * 0.7, y + h + 4, z], roofM, { cast: false });
      if (r() < 0.22 * density) sign(parent, [NAMES[Math.floor(r() * NAMES.length)]], [x + w / 2, y + h * (0.3 + r() * 0.5), z - side * (d / 2 + 0.3)], Math.min(w * 0.8, 16), 3, { bg: "#0a0a0c", fg: neonC[Math.floor(r() * 4)], glow: 2.2, yaw: side > 0 ? 0 : 180 });
      x += w + 2 + r() * 10 / density;
    }
  }
  // far skyline: flat dark blocks with a few lights, beyond the rows
  for (const side of [1, -1]) for (let k = 0; k < 30; k++) {
    const w = 30 + r() * 50, h = 60 + r() * 160, mat = mats[k % 4];
    const geo = worldUV(new THREE.BoxGeometry(w, h, 30).translate(r() * 300, r() * 300, 0), 33); geo.computeBoundingBox(); const c0 = geo.boundingBox!.getCenter(new THREE.Vector3()); geo.translate(-c0.x, -c0.y, -c0.z);
    const b = new THREE.Mesh(geo, mat); b.position.set(x0 + r() * (x1 - x0), y + h / 2, side * (far + 60 + r() * 140)); parent.add(b);
  }
};
/** sodium street lamps along X at z, every `step`, with glow halos; a real light only on the nearest few (around x = near) */
export const streetLamps = (parent: THREE.Object3D, z: number, x0: number, x1: number, step = 40, y = 0, color = "#ffb45a", lights: number[] = []) => {
  const pole = M("#3a3c40", { metalness: 0.4 }), lampM = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 3 });
  for (let x = x0; x <= x1; x += step) {
    box(parent, [0.5, 14, 0.5], [x, y + 7, z], pole);
    box(parent, [0.35, 0.35, 3.5], [x, y + 13.8, z - Math.sign(z) * 1.6], pole);
    box(parent, [1.4, 0.4, 0.8], [x, y + 13.5, z - Math.sign(z) * 3.3], lampM, { cast: false });
    halo(parent, [x, y + 13.2, z - Math.sign(z) * 3.3], 7, color, 1.1);
  }
  for (const x of lights) { const l = new THREE.PointLight(color, 260, 46, 2); l.position.set(x, y + 12.5, z - Math.sign(z) * 3.3); parent.add(l); }
};
/** a long boundary wall along X with posters and graffiti */
export const boundaryWall = (parent: THREE.Object3D, z: number, x0: number, x1: number, seed: number, h = 7, y = 0) => {
  const r = rng(seed), len = x1 - x0;
  const t = canvasTex(2048, 256, (g, w, hh) => {
    g.fillStyle = "#8a8478"; g.fillRect(0, 0, w, hh); grime(g, w, hh, seed, 2);
    const cols = ["#d83a3a", "#3a8ad8", "#e8c83a", "#3ab86a", "#e87a2a"];
    for (let k = 0; k < 14; k++) { g.fillStyle = cols[Math.floor(r() * 5)]; g.globalAlpha = 0.75; g.fillRect(r() * w, hh * (0.15 + r() * 0.3), 60 + r() * 80, 50 + r() * 60); }
    g.globalAlpha = 0.85; g.font = FONT(hh * 0.3); g.lineWidth = 6;
    for (const word of ["VOTE", "RAJU+PRIYA", "SALE", "BOOM", "DANGER"]) { g.strokeStyle = cols[Math.floor(r() * 5)]; g.strokeText(word, r() * w, hh * (0.55 + r() * 0.35)); }
    g.globalAlpha = 1;
  }, [len / 120, 1]);
  box(parent, [len, h, 1], [(x0 + x1) / 2, y + h / 2, z], new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  box(parent, [len, 0.4, 1.4], [(x0 + x1) / 2, y + h + 0.2, z], M("#6a665e"));
};

// ---------------------------------------------------------------- fog banks
let FOGTEX: THREE.Texture | null = null;
const fogTex = () => FOGTEX ??= canvasTex(512, 256, (g, w, h) => {
  const n = noiseCanvas({ size: 512, seed: 77, dark: "#000000", light: "#ffffff", baseCells: 3, octaves: 5, contrast: 1.4 });
  g.drawImage(n, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < w * h; i++) {
    const x = i % w, y = Math.floor(i / w), v = img.data[i * 4] / 255;
    const edge = Math.min(1, y / (h * 0.3), (h - y) / (h * 0.3)); void x;
    const a = Math.max(0, Math.min(1, (v - 0.22) * 1.5)) * edge;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
});
/** layers of drifting fog: vertical sheets parallel to X at the given z's. level(f) 0..1 scales their opacity.
 *  `drift` = studs per frame the fog slides along -X (a moving train sees it stream past). */
export const fogSheets = (parent: THREE.Object3D, zs: number[], o: { y?: number; height?: number; width?: number; color?: string; opacity?: number; drift?: number; seed?: number }) => {
  const sheets = zs.map((z, i) => {
    const t = fogTex().clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set((o.width ?? 400) / 160, 1);
    const m = new THREE.MeshBasicMaterial({ map: t, color: o.color ?? "#b8c2cc", transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(o.width ?? 400, o.height ?? 40), m);
    p.position.set(0, (o.y ?? 0) + (o.height ?? 40) / 2 - 6, z); parent.add(p);
    return { t, m, phase: hash01(i, o.seed ?? 3), base: (o.opacity ?? 0.55) * (1 - i * 0.08) };
  });
  return (f: number, level: number) => {
    for (const s of sheets) {
      s.m.opacity = s.base * level;
      s.t.offset.x = s.phase + (f * (o.drift ?? 0.6)) / (o.width ?? 400) * s.t.repeat.x * (1 + s.phase * 0.4);
      s.m.visible = level > 0.01;
    }
  };
};

/** collects every light (and every glowing material) in a scene once, so a set can dim, flicker or kill them */
export const lightRig = (scene: THREE.Object3D) => {
  let lights: { l: THREE.Light; base: number }[] | null = null;
  const glows: { m: THREE.MeshStandardMaterial; base: number }[] = [];
  return (k: number) => {
    if (!lights) {
      lights = [];
      const seen = new Set<THREE.Material>();
      scene.traverse((o) => {
        const l = o as THREE.Light; if (l.isLight && !l.userData.keep) lights!.push({ l, base: l.intensity });
        const mm = (o as THREE.Mesh).material; const list = Array.isArray(mm) ? mm : mm ? [mm] : [];
        for (const m of list as THREE.MeshStandardMaterial[]) if (m.userData?.rig && !seen.has(m)) { seen.add(m); glows.push({ m, base: m.emissiveIntensity }); }
      });
    }
    for (const it of lights) it.l.intensity = it.base * k;
    for (const it of glows) it.m.emissiveIntensity = it.base * k;
  };
};
/** a flicker pattern: 1 with sudden short drops (pure function of f) */
export const flickerAt = (f: number, seed: number) => {
  const k = Math.floor(f / 2), h = hash01(k, seed);
  return h < 0.35 ? 0.05 + hash01(k, seed + 1) * 0.25 : h < 0.5 ? 0.6 : 1;
};

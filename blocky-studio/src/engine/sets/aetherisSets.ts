// "Aetheris": the floating sky city (High Aetheris and the Spire of Judgment), the Spire's arena with the Monolith of
// Resonance, and the Under-Silt slum below the clouds. Floors at y = 0, units are studs (a person is 5.2 tall).
// Every glyph and emblem here is drawn procedurally for this story.
import * as THREE from "three";
import { rng } from "../core/rng";
import { softDiscTexture } from "../tex/textures";
import type { Vfx } from "../vfx";
import { box, canvasTex, cyl, grime, halo, keyed, M } from "./trainKit";

const d2r = Math.PI / 180;
type Key = { f: number; v: number; ease?: string };

// ---------------------------------------------------------------- shared pieces
/** a column of made-up glyphs: stems, arcs, rings, bars and dots in a cell grid (white on transparent) */
export const glyphs = (g: CanvasRenderingContext2D, x: number, y: number, cell: number, n: number, seed: number, color = "#fff", lw = 0.09) => {
  const r = rng(seed);
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = cell * lw; g.lineCap = "round";
  for (let k = 0; k < n; k++) {
    const cx = x, cy = y + k * cell * 1.25, s = cell * 0.4;
    g.beginPath();
    const kind = Math.floor(r() * 6);
    if (kind === 0) { g.moveTo(cx, cy - s); g.lineTo(cx, cy + s); g.moveTo(cx - s, cy - s * 0.3); g.lineTo(cx + s, cy - s * 0.3); }
    else if (kind === 1) { g.arc(cx, cy, s * 0.8, Math.PI * 0.2, Math.PI * 1.8); g.moveTo(cx, cy - s); g.lineTo(cx, cy + s); }
    else if (kind === 2) { g.moveTo(cx - s, cy + s); g.lineTo(cx, cy - s); g.lineTo(cx + s, cy + s); g.moveTo(cx - s * 0.5, cy + s * 0.1); g.lineTo(cx + s * 0.5, cy + s * 0.1); }
    else if (kind === 3) { g.arc(cx, cy, s * 0.45, 0, Math.PI * 2); g.moveTo(cx - s, cy + s); g.lineTo(cx + s, cy + s); g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy - s); }
    else if (kind === 4) { g.moveTo(cx - s, cy - s); g.quadraticCurveTo(cx + s * 1.4, cy, cx - s, cy + s); g.moveTo(cx + s * 0.4, cy - s); g.lineTo(cx + s * 0.4, cy + s); }
    else { g.moveTo(cx, cy - s); g.lineTo(cx + s, cy); g.lineTo(cx, cy + s); g.lineTo(cx - s, cy); g.closePath(); }
    g.stroke();
    if (r() < 0.4) { g.beginPath(); g.arc(cx + s * 1.1, cy - s, cell * 0.06, 0, Math.PI * 2); g.fill(); }
  }
};

/** the city's emblem: a sun disc with a fan of feathers either side (drawn, for banners and crests) */
export const emblem = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string) => {
  g.fillStyle = color; g.strokeStyle = color; g.lineWidth = s * 0.05;
  g.beginPath(); g.arc(cx, cy, s * 0.22, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx, cy, s * 0.32, 0, Math.PI * 2); g.stroke();
  for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) {
    const a = (-30 + k * 22) * d2r, len = s * (0.62 - k * 0.07);
    g.save(); g.translate(cx + sd * s * 0.34, cy); g.rotate(sd * a); g.beginPath();
    g.ellipse(sd * len * 0.5, 0, len * 0.5, s * 0.055, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
};

export const marbleTex = (seed: number, base = "#f2efe8", vein = "rgba(120,120,135,0.35)") => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let k = 0; k < 14; k++) {
    g.strokeStyle = vein; g.lineWidth = 0.6 + r() * 1.8; g.beginPath();
    let x = r() * w, y = r() * h; g.moveTo(x, y);
    for (let j = 0; j < 12; j++) { x += (r() - 0.3) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); }
    g.stroke();
  }
  for (let k = 0; k < 5000; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)"; g.fillRect(r() * w, r() * h, 2, 2); }
});

let PUFF: THREE.Texture | null = null;
export const puff = () => (PUFF ??= softDiscTexture(128, 0.0));
/** a soft cloud made of a few overlapping discs */
export const cloud = (parent: THREE.Object3D, pos: [number, number, number], size: number, seed: number, color = "#e8e0dc", opacity = 0.7) => {
  const r = rng(seed), g = new THREE.Group();
  for (let k = 0; k < 7; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color, transparent: true, opacity: opacity * (0.6 + r() * 0.4), depthWrite: false, fog: true }));
    s.position.set((r() - 0.5) * size * 1.4, (r() - 0.5) * size * 0.25, (r() - 0.5) * size * 0.5);
    const k2 = size * (0.6 + r() * 0.6); s.scale.set(k2, k2 * 0.6, 1); g.add(s);
  }
  g.position.set(...pos); parent.add(g); return g;
};

/** a floating island: an upside-down cone of rock under a flat top, white towers with gold roofs on it */
export const island = (parent: THREE.Object3D, pos: [number, number, number], rad: number, seed: number, towers = 4) => {
  const r = rng(seed), g = new THREE.Group();
  const rock = new THREE.ConeGeometry(rad, rad * 1.6, 12, 6); rock.rotateX(Math.PI); rock.translate(0, -rad * 0.8, 0);
  const p = rock.getAttribute("position"), col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), k = 1 + (r() - 0.5) * 0.22 * (y < -0.05 ? 1 : 0);
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
    const t = Math.min(1, -y / (rad * 1.6)), c = new THREE.Color("#8a7a68").lerp(new THREE.Color("#3e3630"), t);
    col.push(c.r, c.g, c.b);
  }
  rock.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); rock.computeVertexNormals();
  g.add(new THREE.Mesh(rock, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.97, rad * 0.12, 24), M("#e8e2d4")); top.position.y = rad * 0.06; g.add(top);
  const white = M("#f4f1ea", { roughness: 0.6 }), gold = M("#d8b04a", { metalness: 0.6, roughness: 0.35, emissive: "#6a4a10", emissiveIntensity: 0.25 });
  for (let k = 0; k < towers; k++) {
    const a = r() * Math.PI * 2, d = r() * rad * 0.6, h = rad * (0.5 + r() * 1.1), tr = rad * (0.06 + r() * 0.07);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr * 1.1, h, 12), white); t.position.set(Math.sin(a) * d, h / 2 + rad * 0.12, Math.cos(a) * d); g.add(t);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(tr * 1.35, tr * 3, 12), gold); roof.position.set(t.position.x, h + rad * 0.12 + tr * 1.5, t.position.z); g.add(roof);
    if (r() < 0.5) { const dome = new THREE.Mesh(new THREE.SphereGeometry(tr * 2.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), white); dome.position.set(Math.sin(a + 1) * d * 0.7, rad * 0.12, Math.cos(a + 1) * d * 0.7); g.add(dome); }
  }
  // a thin waterfall off one edge
  if (r() < 0.6) { const a = r() * Math.PI * 2, w = new THREE.Mesh(new THREE.PlaneGeometry(rad * 0.08, rad * 2.2), new THREE.MeshBasicMaterial({ color: "#eaf4ff", transparent: true, opacity: 0.55, depthWrite: false, fog: true })); w.position.set(Math.sin(a) * rad * 0.98, -rad * 1.05, Math.cos(a) * rad * 0.98); w.rotation.y = a; g.add(w); }
  g.position.set(...pos); parent.add(g); return g;
};

/** the Spire of Judgment: a white needle with gold bands, glowing rings around it, its tip lost in a ring of cloud */
export const spire = (parent: THREE.Object3D, pos: [number, number, number], h: number, rad: number) => {
  const g = new THREE.Group(), white = new THREE.MeshStandardMaterial({ map: marbleTex(77), roughness: 0.45 });
  const gold = M("#e0b850", { metalness: 0.6, roughness: 0.3, emissive: "#8a6a20", emissiveIntensity: 0.4 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.25, rad, h, 8), white); body.position.y = h / 2; g.add(body);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.25, h * 0.12, 8), gold); tip.position.y = h + h * 0.06; g.add(tip);
  for (let k = 1; k < 6; k++) { const y = (h * k) / 6, rr = rad * (1 - (0.75 * k) / 6) * 1.04; const b = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h * 0.012, 8), gold); b.position.y = y; g.add(b); }
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd878").multiplyScalar(1.6), fog: true });
  for (const [y, R] of [[0.35, 3.2], [0.55, 2.4], [0.72, 1.8]] as const) { const ring = new THREE.Mesh(new THREE.TorusGeometry(rad * R, rad * 0.04, 6, 64), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = h * y; g.add(ring); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(rad * 2.2, rad * 2.6, rad * 0.8, 16), white); base.position.y = rad * 0.4; g.add(base);
  g.position.set(...pos); parent.add(g); return g;
};

/** High Aetheris seen from afar: islands all round, the Spire, gold rings in the sky and puffs of cloud */
export const skyline = (parent: THREE.Object3D, seed: number, dist: number, spirePos: [number, number, number], scale = 1) => {
  const r = rng(seed);
  for (let k = 0; k < 16; k++) {
    const a = r() * Math.PI * 2, d = dist * (0.8 + r() * 0.7), y = (40 + r() * 140) * scale;
    island(parent, [Math.sin(a) * d, y, Math.cos(a) * d], (18 + r() * 26) * scale, seed + k * 13, 2 + Math.floor(r() * 5));
  }
  spire(parent, spirePos, 420 * scale, 16 * scale);
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe090").multiplyScalar(1.3), fog: true, transparent: true, opacity: 0.85 });
  for (const [R, y] of [[dist * 0.7, 120 * scale], [dist * 1.05, 190 * scale]]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 1.6 * scale, 6, 128), ringM); ring.rotation.x = Math.PI / 2 + 0.05; ring.position.set(spirePos[0], y, spirePos[2]); parent.add(ring); }
  for (let k = 0; k < 26; k++) { const a = r() * Math.PI * 2, d = dist * (0.6 + r() * 0.9); cloud(parent, [Math.sin(a) * d, (20 + r() * 160) * scale, Math.cos(a) * d], (40 + r() * 60) * scale, seed + 400 + k, "#ece4dc", 0.6); }
};

/** winged figures gliding in circles far off, wings beating */
export const fliers = (n: number, centre: [number, number, number], rad: number, seed: number, size = 1, colors = ["#e8c25a", "#cfd6e0", "#f3ecd8"]): Vfx => {
  const r = rng(seed), g = new THREE.Group();
  const birds = Array.from({ length: n }, () => {
    const b = new THREE.Group(), m = M(colors[Math.floor(r() * colors.length)], { roughness: 0.6, side: THREE.DoubleSide });
    b.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.9, 3, 6).rotateX(Math.PI / 2), M("#f0e8dc")));
    const wings: THREE.Mesh[] = [];
    const ws = new THREE.Shape(); ws.moveTo(0, -0.3); ws.quadraticCurveTo(1.2, 0.2, 2.6, -0.1); ws.lineTo(2.2, -0.45); ws.quadraticCurveTo(1.1, -0.5, 0, 0.35); ws.closePath();
    for (const sx of [1, -1]) { const geo = new THREE.ShapeGeometry(ws); if (sx < 0) geo.scale(-1, 1, 1); geo.rotateX(-Math.PI / 2); const w = new THREE.Mesh(geo, m); b.add(w); wings.push(w); }
    b.scale.setScalar(size * (0.8 + r() * 0.5)); g.add(b);
    return { b, wings, a0: r() * Math.PI * 2, rr: rad * (0.5 + r() * 0.6), y: centre[1] + (r() - 0.5) * rad * 0.3, sp: (0.004 + r() * 0.004) * (r() < 0.5 ? 1 : -1), ph: r() * 6 };
  });
  return {
    object: g,
    update: (f) => {
      for (const q of birds) {
        const a = q.a0 + f * q.sp;
        q.b.position.set(centre[0] + Math.sin(a) * q.rr, q.y + Math.sin(f * 0.03 + q.ph) * 2, centre[2] + Math.cos(a) * q.rr);
        q.b.rotation.set(0, a + (q.sp > 0 ? Math.PI / 2 : -Math.PI / 2), 0);
        const beat = 0.25 + Math.sin(f * 0.35 + q.ph) * 0.5; q.wings[0].rotation.z = beat; q.wings[1].rotation.z = -beat;
      }
    },
  };
};

// ---------------------------------------------------------------- High Aetheris (establishing shots, character showcases)
export type SkyCityParams = { seed: number; platform: boolean; spire: [number, number, number]; cloudSea: number; fliers: number };
export const SKY_CITY_DEFAULTS: SkyCityParams = { seed: 3, platform: true, spire: [0, -60, -520], cloudSea: -40, fliers: 18 };
export const buildSkyCity = (scene: THREE.Scene, p: SkyCityParams): Vfx[] => {
  const fx: Vfx[] = [];
  // a sea of cloud below everything
  const sea = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#f6efe6"; g.fillRect(0, 0, w, h); const r = rng(p.seed);
    for (let k = 0; k < 500; k++) { const x = r() * w, y = r() * h, rad = 20 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() < 0.5 ? "255,255,255" : "214,200,196"; gr.addColorStop(0, `rgba(${c},0.5)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  }, [6, 6]);
  const seaM = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ map: sea, roughness: 1, color: "#ffffff" }));
  seaM.rotation.x = -Math.PI / 2; seaM.position.y = p.cloudSea; scene.add(seaM);
  const r = rng(p.seed + 1);
  for (let k = 0; k < 30; k++) cloud(scene, [(r() - 0.5) * 900, p.cloudSea + 6 + r() * 10, -120 - r() * 700], 50 + r() * 70, p.seed + k, "#e4dad4", 0.65);
  skyline(scene, p.seed, 520, p.spire, 1);
  // a close island under the platform, so the foreground is not floating on nothing
  if (p.platform) {
    const marble = new THREE.MeshStandardMaterial({ map: marbleTex(p.seed + 5), roughness: 0.5 });
    const gold = M("#d8b04a", { metalness: 0.6, roughness: 0.35 });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(16, 15, 1.2, 40), marble); floor.position.y = -0.6; floor.receiveShadow = true; scene.add(floor);
    const inlay = canvasTex(512, 512, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = "#d8b04a"; g.lineWidth = 8; for (const rr of [0.46, 0.4, 0.2]) { g.beginPath(); g.arc(w / 2, w / 2, w * rr, 0, Math.PI * 2); g.stroke(); } emblem(g, w / 2, w / 2, w * 0.3, "rgba(216,176,74,0.8)"); });
    const inl = new THREE.Mesh(new THREE.CircleGeometry(15, 48), new THREE.MeshStandardMaterial({ map: inlay, transparent: true, roughness: 0.4, metalness: 0.3 })); inl.rotation.x = -Math.PI / 2; inl.position.y = 0.01; inl.receiveShadow = true; scene.add(inl);
    // balustrade round the back half
    for (let k = 0; k <= 24; k++) {
      const a = (100 + (k / 24) * 160) * d2r, x = Math.sin(a) * 15.3, z = Math.cos(a) * 15.3;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.6, 8), marble); post.position.set(x, 1.3, z); post.castShadow = true; scene.add(post);
    }
    const rail = new THREE.Mesh(new THREE.TorusGeometry(15.3, 0.25, 6, 64, (160 * Math.PI) / 180), gold); rail.rotation.set(Math.PI / 2, 0, (100 - 90) * d2r + Math.PI); rail.position.y = 2.7; scene.add(rail);
    island(scene, [0, -2.3, -2], 18, p.seed + 99, 0).children.forEach((c, i) => { if (i > 1) c.visible = false; });
    for (const sx of [-1, 1]) { // two tall braziers either side
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 6, 10), gold); pole.position.set(sx * 11, 3, -8); pole.castShadow = true; scene.add(pole);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.6, 0.9, 14), gold); bowl.position.set(sx * 11, 6.3, -8); scene.add(bowl);
      halo(scene, [sx * 11, 7.0, -8], 2.6, "#ffb040", 0.7);
      const l = new THREE.PointLight("#ffc060", 30, 26, 2); l.position.set(sx * 11, 7.5, -8); scene.add(l);
    }
  }
  if (p.fliers > 0) { const f = fliers(p.fliers, [0, 70, -330], 170, p.seed + 7, 2.2); scene.add(f.object); fx.push(f); }
  return fx;
};

// ---------------------------------------------------------------- the Spire's arena and the Monolith of Resonance
// A round floor (r 34) with the Monolith at the centre; tiered stands from r 36 to 60 rise behind a wall; iron gates at +Z;
// the Arbiter's balcony at -Z (floor of the balcony at y = 11, z = -40).
export type ArenaParams = { seed: number; glow: number | Key[]; glowColor: string; gatesOpen: number | Key[]; skyline: boolean };
export const ARENA_DEFAULTS: ArenaParams = { seed: 11, glow: 0.35, glowColor: "#7fd8ff", gatesOpen: 0, skyline: true };
export const buildArena = (scene: THREE.Scene, p: ArenaParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed);
  const marble = new THREE.MeshStandardMaterial({ map: marbleTex(p.seed), roughness: 0.42 });
  const gold = M("#d8b04a", { metalness: 0.6, roughness: 0.32, emissive: "#5a4010", emissiveIntensity: 0.2 });
  // floor: marble with gold rings, a band of glyphs round the Monolith, rays out to the wall
  const floorTex = canvasTex(2048, 2048, (g, w) => {
    g.fillStyle = "#efe9de"; g.fillRect(0, 0, w, w);
    const c = w / 2, u = w / 68; // 68 studs across
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; g.strokeStyle = "rgba(160,140,110,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(c + Math.sin(a) * 9 * u, c + Math.cos(a) * 9 * u); g.lineTo(c + Math.sin(a) * 34 * u, c + Math.cos(a) * 34 * u); g.stroke(); }
    g.strokeStyle = "#c8a040"; for (const [rr, lw] of [[33.5, 14], [24, 8], [12, 10], [8, 6]] as const) { g.lineWidth = lw; g.beginPath(); g.arc(c, c, rr * u, 0, Math.PI * 2); g.stroke(); }
    const r2 = rng(p.seed + 3); for (let k = 0; k < 2000; k++) { g.fillStyle = r2() < 0.5 ? "rgba(0,0,0,0.03)" : "rgba(255,255,255,0.05)"; g.fillRect(r2() * w, r2() * w, 3, 3); }
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(36, 72), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // the glyph ring on the floor (lights with the Monolith)
  const ringTex = canvasTex(1024, 1024, (g, w) => {
    g.clearRect(0, 0, w, w); const c = w / 2;
    g.strokeStyle = "#fff"; g.lineWidth = 6; for (const rr of [0.47, 0.36]) { g.beginPath(); g.arc(c, c, w * rr, 0, Math.PI * 2); g.stroke(); }
    for (let k = 0; k < 28; k++) { g.save(); g.translate(c, c); g.rotate((k / 28) * Math.PI * 2); glyphs(g, 0, -w * 0.415, w * 0.06, 1, p.seed * 31 + k); g.restore(); }
  }, [1, 1], false);
  const glowCol = new THREE.Color(p.glowColor);
  const ringM = new THREE.MeshBasicMaterial({ map: ringTex, color: glowCol.clone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), ringM); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; scene.add(ring);
  // the Monolith: a tapering four-sided pillar of white obsidian, glyph columns on every face, a gold cap
  const H = 28, plinth = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.5, 0.5, 4), marble); plinth.rotation.y = Math.PI / 4; plinth.position.y = 0.25; plinth.castShadow = plinth.receiveShadow = true; scene.add(plinth);
  const runeTex = canvasTex(1024, 2048, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) glyphs(g, (f + 0.25 + c * 0.25) * (w / 4), 120, w / 18, 22, p.seed * 7 + f * 3 + c, "#fff", 0.1);
    g.fillStyle = "#fff"; for (let f = 0; f < 4; f++) { g.fillRect(f * (w / 4) + 8, 0, 6, h); }
  }, [1, 1], false);
  const stone = canvasTex(1024, 2048, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#dfe3ec"); gr.addColorStop(1, "#b8bcca"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r3 = rng(p.seed + 9); for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(110,115,140,${0.15 + r3() * 0.2})`; g.lineWidth = 1 + r3() * 3; g.beginPath(); let x = r3() * w, y = r3() * h; g.moveTo(x, y); for (let j = 0; j < 10; j++) { x += (r3() - 0.5) * 90; y += r3() * 120; g.lineTo(x, y); } g.stroke(); }
  });
  const monoM = new THREE.MeshStandardMaterial({ map: stone, roughness: 0.16, metalness: 0.05, emissive: glowCol.clone(), emissiveMap: runeTex, emissiveIntensity: 0.4 });
  const mono = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 3.3, H, 4, 1), monoM); mono.rotation.y = Math.PI / 4; mono.position.y = 0.5 + H / 2; mono.castShadow = true; mono.receiveShadow = true; scene.add(mono);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3.4, 4), gold); cap.rotation.y = Math.PI / 4; cap.position.y = 0.5 + H + 1.7; scene.add(cap);
  const capGlow = halo(scene, [0, 0.5 + H + 2, 0], 10, p.glowColor, 0.6);
  const monoLight = new THREE.PointLight(glowCol.clone(), 0, 30, 2); monoLight.position.set(0, 8.5, 3.4); scene.add(monoLight);
  fx.push({ object: new THREE.Group(), update: (f) => {
    const v = typeof p.glow === "number" ? p.glow : keyed(p.glow, f, 0.35);
    const flick = 1 + 0.06 * Math.sin(f * 0.9) * Math.min(1, v);
    monoM.emissiveIntensity = (0.2 + v * 1.3) * flick; ringM.opacity = Math.min(1, 0.15 + v * 0.9); ringM.color.copy(glowCol).multiplyScalar(0.6 + v * 1.4);
    capGlow.material.opacity = Math.min(1, 0.2 + v); monoLight.intensity = v * 6;
  } });
  // the arena wall and the tiered stands, with a gap for the gates at +Z
  const gap = 12 * d2r, a0 = gap, aL = Math.PI * 2 - 2 * gap;
  const wallM = new THREE.MeshStandardMaterial({ map: marbleTex(p.seed + 2, "#e6dfd0"), roughness: 0.5, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(35, 35, 3, 96, 1, true, a0, aL), wallM); wall.position.y = 1.5; wall.receiveShadow = true; scene.add(wall);
  const wallTop = new THREE.Mesh(new THREE.CylinderGeometry(35.6, 35.6, 0.4, 96, 1, true, a0, aL), gold); wallTop.position.y = 3.1; scene.add(wallTop);
  const wallCap = new THREE.Mesh(new THREE.RingGeometry(34.8, 36, 96, 1, a0 - Math.PI / 2, aL), gold); wallCap.rotation.x = -Math.PI / 2; wallCap.position.y = 3.3; scene.add(wallCap);
  for (let t = 0; t < 8; t++) {
    const rin = 36 + t * 3, hgt = (t + 1) * 1.6;
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(rin, rin, 1.6, 96, 1, true, a0, aL), wallM); riser.position.y = hgt - 0.8; riser.receiveShadow = true; scene.add(riser);
    const top = new THREE.Mesh(new THREE.RingGeometry(rin, rin + 3, 96, 1, a0 - Math.PI / 2, aL), marble); top.rotation.x = -Math.PI / 2; top.position.y = hgt; top.receiveShadow = true; scene.add(top);
    if (t % 2 === 1) { const band = new THREE.Mesh(new THREE.CylinderGeometry(rin + 0.02, rin + 0.02, 0.18, 96, 1, true, a0, aL), gold); band.position.y = hgt - 0.1; scene.add(band); }
  }
  const back = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 18, 96, 1, true, a0, aL), wallM); back.position.y = 9; scene.add(back);
  // columns along the top of the stands
  for (let k = 0; k < 28; k++) {
    const a = a0 + (k / 27) * aL, x = Math.sin(a) * 60.5, z = Math.cos(a) * 60.5;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 10, 12), marble); col.position.set(x, 23, z); col.castShadow = true; scene.add(col);
    const capi = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 2.6), gold); capi.position.set(x, 28.4, z); capi.rotation.y = a; scene.add(capi);
  }
  // banners on the wall: white cloth, the gold emblem
  const banTex = canvasTex(256, 640, (g, w, h) => { g.fillStyle = "#f6f2ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#d8b04a"; g.fillRect(0, 0, w, 24); g.fillRect(0, h - 40, w, 14); emblem(g, w / 2, h * 0.36, w * 0.9, "#d0a040"); g.beginPath(); g.moveTo(0, h); g.lineTo(w / 2, h - 60); g.lineTo(w, h); g.fillStyle = "rgba(0,0,0,0)"; grime(g, w, h, 4, 0.2, false); });
  const banM = new THREE.MeshStandardMaterial({ map: banTex, roughness: 0.85, side: THREE.DoubleSide });
  for (let k = 0; k < 10; k++) {
    const a = a0 + ((k + 0.5) / 10) * aL, x = Math.sin(a) * 34.9, z = Math.cos(a) * 34.9;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 8), banM); b.position.set(x, 7.5, z); b.rotation.y = a + Math.PI; scene.add(b);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.8, 6), gold); rod.rotation.z = Math.PI / 2; rod.rotation.y = a; rod.position.set(x, 11.5, z); scene.add(rod);
  }
  // the iron gates at +Z in a tall stone arch
  const iron = M("#2e3036", { metalness: 0.55, roughness: 0.45 });
  const barsTex = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#3a3d44"; for (let x = 8; x < w; x += 32) g.fillRect(x, 0, 12, h); for (const y of [20, h * 0.35, h * 0.68, h - 30]) g.fillRect(0, y, w, 16); g.fillStyle = "#c8a040"; for (let x = 14; x < w; x += 32) { g.beginPath(); g.moveTo(x - 8, 20); g.lineTo(x + 2, 0); g.lineTo(x + 12, 20); g.fill(); } }, [1, 1]);
  const doorM = new THREE.MeshStandardMaterial({ map: barsTex, transparent: true, alphaTest: 0.5, metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide });
  const hinges: [THREE.Group, number][] = [];
  for (const sx of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(sx * 7, 0, 35.2);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(7, 11), doorM); door.position.set(-sx * 3.5, 5.5, 0); door.castShadow = true; hinge.add(door);
    scene.add(hinge); hinges.push([hinge, sx]);
    box(scene, [3, 18, 4], [sx * 8.5, 9, 35.5], wallM);
    box(scene, [3.4, 0.8, 4.4], [sx * 8.5, 18.4, 35.5], gold);
  }
  fx.push({ object: new THREE.Group(), update: (f) => { const o = typeof p.gatesOpen === "number" ? p.gatesOpen : keyed(p.gatesOpen, f, 0); for (const [h, sx] of hinges) h.rotation.y = sx * -o * 1.4; } });
  box(scene, [20, 4, 4], [0, 20, 35.5], wallM);
  const crest = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { g.fillStyle = "#e8e0cc"; g.fillRect(0, 0, w, w); emblem(g, w / 2, w / 2, w * 0.85, "#c89830"); }), roughness: 0.5, metalness: 0.2 }));
  crest.position.set(0, 20, 33.4); crest.rotation.y = Math.PI; scene.add(crest);
  box(scene, [14, 0.3, 6], [0, 0.15, 38], iron, { cast: false });
  // the Arbiter's balcony at -Z: a platform over the stands, gold rail, a canopy on four columns, a throne
  const bz = -40, by = 11;
  box(scene, [14, 1, 9], [0, by - 0.5, bz], marble);
  box(scene, [14.4, 0.4, 9.4], [0, by - 1.1, bz], gold);
  for (const sx of [-1, 1]) box(scene, [0.3, 1.4, 9], [sx * 7, by + 0.7, bz], gold);
  box(scene, [14, 1.4, 0.3], [0, by + 0.7, bz + 4.5], gold);
  for (const [x, z] of [[-6.4, bz + 3.8], [6.4, bz + 3.8], [-6.4, bz - 4], [6.4, bz - 4]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 9, 12), marble); c.position.set(x, by + 4.5, z); c.castShadow = true; scene.add(c); }
  box(scene, [15, 0.8, 10], [0, by + 9.2, bz], gold);
  const canopyTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#7a1420"; g.fillRect(0, 0, w, h); g.fillStyle = "#d8b04a"; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h - 30); g.lineTo(x + 32, h); g.fill(); } });
  box(scene, [15.2, 2.2, 0.2], [0, by + 7.9, bz + 5.05], new THREE.MeshStandardMaterial({ map: canopyTex, roughness: 0.8 }));
  box(scene, [3, 6, 1], [0, by + 3, bz - 3.6], gold); box(scene, [3.2, 1.4, 2.8], [0, by + 0.7, bz - 2.6], gold);
  // braziers on the wall either side of the balcony and the gates
  for (const a of [150, 210, 30, 330]) {
    const x = Math.sin(a * d2r) * 33.6, z = Math.cos(a * d2r) * 33.6;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.5, 0.9, 12), gold); bowl.position.set(x, 3.9, z); scene.add(bowl);
    halo(scene, [x, 4.8, z], 4.2, "#ffc860", 1.3);
  }
  if (p.skyline) skyline(scene, p.seed + 50, 520, [-80, -80, -620], 1);
  void r;
  return fx;
};

// ---------------------------------------------------------------- the Under-Silt
// A narrow street along Z (x -9..9) between rusted walls, from z = +30 to the smelting pit at z = -70. Pipes, gears,
// lanterns, crates, ash falling; overhead, the underside of the floating districts shuts out the sky.
export type SiltParams = { seed: number; ash: number; lanterns: number; pit: boolean; ceiling: boolean; crates: boolean };
export const SILT_DEFAULTS: SiltParams = { seed: 21, ash: 1, lanterns: 1, pit: true, ceiling: true, crates: true };
export const cobbles = (seed: number) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#2a2624"; g.fillRect(0, 0, w, h);
  const r = rng(seed), s = 42;
  for (let y = 0; y < h + s; y += s * 0.82) for (let x = (Math.round(y / (s * 0.82)) % 2) * s * 0.5 - s; x < w + s; x += s) {
    const cx = x + (r() - 0.5) * 6, cy = y + (r() - 0.5) * 6, l = 58 + r() * 28;
    const gr = g.createRadialGradient(cx - 6, cy - 8, 2, cx, cy, s * 0.55); gr.addColorStop(0, `rgb(${l + 22},${l + 16},${l + 10})`); gr.addColorStop(1, `rgb(${l - 12},${l - 16},${l - 20})`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, s * 0.46, s * 0.36, (r() - 0.5) * 0.4, 0, Math.PI * 2); g.fill();
  }
  for (let k = 0; k < 160; k++) { const x = r() * w, y = r() * h, rad = 6 + r() * 30, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(150,145,140,0.35)"); gr.addColorStop(1, "rgba(150,145,140,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); } // ash dust
}, [1, 1]);
export const rustWall = (seed: number, lit: number) => canvasTex(512, 1024, (g, w, h) => {
  const r = rng(seed);
  // brick lower third, corrugated rusted sheet above, a few small windows
  g.fillStyle = "#3e2e26"; g.fillRect(0, h * 0.66, w, h * 0.34);
  for (let y = h * 0.66; y < h; y += 22) for (let x = (Math.floor(y / 22) % 2) * 24 - 24; x < w; x += 48) { const l = 60 + r() * 30; g.fillStyle = `rgb(${l + 30},${l},${l - 14})`; g.fillRect(x + 2, y + 2, 44, 18); }
  for (let x = 0; x < w; x += 16) { const l = 70 + r() * 25; const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, `rgb(${l + 40},${l + 10},${l - 20})`); gr.addColorStop(0.5, `rgb(${l + 70},${l + 30},${l - 5})`); gr.addColorStop(1, `rgb(${l + 20},${l},${l - 25})`); g.fillStyle = gr; g.fillRect(x, 0, 16, h * 0.66); }
  for (let k = 0; k < 60; k++) { const x = r() * w, y = r() * h * 0.66, rad = 10 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${120 + r() * 60},${50 + r() * 20},20,0.45)`); gr.addColorStop(1, "rgba(120,50,20,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let k = 0; k < 4; k++) { const x = 40 + r() * (w - 120), y = 80 + r() * (h * 0.5); g.fillStyle = "#16120f"; g.fillRect(x - 6, y - 6, 72, 64); g.fillStyle = r() < lit ? "#f0a050" : "#2a2420"; g.fillRect(x, y, 60, 52); g.fillStyle = "#16120f"; g.fillRect(x + 28, y, 4, 52); g.fillRect(x, y + 24, 60, 4); }
  grime(g, w, h, seed, 1.6);
});
export const crateTex = (seed: number) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = "#7a5c3a"; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.15})`; g.fillRect(0, y, w, 3); }
  g.strokeStyle = "#4a3420"; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.beginPath(); g.moveTo(18, 18); g.lineTo(w - 18, h - 18); g.stroke();
  grime(g, w, h, seed, 1.2, false);
});
export const buildSilt = (scene: THREE.Scene, p: SiltParams): Vfx[] => {
  const fx: Vfx[] = [], r = rng(p.seed);
  const ground = cobbles(p.seed); ground.repeat.set(4, 24);
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(26, 160), new THREE.MeshStandardMaterial({ map: ground, roughness: 0.95 }));
  gm.rotation.x = -Math.PI / 2; gm.position.z = -30; gm.receiveShadow = true; scene.add(gm);
  // gutters along both walls
  for (const sx of [-1, 1]) box(scene, [1, 0.3, 160], [sx * 8.6, 0.1, -30], M("#1c1816", { roughness: 0.6, metalness: 0.2 }), { cast: false });
  // buildings both sides: blocks of different heights and depths
  const rust = M("#7a4a2a", { roughness: 0.7, metalness: 0.35 }), rustDark = M("#4a3022", { roughness: 0.8, metalness: 0.3 }), black = M("#1a1614", { roughness: 0.7, metalness: 0.4 });
  for (const sx of [-1, 1]) {
    let z = 34;
    while (z > -100) {
      const len = 10 + r() * 10, hh = 18 + r() * 16, depth = 6 + r() * 4, inset = r() * 1.2;
      const wt = rustWall(p.seed + Math.round(z) * 7 + sx, 0.35); wt.repeat.set(Math.max(1, Math.round(len / 10)), 1);
      box(scene, [depth, hh, len - 0.4], [sx * (9.5 + depth / 2 + inset), hh / 2, z - len / 2], new THREE.MeshStandardMaterial({ map: wt, roughness: 0.85, metalness: 0.15 }));
      box(scene, [depth + 0.6, 0.6, len], [sx * (9.5 + depth / 2 + inset), hh + 0.3, z - len / 2], rustDark);
      // a balcony or a walkway now and then
      if (r() < 0.45) { box(scene, [2.2, 0.25, len * 0.6], [sx * (9.3 + inset - 1.1), 9 + r() * 4, z - len / 2], black); }
      z -= len;
    }
    // pipes along the wall: two runs, flanges, a few verticals coming down
    for (const [y, rad] of [[7.2, 0.55], [12.5, 0.8]] as const) {
      cyl(scene, rad, 140, [sx * 9.2, y, -32], "z", rust, 14);
      for (let zz = 30; zz > -100; zz -= 9) cyl(scene, rad * 1.25, 0.5, [sx * 9.2, y, zz], "z", rustDark, 14);
    }
    for (let k = 0; k < 6; k++) { const zz = 22 - k * 19 - r() * 6; cyl(scene, 0.35, 7.2, [sx * 9.15, 3.6, zz], "y", rust, 10); cyl(scene, 0.5, 0.6, [sx * 9.15, 0.3, zz], "y", rustDark, 10); }
  }
  // pipes crossing overhead, sagging cables
  for (let k = 0; k < 4; k++) { const zz = 18 - k * 26; cyl(scene, 0.7, 20, [0, 15 + r() * 4, zz], "x", rust, 14); }
  for (let k = 0; k < 6; k++) {
    const zz = 26 - k * 17, y = 17 + r() * 3, pts = [] as THREE.Vector3[];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(-9.3 + u * 18.6, y - Math.sin(u * Math.PI) * 2.2, zz + (r() - 0.5) * 0.4)); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.07, 5), black); scene.add(tube);
  }
  // gears on the walls, turning slowly
  const gearGeo = (R: number) => {
    const s = new THREE.Shape(), teeth = Math.round(R * 6);
    for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? R : R * 1.14; const a2 = a + Math.PI / (teeth * 2); if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); s.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr); }
    const hole = new THREE.Path(); hole.absarc(0, 0, R * 0.25, 0, Math.PI * 2, true); s.holes.push(hole);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2, h2 = new THREE.Path(); h2.absarc(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, R * 0.16, 0, Math.PI * 2, true); s.holes.push(h2); }
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 10 });
  };
  const gears: { m: THREE.Mesh; w: number }[] = [];
  for (const [sx, z, y, R] of [[1, 8, 9, 3.6], [1, 2.5, 13.5, 2.2], [-1, -14, 10, 4.4], [-1, -21, 15.5, 2.6], [1, -40, 11, 3.8], [-1, -55, 9.5, 3.2]] as const) {
    const m = new THREE.Mesh(gearGeo(R), r() < 0.5 ? rust : rustDark); m.position.set(sx * 9.4, y, z); m.rotation.y = sx * -Math.PI / 2; m.castShadow = true; scene.add(m);
    gears.push({ m, w: (R < 3 ? 0.012 : -0.007) * (sx > 0 ? 1 : -1) });
  }
  fx.push({ object: new THREE.Group(), update: (f) => { for (const q of gears) q.m.rotation.z = f * q.w; } });
  // lanterns on wall brackets, warm; only a few carry real lights
  let lights = 0;
  for (let k = 0; k < 9; k++) {
    const sx = k % 2 ? 1 : -1, z = 24 - k * 12, y = 8.2;
    box(scene, [1.6, 0.15, 0.15], [sx * 8.4, y + 1.3, z], black);
    const cage = new THREE.Group(); cage.position.set(sx * 7.7, y, z);
    for (const [bx, bz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) box(cage, [0.08, 1.1, 0.08], [bx, 0, bz], black);
    box(cage, [0.9, 0.15, 0.9], [0, 0.6, 0], black); box(cage, [0.8, 0.12, 0.8], [0, -0.58, 0], black);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.62), new THREE.MeshStandardMaterial({ color: "#ffd8a0", emissive: "#ff9a40", emissiveIntensity: 2.6 * p.lanterns })); cage.add(glass);
    scene.add(cage);
    if (p.lanterns > 0) { halo(scene, [sx * 7.7, y, z], 3.4, "#ffa050", 0.9 * p.lanterns); if (lights < 4 && k % 2 === 0) { const l = new THREE.PointLight("#ff9a48", 22 * p.lanterns, 18, 1.8); l.position.set(sx * 6.9, y, z); scene.add(l); lights++; } }
  }
  // crates, sacks of ore and a hand cart along the walls
  if (p.crates) {
    const cm = new THREE.MeshStandardMaterial({ map: crateTex(p.seed), roughness: 0.9 });
    const stacks: [number, number, number][] = [[-6.6, 10, 3], [-6.4, 6.6, 2], [6.8, -3, 3], [6.2, -6.4, 1], [-6.8, -26, 2], [6.6, -38, 3]];
    for (const [x, z, n] of stacks) for (let k = 0; k < n; k++) box(scene, [2.4, 2.2, 2.4], [x + (r() - 0.5) * 0.3, 1.1 + Math.floor(k / 2) * 2.2, z + (k % 2) * 2.5], cm, { rot: [0, (r() - 0.5) * 0.3, 0] });
    const ore = M("#3a3634", { roughness: 0.9, flatShading: true }), oreRed = M("#6a3a2a", { roughness: 0.9, flatShading: true });
    for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + r() * 0.35, 0), r() < 0.3 ? oreRed : ore); m.position.set(5.6 + r() * 2.2, 0.3, 4 + r() * 3); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; scene.add(m); }
    // the cart
    box(scene, [2.6, 1.2, 3.8], [3.6, 1.5, 8], M("#5a4030")); for (const sx of [-1, 1]) { cyl(scene, 0.7, 0.25, [3.6 + sx * 1.45, 0.7, 7.2], "x", black, 14); }
    box(scene, [0.15, 0.15, 3], [3.6, 1.2, 11.2], M("#5a4030"));
  }
  // the smelting pit at the far end: an orange glow in a stone ring, a chimney
  if (p.pit) {
    const pz = -72;
    const pit = new THREE.Mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff7a20").multiplyScalar(2.2) })); pit.rotation.x = -Math.PI / 2; pit.position.set(0, 0.05, pz); scene.add(pit);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(5.3, 0.8, 8, 32), M("#3a3230", { roughness: 1 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.3, pz); scene.add(rim);
    halo(scene, [0, 2.5, pz], 22, "#ff7020", 1.2);
    const l = new THREE.PointLight("#ff7a30", 160, 60, 1.6); l.position.set(0, 4, pz); scene.add(l);
    box(scene, [6, 40, 6], [0, 20, pz - 12], M("#3a2a22"));
  }
  // overhead: the underside of the districts above, dark rock with specks of light, and a pale crack of sky
  if (p.ceiling) {
    const under = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = "#1e1a18"; g.fillRect(0, 0, w, h); const r2 = rng(p.seed + 5); for (let k = 0; k < 400; k++) { const x = r2() * w, y = r2() * h, rad = 20 + r2() * 80, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${50 + r2() * 30},${44 + r2() * 20},${38},0.6)`); gr.addColorStop(1, "rgba(40,34,30,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); } for (let k = 0; k < 160; k++) { g.fillStyle = r2() < 0.7 ? "#ffb060" : "#ffe0a0"; g.fillRect(r2() * w, r2() * h, 3, 3); } }, [3, 3]);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshBasicMaterial({ map: under, fog: true, color: "#b0a090" })); c.rotation.x = Math.PI / 2; c.position.y = 90; scene.add(c);
  }
  // falling ash: soft grey flakes drifting down through the street
  if (p.ash > 0) {
    const n = Math.round(900 * p.ash), pos = new Float32Array(n * 3), base: number[] = [];
    for (let i = 0; i < n; i++) base.push((r() - 0.5) * 22, r() * 26, 30 - r() * 110, 0.02 + r() * 0.035, r() * 6);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: puff(), color: "#b8b2aa", size: 0.22, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true }));
    pts.frustumCulled = false;
    fx.push({ object: pts, update: (f) => {
      for (let i = 0; i < n; i++) { const [x, y, z, v, ph] = base.slice(i * 5, i * 5 + 5); pos[i * 3] = x + Math.sin(f * 0.02 + ph) * 0.8; pos[i * 3 + 1] = ((((y - v * f) % 26) + 26) % 26); pos[i * 3 + 2] = z + Math.cos(f * 0.015 + ph) * 0.5; }
      geo.attributes.position.needsUpdate = true;
    } });
  }
  // drips from the pipes
  const drips = new THREE.Group(), dm = new THREE.MeshBasicMaterial({ color: "#b8c8d0", transparent: true, opacity: 0.8 }), dl: { m: THREE.Mesh; y0: number; ph: number }[] = [];
  for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), dm); m.scale.y = 2.5; const sx = r() < 0.5 ? -1 : 1, y0 = r() < 0.5 ? 6.6 : 11.7; m.position.set(sx * 8.7, y0, 20 - r() * 80); drips.add(m); dl.push({ m, y0, ph: Math.floor(r() * 40) }); }
  fx.push({ object: drips, update: (f) => { for (const q of dl) { const t = ((f + q.ph) % 40) / 40, fall = Math.max(0, t - 0.4) / 0.6; q.m.position.y = q.y0 - fall * fall * q.y0; q.m.visible = q.m.position.y > 0.05; } } });
  return fx;
};

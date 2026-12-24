// Effects for "Rocky" (and "The Last Train"): comic hit bursts, thrown paper balls, flat text labels (notes, boards,
// calendars), full-screen fades and flashes, anime speed lines. All are pure functions of the frame.
import * as THREE from "three";
import { vfx } from "./index";
import { hash01, rng } from "../core/rng";
import { HAND_PROPS } from "../programs/reel";   // read only when a shot is built, so the import cycle is harmless

const d2r = Math.PI / 180;
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return { c, g: c.getContext("2d")! }; };
const key = (keys: { f: number; v: number }[] | undefined, f: number, def = 0) => {
  if (!keys?.length) return def;
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) { const a = keys[i - 1], b = keys[i]; return a.v + (b.v - a.v) * ((f - a.f) / Math.max(1e-6, b.f - a.f)); }
  return keys[keys.length - 1].v;
};

// ---------------------------------------------------------------- impact: a comic hit
let BURST: THREE.Texture | null = null, RING: THREE.Texture | null = null;
const burstTex = () => BURST ??= (() => {
  const { c, g } = canvas(256, 256), r = rng(9);
  g.translate(128, 128);
  g.beginPath();
  const n = 14;
  for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rad = i % 2 ? 50 + r() * 20 : 112 + r() * 14; g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  g.closePath(); g.fillStyle = "#ffffff"; g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const ringTex = () => RING ??= (() => {
  const { c, g } = canvas(256, 256);
  g.strokeStyle = "#ffffff"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const wordTex = (text: string, fill: string) => {
  const { c, g } = canvas(512, 256);
  g.font = "900 150px Poppins, Arial Black, Impact, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = "#111"; g.strokeText(text, 256, 132);
  g.fillStyle = fill; g.fillText(text, 256, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
vfx.add("impact", (p, seed) => {
  const g = new THREE.Group(), start = p.start ?? 0, size = p.size ?? 3, color = new THREE.Color(p.color ?? "#fff2a0");
  g.position.set(...((p.pos ?? [0, 4, 0]) as [number, number, number]));
  const sp = (map: THREE.Texture, c: THREE.Color, add = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: c, transparent: true, depthWrite: false, depthTest: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); s.renderOrder = 50; g.add(s); return s; };
  const burst = sp(burstTex(), color), core = sp(burstTex(), new THREE.Color("#ffffff")), ring = sp(ringTex(), new THREE.Color("#ffffff"));
  const word = p.text ? sp(wordTex(p.text, p.textColor ?? "#ffd21a"), new THREE.Color("#ffffff"), false) : null;
  const r = rng(seed), shards = Array.from({ length: 9 }, () => { const s = sp(burstTex(), color); return { s, a: r() * Math.PI * 2, v: 0.25 + r() * 0.35, k: 0.12 + r() * 0.12 }; });
  const light = new THREE.PointLight("#fff0c0", 0, 18, 2); g.add(light);
  return { object: g, update: (f) => {
    const t = f - start, on = t >= 0 && t < 14;
    g.visible = on;
    if (!on) { light.intensity = 0; return; }
    const pop = t < 3 ? 0.4 + (t / 3) * 0.9 : 1.3 - (t - 3) * 0.02, fadeK = Math.max(0, 1 - Math.max(0, t - 3) / 7);
    burst.scale.setScalar(size * pop); (burst.material as THREE.SpriteMaterial).opacity = fadeK; burst.material.rotation = hash01(seed, 3) * 6;
    core.scale.setScalar(size * pop * 0.45); (core.material as THREE.SpriteMaterial).opacity = fadeK;
    ring.scale.setScalar(size * (0.5 + t * 0.28)); (ring.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - t / 9) * 0.8;
    for (const s of shards) { const d = t * s.v * size * 0.5; s.s.position.set(Math.cos(s.a) * d, Math.sin(s.a) * d, 0); s.s.scale.setScalar(size * s.k * (1 - t / 14)); (s.s.material as THREE.SpriteMaterial).opacity = fadeK; }
    if (word) { const wp = t < 2 ? 0.5 + t * 0.35 : 1.2; word.scale.set(size * 1.3 * wp, size * 0.65 * wp, 1); word.position.set(size * 0.5, size * 0.55 + t * 0.03, 0); (word.material as THREE.SpriteMaterial).opacity = t < 11 ? 1 : Math.max(0, 1 - (t - 11) / 3); }
    light.intensity = 60 * fadeK;
  } };
});

// ---------------------------------------------------------------- paper balls thrown at someone
vfx.add("paperBalls", (p, seed) => {
  const g = new THREE.Group(), r = rng(seed);
  const from = (p.from ?? [0, 5, 0]) as [number, number, number], to = (p.to ?? [0, 4, 6]) as [number, number, number];
  const starts: number[] = p.starts ?? [0, 8, 16], flight = p.flight ?? 12, apex = p.apex ?? 2.2, floorY = p.floor ?? 0;
  const mat = new THREE.MeshStandardMaterial({ color: "#f4f2ea", roughness: 0.95, flatShading: true });
  const balls = starts.map((s) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(p.size ?? 0.3, 1), mat); m.castShadow = true; g.add(m);
    const jit: [number, number, number] = [(r() - 0.5) * 1.6, (r() - 0.5) * 1.0, (r() - 0.5) * 1.6];
    const rest: [number, number, number] = [to[0] + jit[0] * 1.5 + (r() - 0.5) * 2, floorY + 0.3, to[2] + jit[2] * 1.5 + 1 + r() * 2];
    return { m, s, jit, rest, spin: [r() * 0.5, r() * 0.5] };
  });
  return { object: g, update: (f) => {
    for (const b of balls) {
      const t = f - b.s;
      if (t < 0) { b.m.visible = false; continue; }
      b.m.visible = true;
      const hit: [number, number, number] = [to[0] + b.jit[0], to[1] + b.jit[1], to[2] + b.jit[2]];
      if (t <= flight) {
        const u = t / flight;
        b.m.position.set(from[0] + (hit[0] - from[0]) * u, from[1] + (hit[1] - from[1]) * u + apex * 4 * u * (1 - u), from[2] + (hit[2] - from[2]) * u);
      } else { // bounce off and drop to the floor
        const u = Math.min(1, (t - flight) / 14);
        b.m.position.set(hit[0] + (b.rest[0] - hit[0]) * u, hit[1] + (b.rest[1] - hit[1]) * u + 1.2 * 4 * u * (1 - u), hit[2] + (b.rest[2] - hit[2]) * u);
      }
      b.m.rotation.set(t * b.spin[0], t * b.spin[1], 0);
    }
  } };
});

// ---------------------------------------------------------------- a flat label: notes, chalk, posters, calendars
const FONTS: Record<string, string> = { bold: "900 {px}px Poppins, Arial Black, Arial", hand: "italic 700 {px}px 'Comic Sans MS', 'Segoe Print', cursive, Arial", chalk: "700 {px}px 'Comic Sans MS', cursive, Arial", plain: "600 {px}px Arial" };
vfx.add("label", (p) => {
  const W = p.res ?? 1024, size = (p.size ?? [4, 2]) as [number, number], H = Math.round((W * size[1]) / size[0]);
  const { c, g } = canvas(W, H);
  const lines: string[] = p.lines ?? [p.text ?? ""];
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const draw = (reveal: number) => {
    g.clearRect(0, 0, W, H);
    if (p.bg) { g.fillStyle = p.bg; g.fillRect(0, 0, W, H); }
    if (p.border) { g.strokeStyle = p.border; g.lineWidth = H * 0.04; g.strokeRect(H * 0.03, H * 0.03, W - H * 0.06, H - H * 0.06); }
    const lh = H / (lines.length + 0.5), px = Math.min(lh * 0.8, (W * 1.7) / Math.max(...lines.map((l) => l.length), 1)) * (p.scaleText ?? 1);
    g.font = (FONTS[p.font ?? "bold"] ?? FONTS.bold).replace("{px}", String(Math.round(px)));
    g.textAlign = p.align ?? "center"; g.textBaseline = "middle"; g.fillStyle = p.color ?? "#111";
    const total = lines.join("").length; let left = Math.floor(total * reveal);
    lines.forEach((l, i) => {
      const s = l.slice(0, Math.max(0, left)); left -= l.length;
      const x = p.align === "left" ? W * 0.05 : W / 2, y = lh * (i + 0.75);
      g.save(); g.translate(x, y); g.rotate(((p.tilt ?? 0) + (p.font === "hand" ? (i % 2 ? 2 : -3) : 0)) * d2r);
      if (p.outline) { g.lineWidth = px * 0.12; g.strokeStyle = p.outline; g.strokeText(s, 0, 0); }
      g.fillText(s, 0, 0); g.restore();
    });
    t.needsUpdate = true;
  };
  draw(1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), new THREE.MeshStandardMaterial({ map: t, transparent: !p.bg, roughness: 0.8, depthWrite: !!p.bg, emissive: p.glow ? new THREE.Color("#ffffff") : new THREE.Color(0), emissiveMap: p.glow ? t : null, emissiveIntensity: p.glow ?? 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(...((p.pos ?? [0, 3, 0]) as [number, number, number]));
  const rot = (p.rot ?? [0, 0, 0]) as [number, number, number]; m.rotation.set(rot[0] * d2r, rot[1] * d2r, rot[2] * d2r);
  m.receiveShadow = true;
  let last = -1;
  return { object: m, update: (f) => {
    const rv = p.reveal ? Math.max(0, Math.min(1, (f - p.reveal[0]) / Math.max(1, p.reveal[1] - p.reveal[0]))) : 1;
    m.visible = !p.show || (f >= p.show[0] && f < p.show[1]);
    if (Math.abs(rv - last) > 1e-4) { draw(rv); last = rv; }
  } };
});

// ---------------------------------------------------------------- a calendar whose page changes (time passing)
vfx.add("calendar", (p) => {
  const W = 512, H = 640, { c, g } = canvas(W, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pages: [number, string, string][] = p.pages ?? [[0, "JAN", "2023"]];
  const draw = (month: string, year: string) => {
    g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#c82828"; g.fillRect(0, 0, W, 170);
    g.fillStyle = "#fff"; g.font = "900 120px Poppins, Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(month, W / 2, 92);
    g.fillStyle = "#222"; g.font = "900 70px Poppins, Arial Black, Arial"; g.fillText(year, W / 2, 230);
    g.font = "600 30px Arial"; g.fillStyle = "#444";
    for (let i = 0; i < 35; i++) { const x = 50 + (i % 7) * 69, y = 310 + Math.floor(i / 7) * 62; g.strokeStyle = "rgba(0,0,0,0.15)"; g.strokeRect(x - 30, y - 28, 64, 56); if (i < 31) g.fillText(String(i + 1), x + 2, y); }
    g.fillStyle = "#333"; for (const x of [150, 362]) { g.beginPath(); g.arc(x, 18, 12, 0, 7); g.fill(); }
    t.needsUpdate = true;
  };
  const size = (p.size ?? [2.4, 3]) as [number, number];
  const grp = new THREE.Group();
  const page = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
  const flip = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1] * 0.98), new THREE.MeshStandardMaterial({ color: "#bdb6a6", roughness: 1, side: THREE.DoubleSide }));
  flip.geometry.translate(0, -size[1] / 2, 0); const hinge = new THREE.Group(); hinge.position.y = size[1] / 2; hinge.add(flip); grp.add(page, hinge);
  grp.position.set(...((p.pos ?? [0, 5, 0]) as [number, number, number])); grp.rotation.y = (p.yaw ?? 0) * d2r;
  let cur = "";
  return { object: grp, update: (f) => {
    let k = 0; for (let i = 0; i < pages.length; i++) if (f >= pages[i][0]) k = i;
    const id = pages[k][1] + pages[k][2];
    if (id !== cur) { draw(pages[k][1], pages[k][2]); cur = id; }
    const since = f - pages[k][0];
    hinge.visible = k > 0 && since < 6; hinge.rotation.x = -(since / 6) * Math.PI * 0.9; flip.position.z = 0.01;
  } };
});

// ---------------------------------------------------------------- full-screen fades, flashes and speed lines (stuck to the camera)
const camQuad = (map: THREE.Texture | null, color: string, additive = false) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, color, transparent: true, depthTest: false, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.renderOrder = 9999; m.frustumCulled = false; return m;
};
const stick = (m: THREE.Mesh, camera: THREE.PerspectiveCamera, dist = 0.3) => {
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  m.position.copy(camera.position).addScaledVector(dir, dist); m.quaternion.copy(camera.quaternion);
  const h = 2 * dist * Math.tan((camera.fov * d2r) / 2); m.scale.set(h * camera.aspect * 1.05, h * 1.05, 1);
};
vfx.add("fade", (p) => {
  const m = camQuad(null, p.color ?? "#000000");
  return { object: m, update: (f, camera) => { const o = key(p.keys, f, 0); (m.material as THREE.MeshBasicMaterial).opacity = o; m.visible = o > 0.003; if (m.visible) stick(m, camera); } };
});
let LINES: THREE.Texture[] = [];
const linesTex = (v: number) => LINES[v] ??= (() => {
  const { c, g } = canvas(1024, 1024), r = rng(40 + v);
  g.translate(512, 512);
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2, r0 = 330 + r() * 160, w = 2 + r() * 7;
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`; g.beginPath();
    g.moveTo(Math.cos(a - w * 0.002) * r0, Math.sin(a - w * 0.002) * r0); g.lineTo(Math.cos(a) * 760, Math.sin(a) * 760); g.lineTo(Math.cos(a + w * 0.002) * r0, Math.sin(a + w * 0.002) * r0); g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
vfx.add("speedLines", (p) => {
  const m = camQuad(linesTex(0), p.color ?? "#ffffff", true);
  return { object: m, update: (f, camera) => {
    const o = key(p.keys, f, 0) * (p.opacity ?? 0.7); const mat = m.material as THREE.MeshBasicMaterial;
    mat.opacity = o; m.visible = o > 0.01; if (!m.visible) return;
    mat.map = linesTex(Math.floor(f / 2) % 3); stick(m, camera, 0.25);
  } };
});

// ---------------------------------------------------------------- a movable object with keyed position and rotation
// (a chair pulled away, a bag snatched and slammed down, a tray knocked over, a swinging punching bag)
const SM = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
const bx = (g: THREE.Object3D, s: [number, number, number], p: [number, number, number], m: THREE.Material) => { const k = new THREE.Mesh(new THREE.BoxGeometry(...s), m); k.position.set(...p); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
export const THINGS: Record<string, (color?: string) => THREE.Object3D> = {
  chair: (color) => { // a moulded plastic canteen chair, seat top at y = 2
    const g = new THREE.Group(), m = SM(color ?? "#c83a32", { roughness: 0.45 }), leg = SM("#8a8e94", { metalness: 0.5, roughness: 0.4 });
    bx(g, [2.2, 0.22, 2.1], [0, 2.0, 0], m); bx(g, [2.2, 2.4, 0.2], [0, 3.3, -1.0], m);
    for (const [x, z] of [[-0.95, -0.9], [0.95, -0.9], [-0.95, 0.9], [0.95, 0.9]]) bx(g, [0.16, 2.0, 0.16], [x, 1.0, z], leg);
    return g;
  },
  bag: (color) => { // a school bag lying on its back
    const g = new THREE.Group(), m = SM(color ?? "#2a4ab0", { roughness: 0.8 }), dark = SM("#1c1c20");
    bx(g, [1.7, 2.0, 0.85], [0, 1.0, 0], m); bx(g, [1.3, 0.9, 0.3], [0, 0.55, 0.55], m); bx(g, [1.2, 0.05, 0.05], [0, 1.0, 0.72], dark);
    for (const sx of [1, -1]) bx(g, [0.28, 1.7, 0.06], [sx * 0.55, 1.2, -0.46], dark);
    return g;
  },
  books: () => { const g = new THREE.Group(), cols = ["#c83a3a", "#2a6ac8", "#e8c03a", "#3aa86a"]; cols.forEach((c, i) => { const b = bx(g, [1.4, 0.22, 1.0], [0, 0.12 + i * 0.23, 0], SM(c)); b.rotation.y = (i - 1.5) * 0.25; }); return g; },
  tray: (color) => {
    const g = new THREE.Group(), steel = SM(color ?? "#c4c8cc", { metalness: 0.5, roughness: 0.35 });
    bx(g, [2.4, 0.1, 1.6], [0, 0, 0], steel);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.08, 20), steel); plate.position.set(-0.45, 0.1, 0); g.add(plate);
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), SM("#f4f0e4")); rice.position.set(-0.5, 0.14, 0); rice.scale.y = 0.7; g.add(rice);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.22, 16), steel); bowl.position.set(0.45, 0.16, -0.3); g.add(bowl);
    const dal = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 16), SM("#e0a830")); dal.position.set(0.45, 0.26, -0.3); g.add(dal);
    return g;
  },
  punchingBag: () => { // hangs from y = 0 down (put the pivot at the hook)
    const g = new THREE.Group();
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), SM("#8a8a8a", { metalness: 0.7 })); chain.position.y = -0.8; g.add(chain);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 5, 20), SM("#7a1e1e", { roughness: 0.5 })); b.position.y = -4.1; b.castShadow = true; g.add(b);
    for (const y of [-1.9, -6.3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.3, 20), SM("#1c1c1c")); r.position.y = y; g.add(r); }
    const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.5, 20), SM("#d8d0c0")); tape.position.y = -4.4; g.add(tape);
    return g;
  },
  dumbbell: () => { const g = new THREE.Group(), m = SM("#2a2a2e", { metalness: 0.5, roughness: 0.4 }); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.6, 8), SM("#a8a8a8", { metalness: 0.8 })); bar.rotation.z = Math.PI / 2; g.add(bar); for (const x of [-0.6, 0.6]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 14), m); w.rotation.z = Math.PI / 2; w.position.x = x; g.add(w); } g.position.y = 0.4; const o = new THREE.Group(); o.add(g); return o; },
  crate: () => { // a scrap crate of broken sword hilts, base at y = 0
    const g = new THREE.Group(), wood = SM("#7a5634", { roughness: 0.9 }), dark = SM("#4a3220", { roughness: 0.9 }), brass = SM("#b08a3a", { metalness: 0.5, roughness: 0.45 }), steel = SM("#8a8e96", { metalness: 0.6, roughness: 0.4 });
    bx(g, [1.8, 1.1, 1.3], [0, 0.55, 0], wood);
    for (const y of [0.18, 0.92]) { bx(g, [1.84, 0.12, 1.34], [0, y, 0], dark); }
    for (let k = 0; k < 6; k++) { const h = new THREE.Group(); bx(h, [0.12, 0.7, 0.12], [0, 0.35, 0], dark); bx(h, [0.42, 0.08, 0.1], [0, 0.7, 0], brass); bx(h, [0.1, 0.28 + (k % 3) * 0.12, 0.05], [0, 0.88 + (k % 3) * 0.06, 0], steel);
      h.position.set(-0.6 + k * 0.24, 0.8, ((k * 37) % 5) * 0.12 - 0.24); h.rotation.set(((k * 13) % 7 - 3) * 0.12, k * 0.7, ((k * 29) % 7 - 3) * 0.1); g.add(h); }
    return g; },
  phone: () => { const g = new THREE.Group(); bx(g, [0.46, 0.08, 0.86], [0, 0.04, 0], SM("#18181c", { metalness: 0.4, roughness: 0.3 })); return g; },
};
vfx.add("thing", (p) => {
  const make = THINGS[p.kind] ?? HAND_PROPS[p.kind];   // any hand prop can also stand alone (a sword rising out of the ground)
  if (!make) throw new Error(`thing: unknown kind "${p.kind}". Known: ${Object.keys(THINGS).join(", ")}, ${Object.keys(HAND_PROPS).join(", ")}`);
  const obj = make(p.color), keys = (p.keys ?? [{ f: 0, pos: p.pos ?? [0, 0, 0], rot: p.rot ?? [0, 0, 0] }]) as { f: number; pos: number[]; rot?: number[]; ease?: string }[];
  obj.traverse((o) => { o.castShadow = true; });
  const ez = (e: string | undefined, u: number) => (e === "out" ? 1 - (1 - u) ** 3 : e === "in" ? u * u * u : e === "smooth" ? u * u * (3 - 2 * u) : u);
  const at = (f: number) => {
    if (f <= keys[0].f) return { pos: keys[0].pos, rot: keys[0].rot ?? [0, 0, 0] };
    for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) {
      const a = keys[i - 1], b = keys[i], u = ez(b.ease, (f - a.f) / Math.max(1e-6, b.f - a.f)), ra = a.rot ?? [0, 0, 0], rb = b.rot ?? [0, 0, 0];
      return { pos: a.pos.map((v, j) => v + (b.pos[j] - v) * u), rot: ra.map((v, j) => v + (rb[j] - v) * u) };
    }
    const l = keys[keys.length - 1]; return { pos: l.pos, rot: l.rot ?? [0, 0, 0] };
  };
  return { object: obj, update: (f) => {
    const s = at(f); obj.position.set(s.pos[0], s.pos[1], s.pos[2]); obj.rotation.set(s.rot[0] * d2r, s.rot[1] * d2r, s.rot[2] * d2r);
    obj.visible = !p.show || (f >= p.show[0] && f < p.show[1]);
    if (p.scale) obj.scale.setScalar(p.scale);
  } };
});

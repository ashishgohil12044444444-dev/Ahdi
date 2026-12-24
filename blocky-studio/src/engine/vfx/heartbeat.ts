// Effects for "Triple Zero": ranks torn out of chests and flying, golden puppet strings, glowing chains, a cage of light,
// purple fog that can freeze in mid-air, manga impact bursts, eye glints, light rays, a ground shock ring, objects
// floating when gravity flips, and the cosmic aura of the System Admin. All are pure functions of the frame.
import * as THREE from "three";
import { vfx } from "./index";
import { hash01, rng } from "../core/rng";
import { Tag } from "./rank";

type K = { f: number; v: number }[] | undefined;
const key = (keys: K, f: number, def = 0) => {
  if (!keys?.length) return def;
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) { const a = keys[i - 1], b = keys[i]; return a.v + (b.v - a.v) * ((f - a.f) / Math.max(1e-6, b.f - a.f)); }
  return keys[keys.length - 1].v;
};
const sm = (u: number) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
const V = (a: number[] | undefined, d: [number, number, number] = [0, 0, 0]) => new THREE.Vector3(...((a ?? d) as [number, number, number]));
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return { c, g: c.getContext("2d")! }; };
const toTex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const additive = (map: THREE.Texture, color: string, depthTest = true) => new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, depthTest, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
const glowMat = (color: string, k = 2.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.4, toneMapped: false });

let SOFT: THREE.Texture | null = null;
const soft = () => SOFT ??= (() => { const { c, g } = canvas(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return toTex(c); })();
let PUFF: THREE.Texture | null = null;
const puffTex = () => PUFF ??= (() => { // a lumpy smoke puff
  const { c, g } = canvas(256, 256), r = rng(41);
  for (let k = 0; k < 14; k++) { const x = 128 + (r() - 0.5) * 110, y = 128 + (r() - 0.5) * 90, rad = 40 + r() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  return toTex(c);
})();
let STAR: THREE.Texture | null = null;
const starTex = () => STAR ??= (() => { // a four-point sparkle
  const { c, g } = canvas(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 22); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#fff"; g.beginPath(); g.moveTo(64, 4); g.quadraticCurveTo(68, 60, 124, 64); g.quadraticCurveTo(68, 68, 64, 124); g.quadraticCurveTo(60, 68, 4, 64); g.quadraticCurveTo(60, 60, 64, 4); g.fill();
  return toTex(c);
})();

// ---------------------------------------------------------------- rankFly: glowing ranks pulled along arcs
// items: [{ from, to, f0, f1, text, style, arc?, hold?: shown at `from` before f0, stay?: kept at `to` after f1, endStyle? }]
vfx.add("rankFly", (p, seed) => {
  const g = new THREE.Group();
  const items = ((p.items ?? []) as any[]).map((it, i) => {
    const tag = new Tag(it.size ?? p.size ?? 0.8), trail = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(additive(soft(), it.trail ?? "#c080ff")); g.add(s); return s; });
    g.add(tag.group);
    return { it, tag, trail, a: V(it.from), b: V(it.to), arc: it.arc ?? 2.5, side: (hash01(i, seed) - 0.5) * 2 };
  });
  const posAt = (o: (typeof items)[number], u: number, out: THREE.Vector3) => {
    const e = sm(u); out.lerpVectors(o.a, o.b, e); out.y += Math.sin(u * Math.PI) * o.arc; out.x += Math.sin(u * Math.PI) * o.side * 0.8; return out;
  };
  const tmp = new THREE.Vector3();
  return { object: g, update: (f) => {
    for (const o of items) {
      const { it } = o, u = (f - it.f0) / Math.max(1, it.f1 - it.f0);
      let vis = true, style = it.style ?? "stolen";
      if (u < 0) { vis = !!it.hold; posAt(o, 0, tmp); }
      else if (u > 1) { vis = !!it.stay; posAt(o, 1, tmp); if (it.endStyle) style = it.endStyle; }
      else posAt(o, u, tmp);
      o.tag.group.position.copy(tmp);
      const sc = u > 0 && u < 1 ? 1 + 0.25 * Math.sin(u * Math.PI) : 1;
      o.tag.set(it.text ?? "000", style, vis ? 1 : 0, 1, sc);
      o.trail.forEach((s, j) => {
        const uu = u - (j + 1) * 0.05, on = vis && u > 0 && u < 1 && uu > 0;
        s.visible = on; if (!on) return;
        posAt(o, uu, s.position); s.position.y += 0.4; s.scale.setScalar(0.9 - j * 0.12); s.material.opacity = 0.7 - j * 0.12;
      });
    }
  } };
});

// ---------------------------------------------------------------- strings: golden control strings shooting from a point
// { from, targets: [[x,y,z]...], keys: extension 0..1, stagger (frames), color, width, wave }
vfx.add("strings", (p, seed) => {
  const g = new THREE.Group(), color = p.color ?? "#ffd060", width = p.width ?? 0.035;
  const core = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), toneMapped: false });
  const halo = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const from = V(p.from), targets = ((p.targets ?? []) as number[][]).map((t) => V(t));
  const lines = targets.map(() => { const a = new THREE.Mesh(new THREE.BufferGeometry(), core), b = new THREE.Mesh(new THREE.BufferGeometry(), halo); const tip = new THREE.Sprite(additive(soft(), color)); g.add(a, b, tip); return { a, b, tip }; });
  const N = 28;
  return { object: g, update: (f) => {
    targets.forEach((t, i) => {
      const L = lines[i], ext = Math.min(1, Math.max(0, key(p.keys, f - i * (p.stagger ?? 2), 0)));
      L.a.visible = L.b.visible = L.tip.visible = ext > 0.01;
      if (ext <= 0.01) return;
      const pts: THREE.Vector3[] = [], dir = t.clone().sub(from), len = dir.length();
      const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
      for (let k = 0; k <= N; k++) {
        const u = (k / N) * ext, q = from.clone().addScaledVector(dir, u);
        const w = (p.wave ?? 0.25) * Math.sin(u * Math.PI) * (1 - ext * 0.6);
        q.addScaledVector(side, Math.sin(u * 9 + f * 0.35 + i) * w); q.y += Math.sin(u * 7 + f * 0.27 + i * 2) * w * 0.6 - Math.sin(u * Math.PI) * len * 0.03;
        pts.push(q);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      L.a.geometry.dispose(); L.a.geometry = new THREE.TubeGeometry(curve, N, width, 5, false);
      L.b.geometry.dispose(); L.b.geometry = new THREE.TubeGeometry(curve, N, width * 3.5, 5, false);
      L.tip.position.copy(pts[pts.length - 1]); L.tip.scale.setScalar(0.7 + 0.2 * Math.sin(f * 0.8 + i));
    });
    void seed;
  } };
});

// ---------------------------------------------------------------- chains: glowing links wrapping round a body
// { centre: [x, y0, z], height, radius, turns, links, keys: 0..1 how much of the chain has wrapped, color, spin }
vfx.add("chains", (p) => {
  const g = new THREE.Group(), n = p.links ?? 44, R = p.radius ?? 1.55, H = p.height ?? 3.2, turns = p.turns ?? 3;
  const m = glowMat(p.color ?? "#ffcf50", 1.8), linkGeo = new THREE.TorusGeometry(0.2, 0.055, 6, 12);
  g.position.copy(V(p.centre));
  const links = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1), a = u * turns * Math.PI * 2, mesh = new THREE.Mesh(linkGeo, m);
    mesh.position.set(Math.sin(a) * R, u * H, Math.cos(a) * R);
    mesh.lookAt(Math.sin(a + 0.1) * R, u * H + H / (turns * 60), Math.cos(a + 0.1) * R); if (i % 2) mesh.rotateZ(Math.PI / 2);
    mesh.scale.set(1, 1.5, 1); g.add(mesh); return mesh;
  });
  const glows = Array.from({ length: Math.ceil(n / 4) }, () => { const s = new THREE.Sprite(additive(soft(), p.color ?? "#ffcf50")); s.scale.setScalar(1.1); g.add(s); return s; });
  const l = new THREE.PointLight(p.color ?? "#ffcf50", 0, 8, 2); l.position.y = H / 2; g.add(l);
  return { object: g, update: (f) => {
    const v = Math.min(1, Math.max(0, key(p.keys, f, 1))), shown = Math.round(v * n);
    links.forEach((k, i) => { k.visible = i < shown; });
    glows.forEach((s, j) => { const i = j * 4; s.visible = i < shown; s.position.copy(links[i].position); s.material.opacity = 0.5 + 0.2 * Math.sin(f * 0.4 + j); });
    g.rotation.y = f * (p.spin ?? 0.01); l.intensity = 12 * v;
  } };
});

// ---------------------------------------------------------------- cage: a cage of light
// { pos: [x, 0, z], size: [w, h, d], color, keys: 0..1 (bars rise out of the ground), burstAt: frame the bars fly apart }
vfx.add("cage", (p, seed) => {
  const g = new THREE.Group(), cg = new THREE.Group(), [w, h, d] = (p.size ?? [3.4, 6.4, 3.4]) as number[], color = p.color ?? "#c070ff", per = p.bars ?? 5;
  g.position.copy(V(p.pos)); g.add(cg);
  const barM = glowMat(color, p.glow ?? 2.2), r = rng(seed); barM.transparent = true;
  const bars: { m: THREE.Mesh; home: THREE.Vector3; out: THREE.Vector3; spin: number }[] = [];
  const put = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); cg.add(m); bars.push({ m, home: m.position.clone(), out: new THREE.Vector3(x, 0.3 + r() * 0.5, z).normalize(), spin: (r() - 0.5) * 0.3 }); };
  const bar = (x: number, z: number) => put(new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.09), barM), x, h / 2, z);
  for (let k = 0; k <= per; k++) { const u = -0.5 + k / per; bar(u * w, -d / 2); bar(u * w, d / 2); if (k > 0 && k < per) { bar(-w / 2, u * d); bar(w / 2, u * d); } }
  for (const y of [0.08, h]) for (const [sx, sz, lx, lz] of [[0, -1, w, 0.14], [0, 1, w, 0.14], [-1, 0, 0.14, d], [1, 0, 0.14, d]]) put(new THREE.Mesh(new THREE.BoxGeometry(lx + 0.14, 0.14, lz + 0.14), barM), (sx * w) / 2, y, (sz * d) / 2);
  const wallM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM); walls.position.y = h / 2; cg.add(walls);
  const sparks = Array.from({ length: 24 }, (_, i) => { const s = new THREE.Sprite(additive(starTex(), color)); s.userData = { x: (hash01(i, seed) - 0.5) * w, z: (hash01(i, seed + 1) - 0.5) * d, ph: hash01(i, seed + 2) * 6 }; g.add(s); return s; });
  const l = new THREE.PointLight(color, 0, 10, 2); l.position.y = h * 0.6; g.add(l);
  return { object: g, update: (f) => {
    const v = Math.min(1, Math.max(0, key(p.keys, f, 1))), burst = p.burstAt !== undefined ? f - p.burstAt : -1;
    g.visible = v > 0.01 && burst < 24;
    if (!g.visible) return;
    cg.scale.y = Math.max(0.01, v);
    for (const b of bars) {
      b.m.position.copy(b.home); b.m.rotation.set(0, 0, 0);
      if (burst >= 0) { b.m.position.addScaledVector(b.out, burst * (0.3 + burst * 0.02)); b.m.rotation.set(b.spin * burst, 0, b.spin * burst); }
    }
    const op = burst >= 0 ? Math.max(0, 1 - burst / 24) : 1;
    barM.opacity = op; wallM.opacity = 0.08 * v * op;
    sparks.forEach((s, i) => { const u = ((f * 0.02 + s.userData.ph) % 1); s.position.set(s.userData.x, u * h * v, s.userData.z); s.scale.setScalar(0.35 * (0.5 + 0.5 * Math.sin(f * 0.5 + i))); s.material.opacity = op * 0.9; });
    l.intensity = 14 * v * op;
  } };
});

// ---------------------------------------------------------------- fogBank: rolling fog that can freeze in mid-air
// { centre, box: [w, h, d], count, size, color, opacity, drift, keys: density 0..1, freezeAt, frozenColor }
vfx.add("fogBank", (p, seed) => {
  const g = new THREE.Group(), n = p.count ?? 40, [bw, bh, bd] = (p.box ?? [30, 4, 30]) as number[], c0 = V(p.centre);
  const base = new THREE.Color(p.color ?? "#7a3cff"), frozen = new THREE.Color(p.frozenColor ?? "#8ad8ff");
  const puffs = Array.from({ length: n }, (_, i) => {
    const m = new THREE.SpriteMaterial({ map: puffTex(), color: base.clone(), transparent: true, depthWrite: false, opacity: 0, fog: false });
    const s = new THREE.Sprite(m); g.add(s);
    return { s, x: (hash01(i, seed) - 0.5) * bw, y: hash01(i, seed + 1) * bh, z: (hash01(i, seed + 2) - 0.5) * bd, r: (p.size ?? 7) * (0.6 + hash01(i, seed + 3) * 0.8), ph: hash01(i, seed + 4) * 6.28, rot: (hash01(i, seed + 5) - 0.5) * 0.01 };
  });
  const glints = p.freezeAt !== undefined ? Array.from({ length: 50 }, (_, i) => { const s = new THREE.Sprite(additive(starTex(), "#d8f6ff")); s.position.set(c0.x + (hash01(i, seed + 9) - 0.5) * bw * 0.8, c0.y + hash01(i, seed + 10) * bh, c0.z + (hash01(i, seed + 11) - 0.5) * bd * 0.8); s.visible = false; g.add(s); return s; }) : [];
  return { object: g, update: (f) => {
    const fz = p.freezeAt, t = fz !== undefined ? Math.min(f, fz) : f, frz = fz !== undefined ? sm((f - fz) / 10) : 0;
    const dens = Math.min(1, Math.max(0, key(p.keys, f, 1)));
    for (const q of puffs) {
      const dr = p.drift ?? 0.03;
      q.s.position.set(c0.x + q.x + Math.sin(t * 0.01 + q.ph) * 2 + t * dr, c0.y + q.y + Math.sin(t * 0.02 + q.ph) * 0.4, c0.z + q.z + Math.cos(t * 0.012 + q.ph) * 2);
      q.s.scale.setScalar(q.r * (1 + 0.08 * Math.sin(t * 0.03 + q.ph)));
      q.s.material.rotation = q.ph + t * q.rot;
      q.s.material.opacity = (p.opacity ?? 0.5) * dens;
      q.s.material.color.copy(base).lerp(frozen, frz);
    }
    glints.forEach((s, i) => { s.visible = frz > 0.05; s.scale.setScalar(0.4 * frz * (0.5 + 0.5 * Math.sin(f * 0.6 + i * 1.7))); });
  } };
});

// ---------------------------------------------------------------- burst: a manga impact flash (white, jagged, inked edges)
// { pos, start, size, kind: "radial" | "ring" | "splash", rot (degrees), color, life }
const BURSTS: Record<string, THREE.Texture> = {};
const burstTex = (kind: string, seed: number) => BURSTS[kind + seed] ??= (() => {
  const S = 512, { c, g } = canvas(S, S), r = rng(seed * 7 + kind.length);
  g.translate(S / 2, S / 2);
  const spikes = kind === "ring" ? 46 : 30;
  const pts: [number, number][] = [];
  for (let i = 0; i < spikes * 2; i++) {
    let a = (i / (spikes * 2)) * Math.PI * 2;
    let rad = i % 2 ? (kind === "ring" ? 150 : 70) + r() * 40 : 190 + r() * 60;
    if (kind === "splash") { const dir = Math.cos(a); rad *= 0.45 + 0.75 * Math.max(0, dir) ** 1.5; a += (r() - 0.5) * 0.05; }
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  const outline = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  g.fillStyle = "#ffffff"; outline(); g.fill();
  if (kind === "ring") { g.globalCompositeOperation = "destination-out"; g.beginPath(); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, rad = 85 + r() * 30; i ? g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); } g.closePath(); g.fill(); g.globalCompositeOperation = "source-over"; }
  g.strokeStyle = "#111"; g.lineWidth = 3; outline(); g.stroke();
  // the hatching strokes along the spikes, as in a manga panel
  g.lineWidth = 2; for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i]; g.beginPath(); g.moveTo(x * 0.98, y * 0.98); g.lineTo(x * (0.82 + r() * 0.08), y * (0.82 + r() * 0.08)); g.stroke(); }
  return toTex(c);
})();
vfx.add("burst", (p, seed) => {
  const m = new THREE.SpriteMaterial({ map: burstTex(p.kind ?? "radial", (p.variant ?? seed) % 5), color: p.color ?? "#ffffff", transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false });
  const s = new THREE.Sprite(m); s.position.copy(V(p.pos, [0, 4, 0])); s.renderOrder = 30; m.rotation = ((p.rot ?? hash01(seed, 1) * 360) * Math.PI) / 180;
  const start = p.start ?? 0, size = p.size ?? 3, life = p.life ?? 9;
  return { object: s, update: (f) => {
    const t = f - start; s.visible = t >= 0 && t < life; if (!s.visible) return;
    const pop = t < 2 ? 0.55 + 0.45 * (t / 2) : 1 + (t - 2) * 0.03;
    s.scale.setScalar(size * pop); m.opacity = t < life - 4 ? 1 : (life - t) / 4;
  } };
});

// ---------------------------------------------------------------- glint: a two-star eye flash (red, gold or cyan)
// { pos (between the eyes), start, life, color, size, gap (between the two stars), single }
const GLINTS: Record<string, THREE.Texture> = {};
const glintTex = (color: string) => GLINTS[color] ??= (() => {
  const S = 256, { c, g } = canvas(S, S), r = rng(17);
  g.strokeStyle = "rgba(10,10,10,0.85)"; g.lineCap = "round";
  for (let k = 0; k < 26; k++) { g.lineWidth = 4 + r() * 5; const y = S * (0.42 + r() * 0.16), x0 = S * (0.25 + r() * 0.15); g.beginPath(); g.moveTo(x0, y + 10); g.lineTo(x0 + S * (0.25 + r() * 0.2), y - 12); g.stroke(); }
  const star = (cx: number, cy: number, lx: number, ly: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.moveTo(cx, cy - ly); g.quadraticCurveTo(cx + 6, cy - 6, cx + lx, cy); g.quadraticCurveTo(cx + 6, cy + 6, cx, cy + ly); g.quadraticCurveTo(cx - 6, cy + 6, cx - lx, cy); g.quadraticCurveTo(cx - 6, cy - 6, cx, cy - ly); g.fill(); };
  star(S / 2, S / 2, S * 0.48, S * 0.34, color); star(S / 2, S / 2, S * 0.2, S * 0.14, "#ffffff");
  return toTex(c);
})();
vfx.add("glint", (p) => {
  const g = new THREE.Group(); g.position.copy(V(p.pos, [0, 4.7, 0]));
  const mk = (x: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(p.color ?? "#ff2030"), transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.position.x = x; s.renderOrder = 31; g.add(s); return s; };
  const gap = p.gap ?? 0.36, stars = p.single ? [mk(0)] : [mk(-gap / 2), mk(gap / 2)];
  const start = p.start ?? 0, life = p.life ?? 16, size = p.size ?? 1.1;
  return { object: g, update: (f) => {
    const t = f - start; g.visible = t >= 0 && t < life; if (!g.visible) return;
    const pop = t < 3 ? (t / 3) * 1.3 : t < 6 ? 1.3 - ((t - 3) / 3) * 0.3 : 1;
    const fade = t > life - 5 ? (life - t) / 5 : 1;
    stars.forEach((s, i) => { s.scale.setScalar(size * pop * (i ? 0.9 : 1)); s.material.opacity = fade; s.material.rotation = Math.sin(t * 0.2 + i) * 0.08; });
  } };
});

// ---------------------------------------------------------------- rays: spinning light rays behind a reveal
// { pos, keys: strength 0..1, size, color, spin }
let RAYS: THREE.Texture | null = null;
const raysTex = () => RAYS ??= (() => {
  const S = 512, { c, g } = canvas(S, S), r = rng(23); g.translate(S / 2, S / 2);
  for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2 + r() * 0.1, w = 0.03 + r() * 0.05; const gr = g.createLinearGradient(0, 0, Math.cos(a) * S / 2, Math.sin(a) * S / 2); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, S / 2, a - w, a + w); g.closePath(); g.fill(); }
  const core = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.2); core.addColorStop(0, "rgba(255,255,255,1)"); core.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = core; g.fillRect(-S / 2, -S / 2, S, S);
  return toTex(c);
})();
vfx.add("rays", (p) => {
  const g = new THREE.Group(); g.position.copy(V(p.pos));
  const a = new THREE.Sprite(additive(raysTex(), p.color ?? "#ffd860", p.depthTest ?? true)), b = new THREE.Sprite(additive(raysTex(), p.color ?? "#ffd860", p.depthTest ?? true));
  g.add(a, b);
  const l = new THREE.PointLight(p.color ?? "#ffd860", 0, 16, 2); g.add(l);
  return { object: g, update: (f) => {
    const v = Math.max(0, key(p.keys, f, 1)), size = (p.size ?? 10) * (0.9 + 0.1 * Math.sin(f * 0.3));
    g.visible = v > 0.01; a.scale.setScalar(size * v); b.scale.setScalar(size * 0.7 * v);
    a.material.rotation = f * (p.spin ?? 0.012); b.material.rotation = -f * (p.spin ?? 0.012) * 1.6;
    a.material.opacity = 0.75 * Math.min(1, v); b.material.opacity = 0.5 * Math.min(1, v); l.intensity = (p.light ?? 30) * Math.min(1, v);
  } };
});

// ---------------------------------------------------------------- shockRing: a ring of light racing out over the ground
vfx.add("shockRing", (p) => {
  const m = new THREE.MeshBasicMaterial({ color: p.color ?? "#ffd060", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), m); ring.rotation.x = -Math.PI / 2; ring.position.copy(V(p.pos, [0, 0.1, 0]));
  const start = p.start ?? 0, life = p.life ?? 20, size = p.size ?? 14;
  return { object: ring, update: (f) => {
    const t = f - start; ring.visible = t >= 0 && t < life; if (!ring.visible) return;
    const u = t / life; ring.scale.setScalar(0.5 + size * (1 - (1 - u) ** 2)); m.opacity = (1 - u) * 0.9;
  } };
});

// ---------------------------------------------------------------- floaters: things lifting off when gravity turns over
// { items: [{ kind, pos, rot? }], f0 (start rising), f1 (start falling, optional), height, spin }
const FLOATERS: Record<string, () => THREE.Object3D> = {
  plate: () => new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.08, 20), new THREE.MeshStandardMaterial({ color: "#f4f0e8", roughness: 0.4 })),
  cup: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 14), new THREE.MeshStandardMaterial({ color: "#d84a3a", roughness: 0.5 }))); const h = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 10), new THREE.MeshStandardMaterial({ color: "#d84a3a" })); h.position.x = 0.3; g.add(h); return g; },
  pot: () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.6, roughness: 0.3 }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.7, 0.9, 20), m)); for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.16), m); h.position.set(sx * 0.95, 0.3, 0); g.add(h); } const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 20), new THREE.MeshStandardMaterial({ color: "#d8882a", roughness: 0.3 })); soup.position.y = 0.38; g.add(soup); return g; },
  book: () => new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 1.2), new THREE.MeshStandardMaterial({ color: "#2a6ac8", roughness: 0.8 })),
  apple: () => new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), new THREE.MeshStandardMaterial({ color: "#d0202a", roughness: 0.5 })),
  fork: () => new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 1.0), new THREE.MeshStandardMaterial({ color: "#c8ccd2", metalness: 0.7, roughness: 0.3 })),
  stool: () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#c83a32", roughness: 0.5 }), l = new THREE.MeshStandardMaterial({ color: "#a8acb2", metalness: 0.6 }); const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 18), m); seat.position.y = 2.4; g.add(seat); for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.78; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), l); leg.position.set(Math.sin(a) * 0.5, 1.2, Math.cos(a) * 0.5); g.add(leg); } return g; },
  chair: () => { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: "#8a5a32", roughness: 0.8 }); const s = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 2), w); s.position.y = 2; g.add(s); const b = new THREE.Mesh(new THREE.BoxGeometry(2, 2.2, 0.2), w); b.position.set(0, 3.1, -0.9); g.add(b); for (const [x, z] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2, 0.18), w); l.position.set(x, 1, z); g.add(l); } return g; },
  bread: () => new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.7, 4, 10), new THREE.MeshStandardMaterial({ color: "#d8a060", roughness: 0.8 })),
  can: () => new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 14), new THREE.MeshStandardMaterial({ color: "#e8c030", metalness: 0.4, roughness: 0.4 })),
  trashCan: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.8, 2.4, 16), new THREE.MeshStandardMaterial({ color: "#5a6a5a", metalness: 0.4, roughness: 0.5 }))); return g; },
};
vfx.add("floaters", (p, seed) => {
  const g = new THREE.Group();
  const items = ((p.items ?? []) as any[]).map((it, i) => {
    const o = (FLOATERS[it.kind] ?? FLOATERS.plate)(); o.traverse((q) => { q.castShadow = true; }); g.add(o);
    return { o, base: V(it.pos), rot: V(it.rot), ph: hash01(i, seed) * 6.28, h: (p.height ?? 2.6) * (0.6 + hash01(i, seed + 1) * 0.8), sp: (hash01(i, seed + 2) - 0.5) * (p.spin ?? 0.06) };
  });
  const d2r = Math.PI / 180;
  return { object: g, update: (f) => {
    const f0 = p.f0 ?? 0, f1 = p.f1;
    for (const q of items) {
      let lift = 0, t = Math.max(0, f - f0);
      if (f >= f0) lift = sm(t / 18) * q.h + Math.sin(f * 0.08 + q.ph) * 0.15 * sm(t / 18);
      if (f1 !== undefined && f >= f1) { const u = Math.min(1, (f - f1) / 8); lift *= 1 - u * u; t = f1 - f0; }
      q.o.position.set(q.base.x, q.base.y + lift, q.base.z);
      q.o.rotation.set(q.rot.x * d2r + t * q.sp, q.rot.y * d2r + t * q.sp * 0.7, q.rot.z * d2r + t * q.sp * 1.3);
    }
  } };
});

// ---------------------------------------------------------------- cosmic: the System Admin's galaxy aura
// { centre, radius, keys: strength 0..1, spin } — a nebula swirl, tilted orbit rings with small planets, twinkling stars
let NEB: THREE.Texture | null = null;
const nebulaTex = () => NEB ??= (() => {
  const S = 512, { c, g } = canvas(S, S), r = rng(77); g.translate(S / 2, S / 2);
  for (let k = 0; k < 260; k++) {
    const u = k / 260, a = u * Math.PI * 5 + r() * 0.4, rad = 40 + u * 190 + (r() - 0.5) * 30, x = Math.cos(a) * rad, y = Math.sin(a) * rad * 0.9;
    const col = ["rgba(140,60,255,", "rgba(60,120,255,", "rgba(255,80,200,", "rgba(80,220,255,"][k % 4], gr = g.createRadialGradient(x, y, 0, x, y, 26 + r() * 30);
    gr.addColorStop(0, col + "0.22)"); gr.addColorStop(1, col + "0)"); g.fillStyle = gr; g.fillRect(x - 60, y - 60, 120, 120);
  }
  g.fillStyle = "#fff"; for (let k = 0; k < 140; k++) { const a = r() * Math.PI * 2, rad = r() * 230; g.globalAlpha = 0.4 + r() * 0.6; g.fillRect(Math.cos(a) * rad, Math.sin(a) * rad, 2, 2); }
  g.globalAlpha = 1; return toTex(c);
})();
vfx.add("cosmic", (p, seed) => {
  const g = new THREE.Group(), R = p.radius ?? 2.4; g.position.copy(V(p.centre));
  const neb = new THREE.Sprite(additive(nebulaTex(), "#ffffff")); g.add(neb);
  const rings = [["#ffd890", 1.0, 0.35, 0.2], ["#60e8ff", 1.3, -0.6, 0.5], ["#ff60d0", 0.75, 1.1, -0.3]].map(([col, k, tx, tz], i) => {
    const grp = new THREE.Group(); grp.rotation.set(tx as number, 0, tz as number); g.add(grp);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * (k as number), 0.035, 6, 72), glowMat(col as string, 2.4)); ring.rotation.x = Math.PI / 2; grp.add(ring);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(0.17 + i * 0.03, 14, 10), glowMat(i === 0 ? "#ff70e0" : i === 1 ? "#70f0ff" : "#c080ff", 1.6)); grp.add(planet);
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.28 + i * 0.03, 0.015, 4, 20), glowMat("#ffffff", 1.2)); planet.add(orbit);
    return { grp, planet, rad: R * (k as number), sp: [0.05, -0.035, 0.07][i] };
  });
  const stars = Array.from({ length: 40 }, (_, i) => { const s = new THREE.Sprite(additive(starTex(), ["#ffffff", "#ffd0ff", "#a0f0ff"][i % 3])); const a = hash01(i, seed) * Math.PI * 2, rr = R * (0.6 + hash01(i, seed + 1) * 1.1); s.position.set(Math.cos(a) * rr, (hash01(i, seed + 2) - 0.5) * R * 1.6, Math.sin(a) * rr); g.add(s); return s; });
  const l = new THREE.PointLight("#a080ff", 0, 14, 2); g.add(l);
  return { object: g, update: (f) => {
    const v = Math.min(1.2, Math.max(0, key(p.keys, f, 1)));
    g.visible = v > 0.01; if (!g.visible) return;
    g.scale.setScalar(0.3 + 0.7 * Math.min(1, v));
    neb.scale.setScalar(R * 3.4); neb.material.rotation = f * (p.spin ?? 0.01); neb.material.opacity = 0.85 * Math.min(1, v);
    for (const r of rings) { const a = f * r.sp; r.planet.position.set(Math.cos(a) * r.rad, 0, Math.sin(a) * r.rad); r.grp.rotation.y = f * 0.004; }
    stars.forEach((s, i) => { s.scale.setScalar(0.32 * (0.35 + 0.65 * Math.abs(Math.sin(f * 0.11 + i * 1.9)))); s.material.opacity = Math.min(1, v); });
    l.intensity = 20 * Math.min(1, v);
  } };
});

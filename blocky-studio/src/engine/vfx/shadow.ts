// Shadow effects for "Aetheris": black mist that rises or bursts, and a swirling vortex of dark dust with violet sparks.
// Like every effect here they are pure functions of the frame (no state), so frames render in any order.
import * as THREE from "three";
import { vfx } from "./index";
import { rng } from "../core/rng";
import { softDiscTexture } from "../tex/textures";

let PUFF: THREE.Texture | null = null;
const puff = () => (PUFF ??= softDiscTexture(128, 0.0));
type K = { f: number; v: number }[] | undefined;
const key = (keys: K, f: number, def = 1) => {
  if (!keys?.length) return def;
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) { const a = keys[i - 1], b = keys[i]; return a.v + (b.v - a.v) * ((f - a.f) / Math.max(1e-6, b.f - a.f)); }
  return keys[keys.length - 1].v;
};
const frac = (x: number) => x - Math.floor(x);
const sprite = (color: string, add: boolean) => new THREE.Sprite(new THREE.SpriteMaterial({
  map: puff(), color: new THREE.Color(color), transparent: true, depthWrite: false, fog: !add,
  blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
}));

// ---------------------------------------------------------------- darkMist
// Loop mode: puffs rise through a box (base at centre.y, `box` = [width, rise, depth]) and turn slowly round its axis.
// Burst mode ("burst": {start, life, from, spread}): every puff leaves `from` at `start` and billows out, then fades.
// "keys" scale the density over time (0..1). "glow" adds a faint violet light inside one puff in three.
vfx.add("darkMist", (p, seed) => {
  const n = p.count ?? 60, c: [number, number, number] = p.centre ?? [0, 0, 0], box: [number, number, number] = p.box ?? [4, 6, 4];
  const size = p.size ?? 1.6, speed = p.speed ?? 0.25, swirl = p.swirl ?? 0.4, op = p.opacity ?? 0.85;
  const burst = p.burst as { start: number; life: number; from?: number[]; spread?: number } | undefined;
  const r = rng(seed), g = new THREE.Group();
  const parts = Array.from({ length: n }, (_, i) => {
    const s = sprite(p.color ?? "#060509", false); s.renderOrder = 5; g.add(s);
    const glow = p.glow && i % 3 === 0 ? sprite(p.glow, true) : null; if (glow) g.add(glow);
    const dir = new THREE.Vector3(r() - 0.5, (r() - 0.25) * 0.9, r() - 0.5).normalize();
    return { s, glow, q: [r(), r(), r(), r(), r(), r()], dir };
  });
  return { object: g, update: (f) => {
    const t = f / 30, dens = Math.max(0, key(p.keys, f, 1));
    g.visible = dens > 0.005;
    if (!g.visible) return;
    for (const { s, glow, q, dir } of parts) {
      let x: number, y: number, z: number, sc: number, o: number;
      if (burst) {
        const u = (f - burst.start) / burst.life;
        if (u < 0 || u > 1) { s.visible = false; if (glow) glow.visible = false; continue; }
        const from = burst.from ?? c, sp = (burst.spread ?? 3) * (0.5 + q[4] * 0.7), e = 1 - (1 - u) ** 3;
        x = from[0] + dir.x * sp * e; y = from[1] + dir.y * sp * e + u * 1.2; z = from[2] + dir.z * sp * e;
        sc = size * (0.35 + u * 1.1) * (0.7 + q[3] * 0.6); o = op * Math.min(1, u / 0.08) * (1 - u) ** 1.3;
      } else {
        const age = frac(t * speed * (0.7 + q[5] * 0.6) + q[0]), a = swirl * t + q[4] * 6.283;
        const dx = (q[1] - 0.5) * box[0], dz = (q[2] - 0.5) * box[2];
        x = c[0] + dx * Math.cos(a) - dz * Math.sin(a) + Math.sin(t * 1.3 + q[3] * 9) * 0.2;
        z = c[2] + dx * Math.sin(a) + dz * Math.cos(a);
        y = c[1] + age * box[1];
        sc = size * (0.5 + age * 1.2) * (0.7 + q[3] * 0.6); o = op * Math.sin(Math.PI * age) ** 0.8;
      }
      s.visible = true; s.position.set(x, y, z); s.scale.setScalar(sc); s.material.opacity = o * dens; s.material.rotation = q[5] * 6 + t * 0.3;
      if (glow) { glow.visible = true; glow.position.set(x, y, z); glow.scale.setScalar(sc * 0.55); glow.material.opacity = o * dens * (p.glowAmt ?? 0.35); }
    }
  } };
});

// ---------------------------------------------------------------- vortex
// Dark dust and violet sparks circling a vertical axis, climbing as they go; "keys" fade it in and out (0..1).
vfx.add("vortex", (p, seed) => {
  const n = p.count ?? 140, c: [number, number, number] = p.centre ?? [0, 0, 0], R = p.radius ?? 3, H = p.height ?? 6, w = p.speed ?? 3;
  const r = rng(seed), g = new THREE.Group();
  const parts = Array.from({ length: n }, (_, i) => {
    const spark = i % 4 === 0, s = sprite(spark ? (p.glow ?? "#9a5cff") : (p.color ?? "#0c0a14"), spark); g.add(s);
    return { s, spark, q: [r(), r(), r(), r(), r()] };
  });
  return { object: g, update: (f) => {
    const t = f / 30, k = Math.max(0, key(p.keys, f, 1));
    g.visible = k > 0.005;
    if (!g.visible) return;
    for (const { s, spark, q } of parts) {
      const climb = frac(q[3] + t * 0.18 * (0.6 + q[4])), a = q[0] * 6.283 + t * w * (0.7 + q[1] * 0.6);
      const rr = R * (0.55 + q[2] * 0.6) * (0.85 + climb * 0.3);
      s.position.set(c[0] + Math.cos(a) * rr, c[1] + climb * H, c[2] + Math.sin(a) * rr);
      s.scale.setScalar(spark ? 0.12 + q[4] * 0.1 : 0.35 + q[4] * 0.45);
      s.material.opacity = k * Math.sin(Math.PI * climb) * (spark ? 0.9 : 0.55);
    }
  } };
});

// ---------------------------------------------------------------- light
// A bare point light for a shot (a violet glow off a shadow blade, a red alarm): "keys" scale its intensity over time.
vfx.add("light", (p) => {
  const l = new THREE.PointLight(p.color ?? "#9a5cff", p.intensity ?? 20, p.distance ?? 16, p.decay ?? 1.6);
  l.position.set(...((p.pos ?? [0, 3, 0]) as [number, number, number]));
  return { object: l, update: (f) => { l.intensity = (p.intensity ?? 20) * Math.max(0, key(p.keys, f, 1)); } };
});

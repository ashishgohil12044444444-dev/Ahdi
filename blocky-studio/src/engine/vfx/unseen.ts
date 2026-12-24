// "Unseen": what is left of a person who is no longer thought of: soft grey wisps that peel off the body and rise.
// Normal blending (fog, not light). Stateless: a pure function of the frame.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { vfx } from "./index";

let PUFF: THREE.Texture | null = null;
const puff = () => PUFF ??= (() => {
  const S = 128, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!;
  for (let k = 0; k < 7; k++) {
    const x = S / 2 + (hash01(k, 3) - 0.5) * S * 0.35, y = S / 2 + (hash01(k, 4) - 0.5) * S * 0.35, r = S * (0.18 + hash01(k, 5) * 0.2);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  }
  return new THREE.CanvasTexture(c);
})();
const key = (keys: { f: number; v: number }[] | undefined, f: number, d: number) => {
  if (!keys?.length) return d; if (f <= keys[0].f) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) { const a = keys[i - 1], b = keys[i]; return a.v + (b.v - a.v) * ((f - a.f) / Math.max(1e-6, b.f - a.f)); }
  return keys[keys.length - 1].v;
};

// { pos: [x, z] feet of the person, h: height, w: width, count, color, opacity, keys: level 0..1, rise (studs/frame), life (frames) }
vfx.add("wisps", (p, seed) => {
  const g = new THREE.Group(), n = p.count ?? 60, life = p.life ?? 70, h = p.h ?? 5.2, w = p.w ?? 2.2;
  const [px, pz] = (p.pos ?? [0, 0]) as number[], base = new THREE.Color(p.color ?? "#9aa4ae");
  const items = Array.from({ length: n }, (_, i) => {
    const m = new THREE.SpriteMaterial({ map: puff(), color: base, transparent: true, depthWrite: false, opacity: 0, fog: true });
    const s = new THREE.Sprite(m); g.add(s);
    return { s, ph: hash01(i, seed) * life, x: (hash01(i, seed + 1) - 0.5) * w, y: hash01(i, seed + 2) * h, z: (hash01(i, seed + 3) - 0.5) * 1.2, sz: 0.5 + hash01(i, seed + 4) * 1.3, dx: (hash01(i, seed + 5) - 0.5) * 0.05, spin: (hash01(i, seed + 6) - 0.5) * 0.04 };
  });
  return { object: g, update: (f) => {
    const lv = Math.max(0, Math.min(1, key(p.keys, f, 1)));
    for (const q of items) {
      const age = (f + q.ph) % life, u = age / life;
      q.s.position.set(px + q.x * (1 + u * 0.8) + q.dx * age, q.y + age * (p.rise ?? 0.035), pz + q.z * (1 + u * 0.6));
      q.s.scale.setScalar(q.sz * (0.6 + u * 1.4));
      q.s.material.rotation = q.ph + age * q.spin;
      q.s.material.opacity = (p.opacity ?? 0.4) * lv * Math.sin(Math.PI * u);
      q.s.visible = lv > 0.01;
    }
  } };
});

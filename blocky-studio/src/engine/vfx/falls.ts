// "Everybody Falls": cartoon dizzy stars over a bonked head, phone notification bubbles popping over heads, a quick spray of
// water drops and soap bubbles. Normal blending (no glow). Stateless: pure functions of the frame.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { vfx } from "./index";

const canvasT = (S: number, H: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = S; c.height = H; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let STAR: THREE.Texture | null = null;
const starTex = () => STAR ??= canvasT(128, 128, (g) => {
  g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 24 : 56; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath();
  g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#7a4a10"; g.stroke();
  g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(52, 50, 8, 0, 7); g.fill();
});
const bubbleTex = (kind: number) => canvasT(160, 128, (g) => { // a phone notification: a white rounded card with an app dot and two text lines
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  g.fillStyle = "rgba(0,0,0,0.18)"; rr(10, 16, 144, 92, 22); g.fill();
  g.fillStyle = "#ffffff"; rr(6, 8, 144, 92, 22); g.fill();
  g.fillStyle = ["#3ab86a", "#2a8ad8", "#e84a6a", "#f2a01e"][kind % 4]; g.beginPath(); g.arc(40, 54, 20, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.font = "900 26px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["✉", "♥", "★", "☎"][kind % 4], 40, 55);
  g.fillStyle = "#3a3e46"; g.fillRect(70, 38, 64, 10); g.fillStyle = "#a8aeb8"; g.fillRect(70, 58, 50, 9);
  g.fillStyle = "#e8302a"; g.beginPath(); g.arc(140, 16, 14, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "900 18px Arial"; g.fillText(String(1 + (kind % 9)), 140, 17);
});
let DROP: THREE.Texture | null = null, BUB: THREE.Texture | null = null;
const dropTex = () => DROP ??= canvasT(64, 64, (g) => { const gr = g.createRadialGradient(28, 26, 2, 32, 32, 26); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.5, "rgba(190,225,240,0.8)"); gr.addColorStop(1, "rgba(150,200,225,0)"); g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); });
const bubTex = () => BUB ??= canvasT(64, 64, (g) => { g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.stroke(); g.fillStyle = "rgba(230,240,255,0.25)"; g.fill(); g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(22, 22, 6, 0, 7); g.fill(); });
const sprite = (map: THREE.Texture) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.renderOrder = 40; return s; };

/** { pos: [x, y, z] centre over the head, start, life (frames, default 60), count (5), radius (0.9), size (0.45) } */
vfx.add("dizzy", (p, seed) => {
  const g = new THREE.Group(), n = p.count ?? 5, start = p.start ?? 0, life = p.life ?? 60, R = p.radius ?? 0.9, size = p.size ?? 0.45;
  g.position.set(...((p.pos ?? [0, 5.6, 0]) as [number, number, number]));
  const stars = Array.from({ length: n }, () => { const s = sprite(starTex()); g.add(s); return s; });
  return { object: g, update: (f) => {
    const t = f - start, on = t >= 0 && t < life;
    stars.forEach((s, i) => {
      s.visible = on; if (!on) return;
      const a = t * 0.16 + (i / n) * Math.PI * 2, k = Math.min(1, t / 6) * Math.min(1, (life - t) / 10);
      s.position.set(Math.cos(a) * R, Math.sin(a * 2 + i) * 0.12, Math.sin(a) * R * 0.55); s.scale.setScalar(size * (0.8 + 0.2 * Math.sin(t * 0.4 + i)) * k);
      (s.material as THREE.SpriteMaterial).opacity = k; (s.material as THREE.SpriteMaterial).rotation = t * 0.1 + i;
    });
  } };
});
/** notification cards popping over heads. items: [{ pos: [x, y, z], at: frame, kind }]; off: frame they all pop away (the chimes cut out);
 *  size (default 1.1), life (frames a card stays before it fades, default 40; with off set they stay until off) */
vfx.add("notifs", (p) => {
  const g = new THREE.Group(), items = (p.items ?? []) as { pos: number[]; at: number; kind?: number }[], size = p.size ?? 1.1, life = p.life ?? 40, off = p.off as number | undefined;
  const ss = items.map((it, i) => { const s = sprite(bubbleTex(it.kind ?? i)); s.position.set(it.pos[0], it.pos[1], it.pos[2]); g.add(s); return s; });
  return { object: g, update: (f) => {
    ss.forEach((s, i) => {
      const it = items[i], t = f - it.at, end = off ?? it.at + life;
      let k = 0;
      if (t >= 0 && f < end) k = Math.min(1, t / 4);
      else if (f >= end && f < end + 6 && t >= 0) k = 1 - (f - end) / 6;
      const pop = t >= 0 && t < 6 ? 1 + 0.25 * Math.sin((t / 6) * Math.PI) : 1, shrink = off !== undefined && f >= off ? 1 + (f - off) * 0.08 : 1;
      s.visible = k > 0.01; s.scale.set(size * 1.25 * pop * shrink, size * pop * shrink, 1); s.position.y = it.pos[1] + Math.max(0, t) * 0.004;
      (s.material as THREE.SpriteMaterial).opacity = k;
    });
  } };
});
/** a burst of water drops (kind "drops") or soap bubbles ("bubbles") at `start`: { pos, start, count, spread, up, life, size } */
vfx.add("spray", (p, seed) => {
  const g = new THREE.Group(), n = p.count ?? 30, start = p.start ?? 0, life = p.life ?? 26, spread = p.spread ?? 1.4, up = p.up ?? 0.5, size = p.size ?? 0.35, bubbles = p.kind === "bubbles";
  g.position.set(...((p.pos ?? [0, 0, 0]) as [number, number, number]));
  const it = Array.from({ length: n }, (_, i) => { const s = sprite(bubbles ? bubTex() : dropTex()); g.add(s); const a = hash01(i, seed) * Math.PI * 2, sp = 0.4 + hash01(i, seed + 1) * 0.8; return { s, vx: Math.cos(a) * sp * spread * 0.12, vz: Math.sin(a) * sp * spread * 0.12, vy: up * (0.5 + hash01(i, seed + 2)), k: 0.6 + hash01(i, seed + 3) * 0.8, lag: Math.floor(hash01(i, seed + 4) * 4) }; });
  return { object: g, update: (f) => {
    for (const q of it) {
      const t = f - start - q.lag, on = t >= 0 && t < life; q.s.visible = on; if (!on) continue;
      const grav = bubbles ? -0.004 : 0.03;
      q.s.position.set(q.vx * t, q.vy * t - grav * t * t, q.vz * t);
      q.s.scale.setScalar(size * q.k * (bubbles ? 1 + t * 0.01 : 1));
      (q.s.material as THREE.SpriteMaterial).opacity = Math.min(1, (life - t) / 8);
    }
  } };
});

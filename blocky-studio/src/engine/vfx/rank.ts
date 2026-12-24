// "Triple Zero": the glowing Heartbeat Rank that floats over every citizen's head. A tag is a billboard (a sprite) with
// the rank drawn in a glowing style, and a soft halo behind it. Tags can flicker, glitch, flip like a card (the text
// changes at the edge-on moment), pop in, and fly (torn out of a chest, pulled back home).
import * as THREE from "three";
import { hash01 } from "../core/rng";

export type TagStyle = { fill: string; glow: string; stroke: string; frame?: string; ice?: boolean };
export const TAG_STYLES: Record<string, TagStyle> = {
  num: { fill: "#ffffff", glow: "#6ac8ff", stroke: "#0a1a30" },          // an ordinary citizen
  zero: { fill: "#eafcff", glow: "#4fe0ff", stroke: "#06202a" },         // Jax's flickering triple zero
  gold: { fill: "#fff2b8", glow: "#ffb020", stroke: "#4a2a00", frame: "#ffd060" }, // Sovereign 0
  admin: { fill: "#eaffff", glow: "#30f0ff", stroke: "#003040", frame: "#7ff8ff" }, // Infinity System Admin
  error: { fill: "#ffb0a8", glow: "#ff2a2a", stroke: "#2a0000" },        // the ERROR over Dad's head
  frozen: { fill: "#f0faff", glow: "#9ad8ff", stroke: "#10304a", ice: true },  // Mom's frozen rank
  stolen: { fill: "#f4d8ff", glow: "#b040ff", stroke: "#20002a" },       // a rank in the Puppeteer's hands
  dead: { fill: "#8a8e96", glow: "#000000", stroke: "#1a1a1e" },         // a rank that was taken: dashes
  red: { fill: "#ffd0d0", glow: "#ff2030", stroke: "#300008", frame: "#ff4050" },
};
const FONT = (px: number) => `900 ${Math.round(px)}px "Orbitron", "Poppins", "Arial Black", Arial, sans-serif`;
const cache = new Map<string, { tex: THREE.Texture; aspect: number }>();

/** the texture of one tag. "|" splits a big first line from a small second line ("∞|SYSTEM ADMIN"). glitch 1..3 = a torn variant */
export const tagTexture = (text: string, style: string, glitch = 0) => {
  const k = text + "\u0001" + style + "\u0001" + glitch;
  const hit = cache.get(k); if (hit) return hit;
  const st = TAG_STYLES[style] ?? TAG_STYLES.num;
  const [l1, l2] = text.split("|");
  const H = 256, big = l2 ? 120 : 150, small = 56;
  const meas = document.createElement("canvas").getContext("2d")!;
  meas.font = FONT(big); const w1 = meas.measureText(l1).width;
  meas.font = FONT(small); const w2 = l2 ? meas.measureText(l2).width : 0;
  const W = Math.min(2048, Math.max(256, Math.ceil(Math.max(w1, w2) + 120)));
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const y1 = l2 ? 100 : 132, y2 = 200;
  const draw = (dx: number, color: string | null, blur: number) => {
    g.save(); g.translate(dx, 0);
    g.shadowColor = st.glow; g.shadowBlur = blur;
    g.font = FONT(big); g.lineWidth = 16; g.strokeStyle = st.stroke; g.strokeText(l1, W / 2, y1);
    g.fillStyle = color ?? st.fill; g.fillText(l1, W / 2, y1);
    if (l2) { g.font = FONT(small); g.lineWidth = 10; g.strokeText(l2, W / 2, y2); g.fillText(l2, W / 2, y2); }
    g.restore();
  };
  if (st.frame) { // a thin bracket frame round the rank (gold, admin, red)
    g.save(); g.strokeStyle = st.frame; g.shadowColor = st.glow; g.shadowBlur = 20; g.lineWidth = 6;
    const x0 = 20, x1 = W - 20, t = 14, b = H - 14, L = 46;
    for (const [x, sx] of [[x0, 1], [x1, -1]] as const) { g.beginPath(); g.moveTo(x + sx * L, t); g.lineTo(x, t); g.lineTo(x, b); g.lineTo(x + sx * L, b); g.stroke(); }
    g.restore();
  }
  if (glitch) { // a torn signal: cyan and red copies pulled apart, a band of the text slid sideways
    g.globalCompositeOperation = "lighter";
    draw(-10 - glitch * 4, "#00e8ff", 0); draw(10 + glitch * 4, "#ff3050", 0);
    g.globalCompositeOperation = "source-over";
    draw(0, null, 26);
    const band = 40 + glitch * 22, h = 22 + glitch * 6, img = g.getImageData(0, band, W, h);
    g.clearRect(0, band, W, h); g.putImageData(img, (glitch % 2 ? 1 : -1) * (24 + glitch * 10), band);
  } else {
    draw(0, null, 34); draw(0, null, 0);
  }
  if (st.ice) { // frost: pale crystals growing from the corners, a few cracks
    g.save(); g.strokeStyle = "rgba(220,245,255,0.9)"; g.lineWidth = 4; g.shadowColor = "#9ad8ff"; g.shadowBlur = 10;
    for (let i = 0; i < 18; i++) {
      const x = hash01(i, 3) * W, y = hash01(i, 5) < 0.5 ? 20 + hash01(i, 7) * 50 : H - 20 - hash01(i, 7) * 50, a = hash01(i, 9) * Math.PI * 2, L = 18 + hash01(i, 11) * 30;
      g.beginPath(); g.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      g.beginPath(); g.moveTo(x - Math.cos(a + 1.05) * L * 0.6, y - Math.sin(a + 1.05) * L * 0.6); g.lineTo(x + Math.cos(a + 1.05) * L * 0.6, y + Math.sin(a + 1.05) * L * 0.6); g.stroke();
    }
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const out = { tex, aspect: W / H }; cache.set(k, out); return out;
};

let HALO: THREE.Texture | null = null;
const haloTex = () => HALO ??= (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.35, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

/** one floating tag: call set() every frame. Position is the bottom-centre of the tag. */
export class Tag {
  readonly group = new THREE.Group();
  private sprite: THREE.Sprite;
  private halo: THREE.Sprite;
  private key = "";
  constructor(private size = 0.9, occlude = true) {
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: occlude, fog: false, toneMapped: false }));
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), transparent: true, depthWrite: false, depthTest: occlude, fog: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.sprite.center.set(0.5, 0); this.halo.center.set(0.5, 0.25);
    this.sprite.renderOrder = 20; this.halo.renderOrder = 19;
    this.group.add(this.halo, this.sprite);
  }
  /** text/style, opacity 0..1, squash 0..1 (a card flip: |cos|), scale multiplier, glitch variant 0..3 */
  set(text: string, style: string, opacity = 1, squash = 1, scale = 1, glitch = 0) {
    const k = text + style + glitch;
    const t = tagTexture(text, style, glitch);
    if (k !== this.key) { this.key = k; this.sprite.material.map = t.tex; this.sprite.material.needsUpdate = true; }
    const h = this.size * scale * (text.includes("|") ? 1.25 : 1), w = h * t.aspect;
    this.sprite.scale.set(Math.max(1e-3, w * squash), h, 1);
    this.sprite.material.opacity = opacity;
    const st = TAG_STYLES[style] ?? TAG_STYLES.num;
    this.halo.material.color.set(st.glow); this.halo.material.opacity = opacity * (style === "dead" ? 0 : 0.55);
    this.halo.scale.set(Math.max(1e-3, w * 1.25 * squash), h * 1.9, 1);
    this.group.visible = opacity > 0.01;
  }
}

/** a stable flicker: 1 most of the time, short dips and stutters (amount 0..1) */
export const flicker = (f: number, seed: number, amount: number) => {
  if (amount <= 0) return 1;
  const s = Math.floor(f / 2), r = hash01(s, seed), r2 = hash01(s * 3 + 1, seed + 7);
  if (r < 0.12 * amount) return 0.15 + 0.3 * r2;      // a drop-out
  if (r < 0.3 * amount) return 0.6 + 0.3 * r2;        // a dip
  return 0.92 + 0.08 * Math.sin(f * 1.3 + seed);
};
/** which torn variant to show on this frame (0 = clean) */
export const glitchAt = (f: number, seed: number, amount: number) => {
  if (amount <= 0) return 0;
  const s = Math.floor(f / 2), r = hash01(s * 5 + 2, seed + 11);
  return r < 0.22 * amount ? 1 + Math.floor(hash01(s, seed + 3) * 3) : 0;
};

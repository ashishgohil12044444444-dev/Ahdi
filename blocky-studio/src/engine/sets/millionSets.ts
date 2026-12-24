// "Trust Nobody": the one-million game hall. Floors at y = 0, units are studs (a person is 5.2 tall).
// A dark, rich game-show hall: walnut and brass, burgundy damask, a polished stone floor. The only glowing things are the big
// screen, the small lectern displays and a few warm sconces (kept dim: no neon, low bloom).
//
// Everything is laid out round C = (0, -26), the foot of the screen wall:
//   SCREEN WALL along z = -26.6 (faces +Z). The big screen: 28 x 15.75, centred (0, 16.9, -26.2), bottom edge y 9.
//     Under it the round VAULT DOOR (r 4.2, centre (0, 4.75, -26.3)) on a low dais (z -26.6..-22.4, top y 0.5), coin piles on
//     pedestals at x +-8.5 (z -23.6), velvet-rope stanchions across the front of the dais (z -21.6, x -6..6).
//     Timer columns at x +-17.4 (z -25.3): a small timer display at y 11.
//   PODIUMS: eight, on the arc of radius 24 round C at angles (from +Z toward +X) -47 -34 -21 -8 8 21 34 47 degrees:
//     k: 0 (-17.55, -9.63)  1 (-13.42, -6.10)  2 (-8.60, -3.59)  3 (-3.34, -2.23)  4 (3.34, -2.23)  5 (8.60, -3.59)
//        6 (13.42, -6.10)  7 (17.55, -9.63).
//     Each: a hexagonal platform (r 2.2, top y 0.9). The player stands 0.5 out from the platform centre (away from C), facing C;
//     the LECTERN stands 1.35 in from the centre (toward C): 2.8 wide, top y 3.0 (hip height), its front (facing C) carries the name plate and
//     the balance display; a keypad on its sloped top faces the player.
//   HOST BOOTH: a balcony on the screen wall at (22, -23.2), floor y 7.6, facing yaw -52 (toward (0, -6)); glass front,
//     desk with a boom mic (just left of his face), monitors, the big red button; roof at 7.6 above the booth floor.
//     The host stands at (22.15, -23.32) (y 7.6), yaw -52.
//   FLOOR: polished dark stone; a brass ring inlaid on the podium arc (r 24 round C) and a big coin emblem at (0, -15) (r 6);
//     a red carpet from z 1 to z 13 along x = 0 (width 2.4) between podiums 3 and 4.
//   STANDS: tiered, round C, radius 33..43, angles -56..56 degrees, four tiers (2.5 deep, 1.3 rise); seat a crowd there with
//     ring { c: [0, -26], r0: 33, r1: 43, a0: -54, a1: 54, tier: [2.5, 1.3] }. Aisle stairs at -30, 0 and 30 degrees.
//   WALLS: a 24-sided ring of radius 50 round C (walnut wainscot to y 5, burgundy damask above, brass pilasters, sconces),
//     ceiling y 30 with a coffer grid; a lighting truss ring (r 15, y 21) round (0, -12) with hanging spot cans.
//
// Params (keyed values take [{f, v}] on the shot's frames):
//   screen  "logo" | "rules" | "timer" | "board" | "host" | "off" ; timer: seconds shown (keyed) ; bal: eight balances (keyed each)
//   demo    the balance on the rules card (keyed: roll it down to 0)
//   codes   [{k, at, text}] code cards rising from podium k's keypad at frame `at`
//   house   0..1 how bright the hall's own lamps are (sconces, truss cans, stand lights); spot: the host booth's spotlight on
//   lit     podium index whose lectern glows gold; pspot: podium index lit by a spotlight from the truss
import * as THREE from "three";
import { rng } from "../core/rng";
import type { Vfx } from "../vfx";
import { box, cyl, grime, halo, keyed, M } from "./trainKit";
import { disc, group } from "./fallsSets";
import { MT, plane, tex } from "./heartbeatSets";

type Key = { f: number; v: number; ease?: string };
type Num = number | Key[];
const val = (v: Num | undefined, f: number, def: number) => (v === undefined ? def : typeof v === "number" ? v : keyed(v, f, def));
const d2r = Math.PI / 180;
const C: [number, number] = [0, -26];
export const PODIUM_ANG = [-47, -34, -21, -8, 8, 21, 34, 47];
export const NAMES = ["ZARA", "BRUNO", "PIP", "YOU", "JAX", "MILO", "NOVA", "REX"];
const FONT = (px: number, w = 800) => `${w} ${Math.round(px)}px "Poppins", "Montserrat", "Arial Black", Arial, sans-serif`;

export type MillionParams = {
  seed: number; screen: string; timer: Num; bal: Num[]; demo: Num; codes: { k: number; at: number; text: string }[];
  house: number; spot: boolean; lit: number; crowdLights: boolean; pspot: number;
};
export const MILLION_DEFAULTS: MillionParams = {
  seed: 7, screen: "logo", timer: 10, demo: 1000000, bal: Array(8).fill(1000000), codes: [], house: 1, spot: true, lit: -1, crowdLights: true, pspot: -1,
};

// ---------------------------------------------------------------- textures
const marble = () => tex("mg_marble", 1024, 1024, (g, w, h) => {
  const r = rng(11), n = 4, s = w / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = new THREE.Color("#2a2628").offsetHSL(0, 0, (r() - 0.5) * 0.03);
    g.fillStyle = k.getStyle(); g.fillRect(x * s, y * s, s, s);
    // veins: thin pale wandering lines
    for (let v = 0; v < 4; v++) {
      g.strokeStyle = `rgba(200,190,180,${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 2;
      g.beginPath(); let px = x * s + r() * s, py = y * s; g.moveTo(px, py);
      for (let q = 0; q < 8; q++) { px += (r() - 0.5) * s * 0.3; py += s / 8; g.lineTo(px, py); } g.stroke();
    }
    g.fillStyle = "rgba(255,255,255,0.03)"; g.fillRect(x * s + 6, y * s + 6, s * 0.5, s * 0.2);
  }
  g.strokeStyle = "rgba(10,8,8,0.85)"; g.lineWidth = 4;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  g.strokeStyle = "rgba(196,150,60,0.55)"; g.lineWidth = 2;                       // a hairline of brass in every joint
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s + 3, 0); g.lineTo(i * s + 3, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s + 3); g.lineTo(w, i * s + 3); g.stroke(); }
});
const walnut = (key: string, base = "#4a2e1c") => tex("mg_walnut" + key, 512, 512, (g, w, h) => {
  const r = rng(key.length * 7 + 3), c = new THREE.Color(base);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 2) { const k = c.clone().offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.06); g.fillStyle = k.getStyle(); g.globalAlpha = 0.5; g.fillRect(x, 0, 2, h); }
  g.globalAlpha = 1;
  for (let q = 0; q < 26; q++) {                       // grain: long soft curves
    g.strokeStyle = `rgba(30,16,8,${0.12 + r() * 0.15})`; g.lineWidth = 1 + r() * 2.5; const x0 = r() * w;
    g.beginPath(); g.moveTo(x0, 0); g.bezierCurveTo(x0 + (r() - 0.5) * 60, h * 0.33, x0 + (r() - 0.5) * 60, h * 0.66, x0 + (r() - 0.5) * 40, h); g.stroke();
  }
  g.fillStyle = "rgba(255,230,200,0.05)"; g.fillRect(0, 0, w, h * 0.04);
});
const damask = () => tex("mg_damask", 512, 512, (g, w, h) => {
  g.fillStyle = "#5a1620"; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(30,6,10,0.45)";
  for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) {
    const ox = x + 64 + (((y / 128) % 2) ? 64 : 0), oy = y + 64;
    g.beginPath(); g.ellipse(ox, oy, 22, 44, 0, 0, 7); g.fill();
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(ox + sx * 26, oy - 10, 10, 24, sx * 0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(ox + sx * 18, oy + 34, 8, 14, -sx * 0.5, 0, 7); g.fill(); }
    g.beginPath(); g.arc(ox, oy - 52, 8, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(210,160,70,0.10)"; g.lineWidth = 2;
  for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  grime(g, w, h, 5, 0.2, false);
});
const carpet = () => tex("mg_carpet", 256, 512, (g, w, h) => {
  g.fillStyle = "#8a1a24"; g.fillRect(0, 0, w, h);
  const r = rng(4); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,200,200"},${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
  g.fillStyle = "#d4a52e"; g.fillRect(14, 0, 8, h); g.fillRect(w - 22, 0, 8, h);
  g.fillStyle = "#5a0e16"; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
});
const seats = () => tex("mg_seats", 512, 128, (g, w) => {
  g.fillStyle = "#2a1418"; g.fillRect(0, 0, w, 128);
  for (let x = 0; x < w; x += 64) {
    g.fillStyle = "#7a1a26"; g.fillRect(x + 6, 10, 52, 70); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x + 6, 62, 52, 18);
    g.fillStyle = "#c8a03a"; g.beginPath(); g.arc(x + 32, 98, 6, 0, 7); g.fill();          // the seat number disc
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x + 10, 14, 44, 8);
  }
});
/** the coin emblem: a gold coin with a star, ringed with small studs, "THE MILLION" round the rim */
const emblem = (key: string, bg: string | null) => tex("mg_emblem" + key, 1024, 1024, (g, w) => {
  const c = w / 2;
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, w); }
  const gr = g.createRadialGradient(c - 120, c - 160, 40, c, c, c);
  gr.addColorStop(0, "#ffe9a0"); gr.addColorStop(0.55, "#d6a632"); gr.addColorStop(1, "#8a6418");
  g.fillStyle = gr; g.beginPath(); g.arc(c, c, c * 0.96, 0, 7); g.fill();
  g.strokeStyle = "#6a4a10"; g.lineWidth = 16; g.beginPath(); g.arc(c, c, c * 0.9, 0, 7); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.arc(c, c, c * 0.66, 0, 7); g.stroke();
  g.fillStyle = "#6a4a10";
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * c * 0.93, c + Math.sin(a) * c * 0.93, 7, 0, 7); g.fill(); }
  // the star
  g.fillStyle = "#fff0b8"; g.strokeStyle = "#7a5414"; g.lineWidth = 10; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? c * 0.22 : c * 0.5; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.stroke();
  // rim text
  g.fillStyle = "#5a3c0c"; g.font = FONT(78, 900); g.textAlign = "center"; g.textBaseline = "middle";
  const txt = "THE MILLION  •  THE MILLION  •  ";
  for (let i = 0; i < txt.length; i++) {
    const a = -Math.PI / 2 + (i / txt.length) * Math.PI * 2; g.save(); g.translate(c + Math.cos(a) * c * 0.78, c + Math.sin(a) * c * 0.78); g.rotate(a + Math.PI / 2); g.fillText(txt[i], 0, 0); g.restore();
  }
});
const fmt = (n: number) => Math.max(0, Math.round(n)).toLocaleString("en-US");
/** a small coin glyph (for displays) */
const coin = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  gr.addColorStop(0, "#ffe9a0"); gr.addColorStop(1, "#b8861e"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = "#6a4a10"; g.lineWidth = r * 0.14; g.beginPath(); g.arc(x, y, r * 0.72, 0, 7); g.stroke();
  g.fillStyle = "#7a5414"; g.font = FONT(r * 1.1, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("M", x, y + r * 0.05);
};

// ---------------------------------------------------------------- live displays (canvas textures redrawn when their content changes)
const live = (w: number, h: number) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { c, t, g: c.getContext("2d")! };
};
const scanlines = (g: CanvasRenderingContext2D, w: number, h: number, a = 0.07) => { g.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5); };
const vignette = (g: CanvasRenderingContext2D, w: number, h: number, a = 0.55) => {
  const gr = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.62); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${a})`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
};
const drawScreen = (g: CanvasRenderingContext2D, w: number, h: number, mode: string, timer: number, bal: number[], demo: number) => {
  // deep burgundy-to-black background with a faint diamond lattice
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#2a0a12"); bg.addColorStop(1, "#0c0406");
  g.fillStyle = mode === "off" ? "#050506" : bg; g.fillRect(0, 0, w, h);
  if (mode === "off") { g.strokeStyle = "rgba(255,255,255,0.04)"; g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40); return; }
  g.strokeStyle = "rgba(212,165,46,0.07)"; g.lineWidth = 2;
  for (let x = -h; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); }
  g.textAlign = "center"; g.textBaseline = "middle";
  const gold = (y0: number, y1: number) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, "#fff0b0"); gr.addColorStop(0.5, "#e6b844"); gr.addColorStop(1, "#a8761c"); return gr; };
  const title = (s: string, y: number, px: number, fill: string | CanvasGradient = gold(y - px / 2, y + px / 2)) => {
    g.font = FONT(px, 900); g.lineJoin = "round"; g.strokeStyle = "#1a0a04"; g.lineWidth = px * 0.14; g.strokeText(s, w / 2, y); g.fillStyle = fill; g.fillText(s, w / 2, y);
  };
  // everything that matters sits in the middle 40% of the width: a 9:16 frame only ever sees that much of the screen
  if (mode === "logo") {
    coin(g, w / 2, h * 0.3, h * 0.17);
    title("THE MILLION", h * 0.6, h * 0.1);
    g.fillStyle = "#e8d8b8"; g.font = FONT(h * 0.045, 700); g.fillText("EVERY PLAYER STARTS WITH", w / 2, h * 0.72);
    coin(g, w / 2 - h * 0.25, h * 0.85, h * 0.045); title(fmt(bal[0]), h * 0.85, h * 0.085, "#fff0c0");
  } else if (mode === "rules") {
    title("THE CATCH", h * 0.13, h * 0.1);
    g.fillStyle = "#f0e2c8"; g.font = FONT(h * 0.055, 800); g.fillText("PICK ONE PLAYER", w / 2, h * 0.27);
    // one player's card: a little avatar, a name, the balance rolling down to zero
    const x0 = w * 0.32, x1 = w * 0.68, y0 = h * 0.35, y1 = h * 0.7, zero = demo <= 0.5;
    g.fillStyle = zero ? "#2a0806" : "#1a0c08"; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.strokeStyle = zero ? "#ff4a3a" : "#d4a52e"; g.lineWidth = 8; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = "#3a2a20"; g.fillRect(w / 2 - h * 0.05, y0 + h * 0.04, h * 0.1, h * 0.1); g.fillRect(w / 2 - h * 0.08, y0 + h * 0.15, h * 0.16, h * 0.06);
    g.fillStyle = "#e8d8b8"; g.font = FONT(h * 0.07, 900); g.fillText("?", w / 2, y0 + h * 0.095);
    coin(g, x0 + h * 0.08, y1 - h * 0.08, h * 0.045);
    g.fillStyle = zero ? "#ff4a3a" : "#ffd870"; g.font = FONT(h * 0.08, 900); g.textAlign = "right"; g.fillText(fmt(demo), x1 - h * 0.04, y1 - h * 0.075); g.textAlign = "center";
    g.fillStyle = "#f0e2c8"; g.font = FONT(h * 0.05, 800); g.fillText("WHEN THEY HIT ZERO,", w / 2, h * 0.79);
    g.fillStyle = zero ? "#ffd870" : "#f0e2c8"; g.fillText("YOU WIN", w / 2, h * 0.86);
  } else if (mode === "timer") {
    const s = Math.max(0, Math.ceil(timer - 1e-6)), red = timer <= 5.5;
    const txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    g.fillStyle = red ? "rgba(140,10,10,0.35)" : "rgba(0,0,0,0)"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e8d8b8"; g.font = FONT(h * 0.06, 800); g.fillText(red ? "FINAL SECONDS" : "TIME LEFT", w / 2, h * 0.2);
    g.font = FONT(h * 0.32, 900); g.lineWidth = h * 0.025; g.strokeStyle = "#140604"; g.strokeText(txt, w / 2, h * 0.53);
    g.fillStyle = red ? "#ff4232" : gold(h * 0.37, h * 0.69); g.fillText(txt, w / 2, h * 0.53);
    // the progress bar
    g.fillStyle = "rgba(255,255,255,0.1)"; g.fillRect(w * 0.3, h * 0.8, w * 0.4, h * 0.035);
    g.fillStyle = red ? "#ff4232" : "#d4a52e"; g.fillRect(w * 0.3, h * 0.8, w * 0.4 * Math.max(0, Math.min(1, timer <= 10 ? timer / 10 : (timer % 60 || 60) / 60)), h * 0.035);
  } else if (mode === "board") {
    title("BALANCES", h * 0.1, h * 0.075);
    const lo = Math.min(...bal), anyLow = bal.some((b) => b > lo + 1);
    for (let i = 0; i < 8; i++) {
      const x = w * 0.3, bw = w * 0.4, y = h * (0.18 + i * 0.098), bh = h * 0.085, isLo = anyLow && bal[i] <= lo + 1;
      g.fillStyle = isLo ? "rgba(150,16,16,0.8)" : "rgba(20,10,8,0.85)"; g.fillRect(x, y, bw, bh);
      g.strokeStyle = isLo ? "#ff5a40" : "rgba(212,165,46,0.8)"; g.lineWidth = 4; g.strokeRect(x, y, bw, bh);
      g.textAlign = "left"; g.fillStyle = "#f0e2c8"; g.font = FONT(bh * 0.5, 800); g.fillText(NAMES[i], x + bh * 0.3, y + bh / 2 + 2);
      g.textAlign = "right"; g.fillStyle = isLo ? "#ffb0a0" : bal[i] < 200000 ? "#ff9a5a" : "#ffd870"; g.font = FONT(bh * 0.55, 900); g.fillText(fmt(bal[i]), x + bw - bh * 0.25, y + bh / 2 + 2);
    }
    g.textAlign = "center";
  } else if (mode === "host") {
    g.fillStyle = "#040203"; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.3); gr.addColorStop(0, "rgba(212,165,46,0.4)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(230,210,170,0.55)"; g.font = FONT(h * 0.05, 700); g.fillText("ONE NAME LEFT", w / 2, h * 0.26);
    title("HOST", h * 0.52, h * 0.24);
    g.fillStyle = "rgba(230,210,170,0.4)"; g.font = FONT(h * 0.045, 700); g.fillText("WINNER", w / 2, h * 0.76);
  }
  scanlines(g, w, h); vignette(g, w, h, 0.45);
};
const drawPanel = (g: CanvasRenderingContext2D, w: number, h: number, name: string, b: number, gold: boolean) => {
  g.fillStyle = gold ? "#3a2a08" : "#0c0808"; g.fillRect(0, 0, w, h);
  g.fillStyle = gold ? "#e6b844" : "#2a1a10"; g.fillRect(0, 0, w, h * 0.36);
  g.fillStyle = gold ? "#1a0e02" : "#f0e2c8"; g.font = FONT(h * 0.24, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, w / 2, h * 0.19);
  const zero = b <= 0.5, low = b < 200000;
  coin(g, w * 0.13, h * 0.68, h * 0.17);
  g.textAlign = "right"; g.fillStyle = zero ? "#ff3a2a" : low ? "#ff9a5a" : "#ffd870"; g.font = FONT(h * 0.34, 900); g.fillText(fmt(b), w * 0.95, h * 0.69);
  scanlines(g, w, h, 0.1);
};
const drawCode = (g: CanvasRenderingContext2D, w: number, h: number, text: string) => {
  g.clearRect(0, 0, w, h);
  const r = h * 0.22;
  g.fillStyle = "rgba(14,10,18,0.92)"; g.strokeStyle = "#e6b844"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(6, 6, w - 12, h * 0.78 - 6, r); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.2, h * 0.78 - 4); g.lineTo(w * 0.16, h - 6); g.lineTo(w * 0.32, h * 0.78 - 4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ff8a6a"; g.font = FONT(h * 0.2, 800); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("SECRET CODE", w * 0.08, h * 0.24);
  g.fillStyle = "#fff0c0"; g.font = FONT(h * 0.3, 900); g.fillText(text, w * 0.08, h * 0.54);
};

// ---------------------------------------------------------------- props
const brass = () => M("#c8962e", { metalness: 0.75, roughness: 0.32 });
const coinPile = (parent: THREE.Object3D, x: number, z: number, seed: number, size = 1) => {
  const r = rng(seed), gold = M("#e0ac36", { metalness: 0.8, roughness: 0.28 }), gold2 = M("#c8922a", { metalness: 0.8, roughness: 0.35 });
  const g = group(parent, [x, 0, z]);
  // a mound of coins: stacks of thin discs, tallest in the middle, a few coins lying and leaning on the slope
  for (let i = 0; i < 44 * size; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 2.1 * size, hgt = Math.max(1, Math.round((1 - d / (2.2 * size)) * 9 * size + r() * 2));
    for (let k = 0; k < hgt; k++) { const c = disc(g, 0.34, 0.08, [Math.cos(a) * d + (r() - 0.5) * 0.06, 0.04 + k * 0.085, Math.sin(a) * d + (r() - 0.5) * 0.06], k % 3 ? gold : gold2, 18); c.castShadow = k === hgt - 1; }
  }
  for (let i = 0; i < 14 * size; i++) { const a = r() * Math.PI * 2, d = 2.2 * size + r() * 0.8; const c = disc(g, 0.34, 0.08, [Math.cos(a) * d, 0.18, Math.sin(a) * d], gold, 18); c.rotation.set(r() * 1.2, 0, r() * 1.2); }
  return g;
};
const stanchion = (parent: THREE.Object3D, x: number, z: number) => {
  const b = brass(); disc(parent, 0.45, 0.12, [x, 0.06, z], b, 20); cyl(parent, 0.08, 2.6, [x, 1.4, z], "y", b, 10); disc(parent, 0.16, 0.16, [x, 2.76, z], b, 14);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), b); ball.position.set(x, 2.92, z); ball.castShadow = true; parent.add(ball);
};
const rope = (parent: THREE.Object3D, a: [number, number], b: [number, number]) => {
  const mid = new THREE.Vector3((a[0] + b[0]) / 2, 1.9, (a[1] + b[1]) / 2);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], 2.55, a[1]), mid, new THREE.Vector3(b[0], 2.55, b[1]));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.09, 8), M("#7a0e1a", { roughness: 0.6 })); m.castShadow = true; parent.add(m);
};
const sconce = (parent: THREE.Object3D, pos: [number, number, number], yaw: number, k: number) => {
  const g = group(parent, pos, yaw), b = brass();
  box(g, [0.5, 1.2, 0.12], [0, 0, 0.06], b); cyl(g, 0.06, 0.7, [0, -0.1, 0.4], "z", b, 8);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.6, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#f2d8a8", emissive: new THREE.Color("#ffb860"), emissiveIntensity: 0.55 * k, side: THREE.DoubleSide, roughness: 0.8 }));
  shade.position.set(0, 0.25, 0.75); g.add(shade);
  if (k > 0) halo(g, [0, 0.3, 0.8], 2.2, "#ffb060", 0.32 * k);
};
const spotCan = (parent: THREE.Object3D, pos: [number, number, number], aim: [number, number, number], k: number) => {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g); g.lookAt(new THREE.Vector3(...aim));
  const body = M("#1a1a1e", { metalness: 0.5, roughness: 0.45 });
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.3, 16), body); can.rotation.x = Math.PI / 2; can.castShadow = true; g.add(can);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: new THREE.Color("#ffe0a8"), emissiveIntensity: 0.9 * k }));
  lens.position.z = 0.66; g.add(lens);
  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 16, Math.PI), body); yoke.rotation.z = Math.PI / 2; g.add(yoke);
  return g;
};
const rod = (parent: THREE.Object3D, a: [number, number, number], b: [number, number, number], r: number, mat: THREE.Material) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, va.distanceTo(vb), 8), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); m.castShadow = true; parent.add(m); return m;
};

// ---------------------------------------------------------------- the hall
export const buildMillionHall = (scene: THREE.Scene, p: MillionParams): Vfx[] => {
  const house = p.house, [cx, cz] = C, at = (ang: number, rad: number): [number, number] => [cx + Math.sin(ang * d2r) * rad, cz + Math.cos(ang * d2r) * rad];
  const B = brass(), darkWood = MT(walnut("dark", "#3a2214"), { roughness: 0.55 }), wood = MT(walnut("mid", "#5a3420"), { roughness: 0.5 });
  const black = M("#141216", { roughness: 0.5 }), velvet = M("#6a1220", { roughness: 0.95 });

  // ---- floor: polished stone, brass rings on the podium arc, the coin emblem, the red carpet
  const fl = marble(); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(7, 7);
  plane(scene, 112, 112, [0, 0, -6], MT(fl, { roughness: 0.32, metalness: 0.04 }), 0, -Math.PI / 2);
  for (const [r0, r1] of [[23.85, 24.15], [21.2, 21.35], [27.3, 27.45]]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160, 1, -80 * d2r, 160 * d2r), B);
    ring.rotation.x = -Math.PI / 2; ring.rotation.z = -Math.PI / 2; ring.position.set(cx, 0.012, cz); ring.receiveShadow = true; scene.add(ring);
  }
  const em = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshStandardMaterial({ map: emblem("floor", null), metalness: 0.55, roughness: 0.35, transparent: true }));
  em.rotation.x = -Math.PI / 2; em.position.set(0, 0.015, -15); em.receiveShadow = true; scene.add(em);
  const ringE = new THREE.Mesh(new THREE.RingGeometry(6.05, 6.4, 64), B); ringE.rotation.x = -Math.PI / 2; ringE.position.set(0, 0.014, -15); scene.add(ringE);
  const cp = carpet(); cp.wrapT = THREE.RepeatWrapping; cp.repeat.set(1, 6);
  box(scene, [2.4, 0.04, 12], [0, 0.02, 7], MT(cp, { roughness: 0.95 }));

  // ---- the screen wall: walnut panels framed in brass, the big screen, the vault door on its dais, the timer columns
  const WZ = -26.6;
  box(scene, [72, 32, 0.6], [0, 16, WZ - 0.3], darkWood, { uv: 6 });
  for (let x = -34; x <= 34; x += 4.25) box(scene, [0.18, 30, 0.14], [x, 15.5, WZ + 0.05], B, { cast: false });      // vertical brass strips
  for (const y of [4.6, 26.5]) box(scene, [72, 0.35, 0.3], [0, y, WZ + 0.1], B, { cast: false });
  box(scene, [72, 4.6, 0.3], [0, 2.3, WZ + 0.12], wood, { uv: 4 });                                                    // wainscot
  // the big screen in a stepped brass frame
  const scr = live(1600, 900);
  const scrMat = new THREE.MeshStandardMaterial({ map: scr.t, emissive: new THREE.Color("#ffffff"), emissiveMap: scr.t, emissiveIntensity: 0.55 * (0.6 + 0.4 * house), roughness: 0.4 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(28, 15.75), scrMat); screen.position.set(0, 16.875, WZ + 0.42); scene.add(screen);
  box(scene, [29.6, 17.35, 0.5], [0, 16.875, WZ + 0.15], black);
  for (const [w, h, x, y] of [[30.4, 0.5, 0, 25.0], [30.4, 0.5, 0, 8.75], [0.5, 16.75, -14.95, 16.875], [0.5, 16.75, 14.95, 16.875]] as const) box(scene, [w, h, 0.7], [x, y, WZ + 0.35], B);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), B); b.position.set(sx * 14.95, 16.875 + sy * 8.1, WZ + 0.7); scene.add(b); }
  // a valance with fringe over the screen and the hanging banners each side
  box(scene, [33, 1.6, 1.0], [0, 26.4, WZ + 0.8], velvet);
  for (let x = -16.2; x <= 16.2; x += 0.55) box(scene, [0.12, 0.5, 0.12], [x, 25.4, WZ + 1.3], B, { cast: false });
  for (const sx of [-1, 1]) {
    const bx = sx * 23.5;
    box(scene, [5.4, 0.3, 0.3], [bx, 25.5, WZ + 0.6], B);
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 13), new THREE.MeshStandardMaterial({ map: tex("mg_banner", 256, 640, (g, w, h) => {
      g.fillStyle = "#5a0e18"; g.fillRect(0, 0, w, h); g.fillStyle = "#d4a52e"; g.fillRect(10, 0, 8, h); g.fillRect(w - 18, 0, 8, h);
      g.beginPath(); g.moveTo(0, h - 60); g.lineTo(w / 2, h); g.lineTo(w, h - 60); g.lineTo(w, h); g.lineTo(0, h); g.fillStyle = "#000"; g.globalCompositeOperation = "destination-out"; g.fill(); g.globalCompositeOperation = "source-over";
      coin(g, w / 2, h * 0.3, w * 0.28);
      g.fillStyle = "#f0d890"; g.font = FONT(w * 0.2, 900); g.textAlign = "center"; g.save(); g.translate(w / 2, h * 0.62); g.fillText("1,000,000", 0, 0); g.restore();
      g.font = FONT(w * 0.13, 800); g.fillText("TRUST", w / 2, h * 0.72); g.fillText("NO ONE", w / 2, h * 0.79);
    }), transparent: true, side: THREE.DoubleSide, roughness: 0.9 }));
    ban.position.set(bx, 18.6, WZ + 0.75); ban.castShadow = true; scene.add(ban);
    // timer columns: fluted walnut with brass capitals, a small clock display
    const col = group(scene, [sx * 17.4, 0, WZ + 1.3]);
    for (let a = 0; a < 12; a++) box(col, [0.34, 22, 0.34], [Math.cos((a / 12) * Math.PI * 2) * 1.05, 11, Math.sin((a / 12) * Math.PI * 2) * 1.05], wood);
    disc(col, 1.05, 22, [0, 11, 0], darkWood, 24);
    disc(col, 1.6, 0.8, [0, 0.4, 0], B, 24); disc(col, 1.6, 0.8, [0, 22.2, 0], B, 24); disc(col, 1.3, 0.5, [0, 22.8, 0], darkWood, 24);
  }
  const tim = live(512, 256);
  for (const sx of [-1, 1]) {
    const m = new THREE.MeshStandardMaterial({ map: tim.t, emissive: new THREE.Color("#ffffff"), emissiveMap: tim.t, emissiveIntensity: 0.6, roughness: 0.4 });
    box(scene, [3.6, 2.0, 0.5], [sx * 17.4, 11, WZ + 2.45], black);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), m); d.position.set(sx * 17.4, 11, WZ + 2.71); scene.add(d);
    box(scene, [3.8, 0.2, 0.6], [sx * 17.4, 12.1, WZ + 2.45], B); box(scene, [3.8, 0.2, 0.6], [sx * 17.4, 9.9, WZ + 2.45], B);
  }
  // the dais and the vault door: concentric rings, bolts, a spoked wheel, hinges
  box(scene, [22, 0.5, 4.2], [0, 0.25, WZ + 2.1], darkWood); box(scene, [22.2, 0.08, 4.4], [0, 0.52, WZ + 2.1], B, { cast: false });
  box(scene, [23, 0.25, 0.6], [0, 0.125, WZ + 4.5], darkWood);
  const vg = group(scene, [0, 4.75, WZ + 0.35]); vg.rotation.x = Math.PI / 2;
  const steel = M("#8a8e96", { metalness: 0.8, roughness: 0.35 }), steelD = M("#4a4e56", { metalness: 0.8, roughness: 0.4 });
  disc(vg, 4.6, 0.5, [0, 0.1, 0], steelD, 48); disc(vg, 4.2, 0.7, [0, 0.35, 0], steel, 48); disc(vg, 3.3, 0.3, [0, 0.82, 0], steelD, 48); disc(vg, 3.0, 0.4, [0, 0.9, 0], steel, 48);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; disc(vg, 0.22, 0.3, [Math.cos(a) * 3.75, 0.8, Math.sin(a) * 3.75], B, 10); }
  disc(vg, 0.7, 0.5, [0, 1.2, 0], B, 20);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const s = box(vg, [2.4, 0.22, 0.22], [Math.cos(a) * 1.2, 1.35, Math.sin(a) * 1.2], B); s.rotation.y = -a; disc(vg, 0.2, 0.28, [Math.cos(a) * 2.4, 1.35, Math.sin(a) * 2.4], B, 10); }
  for (const y of [2.6, -2.6]) box(scene, [1.0, 1.4, 0.8], [-4.7, 4.75 + y, WZ + 0.6], steelD);
  for (const sx of [-1, 1]) {
    // coin pedestals with brass rims and piles of coins
    const px = sx * 8.5, pz = WZ + 3.0;
    disc(scene, 2.4, 2.4, [px, 1.7, pz], darkWood, 8); disc(scene, 2.6, 0.2, [px, 2.95, pz], B, 8); disc(scene, 2.6, 0.2, [px, 0.6, pz], B, 8);
    coinPile(group(scene, [0, 3.05, 0]), px, pz, 30 + sx, 0.95);
  }
  for (let x = -6; x <= 6; x += 3) stanchion(scene, x, WZ + 5.0);
  for (let x = -6; x < 6; x += 3) rope(scene, [x, WZ + 5.0], [x + 3, WZ + 5.0]);

  // ---- podiums: platform, lectern with name plate + balance display, keypad
  const panels: { live: ReturnType<typeof live>; key: string }[] = [];
  const kst = tex("mg_keyscreen", 256, 128, (g2, w2, h2) => {
    g2.fillStyle = "#06100c"; g2.fillRect(0, 0, w2, h2); g2.fillStyle = "#3ac888"; g2.font = FONT(44, 800); g2.textAlign = "left"; g2.textBaseline = "middle";
    g2.fillText("CODE", 14, 36); g2.fillStyle = "#8af0c0"; g2.fillText("_ _ _ _", 14, 90); scanlines(g2, w2, h2, 0.2);
  });
  PODIUM_ANG.forEach((ang) => {
    const [x, z] = at(ang, 24), yaw = Math.atan2(x - cx, z - cz);         // local +Z points away from C
    const g = group(scene, [x, 0, z], yaw);
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.35, 0.9, 6), darkWood); hex.position.y = 0.45; hex.castShadow = hex.receiveShadow = true; g.add(hex);
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(2.24, 2.24, 0.1, 6), B); lip.position.y = 0.88; g.add(lip);
    const step = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.6, 0.3, 6), black); step.position.y = 0.15; step.receiveShadow = true; g.add(step);
    // the lectern
    const L = group(g, [0, 0.9, -1.35]);
    box(L, [2.8, 1.75, 1.0], [0, 0.875, 0], wood, { uv: 2 });
    box(L, [3.0, 0.16, 1.2], [0, 0.08, 0], B); box(L, [3.0, 0.12, 1.25], [0, 1.75, 0.02], B);
    const top = box(L, [3.0, 0.18, 1.35], [0, 1.95, 0.05], darkWood); top.rotation.x = -0.22;
    for (const sx of [-1, 1]) box(L, [0.16, 1.75, 1.08], [sx * 1.4, 0.875, 0], B);
    // the front (faces C = local -Z): balance display and a coin medallion below
    const lv = live(512, 256);
    const pm = new THREE.MeshStandardMaterial({ map: lv.t, emissive: new THREE.Color("#ffffff"), emissiveMap: lv.t, emissiveIntensity: 0.6, roughness: 0.4 });
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), pm); pf.position.set(0, 1.0, -0.565); pf.rotation.y = Math.PI; L.add(pf);
    box(L, [2.5, 1.3, 0.06], [0, 1.0, -0.52], black, { cast: false });
    const med = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshStandardMaterial({ map: emblem("med", null), metalness: 0.6, roughness: 0.35, transparent: true }));
    med.scale.setScalar(0.42); med.position.set(0, 0.26, -0.515); med.rotation.y = Math.PI; L.add(med);
    panels.push({ live: lv, key: "" });
    // the keypad on the sloped top (faces the player): a little screen and a grid of keys
    const kp = group(L, [0, 2.08, 0.12]); kp.rotation.x = -0.22;
    const ks = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshStandardMaterial({ map: kst, emissive: new THREE.Color("#ffffff"), emissiveMap: kst, emissiveIntensity: 0.35 }));
    ks.rotation.x = -Math.PI / 2; ks.rotation.z = Math.PI; ks.position.set(-0.6, 0.1, 0.05); kp.add(ks);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) box(kp, [0.18, 0.06, 0.16], [0.35 + i * 0.24, 0.12, -0.3 + j * 0.2], i === 2 && j === 3 ? M("#c82a2a") : M("#d8d4cc", { roughness: 0.6 }), { cast: false });
  });

  // ---- the host booth: a balcony on the wall, glass front, desk, boom mic, monitors, a red button, its own spotlight
  const bg = group(scene, [22, 7.6, -23.2], -52 * d2r);
  box(bg, [8, 0.6, 6], [0, -0.3, 0], darkWood); box(bg, [8.2, 0.12, 6.2], [0, 0.02, 0], B, { cast: false });
  for (const sx of [-1, 1]) { cyl(bg, 0.35, 7.6, [sx * 3.4, -3.8 - 0.3, 2.4], "y", B, 14); disc(bg, 0.6, 0.3, [sx * 3.4, -7.45, 2.4], B, 14); }
  box(bg, [8, 1.4, 0.3], [0, 0.7, 2.9], wood); box(bg, [8.1, 0.14, 0.4], [0, 1.45, 2.9], B);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(8, 2.4, 0.08), new THREE.MeshStandardMaterial({ color: "#a8c0d0", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2 }));
  glass.position.set(0, 2.65, 2.95); bg.add(glass);
  for (const sx of [-1, 1]) box(bg, [0.1, 2.4, 0.12], [sx * 4, 2.65, 2.95], B, { cast: false });   // no centre bar: it would cross the host
  box(bg, [8, 7.6, 0.3], [0, 3.8, -2.9], MT(damask()));
  box(bg, [0.3, 7.6, 6], [-4, 3.8, 0], darkWood); box(bg, [0.3, 7.6, 6], [4, 3.8, 0], darkWood);
  box(bg, [8.4, 0.4, 6.4], [0, 7.8, 0], darkWood); box(bg, [8.5, 0.16, 6.5], [0, 7.56, 0], B, { cast: false });
  box(bg, [8.4, 0.5, 0.3], [0, 7.35, 2.95], B);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshStandardMaterial({ map: tex("mg_hostplaque", 512, 128, (g, w, h) => {
    g.fillStyle = "#c8962e"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6a4a10"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#2a1a06"; g.font = FONT(h * 0.55, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HOST", w / 2, h / 2 + 3);
  }), metalness: 0.6, roughness: 0.35 })); plaque.position.set(0, 0.75, 3.06); bg.add(plaque);
  // the desk
  box(bg, [4.4, 1.9, 1.4], [0, 0.95, 1.4], wood); box(bg, [4.6, 0.14, 1.6], [0, 1.95, 1.4], darkWood);
  const red = M("#c81e1e", { roughness: 0.4, emissive: new THREE.Color("#5a0a0a"), emissiveIntensity: 0.4 });
  disc(bg, 0.32, 0.12, [1.5, 2.06, 1.45], black, 20); disc(bg, 0.24, 0.16, [1.5, 2.15, 1.45], red, 20);
  for (const sx of [-1, 1]) {
    const mon = group(bg, [sx * 1.6, 2.02, 1.0], -sx * 0.25);
    box(mon, [0.16, 0.6, 0.16], [0, 0.3, 0], black); box(mon, [1.3, 0.8, 0.1], [0, 0.95, 0], black);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.68), new THREE.MeshStandardMaterial({ map: scr.t, emissive: new THREE.Color("#ffffff"), emissiveMap: scr.t, emissiveIntensity: 0.5 }));
    sm.position.set(0, 0.95, 0.06); mon.add(sm);
  }
  // the boom mic: a base, a post, an arm reaching toward the host's mouth, the mic with a grille
  disc(bg, 0.28, 0.08, [-1.5, 2.06, 1.6], black, 16); rod(bg, [-1.5, 2.06, 1.6], [-1.5, 3.4, 1.6], 0.05, black);
  rod(bg, [-1.5, 3.4, 1.6], [-0.62, 4.05, 0.72], 0.045, black);
  const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.3, 6, 12), M("#2a2a30", { metalness: 0.5, roughness: 0.4 })); mic.position.set(-0.52, 4.12, 0.62); mic.rotation.x = 1.25; mic.rotation.z = 0.25; bg.add(mic);
  const grill = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), M("#6a6a72", { metalness: 0.6, roughness: 0.5 })); grill.position.set(-0.47, 4.2, 0.48); bg.add(grill);
  sconce(bg, [-2.9, 4.6, -2.7], 0, house); sconce(bg, [2.9, 4.6, -2.7], 0, house);
  const hostSpot = new THREE.SpotLight("#ffd8a0", p.spot ? 130 : 0, 32, 0.13, 0.5, 1.6);
  hostSpot.position.set(12.6, 19, -15.9); hostSpot.target.position.set(22.15, 11.5, -23.3); hostSpot.castShadow = false; scene.add(hostSpot, hostSpot.target);
  const booth = new THREE.PointLight("#ffc890", 6 * (0.4 + 0.6 * house), 12, 1.6); booth.position.set(20.2, 13.0, -21.8); scene.add(booth);

  // ---- the stands: four tiers round C behind the podiums, seats, a brass rail, aisle stairs, a front wall
  const st = seats(); st.wrapS = THREE.RepeatWrapping;
  const seatMat = MT(st, { roughness: 0.8 }), tierMat = M("#241618", { roughness: 0.8 });
  for (let t = 0; t < 4; t++) {
    const r0 = 33 + t * 2.5, y = 1.3 * (t + 1), N = 44;
    for (let i = 0; i < N; i++) {
      const a0 = -56 + (112 * i) / N, a1 = -56 + (112 * (i + 1)) / N, am = (a0 + a1) / 2;
      const aisle = [-30, 0, 30].some((a) => Math.abs(am - a) < 1.4);
      const [x, z] = at(am, r0 + 1.25), len = 2 * (r0 + 1.25) * Math.sin(((a1 - a0) / 2) * d2r) + 0.06;
      const seg = group(scene, [x, 0, z], am * d2r);
      box(seg, [len, y, 2.5], [0, y / 2, 0], tierMat);
      if (aisle) { box(seg, [len, 0.65, 1.25], [0, y + 0.325 - 1.3, -0.62], darkWood); continue; }        // a step half-way up the aisle
      const sb = box(seg, [len, 0.9, 0.9], [0, y + 0.45, 0.3], seatMat); sb.castShadow = false;
      box(seg, [len, 1.4, 0.3], [0, y + 0.7, 0.95], seatMat, { cast: false });
    }
  }
  // the front wall of the stands with a brass rail and posts
  for (let i = 0; i < 56; i++) {
    const am = -56 + (112 * (i + 0.5)) / 56, [x, z] = at(am, 32.9), len = 2 * 32.9 * Math.sin(1 * d2r) + 0.05;
    const seg = group(scene, [x, 0, z], am * d2r);
    box(seg, [len, 1.3, 0.3], [0, 0.65, 0], wood); box(seg, [len, 0.12, 0.34], [0, 1.32, 0], B, { cast: false });
    if (i % 2 === 0) cyl(seg, 0.05, 1.1, [0, 1.9, 0], "y", B, 6);
    box(seg, [len, 0.08, 0.08], [0, 2.45, 0], B, { cast: false });
  }
  // stand lights: small brass lamps on the tier fronts (dim)
  if (p.crowdLights && house > 0) for (const a of [-45, -15, 15, 45]) { const [x, z] = at(a, 32.8); halo(scene, [x, 1.6, z + 0.1], 1.6, "#ffb060", 0.25 * house); }

  // ---- the walls round the room: wainscot, damask, brass pilasters, sconces; the ceiling with coffers; the truss
  const dm = damask(); dm.wrapS = THREE.RepeatWrapping; dm.repeat.set(3, 2.4);
  const dmMat = MT(dm, { roughness: 0.9 });
  const NW = 24, RW = 50;
  for (let i = 0; i < NW; i++) {
    const a0 = (360 * i) / NW, a1 = (360 * (i + 1)) / NW, am = (a0 + a1) / 2;
    const [x, z] = at(am, RW), len = 2 * RW * Math.sin(((a1 - a0) / 2) * d2r) + 0.1;
    if (z < WZ - 0.5) continue;                                               // behind the screen wall
    const seg = group(scene, [x, 0, z], am * d2r + Math.PI);                  // faces C
    box(seg, [len, 30, 0.4], [0, 15, -0.2], dmMat);
    box(seg, [len, 5, 0.3], [0, 2.5, 0.1], wood, { uv: 4 }); box(seg, [len, 0.3, 0.4], [0, 5.1, 0.15], B, { cast: false });
    box(seg, [1.0, 30, 0.6], [len / 2, 15, 0.1], darkWood); box(seg, [0.2, 30, 0.7], [len / 2, 15, 0.15], B, { cast: false });
    if (i % 2 === 0) sconce(seg, [0, 9.5, 0.3], 0, house);
  }
  const ceil = tex("mg_ceiling", 512, 512, (g, w, h) => {
    g.fillStyle = "#1a1012"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { g.fillStyle = "#2a1a1a"; g.fillRect(x + 12, y + 12, 104, 104); g.fillStyle = "#120a0c"; g.fillRect(x + 22, y + 22, 84, 84); g.strokeStyle = "rgba(200,150,60,0.35)"; g.lineWidth = 3; g.strokeRect(x + 12, y + 12, 104, 104); }
  });
  ceil.wrapS = ceil.wrapT = THREE.RepeatWrapping; ceil.repeat.set(10, 10);
  plane(scene, 112, 112, [0, 30, -6], MT(ceil), 0, Math.PI / 2);
  // the lighting truss: a ring of square truss round (0, -12) at y 21, chains to the ceiling, spot cans aimed at the podiums
  const tg = group(scene, [0, 21, -12]), tm = M("#2a2a30", { metalness: 0.6, roughness: 0.4 });
  for (const [r, y] of [[15, 0.6], [15, -0.6], [16.2, 0.6], [16.2, -0.6]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 6, 96), tm); t.rotation.x = Math.PI / 2; t.position.y = y; tg.add(t); }
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; for (const rr of [15, 16.2]) cyl(tg, 0.07, 1.2, [Math.cos(a) * rr, 0, Math.sin(a) * rr], "y", tm, 5); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; cyl(tg, 0.06, 8.4, [Math.cos(a) * 15.6, 4.8, Math.sin(a) * 15.6], "y", tm, 5); }
  PODIUM_ANG.forEach((ang) => { const [x, z] = at(ang, 24); const dx = x, dz = z + 12, d = Math.hypot(dx, dz); spotCan(scene, [(dx / d) * 15.6, 19.9, -12 + (dz / d) * 15.6], [x, 4, z], house); });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.55; spotCan(scene, [Math.cos(a) * 15.6, 19.9, -12 + Math.sin(a) * 15.6], [0, 0, -15], house * 0.6); }
  // the hall's own light: warm pools on the podium arc, a soft wash from the screen, the stand lamps
  if (house > 0) {
    for (const [x, z] of [[-11, -4], [0, -1], [11, -4]]) { const l = new THREE.PointLight("#ffd2a0", 34 * house, 26, 1.6); l.position.set(x, 15, z); scene.add(l); }
    const sl = new THREE.PointLight("#ffbc8a", 22 * house, 30, 1.6); sl.position.set(0, 8, -18); scene.add(sl);
    const stl = new THREE.PointLight("#ffb070", 14 * house, 30, 1.6); stl.position.set(0, 10, 14); scene.add(stl);
  }

  if (p.pspot >= 0) {
    const a = PODIUM_ANG[p.pspot], [sx2, sz2] = at(a, 11), [px2, pz2] = at(a, 24.3);
    const ps = new THREE.SpotLight("#ffe2c0", 150, 40, 0.2, 0.6, 1.5); ps.position.set(sx2, 15, sz2); ps.target.position.set(px2, 4.2, pz2);
    ps.castShadow = true; ps.shadow.mapSize.set(1024, 1024); scene.add(ps, ps.target);
  }

  // ---- code cards (sprites) that rise from a keypad
  const cards = p.codes.map((c) => {
    const lv = live(512, 256); drawCode(lv.g, 512, 256, c.text); lv.t.needsUpdate = true;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lv.t, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(2.6, 1.3, 1); s.visible = false; scene.add(s);
    const [x, z] = at(PODIUM_ANG[c.k], 22.1);                      // just in front of the lectern, below the face
    return { s, x, z, at: c.at };
  });

  // ---- per frame: the screen, the timers, the lectern panels, the code cards
  const scrK = { v: "" }, timK = { v: "" };
  return [{
    object: new THREE.Group(),
    update: (f) => {
      const timer = val(p.timer, f, 10), bal = p.bal.map((b) => val(b, f, 1000000)), demo = val(p.demo, f, 1000000);
      const sk = `${p.screen}|${Math.ceil(timer - 1e-6)}|${bal.map((b) => Math.round(b / 1000)).join(",")}|${Math.round(demo / 1000)}`;
      if (sk !== scrK.v) { scrK.v = sk; drawScreen(scr.g, scr.c.width, scr.c.height, p.screen, timer, bal, demo); scr.t.needsUpdate = true; }
      const tk = `${Math.ceil(timer - 1e-6)}`;
      if (tk !== timK.v) {
        timK.v = tk; const s = Math.max(0, Math.ceil(timer - 1e-6)), red = timer <= 5.5, g = tim.g;
        g.fillStyle = "#080404"; g.fillRect(0, 0, 512, 256); g.font = FONT(170, 900); g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = red ? "#ff3a2a" : "#ffc850"; g.fillText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, 256, 136); scanlines(g, 512, 256, 0.12); tim.t.needsUpdate = true;
      }
      panels.forEach((pn, k) => {
        const key = `${Math.round(bal[k])}|${p.lit === k}`;
        if (key !== pn.key) { pn.key = key; drawPanel(pn.live.g, 512, 256, NAMES[k], bal[k], p.lit === k); pn.live.t.needsUpdate = true; }
      });
      for (const c of cards) {
        const u = (f - c.at) / 46;
        c.s.visible = u >= 0 && u <= 1;
        if (c.s.visible) {
          const e = Math.min(1, u * 5), out = u > 0.8 ? (1 - u) / 0.2 : 1;
          c.s.position.set(c.x, 3.0 + u * 1.2, c.z); (c.s.material as THREE.SpriteMaterial).opacity = e * out; c.s.scale.set(2.6 * (0.8 + 0.2 * e), 1.3 * (0.8 + 0.2 * e), 1);
        }
      }
    },
  }];
};

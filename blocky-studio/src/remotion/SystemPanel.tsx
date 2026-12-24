// The "System" windows of a game-world story: a glowing box that snaps open, types its text in, holds, and folds away.
// Drawn in the DOM above the 3D canvas (never shaken or blurred). All sizes scale with the frame height.
//   tone  blue = notice, red = warning / error, violet = the shadow's own voice, gold = a reward or a new quest
//   lines "Label: value" puts the label in the tone colour and the value in bright white
//   big   one huge glowing glyph in the box (a rank letter)
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Panel = {
  f0: number; f1: number;               // shown from f0 to f1 (frames)
  tone?: "blue" | "red" | "violet" | "gold";
  title?: string;                        // header text (default SYSTEM)
  lines?: string[];
  typeEnd?: number;                      // frame at which the last character is in (default: 80 % of the way through)
  big?: string;
  pos?: "top" | "center" | "low" | "left" | "right";
  width?: number;                        // fraction of the frame width (default 0.46)
  glitch?: boolean;                      // the box shakes and splits colour (an error, an entity the System can't read)
  kind?: "title" | "banner";             // "title": no box, just the title in quiet spaced capitals that fade in, drift apart and blur away;
                                         // "banner": a bright rounded card that pops in: title big and bold, lines[0] under it in teal
};

const TONES = {
  blue: { edge: "#5fd4ff", glow: "95,212,255", bg0: "rgba(6,22,52,0.84)", bg1: "rgba(3,10,30,0.9)", label: "#8fe2ff" },
  red: { edge: "#ff4a5a", glow: "255,74,90", bg0: "rgba(52,6,12,0.86)", bg1: "rgba(26,2,6,0.92)", label: "#ff9aa4" },
  violet: { edge: "#b77bff", glow: "183,123,255", bg0: "rgba(28,8,52,0.86)", bg1: "rgba(10,2,24,0.92)", label: "#d6b4ff" },
  gold: { edge: "#ffd36a", glow: "255,211,106", bg0: "rgba(46,32,6,0.84)", bg1: "rgba(22,14,2,0.9)", label: "#ffe7a8" },
};

const usePanelFonts = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const h = delayRender("panel fonts");
    const faces = [new FontFace("PanelText", `url(${staticFile("fonts/Rajdhani-SemiBold.ttf")})`), new FontFace("PanelBold", `url(${staticFile("fonts/Rajdhani-Bold.ttf")})`), new FontFace("PanelHead", `url(${staticFile("fonts/Orbitron.ttf")})`)];
    Promise.all(faces.map((f) => f.load())).then((fs) => {
      for (const f of fs) (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
      setReady(true);
      continueRender(h);
    });
  }, []);
  return ready;
};

const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

const PanelBox: React.FC<{ p: Panel; frame: number }> = ({ p, frame }) => {
  const { width, height } = useVideoConfig();
  const k = height / 1080, t = TONES[p.tone ?? "blue"], local = frame - p.f0, len = p.f1 - p.f0;
  const open = Math.min(1, local / 6), close = Math.min(1, (p.f1 - frame) / 5);
  const sy = Math.max(0.03, Math.min(open, close)), flash = local < 4 ? 1 - local / 4 : 0;
  const lines = p.lines ?? [], total = lines.reduce((n, l) => n + l.length, 0);
  const typeStart = 5, typeEnd = Math.max(typeStart + 1, (p.typeEnd ?? p.f0 + len * 0.8) - p.f0);
  const shown = Math.floor(total * Math.min(1, Math.max(0, (local - typeStart) / (typeEnd - typeStart))));
  const w = (p.width ?? 0.46) * width;
  const pos: React.CSSProperties =
    p.pos === "center" ? { top: "50%", left: "50%", transform: `translate(-50%,-50%) scaleY(${sy})` }
    : p.pos === "low" ? { bottom: height * 0.2, left: "50%", transform: `translateX(-50%) scaleY(${sy})` }
    : p.pos === "left" ? { top: height * 0.12, left: width * 0.05, transform: `scaleY(${sy})` }
    : p.pos === "right" ? { top: height * 0.12, right: width * 0.05, transform: `scaleY(${sy})` }
    : { top: height * 0.08, left: "50%", transform: `translateX(-50%) scaleY(${sy})` };
  const gx = p.glitch ? (hash(frame) - 0.5) * 14 * k * (hash(frame * 3) > 0.6 ? 1 : 0.2) : 0;
  let left = shown;
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  const corner = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 22 * k, height: 22 * k, borderColor: t.edge, borderStyle: "solid", borderWidth: 0, ...s }} />;
  return (
    <div style={{ position: "absolute", ...pos, width: w, transformOrigin: "center", marginLeft: gx, opacity: Math.min(1, close * 1.5) }}>
      <div style={{
        position: "relative", padding: `${16 * k}px ${26 * k}px ${20 * k}px`, background: `linear-gradient(180deg, ${t.bg0}, ${t.bg1})`,
        border: `${2 * k}px solid ${t.edge}`, borderRadius: 6 * k,
        boxShadow: `0 0 ${26 * k}px rgba(${t.glow},${0.55 + flash * 0.4}), inset 0 0 ${34 * k}px rgba(${t.glow},0.22)`,
        filter: p.glitch && hash(frame * 7) > 0.7 ? `drop-shadow(${6 * k}px 0 0 rgba(255,0,60,0.7)) drop-shadow(${-6 * k}px 0 0 rgba(0,220,255,0.7))` : undefined,
      }}>
        {corner({ top: -8 * k, left: -8 * k, borderTopWidth: 4 * k, borderLeftWidth: 4 * k })}
        {corner({ top: -8 * k, right: -8 * k, borderTopWidth: 4 * k, borderRightWidth: 4 * k })}
        {corner({ bottom: -8 * k, left: -8 * k, borderBottomWidth: 4 * k, borderLeftWidth: 4 * k })}
        {corner({ bottom: -8 * k, right: -8 * k, borderBottomWidth: 4 * k, borderRightWidth: 4 * k })}
        <div style={{ display: "flex", alignItems: "center", gap: 12 * k, fontFamily: "PanelHead", fontWeight: 700, fontSize: 24 * k, letterSpacing: 5 * k, color: t.edge, textShadow: `0 0 ${12 * k}px rgba(${t.glow},0.9)` }}>
          <div style={{ width: 14 * k, height: 14 * k, background: t.edge, transform: "rotate(45deg)", boxShadow: `0 0 ${10 * k}px ${t.edge}` }} />
          {p.title ?? "SYSTEM"}
        </div>
        <div style={{ height: 2 * k, margin: `${10 * k}px 0 ${12 * k}px`, background: `linear-gradient(90deg, ${t.edge}, rgba(${t.glow},0))` }} />
        {p.big ? (
          <div style={{ textAlign: "center", fontFamily: "PanelHead", fontWeight: 900, fontSize: 200 * k, lineHeight: 1.05, color: "#fff", textShadow: `0 0 ${18 * k}px ${t.edge}, 0 0 ${50 * k}px ${t.edge}` }}>{p.big}</div>
        ) : null}
        {lines.map((l, i) => {
          const n = Math.max(0, Math.min(l.length, left)); left -= l.length;
          const typed = l.slice(0, n), cut = l.indexOf(": "), isLast = n > 0 && n < l.length || (n === l.length && left <= 0 && i === lines.length - 1);
          const label = cut > 0 ? typed.slice(0, cut + 2) : "", value = cut > 0 ? typed.slice(cut + 2) : typed;
          return (
            <div key={i} style={{ fontFamily: "PanelText", fontSize: 34 * k, lineHeight: 1.28, color: "#f4fbff", minHeight: 34 * k * 1.28, textShadow: `0 0 ${8 * k}px rgba(${t.glow},0.5)` }}>
              {label ? <span style={{ color: t.label }}>{label}</span> : null}
              <span style={{ fontFamily: cut > 0 ? "PanelBold" : "PanelText" }}>{value}</span>
              {isLast && cursorOn ? <span style={{ display: "inline-block", width: 14 * k, height: 28 * k, marginLeft: 4 * k, background: t.edge, verticalAlign: "middle" }} /> : null}
            </div>
          );
        })}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", borderRadius: 6 * k, background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 ${2 * k}px, transparent ${2 * k}px ${5 * k}px)` }} />
      </div>
    </div>
  );
};

// a film title over black: thin spaced capitals, a slow fade in, the letters drifting apart, then a blur away
const TitleCard: React.FC<{ p: Panel; frame: number }> = ({ p, frame }) => {
  const { width, height } = useVideoConfig();
  const k = height / 1080, local = frame - p.f0, len = p.f1 - p.f0, u = local / Math.max(1, len);
  const fin = Math.min(1, local / 18), fout = Math.min(1, (p.f1 - frame) / 16), op = Math.min(fin, fout) * 0.92;
  const spread = 14 + u * 10, blur = (1 - fout) * 6 * k;
  return (
    <div style={{ position: "absolute", top: "50%", left: 0, width, transform: "translateY(-50%)", textAlign: "center", opacity: op, filter: blur ? `blur(${blur}px)` : undefined }}>
      <div style={{ fontFamily: "PanelText", fontSize: 58 * k, letterSpacing: spread * k, paddingLeft: spread * k, color: "#c9d0d8", textShadow: `0 0 ${10 * k}px rgba(160,175,190,0.25)` }}>{p.title}</div>
      {p.lines?.length ? <div style={{ marginTop: 18 * k, fontFamily: "PanelText", fontSize: 22 * k, letterSpacing: 6 * k, color: "#7d8692" }}>{p.lines[0]}</div> : null}
    </div>
  );
};

const BannerCard: React.FC<{ p: Panel; frame: number }> = ({ p, frame }) => {
  const { width, height } = useVideoConfig();
  const k = height / 1920, local = frame - p.f0;
  const u = Math.min(1, local / 10), back = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2, scale = local < 10 ? back : 1 + 0.012 * Math.sin(local * 0.12);
  const op = Math.min(1, local / 5, (p.f1 - frame) / 10);
  const top = p.pos === "low" ? "62%" : p.pos === "center" ? "40%" : "11%";
  return (
    <div style={{ position: "absolute", top, left: 0, width, display: "flex", justifyContent: "center", opacity: op }}>
      <div style={{ transform: `scale(${scale}) rotate(-1.5deg)`, background: "rgba(255,255,255,0.95)", borderRadius: 38 * k, padding: `${30 * k}px ${54 * k}px ${34 * k}px`, boxShadow: `0 ${14 * k}px ${40 * k}px rgba(0,0,0,0.28)`, border: `${6 * k}px solid #2f8f86`, textAlign: "center", maxWidth: width * 0.86 }}>
        <div style={{ fontFamily: "PanelBold", fontSize: 92 * k, lineHeight: 1.0, color: "#1c2430", letterSpacing: 1 * k }}>{p.title}</div>
        {p.lines?.length ? <div style={{ marginTop: 12 * k, fontFamily: "PanelBold", fontSize: 72 * k, lineHeight: 1.0, color: "#2f8f86" }}>{p.lines[0]}</div> : null}
      </div>
    </div>
  );
};

export const SystemPanels: React.FC<{ panels?: Panel[] }> = ({ panels }) => {
  const frame = useCurrentFrame();
  const ready = usePanelFonts();
  if (!ready || !panels?.length) return null;
  return <>{panels.filter((p) => frame >= p.f0 && frame < p.f1).map((p, i) => p.kind === "title" ? <TitleCard key={i} p={p} frame={frame} /> : p.kind === "banner" ? <BannerCard key={i} p={p} frame={frame} /> : <PanelBox key={i} p={p} frame={frame} />)}</>;
};

// Turns film.js into frames: window.frame(t) -> jpeg. Camera, exposure, glow, vignette, captions, end card.
import {T, S, V, ACTORS, LAMPS, dome, moon, sun, hemi, time, weather, li, ss, PI, COVER, NOW} from '/engine/core.js';
import {Person} from '/engine/cast.js';
const J = async u => { const r = await fetch(u); return r.ok ? r.json() : null };
for (const [n, f] of [['Anton', 'anton'], ['Hindi', 'hindi']]) await new FontFace(n, `url(/lib/${f}.woff2)`).load().then(f => document.fonts.add(f)).catch(() => {});
const LN = (await J('/data/lines.json')) || {duration: 20, lines: []}, WD = (await J('/data/words.json')) || [];
const W = WD.map(w => ({...w, v: LN.lines[w.line]?.v || 'N', id: LN.lines[w.line]?.id}));
const row = id => LN.lines.find(l => l.id == id) ?? (() => { throw Error(`no line "${id}" in script.txt`) })();
// ---- what film.js imports from here
export const at = (id, d = 0) => row(id).start + d, end = (id, d = 0) => row(id).end + d, duration = LN.duration;      // seconds when a script line starts / ends
export const word = (id, n = 0) => W.filter(w => w.id == id)[n].s;                                                       // when its n-th word is said
const SETS = []; export const place = () => { const g = new T.Group(); g.visible = false; S.add(g); SETS.push(g); return g };   // one group per location
export const use = g => { SETS.forEach(s => s.visible = s === g); return g };
export const cam = new T.PerspectiveCamera(50, 9 / 16, .05, 320);
export const shot = (p, q, fov = 45) => { cam.position.set(...p); cam.lookAt(...q); cam.fov = fov };
export const fx = {};
const FX0 = {dark: 0, white: 0, red: 0, shake: 0, roll: 0, handheld: 1, bloom: .34, vignette: null, weather: null, shadow: 14, sun: [7, 15, 9], moon: [-30, 62, -105], text: null, draw: null, captions: true};
export const kick = (u, k = .03) => u > 0 ? k * Math.exp(-u * 5) : 0;                                                      // shake that dies out: fx.shake = kick(u - .4)

export const run = film => {
  const [w, h] = film.size || [1080, 1920], k = Math.min(w, h) / 1080, R = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = film.exposure ?? .98; R.setSize(w, h, false); cam.aspect = w / h;
  const mk = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c }, out = mk(w, h), X = out.getContext('2d'), lo = mk(w / 4, h / 4), Y = lo.getContext('2d');
  const SH = [...film.shots].sort((a, b) => a[0] - b[0]), C = {N: '#ffd23a', ...film.captionColors}, G = []; Person.words = W;
  let cur = []; W.forEach((q, i) => { cur.push(q); const n = W[i + 1]; if (!n || n.line != q.line || (/[.,?!]["”]?$/.test(q.w) && !/^(Mr|Mrs|Ms|Dr)\.$/.test(q.w)) || cur.length >= 4 || cur.reduce((a, x) => a + x.w.length, 0) + n.w.length > (w > h ? 26 : 16)) { G.push(cur); cur = [] } });
  if (film.snowCover) COVER.value = 1;
  const text = (s, x, y, z, c, a = 1) => { X.save(); X.globalAlpha = a; X.textAlign = 'center'; X.lineJoin = 'round'; X.font = `${z}px Anton, Hindi, sans-serif`; const f = Math.min(1, w * .9 / X.measureText(s).width); X.font = `${z * f}px Anton, Hindi, sans-serif`; X.lineWidth = z * .22; X.strokeStyle = '#08090f'; X.strokeText(s, x, y); X.fillStyle = c; X.fillText(s, x, y); X.restore() };
  window.info = {duration: LN.duration, shots: SH.map(s => s[0]), lines: LN.lines};
  const draw = (t, raw) => {
    Person.t = t; ACTORS.forEach(a => { a.o.visible = false; a.reset?.() }); LAMPS.forEach(l => l.intensity = 0); Object.assign(fx, FX0); time(film.time || 'day'); use(SETS[0]); cam.up.set(0, 1, 0);
    let i = SH.length - 1; while (i && t < SH[i][0]) i--; const t1 = SH[i + 1]?.[0] ?? LN.duration; SH[i][1](t, t - SH[i][0], t1 - SH[i][0]); const far = SETS.find(s => s.visible)?.far; if (far) { S.fog.near *= far; S.fog.far *= far }   // big maps
    const s = fx.shake, hh = fx.handheld; cam.position.x += .012 * hh * Math.sin(t * 1.6) + s * Math.sin(t * 91); cam.position.y += .01 * hh * Math.sin(t * 2.2 + 1) + s * Math.sin(t * 77 + 2); cam.rotation.z += .004 * hh * Math.sin(t * 1.1) + fx.roll; cam.updateProjectionMatrix();
    const c = cam.position, d = V(); cam.getWorldDirection(d); dome.position.copy(c); moon.position.set(c.x + fx.moon[0], fx.moon[1], c.z + fx.moon[2]); moon.lookAt(c); weather(fx.weather ?? (NOW.a.startsWith('inside') ? '' : film.weather || ''), t, c);
    const f = c.clone().addScaledVector(d, 6), e = fx.shadow, sc = sun.shadow.camera; sun.target.position.set(f.x, 0, f.z); sun.position.set(f.x + fx.sun[0], fx.sun[1], f.z + fx.sun[2]); Object.assign(sc, {left: -e, right: e, top: e, bottom: -e, near: 1, far: 60}); sc.updateProjectionMatrix(); film.post ? film.post(R, S, cam, t) : R.render(S, cam);
    X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.drawImage(R.domElement, 0, 0, w, h);
    if (fx.bloom) { Y.filter = `brightness(.66) contrast(2.3) blur(${6 * k}px)`; Y.drawImage(R.domElement, 0, 0, lo.width, lo.height); X.globalCompositeOperation = 'lighter'; X.globalAlpha = fx.bloom; X.imageSmoothingQuality = 'high'; X.drawImage(lo, 0, 0, w, h); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over' }
    const fill = (q, a) => { if (a > 0) { X.fillStyle = `rgba(${q},${Math.min(1, a)})`; X.fillRect(0, 0, w, h) } }, bright = hemi.intensity > .72, vg = fx.vignette ?? (bright ? .28 : .78), g = X.createRadialGradient(w / 2, h * .47, Math.min(w, h) * (bright ? .58 : .4), w / 2, h / 2, Math.hypot(w, h) * .55); g.addColorStop(0, 'rgba(2,4,14,0)'); g.addColorStop(1, `rgba(2,4,14,${vg})`); X.fillStyle = g; X.fillRect(0, 0, w, h); fill('150,10,6', fx.red); fill('0,0,3', fx.dark); fill('240,247,255', fx.white);
    fx.draw?.(X, w, h, k, t);
    if (!raw && fx.captions) { let n = -1; for (let j = 0; j < G.length; j++) { const a = G[j][0].s - .05, b = G[j].at(-1).e + .22, nx = G[j + 1]?.[0].s - .05; if (t >= a && t < Math.min(b, nx || 1e9)) n = j }
      if (n >= 0) { const q = G[n], a = li(t, q[0].s - .05, q[0].s + .09), z = .9 + .1 * a + .04 * Math.sin(a * PI), hot = C[q[0].v] || C.N; X.save(); X.translate(w / 2, h * (film.captionY ?? (w > h ? .88 : .74))); X.font = `${(film.captionSize ?? 108) * k}px Anton, Hindi, sans-serif`; X.textAlign = 'left'; X.lineJoin = 'round'; const s = q.map(v => v.w.toUpperCase().replace(/[^\p{L}\p{M}\p{N}'’?!%$\-]/gu, '')), sp = 30 * k, wd = s.map(v => X.measureText(v).width), tot = wd.reduce((p, v) => p + v, 0) + sp * (s.length - 1), f = Math.min(1, w * .86 / tot); X.scale(z * f, z * f); X.globalAlpha = a; let x = -tot / 2; s.forEach((v, j) => { X.lineWidth = (film.captionLine ?? 12) * k; X.strokeStyle = '#08090f'; X.strokeText(v, x, 0); x += wd[j] + sp }); x = -tot / 2; s.forEach((v, j) => { X.fillStyle = t >= q[j].s - .04 && (j == s.length - 1 || t < q[j + 1].s - .04) ? hot : '#fff'; X.fillText(v, x, 0); x += wd[j] + sp }); X.restore() } }
    const tm = (fx.text || []).reduce((a, q) => a + (q.y ?? .5), 0) / (fx.text?.length || 1), ts = w > h ? w / h : 1;     // landscape: lines keep their distance
    for (const q of fx.text || []) text(q.s, w * (q.x ?? .5), h * (tm + ((q.y ?? .5) - tm) * ts), (q.size ?? 116) * k, q.color ?? '#fff', q.a ?? 1);
  };
  window.frame = (t, raw) => { draw(t, raw); return out.toDataURL('image/jpeg', raw ? .85 : .93) }; window.live = {draw, out};      // live: the player in a page (viewer/play.js)
  window.ready = 1 };

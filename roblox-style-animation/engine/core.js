// Scene, light, sky, weather and small helpers. Everything is a pure function of time: no state survives a frame.
import * as T from 'three';
import {RoundedBoxGeometry as RB} from '/lib/addons.js';
import {GLTFLoader} from '/lib/addons.js';
export {T};
export const PI = Math.PI, U = .275;                       // U: metres per character unit (an adult is about 1.45 tall)
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const li = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));          // 0..1, linear
export const ss = (t, a, b) => { const x = li(t, a, b); return x * x * (3 - 2 * x) };  // 0..1, eased
export const mx = (a, b, k) => a + (b - a) * k;
export const lerp = (a, b, k) => a.map((v, i) => mx(v, b[i], k));
export const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const half = c => { const h = document.createElement('canvas'); h.width = c.width >> 1; h.height = c.height >> 1; h.getContext('2d').drawImage(c, 0, 0, h.width, h.height); c.width = c.height = 1; return h };
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(globalThis.LITE && w * h >= 262144 ? half(c) : c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
export const S = new T.Scene();
export const M = (c, o = {}) => new T.MeshStandardMaterial({color: c, roughness: .75, ...o});
const mat = m => m && (m.isMaterial || Array.isArray(m)) ? m : M(m);
export const box = (w, h, d, m, r = .04) => { const o = new T.Mesh(new RB(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat(m)); o.castShadow = o.receiveShadow = true; return o };
export const cyl = (r1, r2, h, m, n = 28) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), mat(m)); o.castShadow = o.receiveShadow = true; return o };
export const ball = (r, m, sy = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 32, 22), mat(m)); o.scale.y = sy; o.castShadow = o.receiveShadow = true; return o };
export const put = (p, o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o };
export const model = async (url, o = {}) => { const g = (await new GLTFLoader().loadAsync(url)).scene; g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (m.material.metalness != null) m.material.metalness = 0 } }); if (o.height) { const b = new T.Box3().setFromObject(g), k = o.height / (b.max.y - b.min.y), c = b.getCenter(V()); g.scale.multiplyScalar(k); g.position.set(-c.x * k, -b.min.y * k, -c.z * k); const h = new T.Group(); h.add(g); return h } return g };

// ---- things that shots switch on: hidden before every frame, shown by .at()/show()
export const ACTORS = [];
export const actor = (o, reset) => { ACTORS.push({o, reset}); o.userData.s0 = o.scale.clone(); o.visible = false; if (!o.parent) S.add(o); return o };
// state a prop must fall back to before every frame (doors shut, lights on)
export const rest = f => (ACTORS.push({o: {}, reset: f}), f());
export const show = (o, x = 0, y = 0, z = 0, ry = 0, k) => { if (o.parent !== S) S.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.copy(o.userData.s0 ?? o.scale); if (k) o.scale.multiplyScalar(k); return o };

// ---- glow
export const glowT = canvas(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) });
export const glow = (c, s, o = 1) => { const m = new T.Sprite(new T.SpriteMaterial({map: glowT, color: c, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: o, fog: false})); m.scale.setScalar(s); return m };
export const pool = (c, s, o = .45) => { const m = new T.Mesh(new T.PlaneGeometry(2 * s, 2 * s), new T.MeshBasicMaterial({map: glowT, color: c, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: o, polygonOffset: true, polygonOffsetFactor: -1})); m.rotation.x = -PI / 2; m.position.y = .014; m.renderOrder = 1; return m };

// ---- lights: one sky light, one sun/moon with shadows, four lamps a shot may place with light(i,...)
export const hemi = new T.HemisphereLight(0xffffff, 0x888888, 1), sun = new T.DirectionalLight(0xffffff, 1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; S.add(hemi, sun, sun.target);
// a light from behind that draws the edge of people; off unless a shot sets it
export const rim = new T.DirectionalLight(0xffffff, 0); S.add(rim, rim.target);
export const LAMPS = [0, 1, 2, 3].map(() => { const l = new T.PointLight(0xffb868, 0, 14, 1.5); S.add(l); return l });
export const light = (i, x, y, z, k, c = 0xffb868) => { const l = LAMPS[i]; l.position.set(x, y, z); l.intensity = k; l.color.set(c) };

// ---- times of day. time('night'), or time('night','dawn',.4) for a blend
export const DAY = {
  day:    {top: 0x3f8fe8, mid: 0x8cc4f7, low: 0xd9efff, stars: 0, hemi: [0xe6f3ff, 0xa8b58a, 1.25], sun: [0xfff2d6, 2.3], fog: [0xcfe6f8, 30, 130]},
  sunset: {top: 0x3c4a92, mid: 0xd77a86, low: 0xffc27a, stars: 0, hemi: [0xffd2c0, 0x7a6a8c, .95], sun: [0xffa35c, 1.9], fog: [0xe2a08c, 18, 95]},
  night:  {top: 0x03060f, mid: 0x0c1a36, low: 0x1f3358, stars: 1, hemi: [0x86a8d8, 0x6475b8, .62], sun: [0xcfe0ff, .95], fog: [0x1d2f50, 9, 58]},
  dawn:   {top: 0x5a78c0, mid: 0xc7a3c9, low: 0xffdba8, stars: 0, hemi: [0xffe6e6, 0xb9b4e0, 1.0], sun: [0xffc58f, 1.35], fog: [0xd9b9c4, 18, 95]},
  storm:  {top: 0x10141f, mid: 0x273145, low: 0x414d63, stars: 0, hemi: [0xb4c4dc, 0x6a748c, 1.05], sun: [0xb9cbe6, .8], fog: [0x323d52, 7, 48]},
  inside: {top: 0x03060f, mid: 0x0c1a36, low: 0x1f3358, stars: 1, hemi: [0x9db4e0, 0x4a4058, .17], sun: [0xffffff, 0], fog: [0x1d2f50, 30, 90]},
  insideday: {top: 0x3f8fe8, mid: 0x8cc4f7, low: 0xd9efff, stars: 0, hemi: [0xfff4e6, 0xc4b09a, 2.1], sun: [0xffffff, 0], fog: [0xcfe6f8, 40, 130]}};
export const SKYT = {value: null}, SKYC = {value: 0}; const sky = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: {n: SKYT, tt: SKYC, cl: {value: 0}, sd: {value: new T.Vector3(.4, .6, .4)}, sc: {value: new T.Color(1, 1, 1)}, a: {value: new T.Color()}, b: {value: new T.Color()}, c: {value: new T.Color()}, s: {value: 0}},
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 a,b,c,sd,sc;uniform float s,cl,tt;uniform sampler2D n;varying vec3 p;float fb(vec2 q){return texture2D(n,q).r*.55+texture2D(n,q*2.3+.37).g*.28+texture2D(n,q*5.1+.71).r*.17;}float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}
void main(){vec3 d=normalize(p);float y=clamp(d.y,0.,1.);vec3 k=mix(c,b,smoothstep(0.,.3,y));k=mix(k,a,smoothstep(.25,.9,y));
vec3 q=d*46.,i=floor(q),f=fract(q)-.5;float r=h(i);vec3 o=vec3(h(i+1.),h(i+2.),h(i+3.))-.5;float st=step(.84,r)*smoothstep(.12+1.3*(r-.84),0.,length(f-o*.6));k+=s*st*vec3(.9,.95,1.)*smoothstep(.02,.2,y);
if(cl>.01&&d.y>.01){vec2 w=d.xz/(d.y+.16)*.105+vec2(tt*.0011,tt*.0004);float e=fb(w),g=fb(w+normalize(sd.xz+.001)*.022),m=smoothstep(.50,.66,e)*smoothstep(.02,.16,d.y);vec2 z=vec2(w.x*.55+w.y*.25,w.y*2.6-w.x*.7);float ci=smoothstep(.46,.80,texture2D(n,z*.55+.2).r*.6+texture2D(n,z*1.7).g*.4)*.55*smoothstep(.04,.34,d.y);float lit=clamp(.62+(e-g)*5.5,0.,1.);vec3 wh=mix(mix(c,vec3(1.),.55),vec3(1.),.35)*mix(vec3(1.),sc,.35);vec3 cc=mix(mix(b,wh,.42)*.93,wh*1.04,lit);k=mix(k,mix(k,wh,.85),ci*cl);k=mix(k,cc,m*cl*.94);float sg=max(0.,dot(d,normalize(sd)));k+=sc*(pow(sg,220.)*.9+pow(sg,14.)*.10)*cl*(1.-s);}
k+=(h(vec3(gl_FragCoord.xy,1.))-.5)/160.;gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}`});
export const dome = new T.Mesh(new T.SphereGeometry(180, 40, 24), sky); dome.renderOrder = -10; S.add(dome); S.fog = new T.Fog(0, 9, 58);
export const moon = new T.Group(); moon.add(new T.Mesh(new T.CircleGeometry(5.5, 40), new T.MeshBasicMaterial({color: 0xfff6dc, fog: false}))); { const g = glow(0xbfd2ff, 34, .6); g.position.z = -.5; moon.add(g) } S.add(moon);
const mc = (c, a, b, k) => c.set(a).lerp(new T.Color(b), k);
export const NOW = {a: 'night', b: 'night', k: 0};
export const time = (a, b = a, k = 0) => { const A = DAY[a], B = DAY[b], u = sky.uniforms; Object.assign(NOW, {a, b, k}); mc(u.a.value, A.top, B.top, k); mc(u.b.value, A.mid, B.mid, k); mc(u.c.value, A.low, B.low, k); u.s.value = mx(A.stars, B.stars, k); { const q = X => X.cl ?? (X.stars ? .10 : 1); u.cl.value = SKYT.value ? mx(q(A), q(B), k) : 0; mc(u.sc.value, A.sun[0], B.sun[0], k) }
  mc(hemi.color, A.hemi[0], B.hemi[0], k); mc(hemi.groundColor, A.hemi[1], B.hemi[1], k); hemi.intensity = mx(A.hemi[2], B.hemi[2], k); mc(sun.color, A.sun[0], B.sun[0], k); sun.intensity = mx(A.sun[1], B.sun[1], k); mc(S.fog.color, A.fog[0], B.fog[0], k); S.fog.near = mx(A.fog[1], B.fog[1], k); S.fog.far = mx(A.fog[2], B.fog[2], k); moon.visible = u.s.value > .4 };

// a sky in another colour over whatever the place has: tint = {top, mid, low, dark 0..1}
const TC = new T.Color(); export const skyTint = q => { const u = sky.uniforms, nt = u.s.value, d = 1 - .62 * nt, put = (c, h, k = 1) => c.copy(TC.set(h).multiplyScalar(d * k)); put(u.a.value, q.top); put(u.b.value, q.mid); put(u.c.value, q.low); S.fog.color.lerp(TC.set(q.mid).multiplyScalar(d), .8); hemi.color.lerp(TC.set(q.low), .5); hemi.groundColor.lerp(TC.set(q.mid), .3); sun.color.lerp(TC.set(q.low), .35) };
// ---- outdoor material: out(colour). Set COVER.value = 1 once and snow lies on every upward face
export const COVER = {value: 0};
export const out = (c, o = {}) => { const m = M(c, {roughness: .85, ...o}); m.onBeforeCompile = s => { s.uniforms.cov = COVER; s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
  s.fragmentShader = 'uniform float cov;varying vec3 vWP;float h3(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}float n3(vec3 p){vec3 f=fract(p);f=f*f*(3.-2.*f);vec3 e=vec3(1,0,0);return mix(mix(mix(h3(p),h3(p+e.xyy),f.x),mix(h3(p+e.yxy),h3(p+e.xxy),f.x),f.y),mix(mix(h3(p+e.yyx),h3(p+e.xyx),f.x),mix(h3(p+e.yxx),h3(p+vec3(1)),f.x),f.y),f.z);}\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec3 wn=inverseTransformDirection(normal,viewMatrix);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),cov*smoothstep(.42,.62,wn.y+.5*(n3(vWP*1.3)-.42)));') }; return m };

// ---- ground: 'grass' | 'snow' | 'sand' | 'asphalt' | 'dirt' | 'tiles'
const GR = {grass: ['#5fae4a', '#4c9a3c', '#79c25e'], snow: ['#f3f7ff', '#d9e3f7', '#ffffff'], sand: ['#e8cd92', '#d8b878', '#f4dfae'], asphalt: ['#565b66', '#4a4e59', '#666b77'], dirt: ['#8a6242', '#775236', '#9d7350'], tiles: ['#c9ccd6', '#b7bbc8', '#d7dae3']};
export const ground = (kind = 'grass', size = 240) => { const [a, b, c] = GR[kind], n = canvas(512, 512, (x, w) => { x.fillStyle = a; x.fillRect(0, 0, w, w); const r = rng(8); for (let i = 0; i < 2600; i++) { x.globalAlpha = .28; x.fillStyle = r() < .5 ? b : c; const s = 2 + r() * (kind == 'grass' ? 6 : 11); x.beginPath(); x.ellipse(r() * w, r() * w, kind == 'grass' ? s * .3 : s, s * .6, r() * (kind == 'grass' ? .6 : 3), 0, 7); x.fill() } x.globalAlpha = 1; if (kind == 'tiles') { x.strokeStyle = '#9a9eac'; x.lineWidth = 4; for (let i = 0; i < 4; i++) { x.strokeRect(i * 128, 0, 128, 512); x.strokeRect(0, i * 128, 512, 128) } } });
  n.wrapS = n.wrapT = T.RepeatWrapping; n.repeat.set(size / 5.5, size / 5.5); const m = new T.Mesh(new T.PlaneGeometry(size, size), M(0xffffff, {map: n, roughness: .95})); m.rotation.x = -PI / 2; m.receiveShadow = true; return m };

// ---- weather, a function of t only: weather('snow'|'rain'|'', t, cameraPosition)
const flakes = (n, bx, sz, op, sp, sway) => { const r = rng(n), b = new Float32Array(n * 3), q = []; for (let i = 0; i < n; i++) q.push([r() * bx, r() * bx, r() * bx, .7 + r() * .7, r() * 6.28]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(b, 3)); const p = new T.Points(g, new T.PointsMaterial({size: sz, map: glowT, color: 0xffffff, transparent: true, opacity: op, depthWrite: false, fog: false})); p.frustumCulled = false; p.visible = false; S.add(p);
  return (t, c, on) => { p.visible = on; if (!on) return; const w = (v, o) => ((v - o) % bx + bx) % bx + o; for (let i = 0; i < n; i++) { const [a, h, z, s, f] = q[i]; b[i * 3] = w(a + t * .35 + sway * Math.sin(t * 1.1 + f), c.x - bx / 2); b[i * 3 + 1] = w(h - t * sp * s, c.y - bx / 2); if (b[i * 3 + 1] < .02) b[i * 3 + 1] = -5; b[i * 3 + 2] = w(z + sway * Math.cos(t * .9 + f), c.z - bx / 2) } g.attributes.position.needsUpdate = true } };
const SN = [flakes(4200, 24, .13, 1, 1.1, .35), flakes(700, 8, .07, 1, .95, .3), flakes(3600, 60, .26, .9, 1.3, .3), flakes(26, 4, .1, .7, 1, .3)];
const RN = 2600, rb = new Float32Array(RN * 6), rq = (() => { const r = rng(77); return [...Array(RN)].map(() => [r() * 22, r() * 14, r() * 22, .8 + .5 * r()]) })(), rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rb, 3));
const rain = new T.LineSegments(rg, new T.LineBasicMaterial({color: 0xbcd0ee, transparent: true, opacity: .6, fog: false})); rain.frustumCulled = false; rain.visible = false; S.add(rain);
export const weather = (k, t, c) => { SN.forEach(f => f(t + 20, c, k == 'snow')); rain.visible = k == 'rain'; if (k != 'rain') return; const w = (v, o, n) => ((v - o) % n + n) % n + o; rq.forEach(([x, y, z, s], i) => { const X = w(x + t * 1.2, c.x - 11, 22), Y = w(y - t * 13 * s, c.y - 7, 14), Z = w(z, c.z - 11, 22), o = i * 6; rb[o] = X; rb[o + 1] = Math.max(0, Y); rb[o + 2] = Z; rb[o + 3] = X - .04; rb[o + 4] = Math.max(0, Y + .42); rb[o + 5] = Z }); rg.attributes.position.needsUpdate = true };

// ---- particle burst. const puff=burst(90,0xffffff,.16); in a shot: puff.pop(u, [x,y,z], speed, life, gravity)
let seed = 40; export const burst = (n, col, size, add = false) => { const r = rng(++seed * 97), b = new Float32Array(n * 3), q = [...Array(n)].map(() => [r() * 6.283, r(), r()]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(b, 3)); const p = new T.Points(g, new T.PointsMaterial({size, map: glowT, color: col, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending})); p.frustumCulled = false; actor(p);
  p.pop = (u, [x, y, z], v = 3, life = 1.1, gr = 4) => { p.visible = u > 0 && u < life; if (!p.visible) return; q.forEach(([a, r1, h], i) => { const th = Math.acos(2 * r1 - 1), d = v * (.4 + .6 * h) * (1 - Math.exp(-u * 3)) * .8; b[i * 3] = x + Math.sin(th) * Math.cos(a) * d; b[i * 3 + 1] = Math.max(.02, y + Math.abs(Math.cos(th)) * d - gr * .3 * u * u); b[i * 3 + 2] = z + Math.sin(th) * Math.sin(a) * d }); g.attributes.position.needsUpdate = true; p.material.opacity = 1 - (u / life) ** 2 }; return p };

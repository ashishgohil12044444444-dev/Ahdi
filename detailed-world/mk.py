# old film -> the same film in the new places: h/fw.js and h/film.js
import re
s=open('../leo/v/fw.js').read()
def r(a,b,n=1):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,n)
r("// ================= clothes","import {hoodie, weave, dread} from '/cloth.js'; import {mt as tex} from '/build.js'; import {avenue, bus as busHD, car as carHD} from '/avenue.js'; import * as HD from '/rooms2.js'; import {bedroom} from '/home.js'; import {school} from '/town.js';\n// ================= clothes")
# capes of woven cloth
r("new T.MeshStandardMaterial({color: c, side: 2, roughness: .75})","capeCloth(c)")
r("export const cape = (a, c,","const capeCloth = c => { const m = tex('fabric', c, {side: 2}).clone(); m.vertexColors = false; m.map = m.map.clone(); m.bumpMap = m.bumpMap.clone(); m.map.repeat.set(3, 4); m.bumpMap.repeat.set(3, 4); return m };\nexport const cape = (a, c,")
# people
r("export const leo = glowHair(await who('dad', {size: 1.50, paint: jacket, ...WH}));","export const leo = hoodie(glowHair(await who('dad', {size: 1.50, ...WH}), .30));")
i=s.index("// ---- the Black Shadow"); j=s.index("export const beast ="); s=s[:i]+"""for (const p of [victor, zen, max_]) weave(p, 'twill', 'twill'); weave(sophia, 'wool', 'twill'); weave(luna, 'knit', 'twill'); weave(emma, 'knit', 'twill'); for (const p of kids) weave(p, 'wool', 'twill'); weave(reporter, 'twill', 'twill'); weave(doctor, 'twill', 'twill');
// ---- the Black Shadow: a giant in a spiked cowl, with chains and burning eyes
export const shadow = dread(await who('boss', {size: 3.0, hair: 0})); shadow.eye = [.27, 4.655, .60]; { const b0 = shadow.blow; shadow.blow = (t, k = .3) => b0(t, k * .7); rest(() => b0(0, .1)) }
"""+s[j:]
r("export const hand = (a, s,","export const lit = n => { fx.vignette = .25; fx.bloom = .10; fx.handheld = .3; if (n == 'highschool') { time('bright'); fx.sun = [8, 11, 9]; fx.shadow = 12; return } time('lounge'); fx.sun = [-3.5, 6, 7]; fx.shadow = 6.5; if (n == 'corridor') light(0, 0, 2.5, 2.4, 2.2, 0xfff4e0) };\nexport const hand = (a, s,")
i=s.index("Object.assign(DAY, {bright"); j=s.index("export const band ="); s=s[:i]+"""Object.assign(DAY, {bright: {top: 0x2f78bc, mid: 0x58a6d8, low: 0xb4deea, stars: 0, hemi: [0xe4eeff, 0xb8b098, 1.75], sun: [0xfff0d4, 2.7], fog: [0xa4d0e2, 50, 330]}, dusk: {top: 0x33407e, mid: 0xb8688a, low: 0xffb47c, stars: 0, hemi: [0xffd8d0, 0x9a8090, 1.35], sun: [0xffb070, 2.6], fog: [0xe0a090, 45, 280]}, war: {top: 0x0c0614, mid: 0x3a1030, low: 0x8a2030, stars: 0, hemi: [0xe0b0c4, 0x7a4a5a, 1.25], sun: [0xffa890, 2.0], fog: [0x8a3444, 40, 230]}, neon: {top: 0x04040f, mid: 0x140c34, low: 0x3a1c60, stars: 0, hemi: [0xa4acf0, 0x5a4a90, 1.05], sun: [0xb8c4ff, 1.4], fog: [0x2a1e58, 50, 260]}, wood: {top: 0x040a14, mid: 0x0e2234, low: 0x24485a, stars: 0, hemi: [0x9cc4e4, 0x5a7a7a, 1.15], sun: [0xc8e0ff, 2.0], fog: [0x1f4152, 12, 95]}, sil: {top: 0x000000, mid: 0x000000, low: 0x000000, stars: 0, hemi: [0x201030, 0x100818, .05], sun: [0xffffff, 0], fog: [0x000000, 200, 400]}, lounge: {top: 0x2f78bc, mid: 0x58a6d8, low: 0xb4deea, stars: 0, hemi: [0xfff4e4, 0xd0bca4, 1.55], sun: [0xffe6c0, 2.3], fog: [0x9ccbe0, 45, 330]}, gloom: {top: 0x0a0c18, mid: 0x1a2038, low: 0x2a3050, stars: 0, hemi: [0xa4b4e0, 0x565674, .85], sun: [0xb8ccff, .95], fog: [0x26305a, 40, 260]}});
const em = (c, k = 1) => new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), fog: false});
export const city = await avenue(), lounge = HD.lounge(), wood = HD.wood(), news = HD.news(), corr = HD.corridor(), yard = school(), flat_ = bedroom(), ward = HD.ward();
export const woodNight = () => { time('wood'); fx.shadow = 13; fx.sun = [-8, 13, -5]; fx.vignette = .40; fx.handheld = .4; fx.bloom = .22 };
export const newsLight = () => { time('lounge'); fx.shadow = 5; fx.sun = [2, 6, 6]; fx.vignette = .2; fx.handheld = 0; fx.bloom = .12; light(0, -1.2, 2.6, 3, 3, 0xffffff); light(1, 1.8, 2.4, 2, 2, 0xbcd8ff) };
"""+s[j:]
r("const g = pine(1, 0x07020c); g.traverse(m => { if (m.isMesh) m.material = k });","const g = HD.spruce(5.6, 0x07020c, i % 3 + 1, 300); g.traverse(m => { if (m.isMesh) { const q = m.material; m.material = m.isInstancedMesh ? new T.MeshBasicMaterial({map: q.map, alphaTest: .4, side: 2, color: 0x000000, fog: false}) : k } });")
r("g.scale.setScalar(1.6 + (i % 3) * .5)","g.scale.setScalar(.75 + (i % 3) * .22)")
i=s.index("export const loungeLight"); j=s.index("export const eyesOn"); s=s[:i]+"""export const loungeLight = (k = 'day') => { const d = k == 'day'; time(d ? 'lounge' : 'gloom'); lounge.set(k); fx.shadow = 6.5; fx.sun = [-3.5, 6, 7]; fx.vignette = d ? .22 : .42; fx.handheld = 0; fx.bloom = .12; if (d) light(0, 0, 2.5, 1.4, 1.4, 0xffe8c8) };
const low = (o, y) => { const g = new T.Group(); o.position.y = y; g.add(o); return actor(g) }; export const theBus = low(busHD(), -.38), car = low(carHD(0xd0382e), -.26);
"""+s[j:]
r("const h = a.b.head, c = a.d.hc, j = a.d.j.head; a.g.updateMatrixWorld(true);","const h = a.b.head, c = a.d.hc, j = a.d.j.head, E = a.eye; a.g.updateMatrixWorld(true);")
r("h.localToWorld(V(q * .20, c[1] - j[1] + .06, c[2] - j[2] + .66))","h.localToWorld(E ? V(q * E[0], E[1] - j[1], E[2] - j[2]) : V(q * .20, c[1] - j[1] + .06, c[2] - j[2] + .66))")
s=s.replace("import * as R from '/kit/rooms.js'; ","").replace("import {flat, clouds, cloudTint, bus} from '/kit/world.js'","import {flat} from '/kit/world.js'")
r("X.fillRect(w * .06, y, w * .30, h * .065); T_(a, w * .075, y + h * .036, 50, '#fff')","X.fillRect(0, y - h * .012, w, h * .077); T_(a, w * .05, y + h * .030, 62, '#fff')"); r("X.fillRect(w * .06, y + h * .065, w * .88, h * .075); T_(b, w * .075, y + h * .106, 56, '#14245a')","X.fillRect(0, y + h * .065, w, h * .080); T_(b, w * .05, y + h * .108, 62, '#14245a')")
r("color: [0xff7a10, 0xffc040, 0xff3a08][L.length % 3], transparent","color: new T.Color([0xff7a10, 0xffa030, 0xff3a08][L.length % 3]).multiplyScalar(1.15), transparent")
open('h/fw.js','w').write(s)
s=open('../leo/v/film.js').read()
r("import {go, lit} from '/kit/places.js'; ","")
r("corr = await go('corridor'), yard = await go('highschool'), flat = await go('flat'), ward = await go('ward'), car = await K.car('sport', 0xe83a4a);","{corr, yard, flat_: flat, ward, car, lit} = F;")
r("import {film, add as add0,","import {post} from '/post.js'; import {film, add as add0,")
r("export default film({","export default film({post, exposure: 1.04, ")
r("fx.sun = [8, 14, 9] }, war","fx.sun = [8, 14, 9]; fx.vignette = .22; fx.bloom = .10 }, war")
r("fx.bloom = .4; city.run(t * .3)","fx.bloom = .22; city.run(t * .3)")
r("const dusk = () => { use(yard); time('dusk');","const dusk = () => { use(yard); yard.set('dusk'); time('dusk');"); r("fx.bloom = .3; fx.sun = [-9, 6, 6];","fx.bloom = .14; fx.shadow = 12; fx.sun = [-9, 7, 7];")
r("fx.handheld = .4; fx.vignette = .12 }","fx.handheld = .4 }")
# the sleeper: bed on the right, blanket over him, moon outside
i=s.index("add(A('h1', -.3)"); j=s.index("add(A('h2', -.35)"); s=s[:i]+"""add(A('h1', -.3), (t, u, d, q) => { use(flat); flat.set('night'); flat.made.visible = false; flat.sleep.visible = true; time('gloom'); fx.dark = 1 - li(u, 0, .5); fx.vignette = .45; fx.handheld = .3; fx.sun = [-4, 7, 5]; fx.shadow = 6; light(0, 1.0, 1.9, -1.6, 3.2, 0x9ab8ff); leo.fall(2.25, -.66, 0); leo.g.position.y = .575; u < 2.3 ? leo.face('tender', 0, 'flat') : leo.face('neutral', 0); leo.arm('L', .02, -.16, .02).arm('R', .02, -.16, .02).look(0, 0, .06); { const k = 1 + .018 * sin(t * 2.1); flat.sleep.scale.y = k; flat.sleep.position.y = .60 * (1 - k); } const c = V(1.36, .09, -1.05); show(claw, c.x, c.y, c.z, .6, .85); claw.rotation.z = 1.5; clawOn(.4 + .4 * sin(t * 3)); claw.gl.material.depthTest = false; push([.35, 1.95, .55], [1.05, 1.85, -.35], [2.02, .66, -1.60], ss(q, 0, 1), 46) });
"""+s[j:]
s=s.replace("const bed = () => { use(flat); lit('flat'); fx.vignette = .55 };\n","")
r("lit('ward'); ward.fanp.visible = false;","lit('ward');"); r("show(theBus, 0, 2.38","show(theBus, 0, 2.42")
r("shot0([g[0] + (c[0] - g[0]) * o.k + o.x, g[1] + (c[1] - g[1]) * o.k + o.y,","shot0([g[0] + (c[0] - g[0]) * o.k + o.x, Math.max(.24, g[1] + (c[1] - g[1]) * o.k + o.y),")
r("push([-1.5, .28, 2.6], [-.5, .35, 1.9], [0, 2.3, -3], q, 52)","light(0, -2.2, 3.0, .6, 30, 0xffb0a0); light(1, 2.6, 4.2, -1.0, 24, 0xc0a0ff); push([-1.5, .75, 2.9], [-.4, .95, 2.2], [0, 2.35, -3], q, 52)")
r("victor.at(.4, .5, 2.75)","victor.at(.02, .35, 2.75)")
r("news.board[0].position.set(.02, 2.78, -2.5); news.board[1].position.set(.02, 2.78, -2.56)","news.board[0].position.set(.02, 2.98, -2.5); news.board[1].position.set(.02, 2.98, -2.56)")
r("1 - p, {rot: i + t, addv: 1, i}) } spr('light', v.x, v.y + .15, v.z, 1.0 * k, .55, {col: 0xff8a20, addv: 1})","1 - p, {rot: i + t, addv: 0, i, col: [0xff7a18, 0xffb040, 0xff5a10][i % 3]}) } spr('light', v.x, v.y + .12, v.z, .42 * k, .9, {col: 0xffd070, addv: 1}); spr('light', v.x, v.y + .18, v.z, 1.5 * k, .75, {col: 0xff7010, addv: 1})")
s=s.replace("{n: 34, R: 4.6, s: 4.4, op: 1, life: 1.15, addv: 1}","{n: 34, R: 4.6, s: 4.4, op: 1, life: 1.15, addv: 1, col: 0xff8a30}")
r(".16 + .03 * sin(t * 13 + i * 5), .9, {col: 0xffb040, addv: 1})",".17 + .03 * sin(t * 13 + i * 5), .8, {col: 0xffa030, addv: 1}); spr('light', -.5 + .20 * cos(a), .955, -.35 + .20 * sin(a), .055, 1, {col: 0xfff2c0, addv: 1})")
r("(.42 - .28 * p) * k, 1 - p,","(.64 - .40 * p) * k, Math.min(1, 1.7 * (1 - p)),")
r("u > 1.0 && (t * 3 % 1) < .4 ? .6 : 0)","0)")
r("add(W('f5', 7, -.1), (t, u, d, q) => { night();","add(W('f5', 7, -.1), (t, u, d, q) => { night(); wood.near.visible = false;")
open('h/film.js','w').write(s)

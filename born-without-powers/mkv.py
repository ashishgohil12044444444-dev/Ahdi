# film.js (wide) -> v/film.js (tall): every camera steps back and opens up; own numbers per shot in tall.json {index: [distance x, fov x, camera/target shift x, target up]}
import json,re
s=open('film/film.js').read(); O=open('tall.json').read()
s=s.replace("import {use, shot, fx, kick, duration as D}","import {use, shot as shot0, fx, kick, duration as D}").replace("import {film, add, push, A,","import {film, add as add0, A,")
s=s.replace("const {leo, victor,","""let I = -1, NO = 0; const TALL = %s, tune = {};
const shot = (p, q, f) => { const o = {k: 1.22, f: 1.28, x: 0, y: 0, ...TALL[I]}; const c = o.p ?? p, g = o.q ?? q; shot0([g[0] + (c[0] - g[0]) * o.k + o.x, g[1] + (c[1] - g[1]) * o.k + o.y, g[2] + (c[2] - g[2]) * o.k], [g[0] + o.x, g[1] + o.y, g[2]], Math.min(86, f * o.f)) }, push = (a, b, t0, q, f = 38, t1 = t0) => shot(lerp(a, b, q), lerp(t0, t1, q), f), add = (t, fn) => { const n = NO++; add0(t, (...a) => { I = n; fn(...a) }) };
const {leo, victor,"""%O,1)
s=s.replace("export default film({","export default film({size: [1080, 1920], captionSize: 84, captionY: .735, ")
def r(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b)
r("[[finn, -2.6, .3], [raven, -1.3, -.4], [coco, 1.3, -.3], [jay, 2.6, .3]]","[[finn, -1.35, .5], [raven, -.62, -.6], [coco, .55, -.5], [jay, 1.35, .5]]"); r("F.aura[2].rise(t, -2.6, 0, -1.7","F.aura[2].rise(t, -1.35, 0, -1.5"); r("F.aura[1].rise(t, 2.6, 0, -1.7","F.aura[1].rise(t, 1.35, 0, -1.5"); r("F.aura[0].rise(t, -1.3, 0, -2.4","F.aura[0].rise(t, -.62, 0, -2.6")
r("[[sophia, -1.05], [victor, .0], [zen, 1.15], [max_, 2.35]]","[[sophia, -.45], [victor, .22], [zen, .98], [max_, 1.72]]"); r("z - abs(i - 1) * .35","z - [.9, 0, .15, 1.0][i]")
r("[[sophia, -3.6, .2, 1], [victor, -1.3, .9, 0], [zen, 1.3, .9, 2], [max_, 3.6, .2, 3]]","[[sophia, -1.75, -.6, 1], [victor, -.95, 1.2, 0], [zen, .95, 1.2, 2], [max_, 1.75, -.6, 3]]")
r("[[sophia, -2.4, 1.2], [victor, -.8, 1.7], [zen, .9, 1.7], [max_, 2.5, 1.2]]","[[sophia, -1.45, .5], [victor, -.62, 1.7], [zen, .62, 1.7], [max_, 1.45, .5]]")
r("push([-4.6, 1.5, 5.4], [3.2, 2.1, 5.8], [0, 1.9, -3], q, 50)","push([-2.2, 1.5, 6.0], [1.8, 2.1, 6.2], [0, 1.9, -3], q, 50)")
r("victor.at(-1.7, -.7, .75).face('joy')","victor.at(-1.15, -1.0, .6).face('joy')"); r("sophia.at(1.65, -.7, -.75).face('joy')","sophia.at(1.15, -1.0, -.6).face('joy')")
r("victor.at(-1.75, -1.45, .4)","victor.at(-1.32, -1.75, .3)"); r("sophia.at(.75, -1.5, -.35)","sophia.at(.28, -1.75, -.2)"); r("luna.at(1.7, -.6, -.6, .4 + .05 * sin(t * 3))","luna.at(.72, -.6, -.4, .75 + .05 * sin(t * 3))"); r("emma.at(-2.35, .1, .9)","emma.at(-1.72, .0, .6)")
r("finn.at(-2.2, -.6, .4).face('joy')","finn.at(-1.15, .3, .3).face('joy')"); r("coco.at(.75, -1.0, -.2, 1.25","coco.at(-.25, -2.0, 0, 1.9"); r("jay.at(3.1, -1.4, -.35)","jay.at(1.25, -.6, -.3)"); r("show(car, 3.1, 1.78 + .03 * sin(t * 8), -1.4, 1.2)","show(car, 1.25, 1.78 + .03 * sin(t * 8), -.6, .25)"); r("raven.at(-.7, -.7, .1)","raven.at(.05, -.7, .1)")
r("doctor.at(-1.35, -.7, 1.1)","doctor.at(-1.0, .1, 1.0)"); r("id(victor.at(1.75, -.5, -1.2), t).face('sad').look(0, .25)","id(victor.at(.98, .1, -.9), t).face('sad').look(0, .25)")
r("reporter.at(-.55, -.4, .12)","news.board[0].position.set(.02, 2.78, -2.5); news.board[1].position.set(.02, 2.78, -2.56); reporter.at(0, -.4, .02)")
open('v/film.js','w').write(s)

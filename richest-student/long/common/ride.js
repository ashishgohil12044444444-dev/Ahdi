// the hero on the old bicycle
import {C, show, sin, poor} from '/fk.js'; import * as P from '/world.js';
export const ride = (x, z, r, d) => { poor(); const me = C.me; me.at(x, z, r).sit(.80, 0); const a = d / .8; me.b.position.y = .30 + .010 * sin(d * 5); me.b.rotation.x = .10; me.b.position.z = -.16; me.p.lL.rotation.set(-.95 + .42 * sin(a), 0, .05); me.p.lR.rotation.set(-.95 - .42 * sin(a), 0, -.05); me.arms(1.22, 1.22, .02, .02); show(P.BIKE, x, 0, z, r).ride(d); return me };
export const lying = (x, z, r = 1.38, ry = Math.PI / 2) => { show(P.BIKE, x, .16, z, ry).ride(6).rotation.set(0, ry, r); return P.BIKE };

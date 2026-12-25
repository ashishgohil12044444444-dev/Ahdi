// A small complete film with the ready kit: 2 places, 7 shots. Copy the pattern, replace the story.
import {T, put, show, actor, burst, light, time, lerp, mx, ss, PI} from '/engine/core.js';
import {at, end, word, use, shot, fx, kick} from '/engine/stage.js';
import * as K from '/kit/kit.js';            // people, animals, cars, things
import * as sets from '/kit/sets.js';        // ready places
import * as C from '/kit/cams.js';           // ready cameras: face body wide low back two over side orbit
import {lampPost} from '/engine/props.js';

// ---- load once, at the top
const noob = await K.noob(), bacon = await K.bacon(), pup = actor(await K.whole('puppy', .5));
const street = await sets.street(), camp = await sets.camp(), dust = burst(50, 0xffffff, .12);
const night = () => { time('night'); light(0, -1.2, 1.9, 1.6, 4, 0xffc890) };     // a warm lamp near the face, always, at night

export default {
  time: 'day', captionColors: {N: '#ffd23a', B: '#7fe0ff'},
  shots: [   // [start second, (t = film time, u = seconds in this shot, d = its length) => set everything this shot needs]
    [0, (t, u, d) => { use(street); noob.at(-.6, 0, .25).face('sad').arms(.1, .1).look(0, .25); bacon.at(.75, 0, -.35).face('laugh').arms(1.3 + .1 * Math.sin(t * 9), .2); C.two(noob, bacon, u, d) }],
    [at('a2', -.1), (t, u, d) => { use(street); noob.at(-.8, .2, 1.4).face('sad'); bacon.at(.8, 0, -1.3).says('B', 'smug').arms(.2, 1.5 - .1 * Math.sin(t * 8)); C.over(noob, bacon, u, d) }],
    [at('b1', -.2), (t, u, d) => { use(street); night(); noob.go([-2.6, .4], [0, .4], u / d, .45).face('worry'); C.side(noob, u, d) }],
    [word('b1', 3), (t, u, d) => { use(street); night(); noob.at(0, .2, .1).face('gasp').look(.5 * Math.sin(t * 2)); C.face(noob, u, d) }],
    [at('b2', -.1), (t, u, d) => { use(street); night(); show(pup, .2, .02 * Math.abs(Math.sin(t * 7)), .4, -.3); noob.at(-1.3, -1, .9).face('worry'); C.low([.2, .4, .55, -.3], u, d) }],
    [at('c1', -.2), (t, u, d) => { use(camp); time('night'); camp.fire.burn(t, 1); light(0, 1.1, .9, .5, 4, 0xffa050); light(1, .2, 1.8, 2.8, 3, 0xffd0a0); noob.at(-.6, -.3, .6).face('happy').arms(.5, .9); show(pup, .25, .05 * Math.abs(Math.sin(t * 6)), .3, -.7); C.wide([.1, 0], u, d, .1, 5) }],
    [at('c2', -.1), (t, u, d) => { use(camp); time('night'); camp.fire.burn(t, 1); light(0, 1.1, .9, .5, 4, 0xffa050); light(1, .2, 1.8, 2.6, 3, 0xffd0a0); noob.at(-.35, 0, .1).face('smile').arms(2.6 + .25 * Math.sin(t * 7), .1); show(pup, .4, 0, .45, -.3); C.body([0, 0], u, d, .05); if (u > 1.3) fx.text = [{s: 'YES OR NO?', y: .2, color: '#ffd23a'}] }],
  ]};

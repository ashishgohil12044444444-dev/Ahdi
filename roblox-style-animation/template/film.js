// A small complete film: 4 places, 9 shots, 16:9. Copy the pattern, replace the story.
import {T, put, show, actor, burst, light, time, lerp, mx, ss, PI} from '/engine/core.js';
import {at, end, word, use, shot, fx, kick} from '/engine/stage.js';
import {me} from '/kit/wardrobe.js';             // the main character with other clothes: me.wear('poor')
import {who} from '/kit/cast.js';                // everybody else
import {go, lit} from '/kit/places.js';          // ready places and their light
import * as C from '/kit/cams.js';               // ready cameras: face body wide low back two over side orbit
import {mopping, confetti} from '/kit/studio.js';
const {sin, abs} = Math;

// ---- load once, at the top
const mia = await who('mia'), boss = await who('boss'), queen = await who('queen');
const home = await go('flat'), school = await go('corridor'), street = await go('highschool');
const kai = () => { me.wear('poor', {scarf: 1}); return me };          // clothes are set again in every shot

export default {
  size: [1920, 1080], captionSize: 60, captionColors: {N: '#ffd23a', M: '#ff9ad2', D: '#ffb060'},
  shots: [   // [start second, (t = film time, u = seconds in this shot, d = its length) => set everything this shot needs]
    [0, (t, u, d) => { use(street); lit('highschool'); boss.at(-.7, 0, .35).says('X', 'laugh').arms(.5 + .2 * sin(t * 9), .3); queen.at(.65, .1, -.3).face('joy').arms(.2, 1.2 + .2 * sin(t * 8)); fx.dark = 1 - ss(u, 0, .4); C.two(boss, queen, u, d) }],
    [at('a2', -.1), (t, u, d) => { use(street); lit('highschool'); boss.at(0, 0, .1).face('laugh').arms(2.4 + .2 * sin(t * 8), 2.4 - .2 * sin(t * 8), .3, .3); if (u > .5) fx.text = [{s: '$1', y: .2, color: '#8dff9a'}]; C.low(boss, u, d) }],
    [at('b1', -.2), (t, u, d) => { use(home); lit('flat'); mia.at(-.55, .2, 1.1).says('M', 'worried').arms(.7, .7, .1, .1); kai().at(.6, .2, -1.0).face('soft').arms(.1, .1).look(0, -.1); C.two(mia, me, u, d) }],
    [at('b2', -.1), (t, u, d) => { use(home); lit('flat'); mia.at(0, 0, .15).face('sad').idle(t).look(0, .12); C.face(mia, u, d) }],
    [at('c1', -.2), (t, u, d) => { use(school); lit('corridor'); mopping(t, 0, 0, .2, 'smile'); C.wide(me, u, d, .2, 5) }],
    [at('c2', -.1), (t, u, d) => { use(home); lit('flat'); mia.at(0, 0, .1, .1 * abs(sin(t * 7))).face('joy').arms(2.5 + .2 * sin(t * 9), 2.5 - .2 * sin(t * 9), .2, .2); confetti(t, u - .2, [0, 0, 0], 7, 5); C.body(mia, u, d) }],
    [at('d1', -.2), (t, u, d) => { use(home); lit('flat'); mia.at(-.6, .2, 1.0).says('M', 'worried').arms(1.2, .1); kai().at(.6, .1, -1.2).face('calm').arms(.1, .1); C.over(me, mia, u, d) }],
    [at('d2', -.3), (t, u, d) => { use(home); lit('flat'); kai().at(0, 0, .15).says('N', 'soft', 'sad').arms(.1, .1).look(0, -.05); C.face(me, u, d) }],
    [end('d2', -.5), (t, u, d) => { use(home); lit('flat'); mia.at(-.35, 0, .3).face('tender').arms(.3, 1.0, .1, -.1); kai().at(.4, 0, -.2).face('smile').arms(.9, .1, .05, .1); fx.dark = ss(u, d - .5, d); C.body([0, 0, 1.6], u, d) }],
  ]};

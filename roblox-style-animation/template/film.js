// A small complete film: 3 detailed places, 9 shots, 16:9. Copy the pattern, replace the story.
import {add, A, E, W, film, push, around, close, hero, behind, small, beside, blast, warm, footAt, fly, trail, speed, shakeAt, slam, lamp, glowAt, show, fx, ss, mx, V} from '/kit/pro/direct.js';
import {person, leo as makeLeo} from '/kit/pro/people.js';                  // detailed people in sewn clothes
import {act, play, travel} from '/kit/pro/acts.js';                         // 92 actions, planted feet
import {scene} from '/kit/pro/scenes.js';                                   // detailed places with their light
import {football} from '/kit/pro/pitch.js';

// ---- load once, at the top
const leo = await makeLeo(), mia = await person({kind: 'boy', girl: 1, wear: 'knit', main: 0xe8a03a, low: 0x3a4a7c, hair: ['pigtails', '#3a2216']});
const lane = await scene('lane'), field = await scene('stadium'), ball = football(), old = football({old: 1}); warm.ice();
const HIT = W('a1', 4), WALL = 1.55;                                       // the kick lies on the word "ball"

// ---- shots: from this second on, set EVERYTHING the picture needs. t film time, u seconds in the shot, d its length, q 0 .. 1
add(0, (t, u, d, q) => { lane.on(t, 'evening'); lane.pots(0); fx.dark = 1 - ss(u, 0, .5);
  leo.at(-.35, -1.0, 1.35); act(leo, 'kickball', t - HIT + .52); const w = t - HIT, p = w < 0 ? [.18, .115, -.72] : fly([.18, .115, -.72], [WALL + 2.4, 3.4, -3.4], Math.min(1, w / 1.1), 1.2); show(ball, ...p, 0, .5); ball.rotation.x = -t * 9;
  if (w > 0) trail(k => fly([.18, .115, -.72], [WALL + 2.4, 3.4, -3.4], k, 1.2), Math.min(1, w / 1.1), 0xffe0a0, 10); push([-1.5, .7, 2.2], [-1.2, .8, 1.7], [.2, 1.0, -1.2], q, 48, [.6, 1.5, -1.6]) });
add(A('a2', -.25), (t, u, d, q) => { lane.on(t, 'evening'); leo.at(-.1, -.8, .35); play(leo, u, [[0, 'shock'], [.8, 'sad']]); close(leo, q) });
add(A('b1', -.2), (t, u, d, q) => { lane.on(t, 'noon'); leo.at(.42, -.7, -.75); act(leo, 'listen', t).look(.1, .05); mia.at(-.42, -.75, .85); act(mia, 'talk', t).says('M', 'worried'); push([.1, 1.25, 2.5], [.0, 1.2, 2.1], [0, .92, -.8], q, 42) });
add(A('b2', -.15), (t, u, d, q) => { lane.on(t, 'noon'); mia.at(-.62, -.9, .9); act(mia, 'armscrossed', t); leo.at(.15, -.7, -.15); act(leo, 'shrug', u).says('L', 'worried'); close(leo, q, {r: [2.2, 1.9], fov: 36}) });
add(A('c1', -.3), (t, u, d, q) => { lane.on(t, 'night'); travel(leo, [[-.9, 1.6], [.2, -.4], [1.05, -1.6]], u, {gait: 'sneak', speed: 1.3, face: 'worried'}); behind(leo, q, {r: [2.9, 2.6], h: 1.15}) });
add(W('c1', 4, -.15), (t, u, d, q) => { lane.on(t, 'night'); leo.at(1.12, -1.7, 1.57, .35 + .55 * q); act(leo, 'climb', u); push([-.7, .75, .6], [-.5, 1.0, .3], [1.1, 1.3, -1.7], q, 44, [1.1, 1.9, -1.7]) });
add(A('c2', -.2), (t, u, d, q) => { field.on(t, 'night', {crowd: 0}); leo.at(0, 6.2, Math.PI); act(leo, 'idle', t, {face: 'shock'}); push([.7, 2.2, 10.6], [.4, 1.7, 9.0], [0, 2.4, -8], q, 54) });
add(A('d1', -.2), (t, u, d, q) => { field.on(t, 'night', {crowd: 0}); show(old, 0, .115, 0, .6, .5); lamp(1, .3, .9, -.5, 1.6, 0xffe0b0); glowAt(V(0, .15, 0), 1.3, .18, 0xffe0a0); travel(leo, [[.2, 5.0], [0, .75]], u, {gait: 'walk', speed: 1.9, then: 'oneknee', face: 'worried'}); push([1.5, .35, -1.9], [1.1, .30, -1.5], [0, .75, 1.6], q, 46) });
add(A('d2', -.1), (t, u, d, q) => { field.on(t, 'night', {crowd: 0}); show(old, 0, .115, 0, .6, .5); lamp(1, .4, 1.2, 1.2, 2.2, 0xffe0b0); leo.at(0, .75, Math.PI); act(leo, 'oneknee', 9, {face: u > 1.2 ? 'shock' : 'neutral'}).look(0, .3); fx.dark = ss(u, d - .6, d); fx.text = [{s: 'LEO', x: .80, y: .30, size: 190, color: '#ffe9c4', a: ss(u, .9, 1.3) * (1 - ss(u, d - .7, d - .2))}]; close(leo, q, {a: [-.55, -.35], h: .55, look: .55, r: [2.1, 1.7]}) });

export default film();

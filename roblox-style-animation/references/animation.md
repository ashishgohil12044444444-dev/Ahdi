# Character animation

`import {act, play, travel, mix, gait, reach, face, torso, feet, spring, wayTime, actTime} from '/kit/pro/acts.js';`
Works on everybody: `leo()`, `person()`, every `who()`. Feet are planted by calculation, hands reach exact points, so nothing slides and nothing sinks in.

**Contents:** the four calls | all actions | ways of walking | with things in the hand | your own action | what makes it alive

## The four calls
Always `p.at(x, z, turn, floor)` first (turn 0 looks at the camera), then one of these, then small additions (`.look()`, `.says()`, `.face()`).
```js
leo.at(0, 0, .3); act(leo, 'wave', t);                                       // one action
leo.at(0, 0, .3); play(leo, u, [[0, 'idle'], [.8, 'shock'], [2, 'cry']]);     // several, every change is blended (.28 s)
travel(leo, [[-2, 1], [0, 0], [1.5, .5]], u, {gait: 'run', then: 'cheer'});   // along points, starts and stops softly; sets the place itself
leo.at(0, 0); mix(leo, 'idle', t, 'sad', t, .5);                              // half of each
```
- `t` in `act` = seconds since the action began. Loops (`talk`, `laugh`, `dance` ...): use the film time `t`. Actions that happen once (`punch`, `jump`, `shrug` ...): use `u`, or `t - moment`, and they hold their last pose. Put the hit on a word: `act(leo, 'kickball', t - W('a1', 4) + .52)`.
- Options: `{speed: 1.3, face: 'angry'}`; `face: 0` leaves the face alone. Each action brings its own face; `.says('L', 'worried')` after it wins.
- `travel(..., {gait, speed (m/s), start (s), turn (direction at the end), then (action after arriving), face})` returns the seconds that are left. `wayTime(p, points, {gait})` tells how long it takes, for the length of the shot.
- Moment of contact inside an action (share of its length `actTime(name)`): punch .42 of .62 s, uppercut .52 of .8 s, kickhit .46 of .85 s, sword .50 of .95 s, throw leaves the hand at .56 of 1 s, kickball touches at .52 of 1 s, header .48 of 1.1 s, bicycle .50 of 1.4 s, stomp .55 of 1 s, herolanding .22 of 1.2 s, cast .56 of 1.5 s. Sound, flash and shake belong exactly there.

## All actions
| | |
|---|---|
| talk | idle talk explain listen argue whisper nod no shrug wave bigwave point callover clap cheer think facepalm salute bow phone text proudstand armscrossed |
| feelings | laugh giggle cry sob (on the knees) sad sigh angry stomp scared shock shiver love hug sleepy dizzy |
| sit, lie, work | sit sitdown sitfloor kneel oneknee sleep pickup carry push pull knock opendoor type drive eat drink write sweep |
| jump, fly | jump hop dodge fly hover herolanding climb crawl swim |
| fight | guard punch uppercut kickhit block hit knockout getup sword cast powerup |
| football, throwing | kickball header bicycle slide dive throw catch armswide kneeslide fistpump |
| dance | dance floss twist robot headbang moonwalk |

`sit`, `type`, `drive`, `write` take `{seat: .45}` (height of the seat in metres). `hug`: put the other one .42 m in front, turned round. A fight: `guard` for both, one `punch`, the other `hit` from the moment of contact on, a flash (`impact`, `blast`), `shakeAt`.
Picture of all of them: `kit/pro/acts.jpg`. Moving, in the chat: `rbx view leo` (buttons for every action).

## Ways of walking (gait)
walk stroll proud sad sneak march limp jog run sprint scared. On the spot (camera runs along, ground moves): `act(p, 'run', t)`; for `sad` and `scared` add `{gait: 1}`, because actions have the same names.

## Things in the hand
`hold(thing, p, 'R', {y, rz, k})` from `direct.js` puts a prop into the palm in the world (thing made with `actor(...)`); `p.put('haR', thing, [x,y,z], [rx,ry,rz], size)` hangs it on the hand for good. Set the pose first, then hold. Points of a body: `handAt footAt headAt eyeAt`.

## Your own action
```js
const drum = (p, t) => { act(p, 'sit', t, {seat: .4}); const a = Math.abs(Math.sin(t * 9));
  reach(p, 'L', torso(p, 'L', .3, .15 + .15 * a, 2.6)); reach(p, 'R', torso(p, 'R', .3, .30 - .15 * a, 2.6)) };
```
- `reach(p, side, point, k = 1, pole)` brings the palm to a point; k 0..1 part of the way, pole = where the elbow points. Points: `face(p, side, x, y, z)` (x outwards, y -1 chin .. 1 crown, z 1 = skin), `torso(p, side, x, y, z)` (y 0 hip .. 1 shoulder). For a mouth take y -1, not -.4: the fingers are longer than the palm.
- `feet(p, H, [forward, height, out, toe], [...])`: H 1 = straight legs, .7 deep knees; the hips come down by themselves.
- Move with curves, never in steps: `ss(u, a, b)` eased, `spring(u)` goes a little too far and settles.

## What makes it alive
1. **Sign, action, rest.** Every quick move goes back a little first (.1-.3 s), then fast, then settles. All once-actions do this; keep it in your own.
2. The body leads, head and arms arrive later. Hips and chest turn against each other when walking.
3. Nobody stands still: `idle`, `listen`, `think` for everyone in the picture, each with another action, never two people in step (add a number to `t`).
4. The face changes a moment *before* the body. One feeling per shot, or a clear change in the middle (`play`).
5. Weight: heavy people and things start and stop later (`speed: .8`), children quicker (`1.15`).
6. The words must fit the picture at that second: "lying in the air" while he lies in the air. Check with `rbx still project 61.2 61.5`.

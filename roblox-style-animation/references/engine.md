# Engine reference

`film.js` exports the film; `template/film.js` is a complete working one. Units are metres, +z is towards the usual camera, `r = 0` looks at +z.

**Contents:** film and shots | camera | time, light, weather | people | the user's own models | places and props | things that move | screen effects | sound

## Film and shots
```js
import {T, M, S, V, box, cyl, ball, ground, light, put, show, glow, pool, burst, model, out, rng, lerp, mx, ss, li, time, DAY, PI} from '/engine/core.js';
import {Person, cloth} from '/engine/cast.js';
import {house, pine, campfire} from '/engine/props.js';
import {at, end, word, duration, place, use, shot, fx, kick} from '/engine/stage.js';
export default { time: 'night', weather: 'snow', exposure: 1, size: [1080, 1920],
  captionColors: {B: '#7fe0ff'},               // a colour per voice; the narrator is yellow
  shots: [ [startSecond, (t, u, d) => { ... }], ... ] };
```
Every frame is drawn from zero: `t` film time, `u` seconds since the cut, `d` length of the shot. All people, things and lamps are reset before each frame, so each shot sets everything it needs and nothing may depend on the frame before. Loops over time belong in `t`, not in counters.

- `at('b2', -.2)` line start, `end('b2', .3)` line end, `word('b2', 3)` its 4th word.
- `ss(u, a, b)` eased 0..1, `li` linear, `mx(a, b, k)`, `lerp([..], [..], k)`.
- `size: [1920, 1080]` gives a landscape film; captions move to the bottom by themselves.

## Camera
`shot([x,y,z], [target], fov)`, usually `shot(lerp(from, to, u / d), target, 42)`. A slow push of .2-.6 m keeps a shot alive. fov 36-46 for people, 50 for wide.

## Time, light, weather
`time('sunset')`, or `time('night', 'storm', 0..1)` to blend. Names: day sunset night dawn storm inside insideday (change one with `Object.assign(DAY.sunset, {hemi: [sky, ground, strength], sun: [colour, strength]})`).
`light(0..3, x, y, z, strength, colour)`: four soft lamps. Face lamp 3-5 at 2 m, room 5-8, strong effects 10+. A lamp shines through walls, so keep it out of trees and people.
`fx.weather = 'rain' | 'snow' | ''` for one shot, `weather:` for the film. `snowCover: 1` in the film whitens the tops of everything made with `out()`.

## People
`new Person({size, skin, top, arm, leg, boots, glove, cuff, hair, cap, beard, scarf, skirt, apron, buttons, zip, glasses, freckles, stubble, bear})`
- size .84 kid, .96 adult, 1.05 big. skin light warm tan brown dark or a colour. hair `[style, colour]`: spiky short long bob bun pigtails ponytail curly.
- cloth: `plain(c)`, `plaid(a,b,c)`, `denim(c)`, `knit(c, zigzag)`, `puffer(c, light)`, `stripes(a,b,across)`, `hoodie(c, sign, ink)`. `bear: 1` makes a teddy bear.

Calls chain; begin with a place:
| call | does |
|---|---|
| `at(x, z, r, y)` | stand there |
| `go([x,z], [x,z], q, k)` | walk that way, q 0..1; k .45 stroll, .65 walk, .95 run. Feet match the distance |
| `sit(seat, k)` `lie(k)` | seat height, 0 = ground; k 0..1 on the way |
| `face('worry')` | smile happy laugh soft neutral sad cry happytears worry gasp shout mad grit smug fear calm creep sleep |
| `says('B', 'worry')` | mouth moves while that voice speaks, else that face |
| `arms(l, r, outL, outR)` | 0 down, 1.57 forward, 2.9 up |
| `look(yaw, pitch, tilt)` `lookAt(x,y,z)` | head |
| `hold('R', thing, [rx,ry,rz], [dx,dy,dz], size)` | thing in the hand; with the arm forward, `[PI/2,0,0]` stands it upright |
| `shiver(.01)` | cold, fear |

## The user's own models
Unpack a zip into its own folder and look at what is in it (names, sizes, textures) before using it. FBX, OBJ or blend files need converting to `.glb` first (Blender or `assimp`, if present). Put the `.glb` in the project folder; it is served at `/name.glb`.
```js
const f = await model('/hero.glb');                 // {height: 1.4} scales it, put(place, f, x, y, z) for scenery
```
**A character in one piece** can stand, turn, hop and slide but not bend. To let it walk and wave, cut it into six parts (head, torso, two arms, two legs: separate nodes in the file, or vertices sorted by position), each with its origin at the joint, and give them to a Person; every call above then works and it keeps the drawn, changing face:
```js
const P = n => f.getObjectByName(n), hero = new Person({size: .92});
hero.body({head: P('head'), torso: P('torso'), aL: P('armL'), aR: P('armR'), lL: P('legL'), lR: P('legR')},
  {pivots: {aL: [1.5, 3.5, 0], aR: [-1.5, 3.5, 0]}, off: {torso: [0, -1, 0]}, hand: [.3, -1.6, .5], face: {y: .5, s: 1}});
```
Part units are body units (1 = .275 m): legs 2 high hanging from y 2, torso 2 high, neck at 4, head 1.2 high with radius .6. `hand` is the grip point below the left shoulder. A part may be a list (`head: [hair, skull]`). Several people can share a file when you use `.clone()`.
- Hair or a hat alone: `someone.wear(await model('/hair.glb'))`, origin at the neck.
- Models often arrive metallic, half transparent or one-sided: set `metalness 0, side 2, transparent false, alphaTest .4`.
- A map: hide what is not needed, place `use()`d groups around it, check frame time; a huge map is better cut down to the part the camera sees.
- Repaint so it fits: `o.traverse(m => m.isMesh && (m.material = M(0x2f7d4c)))`.

## Places and props
`const street = place()` makes a location, `use(street)` in a shot shows only that one (the first is the default). `put(street, house(), x, y, z, turn)`.
- Outdoors: `ground('grass'|'snow'|'sand'|'asphalt'|'dirt'|'tiles')`, `house({wall, roof, door})` with `.open(k)` `.lit(k)`, `pine(size, c)`, `tree`, `bush`, `rock`, `log(len)`, `fence([x,z],[x,z])`, `road(z, w)`, `lampPost`, `bench`, `car(c)`, `city(z)`, `sign(text)`, `tent(c)`, `forest(n, clearRadius, outerRadius)`.
- Indoors: `room({wall, floor, w, d, h, opening:'window'|'door'|'none', view})` with `.open(k)`, `bed`, `table`, `chair`, `shelf`, `pendant`, `screen(draw, w, h)`.
- Camp: `campfire()` with `.burn(t, k)`, `steam()` with `.rise(t, x, y, z, k)`.
- Hands: `phone(name)`, `flashlight`, `lantern`, `bowl`, `carrot`, `marshmallow(toast)`. Monsters: `snowman`, `shadowMan` with `.eyes(k)`.
Anything else: build it from `box(w,h,d,colour)`, `cyl(r1,r2,h,colour)`, `ball(r,colour)` in a `new T.Group()`. Hundreds of small things (grass, flowers, fireflies) go in one `T.InstancedMesh`, or the render gets slow.

## Things that move
`const cup = actor(bowl())` hides it until a shot does `show(cup, x, y, z, turn, scale)` or `hold`s it. `rest(() => door.open(0))` runs before every frame, for scenery that a shot changes. `glow(colour, size, opacity)` soft light spot, `pool(colour, radius)` light on the floor, `const puff = burst(90, 0xffffff, .16)` then in a shot `puff.pop(u, [x,y,z], speed, life, gravity)`: dust, sparks, confetti.

## Screen effects
Set in a shot: `fx.dark` 0..1 (black), `fx.white`, `fx.red`, `fx.shake = kick(u - .4)`, `fx.roll`, `fx.bloom`, `fx.vignette`, `fx.handheld`, `fx.captions = false`, `fx.text = [{s: 'WORDS', y: .2, size: 116, color, a}]`.

## Sound
`sound.py`: `from rbsound import *`, `m = Mix()`, then at the end `m.done()`.
- `m.bed('warm', m.at('a1'), m.end('b2'))`: horror warm sad funny hope chase. Change the bed with the story, and leave a hole before the turn.
- `m.fx(thud(), m.at('b1', .2), .8)` one sound at a time; `m.air(rain(m.D), 0, .1)` a background; `m.steps(from, to, every, gain, snow=)`; `m.music(rise(2), t - 2, .5)`.
- Sounds: thud knock click zap pop boing ding coin phone alarm crowd growl fire leaves wind rain thunder birds creak drag whoosh step boom heart rise sting bell box.
- Voices: `m.telephone('c1')`, `m.eerie('c1')`, `m.echo('c1')`.
- A recorded song is mixed in by hand with ffmpeg; use only music the user may use.

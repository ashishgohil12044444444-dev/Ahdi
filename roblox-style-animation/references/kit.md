# The kit: people, places, creatures, things, voices

Pictures with names: `kit/cast.jpg`, `kit/places.jpg` (and `kit/creatures.jpg` in the creatures pack). Look at one only when names are not enough.

**The newer, more detailed people, places and 92 actions are in `detail.md` and `animation.md`; take those first.** This file lists the rest of the kit, which works together with them.

**Contents:** main character | cast | make a new person | calls | places | race track | creatures | things | effects | voices

## Main character (lead of every film)
`import {me} from '/kit/wardrobe.js'` : white hair, round glasses, cat-ear witch hat, scarf. Clothes in every shot: `me.wear('boss')` suit, `me.wear('poor', {scarf: 1})` patched denim, `me.wear(null)` own black jacket. From `/kit/heroes.js`: `cleaner()` overall and gloves, `cat(1)` racing suit with the cat mask (`cat(0)` without), `plain('poor')`. The hat stays off in race suits. Keep hair, glasses and face as they are: viewers know this character.
Faces: smile happy laugh beam epic xd soft neutral calm sad cry happytears worry gasp fear talk shout mad grit smug doubt awe sleep creep wicked. `me.says('N', 'happy', 'sad')`: moves the mouth with voice N, rests on happy, talks sadly (third word: '' joy sad mad).
Calls like the cast below, except: `arms(l, r, outL, outR)`, `look(yaw, pitch)`, `sit(h)`, `go([x,z],[x,z], q, k)`, `wave(t)`, `hold('R', thing)`. `me.free = true` lets the arms leave the body guard (typing, writing).

## Cast: `import {who} from '/kit/cast.js'; const nora = await who('nora')`
- family: mom papa dad grandma grandpa baby · mia (sister, 11) noah (little brother) poppy (small, headscarf)
- school: teacher principal · nora leo finn dan jay tess coco lily zoe maya jack amber ruby iris luna felix max toby hana ivy
- strong looks: raven (goth) violet skye rosie sunny (bright hair) angel (halo) flynn (blue flames, tall)
- work: boss secretary guard police officer firefighter doctor nurse chef scientist chief (mechanic) cowboy thief king queen
- racers: victor blaze viper storm
Change somebody: `await who('nora', {size: 1.3, top: '#c03030', leg: '#223', hair: '#e8c050', skin: '#8a5a3c'})`. Two of the same person in one film: load twice.

## A new person
```js
import {av} from '/kit/avatar.js'; import {paint, HAT} from '/kit/cast.js';
const baker = await av('handle50', {size: 1.8, skin: '#f0b48a', top: '#ffffff', leg: '#3a4a7c', shoe: '#222', sleeve: 'long',
  hair: ['handle22', 0, '#5a3018'], more: [['margo', 0]], paint: (x, Z, R) => { paint.buttons(x, '#222'); paint.belt(R); paint.txt(x, 'BAKER', 67, 110, 20, '#c02030') }});
baker.hat(HAT.chef());
```
Bodies (names in the avatar pack): broad `handle50 handle26 richardperkins1 raidercountry891`, normal `boy handle1 handle22 handle51`, slim `handle65 rebeccar81 handle43 handle44 margo boo`, small `elenalila20121 olivia handle33 masha mialuz031`. Hair: `[file, index, colour]`: `boy 0` messy, `handle26 0` swept back, `handle22 0` short, `margo 1` bun, `margo 0` glasses, `boo 0` pigtails, `handle65 2` long wavy, `handle43 0` straight, `handle21 0` pony tail, `masha 1` bob. Without `top` the body keeps the clothes of the pack.
`paint(x, Z, R)`: `R(colour, x, y, w, h)` on the sheet: front chest 3..131 x 72..200, back 197..325, arms from x 498 and 762 (y 64..200), legs same x (y 330..500). Ready: collar buttons tie stripes sleeves belt star jacket heart hem cuffs soles txt. Hats: cap chef crown helmet beanie party (`a.hat(HAT.cap(0x24406e))`); messy hair sticks out of them, take `handle22 0` or `hair: 0`.

## Calls (everybody of the cast)
| | |
|---|---|
| `at(x, z, r, y)` · `go([x,z],[x,z], q)` | stand · walk, q 0..1 of the way (use `u / d`), feet match |
| `face('happy')` `says('M', 'sad')` | happy joy laugh smug neutral sad cry worried shock angry tender (the names of the main character work too) |
| `arms(l, r, outL, outR)` `arm('L', up, out, elbow, twist)` | 0 down, 1.57 forward, 2.9 up |
| `look(yaw, pitch, tilt)` `lookAt(x, y, z)` · `idle(t)` | head · breathing, use it whenever somebody only stands |
| `sit(seatHeight)` · `fall(x, z, r)` · `walk(phase)` · `leg('L', up, knee)` | |
| `put('haR', thing, [x,y,z], [rx,ry,rz], size)` | thing at a body part: haL haR hands, head, chest |
Order: `at` first, then the rest: `mia.at(0, 0, .2).says('M', 'happy').idle(t).look(.2)`.

## Places: `import {go, lit} from '/kit/places.js'; const home = await go('flat')`, in the shot `use(home); lit('flat')`
- home: flat (bedroom and kitchen) street (house with garden) estate (mansion) hall (grand stairs) cargarage
- school: highschool (outside) corridor klass classroom cafe lab expo
- city: town downtown suburb skyline office · hospital: waiting ward
- story: medieval winter (Christmas) camp (night fire) islands clouds arena · race: stadium pitgarage
All have space at 0,0 for two or three people. Light is set by `lit`; add your own lamp after it: `light(3, x, y, z, 4, 0xffd8a8)`. By day in the flat: `(await import('/kit/stadium.js')).morning()` and `home.day(true)`. More furniture: `put(home, await prop('k_furniture/loungeDesignSofa', {height: .8}), x, 0, z, r)`. Empty corners are what viewers notice first: fill them.

## Race track (`/kit/studio.js`, everything of the race film; see `examples/race-fight`)
`const tr = await Q.speedway()`, in the shot `use(tr); Q.trackNight(); tr.run('stands'|'open'|'tunnel'|'wall', metres)`: the road runs under cars that stand still. `drive('cat'|'king'|'blue'|'green'|'orange'|'old', x, z, r, {d: metres, steer, rx, rz, face})` car with driver, `wallRide(car, k)`, `maskOff(k)`, `flame(car, t, k)` `sparks(t, tb => [x,y,z])` `trail('white', t, tb => [x,y,z])` `boomPuff('fire', u, [x,y,z])` `confetti(t, u)` `speedLines(k)` `hud(lap, '1ST')` `mopping(t, x, z, r)`. `Q.` also has mop bucket wetSign letter envelope tickets trophy helmet gift sand(wich) lunch table stools frame mic alarm carton.

## Creatures (`import * as K from '/kit/kit.js'`; `K.monster` is inside, the rest needs the creatures pack)
- `const y = await K.monster('yeti', 1.3)`, in the shot `y.hop(t, x, z, r)`, `y.float(t, x, z, r, height)` or `y.idle(t, x, z, r)`. Fifty: alien alien2 alpaking alpaking_evolved armabee armabee_evolved birb birb2 bluedemon bunny cactoro cactoro2 cat chicken demon demon_flying dino dog dragon dragon_fly fish fish2 frog ghost ghost_skull glub glub_evolved goleling goleling_evolved green greenspiky hywirl monkroose mushnub mushnub_evolved mushroom ninja ninja2 orc orc2 orc_skull pigeon pigeon_blob pink squidle tribal tribal_flying wizard yeti yeti2. Several at once: add a number to `t` so they do not hop together.
- `K.pet(0..5, .7)` box pets, same calls.
- with real moves, `show(g, x, y, z, r).play('RunCycle', t)`: `K.puppy(.62)` (Idle1 IdleSit WalkCycle RunCycle Jump), `K.dragon({height})` (Roar Flight Attack), `K.soldier('guy'|'officer'|'commando'|'tactical')` (walk run idle dance clap), `K.buff(2.1)`, `K.rig('monster', 2.4)` tall horror creature (`g.names[0]`)
- `K.doll('sahur')` `K.titan(4.6)`, and in one piece `actor(await K.whole('wizard'|'samurai'|'pig'|'shark'|'wooden'|'puppy'|'carrot'|'truck', height))`
- game look: `K.noob({skin, shirt, pants, hair})`, `K.bacon()`

## Things: 2,400 models
`import {prop} from '/kit/base.js'; const sofa = await prop('k_furniture/loungeDesignSofa', {height: .8})`, then `put(place, sofa, x, 0, z, r)`, or `actor(sofa)` + `show(...)` for things that move. Names: `grep -i sofa <things pack>/references/INDEX.md` in `roblox-things-pack-1` (city, houses, shops, cars, nature, castle, graveyard, ships) and `-2` (food, furniture, kitchen, space, pirates, dungeon, survival, animals, winter).
Vehicles with turning wheels: `await K.car('sedan'|'sport'|'suv'|'pickup'|'compact'|'coupe'|'hatchback'|'minivan'|'offroad'|'wagon'|'racer', colour)`, `show(c, x, 0, z, r).roll(metres)`. Yellow school bus: `bus()` in `/kit/world.js`. Phones: `const ph = actor(phone('MOM'))` from `/engine/props.js`; its own size is far too big for a hand: `nora.put('haR', ph, [0, -.3, .1], [0, 0, 0], .4)`.
Signs and screens: `sign(w, h, (x, W, H) => { canvas drawing })` from `/kit/base.js`.

## Voices
**Small voices**, always there: am_puck am_michael am_fenrir am_onyx (deep) af_heart af_bella af_nova bm_george bf_emma; children +3 to +5; Hindi hm_omega hm_psi hf_alpha hf_beta with Devanagari words.
**Film voices** (`scripts/setup-voices.sh`, English, more alive, slow without a graphics card): `voice N = @N`.
@N boy hero and narrator · @M little sister · @E friendly girl · @Z mean girl · @L giggling girl · @R bully boy · @D warm dad · @J mechanic, uncle · @V loud villain · @X cool racer · @C announcer · @P principal · @K woman teacher · @O secretary · @W doctor

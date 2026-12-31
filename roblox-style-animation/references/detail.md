# The detailed kit: people in sewn clothes, twenty places, effects, building your own

**Contents:** people | clothes one by one | places | things | the director's box | effects | build your own place | how detail is made | heavy scenes

## People
```js
import {person, leo} from '/kit/pro/people.js';
const hero = await leo();                                                     // lead of the channel: white messy hair, knitted red hoodie with a 7
const sam = await person({kind: 'man', wear: 'suit', main: 0x1e2436, tie: 0x7a1a2a, hair: ['swept', '#2a1c14'], skin: '#cc9971', beard: 'full'});
```
| option | values |
|---|---|
| kind | man bigman woman teen boy kid old (body and height); `block` = the plain Roblox body; `girl: 1` with kid, boy, teen |
| wear | hoodie (num, low = jeans) · suit (tie, shirt) · shirt · uniform (name on the badge) · knit (sweater) · kit (football: team white barca red devil hoops keepY keepG ref plain or own colours, num, name) |
| main low shoe dark | colours like 0xc21f2c |
| hair | [style, colour]: short swept long mop slick crop quiff · wavy straight tail pigtails bob bun · bald |
| more | skin, brow, beard full/stubble/moustache, glasses, size in metres, hat cap/chef/crown/helmet/beanie/party, `paint` |
Loading takes 1-2 s each: make everybody once at the top. Then they have all calls of `references/kit.md` and `references/animation.md`.
The user can design one in the chat: `rbx view maker`; the page shows the code to paste.
Older people of the kit (`who('nora')`) get the same quality with `body(p)` from `/kit/pro/bodies.js` (neck, waist, longer legs) and one of the clothes below.
Bald heads look like a mistake to viewers: give everybody hair unless the story needs it. Check people in the background and in the audience too.

## Clothes one by one
`hoodie(p, {main, dark, num, jeans, shoe})` `weave(p, 'knit', 'twill')` from `/kit/pro/cloth.js`; `suit shirt uniform trousers shoes hoodBack` from `/kit/pro/tailor.js`; football `player({K: KIT.white, num, name, skin, hair})` from `/kit/pro/players.js`. Order: clothes, then `body()`, never the other way round.
Cloth for your own things: `cloth(kind, colour)` kinds knit rib twill leather wool jersey sock short linen suit; sew with `thread(group, points, colour)`, put on parts with `patch(...)`.

## Places
```js
import {scene} from '/kit/pro/scenes.js';
const lane = await scene('lane');                    // top of the film
lane.on(t, 'evening');                               // first line of the shot: place, sky, sun, lamps
```
`lane.spot` = [x, z, floor] where two or three people have room, `lane.cam` = {from, to, fov} a view that works. Picture of all: `kit/pro/scenes.jpg`.
| name | moods | what |
|---|---|---|
| lane | evening noon night | old lane by the sea, washing lines, wall with a painted goal (x 1.55); `pots(0)` takes the plants away when they stand before the lens |
| alley | closed open | back door of a burger restaurant at night |
| dressing | day | football dressing room |
| hall | dark stars | stage, red curtain, armchairs, cup, big screen; `{guests: 1}` |
| stadium | night noon gold | `{home: 'red', away: 'white', cheer: .5, crowd: 0}`; colours blue white red green mixed black |
| stairs | dread warm | house hall with stairs, clock, coats; `{steps: 13}` |
| kidroom | dread warm | child's room with a moon lamp |
| porch | night evening | wooden porch, door (`door(k)`), floor at .20 |
| flat | dread warm | small apartment with moving boxes |
| kitchen bedroom lounge | day night | family house; lounge `show('news')` on the television |
| corridor ward news | day | school, hospital, television desk |
| wood | night | forest, big moon |
| avenue | day night red | big city |
| schoolyard street | day / day night | school front; houses with gardens |
| oldschool | night | empty hall, moonlight through the roof |
The older places (`go('flat')`, `references/kit.md`) and the 2,400 things of the packs still work beside them.

## The director's box: one import for a film
`import {add, A, E, W, film, push, around, close, hero, small, behind, beside, ...} from '/kit/pro/direct.js'`, last line `export default film();` (16:9, soft shadows, film colours, captions with a thin line). For a short: `film({size: [1080, 1920], captionSize: 92, captionY: .74})`.
- `add(A('b1', -.2), (t, u, d, q) => { ... })` a shot from that second on; q 0..1 through the shot.
- Cameras, see `references/camera.md`: `close(p, q)` `around(p, q, {a, r, h, look, fov})` `hero` (from below) `small` (from above) `behind` `beside` `push(from, to, target, q, fov)`.

## Effects (same import)
`tears(p, t)` `eyes(p, k, colour)` `aura(p, t, k, c1, c2)` · `blast(t, w, [x,y,z], 'ice'|'red'|'green')` ring, earth, lightning, w = seconds since the hit; write `warm.ice()` at the top once · `trail(f, q, colour)` behind something that flies · `glowAt(v, size, k, colour)` · `motes(...)` dust in light · on the lens: `speed(k)` `rush(k)` `zoomBlur(k)` `impact(on)` (two or three frames only) `tint` `vign` `slam("62'", u)` `score(min, a, b, 'blue', 'white')` `shakeAt(u - moment)` `roll(k)`.
Everything has a rule and a moment: `references/vfx.md`.

## Build your own place
```js
import {place, use} from '/engine/stage.js'; import {Build, mt, glass, raw} from '/kit/pro/build.js'; import {skyDome} from '/kit/pro/land.js';
const shop = place(), b = new Build(7), wall = mt('plaster', 0xd8c8a8);
b.box(6, 3, .2, wall, 0, 0, -3); b.at(1.2, .9, -2.88, 0, () => b.window(1.2, 1.1)); b.at(-1.4, 0, -2.88, 0, () => b.door(.95, 2.05, 0x2f6a4a));
b.lathe([[0, 0], [.12, 0], [.15, .2], [.13, .22]], mt('paint', 0xc85a3a), 2, 0, -2); shop.add(b.done(), skyDome('day'));
```
Parts: box (x, z middle, y bottom) cyl ball lathe tube slab pic geo, `at(x, y, z, turn, () => ...)` moves the origin; ready: window door gable dormer rail post porch. Everything of one material becomes one mesh, so thousands of pieces stay fast. Small things that make a place lived in: `bricks plaque cable pipeDown cat village plant` in `decor.js`, `cup book plant blanket curtain` in `home.js`, `leafTree hedge bigMoon` in `land.js`.

## How detail is made (what viewers called "full detailing")
1. **No flat colour.** Every surface has a stitch, a grain, a joint. White thread runs along each seam, buttons have holes, cords have tips.
2. **Edges and frames.** Roof tiles one by one, frames round doors, bars in windows, a step at the door, a skirting board.
3. **Three or four layers behind the person**, each paler: wall, houses, hills, clouds.
4. **Signs of life**: a chair by the door, shoes on the step, a cat, washing, a note on the board.
5. **Contact**: soft shadow under everything (`post`, built into `film()`), dust and earth when something hits.
6. **Light**: one warm and one cold source. People get their own soft lamp at night (`on` adds it; `{fill: 0}` switches it off).
7. Same care for the last row: people in the stand have bodies, scarves, caps.

## Heavy scenes
Stadium, avenue and lane need 2.5-3.5 GB per browser while rendering; four browsers want 14 GB. When a browser is killed, `RBX_JOBS=3` or two; `render` goes on where it stopped. Load only the places the film uses. Films with more than five places: one project per part and `rbx join`.

# How it all works (read when something breaks, or when the user asks)

For the user in their own words: `references/guide-hindi.md`.

## The chain
`script.txt` → `rbx voice` (Kokoro or the film voices speak each line, Whisper finds the second of every word) → `data/lines.json`, `data/words.json` → `film.js` puts pictures on these times → `scripts/capture.mjs` opens the film in Chromium and asks for frame after frame → `frames/00000.jpg` ... → `sound.py` makes `mix.wav` → `rbx finish` joins both with ffmpeg and checks the result.

**A frame depends on nothing but its time.** `frame(t)` hides everybody, puts out all lamps, calls the shot that runs at `t`, which sets the place, the light, the people and the camera, and draws. So frames can be made in any order, by several browsers, again after a stop, or live in a page. Never keep a counter from one frame to the next.

## A person
15 body parts (hips, chest, head, upper and lower arms and legs, hands, feet), each hangs on the one before it. An action only turns these joints. `body()` changes the proportions; the clothes are real meshes with a stitch relief, hung on the same parts. The face is a picture painted anew for every mood, and the mouth changes while the voice of that person speaks.
Feet: the action says where a foot stands, the bend of the knee is calculated (two-bone IK). Hands the same with `reach`.

## Where files come from
`/engine/` and `/lib/` = this skill; `/film.js`, `/data/...` = the project; `/kit/...` = `kit/` of this skill, then every installed pack beside it (folder with `kit/pack.json`; `RBX_PACKS` for other places). `name.pak` holds a folder of small files. A project file of the same name wins only for paths without `/kit/`.
`kit/pro/` = the detailed set of the last films: people acts scenes direct + cloth tailor detail players bodies (people), lane backstage pitch arena house porch home rooms2 town avenue oldschool decor build land (places), lens fx3 moves post (picture).
`viewer/` = model page and live player: `bundle.mjs` turns modules and files into one HTML page, `shim.js` answers requests from inside the page.

## When it breaks
| what you see | reason and cure |
|---|---|
| "is in the add-on skill ..." | a pack is not installed: another model, or the user adds the pack |
| `no line "b3"` | the id is not in `script.txt`, or `rbx voice` was not run after a change |
| film.js error with a line | read it: most often a name that is not imported, or `act()` before `at()` |
| black picture | shot starts before 0, `fx.dark` not back to 0, camera inside a wall |
| black squares round lights | a sprite got into the shadow pass: use `glowAt`, or `transparent: true, depthWrite: false` |
| a person is there but in the wrong pose | two actions one after the other: the second one resets the first; use `mix`, or add `.look()`, `reach()` after it |
| browser gone, "Target closed" | memory: `RBX_JOBS=2`, run the same command again |
| render slower and slower | one of the browsers died (every 4th frame is missing): stop, start again, it continues |
| no space left | delete `frames/` of finished parts; 1,000 frames of a detailed film are 0.5 GB |
| word times a little off | Whisper model missing; put cuts on line starts instead of words |

## Making it better
A new action goes into `ACTS` in `kit/pro/acts.js`, a new place into `LIST` in `kit/pro/scenes.js`: then `rbx view` shows it by itself. New lessons go into `references/lessons-from-films.md`, told stories into `references/used-stories.md`.

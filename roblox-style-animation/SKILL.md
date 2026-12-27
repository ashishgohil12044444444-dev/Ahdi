---
name: roblox-style-animation
description: Make a finished, narrated Roblox-style 3D animated story video (MP4 with voice, captions, music) from a story, a topic or nothing but "make a video". Checks what "In this world..." stories are trending, writes a new story every time, decides everything itself, and builds the film with an included library of characters, maps, cars, animals and props - nothing to upload, no paid video tool, sparing with the user's usage. Use this whenever the user wants a Roblox-style or blocky 3D animation, a story, horror, survival, Christmas, funny or emotional short, a Noob / Bacon / Baller / police / dragon / dog story, a Reel / Short / TikTok with block characters, or says things like "Roblox style video bana do", "video bnado", "nayi kahani bana do", "in this world wali video", "3D story animation", "make another one like the last video" - also with only a topic or a few lines, in any language.
---

# Roblox-style 3D animation, with everything built in

You write three small files (words, film, sound); the scripts do the rest on this machine, free. Characters, maps and pictures are already in `kit/`. **Do not ask for uploads and do not ask questions: think, decide, make the video, send it.**

## Think first, then do it in one go
Decide these silently before you write anything:
1. **What do they want?** Their own story: keep every beat, name and language they gave. Only a topic or "make a video": you are the writer, start with the trend.
2. **Is the story good?** One picture tells the rule; someone we love pays for it; the hero does something; the turn follows from a clue shown early; the last line makes people comment. If one is missing, change the story now: words are cheap, pictures are not.
3. **Is it right?** A new story, not someone else's script; fit for children; nothing cruel, nothing that claims to be official.
4. **Can the kit show it?** 2-3 places, 2-5 people. Choose the nearest thing in the kit instead of building.

Then judge your stills as a stranger would: story clear, faces alive, hands whole. Decide yourself, do not offer options. If you hesitate: `references/brain.md`.

## Spend little (many users have a free or small plan)
A film should cost about 12-16 tool calls and three pictures looked at. The machine time is free, your words are not.
- This page, the template and, for your own story, `references/story.md` are enough. Open other files only for something not covered here, and then search for the one line you need.
- Do not inspect models, list folders or test characters: sizes, names and directions here are checked, everyone faces +z at r = 0.
- Write `film.js` in one go, 18-28 shots, one line each. Look at `stills.jpg` **once**, fix all in one edit, then `still` only the changed shots. Do not read back files you wrote.
- One web search at most. No agents, and no generator or connector that takes credits, not even "just one picture". Start long steps in the background and wait for the report; do not poll. Few words while you work.
- User short of usage, or "quick": 30 s, 10-12 shots, one place. If the limit stops you, nothing is lost: on "continue" look which files the project has and go on from there.
- Only running code with internet access can do this. If `setup.sh` reports a refused download or a missing program, stop there, give its line and what to switch on, and offer the story script meanwhile. Do not try ten ways round it.

## Steps
`RBX=<this skill>/scripts/rbx`; work in the user's project or a scratch folder.
1. `bash <this skill>/scripts/setup.sh` in the background until `READY` (first time on a new machine: about 0.9 GB, some minutes). Meanwhile do step 2.
2. **Trend** (skip it if they gave a story): one web search, like `"in this world" OR "in this town" roblox story animation shorts` + month and year. Read only titles and first lines: which *thing* gets a rule, which feeling, which ending. No search tool or a thin answer: use the pattern in `references/story.md`. Then invent a rule that is neither in the results nor in the list of told stories. Take the format, never the story.
3. `$RBX new story1` copies the template and prints the stories already told: share no rule, twist or ending with them. Read its `film.js`: it is the pattern to follow.
4. `script.txt`: 55-65 s, 150-190 words, 20-35 short lines, `id | voice | words | pause`. First line = the shock or the rule. Then: who and what is missing, the choice, it gets worse, silence, the turn (planted earlier), payoff, a question on screen. Default: 9:16, English.
5. `$RBX voice story1` prints the time of each line and which lines it heard differently; reword only those that are really wrong.
6. `film.js`: times come from the voice: `at('id', ±s)`, `end('id')`, `word('id', n)`.
7. `$RBX shots story1`, look at `stills.jpg` once: cut-off people, things before the lens, dark faces, wrong mood. Fix. `$RBX still story1 b2+.4 31.5` for single moments.
8. `sound.py`, then in the background `$RBX sound story1 && $RBX render story1 && $RBX finish story1` (5-8 min per minute of film; it resumes; `render --from 12 --to 15` redoes a part). `finish` also notes the story as told.
9. Look at `sheet.jpg`, send `story1.mp4`.

Voices: am_puck am_michael af_heart af_bella, deep am_onyx bm_george; children +3 to +5 semitones; Hindi hm_omega hm_psi hf_alpha hf_beta with Devanagari words.

## What is in the kit
**The channel's main character plays the lead in every film:** `import {hero} from '/kit/hero.js'; const me = await hero()` (white hair, round glasses, cat-ear witch hat, scarf). Same calls as `Person`, plus `me.wave(t)`; `me.says('N')` moves the mouth. Its arms keep clear of body, scarf and hat by themselves in every pose. Other people play the side roles.

`kit/catalog.jpg` shows it all; open it only if you cannot decide from the names. All loaders are `await K.…` at the top of the film.

**People that act** (a Person: every call in the table below)
| call | who |
|---|---|
| `K.noob()` | classic yellow noob. `K.noob({skin, shirt, pants, hair, size})` makes anybody: skins 0xf3cba6 0xd99a6c 0x8a5a3c; hair `BaconHair2 BaconHairBoy BlondHair1 BlondHair2 BlueHair BrownHair1 RedHair SpikyHelm greenCap` (a hood; `RobloxCap` shows a logo: not for films); size .74 child, .92, 1.05 big |
| `K.bacon()` | bacon hair, jacket |
| `K.boy({shirt, pants, skin})` `K.woman({top, leg, skin})` | plain, no hair: add with `p.wear(await K.hairOf('RedHair'))` |
| `K.baller()` | red bully with `.ball`, `K.cop()` police, `K.agent()` black suit, `K.spider()` Spider-Man. Their painted faces do not change |
| `new Person({...})` | home-made people with cloth and hair, see `references/engine.md` |

**People and animals with ready moves**: `show(g, x, y, z, r).play('walk', t)`
- `K.soldier('guy'|'officer'|'commando'|'tactical')`: walk run strut idle dance clap creepWalk sitCold sitTalk bigIdle
- `K.r6noob()`: Walk Run Jump Climb Fall Sit Tool Idle · `K.buff(2.1)` muscle noob boxing: `'Take 001'`
- `K.puppy(.62)` German shepherd: Idle1 IdleSit IdleLieDown WalkCycle WalkSniff RunCycle Jump SitScratchEar · `K.dragon({height})`: Roar Flight Attack, `.mood('sad'|'calm'|'mad'|'glad'|'shut')` · `K.rig('monster', 2.4)` tall horror creature, one move: `g.play(g.names[0], t)`. A wrong move name makes an error that lists the right ones.

**Whole characters with joints**: `K.doll('sahur'|'furry'|'frankie')`: `d.at(x, z, r).walk(t * 7)` or `.r({uL: [x,y,z], hd: [..]})` (uL fL uR fR arms, tL sL tR sR legs, hd head, ch chest). Tung Tung Sahur, pink cat girl, horror rabbit. `K.titan(4.6)` camera robot: `.at(x, z, r, y).fire(t, 1)`. `K.dr()` a doctor with a hat, one piece.
**One piece, slide / hop / turn**: `actor(await K.whole(name, height))`: wizard samurai shark pig wooden (living log) puppy (white, big eyes) carrot leaf truck (pickup).
Only Roblox-style people: no anime figures, no flat cube people with painted faces.

**Ready places**: `const s = await sets.city()`, in a shot `use(s)`. Clear stage 2.5 m round 0,0, camera from +z.
`street` houses, road (the all-round one) · `city` cartoon city, tall houses and offices · `downtown` brick houses with shops · `suburbMap('mall'|'cafe'|'corner'|'houses'|'trees'|'road')` game town · `school` classroom, use `time('insideday')` and `light(0, 0, 2.6, 2, 6, 0xffe8c8)` · `winter` snow village, Christmas tree · `medieval` stone lane · `arena` green studs, red carpet, 8 bases · `camp` forest, tent, `s.fire.burn(t, 1)`, fire at x 1.15 · `sky` floating islands. Home rooms: `const R = place(), rm = room({wall, wall2, opening: 'window'|'door', view: 'night'|'day'}); R.add(rm); put(R, bed(), -1.15, 0, -1.85)`, also `table() shelf(4) chair()` from `/engine/props.js`; `examples/goodnight-lily` has a bedroom, a ghost, a kneeling hug.

**Things** `put(place, thing, x, y, z, r)` for scenery, `actor(thing)` + `show` or `p.hold('R', thing)` for movers
- cars `K.car('sedan'|'sport'|'suv'|'pickup'|'compact'|'coupe'|'hatchback'|'minivan'|'offroad'|'wagon'|'racer'|'police', colour)`: `show(c, x, 0, z, r).roll(metres)`
- `(await K.things('clutter'))('barrel')`: axe barrel barrier_single bottle box brick_wall bricks bus_stop cardboard_boxes debris_pile dumpster fence_long gas_can mailbox metal_fence phone pipes propane_tank radio shovel sofa sofa_small stop_sign street_light tires torch trash_bag trash_bags wheels_stack wood_planks · `things('props')`: lantern Sketchfab_model (= wooden crate) · `things('loot')`: lootClosed lootOpen
- `(await K.holiday())('sled')`: tree-decorated-snow snowman-hat reindeer sled train-locomotive present-a-cube present-b-round candy-cane-red gingerbread-man nutcracker lantern bench wreath · `(await K.village())`: House1..5 Tree Lighting_pole · `(await K.town())`: stall-red wall-door fountain-round-detail cart-high tree-high hedge lantern · `(await K.nature())`: island1..6 tower1..3 wall1..4 cliff1..12 rock1..12 · `(await K.things('castle'))`: house1..9 tower wall gate stall · `(await K.things('buildings'))`: Building_01..09 · whole: medhouse (old house) dungeon
- powers `/kit/power.js`: `blade('fire'|'ice'|'bolt'|'vine'|'shadow'|'light')` book stick slash bolt hole pillar runes aura ray shatterP · `/kit/sky.js`: shell (firework) riser rocket blizzard · `/kit/creatures.js`: giant (ice) stream (fire breath) egg('gold'|'diamond'|'ruby') pet · `/kit/wolf.js`: wolf counter cube cabrio bike. Search the file for the name before using it.
- pictures `/kit/img/*.webp` (reference art, not to show): faces-1 faces-2 faces-35-expressions eyes-1 eyes-anime roblox-avatars roblox-items swords vfx-elements vfx-blue-slash vfx-red-slash vfx-black-hole icons-12-elements book-pentagram reference-video-1..2

## Calls in a shot
| Person | |
|---|---|
| `at(x, z, r)` `go([x,z],[x,z], q, k)` | stand; walk, q = 0..1 of the way, k .45 stroll .65 walk .95 run |
| `face('worry')` `says('B','worry')` | smile happy laugh soft neutral sad cry happytears worry gasp shout mad grit smug fear calm creep sleep; `says` moves the mouth with voice B |
| `arms(l, r, outL, outR)` | 0 down, 1.57 forward, 2.9 up |
| `look(yaw, pitch)` `lookAt(x,y,z)` | r = 1.57 looks to +x, -1.57 to -x |
| `sit(h)` `lie(k)` `hold('R', thing)` `shiver(.01)` | |

**Cameras** `C.name(person, u, d)`: `face` `body` `wide` `low` (powerful, scary) `back` `side` (walks along) `orbit`, `two(a, b, u, d)`, `over(a, b, u, d)` over a's shoulder at b. Instead of a person: `[x, z, height, r]`. Free: `shot(lerp([x,y,z],[x,y,z], u / d), [target], 42)`. Two people: at most 1.6 m apart, the picture is narrow.
**Light** `time('day'|'sunset'|'night'|'dawn'|'storm'|'inside'|'insideday')`; `light(0..3, x, y, z, 3-5, 0xffc890)` near the face, needed at night and inside. `fx.weather = 'snow'|'rain'`, `fx.shake = kick(u - .4)`, `fx.red`, `fx.white`, `fx.dark`, `fx.text = [{s, y: .2, color}]`. `const p = burst(60, 0xffffff, .14)`, in the shot `p.pop(u - .3, [x,y,z], 3, .8, 2)`.
**Rule of the engine**: every frame starts empty, so each shot sets everything it needs. Movement comes from `t` and `u`, never from counters.
**Sound** `m.bed('horror|warm|sad|funny|hope|chase', from, to)`, `m.fx(thud(), m.at('b1', .2), .8)`, `m.air(wind(m.D), 0, .1)`, `m.steps(a, b, .42, .3)`. Sounds: thud knock click zap pop boing ding coin phone alarm crowd growl fire leaves wind rain thunder birds creak whoosh step boom heart rise sting.

## What makes it good
Something happens in every shot (gesture, changed face, moving light). New shot every 1.5-2.5 s, never the same camera twice in a row. Set a face for everybody in the shot. Use two or three places and day / night to show the mood turn. Put things from the kit into the empty parts of a place. Captions sit at 74 % of the height: keep faces above. Text on the picture: outlined letters only, never a black box or card behind them.

## Before you send
Tell the user in one or two short lines, in their language, the title, the rule of this story and what the search showed. If the film shows Spider-Man, Tung Tung Sahur, the horror rabbit, the camera robot, the Baller, the game town or arena, or the police car, add once: fine for fun, risky for a video that earns money (`kit/CREDITS.md`). No Roblox logo, nothing that claims to be official; horror without blood.

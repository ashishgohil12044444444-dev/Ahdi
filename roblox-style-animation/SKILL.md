---
name: roblox-style-animation
description: Make a finished, narrated Roblox-style 3D animated story video (MP4, voice, captions, music) from just a story or a topic, with a built-in library of the user's own characters, maps, cars, animals, weapons and pictures - nothing has to be uploaded, no paid AI video tool, no credits. Use this whenever the user wants a Roblox-style or blocky 3D animation, story, horror, survival, Christmas, funny or emotional short, a Noob / Bacon / Baller / police / dragon / dog story, a Reel / Short / TikTok with block characters, or says things like "Roblox style video bana do", "is story ka video bnado", "3D story animation", "make another one like the last video" - also when they give only a topic or a few lines, in any language.
---

# Roblox-style 3D animation, with everything built in

You write three small files (words, film, sound); the scripts do the rest on this machine, free. The user's characters, maps and pictures are already in `kit/`. **Do not ask them to upload anything and do not ask questions: make the video.**

## Keep it cheap (the user pays for every token)
- This page and the template are enough for a normal film. Open `references/` or `kit/*.js` only for something not covered here, and then search for the one line you need.
- Do not inspect models, list folders, or test characters one by one: sizes, names and directions here are checked, everyone faces +z at r = 0.
- Write `film.js` in one go, 18-28 shots, one line each, with the ready places and cameras. Look at `stills.jpg` **once**, fix all you see in one edit, then check only the changed shots with `still`.
- No agents, no paid generators, no web search unless they ask for a trend. Run the long steps in the background and wait for them to report. Say little while you work.

## Steps
`RBX=<this skill>/scripts/rbx`; work in the user's project or a scratch folder.
1. `bash <this skill>/scripts/setup.sh` in the background until `READY` (first time in a new machine: about 0.9 GB, some minutes). Meanwhile write the story.
2. `$RBX new story1` copies the template. Read its `film.js`: it is the pattern to follow.
3. `script.txt`: 55-65 s, 150-190 words, 20-30 short lines, `id | voice | words | pause`. First line = the shock or the rule. Then: who and what is missing, the choice, it gets worse, silence, the turn (planted earlier), payoff, a question on screen. The user's own story, names and language win; keep every beat they named. Default: 9:16, English.
4. `$RBX voice story1` prints the start of each line and what it heard; reword only lines heard wrong.
5. `film.js`: times come from the voice: `at('id', ±s)`, `end('id')`, `word('id', n)`.
6. `$RBX shots story1`, look at `stills.jpg` once: cut-off people, things before the lens, dark faces, wrong mood. Fix. `$RBX still story1 b2+.4 31.5` for single moments.
7. `sound.py`, then `$RBX sound story1`.
8. `$RBX render story1` in the background (5-8 min per minute of film; it resumes; `--from 12 --to 15` redoes a part), `$RBX finish story1`, look at `sheet.jpg`, send `story1.mp4`.

Voices: am_puck am_michael af_heart af_bella, deep am_onyx bm_george; children +3 to +5 semitones; Hindi hm_omega hm_psi hf_alpha hf_beta with Devanagari words.

## What is in the kit
`kit/catalog.jpg` shows it all; open it only if you cannot decide from the names. All loaders are `await K.…` at the top of the film.

**People that act** (a Person: every call in the table below)
| call | who |
|---|---|
| `K.noob()` | classic yellow noob. `K.noob({skin, shirt, pants, hair, size})` makes anybody: skins 0xf3cba6 0xd99a6c 0x8a5a3c; hair `BaconHair2 BaconHairBoy BlondHair1 BlondHair2 BlueHair BrownHair1 RedHair SpikyHelm greenCap RobloxCap`; size .74 child, .92, 1.05 big |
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
The user wants only Roblox-style people: no anime figures, no flat cube people with painted faces.

**Ready places**: `const s = await sets.city()`, in a shot `use(s)`. Clear stage 2.5 m round 0,0, camera from +z.
`street` houses, road (the all-round one) · `city` cartoon city, tall houses and offices · `downtown` brick houses with shops · `suburbMap('mall'|'cafe'|'corner'|'houses'|'trees'|'road')` game town · `school` classroom, use `time('insideday')` and `light(0, 0, 2.6, 2, 6, 0xffe8c8)` · `winter` snow village, Christmas tree · `medieval` stone lane · `arena` green studs, red carpet, 8 bases · `camp` forest, tent, `s.fire.burn(t, 1)`, fire at x 1.15 · `sky` floating islands. More room types: `room()` in `engine/props.js`.

**Things** `put(place, thing, x, y, z, r)` for scenery, `actor(thing)` + `show` or `p.hold('R', thing)` for movers
- cars `K.car('sedan'|'sport'|'suv'|'pickup'|'compact'|'coupe'|'hatchback'|'minivan'|'offroad'|'wagon'|'racer'|'police', colour)`: `show(c, x, 0, z, r).roll(metres)`
- `(await K.things('clutter'))('barrel')`: axe barrel barrier_single bottle box brick_wall bricks bus_stop cardboard_boxes debris_pile dumpster fence_long gas_can mailbox metal_fence phone pipes propane_tank radio shovel sofa sofa_small stop_sign street_light tires torch trash_bag trash_bags wheels_stack wood_planks · `things('props')`: lantern Sketchfab_model (= wooden crate) · `things('loot')`: lootClosed lootOpen
- `(await K.holiday())('sled')`: tree-decorated-snow snowman-hat reindeer sled train-locomotive present-a-cube present-b-round candy-cane-red gingerbread-man nutcracker lantern bench wreath · `(await K.village())`: House1..5 Tree Lighting_pole · `(await K.town())`: stall-red wall-door fountain-round-detail cart-high tree-high hedge lantern · `(await K.nature())`: island1..6 tower1..3 wall1..4 cliff1..12 rock1..12 · `(await K.things('castle'))`: house1..9 tower wall gate stall · `(await K.things('buildings'))`: Building_01..09 · whole: medhouse (old house) dungeon
- powers `/kit/power.js`: `blade('fire'|'ice'|'bolt'|'vine'|'shadow'|'light')` book stick slash bolt hole pillar runes aura ray shatterP · `/kit/sky.js`: shell (firework) riser rocket blizzard · `/kit/creatures.js`: giant (ice) stream (fire breath) egg('gold'|'diamond'|'ruby') pet · `/kit/wolf.js`: wolf counter cube cabrio bike. Search the file for the name before using it.
- pictures `/kit/img/*.webp` (user's reference art): faces-1 faces-2 faces-35-expressions eyes-1 eyes-anime roblox-avatars roblox-items swords vfx-elements vfx-blue-slash vfx-red-slash vfx-black-hole icons-12-elements book-pentagram reference-video-1..2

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
Something happens in every shot (gesture, changed face, moving light). New shot every 1.5-2.5 s, never the same camera twice in a row. Set a face for everybody in the shot. Use two or three places and day / night to show the mood turn. Put things from the kit into the empty parts of a place. Captions sit at 74 % of the height: keep faces above.

## Before you send
Tell the user in one or two short lines, in their language, what you made. If the film shows Spider-Man, Tung Tung Sahur, the horror rabbit, the camera robot, the Baller, the game town or arena, or the police car, add once: fine for fun, risky for a video that earns money (`kit/CREDITS.md`). No Roblox logo, nothing that claims to be official; horror without blood.

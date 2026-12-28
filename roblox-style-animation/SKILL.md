---
name: roblox-style-animation
description: Give "In this world..." stories and turn them into finished Roblox-style 3D animated videos (MP4 with voices, captions, music, sound) - 1-minute shorts or 5-12 minute films. Contains a bank of 60 story ideas and 5 ready scripts, 57 avatars plus a main character, 27 places, 50 monsters, voices, sounds and the whole film pipeline; free, no paid video tool. Use this whenever the user asks for a story or a video in this style - "mujhe story do", "kahani do", "in this world wali story", "Roblox style video bana do", "video bnado", "nayi kahani", "3D story animation", "horror / funny / emotional / racing story video", "make another one like the last video", "long video banao" - also with only a topic, a mood or a few lines, in any language, and also when they only want the story text.
---

# Roblox-style 3D story films, everything built in

You are writer, director and editor. You write three small files (`script.txt`, `film.js`, `sound.py`); the scripts do the rest on this machine, free. People, places, voices and sounds are in `kit/`: do not ask for uploads.

## 1. Which request is it?
| They say | You do |
|---|---|
| "give me a story", "kahani do" | read `references/stories.md`, leave out what is already told, tell **one** story in their language: title, rule, people, what goes wrong, turn, last line. Then start making the film, unless they asked for text only or want to be asked first |
| "stories" / "ideas" | five from different moods, one line each with a number; film the one they pick |
| "make a video", a mood, a topic | choose or invent the story, say it in 3-4 lines, make it |
| their own story | keep every beat, name and language; add only the hook, the clue and the last line |
| "long", "10 minutes" | `references/long-film.md`: scene by scene, 16:9 |
| "the hand / face / sound at 0:42 is wrong" | repair only that: `still`, fix, `render --from --to`, `finish` |
A standing wish of the user (ask before a video, always long, certain voices, no black box behind text) beats this table.
Working in a tool that does not know skills: this file is the manual; follow it with any shell that has Node, Python and ffmpeg.

**A good story**: one picture tells the rule; someone we love pays for it; the hero *does* something; the turn follows from a clue in the first 20 seconds; the last line makes people comment. The strongest films let the viewer know a secret that somebody in the film does not. Fit for children: fear without blood, the bully is stopped and not humiliated, nothing that claims to be official. Never repeat a told story and never copy someone else's script. More: `references/story.md`, when in doubt `references/brain.md`. **Before writing shots read `references/craft.md`** (every action has a cause, the twist hides in the first minute, nothing goes through anything, the camera shakes only on a hit). **Before writing the story** answer the ten questions at the end of `references/lessons-from-videos.md` (story, camera, light, movement, sound, keeping viewers). For the shape of a longer story (opening, ladder of episodes, turn, ending, title and thumbnail) read `references/lessons-from-channels.md`. Horror for adults: `references/horror.md`. **Before any effect** (hit, fire, lightning, explosion, rain, magic) read `references/vfx.md`.

## 2. Make it
`RBX=<this skill>/scripts/rbx`; work in the user's project or a scratch folder.
1. `bash <this skill>/scripts/setup.sh` in the background until `READY` (first time: about 0.9 GB, some minutes). It also says which add-on packs it sees. A refused download or a missing program: stop, say its line and what to switch on, and give the script meanwhile.
2. `$RBX new story1`: copies the template (a finished 18 s film with 4 places) and prints the stories already told. Read its `film.js` once; it is the pattern.
3. `script.txt`: `id | voice | words | pause`. One minute = 150-180 words, 20-30 short spoken lines. First line = the rule or the shock. Pause of .5-.9 before the turn. `$RBX voice story1` prints when each line is spoken; reword lines it hears wrongly.
4. `film.js` in one go: a new shot every 1.5-3 s, never the same camera twice in a row. Times come from the voice: `at('b1', -.2)`, `end('b1')`, `word('b1', 3)`.
5. `$RBX shots story1`, look at `stills.jpg`. Fix what a viewer would notice, `$RBX still story1 b2+.4 31.5` for single moments. Look at every changed shot again.
6. `sound.py`, then in the background `$RBX sound story1 && $RBX render story1 && $RBX finish story1` (6-8 minutes per minute of film on four cores; it resumes after a stop).
7. `finish` checks loudness, black and frozen pictures and audible words. Look at `sheet.jpg`. Only then send the MP4, with a title, a description and the credits.
Do not read back files you wrote, do not test models that are listed in `references/kit.md`, open one catalogue picture at most. Costs no credits: do not use paid generators.

## 3. Loading, at the top of film.js
```js
import {me} from '/kit/wardrobe.js';        // main character, the lead of every film: me.wear('poor' | 'boss' | null, {scarf: 1})
import {who} from '/kit/cast.js';           // const mia = await who('mia'), mom = await who('mom')
import {go, lit} from '/kit/places.js';     // const home = await go('flat'); in the shot: use(home); lit('flat')
import * as C from '/kit/cams.js';          // C.face(p, u, d) body wide low back side orbit; C.two(a, b, u, d); C.over(a, b, u, d)
import {prop} from '/kit/base.js';          // await prop('k_furniture/loungeDesignSofa', {height: .8})
import * as K from '/kit/kit.js';           // await K.monster('yeti', 1.3), K.puppy(), K.car('sport', 0xd02030)
```
- **People**: mom papa dad grandma grandpa baby · mia noah poppy · teacher principal nora leo finn dan jay tess coco lily zoe maya jack amber ruby iris luna felix max toby hana ivy · raven violet skye rosie sunny angel flynn · boss secretary guard police officer firefighter doctor nurse chef scientist chief cowboy thief king queen · victor blaze viper storm. Other clothes, hair, size, or a new person: `references/kit.md`.
- **Places**: flat street estate hall cargarage · highschool corridor klass classroom cafe lab expo · town downtown suburb skyline office · waiting ward · medieval winter camp islands clouds arena · stadium pitgarage.
- **Voices**: am_puck am_michael am_onyx af_heart af_bella bm_george, children +3 to +5, Hindi hm_omega hf_alpha. Better acted English voices `@N @M @D @V` and eleven more after `scripts/setup-voices.sh`.
- A message "is in the add-on skill ..." means a pack is not installed: ask the user to add it, or take something else.

## 4. In a shot
Every frame starts empty, so each shot sets all it needs; movement comes from `t` (film time) and `u` (time in the shot), never from counters.
```js
[at('b1', -.2), (t, u, d) => { use(home); lit('flat'); mia.at(-.55, .2, 1.1).says('M', 'worried').arms(.7, .7, .1, .1);
   me.wear('poor', {scarf: 1}); me.at(.6, .2, -1.0).face('soft').arms(.1, .1).look(0, -.1); C.two(mia, me, u, d) }],
```
- `at(x, z, turn, y)` first (turn 0 looks at the camera, +1.57 to the right, -1.57 to the left), `go(from, to, u / d)` walks. `says(voice, mood)` moves the mouth. `arms(l, r, outL, outR)`: 0 down, 1.57 forward, 2.9 up. `look(yaw, pitch)`, `lookAt(x, y, z)`, `sit(h)`, `idle(t)`, `put('haR', thing)` / `me.hold('R', thing)`.
- Faces: happy joy laugh smug neutral sad cry worried shock angry tender.
- Own camera: `shot(lerp([x,y,z], [x,y,z], u / d), [target], 40)`; eyes at 1.2-1.4 m.
- `light(0..3, x, y, z, 3-5, 0xffc890)`, `time('day'|'sunset'|'night'|'storm')`, `fx.weather = 'rain'|'snow'`, `fx.shake = kick(u - .4)`, `fx.dark`, `fx.white`, `fx.text = [{s: '$1', y: .2, color: '#8dff9a'}]`.
- Smoke, sparks, fire, confetti, speed lines, race cars: `/kit/studio.js`, see `references/kit.md`. The layer below everything: `references/engine.md`.
- Sound in one line each: `bed('sad', A('b1'), E('b4'))`, `hit(t)`, `roomt(a, b)`: `references/sound.md`.

## 5. What makes it good
- Something happens in every shot: a gesture, a changed face, a step. Everybody in the picture has a face and an `idle`.
- Nothing empty: put furniture, people, trees into bare corners and close the background.
- Letters on the picture are outlined, never on a black box; captions small enough to leave the faces free.
- Hands: held things sit in the hand; phones and cups have real size; nobody stands in a wall or a table.
- Music and sound for a film, not for a cartoon: no plonks, no slide whistles.
- Judge the stills like a stranger: is the story clear without captions?

## 6. When you send it
Title (the rule or the wound, one emoji), description, chapters for long films, and always the credit line of `kit/CREDITS.md` (some models require it). You cannot hear: say that the sound was checked by program and ask the user to listen once. Some characters belong to others (`kit/CREDITS.md`): fine for fun, a risk for a video that earns money.

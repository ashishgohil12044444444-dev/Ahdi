---
name: roblox-style-animation
description: Roblox-style 3D characters, models, character animation and whole films, free and without any paid video tool. Shows 3D models live in the chat (turn them, press buttons for 100 actions, faces, clothes, places, build your own character), and turns "In this world..." stories, horror, sport, funny or sad ideas into finished MP4 films with voices, captions, music and sound - 1-minute shorts or 5-12 minute films. Contains 58 people in sewn, knitted clothes, 47 places, 50 monsters, 92 ready actions, voices, sounds and 60 story ideas. Use this whenever the user wants a 3D model or character shown, moved, dressed or animated, or a story or video in this style - "3D model dikhao", "character banao", "animation karo", "mujhe story do", "kahani do", "Roblox style video bana do", "video bnado", "3D story animation", "long video banao", "make another one like the last video" - also with only a topic, in any language, and also for the story text, title, description or thumbnail prompt alone.
---

# Roblox-style 3D characters, animation and films

Everything is inside: 3D engine, people, places, actions, voices, sounds. You are writer, director, animator and editor. Do not ask the user for files, use no paid generator.

`S=<folder of this skill>`, `RBX="bash $S/scripts/rbx"`.

## 1. Which request is it?
| They say | You do |
|---|---|
| "show me a 3D model / Leo / a monster", "how does it move" | section 2, a minute of work, no setup |
| "make my own character" | `$RBX view maker out.html`; the page prints the code, use it in the film |
| "give me a story", "kahani do" | `references/stories.md`, leave out what is in `references/used-stories.md`, tell **one**: title, rule, people, what goes wrong, turn, last line |
| "make a video", a topic, a mood | say the story in 3-4 lines, then section 3 |
| their own story | keep every beat, name and language; add only the hook, the clue and the last line |
| "long", "10 minutes", true story, sport, horror | `references/long-film.md`, `references/lessons-from-films.md`, `references/horror.md` |
| "the hand / face / sound at 0:42 is wrong" | repair only that: `still`, fix, `render --from --to`, `finish` |
| title, description, thumbnail prompt | write it straight into the chat as text to copy |
| "how does this work?" | answer from `references/guide-hindi.md` (user) or `references/how-it-works.md` (technical) |
A standing wish of the user (ask before a video, always long, certain voices) beats this table.
**You are in a chat** (claude.ai, phone app; commands stop after a few minutes): read `references/chat.md` first.

## 2. Show models and animation in the chat
```bash
$RBX view 'leo maker nora yeti k_furniture/loungeDesignSofa' out.html     # names: $RBX models
$RBX play film1 out.html                                                   # a whole film, live with sound, no rendering
```
One HTML file with everything inside; needs only Node. Give it to the user as a file they can open in the chat (outputs folder, file tool or artifact). Buttons in Hindi: action, face, clothes, place, light, speed. Say in one line how to use it: one finger turns, two fingers zoom.

## 3. Make a film
1. `bash $S/scripts/setup.sh` until `READY` (first time some minutes). Work in the user's project or a scratch folder.
2. `$RBX new film1` copies a finished 20 s film. Read its `film.js` once: it is the pattern.
3. `script.txt`: `id | voice | words | pause`. One minute = 150-170 words in short spoken lines. First line = the rule or the shock. `$RBX voice film1 --draft` gives estimated times at once; `$RBX voice film1` the real voices.
4. `film.js`: a new shot every 1.5-4 s. Times come from the voice: `A('b1', -.2)`, `E('b1')`, `W('b1', 3)`.
5. `$RBX shots film1`, look at `stills.jpg`, fix what a viewer would notice (`references/checklist.md`, `references/camera.md`), look at every changed shot again; `$RBX still film1 b2+.4 31.5` for single moments.
6. `sound.py` (`references/sound.md`), then in the background `$RBX sound film1 && $RBX render film1 && $RBX finish film1`: about 15-20 minutes per minute of detailed film on four cores; after a stop it continues.
7. `finish` checks loudness, black and frozen pictures and audible words. Look at `sheet.jpg`. Then send the MP4 with title, description and credits.

## 4. The pattern of a shot
```js
import {add, A, E, W, film, close, around, hero, behind, push, tears, blast, footAt, shakeAt, fx, ss} from '/kit/pro/direct.js';
import {person, leo as makeLeo} from '/kit/pro/people.js'; import {act, play, travel} from '/kit/pro/acts.js'; import {scene} from '/kit/pro/scenes.js';
const leo = await makeLeo(), mum = await person({kind: 'woman', wear: 'knit', main: 0x8a978f, hair: ['bun', '#3a2216']}), lane = await scene('lane');
add(A('b1', -.2), (t, u, d, q) => {              // from this second. t film time, u seconds in the shot, d its length, q 0..1
  lane.on(t, 'evening');                         // place and light, always first
  mum.at(-.45, -.6, .8); act(mum, 'explain', t).says('M', 'worried');     // place, action, then the mouth
  leo.at(.4, -.5, -.7); play(leo, u, [[0, 'listen'], [1.5, 'shock']]);
  around(leo, q, {a: [.6, .3], r: [3.6, 3.1]}) });
export default film();
```
Every frame starts empty: a shot sets everything it needs, and movement comes only from `t` and `u`.
- **Actions** (92): idle talk explain listen argue whisper nod no shrug wave point clap cheer think facepalm salute bow phone text · laugh giggle cry sob sad sigh angry stomp scared shock shiver love hug sleepy dizzy · sit kneel oneknee sleep pickup carry push pull knock opendoor type drive eat drink write sweep · jump hop dodge fly hover herolanding climb crawl swim · guard punch uppercut kickhit block hit knockout getup sword cast powerup · kickball header bicycle slide dive throw catch armswide · dance floss twist robot headbang moonwalk. Walking with `travel`: walk stroll proud sad sneak march limp jog run sprint scared. Details, moments of contact, own actions: `references/animation.md`.
- **People**: `leo()` is the lead of the channel. `person({kind, wear, main, hair, skin, beard, glasses ...})`, wear hoodie suit shirt uniform knit kit. The 57 of the cast: `who('nora')`, `references/kit.md`.
- **Places**: lane alley dressing hall stadium stairs kidroom porch flat kitchen bedroom lounge corridor ward news wood avenue schoolyard street oldschool, each with its moods (`references/detail.md`, picture `kit/pro/scenes.jpg`); 27 simpler ones with `go('flat')` (places pack for some).
- **Things and creatures**: `prop('k_furniture/...')`, `K.monster('yeti')` are inside; 2,300 more things, places and animals in the four add-on packs.
- **Voices**: am_puck am_michael am_onyx af_heart af_bella bm_george, children +3 to +5, Hindi hm_omega hf_alpha. Better acted English voices `@N @M @D @V` after `scripts/setup-voices.sh`.

## 5. What makes it good
- **Story**: one picture tells the rule; someone we love pays for it; the hero *does* something; the turn follows from a clue in the first 20 seconds; the last line makes people comment. Never a told story, never somebody else's script. `references/story.md`, `references/craft.md`, for longer ones `references/lessons-from-channels.md`.
- **Cause**: nobody falls, turns or cries without a visible reason. The action of a second is what the words of that second say.
- **Alive**: everybody in the picture has an action and a face, no two in step. Sign, action, rest.
- **Detail**: nothing flat, nothing empty, hair on every head, things in real size, three layers behind the person (`references/detail.md`).
- **Camera**: new size and side with each cut, slow push on a decision, shake only on a hit.
- **Letters** with a thin line, never on a black box.
- **Effects** light the scene and have a sign, a hit and a rest: `references/vfx.md`. One big one a minute.
- **Sound** for a film, not a cartoon; near silence before the greatest moment.
- Judge the stills like a stranger, at the start, middle and end of each shot.
Fit for children unless they ask otherwise: fear without blood, the bully is stopped, not humiliated. Real people only as cartoon figures without club badges, sponsors or copied voices, and nothing shameful invented about them.

## 6. When you send it
Title, description, chapters for long films, and the credit line of `kit/CREDITS.md` (some models require it). You cannot hear: say that the sound was checked by program and ask the user to listen once. Files over about 400 MB are refused in some apps: send a 1080p file below that and a 720p one for the phone.

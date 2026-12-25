---
name: roblox-style-animation
description: Make a finished, narrated Roblox-style 3D animated story video (blocky characters, real 3D sets, camera moves, voice, music, word-by-word captions, MP4) completely in code - free, no Blender, no paid AI video tool, no credits. Use this whenever the user wants a Roblox-style or blocky 3D animation, story, horror, survival, Christmas, funny or emotional short, a Noob / Bacon style story, a Reel / Short / TikTok with block characters, wants their own .glb characters or maps turned into an animated video, or says things like "Roblox style video bana do", "3D story animation", "make another one like the last video" - also when they give only a topic or a few lines of story, in any language.
---

# Roblox-style 3D animation

You write three small files (words, film, sound). The scripts do the rest: local AI voice, word timing, three.js pictures rendered frame by frame, synthesised music and effects, captions, final MP4. Everything runs on this machine; nothing is billed.

## Workflow

`RBX=<this skill>/scripts/rbx`. Work in the user's project or scratch folder, never inside the skill.

1. **Set up once:** `bash <this skill>/scripts/setup.sh` until it prints `READY` (first time downloads about 0.9 GB into `~/.roblox-style`; needs Node, Python 3, ffmpeg and a Chromium for Playwright).
2. **Start:** `$RBX new mystory` copies a small working film. Read its `film.js` once: it is the quickest way to learn the engine.
3. **Characters first.** If the user sent models (.glb, or zips that hold them) or says "like in the last video", use exactly those: see *The user's own models* in `references/engine.md`. People recognise their Noob or Bacon at once, and a home-made lookalike is the fastest way to disappoint them. Without models, build people with `Person`.
4. **Story:** read `references/story.md`, write `script.txt`. The user's story, names and language win over any formula. Default: 9:16, English, 55-65 s, unless they say otherwise.
5. **Voice:** `$RBX voice mystory`. It prints when each line starts and what was heard; reword lines it heard wrong.
6. **Film:** write `film.js`, one entry per shot, tied to the voice with `at('id')` and `word('id', n)` so a changed script never breaks the timing. `references/engine.md` has every person, prop, light, effect and camera call.
7. **Look, fix, look:** `$RBX shots mystory` makes `stills.jpg` (start, middle, end of every shot). Open it at a readable size and go through `references/checklist.md`. Expect two or three rounds; this is where the quality comes from, and a round costs half a minute while a full render costs many. For single moments: `$RBX still mystory b2+.4 31.5`.
8. **Sound:** write `sound.py`, run `$RBX sound mystory`; turn down whatever it says is close to the voice.
9. **Render:** `$RBX render mystory` in the background (roughly 4-8 frames a second on 4 cores, so 5-8 minutes for a minute of film). It resumes if stopped; `--from 12 --to 15` redoes a part, `--fresh` everything.
10. **Finish:** `$RBX finish mystory` joins it, checks loudness, stillness and captions, and makes `sheet.jpg`. Look at the sheet before you send `mystory.mp4`.

## script.txt

```
voice N = am_puck 0.95 +1.2     (letter = Kokoro voice, speed, pitch in semitones)
voice B = am_puck 1.0 +4.5
a1 | N | I gave my last carrot to a stranger.
a2 | N | And it saved my life. | .6      (last field: pause after the line, seconds)
```
English narrators: am_puck, am_michael, af_heart, af_bella; deep: am_onyx, bm_george. Kids: a voice plus 3 to 5 semitones. Hindi: hm_omega, hm_psi, hf_alpha, hf_beta, words in Devanagari; captions work, word times are estimated.

## What makes it look good

- Something happens in every shot: a gesture, a changed face, a moving light, a slow push of the camera. New shot every 1.2-2.5 s.
- Set `.face()` for each person in each shot, and point eyes with `.look()` / `.lookAt()`.
- Rich sets: ground, middle and far layer, plus small things (grass, flowers, fence, lamps). An empty lawn reads as cheap.
- One warm light near the person against a cool night, or a low sun. Never flat white light.

## Limits

Original stories only: no Roblox logo, no copied game maps or videos, nothing that claims to be official. Keep horror free of blood, since children watch this style. Use models the user supplies, and tell them once that the licence of a downloaded model is theirs to check if they earn money with the video. Tell the user plainly what you checked and anything that is still off.

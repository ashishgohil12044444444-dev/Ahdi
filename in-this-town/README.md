# In This Town

A 2:04 vertical comedy short, made with `roblox-style-animation`. `film.js` holds the shots, `places.js` the sets, `people.js` the cast and phones, `ui.js` the phone frame, `sound.py` the effects and music mix, `vo.py` cuts the recorded voice, `chan.py` makes the small pictures that play on the phones.

Not in the repository: the recorded voice and the music (`vo/`), and the models and textures (`m/`, `packs`).

Credits: "Moon" by Jack Lee (CC BY 4.0), https://sketchfab.com/3d-models/moon-1eae9a52778349ec94598f1c60ff8ecf. Low Poly Playground Pack by 9t5 (CC BY). The Earth, moon crater and camera models came without a licence file; check their Sketchfab pages.

## Character voices (version 2)
Grandma and Timmy are designed voices from Qwen3-TTS VoiceDesign (Apache 2.0, runs on the CPU), not pitch-shifted narration.
- `voice_grandma.py 0 2` speaks all five lines in one go so she keeps one voice (take C1), `voice_cut.py` cuts it into lines.
- `voice_timmy.py d3 n=10 s=40` makes takes of Timmy's line (take 47).
- Put the clips in `vo/new/<line id>.wav`, keep the first track as `data/*_v1.*`, then `vo2.py` swaps the lines in without moving the film's clock. Render those ranges again for lips and captions.

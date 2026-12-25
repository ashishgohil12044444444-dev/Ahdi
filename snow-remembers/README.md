# The Snow Remembers

A one-minute vertical (1080x1920, 30 fps) Christmas story in a blocky, Roblox-like style, made in code.
`script.txt` is the narration; `src/` holds the code:

- `set.js`: the snowy village, yard, lights, falling snow and the footprints that appear by themselves
- `cast.js`: characters, faces, clothes, the see-through "light" people and the puppy
- `film.html`: every shot, timed to the narration, plus captions
- `voice.py`, `sound.py`: narration (Kokoro, local) and all music and effects (synthesised; melody: "Silent Night", public domain)
- `cfr.mjs`, `cf.mjs`: frame-by-frame render in headless Chromium; `chk.py`: caption timing check

The 3D models are not in this repository. Put them back before rendering.

## Credits

- "Chibi Stray Puppy" by DreamNoms, CC BY 4.0, recoloured: https://sketchfab.com/3d-models/chibi-stray-puppy-5be9012283c340de8d48a59bcfa0a39b
- "Low Poly Winter Village" by I'm blendin' it, CC BY 4.0, recoloured and rearranged: https://sketchfab.com/3d-models/low-poly-winter-village-5abe872cf7e34afb8d1c2b47cc7b4fe6
- Holiday Kit by Kenney, CC0: https://kenney.nl/assets/holiday-kit

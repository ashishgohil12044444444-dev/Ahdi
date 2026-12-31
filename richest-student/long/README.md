# The Richest Student: the long film (16:9, about 7.5 minutes)

Ten scenes, each one its own project for the `roblox-style-animation` engine.

- `plan.py`: every line, who says it, and the silence before it. `lay.py`: puts the recorded lines on the clock.
- `voices_refs.py`, `voices_clone.py`: one designed reference voice per character, then every line cloned from it (Qwen3-TTS, local).
- `common/`: the cast, the outdoor places, the rooms, shared camera and light helpers, and `score.py` (piano, strings, low drums, recordings).
- `sceneN/film.js`, `sceneN/sound.py`: shots and sound of scene N.
- `check.mjs`: walks through a scene and lists body parts of two people that push into each other, and cameras inside heads.
- `st.sh`: contact sheet of chosen frames. `rend.sh`: sound and frames. `join.sh`: all scenes to one mp4.

Models, recordings, voices and videos are not in the repository. Credits: see `../README.md`.

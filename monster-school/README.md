# Monster School

A 1:44 comedy short (9:16, 1080x1920, 30 fps). A human kid is sent to a school for monsters by mistake,
because their mom wrote "He's a little monster" on the school form. Rule number one: no humans.

| File | What it does |
| --- | --- |
| `plan.py` | the lines: id, speaker, text, silence before each line |
| `voices_1.py`, `voices_principal.py`, `voices_2.py` | character voices with Qwen3-TTS VoiceDesign (local, free) |
| `voice_shift.py` | deeper throat for the principal: `voice_shift.py in.wav out.wav .72 .84` |
| `vo.py` | cuts the long takes into lines (`vo.py P=PA M=M0d X=X0d`) |
| `lay.py` | puts the lines on the clock and writes `data/voice.wav`, `lines.json`, `words.json` |
| `mon.js` | splits the pack into 50 monsters that can hop, look, point, talk |
| `places.js`, `people.js`, `base.js` | school, class room, bedroom, hero and mom |
| `film.js` | all shots, timed by the spoken lines |
| `sound.py` | music and sound effects, all made in code |

Models, voices, music and the finished video are not in this repository.

## Credits

- "Ultimate Monsters Pack" by quaternius, CC BY 4.0:
  https://sketchfab.com/3d-models/ultimate-monsters-pack-fd72e114d119488da71fe3a16f216c4f
- Graveyard and furniture models by Kenney (CC0)

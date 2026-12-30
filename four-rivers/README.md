# The Four Rivers

A 2:30 landscape film (1920x1080, 30 fps) from the owner's own story, made with `roblox-style-animation`. Every beat of the story is kept. Added: why the town is dry, how the four stones are woken, the choice between gold and crystal, and the clue that is there from the first minute (the fountain has five spouts, the town only four rivers).

| file | what |
|---|---|
| `script.txt` | the lines, voices and pauses |
| `film.js` | 77 shots, all timed on the spoken words |
| `base.js` | ground pictures, rocks, the light and water of the rivers, skies |
| `square.js` | the town square with the fountain, cottages, the fields |
| `beds.js` | dry rivers in the desert, the jungle and the ice, the sleeping stones |
| `cliff.js` | the edge of the world, the golden door, the treasure hall |
| `land.js` | the whole country from above |
| `props.js`, `props2.js` | maps, crystal, golden box, flower, cart, coins, confetti, dust |
| `people.js` | Leo, Jake, Lily and the people of the town |
| `sound.py` | music and effects |
| `thumb.js` | pictures for the thumbnail |
| `look.py`, `pick.py`, `step.py`, `strips.py`, `edges.py` | sheets of pictures for checking before the long render |
| `title.txt` | title, description, tags |

Build: `rbx voice four-rivers`, `rbx sound four-rivers`, `rbx render four-rivers`, `rbx finish four-rivers` (the voices are not in the repository).

## Learned here
- A hand reaches a point of the world with `reach(p, s, p.b.chest.worldToLocal(point))`. In the space of the whole body it ends beside the face.
- Two hands that hold each other: give both the same point, the second a few centimetres further, and keep the point nearer than the length of the arm.
- Three shots in a row from behind feel empty. Turn the camera round, so that faces come towards it.
- A place that is dry must still be bright: brown and dark together looks like a mistake.
- A cave that trembles: one strong jolt at the start, then almost nothing. A strong shake for ten seconds looks like a broken video.
- Somebody who pulls a cart walks between its shafts, the bar in front. Arms that reach far behind the body open the shoulders.
- Look at the first and the last frame of every shot (`edges.py`): the camera ended inside a door for five frames, and no other sheet showed it.
- Every tenth frame of the film goes into `frames/` first (`step.py 10`). The full render keeps them, so this look at the whole film costs nothing.

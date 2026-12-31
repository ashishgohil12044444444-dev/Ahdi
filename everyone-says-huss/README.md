# In This Town, Everyone Only Says HUSS

A 1:40 vertical short (1080x1920) from the owner's idea and the owner's sound. Everybody is a block person, as the owner asked.

| file | what |
|---|---|
| `script.txt` | lines and pauses; every HUSS lies in a pause |
| `huss.py` -> `huss.json` | who says how many huss, when, and what it means. `film.js` (mouth, nod, words on the picture) and `sound.py` read the same file, so picture and sound cannot drift |
| `r6.js` | the new block people: one piece for each limb with cut edges, painted cloth, 3D things to wear, new faces. Also in `roblox-style-animation/kit/r6.js` |
| `cast.js` | fifteen people |
| `sets.js` | market street, burger shop, classroom, dog, cabbage, burger, notebook |
| `film.js` | 55 shots |
| `sound.py` | the sound cut into six huss, played at another pitch for each person; music and effects |

Not in the repository: the owner's recording (`a.wav`) and the voices.

## Learned here
- Straight limbs can play all actions made for bent ones: lay the limb from the shoulder to where the hand of the action is, every time the matrices are updated.
- A hat needs the hair above its rim cut away, or it disappears inside the hair.
- Fifteen people with large painted clothes fill the memory: empty the canvas after it went to the graphics card, keep only the last five faces of each person, three browsers instead of four.
- In 9:16 two people fit when they stand 1.3 m apart and turn half to the camera.

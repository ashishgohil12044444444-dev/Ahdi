# Camera

All from `/kit/pro/direct.js`. `p` = a person who has already been placed, `q` = 0..1 through the shot. Pairs `[from, to]` move slowly from one to the other.
| call | use it for |
|---|---|
| `close(p, q)` | the face: a decision, a lie, tears |
| `around(p, q, {a: [.5, .2], r: [3.4, 3.0]})` | the whole person; a = angle round them (0 front, 1.57 their left, 3.14 back), r = metres, h and look = height as part of the body |
| `hero(p, q)` | from below: strong, dangerous, first entrance |
| `small(p, q)` | from above, going away: alone, lost |
| `behind(p, q)` | we see what they see |
| `beside(p, q)` | runs along with `travel` |
| `push([x,y,z], [x,y,z], [target], q, 42, [target2])` | everything else: places, two people, things |
| `path(points, q)` | a curved flight; `shot(path(P, q), target, 46)` |

## Which when
- First shot of a place wide, then nearer. A shot lasts 1.3-4 s; a face with a feeling longer, a fight .6-1.2 s, the great moment itself 4-6 s.
- Never the same angle twice in a row: change the size **and** the side.
- Running: low, near the ground, beside. Fear: closer, very slowly. Calm talk: still (`fx.handheld = 0`).
- Slow push in = something is decided. Pull out = left alone. Tilt (`roll(.08)`) only in duels.
- A shake only on a hit, once: `shakeAt(u - moment)`.
- Duel, sport: ball or fist huge in front and the person far behind it; the horizon tilted; glowing eyes; one colour per fighter; once straight from above; faces of people who watch between the actions.
- Before the biggest hit half a second of stillness and silence.

## Faults that really happened, look for them on `stills.jpg`
| fault | cure |
|---|---|
| head cut at the top or side | larger r, or look higher; a head on every second frame at the edge is still a cut head |
| leaf, post, leg or hand before the lens | look at the frames **between** the stills too; `lane.pots(0)`, other side, or `other.g.visible = false` |
| camera inside a wall or a person | r smaller than the room; for `behind` start nearer |
| only sky, or only floor | target at 55-62 % of the body height |
| two people cover each other | move the camera sideways, not the people |
| the ball or the fist is not where the effect is | take the point from the body: `footAt(p)`, `handAt(p)` |

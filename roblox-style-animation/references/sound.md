# Sound

`from score import *` in `sound.py`: film music and effects, real recordings. No toy sounds, no plonk. Times: `A('b1', -.2)` start of a line, `E('b1')` end, `W('b1', 3)` its 4th word, `D` the end of the film. Last line `m.done()`; it turns everything down by itself while somebody speaks.

**Music** `bed('warm'|'hope'|'sad'|'cool'|'grand', from, to, loudness)` strings and piano · `beat(mood, from, to)` light rhythm · `tense(from, to)` · `epic(from, to)` · `drive(from, to, 1, 142, 'race'|'fight')` chase and race · `emo(start_in_song, from, to)` the recorded emotional piece (once in a film, at its heart) · `riser(from, to)` before a hit.
**People** laugh(t) clapping(a, b) stadium(a, b) roar(t) chant(a, b) school(a, b) cafe(a, b) steps(a, b)
**Places** city(a, b) roomt(a, b) (quiet room, never leave a place totally silent) ward(a, b) rainS(a, b) flames(a, b) fountain(a, b)
**Things** hit(t) swish(t) paperS(t) cloth door(t) car(t) ring(t) mopS(a, b) heartS(a, b) party(t) F(snd('schoolbell'), t, .4)
**Race** engine(a, b) race(a, b) passby(t) screech(t) bump(t) crash(t) grind(a, b) nitro(t)
**Sport** kick_ball(t, loudness, 1 for a big shot) net(t) ball_wall(t) goal_home(t) goal_away(t) (our goal, their goal) whistle(t) crowd_bed(a, b)
**Fear and drama** dread(a, b) low unease · swell(a, b) grows until a cut · knock_door(t) · slam_hit(t) the one great hit · spark(t) · boxbell(t) · crickets(a, b) and town(a, b) for evenings · feet(a, b) steps of one person · notes(a, b, SAD) single piano notes
`amb(name, a, b, loudness)` lays any recording under a scene, `S(name, t, loudness, from_second, length)` plays a piece of it.
Recordings for `snd('name')`: the files in `kit/snd`.
**Shape**: music changes with the story; 0.5-1 s of near silence before the turn; the hit exactly on the cut. `from rbsound import *` is the simpler older set (thud, pop, wind, thunder, growl ...), also available inside `score`.

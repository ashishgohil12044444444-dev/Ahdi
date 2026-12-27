# What makes a film feel made by a person

Taken from a 25-minute tutorial the owner sent (a creator who made a three-minute 3D zombie film in code), and from
our own mistakes. **Only the thinking is used, never its look: our films stay Roblox style.**

## 1. Every action needs a reason
"He runs and falls" looks wrong if nothing made him fall. Before writing a shot, answer: *what caused this?*
- Look for the cause in an earlier shot. There: two cars crash, a tyre rolls away, minutes later the hero trips over
  that tyre, and sits facing the friend he cannot save. One object ties the crash, the fall and the saddest moment.
- A fall in order: foot hits the thing, hands go out, heavy landing, eyes shut, then open.
- A person hit by something moves *after* the hit, never before.

## 2. The end is hidden in the first minute
- Choose the last twist first, then hide it in ordinary things at the start (a bottle of milk, a farm, a delivery van).
- Every small prop leads there quietly. Nobody has to notice; it only has to make sense afterwards.
- No surprise that comes from nowhere. An ending that comes too fast is not felt: give it time.
- When a look says it, cut the line. Silence is stronger than an explanation.

## 3. Alive, not a puppet
- Lean before a step, crouch before a jump, breathe, blink, shift the weight, also when nothing happens.
- Clothes hide the joints: collar over the neck, cuffs over the wrists, hem over the waist.
- Heavy things move slowly and stop late; crashes throw dust and parts and leave them lying there.

## 4. Nothing goes through anything
- A hand rests *on* the clock, the box, the table, not in it. Arms stay under the blanket. One hand on each side.
- Look for exactly this on the sheet of stills, in every shot with a touch, before the long render.

## 5. The camera is a person who stands there and feels it
| moment | camera |
|---|---|
| running | low, near the ground, running along |
| fear, a secret | closer, very slowly, like a held breath |
| a hit, a landing, a crash | shakes, once, and dies out: `fx.shake = kick(u)` |
| calm talk | still: `fx.handheld = 0` (the kit's default is 1, so set it) |
| the one big flight | a single move from start to end, no jump in the middle |

Never: standing like a shop camera, flying about without a reason, shaking all the time. If all shakes, nothing is strong.

## 6. The world
- Say what it should feel like ("quiet, people live here"), then vary size and colour: no house twice.
- Real shadows, haze in the distance, small signs of life near the camera.

## 7. Sound is half of it
- Every line needs a feeling, not only words: whispered, panicked, crying, relieved. Choose it per line in the script.
- Steps, hits, fire, doors: listen to each, swap the bad ones, write down here which were good.
- At the saddest moment take everything away and leave one heartbeat.

## 8. Order of work
Story with its hidden twist, first full version, watch it as a stranger and write down *everything* that bothers you
(theirs: 12 points, then 3 more, then done), fix all of it in one go, then the last render. One good film beats seven
quick ones.

## 9. Keeping people watching
- Open in the middle of the action, explain afterwards.
- A small running joke or figure that comes back again and again and pays off at the end.
- Every part ends with a new problem, so there is no good place to leave.
- Something from the start (the tyre) returns in the last scene.

## 10. After each film
Put new mistakes into this file with the reason, not only the fix. Copying how a video looks teaches nothing; knowing
*why* a shot works does.
- "Born Without Powers": smoke had black squares once sprites were re-used (test frames in a row, not single ones); a
  fence stood before the lens in a fight; a blanket edge showed the mattress when it "breathed".
- "Born Without Powers 2": a size of 0 means *full size* for `show()` and the energy balls, so grow from .03; people who
  are carried must be in every shot of the scene; lights on faces in dark rooms, or white-haired people look blue; look at
  the first and the last tenth of every shot, not only the middle.
- Feelings in the voice: make a short sample per mood (whisper, crying, thrilled) with the same description of the person,
  keep the one whose pitch is closest to the normal voice, and use it as an extra voice in `script.txt`.

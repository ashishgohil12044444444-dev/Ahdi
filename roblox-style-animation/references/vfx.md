# Effects: how and where

From the texts of about 30 videos on film and game effects (free YouTube-Commons collection, read and not watched; search
over 22.7 million titles, 109 texts on effects collected) and from eight test scenes with our hero
(`detailed-world/vfx-demo/film.js` in the repository). A name in brackets = who says it; everything without a name
(all frame counts, the table, "one a minute") is our own judgement, looked at in still pictures, not yet in motion. Roblox style stays.

## 1. The rules
- **An effect is physics.** Weight, speed, light. If nobody notices it, it was right. (John Bruno, effects supervisor of NOS4A2)
- **It must light the scene.** Fire without orange light on face and floor looks pasted on. Every effect gets its own
  `light()` in its own colour. Most important rule of all. (Brian Rogers: a real lamp of the sword's colour on the actor's face)
- **Layers**: core (almost white, small) + body (colour) + wide soft glow + small sparks + smoke or dust + light. One layer = cheap.
- **Three moments**: a sign before it (half a second), the hit (1-3 frames, brightest), the rest that stays (smoke, dust, cracks).
- **Nothing alike**: size, speed, place, turn and life of every piece between a least and a greatest value. (Autodesk Stingray)
- **Life of a piece**: opens fast, slows down, gets smaller at the end, never just vanishes. (Royal Skies, Penelope May)
- **Colour over life**: white-yellow → orange → dark red → smoke. Smoke is lit red from below where the fire is.
- **Same family of colour** as its owner (Leo's stolen power violet, Max fire, Luna gold). Blue lightning has no orange sparks.
- **Contact**: dust where a foot or stone meets the ground, a crack below, and things near it move.
- **Fast hides mistakes, slow shows them.** Under a second is enough for a hit. After slow motion back to speed with motion blur.
- **Too many is worse than none**: people stop believing in danger when everything glows. (Adam Does Movies, Tarantino)
  About one big effect a minute; the largest only at the climax.

## 2. Where
| moment | effect | camera and sound |
|---|---|---|
| punch, hit | star flash 2 frames, sparks away from the fist, thin ring, dust at the feet | tiny pause *on* the hit, `kick(u)`, thump + crack |
| landing, hero's entry | dust ring low, crack, small stones, ring | low camera, deep thud, stones trickling |
| power awakens | particles rising, circle on the floor, eyes and hands glow, stones float | slow push in, hum growing, then silence |
| fire in the hand | flame, embers, orange light on the face | close, crackling |
| lightning | thin jagged line, 1-2 branches, blue light, 3-5 frames, twice | flash first, thunder a little later |
| explosion | fire ball, dark smoke *behind* it, pieces, embers, red floor | flash, 2-3 frames later the sound, long shake that dies |
| sad scene | rain or snow, haze in the distance, less light | still camera, soft rain |
| love, wonder | fireflies, warm light, dust in the sun | slow, quiet chimes |
| speed | trail behind the feet, lines at the edges only | wide lens, wind |
| talk, a joke, a secret | **nothing** but dust in the light | the face is the effect |

## 3. Numbers that worked here (9:16, hero 1.5 m, camera 3-4.5 m away)
- Round lights: own soft dot (`exp(-5.5 r²)`), not `spr('light')`, which shows rings when small. Fireflies .09-.19 m, sparks .05-.12.
- Ring: a soft picture on a flat plane, strength .3-.75. A torus looks like plastic.
- Lightning: `bolt.zap(t, A, B, .17, .62)` for 6 m. A sideways value above .3 makes loops, and thick is toy-like.
- Stones: ball with pushed-in corners, .02-.09 m, many small and few big. Smooth 12-sided ones look like footballs.
- Explosion: `boomPuff('black')` first and .6 m behind, then two of `'fire'` (outer orange, inner lighter), op up to 3.
  Lights 60 beside it, 14 on the floor, 9 on the hero from behind.
- Rain: 900 thin boxes .007 wide, .3-.5 long, slightly tilted, none nearer than 2.5 m. The kit's `weather('rain')` is a hair line
  that cannot be seen at 1920; it is set again every frame, so use `fx.weather`.
- Fog lies thin near the camera and thick far away.
- Light on the hero's face at most 3-6, or white hair and skin burn out.

## 4. Look at it
Render the moment **without and with** the effect side by side. Is the face still readable? Does the light come from the effect?
Is there a cause (`craft.md` 1)? Do smoke and fire have hard edges at the floor? If you cannot say what the effect tells, take it out.

# Long films (5-12 minutes, 16:9)

What people stay for: they know a secret that somebody in the film does not, and wait for the moment it comes out.

## 1. Script first
Ten to thirteen scenes of 40-70 s, about 150 words a minute, 1,300-1,600 words for ten minutes.
| scene | does |
|---|---|
| 1 | the picture of the title in the first 10 s; the secret, told to the viewer only |
| 2 | the person who must not know, and why we love them |
| 3-4 | flashback: the promise; how it was broken |
| 5 | the double life hurts: the loved one says something they will regret |
| 6 | the villain, a date, a price |
| 7 | a quiet scene (a letter, a meal): the heart of the film |
| 8 | funny: nearly found out |
| 9-10 | the big fight, 90 s or more, new trouble every 8 s |
| 11 | the choice: win, or save the person |
| 12 | the secret comes out, the loved one speaks for the hero |
| 13 | everything from scene 2 comes back, changed. Last line about the viewer's own life |
Things come back: an object (bracelet), a sentence (dad's words), a joke. Write them down before the scenes.

## 2. One project per scene
`rbx new film/s1`, `film/s2` ...; same voices in every `script.txt`. Shared people and helpers go in one file that each scene imports, copied or linked into each folder. Voices for all scenes first: their times decide everything.
Film settings: `size: [1920, 1080], captionSize: 60`, a caption colour per voice.
A shot lasts 1.5-4 s: 15-25 shots a scene. `examples/home-talk` (two people, funny), `examples/the-letter` (quiet, flashbacks), `examples/race-fight` (action) are three finished scenes with film, sound and script; read the one that is like yours.

## 3. Check twice
1. `shots` for every scene, look at `stills.jpg`: eyes visible, hands whole, nothing sunk in a wall, no empty corner, faces as sad or happy as the words.
2. Fix, `still` the changed shots, then `sound`, then `render` in the background (about 6-7 minutes of machine time per minute of film on four cores).
3. `finish` for each scene: it reports black or frozen pictures, loudness and words that cannot be heard. Look at `sheet.jpg`. Repair with `render --from --to`.
Disk: 1,000 frames are about 250 MB. Render and finish scene by scene, then `rbx join film.mp4 s1 s2 ... --clean`.

## 4. Deliver
`rbx join` prints the start of each scene: these are the chapters for the description. Give the user the video, a title (the secret in one line, up to 60 letters), a description with chapters, one question for the comments and the credits from `kit/CREDITS.md`. Over about 380 MB many upload limits refuse the file: make the scenes again with a higher `-crf`.
Thumbnail: one still at 1920 x 1080 with `fx.captions = false`: a big face with a strong feeling, the object of the secret, at most three words.

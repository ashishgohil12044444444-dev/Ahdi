# What our own films taught us

Every line cost us time once. Read it before a long film.

## The viewer (owner of the channel) said
- **Heads without hair look like a fault**, also in the crowd and in the first rows. Everybody gets hair.
- **Real bodies**: neck, waist, long legs, also for the people far away. No cube people, unless asked for.
- **Full detailing** like a studio film: stitches, joints, things lying about, layers behind (`references/detail.md`).
- **No black box behind letters.** A thick outline looks like a box too: `captionLine: 10`.
- Nothing empty in the background. Phones and things have real size. Nothing see-through, nothing flickers.
- Own ideas only. Ask before starting a new video. Short answers in the user's language, with progress and an honest time.

## Pictures
- Looking at the middle of each shot is not enough. Look at start, middle and end, and before the last render once at **every second of the whole film** on overview sheets. That way we found: a leaf that filled the picture for half a second, a leg before the lens for three frames, four cut heads, a cup that sat on the head like a hat.
- After a repair look at the changed shots again: each repair can bring a new fault.
- **The words and the action of that second must be the same thing.** "Lying in the air" was spoken when he already lay on the ground. Put the action on the word with `W('g3', 6)`.
- A held thing: compute the hand first, then put the thing there. A cup is held by its foot or handles, above the head and not on it.
- An arm that is lifted sideways can tear a sleeve from the shoulder in the picture: lift it forward, or show the other side.
- Glowing rings and lightning start exactly at the foot or fist (`footAt`, `handAt`), not at a guessed point.
- The end card: letters over the last place, slightly darkened, not on plain black.
- Night: a soft cool lamp near each face, or the person is a black shape.

## Movement
- One goal = one camera idea. Five goals with the same camera are boring, however good each is.
- Slow motion only for the one moment everybody waits for. Before it silence, after it noise.
- Fights: hits never without a reaction of the other one in the same second.
- In the distance nobody may stand like a statue: `idle`, steps, turned heads.

## Horror (8 minutes, adults)
- Fear comes from one rule that is broken (thirteen steps instead of twelve), not from monsters. Show less, count aloud.
- Something wrong is in many pictures without anybody mentioning it.
- Dark but readable; one warm lamp; the thing never blinks, never breathes, and nobody says so.
- No music in the first minute. The place itself makes the sounds.

## True stories (sport)
- Check minute, score, date and number with two sources, write "as of" with a date for numbers that grow.
- Only cartoon likeness: hair, beard, number, colours. No real voice, no club badge, no sponsor. Say in the description that it is fan-made.
- Real people never do anything shameful they did not do. The fight is with the ball.
- For thumbnails no realistic faces of real people: shirt from behind with name and number, or the figures of the film.

## Sound
- The kick, the net and the crowd are three sounds, .3-.5 s apart.
- Half a second of near silence before the greatest hit made it twice as strong.
- Loudness -14 LUFS, peak under -1 dB, voice always clearly above. Film voices take 20-60 s of work per line: start them early.

## Machine and files
- Detailed places: four browsers fill 14 GB after an hour and one gets killed quietly. Render in turns of about 400 frames with a fresh browser (`--seconds`, or start again), check that no frame number is missing.
- Never run voices and render together, nor a second heavy program beside the render.
- One minute of finished film takes 15-20 minutes on four cores. Tell the user the real rest time, count again when they ask.
- Sending: some apps refuse more than 400 MB. 8:47 at 1080p: `-b:v 5800k` gave 385 MB. Make a 720p file for the phone as well.
- Keep the frames until the user is content: a repair of one shot then costs minutes.

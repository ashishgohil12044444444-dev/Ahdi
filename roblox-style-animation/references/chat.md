# In a chat (claude.ai, the phone app): what works and how

A chat with code execution has a small Linux machine. Commands are cut off after a few minutes and programs in the background may end with your turn, so work in short steps. Ask for nothing the skill already has.

## 1. Show a model: always possible, needs only Node
```bash
S=<this skill>; bash $S/scripts/rbx view 'leo nora yeti k_furniture/loungeDesignSofa' /mnt/user-data/outputs/models.html
```
One HTML file, 5-13 MB, everything inside. Hand it to the user as a file: the chat opens it, they turn it with a finger, choose action, face, clothes and place. `maker` = build your own person; the page prints the code for the film. `rbx models` lists all names; `nora=Nora` sets the word on the button. Where the app can publish a page (artifact tool), publish the file privately: it then opens in the chat with one tap (limit 16 MB, about ten models). JSON for more: `rbx view '{"items": [{"type": "person", "kind": "woman", "wear": "suit", "main": 1975350, "hair": ["bun", "#3a2216"], "label": "Boss"}], "act": "talk", "place": "hall"}' out.html`.
No code execution at all? Say so, and give story, script and shot list as text.

## 2. A film
1. `timeout 280 bash $S/scripts/setup.sh`, again until it says READY (it goes on where it stopped). Which line fails tells what is missing:
   - browser missing: `pip install playwright && playwright install chromium`, or use the one that is there (`CHROME=/path`). Without any browser no film can be drawn here; the models of step 1 still work.
   - voice download refused (github.com closed): `rbx voice project --draft` gives times without sound; make the film silent with captions, or let the user record the lines.
2. `rbx new film1`, write the three files, `rbx voice film1 --draft`, `rbx shots film1`, look, correct. Draft times are close to the real voice.
3. `rbx voice film1`, `rbx sound film1`.
4. **Live film, the quick way**: `rbx play film1 out.html`. One HTML file with sound that plays in the chat at once, no rendering. Good for showing the first version and collecting wishes. On old phones it stutters; the MP4 does not.
5. MP4: `rbx render film1 --seconds 200` again and again until all frames are there (about 1-2 frames a second and browser), then `rbx finish film1`. Say honestly how long it takes: 30 s of film = 900 pictures = 10-20 minutes. Set `RBX_FPS=24` for every command to save a fifth.
   Long films do not belong in a chat: do them in Claude Code or Cowork with the same skill.
6. Copy results to the folder the chat shows files from (often `/mnt/user-data/outputs`).

## 3. Limits to remember
Files over about 400 MB cannot be sent in some apps; over 30 MB is slow on a phone: `ffmpeg -i film.mp4 -vf scale=1280:-2 -crf 27 small.mp4`. Memory of a chat machine is often 4-8 GB: `RBX_JOBS=1`, and no stadium together with a city.

// The film crew. Every AI has ONE job, its own rules and sees only what it needs:
//   writer (best AI) -> world builder (light) -> animator (best) -> camera and sound (light, else by rule) ; then the checks of studio.js look at the pictures
import {brief, ask, loose_ as loose, planText, parse} from '/studio/director.js'; import {ROOMS} from '/studio/rooms6.js';
const arr = v => v == null || v === '' ? [] : Array.isArray(v) ? v : [v], str = v => v == null ? '' : String(v).trim(), low = v => str(v).toLowerCase(), key = v => low(v).replace(/[^a-z0-9_]+/g, '_').replace(/^_|_$/g, '');
const cut = (B, a, b) => { const i = B.indexOf(a), j = i < 0 ? -1 : B.indexOf(b, i + 5); return i < 0 ? '' : B.slice(i, j < 0 ? i + 4000 : j).trim() };
const HEAD = 'You are one member of a small film crew that makes 3D films with blocky Roblox-like people. Everybody has ONE job. Do only your job, completely and exactly. Answer with JSON only, no comments.\n';
// ---- 1. the writer
const writer = o => `${HEAD}YOUR JOB: WRITER. Turn the plan into a list of shots, like a master animator who tells everything with pictures.
HOW YOU WORK (do these steps in your head): a) say the story in one sentence: who wants what, what stands in the way, what changes at the end. b) for every point of the plan ask: what must the viewer SEE to understand it without sound? Split it into cause, action, reaction. c) write the shots. d) read them again as somebody who does not know the story: is anything unclear, is somebody missing, does a thing appear from nowhere? Mend it.
RULES
- Every point of the plan is filmed, in the order of the plan. Nothing of the user's idea is changed or left out. Strange things are taken literally: a shadow that is sold is a real second figure; somebody who rides on a cat is on the cat.
- One shot = ONE clear action with a beginning and an end: who, with which hand or part of the body, does what, to whom or to which thing, and what is different afterwards. "Leo is sad" is not an action; "Leo drops his head and lets the box fall" is.
- A big event needs three shots: before (we see what is coming), the event itself, the face of somebody who sees it.
- First shot: the most unusual picture of the story, within two seconds. Last shot: the surprise or the warm picture, and then nothing more.
- Whoever acts or is spoken of is in "who" of that shot. Whatever is used is in "things". The same person has the same id everywhere. LEO (id leo) is the main person and is in most shots.
- What was true stays true: who fell lies until he gets up; what was broken stays broken; who left is gone; day turns into evening and night, never back.
- Speech: short, natural, how people really talk, at most 9 words. People say what they WANT, never what we see. The narrator opens the story, jumps in time, tells what cannot be seen and closes the story; at most 14 words. Keep the user's strong sentences, but write them clean: right spelling, no empty words (मतलब कि, यार), no corrections (नहीं नहीं रुको).
- Nobody says the same thing twice; a sentence of the user is spoken in the shot where it happens.
- In "action" use plain words the crew knows: rides on, falls on top of, hugs, hands over, helps up, smashes, throws, climbs, hides, chases, grabs.
- No magic light, no portal, no fire, no fight unless the story has it.
- Length: about ${o.seconds} seconds: ${Math.max(5, Math.round(o.seconds / 2.9))} shots of 1.6 to 4 seconds. Better one strong shot than two weak ones.
- Language of "text" and "narrator": ${o.voice == 'en' ? 'simple English' : 'simple spoken Hindi in Devanagari letters, always; "en" and "narrator_en" hold the English'}.
Answer: {"title":"","title_en":"","music":"one of: sad happy epic magic scary funny warm action","scenes":[{"id":"A","where":"village street with small shops","time":"day|evening|night","weather":""}],"shots":[{"beat":1,"scene":"A","time":"day","who":["leo","shopkeeper"],"action":"one or two sentences in English, exact","faces":"leo: worried then shocked; shopkeeper: smug","things":["black box" (only things that somebody uses, no clothes, no floor)],"say":[{"who":"leo","text":"","en":"","feel":"happy|sad|angry|scared|whisper|excited"}],"narrator":"","narrator_en":"","sec":2.6}]}
${o.plan ? `THE PLAN (the user said yes to it):\n${planText(o.plan)}\n` : ''}THE USER'S OWN WORDS:\n${o.story}`;
// ---- 2. the world builder
const builder = (o, W) => { const B = brief({...o, plan: null, story: ''}), ids = [...new Set(W.shots.flatMap(s => arr(s.who).map(w => str(w?.id ?? w))))]; return `${HEAD}YOUR JOB: WORLD BUILDER. You make the people, the places and the things of the film. The shots are already written.
RULES
- Make EVERY person of this list, with exactly these ids: ${ids.join(', ')}. Each one has other colours and another shape, so that nobody is mixed up. Look at the plan for how they look.
- Give every scene (${W.scenes.map(s => `${s.id} = ${s.where}, ${s.time}`).join('; ')}) the place that fits best. Take a ready place when it fits; build an own land or room only when none fits.
${/shadow|परछा/i.test(JSON.stringify(W.shots)) ? '- The shadow of a person is {"id":"shadow","who":"shadow of leo"}.\n' : ''}- Make nobody who is not in the list. Never make a design for a person, clothes, floor, street, stairs, wall or light.
- Make a design for every important thing of the shots that is not in the ready list: ${[...new Set(W.shots.flatMap(s => arr(s.things).map(t => str(t?.id ?? t))))].join(', ') || 'none'}. Its id is the name in small letters with _ . Real size: an apple .1, a box .5, a chair .9, a car 4 metres. It must look like the thing at first sight: right shape, right colours, 5 to 14 parts that touch each other.
${cut(B, 'PEOPLE are described', 'OWN CREATURES')}
${cut(B, 'OWN CREATURES', 'WORLD. All')}
${cut(B, 'WORLD. All', 'FULL DETAIL')}
${cut(B, 'PLACES. The town', 'TWO PEOPLE AND')}
Answer: {"world":"w1","people":[],"designs":[],"lands":[],"rooms":[],"places":{"A":"name of the place"}}
THE PLAN:\n${o.plan ? planText(o.plan) : o.story}\nTHE SHOTS:\n${W.shots.map((s, i) => `${i + 1} [${s.scene}] ${s.action}`).join('\n')}` };
// ---- 3. the animator
const spotsOf = (p, V) => { const r = ROOMS[key(p)] ?? ROOMS[p], own = [...arr(V.lands), ...arr(V.rooms)].find(q => key(q.id) == key(p)), at = r?.at ?? own?.land?.at ?? own?.room?.at ?? own?.at; return `${p}: ${at ? Object.entries(at).map(([n, a]) => n + (a?.[3] ? '*' : '')).join(' ') : 'no spots, use [x,z]'}` };
const animator = (o, W, V) => { const B = brief({...o, plan: null, story: ''}); return `${HEAD}YOUR JOB: ANIMATOR. For every shot of the writer say exactly where everybody stands and what his body does, so that the picture shows the writer's sentence.
HOW YOU WORK: imagine the shot as a photo. Who is left, who is right, who looks at whom, how far apart, what do the hands do? Then a second photo at the end of the shot: what has changed?
RULES
- Give back every shot, the same number (${W.shots.length}) and order. Keep the speech, narrator and beat as they are.
- [x,z] in metres: x -3 left to 3 right, z -3 far to 1.5 near, 0,0 is the middle. Two people who talk stand 1.3 apart, who touch or fight 0.9. Nobody stands in a thing. The important ones stand near the middle, others behind them (smaller z), never in front.
- Who acts on somebody has "face_to" that one, and both are in "who". Who acts on a thing has "face_to" the thing, and it is in "things".
- Pick the action whose NAME shows the writer's sentence best. "then" is the second action. If he has to get there first, use "go" and "how". A person who only stands and talks also does something: points, shows, holds, turns away.
- Faces change with the feeling: "face" at the start, "face2" at the end.
- Who fell stays down ("hurtsit") in the next shots until he gets up or is helped. Who carries a thing has "hold" in every shot until he puts it down.
- "effects" stays empty unless the writer's sentence speaks of fire, light, power, magic, an explosion, smoke or a storm.
PEOPLE of the film: ${arr(V.people).map(p => `${p.id} (${str(p.who ?? p.animal)})`).join(', ')}, leo. THINGS: ${arr(V.designs).map(d => d.id).join(' ')} and ${cut(B, 'Ready hand things that need no design:', '\n').slice(39)}
PLACES and their spots (* = one sits there): ${[...new Set(Object.values(V.places ?? {}))].map(p => spotsOf(p, V)).join(' | ')}
${cut(B, 'TWO PEOPLE AND', 'THE STORY MUST')}
${cut(B, 'EFFECTS: "effects"', 'SHOT = {')}
${cut(B, 'actions: ', 'LANGUAGE:')}
Answer: {"shots":[{"beat":1,"place":"","time":"day","weather":"","who":[{"id":"leo","at":[-0.6,0],"face_to":"bob","do":"","then":"","face":"","face2":"","hold":"","take":"","go":"","how":""}],"things":[{"id":"","at":[0.6,0]}],"effects":[],"say":[],"narrator":"","narrator_en":"","crowd":1,"sec":2.6}]}
THE WRITER'S SHOTS:\n${JSON.stringify(W.shots.map((s, i) => ({n: i + 1, ...s, place: V.places?.[s.scene] ?? '', scene: undefined})))}` };
// ---- 4. camera and sound
const lens = (o, S) => { const B = brief({...o, plan: null, story: ''}); return `${HEAD}YOUR JOB: CAMERA AND SOUND. Say for every shot from where we see it and what we hear.
RULES
- The camera shows what the shot is ABOUT: a feeling = "face"; a small thing = "thing"; two who touch, talk or fight = "full" on both ("leo+bob"); a new place or many people = "wide".
- Never the same size twice in a row. A new place starts wide or full. "still" in three of four shots; "in" for a strong feeling, "follow" for somebody who walks, "shake" for a hit or a crash.
- angle: front almost always (we want to see faces); low for somebody strong or frightening; high for somebody small and lonely; back only when somebody walks away.
- "on" names who or what must be seen; it must be in the shot.
- 1 to 3 sounds that really happen in the picture, never sounds against the feeling. Sounds: ${cut(B, '"sound":["', '"]').slice(10)}
Answer: {"shots":[{"n":1,"camera":{"size":"wide|full|medium|close|face|thing|hands","on":"leo","angle":"front|side|back|low|high","move":"still"},"sound":[""]}]}
THE SHOTS:\n${S.map((s, i) => `${i + 1} [${s.place}] ${arr(s.who).map(w => `${w.id} ${w.do ?? ''}${w.then ? ' then ' + w.then : ''}${w.go ? ' walks' : ''}${w.face_to ? ' to ' + w.face_to : ''}`).join('; ')} things: ${arr(s.things).map(t => t?.id ?? t).join(' ')} ${arr(s.say).map(q => `${q.who} says "${q.en || q.text}"`).join(' ')}`).join('\n')}` };
// without an AI: sizes by what happens
const byRule = S => { let last = '', pl = ''; return S.map(s => { const W = arr(s.who), two = W.length > 1, A = W.map(w => low(w.do) + ' ' + low(w.then)).join(' '), first = s.place != pl; pl = s.place; let z = first ? 'wide' : /fight|punch|hug|helpup|grab|handover|kick/.test(A) ? 'full' : arr(s.say).length ? 'close' : /cry|sad|shock|sob/.test(A) ? 'face' : two ? 'full' : 'medium'; if (z == last) z = {wide: 'full', full: 'medium', medium: 'full', close: 'medium', face: 'close'}[z]; last = z; const who = arr(s.say)[0]?.who ?? W[0]?.id ?? 'leo'; return {size: z, on: two && /wide|full/.test(z) ? W.slice(0, 2).map(w => w.id).join('+') : who, angle: 'front', move: 'still'} }) };
export const STEPS = [['writer', 'लेखक सीन लिख रहा है', 'The writer writes the shots'], ['world', 'जगह बनाने वाला किरदार, जगह और चीज़ें बना रहा है', 'The builder makes people, places and things'], ['anim', 'एनिमेशन वाला हर हरकत तय कर रहा है', 'The animator plans every move'], ['camera', 'कैमरा और साउंड वाला काम कर रहा है', 'Camera and sound']];
// the whole crew. step(i, 'on' | 'ok') tells the page who is working
export const crew = async (K, o, {step = () => {}, stop = () => 0} = {}) => { let weak = 0; const job = async (text, need, q) => { let err; for (let i = 0; i < 2; i++) { const r = await ask(K, text, {temp: q.temp ?? .7, quick: q.quick, wait: q.wait ?? 110000, stop, pause: 5000}); if (stop()) throw Error('stop'); weak ||= !q.quick && r.weak; let j = null; try { j = q.read ? q.read(r.text) : loose(r.text) } catch { } if (j && need(j)) return j; err = Error('bad') } throw err };
  step(0, 'on'); const readShots = t => { const j = loose(t); return j?.shots?.length ? j : parse(t) }; const W = await job(writer(o), j => arr(j.shots).filter(s => s?.action).length > 3, {temp: .8, read: readShots}); W.shots = W.shots.filter(s => s?.action); { const want = Math.max(5, Math.round(o.seconds / 2.9)); if (W.shots.length < want * .62) try { const X = await job(writer(o) + `\n\nYOUR FIRST TRY had only ${W.shots.length} shots, that is a summary and no film. Write it again with ${want} shots: split every point into cause, action and reaction (who sees it, what does his face do). First try: ${JSON.stringify(W.shots.map(s => s.action))}`, j => arr(j.shots).filter(s => s?.action).length > W.shots.length, {temp: .8, read: readShots, quick: weak}); X.shots = X.shots.filter(s => s?.action); Object.assign(W, X) } catch (e) { if (/stop|key/.test(e.message)) throw e } } W.scenes = arr(W.scenes).filter(s => s?.id); if (!W.scenes.length) W.scenes = [{id: 'A', where: 'town street', time: 'day'}]; for (const s of W.shots) if (!W.scenes.some(q => q.id == s.scene)) s.scene = W.scenes[0].id; step(0, 'ok');
  step(1, 'on'); const V = await job(builder(o, W), j => arr(j.people).length || j.places, {quick: 1, temp: .6}); V.places ??= {}; { const need = new Set(W.shots.flatMap(s => arr(s.who).map(w => key(w?.id ?? w)))); V.people = arr(V.people).filter(p => p && (need.has(key(p.id)) || need.has(key(p.name)))) } for (const s of W.scenes) V.places[s.id] ??= Object.values(V.places)[0] ?? 'townstreet'; step(1, 'ok');
  step(2, 'on'); const A = await job(animator(o, W, V), j => arr(j.shots).filter(s => arr(s?.who).length || arr(s?.things).length).length >= W.shots.length * .6, {temp: .5, read: readShots}); step(2, 'ok');
  // what the writer wrote is never lost on the way
  const S = arr(A.shots), full = S.length == W.shots.length; S.forEach((s, i) => { const w = full ? W.shots[i] : W.shots.find(q => String(q.beat) == String(s.beat)); if (!w) return; if (full) { s.beat = w.beat; if (!arr(s.say).length) s.say = arr(w.say); s.narrator ||= w.narrator; s.narrator_en ||= w.narrator_en; const have = new Set(arr(s.who).map(q => key(q?.id ?? q))); for (const p of arr(w.who)) { const id = key(p?.id ?? p); if (id && !have.has(id)) s.who = [...arr(s.who), {id, face_to: arr(s.who)[0]?.id ?? 'camera'}] } } s.place = V.places[w.scene] ?? (s.place || V.places[W.scenes[0].id]); s.time ||= w.time; s.sec ??= w.sec; s.action = str(w.action) });
  step(3, 'on'); const R = byRule(S); let C = []; try { C = arr((await job(lens(o, S), j => arr(j.shots).length >= S.length * .6, {quick: 1, temp: .4, wait: 45000})).shots) } catch (e) { if (e.message == 'stop' || e.message == 'key') throw e } S.forEach((s, i) => { const c = C.find(q => +q?.n == i + 1); s.camera = c?.camera?.size ? c.camera : R[i]; s.sound = arr(c?.sound) }); step(3, 'ok');
  return {J: {title: W.title || o.plan?.title, title_en: W.title_en, world: V.world || 'w1', music: W.music, people: arr(V.people), designs: arr(V.designs), lands: arr(V.lands), rooms: arr(V.rooms), shots: S}, weak} };

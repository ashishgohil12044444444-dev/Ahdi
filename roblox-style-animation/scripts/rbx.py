"""rbx new <project>            copy the starter project (a finished 14 s demo) to a new folder
rbx voice <project>          script.txt -> voice, line and word times (only changed lines are spoken again); --draft: silent, times only estimated
rbx still <project> 3.2 8 a1 b2+.5   pictures at these seconds / script lines -> stills.jpg (look at it!)
rbx shots <project>          one picture from the start, middle and end of every shot -> stills.jpg
rbx sound <project>          sound.py -> mix.wav
rbx render <project>         every frame, resumes where it stopped (--fresh to start over, --from s --to s to redo a part)
rbx finish <project>         frames + mix -> <project>.mp4, then all checks and sheet.jpg
rbx join film.mp4 s1 s2 ..   finished scenes of a long film -> one video (--clean deletes the frames of the scenes afterwards)
rbx render <project> --seconds 50     only 50 s of work, then stop; run it again until all frames are there (for chats with short commands)
rbx view 'leo nora yeti' out.html     people, creatures, things to turn round in the chat; rbx models lists the names (both need only Node)
rbx play <project> out.html           the film live in one HTML file, before or instead of the MP4
rbx packs .                  which add-on packs are installed"""
import sys, os, re, json, subprocess, shutil, time, hashlib
from pathlib import Path
import numpy as np
SKILL = Path(__file__).resolve().parent.parent; H = Path(os.environ.get('RBX_HOME', Path.home() / '.roblox-style')); FPS, SR = int(os.environ.get("RBX_FPS", 30)), 24000
norm = lambda w: re.sub(r'[\W_]+', '', w.lower()); LANG = dict(a='en-us', b='en-gb', h='hi', e='es', f='fr-fr', i='it', p='pt-br')
sh = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True)

# ---------------------------------------------------------------- voice
def script(P):
    V, L = {}, []
    for n, r in enumerate((P / 'script.txt').read_text(encoding='utf8').splitlines(), 1):
        r = r.strip()
        if m := re.match(r'voice\s+(\w+)\s*=\s*(@?\w+)\s*([\d.]*)\s*([+-][\d.]+)?', r): V[m[1]] = (m[2], float(m[3] or 1), float(m[4] or 0)); continue
        if not r or r[0] == '#': continue
        a = [x.strip() for x in r.split('|')]
        if len(a) < 3: sys.exit(f'script.txt line {n}: write  id | voice | words | pause (pause is optional)')
        if a[1] not in V: sys.exit(f'script.txt line {n}: no "voice {a[1]} = ..." line at the top')
        if any(l['id'] == a[0] for l in L): sys.exit(f'script.txt line {n}: the id {a[0]} is used twice')
        L.append(dict(id=a[0], v=a[1], text=a[2], pause=float(a[3]) if len(a) > 3 and a[3] else None))
    return V, L

def spread(words, t0, t1):
    w = [len(norm(x)) + 1.5 + (3 if re.search(r'[,.?!।]$', x) and i < len(words) - 1 else 0) for i, x in enumerate(words)]; k = (t1 - t0) / sum(w); o = []; c = t0
    for x, q in zip(words, w): o.append((c, c + (len(norm(x)) + 1.2) * k)); c += q * k
    return o

def align(words, heard, t0, t1):
    from difflib import SequenceMatcher
    a, b, T = [norm(w) for w in words], [norm(h[0]) for h in heard], [None] * len(words)
    for m in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(m.size): T[m.a + k] = heard[m.b + k][1:]
    i = 0
    while i < len(T):
        if T[i]: i += 1; continue
        j = i
        while j < len(T) and not T[j]: j += 1
        lo = T[i - 1][1] if i else t0; hi = T[j][0] if j < len(T) else t1; T[i:j] = spread(words[i:j], lo, max(hi, lo + .06 * (j - i))); i = j
    return T

# film voices (@N, @M ...): cloned from kit/voices by Qwen3-TTS in its own environment, see scripts/setup-voices.sh
def voice_dir():
    if (SKILL / 'kit/voices').exists(): return SKILL / 'kit/voices'
    d = H / 'kit-voices'
    if not d.exists(): import zipfile; zipfile.ZipFile(SKILL / 'kit/voices.zip').extractall(d)
    return d
def film_voices(jobs):
    py = H / 'voices/bin/python'; D = H / 'tmp-voices'; D.mkdir(exist_ok=True); R_ = voice_dir()
    if not py.exists(): sys.exit('film voices (@...) need  bash scripts/setup-voices.sh  once (about 9 GB). Without them use am_puck, af_heart ... in script.txt')
    J = [dict(ref=str(R_ / f'{v[1:]}.mp3'), txt=(R_ / f'{v[1:]}.txt').read_text(), text=t, out=str(D / (Path(f).stem + '.wav'))) for f, v, s, p, t in jobs]; (D / 'jobs.json').write_text(json.dumps(J)); r = subprocess.run([str(py), str(SKILL / 'scripts/voices.py'), str(D / 'jobs.json')])
    if r.returncode: sys.exit('the film voices stopped (out of memory? close other programs); run the same command again, finished lines are kept')
    return {j[0]: k['out'] for j, k in zip(jobs, J)}

def speak(jobs):
    k = W = None
    for f, voice, speed, pitch, text in jobs:
        if voice[0] != '@' and k is None: from kokoro_onnx import Kokoro; k = Kokoro(str(H / 'kokoro/kokoro-v1.0.onnx'), str(H / 'kokoro/voices-v1.0.bin'))
        if voice[0] == '@':
            pitch = 0; from scipy.io import wavfile; from scipy.signal import resample_poly; sr, x = wavfile.read(H / 'tmp-voices' / (Path(f).stem + '.wav')); x = resample_poly(x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1), SR, sr).astype(np.float32)
        else: x = np.asarray(k.create(text.replace('"', ''), voice=voice, speed=speed / 2 ** (pitch / 12), lang=LANG.get(voice[0], 'en-us'))[0], np.float32)
        if pitch: from scipy.signal import resample_poly; x = resample_poly(x, 200, round(200 * 2 ** (pitch / 12))).astype(np.float32)
        q = np.where(np.abs(x) > .008)[0]; x = x[max(0, q[0] - 240):q[-1] + 900]; x = x / np.abs(x).max() * .9; words = text.split(); miss = ''; T = spread(words, .02, len(x) / SR - .04)
        if voice[0] in 'ab@':
            try:
                if W is None:
                    from faster_whisper import WhisperModel; W = WhisperModel('small.en', compute_type='int8', cpu_threads=1)
                from scipy.signal import resample_poly
                s, _ = W.transcribe(np.concatenate([resample_poly(x, 2, 3), np.zeros(8000)]).astype(np.float32), word_timestamps=True, beam_size=1, language='en'); hd = [(w.word, w.start, w.end) for g in s for w in g.words]; T = align(words, hd, 0, len(x) / SR); hs = {norm(h[0]) for h in hd}; miss = ' '.join(w for w in words if norm(w) and norm(w) not in hs)
            except Exception as e: W = W or None; miss = f'(times estimated: {type(e).__name__})'
        np.savez(f, x=x, T=np.array(T, float), miss=miss)

def draft(P):
    from scipy.io import wavfile
    V, L = script(P); (P / 'data').mkdir(exist_ok=True); t = .25; W = []
    for i, l in enumerate(L):
        w = l['text'].split(); d = .25 + sum(.16 + .052 * len(norm(x)) + (.22 if re.search(r'[,.?!।]$', x) else 0) for x in w); l['start'], l['end'] = round(t, 3), round(t + d, 3); W += [dict(w=x, line=i, s=round(a, 3), e=round(b, 3)) for x, (a, b) in zip(w, spread(w, t + .02, t + d - .04))]; t += d + (l['pause'] if l['pause'] is not None else 2.0 if i + 1 == len(L) else .3)
        print(f"{l['id']:4} {l['start']:6.2f} - {l['end']:6.2f}  {l['v']}  {l['text']}")
    wavfile.write(P / 'data/voice.wav', SR, np.zeros(int(t * SR), np.int16)); (P / 'data/lines.json').write_text(json.dumps(dict(duration=round(t, 3), lines=L), ensure_ascii=False)); (P / 'data/words.json').write_text(json.dumps(W, ensure_ascii=False)); print(f'draft without voice, {t:.1f} s: pictures and cuts can be judged now; run  rbx voice  before the final film')

def voice(P):
    from multiprocessing import Pool; from scipy.io import wavfile
    V, L = script(P); C = P / 'data/voice'; C.mkdir(parents=True, exist_ok=True); F = [C / (hashlib.md5(f"{V[l['v']]}{l['text']}".encode()).hexdigest()[:12] + '.npz') for l in L]
    todo = {str(f): (str(f), *V[l['v']], l['text']) for f, l in zip(F, L) if not f.exists()}; todo = sorted(todo.values(), key=lambda j: -len(j[4])); n = min(4, max(1, (os.cpu_count() or 2) - 0), len(todo))
    if todo and (Q := [j for j in todo if j[1][0] == '@']): film_voices(Q)
    if todo:
        with Pool(n) as p: p.map(speak, [todo[i::n] for i in range(n)])
    t = .25; out = [np.zeros(int(t * SR), np.float32)]; words = []; miss = []
    for i, (l, f) in enumerate(zip(L, F)):
        z = np.load(f); x = z['x']; last = i + 1 == len(L); gap = l['pause'] if l['pause'] is not None else 2.0 if last else .5 if L[i + 1]['id'][0] != l['id'][0] else .3 if re.search(r'[.?!।]["”]?$', l['text']) else .08
        l['start'], l['end'] = round(t, 3), round(t + len(x) / SR, 3); words += [dict(w=w, line=i, s=round(t + a, 3), e=round(t + b, 3)) for w, (a, b) in zip(l['text'].split(), z['T'])]; miss += [f"{l['id']}: {z['miss']}"] if str(z['miss']) else []
        g = np.zeros(int(gap * SR), np.float32); out += [x, g]; t += (len(x) + len(g)) / SR
    y = np.concatenate(out); wavfile.write(P / 'data/voice.wav', SR, (y * 32767).astype(np.int16)); d = round(len(y) / SR, 3); (P / 'data/lines.json').write_text(json.dumps(dict(duration=d, lines=L), ensure_ascii=False, indent=0)); (P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False))
    for l in L: print(f"{l['id']:4} {l['start']:6.2f} - {l['end']:6.2f}  {l['v']}  {l['text']}")
    print(f'video length {d} s, {len(words)} words, {len(words) / d * 60:.0f} words a minute'); miss and print('listen to / reword (heard differently):', '; '.join(miss))

# ---------------------------------------------------------------- pictures
def capture(P, out, frames, raw=False):
    n = min(int(os.environ.get('RBX_JOBS', max(1, min(8, os.cpu_count() or 2)))), len(frames)); J = [subprocess.Popen(['node', str(SKILL / 'scripts/capture.mjs'), str(P), str(out), ','.join(map(str, frames[i::n]))] + (['raw'] if raw else []), stderr=subprocess.PIPE, text=True) for i in range(n)]; err = set()
    for j in J: err |= set((j.communicate()[1] or '').strip().splitlines())
    for e in sorted(err)[:12]: print(e)
    return all(j.returncode == 0 for j in J)

def sheet(files, labels, out, w, cols):
    from PIL import Image, ImageDraw
    a = Image.open(files[0]); h = round(w * a.height / a.width); W = Image.new('RGB', (cols * w, ((len(files) - 1) // cols + 1) * h)); d = ImageDraw.Draw(W)
    for n, (f, l) in enumerate(zip(files, labels)): x, y = w * (n % cols), h * (n // cols); W.paste(Image.open(f).resize((w, h)), (x, y)); d.rectangle((x, y, x + 6 * len(l) + 8, y + 13), fill='black'); d.text((x + 4, y + 1), l, fill='yellow')
    W.save(out, quality=88); print('look at', out)

def lines(P):
    f = P / 'data/lines.json'
    if not f.exists(): sys.exit('no voice yet: run  rbx voice')
    return json.loads(f.read_text(encoding='utf8'))
def total(P): return round(lines(P)['duration'] * FPS)
def when(P, s):
    if m := re.fullmatch(r'([\d.]+)', s): return float(s)
    m = re.fullmatch(r'(\w+?)([+-][\d.]+)?', s); l = next((l for l in lines(P)['lines'] if l['id'] == m[1]), None) if m else None
    if not l: sys.exit(f'no such time or line: {s}')
    return l['start'] + float(m[2] or .3)

def still(P, S):
    N = total(P); T = [min(N - 1, max(0, round(when(P, s) * FPS))) for s in S]; O = P / 'stills'; O.mkdir(exist_ok=True)
    for f in T: (O / f'{f:05d}.jpg').unlink(missing_ok=True)
    if not capture(P, O, sorted(set(T))): sys.exit(1)
    wide = json.loads('[1]') and __import__('PIL.Image', fromlist=['open']).open(O / f'{T[0]:05d}.jpg'); land = wide.width > wide.height; c = min(len(T), 4 if land else 6); sheet([O / f'{f:05d}.jpg' for f in T], [f'{f / FPS:.2f}s' for f in T], P / 'stills.jpg', 480 if land else 320, c)

def shots(P):
    src = (SKILL / 'scripts/capture.mjs').read_text(); js = "const i=await p.evaluate('info');console.log('INFO'+JSON.stringify(i.shots));"; q = SKILL / 'scripts/.info.mjs'
    try: q.write_text(src.replace("fs.mkdirSync(O", js + "fs.mkdirSync(O", 1)); r = subprocess.run(['node', str(q), str(P), str(P / 'stills'), ''], capture_output=True, text=True)
    finally: q.unlink(missing_ok=True)
    m = re.search(r'INFO(.*)', r.stdout)
    if not m: sys.exit(r.stderr[-900:])
    A = json.loads(m[1]); D = lines(P)['duration']; print('cuts at', ' '.join(f'{a:.2f}' for a in A)); T = []
    for a, b in zip(A, A[1:] + [D]):
        if b - a > 4: print(f'  the shot at {a:.2f} s lasts {b - a:.1f} s: consider a cut')
        T += [a + .04, (a + b) / 2, b - .06]
    still(P, [str(round(t, 3)) for t in T])

def render(P, a):
    N = total(P); O = P / 'frames'; g = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
    if '--fresh' in a and O.exists(): shutil.rmtree(O)
    O.mkdir(exist_ok=True); part = '--from' in a or '--to' in a; F = [f for f in range(int(g('--from', 0) * FPS), min(N, int(g('--to', N / FPS) * FPS + 1))) if part or not (O / f'{f:05d}.jpg').exists()]
    for f in O.glob('*.jpg'):
        if int(f.stem) >= N: f.unlink()
    if not F: return print('all', N, 'frames are there')
    sl = g('--seconds', 0)
    if sl: os.environ['RBX_SLICE'] = str(sl)
    t = time.time(); print(len(F), 'frames to do', flush=True); ok = capture(P, O, F) or sl or capture(P, O, [f for f in F if not (O / f'{f:05d}.jpg').exists()]); print(f'{len(list(O.glob("*.jpg")))} of {N} frames, {time.time() - t:.0f} s' + (' - run the same command again' if sl and len(list(O.glob('*.jpg'))) < N else '')); ok or sys.exit(1)

def sound(P): sys.exit(subprocess.run([sys.executable, 'sound.py'], cwd=P, env={**os.environ, 'PYTHONPATH': str(SKILL / 'engine')}).returncode)

def mono(f):
    from scipy.io import wavfile; from scipy.signal import resample_poly
    r, x = wavfile.read(f); return resample_poly(x.astype(np.float32).mean(1) / 32768, 16000, r).astype(np.float32)

TOLD = H / 'stories.txt'
def told(): return [x.strip()[2:] for x in (SKILL / 'references/used-stories.md').read_text().splitlines() if x.startswith('- ')] + ([x for x in TOLD.read_text().splitlines() if x] if TOLD.exists() else [])
def remember(P, L):
    o = [x for x in (TOLD.read_text().splitlines() if TOLD.exists() else []) if not x.startswith(P.name + ':')]; TOLD.write_text('\n'.join(o + [P.name + ': ' + ' '.join(l['text'] for l in L[:4])[:200]]) + '\n')
def finish(P):
    N = total(P); O = P / 'frames'; miss = [f for f in range(N) if not (O / f'{f:05d}.jpg').exists()]
    if miss: sys.exit(f'{len(miss)} frames are missing: run  rbx render')
    if not (P / 'mix.wav').exists(): sys.exit('no sound yet: run  rbx sound')
    out = P / f'{P.name}.mp4'; sh('ffmpeg', '-v', 'error', '-y', '-framerate', FPS, '-i', O / '%05d.jpg', '-i', P / 'mix.wav', '-frames:v', N, '-c:v', 'libx264', '-crf', 19 if N < 2700 else 25, '-preset', 'veryfast' if N < 2700 else 'faster', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', N / FPS, '-movflags', '+faststart', out)
    p = json.loads(sh('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,nb_frames,duration', '-of', 'json', out).stdout)['streams']; e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(out), '-af', 'ebur128=peak=true', '-vf', 'blackdetect=d=0.4:pix_th=0.06,freezedetect=n=-60dB:d=1', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print(f"{out.name}: {p[0]['width']}x{p[0]['height']}, {p[0]['nb_frames']} frames, {float(p[0]['duration']):.2f} s, {out.stat().st_size / 1e6:.0f} MB"); I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); K = float(re.findall(r'Peak:\s+(-?[\d.]+)', e)[-1]); print(f'loudness {I} LUFS (want -13 to -15), peak {K} dB (want below -1)', 'OK' if -15.2 < I < -12.8 and K < -.9 else '<-- FIX')
    for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', e): print(f'black picture {a}-{b} s (fine only if meant)')
    for a in re.findall(r'freeze_start: ([\d.]+)', e): print(f'nothing moves from {float(a):.2f} s <-- FIX unless meant')
    V, L = script(P); remember(P, L)
    if all(v[0][0] in 'ab@' for v in V.values()):
        try:
            from faster_whisper import WhisperModel; s, _ = WhisperModel('small.en', compute_type='int8', cpu_threads=min(4, os.cpu_count() or 2)).transcribe(mono(P / 'mix.wav'), word_timestamps=True, language='en'); hd = [(norm(w.word), w.start) for g in s for w in g.words]; W = json.loads((P / 'data/words.json').read_text()); o = []; bad = []
            for w in W: c = [abs(t - w['s']) for h, t in hd if h == norm(w['w'])]; (o.append(min(c)) if c and min(c) < 1 else bad.append(w['w']))
            print(f"captions: {len(o)} of {len(W)} words heard in the final mix, usual offset {sorted(o)[len(o) // 2]:.2f} s", 'OK' if len(o) > .88 * len(W) else '<-- voice too quiet?', ('missed: ' + ' '.join(bad)) if bad else '')
        except Exception as x: print('captions not checked:', type(x).__name__, x)
    st = max(6, N // 96); F = list(range(0, N, st)); land = p[0]['width'] > p[0]['height']; sheet([O / f'{f:05d}.jpg' for f in F], [f'{f / FPS:.1f}' for f in F], P / 'sheet.jpg', 260 if land else 160, 8 if land else 12); print('video:', out)

def join(out, S, clean):
    from scipy.io import wavfile; T_ = Path(str(out) + '.parts'); T_.mkdir(exist_ok=True); A = []; n = 0; t = 0
    for q in S:
        v = q / f'{q.name}.mp4'
        if not v.exists(): sys.exit(f'{q} has no finished video: run  rbx finish {q}')
        n = int(json.loads(sh('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'json', v).stdout)['streams'][0]['nb_frames']); r, x = wavfile.read(q / 'mix.wav'); L = round(n / FPS * r); x = x[:L]; x = np.concatenate([x, np.zeros((L - len(x), *x.shape[1:]), x.dtype)]); A.append(x); print(f'{q.name} starts at {int(t // 60)}:{int(t % 60):02d}'); t += n / FPS
    wavfile.write(T_ / 'all.wav', r, np.concatenate(A)); (T_ / 'l.txt').write_text(''.join(f"file '{(q / (q.name + '.mp4')).as_posix()}'\n" for q in S)); sh('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', 0, '-i', T_ / 'l.txt', '-i', T_ / 'all.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out); shutil.rmtree(T_)
    if clean: [shutil.rmtree(q / 'frames', ignore_errors=True) for q in S]
    d = float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out).stdout); print(f'{out}: {int(d // 60)}:{int(d % 60):02d}, {out.stat().st_size / 1e6:.0f} MB', '' if abs(d - t) < .3 else '<-- length is wrong')

def packs():
    r = subprocess.run(['node', str(SKILL / 'scripts/capture.mjs'), '--packs'], capture_output=True, text=True); L = [json.loads((Path(x) / 'pack.json').read_text())['name'] for x in json.loads(r.stdout or '[]')]; A = sorted(set(json.loads((SKILL / 'kit/where.json').read_text()).values())); print('installed packs:', ', '.join(L) or 'none'); M_ = [x for x in A if x not in L]; print('not found: ' + ', '.join(M_) + '. Put these skill folders beside this one, or give their parent folder in RBX_PACKS' if M_ else 'all packs are there')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['packs']: packs(); sys.exit()
    if a[:1] == ['join']: c = '--clean' in a; a = [x for x in a[1:] if x != '--clean']; join(Path(a[0]).resolve(), [Path(x).resolve() for x in a[1:]], c); sys.exit()
    if len(a) < 2: sys.exit(__doc__)
    P = Path(a[1]).expanduser().resolve()
    if a[0] == 'new':
        if P.exists(): sys.exit(f'{P} exists already')
        shutil.copytree(SKILL / 'template', P, ignore=shutil.ignore_patterns('data', 'frames', '*.jpg', '*.wav', '*.mp4')); print('created', P); print('already told, do not repeat:'); [print(' ', x) for x in told()]; sys.exit()
    if not (P / 'script.txt').exists(): sys.exit(f'{P} is not a project: run  rbx new')
    dict(voice=lambda: draft(P) if '--draft' in a else voice(P), still=lambda: still(P, a[2:]), shots=lambda: shots(P), sound=lambda: sound(P), render=lambda: render(P, a[2:]), finish=lambda: finish(P)).get(a[0], lambda: sys.exit(__doc__))()
